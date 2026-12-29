const $ = (x) => document.getElementById(x);
const GROUPS = [
  ["🚨 Acil & Sağlık", [
    ["hastane", "🏥", "Hastane", ['nwr["amenity"="hospital"]']],
    ["eczane", "💊", "Eczane", ['nwr["amenity"="pharmacy"]']],
    ["saglik", "🩺", "Sağlık merkezi", ['nwr["amenity"~"^(clinic|doctors)$"]', 'nwr["healthcare"="centre"]']],
    ["dis", "🦷", "Diş", ['nwr["amenity"="dentist"]']],
    ["toplanma", "🟩", "Toplanma alanı", ['nwr["emergency"="assembly_point"]']],
    ["veteriner", "🐾", "Veteriner", ['nwr["amenity"="veterinary"]']],
  ]],
  ["🛡️ Güvenlik & Kamu", [
    ["polis", "👮", "Polis / Jandarma", ['nwr["amenity"="police"]']],
    ["itfaiye", "🚒", "İtfaiye", ['nwr["amenity"="fire_station"]']],
    ["belediye", "🏛️", "Belediye", ['nwr["amenity"="townhall"]']],
    ["adliye", "⚖️", "Adliye", ['nwr["amenity"="courthouse"]']],
    ["ptt", "📮", "PTT", ['nwr["amenity"="post_office"]']],
    ["nufus", "🪪", "Nüfus müdürlüğü", ['nwr["office"="government"]']],
  ]],
  ["🏦 Banka", [
    ["isbank", "🏦", "İş Bankası", ['nwr["amenity"="bank"]["name"~"İş Bankası|İşbank|Is Bankasi|Türkiye İş",i]', 'nwr["amenity"="bank"]["brand"~"İş Bankası|İşbank|Isbank",i]']],
    ["isatm", "🏧", "İş Bankası ATM", ['nwr["amenity"="atm"]["operator"~"İş Bankası|İşbank|Isbank",i]', 'nwr["amenity"="atm"]["brand"~"İş Bankası|İşbank|Isbank",i]', 'nwr["amenity"="atm"]["name"~"İş Bankası|İşbank",i]']],
    ["banka", "💳", "Tüm bankalar", ['nwr["amenity"="bank"]']],
    ["atm", "🏧", "Tüm ATM'ler", ['nwr["amenity"="atm"]']],
  ]],
  ["🎓 Eğitim", [
    ["universite", "🎓", "Üniversite", ['nwr["amenity"="university"]']],
    ["okul", "🏫", "Okul", ['nwr["amenity"="school"]']],
    ["anaokul", "🧸", "Anaokulu", ['nwr["amenity"="kindergarten"]']],
    ["kutuphane", "📚", "Kütüphane", ['nwr["amenity"="library"]']],
  ]],
  ["🍽️ Yeme-İçme & Alışveriş", [
    ["restoran", "🍽️", "Restoran", ['nwr["amenity"="restaurant"]']],
    ["kafe", "☕", "Kafe", ['nwr["amenity"="cafe"]']],
    ["fastfood", "🍔", "Fast food", ['nwr["amenity"="fast_food"]']],
    ["firin", "🥖", "Fırın / Pastane", ['nwr["shop"~"^(bakery|pastry)$"]']],
    ["market", "🛒", "Market", ['nwr["shop"~"^(supermarket|convenience)$"]']],
    ["avm", "🛍️", "AVM", ['nwr["shop"="mall"]']],
  ]],
  ["🏛️ Gezi & Kültür", [
    ["muze", "🖼️", "Müze", ['nwr["tourism"="museum"]']],
    ["tarihi", "🏰", "Tarihî yerler", ['nwr["historic"~"^(castle|monument|ruins|archaeological_site|memorial|fort|city_gate|tomb|aqueduct|bridge)$"]']],
    ["gezilecek", "📸", "Gezilecek yer", ['nwr["tourism"~"^(attraction|viewpoint)$"]']],
    ["park", "🌳", "Park", ['nwr["leisure"="park"]']],
    ["cami", "🕌", "Cami", ['nwr["amenity"="place_of_worship"]["religion"="muslim"]']],
    ["sinema", "🎬", "Sinema / Tiyatro", ['nwr["amenity"~"^(cinema|theatre)$"]']],
    ["otel", "🏨", "Otel", ['nwr["tourism"~"^(hotel|guest_house|hostel)$"]']],
    ["plaj", "🏖️", "Plaj", ['nwr["natural"="beach"]']],
  ]],
  ["🚗 Ulaşım & Araç", [
    ["akaryakit", "⛽", "Akaryakıt", ['nwr["amenity"="fuel"]']],
    ["sarj", "🔌", "Şarj istasyonu", ['nwr["amenity"="charging_station"]']],
    ["otopark", "🅿️", "Otopark", ['nwr["amenity"="parking"]["access"!~"private"]']],
    ["otogar", "🚌", "Otogar", ['nwr["amenity"="bus_station"]']],
    ["istasyon", "🚉", "Tren / Metro", ['nwr["railway"~"^(station|halt)$"]', 'nwr["public_transport"="station"]']],
    ["taksi", "🚕", "Taksi durağı", ['nwr["amenity"="taxi"]']],
    ["servis", "🔧", "Oto servis", ['nwr["shop"~"^(car_repair|tyres)$"]']],
    ["havalimani", "✈️", "Havalimanı", ['nwr["aeroway"="aerodrome"]["iata"]']],
  ]],
];
// Google Haritalar'da aranacak ifade (varsayılan: kategori adı)
const GQ = { isbank: "İş Bankası", isatm: "İş Bankası ATM", banka: "banka", atm: "ATM", polis: "karakol", saglik: "sağlık merkezi", dis: "diş kliniği", toplanma: "toplanma alanı", nufus: "nüfus müdürlüğü", tarihi: "tarihi yerler", gezilecek: "gezilecek yerler", firin: "fırın pastane", sinema: "sinema", servis: "oto servis", istasyon: "metro istasyonu", taksi: "taksi durağı", anaokul: "anaokulu" };
let mapMode = "g";
try { mapMode = localStorage.getItem("yakin_map") || "g"; } catch (e) {}
function applyMapMode() {
  document.querySelectorAll("#mtog button").forEach((b) => b.classList.toggle("on", b.dataset.m === mapMode));
  $("gmap").style.display = mapMode === "g" ? "block" : "none";
  $("map").style.display = mapMode === "o" ? "" : "none";
  if (mapMode === "o" && map) setTimeout(() => map.invalidateSize(), 50);
}
let fsSrc = "", NOSCROLL = false;
// Harita açılana kadar üstünü örten yükleniyor katmanı; açılmazsa haritayı hiç göstermez
const LD = {};
const pst = () => {};
function mapLoad(which, src, title, gUrl) {
  const fr = $(which === "fs" ? "fsmap" : "gmap"), ov = $(which === "fs" ? "fsload" : "gload");
  const tok = (LD[which] = (LD[which] || 0) + 1);
  ov.innerHTML = '<div class="sp"></div><div>Harita yükleniyor…</div>'; ov.classList.add("show");
  if (which === "fs") $("fstitle").textContent = "⏳ Harita yükleniyor…";
  fr.onload = () => { if (tok !== LD[which] || !fr.dataset.cur) return; clearTimeout(LD[which + "t"]); ov.classList.remove("show"); if (which === "fs") $("fstitle").textContent = title; };
  clearTimeout(LD[which + "t"]);
  LD[which + "t"] = setTimeout(() => { if (tok !== LD[which]) return; ov.innerHTML = `<div style="font-size:28px">🗺️</div><div>Harita şu an açılamadı.</div><a href="${gUrl}" target="_blank" rel="noopener">Google Haritalar'da aç ↗</a>`; if (which === "fs") $("fstitle").textContent = "Harita açılamadı"; }, 15000);
  frYukle(fr, src);
}
// Çerçeveye harita yükle: src'yi değiştirmek tarayıcı geçmişine gizli bir adım ekliyor (geri tuşu tam ekranı kapatmıyordu);
// replace ile yükleyince geçmiş temiz kalır. Yüklü adres data-cur'da tutulur (src özniteliği replace ile değişmez).
function frYukle(fr, src) {
  fr.dataset.cur = src;
  try { if (fr.src && fr.contentWindow) { fr.contentWindow.location.replace(src); return; } } catch (e) {}
  fr.src = src;
}
// Google Haritalar'da aç: bilgisayarda Google konumu internet bağlantısından (İstanbul) aldığı için
// arama metnine sol üstteki yer adını da ekliyoruz: "eczane Kadıköy, İstanbul"
const placeTxt = () => { const n = (S.place && S.place.name || "").replace(/^📡\s*/, "").replace(/\s*merkez$/i, "").trim(); return n && n !== "Bulunduğun yer" ? n : ""; };
const gUrlOf = (c) => { const q = (GQ[c.k] || c.n.toLowerCase()) + (placeTxt() ? " " + placeTxt() : ""); return `https://www.google.com/maps/search/${encodeURIComponent(q)}/@${S.place.lat},${S.place.lon},${S.r <= 1000 ? 16 : S.r <= 3000 ? 14 : 13}z`; };
const titleOf = (c) => `${c.e} ${c.n} · ${(S.place.name || "").replace(/^📡\s*/, "")}`;
function setGmap(c) {
  if (!S.place) return;
  const q = (GQ[c.k] || c.n.toLowerCase()) + " " + (S.place.name || "").replace(/^📡\s*/, "");
  const z = S.r <= 1000 ? 16 : S.r <= 3000 ? 14 : S.r <= 5000 ? 13 : 12;
  // Her zaman koordinatla ara: yer adıyla aramak Google'ın başka bir noktayı seçmesine yol açabiliyor
  // Google gömülü harita "near lat,lon" ifadesini yok sayıp internet bağlantısının konumunu (İstanbul) kullanabiliyor.
  // Bu yüzden arama metnine yer adını ekliyor, harita merkezini (ll) ve arama merkezini (sll) koordinatla sabitliyoruz.
  const ll = `${(+S.place.lat).toFixed(5)},${(+S.place.lon).toFixed(5)}`;
  const pn = (S.place.name || "").replace(/^📡\s*/, "").replace(/\s*merkez$/i, "").trim();
  const qtxt = (GQ[c.k] || c.n.toLowerCase()) + (pn && pn !== "Bulunduğun yer" ? " " + pn : "");
  const src = `https://maps.google.com/maps?q=${encodeURIComponent(qtxt)}&ll=${ll}&sll=${ll}&z=${z}&hl=tr&output=embed`;
  fsSrc = src.replace(/&z=\d+/, `&z=${Math.max(12, z - 1)}`);
  if ($("gmap").dataset.cur !== src) mapLoad("g", src, titleOf(c), gUrlOf(c));
}
const CAT = {}; GROUPS.forEach(([, l]) => l.forEach(([k, e, n, sel]) => (CAT[k] = { k, e, n, sel })));
let S = { place: null, r: 3000, cat: null };
try { Object.assign(S, JSON.parse(localStorage.getItem("yakin_v1") || "{}")); } catch (e) {}
// Eski sürümde aranan il/ilçe konumu sınırın ortasına düşebiliyordu; yeniden aranmasını iste
const STALE = S.place && !S.place.gps && S.place.v !== 2;
const save = () => { try { localStorage.setItem("yakin_v1", JSON.stringify({ place: S.place, r: S.r })); } catch (e) {} };

