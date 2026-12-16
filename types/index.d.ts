// Type definitions for @asimcreative/cookie-consent-lite

export type CategoryKey = 'necessary' | 'analytics' | 'marketing' | (string & {});

export interface CategoryOptions {
  /** Label shown in the preferences dialog (translations take priority). */
  label?: string;
  description?: string;
  /** Pre-tick the switch before the visitor has chosen. Off by default. */
  enabled?: boolean;
  /** Runs once per page when the category becomes allowed. */
  onAccept?: () => void;
  /** Runs when a previously allowed category is switched off. */
  onRevoke?: () => void;
}

export interface CategoryText {
  label?: string;
  description?: string;
}

export interface Strings {
  title?: string;
  description?: string;
  acceptAll?: string;
  rejectAll?: string;
  preferences?: string;
  save?: string;
  close?: string;
  prefsTitle?: string;
  prefsDescription?: string;
  alwaysOn?: string;
  policy?: string;
  categories?: Record<string, CategoryText>;
}

export interface StorageOptions {
  /** Where to keep the record. Default 'cookie'. */
  type?: 'cookie' | 'localStorage' | 'both';
  /** Cookie or localStorage key. Default 'ccl_consent'. */
  name?: string;
  /** Lifetime in days. Default 182. */
  days?: number;
  path?: string;
  domain?: string;
  sameSite?: 'Lax' | 'Strict' | 'None';
  /** Default: true on https pages. */
  secure?: boolean | null;
}

export interface ConsentRecord {
  version: number | string;
  /** ISO 8601 time the choice was saved. */
  date: string | null;
  categories: Record<string, boolean>;
}

export interface ConsentChange {
  category: string;
  granted: boolean;
}

export interface ConsentOptions {
  /** Bump to ask everyone again. Default 1. */
  version?: number | string;
  /** Default: necessary, analytics and marketing. necessary is always added. */
  categories?: Record<string, CategoryOptions>;
  storage?: StorageOptions;
  position?: 'bottom' | 'top' | 'bottom-left' | 'bottom-right';
  theme?: 'auto' | 'light' | 'dark';
  /** Language code. Default: <html lang>, then 'en'. */
  lang?: string;
  /** 'auto' picks rtl for Urdu, Arabic, Persian, Hebrew and similar. */
  dir?: 'auto' | 'ltr' | 'rtl';
  translations?: Record<string, Strings>;
  policyUrl?: string;
  /** Show the banner automatically when there is no valid consent. Default true. */
  autoShow?: boolean;
  /** Clicks on matching elements open the preferences. Default '[data-ccl-open]'. */
  openSelector?: string | false;
  /** Reload the page when an allowed category is revoked. Default false. */
  reloadOnRevoke?: boolean;
  injectStyles?: boolean;
  /** CSP nonce for the injected <style> tag. */
  nonce?: string;
  /** Element the UI is inserted into. Default document.body. */
  root?: HTMLElement | null;
  /** Every page load with valid consent, and after every save. */
  onConsent?: (consent: ConsentRecord) => void;
  /** The first time a visitor makes a choice. */
  onFirstConsent?: (consent: ConsentRecord) => void;
  /** An existing choice was changed. */
  onChange?: (consent: ConsentRecord, changed: ConsentChange[]) => void;
}

export type ConsentEvent = 'consent' | 'firstConsent' | 'change';

export interface Consent {
  show(): void;
  hide(): void;
  showPreferences(): void;
  hidePreferences(): void;
  acceptAll(): ConsentRecord;
  rejectAll(): ConsentRecord;
  /** Save a choice. Missing optional categories are treated as refused. */
  save(choices: Record<string, boolean>): ConsentRecord;
  get(): ConsentRecord | null;
  allowed(category: CategoryKey): boolean;
  hasConsent(): boolean;
  on(event: 'change', fn: (consent: ConsentRecord, changed: ConsentChange[]) => void): () => void;
  on(event: 'consent' | 'firstConsent', fn: (consent: ConsentRecord) => void): () => void;
  /** Clear the stored choice and show the banner again. */
  reset(): void;
  setLanguage(lang: string): void;
  setTheme(theme: 'auto' | 'light' | 'dark'): void;
  /** Re-scan the page for blocked scripts, e.g. after adding content. */
  activate(): void;
  destroy(): void;
}

export function createConsent(options?: ConsentOptions): Consent;
export { createConsent as init };

declare const CookieConsentLite: {
  init: typeof createConsent;
  createConsent: typeof createConsent;
};
export default CookieConsentLite;
