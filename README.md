<h1 align="center">ot-security-arabic-glossary</h1>

<p align="center"><a href="README.ar.md">العربية</a> · English</p>

<p align="center">
  <b>An Arabic-English glossary of OT and ICS security terms, with a plain Arabic explanation and a real-world example for every term.</b><br>
  140 terms · 34 use the NCA's official Arabic names · offline search page · printable PDF · Excel and flashcards
</p>

<p align="center">
  <a href="https://github.com/abbashuss95/ot-security-arabic-glossary/actions/workflows/check.yml"><img alt="check" src="https://github.com/abbashuss95/ot-security-arabic-glossary/actions/workflows/check.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="Content: CC BY 4.0" src="https://img.shields.io/badge/content-CC%20BY%204.0-lightgrey"></a>
  <a href="LICENSE-CODE"><img alt="Code: MIT" src="https://img.shields.io/badge/code-MIT-blue"></a>
  <img alt="NCA OTCC-1:2022 terms" src="https://img.shields.io/badge/NCA-OTCC%20terms-006C35">
</p>

---

<p align="center">
  <img src="docs/images/home.png" width="62%" alt="The glossary search page in Arabic, with the search box, section filters and the first term cards">
  <img src="docs/images/mobile.png" width="22%" alt="The same page on a phone, searching for PLC">
</p>

## Start in 1 minute (no install)

