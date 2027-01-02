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

  // "186.000 TL" ile "237.000 TL" gibi aynı birimli iki tutardan artışı bulur; biçim farklıysa boş döner
  function coz(s) { var m = /^%?([\d.]+(?:,\d+)?)( .+)?$/.exec(s || ""); return m && s.charAt(0) !== "%" ? [parseFloat(m[1].replace(/\./g, "").replace(",", ".")), (m[2] || "").trim()] : null; }
  function fark(a, b) {
    var x = coz(a), y = coz(b); if (!x || !y || x[1] !== y[1] || !x[0]) return "";
    var o = Math.round((y[0] / x[0] - 1) * 1000) / 10; if (!o) return "";
    return '<em class="fark' + (o < 0 ? " in" : "") + '">%' + sayi(Math.abs(o), 0) + (o < 0 ? " indi" : " arttı") + "</em>";
  }
  var BUGUN = new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10); // İstanbul günü
  function yeniMi(k) { return k.yeni && (new Date(BUGUN) - new Date(k.yeni)) / 864e5 < 7 ? ' <span class="yn2">Yeni</span>' : ""; }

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

  // ---------- Trafik cezaları: hız göstergesi ----------
  // Kadran gerçek hızı gösterir: önce yoldaki sınır seçilir, sonra gidilen hız. Aşım ve ceza ikisinden çıkar.
  (function () {
    var c = Y.ceza, kutu = $("ceza"), yer = "ici", sin = 50, hiz = 70, EN = 220, AC = 120;
    function satir(a) { return c[yer].filter(function (r) { return a >= r[0] && (r[1] == null || a <= r[1]); })[0]; }
    function aci(k) { return -AC + 2 * AC * Math.min(k, EN) / EN; }
    function nokta(k, r) { var a = aci(k) * Math.PI / 180; return (110 + r * Math.sin(a)).toFixed(1) + " " + (110 - r * Math.cos(a)).toFixed(1); }
    function yay(a, b, s) { a = Math.max(0, a); b = Math.min(EN, b); return b <= a ? "" : '<path class="' + s + '" d="M' + nokta(a, 96) + " A96 96 0 " + (aci(b) - aci(a) > 180 ? 1 : 0) + " 1 " + nokta(b, 96) + '"/>'; }
    function esik(gun) { var r = c[yer].filter(function (x) { return !gun || x[4]; })[0]; return sin + r[0]; }
    function gosterge() {
      var g = '<svg viewBox="0 0 220 172" aria-hidden="true">' + yay(0, sin, "d0") + yay(sin, esik(), "dt");
      c[yer].forEach(function (r) { g += yay(sin + r[0], r[1] == null ? EN : sin + r[1] + .4, "d" + (r[4] ? 3 : r[3] > 8000 ? 2 : 1)); });
      for (var k = 0; k <= EN; k += 10) g += '<path class="c" d="M' + nokta(k, 86) + " L" + nokta(k, k % 20 ? 82 : 79) + '"/>' + (k % 20 ? "" : '<text class="r" x="' + nokta(k, 67).split(" ")[0] + '" y="' + (+nokta(k, 67).split(" ")[1] + 3).toFixed(1) + '">' + k + "</text>");
      return g + '<path class="sn" d="M' + nokta(sin, 88) + " L" + nokta(sin, 107) + '"/><g class="ibre"><path d="M106.5 110 L110 46 L113.5 110 Z"/></g><circle cx="110" cy="110" r="7"/><text class="hz" x="110" y="150"></text><text class="kb2" x="110" y="164">km/s</text></svg>';
    }
    function yaz() {
      var a = hiz - sin, r = satir(a), s = kutu.querySelector("input"), sonuc, ustu = "Sınırı <b>" + a + " km/s</b> aştın";
      kutu.querySelector(".ibre").style.transform = "rotate(" + aci(hiz) + "deg)";
      kutu.querySelector(".hz").textContent = hiz;
      kutu.querySelector(".hizO").innerHTML = "<b>" + sin + "</b> sınırında <b>" + hiz + "</b> ile gidersen";
      if (!r) sonuc = '<div class="yokC"><b>Ceza yok</b><span>' + (a <= 0 ? "Sınırın içindesin." : ustu + " ama ceza " + esik() + " km/s hızda başlıyor.") + "</span></div>";
      else sonuc = '<p class="asim">' + ustu + "</p>" + '<div class="gec"><div class="es"><small>2026</small><b>' + tl(r[2]) + '</b></div><div class="ok" aria-hidden="true"></div><div class="yn"><small>2027</small><b>' + tl(r[3]) + "</b></div></div>" + '<p class="ehl' + (r[4] ? " var" : "") + '">' + (r[4] ? "Ehliyet " + r[4] + " gün geri alınır" : "Ehliyet geri alınmaz") + "</p>";
      kutu.querySelector(".hizS").innerHTML = sonuc;
      s.setAttribute("aria-valuetext", hiz + " km/s, " + (r ? "sınırı " + a + " aşıyor, 2027 cezası " + tl(r[3]) : "ceza yok"));
    }
    function kur() {
      kutu.querySelectorAll("[data-yer]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.yer === yer); });
      kutu.querySelector(".lev").innerHTML = c.sinir[yer].map(function (x) { return '<button type="button" data-sin="' + x[0] + '" aria-pressed="' + (x[0] === sin) + '" aria-label="' + x[0] + " km/s, " + esc(x[1]) + '"><b>' + x[0] + "</b><span>" + esc(x[1]) + "</span></button>"; }).join("");
      kutu.querySelector(".gos").innerHTML = gosterge();
      var s = kutu.querySelector("input"), o = function (k) { return ((Math.min(k, EN) - 20) / (EN - 20) * 100).toFixed(1) + "%"; };
      s.style.setProperty("--a", o(esik())); s.style.setProperty("--b", o(esik(1)));
      kutu.querySelector(".esik").innerHTML = "Bu yolda ceza <b>" + esik() + "</b> km/s hızda başlar, <b>" + esik(1) + "</b> km/s hızda ehliyet de gider.";
      yaz();
    }
    kutu.innerHTML = bas("🚦", "Trafik cezaları", true) +
      '<div class="ikiK"><div class="hiz kad"><div class="sec" role="group" aria-label="Yol"><button type="button" data-yer="ici">Şehir içi</button><button type="button" data-yer="disi">Şehir dışı</button></div>' +
      '<div class="adim"><span id="levB">Yoldaki hız sınırı</span><div class="lev" role="group" aria-labelledby="levB"></div></div>' +
      '<div class="gos"></div>' +
      '<label class="kay2"><span>Senin hızın</span><input type="range" min="20" max="' + EN + '" value="' + hiz + '"></label></div>' +
      '<div class="hiz son"><div class="sonuc"><p class="hizO"></p><div class="hizS" aria-live="polite"></div></div><p class="not esik"></p></div>' +
      '<div class="dig"><table><thead><tr><th scope="col">Öteki cezalar</th><th scope="col">2026</th><th scope="col">2027</th></tr></thead><tbody>' + c.satir.map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + "</th><td>" + tl(r[1]) + '</td><td class="n">' + tl(r[2]) + "</td></tr>"; }).join("") + "</tbody></table>" +
      '<div class="alt2"><p class="not">Hız sınırları otomobil için; kamyonet, minibüs ve motosiklette şehir dışında daha düşük. Levha varsa levhadaki sınır geçerli. Otoyolda genel sınır 120, bazı otoyollarda 130 ya da 140. ' + bag(c.kSinir, "Hız sınırları") + " Bir ay içinde ödenen ceza yüzde 25 indirimli. Kırmızı ışık, telefon, kask ve alkolde ceza tekrarlandıkça büyür. " + bag(c.k26, "2026 kaynağı") + "</p>" + muhur(c.k27) + "</div></div></div>";
    kutu.addEventListener("input", function (e) { if (e.target.type === "range") { hiz = +e.target.value; yaz(); } });
    kutu.addEventListener("click", function (e) {
      var b = e.target.closest("[data-yer]"), l = e.target.closest("[data-sin]");
      if (b && b.dataset.yer !== yer) { yer = b.dataset.yer; sin = yer === "ici" ? 50 : 90; kur(); }
      if (l) { sin = +l.dataset.sin; kur(); kutu.querySelector('[data-sin="' + sin + '"]').focus({ preventScroll: true }); }
    });
    kur();
  })();

  // ---------- Diğer değişiklikler ----------
  // [konu, simge, başlık, önce görünecek kartlar]
  var GRUP = [["maas", "💼", "Maaş ve aile", ""], ["banka", "🏦", "Banka ve kredi", "eft kart mevduat"], ["arac", "🚗", "Araç ve yol", "trafik plaka moped"], ["vergi", "🧾", "Vergi ve harç", "emlak kagit miras"], ["saglik", "🩺", "Sağlık", ""], ["gunluk", "🛒", "Günlük hayat", "poset tapu telefon"]];
  // Telefonda uzun başlıklar üç kartla açılır, gerisi düğmeyle gelir (y2027.css). Süzgeçte ve aramada hepsi görünür.
  function dahaD(n) { return n > 4 ? '<button type="button" class="daha">' + (n - 3) + ' değişiklik daha <span aria-hidden="true">⌄</span></button>' : ""; }
  function tablo(k, e, y) {
    return '<table class="vade"><thead><tr><th scope="col">' + esc(k.baslik) + '</th><th scope="col">' + esc(k.sut ? k.sut[0] : e) + '</th><th scope="col">' + esc(k.sut ? k.sut[1] : y) + "</th></tr></thead><tbody>" + k.tablo.map(function (r) {
      return '<tr><th scope="row">' + esc(r[0]) + "</th><td>" + esc(r[1]) + '</td><td class="' + (r[1] === r[2] ? "" : "n") + '">' + esc(r[2]) + "</td></tr>";
    }).join("") + "</tbody></table>";
  }
  function kalem(k) {
    var b = k.birim ? " <u>" + esc(k.birim) + "</u>" : "";
    return '<article class="kart kc" id="' + k.id + '" data-g="' + k.g + '" data-d="' + (k.y27 ? "ok" : "bek") + '" data-ara="' + esc(k.ara || "") + '"><div class="kb"><h3><span aria-hidden="true">' + k.ik + "</span><span>" + esc(k.ad) + yeniMi(k) + "</span></h3></div>" +
      (k.tablo ? tablo(k, "2026", "2027") : '<div class="gec' + (k.y26 ? "" : " tek") + '">' + (k.y26 ? '<div class="es"><small>2026</small><b>' + esc(k.y26) + b + "</b>" + (k.y26not ? "<span>" + esc(k.y26not) + "</span>" : "") + '</div><div class="ok" aria-hidden="true"></div>' : "") +
      (k.y27 ? '<div class="yn"><small>2027</small><b>' + esc(k.y27) + b + "</b>" + fark(k.y26, k.y27) + (k.y27not ? "<span>" + esc(k.y27not) + "</span>" : "") + "</div>" : '<div class="yn yok"><small>2027</small><b>' + YOK + "</b></div>") + "</div>") +
      '<div class="alt2"><p class="not">' + esc(k.ac) + (k.kural ? " " + bag(k.kural, "Yeni yöntemin tebliği") : "") + (k.k26 ? " " + bag(k.k26, "2026 kaynağı") : "") + (k.ek || []).map(function (e) { return " " + bag(e[0], e[1]); }).join("") + "</p>" + muhur(k.k27) + "</div></article>";
  }
  $("kalem").innerHTML = GRUP.map(function (g) {
    var L = Y.kalem.filter(function (k) { return k.g.split(" ")[0] === g[0]; }), S = g[3].split(" ");
    function sira(k) { var i = S.indexOf(k.id); return k.y27 ? (i < 0 ? S.length : i) : 99; }
    L.sort(function (a, b) { return sira(a) - sira(b); });
    return L.length ? '<section class="grup' + (L.length > 4 ? " kisa" : "") + '" aria-labelledby="g-' + g[0] + '"><h2 class="ara2" id="g-' + g[0] + '"><span aria-hidden="true">' + g[1] + "</span>" + g[2] + '</h2><div class="kucuk' + (L.length < 3 ? " iki" : "") + '">' + L.map(kalem).join("") + "</div>" + dahaD(L.length) + "</section>" : "";
  }).join("");

  // ---------- Yıl bitmeden değişenler ----------
  function git(g) { return g ? '<a class="git" href="' + esc(g[0]) + '">' + esc(g[1]) + ' <span aria-hidden="true">›</span></a>' : ""; }
  $("erken").innerHTML = Y.erken.map(function (k) {
    return '<article class="kart kc" id="' + k.id + '" data-g="' + k.g + '" data-d="ok" data-ara="' + esc(k.ara || "") + '"><div class="kb"><h3><span aria-hidden="true">' + k.ik + "</span><span>" + esc(k.ad) + yeniMi(k) + "</span></h3></div>" +
      (k.tablo ? tablo(k, "Önce", "Şimdi") :
      '<div class="gec' + (k.once ? "" : " tek") + '">' + (k.once ? '<div class="es"><small>Önce</small><b>' + esc(k.once) + "</b>" + (k.onceNot ? "<span>" + esc(k.onceNot) + "</span>" : "") + '</div><div class="ok" aria-hidden="true"></div>' : "") +
      '<div class="yn"><small>Şimdi</small><b>' + esc(k.simdi) + "</b>" + fark(k.once, k.simdi) + (k.simdiNot ? "<span>" + esc(k.simdiNot) + "</span>" : "") + "</div></div>") +
      '<div class="alt2"><p class="not">' + esc(k.ac) + (k.kOnce ? " " + bag(k.kOnce, "Önceki karar") : "") + (k.ek || []).map(function (e) { return " " + bag(e[0], e[1]); }).join("") + "</p>" + muhur(k.k) + "</div>" + git(k.git) + "</article>";
  }).join("");
  $("erkenG").insertAdjacentHTML("beforeend", dahaD(Y.erken.length)); $("erkenG").classList.toggle("kisa", Y.erken.length > 4);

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
    var b = BUGUN;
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
    // Telefonda o listenin yerine tek satır: sıradaki tarih
    if (yakin.length) $("kapN").innerHTML = '<a href="#sirada"><span aria-hidden="true">🗓️</span><b>' + (yakin[0].t === b ? "Bugün" : (+yakin[0].t.slice(8)) + " " + AY[+yakin[0].t.slice(5, 7) - 1]) + "</b><span>" + esc(yakin[0].ad) + '</span><i aria-hidden="true">›</i></a>';
    $("neden").innerHTML = '<div class="kb"><h2><span aria-hidden="true">🤔</span>Neden tahmin yazmıyoruz?</h2></div>' +
      '<p class="oku">Vergi ve harçlar kural olarak <b>yeniden değerleme oranı</b> kadar artar. Ama Cumhurbaşkanı bu oranı değiştirebilir. 2026 tutarlarında değiştirdi:</p>' +
      '<div class="ikioran"><div><small>İlan edilen oran</small><b class="cz">' + esc(Y.ornek.oran) + '</b></div><div class="ok" aria-hidden="true"></div><div><small>MTV ve harçlara uygulanan</small><b>' + esc(Y.ornek.uygulanan) + "</b></div></div>" +
      '<p class="oku">2027’de ise MTV ve harçlara ilan edilen yüzde 27,83 aynen uygulandı. Hangisinin olacağı resmî metin çıkmadan bilinmediği için tahmin yazmıyoruz.</p>' + '<div class="ma">' + muhur(Y.ornek.k) + "</div>";
  })();

  // ---------- Özet, süzgeç, arama ----------
  var O = [["asgari", true], ["gelir", !!Y.gelir.y27], ["mtv", !!Y.mtv.y27], ["harc", Y.harc.every(function (h) { return h.y27; })], ["ceza", true]]
    .concat(Y.kalem.map(function (k) { return [k.id, !!k.y27]; }), Y.erken.map(function (k) { return [k.id, true]; }));
  var kes = O.filter(function (x) { return x[1]; }).length, KART = [].slice.call(document.querySelectorAll("main .kart[data-g]"));
  $("nKesin").textContent = kes; $("nBek").textContent = O.length - kes;
  if (O.length === kes) document.querySelector(".kapB").innerHTML = "<b>" + kes + "</b> değişikliğin hepsi kesin.";
  O.slice(0, 5).forEach(function (x) { $(x[0]).dataset.d = x[1] ? "ok" : "bek"; });

  // Türkçe harf farkı gözetmeden arar: "odeme" yazınca "ödeme" de bulunur
  var HARF = { "ç": "c", "ğ": "g", "ı": "i", "ö": "o", "ş": "s", "ü": "u", "â": "a", "î": "i", "û": "u", "’": "", "'": "" };
  function sade(s) { return s.toLocaleLowerCase("tr").replace(/[çğıöşüâîû’']/g, function (h) { return HARF[h]; }); }
  function uyar(k, s) { return !s || (s === "bek" ? k.dataset.d === "bek" : (" " + k.dataset.g + " ").indexOf(" " + s + " ") >= 0); }
  var secili = "", zaman, menu = $("suz"), serit = $("serit");
  // Konu menüsü: her konu bir takvim yaprağı, üstündeki sayı değişiklik sayısı. Dokununca sayfa o konuya iner, içindekiler altta açılır.
  var KISA = { maas: "Maaş", banka: "Banka", arac: "Araç", vergi: "Vergi", saglik: "Sağlık", gunluk: "Günlük" };
  function kac(s) { return KART.filter(function (k) { return k.id !== "stopaj" && uyar(k, s); }).length; }
  menu.innerHTML = '<h2>Konular</h2><div class="yapr">' + GRUP.map(function (g) {
    return '<button type="button" data-s="' + g[0] + '" aria-pressed="false" aria-label="' + g[2] + ", " + kac(g[0]) + ' değişiklik"><i aria-hidden="true">' + g[1] + "</i><b>" + kac(g[0]) + "</b><span>" + g[2] + "</span></button>";
  }).join("") + '</div><div class="icin" id="ic" hidden></div><div class="tum"><button type="button" data-s="" aria-pressed="true">Hepsi <b>' + kac("") + "</b></button>" + (O.length > kes ? '<button type="button" data-s="bek" aria-pressed="false">Bekleyen <b>' + kac("bek") + "</b></button>" : "") + "</div>";
  serit.innerHTML = GRUP.map(function (g) { return '<button type="button" data-s="' + g[0] + '" aria-pressed="false" aria-label="' + g[2] + '"><i aria-hidden="true">' + g[1] + '</i><span class="ks">' + KISA[g[0]] + '</span><span class="uz">' + g[2] + "</span></button>"; }).join("");
  function icindekiler(s) {
    var ic = $("ic"), g = GRUP.map(function (x) { return x[0]; }).indexOf(s); ic.hidden = g < 0; if (g < 0) return;
    // Açılan kutu, dokunulan yaprağın sırasının hemen altına gelir; ucu o yaprağı gösterir
    var y = menu.querySelector(".yapr"), sut = getComputedStyle(y).gridTemplateColumns.split(" ").length, son = Math.min(GRUP.length, (Math.floor(g / sut) + 1) * sut);
    y.insertBefore(ic, y.querySelectorAll("button")[son] || null);
    ic.style.setProperty("--u", ((g % sut) + .5) / sut * 100 + "%");
    ic.innerHTML = KART.filter(function (k) { return uyar(k, s); }).map(function (k) { return '<a href="#' + k.id + '">' + esc(Y.kisa[k.id] || "") + (k.id === "stopaj" && $("stopaj").querySelector(".ayni") ? ": aynı" : "") + "</a>"; }).join("");
  }
  function suz(s) {
    secili = s;
    var n = 0, q = sade($("ara").value.trim()).split(/\s+/).filter(Boolean);
    icindekiler(q.length ? "" : s);
    document.querySelectorAll("#suz button, #serit button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.s === s ? "true" : "false"); });
    KART.forEach(function (k) {
      var m = q.length ? k._m || (k._m = sade(k.textContent + " " + (k.dataset.ara || ""))) : "";
      var ac = uyar(k, s) && q.every(function (x) { return m.indexOf(x) >= 0; });
      k.hidden = !ac; if (ac) n++;
    });
    document.querySelectorAll(".grup").forEach(function (g) { g.hidden = !g.querySelector(".kart:not([hidden])"); });
    document.documentElement.classList.toggle("suzulu", !!(s || q.length));
    $("bosS").hidden = !!n; $("bosS").textContent = q.length ? "Bu aramaya uyan bir değişiklik bulamadım." : "Bu konuda bekleyen bir şey kalmadı 🎉";
    $("araN").textContent = q.length ? (n ? n + " sonuç" : "Sonuç yok") : "";
  }
  function sec(e) {
    var b = e.target.closest("button"); if (!b) return;
    var s = b.dataset.s === secili ? "" : b.dataset.s; // seçili konuya yeniden dokununca hepsi gelir
    $("ara").value = ""; suz(s);
    if (b.parentNode === serit || menu.getBoundingClientRect().top < 0) menu.scrollIntoView();
    if (window.Rapor && Rapor.bolum) Rapor.bolum("2027-" + (s || "hepsi"));
  }
  menu.addEventListener("click", sec); serit.addEventListener("click", sec);
  window.addEventListener("resize", function () { clearTimeout(zaman); zaman = setTimeout(function () { icindekiler($("ara").value.trim() ? "" : secili); }, 150); });
  if ("IntersectionObserver" in window) new IntersectionObserver(function (L) {
    var x = L[L.length - 1], ac = !x.isIntersecting && x.boundingClientRect.bottom < 1; serit.classList.toggle("ac", ac); serit.inert = !ac;
  }).observe(menu);
  $("ara").addEventListener("input", function () { clearTimeout(zaman); zaman = setTimeout(function () { suz(secili); }, 120); });
  $("araF").addEventListener("submit", function (e) { e.preventDefault(); suz(secili); $("ara").blur(); });
  // Süzgeç açıkken bir bağlantı gizli karta gidiyorsa önce hepsini aç
  document.querySelector(".wrap").addEventListener("click", function (e) {
    var b = e.target.closest('a[href^="#"]'), h = b && document.getElementById(b.getAttribute("href").slice(1));
    if (!h) return;
    if (h.hidden) { $("ara").value = ""; suz(""); }
    ac(h);
  });
  function ac(h) { var g = h.closest(".kisa"); if (g) g.classList.remove("kisa"); }
  document.querySelector("main").addEventListener("click", function (e) {
    var b = e.target.closest(".daha"); if (!b) return;
    var g = b.parentNode, ilk = g.querySelectorAll(".kart")[3]; ac(ilk); ilk.tabIndex = -1; ilk.focus({ preventScroll: true });
  });

  $("dip").innerHTML = "Resmî Gazete’nin " + esc(gun(Y.kontrol)) + " sayısına kadar bakıldı. Kişisel derlemedir, işlem yapmadan önce mühürdeki metne bak.";

  // Mühürler ekrana gelince bir kez basılır
  if ("IntersectionObserver" in window && !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) {
    var G = new IntersectionObserver(function (L) { L.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("geldi"); G.unobserve(x.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
    document.documentElement.classList.add("canli");
    document.querySelectorAll("main .kart").forEach(function (k) { G.observe(k); });
  }
  if (location.hash.length > 1) { var h = document.getElementById(location.hash.slice(1)); if (h) { ac(h); h.scrollIntoView(); } }
})();
