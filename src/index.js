import { css } from './styles.js';
import { en, RTL_LANGS } from './strings.js';
import { STORAGE_DEFAULTS, readConsent, writeConsent, clearConsent } from './storage.js';
import { activate } from './scripts.js';

const DEFAULTS = {
  version: 1,
  categories: null,
  storage: null,
  position: 'bottom',
  theme: 'auto',
  lang: '',
  dir: 'auto',
  translations: null,
  policyUrl: '',
  autoShow: true,
  openSelector: '[data-ccl-open]',
  reloadOnRevoke: false,
  injectStyles: true,
  nonce: '',
  root: null,
  onConsent: null,
  onFirstConsent: null,
  onChange: null,
};

const DEFAULT_CATEGORIES = { necessary: {}, analytics: {}, marketing: {} };
const POSITIONS = ['bottom', 'top', 'bottom-left', 'bottom-right'];
const FOCUSABLE = 'a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])';

let count = 0;

function h(tag, attrs, kids) {
  const node = document.createElement(tag);
  Object.keys(attrs || {}).forEach((key) => {
    const value = attrs[key];
    if (value == null || value === false) return;
    if (key === 'text') node.textContent = value;
    else if (key === 'class') node.className = value;
    else if (key.slice(0, 2) === 'on') node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value === true ? '' : value);
  });
  (kids || []).forEach((kid) => kid && node.appendChild(kid));
  return node;
}

function injectStyles(nonce) {
  if (document.getElementById('ccl-css')) return;
  const style = h('style', { id: 'ccl-css', nonce: nonce || null });
  style.textContent = css;
  document.head.appendChild(style);
}

function ready(fn) {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn, { once: true });
  else fn();
}

// "necessary" always exists, comes first and cannot be switched off.
function normaliseCategories(input) {
  const src = input || DEFAULT_CATEGORIES;
  const out = { necessary: { ...src.necessary, required: true } };
  Object.keys(src).forEach((key) => {
    if (key !== 'necessary') out[key] = { ...src[key] };
  });
  return out;
}

