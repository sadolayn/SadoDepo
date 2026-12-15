// Şifre kontrolü: sayfada şifrenin kendisi değil, parmak izi (SHA-256) var. Doğru girilince bu cihazda hatırlanır.
(async function () {
  const H = "81384c059bce492573b4d14bb867c38abfb8725b3b87640b0d6b94d874dcd2fe";
  const oz = async (t) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))].map((b) => b.toString(16).padStart(2, "0")).join("");
  const ac = () => { document.getElementById("kilit").hidden = true; document.querySelector(".wrap").hidden = false; };
  try { if (localStorage.getItem("canli_giris") === H) return ac(); } catch (e) {}
  const f = document.getElementById("kilit"); f.hidden = false;
  f.onsubmit = async (e) => { e.preventDefault(); const v = document.getElementById("pw").value.trim(); if (v && (await oz(v)) === H) { try { localStorage.setItem("canli_giris", H); } catch (x) {} ac(); } else { document.getElementById("pwErr").innerHTML = '<span class="err">Olmadı, bir daha dene.</span>'; } };
})();
