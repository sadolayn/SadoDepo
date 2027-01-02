// Google Apps Script web uygulaması adresi (kurulumdan sonra doldurulur)
const ENDPOINT = "https://script.google.com/macros/s/AKfycbzpXXh8_spElgVjX-6jC45ZAgXnTdIWYhBY_k_79rAeGZo2u-UbtndgzAXuf4sYkxg/exec";
// Kalan yer sayacı (Apps Script 'count' sürümü dağıtılınca görünür; yoksa sessizce gizli kalır)
(async function yerSay() {
  try {
    const j = await (await fetch(ENDPOINT + "?action=count")).json();
    if (!j || !j.ok || typeof j.left !== "number") return;
    const el = document.getElementById("yer"), pct = Math.min(100, (j.active / j.max) * 100);
    document.getElementById("yerN").textContent = j.left;
    el.hidden = false; setTimeout(() => (document.getElementById("yerBar").style.width = pct + "%"), 80);
    if (j.left === 0) { el.classList.add("dolu"); el.querySelector(".yerTop b").innerHTML = "Tüm yerler doldu"; document.getElementById("yerAlt").textContent = "Şimdilik yeni abone alınamıyor; yer açılınca burada görünecek."; }
    else if (j.left <= 15) { el.classList.add("az"); document.getElementById("yerAlt").textContent = `Kontenjanda ${j.left} yer kaldı.`; }
  } catch (e) {}
})();

const $ = (x) => document.getElementById(x);
const esc = Ortak.esc; // ortak.js
const MAX = 10;
const SUGG = ["iş bankası", "yapay zeka", "TCMB faiz", "konut kredisi", "Maximum kampanya", "borsa istanbul", "altın fiyatları", "enflasyon", "KOBİ kredisi"];
let kws = [];
try { kws = JSON.parse(localStorage.getItem("alerts_kws") || "[]"); } catch (e) {}
try { $("email").value = localStorage.getItem("alerts_email") || ""; } catch (e) {}

function save() {
  try { localStorage.setItem("alerts_kws", JSON.stringify(kws)); localStorage.setItem("alerts_email", $("email").value.trim()); } catch (e) {}
}

