// Kurallar: başlangıç penceresinde ve ⚙️ Ayarlar'da aynı metin
const KURAL = () => `<ul class="rules">
      <li>İki kişilik King. Her oyuncunun önünde <b>10 kapalı kart</b>, üstlerinde <b>10 açık kart</b> ve elinde <b>6 kart</b> olur (26 kart, 26 el).</li>
      <li>Açık kartlar ve elindeki kartlar oynanabilir. Açık kart oynanınca altındaki kapalı kart açılır.</li>
      <li>${DEALS} el oynanır. Her oyuncu sırayla seçer ve her oyunu bir kez seçebilir: <b>♣ ×1, ♦ ×2, ♥ ×3, ♠ ×4, Kozsuz ×5</b>.</li>
      <li>Aldığın her el, oyunun çarpanı kadar puan. En çok puanı toplayan kazanır.</li>
      <li>Renge uymak zorunlu. <b>Yükseltme</b> (başlarken seçilir) açıksa renge uyarken mümkünse büyüğünü atmak zorundasın; kapalıysa renge uyman yeter, yalnızca koz açılınca yükseltilir. Renk yoksa koz atılır. Koz kırılmadan kozla açılmaz.</li>
      <li>Sadolayn'ın şansı biraz yaver gider: dağıtımda eline genellikle güçlü kartlar gelir 😉</li>
      <li><b>Yıldız:</b> Oyuna Yıldız ayırarak başlarsın. Kazanırsan ayırdığının <b>2 katını</b> alırsın, berabere biterse Yıldızın iade edilir. Bakiyen Batak ve King'le ortak; biterse 3 saat sonra İş Bankası sorusu gelir.</li>
    </ul>`;
if (window.KartMasa) KartMasa.kurallar = KURAL;
const SUITS = ["♠", "♥", "♣", "♦"];
const SUIT_NAMES = { "♠": "Maça", "♥": "Kupa", "♣": "Sinek", "♦": "Karo" };
const RANKS = { 11: "J", 12: "Q", 13: "K", 14: "A" };
let NAMES = [];
// Açılır pencerelerden oyunlar sayfasına dönüş (pencere açıkken üstteki 🎮 düğmesine dokunulamıyor)
const CIKIS = (not) => `<button type="button" class="btn" data-cikis style="margin-top:8px;background:transparent;color:var(--ink);border-color:var(--line)">🎮 Oyunlardan çık</button>${not ? `<p style="font-size:12px;margin:6px 0 0;color:var(--muted)">${not}</p>` : ""}`;
document.addEventListener("click", (e) => { if (e.target.closest && e.target.closest("[data-cikis]")) location.href = "oyunlar.html"; });
// Rakip her zaman Sadolayn; senin adını yazabilirsin (en fazla 8 karakter)
function setNames() { NAMES = [ISIM.ben(), "Sadolayn"]; }
setNames();
// Oyunlar ve çarpanları
const GAMES = [
  { k: "♣", ad: "Sinek koz", x: 1 },
  { k: "♦", ad: "Karo koz", x: 2 },
  { k: "♥", ad: "Kupa koz", x: 3 },
  { k: "♠", ad: "Maça koz", x: 4 },
  { k: "NT", ad: "Kozsuz", x: 5 },
];
const GK = Object.fromEntries(GAMES.map((g) => [g.k, g]));
const DEALS = 10;
const isRed = (s) => s === "♥" || s === "♦";
const rankText = (r) => RANKS[r] || String(r);
const id = (c) => c.s + c.r;
const $ = (x) => document.getElementById(x);
const wait = (ms) => KartMasa.wait(ms);

let G, hands, piles, trick, turn, tricksWon, played, game, trump, trumpBroken, chooser, phase = "idle", busy = false;
let voids = [{}, {}];

const ykKayit = () => { try { return localStorage.getItem("balayiYuk") !== "0"; } catch (e) { return true; } };
const yukOn = () => !(G && G.yuk === false); // eski kayıtlarda alan yok: zorunlu sayılır
function newGame() { G = { round: 0, scores: [0, 0], used: [[], []], history: [] }; save(); }
function save() { try { localStorage.setItem("balayiGame", JSON.stringify(G)); } catch (e) {} }
function load() {
  try { const g = JSON.parse(localStorage.getItem("balayiGame") || "null"); if (g && typeof g.round === "number" && g.round < DEALS) return g; } catch (e) {}
  return null;
}

