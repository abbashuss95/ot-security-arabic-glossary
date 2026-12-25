// Opens docs/index.html in a real Chrome/Chromium and checks that the page works.
// Run: CHROME_PATH=/path/to/chrome node tests/e2e.mjs
// On GitHub Actions the Chrome that comes with the runner is used.
import puppeteer from 'puppeteer-core';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const page_url = pathToFileURL(root + 'docs/index.html').href;
const data = JSON.parse(readFileSync(root + 'exports/glossary.json', 'utf8'));
const N = data.terms.length;
const NCA = data.terms.filter((t) => t.nca).length;
const STARTER = data.terms.filter((t) => t.starter).length;

const candidates = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/tmp/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean);
const executablePath = candidates.find((p) => existsSync(p));
if (!executablePath) { console.error('No Chrome found. Set CHROME_PATH.'); process.exit(2); }

const browser = await puppeteer.launch({
  executablePath, headless: true,
  args: ['--no-sandbox', '--disable-gpu', '--allow-file-access-from-files', '--font-render-hinting=none'],
});
let failed = 0, passed = 0;
async function check(name, fn) {
  try { await fn(); passed++; console.log('  ok  ' + name); }
  catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + (e && e.message)); }
}
function eq(a, b, msg) { if (a !== b) throw new Error(`${msg || ''} expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }
function ok(v, msg) { if (!v) throw new Error(msg || 'expected true'); }

async function open(query = '', viewport = { width: 1280, height: 900 }) {
  const p = await browser.newPage();
  const errors = [];
  p.on('pageerror', (e) => errors.push(String(e)));
  p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  p.on('request', (r) => { if (!r.url().startsWith('file:') && !r.url().startsWith('data:')) errors.push('network request: ' + r.url()); });
  await p.setViewport(viewport);
  await p.goto(page_url + query, { waitUntil: 'load' });
  await p.waitForFunction('window.__glossaryReady === true');
  p.errors = errors;
  return p;
}
const cards = (p) => p.$$eval('#results .card', (els) => els.map((e) => e.id));
async function type(p, text) {
  await p.click('#q', { clickCount: 3 });
  await p.keyboard.press('Backspace');
  if (text) await p.type('#q', text);
  await new Promise((r) => setTimeout(r, 300));
}

console.log(`Testing ${page_url} with ${executablePath}`);

await check('page loads with every term, no errors and no network requests', async () => {
  const p = await open();
  eq((await cards(p)).length, N, 'cards');
  eq(await p.$eval('html', (h) => h.dir), 'rtl');
  ok(await p.evaluate(() => document.fonts.check('16px "Glossary Sans"', 'أمن')), 'Arabic font loaded');
  eq(p.errors.length, 0, 'errors: ' + p.errors.join(' | '));
  await p.close();
});

await check('search in English, Arabic and without hamza', async () => {
  const p = await open();
  await type(p, 'plc'); eq((await cards(p))[0], 'plc');
  await type(p, 'المنطقه المحايده'); eq((await cards(p))[0], 'dmz');
  await type(p, 'مودبس'); eq((await cards(p))[0], 'modbus');
  await type(p, 'Modbus'); ok((await p.$$('#results mark')).length > 0, 'matches are highlighted');
  await type(p, 'xqzvjkw'); eq((await cards(p)).length, 0); ok(!(await p.$eval('#empty', (e) => e.hidden)), 'empty message shown');
  await p.click('#reset'); await new Promise((r) => setTimeout(r, 100));
  eq((await cards(p)).length, N, 'reset shows all');
  await p.close();
});

await check('filter chips: start here, NCA names and one section', async () => {
  const p = await open();
  await p.click('.chip[data-cat=starter]'); eq((await cards(p)).length, STARTER, 'starter');
  await p.click('.chip[data-cat=nca]'); eq((await cards(p)).length, NCA, 'nca');
  await p.click('.chip[data-cat=protocols]');
  eq((await cards(p)).length, data.terms.filter((t) => t.cat === 'protocols').length, 'protocols');
  await p.click('.chip[data-cat=all]'); eq((await cards(p)).length, N);
  await p.close();
});

await check('sorting A to Z in English', async () => {
  const p = await open();
  await p.select('#sort', 'en');
  const first = (await cards(p))[0];
  const expect = data.terms.slice().sort((a, b) => a.en.localeCompare(b.en, 'en', { sensitivity: 'base' }))[0].id;
  eq(first, expect);
  await p.close();
});

await check('related links jump to the other term', async () => {
  const p = await open('?q=dmz');
  await p.click('#dmz .rel a[href="#purdue-model"]');
  await new Promise((r) => setTimeout(r, 200));
  ok(await p.$eval('#purdue-model', (e) => e.classList.contains('flash')), 'target highlighted');
  ok(await p.$('#purdue-model figure svg'), 'Purdue diagram shown');
  const below = await p.evaluate(() => document.getElementById('purdue-model').getBoundingClientRect().top >= document.querySelector('.bar').getBoundingClientRect().bottom - 1);
  ok(below, 'target card is not hidden under the sticky search bar');
  await p.close();
});

await check('deep link and URL state', async () => {
  const p = await open('#triton');
  ok(await p.$eval('#triton', (e) => e.classList.contains('flash')));
  await p.close();
  const p2 = await open('?q=scada&cat=devices');
  eq(await p2.$eval('#q', (e) => e.value), 'scada');
  eq((await cards(p2))[0], 'scada');
  eq(await p2.$eval('.chip[data-cat=devices]', (e) => e.getAttribute('aria-pressed')), 'true');
  await p2.close();
});

await check('keyboard: / focuses search, Escape clears', async () => {
  const p = await open();
  await p.keyboard.press('/');
  eq(await p.evaluate(() => document.activeElement.id), 'q');
  await p.keyboard.type('scada'); await new Promise((r) => setTimeout(r, 300));
  await p.keyboard.press('Escape'); await new Promise((r) => setTimeout(r, 100));
  eq(await p.$eval('#q', (e) => e.value), '');
  await p.close();
});

await check('dark mode toggles and is remembered', async () => {
  const p = await open('?theme=light');
  await p.click('#theme');
  eq(await p.$eval('html', (h) => h.dataset.theme), 'dark');
  await p.goto(page_url); await p.waitForFunction('window.__glossaryReady === true');
  eq(await p.$eval('html', (h) => h.dataset.theme), 'dark');
  await p.click('#theme');
  await p.close();
});

await check('flashcards open, flip and move on', async () => {
  const p = await open();
  await p.click('#cards');
  ok(await p.$eval('#fc', (d) => d.open), 'dialog open');
  const front = await p.$eval('#fc-front', (e) => e.textContent);
  ok(front.length > 1, 'front has text');
  await p.click('#fc-flip');
  ok(await p.$eval('#fc-card', (e) => e.classList.contains('open')), 'flipped');
  await p.click('#fc-next');
  ok(!(await p.$eval('#fc-card', (e) => e.classList.contains('open'))), 'next card starts closed');
  await p.click('#fc-close');
  await p.close();
});

await check('print layout has every term grouped by section', async () => {
  const p = await open('?print=1');
  eq((await p.$$('h2.print-cat')).length, data.categories.length, 'section headings');
  eq((await cards(p)).length, N);
  await p.close();
});

await check('mobile width: no sideways scrolling and search works', async () => {
  const p = await open('', { width: 375, height: 800, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const over = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  ok(over <= 0, 'page wider than screen by ' + over + 'px');
  await type(p, 'hmi'); eq((await cards(p))[0], 'hmi');
  const barH = await p.evaluate(() => document.querySelector('.bar').getBoundingClientRect().height);
  ok(barH < 260, 'sticky bar takes ' + barH + 'px of the phone screen');
  await p.close();
});

await browser.close();
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