const STOP = new Set("bana beni bize sana bir bu şu o şunu bunu ve ile ya da veya de da ki mi mu mı mü için gibi kadar daha en çok az gönder gönderir gönderin yolla yollar at bildir göster söyle istiyorum isterim lütfen haber haberi haberleri hakkında ilgili olan olanlar saat saatteki saatindeki dünkü bugünkü bugün dün yarın sabah akşam her deki daki teki taki değeri değerini fiyatı fiyatını son şey şeyler nedir ne nasıl".split(" "));
function cumleAyikla(t) {
  const words = t.toLocaleLowerCase("tr").replace(/[^\p{L}\p{N}\s-]/gu, " ").split(/\s+/).filter(Boolean);
  const kok = (w) => { const m = w.match(/^(.{3,}?)(daki|deki|taki|teki|ların|lerin|ları|leri|nın|nin|nun|nün|dan|den|tan|ten|da|de|ta|te)$/); return m ? m[1] : w; };
  const K = []; words.forEach((w, i) => { if (w.length > 2 && !STOP.has(w) && !/^\d+([.:]\d+)?$/.test(w)) { const k = kok(w); if (!STOP.has(k)) K.push({ w: k, o: w, i }); } });
  // "döviz sepeti", "konut kredisi" gibi tamlamaları birlikte tut
  const tamlama = (a, b) => b.i === a.i + 1 && a.w === a.o && b.w === b.o && /[ıiuü]$/.test(b.o) && !/ki$/.test(b.o);
  const out = []; for (let j = 0; j < K.length; j++) { const n = K[j + 1]; if (n && tamlama(K[j], n)) { out.push(K[j].w + " " + n.w); j++; } else out.push(K[j].w); }
  return [...new Set(out)].slice(0, 5);
}
function cumleGoster(t) {
  const k = cumleAyikla(t), el = $("cumle");
  if (!k.length) { el.hidden = true; return; }
  const fiyat = /döviz|dolar|euro|altın|kur|borsa|hisse|kağıt|bist|fiyat|değer/i.test(t);
  el.innerHTML = `<b>🧠 Cümleni anladım.</b> Haberlerde şunları arayayım mı? Dokunarak ekle:<div class="cw">${k.map((w) => `<button type="button" data-c="${esc(w)}">+ ${esc(w)}</button>`).join("")}</div><small>Bülten haber bağlantısı gönderir; belirli bir saatteki kur ya da hisse değerini göndermez.${fiyat ? ' Günlük döviz ve altın için <a href="piyasa.html">💱 Döviz &amp; Altın</a> sayfasına bak.' : ""}</small>`;
  el.hidden = false;
}
function blipsCiz() {
  const B = $("blips"); if (!B) return;
  const L = kws.length ? kws.slice(0, 6) : ["iş bankası", "faiz", "altın"];
  B.innerHTML = L.map((k, i) => { const A = [-90, 90, -140, 140, -40, 40], a = A[i % 6] * Math.PI / 180, rr = 38; return `<span class="blip" style="left:${50 + Math.cos(a) * rr}%;top:${50 + Math.sin(a) * rr}%;animation-delay:${(i * 0.5) % 3.2}s">${esc(k.length > 14 ? k.slice(0, 13) + "…" : k)}</span>`; }).join("");
}
function bildirimGoster() {
  const el = $("bildirim"); if (!kws.length) { el.hidden = true; return; }
  $("biTx").innerHTML = `☀️ Günaydın! <b style="display:inline;color:#f3dca8;font-size:12.5px">${esc(kws[0])}</b>${kws.length > 1 ? ` ve ${kws.length - 1} kelimen daha` : ""} için yeni haberler seni bekliyor.`;
  if (el.hidden) { el.hidden = false; } else { el.style.animation = "none"; void el.offsetWidth; el.style.animation = ""; }
}
// Şeride dokununca gundem.html#haberler açılır; İş Bankası başlıkları orada da aynı süzgeçten geçer, akan her haber sayfada bulunur
(async function ticker() {
  try {
    const d = await Ortak.json("data/haberler.json");
    const L = [...(d.cats.gundem || []).slice(0, 6), ...(d.cats.ekonomi || []).slice(0, 4), ...(d.cats.isbank || []).filter((x) => !Ortak.tikTuzagi(x.t)).slice(0, 3)];
    if (L.length) { $("tk").innerHTML = L.map((x) => esc(x.t)).join("<b>◆</b>"); $("tk").style.animationDuration = Math.max(40, L.length * 7) + "s"; }
  } catch (e) { $("tk").textContent = "Gündem birazdan burada akacak…"; }
})();

function render() {
  $("chips").innerHTML = kws.map((k, i) =>
    `<span class="chip">${esc(k)}<button data-i="${i}" aria-label="Kaldır">✕</button></span>`).join("");
  const low = kws.map((k) => k.toLocaleLowerCase("tr"));
  $("sugg").innerHTML = kws.length >= MAX ? "" :
    SUGG.filter((s) => !low.includes(s.toLocaleLowerCase("tr")))
      .map((s) => `<button data-s="${esc(s)}">+ ${esc(s)}</button>`).join("");
  $("add").disabled = kws.length >= MAX;
  blipsCiz(); bildirimGoster(); if (typeof renderPush === "function") renderPush(); if (typeof abCiz === "function") abCiz();
  const live = !!ENDPOINT;
  $("setupNote").style.display = live ? "none" : "block";
  $("preview").disabled = !live || !kws.length;
  $("sub").disabled = !live || !kws.length;
}

function addKw(v) {
  v = String(v || "").replace(/\s+/g, " ").trim();
  if (v.length < 2) return;
  if (kws.length >= MAX) return show("bad", "En fazla 10 kelime ekleyebilirsin.");
  if (kws.some((k) => k.toLocaleLowerCase("tr") === v.toLocaleLowerCase("tr"))) return;
  kws.push(v.slice(0, 60));
  save(); render();
  if (v.replace(/"/g, "").length <= 2) show("info", `"${v}" çok kısa; içinde bu harfler geçen alakasız haberler de gelebilir. Daha uzun bir kelime ya da ifade yazmanı öneririm.`);
}

function show(type, text) {
  const m = $("msg");
  m.className = "msg " + type;
  m.textContent = text;
}

$("add").onclick = () => {
  const v = $("kw").value.trim();
  if (v.split(/\s+/).length >= 4 && !/^".*"$/.test(v)) { cumleGoster(v); $("kw").value = ""; return; } // cümle: kelimeleri öner
  $("cumle").hidden = true; addKw(v); $("kw").value = ""; $("kw").focus();
};
$("cumle").onclick = (e) => { const b = e.target.closest("button[data-c]"); if (!b) return; addKw(b.dataset.c); b.remove(); if (!$("cumle").querySelector("button[data-c]")) $("cumle").hidden = true; };
$("kw").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); $("add").click(); } });
$("chips").onclick = (e) => { const b = e.target.closest("button[data-i]"); if (b) { kws.splice(+b.dataset.i, 1); save(); render(); } };
$("sugg").onclick = (e) => { const b = e.target.closest("button[data-s]"); if (b) addKw(b.dataset.s); };
$("email").addEventListener("change", save);

