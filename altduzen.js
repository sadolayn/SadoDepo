/* altduzen.js — alttaki menü çubuğunu sıralama (30 Aralık 2026).
   Çubuktaki bir menüye basılı tutunca ya da en sondaki "Sırala"ya dokununca çubuk açılır, bütün menüler görünür; sürükleyip bırakılır.
   Klavyede: ok tuşları seçili menüyü taşır, Esc kapatır. Sıra yalnızca bu cihazda: localStorage "altSira" = ["index", ...].
   Kayıtlı sırayı ortak.js çubuğu kurarken uygular; bu dosya yalnızca düzenlemeyi yapar. */
(function () {
  var nv = document.getElementById("sTab"); if (!nv) return;
  var ic = nv.querySelector(".ic"), KEY = "altSira", acik = false, T = null, bekle = 0, bas = null, basildi = false;
  var sakin = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var css = document.createElement("style");
  css.textContent =
    "#sTab a,#sTab button{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}" +
    "#sTab .adB{display:none}#sTabP{position:fixed;inset:0;z-index:49;background:rgba(0,0,0,.6)}" +
    "#sTab.dz{border-color:#5a4320;background:#0d0d0d}#sTab.dz>:not(.ic):not(.adB):not(.adS){display:none!important}" +
    "#sTab.dz .adB{display:flex;align-items:center;gap:8px;padding:12px 12px 4px 16px}" +
    "#sTab .adB p{flex:1;margin:0;font:400 12.5px/1.35 system-ui,sans-serif;color:#9a9a9a;letter-spacing:0}#sTab .adB b{display:block;letter-spacing:0;white-space:nowrap;font:italic 700 17px Georgia,'Times New Roman',serif;color:#f3d38a}" +
    "#sTab .adB button{min-height:38px;padding:0 13px;border-radius:999px;font:700 13px system-ui,sans-serif;cursor:pointer;border:1px solid #333;background:transparent;color:#bbb}" +
    "#sTab .adB button.tm{border:0;background:linear-gradient(160deg,#f3d38a,#e0a24f);color:#1a1205}" +
    "html:has(#sTab.dz) #ortakGez,html:has(#sTab.dz) #ortakYukari{visibility:hidden}@media (max-width:359px){#sTab .adB b{font-size:15px}#sTab .adB button{padding:0 10px}#sTab.dz .adB{gap:6px;padding-left:12px}}" +
    "#sTab.dz .ic{display:grid;grid-template-columns:repeat(auto-fill,minmax(62px,1fr));gap:6px;padding:8px 10px 12px;position:relative;overflow:visible;-webkit-mask-image:none!important;mask-image:none!important}" +
    "#sTab.dz .ic a{min-width:0;padding:5px 1px;text-align:center;white-space:nowrap;min-height:52px;justify-content:center;border:1px solid #2a2a2a;background:#151515;cursor:grab;touch-action:none;transform:none;transition:border-color .2s}" +
    "#sTab.dz .ic a.tut{z-index:2;position:relative;border-color:#e0a24f;background:#2a2012;color:#f3d38a;cursor:grabbing;box-shadow:0 8px 20px rgba(0,0,0,.5)}" +
    "#sTab.dz .ic .adA{display:none}#sTab .ic .adA{flex:0 0 auto;min-width:62px;display:flex;flex-direction:column;align-items:center;gap:1px;padding:5px 6px;border:0;border-radius:13px;background:none;font:600 11px system-ui,sans-serif;color:#e0a24f;cursor:pointer}" +
    "#sTab .adA span{display:flex;align-items:center;justify-content:center;height:24px}" +
    "#sTab .adS{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}" +
    "#sTab a:focus-visible,#sTab button:focus-visible{outline:2px solid #f3d38a;outline-offset:-2px}" +
    "html[data-tema=\"acik\"] #sTabP{background:rgba(30,40,55,.4)}html[data-tema=\"acik\"] #sTab.dz{background:#fff;border-color:#e6cf9f}" +
    "html[data-tema=\"acik\"] #sTab .adB p{color:#3d4653}html[data-tema=\"acik\"] #sTab .adB b,html[data-tema=\"acik\"] #sTab .ic .adA{color:#8a5a12}" +
    "html[data-tema=\"acik\"] #sTab .adB button:not(.tm){color:#3d4653;border-color:#c9d3e0}" +
    "html[data-tema=\"acik\"] #sTab.dz .ic a{background:#f6f8fb;border-color:#d3dce8}html[data-tema=\"acik\"] #sTab.dz .ic a.tut{background:#f6ecd9;border-color:#8a5a12;color:#8a5a12}";
  document.head.appendChild(css);

  var ust = document.createElement("div"); ust.className = "adB";
  ust.innerHTML = '<p><b>Menünü sırala</b>Sürükle ve bırak</p><button type="button" class="sf">Sıfırla</button><button type="button" class="tm">Tamam</button>';
  nv.insertBefore(ust, nv.firstChild);
  var ses = document.createElement("div"); ses.className = "adS"; ses.setAttribute("aria-live", "polite"); nv.appendChild(ses);
  var ac = document.createElement("button"); ac.type = "button"; ac.className = "adA"; ac.setAttribute("aria-label", "Menüyü sırala");
  ac.innerHTML = '<span><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4.500v15M4.500 8 8 4.500 11.500 8M16 19.500v-15M12.500 16l3.500 3.500 3.500-3.500"/></svg></span>Sırala';
  ic.appendChild(ac);
  var perde = document.createElement("div"); perde.id = "sTabP";

  function L() { return [].slice.call(ic.querySelectorAll("a[data-k]")); }
  function kaydet() { try { localStorage.setItem(KEY, JSON.stringify(L().map(function (a) { return a.dataset.k; }))); } catch (e) {} }
  // Yer değişince ötekiler yeni yerine kayarak gider (yalnızca transform)
  function tasi(is) {
    var E = L().filter(function (a) { return !T || a !== T.a; }), o = E.map(function (a) { return [a.offsetLeft, a.offsetTop]; });
    is(); if (sakin) return;
    E.forEach(function (a, i) { var x = o[i][0] - a.offsetLeft, y = o[i][1] - a.offsetTop; if ((x || y) && a.animate) a.animate([{ transform: "translate(" + x + "px," + y + "px)" }, { transform: "none" }], { duration: 180, easing: "cubic-bezier(.2,.7,.2,1)" }); });
  }
  function duzenle(odak) {
    if (acik) return; acik = true; clearTimeout(bekle);
    document.body.appendChild(perde); nv.classList.add("dz"); if (navigator.vibrate) try { navigator.vibrate(15); } catch (e) {}
    if (odak) L()[0].focus({ preventScroll: true });
    if (window.Rapor) Rapor.bolum("altmenu-sirala");
  }
  function kapat() {
    if (!acik) return; if (T) birak(); acik = false; nv.classList.remove("dz"); perde.remove(); ic.scrollLeft = 0; ic.dispatchEvent(new Event("scroll"));
  }
  function birak() { var a = T.a; T = null; a.classList.remove("tut"); a.style.transform = ""; kaydet(); }
  function yerlestir(e) {
    var r = ic.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, a = T.a;
    var h = L().filter(function (b) { return b !== a && x >= b.offsetLeft && x <= b.offsetLeft + b.offsetWidth && y >= b.offsetTop && y <= b.offsetTop + b.offsetHeight; })[0];
    if (h) tasi(function () { ic.insertBefore(a, a.compareDocumentPosition(h) & Node.DOCUMENT_POSITION_FOLLOWING ? h.nextSibling : h); });
    a.style.transform = "translate(" + (x - T.x - a.offsetLeft) + "px," + (y - T.y - a.offsetTop) + "px) scale(1.06)";
  }

  ic.addEventListener("pointerdown", function (e) {
    var a = e.target.closest("a[data-k]"); basildi = false; if (!a || e.button) return;
    if (!acik) { bas = [e.clientX, e.clientY]; clearTimeout(bekle); bekle = setTimeout(function () { basildi = true; duzenle(); }, 480); return; }
    if (T) return;
    var r = ic.getBoundingClientRect(); T = { a: a, id: e.pointerId, x: e.clientX - r.left - a.offsetLeft, y: e.clientY - r.top - a.offsetTop };
    a.classList.add("tut"); try { ic.setPointerCapture(e.pointerId); } catch (h) {} // çubuk yakalar: sürüklenen öğe yer değiştirse de takip sürer
  });
  ic.addEventListener("pointermove", function (e) {
    if (T) { if (e.pointerId === T.id) yerlestir(e); return; }
    if (!acik && bas && Math.hypot(e.clientX - bas[0], e.clientY - bas[1]) > 9) clearTimeout(bekle);
  });
  ["pointerup", "pointercancel"].forEach(function (t) { ic.addEventListener(t, function (e) { clearTimeout(bekle); if (T && e.pointerId === T.id) birak(); }); });
  ic.addEventListener("scroll", function () { clearTimeout(bekle); }, { passive: true });
  ic.addEventListener("dragstart", function (e) { e.preventDefault(); });
  ic.addEventListener("contextmenu", function (e) { if (acik || (e.pointerType && e.pointerType !== "mouse")) e.preventDefault(); }); // basılı tutunca bağlantı menüsü açılmasın
  ic.addEventListener("click", function (e) {
    if (e.target.closest(".adA")) return duzenle(e.detail === 0);
    if (acik || basildi) { e.preventDefault(); basildi = false; }
  });
  ust.addEventListener("click", function (e) {
    if (e.target.closest(".tm")) return kapat();
    if (e.target.closest(".sf")) { try { localStorage.removeItem(KEY); } catch (h) {}
      tasi(function () { L().sort(function (a, b) { return a.dataset.n - b.dataset.n; }).forEach(function (a) { ic.insertBefore(a, ac); }); }); ses.textContent = "Menü ilk sırasına döndü"; }
  });
  perde.addEventListener("click", function () { if (basildi) { basildi = false; return; } kapat(); });
  document.addEventListener("keydown", function (e) {
    if (!acik) return; if (e.key === "Escape") { kapat(); ac.focus({ preventScroll: true }); return; }
    var a = document.activeElement, y = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key]; if (!y || !a || !a.dataset.k || !ic.contains(a)) return;
    e.preventDefault(); var E = L(), i = E.indexOf(a), h = E[i + y]; if (!h) return;
    tasi(function () { ic.insertBefore(a, y > 0 ? h.nextSibling : h); }); a.focus({ preventScroll: true }); kaydet(); ses.textContent = a.textContent + ", " + (i + y + 1) + ". sırada";
  });
  addEventListener("resize", function () { if (acik && innerWidth >= 1000) kapat(); });
  window.AltDuzen = { ac: duzenle };
})();