// Kategori ızgarası
const GCOL = ["#ef5a5a", "#5aa9f0", "#e0a24f", "#b48cf0", "#ef8a4c", "#3fbfd6", "#3fc283", "#ff4fa3", "#a8c94a"];
$("cats").innerHTML = GROUPS.map(([g, l], gi) => `<section class="grp" style="--c:${GCOL[gi % GCOL.length]}"><h2>${g}</h2>${g.startsWith("🚨") ? `<div class="sos"><a class="g" id="nobetG" href="#" target="_blank" rel="noopener">💊 Nöbetçi eczane · Google</a><a class="e" href="https://www.turkiye.gov.tr/arama?aranan=n%C3%B6bet%C3%A7i+eczane" target="_blank" rel="noopener">🏛️ Nöbetçi eczane · e-Devlet</a></div>` : ""}<div class="grid">${l.map(([k, e, n]) => `<button class="tile" data-k="${k}"><div class="e">${e}</div><div class="n">${n}</div></button>`).join("")}</div></section>`).join("");
$("cats").addEventListener("click", (e) => { const t = e.target.closest(".tile"); if (!t) return; NOSCROLL = !!S.place; openCat(t.dataset.k); NOSCROLL = false; if (S.place) openFs(); });

function renderRad() { document.querySelectorAll("[data-rad] button").forEach((b) => b.classList.toggle("on", +b.dataset.r === S.r)); }
document.querySelectorAll("[data-rad]").forEach((g) => (g.onclick = (e) => {
  const b = e.target.closest("button"); if (!b) return; S.r = +b.dataset.r; save(); renderRad();
  if (S.cat) { openCat(S.cat); if ($("fs").classList.contains("show") && fsSrc && S.place) mapLoad("fs", fsSrc, titleOf(CAT[S.cat]), gUrlOf(CAT[S.cat])); const c = CAT[S.cat]; if (S.place) $("fsgm").href = gUrlOf(c); }
}));
function setPlace(p) {
  if (p) p.v = 2;
  S.place = p; save();
  { const el = $("nobetG"); if (el) { const n = p ? (p.name || "").replace(/^📡\s*/, "").replace(/\s*merkez$/i, "").trim() : ""; const q = "nöbetçi eczane" + (n && n !== "Bulunduğun yer" ? " " + n : ""); el.href = p ? `https://www.google.com/maps/search/${encodeURIComponent(q)}/@${p.lat},${p.lon},14z` : "https://www.google.com/maps/search/n%C3%B6bet%C3%A7i+eczane"; } }
  $("plabel").innerHTML = p ? `📍 <b>${esc(p.name)}</b>` : "Konum seçilmedi";
  const fsOpen = $("fs").classList.contains("show");
  if (S.cat) { NOSCROLL = fsOpen || NOSCROLL; openCat(S.cat); NOSCROLL = false; }
  if (p && S.cat && $("fs").classList.contains("show") && fsSrc) { const c = CAT[S.cat]; mapLoad("fs", fsSrc, titleOf(c), gUrlOf(c)); $("fsgm").href = gUrlOf(c); }
}