function ago(ts) {
  const m = Math.round((Date.now() - ts) / 60000);
  if (m < 60) return m + " dk önce";
  return Math.round(m / 60) + " saat önce";
}

$("preview").onclick = async () => {
  const b = $("preview");
  b.disabled = true; b.textContent = "Yükleniyor…";
  try {
    const r = await fetch(ENDPOINT + "?action=preview&q=" + encodeURIComponent(kws.join(",")));
    const j = await r.json();
    if (!j.ok) throw new Error(j.msg || "hata");
    let html = "";
    for (const s of j.results) {
      html += `<h3>${esc(s.kw)}</h3>`;
      html += s.items.length
        ? s.items.map((it) => `<a class="news" href="${esc(it.link)}" target="_blank" rel="noopener"><b>${esc(it.title)}</b><span>${esc(it.source)} · ${ago(it.ts)}</span></a>`).join("")
        : `<div class="none">Son 24 saatte haber yok.</div>`;
    }
    $("pv").innerHTML = `<div style="font-size:12px;color:var(--muted);margin-bottom:8px">${window.__bugun ? "☀️ Bugünkü haberlerin · son 24 saat" : "Bir sonraki e-postanın önizlemesi · son 24 saat"}</div>` + html;
    $("pv").style.display = "block";
    $("pv").scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (e) {
    show("bad", "Önizleme alınamadı, biraz sonra tekrar dene.");
  } finally {
    b.textContent = "👀 Önizle"; render();
  }
};

$("sub").onclick = async () => {
  const email = $("email").value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return show("bad", "Geçerli bir e-posta adresi gir.");
  save();
  const b = $("sub");
  b.disabled = true; b.textContent = "Gönderiliyor…";
  try {
    const r = await fetch(ENDPOINT, { method: "POST", body: JSON.stringify({ action: "subscribe", email, keywords: kws }) });
    const j = await r.json();
    show(j.ok ? "ok" : "bad", (j.ok ? "📧 " : "") + j.msg + (j.ok ? " Gelmezse spam / gereksiz klasörüne de bak." : ""));
    if (j.ok) aboneKaydet(email, "");
  } catch (e) {
    show("bad", "Bağlantı hatası, biraz sonra tekrar dene.");
  } finally {
    b.textContent = "🔔 Abone ol"; render();
  }
};


// ================= Bu cihazdaki aboneliklerim =================
// Abone olunca e-posta ve gizli "durum anahtarı" yalnızca bu cihazda saklanır; durum sunucuya bu anahtarla sorulur.
const ABK = "alertsAbonelik";
const abOku = () => { try { return JSON.parse(localStorage.getItem(ABK) || "[]") || []; } catch (e) { return []; } };
const abYaz = (L) => { try { localStorage.setItem(ABK, JSON.stringify(L.slice(0, 3))); } catch (e) {} };
function aboneKaydet(email, s) {
  const eski = abOku().find((x) => x.email === email.toLowerCase());
  const L = abOku().filter((x) => x.email !== email.toLowerCase());
  L.unshift({ email: email.toLowerCase(), s: s || (eski && eski.s) || "", t: Date.now(), kws: kws.slice() });
  abYaz(L); abGoster();
}
const abTarih = (iso) => { if (!iso) return ""; const d = new Date(iso); return d.toLocaleDateString("tr-TR", { day: "numeric", month: "long" }) + " " + d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }); };
// Radardaki kelimeler e-postadakinden farklıysa söylenir: e-posta kelimeleri ancak "Abone ol" + onay bağlantısıyla değişir
const ayniKw = (a, b) => { const n = (L) => L.map((k) => String(k).trim().toLocaleLowerCase("tr")).filter(Boolean).sort().join("|"); return n(a) === n(b); };
let abSon = [];
function abCiz() {
  const L = abOku(), box = $("abon");
  if (!box) return;
  if (!L.length) { box.innerHTML = ""; return; }
  const satir = (x, d) => {
    let cls = "wait", ic = "⏳", durum = "Onay bekleniyor", alt = "E-postandaki <b>Aboneliği onayla</b> bağlantısına tıkla. Gelmediyse spam / gereksiz klasörüne bak.";
    if (d && d.ok) {
      if (d.status === "active") {
        cls = "ok"; ic = "✅"; durum = "Abonelik aktif"; alt = `E-postadaki kelimeler: ${esc(d.keywords.split(" | ").join(", "))}<br>Her sabah 10:00'da, kelimelerine uyan <b>yeni haber varsa</b> özet gelir; haber yoksa o gün e-posta gelmez.`;
        if (d.pending) alt += `<span class="abFark">⏳ <b>Onay bekleyen yeni kelimeler:</b> ${esc(d.pending.split(" | ").join(", "))}<br>E-postandaki <b>Aboneliği onayla</b> bağlantısına tıklayınca geçerli olur; o zamana kadar bülten eski kelimelerle gelir.</span>`;
        else if (kws.length && !ayniKw(kws, d.keywords.split(" | "))) alt += `<span class="abFark">✏️ Radardaki kelimelerin bu e-postadakinden farklı. Sayfada kelime değiştirmek e-postayı değiştirmez.<button type="button" class="abG" data-guncel="${esc(x.email)}">📧 E-postayı da yeni kelimelerle güncelle</button>Sonra gelen onay e-postasındaki <b>Aboneliği onayla</b> bağlantısına tıkla.</span>`;
      }
      else if (d.status === "unsub") { cls = "off"; ic = "🚫"; durum = "Abonelikten çıkıldı"; alt = "Yeniden abone olmak için yukarıdan kelimelerini seçip <b>Abone ol</b>'a bas."; }
    } else if (!x.s) { alt = "E-postana gelen bağlantıyı (<b>Aboneliği onayla</b> ya da <b>Aboneliğimi bu cihazda göster</b>) <b>bu cihazda</b> açınca durumun burada görünür. Gelmediyse spam / gereksiz klasörüne bak."; durum = "E-posta bekleniyor"; ic = "📬"; }
    return `<div class="ab ${cls}"><i>${ic}</i><div><b>${esc(x.email)}</b><span><b style="display:inline;font-size:12.5px">${durum}</b> · ${alt}</span>${d && d.lastSent ? `<small>📨 Son gönderim: ${abTarih(d.lastSent)}</small>` : ""}</div><button type="button" data-sil="${esc(x.email)}" title="Bu cihazdan listeden kaldır">✕</button></div>`;
  };
  box.innerHTML = `<div class="abon"><h4>📬 BU CİHAZDAKİ ABONELİKLERİN</h4>${L.map((x) => satir(x, abSon.find((y) => y.email === x.email)?.d || null)).join("")}</div>`;
  box.querySelectorAll("[data-sil]").forEach((b) => (b.onclick = () => { abYaz(abOku().filter((x) => x.email !== b.dataset.sil)); abGoster(); }));
  box.querySelectorAll("[data-guncel]").forEach((b) => (b.onclick = () => { $("email").value = b.dataset.guncel; $("sub").click(); }));
}
async function abGoster() {
  abCiz();
  const L = abOku();
  if (!L.length) return;
  const D = await Promise.all(L.map((x) => x.s ? fetch(ENDPOINT + "?action=status&s=" + encodeURIComponent(x.s)).then((r) => r.json()).catch(() => null) : null));
  abSon = L.map((x, i) => ({ email: x.email, d: D[i] }));
  abCiz();
}
// E-postadaki "aboneliğimi göster" bağlantısıyla gelindiyse: bu cihaza kaydet, adresi temizle
(() => {
  const h = location.hash; if (!h.startsWith("#abone=")) return;
  const q = new URLSearchParams(h.slice(1)), s = q.get("abone") || "", e = (q.get("e") || "").toLowerCase();
  history.replaceState(null, "", location.pathname + location.search);
  if (s.length >= 20 && e) { aboneKaydet(e, s); setTimeout(() => { const b = $("abon"); if (b) b.scrollIntoView({ behavior: "smooth", block: "center" }); }, 400); }
})();
abGoster();

