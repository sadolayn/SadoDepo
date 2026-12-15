// COP31 şeridi (10 Kasım 2026): 19 Kasım sonuna kadar Gündem'in en üstünde; bugünün sıradaki oturumunu gösterir, dokununca cop31.html
(function () {
  var b = document.getElementById("copBant"); if (!b || Date.now() > Date.parse("2026-11-19T23:59:59+03:00")) return;
  b.hidden = false;
  b.addEventListener("click", function () { window.Rapor && Rapor.bolum("cop31-serit"); });
  var bugun = new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10), AY = ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
  var esc = Ortak.esc; // ortak.js
  (window.Ortak ? Ortak.json("isbank/cop31.json") : fetch("isbank/cop31.json").then(function (r) { return r.json(); })).then(function (j) {
    var O = (j.oturumlar || []).filter(function (o) { return Date.parse(o.g + "T" + o.s + ":00+03:00") > Date.now(); });
    var bg = O.filter(function (o) { return o.g === bugun; }), o = O[0];
    if (!o) { b.hidden = true; return; }
    var ad = o.baslik || (o.kisiler[0] && o.kisiler[0].ad) || "", d = new Date(o.g + "T12:00:00+03:00");
    document.getElementById("copBantA").innerHTML = (bg.length ? "Bugün kalan <b>" + bg.length + " oturum</b> · " : d.getUTCDate() + " " + AY[d.getUTCMonth()] + " · ") + "sıradaki " + o.b.replace(":", ".") + " " + esc(ad);
  }).catch(function () {});
})();
