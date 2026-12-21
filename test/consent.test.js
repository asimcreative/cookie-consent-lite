import { test, beforeEach, afterEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { setupDom, key, loaded } from './dom.js';
import { createConsent, init } from '../src/index.js';
import lib from '../src/index.js';

const ur = JSON.parse(readFileSync(new URL('../locales/ur.json', import.meta.url), 'utf8'));
const PAGE = `
  <a href="#" id="settings" data-ccl-open>Cookie settings</a>
  <button id="outside">Outside</button>
  <script type="text/plain" data-consent="analytics">window.analytics = (window.analytics || 0) + 1;</script>
  <script type="text/plain" data-consent="marketing">window.marketing = true;</script>
  <script type="text/plain" data-consent="necessary">window.necessary = true;</script>
`;

let cc;
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));
const banner = () => $('.ccl-banner');
const overlay = () => $('.ccl-overlay');
const click = (sel) => $(sel).click();
const make = (opts) => (cc = createConsent(opts));

function stored() {
  const match = document.cookie.match(/ccl_consent=([^;]+)/);
  return match ? JSON.parse(decodeURIComponent(match[1])) : null;
}

beforeEach(() => {
  setupDom(PAGE);
  return loaded();
});
afterEach(() => cc && cc.destroy());

test('shows an accessible banner when there is no consent yet', () => {
  make();
  const b = banner();
  assert.equal(b.hidden, false);
  assert.equal(b.getAttribute('role'), 'dialog');
  assert.equal(b.getAttribute('aria-modal'), 'false');
  assert.equal($('#' + b.getAttribute('aria-labelledby')).textContent, 'We use cookies');
  assert.ok($('#' + b.getAttribute('aria-describedby')).textContent.includes('cookies'));
  assert.deepEqual($$('.ccl-banner button').map((n) => n.textContent), ['Reject all', 'Preferences', 'Accept all']);
  assert.equal(document.body.firstElementChild.className, 'ccl', 'inserted first in <body>');
  assert.equal(cc.hasConsent(), false);
  assert.equal(cc.get(), null);
});

test('accept and reject buttons get the same emphasis', () => {
  make();
  assert.equal($('[data-ccl="acceptAll"]').className, $('[data-ccl="rejectAll"]').className);
});

test('blocks optional scripts until consent but runs necessary ones', () => {
  make();
  assert.equal(window.necessary, true);
  assert.equal(window.analytics, undefined);
  assert.equal(window.marketing, undefined);
});

test('Accept all stores consent, hides the banner and runs every script', () => {
  make();
  click('[data-ccl="acceptAll"]');
  assert.equal(banner().hidden, true);
  assert.equal(window.analytics, 1);
  assert.equal(window.marketing, true);
  const s = stored();
  assert.equal(s.version, 1);
  assert.deepEqual(s.categories, { necessary: true, analytics: true, marketing: true });
  assert.ok(!Number.isNaN(Date.parse(s.date)));
  assert.equal(cc.allowed('analytics'), true);
});

test('Reject all keeps only necessary cookies', () => {
  make();
  click('[data-ccl="rejectAll"]');
  assert.deepEqual(stored().categories, { necessary: true, analytics: false, marketing: false });
  assert.equal(window.analytics, undefined);
  assert.equal(cc.allowed('analytics'), false);
  assert.equal(cc.allowed('necessary'), true);
});

test('remembers consent on the next page load and does not ask again', async () => {
  make();
  cc.save({ analytics: true });
  cc.destroy();
  setupDom(PAGE);
  await loaded();
  document.cookie = 'ccl_consent=' + encodeURIComponent(JSON.stringify({ version: 1, date: '2026-12-16T09:00:00.000Z', categories: { analytics: true, marketing: false } })) + '; Path=/';
  const onConsent = mock.fn();
  make({ onConsent });
  assert.equal(banner(), null, 'no banner is built');
  assert.equal(window.analytics, 1);
  assert.equal(window.marketing, undefined);
  assert.equal(onConsent.mock.callCount(), 1);
  assert.equal(cc.get().date, '2026-12-16T09:00:00.000Z');
});

