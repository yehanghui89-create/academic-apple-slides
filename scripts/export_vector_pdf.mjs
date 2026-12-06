#!/usr/bin/env node
/**
 * export_vector_pdf.mjs
 * Exports a single-file 1920x1080 HTML deck to selectable-text, vector-SVG PDF via headless Chrome.
 * Security: binds strictly to 127.0.0.1, jails directory, resolves absolute paths upfront.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');

const inputHtml = process.argv[2];
const outputPdf = process.argv[3];

if (!inputHtml || !outputPdf) {
  console.error('Usage: node export_vector_pdf.mjs <deck.html> <output.pdf>');
  process.exit(1);
}

const absHtml = path.resolve(inputHtml);
const absPdf = path.resolve(outputPdf);
const baseDir = path.dirname(absHtml);
const htmlFileName = path.basename(absHtml);
fs.mkdirSync(path.dirname(absPdf), { recursive: true });

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    // macOS
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    // Windows
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, 'Google', 'Chrome', 'Application', 'chrome.exe') : null,
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    // Linux
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/microsoft-edge'
  ].filter(Boolean);
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return undefined;
}

function startJailedServer(rootDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqUrl = new URL(req.url, 'http://127.0.0.1');
      const rel = decodeURIComponent(reqUrl.pathname).replace(/^\/+/, '');
      const target = path.resolve(rootDir, rel);
      if (target !== rootDir && !target.startsWith(rootDir + path.sep)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
      if (!fs.existsSync(target) || fs.statSync(target).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      fs.createReadStream(target).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, port: server.address().port });
    });
  });
}

const { server, port } = await startJailedServer(baseDir);
const chromePath = findChrome();
if (!chromePath) {
  console.error(
    '[export_vector_pdf] Could not find local Chrome/Edge/Chromium. Install Chrome/Edge or set CHROME_PATH=/path/to/browser.'
  );
  server.close();
  process.exit(1);
}
const browser = await chromium.launch({
  headless: true,
  executablePath: chromePath
});

try {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const url = `http://127.0.0.1:${port}/${encodeURIComponent(htmlFileName)}?print=1`;
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.emulateMedia({ media: 'print' });
  await page.waitForTimeout(200);

  await page.pdf({
    path: absPdf,
    printBackground: true,
    preferCSSPageSize: true,
    margin: { top: 0, right: 0, bottom: 0, left: 0 }
  });

  const pdfSizeKB = (fs.statSync(absPdf).size / 1024).toFixed(1);
  console.log(`[export_vector_pdf] Exported vector PDF (${pdfSizeKB} KB) -> ${absPdf}`);
} finally {
  await browser.close();
  server.close();
}
