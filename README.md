# cookie-consent-lite: free cookie consent banner in vanilla JavaScript

cookie-consent-lite is a free, open-source cookie consent banner and preferences dialog for websites that blocks analytics and marketing scripts until visitors say yes. It is built by [Muhammad Asim Saleem](https://www.asimsaleem.dev), has no dependencies and works with npm, a CDN script tag or plain HTML.

Visitors choose categories (necessary, analytics, marketing or your own), the choice is stored with a version in a first-party cookie or localStorage, and scripts and embeds stay blocked until the right category is allowed. Accessible, themable, translatable (English and Urdu included) and under 7 kB min+gzip.

[![CI](https://github.com/asimcreative/cookie-consent-lite/actions/workflows/ci.yml/badge.svg)](https://github.com/asimcreative/cookie-consent-lite/actions/workflows/ci.yml) [![npm](https://img.shields.io/npm/v/@asimcreative/cookie-consent-lite.svg)](https://www.npmjs.com/package/@asimcreative/cookie-consent-lite) [![size](https://img.shields.io/badge/min%2Bgzip-under%207%20kB-00a67d.svg)](#size) [![dependencies](https://img.shields.io/badge/dependencies-0-00a67d.svg)](package.json) [![types](https://img.shields.io/badge/types-included-3178c6.svg)](types/index.d.ts) [![license](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**Live demo:** https://asimcreative.github.io/cookie-consent-lite/

**Install:** `npm install @asimcreative/cookie-consent-lite`

[![cookie-consent-lite demo page with the cookie consent banner showing Reject all, Preferences and Accept all buttons](docs/screenshot.webp)](https://asimcreative.github.io/cookie-consent-lite/)

> **This is a tool, not legal advice.** It helps you ask for and respect consent, but whether your site complies with the GDPR, the ePrivacy Directive, the UK GDPR, CCPA/CPRA or any other law depends on what you collect, the text you show, your privacy policy and how you configure third-party services. Check with a qualified lawyer or your data protection officer.

```html
<script type="text/plain" data-consent="analytics" src="https://example.com/analytics.js"></script>

<script src="https://cdn.jsdelivr.net/gh/asimcreative/cookie-consent-lite@v1.0.2/dist/cookie-consent-lite.min.js"></script>
<script>
  CookieConsentLite.init({ policyUrl: '/privacy' });
</script>

<a href="#" data-ccl-open>Cookie settings</a>
```

## Features

- Banner with **Accept all**, **Reject all** and **Preferences**, with accept and reject given equal weight
- Preferences dialog with a switch per category; strictly necessary is always on
- Categories: `necessary`, `analytics`, `marketing` by default, or define your own
- Consent stored in a first-party cookie, localStorage or both, with a **version**: bump it to ask again
- **Script blocking**: `<script type="text/plain" data-consent="analytics">` runs only after consent, and `data-src` embeds (iframes, images) load only after consent
- Events and callbacks: `onConsent`, `onFirstConsent`, `onChange`, per-category `onAccept` and `onRevoke`, plus DOM events
- Any `[data-ccl-open]` element reopens the preferences
- i18n: English built in, Urdu included in `locales/ur.json`, right-to-left layout picked automatically
- Accessible: labelled dialogs, focus trap, Escape to close, focus restore, real switches with descriptions
- Light, dark and system themes, CSS variables, reduced motion, forced colours
- No dependencies, no network requests, no tracking of its own

## Install

```bash
npm install @asimcreative/cookie-consent-lite
```

```js
import { createConsent } from '@asimcreative/cookie-consent-lite';

const consent = createConsent({ policyUrl: '/privacy' });
```

`init` is an alias of `createConsent`, and the default export is `{ init, createConsent }`. CommonJS works too: `require('@asimcreative/cookie-consent-lite').init(...)`.

### Script tag

```html
<script src="https://cdn.jsdelivr.net/gh/asimcreative/cookie-consent-lite@v1.0.2/dist/cookie-consent-lite.min.js"></script>
<script>
  const consent = CookieConsentLite.init({ policyUrl: '/privacy' });
</script>
```

Styles are injected the first time the banner is shown. Pass `injectStyles: false` and include `dist/cookie-consent-lite.css` (also exported as `@asimcreative/cookie-consent-lite/css`) to ship them yourself.

## Blocking scripts until consent

Browsers do not run scripts with `type="text/plain"`. Mark each script with the categories it needs:

```html
<!-- External file: loads only after "analytics" is allowed -->
<script type="text/plain" data-consent="analytics" src="https://www.googletagmanager.com/gtag/js?id=G-XXXX"></script>

<!-- Inline code -->
<script type="text/plain" data-consent="analytics">
  window.dataLayer = window.dataLayer || [];
  function gtag(){ dataLayer.push(arguments); }
  gtag('js', new Date());
  gtag('config', 'G-XXXX');
</script>

<!-- Needs every listed category -->
<script type="text/plain" data-consent="analytics marketing">loadRetargeting();</script>

<!-- Module scripts: put the real type in data-type -->
<script type="text/plain" data-consent="analytics" data-type="module" src="/js/heatmap.js"></script>

<!-- Embeds and images: data-src becomes src -->
<iframe data-consent="marketing" data-src="https://www.youtube-nocookie.com/embed/VIDEO_ID" title="Product video"></iframe>
```

When consent allows it, each blocked script is replaced by a real `<script>` with the same attributes (minus `type` and `data-consent`) and gets `data-consent-enabled`. External scripts keep their document order unless they had `async`. Scripts marked `data-consent="necessary"` run straight away.

Content added after page load? Call `consent.activate()` to scan again.

**Revoking consent:** scripts that already ran cannot be unloaded. Use `onRevoke` or `onChange` to clean up (for example delete analytics cookies), or set `reloadOnRevoke: true` to reload the page so they never start.

## Usage

```js
import { createConsent } from '@asimcreative/cookie-consent-lite';

const consent = createConsent({
  version: 2, // bump after adding a category or changing what you collect
  policyUrl: '/privacy',
  position: 'bottom-left',
  theme: 'auto',
  categories: {
    necessary: {},
    analytics: { onAccept: () => startAnalytics() },
    marketing: {},
    preferences: {
      label: 'Personalisation',
      description: 'Remembers your region and currency.',
    },
  },
  storage: { type: 'cookie', name: 'site_consent', days: 182 },
  onFirstConsent: (c) => console.log('first choice', c.categories),
  onChange: (c, changed) => console.log('changed', changed),
});

if (consent.allowed('analytics')) {
  // ...
}

consent.on('change', (c, changed) => {
  for (const { category, granted } of changed) console.log(category, granted);
});
```

### Google Consent Mode example

```js
createConsent({
  onConsent: ({ categories }) => {
    gtag('consent', 'update', {
      analytics_storage: categories.analytics ? 'granted' : 'denied',
      ad_storage: categories.marketing ? 'granted' : 'denied',
      ad_user_data: categories.marketing ? 'granted' : 'denied',
      ad_personalization: categories.marketing ? 'granted' : 'denied',
    });
  },
});
```

### Urdu and other languages

```js
import { createConsent } from '@asimcreative/cookie-consent-lite';
import ur from '@asimcreative/cookie-consent-lite/locales/ur.json';

const consent = createConsent({
  lang: 'ur',              // default: <html lang>, then 'en'
  translations: { ur },    // add as many languages as you like
});

consent.setLanguage('en'); // switch at runtime
```

Without a bundler, fetch the JSON (`fetch('/locales/ur.json').then((r) => r.json())`) or paste the strings into `translations`. Anything missing from a translation falls back to English. Urdu, Arabic, Persian, Hebrew, Pashto, Sindhi, Uyghur and Yiddish switch the layout to right to left; force it with `dir`.

Strings you can translate: `title`, `description`, `acceptAll`, `rejectAll`, `preferences`, `save`, `close`, `prefsTitle`, `prefsDescription`, `alwaysOn`, `policy` and `categories.<key>.label` / `.description`. See [`src/strings.js`](src/strings.js) for the English text.

## API

`createConsent(options)` returns:

| Method | Description |
| --- | --- |
| `show()` / `hide()` | Show or hide the banner. |
| `showPreferences()` / `hidePreferences()` | Open or close the preferences dialog. |
| `acceptAll()` / `rejectAll()` | Save a choice for every category. Returns the record. |
| `save({ analytics: true })` | Save a choice. Optional categories you leave out are refused. |
| `get()` | The record `{ version, date, categories }`, or `null` when there is no valid consent. |
| `allowed(category)` | `true` if the category is allowed (necessary always is). |
| `hasConsent()` | `true` once the visitor has chosen (for the current version). |
| `on(event, fn)` | Listen to `'consent'`, `'firstConsent'` or `'change'`. Returns an unsubscribe function. |
| `reset()` | Forget the choice and show the banner again. |
| `setLanguage(lang)` | Rebuild the UI in another language, keeping open dialogs. |
| `setTheme(theme)` | `'auto'`, `'light'` or `'dark'`. |
| `activate()` | Scan the page again for blocked scripts and embeds. |
| `destroy()` | Remove the UI and listeners. Stored consent is kept. |

DOM events are dispatched on `document`: `ccl:consent` and `ccl:firstConsent` (detail: the record) and `ccl:change` (detail: `{ consent, changed }`).

`onConsent` runs on every page load that has valid consent and after every save, so it is the one place to start or configure third-party tools. On page load it runs during `createConsent()`, so pass it as an option (or listen for `ccl:consent`) rather than with `on()` afterwards.

## Options

| Option | Default | Description |
| --- | --- | --- |
| `version` | `1` | Consent version. A stored record with another version does not count, so visitors are asked again (with their earlier choices pre-filled). |
| `categories` | necessary, analytics, marketing | Object of categories. Each can have `label`, `description`, `enabled` (pre-ticked, off by default), `onAccept` and `onRevoke`. `necessary` is always added and cannot be switched off. |
| `storage.type` | `'cookie'` | `'cookie'`, `'localStorage'` or `'both'`. |
| `storage.name` | `'ccl_consent'` | Cookie name or localStorage key. |
| `storage.days` | `182` | How long the choice is kept. |
| `storage.path` / `domain` / `sameSite` / `secure` | `'/'`, none, `'Lax'`, auto | Cookie attributes. `secure` defaults to on for https pages. |
| `position` | `'bottom'` | `'bottom'` or `'top'` (full-width bar), `'bottom-left'` or `'bottom-right'` (floating box). |
| `theme` | `'auto'` | `'auto'`, `'light'` or `'dark'`. |
| `lang` | `<html lang>` | Language of the UI. |
| `dir` | `'auto'` | `'auto'`, `'ltr'` or `'rtl'`. |
| `translations` | `{}` | `{ ur: {...}, fr: {...} }`. |
| `policyUrl` | `''` | Adds a privacy policy link to the banner. |
| `autoShow` | `true` | Show the banner when there is no valid consent. |
| `openSelector` | `'[data-ccl-open]'` | Clicks on matching elements open the preferences. `false` to disable. |
| `reloadOnRevoke` | `false` | Reload when an allowed category is switched off. |
| `injectStyles` | `true` | Inject the default stylesheet. |
| `nonce` | `''` | CSP nonce for the injected `<style>`. |
| `root` | `document.body` | Element the UI is inserted into (as its first child). |
| `onConsent(record)` | | Every load with consent, and after every save. |
| `onFirstConsent(record)` | | The visitor's first choice. |
| `onChange(record, changed)` | | An existing choice changed. `changed` is `[{ category, granted }]`. |

### Stored value

```json
{ "version": 1, "date": "2026-12-16T10:00:00.000Z", "categories": { "necessary": true, "analytics": true, "marketing": false } }
```

The cookie is first-party, `SameSite=Lax`, `Secure` on https and expires after `storage.days`. In localStorage an `expires` timestamp is added. The date lets you show when consent was given; keep your own server-side log if you need proof of consent.

## Theming

```css
.ccl {
  --ccl-bg: #ffffff;
  --ccl-fg: #111827;
  --ccl-muted: #4b5563;
  --ccl-border: rgba(17, 24, 39, 0.14);
  --ccl-accent: #7c3aed;      /* primary buttons and switches */
  --ccl-on-accent: #ffffff;
  --ccl-btn: #f3f4f6;          /* secondary buttons */
  --ccl-switch-off: #9ca3af;
  --ccl-focus: #2563eb;
  --ccl-radius: 14px;
  --ccl-width: 420px;          /* floating box width */
  --ccl-font: "Inter", system-ui, sans-serif;
  --ccl-font-size: 15px;
  --ccl-z: 9999;
}
.ccl[lang="ur"] { --ccl-font: "Noto Nastaliq Urdu", serif; line-height: 2; }
```

Class names: `.ccl` (root, `data-theme`, `dir`, `lang`), `.ccl-banner` (`data-position`), `.ccl-title`, `.ccl-actions`, `.ccl-btn`, `.ccl-btn-primary`, `.ccl-overlay`, `.ccl-modal`, `.ccl-cats`, `.ccl-cat`, `.ccl-switch`, `.ccl-x`.

## Accessibility

- The banner is a non-modal `role="dialog"` labelled by its heading and described by its text. It is inserted as the first element in `<body>`, so keyboard and screen reader users reach it first. It does not steal focus on page load.
- The preferences dialog is `role="dialog"` with `aria-modal="true"`, labelled and described. Opening it moves focus into it, Tab and Shift+Tab stay inside, Escape and the close button close it, and focus goes back to the element that opened it (for example the footer link). Page scrolling is locked while it is open.
- Each category is a native checkbox with `role="switch"`, a `<label>` and `aria-describedby` pointing at its description. Strictly necessary is checked and disabled, with an "Always on" note.
- All controls are real buttons and work with the keyboard. Focus outlines use `:focus-visible`.
- Text is inserted with `textContent`, never as HTML.
- Animations are removed under `prefers-reduced-motion`, and switches keep a visible border in Windows high contrast (forced colours).

## Privacy notes

- Nothing is sent anywhere. The library makes no network requests and sets one first-party cookie (or localStorage entry) only after the visitor chooses.
- Optional categories are off until the visitor turns them on; `enabled: true` exists for categories that do not need consent in your jurisdiction, but pre-ticked boxes are not valid consent under the GDPR.
- Rejecting is one click, the same as accepting.

## Browser support

All evergreen browsers: Chrome, Edge, Firefox and Safari (including iOS Safari and Chrome for Android). The code targets ES2018 and uses CSS custom properties and logical properties. Internet Explorer is not supported.

## Size

The minified UMD build (`dist/cookie-consent-lite.min.js`, styles and English text included) is **under 7 kB min+gzip**, about 6.3 kB at release. `npm test` fails if a build goes over the budget.

## Development

```bash
npm install
npm test        # node:test + jsdom
npm run build   # writes dist/ with esbuild
```

Source is in `src/` as plain ES modules. `dist/` is committed so the demo page and CDN links work straight from the repository; run `npm run build` after changing `src/`.

## Contributing

Issues and pull requests are welcome, especially new translations in `locales/`. Please keep it small and dependency-free, add a test for any behaviour change and run `npm test` and `npm run build`. For larger changes, open an issue first.

## FAQ

### Is cookie-consent-lite free?

Yes. It is open source under the MIT licence, so you can use it on personal and commercial sites for free.

### Can it block Google Analytics until the visitor consents?

Yes. Give the analytics script `type="text/plain"` and `data-consent="analytics"` and it only runs after the analytics category is allowed. The `onConsent` callback can also send Google Consent Mode updates (see the [example](#google-consent-mode-example)).

### Does it make my website GDPR compliant?

No library can do that on its own. It helps you ask for and respect consent, but compliance also depends on what you collect, the text you show and your privacy policy, so check with a qualified lawyer.

### How big is it, and does it need jQuery or other libraries?

It has no dependencies. The minified build, with styles and English text included, is under 7 kB min+gzip, and a test fails if a build goes over that budget.

### Where is the visitor's choice stored?

In a first-party cookie (default name `ccl_consent`, kept for 182 days), in localStorage or in both, together with a version number. Nothing is sent to any server.

### Can I translate the banner, for example into Urdu?

Yes. English is built in, Urdu ships in `locales/ur.json` and switches the layout to right to left, and you can pass your own strings for any other language.

## License

[MIT](LICENSE) © 2026 [Muhammad Asim Saleem](https://www.asimsaleem.dev)
