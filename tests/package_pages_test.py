import json
import re
from hashlib import sha256
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'tools'))
import package_pages as pages


class PagesPackage(unittest.TestCase):
    def test_asset_rewrites_keep_edition_specific_files_and_bookmarks(self):
        with TemporaryDirectory() as temporary:
            root = Path(temporary)
            site = root / 'built'
            image = Path('chapters/test/figures/figure.svg')
            (root / image).parent.mkdir(parents=True)
            (root / image).write_text('<svg/>')
            lesson = Path('chapters/test/lesson.html')
            overview = Path('chapters/overviews/test.html')
            atlas = json.dumps({'views': [{'id': 'test', 'overviewPage': str(overview),
                                         'nodes': [{'id': 'one', 'readingPage': str(lesson)}]}]})

            def write(path, content='fixture'):
                path = site / path
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text(content)

            for prefix in (Path(), Path('adult')):
                for path in (lesson, overview, 'index.html', 'chapters/index.html',
                             'app.js', *pages.REVIEW_FILES, image):
                    write(prefix / path)
                write(prefix / 'style.css', 'edition ' + str(prefix))
                write(prefix / 'content/map.json', atlas)
            alias = pages.topic_address('test', 'one')
            for path in (alias, pages.MARKER, '.nojekyll', *pages.REVIEW_SERVICE):
                write(path)

            with patch.object(pages, 'ROOT', root), patch.object(
                    pages, 'SITE_FILES', ('index.html', 'app.js', 'style.css')):
                files, text = pages.collect(site)
                rules = {source: (target, code) for source, target, code
                         in (line.split() for line in text.splitlines())}
                for path in (image, 'app.js', *pages.REVIEW_FILES):
                    self.assertNotIn(Path('adult') / path, files)
                    self.assertIn(Path(path), files)
                    self.assertEqual(rules[f'/adult/{path}'], (f'/{path}', '200'))
                for path in (lesson, overview, 'index.html', 'content/map.json', 'style.css'):
                    self.assertIn(Path('adult') / path, files)
                    self.assertNotIn('/adult/' + str(path), rules)
                for path in pages.REVIEW_SERVICE:
                    self.assertIn(Path(path), files)
                for path in (alias, alias.with_suffix('')):
                    self.assertEqual(rules['/' + str(path)], ('/chapters/test/lesson', '301'))
                self.assertFalse(any(target in rules for target, code in rules.values()))

                write('private-note.txt')
                with self.assertRaisesRegex(ValueError, '构建目录'):
                    pages.collect(site)

    def test_dashboard_bundles_keep_original_html_bytes_including_the_edition(self):
        with TemporaryDirectory() as temporary:
            site = Path(temporary)
            files = set(map(Path, pages.REVIEW_SERVICE))
            worker = pages.ROOT / 'review/_worker.js'
            (site / '_worker.js').write_bytes(worker.read_bytes())
            (site / '_routes.json').write_text('{"version":1,"include":["/api/annotations"],"exclude":[]}')
            originals = {}
            for prefix in (Path(), Path('adult')):
                folder = prefix / 'chapters' / 'algebra'
                (site / folder).mkdir(parents=True)
                for i in range(6):
                    path = folder / f'part-{i}.html'
                    body = ('<p>正文' + str(path) + '🙂</p>').encode()
                    (site / path).write_bytes(body)
                    files.add(path)
                    originals['/' + path.with_suffix('').as_posix()] = body
            remaining, generated = pages.dashboard_assets(site, files, '', limit=6)
            self.assertLessEqual(len(remaining) + len(generated), 6)
            script = generated[Path('_worker.js')].decode()
            manifest = json.loads(re.search(r'const packedLessons = (.+);', script)[1])
            self.assertEqual(set(manifest), set(originals))
            for key, (bundle, tag, size) in manifest.items():
                body = originals[key]
                self.assertEqual(json.loads(generated[Path(bundle[1:])])[key].encode(), body)
                self.assertEqual((tag, size), (sha256(body).hexdigest()[:32], len(body)))
            self.assertCountEqual(json.loads(generated[Path('_routes.json')])['include'],
                                  ['/chapters/algebra/*', '/adult/chapters/algebra/*', '/api/annotations'])


if __name__ == '__main__':
    unittest.main()