// Konum arama (Nominatim)
function bindSearch(QI, RI) {
let qt;
$(QI).addEventListener("input", () => {
  clearTimeout(qt);
  const q = $(QI).value.trim();
  if (q.length < 2) { $(RI).classList.remove("show"); return; }
  qt = setTimeout(async () => {
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&addressdetails=1&limit=6&countrycodes=tr&accept-language=tr`);
      const j = await r.json();
      $(RI).innerHTML = j.length ? j.map((x, i) => {
        const a = x.address || {};
        const main = a.suburb || a.neighbourhood || a.quarter || a.town || a.village || a.city_district || a.county || a.city || x.name;
        const sub = [a.town || a.county || a.city_district, a.province || a.city || a.state].filter((v, k, arr) => v && v !== main && arr.indexOf(v) === k).join(", ");
        return `<div data-i="${i}">${esc(main)}<small>${esc(sub || x.display_name)}</small></div>`;
      }).join("") : '<div style="color:var(--muted);cursor:default">Sonuç yok</div>';
      $(RI).classList.add("show");
      $(RI).onclick = (e) => {
        const d = e.target.closest("[data-i]"); if (!d) return; const x = j[+d.dataset.i], a = x.address || {};
        const main = a.suburb || a.neighbourhood || a.quarter || a.town || a.village || a.city_district || a.county || a.city || x.name;
        const prov = a.province || a.city || a.state || "";
        $(RI).classList.remove("show"); $(QI).value = ""; $(QI).blur();
        (async () => {
          let lat = +x.lat, lon = +x.lon, nm = prov && prov !== main ? `${main}, ${prov}` : main;
          // İl ya da ilçe sınırı seçildiyse sınırın coğrafi ortası (kırsal) yerine şehir/ilçe merkezini kullan
          const isArea = x.class === "boundary" || /^(province|state|region|county|district|municipality)$/.test(x.addresstype || "");
          if (isArea) {
            try {
              const nmq = x.name || main;
              const r2 = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(nmq)}&format=json&limit=5&countrycodes=tr&accept-language=tr&featureType=settlement`);
              const j2 = await r2.json();
              const best = j2.find((y) => y.class === "place" && /^(city|town)$/.test(y.type)) || j2.find((y) => y.class === "place");
              if (best) { lat = +best.lat; lon = +best.lon; nm = /^(province|state)$/.test(x.addresstype || "") ? `${nmq} merkez` : nm; }
            } catch (err) {}
          }
          setPlace({ lat, lon, name: nm });
        })();
      };
    } catch (e) { $(RI).innerHTML = '<div style="color:var(--muted)">Arama yapılamadı</div>'; $(RI).classList.add("show"); }
  }, 350);
});
}
bindSearch("q", "results");
bindSearch("fsq", "fsres");

