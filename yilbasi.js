/* yilbasi.js — yeni yıl kutlaması (30 Aralık 2026). Yalnızca ana sayfada çalışır.
   Başlıktaki logonun yerine el yazısıyla "Mutlu Yıllar" gelir; altında eski yıl altın rakamlarla belirir, değişen rakam kıvılcımlar içinde düşer ve yeni yılın rakamı yerine oturur, altında dilek satırı ve gece yarısına geri sayan, yaprakları dönen, Romen rakamlı, sağdan sola dizili retro sayaç durur.
   Arkada, gökyüzü sahnesinin (gorsel.js) içinde havai fişekler patlar; yeni yıl yazılıp bitince birkaç saniyelik büyük bir gösteri bütün ekranda oynar (oturumda bir kez).
   Başlığa dokununca üç dileğin renginde üç fişek parmağın olduğu yere koşar. Gece yarısı sayfa açıksa büyük gösteri yeniden başlar.
   Her yıl 30 Aralık'ta kendiliğinden başlar, 1 Ocak gününün sonunda kendiliğinden biter (html.yy sınıfını anasayfa-bas.js koyar). Önizleme: ?yy=1 · Kapatma: aşağıda ACIK = false
   Matem günlerinde çalışmaz. Dışarıya istek gitmez; cihazda yalnızca "büyük gösteri bu oturumda oynadı" işareti tutulur (sekme kapanınca silinir). */
