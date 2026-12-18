/* Il movimento delle vetrine dei prodotti (18/12/2026).
   Ogni regista riceve la scena e una timeline GSAP in loop e ricostruisce la composizione passo per passo.
   La home li usa dentro la sua finestra (script.js); in prodotti/ partono da soli quando la scheda si vede.
   Senza GSAP o con movimento ridotto la composizione resta completa e ferma. */
(function () {
  var OUT = "power3.out", SPOSTA = "power3.inOut";
  var tutti = function (s, sel) { return s.querySelectorAll(sel); };
  var uno = function (s, sel) { return s.querySelector(sel); };

  /* Testo che si scrive: la maschera si apre a scatti, come una tastiera */
  var scrivi = function (tl, el, durata, quando) {
    var passi = Math.max(8, Math.round(el.textContent.length * 0.9));
    tl.fromTo(el, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: durata, ease: "steps(" + passi + ")" }, quando);
  };
  /* Un numero che cambia: la versione nuova sale, la vecchia esce */
  var cambia = function (tl, due, quando) {
    var a = uno(due, ".vt-a"), b = uno(due, ".vt-b");
    tl.set(a, { autoAlpha: 1, yPercent: 0 }, 0).set(b, { autoAlpha: 0 }, 0)
      .to(a, { autoAlpha: 0, yPercent: -40, duration: 0.25, ease: "power2.out" }, quando)
      .fromTo(b, { autoAlpha: 0, yPercent: 40 }, { autoAlpha: 1, yPercent: 0, duration: 0.35, ease: OUT }, quando + 0.08);
  };
  /* Contatore: sale dal valore di partenza a quello finale */
  var conta = function (tl, el, da, a, durata, quando, forma, curva) {
    var o = { v: da };
    tl.fromTo(o, { v: da }, { v: a, duration: durata, ease: curva || "power2.out", onUpdate: function () { el.textContent = forma(o.v); } }, quando);
  };
  var euro = function (v) { return String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, "."); };
  /* Testo lungo, su più righe: compare una lettera alla volta */
  var batti = function (tl, el, durata, quando) {
    var tutto = el.textContent, o = { n: 0 };
    tl.fromTo(o, { n: 0 }, { n: tutto.length, duration: durata, ease: "none", onUpdate: function () { el.textContent = tutto.slice(0, Math.round(o.n)); } }, quando);
  };
  var minuti = function (v) { v = Math.round(v); return Math.floor(v / 60) + ":" + ("0" + (v % 60)).slice(-2); };
  /* Fine del giro: la scena si spegne e la timeline riparte da capo, senza scatti */
  var chiudi = function (tl, s, quando) {
    var dentro = uno(s, ".vt-in");
    tl.set(dentro, { autoAlpha: 1 }, 0).to(dentro, { autoAlpha: 0, duration: 0.4, ease: "power2.out" }, quando);
  };

  var registi = {
    /* La giornata: i numeri si riempiono, l'appunto scritto diventa una cosa da fare, due cose si spuntano */
    dash: function (s, tl) {
      var k = tutti(s, ".vd-k"), barre = tutti(s, ".vd-barre i"), ev = tutti(s, ".vd-ev");
      var nuovo = uno(s, ".vd-nuovo"), sotto = tutti(s, ".vd-lista li:not(.vd-nuovo)");
      var ok = tutti(s, ".vd-ok"), tagli = tutti(s, ".vd-taglio"), testi = tutti(s, ".vd-fatto .vd-testo");
      var scritto = uno(s, ".vd-scritto"), anello = uno(s, ".vd-anello-su"), soldi = uno(s, "[data-euro]");
      tl.set(sotto, { yPercent: -100 }, 0).set(nuovo, { autoAlpha: 0 }, 0)
        .set(ok, { scale: 0.4, autoAlpha: 0 }, 0).set(tagli, { scaleX: 0 }, 0).set(testi, { color: "#101828" }, 0)
        .fromTo(k, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.08, ease: OUT }, 0.2)
        .fromTo(barre, { scaleY: 0 }, { scaleY: 1, duration: 0.7, stagger: 0.035, ease: OUT }, 0.45)
        .fromTo(anello, { strokeDashoffset: 94.25 }, { strokeDashoffset: 37.7, duration: 1.1, ease: OUT }, 0.5)
        .fromTo(ev, { autoAlpha: 0, scale: 0.96 }, { autoAlpha: 1, scale: 1, duration: 0.4, stagger: 0.05, ease: OUT }, 0.6);
      conta(tl, soldi, 0, 2480, 1.2, 0.45, euro);
      scrivi(tl, scritto, 1.9, 1.7);
      tl.to(sotto, { yPercent: 0, duration: 0.55, ease: SPOSTA }, 3.9)
        .fromTo(nuovo, { autoAlpha: 0, x: -8 }, { autoAlpha: 1, x: 0, duration: 0.45, ease: OUT }, 4.15)
        .to(scritto, { clipPath: "inset(0 100% 0 0)", duration: 0.3, ease: "power2.out" }, 4.1);
      cambia(tl, uno(s, ".vd-k .vt-due"), 4.3);
      ok.forEach(function (o, i) {
        var t = 5.4 + i * 0.9;
        tl.to(o, { scale: 1, autoAlpha: 1, duration: 0.3, ease: OUT }, t)
          .to(tagli[i], { scaleX: 1, duration: 0.35, ease: OUT }, t + 0.1)
          .to(testi[i], { color: "#5b6477", duration: 0.3, ease: "power2.out" }, t + 0.1);
      });
      chiudi(tl, s, 9.6);
    },

    /* Il girato passa sotto la testina, i silenzi si accendono di rosso, i pezzi buoni si stringono in fila */
    video: function (s, tl) {
      var fin = uno(s, ".vv-finale"), pezzi = tutti(s, ".vv-finale .vv-p"), buchi = tutti(s, ".vv-s");
      var testina = uno(s, ".vv-testina"), sub = tutti(s, ".vv-sub span"), tempo = uno(s, ".vv-tempo"), corto = uno(s, ".vv-fin");
      var T = 3.2, w = fin.offsetWidth;
      var da = function (el) { return (parseFloat(el.getAttribute("data-da")) - parseFloat(el.style.getPropertyValue("--a"))) / 100 * w; };
      tl.set(buchi, { autoAlpha: 0 }, 0).set(sub, { autoAlpha: 0 }, 0)
        .fromTo(testina, { x: 0, xPercent: 0 }, { xPercent: 100, duration: T, ease: "none" }, 0.3);
      buchi.forEach(function (b) {
        tl.to(b, { autoAlpha: 0.55, duration: 0.2, ease: "power2.out" }, 0.3 + T * parseFloat(b.getAttribute("data-a")) / 100);
      });
      tl.fromTo(pezzi, { autoAlpha: 0, x: function (i, el) { return da(el); } }, { autoAlpha: 1, duration: 0.3, stagger: 0.012, ease: "power2.out" }, T + 0.45)
        .to(pezzi, { x: 0, duration: 1.3, stagger: 0.018, ease: SPOSTA }, T + 0.9)
        .to(buchi, { autoAlpha: 0.2, duration: 0.6, ease: "power2.out" }, T + 1.2);
      conta(tl, corto, +corto.getAttribute("data-da"), +corto.getAttribute("data-a"), 1.9, T + 0.9, minuti);
      /* I sottotitoli veri del video, uno dopo l'altro; il tempo scorre in alto */
      sub.forEach(function (el, i) {
        var t = 0.3 + i * 2.6;
        tl.fromTo(el, { autoAlpha: 0, y: 4 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: OUT }, t)
          .to(el, { autoAlpha: 0, duration: 0.25, ease: "power2.out" }, t + 2.3);
      });
      conta(tl, tempo, 24, 33, 8.4, 0.3, function (v) { return "00:" + ("0" + Math.floor(v)).slice(-2); }, "none");
      chiudi(tl, s, 9.9);
    },

    /* Una trattativa passa da Contattati a Preventivo, i conteggi si aggiornano, il messaggio è già scritto */
    crm: function (s, tl) {
      var schede = tutti(s, ".vc-sch"), va = uno(s, ".vc-va"), posto = uno(s, ".vc-posto"), ombra = uno(s, ".vc-ombra");
      var msg = uno(s, ".vc-msg"), scritto = uno(s, ".vc-scritto"), bott = uno(s, ".vc-msg-b"), conti = tutti(s, ".vc-ch .vt-due");
      var a = va.getBoundingClientRect(), b = posto.getBoundingClientRect();
      var dx = b.left - a.left, dy = b.top - a.top;
      /* Le schede sotto risalgono a chiudere il buco */
      var sotto = [], n = va.nextElementSibling;
      while (n) { sotto.push(n); n = n.nextElementSibling; }
      var su = sotto.length ? sotto[0].getBoundingClientRect().top - a.top : 0;
      tl.set(posto, { autoAlpha: 0 }, 0).set(msg, { autoAlpha: 0, y: 12 }, 0).set(ombra, { autoAlpha: 0 }, 0)
        .fromTo(schede, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.04, ease: OUT }, 0.2)
        .to(posto, { autoAlpha: 1, duration: 0.3, ease: "power2.out" }, 1.6)
        .fromTo(va, { scale: 1, x: 0, y: 0 }, { scale: 1.04, duration: 0.25, ease: OUT }, 1.9)
        .to(ombra, { autoAlpha: 1, duration: 0.25, ease: OUT }, 1.9)
        .to(va, { x: dx, y: dy, duration: 0.95, ease: SPOSTA }, 2.2)
        .fromTo(sotto, { y: 0 }, { y: -su, duration: 0.6, stagger: 0.05, ease: SPOSTA }, 2.55)
        .to(posto, { autoAlpha: 0, duration: 0.2 }, 3.05)
        .to(va, { scale: 1, duration: 0.3, ease: OUT }, 3.1)
        .to(ombra, { autoAlpha: 0, duration: 0.4, ease: "power2.out" }, 3.2);
      cambia(tl, uno(va, ".vt-due"), 3.2);
      cambia(tl, conti[1], 3.1);
      cambia(tl, conti[2], 3.1);
      tl.to(msg, { autoAlpha: 1, y: 0, duration: 0.5, ease: OUT }, 3.7);
      batti(tl, scritto, 2.2, 4.1);
      tl.fromTo(bott, { scale: 1 }, { scale: 0.94, duration: 0.12, ease: "power2.out" }, 6.8)
        .to(bott, { scale: 1, duration: 0.25, ease: OUT }, 6.92);
      chiudi(tl, s, 9.4);
    },

    /* Il link della scheda diventa un codice QR stampato; dal telefono le stelle e la recensione */
    rec: function (s, tl) {
      var link = uno(s, ".vr-scritto"), bott = uno(s, ".vr-bott"), foglio = uno(s, ".vr-foglio"), qr = uno(s, ".vr-qr svg"), scan = uno(s, ".vr-scan");
      var tel = uno(s, ".vr-tel"), stelle = tutti(s, ".vr-st b"), testo = uno(s, ".vr-scritto2"), pubblica = uno(s, ".vr-pubblica"), grazie = uno(s, ".vr-grazie");
      tl.set(grazie, { autoAlpha: 0 }, 0);
      scrivi(tl, link, 1.2, 0.4);
      tl.fromTo(bott, { scale: 1 }, { scale: 0.94, duration: 0.12, ease: "power2.out" }, 1.8)
        .to(bott, { scale: 1, duration: 0.25, ease: OUT }, 1.92)
        .fromTo(foglio, { autoAlpha: 0, y: 30, rotation: 0 }, { autoAlpha: 1, y: 0, rotation: -2, duration: 0.7, ease: OUT }, 2.0)
        .fromTo(qr, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.9, ease: "power1.inOut" }, 2.5)
        .fromTo(scan, { autoAlpha: 1, yPercent: 0 }, { yPercent: 100, duration: 0.9, ease: "power1.inOut" }, 2.5)
        .to(scan, { autoAlpha: 0, duration: 0.2 }, 3.4)
        .fromTo(tel, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: OUT }, 3.5)
        .fromTo(stelle, { scale: 0.5, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.3, stagger: 0.12, ease: OUT }, 4.2);
      batti(tl, testo, 1.6, 5.0);
      tl.fromTo(pubblica, { scale: 1 }, { scale: 0.94, duration: 0.12, ease: "power2.out" }, 6.9)
        .to(pubblica, { scale: 1, duration: 0.25, ease: OUT }, 7.02)
        .to(grazie, { autoAlpha: 1, duration: 0.35, ease: "power2.out" }, 7.2)
        .fromTo(uno(grazie, "b"), { scale: 0.7 }, { scale: 1, duration: 0.4, ease: OUT }, 7.2);
      chiudi(tl, s, 9.8);
    }
  };
  window.Vetrine = registi;

  /* prodotti/: ogni vetrina gira in loop solo quando si vede, e si rifà quando cambia la larghezza */
  var g = window.gsap;
  var riduci = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var scene = document.querySelectorAll("[data-vetrina]");
  if (!g || riduci || !scene.length || !("IntersectionObserver" in window)) return;
  scene.forEach(function (s) {
    var regista = registi[s.getAttribute("data-vetrina")];
    if (!regista) return;
    var tl = null, vede = false, larga = s.offsetWidth;
    var fai = function () {
      if (tl) tl.progress(0).kill();
      tl = g.timeline({ repeat: -1, repeatDelay: 0.4, paused: !vede });
      regista(s, tl);
    };
    new IntersectionObserver(function (e) {
      vede = e[0].isIntersecting;
      if (!tl && vede) fai();
      else if (tl) vede ? tl.play() : tl.pause();
    }, { threshold: 0.25 }).observe(s);
    var attesa = null;
    window.addEventListener("resize", function () {
      clearTimeout(attesa);
      attesa = setTimeout(function () { if (tl && s.offsetWidth !== larga) { larga = s.offsetWidth; fai(); } }, 200);
    });
  });
})();
