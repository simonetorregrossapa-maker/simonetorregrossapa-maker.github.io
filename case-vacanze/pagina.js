/* Case vacanze: il conto della commissione e la prenotazione che va avanti scorrendo.
   Si carica PRIMA di servizi.js: il palco che si ferma allunga la pagina, e chi viene dopo ne deve tenere conto. */
(function () {
  "use strict";

  /* ---------- Il conto ---------- */
  var conto = document.querySelector(".conto");
  if (conto) {
    var campi = conto.querySelectorAll("input[type=range]");
    var cifra = conto.querySelector(".conto-cifra");
    var fetta = conto.querySelector(".fetta i");
    var quota = conto.querySelector("[data-quota]");
    var scrivi = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, "."); };
    var rifai = function () {
      var v = {};
      campi.forEach(function (c) {
        v[c.name] = +c.value;
        c.style.setProperty("--p", ((c.value - c.min) / (c.max - c.min)) * 100 + "%");
        var testo = c.name === "incasso" ? scrivi(c.value) + " €" : c.value + "%";
        conto.querySelector("output[for=" + c.id + "]").textContent = testo;
        c.setAttribute("aria-valuetext", testo);
      });
      var parte = (v.quota / 100) * (v.commissione / 100);
      cifra.textContent = scrivi(v.incasso * parte) + " €";
      fetta.style.transform = "scaleX(" + parte + ")";
      quota.textContent = String(Math.round(parte * 1000) / 10).replace(".", ",") + "%";
    };
    campi.forEach(function (c) { c.addEventListener("input", rifai); });
    rifai();
  }

  /* ---------- La prenotazione ---------- */
  var notte = document.querySelector(".notte");
  var gsap = window.gsap, ST = window.ScrollTrigger;
  if (!notte || !gsap || !ST || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  /* Su uno schermo troppo basso il palco non ci sta: resta la versione ferma, completa */
  gsap.registerPlugin(ST);
  ST.config({ ignoreMobileResize: true });
  notte.classList.add("is-viva");
  /* Sul telefono titolo e testo si leggono prima: il palco si ferma quando i passi arrivano sotto la barra */
  var telefono = window.matchMedia("(max-width: 900px)").matches;
  var salto = function () {
    if (!telefono) return 0;
    return Math.round(notte.querySelector(".notte-passi").getBoundingClientRect().top - notte.getBoundingClientRect().top - 88);
  };
  if (notte.scrollHeight - salto() > window.innerHeight + 2) { notte.classList.remove("is-viva"); return; }

  var righe = notte.querySelectorAll(".notte-passi li");
  var buste = notte.querySelectorAll(".busta");
  var PASSI = righe.length, ora = 0;
  var vai = function (n) {
    if (n === ora) return;
    ora = n;
    for (var k = 2; k <= PASSI; k++) notte.classList.toggle("p" + k, n >= k);
    righe.forEach(function (r, i) {
      r.classList.toggle("is-on", i < n);
      r.classList.toggle("is-ora", i === n - 1);
    });
    buste.forEach(function (b) {
      var d = 0, sua = +b.getAttribute("data-da");
      buste.forEach(function (x) { var y = +x.getAttribute("data-da"); if (y > sua && y <= n) d++; });
      b.style.setProperty("--d", d);
      b.classList.toggle("is-on", sua <= n);
      b.classList.toggle("is-via", d > 2);
    });
  };
  vai(1);
  ST.create({
    trigger: notte, start: function () { return "top+=" + salto() + " top"; }, end: "+=" + PASSI * 45 + "%", pin: true, anticipatePin: 1,
    onUpdate: function (s) { vai(Math.min(PASSI, 1 + Math.floor(s.progress * PASSI))); }
  });
})();