// ---------- Kartlar ----------
function newDeck() {
  const d = [];
  for (const s of SUITS) for (let r = 2; r <= 14; r++) d.push({ s, r });
  for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
  return d;
}
function sortHand(h) { h.sort((a, b) => SUITS.indexOf(a.s) - SUITS.indexOf(b.s) || b.r - a.r); }
const cardEl = (c) => KartMasa.el(c);
const backEl = () => KartMasa.back();

// Oynanabilir kartlar: el + masadaki açık (üstteki) kartlar
const tops = (p) => piles[p].filter((st) => st.length).map((st) => st[st.length - 1]);
const playable = (p) => [...hands[p], ...tops(p)];

// ---------- Kurallar ----------
function beats(a, b) {
  if (a.s === b.s) return a.r > b.r;
  if (trump && a.s === trump) return true;
  return false;
}
function legal(p) {
  const cs = playable(p);
  if (!trick.length) {
    if (trump && !trumpBroken) { const nt = cs.filter((c) => c.s !== trump); if (nt.length) return nt; }
    return cs;
  }
  const lead = trick[0].card;
  const same = cs.filter((c) => c.s === lead.s);
  if (same.length) {
    if (!yukOn() && lead.s !== trump) return same; // yükseltmesiz: renge uymak yeter (koz açıldıysa yine yükseltilir)
    const higher = same.filter((c) => c.r > lead.r);
    return higher.length ? higher : same; // renge uy, mümkünse yükselt
  }
  if (trump) { const tr = cs.filter((c) => c.s === trump); if (tr.length) return tr; } // renk yoksa koz at
  return cs;
}

// ---------- Bilgisayar ----------
// Sadolayn balayiai.js ile "düşünür": görmediği kartları (senin elin ve kapalı kartlar) ipuçlarına uyarak
// yüzlerce kez dağıtıp her kartı elin sonuna kadar dener; oyun seçerken de her oyunu çarpanıyla tartar.
let bInfo = BalayiAI.newInfo();
const bState = () => ({ h: hands, pl: piles, trick: trick.map((t) => ({ p: t.p, card: t.card })), T: trump, tb: trumpBroken, played, tw: tricksWon, turn, v: voids });
const botPick = (p) => (BalayiAI.yuk(yukOn()), BalayiAI.pick(bState(), p, bInfo, { ms: 650 }));
const botChoose = (p) => (BalayiAI.yuk(yukOn()), BalayiAI.choose(bState(), p, bInfo, GAMES.filter((g) => !G.used[p].includes(g.k)), { n: 150 }));

