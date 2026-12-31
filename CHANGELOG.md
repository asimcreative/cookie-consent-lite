# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## 1.0.3 - 2026-12-31

Published from GitHub Actions with npm provenance, so npm shows where and how this version was built.

## 1.0.2 - 2026-12-21

Published to npm as `@asimcreative/cookie-consent-lite`.

### Fixed

- A consent cookie with a broken percent-escape (for example `%E0%A4%A`, written by another script or edited by hand) made `createConsent()` throw `URIError: URI malformed`, so the banner never appeared. Such a cookie now reads as no consent, and `both` storage falls back to localStorage.
- Refusing a category after `reset()` now runs its `onRevoke` hook and honours `reloadOnRevoke` when the category had been accepted earlier on the same page. `reset()` dropped the earlier choice, so scripts that were already running were never revoked, and `onAccept` did not run again if the visitor accepted once more.
- Closing the preferences dialog returns focus to the link or button that opened it in Safari too. Safari does not focus a clicked link or button, so focus went to the page body and keyboard and screen reader users lost their place.

## 1.0.1 - 2026-12-16

### Fixed

- Scripts re-enabled after consent now keep their Content Security Policy nonce. Browsers hide the `nonce` attribute once the page has loaded, so the nonce was copied as an empty string and the re-enabled script was blocked by a nonce-based CSP. The nonce is now read from the `nonce` property, with the attribute as a fallback.

### Changed

- The README and demo page now install from GitHub (`npm install github:asimcreative/cookie-consent-lite`) because the package is not on npm yet. The npm badge and npm links are gone, and the CDN snippet now points to the file in this repository through jsDelivr's GitHub endpoint.
- Tests cover the nonce fix and check that other script attributes (`id`, `class`, `async`, `crossorigin`, `integrity`, `referrerpolicy`, `nomodule`, custom `data-*`) are kept while the blocking markers are dropped.

## 1.0.0 - 2026-12-16

First release.

### Added

- Consent banner with Accept all, Reject all and Preferences, in bar or floating box layouts.
- Preferences dialog with a switch per category, focus trap, Escape to close and focus restore.
- Default categories (necessary, analytics, marketing) and custom categories with `onAccept` and `onRevoke` hooks.
- Versioned consent stored in a first-party cookie, localStorage or both.
- Blocking of `type="text/plain"` scripts and `data-src` embeds until their categories are allowed.
- `onConsent`, `onFirstConsent` and `onChange` callbacks, `on()` listeners and `ccl:*` DOM events.
- `[data-ccl-open]` links to reopen preferences, `reset`, `setLanguage`, `setTheme`, `reloadOnRevoke`.
- English strings and an Urdu translation, with automatic right-to-left layout.
- Light, dark and system themes with CSS variables, reduced motion and forced colours support.
- ESM, UMD and CSS builds, TypeScript declarations and a demo page.
