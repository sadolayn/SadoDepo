const $ = (x) => document.getElementById(x);
const esc = Ortak.esc; // ortak.js
const DEFAULT = { name: "İstanbul", admin: "Türkiye", lat: 41.0082, lon: 28.9784 };

const WMO = {
  0: ["Açık", "☀️", "🌙"], 1: ["Çoğunlukla açık", "🌤️", "🌙"], 2: ["Parçalı bulutlu", "⛅", "☁️"], 3: ["Bulutlu", "☁️", "☁️"],
  45: ["Sisli", "🌫️"], 48: ["Kırağılı sis", "🌫️"],
  51: ["Hafif çisenti", "🌦️"], 53: ["Çisenti", "🌦️"], 55: ["Yoğun çisenti", "🌧️"],
  56: ["Dondurucu çisenti", "🌧️"], 57: ["Dondurucu çisenti", "🌧️"],
  61: ["Hafif yağmur", "🌦️"], 63: ["Yağmurlu", "🌧️"], 65: ["Şiddetli yağmur", "🌧️"],
  66: ["Dondurucu yağmur", "🌧️"], 67: ["Dondurucu yağmur", "🌧️"],
  71: ["Hafif kar", "🌨️"], 73: ["Karlı", "🌨️"], 75: ["Yoğun kar", "❄️"], 77: ["Kar taneleri", "🌨️"],
  80: ["Sağanak", "🌦️"], 81: ["Sağanak yağış", "🌧️"], 82: ["Şiddetli sağanak", "⛈️"],
  85: ["Kar sağanağı", "🌨️"], 86: ["Yoğun kar sağanağı", "❄️"],
  95: ["Gök gürültülü", "⛈️"], 96: ["Dolulu fırtına", "⛈️"], 99: ["Şiddetli dolu", "⛈️"],
};
const wmo = (c, day = 1) => {
  const w = WMO[c] || ["–", "🌡️"];
  return { text: w[0], icon: !day && w[2] ? w[2] : w[1] };
};
const dirName = (d) => ["K", "KD", "D", "GD", "G", "GB", "B", "KB"][Math.round(d / 45) % 8];
const round = (n) => Math.round(n);

function save(p) { try { localStorage.setItem("havaYer", JSON.stringify(p)); } catch (e) {} }
function loadSaved() { try { return JSON.parse(localStorage.getItem("havaYer") || "null"); } catch (e) { return null; } }

async function show(place) {
  $("out").innerHTML = '<div class="msg">Yükleniyor…</div>';
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${place.lat}&longitude=${place.lon}`
    + `&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,wind_direction_10m,is_day,pressure_msl`
    + `&hourly=temperature_2m,weather_code,precipitation_probability,is_day`
    + `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,snowfall_sum,wind_gusts_10m_max,sunrise,sunset,uv_index_max`
    + `&timezone=auto&forecast_days=16`;
  const polUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${place.lat}&longitude=${place.lon}&hourly=${POLLEN.map((x) => x[0]).join(",")}&forecast_days=4&timezone=auto`;
  try {
    const r = await fetch(url);
    if (!r.ok) throw new Error(r.status);
    const pol = await fetch(polUrl).then((x) => (x.ok ? x.json() : null)).catch(() => null);
    render(place, await r.json(), pol);
    save(place);
  } catch (e) {
    Ortak.hata("out", { ne: "Hava durumu", tekrar: () => show(place), not: "Kaynak: Open-Meteo" });
  }
}

