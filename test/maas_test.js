// Maaş hesabı testi (23 Aralık 2026): 2026 sonuçları yayımlanmış bordro tablolarıyla, 2027 asgari ücreti Bakanlığın açıkladığı tutarlarla karşılaştırılır.
// Çalıştırma: depo kökünde `python3 -m http.server 8799` açıkken  NODE_PATH=$(npm root -g) node test/maas_test.js
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ serviceWorkers: "block" });
  await c.route((u) => u.hostname !== "localhost", (r) => r.abort());
  const p = await c.newPage(), hata = []; let n = 0;
  p.on("pageerror", (e) => hata.push("JS: " + e.message));
  await p.goto("http://localhost:8799/hesap.html#maas"); await p.waitForFunction(() => window.Maas);
  const bak = (ad, x, y) => { n++; if (!(Math.abs(x - y) < 0.02)) hata.push(`${ad}: bulunan ${x}, beklenen ${y}`); };
  const net = (y, br) => p.evaluate(([y, br]) => Array.from({ length: 12 }, (_, i) => Maas.bordro(y, br, i).net), [y, br]);
  // brüt 60.000: ay ay; diğerleri: ocak, aralık, yıl ortalaması
  (await net(2026, 60000)).forEach((v, i) => bak("60.000 ay " + (i + 1), v, [47356.63, 47356.63, 47356.63, 46656.63, 44806.63, 44806.63, 45133.05, 45650.40, 42640.40, 42640.40, 42640.40, 42640.40][i]));
  for (const [br, o, a, ort] of [[33030, 28075.5, 28075.5, 28075.5], [40000, 33058.43, 32202.2, 32715.54], [50000, 40207.53, 36511.3, 38844.64], [100000, 75953.03, 67156.8, 69490.14], [200000, 147444.03, 114847.8, 127181.14]]) {
    const L = await net(2026, br); bak(br + " ocak", L[0], o); bak(br + " aralık", L[11], a); bak(br + " ortalama", L.reduce((x, y) => x + y, 0) / 12, ort);
  }
  const y = await p.evaluate(() => Maas.bordro(2027, 42966, 0)); bak("2027 net", y.net, 36521.10); bak("2027 maliyet", y.maliyet, 53170.43);
  // 2027 dilimleri (GVK Tebliği 337): brüt 100.000 için yıllık vergi elle: 36.000 + 52.000 + 520.000×%27 = 228.400; asgari ücret istisnası 75.650,64
  { const L = await p.evaluate(() => Array.from({ length: 12 }, (_, i) => Maas.bordro(2027, 100000, i))); const t = L.reduce((x, y) => x + y.gv, 0); n++; if (Math.abs(t - (228400 - 75650.64)) > 0.1) hata.push("2027 yıllık vergi: " + t); }
  for (const [yil, br] of [[2026, 33030], [2027, 42966], [2026, 87654.32], [2026, 100000], [2026, 350000], [2027, 90000]]) bak("gidiş dönüş " + br, await p.evaluate(([y, b]) => Maas.brutBul(y, Maas.bordro(y, b, 0).net), [yil, br]), br);
  console.log(hata.length ? "HATA\n" + hata.join("\n") : `Tamam: ${n} kontrol`); await b.close(); process.exit(hata.length ? 1 : 0);
})();
