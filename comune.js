/* Simone Torregrossa · pezzi comuni a tutte le pagine (16/12)
   1. Il menu del telefono: pannello a tutto schermo, si chiude con Esc o toccando una voce.
   2. I gruppi [data-sale]: i figli salgono in fila quando il gruppo entra nello schermo.
   Non serve GSAP: senza questo script il contenuto resta visibile e fermo. */
(function () {
  "use strict";

  var riduci = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var html = document.documentElement;

  /* ---------- 1. Menu del telefono ---------- */
  var bottone = document.querySelector(".top-menu");
  var pannello = document.getElementById("menu-mob");
  if (bottone && pannello) {
    var voci = pannello.querySelectorAll(".menu-mob-voci a");
    voci.forEach(function (a, i) { a.style.setProperty("--i", i); });

    var apri = function () {
      pannello.hidden = false;
      pannello.classList.remove("is-in");
      void pannello.offsetWidth;
      pannello.classList.add("is-in");
      html.classList.add("menu-aperto");
      bottone.setAttribute("aria-expanded", "true");
      bottone.textContent = "Chiudi";
      if (window.__lenis) window.__lenis.stop();
      document.body.style.overflow = "hidden";
      if (voci[0]) voci[0].focus({ preventScroll: true });
    };
    var chiudi = function (rimetti) {
      if (pannello.hidden) return;
      pannello.hidden = true;
      pannello.classList.remove("is-in");
      html.classList.remove("menu-aperto");
      bottone.setAttribute("aria-expanded", "false");
      bottone.textContent = "Menu";
      if (window.__lenis) window.__lenis.start();
      document.body.style.overflow = "";
      if (rimetti) bottone.focus({ preventScroll: true });
    };

    bottone.addEventListener("click", function () { if (pannello.hidden) apri(); else chiudi(true); });
    pannello.addEventListener("click", function (e) { if (e.target.closest("a")) chiudi(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") chiudi(true); });
    window.matchMedia("(min-width: 960px)").addEventListener("change", function (m) { if (m.matches) chiudi(false); });
  }

  /* ---------- 2. Gruppi che salgono in fila ---------- */
  var gruppi = document.querySelectorAll("[data-sale]");
  if (!gruppi.length) return;
  if (riduci || !("IntersectionObserver" in window)) {
    gruppi.forEach(function (g) { g.classList.add("is-in"); });
    return;
  }
  var vista = new IntersectionObserver(function (voci) {
    voci.forEach(function (v) {
      if (!v.isIntersecting) return;
      v.target.classList.add("is-in");
      vista.unobserve(v.target);
    });
  }, { rootMargin: "0px 0px -12% 0px" });

  gruppi.forEach(function (g) {
    /* Già visibile all'apertura: niente attesa */
    if (g.getBoundingClientRect().top < window.innerHeight * 0.85) { g.classList.add("is-in"); return; }
    Array.prototype.forEach.call(g.children, function (f, i) { f.style.setProperty("--i", i); });
    g.classList.add("sale-pronto");
    vista.observe(g);
  });
})();
