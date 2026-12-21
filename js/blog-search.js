// Copyright Mineo Games 2026. All Rights Reserved.
// Jekyll renders one page. Other cards stay in inert templates until needed.
(function () {
  "use strict";

  var form = document.querySelector("[data-post-search]");
  var grid = document.querySelector(".post-grid");
  if (!form || !grid) return;

  var input = form.querySelector(".post-search__input");
  var counter = document.querySelector("[data-search-count]");
  var label = form.querySelector("[data-search-label]");
  var size = Number(grid.dataset.size);
  var pager = document.querySelector(".ds-pagination");
  var numbers = pager ? Array.from(pager.querySelectorAll("[data-page]")) : [];
  var cards = [];
  document.querySelectorAll("[data-batch]").forEach(function (batch) {
    cards.push(...(batch.content || batch).querySelectorAll(".post-card"));
  });
  if (!input || !cards.length) return;

  var archivePage = Number(grid.dataset.batch);
  var requested = Number(new URLSearchParams(location.search).get("page"));
  if (Number.isInteger(requested) && requested >= 1 && requested <= numbers.length) {
    archivePage = requested;
  }
  var searchPage = 1;

  // Accent folding, so "requete" finds "requête". The combining-mark range is
  // built from char codes rather than written literally: as source characters
  // they are invisible, and any tool that renormalises the file would eat them.
  var COMBINING_MARKS = new RegExp(
    "[" + String.fromCharCode(0x300) + "-" + String.fromCharCode(0x36f) + "]",
    "g"
  );

  function fold(value) {
    var lower = String(value).toLowerCase();
    try {
      return lower.normalize("NFD").replace(COMBINING_MARKS, "");
    } catch (e) {
      return lower;
    }
  }

  var haystack = cards.map(function (card) {
    return fold(card.textContent.replace(/\s+/g, " "));
  });

  var strings = {
    one: form.getAttribute("data-count-one"),
    many: form.getAttribute("data-count-many"),
    empty: form.getAttribute("data-empty")
  };

  label.textContent = form.getAttribute("data-label");
  input.setAttribute("placeholder", form.getAttribute("data-placeholder"));
  input.setAttribute("aria-label", form.getAttribute("data-label"));
  form.hidden = false;

  form.addEventListener("submit", function (event) {
    event.preventDefault();
  });

  function report(shown, page) {
    var template = shown === 1 ? strings.one : strings.many;
    if (shown > size) {
      template = form.dataset.range
        .replace("{first}", (page - 1) * size + 1)
        .replace("{last}", Math.min(page * size, shown));
    }
    counter.textContent = shown ? template.replace("{n}", shown) : strings.empty;
  }

  function setStep(rel, target) {
    var link = pager.querySelector('[rel="' + rel + '"]');
    var pageLink = numbers[target - 1];
    if (pageLink && !pageLink.hidden) {
      link.href = pageLink.href;
      link.removeAttribute("aria-disabled");
    } else {
      link.removeAttribute("href");
      link.setAttribute("aria-disabled", "true");
    }
  }

  function render(matches, current) {
    var total = Math.ceil(matches.length / size);
    var start = (current - 1) * size;
    grid.replaceChildren(...matches.slice(start, start + size));
    report(matches.length, current);
    if (!pager) return;
    pager.hidden = total < 2;
    numbers.forEach(function (link, i) {
      link.hidden = i >= total;
      if (i + 1 === current) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    setStep("prev", current - 1);
    setStep("next", current + 1);
  }

  function apply() {
    var terms = fold(input.value).split(/\s+/).filter(Boolean);
    if (!terms.length) {
      render(cards, archivePage);
      return;
    }

    loadIndex();
    var matches = cards.filter(function (card, i) {
      return terms.every(function (term) { return haystack[i].includes(term); });
    });
    render(matches, searchPage);
  }

  // Normal archive links remain native. While filtering, page through matches
  // in place, keeping the query and the reader's original archive page.
  if (pager) pager.addEventListener("click", function (event) {
    var link = event.target.closest("a[href]");
    if (!link || !input.value.trim()) return;
    event.preventDefault();
    searchPage = Number(link.dataset.page) || searchPage + (link.rel === "prev" ? -1 : 1);
    apply();
    grid.focus({ preventScroll: true });
    grid.scrollIntoView({ block: "start" });
  });

  /*
   * Full text lives in a separate index, fetched the first time the field is
   * touched. Putting it in the page would have doubled the weight of the blog
   * index for every visitor, most of whom never search; this way it costs
   * nothing until someone does. Until it lands, the card text above already
   * answers — the index only widens the match.
   */
  var indexUrl = form.getAttribute("data-index");
  var indexState = "idle";

  function absorb(entries) {
    var byUrl = {};
    for (var i = 0; i < entries.length; i++) {
      byUrl[entries[i].u] = entries[i].t;
    }
    for (var j = 0; j < cards.length; j++) {
      var link = cards[j].querySelector(".post-card__link");
      var body = link && byUrl[link.getAttribute("href")];
      if (body) haystack[j] += " " + fold(body);
    }
  }

  function loadIndex() {
    if (indexState !== "idle" || !indexUrl || !window.fetch) return;
    indexState = "loading";
    fetch(indexUrl)
      .then(function (response) {
        return response.ok ? response.json() : null;
      })
      .then(function (entries) {
        if (!entries) {
          indexState = "failed";
          return;
        }
        absorb(entries);
        indexState = "ready";
        apply(); // re-run whatever is typed, now against the full text
      })
      .catch(function () {
        indexState = "failed";
      });
  }

  input.addEventListener("focus", loadIndex);
  input.addEventListener("input", function () {
    searchPage = 1;
    apply();
  });
  if (input.value || archivePage !== Number(grid.dataset.batch)) apply();
  else report(cards.length, archivePage);

  document.addEventListener("keydown", function (event) {
    if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey || event.defaultPrevented) return;
    if (event.target.isContentEditable || event.target.matches("input,textarea,select")) return;
    event.preventDefault();
    input.focus();
  });

  // Escape clears, which is what a search field is expected to do.
  input.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      input.value = "";
      apply();
    }
  });
})();
