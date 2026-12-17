// Consent and measurement for the two UGO landing pages only.
(() => {
  const panel = document.querySelector('#ugo-consent');
  const settings = document.querySelector('.ugo-preferences button');
  const key = 'ugo.analytics.v1';
  const id = 'G-EFDT8X3MH0';
  const lang = document.documentElement.lang;
  let active = false;

  function choice() {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved && saved.until > Date.now() && ['yes', 'no'].includes(saved.value)) return saved.value;
    } catch { /* No persistent storage: ask again on a future visit. */ }
    return null;
  }

  function show(visible) {
    panel.hidden = !visible;
    settings.setAttribute('aria-expanded', String(visible));
  }

  function gtag() { window.dataLayer.push(arguments); }
  function load(src) {
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    document.head.appendChild(script);
  }

  function start() {
    if (active) return;
    active = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = gtag;
    gtag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    gtag('js', new Date());
    gtag('config', id, {
      page_location: location.origin + location.pathname,
      page_referrer: document.referrer ? new URL(document.referrer).origin : '',
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    load('https://www.googletagmanager.com/gtag/js?id=' + id);
    window.clarity = window.clarity || function () {
      (window.clarity.q = window.clarity.q || []).push(arguments);
    };
    window.clarity('consentv2', {analytics_Storage: 'granted', ad_Storage: 'denied'});
    load('/js/clarity-loader.js');
  }

  function stop() {
    if (!active) return;
    active = false;
    window['ga-disable-' + id] = true;
    gtag('consent', 'update', {analytics_storage: 'denied'});
    window.clarity('consentv2', {analytics_Storage: 'denied', ad_Storage: 'denied'});
    for (const cookie of document.cookie.split(';')) {
      const name = cookie.trim().split('=')[0];
      if (!['_ga', '_ga_' + id.slice(2), '_clck', '_clsk'].includes(name)) continue;
      for (const scope of ['', '; Domain=' + location.hostname, '; Domain=mineogames.com']) {
        document.cookie = name + '=; Path=/; Max-Age=0' + scope;
      }
    }
    // Unload both SDKs, including any listeners installed by them.
    location.reload();
  }

  settings.hidden = false;
  settings.addEventListener('click', () => {
    show(true);
    panel.querySelector('button').focus({preventScroll: true});
  });
  panel.querySelectorAll('button').forEach(button => button.addEventListener('click', () => {
    const value = button.value;
    try {
      localStorage.setItem(key, JSON.stringify({value, until: Date.now() + 180 * 86400000}));
    } catch { /* Still honor the choice on this page. */ }
    show(false);
    if (value === 'yes') start();
    else stop();
  }));

  function sync() {
    const value = choice();
    show(!value);
    if (value === 'yes') start();
    else stop();
  }
  window.addEventListener('storage', e => { if (!e.key || e.key === key) sync(); });
  window.addEventListener('pageshow', e => { if (e.persisted) sync(); });
  sync();

  function track(name, params) {
    if (active) gtag('event', name, {ugo_language: lang, ...params});
  }
  document.querySelectorAll('.ugo-cta a').forEach(link => {
    const position = link.closest('.ugo-hero') ? 'hero' : link.closest('.ugo-offer') ? 'offer' : 'final';
    link.addEventListener('click', () => track('ugo_cta_click', {cta_position: position, link_url: link.href}));
  });
  document.querySelectorAll('.ugo-step, .ugo-module').forEach((details, i) => {
    details.querySelector('summary').addEventListener('click', () => {
      if (details.open || !active) return;
      requestAnimationFrame(() => {
        if (!details.open) return;
        if (details.dataset.module) track('ugo_module_open', {module_id: details.dataset.module});
        else track('ugo_step_open', {step_number: i + 1});
      });
    });
  });
})();