$("form").addEventListener("submit", (e) => e.preventDefault());
$("loc").onclick = () => locate(false);
$("fsloc").onclick = () => locate(false);
function locate(silent) {
  if (!navigator.geolocation) { if (!silent) alert("Tarayıcın konum desteklemiyor."); return; }
  $("plabel").textContent = "Konum alınıyor…";
  navigator.geolocation.getCurrentPosition(async (pos) => {
    const lat = pos.coords.latitude, lon = pos.coords.longitude;
    let name = "Bulunduğun yer";
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&accept-language=tr&zoom=14`);
      const a = (await r.json()).address || {};
      const main = a.suburb || a.neighbourhood || a.quarter || a.town || a.village || a.county || a.city_district;
      const prov = a.province || a.city || a.state;
      name = [main, prov].filter(Boolean).join(", ") || name;
    } catch (e) {}
    setPlace({ lat, lon, name: "📡 " + name, gps: true });
  }, () => { setPlace(S.place); if (!silent) alert("Konum izni verilmedi. Yukarıdan il/ilçe arayabilirsin."); }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 120000 });
}

// Mesafe
function dist(a, b, c, d) { const R = 6371e3, t = Math.PI / 180, x = (c - a) * t, y = (d - b) * t; const h = Math.sin(x / 2) ** 2 + Math.cos(a * t) * Math.cos(c * t) * Math.sin(y / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); }
const fmtD = (m) => (m < 1000 ? Math.round(m / 10) * 10 + " m" : (m / 1000).toLocaleString("tr-TR", { maximumFractionDigits: 1 }) + " km");

// Harita
let map, layer;
function ensureMap() {
  if (map || !window.L) return;
  map = L.map("map", { zoomControl: true, attributionControl: true });
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(map);
  layer = L.layerGroup().addTo(map);
}

// Overpass
const OVP = ["https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter", "https://overpass.kumi.systems/api/interpreter"];
let reqId = 0;
async function overpass(q) {
  let last;
  for (const u of OVP) {
    const ac = new AbortController(), to = setTimeout(() => ac.abort(), 15000);
    try {
      const r = await fetch(u + "?data=" + encodeURIComponent(q), { signal: ac.signal });
      clearTimeout(to);
      if (r.ok) { const j = await r.json(); if (j && Array.isArray(j.elements)) return j; }
      last = r.status;
    } catch (e) { clearTimeout(to); last = e; }
  }
  throw new Error(String(last));
}
async function openCat(k) {
  const c = CAT[k]; if (!c) return;
  S.cat = k;
  document.querySelectorAll(".tile").forEach((t) => t.classList.toggle("on", t.dataset.k === k));
  $("panel").classList.add("show");
  $("ptitle").textContent = `${c.e} ${c.n}`;
  $("pcount").textContent = "";
  $("pinfo").innerHTML = k === "toplanma" ? `<div class="info">🟩 Deprem ve afet <b>toplanma alanları</b>nın resmî listesi için: <a href="https://www.turkiye.gov.tr/arama?aranan=toplanma+alan%C4%B1" target="_blank" rel="noopener">e-Devlet (AFAD) sorgulama ↗</a></div>`
    : k === "polis" ? `<div class="info">🚨 Acil durumda tüm birimler için <b>112</b>.</div>` : "";
  $("map").style.display = "none"; $("mtog").style.display = "none";
  if (!S.place) { $("plist").innerHTML = '<div class="msg">Önce yukarıdan konum ara ya da 📍 ile konumunu kullan.</div>'; $("gmw").style.display = "none"; $("panel").scrollIntoView({ behavior: "smooth" }); return; }
  $("plist").innerHTML = ""; $("gmw").style.display = ""; $("gmap").style.display = "block";
  setGmap(c);
  if (!NOSCROLL) $("panel").scrollIntoView({ behavior: "smooth", block: "start" });
  return; // Yer listesi (Overpass) sık hata verdiği için kapatıldı; yalnızca Google Haritalar gösteriliyor
  ensureMap(); applyMapMode();
  const { lat, lon } = S.place;
  if (map) { map.setView([lat, lon], S.r <= 1000 ? 15 : S.r <= 3000 ? 14 : S.r <= 5000 ? 13 : 12); setTimeout(() => map.invalidateSize(), 50); layer.clearLayers(); L.circleMarker([lat, lon], { radius: 8, color: "#fff", weight: 2, fillColor: "#4a7dff", fillOpacity: 1 }).addTo(layer).bindPopup(esc(S.place.name)); L.circle([lat, lon], { radius: S.r, color: "#e0a24f", weight: 1, fillOpacity: 0.03 }).addTo(layer); }
  $("plist").innerHTML = '<div class="msg">Yükleniyor…</div>';
  pst("l", "ld", "⏳ Yer listesi yükleniyor…");
  if (!NOSCROLL) $("panel").scrollIntoView({ behavior: "smooth", block: "start" });
  const id = ++reqId;
  const q = `[out:json][timeout:25];(${c.sel.map((s) => `${s}(around:${S.r},${lat},${lon});`).join("")});out center tags 150;`;
  try {
    const j = await overpass(q);
    if (id !== reqId) return;
    const seen = new Set();
    const items = (j.elements || []).map((e) => {
      const la = e.lat ?? e.center?.lat, lo = e.lon ?? e.center?.lon, t = e.tags || {};
      return { la, lo, t, d: dist(lat, lon, la, lo), name: t.name || t["name:tr"] || t.brand || t.operator || "" };
    }).filter((x) => x.la != null && !(x.name && seen.has(x.name + Math.round(x.la * 1e3))) && seen.add(x.name + Math.round(x.la * 1e3)))
      .sort((a, b) => (!!b.name - !!a.name) * 0 || a.d - b.d).slice(0, 80);
    $("pcount").textContent = `${items.length} yer · ${fmtD(S.r)} içinde`;
    pst("l", items.length ? "ok" : "", items.length ? `✅ ${items.length} yer listelendi (aşağıda)` : `ℹ️ ${fmtD(S.r)} içinde kayıtlı yer yok; yarıçapı büyüt`);
    if (!items.length) { $("plist").innerHTML = `<div class="msg">Bu çevrede kayıtlı ${c.n.toLowerCase()} bulunamadı. Yarıçapı büyütmeyi dene.</div>`; return; }
    $("plist").innerHTML = items.map((x, i) => {
      const t = x.t;
      const ad = [t["addr:street"] && (t["addr:street"] + (t["addr:housenumber"] ? " No:" + t["addr:housenumber"] : "")), t["addr:suburb"] || t["addr:neighbourhood"], t["addr:district"] || t["addr:city"]].filter(Boolean).join(", ");
      const extra = [t.opening_hours ? "🕒 " + t.opening_hours.replace(/Mo|Tu|We|Th|Fr|Sa|Su/g, (m) => ({ Mo: "Pzt", Tu: "Sal", We: "Çar", Th: "Per", Fr: "Cum", Sa: "Cmt", Su: "Paz" })[m]) : "", t.emergency === "yes" ? "🚑 Acil servis var" : ""].filter(Boolean).join(" · ");
      const ph = t.phone || t["contact:phone"];
      const web = t.website || t["contact:website"];
      const nm = x.name || `${c.n} (isimsiz)`;
      return `<div class="it" data-i="${i}"><div class="top"><div class="nm">${i + 1}. ${esc(nm)}</div><div class="ds">${fmtD(x.d)}</div></div>
        ${ad || extra ? `<div class="ad">${esc(ad)}${ad && extra ? "<br>" : ""}${esc(extra)}</div>` : ""}
        <div class="act"><a class="p" href="https://www.google.com/maps/dir/?api=1&destination=${x.la},${x.lo}" target="_blank" rel="noopener">🧭 Yol tarifi</a>
        <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.name ? x.name + " " : "")}${x.la},${x.lo}" target="_blank" rel="noopener">🗺️ Haritada aç</a>
        ${ph ? `<a href="tel:${ph.replace(/[^\d+]/g, "")}">📞 Ara</a>` : ""}${web ? `<a href="${esc(/^https?:\/\//i.test(web) ? web : "https://" + web)}" target="_blank" rel="noopener">🌐 Web</a>` : ""}</div></div>`;
    }).join("");
    if (map) items.forEach((x, i) => L.marker([x.la, x.lo], { title: x.name }).addTo(layer).bindPopup(`<b>${i + 1}. ${esc(x.name || c.n)}</b><br>${fmtD(x.d)}<br><a href="https://www.google.com/maps/dir/?api=1&destination=${x.la},${x.lo}" target="_blank" rel="noopener">Yol tarifi</a>`));
  } catch (e) {
    if (id !== reqId) return;
    pst("l", "er", `⚠️ Yer listesi yüklenemedi (sunucu yoğun) · <a href="#" id="pretry">Tekrar dene</a>`);
    $("pretry").onclick = (ev) => { ev.preventDefault(); openCat(S.cat); };
    $("plist").innerHTML = `<div class="msg">Yerler yüklenemedi (harita sunucusu yoğun olabilir). Biraz sonra tekrar dene.<br><br><a href="https://www.google.com/maps/search/${encodeURIComponent(c.n)}/@${lat},${lon},14z" target="_blank" rel="noopener" style="color:var(--accent)">Google Haritalar'da "${c.n}" ara ↗</a></div>`;
  }
}
const esc = Ortak.esc; // ortak.js

