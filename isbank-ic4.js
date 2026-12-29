// İnce çubuk: kalemler gözden çıkınca üstten süzülür; "Menü ▴" kalemlere geri götürür
(function () {
  var s = document.querySelector(".stick"), m = document.getElementById("imini"); if (!s || !m) return; var on = false;
  var p = document.getElementById("imenu"), btn = document.getElementById("iminiBtn");
  // "Menü ▾": sayfadaki menünün (Finansal bilgiler + 11 kutucuk) kopyası çubuğun altında açılır; dokunulan kutucuk asıl menüdeki karşılığını tıklar
  function kapat() { if (p.hidden) return; p.hidden = true; btn.textContent = "Menü ▾"; btn.setAttribute("aria-expanded", "false"); }
  function ac() { p.innerHTML = document.getElementById("chipbar").innerHTML.replace(/ id="[^"]*"/g, ""); p.hidden = false; btn.textContent = "Kapat ▴"; btn.setAttribute("aria-expanded", "true"); }
  var f = function () { var yeni = s.getBoundingClientRect().bottom < 60; if (yeni !== on) { on = yeni; m.classList.toggle("on", on); if (!on) kapat(); }
    document.documentElement.style.setProperty("--iminiH", on ? m.offsetHeight + "px" : "0px"); };
  window.addEventListener("scroll", f, { passive: true }); window.addEventListener("resize", f); f();
  btn.onclick = document.getElementById("iminiCur").onclick = function (e) { e.stopPropagation(); if (p.hidden) ac(); else kapat(); };
  p.onclick = function (e) { var b = e.target.closest("button"); if (!b) return; kapat();
    if (b.dataset.k) document.querySelector('#chips button[data-k="' + b.dataset.k + '"]').click(); else if (b.classList.contains("longbar")) document.getElementById("subeBar").click(); };
  document.addEventListener("click", function (e) { if (!p.hidden && !p.contains(e.target)) kapat(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") kapat(); });
})();
