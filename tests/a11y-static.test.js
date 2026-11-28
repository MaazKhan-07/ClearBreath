import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

describe('Static accessibility and CSP hygiene on public/index.html', () => {
  const html = fs.readFileSync(path.resolve('public', 'index.html'), 'utf8');

  it('has html lang, single h1, landmarks, and skip link', () => {
    assert.match(html, /<html[^>]+lang="en"/i);
    const h1Matches = html.match(/<h1\b/gi) || [];
    assert.equal(h1Matches.length, 1);
    assert.match(html, /<header\b/i);
    assert.match(html, /<nav\b/i);
    assert.match(html, /<main\b/i);
    assert.match(html, /<footer\b/i);
    assert.match(html, /href="#main-content"/i);
  });

  it('associates labels with form controls and avoids inline scripts, styles, or external URLs', () => {
    assert.match(html, /<label[^>]+for="scenario-select"/i);
    assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)[^>]*>/i);
    assert.doesNotMatch(html, /\son[a-z]+\s*=/i);
    assert.doesNotMatch(html, /\sstyle\s*=/i);
    assert.doesNotMatch(html, /https?:\/\//i);
  });
});

