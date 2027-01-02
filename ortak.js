/* ortak.js — bütün sayfalarda ortak parçalar.
   1) Alt bilgi (footer): metni yalnızca burada değiştir, tüm sayfalarda değişir.
      Alt bilgi istemeyen sayfa: <body data-footer="yok">
      Oyun sayfalarında (OYUNLAR listesi ya da <body data-footer="kisa">) tek satır: "© Sadolayn · Okuyunuz ›";
      açıklama dokununca açılır, 15 sn sonra kendiliğinden kapanır (masa küçülmesin diye).
   2) Veri çekme ve hata kartı:
      Ortak.json(url)                 → no-store ile çeker; olmazsa son kaydedilen kopyaya düşer
      Ortak.hata(el, {ne, tekrar})    → tüm sayfalarda aynı görünen "alınamadı" kartı
      Ortak.eski(tur, zaman)          → veri beklenenden eskiyse küçük "Yenisi bekleniyor" işareti (güncelse boş yazı)
   3) Bilgisayardan açanlara sol altta "📱 Telefonda aç" düğmesi: o sayfanın karekodunu gösterir.
      Karekod yalnızca sayfanın adresini içerir (lib/qrcode.js, MIT, Kazuhiko Arase). İstemeyen sayfa: <body data-karekod="yok">
*/
(function () {
  var FOOTER = 'Copyright © {Y} Sadolayn. All rights reserved.<br><span style="font-size:11.5px;letter-spacing:.3px;color:#8a8a8a">Tüm hakları saklıdır.</span><br><span style="display:block;max-width:420px;margin:6px auto 0;font-size:12px;line-height:1.5;color:#9a9a9a">Kişisel bir sitedir; Türkiye İş Bankası A.Ş. tarafından hazırlanmamış ve onaylanmamıştır. Hiçbir banka ya da kurumun resmî uygulaması değildir. Banka adları ilgili kurumun tescilli markasıdır; resmî bilgi için <a href="https://www.isbank.com.tr" target="_blank" rel="noopener" style="color:#b5b5b5;display:inline-block;padding:5px 2px;margin:-5px 0">isbank.com.tr</a>.<br>Ziyaretler isimsiz sayılır; bu site kimlik ve IP adresi kaydetmez. Her internet bağlantısında olduğu gibi, siteyi sunan GitHub ile sitenin kullandığı Google/Firebase ve GoatCounter hizmetleri IP adresini görür; GitHub güvenlik için, Firebase teknik amaçla birkaç gün saklar. Yalnızca kendi isteğinle yazdıkların (öneri formu, Alerts e-postası, bildirim kaydı ve fiyat alarmı) saklanır. Ana sayfadaki "Önerileriniz ve görüşleriniz" formuna yazdıkların yalnızca site sahibine ulaşır.</span>';

  var css = document.createElement("style");
  css.textContent =
    ".ortakHata{max-width:440px;margin:18px auto;padding:18px 16px;border-radius:16px;background:#121212;border:1px solid #2c2c2c;text-align:center;color:#cfcfcf;font:14px/1.55 system-ui,-apple-system,'Segoe UI',sans-serif}" +
    ".ortakHata .i{font-size:34px;line-height:1;margin-bottom:6px}.ortakHata b{display:block;color:#fff;font-size:16px;margin-bottom:4px}" +
    ".ortakHata small{display:block;color:#8a8a8a;font-size:12.5px;margin-top:6px}" +
    ".ortakHata button{margin-top:12px;padding:10px 18px;border-radius:12px;border:0;background:#e0a24f;color:#1a1205;font:700 14px system-ui,sans-serif;cursor:pointer}" +
    ".ortakEski{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:9999;max-width:92vw;padding:9px 14px;border-radius:99px;background:#2a2410;border:1px solid #6b5520;color:#f3d79c;font:13px system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.5);display:flex;gap:10px;align-items:center}" +
    ".ortakEski button{background:none;border:0;color:#bba06a;font-size:15px;cursor:pointer;padding:0}" +
    ".ortakYas{display:block;width:fit-content;max-width:100%;box-sizing:border-box;margin:8px auto;padding:6px 13px;border-radius:14px;background:#17130a;border:1px solid #5a4320;color:#e8d3a4;font-weight:500;font-size:12.5px;line-height:1.4;letter-spacing:normal;text-align:center}" +
    ".ortakYas i{display:inline-block;width:7px;height:7px;border-radius:50%;background:#e8b52b;margin-right:7px;vertical-align:1px}.ortakYas b{font-weight:700}" +
    "html[data-tema=\"acik\"] .ortakYas{background:#fbf4e6;border-color:#d8b77a;color:#6b4510}";
  document.head.appendChild(css);

  function abs(u) { try { return new URL(u, location.href).href.split("?")[0]; } catch (e) { return u; } }
  var HAFIZA = {};
  // Hangi veri kaç saat sonra "eski" sayılır (27 Aralık 2026). Olağan aralıkların biraz üstünde: kur ve haberler gündüz 20 dakikada,
  // gece saatte bir; KVKK ve kampanyalar günde iki, medya günde bir yenilenir. hs: cumartesi ve pazar sayılmaz (piyasa kapalı).
  // Site sahibine mail atan sınırlar ayrıdır: scripts/tazelik.py.
  var YAS = { piyasa: { saat: 3, hs: 1 }, piyasaGun: { saat: 72, hs: 1 }, haber: { saat: 3 }, siber: { saat: 6 }, kvkk: { saat: 48 }, kampanya: { saat: 48 }, medya: { saat: 72 } };
  var AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  var ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  var eskiGosterildi = false;
  function eskiVeri() {
    if (eskiGosterildi || navigator.onLine === false) return; eskiGosterildi = true; // çevrimdışıyken üstteki şerit söylüyor
    var go = function () {
      var d = document.createElement("div"); d.className = "ortakEski";
      d.innerHTML = "📴 Güncel veri alınamadı; en son kaydedilen bilgiler gösteriliyor <button aria-label='Kapat'>✕</button>";
      d.querySelector("button").onclick = function () { d.remove(); };
      document.body.appendChild(d); setTimeout(function () { if (d.parentNode) d.remove(); }, 9000);
    };
    if (document.body) go(); else document.addEventListener("DOMContentLoaded", go);
  }

  // Hareket azaltma (22 Kasım 2026): telefonda "Animasyonları kaldır" ayarı açıksa her sayfada (oyunlar dâhil) hareketler anında biter.
  // Süre 0 değil 0,01 ms: animasyon/geçiş bitişini (animationend, transitionend) bekleyen oyunlar da akmaya devam eder.
  // Kayan yazılar bu kuralın dışında (23 Kasım 2026): bilgisayarda "animasyon efektleri" kapalıyken de yavaşça kaymaya devam eder,
  // üstüne gelince ya da dokununca durur (ana sayfa .kySer ve .ysSer, İş Bankası Gündemi .jt-r). Yılbaşı karı da (.krY) dışarıda: ayar kapalıyken yavaşça yağar (28 Aralık 2026). Alttaki canlı kur bandı gölge DOM içinde, bu kural ona ulaşmaz.
  (function () {
    var st = document.createElement("style"); st.id = "hareketAzalt";
    st.textContent = "@media (prefers-reduced-motion: reduce){*:not(.kySer):not(.ysSer):not(.jt-r):not(.krY),*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;animation-delay:0s!important;transition-duration:.01ms!important;transition-delay:0s!important;scroll-behavior:auto!important}}";
    (document.head || document.documentElement).appendChild(st);
  })();
  window.Ortak = {
    // HTML'e yazılacak metni zararsız yapar (& < > " '). 22 Kasım 2026'dan beri sitedeki tek kopya; sayfalar buna bağlanır.
    // null ve undefined boş yazı olur (önceki bazı kopyalar "null" ya da 0 için boş yazıyordu).
    esc: function (t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return ESC[c]; }); },
    // Veriden gelen bağlantı adresi (22 Aralık 2026): yalnızca https ile başlayan ya da sitenin kendi sayfasına giden adres geçer,
    // gerisi "#" olur. Sonuç ayrıca esc'ten geçer; href="${Ortak.url(x.u)}" diye doğrudan yazılır.
    url: function (u) { u = String(u == null ? "" : u).trim(); return /^https:\/\//i.test(u) || /^(\.\/)?[a-z0-9_-]+\.html([?#][^\s]*)?$/i.test(u) ? this.esc(u) : "#"; },
    // Tık tuzağı başlık: ünlem/soru işareti, çoğu büyük harf, hisse/forum/"hızlı olun" kalıpları.
    // İş Bankası haber listelerinde (isbank.html Güncel, haberler.html İş Bankası) elenir; ana sayfanın kendi süzgeci var.
    tikTuzagi: function (t) {
      t = String(t || "");
      if (/[!?]/.test(t)) return true;
      var harf = t.replace(/[^A-Za-zÇĞİÖŞÜçğıöşü]/g, ""), buyuk = harf.replace(/[^A-ZÇĞİÖŞÜ]/g, "").length;
      if (harf.length > 12 && buyuk / harf.length > 0.45) return true;
      var k = t.replace(/İ/g, "i").replace(/I/g, "ı").toLowerCase();
      return /hisse|borsa|temettü|hedef fiyat|teknik analiz|forum|isctr|hızlı ol|son dakika|kaçırma|şok |flaş|bomba|müjde|(^|\s)işte\s/.test(k);
    },
    // Aynı dosyayı bir sayfada birkaç parça isterse 30 sn içinde tek kez indirilir (22 Kasım 2026: ana sayfa kampanya
    // dosyasını 3, piyasa dosyasını 2 kez indiriyordu). Her isteyen metni kendisi çözer; biri veriyi değiştirse öteki etkilenmez.
    json: function (url, opt) {
      var k = abs(url), h = HAFIZA[url];
      if (opt || !h || Date.now() - h.t > 30000) {
        var u = url + (url.indexOf("?") < 0 ? "?" : "&") + "t=" + Date.now();
        var p = fetch(u, Object.assign({ cache: "no-store" }, opt || {})).then(function (r) {
          if (!r.ok) throw new Error("HTTP " + r.status);
          if (r.headers.get("x-ortak-yedek")) eskiVeri();
          else try { localStorage.setItem("sSonAg", String(Date.now())); } catch (e) {} // çevrimdışı şeridindeki "son güncel veri" saati
          return r.text();
        }).catch(function (err) {
          if (!window.caches) throw err;
          return caches.match(k, { ignoreSearch: true }).then(function (c) {
            if (!c) throw err;
            eskiVeri(); return c.text();
          });
        });
        if (opt) return p.then(JSON.parse);
        h = HAFIZA[url] = { t: Date.now(), p: p };
        p.catch(function () { if (HAFIZA[url] === h) delete HAFIZA[url]; });
      }
      return h.p.then(JSON.parse);
    },
    /** Dolar, euro ve gram altın: son değer (v) ve düne göre yüzde değişim (c). 18 Aralık 2026: ana sayfadaki Piyasa kutusu ile
        "Sen yokken" kartı, alttaki kur bandıyla (kurbant.js) aynı sırayı izler: önce 20 dakikalık dosya (piyasa saati 90 dakikadan
        yeniyse), yoksa günlük veri. Önceden kutu günlük veriyi (ECB kuru), bant Yahoo'yu kullandığından yüzdeler tutmuyordu.
        → { usd: { v, c }, eur: …, gra: … }; alınamayan kalem bulunmaz. */
    gunlukKur: function () {
      var al = function (u) { return window.Ortak.json(u).catch(function () { return null; }); };
      return Promise.all([al("data/kur_anlik.json"), al("data/piyasa.json")]).then(function (r) {
        var A = (r[0] && r[0].k) || {}, P = r[1] || {}, z = A.usd ? Number(A.usd.z) * 1000 : 0, R = {};
        var taze = z > 0 && Date.now() - z < 90 * 60e3 && z - Date.now() < 10 * 60e3;
        [["usd", "usd"], ["eur", "eur"], ["gra", "xau"]].forEach(function (k) {
          var a = taze && A[k[0]], s = Array.isArray(P[k[1]]) ? P[k[1]].slice(-2) : [];
          var v = a ? Number(a.v) : Number(s[1]), o = a ? Number(a.o) : Number(s[0]);
          if (v > 0 && o > 0) R[k[0]] = { v: v, c: (v / o - 1) * 100 };
        });
        return R;
      });
    },
    /** Veri beklenenden eskiyse işaretin HTML'i, güncelse "" döner. zaman: dosyadaki saat; saat dilimi yazmıyorsa İstanbul,
        yalnızca gün yazıyorsa o günün sonu sayılır. Kaynak susunca eski dosya sitede kalır; ziyaretçi verinin ne zamandan olduğunu görsün. */
    eski: function (tur, zaman) {
      var k = YAS[tur], z = String(zaman || "").trim().replace(" ", "T"), gun = /^\d{4}-\d\d-\d\d$/.test(z), SA = 36e5, G = 24 * SA;
      var t = Date.parse(gun ? z + "T23:59:59+03:00" : /(Z|[+-]\d\d:?\d\d)$/.test(z) ? z : z + "+03:00"), son = Date.now(), ms = son - t;
      if (!k || !(ms > 0)) return "";
      if (k.hs) for (var g = Math.floor((t + 3 * SA) / G); g * G - 3 * SA < son; g++) {
        if ((g + 4) % 7 === 0 || (g + 4) % 7 === 6) ms -= Math.min(son, (g + 1) * G - 3 * SA) - Math.max(t, g * G - 3 * SA); // 1.1.1970 perşembe
      }
      if (ms <= k.saat * SA) return "";
      var d = new Date(t + 3 * SA), iki = function (n) { return (n < 10 ? "0" : "") + n; };
      return '<span class="ortakYas" role="note"><i aria-hidden="true"></i>Yenisi bekleniyor · son güncelleme <b>' + d.getUTCDate() + " " + AYLAR[d.getUTCMonth()] +
        (gun ? "" : " " + iki(d.getUTCHours()) + "." + iki(d.getUTCMinutes())) + "</b></span>";
    },
    /** el: kutu ya da id; o: { ne: "Haberler", tekrar: fonksiyon (yoksa sayfa yenilenir), not: ek açıklama } */
    hata: function (el, o) {
      o = o || {}; if (typeof el === "string") el = document.getElementById(el); if (!el) return;
      var off = navigator.onLine === false;
      el.innerHTML = '<div class="ortakHata"><div class="i">' + (off ? "📡" : "🙏") + "</div><b>" + (o.ne || "Veriler") + " şu an alınamadı</b>" +
        (off ? "İnternet bağlantın yok gibi görünüyor. Bağlanınca tekrar dene." : "Kaynak geçici olarak yanıt vermiyor olabilir. Birazdan tekrar dener misin?") +
        (o.not ? "<small>" + o.not + "</small>" : "") + '<button type="button">🔄 Tekrar dene</button></div>';
      el.querySelector(".ortakHata button").onclick = function () { if (typeof o.tekrar === "function") o.tekrar(); else location.reload(); };
    },
  };

  var OYUNLAR = /^(batak|king|balayi|tavla|solitaire|pilot|tahmin|bilmece|bulmaca|satranc|amiral|solotest)$/;
  var SAYFA = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "");
  // Menü yeri ilk boyamadan önce ayrılır: yan menü ve alt çubuk sonradan gelince sayfa zıplamasın (16 Kasım 2026).
  // Sayfa sonradan menüsüz çıkarsa (data-menu/footer="yok") siteMenu bu ayırmayı geri alır.
  if (!OYUNLAR.test(SAYFA) && !/^(guzelsitedekackisisuanonline|404|acilis)/.test(SAYFA)) {
    document.documentElement.classList.add("smVar");
    var onSt = document.createElement("style"); onSt.id = "sMenuYer";
    onSt.textContent = "@media (min-width:1200px){html.smVar body{padding-left:236px}html.smVar::before{content:'';position:fixed;top:0;left:0;bottom:0;width:220px;background:#080808;border-right:1px solid #262626;z-index:44}}" +
      // Dar pencere (1000–1199 px; ör. MacBook'ta Safari tam ekran değilken): menü yalnızca simgeli ince şerit olur
      "@media (min-width:1000px) and (max-width:1199px){html.smVar body{padding-left:76px}html.smVar::before{content:'';position:fixed;top:0;left:0;bottom:0;width:64px;background:#080808;border-right:1px solid #262626;z-index:44}}" +
      "html[data-tema=\"acik\"].smVar::before{background:#f5f8fc;border-right-color:#d3dce8}";
    document.head.appendChild(onSt);
  }
  function footer() {
    if (!document.body || document.body.getAttribute("data-footer") === "yok" || document.querySelector("footer.copyright")) return;
    var f = document.createElement("footer"); f.className = "copyright";
    var Y = new Date().getFullYear();
    if (document.body.getAttribute("data-footer") === "kisa" || OYUNLAR.test(SAYFA)) {
      f.style.cssText = "width:100%;flex:none;text-align:center;font-size:11.5px;color:#8a8a8a;margin:8px 0 2px;letter-spacing:.4px;font-family:system-ui,-apple-system,'Segoe UI',sans-serif";
      var metin = FOOTER.replace("{Y}", Y).split("<br>").slice(2).join("<br>");
      f.innerHTML = "© " + Y + " Sadolayn · Tüm hakları saklıdır · " +
        '<button type="button" aria-expanded="false" style="background:none;border:0;padding:6px 4px;min-height:28px;color:#8a7a5e;font:inherit;font-weight:700;text-decoration:underline;text-underline-offset:2px;cursor:pointer">Okuyunuz ›</button>' +
        '<div hidden style="margin-top:4px">' + metin + "</div>";
      var b = f.querySelector("button"), d = f.querySelector("div"), t = null;
      var kapa = function () { d.hidden = true; b.textContent = "Okuyunuz ›"; b.setAttribute("aria-expanded", "false"); clearTimeout(t); };
      b.onclick = function () {
        if (!d.hidden) return kapa();
        d.hidden = false; b.textContent = "Kapat ✕"; b.setAttribute("aria-expanded", "true");
        clearTimeout(t); t = setTimeout(kapa, 15000);
        try { f.scrollIntoView({ block: "end", behavior: "smooth" }); } catch (e) {}
      };
    } else {
      f.style.cssText = "width:100%;text-align:center;font-size:12.5px;color:#9a9a9a;margin:28px 0 8px;letter-spacing:.5px;font-family:system-ui,-apple-system,'Segoe UI',sans-serif";
      f.innerHTML = FOOTER.replace("{Y}", Y);
    }
    document.body.appendChild(f);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", footer); else footer();

  // Erişilebilirlik: <label> ile eşleşmemiş giriş kutularına, hemen üstündeki etiketin metnini ad olarak ver (görünüm değişmez)
  function etiketle() {
    document.querySelectorAll("input:not([type=hidden]), select, textarea").forEach(function (el) {
      if ((el.labels && el.labels.length) || el.getAttribute("aria-label") || el.getAttribute("aria-labelledby") || el.getAttribute("title")) return;
      var kap = el.closest(".field") || el, p = kap.previousElementSibling, ad = "";
      if (p && p.tagName === "LABEL") ad = p.textContent;
      else if (kap.parentElement) { var l = kap.parentElement.querySelector(":scope > label"); if (l) ad = l.textContent; }
      ad = (ad || el.placeholder || "").replace(/\s+/g, " ").trim();
      if (ad) el.setAttribute("aria-label", ad);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", etiketle); else etiketle();

  // Uzun sayfalarda sağ altta "yukarı" düğmesi: 1,5 ekran aşağı inince belirir; oyun sayfalarında yok
  function yukari() {
    if (!document.body || OYUNLAR.test(SAYFA) || document.body.getAttribute("data-footer") === "yok" || document.getElementById("ortakYukari")) return;
    var b = document.createElement("button"); b.type = "button"; b.id = "ortakYukari"; b.setAttribute("aria-label", "Sayfanın başına dön"); b.textContent = "↑";
    b.style.cssText = "position:fixed;right:14px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:80;width:44px;height:44px;border-radius:50%;border:1px solid #5a4320;background:rgba(12,12,12,.92);color:#e0a24f;font:700 20px/1 system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.6);cursor:pointer;opacity:0;transform:translateY(12px);transition:opacity .25s,transform .25s;pointer-events:none";
    b.onclick = function () { window.scrollTo({ top: 0, behavior: "smooth" }); };
    document.body.appendChild(b);
    // Bilgisayarda (geniş ekran) yazılı ve içerik sütununun hemen sağında durur; telefonda yuvarlak ↑
    var yer = function () {
      var genis = innerWidth >= 760, c = document.querySelector(".wrap") || document.querySelector(".mn"), sag = 14;
      b.textContent = genis ? "↑ Başa dön" : "↑";
      b.style.width = genis ? "auto" : "44px"; b.style.padding = genis ? "0 16px" : "0"; b.style.borderRadius = genis ? "999px" : "50%"; b.style.font = genis ? "700 15px/1 system-ui,sans-serif" : "700 20px/1 system-ui,sans-serif";
      if (genis && c) { var r = c.getBoundingClientRect(); if (innerWidth - r.right > b.offsetWidth + 40) sag = Math.max(14, innerWidth - r.right - 18 - b.offsetWidth); }
      b.style.right = sag + "px";
    };
    // 1 ekran (en çok 800 piksel) aşağı inince belirir; büyük ekranda da geç kalmasın
    var f = function () { var esik = Math.min(innerHeight, 800), on = window.scrollY > esik && document.body.scrollHeight > innerHeight + esik * 1.2; b.style.opacity = on ? "1" : "0"; b.style.transform = on ? "none" : "translateY(12px)"; b.style.pointerEvents = on ? "auto" : "none"; };
    window.addEventListener("scroll", f, { passive: true }); window.addEventListener("resize", function () { yer(); f(); }); yer(); f();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", yukari); else yukari();

  // "‹ Geri · 🏠" çubuğu (11 Kasım 2026): sayfada aşağı inince belirir, en üste çıkınca (başlıktaki 🏠 göründüğünde) kaybolur.
  // Tek çubuk: ‹ Geri · 🏠 · ↑ (ayrı "↑" düğmesi gizlenir). Telefonda sağ altta (sağ elle tek el kullanımda baş parmağın altında),
  // bilgisayarda içerik sütununun sağında yazılı: "‹ Geri · 🏠 Ana sayfa · ↑ Başa dön". Geri: site içinden gelindiyse önceki sayfa; doğrudan açıldıysa bir üst bölüm
  // (başlıktaki ilk düğme ana sayfa değilse o, ör. COP31 → İş Bankası Gündemi, Kaza Tutanağı → Hesaplamalar; yoksa ana sayfa).
  // Ana sayfada, oyunlarda, alt çubuğu olmayan (data-footer="yok") ve kendi İleri/Geri çubuğu olan (data-gezinti="yok") sayfalarda yok.
  function gezinti() {
    var bd = document.body;
    if (!bd || SAYFA === "index" || OYUNLAR.test(SAYFA) || bd.getAttribute("data-footer") === "yok" || bd.getAttribute("data-gezinti") === "yok" || document.getElementById("ortakGez")) return; // data-gezinti="yok": kendi alt çubuğu olan sayfa (Kaza Tutanağı)
    var hd = document.querySelector("header"); if (!hd) return;
    var ilk = hd.querySelector("a[href]"), ust = ilk && !/^(index\.html|\.\/?)$/.test(ilk.getAttribute("href")) ? ilk.getAttribute("href") : "index.html";
    var st = document.createElement("style");
    st.textContent = "#ortakGez{position:fixed;left:14px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:80;display:flex;align-items:stretch;height:44px;border-radius:999px;border:1px solid #5a4320;background:rgba(12,12,12,.92);box-shadow:0 6px 18px rgba(0,0,0,.6);overflow:hidden;opacity:0;transform:translateY(12px);pointer-events:none;transition:opacity .2s ease,transform .2s ease;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}" +
      "#ortakGez.on{opacity:1;transform:none;pointer-events:auto}" +
      "#ortakGez>*{display:flex;align-items:center;justify-content:center;gap:6px;min-width:44px;padding:0 14px;border:0;background:none;color:#e0a24f;font:700 15px/1 system-ui,-apple-system,sans-serif;text-decoration:none;cursor:pointer;-webkit-tap-highlight-color:transparent}" +
      "#ortakGez>*+*{border-left:1px solid #3a2c14}#ortakGez .ev{font-size:19px;padding:0 12px}#ortakGez .ev span{font-size:15px;display:none}" +
      "#ortakGez>*:active{background:rgba(224,162,79,.16)}#ortakGez>*:focus-visible{outline:2px solid #f3d38a;outline-offset:-3px}" +
      "#ortakGez .yk{font-size:19px;padding:0 15px}#ortakGez .yk span{font-size:15px;display:none}#ortakYukari{display:none!important}" +
      "@media (min-width:760px){#ortakGez .ev span,#ortakGez .yk span{display:inline}}" +
      "@media (max-width:759px){#ortakGez{height:48px}}" +
      "#ortakGez.kisa .ev span,#ortakGez.kisa .yk span{display:none}#ortakGez.kisa>:first-child .yz{display:none}" +
      "#ortakGez.dik{flex-direction:column;height:auto;border-radius:22px}#ortakGez.dik>*{height:44px;padding:0}#ortakGez.dik>*+*{border-left:0;border-top:1px solid #3a2c14}" +
      "@media (prefers-reduced-motion:reduce){#ortakGez{transition:none}}";
    document.head.appendChild(st);
    var n = document.createElement("nav"); n.id = "ortakGez"; n.setAttribute("aria-label", "Gezinti");
    n.innerHTML = '<button type="button" aria-label="Geri dön">‹<span class="yz"> Geri</span></button><a class="ev" href="index.html" aria-label="Ana sayfa">🏠<span>Ana sayfa</span></a><button type="button" class="yk" aria-label="Sayfanın başına dön">↑<span>Başa dön</span></button>';
    bd.appendChild(n);
    n.firstChild.onclick = function () {
      var ic = false; try { ic = !!document.referrer && new URL(document.referrer).origin === location.origin && new URL(document.referrer).pathname !== location.pathname; } catch (e) {}
      if (ic && history.length > 1) history.back(); else location.href = ust;
    };
    n.querySelector(".yk").onclick = function () { window.scrollTo({ top: 0, behavior: "smooth" }); };
    // Telefonda sağ alt; Takvim'in "+" düğmesi gibi sağ altta sabit bir düğme varsa onun üstünde durur. Bilgisayarda içerik sütununun hemen sağında.
    var yer = function () {
      var tel = innerWidth < 760, alt = 16, kz = document.getElementById("kzNav"), fab = document.getElementById("fab");
      if (kz && kz.offsetHeight) alt = kz.offsetHeight + 12;
      if (tel && fab && fab.offsetHeight && getComputedStyle(fab).position === "fixed") alt = Math.max(alt, innerHeight - fab.getBoundingClientRect().top + 10);
      n.style.bottom = "calc(" + alt + "px + env(safe-area-inset-bottom))";
      if (tel) { n.classList.remove("kisa", "dik"); n.style.left = "auto"; n.style.right = "14px"; return; }
      // Bilgisayarda (13 Kasım 2026'dan beri) sütunun SAĞINDA: kaydırma çubuğu ve fare orada. Sağdaki boşluğa sığan en geniş biçim:
      // yazılı → yalnız simgeler → dikey simgeler; hiçbiri sığmazsa yatay simgeler köşede. "📱 Telefonda aç" sol alta geçti.
      var c = document.querySelector(".wrap") || document.querySelector("main"), bos = c ? innerWidth - c.getBoundingClientRect().right : 0, bicim = [[], ["kisa"], ["kisa", "dik"]], i;
      for (i = 0; i < bicim.length; i++) {
        n.classList.remove("kisa", "dik"); bicim[i].forEach(function (k) { n.classList.add(k); });
        if (bos >= n.offsetWidth + 32) break;
      }
      if (i === bicim.length) { n.classList.remove("dik"); n.classList.add("kisa"); } // hiçbiri sığmazsa: yatay simgeler, sağ alt köşede
      var sag = bos >= n.offsetWidth + 32 ? Math.max(14, bos - 18 - n.offsetWidth) : 14;
      n.style.left = "auto"; n.style.right = sag + "px";
    };
    // Başlıktaki 🏠 ekrandayken gizli, başlık yukarıda kaybolunca görünür (başlığı yapışkan sayfalarda: 160 px aşağı inince)
    var f = function () { var r = hd.getBoundingClientRect(), on = r.bottom < 0 || window.scrollY > Math.max(160, hd.offsetTop + hd.offsetHeight + 40); n.classList.toggle("on", on); };
    window.addEventListener("scroll", f, { passive: true }); window.addEventListener("resize", function () { yer(); f(); }); yer(); f();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", gezinti); else gezinti();

  // Hangi bölüm gerçekten kullanılıyor? Bir kutu/bölümün içine ilk dokunuşta (düğme, giriş, seçim) o bölümün başlığı
  // anonim olarak GoatCounter'a "bolum-<sayfa>/<başlık>" diye sayılır; sayfa açılışında bir kez, kimlik ve çerez yok.
  function kullanimSayimi() {
    if (OYUNLAR.test(SAYFA) || !window.Rapor) return;
    var f = function (e) {
      var t = e.target.closest ? e.target.closest("button, a, input, select, textarea, summary, [role=button], [role=tab]") : null;
      if (!t) return;
      var kap = t.closest("[data-rapor], section, article, details, .card, .box, .kutu, .panel");
      var ad = kap ? (kap.getAttribute("data-rapor") || ((kap.querySelector("h2, h3, summary, .t, .baslik") || {}).textContent || "")) : "";
      ad = ad.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]/gu, "").replace(/\s+/g, " ").trim().slice(0, 30);
      if (ad) Rapor.bolum(ad);
    };
    document.addEventListener("click", f, true);
    document.addEventListener("change", f, true);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", kullanimSayimi); else kullanimSayimi();

  // Oyunlarda ekranı aşağı çekmek sayfayı yenilemesin (oyun baştan açılmasın).
  // CSS yetmeyen tarayıcılar için: sayfa en üstteyken aşağı doğru çekme engellenir; kaydırılabilir bir pencerenin içi serbest.
  if (OYUNLAR.test(SAYFA)) {
    // Bazı telefon tarayıcıları (ör. Samsung İnternet) 100dvh'i alt çubuk gizliymiş gibi hesaplıyor; oyun açılınca eldeki
    // kartlar çubuğun altında kalıyordu. Sayfa yüksekliği tarayıcının o an gerçekten gösterdiği alana göre ayarlanır.
    var st = document.createElement("style"); st.textContent = "html,body{overscroll-behavior-y:none}body{min-height:var(--oyun-h,100dvh)!important}"; document.head.appendChild(st);
    var hAyarla = function () { document.documentElement.style.setProperty("--oyun-h", Math.round((window.visualViewport && window.visualViewport.height) || window.innerHeight) + "px"); };
    hAyarla(); window.addEventListener("resize", hAyarla); if (window.visualViewport) window.visualViewport.addEventListener("resize", hAyarla);
    var y0 = 0;
    document.addEventListener("touchstart", function (e) { y0 = e.touches[0].clientY; }, { passive: true });
    document.addEventListener("touchmove", function (e) {
      if (e.touches.length !== 1 || window.scrollY > 0 || e.touches[0].clientY - y0 <= 0) return;
      for (var el = e.target; el && el !== document.body; el = el.parentElement) {
        if (el.scrollTop > 0 && el.scrollHeight > el.clientHeight) return; // pencere içinde yukarı kaydırma
      }
      if (e.cancelable) e.preventDefault();
    }, { passive: false });
  }

  // Sayfa internetten değil, cihazdaki son kopyadan geldiyse (ağ siteyi engelliyor ya da bağlantı yok) üstte söyle
  if ((window.__yedek || document.documentElement.getAttribute("data-yedek") === "1") && navigator.onLine !== false) {
    var uy = function () {
      var d = document.createElement("div");
      d.style.cssText = "position:relative;z-index:60;margin:0 0 8px;padding:10px 14px;border-radius:0 0 14px 14px;background:#2a2410;border:1px solid #6b5520;border-top:0;color:#f3d79c;font:13.5px/1.45 system-ui,-apple-system,'Segoe UI',sans-serif;text-align:center";
      d.innerHTML = "📴 <b>Bu ağda siteye şu an ulaşılamıyor</b>; bu sayfanın cihazda kayıtlı <b>eski bir kopyasını</b> görüyorsun. Güncel hâli için telefondan (mobil veriyle) bak.";
      document.body.insertBefore(d, document.body.firstChild);
    };
    if (document.body) uy(); else document.addEventListener("DOMContentLoaded", uy);
  }

  // ---- Çevrimdışı şeridi (22 Kasım 2026) ----
  // İnternet gidince üstte ince bir şerit: "📴 Çevrim dışısın · son güncel veri 07:12". Oyunlarda 3, diğer sayfalarda 6 sn sonra
  // ya da dokununca çekilir; üstteki bilgileri kapatmasın.
  // Bağlantı gelince yeşile döner ve "Yenile" önerir; 5 sn sonra kaybolur. Saat yalnızca bu cihazda tutulur (sSonAg).
  (function () {
    var bar = null, z = null;
    var st = document.createElement("style");
    st.textContent = "#cvrS{position:fixed;left:50%;top:calc(8px + env(safe-area-inset-top));z-index:9998;transform:translate(-50%,-160%);max-width:calc(100% - 20px);display:flex;align-items:center;gap:8px;padding:6px 13px;white-space:nowrap;min-height:32px;box-sizing:border-box;border-radius:999px;background:#1d1a12;border:1px solid #6b5520;color:#f3d79c;font:600 12.5px/1.3 system-ui,-apple-system,'Segoe UI',sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.45);cursor:pointer;transition:transform .3s cubic-bezier(.2,.7,.2,1),background-color .25s ease,border-color .25s ease,color .25s ease}" +
      "#cvrS.ac{transform:translate(-50%,0)}#cvrS.on{background:#0f2a1c;border-color:#2c7a52;color:#bff0d2}" +
      "#cvrS small{font-weight:500;opacity:.85}#cvrS button{border:0;border-radius:999px;min-height:26px;padding:0 11px;background:rgba(255,255,255,.14);color:inherit;font:700 12px system-ui,sans-serif;cursor:pointer}" +
      "html[data-tema=\"acik\"] #cvrS{background:#fbf4e6;border-color:#d8b77a;color:#6b4510;box-shadow:0 6px 18px rgba(40,50,70,.16)}html[data-tema=\"acik\"] #cvrS.on{background:#e9f7ef;border-color:#7cc9a0;color:#145c39}html[data-tema=\"acik\"] #cvrS button{background:rgba(0,0,0,.07)}" +
      "@media (prefers-reduced-motion: reduce){#cvrS{transition:none}}";
    document.head.appendChild(st);
    function saat() {
      try { var t = +localStorage.getItem("sSonAg"); if (!t) return ""; var d = new Date(t), b = new Date();
        return (d.toDateString() === b.toDateString() ? "" : d.toLocaleDateString("tr-TR", { day: "numeric", month: "short" }) + " ") + d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }); } catch (e) { return ""; }
    }
    function gizle() { if (bar) bar.classList.remove("ac"); }
    function goster(on) {
      if (!document.body) return;
      if (!bar) { bar = document.createElement("div"); bar.id = "cvrS"; bar.setAttribute("role", "status"); bar.setAttribute("aria-live", "polite"); document.body.appendChild(bar);
        bar.addEventListener("click", function (e) { if (e.target.closest("button")) location.reload(); else gizle(); }); }
      clearTimeout(z); bar.classList.toggle("on", on);
      if (on) { bar.innerHTML = "✅ Bağlantı geri geldi <button type='button'>Yenile</button>"; z = setTimeout(gizle, 5000); }
      else { var s = saat(); bar.innerHTML = "📴 Çevrim dışısın <small>· " + (s ? "son güncel veri " + s : "kayıtlı bilgiler gösteriliyor") + "</small>";
        // Sayfanın üst kısmını uzun süre kapatmasın (22 Kasım 2026: King'de oynanan oyunun adı görünmüyordu)
        z = setTimeout(gizle, document.querySelector('script[src*="oyunsaat.js"]') ? 3000 : 6000); }
      requestAnimationFrame(function () { requestAnimationFrame(function () { bar.classList.add("ac"); }); });
    }
    window.addEventListener("offline", function () { goster(false); });
    window.addEventListener("online", function () { if (bar && bar.classList.contains("ac")) goster(true); });
    var bas = function () { if (navigator.onLine === false) goster(false); };
    if (document.body) bas(); else document.addEventListener("DOMContentLoaded", bas);
  })();

  // ---- 3) Telefonda aç: bilgisayarda sayfanın karekodu ----
  var ME = (document.currentScript && document.currentScript.src) || "";
  function karekod() {
    var b = document.body;
    if (!b || b.getAttribute("data-karekod") === "yok" || document.getElementById("telAc")) return;
    var masaustu = window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches && window.innerWidth >= 900;
    if (!masaustu) return;
    var st = document.createElement("style");
    st.textContent =
      "#telAc{position:fixed;left:18px;bottom:18px;z-index:9000;display:flex;align-items:center;gap:7px;padding:10px 15px;border-radius:99px;border:1px solid #6b5222;background:rgba(18,16,12,.94);color:#f3dca8;font:600 13.5px system-ui,-apple-system,'Segoe UI',sans-serif;cursor:pointer;box-shadow:0 8px 22px rgba(0,0,0,.5)}" +
      "#telAc:hover{border-color:#e0a24f;color:#fff}" +
      // 25 Kasım 2026: açık temada da açık düğme (ana sayfada boyacı çalışmadığı için koyu hap olarak kalıyordu)
      "html[data-tema=\"acik\"] #telAc{background:rgba(255,255,255,.96);border-color:#d8c49a;color:#6b4a12;box-shadow:0 6px 16px rgba(90,60,20,.12)}html[data-tema=\"acik\"] #telAc:hover{border-color:#8a5a12;color:#3d2a08}" +
      "#telAcK{position:fixed;inset:0;z-index:9500;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:16px}" +
      "#telAcK .in{width:100%;max-width:340px;background:#111;border:1px solid #2c2c2c;border-radius:20px;padding:20px 20px 16px;text-align:center;color:#eee;font:14px/1.5 system-ui,-apple-system,'Segoe UI',sans-serif}" +
      "#telAcK h3{margin:0 0 4px;font-size:18px;color:#fff}#telAcK p{margin:0 0 12px;color:#bbb;font-size:13.5px}" +
      "#telAcK .qr{background:#fff;border-radius:14px;padding:12px;width:220px;height:220px;margin:0 auto 10px;box-sizing:border-box}#telAcK .qr svg{width:100%;height:100%;display:block}" +
      "#telAcK .ad{font:12.5px ui-monospace,Menlo,Consolas,monospace;color:#e0a24f;word-break:break-all;margin-bottom:10px}" +
      "#telAcK .gv{font-size:11.5px;color:#7d7d7d;margin:10px 0 0}" +
      "#telAcK .bt{display:flex;gap:8px}#telAcK button{flex:1;padding:10px;border-radius:11px;border:1px solid #333;background:#1a1a1a;color:#eee;font:600 13.5px system-ui,sans-serif;cursor:pointer}#telAcK button.k{background:#e0a24f;border-color:#e0a24f;color:#1a1205}" +
      "@media print{#telAc,#telAcK{display:none!important}}";
    document.head.appendChild(st);
    var btn = document.createElement("button");
    btn.id = "telAc"; btn.type = "button"; btn.innerHTML = "📱 Telefonda aç"; btn.title = "Bu sayfanın karekodunu göster";
    b.appendChild(btn);
    function lib(cb) {
      if (window.qrcode) return cb();
      var sc = document.createElement("script");
      sc.src = ME ? ME.replace(/ortak\.js(\?.*)?$/, "lib/qrcode.js") : "lib/qrcode.js";
      sc.onload = cb; document.head.appendChild(sc);
    }
    btn.onclick = function () {
      lib(function () {
        var url = location.href;
        var q = qrcode(0, "M"); q.addData(url); q.make();
        var k = document.createElement("div"); k.id = "telAcK";
        k.innerHTML = '<div class="in"><h3>📱 Telefonunda aç</h3><p>Telefonunun kamerasını karekoda tut; bu sayfa telefonunda açılır.</p>' +
          '<div class="qr">' + q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }) + '</div>' +
          '<div class="ad"></div><div class="bt"><button type="button" class="c">🔗 Adresi kopyala</button><button type="button" class="k">Kapat</button></div>' +
          '<div class="gv">🔒 Okuttuğunda telefonunda çıkan adresin <b style="color:#bbb">sadolayn.github.io/SadoDepo</b> ile başladığını kontrol et. Bu site giriş, şifre ya da kart bilgisi istemez; isteyen bir sayfa açılırsa kapat.</div></div>';
        k.querySelector(".ad").textContent = url.replace(/^https?:\/\//, "");
        var kapat = function () { k.remove(); document.removeEventListener("keydown", esc); };
        var esc = function (e) { if (e.key === "Escape") kapat(); };
        document.addEventListener("keydown", esc);
        k.onclick = function (e) { if (e.target === k) kapat(); };
        k.querySelector(".k").onclick = kapat;
        k.querySelector(".c").onclick = function () {
          var t = this;
          (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { t.textContent = "✅ Kopyalandı"; }, function () { t.textContent = "Adresi seçip kopyala"; });
        };
        b.appendChild(k);
      });
    };
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", karekod); else karekod();

  // ---- 4) Site menüsü (15 Kasım 2026): PC'de solda yan menü (1200 px ve üstü), telefonda altta çubuk ve raflar (1000 px altı) ----
  // Sıra ikisinde de aynı. Bulunulan sayfa altınla yanar. Menüye yeni sayfa eklemek için yalnızca MENU dizisine satır ekle.
  // Oyunlarda, alt bilgisi olmayan (data-footer="yok") ve kendi alt çubuğu olan (data-gezinti="yok") sayfalarda yok; istemeyen sayfa: <body data-menu="yok">.
  // "📱 Telefonda aç" yan menünün içine, en alta taşınır (menünün üstüne binmesin diye).
  var MENU = [
    ["GÜNDEM"],
    ["index", "🏠", "Ana sayfa", "Ana sayfa"],
    ["isbank", "📈", "İş Bankası Gündemi", "İş Bankası"],
    ["gazete", "📜", "Resmî Gazete", "Gazete"],
    ["haberler", "📰", "Güncel Haberler", "Haberler"],
    ["bolge", "📍", "Bölge Nabzı", "Bölge"],
    ["siber", "🛡️", "Siber Nabız", "Siber"],
    ["alerts", "🔔", "Sadolayn Alerts", "Alerts"],
    ["İŞ VE HESAP"],
    ["banka", "🏦", "Bankacılık", "Bankacılık"],
    ["firma", "🧭", "Yol Gösteren", "Firma"],
    ["gunce", "📒", "Günce Tutma", "Günce"],
    ["takvim", "📅", "Takvim & Ajanda", "Takvim"],
    ["ARAÇLAR"],
    ["piyasa", "💱", "Döviz & Emtia", "Döviz"],
    ["hesap", "🧮", "Hesaplamalar", "Hesapla"],
    ["yakin", "📌", "En Yakınımda", "Yakınımda"],
    ["hava", "🌤️", "Hava Durumu", "Hava"],
    ["saha", "📡", "Saha Radarı", "Saha"],
    ["MOLA"],
    ["oyunlar", "🎮", "Oyunlar", "Oyunlar"]
  ];
  // Menü ikonları: emoji yerine sitenin kendi çizgi ikonları; her cihazda aynı görünür, renk yazıdan gelir (açık/koyu tema).
  // 25 Kasım 2026'da önizlemeydi, 22 Aralık 2026'da herkese açıldı. ?ikon=0 o cihazda eski emojilere döndürür, ?ikon=1 geri alır.
  var IKON_ON = (function () { try { var q = new URLSearchParams(location.search).get("ikon"); if (q === "0") localStorage.setItem("ikonDene", "0"); if (q === "1") localStorage.removeItem("ikonDene"); return localStorage.getItem("ikonDene") !== "0"; } catch (e) { return true; } })();
  if (IKON_ON) document.documentElement.classList.add("ikonlu");
  // Sadolayn menü ikonları: 24×24, çizgi (stroke) ikon; renk currentColor'dan gelir. Özgün, basit geometrik çizimler.
  var IKON = {
  index: '<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.6V20h13V9.6"/><path d="M10 20v-5h4v5"/>',
  isbank: '<path d="M3.5 20.5h17"/><path d="M4.5 16.5l5-5 3.5 3 6.5-7"/><path d="M15.5 7.5h4v4"/>',
  gazete: '<path d="M6 3.5h8.5l4 4v13H6z"/><path d="M14.5 3.5v4h4"/><path d="M9 11.5h6.5M9 14.5h6.5M9 17.5h4"/>',
  haberler: '<rect x="3.5" y="5" width="13.5" height="15" rx="1.6"/><path d="M17 9h3.5v8.5a2.5 2.5 0 0 1-2.5 2.5h-1"/><path d="M6.5 8.5h7.5M6.5 12h7.5M6.5 15.5h4.5"/>',
  bolge: '<path d="M12 21s-6.5-5.7-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 15.3 12 21 12 21z"/><circle cx="12" cy="9.8" r="2.4"/>',
  siber: '<path d="M12 3.5 19 6v5.6c0 4.3-2.9 7.6-7 9-4.1-1.4-7-4.7-7-9V6z"/><path d="M9 12.2l2.2 2.2 4-4.3"/>',
  alerts: '<path d="M6.2 16.5V11a5.8 5.8 0 0 1 11.6 0v5.5l1.7 2.1h-15z"/><path d="M10 20.6a2.1 2.1 0 0 0 4 0"/>',
  banka: '<path d="M3.5 9.3 12 4.5l8.5 4.8"/><path d="M5 9.5h14"/><path d="M6.8 12.2v5.6M10.3 12.2v5.6M13.7 12.2v5.6M17.2 12.2v5.6"/><path d="M4 20.5h16"/>',
  firma: '<circle cx="12" cy="12" r="8.7"/><path d="m15.6 8.4-2.2 5-5 2.2 2.2-5z"/>',
  gunce: '<rect x="5.5" y="3.5" width="13" height="17" rx="1.6"/><path d="M9 3.5v17"/><path d="M12 8h3.5M12 11.5h3.5"/>',
  takvim: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.6h17"/><path d="M8 3v4M16 3v4"/><path d="M7.6 13.4h.01M12 13.4h.01M16.4 13.4h.01M7.6 17h.01M12 17h.01" stroke-width="2.4"/>',
  2027: '<path d="M5 4.5h14v11l-4.5 5H5z"/><path d="M19 15.5h-4.5v5"/><path d="M5 8.6h14"/><path d="M9 3v3M15 3v3"/><path d="M8.6 13l2.1 2.1 3.6-3.8"/>', // köşesi kıvrık takvim yaprağı
  piyasa: '<path d="M4 8.2h14.5"/><path d="M15 4.7l3.5 3.5-3.5 3.5"/><path d="M20 15.8H5.5"/><path d="M9 12.3l-3.5 3.5L9 19.3"/>',
  hesap: '<rect x="5" y="3" width="14" height="18" rx="2.2"/><path d="M8.2 6.8h7.6v2.8H8.2z"/><path d="M8.6 13.2h.01M12 13.2h.01M15.4 13.2h.01M8.6 17h.01M12 17h.01M15.4 17h.01" stroke-width="2.4"/>',
  yakin: '<circle cx="12" cy="12" r="6.6"/><circle cx="12" cy="12" r="2.1"/><path d="M12 2.6v3M12 18.4v3M2.6 12h3M18.4 12h3"/>',
  hava: '<path d="M8.2 3.6v1.3M3.9 5.4l.9.9M2.6 9.7h1.3M12.5 5.4l-.9.9"/><path d="M5.4 12.6a3.6 3.6 0 1 1 6.4-3.4"/><path d="M8.6 20h8.7a3.4 3.4 0 0 0 .3-6.8 4.9 4.9 0 0 0-9.3.9A3 3 0 0 0 8.6 20z"/>',
  saha: '<circle cx="12" cy="12" r="8.7"/><circle cx="12" cy="12" r="4.6"/><path d="M12 12l6-6"/><circle cx="15.6" cy="14.6" r="1.1" fill="currentColor" stroke="none"/>',
  oyunlar: '<path d="M7.2 8h9.6a4.2 4.2 0 0 1 4.1 4.9l-.6 3.4a2.5 2.5 0 0 1-4.3 1.3L14.4 15.6H9.6l-1.6 2a2.5 2.5 0 0 1-4.3-1.3l-.6-3.4A4.2 4.2 0 0 1 7.2 8z"/><path d="M8.3 10.6v3.2M6.7 12.2h3.2"/><path d="M15.4 11.3h.01M17.3 13.1h.01" stroke-width="2.4"/>'
  };
  function ikonSvg(k, b) { return IKON[k] ? '<svg viewBox="0 0 24 24" width="' + b + '" height="' + b + '" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + IKON[k] + '</svg>' : ''; }
  // Kampanya kartları (ana sayfa)
  IKON.faiz = '<path d="M18.5 5.5l-13 13"/><circle cx="7.5" cy="7.5" r="2.6"/><circle cx="16.5" cy="16.5" r="2.6"/>';
  IKON.yeni = '<path d="M12 3.5l2.1 6.4 6.4 2.1-6.4 2.1L12 20.5l-2.1-6.4L3.5 12l6.4-2.1z"/>';
  IKON.sure = '<path d="M6.5 3.5h11M6.5 20.5h11"/><path d="M8 3.5c0 4.5 3 6 4 8.5 1-2.5 4-4 4-8.5M8 20.5c0-4.5 3-6 4-8.5 1 2.5 4 4 4 8.5"/>';
  IKON.tarim = '<path d="M12 21V9"/><path d="M12 9c-2.4-1.4-2.4-4 0-6 2.4 2 2.4 4.6 0 6zM12 14c-3 .3-5-1.200-5.200-4 2.900-.2 5 1.200 5.200 4zM12 14c3 .3 5-1.200 5.200-4-2.900-.2-5 1.200-5.200 4zM12 19c-3 .3-5-1.200-5.200-4 2.900-.2 5 1.200 5.200 4zM12 19c3 .3 5-1.200 5.200-4-2.900-.2-5 1.200-5.200 4z"/>';
  IKON.acilis = '<path d="M4.500 9.500h12v5.500a4.500 4.500 0 0 1-4.500 4.500H9a4.500 4.500 0 0 1-4.500-4.500z"/><path d="M16.500 11h1.200a2.400 2.400 0 0 1 0 4.800h-1.300"/><path d="M8.500 3.500c-.9 1.200.9 1.900 0 3.200M12.500 3.500c-.9 1.200.9 1.900 0 3.200"/>';
  if (window.Ortak) window.Ortak.ikon = function (k, b) { return IKON_ON ? ikonSvg(k, b) : ""; };
  var UST = { gundem: "index", 2027: "takvim", cop31: "isbank", kaza: "hesap", dilekce: "hesap" }; // alt sayfalar menüde üst sayfalarını yakar
  IKON.taksit = '<rect x="3.5" y="5.5" width="17" height="13" rx="2.2"/><path d="M3.5 9.8h17"/><path d="M7.500 14.500h.01M11 14.500h.01M14.500 14.500h.01" stroke-width="2.4"/>';
  // Taksit yalnızca alt çubukta (30 Aralık 2026, ziyaretçi önerisi). Sırayı ziyaretçi değiştirebilir (altduzen.js); burada kayıtlı sıra uygulanır.
  var KISA = ["index", "isbank", "banka", "hesap", "haberler", "gazete", "takvim", "piyasa"]; // çubukta hazır gelen kısayollar: ilk dördü telefonda, sekizi geniş ekranda
  function altSira(L) {
    var k = null; try { k = JSON.parse(localStorage.getItem("altSira") || "null"); } catch (e) {}
    if (!Array.isArray(k)) return L;
    var S = k.map(function (x) { return L.filter(function (m) { return m[0] === x; })[0]; }).filter(function (m, i, A) { return m && A.indexOf(m) === i; });
    L.forEach(function (m, i) { if (S.indexOf(m) < 0) S.splice(i ? S.indexOf(L[i - 1]) + 1 : 0, 0, m); }); // sonradan eklenen sayfa, asıl komşusunun yanına girer
    return S;
  }
  function siteMenu() {
    var bd = document.body;
    if (!bd || OYUNLAR.test(SAYFA) || bd.getAttribute("data-footer") === "yok" || bd.getAttribute("data-menu") === "yok") { document.documentElement.classList.remove("smVar"); return; }
    if (document.getElementById("sMenu")) return;
    // Kendi alt çubuğu olan sayfalar (Kaza Tutanağı, Dilekçe): PC'de yan menü var, telefonda alttaki menü çubuğu yok (çakışmasın)
    var kendiAlt = bd.getAttribute("data-gezinti") === "yok";
    var ben = UST[SAYFA] || SAYFA, esc = function (t) { return String(t).replace(/&/g, "&amp;"); };
    var st = document.createElement("style");
    st.textContent =
      "#sMenu,#sTab{display:none}" +
      // PC: yan menü. Sabit (fixed) çubuklar menünün sağına kayar. 24 Kasım 2026: .bar ve .mini yerine #bar ve #mini; aynı sınıf adlı
      // ilerleme çubukları (Hava Durumu 7 günlük, Günce) da 220 px kayıp kartın dışına taşıyordu.
      "@media (min-width:1200px){html.smVar body{padding-left:236px}" +
      "html.smVar #bar,html.smVar #mini,html.smVar .imini,html.smVar .imenu,html.smVar .menuPan,html.smVar .kz-nav,html.smVar .dl-bar{left:220px!important}" +
      "#sMenu{display:flex;flex-direction:column;position:fixed;top:0;left:0;bottom:0;width:220px;z-index:45;overflow-y:auto;padding:20px 12px 16px;box-sizing:border-box;background:rgba(8,8,8,.94);border-right:1px solid #262626;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;scrollbar-width:thin}" +
      "#sMenu .lg{display:block;margin:0 8px 14px}#sMenu .lg img{height:38px;display:block}" +
      "#sMenu h6{margin:14px 10px 6px;font:700 11px system-ui,sans-serif;letter-spacing:.14em;color:#8a8a8a}" +
      "#sMenu a.m{display:flex;gap:10px;align-items:center;padding:8px 10px;border-radius:11px;color:#f2f2f2;opacity:.84;font-size:14px;text-decoration:none;transition:background .2s,opacity .2s}" +
      "#sMenu a.m:hover{background:rgba(224,162,79,.08);opacity:1}" +
      "#sMenu a.m.on{background:linear-gradient(90deg,rgba(224,162,79,.16),rgba(224,162,79,.02));color:#f3d38a;opacity:1;box-shadow:inset 2px 0 0 #e0a24f}" +
      "html.ikonlu #sMenu a.m .e{display:flex;align-items:center;justify-content:center;width:22px;height:18px;flex:none}#sMenu a.m .e svg{display:block;width:18px;height:18px}html.ikonlu #sMenu a.m:not(.on) .e{color:#c9b991}" +
      "#sMenu .alt{margin-top:auto;padding-top:14px}#sMenu #telAc{position:static;width:100%;justify-content:center;box-shadow:none}}" +
      // Dar pencere: simgeli ince şerit (adlar fareyle üstüne gelince görünür)
      "@media (min-width:1000px) and (max-width:1199px){html.smVar body{padding-left:76px}" +
      "html.smVar #bar,html.smVar #mini,html.smVar .imini,html.smVar .imenu,html.smVar .menuPan,html.smVar .kz-nav,html.smVar .dl-bar{left:64px!important}" +
      "#sMenu{display:flex;flex-direction:column;align-items:center;position:fixed;top:0;left:0;bottom:0;width:64px;z-index:45;overflow-y:auto;padding:12px 6px;box-sizing:border-box;background:rgba(8,8,8,.94);border-right:1px solid #262626;scrollbar-width:none}" +
      "#sMenu .lg{margin:0 0 6px}#sMenu .lg img{height:20px;display:block}#sMenu h6{font-size:0;margin:6px 0;width:28px;height:1px;background:rgba(128,128,128,.4)}" +
      "#sMenu a.m{display:flex;justify-content:center;align-items:center;width:44px;height:38px;border-radius:11px;font-size:19px;text-decoration:none;opacity:.9}#sMenu a.m .l{display:none}" +
      "#sMenu a.m:hover{background:rgba(224,162,79,.12);opacity:1}#sMenu a.m.on{background:rgba(224,162,79,.2);box-shadow:inset 2px 0 0 #e0a24f;opacity:1}#sMenu .alt{display:none}}" +
      // Telefon: altta sabit çubuk (dört kısayol + Menü) ve Menü'ye dokununca açılan raflar. Hiçbir şey sağa kaymaz.
      "@media (max-width:999px){html.tbVar body{padding-bottom:calc(92px + env(safe-area-inset-bottom))!important}" +
      "#sTab{display:block;position:fixed;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:50;max-width:560px;margin:0 auto;border-radius:20px;background:rgba(14,14,14,.86);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);border:1px solid #2a2a2a;box-shadow:0 10px 30px rgba(0,0,0,.4);overflow:hidden}" +
      "#sTab .ic{display:flex;gap:2px;padding:7px}#sTab:not(.dz) .ic a:nth-of-type(n+5){display:none}" +
      "#sTab a{flex:1 1 0;min-width:0;white-space:nowrap;display:flex;flex-direction:column;align-items:center;gap:1px;padding:5px 6px;border-radius:13px;font:600 11px system-ui,sans-serif;color:#b8b8b8;text-decoration:none;transition:background .2s,transform .15s;-webkit-tap-highlight-color:transparent}" +
      "#sTab a span{font-size:19px;line-height:1.2}html.ikonlu #sTab a span{display:flex;align-items:center;justify-content:center;height:24px}#sTab a span svg{display:block}#sTab a.on{color:#f3d38a;background:rgba(224,162,79,.14)}#sTab a:active{transform:scale(.94)}" +
      "#sTab .mnB{flex:1.15 1 0;min-width:0;margin:0 3px;display:flex;flex-direction:column;align-items:center;gap:1px;padding:5px 4px;border:0;border-radius:14px;background:linear-gradient(160deg,#f3d38a,#e0a24f);color:#1a1205;font:700 11px system-ui,sans-serif;cursor:pointer;transition:transform .15s;-webkit-tap-highlight-color:transparent}" +
      "#sTab .mnB:active{transform:scale(.94)}#sTab.dz .mnB{display:none}#sTab .mnB .mnI{position:relative;display:block;width:24px;height:24px}#sTab .mnB svg{position:absolute;inset:0;transition:transform .25s cubic-bezier(.2,.7,.2,1),opacity .2s}" +
      "#sTab .mnB .mnX{opacity:0;transform:rotate(-90deg)}#sTab .mnB[aria-expanded=true] .mnX{opacity:1;transform:none}#sTab .mnB[aria-expanded=true] .mnR{opacity:0;transform:rotate(90deg)}" +
      "#sTab a:focus-visible,#sTab .mnB:focus-visible,#sRaf a:focus-visible,#sRaf button:focus-visible{outline:2px solid #f3d38a;outline-offset:2px}" +
      // Raflar: her konu bir raf, her bölüm rafta bir kutu, adı rafın önündeki etikette
      "#sPerde{position:fixed;inset:0;z-index:89;background:rgba(0,0,0,.6);opacity:0;visibility:hidden;touch-action:none;transition:opacity .2s,visibility .2s}" +
      "#sRaf{display:block;position:fixed;left:10px;right:10px;bottom:110px;z-index:90;max-width:560px;margin:0 auto;box-sizing:border-box;padding:12px 12px 10px;border-radius:20px;border:1px solid #5a4320;background:#0b0b0b;box-shadow:0 18px 44px rgba(0,0,0,.6);overflow-y:auto;overscroll-behavior:contain;opacity:0;visibility:hidden;transform:translateY(22px);transition:opacity .2s,transform .28s cubic-bezier(.2,.7,.2,1),visibility .28s}" +
      "html.rafVar #sTab{z-index:91}html.rafAcik #sPerde,html.rafAcik #sRaf{opacity:1;visibility:visible}html.rafAcik #sRaf{transform:none}" +
      "#sRaf .rB{display:flex;align-items:center;gap:8px;margin:0 2px 4px 4px}#sRaf .rB b{flex:1;min-width:0;white-space:nowrap;font:italic 700 18px Georgia,'Times New Roman',serif;color:#f3d38a}" +
      "#sRaf .rB a,#sRaf .rB button{display:flex;align-items:center;gap:6px;min-height:36px;box-sizing:border-box;padding:0 12px;border:1px solid #333;border-radius:999px;background:none;color:#cfcfcf;font:600 12.5px system-ui,sans-serif;text-decoration:none;white-space:nowrap;cursor:pointer;-webkit-tap-highlight-color:transparent}" +
      "#sRaf .rB a.on{border-color:#e0a24f;color:#f3d38a}#sRaf .rB svg{display:block}#sRaf .rB a:active,#sRaf .rB button:active{transform:scale(.96)}" +
      "#sRaf .rR{position:relative;display:flex;padding-top:6px}#sRaf .rR::before{content:'';position:absolute;left:0;right:0;bottom:25px;height:5px;border-radius:2px;background:linear-gradient(#b98a45,#6b4d20 45%,#3a2910);box-shadow:0 7px 10px rgba(0,0,0,.55)}" +
      "#sRaf .rG{display:flex;flex-direction:column;flex:5 1 0;min-width:0}#sRaf .rG.rT{flex:0 0 auto;margin:0 5px 0 8px}#sRaf h6{margin:0 0 5px 4px;font:700 11px system-ui,sans-serif;letter-spacing:.14em;color:#8f8f8f}#sRaf .rT h6{text-align:center;margin-left:0;letter-spacing:.1em}" +
      "#sRaf .rK{display:flex}#sRaf .rK a{flex:1 1 auto;min-width:40px;display:flex;flex-direction:column;align-items:center;color:#d6d6d6;font:600 11px/25px system-ui,sans-serif;text-decoration:none;white-space:nowrap;-webkit-tap-highlight-color:transparent}" +
      "#sRaf .rK span{position:relative;display:flex;align-items:center;justify-content:center;width:40px;height:38px;margin-bottom:5px;box-sizing:border-box;border:1px solid #3a3a3a;border-bottom:0;border-radius:9px 9px 2px 2px;background:linear-gradient(#232323,#151515);color:#e6cf9c;font-size:19px;transition:transform .15s}" +
      "#sRaf .rK span::before{content:'';position:absolute;top:-1px;left:50%;width:12px;height:3px;margin-left:-6px;border-radius:0 0 3px 3px;background:#8a6a35}#sRaf .rK svg{display:block}#sRaf .rK a:active span{transform:translateY(-4px)}" +
      "#sRaf .rK a.on{color:#f3d38a}#sRaf .rK a.on span{background:linear-gradient(160deg,#f3d38a,#e0a24f);border-color:#e0a24f;color:#1a1205}" +
      "html.rafAcik #sRaf .rK a{animation:rafKon .32s cubic-bezier(.2,.7,.2,1) both}html.rafAcik #sRaf .rR:nth-of-type(3) .rK a{animation-delay:.06s}html.rafAcik #sRaf .rR:nth-of-type(4) .rK a{animation-delay:.12s}@keyframes rafKon{from{opacity:0;transform:translateY(-10px)}}" +
      "@media (max-width:399px){#sRaf .rB b{font-size:16px}#sRaf .rB a,#sRaf .rB button{padding:0 10px}}" +
      "@media (max-width:339px){#sRaf .rB b{font-size:15px}#sRaf .rB svg{display:none}#sRaf{padding-left:8px;padding-right:8px}#sRaf .rK a{min-width:36px}#sRaf .rK span{width:36px}}" +
      // Katlanır telefonun iç ekranı, tablet ve yan tutulan telefon: çubukta sekiz kısayol
      "@media (min-width:600px){#sTab,#sRaf{max-width:640px}#sTab:not(.dz) .ic a:nth-of-type(-n+8){display:flex}#sRaf .rG.rT{margin:0 14px 0 22px}#sRaf .rK span{width:46px;height:42px}#sRaf .rK a,#sRaf h6{font-size:12px}}" +
      "@media (min-width:600px) and (max-height:520px){#sRaf{max-width:820px;display:grid;grid-template-columns:1fr 1fr;column-gap:16px;padding:8px 12px 4px}#sRaf .rB,#sRaf .rR:last-child{grid-column:1/-1}#sRaf .rB{margin-bottom:0}#sRaf .rR{padding-top:2px}#sRaf .rK span{width:40px;height:34px}#sRaf h6{margin-bottom:3px}}" +
      // alttaki öteki sabit düğmeler çubuğun üstüne çıkar
      "html.tbVar #ortakGez,html.tbVar #ortakYukari{bottom:calc(84px + env(safe-area-inset-bottom))!important}" +
      "html.tbVar .fab{bottom:calc(88px + env(safe-area-inset-bottom))!important}" +
      "html.tbVar .toast,html.tbVar .cp-toast,html.tbVar #kTost,html.tbVar .ortakEski,html.tbVar .atoast{bottom:calc(92px + env(safe-area-inset-bottom))!important}}" +
      // Açık mod
      "html[data-tema=\"acik\"] #sMenu{background:rgba(245,248,252,.97);border-right-color:#d3dce8}html[data-tema=\"acik\"] #sMenu h6{color:#525c6a}" +
      "html[data-tema=\"acik\"] #sMenu a.m{color:#10151c;opacity:1}html[data-tema=\"acik\"].ikonlu #sMenu a.m:not(.on) .e{color:#7a6a48}html[data-tema=\"acik\"] #sMenu a.m.on{color:#8a5a12;box-shadow:inset 2px 0 0 #8a5a12}" +
      "html[data-tema=\"acik\"] #sTab{background:rgba(255,255,255,.92);border-color:#d3dce8;box-shadow:0 10px 30px rgba(90,60,20,.15)}" +
      "html[data-tema=\"acik\"] #sTab a{color:#3d4653}html[data-tema=\"acik\"] #sTab a.on{color:#8a5a12;background:#f6ecd9}" +
      "html[data-tema=\"acik\"] #sPerde{background:rgba(30,40,55,.4)}html[data-tema=\"acik\"] #sRaf{background:#fff;border-color:#e6cf9f;box-shadow:0 18px 44px rgba(60,45,20,.25)}html[data-tema=\"acik\"] #sRaf .rB b,html[data-tema=\"acik\"] #sRaf .rK a.on{color:#8a5a12}" +
      "html[data-tema=\"acik\"] #sRaf .rB a,html[data-tema=\"acik\"] #sRaf .rB button{color:#3d4653;border-color:#c9d3e0}html[data-tema=\"acik\"] #sRaf .rB a.on{color:#8a5a12;border-color:#8a5a12}html[data-tema=\"acik\"] #sRaf h6{color:#525c6a}html[data-tema=\"acik\"] #sRaf .rK a{color:#2b333e}" +
      "html[data-tema=\"acik\"] #sRaf .rK a:not(.on) span{background:linear-gradient(#fff,#f1f4f8);border-color:#c9d3e0;color:#7a5a20}html[data-tema=\"acik\"] #sRaf .rR::before{background:linear-gradient(#e3c48c,#c39a55 45%,#9a7436);box-shadow:0 6px 9px rgba(60,45,20,.22)}html[data-tema=\"acik\"] #sRaf .rK span::before{background:#c9a566}" +
      "html[data-tema=\"acik\"] #sTab :focus-visible,html[data-tema=\"acik\"] #sRaf :focus-visible{outline-color:#8a5a12}" +
      "@media (min-width:1000px){#sRaf,#sPerde{display:none!important}}" +
      "@media (prefers-reduced-motion:reduce){#sTab a,#sTab .mnB,#sTab .mnB svg,#sMenu a.m,#sRaf,#sPerde,#sRaf .rK span{transition:none}html.rafAcik #sRaf .rK a{animation:none}}@media print{#sMenu,#sTab,#sRaf,#sPerde{display:none!important}}";
    document.head.appendChild(st);
    var yan = '<a class="lg" href="index.html" aria-label="Ana sayfa"><img src="img/logo.webp" alt="Sadolayn"></a>', alt = "";
    MENU.forEach(function (m) {
      if (m.length === 1) { yan += "<h6>" + m[0] + "</h6>"; return; }
      var on = m[0] === ben, a = ' href="' + m[0] + '.html"' + (on ? ' class="m on" aria-current="page"' : ' class="m"');
      yan += "<a" + a + ' title="' + esc(m[2]) + '"><span class="e" aria-hidden="true">' + (IKON_ON && ikonSvg(m[0], 18) || m[1]) + '</span><span class="l">' + esc(m[2]) + "</span></a>";
    });
    // g: menüdeki başlığın sırası; raflar buna göre dizilir
    var AL = [], g = -1;
    MENU.forEach(function (m) { if (m.length === 1) { g++; return; } var y = m.slice(); y.g = g; AL.push(y); if (m[0] === "banka") { y = ["taksit", "💳", "Taksit hesapla", "Taksit", "banka.html#tk"]; y.g = g; AL.push(y); } });
    var RAF = AL.slice(); // raflarda menünün kendi sırası
    KISA.slice().reverse().forEach(function (k) { AL.unshift(AL.splice(AL.findIndex(function (m) { return m[0] === k; }), 1)[0]); });
    AL.forEach(function (m, i) { m.n = i; });
    var bag = function (m, b) { return '<a href="' + (m[4] || m[0] + ".html") + '" data-k="' + m[0] + '" data-n="' + m.n + '"' + (m[0] === ben ? ' class="on" aria-current="page"' : "") + "><span>" + (IKON_ON && ikonSvg(m[0], b) || m[1]) + "</span>" + esc(m[3]) + "</a>"; };
    altSira(AL).forEach(function (m) { alt += bag(m, 22); });
    var as = document.createElement("aside"); as.id = "sMenu"; as.setAttribute("aria-label", "Site menüsü"); as.innerHTML = yan + '<div class="alt"></div>';
    var nv = document.createElement("nav"); nv.id = "sTab"; nv.setAttribute("aria-label", "Hızlı geçiş"); nv.innerHTML = '<div class="ic">' + alt + '<button type="button" class="mnB" aria-expanded="false" aria-controls="sRaf" aria-label="Bütün bölümler" data-yeni="altmenu|2027-01-01|•"><span class="mnI" aria-hidden="true">' +
      '<svg class="mnR" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 11h17M3.5 20h17"/><path d="M5.500 11V5.500h4.500V11M13.500 11V7.500h5V11M5.500 20v-4h5v4M14 20v-5.500h4.500V20"/></svg>' +
      '<svg class="mnX" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></span>Menü</button></div>';
    bd.appendChild(as); document.documentElement.classList.add("smVar");
    if (kendiAlt) { var tl = document.getElementById("telAc"); if (tl) as.querySelector(".alt").appendChild(tl); return; }
    bd.appendChild(nv); document.documentElement.classList.add("tbVar");
    var tel = document.getElementById("telAc"); if (tel) as.querySelector(".alt").appendChild(tel);
    // Canlı kur bandı (25 Kasım 2026): telefonda bu çubuğun üst şeridinde, bilgisayarda ekranın altında akar (kurbant.js).
    // Kendi alt çubuğu olan sayfalarda (Kaza, Dilekçe) yukarıdaki return yüzünden yüklenmez.
    var kb = document.createElement("script"); kb.src = "kurbant.js"; kb.defer = true; document.head.appendChild(kb);
    var ad = document.createElement("script"); ad.src = "altduzen.js"; ad.defer = true; document.head.appendChild(ad); // çubuğu sıralama
    raflar(nv, RAF, bag, ben);
  }
  // Menü düğmesi ve raflar (1 Ocak 2027): çubukta ilk dört kısayol (600 px ve üstünde sekiz) durur, bütün bölümler Menü'ye dokununca raflarda görünür.
  // Kısayolları ziyaretçi "Sırala" ile seçer (altduzen.js); sıralama bitince "altduzen" olayı gelir ve çubukla raflar yenilenir.
  function raflar(nv, RAF, bag, ben) {
    var H = document.documentElement, ic = nv.firstChild, mn = ic.querySelector(".mnB"), cw = null, zm = 0;
    var perde = document.createElement("div"); perde.id = "sPerde";
    var raf = document.createElement("nav"); raf.id = "sRaf"; raf.setAttribute("aria-label", "Bütün bölümler");
    function diz() {
      var S = [].map.call(ic.querySelectorAll("a[data-k]"), function (a) { return a.dataset.k; }), ozel = false, R = RAF.slice();
      try { ozel = !!localStorage.getItem("altSira"); } catch (e) {}
      if (ozel) R.sort(function (a, b) { return S.indexOf(a[0]) - S.indexOf(b[0]); });
      var gr = function (n) { var L = R.filter(function (m) { return m.g === n && m[0] !== "index"; }), ad = MENU.filter(function (m) { return m.length === 1; })[n][0];
        return '<div class="rG' + (L.length === 1 ? " rT" : "") + '"><h6>' + ad + '</h6><div class="rK">' + L.map(function (m) { return bag(m, 23); }).join("") + "</div></div>"; };
      raf.innerHTML = '<div class="rB"><b>Depoda ne var?</b><a href="index.html"' + (ben === "index" ? ' class="on" aria-current="page"' : "") + ">" + ikonSvg("index", 16) + 'Ana sayfa</a><button type="button" class="rS">Sırala</button></div>' +
        '<div class="rR">' + gr(0) + '</div><div class="rR">' + gr(1) + '</div><div class="rR">' + gr(2) + gr(3) + "</div>";
      orta();
    }
    // Menü düğmesi görünen kısayolların tam ortasında durur (klavye sırası da görünen sırayla aynı kalsın diye yeri gerçekten değişir)
    function orta() { var A = ic.querySelectorAll("a[data-k]"), h = A[innerWidth >= 600 ? 4 : 2]; if (h && mn.nextSibling !== h && !nv.classList.contains("dz")) ic.insertBefore(mn, h); }
    function yer() { var b = Math.round(innerHeight - nv.getBoundingClientRect().top) + 8; raf.style.bottom = b + "px"; raf.style.maxHeight = Math.max(160, innerHeight - b - 8) + "px"; }
    function acikMi() { return H.classList.contains("rafAcik"); }
    function ac(klavye) {
      clearTimeout(zm); yer(); H.classList.add("rafVar", "rafAcik"); mn.setAttribute("aria-expanded", "true");
      if (window.CloseWatcher) try { cw = new CloseWatcher(); cw.onclose = function () { cw = null; kapat(true); }; } catch (e) {} // telefonun geri hareketi sayfadan çıkmak yerine rafları kapatır
      if (klavye) { var i = raf.querySelector(".rK a"); setTimeout(function () { i.focus({ preventScroll: true }); }, 60); }
    }
    function kapat(odak) {
      if (!acikMi()) return; if (cw) { var c = cw; cw = null; c.onclose = null; c.destroy(); }
      if (odak && raf.contains(document.activeElement)) mn.focus({ preventScroll: true });
      H.classList.remove("rafAcik"); mn.setAttribute("aria-expanded", "false"); zm = setTimeout(function () { H.classList.remove("rafVar"); }, 280);
    }
    diz(); document.body.appendChild(perde); document.body.appendChild(raf);
    nv.addEventListener("click", function (e) { if (!e.target.closest(".mnB")) return kapat(); if (acikMi()) kapat(); else ac(e.detail === 0); });
    perde.addEventListener("click", function () { kapat(); });
    raf.addEventListener("click", function (e) {
      if (e.target.closest(".rS")) { kapat(); if (window.AltDuzen) window.AltDuzen.ac(e.detail === 0); return; }
      if (e.target.closest("a") && !e.ctrlKey && !e.metaKey && !e.shiftKey) kapat();
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !cw) kapat(true); });
    document.addEventListener("altduzen", diz);
    addEventListener("resize", function () { if (innerWidth >= 1000) kapat(); orta(); if (acikMi()) yer(); });
    addEventListener("pagehide", function () { kapat(); });
    if (window.ResizeObserver) new ResizeObserver(function () { if (acikMi()) yer(); }).observe(nv); // canlı kur şeridi sonradan gelirse
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", siteMenu); else siteMenu();
})();
// 10 Kasım: günün ilk girişinde anma ekranı, 09.05'te site açıksa siren (anma.js yalnızca o gün yüklenir)
(function () {
  var d = new Date(); if (d.getMonth() !== 10 || d.getDate() !== 10) return;
  var s = document.createElement("script"); s.src = "anma.js"; s.defer = true; document.head.appendChild(s);
})();

// Ekran dışındaki sürekli (sonsuz) animasyonlar uyur, görününce kaldığı yerden sürer: pil ve işlemci için (11 Kasım 2026).
// Tek seferlik giriş animasyonlarına dokunmaz. Bir öğe hiç uyumasın isterse kendisine ya da atasına class="uyumaz" verilir.
(function () {
  if (!("IntersectionObserver" in window) || !document.getAnimations) return;
  var st = document.createElement("style"); st.textContent = ".uyku,.uyku::before,.uyku::after{animation-play-state:paused!important}"; document.head.appendChild(st);
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle("uyku", !e.isIntersecting); }); }, { rootMargin: "120px 0px" });
  function tara() {
    document.getAnimations().forEach(function (a) {
      var ef = a.effect, t = ef && ef.target;
      if (!t || !(t instanceof Element) || t._uyk || !ef.getTiming || ef.getTiming().iterations !== Infinity || t.closest(".uyumaz")) return;
      if (ef.pseudoElement) return; // ::before/::after sahibiyle birlikte uyur
      t._uyk = 1; io.observe(t);
    });
  }
  function basla() { setTimeout(tara, 2500); setTimeout(tara, 9000); }
  if (document.readyState === "complete") basla(); else addEventListener("load", basla);
})();
