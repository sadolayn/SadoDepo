// Kurallar: başlangıç penceresinde ve ⚙️ Ayarlar'da aynı metin
const KURAL = () => `<ul class="rules">
      <li>20 el oynanır. Her oyuncu sırayla 5 kez oyun seçer: <b>2 koz</b> ve <b>3 ceza</b>. Her ceza oyunda toplam 2 kez oynanabilir.</li>
      <li><b>Cezalar:</b> El almaz (el başı −50), Kupa almaz (kupa başı −30), Erkek almaz (papaz/vale −60), Kız almaz (kız −100), Rıfkı (kupa papazı −320), Son iki (son iki el −180).</li>
      <li><b>Rakipler:</b> Her hamlede olası kart dağılımlarını simüle ederek oynar ve birlikte senin puanını düşürmeye çalışır.</li>
      <li><b>Koz:</b> Aldığın her el +50. Her oyuncunun <b>ilk seçimi koz olamaz</b>; ilk turda herkes ceza seçer.</li>
      <li>Renge uymak zorunlu. <b>Yükseltme</b> (başlarken seçilir) açıksa koz oyununda renge uyarken büyüğünü atmak zorundasın; kapalıysa renge uyman yeter, yalnızca koz açılınca yükseltilir. Renk yoksa koz atılır ve yerde koz varsa yükseltilir. Koz kırılmadan kozla açılmaz.</li>
      <li>Kupa almaz ve Rıfkı'da kupa kırılmadan kupayla açılmaz. Rıfkı'da yerde kupa ası varsa elindeki kupa papazını atmak zorunludur; Kız almaz'da yerde aynı rengin papazı ya da ası varsa o rengin kızını atmak zorunludur.</li>
      <li>Ceza oyunlarında renk yoksa ceza kartı varsa onu atmak zorundasın (kupa, kız, erkek, rıfkı).</li>
      <li><b>Yıldız:</b> Oyuna Yıldız ayırarak başlarsın. Birinci olursan ayırdığının <b>3 katını</b>, ikinci olursan <b>Yıldızını geri</b> alırsın. Puanlar eşitse o sıraların payı eşit bölünür (birincilik paylaşılırsa ikiniz de 2 katını alırsınız). Bakiyen Batak ve Balayı King'le ortak; biterse 3 saat sonra İş Bankası sorusu gelir.</li>
    </ul>`;
if (window.KartMasa) KartMasa.kurallar = KURAL;
const SUITS = ["♠", "♥", "♣", "♦"];
const SUIT_NAMES = { "♠": "Maça", "♥": "Kupa", "♣": "Sinek", "♦": "Karo" };
const RANKS = { 11: "J", 12: "Q", 13: "K", 14: "A" };
let NAMES = [];
// Açılır pencerelerden oyunlar sayfasına dönüş (pencere açıkken üstteki 🎮 düğmesine dokunulamıyor)
const CIKIS = (not) => `<button type="button" class="btn" data-cikis style="margin-top:8px;background:transparent;color:var(--ink);border-color:var(--line)">🎮 Oyunlardan çık</button>${not ? `<p style="font-size:12px;margin:6px 0 0;color:var(--muted)">${not}</p>` : ""}`;
document.addEventListener("click", (e) => { if (e.target.closest && e.target.closest("[data-cikis]")) location.href = "oyunlar.html"; });
// İsimler: Sadolayn sabit; diğerlerini kullanıcı yazar (en fazla 8 karakter, tüm oyunlarda ortak)
function setNames() { NAMES = [ISIM.ben(), ISIM.get("sag", "Sadosan"), "Sadolayn", ISIM.get("sol", "Sadocan")]; }
setNames();
const CEZALAR = {
  el:    { ad: "El almaz",    kisa: "El",     puan: 50,  aciklama: "Aldığın her el −50" },
  kupa:  { ad: "Kupa almaz",  kisa: "Kupa",   puan: 30,  aciklama: "Aldığın her kupa −30" },
  erkek: { ad: "Erkek almaz", kisa: "Erkek",  puan: 60,  aciklama: "Her papaz ve vale −60" },
  kiz:   { ad: "Kız almaz",   kisa: "Kız",    puan: 100, aciklama: "Her kız −100" },
  rifki: { ad: "Rıfkı",       kisa: "Rıfkı",  puan: 320, aciklama: "Kupa papazı −320" },
  son:   { ad: "Son iki",     kisa: "Son 2",  puan: 180, aciklama: "Son iki elin her biri −180" },
};
const CEZA_KEYS = Object.keys(CEZALAR);
const isRed = (s) => s === "♥" || s === "♦";
const rankText = (r) => RANKS[r] || String(r);
const id = (c) => c.s + c.r;
const $ = (x) => document.getElementById(x);
const wait = (ms) => KartMasa.wait(ms);

let G; // oyun durumu
let takenBy = {}; // ceza kartı → alan oyuncu (bu el)
let voids = [{}, {}, {}, {}];
let hands, trick, turn, tricksWon, taken, played, contract, trump, trumpBroken, heartsBroken, chooser, busy = false, phase = "idle";

const ykKayit = () => { try { return localStorage.getItem("kingYuk") !== "0"; } catch (e) { return true; } };
const yukOn = () => !(G && G.yuk === false); // eski kayıtlarda alan yok: zorunlu sayılır
function newGame() {
  G = {
    round: 0,
    scores: [0, 0, 0, 0],
    kozCount: [0, 0, 0, 0],
    cezaCount: [0, 0, 0, 0],
    typeUsed: Object.fromEntries(CEZA_KEYS.map((k) => [k, 0])),
    history: [],
  };
  save();
}
function save() { try { localStorage.setItem("kingGame", JSON.stringify(G)); } catch (e) {} }
function load() {
  try {
    const g = JSON.parse(localStorage.getItem("kingGame") || "null");
    if (g && typeof g.round === "number" && g.round < 20) return g;
  } catch (e) {}
  return null;
}

