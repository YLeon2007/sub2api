"""Fail closed on incomplete identity, changed draft or mismatched release assets."""
from datetime import datetime, timezone
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys


METADATA = 'release-metadata.txt'
MARKER = '<!-- ru-build-metadata -->'


def sha(path):
    with path.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def commit(ref):
    return subprocess.check_output(['git', 'rev-parse', '--verify', ref + '^{commit}'], text=True).strip()


def archive_names(version):
    return {f'sub2api_{version}_{osname}_{arch}.tar.gz'
            for osname in ('linux', 'darwin') for arch in ('amd64', 'arm64')} | {
                f'sub2api_{version}_windows_amd64.zip'}


def assets(dist, names):
    return {n: ['uploaded', (dist / n).stat().st_size, 'sha256:' + sha(dist / n)] for n in names}


def check(draft, state):
    if (draft['isDraft'] is not True or draft['isPrerelease'] is not False
            or draft['tagName'] != state['tag'] or draft['databaseId'] != state['id']
            or draft['body'] != state['body']):
        raise ValueError('unexpected draft identity or release notes')
    found = {a['name']: [a['state'], a['size'], a['digest']] for a in draft['assets']}
    if len(found) != len(draft['assets']) or found != state['assets']:
        raise ValueError('missing, extra, duplicate, changed or incomplete draft asset')


def prepare(env, dist, temp, result, draft):
    version = env['RELEASE_VERSION']
    tag = env['RELEASE_TAG']
    base = env['RELEASE_BASE_TAG']
    ref = env['RELEASE_BASE_REF']
    if (not re.fullmatch(r'\d+\.\d+\.\d+-ru\.[1-9]\d*', version) or tag != 'v' + version
            or base != tag.split('-')[0] or ref != 'refs/upstream-tags/' + base):
        raise ValueError('release tags or upstream ref mismatch')
    ru = commit('HEAD')
    upstream = commit(ref)
    if (not all(re.fullmatch('[0-9a-f]{40}', c) for c in (ru, upstream))
            or ru != env['GITHUB_SHA'] or ru != env['EXPECTED_COMMIT'] or upstream != env['EXPECTED_BASE']):
        raise ValueError('checkout or upstream commit mismatch')
    image = 'ghcr.io/yleon2007/sub2api:' + version
    digest = result['containerimage.digest']
    if not re.fullmatch('sha256:[0-9a-f]{64}', digest):
        raise ValueError('missing or malformed build digest')
    date = datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
    sums = sha(dist / 'checksums.txt')
    names = archive_names(version) | {'checksums.txt'}
    state = dict(id=draft['databaseId'], tag=tag, body=draft['body'], assets=assets(dist, names),
                 image=image, digest=digest)
    if (not isinstance(state['id'], int) or state['id'] <= 0 or '## Русский changelog' not in state['body']
            or MARKER in state['body'] or any(a[1] <= 0 for a in state['assets'].values())):
        raise ValueError('missing draft id, changelog or archive bytes')
    check(draft, state)
    values = dict(release_tag=tag, release_version=version, upstream_tag=base, upstream_commit=upstream,
                  ru_commit=ru, build_date=date, image=image, image_digest=digest, checksums_sha256=sums)
    with (dist / METADATA).open('x', encoding='utf-8') as out:
        for key, value in values.items():
            print(f'{key}={value}', file=out)
    state['assets'].update(assets(dist, [METADATA]))
    checksum = f"{sha(dist / METADATA)}  {METADATA}\n".encode()
    state['assets'][METADATA + '.sha256'] = ['uploaded', len(checksum), 'sha256:' + hashlib.sha256(checksum).hexdigest()]
    state['notes'] = state['body'].rstrip() + f"""

{MARKER}
## Verified build metadata

- Upstream: `{base}` (`{upstream}`)
- RU commit: `{ru}`
- Build date: `{date}`
- Image: `{image}@{digest}`
- checksums.txt SHA-256: `{sums}`
"""
    with (temp / 'verified-draft.json').open('x', encoding='utf-8') as out:
        json.dump(state, out)


def confirm(dist, temp, draft, published_image=None):
    state = json.loads((temp / 'verified-draft.json').read_bytes())
    check(draft, state)
    if assets(dist, state['assets']) != state['assets']:
        raise ValueError('local assets no longer match the draft')
    if published_image is not None:
        if published_image != (state['image'], state['digest']):
            raise ValueError('verified image is not the image in release metadata')
        with (temp / 'release-body.md').open('x', encoding='utf-8') as out:
            out.write(state['notes'])


if __name__ == '__main__':
    mode, = sys.argv[1:]
    dist = Path('dist')
    temp = Path(os.environ['RUNNER_TEMP'])
    draft = json.loads((temp / 'draft.json').read_bytes())
    if mode == 'prepare':
        prepare(os.environ, dist, temp, json.loads((temp / 'ru-image.json').read_bytes()), draft)
    elif mode == 'confirm':
        confirm(dist, temp, draft)
    elif mode == 'publish':
        confirm(dist, temp, draft, (os.environ['IMAGE'], os.environ['IMAGE_DIGEST']))
    else:
        raise SystemExit('invalid stage')
