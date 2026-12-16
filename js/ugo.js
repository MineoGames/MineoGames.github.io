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
      if (event.target.closest("a") && window.innerWidth <= 768) {
        setNavigationOpen(false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setNavigationOpen(false);
    });
  }

  var wideTour = window.matchMedia("(min-width: 60rem)");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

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
        if (reduceMotion.matches || !step.animate) return;
        step.querySelectorAll("p, .ugo-screen").forEach(function (item) {
          item.animate(
            [{ opacity: 0, translate: "0 6px" }, { opacity: 1, translate: "0 0" }],
            { duration: 220, easing: "ease-out" }
          );
        });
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
        link.setAttribute('aria-label', label+' · '+caption);
      }
    }
    new ResizeObserver(sync).observe(source);
    link.addEventListener('click', event => {
      if (!link.hasAttribute('href') || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      title.textContent = caption;
      image.alt = source.alt;
      image.src = source.currentSrc || source.src;
      setDetail(false);
      zoom.hidden = true;
      dialog.showModal();
      image.decode().then(() => {
        if (dialog.open) zoom.hidden = image.width >= image.naturalWidth - 1;
      }).catch(() => {});
    });
  });
})();
