const $ = (id) => document.getElementById(id);
const oku = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? d : v; } catch (e) { return d; } };
const yaz = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

// ---------- Çizim yardımcıları ----------
const STK = 'fill="none" stroke="#d6d6d6" stroke-width="1.3"';
const TX = (x, y, t, s = 21) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" font-weight="400" fill="#f0f0f0" font-family="Inter, Roboto, system-ui, sans-serif">${t}</text>`;
const SEKIL = {
  kare: `<svg viewBox="0 0 40 40"><rect x="4" y="4" width="32" height="32" ${STK}/></svg>`,
  daire: `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" ${STK}/></svg>`,
  ucgen: `<svg viewBox="0 0 40 40"><path d="M20 4 37 35H3z" ${STK}/></svg>`,
  karo: `<svg viewBox="0 0 40 40"><path d="M20 2 38 20 20 38 2 20z" ${STK}/></svg>`,
  yildiz: `<svg viewBox="0 0 40 40"><path d="${(() => { let d = ""; for (let i = 0; i < 10; i++) { const r = i % 2 ? 7.5 : 17, a = -Math.PI / 2 + (i * Math.PI) / 5; d += (i ? "L" : "M") + (20 + r * Math.cos(a)).toFixed(1) + " " + (21 + r * Math.sin(a)).toFixed(1); } return d + "z"; })()}" ${STK}/></svg>`,
};
// Gizli işlem sembolleri: şekillerle aynı ince çizgi
const OPS = (() => { const o = (d) => `<svg class="op" viewBox="0 0 24 24" fill="none" stroke="#e8e8e8" stroke-width="1.5">${d}</svg>`;
  return { "⊕": o('<circle cx="12" cy="12" r="10"/><path d="M12 6.5v11M6.5 12h11"/>'), "⊞": o('<rect x="2.5" y="2.5" width="19" height="19"/><path d="M12 6.5v11M6.5 12h11"/>'), "⊛": o('<circle cx="12" cy="12" r="10"/><path d="M12 6v12M6.8 9l10.4 6M6.8 15l10.4-6"/>'), "◇": o('<path d="M12 1.5 22.5 12 12 22.5 1.5 12z"/>'), "⋆": o('<path d="M12 3.5l2.5 5.6 6 .6-4.5 4 1.3 6-5.3-3.1-5.3 3.1 1.3-6-4.5-4 6-.6z"/>') }; })();
