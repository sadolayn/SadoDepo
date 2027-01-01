// 2027.html verisinin tutarlılık testi: node test/y2027_test.js
global.window = {};
require("../y2027-veri.js");
const Y = window.Y2027, assert = require("assert");
const say = (s) => parseFloat(String(s).replace(/[^\d.,]/g, "").replace(/\./g, "").replace(",", "."));
const kalem = (id) => Y.kalem.find((k) => k.id === id);

// 1) Her kartın kaynağı var ve https
const kaynak = (k, ad) => { assert(k && /^https:\/\/[a-z0-9.-]+\//.test(k.u), ad + ": kaynak yok ya da https değil"); };
Y.kalem.forEach((k) => { if (k.y27) kaynak(k.k27, k.id); if (k.k26) kaynak(k.k26, k.id); (k.ek || []).forEach((e) => kaynak(e[0], k.id)); });
Y.erken.forEach((k) => kaynak(k.k, k.id));
[Y.asgari, Y.gelir, Y.mtv, Y.ceza, ...Y.harc].forEach((k, i) => { kaynak(k.k26, "büyük " + i); if (k.y27 || k.satir) kaynak(k.k27, "büyük " + i); });

// 2) Kimlikler tekil, konular bilinen
const id = [...Y.kalem, ...Y.erken].map((k) => k.id);
assert.strictEqual(new Set(id).size, id.length, "aynı kimlik iki kez");
[...Y.kalem, ...Y.erken].forEach((k) => k.g.split(" ").forEach((g) => assert(["maas", "vergi", "arac", "banka", "saglik", "gunluk"].includes(g), k.id + ": konu " + g)));

// 3) MTV, harç ve ceza artışı yeniden değerleme oranıyla uyumlu (yuvarlama payıyla)
const oran = (a, b, ad) => assert(Math.abs(b / a - 1.2783) < 0.012, ad + ": " + a + " → " + b);
const gez = (a, b, ad) => { if (a == null) return; if (typeof a === "number") oran(a, b, ad); else Object.keys(a).forEach((i) => gez(a[i], b[i], ad + "/" + i)); };
gez(Y.mtv.y26, Y.mtv.y27, "mtv"); Y.harc.forEach((h) => gez(h.y26, h.y27, h.id));
Y.ceza.satir.forEach((r) => oran(r[1], r[2], r[0]));
["ici", "disi"].forEach((y) => Y.ceza[y].forEach((r, i, L) => { oran(r[2], r[3], y + r[0]); if (i) assert.strictEqual(r[0], L[i - 1][1] + 1, y + ": aralıkta boşluk"); }));

// 4) Fişteki tutarlar kartlarla aynı
const F = Object.fromEntries(Y.fis.map((f) => [f[0], f]));
const es = (ad, a, b) => { assert.strictEqual(F[ad][2], a, ad + " 2026"); assert.strictEqual(F[ad][3], b, ad + " 2027"); };
const satir = (k, i) => [say(kalem(k).tablo[i][1]), say(kalem(k).tablo[i][2])];
es("Market poşeti", ...satir("poset", 0)); es("Reçete payı", ...satir("muayene", 3)); es("Kimlik kartı", ...satir("kagit", 0));
es("Mobil EFT", say(kalem("eft").y26.split(" · ")[0]), say(kalem("eft").y27.split(" · ")[0]));
es("Çıkış harcı", Y.harc[2].y26[0], Y.harc[2].y27[0]); es("B ehliyeti", Y.harc[1].y26[1], Y.harc[1].y27[1]);
es("Kırmızı ışık", Y.ceza.satir[0][1], Y.ceza.satir[0][2]); es("Telefon kaydı", say(kalem("telefon").y26), say(kalem("telefon").y27));
assert(kalem("kagit").ac.includes("1.351’den 1.727") && F["Pasaport defteri"][3] === 1727 && Y.harc[0].not.includes("1.727"), "pasaport defteri");

console.log("TAMAM: " + id.length + " kart, " + Y.fis.length + " fiş satırı");
