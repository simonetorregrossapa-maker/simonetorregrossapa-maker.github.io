/* Simone Torregrossa · movimento delle pagine Servizi, Prodotti, Chi sono, Blog e articoli (16/12/2026)
   Arriva dopo servizi.js (che accende Lenis e registra ScrollTrigger) e comune.js.
   Senza GSAP o con movimento ridotto le pagine restano complete e ferme. */
(function () {
  "use strict";

  var riduci = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var computer = window.matchMedia("(min-width: 861px)").matches;

  /* ---------- Blog: i filtri per argomento (funzionano anche senza GSAP) ---------- */
  var filtri = document.querySelectorAll(".filtro");
  if (filtri.length) {
    var schede = document.querySelectorAll(".scheda-art");
    filtri.forEach(function (f) {
      f.addEventListener("click", function () {
        var cat = f.getAttribute("data-cat");
        filtri.forEach(function (x) {
          var on = x === f;
          x.classList.toggle("is-on", on);
          x.setAttribute("aria-pressed", on ? "true" : "false");
        });
        schede.forEach(function (s) {
          var resta = cat === "Tutti" || s.getAttribute("data-cat") === cat;
          var era = !s.classList.contains("is-via");
          s.classList.toggle("is-via", !resta);
          s.classList.remove("is-torna");
          if (resta && !era) { void s.offsetWidth; s.classList.add("is-torna"); }
        });
      });
    });
  }

  /* ---------- Articolo: la barra di lettura in alto ---------- */
  var lettura = document.querySelector(".lettura i");
  if (lettura) {
    var articolo = document.querySelector(".articolo");
    var inAttesa = false;
    var aggiorna = function () {
      inAttesa = false;
      var r = articolo.getBoundingClientRect();
      var tot = r.height - window.innerHeight * 0.6;
      var p = Math.min(1, Math.max(0, -r.top / Math.max(1, tot)));
      lettura.style.transform = "scaleX(" + p.toFixed(4) + ")";
    };
    window.addEventListener("scroll", function () { if (!inAttesa) { inAttesa = true; requestAnimationFrame(aggiorna); } }, { passive: true });
    aggiorna();
  }

  /* ---------- Servizi: lo schermo fermo mostra l'area che stai leggendo ---------- */
  var listaAree = document.querySelector(".aree-lista");
  var schermo = document.querySelector(".aree-schermo");
  if (listaAree && schermo && "IntersectionObserver" in window && window.matchMedia("(min-width: 961px)").matches) {
    var aree = listaAree.querySelectorAll(".area");
    var imgs = schermo.querySelectorAll(".schermo-img");
    var segni = schermo.querySelectorAll(".segno");
    var attiva = -1;
    var mostra = function (i) {
      if (i === attiva) return;
      imgs.forEach(function (im) { im.classList.remove("is-sotto"); });
      if (attiva >= 0) { imgs[attiva].classList.add("is-sotto"); imgs[attiva].classList.remove("is-on"); }
      imgs[i].classList.add("is-on");
      segni.forEach(function (s, k) { s.classList.toggle("is-on", k === i); });
      aree.forEach(function (a, k) { a.classList.toggle("is-attiva", k === i); });
      attiva = i;
    };
    imgs.forEach(function (im) { im.loading = "eager"; });
    var guarda = new IntersectionObserver(function (v) {
      v.forEach(function (x) { if (x.isIntersecting) mostra(+x.target.getAttribute("data-i")); });
    }, { rootMargin: "-45% 0px -45% 0px" });
    aree.forEach(function (a) { guarda.observe(a); });
    mostra(0);
    listaAree.classList.add("is-viva");
  }

  /* ---------- Prodotti: la mini app si scrive, il terminale stampa le righe ---------- */
  if (!riduci && "IntersectionObserver" in window) {
    var scene = document.querySelectorAll(".prodotto-vista-app, .prodotto-vista-term");
    var vista = new IntersectionObserver(function (v) {
      v.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("is-in"); vista.unobserve(x.target); } });
    }, { threshold: 0.45 });
    scene.forEach(function (sc) {
      var pezzi = sc.querySelectorAll(".mini-scritto, .mini-scheda, .mt-riga");
      var t = 300;
      pezzi.forEach(function (p) {
        p.style.setProperty("--d", t + "ms");
        t += p.classList.contains("mini-scritto") ? 1200 : (p.classList.contains("mt-riga") ? 380 : 450);
      });
      sc.classList.add("is-anima");
      vista.observe(sc);
    });
  }

  var gsap = window.gsap, ST = window.ScrollTrigger;
  if (riduci || !gsap || !ST) return;
  gsap.registerPlugin(ST);
  var OUT = "expo.out";
  var sotto = function (el) { return el.getBoundingClientRect().top > window.innerHeight * 0.9; };

  /* ---------- Servizi: i nomi delle aree salgono da sotto la loro linea ---------- */
  document.querySelectorAll(".area-nome span").forEach(function (el) {
    if (!sotto(el)) return;
    gsap.fromTo(el, { yPercent: 105 }, {
      yPercent: 0, duration: 1.2, ease: OUT,
      scrollTrigger: { trigger: el, start: "top 88%", once: true }
    });
  });

  /* ---------- Servizi: il flusso a fasi ---------- */
  var flusso = document.querySelector(".flusso");
  if (flusso) {
    var pista = flusso.querySelector(".flusso-pista");
    var fasi = flusso.querySelectorAll(".fase");
    var barre = flusso.querySelectorAll(".fase-barra i");
    var nomi = flusso.querySelectorAll(".flusso-fasi li");
    gsap.set(barre, { scaleX: 0 });
    if (computer) {
      flusso.classList.add("is-viva");
      var palco = flusso.querySelector(".flusso-palco");
      var corsa = function () { return Math.max(0, pista.scrollWidth - window.innerWidth); };
      var accendi = function (n) { nomi.forEach(function (li, i) { li.classList.toggle("is-on", i <= n); }); };
      var tl = gsap.timeline({
        scrollTrigger: {
          trigger: palco, start: "top top", end: function () { return "+=" + (corsa() + window.innerHeight * 0.9); },
          pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true,
          onUpdate: function (s) { accendi(Math.min(fasi.length - 1, Math.floor(s.progress * fasi.length * 0.999))); }
        }
      });
      tl.to(pista, { x: function () { return -corsa(); }, ease: "none", duration: 1 }, 0);
      barre.forEach(function (b, i) {
        tl.to(b, { scaleX: 1, ease: "power2.out", duration: 0.24 }, 0.04 + i * (0.86 / barre.length));
      });
      accendi(0);
    } else {
      barre.forEach(function (b) {
        gsap.to(b, { scaleX: 1, ease: "none", scrollTrigger: { trigger: b, start: "top 85%", end: "top 45%", scrub: 0.5 } });
      });
    }
  }

  /* ---------- Chi sono: il manifesto, una regola alla volta col suo cerchio ---------- */
  var manifesto = document.querySelector(".manifesto");
  if (manifesto) {
    var principi = manifesto.querySelectorAll(".principio");
    var cerchi = manifesto.querySelectorAll(".cerchio");
    var segna = function (n) {
      principi.forEach(function (p, i) { p.classList.toggle("is-on", i === n); });
      cerchi.forEach(function (c, i) { c.classList.toggle("is-on", i === n); });
    };
    manifesto.classList.add("is-viva");
    segna(0);
    if (computer) {
      manifesto.classList.add("is-fissa");
      ST.create({
        trigger: manifesto.querySelector(".manifesto-palco"), start: "top top", end: "+=" + (principi.length * 60) + "%",
        pin: true, anticipatePin: 1,
        onUpdate: function (s) { segna(Math.min(principi.length - 1, Math.floor(s.progress * principi.length))); }
      });
    } else {
      principi.forEach(function (p, i) {
        ST.create({ trigger: p, start: "top 62%", end: "bottom 40%", onToggle: function (s) { if (s.isActive) segna(i); } });
      });
    }
    /* I cerchi si disegnano la prima volta che entrano */
    var tondi = manifesto.querySelectorAll(".cerchio circle");
    tondi.forEach(function (c) {
      var l = c.getTotalLength ? c.getTotalLength() : 1500;
      gsap.fromTo(c, { strokeDasharray: l, strokeDashoffset: l }, {
        strokeDashoffset: 0, duration: 1.6, ease: "power2.out",
        scrollTrigger: { trigger: manifesto, start: "top 70%", once: true }
      });
    });
  }

  /* ---------- Chi sono: la foto sale piano mentre scorri ---------- */
  var foto = document.querySelector(".io-foto img");
  if (foto) {
    gsap.fromTo(foto, { yPercent: 6 }, {
      yPercent: -2, ease: "none",
      scrollTrigger: { trigger: ".io-foto", start: "top bottom", end: "bottom top", scrub: 0.6 }
    });
  }

  /* Le misure cambiano quando arrivano i caratteri */
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
})();
