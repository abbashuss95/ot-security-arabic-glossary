// Prints docs/index.html (all terms, grouped by section) to print/ot-security-arabic-glossary.pdf
// Run: npm install && node scripts/make-pdf.mjs
import { fileURLToPath, pathToFileURL } from 'node:url';
import { launch } from './chrome.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const out = root + 'print/ot-security-arabic-glossary.pdf';
const browser = await launch();
const page = await browser.newPage();
await page.goto(pathToFileURL(root + 'docs/index.html').href + '?print=1&theme=light', { waitUntil: 'load' });
await page.waitForFunction('window.__glossaryReady === true');
await page.evaluate(() => document.fonts.ready);
await page.emulateMediaType('print');
await page.pdf({
  path: out, format: 'A4', printBackground: true, displayHeaderFooter: true,
  headerTemplate: '<span></span>',
  footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#666;font-family:sans-serif">ot-security-arabic-glossary · <span class="pageNumber"></span> / <span class="totalPages"></span></div>',
  margin: { top: '12mm', bottom: '14mm', left: '11mm', right: '11mm' },
});
await browser.close();
console.log('Wrote ' + out);
