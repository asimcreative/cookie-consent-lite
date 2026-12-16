// Shared jsdom setup. The library reads `window` and `document` from the
// global scope at call time, so each test can install a fresh DOM.
import { JSDOM } from 'jsdom';

export function setupDom(body = '', { url = 'https://shop.example/', lang = 'en' } = {}) {
  const dom = new JSDOM(`<!doctype html><html lang="${lang}"><head></head><body>${body}</body></html>`, {
    url,
    runScripts: 'dangerously',
    pretendToBeVisual: true,
  });
  globalThis.window = dom.window;
  globalThis.document = dom.window.document;
  return dom;
}

export function key(node, k, init = {}) {
  node.dispatchEvent(new window.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init }));
}

// jsdom finishes parsing asynchronously, like a browser. Resolve once the
// document is ready.
export function loaded() {
  if (document.readyState !== 'loading') return Promise.resolve();
  return new Promise((resolve) => document.addEventListener('DOMContentLoaded', () => resolve(), { once: true }));
}
