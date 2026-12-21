(function () {
  var navToggle = document.querySelector(".ugo .navbar-toggle");
  var navMenu = document.querySelector(".ugo .navbar-main-collapse");

  function setNavigationOpen(open) {
    if (!navToggle || !navMenu) return;
    navMenu.classList.toggle("in", open);
    navToggle.setAttribute("aria-expanded", String(open));
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", function () {
      setNavigationOpen(!navMenu.classList.contains("in"));
    });

    navMenu.addEventListener("click", function (event) {
      if (event.target.closest("a") && window.innerWidth < 768) {
        setNavigationOpen(false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && navMenu.classList.contains("in")) {
        setNavigationOpen(false);
        navToggle.focus();
      }
    });
  }

  var wideTour = window.matchMedia("(min-width: 60rem)");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function revealContent(item) {
    if (reduceMotion.matches || !item.animate) return;
    item.animate(
      [{ opacity: 0, translate: "0 6px" }, { opacity: 1, translate: "0 0" }],
      { duration: 220, easing: "ease-out" }
    );
  }

  document.querySelectorAll(".ugo-module").forEach(function (module) {
    module.addEventListener("toggle", function () {
      if (module.open) module.querySelectorAll("p, .ugo-example").forEach(revealContent);
    });
  });

  document.querySelectorAll(".ugo-step").forEach(function (step) {
    step.querySelector("summary").addEventListener("click", function (event) {
      // Keep the preview pane populated on wide screens.
      if (step.open) {
        if (wideTour.matches) event.preventDefault();
        return;
      }

      // Wait until the native accordion has closed the previous step.
      requestAnimationFrame(function () {
        if (!step.open) return;
        if (!wideTour.matches) {
          var bounds = step.getBoundingClientRect();
          if (bounds.top < parseFloat(getComputedStyle(step).scrollMarginTop) || bounds.bottom > window.innerHeight) {
            step.scrollIntoView({ block: "start" });
          }
        }
        step.querySelectorAll("p, .ugo-screen").forEach(revealContent);
      });
    });
  });

  var accordions = document.querySelectorAll("[data-accordion]");

  Array.prototype.forEach.call(accordions, function (accordion) {
    var triggers = accordion.querySelectorAll(".ds-accordion__trigger[aria-controls]");
    Array.prototype.forEach.call(triggers, function (trigger) {
      var panel = document.getElementById(trigger.getAttribute("aria-controls"));
      if (!panel || !accordion.contains(panel)) return;

      trigger.addEventListener("click", function () {
        var expanded = trigger.getAttribute("aria-expanded") === "true";
        trigger.setAttribute("aria-expanded", String(!expanded));
        panel.hidden = expanded;
        if (!expanded) revealContent(panel);
      });
    });
  });
})();

(() => {
  for (const link of document.querySelectorAll('.ugo-order a[href^="#"]')) {
    const question = document.querySelector(link.hash);
    if (!question) continue;
    function openAnswer() {
      if (question.getAttribute('aria-expanded') === 'false') question.click();
      question.focus({preventScroll: true});
      question.scrollIntoView({block:'start'});
    }
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openAnswer();
    });
    if (location.hash === link.hash) openAnswer();
  }

  const dialog = document.querySelector('.ugo-viewer');
  if (!dialog?.showModal) return;
  const title = dialog.querySelector('#ugo-image-title');
  const viewport = dialog.querySelector('.ugo-viewport');
  const zoom = dialog.querySelector('.ugo-magnify');
  const image = viewport.querySelector('img');
  function setDetail(active) {
    viewport.toggleAttribute('data-detail', active);
    zoom.textContent = active ? zoom.dataset.fit : zoom.dataset.detail;
    viewport.scrollTo(0,0);
  }
  zoom.addEventListener('click', () => setDetail(!viewport.hasAttribute('data-detail')));
  dialog.querySelector('.ugo-dismiss').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => { if (!dialog.open) image.removeAttribute('src'); });
  document.querySelectorAll('.ugo-screen, .ugo-example').forEach(link => {
    const source = link.querySelector('img');
    const caption = link.classList.contains('ugo-example')
      ? link.closest('details').querySelector('summary').textContent.trim()
      : link.querySelector('.ugo-screen__caption > span').textContent;
    const label = link.textContent.includes('Agrandir') ? 'Agrandir' : 'Enlarge';
    const available = link.getAttribute('href');
    function sync() {
      const shown = source.getBoundingClientRect().width;
      if (!shown) return;
      const small = shown >= +source.getAttribute('width') - 1;
      link.toggleAttribute('data-static', small);
      if (small) {
        link.removeAttribute('href');
        link.removeAttribute('aria-haspopup');
        link.removeAttribute('aria-label');
      } else {
        link.setAttribute('href', available);
        link.setAttribute('aria-haspopup', 'dialog');
        link.setAttribute('aria-label', label+', '+caption);
      }
    }
    new ResizeObserver(sync).observe(source);
    link.addEventListener('click', event => {
      if (!link.hasAttribute('href') || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      title.textContent = caption;
      image.alt = source.alt;
      const frame = link.querySelector('canvas:not([hidden])');
      let url = source.currentSrc || source.src;
      if (frame) {
        try { url = frame.toDataURL(); } catch { /* Local file previews can block canvas export. */ }
      }
      image.src = url;
      setDetail(false);
      zoom.hidden = true;
      dialog.showModal();
      image.decode().then(() => {
        if (dialog.open) zoom.hidden = image.width >= image.naturalWidth - 1;
      }).catch(() => {});
    });
  });
})();

