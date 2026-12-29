// Kurallar: ⚙️ Ayarlar'ın en üstünde
const KURAL = () => `<ul class="rules">
  <li><b>Amaç:</b> 52 kartın hepsini dört bitiş yığınına, her renk kendi yığınında <b>As'tan Papaz'a</b> dizmek.</li>
  <li>Masada kartlar büyükten küçüğe, <b>kırmızı-siyah sırayla</b> dizilir (ör. siyah 8'in üstüne kırmızı 7).</li>
  <li>Boş sütuna yalnızca <b>Papaz</b> (ya da Papazla başlayan bir dizi) konur.</li>
  <li>Desteye dokununca kart açılır (ayardan 1 ya da 3 kart). Deste bitince açılan kartlar geri döner.</li>
  <li><b>Oynamak:</b> karta dokun, en uygun yere gitsin; ya da sürükleyip istediğin yere bırak. Altında kart varsa hepsi birlikte taşınır.</li>
  <li><b>Puan:</b> bitiş yığınına +10, desteden masaya +5, kapalı kart açmak +5, bitişten geri almak −15. Tek kart açmada desteyi her çevirişte −20.</li>
  <li>Takılırsan 💡 İpucu bir hamle gösterir, ↩️ Geri al hamleni geri alır.</li>
</ul>`;
if (window.KartMasa) KartMasa.kurallar = KURAL;
const SUITS = ["♠", "♥", "♣", "♦"];
const RANK = { 1: "A", 11: "J", 12: "Q", 13: "K" };
const isRed = (s) => s === "♥" || s === "♦";
const $ = (x) => document.getElementById(x);
// Masa rengi, kart arkası ve kart yüzü ortak ⚙️ ayarlardan (kartmasa.js); burada yalnızca Solitaire'e özel olanlar
const OPT = { ses: true, ip: false, tam: true, uc: true, sol: false };
try { Object.assign(OPT, JSON.parse(localStorage.getItem("solOpt") || "{}")); } catch (e) {}
if (window.CardSfx && CardSfx.muted) OPT.ses = !CardSfx.muted();
const saveOpt = () => { try { localStorage.setItem("solOpt", JSON.stringify(OPT)); } catch (e) {} };
const REC = { wins: 0, best: 0, bestT: 0 };
try { REC.wins = Number(localStorage.getItem("solWins")) || 0; Object.assign(REC, JSON.parse(localStorage.getItem("solRec") || "{}"), { wins: REC.wins }); } catch (e) {}

let S; // durum
let history = [];
let els = new Map();
let timer = null, started = 0, elapsed = 0;
let DRAW = OPT.uc ? 3 : 1;
let dealAnim = false;

function deal() {
  DRAW = OPT.uc ? 3 : 1;
  const deck = [];
  for (const s of SUITS) for (let r = 1; r <= 13; r++) deck.push({ id: s + r, s, r, up: false });
  for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
  const tab = [];
  for (let i = 0; i < 7; i++) { tab.push(deck.splice(0, i + 1)); tab[i][i].up = true; }
  S = { stock: deck, waste: [], found: [[], [], [], []], tab, moves: 0, score: 0 };
  history = [];
  elapsed = 0; started = 0;
  clearInterval(timer); timer = null;
  $("board").innerHTML = ""; els = new Map();
  dealAnim = true;
  if (window.CardSfx && !deal.sessiz) { CardSfx.shuffle(); setTimeout(() => CardSfx.deal(14), 650); }
  updateStats();
  render();
  dealAnim = false;
  idle();
}
const snapshot = () => JSON.stringify(S);
function pushHistory() { history.push(snapshot()); if (history.length > 300) history.shift(); }
function startTimer() {
  if (timer) return;
  started = Date.now() - elapsed * 1000;
  timer = setInterval(() => { elapsed = Math.floor((Date.now() - started) / 1000); updateStats(); }, 1000);
}
const fmtT = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
function updateStats() {
  $("moves").textContent = S ? S.moves : 0;
  $("score").textContent = S ? S.score : 0;
  $("time").textContent = fmtT(elapsed);
  $("undo").disabled = !history.length;
}

