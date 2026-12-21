// Copyright Mineo Games 2026. All Rights Reserved.
(() => {
  if (!('IntersectionObserver' in window)) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fr = document.documentElement.lang === 'fr';
  const clips = Array.from(document.querySelectorAll('.vr-clip'), el => ({
    el, video: el.querySelector('video'), button: el.querySelector('button'),
    visible: false, stopped: reduced.matches
  }));

  function update(preferred) {
    const distance = item => Math.abs(item.el.getBoundingClientRect().top + item.el.offsetHeight / 2 - innerHeight / 2);
    const current = preferred || clips.filter(item => item.visible).sort((a,b) => distance(a) - distance(b))[0];
    for (const item of clips) {
      if (item === current && item.visible && !item.stopped && !document.hidden) {
        item.video.play().catch(error => {
          if (error.name !== 'AbortError') item.stopped = true;
        });
      } else item.video.pause();
    }
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      clips.find(item => item.el === entry.target).visible = entry.intersectionRatio >= .38;
    }
    update();
  }, {threshold: [0, .38, .55, .72, .92, 1]});

  for (const item of clips) {
    const {el, video, button} = item;
    function label() {
      const action = video.paused ? (fr ? 'Lire' : 'Play') : (fr ? 'Suspendre' : 'Pause');
      button.dataset.paused = String(video.paused);
      button.setAttribute('aria-label', action + ' · ' + el.closest('section').querySelector('h2').textContent);
    }
    video.controls = false;
    button.hidden = false;
    video.addEventListener('play', label);
    video.addEventListener('pause', label);
    button.addEventListener('click', () => {
      item.stopped = !video.paused;
      update(item);
    });
    observer.observe(el);
  }
  document.addEventListener('visibilitychange', () => update());
  reduced.addEventListener('change', () => {
    clips.forEach(item => { item.stopped = reduced.matches; });
    update();
  });
})();
