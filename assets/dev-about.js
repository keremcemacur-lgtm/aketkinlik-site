(function () {
  var root = document.getElementById("dev-about");
  var openBtn = document.querySelector(".dev-about-open");
  if (!root || !openBtn) return;

  var panel = root.querySelector(".dev-about-panel");
  var lastFocus = null;

  function focusables() {
    return Array.prototype.slice.call(
      panel.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter(function (el) {
      return !el.hasAttribute("disabled") && el.offsetParent !== null;
    });
  }

  function open() {
    lastFocus = document.activeElement;
    root.hidden = false;
    openBtn.setAttribute("aria-expanded", "true");
    document.body.classList.add("dev-about-open-lock");
    panel.focus();
  }

  function close() {
    if (root.hidden) return;
    root.hidden = true;
    openBtn.setAttribute("aria-expanded", "false");
    document.body.classList.remove("dev-about-open-lock");
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }

  openBtn.addEventListener("click", function () {
    if (root.hidden) open();
    else close();
  });

  root.addEventListener("click", function (e) {
    if (e.target.closest("[data-dev-about-close]")) close();
  });

  document.addEventListener("keydown", function (e) {
    if (root.hidden) return;
    if (e.key === "Escape") {
      e.preventDefault();
      close();
      return;
    }
    if (e.key !== "Tab") return;
    var list = focusables();
    if (!list.length) {
      e.preventDefault();
      panel.focus();
      return;
    }
    var first = list[0];
    var last = list[list.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });
})();
