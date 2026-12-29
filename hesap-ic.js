// ===== Klavye ve karakter cebi =====
(function () {
  const $k = (id) => document.getElementById(id);
  const kac = Ortak.esc; // ortak.js

  // Kopyala + kısa bildirim
  let tost, tostZ;
  function bildir(m) {
    if (!tost) { tost = document.createElement("div"); tost.className = "kvToast"; tost.setAttribute("role", "status"); document.body.appendChild(tost); }
    tost.textContent = m; tost.classList.add("on"); clearTimeout(tostZ); tostZ = setTimeout(() => tost.classList.remove("on"), 1700);
  }
  async function kopyala(s, el) {
    let ok = false;
    try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(s); ok = true; } } catch (e) {}
    if (!ok) {
      const t = document.createElement("textarea"); t.value = s; t.setAttribute("readonly", ""); t.style.cssText = "position:fixed;top:-200px;opacity:0";
      document.body.appendChild(t); t.select(); try { ok = document.execCommand("copy"); } catch (e) {} t.remove();
    }
    bildir(ok ? `“${s.trim()}” kopyalandı ✓` : "Kopyalanamadı; basılı tutup seçebilirsin");
    if (ok && el) { el.classList.add("oldu"); setTimeout(() => el.classList.remove("oldu"), 700); }
    return ok;
  }

  // Karakterler: [karakter, Windows'ta yazılışı]
  const GRUP = [
    ["📐", "Ölçü", [["m²", "m + Alt 0178"], ["m³", "m + Alt 0179"], ["cm²", ""], ["km²", ""], ["²", "Alt 0178"], ["³", "Alt 0179"], ["°", "Alt 0176"], ["°C", ""], ["±", "Alt 0177"], ["×", "Alt 0215"], ["÷", "Alt 0247"], ["½", "Alt 0189"], ["¼", "Alt 0188"], ["¾", "Alt 0190"], ["‰", "Alt 0137"], ["≈", ""], ["≠", ""], ["≤", ""], ["≥", ""], ["√", ""], ["∞", ""], ["π", ""], ["µ", "Alt 0181"]]],
    ["💰", "Para", [["₺", "AltGr T"], ["€", "AltGr E"], ["$", "AltGr 4"], ["£", "Alt 0163"], ["¥", "Alt 0165"], ["@", "AltGr Q"], ["#", "AltGr 3"], ["©", "Alt 0169"], ["®", "Alt 0174"], ["™", "Alt 0153"], ["№", ""], ["§", "Alt 0167"]]],
    ["✍️", "İşaret", [["“ ”", "Alt 0147 0148"], ["‘ ’", "Alt 0145 0146"], ["« »", "Alt 0171 0187"], ["—", "Alt 0151"], ["–", "Alt 0150"], ["…", "Alt 0133"], ["•", "Alt 0149"], ["·", "Alt 0183"], ["¿", "Alt 0191"], ["¡", "Alt 0161"], ["✓", ""], ["✔", ""], ["✗", ""], ["★", ""], ["☆", ""], ["❤", ""], ["♫", ""], ["☎", ""], ["✉", ""]]],
    ["➡️", "Ok", [["→", ""], ["←", ""], ["↑", ""], ["↓", ""], ["↔", ""], ["⇒", ""], ["⇐", ""], ["⇔", ""], ["↗", ""], ["↘", ""], ["▶", ""], ["◀", ""], ["▲", ""], ["▼", ""], ["●", ""], ["○", ""], ["■", ""], ["□", ""], ["◆", ""]]],
    ["🇹🇷", "Türkçe", [["Ç", "Alt 0199"], ["ç", "Alt 0231"], ["Ğ", "Alt 0208"], ["ğ", "Alt 0240"], ["İ", "Alt 0221"], ["ı", "Alt 0253"], ["Ö", "Alt 0214"], ["ö", "Alt 0246"], ["Ş", "Alt 0222"], ["ş", "Alt 0254"], ["Ü", "Alt 0220"], ["ü", "Alt 0252"]]],
  ];
  const yazilis = {}; GRUP.forEach((g) => g[2].forEach(([c, a]) => (yazilis[c] = a)));
  // “ ” gibi çiftlerde ikisi birden kopyalanır, imleç arasına gelsin diye boşluksuz
  const metni = (c) => (/^\S \S$/.test(c) ? c.replace(" ", "") : c);
  const cip = (c) => `<button type="button" class="kvc" data-c="${kac(c)}" aria-label="${kac(c)} kopyala"><b>${kac(c)}</b>${yazilis[c] ? `<small>${kac(yazilis[c])}</small>` : "<small>&nbsp;</small>"}</button>`;

  let grup = 0, son = [];
  try { son = JSON.parse(localStorage.getItem("kvSon") || "[]").filter((c) => c in yazilis).slice(0, 10); } catch (e) {}
  function ciz() {
    $k("kvSek").innerHTML = GRUP.map((g, i) => `<button type="button" class="${i === grup ? "on" : ""}" data-g="${i}">${g[0]}<br>${g[1]}</button>`).join("");
    $k("kvGrid").innerHTML = GRUP[grup][2].map(([c]) => cip(c)).join("") + (GRUP[grup][1] === "Türkçe" ? `<p class="hint" style="grid-column:1/-1;margin:2px 0 0">Bu Alt kodları Türkçe Windows'ta çalışır; yabancı klavyede Türkçe harf lazım olunca buradan kopyalamak en kolayı.</p>` : "");
    $k("kvSon").hidden = !son.length; $k("kvSonGrid").innerHTML = son.map(cip).join("");
  }
  $k("kvSek").onclick = (e) => { const b = e.target.closest("[data-g]"); if (!b) return; grup = +b.dataset.g; ciz(); };
  const cipTik = async (e) => {
    const b = e.target.closest("[data-c]"); if (!b) return;
    const c = b.dataset.c;
    if (await kopyala(metni(c), b)) {
      son = [c, ...son.filter((x) => x !== c)].slice(0, 10);
      try { localStorage.setItem("kvSon", JSON.stringify(son)); } catch (x) {}
      setTimeout(() => { $k("kvSon").hidden = false; $k("kvSonGrid").innerHTML = son.map(cip).join(""); }, 720);
    }
  };
  $k("kvGrid").onclick = cipTik; $k("kvSonGrid").onclick = cipTik;
  ciz();

  // E-posta konu satırı başlangıçları
  const KONU = ["📌 Hatırlatma: ", "✅ Tamamlandı: ", "⚠️ Önemli: ", "📅 Toplantı: ", "⏰ Son gün: ", "📎 Ekte: ", "🎉 Tebrikler! ", "🙏 Teşekkürler ", "🎂 İyi ki doğdun! ", "☕ Kahve molası?"];
  $k("kvKonu").innerHTML = KONU.map((s) => `<button type="button" data-s="${kac(s)}">${kac(s.trim())}</button>`).join("");
  $k("kvKonu").onclick = (e) => { const b = e.target.closest("[data-s]"); if (b) kopyala(b.dataset.s, b); };

  // AltGr (Türkçe Q, Windows)
  const ALTGR = [["@", "Q"], ["€", "E"], ["₺", "T"], ["#", "3"], ["$", "4"], ["{", "7"], ["[", "8"], ["]", "9"], ["}", "0"], ["\\", "*"], ["|", "-"], ["~", "Ü"]];
  $k("kvAltgr").innerHTML = ALTGR.map(([c, t]) => `<button type="button" data-s="${kac(c)}" aria-label="${kac(c)} kopyala"><b>${kac(c)}</b><small>AltGr + ${kac(t)}</small></button>`).join("");
  $k("kvAltgr").onclick = (e) => { const b = e.target.closest("[data-s]"); if (b) kopyala(b.dataset.s, b); };

  // ----- Windows kısayol haritası: Türkçe Q klavye -----
  // [kimlik, etiket, x, y, genişlik] (birim: 1 tuş)
  const T = [];
  const kimlik = (h) => (h === "İ" ? "inokta" : h.toLowerCase());
  const sira = (y, x0, dizi) => { let x = x0; dizi.forEach(([id, et, w = 1]) => { T.push([id, et, x, y, w]); x += w; }); };
  sira(0, 0, [["tirnak", '"'], ..."1234567890".split("").map((d) => [d, d]), ["yildiz", "*"], ["eksi", "-"], ["bs", "⌫", 2]]);
  sira(1, 0, [["tab", "Tab", 1.5], ..."QWERTYUIOPĞÜ".split("").map((h) => [kimlik(h), h])]);
  sira(2, 0, [["caps", "⇪", 1.75], ..."ASDFGHJKLŞİ".split("").map((h) => [kimlik(h), h]), ["virgul", ","]]);
  sira(3, 0, [["shift", "Shift", 1.25], ["kucuk", "<"], ..."ZXCVBNMÖÇ".split("").map((h) => [kimlik(h), h]), ["nokta", ".:"], ["shiftR", "⇧", 0.75], ["up", "↑"], ["prtsc", "PrtSc"]]);
  sira(4, 0, [["ctrl", "Ctrl", 1.25], ["win", "⊞", 1.25], ["alt", "Alt", 1.25], ["space", "", 6], ["altgr", "AltGr", 1.25], ["ctrlR", "Ctrl"], ["left", "←"], ["down", "↓"], ["right", "→"]]);
  const TB = Object.fromEntries(T.map((t) => [t[0], t]));

  // Kısayollar: [grup, tuşlar, tuşların yazılışı, başlık, not]
  const K = [
    ["Her gün", ["win", "l"], "⊞ + L", "Kilitle 🔒", "masadan kalkarken bas!"],
    ["Her gün", ["win", "d"], "⊞ + D", "Masaüstü", "her şeyi indirir, tekrar basınca geri gelir"],
    ["Her gün", ["win", "e"], "⊞ + E", "Dosya Gezgini", "klasörler bir tuşta"],
    ["Her gün", ["win", "v"], "⊞ + V", "Pano geçmişi 📋", "son kopyaladıkların; ilk sefer 'Aç'a bas"],
    ["Her gün", ["win", "nokta"], "⊞ + .", "Emoji paneli 😍", "e-posta konusunda bile!"],
    ["Her gün", ["win", "shift", "s"], "⊞ + Shift + S", "Ekran alıntısı ✂️", "bölgeyi seç, Ctrl+V ile yapıştır"],
    ["Her gün", ["win", "prtsc"], "⊞ + PrtSc", "Ekranı kaydet 📸", "Resimler › Ekran Görüntüleri"],
    ["Pencereler", ["win", "left", "right"], "⊞ + ← / →", "Ekranı ikiye böl", "pencereyi sola ya da sağa yasla"],
    ["Pencereler", ["win", "up"], "⊞ + ↑", "Tam ekran", "pencereyi büyütür"],
    ["Pencereler", ["win", "m"], "⊞ + M", "Hepsini küçült", "masa bir anda toplanır"],
    ["Pencereler", ["win", "tab"], "⊞ + Tab", "Görev görünümü", "açık her şey tek bakışta"],
    ["Pencereler", ["win", "ctrl", "d"], "⊞ + Ctrl + D", "Yeni masaüstü", "işi ikinci masaya taşı"],
    ["Pencereler", ["win", "1"], "⊞ + 1…9", "Görev çubuğu", "alttaki 1., 2., 3. uygulamayı açar"],
    ["Araçlar", ["win", "i"], "⊞ + I", "Ayarlar ⚙️", ""],
    ["Araçlar", ["win", "r"], "⊞ + R", "Çalıştır", "calc yaz, hesap makinesi gelir 😉"],
    ["Araçlar", ["win", "s"], "⊞ + S", "Ara 🔍", "dosya, uygulama, ayar"],
    ["Araçlar", ["win", "x"], "⊞ + X", "Gizli menü", "Görev Yöneticisi ve fazlası"],
    ["Araçlar", ["win", "p"], "⊞ + P", "İkinci ekran", "toplantı odasında hayat kurtarır"],
    ["Araçlar", ["win", "a"], "⊞ + A", "Hızlı ayarlar", "Wi-Fi, ses, parlaklık"],
    ["Araçlar", ["win", "h"], "⊞ + H", "Sesle yazma 🎤", "konuş, o yazsın"],
    ["Araçlar", ["win", "k"], "⊞ + K", "Ekrana yansıt", "kablosuz ekran ya da TV"],
    ["Araçlar", ["win", "g"], "⊞ + G", "Ekran kaydı 🎬", "Game Bar açılır"],
  ];
  const MOD = new Set(["win", "shift", "ctrl", "alt"]);
  let sec = 0;
  const U = 10, PAY = 0.08, UST = 16;
  function klavye() {
    const s = K[sec], tus = new Set(s[1]), ana = s[1].filter((x) => !MOD.has(x));
    const hedef = new Set(K.flatMap((k) => k[1].filter((x) => !MOD.has(x))));
    let h = `<defs><linearGradient id="kvAltin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#e0a24f"/></linearGradient></defs>`;
    T.forEach(([id, et, x, y, w]) => {
      const on = tus.has(id), mod = on && MOD.has(id), ip = hedef.has(id) && !on;
      const X = x * U + PAY * U / 2, Y = UST + y * U + PAY * U / 2, W = w * U - PAY * U, H = U - PAY * U;
      const dolgu = on && !mod ? "url(#kvAltin)" : mod ? "#3a2d12" : ip ? "#24210f" : "#1b1b1b";
      const cizgi = on ? "#ffd27a" : ip ? "#6d5f22" : "#353535", yazi = on && !mod ? "#111" : on ? "#ffd27a" : ip ? "#e6d79a" : "#bdbdbd";
      const fs = et.length > 2 ? 3.8 : 5.2, iki = id === "prtsc";
      h += `<g class="tus${hedef.has(id) ? " var" : ""}" data-id="${id}"><rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="1.6" fill="${dolgu}" stroke="${cizgi}" stroke-width="${on ? 0.7 : 0.35}"/>`
        + (iki ? `<text x="${X + W / 2}" y="${Y + H / 2 - 0.6}" font-size="3.3" text-anchor="middle" fill="${yazi}" font-weight="700" font-family="system-ui,sans-serif">Prt</text><text x="${X + W / 2}" y="${Y + H / 2 + 3.2}" font-size="3.3" text-anchor="middle" fill="${yazi}" font-weight="700" font-family="system-ui,sans-serif">Sc</text>`
          : et ? `<text x="${X + W / 2}" y="${Y + H / 2 + fs * 0.36}" font-size="${fs}" text-anchor="middle" fill="${yazi}" font-weight="700" font-family="system-ui,sans-serif">${kac(et)}</text>` : "") + "</g>";
    });
    // ISO Enter (iki sıraya yayılan L biçimli tuş)
    { const p = PAY * U / 2, a = 13.5 * U + p, b = 15 * U - p, c = 13.75 * U + p, y1 = UST + U + p, y2 = UST + 3 * U - p, ym = UST + 2 * U + p;
      h += `<path d="M ${a} ${y1} H ${b} V ${y2} H ${c} V ${ym} H ${a} Z" fill="#1b1b1b" stroke="#353535" stroke-width="0.35" stroke-linejoin="round"/><text x="${(c + b) / 2}" y="${UST + 2 * U + 3}" font-size="5.2" text-anchor="middle" fill="#bdbdbd" font-weight="700" font-family="system-ui,sans-serif">⏎</text>`; }
    // El çizimi ok: not kâğıdından ana tuşa
    const t = TB[ana[0]], tx = (t[2] + t[4] / 2) * U, ty = UST + t[3] * U + 0.6, sx = 75 + (tx - 75) * 0.35;
    const cx = sx + (tx - sx) * 0.15 + (tx < 75 ? -8 : 8), cy = (ty) * 0.45;
    const yol = `M ${sx} 0 Q ${cx} ${cy} ${tx} ${ty - 1.2}`;
    const ang = Math.atan2(ty - 1.2 - cy, tx - cx), a1 = ang + 2.6, a2 = ang - 2.6, L = 3.2;
    const uc = `M ${tx + L * Math.cos(a1)} ${ty - 1.2 + L * Math.sin(a1)} L ${tx} ${ty - 1.2} L ${tx + L * Math.cos(a2)} ${ty - 1.2 + L * Math.sin(a2)}`;
    h += `<path d="${yol}" fill="none" stroke="#000" stroke-opacity=".75" stroke-width="2.2" stroke-linecap="round"/><path d="${uc}" fill="none" stroke="#000" stroke-opacity=".75" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`
      + `<path d="${yol}" fill="none" stroke="#ffd27a" stroke-width="0.9" stroke-linecap="round" stroke-dasharray="0"/><path d="${uc}" fill="none" stroke="#ffd27a" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round"/>`;
    const svg = $k("kvKlavye"); svg.setAttribute("viewBox", `-1 -1 152 ${UST + 5 * U + 2}`); svg.innerHTML = h;
    svg.setAttribute("aria-label", `Türkçe Q klavye; seçili kısayol ${s[2]}: ${s[3]}`);
    $k("kvNot").innerHTML = `<span class="kvNg">${kac(s[0])}</span><span class="kvNk">${tuslar(s[2])}</span><span class="kvNt">${kac(s[3])}${s[4] ? " · " + kac(s[4]) : ""}</span>`;
    $k("kvSira").textContent = `${sec + 1} / ${K.length}`;
    document.querySelectorAll("#kvDefter button.c").forEach((b) => b.classList.toggle("on", +b.dataset.i === sec));
  }
  const tuslar = (k) => k.split(" + ").map((x) => `<kbd>${kac(x)}</kbd>`).join("+");
  // Defter sayfaları: [büyük tuş, başlık, satırlar [tuşlar, ne yapar], dipnot]
  const CTRL = [["Ctrl + A", "Tümünü seç"], ["Ctrl + C", "Kopyala"], ["Ctrl + V", "Yapıştır"], ["Ctrl + X", "Kes"], ["Ctrl + Z", "Geri al"], ["Ctrl + Y", "Yinele"],
    ["Ctrl + S", "Kaydet"], ["Ctrl + P", "Yazdır"], ["Ctrl + F", "Bul"], ["Ctrl + H", "Bul ve değiştir (Word, Excel)"], ["Ctrl + N", "Yeni belge, yeni pencere"], ["Ctrl + O", "Aç"],
    ["Ctrl + W", "Sekmeyi ya da belgeyi kapat"], ["Ctrl + T", "Yeni sekme (tarayıcı)"], ["Ctrl + Shift + T", "Kapanan sekmeyi geri getir ✨"], ["Ctrl + L", "Adres çubuğuna git"],
    ["Ctrl + D", "Sık kullanılanlara ekle (tarayıcı)"], ["F5 · Ctrl + R", "Sayfayı yenile"], ["Ctrl + F5", "Önbelleği atlayıp yenile"], ["Ctrl + Shift + N", "Gizli pencere (Chrome, Edge)"],
    ["Ctrl + + / −", "Yakınlaştır / uzaklaştır"], ["Ctrl + ← / →", "Bir kelime atla"], ["Ctrl + ⌫", "Bir kelime sil"], ["Ctrl + Home / End", "Başa / sona git"],
    ["Ctrl + Shift + Esc", "Görev Yöneticisi"], ["Ctrl + Alt + Del", "Kilit ve güvenlik ekranı"], ["Ctrl + Esc", "Başlat menüsü"], ["Alt + Tab", "Pencereler arasında geç"], ["⊞ + Boşluk", "Klavye dilini değiştir"]];
  const ALT = [["Alt", "Şerit harflerini göster"], ["Alt + =", "Otomatik toplam (Σ) ✨"], ["Alt + Enter", "Hücrede alt satıra geç"], ["Alt + ↓", "Açılır listeyi ya da filtreyi aç"],
    ["Alt + F1", "Seçili veriden grafik"], ["Alt + Shift + F1", "Yeni çalışma sayfası"], ["Alt + F4", "Excel'i kapat"], ["Alt + F5", "Seçili veriyi yenile"], ["Ctrl + Alt + F5", "Tüm verileri yenile"],
    ["Alt + F8", "Makrolar"], ["Alt + F11", "VBA düzenleyicisi"], ["Alt + F12", "Power Query (Microsoft 365)"], ["Alt + Shift + F10", "Hata denetimi menüsü"],
    ["Alt + Page Up", "Bir ekran sola git"], ["Alt + Page Down", "Bir ekran sağa git"]];
  const DEFTER = {
    win: ["⊞", "Windows Tuşu Kısayolları", null, ""],
    ctrl: ["Ctrl", "Genel Bilgisayar Kısayolları", CTRL, "Dil klavyesi Ctrl + Boşluk ile değil, ⊞ + Boşluk ya da sol Alt + Shift ile değişir."],
    alt: ["Alt", "Excel'de Alt Kısayolları", ALT, "Alt'a basınca her sekmenin üstünde harfi çıkar. İngilizce Excel'de F Dosya, H Giriş, N Ekle, A Veri, W Görünüm; Türkçe Excel'de harfler farklı olabilir, ekranda yazanı takip et."],
  };
  let defter = "win";
  const ince = (x) => kac(x).replace(/ \+ /g, "\u2009+\u2009").replace(/ \/ /g, "\u2009/\u2009");
  function defterCiz() {
    const [tus, bas, satir, dip] = DEFTER[defter];
    let li = "";
    if (satir) li = satir.map(([c, a]) => `<li><span class="c">${ince(c)}</span><span class="a">${kac(a)}</span></li>`).join("");
    else {
      let kg = "";
      K.forEach((k, i) => {
        if (k[0] !== kg) { kg = k[0]; li += `<li><span class="grp">${kac(kg)}</span></li>`; }
        li += `<li><button type="button" class="c${i === sec ? " on" : ""}" data-i="${i}">${ince(k[2])}</button><span class="a">${kac(k[3])}</span></li>`;
      });
    }
    $k("kvDefter").innerHTML = `<h3 class="kvDb">${kac(bas)}</h3><div class="kvDg"><svg class="kvDs" aria-hidden="true"></svg><div class="kvDk${tus.length > 3 ? " uzun" : ""}">${kac(tus)}</div><ul class="kvDl">${li}</ul></div>`
      + (dip ? `<p class="kvDnot">✎ ${kac(dip)}</p>` : "") + `<div class="kvImza"><img src="img/logo.png" alt="Sadolayn"><span>Bilgi paylaştıkça büyür</span></div>`;
    document.querySelectorAll("#kvDefSek button").forEach((b) => b.classList.toggle("on", b.dataset.d === defter));
    requestAnimationFrame(cizgiler);
  }
  // Büyük tuştan her satıra el çizimi gibi eğri çizgi
  function cizgiler() {
    const g = $k("kvDefter").querySelector(".kvDg"); if (!g) return;
    const R = g.getBoundingClientRect(); if (!R.width) return;
    const k = g.querySelector(".kvDk").getBoundingClientRect(), C = [...g.querySelectorAll(".kvDl .c")];
    const x0 = k.right - R.left + 1, n = C.length; let d = "", nokta = "";
    C.forEach((c, i) => {
      const b = c.getBoundingClientRect(), x1 = b.left - R.left - 7, y1 = b.top - R.top + 15;
      const y0 = k.top - R.top + k.height * (0.15 + 0.7 * (n > 1 ? i / (n - 1) : 0.5)), c1 = x0 + (x1 - x0) * 0.75, c2 = x0 + (x1 - x0) * 0.2;
      d += `M${x0.toFixed(1)} ${y0.toFixed(1)} C${c1.toFixed(1)} ${y0.toFixed(1)} ${c2.toFixed(1)} ${y1.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)} `;
      nokta += `<circle cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="2.3"/>`;
    });
    const s = g.querySelector(".kvDs"); s.setAttribute("width", R.width); s.setAttribute("height", R.height);
    s.innerHTML = `<path d="${d}" fill="none" stroke="#2c3ea6" stroke-width=".9" stroke-linecap="round" opacity=".6"/><g fill="#2c3ea6">${nokta}</g>`;
  }
  $k("kvDefSek").onclick = (e) => { const b = e.target.closest("[data-d]"); if (!b) return; defter = b.dataset.d; defterCiz(); };
  if (window.ResizeObserver) new ResizeObserver(() => cizgiler()).observe($k("kvDefter"));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(cizgiler);
  defterCiz();
  const git = (i) => { sec = (i + K.length) % K.length; klavye(); };
  $k("kvOnce").onclick = () => git(sec - 1); $k("kvSonra").onclick = () => git(sec + 1);
  $k("kvDefter").onclick = (e) => { const b = e.target.closest("button.c[data-i]"); if (!b) return; git(+b.dataset.i); $k("kvNot").scrollIntoView({ behavior: "smooth", block: "center" }); };
  $k("kvKlavye").addEventListener("click", (e) => {
    const g = e.target.closest(".tus.var"); if (!g) return;
    const id = g.dataset.id, adaylar = K.map((k, i) => [k, i]).filter(([k]) => k[1].includes(id));
    if (!adaylar.length) return;
    const sonraki = adaylar.find(([, i]) => i > sec && K[sec][1].includes(id)) || adaylar[0];
    git(sonraki[1]);
  });
  git(4); // emoji paneliyle başla
})();
