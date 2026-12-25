#!/usr/bin/env python3
"""Check the glossary data and build every output from it.

    python scripts/build.py           # check data, then write all outputs
    python scripts/build.py --check   # check data and fail if outputs are out of date

Outputs:
    docs/index.html          the offline search page (also served by GitHub Pages)
    GLOSSARY.md              the full glossary as a readable page on GitHub
    exports/glossary.csv     for Excel (UTF-8 with BOM so Arabic shows correctly)
    exports/glossary.json    for programs
    exports/flashcards.tsv   front/back cards for Anki or Quizlet

Needs Python 3.10+ and PyYAML.
"""
from __future__ import annotations

import argparse
import base64
import csv
import io
import json
import re
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
VERSION = (ROOT / "VERSION").read_text(encoding="utf-8").strip()

REQUIRED = ("id", "en", "ar", "def_ar", "example_ar", "def_en")
OPTIONAL = ("abbr", "ar_alt", "nca", "starter", "related", "refs", "figure")
FIGURES = ("purdue", "zones")
ID_RE = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")
ARABIC_RE = re.compile(r"[\u0600-\u06FF]")
DASHES = ("\u2014", "\u2013")  # em and en dash: house style uses commas instead


class DataError(Exception):
    pass


def load() -> tuple[list[dict], list[dict]]:
    cats = yaml.safe_load((ROOT / "data" / "categories.yaml").read_text(encoding="utf-8"))
    cat_ids = [c["id"] for c in cats]
    files = sorted(p.stem for p in (ROOT / "data" / "terms").glob("*.yaml"))
    if sorted(cat_ids) != files:
        raise DataError(f"data/terms/*.yaml files {files} must match categories {cat_ids}")
    terms: list[dict] = []
    for c in cats:
        path = ROOT / "data" / "terms" / f"{c['id']}.yaml"
        try:
            items = yaml.safe_load(path.read_text(encoding="utf-8")) or []
        except yaml.YAMLError as e:
            raise DataError(f"{path.relative_to(ROOT).as_posix()}: {e}") from None
        for t in items:
            t["cat"] = c["id"]
            t["_file"] = path.relative_to(ROOT).as_posix()
            terms.append(t)
    return cats, terms


def validate(cats: list[dict], terms: list[dict]) -> list[str]:
    errors: list[str] = []
    seen: dict[str, str] = {}
    names_en: dict[str, str] = {}
    names_ar: dict[str, str] = {}
    for c in cats:
        for k in ("id", "ar", "en", "about_ar"):
            if not c.get(k):
                errors.append(f"categories.yaml: category {c.get('id')!r} is missing {k}")
    for t in terms:
        where = f"{t.get('_file')}: {t.get('id', '?')}"
        for k in REQUIRED:
            if not isinstance(t.get(k), str) or not t[k].strip():
                errors.append(f"{where}: missing or empty '{k}'")
        unknown = set(t) - set(REQUIRED) - set(OPTIONAL) - {"cat", "_file"}
        if unknown:
            errors.append(f"{where}: unknown field(s) {sorted(unknown)}")
        tid = t.get("id", "")
        if not ID_RE.match(str(tid)):
            errors.append(f"{where}: id must be lower-case words joined by '-'")
        if tid in seen:
            errors.append(f"{where}: duplicate id, also in {seen[tid]}")
        seen[tid] = t.get("_file", "")
        for field, store in (("en", names_en), ("ar", names_ar)):
            key = str(t.get(field, "")).strip().lower()
            if key and key in store:
                errors.append(f"{where}: same '{field}' name as {store[key]}")
            store[key] = tid
        for k in ("ar", "def_ar", "example_ar"):
            if t.get(k) and not ARABIC_RE.search(t[k]):
                errors.append(f"{where}: '{k}' has no Arabic text")
        if t.get("def_en") and ARABIC_RE.search(t["def_en"]):
            errors.append(f"{where}: 'def_en' should be English only")
        for k in ("ar_alt", "related", "refs"):
            if k in t and (not isinstance(t[k], list) or not all(isinstance(x, str) and x for x in t[k])):
                errors.append(f"{where}: '{k}' must be a list of text")
        for k in ("nca", "starter"):
            if k in t and not isinstance(t[k], bool):
                errors.append(f"{where}: '{k}' must be true or false")
        if "figure" in t and t["figure"] not in FIGURES:
            errors.append(f"{where}: figure must be one of {FIGURES}")
        if t.get("abbr") and len(t["abbr"]) > 12:
            errors.append(f"{where}: abbr looks too long")
        for k in REQUIRED + ("abbr",):
            v = t.get(k)
            if isinstance(v, str) and any(d in v for d in DASHES):
                errors.append(f"{where}: '{k}' uses a long dash; use a comma or a full stop")
        for k in ("def_ar", "example_ar"):
            if isinstance(t.get(k), str) and len(t[k]) > 420:
                errors.append(f"{where}: '{k}' is longer than 420 characters; keep it simple")
    for t in terms:
        for r in t.get("related", []) or []:
            if r not in seen:
                errors.append(f"{t['_file']}: {t['id']}: related '{r}' does not exist")
            if r == t["id"]:
                errors.append(f"{t['_file']}: {t['id']}: related to itself")
        if not t.get("related"):
            errors.append(f"{t['_file']}: {t['id']}: add at least one related term")
    return errors


