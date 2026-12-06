#!/usr/bin/env node
/**
 * qa_audit.mjs
 * Headless Chrome visual & geometry QA for single-file 1920x1080 HTML decks.
 * Security: binds strictly to 127.0.0.1 and jails file serving to the deck's directory.
 * Checks:
 *  1. 1920x1080 final-state overflow, sibling [data-qa-box] collisions, and headline wrap check
 *  2. 1024x768 (4:3 projector) uniform scaling without clipping or flexbox compression
 *  3. Saves per-slide PNG screenshots for visual inspection
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');

const inputHtml = process.argv[2];
const outDirArg = process.argv[3] || './work/qa';

if (!inputHtml) {
  console.error('Usage: node qa_audit.mjs <deck.html> [outDir]');
  process.exit(1);
}

const absHtml = path.resolve(inputHtml);
const baseDir = path.dirname(absHtml);
const htmlFileName = path.basename(absHtml);
const outDir = path.resolve(outDirArg);
fs.mkdirSync(outDir, { recursive: true });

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

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2'
};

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
      const ext = path.extname(target).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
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
    '[qa_audit] Could not find local Chrome/Edge/Chromium. Install Chrome/Edge or set CHROME_PATH=/path/to/browser.'
  );
  server.close();
  process.exit(1);
}
const browser = await chromium.launch({
  headless: true,
  executablePath: chromePath
});

try {
  const page = await browser.newPage({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1
  });

  const consoleErrors = [];
  page.on('pageerror', (err) => consoleErrors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  const url = `http://127.0.0.1:${port}/${encodeURIComponent(htmlFileName)}`;
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);

  const slideCount = await page.evaluate(() => document.querySelectorAll('.slide').length);
  const rawHtml = fs.readFileSync(absHtml, 'utf8');
  const katexFontFaces = (rawHtml.match(/@font-face\{/g) || []).length;

  const report = {
    file: absHtml,
    fileSizeKB: Number((fs.statSync(absHtml).size / 1024).toFixed(1)),
    slideCount,
    consoleErrors,
    craftDiagnostics: {
      equations: { totalKatexNodes: 0, katexFontFaces, warnings: [] },
      motion: { stepElements: 0, svgFlowPaths: 0, eqSpotlights: 0, interactiveControls: 0, warnings: [] },
      whitespace: { hollowVoidWarnings: [] }
    },
    slides: [],
    projector4x3: null,
    summary: { passed: true, totalIssues: 0, totalWarnings: 0 }
  };

  for (let i = 0; i < slideCount; i++) {
    await page.evaluate((idx) => {
      if (window.__deckGoTo) {
        window.__deckGoTo(idx, { revealAll: true, instant: true });
      } else {
        document.querySelectorAll('.slide').forEach((s, k) => {
          s.classList.toggle('active', k === idx);
        });
      }
    }, i);
    await page.waitForTimeout(120);

    const metrics = await page.evaluate((idx) => {
      const slide = document.querySelectorAll('.slide')[idx];
      const slideRect = slide.getBoundingClientRect();
      const issues = [];
      const warnings = [];

      if (slide.scrollHeight > slide.clientHeight + 2) {
        issues.push({
          type: 'slide-vertical-overflow',
          scrollHeight: slide.scrollHeight,
          clientHeight: slide.clientHeight
        });
      }
      if (slide.scrollWidth > slide.clientWidth + 2) {
        issues.push({
          type: 'slide-horizontal-overflow',
          scrollWidth: slide.scrollWidth,
          clientWidth: slide.clientWidth
        });
      }

      // Check .assertion-title line count (warn if wrapped to > 1 line for CJK titles or > 2 lines overall)
      const h2 = slide.querySelector('.assertion-title');
      if (h2) {
        const st = getComputedStyle(h2);
        const lh = parseFloat(st.lineHeight) || parseFloat(st.fontSize) * 1.25;
        const lines = Math.round(h2.getBoundingClientRect().height / lh);
        if (lines > 2) {
          issues.push({ type: 'headline-too-tall', lines, text: h2.textContent.trim() });
        } else if (lines === 2 && /[\u4e00-\u9fff]/.test(h2.textContent)) {
          warnings.push({ type: 'cjk-headline-wrapped-check-orphan', lines, text: h2.textContent.trim() });
        }
      }

      const boxes = Array.from(slide.querySelectorAll('[data-qa-box]')).filter((el) => {
        const st = getComputedStyle(el);
        return st.display !== 'none' && st.visibility !== 'hidden' && !el.closest('[data-qa-overlay]');
      });

      const rects = boxes.map((el, k) => {
        const r = el.getBoundingClientRect();
        const label = el.getAttribute('data-qa-box') || `box-${k}`;
        if (el.scrollHeight > el.clientHeight + 3) {
          issues.push({
            type: 'box-vertical-overflow',
            label,
            scrollHeight: el.scrollHeight,
            clientHeight: el.clientHeight
          });
        }
        if (el.scrollWidth > el.clientWidth + 3) {
          issues.push({
            type: 'box-horizontal-overflow',
            label,
            scrollWidth: el.scrollWidth,
            clientWidth: el.clientWidth
          });
        }
        if (
          r.left < slideRect.left - 2 ||
          r.top < slideRect.top - 2 ||
          r.right > slideRect.right + 2 ||
          r.bottom > slideRect.bottom + 2
        ) {
          issues.push({
            type: 'box-outside-stage',
            label,
            rect: { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom) }
          });
        }
        return { el, label, r };
      });

      for (let a = 0; a < rects.length; a++) {
        for (let b = a + 1; b < rects.length; b++) {
          const A = rects[a];
          const B = rects[b];
          if (A.el.contains(B.el) || B.el.contains(A.el)) continue;
          const overlapX = Math.min(A.r.right, B.r.right) - Math.max(A.r.left, B.r.left);
          const overlapY = Math.min(A.r.bottom, B.r.bottom) - Math.max(A.r.top, B.r.top);
          if (overlapX > 2 && overlapY > 2) {
            issues.push({
              type: 'box-collision',
              between: [A.label, B.label],
              overlapPx: { x: Math.round(overlapX), y: Math.round(overlapY) }
            });
          }
        }
      }

      // Craft diagnostics per slide: equations, motion inventory, and tall-card hollow-void detection
      const katexNodes = slide.querySelectorAll('.katex').length;
      const eqWarnings = [];
      slide.querySelectorAll('.math-block .katex').forEach((kEl, kIdx) => {
        const fsPx = parseFloat(getComputedStyle(kEl).fontSize) || 0;
        const kr = kEl.getBoundingClientRect();
        const parentBox = kEl.closest('.card-light, .card-dark, [data-qa-box]');
        if (fsPx > 0 && fsPx < 19) {
          eqWarnings.push({ slide: idx + 1, type: 'small-display-equation', fontSizePx: Math.round(fsPx), index: kIdx });
        }
        if (parentBox && kr.width > parentBox.getBoundingClientRect().width - 12) {
          eqWarnings.push({ slide: idx + 1, type: 'wide-display-equation', widthPx: Math.round(kr.width), index: kIdx });
        }
      });

      const motionCounts = {
        steps: slide.querySelectorAll('.step').length,
        svgFlows: slide.querySelectorAll('.svg-flow').length,
        eqSpotlights: slide.querySelectorAll('.eq-stage').length,
        interactiveControls: slide.querySelectorAll('.pill-btn, input[type="range"], [data-modal]').length
      };

      const hollowWarnings = [];
      for (const item of rects) {
        const el = item.el;
        // Only check standalone tall card-like boxes (skip grid wrappers and SVG-heavy figure boxes)
        if (item.r.height < 360 || el.querySelector('svg, table')) continue;
        const kids = Array.from(el.children).filter((c) => {
          const st = getComputedStyle(c);
          return st.display !== 'none' && st.visibility !== 'hidden' && c.getBoundingClientRect().height > 8;
        });
        if (kids.length >= 2) {
          let maxGap = 0;
          for (let k = 0; k < kids.length - 1; k++) {
            const g = kids[k + 1].getBoundingClientRect().top - kids[k].getBoundingClientRect().bottom;
            if (g > maxGap) maxGap = g;
          }
          if (maxGap > 165) {
            hollowWarnings.push({
              slide: idx + 1,
              box: item.label,
              type: 'potential-hollow-void',
              maxInternalGapPx: Math.round(maxGap)
            });
          }
        }
      }

      const headline = slide.querySelector('h1, h2')?.textContent?.trim().slice(0, 80) || '';
      return {
        slideIndex: idx + 1,
        headline,
        boxCount: boxes.length,
        issues,
        warnings,
        craft: { katexNodes, eqWarnings, motionCounts, hollowWarnings }
      };
    }, i);

    const shotName = `slide-${String(i + 1).padStart(2, '0')}.png`;
    await page.screenshot({ path: path.join(outDir, shotName) });
    report.craftDiagnostics.equations.totalKatexNodes += metrics.craft.katexNodes;
    report.craftDiagnostics.equations.warnings.push(...metrics.craft.eqWarnings);
    report.craftDiagnostics.motion.stepElements += metrics.craft.motionCounts.steps;
    report.craftDiagnostics.motion.svgFlowPaths += metrics.craft.motionCounts.svgFlows;
    report.craftDiagnostics.motion.eqSpotlights += metrics.craft.motionCounts.eqSpotlights;
    report.craftDiagnostics.motion.interactiveControls += metrics.craft.motionCounts.interactiveControls;
    report.craftDiagnostics.whitespace.hollowVoidWarnings.push(...metrics.craft.hollowWarnings);

    const { craft, ...slideEntry } = metrics;
    report.slides.push({ ...slideEntry, screenshot: shotName });
    report.summary.totalIssues += metrics.issues.length;
    report.summary.totalWarnings += metrics.warnings.length + metrics.craft.eqWarnings.length + metrics.craft.hollowWarnings.length;
  }

  // Deck-level craft checks (offline KaTeX font completeness + purposeful motion presence)
  if (report.craftDiagnostics.equations.totalKatexNodes > 0 && katexFontFaces < 18) {
    report.craftDiagnostics.equations.warnings.push({
      type: 'incomplete-katex-fonts',
      foundFontFaces: katexFontFaces,
      expectedAtLeast: 18
    });
    report.summary.totalIssues += 1;
  }
  const m = report.craftDiagnostics.motion;
  if (slideCount >= 4 && m.stepElements + m.svgFlowPaths + m.eqSpotlights + m.interactiveControls === 0) {
    report.craftDiagnostics.motion.warnings.push({
      type: 'no-purposeful-motion-detected',
      hint: 'Consider adding SVG step-draw, KaTeX spotlight scale-up, or interactive parameter views where helpful.'
    });
    report.summary.totalWarnings += 1;
  }

  // Test 4:3 projector viewport (1024x768) letterboxing
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.waitForTimeout(100);
  const p43 = await page.evaluate(() => {
    const stage = document.querySelector('.deck-stage');
    const r = stage.getBoundingClientRect();
    const ok =
      r.left >= -1 &&
      r.top >= -1 &&
      r.right <= window.innerWidth + 1 &&
      r.bottom <= window.innerHeight + 1 &&
      Math.abs(r.width / r.height - 16 / 9) < 0.02;
    return {
      ok,
      stageRect: {
        left: Math.round(r.left),
        top: Math.round(r.top),
        width: Math.round(r.width),
        height: Math.round(r.height)
      }
    };
  });
  report.projector4x3 = p43;
  if (!p43.ok) report.summary.totalIssues += 1;
  if (consoleErrors.length > 0) report.summary.totalIssues += consoleErrors.length;
  report.summary.passed = report.summary.totalIssues === 0;

  const reportPath = path.join(outDir, 'report.json');
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2), 'utf8');
  console.log(
    `[qa_audit] Audited ${slideCount} slides (${report.fileSizeKB} KB). Issues: ${report.summary.totalIssues}. Warnings: ${report.summary.totalWarnings}. 4:3 OK: ${p43.ok}. Report: ${reportPath}`
  );
  if (!report.summary.passed) {
    for (const s of report.slides) {
      if (s.issues.length > 0) console.log(`  Slide ${s.slideIndex}: ${JSON.stringify(s.issues)}`);
    }
    if (consoleErrors.length > 0) console.log(`  Console errors: ${JSON.stringify(consoleErrors)}`);
    process.exitCode = 1;
  }
} finally {
  await browser.close();
  server.close();
}
