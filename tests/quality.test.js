import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

function collectFiles(dir, exts) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...collectFiles(full, exts));
    else if (exts.some((ext) => entry.name.endsWith(ext))) out.push(full);
  }
  return out;
}

describe('Code quality static guardrails', () => {
  const sourceFiles = [
    ...collectFiles(path.resolve('server'), ['.js']),
    ...collectFiles(path.resolve('public'), ['.js', '.css', '.html'])
  ];

  it('has no console.log, TODO/FIXME, innerHTML, eval, new Function, or document.write', () => {
    for (const file of sourceFiles) {
      const text = fs.readFileSync(file, 'utf8');
      assert.doesNotMatch(text, /\bconsole\.log\s*\(/, `console.log in ${file}`);
      assert.doesNotMatch(text, /\b(?:TODO|FIXME)\b/, `TODO/FIXME in ${file}`);
      assert.doesNotMatch(text, /\.innerHTML\b/, `innerHTML in ${file}`);
      assert.doesNotMatch(text, /\beval\s*\(/, `eval in ${file}`);
      assert.doesNotMatch(text, /\bnew\s+Function\b/, `new Function in ${file}`);
      assert.doesNotMatch(text, /\bdocument\.write\b/, `document.write in ${file}`);
    }
  });

  it('keeps every source file within the 300-line budget', () => {
    for (const file of sourceFiles) {
      const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/).length;
      assert.ok(lines <= 300, `${file} has ${lines} lines (limit 300)`);
    }
  });

  it('has a preceding JSDoc block on every exported function', () => {
    const jsFiles = sourceFiles.filter((f) => f.endsWith('.js'));
    for (const file of jsFiles) {
      const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
      for (let i = 0; i < lines.length; i++) {
        if (/^export\s+(?:async\s+)?function\s+/.test(lines[i])) {
          const prev = lines.slice(Math.max(0, i - 15), i).join('\n');
          assert.match(prev, /\*\/\s*$/, `Missing JSDoc before ${lines[i]} in ${file}:${i + 1}`);
        }
      }
    }
  });
});