// ---------- Kartlar ----------
function newDeck() {
  const d = [];
  for (const s of SUITS) for (let r = 2; r <= 14; r++) d.push({ s, r });
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [d[i], d[j]] = [d[j], d[i]];
  }
  return d;
}
function sortHand(h) { h.sort((a, b) => SUITS.indexOf(a.s) - SUITS.indexOf(b.s) || b.r - a.r); }
const cardEl = (c) => KartMasa.el(c);

// ---------- Kontrat ----------
function contractName(ct) {
  if (!ct) return "–";
  if (ct === "koz") return trump ? `Koz ${trump}` : "Koz";
  return CEZALAR[ct].ad;
}
// Kural: her oyuncunun ilk seçimi koz olamaz (ilk turda herkes ceza seçer)
const ilkSecim = (p) => G.kozCount[p] + G.cezaCount[p] === 0;
function available(p) {
  const needKoz = 2 - G.kozCount[p], needCeza = 3 - G.cezaCount[p];
  const out = [];
  if (needKoz > 0 && !ilkSecim(p)) out.push("koz");
  if (needCeza > 0) for (const k of CEZA_KEYS) if (G.typeUsed[k] < 2) out.push(k);
  return out;
}
// Ceza puanı (bir kartın/elin değeri)
function penaltyOf(ct, cards, trickNo) {
  let n = 0;
  if (ct === "el") n = 1;
  else if (ct === "kupa") n = cards.filter((c) => c.s === "♥").length;
  else if (ct === "erkek") n = cards.filter((c) => c.r === 13 || c.r === 11).length;
  else if (ct === "kiz") n = cards.filter((c) => c.r === 12).length;
  else if (ct === "rifki") n = cards.some((c) => c.s === "♥" && c.r === 13) ? 1 : 0;
  else if (ct === "son") n = trickNo >= 12 ? 1 : 0;
  return n;
}
const CEZA_TOPLAM = { el: 13 * 50, kupa: 13 * 30, erkek: 8 * 60, kiz: 4 * 100, rifki: 320, son: 2 * 180 };
const MAX_ITEMS = { el: 13, kupa: 13, erkek: 8, kiz: 4, rifki: 1, son: 2 };

// ---------- Kurallar ----------
function beats(a, b) {
  if (a.s === b.s) return a.r > b.r;
  if (contract === "koz" && a.s === trump) return true;
  return false;
}
function trickWinner(t) {
  let best = t[0];
  for (const x of t) if (beats(x.card, best.card)) best = x;
  return best;
}
const isPenaltyCard = (c, ct = contract) =>
  (ct === "kupa" && c.s === "♥") ||
  (ct === "erkek" && (c.r === 13 || c.r === 11)) ||
  (ct === "kiz" && c.r === 12) ||
  (ct === "rifki" && c.s === "♥" && c.r === 13);

function legal(hand) {
  if (trick.length === 0) {
    if (contract === "koz" && !trumpBroken) {
      const nt = hand.filter((c) => c.s !== trump);
      if (nt.length) return nt;
    }
    if ((contract === "kupa" || contract === "rifki") && !heartsBroken) {
      const nh = hand.filter((c) => c.s !== "♥");
      if (nh.length) return nh;
    }
    return hand;
  }
  const led = trick[0].card.s;
  const best = trickWinner(trick).card;
  const same = hand.filter((c) => c.s === led);
  if (same.length) {
    // Yükseltmeli: renge uyarken büyüğünü atmak zorunlu. Yükseltmesiz: yalnızca koz açıldıysa yükseltilir.
    if (contract === "koz" && best.s === led && (yukOn() || led === trump)) {
      const higher = same.filter((c) => c.r > best.r);
      if (higher.length) return higher;
    }
    // Rifki: kupa açıldı, as yerdeyse papaz atılmak zorunda
    if (contract === "rifki" && led === "♥") {
      const kh = same.find((c) => c.r === 13);
      if (kh && trick.some((t) => t.card.s === "♥" && t.card.r === 14)) return [kh];
    }
    // Kız almaz: yerde o rengin papazı/ası varsa kız atılmak zorunda
    if (contract === "kiz") {
      const q = same.find((c) => c.r === 12);
      if (q && trick.some((t) => t.card.s === led && t.card.r > 12)) return [q];
    }
    return same;
  }
  // Renk yok
  if (contract === "koz") {
    const tr = hand.filter((c) => c.s === trump);
    if (tr.length) {
      if (best.s === trump) {
        const higher = tr.filter((c) => c.r > best.r);
        if (higher.length) return higher;
      }
      return tr;
    }
    return hand;
  }
  if (contract === "rifki") {
    const kh = hand.find((c) => c.s === "♥" && c.r === 13);
    if (kh) return [kh];
  }
  if (contract === "kupa") {
    const h = hand.filter((c) => c.s === "♥");
    if (h.length) return h;
  }
  if (contract === "kiz") {
    const q = hand.filter((c) => c.r === 12);
    if (q.length) return q;
  }
  if (contract === "erkek") {
    const m = hand.filter((c) => c.r === 13 || c.r === 11);
    if (m.length) return m;
  }
  return hand;
}

