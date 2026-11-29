/* Hesaplamalar › Enflasyon sekmesi (29 Kasım 2026)
   1) Paranın değeri: bir tutarın TÜFE'ye göre başka bir aydaki karşılığı (data/tufe.json, aylık % değişim).
      Hesap: bitiş ayı endeksi / başlangıç ayı endeksi (TÜİK'in "fiyat değişimi" mantığı).
   2) Politika faizi · enflasyon: son 1/3/5 yıl, faiz kararları (data/ppk.json → history) ile yıllık TÜFE aynı grafikte.
   Veriler sitenin kendi dosyalarından gelir; dışarıya istek yok, girilen tutarlar cihazdan çıkmaz. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  if (!$("enf")) return;
  var AY = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  var AYK = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
  var SVGNS = "http://www.w3.org/2000/svg";
  var T = null, P = null, IDX = {}, AYLAR = [], SON = "", basladi = false, aralik = 5, tumKarar = false;

  /* ---------- yardımcılar ---------- */
  var sayi = function (n, d) { return isFinite(n) ? n.toLocaleString("tr-TR", { minimumFractionDigits: d, maximumFractionDigits: d }) : "–"; };
  var tl = function (n) { return isFinite(n) ? sayi(n, n >= 1000 ? 0 : 2) + " TL" : "–"; };
  var yuz = function (n, d) { return isFinite(n) ? "%" + sayi(n, d == null ? 1 : d) : "–"; };
  var isaretli = function (n, d) { return isFinite(n) ? (n > 0 ? "+" : n < 0 ? "−" : "") + sayi(Math.abs(n), d == null ? 1 : d) : "–"; };
  var reelYaz = function (r) { return isFinite(r) ? (r >= 0 ? "+" : "−") + "%" + sayi(Math.abs(r), 1) : "–"; };
  var oku = function (el) { if (window.Sayi && Sayi.oku) return Sayi.oku(el).n; var v = (el.value || "").replace(/\./g, "").replace(",", "."); return v === "" ? 0 : parseFloat(v); };
  var ayAdi = function (k) { var p = k.split("-"); return AY[+p[1] - 1] + " " + p[0]; };
  var ayKisa = function (k) { var p = k.split("-"); return AYK[+p[1] - 1] + " " + p[0]; };
  var gunAdi = function (d) { var p = d.split("-"); return +p[2] + " " + AYK[+p[1] - 1] + " " + p[0]; };
  var ayEkle = function (k, n) { var p = k.split("-"), m = (+p[0]) * 12 + (+p[1] - 1) + n; return Math.floor(m / 12) + "-" + ("0" + (m % 12 + 1)).slice(-2); };
  var ayFark = function (a, b) { var x = a.split("-"), y = b.split("-"); return (+y[0] - +x[0]) * 12 + (+y[1] - +x[1]); };
  var sure = function (n) { n = Math.abs(n); var y = Math.floor(n / 12), a = n % 12; return (y ? y + " yıl" : "") + (y && a ? " " : "") + (a ? a + " ay" : "") || "0 ay"; };
  var tarihMs = function (d) { var p = d.split("-"); return Date.UTC(+p[0], +p[1] - 1, +(p[2] || 1)); };
  var ayBasMs = function (k) { var p = k.split("-"); return Date.UTC(+p[0], +p[1] - 1, 1); };
  var ayOrtaMs = function (k) { var p = k.split("-"); return Date.UTC(+p[0], +p[1] - 1, 15); };
  var bugun = function () { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); };
  var el = function (tag, at, kok) { var e = document.createElementNS(SVGNS, tag); for (var k in at) e.setAttribute(k, at[k]); if (kok) kok.appendChild(e); return e; };
  var getJ = function (u) { return window.Ortak && Ortak.json ? Ortak.json(u) : fetch(u, { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); };

  /* ---------- TÜFE endeksi ---------- */
  function endeksKur() {
    var m = T.monthly || {}; AYLAR = Object.keys(m).sort();
    if (!AYLAR.length) return;
    var onceki = ayEkle(AYLAR[0], -1); IDX[onceki] = 100; var v = 100;
    AYLAR.forEach(function (k) { v = v * (1 + m[k] / 100); IDX[k] = v; });
    AYLAR.unshift(onceki); SON = AYLAR[AYLAR.length - 1];
  }
  // Ayın yıllık enflasyonu: son 12 ayın birikimli değişimi
  function yillik(k) { var o = ayEkle(k, -12); return IDX[k] && IDX[o] ? (IDX[k] / IDX[o] - 1) * 100 : NaN; }

  /* ---------- 1) Paranın değeri ---------- */
  function seciciKur() {
    var y0 = +AYLAR[1].slice(0, 4), y1 = +SON.slice(0, 4);
    ["eAa", "eBa"].forEach(function (id) { $(id).innerHTML = AY.map(function (a, i) { return '<option value="' + ("0" + (i + 1)).slice(-2) + '">' + a + "</option>"; }).join(""); });
    ["eAy", "eBy"].forEach(function (id) { var h = ""; for (var y = y1; y >= y0; y--) h += '<option value="' + y + '">' + y + "</option>"; $(id).innerHTML = h; });
    ayaKoy("A", ayEkle(SON, -60)); ayaKoy("B", SON);
  }
  function ayaKoy(h, k) { $("e" + h + "y").value = k.slice(0, 4); $("e" + h + "a").value = k.slice(5, 7); }
  function secili(h) { return $("e" + h + "y").value + "-" + $("e" + h + "a").value; }
  function sinirla(k) { if (k > SON) return SON; if (k < AYLAR[0]) return AYLAR[0]; return k; }

  function degerHesap() {
    var a0 = secili("A"), b0 = secili("B"), a = sinirla(a0), b = sinirla(b0), uyari = [];
    if (a !== a0 || b !== b0) uyari.push(ayAdi(SON) + " sonrasının verisi henüz açıklanmadı; " + ayAdi(SON) + " kullanıldı.");
    var p = oku($("eP")), f = IDX[b] / IDX[a], n = ayFark(a, b), ileri = n >= 0;
    document.querySelectorAll("#eQ button").forEach(function (x) { x.classList.toggle("on", b === SON && ayFark(a, SON) === +x.dataset.q * 12); });
    if (!isFinite(p) || !isFinite(f) || n === 0) {
      $("eOut").textContent = "–"; $("eCum").textContent = n === 0 ? "İki farklı ay seç." : ""; $("eRows").innerHTML = ""; $("eNOut").hidden = true; notYaz(uyari); return;
    }
    var deger = p * f;
    $("eBigL").textContent = ayAdi(b) + " karşılığı";
    $("eOut").textContent = tl(deger);
    $("eCum").textContent = ileri
      ? ayAdi(a) + "'de " + tl(p) + " olan bir sepet, " + ayAdi(b) + "'de " + tl(deger) + "."
      : ayAdi(a) + "'deki " + tl(p) + ", " + ayAdi(b) + "'de " + tl(deger) + " ediyordu.";
    var bas = ileri ? f : 1 / f, ay = Math.abs(n), yil = (Math.pow(bas, 12 / ay) - 1) * 100;
    var satir = [
      ["Toplam fiyat artışı", yuz((bas - 1) * 100)],
      [ay >= 12 ? "Yıllık ortalama" : "Aylık ortalama", ay >= 12 ? yuz(yil) : yuz((Math.pow(bas, 1 / ay) - 1) * 100, 2)],
      ["Paranın alım gücü kaybı", yuz((1 - 1 / bas) * 100)],
      ["Süre", sure(n)],
      ["Yıllık enflasyon (" + ayKisa(ileri ? b : a) + ")", yuz(yillik(ileri ? b : a), 2)]
    ];
    $("eRows").innerHTML = satir.map(function (r) { return "<div><span>" + r[0] + "</span><b>" + r[1] + "</b></div>"; }).join("");
    // Karşılaştırma: şimdiki tutar enflasyona yetişti mi?
    var yeni = oku($("eN")), k = $("eNOut");
    if ($("eN").value.trim() && isFinite(yeni) && yeni > 0) {
      var hedef = ileri ? deger : p, eski = ileri ? p : deger, gercek = (yeni / hedef - 1) * 100;
      k.hidden = false; k.className = "warn" + (gercek >= 0 ? " ok" : "");
      k.innerHTML = gercek >= 0
        ? "✅ Enflasyonun <b>" + yuz(gercek) + "</b> üstünde. " + tl(eski) + " → " + tl(yeni) + " (artış " + yuz((yeni / eski - 1) * 100) + ")."
        : "⚠️ Enflasyonun gerisinde: alım gücü <b>" + yuz(-gercek) + "</b> azaldı. Yetişmesi için en az <b>" + tl(hedef) + "</b> olmalıydı.";
    } else k.hidden = true;
    notYaz(uyari);
  }
  function notYaz(uyari) {
    $("eNot").innerHTML = (uyari.length ? "⚠️ " + uyari.join(" ") + "<br>" : "") +
      "Kaynak: TÜİK Tüketici Fiyat Endeksi (aylık değişim). Son veri <b>" + ayAdi(SON) + "</b>; yeni veri her ayın 3'ünde açıklanır. " +
      "Hesap genel fiyat ortalamasıdır; kira, gıda gibi tek kalemler farklı artmış olabilir.";
  }

  /* ---------- 2) Politika faizi · enflasyon ---------- */
  var H = [];
  function faizAn(ms) { var r = NaN; for (var i = 0; i < H.length; i++) { if (tarihMs(H[i].date) <= ms) r = H[i].rate; else break; } return r; }

  function kutucuklar() {
    var L = P.last || {}, son = H[H.length - 1], once5 = faizAn(Date.now() - 5 * 365.25 * 864e5), enf = yillik(SON), f = faizAn(Date.now());
    var reel = ((1 + f / 100) / (1 + enf / 100) - 1) * 100;
    var t = [
      ["Politika faizi", yuz(f, f % 1 ? 1 : 0), son ? gunAdi(son.date) + "'den beri" : "", "gun"],
      ["Yıllık enflasyon", yuz(enf, 2), ayAdi(SON) + " · TÜİK"],
      ["Reel faiz", reelYaz(reel), reel >= 0 ? "faiz enflasyonun üstünde" : "faiz enflasyonun altında"],
      ["5 yıl önce", yuz(once5, once5 % 1 ? 1 : 0), "politika faizi"]
    ];
    $("pTiles").innerHTML = t.map(function (x) { return '<div class="' + (x[3] || "") + '"><small>' + x[0] + "</small><b>" + x[1] + "</b><i>" + x[2] + "</i></div>"; }).join("");
    var sonraki = (P.meetings || []).filter(function (m) { return m > bugun(); })[0];
    var kalan = sonraki ? Math.round((tarihMs(sonraki) - tarihMs(bugun())) / 864e5) : 0;
    $("pNot").innerHTML = (sonraki ? "📅 Sonraki PPK toplantısı: <b>" + gunAdi(sonraki) + "</b> (" + (kalan ? kalan + " gün sonra" : "bugün") + ", karar saat 14:00'te). " : "") +
      "Politika faizi: TCMB bir hafta vadeli repo ihale faiz oranı. Reel faiz = (1 + faiz) ÷ (1 + yıllık enflasyon) − 1; geçmişe dönük basit bir göstergedir. " +
      (L.url && /^https:\/\/www\.tcmb\.gov\.tr\//.test(L.url) ? '<a href="' + L.url + '" target="_blank" rel="noopener noreferrer">Son karar metni (TCMB)</a>' : "");
  }

  function kararListe() {
    var bas = Date.now() - aralik * 365.25 * 864e5, liste = [];
    for (var i = H.length - 1; i >= 0; i--) {
      var h = H[i], ms = tarihMs(h.date); if (ms < bas && liste.length) break;
      var onc = H[i - 1], sonra = H[i + 1], bitis = sonra ? tarihMs(sonra.date) : Date.now();
      var gun = Math.round((bitis - ms) / 864e5), ay = Math.round(gun / 30.44);
      liste.push({ h: h, d: onc ? h.rate - onc.rate : 0, sure: ay >= 1 ? sure(ay) : gun + " gün", simdi: !sonra });
      if (ms < bas) break;
    }
    var goster = tumKarar ? liste : liste.slice(0, 6);
    $("pKar").innerHTML = goster.map(function (x) {
      var yon = x.d > 0 ? "up" : x.d < 0 ? "dn" : "";
      return '<div class="pk ' + yon + '"><span class="pkT">' + gunAdi(x.h.date) + "</span>" +
        '<span class="pkD">' + (x.d ? (x.d > 0 ? "▲ " : "▼ ") + isaretli(x.d, x.d % 1 ? 1 : 0) + " puan" : "") + "</span>" +
        "<b>" + yuz(x.h.rate, x.h.rate % 1 ? 1 : 0) + "</b>" +
        '<small>' + (x.simdi ? "geçerli · " + x.sure + (/gün$/.test(x.sure) ? "dür" : "dır") : x.sure + " geçerli kaldı") + "</small></div>";
    }).join("") + (liste.length > 6 ? '<button type="button" class="pkTum" id="pkTum">' + (tumKarar ? "Daha az göster" : "Tümünü göster (" + liste.length + ")") + "</button>" : "");
    var b = $("pkTum"); if (b) b.onclick = function () { tumKarar = !tumKarar; kararListe(); };
  }

  var G = null; // çizim bilgisi (dokunma için)
  function grafik(anim) {
    var kap = $("pGraf"); kap.innerHTML = "";
    var W = Math.max(300, kap.clientWidth || 340), Hh = Math.round(Math.min(260, Math.max(190, W * 0.58)));
    var sol = 34, sag = 10, ust = 12, alt = 24, gw = W - sol - sag, gh = Hh - ust - alt;
    var t1 = Date.now(), t0 = t1 - aralik * 365.25 * 864e5;
    // aylar: grafikteki enflasyon noktaları (ayın ortası)
    var aylar = AYLAR.filter(function (k) { var m = ayOrtaMs(k); return m >= t0 && m <= t1 && isFinite(yillik(k)); });
    var enfN = aylar.map(function (k) { return [ayOrtaMs(k), yillik(k)]; });
    // faiz: basamaklı çizgi
    var fN = [[t0, faizAn(t0)]];
    H.forEach(function (h) { var m = tarihMs(h.date); if (m > t0 && m <= t1) { fN.push([m, fN[fN.length - 1][1]]); fN.push([m, h.rate]); } });
    fN.push([t1, fN[fN.length - 1][1]]);
    var ymax = 0; enfN.concat(fN).forEach(function (p) { if (p[1] > ymax) ymax = p[1]; });
    var adim = ymax > 60 ? 20 : 10; ymax = Math.ceil((ymax + 2) / adim) * adim;
    var X = function (ms) { return sol + (ms - t0) / (t1 - t0) * gw; }, Y = function (v) { return ust + gh - v / ymax * gh; };
    var svg = el("svg", { viewBox: "0 0 " + W + " " + Hh, width: "100%", height: Hh, "aria-hidden": "true" }, kap);
    // ızgara
    for (var v = 0; v <= ymax; v += adim) {
      el("line", { x1: sol, x2: W - sag, y1: Y(v), y2: Y(v), class: "pg" + (v ? "" : " pg0") }, svg);
      el("text", { x: sol - 5, y: Y(v) + 3.5, "text-anchor": "end", class: "pt" }, svg).textContent = "%" + v;
    }
    // yatay eksen: yıllar (1 yılda 3 ayda bir)
    var d = new Date(t0), yb = d.getUTCFullYear(), ab = d.getUTCMonth();
    for (var m = yb * 12 + ab + 1; ; m++) {
      var yy = Math.floor(m / 12), mm = m % 12, ms = Date.UTC(yy, mm, 1); if (ms > t1) break;
      var yaz = aralik === 1 ? mm % 3 === 0 : mm === 0;
      if (!yaz) continue;
      var x = X(ms); if (x < sol + 8 || x > W - sag - 8) continue;
      el("line", { x1: x, x2: x, y1: ust, y2: ust + gh, class: "pg pgx" }, svg);
      el("text", { x: x, y: Hh - 7, "text-anchor": "middle", class: "pt" }, svg).textContent = aralik === 1 ? AYK[mm] + (mm === 0 ? " " + String(yy).slice(2) : "") : yy;
    }
    // reel faiz alanı: faizin altı ∩ enflasyonun üstü
    var id = "pk" + Math.random().toString(36).slice(2, 7);
    var defs = el("defs", {}, svg), cp = el("clipPath", { id: id }, defs);
    if (enfN.length) {
      var ust_ = "M" + sol + "," + ust + " L" + X(enfN[0][0]) + "," + ust + " L" + X(enfN[0][0]) + "," + Y(enfN[0][1]) +
        enfN.map(function (p) { return " L" + X(p[0]).toFixed(1) + "," + Y(p[1]).toFixed(1); }).join("") +
        " L" + (W - sag) + "," + Y(enfN[enfN.length - 1][1]).toFixed(1) + " L" + (W - sag) + "," + ust + " Z";
      el("path", { d: ust_ }, cp);
    }
    var fYol = fN.map(function (p, i) { return (i ? "L" : "M") + X(p[0]).toFixed(1) + "," + Y(p[1]).toFixed(1); }).join(" ");
    el("path", { d: fYol + " L" + (W - sag) + "," + (ust + gh) + " L" + sol + "," + (ust + gh) + " Z", class: "pr", "clip-path": "url(#" + id + ")" }, svg);
    // çizgiler
    var eYol = enfN.map(function (p, i) { return (i ? "L" : "M") + X(p[0]).toFixed(1) + "," + Y(p[1]).toFixed(1); }).join(" ");
    var le = enfN.length ? el("path", { d: eYol, class: "pe", pathLength: 1 }, svg) : null;
    var lf = el("path", { d: fYol, class: "pf", pathLength: 1 }, svg);
    if (anim) [lf, le].forEach(function (p) { if (p) p.classList.add("ciz"); });
    // son değer noktaları
    if (enfN.length) { var se = enfN[enfN.length - 1]; el("circle", { cx: X(se[0]), cy: Y(se[1]), r: 3.2, class: "pde" }, svg); }
    el("circle", { cx: X(t1), cy: Y(fN[fN.length - 1][1]), r: 3.2, class: "pdf" }, svg);
    // dokunma işaretleri
    var im = el("g", { class: "pim", visibility: "hidden" }, svg);
    var iml = el("line", { y1: ust, y2: ust + gh, class: "piml" }, im), imf = el("circle", { r: 4.5, class: "pdf" }, im), ime = el("circle", { r: 4.5, class: "pde" }, im);
    G = { svg: svg, W: W, X: X, Y: Y, aylar: aylar, t0: t0, t1: t1, sol: sol, gw: gw, im: im, iml: iml, imf: imf, ime: ime };
    bilgi(null);
  }

  function bilgi(k) {
    var b = $("pBilgi");
    var kk = k || SON, f = k ? faizAn(Math.min(ayOrtaMs(k), Date.now())) : faizAn(Date.now()), e = yillik(kk);
    var r = ((1 + f / 100) / (1 + e / 100) - 1) * 100;
    b.innerHTML = "<b>" + (k ? ayAdi(k) : "Şimdi") + "</b>" +
      '<span><i class="pl-f"></i>Faiz ' + yuz(f, f % 1 ? 1 : 0) + "</span>" +
      '<span><i class="pl-e"></i>Enflasyon ' + yuz(e, 2) + (k ? "" : " <em>(" + ayKisa(SON) + ")</em>") + "</span>" +
      '<span class="' + (r >= 0 ? "rp" : "rn") + '">Reel ' + reelYaz(r) + "</span>";
  }

  function dokun(ev) {
    if (!G || !G.aylar.length) return;
    var r = G.svg.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * G.W;
    var ms = G.t0 + (x - G.sol) / G.gw * (G.t1 - G.t0), en = null, ed = Infinity;
    G.aylar.forEach(function (k) { var dd = Math.abs(ayOrtaMs(k) - ms); if (dd < ed) { ed = dd; en = k; } });
    if (!en) return;
    var cx = G.X(ayOrtaMs(en)), f = faizAn(Math.min(ayOrtaMs(en), Date.now()));
    G.im.setAttribute("visibility", "visible");
    G.iml.setAttribute("x1", cx); G.iml.setAttribute("x2", cx);
    G.imf.setAttribute("cx", cx); G.imf.setAttribute("cy", G.Y(f));
    G.ime.setAttribute("cx", cx); G.ime.setAttribute("cy", G.Y(yillik(en)));
    bilgi(en);
  }

  function polCiz(anim) { if (!P || !H.length) return; kutucuklar(); grafik(anim); kararListe(); }

  /* ---------- başlat ---------- */
  function bas() {
    if (basladi) return; basladi = true;
    $("eOut").textContent = "…";
    getJ("data/tufe.json").then(function (j) {
      T = j; endeksKur(); if (!SON) throw new Error("veri yok");
      seciciKur(); degerHesap();
      return getJ("data/ppk.json").then(function (p) {
        P = p; H = (p.history || []).slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; });
        var L = p.last; if (L && L.date && L.change && !H.some(function (h) { return h.date === L.date; })) H.push({ date: L.date, rate: L.rate });
        polCiz(true);
      });
    }).catch(function () {
      basladi = false;
      var k = $("enf").querySelector(".card");
      if (window.Ortak && Ortak.hata) Ortak.hata(k, { ne: "Enflasyon verisi", tekrar: bas });
      else $("eOut").textContent = "Veri alınamadı";
    });
  }

  ["eP", "eN"].forEach(function (id) { $(id).addEventListener("input", function () { if (SON) degerHesap(); }); });
  ["eAa", "eAy", "eBa", "eBy"].forEach(function (id) { $(id).addEventListener("change", function () { if (SON) degerHesap(); }); });
  $("eSw").onclick = function () { var a = secili("A"), b = secili("B"); ayaKoy("A", b); ayaKoy("B", a); degerHesap(); };
  $("eQ").onclick = function (e) { var b = e.target.closest("button[data-q]"); if (!b || !SON) return; ayaKoy("B", SON); ayaKoy("A", sinirla(ayEkle(SON, -12 * +b.dataset.q))); degerHesap(); };
  $("pRng").onclick = function (e) {
    var b = e.target.closest("button[data-r]"); if (!b) return;
    aralik = +b.dataset.r; tumKarar = false;
    document.querySelectorAll("#pRng button").forEach(function (x) { x.classList.toggle("on", x === b); });
    polCiz(true); window.Rapor && Rapor.bolum("enf-faiz-" + aralik);
  };
  var g = $("pGraf"), basili = false;
  g.addEventListener("pointerdown", function (e) { basili = true; dokun(e); });
  g.addEventListener("pointermove", function (e) { if (basili || e.pointerType === "mouse") dokun(e); });
  ["pointerup", "pointercancel"].forEach(function (t) { g.addEventListener(t, function () { basili = false; }); });
  g.addEventListener("pointerleave", function () { basili = false; if (G) { G.im.setAttribute("visibility", "hidden"); bilgi(null); } });
  var rz = null; window.addEventListener("resize", function () { clearTimeout(rz); rz = setTimeout(function () { if ($("enf").classList.contains("on")) polCiz(false); }, 150); });

  $("tabs").addEventListener("click", function (e) { var b = e.target.closest("button[data-t]"); if (b && b.dataset.t === "enf") { bas(); setTimeout(function () { polCiz(false); }, 0); } });
  if ($("enf").classList.contains("on") || location.hash === "#enf") bas();
})();