function render(place, d, pol) {
  const c = d.current, dl = d.daily, h = d.hourly;
  const now = wmo(c.weather_code, c.is_day);
  const tTime = (s) => s.slice(11, 16);

  let hours = "";
  const startIdx = Math.max(0, h.time.findIndex((t) => t >= c.time.slice(0, 13)));
  for (let i = startIdx; i < Math.min(startIdx + 24, h.time.length); i++) {
    const w = wmo(h.weather_code[i], h.is_day[i]);
    const p = h.precipitation_probability[i];
    hours += `<div class="hour"><div class="h">${i === startIdx ? "Şimdi" : h.time[i].slice(11, 13)}</div>
      <div class="i">${w.icon}</div><div class="t">${round(h.temperature_2m[i])}°</div>
      <div class="p">${p >= 20 ? "💧%" + p : ""}</div></div>`;
  }

  const N7 = Math.min(7, dl.time.length);
  const lo = Math.min(...dl.temperature_2m_min.slice(0, N7)), hi = Math.max(...dl.temperature_2m_max.slice(0, N7));
  const span = Math.max(1, hi - lo);
  let days = "";
  dl.time.slice(0, N7).forEach((t, i) => {
    const w = wmo(dl.weather_code[i]);
    const name = i === 0 ? "Bugün" : new Date(t + "T12:00:00").toLocaleDateString("tr-TR", { weekday: "long" });
    const a = dl.temperature_2m_min[i], b = dl.temperature_2m_max[i];
    const p = dl.precipitation_probability_max[i];
    days += `<div class="day">
      <div class="n">${name}${p >= 30 ? `<span class="rain">💧 %${p}</span>` : ""}</div>
      <div class="i">${w.icon}</div>
      <div class="range"><span class="lo">${round(a)}°</span>
        <span class="bar"><i style="left:${((a - lo) / span) * 100}%;right:${100 - ((b - lo) / span) * 100}%"></i></span>
        <span class="hi">${round(b)}°</span></div>
    </div>`;
  });

  $("out").innerHTML = `<div class="hvB hvSun">
    ${dayNightHTML(place, dl.sunrise[0], dl.sunset[0])}</div><div class="hvB hvNow">
    <div class="now">
      <div class="place">${esc(place.name)}<small>${esc(place.admin || "")}</small></div>
      <div class="big-ico">${now.icon}</div>
      <div class="temp">${round(c.temperature_2m)}<sup>°C</sup></div>
      <div class="cond">${now.text}</div>
      <div class="hl">En yüksek ${round(dl.temperature_2m_max[0])}° · En düşük ${round(dl.temperature_2m_min[0])}°</div>
    </div>
    ${alertsHTML(dl, pol)}
    <div class="grid">
      <div class="cell"><span>Hissedilen</span><b>${round(c.apparent_temperature)}°</b></div>
      <div class="cell"><span>Nem</span><b>%${round(c.relative_humidity_2m)}</b></div>
      <div class="cell"><span>Rüzgâr</span><b>${round(c.wind_speed_10m)} km/sa ${dirName(c.wind_direction_10m)}</b></div>
      <div class="cell"><span>UV indeksi</span><b>${round(dl.uv_index_max[0])}</b></div>
      <div class="cell"><span>Gün doğumu</span><b>${tTime(dl.sunrise[0])}</b></div>
      <div class="cell"><span>Gün batımı</span><b>${tTime(dl.sunset[0])}</b></div>
    </div></div>
    <div class="hvB hvSaat"><h2>Saatlik</h2>
    <div class="hours">${hours}</div></div>
    <div class="hvB hvGun"><h2>7 günlük</h2>
    <div class="days">${days}</div></div>
    <div class="hvB hvEk"><h2>Ekinoks ve gündönümleri</h2>
    ${seasonsHTML(place)}</div>
    <div class="hvB hvGece">${nightTrendHTML(place)}</div>`;
  hvDiz();
}
// Bilgisayarda iki eşit sütun: bloklar sütunlarına yerleşir, her biri kendi yüksekliği kadar satır kaplar (kartlar arası boşluk yok).
// Telefonda bloklar sırasıyla alt alta durur; bu işlev hiçbir şey yapmaz.
const hvGenis = window.matchMedia ? matchMedia("(min-width: 720px)") : { matches: false };
let hvRO = null;
function hvDiz() {
  const B = [...document.querySelectorAll("#out > .hvB")];
  B.forEach((b) => { b.style.gridRowEnd = ""; });
  if (!hvGenis.matches || !B.length) return;
  B.forEach((b) => { b.style.gridRowEnd = "span " + Math.ceil(b.getBoundingClientRect().height + 16); });
  if (!hvRO && window.ResizeObserver) { hvRO = new ResizeObserver(() => { clearTimeout(hvDiz.z); hvDiz.z = setTimeout(hvDiz, 60); }); }
  if (hvRO) { hvRO.disconnect(); B.forEach((b) => hvRO.observe(b)); }
}
if (hvGenis.addEventListener) hvGenis.addEventListener("change", hvDiz);

