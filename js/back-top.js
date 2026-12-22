// Copyright Mineo Games 2026. All Rights Reserved.
(function () {
  const button = document.querySelector('.ds-back-top');
  const consent = document.querySelector('.cookie-consent, #ugo-consent');

  function update() {
    const hide = window.scrollY < window.innerHeight;
    if (button.hidden !== hide) button.hidden = hide;
  }

  if (consent) {
    const observer = new ResizeObserver(function () {
      document.body.style.setProperty('--consent-height', consent.offsetHeight + 'px');
    });
    observer.observe(consent);
  }

  button.addEventListener('click', function () {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const logo = document.getElementById('nav-logo');
    if (logo) logo.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' });
  });

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('pageshow', update);
  update();
})();
