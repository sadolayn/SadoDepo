(function () {
  "use strict";
  const S = window.Satranc, $ = (id) => document.getElementById(id);
  const LV = {
    1: { ad: "🙂 Kolay", bedel: 100, not: "Arada bir hata yapar; ısınmak için birebir." },
    2: { ad: "😤 Orta", bedel: 200, not: "Taşlarını korur, boşta bıraktığın taşı alır." },
    3: { ad: "🔥 Zor", bedel: 400, not: "Her hamlede yaklaşık 1 saniye düşünür, birkaç hamle ilerisini hesaplar." },
    4: { ad: "👑 Usta", bedel: 800, not: "Her hamlede 2–3 saniye düşünür ve açılışları bilir. Sadolayn'ı yenen az çıkar 👑" },
  };
  const KAYIT = "stOyun", AYAR = "stAyar", IST = "stIst", SESK = "stSes";
  const oku = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || "null") || d; } catch (e) { return d; } };
  const yaz = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  // ===== Taş çizimleri (kendi tasarımımız; 100×100 kutu) =====
  const KAIDE = '<path d="M30 84 Q30 77 36 76 H64 Q70 77 70 84 Z"/><path d="M24 92 H76 Q80 92 80 88 Q80 84 76 84 H24 Q20 84 20 88 Q20 92 24 92 Z"/>';
  const GOVDE = '<path d="M36 76 C39 64 41 56 41 48 H59 C59 56 61 64 64 76 Z"/>';
  const CIZ = {
    1: '<path d="M37 76 C39 62 43 53 45 46 H55 C57 53 61 62 63 76 Z"/><path d="M38 47 Q38 41 44 41 H56 Q62 41 62 47 Q62 49 60 49 H40 Q38 49 38 47 Z"/><circle cx="50" cy="29" r="12"/>' + KAIDE,
    2: '<path d="M67 76 H33 C32 64 38 57 47 51 C41 50 35 53 30 58 C25 57 21 52 23 46 C29 37 37 29 43 23 L42 12 L50 19 C54 17 58 17 61 19 L66 12 L66 24 C76 33 78 52 71 65 C69 69 68 73 67 76 Z"/>' + KAIDE + '<g class="d"><circle cx="44.5" cy="32" r="2.8"/><circle cx="28.5" cy="50" r="1.7"/></g><path class="dl" d="M62 26 C70 37 71 51 66 65"/>',
    3: '<path d="M38 76 C40 66 43 60 45 56 H55 C57 60 60 66 62 76 Z"/><path d="M37 54 Q37 50 41 50 H59 Q63 50 63 54 Q63 57 59 57 H41 Q37 57 37 54 Z"/><path d="M50 16 C63 26 67 37 62 46 Q50 52 38 46 C33 37 37 26 50 16 Z"/><circle cx="50" cy="12" r="4.6"/>' + KAIDE + '<path class="dl" d="M56 28 L47 39"/>',
    4: '<path d="M35 76 L38 44 H62 L65 76 Z"/><path d="M31 45 V20 H40 V27 H46 V20 H54 V27 H60 V20 H69 V45 Z"/>' + KAIDE + '<path class="dl" d="M33 45 H67 M38 64 H62"/>',
    5: GOVDE + '<path d="M35 50 L27 27 L40 38 L38 19 L46 34 L50 15 L54 34 L62 19 L60 38 L73 27 L65 50 Z"/><circle cx="27" cy="26" r="4"/><circle cx="38" cy="18" r="4"/><circle cx="50" cy="13" r="4"/><circle cx="62" cy="18" r="4"/><circle cx="73" cy="26" r="4"/>' + KAIDE + '<path class="dl" d="M36 50 Q50 56 64 50"/>',
    6: GOVDE + '<path d="M36 50 C30 40 32 30 41 30 C45 30 48 33 50 37 C52 33 55 30 59 30 C68 30 70 40 64 50 Z"/><path d="M47 6 H53 V13 H59 V19 H53 V30 H47 V19 H41 V13 H47 Z"/>' + KAIDE + '<path class="dl" d="M37 50 Q50 56 63 50"/>',
  };
  function svgTas(t, siyah) {
    const g = siyah ? ['#4a4a4a', '#101010'] : ['#fffaf0', '#e2cfa2'], kont = siyah ? '#e0a24f' : '#2b1a08', ic = siyah ? '#e0a24f' : '#2b1a08';
    const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${g[0]}"/><stop offset="1" stop-color="${g[1]}"/></linearGradient></defs><style>path,circle{fill:url(#g);stroke:${kont};stroke-width:3.2;stroke-linejoin:round;stroke-linecap:round}.d circle{fill:${ic};stroke:none}.dl{fill:none;stroke:${ic};stroke-width:2.6}</style>${CIZ[t]}</svg>`;
    return 'url("data:image/svg+xml,' + encodeURIComponent(s) + '")';
  }
  const IMG = {}; for (let t = 1; t <= 6; t++) { IMG[t] = svgTas(t, false); IMG[t | 8] = svgTas(t, true); }
  $("stArt1").style.backgroundImage = IMG[2 | 8]; $("stArt2").style.backgroundImage = IMG[6]; $("stArt3").style.backgroundImage = IMG[5 | 8];

  // ===== Durum =====
  const ST = { pos: null, moves: [], sans: [], me: 0, lvl: 2, stake: 0, over: true, thinking: false, sel: -1, legal: [], check: false, hint: null, flip: false, son: null, gen: 0, ipucu: 0, geri: 0, ses: !!oku(SESK, 0), renk: "w" };
  const ayar = oku(AYAR, {}); if (LV[ayar.l]) ST.lvl = ayar.l; if (/^[wbr]$/.test(ayar.r || "")) ST.renk = ayar.r;
  const fromSq = (m) => m & 127, toSq = (m) => (m >> 7) & 127;

  // ===== Tahta =====
  const B = $("stBoard"), SQ = [];
  let PCS, OK, PCEL = {};
  const disp = (sq) => ST.flip ? [7 - (sq & 7), sq >> 4] : [sq & 7, 7 - (sq >> 4)];
  const kareOf = (c, r) => ST.flip ? r * 16 + (7 - c) : (7 - r) * 16 + c;
  const tr = (sq) => { const [c, r] = disp(sq); return `translate(${c * 100}%, ${r * 100}%)`; };
  function tahtaKur() {
    B.innerHTML = "";
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const sq = kareOf(c, r), d = document.createElement("div");
      d.className = "sq " + (((sq >> 4) + (sq & 7)) & 1 ? "l" : "d");
      d.innerHTML = '<span class="dt"></span>' + (r === 7 ? `<span class="kf">${"abcdefgh"[sq & 7]}</span>` : "") + (c === 0 ? `<span class="ks">${(sq >> 4) + 1}</span>` : "");
      d.setAttribute("role", "gridcell"); SQ[sq] = d; B.appendChild(d);
    }
    PCS = document.createElement("div"); PCS.id = "stPcs"; B.appendChild(PCS);
    OK = document.createElementNS("http://www.w3.org/2000/svg", "svg"); OK.id = "stOk"; OK.setAttribute("viewBox", "0 0 8 8"); B.appendChild(OK);
  }
  const ADI = { 1: "piyon", 2: "at", 3: "fil", 4: "kale", 5: "vezir", 6: "şah" };
  function boya() {
    const hedef = {};
    if (ST.sel >= 0) for (const m of ST.legal) if (fromSq(m) === ST.sel) hedef[toSq(m)] = 1;
    const k = ST.check ? (ST.pos.turn ? ST.pos.kb : ST.pos.kw) : -1;
    for (let sq = 0; sq < 120; sq++) {
      const d = SQ[sq]; if (!d) continue;
      const x = ST.pos.b[sq];
      d.classList.toggle("son", !!ST.son && (ST.son[0] === sq || ST.son[1] === sq));
      d.classList.toggle("sec", ST.sel === sq);
      d.classList.toggle("ip", !!ST.hint && (ST.hint[0] === sq || ST.hint[1] === sq));
      d.classList.toggle("chk", sq === k);
      d.classList.toggle("mv", !!hedef[sq] && !x);
      d.classList.toggle("al", !!hedef[sq] && !!x);
      d.setAttribute("aria-label", S.sqName(sq) + (x ? " " + (x & 8 ? "siyah " : "beyaz ") + ADI[x & 7] : ""));
    }
    ok();
  }
  function ok() {
    if (!ST.hint) { OK.innerHTML = ""; return; }
    const [c1, r1] = disp(ST.hint[0]), [c2, r2] = disp(ST.hint[1]);
    const x1 = c1 + .5, y1 = r1 + .5, dx = c2 - c1, dy = r2 - r1, L = Math.hypot(dx, dy), x2 = c2 + .5 - dx / L * .32, y2 = r2 + .5 - dy / L * .32;
    OK.innerHTML = `<defs><marker id="stUc" viewBox="0 0 10 10" refX="4" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#3fc283"/></marker></defs><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#3fc283" stroke-width=".17" stroke-linecap="round" opacity=".9" marker-end="url(#stUc)"/>`;
  }
  function taslar(A) {
    PCS.innerHTML = ""; PCEL = {};
    for (let sq = 0; sq < 120; sq++) {
      if (sq & 0x88) continue; const x = ST.pos.b[sq]; if (!x) continue;
      const e = document.createElement("div"); e.className = "pc"; e.style.backgroundImage = IMG[x]; e.style.transform = tr(sq);
      PCS.appendChild(e); PCEL[sq] = e;
    }
    if (!A) return;
    if (A.capPc) { // alınan taş yavaşça kaybolur
      const g = document.createElement("div"); g.className = "pc git"; g.style.backgroundImage = IMG[A.capPc]; g.style.transform = tr(A.capSq); g.style.setProperty("--t", tr(A.capSq));
      PCS.insertBefore(g, PCS.firstChild); setTimeout(() => g.remove(), 320);
    }
    const kay = (f, t) => { const e = PCEL[t]; if (!e) return; e.classList.add("ust"); e.style.transition = "none"; e.style.transform = tr(f); void e.offsetWidth; e.style.transition = ""; e.style.transform = tr(t); };
    if (A.from >= 0) kay(A.from, A.to);
    if (A.rf >= 0) kay(A.rf, A.rt);
  }
  function ciz(A) { taslar(A); boya(); }

  // ===== Şeritler: alınan taşlar, malzeme farkı, hamle listesi =====
  const ILK = { 1: 8, 2: 2, 3: 2, 4: 2, 5: 1 };
  function alinanlar() {
    const say = { 0: {}, 8: {} }; let mat = 0;
    for (let sq = 0; sq < 120; sq++) { if (sq & 0x88) continue; const x = ST.pos.b[sq]; if (!x || (x & 7) === 6) continue; const c = x & 8; say[c][x & 7] = (say[c][x & 7] || 0) + 1; mat += c ? -S.VAL[x & 7] : S.VAL[x & 7]; }
    const yap = (renk) => { // renk: alınan taşların rengi
      let h = "", ilk = true;
      for (const t of [5, 4, 3, 2, 1]) { const n = Math.max(0, ILK[t] - (say[renk][t] || 0)); for (let i = 0; i < n; i++) { h += `<i class="${ilk && h ? "y" : ""}" style="background-image:${IMG[t | renk].replace(/"/g, "&quot;")}"></i>`; ilk = false; } ilk = true; }
      return h;
    };
    const benim = ST.me ? -mat : mat, top = ST.me ^ 8;
    $("stBotCap").innerHTML = yap(top) + (benim > 0 ? `<b>+${Math.round(benim / 100)}</b>` : "");
    $("stTopCap").innerHTML = yap(ST.me) + (benim < 0 ? `<b>+${Math.round(-benim / 100)}</b>` : "");
  }
  function hamleler() {
    const el = $("stMoves");
    if (!ST.sans.length) { el.innerHTML = '<span class="bos">Hamleler burada görünecek</span>'; return; }
    let h = "";
    ST.sans.forEach((s, i) => { if (i % 2 === 0) h += `<span class="n">${i / 2 + 1}.</span>`; h += `<span class="m${i === ST.sans.length - 1 ? " son" : ""}">${s}</span>`; });
    el.innerHTML = h;
    el.scrollLeft = el.scrollWidth; el.scrollTop = el.scrollHeight;
  }
  function seritler() {
    const sira = ST.pos.turn;
    $("stTop").classList.toggle("on", !ST.over && sira !== ST.me); $("stBot").classList.toggle("on", !ST.over && sira === ST.me);
    $("stTop").classList.toggle("dus", ST.thinking && sira !== ST.me);
    $("stTopAv").style.backgroundImage = IMG[6 | (ST.me ^ 8)]; $("stBotAv").style.backgroundImage = IMG[6 | ST.me];
    $("stTopLv").textContent = LV[ST.lvl].ad + (ST.me ? " · beyaz" : " · siyah");
    $("stBotLv").textContent = ST.me ? "siyah taşlar" : "beyaz taşlar";
    alinanlar();
    const benimHamle = ST.me ? Math.floor(ST.moves.length / 2) : Math.ceil(ST.moves.length / 2);
    $("stUndo").disabled = ST.over || !benimHamle;
    $("stHint").disabled = ST.over || ST.thinking || sira !== ST.me;
    $("stResign").disabled = ST.over;
    $("stSes").textContent = ST.ses ? "🔊 Ses" : "🔇 Ses"; $("stSes").classList.toggle("acik", ST.ses);
    $("stStake").innerHTML = ST.stake ? `⭐ Bu oyunda <b style="color:#f3d38a">${Token.fmt(ST.stake)}</b> Yıldız var · kazanırsan ${Token.fmt(ST.stake * 2)}` : "";
  }
  function mesaj(h, chk) { const m = $("stMsg"); m.innerHTML = h; m.classList.toggle("chk", !!chk); }
  function siraMesaji() {
    if (ST.over) return;
    if (ST.thinking) return mesaj("Sadolayn düşünüyor…");
    if (ST.pos.turn === ST.me) mesaj(ST.check ? "Şah! Şahını kurtarman gerekiyor." : ST.moves.length ? "Sıra sende" : "Sıra sende, ilk hamle senin 🙂", ST.check);
  }

  // ===== Ses (isteğe bağlı, yumuşak) =====
  let AC = null;
  function ses(tur) {
    if (!ST.ses) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume();
      const t = AC.currentTime;
      const ton = (f, f2, d, g, tip, at) => { const o = AC.createOscillator(), v = AC.createGain(); o.type = tip; o.frequency.setValueAtTime(f, t + at); o.frequency.exponentialRampToValueAtTime(f2, t + at + d); v.gain.setValueAtTime(0.0001, t + at); v.gain.exponentialRampToValueAtTime(g, t + at + 0.008); v.gain.exponentialRampToValueAtTime(0.0001, t + at + d); o.connect(v); v.connect(AC.destination); o.start(t + at); o.stop(t + at + d + 0.03); };
      if (tur === "al") { ton(380, 170, 0.13, 0.14, "triangle", 0); ton(640, 300, 0.08, 0.05, "sine", 0.03); }
      else if (tur === "sah") { ton(420, 240, 0.09, 0.12, "triangle", 0); ton(700, 560, 0.16, 0.06, "sine", 0.05); }
      else if (tur === "son") { [523, 659, 784].forEach((f, i) => ton(f, f * 0.99, 0.6, 0.05, "sine", i * 0.09)); }
      else ton(440, 230, 0.09, 0.12, "triangle", 0);
    } catch (e) {}
  }

  // ===== Motor (Web Worker; yoksa sayfada) =====
  let W = null, istekNo = 0, bekleyen = {};
  function isci() {
    if (W) return W;
    try { W = new Worker("satrancai.js?v=1"); W.onmessage = cevap; W.onerror = () => { try { W.terminate(); } catch (e) {} W = null; }; } catch (e) { W = null; }
    return W;
  }
  function cevap(e) { const d = e.data || {}, cb = bekleyen[d.id]; delete bekleyen[d.id]; if (cb && d.id === istekNo) cb(d); }
  function sor(mode, cb) {
    const id = ++istekNo, msg = { id, moves: ST.moves.slice(), lvl: ST.lvl, mode, ms: 900 };
    bekleyen[id] = cb;
    const w = isci();
    if (w) w.postMessage(msg);
    else setTimeout(() => { const p = S.replay(msg.moves), r = mode === "hint" ? S.think(p, 900, 64) : S.play(p, msg.lvl, msg.moves); cevap({ data: { id, uci: r && r.move ? S.toUci(r.move) : null } }); }, 30);
  }
  function motoruDurdur() { istekNo++; bekleyen = {}; if (W) { W.terminate(); W = null; } ST.thinking = false; }
  function motorOyna() {
    ST.thinking = true; seritler(); siraMesaji();
    const t0 = Date.now(), g = ST.gen;
    sor("move", (d) => {
      setTimeout(() => {
        if (g !== ST.gen || ST.over) return;
        ST.thinking = false;
        let m = d.uci ? S.fromUci(ST.pos, d.uci) : 0;
        if (!m) m = ST.legal[0];
        hamleYap(m, true);
      }, Math.max(0, 450 - (Date.now() - t0)));
    });
  }

  // ===== Hamle =====
  function hamleYap(m, anim) {
    const p = ST.pos, from = fromSq(m), to = toSq(m), fl = m >>> 18;
    const san = S.san(p, m, ST.legal);
    const capSq = fl & S.F_EP ? to + (p.turn ? 16 : -16) : to, capPc = fl & S.F_CAP ? p.b[capSq] : 0;
    const A = { from: anim ? from : -1, to, capSq, capPc, rf: -1, rt: -1 };
    if (fl & S.F_CASTLE) { if (to > from) { A.rf = from + 3; A.rt = from + 1; } else { A.rf = from - 4; A.rt = from - 1; } }
    S.make(p, m);
    ST.moves.push(S.toUci(m)); ST.sans.push(san); ST.son = [from, to]; ST.sel = -1; ST.hint = null;
    ses(/[+#]$/.test(san) ? "sah" : capPc ? "al" : "yuru");
    sonra(A);
  }
  function sonra(A) {
    const s = S.status(ST.pos);
    ST.legal = s.legal; ST.check = !!s.check;
    ciz(A); hamleler(); seritler();
    if (s.over) return bitir(s);
    kaydet();
    if (ST.pos.turn !== ST.me) motorOyna(); else siraMesaji();
  }
  const sirami = () => !ST.over && !ST.thinking && ST.pos && ST.pos.turn === ST.me && !$("stGame").hidden && !B.querySelector(".stPromo");
  function sec(sq) { ST.sel = sq; boya(); }
  function dene(from, to, anim) {
    const L = ST.legal.filter((m) => fromSq(m) === from && toSq(m) === to);
    if (!L.length) return false;
    if (ST.hint) motoruDurdur();
    if (L.length > 1) terfi(L, anim); else hamleYap(L[0], anim);
    return true;
  }
  function terfi(L, anim) {
    const d = document.createElement("div"); d.className = "stPromo";
    d.innerHTML = `<div><p>Piyonun neye dönüşsün?</p>${[5, 4, 3, 2].map((t) => `<button type="button" data-t="${t}" aria-label="${ADI[t]}" style="background-image:${IMG[t | ST.me].replace(/"/g, "&quot;")}"></button>`).join("")}</div>`;
    B.appendChild(d);
    d.addEventListener("pointerdown", (e) => e.stopPropagation());
    d.addEventListener("click", (e) => {
      e.stopPropagation();
      const b = e.target.closest("button[data-t]"); d.remove();
      if (!b) { ST.sel = -1; ciz(); return; }
      const m = L.find((x) => ((x >> 14) & 15) === +b.dataset.t); hamleYap(m, anim);
    });
  }
  // Dokun-dokun ve sürükle-bırak
  let tut = null;
  function kareAt(x, y) { const r = B.getBoundingClientRect(), c = Math.floor((x - r.left) / r.width * 8), rr = Math.floor((y - r.top) / r.height * 8); return c < 0 || c > 7 || rr < 0 || rr > 7 ? -1 : kareOf(c, rr); }
  let hov = null;
  const hovYap = (sq) => { if (hov) hov.classList.remove("hov"); hov = sq >= 0 && tut && sq !== tut.sq ? SQ[sq] : null; if (hov) hov.classList.add("hov"); };
  B.addEventListener("pointerdown", (e) => {
    if (e.button > 0 || !sirami()) return;
    const sq = kareAt(e.clientX, e.clientY); if (sq < 0) return;
    if (ST.sel >= 0 && sq !== ST.sel && dene(ST.sel, sq, true)) return;
    const x = ST.pos.b[sq];
    if (x && (x & 8) === ST.me) {
      const once = ST.sel === sq; sec(sq);
      tut = { sq, x0: e.clientX, y0: e.clientY, el: PCEL[sq], moved: false, once };
      try { B.setPointerCapture(e.pointerId); } catch (er) {}
      e.preventDefault(); return;
    }
    if (ST.sel >= 0) sec(-1);
  });
  B.addEventListener("pointermove", (e) => {
    if (!tut || !tut.el) return;
    if (!tut.moved && Math.hypot(e.clientX - tut.x0, e.clientY - tut.y0) < 6) return;
    tut.moved = true;
    const r = B.getBoundingClientRect(), s = r.width / 8;
    tut.el.classList.add("drag");
    tut.el.style.transform = `translate(${e.clientX - r.left - s / 2}px, ${e.clientY - r.top - s * 0.62}px) scale(1.14)`;
    hovYap(kareAt(e.clientX, e.clientY));
  });
  function birak(e, iptal) {
    if (!tut) return; const t = tut; tut = null; hovYap(-1);
    if (t.moved) {
      const sq = iptal ? -1 : kareAt(e.clientX, e.clientY);
      if (sq >= 0 && sq !== t.sq && dene(t.sq, sq, false)) return;
      t.el.classList.remove("drag"); t.el.style.transform = tr(t.sq);
    } else if (t.once) sec(-1);
  }
  B.addEventListener("pointerup", (e) => birak(e, false));
  B.addEventListener("pointercancel", (e) => birak(e, true));

  // ===== Oyun akışı =====
  function yeniOyun() {
    motoruDurdur(); ST.gen++;
    ST.pos = S.fromFen(S.START); ST.moves = []; ST.sans = []; ST.son = null; ST.sel = -1; ST.hint = null; ST.over = false; ST.ipucu = 0; ST.geri = 0;
    ST.me = ST.renk === "b" ? 8 : ST.renk === "w" ? 0 : Math.random() < 0.5 ? 0 : 8;
    ST.flip = ST.me === 8;
    oyunGoster(); tahtaKur();
    sonra(null);
  }
  function oyunGoster() { $("stSetup").hidden = true; $("stGame").hidden = false; $("stEnd").hidden = true; $("stAct").hidden = false; $("stHelp").open = false; window.scrollTo(0, 0); }
  function kurulumGoster() { motoruDurdur(); ST.gen++; $("stGame").hidden = true; $("stSetup").hidden = false; $("stErr").textContent = ""; yildizYaz(); istYaz(); window.scrollTo(0, 0); }
  const SEBEP = { mat: "Şah mat", pat: "Pat: hamle kalmadı ama şah tehdit altında değil", tekrar: "Aynı konum üç kez tekrarlandı", "50": "50 hamledir taş alınmadı, piyon oynanmadı", malzeme: "Mat edecek kadar taş kalmadı", teslim: "Teslim oldun" };
  function bitir(s) {
    motoruDurdur(); ST.over = true; ST.sel = -1; ST.hint = null;
    const kazandi = s.reason === "mat" && s.winner === ST.me, kaybetti = s.reason === "teslim" || (s.reason === "mat" && s.winner !== ST.me);
    const kat = kazandi ? 2 : kaybetti ? 0 : 1;
    const baslik = kazandi ? "🏆 Kazandın!" : kaybetti ? (s.reason === "teslim" ? "🏳️ Teslim oldun" : "Sadolayn kazandı") : "🤝 Berabere";
    const hamle = Math.ceil(ST.moves.length / 2);
    let h = `<h2>${baslik}</h2><p class="alt">${SEBEP[s.reason] || ""} · ${hamle} hamle${kazandi ? ` · ${LV[ST.lvl].ad} seviyesinde` : ""}</p>`;
    if (ST.stake && window.Token) { h += Token.sonuc("satranc", ST.stake, 2, kat, kazandi ? "🏆" : "").html; ST.stake = 0; }
    const ist = oku(IST, {}), x = ist[ST.lvl] || { o: 0, k: 0, b: 0 };
    x.o++; if (kazandi) x.k++; else if (kat === 1) x.b++; ist[ST.lvl] = x; yaz(IST, ist);
    h += `<p class="stIst">📊 ${LV[ST.lvl].ad}: ${x.o} oyun · ${x.k} galibiyet · ${x.b} beraberlik</p><button type="button" class="btn-go" id="stAgain">Yeni oyun</button>`;
    $("stEnd").innerHTML = h; $("stEnd").hidden = false; $("stAct").hidden = true;
    $("stAgain").onclick = kurulumGoster;
    mesaj(kazandi ? "Tebrikler, Sadolayn'ı yendin 🎉" : kaybetti ? "Bir dahaki sefere 🙂" : "Dostça bitti 🤝");
    ciz(); seritler(); ses("son");
    try { localStorage.removeItem(KAYIT); } catch (e) {}
    window.Rapor && Rapor.oyun("satranc", kazandi, `${LV[ST.lvl].ad} | ${hamle} hamle | ${s.reason}`);
    setTimeout(() => $("stEnd").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" }), 60);
  }
  function geriAl() {
    if (ST.over) return;
    motoruDurdur(); ST.gen++;
    do { S.unmake(ST.pos); ST.moves.pop(); ST.sans.pop(); } while (ST.moves.length && ST.pos.turn !== ST.me);
    ST.geri++;
    const u = ST.moves[ST.moves.length - 1]; ST.son = u ? [S.sqOf(u.slice(0, 2)), S.sqOf(u.slice(2, 4))] : null;
    ST.sel = -1; ST.hint = null;
    sonra(null);
    if (ST.pos.turn === ST.me) mesaj("Geri aldın, tekrar düşün 🙂");
  }
  function ipucu() {
    if (!sirami()) return;
    ST.thinking = true; seritler(); mesaj("💡 Bakıyorum…");
    const g = ST.gen;
    sor("hint", (d) => {
      if (g !== ST.gen) return;
      ST.thinking = false;
      const m = d.uci && S.fromUci(ST.pos, d.uci);
      seritler();
      if (!m) return siraMesaji();
      ST.ipucu++; ST.hint = [fromSq(m), toSq(m)]; ST.sel = -1; boya();
      mesaj(`💡 Önerim: <b>${S.san(ST.pos, m, ST.legal)}</b>`);
    });
  }
  function onay(btn, metin, fn) {
    if (btn.dataset.onay) { clearTimeout(btn._t); btn.textContent = btn.dataset.eski; delete btn.dataset.onay; btn.classList.remove("onay"); fn(); return; }
    btn.dataset.eski = btn.textContent; btn.dataset.onay = "1"; btn.textContent = metin; btn.classList.add("onay");
    btn._t = setTimeout(() => { btn.textContent = btn.dataset.eski; delete btn.dataset.onay; btn.classList.remove("onay"); }, 3500);
  }
  $("stUndo").onclick = geriAl;
  $("stHint").onclick = ipucu;
  $("stSes").onclick = () => { ST.ses = !ST.ses; yaz(SESK, ST.ses ? 1 : 0); seritler(); ses("yuru"); };
  $("stFlip").onclick = () => { if (tut) return; ST.flip = !ST.flip; const t = B.querySelector(".stPromo"); tahtaKur(); ciz(); if (t) B.appendChild(t); kaydet(); };
  $("stResign").onclick = (e) => { if (!ST.over) onay(e.currentTarget, "Emin misin?", () => bitir({ reason: "teslim" })); };
  $("stNew").onclick = (e) => { if (ST.over || !ST.moves.length && !ST.stake) return kurulumGoster(); onay(e.currentTarget, "Teslim sayılır, emin misin?", () => bitir({ reason: "teslim" })); };

  // ===== Kurulum ekranı =====
  function yildizYaz() {
    const el = $("stYildiz"); if (!window.Token) { el.hidden = true; return; }
    const b = Token.bakiye(), v = LV[ST.lvl].bedel;
    el.innerHTML = `<span>⭐ Bu ayar: <b>${Token.fmt(v)}</b> Yıldız<br><small style="color:#a8a8a8">Kazanırsan ${Token.fmt(v * 2)} · bakiyen ${Token.fmt(b)}</small></span>${b < v ? `<small style="color:var(--red);text-align:right">Yetmiyor,<br>daha kolay seç</small>` : ""}`;
  }
  function istYaz() { const x = oku(IST, {})[ST.lvl]; $("stIst").textContent = x && x.o ? `📊 ${LV[ST.lvl].ad}: ${x.o} oyun · ${x.k} galibiyet · ${x.b} beraberlik` : ""; }
  function ayarYaz() {
    $("stLvl").querySelectorAll("button").forEach((x) => x.classList.toggle("on", +x.dataset.l === ST.lvl));
    $("stRenk").querySelectorAll("button").forEach((x) => x.classList.toggle("on", x.dataset.r === ST.renk));
    $("stLvlHint").textContent = LV[ST.lvl].not; yildizYaz(); istYaz(); $("stErr").textContent = "";
    yaz(AYAR, { l: ST.lvl, r: ST.renk });
  }
  $("stLvl").addEventListener("click", (e) => { const b = e.target.closest("button[data-l]"); if (!b) return; ST.lvl = +b.dataset.l; ayarYaz(); });
  $("stRenk").addEventListener("click", (e) => { const b = e.target.closest("button[data-r]"); if (!b) return; ST.renk = b.dataset.r; ayarYaz(); });
  $("stGo").onclick = () => {
    if (window.Token) {
      const v = LV[ST.lvl].bedel;
      if (!Token.koy(v)) { $("stErr").innerHTML = `Bu zorluk için <b>${Token.fmt(v)}</b> Yıldız gerekiyor, bakiyen ${Token.fmt(Token.bakiye())}. Daha kolay bir seviye seçebilirsin. İş Bankası Gündemi'ndeki <a href="isbank.html" style="color:var(--accent)">Günün sorusu</a>nda üst üste 10 doğru 500 Yıldız kazandırır.`; return; }
      ST.stake = v;
    } else ST.stake = 0;
    yeniOyun();
  };
  ayarYaz();

  // ===== Kaldığın yerden devam =====
  function kaydet() {
    if (!window.__stHazir) return;
    try {
      if (!ST.pos || ST.over || $("stGame").hidden) { localStorage.removeItem(KAYIT); return; }
      localStorage.setItem(KAYIT, JSON.stringify({ v: 1, moves: ST.moves, me: ST.me, lvl: ST.lvl, st: ST.stake || 0, flip: ST.flip, ip: ST.ipucu, gr: ST.geri, t: Date.now() }));
    } catch (e) {}
  }
  window.addEventListener("pagehide", kaydet);
  (function geriYukle() {
    const k = oku(KAYIT, null);
    if (!k || k.v !== 1 || !Array.isArray(k.moves) || !LV[k.lvl] || Date.now() - k.t > 30 * 864e5) { window.__stHazir = true; return; }
    const p = S.fromFen(S.START), sans = [];
    for (const u of k.moves) { const m = S.fromUci(p, u); if (!m) break; sans.push(S.san(p, m)); S.make(p, m); }
    Object.assign(ST, { pos: p, moves: k.moves.slice(0, sans.length), sans, me: k.me ? 8 : 0, lvl: k.lvl, stake: k.st || 0, flip: !!k.flip, ipucu: k.ip || 0, geri: k.gr || 0, over: false, sel: -1, hint: null });
    const u = ST.moves[ST.moves.length - 1]; ST.son = u ? [S.sqOf(u.slice(0, 2)), S.sqOf(u.slice(2, 4))] : null;
    window.__stHazir = true;
    oyunGoster(); tahtaKur(); sonra(null);
    if (!ST.over && ST.pos.turn === ST.me) mesaj("Kaldığın yerden devam 🙂 Sıra sende" + (ST.check ? ", şahın tehdit altında." : "."), ST.check);
  })();
  window.__satranc = ST; // testler için
})();
