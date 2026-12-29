// Yakınımdaki şubeler: konumu cihazdan al
(function () {
  const go = (lat, lon) => window.open(`https://www.google.com/maps/search/T%C3%BCrkiye+%C4%B0%C5%9F+Bankas%C4%B1/@${lat},${lon},14z`, "_blank", "noopener");
  const saved = () => { try { const p = (JSON.parse(localStorage.getItem("yakin_v1") || "{}") || {}).place; return p && p.lat ? p : null; } catch (e) { return null; } };
  document.addEventListener("click", (e) => {
    const el = e.target.closest("#nearIsb"); if (!el) return;
    e.preventDefault();
    const old = el.textContent; el.textContent = "📍 Konum alınıyor…";
    const fallback = () => { el.textContent = old; const p = saved(); if (p) go(p.lat, p.lon); else location.href = "yakin.html#isbank"; };
    if (!navigator.geolocation) return fallback();
    let done = false;
    const t = setTimeout(() => { if (!done) { done = true; fallback(); } }, 8000);
    navigator.geolocation.getCurrentPosition((pos) => { if (done) return; done = true; clearTimeout(t); el.textContent = old; go(pos.coords.latitude, pos.coords.longitude); },
      () => { if (done) return; done = true; clearTimeout(t); fallback(); }, { enableHighAccuracy: true, timeout: 7000, maximumAge: 300000 });
  });
})();
