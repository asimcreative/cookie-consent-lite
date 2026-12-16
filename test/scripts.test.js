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

test('re-enabled scripts keep the CSP nonce even when the attribute is hidden', () => {
  // Under a CSP, browsers move the nonce into the element's internal slot and
  // the attribute reads as "" after load. Simulate that hiding in jsdom.
  setupDom(`
  <script type="text/plain" data-consent="analytics" nonce="r4nd0m">window.ran = ['inline'];</script>
  <script type="text/plain" data-consent="analytics" nonce="r4nd0m" src="https://cdn.example/a.js"></script>
`);
  for (const node of document.querySelectorAll('script')) {
    Object.defineProperty(node, 'nonce', { value: 'r4nd0m', configurable: true });
    node.setAttribute('nonce', '');
  }
  const enabled = activate(allow('analytics'));
  assert.equal(enabled.length, 2);
  for (const script of enabled) assert.equal(script.nonce, 'r4nd0m');
});

test('re-enabled scripts fall back to the nonce attribute', () => {
  setupDom('<script type="text/plain" data-consent="analytics" nonce="abc123">window.ran = [];</script>');
  const node = document.querySelector('script');
  Object.defineProperty(node, 'nonce', { value: undefined, configurable: true });
  const [script] = activate(allow('analytics'));
  assert.equal(script.nonce, 'abc123');
});

test('re-enabled scripts copy the other attributes but not the blocking markers', () => {
  setupDom(`<script type="text/plain" data-consent="analytics" data-type="module" src="https://cdn.example/b.js"
    id="b" class="tracker" async crossorigin="anonymous" integrity="sha384-abc" referrerpolicy="no-referrer"
    nomodule data-domain="shop.example"></script>`);
  const [script] = activate(allow('analytics'));
  assert.equal(script.id, 'b');
  assert.equal(script.className, 'tracker');
  assert.ok(script.hasAttribute('async'));
  assert.equal(script.getAttribute('crossorigin'), 'anonymous');
  assert.equal(script.getAttribute('integrity'), 'sha384-abc');
  assert.equal(script.getAttribute('referrerpolicy'), 'no-referrer');
  assert.ok(script.hasAttribute('nomodule'));
  assert.equal(script.getAttribute('data-domain'), 'shop.example');
  assert.equal(script.getAttribute('src'), 'https://cdn.example/b.js');
  assert.equal(script.getAttribute('type'), 'module');
  assert.equal(script.hasAttribute('data-consent'), false);
  assert.equal(script.hasAttribute('data-type'), false);
  assert.equal(script.getAttribute('data-consent-enabled'), 'analytics');
});