(() => {
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  if (!motion.matches || !window.IntersectionObserver) return;
  const quote = document.querySelector('.ugo-review blockquote');
  if (quote) {
    // Let the quote come into view before the two fragments arrive.
    const arrival = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.intersectionRatio >= 0.45)) return;
      arrival.disconnect();
      quote.classList.replace('awaiting-entry', 'entering');
    }, {threshold: 0.45});
    quote.classList.add('awaiting-entry');
    arrival.observe(quote);
  }

  // Reveal early enough that even a tall FAQ never leaves a large blank area.
  const corners = new IntersectionObserver(entries => {
    for (const {target, isIntersecting, boundingClientRect: rect} of entries) {
      if (!isIntersecting) continue;
      corners.unobserve(target);
      target.classList.remove('corners-waiting');
      if (!motion.matches || target.matches(':focus-within') || document.querySelector('.ugo-playback.is-paused')) continue;
      target.style.setProperty('--half-width', rect.width / 2 + 'px');
      target.style.setProperty('--half-height', rect.height / 2 + 'px');
      target.classList.add('corners-opening');
    }
  }, {rootMargin: '-110px 0px'});
  document.querySelectorAll('.ugo-author__frame, .ugo-faq').forEach(frame => {
    frame.addEventListener('focusin', () => {
      corners.unobserve(frame);
      frame.classList.remove('corners-waiting', 'corners-opening');
    }, {once: true});
    frame.classList.add('corners-waiting');
    corners.observe(frame);
  });

  const columns = [...document.querySelectorAll('.ugo-group')];
  const stacked = matchMedia('(max-width: 56rem)');
  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (!motion.matches || target.matches(':focus-within')) continue;
      const column = columns.indexOf(target);
      const stagger = column >= 0 && !stacked.matches;
      const entrance = target.animate([
        {opacity: stagger ? 0 : .3, translate: stagger ? '0 26px' : '0 14px'},
        {opacity: 1, translate: '0 0'}
      ], {
        duration: stagger ? 600 : 440,
        delay: stagger ? column * 140 : 0,
        easing: 'cubic-bezier(.2,.7,.25,1)', fill: 'backwards'
      });
      const skip = () => entrance.cancel();
      target.addEventListener('focusin', skip, {once: true});
      entrance.onfinish = () => target.removeEventListener('focusin', skip);
    }
  });
  document.querySelectorAll('.ugo-group, .ugo-review, .ugo-devices, .ugo-offer > div')
    .forEach(el => observer.observe(el));
  document.querySelectorAll('.ugo-group__cover').forEach(el => {
    el.addEventListener('pointermove', e => {
      if (!motion.matches || e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--tilt-x', (0.5 - (e.clientY - r.top) / r.height) * 7 + 'deg');
      el.style.setProperty('--tilt-y', ((e.clientX - r.left) / r.width - 0.5) * 8 + 'deg');
    });
    el.addEventListener('pointerleave', () => {
      el.style.removeProperty('--tilt-x');
      el.style.removeProperty('--tilt-y');
    });
  });
})();
