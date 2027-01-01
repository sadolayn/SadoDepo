// "2027'de ne değişti?" (27 Aralık 2026). Bütün rakamlar y2027-veri.js'te; burada yalnızca çizim var.
// 2027 değeri null olan her şey "Henüz açıklanmadı" görünür. Dışarıdan veri çekilmez, cihazda bir şey saklanmaz.
(function () {
  "use strict";
  var Y = window.Y2027, esc = Ortak.esc, $ = function (id) { return document.getElementById(id); };
  var AY = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  var GUN = ["pazar", "pazartesi", "salı", "çarşamba", "perşembe", "cuma", "cumartesi"];
  var YOK = "Henüz açıklanmadı";
  function sayi(n, k) { return Number(n).toLocaleString("tr-TR", { minimumFractionDigits: k == null ? (n % 1 ? 2 : 0) : k, maximumFractionDigits: 2 }); }
  function tl(n) { return sayi(n) + " TL"; }
  function gun(t) { var p = t.split("-"); return (+p[2]) + " " + AY[+p[1] - 1] + " " + p[0]; }
  function artis(a, b) { return "%" + sayi(Math.round((b / a - 1) * 10000) / 100, 2); }

  // Mühür: resmî kaynağa giden bağlantı. Kaynak yoksa boş mühür yeri.
  function muhur(k, yil) {
    if (!k) return '<span class="muhur bos"><b>Mühür yeri boş</b><span>' + YOK.toLocaleLowerCase("tr") + "</span></span>";
    return '<a class="muhur" href="' + Ortak.url(k.u) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(k.ad + ", kaynağı aç") + '"><b>' + esc(k.kurum || "Resmî Gazete") + "</b><span>" +
      (k.not ? esc(k.not) : esc(gun(k.t)) + "</span><span>" + (k.kurum ? "Karar " : "Sayı ") + esc(k.s).replace("|", "</span><span>")) + "</span>" + (yil ? "<em>" + yil + "</em>" : "") + "</a>";
  }
  function bag(k, yazi) { return '<a class="kay" href="' + Ortak.url(k.u) + '" target="_blank" rel="noopener noreferrer">' + esc(yazi || k.ad) + " ↗</a>"; }
  function bas(ik, ad, tamam) { return '<div class="kb"><h2><span aria-hidden="true">' + ik + "</span>" + ad + '</h2><span class="dr ' + (tamam ? "ok" : "bek") + '">' + (tamam ? "Kesin" : "Bekliyor") + "</span></div>"; }
  function secenek(L, s) { return L.map(function (x, i) { return '<option value="' + i + '"' + (i === s ? " selected" : "") + ">" + esc(x) + "</option>"; }).join(""); }

  // ---------- Asgari ücret ----------
  (function () {
    var a = Y.asgari, x = a.y26, y = a.y27, en = y.brut;
    function cubuk(ad, e, n) {
      return '<div class="cb"><h3>' + ad + "</h3>" +
        '<div class="cs e"><small>2026</small><i style="--o:' + (e / en).toFixed(4) + '"></i><span>' + tl(e) + "</span></div>" +
        '<div class="cs n"><small>2027</small><i style="--o:' + (n / en).toFixed(4) + '"></i><span>' + tl(n) + "</span></div></div>";
    }
    $("asgari").innerHTML = bas("💼", "Asgari ücret", true) +
      '<div class="dev"><small>Net, aylık</small><strong>' + sayi(y.net) + ' <u>TL</u></strong>' +
      '<div class="alt2"><p class="not">2026’da ' + tl(x.net) + ' idi, <b>' + artis(x.brut, y.brut) + "</b> arttı</p>" + muhur(a.k27) + "</div></div>" +
      cubuk("Net", x.net, y.net) + cubuk("Brüt", x.brut, y.brut) +
      '<p class="not">Kararda günlük brüt tutar yazıyor: ' + tl(y.gun) + ". Aylık brüt 30 günle, net ise yüzde 15 işçi kesintisi düşülerek hesaplandı. " + bag(a.k26, "2026 kararı") + "</p>" +
      '<a class="git" href="hesap.html#maas">Kendi maaşını 2026 ve 2027 için hesapla <span aria-hidden="true">›</span></a>';
  })();

  // ---------- Gelir vergisi: merdiven ----------
  (function () {
    var g = Y.gelir, tur = "ucret", yil = g.y27 ? 27 : 26, kutu = $("gelir");
    function kisa(n) { return n >= 1e6 ? sayi(n / 1e6, 0) + " milyon" : sayi(n / 1000) + " bin"; }
    function ciz() {
      var v = yil === 27 ? g.y27 : g.y26, L = (v || g.y26)[tur], bos = !v;
      var basamak = L.map(function (d, i) {
        var alt = i ? L[i - 1][0] : 0;
        return '<li style="--b:' + (i + 1) + '"><b>' + (bos ? "?" : "%" + d[1]) + "</b><span>" + (bos ? "" : d[0] == null ? esc(kisa(alt)) + "<br>üstü" : esc(kisa(d[0])) + "<br>TL’ye kadar") + "</span></li>";
      }).join("");
      kutu.innerHTML = bas("🪜", "Gelir vergisi dilimleri", !!g.y27) +
        '<div class="sg2"><div class="sec" role="group" aria-label="Yıl"><button type="button" data-y="26" aria-pressed="' + (yil === 26) + '">2026</button><button type="button" data-y="27" aria-pressed="' + (yil === 27) + '">2027</button></div>' +
        '<div class="sec" role="group" aria-label="Gelir türü"><button type="button" data-t="ucret" aria-pressed="' + (tur === "ucret") + '">Maaş</button><button type="button" data-t="diger" aria-pressed="' + (tur === "diger") + '">Diğer gelir</button></div></div>' +
        '<div class="merK' + (bos ? " bos" : "") + '"><ol class="mer">' + basamak + "</ol>" + (bos ? '<p class="bant">' + YOK + "</p>" : "") + "</div>" +
        '<div class="alt2"><p class="not">' + (bos ? "2027 dilimleri Resmî Gazete’de çıkınca basamaklar dolacak." : "Yıl içindeki toplam matrahın büyüdükçe yalnızca üst basamağa taşan kısım daha yüksek oranla vergilenir." + (yil === 26 && !g.y27 ? " <b>2027 dilimleri henüz açıklanmadı.</b>" : "")) + "</p>" + muhur(yil === 27 ? g.k27 : g.k26, yil === 26 ? "2026" : "") + "</div>";
    }
    kutu.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.y) yil = +b.dataset.y; if (b.dataset.t) tur = b.dataset.t;
      ciz(); var y = kutu.querySelector(b.dataset.y ? '[data-y="' + yil + '"]' : '[data-t="' + tur + '"]'); if (y) y.focus({ preventScroll: true });
    });
    ciz();
  })();

  // ---------- MTV ----------
  (function () {
    var m = Y.mtv, kutu = $("mtv"), D = { tur: 0, tescil: 0, motor: 1, deger: 0, yas: 0 };
    var TUR = ["Otomobil (benzin, dizel, hibrit)", "Elektrikli otomobil", "Motosiklet"];
    var TESCIL = ["2018 ve sonrası", "2017 ve öncesi"];
    var YAS = ["1-3 yaş", "4-6 yaş", "7-11 yaş", "12-15 yaş", "16 ve üstü"];
    var CC = ["1300 cm³ ve altı", "1301-1600 cm³", "1601-1800 cm³", "1801-2000 cm³", "2001-2500 cm³", "2501-3000 cm³", "3001-3500 cm³", "3501-4000 cm³", "4001 cm³ ve üstü"];
    var KW = ["70 kW ve altı", "70-85 kW", "85-105 kW", "105-120 kW", "120-150 kW", "150-180 kW", "180-210 kW", "210-240 kW", "240 kW üstü"];
    var MC = ["100-250 cm³", "251-650 cm³", "651-1200 cm³", "1201 cm³ ve üstü"];
    function deger(T, i) { return T.yeni[i].map(function (r, k) { return r[0] != null ? tl(r[0]) + "’ye kadar" : tl(T.yeni[i][k - 1][0]) + " üstü"; }); }
    // Yıllık vergi; elektriklide aynı satırın %25'i, kuruş atılır
    function hesap(T) {
      if (!T) return null;
      var n = D.tur === 2 ? T.moto[D.motor][D.yas] : D.tescil ? T.eski[D.motor][D.yas] : T.yeni[D.motor][Math.min(D.deger, T.yeni[D.motor].length - 1)][1][D.yas];
      return D.tur === 1 ? Math.floor(n * 0.25) : n;
    }
    function alan(ad, id, L, s) { return "<label>" + ad + '<select data-a="' + id + '">' + secenek(L, s) + "</select></label>"; }
    function ciz() {
      var T = m.y27 || m.y26, oto = D.tur !== 2, L = D.tur === 1 ? KW : oto ? CC : MC;
      D.motor = Math.min(D.motor, L.length - 1);
      if (oto && !D.tescil) D.deger = Math.min(D.deger, T.yeni[D.motor].length - 1);
      var e = hesap(m.y26), n = hesap(m.y27);
      kutu.innerHTML = bas("🚗", "Motorlu taşıtlar vergisi", !!m.y27) +
        '<div class="form">' + alan("Araç", "tur", TUR, D.tur) + (oto ? alan("İlk tescil", "tescil", TESCIL, D.tescil) : "") + alan(D.tur === 1 ? "Motor gücü" : "Motor hacmi", "motor", L, D.motor) +
        (oto && !D.tescil ? alan("Taşıt değeri (ruhsattaki, vergisiz)", "deger", deger(T, D.motor), D.deger) : "") + "</div>" +
        '<div class="yas" role="group" aria-label="Taşıtın yaşı">' + YAS.map(function (y, i) { return '<button type="button" data-yas="' + i + '" aria-pressed="' + (i === D.yas) + '">' + y + "</button>"; }).join("") + "</div>" +
        '<div class="gec" aria-live="polite"><div class="es"><small>2026, yıllık</small><b>' + tl(e) + "</b><span>iki taksit, " + tl(e / 2) + '</span></div><div class="ok" aria-hidden="true"></div>' +
        (n == null ? '<div class="yn yok"><small>2027, yıllık</small><b>' + YOK + "</b><span>Çıkınca burada göreceksin</span></div>"
          : '<div class="yn"><small>2027, yıllık</small><b>' + tl(n) + "</b><span>iki taksit, " + tl(n / 2) + " · " + artis(e, n) + "</span></div>") + "</div>" +
        '<div class="alt2"><p class="not">Taksitler ocak ve temmuzda ödenir. ' + (D.tur === 1 ? "Yalnızca elektrik motoru olan otomobil, motor gücüne denk gelen satırın yüzde 25’ini öder. " + bag(m.kElektrik) : "Minibüs, kamyonet ve kamyonların tarifesi ayrıdır, mühürdeki metinde var.") + "</p>" + muhur(m.k27 || m.k26, m.y27 ? "" : "2026") + "</div>";
    }
    kutu.addEventListener("change", function (e) {
      var a = e.target.dataset.a; if (!a) return; D[a] = +e.target.value;
      if (a === "tur") { D.motor = 1; D.deger = 0; }
      ciz(); var s = kutu.querySelector('[data-a="' + a + '"]'); if (s) s.focus({ preventScroll: true });
    });
    kutu.addEventListener("click", function (e) {
      var b = e.target.closest("[data-yas]"); if (!b) return; D.yas = +b.dataset.yas; ciz();
      kutu.querySelector('[data-yas="' + D.yas + '"]').focus({ preventScroll: true });
    });
    ciz();
  })();

  // ---------- Harçlar ----------
  (function () {
    var kutu = $("harc"), s = 0;
    var hepsi = Y.harc.every(function (h) { return h.y27; });
    function ciz() {
      var h = Y.harc[s];
      kutu.innerHTML = bas("🛂", "Harçlar", hepsi) +
        '<div class="sec uc" role="group" aria-label="Harç türü">' + Y.harc.map(function (x, i) { return '<button type="button" data-h="' + i + '" aria-pressed="' + (i === s) + '">' + esc(x.ad) + "</button>"; }).join("") + "</div>" +
        '<table><thead><tr><th scope="col">' + esc(h.ad) + '</th><th scope="col">2026</th><th scope="col">2027</th></tr></thead><tbody>' +
        h.satir.map(function (r, i) {
          return '<tr><th scope="row">' + esc(r) + "</th><td>" + tl(h.y26[i]) + "</td>" + (h.y27 ? '<td class="n">' + tl(h.y27[i]) + "</td>" : i ? "" : '<td class="yk" rowspan="' + h.satir.length + '"><span>' + YOK + "</span></td>") + "</tr>";
        }).join("") + "</tbody></table>" +
        '<div class="alt2"><p class="not">' + esc(h.not) + "</p>" + muhur(h.k27 || h.k26, h.k27 ? "" : "2026") + "</div>";
    }
    kutu.addEventListener("click", function (e) { var b = e.target.closest("[data-h]"); if (!b) return; s = +b.dataset.h; ciz(); kutu.querySelector('[data-h="' + s + '"]').focus({ preventScroll: true }); });
    ciz();
  })();

  // ---------- Diğer değişiklikler ----------
  function tablo(k, e, y) {
    return '<table class="vade"><thead><tr><th scope="col">' + esc(k.baslik) + '</th><th scope="col">' + e + '</th><th scope="col">' + y + "</th></tr></thead><tbody>" + k.tablo.map(function (r) {
      return '<tr><th scope="row">' + esc(r[0]) + "</th><td>" + esc(r[1]) + '</td><td class="' + (r[1] === r[2] ? "" : "n") + '">' + esc(r[2]) + "</td></tr>";
    }).join("") + "</tbody></table>";
  }
  $("kalem").innerHTML = Y.kalem.slice().sort(function (a, b) { return (a.y27 ? 0 : 1) - (b.y27 ? 0 : 1); }).map(function (k) {
    var b = k.birim ? " <u>" + esc(k.birim) + "</u>" : "";
    return '<article class="kart kc" id="' + k.id + '" data-g="' + k.g + '" data-d="' + (k.y27 ? "ok" : "bek") + '"><div class="kb"><h3><span aria-hidden="true">' + k.ik + "</span>" + esc(k.ad) + "</h3></div>" +
      (k.tablo ? tablo(k, "2026", "2027") : '<div class="gec' + (k.y26 ? "" : " tek") + '">' + (k.y26 ? '<div class="es"><small>2026</small><b>' + esc(k.y26) + b + "</b>" + (k.y26not ? "<span>" + esc(k.y26not) + "</span>" : "") + '</div><div class="ok" aria-hidden="true"></div>' : "") +
      (k.y27 ? '<div class="yn"><small>2027</small><b>' + esc(k.y27) + b + "</b>" + (k.y27not ? "<span>" + esc(k.y27not) + "</span>" : "") + "</div>" : '<div class="yn yok"><small>2027</small><b>' + YOK + "</b></div>") + "</div>") +
      '<div class="alt2"><p class="not">' + esc(k.ac) + (k.kural ? " " + bag(k.kural, "Yeni yöntemin tebliği") : "") + (k.k26 ? " " + bag(k.k26, "2026 kaynağı") : "") + (k.ek || []).map(function (e) { return " " + bag(e[0], e[1]); }).join("") + "</p>" + muhur(k.k27) + "</div></article>";
  }).join("");

  // ---------- Yıl bitmeden değişenler ----------
  function git(g) { return g ? '<a class="git" href="' + esc(g[0]) + '">' + esc(g[1]) + ' <span aria-hidden="true">›</span></a>' : ""; }
  $("erken").innerHTML = Y.erken.map(function (k) {
    return '<article class="kart kc" id="' + k.id + '" data-g="' + k.g + '" data-d="ok"><div class="kb"><h3><span aria-hidden="true">' + k.ik + "</span>" + esc(k.ad) + "</h3></div>" +
      (k.tablo ? tablo(k, "Önce", "Şimdi") :
      '<div class="gec' + (k.once ? "" : " tek") + '">' + (k.once ? '<div class="es"><small>Önce</small><b>' + esc(k.once) + "</b>" + (k.onceNot ? "<span>" + esc(k.onceNot) + "</span>" : "") + '</div><div class="ok" aria-hidden="true"></div>' : "") +
      '<div class="yn"><small>Şimdi</small><b>' + esc(k.simdi) + "</b>" + (k.simdiNot ? "<span>" + esc(k.simdiNot) + "</span>" : "") + "</div></div>") +
      '<div class="alt2"><p class="not">' + esc(k.ac) + (k.kOnce ? " " + bag(k.kOnce, "Önceki karar") : "") + "</p>" + muhur(k.k) + "</div>" + git(k.git) + "</article>";
  }).join("");

  // ---------- Mevduat stopajı ----------
  (function () {
    var s = Y.stopaj, kutu = $("stopaj"), VADE = ["6 aya kadar", "1 yıla kadar", "1 yıldan uzun"];
    function ciz(oran, yeni, k) {
      kutu.innerHTML = '<div class="kb"><h3><span aria-hidden="true">🧾</span>Mevduat stopajı</h3><span class="dr ' + (yeni ? "ok" : "ayni") + '">' + (yeni ? "Değişti" : "Şimdilik aynı") + "</span></div>" +
        '<div class="uclu">' + oran.map(function (o, i) { return "<div><small>" + VADE[i] + "</small><b>%" + String(o).replace(".", ",") + "</b></div>"; }).join("") + "</div>" +
        '<div class="alt2"><p class="not">Vadeli hesabın faizinden kesilen vergi, TL hesapta vadeye göre. ' + (yeni ? "Yeni karar çıktı, oranlar güncellendi." : "2027 için yeni bir oran açıklanmadı. " + (s.not ? esc(s.not) + " " + bag(s.kNot, "O karar") : "Karar çıkarsa bu kart da değişir.")) + "</p>" + (k ? muhur(k) : "") + "</div>" + git(["banka.html#mev", "Mevduatının net getirisini hesapla"]);
    }
    ciz(s.oran, s.yeni, s.k);
    // Hesaplamalar sayfasındaki oran değişmişse onu göster: yalnızca aynı sitedeki dosyadan sayı okunur, kod çalıştırılmaz
    function kontrol() {
      if (!window.fetch) return;
      fetch("hesapp.js").then(function (r) { return r.ok ? r.text() : ""; }).then(function (t) {
        var m = /const STOPAJ = \[\[6, (\d{1,2}(?:\.\d{1,2})?),[^\]]*\], \[12, (\d{1,2}(?:\.\d{1,2})?),[^\]]*\], \[Infinity, (\d{1,2}(?:\.\d{1,2})?),/.exec(t);
        if (!m) return;
        var o = [+m[1], +m[2], +m[3]];
        if (o.join() !== s.oran.join() && o.every(function (x) { return x >= 0 && x <= 50; })) { ciz(o, true, null); }
      }).catch(function () {});
    }
    if ("IntersectionObserver" in window) { var g = new IntersectionObserver(function (L) { if (L.some(function (x) { return x.isIntersecting; })) { g.disconnect(); kontrol(); } }, { rootMargin: "600px 0px" }); g.observe(kutu); }
    else kontrol();
  })();

  // ---------- Sırada ne var? ----------
  (function () {
    var b = new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10); // İstanbul günü
    $("sirada").innerHTML = '<div class="kb"><h2><span aria-hidden="true">🗓️</span>Sırada ne var?</h2></div><ol class="yol">' + Y.sirada.map(function (x) {
      var p = x.t.split("-"), d = new Date(+p[0], +p[1] - 1, +p[2]), gec = x.t < b;
      return "<li" + (gec ? ' class="gec2"' : x.t === b ? ' class="bugun"' : "") + "><time datetime=\"" + x.t + '"><b>' + (+p[2]) + "</b>" + AY[+p[1] - 1] + "</time><div><h3>" + esc(x.ad) + "</h3><small>" + (x.t === b ? "bugün" : GUN[d.getDay()]) + (x.olasi ? ", geçen yılın gününe göre" : "") + "</small><p>" + esc(x.ac) + "</p></div></li>";
    }).join("") + '</ol><a class="git" href="gazete.html">Günün Resmî Gazete özetine bak <span aria-hidden="true">›</span></a>';
    // Kapaktaki kısa liste yalnızca bilgisayarda görünür (y2027.css)
    var yakin = Y.sirada.filter(function (x) { return x.t >= b; }).slice(0, 3);
    if (yakin.length) $("kapS").innerHTML = "<h2>Yaklaşan tarihler</h2>" + yakin.map(function (x) {
      return '<a href="#sirada"><b>' + (x.t === b ? "Bugün" : (+x.t.slice(8)) + " " + AY[+x.t.slice(5, 7) - 1]) + "</b><span>" + esc(x.ad) + "</span></a>";
    }).join("");
    else $("kapS").hidden = true;
    $("neden").innerHTML = '<div class="kb"><h2><span aria-hidden="true">🤔</span>Neden tahmin yazmıyoruz?</h2></div>' +
      '<p class="oku">Vergi ve harçlar kural olarak <b>yeniden değerleme oranı</b> kadar artar. Ama Cumhurbaşkanı bu oranı değiştirebilir. 2026 tutarlarında değiştirdi:</p>' +
      '<div class="ikioran"><div><small>İlan edilen oran</small><b class="cz">' + esc(Y.ornek.oran) + '</b></div><div class="ok" aria-hidden="true"></div><div><small>MTV ve harçlara uygulanan</small><b>' + esc(Y.ornek.uygulanan) + "</b></div></div>" +
      '<p class="oku">2027’de ise MTV ve harçlara ilan edilen yüzde 27,83 aynen uygulandı. Hangisinin olacağı resmî metin çıkmadan bilinmediği için tahmin yazmıyoruz.</p>' + '<div class="ma">' + muhur(Y.ornek.k) + "</div>";
  })();

  // ---------- Özet, noktalar, süzgeç ----------
  var O = [["asgari", "Asgari ücret", 1], ["gelir", "Gelir vergisi dilimleri", !!Y.gelir.y27], ["mtv", "Motorlu taşıtlar vergisi", !!Y.mtv.y27], ["harc", "Harçlar", Y.harc.every(function (h) { return h.y27; })]]
    .concat(Y.kalem.map(function (k) { return [k.id, k.ad, !!k.y27]; }), Y.erken.map(function (k) { return [k.id, k.ad, true]; })).sort(function (a, b) { return (a[2] ? 0 : 1) - (b[2] ? 0 : 1); });
  var kes = O.filter(function (x) { return x[2]; }).length;
  $("nKesin").textContent = kes; $("nBek").textContent = O.length - kes;
  if (O.length === kes) document.querySelector(".kapB").innerHTML = "<b>" + kes + "</b> değişikliğin hepsi kesin.";
  $("nokta").innerHTML = O.map(function (x) { return '<a href="#' + x[0] + '" class="' + (x[2] ? "ok" : "bek") + '" title="' + esc(x[1]) + '" aria-label="' + esc(x[1] + (x[2] ? ", kesin" : ", bekliyor")) + '"></a>'; }).join("");
  ["gelir", "mtv", "harc", "asgari"].forEach(function (id) { $(id).dataset.d = O.filter(function (x) { return x[0] === id; })[0][2] ? "ok" : "bek"; });

  var SUZ = [["", "Hepsi"], ["maas", "Maaş ve aile"], ["vergi", "Vergi ve harç"], ["arac", "Araç"], ["banka", "Banka"], ["gunluk", "Günlük hayat"], ["bek", "Bekleyenler"]];
  $("suz").innerHTML = SUZ.map(function (s, i) { return '<button type="button" data-s="' + s[0] + '" aria-pressed="' + (!i) + '">' + s[1] + "</button>"; }).join("");
  function suz(s) {
    var n = 0;
    document.querySelectorAll("#suz button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.s === s ? "true" : "false"); });
    document.querySelectorAll("main .kart[data-g]").forEach(function (k) {
      var ac = !s || (s === "bek" ? k.dataset.d === "bek" : (" " + k.dataset.g + " ").indexOf(" " + s + " ") >= 0);
      k.hidden = !ac; if (ac) n++;
    });
    [["digB", "kalem"], ["erkenB", "erken"], ["ayniB", "ayni"]].forEach(function (b) { $(b[0]).hidden = $(b[1]).hidden = !$(b[1]).querySelector(".kart:not([hidden])"); });
    $("digB").textContent = s === "bek" ? "Öteki bekleyenler" : "Öteki değişiklikler"; $("bosS").hidden = !!n;
  }
  $("suz").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { suz(b.dataset.s); if (window.Rapor && Rapor.bolum) Rapor.bolum("2027-" + (b.dataset.s || "hepsi")); } });
  // Süzgeç açıkken bir noktaya dokunulursa gizli karta gidebilsin
  $("nokta").addEventListener("click", function (e) { if (e.target.closest("a")) suz(""); });

  $("dip").innerHTML = "Resmî Gazete’nin " + esc(gun(Y.kontrol)) + " sayısına kadar bakıldı. Kişisel derlemedir, işlem yapmadan önce mühürdeki metne bak.";

  // Mühürler ekrana gelince bir kez basılır
  if ("IntersectionObserver" in window && !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) {
    var G = new IntersectionObserver(function (L) { L.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("geldi"); G.unobserve(x.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
    document.documentElement.classList.add("canli");
    document.querySelectorAll("main .kart").forEach(function (k) { G.observe(k); });
  }
  if (location.hash.length > 1) { var h = document.getElementById(location.hash.slice(1)); if (h) h.scrollIntoView(); }
})();
