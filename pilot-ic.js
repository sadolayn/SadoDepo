const cv = document.getElementById("c");
const ctx = cv.getContext("2d");
const W = 360, H = 560, SEG = 24, PLANE_Y = H - 90;
const $ = (x) => document.getElementById(x);
let best = 0;
try { best = Number(localStorage.getItem("pilotBest")) || 0; } catch (e) {}

let st, raf = null, last = 0;
const keys = {};
let touchX = null;

// ---------- Nehir üretimi ----------
function newRiver() {
  return { segs: [], center: W / 2, width: 220, nextBridge: 70, count: 0 };
}
function genSeg(r, y) {
  r.count++;
  const s = { y, l: 0, r: 0, il: 0, ir: 0, bridge: false };
  if (r.count === r.nextBridge) {
    s.bridge = true;
    r.nextBridge += 55 + Math.floor(Math.random() * 25);
    r.width = 120; r.center = W / 2;
  } else if (r.count > r.nextBridge - 4 || r.count < r.nextBridge - 55 + 4 && r.count > 5 && false) {
    r.width += (120 - r.width) * 0.5; r.center += (W / 2 - r.center) * 0.5;
  } else {
    r.width += (Math.random() - 0.5) * 34;
    r.width = Math.max(110, Math.min(320, r.width));
    r.center += (Math.random() - 0.5) * 30;
    const half = r.width / 2;
    r.center = Math.max(half + 6, Math.min(W - half - 6, r.center));
  }
  // Köprüye yaklaşırken daral
  if (r.nextBridge - r.count < 5 && !s.bridge) { r.width += (120 - r.width) * 0.45; r.center += (W / 2 - r.center) * 0.45; }
  s.l = Math.round(r.center - r.width / 2);
  s.r = Math.round(r.center + r.width / 2);
  // Ada
  if (!s.bridge && r.width > 250 && r.count > 8 && r.nextBridge - r.count > 8) {
    r.island = (r.island || 0) > 0 ? r.island - 1 : Math.random() < 0.04 ? 10 + Math.floor(Math.random() * 14) : 0;
    if (r.island > 0) {
      const iw = Math.min(r.width - 150, 40 + (r.island % 7) * 6);
      s.il = Math.round(r.center - iw / 2); s.ir = Math.round(r.center + iw / 2);
    }
  } else r.island = 0;
  return s;
}
function waterSpans(s) {
  if (s.il) return [[s.l, s.il], [s.ir, s.r]];
  return [[s.l, s.r]];
}
function segAt(wy) {
  for (const s of st.river.segs) if (wy >= s.y && wy < s.y + SEG) return s;
  return null;
}

// ---------- Nesneler ----------
function spawnOn(s) {
  if (s.bridge) { st.objs.push({ t: "bridge", x: s.l - 40, y: s.y + 2, w: s.r - s.l + 80, h: SEG - 4, hp: 1 }); return; }
  if (st.river.count < 12) return;
  const spans = waterSpans(s);
  const sp = spans[Math.floor(Math.random() * spans.length)];
  const roomy = sp[1] - sp[0];
  const rnd = Math.random();
  const lvl = Math.min(1, st.dist / 40000);
  if (rnd < 0.035 && roomy > 50) {
    st.objs.push({ t: "fuel", x: sp[0] + 10 + Math.random() * (roomy - 40), y: s.y - 20, w: 22, h: 38 });
  } else if (rnd < 0.035 + 0.07 + lvl * 0.03 && roomy > 60) {
    const w = 38;
    st.objs.push({ t: "boat", x: sp[0] + 6 + Math.random() * (roomy - w - 12), y: s.y, w, h: 14, vx: Math.random() < 0.5 ? 0 : (Math.random() < 0.5 ? -1 : 1) * (0.5 + lvl), lo: sp[0], hi: sp[1] });
  } else if (rnd < 0.035 + 0.12 + lvl * 0.06 && roomy > 50) {
    const w = 30;
    st.objs.push({ t: "heli", x: sp[0] + 6 + Math.random() * (roomy - w - 12), y: s.y, w, h: 18, vx: Math.random() < 0.4 ? 0 : (Math.random() < 0.5 ? -1 : 1) * (0.8 + lvl * 1.2), lo: sp[0], hi: sp[1], ph: Math.random() * 6 });
  } else if (rnd < 0.035 + 0.12 + lvl * 0.06 + 0.008 + lvl * 0.012) {
    const dir = Math.random() < 0.5 ? -1 : 1;
    st.objs.push({ t: "jet", x: dir > 0 ? -40 : W + 10, y: s.y, w: 30, h: 12, vx: dir * (2.6 + lvl * 1.5), free: true });
  }
}