def public(t: dict) -> dict:
    out = {k: t[k] for k in ("id", "cat", "ar", "en") if k in t}
    for k in ("abbr", "ar_alt", "nca", "starter", "def_ar", "example_ar", "def_en", "refs", "related", "figure"):
        if t.get(k) not in (None, [], False):
            out[k] = t[k]
    return out


def b64(path: Path) -> str:
    return base64.b64encode(path.read_bytes()).decode("ascii")


def build_html(cats: list[dict], terms: list[dict]) -> str:
    src = ROOT / "src"
    css = (src / "style.css").read_text(encoding="utf-8")
    fonts = src / "fonts"
    for key, name in (("FONT_AR_400", "noto-sans-arabic-arabic-400-normal.woff2"),
                      ("FONT_AR_700", "noto-sans-arabic-arabic-700-normal.woff2"),
                      ("FONT_LA_400", "noto-sans-latin-400-normal.woff2"),
                      ("FONT_LA_700", "noto-sans-latin-700-normal.woff2")):
        css = css.replace("{{" + key + "}}", b64(fonts / name))
    data = {"version": VERSION, "categories": cats, "terms": [public(t) for t in terms]}
    # Keep "</" out of the JSON so it can't close the <script> element.
    data_json = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    html = (src / "template.html").read_text(encoding="utf-8")
    repl = {
        "CSS": css,
        "DATA": data_json,
        "SEARCH_JS": (src / "search.js").read_text(encoding="utf-8"),
        "APP_JS": (src / "app.js").read_text(encoding="utf-8"),
        "FIG_PURDUE": (src / "figures" / "purdue.svg").read_text(encoding="utf-8").strip(),
        "FIG_ZONES": (src / "figures" / "zones.svg").read_text(encoding="utf-8").strip(),
        "TERM_COUNT": str(len(terms)),
        "NCA_COUNT": str(sum(1 for t in terms if t.get("nca"))),
        "STARTER_COUNT": str(sum(1 for t in terms if t.get("starter"))),
        "VERSION": VERSION,
    }
    for k, v in repl.items():
        html = html.replace("{{" + k + "}}", v)
    left = re.findall(r"\{\{[A-Z_0-9]+\}\}", html)
    if left:
        raise DataError(f"template placeholders not filled: {left}")
    return html


CSV_COLS = ["id", "category", "arabic", "english", "abbreviation", "arabic_other_names",
            "nca_term", "start_here", "explanation_ar", "example_ar", "definition_en", "related", "references"]


def build_csv(cats: list[dict], terms: list[dict]) -> str:
    cname = {c["id"]: c["ar"] for c in cats}
    buf = io.StringIO()
    w = csv.writer(buf, lineterminator="\r\n")
    w.writerow(CSV_COLS)
    for t in terms:
        w.writerow([t["id"], cname[t["cat"]], t["ar"], t["en"], t.get("abbr", ""),
                    "؛ ".join(t.get("ar_alt", [])), "yes" if t.get("nca") else "",
                    "yes" if t.get("starter") else "", t["def_ar"], t["example_ar"], t["def_en"],
                    " ".join(t.get("related", [])), "; ".join(t.get("refs", []))])
    return "\ufeff" + buf.getvalue()


