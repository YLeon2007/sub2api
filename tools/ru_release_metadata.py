"""Fail closed on incomplete identity, changed draft or mismatched release assets."""
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys


if __package__:
    from .validate_release_binary_identity import validate_identity
else:
    from validate_release_binary_identity import validate_identity


METADATA = 'release-metadata.txt'
MARKER = '<!-- ru-build-metadata -->'


def sha(path):
    with path.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def commit(ref):
    return subprocess.check_output(['git', 'rev-parse', '--verify', ref + '^{commit}'], text=True).strip()


def require_unused_release(tag):
    # /releases/tags/{tag} alone cannot rule out a draft. Use the workflow's
    # contents:write token to enumerate *all* releases, including drafts.
    pages = json.loads(subprocess.check_output(
        ['gh', 'api', '--paginate', '--slurp', 'repos/YLeon2007/sub2api/releases?per_page=100'],
        timeout=120))
    if not isinstance(pages, list) or not pages:
        raise ValueError('missing release inventory')
    seen = set()
    for page in pages:
        if not isinstance(page, list) or not page:
            raise ValueError('missing release history')
        for row in page:
            if (not isinstance(row, dict) or type(row.get('id')) is not int or row['id'] <= 0
                    or row['id'] in seen or type(row.get('draft')) is not bool
                    or not isinstance(row.get('tag_name'), str) or not row['tag_name']):
                raise ValueError('invalid or duplicate release record')
            if row['tag_name'] == tag:
                raise ValueError('target release or draft already exists')
            seen.add(row['id'])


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


def binary_build_date(temp, version, revision):
    dates = set()
    for arch in ('amd64', 'arm64'):
        saved = (temp / f'identity-{arch}.txt').read_bytes().decode('utf-8')
        record, ok, end = saved.split('\n')
        if ok != 'release binary identity passed' or end:
            raise ValueError('incomplete binary verification')
        validate_identity(record, version, revision)
        # The validated message (field four) contains built:, not the log time.
        message = record.split('\t')[3]
        dates.add(message.rsplit(', built: ', 1)[1].removesuffix(')'))
    if len(dates) != 1:
        raise ValueError('Linux build dates differ')
    return dates.pop()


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
    date = binary_build_date(temp, version, ru)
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
