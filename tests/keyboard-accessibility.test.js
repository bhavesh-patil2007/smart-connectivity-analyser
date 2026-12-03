const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(ROOT, 'css', 'style.css'), 'utf8');

test('skip link targets #main-content with tabindex="-1"', () => {
  assert.match(html, /<a[^>]*href="#main-content"[^>]*class="[^"]*skip-link[^"]*"/);
  assert.match(html, /id="main-content"[^>]*tabindex="-1"/);
});

test('all button elements in index.html have an accessible name', () => {
  const buttonRegex = /<button\b([^>]*)>([\s\S]*?)<\/button>/g;
  let match;
  let count = 0;
  while ((match = buttonRegex.exec(html)) !== null) {
    count += 1;
    const attrs = match[1];
    const innerText = match[2].replace(/<[^>]+>/g, '').trim();
    const hasAriaLabel = /\baria-label\s*=\s*"[^"]+"/i.test(attrs);
    const hasAriaLabelledBy = /\baria-labelledby\s*=\s*"[^"]+"/i.test(attrs);
    assert.ok(
      innerText.length > 0 || hasAriaLabel || hasAriaLabelledBy,
      `Button without accessible name: <button${attrs}>`
    );
  }
  assert.ok(count > 0, 'Expected at least one button in index.html');
});

test('no positive tabindex values disrupt logical keyboard order', () => {
  const positiveTabindex = /tabindex\s*=\s*"[1-9]\d*"/i;
  assert.equal(positiveTabindex.test(html), false);
});

test('CSS defines visible focus indicators for interactive controls', () => {
  for (const selector of [
    'a:focus-visible',
    'button:focus-visible',
    'select:focus-visible',
    'input:focus-visible',
    'summary:focus-visible',
  ]) {
    assert.ok(css.includes(selector), `Missing ${selector} in css/style.css`);
  }
});