function openFsUpdate() {
  const c = CAT[S.cat]; if (!c || !S.place) return;
  $("fstitle").textContent = `${c.e} ${c.n} · ${(S.place.name || "").replace(/^📡\s*/, "")}`;
  const term = encodeURIComponent(GQ[c.k] || c.n.toLowerCase());
  $("fsgm").href = gUrlOf(c);
}
// Nöbetçi eczane: Google haritasını sayfa içinde tam ekran aç
function openNobet() {
  if (!S.place) { alert("Önce konum ara ya da 📍 ile konumunu kullan. İstersen e-Devlet'ten de bakabilirsin."); return; }
  const ll = `${(+S.place.lat).toFixed(5)},${(+S.place.lon).toFixed(5)}`;
  $("fstitle").textContent = `💊 Nöbetçi eczane · ${(S.place.name || "").replace(/^📡\s*/, "")}`;
  frYukle($("fsmap"), `https://maps.google.com/maps?q=n%C3%B6bet%C3%A7i+eczane+near+${ll}&z=14&hl=tr&output=embed`);
  $("fsgm").href = `https://www.google.com/maps/search/n%C3%B6bet%C3%A7i+eczane/@${ll},14z`;
  if (!$("fs").classList.contains("show")) { $("fs").classList.add("show"); document.body.style.overflow = "hidden"; try { history.pushState({ fs: 1 }, ""); } catch (e) {} }
}
function openFs() {
  if (!fsSrc || !S.cat) return;
  const c = CAT[S.cat];
  if ($("fsmap").dataset.cur !== fsSrc) mapLoad("fs", fsSrc, titleOf(c), gUrlOf(c)); else $("fstitle").textContent = titleOf(c);
  const term = encodeURIComponent(GQ[c.k] || c.n.toLowerCase());
  $("fsgm").href = gUrlOf(c);
  $("fs").classList.add("show"); document.body.style.overflow = "hidden";
  try { history.pushState({ fs: 1 }, ""); } catch (e) {}
}
function closeFs(fromPop) {
  if (!$("fs").classList.contains("show")) return;
  $("fs").classList.remove("show"); document.body.style.overflow = "";
  if (!fromPop) try { history.back(); } catch (e) {}
  if (S.cat && $("panel").classList.contains("show")) setTimeout(() => $("panel").scrollIntoView({ block: "start" }), 60);
}
$("fsclose").onclick = () => closeFs(false);
$("fsopen").onclick = openFs;
window.addEventListener("popstate", () => closeFs(true));
$("mtog").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; mapMode = b.dataset.m; try { localStorage.setItem("yakin_map", mapMode); } catch (er) {} applyMapMode(); };
renderRad();
{ const hk = decodeURIComponent(location.hash.slice(1)); if (CAT[hk]) S.cat = hk; }
setPlace(S.place);
if (!S.place) locate(true);
// Eski sürümde il adıyla seçilen konum ilin coğrafi ortasına düşüyordu: şehir merkezine taşı
if (STALE && !/,/.test(S.place.name || "")) (async () => {
  try {
    const r = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(S.place.name)}&format=json&limit=5&countrycodes=tr&accept-language=tr&featureType=settlement`);
    const j = await r.json();
    const best = j.find((y) => y.class === "place" && /^(city|town)$/.test(y.type)) || j.find((y) => y.class === "place");
    if (best) setPlace({ lat: +best.lat, lon: +best.lon, name: S.place.name + " merkez" });
  } catch (e) {}
})();
(function () { const s = $("stick"); const f = () => s.classList.toggle("stuck", window.scrollY > 4); window.addEventListener("scroll", f, { passive: true }); f();
  const h = () => document.documentElement.style.setProperty("--stickH", (s.offsetHeight + 8) + "px"); h(); window.addEventListener("resize", h); })();