// ---------- Kurallar ----------
const lastOf = (arr) => arr[arr.length - 1];
function canFound(c, fi) {
  const f = S.found[fi];
  if (!f.length) return c.r === 1 && SUITS[fi] === c.s;
  const t = lastOf(f);
  return t.s === c.s && c.r === t.r + 1;
}
function foundIndexFor(c) { const fi = SUITS.indexOf(c.s); return canFound(c, fi) ? fi : -1; }
function canTab(c, ti) {
  const col = S.tab[ti];
  if (!col.length) return c.r === 13;
  const t = lastOf(col);
  return t.up && isRed(t.s) !== isRed(c.s) && t.r === c.r + 1;
}
function locate(id) {
  if (S.waste.length && lastOf(S.waste).id === id) return { from: "waste" };
  for (let i = 0; i < 4; i++) if (S.found[i].length && lastOf(S.found[i]).id === id) return { from: "found", i };
  for (let i = 0; i < 7; i++) { const k = S.tab[i].findIndex((c) => c.id === id); if (k >= 0) return { from: "tab", i, k }; }
  return null;
}
function takeFrom(loc) {
  if (loc.from === "waste") return [S.waste.pop()];
  if (loc.from === "found") return [S.found[loc.i].pop()];
  return S.tab[loc.i].splice(loc.k);
}
function flipTops() { let n = 0; for (const col of S.tab) if (col.length && !lastOf(col).up) { lastOf(col).up = true; n++; } return n; }
function bestMove(id) {
  const loc = locate(id);
  if (!loc) return null;
  if (loc.from === "tab" && !S.tab[loc.i][loc.k].up) return null;
  const card = loc.from === "tab" ? S.tab[loc.i][loc.k] : loc.from === "waste" ? lastOf(S.waste) : lastOf(S.found[loc.i]);
  const single = loc.from !== "tab" || loc.k === S.tab[loc.i].length - 1;
  if (single && loc.from !== "found") { const fi = foundIndexFor(card); if (fi >= 0) return { loc, to: "found", i: fi }; }
  let empty = -1;
  for (let ti = 0; ti < 7; ti++) {
    if (loc.from === "tab" && ti === loc.i) continue;
    if (!canTab(card, ti)) continue;
    if (S.tab[ti].length) return { loc, to: "tab", i: ti };
    if (empty < 0) empty = ti;
  }
  if (empty >= 0 && !(loc.from === "tab" && loc.k === 0)) return { loc, to: "tab", i: empty };
  return null;
}
// Puan: bitişe +10, desteden masaya +5, kart açma +5, bitişten geri −15
function doMove(m) {
  if (window.CardSfx && !window.__silent) CardSfx.play();
  pushHistory();
  const cards = takeFrom(m.loc);
  if (m.to === "found") S.found[m.i].push(...cards); else S.tab[m.i].push(...cards);
  let p = 0;
  if (m.to === "found" && m.loc.from !== "found") p += 10;
  if (m.loc.from === "waste" && m.to === "tab") p += 5;
  if (m.loc.from === "found" && m.to === "tab") p -= 15;
  p += 5 * flipTops();
  S.score = Math.max(0, S.score + p);
  S.moves++;
  S.last = cards[0].id;
  startTimer();
}
function drawStock() {
  pushHistory();
  if (!S.stock.length) {
    if (!S.waste.length) { history.pop(); return; }
    S.stock = S.waste.reverse().map((c) => ({ ...c, up: false }));
    S.waste = [];
    if (DRAW === 1) S.score = Math.max(0, S.score - 20);
    if (window.CardSfx) CardSfx.collect();
  } else {
    for (let i = 0; i < DRAW && S.stock.length; i++) { const c = S.stock.pop(); c.up = true; S.waste.push(c); }
    if (window.CardSfx) CardSfx.flip();
  }
  S.moves++;
  startTimer();
  render();
  after();
}

