import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const MAX_PUBLIC_BYTES = 150 * 1024;
const MAX_SINGLE_FILE_BYTES = 40 * 1024;

function walkFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...walkFiles(full));
    else results.push({ full, size: fs.statSync(full).size });
  }
  return results;
}

describe('Front-end payload size budget', () => {
  it('keeps total public/ payload under 150 KB and every file under 40 KB', () => {
    const files = walkFiles(path.resolve('public'));
    const total = files.reduce((sum, f) => sum + f.size, 0);
    for (const f of files) {
      assert.ok(f.size <= MAX_SINGLE_FILE_BYTES, `${f.full} is ${f.size} bytes (limit ${MAX_SINGLE_FILE_BYTES})`);
    }
    assert.ok(total <= MAX_PUBLIC_BYTES, `Total public/ is ${total} bytes (limit ${MAX_PUBLIC_BYTES})`);
  });
});

