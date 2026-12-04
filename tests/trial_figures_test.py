import re
import sys
import unittest
from pathlib import Path, PurePosixPath

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'tools'))
from build import ROOT, TRIAL_CHAPTERS, lesson_text, mark_trial_figures, render_markdown


class TrialFigures(unittest.TestCase):
    def test_manuscripts_figures_and_controls_match(self):
        for chapter in TRIAL_CHAPTERS:
            with self.subTest(chapter=chapter):
                figures = {p.stem for p in (ROOT / 'chapters' / chapter / 'figures').glob('try-*.svg')}
                script = (ROOT / 'site' / f'try-{chapter}.js').read_text()
                mounts = re.findall(r"""\.mount\(['"](try-[\w-]+)['"]""", script)
                self.assertCountEqual(mounts, figures)
                lessons = list((ROOT / 'editions/adult/chapters' / chapter).glob('*.md'))
                lessons.append(ROOT / 'editions/adult/overviews' / f'{chapter}.md')
                references = []
                for lesson in lessons:
                    for target in re.findall(r'!\[[^\]]*\]\(([^)]+/try-[\w-]+\.svg)\)', lesson.read_text()):
                        self.assertTrue((lesson.parent / target).is_file(), f'{lesson}: {target}')
                        references.append(Path(target).stem)
                self.assertEqual(set(references), figures)

    def test_overview_figure_renders_a_fallback_and_a_mount_point(self):
        text = lesson_text(PurePosixPath('overviews/geometry.md'), True,
                           published_path=PurePosixPath('chapters/overviews/geometry.html'))
        image = next(line for line in text.splitlines() if '/try-equal-distance.svg)' in line)
        markup = mark_trial_figures(render_markdown(image, overview=True), 'geometry')
        self.assertIn('src="../geometry/figures/try-equal-distance.svg"', markup)
        self.assertIn('id="try-equal-distance" data-trial-chapter="geometry"', markup)
        self.assertIn('<figcaption>', markup)
