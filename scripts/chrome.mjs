// Finds a Chrome or Chromium to drive. Set CHROME_PATH to choose one.
import { existsSync } from 'node:fs';
import puppeteer from 'puppeteer-core';

export function chromePath() {
  const list = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
    '/tmp/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    'C:/Program Files/Google/Chrome/Application/chrome.exe'].filter(Boolean);
  const p = list.find((x) => existsSync(x));
  if (!p) { console.error('No Chrome found. Set CHROME_PATH to your Chrome or Chromium.'); process.exit(2); }
  return p;
}

export function launch() {
  return puppeteer.launch({
    executablePath: chromePath(), headless: true,
    args: ['--no-sandbox', '--disable-gpu', '--allow-file-access-from-files', '--font-render-hinting=none'],
  });
}