const tok = (t) => (SEKIL[t] ? SEKIL[t] : `<span>${t}</span>`);
const ucgen = ([a, b, c]) => `<svg viewBox="0 0 120 110">${TX(22, 24, a, 25)}${TX(98, 24, b, 25)}<path d="M40 33h40L60 66z" ${STK}/>${TX(60, 96, c, 25)}</svg>`;
const izgara = (n) => { const s = 150, c = s / n; let l = ""; for (let i = 1; i < n; i++) l += `<path d="M${i * c} 0V${s}M0 ${i * c}H${s}" ${STK}/>`; return `<svg viewBox="-2 -2 154 154" style="width:180px;height:180px"><rect x="0" y="0" width="${s}" height="${s}" ${STK}/>${l}</svg>`; };
const dikdortgen = ([r, c]) => { const W = 60 * c, H = 60 * r; let l = ""; for (let i = 1; i < c; i++) l += `<path d="M${i * 60} 0V${H}" ${STK}/>`; for (let i = 1; i < r; i++) l += `<path d="M0 ${i * 60}H${W}" ${STK}/>`; return `<svg viewBox="-2 -2 ${W + 4} ${H + 4}" style="width:${Math.min(220, 40 * c + 60)}px;height:auto"><rect x="0" y="0" width="${W}" height="${H}" ${STK}/>${l}</svg>`; };
const ucgenIzgara = (n) => {
  const A = [80, 6], B = [6, 134], C = [154, 134], at = (P, Q, k) => [P[0] + ((Q[0] - P[0]) * k) / n, P[1] + ((Q[1] - P[1]) * k) / n];
  let l = "";
  for (let k = 1; k < n; k++) [[A, B, A, C], [B, A, B, C], [C, A, C, B]].forEach(([P, Q, R, S]) => { const u = at(P, Q, k), v = at(R, S, k); l += `<path d="M${u[0].toFixed(1)} ${u[1].toFixed(1)}L${v[0].toFixed(1)} ${v[1].toFixed(1)}" ${STK}/>`; });
  return `<svg viewBox="0 0 160 140" style="width:220px;height:auto"><path d="M${A}L${B}L${C}z" ${STK}/>${l}</svg>`;
};
const piramit = (rows) => `<div class="pyr">${rows.map((r) => `<div>${r.map((x) => `<span>${x}</span>`).join("")}</div>`).join("")}</div><div class="lbl">Her kutu, altındaki iki kutunun toplamı</div>`;
const merkez = (x, y, v) => `<circle cx="${x}" cy="${y}" r="16" ${STK}/>${TX(x, y + 7, v, 20)}`;
// Karo: [üst, sağ, alt, sol, orta]
const karo = ([t, r, b, l, m]) => `<svg viewBox="0 0 140 140"><path d="M70 4 136 70 70 136 4 70z" ${STK}/>${TX(70, 40, t)}${TX(108, 77, r)}${TX(70, 120, b)}${TX(32, 77, l)}${merkez(70, 70, m)}</svg>`;
// Çember: dilimler saat yönünde (üstten), ortada sonuç
const cember = ([dil, m]) => {
  const n = dil.length, cx = 70, cy = 70, R = 64, r0 = 18; let s = `<circle cx="${cx}" cy="${cy}" r="${R}" ${STK}/>`;
  for (let k = 0; k < n; k++) { const a = ((-90 + (k + 0.5) * (360 / n)) * Math.PI) / 180; s += `<path d="M${(cx + r0 * Math.cos(a)).toFixed(1)} ${(cy + r0 * Math.sin(a)).toFixed(1)}L${(cx + R * Math.cos(a)).toFixed(1)} ${(cy + R * Math.sin(a)).toFixed(1)}" ${STK}/>`; }
  dil.forEach((v, k) => { const a = ((-90 + k * (360 / n)) * Math.PI) / 180; s += TX(cx + 42 * Math.cos(a), cy + 42 * Math.sin(a) + 7, v, n > 4 ? 19 : 21); });
  return `<svg viewBox="0 0 140 140">${s}${merkez(cx, cy, m)}</svg>`;
};
// Üçgen: [tepe, sol alt, sağ alt, orta]
const ucgenM = ([t, a, b, m]) => `<svg viewBox="0 0 140 130"><path d="M70 4 136 126H4z" ${STK}/>${TX(70, 46, t)}${TX(32, 116, a)}${TX(108, 116, b)}${merkez(70, 86, m)}</svg>`;
// Kare: [sol üst, sağ üst, sol alt, sağ alt, orta]
const kosegen = ([tl, tr, bl, br, m]) => `<svg viewBox="0 0 140 140"><rect x="6" y="6" width="128" height="128" ${STK}/>${TX(34, 42, tl)}${TX(106, 42, tr)}${TX(34, 118, bl)}${TX(106, 118, br)}${merkez(70, 70, m)}</svg>`;
// Halka: sayılar saat yönünde, en üstten başlar
const halka = (L) => { const n = L.length, c = 90, R = 66; let s = `<circle cx="${c}" cy="${c}" r="${R}" ${STK}/>`; L.forEach((v, k) => { const a = ((-90 + (k * 360) / n) * Math.PI) / 180, x = c + R * Math.cos(a), y = c + R * Math.sin(a); s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="19" fill="#232323" stroke="#d6d6d6" stroke-width="1.3"/>${TX(x, y + 7, v, String(v).length > 2 ? 16 : 19)}`; }); return `<svg viewBox="0 0 180 180">${s}${TX(c, c + 9, "↻", 26)}</svg>`; };

// ---------- Bilmeceler ----------
// t: tür · p: bilmece · c: cevap · i: ipucu · a: açıklama
const SEV = [
  { t: "seri", p: "3, 4, 8, 17, 33, 58, ?", c: 94, i: "Ardışık farklara bak: 1, 4, 9 …", a: "Farklar kare sayılar: 1, 4, 9, 16, 25, 36 → 58 + 36 = 94" },
  { t: "esle", p: ["23 → 30", "34 → 84", "45 → 180", "56 → ?"], c: 330, i: "Rakamları hem topla hem çarp.", a: "(Rakam toplamı) × (rakam çarpımı): 11 × 30 = 330" },
  { t: "sekil", p: [["kare", "+", "daire", "−", "ucgen", "=", "12"], ["daire", "×", "ucgen", "−", "kare", "=", "19"], ["ucgen", "×", "ucgen", "+", "kare", "=", "25"], ["kare", "×", "daire", "−", "ucgen", "×", "ucgen", "=", "?"]], c: 47, i: "İlk satırdan kareyi çek, diğerlerine koy.", a: "Kare = 9, daire = 7, üçgen = 4 → 63 − 16 = 47" },
  { t: "seri", p: "2, 3, 7, 22, 89, 446, ?", c: 2677, i: "Çarpan her adımda bir artıyor, sonra hep aynı şey ekleniyor.", a: "× 1 + 1, × 2 + 1, × 3 + 1 … → 446 × 6 + 1 = 2677" },
  { t: "soru", p: "1'den 1000'e kadar kaç sayının rakamları toplamı tam 10'dur?", c: 63, i: "Tek basamaklılar olmaz. İki basamaklıları, sonra üç basamaklıları ayrı say.", a: "İki basamaklı 9 (19, 28 … 91) + üç basamaklı 54 = 63" },
  { t: "ucgen", p: [[7, 3, 43], [9, 5, 61], [8, 6, 34], [10, 4, "?"]], c: 88, i: "Karelerin farkına bak, sonra bir şey ekle.", a: "a² − b² + b: 100 − 16 + 4 = 88" },
  { t: "soru", p: "1'den 2026'ya kadar bütün sayılar yan yana yazılıyor: 123456789101112… Toplam kaç rakam kullanılır?", c: 6997, i: "Tek, iki, üç ve dört basamaklıları ayrı ayrı hesapla.", a: "9 + 180 + 2700 + 1027 × 4 = 6997" },
  { t: "seri", p: "1, 2, 3, 7, 10, 71, 81, ?", c: 5752, i: "Her sayı önceki ikisinden çıkıyor: bir toplama, bir çarpma…", a: "Sırayla: önceki ikisinin toplamı, sonra çarpımının 1 fazlası → 81 × 71 + 1 = 5752" },
  { t: "soru", p: "Her rakamı bir öncekinden büyük olan (ör. 147, 389) kaç tane üç basamaklı sayı vardır?", c: 84, i: "1–9 arasından 3 farklı rakam seç; sıralamanın tek bir yolu var.", a: "9 rakamdan 3'ünü seçmek: 9 × 8 × 7 ÷ 6 = 84" },
  { t: "karo", p: [[6, 2, 4, 3, 20], [7, 5, 3, 2, 15], [9, 4, 5, 6, "?"]], c: 25, i: "Karşılıklı köşeleri çarp, sonra dikey farkı ekle.", a: "üst × alt − sağ × sol + (üst − alt): 45 − 24 + 4 = 25" },
  { t: "soru", p: "Toplamı 20 olan pozitif tam sayılar seçiyorsun (kaç tane istersen). Bunların çarpımı en fazla kaç olabilir?", c: 1458, i: "Büyük sayılar değil, küçük parçalar kazandırır. 3 en verimli parça.", a: "3 × 3 × 3 × 3 × 3 × 3 × 2 = 1458" },
  { t: "seri", p: "3, 8, 24, 48, 120, 168, ?", c: 288, i: "Her sayıya 1 ekle; ne görüyorsun?", a: "Asal sayıların karesinin 1 eksiği: 17 × 17 − 1 = 288" },
  { t: "soru", p: "<b style=\"font-weight:500;letter-spacing:2px\">SADOLAYN</b> kelimesinin 8 harfinin hepsi kullanılarak kaç farklı dizilim yazılabilir?", c: 20160, i: "8 harfin 8! dizilimi var ama iki A yer değiştirince aynı kelime çıkıyor.", a: "8! ÷ 2 = 40320 ÷ 2 = 20160" },
  { t: "soru", p: "7<sup>2026</sup> sayısının son iki basamağı nedir?", c: 49, i: "7⁴ = 2401; son iki basamağı 01.", a: "2026 = 4 × 506 + 2 → 7²⁰²⁶ sonu 7² ile aynı: 49" },
  { t: "piramit", p: [["40"], ["", ""], ["", "", ""], ["4", "?", "2", "9"]], c: 7, i: "Tepe = en alttakilerin 1, 3, 3, 1 katlarının toplamı.", a: "40 = 4 + 3 × ? + 6 + 9 → 3 × ? = 21 → ? = 7" },
  { t: "soru", p: "Rakamlarının çarpımının tam 2 katına eşit olan iki basamaklı sayı kaçtır?", c: 36, i: "10a + b = 2ab; b'nin çift olması gerek.", a: "36 = 2 × (3 × 6). Başka böyle bir sayı yok." },
  { t: "halka", p: [5, 10, 7, 14, 11, 22, "?"], c: 19, i: "İki işlem sırayla tekrar ediyor.", a: "× 2, − 3, × 2, − 3 … → 22 − 3 = 19" },
  { t: "soru", p: "Bir saat her saatte 3 dakika ileri gidiyor. Gece 12'de doğru ayarlandı. En az kaç saat sonra yine doğru saati gösterir? (12 saatlik kadran)", c: 240, i: "Tekrar doğru görünmesi için tam 12 saat (720 dk) ileri kaçmalı.", a: "720 ÷ 3 = 240 saat (10 gün)" },
  { t: "tablo", p: [[2, 3, 19], [4, 1, 21], [5, 6, "?"]], l: "Her satırda aynı kural", c: 91, i: "(a + b)²'den bir şey çıkıyor.", a: "a² + ab + b²: 25 + 30 + 36 = 91" },
  { t: "islem", p: "2026 × 2026 − 2025 × 2027 = ?", c: 1, i: "2025 × 2027'yi (2026 − 1) × (2026 + 1) diye yaz.", a: "(2026 − 1)(2026 + 1) = 2026² − 1 → sonuç 1" },
  { t: "soru", p: "Sadolayn'ın kumbarasındaki para 3'e bölününce 2, 5'e bölününce 3, 7'ye bölününce 4 kalıyor ve 11'e tam bölünüyor. 1000'den az. Kumbarada kaç lira var?", c: 473, i: "Önce 3, 5, 7 koşullarını sağlayan en küçük sayıyı bul; sonra 105'er ekle.", a: "53, 158, 263 … dizisinde 11'e bölünen: 473" },
  { t: "kosegen", p: [[5, 2, 1, 3, 55], [6, 3, 2, 4, 75], [7, 1, 4, 5, "?"]], c: 119, i: "Çaprazları topla, sonra karelerine bak.", a: "(sol üst + sağ alt)² − (sağ üst + sol alt)²: 144 − 25 = 119" },
  { t: "seri", p: "1, 3, 8, 33, 164, 985, ?", c: 6894, i: "Çarpan 2, 3, 4… ve bir artı bir eksi.", a: "× 2 + 1, × 3 − 1, × 4 + 1, × 5 − 1 … → 985 × 7 − 1 = 6894" },
  { t: "soru", p: "Kenar uzunlukları tam sayı ve çevresi 30 cm olan kaç farklı üçgen vardır? (Aynı kenarlar farklı sırada sayılmaz.)", c: 19, i: "a ≤ b ≤ c ve a + b > c; en uzun kenar 15'ten kısa olmalı.", a: "En uzun kenar 10, 11, 12, 13, 14 olabilir: 1 + 2 + 4 + 5 + 7 = 19" },
  { t: "esle", p: ["7 ⊞ 3 = 4010", "6 ⊞ 2 = 328", "9 ⊞ 4 = 6513", "8 ⊞ 5 = ?"], c: 3913, i: "Sonucu ikiye ayır: 40 | 10", a: "Karelerin farkı | toplam: 64 − 25 = 39, 8 + 5 = 13 → 3913" },
  { t: "soru", p: "Ali, Veli ve Efe'nin yaşları toplamı 72. Ali, Veli'den ne kadar büyükse Veli de Efe'den o kadar büyük. Ali'nin yaşı Efe'nin yaşının 2 katından 6 fazla. Efe kaç yaşında?", c: 14, i: "Yaşlar eşit aralıklı: Veli tam ortada, yani 72 ÷ 3.", a: "Veli 24 → Ali + Efe = 48, Ali = 2 × Efe + 6 → Efe = 14" },
  { t: "ucgenM", p: [[5, 2, 3, 19], [7, 4, 6, 25], [9, 8, 5, "?"]], c: 41, i: "Tepe kendiyle çarpılıyor.", a: "tepe² − sol × sağ: 81 − 40 = 41" },
  { t: "soru", p: "1'den 2026'ya kadar (2026 dahil) kaç sayı 3'e, 5'e ya da 7'ye bölünür?", c: 1100, i: "Ekle-çıkar: 3'e, 5'e, 7'ye bölünenleri topla; ikişer ortak olanları çıkar; üçünün ortağını geri ekle.", a: "675 + 405 + 289 − 135 − 96 − 57 + 19 = 1100" },
  { t: "cember", p: [[[2, 3, 4, 1], 18], [[3, 5, 2, 2], 25], [[4, 6, 3, 5], "?"]], c: 51, i: "Komşu dilimleri ikişer ikişer çarp; bir de karşılıklı olanlar var.", a: "üst×sağ + alt×sol + üst×alt: 24 + 15 + 12 = 51" },
  { t: "soru", p: "2'nin kuvvetleri yazılıyor: 2, 4, 8, 16, 32 … 20 basamaklı ilk sayı 2'nin kaçıncı kuvvetidir?", c: 64, i: "2¹⁰ = 1024 ≈ 10³. 20 basamaklı demek en az 10¹⁹.", a: "2⁶³ ≈ 9,2 × 10¹⁸ (19 basamak), 2⁶⁴ ≈ 1,8 × 10¹⁹ → 64" },
  { t: "soru", p: "Bir duvar saati 00:00'dan 23:59'a kadar her tam dakikada durup bakılıyor. Bunlardan kaçında akrep ile yelkovan arasında tam 90° vardır? (Yalnızca tam dakikalar)", c: 4, i: "Akrep her dakika yarım derece kayar. Açı = |30 × saat − 5,5 × dakika|. Bu tam 90 ya da 270 olabiliyor mu?", a: "Gün boyunca yalnızca 4 dakikada tam dik açı oluşur (03:00, 09:00, 15:00, 21:00 dahil)" },
  { t: "soru", p: "Son rakamı 6 olan bir sayının 6'sını en başa taşıyınca sayı tam 4 katına çıkıyor. Bu özellikteki en küçük sayı kaç?", c: 153846, i: "Sayıyı 4'le çarpıp son rakamı bir sonraki adıma taşıyarak sağdan sola kur: 6 × 4 = 24 → yeni son rakam 4 …", a: "153846 × 4 = 615384" },
  { t: "soru", p: "12 basamaklı bir merdiveni her adımda 1, 2 ya da 3 basamak çıkarak kaç farklı şekilde çıkabilirsin?", c: 927, i: "n. basamağa gelmenin yolu = (n−1) + (n−2) + (n−3) basamağa gelme yolları.", a: "1, 1, 2, 4, 7, 13, 24, 44, 81, 149, 274, 504, 927" },
  { t: "tablo", p: [[3, 2, 17], [4, 3, 145], [5, 2, 57], [6, 2, "?"]], l: "Her satırda aynı kural", c: 100, i: "Sayılar birbirinin üssü oluyor.", a: "aᵇ + bᵃ: 6² + 2⁶ = 36 + 64 = 100" },
  { t: "sekil", p: [["kare", "+", "daire", "+", "ucgen", "=", "19"], ["daire", "×", "yildiz", "+", "kare", "=", "18"], ["ucgen", "+", "kare", "−", "yildiz", "×", "yildiz", "=", "6"], ["kare", "×", "daire", "−", "ucgen", "=", "15"], ["kare", "×", "ucgen", "+", "daire", "×", "yildiz", "=", "?"]], c: 66, i: "İlk iki satırdaki kareyi eşitle; yıldıza 3 dersen ne olur?", a: "Kare 6, daire 4, üçgen 9, yıldız 3 → 54 + 12 = 66" },
  { t: "soru", p: "Üç basamaklı bir sayıdan, rakamları ters çevrilmiş hâlini çıkarınca 594 kalıyor. Rakamları toplamı 17, ortadaki rakamı 7. Sayı kaç?", c: 872, i: "abc − cba = 99 × (a − c). 594 ÷ 99 = ?", a: "a − c = 6, a + c = 10 → a = 8, c = 2 → 872" },
  { t: "soru", p: "Bir havuzu A musluğu 6 saatte, B musluğu 10 saatte dolduruyor. C gideri dolu havuzu 15 saatte boşaltıyor. Üçü birden açılınca boş havuz kaç saatte dolar?", c: 5, i: "Bir saatte havuzun ne kadarı doluyor? 1/6 + 1/10 − 1/15", a: "5/30 + 3/30 − 2/30 = 6/30 = 1/5 → 5 saat" },
  { t: "soru", p: "Dört basamaklı sayıların kaç tanesinde en az bir tane 7 rakamı vardır?", c: 3168, i: "Tersinden say: hiç 7 olmayanları bul, toplamdan çıkar.", a: "9000 − 8 × 9 × 9 × 9 = 9000 − 5832 = 3168" },
  { t: "seri", p: "1, 2, 4, 8, 16, 23, 28, ?", c: 38, i: "İkiye katlamıyor! 16'dan 23'e nasıl gidildi? 1 + 6 = 7", a: "Her sayıya kendi rakamları toplamı ekleniyor: 28 + 2 + 8 = 38" },
  { t: "soru", p: "1'den 9'a kadar bütün rakamları birer kez kullanarak <b>üç basamaklı + üç basamaklı = üç basamaklı</b> bir toplama yazıyorsun. Sonuç en fazla kaç olabilir?", c: 981, i: "Rakamlar toplamı 45; elde sayısı işin anahtarı. Sonucun rakamları toplamı 45'in yarısına yakın olmalı.", a: "Örnek: 235 + 746 = 981 → en büyük sonuç 981" },
  // ---------- 41–80: Gizli Kural ----------
  { t: "esle", p: ["3 ⊕ 4 = 19", "5 ⊕ 2 = 17", "6 ⊕ 6 = 48", "7 ⊕ 8 = ?"], c: 71, i: "Çarp, sonra bir şey ekle.", a: "a × b + a + b: 56 + 7 + 8 = 71" },
  { t: "seri", p: "1, 4, 9, 61, 52, 63, 94, 46, ?", c: 18, i: "Sayıları tersinden oku.", a: "Kare sayılar ters yazılmış: 1, 4, 9, 16, 25, 36, 49, 64, 81 → 18" },
  { t: "esle", p: ["1 → 1", "2 → 10", "3 → 11", "4 → 100", "5 → 101", "10 → ?"], c: 1010, i: "Bilgisayar yalnızca 0 ve 1 bilir.", a: "İkilik sayı sistemi: 10 = 8 + 2 → 1010" },
  { t: "esle", p: ["23 → 8", "32 → 9", "25 → 32", "43 → 64", "34 → ?"], c: 81, i: "Birinci rakam, ikincinin kuvvetine.", a: "İlk rakamın ikinci rakam kadar kuvveti: 3⁴ = 81" },
  { t: "seri", p: "2, 5, 10, 17, 28, 41, ?", c: 58, i: "2, 3, 5, 7, 11 … art arda toplanıyor.", a: "Asal sayıların birikimli toplamı: 41 + 17 = 58" },
  { t: "esle", p: ["1 → 3", "4 → 4", "6 → 4", "9 → 5", "10 → 2", "1000 → ?"], c: 3, i: "Sayıyı yazıyla yaz.", a: "Harf sayısı: BİR, DÖRT, ALTI, DOKUZ, ON → BİN = 3" },
  { t: "esle", p: ["7 ⋆ 8 = 65", "4 ⋆ 9 = 63", "6 ⋆ 7 = 24", "9 ⋆ 9 = ?"], c: 18, i: "Bildiğin bir işlemin sonucu, ama tersinden.", a: "Çarpımın tersi: 9 × 9 = 81 → 18" },
  { t: "seri", p: "77, 49, 36, 18, ?", c: 8, i: "Her sayı bir öncekinin rakamlarından çıkıyor.", a: "Rakamların çarpımı: 7 × 7 = 49, 4 × 9 = 36, 3 × 6 = 18, 1 × 8 = 8" },
  { t: "seri", p: "2, 3, 10, 15, 26, 35, ?", c: 50, i: "1, 4, 9, 16 … sırayla bir fazla, bir eksik.", a: "n² + 1, n² − 1 sırayla: 7² + 1 = 50" },
  { t: "esle", p: ["Saat 3 → 90", "Saat 4 → 120", "Saat 7 → 150", "Saat 11 → ?"], c: 30, i: "Tam saatte akrep ile yelkovanı düşün.", a: "Akrep ile yelkovan arasındaki dar açı: saat 11'de 30°" },
  { t: "esle", p: ["ADA → 21", "ECE → 45", "EFE → 57", "SADO → ?"], c: 184, i: "A = 1, B = 2, C = 3, Ç = 4 … Sonra harf sayısıyla bir şey yap.", a: "Harf değerleri toplamı × harf sayısı: (22 + 1 + 5 + 18) × 4 = 184" },
  { t: "halka", p: [7, 49, 97, 130, 10, "?"], c: 1, i: "Rakamlarının karelerini topla.", a: "7 → 49 → 16 + 81 = 97 → 81 + 49 = 130 → 1 + 9 + 0 = 10 → 1" },
  { t: "halka", p: [1, 2, 2, 4, 8, 32, "?"], c: 256, i: "Önceki iki sayı birlikte çalışıyor.", a: "Önceki ikisinin çarpımı: 8 × 32 = 256" },
  { t: "seri", p: "19, 110, 121, 242, 484, 968, ?", c: 1837, i: "Sayıyı bir de tersinden oku.", a: "Kendisi + tersi: 968 + 869 = 1837" },
  { t: "esle", p: ["6 → 24", "8 → 32", "9 → 27", "12 → ?"], c: 72, i: "Sayıyı bölen kaç sayı var?", a: "Sayı × bölen sayısı: 12'nin 6 böleni var → 72" },
  { t: "tablo", p: [[17, 5, 2], [23, 4, 3], [44, 6, 2], [50, 7, "?"]], l: "Her satırda aynı kural", c: 1, i: "Bölmeden arta kalan.", a: "İlk sayının ikinciye bölümünden kalan: 50 = 7 × 7 + 1" },
  { t: "tablo", p: [[12, 18, 6], [35, 21, 7], [16, 40, 8], [48, 36, "?"]], l: "Her satırda aynı kural", c: 12, i: "İkisini de bölen en büyük sayı.", a: "EBOB: 48 ile 36'yı bölen en büyük sayı 12" },
  { t: "esle", p: ["3 ⊛ 5 = 12", "2 ⊛ 6 = 20", "4 ⊛ 4 = 4", "7 ⊛ 10 = ?"], c: 34, i: "Aradaki sayıları da unutma.", a: "a'dan b'ye kadar bütün sayıların toplamı: 7 + 8 + 9 + 10 = 34" },
  { t: "esle", p: ["4 ◇ 3 = 19", "5 ◇ 1 = 26", "3 ◇ 7 = 16", "8 ◇ 6 = ?"], c: 70, i: "Biri kendisiyle çarpılıyor, diğeri sadece ekleniyor.", a: "a² + b: 64 + 6 = 70" },
  { t: "karo", p: [[3, 5, 9, 4, 40], [6, 2, 7, 1, 48], [4, 7, 8, 3, "?"]], c: 55, i: "Üst sağla, alt solla anlaşıyor.", a: "(üst + sağ) × (alt − sol): 11 × 5 = 55" },
  { t: "kosegen", p: [[3, 4, 5, 6, 14], [5, 2, 7, 1, 21], [6, 5, 9, 8, "?"]], c: 44, i: "Üsttekiler kendileriyle çarpılıyor, alttakiler sadece çıkıyor.", a: "üst sol² + üst sağ² − alt sol − alt sağ: 36 + 25 − 9 − 8 = 44" },
  { t: "ucgenM", p: [[4, 2, 3, 14], [5, 6, 1, 29], [7, 4, 5, "?"]], c: 43, i: "Alttakilerin toplamı ve çarpımı ikisi de işin içinde.", a: "(sol + sağ) × tepe − sol × sağ: 63 − 20 = 43" },
  { t: "ucgenM", p: [[2, 3, 1, 7], [3, 2, 4, 5], [2, 5, 6, "?"]], c: 26, i: "Tepe, sol köşenin kuvvetine çıkıyor.", a: "tepe^sol − sağ: 2⁵ − 6 = 26" },
  { t: "cember", p: [[[3, 2, 4, 1], 22], [[5, 6, 2, 4], 19], [[6, 7, 3, 5], "?"]], c: 33, i: "Dikeydekiler kendileriyle çarpılıyor.", a: "üst² + alt² − sağ − sol: 36 + 9 − 7 − 5 = 33" },
  { t: "cember6", p: [[[1, 2, 3, 4, 5, 6], 32], [[2, 1, 4, 3, 2, 1], 12], [[3, 2, 1, 5, 4, 6], "?"]], c: 29, i: "Karşılıklı dilimler eşleşiyor.", a: "Karşılıklı dilimlerin çarpımlarının toplamı: 15 + 8 + 6 = 29" },
  { t: "piramit", p: [["60"], ["", ""], ["", "", ""], ["", "", "", ""], ["3", "?", "2", "5", "1"]], c: 6, i: "Tepe, en alt sıranın 1, 4, 6, 4, 1 katlarının toplamı.", a: "60 = 3 + 4 × ? + 12 + 20 + 1 → 4 × ? = 24 → ? = 6" },
  { t: "soru", p: "Rakamları toplamının tam 7 katına eşit olan bütün iki basamaklı sayıların toplamı kaçtır?", c: 210, i: "10a + b = 7a + 7b → a = 2b.", a: "21, 42, 63, 84 → toplam 210" },
  { t: "soru", p: "Sadolayn bir sayı tuttu. Sayının yarısı ile üçte birinin toplamı, sayının kendisinden 7 eksik. Sayı kaç?", c: 42, i: "Yarım + üçte bir = altıda beş.", a: "Altıda biri 7 ediyor → 42" },
  { t: "soru", p: "1 lirayı 1 lira, 50 kuruş, 25 kuruş ve 10 kuruşluk madenî paralarla kaç farklı şekilde ödeyebilirsin? (Sıra önemli değil)", c: 7, i: "Önce 50'liklerin sayısına göre ayır, sonra 25'liklere.", a: "1 lira tek başına, 50'likli ve 50'liksiz durumları say → toplam 7" },
  { t: "soru", p: "Rakamları birbirinden farklı, hem 9'a hem 11'e tam bölünen en büyük beş basamaklı sayı kaçtır?", c: 98703, i: "99'un katı olmalı. 98765'ten aşağı doğru 99'un katlarına bak.", a: "98703 = 99 × 997" },
  { t: "soru", p: "20 basamaklı bir merdiveni her adımda yalnızca 2 ya da 3 basamak atlayarak kaç farklı şekilde çıkabilirsin?", c: 114, i: "n. basamağa gelmenin yolu = (n−2) + (n−3). basamağa gelme yolları.", a: "2. basamaktan itibaren yol sayıları: 1, 1, 1, 2, 2, 3, 4, 5, 7, 9, 12, 16, 21, 28, 37, 49, 65, 86, 114" },
  { t: "soru", p: "2025 sayısı, ardışık en az iki pozitif tam sayının toplamı olarak kaç farklı şekilde yazılabilir? (ör. 1012 + 1013)", c: 14, i: "2025'in tek bölenlerinin sayısıyla ilgili.", a: "2025 = 3⁴ × 5² → 15 tek bölen; 1 tanesi tek sayılık 'toplam' → 14" },
  { t: "tablo", p: [[6, 4, 5, 19], [7, 3, 9, 12], [8, 8, 7, 57], [9, 6, 4, "?"]], l: "Her satırda aynı kural", c: 50, i: "İlk iki sayı birlikte, üçüncüsü tek başına.", a: "a × b − c: 54 − 4 = 50" },
  { t: "seri", p: "1, 2, 6, 6, 3, 9, 9, ?", c: 9, i: "1, 2, 6, 24, 120 … ama rakamlarıyla.", a: "n!'in rakamları toplamı: 8! = 40320 → 9" },
  { t: "sekil", p: [["ucgen", "+", "kare", "=", "7"], ["kare", "×", "ucgen", "=", "12"], ["kare", "−", "ucgen", "=", "1"], ["karo", "×", "kare", "+", "ucgen", "=", "?"]], c: 19, i: "Karo hiç verilmedi… ama değeri şeklin kendisinde gizli: köşelerini say.", a: "Her şekil köşe sayısı kadar: üçgen 3, kare 4, karo 4 → 4 × 4 + 3 = 19" },
  { t: "soru", p: "1 ile 9999 arasında rakamlarının çarpımı tam 12 olan kaç sayı vardır?", c: 55, i: "12 = 2 × 6 = 3 × 4 = 2 × 2 × 3 … ve araya 1'ler girebilir!", a: "Rakam gruplarını (1'lerle birlikte) diz: toplam 55" },
  { t: "soru", p: "Rakamları toplamı tam 2026 olan en küçük pozitif tam sayı kaç basamaklıdır?", c: 226, i: "En küçük sayı için olabildiğince az basamak: her basamağa 9 koy.", a: "2026 = 9 × 225 + 1 → 1 tane 1, ardından 225 tane 9 → 226 basamak" },
  { t: "soru", p: "1'den 2026'ya kadar kaç sayı ne tam kare ne de tam küptür?", c: 1972, i: "Tam kareler 1² … 45², tam küpler 1³ … 12³. Hem kare hem küp olanları (1, 64, 729) iki kez sayma.", a: "2026 − (45 + 12 − 3) = 1972" },
  { t: "soru", p: "Üç zar atılıyor. Zarların üstündeki sayıların toplamının tam 10 olduğu kaç farklı sonuç vardır? (Zarlar kırmızı, mavi, sarı; sıra önemli)", c: 27, i: "Kırmızıya 1'den 6'ya kadar her değeri ver, kalanını ikiye böl.", a: "Toplam 216 sonuçtan 27 tanesi 10 eder" },
  { t: "soru", p: "Bir sayı 2'ye bölününce 1, 3'e bölününce 2, 4'e bölününce 3 … 10'a bölününce 9 kalıyor. Bu özellikteki en küçük sayı kaç?", c: 2519, i: "Sayıya 1 eklersen ne olur?", a: "Sayı + 1, 2'den 10'a hepsine bölünür → EKOK(1…10) − 1 = 2519 · Tebrikler, Gizli Kural paketini bitirdin 👑" },
];
// İşlem Bulmacası: önceden üretilmiş, her biri tek çözümlü (n: 3×3 rakam, ro/co: satır/sütun işlemleri, g: boş kutular)
const ISL = [
  {"n": [7, 3, 5, 1, 5, 4, 7, 5, 6], "ro": [["×", "−"], ["+", "×"], ["+", "×"]], "co": [["×", "+"], ["×", "×"], ["×", "×"]], "g": [2, 3, 4, 8]},
  {"n": [2, 9, 8, 4, 5, 1, 4, 3, 6], "ro": [["+", "×"], ["×", "+"], ["×", "+"]], "co": [["×", "×"], ["×", "+"], ["+", "+"]], "g": [0, 2, 3, 8]},
  {"n": [6, 1, 5, 4, 2, 8, 5, 2, 5], "ro": [["+", "−"], ["×", "+"], ["+", "−"]], "co": [["×", "−"], ["+", "×"], ["×", "×"]], "g": [0, 1, 2, 6]},
  {"n": [4, 5, 2, 3, 2, 7, 6, 1, 1], "ro": [["×", "×"], ["+", "×"], ["×", "+"]], "co": [["×", "×"], ["+", "×"], ["×", "+"]], "g": [0, 2, 3, 5]},
  {"n": [7, 9, 8, 8, 3, 4, 1, 3, 7], "ro": [["×", "−"], ["+", "−"], ["×", "×"]], "co": [["×", "×"], ["+", "−"], ["×", "×"]], "g": [1, 6, 7, 8]},
  {"n": [1, 1, 4, 7, 5, 5, 1, 5, 8], "ro": [["×", "×"], ["+", "+"], ["×", "+"]], "co": [["×", "×"], ["×", "−"], ["+", "+"]], "g": [0, 2, 3, 5, 8]},
  {"n": [9, 9, 5, 3, 4, 1, 3, 3, 4], "ro": [["×", "×"], ["+", "+"], ["×", "−"]], "co": [["+", "+"], ["+", "×"], ["+", "×"]], "g": [3, 4, 5, 6, 8]},
  {"n": [9, 9, 8, 2, 9, 2, 4, 5, 6], "ro": [["×", "×"], ["×", "×"], ["×", "−"]], "co": [["−", "×"], ["+", "−"], ["×", "+"]], "g": [0, 1, 5, 6, 7]},
  {"n": [6, 7, 9, 1, 8, 4, 8, 6, 5], "ro": [["+", "×"], ["+", "−"], ["×", "×"]], "co": [["×", "×"], ["×", "×"], ["+", "−"]], "g": [0, 2, 3, 4, 6]},
  {"n": [6, 4, 8, 5, 6, 7, 6, 5, 2], "ro": [["×", "×"], ["×", "−"], ["×", "×"]], "co": [["+", "×"], ["×", "+"], ["+", "−"]], "g": [1, 3, 4, 5, 8]},
  {"n": [8, 8, 8, 9, 1, 8, 5, 1, 5], "ro": [["×", "+"], ["+", "×"], ["−", "×"]], "co": [["+", "×"], ["−", "÷"], ["×", "×"]], "g": [1, 2, 6, 7, 8]},
  {"n": [8, 8, 4, 1, 1, 1, 6, 6, 6], "ro": [["×", "÷"], ["+", "−"], ["+", "×"]], "co": [["+", "×"], ["−", "×"], ["+", "×"]], "g": [2, 3, 4, 7, 8]},
  {"n": [5, 4, 1, 1, 7, 2, 9, 9, 4], "ro": [["+", "÷"], ["×", "×"], ["÷", "+"]], "co": [["+", "×"], ["×", "−"], ["×", "×"]], "g": [0, 4, 6, 7, 8]},
  {"n": [7, 6, 9, 4, 1, 3, 7, 6, 3], "ro": [["×", "×"], ["+", "+"], ["−", "÷"]], "co": [["×", "×"], ["+", "−"], ["×", "×"]], "g": [0, 1, 3, 5, 6]},
  {"n": [4, 3, 1, 4, 2, 7, 4, 3, 8], "ro": [["−", "÷"], ["×", "+"], ["×", "−"]], "co": [["×", "×"], ["×", "×"], ["×", "+"]], "g": [0, 2, 3, 4, 7]},
  {"n": [6, 5, 9, 3, 7, 3, 2, 1, 2], "ro": [["+", "×"], ["×", "×"], ["÷", "−"]], "co": [["÷", "+"], ["×", "×"], ["×", "+"]], "g": [0, 1, 2, 3, 4, 5]},
  {"n": [9, 7, 3, 3, 8, 6, 3, 4, 9], "ro": [["+", "+"], ["×", "÷"], ["×", "×"]], "co": [["+", "÷"], ["×", "÷"], ["×", "+"]], "g": [1, 2, 4, 5, 6, 8]},
  {"n": [4, 3, 8, 6, 8, 4, 8, 5, 2], "ro": [["×", "−"], ["×", "+"], ["×", "÷"]], "co": [["+", "×"], ["+", "−"], ["÷", "+"]], "g": [1, 2, 3, 5, 6, 8]},
  {"n": [5, 5, 5, 2, 9, 3, 1, 3, 1], "ro": [["+", "×"], ["×", "+"], ["×", "×"]], "co": [["×", "÷"], ["×", "×"], ["+", "+"]], "g": [2, 3, 4, 5, 6, 8]},
  {"n": [2, 7, 1, 9, 3, 7, 6, 7, 3], "ro": [["×", "÷"], ["×", "−"], ["×", "×"]], "co": [["+", "−"], ["+", "−"], ["+", "×"]], "g": [1, 2, 3, 5, 6, 8]},
  {"n": [3, 2, 9, 1, 3, 4, 3, 6, 4], "ro": [["×", "×"], ["+", "+"], ["×", "−"]], "co": [["×", "÷"], ["×", "÷"], ["×", "+"]], "g": [0, 1, 2, 4, 5, 6]},
  {"n": [6, 6, 3, 2, 8, 1, 6, 5, 1], "ro": [["÷", "+"], ["×", "÷"], ["×", "÷"]], "co": [["+", "−"], ["×", "×"], ["×", "+"]], "g": [3, 4, 5, 6, 7, 8]},
  {"n": [6, 7, 6, 8, 6, 8, 8, 6, 7], "ro": [["×", "+"], ["×", "÷"], ["×", "×"]], "co": [["×", "+"], ["×", "+"], ["×", "−"]], "g": [0, 1, 2, 3, 5, 7]},
  {"n": [7, 2, 4, 5, 7, 6, 1, 6, 6], "ro": [["×", "×"], ["+", "+"], ["+", "×"]], "co": [["+", "÷"], ["×", "×"], ["×", "+"]], "g": [1, 2, 3, 5, 6, 8]},
  {"n": [3, 8, 4, 1, 9, 1, 3, 3, 1], "ro": [["×", "÷"], ["×", "÷"], ["+", "×"]], "co": [["×", "÷"], ["×", "÷"], ["×", "−"]], "g": [0, 2, 4, 5, 6, 8]},
  {"n": [8, 5, 2, 5, 5, 4, 3, 8, 4], "ro": [["×", "÷"], ["+", "+"], ["×", "−"]], "co": [["×", "−"], ["×", "×"], ["×", "×"]], "g": [0, 1, 3, 5, 6, 7, 8]},
  {"n": [6, 3, 4, 6, 8, 4, 5, 6, 3], "ro": [["×", "+"], ["+", "÷"], ["×", "×"]], "co": [["+", "×"], ["×", "−"], ["×", "+"]], "g": [0, 1, 3, 4, 6, 7, 8]},
  {"n": [5, 6, 6, 7, 3, 1, 1, 8, 1], "ro": [["×", "+"], ["×", "−"], ["×", "×"]], "co": [["+", "÷"], ["×", "×"], ["×", "+"]], "g": [0, 1, 3, 4, 5, 6, 8]},
  {"n": [4, 6, 6, 4, 6, 6, 3, 9, 5], "ro": [["+", "÷"], ["×", "×"], ["×", "×"]], "co": [["+", "×"], ["×", "+"], ["+", "+"]], "g": [0, 1, 2, 3, 5, 6, 8]},
  {"n": [2, 8, 5, 5, 3, 4, 7, 2, 5], "ro": [["×", "+"], ["+", "+"], ["+", "×"]], "co": [["×", "×"], ["×", "÷"], ["×", "−"]], "g": [0, 1, 2, 4, 5, 6, 7]}
];


// ---------- Durum ----------
// Bilinmeyen bilmecede bir sonrakine geçilmez. Bilmece ve İşlem ilerlemesi ayrı tutulur.
const ST = Object.assign({ mod: "b", i: 0, acik: 0, coz: {}, ip: {}, isq: {}, isl: null }, oku("bilmeceSt2", {}));
if (!ST.isl) ST.isl = { i: 0, acik: 0, coz: {}, ip: {}, isq: {}, ac: {} };
if (!ST.isl.ac) ST.isl.ac = {};
if (ST.v !== 2) { for (let k = 0; k < 40; k++) { delete ST.coz[k]; delete ST.ip[k]; delete ST.isq[k]; } ST.v = 2; } // 23.10.2026: 1–40 yeni, zor bilmeceler
if (ST.v !== 3) { for (let k = 40; k < 80; k++) { delete ST.coz[k]; delete ST.ip[k]; delete ST.isq[k]; } ST.v = 3; } // 41–80 Gizli Kural da yenilendi
if (ST.isl.v !== 2) ST.isl = { i: 0, acik: 0, coz: {}, ip: {}, isq: {}, ac: {}, v: 2 }; // 23.10.2026: yeni, daha zor 30 bulmaca
const P = () => (ST.mod === "i" ? ST.isl : ST);
const TOP = () => (ST.mod === "i" ? ISL.length : SEV.length);
// Eski 40 seviyelik sürümü bitirenler için 41. seviye açılır
[ST, ST.isl].forEach((p, k) => { const n = k ? ISL.length : SEV.length; if (p.coz[p.acik] && p.acik < n - 1) p.acik++; if (p.acik >= n) p.acik = n - 1; if (p.i > p.acik) p.i = p.acik; });
const kaydet = () => yaz("bilmeceSt2", ST);
let val = "", sec = null, dol = {}, kontrol = null;

// İşlem sırası: önce çarpma ve bölme, sonra toplama ve çıkarma.
// Bulmacalarda yoruma açık diziliş yok (÷ ardından ×, − ardından + gibi); herkes aynı sonucu bulur.
const hes = (a, o1, b, o2, c) => { const f = (x, o, y) => (o === "+" ? x + y : o === "−" ? x - y : o === "×" ? x * y : x / y), u = (o) => o === "×" || o === "÷"; return u(o2) && !u(o1) ? f(a, o1, f(b, o2, c)) : f(f(a, o1, b), o2, c); };
const denk = (N, L) => [0, 1, 2].map((i) => hes(N[i * 3], L.ro[i][0], N[i * 3 + 1], L.ro[i][1], N[i * 3 + 2])).concat([0, 1, 2].map((j) => hes(N[j], L.co[j][0], N[3 + j], L.co[j][1], N[6 + j])));

function ciz() {
  document.querySelectorAll("#mod button").forEach((b) => b.classList.toggle("on", b.dataset.m === ST.mod));
  $("ans").classList.toggle("isl", ST.mod === "i");
  $("done").classList.remove("show");
  $("hint").classList.toggle("acik", !!P().ip[P().i]);
  $("not").classList.remove("show"); hakCiz();
  kilitIsaret();
  const p = P();
  $("sv").innerHTML = `<span>${ST.mod === "i" ? "İşlem" : p.i >= 40 ? "Gizli Kural" : "Bilmece"}</span><span class="bar"><i style="--pr:${((p.i + 1) / TOP()) * 100}%"></i></span><span><b>${p.i + 1}</b> / ${TOP()}</span>`;
  if (ST.mod === "i") { dol = {}; kontrol = null; sec = null; return islemCiz(); }
  const L = SEV[p.i], W = Math.min(innerWidth, 480) - 60;
  let h = "";
  if (L.t === "seri" || L.t === "islem") h = `<div style="font-size:${Math.min(44, Math.floor(W / (L.p.length * 0.52)))}px;white-space:nowrap">${L.p}</div>`;
  else if (L.t === "esle") { const m = Math.max(...L.p.map((x) => x.length)); h = `<div class="lines" style="font-size:${Math.min(38, Math.floor(W / (m * 0.55)))}px">${L.p.map((x) => `<div>${x.replace(/[⋆◇⊕⊞⊛]/g, (c) => OPS[c])}</div>`).join("")}</div>`; }
  else if (L.t === "sekil") h = L.p.map((r) => `<div class="eq${r.length > 5 ? " uzun" : ""}">${r.map(tok).join("")}</div>`).join("");
  else if (L.t === "ucgen") h = `<div class="tri">${L.p.map(ucgen).join("")}</div>`;
  else if (L.t === "kare") h = `${izgara(L.p)}<div class="lbl">Şekilde kaç kare var?</div>`;
  else if (L.t === "dikdortgen") h = `${dikdortgen(L.p)}<div class="lbl">Şekilde kaç dikdörtgen var?<br><small>(kareler de dikdörtgendir)</small></div>`;
  else if (L.t === "ucgenSay") h = `${ucgenIzgara(L.p)}<div class="lbl">Şekilde kaç üçgen var?</div>`;
  else if (L.t === "piramit") h = piramit(L.p);
  else if (L.t === "tablo") h = `<table>${L.p.map((r) => `<tr>${r.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</table><div class="lbl">${L.l || "Her satır, sütun ve köşegenin toplamı aynı"}</div>`;
  else if (L.t === "karo" || L.t === "cember" || L.t === "cember6" || L.t === "ucgenM" || L.t === "kosegen") { const f = { karo, cember, cember6: cember, ucgenM, kosegen }[L.t]; h = `<div class="figs">${L.p.map(f).join("")}</div><div class="lbl">Ortadaki sayıyı veren kuralı bul</div>`; }
  else if (L.t === "halka") h = `<div class="figs tek">${halka(L.p)}</div><div class="lbl">Saat yönünde bir kural var</div>`;
  else if (L.t === "soru") h = `<div class="q">${L.p}</div>`;
  $("pz").innerHTML = h;
  val = ""; goster();
}
function islemCiz() {
  const p = P(), L = ISL[p.i], d = denk(L.n, L), ac = p.ac[p.i] || [], gz = L.g.filter((k) => !ac.includes(k));
  if (sec == null || !gz.includes(sec)) sec = gz.find((k) => !dol[k]) ?? gz[0];
  let h = '<div class="xg">';
  for (let R = 0; R < 7; R++) for (let C = 0; C < 7; C++) {
    let c = "<span></span>";
    if (R % 2 === 0 && R < 6) {
      const i = R / 2;
      if (C % 2 === 0 && C < 6) { const k = i * 3 + C / 2; c = gz.includes(k) ? `<button type="button" class="x${sec === k ? " sel" : ""}" data-x="${k}">${dol[k] || ""}</button>` : `<span class="n${ac.includes(k) ? " ac" : ""}">${L.n[k]}</span>`; }
      else if (C === 1 || C === 3) c = `<span class="o">${L.ro[i][(C - 1) / 2]}</span>`;
      else if (C === 5) c = `<span class="o">=</span>`;
      else c = `<span class="r${kontrol ? (kontrol[i] ? " ok" : " bad") : ""}">${d[i]}</span>`;
    } else if (R === 1 || R === 3) { if (C % 2 === 0 && C < 6) c = `<span class="o">${L.co[C / 2][(R - 1) / 2]}</span>`; }
    else if (R === 5) { if (C % 2 === 0 && C < 6) c = `<span class="o">=</span>`; }
    else if (C % 2 === 0 && C < 6) c = `<span class="r${kontrol ? (kontrol[3 + C / 2] ? " ok" : " bad") : ""}">${d[3 + C / 2]}</span>`;
    h += c;
  }
  $("pz").innerHTML = h + `</div><div class="lbl">Boş kutulara 1–9 arası rakam yaz<br><small>Her satır ve sütun sonucu tutmalı · önce çarpma ve bölme, sonra toplama ve çıkarma</small></div>`;
  $("pz").querySelectorAll("[data-x]").forEach((b) => (b.onclick = () => { sec = +b.dataset.x; islemCiz(); }));
  $("val").textContent = sec != null && dol[sec] ? dol[sec] : ""; $("ans").classList.remove("bad");
}
function goster() { $("val").textContent = val; $("ans").classList.remove("bad"); }
const acikMi = () => $("done").classList.contains("show") || $("ov").classList.contains("show");
function bas(k) {
  if (acikMi()) return;
  if (ST.mod === "i") {
    if (sec == null || k === "0") return;
    dol[sec] = +k; kontrol = null;
    const p = P(), L = ISL[p.i], ac = p.ac[p.i] || [], gz = L.g.filter((x) => !ac.includes(x)), sira = gz.indexOf(sec);
    const sonra = gz.slice(sira + 1).concat(gz.slice(0, sira)).find((x) => !dol[x]);
    if (sonra != null) sec = sonra;
    return islemCiz();
  }
  if (val.length < 7) { val = (val + k).replace(/^0+(?=\d)/, ""); goster(); }
}
function sil() { if (ST.mod === "i") { if (sec != null) { delete dol[sec]; kontrol = null; islemCiz(); } return; } val = val.slice(0, -1); goster(); }
function salla() { $("ans").classList.add("bad"); const s = $("stage"); s.classList.remove("shake"); void s.offsetWidth; s.classList.add("shake"); try { navigator.vibrate && navigator.vibrate(40); } catch (e) {} }
function cozuldu(aciklama) {
  const p = P();
  p.coz[p.i] = p.ip[p.i] ? "ip" : "ok";
  hakOf(p); delete p.hak[p.i]; delete p.mola[p.i]; $("not").classList.remove("show"); hakCiz();
  p.acik = Math.max(p.acik, Math.min(p.i + 1, TOP() - 1)); kaydet();
  window.Rapor && Rapor.oyun(ST.mod === "i" ? "islem-bulmacasi" : "bilmece", true, `${ST.mod === "i" ? "İşlem" : "Seviye"} ${p.i + 1}`);
  $("exp").textContent = aciklama;
  $("next").textContent = p.i >= TOP() - 1 ? "Bitir" : "Sonraki ›";
  $("done").classList.add("show");
}
function tamam() {
  if ($("done").classList.contains("show")) return sonraki();
  if (acikMi()) return;
  if (molada()) return molaEkran(false);
  const p = P();
  if (ST.mod === "i") {
    const L = ISL[p.i], ac = p.ac[p.i] || [], gz = L.g.filter((k) => !ac.includes(k));
    if (gz.some((k) => !dol[k])) { salla(); return; }
    const M = L.n.map((v, k) => (gz.includes(k) ? dol[k] : v)), d = denk(L.n, L), m = denk(M, L);
    kontrol = m.map((v, k) => v === d[k]);
    if (kontrol.every(Boolean)) return cozuldu("Bütün satırlar ve sütunlar tuttu.");
    islemCiz(); yanlis(); return;
  }
  if (!val) return;
  const L = SEV[p.i];
  if (Number(val) === L.c) cozuldu(L.a);
  else { yanlis(); setTimeout(() => { val = ""; goster(); }, 600); }
}
// ---------- Cevap hakkı: her bilmecede 4 hak, bitince 10 dakika mola (tahminle denemeye karşı) ----------
const HAK = 4, MOLA = 10 * 6e4;
const SOZ2 = ["Tahminle değil, mantıkla 🧠", "Rakamları sırayla denemek yerine kurala bir daha bak 😉", "Acele yok, bilmece kaçmıyor 🙂 Bir daha düşün"];
const SOZ3 = ["Son hakkın! Kuralı bulmadan basma, biz bekleriz ☕", "Son 1 hak · Şans oyunu değil bu, kalemi kâğıdı al 📝", "Son hakkın kaldı · Emin olunca bas 🎯"];
const hakOf = (p) => ((p.hak ||= {}), (p.mola ||= {}), p);
const molada = () => { const p = hakOf(P()); if (p.mola[p.i] && p.mola[p.i] <= Date.now()) { delete p.mola[p.i]; delete p.hak[p.i]; kaydet(); } return !!p.mola[p.i]; };
let notT = null;
function notGoster(t) { const n = $("not"); n.innerHTML = t; n.classList.add("show"); clearTimeout(notT); notT = setTimeout(() => n.classList.remove("show"), 3200); }
function hakCiz() {
  const p = hakOf(P()), el = $("hak"); if (!el) return;
  if (p.coz[p.i]) { el.innerHTML = ""; return; }
  if (molada()) { el.textContent = "⏳ " + sure(p.mola[p.i] - Date.now()).replace(" dk ", ":").replace(" sn", ""); return; }
  const kalan = HAK - (p.hak[p.i] || 0);
  el.innerHTML = Array.from({ length: HAK }, (_, k) => `<i class="${k < kalan ? "" : "yok"}"></i>`).join("");
}
function yanlis() {
  const p = hakOf(P()), n = (p.hak[p.i] || 0) + 1, kalan = HAK - n;
  salla();
  if (kalan <= 0) { p.mola[p.i] = Date.now() + MOLA; p.hak[p.i] = 0; kaydet(); hakCiz(); setTimeout(() => molaEkran(true), 500); return; }
  p.hak[p.i] = n; kaydet(); hakCiz();
  const sec = (a) => a[Math.floor(Math.random() * a.length)];
  notGoster(n === 1 ? `Olmadı · <b>${kalan} hakkın</b> kaldı` : n === 2 ? `${sec(SOZ2)} · <b>${kalan} hakkın</b> kaldı` : sec(SOZ3));
}
let molaT = null;
function molaEkran(yeni) {
  const p = hakOf(P());
  pencere(`<h3>⏳ Kısa bir mola</h3><p>${yeni ? "4 hakkın da bitti." : "Bu bilmecede mola süresindesin."} Bilmece kaçmıyor; <b id="mkalan" style="color:var(--gold);white-space:nowrap"></b> sonra yeniden 4 hakkın olacak.</p>
    <p style="font-size:14.5px;color:var(--dim)">Bu arada üzerinde düşünebilir ya da 💡 ipucu alabilirsin. Tahminle değil, kuralı bularak çözünce çok daha keyifli 🙂</p><button class="btn" id="kp" type="button">Tamam</button>`);
  const tik = () => { const k = $("mkalan"); if (!k || !$("ov").classList.contains("show")) return clearInterval(molaT); if (!molada()) { clearInterval(molaT); kapat(); hakCiz(); return; } k.textContent = sure(p.mola[p.i] - Date.now()); };
  clearInterval(molaT); tik(); molaT = setInterval(tik, 1000);
  $("kp").onclick = kapat;
}
setInterval(() => { if (molada() || $("hak").textContent.startsWith("⏳")) hakCiz(); }, 1000);
function sonraki() {
  const p = P();
  if (!p.coz[p.i]) return; // bilinmeden geçilmez
  if (p.i >= TOP() - 1) return bitti();
  p.i++; kaydet(); ciz();
}
function pencere(h) { $("box").innerHTML = h; $("ov").classList.add("show"); }
const kapat = () => $("ov").classList.remove("show");
$("ov").onclick = (e) => { if (e.target === $("ov")) kapat(); };

// ---------- İpucu: 5 İş Bankası sorusunu art arda bil ----------
// Bir yanlışta seri sıfırlanır ve ipucu 1 saat kilitlenir (iki modda ortak).
// Cevaplanmamış soru kaydedilir: Vazgeç'e basıp ya da sayfayı yenileyip soru değiştirilemez.
const GEREK = 5, BEKLE = 36e5;
let deste = [], sayac = null;
function isqSec() {
  const pool = typeof ISQ !== "undefined" ? ISQ : [];
  const bekleyen = ST.ipSoru && pool.find((q) => q[0] === ST.ipSoru);
  if (bekleyen) return bekleyen;
  if (!deste.length) deste = pool.map((_, i) => i).sort(() => Math.random() - 0.5);
  const q = pool[deste.pop()]; ST.ipSoru = q[0]; kaydet(); return q;
}
const kilitli = () => (ST.ipKilit || 0) > Date.now();
function kilitIsaret() { if (ST.ipKilit && !kilitli()) { delete ST.ipKilit; kaydet(); } $("hint").classList.toggle("kilit", kilitli() && !P().ip[P().i]); }
const sure = (ms) => { const t = Math.max(0, Math.ceil(ms / 1000)), d = Math.floor(t / 60), sn = t % 60; return d ? `${d} dk ${String(sn).padStart(2, "0")} sn` : `${sn} sn`; };
function kilitEkran(yeni) {
  pencere(`<h3>⏳ Biraz mola</h3><p>${yeni ? "Seri bozuldu." : "Bir soruyu kaçırmıştın."} İpucu için <b id="kalan" style="color:var(--gold);white-space:nowrap"></b> sonra yeniden dene.</p>
    <p style="font-size:14.5px;color:var(--dim)">Tekrar denediğinde ${GEREK} soruyu art arda bilmen gerekiyor. Bu arada bilmeceyi kendin çözmeye devam edebilirsin 🙂</p><button class="btn" id="kp" type="button">Tamam</button>`);
  const tik = () => { if (!$("kalan") || !$("ov").classList.contains("show")) return clearInterval(sayac); if (!kilitli()) { clearInterval(sayac); kilitIsaret(); kapat(); return; } $("kalan").textContent = sure(ST.ipKilit - Date.now()); };
  clearInterval(sayac); tik(); sayac = setInterval(tik, 1000);
  $("kp").onclick = kapat;
}
function ipucu() {
  if (acikMi()) return;
  const p = P();
  if (ST.mod === "i" && p.ip[p.i]) return pencere(`<h3>💡 İpucu</h3><p>Bu bulmacanın ipucunu kullandın; altın renkli rakam ipucuyla açıldı.</p><button class="btn" id="kp" type="button">Tamam</button>`), ($("kp").onclick = kapat);
  if (p.ip[p.i] || typeof ISQ === "undefined" || !ISQ.length) return ipucuGoster();
  if (kilitli()) return kilitEkran(false);
  isqSor();
}
function ipucuGoster() {
  const p = P(); p.ip[p.i] = true; $("hint").classList.add("acik"); kilitIsaret();
  if (ST.mod === "i") {
    const L = ISL[p.i], ac = p.ac[p.i] || [], gz = L.g.filter((k) => !ac.includes(k)), k = gz.find((x) => dol[x] !== L.n[x]) ?? gz[0];
    p.ac[p.i] = ac.concat([k]); delete dol[k]; kaydet(); sec = null;
    pencere(`<h3>💡 İpucu</h3><p>Bir kutuyu açtım: <b style="color:var(--gold)">${L.n[k]}</b><br>Altın renkle gösterdim.</p><button class="btn" id="kp" type="button">Tamam</button>`);
    $("kp").onclick = () => { kapat(); islemCiz(); };
    return;
  }
  kaydet();
  pencere(`<h3>💡 İpucu</h3><p>${SEV[p.i].i}</p><button class="btn" id="kp" type="button">Tamam</button>`);
  $("kp").onclick = kapat;
}
function isqSor() {
  const p = P(), n = p.isq[p.i] || 0, q = isqSec();
  const ord = q[1].map((_, i) => i).sort(() => Math.random() - 0.5), dogru = ord.indexOf(q[2]);
  pencere(`<h3>💡 ${GEREK} soruyu art arda bil</h3>
    <div class="qzd">${Array.from({ length: GEREK }, (_, i) => `<i class="${i < n ? "on" : ""}"></i>`).join("")}</div>
    <p class="qzq"></p><div class="qzo">${ord.map((_, k) => `<button type="button" data-k="${k}"></button>`).join("")}</div>
    <div class="qzm" id="qzm">${n} / ${GEREK} · bir yanlışta seri sıfırlanır, 1 saat beklenir</div><button class="btn" id="kp" type="button">Sonra cevaplarım</button>`);
  $("box").querySelector(".qzq").textContent = q[0];
  $("box").querySelectorAll(".qzo button").forEach((b, k) => (b.textContent = q[1][ord[k]]));
  $("kp").onclick = kapat;
  $("box").querySelector(".qzo").onclick = (e) => {
    const b = e.target.closest("button[data-k]"); if (!b || b.disabled) return;
    $("box").querySelectorAll(".qzo button").forEach((x) => { x.disabled = true; if (+x.dataset.k === dogru) x.classList.add("ok"); });
    delete ST.ipSoru;
    if (+b.dataset.k === dogru) {
      const m = (p.isq[p.i] || 0) + 1; p.isq[p.i] = m; kaydet();
      $("box").querySelectorAll(".qzd i")[m - 1].classList.add("on");
      $("qzm").innerHTML = `<b style="color:var(--ok)">Doğru!</b> ${m} / ${GEREK}`;
      setTimeout(() => (m >= GEREK ? ipucuGoster() : isqSor()), 750);
    } else {
      b.classList.add("bad"); p.isq[p.i] = 0; ST.ipKilit = Date.now() + BEKLE; kaydet(); kilitIsaret();
      $("box").querySelectorAll(".qzd i").forEach((x) => x.classList.remove("on"));
      $("qzm").innerHTML = `<b style="color:var(--bad)">Olmadı</b> · doğrusu yeşil olan<br>Seri sıfırlandı, 1 saat sonra yeniden dene.`;
      $("kp").textContent = "Tamam"; $("kp").onclick = () => kilitEkran(true);
    }
  };
}
setInterval(kilitIsaret, 15000);
// Sadolayn IQ (eğlence amaçlı): ipucusuz çözüm tam puan, ipuculu yarım puan
function iq() {
  const say = (p, v) => Object.values(p.coz).filter((x) => x === v).length;
  const ok = say(ST, "ok") + say(ST.isl, "ok"), ip = say(ST, "ip") + say(ST.isl, "ip");
  if (ok + ip < 3) return "";
  const n = Math.round(85 + (75 * (ok + ip / 2)) / (SEV.length + ISL.length));
  const ad = n >= 145 ? "Einstein bile kıskanır 🤯" : n >= 130 ? "Dahi sınırında 🧠" : n >= 115 ? "Keskin zekâ ⚡" : n >= 100 ? "Isınıyor 🔥" : "Daha yeni başladın 🙂";
  return `<div class="note" style="margin:0 0 10px"><b style="font-size:17px;color:var(--gold, #e0a24f)">🧠 Sadolayn IQ: ${n}</b><br>${ad} · <small>eğlence amaçlı</small></div>`;
}
function seviyeler() {
  const p = P(), n = TOP(), ok = Object.values(p.coz).filter((x) => x === "ok").length, ip = Object.values(p.coz).filter((x) => x === "ip").length;
  const btn = (i) => { const c = p.coz[i]; return `<button type="button" data-i="${i}" class="${c === "ok" ? "ok" : c === "ip" ? "ip" : ""}${i === p.i ? " cur" : ""}"${i > p.acik ? " disabled" : ""}>${i + 1}${c === "ip" ? "<i>💡</i>" : i > p.acik ? "<i>🔒</i>" : ""}</button>`; };
  const grup = (a, b, bas) => `${bas ? `<div class="lvh">${bas}</div>` : ""}<div class="lv">${Array.from({ length: b - a }, (_, k) => btn(a + k)).join("")}</div>`;
  pencere(`<h3>${ST.mod === "i" ? "İşlem Bulmacası" : "Seviyeler"}</h3>${iq()}${ST.mod === "i" ? grup(0, n) : grup(0, 40, "1 – 40") + grup(40, n, "41 – 80 · GİZLİ KURAL")}
    <div class="note">✓ ${ok} kendin çözdün · 💡 ${ip} ipucuyla<br>Bilinmeyen seviyeden sonrakine geçilmez</div><button class="btn" id="kp" type="button">Kapat</button>`);
  $("box").querySelectorAll("[data-i]").forEach((b) => (b.onclick = () => { p.i = +b.dataset.i; kaydet(); kapat(); ciz(); }));
  $("kp").onclick = kapat;
}
function bitti() {
  const p = P(), ok = Object.values(p.coz).filter((x) => x === "ok").length;
  pencere(`<h3>🏆 Hepsini bitirdin!</h3><p>${TOP()} ${ST.mod === "i" ? "işlem bulmacasının" : "bilmecenin"} <b>${ok}</b> tanesini ipucusuz çözdün. Yeni paketler yakında 🙂</p>${iq()}
    <button class="btn" id="kp" type="button">Seviyelere bak</button>${ST.mod === "i" ? "" : `<button class="btn" id="gec" type="button">İşlem Bulmacası'na geç</button>`}<div class="imza">Bilmeceler ✍️ Sadolayn</div>`);
  $("kp").onclick = seviyeler;
  if ($("gec")) $("gec").onclick = () => { kapat(); ST.mod = "i"; kaydet(); ciz(); };
}

// ---------- Tuşlar ----------
{ const K = $("keys"), b = (n) => `<button class="k" type="button" data-k="${n}">${n}</button>`; K.innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(b).join(""); K.append($("hint")); K.insertAdjacentHTML("beforeend", b(0)); K.append($("ent")); }
$("keys").onclick = (e) => { const b = e.target.closest("[data-k]"); if (b) bas(b.dataset.k); };
$("del").onclick = sil;
let basT; $("del").onpointerdown = () => { basT = setTimeout(() => { if (ST.mod === "i") { dol = {}; kontrol = null; islemCiz(); } else { val = ""; goster(); } }, 550); };
["pointerup", "pointerleave"].forEach((ev) => $("del").addEventListener(ev, () => clearTimeout(basT)));
$("ent").onclick = tamam;
$("next").onclick = sonraki;
$("hint").onclick = ipucu;
$("lvBtn").onclick = seviyeler;
document.querySelectorAll("#mod button").forEach((b) => (b.onclick = () => { if (ST.mod === b.dataset.m) return; ST.mod = b.dataset.m; kaydet(); ciz(); }));
document.addEventListener("keydown", (e) => {
  if ($("ov").classList.contains("show")) { if (e.key === "Escape") kapat(); return; }
  if (/^\d$/.test(e.key)) bas(e.key); else if (e.key === "Backspace") sil(); else if (e.key === "Enter") { e.preventDefault(); tamam(); }
});
window.addEventListener("resize", () => { if (ST.mod === "b" && !$("done").classList.contains("show")) { const v = val; ciz(); val = v; goster(); } });
ciz();
