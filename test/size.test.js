// Size budget: the minified UMD build (styles and English strings included)
// must stay under the number promised in the README.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const BUDGET = 7 * 1024; // bytes, min + gzip
const read = (file) => readFileSync(new URL('../dist/' + file, import.meta.url));

for (const file of ['cookie-consent-lite.min.js', 'cookie-consent-lite.min.mjs']) {
  test(`${file} is under 7 kB min+gzip`, () => {
    const size = gzipSync(read(file), { level: 9 }).length;
    assert.ok(size <= BUDGET, `${file} is ${size} bytes gzipped, budget is ${BUDGET}`);
  });
}

test('the README states the same budget', () => {
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  assert.match(readme, /under 7 kB/);
});