// ---------- Etkileşim ----------
function onCardTap(id, el) {
  const loc = locate(id);
  if (!loc) { shake(el); return; }
  const m = bestMove(id);
  if (!m) { shake(el); if (window.CardSfx && !CardSfx.muted()) {} return; }
  doMove(m);
  render();
  const moved = els.get(S.last); if (moved && m.to === "found") { moved.classList.remove("pop"); void moved.offsetWidth; moved.classList.add("pop"); }
  after();
}
// ---------- Sürükle-bırak ----------
// Dokunup bırakmak eskisi gibi kartı en uygun yere gönderir. Parmak 8 pikselden fazla kayarsa kart (tablodaysa
// altındakilerle birlikte) parmağı izler; bırakılan yer kurala uyuyorsa oraya gider, uymuyorsa yerine döner.
let DR = null, dragBitti = 0;
function dragCards(loc) {
  if (loc.from === "tab") return S.tab[loc.i].slice(loc.k);
  return [loc.from === "waste" ? lastOf(S.waste) : lastOf(S.found[loc.i])];
}
function dropTarget(loc, cards) {
  const el = els.get(cards[0].id); if (!el) return null;
  const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * 0.35;
  const card = cards[0], single = cards.length === 1;
  // Bitiş yığınları
  if (single) for (let i = 0; i < 4; i++) {
    if (loc.from === "found" && loc.i === i) continue;
    const b = els.get("__f" + i).getBoundingClientRect();
    if (cx > b.left - b.width * 0.25 && cx < b.right + b.width * 0.25 && cy > b.top - b.height * 0.4 && cy < b.bottom + b.height * 0.4 && canFound(card, i)) return { loc, to: "found", i };
  }
  // Tablo sütunları: yatayda en yakın sütun
  let best = null, bd = 1e9;
  for (let ti = 0; ti < 7; ti++) {
    if (loc.from === "tab" && loc.i === ti) continue;
    const b = els.get("__t" + ti).getBoundingClientRect();
    if (cy < b.top - b.height * 0.5) continue;
    const d = Math.abs(cx - (b.left + b.width / 2));
    if (d < b.width * 0.9 && d < bd && canTab(card, ti)) { bd = d; best = { loc, to: "tab", i: ti }; }
  }
  return best;
}
$("board").addEventListener("pointerdown", (e) => {
  if (e.button > 0 || autoRunning || DR) return;
  const el = e.target.closest(".card"); if (!el || !el.dataset.id) return;
  const id = isNaN(+el.dataset.id) ? el.dataset.id : +el.dataset.id;
  const loc = locate(id); if (!loc) return;
  if (loc.from === "tab" && !S.tab[loc.i][loc.k].up) return;
  DR = { id, loc, x0: e.clientX, y0: e.clientY, pid: e.pointerId, on: false, src: el };
});
$("board").addEventListener("pointermove", (e) => {
  if (!DR || e.pointerId !== DR.pid) return;
  const dx = e.clientX - DR.x0, dy = e.clientY - DR.y0;
  if (!DR.on) {
    if (Math.hypot(dx, dy) < 8) return;
    DR.on = true; DR.cards = dragCards(DR.loc); DR.els = DR.cards.map((c) => els.get(c.id)).filter(Boolean);
    DR.els.forEach((el, n) => { el.classList.add("drag"); el.dataset.z = el.style.zIndex; el.style.zIndex = 3000 + n; });
    try { DR.src.setPointerCapture(e.pointerId); } catch (er) {}
    clearTimeout(idleT);
  }
  e.preventDefault();
  DR.els.forEach((el) => (el.style.transform = `translate(${dx}px,${dy}px)`));
});
function dragBit(e, iptal) {
  if (!DR || (e && e.pointerId !== DR.pid)) return;
  const d = DR; DR = null;
  if (!d.on) return; // dokunma: tıklama olayı kartı en uygun yere götürür
  dragBitti = Date.now();
  const m = iptal ? null : dropTarget(d.loc, d.cards);
  // Kartı bulunduğu görünür yere sabitle, sonra yeni yerine (ya da geri) kaydır
  d.els.forEach((el) => {
    const r = el.getBoundingClientRect(), b = $("board").getBoundingClientRect();
    el.style.transform = ""; el.style.left = r.left - b.left + "px"; el.style.top = r.top - b.top + "px";
    el.style.zIndex = el.dataset.z || ""; void el.offsetWidth; el.classList.remove("drag");
  });
  if (m) {
    doMove(m); render();
    const moved = els.get(S.last); if (moved && m.to === "found") { moved.classList.remove("pop"); void moved.offsetWidth; moved.classList.add("pop"); }
    after();
  } else { render(); if (!iptal) setTimeout(() => shake(d.src), 220); idle(); }
}
$("board").addEventListener("pointerup", (e) => dragBit(e, false));
$("board").addEventListener("pointercancel", (e) => dragBit(e, true));
// Sürüklemeden hemen sonra gelen tıklama kartı ikinci kez oynatmasın
$("board").addEventListener("click", (e) => { if (Date.now() - dragBitti < 400) { e.stopPropagation(); e.preventDefault(); } }, true);
function after() { checkWin(); checkStuck(); if (OPT.tam && canAutoFinish() && !autoRunning) setTimeout(autoFinish, 350); idle(); }
function shake(el) { el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake"); }
function undo() {
  if (!history.length) return;
  S = JSON.parse(history.pop());
  if (window.CardSfx) CardSfx.flip();
  render(); idle();
}
function allMoves() {
  const out = [], ids = [];
  if (S.waste.length) ids.push(lastOf(S.waste).id);
  for (const col of S.tab) col.forEach((c) => c.up && ids.push(c.id));
  for (const id of ids) {
    const m = bestMove(id);
    if (!m) continue;
    if (m.loc.from === "tab" && m.to === "tab" && m.loc.k > 0 && S.tab[m.loc.i][m.loc.k - 1].up) continue;
    out.push({ id, m });
  }
  return out;
}
// ---------- Akıllı ipucu ve çıkmaz tespiti ----------
const cName = (c) => (RANK[c.r] || c.r) + c.s;
function cardTarget(card) {
  const fi = foundIndexFor(card); if (fi >= 0) return { to: "found", i: fi };
  for (let ti = 0; ti < 7; ti++) if (canTab(card, ti) && (S.tab[ti].length || card.r === 13)) return { to: "tab", i: ti };
  return null;
}
function stockReach() {
  let st = S.stock.slice(), wa = S.waste.slice();
  const total = st.length + wa.length, seen = new Map();
  if (!total) return [];
  const limit = Math.ceil(total / DRAW) * 2 + 4;
  for (let n = 1; n <= limit; n++) {
    if (!st.length) { st = wa.slice().reverse(); wa = []; }
    else for (let i = 0; i < DRAW && st.length; i++) wa.push(st.pop());
    if (wa.length) { const t = wa[wa.length - 1]; if (!seen.has(t.id)) seen.set(t.id, { c: t, n }); }
  }
  return [...seen.values()];
}
function rankMoves() {
  const score = ({ m }) => (m.to === "found" ? 4 : 0) + (m.loc.from === "tab" && m.loc.k > 0 && !S.tab[m.loc.i][m.loc.k - 1].up ? 3 : 0) + (m.loc.from === "waste" ? 1 : 0);
  return allMoves().sort((a, b) => score(b) - score(a));
}
function targetEl(t) {
  if (t.to === "found") return els.get("__f" + t.i);
  const col = S.tab[t.i]; return col.length ? els.get(lastOf(col).id) : els.get("__t" + t.i);
}
function toast(txt) {
  let el = $("solToast"); if (!el) { el = document.createElement("div"); el.id = "solToast"; el.className = "solToast"; document.body.appendChild(el); }
  el.innerHTML = txt; el.classList.remove("show"); void el.offsetWidth; el.classList.add("show");
  clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.remove("show"), 3200);
}
function ghostFly(srcEl, dstEl, isTab) {
  if (!srcEl || !dstEl) return;
  const a = srcEl.getBoundingClientRect(), b = dstEl.getBoundingClientRect();
  const g = srcEl.cloneNode(true); g.className = srcEl.className + " ghost"; g.onclick = null;
  Object.assign(g.style, { position: "fixed", left: a.left + "px", top: a.top + "px", width: a.width + "px", height: a.height + "px", zIndex: 2000, margin: 0 });
  document.body.appendChild(g);
  dstEl.classList.add("target"); srcEl.classList.add("hint");
  const dy = isTab && dstEl.classList.contains("card") ? b.height * 0.3 : 0;
  const run = () => g.animate([{ transform: "translate(0,0) scale(1)", opacity: .95 }, { transform: `translate(${b.left - a.left}px,${b.top - a.top + dy}px) scale(1.04)`, opacity: .9, offset: .7 }, { transform: `translate(${b.left - a.left}px,${b.top - a.top + dy}px) scale(1)`, opacity: 0 }], { duration: 950, easing: "cubic-bezier(.4,.1,.3,1)" });
  const an = run(); an.onfinish = () => { const a2 = run(); a2.onfinish = () => { g.remove(); dstEl.classList.remove("target"); srcEl.classList.remove("hint"); }; };
}
function hint(auto) {
  const mv = rankMoves();
  if (mv.length) {
    const { id, m } = mv[0], card = m.loc.from === "waste" ? lastOf(S.waste) : S.tab[m.loc.i][m.loc.k];
    const dst = targetEl(m), hedef = m.to === "found" ? "bitiş yığınına" : S.tab[m.i].length ? cName(lastOf(S.tab[m.i])) + " kartının üstüne" : "boş sütuna";
    ghostFly(els.get(id), dst, m.to === "tab");
    toast(`💡 <b>${cName(card)}</b> → ${hedef}${m.loc.from === "tab" && m.loc.k < S.tab[m.loc.i].length - 1 ? ` <small>(altındaki kartlarla birlikte)</small>` : ""}`);
    return;
  }
  const r = stockReach().map((x) => ({ ...x, t: cardTarget(x.c) })).filter((x) => x.t).sort((a, b) => a.n - b.n)[0];
  if (r) {
    const st = els.get("__stock"); flash(st); st.classList.add("target"); setTimeout(() => st.classList.remove("target"), 1800);
    const hedef = r.t.to === "found" ? "bitiş yığınına" : S.tab[r.t.i].length ? cName(lastOf(S.tab[r.t.i])) + " kartının üstüne" : "boş sütuna";
    toast(`🂠 Desteyi <b>${r.n} kez</b> aç: <b>${cName(r.c)}</b> gelecek → ${hedef}`);
    return;
  }
  if (!auto) stuckModal(true);
}
// Otomatik ipucu: 25 sn hamle yoksa
let idleT = null;
function idle() { clearTimeout(idleT); if (!OPT.ip) return; idleT = setTimeout(() => { if (S && !isWon() && !$("overlay").classList.contains("show") && !ayarAcik()) hint(true); idle(); }, 25000); }
function isStuck() {
  if (isWon() || canAutoFinish()) return false;
  if (rankMoves().length) return false;
  return !stockReach().some((x) => cardTarget(x.c));
}
function stuckModal(force) {
  if (!force && !isStuck()) return;
  clearInterval(timer); timer = null;
  const t = $("solToast"); t && t.classList.remove("show");
  document.querySelectorAll(".card.ghost").forEach((g) => g.remove());
  const kalan = 52 - S.found.reduce((a, f) => a + f.length, 0);
  window.Rapor && Rapor.oyun("solitaire", false);
  $("modal").innerHTML = `<div class="moon">🧩</div><h2>Hamle kalmadı</h2>
    <p>Destedeki kartlar da dâhil oynanabilecek bir kart yok; desteyi boşuna çevirmene gerek yok.${kalan < 52 ? `<br><b style="color:var(--accent)">${52 - kalan}</b> kartı bitişe taşıdın 👏` : ""}</p>
    <button class="btn" id="stNew">Yeni oyun</button>
    <button class="btn ghost" id="stUndo">↩️ Birkaç hamle geri al</button>
    <button class="btn ghost" id="stLook">Masaya bakayım</button>${CIKIS()}`;
  $("overlay").classList.add("show");
  $("stNew").onclick = () => { $("overlay").classList.remove("show"); wishScreen(); };
  $("stUndo").onclick = () => { $("overlay").classList.remove("show"); for (let i = 0; i < 3; i++) undo(); };
  $("stLook").onclick = () => $("overlay").classList.remove("show");
}
let stuckT = null;
function checkStuck() { clearTimeout(stuckT); stuckT = setTimeout(() => { if (isStuck()) stuckModal(false); }, 450); }
function flash(el) { if (!el) return; el.classList.add("hint"); setTimeout(() => el.classList.remove("hint"), 900); }
function canAutoFinish() { return !S.stock.length && !S.waste.length && S.tab.every((col) => col.every((c) => c.up)) && !isWon(); }
let autoRunning = false;
async function autoFinish() {
  if (autoRunning) return; autoRunning = true; $("auto").hidden = true;
  while (!isWon()) {
    let moved = false;
    for (let ti = 0; ti < 7 && !moved; ti++) {
      const col = S.tab[ti];
      if (!col.length) continue;
      const fi = foundIndexFor(lastOf(col));
      if (fi >= 0) { doMove({ loc: { from: "tab", i: ti, k: col.length - 1 }, to: "found", i: fi }); moved = true; }
    }
    if (!moved) break;
    render();
    await new Promise((r) => setTimeout(r, 90));
  }
  autoRunning = false;
  checkWin();
}
const isWon = () => S.found.every((f) => f.length === 13);
function checkWin() {
  if (!isWon()) return;
  clearInterval(timer); timer = null; clearTimeout(idleT);
  REC.wins++;
  const yeniRekor = S.score > (REC.best || 0);
  REC.best = Math.max(REC.best || 0, S.score);
  if (!REC.bestT || elapsed < REC.bestT) REC.bestT = elapsed;
  window.Rapor && Rapor.oyun("solitaire", true);
  try { localStorage.setItem("solWins", REC.wins); localStorage.setItem("solRec", JSON.stringify({ best: REC.best, bestT: REC.bestT })); } catch (e) {}
  updateStats();
  cascade();
  confetti();
  setTimeout(() => {
    $("modal").innerHTML = `
      <div class="moon">✨</div>
      <h2>Dileğin kabul olsun!</h2>
      <p>Oyunu <b>${S.moves}</b> hamlede, <b>${fmtT(elapsed)}</b> sürede, <b>${S.score}</b> puanla bitirdin.${yeniRekor ? "<br>🏆 <b style='color:var(--accent)'>Yeni puan rekoru!</b>" : ""}</p>
      <button class="btn" id="again">Yeni dilek, yeni oyun</button>${CIKIS()}`;
    $("overlay").classList.add("show");
    $("again").onclick = () => { $("overlay").classList.remove("show"); wishScreen(); };
  }, 1700);
}
// Kazanınca kartlar sırayla zıplar
function cascade() {
  let d = 0;
  for (let r = 13; r >= 1; r--) for (let f = 0; f < 4; f++) {
    const el = els.get(SUITS[f] + r); if (!el) continue;
    el.animate([{ transform: "translateY(0)" }, { transform: "translateY(-18px) rotate(-6deg)" }, { transform: "translateY(0)" }], { duration: 420, delay: d, easing: "ease-out" });
    d += 22;
  }
}
function confetti() {
  const em = ["✨", "⭐", "🌙", "💫", "🎉", "♥", "♠", "♦", "♣"];
  for (let i = 0; i < 44; i++) {
    const d = document.createElement("div");
    d.className = "confetti";
    d.textContent = em[i % em.length];
    d.style.left = Math.random() * 100 + "vw";
    d.style.animationDuration = 2 + Math.random() * 2 + "s";
    d.style.animationDelay = Math.random() * 0.8 + "s";
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 5000);
  }
}

