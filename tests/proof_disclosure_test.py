import re
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'tools'))
from annotation_anchors import mark_blocks
from build import render_markdown


class ProofDisclosure(unittest.TestCase):
    def test_proof_stays_readable_and_annotatable(self):
        passage = '若 $x>0$，则 $2x>0$。\n\n见[正数的乘法](multiply.md)。'
        text = ('先确定符号。\n\n::: {.proof #proof-order title="完整证明 · x < y"}\n\n'
                + passage + '\n\n:::\n\n回到原题。')
        rendered = mark_blocks(render_markdown(text))
        opening, body = rendered.split('<details class="lesson-proof" id="proof-order">')
        proof, after = body.split('</details>')
        self.assertIn('先确定符号', opening)
        self.assertIn('<summary>完整证明 · x &lt; y</summary>', proof)
        self.assertIn('<math ', proof)
        self.assertIn('href="multiply.html"', proof)
        self.assertIn('回到原题', after)
        pattern = r'data-note-anchor="([^"]+)"'
        self.assertEqual(re.findall(pattern, proof), re.findall(pattern, mark_blocks(render_markdown(passage))))

    def test_distinct_default_ids_for_two_proofs(self):
        block = '::: {.proof title="完整证明"}\n\n有两种情形。\n\n:::'
        html = render_markdown(block + '\n\n' + block)
        self.assertEqual(re.findall(r'<details class="lesson-proof" id="([^"]+)">', html),
                         ['proof-1', 'proof-2'])
