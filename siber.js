// Siber Nabız (16 Aralık 2026): KVKK duyurularını (data/siber_kvkk.json) ve siber haberleri (data/siber_haber.json) gösterir.
// Veriden gelen her metin Ortak.esc ile yazılır; bağlantılar yalnızca https ise kullanılır.
(function () {
  "use strict";
  var esc = Ortak.esc, $ = function (id) { return document.getElementById(id); };
  var AY = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  function gunAd(s) { var p = String(s || "").slice(0, 10).split("-"); return p.length === 3 ? (+p[2]) + " " + AY[+p[1] - 1] + " " + p[0] : ""; }
  function adres(u) { return /^https:\/\//i.test(String(u || "")) ? esc(u) : "#"; }
  function ne(d) { // "3 saat önce", "dün", "12 Aralık"
    var t = Date.parse(d); if (!t) return "";
    var dk = Math.round((Date.now() - t) / 60000);
    if (dk < 60) return Math.max(1, dk) + " dk önce"; if (dk < 1440) return Math.round(dk / 60) + " saat önce"; if (dk < 2880) return "dün";
    var x = new Date(t); return x.getDate() + " " + AY[x.getMonth()];
  }
  function kart(k, i) {
    var kisi = k.kisi ? esc(k.kisi) + " kişi" : (k.kisiMetin ? esc(k.kisiMetin) : "açıklanmadı");
    var h = '<details class="dy"' + (i < 3 ? " open" : "") + "><summary><h3>" + esc(k.ad) + "</h3>";
    h += '<dl class="kunye"><div><dt>İhlal</dt><dd>' + esc(k.ihlal || "belirtilmemiş") + "</dd></div><div><dt>Tespit</dt><dd>" + esc(k.tespit || "belirtilmemiş") + '</dd></div><div class="vurgu"><dt>Etkilenen</dt><dd>' +
      kisi + (k.kisiNot ? "<small>" + esc(k.kisiNot) + "</small>" : "") + "</dd></div></dl><span class=\"ac\" aria-hidden=\"true\"></span></summary><div class=\"ic\">";
    if (k.nasil) h += '<p class="nasil">' + esc(k.nasil) + "</p>";
    if (k.veri && k.veri.length) h += '<div class="veri">' + k.veri.map(function (v) { return "<span>" + esc(v) + "</span>"; }).join("") + "</div>";
    return h + '<a class="kay" href="' + adres(k.url) + '" target="_blank" rel="noopener noreferrer">KVKK duyurusu ↗</a></div></details>';
  }
  // Kaynaklarından tek tek kontrol edilmiş haber (data/siber_dogru.json, elle yazılır): listenin başında durur, "bitis" gününden sonra kendiliğinden kalkar.
  function dogru(x) {
    return '<article class="dg"><span class="dgr">✓ Kaynaklardan doğrulandı</span><h3>' + esc(x.t) + "</h3><p>" + esc(x.ozet) + "</p><dl>" +
      (x.madde || []).map(function (m) { return "<div><dt>" + esc(m[0]) + "</dt><dd>" + esc(m[1]) + "</dd></div>"; }).join("") + '</dl><div class="dgk"><span>Kaynaklar:</span>' +
      (x.kaynak || []).map(function (k) { return '<a href="' + adres(k[1]) + '" target="_blank" rel="noopener noreferrer">' + esc(k[0]) + " ↗</a>"; }).join("") + "</div><small>Son kontrol: " + esc(gunAd(x.d)) + "</small></article>";
  }
  function ciz(DK, DH, DD) {
    var bugun = new Date().toISOString().slice(0, 10), D = ((DD && DD.kayit) || []).filter(function (x) { return String(x.bitis) >= bugun; }), gizli = [];
    D.forEach(function (x) { gizli = gizli.concat(x.gizle || []); });
    var K = (DK && DK.kvkk) || [], H = ((DH && DH.haber) || []).filter(function (x) { return gizli.indexOf(x.t) < 0; }), gunler = {}, sira = [];
    K.forEach(function (k) { if (!gunler[k.tarih]) { gunler[k.tarih] = []; sira.push(k.tarih); } gunler[k.tarih].push(k); });
    var ay = new Date().toISOString().slice(0, 7), buAy = K.filter(function (k) { return String(k.tarih).slice(0, 7) === ay; }).length;
    $("ozet").innerHTML = "<div><b>" + buAy + "</b><span>bu ay KVKK duyurusu</span></div><div><b>" + esc(sira[0] ? gunAd(sira[0]).replace(/ \d{4}$/, "") : "–") + "</b><span>son duyuru günü</span></div><div><b>" + (H.length + D.length) + "</b><span>siber haber</span></div>";
    $("nK").textContent = K.length || ""; $("nH").textContent = H.length + D.length || "";
    var h = "";
    sira.forEach(function (g) {
      var L = gunler[g], dolu = L.filter(function (k) { return k.nasil || k.ihlal; }), sade = L.filter(function (k) { return !(k.nasil || k.ihlal); });
      h += '<div class="gun">' + esc(gunAd(g)) + "<small>" + L.length + " duyuru</small></div>" + dolu.map(kart).join("");
      if (sade.length) h += '<div class="sade">' + sade.map(function (k) { return '<a href="' + adres(k.url) + '" target="_blank" rel="noopener noreferrer"><span>' + esc(k.ad) + "</span><em>↗</em></a>"; }).join("") + "</div>";
    });
    $("kvkk").innerHTML = h || '<div class="bosluk">Şu an listelenecek duyuru yok.</div>';
    $("haber").innerHTML = D.map(dogru).join("") + (H.length ? H.map(function (x) { return '<a class="hb" href="' + adres(x.u) + '" target="_blank" rel="noopener noreferrer"><b>' + esc(x.t) + "</b><small>" + esc(x.s) + (x.d ? " · " + esc(ne(x.d)) : "") + "</small></a>"; }).join("") : (D.length ? "" : '<div class="bosluk">Bugün siber güvenlik haberi yok.</div>'));
    var g = DH && DH.guncelleme ? new Date(DH.guncelleme) : null;
    $("dip").innerHTML = "Kaynak: <a href=\"https://www.kvkk.gov.tr/veri-ihlali-bildirimi\" target=\"_blank\" rel=\"noopener noreferrer\">KVKK veri ihlali bildirimleri</a> ve haber siteleri. Duyuru özetleri KVKK metnindeki bilgilerle sınırlıdır; haber başlıkları alıntıdır." +
      (DK && DK.guncelleme ? " KVKK listesi son kontrol: " + esc(gunAd(DK.guncelleme)) + "." : "") +
      (g && !isNaN(g) ? " Haberler: " + g.getDate() + " " + AY[g.getMonth()] + " " + String(g.getHours()).padStart(2, "0") + "." + String(g.getMinutes()).padStart(2, "0") + "." : "");
  }
  document.querySelector(".tabs").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-sek]"); if (!b) return;
    document.querySelectorAll(".tabs button").forEach(function (x) { var on = x === b; x.classList.toggle("active", on); x.setAttribute("aria-selected", on ? "true" : "false"); });
    $("kvkk").hidden = b.dataset.sek !== "kvkk"; $("haber").hidden = b.dataset.sek !== "haber";
    if (window.Rapor && Rapor.bolum) Rapor.bolum("siber-" + b.dataset.sek);
  });
  // Dosyalar ayrı güncellenir (KVKK: günlük görev, haberler: otomatik adım); biri gelmezse öteki yine gösterilir.
  function yukle() {
    var bos = function () { return null; };
    Promise.all([Ortak.json("data/siber_kvkk.json").catch(bos), Ortak.json("data/siber_haber.json").catch(bos), Ortak.json("data/siber_dogru.json").catch(bos)]).then(function (r) {
      if (!r[0] && !r[1]) return Ortak.hata("kvkk", { ne: "Siber Nabız", tekrar: yukle });
      ciz(r[0], r[1], r[2]);
    });
  }
  yukle();
})();