// ---------- Çizim ----------
function cardHTML(c) { return KartMasa.yuz(c); }
function render() {
  const board = $("board");
  const W = board.clientWidth;
  const gap = Math.max(3, Math.round(W * 0.009));
  const cw = Math.floor((W - gap * 6) / 7);
  const ch = Math.round(cw * 1.5);
  document.body.style.setProperty("--cw", cw + "px"); // kart yüzü bu boya göre çizilir (uçan kart dâhil)
  const x = (i) => i * (cw + gap);
  const topY = 2, tabY = topY + ch + Math.round(ch * 0.2);
  const seen = new Set();

  if (!els.has("__slots")) {
    els.set("__slots", true);
    const mk = (key, txt, cls) => { const s = document.createElement("div"); s.className = "slot" + (cls ? " " + cls : ""); s.textContent = txt; board.appendChild(s); els.set(key, s); };
    mk("__stock", "↻", "stk");
    for (let i = 0; i < 4; i++) mk("__f" + i, "A");
    for (let i = 0; i < 7; i++) mk("__t" + i, "K");
    els.get("__stock").onclick = drawStock;
  }
  const place = (key, left, y) => { const s = els.get(key); Object.assign(s.style, { left: left + "px", top: y + "px", width: cw + "px", height: ch + "px", fontSize: Math.round(cw * 0.5) + "px" }); };
  // Sağ el: bitiş yığınları solda, deste sağda. Solak: deste solda, bitiş yığınları sağda.
  const SOL = !!OPT.sol;
  const stockX = SOL ? x(0) : x(6);
  const fX = (i) => (SOL ? x(3 + i) : x(i));
  place("__stock", stockX, topY);
  for (let i = 0; i < 4; i++) place("__f" + i, fX(i), topY);
  for (let i = 0; i < 7; i++) place("__t" + i, x(i), tabY);
  const stk = els.get("__stock");
  stk.textContent = S.stock.length ? "" : S.waste.length ? "↻" : "";
  stk.classList.toggle("done", !S.waste.length && !S.stock.length);

  let z = 1, dealN = 0;
  const putCard = (c, left, y, up, onTap) => {
    let el = els.get(c.id), fresh = false;
    if (!el) { el = document.createElement("div"); els.set(c.id, el); board.appendChild(el); fresh = true; }
    el.className = up ? KartMasa.sinif(c) : "card back";
    el.innerHTML = up ? cardHTML(c) : "";
    Object.assign(el.style, { width: cw + "px", height: ch + "px", zIndex: z++ });
    if (fresh && dealAnim) {
      // Dağıtma: kartlar desteden masaya uçar
      Object.assign(el.style, { left: stockX + "px", top: topY + "px", transition: "none" });
      const d = dealN++ * 28;
      requestAnimationFrame(() => requestAnimationFrame(() => { el.style.transition = `left .32s ${d}ms cubic-bezier(.2,.8,.3,1), top .32s ${d}ms cubic-bezier(.2,.8,.3,1)`; el.style.left = left + "px"; el.style.top = y + "px"; setTimeout(() => (el.style.transition = ""), d + 400); }));
    } else Object.assign(el.style, { left: left + "px", top: y + "px" });
    el.onclick = onTap;
    el.dataset.id = c.id;
    seen.add(c.id);
  };
  // Deste — kalınlık için birkaç kart hafif kaydırılır
  const golge = (c, ustte) => els.get(c.id).classList.toggle("alt", !ustte);
  S.stock.forEach((c, i) => { putCard(c, stockX, topY - Math.floor(i / 8), false, drawStock); golge(c, i === S.stock.length - 1); });
  // Açık kartlar destenin yanında yelpaze olur; en üstteki kart hep tam görünür
  const fan = Math.round(cw * 0.3), wl = S.waste.length, show = Math.min(3, wl);
  const wBase = SOL ? x(1) + Math.round(cw * 0.15) : x(5) - (show - 1) * fan - Math.round(cw * 0.15);
  S.waste.forEach((c, i) => {
    const pos = Math.max(0, i - (wl - show)); // 0..show-1 görünenler, altta kalanlar ilk yerde
    const isTop = i === wl - 1;
    putCard(c, wBase + pos * fan, topY, true, isTop ? (e) => onCardTap(c.id, e.currentTarget) : null);
    golge(c, i >= wl - show);
  });
  // Bitiş yığınları
  S.found.forEach((f, fi) => f.forEach((c, i) => { putCard(c, fX(fi), topY, true, i === f.length - 1 ? (e) => onCardTap(c.id, e.currentTarget) : null); golge(c, i === f.length - 1); }));
  // Tablo: sütun çok uzarsa aralık daralır ki ekrana sığsın
  const avail = Math.max(ch * 3, window.innerHeight - board.getBoundingClientRect().top - window.scrollY * 0 - (innerHeight <= 600 && innerWidth > innerHeight ? 10 : 110) - tabY); // alttaki düğme şeridi; telefon yatayken şerit yanda
  let maxBottom = tabY + ch;
  S.tab.forEach((col, ti) => {
    const nDown = col.filter((c) => !c.up).length, nUp = col.length - nDown;
    let downOff = Math.round(ch * 0.14), upOff = Math.round(Math.max(ch * 0.33, cw * (0.03 + 0.39 * KartMasa.olcu().kp) + 3));
    const need = nDown * downOff + Math.max(0, nUp - 1) * upOff + ch;
    if (need > avail && nUp > 1) upOff = Math.max(Math.round(ch * 0.2), Math.floor((avail - ch - nDown * downOff) / (nUp - 1)));
    let y = tabY;
    col.forEach((c, k) => {
      putCard(c, x(ti), y, c.up, c.up ? (e) => onCardTap(c.id, e.currentTarget) : (k === col.length - 1 ? () => { pushHistory(); c.up = true; S.score += 5; render(); } : null));
      y += c.up ? upOff : downOff;
    });
    maxBottom = Math.max(maxBottom, y - (col.length ? (lastOf(col).up ? upOff : downOff) : 0) + ch);
  });
  for (const [k, el] of els) if (!k.startsWith("__") && !seen.has(k)) { el.remove(); els.delete(k); }
  board.style.height = maxBottom + 12 + "px";
  $("auto").hidden = !(canAutoFinish() && !OPT.tam && !autoRunning);
  updateStats();
  saveGame();
}