def build_tsv(terms: list[dict]) -> str:
    def clean(s: str) -> str:
        return s.replace("\t", " ").replace("\n", " ")
    lines = []
    for t in terms:
        front = t["en"] + (f" ({t['abbr']})" if t.get("abbr") and t["abbr"] not in t["en"] else "")
        back = f"{t['ar']}<br>{t['def_ar']}"
        lines.append(f"{clean(front)}\t{clean(back)}\t{t['cat']}")
    return "\n".join(lines) + "\n"


def md_escape(s: str) -> str:
    return s.replace("|", "\\|")


def build_md(cats: list[dict], terms: list[dict]) -> str:
    n_nca = sum(1 for t in terms if t.get("nca"))
    out = [
        '<div dir="rtl">', "",
        "# قاموس مصطلحات أمن التقنية التشغيلية", "",
        f"هذه الصفحة تعرض كل المصطلحات ({len(terms)} مصطلحًا) مرتبة حسب القسم. "
        "للبحث السريع افتح [صفحة البحث](docs/index.html) أو اقرأ [طريقة الاستخدام](README.ar.md#طريقة-الاستخدام). "
        f"العلامة ⭐ تعني «ابدأ هنا»، والعلامة 🟩 تعني أن التسمية العربية مأخوذة من ملحق مصطلحات OTCC-1:2022 ({n_nca} مصطلحًا).", "",
        "> هذا الملف يُولَّد تلقائيًا من ملفات مجلد data، فلا تعدّله يدويًا. طريقة التعديل في [CONTRIBUTING.md](CONTRIBUTING.md).", "",
        "## الأقسام", "",
    ]
    for c in cats:
        k = sum(1 for t in terms if t["cat"] == c["id"])
        out.append(f"- [{c['ar']}](#{slug_ar(c['ar'])}) ({k}): {c['about_ar']}")
    out.append("")
    for c in cats:
        out += [f"## {c['ar']}", "", f"<sub>{c['en']}</sub>", "",
                "| المصطلح | English | الشرح المبسط | مثال |", "|---|---|---|---|"]
        for t in terms:
            if t["cat"] != c["id"]:
                continue
            mark = ("⭐ " if t.get("starter") else "") + ("🟩 " if t.get("nca") else "")
            en = t["en"] + (f" ({t['abbr']})" if t.get("abbr") and t["abbr"] not in t["en"] else "")
            out.append(f"| {mark}**{md_escape(t['ar'])}** | <span dir=\"ltr\">{md_escape(en)}</span> | "
                       f"{md_escape(t['def_ar'])} | {md_escape(t['example_ar'])} |")
        out.append("")
    out += ["</div>", ""]
    return "\n".join(out)


def slug_ar(s: str) -> str:
    return re.sub(r"\s+", "-", s.strip())


def outputs(cats: list[dict], terms: list[dict]) -> dict[str, str]:
    pub = {"version": VERSION, "categories": cats, "terms": [public(t) for t in terms]}
    return {
        "docs/index.html": build_html(cats, terms),
        "GLOSSARY.md": build_md(cats, terms),
        "exports/glossary.csv": build_csv(cats, terms),
        "exports/glossary.json": json.dumps(pub, ensure_ascii=False, indent=2) + "\n",
        "exports/flashcards.tsv": build_tsv(terms),
    }


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--check", action="store_true", help="fail if generated files are out of date")
    args = ap.parse_args()
    try:
        cats, terms = load()
        errors = validate(cats, terms)
        if errors:
            print("Data problems found:", file=sys.stderr)
            for e in errors:
                print("  - " + e, file=sys.stderr)
            return 1
        outs = outputs(cats, terms)
    except (DataError, yaml.YAMLError) as e:
        print(f"Error: {e}", file=sys.stderr)
        return 1
    stale = []
    for rel, content in outs.items():
        path = ROOT / rel
        if args.check:
            if not path.exists() or path.read_bytes() != content.encode("utf-8"):
                stale.append(rel)
        else:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(content, encoding="utf-8", newline="")
    n_nca = sum(1 for t in terms if t.get("nca"))
    if stale:
        print("Out of date, run: python scripts/build.py", file=sys.stderr)
        for s in stale:
            print("  - " + s, file=sys.stderr)
        return 1
    print(f"OK: {len(terms)} terms in {len(cats)} sections, {n_nca} with NCA Arabic names."
          + ("" if args.check else f" Wrote {len(outs)} files."))
    return 0


if __name__ == "__main__":
    sys.exit(main())
