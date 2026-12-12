import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const indexPath = path.join(rootDir, 'index.html');
const cssPath = path.join(rootDir, 'styles', 'main.css');
const jsPath = path.join(rootDir, 'scripts', 'app.js');

const cssSource = fs.readFileSync(cssPath, 'utf8');
const jsSource = fs.readFileSync(jsPath, 'utf8');

// Conservative size reduction for the inlined copy only (source files stay readable):
// CSS drops comments, indentation and blank lines; JS drops indentation and blank lines.
// app.js has no template literals or line continuations, so trimming lines is safe there.
function compactLines(text) {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .join('\n');
}
if (jsSource.includes('`')) {
  throw new Error('scripts/app.js now contains template literals; update compactLines before trimming JS.');
}
const css = compactLines(cssSource.replace(/\/\*[\s\S]*?\*\//g, ''));
const js = compactLines(jsSource);
let html = fs.readFileSync(indexPath, 'utf8');

const cssStart = '<!-- NA_INLINE_CSS_START -->';
const cssEnd = '<!-- NA_INLINE_CSS_END -->';
const jsStart = '<!-- NA_INLINE_JS_START -->';
const jsEnd = '<!-- NA_INLINE_JS_END -->';

function replaceBlock(source, startMarker, endMarker, replacement) {
  const startIdx = source.indexOf(startMarker);
  const endIdx = source.indexOf(endMarker);
  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    throw new Error(`Missing inline bundle markers: ${startMarker} / ${endMarker}`);
  }
  return (
    source.slice(0, startIdx + startMarker.length) +
    '\n' +
    replacement +
    '\n' +
    source.slice(endIdx)
  );
}

html = replaceBlock(html, cssStart, cssEnd, `<style id="na-inline-css">\n${css}\n</style>`);
html = replaceBlock(html, jsStart, jsEnd, `<script id="na-inline-js">\n${js}\n</script>`);

fs.writeFileSync(indexPath, html, 'utf8');
console.log(`Bundled styles/main.css (${cssSource.length} -> ${css.length} bytes) and scripts/app.js (${jsSource.length} -> ${js.length} bytes) inline into index.html.`);
