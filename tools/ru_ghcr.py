"""Verify a digest-only Buildx result before giving it the public version tag."""
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys
from urllib.error import HTTPError
from urllib.request import Request, urlopen


REPO = "yleon2007/sub2api"
IMAGE = "ghcr.io/" + REPO
ACCEPT = ",".join(("application/vnd.oci.image.index.v1+json",
                   "application/vnd.oci.image.manifest.v1+json",
                   "application/vnd.docker.distribution.manifest.list.v2+json",
                   "application/vnd.docker.distribution.manifest.v2+json"))


def unique(pairs):
    result = dict(pairs)
    if len(result) != len(pairs):
        raise ValueError("duplicate JSON key")
    return result


def parse(raw):
    obj = json.loads(raw, object_pairs_hook=unique)
    if not isinstance(obj, dict):
        raise ValueError("expected registry object")
    return obj


def require_absent(status, body):
    if status != 404:
        raise ValueError(f"refusing to publish: GHCR returned {status}")
    errors = parse(body).get("errors")
    if not (isinstance(errors, list) and len(errors) == 1 and isinstance(errors[0], dict)
            and errors[0].get("code") == "MANIFEST_UNKNOWN"):
        raise ValueError("GHCR did not confirm MANIFEST_UNKNOWN")


def verify(fetch, digest, version, revision):
    def get(kind, desc):
        ref = desc["digest"]
        if not re.fullmatch(r"sha256:[a-f0-9]{64}", ref):
            raise ValueError("invalid OCI digest")
        status, raw = fetch(kind, ref)
        if status != 200 or "sha256:" + hashlib.sha256(raw).hexdigest() != ref:
            raise ValueError("OCI content digest mismatch")
        if "size" in desc and desc["size"] != len(raw):
            raise ValueError("OCI descriptor size mismatch")
        return raw, parse(raw)

    raw, index = get("manifests", {"digest": digest})
    if index.get("schemaVersion") != 2:
        raise ValueError("unexpected OCI index version")
    labels = {"org.opencontainers.image.source": "https://github.com/YLeon2007/sub2api",
              "org.opencontainers.image.revision": revision,
              "org.opencontainers.image.version": version}
    platforms = {}
    subjects = []
    for desc in index["manifests"]:
        p = desc["platform"]
        arch = p["architecture"]
        _, manifest = get("manifests", desc)
        if (p["os"], arch) == ("unknown", "unknown"):
            annotations = desc.get("annotations", {})
            if annotations.get("vnd.docker.reference.type") != "attestation-manifest":
                raise ValueError("unrecognized auxiliary manifest")
            subjects.append(annotations.get("vnd.docker.reference.digest"))
            continue
        if p["os"] != "linux" or arch not in ("amd64", "arm64") or arch in platforms:
            raise ValueError("unexpected or duplicate platform")
        if manifest.get("schemaVersion") != 2:
            raise ValueError("unexpected child manifest version")
        _, config = get("blobs", manifest["config"])
        if config.get("os") != "linux" or config.get("architecture") != arch:
            raise ValueError("platform/config mismatch")
        actual = config["config"]["Labels"]
        if any(actual.get(key) != value for key, value in labels.items()):
            raise ValueError("version, revision or source label mismatch")
        platforms[arch] = desc["digest"]
    if set(platforms) != {"amd64", "arm64"} or sorted(subjects) != sorted(platforms.values()):
        raise ValueError("incomplete platforms or attestation subjects")
    return raw


def promote(fetch, push, digest, version, revision):
    if not re.fullmatch(r"[0-9]+[.][0-9]+[.][0-9]+-ru[.][1-9][0-9]*", version) or not re.fullmatch(r"[0-9a-f]{40}", revision):
        raise ValueError("invalid release identity")
    raw = verify(fetch, digest, version, revision)
    require_absent(*fetch("manifests", version))
    push(digest, version)
    status, published = fetch("manifests", version)
    if status != 200 or published != raw:
        raise ValueError("versioned manifest does not match the verified index")


def push_tag(digest, version):
    # A single index source is copied as-is. No intermediate tag and no rebuild.
    subprocess.run(["docker", "buildx", "imagetools", "create", "--tag", IMAGE + ":" + version,
                    IMAGE + "@" + digest], check=True, timeout=180)


def registry():
    # Read the public package exactly as a downstream consumer would.
    with urlopen(f"https://ghcr.io/token?service=ghcr.io&scope=repository:{REPO}:pull", timeout=30) as resp:
        token = parse(resp.read())["token"]

    def fetch(kind, ref):
        req = Request(f"https://ghcr.io/v2/{REPO}/{kind}/{ref}")
        req.add_unredirected_header("Authorization", "Bearer " + token)
        if kind == "manifests":
            req.add_header("Accept", ACCEPT)
        try:
            with urlopen(req, timeout=45) as response:
                body = response.read()
                if kind == "manifests" and response.headers.get("Docker-Content-Digest") != "sha256:" + hashlib.sha256(body).hexdigest():
                    raise ValueError("GHCR manifest digest header mismatch")
                return response.status, body
        except HTTPError as exc:
            return exc.code, exc.read()
    return fetch


if __name__ == "__main__":
    metadata = parse(Path(sys.argv[1]).read_bytes())
    digest = metadata["containerimage.digest"]
    version = os.environ["RELEASE_VERSION"]
    promote(registry(), push_tag, digest, version, os.environ["EXPECTED_COMMIT"])
    with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as output:
        print(f"image={IMAGE}:{version}", file=output)
        print(f"digest={digest}", file=output)
