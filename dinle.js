/* dinle.js — "Sabah brifingini dinle" (27 Aralık 2026). Yalnızca ana sayfada, "Sabah brifingi" başlığının yanında çalışır.
   Açılış kartında o an ne yazıyorsa onu okur (anasayfa.js'nin çizdiği satırlar); kendisi veri çekmez, bilgi eklemez.
   Ses telefonun ya da bilgisayarın kendi okuma sesidir: dış hizmet, ses dosyası, kayıt yok.
   Bilinen sınırlar: Türkçe ses yüklü değilse okumaz, nasıl yükleneceğini söyler. Android'de ekran kilitlenince ya da başka uygulamaya geçince
   ses kesilebilir; bunun için okurken ekran açık tutulur (Wake Lock), kesilirse kaldığı cümleden devam edilir.
   Android'de speechSynthesis.pause() konuşmayı bitirir; bu yüzden "duraklat" = sus + kaldığı cümleyi hatırla.
   Görünüm: dinle.css (buradan yüklenir). */
(function () {
  "use strict";
  var K = document.getElementById("acilis"), row = document.getElementById("aclRow"), bol = row && row.closest(".mnB"), h2 = bol && bol.querySelector("h2");
  if (!K || !h2) return;

  // ================= 1) Yazıyı söze çevirme =================
  var BIR = ["", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz"], ON = ["", "on", "yirmi", "otuz", "kırk", "elli", "altmış", "yetmiş", "seksen", "doksan"];
  var SIRAB = ["", "birinci", "ikinci", "üçüncü", "dördüncü", "beşinci", "altıncı", "yedinci", "sekizinci", "dokuzuncu"], SIRAO = ["", "onuncu", "yirminci", "otuzuncu", "kırkıncı", "ellinci", "altmışıncı", "yetmişinci", "sekseninci", "doksanıncı"];
  function sira(n) { n = +n; if (!n || n > 99) return n + "."; var o = Math.floor(n / 10), b = n % 10; return b ? (o ? ON[o] + " " : "") + SIRAB[b] : SIRAO[o]; }
  var HARF = { A: "a", B: "be", C: "ce", Ç: "çe", D: "de", E: "e", F: "fe", G: "ge", Ğ: "yumuşak ge", H: "he", I: "ı", İ: "i", J: "je", K: "ka", L: "le", M: "me", N: "ne", O: "o", Ö: "ö", P: "pe", R: "re", S: "se", Ş: "şe", T: "te", U: "u", Ü: "ü", V: "ve", Y: "ye", Z: "ze" };
  // Kısaltma harf harf okunur; ek ince ünlüyle başlıyorsa K "ke" (KVKK'nin), değilse "ka" (BDDK'ya) denir
  function harfle(k, ek) { var ince = /^['’][^aıoueiöü]*[eiöü]/.test(ek || ""); return k.split("").map(function (h) { return h === "K" && ince ? "ke" : HARF[h] || h; }).join(" ") + (ek || ""); }
  var ACIK = { PPK: "Para Politikası Kurulu", TCMB: "Merkez Bankası", USD: "dolar", EUR: "euro", GBP: "sterlin", BM: "Birleşmiş Milletler" }; // ek almamışsa açık adı okunur
  var HARFLI = /^(AYM|VUK|ATM|ÖTV|SMS|SEDDK|TBMM|AŞ|ABD|AB|EFT|OSB|AOF|AKD|TÜFE|ÜFE)$/, SOZCUK = /^(TÜFE|ÜFE)$/; // ünlüsü olduğu hâlde harf harf okunanlar (TÜFE/ÜFE sözcük gibi)
  var LIRA = { "": "lira", ye: "liraya", yi: "lirayı", nin: "liranın", den: "liradan", de: "lirada", lik: "liralık", dir: "liradır" };
  var tamSayi = function (s) { return s.replace(/\./g, ""); };
  function ondalik(t, k) { // "0,09" bazı seslerde "sıfır virgül dokuz" okunuyor; baştaki sıfırlar açıkça yazılır
    if (/^0+$/.test(k)) return t; var m = /^(0*)(\d+)$/.exec(k); return (m[1] ? (BIR[+t] || (+t === 0 ? "sıfır" : t)) : t) + (m[1] ? " virgül " + m[1].split("").map(function () { return "sıfır"; }).join(" ") + " " + (BIR[+m[2]] || +m[2]) : "," + k);
  }
  function para(simge, tam, kr) { var a = simge === "₺" ? ["lira", "kuruş"] : simge === "$" ? ["dolar", "sent"] : ["euro", "sent"]; kr = kr ? +(kr + "0").slice(0, 2) : 0; return tamSayi(tam) + " " + a[0] + (kr ? " " + kr + " " + a[1] : ""); }

  function soz(t) {
    t = " " + String(t || "").replace(/\u00a0/g, " ") + " ";
    t = t.replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}\uFE0F\u200D\u20E3]/gu, " ").replace(/[“”„"«»]/g, "").replace(/[▲▼◆✦•]/g, " ");
    t = t.replace(/([₺$€])\s?(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?/g, function (_, s, a, b) { return para(s, a, b); });
    t = t.replace(/A\.\s?Ş\.\s?['’]?(nin|ye|yi|den|de)?/g, function (_, e) { return "anonim şirketi" + ({ nin: "nin", ye: "ne", yi: "ni", den: "nden", de: "nde" }[e] || ""); });
    t = t.replace(/\(\s*(?:Sıra )?No\s*:\s*/gi, "(numara ").replace(/\bNo\s*:\s*/g, "numara ").replace(/Sayı\s*:\s*/g, "sayı ").replace(/Karar\s*:\s*/g, "karar ");
    t = t.replace(/(\d)\/(\d)/g, "$1 bölü $2").replace(/\s*\/\s*/g, ", ");
    t = t.replace(/\b\d{1,3}(?:\.\d{3})+\b/g, tamSayi);                       // 1.250.000 → 1250000
    t = t.replace(/\b(\d{1,2})\.(\d{1,2})\.(\d{1,2})\b/g, "$1 nokta $2 nokta $3"); // sürüm numarası
    t = t.replace(/İşCep (\d+)\.(\d+)(?![.\d])/g, "İşCep $1 nokta $2").replace(/ · /g, ". ");
    t = t.replace(/\b0,5(?=\s(?:iş )?gün)/g, "yarım").replace(/\b(\d+),5(?=\s(?:iş )?gün)/g, "$1 buçuk");
    t = t.replace(/%\s?(\d+),(\d+)/g, function (_, a, b) { return "yüzde " + ondalik(a, b); }).replace(/%\s?(?=\d)/g, "yüzde ");
    t = t.replace(/\b(\d+),(0\d+)\b/g, function (_, a, b) { return ondalik(a, b); });
    t = t.replace(/\b(\d{1,2})\.(?=\s[a-zçğıöşü])/g, function (_, n) { return sira(n); });  // 4. çeyrek → dördüncü çeyrek
    t = t.replace(/(\d)\s?Mn\b/g, "$1 milyon").replace(/(\d)\s?Mr\b/g, "$1 milyar").replace(/\bbp\b/g, "baz puan");
    t = t.replace(/(^|[^A-Za-zÇĞİÖŞÜçğıöşü])TL(?:['’]?(ye|yi|nin|den|de|lik|dir))?(?![A-Za-zÇĞİÖŞÜçğıöşü])/g, function (_, o, e) { return o + LIRA[e || ""]; });
    t = t.replace(/(^|[^A-Za-zÇĞİÖŞÜçğıöşü])([A-ZÇĞİÖŞÜ]{2,6})(['’][a-zçğıöşü]+)?(?![A-Za-zÇĞİÖŞÜçğıöşü])/g, function (h, o, k, e) {
      if (ACIK[k] && !e) return o + ACIK[k];
      if (SOZCUK.test(k)) return h;
      return HARFLI.test(k) || !/[AEIİOÖUÜ]/.test(k) ? o + harfle(k, e) : h;
    });
    t = t.replace(/İşCep/g, "İş Cep").replace(/\s?&\s?/g, " ve ").replace(/\+(\d)/g, "artı $1");
    t = t.replace(/\s*[›→]\s*/g, ", ").replace(/\s[–—-]\s/g, ", ").replace(/\s*\(\s*/g, ", ").replace(/\s*\)/g, ",").replace(/…/g, ",");
    t = t.replace(/\s+/g, " ").replace(/\s+([,.;:?!])/g, "$1").replace(/,(?:\s*,)+/g, ",").replace(/([.?!:;]),/g, "$1").replace(/,\s*([.?!:;])/g, "$1").replace(/^[\s,.;:]+|[\s,;:]+$/g, "");
    return t;
  }
  // Cümle: baş harf büyük, sonda nokta
  function cumle(t) { t = soz(t); if (!t) return ""; t = t.charAt(0).toLocaleUpperCase("tr") + t.slice(1); return /[.?!]$/.test(t) ? t : t + "."; }

  // ================= 2) Karttaki satırlardan okuma listesi =================
  var yaz = function (e) { return e ? e.textContent.replace(/\s+/g, " ").trim() : ""; };
  function satirOku(a) { // satırın ana yazısı ve altındaki küçük notlar ayrı ayrı
    var x = a.querySelector(".x"), c = x.cloneNode(true), k = [].map.call(c.querySelectorAll("small"), function (s) { return s; });
    k.forEach(function (s) { s.remove(); }); [].forEach.call(c.querySelectorAll(".aclBar"), function (s) { s.remove(); });
    return { ana: yaz(c), kucuk: k.map(yaz), kEl: k };
  }
  function liste() {
    var L = [], ekle = function (ad, el, c) { c = c.map(cumle).filter(Boolean); if (c.length) L.push({ ad: ad, el: el, c: c }); };
    [].forEach.call(document.querySelectorAll("#aclSat .aclS"), function (a) {
      var s = satirOku(a), h = a.getAttribute("href") || "", c = [];
      if (/^gunce/.test(h)) { // çeyrek + (varsa) kendi hedefleri: "Kredi 5/10" → "Kredi: hedef 10, gerçekleşen 5"
        c.push(s.ana.replace(/^(\d\. çeyrek):/, "$1, "));
        s.kEl.forEach(function (k) {
          [].forEach.call(k.querySelectorAll("b"), function (b) { // <small>🎯 Kredi <b>5/10</b> · Mevduat <b>7,3 Mn/12,5 Mn</b></small>
            var ad = (b.previousSibling && b.previousSibling.textContent || "").replace(/🎯/g, "").replace(/^\s*·\s*/, "").trim(), m = b.textContent.split("/");
            if (ad && m.length === 2) c.push(ad + ", hedef " + m[1] + ", gerçekleşen " + m[0]);
          });
        });
        ekle("Çeyrek", a, c); if (L.length && L[L.length - 1].el === a) L[L.length - 1].kisisel = 1;
      } else if (/^gazete/.test(h)) {
        c.push(/başlık$/.test(s.ana) ? s.ana + " var" : s.ana);
        s.kucuk.forEach(function (k) {
          if (/önemli atama$/.test(k)) { c.push("Ayrıca " + k.replace(/^\D+/, "") + " var"); return; }
          var m = /^(.*?)(?: · \+(\d+) başlık daha)?$/.exec(k); c.push(m[1]); if (m[2]) c.push(m[2] + " başlık daha var");
        });
        ekle("Resmî Gazete", a, c);
      } else if (/^isbank\.html#iscep/.test(h)) {
        var ip = /^Günün İşCep ipucu:/.test(s.ana);
        c.push(s.ana); s.kucuk.forEach(function (k) { k.split(" · ").forEach(function (p, i) { c.push((ip && !i ? "Yeri: " : "") + p.replace(/^📍\s*/, "")); }); });
        ekle(ip ? "Günün ipucu" : "İşCep", a, c);
      } else if (/^bolge/.test(h)) { return; // yalnızca bağlantı; okunacak bilgi yok
      } else if (/tcmb\.gov\.tr/.test(h)) {
        c.push(s.ana.replace(/^Sonraki PPK:/, "Sonraki PPK toplantısı:").replace(/^Bugün PPK/, "Bugün PPK"));
        s.kucuk.forEach(function (k) { k.split(" · ").forEach(function (p) { c.push(p.replace(/^kaynak /, "kaynak: ")); }); });
        ekle("PPK", a, c);
      } else if (/^takvim/.test(h)) {
        s.ana.split(" · ").forEach(function (p, i) { c.push(i === 0 && /^Hafta sonu/.test(p) ? "Bugün hafta sonu" + p.slice(10) : p.replace(/^sonraki iş günü (Pazartesi|Salı|Çarşamba|Perşembe|Cuma) (.+)$/i, "sonraki iş günü $2 $1")); });
        ekle("Takvim", a, c.concat(s.kucuk));
      } else ekle(s.ana.split(":")[0].slice(0, 24), a, [s.ana].concat(s.kucuk));
    });
    var kk = document.getElementById("aclK");
    if (kk && !kk.hidden) {
      var c = [].map.call(kk.querySelectorAll(".aclT"), function (t) {
        var n = yaz(t.querySelector(".n")), d = [].map.call(t.querySelectorAll(".sg button"), function (b) { return yaz(b.querySelector("b")) + " " + yaz(b).replace(/[\d.\s]+$/, "").replace(/^[^A-Za-zÇĞİÖŞÜçğıöşü]+/, "").toLocaleLowerCase("tr"); }).join(", ");
        return yaz(t.querySelector(".alt2")) + " " + n + (t.classList.contains("fk") ? " faiz ve kredi kampanyası var: " : " yeni kampanya geldi: ") + d;
      });
      ekle("Kampanyalar", kk, c);
    }
    var P = document.querySelector("#aclPy .aclP");
    if (P) {
      var don = yaz(P.querySelector(".aclSpB small")).split(" · ")[0], c2 = ["Döviz ve emtia, " + yaz(P.querySelector(".aclPB small")).replace(/\s*›$/, "") + (don ? ". Değişimler " + don : "")];
      var eski = yaz(P.querySelector(".ortakYas")); if (eski) c2.push(eski); // eskiyen veri işareti (Ortak.eski) sesli de söylenir
      [].forEach.call(P.querySelectorAll(".aclPG a"), function (a) {
        var ad = yaz(a.querySelector(".ad")).replace(/^[^A-Za-zÇĞİÖŞÜçğıöşü]+/, ""), i = a.querySelector("i"), y = yaz(i).replace(/[▲▼\s]/g, ""), br = yaz(a.querySelector(".br"));
        c2.push(({ Altın: "Altının", Gümüş: "Gümüşün", Platin: "Platinin", Paladyum: "Paladyumun", Petrol: "Petrolün" }[ad] || ad) + (/ons/.test(br) ? " onsu" : /varil/.test(br) ? " varili" : "") + " " + yaz(a.querySelector("b")) +
          (i && i.classList.contains("up") ? ", " + y + " arttı" : i && i.classList.contains("dn") ? ", " + y + " düştü" : ", değişmedi"));
      });
      ekle("Döviz ve emtia", document.getElementById("aclPy"), c2);
    }
    if (!L.length) return L;
    var d = new Date(), s2 = d.getHours();
    var AY = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"], GN = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
    L.unshift({ ad: "Merhaba", c: [(s2 >= 5 && s2 < 12 ? "Günaydın. " : "Merhaba. ") + "Bugün " + d.getDate() + " " + AY[d.getMonth()] + " " + GN[d.getDay()] + "."] });
    L.push({ ad: "Bitti", c: ["Brifing bu kadar."] });
    return L;
  }

  // ================= 3) Düğmeler =================
  var st = document.createElement("link"); st.rel = "stylesheet"; st.href = "dinle.css"; document.head.appendChild(st);
  var IK = { oynat: '<path d="M8 5.6v12.8L18.4 12z"/>', dur: '<path d="M9 6v12M15 6v12"/>', bitir: '<rect x="7" y="7" width="10" height="10" rx="1.6"/>' };
  var svg = function (k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + IK[k] + "</svg>"; };
  var kutu = document.createElement("span"); kutu.className = "dnl";
  kutu.innerHTML = '<button type="button" class="dnlO" data-yeni="dinle|2026-12-27|•"><span class="i"></span><span class="y"></span></button><button type="button" class="dnlB" aria-label="Okumayı bitir" title="Bitir" hidden>' + svg("bitir") + "</button>";
  h2.appendChild(kutu); h2.classList.add("dnlH");
  var bO = kutu.querySelector(".dnlO"), bB = kutu.querySelector(".dnlB");
  var not = document.createElement("p"); not.className = "dnlN"; not.hidden = true;
  not.innerHTML = '<span class="dal" aria-hidden="true"><i></i><i></i><i></i></span><span class="m"></span>'; h2.insertAdjacentElement("afterend", not);

  var S = window.speechSynthesis, durum = "bos", L = [], p = 0, q = 0, no = 0, bekci = 0, kilit = null, ses = null, eskiEl = null;
  function ciz(d, m, uyari) {
    durum = d; var ok = d === "okuyor";
    bO.querySelector(".i").innerHTML = svg(ok ? "dur" : "oynat"); bO.querySelector(".y").textContent = ok ? "Duraklat" : d === "durdu" ? "Devam" : "Dinle";
    bO.setAttribute("aria-label", ok ? "Okumayı duraklat" : d === "durdu" ? "Kaldığı yerden devam et" : "Sabah brifingini sesli dinle");
    bB.hidden = d === "bos"; h2.classList.toggle("dnlAcik", d !== "bos");
    not.classList.toggle("ok", ok); not.classList.toggle("uy", !!uyari); not.setAttribute("aria-live", uyari ? "polite" : "off"); /* okurken ekran okuyucu araya girmesin */ not.querySelector(".m").textContent = m || ""; not.hidden = !m;
    var el = d === "bos" ? null : L[p] && L[p].el; if (eskiEl !== el) { if (eskiEl) eskiEl.classList.remove("dnlS"); if (el) el.classList.add("dnlS"); eskiEl = el || null; }
  }
  var nerede = function () { return L[p].ad + " · " + (p + 1) + "/" + L.length; };

  // Okurken ekran kendiliğinden kapanmasın (destek yoksa sessizce geçilir)
  function ekran(ac) {
    if (!ac) { if (kilit) { kilit.release().catch(function () {}); kilit = null; } return; }
    if (kilit || !navigator.wakeLock || document.hidden) return;
    navigator.wakeLock.request("screen").then(function (w) { if (durum !== "okuyor") { w.release().catch(function () {}); return; } kilit = w; w.addEventListener("release", function () { if (kilit === w) kilit = null; }); }).catch(function () {});
  }

  // ================= 4) Ses =================
  var tr = function (v) { return /^(tr|tur)([-_]|$)/i.test(v.lang || ""); };
  function sesler(cb) { // liste telefonda gecikmeli gelir: en çok 1,5 sn beklenir
    var V = S.getVoices(); if (V.length) return cb(V);
    var bitti = false, son = function () { if (bitti) return; V = S.getVoices(); if (!V.length && Date.now() - t0 < 1450) return; bitti = true; clearInterval(iv); cb(V); }, t0 = Date.now(), iv = setInterval(son, 150);
  }
  var YOK = "Bu cihazda Türkçe okuma sesi bulunamadı. Ayarlar'da “metin okuma” diye ara, Türkçe sesi indir, sonra tarayıcıyı kapatıp yeniden aç.";
  function sus() { no++; clearTimeout(bekci); if (S) S.cancel(); }
  function bitir(m, uyari) { sus(); ekran(false); p = q = 0; ciz("bos", m, uyari); }
  function duraklat(m) { sus(); ekran(false); ciz("durdu", m || "Duraklatıldı · " + nerede()); }
  function ilerle() { q++; if (q >= L[p].c.length) { p++; q = 0; } if (p >= L.length) { bitir(); return; } soyle(); }
  function soyle() {
    var n = ++no, u = new SpeechSynthesisUtterance(L[p].c[q]), basladi = false; window.dinleU = u; // başvuru tutulmazsa bazı tarayıcılar cümleyi yarıda bırakıyor
    u.lang = "tr-TR"; if (ses) u.voice = ses; u.rate = 1;
    ciz("okuyor", nerede());
    u.onstart = function () { basladi = true; clearTimeout(bekci); };
    u.onend = function () { if (n !== no) return; clearTimeout(bekci); ilerle(); };
    u.onerror = function (e) {
      if (n !== no) return; var k = e && e.error;
      if (k === "language-unavailable" || k === "voice-unavailable") bitir(YOK, true);
      else if (k === "interrupted" || k === "canceled") duraklat("Ses kesildi · Devam'a dokun, kaldığı yerden sürsün");
      else bitir("Ses şu an açılamadı. Birazdan yeniden dener misin?", true);
    };
    clearTimeout(bekci); bekci = setTimeout(function () { if (n === no && !basladi && !S.speaking) bitir("Ses başlamadı. Telefonda Türkçe okuma sesi yüklü mü, bir bakar mısın?", true); }, 6000);
    S.speak(u);
  }
  function basla() {
    if (!S || !window.SpeechSynthesisUtterance) { ciz("bos", "Bu tarayıcı sesli okuyamıyor. Samsung İnternet ya da Chrome ile açıp dener misin?", true); return; }
    var n = ++no; ciz("okuyor", "Hazırlanıyor…"); bB.hidden = true; ekran(true);
    sesler(function (V) {
      if (n !== no) return;
      var T = V.filter(tr); ses = T.filter(function (v) { return v.localService; })[0] || T[0] || null;
      if (V.length && !ses) { bitir(YOK, true); return; }
      L = liste(); if (!L.length) { bitir("Brifing henüz yüklenmedi, birazdan yeniden dokun.", true); return; }
      // Cihazın kendi sesi yoksa (bazı bilgisayarlarda ses internetten gelir) Günce hedefleri okunmaz, cihazdan çıkmasın
      if (!ses || !ses.localService) L.forEach(function (x) { if (x.kisisel) x.c = x.c.slice(0, 1); });
      p = q = 0; S.cancel(); soyle();
    });
  }
  bO.addEventListener("click", function () { if (durum === "okuyor") { if (L.length) duraklat(); else bitir(); } else if (durum === "durdu") { soyle(); ekran(true); } else { L = []; basla(); } });
  bB.addEventListener("click", function () { bitir(); });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden || durum !== "okuyor" || !L.length) return;
    ekran(true); var n = no; // geri dönüldü: ses sürüyorsa dokunma, kesildiyse kaldığı cümlede bekle
    setTimeout(function () { if (n === no && durum === "okuyor" && !S.speaking && !S.pending) duraklat("Ekran kapanınca ses durdu · Devam'a dokun, kaldığı yerden sürsün"); }, 700);
  });
  window.addEventListener("pagehide", function () { if (durum !== "bos") bitir(); });
  if (S) S.getVoices(); // telefonda ses listesini önceden iste
  ciz("bos");
  window.Dinle = { metin: liste, soz: soz };
})();
