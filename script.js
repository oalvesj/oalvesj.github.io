/* ==========================================================================
   Osni Alves — Portfolio v3
   script.js — theme, language, mobile menu, Lottie hero, contact form
   ========================================================================== */

(function () {
  "use strict";

  var root = document.documentElement;

  var STORE_THEME = "oaj-theme-v3";
  var STORE_LANG = "oaj-lang-v3";

  var LOTTIE_URL = "https://lottie.host/3964f8ee-4bc9-4580-a1f5-d96bc86c8e1f/lFRNwl43J1.json";
  var FORM_ENDPOINT = "https://formspree.io/f/xkjoqgre";

  var PLACEHOLDERS = {
    en: { name: "Your name", message: "What are you working on?" },
    pt: { name: "O seu nome", message: "Em que está a trabalhar?" }
  };

  /* -- storage helpers (never throw in private mode) ---------------------- */

  function read(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  function write(key, value) {
    try { localStorage.setItem(key, value); } catch (e) {}
  }

  /* -- theme -------------------------------------------------------------- */

  function currentTheme() {
    return root.getAttribute("data-theme") === "light" ? "light" : "dark";
  }

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    var icon = theme === "dark" ? "☾" : "☀";
    document.querySelectorAll("[data-toggle-theme]").forEach(function (btn) {
      btn.textContent = icon;
    });
  }

  function toggleTheme() {
    var next = currentTheme() === "dark" ? "light" : "dark";
    write(STORE_THEME, next);
    applyTheme(next);
  }

  /* -- language ----------------------------------------------------------- */

  function currentLang() {
    return root.getAttribute("data-lang") === "pt" ? "pt" : "en";
  }

  function applyLang(lang) {
    root.setAttribute("data-lang", lang);
    root.setAttribute("lang", lang);

    document.querySelectorAll("[data-set-lang]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-set-lang") === lang);
    });

    var name = document.getElementById("cf-name");
    var message = document.getElementById("cf-message");
    if (name) name.placeholder = PLACEHOLDERS[lang].name;
    if (message) message.placeholder = PLACEHOLDERS[lang].message;
  }

  function setLang(lang) {
    write(STORE_LANG, lang);
    applyLang(lang);
  }

  /* -- mobile menu -------------------------------------------------------- */

  var menu = document.getElementById("mobile-menu");
  var menuToggle = document.getElementById("menu-toggle");

  function setMenu(open) {
    if (!menu || !menuToggle) return;
    menu.hidden = !open;
    menuToggle.textContent = open ? "✕" : "☰";
    menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
  }

  /* -- Lottie hero -------------------------------------------------------- */

  function mountLottie(tries) {
    var n = tries || 0;
    var el = document.getElementById("lottie-hero");
    if (!el) return;

    if (typeof window.lottie === "undefined") {
      if (n < 40) window.setTimeout(function () { mountLottie(n + 1); }, 150);
      return;
    }
    if (el.dataset.loaded) return;
    el.dataset.loaded = "1";

    window.lottie.loadAnimation({
      container: el,
      renderer: "svg",
      loop: true,
      autoplay: true,
      path: LOTTIE_URL
    });
  }

  /* -- contact form ------------------------------------------------------- */

  function initForm() {
    var form = document.getElementById("contact-form");
    if (!form) return;

    var button = document.getElementById("cf-submit");
    var error = document.getElementById("cf-error");

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (error) error.hidden = true;

      fetch(FORM_ENDPOINT, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" }
      })
        .then(function (response) {
          if (!response.ok) throw new Error("Request failed");
          form.reset();
          applyLang(currentLang()); // restores the localized placeholders
          if (button) button.classList.add("is-sent");
        })
        .catch(function () {
          if (error) error.hidden = false;
        });
    });
  }

  /* -- init --------------------------------------------------------------- */

  function init() {
    // The inline script in <head> already set data-theme / data-lang before
    // first paint; here we just sync the UI to whatever it decided.
    applyTheme(currentTheme());
    applyLang(currentLang());
    setMenu(false);

    document.querySelectorAll("[data-toggle-theme]").forEach(function (btn) {
      btn.addEventListener("click", toggleTheme);
    });

    document.querySelectorAll("[data-set-lang]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setLang(btn.getAttribute("data-set-lang"));
      });
    });

    if (menuToggle) {
      menuToggle.addEventListener("click", function () {
        setMenu(menu.hidden);
      });
    }

    document.querySelectorAll("[data-close-menu]").forEach(function (link) {
      link.addEventListener("click", function () { setMenu(false); });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && menu && !menu.hidden) setMenu(false);
    });

    // Close the mobile panel if the viewport grows past the breakpoint.
    window.addEventListener("resize", function () {
      if (window.innerWidth > 900 && menu && !menu.hidden) setMenu(false);
    });

    initForm();
    mountLottie();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
