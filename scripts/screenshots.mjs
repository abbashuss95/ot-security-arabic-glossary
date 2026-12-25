// Takes the screenshots used in the README (docs/images/*.png).
// Run: npm install && node scripts/screenshots.mjs
import { fileURLToPath, pathToFileURL } from 'node:url';
import { launch } from './chrome.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const base = pathToFileURL(root + 'docs/index.html').href;
const img = (n) => root + 'docs/images/' + n;
const browser = await launch();

async function shot(name, query, { width = 1280, height = 820, mobile = false, before, clip, selector } = {}) {
  const p = await browser.newPage();
  await p.setViewport({ width, height, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile });
  await p.goto(base + query, { waitUntil: 'load' });
  await p.waitForFunction('window.__glossaryReady === true');
  await p.evaluate(() => document.fonts.ready);
  if (before) await before(p);
  await new Promise((r) => setTimeout(r, 350));
  if (selector) {
    await p.addStyleTag({ content: '.bar{position:static!important}' });
    const el = await p.$(selector); await el.screenshot({ path: img(name) }); }
  else await p.screenshot({ path: img(name), clip });
  await p.close();
  console.log('wrote docs/images/' + name);
}

await shot('home.png', '?theme=light');
await shot('search-arabic.png', '?theme=light&q=' + encodeURIComponent('المنطقة المحايدة'));
await shot('filter-nca.png', '?theme=light&cat=nca');
await shot('dark.png', '?theme=dark&cat=protocols');
await shot('mobile.png', '?theme=light&q=plc', { width: 390, height: 844, mobile: true });
await shot('purdue-card.png', '?theme=light', { width: 1100, height: 900, selector: '#purdue-model' });
await shot('zones-card.png', '?theme=light', { width: 1100, height: 900, selector: '#zone' });
await shot('flashcards.png', '?theme=light&cat=starter', { width: 900, height: 700, before: async (p) => {
  await p.click('#cards'); await p.click('#fc-flip'); } });
await browser.close();
