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