test('a new version asks again and pre-fills the earlier choices', () => {
  document.cookie = 'ccl_consent=' + encodeURIComponent(JSON.stringify({ version: 1, date: 'x', categories: { analytics: true } })) + '; Path=/';
  make({ version: 2 });
  assert.equal(banner().hidden, false);
  assert.equal(cc.hasConsent(), false);
  assert.equal(window.analytics, undefined);
  cc.showPreferences();
  assert.equal($('.ccl-switch[data-category="analytics"]').checked, true);
  assert.equal($('.ccl-switch[data-category="marketing"]').checked, false);
});

test('preferences dialog: switches, labels and saving a custom choice', () => {
  make();
  click('[data-ccl="preferences"]');
  const modal = $('.ccl-modal');
  assert.equal(overlay().hidden, false);
  assert.equal(modal.getAttribute('aria-modal'), 'true');
  assert.equal($('#' + modal.getAttribute('aria-labelledby')).textContent, 'Cookie preferences');
  assert.equal(document.activeElement, modal);
  assert.ok(document.documentElement.classList.contains('ccl-lock'));

  const switches = $$('.ccl-switch');
  assert.deepEqual(switches.map((s) => s.dataset.category), ['necessary', 'analytics', 'marketing']);
  for (const s of switches) {
    assert.equal(s.getAttribute('role'), 'switch');
    assert.equal($(`label[for="${s.id}"]`).textContent.length > 0, true);
    assert.ok($('#' + s.getAttribute('aria-describedby')).textContent.length > 0);
  }
  assert.equal(switches[0].checked && switches[0].disabled, true, 'necessary is on and locked');
  assert.equal(switches[1].checked, false, 'optional categories start off');

  switches[2].checked = true;
  click('[data-ccl="save"]');
  assert.equal(overlay().hidden, true);
  assert.equal(banner().hidden, true);
  assert.deepEqual(stored().categories, { necessary: true, analytics: false, marketing: true });
  assert.equal(window.marketing, true);
  assert.equal(document.documentElement.classList.contains('ccl-lock'), false);
});

test('focus is trapped in the dialog and Escape closes it', () => {
  make();
  const opener = $('[data-ccl="preferences"]');
  opener.focus();
  opener.click();
  const modal = $('.ccl-modal');
  const focusables = Array.from(modal.querySelectorAll('button, input:not([disabled])'));
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  assert.equal(first.className, 'ccl-x');
  assert.equal(last.dataset.ccl, 'acceptAll');

  last.focus();
  key(last, 'Tab');
  assert.equal(document.activeElement, first, 'Tab wraps to the start');
  key(first, 'Tab', { shiftKey: true });
  assert.equal(document.activeElement, last, 'Shift+Tab wraps to the end');
  modal.focus();
  key(modal, 'Tab', { shiftKey: true });
  assert.equal(document.activeElement, last);

  key(last, 'Escape');
  assert.equal(overlay().hidden, true);
  assert.equal(document.activeElement, opener, 'focus goes back to the opener');
  assert.equal(banner().hidden, false, 'closing without saving keeps the banner');
});

test('the close button and a click on the backdrop close the dialog', () => {
  make();
  cc.showPreferences();
  click('.ccl-x');
  assert.equal(overlay().hidden, true);
  cc.showPreferences();
  overlay().dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  assert.equal(overlay().hidden, true);
});

test('a [data-ccl-open] link reopens preferences after consent', () => {
  make();
  cc.rejectAll();
  const link = $('#settings');
  link.focus();
  const event = new window.MouseEvent('click', { bubbles: true, cancelable: true });
  link.dispatchEvent(event);
  assert.equal(event.defaultPrevented, true);
  assert.equal(overlay().hidden, false);
  assert.equal($('.ccl-switch[data-category="analytics"]').checked, false, 'shows the saved choice');
  key($('.ccl-modal'), 'Escape');
  assert.equal(document.activeElement, link);
});

// Safari does not focus links and buttons on a mouse click. jsdom behaves the
// same way for click(), so document.activeElement is <body> here.
test('focus goes back to the opener even when the click did not focus it', () => {
  make();
  cc.showPreferences();
  assert.equal(document.activeElement, $('.ccl-modal'));
  click('.ccl-x');
  document.activeElement.blur();

  click('.ccl-banner [data-ccl="preferences"]');
  key($('.ccl-modal'), 'Escape');
  assert.equal(document.activeElement, $('.ccl-banner [data-ccl="preferences"]'));

  cc.rejectAll();
  document.activeElement.blur();
  click('#settings');
  click('.ccl-x');
  assert.equal(document.activeElement, $('#settings'));
});

