const $ = (x) => document.getElementById(x);
const esc = Ortak.esc; // ortak.js
const fmtDate = (d) => new Date(d + "T12:00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric", weekday: "long" });
let dates = [];

// TDK: "Resmî Gazete" (şapkalı î). Günlük özetler ve kurum duyuruları sitenin kendi metni; gösterirken düzeltilir.
// Haber sitelerinin başlıkları ("kaynaklar") ve adresler olduğu gibi kalır (25 Kasım 2026).
const tdk = (o, k) => typeof o === "string" ? (k === "url" ? o : o.replace(/\bResmi Gazete/g, "Resmî Gazete"))
  : Array.isArray(o) ? o.map((x) => tdk(x, k))
  : o && typeof o === "object" ? Object.fromEntries(Object.entries(o).map(([a, v]) => [a, a === "kaynaklar" ? v : tdk(v, a)])) : o;
const getJSON = (url) => Ortak.json(url).then((j) => (/^gazete\/(\d{4}-\d\d-\d\d|duyurular)\.json$/.test(url) ? tdk(j) : j));

const fmtTime = (iso) => { const d = new Date(iso); return isNaN(d) ? iso : d.toLocaleString("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }); };
// Resmî tatiller, tam günler (1 Ocak 2027; bankap.js'teki listeyle aynı): o gün özet yoksa "henüz eklenmedi" yerine tatil notu çıkar
const TATIL = { "01-01": "Yılbaşı", "04-23": "23 Nisan", "05-01": "1 Mayıs", "05-19": "19 Mayıs", "07-15": "15 Temmuz", "08-30": "30 Ağustos", "10-29": "Cumhuriyet Bayramı" };
const BAYRAM = [["Ramazan Bayramı", "2027-03-09", "2027-03-11"], ["Kurban Bayramı", "2027-05-16", "2027-05-19"], ["Ramazan Bayramı", "2028-02-26", "2028-02-28"], ["Kurban Bayramı", "2028-05-05", "2028-05-08"], ["Ramazan Bayramı", "2029-02-14", "2029-02-16"], ["Kurban Bayramı", "2029-04-24", "2029-04-27"]];
const tatilAdi = (g) => (BAYRAM.find((b) => g >= b[1] && g <= b[2]) || [])[0] || TATIL[g.slice(5)] || "";
async function renderStatus() {
  let k = null; try { k = await getJSON("gazete/kontrol.json"); } catch (e) {}
  const today = todayIso(), have = dates.includes(today);
  const last = k && k.son_kontrol ? new Date(k.son_kontrol) : null;
  const ageH = last ? (Date.now() - last) / 36e5 : 99;
  $("status").innerHTML = `<span><span class="dot${ageH > 27 ? " old" : ""}"></span>Son kontrol: <b>${last ? esc(fmtTime(k.son_kontrol)) : "—"}</b></span>
    <span>Her sabah 07:00 civarı güncellenir</span>`;
  if (!have) {
    const h = new Date().getHours(), tatil = tatilAdi(today), bakildi = last && isoOf(last) === today;
    const site = `<a href="https://www.resmigazete.gov.tr/" target="_blank" rel="noopener">Resmî Gazete'nin sitesi`;
    const not = tatil && bakildi ? `🎈 Bugün resmî tatil (${esc(tatil)}), sabahki kontrolde Resmî Gazete yayımlanmamıştı. Gün içinde sayı çıkarsa özeti buraya eklenir. ${site}</a>`
      : tatil ? `🎈 Bugün resmî tatil (${esc(tatil)}). Resmî Gazete genel tatil günlerinde olağan sayı çıkarmıyor; çıkarsa özeti buraya eklenir. ${site}</a>`
      : `📭 Bugünün (${esc(fmtDate(today))}) özeti henüz eklenmedi${h < 8 ? " — her sabah 07:00 civarı eklenir" : "; bir sonraki kontrolde eklenecek"}. Şimdilik ${site}ne</a> bakabilirsin.`;
    $("haftaBnk").insertAdjacentHTML("beforebegin", `<div class="warnbox" id="nowarn">${not}</div>`);
  }
}
const AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
let calY, calM, selDate = null;
const todayIso = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

let calCompact = true, calUser = false, weekRef = null;
// Gün gün "bankacılığı ilgilendirenler" (16 Ekim 2026'dan önceki özetlerde bu bölüm yok → işaretsiz)
const BNK = {}, bnkYolda = new Set(); let bnkHepsi = false;
// 11 Aralık 2026: gün gün "kurumsal firmaları ilgilendirenler" (kurumsal dizisi + "kurumsal": true vergi maddeleri)
const KRM = {}; let krmHepsi = false;
async function bnkYukle(isos) {
  const eksik = isos.filter((d) => dates.includes(d) && !(d in BNK) && !bnkYolda.has(d));
  if (!eksik.length) return;
  eksik.forEach((d) => bnkYolda.add(d));
  await Promise.all(eksik.map(async (d) => { try { const g = await getJSON(`gazete/${d}.json`); BNK[d] = Array.isArray(g.bankacilik) ? g.bankacilik : null; KRM[d] = (Array.isArray(g.kurumsal) ? g.kurumsal.map((it) => ({ it, v: false })) : []).concat((Array.isArray(g.vergi) ? g.vergi : []).filter((it) => it && it.kurumsal).map((it) => ({ it, v: true }))); } catch (e) { BNK[d] = null; KRM[d] = []; } bnkYolda.delete(d); }));
  renderCal(); bugunCiz();
}
// ===== Kurum duyuruları: BDDK, TCMB, SPK, TMSF, MASAK, Ticaret Bakanlığı, TBMM (gazete/duyurular.json, her sabah derlenir) =====
const KURUM = { "BDDK": ["🏦", "#5d8bff"], "TCMB": ["🏛️", "#ff6b6b"], "SPK": ["📈", "#3fc283"], "TMSF": ["🛡️", "#b48cf0"], "MASAK": ["🔎", "#f0c64a"], "Ticaret Bakanlığı": ["🛒", "#3fbfd6"], "TBMM": ["⚖️", "#ef8a4c"] };
const KKISA = {}; // kısaltma yok: her yerde kurumun tam adı yazılır
let DUY = [], DUYUPD = null, kurumSec = "", sek = "gazete", kAy = "", kGun = "";
// Okunmamış duyurular sekmede kırmızı sayı olarak görünür, bölüm açılınca düşer (yalnızca bu telefonda tutulur)
const KGOR = "gazeteKurumGor1";
let kGor = []; try { kGor = JSON.parse(localStorage.getItem(KGOR) || "[]"); } catch (e) {}
const gunFark = (d) => (Date.now() - new Date(d + "T12:00:00")) / 864e5;
const kId = (x) => x.url || x.tarih + x.baslik;
const kYeni = () => DUY.filter((x) => gunFark(x.tarih) <= 14 && !kGor.includes(kId(x)));
function sekCiz() {
  const y = kYeni().length;
  $("sek").innerHTML = `<button type="button" data-s="gazete" class="${sek === "gazete" ? "on" : ""}">📜 Günün Gazetesi<small>her sabah özet</small></button>`
    + `<button type="button" data-s="kurum" class="kr ${sek === "kurum" ? "on" : ""}">🏛️ Kurum Duyuruları<small class="kad">${Object.entries(KURUM).map(([k, [, kc]]) => `<span style="color:${kc}">${esc(k)}</span>`).join(" · ")}</small>${y && sek !== "kurum" ? `<em>${y > 9 ? "9+" : y}</em>` : ""}</button>`;
  $("sek").querySelectorAll("button").forEach((b) => (b.onclick = () => sekAc(b.dataset.s, true)));
}
// ince şeridin yüksekliği (kaydırma hesapları için)
function miniH() { const m = document.getElementById("mini"); return (m ? m.offsetHeight : 0) + 8; }
function sekAc(s_, kaydir) {
  sek = s_; document.body.classList.toggle("kurumda", sek === "kurum");
  if (sek === "kurum") {
    kurumCiz(); kGor = [...new Set([...kGor, ...DUY.map(kId)])].slice(-300);
    try { localStorage.setItem(KGOR, JSON.stringify(kGor)); } catch (e) {}
    window.Rapor && Rapor.bolum("kurum-duyurulari");
  }
  sekCiz(); bugunCiz();
  if (kaydir) window.scrollTo({ top: 0, behavior: "smooth" });
}
// Resmî bağlantı: kurumların kendi alan adları (değilse "Haber kaynağı" yazar)
const RESMI_RE = /^https:\/\/([a-z0-9-]+\.)*(bddk\.org\.tr|tcmb\.gov\.tr|spk\.gov\.tr|tmsf\.org\.tr|hmb\.gov\.tr|ticaret\.gov\.tr|tbmm\.gov\.tr|resmigazete\.gov\.tr|kap\.org\.tr)\//;
function kurumKart(x) {
  const [ic, kc] = KURUM[x.kurum] || ["🏛️", "#5d8bff"], yeni = gunFark(x.tarih) <= 3;
  const t = new Date(x.tarih + "T12:00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long", weekday: "short" });
  return `<div class="kd${x.onemli ? " onm" : ""}" style="--kc:${kc}"><div class="ku"><span class="kr">${ic} ${esc(KKISA[x.kurum] || x.kurum)}</span><span>${esc(t)}</span>${x.onemli ? '<span class="on">ÖNEMLİ</span>' : ""}${yeni ? '<span class="yn">YENİ</span>' : ""}</div>
    <h3>${esc(x.baslik)}</h3>${x.ozet ? `<p>${esc(x.ozet)}</p>` : ""}${x.etki ? `<div class="et">🏦 Bankacılığa etkisi: ${esc(x.etki)}</div>` : ""}
    <div class="kl">${x.url ? `<a href="${esc(x.url)}" target="_blank" rel="noopener">${RESMI_RE.test(x.url) ? "Resmî duyuru ↗" : "Haber kaynağı ↗"}</a>` : ""}${x.gazete ? `<a class="gz" href="#${esc(x.gazete)}" data-gun="${esc(x.gazete)}">📜 O günün Resmî Gazetesi</a>` : ""}</div></div>`;
}
function kTakvim() {
  const today = todayIso(), ilk = DUY.length ? DUY[DUY.length - 1].tarih.slice(0, 7) : today.slice(0, 7);
  if (!kAy) kAy = (kGun || today).slice(0, 7);
  const y = +kAy.slice(0, 4), m = +kAy.slice(5, 7) - 1, dim = new Date(y, m + 1, 0).getDate(), lead = (new Date(y, m, 1).getDay() + 6) % 7;
  const gunde = {}; DUY.filter((x) => !kurumSec || x.kurum === kurumSec).forEach((x) => (gunde[x.tarih] = gunde[x.tarih] || []).push(x));
  let h = `<div class="cal kcal"><div class="cal-h"><button type="button" id="kprev" aria-label="Önceki ay" ${kAy <= ilk ? "disabled" : ""}>‹</button><b>📅 ${AYLAR[m]} ${y}</b><button type="button" id="knext" aria-label="Sonraki ay" ${kAy >= today.slice(0, 7) ? "disabled" : ""}>›</button></div><div class="cal-g">`
    + ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"].map((w, i) => `<div class="wd ${i > 4 ? "we" : ""}">${w}</div>`).join("") + "<div></div>".repeat(lead);
  for (let d = 1; d <= dim; d++) {
    const g = `${kAy}-${String(d).padStart(2, "0")}`, L = gunde[g] || [], ks = [...new Set(L.map((x) => x.kurum))];
    h += `<button type="button" class="day${L.length ? " kv" : ""}${L.some((x) => x.onemli) ? " onm" : ""}${g === kGun ? " sel" : ""}${g === today ? " today" : ""}${g > today ? " fut" : ""}" ${L.length ? `data-kg="${g}" aria-label="${d} ${AYLAR[m]}: ${L.length} duyuru"` : "disabled"}>${d}${ks.length ? `<span class="nk">${ks.map((k) => `<i style="--c:${(KURUM[k] || [0, "#888"])[1]}"></i>`).join("")}</span>` : ""}</button>`;
  }
  return h + `</div><div class="cal-f">${Object.entries(KURUM).map(([k, [, kc]]) => `<span><i style="--c:${kc}"></i>${esc(k)}</span>`).join("")}<span><b class="kalt"></b>Önemli duyuru</span></div></div>`;
}
function kurumCiz() {
  const say = (k) => DUY.filter((x) => !k || x.kurum === k).length;
  const L = DUY.filter((x) => (!kurumSec || x.kurum === kurumSec) && (!kGun || x.tarih === kGun));
  const gunAd = kGun ? new Date(kGun + "T12:00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long", weekday: "long" }) : "";
  $("kurum").innerHTML = `<div class="kh"><b>🏛️ Düzenleyici kurumlardan</b><p>BDDK, TCMB, SPK, TMSF, MASAK ve Ticaret Bakanlığı'nın bankacılığı ilgilendiren karar ve duyuruları, TBMM'de kabul edilen kanunların önemli maddeleri tek yerde. Her sabah derlenir; her kayıt mümkünse kurumun resmî duyurusuna, değilse haber kaynağına bağlanır.${DUYUPD ? ` Son derleme: ${esc(fmtTime(DUYUPD))}.` : ""}</p></div>
    <div class="kf"><button type="button" data-k="" class="${!kurumSec ? "on" : ""}" style="--kc:#e0a24f">Hepsi<i>${say("")}</i></button>${Object.entries(KURUM).map(([k, [ic, kc]]) => `<button type="button" data-k="${esc(k)}" class="${kurumSec === k ? "on" : ""}${say(k) ? "" : " sifir"}" style="--kc:${kc}">${ic} ${esc(KKISA[k] || k)}<i>${say(k)}</i></button>`).join("")}</div>`
    + kTakvim() + (kGun ? `<div class="kgun"><span>📅 <b>${esc(gunAd)}</b> · ${L.length} duyuru</span><button type="button" id="kGunX">Tümünü göster ✕</button></div>` : "")
    + (L.length ? L.map(kurumKart).join("") : `<div class="empty">${kurumSec ? `Bu dönemde ${esc(({ "BDDK": "BDDK'dan", "TCMB": "TCMB'den", "SPK": "SPK'dan", "TMSF": "TMSF'den", "MASAK": "MASAK'tan", "Ticaret Bakanlığı": "Ticaret Bakanlığı'ndan", "TBMM": "TBMM'den" })[kurumSec] || kurumSec)} bankacılığı ilgilendiren bir karar ya da duyuru derlenmedi.<br><small>Yenisi çıkınca her sabah buraya eklenir.</small>` : "Henüz derlenmiş duyuru yok; yenisi çıkınca burada."}</div>`)
    + `<p class="knot">MASAK yaptırım listelerinde kişi ve kurum adı yazılmaz; resmî duyuruya bağlanır. Özetler kişisel derlemedir, bağlayıcı metin kurumun kendi duyurusudur.</p>`;
  $("kurum").querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => { kurumSec = b.dataset.k; kGun = ""; kurumCiz(); }));
  $("kurum").querySelectorAll("[data-kg]").forEach((b) => (b.onclick = () => { kGun = kGun === b.dataset.kg ? "" : b.dataset.kg; kurumCiz(); }));
  const kp = $("kprev"), kn = $("knext"), ay = (n) => { const d = new Date(+kAy.slice(0, 4), +kAy.slice(5, 7) - 1 + n, 1); kAy = isoOf(d).slice(0, 7); kurumCiz(); };
  kp.onclick = () => ay(-1); kn.onclick = () => ay(1);
  const kx = $("kGunX"); if (kx) kx.onclick = () => { kGun = ""; kurumCiz(); };
  $("kurum").querySelectorAll("[data-gun]").forEach((a) => (a.onclick = (e) => { e.preventDefault(); history.replaceState(null, "", "#" + a.dataset.gun); sekAc("gazete", true); show(a.dataset.gun); }));
}
// Son 24 saat şeridi: Resmi Gazete'deki bankacılık maddeleri + kurum duyuruları (iki bölümde de en üstte)
function bugunCiz() {
  const el = $("bugun"); if (!el) return;
  const today = todayIso(), gz = BNK[today] || [], son = DUY.filter((x) => gunFark(x.tarih) <= 1.5);
  const kSay = {}; son.forEach((x) => (kSay[x.kurum] = (kSay[x.kurum] || 0) + 1));
  const onm = son.some((x) => x.onemli);
  const kr = KRM[today] || [];
  const parca = (gz.length ? [`<button type="button" data-b="gz">📜 Resmî Gazete: <b>${gz.length}</b> bankacılık maddesi</button>`] : [])
    .concat(kr.length ? [`<button type="button" data-b="krm">🏢 Resmî Gazete: <b>${kr.length}</b> kurumsal madde</button>`] : [])
    .concat(Object.entries(kSay).map(([k, n]) => `<button type="button" data-b="${esc(k)}" class="${son.some((x) => x.kurum === k && x.onemli) ? "onm" : ""}">${(KURUM[k] || ["🏛️"])[0]} ${esc(KKISA[k] || k)}: <b>${n}</b> duyuru</button>`));
  el.innerHTML = `<div class="bugun"><div class="bh">⚡ Son 24 saatte${onm ? " · önemli duyuru var" : ""}</div><div class="bl">${parca.length ? parca.join("") : `<span class="sakin">Bankacılığı ilgilendiren yeni bir karar ya da duyuru yok.</span>`}</div></div>`;
  el.querySelectorAll("[data-b]").forEach((b) => (b.onclick = async () => {
    if (b.dataset.b === "gz" || b.dataset.b === "krm") {
      sekAc("gazete"); history.replaceState(null, "", "#" + today); await show(today);
      const sec = document.querySelector(b.dataset.b === "gz" ? "#content .sec.bnk" : "#content .sec.krm, #content .sec.vrg");
      if (sec) window.scrollTo({ top: sec.getBoundingClientRect().top + scrollY - miniH(), behavior: "smooth" });
    } else { kurumSec = b.dataset.b; kGun = ""; sekAc("kurum", true); }
  }));
}
// Gazete bölümündeki haftalık kutunun altında: Kurum Duyuruları'na geçiş
const kTeaser = () => {
  const L = DUY.filter((x) => gunFark(x.tarih) <= 14), o = L.filter((x) => x.onemli).length;
  return `<button type="button" class="kteaser" id="kTeaser">🏛️<span>Kurum duyuruları: son 2 haftada <b>${L.length}</b> karar ve duyuru${o ? `, <b>${o}</b> önemli` : ""} · BDDK, TCMB, SPK, TMSF, MASAK, Ticaret Bakanlığı</span><em>Aç ›</em></button>`;
};
function bindTeaser() { const t = $("kTeaser"); if (t) t.onclick = () => sekAc("kurum", true); }
const GUN = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
function renderHaftaBnk(mon) {
  const el = $("haftaBnk"); if (!el) return;
  const today = todayIso();
  const gunler = [...Array(7)].map((_, i) => { const d = new Date(mon); d.setDate(mon.getDate() + i); return isoOf(d); }).filter((d) => d <= today && dates.includes(d));
  if (!gunler.length || gunler.some((d) => !(d in BNK))) { el.innerHTML = ""; return; } // yükleniyor ya da özet yok
  const L = []; [...gunler].reverse().forEach((d) => (BNK[d] || []).forEach((it) => L.push({ d, it }))); // en yeni gün en üstte
  const bugHafta = isoOf(mon) === (() => { const t = new Date(today + "T12:00:00"); t.setDate(t.getDate() - ((t.getDay() + 6) % 7)); return isoOf(t); })();
  const ad = bugHafta ? "Bu hafta" : "O hafta";
  // Önce bankacılık, altında kurumsal firmalar, en altta Kurum Duyuruları geçişi
  const K = []; [...gunler].reverse().forEach((d) => (KRM[d] || []).forEach((x) => K.push({ d, ...x })));
  const satir = ({ d, it, v }, ek) => { const t = new Date(d + "T12:00:00"); return `<li><button type="button" data-g="${d}"${ek}${v ? ' data-v="1"' : ""}><em>${GUN[t.getDay()]} ${t.getDate()}</em><span>${esc(it.baslik)}</span></button></li>`; };
  const bnkHtml = !L.length ? `<div class="hbnk bos"><div class="hh">✓ ${ad} bankacılığı ilgilendiren bir düzenleme yok</div></div>`
    : `<div class="hbnk"><div class="hh">🏦 ${ad} bankacılığı ilgilendiren <b>${L.length}</b> düzenleme<small>Dokun, o günün özetinde aç · takvimdeki mavi sayılar aynı şeyi gösterir</small></div>
    <ul>${(bnkHepsi ? L : L.slice(0, 3)).map((x) => satir(x, "")).join("")}</ul>
    ${L.length > 3 ? `<button type="button" class="hmore" id="bnkTog">${bnkHepsi ? "Daha az göster ▴" : `+${L.length - 3} düzenleme daha ▾`}</button>` : ""}</div>`;
  const krmHtml = !K.length ? "" : `<div class="hbnk krm"><div class="hh">🏢 ${ad} kurumsal firmaları ilgilendiren <b>${K.length}</b> karar<small>Ticaret, gümrük, teşvik, ceza tutarları ve firmaları ilgilendiren vergiler</small></div>
    <ul>${(krmHepsi ? K : K.slice(0, 3)).map((x) => satir(x, ' data-krm="1"')).join("")}</ul>
    ${K.length > 3 ? `<button type="button" class="hmore" id="krmTog">${krmHepsi ? "Daha az göster ▴" : `+${K.length - 3} karar daha ▾`}</button>` : ""}</div>`;
  el.innerHTML = bnkHtml + krmHtml + kTeaser();
  bindTeaser();
  if ($("bnkTog")) $("bnkTog").onclick = () => { bnkHepsi = !bnkHepsi; renderHaftaBnk(mon); };
  if ($("krmTog")) $("krmTog").onclick = () => { krmHepsi = !krmHepsi; renderHaftaBnk(mon); };
  el.querySelectorAll("[data-g]").forEach((b) => (b.onclick = async () => {
    window.Rapor && Rapor.bolum(b.dataset.krm ? "haftalik-kurumsal" : "haftalik-bankacilik");
    history.replaceState(null, "", "#" + b.dataset.g);
    await show(b.dataset.g);
    const sec = document.querySelector(!b.dataset.krm ? "#content .sec.bnk" : b.dataset.v ? "#content .sec.vrg" : "#content .sec.krm");
    if (sec) { const y = sec.getBoundingClientRect().top + window.scrollY - miniH(); window.scrollTo({ top: y, behavior: "smooth" }); }
  }));
}
const isoOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
function dayBtn(iso, today, set) {
  const n = (BNK[iso] || []).length;
  const c = ["day", set.has(iso) ? "has" : "", iso === today ? "today" : "", iso === selDate ? "sel" : "", iso > today ? "fut" : "", n ? "bnk" : ""].join(" ");
  return `<button class="${c}" data-d="${iso}" ${n ? `data-n="${n}" title="${n} bankacılık maddesi"` : ""} ${iso > today ? "disabled" : ""}>${+iso.slice(8)}</button>`;
}
function renderWeek() {
  const today = todayIso(), set = new Set(dates);
  const ref = new Date((weekRef || selDate || today) + "T12:00:00");
  const mon = new Date(ref); mon.setDate(ref.getDate() - ((ref.getDay() + 6) % 7));
  const days = [...Array(7)].map((_, i) => { const d = new Date(mon); d.setDate(mon.getDate() + i); return d; });
  const a = days[0], b = days[6];
  const label = a.getMonth() === b.getMonth() ? `${a.getDate()}–${b.getDate()} ${AYLAR[b.getMonth()]} ${b.getFullYear()}` : `${a.getDate()} ${AYLAR[a.getMonth()].slice(0, 3)} – ${b.getDate()} ${AYLAR[b.getMonth()].slice(0, 3)} ${b.getFullYear()}`;
  let h = `<div class="cal-h"><button id="cprev" aria-label="Önceki hafta">‹</button><b style="font-size:14px">${label} <span class="calTog" id="calTog" role="button" tabindex="0">📅 Ay ▾</span></b>
    <button id="cnext" aria-label="Sonraki hafta" ${isoOf(b) >= today ? "disabled" : ""}>›</button></div><div class="cal-g">`;
  h += ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"].map((w, i) => `<div class="wd ${i > 4 ? "we" : ""}">${w}</div>`).join("");
  h += days.map((d) => dayBtn(isoOf(d), today, set)).join("") + "</div>";
  $("cal").innerHTML = h;
  renderHaftaBnk(mon); bnkYukle(days.map(isoOf));
  const shift = (n) => { const r = new Date(ref); r.setDate(r.getDate() + n); weekRef = isoOf(r); renderWeek(); };
  $("cprev").onclick = () => shift(-7);
  $("cnext").onclick = () => shift(7);
  $("calTog").onclick = () => { calCompact = false; calUser = true; const r = weekRef || selDate; calY = +r.slice(0, 4); calM = +r.slice(5, 7) - 1; renderCal(); };
}
function renderCal() {
  if (calCompact) return renderWeek();
  const first = new Date(calY, calM, 1), dim = new Date(calY, calM + 1, 0).getDate();
  const lead = (first.getDay() + 6) % 7, today = todayIso(), set = new Set(dates);
  const oldest = dates.length ? dates[dates.length - 1] : today;
  const ym = `${calY}-${String(calM + 1).padStart(2, "0")}`;
  let h = `<div class="cal-h"><button id="cprev" aria-label="Önceki ay" ${ym <= "2021-01" ? "disabled" : ""}>‹</button>
    <b>${AYLAR[calM]} ${calY} <span class="calTog" id="calTog" role="button" tabindex="0">Hafta ▴</span></b>
    <button id="cnext" aria-label="Sonraki ay" ${ym >= today.slice(0, 7) ? "disabled" : ""}>›</button></div><div class="cal-g">`;
  h += ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"].map((w, i) => `<div class="wd ${i > 4 ? "we" : ""}">${w}</div>`).join("");
  for (let i = 0; i < lead; i++) h += "<div></div>";
  for (let d = 1; d <= dim; d++) {
    h += dayBtn(`${ym}-${String(d).padStart(2, "0")}`, today, set);
  }
  h += `</div><div class="cal-f"><span><i></i>Özet var</span><span><b class="lg">2</b>Bankacılık maddesi</span><span>Diğer günler: resmî site</span></div>`;
  $("cal").innerHTML = h;
  { const r = new Date((selDate || today) + "T12:00:00"); r.setDate(r.getDate() - ((r.getDay() + 6) % 7)); renderHaftaBnk(r); }
  bnkYukle([...Array(dim)].map((_, i) => `${ym}-${String(i + 1).padStart(2, "0")}`));
  $("calTog").onclick = () => { calCompact = true; calUser = false; renderCal(); };
  $("cprev").onclick = () => { calM--; if (calM < 0) { calM = 11; calY--; } renderCal(); };
  $("cnext").onclick = () => { calM++; if (calM > 11) { calM = 0; calY++; } renderCal(); };
}

