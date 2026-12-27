"""No network. Exercise the real metadata gates against a private draft fixture."""
import json
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import patch

if __package__:
    from . import ru_release_metadata as m
else:
    import ru_release_metadata as m


class MetadataTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.dist = self.root / 'dist'
        self.dist.mkdir()
        self.version = '1.2.3-ru.1'
        self.env = dict(RELEASE_TAG='v' + self.version, RELEASE_VERSION=self.version,
                        RELEASE_BASE_REF='refs/upstream-tags/v1.2.3', RELEASE_BASE_TAG='v1.2.3',
                        GITHUB_SHA='a' * 40, EXPECTED_COMMIT='a' * 40, EXPECTED_BASE='b' * 40)
        self.digest = 'sha256:' + 'c' * 64
        self.built = '2025-02-03T04:05:06Z'
        self.record = ('2026-01-01T12:30:45.123+0300\tINFO\tstdlog\t'
                       f"Sub2API {self.version} (commit: {self.env['EXPECTED_COMMIT']}, built: {self.built})\t"
                       '{"service":"sub2api","env":"bootstrap","legacy_stdlog":true}\n'
                       'release binary identity passed\n')
        for arch in ('amd64', 'arm64'):
            (self.root / f'identity-{arch}.txt').write_text(self.record)
        self.result = {'containerimage.digest': self.digest}
        for name in m.archive_names(self.version):
            (self.dist / name).write_bytes(name.encode())
        (self.dist / 'checksums.txt').write_text(''.join(
            f'{m.sha(self.dist / name)}  {name}\n' for name in sorted(m.archive_names(self.version))))
        self.draft = dict(isDraft=True, isPrerelease=False, databaseId=7, tagName='v' + self.version,
                          body='## Русский changelog\n\n- Перевод\n')
        self.sync()
        mock = patch.object(m, 'commit', side_effect=lambda ref: ('a' if ref == 'HEAD' else 'b') * 40)
        self.real_commit = m.commit
        self.git = mock.start()
        self.addCleanup(mock.stop)

    def sync(self):
        self.draft['assets'] = [dict(name=f.name, state='uploaded', size=f.stat().st_size,
                                     digest='sha256:' + m.sha(f)) for f in self.dist.iterdir()]

    def prepare(self):
        m.prepare(self.env, self.dist, self.root, self.result, self.draft)

    def test_incomplete_or_mismatched_identity_fails_before_upload(self):
        for key in self.env:
            with self.subTest(key=key), patch.dict(self.env, {key: ''}), self.assertRaises(ValueError):
                self.prepare()
        for key in ['EXPECTED_BASE', 'EXPECTED_COMMIT', 'GITHUB_SHA']:
            with self.subTest(key=key), patch.dict(self.env, {key: 'd' * 40}), self.assertRaises(ValueError):
                self.prepare()
        self.result['containerimage.digest'] = 'sha256:broken'
        with self.assertRaises(ValueError):
            self.prepare()
        self.assertFalse((self.dist / 'release-metadata.txt').exists())

    def test_git_and_checksum_errors_propagate(self):
        with patch.object(m.subprocess, 'check_output', side_effect=subprocess.CalledProcessError(1, 'git')):
            with self.assertRaises(subprocess.CalledProcessError):
                self.real_commit('HEAD')
        self.git.side_effect = ['a' * 40, subprocess.CalledProcessError(1, 'git')]
        with self.assertRaises(subprocess.CalledProcessError):
            self.prepare()
        self.git.side_effect = lambda ref: ('a' if ref == 'HEAD' else 'b') * 40
        (self.dist / 'checksums.txt').unlink()
        with self.assertRaises(OSError):
            self.prepare()
        self.assertFalse((self.dist / 'release-metadata.txt').exists())

    def test_stage_and_read_back_exact_draft(self):
        self.prepare()
        with self.assertRaises(ValueError):
            m.confirm(self.dist, self.root, self.draft)
        (self.dist / 'release-metadata.txt.sha256').write_text(
            m.sha(self.dist / 'release-metadata.txt') + '  release-metadata.txt\n')
        self.sync()
        m.confirm(self.dist, self.root, self.draft)
        with self.assertRaises(ValueError):
            m.confirm(self.dist, self.root, self.draft, ('wrong', self.digest))
        m.confirm(self.dist, self.root, self.draft, ('ghcr.io/yleon2007/sub2api:' + self.version, self.digest))
        self.assertIn(self.digest, (self.root / 'release-body.md').read_text())
        data = (self.dist / 'release-metadata.txt').read_text()
        self.assertEqual(len(data.splitlines()), 9)
        self.assertIn('build_date=' + self.built, data.splitlines())
        self.assertIn(f'Build date: `{self.built}`', (self.root / 'release-body.md').read_text())
        self.assertIn('checksums_sha256=' + m.sha(self.dist / 'checksums.txt'), data)
        for key, value in [('isDraft', False), ('isPrerelease', True), ('tagName', 'bad'),
                           ('databaseId', 8), ('body', 'wrong')]:
            with self.subTest(key=key), self.assertRaises(ValueError):
                m.confirm(self.dist, self.root, dict(self.draft, **{key: value}))
        for key, value in [('size', 0), ('digest', ''), ('state', 'new')]:
            with self.subTest(key=key), patch.dict(self.draft['assets'][0], {key: value}), self.assertRaises(ValueError):
                m.confirm(self.dist, self.root, self.draft)
        self.draft['assets'].append(self.draft['assets'][0])
        with self.assertRaises(ValueError):
            m.confirm(self.dist, self.root, self.draft)

    def test_refuse_missing_malformed_or_different_binary_dates(self):
        arm = self.root / 'identity-arm64.txt'
        arm.unlink()
        with self.assertRaises(OSError):
            self.prepare()
        for record in ('', self.record * 2, self.record.replace(self.built, '2025-02-31T04:05:06Z'),
                       self.record.replace(self.built, '2025-02-03T04:05:07Z'),
                       self.record.replace('a' * 40, 'f' * 40)):
            with self.subTest(record=record), self.assertRaises(ValueError):
                arm.write_text(record)
                self.prepare()
        self.assertFalse((self.dist / 'release-metadata.txt').exists())

    def test_authenticated_pages_include_drafts(self):
        tag = self.env['RELEASE_TAG']
        previous = dict(id=1, tag_name='v1.2.2-ru.1', draft=False)
        with patch.object(m.subprocess, 'check_output', return_value=b'[[{"id":1,"tag_name":"v1","draft":false}]]') as gh:
            m.require_unused_release(tag)
            self.assertEqual(gh.call_args.args[0], ['gh', 'api', '--paginate', '--slurp',
                                                    'repos/YLeon2007/sub2api/releases?per_page=100'])
        for pages in ([], [[]], [{}], [[{}]], [[previous], [previous]],
                      [[previous], [dict(id=2, tag_name=tag, draft=True)]],
                      [[previous], [dict(id=2, tag_name=tag, draft=False)]]):
            with self.subTest(pages=pages), patch.object(m.subprocess, 'check_output', return_value=json.dumps(pages)):
                with self.assertRaises(ValueError):
                    m.require_unused_release(tag)
        with patch.object(m.subprocess, 'check_output', side_effect=subprocess.CalledProcessError(1, 'gh')):
            with self.assertRaises(subprocess.CalledProcessError):
                m.require_unused_release(tag)

    def test_direct_publication_is_disabled(self):
        root = Path(__file__).resolve().parents[1]
        config = (root / '.goreleaser.yaml').read_text()
        self.assertIn('dockers_v2:\n  - id: ghcr\n    disable: true\n', config)
        self.assertIn('\nrelease:\n  disable: true\n', config)
        flow = (root / '.github/workflows/release.yml').read_text()
        tokens = ['python tools/test_ru_release_metadata.py', 'require_unused_release(release_tag)',
                  'goreleaser release --clean --skip=docker',
                  'python tools/ru_release_metadata.py prepare', 'gh release upload -R',
                  'python tools/ru_release_metadata.py confirm', 'python tools/ru_ghcr.py ',
                  'python tools/ru_release_metadata.py publish', '--draft=false']
        order = [flow.index(s) for s in tokens]
        self.assertEqual(order, sorted(order))
        self.assertNotRegex(flow, r'export\s+\w+=.*\$\(')


if __name__ == '__main__':
    unittest.main()
