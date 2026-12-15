// ===================== TAVLA MOTORU =====================
// Konum "kanonik" tutulur: hamle sırası kimdeyse onun pulları pozitif, 24→1 yönünde ilerler,
// 25 = kırık pul (bar) girişi, 0 = toplama. Rakip pulları negatif.
const clone = (c) => ({ b: c.b.slice(), bar: c.bar.slice(), off: c.off.slice() });
const flip = (c) => { const b = new Array(26).fill(0); for (let i = 1; i <= 24; i++) b[i] = -c.b[25 - i]; return { b, bar: [c.bar[1], c.bar[0]], off: [c.off[1], c.off[0]] }; };
function startPos() {
  const b = new Array(26).fill(0);
  b[24] = 2; b[13] = 5; b[8] = 3; b[6] = 5;      // benim pullarım
  b[1] = -2; b[12] = -5; b[17] = -3; b[19] = -5; // rakip
  return { b, bar: [0, 0], off: [0, 0] };
}
function allHome(c) { if (c.bar[0] > 0) return false; for (let i = 7; i <= 24; i++) if (c.b[i] > 0) return false; return true; }
function stepTo(c, from, d) {
  if (c.bar[0] > 0 && from !== 25) return null;
  if (from === 25) { if (!c.bar[0]) return null; const to = 25 - d; return c.b[to] >= -1 ? to : null; }
  if (c.b[from] <= 0) return null;
  const to = from - d;
  if (to >= 1) return c.b[to] >= -1 ? to : null;
  if (!allHome(c)) return null;
  if (to === 0) return 0;
  for (let i = from + 1; i <= 6; i++) if (c.b[i] > 0) return null;
  return 0;
}
function applyStep(c, f, t) {
  const n = clone(c);
  if (f === 25) n.bar[0]--; else n.b[f]--;
  if (t === 0) n.off[0]++;
  else { if (n.b[t] === -1) { n.b[t] = 0; n.bar[1]++; } n.b[t]++; }
  return n;
}
function genMoves(c, dice, dedupe) {
  const out = []; let maxLen = 0;
  const rec = (c, rem, seq) => {
    let moved = false; const tried = new Set();
    for (let k = 0; k < rem.length; k++) {
      const d = rem[k]; if (tried.has(d)) continue; tried.add(d);
      const froms = []; if (c.bar[0] > 0) froms.push(25); else for (let i = 24; i >= 1; i--) if (c.b[i] > 0) froms.push(i);
      for (const f of froms) {
        const t = stepTo(c, f, d); if (t === null) continue;
        moved = true; const nr = rem.slice(); nr.splice(k, 1);
        rec(applyStep(c, f, t), nr, seq.concat([{ f, t, d }]));
      }
    }
    if (!moved) { if (seq.length > maxLen) maxLen = seq.length; out.push({ seq, c }); }
  };
  rec(c, dice, []);
  let res = out.filter((o) => o.seq.length === maxLen);
  if (maxLen === 1 && dice.length === 2 && dice[0] !== dice[1]) {
    const big = Math.max(dice[0], dice[1]);
    if (res.some((o) => o.seq[0].d === big)) res = res.filter((o) => o.seq[0].d === big);
  }
  if (dedupe) { const seen = new Set(); res = res.filter((o) => { const k = o.c.b.join(",") + "|" + o.c.bar + "|" + o.c.off; if (seen.has(k)) return false; seen.add(k); return true; }); }
  return res;
}
const ROLLS = []; for (let a = 1; a <= 6; a++) for (let b = a; b <= 6; b++) ROLLS.push([a, b, a === b ? 1 : 2]);
const diceOf = (a, b) => (a === b ? [a, a, a, a] : [a, b]);