function setCal(date) { selDate = date; weekRef = null; calY = +date.slice(0, 4); calM = +date.slice(5, 7) - 1; renderCal(); }

function showMissing(date) {
  setCal(date);
  const [y, m, d] = date.split("-");
  const resmi = `https://www.resmigazete.gov.tr/eskiler/${y}/${m}/${y}${m}${d}.htm`;
  $("content").innerHTML = `<div class="hero"><div class="date">${esc(fmtDate(date))}</div>
    <p style="color:var(--muted);margin-top:6px">Bu gün için hazırlanmış bir özet yok. Özetler ${esc(fmtDate(dates[dates.length - 1]))} tarihinden itibaren tutuluyor.</p>
    <p style="margin-top:12px"><a href="${resmi}" target="_blank" rel="noopener" style="color:var(--accent)">Resmî Gazete'nin o günkü sayısını aç ›</a></p></div>`;
  $("prev").disabled = true; $("next").disabled = true;
}

async function show(date) {
  setCal(date);
  $("pick").value = date;
  const i = dates.indexOf(date);
  $("prev").disabled = i >= dates.length - 1;
  $("next").disabled = i <= 0;
  $("content").innerHTML = '<div class="empty">Yükleniyor…</div>';
  try {
    const g = await getJSON(`gazete/${date}.json`);
    const [y, m, d] = date.split("-");
    const resmi = `https://www.resmigazete.gov.tr/eskiler/${y}/${m}/${y}${m}${d}.htm`;
    // Özeti cümlelere böl: ilk cümle öne çıkar, diğerleri madde madde
    const cum = String(g.ozet || "").replace(/([.!?])\s+(?=[A-ZÇĞİÖŞÜ"“'0-9])/g, "$1\n").split("\n").map((s) => s.trim()).filter(Boolean);
    const sakin = /yer almad|bulunmuyor|yayımlanmad/i;
    const sum = cum.length ? `<div class="sum"><span class="lbl">📌 Günün özeti</span>
        <p class="lead">${esc(cum[0])}</p>
        ${cum.length > 1 ? `<ul>${cum.slice(1).map((s) => `<li${sakin.test(s) ? ' class="mute"' : ""}>${esc(s)}</li>`).join("")}</ul>` : ""}</div>` : "";
    let html = `
      <div class="hero">
        <div class="top"><div class="date">${esc(fmtDate(date))}</div>${g.sayi ? `<span class="no">Sayı ${esc(g.sayi)}</span>` : ""}</div>
        ${sum}
        ${g.guncelleme ? `<div class="meta" style="margin:10px 0 0">🕐 Bu özet en son ${esc(fmtTime(g.guncelleme))} güncellendi</div>` : ""}
      </div>`;
    // Başlık bağlantısı: maddenin kendi Resmî Gazete adresi varsa o, yoksa günün fihristi
    const lk = (it, txt) => { const u = it.url && /^https:\/\/www\.resmigazete\.gov\.tr\//.test(it.url) ? it.url : resmi; return `<a class="rg" href="${esc(u)}" target="_blank" rel="noopener" title="${it.url ? "Resmî metni aç" : "Günün Resmî Gazete fihristini aç"}">${txt}<i>${it.url ? "↗" : "📜"}</i></a>`; };
    // Öncelik bankacılık: önce bankacılığı ilgilendirenler, sonra vergi, sonra kurumsal firmalar, sonra atamalar
    const bnk = g.bankacilik || [];
    if (bnk.length) {
      html += `<div class="sec bnk"><h2>🏦 Bankacılığı ilgilendirenler</h2>` + bnk.map((it) => `<div class="item"><b>${lk(it, esc(it.baslik))}</b>${it.aciklama ? `<span>${esc(it.aciklama)}</span>` : ""}</div>`).join("") + `</div>`;
    }
    // Vergi, harç ve fon değişiklikleri (stopaj, KKDF, BSMV, gelir/kurumlar vergisi, harçlar…) ayrı başlıkta
    const vrg = g.vergi || [];
    if (vrg.length) {
      html += `<div class="sec vrg"><h2>💰 Vergi ve harçlar</h2>` + vrg.map((it) => `<div class="item"><b>${lk(it, esc(it.baslik))}</b>${it.aciklama ? `<span>${esc(it.aciklama)}</span>` : ""}${it.yururluk ? `<div class="yur">📅 Yürürlük: ${esc(it.yururluk)}</div>` : ""}${it.bankacilik ? `<span class="vb">🏦 Bankacılığı ilgilendirir</span>` : ""}${it.kurumsal ? `<span class="vb vk">🏢 Firmaları ilgilendirir</span>` : ""}</div>`).join("") + `</div>`;
    }
    // Kurumsal firmaları ilgilendiren vergi dışı kararlar (ticaret, gümrük, ithalat önlemleri, işveren teşvikleri, idari para cezaları…)
    const krm = g.kurumsal || [];
    if (krm.length) {
      html += `<div class="sec krm"><h2>🏢 Kurumsal firmaları ilgilendirenler</h2>` + krm.map((it) => `<div class="item"><b>${lk(it, esc(it.baslik))}</b>${it.aciklama ? `<span>${esc(it.aciklama)}</span>` : ""}${it.yururluk ? `<div class="yur">📅 Yürürlük: ${esc(it.yururluk)}</div>` : ""}${it.kimi ? `<div class="yur">👥 Kimi ilgilendirir: ${esc(it.kimi)}</div>` : ""}</div>`).join("") + `</div>`;
    }
    const atm = g.onemli_atamalar || [];
    if (atm.length) {
      html += `<div class="sec imp"><h2>🏛️ Önemli atamalar</h2>` + atm.map((a) => `<div class="item"><span class="kurum">${esc(a.kurum)}</span><b>${lk(a, esc(a.kisi))}</b><span>${esc(a.gorev)}${a.aciklama ? " · " + esc(a.aciklama) : ""}</span></div>`).join("") + `</div>`;
    }
    for (const b of g.bolumler || []) {
      html += `<div class="sec"><h2>${esc(b.baslik)}</h2>`;
      for (const it of b.maddeler || []) {
        const det = (it.detaylar || []).map((d) => `<li>${esc(d)}</li>`).join("");
        html += `<div class="item"><b>${lk(it, esc(it.baslik))}</b>${it.aciklama ? `<span>${esc(it.aciklama)}</span>` : ""}${det ? `<ul class="det">${det}</ul>` : ""}${it.yururluk ? `<div class="yur">📅 Yürürlük: ${esc(it.yururluk)}</div>` : ""}${it.kimi ? `<div class="yur">👥 Kimi ilgilendirir: ${esc(it.kimi)}</div>` : ""}</div>`;
      }
      html += `</div>`;
    }
    const src = (g.kaynaklar || []).map((k) => `<li><a href="${esc(k.url)}" target="_blank" rel="noopener">${esc(k.ad)}</a></li>`).join("");
    html += `<div class="sec links"><h2>Kaynaklar</h2><ul style="padding-left:18px;margin:6px 0 10px">
      ${g.yayimlanmadi ? "" : `<li><a href="${resmi}" target="_blank" rel="noopener">Resmî Gazete'nin o günkü sayısı</a></li>`}${src}</ul>
      <div style="margin-bottom:10px">Bu sayfa haber kaynaklarından hazırlanan bir özettir; resmî metin için Resmî Gazete'ye bakın.</div></div>`;
    $("content").innerHTML = html;
  } catch (e) {
    if (/HTTP 404/.test(e && e.message)) $("content").innerHTML = '<div class="empty">Bu günün özeti bulunamadı.</div>';
    else Ortak.hata("content", { ne: "Resmî Gazete özeti", tekrar: () => show(date) });
  }
}

async function init() {
  try {
    dates = (await getJSON("gazete/index.json")).sort().reverse();
  } catch (e) {
    Ortak.hata("content", { ne: "Resmî Gazete özetleri", tekrar: init });
    return;
  }
  $("pick").innerHTML = dates.map((d) => `<option value="${d}">${fmtDate(d)}</option>`).join("");
  $("pick").onchange = () => show($("pick").value);
  $("prev").onclick = () => show(dates[dates.indexOf($("pick").value) + 1]);
  $("next").onclick = () => show(dates[dates.indexOf($("pick").value) - 1]);
  $("cal").onclick = (e) => {
    const b = e.target.closest(".day"); if (!b || b.disabled) return;
    const d = b.dataset.d;
    if (dates.includes(d)) show(d); else showMissing(d);
    history.replaceState(null, "", "#" + d);
  };
  // Aşağı kaydırınca takvim tek haftaya iner, en üste dönünce ay görünümü geri gelir
  window.addEventListener("scroll", () => {
    if (!calCompact && window.scrollY > 80) { calCompact = true; renderCal(); }

  }, { passive: true });
  try { const j = await getJSON("gazete/duyurular.json"); DUY = (j.duyurular || []).filter((x) => x && x.tarih && x.baslik).sort((a, b) => b.tarih.localeCompare(a.tarih)); DUYUPD = j.guncelleme || null; } catch (e) { DUY = []; }
  // Ana sayfadaki kayan yazıdan (?yakinda) ya da ?kurum / #kurum ile gelince Kurum Duyuruları açılır
  sekAc(/yakinda|kurum/.test(location.search) || location.hash === "#kurum" ? "kurum" : "gazete");
  renderStatus();
  const want = location.hash.slice(1);
  show(dates.includes(want) ? want : dates[0]);
}
init();
