// Script and embed blocking.
//
// Mark anything that needs consent in your HTML:
//
//   <script type="text/plain" data-consent="analytics" src="https://example.com/a.js"></script>
//   <script type="text/plain" data-consent="analytics marketing">trackAds();</script>
//   <iframe data-consent="marketing" data-src="https://www.youtube-nocookie.com/embed/..."></iframe>
//
// The browser ignores type="text/plain", so nothing runs or loads until
// activate() swaps in a real element once every listed category is allowed.

// The blocking markers are not copied. The nonce is copied separately below.
const SKIP = { type: 1, 'data-consent': 1, 'data-type': 1, 'data-consent-enabled': 1, nonce: 1 };

function categoriesOf(node) {
  return (node.getAttribute('data-consent') || '').split(/[\s,]+/).filter(Boolean);
}

function enableScript(node) {
  const script = document.createElement('script');
  for (const attr of Array.from(node.attributes)) {
    if (!SKIP[attr.name]) script.setAttribute(attr.name, attr.value);
  }
  // Under a Content Security Policy, browsers hide the nonce once the page has
  // loaded: getAttribute('nonce') returns "" and only the nonce property keeps
  // the value. Copy the property so the new script still passes the CSP.
  const nonce = node.nonce || node.getAttribute('nonce');
  if (nonce) script.nonce = nonce;
  // data-type="module" turns into a module script; default is a classic one.
  const type = node.getAttribute('data-type');
  if (type) script.type = type;
  // Inserted scripts are async by default. Keep document order for external
  // files unless the original asked for async.
  if (script.src && !node.hasAttribute('async')) script.async = false;
  if (!script.src) script.text = node.text;
  script.setAttribute('data-consent-enabled', node.getAttribute('data-consent'));
  node.parentNode.replaceChild(script, node);
  return script;
}

function enableEmbed(node) {
  for (const attr of ['src', 'srcset', 'href', 'poster']) {
    const value = node.getAttribute('data-' + attr);
    if (value != null) {
      node.setAttribute(attr, value);
      node.removeAttribute('data-' + attr);
    }
  }
  node.setAttribute('data-consent-enabled', node.getAttribute('data-consent'));
  node.removeAttribute('data-consent');
  return node;
}

// Enables every blocked element whose categories are all allowed.
// Returns the elements that were enabled.
export function activate(isAllowed, root) {
  const enabled = [];
  const nodes = (root || document).querySelectorAll('[data-consent]');
  for (const node of Array.from(nodes)) {
    const cats = categoriesOf(node);
    if (!cats.length || !cats.every(isAllowed)) continue;
    if (node.tagName === 'SCRIPT') {
      if ((node.getAttribute('type') || '').toLowerCase() !== 'text/plain') continue;
      enabled.push(enableScript(node));
    } else {
      enabled.push(enableEmbed(node));
    }
  }
  return enabled;
}