// ---------- Bilgisayar ----------
// Rakipler kingai.js ile "düşünür": görmedikleri kartları ipuçlarına uyarak (kim hangi rengi bitirdi, kim hangi
// kartı atmak zorundayken atmadı) yüzlerce kez dağıtıp her kartı elin sonuna kadar dener, en iyisini oynar.
// Botlar kendi puanını artırmaya ve aynı anda oyuncunun (Sen) puanını düşürmeye çalışır. Sadolayn daha uzun düşünür.
const GANG = 0.6;
let kInfo = KingAI.newInfo();
const kUtil = (sc, x) => sc[x] - (x !== 0 ? GANG * sc[0] : 0);
const kState = () => ({ h: hands, trick: trick.map((t) => ({ p: t.p, card: t.card })), ct: contract, T: trump, tb: trumpBroken, hb: heartsBroken, played, v: voids, tw: tricksWon, tk: taken, turn });
const aiPick = (p) => (KingAI.yuk(yukOn()), KingAI.pick(kState(), p, kInfo, kUtil, { ms: p === 2 ? 700 : 350 }));
function aiChoose(p) {
  const opts = [], left = 5 - G.kozCount[p] - G.cezaCount[p];
  // kozu erken harcamamak için küçük bir ceza (sonda zorunlu kalmasın diye dengelenir)
  for (const k of available(p)) if (k === "koz") for (const t of SUITS) opts.push({ ct: "koz", T: t, bonus: left > 2 ? -40 : 0 }); else opts.push({ ct: k });
  const o = KingAI.choose(hands[p], p, opts, kUtil, { n: p === 2 ? 120 : 70 });
  return { ct: o.ct, trump: o.T };
}

