"""Checks on the glossary data and the generated files.

Run: python -m unittest discover -s tests -v
"""
import csv
import io
import json
import subprocess
import sys
import unittest
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
import build  # noqa: E402


class DataTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.cats, cls.terms = build.load()

    def test_data_is_valid(self):
        self.assertEqual(build.validate(self.cats, self.terms), [])

    def test_enough_terms_in_every_section(self):
        for c in self.cats:
            n = sum(1 for t in self.terms if t["cat"] == c["id"])
            self.assertGreaterEqual(n, 10, c["id"])

    def test_nca_names_match_the_transcribed_appendix(self):
        src = yaml.safe_load((ROOT / "data" / "nca-otcc-terms.yaml").read_text(encoding="utf-8"))
        listed = [t["ar"] for t in src["terms"]]
        used = [t["ar"] for t in self.terms if t.get("nca")]
        self.assertEqual(len(listed), 34)
        self.assertEqual(sorted(used), sorted(listed), "every NCA name used exactly once")

    def test_starter_list_is_short_and_spread(self):
        starters = [t for t in self.terms if t.get("starter")]
        self.assertTrue(15 <= len(starters) <= 30, len(starters))
        self.assertGreaterEqual(len({t["cat"] for t in starters}), 6)

    def test_related_links_are_mostly_two_way_reachable(self):
        ids = {t["id"] for t in self.terms}
        linked_to = {r for t in self.terms for r in t.get("related", [])}
        orphans = ids - linked_to
        self.assertLessEqual(len(orphans), 15, sorted(orphans))

    def test_validator_catches_mistakes(self):
        bad = [dict(self.terms[0]), dict(self.terms[0])]
        bad[1]["related"] = ["does-not-exist"]
        bad[1]["def_en"] = "عربي"
        errs = "\n".join(build.validate(self.cats, bad))
        self.assertIn("duplicate id", errs)
        self.assertIn("does not exist", errs)
        self.assertIn("English only", errs)


class OutputTests(unittest.TestCase):
    def test_generated_files_are_up_to_date(self):
        r = subprocess.run([sys.executable, str(ROOT / "scripts" / "build.py"), "--check"],
                           capture_output=True, text=True)
        self.assertEqual(r.returncode, 0, r.stderr)

    def test_csv_opens_in_excel_with_arabic(self):
        raw = (ROOT / "exports" / "glossary.csv").read_text(encoding="utf-8")
        self.assertTrue(raw.startswith("\ufeff"), "UTF-8 BOM so Excel shows Arabic")
        rows = list(csv.DictReader(io.StringIO(raw.lstrip("\ufeff"))))
        _, terms = build.load()
        self.assertEqual(len(rows), len(terms))
        self.assertEqual(rows[0]["id"], terms[0]["id"])
        self.assertTrue(all(r["arabic"] and r["english"] and r["explanation_ar"] for r in rows))

    def test_json_and_flashcards(self):
        data = json.loads((ROOT / "exports" / "glossary.json").read_text(encoding="utf-8"))
        tsv = (ROOT / "exports" / "flashcards.tsv").read_text(encoding="utf-8").splitlines()
        self.assertEqual(len(data["terms"]), len(tsv))
        self.assertTrue(all(len(line.split("\t")) == 3 for line in tsv))

    def test_page_is_self_contained(self):
        html = (ROOT / "docs" / "index.html").read_text(encoding="utf-8")
        self.assertNotIn("{{", html)
        head = html.split("<script type=\"application/json\"")[0].replace("http://www.w3.org/2000/svg", "")
        for bad in ("http://", "src=\"http", "href=\"http", "@import", "fonts.googleapis"):
            self.assertNotIn(bad, head, bad)
        self.assertIn('dir="rtl"', html)

    def test_pdf_exists(self):
        pdf = ROOT / "print" / "ot-security-arabic-glossary.pdf"
        self.assertTrue(pdf.exists())
        self.assertTrue(pdf.read_bytes().startswith(b"%PDF"))


if __name__ == "__main__":
    unittest.main()


class LinkTests(unittest.TestCase):
    """Every relative link and image in the Markdown files points to a file that exists."""

    def test_relative_links_and_images_exist(self):
        import re
        missing = []
        for md in ROOT.glob("*.md"):
            text = md.read_text(encoding="utf-8")
            targets = re.findall(r"\]\(([^)\s]+)\)", text) + re.findall(r'src="([^"]+)"', text)
            for t in targets:
                if t.startswith(("http://", "https://", "#", "mailto:", "../../issues")):
                    continue
                path = t.split("#")[0]
                if path and not (ROOT / path).exists():
                    missing.append(f"{md.name}: {t}")
        self.assertEqual(missing, [])

    def test_glossary_md_section_anchors_exist(self):
        import re
        text = (ROOT / "GLOSSARY.md").read_text(encoding="utf-8")
        headings = {re.sub(r"\s+", "-", h.strip()) for h in re.findall(r"^## (.+)$", text, re.M)}
        for anchor in re.findall(r"\]\(#([^)]+)\)", text):
            self.assertIn(anchor, headings)
