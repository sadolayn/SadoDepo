const $ = (x) => document.getElementById(x);
const esc = Ortak.esc; // ortak.js
const CATS = [
  ["Tarihçe", "#e0a24f", "🏛️"],
  ["Şubeler", "#3a50f0", "🏦"],
  ["Maximum", "var(--accent)", "💳"],
  ["Black", "#f0c674", "🖤"],
  ["Kampanya", "#3fc283", "🎁"],
  ["İşCep", "var(--dijital)", "📲"],
  ["📅 Takvim", "#e0a24f", "📅"],
  ["Tümü", null, "📋"],
  ["📰 Güncel", "#5d8fe0", "📰"],
  ["🎬 Video", "#d32f2f", "🎬"],
  ["Haber", "var(--haber)", "🗞️"],
  ["Ürün", "var(--urun)", "🧾"],
  ["Dijital", "var(--dijital)", "💡"],
  ["KAP", "var(--kap)", "📢"],
  ["👔 Atamalar", "#b48cf0", "👔"],
  ["Soru", "#e0a24f", "❓"],
  ["Finans", "#3a50f0", "📊"],
];
const LBL = { "KTakvim": "Kampanya<br>takvimi", "Pazarama": "Pazarama", "Kartsiz": "Kartsız<br>öde", "Medya": "Medya", "Maximum": "Kampanyalar", "📰 Güncel": "Güncel", "📅 Takvim": "Takvim", "Soru": "Günün sorusu", "Tarihçe": "Tarihçe", "Kampanya": "Banka<small>Kampanya</small>", "Black": "İş Black<br>İş Plus", "Haberler": "Haberler<br><small>Güncel · KAP</small>" };
// Ana menü: 5 + 4 kutucuk. Haber türleri (Tümü, Güncel, Video, Haber, Ürün, Dijital, KAP) "Haberler" altında ikinci sırada açılır.
const MENU = [["Tarihçe", "🏛️"], ["İşCep", "📲"], ["Black", "🖤"], ["Maximum", "🎁"], ["KTakvim", "⏳"], ["Haberler", "📰"], ["Şubeler", "📍"], ["Pazarama", "🛒"], ["Kartsiz", "💳"], ["Medya", "📣"], ["Soru", "❓"]];
const NEWS = ["Tümü", "📰 Güncel", "🎬 Video", "Haber", "Ürün", "Dijital", "KAP", "👔 Atamalar"];
const NLBL = { "Tümü": "📋 Tümü", "📰 Güncel": "⚡ Güncel", "🎬 Video": "🎬 Video", "Haber": "🗞️ Haber", "Ürün": "🧾 Ürün", "Dijital": "💡 Dijital", "KAP": "📢 KAP", "👔 Atamalar": "👔 Atamalar" };
let lastNews = "Tümü"; try { lastNews = localStorage.getItem("isbankNews") || "Tümü"; } catch (e) {}
const TUR = { MaxiPuan: "var(--maxipuan)", Taksit: "var(--taksit)", "İndirim": "var(--indirim)", Puan: "var(--puan)" };
const color = (k) => (CATS.find((c) => c[0] === k) || [])[1] || "var(--muted)";
const fmtDay = (d) => new Date(d + "T12:00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric", weekday: "long" });
let bkamp = null, blk = null, fin = null, yat = null, kontrol = null, iscep = null, subeler = null, newsUpd = null, all = [], camps = [], campUpd = null, cat = "Tümü", live = [], liveUpd = null, vids = [], vidsOk = null;
try { cat = localStorage.getItem("isbankCat") || "Tümü"; } catch (e) {}
let finSec = "veri"; // Finansal bilgiler alt başlığı: veri · ozet · takvim · sunum
if (cat === "📅 Takvim") { cat = "Finans"; finSec = "takvim"; }
if (cat === "Kampanya") { cat = "Maximum"; try { const k = JSON.parse(localStorage.getItem("isbankKamp") || "{}"); localStorage.setItem("isbankKamp", JSON.stringify({ ...k, kay: "isbank" })); } catch (e) {} } // eski Banka Kampanya → Kampanyalar › İş Bankası
if (location.hash === "#maximum") cat = "Maximum"; // ana sayfadaki kampanya hatırlatıcısından gelince
let kYeni = location.hash === "#yeni"; // ana sayfadaki "son 5 günde N yeni" etiketinden gelince: Kampanyalar › Yeni gelenler
if (kYeni) cat = "Maximum";
// Ana sayfadaki Açılış kartından (Faiz & Kredi / Yeni gelen kutuları): Kampanyalar açılır ve sayfa doğrudan süzülmüş listeye iner
// Bölüm adresin içinde gelir (#yeniliste-ticari); düz #yeniliste her zaman "Hepsi" açar.
// (27.11.2026: eskiden Kampanyalar'da en son seçilen bölüm hatırlanıyordu; "Sen yokken 6 yeni" deyip yalnızca Ticari'deki 1 kampanyayı gösteriyordu.)
const kYH = /^#yeniliste(?:-(bireysel|ticari))?$/.exec(location.hash);
const kGit = location.hash === "#kliste" || !!kYH || location.hash === "#senyokken";
let kYeniSeg = ""; // Yeni gelenlerde bölüm: "" hepsi · bireysel · ticari (ana sayfada Bireysel/Ticari'ye basınca o bölüm açılır)
if (kGit) { cat = "Maximum"; if (kYH) { kYeni = true; kYeniSeg = kYH[1] || ""; } }
// ✨ Ana sayfadaki "Sen yokken N yeni kampanya"dan gelince: tam o N kampanya (adresleri bu sekmede, sessionStorage'da)
let kSY = null;
if (location.hash === "#senyokken") { cat = "Maximum"; kYeni = true; try { const a = JSON.parse(sessionStorage.getItem("senYokkenK") || "null"); if (Array.isArray(a) && a.length) kSY = a; } catch (e) {} }
let ayr = "black", ipl = null; try { ayr = localStorage.getItem("isbankAyr") || "black"; } catch (e) {}
if (location.hash === "#isplus") { cat = "Black"; ayr = "plus"; }
// Ana sayfadaki kayan yazıdan gelince
if (location.hash === "#iscep" || location.hash === "#odul" || location.hash === "#iscep-maxi") cat = "İşCep";
const odulGit = location.hash === "#odul"; // ana sayfadaki kupadan gelince ödül kartına kaydır
if (location.hash === "#guncel") { cat = "📰 Güncel"; lastNews = cat; } // ana sayfadaki kayan yazıdaki önemli haberden
if (location.hash === "#kap") { cat = "KAP"; lastNews = cat; }
if (location.hash === "#haber") { cat = "Haber"; lastNews = cat; } // ana sayfadaki kayan yazıdaki Genel Müdür sözünden
if (location.hash === "#video") { cat = "🎬 Video"; lastNews = cat; } // ana sayfadaki kayan yazıdaki bayram videosundan
if (location.hash === "#atamalar") { cat = "👔 Atamalar"; lastNews = cat; } // ana sayfadaki ÖNEMLİ atama haberinden
if (location.hash === "#black") { cat = "Black"; ayr = "black"; }
if (location.hash === "#kampanya") cat = "Kampanya";
if (location.hash === "#haberler") { cat = "Tümü"; lastNews = cat; } // ana sayfadaki "Sen yokken" kartından
{ const HK = { subeler: "Şubeler", soru: "Soru", tarihce: "Tarihçe", ktakvim: "KTakvim", pazarama: "Pazarama", kartsiz: "Kartsiz", medya: "Medya" }, hk = HK[location.hash.slice(1)]; if (hk) cat = hk; } // ana sayfa aramasından ve favorilerden gelince

// ===== "Yeni" takibi: okunmamış içerik düğmede kırmızı sayı olarak görünür, bakınca düşer =====
let SEEN = null, NEWNOW = new Set();
try { SEEN = JSON.parse(localStorage.getItem("isbSeen2") || "null"); } catch (e) {}
const idsFor = (k) => {
  if (k === "Tümü") return all.map((h) => "n:" + (h.url || h.baslik));
  // Kampanyalar: son 5 günde listeye giren kampanyalar + 15 Kasım'a kadar "Kampanyalar yenilendi" duyurusu (bir kez açınca düşer)
  if (k === "Maximum") return KH && KH.isbank ? kYeniListe().map((x) => "k:" + x.url).concat(Date.now() < new Date("2026-11-16T00:00:00+03:00") ? ["d:kampanya-yenilendi"] : []) : camps.map((c) => "c:" + c.baslik);
  // İşCep: yalnızca son 14 günde çıkan sürüm "yeni" sayılır (eski sürümler hafıza temizlenince yeniden YENİ görünüyordu)
  if (k === "İşCep") return iscep ? iscep.surumler.filter((v) => (Date.now() - new Date(v.tarih + "T12:00:00")) / 864e5 <= 14).map((v) => "v:" + v.surum) : [];
  if (k === "📰 Güncel") return live.map((x) => "g:" + (x.u || x.t));
  if (k === "🎬 Video") return vids.map((x) => "y:" + x.u);
  if (k === "Finans") return fin ? ["f:" + fin.periods[fin.periods.length - 1]] : [];
  // Soru: son 21 günde eklenen sorular menüde sayı rozetiyle görünür
  if (k === "Soru") return (typeof ISQ !== "undefined" ? ISQ : []).filter((q) => q[5] && (Date.now() - new Date(q[5] + "T00:00:00")) / 864e5 <= 21).map((q) => "s:" + q[0]);
  if (k === "Şubeler" || k === "Tarihçe" || k === "Black") return [];
  if (k === "Kampanya") return bkamp ? bkamp.kategoriler.flatMap((c) => c.kampanyalar.filter((x) => !x.bitis || daysLeft(x.bitis) >= 1).map((x) => "b:" + x.url)) : [];
  if (k === "📅 Takvim") return [];
  if (k === "👔 Atamalar") return atamaListe().map((h) => "n:" + (h.url || h.baslik));
  return all.filter((h) => h.kategori === k).map((h) => "n:" + (h.url || h.baslik));
};
function seenInit() {
  if (SEEN) return;
  // İlk ziyarette: son 3 günün haberleri, son 1 haftanın İşCep sürümü, son 12 saatin güncel haberleri ve
  // 3 günden yeni eklenmiş (bitişi uzak) kampanyalar "yeni" sayılır; gerisi okunmuş kabul edilir
  SEEN = {};
  const ago = (d) => (Date.now() - new Date(d.length === 10 ? d + "T12:00:00" : d)) / 864e5;
  all.forEach((h) => { if (ago(h.tarih) > 3) SEEN["n:" + (h.url || h.baslik)] = 1; });
  if (iscep) iscep.surumler.forEach((v) => { if (ago(v.tarih) > 7) SEEN["v:" + v.surum] = 1; });
  live.forEach((x) => { if (!x.d || ago(x.d) > 0.5) SEEN["g:" + (x.u || x.t)] = 1; });
  vids.forEach((x) => { if (!x.d || ago(x.d) > 7) SEEN["y:" + x.u] = 1; });
  camps.forEach((c) => { if (!campUpd || ago(campUpd) > 3) SEEN["c:" + c.baslik] = 1; });
  if (fin) SEEN["f:" + fin.periods[fin.periods.length - 1]] = 1;
  seenSave();
}
// Hafıza 600 kaydı geçince en eskiler silinir; ama sayfada hâlâ duran içeriğin kaydı silinmez (yoksa yeniden "YENİ" görünür)
function seenSave() { try { const k = Object.keys(SEEN); if (k.length > 600) { const dur = new Set(); ["Tümü", "Maximum", "İşCep", "📰 Güncel", "🎬 Video", "Finans", "Soru", "Kampanya", "👔 Atamalar"].forEach((c) => { try { idsFor(c).forEach((x) => dur.add(x)); } catch (e) {} }); let fazla = k.length - 600; for (const x of k) { if (fazla <= 0) break; if (x[0] !== "_" && !dur.has(x)) { delete SEEN[x]; fazla--; } } } localStorage.setItem("isbSeen2", JSON.stringify(SEEN)); } catch (e) {} }
const unseen = (k) => idsFor(k).filter((id) => !SEEN[id]);
function markSeen(k) { NEWNOW = new Set(unseen(k)); NEWNOW.forEach((id) => (SEEN[id] = 1)); seenSave(); }
const isNew = (id) => NEWNOW.has(id);

function renderChips() {
  const su = unseen("Finans").length;
  $("subeBar").classList.toggle("active", cat === "Finans");
  $("subeNew").hidden = !(su && cat !== "Finans"); $("subeNew").textContent = su;
  $("subeBar").onclick = () => { cat = cat === "Finans" ? "Tümü" : "Finans"; try { localStorage.setItem("isbankCat", cat); } catch (e) {} renderList(); renderChips(); icerigeKay(); };
  const go = (k) => { cat = k; if (NEWS.includes(k)) { lastNews = k; try { localStorage.setItem("isbankNews", k); } catch (e) {} } try { localStorage.setItem("isbankCat", cat); } catch (e) {} renderList(); renderChips(); icerigeKay(); };
  const inNews = NEWS.includes(cat);
  const nU = unseen("Tümü").length + unseen("📰 Güncel").length + unseen("🎬 Video").length;
  $("chips").innerHTML = MENU.map(([k, ic]) => {
    const on = k === "Haberler" ? inNews : k === cat;
    const u = k === "Haberler" ? nU : unseen(k).length;
    return `<button data-k="${k}" class="${on ? "active" : ""}${u && !on ? " hasnew" : ""}"><i>${ic}</i><span>${LBL[k] || k}</span>${u && !on ? `<em>${u > 9 ? "9+" : u}</em>` : ""}</button>`;
  }).join("");
  $("chips").querySelectorAll("button").forEach((b) => (b.onclick = () => go(b.dataset.k === "Haberler" ? (NEWS.includes(lastNews) ? lastNews : "Tümü") : b.dataset.k)));
  $("nsub").hidden = !inNews;
  const nb = (k) => { const u = k === cat ? 0 : unseen(k).length; return `<button type="button" data-n="${k}" class="${k === cat ? "on" : ""}">${NLBL[k]}${u ? `<b>${u > 9 ? "9+" : u}</b>` : ""}</button>`; };
  $("nsub").innerHTML = inNews ? `<div class="tsat"><span class="tlab">📡 Kaynak</span><div class="tgrid">${["Tümü", "📰 Güncel", "🎬 Video"].map(nb).join("")}</div></div><div class="tsat"><span class="tlab">🏷️ Tür</span><div class="tgrid">${["Haber", "Ürün", "Dijital", "KAP", "👔 Atamalar"].map(nb).join("")}</div></div>` : "";
  $("nsub").querySelectorAll("[data-n]").forEach((b) => (b.onclick = () => go(b.dataset.n)));
  altGuncelle();
}
// Seçili kalem: ince çubukta adı, alt başlıklar kalemin renginde "▼ … altında" kutusunda
function altGuncelle() {
  const a = $("chips").querySelector("button.active") || ($("subeBar").classList.contains("active") ? $("subeBar") : null);
  let c = a && a !== $("subeBar") ? getComputedStyle(a).getPropertyValue("--c").trim() || "#e0a24f" : "#5d7cff";
  if (cat === "Maximum" && KH && KH.isbank) c = K_KAY[kKay][3]; // Kampanyalar: seçili kaynağın rengi
  const ad = a ? (a === $("subeBar") ? "📊 Finansal bilgiler" : `${a.querySelector("i").textContent} ${a.querySelector("span").innerHTML.replace(/<br\s*\/?>|<small>/gi, " ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim()}`) : "İş Bankası Gündemi";
  $("iminiCur").innerHTML = esc(ad); $("imini").style.setProperty("--c", c);
  const k = $("altkutu"), var1 = !$("nsub").hidden && $("nsub").innerHTML.trim(), var2 = !$("tfil").hidden && $("tfil").innerHTML.trim();
  k.classList.toggle("kampk", cat === "Maximum");
  k.hidden = !(var1 || var2);
  if (!k.hidden && a) {
    k.style.setProperty("--c", c);
    $("altbas").innerHTML = `▼ <b>${esc(ad)}</b> <span>· alt başlıklar</span><em class="sec"></em>`;
    seciliOzet();
    const r = a.getBoundingClientRect(), kr = k.getBoundingClientRect();
    k.style.setProperty("--ok", Math.max(16, Math.min(kr.width - 16, r.left + r.width / 2 - kr.left)) + "px");
  }
}
// Daralmış kutuda seçili alt başlıklar tek satırda yazı olarak görünür (ör. "Tümü · Haber")
function seciliOzet() {
  const e = $("altbas").querySelector(".sec"); if (!e) return;
  const sec = [...$("altkutu").querySelectorAll("#nsub button.on, #tfil button.on")].map((b) => { const c = b.cloneNode(true); c.querySelectorAll("b, em").forEach((x) => x.remove()); return c.textContent.replace(/\s+/g, " ").trim(); }).filter(Boolean);
  e.textContent = sec.join(" · ");
}
// Alt başlık satırları sonradan dolabilir (ör. İşCep ipuçları veriyle gelir): değişince kutuyu güncelle
(function () { let bekle = 0; const mo = new MutationObserver(() => { if (bekle) return; bekle = requestAnimationFrame(() => { bekle = 0; altGuncelle(); }); });
  ["nsub", "tfil"].forEach((id) => mo.observe($(id), { attributes: true, attributeFilter: ["hidden", "class"], childList: true })); })();