// ---------- Ekran ----------
function setStatus(t) { $("status").innerHTML = t ? `<span>${t}</span>` : ""; }
// Ceza oyunlarında çıkan / kalan ceza kartları şeridi
const PEN_LIST = {
  kiz: () => SUITS.map((x) => ({ s: x, r: 12 })),
  erkek: () => SUITS.flatMap((x) => [{ s: x, r: 13 }, { s: x, r: 11 }]),
  rifki: () => [{ s: "♥", r: 13 }],
  kupa: () => [14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2].map((r) => ({ s: "♥", r })),
};
const INI0 = ["Sen", "San", "Lyn", "Can"], DEF = ["Sen", "Sadosan", "Sadolayn", "Sadocan"];
const ini = (w) => (NAMES[w] === DEF[w] ? INI0[w] : NAMES[w].slice(0, 3));
function renderPens() {
  const el = $("pens");
  const f = (phase === "play" || phase === "end") && PEN_LIST[contract];
  el.classList.toggle("show", !!f);
  if (!f) { el.innerHTML = ""; return; }
  const list = PEN_LIST[contract]();
  const out = list.filter((c) => takenBy[id(c)] != null).length;
  el.innerHTML = `<span class="pl">${CEZALAR[contract].kisa}: ${out}/${list.length} çıktı</span>` + list.map((c) => {
    const w = takenBy[id(c)];
    return `<div class="pc${isRed(c.s) ? " red" : ""}${w != null ? " out" + (w === 0 ? " me" : "") : " wait"}">${rankText(c.r)}${c.s}<i>${w != null ? ini(w) : "–"}</i></div>`;
  }).join("");
}
function renderInfo() {
  renderPens();
  $("info").innerHTML = `<span style="white-space:nowrap">El: <b>${Math.min(G.round + 1, 20)}/20</b>${G.stake ? `<small style="font-size:11px"> · ⭐${Token.fmt(G.stake)}</small>` : ""}</span><br>${phase === "play" || phase === "end" ? `<b>${contractName(contract)}</b>${contract === "koz" ? `<small style="font-size:11px;color:#9a9a9a"> · ${yukOn() ? "yükseltmeli" : "yükseltmesiz"}</small>` : ""}` : "Seçim: " + (chooser != null ? NAMES[chooser] : "–")}`;
  $("scores").innerHTML = G.scores.map((s, p) => `<div>${NAMES[p]}<b class="${s < 0 ? "neg" : s > 0 ? "pos" : ""}">${s}</b></div>`).join("");
  renderOyunR();
}
// Masanın sol altında büyük "şu an ne oynanıyor" rozeti (yalnızca oyun sürerken)
const KOZ_AD = { "♠": "Maça", "♥": "Kupa", "♦": "Karo", "♣": "Sinek" };
const CEZA_KISA = { el: "her el −50", kupa: "her kupa −30", erkek: "her papaz, vale −60", kiz: "her kız −100", rifki: "kupa papazı −320", son: "son 2 el, her biri −180" };
function renderOyunR() {
  const el = $("oyunR"); if (!el) return;
  const on = (phase === "play" || phase === "end") && contract;
  const html = !on ? "" : contract === "koz"
    ? `<span class="ot koz">KOZ</span><span class="oad">${trump ? `<span class="su ${isRed(trump) ? "red" : "blk"}">${trump}</span> ${KOZ_AD[trump] || ""}` : "Koz"}</span><span class="oa">${yukOn() ? "yükseltmeli" : "yükseltmesiz"}${chooser != null ? " · " + NAMES[chooser] : ""}</span>`
    : `<span class="ot ceza">CEZA</span><span class="oad">${CEZALAR[contract].ad}</span><span class="oa">${CEZA_KISA[contract] || CEZALAR[contract].aciklama}</span>`;
  if (el.dataset.k === html) return;
  el.dataset.k = html; el.innerHTML = html;
  el.classList.remove("yeni"); if (html) { void el.offsetWidth; el.classList.add("yeni"); }
}
// Koltukta mini cetvel: 3 üçgen (ceza) + 2 daire (koz); söylenenler boyalı
// Geçmiş + şu an oynanan oyun (simgeler için)
function histCur() {
  const H = (G.history || []).slice();
  if ((phase === "play" || phase === "end") && contract && !(phase === "end")) H.push({ secen: chooser, ct: contract, trump, oyun: contract === "koz" ? "Koz " + trump : CEZALAR[contract].ad });
  return H;
}
function miniSyms(p) {
  const H = histCur().filter((h) => h.secen === p);
  const nc = H.filter((h) => !(h.ct === "koz" || (h.oyun || "").startsWith("Koz"))).length;
  const kz = H.filter((h) => h.ct === "koz" || (h.oyun || "").startsWith("Koz"));
  const t = (on) => `<svg viewBox="0 0 20 18" width="14" height="13"><polygon points="10,1.5 18.5,16.5 1.5,16.5" fill="${on ? "#e0473a" : "none"}" stroke="${on ? "#e0473a" : "rgba(255,255,255,.55)"}" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
  const c = (h) => { const tr = h ? (h.trump || h.oyun.replace("Koz ", "")) : ""; const red = tr === "♥" || tr === "♦";
    return `<svg viewBox="0 0 18 18" width="13" height="13"><circle cx="9" cy="9" r="7.5" fill="${h ? "#e0a24f" : "none"}" stroke="${h ? "#e0a24f" : "rgba(255,255,255,.55)"}" stroke-width="1.8"/>${h ? `<text x="9" y="13" text-anchor="middle" font-size="10" fill="${red ? "#b3261e" : "#000"}">${tr}</text>` : ""}</svg>`; };
  return `<div class="mini"><span>${[0, 1, 2].map((i) => t(i < nc)).join("")}</span><span>${[0, 1].map((i) => c(kz[i])).join("")}</span></div>`; // üstte 3 ceza, altta 2 koz
}
function renderSeats() {
  for (let p = 0; p < 4; p++) {
    const el = $("seat" + p);
    let bd = "";
    if (phase === "play" || phase === "end") {
      if (contract === "koz") bd = `El: ${tricksWon[p]}`;
      else if (contract === "el" || contract === "son") bd = `${contract === "el" ? "El" : "Ceza"}: ${taken[p]}`;
      else bd = `${CEZALAR[contract].kisa}: ${taken[p]}`;
    }
    const kc = p && hands && hands[p] && hands[p].length ? `<span class="kc"><i class="kb"></i>${hands[p].length}</span>` : "";
    el.innerHTML = `<div class="nm">${NAMES[p]}</div>${miniSyms(p)}${kc ? `<div class="bd">${kc}</div>` : ""}${bd ? `<div class="bd">${bd}</div>` : ""}`;
    el.classList.toggle("turn", turn === p && phase === "play");
    el.classList.toggle("bidder", p === chooser && phase !== "idle");
  }
}
function renderTrick(winnerP) {
  for (let p = 0; p < 4; p++) $("slot" + p).innerHTML = "";
  for (const t of trick) {
    const el = cardEl(t.card);
    if (t.fresh) { el.classList.add("pop"); t.fresh = false; }
    if (winnerP === t.p) el.classList.add("win");
    $("slot" + t.p).appendChild(el);
  }
}
function renderHand() {
  const h = $("hand");
  h.innerHTML = "";
  const myTurn = phase === "play" && turn === 0 && !busy;
  const ok = myTurn ? new Set(legal(hands[0]).map(id)) : null;
  const n = hands[0].length, W = h.clientWidth;
  // Telefonda en çok 64 px; geniş ekranda (tablet, katlanır iç ekran, bilgisayar) ekranın boyuna göre büyür
  const cw = W >= 560 && innerHeight > 600 ? Math.round(Math.max(62, Math.min(100, innerHeight * 0.115, W * 0.125))) : Math.max(46, Math.min(64, Math.floor(W * 0.17)));
  h.style.setProperty("--cw", cw + "px");
  const maxA = Math.min(12, n), kavis = cw * 0.25;
  const pay = cw * (0.08 + 1.67 * Math.sin((maxA * Math.PI) / 180)); // dönen kenar kartlar ekrandan taşmasın
  const step = n > 1 ? Math.min(cw * 0.72, (W - cw - pay * 2) / (n - 1)) : 0;
  const x0 = (W - (cw + step * (n - 1))) / 2;
  EL = { x0, step, n, cw, els: [], ok, myTurn };
  hands[0].forEach((c, i) => {
    const el = cardEl(c);
    const t = n > 1 ? (i / (n - 1)) * 2 - 1 : 0; // -1 (sol) … 1 (sağ)
    el.style.left = Math.round(x0 + i * step) + "px";
    el.style.top = Math.round(12 + kavis * t * t) + "px";
    el.style.setProperty("--rot", (t * maxA).toFixed(1) + "deg");
    if (myTurn) el.classList.add(ok.has(id(c)) ? "ok" : "no");
    EL.els.push({ el, c });
    h.appendChild(el);
  });
}
// Kart atma: parmağın altındaki kart kalkar; kaydırınca seçim yandaki karta geçer; bırakınca atılır.
// Parmağı elin altına çekip bırakırsan vazgeçilir. Fareyle tıklamak da aynı şekilde çalışır.
let EL = null, BAS = null;
function elIdx(x) {
  if (!EL || !EL.n) return -1;
  const r = $("hand").getBoundingClientRect(), rx = x - r.left - EL.x0;
  return Math.max(0, Math.min(EL.n - 1, Math.floor(rx / (EL.step || EL.cw))));
}
function elSec(i) {
  if (!EL) return;
  EL.els.forEach((o, k) => o.el.classList.toggle("sec", k === i));
}
$("hand").addEventListener("pointerdown", (e) => {
  if (!EL || !EL.n || e.button > 0) return;
  BAS = { pid: e.pointerId, i: elIdx(e.clientX) };
  try { $("hand").setPointerCapture(e.pointerId); } catch (er) {}
  elSec(BAS.i); e.preventDefault();
});
$("hand").addEventListener("pointermove", (e) => {
  if (!BAS || e.pointerId !== BAS.pid) return;
  const i = elIdx(e.clientX); if (i !== BAS.i) { BAS.i = i; elSec(i); if (navigator.vibrate) try { navigator.vibrate(5); } catch (er) {} }
});
function elBirak(e, iptal) {
  if (!BAS || e.pointerId !== BAS.pid) return;
  const b = BAS; BAS = null; elSec(-1);
  const r = $("hand").getBoundingClientRect();
  if (iptal || e.clientY > r.bottom + 10) return; // aşağı çekip bırakınca vazgeç
  const o = EL && EL.els[b.i]; if (!o || !EL.myTurn) return;
  if (EL.ok.has(id(o.c))) humanPlay(o.c); else { o.el.animate([{ transform: `rotate(var(--rot)) translateX(-4px)` }, { transform: `rotate(var(--rot)) translateX(4px)` }, { transform: `rotate(var(--rot))` }], { duration: 220 }); }
}
$("hand").addEventListener("pointerup", (e) => elBirak(e, false));
$("hand").addEventListener("pointercancel", (e) => elBirak(e, true));
// Masadaki kart boyu masanın genişliğine göre
function fitTable() {
  const t = $("table"), W = t.clientWidth;
  // Geniş masada boy da hesaba katılır: isim kutularına değmeden 100 px'e kadar büyür. Masa basıksa isimler kartların yanına geçer.
  const genis = W >= 560 && innerHeight > 600, H = t.clientHeight, basik = genis && H < 480;
  t.classList.toggle("basik", basik);
  const koltuk = genis ? Math.max($("seat2").offsetHeight, $("seat0").offsetHeight) + 22 : 0;
  const boy = basik ? Math.min((H - 28) / 2.9, (H / 2 - koltuk) / 0.725) : (H / 2 - koltuk) / 1.45;
  const cw = genis ? Math.max(50, Math.min(100, Math.floor(W * 0.16), Math.floor(boy))) : Math.max(44, Math.min(62, Math.floor(W * 0.16)));
  t.style.setProperty("--cw", cw + "px");
  t.style.setProperty("--mcw", cw + "px");
}
let fitT; window.addEventListener("resize", () => { clearTimeout(fitT); fitT = setTimeout(() => { fitTable(); if (hands && hands[0]) renderHand(); }, 120); });
function render() { renderInfo(); renderSeats(); renderHand(); fitTable(); }

