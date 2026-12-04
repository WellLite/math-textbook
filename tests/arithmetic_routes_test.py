import json
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


class ArithmeticRoutes(unittest.TestCase):
    def test_four_operations_each_have_a_lesson_in_both_reading_routes(self):
        atlas = json.loads((ROOT / 'content/map.json').read_text())
        numbers = next(world for world in atlas['views'] if world['id'] == 'numbers')
        nodes = {node['id']: node for node in numbers['nodes']}
        operations = {'add': '加法', 'subtract': '减法', 'multiply': '乘法', 'divide': '除法'}
        for edition in (ROOT, ROOT / 'editions/adult'):
            overview = (edition / 'overviews/numbers.md').read_text()
            intro, glossary = overview.split('## 本章定义')
            for topic, title in operations.items():
                with self.subTest(edition=edition, topic=topic):
                    self.assertEqual(nodes[topic]['label'], title)
                    self.assertIn(f'(topic:{topic})', intro)
                    self.assertIn(f'### [{title}](topic:{topic})', glossary)
                    lesson = edition / nodes[topic]['chapter']
                    self.assertTrue(lesson.is_file(), str(lesson))
        self.assertEqual(len({nodes[topic]['chapter'] for topic in operations}), len(operations))
        prerequisites = {(edge['source'], edge['target']) for edge in numbers['edges']
                         if edge['kind'] == 'prerequisite'}
        self.assertIn(('add', 'subtract'), prerequisites)
        self.assertIn(('multiply', 'divide'), prerequisites)
