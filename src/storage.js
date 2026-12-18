// Reads and writes the consent record in a first-party cookie, localStorage
// or both. The record carries the consent version, so bumping `version` in
// the options asks everyone again (for example after adding a new category).
//
// Record shape: { version, date, categories: { necessary: true, analytics: false, ... } }

const DAY = 86400000;

export const STORAGE_DEFAULTS = {
  type: 'cookie', // 'cookie' | 'localStorage' | 'both'
  name: 'ccl_consent',
  days: 182, // about six months, a common upper bound for consent lifetime
  path: '/',
  domain: '',
  sameSite: 'Lax',
  secure: null, // null: on for https pages
};

function useCookie(opts) {
  return opts.type === 'cookie' || opts.type === 'both';
}

function useLocal(opts) {
  return opts.type === 'localStorage' || opts.type === 'both';
}

function local() {
  try {
    return window.localStorage;
  } catch (e) {
    return null; // blocked storage, e.g. some privacy modes
  }
}

function cookieAttrs(opts, maxAge) {
  let attrs = '; Path=' + (opts.path || '/') + '; Max-Age=' + maxAge + '; SameSite=' + (opts.sameSite || 'Lax');
  if (opts.domain) attrs += '; Domain=' + opts.domain;
  const secure = opts.secure == null ? window.location.protocol === 'https:' : opts.secure;
  if (secure) attrs += '; Secure';
  return attrs;
}

function readCookie(name) {
  const parts = document.cookie ? document.cookie.split('; ') : [];
  for (const part of parts) {
    const eq = part.indexOf('=');
    if (eq < 0 || part.slice(0, eq) !== name) continue;
    try {
      return decodeURIComponent(part.slice(eq + 1));
    } catch (e) {
      return null; // a broken %-escape must not stop the banner from loading
    }
  }
  return null;
}

function parse(raw) {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object' || !data.categories) return null;
    if (data.expires && data.expires < Date.now()) return null;
    return data;
  } catch (e) {
    return null;
  }
}

// Returns the stored record, whatever its version. The caller decides
// whether an old version still counts.
export function readConsent(opts) {
  let record = null;
  if (useCookie(opts)) record = parse(readCookie(opts.name));
  if (!record && useLocal(opts)) {
    const store = local();
    record = store && parse(store.getItem(opts.name));
  }
  if (!record) return null;
  return { version: record.version, date: record.date, categories: { ...record.categories } };
}

export function writeConsent(opts, record) {
  const days = opts.days > 0 ? opts.days : STORAGE_DEFAULTS.days;
  const data = { version: record.version, date: record.date, categories: record.categories };
  if (useCookie(opts)) {
    document.cookie = opts.name + '=' + encodeURIComponent(JSON.stringify(data)) + cookieAttrs(opts, Math.round(days * 86400));
  }
  if (useLocal(opts)) {
    const store = local();
    if (store) {
      try {
        store.setItem(opts.name, JSON.stringify({ ...data, expires: Date.now() + days * DAY }));
      } catch (e) { /* quota or blocked: the cookie (if any) still works */ }
    }
  }
}

export function clearConsent(opts) {
  if (useCookie(opts)) document.cookie = opts.name + '=' + cookieAttrs(opts, 0);
  const store = useLocal(opts) && local();
  if (store) store.removeItem(opts.name);
}
