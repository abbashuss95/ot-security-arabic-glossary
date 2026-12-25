# Contributing · المساهمة

Thank you for helping. Most contributions are a new term or a better explanation, and you don't need to write code for either.

شكرًا لمساهمتك. أغلب المساهمات مصطلح جديد أو شرح أوضح، ولا تحتاج إلى برمجة لأيٍّ منهما.

## Suggest a term without editing files · اقترح مصطلحًا دون تعديل ملفات

Open an issue with the **Suggest a term** form. Give the English name, the Arabic name you use, and if you can, a one-line example.

افتح Issue بنموذج **اقتراح مصطلح**، واكتب الاسم الإنجليزي والاسم العربي الذي تستخدمه، ومثالًا في سطر واحد إن أمكن.

## Add a term yourself · أضف المصطلح بنفسك

1. Open the file for the right section in `data/terms/` (for example `protocols.yaml`).
2. Copy an existing entry and change it. Keep the two-space indentation.
3. Run `python scripts/build.py`. It checks the data and rebuilds the page, `GLOSSARY.md` and the files in `exports/`.
4. Commit the YAML change together with the rebuilt files. CI fails if the generated files are out of date.

```yaml
- id: modbus                     # lower-case words joined by "-", never change it later (links use it)
  en: Modbus (TCP and RTU)       # English name
  abbr: PLC                      # optional abbreviation
  ar: مودبس                      # Arabic name. If the NCA publishes one, use it exactly and add nca: true
  ar_alt: [بروتوكول مودبس]       # optional other Arabic names people use (searchable)
  nca: true                      # only if the Arabic name is in data/nca-otcc-terms.yaml
  starter: true                  # only for the short "start here" list (keep it under 30)
  figure: purdue                 # optional, one of the diagrams in src/figures/
  def_ar: شرح بسيط في جملتين أو ثلاث.
  example_ar: مثال من مصنع أو محطة أو حادثة حقيقية.
  def_en: One-line English definition.
  related: [industrial-protocol, deep-packet-inspection]   # at least one existing id
  refs: ["NCA OTCC-1:2022"]      # optional standard or document references
```

If a value contains a colon followed by a space (`: `), put the whole value in single quotes.

إذا احتوت القيمة على نقطتين بعدهما مسافة (`: `)، ضع القيمة كاملة بين علامتي تنصيص مفردتين.

## Writing style · أسلوب الكتابة

- Modern Standard Arabic, short sentences, words a new engineer understands. اكتب بالفصحى وبجمل قصيرة وكلمات يفهمها مهندس جديد.
- Explain what the thing is and why it matters for security or safety. اشرح ما هو الشيء ولماذا يهم الأمن أو السلامة.
- The example should be concrete: a plant, a device, a real incident. المثال يكون ملموسًا: مصنع أو جهاز أو حادثة حقيقية.
- Write in your own words. Don't copy definitions from standards, vendors or other glossaries. اكتب بأسلوبك، ولا تنسخ تعريفات من المعايير أو الشركات أو القواميس الأخرى.
- Use commas or full stops instead of long dashes; the checker rejects `—` and `–`. استخدم الفاصلة أو النقطة بدل الشرطة الطويلة.
- For real incidents, state only well-documented facts and don't name a victim organization that hasn't confirmed it. في الحوادث الحقيقية اذكر الحقائق الموثقة فقط.

## Run the tests · تشغيل الفحوصات

```bash
pip install -r requirements.txt
python scripts/build.py --check
python -m unittest discover -s tests -v
node --test tests/search.test.mjs
npm install && CHROME_PATH=/path/to/chrome npm run e2e   # real browser tests
npm run pdf                                              # rebuild the PDF after content changes
node scripts/screenshots.mjs                             # retake README images after design changes
```

## Release checklist · قبل إصدار نسخة جديدة

1. Update `VERSION` and `CHANGELOG.md`.
2. `python scripts/build.py`, `npm run pdf`, and if the design changed, `node scripts/screenshots.mjs`.
3. Update the term counts in both README files if they changed.
