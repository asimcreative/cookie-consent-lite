// cookie-consent-lite demo page. Uses the UMD build (window.CookieConsentLite).
(function () {
  'use strict';

  var $ = function (sel) { return document.querySelector(sel); };
  var log = $('#log');
  var fresh = true;

  // Blocked scripts on this page call demoLog() when they finally run.
  window.demoLog = function (category, text) {
    if (fresh) {
      log.textContent = '';
      fresh = false;
    }
    var item = document.createElement('li');
    var time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    var tag = document.createElement('b');
    tag.textContent = '[' + category + '] ';
    item.appendChild(document.createTextNode(time + ' '));
    item.appendChild(tag);
    item.appendChild(document.createTextNode(text));
    log.insertBefore(item, log.firstChild);
  };

  function render(record) {
    var cats = record ? record.categories : { necessary: true };
    document.querySelectorAll('#status .pill').forEach(function (pill) {
      var on = cats[pill.getAttribute('data-cat')] === true;
      pill.classList.toggle('on', on);
      pill.textContent = on ? 'Allowed' : 'Blocked';
    });
  }

  var frame = document.querySelector('iframe[data-consent], iframe[data-consent-enabled]');
  frame.addEventListener('load', function () {
    if (frame.getAttribute('src')) $('#embed-wrap').classList.add('loaded');
  });

  function theme() {
    var choice = $('#opt-theme').value;
    return choice === 'page' ? window.demoTheme() : choice;
  }

  var translations = {};
  var consent = null;

  function start() {
    if (consent) consent.destroy();
    consent = window.CookieConsentLite.init({
      version: 1,
      storage: { name: 'ccl_demo', days: 30 },
      policyUrl: 'https://github.com/asimcreative/cookie-consent-lite#privacy-notes',
      position: $('#opt-position').value,
      theme: theme(),
      lang: $('#opt-lang').value,
      translations: translations,
      onConsent: render,
      onFirstConsent: function () { window.demoLog('event', 'firstConsent'); },
      onChange: function (record, changed) {
        window.demoLog('event', 'change: ' + changed.map(function (c) {
          return c.category + (c.granted ? ' on' : ' off');
        }).join(', '));
      },
    });
    render(consent.get());
  }

  $('#opt-position').addEventListener('change', start);
  $('#opt-lang').addEventListener('change', function () { consent.setLanguage(this.value); });
  $('#opt-theme').addEventListener('change', function () { consent.setTheme(theme()); });
  document.addEventListener('demo:theme', function () {
    if ($('#opt-theme').value === 'page' && consent) consent.setTheme(theme());
  });

  function reset() {
    consent.reset();
    render(null);
    window.demoLog('event', 'reset: consent cleared. Scripts that already ran stay loaded until you reload.');
  }
  $('#reset').addEventListener('click', reset);
  $('#hero-reset').addEventListener('click', reset);

  // The Urdu strings live in locales/ur.json, the same file the npm package
  // ships. fetch() needs http(s), so on file:// the option is disabled.
  fetch('locales/ur.json')
    .then(function (r) { return r.json(); })
    .then(function (ur) {
      translations.ur = ur;
      if ($('#opt-lang').value === 'ur') consent.setLanguage('ur');
    })
    .catch(function () {
      var option = $('#opt-lang option[value="ur"]');
      option.disabled = true;
      option.textContent += ' (needs http)';
    });

  start();
})();