// ---------- Kaldığın yerden devam ----------
// Sayfa yenilense ya da tarayıcı arka planda kapatsa bile oyun kaybolmasın.
const GAME_KEY = "solGame";
function saveGame() {
  try {
    if (!S || isWon()) { localStorage.removeItem(GAME_KEY); return; }
    localStorage.setItem(GAME_KEY, JSON.stringify({ v: 1, S, history: history.slice(-50), elapsed, DRAW }));
  } catch (e) {}
}
function restoreGame() {
  try {
    const g = JSON.parse(localStorage.getItem(GAME_KEY) || "null");
    if (!g || g.v !== 1 || !g.S || !g.S.moves) return false;
    S = g.S; history = Array.isArray(g.history) ? g.history : []; elapsed = g.elapsed || 0; DRAW = g.DRAW || DRAW;
    if (isWon()) return false;
    $("board").innerHTML = ""; els = new Map();
    render(); idle();
    toast("🃏 Kaldığın yerden devam ediyorsun");
    return true;
  } catch (e) { return false; }
}
document.addEventListener("visibilitychange", () => { if (document.hidden) saveGame(); });
window.addEventListener("pagehide", saveGame);
// Yedek önlem: sayfa en üstteyken parmakla aşağı çekmeyi tarayıcıya bırakma (bazı tarayıcılar CSS ayarını dinlemiyor)
let touchY0 = 0;
document.addEventListener("touchstart", (e) => { touchY0 = e.touches[0].clientY; }, { passive: true });
document.addEventListener("touchmove", (e) => {
  if (e.touches.length !== 1 || window.scrollY > 0 || e.touches[0].clientY - touchY0 <= 0) return;
  const kutu = e.target.closest && e.target.closest(".kmSheet .in");
  if (kutu && kutu.scrollTop > 0) return;
  if (e.cancelable) e.preventDefault();
}, { passive: false });