// ---------- Oyun ----------
function newGame() {
  st = { river: newRiver(), objs: [], bullets: [], booms: [], dist: 0, speed: 2, px: W / 2, fuel: 100, score: 0, lives: 3, dead: 0, cool: 0, over: false, lowFuelBeep: 0, checkpoint: 0, ts: 1, refuel: false, fullFlash: 0, slowT: 1 };
  // Ekranı başlangıçta doldur (dünya koordinatı: y yukarı doğru azalır)
  for (let y = H; y > -SEG * 4; y -= SEG) st.river.segs.unshift(genSeg(st.river, y));
  st.river.segs.sort((a, b) => a.y - b.y);
  hud();
}
function respawn() {
  st.objs = st.objs.filter((o) => o.t === "bridge" && o.y > st.cam + PLANE_Y + 40 ? false : !(o.y > st.cam - 40 && o.y < st.cam + H));
  const s = segAt(st.cam + PLANE_Y);
  const spans = s ? waterSpans(s) : [[W / 2 - 40, W / 2 + 40]];
  const big = spans.sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]))[0];
  st.px = (big[0] + big[1]) / 2;
  st.fuel = 100; st.speed = 2; st.dead = 0; st.ts = 1; st.refuel = false;
}
function hud() {
  $("score").textContent = st.score;
  $("fuelBar").style.width = Math.max(0, st.fuel) + "%";
  $("lives").textContent = "✈️".repeat(Math.max(0, st.lives));
}
function crash() {
  if (st.dead) return;
  st.dead = 1;
  sfxBoom(true);
  setEngine(false);
  st.booms.push({ x: st.px, y: st.cam + PLANE_Y, r: 0, big: true });
  st.lives--;
  hud();
  if (navigator.vibrate) try { navigator.vibrate(150); } catch (e) {}
}
function overlap(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }

function step() {
  if (st.dead) {
    st.dead++;
    updateBooms();
    if (st.dead > 70) {
      if (st.lives <= 0) return gameOver();
      respawn();
    }
    return;
  }
  // Hız
  let target = 2 + Math.min(1.6, st.dist / 25000);
  if (keys.ArrowUp) target += 1.4;
  if (keys.ArrowDown) target -= 0.9;
  st.speed += (target - st.speed) * 0.08;
  // Ağır çekim ikmal: deponun üstündeyken ve depo dolmadıysa dünya yavaşlar (ts: zaman hızı), dolunca hız geri gelir
  st.ts += ((st.refuel && st.fuel < 100 ? st.slowT : 1) - st.ts) * 0.25;
  const ts = st.ts;
  st.dist += st.speed * ts;
  st.cam = (st.cam ?? 0) - st.speed * ts;
  // Nehri üret
  const segs = st.river.segs;
  while (segs[0].y > st.cam - SEG * 3) { const s = genSeg(st.river, segs[0].y - SEG); segs.unshift(s); spawnOn(s); }
  while (segs.length && segs[segs.length - 1].y > st.cam + H + SEG) segs.pop();
  // Yön
  let vx = 0;
  if (keys.ArrowLeft) vx -= 4;
  if (keys.ArrowRight) vx += 4;
  if (touchX != null) vx = Math.max(-5, Math.min(5, (touchX - st.px) * 0.25));
  st.px += vx;
  st.tilt = vx;
  st.px = Math.max(8, Math.min(W - 8, st.px));
  const plane = { x: st.px - 11, y: st.cam + PLANE_Y - 10, w: 22, h: 22 };
  // Kıyıya çarpma
  for (const yy of [plane.y + 4, plane.y + plane.h - 4]) {
    const s = segAt(yy);
    if (!s) continue;
    const inWater = waterSpans(s).some(([a, b]) => plane.x + 3 > a && plane.x + plane.w - 3 < b);
    if (!inWater && !s.bridge) return crash();
  }
  // Yakıt
  st.fuel -= 0.045 * st.speed * ts;
  let refuel = false, refuelObj = null;
  // Ateş
  st.cool -= ts;
  if (st.cool <= 0 && (touchX != null || keys[" "] || autoFire)) {
    st.bullets.push({ x: st.px - 1.5, y: st.cam + PLANE_Y - 16, w: 3, h: 12 });
    st.cool = 9;
    sfxShoot();
  }
  for (const b of st.bullets) b.y -= (9 + st.speed) * ts;
  st.bullets = st.bullets.filter((b) => b.y > st.cam - 20 && !b.hit);
  // Nesneler
  for (const o of st.objs) {
    if (o.dead) continue;
    if (o.vx) {
      o.x += o.vx * ts;
      if (o.free) { if (o.x < -60 || o.x > W + 60) o.dead = true; }
      else if (o.x < o.lo + 2 || o.x + o.w > o.hi - 2) o.vx *= -1;
    }
    if (o.t === "heli") o.ph += 0.6 * ts;
    for (const b of st.bullets) {
      if (o.t === "fuel") break; // yakıt depoları vurulamaz, mermi üstünden geçer
      if (!b.hit && overlap(b, o)) {
        b.hit = true; o.dead = true;
        st.score += { boat: 30, heli: 60, jet: 100, bridge: 500 }[o.t];
        if (o.t === "bridge") sfxBridge(); else sfxBoom(false);
        st.booms.push({ x: o.x + o.w / 2, y: o.y + o.h / 2, r: 0, big: o.t === "bridge" });
        if (o.t === "bridge") st.checkpoint = o.y;
        hud();
      }
    }
    if (o.dead) continue;
    if (overlap(plane, o)) {
      if (o.t === "fuel") { refuel = true; refuelObj = o; }
      else { o.dead = true; st.booms.push({ x: o.x + o.w / 2, y: o.y + o.h / 2, r: 0 }); return crash(); }
    }
  }
  st.objs = st.objs.filter((o) => !o.dead && o.y < st.cam + H + 50);
  st.refuel = refuel;
  if (refuel) {
    const wasFull = st.fuel >= 100;
    st.fuel = Math.min(100, st.fuel + 1.8);
    if (frame % 6 === 0 && !wasFull) sfxRefuel(st.fuel);
    if (!wasFull && st.fuel >= 100) { sfxFull(); st.fullFlash = 70; }
    // Depo bitmeden yakıt dolsun diye ne kadar yavaşlanacağı: kalan depo boyu ÷ dolması gereken kare sayısı
    const kalan = plane.y + plane.h - refuelObj.y, gerek = (100 - st.fuel) / 1.8;
    st.slowT = gerek > 0 ? Math.max(0.05, Math.min(1, (kalan * 0.7) / gerek / st.speed)) : 1;
  }
  if (st.fullFlash > 0) st.fullFlash--;
  if (st.fuel < 25 && frame % 50 === 0) sfxLowFuel();
  setEngine(true, st.speed);
  if (st.fuel <= 0) { st.fuel = 0; hud(); return crash(); }
  updateBooms();
}
function updateBooms() { for (const b of st.booms) b.r += 1.6 * (st.dead ? 1 : st.ts); st.booms = st.booms.filter((b) => b.r < (b.big ? 40 : 24)); }