export function createConsent(options) {
  const cfg = { ...DEFAULTS, ...options };
  const store = { ...STORAGE_DEFAULTS, ...cfg.storage };
  const cats = normaliseCategories(cfg.categories);
  const prefix = 'ccl' + ++count;
  const listeners = {};
  const accepted = {};
  let lang = cfg.lang || document.documentElement.getAttribute('lang') || 'en';
  let date = null;
  let record = load();
  let ui = null;
  let returnFocus = null;
  // Choices from an older consent version, used to pre-fill the switches.
  let earlier = readConsent(store);

  // Only a record with the current version counts as consent.
  function load() {
    const stored = readConsent(store);
    if (!stored || stored.version !== cfg.version) return null;
    date = stored.date;
    return complete(stored.categories);
  }

  function complete(choices) {
    const categories = {};
    Object.keys(cats).forEach((key) => {
      categories[key] = cats[key].required ? true : choices[key] === true;
    });
    return categories;
  }

  // ---- text -------------------------------------------------------------

  function dict() {
    const all = cfg.translations || {};
    return all[lang] || all[lang.split('-')[0]] || {};
  }

  function t(key) {
    const value = dict()[key];
    return value != null ? value : en[key];
  }

  function catText(key, field) {
    const own = (dict().categories || {})[key];
    if (own && own[field] != null) return own[field];
    if (cats[key][field] != null) return cats[key][field];
    const builtIn = en.categories[key];
    if (builtIn) return builtIn[field];
    return field === 'label' ? key : '';
  }

  function direction() {
    if (cfg.dir === 'rtl' || cfg.dir === 'ltr') return cfg.dir;
    return RTL_LANGS.indexOf(lang.split('-')[0].toLowerCase()) > -1 ? 'rtl' : 'ltr';
  }

  // ---- events -----------------------------------------------------------

  function emit(name, a, b) {
    const callback = cfg['on' + name.charAt(0).toUpperCase() + name.slice(1)];
    if (typeof callback === 'function') callback(a, b);
    (listeners[name] || []).slice().forEach((fn) => fn(a, b));
    document.dispatchEvent(new window.CustomEvent('ccl:' + name, { detail: b === undefined ? a : { consent: a, changed: b } }));
  }

  function on(name, fn) {
    (listeners[name] = listeners[name] || []).push(fn);
    return () => {
      listeners[name] = listeners[name].filter((f) => f !== fn);
    };
  }

  // ---- consent ----------------------------------------------------------

  function allowed(key) {
    if (cats[key] && cats[key].required) return true;
    return !!record && record[key] === true;
  }

  function get() {
    return record ? { version: cfg.version, date, categories: { ...record } } : null;
  }

  // Enable blocked scripts and run onAccept hooks for allowed categories.
  function apply() {
    activate(allowed);
    Object.keys(cats).forEach((key) => {
      if (allowed(key) && !accepted[key]) {
        accepted[key] = true;
        if (typeof cats[key].onAccept === 'function') cats[key].onAccept();
      }
    });
  }

  function save(choices) {
    const previous = record;
    record = complete(choices || {});
    date = new Date().toISOString();
    writeConsent(store, { version: cfg.version, date, categories: record });
    hide();
    hidePreferences();
    apply();
    const changed = Object.keys(record)
      .filter((key) => !previous || previous[key] !== record[key])
      .map((key) => ({ category: key, granted: record[key] }));
    if (!previous) emit('firstConsent', get());
    emit('consent', get());
    // After reset() there is no previous choice, but a category that was
    // accepted earlier on this page has still run and must be revoked.
    const revoked = Object.keys(record)
      .filter((key) => !record[key] && (accepted[key] || (previous && previous[key])));
    revoked.forEach((key) => {
      accepted[key] = false;
      if (typeof cats[key].onRevoke === 'function') cats[key].onRevoke();
    });
    if (previous && changed.length) emit('change', get(), changed);
    // Scripts that already ran cannot be unloaded; a reload is the only
    // way to be sure a revoked category stops working on this page.
    if (cfg.reloadOnRevoke && revoked.length) window.location.reload();
    return get();
  }

  function acceptAll() {
    const all = {};
    Object.keys(cats).forEach((key) => { all[key] = true; });
    return save(all);
  }

  function rejectAll() {
    return save({});
  }

  // ---- UI ---------------------------------------------------------------

  function button(key, onclick, primary) {
    return h('button', { type: 'button', class: primary ? 'ccl-btn ccl-btn-primary' : 'ccl-btn', 'data-ccl': key, text: t(key), onclick });
  }

  function build() {
    if (ui) return ui;
    if (cfg.injectStyles) injectStyles(cfg.nonce);
    const desc = h('p', { id: prefix + '-desc' }, [document.createTextNode(t('description') + ' ')]);
    if (cfg.policyUrl) desc.appendChild(h('a', { href: cfg.policyUrl, text: t('policy') }));

    const banner = h('div', {
      class: 'ccl-banner',
      role: 'dialog',
      'aria-modal': 'false',
      'aria-labelledby': prefix + '-title',
      'aria-describedby': prefix + '-desc',
      'data-position': POSITIONS.indexOf(cfg.position) > -1 ? cfg.position : 'bottom',
      hidden: true,
    }, [
      h('div', { class: 'ccl-text' }, [h('h2', { class: 'ccl-title', id: prefix + '-title', text: t('title') }), desc]),
      h('div', { class: 'ccl-actions' }, [
        button('rejectAll', rejectAll, true),
        button('preferences', (e) => openPreferences(e.currentTarget)),
        button('acceptAll', acceptAll, true),
      ]),
    ]);

    const modal = h('div', {
      class: 'ccl-modal',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': prefix + '-ptitle',
      'aria-describedby': prefix + '-pdesc',
      tabindex: '-1',
      onkeydown: trap,
    }, [
      h('div', { class: 'ccl-modal-head' }, [
        h('h2', { class: 'ccl-title', id: prefix + '-ptitle', text: t('prefsTitle') }),
        h('button', { type: 'button', class: 'ccl-x', 'aria-label': t('close'), text: '\u00d7', onclick: () => hidePreferences() }),
      ]),
      h('p', { id: prefix + '-pdesc', text: t('prefsDescription') }),
      h('ul', { class: 'ccl-cats' }, Object.keys(cats).map(categoryRow)),
      h('div', { class: 'ccl-actions' }, [
        button('rejectAll', rejectAll, true),
        button('save', () => save(readSwitches())),
        button('acceptAll', acceptAll, true),
      ]),
    ]);
    const overlay = h('div', {
      class: 'ccl-overlay',
      hidden: true,
      onclick: (e) => { if (e.target === overlay) hidePreferences(); },
    }, [modal]);

    const root = h('div', { class: 'ccl', 'data-theme': cfg.theme, lang, dir: direction() }, [banner, overlay]);
    // First in <body> so keyboard and screen reader users meet it early.
    const parent = cfg.root || document.body;
    parent.insertBefore(root, parent.firstChild);
    ui = { root, banner, overlay, modal };
    return ui;
  }

  function categoryRow(key) {
    const id = prefix + '-' + key;
    const required = cats[key].required;
    return h('li', { class: 'ccl-cat' }, [
      h('div', { class: 'ccl-cat-head' }, [
        h('label', { for: id, text: catText(key, 'label') }),
        required ? h('span', { class: 'ccl-always', 'aria-hidden': 'true', text: t('alwaysOn') }) : null,
        h('input', {
          type: 'checkbox',
          role: 'switch',
          class: 'ccl-switch',
          id,
          'data-category': key,
          'aria-describedby': id + '-desc',
          disabled: required,
        }),
      ]),
      h('p', { id: id + '-desc', text: catText(key, 'description') }),
    ]);
  }

  function switches() {
    return ui ? Array.from(ui.modal.querySelectorAll('.ccl-switch')) : [];
  }

  function readSwitches() {
    const choices = {};
    switches().forEach((input) => { choices[input.getAttribute('data-category')] = input.checked; });
    return choices;
  }

  // Keep Tab inside the dialog and close it with Escape.
  function trap(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      hidePreferences();
      return;
    }
    if (e.key !== 'Tab') return;
    const items = Array.from(ui.modal.querySelectorAll(FOCUSABLE)).filter((n) => !n.disabled);
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && (active === first || active === ui.modal)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  }

  // Switches start from the saved choice, then an older saved choice, then
  // each category's `enabled` default (off unless you say otherwise).
  function openPreferences(opener) {
    const { overlay, modal } = build();
    const base = record || (earlier && earlier.categories) || {};
    switches().forEach((input) => {
      const key = input.getAttribute('data-category');
      input.checked = cats[key].required || (key in base ? base[key] === true : cats[key].enabled === true);
    });
    // Safari does not focus a clicked link or button, so activeElement alone
    // would send focus to <body> when the dialog closes.
    if (overlay.hidden) returnFocus = opener || document.activeElement;
    overlay.hidden = false;
    document.documentElement.classList.add('ccl-lock');
    modal.focus();
  }

  function showPreferences() {
    openPreferences();
  }

  function hidePreferences() {
    if (!ui || ui.overlay.hidden) return;
    ui.overlay.hidden = true;
    document.documentElement.classList.remove('ccl-lock');
    const target = returnFocus;
    returnFocus = null;
    // Go back to whatever opened the dialog, unless it was the banner and
    // the banner is gone now (consent was just saved).
    if (target && target.isConnected && !(ui.banner.contains(target) && ui.banner.hidden)) target.focus();
    else if (!ui.banner.hidden) ui.banner.querySelector('[data-ccl="preferences"]').focus();
  }

  function show() {
    build().banner.hidden = false;
  }

  function hide() {
    if (ui) ui.banner.hidden = true;
  }

  // Forget the stored choice and ask again.
  function reset() {
    clearConsent(store);
    record = earlier = null;
    date = null;
    show();
  }

  // Rebuild the UI in another language, keeping what is open.
  function setLanguage(next) {
    lang = next;
    rebuild();
  }

  function setTheme(theme) {
    cfg.theme = theme;
    if (ui) ui.root.setAttribute('data-theme', theme);
  }

  function rebuild() {
    if (!ui) return;
    const bannerOpen = !ui.banner.hidden;
    const prefsOpen = !ui.overlay.hidden;
    const choices = prefsOpen ? readSwitches() : null;
    const focus = returnFocus;
    ui.root.remove();
    ui = null;
    build();
    if (bannerOpen) show();
    if (prefsOpen) {
      showPreferences();
      returnFocus = focus;
      switches().forEach((input) => {
        const key = input.getAttribute('data-category');
        if (!cats[key].required) input.checked = choices[key];
      });
    }
  }

  // Any element matching openSelector (default [data-ccl-open]) reopens the
  // preferences, e.g. a "Cookie settings" link in the footer.
  function onClick(e) {
    const link = cfg.openSelector && e.target.closest && e.target.closest(cfg.openSelector);
    if (!link) return;
    e.preventDefault();
    openPreferences(link);
  }
  document.addEventListener('click', onClick);

  function destroy() {
    document.removeEventListener('click', onClick);
    document.documentElement.classList.remove('ccl-lock');
    if (ui) ui.root.remove();
    ui = null;
  }

  ready(() => {
    apply();
    if (record) emit('consent', get());
    else if (cfg.autoShow) show();
  });

  return {
    show,
    hide,
    showPreferences,
    hidePreferences,
    acceptAll,
    rejectAll,
    save,
    get,
    allowed,
    hasConsent: () => !!record,
    on,
    reset,
    setLanguage,
    setTheme,
    activate: apply,
    destroy,
  };
}

export { createConsent as init };
export default { init: createConsent, createConsent };