// ---- Önemli hava olayları ve tatil tahmini ----
const POLLEN = [["grass_pollen", "Çimen", 50], ["olive_pollen", "Zeytin", 200], ["birch_pollen", "Huş", 100], ["alder_pollen", "Kızılağaç", 100], ["mugwort_pollen", "Pelin", 50], ["ragweed_pollen", "Ambrosia", 50]];
// Resmî ve dinî tatiller (yarım gün arife dâhil)
const HOL_FIXED = { "01-01": "Yılbaşı", "04-23": "23 Nisan", "05-01": "1 Mayıs", "05-19": "19 Mayıs", "07-15": "15 Temmuz", "08-30": "Zafer Bayramı", "10-28": "Cumhuriyet Bayramı", "10-29": "Cumhuriyet Bayramı" };
const HOL_REL = {
  2026: { "03-19": "Ramazan Bayramı", "03-20": "Ramazan Bayramı", "03-21": "Ramazan Bayramı", "03-22": "Ramazan Bayramı", "05-26": "Kurban Bayramı", "05-27": "Kurban Bayramı", "05-28": "Kurban Bayramı", "05-29": "Kurban Bayramı", "05-30": "Kurban Bayramı" },
  2027: { "03-08": "Ramazan Bayramı", "03-09": "Ramazan Bayramı", "03-10": "Ramazan Bayramı", "03-11": "Ramazan Bayramı", "05-15": "Kurban Bayramı", "05-16": "Kurban Bayramı", "05-17": "Kurban Bayramı", "05-18": "Kurban Bayramı", "05-19": "Kurban Bayramı" },
};
const holName = (iso) => (HOL_REL[+iso.slice(0, 4)] || {})[iso.slice(5)] || HOL_FIXED[iso.slice(5)];
const dLabel = (iso, i) => i === 0 ? "Bugün" : i === 1 ? "Yarın" : new Date(iso + "T12:00:00").toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "short" });
const dShort = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("tr-TR", { weekday: "short", day: "numeric" });
function alertsHTML(dl, pol) {
  const A = [], n = dl.time.length, W = Math.min(n, 10);
  const mx = dl.temperature_2m_max, mn = dl.temperature_2m_min, pr = dl.precipitation_sum || [], sn = dl.snowfall_sum || [], gu = dl.wind_gusts_10m_max || [], wc = dl.weather_code, pp = dl.precipitation_probability_max;
  const far = (i) => (i >= 7 ? " · uzak tahmin, değişebilir" : "");
  const first = (f, from = 0, to = W) => { for (let i = from; i < to; i++) if (f(i)) return i; return -1; };
  const count = (f, i) => { let k = 0; while (i + k < W && f(i + k)) k++; return k; };
  // Sert soğuma / ısınma (bugüne göre)
  const base = (mx[0] + (mx[1] ?? mx[0])) / 2;
  let i = first((j) => j >= 1 && mx[j] <= base - 7);
  if (i >= 0) A.push({ c: "blu", e: "🥶", t: "Hava sert soğuyor", s: `${dLabel(dl.time[i], i)} en yüksek sıcaklık ${Math.round(mx[i])}°'ye iniyor (bugün ${Math.round(mx[0])}°). Kalın giyinmeyi unutma.${far(i)}`, o: 3 });
  i = first((j) => j >= 1 && mx[j] >= base + 8);
  if (i >= 0) A.push({ c: "org", e: "🌡️", t: "Hava hızla ısınıyor", s: `${dLabel(dl.time[i], i)} ${Math.round(mx[i])}° bekleniyor (bugün ${Math.round(mx[0])}°).${far(i)}`, o: 5 });
  // Aşırı sıcak
  i = first((j) => mx[j] >= 35);
  if (i >= 0) { const k = count((j) => mx[j] >= 35, i); const top = Math.max(...mx.slice(i, i + k)); A.push({ c: top >= 38 ? "red" : "org", e: "🔥", t: top >= 38 ? "Aşırı sıcak" : "Çok sıcak", s: `${dLabel(dl.time[i], i)}${k > 1 ? ` ve sonraki ${k - 1} gün` : ""} sıcaklık ${Math.round(top)}°'ye çıkıyor. Öğle saatlerinde güneşten korun, bol su iç.${far(i)}`, o: top >= 38 ? 1 : 2 }); }
  // Don
  i = first((j) => mn[j] <= 0);
  if (i >= 0) A.push({ c: mn[i] <= -5 ? "red" : "blu", e: "🧊", t: mn[i] <= -5 ? "Sert don" : "Don / buzlanma riski", s: `${dLabel(dl.time[i], i)} gece sıcaklık ${Math.round(mn[i])}°'ye düşüyor. Yollarda buzlanma, tarım ürünlerinde zirai don olabilir.${far(i)}`, o: 2 });
  // Kar
  i = first((j) => sn[j] >= 1);
  if (i >= 0) A.push({ c: sn[i] >= 10 ? "red" : "blu", e: "❄️", t: sn[i] >= 10 ? "Yoğun kar yağışı" : "Kar yağışı", s: `${dLabel(dl.time[i], i)} ${Math.round(sn[i])} cm kar bekleniyor.${far(i)}`, o: 1 });
  // Şiddetli yağış
  i = first((j) => pr[j] >= 20);
  if (i >= 0) { const k = count((j) => pr[j] >= 10, i); const tot = pr.slice(i, i + Math.max(1, k)).reduce((a, b) => a + b, 0); A.push({ c: pr[i] >= 50 ? "red" : "org", e: "⛈️", t: pr[i] >= 50 ? "Çok kuvvetli yağış — sel riski" : "Kuvvetli yağış", s: `${dLabel(dl.time[i], i)}${k > 1 ? ` ve sonraki ${k - 1} gün` : ""} toplam ${Math.round(tot)} mm yağış bekleniyor. Su baskını ve ani sele dikkat.${far(i)}`, o: pr[i] >= 50 ? 0 : 1 }); }
  else { i = first((j) => wc[j] >= 95); if (i >= 0) A.push({ c: "org", e: "⛈️", t: "Gök gürültülü sağanak", s: `${dLabel(dl.time[i], i)} yer yer gök gürültülü sağanak${wc[i] >= 96 ? " ve dolu" : ""} bekleniyor.${far(i)}`, o: 2 }); }
  // Rüzgâr
  i = first((j) => gu[j] >= 60);
  if (i >= 0) A.push({ c: gu[i] >= 80 ? "red" : "org", e: "💨", t: gu[i] >= 80 ? "Fırtına" : "Kuvvetli rüzgâr", s: `${dLabel(dl.time[i], i)} rüzgâr hamlesi ${Math.round(gu[i])} km/sa hıza ulaşabilir. Çatı uçması ve devrilen ağaçlara dikkat.${far(i)}`, o: gu[i] >= 80 ? 0 : 2 });
  // UV
  if ((dl.uv_index_max[0] || 0) >= 8) A.push({ c: "org", e: "🕶️", t: "UV çok yüksek", s: `Bugün UV indeksi ${Math.round(dl.uv_index_max[0])}. 11:00–16:00 arası güneşten korun.`, o: 4 });
  // Polen
  if (pol && pol.hourly) {
    const hi = POLLEN.map(([k, ad, lim]) => { const v = (pol.hourly[k] || []).filter((x) => x != null); const m = v.length ? Math.max(...v) : 0; return { ad, m, lim }; }).filter((x) => x.m >= x.lim);
    if (hi.length) A.push({ c: "org", e: "🤧", t: "Polen yüksek", s: `Önümüzdeki günlerde ${hi.map((x) => x.ad).join(", ")} poleni yüksek. Alerjisi olanlar dikkat.`, o: 3 });
  }
  A.sort((a, b) => a.o - b.o);
  return `<div class="alerts">${A.slice(0, 4).map(card).join("")}${holidayCards(dl)}</div>`;
}
const card = (a) => `<div class="al ${a.c}"><div class="e">${a.e}</div><div class="t"><b>${a.t}</b><span>${a.s}</span>${a.x || ""}</div></div>`;
// Tatil öncesi hava: önümüzdeki 16 gündeki resmî/dinî tatil ve hafta sonu
function holidayCards(dl) {
  const out = [], n = dl.time.length, used = new Set();
  const today = dl.time[0];
  for (let i = 0; i < n; i++) {
    const nm = holName(dl.time[i]); if (!nm || used.has(i)) continue;
    let j = i; while (j + 1 < n && holName(dl.time[j + 1]) === nm) j++;
    // bayrama bitişik hafta sonunu da kat
    while (j + 1 < n && [0, 6].includes(new Date(dl.time[j + 1] + "T12:00:00").getDay())) j++;
    let a = i; while (a - 1 >= 1 && [0, 6].includes(new Date(dl.time[a - 1] + "T12:00:00").getDay())) a--;
    for (let k = a; k <= j; k++) used.add(k);
    out.push(tatilCard(dl, a, j, nm));
  }
  // Hafta sonu (bayramla birleşmediyse)
  const sat = dl.time.findIndex((t, k) => k >= 0 && new Date(t + "T12:00:00").getDay() === 6);
  if (sat >= 0 && !used.has(sat) && sat < 8) out.push(tatilCard(dl, sat, Math.min(sat + 1, n - 1), "Hafta sonu"));
  return out.join("");
}
function tatilCard(dl, a, b, nm) {
  const idx = []; for (let k = a; k <= b; k++) idx.push(k);
  const mxs = idx.map((k) => dl.temperature_2m_max[k]), rain = idx.filter((k) => dl.precipitation_probability_max[k] >= 55 || (dl.precipitation_sum || [])[k] >= 3);
  const tmax = Math.max(...mxs), tmin = Math.min(...idx.map((k) => dl.temperature_2m_min[k])), avg = mxs.reduce((x, y) => x + y, 0) / mxs.length;
  let c, e, t;
  if (rain.length === idx.length) { c = "blu"; e = "☔"; t = "yağışlı görünüyor"; }
  else if (rain.length) { c = "blu"; e = "🌦️"; t = `${rain.map((k) => dShort(dl.time[k])).join(", ")} yağış var, diğer günler açık`; }
  else if (avg >= 18 && avg <= 30) { c = "grn"; e = "😎"; t = "hava çok güzel olacak"; }
  else if (avg > 30) { c = "org"; e = "🏖️"; t = "çok sıcak, deniz havası"; }
  else if (avg < 10) { c = "blu"; e = "🧣"; t = "kuru ama soğuk"; }
  else { c = "grn"; e = "🌤️"; t = "yağış yok, serin"; }
  const isHol = nm !== "Hafta sonu";
  const rng = a === b ? dLabel(dl.time[a], a) : `${dShort(dl.time[a])} – ${dShort(dl.time[b])}`;
  const chips = `<div class="days2">${idx.map((k) => `<i>${dShort(dl.time[k])} ${wmo(dl.weather_code[k]).icon} ${Math.round(dl.temperature_2m_max[k])}°${holName(dl.time[k]) ? " 🎉" : ""}</i>`).join("")}</div>`;
  return card({ c: isHol ? "hol" : c, e: isHol ? "🎉" : e, t: `${nm}: ${t}`, s: `${isHol ? e + " " : ""}${rng} · ${Math.round(tmin)}° – ${Math.round(tmax)}°${a >= 7 ? " · uzak tahmin, değişebilir" : ""}`, x: chips });
}