// ---------- El akışı ----------
let roundId = 0;
function newRound() {
  if (G.round >= 20) return gameOver();
  if (phase === "choose" || phase === "play") return; // çift tıklamaya karşı
  chooser = G.round % 4;
  const d = newDeck();
  hands = [0, 1, 2, 3].map((i) => d.slice(i * 13, i * 13 + 13));
  hands.forEach(sortHand);
  trick = []; tricksWon = [0, 0, 0, 0]; taken = [0, 0, 0, 0]; played = new Set(); takenBy = {};
  voids = [{}, {}, {}, {}]; kInfo = KingAI.newInfo();
  contract = null; trump = null; trumpBroken = false; heartsBroken = false;
  phase = "choose"; turn = -1;
  if (window.CardSfx) CardSfx.deal(13);
  renderTrick(); render();
  if (chooser === 0) showChoosePanel();
  else {
    setStatus(`${NAMES[chooser]} oyun seçiyor…`);
    const rid = ++roundId;
    setTimeout(() => { if (rid !== roundId || phase !== "choose") return; const c = aiChoose(chooser); startPlay(c.ct, c.trump); }, 900 * KartMasa.hiz());
  }
}
function showChoosePanel() {
  const av = available(0);
  setStatus(ilkSecim(0) ? "Seçim sende. İlk seçimde koz söylenmez, bir ceza seç." : "Seçim sende. Ne oynayalım?");
  const panel = $("ctPanel");
  panel.innerHTML = "";
  if (ilkSecim(0)) {
    const b = document.createElement("button");
    b.className = "locked"; b.disabled = true;
    b.innerHTML = `🔒 Koz <small style="opacity:.8">(ilk seçimde yok)</small>`;
    panel.appendChild(b);
  }
  for (const k of av) {
    const b = document.createElement("button");
    if (k === "koz") b.innerHTML = `Koz <small style="opacity:.6">(${2 - G.kozCount[0]} hak)</small>`;
    else b.innerHTML = `${CEZALAR[k].ad} <small style="opacity:.6">${2 - G.typeUsed[k]}</small>`;
    if (k === "koz") b.style.borderColor = "var(--accent)";
    b.onclick = () => {
      panel.classList.remove("show");
      if (k === "koz") showTrumpPanel(); else startPlay(k);
    };
    panel.appendChild(b);
  }
  panel.classList.add("show");
}
function showTrumpPanel() {
  setStatus("Kozu seç:");
  const panel = $("trumpPanel");
  panel.innerHTML = "";
  for (const s of SUITS) {
    const b = document.createElement("button");
    b.className = "suit" + (isRed(s) ? " red" : "");
    b.textContent = s;
    b.onclick = () => { panel.classList.remove("show"); startPlay("koz", s); };
    panel.appendChild(b);
  }
  panel.classList.add("show");
}
async function startPlay(ct, t) {
  contract = ct; trump = ct === "koz" ? t : null;
  if (ct === "koz") G.kozCount[chooser]++;
  else { G.cezaCount[chooser]++; G.typeUsed[ct]++; }
  phase = "play";
  turn = chooser;
  const desc = ct === "koz" ? `koz <b>${t} ${SUIT_NAMES[t]}</b>` : `<b>${CEZALAR[ct].ad}</b> (${CEZALAR[ct].aciklama})`;
  setStatus(`${chooser === 0 ? "Sen" : NAMES[chooser]} ${desc} seçti${chooser === 0 ? "n" : ""}.`);
  render();
  await wait(1200);
  playTurn();
}
async function playTurn() {
  renderSeats();
  if (turn === 0) {
    setStatus(trick.length === 0 ? "Sıra sende, bir kart aç." : "Sıra sende.");
    renderHand();
  } else {
    if (trick.length) setStatus(`${NAMES[turn]} oynuyor…`);
    renderHand();
    const me = turn;
    await wait(60); // "oynuyor…" yazısı görünsün, sonra düşünsün
    if (phase !== "play" || turn !== me || me <= 0 || !hands[me]) return;
    const t0 = performance.now(), c = aiPick(me);
    await wait(Math.max(80, 320 - (performance.now() - t0)));
    if (phase !== "play" || turn !== me) return;
    playCard(me, c);
  }
}
function humanPlay(c) {
  if (phase !== "play" || turn !== 0 || busy) return;
  playCard(0, c);
}
function handOver() {
  if (contract === "koz" || contract === "el" || contract === "son") return hands[0].length === 0;
  const total = taken.reduce((a, b) => a + b, 0);
  return total >= MAX_ITEMS[contract] || hands[0].length === 0;
}
async function playCard(p, c) {
  if (window.CardSfx) CardSfx.play();
  KingAI.observe(kInfo, p, c, kState());
  hands[p] = hands[p].filter((x) => id(x) !== id(c));
  if (trick.length && c.s !== trick[0].card.s) voids[p][trick[0].card.s] = true;
  trick.push({ p, card: c, fresh: true });
  played.add(id(c));
  if (contract === "koz" && c.s === trump) trumpBroken = true;
  if (c.s === "♥") heartsBroken = true;
  renderTrick();
  if (trick.length < 4) {
    turn = (p + 1) % 4;
    renderHand();
    return playTurn();
  }
  busy = true;
  const w = trickWinner(trick).p;
  const trickNo = 13 - hands[0].length; // 1..13
  tricksWon[w]++;
  const pen = contract === "koz" ? 0 : penaltyOf(contract, trick.map((t) => t.card), trickNo);
  taken[w] += pen;
  if (contract !== "koz") trick.forEach((t) => { if (isPenaltyCard(t.card) || (contract === "kupa" && t.card.s === "♥")) takenBy[id(t.card)] = w; });
  turn = -1;
  renderTrick(w);
  render();
  let msg = w === 0 ? "Eli <b>sen</b> aldın" : `Eli <b>${NAMES[w]}</b> aldı`;
  if (contract === "koz") msg += w === 0 ? " 👏" : ".";
  else if (pen) msg += ` <span class="neg">(−${pen * CEZALAR[contract].puan})</span>`;
  else msg += ".";
  setStatus(msg);
  await wait(1100);
  if (window.CardSfx) CardSfx.collect();
  trick = [];
  renderTrick();
  busy = false;
  if (handOver()) return endRound();
  turn = w;
  playTurn();
}
function endRound() {
  phase = "end";
  const deltas = [0, 1, 2, 3].map((p) => contract === "koz" ? tricksWon[p] * 50 : -taken[p] * CEZALAR[contract].puan);
  deltas.forEach((d, p) => (G.scores[p] += d));
  G.history.push({ el: G.round + 1, secen: chooser, ct: contract, trump, oyun: contract === "koz" ? "Koz " + trump : CEZALAR[contract].ad, deltas });
  G.round++;
  if (G.round >= 20 && !G.sonuc) {
    // Yıldız (token.js): birinci ayırdığının 3 katını, ikinci Yıldızını geri alır; puan eşitse o sıraların payı bölünür
    const n = Token.sira(G.scores), not = n.sira === 1 ? (n.esit > 1 ? "🤝 Birinciliği paylaştın:" : "🥇 Birinci oldun:") : n.sira === 2 ? (n.esit > 1 ? "🥈 İkinciliği paylaştın:" : "🥈 İkinci oldun:") : "";
    G.sonuc = Token.sonuc("king", G.stake || 0, 4, n.kat, not);
  }
  save();
  render();
  const rows = [0, 1, 2, 3].map((p) => `
    <tr><td style="text-align:left">${NAMES[p]}${p === chooser ? " 👑" : ""}</td>
    <td class="${deltas[p] < 0 ? "neg" : deltas[p] > 0 ? "pos" : ""}">${deltas[p] > 0 ? "+" : ""}${deltas[p]}</td>
    <td><b>${G.scores[p]}</b></td></tr>`).join("");
  const last = G.round >= 20;
  $("modal").innerHTML = `
    <h2>${contractName(contract)} bitti</h2>
    <p>El ${G.round}/20 · Seçen: ${NAMES[chooser]}</p>
    <table><tr><th></th><th>Bu el</th><th>Toplam</th></tr>${rows}</table>
    <button class="btn" id="next">${last ? "Sonucu gör" : "Sonraki el"}</button>
    <button class="btn" id="cet2" style="margin-top:8px;background:transparent;color:var(--ink);border-color:var(--line)">📋 Cetveli gör</button>${last ? "" : CIKIS("Oyun kaydedilir; döndüğünde kaldığın yerden devam edersin.")}`;
  $("overlay").classList.add("show");
  $("cet2").onclick = showCetvel;
  $("next").onclick = () => { $("overlay").classList.remove("show"); last ? gameOver() : newRound(); };
  setStatus("");
}
function gameOver() {
  phase = "idle";
  const order = [0, 1, 2, 3].sort((a, b) => G.scores[b] - G.scores[a]);
  const winner = order[0];
  window.Rapor && Rapor.oyun("king", winner === 0);
  const rows = order.map((p, i) => `<tr><td style="text-align:left">${["🥇", "🥈", "🥉", "4."][i]} ${NAMES[p]}</td><td class="${G.scores[p] < 0 ? "neg" : "pos"}"><b>${G.scores[p]}</b></td></tr>`).join("");
  $("modal").innerHTML = `
    <h2>${G.scores[order[0]] === G.scores[order[1]] ? "🤝 Birincilik paylaşıldı" : winner === 0 ? "🎉 Kazandın!" : `${NAMES[winner]} kazandı`}</h2>
    <p>20 el tamamlandı</p>
    <table>${rows}</table>
    ${(G.sonuc && G.sonuc.html) || ""}
    <button class="btn" id="again">${Token.yeter() ? "Yeni oyun" : "Devam"}</button>
    <button class="btn" id="cet3" style="margin-top:8px;background:transparent;color:var(--ink);border-color:var(--line)">📋 Cetveli gör</button>${CIKIS()}`;
  $("cet3").onclick = showCetvel;
  $("overlay").classList.add("show");
  $("again").onclick = () => showRules(false);
  try { localStorage.removeItem("kingGame"); } catch (e) {}
}