test('events: firstConsent, consent and change with the changed categories', () => {
  const onFirstConsent = mock.fn();
  const onChange = mock.fn();
  make({ onFirstConsent, onChange });
  const consent = mock.fn();
  const off = cc.on('consent', consent);
  const domEvents = [];
  document.addEventListener('ccl:change', (e) => domEvents.push(e.detail));

  cc.rejectAll();
  assert.equal(onFirstConsent.mock.callCount(), 1);
  assert.equal(consent.mock.callCount(), 1);
  assert.equal(onChange.mock.callCount(), 0);

  cc.save({ analytics: true });
  assert.equal(onFirstConsent.mock.callCount(), 1);
  assert.equal(consent.mock.callCount(), 2);
  const [record, changed] = onChange.mock.calls[0].arguments;
  assert.equal(record.categories.analytics, true);
  assert.deepEqual(changed, [{ category: 'analytics', granted: true }]);
  assert.deepEqual(domEvents[0].changed, changed);

  off();
  cc.save({ analytics: true });
  assert.equal(consent.mock.callCount(), 2, 'unsubscribed');
  assert.equal(onChange.mock.callCount(), 1, 'no change, no event');
});

test('category hooks run once per page on accept and on revoke', () => {
  const onAccept = mock.fn();
  const onRevoke = mock.fn();
  make({ categories: { necessary: {}, analytics: { onAccept, onRevoke } } });
  cc.acceptAll();
  cc.acceptAll();
  assert.equal(onAccept.mock.callCount(), 1);
  cc.rejectAll();
  assert.equal(onRevoke.mock.callCount(), 1);
});

test('custom categories with labels, and necessary is always added', () => {
  make({
    categories: {
      analytics: {},
      preferences: { label: 'Personalisation', description: 'Remembers your region and currency.' },
    },
  });
  cc.showPreferences();
  assert.deepEqual($$('.ccl-switch').map((s) => s.dataset.category), ['necessary', 'analytics', 'preferences']);
  const pref = $('.ccl-switch[data-category="preferences"]');
  assert.equal($(`label[for="${pref.id}"]`).textContent, 'Personalisation');
  cc.acceptAll();
  assert.deepEqual(stored().categories, { necessary: true, analytics: true, preferences: true });
  assert.equal(cc.allowed('marketing'), false);
});

test('enabled: true pre-ticks a category in the dialog', () => {
  make({ categories: { analytics: { enabled: true }, marketing: {} } });
  cc.showPreferences();
  assert.equal($('.ccl-switch[data-category="analytics"]').checked, true);
  assert.equal($('.ccl-switch[data-category="marketing"]').checked, false);
});

test('Urdu translation switches text and direction', () => {
  make({ lang: 'ur', translations: { ur }, policyUrl: '/privacy' });
  const root = $('.ccl');
  assert.equal(root.dir, 'rtl');
  assert.equal(root.lang, 'ur');
  assert.equal($('.ccl-title').textContent, 'ہم کوکیز استعمال کرتے ہیں');
  assert.equal($('[data-ccl="acceptAll"]').textContent, 'سب قبول کریں');
  assert.equal($('.ccl-banner a').getAttribute('href'), '/privacy');
  assert.equal($('.ccl-banner a').textContent, 'رازداری کی پالیسی');
  cc.showPreferences();
  assert.equal($('label[for$="-analytics"]').textContent, 'تجزیاتی کوکیز');
});

test('uses <html lang> and falls back to English for missing strings', async () => {
  setupDom(PAGE, { lang: 'ur-PK' });
  await loaded();
  make({ translations: { ur: { title: 'کوکیز' } } });
  assert.equal($('.ccl-title').textContent, 'کوکیز');
  assert.equal($('[data-ccl="rejectAll"]').textContent, 'Reject all');
  assert.equal($('.ccl').dir, 'rtl');
});

test('setLanguage rebuilds the UI and keeps open dialogs and unsaved switches', () => {
  make({ translations: { ur } });
  cc.showPreferences();
  $('.ccl-switch[data-category="marketing"]').checked = true;
  cc.setLanguage('ur');
  assert.equal($$('.ccl').length, 1);
  assert.equal($('.ccl').dir, 'rtl');
  assert.equal(banner().hidden, false);
  assert.equal(overlay().hidden, false);
  assert.equal($('.ccl-switch[data-category="marketing"]').checked, true);
  cc.setLanguage('en');
  assert.equal($('.ccl').dir, 'ltr');
});

