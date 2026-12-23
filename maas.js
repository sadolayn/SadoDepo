/* Hesaplamalar › Maaş (23 Aralık 2026)
   Brütten nete, netten brüte ve işverene maliyet; 2026 ile 2027 yan yana.
   Yasal oranlar hesapp.js'teki MAAS ve MAAS_YIL'dadır, burada yalnızca hesap var.
   - SGK işçi payı ve işsizlik primi, tavana (asgari ücretin 9 katı) kadar kesilir.
   - Gelir vergisi yıl içinde biriken matraha göre dilimlenir; asgari ücrete düşen vergi ve damga vergisi istisnadır.
   - Bir yılın dilimleri açıklanmadıysa (dilim: null) yalnızca ocak ayı, ilk dilim oranıyla (%15) ve matrah önceki yılın ilk
     dilimini aşmıyorsa hesaplanır; aşıyorsa sonuç yazılmaz. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  if (!$("maas")) return;
  var AY = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  var ESKI = 2026, YENI = 2027, yon = "bn", asgari = true;
  var k2 = function (n) { return Math.round((n + Number.EPSILON) * 100) / 100; };
  var para = function (n) { return isFinite(n) ? n.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "–"; };
  var yuzde = function (n) { return "%" + n.toLocaleString("tr-TR", { maximumFractionDigits: 1 }); };

  // Biriken matrahın toplam vergisi
  function vergi(dilim, m) {
    var t = 0, alt = 0;
    for (var i = 0; i < dilim.length && m > alt; i++) { t += (Math.min(m, dilim[i][0]) - alt) * dilim[i][1]; alt = dilim[i][0]; }
    return t;
  }
  // Tek bir ay (ay: 0 = ocak). Dilim bilinmiyor ve sonuç güvenle hesaplanamıyorsa net NaN döner.
  function bordro(yil, brut, ay) {
    var Y = MAAS_YIL[yil], esas = Math.min(brut, Y.asgari * Y.tavanKat);
    var sgk = k2(esas * MAAS.sgk), iss = k2(esas * MAAS.issizlik), matrah = k2(brut - sgk - iss);
    var aMat = k2(Y.asgari - k2(Y.asgari * MAAS.sgk) - k2(Y.asgari * MAAS.issizlik)), gv, dilim = Y.dilim;
    if (!dilim) { var ilk = MAAS_YIL[yil - 1].dilim[0]; dilim = ay === 0 && matrah <= ilk[0] ? [[Infinity, ilk[1]]] : null; }
    if (dilim) {
      var buAy = k2(vergi(dilim, matrah * (ay + 1)) - vergi(dilim, matrah * ay)), istisna = k2(vergi(dilim, aMat * (ay + 1)) - vergi(dilim, aMat * ay));
      gv = Math.max(0, k2(buAy - istisna));
    } else gv = NaN;
    var dv = Math.max(0, k2(k2(brut * MAAS.damga) - k2(Y.asgari * MAAS.damga)));
    return { brut: brut, sgk: sgk, iss: iss, gv: gv, dv: dv, net: k2(brut - sgk - iss - gv - dv),
      maliyet: k2(brut + k2(esas * MAAS.isverenSgk) + k2(esas * MAAS.isverenIssizlik)) };
  }
  // Ocak netinden brüte: net, brütle birlikte arttığı için ikiye bölerek aranır. Dilim bilinmediği için bulunamazsa NaN.
  function brutBul(yil, net) {
    var a = net, b = net * 2.6 + 1000;
    for (var i = 0; i < 90; i++) { var o = (a + b) / 2, n = bordro(yil, o, 0).net; if (!isFinite(n) || n > net) b = o; else a = o; }
    // Kuruş yuvarlaması: neti tutturan en küçük brüt
    for (var j = -5; j <= 5; j++) { var s = k2(a + j / 100), x = bordro(yil, s, 0).net; if (isFinite(x) && x >= net - 0.001 && x - net < 0.03) return s; }
    return NaN;
  }

  function hesapla() {
    var t = oku(), v = {}, bos = !asgari && !(t > 0);
    [ESKI, YENI].forEach(function (y) {
      var br = asgari ? MAAS_YIL[y].asgari : bos ? NaN : yon === "bn" ? t : brutBul(y, t);
      v[y] = isFinite(br) ? bordro(y, br, 0) : { brut: NaN, sgk: NaN, iss: NaN, gv: NaN, dv: NaN, net: NaN, maliyet: NaN };
    });
    return { v: v, bos: bos, t: t };
  }
  function oku() { return Sayi.oku($("msT")).n; }

  function ciz() {
    var h = hesapla(), e = h.v[ESKI], n = h.v[YENI], net = yon === "bn" || asgari, alan = net ? "net" : "brut", ad = net ? "net" : "brüt";
    $("msTL").textContent = yon === "bn" ? "Aylık brüt maaş" : "Eline geçen net maaş (ocak)";
    $("msIki").innerHTML = "<div><small>Ocak " + ESKI + " · " + ad + "</small><b>" + para(e[alan]) + "</b></div><div class=\"yeni\"><small>Ocak " + YENI + " · " + ad + "</small><b>" + para(n[alan]) + "</b></div>";
    var f = n[alan] - e[alan], y = "";
    if (isFinite(f) && Math.abs(f) >= 0.01) {
      if (asgari) y = "Net asgari ücret <b>" + para(f) + " TL</b> (" + yuzde(f / e.net * 100) + ") arttı.";
      else if (net) y = "Aynı brüt maaşın ocak neti " + YENI + "'de <b>" + para(Math.abs(f)) + " TL</b> " + (f > 0 ? "daha yüksek" : "daha düşük") + ".";
      else y = "Aynı net için gereken brüt " + YENI + "'de <b>" + para(Math.abs(f)) + " TL</b> " + (f > 0 ? "daha yüksek" : "daha düşük") + ".";
    }
    $("msFark").innerHTML = y;
    var sat = function (a, k, c) { return '<tr class="' + (c || "dus") + '"><th scope="row">' + a + "</th><td>" + para(e[k]) + "</td><td>" + para(n[k]) + "</td></tr>"; };
    $("msTab").innerHTML = '<table><thead><tr><th scope="col">Ocak ayı, TL</th><th scope="col">' + ESKI + '</th><th scope="col">' + YENI + "</th></tr></thead><tbody>" +
      sat("Brüt", "brut", "guc") + sat("SGK primi (%14)", "sgk") + sat("İşsizlik primi (%1)", "iss") + sat("Gelir vergisi", "gv") + sat("Damga vergisi", "dv") + sat("Net", "net", "net") + sat("İşverene maliyet", "maliyet", "guc") + "</tbody></table>";
    // Uyarılar
    var u = "", dusuk = [ESKI, YENI].filter(function (q) { return !asgari && isFinite(h.v[q].brut) && h.v[q].brut < MAAS_YIL[q].asgari - 0.05; });
    if (!h.bos && !isFinite(n.net) && isFinite(e.net)) u = "Bu tutarda " + YENI + " sonucu, yeni gelir vergisi dilimlerine bağlı. Dilimler henüz açıklanmadı.";
    else if (dusuk.length) u = "Bu tutar " + dusuk.join(" ve ") + " brüt asgari ücretinin altında; tam ay çalışmada ücret asgari ücretten az olamaz.";
    $("msUyari").hidden = !u; $("msUyari").textContent = u;
    ayCiz(h);
  }
  // Ay ay tablo: dilimleri bilinen en yeni yıl
  function ayCiz(h) {
    var yil = MAAS_YIL[YENI].dilim ? YENI : ESKI, br = h.v[yil].brut, sabit = true, tN = 0, tV = 0, ilk = 0, s = "";
    if (!isFinite(br)) { $("msAyNot").textContent = "Ay ay tablo için yukarıya bir tutar yaz."; $("msAy").innerHTML = ""; return; }
    for (var i = 0; i < 12; i++) {
      var b = bordro(yil, br, i); tN += b.net; tV += b.gv; if (!i) ilk = b.net; if (Math.abs(b.net - ilk) > 0.05) sabit = false;
      s += '<tr class="dus"><th scope="row">' + AY[i] + "</th><td>" + para(b.gv) + "</td><td>" + para(b.net) + "</td></tr>";
    }
    $("msAyNot").innerHTML = yil + " için, brüt " + para(br) + " TL. " + (sabit ? "Bu ücrette net maaş yıl boyunca aynı kalır." : "Yıl içinde biriken kazanç üst vergi dilimine geçtikçe net maaş azalır.") +
      (yil === YENI ? "" : " " + YENI + " tablosu, yeni vergi dilimleri açıklanınca eklenecek.");
    $("msAy").innerHTML = '<table><thead><tr><th scope="col">Ay</th><th scope="col">Gelir vergisi</th><th scope="col">Net maaş</th></tr></thead><tbody>' + s +
      '<tr class="guc"><th scope="row">Yıl toplamı</th><td>' + para(tV) + "</td><td>" + para(tN) + '</td></tr><tr class="net"><th scope="row">Aylık ortalama</th><td>' + para(tV / 12) + "</td><td>" + para(tN / 12) + "</td></tr></tbody></table>";
  }

  function cipYak(v) { document.querySelectorAll("#msCip button").forEach(function (b) { b.classList.toggle("on", b.dataset.v === v); }); }
  $("msYon").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-y]"); if (!b || b.dataset.y === yon) return;
    // Yön değişince ekrandaki 2026 sonucu yeni girdi olur; hesap gidip gelirken aynı maaşta kalır
    var h = asgari ? null : hesapla().v[ESKI], yeni = h ? (b.dataset.y === "nb" ? h.net : h.brut) : NaN;
    yon = b.dataset.y;
    document.querySelectorAll("#msYon button").forEach(function (x) { x.classList.toggle("on", x === b); });
    if (isFinite(yeni)) { $("msT").value = yeni.toLocaleString("tr-TR", { maximumFractionDigits: 2 }); Sayi.isaretle($("msT")); cipYak(""); }
    ciz();
  });
  $("msCip").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-v]"); if (!b) return;
    asgari = b.dataset.v === "asg"; $("msT").value = asgari ? "" : (+b.dataset.v).toLocaleString("tr-TR"); Sayi.isaretle($("msT")); cipYak(b.dataset.v); ciz();
  });
  $("msT").addEventListener("input", function () { asgari = !$("msT").value.trim(); cipYak(asgari ? "asg" : ""); ciz(); });
  $("msDip").innerHTML = "Standart ücret için bilgi amaçlı hesaptır; ikramiye, yemek ve yol yardımı, engellilik indirimi, BES ve prim teşvikleri dâhil değildir. İşverene maliyet teşviksizdir. " +
    (MAAS_YIL[YENI].dilim ? "" : YENI + " ocak ayının gelir vergisi, ilk dilim oranı (%15) üzerinden hesaplandı; " + YENI + " vergi dilimleri henüz açıklanmadı.");
  window.Maas = { bordro: bordro, brutBul: brutBul }; // test/maas_test.js
  ciz();
})();
