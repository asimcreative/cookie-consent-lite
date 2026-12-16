// Keeps the published builds and the TypeScript declarations in step with
// the source API.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { setupDom } from './dom.js';

const require = createRequire(import.meta.url);
const methods = ['show', 'hide', 'showPreferences', 'hidePreferences', 'acceptAll', 'rejectAll', 'save', 'get', 'allowed', 'hasConsent', 'on', 'reset', 'setLanguage', 'setTheme', 'activate', 'destroy'];

function check(api) {
  setupDom();
  const cc = api.init({ autoShow: false });
  for (const m of methods) assert.equal(typeof cc[m], 'function', m);
  cc.destroy();
}

test('the ESM build exports init, createConsent and a default object', async () => {
  const mod = await import('../dist/cookie-consent-lite.mjs');
  assert.equal(mod.init, mod.createConsent);
  assert.equal(mod.default.init, mod.createConsent);
  check(mod.default);
});

test('the UMD builds work with require()', () => {
  for (const file of ['../dist/cookie-consent-lite.umd.js', '../dist/cookie-consent-lite.min.js']) {
    const api = require(file);
    assert.equal(typeof api.init, 'function');
    assert.equal(api.createConsent, api.init);
    check(api);
  }
});

test('the type declarations cover every method', () => {
  const dts = readFileSync(new URL('../types/index.d.ts', import.meta.url), 'utf8');
  for (const m of methods) assert.match(dts, new RegExp(`\\b${m}\\(`), m);
});

test('the Urdu locale has every English key', async () => {
  const { en } = await import('../src/strings.js');
  const ur = JSON.parse(readFileSync(new URL('../locales/ur.json', import.meta.url), 'utf8'));
  for (const key of Object.keys(en)) assert.ok(key in ur, key);
  for (const key of Object.keys(en.categories)) {
    assert.ok(ur.categories[key].label && ur.categories[key].description, key);
  }
});
