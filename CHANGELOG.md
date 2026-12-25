# Changelog

## 1.0.2 · 2026-12-25

- Phones: the search box hint is shortened to fit the box, the sort box shows its whole text, and the filter chips wrap instead of scrolling sideways.
- Tests: the search box, sort box, buttons and chips show their whole text at 320 to 500 px.

## 1.0.1 · 2026-12-25

- PDF: the header text no longer touches or runs past the right edge; inner padding in print.
- Page: related-term jumps keep the title visible; one clear button; smaller bar on phones.
- Wording: "سلامة المعلومة" used for integrity in the CIA triad, so it is not confused with safety; clearer TRITON example.
- Zones diagram shown once (on the zone term).
- Tests: cut-off checks at six screen widths and in the print layout; link, image and anchor checks for the Markdown files.

## 1.0.0 · 2026-12-25

First release.

- 140 OT/ICS security terms in seven sections, each with an Arabic name, a plain Arabic explanation, a real-world example, a one-line English definition and related terms.
- 34 terms use the Arabic names from Appendix A of the NCA's OTCC-1:2022, listed in `data/nca-otcc-terms.yaml`.
- Offline search page (`docs/index.html`): Arabic-aware search, section filters, a "start here" list, sorting, related-term links, shareable links, flashcards, night mode and a print layout. Diagrams for the Purdue model and zones and conduits.
- Printable PDF, Excel-ready CSV, JSON, Anki/Quizlet flashcards and a readable `GLOSSARY.md`, all generated from the YAML data.
- Data checks, search unit tests and real-browser tests on GitHub Actions; GitHub Pages workflow for the search page.