// ---------- Ekran ----------
function setStatus(t) { $("status").innerHTML = t ? `<span>${t}</span>` : ""; }
function gameName() { return game ? (GK[game].ad + (game !== "NT" ? " " + game : "") + ` ×${GK[game].x}`) : "–"; }
function renderInfo() {
  $("info").innerHTML = `<span style="white-space:nowrap">El: <b>${Math.min(G.round + 1, DEALS)}/${DEALS}</b>${G.stake ? `<small style="font-size:11px"> · ⭐${Token.fmt(G.stake)}</small>` : ""}</span><br>${phase === "play" || phase === "end" ? `<b>${game === "NT" ? "Kozsuz" : "Koz " + game}</b> ×${GK[game].x}<small style="font-size:11px;color:#9a9a9a"> · ${yukOn() ? "yükseltmeli" : "yükseltmesiz"}</small>` : "Seçim: " + (chooser != null ? NAMES[chooser] : "–")}`;
  $("scores").innerHTML = G.scores.map((s, p) => `<div>${NAMES[p]}<b class="${s > G.scores[1 - p] ? "pos" : ""}">${s}</b></div>`).join("");
}
function renderWho() {
  for (const p of [0, 1]) {
    const el = $("who" + p);
    const handInfo = p === 1 && hands ? `<span class="oppHand">${hands[1].map(() => '<i class="mini kb"></i>').join("")}</span>` : "";
    const used = GAMES.map((g) => G.used[p].includes(g.k) ? `<s style="opacity:.45">${g.k === "NT" ? "KZ" : g.k}</s>` : (g.k === "NT" ? "KZ" : g.k + "\uFE0E")).join(" ");
    el.innerHTML = `<span><span class="nm">${NAMES[p]}${p === chooser && phase !== "idle" ? " 👑" : ""}</span> <span class="bd">· El: ${tricksWon ? tricksWon[p] : 0}</span></span>${handInfo || `<span class="bd" style="font-size:12px">${used}</span>`}`;
    el.classList.toggle("turn", turn === p && phase === "play");
  }
}
function renderPiles() {
  const myTurn = phase === "play" && turn === 0 && !busy;
  const ok = myTurn ? new Set(legal(0).map(id)) : null;
  for (const p of [0, 1]) {
    const box = $("piles" + p);
    box.innerHTML = "";
    piles[p].forEach((st) => {
      const d = document.createElement("div");
      d.className = "pile" + (st.length ? "" : " empty");
      if (st.length === 2) d.appendChild(backEl());
      if (st.length) {
        const c = st[st.length - 1], el = cardEl(c);
        el.classList.add("top");
        if (p === 0 && myTurn) {
          if (ok.has(id(c))) { el.classList.add("ok"); el.onclick = () => humanPlay(c); } else el.classList.add("no");
        }
        d.appendChild(el);
      }
      box.appendChild(d);
    });
  }
}
function renderHand() {
  const h = $("hand"); h.innerHTML = "";
  const myTurn = phase === "play" && turn === 0 && !busy;
  const ok = myTurn ? new Set(legal(0).map(id)) : null;
  const n = hands[0].length, W = h.clientWidth, cw = parseFloat(getComputedStyle(h).getPropertyValue("--cw")) || 56;
  const step = n > 1 ? Math.min(cw + 6, (W - cw) / (n - 1)) : 0;
  const x0 = (W - (cw + step * (n - 1))) / 2;
  hands[0].forEach((c, i) => {
    const el = cardEl(c);
    el.style.left = Math.round(x0 + i * step) + "px";
    if (myTurn) { if (ok.has(id(c))) { el.classList.add("ok"); el.onclick = () => humanPlay(c); } else el.classList.add("no"); }
    h.appendChild(el);
  });
}
// Ekrana sığdır: kart boyu önce genişliğe, sonra ekran yüksekliğine göre ayarlanır
// Telefonda dik: 5'erli iki sıra. Geniş ekranda 5'erli ve 10'arlı dizilişten kartı daha büyük gösteren seçilir (en çok 100 px).
// Telefon yatayken hep 10'arlı tek sıra: masa solda, el sağda durur.
function fit() {
  const t = $("table"), h = $("hand"), gap = 6;
  const yatay = innerHeight <= 600 && innerWidth > innerHeight, genis = !yatay && innerWidth >= 700;
  const pay = genis ? 28 : 16, govde = document.body;
  const alt = (e) => e.getBoundingClientRect().bottom + window.scrollY, ust = (e) => e.getBoundingClientRect().top;
  const set = (v) => { t.style.setProperty("--cw", v + "px"); h.style.setProperty("--cw", v + "px"); };
  const dene = (kol, enBuyuk, enKucuk) => {
    t.style.setProperty("--kol", kol);
    if (genis) govde.style.setProperty("--en", Math.min(innerWidth, 1120) + "px"); else govde.style.removeProperty("--en");
    let cw = Math.max(enKucuk, Math.min(enBuyuk, Math.floor((t.clientWidth - pay - gap * (kol - 1)) / kol)));
    set(cw);
    const over = () => (yatay ? alt(t) - ust(t) - innerHeight + 14 : alt(h) - innerHeight + 8);
    // Taşan boy, sütundaki kart sayısına bölünerek küçültülür: birkaç adımda oturur
    const kat = (kol === 10 ? 3 : 5) + (yatay ? 0 : 1);
    for (let o; cw > enKucuk && (o = over()) > 0;) set((cw = Math.max(enKucuk, cw - Math.max(1, Math.floor(o / (kat * 1.45))))));
    return cw;
  };
  let kol = yatay ? 10 : 5, cw;
  if (genis) {
    const bes = dene(5, 100, 40), on = dene(10, 100, 40);
    kol = on >= bes ? 10 : 5; cw = Math.max(on, bes);
    t.style.setProperty("--kol", kol); set(cw);
    // Gövde, seçilen dizilişe göre daralır: yığınların arası açılmaz
    govde.style.setProperty("--en", Math.max(560, kol * cw + (kol - 1) * (gap + 8) + pay + 22) + "px");
  } else cw = dene(kol, 66, yatay ? 30 : 40);
}
function renderTrick(w) {
  for (const p of [0, 1]) $("slot" + p).innerHTML = "";
  for (const t of trick) {
    const el = cardEl(t.card);
    if (t.fresh) { el.classList.add("pop"); t.fresh = false; }
    if (w === t.p) el.classList.add("win");
    $("slot" + t.p).appendChild(el);
  }
}
function render() { renderInfo(); renderWho(); renderPiles(); fit(); renderHand(); } // kartlar dizildikten sonra ekrana sığdır