// Alt başlık kutusunda düz sekme düğmeleri (Şubeler, Banka Kampanya)
const altSekme = (attr, v, ic, ad, n, on) => `<button type="button" ${attr}="${esc(v)}" class="${on ? "on" : ""}"><i>${ic}</i>${esc(ad)}${n != null ? `<b>${n}</b>` : ""}</button>`;
// Bir bölüme kay: üstteki ince çubuk ve alt başlık kutusu onu örtmesin
// Başlığa dokununca o bölüme git: üst kutu kaydırınca daraldığı için kutu yerine oturduktan sonra konum yeniden ölçülür
// (yoksa hedef daralan kutunun boşluğu kadar kayar, bir sonraki bölüm görünür)
function bolumeGit(el) {
  const yer = () => { const k = $("altkutu"), alt = k.hidden ? $("imini").offsetHeight : k.getBoundingClientRect().bottom; return Math.max(0, el.getBoundingClientRect().top + scrollY - alt - 8); };
  let n = 0;
  const git = () => { const y = yer(); if (Math.abs(y - scrollY) < 2 || n++ > 3) return; window.scrollTo({ top: y, behavior: "auto" }); requestAnimationFrame(() => requestAnimationFrame(git)); };
  git();
}
function bolumeKay(el) {
  const h = $("imini").offsetHeight + ($("altkutu").hidden ? 0 : $("altkutu").offsetHeight) + 8;
  window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - h), behavior: "smooth" });
}
// Kaydırma: kısa alt başlık kutusu üstte yapışık durur. Uzun kutu (4'ten çok başlık) sayfayla kayar; tamamen yukarı çıkınca
// yerine üstte tek satırlık sabit çubuk gelir (seçili başlık + "Değiştir"). Kutunun yerini #altIz tutar: içerik zıplamaz, kutu açılıp kapanarak titremez.
// Şubeler'de kaydırdıkça doğru başlık yanar
(function () {
  const k = $("altkutu"), iz = $("altIz");
  const say = () => [...k.querySelectorAll("#nsub button, #tfil button")].filter((b) => b.offsetParent || k.classList.contains("dar")).length;
  let dar = false, boy = 0;
  function birak() { dar = false; k.classList.remove("dar", "acik"); k.style.left = k.style.width = ""; iz.style.height = ""; }
  let acikY = null;
  function kontrol() {
    if (k.hidden) { if (dar) birak(); k.classList.remove("uzun"); return; }
    // Açılan süzgeç paneli sayfa kaydırılınca kendiliğinden kapanır (kampanyaların üstünü kapatıp kalmasın)
    if (k.classList.contains("acik")) { if (acikY == null) acikY = scrollY; else if (Math.abs(scrollY - acikY) > 40) { k.classList.remove("acik"); acikY = null; seciliOzet(); } } else acikY = null;
    const ust = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--iminiH")) || 0;
    const uzun = dar || say() > 0; // her alt başlık kutusu yukarı kaydırınca tek satırlık çubuğa iner (eskiden yalnızca 4'ten çok başlığı olanlar)
    k.classList.toggle("uzun", uzun);
    const izr = iz.getBoundingClientRect();
    if (!dar && uzun && izr.top + k.offsetHeight < ust + 24) {
      // Kutu gözden çıktı: sabit çubuğa dönüşür, kapladığı yer #altIz'de kalır (liste aynı yerde durur)
      const l0 = $("list").getBoundingClientRect().top;
      boy = k.offsetHeight; dar = true;
      k.classList.add("dar"); seciliOzet(); k.style.left = izr.left + "px"; k.style.width = izr.width + "px"; iz.style.height = boy + "px";
      const d = $("list").getBoundingClientRect().top - l0; if (d) iz.style.height = boy - d + "px";
    } else if (dar && izr.top + boy > ust + 34) birak(); // kutunun yeri yeniden göründü: kutu yerine döner
    else if (dar) { k.style.left = izr.left + "px"; k.style.width = izr.width + "px"; } // ekran döndürülünce
    if (cat === "Şubeler") subeIz();
  }
  function subeIz() {
    const t = $("tfil"), sinir = $("imini").offsetHeight + k.offsetHeight + 30; let akt = "agBox";
    ["agBox", "sfBox", "ilkBox", "notBox"].forEach((id) => { const el = $(id); if (el && el.getBoundingClientRect().top <= sinir) akt = id; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4 && $("notBox")) akt = "notBox";
    const hedef = [...t.querySelectorAll("button[data-sj]")].find((b) => b.dataset.sj === akt && !b.dataset.sm);
    if (hedef && !hedef.classList.contains("on") && !subeKayiyor) t.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b === hedef));
  }
  window.addEventListener("scroll", kontrol, { passive: true }); window.addEventListener("resize", kontrol);
  // Dar kutuya dokununca aç; açıkken bir başlık seçilince yine daralır
  k.addEventListener("click", (e) => {
    if (!k.classList.contains("dar") || e.target.closest(".kara")) return;
    if (!k.classList.contains("acik")) { k.classList.add("acik"); e.stopPropagation(); return; }
    if (e.target.closest(".altbas")) k.classList.remove("acik");
    else if (e.target.closest("button")) setTimeout(() => { k.classList.remove("acik"); seciliOzet(); }, 0);
  }, true);
})();
let subeKayiyor = 0;
// Kaleme dokununca: kalemler yukarı kayar, içerik (varsa alt başlıklarla) çubuğun hemen altına gelir
let ilkCizim = true;
function icerigeKay() {
  if (ilkCizim) return;
  requestAnimationFrame(() => {
    altGuncelle();
    const st = document.querySelector(".stick"), top = st.getBoundingClientRect().bottom + window.scrollY - 58;
    window.scrollTo({ top: Math.max(0, top), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });
}

// Bitişe kalan gün: son gün 1, ertesi gün 0 ya da eksi (biten kampanya için "> 0" ile bakılır; -0 da biter sayılır)
// Ekranda yazan "Son N gün": İşCep gibi bugün sayılmaz (30 Kasım biten kampanya 1 Kasım'da "Son 29 gün"); bitiş günü "Son gün".
// daysLeft bugünü de sayar (bitiş günü 1) ve süresi geçenleri ayıklamada kullanılır; ona dokunulmaz.
const sonN = (n) => n - 1;
function daysLeft(d) {
  const end = new Date(d + "T23:59:59"), now = new Date();
  return Math.ceil((end - now) / 86400000);
}
// Tarih yazısı: bu yıl biten "31 Aralık", başka yılda biten "31 Aralık 2027" (25 Kasım 2026: yıl yazılmayınca 31.12.2027'de biten
// ÖKC kampanyası bu yılın 31 Aralık'ı sanıldı, yanındaki "Son 401 gün" çelişkili göründü)
function trGun(d, ay) {
  const t = new Date(d + "T12:00:00"), o = { day: "numeric", month: ay || "long" };
  if (t.getFullYear() !== new Date().getFullYear()) o.year = "numeric";
  return t.toLocaleDateString("tr-TR", o);
}
// Uzak bitiş: 60 günden fazla varsa gün yerine ay yazılır ("Son 401 gün" yerine "13 ay kaldı")
function ayKaldi(d) {
  const b = new Date(), e = new Date(d + "T12:00:00");
  return (e.getFullYear() - b.getFullYear()) * 12 + e.getMonth() - b.getMonth() - (e.getDate() < b.getDate() ? 1 : 0);
}
const kalanYaz = (n, d) => (sonN(n) > 60 ? `${ayKaldi(d)} ay kaldı` : `Son ${sonN(n)} gün`);
let campTur = "Tümü";
// ===== Ay başı kampanya hatırlatıcısı (takvime eklenir) =====
function icsReminder() {
  const p = (n) => String(n).padStart(2, "0"), d = new Date();
  const y = d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear(), m = (d.getMonth() + 1) % 12 + 1;
  const st = `${y}${p(m)}01`, en = `${y}${p(m)}02`, stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Sadolayn//Kampanya//TR", "BEGIN:VEVENT", "UID:sado-aybasi-" + stamp + "@sadolayn", "DTSTAMP:" + stamp,
    "DTSTART;VALUE=DATE:" + st, "DTEND;VALUE=DATE:" + en, "RRULE:FREQ=MONTHLY;BYMONTHDAY=1", "TRANSP:TRANSPARENT",
    "SUMMARY:🎯 Ay başı: kampanyalara bak", "DESCRIPTION:Yeni ayın ilk haftası! İşCep, Maximum Mobil ya da Maxi ile kampanyalara göz atıp katılmayı unutma. https://sadolayn.github.io/SadoDepo/isbank.html#maximum",
    "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Ay başı: kampanyalara bak", "TRIGGER:PT9H", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); a.download = "ay-basi-kampanya.ics"; document.body.appendChild(a); a.click(); a.remove();
}
// ===== Öne çıkanlar: çoğu kişinin işine yarayan başlıklar (güncel kampanyalar otomatik eşleşir) =====
const ONE = [
  { ic: "🛒", kisa: "Market", ad: "Market alışverişi", re: /market|migros|carrefour|a101|şok|bim|getir/i, rehber: "Market kampanyaları ay başında yenilenebilir; birçok kampanyada katılım gerekebilir." },
  { ic: "📱", kisa: "Elektronik", ad: "Elektronik & teknoloji", re: /mediamarkt|samsung|apple|teknosa|vatan|elektronik|telefon|bilgisayar/i, rehber: "Telefon, bilgisayar ve beyaz eşyada MaxiPuan ve taksit fırsatları sık gelir; büyük alışverişten önce buraya bak.", tum: "https://www.maximum.com.tr/kampanyalar/elektronik-kampanyalari", tumAd: "Elektronik kampanyaları" },
  { ic: "🎓", kisa: "Eğitim", ad: "Eğitim · özel okul & dershane", re: /eğitim|egitim|okul|dershane|kurs|üniversite/i, sezon: [7, 8, 9, 0, 1],
    sonra: "Özel okul ödemelerinde İş Bankası dönem dönem taksit kampanyaları yapıyor; güncel olanlar aşağıda listelenir. Hangi okulların dâhil olduğu kampanya sayfasındaki listede yazar.",
    rehber: "Eğitim ödemelerinde ilave taksit: Aralık 2026 kampanyasında Maximum anlaşmalı seçili eğitim kurumlarında Maximum özellikli kredi kartlarıyla yapılan 2–9 taksitli işlemlere <b>3 ilave taksit</b> ekleniyor (1–31 Aralık 2026). İlave taksit, işlem sırasında POS'ta kurum tarafından seçilmelidir. Kurum listesi, geçerli kartlar ve koşullar kampanya sayfasında.", link: "https://www.isbank.com.tr/kampanyalar/egitim-odemelerinize-ilave-taksit-firsati", bitis: "2026-12-31" },
  { ic: "🇹🇷", kisa: "TROY", ad: "TROY özellikli kartlar", re: /\btroy\b(?!\s*apple)/i, sonra: "TROY, Türkiye'nin yerli kart ödeme sistemi. TROY logolu İş Bankası kredi kartı, Bankamatik ve MaxiPara kartlarına özel indirimler düzenli olarak çıkıyor; güncel olanlar aşağıda listelenir.", rehber: "TROY, Türkiye'nin yerli kart ödeme sistemi. TROY logolu İş Bankası kredi kartı, Bankamatik ve MaxiPara kartlarına özel indirimler var: örneğin D&R'da 1.000 TL ve üzeri alışverişe <b>200 TL indirim</b>, toplamda 1.000 TL'ye kadar (25 Kasım – 31 Aralık 2026). Kapsam dışı mağazalar ve koşullar kampanya sayfasında.", link: "https://www.maximum.com.tr/kampanyalar/is-bankasi-troy-kartina-drcomtr-ve-dr-mobilde-indirim-firsati", bitis: "2026-12-31" },
  { ic: "🎂", kisa: "25. yıl", ad: "Maximum 25. yıla özel", re: /25\.?\s?yıl/i, rehber: "Maximum 2026'da 25. yaşını kutluyor. Yıl boyunca \"25. yıla özel\" MaxiPuan, indirim ve taksit kampanyaları çıkıyor; yenileri listeye eklendikçe burada görünür." },
  { ic: "🖤", kisa: "Black", ad: "Black'e özel", re: /black/i, rehber: "İş Black ve Maximiles Black sahiplerine özel ayrıcalıklar: ücretsiz para transferi, vadeli hesapta ek faiz, otopark, otel ve lounge indirimleri.", black: true },
  { ic: "⛽", kisa: "Akaryakıt", ad: "Akaryakıt & yol", re: /shell|opet|bp|akaryakıt|hgs|ogs|otopark/i, rehber: "Akaryakıt ve HGS kampanyaları sık sık çıkabilir; HGS talimatını kartına bağlayınca ödeme unutulmaz." },
  { ic: "✈️", kisa: "Seyahat", ad: "Seyahat & tatil", re: /ets|tatil|otel|uçak|bilet|tur|pazarama tatil/i, rehber: "Uçak bileti ve otelde peşin fiyatına taksit ve MaxiPuan fırsatları yaz ve bayram dönemlerinden önce artabilir.", tum: "https://www.maximum.com.tr/kampanyalar/seyahat-kampanyalari", tumAd: "Seyahat kampanyaları" },
  { ic: "🏥", kisa: "Sağlık", ad: "Sağlık · hastane, doktor, diş", re: /sağlık|saglik|hastane|doktor|hekim|eczane|diş|klinik|optik|göz/i, rehber: "Hastane, doktor muayenesi, diş ve göz kliniği gibi <b>peşin sağlık harcamalarında</b> Maximum dönem dönem faizsiz taksit kampanyası yapıyor (ör. \"Peşin sağlık harcamalarınızda 2 ay faizsiz taksitlendirme\"). Güncel olanlar aşağıda listelenir; koşullar kampanya sayfasında." },
  { ic: "👗", kisa: "Giyim", ad: "Giyim & kozmetik", re: /giyim|kozmetik|moda|ayakkabı|zara|lc waikiki|koton|defacto|forever|under armour|lumberjack|inditex/i, rehber: "Giyim ve kozmetikte hem toplam harcamaya MaxiPuan hem de markalarda peşin fiyatına 6 taksit fırsatları sık çıkar; sezon başları ve indirim dönemleri öncesi bak.", tum: "https://www.isbank.com.tr/kampanyalar/giyim-aksesuar-kampanyalari", tumAd: "Giyim ve aksesuar kampanyaları" },
  { ic: "🛋️", kisa: "Ev", ad: "Ev · mobilya & beyaz eşya", re: /mobilya|beyaz eşya|ikea|doğtaş|dogtas|yatsan|desa|dyson|miele|demirdöküm|bellona|istikbal|arçelik|vestel|dekorasyon/i, rehber: "Mobilya, beyaz eşya ve küçük ev aletlerinde (IKEA, Doğtaş, Dyson, Miele gibi) peşin fiyatına 6–9 taksit ve MaxiPuan kampanyaları var. Büyük alışverişte taksit sayısı ile MaxiPuan'ı karşılaştır." },
  { ic: "🛍️", kisa: "Online", ad: "E-ticaret · online alışveriş", re: /e-ticaret|eticaret|online|trendyol|hepsiburada|amazon|n11|pazarama(?! tatil)/i, rehber: "Trendyol, Hepsiburada, Amazon gibi sitelerde peşin fiyatına taksit ve e-ticaret toplamına MaxiPuan fırsatları sık sık yenilenebilir. Kartının internet alışverişine açık olduğundan emin ol." },
  { ic: "🍽️", kisa: "Yeme-içme", ad: "Yeme-içme & yemek siparişi", re: /restoran|restaurant|yeme|kafe|cafe|yemek|uber eats|getiryemek|yemeksepeti|starbucks|burger/i, rehber: "Restoran, kafe ve yemek siparişi uygulamalarında indirim ve MaxiPuan kampanyaları çıkar; çoğunda kampanyaya katılım ya da uygulamada Maximum kartın seçili olması gerekir." },
  { ic: "🐾", kisa: "Pati", ad: "Maximum Pati Kart · evcil dostlar", re: /pati|evcil|mama|royal canin|veteriner|pet/i, rehber: "Evcil hayvanı olanlara özel <b>Maximum Pati Kart</b>: mama, veteriner ve pet shop harcamalarında ayrıcalıklar, Pati Kart'a özel indirimler (ör. Royal Canin'de ek indirim) sunuluyor; güncel olanlar aşağıda listelenir.", link: "https://www.isbank.com.tr/maximum-pati-kart", linkAd: "Maximum Pati Kart (isbank.com.tr)" },
  { ic: "🧾", kisa: "Fatura·vergi", ad: "Fatura, vergi & talimat", re: /fatura|vergi|igdaş|igdas|tapu|harç|talimat/i, rehber: "Vergi, harç ve bazı faturalar (ör. İGDAŞ) için dönem dönem sonradan 3 aya varan taksit kampanyaları çıkıyor; fatura talimatına MaxiPuan veren kampanyalar da sık görülür. Güncel olanlar aşağıda listelenir." },
];
function oneHtml() {
  const m = new Date().getMonth();
  const order = ONE.slice().sort((a, b) => ((b.sezon || []).includes(m) ? 1 : 0) - ((a.sezon || []).includes(m) ? 1 : 0));
  const match = (g) => camps.filter((c) => g.re.test(c.baslik + " " + c.ozet)).length + (g.black && blk && blk.ayricaliklar ? Math.min(6, blk.ayricaliklar.length) : 0);
  const tiles = `<div class="otiles">${order.map((g, i) => { const n = match(g), hot = (g.sezon || []).includes(m) && (!g.bitis || daysLeft(g.bitis) > 0);
      return `<button type="button" class="ot${hot ? " hot" : ""}" data-go="one${i}"><i>${g.ic}</i><span>${g.kisa || g.ad}</span>${n ? `<em>${n}</em>` : ""}</button>`; }).join("")}
    <button type="button" class="ot pay" data-tur="📲 Kartsız öde"><i>📲</i><span>Kartsız öde</span>${Date.now() < new Date("2026-11-03T00:00:00+03:00") ? '<em class="y">YENİ</em>' : ""}</button></div>`;
  return `<div class="ohead">⭐ Öne çıkanlar<span>Başlığa dokun, o bölüme git · kampanya satırına dokun, resmî sayfası açılır</span></div>` + tiles + order.map((g, i) => {
    const L = camps.filter((c) => g.re.test(c.baslik + " " + c.ozet)).concat(g.black && blk && blk.ayricaliklar ? blk.ayricaliklar.slice(0, 6).map((k) => ({ baslik: k.baslik, bitis: k.bitis || "2026-12-31" })) : []);
    const hot = (g.sezon || []).includes(m) && (!g.bitis || daysLeft(g.bitis) > 0);
    return `<div class="ocard${hot ? " hot" : ""}" id="one${i}"><div class="oh"><i>${g.ic}</i><b>${g.ad}</b>${hot ? '<span class="newtag">TAM ZAMANI</span>' : ""}<em>${L.length ? L.length + " kampanya" : ""}</em></div>
      <p>${g.bitis && daysLeft(g.bitis) <= 0 ? g.sonra : g.rehber}${g.bitis && daysLeft(g.bitis) > 0 ? ` <b style="color:#ffb27a">${daysLeft(g.bitis) <= 1 ? "Son gün." : `Son ${sonN(daysLeft(g.bitis))} gün.`}</b>` : ""}</p>
      ${L.map((c) => { const t = `<span>${esc(c.baslik)}${c.url ? '&nbsp;<i class="oarr">↗</i>' : ""}</span><small>${daysLeft(c.bitis) <= 3 ? "🔥 " : ""}${trGun(c.bitis, "short")}</small>`;
        return c.url ? `<a class="omini olnk" href="${esc(c.url)}" target="_blank" rel="noopener">${t}</a>` : `<div class="omini">${t}</div>`; }).join("")}
      <div class="olinks">${g.link && !(g.bitis && daysLeft(g.bitis) <= 0) ? `<a class="olink" href="${Ortak.url(g.link)}" target="_blank" rel="noopener">${g.linkAd || "Kampanya koşulları"} ↗</a>` : ""}${g.link2 ? `<a class="olink" href="${Ortak.url(g.link2)}" target="_blank" rel="noopener">${g.link2Ad} ↗</a>` : ""}${!g.black && !g.link2 ? `<a class="olink dim" href="${g.tum || "https://www.maximum.com.tr/kampanyalar"}" target="_blank" rel="noopener">${g.tumAd || "maximum.com.tr'de tüm kampanyalar"} ↗</a>` : ""}</div>${g.black ? `<button type="button" class="olink tolink" data-cat="Black" style="background:none;border:none;padding:0">🖤 Black sayfasına git ›</button>` : ""}</div>`;
  }).join("") + `<a class="maxlink" href="https://www.maximum.com.tr/kampanyalar" target="_blank" rel="noopener">Tüm Maximum kampanyaları ↗</a>`;
}
// ===== Kartsız öde: Maximum ile temassız ve yeni ödeme yolları =====
// Kaynaklar: isbank.com.tr/iscep-mobil-temassiz-odeme, .../maxsticker-kart, .../maximum-karttan-samsung-akilli-saat-ile-odeme-yapma-kolayligi, .../tr-karekod-ile-odeme; yüzle ödeme duyurusu (Haziran 2025)
const ODE = [
  { ic: "💳", ad: "Temassız kart", k: "Kart", alt: "En bilinen yol", p: "Kartı POS'a yaklaştır, o kadar. Temassız limitin üstündeki tutarlarda POS kart şifreni ister.", n: "Temassız özelliğini İşCep'te kartının ayarlarından açıp kapatabilirsin." },
  { ic: "📱", ad: "Telefonla öde", k: "Telefon", alt: "İşCep · Maximum Mobil", p: "NFC'li Android telefonda kart cebinde kalır. Ekran kilidi açık olsun yeter, uygulamayı açman gerekmez. 2.500 TL altı şifresiz, üstünde POS'ta şifre sorulur.", n: "Maximum Mobil › Kartlarım › kartın sağ üstündeki temassız simgesi · İşCep › Kartlar › Mobil Temassız Ödeme", u: "https://www.isbank.com.tr/iscep-mobil-temassiz-odeme", ua: "isbank.com.tr" },
  { ic: "⌚", ad: "Akıllı saatle öde", k: "Saat", alt: "Samsung · Wear OS", p: "Telefon cepte, bilek POS'a: Wear OS 3.0 ve üzeri Samsung saatlerde Maximum Mobil uygulamasıyla ödenir.", n: "Saatteki Maximum Mobil › \"Saat ile Öde\"yi aç, temassız uygulama olarak Maximum'u ve kartını seç.", u: "https://www.isbank.com.tr/bankamizi-taniyin/maximum-karttan-samsung-akilli-saat-ile-odeme-yapma-kolayligi", ua: "isbank.com.tr" },
  { ic: "🏷️", ad: "MaxSticker", k: "MaxSticker", alt: "Yapıştır, öde", yeni: true, p: "Kredi kartının gücü küçük bir etikette: telefonun arkasına ya da sık kullandığın bir eşyaya yapıştırırsın. Üzerinde kart numarası, son kullanma tarihi ve CVV yoktur.", n: "İşCep › MaxSticker Kartlarım'dan başvurulur. Limit sıfırdan başlar, İşCep'ten sen belirlersin. Metal ve MagSafe kılıfların üstünde çalışmaz.", u: "https://www.isbank.com.tr/maxsticker-kart", ua: "isbank.com.tr", kn: "ℹ️ Şu an MaxSticker'a özel kampanya yok; çıkınca burada görünür." },
  { ic: "🙂", ad: "Yüzle öde", k: "Yüzle", alt: "Kart, telefon, şifre yok", p: "Hizmetin sunulduğu mağazalarda kasadaki kameraya bakarak ödersin. Banka Haziran 2025'te Visa iş birliğiyle duyurdu; ilk aşamada seçili CarrefourSA mağazalarında.", n: "İşCep'te yüzünü bir kez tanımla ve ödemelerin yansıyacağı kredi kartını seç.", u: "https://www.dha.com.tr/ekonomi/is-bankasi-yuz-tanima-teknolojisi-ile-odeme-donemini-baslatiyor-2661768", ua: "duyuru haberi" },
  { ic: "🔳", ad: "TR Karekod", k: "Karekod", alt: "QR ile öde", p: "POS'taki karekodu telefonunla okut, kartını ya da hesabını seç, tutarı onayla. Kart çıkarmana gerek yok; Maximum Mobil'le de olur.", n: "İşCep › Ödeme Yap › Karekod ile öde › kodu okut › Onayla", u: "https://www.isbank.com.tr/tr-karekod-ile-odeme", ua: "isbank.com.tr" },
  { ic: "🅿️", ad: "İşPay", k: "İşPay", alt: "Online, kart bilgisi yok", p: "İnternet alışverişinde ödeme adımında İşPay'i seçersin; kart bilgisi girmeden kredi kartı, MaxiPuan, havale, Taksitli Ek Hesap ya da Anında Alışveriş Kredisi ile ödersin.", n: "Alışveriş sitesinin ödeme sayfasında \"İşPay\" seçeneğine dokun, İş Bankası ile onayla.", u: "https://www.isbank.com.tr/bankamizi-taniyin/is-bankasi-odeme-deneyimini-ispay-ile-tek-platformda-topladi", ua: "isbank.com.tr" },
];
// Kartsız ödemeye kampanyalar (resmî sayfalardan doğrulandı; yollar: hangi ödeme yollarında geçerli)
const ODE_K = [ // 1 Aralık 2026: mobil temassız/karekod 600 TL (Ekim) ve Shell (15 Kasım) bitti, yeni dönem yok; ETS İşPay 1–31 Aralık 2026 için yenilendi
  { ic: "✈️", ad: "ETS'de İşPay ile 1.000 TL'ye varan ek MaxiPuan", tl: 1000, od: "Tek seferde 45.000 TL+ → 350 TL · 70.000 TL+ → 700 TL · 120.000 TL+ → <b>1.000 TL</b>", yollar: ["🅿️"], bas: "2026-12-01", bitis: "2026-12-31",
    not: "Önce İşCep / Maximum Mobil › Kampanyalar › <b>KATIL</b>. Etstur sitesinde ödeme adımında <b>İşPay</b>'i seç ya da İşCep › Hayatım › Seyahatim › Etstur'dan öde. Kampanyadan bir kez yararlanılır; ayrıntı kampanya sayfasında.", u: "https://www.isbank.com.tr/kampanyalar/etsde-iscep-seyahatime-ozel-ek-maxipuan-firsati" },
];
const kGun = (k) => daysLeft(k.bitis);
// Ödeme yolu kutucukları menünün altındaki yapışkan alt başlık kutusunda durur: dokununca sayfa kayar ama kutucuklar kaybolmaz
function odeTiles(K) {
  const t = $("tfil"), tag = (o) => K.filter((k) => k.yollar.includes(o.ic));
  t.innerHTML = ODE.map((o, i) => { const n = tag(o).length; return `<button type="button" data-go="ode${i}" class="mt" style="--c:${o.yeni ? "#3fc283" : n ? "#e0a24f" : "#5aa9f0"};grid-column:span 12"><i>${o.ic}</i><span>${esc(o.k)}</span>${o.yeni ? "<em>🆕</em>" : n ? `<em>🎁${n}</em>` : ""}</button>`; }).join("");
  t.className = "tfil mtiles ipm"; t.hidden = false;
  t.onclick = (e) => { const b = e.target.closest("button[data-go]"); if (!b) return; t.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); const el = $(b.dataset.go); if (el) bolumeGit(el); };
}
function odeHtml() {
  const K = ODE_K.filter((k) => kGun(k) > 0);
  odeTiles(K);
  const known = new Set(K.map((k) => k.u));
  const L = camps.filter((c) => !known.has(c.url) && /temassız|temassiz|karekod|qr|maxsticker|saat ile|yüz ile|işpay|ispay/i.test(c.baslik + " " + c.ozet));
  const tag = (o) => K.filter((k) => k.yollar.includes(o.ic));
  const kCard = (k, i) => { const n = kGun(k); return `<a class="kz" id="kz${i}" href="${esc(k.u)}" target="_blank" rel="noopener">
      <div class="kzh"><i>${k.ic}</i><b>${k.ad}</b><span class="${n <= 3 ? "u" : ""}">${n <= 1 ? "Son gün" : kalanYaz(n, k.bitis)}</span></div>
      <div class="kzo">${k.od}</div>
      <div class="kzy">${k.yollar.map((y) => { const o = ODE.find((x) => x.ic === y); return `<em>${y} ${o ? o.ad : ""}</em>`; }).join("")}</div>
      <p>${k.not}</p><small>${trGun(k.bas)} – ${trGun(k.bitis)} · koşullar ↗</small></a>`; };
  return `<div class="pay-hero"><b>📲 Kartsız öde, kazan</b><span>Telefon, saat, karekod, MaxSticker, yüz ya da İşPay… Kartsız ödemeye özel kampanyalar ve hangi yolun nerede geçtiği tek yerde.</span>
      ${K.length ? `<div class="hsum"><b>${K.length}</b> kampanya · toplam <b>${K.reduce((t, k) => t + k.tl, 0).toLocaleString("tr-TR")} TL</b>'ye varan MaxiPuan</div>` : ""}</div>
    <div class="ohead" style="margin-top:4px">🎁 Kartsız ödemeye kampanyalar<span>Kartın üstüne dokun, resmî kampanya sayfası açılır</span></div>
    ${K.map(kCard).join("")}
    ${L.length ? `<div class="ocard">${L.map((c) => `<a class="omini olnk" href="${esc(c.url || "https://www.maximum.com.tr/kampanyalar")}" target="_blank" rel="noopener"><span>${esc(c.baslik)}&nbsp;<i class="oarr">↗</i></span><small>${trGun(c.bitis, "short")}</small></a>`).join("")}</div>` : ""}
    <div class="ohead" style="margin-top:16px">🧭 Ödeme yolları<span>Nasıl açılır, hangi kampanyada geçerli</span></div>
    <div class="pay-grid">${ODE.map((o, i) => { const T = tag(o); return `<div class="pay${o.yeni ? " new" : ""}" id="ode${i}"><div class="ph"><i>${o.ic}</i><div><b>${o.ad}${o.yeni ? ' <span class="newtag">YENİ</span>' : ""}</b><small>${o.alt}</small></div></div>
      <p>${o.p}</p><div class="pn">👉 ${o.n}</div>
      ${T.length ? `<div class="pk">${T.map((k) => `<button type="button" data-go="kz${ODE_K.indexOf(k)}">🎁 ${k.ad}</button>`).join("")}</div>` : o.kn ? `<div class="pk none">${o.kn}</div>` : ""}
      ${o.u ? `<a class="olink" href="${esc(o.u)}" target="_blank" rel="noopener">Ayrıntılar · ${o.ua} ↗</a>` : ""}</div>`; }).join("")}</div>
    <a class="maxlink" href="https://www.maximum.com.tr/kampanyalar" target="_blank" rel="noopener">Yeni kartsız ödeme kampanyaları · maximum.com.tr ↗</a>
    <div class="pay-tip">🔒 Kartın, telefonun ya da MaxSticker'ın kaybolursa İşCep'ten hemen geçici olarak kapatabilirsin.</div>`;
}
// ===== Black: İş Black programı (2 kademe) + Maximiles Black kart =====
// Kaynak: isbank.com.tr duyurusu (23.01.2026), maximiles.com.tr Maximiles Black sayfası, İş Bankası lounge kampanya sayfası
// ===== Ayrıcalık programları: İş Black (varlığa göre) · İş Plus (İşCep ve kart kullanımına göre) =====
function ayrSecHtml() {
  // İş Black / İş Plus seçimi menünün altında, yapışkan alanda durur (aşağı kaydırınca da görünür)
  const t = $("tfil");
  t.className = "tfil aysec"; t.hidden = false;
  t.innerHTML = `<button type="button" data-ayr="black" class="${ayr !== "plus" ? "on" : ""}">🖤 İş Black<small>varlığa göre</small></button><button type="button" data-ayr="plus" class="p ${ayr === "plus" ? "on" : ""}">💠 İş Plus<small>İşCep ve kart kullanımına göre</small></button>`;
  t.onclick = (e) => { const b = e.target.closest("[data-ayr]"); if (!b) return; ayr = b.dataset.ayr; try { localStorage.setItem("isbankAyr", ayr); } catch (x) {} renderList(); icerigeKay(); };
  return "";
}
function isplusHtml() {
  const J = ipl;
  if (!J) return `<div class="empty">İş Plus bilgileri yüklenemedi. <a href="https://www.isbank.com.tr/isplus" target="_blank" rel="noopener" style="color:var(--accent)">isbank.com.tr/isplus ↗</a></div>`;
  const S = J.seviyeler;
  return `<div class="isplus">
      <div class="bh"><span>İŞCEP VE KART KULLANIMINA GÖRE</span><b>İş Plus</b><small>${esc(J.ozet)}</small></div>
      <div class="ipt3">${S.map((x) => `<div style="--c:${x.renk}"><em>${esc(x.ad.toUpperCase())}</em><b>${esc(x.kart)}+</b><span>30 günde kart harcaması</span><i>${x.ek === "Ek koşul yok" ? "ek koşul yok" : "+ " + esc(x.ek)}</i></div>`).join("")}</div>
      <p class="iort">✔️ Üç seviyede de ortak koşul: ${esc(J.ortak)}. Hesap hep <b>son 30 güne</b> bakar.</p>
      <table class="iptab"><thead><tr><th>Ayrıcalık</th>${S.map((x) => `<th style="color:${x.renk === "#2a3a9c" ? "#8fa2ff" : x.renk}">${esc(x.ad)}</th>`).join("")}</tr></thead><tbody>
        ${J.ayricaliklar.map((a) => `<tr><td><a href="${Ortak.url(a.u)}" target="_blank" rel="noopener">${a.ic} ${esc(a.ad)}</a></td>${a.son && gunIst() > a.son && (!a.son_v || a.son_v.join() === a.v.join())
          ? `<td colspan="${a.v.length}"><a class="gunO" href="${Ortak.url(a.u)}" target="_blank" rel="noopener">bankanın sayfasında ↗</a></td>` // "son" tarihinden sonra eski değer yazılmaz
          : a.v.map((v) => `<td class="${v === "–" ? "n" : ""}">${esc(v)}</td>`).join("")}</tr>`).join("")}
      </tbody></table>
      <p>📍 Seviyeni gör: <b>${esc(J.nerede)}</b></p>
      <a href="${Ortak.url(J.kaynak)}" target="_blank" rel="noopener">İş Plus'ın tüm koşulları ↗</a>
    </div>
    <div class="ipadim"><b>💡 Seviye nasıl yükselir?</b>
      <div><i style="--c:${S[0].renk}"></i><span><b>Turkuaz → Mavi:</b> kart harcamasını ayda ${esc(S[1].kart)}'ye çıkarıp <b>1 fatura talimatı</b> vermen yeter (ya da hesabına 30 günde 90.000 TL gelmesi). Kazancı: ayda 4 ücretsiz EFT/FAST, markette %10, kitap ve sinemada %10.</span></div>
      <div><i style="--c:${S[1].renk}"></i><span><b>Mavi → Lacivert:</b> ayda ${esc(S[2].kart)} kart harcaması + <b>3 fatura talimatı</b> (ya da 120.000 TL gelen para). Kazancı: ayda 6 ücretsiz EFT/FAST, %15 indirimler, konser ve yapay zekâ platformlarında %15.</span></div>
      <div><i style="--c:#e0a24f"></i><span>En kolay adım çoğu zaman <b>fatura talimatı</b>: elektrik, su, telefon faturasını İşCep'ten talimata bağlamak hem seviyeyi yükseltir hem gecikmeyi önler.</span></div>
    </div>
    <details class="ipdet"><summary>Hangi harcamalar sayılır, seviye ne zaman değişir?</summary>
      <p>✅ <b>Sayılır:</b> ${esc(J.harcama_dahil)}</p>
      <p>❌ <b>Sayılmaz:</b> ${esc(J.harcama_haric)}</p>
      <p>🔄 ${esc(J.guncelleme)}</p>
      <p>ℹ️ ${esc(J.dahil_degil)}</p>
    </details>`;
}
// Black Ek Hesap indirimli oranları (isbank.com.tr kampanya sayfası; ayrıcalığın bitişi 31.12.2026). 2.12.2026: TCMB'nin KMH azami faizi
// 1.12.2026'da %4,08'e inince banka oranları yeniledi (%4,15 / %4,10 → %3,98 / %3,93). Azami faiz yeniden düşer de oranlar tavanın üstünde
// kalırsa son: "YYYY-AA-GG" (son geçerli gün) ve eski: [mevcut v] eklenir; o tarihten sonra hücre bankanın sayfasına bağlanır.
const EK_BLACK = { v: ["%3,98", "%3,93"], u: "https://www.isbank.com.tr/kampanyalar/is-black-ek-hesap-faiz-oraninda-indirim-ayricaligi" };
const gunIst = () => new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10); // İstanbul günü
const ekBlackHucre = () => !EK_BLACK.son || gunIst() <= EK_BLACK.son || EK_BLACK.v.join() !== (EK_BLACK.eski || []).join()
  ? `<td>${EK_BLACK.v[0]}</td><td class="p">${EK_BLACK.v[1]}</td>`
  : `<td colspan="2"><a class="gunO" href="${EK_BLACK.u}" target="_blank" rel="noopener">bankanın sayfasında ↗</a></td>`;
function blackHtml() {
  return `<div class="blk">
      <div class="bh"><span>BİLGİ · RESMÎ DEĞİL</span><b>İş Black</b><small>Varlığına göre kendiliğinden tanımlanan ayrıcalık programı · başvuru gerekmez</small></div>
      <div class="tiers">
        <div class="tier"><em>BLACK</em><b>1 milyon TL</b><span>ve üzeri güncel ya da aylık ortalama varlık</span></div>
        <div class="tier plus"><em>BLACK PLUS</em><b>4 milyon TL</b><span>ve üzeri güncel ya da aylık ortalama varlık</span></div>
      </div>
      <table class="bt"><thead><tr><th></th><th>Black</th><th class="p">Black Plus</th></tr></thead><tbody>
        <tr><td>💰 Maksimum Vadeli Hesap'ta ek faiz</td><td>+%1</td><td class="p">+%3</td></tr>
        <tr><td>➕ Ek Hesap faiz oranı</td>${ekBlackHucre()}</tr>
        <tr><td>🌍 Yurt dışı para transferi</td><td>–</td><td class="p">ayda ilk 2 ücretsiz<small style="display:block;font-weight:500;font-size:10.5px;opacity:.75">25.000 TL'ye kadar · muhabir masrafı hariç</small></td></tr>
        <tr><td>🔐 Kiralık kasa depozitosu</td><td>–</td><td class="p">alınmaz</td></tr>
        <tr><td>📈 İş Portföy uzman görüşmesi</td><td>–</td><td class="p">3 ayda bir</td></tr>
      </tbody></table>
      <div class="bcom"><b>Diğer ayrıcalıklardan</b>
        <span>💸 İşCep ve İnternet Şubesi'nden sınırsız ücretsiz havale/EFT/FAST</span><span>🏧 Yurt içi ATM'lerden ücretsiz para çekme</span><span>👤 Kişiye özel temsilci</span><span>☎️ Çözüm Merkezi'nde öncelik</span>
        <span>💱 İŞ'te FX ile döviz-altın-gümüş</span><span>📰 Günlük piyasa ve aylık fon bülteni</span><span>✈️ Bilet.com'da uçuş ve transfer indirimi</span><span>🎭 Kültür-sanat harcamalarında indirim (Black %20, Black Plus %50; üst sınırlı)</span>
        <span>🛡️ Anadolu Sigorta'da İşCep'e özel indirimler</span><span>🏖️ Girişte ücret alınmayan İş Black BES planı</span></div>
      <p>Kademe, İş Bankası'ndaki güncel ya da aylık ortalama varlığa göre belirlenir; koşullar bankanın sayfasında.</p>
      <a href="https://www.isbank.com.tr/is-black" target="_blank" rel="noopener">İş Black ayrıcalıklarının tamamı ↗</a>
    </div>
    <div class="blk card">
      <div class="bh"><span>SEYAHAT KARTI</span><b>Maximiles Black</b><small>Seyahat edenler için MaxiMil kazandıran kart · 1 MaxiMil = 1 TL</small></div>
      <ul>
        <li>✈️ MaxiMil kazanımı varlığa göre artar (market, akaryakıt, seyahat, restoran, e-ticaret)</li>
        <li>🛋️ Havalimanı lounge ayrıcalığı ve <b>Fast Track</b> ile hızlı geçiş</li>
        <li>🅿️ Otoparklarda indirim (havalimanları dâhil)</li>
        <li>🛡️ Alışveriş sigortası</li>
        <li>🌍 Bilet ve konaklama kartla ödenirse yurt dışı seyahat sigortası (limitler kart sayfasında)</li>
        <li>🧭 Seyahat, restoran ve etkinlik için bilgi-organizasyon servisi</li>
      </ul>
      <div class="lounge"><b>Lounge indirimi (İş Bankası'ndaki varlığa göre)</b>
        <div><span>4–8 milyon TL</span><em>İGA & Sabiha Gökçen %50</em></div>
        <div><span>8 milyon TL+</span><em>%100'e varan + 1 misafir</em></div>
        <div><span>Tüm Maximiles</span><em>Esenboğa, İzmir, Bodrum TAV %50</em></div></div>
      <p>Asgari kart limiti, yıllık kart ücreti ve güncel koşullar için bankanın sayfasına bak.</p>
      <a href="https://www.isbank.com.tr/maximiles-black" target="_blank" rel="noopener">Maximiles Black sayfası ↗</a>
    </div>
    <details class="bilmek"><summary><span>💡 Biliyor muydunuz?</span><em>Diğer bankadaki parayı İşCep'ten aktarma… <u>dokun</u></em></summary>
      <div class="bring"><b>💸 Diğer bankadaki parayı İşCep'ten aktarma</b>
        <span>Diğer bankalardaki vadesiz TL hesabındaki parayı, o bankaya gitmeden İşCep'ten İş Bankası'na aktarabilirsin: <b>Para Aktar › İş Bankası Hesabıma Para Getir</b>. Hesapları bir kez <b>Hesaplarım › Diğer Banka Hesabı/Kartı Ekle</b> ile eklersen bakiyelerini de İşCep'te görürsün. Hizmet Açık Bankacılık altyapısıyla çalışır; parayı gönderen banka kendi ücretini uygulayabilir.</span>
        <a href="https://www.isbank.com.tr/acik-bankacilik" target="_blank" rel="noopener">Açık Bankacılık nasıl çalışır ↗</a></div>
    </details>`;
}
// ===== Kampanyalar: kredi kartı dışındaki banka kampanyaları (isbank.com.tr, her gün kontrol) =====
let bkSec = ""; try { bkSec = localStorage.getItem("isbankBk") || ""; } catch (e) {}
function renderBankaKamp() {
  const fd = (d) => trGun(d);
  $("upd").innerHTML = `🔄 İş Bankası kampanyaları her gün kontrol edilir${bkamp ? ` · son kontrol <b>${fd(bkamp.kontrol)}</b>` : ""}<br>ℹ️ Liste, bankaların kendi kampanya sayfalarında o gün yayında olanları gösterir; katılım koşulları ve süresi için kampanyanın kendi sayfası esastır.`;
  // Bitiş günü geçen kampanya, ertesi sabahki derlemeyi beklemeden listeden düşer; sayı da ona göre azalır, boş kalan kategori gizlenir
  const K0 = ((bkamp && bkamp.kategoriler) || []).map((c) => { const L = c.kampanyalar.filter((x) => !x.bitis || daysLeft(x.bitis) >= 1);
    return { ...c, kampanyalar: L, adet: c.adet != null ? Math.max(L.length, c.adet - (c.kampanyalar.length - L.length)) : c.adet }; }).filter((c) => c.kampanyalar.length);
  if (bkSec && !K0.some((c) => c.ad === bkSec)) bkSec = "";
  const t = $("tfil");
  t.className = "tfil sekme";
  t.innerHTML = altSekme("data-bk", "", "🎁", "Tümü", K0.reduce((a, c) => a + c.kampanyalar.length, 0), !bkSec) + K0.map((c) => altSekme("data-bk", c.ad, c.ic, c.ad, c.kampanyalar.length, bkSec === c.ad)).join("");
  t.hidden = !K0.length;
  t.onclick = (e) => { const b = e.target.closest("button[data-bk]"); if (!b) return; bkSec = b.dataset.bk; try { localStorage.setItem("isbankBk", bkSec); } catch (er) {} renderBankaKamp(); icerigeKay(); };
  const K = bkSec ? K0.filter((c) => c.ad === bkSec) : K0;
  const sabit = `<div class="bkhero"><b>🎁 Bankacılık kampanyaları</b><span>Kartla harcama dışındaki fırsatlar: maaş, emeklilik, kredi, sigorta, para transferi ve fatura.</span></div>
    <div class="bkgrid">
      <div class="bkc"><i>💸</i><b>Havale · EFT · FAST</b><span>İşCep ve İnternet Şubesi'nden 7/24 FAST ile anında para gönder. İş Black müşterilerine İşCep ve İnternet Şubesi'nden havale, EFT ve FAST ücretsiz.</span></div>
      <div class="bkc"><i>💰</i><b>Maksimum Vadeli Hesap</b><span>Birikimine vadeli faiz; İş Black'te +%1, Black Plus'ta +%3 ek faiz.</span></div>
    </div>`;
  $("list").innerHTML = (bkSec ? "" : sabit) + K.map((c) => `<div class="bkcat">
      <a class="bkh" href="${esc(c.url)}" target="_blank" rel="noopener"><i>${c.ic}</i><b>${esc(c.ad)}</b>${c.adet != null ? `<em>${c.adet} kampanya</em>` : ""}<small>↗</small></a>
      ${c.kampanyalar.map((x) => `<a class="bkit" href="${esc(x.url)}" target="_blank" rel="noopener">${isNew("b:" + x.url) ? '<span class="newtag">YENİ</span> ' : ""}<b>${esc(x.baslik)}</b>${x.ozet ? `<span>${esc(x.ozet)}</span>` : ""}${x.bitis ? `<small>Bitiş: ${fd(x.bitis)}</small>` : ""}</a>`).join("")}
    </div>`).join("") + `<a class="maxlink" href="https://www.isbank.com.tr/kampanyalar" target="_blank" rel="noopener">İş Bankası'nın tüm kampanyaları ↗</a>`;
}
// ===== Pazarama: MaxiPuan ve MaxiMil kullanımı (maximum.com.tr ve maximiles.com.tr, Ekim 2026'da doğrulandı; MaxiMil tarihi 1 Aralık 2026'da yenilendi) =====
const PAZ = { milMin: 5000, milMax: 1000, milBitis: "2026-12-31", // 1 Aralık 2026: kampanya 1–31 Aralık 2026 için yenilendi (maximiles.com.tr kampanya sayfası; 5.000 TL sepet, işlem başına 1.000 MaxiMil, koşullar aynı)
   milKaynak: "https://www.maximiles.com.tr/kampanyalar/maximillerinizi-maximum-mobildeki-pazarama-online-alisveriste-kullanabilirsiniz", puanKaynak: "https://www.maximum.com.tr/maxipuan" };
function pazHtml() {
  const milAktif = new Date() <= new Date(PAZ.milBitis + "T23:59:59");
  const ilgili = camps.filter((c) => /pazarama/i.test(c.baslik + " " + c.ozet));
  return `<div class="pz">
    <div class="pzHero"><span class="pzTag">🛒 PAZARAMA</span><b>Puanların Pazarama'da nakit gibi</b><span>İş Bankası'nın alışveriş platformu Pazarama'da MaxiPuan ve MaxiMil'lerini doğrudan harcayabilirsin. İkisinde de <b>1 puan = 1 TL</b>.</span></div>
    <div class="pzDuo">
      <div class="pzC pu"><i>🪙</i><b>MaxiPuan</b><em>1 MaxiPuan = 1 TL</em><span>Pazarama ve Pazarama Tatil'de ödeme yaparken kullanılır. Tüm Maximum kartlarda geçerli.</span></div>
      <div class="pzC mi"><i>✈️</i><b>MaxiMil</b><em>${tlFmt(PAZ.milMin)} sepette ${tlFmt(PAZ.milMax).replace(" TL", "")} Mil'e kadar</em><span>Sepetin ${tlFmt(PAZ.milMin)} ve üzeriyse işlem başına en fazla ${PAZ.milMax.toLocaleString("tr-TR")} MaxiMil kullanırsın. ${milAktif ? `<u>${new Date(PAZ.milBitis + "T12:00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })} tarihine kadar</u>` : `<u>${new Date(PAZ.milBitis + "T12:00:00").toLocaleDateString("tr-TR", { month: "long", year: "numeric" })} uygulamasıydı; güncel koşula bak</u>`}</span></div>
    </div>
    <div class="pzCalc"><b>🧮 Bu alışverişte ne kadar Mil kullanırım?</b>
      <div class="pzIn"><label>Sepet tutarı<input id="pzSepet" type="text" inputmode="numeric" value="6.500"></label><label>MaxiMil bakiyen<input id="pzMil" type="text" inputmode="numeric" value="2.000"></label></div>
      <div id="pzOut" class="pzOut"></div></div>
    <div class="pzSteps"><b>📲 Nasıl kullanılır?</b>
      <ol><li><b>Maximum Mobil › Online Alışveriş</b>'e gir ya da Pazarama uygulamasını aç</li><li>Ödemede Maximum / Maximiles kartını seç (internet alışverişi yetkisi açık olmalı)</li><li><b>MaxiPuan / MaxiMil kullan</b> düğmesini aç</li><li>Peşin ya da taksitli öde: taksitte önce puan düşülür, kalan tutar taksitlenir</li></ol>
      <small>MaxiMil için geçerli kartlar: Maximiles, Maximiles Select, MercedesCard, Maximiles Black ve ek kartları. Kuyum ve işlenmemiş altın alımlarında puan kullanılamaz.</small></div>
    ${ilgili.length ? `<div class="day" style="margin-top:14px">🎁 Şu an Pazarama'da</div>` + ilgili.map(campCard).join("") : ""}
    <div class="pzSrc"><a href="${PAZ.milKaynak}" target="_blank" rel="noopener">MaxiMil koşulları ↗</a> · <a href="${PAZ.puanKaynak}" target="_blank" rel="noopener">MaxiPuan nerede geçer ↗</a></div>
  </div>`;
}
function bindPaz() {
  const n = (id) => +String($(id).value).replace(/\./g, "").replace(/[^\d]/g, "") || 0;
  const fmtIn = (el) => { const v = +el.value.replace(/[^\d]/g, ""); el.value = v ? v.toLocaleString("tr-TR") : ""; };
  const calc = () => {
    const sp = n("pzSepet"), mil = n("pzMil"), o = $("pzOut");
    if (!sp) { o.innerHTML = ""; return; }
    if (sp < PAZ.milMin) { o.innerHTML = `<div class="pzR no">Mil kullanmak için sepete <b>${tlFmt(PAZ.milMin - sp)}</b> daha ekle.<br><small>MaxiPuan'ı ise bu tutarda da kullanabilirsin.</small></div>`; return; }
    const kul = Math.min(PAZ.milMax, mil, sp), kal = sp - kul;
    o.innerHTML = `<div class="pzR ok"><div><span>Kullanılacak Mil</span><b>${kul.toLocaleString("tr-TR")}</b></div><div><span>Kartından çekilecek</span><b>${tlFmt(kal)}</b></div></div>${mil > PAZ.milMax ? `<small class="pzNote">Kalan ${(mil - kul).toLocaleString("tr-TR")} Mil sonraki alışverişlerine kalır.</small>` : ""}`;
  };
  ["pzSepet", "pzMil"].forEach((id) => $(id).addEventListener("input", (e) => { fmtIn(e.target); calc(); }));
  calc();
}
function milesHtml() {
  const L = camps.filter((c) => /maximiles|maximil|mil\b|uçuş|uçak|havayolu|thy|pegasus/i.test(c.baslik + " " + c.ozet));
  const MX = blk && blk.ayricaliklar ? blk.ayricaliklar.filter((a) => /maximiles/i.test(a.baslik)) : [];
  return `<div class="ocard"><div class="oh"><i>✈️</i><b>Maximiles</b></div>
      <p>Harcamaların <b>MaxiMil</b> olarak birikir; 1 MaxiMil = 1 TL değerinde uçak bileti ve seyahat harcamalarında, ayrıca Pazarama'da kullanılır. Maximiles kartlar Maximum'un tüm kampanyalarından da yararlanır; ek olarak mil kampanyaları vardır.</p>
      ${L.length ? L.map((c) => `<div class="omini"><span>${esc(c.baslik)}</span><small>${trGun(c.bitis, "short")}</small></div>`).join("") : '<p style="color:var(--muted)">Listede şu an mil kampanyası yok.</p>'}
      <a class="olink" href="https://www.maximiles.com.tr/kampanyalar" target="_blank" rel="noopener">Maximiles kampanyaları ↗</a></div>
    ${MX.length ? `<div class="ocard"><div class="oh"><i>🖤</i><b>Maximiles ayrıcalıkları</b><em>isbank.com.tr</em></div>${MX.map((a) => `<a class="omini olnk" href="${esc(a.url)}" target="_blank" rel="noopener"><span>${esc(a.baslik)}</span><small>↗</small></a>`).join("")}</div>` : ""}
    <button type="button" class="ocard tolink" data-cat="Black"><div class="oh"><i>🖤</i><b>Maximiles Black</b><em>›</em></div><p>Üst segment Maximiles kartı: lounge, Fast Track ve artan MaxiMil kazanımı.</p></button>`;
}
function bindSpecial() {
  $("list").querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => { const t = $(b.dataset.go); if (!t) return; bolumeGit(t); t.classList.remove("flash"); void t.offsetWidth; t.classList.add("flash"); }));
  const ANA = { "📲 Kartsız öde": "Kartsiz", "🛒 Pazarama": "Pazarama", "⏳ Kampanya takvimi": "KTakvim" }; // ana menüye çıkan rehber sayfaları
  $("list").querySelectorAll("[data-tur]").forEach((b) => (b.onclick = () => { const t = b.dataset.tur; if (ANA[t]) { cat = ANA[t]; try { localStorage.setItem("isbankCat", cat); } catch (e) {} renderList(); renderChips(); } else { campTur = t; renderCamps(); } icerigeKay(); }));
  $("list").querySelectorAll("[data-cat]").forEach((b) => (b.onclick = () => { cat = b.dataset.cat; renderList(); renderChips(); window.scrollTo({ top: 0 }); })); }
// Büyük takvim: her gün kutusunda o gün biten kampanya sayısı (renk: kalan güne göre), yeni gelenler için yeşil nokta,
// ayın ilk haftası (kampanyalara katılma zamanı) pembe zeminli
function bigCal(y, m, today, ends, yeni) {
  const last = new Date(y, m + 1, 0).getDate(), first = (new Date(y, m, 1).getDay() + 6) % 7;
  const ad = new Date(y, m, 1).toLocaleDateString("tr-TR", { month: "long", year: "numeric" });
  const bugun0 = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  let c = ["Pt", "Sa", "Ça", "Pe", "Cu", "Ct", "Pz"].map((x) => `<i class="h">${x}</i>`).join("");
  for (let i = 0; i < first; i++) c += "<i class='bos'></i>";
  for (let k = 1; k <= last; k++) {
    const gd = new Date(y, m, k), past = gd < bugun0, now = gd.getTime() === bugun0.getTime();
    const g = `${y}-${String(m + 1).padStart(2, "0")}-${String(k).padStart(2, "0")}`, n = (ends[g] || []).length, nw = yeni[g] || 0;
    const dl = n ? daysLeft(g) : 99, isi = dl <= 3 ? "r" : dl <= 7 ? "o" : "m";
    c += `<i class="${k <= 7 ? "ih" : ""}${now ? " now" : ""}${past && !now ? " p" : ""}${n ? " b" : ""}${calGun === g ? " sec" : ""}"${n ? ` data-g="${g}"` : ""}><b>${k}</b>${n ? `<u class="${isi}">${n}</u>` : ""}${nw ? `<s>●</s>` : ""}</i>`;
  }
  return `<div class="bc"><div class="bch"><button type="button" data-ay="-1"${calAy <= 0 ? " disabled" : ""}>‹</button><b>${ad}</b><button type="button" data-ay="1"${calAy >= calAyMax ? " disabled" : ""}>›</button></div><div class="bcg">${c}</div></div>`;
}
function campCal() {
  // Kampanyaların bitiş günleri: üç kaynaktan (İş Bankası, Maximum, Maximiles), seçilen müşteri bölümü; aynı başlık bir kez
  const KAYS = calKay === "hepsi" ? Object.keys(K_KAY) : [calKay];
  // Kampanyalar bölümüyle birebir aynı liste: adetler iki yerde de aynı tutar
  // "Hepsi"nde birden çok sitede yayımlanan aynı kampanya bir kez (önce İş Bankası, sonra Maximum, Maximiles); tek kaynakta o sitenin listesi aynen
  const tekil = (L) => L.filter((k, i, a) => a.findIndex((x) => kAyni(x) === kAyni(k)) === i);
  const calListe = (kays, seg) => { const L = kays.flatMap((kay) => (kListe(kay, seg) || []).map((k) => ({ ...k, _kay: kay }))); return kays.length > 1 ? tekil(L) : L; };
  const kaynakli = KH && KH.isbank ? calListe(KAYS, calSeg) : null;
  const kart = (k) => (k._kay ? kKart(k, K_KAY[k._kay][3]) : campCard(k));
  const ends = {}, yeni = {}; (kaynakli || camps).forEach((k) => { if (k.bitis && daysLeft(k.bitis) > 0) (ends[k.bitis] = ends[k.bitis] || []).push(k); if (k.ilk && k.ilk > "2000-01-01") yeni[k.ilk] = (yeni[k.ilk] || 0) + 1; });
  const gAd = (g) => new Date(g + "T12:00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long", weekday: "long" });
  // Seçilen gün: kaynaklara göre sağlama ile
  const sagla = (L) => { const say = Object.keys(K_KAY).map((k) => [k, L.filter((x) => x._kay === k).length]).filter((x) => x[1]); return say.length > 1 ? ` <small>${say.map(([k, n]) => K_KAY[k][0] + " " + K_KAY[k][1] + " " + n).join(" · ")}</small>` : ""; };
  const secili = calGun && ends[calGun] ? `<div class="calgun" id="calGunList"><div class="cgh"><span>🔴 ${gAd(calGun)} biten <b>${ends[calGun].length}</b> kampanya${sagla(ends[calGun])}</span><button type="button" id="calKapat">✕</button></div>${ends[calGun].map(kart).join("")}</div>` : `<p class="calipucu">👆 Sayılı güne dokun: o gün biten kampanyalar açılsın.</p>`;
  const sirali = (kaynakli || camps).filter((k) => k.bitis && daysLeft(k.bitis) > 0).sort((a, b) => a.bitis.localeCompare(b.bitis)).slice(0, 8);
  const yakinda = sirali.length ? `<div class="calyak"><b>⏳ Yakında bitenler</b>${sirali.map((k) => { const n = daysLeft(k.bitis); return `<a class="cy${n <= 3 ? " acil" : ""}" href="${esc(k.url || "#")}" target="_blank" rel="noopener"><em>${n <= 1 ? "Son gün" : sonN(n) > 60 ? ayKaldi(k.bitis) + " ay" : sonN(n) + " gün"}</em><span>${esc(k.baslik)}</span><small>${trGun(k.bitis, "short")}</small></a>`; }).join("")}</div>` : "";
  // Önümüzdeki 7 gün şeridi
  const t0 = new Date(), hafta = [...Array(7)].map((_, i) => { const x = new Date(t0.getFullYear(), t0.getMonth(), t0.getDate() + i); const g = `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
    return `<button type="button" class="hg${(ends[g] || []).length ? " var" : ""}${calGun === g ? " on" : ""}"${(ends[g] || []).length ? ` data-g="${g}"` : " disabled"}><small>${i === 0 ? "Bugün" : i === 1 ? "Yarın" : x.toLocaleDateString("tr-TR", { weekday: "short" })}</small><b>${x.getDate()}</b><em>${(ends[g] || []).length || "–"}</em></button>`; }).join("");
  const aktif = (kay) => (kListe(kay, calSeg) || []).length;
  const bitissiz = (kaynakli || []).filter((k) => !k.bitis).length;
  // İleri ok: en uzak bitiş gününün ayına kadar (en az 3 ay)
  { const t1 = new Date(), son = Object.keys(ends).sort().pop(); calAyMax = Math.max(3, son ? (+son.slice(0, 4) - t1.getFullYear()) * 12 + (+son.slice(5, 7) - 1 - t1.getMonth()) : 0); calAy = Math.min(calAy, calAyMax); }
  const suz = KH && KH.isbank ? `<div class="csuz"><div>${Object.entries(K_KAY).map(([k, v]) => [k, v[0], v[1]]).map(([k, ic, ad]) => `<button type="button" data-ck="${k}" class="${calKay === k ? "on" : ""}"><span>${ic} ${ad}</span><b>${k === "hepsi" ? calListe(Object.keys(K_KAY), calSeg).length : aktif(k)} adet</b></button>`).join("")}</div>`
    // Üç kaynak yan yana, "Hepsi" altlarında tam genişlikte (1 Kasım 2026)
    + `<div class="tek"><button type="button" data-ck="hepsi" class="${calKay === "hepsi" ? "on" : ""}"><span>📋 Hepsi · üç site birlikte</span><b>${calListe(Object.keys(K_KAY), calSeg).length} adet</b></button></div>`
    + `<div>${[["bireysel", "👤 Bireysel"], ["ticari", "🏢 Ticari"]].map(([k, ad]) => `<button type="button" data-cs="${k}" class="${calSeg === k ? "on" : ""}"><span>${ad}</span><b>${calListe(calKay === "hepsi" ? Object.keys(K_KAY) : [calKay], k).length} adet</b></button>`).join("")}</div><p class="calipucu" style="margin:4px 0 0">ℹ️ Sayılar seçili bölüme (Bireysel ya da Ticari) göre${calKay === "hepsi" ? "; Hepsi'nde birden çok sitede yayımlanan aynı kampanya bir kez sayılır" : ""}.</p></div>` : "";
  const t = new Date(), y = t.getFullYear(), m = t.getMonth(), d = t.getDate(), last = new Date(y, m + 1, 0).getDate();
  const ayAd = t.toLocaleDateString("tr-TR", { month: "long" }), nextAy = new Date(y, m + 1, 1).toLocaleDateString("tr-TR", { month: "long" });
  const ilkHafta = d <= 7, kalan = last - d + 1;
  const msg = ilkHafta
    ? `<b>🎯 Ayın ilk haftası: kampanyalara bakma zamanı!</b><span>Bugün ${d} ${ayAd}. Yeni ayın kampanyalarına göz at, beğendiklerine <b>Katıl</b>${d < 7 ? ` · ilk haftanın bitmesine ${7 - d + 1} gün` : " · ilk haftanın son günü"}.</span>`
    : `<b>📅 Her ayın ilk haftası kampanyalara bakmayı unutma</b><span>Ay içinde de yeni kampanyalar eklenebilir; ara ara listeye göz atmak da iyi olur.</span>`;
  // ay başına yaklaşma çubuğu: ilk hafta bittiyse bir sonraki 1'ine kadar ilerler
  const pct = ilkHafta ? 100 : Math.round(((d - 7) / (last - 7)) * 100);
  const bar = ilkHafta
    ? `<div class="appr hot"><div class="lbl"><span>🎯 İlk hafta</span><b>${7 - d + 1} gün kaldı</b></div><div class="track"><i style="width:${Math.round(d / 7 * 100)}%"></i><em style="left:${Math.round(d / 7 * 100)}%"></em></div><div class="ends"><span>1 ${ayAd}</span><span>7 ${ayAd}</span></div></div>`
    : `<div class="appr"><div class="lbl"><span>⏳ ${nextAy} başına yaklaşıyor</span><b>${kalan} gün</b></div><div class="track"><i style="width:${pct}%"></i><em style="left:${pct}%"></em></div><div class="ends"><span>bugün ${d} ${ayAd}</span><span>1 ${nextAy} 🎯</span></div></div>`;
  return `<div class="ccal${ilkHafta ? " hot" : ""}" id="ccal" style="--kc:${calKay === "hepsi" ? "#e0a24f" : K_KAY[calKay][3]};--kz:${calKay === "hepsi" ? "#e0a24f" : K_KAY[calKay][4]};--ky:${calKay === "hepsi" ? "#000" : K_KAY[calKay][5]}">
      <div class="cyap"><div class="ctop"><div class="cl">${msg.replace(/<span>[\s\S]*<\/span>$/, "")}</div><button type="button" id="jIcs" class="cadd" title="Her ayın 1'inde hatırlatma">📅 Takvime ekle</button></div>
      ${bar}</div>
      <p class="caciklama">${(msg.match(/<span>([\s\S]*)<\/span>$/) || [, ""])[1]}</p>
      ${suz}
      <div class="hst">${hafta}</div>
      ${(() => { const b = new Date(y, m + calAy, 1), on = `${b.getFullYear()}-${String(b.getMonth() + 1).padStart(2, "0")}`;
        const n = Object.keys(ends).filter((g) => g.startsWith(on)).reduce((a, g) => a + ends[g].length, 0);
        return bigCal(b.getFullYear(), b.getMonth(), t, ends, yeni) + `<p class="caytop">${b.toLocaleDateString("tr-TR", { month: "long" })} ayında biten: <b>${n} adet</b>${bitissiz ? ` · bitiş tarihi belirtilmeyen: ${bitissiz} adet` : ""}</p>`; })()}
      <div class="leg"><span><i class="k"></i>İlk hafta: katıl</span><span><i class="bt"></i>Biten kampanya</span><span><i class="yn"></i>Yeni gelen</span><span><i class="nw"></i>Bugün</span></div>
      ${secili}
      ${yakinda}
      <details class="jhow"><summary>📲 Kampanyalara nasıl katılırım?</summary>
        <div class="jway"><i>📱</i><div><b>İşCep</b>Kampanyalar bölümünden kampanyayı seç, <b>Katıl</b>'a dokun.</div></div>
        <div class="jway"><i>💳</i><div><b>Maximum Mobil</b>Kampanyalar listesinde <b>Katıl</b>'a dokun.</div></div>
        <div class="jway"><i>🤖</i><div><b>Maxi</b>"Kampanyalara katılmak istiyorum" yaz veya söyle.</div></div>
        <p>Bazı taksit ve indirim kampanyaları ayrıca katılım istemeyebilir.</p>
      </details>
    </div>`;
}
// Üstte ince kayan hatırlatma: ay başına 5 gün kala ve ayın ilk haftasında görünür
function campTick() {
  const t = new Date(), y = t.getFullYear(), m = t.getMonth(), d = t.getDate(), last = new Date(y, m + 1, 0).getDate();
  const kalan = last - d + 1, ayAd = t.toLocaleDateString("tr-TR", { month: "long" }), nextAy = new Date(y, m + 1, 1).toLocaleDateString("tr-TR", { month: "long" });
  let tx = "";
  if (d <= 7) tx = `🎯 Ayın ilk haftası · ${ayAd} kampanyalarına bakma zamanı · ilk haftanın bitmesine ${7 - d + 1} gün · beğendiklerine Katıl`;
  else if (kalan <= 5) tx = `⏳ ${nextAy} ayına ${kalan} gün kaldı · yeni ayın kampanyaları geliyor · ilk hafta göz atmayı unutma`;
  if (!tx) return "";
  return `<button type="button" class="jtick" id="jTick" aria-label="Kampanya takvimine git"><span class="jt-w"><span class="jt-r">${tx} &nbsp;·&nbsp; takvim için dokun ↓ &nbsp;&nbsp;&nbsp; ${tx} &nbsp;·&nbsp; takvim için dokun ↓</span></span></button>`;
}
function campCard(k) {
  const n = daysLeft(k.bitis), u = n <= 3;
  const left = n <= 1 ? "🔥 Son gün!" : u ? `⏰ Son ${sonN(n)} gün` : kalanYaz(n, k.bitis);
  const bit = trGun(k.bitis);
  return `<div class="camp${u ? " urgent" : ""}" style="--c:${TUR[k.tur] || "var(--muted)"}">
      <div class="top"><span class="tag">${esc(k.tur)}${isNew("c:" + k.baslik) ? '<span class="newtag">YENİ</span>' : ""}</span><span class="left ${u ? "urgent" : n <= 7 ? "soon" : ""}" title="Bitiş: ${bit}">${left}</span></div>
      <b>${esc(k.baslik)}</b>
      <p>${esc(k.ozet)}</p>
      <div class="cfoot"><span>Bitiş: ${bit}</span>${k.url ? `<a class="clink" href="${esc(k.url)}" target="_blank" rel="noopener">${k.url.includes("maximum.com.tr") ? "maximum.com.tr" : "isbank.com.tr"}'de koşullar ↗</a>` : ""}</div>
    </div>`;
}
// ===== Kampanyalar: isbank.com.tr, maximum.com.tr ve maximiles.com.tr (bireysel + ticari), her sabah otomatik =====
// Her kampanya tek bir "ne kazanırım" ve tek bir "nerede" grubundadır (sınıflandırma veri toplanırken yapılır): toplamlar her zaman tutar.
// Süzgeçler "ve" ile birleşir: bir satırdaki sayılar öbür satırdaki seçime göre hesaplanır (dal dal daralır).
let KH = null, kKay = "isbank", kSeg = "bireysel", kNe = "", kNere = "", kKim = "", kOne = false, kKatAcik = false;
// Ayrıntılı süzgeç (Kimin için · Ne kazanırım · Nerede) varsayılan kapalı: kampanyalar ilk ekranda görünsün
let kFiltAcik = false; try { kFiltAcik = sessionStorage.getItem("kFiltAcik") === "1"; } catch (e) {}
// Süzgeç düğmesinde ışık (13 Kasım 2026): sayfanın ilk 5 açılışında, açılış başına bir kez; listeye dokunup süzgeci kullanan bir daha görmez
let kParlaDurum = null;
const kParla = () => {
  if (kParlaDurum !== null) return kParlaDurum && !(kParlaDurum = false) || false;
  try { const n = +(localStorage.getItem("kSuzParla") || 0); kParlaDurum = n < 5; if (kParlaDurum) localStorage.setItem("kSuzParla", n + 1); } catch (e) { kParlaDurum = false; }
  return kParlaDurum && !(kParlaDurum = false) || false;
};
// Sıralama (5 Kasım 2026): "yeni" = listeye giriş günü en yeni üstte (ilk görülme tarihi olmayan eski kampanyalar altta, bitişe göre); "bitis" = en erken biten üstte
let kSira = "yeni";
try { const k = JSON.parse(localStorage.getItem("isbankKamp") || "{}"); kKay = k.kay || kKay; kSeg = k.seg || kSeg; kNe = k.ne || ""; kNere = k.nere || ""; kKim = k.kim || ""; kOne = !!k.one; if (k.sira === "bitis") kSira = "bitis"; } catch (e) {}
const kKaydet = () => { try { localStorage.setItem("isbankKamp", JSON.stringify({ kay: kKay, seg: kSeg, ne: kNe, nere: kNere, kim: kKim, one: kOne, sira: kSira })); } catch (e) {} };
const kIlk = (k) => (k.ilk && k.ilk > "2000-01-01" ? k.ilk : "");
const kSirala = (L) => L.slice().sort((a, b) => (kSira === "yeni" && kIlk(b).localeCompare(kIlk(a))) || (a.bitis || "9").localeCompare(b.bitis || "9"));
// Kaynak renkleri: lacivert, pembe, mavi (ana sayfadaki kartların tonlarıyla uyumlu)
// [ikon, ad, alan adı, vurgu rengi, seçili düğme zemini, seçili düğme yazısı]
const K_KAY = { isbank: ["🏦", "İş Bankası", "isbank.com.tr", "#5b6cf0", "linear-gradient(160deg, #34449e, #1c2560)", "#fff"],
  maximum: ["💳", "Maximum", "maximum.com.tr", "#ff4fa3", "#ff4fa3", "#000"], maximiles: ["✈️", "Maximiles", "maximiles.com.tr", "#4a9be8", "#4a9be8", "#000"] };
const K_GRUP = { ne: [["MaxiMil", "✈️"], ["MaxiPuan", "🪙"], ["Faiz & Kredi", "🏦"], ["İndirim", "🏷️"], ["Taksit", "📆"], ["Ayrıcalık", "✨"]],
  nere: [["Tarım", "🌾"], ["Pati", "🐾"], ["Ödeme & Fatura", "🧾"], ["Eğitim & Kitap", "🎓"], ["Araç & Akaryakıt", "🚗"], ["Market & Yemek", "🛒"], ["Seyahat", "🏖️"], ["Giyim & Kozmetik", "👗"], ["Elektronik & Beyaz Eşya", "📱"], ["Ev & Yaşam", "🛋️"], ["Eğlence & Spor", "🎭"], ["Online Alışveriş", "🌐"], ["Bankacılık", "🏦"], ["Genel", "✨"]] };
// Kimin için: İş Bankası'nın kendi kategorileri önce (İşte Maaşa Özel, Emeklilere Özel, İş Black...), yoksa başlıktaki ifade
const K_KIM = { bireysel: [["İş Black · Maximiles Black", "🖤", /is-black|plus/, /(?<!friday\s)black(?!\s*friday)|iş\s*plus|\bplus\s*(?:kart|müşteri)|private/i], ["Emekli", "👴", /emeklilere/, /emekli(?!lik)/i], ["Maaşı İş Bankası'na yatanlar", "💼", /maas/, /maaş/i]],
  ticari: [["Çiftçi & Tarım", "🌾", /ciftci|tarim/, /çiftçi|tarım|imece|traktör|hasat|\btmo\b/i], ["Startup", "🚀", /startup/, /startup|girişimci/i], ["Turizmci", "🏨", /turizmci/, /turizmci|turizm kart|otel işlet|acente/i], ["Dış ticaret · İhracat", "🌍", /ihracat|dis-ticaret/, /ihracat|ihracatçı|\btim\b|dış ticaret|akreditif|ithalat/i], ["Esnaf · POS", "🏪", /esnaf|pos-yazarkasa/, /esnaf|\bpos\b|yazarkasa|ökc|üye işyeri/i], ["Yeni ticari kart", "🆕", /yeni-ticari/, /yeni ticari kart müşteri/i]] };
const K_HERKES = ["Herkes", "👥"];
function kKimBul(k, seg, sluglar) {
  const t = (k.baslik + " " + (k.ozet || "")).replace(/İ/g, "i").replace(/I/g, "ı");
  const G = K_KIM[seg] || [];
  return (G.find((g) => sluglar.some((x) => g[2].test(x))) || G.find((g) => g[3].test(t)) || K_HERKES)[0];
}
const kGr = (tip) => (KH && KH.gruplar && KH.gruplar[tip] ? KH.gruplar[tip].map((g) => [g.ad, g.ikon]) : K_GRUP[tip]);
const kIkon = (tip, ad) => (kGr(tip).find((g) => g[0] === ad) || [, "✨"])[1];
const kKisa = (ad) => ({ "Maaşı İş Bankası'na yatanlar": "Maaşlı", "Dış ticaret · İhracat": "Dış ticaret", "İş Black · Maximiles Black": "Black" })[ad] || ad.replace(" & Beyaz Eşya", "").replace(" Alışveriş", "");
// Açıklamadaki tarih aralığı bugünden önce bitmişse açıklama eskidir, gösterilmez (4 Kasım 2026: Maximum'un yeni kasım kampanyasının
// gizli özet etiketi mart kampanyasından kalmıştı; kartta "1 - 31 Mart 2026 … 2.250 TL" yazıyordu). Toplayıcı da artık bunu ayıklıyor; bu yedek emniyet.
let K_ARALIK_RE = null, K_KADAR_RE = null; // K_AYLAR aşağıda tanımlı: kalıp ilk kullanımda kurulur
function kOzetEski(oz) {
  if (!oz) return false;
  if (!K_KADAR_RE) K_KADAR_RE = new RegExp(`(\\d{1,2})\\s+(${K_AYLAR.join("|")})\\s+(20\\d\\d)(?:\\s+tarihine|['’\`]?\\s?y?[ea])\\s+kadar`, "g");
  if (!K_ARALIK_RE) K_ARALIK_RE = new RegExp(`(\\d{1,2})(?:\\s+(?:${K_AYLAR.join("|")}))?(?:\\s+\\d{4})?\\s*[-–]\\s*(\\d{1,2})\\s+(${K_AYLAR.join("|")})\\s+(20\\d\\d)`, "g");
  const t = kKucuk(oz), son = [];
  if (/gecmis\s+kampanya|maximum dunyasina katilin/.test(t)) return true; // sayfanın altındaki eski dönem metni ya da sitenin genel tanıtım yazısı (28 Aralık 2026)
  for (const m of t.matchAll(K_ARALIK_RE)) son.push(`${m[4]}-${String(K_AYLAR.indexOf(m[3]) + 1).padStart(2, "0")}-${m[2].padStart(2, "0")}`);
  for (const m of t.matchAll(/\d{1,2}[./]\d{1,2}[./]20\d\d\s*[-–]\s*(\d{1,2})[./](\d{1,2})[./](20\d\d)/g)) son.push(`${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`);
  // Tek tarihli yazım: "31 Temmuz 2025 tarihine kadar", "15 Kasım 2026'ya kadar"
  for (const m of t.matchAll(K_KADAR_RE)) son.push(`${m[3]}-${String(K_AYLAR.indexOf(m[2]) + 1).padStart(2, "0")}-${m[1].padStart(2, "0")}`);
  // Yılı yazılmayan bitiş ("31 Ağustos'a kadar", "21 - 31 Temmuz tarihleri"): bugüne en yakın yıl sayılır (29 Aralık 2026)
  const ay2 = (n) => String(n).padStart(2, "0"), AYL = K_AYLAR.join("|");
  for (const m of t.matchAll(new RegExp(`[-–]\\s*(\\d{1,2})\\s+(${AYL})(?!\\s*20\\d\\d)\\b|(\\d{1,2})\\s+(${AYL})(?:\\s+tarihine|['’\`]?\\s?y?[ea])\\s+kadar`, "g"))) {
    const g = +(m[1] || m[3]), a = K_AYLAR.indexOf(m[2] || m[4]), y = new Date().getFullYear();
    const d = [y - 1, y, y + 1].map((x) => new Date(x, a, g)).sort((p, q) => Math.abs(p - Date.now()) - Math.abs(q - Date.now()))[0];
    son.push(`${d.getFullYear()}-${ay2(a + 1)}-${ay2(g)}`);
  }
  if (!son.length) return false;
  const bugun = new Date(), b = `${bugun.getFullYear()}-${String(bugun.getMonth() + 1).padStart(2, "0")}-${String(bugun.getDate()).padStart(2, "0")}`;
  return son.sort().pop() < b;
}
// Bir kaynağın bir müşteri bölümündeki kampanyaları: tekrarsız (isbank'ta aynı kampanya birden çok kategoride olabilir)
function kListe(kay, seg) {
  const v = KH && KH[kay] && KH[kay][seg];
  if (!v) return null;
  const ham = v.kategoriler ? v.kategoriler.flatMap((c) => c.kampanyalar) : v.kampanyalar || [], gor = new Set(), sl = {}, kt = {};
  // kt: kampanyanın göründüğü ilk kategori sayfası ("Sayfa açılmazsa" bağlantısı oraya gider; kampanyanın bitiş tarihi de orada yazar)
  if (v.kategoriler) v.kategoriler.forEach((c) => c.kampanyalar.forEach((k) => { (sl[k.url] = sl[k.url] || []).push(c.slug); kt[k.url] = kt[k.url] || c.url; }));
  // Bitiş günü geçen kampanya, bir sonraki toplamayı beklemeden listeden düşer
  return ham.filter((k) => !(k.bitis && daysLeft(k.bitis) <= 0) && !gor.has(k.url) && gor.add(k.url)).map((k) => kOzetEski(k.ozet) ? { ...k, ozet: "" } : k).map((k) => ({ ...k, ne: k.ne || "Ayrıcalık", nere: k.nere || "Genel", kim: kKimBul(k, seg, sl[k.url] || []), _kat: kt[k.url] || "" }));
}
// Metindeki başlangıç günü ("1 Eylül-30 Kasım 2026 tarihleri arasında" → 2026-09-01). Maximum/Maximiles metni kısa olduğundan aynı kampanyanın İş Bankası metninden de bakılır.
const K_AYLAR = ["ocak", "subat", "mart", "nisan", "mayis", "haziran", "temmuz", "agustos", "eylul", "ekim", "kasim", "aralik"]; // kKucuk Türkçe harfleri sadeleştirir
const K_BAS_RE = new RegExp(`(\\d{1,2})(?:\\s+(${K_AYLAR.join("|")}))?(?:\\s+(\\d{4}))?\\s*[-–]\\s*(\\d{1,2})\\s+(${K_AYLAR.join("|")})(?:\\s+(\\d{4}))?\\s*(?:tarihleri\\s+)?arasinda`);
function kBasBul(k) {
  const m = kKucuk(k.baslik + " " + (k.ozet || "")).match(K_BAS_RE); if (!m) return "";
  const sa = K_AYLAR.indexOf(m[2] || m[5]) + 1, ba = K_AYLAR.indexOf(m[5]) + 1, by = +(m[6] || m[3] || (k.bitis || k.ilk || "").slice(0, 4)), sy = +(m[3] || (sa > ba ? by - 1 : by));
  return sy > 2000 && +m[1] >= 1 && +m[1] <= 31 ? `${sy}-${String(sa).padStart(2, "0")}-${m[1].padStart(2, "0")}` : "";
}
function kBasla(k) {
  if (!kBasla.m && KH && KH.isbank) { kBasla.m = new Map(); kTumu().forEach((x) => { const b = kBasBul(x); if (b && !kBasla.m.has(kAyni(x))) kBasla.m.set(kAyni(x), b); }); }
  return (kBasla.m && kBasla.m.get(kAyni(k))) || kBasBul(k);
}
// Aynı kampanya başka sitede de yayımlandıysa kartta onun bağlantısı da olsun: biri açılmazsa öbürü açılır
// (1 Kasım 2026: Maximum'un yeni kasım kampanyalarının sayfaları "Kampanya Bulunamadı" veriyordu; İş Bankası ve Maximiles'taki sayfalar açıktı)
// Elle eklenen yedek bağlantılar: kampanyanın üç sitede sayfası açılmazken ortağın sitesinde sayfası varsa (başlık anahtarı → [etiket, adres, son gün])
const K_EK_LINK = {
};
let kEsBellek = null;
function kEsler(k) {
  if (!KH || !KH.isbank) return [];
  if (!kEsBellek || kEsBellek.v !== KH) {
    const m = {};
    Object.keys(K_KAY).forEach((kay) => ["bireysel", "ticari"].forEach((sg) => (kListe(kay, sg) || []).forEach((x) => { const a = kAyni(x); (m[a] = m[a] || {})[kay] = m[a][kay] || x.url; })));
    kEsBellek = { v: KH, m };
  }
  const kendi = Object.keys(K_KAY).find((x) => k.url.includes(K_KAY[x][2]));
  const E = Object.entries(kEsBellek.m[kAyni(k)] || {}).filter(([kay, u]) => kay !== kendi && u !== k.url);
  const ek = K_EK_LINK[kAyni(k)];
  if (ek && daysLeft(ek[2]) > 0) E.push(["ek:" + ek[0], ek[1]]);
  return E;
}
function kKart(k, renk, ticari) {
  const n = k.bitis ? daysLeft(k.bitis) : null, u = n != null && n <= 3, yeni = k.ilk && k.ilk > "2000-01-01" && (Date.now() - new Date(k.ilk + "T00:00:00")) / 864e5 <= 5;
  // Yeni görünen ama metnindeki başlangıcı en az 7 gün önce olan kampanya: listeye sonradan eklenmiş, "yeni başladı" sanılmasın
  const bas = yeni ? kBasla(k) : "", gec = bas && (new Date(k.ilk + "T00:00:00") - new Date(bas + "T00:00:00")) / 864e5 >= 7;
  const left = n == null ? "" : n <= 1 ? "🔥 Son gün!" : u ? `⏰ Son ${sonN(n)} gün` : kalanYaz(n, k.bitis);
  const bit = k.bitis ? trGun(k.bitis) : "";
  const kay = (Object.values(K_KAY).find((x) => k.url.includes(x[2])) || K_KAY.isbank)[2];
  return `<div class="camp${u ? " urgent" : ""}" style="--c:${renk}">
      <div class="top"><span class="tag">${kIkon("ne", k.ne)} ${esc(k.ne)} · ${kIkon("nere", k.nere)} ${esc(kKisa(k.nere))}${yeni ? '<span class="newtag">YENİ</span>' : ""}${ticari ? '<span class="ktic">🏢 Ticari</span>' : ""}</span>${left ? `<span class="left ${u ? "urgent" : n <= 7 ? "soon" : ""}">${left}</span>` : ""}</div>
      <b>${esc(k.baslik)}</b>${gec ? `<small class="klis">🗓️ Listeye yeni eklendi · kampanya metninde başlangıç ${trGun(bas)}</small>` : ""}${k.ozet ? `<p>${esc(k.ozet)}</p>` : ""}
      <div class="cfoot"><span>${bit ? "Bitiş: " + bit : ""}</span><a class="clink" href="${esc(k.url)}" target="_blank" rel="noopener">${kay}'de koşullar ↗</a></div>
      ${(() => { const E = kEsler(k); if (E.length) return `<div class="kalt">Aynı kampanya: ${E.map(([ky, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${ky.startsWith("ek:") ? esc(ky.slice(3)) : K_KAY[ky][0] + " " + K_KAY[ky][2]} ↗</a>`).join(" · ")}</div>`;
        // Tek sitede yayımlanan kampanya: sayfası açılmazsa o sitenin kampanya listesi (kart orada görünür)
        // İş Bankası'nda kampanyanın kendi kategori sayfası (25 Kasım 2026: ÖKC kampanyası "Ticari Kart Kampanyaları"na gidiyordu, orada yoktu)
        const sg = k._seg || (ticari ? "ticari" : kSeg), ky = Object.keys(K_KAY).find((x) => k.url.includes(K_KAY[x][2])) || "isbank";
        const isbL = /^https:\/\/www\.isbank\.com\.tr\/kampanyalar\//.test(k._kat || "") ? k._kat : "https://www.isbank.com.tr/kampanyalar" + (sg === "ticari" ? "/ticari-kart-kampanyalari?v=ticari" : "");
        const L = { isbank: isbL, maximum: "https://www.maximum.com.tr/kampanyalar/" + sg, maximiles: "https://www.maximiles.com.tr/kampanyalar" }[ky];
        return `<div class="kalt">Sayfa açılmazsa: <a href="${esc(L)}" target="_blank" rel="noopener">${K_KAY[ky][0]} ${K_KAY[ky][1]} kampanya listesi ↗</a></div>`; })()}
      <div class="kbtns"><button type="button" class="kkop" data-kop="${esc(k.baslik + (bit ? " · son gün " + bit : "") + "\n" + k.url)}">🔗 Linki kopyala</button>${kHatBtn(k, n)}</div>
    </div>`;
}
// ⏰ Hatırlat (22 Kasım 2026): kampanya bu cihazda takibe alınır; bitmesine 3 gün kala ana sayfada çıkar.
// İstenirse telefon takvimine de eklenir (ics.js). Liste yalnızca cihazda durur: "kmpTakip" = [{u, b, s, t}]
const KHAT = "kmpTakip", kHatIdx = {};
function kHatOku() { try { const L = JSON.parse(localStorage.getItem(KHAT) || "[]"); return Array.isArray(L) ? L : []; } catch (e) { return []; } }
function kHatYaz(L) { try { localStorage.setItem(KHAT, JSON.stringify(L.slice(-40))); } catch (e) {} }
function kHatBtn(k, n) {
  if (!k.bitis || !(n > 0) || !/^https:\/\//.test(k.url || "")) return "";
  kHatIdx[k.url] = { u: k.url, b: k.baslik, s: k.bitis };
  const on = kHatOku().some((x) => x.u === k.url);
  return `<button type="button" class="kkop khat${on ? " on" : ""}" data-hat="${esc(k.url)}" aria-pressed="${on}">${on ? "✓ Takipte" : "⏰ Hatırlat"}</button>`;
}
function kHatPanel(x) {
  let p = $("kHatP"); if (p) p.remove();
  const g = Math.max(0, daysLeft(x.s)), bit = trGun(x.s);
  p = document.createElement("div"); p.id = "kHatP"; p.setAttribute("role", "status");
  p.innerHTML = `<div class="khIc"><b>⏰ Takibe alındı</b><span>${g <= 3 ? "Bitmesine az kaldı; ana sayfada hemen görünür." : `Bitmesine 3 gün kala (${bit} son gün) ana sayfada hatırlatırım.`} Bu liste yalnızca bu cihazda tutulur.</span>
    <div class="khB"><button type="button" class="khT">📅 Telefon takvimine de ekle</button><button type="button" class="khK">Tamam</button></div></div>`;
  document.body.appendChild(p); requestAnimationFrame(() => p.classList.add("goster"));
  const kapa = () => { p.classList.remove("goster"); setTimeout(() => p.remove(), 260); };
  p.querySelector(".khK").onclick = kapa; clearTimeout(kHatPanel.z); kHatPanel.z = setTimeout(kapa, 12000);
  p.querySelector(".khT").onclick = () => {
    if (!window.ICS) return kapa();
    const kisa = x.b.length > 60 ? x.b.slice(0, 57) + "…" : x.b;
    ICS.indir("kampanya-hatirlatma", [{ uid: "kmp-" + x.s + "-" + x.u.replace(/[^a-z0-9]/gi, "").slice(-40), gun: x.s, baslik: "⏰ Son gün: " + kisa, aciklama: "Sadolayn kampanya hatırlatması. Koşullar ve katılım için resmî sayfaya bak.", url: x.u, alarmlar: g > 3 ? ["-P2DT15H", "PT9H"] : ["PT9H"] }], "Sadolayn kampanyalar");
    window.Rapor && Rapor.bolum("kampanya-takvime");
    kapa();
  };
}
document.addEventListener("click", (e) => {
  const b = e.target.closest(".khat"); if (!b) return;
  const u = b.dataset.hat, x = kHatIdx[u]; if (!x) return;
  let L = kHatOku().filter((y) => y.s >= new Date(Date.now() - 864e5).toISOString().slice(0, 10)); // bitmiş olanlar kendiliğinden temizlenir
  const on = L.some((y) => y.u === u);
  L = on ? L.filter((y) => y.u !== u) : L.concat([{ u: x.u, b: x.b, s: x.s, t: Date.now() }]);
  kHatYaz(L);
  document.querySelectorAll(".khat").forEach((c) => { if (c.dataset.hat === u) { c.classList.toggle("on", !on); c.setAttribute("aria-pressed", String(!on)); c.textContent = on ? "⏰ Hatırlat" : "✓ Takipte"; } });
  if (!on) { kHatPanel(x); window.Rapor && Rapor.bolum("kampanya-hatirlat"); }
});
// Linki kopyala: başlık + son gün + bağlantı panoya; WhatsApp, SMS, e-postaya yapıştırılır
function kKopyala(metin) {
  const bitti = () => { let t = $("kTost"); if (!t) { t = document.createElement("div"); t.id = "kTost"; document.body.appendChild(t); } t.textContent = "✓ Link kopyalandı, istediğin yere yapıştır"; t.className = "goster"; clearTimeout(kKopyala.z); kKopyala.z = setTimeout(() => (t.className = ""), 2200); };
  const eski = () => { const a = document.createElement("textarea"); a.value = metin; a.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(a); a.select(); try { document.execCommand("copy"); } catch (e) {} a.remove(); bitti(); };
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(metin).then(bitti, eski); else eski();
}
document.addEventListener("click", (e) => { const b = e.target.closest(".kkop[data-kop]"); if (b) kKopyala(b.dataset.kop); });
// 🏪 İşyeri & POS: işyeri açacak ya da POS kullanan için üç kaynaktaki POS, yazarkasa ve esnaf kampanyaları
const kPosListe = () => (KH && KH.isbank ? kTumu("ticari").filter((k) => /esnaf|pos/i.test(k.kim) || /\bpos\b|yazarkasa|ökc|üye işyeri|esnaf|kobi|işyeri/i.test(k.baslik + " " + (k.ozet || ""))) : []);
// 🚀 Startup: üç kaynağın ticari tarafında "Kimin için: Startup" olanlar
const kStartupListe = () => (KH && KH.isbank ? kTumu("ticari").filter((k) => k.kim === "Startup") : []);
// Başlıktaki kazanç tutarı: tutarın ardından puan / mil / indirim / iade gelmeli ("30.000 TL ve üzeri" harcama eşiğidir, sayılmaz)
const kTL = (k) => Math.max(0, ...[...k.baslik.toLocaleLowerCase("tr").matchAll(/(\d{1,3}(?:\.\d{3})+|\d+)\s*(?:tl|₺)(?!\s*ve üzer)[^\d]{0,22}?(puan|mil\b|indirim|iade|hediye)/g)].map((m) => +m[1].replace(/\./g, "")));
// ⭐ Öne çıkan: elle seçilmiş değil, verinin kendisinden — biten, yeni gelen, en çok kazandıran, en uzun taksit, en yüksek indirim
function kOneHtml(L, renk) {
  const sayi = (x) => +String(x).replace(/\./g, "").replace(",", ".");
  // Kazanç: tutarın hemen ardından puan / mil / indirim / iade gelmeli ("30.000 TL ve üzeri alışveriş" harcama eşiğidir, sayılmaz)
  const tl = kTL;
  // Taksit sayısı: "9 aya varan", "6'ya varan", "3 ay faizsiz", "ilave 3" gibi yazımların hepsi (başlık Türkçe küçük harfe çevrilerek)
  const tk = (k) => { const b = k.baslik.toLocaleLowerCase("tr"); return Math.max(0, ...[...b.matchAll(/(\d{1,2})\s*(?:(?:[’'‘]y?a|aya)\s+varan\s*)?(?:ay\s*)?(?:faizsiz\s*)?(?:ilave\s*|ek\s*)?taksit/g)].map((m) => +m[1]), ...[...b.matchAll(/\+\s?(\d{1,2})\s*taksit/g)].map((m) => +m[1])); };
  // İndirim yüzdesi: "%4,19 indirimli faiz oranı" gibi ondalıklı faiz oranları indirim sayılmaz
  const yz = (k) => !/indirim/i.test(k.baslik.toLocaleLowerCase("tr")) ? 0 : Math.max(0, ...[...k.baslik.matchAll(/%\s?(\d{1,3})(?![,.]\d)|(\d{1,3})\s?%/g)].map((m) => +(m[1] || m[2])).filter((x) => x <= 100));
  const gun = (k) => (k.bitis ? daysLeft(k.bitis) : 999);
  const fmt = (n) => n.toLocaleString("tr-TR");
  const B = [
    ["🔥", "Bitiyor", "3 gün ya da daha az kaldı", L.filter((k) => gun(k) <= 3).sort((a, b) => gun(a) - gun(b)), (k) => (gun(k) <= 1 ? "Son gün" : `${sonN(gun(k))} gün`)],
    ["🆕", "Yeni eklenen", "son 5 günde listeye yeni giren kampanyalar (yeni müşteriye özel demek değil)", L.filter((k) => k.ilk && k.ilk > "2000-01-01" && (Date.now() - new Date(k.ilk + "T00:00:00")) / 864e5 <= 5).sort((a, b) => b.ilk.localeCompare(a.ilk)), () => "YENİ"],
    ["💰", "En çok kazanç", "puan, mil ya da indirim olarak en yüksek TL tutarı", L.filter((k) => tl(k) >= 100).sort((a, b) => tl(b) - tl(a)), (k) => fmt(tl(k)) + " TL"],
    ["📆", "En uzun taksit", "taksit sayısına göre", L.filter((k) => tk(k) >= 2).sort((a, b) => tk(b) - tk(a)), (k) => tk(k) + " taksit"],
    ["🏷️", "En yüksek %", "indirim yüzdesine göre", L.filter((k) => yz(k) >= 5).sort((a, b) => yz(b) - yz(a)), (k) => "%" + yz(k)],
  ].filter((x) => x[3].length);
  // İşyeri & POS: üç kaynağın ticari tarafından, bölümden bağımsız (POS, yazarkasa, esnaf)
  const P = kPosListe().sort((a, b) => gun(a) - gun(b)).filter((k, i, a) => a.findIndex((x) => kAyni(x) === kAyni(k)) === i); // iki kaynakta aynı kampanya bir kez
  if (P.length) B.push(["🏪", "İşyeri & POS", "İş Bankası, Maximum ve Maximiles'taki POS, yazarkasa ve esnaf kampanyaları", P, (k) => K_KAY[k._kay][1], 99]);
  // 🚀 Startup (8 Aralık 2026): girişimci kartı kampanyaları yalnızca Ticari › süzgeç içinde kalıyordu, gözden kaçıyordu
  const S = kStartupListe().sort((a, b) => gun(a) - gun(b)).filter((k, i, a) => a.findIndex((x) => kAyni(x) === kAyni(k)) === i);
  if (S.length) B.push(["🚀", "Startup", "İş Bankası, Maximum ve Maximiles'taki girişimci (Startup kart) kampanyaları", S, (k) => K_KAY[k._kay][1], 99]);
  if (!B.length) return '<div class="empty">Bu bölümde öne çıkarılacak kampanya yok.</div>';
  return `<div class="ohead">⭐ Öne çıkanlar<span>${L.length} kampanyanın içinden kendiliğinden seçilir · satıra dokun, resmî sayfası açılır</span></div>`
    + `<div class="otiles">${B.map(([ic, ad, , l], i) => `<button type="button" class="ot" data-go="kone${i}"><i>${ic}</i><span>${ad}</span><em>${l.length}</em></button>`).join("")}</div>`
    + B.map(([ic, ad, alt, l, et], i) => `<div class="ocard" id="kone${i}" style="--c:${renk}"><div class="oh"><i>${ic}</i><b>${ad}</b><em>${l.length} kampanya</em></div><p style="color:var(--muted);margin:2px 0 6px">${alt}</p>`
      + l.slice(0, B[i][5] || 6).map((k) => `<a class="omini olnk" href="${esc(k.url)}" target="_blank" rel="noopener"><span>${esc(k.baslik)}&nbsp;<i class="oarr">↗</i></span><small><b>${et(k)}</b></small></a>`).join("") + `</div>`).join("");
}
function renderKampanyalar() {
  if (!KH || !KH.isbank) return renderCamps(); // veri gelene kadar eski düzen
  const fd = (t) => new Date(t).toLocaleString("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
  $("upd").innerHTML = `🔄 isbank.com.tr, maximum.com.tr ve maximiles.com.tr'den günde iki kez kendiliğinden alınır${Ortak.eski("kampanya", KH.guncelleme) || ` · son: <b>${fd(KH.guncelleme)}</b><br>`}ℹ️ Liste, bankaların kendi kampanya sayfalarında o gün yayında olanları gösterir; katılım koşulları ve süresi için kampanyanın kendi sayfası esastır.`;
  const sb = (attr, v, ic, ad, n, on, cls) => `<button type="button" ${attr}="${esc(v)}" class="${on ? "on" : ""}${cls ? " " + cls : ""}"><span class="ka"><i>${ic}</i>${esc(ad)}</span>${n != null ? `<b>${n} adet</b>` : ""}</button>`;
  const say = (kay, seg) => { const l = kListe(kay, seg); return l ? l.length : null; };
  const L = kListe(kKay, kSeg) || [], [, kayAd, kayDom, renk] = K_KAY[kKay];
  const GN = kGr("ne"), GR = kGr("nere");
  if (kNe && !GN.some((g) => g[0] === kNe)) kNe = "";
  if (kNere && !GR.some((g) => g[0] === kNere)) kNere = "";
  // Dal dal: "ne" sayıları seçili "nere"ye göre, "nere" sayıları seçili "ne"ye göre
  const GK = [...(K_KIM[kSeg] || []).map((g) => [g[0], g[1]]), K_HERKES];
  if (kKim && !GK.some((g) => g[0] === kKim)) kKim = "";
  const uy = (k, x) => (x === "ne" || !kNe || k.ne === kNe) && (x === "nere" || !kNere || k.nere === kNere) && (x === "kim" || !kKim || k.kim === kKim);
  const neT = L.filter((k) => uy(k, "ne")), nereT = L.filter((k) => uy(k, "nere")), kimT = L.filter((k) => uy(k, "kim"));
  const kimS = GK.map(([ad, ic]) => [ad, ic, kimT.filter((k) => k.kim === ad).length]).filter((g) => g[2] || g[0] === kKim);
  const neS = GN.map(([ad, ic]) => [ad, ic, neT.filter((k) => k.ne === ad).length]).filter((g) => g[2] || g[0] === kNe).sort((a, b) => b[2] - a[2]);
  const nereS = GR.map(([ad, ic]) => [ad, ic, nereT.filter((k) => k.nere === ad).length]).filter((g) => g[2] || g[0] === kNere).sort((a, b) => (b[0] === "Tarım") - (a[0] === "Tarım") || b[2] - a[2]);
  const ILK = 7, nereGor = kKatAcik || nereS.length <= ILK + 1 ? nereS : nereS.slice(0, ILK).concat(nereS.slice(ILK).filter((g) => g[0] === kNere));
  const t = $("tfil");
  t.className = "tfil mtiles iki sekmeli kamp";
  t.hidden = false;
  t.style.setProperty("--kk", renk); t.style.setProperty("--kz", K_KAY[kKay][4]); t.style.setProperty("--ky", K_KAY[kKay][5]);
  t.innerHTML = `<div class="kara"><i>🔎</i><input id="kAra" type="search" enterkeyhint="search" placeholder="Ara: ${esc(kOrnekler().slice(0, 3).join(", "))}… (Türkçe harf şart değil)" value="${esc(kAra)}" autocomplete="off"><button type="button" id="kAraSil"${kAra ? "" : " hidden"}>✕</button><button type="button" class="ksihk${kSih.acik ? " on" : ""}">🧭 Bana uygun</button></div>`
    + `<div class="tsat uc"><span class="tlab">🏦 Kaynak<em class="tsay">· bireysel + ticari</em></span><div class="tgrid">${Object.entries(K_KAY).map(([k, [ic, ad]]) => sb("data-ky", k, ic, ad, (say(k, "bireysel") || 0) + (say(k, "ticari") || 0), kKay === k)).join("")}</div></div>`
    + `<div class="tsat uc"><span class="tlab">👥 Bölüm<em class="tsay">· ${esc(kayAd)}</em></span><div class="tgrid">${sb("data-sg", "bireysel", "👤", "Bireysel", say(kKay, "bireysel"), kSeg === "bireysel" && !kOne)}${sb("data-sg", "ticari", "🏢", "Ticari", say(kKay, "ticari"), kSeg === "ticari" && !kOne)}${L.length ? sb("data-one", "1", "⭐", "Öne çıkan", null, kOne) : ""}</div></div>`
    // Satır başlığındaki küçük yazı sayıların neye göre olduğunu söyler: Kaynak sayıları bireysel + ticari toplamı, Bölüm sayıları seçili kaynağın
    // Sitelerdeki sayılar toplanınca ana sayfadaki "farklı kampanya" sayısı tutmaz: aynı kampanya birden çok sitede yayımlanabiliyor
    + (L.length && !kOne ? `<button type="button" data-kfilt="1" class="kfilt${kFiltAcik ? " on" : ""}"><span>🎛️ ${kFiltAcik ? "Süzgeci gizle" : "Daha fazla süzgeç"}</span><small>${[kKim, kNe, kNere].filter(Boolean).length ? esc([kKim, kNe, kNere].filter(Boolean).join(" · ")) : (kSeg === "ticari" && !kFiltAcik ? "ne kazanırım · nerede" : "kimin için · ne kazanırım · nerede")}</small><i>${kFiltAcik ? "▴" : "+"}</i></button>` : "")
    + (!kFiltAcik ? "" : `<div class="knot">ℹ️ Aynı kampanya birden çok sitede olabilir: ${kSeg === "ticari" ? "Ticaride" : "Bireyselde"} ${Object.keys(K_KAY).reduce((a, k) => a + (say(k, kSeg) || 0), 0)} kayıt, ${new Set(kTumu(kSeg).map(kAyni)).size} farklı kampanya · tüm bölümlerde ${new Set(kTumu().map(kAyni)).size} farklı kampanya</div>`)
    + ((kFiltAcik || kSeg === "ticari") && L.length && !kOne && kimS.some((g) => g[0] !== "Herkes" && g[2]) ? `<div class="tsat kgr"><span class="tlab">🎯 Kimin için</span><div class="tgrid">${sb("data-kim", "", "📋", "Hepsi", kimT.length, !kKim, "hep")}${kimS.map(([ad, ic, n]) => sb("data-kim", ad, ic, kKisa(ad), n, kKim === ad)).join("")}</div></div>` : "")
    + (kFiltAcik && L.length && !kOne ? `<div class="tsat kgr"><span class="tlab">💰 Ne kazanırım</span><div class="tgrid">${sb("data-ne", "", "📋", "Hepsi", neT.length, !kNe, "hep")}${neS.map(([ad, ic, n]) => sb("data-ne", ad, ic, ad, n, kNe === ad)).join("")}</div></div>`
      + `<div class="tsat kgr"><span class="tlab">🛍️ Nerede</span><div class="tgrid">${sb("data-nere", "", "📋", "Hepsi", nereT.length, !kNere, "hep")}${nereGor.map(([ad, ic, n]) => sb("data-nere", ad, ic, kKisa(ad), n, kNere === ad)).join("")}${nereGor.length < nereS.length || kKatAcik ? `<button type="button" data-kac="1" class="kac">${kKatAcik ? "▴ Daha az" : `▾ ${nereS.length - nereGor.length} grup daha`}</button>` : ""}</div></div>` : "");
  // "Bana uygun" ya da "Yeni gelenler" açıkken süzgeç satırları gizlenir: ikisi de üç sitenin hepsine bakar, Kaynak/Bölüm/Nerede onları etkilemez
  if (kYeni) t.innerHTML = t.querySelector(".kara").outerHTML
    + `<div class="ksihnot kyeninot"><span>${kSY ? "✨ <b>Sen yokken gelenler</b> açık · son bakışından beri, üç site birlikte" : "🆕 <b>Yeni gelenler</b> açık · son 5 gün, üç siteye birden bakılır"}</span><button type="button" data-sihkapat="1">✕ Kapat</button></div>`;
  else if (kSih.acik) t.innerHTML = t.querySelector(".kara").outerHTML
    + `<div class="ksihnot"><span>🧭 <b>Bana uygun</b> açık · seçimler aşağıda, üç siteye birden bakılır</span><button type="button" data-sihkapat="1">✕ Kapat</button></div>`;
  t.onclick = (e) => {
    const b = e.target.closest("button"); if (!b || b.closest(".kara")) return;
    if (b.dataset.sihkapat) { kSih.acik = false; kYeni = false; kSY = null; kAra = ""; renderKampanyalar(); icerigeKay(); return; }
    if (b.dataset.kac) { kKatAcik = !kKatAcik; renderKampanyalar(); return; }
    if (b.dataset.kfilt) { kFiltAcik = !kFiltAcik; try { sessionStorage.setItem("kFiltAcik", kFiltAcik ? "1" : "0"); } catch (x) {} renderKampanyalar(); return; }
    if (b.dataset.ky) { kKay = b.dataset.ky; kNe = kNere = kKim = ""; kOne = kKatAcik = false; }
    else if (b.dataset.sg) { kSeg = b.dataset.sg; kNe = kNere = kKim = ""; kOne = kKatAcik = false; }
    else if (b.dataset.one) kOne = !kOne;
    else if (b.dataset.ne != null) kNe = kNe === b.dataset.ne ? "" : b.dataset.ne;
    else if (b.dataset.nere != null) kNere = kNere === b.dataset.nere ? "" : b.dataset.nere;
    else if (b.dataset.kim != null) kKim = kKim === b.dataset.kim ? "" : b.dataset.kim;
    else return;
    kKaydet(); renderKampanyalar(); icerigeKay();
  };
  const tumLink = `<a class="maxlink" href="${kKay === "isbank" ? "https://www.isbank.com.tr/kampanyalar" + (kSeg === "ticari" ? "?v=ticari" : "") : kKay === "maximum" ? "https://www.maximum.com.tr/kampanyalar/" + kSeg : "https://www.maximiles.com.tr/kampanyalar"}" target="_blank" rel="noopener">Tüm kampanyalar · ${kayDom} ↗</a>`;
  if (!L.length && !kYeni) {
    $("list").innerHTML = kKay === "maximiles" ? milesHtml() + `<p class="note" style="text-align:center">✈️ Bu bölümde şu an Maximiles kampanyası yok; maximiles.com.tr her sabah kontrol edilir.</p>` : '<div class="empty">Bu bölümde şu an kampanya yok.</div>' + tumLink;
    return;
  }
  // Üstte arama kutusu ve öneri sihirbazı; arama ya da sihirbaz açıkken süzgeçlerin yerine onların sonucu görünür
  const yeniN = kYeniListe().length;
  const ust = `<div class="karac"${kSih.acik || kYeni ? " hidden" : ""}><button type="button" id="kSihirBtn" class="${kSih.acik ? "on" : ""}">🧭 Bana uygun kampanyalar</button>${yeniN ? `<button type="button" id="kYeniBtn">🆕 Son 5 günde gelen <b>${yeniN}</b> kampanya</button>` : ""}</div>`; // açıkken kapatma düğmesi üstteki kutuda
  t.classList.toggle("araniyor", !!kAra.trim());
  let govde = () => "";
  const bagla = () => {
    // Işık düğme ekranda göründüğünde yanar (sayfa açılınca liste başlığı çoğu zaman aşağıda kalıyor)
    const pb = document.querySelector(".ksuz[data-parla]");
    // Açılış perdesi ya da üst kutu üstünü örterken yanmaz: düğme gerçekten görünene kadar bekler (en çok 1 dk)
    if (pb) { let n = 0; const t = setInterval(() => {
      if (!pb.isConnected || ++n > 150) return clearInterval(t);
      const r = pb.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) return;
      const ust = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      if (ust && pb.contains(ust)) { clearInterval(t); setTimeout(() => pb.classList.add("parla"), 300); }
    }, 400); }
    const i = $("kAra"), sil = $("kAraSil");
    i.oninput = () => { kAra = i.value; sil.hidden = !kAra; t.classList.toggle("araniyor", !!kAra.trim()); $("kGovde").innerHTML = kAra.trim() ? kAraHtml() : kYeni ? kYeniHtml() : kSih.acik ? kSihHtml() : govde(); };
    sil.onclick = () => { kAra = ""; i.value = ""; sil.hidden = true; t.classList.remove("araniyor"); $("kGovde").innerHTML = kYeni ? kYeniHtml() : kSih.acik ? kSihHtml() : govde(); i.focus(); };
    $("kSihirBtn").onclick = () => { kSihAcKapa(); kYeni = false; kAra = ""; renderKampanyalar(); if (kSih.acik) icerigeKay(); };
    if ($("kYeniBtn")) $("kYeniBtn").onclick = () => { kYeni = true; kYeniSeg = ""; kSY = null; kSih.acik = false; kAra = ""; renderKampanyalar(); icerigeKay(); };
    // Kutu daralınca "Bana uygun" kutunun içinde kalır: sayfa aşağıdayken de tek dokunuşla açılır
    t.querySelector(".ksihk").onclick = () => { kSihAcKapa(); kYeni = false; kAra = ""; renderKampanyalar(); bolumeGit($("kGovde")); };
    $("kGovde").onclick = (e) => {
      const ys = e.target.closest("[data-yseg]"); if (ys) { kYeniSeg = ys.dataset.yseg; $("kGovde").innerHTML = kYeniHtml(); return; }
      if (e.target.closest("[data-ytum]")) { kSY = null; kYeniSeg = ""; renderKampanyalar(); icerigeKay(); return; }
      const sr = e.target.closest("[data-sira]"); if (sr) { kSira = sr.dataset.sira; kKaydet(); renderKampanyalar(); return; }
      if (e.target.closest("[data-ktemiz]")) { kNe = kNere = kKim = ""; kKaydet(); renderKampanyalar(); return; }
      if (e.target.closest("[data-ksuz]")) {
        kFiltAcik = true; try { sessionStorage.setItem("kFiltAcik", "1"); localStorage.setItem("kSuzParla", "9"); } catch (x) {} renderKampanyalar();
        if (window.Rapor) Rapor.bolum("kamp-suzgec-liste");
        const k = $("altkutu");
        if (k.classList.contains("dar")) { e.stopPropagation(); k.classList.add("acik"); }
        else window.scrollTo({ top: Math.max(0, $("tfil").getBoundingClientRect().top + scrollY - $("imini").offsetHeight - 70), behavior: "smooth" });
        return;
      }
      const o = e.target.closest("[data-ornek]"); if (o) { const i = $("kAra"); i.value = o.dataset.ornek; i.oninput(); return; }
      const b = e.target.closest("[data-sh]"); if (!b) return;
      const i = b.dataset.sh.indexOf(":"), a = b.dataset.sh.slice(0, i), v = b.dataset.sh.slice(i + 1), cevir = (L) => (L.includes(v) ? L.filter((x) => x !== v) : [...L, v]);
      if (a === "seg") { if (kSih.seg !== v) { kSih.seg = v; kSih.pro = []; } }
      else if (a === "pro") kSih.pro = cevir(kSih.pro);
      else if (a === "nere") kSih.nere = cevir(kSih.nere);
      else if (a === "ne") kSih.ne = kSih.ne === v ? "" : v;
      else if (a === "sil") { kSih.pro = []; kSih.nere = []; kSih.ne = ""; }
      else if (a === "geri" && kSihSon) Object.assign(kSih, { seg: kSihSon.seg, pro: [...kSihSon.pro], nere: [...kSihSon.nere], ne: kSihSon.ne });
      kSihKaydet(); $("kGovde").innerHTML = kSihHtml();
    };
  };
  const yaz = (h) => { $("list").innerHTML = ust + `<div id="kGovde">${kAra.trim() ? kAraHtml() : kYeni ? kYeniHtml() : kSih.acik ? kSihHtml() : h}</div>`; bagla(); };
  if (kOne) { govde = () => kOneHtml(L, renk) + tumLink; yaz(govde()); bindSpecial(); return; }
  const liste = kSirala(L.filter((k) => uy(k, "")));
  const yol = [kayAd, kSeg === "ticari" ? "Ticari" : "Bireysel", kNe && kIkon("ne", kNe) + " " + kNe, kNere && kIkon("nere", kNere) + " " + kKisa(kNere), kKim && (GK.find((g) => g[0] === kKim) || K_HERKES)[1] + " " + kKim].filter(Boolean).join(" › ");
  const sb2 = (v, ad) => `<button type="button" data-sira="${v}" class="${kSira === v ? "on" : ""}">${ad}</button>`;
  // 13 Kasım 2026: süzgeç liste başlığında da var; liste kaydırılınca üst kutu gözden çıkıyor, süzgeç fark edilmiyordu
  const suzN = [kKim, kNe, kNere].filter(Boolean).length;
  const suzBtn = `<span class="ksuzK">${suzN ? `<button type="button" data-ksuz="1" class="ksuz on">🎛️ ${suzN} süzgeç</button><button type="button" data-ktemiz="1" class="ktemiz" aria-label="Süzgeci temizle">✕</button>` : `<button type="button" data-ksuz="1" class="ksuz"${kParla() ? " data-parla=\"1\"" : ""}>🎛️ Süzgeç</button>`}</span>`;
  const sag = `<div class="ksag" style="--kk:${renk}"><div class="kyolS"><div class="kyol">${esc(yol)} · <b>${liste.length} adet</b></div>${suzBtn}</div>`
    + `<div class="kyseg ksira" role="group" aria-label="Sıralama">${sb2("yeni", "🆕 En yeni üstte")}${sb2("bitis", "⏳ Bitişe göre")}</div></div>`;
  const acil = liste.filter((k) => k.bitis && daysLeft(k.bitis) <= 3).length;
  const V0 = KH[kKay][kSeg], kayp = V0.toplam - L.length, biten = (V0.kategoriler || []).reduce((a, c) => a + (c.biten || 0), 0);
  govde = () => sag + (acil ? `<div class="alarm">⏰ <b>${acil} kampanya</b> 3 gün içinde bitiyor!</div>` : "")
    + (liste.length ? liste.map((k) => kKart(k, renk)).join("") : '<div class="empty">Bu seçimde şu an kampanya yok.</div>')
    + (kayp > 0 && !kNe && !kNere && !kKim ? `<p class="note" style="text-align:center">${kayDom}'de ${V0.toplam} yazıyor: ${biten && biten >= kayp ? `<b>${L.length} güncel</b> + ${kayp} süresi bitmiş kampanya. Sitedeki sayılara "Bu Kampanya Sona Ermiştir" yazan eski kampanyalar da dâhil; burada yalnızca güncel olanlar var.` : `burada <b>${L.length}</b> farklı kampanya var. Aynı kampanyaya giden kartlar burada bir kez sayılır, bitiş günü geçenler de listeden düşer; fark bundan.`}</p>` : "") + tumLink;
  yaz(govde());
}
// Arama: üç kaynakta, bireysel ve ticaride birden; başlık, açıklama ve gruplarda geçen her kampanya
let kAra = "";
const kKucuk = (t) => (t || "").toLocaleLowerCase("tr").replace(/[’'`]/g, "").replace(/[çğıöşüâîû]/g, (h) => ({ ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u" })[h]);
function kTumu(seg) { return Object.keys(K_KAY).flatMap((kay) => (seg ? [seg] : ["bireysel", "ticari"]).flatMap((sg) => (kListe(kay, sg) || []).map((k) => ({ ...k, _kay: kay, _seg: sg })))); }
// Yakın anlamlılar: aranan kelime tam olarak bunlardan biriyse yanındakiler de aranır ("öğrenci" → okul, eğitim, kırtasiye…)
// Kısa ve az tutuldu; sonuçların üstünde "ayrıca … da arandı" diye yazar, karışmasın
const K_YAKIN = {
  "ogrenci": ["okul", "eğitim", "kırtasiye", "üniversite", "kitap"], "okul": ["eğitim", "kırtasiye", "öğrenci"], "egitim": ["okul", "kırtasiye", "kurs"],
  "cocuk": ["oyuncak", "bebek", "okul"], "bebek": ["oyuncak", "çocuk"], "araba": ["araç", "akaryakıt", "lastik", "kasko", "HGS"], "arac": ["akaryakıt", "lastik", "kasko", "HGS"],
  "benzin": ["akaryakıt"], "mazot": ["akaryakıt"], "tatil": ["otel", "seyahat", "tur"], "otel": ["tatil", "konaklama"], "ucak": ["uçuş", "havayolu", "seyahat"],
  "yemek": ["restoran", "lokanta"], "restoran": ["yemek", "lokanta"], "kiyafet": ["giyim", "ayakkabı"], "giyim": ["kıyafet", "ayakkabı"],
  "kedi": ["pati", "veteriner", "petshop", "evcil"], "kopek": ["pati", "veteriner", "petshop", "evcil"], "telefon": ["elektronik", "cep telefonu"],
  "sigorta": ["kasko", "DASK"], "fatura": ["ödeme", "talimat"], "ciftci": ["tarım", "İmece"], "tarim": ["çiftçi", "İmece"],
  "thy": ["Türk Hava Yolları"], "mil": ["MaxiMil", "Maximiles"], "kirtasiye": ["okul", "kitap"], "yilbasi": ["yeni yıl"], "hastane": ["sağlık"], "eczane": ["sağlık"],
};
// Arama örnekleri (yer tutucu ve "sonuç yok" önerileri): o gün gerçekten sonuç verenler seçilir; veri her sabah değiştiği için sabit yazılmaz
const K_ORNEK = ["Pazarama", "Trendyol", "Migros", "lastik", "okul", "otel", "market", "akaryakıt", "sigorta", "Getir", "MediaMarkt", "IKEA", "Shell", "kira", "emekli"]; // Pazarama (iştirak) hep başta
let kOrnekBellek = null;
function kOrnekler() {
  if (kOrnekBellek && kOrnekBellek.v === KH) return kOrnekBellek.l;
  const T = kTumu().map((k) => kKucuk(k.baslik + " " + (k.ozet || "")));
  const l = K_ORNEK.filter((w) => T.some((t) => t.includes(kKucuk(w))));
  kOrnekBellek = { v: KH, l: l.length ? l : ["lastik", "okul", "market"] };
  return kOrnekBellek.l;
}
// Arama kuralları: her kelime geçmeli (Türkçe harf, büyük-küçük harf fark etmez). 3 harf ve kısası yalnızca sözcük başında aranır
// ("ev" → "seviye", "fon" → "telefon" eşleşmesin); uzun kelime içinde de aranır ("puan" → MaxiPuan, "yakıt" → akaryakıt).
// İş Bankası ve Maximum'da birlikte yayımlanan kampanya bir kez gösterilir. Sıra: başlıkta geçen önce, sonra bitişi yakın olan.
// Ayıp sözcüklerle arama yapılmaz (sözcük içi eşleşmeyle "tıklayarak" gibi kampanyalar çıkıyordu). Kökler Türkçe harfsiz yazılır.
const K_AYIP_TAM = new Set(["sik", "sikim", "am", "amk", "aq", "pic", "got", "gotun"]);
const K_AYIP_KOK = ["yarak", "yarrak", "dalyarak", "orospu", "amcik", "amina", "sikis", "sikik", "siktir", "sikey", "siker", "yavsak", "pezevenk", "kaltak", "surtuk", "gotveren", "tasak", "ibne", "kahpe"];
const kAyip = (w) => K_AYIP_TAM.has(w) || K_AYIP_KOK.some((k) => w.startsWith(k));
function kAraHtml() {
  const q = kKucuk(kAra.trim()).split(/\s+/).filter((w) => /[a-z0-9]/.test(w)), ek = q.flatMap((w) => K_YAKIN[w] || []); // yalnızca işaretten oluşan kelime ("(", "&", "'") aranmaz
  if (q.some((w) => kAyip(w.replace(/[^a-z0-9]/g, "")))) return `<div class="empty">Bu kelimeyle arama yapılmıyor.<span class="koneri">Bugün sonuç verenler: ${kOrnekler().slice(0, 5).map((w) => `<button type="button" data-ornek="${esc(w)}">${esc(w)}</button>`).join("")}</span></div>`;
  if (!q.length) return `<div class="empty">Aramak için harf ya da rakam yaz.<span class="koneri">Bugün sonuç verenler: ${kOrnekler().slice(0, 5).map((w) => `<button type="button" data-ornek="${esc(w)}">${esc(w)}</button>`).join("")}</span></div>`;
  const bas = (t) => " " + t.replace(/[^a-z0-9%&+]+/g, " ");
  const puan = (w, t, tb) => (tb.includes(" " + w) ? 3 : w.length > 3 && t.includes(w) ? 1 : 0); // sözcük başı 3, sözcük içi 1
  const gor = new Map();
  kTumu().forEach((k) => { const a = kAyni(k), x = gor.get(a); if (!x) gor.set(a, { ...k }); else if (x._kay !== k._kay) x._iki = true; });
  const L = [...gor.values()].map((k) => {
      const tb0 = kKucuk(k.baslik), to0 = kKucuk(k.ozet || ""), tg0 = kKucuk(`${k.ne} ${k.nere} ${k.kim}`);
      const B = [tb0, bas(tb0)], O = [to0, bas(to0)], G = [tg0, bas(tg0)], hep = bas(`${tb0} ${to0} ${tg0}`);
      let p = 0;
      for (const w of q) {
        const s = Math.max(puan(w, ...B) * 3, puan(w, ...O) * 2, puan(w, ...G), (K_YAKIN[w] || []).some((y) => hep.includes(" " + kKucuk(y))) ? 3 : 0);
        if (!s) return null;
        p += s;
      }
      return { k, p };
    }).filter(Boolean).sort((a, b) => b.p - a.p || (a.k.bitis || "9").localeCompare(b.k.bitis || "9")).map((x) => x.k);
  const say = Object.keys(K_KAY).map((k) => [k, L.filter((x) => x._kay === k).length]).filter((x) => x[1]), iki = L.filter((x) => x._iki).length;
  const oneri = kOrnekler().filter((w) => !q.includes(kKucuk(w))).slice(0, 5);
  return `<div class="ksag" style="--kk:#e0a24f"><div class="kyol">🔎 "${esc(kAra.trim())}" · <b>${L.length} kampanya</b></div>${ek.length ? `<small class="kdag">Ayrıca yakın anlamlılar da arandı: ${esc(ek.join(", "))}</small>` : ""}${say.length ? `<small class="kdag">${say.map(([k, n]) => K_KAY[k][0] + " " + K_KAY[k][1] + " " + n).join(" · ")} · bireysel ve ticari birlikte${iki ? ` · ${iki} tanesi iki sitede birden yayımlanıyor, bir kez gösterildi` : ""}</small>` : ""}</div>`
    + (L.length ? L.slice(0, 60).map((k) => kKart(k, K_KAY[k._kay][3], k._seg === "ticari")).join("") + (L.length > 60 ? `<p class="note" style="text-align:center">En uygun 60 sonuç gösteriliyor; bir kelime daha ekleyip aramayı daralt.</p>` : "")
      : `<div class="empty">Bu aramayla eşleşen güncel kampanya yok.${oneri.length ? `<span class="koneri">Bugün sonuç verenler: ${oneri.map((w) => `<button type="button" data-ornek="${esc(w)}">${esc(w)}</button>`).join("")}</span>` : ""}</div>`);
}
// 🧭 Bana uygun kampanyalar: ziyaretçi kendini tanımlar ("Sen kimsin?"), liste üç kaynaktan sıralanır.
// Seçim bu telefonda saklanır; sonraki açılışta "yeni" kampanyalar ayrıca söylenir.
const K_PROFIL = {
  bireysel: [
    ["black", "🖤", "İş Black ya da Maximiles Black kullanıyorum", { kim: "İş Black · Maximiles Black" }], ["emekli", "👴", "Emekliyim", { kim: "Emekli" }],
    ["maas", "💼", "Maaşım İş Bankası'nda", { kim: "Maaşı İş Bankası'na yatanlar" }],
    ["genc", "🎓", "Öğrenciyim / gencim", { nere: ["Eğitim & Kitap", "Online Alışveriş"], re: /genç|öğrenci|üniversite|bonus genç|18-25|26 yaş/i }],
    ["aile", "👨‍👩‍👧", "Çocuklu aileyiz", { nere: ["Eğitim & Kitap", "Market & Yemek"], re: /okul|çocuk|oyuncak|kırtasiye|toyzz|kidzania|bebek/i }],
    ["arac", "🚗", "Aracım var", { nere: ["Araç & Akaryakıt"] }], ["seyahat", "✈️", "Sık seyahat ederim", { nere: ["Seyahat"], ne: "MaxiMil" }],
    ["pati", "🐾", "Evcil dostum var", { nere: ["Pati"] }], ["ev", "🏠", "Ev kuruyorum", { nere: ["Ev & Yaşam", "Elektronik & Beyaz Eşya"] }],
    ["online", "🛍️", "Online alışveriş yaparım", { nere: ["Online Alışveriş"] }],
  ],
  ticari: [
    ["ciftci", "🌾", "Çiftçiyim", { kim: "Çiftçi & Tarım", nere: ["Tarım"] }], ["esnaf", "🏪", "Esnafım / POS kullanırım", { kim: "Esnaf · POS" }],
    ["startup", "🚀", "Girişimciyim", { kim: "Startup" }], ["turizm", "🏨", "Turizmciyim", { kim: "Turizmci" }],
    ["ihracat", "🌍", "İhracat yapıyorum", { kim: "Dış ticaret · İhracat" }], ["yeni", "🆕", "Yeni ticari kart aldım", { kim: "Yeni ticari kart" }],
    ["tarac", "🚚", "Ticari aracım var", { nere: ["Araç & Akaryakıt"] }],
  ],
};
let kSih = { acik: false, seg: "bireysel", pro: [], nere: [], ne: "" };
// Her açılışta temiz başlar. Son seçim yalnızca "Geçen seçimimi getir" düğmesi için saklanır.
// "Son bakışından beri yeni": önceki ziyaretin günü saklanır; o günden sonra listeye giren kampanyalar sayılır
const kBugun = () => new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);
const kSihDolu = (x) => !!(x && ((x.pro || []).length || (x.nere || []).length || x.ne));
let kSihOnceki = "", kSihSon = null;
try { const x = JSON.parse(localStorage.getItem("isbankSihir") || "null"); if (x) { kSihOnceki = x.son || ""; if (kSihDolu(x)) kSihSon = { seg: x.seg || "bireysel", pro: x.pro || [], nere: x.nere || [], ne: x.ne || "" }; } } catch (e) {}
function kSihKaydet() {
  if (!kSihDolu(kSih)) return;
  kSihSon = { seg: kSih.seg, pro: [...kSih.pro], nere: [...kSih.nere], ne: kSih.ne };
  try { localStorage.setItem("isbankSihir", JSON.stringify({ ...kSihSon, son: kBugun() })); } catch (e) {}
}
const kSihAcKapa = () => { kSih = kSih.acik ? { ...kSih, acik: false } : { acik: true, seg: "bireysel", pro: [], nere: [], ne: "" }; };
// Aynı kampanya anahtarı: başlık (Türkçe harf, işaret farkı yok sayılır); başka sitede biraz farklı yazılmışsa toplayıcının verdiği ortak anahtar ("es")
const kAyni = (k) => k.es || kKucuk(k.baslik).replace(/[^a-z0-9%]/g, "");
// 🆕 Yeni gelenler: son 5 günde (İstanbul günüyle bugün ve önceki 4 gün; 1 Kasım 2026'da 3 günden 5'e çıkarıldı) listeye giren kampanyalar; üç site, bireysel ve ticari.
// İki sitede birden yayımlanan kampanya bir kez, ilk görüldüğü günle. Ana sayfadaki "son 5 günde N yeni" ve Kampanyalar rozeti bu listeden.
const kTrGun = (once) => new Date(Date.now() + 3 * 3600e3 - once * 864e5).toISOString().slice(0, 10); // İstanbul günü, "once" gün önce
function kYeniListe(seg, sy) {
  const sinir = sy ? "" : kTrGun(4), G = new Map(), U = sy ? new Set(sy) : null;
  kTumu(seg).filter((k) => !U || U.has(k.url)).forEach((k) => {
    const a = kAyni(k), ilk = k.ilk && k.ilk > "2000-01-01" ? k.ilk : "0", x = G.get(a);
    if (!x) G.set(a, { ...k, _ilk: ilk }); else { if (x._kay !== k._kay) x._iki = true; if (ilk < x._ilk) x._ilk = ilk; }
  });
  return [...G.values()].filter((k) => k._ilk >= sinir).sort((a, b) => b._ilk.localeCompare(a._ilk) || (a.bitis || "9").localeCompare(b.bitis || "9"));
}
function kYeniHtml() {
  if (kSY && !kYeniListe("", kSY).length) kSY = null; // o kampanyalar artık listede yoksa son 5 güne dön
  const H = kYeniListe("", kSY), nB = kYeniListe("bireysel", kSY).length, nT = kYeniListe("ticari", kSY).length;
  const yb = (v, ad, n) => `<button type="button" data-yseg="${v}" class="${kYeniSeg === v ? "on" : ""}">${ad} <b>${n}</b></button>`;
  const secim = H.length ? `<div class="kyseg">${yb("", "📋 Hepsi", H.length)}${nB ? yb("bireysel", "👤 Bireysel", nB) : ""}${nT ? yb("ticari", "🏢 Ticari", nT) : ""}</div>` : "";
  if ((kYeniSeg === "bireysel" && !nB) || (kYeniSeg === "ticari" && !nT)) kYeniSeg = "";
  const L = kYeniSeg ? kYeniListe(kYeniSeg, kSY) : H;
  if (!L.length) return secim + '<div class="empty">Son 5 günde yeni kampanya gelmedi. Liste her sabah üç siteden yeniden toplanır.</div>';
  if (kSY) {
    const say2 = Object.keys(K_KAY).map((k) => [k, L.filter((x) => x._kay === k).length]).filter((x) => x[1]);
    let h2 = `<div class="ksag" style="--kk:#3fc283"><div class="kyol">✨ Sen yokken gelen <b>${L.length} kampanya</b></div><small class="kdag">${say2.map(([k, n]) => K_KAY[k][0] + " " + K_KAY[k][1] + " " + n).join(" · ")} · ${kYeniSeg === "ticari" ? "yalnızca ticari" : kYeniSeg === "bireysel" ? "yalnızca bireysel" : "bireysel ve ticari birlikte"}</small></div>` + secim;
    L.forEach((k) => { h2 += kKart(k, K_KAY[k._kay][3], k._seg === "ticari"); });
    return h2 + `<div class="kyseg"><button type="button" data-ytum="1">🆕 Son 5 günün hepsini gör <b>${kYeniListe().length}</b></button></div>`;
  }
  const say = Object.keys(K_KAY).map((k) => [k, L.filter((x) => x._kay === k).length]).filter((x) => x[1]);
  const gunAd = (g) => (g === kTrGun(0) ? "Bugün" : g === kTrGun(1) ? "Dün" : new Date(g + "T12:00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long", weekday: "long" })) + " gelenler";
  let h = `<div class="ksag" style="--kk:#3fc283"><div class="kyol">🆕 Son 5 günde gelen <b>${L.length} kampanya</b></div><small class="kdag">${say.map(([k, n]) => K_KAY[k][0] + " " + K_KAY[k][1] + " " + n).join(" · ")} · ${kYeniSeg === "ticari" ? "yalnızca ticari" : kYeniSeg === "bireysel" ? "yalnızca bireysel" : "bireysel ve ticari birlikte"}</small></div>` + secim, son = "";
  L.forEach((k) => { if (k._ilk !== son) { h += `<div class="day">${gunAd(k._ilk)}</div>`; son = k._ilk; } h += kKart(k, K_KAY[k._kay][3], k._seg === "ticari"); });
  return h;
}
function kSihListe() {
  const S = kSih, P = (K_PROFIL[S.seg] || []).filter((p) => S.pro.includes(p[0])).map((p) => p[3]);
  const kimler = P.map((p) => p.kim).filter(Boolean), NE = S.ne || (P.find((p) => p.ne) || {}).ne || "";
  const nereler = [...new Set([...S.nere, ...P.flatMap((p) => p.nere || [])])], RE = P.map((p) => p.re).filter(Boolean);
  // Ticari'de "kim" sektördür (çiftçi, turizmci, esnaf…): o alanda harcadığını seçen o sektörün kampanyasını da görür
  // (yoksa yalnızca "Tarım" seçen hiç kampanya görmüyordu). Bireyselde Black, Emekli, Maaşlı koşulları yalnızca seçilince gelir.
  return kTumu(S.seg).filter((k) => k.kim === "Herkes" || kimler.includes(k.kim) || (S.seg === "ticari" && nereler.includes(k.nere))).map((k) => {
      const t = k.baslik + " " + (k.ozet || ""), reU = RE.some((r) => r.test(t)), nU = nereler.includes(k.nere), kU = kimler.includes(k.kim);
      // Kim olduğunu ya da nerede harcadığını seçtiyse yalnızca onlara uyanlar; "Ne kazanmak istersin" seçildiyse o türden olanlar
      const secim = kimler.length || nereler.length || RE.length;
      return { k, uy: (!secim || kU || nU || reU) && (!S.ne || k.ne === S.ne), p: (kU ? 4 : 0) + (nU ? 3 : 0) + (reU ? 3 : 0) + (NE && k.ne === NE ? 2 : 0) + (k.bitis && daysLeft(k.bitis) <= 7 ? 1 : 0) };
    }).filter((x) => x.uy).sort((a, b) => b.p - a.p || (a.k.bitis || "9").localeCompare(b.k.bitis || "9")).map((x) => x.k)
    .filter((k, i, a) => a.findIndex((x) => kAyni(x) === kAyni(k)) === i); // İş Bankası ve Maximum'da aynı kampanya bir kez (toplam iki kez sayılmasın)
}
function kSihHtml() {
  const S = kSih, sec = (a, v, ic, ad, on) => `<button type="button" data-sh="${a}:${esc(v)}" class="${on ? "on" : ""}">${ic} ${esc(ad)}</button>`;
  const NERE = kGr("nere").filter((g) => !["Genel", "Bankacılık"].includes(g[0]));
  const secildi = S.pro.length || S.nere.length || S.ne;
  const L = secildi ? kSihListe() : [], ilk = L.slice(0, 15);
  const toplam = L.reduce((a, k) => a + kTL(k), 0), bitiyor = L.filter((k) => k.bitis && daysLeft(k.bitis) <= 7);
  const yeniler = kSihOnceki && kSihOnceki < kBugun() ? L.filter((k) => k.ilk && k.ilk > "2000-01-01" && k.ilk > kSihOnceki) : [];
  if (secildi) kSihKaydet();
  const metin = ilk.map((k) => `• ${k.baslik}${k.bitis ? " (son gün " + trGun(k.bitis) + ")" : ""}\n  ${k.url}`).join("\n");
  return `<div class="ksih ${S.seg === "ticari" ? "tic" : "bir"}"><div class="ksh">🧭 Bana uygun kampanyalar<small>Kendini seç, liste anında oluşsun. Her açılışta temiz başlar.</small></div>
      ${!secildi && kSihSon ? `<button type="button" class="kshsil kshgeri" data-sh="geri:1">↺ Geçen seçimimi getir <small>(${kSihSon.seg === "ticari" ? "ticari" : "bireysel"} · ${kSihSon.pro.length + kSihSon.nere.length + (kSihSon.ne ? 1 : 0)} seçim)</small></button>` : ""}
      <b>1 · Kart ya da hesabın</b><div class="kshs">${sec("seg", "bireysel", "👤", "Bireysel (kendim)", S.seg === "bireysel").replace('class="', 'class="sgb ')}${sec("seg", "ticari", "🏢", "Ticari (işyerim)", S.seg === "ticari").replace('class="', 'class="sgt ')}</div>
      <b>2 · Sen kimsin? <small>(birden çok seçilebilir)</small></b><div class="kshs">${(K_PROFIL[S.seg] || []).map(([id, ic, ad]) => sec("pro", id, ic, ad, S.pro.includes(id))).join("")}</div>
      <b>3 · Başka nerede harcıyorsun? <small>(isteğe bağlı)</small></b><div class="kshs">${NERE.map(([ad, ic]) => sec("nere", ad, ic, kKisa(ad), S.nere.includes(ad))).join("")}</div>
      <b>4 · Ne kazanmak istersin?</b><div class="kshs">${kGr("ne").filter((g) => g[0] !== "Ayrıcalık").map(([ad, ic]) => sec("ne", ad, ic, ad, S.ne === ad)).join("")}${sec("ne", "", "✨", "Fark etmez", !S.ne)}</div>
      ${secildi ? `<button type="button" class="kshsil" data-sh="sil:1">↺ Seçimleri temizle</button>` : ""}</div>`
    + (!secildi ? '<div class="empty">👆 Yukarıdan kendini seç; sana uygun kampanyalar burada sıralansın.</div>'
      : `<div class="kshoz ${S.seg === "ticari" ? "tic" : "bir"}"><span class="kshseg">${S.seg === "ticari" ? "🏢 Ticari (işyerin) için" : "👤 Bireysel (kendin) için"}</span>${toplam ? `<div class="kshtop">💰 <b>${toplam.toLocaleString("tr-TR")} TL</b><span> · listendeki kampanyaların başlığında yazan puan ve indirim tutarlarının toplamı</span></div>` : ""}
          <div class="kshsay"><span>🎯 Sana uygun <b>${L.length}</b> kampanya</span>${bitiyor.length ? `<span class="u">⏰ <b>${bitiyor.length}</b> tanesi 7 gün içinde bitiyor</span>` : ""}${yeniler.length ? `<span class="y">🆕 Son bakışından beri <b>${yeniler.length}</b> yeni</span>` : ""}</div>
          ${ilk.length ? `<button type="button" class="kkop kshkop" data-kop="${esc("Bana uygun kampanyalar (sadolayn.github.io/SadoDepo):\n" + metin)}">🔗 Listeyi kopyala, paylaş</button>` : ""}
          <small>Nasıl hesaplanır: listedeki her kampanyanın başlığında TL olarak yazan puan ya da indirim tutarı toplanır. Mil olarak yazılanlar ve "… TL ve üzeri" gibi harcama şartları sayılmaz; iki sitede birden yayımlanan kampanya bir kez sayılır. Harcama şartı ve üst sınır her kampanyanın kendi sayfasında.</small></div>`
        + (ilk.length ? ilk.map((k) => kKart(k, K_KAY[k._kay][3])).join("") + (L.length > 15 ? `<p class="note" style="text-align:center">En uygun 15'i gösteriliyor; seçimi daraltırsan liste kısalır.</p>` : "")
          : '<div class="empty">Bu seçimle eşleşen güncel kampanya yok; bir seçimi kaldırmayı dene.</div>'));
}
function renderCamps() {
  $("upd").textContent = (kontrol ? "Son kontrol: " + fmtT(kontrol) + " · " : "") + "Liste değişince güncellenir";
  if (!camps.length) { $("list").innerHTML = '<div class="empty">Şu an listelenen kampanya yok.</div>'; return; }
  const turs = ["Tümü", ...new Set(camps.map((k) => k.tur))], SP = ["⭐ Öne çıkan", "✈️ Maximiles"]; // Kampanya takvimi, Pazarama, Kartsız öde ana menüde
  if (["📅 Takvim", "⏳ Kampanya takvimi", "🛒 Pazarama", "📲 Kartsız öde"].includes(campTur)) campTur = "Tümü";
  if (!turs.includes(campTur) && !SP.includes(campTur)) campTur = "Tümü";
  const TI = { "⭐ Öne çıkan": ["⭐", "Öne çıkan", "#f0c64a"], "⏳ Kampanya takvimi": ["⏳", "Kampanya takvimi", "#ef5a5a"], "✈️ Maximiles": ["✈️", "Maximiles", "#5aa9f0"], "🛒 Pazarama": ["🛒", "Pazarama", "#ff8a3d"], "📲 Kartsız öde": ["📲", "Kartsız öde", "#3fbfd6"], "Tümü": ["💳", "Tümü", "#ff4fa3"], MaxiPuan: ["🪙", "MaxiPuan", "#e0a24f"], "İndirim": ["🏷️", "İndirim", "#3fc283"], Puan: ["🎯", "Puan", "#b48cf0"], Taksit: ["📆", "Taksit", "#3fbfd6"] };
  // 60 sütunlu ızgara: üst sırada özel sekmeler, alt sırada kampanya türleri eşit genişlikte
  const tile = (t, cnt, span) => { const [ic, ad, c] = TI[t] || ["🎁", t, "#9aa0a6"]; const yeni = t === "📲 Kartsız öde" && new Date() < new Date("2026-11-03");
    return `<button data-t="${esc(t)}" class="mt${t === campTur ? " on" : ""}" style="--c:${c};grid-column:span ${span}"><i>${ic}</i><span>${esc(ad)}</span>${cnt != null ? `<em>${cnt}</em>` : yeni ? `<em class="y">YENİ</em>` : ""}</button>`; };
  // Üst satır: kampanya listesini süzer (en çok bakılan) · alt satır: rehber sayfaları
  $("tfil").innerHTML = `<div class="tsat"><span class="tlab">🎁 Kampanyalar</span><div class="tgrid">${turs.map((t) => tile(t, t === "Tümü" ? camps.length : camps.filter((k) => k.tur === t).length, 12)).join("")}</div></div>`
    + `<div class="tsat rehber"><span class="tlab">🧭 Rehber</span><div class="tgrid">${SP.map((t) => tile(t, null, 12)).join("")}</div></div>`;
  $("tfil").className = "tfil mtiles iki";
  $("tfil").hidden = false;
  $("tfil").onclick = (e) => { const b = e.target.closest("button[data-t]"); if (!b) return; campTur = b.dataset.t; renderCamps(); icerigeKay(); };
  if (campTur === "⏳ Kampanya takvimi") { $("list").innerHTML = campCal(); bindCal(); return; }
  if (SP.includes(campTur)) { if (campTur === "🛒 Pazarama") { $("list").innerHTML = pazHtml(); bindPaz(); return; } $("list").innerHTML = campTur === "✈️ Maximiles" ? milesHtml() : campTur === "📲 Kartsız öde" ? odeHtml() : oneHtml(); bindSpecial(); return; }
  const vis = camps.filter((k) => campTur === "Tümü" || k.tur === campTur);
  const urg = vis.filter((k) => daysLeft(k.bitis) <= 3);
  let html = campTick();
  if (urg.length) html += `<div class="alarm">⏰ <b>${urg.length} kampanya</b> 3 gün içinde bitiyor!</div>`;
  html += vis.map(campCard).join("");
  html += `<button type="button" class="calgit" id="calGit">📅 Kampanya takvimi · biten günler ve ay başı hatırlatması ›</button>`;
  html += `<a class="maxlink" href="https://www.maximum.com.tr/kampanyalar" target="_blank" rel="noopener">Tüm kampanyalar ve katılım koşulları ↗</a>`;
  $("list").innerHTML = html;
  const takvimeGit = () => { cat = "KTakvim"; try { localStorage.setItem("isbankCat", cat); } catch (e) {} renderList(); renderChips(); icerigeKay(); };
  const tk = $("jTick"); if (tk) tk.onclick = takvimeGit;
  $("calGit").onclick = takvimeGit;
  $("tfil").onclick = (e) => { const b = e.target.closest("button[data-t]"); if (!b) return; campTur = b.dataset.t; renderCamps(); icerigeKay(); };
}
// Takvimde bir güne dokununca o gün biten kampanyalar
let kTakGit = false; // ana sayfadan gelince sayfa takvime iner
let calGun = null, calAy = 0, calAyMax = 3, calKay = "hepsi", calSeg = "bireysel";
try { const s = sessionStorage.getItem("kTakSeg"); if (s === "bireysel" || s === "ticari") { calSeg = s; kTakGit = true; } sessionStorage.removeItem("kTakSeg"); } catch (e) {} // ana sayfadaki "Süresi doluyor" düğmesinden
function bindCal() {
  $("jIcs").onclick = icsReminder;
  const yeniden = (kay) => { $("list").innerHTML = campCal(); bindCal(); const g = $("calGunList"); if (g && calGun && kay) g.scrollIntoView({ behavior: "smooth", block: "start" }); };
  $("list").querySelectorAll(".bcg i[data-g], .hst button[data-g]").forEach((c) => (c.onclick = () => { calGun = calGun === c.dataset.g ? null : c.dataset.g; yeniden(true); }));
  $("list").querySelectorAll(".bch button[data-ay]").forEach((b) => (b.onclick = () => { calAy = Math.max(0, Math.min(calAyMax, calAy + +b.dataset.ay)); yeniden(); }));
  $("list").querySelectorAll(".csuz button").forEach((b) => (b.onclick = () => { if (b.dataset.ck) calKay = b.dataset.ck; else calSeg = b.dataset.cs; calGun = null; yeniden(); }));
  const k = $("calKapat"); if (k) k.onclick = () => { calGun = null; yeniden(); };
}

function renderSubeler() {
  let d = subeler;
  if (d && fin) { // şube, ATM ve çalışan sayısını bankanın resmî veri dosyasından al
    const L = fin.periods.length - 1, S = fin.s;
    d = Object.assign({}, d, { atm: S.atm[L] ?? d.atm, calisan: S.calisan[L] ?? d.calisan, calisanDonem: pLabel(fin.periods[L]),
      yurtici: S.sube[L] != null ? S.sube[L] - d.yurtdisi : d.yurtici, donem: pLabel(fin.periods[L]) });
  }
  if (!d) { Ortak.hata("list", { ne: "Şube bilgileri" }); return; }
  const f = (n) => Number(n).toLocaleString("tr-TR");
  $("upd").textContent = "Veri dönemi: " + d.donem + " · banka bu verileri 3 ayda bir açıklar";
  const T = (ic, ad, v, alt) => `<div class="sn"><i>${ic}</i><b>${v}</b><span>${ad}</span>${alt ? `<small>${alt}</small>` : ""}</div>`;
  $("list").innerHTML = `
    <div class="snet" id="agBox">
      <div class="snh"><span>📊 İş Bankası şube ağı</span><em>${esc(d.donem)}</em></div>
      <div class="snhero"><small>Toplam müşteri</small><b>${esc(d.musteri)}</b><span>${esc(d.musteriDonem)}</span></div>
      <div class="sng">
        ${T("🏦", "Toplam şube", f(d.yurtici + d.yurtdisi), "Türkiye + " + f(d.ulke) + " ülke")}
        ${T("🇹🇷", "Yurt içi şube", f(d.yurtici), "81 ilin tamamı")}
        ${T("🌍", "Yurt dışı şube", f(d.yurtdisi), f(d.ulke) + " ülkede")}
        ${T("🏧", "Bankamatik", f(d.atm), "Özel bankalarda en geniş ağ")}
        ${T("👥", "Çalışan", f(d.calisan), esc(d.calisanDonem))}
        ${T("📱", "İşCep müşterisi", esc(d.iscep), esc(d.iscepDonem))}
      </div>
    </div>
    <div id="sfBox">${sfHtml()}</div>
    <div class="day" id="ilkBox" style="margin-top:18px">🏛️ İlk şubeler</div>
    ${ILK.map((x) => `<div class="tk" style="--c:${x.c}"><div class="dt"><b>${x.g}</b><span>${x.ay}</span></div><div class="tt"><b>${x.ad}</b><span>${x.a}</span></div><div class="kl" style="font-size:16px">${x.y}<small>${new Date().getFullYear() - x.y} yıl</small></div></div>`).join("")}
    <p class="note" style="text-align:left;margin:0 4px 10px">Banka 26 Ağustos 1924'te 2 şube ve 37 çalışanla kuruldu. 1930'da 28 olan şube sayısı 1953'te 130'a ulaştı.</p>
    <div class="day" id="notBox" style="margin-top:18px">💡 Bunları biliyor musun?</div>
    <div class="facts"><ul>${(d.notlar || []).map((n) => `<li>${esc(n)}</li>`).join("")}</ul></div>
    <a class="maxlink" style="border-color:var(--line);color:var(--muted)" href="${esc(d.kaynakUrl)}" target="_blank" rel="noopener">Kaynak: ${esc(d.kaynak)} ↗</a>`;
  const t = $("tfil");
  t.className = "tfil sekme";
  t.innerHTML = [["agBox", "", "📊", "Şube ağı"], ["sfBox", "", "📍", "En yakın şube"], ["sfBox", "g", "🗺️", "Haritada"], ["ilkBox", "", "🏛️", "İlk şubeler"], ["notBox", "", "💡", "Bunları biliyor musun?"]]
    .map(([id, sm, ic, ad], i) => `<button type="button" data-sj="${id}"${sm ? ` data-sm="${sm}"` : ""} class="${i ? "" : "on"}"><i>${ic}</i>${ad}</button>`).join("");
  t.hidden = false;
  t.onclick = null;
  t.querySelectorAll("[data-sj]").forEach((b) => (b.onclick = () => {
    t.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
    clearTimeout(subeKayiyor); subeKayiyor = setTimeout(() => (subeKayiyor = 0), 900);
    if (b.dataset.sm && SF.mode !== b.dataset.sm) { SF.mode = b.dataset.sm; sfSave(); document.querySelectorAll(".sft button").forEach((x) => x.classList.toggle("on", x.dataset.m === SF.mode)); sfLoad(); }
    else if (b.dataset.sj === "sfBox" && !b.dataset.sm && SF.mode !== "l") { SF.mode = "l"; sfSave(); document.querySelectorAll(".sft button").forEach((x) => x.classList.toggle("on", x.dataset.m === SF.mode)); sfLoad(); }
    bolumeKay($(b.dataset.sj));
  }));
  sfBind();
}
// ===== Şube bulucu: konum / il-ilçe arama, 1-3-5-10 km, mesafeli liste (OpenStreetMap) + Google Haritalar + isbank.com.tr =====
let SF = { place: null, r: 3000, atm: false, mode: "l" };
try { const y = JSON.parse(localStorage.getItem("yakin_v1") || "{}"); if (y.place) SF.place = y.place; } catch (e) {}
try { Object.assign(SF, JSON.parse(localStorage.getItem("isbSube") || "{}")); } catch (e) {}
const sfSave = () => { try { localStorage.setItem("isbSube", JSON.stringify(SF)); } catch (e) {} };
const sfDist = (a, b, c, d) => { const R = 6371e3, t = Math.PI / 180, x = (c - a) * t, y = (d - b) * t; const h = Math.sin(x / 2) ** 2 + Math.cos(a * t) * Math.cos(c * t) * Math.sin(y / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
const sfFmt = (m) => (m < 1000 ? Math.round(m / 10) * 10 + " m" : (m / 1000).toLocaleString("tr-TR", { maximumFractionDigits: 1 }) + " km");
const sfPn = () => (SF.place && SF.place.name || "").replace(/^📡\s*/, "").replace(/\s*merkez$/i, "").trim();
const OVP = ["https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter", "https://overpass.kumi.systems/api/interpreter"];
// Sunuculara aynı anda sorulur; ilk sağlam cevap kazanır, diğerleri iptal edilir. Her istek 15 sn ile sınırlı.
// Sonuç cihazda 12 saat saklanır; aynı yer ve mesafe tekrar açılınca liste anında gelir.
async function sfOverpass(q) {
  const ck = "ovp:" + q.length + ":" + [...q].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 0);
  try { const c = JSON.parse(localStorage.getItem(ck) || "null"); if (c && Date.now() - c.t < 12 * 3600e3) return c.j; } catch (e) {}
  const ctrls = OVP.map(() => new AbortController());
  const one = (u, i) => {
    const tm = setTimeout(() => ctrls[i].abort(), 15000);
    return fetch(u + "?data=" + encodeURIComponent(q), { signal: ctrls[i].signal })
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then((j) => { if (!j || !Array.isArray(j.elements)) throw new Error("bos"); return j; })
      .finally(() => clearTimeout(tm));
  };
  try {
    const j = await Promise.any(OVP.map(one));
    ctrls.forEach((c) => c.abort());
    try { localStorage.setItem(ck, JSON.stringify({ t: Date.now(), j })); } catch (e) {}
    return j;
  } catch (e) { throw new Error("overpass"); }
}
// Önce sitenin kendi şube dosyası (günde bir güncellenir); yoksa harita sunucularına sorulur
let SFDB = null;
async function sfLocal(lat, lon, R, atm) {
  if (!SFDB) SFDB = await Ortak.json("isbank/sube_konum.json");
  if (!SFDB || !Array.isArray(SFDB.e) || !SFDB.e.length) throw new Error("bos");
  // Yalnızca seçilen mesafenin içindekiler; dışarıdaki uzak şubeler listelenmez
  const ic = SFDB.e.filter((x) => sfDist(lat, lon, x.la, x.lo) <= R);
  const E = ic.filter((x) => atm || !x.a);
  SF.atmR = ic.filter((x) => x.a).length;
  return { elements: E.map((x) => ({ lat: x.la, lon: x.lo, tags: { amenity: x.a ? "atm" : "bank", name: x.n || "", branch: x.b || "", "addr:street": x.adr || "", phone: x.tel || "", opening_hours: x.s || "" } })) };
}
function sfHtml() {
  return `<div class="sf">
    <div class="sfh"><b>📍 En yakın şubeler</b><a href="https://www.isbank.com.tr/sube-ve-bankamatikler" target="_blank" rel="noopener">isbank.com.tr şube bul ↗</a></div>
    <div class="sfs"><input id="sfq" type="search" placeholder="İl, ilçe, mahalle ara (ör. Bornova, İzmir)" autocomplete="off"><button type="button" id="sfloc" title="Konumumu kullan">📍</button></div>
    <div class="sfres" id="sfres"></div>
    <div class="sfp"><span id="sfpl">Konum seçilmedi</span><div class="sfr" id="sfr">${[1000, 3000, 5000, 10000].map((r) => `<button data-r="${r}">${r / 1000} km</button>`).join("")}</div></div>
    <div class="sft"><button type="button" data-m="l">📋 Mesafeli liste</button><button type="button" data-m="g">🗺️ Google Haritalar</button><label><input type="checkbox" id="sfatm"> Bankamatikler</label></div>
    <div id="sfbody"><div class="sfmsg">Konumuna izin ver ya da yukarıdan il/ilçe ara.</div></div>
  </div>`;
}
function sfBind() {
  if (!$("sfq")) return;
  const rr = () => { $("sfr").querySelectorAll("button").forEach((b) => b.classList.toggle("on", +b.dataset.r === SF.r)); document.querySelectorAll(".sft button").forEach((b) => b.classList.toggle("on", b.dataset.m === SF.mode)); $("sfatm").checked = SF.atm; };
  rr();
  $("sfr").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; SF.r = +b.dataset.r; sfSave(); rr(); sfLoad(); };
  document.querySelector(".sft").onclick = (e) => { const b = e.target.closest("button[data-m]"); if (!b) return; SF.mode = b.dataset.m; sfSave(); rr(); sfLoad(); };
  $("sfatm").onchange = () => { SF.atm = $("sfatm").checked; sfSave(); sfLoad(); };
  $("sfloc").onclick = () => {
    if (!navigator.geolocation) return;
    $("sfpl").textContent = "Konum alınıyor…";
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const lat = pos.coords.latitude, lon = pos.coords.longitude; let name = "Bulunduğun yer";
      try { const a = (await (await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&accept-language=tr&zoom=14`)).json()).address || {}; name = [a.suburb || a.neighbourhood || a.town || a.village || a.county, a.province || a.city || a.state].filter(Boolean).join(", ") || name; } catch (e) {}
      SF.place = { lat, lon, name: "📡 " + name, gps: true }; sfSave(); sfLoad();
    }, () => { $("sfpl").textContent = "Konum izni verilmedi — il/ilçe ara"; }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 120000 });
  };
  let qt;
  $("sfq").oninput = () => {
    clearTimeout(qt); const q = $("sfq").value.trim();
    if (q.length < 2) { $("sfres").classList.remove("show"); return; }
    qt = setTimeout(async () => {
      try {
        const j = await (await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&addressdetails=1&limit=6&countrycodes=tr&accept-language=tr`)).json();
        const nm = (x) => { const a = x.address || {}; const main = a.suburb || a.neighbourhood || a.quarter || a.town || a.village || a.city_district || a.county || a.city || x.name; const prov = a.province || a.city || a.state || ""; return prov && prov !== main ? `${main}, ${prov}` : main; };
        $("sfres").innerHTML = j.length ? j.map((x, i) => `<div data-i="${i}">${esc(nm(x))}<small>${esc(x.display_name)}</small></div>`).join("") : '<div>Sonuç yok</div>';
        $("sfres").classList.add("show");
        $("sfres").onclick = (e) => { const d = e.target.closest("[data-i]"); if (!d) return; const x = j[+d.dataset.i]; $("sfres").classList.remove("show"); $("sfq").value = ""; $("sfq").blur(); SF.place = { lat: +x.lat, lon: +x.lon, name: nm(x) }; sfSave(); sfLoad(); };
      } catch (e) {}
    }, 350);
  };
  if (SF.place) sfLoad(); else $("sfloc").click();
}
async function sfLoad() {
  if (!SF.place || !$("sfbody")) return;
  const { lat, lon } = SF.place, ll = `${(+lat).toFixed(5)},${(+lon).toFixed(5)}`, pn = sfPn();
  $("sfpl").innerHTML = `📍 <b>${esc(SF.place.name)}</b>`;
  // Bölge haberleri: ziyaret öncesi o yerde ne olmuş (Google Haberler; "Bornova, İzmir" → intitle:"Bornova" İzmir).
  // Yer adı başlıkta aranır; metinde aranınca site menüsünde ya da kaynak adında geçen ilçe başka yerin haberini getiriyordu (Bölgem'deki denemeler)
  const pp = pn && pn !== "Bulunduğun yer" ? pn.split(",").map((x) => x.trim()).filter(Boolean) : [], hq = pp.length ? `intitle:"${pp[0]}"${pp[1] ? " " + pp[1] : ""}` : "";
  const gq = "Türkiye İş Bankası" + (SF.atm ? " bankamatik" : "") + (pn && pn !== "Bulunduğun yer" ? " " + pn : "");
  const z = SF.r <= 1000 ? 15 : SF.r <= 3000 ? 13 : SF.r <= 5000 ? 12 : 11; // harita seçilen mesafeyi kapsasın
  const gUrl = `https://www.google.com/maps/search/${encodeURIComponent(gq)}/@${ll},${z}z`;
  const links = `<div class="sfl"><a href="${gUrl}" target="_blank" rel="noopener">🗺️ Google Haritalar'da aç</a><a href="https://www.isbank.com.tr/sube-ve-bankamatikler" target="_blank" rel="noopener">🏦 isbank.com.tr'de ara</a>${hq ? `<a href="https://news.google.com/search?q=${encodeURIComponent(hq + " when:7d")}&amp;hl=tr&amp;gl=TR&amp;ceid=TR:tr" target="_blank" rel="noopener">📰 ${esc(pn.split(",")[0])} haberleri</a>` : ""}</div>`;
  const gMap = `<div class="mapcard"><iframe title="İş Bankası şubeleri" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=${encodeURIComponent(gq)}&ll=${ll}&sll=${ll}&z=${z}&hl=tr&output=embed"></iframe></div>`;
  if (SF.mode === "g") { $("sfbody").innerHTML = gMap + links; return; }
  $("sfbody").innerHTML = '<div class="sfmsg"><span class="sfsp"></span> Şubeler aranıyor…</div>';
  const R = SF.r, re = "İş Bankası|Is Bankasi|İşbank|Isbank|İŞ BANKASI|Iş Bankası";
  const q = `[out:json][timeout:25];(nwr["amenity"="bank"]["name"~"${re}",i](around:${R},${lat},${lon});nwr["amenity"="bank"]["brand"~"${re}",i](around:${R},${lat},${lon});${SF.atm ? `nwr["amenity"="atm"]["operator"~"${re}",i](around:${R},${lat},${lon});nwr["amenity"="atm"]["brand"~"${re}",i](around:${R},${lat},${lon});nwr["amenity"="atm"]["name"~"${re}",i](around:${R},${lat},${lon});` : ""});out center tags;`;
  try {
    let j = null; try { j = await sfLocal(lat, lon, R, SF.atm); } catch (e) {}
    if (!j) j = await sfOverpass(q);
    const seen = new Set();
    let L = (j.elements || []).map((e) => { const t = e.tags || {}, la = e.lat ?? (e.center && e.center.lat), lo = e.lon ?? (e.center && e.center.lon); return { la, lo, atm: t.amenity === "atm", name: t.name || (t.amenity === "atm" ? "İş Bankası Bankamatik" : "İş Bankası"), br: t.branch || "", adr: [t["addr:street"], t["addr:housenumber"], t["addr:district"] || t["addr:suburb"]].filter(Boolean).join(" "), tel: t.phone || t["contact:phone"] || "", saat: t.opening_hours || "", d: sfDist(lat, lon, la, lo) }; })
      .filter((x) => x.la && !seen.has(x.la.toFixed(5) + x.lo.toFixed(5)) && seen.add(x.la.toFixed(5) + x.lo.toFixed(5))).sort((a, b) => a.d - b.d);
    const br = L.filter((x) => !x.atm);
    L.forEach((x) => { if (x.atm) return; let best = null; br.forEach((y) => { if (y === x) return; const dd = sfDist(x.la, x.lo, y.la, y.lo); if (!best || dd < best.d) best = { d: dd, n: y.br || y.name }; }); x.yakin = best; });
    { let no = 0; L.forEach((x) => { if (!x.atm) x.no = ++no; }); }
    if (!L.length) {
      $("sfbody").innerHTML = `<div class="sfmsg">${R / 1000} km içinde kayıtlı İş Bankası ${SF.atm ? "şubesi/bankamatiği" : "şubesi"} bulunamadı.${R < 10000 ? " Mesafeyi büyütmeyi dene." : ""}
        ${!SF.atm && SF.atmR ? `<br><button type="button" id="sfAtmGo" class="sfRetry">🏧 Bu alanda ${SF.atmR} bankamatik var · göster</button>` : ""}
        <br><small style="color:var(--muted)">Listedeki kayıtlar eksik olabilir. Bu çevredeki şubeler Google Haritalar'da 👇</small></div>${gMap}${links}`;
      const ab = $("sfAtmGo"); if (ab) ab.onclick = () => { SF.atm = true; $("sfatm").checked = true; sfSave(); sfLoad(); };
      return;
    }
    $("sfbody").innerHTML = (`<div class="sfcnt">${br.length} şube${SF.atm ? ` · ${L.length - br.length} bankamatik` : ""} · ${R / 1000} km içinde</div>`) + L.slice(0, SF.hepsi ? 30 : 3).map((x, i) => `<div class="sfi${x.atm ? " atm" : ""}">
        <div class="sfn"><i>${x.atm ? "🏧" : x.no}</i><div><b>${esc(x.br ? (/şube/i.test(x.br) ? x.br : x.br + " Şubesi") : x.name)}</b>${x.adr ? `<small>${esc(x.adr)}</small>` : ""}${x.saat ? `<small>🕘 ${esc(x.saat)}</small>` : ""}</div><em>${sfFmt(x.d)}</em></div>
        ${x.yakin && !/^(t[üu]rkiye\s+)?[iİI][şs]\s*bankas[ıi]$/i.test(x.yakin.n.trim()) ? `<div class="sfy">↔️ En yakın diğer şube: <b>${esc(x.yakin.n)}</b> · ${sfFmt(x.yakin.d)}</div>` : ""}
        <div class="sfa"><a href="https://www.google.com/maps/dir/?api=1&destination=${x.la},${x.lo}" target="_blank" rel="noopener">🧭 Yol tarifi</a><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((x.br || x.name) + " ")}${x.la},${x.lo}" target="_blank" rel="noopener">🗺️ Haritada</a>${x.tel ? `<a href="tel:${esc(x.tel.replace(/\s/g, ""))}">📞 Ara</a>` : ""}</div>
      </div>`).join("") + (L.length > 3 ? `<button type="button" class="sfmore" id="sfMore">${SF.hepsi ? "▲ Daha az göster" : `▼ ${Math.min(L.length, 30) - 3} şube daha göster`}</button>` : "") + links + `<p class="note" style="text-align:left">Liste OpenStreetMap kayıtlarından mesafeye göre sıralanır; eksik şube olabilir. Güncel çalışma saatleri için isbank.com.tr'ye bakın.</p>`;
    const mb = $("sfMore"); if (mb) mb.onclick = () => { SF.hepsi = !SF.hepsi; sfLoad(); if (!SF.hepsi) $("sfBox").scrollIntoView({ block: "start" }); };
  } catch (e) { $("sfbody").innerHTML = `<div class="sfmsg">Harita sunucuları şu an yoğun, liste gelmedi.<br><button type="button" id="sfRetry" class="sfRetry">🔄 Tekrar dene</button></div>${links}`; const b = $("sfRetry"); if (b) b.onclick = sfLoad; }
}
// İlk şubeler — kaynak: isbank.com.tr (müze sayfası), Wikipedia (Ankara müzesi)
const ILK = [
  { ad: "Ankara · Genel Müdürlük", g: "26", ay: "Ağu", y: 1924, c: "#e0a24f", a: "Kuruluş. 9 Eylül 1924'te İstasyon Caddesi'ndeki ilk binada törenle açıldı. 1929'da Ulus'ta Giulio Mongeri'nin tasarladığı binaya geçildi; bina bugün müze." },
  { ad: "İzmir Şubesi", g: "12", ay: "Tem", y: 1925, c: "#5aa9f0", a: "Ege'deki ilk şube; kuruluşun ilk yılında açıldı." },
  { ad: "İstanbul Şubesi (Yenicami)", g: "20", ay: "Şub", y: 1928, c: "#3fc283", a: "1892 yapımı eski Postane binasında açıldı. 1950'lerde Yenicami Şubesi oldu; 14 Kasım 2007'den beri İş Bankası Müzesi." },
];
function renderFinans() {
  const t = $("tfil");
  t.className = "tfil sekme"; t.hidden = false;
  t.innerHTML = [["veri", "📊", "Finansal veriler"], ["ozet", "📑", "Bilanço özeti"], ["takvim", "📅", "Finansal takvim"], ["sunum", "📄", "Yatırımcı sunumu"]].map(([k, ic, ad]) => altSekme("data-fs", k, ic, ad, null, finSec === k)).join("");
  t.onclick = (e) => { const b = e.target.closest("button[data-fs]"); if (!b) return; finSec = b.dataset.fs; renderFinans(); if (finSec === "sunum" && $("sunumBox")) bolumeKay($("sunumBox")); else icerigeKay(); };
  if (finSec === "takvim") return renderTakvim();
  if (finSec === "ozet") return renderOzet();
  $("upd").textContent = fin ? "Veri dönemi: " + pLabel(fin.periods[fin.periods.length - 1]) + " · banka 3 ayda bir açıklar" : "";
  $("list").innerHTML = yatHtml() + (subeler ? `<a class="maxlink" style="border-color:var(--line);color:var(--muted)" href="${esc(subeler.kaynakUrl)}" target="_blank" rel="noopener">Kaynak: ${esc(subeler.kaynak)} ↗</a>` + (subeler.ekKaynaklar || []).map((k) => `<a class="maxlink" style="border-color:var(--line);color:var(--muted);font-weight:400;font-size:13px" href="${esc(k.url)}" target="_blank" rel="noopener">${esc(k.ad)} ↗</a>`).join("") : "");
  bindYt();
}
// ===== Bilanço özeti: bankanın solo finansal raporundan seçilmiş kalemler (isbank/solo_ozet.json, scripts/solo_ozet.py) =====
// Raporun kendi düzeni: bilanço ve nazım kalemleri önceki yıl sonuyla, gelir tablosu önceki yılın aynı dönemiyle (yılbaşından kümülatif).
let OZET = null, ozetSel = "";
function ozDeg(bu, once, iyi) {
  if (bu == null || once == null) return { c: "n", t: "–" };
  if (once > 0 && bu >= 0) {
    const r = bu / once, p = (r - 1) * 100, c = bu === once || iyi === "notr" ? "n" : ((bu > once) === (iyi === "up") ? "g" : "b");
    if (r >= 10) return { c, t: Math.floor(r).toLocaleString("tr-TR") + " katı" };
    return { c, t: (p > 0 ? "+%" : p < 0 ? "−%" : "%") + Math.abs(p).toLocaleString("tr-TR", { maximumFractionDigits: 1 }) };
  }
  // eksi (zarar) içeren kalemlerde yüzde yanıltıcı olur ve söz yorum gibi okunur: değişim gösterilmez, rakamlar yan yana yeter
  return { c: "n", t: "–" };
}
function renderOzet() {
  $("upd").textContent = "";
  const D = (OZET && OZET.donemler) || [];
  if (!D.length) { $("list").innerHTML = `<div class="empty">Bilanço özeti yüklenemedi.</div>`; return; }
  const d = D.find((x) => x.p === ozetSel) || D[D.length - 1], B = d.bilanco, G = d.gelir;
  const sayi = (v) => v == null ? "–" : (v < 0 ? "−" : "") + Math.abs(v).toLocaleString("tr-TR");
  const bas = (ad, alt, k1, k2) => `<tr class="ysh"><th>${ad}${alt ? `<small>${alt}</small>` : ""}</th><th>${k2}</th><th>${k1}</th><th class="ydb">Değişim</th></tr>`;
  const sat = (ad, v, iyi, cls) => { const g = ozDeg(v[0], v[1], iyi);
    return `<tr${cls ? ` class="${cls}"` : ""}><td>${ad}</td><td class="old${v[1] < 0 ? " neg" : ""}">${sayi(v[1])}</td><td class="now${v[0] < 0 ? " neg" : ""}">${sayi(v[0])}<span class="ydk ${g.c}">${g.t}</span></td><td class="yd ${g.c}">${g.t}</td></tr>`; };
  const yil = d.p.endsWith("/12"), ay = pRange(d.p);
  const rows =
    bas("Bilanço", "milyon TL", kisaP(d.p), kisaP(d.oncekiYilSonu)) +
    sat("Toplam varlıklar", B.aktif, "up") +
    sat("Finansal varlıklar", B.finVarlik, "up", "yalt") +
    sat("Krediler", B.kredi, "up") +
    sat("TP krediler", B.krediTP, "up", "yalt") +
    sat("YP krediler", B.krediYP, "up", "yalt") +
    sat("Beklenen zarar karşılıkları (−)", B.bzk, "notr", "yeksi") +
    sat("Gayrinakdi krediler", B.gnakdi, "up") +
    sat("Akreditifler", B.akreditif, "up", "yalt") +
    sat("Mevduat", B.mevduat, "up", "yvurgu") +
    sat("Özkaynaklar", B.ozkaynak, "up") +
    bas("Gelir tablosu", "milyon TL · " + (yil ? "yıllık" : ay), kisaP(d.p), kisaP(d.oncekiDonem)) +
    sat("Faiz gelirleri", G.faizGelir, "up") +
    sat("Faiz giderleri (−)", G.faizGider, "notr", "yeksi") +
    sat("Net faiz geliri", G.nfg, "up") +
    sat("Net ücret ve komisyon geliri", G.komisyon, "up") +
    sat("Ticari kâr / zarar", G.ticari, "up") +
    sat("Sermaye piyasası işlemleri", G.spk, "up", "yalt") +
    sat("Türev işlemler", G.turev, "up", "yalt") +
    sat("Kambiyo işlemleri", G.kambiyo, "up", "yalt") +
    sat("Faaliyet brüt kârı", G.brut, "up") +
    sat("Net kâr", G.netkar, "up", "yvurgu");
  const secici = D.length > 1 ? donemCizgi(D.map((x) => ({ p: x.p, attr: "data-oz", val: x.p, on: x.p === d.p }))) : "";
  const [y, m] = d.p.split("/"), tarih = ({ "3": "31.03.", "6": "30.06.", "9": "30.09.", "12": "31.12." })[m] + y;
  $("list").innerHTML = `<div class="day" style="margin-top:6px">📑 Bilanço özeti · ${pLabel(d.p)} ${fBadge("solo")}</div>${secici}
    <div class="yt2kap"><table class="yt2"><caption>İŞBANK · ${pLabel(d.p)}</caption>${rows}</table></div>
    <div class="yt-note">Bankanın ${tarih} tarihli konsolide olmayan (solo) finansal raporundan, raporda yazdığı gibi. Bilanço kalemleri bir önceki yıl sonuyla, gelir tablosu bir önceki yılın aynı dönemiyle (yılbaşından itibaren) karşılaştırılır. Krediler raporun “Krediler” satırıdır; beklenen zarar karşılıkları ayrı satırda gösterilir. Eksi değer içeren kalemlerde yüzde değişim gösterilmez. Gider ve karşılık kalemleri renklendirilmez. Renk yalnızca artış/azalış yönünü gösterir, yorum değildir. Yatırım tavsiyesi değildir.${d.birim && d.birim !== "milyon TL" ? " Bu dönemin raporu bin TL verir; milyon TL'ye yuvarlandı." : ""} Kaynak: <a href="${esc(OZET.kaynak.url)}" target="_blank" rel="noopener" style="color:var(--accent)">${esc(OZET.kaynak.ad)} ↗</a></div>`;
  $("list").querySelectorAll("[data-oz]").forEach((b) => (b.onclick = () => { ozetSel = b.dataset.oz; renderOzet(); }));
}
const kisaP = (p) => { const [y, m] = p.split("/"); return AY_TR[m].slice(0, 3) + " " + y; };
// Harita: konum alınınca sayfanın içinde gömülü Google Haritalar açılır
function bindMap() {
  const btn = $("mapGo"); if (!btn) return;
  const show = (lat, lon) => {
    const q = encodeURIComponent(`Türkiye İş Bankası near ${lat.toFixed(5)},${lon.toFixed(5)}`);
    $("mapCard").innerHTML = `<iframe title="Yakındaki İş Bankası şubeleri" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=${q}&z=14&hl=tr&output=embed"></iframe>
      <div class="mapbar"><a href="https://www.google.com/maps/search/T%C3%BCrkiye+%C4%B0%C5%9F+Bankas%C4%B1/@${lat},${lon},15z" target="_blank" rel="noopener">🧭 Haritalar'da aç · yol tarifi ↗</a><a href="yakin.html#isbank">Diğer yerler ›</a></div>`;
  };
  const saved = () => { try { const p = (JSON.parse(localStorage.getItem("yakin_v1") || "{}") || {}).place; return p && p.lat ? p : null; } catch (e) { return null; } };
  btn.onclick = () => {
    btn.textContent = "📍 Konum alınıyor…";
    const fb = () => { const p = saved(); if (p) show(p.lat, p.lon); else { btn.textContent = "📍 Konum alınamadı — tekrar dene"; } };
    if (!navigator.geolocation) return fb();
    navigator.geolocation.getCurrentPosition((pos) => { try { localStorage.setItem("isbLoc", JSON.stringify([pos.coords.latitude, pos.coords.longitude])); } catch (e) {} show(pos.coords.latitude, pos.coords.longitude); }, fb, { enableHighAccuracy: true, timeout: 8000, maximumAge: 300000 });
  };
  try { const L = JSON.parse(localStorage.getItem("isbLoc") || "null"); if (L) show(L[0], L[1]); } catch (e) {}
}

const AY_TR = { "3": "Mart", "6": "Haziran", "9": "Eylül", "12": "Aralık" };
const pLabel = (p) => { const [y, m] = p.split("/"); return AY_TR[m] + " " + y; };
const pRange = (p) => { const m = +p.split("/")[1]; return m === 3 ? "ocak–mart" : m === 6 ? "ocak–haziran" : m === 9 ? "ocak–eylül" : "yıllık"; };
let ytSel = null;
function ytFmt(v, tur) {
  if (v == null) return "–";
  if (tur === "pct") return "%" + v.toLocaleString("tr-TR", { minimumFractionDigits: 1, maximumFractionDigits: 2 });
  if (tur === "adet") return v >= 1e6 ? (v / 1e6).toLocaleString("tr-TR", { maximumFractionDigits: 1 }) + " mn" : v.toLocaleString("tr-TR");
  return Math.round(v * 1000).toLocaleString("tr-TR"); // veri milyar TL (3 hane) → milyon TL tam rakam
}
function chgCell(bu, once, tur, iyi) {
  if (bu == null || once == null) return '<span class="chg n">–</span>';
  let txt;
  if (tur === "pct") { const d = bu - once; txt = (d >= 0 ? "▲ " : "▼ ") + `<span class="cv">${d >= 0 ? "+" : "−"}${Math.abs(d).toLocaleString("tr-TR", { maximumFractionDigits: 2 })}</span> puan`; }
  else { const p = (bu / once - 1) * 100; txt = (p >= 0 ? "▲ " : "▼ ") + `<span class="cv">${p >= 0 ? "+%" : "−%"}${Math.abs(p).toLocaleString("tr-TR", { maximumFractionDigits: 1 })}</span>`; } // işaret rakamdan ayrılmasın
  const cls = bu === once ? "n" : ((bu > once) === (iyi === "up") ? "g" : "b");
  return `<span class="chg ${cls}">${txt}</span>`;
}
function finRows(i) {
  const S = fin.s, P = fin.periods, j = i - 4;          // bir yıl önceki aynı çeyrek
  const q = (k, idx) => { // çeyreklik akım (kümülatiften)
    if (idx < 0 || S[k][idx] == null) return null;
    const m = +P[idx].split("/")[1];
    return m === 3 ? S[k][idx] : (S[k][idx - 1] == null ? null : S[k][idx] - S[k][idx - 1]);
  };
  const R = [
    ["Toplam aktif", S.aktif[i], S.aktif[j], "tl", "up"],
    ["Krediler", S.kredi[i], S.kredi[j], "tl", "up"],
    ["Mevduat", S.mevduat[i], S.mevduat[j], "tl", "up"],
    ["Özkaynak", S.ozkaynak[i], S.ozkaynak[j], "tl", "up"],
    [`Net kâr (${pRange(P[i])})`, S.netkar[i], S.netkar[j], "tl", "up"],
    ["Net kâr (çeyrek)", q("netkar", i), q("netkar", j), "tl", "up"],
    [`Net faiz geliri (${pRange(P[i])})`, S.nfg[i], S.nfg[j], "tl", "up"],
    [`Ücret ve komisyon (${pRange(P[i])})`, S.komisyon[i], S.komisyon[j], "tl", "up"],
    ["Özkaynak kârlılığı", S.roe[i], S.roe[j], "pct", "up"],
    ["Aktif kârlılığı", S.roa[i], S.roa[j], "pct", "up"],
    ["Sermaye yeterliliği", S.syr[i], S.syr[j], "pct", "up"],
    ["Takipteki krediler oranı", S.npl[i], S.npl[j], "pct", "down"],
    ["Şube", S.sube[i], S.sube[j], "adet", "up"],
    ["ATM", S.atm[i], S.atm[j], "adet", "up"],
    ["Çalışan", S.calisan[i], S.calisan[j], "adet", "up"],
    ["Kredi kartı", S.kart[i], S.kart[j], "adet", "up"],
  ];
  return R;
}
// Banka veri dosyası yeni çeyreği henüz içermiyorsa KAP'taki solo rapordan elle girilen dönem (isbank/solo_elle.json) sona eklenir;
// dosya o dönemi içerdiğinde bu ek kendiliğinden devre dışı kalır.
function soloElle(j) {
  (j && j.donemler || []).forEach((d) => {
    const P = fin.periods, last = P[P.length - 1], n = (p) => { const [y, m] = p.split("/"); return +y * 100 + +m; };
    if (P.includes(d.p) || n(d.p) <= n(last)) return;
    P.push(d.p);
    Object.keys(fin.s).forEach((k) => fin.s[k].push(d.s[k] ?? null));
    fin.elle = Object.assign({}, fin.elle, { [d.p]: d });
  });
}
const elleNot = (p) => fin.elle && fin.elle[p] ? ` ${pLabel(p)} rakamları <a href="${esc(fin.elle[p].url)}" target="_blank" rel="noopener" style="color:var(--accent)">bankanın solo raporundan</a> elle girildi${fin.elle[p].kart_kaynak ? `; kredi kartı sayısı <a href="${esc(fin.elle[p].kart_kaynak.url)}" target="_blank" rel="noopener" style="color:var(--accent)">yatırımcı sunumundan</a>` : ""}; veri dosyası güncellenince kendiliğinden yenilenir.` : "";
function ytTable(i) {
  const P = fin.periods, j = i - 4;
  const rows = finRows(i).map(([ad, bu, once, tur, iyi]) =>
    `<tr><td>${esc(ad)}</td><td class="now">${ytFmt(bu, tur)}</td><td class="old">${ytFmt(once, tur)}</td><td>${chgCell(bu, once, tur, iyi)}</td></tr>`).join("");
  return `<table class="yt"><thead><tr><th>Kalem<small style="display:block;font-weight:500">milyon TL</small></th><th>${pLabel(P[i])}</th><th>${j >= 0 ? pLabel(P[j]) : "–"}</th><th>Değişim</th></tr></thead><tbody>${rows}</tbody></table>
    <div class="yt-note">Bankanın kendi yayımladığı resmî veri. Tutarlar milyon TL. Renk yalnızca artış/azalış yönünü gösterir, yorum değildir. Yatırım tavsiyesi değildir. Kaynak: <a href="${esc(fin.url)}" target="_blank" rel="noopener" style="color:var(--accent)">İş Bankası finansal veri dosyası</a> · günde iki kez kontrol edilir.${elleNot(P[i])}</div>`;
}
// Konsolide (iştiraklerle birlikte) ana rakamlar: isbank/konsolide.json, elle girilir (KAP ya da bankanın konsolide raporu). Solo tablonun altında ayrı kutu;
// yan yana konmaz (dar ekranda sığmaz, iki ölçü karışır). Bilanço kalemleri bir önceki yıl sonuyla, kâr aynı dönemin bir yıl öncesiyle karşılaştırılır (raporun kendi sütunları).
// Dönem seçici: yıla göre gruplanmış zaman çizgisi (yıl etiketi + Ç1–Ç4 düğmeleri). items: [{p, attr, val, on}], en eski solda.
function donemCizgi(items, id) {
  const yil = {}; items.forEach((it) => { const [y, m] = it.p.split("/"); (yil[y] = yil[y] || []).push(Object.assign({ q: "Ç" + Math.round(+m / 3), ay: AY_TR[m].slice(0, 3) }, it)); });
  return `<div class="yt-tl"${id ? ` id="${id}"` : ""}>${Object.keys(yil).sort().map((y) => `<div class="yt-yil"><b>${y}</b>${yil[y].sort((a, b) => +a.p.split("/")[1] - +b.p.split("/")[1]).map((it) => `<button type="button" ${it.attr}="${esc(String(it.val))}" class="${it.on ? "on" : ""}"><small>${it.q}</small>${it.ay}</button>`).join("")}</div>`).join("")}</div>`;
}
const fBadge = (tur) => tur === "solo" ? `<span class="fbadge solo">Solo · yalnızca banka</span>` : `<span class="fbadge kons">Konsolide · iştiraklerle birlikte</span>`;
let KONS = null, konsSel = "";
function konsolideHtml() {
  if (!KONS || !KONS.donemler || !KONS.donemler.length) return "";
  const D = KONS.donemler.filter((x) => x.aktif != null), k = D.find((x) => x.p === konsSel) || D[D.length - 1];
  const [ky, km] = k.p.split("/"), yo = D.find((x) => x.p === (+ky - 1) + "/" + km); // bir yıl önceki aynı dönem
  const o = yo || k.onceki || {}, ok = yo && yo.netkar != null ? yo : (k.oncekiKar || {});
  const ay = (p) => { const [y, m] = p.split("/"); return ({ "3": "Ocak–Mart", "6": "Ocak–Haziran", "9": "Ocak–Eylül", "12": "Ocak–Aralık" })[m] + " " + y; };
  const satir = (ad, bu, once, iyi) => `<tr><td>${esc(ad)}</td><td class="now">${ytFmt(bu)}</td><td class="old">${ytFmt(once)}</td><td>${once == null ? "–" : chgCell(bu, once, "", iyi)}</td></tr>`;
  const rows = satir("Toplam aktif", k.aktif, o.aktif, "up") + satir("Krediler", k.kredi, o.kredi, "up") + satir("Mevduat", k.mevduat, o.mevduat, "up") + satir("Özkaynak", k.ozkaynak, o.ozkaynak, "up")
    + (k.netkar != null ? satir(`Net kâr (${ay(k.p).split(" ")[0].toLowerCase()})`, k.netkar, ok.netkar, "up") + satir("· ana ortaklık payı", k.grup, ok.grup, "up") : "");
  const gecmis = D.length > 1 ? donemCizgi(D.map((x) => ({ p: x.p, attr: "data-kons", val: x.p, on: x.p === k.p }))) : "";
  const karsi = yo ? pLabel(yo.p) : `${o.p ? pLabel(o.p) : "–"}${ok.p ? `<small style="display:block;font-weight:400">kâr: ${pLabel(ok.p)}</small>` : ""}`;
  const notKarsi = yo ? "Bir yıl önceki aynı dönemle karşılaştırılır." : `${pLabel(k.p)} için bir yıl öncesinin konsolide rakamı elimizde yok; bilanço yıl sonuyla, kâr bir yıl önceki aynı dönemle karşılaştırılır.`;
  return `<div class="day" style="margin-top:22px">🏦 Bir yıl önceyle karşılaştırma ${fBadge("kons")}</div>
    ${gecmis}<table class="yt kons"><thead><tr><th>Kalem<small style="display:block;font-weight:500">milyon TL</small></th><th>${pLabel(k.p)}</th><th>${karsi}</th><th>Değişim</th></tr></thead><tbody>${rows}</tbody></table>
    <div class="yt-note">Konsolide tabloda Anadolu Sigorta, Anadolu Hayat gibi iştirakler de yer alır; bu yüzden rakamlar yukarıdaki solo tablodan büyüktür. ${notKarsi} Elle girilir, yorum değildir. Kaynak: <a href="${esc(k.url)}" target="_blank" rel="noopener">${esc(k.kaynak)} ↗</a></div>`;
}
function bindKons() {
  document.querySelectorAll("[data-kons]").forEach((b) => (b.onclick = () => { konsSel = b.dataset.kons; renderFinans(); }));
}
function bindYt() {
  bindKons(); bindCharts();
  const c = document.getElementById("ytChips");
  if (!c) return;
  c.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; ytSel = +b.dataset.i; c.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); document.getElementById("ytTable").innerHTML = ytTable(ytSel); };
}
function yatHtml() {
  const y = yat;
  let h = "";
  if (fin) {
    const P = fin.periods, last = P.length - 1, S = fin.s, j = last - 4;
    const ly = P[last].split("/")[0];
    // Dönem düğmeleri: son yılın çeyrekleri (yeniden eskiye) + bir önceki yıl sonu
    const opts = P.map((p, i) => ({ p, i })).filter((o) => o.p.startsWith(ly) || o.p === (+ly - 1) + "/12").reverse();
    if (ytSel == null) ytSel = last;
    const gore = j >= 0 ? pLabel(P[j]) + "'e göre" : "", donemAd = (p) => pRange(p).split("–").map((a) => a.replace(/^./, (c) => c.toUpperCase())).join("–").replace("Yıllık", "Yıl") + " " + p.split("/")[0]; // "Ocak–Eylül 2026"
    const card = (ad, k, tur, iyi, alt) => `<div class="stat"><span>${ad}</span><b style="font-size:21px">${ytFmt(S[k][last], tur)}</b><small>${alt || ""} ${chgCell(S[k][last], S[k][j], tur, iyi)}</small></div>`;
    h += `<div class="day" style="margin-top:22px">📊 Finansal veriler · ${pLabel(P[last])} · ${fBadge("solo")}<small style="display:block;font-weight:500;font-size:11.5px;color:#9a9a9a;margin-top:2px">Tutarlar milyon TL. Yalnızca bankanın kendi rakamları; kaynak bankanın finansal veri dosyası${fin.elle && fin.elle[P[last]] ? ` (${pLabel(P[last])}: bankanın solo raporu)` : ""}. KAP'taki konsolide raporda (iştiraklerle birlikte) rakamlar daha büyüktür.</small></div>
      <div class="stats">
        ${card("Toplam aktif", "aktif", "tl", "up", gore)}
        ${card("Krediler", "kredi", "tl", "up", gore)}
        ${card("Mevduat", "mevduat", "tl", "up", gore)}
        ${card("Özkaynak", "ozkaynak", "tl", "up", gore)}
        ${card("Net kâr · " + donemAd(P[last]).replace(/ \d{4}$/, ""), "netkar", "tl", "up", j >= 0 ? donemAd(P[j]) + "'e göre" : "")}
        ${card("Özkaynak kârlılığı", "roe", "pct", "up", gore)}
        ${card("Sermaye yeterliliği", "syr", "pct", "up", gore)}
        ${card("Takipteki krediler", "npl", "pct", "down", gore)}
      </div>
      ${chartsHtml()}
      <div class="day" style="margin-top:18px">📈 Bir yıl önceyle karşılaştırma ${fBadge("solo")}</div>
      ${donemCizgi(opts.map((o) => ({ p: o.p, attr: "data-i", val: o.i, on: o.i === ytSel })), "ytChips")}
      <div id="ytTable">${ytTable(ytSel)}</div>
      ${konsolideHtml()}`;
  }
  if (y) {
    h += `<div class="day" id="sunumBox" style="margin-top:22px">📄 Yatırımcı sunumu</div><div class="facts" style="margin-top:6px"><ul>${y.paylar.map((n) => `<li>${esc(n)}</li>`).join("")}</ul></div>
      <a class="maxlink" href="${esc(y.pdf)}" target="_blank" rel="noopener">📄 Yatırımcı sunumunu aç (PDF) ↗</a>
      <a class="maxlink" style="border-color:var(--line);color:var(--muted)" href="${esc(y.ir)}" target="_blank" rel="noopener">Yatırımcı ilişkileri sayfası ↗</a>
      <div class="yt-note">Yatırım tavsiyesi değildir; veriler bankanın kamuya açık yatırımcı sunumundan.</div>`;
  }
  return h;
}
// ===== İşCep: "Bunu da mı yapıyormuş?" ipuçları — kaynak: isbank.com.tr (İşCep, Bankamatik, Maxi, Hayatım sayfaları) =====
// İpuçları isbank/iscep_ipucu.json'da (haftada bir isbank.com.tr ile kontrol edilir)
let IPJ = null, IPK = [], IPUCU = [];
async function ipYukle() {
  if (IPJ) return;
  try { IPJ = await Ortak.json("isbank/iscep_ipucu.json"); IPK = IPJ.kategoriler.map((x) => [x.k, x.ic, x.k === "ayar" ? "Ayarlar" /* düğmede "Profil ve Ayarlar" üç satıra bölünüyordu */ : x.ad]); IPUCU = IPJ.ipuclari; } catch (e) { IPJ = { ipuclari: [] }; }
}
let ipHepsi = false; // İşCep "Hepsi": önce öne çıkan 10 ipucu, istenirse tamamı
let ipSec = location.hash === "#iscep-maxi" ? "maxi" : null /* 27 Kasım 2026: ana sayfadaki "Maxi 8 yaşında" satırından gelince Maxi ipuçları açılır */, ipGun = null, ipGecmis = [], ipTorba = null; // ipTorba: bu turda henüz çıkmamış ipuçları (hepsi bitmeden tekrar yok)
const IPC = { ayar: "#3f8cff", para: "#3fc283", maxi: "#b48cf0", kolay: "#f0c64a", arac: "#ef5a5a", ev: "#ef8a4c", aile: "#ff4fa3", seyahat: "#5aa9f0", yatirim: "#a8c94a" };
// İşCep başlıkları: Maximum'daki gibi menünün hemen altında, yapışkan alanda
function ipTiles() {
  const t = $("tfil"); if (!IPK.length) { t.hidden = true; return; }
  const tile = (k, ic, ad, c, n) => `<button type="button" data-ipk="${k}" class="mt${(ipSec || "") === k ? " on" : ""}${ad.length > 12 ? " uzun" : ""}" style="--c:${c};grid-column:span 12"><i>${ic}</i><span>${esc(ad)}</span>${n != null ? `<em>${n}</em>` : ""}</button>`;
  t.innerHTML = tile("", "🌟", "Hepsi", "#e0a24f", IPUCU.length) + IPK.map(([k, ic, ad]) => tile(k, ic, ad, IPC[k] || "#9aa0a6", IPUCU.filter((x) => x.k === k).length)).join("");
  t.className = "tfil mtiles ipm"; t.hidden = false;
  t.onclick = (e) => { const b = e.target.closest("button[data-ipk]"); if (!b) return; ipSec = b.dataset.ipk || null; ipHepsi = false; renderIscep(); icerigeKay(); };
}
function iscepIpHtml() {
  const day = Math.floor(Date.now() / 864e5);
  if (!IPUCU.length) return '<div class="sfmsg">İpuçları yükleniyor…</div>';
  // Yeni eklenen ipucu (yeni: tarih, 14 gün) önce "Günün ipucu" olur ve YENİ etiketi taşır
  const taze = (x) => x.yeni && Date.now() - new Date(x.yeni + "T00:00:00") < 14 * 864e5;
  if (ipGun == null) { const yi = IPUCU.findIndex(taze); ipGun = yi >= 0 ? yi : day % IPUCU.length; }
  const g = IPUCU[ipGun];
  const kart = (x, i) => `<div class="ipk" id="ip${i}"><div class="iph"><i>${x.ic}</i><b>${esc(x.t)}${taze(x) ? '<span class="newtag">YENİ</span>' : ""}</b></div><p>${esc(x.d)}</p><div class="ipn">📍 ${esc(x.n)}</div><div class="ipl"><a href="${x.u}" target="_blank" rel="noopener">${x.src === "uygulama" ? "İşCep uygulamasında · ayrıntı" : (x.u.includes("maximum.com.tr") ? "maximum.com.tr" : "isbank.com.tr") + "'de ayrıntı"} ↗</a>${x.git ? `<button type="button" class="ipgo" data-camp="${esc(x.git)}">${esc(x.gitAd || x.git)} ›</button>` : ""}</div></div>`;
  const L0 = IPUCU.map((x, i) => [x, i]).filter(([x]) => !ipSec || x.k === ipSec);
  // Kısa liste: yeni eklenenler önce, sonra her kategoriden sırayla birer ipucu (günün ipucu hariç), en çok 10
  const kisa = !ipSec && !ipHepsi && L0.length > 12;
  let L = L0;
  if (kisa) {
    const havuz = L0.filter(([, i]) => i !== ipGun), sec = havuz.filter(([x]) => taze(x)).slice(0, 10), gruplar = {};
    havuz.forEach((e) => { if (!sec.includes(e)) (gruplar[e[0].k] = gruplar[e[0].k] || []).push(e); });
    for (let tur = 0; sec.length < 10 && Object.values(gruplar).some((g) => g.length > tur); tur++)
      for (const [k] of IPK) { const g = gruplar[k]; if (g && g[tur] && sec.length < 10) sec.push(g[tur]); }
    L = sec.sort((a, b) => a[1] - b[1]);
  }
  const tamami = kisa ? `<div class="ipgr">⭐ Öne çıkan ${L.length} ipucu</div>` : "";
  const dahaFazla = kisa ? `<button type="button" class="more" id="ipHepsi" style="display:block;width:100%;margin:6px 0 14px">📋 Tüm ipuçlarını göster (${L0.length})</button>` : "";
  const bas = ipSec ? `<div class="ipsec"><b>${(IPK.find((c) => c[0] === ipSec) || [])[1] || ""} ${esc((IPK.find((c) => c[0] === ipSec) || [])[2] || "")}</b><span>${L.length} ipucu</span><button type="button" data-ipk="">🌟 Hepsine dön</button></div>` : "";
  return (ipSec ? `<div class="iphero mini"><small>💡 BİLİYOR MUYDUNUZ?</small><b>İşCep'in az bilinen süper güçleri 🚀</b></div>` : `<div class="iphero"><small>💡 BİLİYOR MUYDUNUZ?</small><b>İşCep'in az bilinen süper güçleri 🚀</b><span>800'den fazla işlemin içinden en çok şaşırtanlar. Her gün biri öne çıkar.</span></div>`) + `
    ${ipSec ? "" /* başlık seçilince günün ipucu gizlenir; yoksa üstte hep aynı kart kalıp seçim değişmemiş gibi görünüyordu */ : `    <div class="ipgun"><div class="iph"><i>${g.ic}</i><div><em>${ipTorba ? `İpucu · ${IPUCU.length - ipTorba.length}/${IPUCU.length}` : "Günün ipucu"}</em><b>${esc(g.t)}${taze(g) ? '<span class="newtag">YENİ</span>' : ""}</b></div></div><p>${esc(g.d)}</p><div class="ipn">📍 ${esc(g.n)}</div>
      <div class="ipl"><a href="${esc(g.u)}" target="_blank" rel="noopener">Ayrıntı ↗</a>${ipGecmis.length ? `<button type="button" id="ipGeri">◀ Önceki</button>` : ""}<button type="button" id="ipZar">${ipTorba && !ipTorba.length ? "🔁 Hepsini gördün · baştan" : "🎲 Bir tane daha"}</button></div></div>` + bas + ``}
    ${tamami}${L.map(([x, i], n) => { const p = n ? L[n - 1][0] : null; let h = "";
      if (x.k === "ayar" && (!p || p.k !== "ayar")) h += `<div class="ipay"><b>⚙️ Bir kez ayarla, hep kullan</b><span>Bunlar İşCep'te <b>bir kez</b> açılır, sonra her gün kendiliğinden çalışır. Çoğu <b>Profil ve Ayarlar</b> menüsünde, kartla ilgili olanlar <b>Kartlar</b> menüsünde.</span></div>`;
      if (x.g && (!p || p.g !== x.g)) h += `<div class="ipgr">${esc(x.g)}</div>`;
      return h + kart(x, i); }).join("")}
    ${dahaFazla}<p class="ipkon">🔄 İpuçları haftada bir isbank.com.tr ile karşılaştırılıp güncellenir${IPJ && IPJ.kontrol ? " · son kontrol: " + new Date(IPJ.kontrol + "T12:00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long" }) : ""}. Uygulamada farklı görürsen İşCep'teki adı geçerlidir.</p>`;
}
function bindIscep() {
  const ay = $("list").querySelector(".ipgun .ipl a"); if (ay) ay.addEventListener("click", () => window.Rapor && Rapor.bolum("ipucu-ayrinti"));
  $("list").querySelectorAll(".iscR a").forEach((a) => a.addEventListener("click", () => window.Rapor && Rapor.bolum(a.dataset.r || "iscep-resmi")));
  const z = $("ipZar"); if (z) z.onclick = () => {
    window.Rapor && Rapor.bolum("ipucu-bir-tane-daha");
    // Torba usulü: karıştırılmış sırayla gelir, hepsi görülmeden hiçbiri tekrar çıkmaz
    if (!ipTorba || !ipTorba.length) { ipTorba = IPUCU.map((_, i) => i).filter((i) => i !== ipGun); for (let i = ipTorba.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ipTorba[i], ipTorba[j]] = [ipTorba[j], ipTorba[i]]; } }
    ipGecmis.push(ipGun); if (ipGecmis.length > 100) ipGecmis.shift(); ipGun = ipTorba.pop(); renderIscep();
  };
  const hp = $("ipHepsi"); if (hp) hp.onclick = () => { ipHepsi = true; renderIscep(); };
  const gr = $("ipGeri"); if (gr) gr.onclick = () => { if (ipGecmis.length) { ipGun = ipGecmis.pop(); renderIscep(); } };
  $("list").querySelectorAll("[data-ipk]").forEach((b) => (b.onclick = () => { ipSec = b.dataset.ipk || null; ipHepsi = false; renderIscep(); icerigeKay(); }));
  ipTiles();
  $("list").querySelectorAll("[data-camp]").forEach((b) => (b.onclick = () => { cat = b.dataset.camp === "📲 Kartsız öde" ? "Kartsiz" : "Maximum"; campTur = b.dataset.camp; try { localStorage.setItem("isbankCat", cat); } catch (e) {} renderChips(); renderList(); window.scrollTo({ top: 0 }); }));
}
function renderIscep() {
  if (!IPJ) { ipYukle().then(() => { if (cat === "İşCep") renderIscep(); }); }
  const d = iscep;
  $("upd").textContent = (kontrol ? "Son kontrol: " + fmtT(kontrol) + " · " : "") + "Kaynak: isbank.com.tr";
  const fmt = (t) => new Date(t + "T12:00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
  // 2 Kasım 2026: art arda 4. ödül (Global Finance 2026, Singapur töreni); kaynak bankanın kendi duyurusu
  const odul = `<div class="odul" id="odul">
      <div class="odTop"><span class="odKupa">🏆</span><div><small>GLOBAL FINANCE 2026 · BANKA DUYURUSUNA GÖRE</small><b>Dünyanın En İyi Bireysel Mobil Bankacılık Uygulaması</b>${new Date() < new Date("2026-11-17") ? '<span class="newtag">YENİ</span>' : ""}</div></div>
      <div class="odYil od4"><span><i>🥇</i><b>2023</b>Birinci</span><span><i>🥇</i><b>2024</b>Birinci</span><span><i>🥇</i><b>2025</b>Birinci</span><span class="son"><i>🥇</i><b>2026</b>4 yıl üst üste</span></div>
      <div class="odNot">2026'da ayrıca Batı Avrupa ve Türkiye düzeyinde de en iyi mobil bankacılık uygulaması seçildi; banka toplam 22 ödül aldı.</div>
      <div class="odAlt"><span>📲 <b>2007</b>'den beri</span><span>👥 <b>~16 milyon</b> İşCep müşterisi (Haz. 2026)</span><span>⚙️ <b>800+</b> işlem</span></div>
      <a href="https://www.isbank.com.tr/bankamizi-taniyin/iscepe-artarda-4kez-dunyanin-en-iyi-bireysel-mobil-bankacilik-uygulamasi-odulu" target="_blank" rel="noopener">Ödül haberi, 2 Kasım 2026 ↗</a> · <a href="https://www.isbank.com.tr/bankamizi-taniyin/iscep-ucuncu-kez-dunyanin-en-iyi-mobil-bankacilik-uygulamasi-secildi" target="_blank" rel="noopener">2025 haberi ↗</a> · <a href="https://www.isbank.com.tr/contentmanagement/IsbankInvestorDocuments/pdf/YatirimciSunumu.pdf" target="_blank" rel="noopener">Müşteri sayısı: yatırımcı sunumu ↗</a>
    </div>`;
  let html = (ipSec ? "" : odul) + iscepIpHtml(); // ödül kartı en üstte
  if (d && d.surumler && d.surumler.length) {
    const yeni = d.surumler.some((v) => isNew("v:" + v.surum));
    html += `<details class="surn"><summary>🛠️ Sürüm notları <span>· ${esc(d.surumler[0].surum)} · ${fmt(d.surumler[0].tarih)}</span>${yeni ? '<span class="newtag">YENİ</span>' : ""}</summary>`;
    d.surumler.forEach((v, i) => {
      html += `<div class="ver ${i === 0 ? "new" : ""}">
        <div class="top"><span class="vn">Sürüm ${esc(v.surum)}${isNew("v:" + v.surum) ? '<span class="newtag">YENİ</span>' : ""}${i === 0 ? '<span class="badge">GÜNCEL</span>' : ""}</span><span class="vd">${fmt(v.tarih)}</span></div>${v.magazalar ? `<div class="vm">📲 ${v.magazalar.map(esc).join(" · ")}</div>` : ""}
        <ul>${v.yenilikler.map((y) => `<li>${esc(y)}</li>`).join("")}</ul>
      </div>`;
    });
    html += `<div class="surL"><a class="maxlink" href="${esc(d.kaynakUrl)}" target="_blank" rel="noopener">App Store ↗</a>${d.playUrl ? `<a class="maxlink" href="${esc(d.playUrl)}" target="_blank" rel="noopener">Google Play ↗</a>` : ""}</div>`;
    html += `<p class="surK">Yeni sürümler her gün App Store'dan kendiliğinden eklenir.${d.play && d.play.guncelleme ? ` Google Play sürüm numarası göstermiyor; orada son güncelleme ${fmt(d.play.guncelleme)}.` : ""}</p></details>`;
  }
  // Resmî İşCep sayfası ve alt sayfaları (8 Kasım 2026, isbank.com.tr/iscep'teki bölümlerden; açıklamalar sayfadaki ifadelerle)
  const ISCL = [["⏱️", "İşlem limit ve saatleri", "islem-limit-ve-saatleri"], ["💸", "Ödemeler ve para transferi", "odemeler-ve-para-transferi"], ["🤖", "Maxi", "maxi"], ["🏡", "İşCep'le Hayatım", "isceple-hayatim"],
    ["🛡️", "Güvenlik", "guvenlik"], ["♿", "Engelsiz bankacılık", "engelsiz-bankacilik"], ["🏢", "İşCep Ticari", "is-ticari/iscep-ticari"], ["🙋", "Müşteri olmak", "musteri-olmak-istiyorum"]];
  html += `<div class="iscR"><a class="maxlink" href="https://www.isbank.com.tr/iscep" target="_blank" rel="noopener">🔗 İşCep'in resmî sayfası ↗<small>İndirme, şifre alma, şubeye gitmeden müşteri olma, Maxi, güvenlik ve tüm işlemler · isbank.com.tr</small></a>
    <div class="iscL">${ISCL.map(([i, ad, u]) => `<a href="https://www.isbank.com.tr/${u}" target="_blank" rel="noopener" data-r="iscep-${u.split("/").pop()}"><i aria-hidden="true">${i}</i>${esc(ad)}</a>`).join("")}</div></div>`;
  $("list").innerHTML = html;
  if (odulGit && !ipSec && !window.__odulKaydi) {
    window.__odulKaydi = 1;
    // Açılış perdesi varsa kapanmasını bekle, sonra ödül kartına kaydır
    let n = 0; const kay = () => { const o = $("odul"); if (document.documentElement.style.overflow === "hidden" && n++ < 240) return setTimeout(kay, 250); if (!o) return; altGuncelle();
      // Önce kartı ekranın üstüne getir; kaydırınca üstteki kutu küçülüp sabitleniyor, o yüzden yerleşince sabit kutuların altına ince ayar
      const sabitAlt = () => Array.from(document.querySelectorAll("#imini, .altkutu.dar, .cyap")).filter((el) => /fixed|sticky/.test(getComputedStyle(el).position) && !el.hidden).reduce((m, el) => Math.max(m, el.getBoundingClientRect().bottom), 0);
      window.scrollTo({ top: Math.max(0, o.getBoundingClientRect().top + window.scrollY - 8), behavior: "smooth" });
      let say = 0; const ayar = () => { altGuncelle(); const d = o.getBoundingClientRect().top - sabitAlt() - 8; if (Math.abs(d) > 4) window.scrollBy({ top: d, behavior: "smooth" }); if (++say < 3) setTimeout(ayar, 500); };
      setTimeout(ayar, 700); };
    setTimeout(kay, 400);
  }
  bindIscep();
}

const fmtT = (t) => new Date(t).toLocaleString("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
function renderSum() {
  const d = subeler;
  if (!d) { $("sum").innerHTML = ""; return; }
  const f = (n) => Number(n).toLocaleString("tr-TR");
  $("sum").innerHTML = `<div class="sum">
    <div class="big">Toplam müşteri<b>${esc(d.musteri)}</b></div>
    <div class="grid">
      <div><b>${f(d.yurtici + d.yurtdisi)}</b><span>Şube</span></div>
      <div><b>${f(d.atm)}</b><span>ATM</span></div>
      <div><b>${f(d.calisan)}</b><span>Çalışan</span></div>
      <div><b>${esc(String(d.iscep).replace(" milyon", " mn"))}</b><span>İşCep</span></div>
    </div>
    <div class="foot">${esc(d.donem)} · ${f(d.ulke)} ülkede yurt dışı şube<a href="#" id="toSube">Şube ve kasa ›</a></div>
  </div>`;
  $("toSube").onclick = (e) => { e.preventDefault(); cat = "Şubeler"; try { localStorage.setItem("isbankCat", cat); } catch (er) {} renderChips(); renderList(); icerigeKay(); };
}
function agoTxt(iso) {
  const m = Math.max(0, Math.round((Date.now() - new Date(iso)) / 60000));
  if (m < 60) return m + " dk önce";
  const h = Math.floor(m / 60);
  if (h < 24) return h + " sa önce";
  return new Date(iso).toLocaleDateString("tr-TR", { day: "numeric", month: "short" });
}
function renderLive() {
  if (liveUpd) $("upd").textContent = "Her saat otomatik · son: " + new Date(liveUpd).toLocaleString("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
  if (!live.length) { $("list").innerHTML = '<div class="empty">Son 36 saatte İş Bankası haberi yok.</div>'; return; }
  $("list").innerHTML = `<p class="note" style="margin:0 0 8px">ℹ️ Hisse ve piyasa haberleri yalnızca bilgi içindir, yatırım tavsiyesi değildir.</p>` + gundemOzet() + live.map((x) => `<a class="live" href="${esc(x.u)}" target="_blank" rel="noopener"><b>${isNew("g:" + (x.u || x.t)) ? '<span class="newtag" style="margin:0 6px 0 0">YENİ</span>' : ""}${esc(x.t)}</b><span><i>${esc(x.s)}</i>${x.d ? " · " + agoTxt(x.d) : ""}</span></a>`).join("")
    + `<p class="note" style="margin-top:8px">Bu liste haber sitelerinden ve Google Haberler'den her saat otomatik toplanır; habere dokununca yayıncının sitesinde açılır.</p>`;
  gundemBagla();
}

// ===== Gündem özeti: son 3 günün haberleri konulara ayrılır, yeni ürünler ve yaklaşan tarihler tek kartta (Tümü ve Güncel'in en üstünde) =====
// Konular başlıktaki sözcüklerden kurala göre bulunur (yapay zekâ ya da yorum yok); bir haber ilk uyan konuya girer.
// Üst düzey atama ve görev değişiklikleri (KAP ve haberler); hem özet konusu hem "👔 Atamalar" sekmesi bunu kullanır
const ATAMA = /(^|[^a-zçğıöşü])atan(dı|mış|ması|acak|an|ır)|atama|görevlerinde değişiklik|görev değişikliği|görevine getiril|göreve (başla|getiril)|görevinden ayrıl|istifa|yeni genel müdür|genel müdür yardımcılığına|genel müdürlüğüne|kuruluna seçil|başkanlığına seçil|üst düzey (atama|değişiklik)|üst yönetimde değişi/;
const GZ_KONU = [
  ["atama", "👔", "Üst düzey atamalar", ATAMA, "👔 Atamalar"],
  ["emekli", "👵", "Emekli promosyonu", /emekli(?!lik)/],
  ["kamp", "🎁", "Kampanya ve fırsatlar", /maxipuan|maximil|kampanya|fırsat|indirim|taksit|\bpuan\b|hediye|çekiliş/, "Maximum"],
  ["dijital", "📲", "İşCep ve dijital", /işcep|iscep|mobil|dijital|uygulama|yapay zek|ajan|visa direct/, "Dijital"],
  ["kredi", "💰", "Kredi, faiz ve mevduat", /kredi|faiz|konut|taşıt|mevduat|vadeli|altın hesab/],
  ["kart", "💳", "Kartlar", /maximum|maximiles|kart\b|kartı|kartla/],
  ["finans", "📈", "Hisse ve finansallar", /[iı]sctr|hisse|borsa|bist ?\d|bilanço|finansal|net kâr|net kar|temettü|çeyrek|kap açıklama|halka arz|tahvil|sermaye/, "Finans"],
  ["odul", "🏆", "Ödüller", /^(?!.*\d ?tl\b)(?=.*(?:ödül|birinci seçil|en iyi))/], // "750 TL ödül" gibi kampanya ödülleri Ödüller konusuna girmez (9 Kasım 2026)
  ["iklim", "🌱", "Sürdürülebilirlik", /iklim|cop\d|sürdürülebilir|yeşil|çevre|karbon|enerji(?!sa|\s*(?:\(|a\.? ?ş|holding|hisse))/],
  ["girisim", "🤝", "KOBİ, girişim ve üretici", /kobi|girişim|kadın|çiftçi|tarım|üretici|ihracat|esnaf/],
  ["kultur", "🎭", "Kültür, sanat ve spor", /maraton|sergi|müze|konser|festival|sponsor|sanat|tiyatro|kültür|spor|koşu/],
  ["egitim", "📚", "Eğitim ve toplum", /eğitim|okul|çocuk|burs|bilim fabrika|öğrenci|gençlik|bağış/],
];
const GZ_AY = ["ocak", "şubat", "mart", "nisan", "mayıs", "haziran", "temmuz", "ağustos", "eylül", "ekim", "kasım", "aralık"];
const trKucuk = (t) => String(t || "").replace(/İ/g, "i").replace(/I/g, "ı").toLowerCase();
// Tamamı büyük harfle yazılmış başlıklar cümle düzenine çevrilir (kısaltmalar korunur)
const gzBas = (t) => { const h = String(t || "").replace(/[^A-Za-zÇĞİÖŞÜçğıöşü]/g, ""), b = h.replace(/[^A-ZÇĞİÖŞÜ]/g, "").length;
  if (h.length < 12 || b / h.length < .6) return t;
  const k = trKucuk(t).replace(/(?<!\p{L})(iş bankası|işcep|türkiye|istanbul|ssk|bağ-kur|tl)(?!\p{L})/gu, (w) => ({ "iş bankası": "İş Bankası", işcep: "İşCep", türkiye: "Türkiye", istanbul: "İstanbul", ssk: "SSK", "bağ-kur": "Bağ-Kur", tl: "TL" }[w] || w));
  return k.replace(/(^|[.!?]\s+)(\S)/g, (m, a, c) => a + c.toLocaleUpperCase("tr-TR")); };
const GZ_GIT = { "Dijital": "💡 Dijital haberler", "👔 Atamalar": "👔 Üst düzey atamalar" };
// "👔 Atamalar" sekmesi: seçilmiş haberlerden (KAP dâhil) ve saatlik haber akışından atama haberleri, yeniden eskiye
function atamaListe() {
  const A = all.filter((h) => ATAMA.test(trKucuk(h.baslik + " " + (h.ozet || ""))));
  const gor = new Set(A.map((h) => h.url));
  const L = live.filter((x) => x.t && x.u && ATAMA.test(trKucuk(x.t)) && !gor.has(x.u))
    .map((x) => ({ baslik: gzBas(x.t), url: x.u, kaynak: x.s || "", tarih: String(x.d || "").slice(0, 10), ozet: "", kategori: "📰 Güncel" }));
  return A.concat(L).sort((a, b) => String(b.tarih).localeCompare(String(a.tarih)));
}
let gzAcik = true; // sayfa her açılışta özet açık gelir; kapatılırsa yalnızca o ziyarette kapalı kalır
function gundemOzet() {
  const simdi = Date.now(), gun = (d) => (simdi - new Date(d.length === 10 ? d + "T12:00:00" : d)) / 864e5;
  const H = live.map((x) => ({ t: gzBas(x.t), u: x.u, s: x.s, d: x.d, metin: x.t }))
    .concat(all.filter((h) => gun(h.tarih) <= 3).map((h) => ({ t: h.baslik, u: h.url, s: h.kaynak, d: h.tarih, metin: h.baslik + " " + (h.ozet || "") })))
    .filter((x) => x.t && x.d && gun(x.d) <= 3);
  if (!H.length) return "";
  // Konular
  const K = {};
  H.forEach((x) => { const k = GZ_KONU.find((g) => g[3].test(trKucuk(x.metin))); if (k) (K[k[0]] = K[k[0]] || { g: k, L: [] }).L.push(x); });
  const konular = Object.values(K).map((k) => ({ ...k, L: k.L.sort((a, b) => String(b.d).localeCompare(String(a.d))) }))
    .sort((a, b) => b.L.length - a.L.length || String(b.L[0].d).localeCompare(String(a.L[0].d))).slice(0, 6);
  // Yeni ürün ve hizmetler: son 14 günün Ürün ve Dijital haberleri
  const urun = all.filter((h) => (h.kategori === "Ürün" || h.kategori === "Dijital") && gun(h.tarih) <= 14).slice(0, 4);
  // Yaklaşan tarihler: metindeki "31 Ekim", "1 Kasım'da" gibi ifadeler (bugünden sonraki 45 gün)
  const bugun = new Date(); bugun.setHours(0, 0, 0, 0);
  const tarihler = [], gorT = new Set();
  H.concat(all.filter((h) => gun(h.tarih) <= 14 && !H.some((x) => x.u === h.url)).map((h) => ({ t: h.baslik, u: h.url, metin: h.baslik + ". " + (h.ozet || "") }))).forEach((x) => {
    const m = trKucuk(x.metin);
    // "19-31 Aralık" gibi aralıklarda başlangıç geçtiyse son gün yazılır; "1 Ocak'ta kapalı olacak" gibi kapalı günler yaklaşan tarih sayılmaz (27 Aralık 2026)
    const ekle = (t, son) => {
      const fark = Math.round((t - bugun) / 864e5); if (!(fark >= 0 && fark <= 45)) return;
      const k = GZ_KONU.find((g) => g[3].test(m)), anah = t.toDateString() + (k ? k[0] : x.t.slice(0, 20));
      if (gorT.has(anah)) return; gorT.add(anah); tarihler.push({ t, fark, x, son });
    };
    const yil = (ay, y) => y ? +y : bugun.getFullYear() + (ay < bugun.getMonth() - 6 ? 1 : 0);
    for (const e of m.matchAll(new RegExp(`(?<!\\d)(\\d{1,2})\\s*[-–]\\s*(\\d{1,2})\\s+(${GZ_AY.join("|")})(?:\\s+(20\\d\\d))?`, "g"))) {
      const ay = GZ_AY.indexOf(e[3]), y = yil(ay, e[4]), bas = new Date(y, ay, +e[1]), bit = new Date(y, ay, +e[2]);
      if (+e[2] > 31 || +e[1] >= +e[2]) continue;
      if (bas >= bugun) ekle(bas, false); else ekle(bit, true);
    }
    for (const e of m.matchAll(new RegExp(`(?<![\\d–-])(\\d{1,2})\\s+(${GZ_AY.join("|")})(?:\\s+(20\\d\\d))?`, "g"))) {
      const ay = GZ_AY.indexOf(e[2]);
      if (+e[1] > 31 || /^[^.!?;]{0,30}(?<!\p{L})(?:kapalı|kapanacak|hizmet vermeyecek)/u.test(m.slice(e.index + e[0].length))) continue;
      ekle(new Date(yil(ay, e[3]), ay, +e[1]), /son gün|son tarih|sona er|kadar/.test(m));
    }
  });
  tarihler.sort((a, b) => a.t - b.t);
  const ozet = konular.length ? `En çok konuşulan: <b>${esc(konular[0].g[2])}</b> (${konular[0].L.length} haber)${konular[1] ? `, ardından <b>${esc(konular[1].g[2])}</b> (${konular[1].L.length})` : ""}.` : "";
  const gunAd = (t) => t.toLocaleDateString("tr-TR", { day: "numeric", month: "long", weekday: "short" });
  const kalan = (f) => f === 0 ? "bugün" : f === 1 ? "yarın" : `${Math.round(f)} gün sonra`;
  return `<details class="gz"${gzAcik ? " open" : ""}><summary><b>📌 Gündem özeti</b><small>son 3 gün · ${H.length} haber</small><span class="gzOz">${ozet}</span></summary>`
    + (konular.length ? `<div class="gzBas">KONULAR</div>${konular.map((k) => `<details class="gzK"><summary><i>${k.g[1]}</i><span><b>${esc(k.g[2])}</b><small>${esc(k.L[0].t)}</small></span><em>${k.L.length}</em></summary><div class="gzL">${k.L.slice(0, 6).map((x) => `<a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.t)}<small>${esc(x.s || "")}${x.d && x.d.length > 10 ? " · " + agoTxt(x.d) : x.d ? " · " + new Date(x.d + "T12:00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long" }) : ""}</small></a>`).join("")}${k.g[4] ? `<button type="button" class="gzGit" data-gz="${k.g[4]}">Sitede: ${esc(GZ_GIT[k.g[4]] || (LBL[k.g[4]] ? LBL[k.g[4]].replace(/<br>/g, " ") : k.g[4] === "Finans" ? "Finansal bilgiler" : k.g[4]))} ›</button>` : ""}</div></details>`).join("")}` : "")
    + (urun.length ? `<div class="gzBas">YENİ ÜRÜN VE HİZMETLER · son 2 hafta</div><div class="gzU">${urun.map((h) => `<a href="${esc(h.url)}" target="_blank" rel="noopener"><span>${h.kategori === "Dijital" ? "💡" : "🧾"}</span><b>${esc(h.baslik)}</b><small>${new Date(h.tarih + "T12:00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long" })}</small></a>`).join("")}</div>` : "")
    + (tarihler.length ? `<div class="gzBas">YAKLAŞAN TARİHLER</div><div class="gzT">${tarihler.slice(0, 4).map((d) => `<a href="${esc(d.x.u)}" target="_blank" rel="noopener"><span class="${d.fark <= 3 ? "yakin" : ""}"><b>${esc(gunAd(d.t))}</b><small>${kalan(d.fark)}</small></span><p>${d.son ? "⏳ " : ""}${esc(d.x.t)}</p></a>`).join("")}</div>` : "")
    + `<p class="gzNot">Konular başlıklardaki sözcüklere göre kendiliğinden ayrılır; habere dokununca yayıncının sitesinde açılır.</p></details>`;
}
function gundemBagla() {
  const g = $("list").querySelector(".gz"); if (!g) return;
  g.ontoggle = () => { gzAcik = g.open; };
  g.querySelectorAll("[data-gz]").forEach((b) => (b.onclick = () => { const z = b.dataset.gz, n = $("nsub").querySelector(`[data-n="${z}"]`), c = $("chips").querySelector(`[data-k="${z}"]`);
    if (n) n.click(); else if (c) c.click(); else if (z === "Finans") $("subeBar").click(); }));
}

// ===== Video: bankanın resmî YouTube kanalındaki son paylaşımlar (yeni ürünler çoğu zaman önce burada tanıtılıyor) =====
// ===== Medya: bankanın kendi sitesindeki haberler, resmî YouTube kanalındaki reklam filmleri, resmî sosyal medya hesapları =====
// Haber başlıkları ve hesap bağlantıları isbank.com.tr'nin "Haberler ve Medya" sayfalarından günde bir kez (scripts/isbank_medya.py)
let MED = null, medSec = "haber";
try { medSec = localStorage.getItem("isbankMedya") || ""; } catch (e) {}
const MED_IC = { Instagram: "📸", Facebook: "📘", X: "✖️", YouTube: "▶️", LinkedIn: "💼", TikTok: "🎵", Spotify: "🎧", Telegram: "✈️", Threads: "🧵" };
// Sosyal medya: platform simgeleri (kendi renginde yuvarlak), hesapların kısa tanımı, önce çıkan hesaplar
const MED_SVG = {
  Instagram: '<rect x="4" y="4" width="16" height="16" rx="4.5" fill="none" stroke="#fff" stroke-width="2"/><circle cx="12" cy="12" r="3.8" fill="none" stroke="#fff" stroke-width="2"/><circle cx="16.6" cy="7.4" r="1.2" fill="#fff"/>',
  YouTube: '<path d="M9.5 7.5v9l7.5-4.5z" fill="#fff"/>',
  X: '<path d="M5.5 5h3.6l9.4 14h-3.6z" fill="#fff"/><path d="M17.6 5h-1.9L6.4 19h1.9z" fill="#fff"/>',
  Facebook: '<path d="M13.4 20v-6.6h2.3l.4-2.7h-2.7V9c0-.8.3-1.3 1.4-1.3h1.4V5.3c-.3 0-1.1-.1-2.1-.1-2.1 0-3.5 1.3-3.5 3.6v1.9H8.3v2.7h2.3V20z" fill="#fff"/>',
  LinkedIn: '<text x="12" y="16.3" text-anchor="middle" font-size="11.5" font-weight="800" font-family="Arial, sans-serif" fill="#fff">in</text>',
};
const MED_PSIRA = ["Instagram", "YouTube", "X", "Facebook", "LinkedIn", "TikTok", "Spotify", "Telegram", "Threads"];
const MED_TANIM = { "Türkiye İş Bankası": "Bankanın ana hesabı", "İşCep": "Mobil bankacılık", "Maximum": "Kart ve kampanyalar", "İş Bankası Destek": "Soru ve şikâyetler için destek hesabı", "Maximiles": "Mil kazandıran kart", "İş Sanat": "Konser, tiyatro, sergi", "Kültür Yayınları": "İş Bankası Kültür Yayınları", "Maximum Gaming": "Oyun ve e-spor", "Workup": "Girişimcilik programı", "Maximum Genç": "Gençlere özel" };
const MED_ONDE = ["Türkiye İş Bankası", "İşCep", "Maximum", "İş Bankası Destek"];
let mdPf = ""; try { mdPf = localStorage.getItem("isbankMedyaPf") || ""; } catch (e) {}
const mdIk = (pl) => `<i class="mdI" data-p="${esc(pl)}"><svg viewBox="0 0 24 24" aria-hidden="true">${MED_SVG[pl] || `<text x="12" y="16.5" text-anchor="middle" font-size="12" font-weight="800" font-family="Arial, sans-serif" fill="#fff">${esc(pl.slice(0, 1))}</text>`}</svg></i>`;
function renderMedya() {
  const t = $("tfil"); t.className = "tfil sekme"; t.hidden = false;
  const hYok = !(MED && MED.haberler && MED.haberler.length); // haber listesi henüz okunamıyor: yapım aşamasında
  if (!medSec) medSec = hYok ? "reklam" : "haber";
  t.innerHTML = [["haber", hYok ? "📰 Bankadan haberler 🚧" : "📰 Bankadan haberler"], ["reklam", "🎬 Reklam filmleri"], ["sosyal", "📱 Sosyal medya"]].map(([k, ad]) => `<button type="button" data-md="${k}" class="${medSec === k ? "on" : ""}">${ad}</button>`).join("");
  t.onclick = (e) => { const b = e.target.closest("[data-md]"); if (!b) return; medSec = b.dataset.md; try { localStorage.setItem("isbankMedya", medSec); } catch (x) {} renderMedya(); icerigeKay(); };
  const fd = (d) => new Date(d).toLocaleString("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
  const sayfa = (u, ad) => `<a class="maxlink" href="${u}" target="_blank" rel="noopener">${ad} · isbank.com.tr ↗</a>`;
  if (medSec === "reklam") {
    // Reklam filmleri: bankanın "Reklam Videoları" sayfasındaki ve kanalın reklam listelerindeki filmler (günde bir kez, scripts/isbank_medya.py);
    // dokununca sayfada oynar. Kanalın diğer son videoları Haberler › Video sekmesinde.
    // En yeni film üstte (yayın günü scripts/isbank_medya.py'den; tarihi olmayanlar sırasıyla sona). Son 14 günün filmi YENİ.
    const R = ((MED && MED.reklam) || []).map((x, i) => [x, i]).sort((p, q) => (q[0].d || "").localeCompare(p[0].d || "") || p[1] - q[1]).map((p) => p[0]);
    const gun = (d) => (Date.now() - new Date(d + (d.length === 10 ? "T12:00:00" : ""))) / 864e5;
    const ayYil = (d) => new Date(d + "T12:00:00").toLocaleDateString("tr-TR", gun(d) < 300 ? { day: "numeric", month: "long", year: "numeric" } : { month: "long", year: "numeric" });
    const kimlik = (u) => ((u || "").match(/(?:v=|youtu\.be\/)([\w-]{11})/) || [])[1];
    // Kanala son 7 günde yüklenen (Shorts dışı) videolar listenin başında "Kanalda yeni" olarak
    const var_ = new Set(R.map((x) => x.id));
    const KY = vids.filter((x) => !/\/shorts\//.test(x.u) && x.d && gun(x.d) <= 7 && kimlik(x.u) && !var_.has(kimlik(x.u)))
      .map((x) => ({ id: kimlik(x.u), baslik: x.t, d: x.d.slice(0, 10), ky: 1 }));
    const film = (x) => `<div class="vdV rkV"><button type="button" class="vdTh rkTh" data-yt="${esc(x.id)}" aria-label="Oynat: ${esc(x.baslik || "Reklam filmi")}"><img src="https://i.ytimg.com/vi/${esc(x.id)}/hqdefault.jpg" alt="" loading="lazy" referrerpolicy="no-referrer" data-hata="sil">${x.d && gun(x.d) <= (x.ky ? 7 : 14) ? '<span class="newtag">YENİ</span>' : ""}<span class="vdOyna"></span></button><div class="vdTx"><b>${esc(x.baslik || "Reklam filmi")}</b>${x.d ? `<small>${ayYil(x.d)}</small>` : ""}<a href="https://www.youtube.com/watch?v=${esc(x.id)}" target="_blank" rel="noopener">YouTube'da aç ↗</a></div></div>`;
    if (R.length) {
      $("upd").innerHTML = MED.guncelleme ? `🔄 Film listesi günde bir kez derlenir${Ortak.eski("medya", MED.guncelleme) || ` · son: <b>${fd(MED.guncelleme)}</b>`}` : "";
      $("list").innerHTML = `<div class="mdHero"><b>🎬 Reklam filmleri</b><span>Televizyonda yayımlanan filmler: bankanın kendi "Reklam Videoları" sayfasından ve YouTube kanalındaki reklam listesinden. Dokun, burada oynasın.</span></div>`
        + (KY.length ? `<div class="vdBas">🆕 KANALDA YENİ</div>${KY.map(film).join("")}<div class="vdBas">🎬 REKLAM FİLMLERİ · en yeni üstte</div>` : "")
        + R.map(film).join("")
        + `<a class="mdHab" href="#" data-git="🎬 Video"><b>📺 Kanalın diğer videoları</b><p>Tanıtımlar, söyleşiler, etkinlikler: YouTube kanalındaki bütün son videolar Haberler › Video sekmesinde, her saat güncellenir.</p><small>Video sekmesine git →</small></a>`
        + sayfa("https://www.isbank.com.tr/bankamizi-taniyin/reklam-videolari", "Bankanın sitesindeki reklam videoları");
      $("list").querySelectorAll("[data-yt]").forEach((b) => (b.onclick = () => {
        const f = document.createElement("iframe");
        f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&rel=0&playsinline=1`;
        f.title = b.getAttribute("aria-label"); f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true;
        const k = document.createElement("div"); k.className = "vdTh rkTh"; k.appendChild(f); b.replaceWith(k);
      }));
      return;
    }
    renderVideo();
    $("list").insertAdjacentHTML("afterbegin", `<div class="mdHero"><b>🎬 Reklam filmleri ve videolar</b><span>Bankanın resmî YouTube kanalından, her saat kendiliğinden. Dokununca YouTube'da açılır.</span></div>`);
    $("list").insertAdjacentHTML("beforeend", sayfa("https://www.isbank.com.tr/bankamizi-taniyin/reklam-videolari", "Tüm reklam videoları"));
    return;
  }
  if (medSec === "sosyal") {
    $("upd").innerHTML = MED && MED.guncelleme ? `🔄 Hesaplar bankanın kendi sayfasından günde bir kez alınır${Ortak.eski("medya", MED.guncelleme) || ` · son: <b>${fd(MED.guncelleme)}</b>`}` : "";
    const L = MED && MED.sosyal && MED.sosyal.length ? MED.sosyal : RESMI.map(([n, u]) => ({ platform: n.replace(/^\S+\s/, ""), ad: "Türkiye İş Bankası", url: u }));
    const gruplar = []; L.forEach((x) => { let g = gruplar.find((y) => y.ad === x.ad); if (!g) gruplar.push((g = { ad: x.ad, L: [] })); g.L.push(x); });
    const sira = (pl) => { const i = MED_PSIRA.indexOf(pl); return i < 0 ? 99 : i; };
    gruplar.forEach((g) => g.L.sort((a, b) => sira(a.platform) - sira(b.platform)));
    const plat = [...new Set(L.map((x) => x.platform))].sort((a, b) => sira(a) - sira(b));
    if (mdPf && !plat.includes(mdPf)) mdPf = "";
    const onde = gruplar.filter((g) => MED_ONDE.includes(g.ad)).sort((a, b) => MED_ONDE.indexOf(a.ad) - MED_ONDE.indexOf(b.ad)), diger = gruplar.filter((g) => !MED_ONDE.includes(g.ad));
    const satir = (g) => { const H = mdPf ? g.L.filter((x) => x.platform === mdPf) : g.L; return H.length ? `<div class="mdRow"><div class="mdAd"><b>${esc(g.ad)}</b>${MED_TANIM[g.ad] ? `<small>${esc(MED_TANIM[g.ad])}</small>` : ""}</div><div class="mdPl">${H.map((x) => `<a href="${esc(x.url)}" target="_blank" rel="noopener" aria-label="${esc(g.ad)} · ${esc(x.platform)}"${mdPf ? ' class="gen"' : ""}>${mdIk(x.platform)}${mdPf ? `<span>Aç ↗</span>` : ""}</a>`).join("")}</div></div>` : ""; };
    const dSay = diger.filter((g) => !mdPf || g.L.some((x) => x.platform === mdPf)).length;
    $("list").innerHTML = `<div class="mdHero"><b>📱 Resmî sosyal medya hesapları</b><span>Bağlantılar bankanın kendi "Sosyal Medya" sayfasından alınır. Simgeye dokun, hesap açılsın; üstten platform seçebilirsin.</span></div>`
      + `<div class="mdPf"><button type="button" data-pf="" class="${mdPf ? "" : "on"}">Hepsi</button>${plat.map((pl) => `<button type="button" data-pf="${esc(pl)}" class="${mdPf === pl ? "on" : ""}">${mdIk(pl)}${esc(pl)}<em>${L.filter((x) => x.platform === pl).length}</em></button>`).join("")}</div>`
      + `<div class="mdKut">${onde.map(satir).join("")}</div>`
      + (dSay ? (mdPf ? `<div class="mdBas">Diğer hesaplar</div><div class="mdKut">${diger.map(satir).join("")}</div>` : `<details class="mdDig"><summary>Diğer hesaplar · ${dSay}<small>${esc(diger.map((g) => g.ad).join(", "))}</small></summary><div class="mdKut">${diger.map(satir).join("")}</div></details>`) : "")
      + `<div class="mdUyari">🔒 <b>Sahte hesaplara dikkat:</b> Bankalar sosyal medyadan ya da mesajla şifre, kart bilgisi veya doğrulama kodu istemez. Hesabın gerçek olduğundan emin olmak için bağlantıyı bankanın kendi sayfasından aç.</div>`
      + sayfa("https://www.isbank.com.tr/bankamizi-taniyin/sosyal-medya", "Sosyal medya sayfası");
    $("list").querySelectorAll("[data-pf]").forEach((b) => (b.onclick = () => { mdPf = b.dataset.pf; try { localStorage.setItem("isbankMedyaPf", mdPf); } catch (x) {} renderMedya(); }));
    return;
  }
  $("upd").innerHTML = MED && MED.guncelleme ? `🔄 Başlıklar bankanın kendi sitesinden günde bir kez alınır${Ortak.eski("medya", MED.guncelleme) || ` · son: <b>${fd(MED.guncelleme)}</b>`}` : "";
  const H = (MED && MED.haberler) || [];
  $("list").innerHTML = `<div class="mdHero"><b>📰 İş Bankası'ndan haberler</b><span>Bankanın kendi sitesindeki duyurular. Başlığa dokun, resmî sayfası açılsın.</span></div>`
    + (H.length ? "" : `<div class="mdYapim">🚧 <b>Yapım aşamasında</b><span>Haber başlıklarının buraya kendiliğinden gelmesi üzerinde çalışılıyor. O zamana kadar aşağıdaki kartlar bankanın kendi haber sayfasını açar.</span></div>`)
    + (H.length ? H.map((h) => `<a class="mdHab" href="${esc(h.url)}" target="_blank" rel="noopener"><b>${esc(h.baslik)}</b>${h.ozet ? `<p>${esc(h.ozet)}</p>` : ""}<small>${h.tarih ? new Date(h.tarih + "T12:00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" }) + " · " : ""}isbank.com.tr ↗</small></a>`).join("")
      : `<a class="mdHab" href="https://www.isbank.com.tr/bankamizi-taniyin/haberler-ve-medya" target="_blank" rel="noopener"><b>📰 İş Bankası'ndan Haberler</b><p>Bankanın kendi duyuruları resmî sitesinde, aya göre listelenir. Dokun, resmî sayfası açılsın.</p><small>isbank.com.tr ↗</small></a>
        <a class="mdHab" href="https://www.isbank.com.tr/bankamizi-taniyin/reklam-videolari" target="_blank" rel="noopener"><b>🎬 Reklam Videoları</b><p>Bankanın reklam filmleri; son videolar burada "Reklam filmleri" sekmesinde de var.</p><small>isbank.com.tr ↗</small></a>`)
    + sayfa("https://www.isbank.com.tr/bankamizi-taniyin/haberler-ve-medya", "Haberler ve Medya")
    + `<p class="note" style="text-align:center">Basında çıkan İş Bankası haberleri için 📰 Haberler bölümüne bak.</p>`;
}
const RESMI = [["▶️ YouTube", "https://www.youtube.com/user/turkiyeisbankasi"], ["📸 Instagram", "https://www.instagram.com/isbankasi/"], ["✖️ X", "https://x.com/isbankasi"], ["💼 LinkedIn", "https://www.linkedin.com/company/isbankasi"], ["👍 Facebook", "https://www.facebook.com/isbankasi"]];
// Sayfa içi geçiş bağlantıları: data-git = sekme, data-md = Medya alt başlığı
document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest("[data-git]"); if (!b) return;
  e.preventDefault(); cat = b.dataset.git;
  if (NEWS.includes(cat)) { lastNews = cat; try { localStorage.setItem("isbankNews", cat); } catch (x) {} }
  if (b.dataset.md) { medSec = b.dataset.md; try { localStorage.setItem("isbankMedya", medSec); } catch (x) {} }
  try { localStorage.setItem("isbankCat", cat); } catch (x) {}
  renderList(); renderChips(); icerigeKay();
});
function renderVideo() {
  if (liveUpd) $("upd").textContent = "Her saat otomatik · son: " + new Date(liveUpd).toLocaleString("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
  const tarih = (d) => (Date.now() - new Date(d)) / 864e5 < 1 ? agoTxt(d) : new Date(d).toLocaleDateString("tr-TR", { day: "numeric", month: "long" });
  const hesap = `<div class="vdHes"><small>Bankanın resmî hesapları</small><div>${RESMI.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join("")}</div></div>`;
  if (!vids.length) { $("list").innerHTML = '<div class="empty">Videolar henüz gelmedi; YouTube kanalına aşağıdaki bağlantıdan bakabilirsin.</div>' + hesap; return; }
  // Kapak resmî YouTube'un herkese açık küçük resim adresinden (i.ytimg.com); video kimliği bağlantıdan çıkarılır
  const kimlik = (u) => ((u || "").match(/(?:v=|shorts\/|youtu\.be\/)([\w-]{11})/) || [])[1];
  const resim = (x) => { const id = kimlik(x.u); return id ? `<img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy" referrerpolicy="no-referrer" data-hata="sil">` : ""; };
  const yeni = (x) => (isNew("y:" + x.u) || (x.d && (Date.now() - new Date(x.d)) / 864e5 <= 7) ? '<span class="newtag">YENİ</span>' : ""); // son 7 günün videosu hep YENİ
  const kisa = vids.filter((x) => /\/shorts\//.test(x.u)), uzun = vids.filter((x) => !/\/shorts\//.test(x.u));
  const ok = vidsOk ? (Date.now() - new Date(vidsOk)) / 36e5 : 0;
  let h = ok > 6 ? `<div class="vdEski">YouTube video akışı şu an yanıt vermiyor; aşağıdakiler son alınan videolar (${tarih(vidsOk)}). Akış açılınca yenileri kendiliğinden gelir.</div>` : "";
  const serit = kisa.length ? `<div class="vdBas">📱 KISA VİDEOLAR</div><div class="vdSerit">${kisa.map((x) => `<a class="vdS" href="${esc(x.u)}" target="_blank" rel="noopener"><div class="vdTh">${resim(x)}${yeni(x)}<span class="vdOyna"></span></div><b>${esc(x.t)}</b><small>${x.d ? tarih(x.d) : ""}</small></a>`).join("")}</div>` : "";
  const kartlar = uzun.length ? `<div class="vdBas">🎬 VİDEOLAR</div>${uzun.map((x) => `<a class="vdV" href="${esc(x.u)}" target="_blank" rel="noopener"><div class="vdTh">${resim(x)}${yeni(x)}<span class="vdOyna"></span></div><div class="vdTx"><b>${esc(x.t)}</b><small>YouTube${x.d ? " · " + tarih(x.d) : ""}</small></div></a>`).join("")}` : "";
  // En yeni hangisiyse o bölüm üstte
  h += kisa.length && uzun.length && (uzun[0].d || "") > (kisa[0].d || "") ? kartlar + serit : serit + kartlar;
  $("list").innerHTML = (cat === "🎬 Video" ? `<a class="mdHab" href="#" data-git="Medya" data-md="reklam"><b>🎬 Televizyon reklam filmleri</b><p>Bankanın reklam filmleri ayrı listede, sayfada oynar.</p><small>Medya › Reklam filmleri →</small></a>` : "") + h + hesap
    + `<p class="note" style="margin-top:8px">Bankanın resmî YouTube kanalındaki son videolar her saat otomatik gelir; dokununca YouTube'da açılır. Instagram, X, Facebook ve LinkedIn paylaşımları dışarıya açık bir akış sunmadığı için buraya otomatik alınamıyor, yukarıdaki bağlantılardan bakabilirsin.</p>`;
}

// ===== Bilanço grafikleri (bankanın çeyreklik resmî verisinden) =====
function chartSvg(vals, labels, o) {
  const W = 340, H = 162, L = 6, R = 6, T = 18, B = 34, n = vals.length;
  const ok = vals.filter((v) => v != null), mx = Math.max(...ok) * 1.08, mn = o.line ? Math.min(...ok) * 0.9 : 0;
  const x = (i) => L + (W - L - R) * (o.line ? i / (n - 1) : (i + 0.5) / n), y = (v) => T + (H - T - B) * (1 - (v - mn) / (mx - mn || 1));
  let g = `<line x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}" stroke="#333"/>`;
  if (o.line) {
    const pts = vals.map((v, i) => v == null ? null : `${x(i).toFixed(1)},${y(v).toFixed(1)}`).filter(Boolean);
    g += `<polygon points="${x(0)},${H - B} ${pts.join(" ")} ${x(n - 1)},${H - B}" fill="${o.c}" opacity=".12"/><polyline points="${pts.join(" ")}" fill="none" stroke="${o.c}" stroke-width="2.4" stroke-linejoin="round"/>`;
    vals.forEach((v, i) => { if (v != null) g += `<circle class="pt" data-i="${i}" cx="${x(i)}" cy="${y(v)}" r="${i === n - 1 ? 4 : 2.4}" fill="${i === n - 1 ? o.c : "#0d0d0d"}" stroke="${o.c}" stroke-width="1.6"/>`; });
  } else {
    const bw = (W - L - R) / n * 0.62;
    vals.forEach((v, i) => { if (v == null) return; const yy = y(v); g += `<rect class="pt" data-i="${i}" x="${(x(i) - bw / 2).toFixed(1)}" y="${yy.toFixed(1)}" width="${bw.toFixed(1)}" height="${(H - B - yy).toFixed(1)}" rx="3" fill="${o.c}" opacity="${i === n - 1 ? 1 : 0.55}"/>`; });
  }
  // dokunma alanları: her çeyrek için sütun genişliğinde görünmez şerit (parmakla kolay seçilsin)
  const cw = (W - L - R) / n;
  vals.forEach((v, i) => { if (v != null) g += `<rect class="hit" data-i="${i}" x="${(x(i) - cw / 2).toFixed(1)}" y="0" width="${cw.toFixed(1)}" height="${H}" fill="transparent"/>`; });
  // son değer etiketi
  const li = n - 1; g += `<text class="son" x="${Math.min(x(li), W - R - 2)}" y="${y(vals[li]) - 7}" text-anchor="end" font-size="12" font-weight="800" fill="#f2f2f2">${o.f(vals[li])}</text>`;
  // çeyrek etiketleri (Ç1–Ç4) her noktanın altında, son çeyrek açık renk; yıl etiketi bir satır altta, her yılın ilk noktasında
  labels.forEach((lb, i) => { const q = "Ç" + Math.round(+lb.split("/")[1] / 3); g += `<text class="q" data-i="${i}" x="${x(i)}" y="${H - 19}" text-anchor="middle" font-size="9.5" fill="${i === n - 1 ? "#f3d38a" : "#6f6f6f"}">${q}</text>`; });
  let prev = ""; labels.forEach((lb, i) => { const yr = lb.split("/")[0]; if (yr !== prev) { g += `<text x="${x(i)}" y="${H - 5}" text-anchor="${i === 0 ? "start" : "middle"}" font-size="10.5" fill="#8a8a8a">${yr}</text>`; prev = yr; } });
  // dokununca açılan baloncuk (JS doldurur)
  g += `<g class="tip" style="display:none"><line stroke="${o.c}" stroke-dasharray="3 3" opacity=".7"/><rect rx="7" fill="#161616" stroke="${o.c}"/><text font-size="11.5" fill="#f2f2f2" text-anchor="middle"><tspan class="t1" font-weight="800"></tspan><tspan class="t2" fill="#9a9a9a" font-size="10.5"></tspan></text></g>`;
  const meta = encodeURIComponent(JSON.stringify({ x: vals.map((v, i) => +x(i).toFixed(1)), y: vals.map((v) => v == null ? null : +y(v).toFixed(1)), v: vals.map((v) => v == null ? null : o.f(v)), l: labels.map((lb) => { const [yy, m] = lb.split("/"); return "Ç" + Math.round(+m / 3) + " " + yy; }), base: H - B }));
  return `<svg viewBox="0 0 ${W} ${H}" role="img" data-meta="${meta}" tabindex="0">${g}</svg>`;
}
// Grafiklere dokunma: ilgili çeyreğin değeri baloncukta; aynı yere ya da boşluğa tekrar dokununca kapanır
function bindCharts() {
  document.querySelectorAll(".chart svg[data-meta]").forEach((svg) => {
    const M = JSON.parse(decodeURIComponent(svg.dataset.meta)), tip = svg.querySelector(".tip"), ln = tip.querySelector("line"), box = tip.querySelector("rect"), tx = tip.querySelector("text"), t1 = tip.querySelector(".t1"), t2 = tip.querySelector(".t2"), son = svg.querySelector(".son");
    let acik = -1;
    const kapat = () => { acik = -1; tip.style.display = "none"; son.style.display = ""; svg.querySelectorAll(".pt.sec").forEach((e) => e.classList.remove("sec")); };
    const goster = (i) => {
      if (M.y[i] == null) return;
      if (acik === i) return kapat();
      acik = i; svg.querySelectorAll(".pt.sec").forEach((e) => e.classList.remove("sec")); const pt = svg.querySelector(`.pt[data-i="${i}"]`); if (pt) pt.classList.add("sec");
      t1.textContent = M.v[i]; t2.textContent = " · " + M.l[i];
      tip.style.display = ""; son.style.display = "none";
      const w = tx.getBBox().width + 16, h = 22, cx = Math.min(Math.max(M.x[i], w / 2 + 2), 340 - w / 2 - 2), top = Math.max(2, M.y[i] - 32);
      box.setAttribute("x", cx - w / 2); box.setAttribute("y", top); box.setAttribute("width", w); box.setAttribute("height", h);
      tx.setAttribute("x", cx); tx.setAttribute("y", top + 15);
      ln.setAttribute("x1", M.x[i]); ln.setAttribute("x2", M.x[i]); ln.setAttribute("y1", top + h); ln.setAttribute("y2", M.base);
    };
    svg.addEventListener("click", (e) => { const h = e.target.closest("[data-i]"); if (h) goster(+h.dataset.i); else kapat(); });
  });
}
function chartsHtml() {
  if (!fin) return "";
  const P = fin.periods, S = fin.s;
  const qNet = P.map((p, i) => { const m = +p.split("/")[1]; if (S.netkar[i] == null) return null; if (m === 3) return S.netkar[i]; return S.netkar[i - 1] == null ? null : +(S.netkar[i] - S.netkar[i - 1]).toFixed(3); });
  const mn = (v) => Math.round(v * 1000).toLocaleString("tr-TR"), pc = (v) => "%" + v.toLocaleString("tr-TR", { maximumFractionDigits: 1 });
  const C = (t, sub, svg) => `<div class="chart"><h5>${t}</h5><small>${sub}</small>${svg}</div>`;
  return `<div class="day" style="margin-top:18px">📉 Çeyrek çeyrek seyir</div>` +
    C("Net kâr (her çeyrek ayrı)", "milyon TL · son çubuk en güncel çeyrek", chartSvg(qNet, P, { c: "#e0a24f", f: mn })) +
    C("Toplam aktif", "milyon TL", chartSvg(S.aktif, P, { c: "#5aa9f0", f: mn, line: true })) +
    C("Özkaynak kârlılığı", "yıllıklandırılmış, %", chartSvg(S.roe, P, { c: "#3fc283", f: pc, line: true })) +
    C("Takipteki krediler oranı", "% · düşük olması iyidir", chartSvg(S.npl, P, { c: "#ef6a4c", f: pc, line: true }));
}

// ===== Banka takvimi =====
let ppkJ = null; // data/ppk.json: karar açıklanınca takvim ve üstteki şerit kararı gösterir
const ppkNf = (n) => String(n).replace(".", ",");
function ppkSatir(d) {
  const K = ppkJ && ppkJ.last, P = ppkJ && ppkJ.prev;
  if (K && K.date === d && K.rate != null) {
    const ch = K.change || 0, yon = ch < 0 ? `${ppkNf(-ch)} puan indirim` : ch > 0 ? `${ppkNf(ch)} puan artış` : "değişiklik yok";
    return { d, ppk: 1, done: 1, t: `TCMB faiz kararı açıklandı · %${ppkNf(K.rate)}`, a: `${P && P.rate != null ? `Önceki %${ppkNf(P.rate)} · ` : ""}${yon} · gecelik borç verme %${ppkNf(K.lend)}, borçlanma %${ppkNf(K.borrow)}`, c: "#5aa9f0", url: K.url };
  }
  const tr = new Date(Date.now() + 3 * 3600e3), bugun = tr.toISOString().slice(0, 10);
  if (d === bugun && tr.getUTCHours() >= 14) return { d, ppk: 1, t: "TCMB faiz kararı açıklandı", a: "Rakamlar birkaç dakika içinde burada", c: "#5aa9f0" };
  return { d, ppk: 1, t: "TCMB faiz kararı (PPK)", a: "Saat 14:00'te açıklanır · kredi ve mevduat faizlerini etkiler", c: "#5aa9f0" };
}
// Kesin tarihler KAP/TCMB duyurularından; "tahmini" olanlar geçen yılın takvimine göre
const PPK = ["2026-10-22", "2026-12-10", "2027-01-21", "2027-03-18", "2027-04-22", "2027-06-10"];
const TK_FIX = [
  { d: "2027-02-05", t: "2026 yılı finansalları", a: "Tahmini: 2026'da 6 Şubat'ta açıklanmıştı", c: "#e0a24f", est: 1, ay: 1 },
  { d: "2027-03-31", t: "Olağan genel kurul", a: "2026'da 31 Mart'ta İstanbul'da yapıldı", c: "#b48cff", est: 1, ay: 1 },
  { d: "2027-04-01", t: "Kâr payı (temettü) dağıtımı", a: "2026'da 1 Nisan'da başladı; tutarı genel kurul belirler", c: "#3fc283", est: 1, ay: 1 },
];
const dLeft = (d) => Math.round((new Date(d + "T12:00:00") - new Date(new Date().toDateString() + " 12:00")) / 864e5);
const ymdS = (x) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
function takvim() {
  const now = new Date(), L = [...TK_FIX];
  PPK.forEach((d) => L.push(ppkSatir(d)));
  for (let y = now.getFullYear(); y <= now.getFullYear() + 1; y++) {
    [["03-31", "1. çeyrek"], ["06-30", "2. çeyrek (yarıyıl)"], ["09-30", "3. çeyrek"], ["12-31", "Yıl sonu"]].forEach(([md, n]) => L.push({ d: `${y}-${md}`, t: `${n} bilanço dönemi kapanışı`, a: "Çeyrek sonu · bilanço bu tarihe göre hazırlanır", c: "#8a8a8a" }));
    L.push({ d: `${y}-08-26`, t: `İş Bankası ${y - 1924}. kuruluş yıl dönümü 🎂`, a: "26 Ağustos 1924, Ankara", c: "#ef6a4c" });
  }
  return L.filter((x) => dLeft(x.d) >= 0).sort((a, b) => a.d.localeCompare(b.d)).slice(0, 14);
}
function renderTakvim() {
  $("upd").textContent = "Kalan günler her gün kendiliğinden güncellenir";
  $("list").innerHTML = takvim().map((x) => {
    const dt = new Date(x.d + "T12:00:00"), n = dLeft(x.d);
    return `<div class="tk${x.est ? " est" : ""}" style="--c:${x.c}">
      <div class="dt">${x.ay ? `<b style="font-size:15px">${dt.toLocaleDateString("tr-TR", { month: "short" })}</b>` : `<b>${dt.getDate()}</b>`}<span>${x.ay ? dt.getFullYear() : dt.toLocaleDateString("tr-TR", { month: "short" })}</span></div>
      <div class="tt"><b>${esc(x.t)}</b><span>${x.ay ? "" : dt.toLocaleDateString("tr-TR", { weekday: "long", year: "numeric" }) + " · "}${esc(x.a)}</span></div>
      <div class="kl">${n === 0 ? "Bugün" : x.ay ? "~" + n : n}${n ? "<small>gün</small>" : ""}</div></div>`;
  }).join("") + `<p class="note">Tahmini olanlar banka açıkladığında kesinleşir. PPK tarihleri TCMB'nin yayımladığı takvimdendir.</p>`;
}

// ===== 1 hafta içindeki önemli gün (PPK, bilanço, genel kurul…) en üstte =====
function renderSoon() {
  if (cat !== "KAP") { $("soon").innerHTML = ""; return; }
  const L = takvim().filter((x) => !x.est && !/bilanço dönemi/.test(x.t)).map((x) => ({ ...x, n: dLeft(x.d) })).filter((x) => x.n >= 0 && x.n <= 7);
  $("soon").innerHTML = L.map((x) => {
    const dt = new Date(x.d + "T12:00:00"), ppk = !!x.ppk;
    return `<button type="button" class="soonbar${x.n <= 1 ? " hot" : ""}" data-go="tk"><div class="n">${x.n === 0 ? "🎯" : x.n}<small>${x.n === 0 ? "bugün" : x.n === 1 ? "yarın" : "gün"}</small></div><div><b>${ppk ? "🏦 " : "📊 "}${esc(x.t)}${x.n <= 1 && ppk && !x.done && /PPK/.test(x.t) ? " · saat 14:00" : ""}</b><span>${dt.toLocaleDateString("tr-TR", { day: "numeric", month: "long", weekday: "long" })} · ${esc(x.a)}</span></div></button>`;
  }).join("");
  $("soon").querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => { cat = "Finans"; finSec = "takvim"; try { localStorage.setItem("isbankCat", cat); } catch (e) {} renderList(); renderChips(); icerigeKay(); }));
}

// ===== Sayfa sonu: Günün sorusu + Banka tarihinden (dokundukça yenisi) =====
// Kaynaklar: isbank.com.tr "O Günlerden Bugünlere", Patronlar Dünyası (100. yıl dosyası), Sözcü, Wikipedia, Küre Ansiklopedi
const TARIH = [
  ["26 Ağustos 1924", "İş Bankası, Atatürk'ün direktifiyle Ankara'da kuruldu. Yola 2 şube, 37 çalışan ve 1 milyon lira sermayeyle çıktı.", "08-26"],
  ["9 Eylül 1924", "Banka, Ankara İstasyon Caddesi'ndeki ilk binasında yaklaşık 150 davetlinin katıldığı bir törenle açıldı.", "09-09"],
  ["1924", "Kuruluş sermayesinin 250 bin liralık kısmını, yani dörtte birini Atatürk karşıladı."],
  ["1924", "Bankanın ilk genel müdürü Celâl Bayar'dı. Bayar, 1950'de Cumhurbaşkanı oldu."],
  ["1924 yıl sonu", "Kuruluşundan yaklaşık 4 ay sonra mevduatı 2,47 milyon liraya ulaştı. Aynı dönemde diğer 16 yerli bankanın toplamı 700 bin lira civarındaydı. Banka yılı 433 müşteriyle kapattı."],
  ["12 Temmuz 1925", "İzmir Şubesi açıldı.", "07-12"],
  ["1925", "İlk sanayi yatırımı Bursa'daki İpekiş oldu (250 bin lira sermaye)."],
  ["1925", "Bugünkü Anadolu Sigorta, Anadolu Anonim Sigorta adıyla 500 bin lira sermayeyle kuruldu."],
  ["1926", "Maden kömürü işletmelerine ve İstanbul Şeker Fabrikaları'na ortak olarak sanayileşmeye öncülük etti."],
  ["1927", "Sermaye 4 milyon liraya çıkarıldı ve banka, Osmanlı İtibar-ı Millî Bankası ile birleşti."],
  ["1928", "Türkiye'ye ilk kumbaraları İş Bankası getirdi. Kumbara, tasarruf alışkanlığının simgesi oldu."],
  ["1929", "Millî Reasürans kuruldu ve o günden beri faaliyetini sürdürüyor."],
  ["1929–1934", "Büyük Buhran yıllarında bile mevduat 5 yılda 9 katına çıktı. Bankanın sektördeki payı %4'ten %21'e yükseldi."],
  ["1932", "Hamburg ve İskenderiye şubeleriyle yurt dışında şube açan ilk Türk bankası oldu."],
  ["1933", "Atatürk, Akşam gazetesine verdiği demeçte bankayı özellikle bankacı yetiştirmesi yönüyle övdü."],
  ["1935", "Şişecam'ın temeli olan Paşabahçe cam fabrikası Temmuz 1935'te üretime başladı, Kasım 1935'te resmen açıldı."],
  ["1930 → 1953", "Şube sayısı 28'den 130'a çıktı. 1960'a gelindiğinde 240'ı aşmıştı."],
  ["1956", "İş Bankası Kültür Yayınları o yıldan beri kesintisiz kitap yayımlıyor."],
  ["1979", "Banka 865 şube ve 19.074 çalışana ulaştı. Türkiye'deki mevduatın %22'si İş Bankası'ndaydı."],
  ["1982", "Türkiye'nin ilk ATM'sini ve onunla çalışan kartı İş Bankası sundu. Makinelere verdiği \"Bankamatik\" adı zamanla bütün ATM'lerin genel adı gibi kullanılır oldu."],
  ["1983", "Merkezi bilgisayar sistemi ilk olarak Ankara'daki 6 şubede çalışmaya başladı. 1993'te bütün şubeler ağa bağlandı."],
  ["1987", "Çevrim içi çalışan modern Bankamatik'ler ve banka kartları hizmete girdi."],
  ["1990", "Bugünkü Anadolu Hayat Emeklilik, hayat sigortası şirketi olarak kuruldu."],
  ["1991", "Telefon bankacılığı \"Mavi Hat\" hizmete girdi."],
  ["1997", "Bankanın \"İlklerimiz\" sayfasına göre Türkiye'nin ilk internet şubesini kullanıma açtı."],
  ["Mayıs 1998", "Hazine'nin elindeki %12,3'lük pay halka arz edildi."],
  ["2000", "Genel müdürlük Ankara'dan İstanbul Levent'teki İş Kuleleri'ne taşındı."],
  ["Ulus, Ankara", "Bankanın Ulus'taki tarihî genel müdürlük binası bugün İktisadi Bağımsızlık Müzesi olarak ziyaret edilebiliyor."],
  ["2007", "Mobil bankacılık uygulaması İşCep yayına girdi."],
  ["2012", "Yurt dışındaki ilk Bankamatik, Irak'taki Erbil Şubesi'nde kuruldu."],
  ["2012", "Türkiye'nin ilk QR kodlu ödeme sistemi Parakod'u hayata geçirdi."],
  ["2018", "Yapay zekâ destekli dijital asistan Maxi, Kasım 2018'de İşCep'te kullanıma açıldı."],
  ["2023 – 2025", "İşCep, Global Finance'ın En İyi Dijital Banka Ödülleri'nde üç yıl üst üste \"Dünyanın En İyi Mobil Bankacılık Uygulaması\" seçildi."],
  ["2024", "İş Bankası 100. yaşını kutladı. \"Türkiye'nin Bankası\" olarak ikinci yüzyılına girdi."],
];
function dayIdx() { const t = new Date(); return Math.floor((Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) - Date.UTC(2024, 0, 1)) / 864e5); }
let factI = null;
function factHtml() {
  const t = new Date(), md = `${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
  if (factI == null) { const ex = TARIH.findIndex((x) => x[2] === md); factI = ex >= 0 ? ex : dayIdx() % TARIH.length; }
  const f = TARIH[factI], exact = f[2] === md;
  return `<h4>🏛️ ${exact ? "Bugün banka tarihinde" : "Banka tarihinden"} <span style="float:right;color:var(--muted);font-weight:500;text-transform:none;letter-spacing:0">${factI + 1}/${TARIH.length}</span></h4><p class="fact"><span class="yr">${esc(f[0])}</span>${esc(f[1])}</p>`;
}
// --- Sorular: önce güncel kampanyalardan otomatik üretilen sorular, sonra soru havuzu
const tlFmt = (n) => n.toLocaleString("tr-TR") + " TL";
function campQs() {
  const Q = [], rr = gunRng(dayIdx() * 31 + 7);
  const ek = (c) => ({ src: "🆕 Güncel kampanyadan", a: kOzetEski(c.ozet) ? "" : c.ozet, kay: ["Kampanyanın bankadaki sayfası", c.url] });
  camps.forEach((c) => {
    const m = c.baslik.match(/(\d{1,3}(?:\.\d{3})+|\d+)\s?TL/);
    if (m) {
      const v = +m[1].replace(/\./g, ""); if (!v) return;
      const opts = [v, Math.round(v / 2 / 50) * 50 || v / 2, Math.round(v * 2), Math.round(v * 1.5 / 50) * 50].filter((x, i, a) => x > 0 && a.indexOf(x) === i);
      if (opts.length < 3) return;
      const sh = karistir(opts.slice(), rr);
      Q.push({ q: `Güncel Maximum kampanyası: "${c.baslik.replace(m[0], "…")}" — boşluğa hangi tutar gelir?`, o: sh.map(tlFmt), c: sh.indexOf(v), ...ek(c) });
    }
  });
  const d = camps.slice().sort((a, b) => a.bitis.localeCompare(b.bitis))[0];
  if (d) {
    const fm = (x) => new Date(x + "T12:00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long" });
    const alt = [...new Set(camps.map((k) => k.bitis).filter((x) => x !== d.bitis))].slice(0, 3);
    if (alt.length >= 2) { const o = karistir([d.bitis, ...alt], rr); Q.push({ q: `"${d.baslik}" kampanyası hangi gün sona eriyor?`, o: o.map(fm), c: o.indexOf(d.bitis), ...ek(d) }); }
  }
  return karistir(Q, rr).slice(0, 4);
}
let QD = null, qI = 0, qDone = false, qBasladi = false;
// Kaldığı yerden devam: o gün en son hangi sorudaysa sayfa yenilenince oradan sürer (ertesi gün baştan)
const QPOS = "isbQuizPos";
function qKonum() {
  if (qBasladi) return; qBasladi = true;
  try { const s = JSON.parse(localStorage.getItem(QPOS) || "null"); if (s && s.g === dayIdx()) { const i = deck().findIndex((x) => x.q === s.q); if (i >= 0) qI = i; } } catch (e) {}
}
function qKaydet(i) { try { const D = deck(); localStorage.setItem(QPOS, JSON.stringify({ g: dayIdx(), q: D[i % D.length].q })); } catch (e) {} }
// Güne bağlı rastgele sayı: aynı gün herkes aynı sırayı görür, ertesi gün sıra değişir
function gunRng(seed) {
  return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function karistir(a, r) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const yeniSoru = (q) => q[5] && (Date.now() - new Date(q[5] + "T00:00:00")) / 864e5 <= 21;
// Deste: sorular konu konu ayrılır, her konu kendi içinde karıştırılır, sonra her konu destenin
// başından sonuna eşit aralıklarla dağıtılır (bir konu ne başta ne sonda birikir).
// Aynı konudan iki soru art arda gelirse araya en yakın başka konudan soru alınır.
function deck() {
  if (QD) return QD;
  const r = gunRng(dayIdx() * 7919 + 13), KON = typeof ISQ_KONU !== "undefined" ? ISQ_KONU : {}, KAY = typeof ISQ_KAYNAK !== "undefined" ? ISQ_KAYNAK : {};
  const gr = {};
  (typeof ISQ !== "undefined" ? ISQ : []).forEach((x) => {
    const k = x[4] || "genel", ord = karistir(x[1].map((_, i) => i), r); // şıklar da karışır
    (gr[k] = gr[k] || []).push({ q: x[0], o: ord.map((i) => x[1][i]), c: ord.indexOf(x[2]), k, a: x[6] || "", kay: KAY[x[7]] || null, src: (yeniSoru(x) ? "🆕 Yeni soru · " : "") + (KON[k] || "") });
  });
  const D = [];
  Object.values(gr).forEach((a) => { karistir(a, r); const o = r(); a.forEach((x, j) => { x.p = (j + o + (r() - 0.5) * 0.6) / a.length; D.push(x); }); });
  D.sort((a, b) => a.p - b.p);
  for (let i = 1; i < D.length; i++) {
    if (D[i].k !== D[i - 1].k) continue;
    const j = D.findIndex((x, n) => n > i && x.k !== D[i].k);
    if (j > 0) { D.splice(i, 0, D.splice(j, 1)[0]); continue; }
    // Sonda başka konu kalmadıysa bu soruyu öne, iki farklı konunun arasına taşı
    const k = D[i].k, p = D.findIndex((x, n) => n > 0 && n < i - 1 && x.k !== k && D[n - 1].k !== k);
    if (p > 0) { D.splice(p, 0, D.splice(i, 1)[0]); i--; }
  }
  // Son 3 haftada eklenen sorulardan 3 tanesi günün ilk sorularına (2., 5. ve 8. sıra) alınır; her gün başkaları
  const yeni = D.filter((x) => x.src.startsWith("🆕 Yeni soru")).slice(0, 3);
  yeni.forEach((x, n) => { D.splice(D.indexOf(x), 1); D.splice(Math.min(1 + n * 3, D.length), 0, x); });
  // Güncel kampanya soruları başlarda, üç soruda bir araya serpiştirilir (Maximum konusu yanına gelmesin)
  const cq = campQs();
  for (let i = 0; cq.length && i <= D.length; i += 3) {
    let n = i; while (n <= D.length && ((D[n - 1] && D[n - 1].k === "kart") || (D[n] && D[n].k === "kart"))) n++;
    D.splice(n, 0, Object.assign(cq.shift(), { k: "kart" })); i = n;
  }
  QD = D;
  return QD;
}
let SC = { d: 0, t: 0, s: 0 }; try { SC = Object.assign(SC, JSON.parse(localStorage.getItem("isbQuiz") || "{}")); } catch (e) {}
// Skor satırı: kaç sorudan kaçını bildin, seri ve ödüle kalan (8 Kasım 2026)
const scHtml = () => SC.t ? `Skorun: <b style="color:var(--ink)">${SC.d}/${SC.t}</b>${SC.s >= 2 ? ` · 🔥 ${SC.s} seri` : ""} <span class="dqHedef">🎯 Ödüle ${Math.min(SC.od || 0, odulHedef())}/${odulHedef()}</span>` : "İlk sorun!";
// Seri ödülü: üst üste 10 doğruya oyunlar için 500 Yıldız. Aynı hafta içinde sonraki ödül 20, sonra 40, 80… üst üste doğru ister.
// Hafta ilk ödülle başlar; 7 gün dolunca hedef yeniden 10'a iner. Yanlış cevap ödül serisini (SC.od) sıfırlar.
// SC.od: son ödülden beri üst üste doğru · SC.ob: haftanın başladığı an · SC.ok: bu haftaki ödül sayısı.
// Bakiye oyunlardaki "batakMP" anahtarında (token.js)
const ODUL_ILK = 10, ODUL_YILDIZ = 500, HAFTA = 7 * 864e5;
const haftaBitti = () => !SC.ok || !SC.ob || Date.now() - SC.ob >= HAFTA;
const odulHedef = () => haftaBitti() ? ODUL_ILK : ODUL_ILK * 2 ** SC.ok;
function yildizEkle(n) {
  try { const k = "batakMP", m = JSON.parse(localStorage.getItem(k) || "{}") || {}; if (!(m.bal >= 0)) m.bal = 1000; m.bal += n; m.empty = 0; localStorage.setItem(k, JSON.stringify(m)); return true; } catch (e) { return false; }
}
const PRAISE = ["🎉 Tebrikler, doğru!", "👏 Harikasın!", "🌟 Bravo, tam isabet!", "🏆 Bilgine sağlık!", "✅ Süper, bildin!", "💯 Mükemmel!"];
function qHtml() {
  const D = deck(); if (!D.length) return "";
  qKonum();
  const q = D[qI % D.length];
  return `<h4>❓ Günün sorusu</h4>${q.src ? `<div class="src">${q.src}</div>` : ""}<div class="q">${esc(q.q)}</div><div class="os" id="dqOs">${q.o.map((o, i) => `<button type="button" data-i="${i}">${esc(o)}</button>`).join("")}</div><div class="m" id="dqM">Cevabını seç 👇</div>
    <div class="nav"><span class="score" id="dqSc">${scHtml()}</span><button type="button" id="dqNext">Sonraki soru ›</button></div>`;
}
// Cevaptan sonra, bilinse de bilinmese de: kısa açıklama ve kaynağı (28 Aralık 2026). Açıklaması olmayan soruda kutu hiç çıkmaz.
function qAciklama(q) {
  if (!q.a) return "";
  const k = q.kay, ad = k && k[0] ? `Kaynak: ${esc(k[0])}` : "";
  return `<div class="dqAcik">💡 ${esc(q.a)}${ad ? (k[1] ? `<a href="${Ortak.url(k[1])}" target="_blank" rel="noopener">${ad} ↗</a>` : `<small>${ad}</small>`) : ""}</div>`;
}
function bindQ() {
  const D = deck(), q = D[qI % D.length], os = $("dqOs"); if (!os) return; qDone = false;
  os.onclick = (e) => {
    const b = e.target.closest("button[data-i]"); if (!b || qDone) return; qDone = true; const i = +b.dataset.i, ok = i === q.c;
    os.querySelectorAll("button").forEach((x) => { x.disabled = true; if (+x.dataset.i === q.c) x.classList.add("ok"); });
    if (!ok) b.classList.add("no");
    SC.t++; if (ok) { SC.d++; SC.s++; SC.od = (SC.od || 0) + 1; } else { SC.s = 0; SC.od = 0; }
    let odul = null;
    if (ok && SC.od >= odulHedef() && yildizEkle(ODUL_YILDIZ)) {
      odul = SC.od; if (haftaBitti()) { SC.ob = Date.now(); SC.ok = 1; } else SC.ok++; SC.od = 0;
    }
    window.Rapor && Rapor.bolum("soru-cevaplandi");
    try { localStorage.setItem("isbQuiz", JSON.stringify(SC)); } catch (er) {}
    qKaydet(qI + 1); // cevaplanan soru yenileyince tekrar gelmesin
    const m = $("dqM"); m.className = "m congrats";
    m.innerHTML = ok ? `<b style="color:#7ee2a8;font-size:15px">${PRAISE[SC.d % PRAISE.length]}</b>${SC.s >= 3 ? ` <span>Üst üste ${SC.s} doğru! 🔥</span>` : ""}` : `Olmadı 🙂 Doğrusu: <b class="dqDogru">${esc(q.o[q.c])}</b>`;
    if (odul) {
      const bit = new Date(SC.ob + HAFTA).toLocaleDateString("tr-TR", { day: "numeric", month: "long" });
      m.innerHTML += `<div class="dqOdul">🎁 Üst üste ${odul} doğru! Oyunlarda kullanman için <b>${ODUL_YILDIZ} ⭐ Yıldız</b> hesabına eklendi.<br><small>Sıradaki ödül için üst üste <b>${odulHedef()}</b> doğru gerekiyor. ${bit} günü hedef yeniden 10'a iner.</small></div>`;
      window.Rapor && Rapor.bolum("soru-seri-odul");
    }
    m.innerHTML += qAciklama(q);
    $("dqSc").innerHTML = scHtml();
    // Açıklama ve "Sonraki soru" telefonda alt çubuğun altında kaldıysa yeterince yukarı kaydır (görünüyorsa kıpırdamaz)
    $("dqNext").scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  $("dqNext").onclick = () => { window.Rapor && Rapor.bolum("soru-sonraki"); qI++; qKaydet(qI); $("dqBox").innerHTML = qHtml(); bindQ(); };
}
function renderSoru() {
  const yS = (typeof ISQ !== "undefined" ? ISQ : []).filter(yeniSoru).length;
  $("upd").innerHTML = `🔀 ${typeof ISQ !== "undefined" ? ISQ.length : 0} soru her gün karışık gelir, aynı konu art arda gelmez${yS ? `<br>🆕 Son üç haftada <b>${yS} yeni soru</b> eklendi` : ""}`;
  $("list").innerHTML = `<div class="daycard dq" id="dqBox">${qHtml()}</div>`;
  bindQ();
}
function renderTarihce() {
  $("upd").textContent = `${TARIH.length} bilgi · kaynak: isbank.com.tr "O Günlerden Bugünlere" ve "İlklerimiz" sayfaları, Patronlar Dünyası 100. yıl dosyası`;
  $("list").innerHTML = `<button type="button" class="filmKart" data-ata-oyna="1"><img src="img/ataturk.jpg" alt=""><div><b>🎬 Atatürk ve İş Bankası</b><span>Kısa film · yaklaşık 50 saniye</span></div><em>▶</em></button>
    <div class="bmatik">
      <div class="bmTop"><div><span class="bmQ">💡 Biliyor muydunuz?</span><b class="bmH">"Bankamatik" bir marka,<br>sahibi <em>İş Bankası</em></b></div>
        <svg class="bmAtm" viewBox="0 0 64 84" aria-label="Bankamatik çizimi"><rect x="4" y="2" width="56" height="80" rx="8" fill="#1a2bb8" stroke="#6f84ff"/><rect x="11" y="10" width="42" height="26" rx="3" fill="#0b1140" stroke="#3a50f0"/><text x="32" y="26" text-anchor="middle" font-size="6.4" font-weight="800" fill="#f3dca8" font-family="system-ui,sans-serif">BANKAMATİK</text><rect x="14" y="42" width="22" height="20" rx="2" fill="#2a3fe0"/><g fill="#9fb0ff"><circle cx="19" cy="47" r="1.6"/><circle cx="25" cy="47" r="1.6"/><circle cx="31" cy="47" r="1.6"/><circle cx="19" cy="52" r="1.6"/><circle cx="25" cy="52" r="1.6"/><circle cx="31" cy="52" r="1.6"/><circle cx="19" cy="57" r="1.6"/><circle cx="25" cy="57" r="1.6"/><circle cx="31" cy="57" r="1.6"/></g><rect x="40" y="44" width="14" height="3" rx="1.5" fill="#e0a24f"/><rect x="40" y="52" width="14" height="10" rx="2" fill="#0b1140" stroke="#3a50f0"/><rect x="14" y="68" width="36" height="4" rx="2" fill="#0b1140"/></svg></div>
      <p>Para çekilen makinelere hepimiz "bankamatik" deriz ama bu ad aslında İş Bankası'ndan geliyor. İş Bankası <b>1982</b>'de Türkiye'nin ilk ATM'sini ve onunla çalışan kartı sundu, makinelerine de <b>Bankamatik</b> adını verdi. Ad o kadar sevildi ki bütün ATM'lerin genel adı gibi kullanılır oldu.</p>
      <div class="bmYil"><span><b>1982</b>İlk Bankamatik</span><span><b>1987</b>Çevrim içi ATM ve banka kartı</span><span><b>2012</b>Yurt dışındaki ilk Bankamatik, Erbil</span></div>
      <a href="https://www.isbank.com.tr/bankamizi-taniyin/irak-ve-gurcistandaki-is-bankasi-musterileri-de-bankamatik-kullaniyor" target="_blank" rel="noopener">Kaynak: İş Bankası ↗</a>
    </div>
    <div class="daycard" id="factBox">${factHtml()}<div style="text-align:right;margin-top:10px"><button type="button" class="more" id="factNext">Başka bir bilgi ›</button></div></div>
    <div class="day" style="margin-top:16px">📜 Kronoloji</div><div class="tl">${TARIH.map((x) => `<div><b>${esc(x[0])}</b>${esc(x[1])}</div>`).join("")}</div>`;
  bindFact();
}
function renderToday() {
  $("today").innerHTML = `<div class="daycard dq" id="dqBox" style="margin-top:18px">${qHtml()}</div>
    <div class="daycard" id="factBox">${factHtml()}<div style="text-align:right;margin-top:10px"><button type="button" class="more" id="factNext">Başka bir bilgi ›</button></div></div>`;
  bindQ();
  bindFact();
}
function bindFact() {
  $("factNext").onclick = () => {
    const p = $("factBox").querySelector(".fact"); if (p) p.classList.add("fade");
    setTimeout(() => { factI = (factI + 1) % TARIH.length; $("factBox").innerHTML = factHtml() + `<div style="text-align:right;margin-top:10px"><button type="button" class="more" id="factNext">Başka bir bilgi ›</button></div>`; bindFact(); }, 200);
  };
}

function renderList() {
  window.Rapor && Rapor.bolum(cat.replace(/<[^>]+>/g, ""));
  markSeen(cat);
  $("tfil").hidden = cat !== "Maximum" && cat !== "İşCep" && cat !== "Black" && cat !== "Kartsiz";
  renderSoon();
  if (cat === "📰 Güncel") return renderLive();
  if (cat === "🎬 Video") return renderVideo();
  if (cat === "📅 Takvim") return renderTakvim();
  if (cat === "Finans") return renderFinans();
  if (cat === "Kampanya") return renderBankaKamp();
  if (cat === "Black") {
    const fd = (d) => new Date(d + "T12:00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long" });
    $("upd").innerHTML = `🔄 Ayrıcalıklar her gün kontrol edilir, değişiklik olursa burada güncellenir${blk ? ` · son kontrol <b>${fd(blk.kontrol)}</b>` : ""}<br>Ayrıcalıklar <b>31.12.2026</b>'ya kadar geçerli`;
    if (ayr === "plus") $("upd").innerHTML = `🔄 İş Plus koşulları haftada bir isbank.com.tr ile karşılaştırılır${ipl ? ` · son kontrol <b>${fd(ipl.kontrol)}</b>` : ""}`;
    $("list").innerHTML = ayrSecHtml() + (ayr === "plus" ? isplusHtml() : blackHtml());
    $("list").querySelectorAll("[data-ayr]").forEach((b) => (b.onclick = () => { ayr = b.dataset.ayr; try { localStorage.setItem("isbankAyr", ayr); } catch (e) {} renderList(); }));
    return;
  }
  if (cat === "Soru") return renderSoru();
  if (cat === "Tarihçe") return renderTarihce();
  if (cat === "İşCep") return renderIscep();
  if (cat === "Maximum") return renderKampanyalar();
  if (cat === "KTakvim") { $("upd").textContent = "Kampanya bitiş günleri her gün kendiliğinden güncellenir"; $("list").innerHTML = campCal(); bindCal(); return; }
  if (cat === "Pazarama") { $("upd").textContent = "MaxiPuan ve MaxiMil Pazarama'da 1 puan = 1 TL"; $("list").innerHTML = pazHtml(); bindPaz(); return; }
  if (cat === "Kartsiz") { $("upd").textContent = "Kartsız ödemeye özel kampanyalar"; $("list").innerHTML = odeHtml(); bindSpecial(); return; }
  if (cat === "Medya") return renderMedya();
  if (cat === "Şubeler") return renderSubeler();
  $("upd").textContent = [kontrol ? "Son kontrol: " + fmtT(kontrol) : newsUpd ? "Son güncelleme: " + fmtT(newsUpd) : "", "seçilmiş haberler"].filter(Boolean).join(" · ");
  // Haberdeki alıntı (soz): tamamı küçük, can alıcı kısmı (vurgu) altın renkte
  const sozHtml = (h) => { const t = esc(h.soz), v = h.vurgu ? esc(h.vurgu) : "", k = h.kilit ? esc(h.kilit) : "";
    // Kilit ifade üstte büyük Georgia italik başlık; altında sözün tamamı sade, kilit ifadenin geçtiği yer ince altın alt çizgiyle
    const govde = k && t.includes(k) ? t.replace(k, `<u>${k}</u>`) : v && t.includes(v) ? t.replace(v, `<u>${v}</u>`) : t;
    return `<blockquote class="soz">${k ? `<span class="sozBas">“${k.charAt(0).toLocaleUpperCase("tr-TR") + k.slice(1)}”</span>` : ""}<span class="sozGovde">“${govde}”</span>${h.sozKim ? `<cite>${esc(h.sozKim)}</cite>` : ""}</blockquote>`; };
  const items = cat === "👔 Atamalar" ? atamaListe() : all.filter((h) => cat === "Tümü" || h.kategori === cat);
  if (!items.length) { $("list").innerHTML = cat === "👔 Atamalar" ? '<div class="empty">Son dönemde üst düzey atama haberi yok. KAP\'a düşen atama ve görev değişiklikleri burada görünür.</div>' : '<div class="empty">Bu kategoride henüz haber yok.</div>'; return; }
  let html = cat === "Tümü" ? gundemOzet() : cat === "👔 Atamalar" ? '<p class="note">👔 İş Bankası üst yönetimindeki atama ve görev değişiklikleri: KAP açıklamaları ve haberler bir arada. Habere dokununca kaynağında açılır.</p>' : "", last = "";
  for (const h of items) {
    if (h.tarih !== last) { html += `<div class="day">${esc(fmtDay(h.tarih))}</div>`; last = h.tarih; }
    html += `<a class="item" href="${esc(h.url)}" target="_blank" rel="noopener" style="--c:${color(h.kategori)}">
      <span class="tag">${esc(h.kategori)}</span>${isNew("n:" + (h.url || h.baslik)) ? '<span class="newtag">YENİ</span>' : ""}
      <b>${esc(h.baslik)}</b>
      <p>${esc(h.ozet)}</p>
      ${h.soz ? sozHtml(h) : ""}
      <div class="src">${esc(h.kaynak)}</div>
    </a>`;
  }
  $("list").innerHTML = html;
  gundemBagla();
}

(async () => {
  try {
    const d = await Ortak.json("isbank/haberler.json");
    all = (d.haberler || []).sort((a, b) => b.tarih.localeCompare(a.tarih));
    newsUpd = d.guncelleme || null;
    try {
      const c = await Ortak.json("isbank/kampanyalar.json");
      campUpd = c.guncelleme || null;
      camps = (c.kampanyalar || []).filter((k) => daysLeft(k.bitis) >= 1).sort((a, b) => a.bitis.localeCompare(b.bitis));
      camps.forEach((k) => { if (k.tur === "Puan") k.tur = "MaxiPuan"; });
    } catch (e) {}
    try {
      iscep = await Ortak.json("isbank/iscep.json");
    } catch (e) {}
    try {
      subeler = await Ortak.json("isbank/subeler.json");
    } catch (e) {}
    try {
      const h = await Ortak.json("data/haberler.json");
      // Banka hakkında olumsuz başlıklar (dava, protesto, şikâyet, arıza…) gösterilmez; veri dosyası da aynı süzgeçten geçer
      const OLUMSUZ = /protesto|eylem|yürü(?:dü|yüş)|slogan|grev|sendika|dava|mahkeme|ceza|soruşturma|gözaltı|tutukla|iddianame|skandal|şika?yet|şikâyet|mağdur|dolandır|hack|siber saldırı|sızıntı|sızdır|çöktü|erişim sorunu|arıza|kesinti(?!siz)|tepki|rüşvet|kara para|usulsüz|zimmet|haciz|icra|tazminat|işten çıkar|kovul|istifa|zarar et|çakıldı|sert düş|kriz|ihlal|suç/;
      live = ((h.cats && h.cats.isbank) || []).filter((x) => !OLUMSUZ.test((x.t || "").replace(/İ/g, "i").replace(/I/g, "ı").toLowerCase()) && !Ortak.tikTuzagi(x.t)); liveUpd = h.updated || null;
      vids = h.isbvideo || []; vidsOk = h.isbvideo_ok || null;
    } catch (e) {}
    if (!CATS.some((c) => c[0] === cat) && !MENU.some((m) => m[0] === cat) && cat !== "Finans") cat = "Tümü";
    try { fin = await Ortak.json("isbank/finans.json"); } catch (e) {}
    try { if (fin) soloElle(await Ortak.json("isbank/solo_elle.json")); } catch (e) {}
    try { KONS = await Ortak.json("isbank/konsolide.json"); } catch (e) {}
    try { OZET = await Ortak.json("isbank/solo_ozet.json"); } catch (e) {}
    try { yat = await Ortak.json("isbank/yatirimci.json"); } catch (e) {}
    try { bkamp = await Ortak.json("isbank/banka_kampanya.json"); } catch (e) {}
    try { KH = await Ortak.json("isbank/kampanya_hepsi.json"); } catch (e) {}
    try { blk = await Ortak.json("isbank/black.json"); } catch (e) {}
    try { ipl = await Ortak.json("isbank/isplus.json"); } catch (e) {}
    try { MED = await Ortak.json("isbank/medya.json"); } catch (e) {}
    try { kontrol = (await Ortak.json("isbank/kontrol.json")).son_kontrol; } catch (e) {}
    try { ppkJ = await Ortak.json("data/ppk.json"); } catch (e) {}
    seenInit();
    // Video sekmesi sonradan eklendi: eski ziyaretçide 1 haftadan eski videolar okunmuş sayılsın
    if (!SEEN._yv) { vids.forEach((x) => { if (!x.d || (Date.now() - new Date(x.d)) / 864e5 > 7) SEEN["y:" + x.u] = 1; }); SEEN._yv = 1; seenSave(); }
    renderList(); renderChips(); ilkCizim = false;
    if (kGit && cat === "Maximum" && $("kGovde")) setTimeout(() => bolumeGit($("kGovde")), 60);
    if (kTakGit && cat === "KTakvim" && $("ccal")) { kTakGit = false; setTimeout(() => bolumeGit($("ccal")), 60); }
    // Ana sayfadaki kampanya etiketlerinden gelinse de sayfa baştan açılır: İş Bankası Gündemi menüsü atlanmaz, Kampanyalar seçili hazır bekler
  } catch (e) {
    Ortak.hata("list", { ne: "İş Bankası gündemi" });
  }
})();

// Satır içi olay yerine (15 Aralık 2026): sayfanın güvenlik kuralı satır içi kodu çalıştırmaz; "Atatürk ve İş Bankası" kartı buradan açılır.
document.addEventListener("click", (e) => { const k = e.target.closest && e.target.closest("[data-ata-oyna]"); if (k && typeof ataOyna === "function") ataOyna(true); });