1. **Open the search page:** [abbashuss95.github.io/ot-security-arabic-glossary](https://abbashuss95.github.io/ot-security-arabic-glossary/). It works on a phone too.
   - Offline: download [docs/index.html](docs/index.html) (click **Download raw file** on that page) and double-click it. It is one file with everything inside, so it works without internet, for example on a plant laptop.
2. **Type any word** in Arabic or English: `PLC`, `المنطقة المحايدة`, `مودبس`, `Purdue`. Hamza, ta marbuta and diacritics don't matter.
3. **New to OT security?** Tap **ابدأ هنا** (Start here) to see the 26 terms to learn first.

Prefer paper or a spreadsheet? Download the [PDF (28 A4 pages)](print/ot-security-arabic-glossary.pdf) or the [Excel file (CSV)](exports/glossary.csv). You can also read the [whole glossary on GitHub](GLOSSARY.md) without opening anything.

## What is this, in plain words?

People who work on plants, substations, water networks and pipelines use English terms every day: PLC, SCADA, DMZ, Purdue, IEC 62443. Many of them think and write in Arabic, and Saudi regulations from the National Cybersecurity Authority (NCA) are published in Arabic first. Good Arabic explanations of these terms are hard to find.

This glossary gives each term:

- its **Arabic name**, and the **NCA's own Arabic name** where the NCA publishes one (marked **تسمية الهيئة**)
- a **short, plain explanation in Arabic** that a new engineer or a GRC analyst can follow
- **a real example** from a plant, a utility or a real incident
- a **one-line English definition**, other Arabic names in use, and **links to related terms**

It is for OT and IT engineers moving into OT security, GRC and compliance teams working on OTCC, students, trainers, and anyone writing Arabic reports or policies about OT.

## What's inside

| Section | Terms | Examples |
|---|---:|---|
| أساسيات · Basics | 17 | OT, IT, ICS, availability, safety, consequence |
| الأنظمة والأجهزة · Systems and devices | 18 | PLC, RTU, SCADA, HMI, SIS, data diode, jump host |
| البروتوكولات · Protocols | 15 | Modbus, DNP3, IEC 104, IEC 61850, OPC UA, S7comm |
| العمارة والشبكات · Architecture and networks | 16 | Purdue model, DMZ, zones and conduits, segmentation |
| المعايير والحوكمة · Standards and governance | 29 | OTCC, ECC, IEC 62443, security levels, risk assessment |
| الهجمات والتهديدات · Threats and attacks | 24 | Stuxnet, TRITON, Shamoon, Industroyer, ransomware |
| الكشف والاستجابة · Detection and response | 21 | network monitoring, baseline, incident response, tabletop |

| File | What it is | Who it's for |
|---|---|---|
| [docs/index.html](docs/index.html) | The search page, one file, works offline | Everyone |
| [GLOSSARY.md](GLOSSARY.md) | Every term as tables you can read on GitHub | Quick reading, sharing a link |
| [print/ot-security-arabic-glossary.pdf](print/ot-security-arabic-glossary.pdf) | Printable A4 booklet, grouped by section | Training, control rooms, offline reading |
| [exports/glossary.csv](exports/glossary.csv) | Spreadsheet, opens in Excel with Arabic shown correctly | GRC teams, translators, report writers |
| [exports/glossary.json](exports/glossary.json) | The same data for programs | Developers |
| [exports/flashcards.tsv](exports/flashcards.tsv) | English on the front, Arabic and explanation on the back | Self-study in Anki or Quizlet |
| [data/terms/](data/terms/) | The source: one YAML file per section | Contributors |

## A suggested learning path

If you are new, read the sections in this order. Each one builds on the one before.

```mermaid
flowchart LR
    A["1. Basics<br/>OT, IT, safety"] --> B["2. Systems and devices<br/>PLC, SCADA, HMI"]
    B --> C["3. Protocols<br/>Modbus, DNP3, OPC UA"]
    C --> D["4. Architecture<br/>Purdue, DMZ, zones"]
    D --> E["5. Threats<br/>Stuxnet, TRITON, ransomware"]
    E --> F["6. Detection and response<br/>monitoring, IR, tabletop"]
    F --> G["7. Standards<br/>OTCC, IEC 62443"]
```

## What a term looks like

This is the entry for **DMZ**, exactly as it appears in the page and in the PDF:

> ### المنطقة المحايدة
> **Demilitarized Zone (IT/OT DMZ) · DMZ** · العمارة والشبكات · **تسمية الهيئة** · ابدأ هنا
>
> شبكة صغيرة بين شبكة الشركة وشبكة OT، توضع فيها الأنظمة التي يحتاجها الطرفان مثل نسخة من المؤرّخ وخادم التحديثات والخادم الوسيط. القاعدة الذهبية أن لا يمر أي اتصال مباشر من IT إلى OT، بل ينتهي كل اتصال داخل المنطقة المحايدة.
>
> **مثال:** موظفو الإدارة يقرؤون تقارير الإنتاج من نسخة المؤرّخ في المنطقة المحايدة، ولا يصلون أبدًا إلى المؤرّخ الأصلي في المستوى 3.
>
> *A buffer network between IT and OT where shared services sit, so no traffic passes directly between them.*
>
> أسماء أخرى: المنطقة منزوعة السلاح، المستوى 3.5 · مرتبط: Purdue model, firewall, jump host, data diode, historian

## Using the search page, step by step

1. **Search.** Type in the box at the top. Results update as you type, and matching words are highlighted. Every word you type must match, so `منفذ 502` finds Modbus. Press `/` to jump to the search box and `Esc` to clear it.
2. **Filter.** Tap a chip under the box: **الكل** (all), **ابدأ هنا** (start here), **تسمية الهيئة** (NCA names only) or one of the seven sections. Each chip shows how many terms match your search.
3. **Sort.** Choose by section, Arabic A to Z, or English A to Z.
4. **Follow links.** Each card ends with related terms. Tap one to jump to it.
5. **Share a term.** Tap **انسخ رابط المصطلح** (copy link) on a card. The link opens the page on that term, for example `…/#dmz`. Search links work too, for example `?q=modbus` or `?cat=protocols`.
6. **Test yourself.** Tap **بطاقات تعلّم** (flashcards). You see the English term, guess the Arabic, then flip. It uses the terms you have filtered, so pick **ابدأ هنا** first if you are new.
7. **Print.** Tap **طباعة / PDF** to print every term grouped by section, or save it as a PDF from the print dialog.
8. **Night mode.** Tap **الوضع الليلي**. The page remembers your choice.

<p align="center">
  <img src="docs/images/search-arabic.png" width="48%" alt="Searching for المنطقة المحايدة: the DMZ card comes first and the words are highlighted">
  <img src="docs/images/filter-nca.png" width="48%" alt="The NCA names filter showing the 34 terms that use the NCA's Arabic names">
</p>
<p align="center">
  <img src="docs/images/flashcards.png" width="48%" alt="A flashcard showing Firewall on the front and the Arabic explanation after flipping">
  <img src="docs/images/dark.png" width="48%" alt="The protocols section in night mode">
</p>

### Diagrams inside the glossary

Two terms come with a diagram, because they are much easier to understand with one.

<p align="center">
  <img src="docs/images/purdue-card.png" width="48%" alt="The Purdue model card with a diagram of levels 0 to 5 and the DMZ at level 3.5 between two firewalls">
  <img src="docs/images/zones-card.png" width="48%" alt="The zone card with a diagram of three zones joined only by conduits">
</p>

### The PDF

<p align="center">
  <img src="docs/images/pdf-cover.png" width="32%" alt="First page of the PDF, with the title and the Basics section">
  <img src="docs/images/pdf-page.png" width="32%" alt="A PDF page with the Purdue model diagram">
</p>

### Excel and flashcard apps

- **Excel:** open [exports/glossary.csv](exports/glossary.csv). Arabic shows correctly because the file is saved as UTF-8 with a BOM. Use the filter on the `category`, `nca_term` or `start_here` columns.
- **Anki:** File, then Import, choose `flashcards.tsv`, set the field separator to Tab and allow HTML in fields. The third column is the section, which you can map to a tag.
- **Quizlet:** Create, then Import, paste the file contents and choose Tab between term and definition.

## Where the Arabic names come from

- **34 terms** use the Arabic name printed in **Appendix A, Terms and Definitions, of the NCA's Operational Technology Cybersecurity Controls (OTCC-1:2022)**. They are marked **تسمية الهيئة** on the page and `nca: true` in the data. The list of names is transcribed in [data/nca-otcc-terms.yaml](data/nca-otcc-terms.yaml), and a test checks that every one is used exactly once. Only the names are taken; **the explanations are written for this project**, not copied from the NCA.
- Some NCA names differ from what people say at work. For example, the NCA calls a jump host **نقاط الوصول عن بعد** and defense in depth **الدفاع الأمني متعدد المراحل**. The common names are listed under **أسماء أخرى** (other names), and the search finds both.
- All other Arabic names and every explanation and example were written for this project, in Modern Standard Arabic, using the names most used by Arabic-speaking OT teams. No definitions were copied from copyrighted glossaries or standards.

## How it's built

Everything is generated from the YAML files in `data/`. You never edit the page, the PDF or the spreadsheet by hand.

```mermaid
flowchart LR
    Y["data/terms/*.yaml<br/>one file per section"] --> B["scripts/build.py<br/>checks the data"]
    N["data/nca-otcc-terms.yaml<br/>NCA names"] -.-> T
    B --> H["docs/index.html<br/>search page"]
    B --> M["GLOSSARY.md"]
    B --> C["exports/<br/>CSV, JSON, flashcards"]
    H --> P["scripts/make-pdf.mjs<br/>print/*.pdf"]
    H --> T["tests<br/>data, search, real browser"]
```

The page is one HTML file of about 310 KB. The data, the code, two diagrams and the Arabic font (Noto Sans, SIL OFL) are all inside it. It makes no network requests, which the browser tests check.

## Add or fix a term

You don't need to write code. Open the right file in [data/terms/](data/terms/), copy an entry, and change it. The fields are explained in [CONTRIBUTING.md](CONTRIBUTING.md). If you prefer, [open an issue with the "Suggest a term" form](../../issues/new/choose) and someone will add it.

To check and rebuild on your computer:

```bash
pip install -r requirements.txt
python scripts/build.py            # checks the data and rebuilds the page, GLOSSARY.md and exports
python -m unittest discover -s tests -v
```

The checker stops with a clear message if something is wrong, for example a missing example, a related term that doesn't exist, or the same Arabic name used twice.

## Tests

Every push runs these on GitHub Actions ([check.yml](.github/workflows/check.yml)):

- **Data:** every term has all fields, ids are unique, related terms exist, the 34 NCA names match the transcribed list, and the generated files are up to date.
- **Search:** unit tests for Arabic normalization and ranking, including that every term is found by its own Arabic and English names.
- **Real browser:** Chrome opens the page and checks loading, search in both languages, filters, sorting, related links, deep links, keyboard shortcuts, night mode, flashcards, the print layout, and that a 375 px phone screen has no sideways scrolling.

To run the browser tests yourself: `npm install`, then `CHROME_PATH=/path/to/chrome npm run e2e`. `npm run pdf` rebuilds the PDF and `node scripts/screenshots.mjs` retakes the images in this README.

## Similar projects

I searched GitHub in December 2026. There are general Arabic cybersecurity glossaries, such as [Cyber-Security-Glossary](https://github.com/AhmMashhour/Cyber-Security-Glossary) and [arabic-cyber-keywords](https://github.com/Alsumaitti/arabic-cyber-keywords), and an Arabic OT security handbook, [ot-security-handbook](https://github.com/selmux/ot-security-handbook). I didn't find a glossary dedicated to OT and ICS terms with the NCA's Arabic names, examples and a searchable offline page. If you know one, please open an issue.

## Related projects

- [otcc-mapping](https://github.com/abbashuss95/otcc-mapping): OTCC controls mapped to IEC 62443 and other frameworks
- [otcc-assessment-kit](https://github.com/abbashuss95/otcc-assessment-kit): a self-assessment kit for OTCC
- [ot-ir-playbooks-ksa](https://github.com/abbashuss95/ot-ir-playbooks-ksa): printable OT incident response playbooks for Saudi Arabia

## License

The glossary content is licensed under [CC BY 4.0](LICENSE). The code is licensed under the [MIT License](LICENSE-CODE). The bundled Noto Sans font is under the [SIL Open Font License](src/fonts/OFL.txt). The NCA's Arabic term names belong to the NCA. This project is not affiliated with or endorsed by the NCA, IEC, ISA, NIST, MITRE or SANS.