// ---------- El akışı ----------
function newRound() {
  if (G.round >= DEALS) return gameOver();
  chooser = G.round % 2;
  // Sadolayn şanslıdır: 4 karıştırmadan ona en güçlü kartları veren dağıtım seçilir
  const pow = (d) => { let a = 0, b = 0; d.forEach((c, i) => { const v = Math.max(0, c.r - 9) ** 1.6; const p = i < 40 ? (i % 20 < 10 ? 0 : 1) : (i < 46 ? 0 : 1); if (p) b += v; else a += v; }); return b - a; };
  let d = newDeck(); for (let i = 0; i < 3; i++) { const e = newDeck(); if (pow(e) > pow(d)) d = e; }
  // her oyuncuya 10 kapalı + üstüne 10 açık, kalan 12 kart 6'şar ele
  piles = [[], []];
  let k = 0;
  for (const p of [0, 1]) for (let i = 0; i < 10; i++) piles[p].push([d[k++]]);
  for (const p of [0, 1]) for (let i = 0; i < 10; i++) piles[p][i].push(d[k++]);
  hands = [d.slice(40, 46), d.slice(46, 52)];
  hands.forEach(sortHand);
  trick = []; tricksWon = [0, 0]; played = new Set(); voids = [{}, {}]; bInfo = BalayiAI.newInfo();
  game = null; trump = null; trumpBroken = false;
  phase = "choose"; turn = -1;
  if (window.CardSfx) CardSfx.deal(13);
  renderTrick(); render();
  if (chooser === 0) showChoosePanel();
  else { setStatus(`${NAMES[1]} oyun seçiyor…`); setTimeout(() => startPlay(botChoose(1)), 1000 * KartMasa.hiz()); }
}
function hidePanel() { $("ctPanel").classList.remove("show"); $("mid").classList.remove("choosing"); }
function showChoosePanel() {
  setStatus("Seçim sende. Açık kartlarına ve eline bakıp oyunu seç:");
  const panel = $("ctPanel"); panel.innerHTML = "";
  for (const g of GAMES) {
    const b = document.createElement("button");
    if (g.k === "♥" || g.k === "♦") b.className = "red";
    b.innerHTML = `<b>${g.k === "NT" ? "KZ" : g.k + "\uFE0E"}</b>${g.k === "NT" ? "Kozsuz" : SUIT_NAMES[g.k]}<small>×${g.x}</small>`;
    if (G.used[0].includes(g.k)) b.disabled = true;
    else b.onclick = () => { hidePanel(); startPlay(g.k); };
    panel.appendChild(b);
  }
  panel.classList.add("show"); $("mid").classList.add("choosing");
}
async function startPlay(k) {
  game = k; trump = k === "NT" ? null : k;
  G.used[chooser].push(k);
  phase = "play";
  turn = 1 - chooser; // seçmeyen oyuncu ilk kartı açar
  setStatus(`${chooser === 0 ? "Sen" : NAMES[chooser]} <b>${GK[k].ad}${trump ? " " + trump : ""}</b> seçti${chooser === 0 ? "n" : ""} · her el ×${GK[k].x} puan`);
  render();
  await wait(1300);
  playTurn();
}
async function playTurn() {
  renderWho();
  if (turn === 0) { setStatus(trick.length ? "Sıra sende." : "Sıra sende, bir kart aç."); renderPiles(); renderHand(); }
  else if (turn === 1) {
    // Sıra gerçekten Sadolayn'daysa ve bu arada değişmediyse oyna (duyuru sırasında hızlı kart atılırsa çift oynamasın)
    const ok = () => phase === "play" && turn === 1 && !busy;
    renderPiles(); renderHand(); await wait(60);
    if (!ok()) return;
    const t0 = performance.now(), c = botPick(1);
    await wait(Math.max(100, 590 - (performance.now() - t0)));
    if (ok()) playCard(1, c);
  }
}
function humanPlay(c) { if (phase === "play" && turn === 0 && !busy) playCard(0, c); }
async function playCard(p, c) {
  if (window.CardSfx) CardSfx.play();
  BalayiAI.observe(bInfo, p, c, bState());
  const hi = hands[p].findIndex((x) => id(x) === id(c));
  if (hi >= 0) hands[p].splice(hi, 1);
  else {
    const st = piles[p].find((s) => s.length && id(s[s.length - 1]) === id(c));
    st.pop();
    if (st.length && window.CardSfx) setTimeout(() => CardSfx.flip && CardSfx.flip(), 150);
  }
  if (trick.length && c.s !== trick[0].card.s) voids[p][trick[0].card.s] = true;
  trick.push({ p, card: c, fresh: true });
  played.add(id(c));
  if (trump && c.s === trump) trumpBroken = true;
  renderTrick();
  if (trick.length < 2) { turn = 1 - p; return playTurn(); }
  busy = true;
  const w = beats(trick[1].card, trick[0].card) ? trick[1].p : trick[0].p;
  tricksWon[w]++;
  turn = -1;
  renderTrick(w); render();
  setStatus((w === 0 ? "Eli <b>sen</b> aldın" : `Eli <b>${NAMES[1]}</b> aldı`) + ` <span style="color:var(--muted)">(+${GK[game].x})</span>`);
  await wait(1000);
  if (window.CardSfx) CardSfx.collect();
  trick = []; renderTrick(); busy = false;
  if (!playable(0).length && !playable(1).length) return endRound();
  turn = w; playTurn();
}
function endRound() {
  phase = "end";
  const x = GK[game].x;
  const deltas = [tricksWon[0] * x, tricksWon[1] * x];
  deltas.forEach((d, p) => (G.scores[p] += d));
  G.history.push({ el: G.round + 1, secen: chooser, oyun: game, tricks: [...tricksWon], deltas });
  G.round++;
  if (G.round >= DEALS && !G.sonuc) {
    // Yıldız: kazanan ayırdığının 2 katını alır; berabere biterse iade (sayfa kapansa da kaybolmasın diye hemen ödenir)
    const [a, b] = G.scores;
    G.sonuc = Token.sonuc("balayi", G.stake || 0, 2, a > b ? 2 : a === b ? 1 : 0);
  }
  save(); render();
  const last = G.round >= DEALS;
  const rows = [0, 1].map((p) => `<tr><td style="text-align:left">${NAMES[p]}${p === chooser ? " 👑" : ""}</td><td>${tricksWon[p]} el</td><td class="pos">+${deltas[p]}</td><td><b>${G.scores[p]}</b></td></tr>`).join("");
  $("modal").innerHTML = `<h2>${GK[game].ad}${trump ? " " + trump : ""} bitti</h2><p>El ${G.round}/${DEALS} · ×${x} · Seçen: ${NAMES[chooser]}</p>
    <table><tr><th></th><th>Aldığı</th><th>Puan</th><th>Toplam</th></tr>${rows}</table>
    <button class="btn" id="next">${last ? "Sonucu gör" : "Sonraki el"}</button>${last ? "" : CIKIS("Oyun kaydedilir; döndüğünde kaldığın yerden devam edersin.")}`;
  $("overlay").classList.add("show");
  $("next").onclick = () => { $("overlay").classList.remove("show"); last ? gameOver() : newRound(); };
  setStatus("");
}
function gameOver() {
  phase = "idle";
  const [a, b] = G.scores;
  const w = a === b ? -1 : a > b ? 0 : 1;
  window.Rapor && Rapor.oyun("balayi", w === 0);
  $("modal").innerHTML = `<h2>${w === 0 ? "🎉 Kazandın!" : w === 1 ? `${NAMES[1]} kazandı` : "Berabere!"}</h2><p>${DEALS} el tamamlandı</p>
    <table>${[0, 1].map((p) => `<tr><td style="text-align:left">${p === w ? "🥇 " : ""}${NAMES[p]}</td><td><b>${G.scores[p]}</b></td></tr>`).join("")}</table>
    ${(G.sonuc && G.sonuc.html) || ""}
    <button class="btn" id="again">${Token.yeter() ? "Yeni oyun" : "Devam"}</button>${CIKIS()}`;
  $("overlay").classList.add("show");
  $("again").onclick = () => showRules(false);
  try { localStorage.removeItem("balayiGame"); } catch (e) {}
}
function showRules(resume) {
  // Yeni oyun Yıldız ister (token.js); Yıldız bittiyse bekleme ya da İş Bankası sorusu gelir
  const goster = () => $("overlay").classList.add("show");
  if (!resume && !Token.yeter()) return Token.kilit($("modal"), { goster, devam: () => showRules(false) });
  const stake = resume && G && G.stake;
  // Kısa pencere: Yıldız ve Başla üstte/altta hep görünür; isimler ve kurallar açılır kutuda
  $("modal").innerHTML = `<h2>💞 Balayı King</h2>
    ${resume ? (stake ? `<div class="tkBox">⭐ Ortada <b>${Token.fmt(stake)}</b> Yıldız var; oyunu bitirince sonucunu alırsın.</div>` : "") : '<div id="tkSec"></div><div class="tkNot">Kazanırsan <b>2 katı</b> · berabere biterse iade. Bakiyen Batak, King ve Balayı King\'de ortak.</div>'}
    ${resume ? "" : `<label class="ykSec"><input type="checkbox" id="ykChk"${ykKayit() ? " checked" : ""}><i></i><span><b>Yükseltme zorunlu</b><small id="ykAcik"></small></span></label>`}
    <details class="mDet"><summary>👥 Oyuncu isimleri</summary>${ISIM.html([["ben", "Sen", "Senin adın"], [null, "Sadolayn", "Rakibin"]])}</details>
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
  const yk = $("ykChk"), ykYaz = () => ($("ykAcik").textContent = yk.checked ? "Renge uyarken mümkünse büyüğünü atmak zorundasın" : "Renge uyman yeter; yalnızca koz açılınca yükseltilir");
  yk.onchange = () => { ykYaz(); try { localStorage.setItem("balayiYuk", yk.checked ? "1" : "0"); } catch (e) {} };
  ykYaz();
  const sec = Token.secici($("tkSec"), "balayi");
  sec.onChange = (v) => ($("start").textContent = `Başla · ${Token.fmt(v)} Yıldız`); sec.sync();
  $("start").onclick = () => {
    const v = sec.deger();
    if (!Token.koy(v)) return showRules(false);
    newGame(); G.stake = v; G.yuk = yk.checked; BalayiAI.yuk(yukOn()); save();
    $("overlay").classList.remove("show"); newRound();
  };
}
const saved = load();
if (saved) G = saved; else newGame();
BalayiAI.yuk(yukOn());
hands = [[], []]; piles = [[], []];
renderInfo(); renderWho(); fit();
let fitT; window.addEventListener("resize", () => { clearTimeout(fitT); fitT = setTimeout(() => { fit(); if (hands[0].length) render(); }, 120); });
KartMasa.onChange = () => {};
showRules(!!saved && (saved.round > 0 || !!saved.stake));
