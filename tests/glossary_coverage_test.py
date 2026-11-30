import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class GlossaryCoverage(unittest.TestCase):
    def test_each_lesson_has_an_entry_in_both_chapter_glossaries(self):
        atlas = json.loads((ROOT / 'content/map.json').read_text())
        for world in atlas['views']:
            if world['id'] == 'overview':
                continue
            lessons = {node['id'] for node in world['nodes'] if node.get('chapter')}
            for edition in (ROOT, ROOT / 'editions/adult'):
                with self.subTest(world=world['id'], edition=edition.name):
                    relative = Path('overviews') / (world['id'] + '.md')
                    source = edition / relative
                    if not source.is_file():
                        source = ROOT / relative
                    glossary = source.read_text().split('## 本章定义', 1)[1]
                    headings = re.findall(r'^### (.+)$', glossary, re.MULTILINE)
                    entries = set(re.findall(r'\]\(topic:([\w-]+)\)', '\n'.join(headings)))
                    self.assertEqual(lessons, entries)
