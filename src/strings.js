// Built-in English text. Pass `translations: { ur: {...} }` and `lang: 'ur'`
// to add languages; anything missing falls back to these strings.

export const en = {
  title: 'We use cookies',
  description:
    'We use cookies to keep this site working and, with your permission, to understand how it is used and to show relevant ads.',
  acceptAll: 'Accept all',
  rejectAll: 'Reject all',
  preferences: 'Preferences',
  save: 'Save preferences',
  close: 'Close',
  prefsTitle: 'Cookie preferences',
  prefsDescription:
    'Choose which cookies you allow. Strictly necessary cookies are always on because the site cannot work without them. You can change your choice at any time.',
  alwaysOn: 'Always on',
  policy: 'Privacy policy',
  categories: {
    necessary: {
      label: 'Strictly necessary',
      description: 'Needed for basic features such as security, signing in and remembering this choice.',
    },
    analytics: {
      label: 'Analytics',
      description: 'Help us understand how visitors use the site so we can improve it.',
    },
    marketing: {
      label: 'Marketing',
      description: 'Used to show relevant ads and measure how well they work, on this site and others.',
    },
  },
};

// Languages written right to left. Used when `dir` is 'auto'.
export const RTL_LANGS = ['ar', 'fa', 'he', 'ps', 'sd', 'ug', 'ur', 'yi'];
