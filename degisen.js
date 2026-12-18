/* degisen.js — ana sayfada "✨ Sen yokken" kartı (22 Kasım 2026).
   Son bakışından bu yana: yeni kampanyalar, İş Bankası haberleri, Resmî Gazete özetleri, PPK kararı, dolar ve gram altındaki değişim;
   ayrıca takibe aldığın kampanyalardan bitmesine 3 gün kalanlar ve gerçekleşen fiyat alarmları.
   Karşılaştırma için gereken küçük özet YALNIZCA bu cihazda tutulur ("senYokken"); hiçbir yere gönderilmez, ziyaret sayılmaz.
   Veriler sitenin kendi dosyalarından (Ortak.json aynı dosyayı sayfada tek kez indirir). */
(function () {
  var kart = document.getElementById("dgs"); if (!kart || !window.Ortak) return;
  var KEY = "senYokken", PENCERE = 30 * 60e3;
  var esc = Ortak.esc; // ortak.js
  var nf = function (v, d) { return Number(v).toLocaleString("tr-TR", { minimumFractionDigits: d, maximumFractionDigits: d }); };
  var gunTR = function (once) { return new Date(Date.now() + 3 * 3600e3 - (once || 0) * 864e5).toISOString().slice(0, 10); }; // İstanbul günü
  var bugun = gunTR(0);
  var kalan = function (g) { return Math.round((new Date(g + "T12:00:00") - new Date(bugun + "T12:00:00")) / 864e5); };
  var oku = function () { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { return null; } };
  var yaz = function (o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} };
  var son = function (a) { if (!Array.isArray(a)) return null; for (var i = a.length - 1; i >= 0; i--) if (typeof a[i] === "number" && a[i] > 0) return a[i]; return null; };
  var al = function (u) { return Ortak.json(u).catch(function () { return null; }); };

  // Kampanyalar sayfasındaki "aynı kampanya" anahtarıyla aynı: iki sitede birden çıkan kampanya bir kez sayılır
  var kucuk = function (t) { return (t || "").toLocaleLowerCase("tr").replace(/[’'`]/g, "").replace(/[çğıöşüâîû]/g, function (h) { return { ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u" }[h]; }); };
  var anahtar = function (k) { return k.es || kucuk(k.baslik).replace(/[^a-z0-9%]/g, ""); };
  function kampanyalar(K) {
    var L = [], gor = {};
    ["isbank", "maximum", "maximiles"].forEach(function (kay) {
      var S = (K && K[kay]) || {};
      Object.keys(S).forEach(function (sg) {
        var v = S[sg] || {}, A = v.kampanyalar || [].concat.apply([], (v.kategoriler || []).map(function (c) { return c.kampanyalar || []; }));
        A.forEach(function (k) { if (k && k.url && !gor[k.url] && (!k.bitis || k.bitis >= bugun)) { gor[k.url] = 1; L.push(k); } });
      });
    });
    return L;
  }
  function zaman(t) {
    var d = new Date(t), g = new Date(t + 3 * 3600e3).toISOString().slice(0, 10), s = d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }).replace(":", "."); // TDK: 18.29
    if (g === bugun) return "bugün " + s;
    if (g === gunTR(1)) return "dün " + s;
    var n = Math.round((new Date(bugun) - new Date(g)) / 864e5);
    return n < 7 ? n + " gün önce" : d.toLocaleDateString("tr-TR", { day: "numeric", month: "long" });
  }
  // Oranın neye göre olduğu yanında yazsın (18 Aralık 2026): "18.29'dan beri", "dün 18.40'tan beri", "son 3 günde", "8 Aralık'tan beri".
  // Ek, saatin okunuşuna göre: yirmi dokuz-dan, kırk-tan, beş-ten; tam saatte saatin kendisi okunur (18.00 → on sekiz-den)
  function denEki(n) {
    var b = n % 10;
    if (n === 0) return "dan";
    return b ? ["", "den", "den", "ten", "ten", "ten", "dan", "den", "den", "dan"][b] : { 10: "dan", 20: "den", 30: "dan", 40: "tan", 50: "den" }[n];
  }
  function beri(t) {
    var g = new Date(t + 3 * 3600e3).toISOString().slice(0, 10), n = Math.round((new Date(bugun) - new Date(g)) / 864e5);
    if (n <= 1) {
      var s = new Date(t).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }).replace(":", "."), p = s.split(".");
      return (n === 1 ? "dün " : "") + s + "'" + denEki(+p[1] || +p[0]) + " beri";
    }
    if (n < 7) return "son " + n + " günde";
    var d = new Date(t);
    return d.toLocaleDateString("tr-TR", { day: "numeric", month: "long" }) + "'" + ["tan", "tan", "tan", "dan", "tan", "dan", "dan", "tan", "den", "den", "dan", "tan"][d.getMonth()] + " beri";
  }
  function fark(ad, ik, a, b, d, href, neye) {
    if (!(a > 0) || !(b > 0)) return "";
    var f = (b - a) / a * 100; if (Math.abs(f) < 0.2) return "";
    return '<a href="' + href + '">' + ik + " " + ad + " <b>" + nf(b, d) + '</b> <span class="' + (f > 0 ? "u" : "d") + '">' + (f > 0 ? "▲" : "▼") + " %" + nf(Math.abs(f), 1) + "</span><small>" + esc(neye) + "</small></a>";
  }

  Promise.all([al("isbank/kampanya_hepsi.json"), al("gazete/index.json"), al("data/ppk.json"), al("data/piyasa.json"), al("isbank/haberler.json"), Ortak.gunlukKur().catch(function () { return {}; })]).then(function (R) {
    var KL = kampanyalar(R[0]), GZ = Array.isArray(R[1]) ? R[1] : (R[1] && (R[1].gunler || R[1].dates)) || [], PPK = R[2] || {}, P = R[3] || {}, K = R[5] || {};
    var yakin = gunTR(14);
    // İş Bankası haberleri (27 Kasım 2026): son 14 günün haberleri; önceki bakışta olmayanlar "yeni" sayılır
    var HB = ((R[4] && R[4].haberler) || []).filter(function (h) { return h && h.tarih && h.tarih >= yakin && (h.url || h.baslik); });
    var hbKim = function (h) { return h.url || h.baslik; };
    var hbCip = function (n) { return '<a href="isbank.html#haberler">📰 <b>' + n + "</b> yeni İş Bankası haberi</a>"; };
    var YK = KL.filter(function (k) { return k.ilk && k.ilk > "2000-01-01" && k.ilk >= yakin; });
    var cur = {
      t: Date.now(),
      gor: YK.map(function (k) { return k.url; }),
      gk: YK.map(anahtar).filter(function (a, i, A) { return A.indexOf(a) === i; }),
      gz: GZ.slice().sort().pop() || "",
      ppk: (PPK.last && PPK.last.date) || "",
      usd: K.usd ? K.usd.v : son(P.usd), xau: K.gra ? K.gra.v : son(P.xau), // Piyasa kutusuyla aynı fiyat (Ortak.gunlukKur)
      hb: R[4] ? HB.map(hbKim) : null
    };
    if (!R[0]) cur.gor = null; // veri alınamadıysa "yeni" sayılmasın
    var st = oku() || {}, base = null;
    if (!st.son) st.son = cur;
    else if (cur.t - st.son.t > PENCERE) { st.once = st.son; st.son = cur; }
    else { var t0 = st.son.t; st.son = cur; st.son.t = t0; if (!R[0] && st.once) { st.son.gor = st.once.gor; st.son.gk = st.once.gk; } if (!R[4] && st.once) st.son.hb = st.once.hb; }
    base = st.once || null;
    yaz(st);

    var cip = [], sat = [];
    if (base) {
      // Yeni sayılan kampanyalar: önceki bakışta görülmemiş olanlar (aynı kampanya iki sitedeyse bir kez).
      // Bağlantı tam bu kampanyaları açar (Kampanyalar › "Sen yokken gelenler"); sayfadaki bölüm seçimi (Bireysel/Ticari) karışmaz.
      if (cur.gor && base.gor) {
        var onceU = {}, onceA = {}; base.gor.forEach(function (u) { onceU[u] = 1; }); (base.gk || []).forEach(function (a) { onceA[a] = 1; });
        var YL = YK.filter(function (k) { return base.gk ? !onceA[anahtar(k)] : !onceU[k.url]; }), gA = {};
        YL = YL.filter(function (k) { var a = anahtar(k); if (gA[a]) return false; gA[a] = 1; return true; });
        if (YL.length) {
          try { sessionStorage.setItem("senYokkenK", JSON.stringify(YL.map(function (k) { return k.url; }))); } catch (e) {}
          cip.push('<a href="isbank.html#senyokken">🎁 <b>' + YL.length + "</b> yeni kampanya</a>");
        }
      }
      if (cur.hb && base.hb) {
        var onceH = {}; base.hb.forEach(function (u) { onceH[u] = 1; });
        var nH = cur.hb.filter(function (u) { return !onceH[u]; }).length;
        if (nH) cip.push(hbCip(nH));
      }
      if (cur.gz && base.gz && cur.gz > base.gz) {
        var n = GZ.filter(function (g) { return g > base.gz; }).length;
        cip.push('<a href="gazete.html">📜 <b>' + n + "</b> yeni Resmî Gazete özeti</a>");
      }
      if (cur.ppk && base.ppk && cur.ppk > base.ppk && PPK.last) {
        var c = Number(PPK.last.change) || 0;
        cip.push('<a href="takvim.html">🏦 PPK kararı: <b>%' + esc(String(PPK.last.rate).replace(".", ",")) + "</b>" + (c ? " (" + (c > 0 ? "+" : "−") + nf(Math.abs(c) * 100, 0) + " baz puan)" : " (değişmedi)") + "</a>");
      }
      var f1 = fark("Dolar", "💵", base.usd, cur.usd, 2, "piyasa.html", beri(base.t)), f2 = fark("Gram altın", "🥇", base.xau, cur.xau, 0, "piyasa.html", beri(base.t));
      if (f1) cip.push(f1); if (f2) cip.push(f2);
    } else {
      // 27 Kasım 2026: bu cihazda karşılaştıracak önceki bakış yoksa (ilk açılış, yeni cihaz) kart boş kalmaz: "Dünden beri" gösterilir
      var dun = gunTR(1), gA2 = {};
      var DL = KL.filter(function (k) { return k.ilk && k.ilk >= dun; }).filter(function (k) { var a = anahtar(k); if (gA2[a]) return false; gA2[a] = 1; return true; });
      if (DL.length) {
        try { sessionStorage.setItem("senYokkenK", JSON.stringify(DL.map(function (k) { return k.url; }))); } catch (e) {}
        cip.push('<a href="isbank.html#senyokken">🎁 <b>' + DL.length + "</b> yeni kampanya</a>");
      }
      var nD = HB.filter(function (h) { return h.tarih >= dun; }).length;
      if (nD) cip.push(hbCip(nD));
      if (cur.gz && cur.gz >= dun) cip.push('<a href="gazete.html#' + esc(cur.gz) + '">📜 ' + (cur.gz === bugun ? "Bugünkü" : "Dünkü") + " Resmî Gazete özeti</a>");
      if (cur.ppk && cur.ppk >= dun && PPK.last) {
        var c2 = Number(PPK.last.change) || 0;
        cip.push('<a href="takvim.html">🏦 PPK kararı: <b>%' + esc(String(PPK.last.rate).replace(".", ",")) + "</b>" + (c2 ? " (" + (c2 > 0 ? "+" : "−") + nf(Math.abs(c2) * 100, 0) + " baz puan)" : " (değişmedi)") + "</a>");
      }
      // Düne göre değişim, Piyasa kutusu ve kur bandıyla aynı kaynaktan (Ortak.gunlukKur)
      var dune = function (ad, ik, x, d) { return x ? fark(ad, ik, x.v / (1 + x.c / 100), x.v, d, "piyasa.html", "düne göre") : ""; };
      var g1 = dune("Dolar", "💵", K.usd, 2), g2 = dune("Gram altın", "🥇", K.gra, 0);
      if (g1) cip.push(g1); if (g2) cip.push(g2);
      if (st.kapatG === bugun) cip = []; // bugün kapatıldıysa yeniden çıkmaz
    }
    // Takipteki kampanyalar: bitmesine 3 gün ya da daha az kalanlar
    var T = []; try { T = JSON.parse(localStorage.getItem("kmpTakip") || "[]") || []; } catch (e) {}
    T.filter(function (x) { return x && x.s && /^https:\/\//.test(x.u || "") && kalan(x.s) >= 0 && kalan(x.s) <= 3; }).sort(function (a, b) { return a.s.localeCompare(b.s); }).slice(0, 3).forEach(function (x) {
      var g = kalan(x.s);
      sat.push('<a class="dgsS" href="' + esc(x.u) + '" target="_blank" rel="noopener"><span class="i" aria-hidden="true">⏰</span><span>' + esc(x.b) + "<small>" + (g === 0 ? "Bugün son gün" : g === 1 ? "Yarın son gün" : "Son " + (g + 1) + " gün") + " · takibe aldığın kampanya ↗</small></span></a>");
    });
    // Fiyat alarmları: yeni gerçekleşenler + son 24 saatte gerçekleşmiş olanlar
    if (window.KurAlarm) {
      KurAlarm.kontrol(P);
      KurAlarm.oku().filter(function (a) { return a.cal && Date.now() - a.cal < 864e5; }).slice(0, 3).forEach(function (a) {
        var v = KurAlarm.V.filter(function (x) { return x[0] === a.k; })[0]; if (!v) return;
        sat.push('<a class="dgsS alr" href="piyasa.html#alarm"><span class="i" aria-hidden="true">🔔</span><span>' + esc(v[2] + " " + nf(a.e, Number(a.e) % 1 === 0 ? 0 : Math.min(v[4], 2)) + " " + v[3] + (a.y === "ust" ? " seviyesinin üstüne çıktı" : " seviyesinin altına indi")) +
          "<small>" + (a.calD ? "Şu an " + nf(a.calD, v[4]) + " " + v[3] + " · " : "") + "fiyat alarmın ›</small></span></a>");
      });
    }
    if (st.kapat && st.once && st.kapat === st.once.t) cip = []; // bu turun değişiklikleri kapatıldı
    if (st.kapatG === bugun) sat = [];                          // hatırlatmalar bugün için kapatıldı
    if (!cip.length && !sat.length) return;
    kart.innerHTML = '<div class="dgsB"><h3>' + (cip.length ? (base ? "✨ Sen yokken<small>son bakışın " + esc(zaman(base.t)) + "</small>" : "✨ Dünden beri<small>dün ve bugün gelenler</small>") : "⏰ Hatırlatmalar") + "</h3>" +
      '<button type="button" class="dgsX" aria-label="Kartı kapat">✕</button></div>' +
      (cip.length ? '<div class="dgsC">' + cip.join("") + "</div>" : "") + sat.join("") +
      '<p class="dgsN">🔒 Karşılaştırma yalnızca bu cihazda yapılır.</p>';
    kart.hidden = false;
    kart.querySelector(".dgsX").onclick = function () {
      var s2 = oku() || {}; s2.kapat = s2.once ? s2.once.t : 0; s2.kapatG = bugun; yaz(s2);
      kart.classList.add("kapan"); setTimeout(function () { kart.hidden = true; kart.classList.remove("kapan"); }, 220);
    };
    kart.addEventListener("click", function (e) { var a = e.target.closest("a"); if (a && window.Rapor) Rapor.bolum("sen-yokken"); });
  });
})();
