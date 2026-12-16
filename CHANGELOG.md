# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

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
