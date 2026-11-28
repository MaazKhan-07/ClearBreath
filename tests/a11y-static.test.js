import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

describe('Static accessibility and CSS hygiene checks', () => {
  const html = fs.readFileSync(path.resolve('public', 'index.html'), 'utf8');
  const css  = fs.readFileSync(path.resolve('public', 'css', 'styles.css'), 'utf8');

  it('has html lang, single h1, landmarks, skip link, and no duplicate ids or positive tabindex', () => {
    assert.match(html, /<html[^>]+lang="en"/i);
    assert.equal((html.match(/<h1\b/gi) || []).length, 1);
    assert.match(html, /<header\b/i);
    assert.match(html, /<nav\b/i);
    assert.match(html, /<main\b/i);
    assert.match(html, /<footer\b/i);
    assert.match(html, /href="#main-content"/i);

    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length, 'Duplicate id in index.html');

    for (const m of html.matchAll(/<label[^>]+for="([^"]+)"/g)) {
      assert.ok(ids.includes(m[1]), `Missing label target #${m[1]}`);
    }
    assert.doesNotMatch(html, /\btabindex="[1-9]/i);
  });

  it('avoids inline scripts, inline styles, event handlers, and external URLs', () => {
    assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)[^>]*>/i);
    assert.doesNotMatch(html, /\son[a-z]+\s*=/i);
    assert.doesNotMatch(html, /\sstyle\s*=/i);
    assert.doesNotMatch(html, /https?:\/\//i);
  });

  it('includes reduced-motion, forced-colors, scroll-padding, and >=44px targets in styles.css', () => {
    assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
    assert.match(css, /@media\s*\(forced-colors:\s*active\)/);
    assert.match(css, /scroll-padding-top/);
    assert.match(css, /min-height:\s*44px/);
  });

  it('has a noscript fallback message', () => {
    assert.match(html, /<noscript>/i, 'Missing <noscript> element');
    assert.match(html, /requires JavaScript/i, 'noscript should mention JavaScript requirement');
  });

  it('has aria-pressed on lang-toggle and theme-toggle buttons', () => {
    assert.match(html, /id="lang-toggle"[^>]*aria-pressed=/i, 'lang-toggle missing aria-pressed');
    assert.match(html, /id="theme-toggle"[^>]*aria-pressed=/i, 'theme-toggle missing aria-pressed');
  });

  it('has lang attribute on Hindi text in lang-toggle', () => {
    assert.match(html, /lang="hi"/, 'Missing lang="hi" on Hindi text span');
  });

  it('has aria-label on lang-toggle and theme-toggle', () => {
    assert.match(html, /id="lang-toggle"[^>]*aria-label=/i, 'lang-toggle missing aria-label');
    assert.match(html, /id="theme-toggle"[^>]*aria-label=/i, 'theme-toggle missing aria-label');
  });

  it('has aria-labelledby or label association on scenario-select', () => {
    const hasLabelFor      = /for="scenario-select"/.test(html);
    const hasAriaLabelledby = /id="scenario-select"[^>]*aria-labelledby=/.test(html);
    assert.ok(hasLabelFor || hasAriaLabelledby, 'scenario-select lacks label association');
  });
});