// Benim (pozitif) açık pulumun rakip tarafından vurulma olasılığı × kaybı
function blotRisk(c) {
  const b = c.b; const blots = [];
  for (let i = 1; i <= 24; i++) if (b[i] === 1) blots.push(i);
  if (!blots.length) return 0;
  const opp = []; // rakip pullarının benim koordinatımdaki yeri; rakip artan yönde gider (0 = bar)
  if (c.bar[1] > 0) opp.push(0); else for (let j = 1; j <= 24; j++) if (b[j] < 0) opp.push(j);
  let myHomeClosed = 0; for (let i = 1; i <= 6; i++) if (b[i] >= 2) myHomeClosed++;
  const blocked = (p) => p >= 1 && p <= 24 && b[p] >= 2;
  let exp = 0;
  for (const [d1, d2, w] of ROLLS) {
    let worst = 0;
    for (const i of blots) {
      const loss = 1.2 + i / 6 + (i > 12 ? 0.5 : 0);
      if (loss <= worst) continue;
      let hit = false;
      for (const j of opp) {
        const dist = i - j; if (dist <= 0) continue;
        if (c.bar[1] > 0 && j !== 0) continue;
        if (d1 === d2) { for (let k = 1; k <= 4 && !hit; k++) { if (d1 * k === dist) { let ok = true; for (let m = 1; m < k; m++) if (blocked(j + d1 * m)) ok = false; if (ok) hit = true; } } }
        else if (dist === d1 || dist === d2) hit = true;
        else if (dist === d1 + d2 && (!blocked(j + d1) || !blocked(j + d2))) hit = true;
        if (hit) break;
      }
      if (hit) worst = loss;
    }
    exp += w * worst;
  }
  return (exp / 36) * (1 + myHomeClosed * 0.04);
}
const PV = [0, 0.9, 1.4, 1.8, 2.3, 3.2, 3.0, 2.4, 1.5, 0.9, 0.7, 0.35, 0.3, 0.25, 0.2, 0.2, 0.25, 0.4, 0.9, 1.1, 1.7, 1.5, 0.8, 0.6, 0.6];
function evalPos(c) {
  if (c.off[0] === 15) return 1000 + (c.off[1] === 0 ? 500 : 0);
  if (c.off[1] === 15) return -1000 - (c.off[0] === 0 ? 500 : 0);
  const b = c.b;
  let myPip = c.bar[0] * 25, opPip = c.bar[1] * 25, myBack = c.bar[0] ? 25 : 0, opBack = c.bar[1] ? 0 : 25;
  for (let i = 1; i <= 24; i++) {
    if (b[i] > 0) { myPip += b[i] * i; if (i > myBack) myBack = i; }
    else if (b[i] < 0) { opPip += -b[i] * (25 - i); if (i < opBack) opBack = i; }
  }
  if (myBack < opBack) { // temas yok: yarış
    let waste = 0; for (let i = 1; i <= 6; i++) if (b[i] > 3) waste += (b[i] - 3) * 0.15;
    return (opPip - myPip - 4) * 1.0 + (c.off[0] - c.off[1]) * 0.8 - waste;
  }
  let s = (opPip - myPip) * 0.12;
  let run = 0, best = 0, oppHome = 0, myHome = 0;
  for (let i = 1; i <= 24; i++) {
    if (b[i] >= 2) { s += PV[i]; run++; if (run > best) best = run; if (b[i] > 3) s -= (b[i] - 3) * 0.3; if (i <= 6) myHome++; }
    else run = 0;
    if (b[i] <= -2 && i >= 19) oppHome++;
  }
  s += best >= 3 ? best * best * 0.45 : 0;
  s -= blotRisk(c) * 3.2;
  s += c.bar[1] * (1.4 + myHome * 0.7);
  s -= c.bar[0] * (1.6 + oppHome * 0.7);
  s += (c.off[0] - c.off[1]) * 1.1;
  let back = 0; for (let i = 19; i <= 24; i++) if (b[i] > 0) back += b[i];
  s -= back * (0.15 + oppHome * 0.08);
  return s;
}
// En iyi hamle: statik değerlendirme + rakibin 21 zarına karşı 1 adım ileri bakış
function bestMove(c, d1, d2, K = 10) {
  const moves = genMoves(c, diceOf(d1, d2), true);
  if (!moves.length) return null;
  if (moves.length === 1) return moves[0];
  moves.forEach((m) => (m.st = evalPos(m.c)));
  moves.sort((a, b) => b.st - a.st);
  const cand = moves.slice(0, K);
  let bestM = cand[0], bestV = -1e9;
  for (const m of cand) {
    if (m.c.off[0] === 15) return m;
    const oc = flip(m.c); let exp = 0;
    for (const [a, b2, w] of ROLLS) {
      const om = genMoves(oc, diceOf(a, b2), true);
      let bv;
      if (!om.length) bv = -evalPos(flip(oc)) * 0.9; // rakip oynayamaz
      else { bv = -1e9; for (const o of om) { const v = evalPos(o.c); if (v > bv) bv = v; } }
      exp += w * bv;
    }
    const v = -exp / 36 + m.st * 0.15;
    if (v > bestV) { bestV = v; bestM = m; }
  }
  return bestM;
}