// ---------- Çizim ----------
// Oyun hep 360×560 birimlik alanda oynanır; tuval ise ekranın gerçek piksel yoğunluğunda çizilir (telefonda ve büyük ekranda keskin).
// Buradaki her şey yalnızca görünüştür: çarpma, puan ve yakıt hesabı yukarıdaki step() içindedir.
let olcek = 1;
function boyutla() {
  const g = cv.clientWidth || W;
  olcek = Math.max(1, Math.min(4, (g / W) * Math.min(3, window.devicePixelRatio || 1)));
  const w = Math.round(W * olcek), h = Math.round(H * olcek);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cimen = null; }
}
// Çimen dokusu bir kez hazırlanır, nehirle birlikte kayar
let cimen = null;
const CB = 240;
function cimenHazirla() {
  const o = document.createElement("canvas");
  o.width = Math.round(W * olcek); o.height = Math.round(CB * olcek);
  const c = o.getContext("2d");
  if (!c) return null;
  c.setTransform(o.width / W, 0, 0, o.height / CB, 0, 0);
  c.fillStyle = "#2a7238"; c.fillRect(0, 0, W, CB);
  // tarlalar: hafif açık/koyu yamalar
  let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 26; i++) {
    const x = rnd() * W, y = rnd() * CB, a = 26 + rnd() * 46, b = 16 + rnd() * 26, e = rnd() * 3;
    c.fillStyle = i % 2 ? "rgba(120,170,70,.13)" : "rgba(8,48,24,.16)";
    for (const k of [-CB, 0, CB]) { c.beginPath(); c.ellipse(x, y + k, a, b, e, 0, 7); c.fill(); }
  }
  // ot tutamları
  for (let i = 0; i < 320; i++) {
    c.fillStyle = i % 3 ? "rgba(12,56,26,.4)" : "rgba(170,205,110,.32)";
    c.fillRect(rnd() * W, rnd() * (CB - 3), 1.1, 2.4);
  }
  return o;
}
// Kıyı eğrisi: her dilimin ortasında gerçek sınırdan geçer, dilim aralarında daha içeride kalan sınırı izler.
// Böylece su olarak görünen her yer gerçekten sudur; uçak görünmeyen bir köşeye çarpmaz.
function kiyi(L, al, icSag) {
  const n = L.length, P = [], ic = icSag ? Math.max : Math.min;
  for (let i = 0; i < n; i++) {
    const v = al(L[i]), once = i ? ic(v, al(L[i - 1])) : v, sonra = i < n - 1 ? ic(v, al(L[i + 1])) : v, y = L[i].cy;
    for (let t = 0; t <= 1; t += 0.1) {
      const u = t < 0.5 ? 1 - t * 2 : t * 2 - 1, yum = u * u * (3 - 2 * u);
      P.push([v + ((t < 0.5 ? once : sonra) - v) * yum, y + t * SEG]);
    }
  }
  return P;
}
const yolCiz = (P, ilk) => P.forEach(([x, y], i) => (i || !ilk ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
function yuvarlak(x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function kiyiSeridi(yol) {
  ctx.lineJoin = "round";
  yol(); ctx.strokeStyle = "rgba(120,205,235,.32)"; ctx.lineWidth = 13; ctx.stroke(); // sığ su
  yol(); ctx.strokeStyle = "#e2cc92"; ctx.lineWidth = 5; ctx.stroke(); // kum
  yol(); ctx.strokeStyle = "rgba(122,92,44,.55)"; ctx.lineWidth = 1.2; ctx.stroke();
}
function agac(x, y, r) {
  ctx.fillStyle = "rgba(0,20,8,.32)"; ctx.beginPath(); ctx.ellipse(x + 3, y + 4, r, r * 0.86, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#155326"; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.fillStyle = "#1f6f33"; ctx.beginPath(); ctx.arc(x - r * 0.18, y - r * 0.2, r * 0.72, 0, 7); ctx.fill();
  ctx.fillStyle = "#3a9550"; ctx.beginPath(); ctx.arc(x - r * 0.34, y - r * 0.38, r * 0.32, 0, 7); ctx.fill();
}
function ev(x, y) {
  ctx.fillStyle = "rgba(0,20,8,.3)"; ctx.fillRect(x + 3, y + 3, 17, 13);
  ctx.fillStyle = "#b5523a"; ctx.fillRect(x, y, 17, 6.5);
  ctx.fillStyle = "#8f3c29"; ctx.fillRect(x, y + 6.5, 17, 6.5);
  ctx.fillStyle = "#e9d9b4"; ctx.fillRect(x, y + 6, 17, 1);
  ctx.fillStyle = "#6e6259"; ctx.fillRect(x + 11.5, y + 2, 3, 3);
}
function draw() {
  if (!cimen) cimen = cimenHazirla();
  ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
  const cam = st.cam ?? 0;
  // Kara
  if (cimen) { const k = ((-cam % CB) + CB) % CB; for (let y = k - CB; y < H; y += CB) ctx.drawImage(cimen, 0, y, W, CB + 0.6); }
  else { ctx.fillStyle = "#2a7238"; ctx.fillRect(0, 0, W, H); }
  // Görünen dilimler (yukarıdan aşağıya)
  const L = [];
  for (const s of st.river.segs) { const y = s.y - cam; if (y <= H + SEG && y + SEG * 2 >= 0) L.push({ s, cy: y, l: s.l, r: s.r, il: s.il, ir: s.ir }); }
  // Ağaçlar ve evler (karada, kıyıdan uzakta)
  for (const { s, cy } of L) {
    const a = Math.abs(s.y), no = Math.round(a / SEG), sag = W - s.r;
    if (no % 4 === 1) {
      const r = 7 + (no % 3) * 1.5;
      if (s.l > 34) agac(10 + (a * 13) % Math.max(1, s.l - 30), cy + 12, r);
      if (sag > 34) agac(s.r + 18 + (a * 7) % Math.max(1, sag - 30), cy + 12, r);
    } else if (no % 4 === 3) {
      if (s.l > 60) agac(9 + (a * 5) % (s.l - 34), cy + 6, 6);
      if (sag > 60) agac(s.r + 20 + (a * 11) % (sag - 34), cy + 6, 6);
    } else if (no % 14 === 6) { if (s.l > 58) ev(8 + (a * 3) % (s.l - 48), cy + 4); else if (sag > 58) ev(s.r + 20 + (a * 3) % (sag - 48), cy + 4); }
  }
  // Su
  const sol = kiyi(L, (s) => s.l, true), sagK = kiyi(L, (s) => s.r, false);
  const su = () => { ctx.beginPath(); yolCiz(sol, true); yolCiz([...sagK].reverse(), false); ctx.closePath(); };
  su();
  const sg = ctx.createLinearGradient(0, 0, 0, H); sg.addColorStop(0, "#1d56b8"); sg.addColorStop(1, "#2b74d6");
  ctx.fillStyle = sg; ctx.fill();
  ctx.save(); su(); ctx.clip();
  // dalga pırıltıları: su, uçağa göre biraz geriden akar
  ctx.strokeStyle = "rgba(255,255,255,.17)"; ctx.lineWidth = 1.3; ctx.lineCap = "round";
  ctx.beginPath();
  for (const { s, cy } of L) {
    const g = Math.max(1, s.r - s.l - 34), a = Math.abs(s.y);
    for (let k = 0; k < 3; k++) {
      const x = s.l + 10 + (a * 5.3 + k * 137 + ((a / SEG) % 5) * 61) % g, y = cy + 4 + k * 8;
      ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 4, y - 2.6, x + 8, y); ctx.quadraticCurveTo(x + 12, y + 2.6, x + 16, y);
    }
  }
  ctx.stroke();
  ctx.restore();
  kiyiSeridi(() => { ctx.beginPath(); yolCiz(sol, true); });
  kiyiSeridi(() => { ctx.beginPath(); yolCiz(sagK, true); });
  // Adalar: art arda gelen ada dilimleri tek parça çizilir, uçları yuvarlanır
  for (let i = 0; i < L.length; i++) {
    if (!L[i].il) continue;
    let j = i; while (j + 1 < L.length && L[j + 1].il) j++;
    const A = L.slice(i, j + 1), as = kiyi(A, (s) => s.il, false), ad = kiyi(A, (s) => s.ir, true);
    const y1 = A[0].cy, y2 = A[A.length - 1].cy + SEG, u = as[0], v = ad[0], p = as[as.length - 1], q = ad[ad.length - 1];
    const ada = () => {
      ctx.beginPath(); yolCiz(as, true);
      ctx.bezierCurveTo(p[0], y2 + 16, q[0], y2 + 16, q[0], q[1]);
      yolCiz([...ad].reverse(), false);
      ctx.bezierCurveTo(v[0], y1 - 16, u[0], y1 - 16, u[0], u[1]); ctx.closePath();
    };
    kiyiSeridi(ada);
    ada(); ctx.fillStyle = "#2f7d3e"; ctx.fill();
    for (const { s, cy } of A) if (Math.round(Math.abs(s.y) / SEG) % 3 === 1) agac((s.il + s.ir) / 2 + ((Math.abs(s.y) / SEG) % 2 ? 5 : -5), cy + 12, 7);
    i = j;
  }
  // Köprü yolu
  for (const { s, cy } of L) {
    if (!s.bridge) continue;
    ctx.fillStyle = "rgba(0,0,0,.28)"; ctx.fillRect(0, cy + 7, W, SEG - 6);
    ctx.fillStyle = "#3b3d42"; ctx.fillRect(0, cy + 4, W, SEG - 8);
    ctx.fillStyle = "#8b8d92"; ctx.fillRect(0, cy + 4, W, 1); ctx.fillRect(0, cy + SEG - 5, W, 1);
    ctx.fillStyle = "#f0c674"; for (let x = 4; x < W; x += 22) ctx.fillRect(x, cy + SEG / 2 - 0.8, 10, 1.6);
  }
  for (const o of st.objs) { const y = o.y - cam; if (y <= H + 40 && y >= -60) nesneCiz(o, y); }
  // Mermiler
  for (const b of st.bullets) {
    const y = b.y - cam;
    ctx.fillStyle = "rgba(255,190,80,.35)"; ctx.fillRect(b.x - 1.2, y, b.w + 2.4, b.h + 3);
    ctx.fillStyle = "#fff0b8"; ctx.fillRect(b.x, y, b.w, b.h);
  }
  // Uçak
  if (!st.dead) drawPlane(st.px, PLANE_Y, st.tilt || 0);
  // Patlamalar
  for (const b of st.booms) patlama(b, b.y - cam);
  // Ağır çekim ikmal: kenarlarda hafif mavi gölge ve dolum yazısı
  const slow = 1 - st.ts;
  ctx.textAlign = "center";
  if (slow > 0.05 && !st.dead) {
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75);
    g.addColorStop(0, "rgba(10,30,60,0)"); g.addColorStop(1, `rgba(10,30,60,${0.55 * slow})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = Math.min(1, slow * 1.4);
    yuvarlak(W / 2 - 100, 12, 200, 34, 12); ctx.fillStyle = "rgba(0,0,0,.66)"; ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.16)"; ctx.fillRect(W / 2 - 88, 38, 176, 3);
    ctx.fillStyle = "#3fc283"; ctx.fillRect(W / 2 - 88, 38, 176 * Math.min(1, st.fuel / 100), 3);
    ctx.fillStyle = "#fff"; ctx.font = "bold 14px system-ui";
    ctx.fillText(`⛽ YAKIT ALINIYOR %${Math.floor(st.fuel)}`, W / 2, 31);
    ctx.globalAlpha = 1;
  } else if (st.fullFlash > 0 && !st.dead) {
    ctx.globalAlpha = Math.min(1, st.fullFlash / 20);
    yuvarlak(W / 2 - 74, 12, 148, 32, 12); ctx.fillStyle = "rgba(0,0,0,.66)"; ctx.fill();
    ctx.fillStyle = "#3fc283"; ctx.font = "bold 14px system-ui"; ctx.fillText("✅ DEPO DOLU", W / 2, 33);
    ctx.globalAlpha = 1;
  }
  // Düşük yakıt uyarısı
  if (st.fuel < 25 && !st.dead && slow <= 0.05 && Math.floor(Date.now() / 300) % 2) {
    yuvarlak(W / 2 - 58, 12, 116, 30, 12); ctx.fillStyle = "rgba(120,24,12,.82)"; ctx.fill();
    ctx.fillStyle = "#ffd9cf"; ctx.font = "bold 15px system-ui"; ctx.fillText("YAKIT AZ!", W / 2, 32);
  }
}
function nesneCiz(o, y) {
  const x = o.x, w = o.w, h = o.h;
  if (o.t === "bridge") {
    ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.fillRect(x, y + 5, w, h);
    ctx.fillStyle = "#7d5f35"; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = "#4d3719"; ctx.lineWidth = 1.4; ctx.beginPath();
    for (let k = x; k < x + w - 1; k += 14) { const e = Math.min(k + 14, x + w); ctx.moveTo(k, y + 3); ctx.lineTo(e, y + h - 3); ctx.moveTo(e, y + 3); ctx.lineTo(k, y + h - 3); }
    ctx.stroke();
    ctx.fillStyle = "#f0c674"; ctx.fillRect(x, y, w, 2.6); ctx.fillRect(x, y + h - 2.6, w, 2.6);
  } else if (o.t === "fuel") {
    ctx.fillStyle = "rgba(0,20,50,.35)"; yuvarlak(x + 3, y + 4, w, h, 6); ctx.fill();
    const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, "#c9ced6"); g.addColorStop(0.4, "#ffffff"); g.addColorStop(1, "#aeb5c0");
    yuvarlak(x, y, w, h, 6); ctx.fillStyle = g; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = "#d63a2c"; ctx.fillRect(x, y + 5, w, 7); ctx.fillRect(x, y + h - 12, w, 7);
    ctx.restore();
    ctx.fillStyle = "#15161a"; ctx.font = "800 9px system-ui"; ctx.textAlign = "center"; ctx.fillText("YKT", x + w / 2, y + h / 2 + 3.2);
  } else if (o.t === "boat") {
    // dümen suyu
    if (o.vx) { const d = o.vx > 0 ? -1 : 1, bx = d < 0 ? x : x + w; ctx.strokeStyle = "rgba(255,255,255,.4)"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(bx, y + 7); ctx.lineTo(bx + d * 13, y + 3); ctx.moveTo(bx, y + 11); ctx.lineTo(bx + d * 13, y + 15); ctx.stroke(); }
    ctx.fillStyle = "rgba(0,20,50,.32)"; ctx.beginPath(); ctx.ellipse(x + w / 2 + 2, y + h, w / 2, 4, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#30343c"; ctx.beginPath(); ctx.moveTo(x, y + 4); ctx.lineTo(x + w, y + 4); ctx.quadraticCurveTo(x + w - 3, y + h, x + w - 8, y + h); ctx.lineTo(x + 8, y + h); ctx.quadraticCurveTo(x + 3, y + h, x, y + 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#c8452f"; ctx.fillRect(x + 5, y + h - 3.4, w - 10, 1.8);
    ctx.fillStyle = "#e9edf2"; ctx.fillRect(x + 10, y - 2, 17, 6.4);
    ctx.fillStyle = "#5fa8d8"; ctx.fillRect(x + 12, y - 0.4, 3, 2.4); ctx.fillRect(x + 17, y - 0.4, 3, 2.4); ctx.fillRect(x + 22, y - 0.4, 3, 2.4);
    ctx.fillStyle = "#c8452f"; ctx.fillRect(x + 27.6, y - 1, 3.6, 5.4);
  } else if (o.t === "heli") {
    const s = o.vx < 0;
    ctx.fillStyle = "rgba(0,20,50,.28)"; ctx.beginPath(); ctx.ellipse(x + 17, y + 19, 12, 4.5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#c79a1e"; ctx.fillRect(s ? x + 19 : x - 2, y + 9.4, 12, 2.6); ctx.fillRect(s ? x + 29 : x - 3, y + 6, 2.4, 8);
    const g = ctx.createLinearGradient(0, y + 4, 0, y + h); g.addColorStop(0, "#ffdf6b"); g.addColorStop(1, "#d59f1c");
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x + 14, y + 11, 9, 6, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#22496b"; ctx.beginPath(); ctx.ellipse(s ? x + 9 : x + 19, y + 10, 3.4, 3.2, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = "#3a3f47"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x + 6, y + 18); ctx.lineTo(x + 22, y + 18); ctx.stroke();
    ctx.fillStyle = "rgba(230,240,255,.2)"; ctx.beginPath(); ctx.ellipse(x + 14, y + 4, 15, 2.6, 0, 0, 7); ctx.fill();
    const rw = 14 + Math.sin(o.ph) * 13; ctx.fillStyle = "#1b1d21"; ctx.fillRect(x + 14 - rw, y + 3.2, rw * 2, 1.6);
  } else if (o.t === "jet") {
    const d = o.vx > 0 ? 1 : -1; ctx.save(); ctx.translate(x + w / 2, y + 6); ctx.scale(d, 1);
    ctx.fillStyle = "rgba(0,20,50,.25)"; ctx.beginPath(); ctx.ellipse(2, 9, 14, 3, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.3)"; ctx.fillRect(-34, -1, 20, 2);
    ctx.fillStyle = "#8d95a6"; ctx.beginPath(); ctx.moveTo(3, 0); ctx.lineTo(-13, -8); ctx.lineTo(-8, 0); ctx.lineTo(-13, 8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#d3d9e4"; ctx.beginPath(); ctx.moveTo(15, 0); ctx.quadraticCurveTo(6, -3.6, -14, -2.4); ctx.lineTo(-14, 2.4); ctx.quadraticCurveTo(6, 3.6, 15, 0); ctx.fill();
    ctx.fillStyle = "#24507a"; ctx.beginPath(); ctx.ellipse(6, 0, 3, 1.3, 0, 0, 7); ctx.fill();
    ctx.restore();
  }
}
function patlama(b, y) {
  const son = b.big ? 40 : 24, t = Math.min(1, b.r / son), k = 1 - t * t * t;
  const g = ctx.createRadialGradient(b.x, y, 0, b.x, y, b.r + 1);
  g.addColorStop(0, `rgba(255,244,200,${k})`); g.addColorStop(0.45, `rgba(255,176,60,${k * 0.95})`); g.addColorStop(1, "rgba(220,60,20,0)");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, y, b.r + 1, 0, 7); ctx.fill();
  ctx.strokeStyle = `rgba(255,226,166,${k * 0.7})`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(b.x, y, b.r * 1.15, 0, 7); ctx.stroke();
  ctx.fillStyle = `rgba(255,210,120,${k})`;
  for (let i = 0; i < 9; i++) { const a = i * 0.698 + b.x, u = b.r * (0.8 + (i % 3) * 0.28), m = 2.4 * k; ctx.fillRect(b.x + Math.cos(a) * u - m / 2, y + Math.sin(a) * u - m / 2, m, m); }
}
function drawPlane(x, y, tilt) {
  const t = Math.max(-1, Math.min(1, tilt / 4)), en = 1 - Math.abs(t) * 0.22;
  const govde = () => {
    ctx.beginPath(); ctx.moveTo(0, -15); ctx.quadraticCurveTo(3.4, -10, 3.2, -4);
    ctx.lineTo(13.5 * en, 4 + t * 2); ctx.lineTo(13.5 * en, 7 + t * 2); ctx.lineTo(3, 4.6); ctx.lineTo(2.6, 9); ctx.lineTo(7 * en, 12.4); ctx.lineTo(7 * en, 14); ctx.lineTo(0, 12.6);
    ctx.lineTo(-7 * en, 14); ctx.lineTo(-7 * en, 12.4); ctx.lineTo(-2.6, 9); ctx.lineTo(-3, 4.6); ctx.lineTo(-13.5 * en, 7 - t * 2); ctx.lineTo(-13.5 * en, 4 - t * 2); ctx.lineTo(-3.2, -4);
    ctx.quadraticCurveTo(-3.4, -10, 0, -15); ctx.closePath();
  };
  ctx.save(); ctx.translate(x + 7, y + 12); ctx.scale(0.92, 0.92); govde(); ctx.fillStyle = "rgba(0,16,40,.3)"; ctx.fill(); ctx.restore(); // gölge
  ctx.save(); ctx.translate(x, y);
  // egzoz alevi
  const al = 5 + (Math.floor((st.dist || 0) / 5) % 3) * 2;
  ctx.fillStyle = "rgba(255,140,40,.85)"; ctx.beginPath(); ctx.moveTo(-2, 12); ctx.lineTo(0, 13 + al); ctx.lineTo(2, 12); ctx.fill();
  const g = ctx.createLinearGradient(-13, 0, 13, 0); g.addColorStop(0, "#b97a2a"); g.addColorStop(0.5, "#ffe0a0"); g.addColorStop(1, "#b97a2a");
  govde(); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = "rgba(74,42,8,.85)"; ctx.lineWidth = 0.9; ctx.stroke();
  ctx.fillStyle = "#12304a"; ctx.beginPath(); ctx.ellipse(0, -6.4, 1.7, 3.6, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.fillRect(-0.9, -8.6, 0.8, 2.6);
  ctx.restore();
}


// ---------- Ses (Web Audio ile üretilir) ----------
let AC = null, master = null, eng = null, noiseBuf = null, muted = false;
try { muted = localStorage.getItem("pilotMute") === "1"; } catch (e) {}
function initAudio() {
  // iPhone: sessiz düğmesi açıkken de çalması için oynatma moduna geç
  try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}
  if (AC) { if (AC.state !== "running") AC.resume(); return; }
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  // Kilit açma: kısa sessiz ses çal (iOS/Safari için)
  try { const b = AC.createBuffer(1, 1, 22050); const s0 = AC.createBufferSource(); s0.buffer = b; s0.connect(AC.destination); s0.start(0); } catch (e) {}
  if (AC.state !== "running") AC.resume();
  master = AC.createGain(); master.gain.value = muted ? 0 : 0.9; master.connect(AC.destination);
  // Gürültü tamponu (patlama ve motor hışırtısı)
  noiseBuf = AC.createBuffer(1, AC.sampleRate * 1.5, AC.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  // Motor sesi kaldırıldı (rahatsız edici uğultu)
}
function setEngine() { /* motor sesi kapalı */ }
function tone(freq, dur, type = "square", vol = 0.08, slideTo = null) {
  if (!AC || muted) return;
  const t = AC.currentTime;
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
}
function sfxShoot() { tone(1500, 0.09, "square", 0.045, 260); }
function sfxBoom(big) {
  if (!AC || muted) return;
  const t = AC.currentTime, dur = big ? 1.1 : 0.55;
  const src = AC.createBufferSource(); src.buffer = noiseBuf;
  const f = AC.createBiquadFilter(); f.type = "lowpass";
  f.frequency.setValueAtTime(big ? 1800 : 2400, t); f.frequency.exponentialRampToValueAtTime(70, t + dur);
  const g = AC.createGain(); g.gain.setValueAtTime(big ? 0.9 : 0.55, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(f); f.connect(g); g.connect(master); src.start(t); src.stop(t + dur);
  tone(big ? 90 : 140, dur * 0.8, "sine", big ? 0.35 : 0.2, 35);
}
function sfxRefuel(level) { tone(320 + level * 7, 0.07, "triangle", 0.09); }
function sfxFull() { tone(1200, 0.12, "triangle", 0.08); }
function sfxLowFuel() { tone(980, 0.11, "square", 0.06); setTimeout(() => tone(980, 0.11, "square", 0.06), 160); }
function sfxBridge() { tone(520, 0.12, "square", 0.06); setTimeout(() => tone(780, 0.16, "square", 0.06), 120); }
function updateMuteBtn() { document.getElementById("snd").textContent = muted ? "🔇" : "🔊"; }
document.getElementById("snd").onclick = () => {
  muted = !muted;
  try { localStorage.setItem("pilotMute", muted ? "1" : "0"); } catch (e) {}
  if (master) master.gain.value = muted ? 0 : 0.9;
  updateMuteBtn();
};
updateMuteBtn();

// ---------- Döngü ----------
let autoFire = false, acc = 0, frame = 0;
function loop(t) {
  if (!last) last = t;
  acc += Math.min(100, t - last);
  last = t;
  while (acc >= 16.67 && !st.over) { step(); acc -= 16.67; if (++frame % 5 === 0) hud(); }
  draw();
  if (!st.over) raf = requestAnimationFrame(loop);
}
function start() {
  initAudio();
  newGame();
  st.cam = 0;
  $("ov").classList.add("hide");
  last = 0; acc = 0;
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(loop);
}
function gameOver() {
  st.over = true;
  setEngine(false);
  window.Rapor && Rapor.oyun("pilot", null, `Skor: ${st.score} | Mesafe: ${Math.round(st.dist)}`);
  if (st.score > best) { best = st.score; try { localStorage.setItem("pilotBest", best); } catch (e) {} }
  showBox(`<h2>Oyun bitti</h2><p>Puan: <b>${st.score}</b><br>En iyi: <b>${best}</b></p><button class="btn" id="go">Tekrar uç</button>`);
}
function showBox(html) { $("box").innerHTML = html; $("ov").classList.remove("hide"); $("go").onclick = start; }

// ---------- Kontroller ----------
function toGame(e) {
  const r = cv.getBoundingClientRect();
  const p = e.touches ? e.touches[0] : e;
  return ((p.clientX - r.left) / r.width) * W;
}
cv.addEventListener("touchstart", (e) => { e.preventDefault(); touchX = toGame(e); if (AC && AC.state !== "running") AC.resume(); }, { passive: false });
document.addEventListener("visibilitychange", () => { if (!document.hidden && AC && AC.state !== "running") AC.resume(); });
cv.addEventListener("touchmove", (e) => { e.preventDefault(); touchX = toGame(e); }, { passive: false });
cv.addEventListener("touchend", (e) => { e.preventDefault(); if (!e.touches.length) touchX = null; }, { passive: false });
cv.addEventListener("mousedown", (e) => { touchX = toGame(e); });
cv.addEventListener("mousemove", (e) => { if (e.buttons) touchX = toGame(e); });
window.addEventListener("mouseup", () => (touchX = null));
window.addEventListener("keydown", (e) => { keys[e.key] = true; if (e.key === " ") { autoFire = true; e.preventDefault(); } });
window.addEventListener("keyup", (e) => { keys[e.key] = false; if (e.key === " ") autoFire = false; });

newGame(); st.cam = 0;
// Ekran döner, katlanır ya da pencere büyürse tuval yeni boya göre yeniden hazırlanır
addEventListener("resize", () => { boyutla(); draw(); });
boyutla(); draw();
showBox(`<h2>✈️ UçUç</h2><p>Nehrin üzerinde uç, kıyılara çarpma.<br>Gemileri, helikopterleri, jetleri ve köprüleri vur.<br>Yakıtın bitmeden <b>YKT</b> depolarının üzerinden geç:<br>üstündeyken zaman yavaşlar, depon tam dolar ⛽<br>(depolar vurulamaz, merak etme 😉).<br><br>En iyi puan: <b>${best}</b></p><button class="btn" id="go">Uçuşa başla</button>`);
