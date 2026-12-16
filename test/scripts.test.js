import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { setupDom, loaded } from './dom.js';
import { activate } from '../src/scripts.js';

const allow = (...cats) => (c) => cats.includes(c);

beforeEach(() => {
  setupDom(`
  <script type="text/plain" data-consent="analytics">window.ran = (window.ran || []).concat('analytics');</script>
  <script type="text/plain" data-consent="analytics marketing">window.ran = (window.ran || []).concat('both');</script>
  <script type="text/plain" data-consent="marketing" src="https://ads.example/pixel.js" data-type="module" id="ads" defer></script>
  <iframe data-consent="marketing" data-src="https://video.example/embed/1" title="Video"></iframe>
  <script>window.plain = true;</script>
`);
  return loaded();
});

// Values created inside jsdom come from another realm; compare plain copies.
const ran = () => (window.ran ? Array.from(window.ran) : undefined);

test('blocked scripts do not run before consent', () => {
  assert.equal(window.plain, true);
  assert.equal(ran(), undefined);
});

test('enables inline scripts whose categories are all allowed', () => {
  const enabled = activate(allow('analytics'));
  assert.deepEqual(ran(), ['analytics']);
  assert.equal(enabled.length, 1);
  assert.equal(enabled[0].getAttribute('type'), null);
  assert.equal(enabled[0].getAttribute('data-consent-enabled'), 'analytics');
  activate(allow('analytics', 'marketing'));
  assert.deepEqual(ran(), ['analytics', 'both'], 'each script runs once');
});

test('external scripts keep their attributes and data-type', () => {
  activate(allow('marketing'));
  const script = document.getElementById('ads');
  assert.equal(script.getAttribute('src'), 'https://ads.example/pixel.js');
  assert.equal(script.type, 'module');
  assert.ok(script.hasAttribute('defer'));
  assert.equal(script.hasAttribute('data-consent'), false);
});

test('embeds get their data-src once allowed', () => {
  const frame = document.querySelector('iframe');
  assert.equal(frame.getAttribute('src'), null);
  activate(allow('analytics'));
  assert.equal(frame.getAttribute('src'), null);
  activate(allow('marketing'));
  assert.equal(frame.getAttribute('src'), 'https://video.example/embed/1');
  assert.equal(frame.hasAttribute('data-consent'), false);
});
