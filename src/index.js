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
  injectStyles: true,
  nonce: '',
  root: null,
  onConsent: null,
  onFirstConsent: null,
  onChange: null,
};

const DEFAULT_CATEGORIES = { necessary: {}, analytics: {}, marketing: {} };
const POSITIONS = ['bottom', 'top', 'bottom-left', 'bottom-right'];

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
    activate(allowed, cfg.root || document);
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
    apply();
    const changed = Object.keys(record)
      .filter((key) => !previous || previous[key] !== record[key])
      .map((key) => ({ category: key, granted: record[key] }));
    if (!previous) emit('firstConsent', get());
    emit('consent', get());
    if (previous && changed.length) {
      changed.forEach((c) => {
        if (!c.granted) {
          accepted[c.category] = false;
          if (typeof cats[c.category].onRevoke === 'function') cats[c.category].onRevoke();
        }
      });
      emit('change', get(), changed);
    }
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
        button('acceptAll', acceptAll, true),
      ]),
    ]);

    const root = h('div', { class: 'ccl', 'data-theme': cfg.theme, lang, dir: direction() }, [banner]);
    // First in <body> so keyboard and screen reader users meet it early.
    const parent = cfg.root || document.body;
    parent.insertBefore(root, parent.firstChild);
    ui = { root, banner };
    return ui;
  }

  function show() {
    build().banner.hidden = false;
  }

  function hide() {
    if (ui) ui.banner.hidden = true;
  }

  function destroy() {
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
    acceptAll,
    rejectAll,
    save,
    get,
    allowed,
    hasConsent: () => !!record,
    on,
    activate: apply,
    destroy,
  };
}

export { createConsent as init };
export default { init: createConsent, createConsent };