// ---- Gündüz / gece süresi ve ekinokslar ----
// Gün uzunluğu (saat): güneşin merkezi ufkun 0,833° altına indiği an (gün doğumu/batımı tanımı)
function dayLen(lat, date) {
  const rad = Math.PI / 180, d = (Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 12) - Date.UTC(2000, 0, 1, 12)) / 864e5;
  const g = (357.529 + 0.98560028 * d) * rad, q = 280.459 + 0.98564736 * d;
  const L = (q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * rad;
  const e = (23.439 - 0.00000036 * d) * rad, dec = Math.asin(Math.sin(e) * Math.sin(L));
  const c = (Math.sin(-0.833 * rad) - Math.sin(lat * rad) * Math.sin(dec)) / (Math.cos(lat * rad) * Math.cos(dec));
  return c >= 1 ? 0 : c <= -1 ? 24 : (2 * Math.acos(c) / rad) / 15;
}
// Ekinoks ve gündönümleri (Türkiye saati)
const SEASONS = [
  ["2026-03-20", "🌱", "İlkbahar ekinoksu", "Gece ve gündüz eşitlenir"], ["2026-06-21", "☀️", "Yaz gündönümü", "Yılın en uzun günü"],
  ["2026-09-23", "🍂", "Sonbahar ekinoksu", "Gece ve gündüz eşitlenir"], ["2026-12-21", "❄️", "Kış gündönümü", "Yılın en kısa günü"],
  ["2027-03-20", "🌱", "İlkbahar ekinoksu", "Gece ve gündüz eşitlenir"], ["2027-06-21", "☀️", "Yaz gündönümü", "Yılın en uzun günü"],
  ["2027-09-23", "🍂", "Sonbahar ekinoksu", "Gece ve gündüz eşitlenir"], ["2027-12-22", "❄️", "Kış gündönümü", "Yılın en kısa günü"],
  ["2028-03-20", "🌱", "İlkbahar ekinoksu", "Gece ve gündüz eşitlenir"], ["2028-06-20", "☀️", "Yaz gündönümü", "Yılın en uzun günü"],
  ["2028-09-22", "🍂", "Sonbahar ekinoksu", "Gece ve gündüz eşitlenir"], ["2028-12-21", "❄️", "Kış gündönümü", "Yılın en kısa günü"],
];
const hm = (h) => { const m = Math.round(Math.abs(h) * 60); return `${Math.floor(m / 60)} sa ${m % 60} dk`; };
const ms = (h) => { const s = Math.round(Math.abs(h) * 3600); return s >= 60 ? `${Math.floor(s / 60)} dk ${s % 60} sn` : `${s} sn`; };
function dayNightHTML(place, rise, set) {
  const today = new Date(); today.setHours(12, 0, 0, 0);
  const toMin = (s) => +s.slice(11, 13) * 60 + +s.slice(14, 16);
  const r = toMin(rise), st = toMin(set), dayH = (st - r) / 60;
  const now = new Date(), nm = now.getHours() * 60 + now.getMinutes();
  const y = new Date(today); y.setDate(y.getDate() - 1);
  const diff = dayLen(place.lat, today) - dayLen(place.lat, y);
  const isDay = nm >= r && nm < st;
  const left = isDay ? `☀️ Güneşin batmasına ${hm((st - nm) / 60)}` : `🌙 Güneşin doğmasına ${hm(((nm < r ? r : r + 1440) - nm) / 60)}`;
  return `<div class="sun"><h3>☀️ Gündüz ve gece</h3>
    <div class="dn"><div class="d"><b>${hm(dayH)}</b><span>Gündüz (${rise.slice(11, 16)} – ${set.slice(11, 16)})</span></div><div class="n"><b>${hm(24 - dayH)}</b><span>Gece</span></div></div>
    <div class="tl"><i style="left:${r / 14.4}%;right:${100 - st / 14.4}%"></i><u style="left:${nm / 14.4}%"></u></div>
    <div class="tlx"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>24:00</span></div>
    <div class="chg">${left} · Gündüz dünden <b style="color:${diff >= 0 ? "#3fc283" : "#ef6a4c"}">${ms(diff)} ${diff >= 0 ? "uzun" : "kısa"}</b></div></div>`;
}
// Önümüzdeki 2 ekinoks + 2 gündönümü ve 1 yıllık gündüz grafiği
function seasonsHTML(place) {
  const today = new Date(); today.setHours(12, 0, 0, 0);
  const ups = SEASONS.map(([d, e, n, x]) => ({ d: new Date(d + "T12:00:00"), e, n, x })).filter((v) => v.d >= today).slice(0, 4);
  const evs = ups.map((v) => {
    const days = Math.round((v.d - today) / 864e5), L = dayLen(place.lat, v.d), ch = L - dayLen(place.lat, today);
    return `<div class="ev"><div class="e">${v.e}</div><div class="t">${v.n}<small>${v.d.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })} · ${days} gün sonra</small></div>
      <div class="r">☀️ ${hm(L)}<small>gece ${hm(24 - L)} · ${ch >= 0 ? "+" : "−"}${hm(ch)}</small></div></div>`;
  }).join("");
  // 1 yıllık gündüz süresi grafiği
  const N = 365, W = 300, H = 60, pts = [];
  let mn = 24, mx = 0;
  const vals = [...Array(N)].map((_, i) => { const dd = new Date(today); dd.setDate(dd.getDate() + i); const v = dayLen(place.lat, dd); mn = Math.min(mn, v); mx = Math.max(mx, v); return v; });
  const yOf = (v) => H - 6 - ((v - mn) / Math.max(0.01, mx - mn)) * (H - 14);
  vals.forEach((v, i) => pts.push(`${(i / (N - 1) * W).toFixed(1)},${yOf(v).toFixed(1)}`));
  const y12 = yOf(12);
  const marks = SEASONS.map(([d, e]) => ({ i: Math.round((new Date(d + "T12:00:00") - today) / 864e5), e })).filter((m) => m.i >= 0 && m.i < N)
    .map((m) => `<line x1="${m.i / (N - 1) * W}" x2="${m.i / (N - 1) * W}" y1="0" y2="${H}" stroke="#333" stroke-dasharray="2 2"/><text x="${m.i / (N - 1) * W}" y="10" font-size="9" text-anchor="middle">${m.e}</text>`).join("");
  const svg = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${marks}
    ${mn < 12 && mx > 12 ? `<line x1="0" x2="${W}" y1="${y12}" y2="${y12}" stroke="#555" stroke-width=".6"/><text x="${W - 2}" y="${y12 - 2}" font-size="8" fill="#777" text-anchor="end">12 sa</text>` : ""}
    <polyline points="${pts.join(" ")}" fill="none" stroke="#f5c04a" stroke-width="1.6"/><circle cx="0" cy="${yOf(vals[0])}" r="3" fill="#fff"/></svg>`;
  return `<div class="sun">
    ${evs}
    ${svg}<div class="tlx"><span>Bugün</span><span>Önümüzdeki 12 ay gündüz süresi</span><span>+1 yıl</span></div></div>`;
}

// ---- Geceler (ya da gündüzler) ne kadar daha uzayacak: gün gün, dakika ve saniyeyle (Kasım 2026) ----
// Gece gökyüzü kartı: geri sayım, yolun ne kadarı geride (ekinokstan gündönümüne), bugün ile dönüm gününün 24 saatlik
// gece/gündüz şeridi, dönüm noktasını gösteren eğri (dokununca o gün yazılır) ve gün gün liste.
let NT = null;
function nightTrendHTML(place) {
  const gun = (i) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + i); return d; };
  const N = (i) => 24 - dayLen(place.lat, gun(i)); // gece süresi (saat)
  const uzar = N(1) > N(0);
  let k = 0; while (k < 200 && (uzar ? N(k + 1) > N(k) : N(k + 1) < N(k))) k++; // dönüm günü
  if (k === 0) return "";
  let b = 0; while (b < 200 && (uzar ? N(-b - 1) < N(-b) : N(-b - 1) > N(-b))) b++; // yolculuğun başladığı gün (önceki dönüm)
  const son = gun(k), toplam = Math.abs(N(k) - N(0)), yuzde = Math.round((b / (b + k)) * 100);
  const tarih = (d, o) => d.toLocaleDateString("tr-TR", o || { day: "numeric", month: "long" });
  const tarihA = (d) => { const t = tarih(d), v = (t.toLocaleLowerCase("tr").match(/[aeıioöuü]/g) || ["e"]).pop(); return t + "'" + (/[aıou]/.test(v) ? "a" : "e"); };
  const ay = Math.floor(k / 30.44), kg = Math.round(k - ay * 30.44);
  const ad = (SEASONS.find(([d]) => Math.abs(new Date(d + "T12:00:00") - son) < 2 * 864e5) || [, , ""])[2];
  const fark = (i) => N(i) - N(i - 1);
  const sn = (h) => { const t = Math.round(Math.abs(h) * 3600); return t >= 3600 ? hm(Math.abs(h)) : t >= 60 ? `${Math.floor(t / 60)} dk ${t % 60} sn` : `${t} sn`; };
  const ar = uzar ? "uzun" : "kısa", renk = uzar ? "#9db2ff" : "#f5c04a";
  // 24 saatlik şerit: gündüz altın, gece lacivert
  const serit = (etiket, n) => `<div class="ntr"><span class="ntrl">${etiket}</span><div class="ntrb"><i style="width:${((24 - n) / 24 * 100).toFixed(1)}%"><em>☀️ ${hm(24 - n)}</em></i><u><em>🌙 ${hm(n)}</em></u></div></div>`;
  // Eğri: bugünden dönüm gününe ve 30 gün sonrasına gece süresi
  const S = k + 30, W = 320, H = 110, P = 10;
  const V = [...Array(S + 1)].map((_, i) => N(i)), lo = Math.min(...V), hi = Math.max(...V);
  const x = (i) => P + (i / S) * (W - 2 * P), y = (v) => H - 22 - ((v - lo) / Math.max(0.01, hi - lo)) * (H - 44);
  const yol = V.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
  NT = { V, gun, fark, sn, tarih, x, y, S };
  const svg = `<svg class="ntg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gece süresi bugünden ${tarihA(son)} ve sonrasına">
    <defs><linearGradient id="ntA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${renk}" stop-opacity=".45"/><stop offset="1" stop-color="${renk}" stop-opacity="0"/></linearGradient></defs>
    <path d="${yol}L${x(S)},${H - 22}L${x(0)},${H - 22}Z" fill="url(#ntA)"/>
    <path d="${yol}" fill="none" stroke="${renk}" stroke-width="2.2" stroke-linecap="round"/>
    <line x1="${x(k)}" x2="${x(k)}" y1="${y(V[k]) + 6}" y2="${H - 22}" stroke="#fff" stroke-opacity=".35" stroke-dasharray="3 3"/>
    <circle cx="${x(k)}" cy="${y(V[k])}" r="5" fill="#fff"/><text x="${Math.min(x(k), W - 60)}" y="${y(V[k]) - 10}" font-size="11" fill="#fff" text-anchor="middle" font-weight="700">${hm(V[k])}</text>
    <circle cx="${x(0)}" cy="${y(V[0])}" r="9" fill="${renk}" opacity=".25"/><circle cx="${x(0)}" cy="${y(V[0])}" r="5" fill="${renk}" stroke="#05081f" stroke-width="2"/>
    <text x="${x(0)}" y="${H - 6}" font-size="10" fill="#aab3d6">Bugün</text>
    <text x="${x(k)}" y="${H - 6}" font-size="10" fill="#aab3d6" text-anchor="middle">${tarih(son, { day: "numeric", month: "short" })}</text>
    <text x="${x(S)}" y="${H - 6}" font-size="10" fill="#aab3d6" text-anchor="end">+${S} gün</text>
    <circle class="ntdot" r="4.5" fill="#fff" stroke="${renk}" stroke-width="2" style="display:none"/>
    <rect class="nthit" x="0" y="0" width="${W}" height="${H}" fill="transparent"/></svg>`;
  const satir = (i) => `<tr${i === k ? ' class="don"' : i === 0 ? ' class="bu"' : ""}><td>${i === 0 ? "Bugün" : i === 1 ? "Yarın" : tarih(gun(i), { weekday: "short", day: "numeric", month: "short" })}</td><td>${hm(N(i))}</td><td>${fark(i) >= 0 ? "+" : "−"}${sn(fark(i))}</td></tr>`;
  const ilk = Math.min(k, 7);
  return `<div class="nt${uzar ? "" : " gun"}">
    <div class="ntu">${uzar ? "🌙 Gecelerin yolculuğu" : "☀️ Gündüzlerin yolculuğu"}</div>
    <div class="nth"><b>${k}</b><span>gün daha<br>${uzar ? "geceler" : "gündüzler"} uzayacak</span></div>
    <div class="ntt2">${ay ? `${ay} ay${kg ? " " + kg + " gün" : ""} · ` : ""}${tarih(son)}${ad ? " · " + ad : ""}</div>
    <div class="ntp"><div class="ntpb"><i style="width:${yuzde}%"></i><s style="left:${yuzde}%">${uzar ? "🌙" : "☀️"}</s></div><div class="ntpl"><span>${tarih(gun(-b), { day: "numeric", month: "short" })}</span><span>yolun %${yuzde} kadarı geride</span><span>${tarih(son, { day: "numeric", month: "short" })}</span></div></div>
    <div class="ntk">
      <div><small>Bu ${uzar ? "gece" : "gündüz"}</small><b>+${sn(fark(0))}</b><small>dünden ${ar}</small></div>
      <div><small>1 hafta sonra</small><b>+${sn(Math.abs(N(7) - N(0)))}</b><small>bugünden ${ar}</small></div>
      <div><small>${tarih(son, { day: "numeric", month: "short" })}</small><b>+${hm(toplam)}</b><small>bugünden ${ar}</small></div>
    </div>
    ${serit("Bugün", N(0))}${serit(tarih(son, { day: "numeric", month: "short" }), N(k))}
    ${svg}
    <div class="ntc" id="ntc">👆 Eğriye dokun: o günün ${uzar ? "gece" : "gece"} süresi</div>
    <details class="ntd"><summary>📅 Gün gün liste</summary>
      <table class="ntt"><thead><tr><th>Gün</th><th>Gece</th><th>Dünden</th></tr></thead><tbody>${[...Array(k + 1)].map((_, i) => satir(i)).join("")}</tbody></table></details>
    <div class="ntn">${esc(place.name)} için hesaplandı · ${tarihA(son)} yaklaştıkça artış saniyelere iner, sonra ${uzar ? "gündüzler" : "geceler"} uzamaya başlar.</div>
  </div>`;
}
// Eğriye dokununca (ya da parmakla gezince) o günün değeri yazılır
function ntGoster(e) {
  const svg = e.target.closest && e.target.closest(".ntg"); if (!svg || !NT) return;
  const r = svg.getBoundingClientRect(), px = ((e.touches ? e.touches[0].clientX : e.clientX) - r.left) / r.width * 320;
  const i = Math.max(0, Math.min(NT.S, Math.round(((px - 10) / 300) * NT.S))), d = svg.querySelector(".ntdot");
  d.setAttribute("cx", NT.x(i)); d.setAttribute("cy", NT.y(NT.V[i])); d.style.display = "";
  const f = i ? NT.fark(i) : NT.fark(0);
  $("ntc").innerHTML = `${i === 0 ? "Bugün" : NT.tarih(NT.gun(i), { weekday: "long", day: "numeric", month: "long" })} · gece <b>${hm(NT.V[i])}</b> · dünden <b>${f >= 0 ? "+" : "−"}${NT.sn(f)}</b>`;
}
document.addEventListener("click", ntGoster);
document.addEventListener("touchmove", (e) => { if (e.target.closest && e.target.closest(".ntg")) ntGoster(e); }, { passive: true });

// Şehir arama
let timer;
$("q").addEventListener("input", () => {
  clearTimeout(timer);
  const q = $("q").value.trim();
  if (q.length < 2) { $("results").classList.remove("show"); return; }
  timer = setTimeout(async () => {
    try {
      const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=tr&format=json`);
      const d = await r.json();
      const list = d.results || [];
      $("results").innerHTML = list.length
        ? list.map((p, i) => `<div data-i="${i}">${esc(p.name)}<small>${esc([p.admin1, p.country].filter(Boolean).join(", "))}</small></div>`).join("")
        : '<div style="color:var(--muted);cursor:default">Sonuç bulunamadı</div>';
      $("results").classList.add("show");
      $("results").querySelectorAll("[data-i]").forEach((el) => (el.onclick = () => {
        const p = list[el.dataset.i];
        $("results").classList.remove("show");
        $("q").value = "";
        show({ name: p.name, admin: [p.admin1, p.country].filter(Boolean).join(", "), lat: p.latitude, lon: p.longitude });
      }));
    } catch (e) {}
  }, 300);
});
$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  const first = $("results").querySelector("[data-i]");
  if (first) first.click();
});

// Konum
function useLocation(silent) {
  if (!navigator.geolocation) { if (!silent) alert("Tarayıcın konum desteklemiyor."); return; }
  navigator.geolocation.getCurrentPosition(async (pos) => {
    const lat = pos.coords.latitude, lon = pos.coords.longitude;
    let name = "Konumum", admin = "";
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&accept-language=tr&zoom=10`);
      const d = await r.json();
      const a = d.address || {};
      name = a.town || a.city || a.county || a.state || name;
      admin = [a.province || a.state, a.country].filter(Boolean).join(", ");
    } catch (e) {}
    show({ name, admin, lat, lon });
  }, () => { if (!silent) alert("Konum izni verilmedi. Şehir arayarak devam edebilirsin."); }, { timeout: 8000, maximumAge: 600000 });
}
$("loc").onclick = () => useLocation(false);

show(loadSaved() || DEFAULT);
