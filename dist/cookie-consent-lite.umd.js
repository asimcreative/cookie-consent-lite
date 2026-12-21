/*! cookie-consent-lite v1.0.2 | MIT License | (c) 2026 Muhammad Asim Saleem | https://github.com/asimcreative/cookie-consent-lite */
(function (root, factory) {
  if (typeof exports === 'object' && typeof module !== 'undefined') module.exports = factory();
  else if (typeof define === 'function' && define.amd) define(factory);
  else (root = typeof globalThis !== 'undefined' ? globalThis : root || self).CookieConsentLite = factory();
})(this, function () {
var __lib = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // umd-entry.js
  var umd_entry_exports = {};
  __export(umd_entry_exports, {
    default: () => umd_entry_default
  });

  // src/styles.js
  var dark = "--ccl-bg:#121a24;--ccl-fg:#eef2f7;--ccl-muted:#a3adbd;--ccl-border:rgba(255,255,255,.12);--ccl-accent:#4ade80;--ccl-on-accent:#06240f;--ccl-btn:#1e2835;--ccl-switch-off:#3a4656;--ccl-focus:#93c5fd;--ccl-shadow:0 18px 48px -16px rgba(0,0,0,.8);--ccl-overlay:rgba(0,0,0,.6);color-scheme:dark";
  var css = `
.ccl{--ccl-bg:#fff;--ccl-fg:#111827;--ccl-muted:#4b5563;--ccl-border:rgba(17,24,39,.14);--ccl-accent:#15803d;--ccl-on-accent:#fff;--ccl-btn:#f3f4f6;--ccl-switch-off:#9ca3af;--ccl-focus:#2563eb;--ccl-radius:14px;--ccl-shadow:0 18px 48px -16px rgba(17,24,39,.35);--ccl-overlay:rgba(17,24,39,.5);--ccl-z:2147483000;--ccl-width:420px;font-family:var(--ccl-font,inherit);font-size:var(--ccl-font-size,15px);line-height:1.5;color:var(--ccl-fg)}
.ccl[data-theme=dark]{${dark}}
@media (prefers-color-scheme:dark){.ccl[data-theme=auto]{${dark}}}
.ccl *,.ccl *::before,.ccl *::after{box-sizing:border-box}
.ccl [hidden]{display:none!important}
.ccl-banner{position:fixed;z-index:var(--ccl-z);background:var(--ccl-bg);color:var(--ccl-fg);border:1px solid var(--ccl-border);box-shadow:var(--ccl-shadow);padding:20px;display:flex;flex-direction:column;gap:14px;animation:ccl-in .3s cubic-bezier(.2,.8,.2,1)}
.ccl-banner[data-position=bottom],.ccl-banner[data-position=top]{left:0;right:0;flex-direction:row;flex-wrap:wrap;align-items:center;justify-content:space-between;padding:18px max(20px,calc((100% - 1120px) / 2))}
.ccl-banner[data-position=bottom]{bottom:0;border-width:1px 0 0}
.ccl-banner[data-position=top]{top:0;border-width:0 0 1px;--ccl-y:-16px}
.ccl-banner[data-position^=bottom-]{bottom:16px;width:min(var(--ccl-width),calc(100% - 32px));border-radius:var(--ccl-radius)}
.ccl-banner[data-position=bottom-left]{left:16px}
.ccl-banner[data-position=bottom-right]{right:16px}
.ccl-text{flex:1 1 420px;min-width:0}
.ccl-title{margin:0 0 4px;font-size:1.07em;font-weight:700;line-height:1.3;color:inherit}
.ccl p{margin:0;color:var(--ccl-muted)}
.ccl a{color:inherit;text-decoration:underline;text-underline-offset:2px}
.ccl-actions{display:flex;flex-wrap:wrap;gap:8px}
.ccl-banner[data-position^=bottom-] .ccl-actions .ccl-btn{flex:1 1 auto}
.ccl-btn{appearance:none;display:inline-flex;align-items:center;justify-content:center;min-height:40px;padding:8px 16px;border-radius:10px;border:1px solid var(--ccl-border);background:var(--ccl-btn);color:var(--ccl-fg);font:inherit;font-weight:600;line-height:1.2;cursor:pointer;transition:filter .15s}
.ccl-btn:hover{filter:brightness(.96)}
.ccl-btn-primary{background:var(--ccl-accent);border-color:var(--ccl-accent);color:var(--ccl-on-accent)}
.ccl-btn-primary:hover{filter:brightness(1.08)}
.ccl :focus-visible{outline:2px solid var(--ccl-focus);outline-offset:2px}
.ccl-overlay{position:fixed;inset:0;z-index:calc(var(--ccl-z) + 1);background:var(--ccl-overlay);display:grid;place-items:center;padding:16px;animation:ccl-fade .2s ease}
.ccl-modal{width:min(560px,100%);max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);overflow:auto;background:var(--ccl-bg);color:var(--ccl-fg);border:1px solid var(--ccl-border);border-radius:var(--ccl-radius);box-shadow:var(--ccl-shadow);padding:22px;animation:ccl-in .25s cubic-bezier(.2,.8,.2,1)}
.ccl-modal:focus{outline:none}
.ccl-modal-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:6px}
.ccl-modal-head .ccl-title{font-size:1.2em;margin:0}
.ccl-x{appearance:none;flex:none;width:34px;height:34px;margin:-6px;margin-inline-end:-8px;display:grid;place-items:center;border:0;border-radius:8px;background:none;color:inherit;cursor:pointer;font:inherit;font-size:22px;line-height:1}
.ccl-x:hover{background:var(--ccl-btn)}
.ccl-cats{list-style:none;margin:16px 0;padding:0;border:1px solid var(--ccl-border);border-radius:12px}
.ccl-cat{padding:14px 16px}
.ccl-cat+.ccl-cat{border-top:1px solid var(--ccl-border)}
.ccl-cat-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:2px}
.ccl-cat-head label{font-weight:600;cursor:pointer}
.ccl-cat p{font-size:.93em}
.ccl-always{font-size:.85em;font-weight:600;color:var(--ccl-accent);white-space:nowrap}
.ccl-switch{appearance:none;-webkit-appearance:none;flex:none;position:relative;width:44px;height:26px;margin:0;border-radius:999px;background:var(--ccl-switch-off);cursor:pointer;transition:background .2s}
.ccl-switch::after{content:"";position:absolute;top:3px;inset-inline-start:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:transform .2s}
.ccl-switch:checked{background:var(--ccl-accent)}
.ccl-switch:checked::after{transform:translateX(18px)}
.ccl[dir=rtl] .ccl-switch:checked::after{transform:translateX(-18px)}
.ccl-switch:disabled{opacity:.6;cursor:not-allowed}
.ccl-modal .ccl-actions{justify-content:flex-end}
html.ccl-lock{overflow:hidden}
@keyframes ccl-in{from{opacity:0;transform:translateY(var(--ccl-y,16px))}}
@keyframes ccl-fade{from{opacity:0}}
@media (max-width:640px){.ccl-banner[data-position=bottom],.ccl-banner[data-position=top]{flex-direction:column;align-items:stretch}.ccl-actions .ccl-btn{flex:1 1 auto}}
@media (prefers-reduced-motion:reduce){.ccl-banner,.ccl-overlay,.ccl-modal{animation:none}.ccl-switch,.ccl-switch::after{transition:none}}
@media (forced-colors:active){.ccl-switch{border:1px solid CanvasText}.ccl-switch:checked{background:Highlight}}
`;

  // src/strings.js
  var en = {
    title: "We use cookies",
    description: "We use cookies to keep this site working and, with your permission, to understand how it is used and to show relevant ads.",
    acceptAll: "Accept all",
    rejectAll: "Reject all",
    preferences: "Preferences",
    save: "Save preferences",
    close: "Close",
    prefsTitle: "Cookie preferences",
    prefsDescription: "Choose which cookies you allow. Strictly necessary cookies are always on because the site cannot work without them. You can change your choice at any time.",
    alwaysOn: "Always on",
    policy: "Privacy policy",
    categories: {
      necessary: {
        label: "Strictly necessary",
        description: "Needed for basic features such as security, signing in and remembering this choice."
      },
      analytics: {
        label: "Analytics",
        description: "Help us understand how visitors use the site so we can improve it."
      },
      marketing: {
        label: "Marketing",
        description: "Used to show relevant ads and measure how well they work, on this site and others."
      }
    }
  };
  var RTL_LANGS = ["ar", "fa", "he", "ps", "sd", "ug", "ur", "yi"];

  // src/storage.js
  var DAY = 864e5;
  var STORAGE_DEFAULTS = {
    type: "cookie",
    // 'cookie' | 'localStorage' | 'both'
    name: "ccl_consent",
    days: 182,
    // about six months, a common upper bound for consent lifetime
    path: "/",
    domain: "",
    sameSite: "Lax",
    secure: null
    // null: on for https pages
  };
  function useCookie(opts) {
    return opts.type === "cookie" || opts.type === "both";
  }
  function useLocal(opts) {
    return opts.type === "localStorage" || opts.type === "both";
  }
  function local() {
    try {
      return window.localStorage;
    } catch (e) {
      return null;
    }
  }
  function cookieAttrs(opts, maxAge) {
    let attrs = "; Path=" + (opts.path || "/") + "; Max-Age=" + maxAge + "; SameSite=" + (opts.sameSite || "Lax");
    if (opts.domain) attrs += "; Domain=" + opts.domain;
    const secure = opts.secure == null ? window.location.protocol === "https:" : opts.secure;
    if (secure) attrs += "; Secure";
    return attrs;
  }
  function readCookie(name) {
    const parts = document.cookie ? document.cookie.split("; ") : [];
    for (const part of parts) {
      const eq = part.indexOf("=");
      if (eq < 0 || part.slice(0, eq) !== name) continue;
      try {
        return decodeURIComponent(part.slice(eq + 1));
      } catch (e) {
        return null;
      }
    }
    return null;
  }
  function parse(raw) {
    if (!raw) return null;
    try {
      const data = JSON.parse(raw);
      if (!data || typeof data !== "object" || !data.categories) return null;
      if (data.expires && data.expires < Date.now()) return null;
      return data;
    } catch (e) {
      return null;
    }
  }
  function readConsent(opts) {
    let record = null;
    if (useCookie(opts)) record = parse(readCookie(opts.name));
    if (!record && useLocal(opts)) {
      const store = local();
      record = store && parse(store.getItem(opts.name));
    }
    if (!record) return null;
    return { version: record.version, date: record.date, categories: { ...record.categories } };
  }
  function writeConsent(opts, record) {
    const days = opts.days > 0 ? opts.days : STORAGE_DEFAULTS.days;
    const data = { version: record.version, date: record.date, categories: record.categories };
    if (useCookie(opts)) {
      document.cookie = opts.name + "=" + encodeURIComponent(JSON.stringify(data)) + cookieAttrs(opts, Math.round(days * 86400));
    }
    if (useLocal(opts)) {
      const store = local();
      if (store) {
        try {
          store.setItem(opts.name, JSON.stringify({ ...data, expires: Date.now() + days * DAY }));
        } catch (e) {
        }
      }
    }
  }
  function clearConsent(opts) {
    if (useCookie(opts)) document.cookie = opts.name + "=" + cookieAttrs(opts, 0);
    const store = useLocal(opts) && local();
    if (store) store.removeItem(opts.name);
  }

  // src/scripts.js
  var SKIP = { type: 1, "data-consent": 1, "data-type": 1, "data-consent-enabled": 1, nonce: 1 };
  function categoriesOf(node) {
    return (node.getAttribute("data-consent") || "").split(/[\s,]+/).filter(Boolean);
  }
  function enableScript(node) {
    const script = document.createElement("script");
    for (const attr of Array.from(node.attributes)) {
      if (!SKIP[attr.name]) script.setAttribute(attr.name, attr.value);
    }
    const nonce = node.nonce || node.getAttribute("nonce");
    if (nonce) script.nonce = nonce;
    const type = node.getAttribute("data-type");
    if (type) script.type = type;
    if (script.src && !node.hasAttribute("async")) script.async = false;
    if (!script.src) script.text = node.text;
    script.setAttribute("data-consent-enabled", node.getAttribute("data-consent"));
    node.parentNode.replaceChild(script, node);
    return script;
  }
  function enableEmbed(node) {
    for (const attr of ["src", "srcset", "href", "poster"]) {
      const value = node.getAttribute("data-" + attr);
      if (value != null) {
        node.setAttribute(attr, value);
        node.removeAttribute("data-" + attr);
      }
    }
    node.setAttribute("data-consent-enabled", node.getAttribute("data-consent"));
    node.removeAttribute("data-consent");
    return node;
  }
  function activate(isAllowed, root) {
    const enabled = [];
    const nodes = (root || document).querySelectorAll("[data-consent]");
    for (const node of Array.from(nodes)) {
      const cats = categoriesOf(node);
      if (!cats.length || !cats.every(isAllowed)) continue;
      if (node.tagName === "SCRIPT") {
        if ((node.getAttribute("type") || "").toLowerCase() !== "text/plain") continue;
        enabled.push(enableScript(node));
      } else {
        enabled.push(enableEmbed(node));
      }
    }
    return enabled;
  }

  // src/index.js
  var DEFAULTS = {
    version: 1,
    categories: null,
    storage: null,
    position: "bottom",
    theme: "auto",
    lang: "",
    dir: "auto",
    translations: null,
    policyUrl: "",
    autoShow: true,
    openSelector: "[data-ccl-open]",
    reloadOnRevoke: false,
    injectStyles: true,
    nonce: "",
    root: null,
    onConsent: null,
    onFirstConsent: null,
    onChange: null
  };
  var DEFAULT_CATEGORIES = { necessary: {}, analytics: {}, marketing: {} };
  var POSITIONS = ["bottom", "top", "bottom-left", "bottom-right"];
  var FOCUSABLE = 'a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])';
  var count = 0;
  function h(tag, attrs, kids) {
    const node = document.createElement(tag);
    Object.keys(attrs || {}).forEach((key) => {
      const value = attrs[key];
      if (value == null || value === false) return;
      if (key === "text") node.textContent = value;
      else if (key === "class") node.className = value;
      else if (key.slice(0, 2) === "on") node.addEventListener(key.slice(2), value);
      else node.setAttribute(key, value === true ? "" : value);
    });
    (kids || []).forEach((kid) => kid && node.appendChild(kid));
    return node;
  }
  function injectStyles(nonce) {
    if (document.getElementById("ccl-css")) return;
    const style = h("style", { id: "ccl-css", nonce: nonce || null });
    style.textContent = css;
    document.head.appendChild(style);
  }
  function ready(fn) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn, { once: true });
    else fn();
  }
  function normaliseCategories(input) {
    const src = input || DEFAULT_CATEGORIES;
    const out = { necessary: { ...src.necessary, required: true } };
    Object.keys(src).forEach((key) => {
      if (key !== "necessary") out[key] = { ...src[key] };
    });
    return out;
  }
  function createConsent(options) {
    const cfg = { ...DEFAULTS, ...options };
    const store = { ...STORAGE_DEFAULTS, ...cfg.storage };
    const cats = normaliseCategories(cfg.categories);
    const prefix = "ccl" + ++count;
    const listeners = {};
    const accepted = {};
    let lang = cfg.lang || document.documentElement.getAttribute("lang") || "en";
    let date = null;
    let record = load();
    let ui = null;
    let returnFocus = null;
    let earlier = readConsent(store);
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
    function dict() {
      const all = cfg.translations || {};
      return all[lang] || all[lang.split("-")[0]] || {};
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
      return field === "label" ? key : "";
    }
    function direction() {
      if (cfg.dir === "rtl" || cfg.dir === "ltr") return cfg.dir;
      return RTL_LANGS.indexOf(lang.split("-")[0].toLowerCase()) > -1 ? "rtl" : "ltr";
    }
    function emit(name, a, b) {
      const callback = cfg["on" + name.charAt(0).toUpperCase() + name.slice(1)];
      if (typeof callback === "function") callback(a, b);
      (listeners[name] || []).slice().forEach((fn) => fn(a, b));
      document.dispatchEvent(new window.CustomEvent("ccl:" + name, { detail: b === void 0 ? a : { consent: a, changed: b } }));
    }
    function on(name, fn) {
      (listeners[name] = listeners[name] || []).push(fn);
      return () => {
        listeners[name] = listeners[name].filter((f) => f !== fn);
      };
    }
    function allowed(key) {
      if (cats[key] && cats[key].required) return true;
      return !!record && record[key] === true;
    }
    function get() {
      return record ? { version: cfg.version, date, categories: { ...record } } : null;
    }
    function apply() {
      activate(allowed);
      Object.keys(cats).forEach((key) => {
        if (allowed(key) && !accepted[key]) {
          accepted[key] = true;
          if (typeof cats[key].onAccept === "function") cats[key].onAccept();
        }
      });
    }
    function save(choices) {
      const previous = record;
      record = complete(choices || {});
      date = (/* @__PURE__ */ new Date()).toISOString();
      writeConsent(store, { version: cfg.version, date, categories: record });
      hide();
      hidePreferences();
      apply();
      const changed = Object.keys(record).filter((key) => !previous || previous[key] !== record[key]).map((key) => ({ category: key, granted: record[key] }));
      if (!previous) emit("firstConsent", get());
      emit("consent", get());
      const revoked = Object.keys(record).filter((key) => !record[key] && (accepted[key] || previous && previous[key]));
      revoked.forEach((key) => {
        accepted[key] = false;
        if (typeof cats[key].onRevoke === "function") cats[key].onRevoke();
      });
      if (previous && changed.length) emit("change", get(), changed);
      if (cfg.reloadOnRevoke && revoked.length) window.location.reload();
      return get();
    }
    function acceptAll() {
      const all = {};
      Object.keys(cats).forEach((key) => {
        all[key] = true;
      });
      return save(all);
    }
    function rejectAll() {
      return save({});
    }
    function button(key, onclick, primary) {
      return h("button", { type: "button", class: primary ? "ccl-btn ccl-btn-primary" : "ccl-btn", "data-ccl": key, text: t(key), onclick });
    }
    function build() {
      if (ui) return ui;
      if (cfg.injectStyles) injectStyles(cfg.nonce);
      const desc = h("p", { id: prefix + "-desc" }, [document.createTextNode(t("description") + " ")]);
      if (cfg.policyUrl) desc.appendChild(h("a", { href: cfg.policyUrl, text: t("policy") }));
      const banner = h("div", {
        class: "ccl-banner",
        role: "dialog",
        "aria-modal": "false",
        "aria-labelledby": prefix + "-title",
        "aria-describedby": prefix + "-desc",
        "data-position": POSITIONS.indexOf(cfg.position) > -1 ? cfg.position : "bottom",
        hidden: true
      }, [
        h("div", { class: "ccl-text" }, [h("h2", { class: "ccl-title", id: prefix + "-title", text: t("title") }), desc]),
        h("div", { class: "ccl-actions" }, [
          button("rejectAll", rejectAll, true),
          button("preferences", (e) => openPreferences(e.currentTarget)),
          button("acceptAll", acceptAll, true)
        ])
      ]);
      const modal = h("div", {
        class: "ccl-modal",
        role: "dialog",
        "aria-modal": "true",
        "aria-labelledby": prefix + "-ptitle",
        "aria-describedby": prefix + "-pdesc",
        tabindex: "-1",
        onkeydown: trap
      }, [
        h("div", { class: "ccl-modal-head" }, [
          h("h2", { class: "ccl-title", id: prefix + "-ptitle", text: t("prefsTitle") }),
          h("button", { type: "button", class: "ccl-x", "aria-label": t("close"), text: "\xD7", onclick: () => hidePreferences() })
        ]),
        h("p", { id: prefix + "-pdesc", text: t("prefsDescription") }),
        h("ul", { class: "ccl-cats" }, Object.keys(cats).map(categoryRow)),
        h("div", { class: "ccl-actions" }, [
          button("rejectAll", rejectAll, true),
          button("save", () => save(readSwitches())),
          button("acceptAll", acceptAll, true)
        ])
      ]);
      const overlay = h("div", {
        class: "ccl-overlay",
        hidden: true,
        onclick: (e) => {
          if (e.target === overlay) hidePreferences();
        }
      }, [modal]);
      const root = h("div", { class: "ccl", "data-theme": cfg.theme, lang, dir: direction() }, [banner, overlay]);
      const parent = cfg.root || document.body;
      parent.insertBefore(root, parent.firstChild);
      ui = { root, banner, overlay, modal };
      return ui;
    }
    function categoryRow(key) {
      const id = prefix + "-" + key;
      const required = cats[key].required;
      return h("li", { class: "ccl-cat" }, [
        h("div", { class: "ccl-cat-head" }, [
          h("label", { for: id, text: catText(key, "label") }),
          required ? h("span", { class: "ccl-always", "aria-hidden": "true", text: t("alwaysOn") }) : null,
          h("input", {
            type: "checkbox",
            role: "switch",
            class: "ccl-switch",
            id,
            "data-category": key,
            "aria-describedby": id + "-desc",
            disabled: required
          })
        ]),
        h("p", { id: id + "-desc", text: catText(key, "description") })
      ]);
    }
    function switches() {
      return ui ? Array.from(ui.modal.querySelectorAll(".ccl-switch")) : [];
    }
    function readSwitches() {
      const choices = {};
      switches().forEach((input) => {
        choices[input.getAttribute("data-category")] = input.checked;
      });
      return choices;
    }
    function trap(e) {
      if (e.key === "Escape") {
        e.preventDefault();
        hidePreferences();
        return;
      }
      if (e.key !== "Tab") return;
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
    function openPreferences(opener) {
      const { overlay, modal } = build();
      const base = record || earlier && earlier.categories || {};
      switches().forEach((input) => {
        const key = input.getAttribute("data-category");
        input.checked = cats[key].required || (key in base ? base[key] === true : cats[key].enabled === true);
      });
      if (overlay.hidden) returnFocus = opener || document.activeElement;
      overlay.hidden = false;
      document.documentElement.classList.add("ccl-lock");
      modal.focus();
    }
    function showPreferences() {
      openPreferences();
    }
    function hidePreferences() {
      if (!ui || ui.overlay.hidden) return;
      ui.overlay.hidden = true;
      document.documentElement.classList.remove("ccl-lock");
      const target = returnFocus;
      returnFocus = null;
      if (target && target.isConnected && !(ui.banner.contains(target) && ui.banner.hidden)) target.focus();
      else if (!ui.banner.hidden) ui.banner.querySelector('[data-ccl="preferences"]').focus();
    }
    function show() {
      build().banner.hidden = false;
    }
    function hide() {
      if (ui) ui.banner.hidden = true;
    }
    function reset() {
      clearConsent(store);
      record = earlier = null;
      date = null;
      show();
    }
    function setLanguage(next) {
      lang = next;
      rebuild();
    }
    function setTheme(theme) {
      cfg.theme = theme;
      if (ui) ui.root.setAttribute("data-theme", theme);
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
          const key = input.getAttribute("data-category");
          if (!cats[key].required) input.checked = choices[key];
        });
      }
    }
    function onClick(e) {
      const link = cfg.openSelector && e.target.closest && e.target.closest(cfg.openSelector);
      if (!link) return;
      e.preventDefault();
      openPreferences(link);
    }
    document.addEventListener("click", onClick);
    function destroy() {
      document.removeEventListener("click", onClick);
      document.documentElement.classList.remove("ccl-lock");
      if (ui) ui.root.remove();
      ui = null;
    }
    ready(() => {
      apply();
      if (record) emit("consent", get());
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
      destroy
    };
  }
  var src_default = { init: createConsent, createConsent };

  // umd-entry.js
  src_default.default = src_default;
  var umd_entry_default = src_default;
  return __toCommonJS(umd_entry_exports);
})();
return __lib.default;
});
