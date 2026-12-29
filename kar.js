/* kar.js — yılbaşı karı (27 Aralık 2026). Yalnızca ana sayfada, başlığın arkasındaki gökyüzü sahnesinde (gorsel.js) çalışır:
   tepeler karlanır, aralarına karlı çamlar gelir, arkada sakin bir kar yağar. Yazıların ve düğmelerin hep arkasında kalır, dokunmayı engellemez.
   Her yıl 27 Aralık'ta kendiliğinden başlar, 3 Ocak gününün sonunda kendiliğinden biter. Önizleme: ?kar=1 · Kapatma: aşağıda ACIK = false
   Matem günlerinde (html.matem) gökyüzü sahnesi kurulmadığı için kar da yağmaz. Dışarıya istek gitmez, cihazda bir şey saklanmaz. */
(function () {
  "use strict";
  var ACIK = true, d = new Date(), ag = (d.getMonth() + 1) * 100 + d.getDate();
  if (!ACIK || !(ag >= 1227 || ag <= 103 || /[?&]kar=1(&|$)/.test(location.search))) return;
  var g = document.getElementById("gok"); if (!g || document.documentElement.classList.contains("matem")) return;

  var BOY = 420; // kar katmanının tekrar boyu: sahnenin en uzun hâlinden büyük olmalı
  function rast(t) { return function () { t = (t * 16807) % 2147483647; return t / 2147483647; }; }

  // ---- karlı çamlar: orta tepenin çizgisine oturur ----
  var c2 = g.querySelector(".c2");
  if (c2) {
    var nk = c2.getAttribute("d").split(/[ML]/).filter(Boolean).map(function (n) { return +n.split(" ")[1]; });
    c2.insertAdjacentHTML("afterend", [[90, .9], [116, 1.15], [250, .8], [430, 1], [452, .75], [628, .85], [648, 1.1], [668, .75], [938, .8], [960, 1.05], [1130, .9], [1290, 1.1], [1314, .8], [1480, 1]].map(function (c) {
      return '<g transform="translate(' + c[0] + " " + (nk[Math.round(c[0] / 16)] + 2).toFixed(1) + ") scale(" + c[1] + ')"><path class="krC" d="M0-26 5-17H2.5L7.5-9H4L10 0H-10L-4-9H-7.5L-2.5-17H-5Z"/><path class="krB" d="M0-26 5-17 1.5-18.5-1-16.5-5-17ZM-7.5-9-3.5-10.5 0-8.5 4-10.5 7.5-9 4-14.5H-4Z"/></g>';
    }).join(""));
  }

  // ---- kar: üç katman (uzak nokta, yakın nokta, altı kollu tane). Her tane iki kez çizilir; katman BOY kadar inince başa sarar, ek yeri görünmez ----
  var kap = document.createElement("div"); kap.className = "krK"; g.appendChild(kap);
  function katman(ad, tohum, n, en, ciz) {
    var r = rast(tohum), t = "";
    for (var i = 0; i < n; i++) { var x = ((i + r()) / n * en).toFixed(0), y = r() * BOY, k = r(), a = r(); t += ciz(x, y.toFixed(0), k, a) + ciz(x, (y + BOY).toFixed(0), k, a); }
    return '<div class="krS ' + ad + '"><svg class="krY" width="' + en + '" height="' + 2 * BOY + '" viewBox="0 0 ' + en + " " + 2 * BOY + '">' + t + "</svg></div>";
  }
  function nokta(b) { return function (x, y, k) { return '<circle cx="' + x + '" cy="' + y + '" r="' + (b * (.65 + k * .7)).toFixed(2) + '"/>'; }; }
  function tane(x, y, k, a) { // altı kollu kar tanesi
    return '<path transform="translate(' + x + " " + y + ") rotate(" + (a * 60).toFixed(0) + ") scale(" + (.65 + k * .6).toFixed(2) + ')" d="M0-6V6M-5.2-3 5.2 3M-5.2 3 5.2-3M-1.6-5.2 0-3.8 1.6-5.2M-1.6 5.2 0 3.8 1.6 5.2M3.7-4 3.3-1.9 5.3-1.2M-3.7 4-3.3 1.9-5.3 1.2M5.3 1.2 3.3 1.9 3.7 4M-5.3-1.2-3.3-1.9-3.7-4"/>';
  }
  var sonEn = 0;
  function kur() { // genişlik değişince (telefon çevrilince, katlanan ekran açılınca) yeniden kurulur
    var en = Math.min(2600, Math.ceil(g.clientWidth || innerWidth)); if (Math.abs(en - sonEn) < 2) return; sonEn = en;
    kap.innerHTML = katman("kr1", 17, Math.round(en / 9), en, nokta(1)) + katman("kr2", 53, Math.round(en / 19), en, nokta(1.8)) + katman("kr3", 2027, Math.round(en / 42), en, tane);
  }

  var st = document.createElement("link"); st.rel = "stylesheet"; st.href = "kar.css";
  st.onload = function () {
    kur(); g.classList.add("krVar");
    if (window.ResizeObserver) new ResizeObserver(kur).observe(g); else addEventListener("resize", kur);
    // sahne ekranda değilken hareket durur: pil harcanmaz (arka plandaki sekmede tarayıcı zaten durdurur)
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { g.classList.toggle("krDur", !e[e.length - 1].isIntersecting); }).observe(g);
  };
  document.head.appendChild(st);
})();