test('theme and position options', () => {
  make({ theme: 'dark', position: 'bottom-left' });
  assert.equal($('.ccl').dataset.theme, 'dark');
  assert.equal(banner().dataset.position, 'bottom-left');
  cc.setTheme('light');
  assert.equal($('.ccl').dataset.theme, 'light');
});

test('waits for DOMContentLoaded when created while the page is parsing', async () => {
  setupDom(PAGE);
  assert.equal(document.readyState, 'loading');
  make();
  assert.equal(banner(), null);
  await loaded();
  assert.equal(banner().hidden, false);
  assert.equal(window.necessary, true);
});

test('autoShow: false waits for show()', () => {
  make({ autoShow: false });
  assert.equal(banner(), null);
  cc.show();
  assert.equal(banner().hidden, false);
  cc.hide();
  assert.equal(banner().hidden, true);
});

test('reset forgets the choice and shows the banner again', () => {
  make();
  cc.acceptAll();
  cc.reset();
  assert.equal(stored(), null);
  assert.equal(cc.hasConsent(), false);
  assert.equal(banner().hidden, false);
});

test('refusing after reset() still revokes what already ran on this page', () => {
  const onAccept = mock.fn();
  const onRevoke = mock.fn();
  const onChange = mock.fn();
  make({ onChange, categories: { analytics: { onAccept, onRevoke }, marketing: {} } });
  cc.acceptAll();
  cc.reset();
  assert.equal(onRevoke.mock.callCount(), 0, 'nothing refused yet');
  cc.rejectAll();
  assert.equal(onRevoke.mock.callCount(), 1);
  assert.equal(onChange.mock.callCount(), 0, 'a first choice is not a change');
  cc.acceptAll();
  assert.equal(onAccept.mock.callCount(), 2, 'accepting again starts it again');
});

test('reloadOnRevoke also reloads when the refusal follows reset()', () => {
  make({ reloadOnRevoke: true });
  cc.acceptAll();
  cc.reset();
  let reloaded = false;
  const orig = console.error;
  console.error = () => { reloaded = true; };
  try {
    cc.rejectAll();
  } finally {
    console.error = orig;
  }
  assert.equal(reloaded, true);
});

test('reloadOnRevoke reloads when a granted category is switched off', () => {
  make({ reloadOnRevoke: true });
  cc.acceptAll();
  // jsdom does not implement navigation and reports reload() through its
  // virtual console (console.error), which tells us a reload was attempted.
  let reloaded = false;
  const orig = console.error;
  console.error = () => { reloaded = true; };
  try {
    cc.save({ analytics: true });
  } finally {
    console.error = orig;
  }
  assert.equal(reloaded, true);
});

test('localStorage storage option', () => {
  make({ storage: { type: 'localStorage', name: 'consent_v' } });
  cc.acceptAll();
  assert.equal(stored(), null);
  assert.equal(JSON.parse(window.localStorage.getItem('consent_v')).categories.marketing, true);
});

test('injects styles once with a CSP nonce, or not at all', async () => {
  make({ nonce: 'n0nce' });
  const style = $('#ccl-css');
  assert.equal(style.getAttribute('nonce'), 'n0nce');
  assert.match(style.textContent, /prefers-reduced-motion/);
  cc.destroy();
  setupDom(PAGE);
  await loaded();
  make({ injectStyles: false });
  assert.equal($('#ccl-css'), null);
});

test('text is inserted as text, not HTML', () => {
  make({ translations: { en: { title: '<img src=x onerror=alert(1)>' } } });
  assert.equal($('.ccl-title img'), null);
  assert.equal($('.ccl-title').textContent, '<img src=x onerror=alert(1)>');
});

test('destroy removes the UI and the reopen listener', () => {
  make();
  cc.destroy();
  assert.equal($('.ccl'), null);
  $('#settings').click();
  assert.equal($('.ccl'), null);
  cc = null;
});

test('init is an alias and the default export has both names', () => {
  assert.equal(init, createConsent);
  assert.equal(lib.init, createConsent);
  assert.equal(lib.createConsent, createConsent);
});