// ---------- Cetvel ----------
const isKozH = (h) => h.ct === "koz" || (h.oyun || "").startsWith("Koz");
const ctKey = (h) => h.ct || CEZA_KEYS.find((k) => CEZALAR[k].ad === h.oyun);
function tri(h) {
  const on = !!h;
  const lbl = on ? CEZALAR[ctKey(h)]?.kisa || "" : "";
  return `<div class="sym"><svg viewBox="0 0 40 36" width="18" height="16"><polygon points="20,3 37,33 3,33" fill="${on ? "rgba(224,71,58,.85)" : "none"}" stroke="${on ? "#e0473a" : "#666"}" stroke-width="2.5" stroke-linejoin="round"/></svg><i>${lbl || "&nbsp;"}</i></div>`;
}
function circ(h) {
  const on = !!h, t = on ? (h.trump || h.oyun.replace("Koz ", "")) : "";
  const red = t === "♥" || t === "♦";
  return `<div class="sym"><svg viewBox="0 0 36 36" width="16" height="16"><circle cx="18" cy="18" r="15" fill="${on ? "#e0a24f" : "none"}" stroke="${on ? "#e0a24f" : "#666"}" stroke-width="2.5"/>${on ? `<text x="18" y="25" text-anchor="middle" font-size="19" fill="${red ? "#b3261e" : "#000"}">${t}</text>` : ""}</svg><i>${on ? "Koz" : "&nbsp;"}</i></div>`;
}
function showCetvel() {
  const H = G.history || [];
  const HC = histCur();
  const blocks = [0, 1, 2, 3].map((p) => {
    const mine = HC.filter((h) => h.secen === p);
    const cz = mine.filter((h) => !isKozH(h)), kz = mine.filter(isKozH);
    let topCeza = 0, topKoz = 0;
    H.forEach((h) => (isKozH(h) ? (topKoz += h.deltas[p]) : (topCeza += h.deltas[p])));
    const sc = G.scores[p];
    return `<div class="blk${p === chooser && phase !== "idle" ? " cur" : ""}">
      <div class="bn">${NAMES[p]}</div>
      <div class="syms">${[0, 1, 2].map((i) => tri(cz[i])).join("")}<span class="sp"></span>${[0, 1].map((i) => circ(kz[i])).join("")}</div>
      <div class="bt2"><span>C <b class="neg">${topCeza}</b></span><span>K <b class="pos">+${topKoz}</b></span><span class="pp ${sc < 0 ? "neg" : sc > 0 ? "pos" : ""}">${sc}</span></div>
    </div>`;
  }).join("");
  // Ceza listesi: her ceza 2 kez; kullanılanlar kırmızı çizilir
  const list = CEZA_KEYS.map((k) => {
    const u = G.typeUsed[k];
    const marks = [0, 1].map((i) => `<span class="mk${i < u ? " on" : ""}"></span>`).join("");
    return `<div class="cz${u >= 2 ? " done" : ""}"><span class="cn">${CEZALAR[k].ad}</span>${marks}</div>`;
  }).join("");
  // Kalan potansiyel
  const kozKalan = 8 - G.kozCount.reduce((a, b) => a + b, 0);
  const cezaKalan = CEZA_KEYS.reduce((a, k) => a + (2 - G.typeUsed[k]) * CEZA_TOPLAM[k], 0);
  const kozPuan = kozKalan * 13 * 50;
  const lead = Math.max(...G.scores);
  const pot = [0, 1, 2, 3].map((p) => {
    const best = G.scores[p] + kozPuan; // tüm kalan koz ellerini alırsa, hiç ceza yemezse
    const fark = lead - G.scores[p];
    const ok = best >= lead;
    return `<tr><td style="text-align:left">${NAMES[p]}</td><td>${fark ? "−" + fark : "lider"}</td><td class="${ok ? "pos" : "neg"}">${best}</td><td>${ok ? "✔" : "✘"}</td></tr>`;
  }).join("");
  const cur = phase === "play" && contract ? `<tr class="next"><td>${G.round + 1}</td><td class="oy">${contractName(contract)}<br>${NAMES[chooser]} 👑 · oynanıyor</td><td colspan="4">…</td></tr>` : "";
  const body = H.map((h) => `<tr><td>${h.el}</td><td class="oy">${isKozH(h) ? `<b style="color:var(--accent)">${h.oyun}</b>` : h.oyun}<br><span style="color:var(--muted)">${NAMES[h.secen]}</span></td>${h.deltas.map((d) => `<td class="${d < 0 ? "neg" : d > 0 ? "pos" : ""}">${d > 0 ? "+" : ""}${d || "·"}</td>`).join("")}</tr>`).join("");
  $("modal2").innerHTML = `
    <h2>📋 Cetvel</h2>
    <p>El ${Math.min(G.round, 20)}/20 · △ ceza (3) · ○ koz (2)</p>
    <div class="grid4">${blocks}</div>
    <div class="czl">${list}</div>
    <div class="potk">
      <div><span>Kalan koz</span><b>${kozKalan} oyun</b><br><i>${kozPuan} puan dağıtılacak</i></div>
      <div><span>Kalan ceza</span><b>${CEZA_KEYS.reduce((a, k) => a + 2 - G.typeUsed[k], 0)} oyun</b><br><i>−${cezaKalan} puan dağıtılacak</i></div>
    </div>
    <table class="cet"><tr><th style="text-align:left">Çıkabilir mi?</th><th>Lidere fark</th><th>En iyi ihtimal</th><th></th></tr>${pot}</table>
    <p style="font-size:9.5px;margin-top:-5px;color:var(--muted)">En iyi ihtimal: kalan tüm kozları alıp hiç ceza yemezse (lider sabit kalırsa).</p>
    <details><summary style="cursor:pointer;color:var(--accent);font-size:12px;margin-bottom:4px">El el detay</summary>
    <table class="cet"><tr><th>#</th><th style="text-align:left">Oyun · seçen</th>${NAMES.map((n) => `<th>${n}</th>`).join("")}</tr>${body}${cur}</table></details>
    <button class="btn" id="cetClose">Kapat</button>`;
  $("overlay2").classList.add("show");
  $("cetClose").onclick = () => $("overlay2").classList.remove("show");
}
$("cetBtn").onclick = showCetvel;
$("scores").onclick = showCetvel;

