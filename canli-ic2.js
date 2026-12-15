const FB_DB = "https://sadolaynsadosan-default-rtdb.europe-west1.firebasedatabase.app", FBV = ["13.4.0", "10.12.2"]; // 22 Kasım 2026: 13.4.0, yüklenemezse eski
async function fbYukle(...m) { let son; for (const v of FBV) { try { return await Promise.all(m.map((x) => import(`https://www.gstatic.com/firebasejs/${v}/firebase-${x}.js`))); } catch (e) { son = e; } } throw son; }
const $ = (id) => document.getElementById(id);
const AD = { index: "🏠 Ana sayfa", isbank: "🏛️ İş Bankası Gündemi", banka: "🏦 Bankacılık", hesap: "🧮 Hesaplamalar", gunce: "📒 Günce", gazete: "📜 Resmî Gazete", haberler: "📰 Güncel Haberler", oyunlar: "🎲 Oyunlar", batak: "♠️ Batak", king: "👑 King", tavla: "🎯 Tavla", solitaire: "🃏 Solitaire", pilot: "✈️ UçUç", tahmin: "🔢 Asal Tahmin", bilmece: "🧩 Sayı Bilmecesi", balayi: "💞 Balayı", hava: "🌤️ Hava", takvim: "📅 Takvim", yakin: "📍 En Yakınımda", piyasa: "💱 Döviz & Emtia", alerts: "🔔 Sadolayn Alerts" };
// "Beni sayma" iki sayaca da uygulanır: canlı/tekil sayaç (canli_ben) ve GoatCounter sayfa raporu (skipgc = "t" görünce saymaz)
const benSay = (ben) => { try { localStorage.setItem("canli_ben", ben ? "1" : "0"); if (ben) localStorage.setItem("skipgc", "t"); else localStorage.removeItem("skipgc"); } catch (e) {} };
try { if (localStorage.getItem("canli_ben") === null) localStorage.setItem("canli_ben", "1"); benSay(localStorage.getItem("canli_ben") === "1"); $("ben").checked = localStorage.getItem("canli_ben") === "1"; } catch (e) {}
$("ben").onchange = () => benSay($("ben").checked);
const gunOf = (ms) => new Date(ms + 3 * 3600e3).toISOString().slice(0, 10);
// Resmî tatiller (takvim.html ile aynı): tatil olan haftada ziyaretçi düşer, karşılaştırmada not düşülür
const TATIL_SABIT = { "01-01": "Yılbaşı", "04-23": "23 Nisan", "05-01": "1 Mayıs", "05-19": "19 Mayıs", "07-15": "15 Temmuz", "08-30": "30 Ağustos", "10-28": "Cumhuriyet Bayramı", "10-29": "Cumhuriyet Bayramı" };
const TATIL_DINI = { "Ramazan Bayramı": ["2026-03-19", "2026-03-22", "2027-03-08", "2027-03-11", "2028-02-25", "2028-02-28"], "Kurban Bayramı": ["2026-05-26", "2026-05-30", "2027-05-15", "2027-05-19", "2028-05-04", "2028-05-08"] };
const tatil = (k) => TATIL_SABIT[k.slice(5)] || Object.keys(TATIL_DINI).find((ad) => { const t = TATIL_DINI[ad]; for (let i = 0; i < t.length; i += 2) if (k >= t[i] && k <= t[i + 1]) return true; return false; }) || "";
// "Başından beri": sayacın ilk kaydettiği günden bugüne her gün (boş günler 0)
function tumu(G) {
  const K = Object.keys(G).filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k) && k >= "2026-10-01").sort(); // sayaç Ekim 2026'da başladı; daha eski (sahte) anahtar grafiği kilitlemesin
  if (!K.length) return;
  const bugun = gunOf(Date.now()), L = [];
  for (let t = Date.parse(K[0] + "T12:00:00Z"); ; t += 864e5) { const k = new Date(t).toISOString().slice(0, 10); if (k > bugun) break; L.push([k, Math.max(0, Math.floor(Number(G[k]) || 0))]); }
  const top = L.reduce((a, b) => a + b[1], 0), tam = L.filter((x) => x[0] !== bugun), ort = tam.length ? Math.round(tam.reduce((a, b) => a + b[1], 0) / tam.length) : 0;
  const rek = L.reduce((a, b) => (b[1] > a[1] ? b : a)), mx = Math.max(1, rek[1]);
  const uzun = (k) => new Date(k + "T12:00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long" });
  $("tum3").innerHTML = `<span><b>${top.toLocaleString("tr-TR")}</b>toplam ziyaret</span><span><b>${ort}</b>günlük ortalama</span><span><b>${rek[1]}</b>en kalabalık gün<br>${uzun(rek[0])}</span>`;
  $("tumG").innerHTML = L.map(([k, v], i) => { const g = +k.slice(8), ay = i === 0 || g === 1; return `<div class="${k === bugun ? "today" : ""}${k === rek[0] ? " rek" : ""}${ay ? " ay" : ""}"><em>${v}</em><i style="height:${(v / mx) * 100}%"></i><small>${ay ? new Date(k + "T12:00:00").toLocaleDateString("tr-TR", { month: "short" }) : g}</small></div>`; }).join("");
  // Ay adına göre ayrılma eki (TDK ünlü uyumu ve ünsüz benzeşmesi): Ocak'tan, Nisan'dan, Eylül'den…
  const ayEk = (k) => ["tan", "tan", "tan", "dan", "tan", "dan", "dan", "tan", "den", "den", "dan", "tan"][+k.slice(5, 7) - 1];
  $("tumNote").textContent = `${uzun(K[0])}'${ayEk(K[0])} bu yana ${L.length} gün. Grafiği sağa sola kaydırabilirsin; yeşil çubuk bugün, altın sayı en kalabalık gün.`;
  $("tumKart").hidden = false;
  requestAnimationFrame(() => { $("tumG").scrollLeft = $("tumG").scrollWidth; });
}
try {
  const [{ initializeApp }, { getDatabase, ref, onValue }] = await fbYukle("app", "database");
  const db = getDatabase(initializeApp({ databaseURL: FB_DB }));
  let son = null;
  onValue(ref(db, "online"), (snap) => {
    const now = Date.now(), L = Object.values(snap.val() || {}).filter((x) => x && x.t && now - x.t < 10 * 60e3);
    const n = L.length;
    if (son !== null && n !== son) { $("n").classList.add("bump"); setTimeout(() => $("n").classList.remove("bump"), 250); }
    son = n; $("n").textContent = n;
    $("nSub").textContent = n ? `son güncelleme ${new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}` : "şu an kimse yok · gelen olunca burada belirir";
    $("mob").textContent = L.filter((x) => x.d === "m").length; $("pc").textContent = L.filter((x) => x.d === "d").length;
    // Veritabanına herkes yazabildiği için sayfa adı yalnızca harf/rakam olarak kabul edilir (araya kod sokulamasın)
    const c = {}; L.forEach((x) => { const p = String(x.p || "").replace(/[^a-z0-9_-]/gi, "").slice(0, 30) || "?"; c[p] = (c[p] || 0) + 1; });
    const S = Object.entries(c).sort((a, b) => b[1] - a[1]), mx = S.length ? S[0][1] : 1;
    $("pages").innerHTML = S.length ? S.map(([p, k]) => `<div class="row"><span>${AD[p] || "📄 " + p}</span><b>${k}</b><div class="bar"><i style="width:${(k / mx) * 100}%"></i></div></div>`).join("") : '<div class="empty">Şu an kimse yok</div>';
  }, (e) => { $("nSub").innerHTML = '<span class="err">Okuma izni yok: Firebase kurallarını yapıştırdın mı?</span>'; });
  onValue(ref(db, "gun"), (snap) => {
    const G = snap.val() || {}, D = [], say = (i) => Math.max(0, Math.floor(Number(G[gunOf(Date.now() - i * 864e5)]) || 0));
    for (let i = 6; i >= 0; i--) { const k = gunOf(Date.now() - i * 864e5); D.push([k, say(i), say(i + 7)]); }
    const mx = Math.max(1, ...D.map((x) => x[1])), bugun = gunOf(Date.now());
    $("days").innerHTML = D.map(([k, v, g]) => `<div class="${k === bugun ? "today" : ""}"><em>${v}</em><i style="height:${(v / mx) * 100}%"></i>${k === bugun ? "Bugün" : new Date(k + "T12:00:00").toLocaleDateString("tr-TR", { weekday: "short" })}<small>${g}</small></div>`).join("");
    tumu(G);
    const top = D.reduce((a, b) => a + b[1], 0);
    $("gunNote").textContent = `Son 7 günde toplam ${top} tekil ziyaret (her cihaz günde bir kez sayılır). Çubukların altındaki gri sayı geçen haftanın aynı günü.`;
    // Geçen haftayla karşılaştırma: bugün bitmediği için dünden geriye 7 tam gün; ayrıca son 4 haftanın toplamı
    const H = [0, 1, 2, 3].map((h) => { let t = 0, tt = ""; for (let i = 1 + h * 7; i <= 7 + h * 7; i++) { t += say(i); const k = gunOf(Date.now() - i * 864e5); if (!tt) tt = tatil(k); } return { t, tt, bas: gunOf(Date.now() - (7 + h * 7) * 864e5), bit: gunOf(Date.now() - (1 + h * 7) * 864e5) }; });
    const [bu, once] = H, fark = once.t ? Math.round(((bu.t - once.t) / once.t) * 100) : null;
    const kisa = (k) => new Date(k + "T12:00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "short" });
    if (fark === null) { $("kars").innerHTML = ""; return; }
    const yon = Math.abs(fark) < 3 ? ["", "≈", "geçen haftayla <b>aynı</b>"] : fark > 0 ? ["up", "📈", `geçen haftadan <b>%${fark} fazla</b>`] : ["down", "📉", `geçen haftadan <b>%${-fark} az</b>`];
    const tt = bu.tt || once.tt;
    $("kars").innerHTML = `<div class="kars ${yon[0]}">${yon[1]} Son 7 tam gün ${yon[2]}<p>${bu.t} kişi (${kisa(bu.bas)}–${kisa(bu.bit)}) · önceki 7 gün ${once.t} kişi. Bugün bitmediği için hesaba katılmaz.${tt ? ` 🎉 Karşılaştırılan günlerde ${tt} tatili var; tatil olan haftada sayının düşük olması doğal.` : ""}</p></div>`
      + (H.every((x) => x.t) ? `<div class="hafta">${H.slice().reverse().map((x, i) => `<span class="${i === 3 ? "son" : ""}"><b>${x.t}</b>${kisa(x.bas)}–${kisa(x.bit)}</span>`).join("")}</div><p class="note" style="margin:6px 0 0">Son 4 haftanın toplamları (7'şer tam gün, soldan sağa eskiden yeniye).</p>` : "");
  });
} catch (e) { $("nSub").innerHTML = '<span class="err">Canlı servise bağlanılamadı.</span>'; }