// ================= Telefon bildirimi (Firebase Cloud Messaging) =================
// Firebase web uygulaması ayarları: herkese açık değerlerdir (gizli anahtar değil). Gönderim yetkisi yalnızca Apps Script'te.
const PUSH_CFG = { apiKey: "AIzaSyDlLWBagQvPVm_F_xayPxJOhw8j4rTT_Vo", authDomain: "sadolaynsadosan.firebaseapp.com", projectId: "sadolaynsadosan", storageBucket: "sadolaynsadosan.firebasestorage.app", messagingSenderId: "419246770155", appId: "1:419246770155:web:67ade6242b622825bc7bae" };
const VAPID = "BHtNxc8Si6BUwAmP7Onwmdzoc0SK5XOtRnQ4nNditxWF_P7_WD6t51jKcRo7sz7uuHYnhcnfwuEGjeGlVrWVk9Q";
// 22 Kasım 2026: Firebase 13.4.0; CDN'den yüklenemezse eski sürüm denenir (iki parça hep aynı sürümden)
const FBV = ["13.4.0", "10.12.2"];
async function fbYukle(...m) { let son; for (const v of FBV) { try { return await Promise.all(m.map((x) => import(`https://www.gstatic.com/firebasejs/${v}/firebase-${x}.js`))); } catch (e) { son = e; } } throw son; }
const P = {
  ios: /iphone|ipad|ipod/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1),
  standalone: window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true,
  ok: "serviceWorker" in navigator && "PushManager" in window && "Notification" in window,
  ready: () => !!(PUSH_CFG.apiKey && PUSH_CFG.appId && VAPID && ENDPOINT),
};
let pushSt = null;
try { pushSt = JSON.parse(localStorage.getItem("alerts_push") || "null"); } catch (e) {}
const pSave = () => { try { pushSt ? localStorage.setItem("alerts_push", JSON.stringify(pushSt)) : localStorage.removeItem("alerts_push"); } catch (e) {} };
const pMsg = (t, bad) => { $("pMsg").textContent = t || ""; $("pMsg").className = "pmsg" + (bad ? " bad" : ""); };
const same = (a, b) => a.length === b.length && a.every((x, i) => x.toLocaleLowerCase("tr") === String(b[i]).toLocaleLowerCase("tr"));
function renderPush() {
  const B = $("pBody"), on = !!(pushSt && pushSt.token);
  $("pIc").classList.toggle("on", on);
  if (on) {
    $("pT").innerHTML = "Bildirimler açık ✓";
    $("pS").textContent = "Her sabah 10:00'da şu kelimeler için haber varsa telefonuna bildirim gelir:";
    const diff = kws.length && !same(kws, pushSt.kws || []);
    B.innerHTML = `<div class="pk">${(pushSt.kws || []).map((k) => `<span>${esc(k)}</span>`).join("")}</div>
      ${diff ? `<div class="pdiff">✏️ Radardaki kelimelerin değişti. Bildirimler için de güncellemek ister misin?</div>` : ""}
      <div class="pb two">${diff ? `<button class="go" id="pUpd">🔄 Kelimeleri güncelle</button>` : `<button id="pTest">🧪 Deneme bildirimi</button>`}<button id="pOff">🔕 Bildirimi kapat</button></div>`;
    if ($("pUpd")) $("pUpd").onclick = () => pushOn(true);
    if ($("pTest")) $("pTest").onclick = pushTest;
    $("pOff").onclick = pushOff;
    return;
  }
  $("pT").innerHTML = 'Telefonuma bildirim gelsin<small>YENİ</small>';
  $("pS").textContent = "Her sabah 10:00'da kelimelerinle ilgili haber varsa telefonuna bildirim düşer. E-posta gerekmez.";
  if (!P.ready()) { B.innerHTML = `<div class="pb"><button disabled>⏳ Çok yakında açılıyor</button></div>`; return; }
  if (P.ios && !P.standalone) {
    B.innerHTML = `<div class="ios"><div><b>1</b><span>Safari'de alttaki ⬆️ Paylaş düğmesine dokun</span></div><div><b>2</b><span>“Ana Ekrana Ekle”yi seç</span></div><div><b>3</b><span>Ana ekrandaki Sadolayn simgesinden açıp buraya gel, “Bildirim aç”a dokun</span></div></div>
      <div class="ps" style="margin-top:8px">Apple, iPhone'da bildirimi yalnızca ana ekrana eklenmiş sitelere izin veriyor (iOS 16.4 ve sonrası).</div>`;
    return;
  }
  if (!P.ok) { B.innerHTML = `<div class="ps" style="margin-top:10px">Bu tarayıcı bildirim desteklemiyor. Android'de <b>Chrome</b> ile açmayı dene.</div>`; return; }
  if (Notification.permission === "denied") { B.innerHTML = `<div class="ps" style="margin-top:10px">🔒 Bu site için bildirimler kapalı. Tarayıcı ayarlarından (adres çubuğundaki kilit simgesi → İzinler → Bildirimler) izin verip sayfayı yenile.</div>`; return; }
  B.innerHTML = `<div class="pb"><button class="go" id="pOn" ${kws.length ? "" : "disabled"}>🔔 ${kws.length ? `Bu ${kws.length} kelimeyle bildirim aç` : "Önce yukarıya kelime ekle"}</button></div>`;
  $("pOn").onclick = () => pushOn(false);
}
async function fcmToken() {
  const reg = await navigator.serviceWorker.register("sw.js");
  await navigator.serviceWorker.ready;
  const [{ initializeApp, getApps }, { getMessaging, getToken }] = await fbYukle("app", "messaging");
  const app = getApps().find((a) => a.name === "push") || initializeApp(PUSH_CFG, "push");
  return getToken(getMessaging(app), { vapidKey: VAPID, serviceWorkerRegistration: reg });
}
async function pushOn(update) {
  if (!kws.length) return pMsg("Önce yukarıya en az bir kelime ekle.", true);
  const b = $("pOn") || $("pUpd"); if (b) { b.disabled = true; b.textContent = "Hazırlanıyor…"; }
  pMsg("");
  try {
    if (Notification.permission !== "granted") {
      const pr = await Notification.requestPermission();
      if (pr !== "granted") { pMsg("Bildirim izni verilmedi. İstersen tekrar deneyebilirsin.", true); renderPush(); return; }
    }
    const token = await fcmToken();
    if (!token) throw new Error("token");
    const j = await (await fetch(ENDPOINT, { method: "POST", body: JSON.stringify({ action: "push_sub", token, keywords: kws, os: P.ios ? "ios" : /android/i.test(navigator.userAgent) ? "android" : "diger" }) })).json();
    if (!j.ok) throw new Error(j.msg || "hata");
    if (pushSt && pushSt.token && pushSt.token !== token) fetch(ENDPOINT, { method: "POST", body: JSON.stringify({ action: "push_unsub", token: pushSt.token }) }).catch(() => {});
    pushSt = { token, kws: kws.slice(), t: Date.now() }; pSave();
    renderPush();
    pMsg(update ? "Kelimeler güncellendi ✓" : "🎉 Bildirimler açıldı! Bir deneme bildirimi gönderiyorum…");
    if (!update) setTimeout(pushTest, 600);
  } catch (e) {
    const m = String(e && e.message || e);
    pMsg(/msg|kota|kapasite|geçersiz/i.test(m) ? m : "Bildirim açılamadı. Sayfayı yenileyip tekrar dene; olmazsa Chrome ile dene.", true);
    renderPush();
  }
}
async function pushTest() {
  if (!pushSt) return;
  const b = $("pTest"); if (b) { b.disabled = true; b.textContent = "Gönderiliyor…"; }
  try {
    const j = await (await fetch(ENDPOINT, { method: "POST", body: JSON.stringify({ action: "push_test", token: pushSt.token }) })).json();
    pMsg(j.ok ? "📨 Deneme bildirimi gönderildi; birkaç saniye içinde gelir." : j.msg || "Gönderilemedi.", !j.ok);
    if (j.gone) { pushSt = null; pSave(); renderPush(); }
  } catch (e) { pMsg("Bağlantı hatası, biraz sonra tekrar dene.", true); }
  if (b && document.body.contains(b)) { b.disabled = false; b.textContent = "🧪 Deneme bildirimi"; }
}
async function pushOff() {
  if (!pushSt) return;
  const b = $("pOff"); b.disabled = true; b.textContent = "Kapatılıyor…";
  try { await fetch(ENDPOINT, { method: "POST", body: JSON.stringify({ action: "push_unsub", token: pushSt.token }) }); } catch (e) {}
  try {
    const [{ getApps }, { getMessaging, deleteToken }] = await fbYukle("app", "messaging");
    const app = getApps().find((a) => a.name === "push"); if (app) await deleteToken(getMessaging(app));
  } catch (e) {}
  pushSt = null; pSave(); renderPush(); pMsg("Bildirimler kapatıldı. İstediğin zaman yeniden açabilirsin.");
}
// 🔔 Fiyat alarmı için bildirim izni (22 Kasım 2026): Döviz & Emtia'daki "Bildirime izin ver" bağlantısı buraya gelir.
// Yalnızca bu cihazın bildirim anahtarı alınır ve cihazda saklanır ("kurAlarmToken"); kelime aboneliği açılmaz, e-posta istenmez.
if (location.hash === "#fiyat-alarmi") addEventListener("load", () => {
  const d = document.createElement("div");
  d.style.cssText = "position:fixed;inset:0;z-index:200;background:rgba(0,0,0,.72);display:flex;align-items:flex-end;justify-content:center;padding:14px";
  d.innerHTML = `<div role="dialog" aria-modal="true" aria-labelledby="faB" style="width:100%;max-width:440px;background:#0d0d0d;border:1px solid #5a4320;border-radius:20px;padding:18px 16px 14px;color:#ddd;font:14px/1.5 system-ui,-apple-system,'Segoe UI',sans-serif">
    <div style="font-size:30px;line-height:1">🔔</div><b id="faB" style="display:block;margin:6px 0 4px;font:italic 700 19px Georgia,'Times New Roman',serif;color:#f3d38a">Fiyat alarmı bildirimi</b>
    <div style="color:#bbb;font-size:13.5px">Kurduğun seviye gelince telefonuna bildirim gelsin. Bunun için tarayıcı bir kez izin soracak. Ad, e-posta ya da konum istenmez.</div>
    <div id="faM" style="font-size:13px;color:#ffab95;margin-top:8px"></div>
    <div style="display:flex;gap:8px;margin-top:12px"><button type="button" id="faE" style="flex:1;min-height:46px;border:0;border-radius:13px;background:linear-gradient(160deg,#f3d38a,#e0a24f);color:#1a1205;font:700 14.5px system-ui,sans-serif">🔔 İzin ver</button>
    <button type="button" id="faV" style="min-height:46px;padding:0 16px;border-radius:13px;border:1px solid #333;background:transparent;color:#bbb;font:600 14px system-ui,sans-serif">Vazgeç</button></div></div>`;
  if (matchMedia("(min-width: 720px)").matches) d.style.alignItems = "center"; // geniş ekranda ortada (25 Kasım 2026)
  document.body.appendChild(d);
  const geri = () => location.replace("piyasa.html#alarm"), m = (t) => { $("faM").textContent = t; };
  $("faV").onclick = geri;
  $("faE").onclick = async () => {
    if (P.ios && !P.standalone) return m("iPhone'da bildirim için önce siteyi ana ekrana ekle (Paylaş → Ana Ekrana Ekle), sonra oradan aç.");
    if (!P.ok || !P.ready()) return m("Bu tarayıcı bildirim desteklemiyor. Android'de Chrome ile dene.");
    $("faE").disabled = true; $("faE").textContent = "Hazırlanıyor…";
    try {
      if (Notification.permission !== "granted" && (await Notification.requestPermission()) !== "granted") { m("İzin verilmedi. Alarm yine de siteyi açtığında görünür."); $("faE").disabled = false; $("faE").textContent = "🔔 İzin ver"; return; }
      const t = await fcmToken(); if (!t) throw new Error("token");
      try { localStorage.setItem("kurAlarmToken", t); } catch (e) {}
      $("faE").textContent = "✓ Tamam"; setTimeout(geri, 500);
    } catch (e) { m("Bildirim açılamadı; sayfayı yenileyip tekrar dene."); $("faE").disabled = false; $("faE").textContent = "🔔 İzin ver"; }
  };
});
// Bildirime dokununca: bugünün haberlerini göster
if (location.hash === "#bugun") {
  if (pushSt && pushSt.kws && pushSt.kws.length) kws = pushSt.kws.slice();
  window.__bugun = true;
  addEventListener("load", () => setTimeout(() => { if (kws.length && ENDPOINT) $("preview").click(); }, 300));
}
render();
