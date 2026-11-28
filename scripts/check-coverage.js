/**
 * @module scripts/check-coverage
 * @description Parse node:test --experimental-test-coverage output and fail
 * if total line coverage is below 90% or any tracked file is below 80%.
 *
 * Usage: node scripts/check-coverage.js
 * Pipe-friendly: reads stdin if no args; reads file path in first arg otherwise.
 */

import { createReadStream } from 'node:fs';
import { createInterface }  from 'node:readline';

const LINE_THRESHOLD = 90;
const FILE_THRESHOLD = 80;

const source = process.argv[2] ? createReadStream(process.argv[2]) : process.stdin;
const rl = createInterface({ input: source });

/** @type {Array<{file: string, line: number}>} */
const files  = [];
let   totLine = -1;
let   inReport = false;

rl.on('line', (raw) => {
  const line = raw.replace(/\u001b\[[0-9;]*m/g, '').trim(); // strip ANSI
  if (line.includes('start of coverage report')) { inReport = true; return; }
  if (line.includes('end of coverage report'))   { inReport = false; return; }
  if (!inReport) return;

  // "all files   | 95.35 | ..."
  if (/^all files\s*\|/.test(line)) {
    const parts = line.split('|');
    const pct   = parseFloat(parts[1]);
    if (!Number.isNaN(pct)) totLine = pct;
    return;
  }

  // "  aqi.js    | 97.08 | ..."  — ignore directory-only rows (empty line%)
  const parts = line.split('|');
  if (parts.length < 3) return;
  const name  = parts[0].trim();
  const pct   = parseFloat(parts[1]);
  if (name && !Number.isNaN(pct) && parts[1].trim() !== '') {
    files.push({ file: name, line: pct });
  }
});

rl.on('close', () => {
  if (totLine < 0) {
    process.stdout.write('Coverage report not found in input. Run with --experimental-test-coverage.\n');
    process.exit(1);
  }

  let failed = false;

  if (totLine < LINE_THRESHOLD) {
    process.stdout.write(`FAIL total line coverage ${totLine.toFixed(2)}% < ${LINE_THRESHOLD}%\n`);
    failed = true;
  } else {
    process.stdout.write(`OK   total line coverage ${totLine.toFixed(2)}%\n`);
  }

  for (const { file, line } of files) {
    if (line < FILE_THRESHOLD) {
      process.stdout.write(`FAIL ${file}: ${line.toFixed(2)}% < ${FILE_THRESHOLD}%\n`);
      failed = true;
    }
  }

  process.exit(failed ? 1 : 0);
});

