(function () {
  var navToggle = document.querySelector(".tgo .navbar-toggle");
  var navMenu = document.querySelector(".tgo .navbar-main-collapse");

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

  var motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
  var mouse = window.matchMedia("(any-hover: hover) and (any-pointer: fine)");

  document.querySelectorAll(".tgo-feature").forEach(function (feature) {
    var icon = feature.querySelector(".tgo-feature__icon");
    function resetTilt() {
      feature.classList.remove("is-tilting");
      icon.style.removeProperty("--tilt-x");
      icon.style.removeProperty("--tilt-y");
    }
    feature.addEventListener("pointermove", function (event) {
      if (!motion.matches || !mouse.matches || event.pointerType !== "mouse") return;
      var box = feature.getBoundingClientRect();
      var x = (event.clientX - box.left) / box.width;
      var y = Math.max(0, (event.clientY - box.top) / box.height);
      icon.style.setProperty("--tilt-x", (0.5 - y) * 16 + "deg");
      icon.style.setProperty("--tilt-y", (x - 0.5) * 24 + "deg");
      feature.classList.add("is-tilting");
    });
    feature.addEventListener("pointerleave", resetTilt);
    feature.addEventListener("pointercancel", resetTilt);
    motion.addEventListener("change", resetTilt);
  });

  if (!window.IntersectionObserver) return;
  var character = document.querySelector(".tgo-character");
  var pause = document.createElement("button");
  var fr = document.documentElement.lang === "fr";
  pause.type = "button";
  pause.className = "tgo-motion-toggle";
  function label() {
    var stopped = character.classList.contains("is-still");
    pause.title = stopped
      ? (fr ? "Relancer le mouvement des avis" : "Resume review motion")
      : (fr ? "Suspendre le mouvement des avis" : "Pause review motion");
    pause.setAttribute("aria-label", pause.title);
  }
  pause.addEventListener("click", function () {
    character.classList.toggle("is-still");
    label();
  });
  label();
  character.append(pause);

  var items = document.querySelectorAll(".tgo .ds-frame, .tgo-feature, .tgo-character__callout, .tgo-character__art, .tgo-section--conversion .tgo-cta");
  var arrivals = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var el = entry.target;
      // Wait until the visor and chest are both in view.
      if (el.matches(".tgo-character__art") && entry.intersectionRatio < .42 &&
          entry.rootBounds && entry.boundingClientRect.height * .42 < entry.rootBounds.height) return;
      arrivals.unobserve(el);
      el.classList.remove("awaiting-entry");
      if (!motion.matches || el.matches(":focus-within")) return;
      if (el.matches(".ds-frame")) {
        el.classList.add("is-opening");
        el.addEventListener("animationend", function () {
          el.classList.remove("is-opening");
        }, {once: true});
        return;
      }
      el.classList.add("in-view");
      if (!el.animate || !el.matches(".tgo-feature, .tgo-character__callout")) return;
      var position = 0;
      if (el.matches(".tgo-feature") && matchMedia("(min-width: 72.01rem)").matches) {
        position = Array.prototype.indexOf.call(el.parentElement.children, el);
      } else if (el.matches(".tgo-character__callout") && matchMedia("(min-width: 48.01rem)").matches) {
        position = el.matches(".tgo-character__callout--right-top, .tgo-character__callout--right-bottom") ? 1 : 0;
      }
      el.animate([{opacity: 0, scale: ".97"}, {opacity: 1, scale: "1"}],
        {duration: 420, delay: position * 110, easing: "cubic-bezier(.2,.7,.25,1)", fill: "backwards"});
    });
  }, {rootMargin: "0px 0px -80px", threshold: [0, .42]});
  items.forEach(function (el) {
    if (motion.matches && el.getBoundingClientRect().top >= window.innerHeight &&
        el.matches(".ds-frame, .tgo-feature, .tgo-character__callout, .tgo-cta")) {
      el.classList.add("awaiting-entry");
    }
    arrivals.observe(el);
    if (el.matches(".ds-frame")) {
      el.addEventListener("focusin", function () {
        arrivals.unobserve(el);
        el.classList.remove("is-opening", "awaiting-entry");
      }, {once: true});
    }
  });
})();