(function () {
  "use strict";
  var ACIK = true, H = document.documentElement;
  if (!ACIK || !H.classList.contains("yy") || H.classList.contains("matem")) { H.classList.remove("yy"); return; }
  var ust = document.getElementById("top"), logo = ust && ust.querySelector("h1.logo"), mid = ust && ust.querySelector(".hello .mid");
  if (!logo || !mid) { H.classList.remove("yy"); return; }

  // ---- saat: sınama için ?yysn=20 "gece yarısına 20 saniye var" demektir ----
  var q = /[?&]yysn=(\d{1,5})/.exec(location.search), n0 = new Date();
  var YIL = n0.getMonth() >= 6 ? n0.getFullYear() + 1 : n0.getFullYear(), HEDEF = new Date(YIL, 0, 1).getTime();
  var kayma = q ? HEDEF - Date.now() - q[1] * 1000 : 0;
  function simdi() { return Date.now() + kayma; }
  var SAHNE = 3100; // yıl değişimi sahnesinin bittiği an (ms); süreler yilbasi.css içindekilerle aynı
  var azalt = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

  // Romen rakamı (0–59 yeter). Romalılarda sıfır yok: sıfır yerine küçük bir yıldız durur.
  var SIFIR = "✦";
  function romen(n) { return n ? ["", "X", "XX", "XXX", "XL", "L"][Math.floor(n / 10)] + ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"][n % 10] : SIFIR; }

  // ---- yazılar ----
  // eski yıl altın rakamlarla belirir; değişen rakam bir kıvılcım patlamasıyla aşağı düşüp söner, yenisi yukarıdan yerine oturur
  var eski = String(YIL - 1), yeni = String(YIL), rk = "";
  for (var i = 0; i < yeni.length; i++) rk += eski[i] === yeni[i] ? "<b>" + yeni[i] + "</b>" : '<b class="dg"><i class="es">' + eski[i] + '</i><i class="yn">' + yeni[i] + "</i></b>";
  var kutu = document.createElement("span"); kutu.className = "yyK"; kutu.setAttribute("role", "img"); kutu.setAttribute("aria-label", "Sadolayn: Mutlu Yıllar " + YIL);
  kutu.innerHTML = '<span class="yyM" aria-hidden="true">Mutlu Yıllar</span><span class="yyU" aria-hidden="true"></span>' +
    '<span class="yyY" aria-hidden="true">' + rk + '<span class="yyS s0" style="--i:0"></span><span class="yyS s1" style="--i:1"></span><span class="yyS s2" style="--i:2"></span><span class="yyS s3" style="--i:3"></span></span>';
  logo.appendChild(kutu);
  var dilek = document.createElement("p"); dilek.className = "yyD";
  dilek.innerHTML = '<span class="yyW w1">Sağlık<u>,</u></span> <span class="yyW w2">mutluluk<u>,</u></span> <span class="yyW w3">başarı</span> <span class="yyP">peşinizi bırakmasın ✨</span>';
  // retro sayaç, Romen rakamlı: eski tabelalar gibi yaprakları dönen dört kart. Ekranda sağdan sola dizilir (CSS row-reverse): saniye : dakika : saat : gün
  var sayac = document.createElement("div"); sayac.className = "yyB"; sayac.setAttribute("role", "timer");
  sayac.innerHTML = [0, 1, 2, 3].map(function (k) {
    return (k ? '<i class="ay" aria-hidden="true"></i>' : "") + '<span class="kt" aria-hidden="true"><span class="yyF g' + k + '"><b class="u">' + SIFIR + '</b><b class="a">' + SIFIR + '</b><b class="uf">' + SIFIR + '</b><b class="af">' + SIFIR + "</b></span></span>";
  }).join("");
  mid.appendChild(dilek); mid.appendChild(sayac);
  H.classList.add("yyHz");
  var kartlar = sayac.querySelectorAll(".yyF"), gunGr = sayac.querySelector(".kt"), gunAy = sayac.querySelector(".ay");
  function kart(el, v, bekle) { // sayı değişince üst yaprak öne düşer, alttan yenisi açılır
    if (el.getAttribute("data-d") === v) return;
    var b = el.children, eski = el.getAttribute("data-d"); el.setAttribute("data-d", v);
    if (eski == null && azalt) { b[0].textContent = b[1].textContent = v; return; }
    if (eski == null) eski = SIFIR;
    clearTimeout(el._z); clearTimeout(el._b);
    el._b = setTimeout(function () {
      b[1].textContent = eski; b[2].textContent = eski; b[3].textContent = v; b[0].textContent = v;
      el.classList.remove("don"); void el.offsetWidth; el.classList.add("don");
      el._z = setTimeout(function () { b[1].textContent = v; el.classList.remove("don"); }, 580);
    }, bekle || 0);
  }

  // ---- geri sayım ----
  var geldi = false, hazir = false, sonEt = "";
  function say(ilk) {
    var f = HEDEF - simdi();
    if (f <= 0) {
      if (!geldi) { geldi = true; var p = document.createElement("p"); p.className = "yyG geldi"; p.textContent = "🎆 Hoş geldin " + YIL; if (sayac.parentNode) sayac.parentNode.replaceChild(p, sayac); }
      return false;
    }
    var s = Math.ceil(f / 1000), g = Math.floor(s / 86400), sa = Math.floor(s % 86400 / 3600), dk = Math.floor(s % 3600 / 60);
    var et = "Yeni yıla " + (g ? g + " gün " : "") + sa + " saat " + dk + " dakika kaldı"; if (et !== sonEt) sayac.setAttribute("aria-label", sonEt = et);
    gunGr.style.display = gunAy.style.display = g ? "" : "none"; // son gün: gün hanesi kalkar
    if (!hazir) return true;
    [Math.min(g, 39), sa, dk, s % 60].forEach(function (x, k) { kart(kartlar[k], romen(x), ilk ? k * 110 : 0); });
    return true;
  }
  // tabela yerine kayarak gelir (4,4 sn), sonra kartlar sırayla dönüp gerçek süreyi gösterir
  setTimeout(function () { hazir = true; say(true); }, azalt ? 0 : 4900);
  if (say()) var zm = setInterval(function () { if (!say()) { clearInterval(zm); geceYarisi(); } }, 1000);

  // ---- havai fişek motoru ----
  // Renkler: [koyu temada, açık temada]. İlk üçü dileğin renkleri: sağlık yeşil, mutluluk pembe, başarı altın.
  var RENK = [[[99, 227, 164], [18, 150, 92]], [[255, 147, 177], [214, 56, 104]], [[246, 213, 136], [190, 124, 20]],
    [[255, 244, 214], [214, 150, 40]], [[126, 196, 255], [38, 120, 214]], [[186, 150, 255], [120, 84, 214]], [[255, 160, 96], [226, 104, 28]], [[255, 96, 96], [208, 44, 44]]];
  var TUR = ["kure", "kure", "halka", "sogut", "kalp", "yildiz", "citir", "cift"];
  function acik() { return H.getAttribute("data-tema") === "acik"; }

  function Sahne(tuval, tam) {
    var c = tuval.getContext("2d"), W = 0, Hh = 0, dpr = 1, fisek = [], par = [], cak = [], son = 0, calis = false, gorunur = true, oto = 0, self = this;
    var SINIR = tam ? 1300 : 620, OLC = tam ? 1.05 : .66;
    function boyut() {
      var r = tuval.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1);
      W = Math.max(1, r.width); Hh = Math.max(1, r.height); tuval.width = Math.round(W * dpr); tuval.height = Math.round(Hh * dpr);
    }
    boyut(); if (window.ResizeObserver) new ResizeObserver(boyut).observe(tuval); else addEventListener("resize", boyut);

    function parca(x, y, vx, vy, r, omur, o) {
      if (par.length >= SINIR) return;
      par.push({ x: x, y: y, vx: vx, vy: vy, r: r, t: omur, T: omur, k: (o && o.k || 2.1) * (tam ? 1.15 : 1), s: o && o.s != null ? o.s : .955, g: o && o.g != null ? o.g : 70, iz: o && o.iz || .07, cit: o && o.cit, kirp: !o || o.kirp !== false });
    }
    function patla(x, y, r, tur, guc) {
      var S = (guc || 1) * OLC * (190 + Math.random() * 90), r2 = (r + 1 + Math.floor(Math.random() * (RENK.length - 1))) % RENK.length, n, i, a, v;
      cak.push({ x: x, y: y, r: r, t: .28, R: S * .55 });
      if (tur === "halka") {
        n = 56; for (i = 0; i < n; i++) { a = i / n * 6.2832; parca(x, y, Math.cos(a) * S, Math.sin(a) * S, r, 1.15 + Math.random() * .2, { g: 45 }); }
        for (i = 0; i < 22; i++) { a = Math.random() * 6.2832; v = S * .4 * Math.random(); parca(x, y, Math.cos(a) * v, Math.sin(a) * v, r2, .9 + Math.random() * .3); }
      } else if (tur === "sogut") {
        n = 80; for (i = 0; i < n; i++) { a = Math.random() * 6.2832; v = S * .8 * (.35 + .65 * Math.random()); parca(x, y, Math.cos(a) * v, Math.sin(a) * v - 30, 2, 2 + Math.random() * .7, { g: 120, s: .965, iz: .1, k: 1.3 }); }
      } else if (tur === "kalp") {
        n = 64; for (i = 0; i < n; i++) { a = i / n * 6.2832; var kx = 16 * Math.pow(Math.sin(a), 3), ky = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)); parca(x, y, kx / 17 * S, ky / 17 * S, 1, 1.5 + Math.random() * .2, { g: 26, s: .95, kirp: false }); }
      } else if (tur === "yildiz") {
        var d = Math.random() * 6.2832; n = 70;
        for (i = 0; i < n; i++) { var u = i / n * 10, k0 = Math.floor(u), f = u - k0, a0 = d + k0 * .62832, a1 = a0 + .62832, R0 = k0 % 2 ? .42 : 1, R1 = k0 % 2 ? 1 : .42; parca(x, y, (Math.cos(a0) * R0 * (1 - f) + Math.cos(a1) * R1 * f) * S, (Math.sin(a0) * R0 * (1 - f) + Math.sin(a1) * R1 * f) * S, r, 1.45, { g: 26, s: .95, kirp: false }); }
      } else {
        n = Math.round((tam ? 130 : 100) * (guc || 1));
        for (i = 0; i < n; i++) { a = Math.random() * 6.2832; v = S * Math.sqrt(.12 + .88 * Math.random()); parca(x, y, Math.cos(a) * v, Math.sin(a) * v, tur === "cift" && v < S * .62 ? r2 : r, 1.1 + Math.random() * .6, { cit: tur === "citir" && i % 2 === 0 }); }
      }
    }
    this.patla = patla;
    this.kivilcim = function (x, y, n) { // fitil ucundan saçılan kısa ömürlü kıvılcımlar
      if (!gorunur) return;
      for (var i = 0; i < n; i++) { var a = Math.random() * 6.2832, v = 40 + Math.random() * 190; parca(x, y, Math.cos(a) * v, Math.sin(a) * v - 50, [6, 2, 3, 6][Math.floor(Math.random() * 4)], .25 + Math.random() * .45, { k: 1.5, g: 260, s: .94, iz: .035 }); }
      basla();
    };
    this.at = function (x1, y1, r, tur, guc, x0) { // fişek aşağıdan (x0) hedefe (x1, y1) çıkar, orada patlar
      if (r == null) r = Math.floor(Math.random() * RENK.length);
      fisek.push({ x0: x0 != null ? x0 : x1 + (Math.random() - .5) * W * .22, y0: Hh + 6, x1: x1, y1: y1, t: 0, T: .55 + Math.random() * .3 + (Hh - y1) / 2200, r: r, tur: tur || TUR[Math.floor(Math.random() * TUR.length)], guc: guc || 1 });
      basla();
    };
    this.rastgele = function (guc) { self.at(W * (.07 + .86 * Math.random()), Hh * (tam ? .13 + .5 * Math.random() : .1 + .42 * Math.random()), null, null, guc); };
    this.oto = function (ac) { oto = ac ? .4 : 0; if (ac) basla(); };
    this.gorunur = function (v) { gorunur = v; if (v) basla(); };
    this.bos = function () { return !fisek.length && !par.length && !cak.length; };
    this.olcu = function () { return [W, Hh]; };

    function basla() { if (calis || !gorunur) return; calis = true; son = 0; requestAnimationFrame(kare); }
    function kare(z) {
      if (!gorunur) { calis = false; return; }
      var dt = son ? Math.min(.05, (z - son) / 1000) : .016; son = z;
      var ak = acik(), ti = ak ? 1 : 0, i, p, f, hale = par.length < SINIR * .75;
      if (oto) { oto -= dt; if (oto <= 0) { oto = azalt ? 3.4 + Math.random() * 2 : .75 + Math.random() * 1.5; if (par.length < SINIR * .6) { self.rastgele(); if (!azalt && Math.random() < .3) self.rastgele(.8); } } }
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, Hh);
      c.globalCompositeOperation = ak ? "source-over" : "lighter"; c.lineCap = "round";
      // patlama anındaki parıltı
      for (i = cak.length - 1; i >= 0; i--) {
        f = cak[i]; f.t -= dt; if (f.t <= 0) { cak.splice(i, 1); continue; }
        var kr = RENK[f.r][ti], gr = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.R);
        var fa = f.t / .28 * (ak ? .22 : .3); gr.addColorStop(0, "rgba(" + kr + "," + fa.toFixed(3) + ")"); gr.addColorStop(.35, "rgba(" + kr + "," + (fa * .35).toFixed(3) + ")"); gr.addColorStop(1, "rgba(" + kr + ",0)");
        c.fillStyle = gr; c.beginPath(); c.arc(f.x, f.y, f.R, 0, 6.2832); c.fill();
      }
      // yükselen fişekler
      for (i = fisek.length - 1; i >= 0; i--) {
        f = fisek[i]; f.t += dt; var u = Math.min(1, f.t / f.T), e = 1 - Math.pow(1 - u, 2.2), x = f.x0 + (f.x1 - f.x0) * u, y = f.y0 + (f.y1 - f.y0) * e;
        if (Math.random() < .8) parca(x + (Math.random() - .5) * 2, y, (Math.random() - .5) * 26, 30 + Math.random() * 50, 3, .3 + Math.random() * .25, { k: 1.1, g: 40, iz: .02, kirp: false });
        c.fillStyle = "rgba(" + RENK[3][ti] + ",1)"; c.beginPath(); c.arc(x, y, 1.8, 0, 6.2832); c.fill();
        if (u >= 1) { fisek.splice(i, 1); patla(f.x1, f.y1, f.r, f.tur, f.guc); }
      }
      // kıvılcımlar
      var dr = Math.pow(.955, dt * 60);
      for (i = par.length - 1; i >= 0; i--) {
        p = par[i]; p.t -= dt;
        if (p.t <= 0) { if (p.cit) for (var j = 0; j < 3; j++) { var a = Math.random() * 6.2832; parca(p.x, p.y, Math.cos(a) * 60, Math.sin(a) * 60, 3, .22 + Math.random() * .2, { k: 1, g: 20, iz: .03 }); } par.splice(i, 1); continue; }
        var s = p.s === .955 ? dr : Math.pow(p.s, dt * 60); p.vx *= s; p.vy = p.vy * s + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        var o = p.t / p.T, al = o > .5 ? 1 : o * 2; if (p.kirp && o < .4 && Math.random() < .35) al *= .25;
        var kl = p.k * (.55 + .45 * o), rk = RENK[p.r][ti];
        c.beginPath(); c.moveTo(p.x - p.vx * p.iz, p.y - p.vy * p.iz); c.lineTo(p.x, p.y + .01);
        if (!ak && hale && p.T - p.t > .12) { c.strokeStyle = "rgba(" + rk + "," + (al * .2).toFixed(3) + ")"; c.lineWidth = kl * 3.6; c.stroke(); } // hale
        c.strokeStyle = "rgba(" + rk + "," + al.toFixed(2) + ")"; c.lineWidth = kl; c.stroke();
      }
      if (oto || !self.bos()) requestAnimationFrame(kare); else { calis = false; c.clearRect(0, 0, W, Hh); }
    }
  }

  // ---- başlığın arkasındaki sahne: gökyüzünün içine, tepelerin arkasına ----
  var gok = document.getElementById("gok"), arka = null, fitil = null;
  if (gok) {
    var tv = document.createElement("canvas"); tv.id = "yyT"; gok.insertBefore(tv, gok.querySelector(".gkT"));
    arka = new Sahne(tv, false); setTimeout(function () { arka.oto(true); }, azalt ? 0 : SAHNE); // fişekler yıl değişince başlar
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { arka.gorunur(e[e.length - 1].isIntersecting); }).observe(gok);
    // dokununca: üç dileğin renginde üç fişek parmağın olduğu yere koşar ("peşinizi bırakmasın")
    var sayildi = false;
    ust.addEventListener("click", function (e) {
      if (e.target.closest("a, button, input, select, textarea, .clock, .datec, .kayan, .yeniS")) return;
      var r = tv.getBoundingClientRect(), x = e.clientX - r.left, y = Math.min(e.clientY - r.top, r.height - 70), w = arka.olcu()[0];
      if (y < 0) return;
      [0, 1, 2].forEach(function (k) { setTimeout(function () { arka.at(x + (k - 1) * 16, y + Math.abs(k - 1) * 10, k, ["kure", "kalp", "yildiz"][k], .9, w * (.15 + .35 * k)); }, k * 130); });
      if (!sayildi && window.Rapor && Rapor.bolum) { sayildi = true; Rapor.bolum("havai-fisek"); }
    });
    // rakam değişirken: değişen rakamın üstünde kısa bir kıvılcım yağmuru ve küçük bir patlama. Süre yilbasi.css'teki yyDus ile aynı (2,3 sn).
    var izNo = 0;
    fitil = function () {
      if (azalt) return;
      var no = ++izNo;
      setTimeout(function () {
        var d = kutu.querySelector(".yyY .dg"), t0 = performance.now(); if (no !== izNo || !d) return;
        var a = d.getBoundingClientRect(), r = tv.getBoundingClientRect(), x = a.left - r.left + a.width / 2, y = a.top - r.top + a.height * .52;
        arka.patla(x, y, 2, "citir", .5);
        (function adim(z) { if (no !== izNo || z - t0 > 420) return; arka.kivilcim(x + (Math.random() - .5) * a.width * .6, y + (Math.random() - .5) * a.height * .4, 4); requestAnimationFrame(adim); })(t0);
      }, 2300);
    };
    fitil();
    // yeni rakam yerine oturunca yılın iki yanında iki küçük patlama
    if (!azalt) setTimeout(function () {
      var y = kutu.querySelector(".yyY"); if (!y) return;
      var a = y.getBoundingClientRect(), r = tv.getBoundingClientRect();
      arka.patla(a.left - r.left + a.width * .86, a.top - r.top + a.height * .5, 2, "citir", .75);
      arka.patla(a.left - r.left + a.width * .1, a.top - r.top + a.height * .4, 3, "kure", .55);
    }, SAHNE);
  }

  // ---- büyük gösteri: bütün ekranda, dokunmayı engellemeden ----
  function gosteri(sure) {
    if (azalt || document.getElementById("yyTam")) return;
    var t = document.createElement("canvas"); t.id = "yyTam"; t.setAttribute("aria-hidden", "true"); document.body.appendChild(t);
    var s = new Sahne(t, true), bas = Date.now(), ar = sure > 7 ? 320 : 430;
    (function sira() {
      var g = (Date.now() - bas) / 1000;
      if (g < sure - 1.6) { s.rastgele(1); if (Math.random() < .45) s.rastgele(.8); setTimeout(sira, ar * (.6 + Math.random() * .8)); return; }
      // final: beş fişek yan yana, ortada kalp
      var o = s.olcu(), W = o[0], Hh = o[1];
      [.14, .32, .5, .68, .86].forEach(function (x, k) { setTimeout(function () { s.at(W * x, Hh * (.3 - .1 * Math.sin(k / 4 * Math.PI)), [0, 4, 1, 5, 2][k], k === 2 ? "kalp" : ["kure", "halka", "", "yildiz", "citir"][k], 1.25, W * (.3 + .1 * k)); }, k * 110); });
      setTimeout(function bitir() { if (!s.bos()) return void setTimeout(bitir, 300); t.className = "bit"; setTimeout(function () { t.remove(); }, 1000); }, 1200);
    })();
  }
  var oynadi = false; try { oynadi = sessionStorage.getItem("yyG") === String(YIL); } catch (e) {}
  if (!oynadi || /[?&]yy=1(&|$)/.test(location.search)) {
    try { sessionStorage.setItem("yyG", String(YIL)); } catch (e) {}
    setTimeout(function () { if (!document.hidden) gosteri(5.2); }, SAHNE + 100); // önce yıl değişir; kutlama ondan sonra
  }
  // gece yarısı sayfa açıksa: yıl değişimi sahnesi ve büyük gösteri baştan oynar
  function geceYarisi() {
    var y = kutu.querySelector(".yyY"); if (y) y.parentNode.replaceChild(y.cloneNode(true), y); if (fitil) fitil(); // sahne baştan oynar: eski yıl gelir, rakam değişir
    setTimeout(function () { gosteri(9); }, azalt ? 0 : SAHNE);
  }
})();
