#!/usr/bin/env node
/**
 * prebake_katex.mjs
 * Pre-renders all elements with explicit `data-tex` attribute using KaTeX (trust: true for \htmlClass)
 * and inlines katex.min.css with WOFF2-only Base64 fonts for 100% offline single-file HTML.
 * Idempotent: safe to re-run repeatedly on the same HTML file.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const katex = require('katex');

const inputPath = process.argv[2];
if (!inputPath) {
  console.error('Usage: node prebake_katex.mjs <deck.html>');
  process.exit(1);
}

const absHtmlPath = path.resolve(inputPath);
let html = fs.readFileSync(absHtmlPath, 'utf8');

function decodeHtmlAttr(str) {
  return str
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

// 1. Build offline WOFF2-only KaTeX CSS (matches trailing `}` in minified @font-face rules!)
const katexDistDir = path.dirname(require.resolve('katex/dist/katex.min.css'));
let katexCss = fs.readFileSync(path.join(katexDistDir, 'katex.min.css'), 'utf8');

const fontCache = new Map();
katexCss = katexCss.replace(
  /src:([^;}]+)([;}])/g,
  (full, srcBody, terminator) => {
    const woff2Match = srcBody.match(/url\((['"]?)(fonts\/[^'")]+\.woff2)\1\)/);
    if (!woff2Match) return full;
    const relFontPath = woff2Match[2];
    let dataUri = fontCache.get(relFontPath);
    if (!dataUri) {
      const fontAbs = path.join(katexDistDir, relFontPath);
      const b64 = fs.readFileSync(fontAbs).toString('base64');
      dataUri = `data:font/woff2;base64,${b64}`;
      fontCache.set(relFontPath, dataUri);
    }
    return `src:url("${dataUri}") format("woff2")${terminator}`;
  }
);

const faceCount = (katexCss.match(/@font-face\{/g) || []).length;
const styleBlock = `<style id="katex-inlined">\n${katexCss}\n</style>`;
if (html.includes('<style id="katex-inlined">')) {
  html = html.replace(/<style id="katex-inlined">[\s\S]*?<\/style>/, () => styleBlock);
} else if (html.includes('<!-- KATEX_CSS_PLACEHOLDER -->')) {
  html = html.replace('<!-- KATEX_CSS_PLACEHOLDER -->', () => styleBlock);
} else {
  html = html.replace('</head>', () => `${styleBlock}\n</head>`);
}

// 2. Render every explicit <span|div ... data-tex="..." ...>...</span|div>
let renderedCount = 0;
const tagRegex = /<(span|div)(\s[^>]*?\bdata-tex=(["'])([\s\S]*?)\3[^>]*)>([\s\S]*?)<\/\1>/g;

html = html.replace(tagRegex, (match, tagName, attrs, _quote, rawTex) => {
  const tex = decodeHtmlAttr(rawTex).trim();
  const isDisplay =
    tagName === 'div' ||
    /\bdata-display=["']true["']/.test(attrs) ||
    /\bmath-block\b/.test(attrs);
  try {
    const rendered = katex.renderToString(tex, {
      displayMode: isDisplay,
      throwOnError: true,
      trust: true,
      strict: 'ignore',
      output: 'html'
    });
    renderedCount += 1;
    return `<${tagName}${attrs}>${rendered}</${tagName}>`;
  } catch (err) {
    console.error(`KaTeX render error for TeX:\n  ${tex}\n  ${err.message}`);
    process.exit(1);
  }
});

fs.writeFileSync(absHtmlPath, html, 'utf8');
const totalBytes = fs.statSync(absHtmlPath).size;
console.log(
  `[prebake_katex] Rendered ${renderedCount} equations, inlined ${fontCache.size} WOFF2 fonts (${faceCount} @font-face rules). File size: ${(totalBytes / 1024).toFixed(1)} KB`
);
