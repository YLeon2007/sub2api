"""Offline publication gate regressions; no registry calls or writes."""
import hashlib
import json
from pathlib import Path
import unittest
from unittest.mock import Mock

if __package__:
    from . import ru_ghcr as gate
else:
    import ru_ghcr as gate


class RegistryTests(unittest.TestCase):
    def test_only_manifest_unknown_is_absent(self):
        absent = b'{"errors":[{"code":"MANIFEST_UNKNOWN","message":"manifest unknown"}]}'
        gate.require_absent(404, absent)
        for status in (200, 401, 403, 429, 500):
            with self.subTest(status=status), self.assertRaises(ValueError):
                gate.require_absent(status, absent)
        for body in (b'', b'<html>404', b'{}', b'[]', b'{"errors":[]}', b'{"errors":[null]}',
                     b'{"errors":[{"code":"NAME_UNKNOWN"}]}', b'{"errors":[{"code":"DENIED"}]}',
                     b'{"errors":[{"code":"DENIED"},{"code":"MANIFEST_UNKNOWN"}]}',
                     b'{"errors":[{"code":"DENIED","code":"MANIFEST_UNKNOWN"}]}'):
            with self.subTest(body=body), self.assertRaises(ValueError):
                gate.require_absent(404, body)

    def setUp(self):
        self.store = {}
        self.rev = "a" * 40
        self.version = "1.2.3-ru.4"
        self.labels = {"org.opencontainers.image.source": "https://github.com/YLeon2007/sub2api",
                       "org.opencontainers.image.revision": self.rev,
                       "org.opencontainers.image.version": self.version}

    def put(self, obj):
        raw = json.dumps(obj).encode()
        digest = "sha256:" + hashlib.sha256(raw).hexdigest()
        self.store[digest] = raw
        return {"digest": digest, "size": len(raw)}

    def index(self, arches=("amd64", "arm64"), wrong_arch=False, bad_attestation=False):
        manifests = []
        for arch in arches:
            conf = self.put({"os": "linux", "architecture": "386" if wrong_arch else arch,
                             "config": {"Labels": self.labels}})
            child = self.put({"schemaVersion": 2, "config": conf})
            manifests.append(dict(child, platform={"os": "linux", "architecture": arch}))
            att = self.put({"subject": child})
            manifests.append(dict(att, platform={"os": "unknown", "architecture": "unknown"},
                                  annotations={"vnd.docker.reference.type": "attestation-manifest",
                                               "vnd.docker.reference.digest": att["digest"] if bad_attestation else child["digest"]}))
        return self.put({"schemaVersion": 2, "manifests": manifests})["digest"]

    def fetch(self, kind, ref):
        if ref == self.version:
            return 404, b'{"errors":[{"code":"MANIFEST_UNKNOWN"}]}'
        return 200, self.store[ref]

    def test_no_tag_on_invalid_candidate(self):
        for digest in [self.index(("amd64",)), self.index(("amd64", "amd64")),
                       self.index(wrong_arch=True), self.index(bad_attestation=True), "sha256:bad"]:
            push = Mock()
            with self.subTest(digest=digest), self.assertRaises(ValueError):
                gate.promote(self.fetch, push, digest, self.version, self.rev)
            push.assert_not_called()
        for name in self.labels:
            before = self.labels[name]
            self.labels[name] = "wrong"
            with self.subTest(label=name), self.assertRaises(ValueError):
                gate.promote(self.fetch, push, self.index(), self.version, self.rev)
            push.assert_not_called()
            self.labels[name] = before

    def test_no_tag_on_content_drift_or_collision(self):
        digest = self.index()
        for key in self.store:
            push = Mock()
            raw = self.store[key]
            self.store[key] += b" "
            with self.subTest(key=key), self.assertRaises(ValueError):
                gate.promote(self.fetch, push, digest, self.version, self.rev)
            push.assert_not_called()
            self.store[key] = raw
        for error in [(200, self.store[digest]), (404, b'{}'), (403, b'')]:
            def occupied(kind, ref):
                return error if ref == self.version else self.fetch(kind, ref)
            with self.assertRaises(ValueError):
                gate.promote(occupied, push, digest, self.version, self.rev)
            push.assert_not_called()

    def test_promote_once_and_verify_exact_bytes(self):
        digest = self.index()
        for drift in (False, True):
            push = Mock()
            def fetch(kind, ref):
                if ref == self.version and push.called:
                    return 200, self.store[digest] + (b" " if drift else b"")
                return self.fetch(kind, ref)
            if drift:
                with self.assertRaises(ValueError):
                    gate.promote(fetch, push, digest, self.version, self.rev)
            else:
                gate.promote(fetch, push, digest, self.version, self.rev)
            push.assert_called_once_with(digest, self.version)

    def test_workflow_order(self):
        workflow = (Path(__file__).resolve().parents[1] / ".github/workflows/release.yml").read_text()
        required = ["require_absent(manifest_status, manifest_body)", "goreleaser release --clean --skip=docker",
                    "--binary dist/sub2api_linux_amd64_v1/sub2api", "--binary dist/sub2api_linux_arm64_v8.0/sub2api",
                    "sha256sum -c checksums.txt)", "docker buildx build", "push-by-digest=true", "python tools/ru_ghcr.py",
                    "- name: Publish verified metadata and release"]
        positions = [workflow.index(item) for item in required]
        self.assertEqual(positions, sorted(positions))
        self.assertEqual(workflow.count("goreleaser release "), 1)
        self.assertNotIn("--push", workflow)


if __name__ == "__main__":
    unittest.main()
