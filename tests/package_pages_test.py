import json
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


if __name__ == '__main__':
    unittest.main()
