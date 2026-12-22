/* gorsel.js — ana sayfa görselliği (22 Aralık 2026).
   1) Canlı ufuk: başlığın arkasında günün saatine göre değişen gökyüzü. Güneş ve ay, saate göre yerini alır; ay gerçek evresiyle çizilir.
      Konum sorulmaz: gün doğumu ve batımı Türkiye'nin ortası (39° K, 35° D) için yaklaşık hesaplanır. Hiçbir yere istek gitmez.
   2) Satır ve kutucuk ikonları: emoji yerine sitenin kendi çizgi ikonları (ortak.js, Ortak.ikon). */
(function () {
  "use strict";
  var H = document.documentElement, ust = document.getElementById("top");
  // ---- ikonlar ----
  if (window.Ortak && Ortak.ikon) {
    [].forEach.call(document.querySelectorAll(".mn .row[href], .mn .tile[href]"), function (a) {
      var ik = a.querySelector(".ik"), s = Ortak.ikon((a.getAttribute("href") || "").replace(/\.html.*$/, "").replace("#", ""), 23);
      if (!ik || !s) return;
      var nokta = ik.querySelector("i"); ik.innerHTML = s; ik.classList.add("cz"); if (nokta) ik.appendChild(nokta);
    });
  }
  if (!ust || H.classList.contains("matem")) return;

  // ---- gökyüzü ----
  var EN = 1600, BOY = 150;
  function rast(t) { return function () { t = (t * 16807) % 2147483647; return t / 2147483647; }; }
  function tepe(tohum, taban, genlik) { // yumuşak tepe çizgisi
    var r = rast(tohum), f = [r() * 6, r() * 6, r() * 6], p = [];
    for (var x = 0; x <= EN; x += 16) p.push([x, taban - genlik * (.5 + .28 * Math.sin(x / 148 + f[0]) + .16 * Math.sin(x / 61 + f[1]) + .06 * Math.sin(x / 27 + f[2]))]);
    return p.map(function (n, i) { return (i ? "L" : "M") + n[0] + " " + n[1].toFixed(1); }).join("");
  }
  var arka = tepe(71, 104, 62), orta = tepe(133, 124, 50), on = tepe(29, 146, 40), kapat = "L" + EN + " " + BOY + "L0 " + BOY + "Z";
  var r = rast(2006), yildiz = ["", ""];
  for (var i = 0; i < 130; i++) {
    var b = r();
    yildiz[i % 5 === 0 ? 1 : 0] += '<circle cx="' + (r() * EN).toFixed(0) + '" cy="' + (Math.pow(r(), 1.3) * 230).toFixed(0) + '" r="' + (.5 + b * b * 1.1).toFixed(2) + '"/>';
  }
  var g = document.createElement("div"); g.id = "gok"; g.setAttribute("aria-hidden", "true");
  g.innerHTML = '<div class="gkZ"></div>' +
    '<svg class="gkY" viewBox="0 0 1600 240" preserveAspectRatio="xMidYMin slice"><g>' + yildiz[0] + '</g><g class="gkP">' + yildiz[1] + '</g></svg>' +
    '<div class="gkC"><i></i><svg viewBox="-20 -20 40 40"></svg></div>' +
    '<svg class="gkT" viewBox="0 0 ' + EN + " " + BOY + '" preserveAspectRatio="xMidYMax slice">' +
    '<path class="t1" d="' + arka + kapat + '"/><path class="c1" d="' + arka + '"/><path class="t2" d="' + orta + kapat + '"/><path class="c2" d="' + orta + '"/><path class="t3" d="' + on + kapat + '"/><path class="c3" d="' + on + '"/></svg>';
  document.body.insertBefore(g, document.body.firstChild);
  var cis = g.querySelector(".gkC"), cSvg = cis.querySelector("svg");

  // Gün doğumu / batımı (Türkiye saatiyle, ondalık saat): yaklaşık güneş denklemi
  function gunes(d) {
    var n = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5), B = 2 * Math.PI * (n - 81) / 364;
    var dek = .4093 * Math.sin(B), eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
    var w = Math.acos((Math.sin(-.0145) - Math.sin(.6807) * Math.sin(dek)) / (Math.cos(.6807) * Math.cos(dek))) * 12 / Math.PI;
    var ogle = 12 + (45 - 35) * 4 / 60 - eot / 60;
    return [ogle - w, ogle + w];
  }
  // Ayın evresi: 0 yeni ay, 0,5 dolunay (bilinen yeni ay: 6 Ocak 2000, 18.14 UTC)
  function evre(d) { var x = (d - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 / 29.530588853; return x - Math.floor(x); }
  function ayCiz(e) { // aydınlık kısım: bir yarım daire + bir yarım elips
    var R = 13, k = Math.cos(2 * Math.PI * e), buyuyen = e < .5, a = buyuyen ? 1 : 0, ters = (k > 0) === buyuyen ? 0 : 1;
    return '<circle r="' + R + '" class="ayK"/><path class="ayA" d="M0 ' + -R + "A" + R + " " + R + " 0 0 " + a + " 0 " + R + "A" + (Math.abs(k) * R).toFixed(2) + " " + R + " 0 0 " + ters + " 0 " + -R + 'Z"/>';
  }
  function ayar() {
    var q = /[?&]saat=(\d{1,2})/.exec(location.search), d = new Date(); if (q) d.setHours(+q[1], 0);
    var s = d.getHours() + d.getMinutes() / 60, w = gunes(d), dog = w[0], bat = w[1];
    var f = s < dog - .8 || s >= bat + 1 ? "gece" : s < dog + 1.2 ? "safak" : s < bat - 1 ? "gunduz" : "aksam";
    g.setAttribute("data-f", f);
    var gun = s >= dog - .3 && s <= bat + .2, o = gun ? (s - dog) / (bat - dog) : ((s - bat + 24) % 24) / (24 - (bat - dog));
    o = Math.max(0, Math.min(1, o));
    cis.className = "gkC " + (gun ? "gn" : "ay"); cSvg.innerHTML = gun ? '<circle r="11"/>' : ayCiz(evre(d));
    cis.style.transform = "translate(-50%,-50%) translate(" + ((o - .5) * Math.min(g.clientWidth * .84, 900)).toFixed(0) + "px," + (-20 * Math.sin(Math.PI * o)).toFixed(0) + "px)";
  }
  function boy() { // sahnenin tabanı kayan yazının ortasına denk gelir; başlık uzarsa (YENİ şeridi) sahne de uzar
    var k = document.getElementById("kayan"), t = k && !k.hidden ? k.getBoundingClientRect() : null;
    var y = t && t.height ? t.top + scrollY + t.height / 2 : ust.getBoundingClientRect().bottom + scrollY;
    g.style.height = Math.round(y + 34) + "px"; ayar();
  }
  boy(); if (window.ResizeObserver) new ResizeObserver(boy).observe(ust); addEventListener("resize", boy);
  setInterval(function () { if (!document.hidden) ayar(); }, 300000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) ayar(); });
  H.classList.add("gokVar");
})();
