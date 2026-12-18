import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { setupDom } from './dom.js';
import { STORAGE_DEFAULTS, readConsent, writeConsent, clearConsent } from '../src/storage.js';

const record = { version: 2, date: '2026-12-16T10:00:00.000Z', categories: { necessary: true, analytics: true, marketing: false } };
const opts = (extra) => ({ ...STORAGE_DEFAULTS, ...extra });

beforeEach(() => setupDom());

test('writes and reads a first-party cookie', () => {
  writeConsent(opts(), record);
  assert.match(document.cookie, /ccl_consent=/);
  assert.deepEqual(readConsent(opts()), record);
});

test('uses a custom cookie name', () => {
  writeConsent(opts({ name: 'my_consent' }), record);
  assert.match(document.cookie, /my_consent=/);
  assert.equal(readConsent(opts()), null);
});

test('localStorage mode does not set a cookie and honours expiry', () => {
  const o = opts({ type: 'localStorage', days: 1 });
  writeConsent(o, record);
  assert.equal(document.cookie, '');
  assert.deepEqual(readConsent(o), record);
  const raw = JSON.parse(window.localStorage.getItem('ccl_consent'));
  raw.expires = Date.now() - 1;
  window.localStorage.setItem('ccl_consent', JSON.stringify(raw));
  assert.equal(readConsent(o), null);
});

test('both mode writes both and falls back to localStorage', () => {
  const o = opts({ type: 'both' });
  writeConsent(o, record);
  assert.match(document.cookie, /ccl_consent=/);
  assert.ok(window.localStorage.getItem('ccl_consent'));
  document.cookie = 'ccl_consent=; Max-Age=0; Path=/';
  assert.deepEqual(readConsent(o), record);
});

test('clearConsent removes the stored record', () => {
  const o = opts({ type: 'both' });
  writeConsent(o, record);
  clearConsent(o);
  assert.equal(readConsent(o), null);
  assert.equal(window.localStorage.getItem('ccl_consent'), null);
});

test('ignores malformed values', () => {
  document.cookie = 'ccl_consent=not-json; Path=/';
  assert.equal(readConsent(opts()), null);
  document.cookie = 'ccl_consent=' + encodeURIComponent('{"version":1}') + '; Path=/';
  assert.equal(readConsent(opts()), null);
});

test('a cookie with a broken percent-escape reads as no consent instead of throwing', () => {
  document.cookie = 'ccl_consent=%E0%A4%A; Path=/';
  assert.equal(readConsent(opts()), null);
  // Falls back to localStorage in both mode.
  const o = opts({ type: 'both' });
  window.localStorage.setItem('ccl_consent', JSON.stringify({ ...record, expires: Date.now() + 60000 }));
  assert.deepEqual(readConsent(o), record);
});