// Açılır pencerelerden oyunlar sayfasına dönüş (pencere açıkken üstteki 🎮 düğmesine dokunulamıyor; oyun kaydedilir)
const CIKIS = () => `<button type="button" class="btn ghost" data-cikis>🎮 Oyunlardan çık</button>`;
document.addEventListener("click", (e) => { if (e.target.closest && e.target.closest("[data-cikis]")) { try { saveGame(); } catch (x) {} location.href = "oyunlar.html"; } });

// ---------- Dilek ekranı ----------
function wishScreen() {
  $("modal").innerHTML = `
    <div class="moon">🌙</div>
    <h2>İçinden bir dilek tut…</h2>
    <p>Gözlerini kapat, dileğini içinden geçir.<br>Oyunu bitirirsen dileğin kabul olsun. ✨</p>
    <button class="btn" id="go">Dileğimi tuttum, başla</button>${CIKIS()}`;
  $("overlay").classList.add("show");
  $("go").onclick = () => { $("overlay").classList.remove("show"); deal(); };
}

// ---------- Ayarlar ----------
// Ortak ⚙️ penceresi (kartmasa.js): ses, kart yüzü, masa rengi, kart arkası. Solitaire'e özel seçenekler ve rekorlar araya eklenir.
// Solitaire Token istemez; burada dilek tutulur 🌙
const sw = (id, on) => `<span class="sw"><input type="checkbox" id="${id}"${on ? " checked" : ""}><i></i></span>`;
KartMasa.ekstra = {
  oyun: () => `
    <label class="opt"><span>💡 Otomatik ipucu<small>Bir süre hamle yapmazsan yol gösterir</small></span>${sw("oIp", OPT.ip)}</label>
    <label class="opt"><span>⚡ Otomatik tamamlama<small>Bütün kartlar açılınca kendiliğinden bitirir</small></span>${sw("oTam", OPT.tam)}</label>
    <label class="opt"><span>🃏 3 kart modu<small>Desteden 3'er kart açılır (yeni oyunda geçerli)</small></span>${sw("o3", OPT.uc)}</label>
    <div class="opt"><span>✋ Deste tarafı<small>Solaksan desteyi sola al</small></span><span class="kmSeg" id="oYan"><button type="button" data-k="sol" class="${OPT.sol ? "on" : ""}">Sol</button><button type="button" data-k="sag" class="${OPT.sol ? "" : "on"}">Sağ</button></span></div>`,
  alt: () => `<h4>REKORLARIN</h4><div class="rec"><div><b>${REC.wins}</b><span>Kazanılan</span></div><div><b>${REC.best || "–"}</b><span>En yüksek puan</span></div><div><b>${REC.bestT ? fmtT(REC.bestT) : "–"}</b><span>En hızlı</span></div></div>`,
  bagla: (k) => {
    k.querySelector("#oIp").onchange = (e) => { OPT.ip = e.target.checked; saveOpt(); idle(); };
    k.querySelector("#oTam").onchange = (e) => { OPT.tam = e.target.checked; saveOpt(); render(); if (OPT.tam && canAutoFinish()) autoFinish(); };
    k.querySelector("#o3").onchange = (e) => { OPT.uc = e.target.checked; saveOpt(); toast(`🃏 ${OPT.uc ? "3" : "1"} kart modu yeni oyunda başlayacak`); };
    k.querySelectorAll("#oYan button").forEach((b) => (b.onclick = () => {
      OPT.sol = b.dataset.k === "sol"; saveOpt();
      k.querySelectorAll("#oYan button").forEach((x) => x.classList.toggle("on", x === b));
      render();
    }));
  },
};
KartMasa.onSes = (on) => { OPT.ses = on; saveOpt(); };
KartMasa.onChange = () => { if (S) render(); };
const openSettings = () => KartMasa.ayarlar();
const ayarAcik = () => { const k = document.querySelector(".kmSheet"); return !!(k && !k.hidden); };

$("undo").onclick = undo;
$("hint").onclick = () => hint(false);
$("auto").onclick = autoFinish;
$("newg").onclick = wishScreen;
$("setb").onclick = openSettings;
$("paint").onclick = openSettings;
window.addEventListener("resize", () => S && render());
if (!restoreGame()) { deal.sessiz = true; deal(); deal.sessiz = false; wishScreen(); }
