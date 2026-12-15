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
function draw() {
  const cam = st.cam ?? 0;
  // Kara
  ctx.fillStyle = "#1f6b30"; ctx.fillRect(0, 0, W, H);
  // Su ve kıyı
  for (const s of st.river.segs) {
    const y = s.y - cam;
    if (y > H || y + SEG < 0) continue;
    ctx.fillStyle = "#2b5fc9";
    ctx.fillRect(s.l, y, s.r - s.l, SEG + 1);
    if (s.il) { ctx.fillStyle = "#1f6b30"; ctx.fillRect(s.il, y, s.ir - s.il, SEG + 1); }
    // kıyı çizgileri
    ctx.fillStyle = "#c9b27a";
    ctx.fillRect(s.l - 3, y, 3, SEG + 1); ctx.fillRect(s.r, y, 3, SEG + 1);
    if (s.il) { ctx.fillRect(s.il, y, 3, SEG + 1); ctx.fillRect(s.ir - 3, y, 3, SEG + 1); }
    // dalga
    if ((s.y / SEG) % 3 === 0) { ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.fillRect(s.l + ((s.y * 7) % Math.max(1, s.r - s.l - 20)), y + 8, 14, 2); }
    // ağaçlar
    if ((Math.abs(s.y) / SEG) % 4 === 1) {
      ctx.fillStyle = "#17521f";
      const tx = (Math.abs(s.y) * 13) % Math.max(1, s.l - 20);
      if (s.l > 30) { ctx.beginPath(); ctx.arc(tx + 10, y + 12, 8, 0, 7); ctx.fill(); }
      const tx2 = s.r + 12 + (Math.abs(s.y) * 7) % Math.max(1, W - s.r - 30);
      if (W - s.r > 30) { ctx.beginPath(); ctx.arc(tx2, y + 12, 8, 0, 7); ctx.fill(); }
    }
    // köprü yolu
    if (s.bridge) { ctx.fillStyle = "#3a3a3a"; ctx.fillRect(0, y + 4, W, SEG - 8); ctx.fillStyle = "#e0a24f"; for (let x = 4; x < W; x += 22) ctx.fillRect(x, y + SEG / 2 - 1, 10, 2); }
  }
  // Nesneler
  for (const o of st.objs) {
    const y = o.y - cam;
    if (y > H + 40 || y < -60) continue;
    if (o.t === "bridge") {
      ctx.fillStyle = "#8a6a3a"; ctx.fillRect(o.x, y, o.w, o.h);
      ctx.fillStyle = "#5c4422"; for (let x = o.x; x < o.x + o.w; x += 12) ctx.fillRect(x, y, 3, o.h);
      ctx.fillStyle = "#e0a24f"; ctx.fillRect(o.x, y, o.w, 3); ctx.fillRect(o.x, y + o.h - 3, o.w, 3);
    } else if (o.t === "fuel") {
      ctx.fillStyle = "#f2f2f2"; ctx.fillRect(o.x, y, o.w, o.h);
      ctx.fillStyle = "#d63a2c"; ctx.fillRect(o.x, y + 4, o.w, 9); ctx.fillRect(o.x, y + 25, o.w, 9);
      ctx.fillStyle = "#111"; ctx.font = "bold 9px system-ui"; ctx.textAlign = "center"; ctx.fillText("YKT", o.x + o.w / 2, y + 22);
    } else if (o.t === "boat") {
      ctx.fillStyle = "#3b3b3b"; ctx.beginPath(); ctx.moveTo(o.x, y + 5); ctx.lineTo(o.x + o.w, y + 5); ctx.lineTo(o.x + o.w - 6, y + o.h); ctx.lineTo(o.x + 6, y + o.h); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#d9d9d9"; ctx.fillRect(o.x + 12, y - 2, 14, 7);
    } else if (o.t === "heli") {
      ctx.fillStyle = "#e8c23a"; ctx.fillRect(o.x + 6, y + 6, 16, 10); ctx.fillRect(o.x + (o.vx < 0 ? 20 : -2), y + 9, 10, 3);
      ctx.fillStyle = "#222"; const rw = 14 + Math.sin(o.ph) * 12; ctx.fillRect(o.x + 14 - rw / 2, y + 3, rw, 2);
    } else if (o.t === "jet") {
      ctx.fillStyle = "#b0b6c4"; ctx.beginPath();
      if (o.vx > 0) { ctx.moveTo(o.x + o.w, y + 6); ctx.lineTo(o.x, y); ctx.lineTo(o.x + 6, y + 6); ctx.lineTo(o.x, y + 12); }
      else { ctx.moveTo(o.x, y + 6); ctx.lineTo(o.x + o.w, y); ctx.lineTo(o.x + o.w - 6, y + 6); ctx.lineTo(o.x + o.w, y + 12); }
      ctx.closePath(); ctx.fill();
    }
  }
  // Mermiler
  ctx.fillStyle = "#ffe08a";
  for (const b of st.bullets) ctx.fillRect(b.x, b.y - cam, b.w, b.h);
  // Uçak
  if (!st.dead) drawPlane(st.px, PLANE_Y, st.tilt || 0);
  // Patlamalar
  for (const b of st.booms) {
    const y = b.y - cam;
    ctx.fillStyle = `rgba(255,${160 - b.r * 3},40,${1 - b.r / (b.big ? 40 : 24)})`;
    ctx.beginPath(); ctx.arc(b.x, y, b.r, 0, 7); ctx.fill();
  }
  // Ağır çekim ikmal: kenarlarda hafif mavi gölge ve dolum yazısı
  const slow = 1 - st.ts;
  if (slow > 0.05 && !st.dead) {
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75);
    g.addColorStop(0, "rgba(10,30,60,0)"); g.addColorStop(1, `rgba(10,30,60,${0.55 * slow})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = Math.min(1, slow * 1.4);
    ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.fillRect(W / 2 - 92, 14, 184, 30);
    ctx.fillStyle = "#3fc283"; ctx.fillRect(W / 2 - 88, 38, 176 * Math.min(1, st.fuel / 100), 3);
    ctx.fillStyle = "#fff"; ctx.font = "bold 15px system-ui"; ctx.textAlign = "center";
    ctx.fillText(`⛽ YAKIT ALINIYOR %${Math.floor(st.fuel)}`, W / 2, 34);
    ctx.globalAlpha = 1;
  } else if (st.fullFlash > 0 && !st.dead) {
    ctx.globalAlpha = Math.min(1, st.fullFlash / 20);
    ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.fillRect(W / 2 - 70, 14, 140, 30);
    ctx.fillStyle = "#3fc283"; ctx.font = "bold 15px system-ui"; ctx.textAlign = "center";
    ctx.fillText("✅ DEPO DOLU", W / 2, 34);
    ctx.globalAlpha = 1;
  }
  // Düşük yakıt uyarısı
  if (st.fuel < 25 && !st.dead && slow <= 0.05 && Math.floor(Date.now() / 300) % 2) {
    ctx.fillStyle = "rgba(239,106,76,.9)"; ctx.font = "bold 16px system-ui"; ctx.textAlign = "center"; ctx.fillText("YAKIT AZ!", W / 2, 30);
  }
}
function drawPlane(x, y, tilt) {
  const t = Math.max(-1, Math.min(1, tilt / 4));
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = "#e0a24f";
  ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(3, -4); ctx.lineTo(13 - t * 4, 4); ctx.lineTo(13 - t * 4, 7); ctx.lineTo(3, 4); ctx.lineTo(3, 9); ctx.lineTo(7, 13); ctx.lineTo(-7, 13); ctx.lineTo(-3, 9); ctx.lineTo(-3, 4); ctx.lineTo(-13 - t * 4, 7); ctx.lineTo(-13 - t * 4, 4); ctx.lineTo(-3, -4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#6b3f10"; ctx.fillRect(-1.5, -9, 3, 5);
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

newGame(); st.cam = 0; draw();
showBox(`<h2>✈️ UçUç</h2><p>Nehrin üzerinde uç, kıyılara çarpma.<br>Gemileri, helikopterleri, jetleri ve köprüleri vur.<br>Yakıtın bitmeden <b>YKT</b> depolarının üzerinden geç:<br>üstündeyken zaman yavaşlar, depon tam dolar ⛽<br>(depolar vurulamaz, merak etme 😉).<br><br>En iyi puan: <b>${best}</b></p><button class="btn" id="go">Uçuşa başla</button>`);
