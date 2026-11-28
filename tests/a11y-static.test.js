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
});