function showRules(resume) {
  // Yeni oyun Yıldız ister (token.js); Yıldız bittiyse bekleme ya da İş Bankası sorusu gelir
  const goster = () => $("overlay").classList.add("show");
  if (!resume && !Token.yeter()) return Token.kilit($("modal"), { goster, devam: () => showRules(false) });
  const stake = resume && G && G.stake;
  // Kısa pencere: Yıldız ve Başla üstte/altta hep görünür; isimler ve kurallar açılır kutuda
  $("modal").innerHTML = `<h2>👑 King</h2>
    ${resume ? (stake ? `<div class="tkBox">⭐ Ortada <b>${Token.fmt(stake)}</b> Yıldız var; oyunu bitirince sonucunu alırsın.</div>` : "") : '<div id="tkSec"></div><div class="tkNot">Birinciye <b>3 katı</b> · ikinciye iade · eşitlikte pay bölünür. Bakiyen Batak, King ve Balayı King\'de ortak.</div>'}
    ${resume ? "" : `<label class="ykSec"><input type="checkbox" id="ykChk"${ykKayit() ? " checked" : ""}><i></i><span><b>Yükseltme zorunlu</b><small id="ykAcik"></small></span></label>`}
    <details class="mDet"><summary>👥 Oyuncu isimleri</summary>${ISIM.html([["ben", "Sen", "Senin adın"], ["sag", "Sadosan", "Sağındaki"], [null, "Sadolayn", "Karşındaki"], ["sol", "Sadocan", "Solundaki"]])}</details>
    <details class="mDet"><summary>📖 Kurallar</summary>${KURAL()}</details>
    <div class="tkAlt"><button class="btn" id="start">${resume ? "Devam et" : "Başla"}</button>
    ${resume ? `<button class="btn" id="fresh" style="margin-top:8px;background:transparent;color:var(--muted);border-color:var(--line)">Yeni oyun başlat</button>${stake ? `<p style="font-size:12px;margin:8px 0 0">Yeni oyunda yarım kalan ${Token.fmt(stake)} Yıldız geri gelmez.</p>` : ""}` : ""}${CIKIS()}</div>`;
  goster();
  ISIM.bind($("modal"), () => { setNames(); try { renderInfo(); } catch (e) {} });
  if (resume) {
    $("start").onclick = () => { $("overlay").classList.remove("show"); newRound(); };
    $("fresh").onclick = () => showRules(false);
    return;
  }
  const yk = $("ykChk"), ykYaz = () => ($("ykAcik").textContent = yk.checked ? "Koz oyununda renge uyarken büyüğünü atmak zorundasın" : "Renge uyman yeter; yalnızca koz açılınca yükseltilir");
  yk.onchange = () => { ykYaz(); try { localStorage.setItem("kingYuk", yk.checked ? "1" : "0"); } catch (e) {} };
  ykYaz();
  const sec = Token.secici($("tkSec"), "king");
  sec.onChange = (v) => ($("start").textContent = `Başla · ${Token.fmt(v)} Yıldız`); sec.sync();
  $("start").onclick = () => {
    const v = sec.deger();
    if (!Token.koy(v)) return showRules(false);
    newGame(); G.stake = v; G.yuk = yk.checked; KingAI.yuk(yukOn()); save();
    $("overlay").classList.remove("show"); newRound();
  };
}

const saved = load();
if (saved) G = saved; else newGame();
KingAI.yuk(yukOn());
renderInfo();
fitTable();
showRules(!!saved && (saved.round > 0 || !!saved.stake));
