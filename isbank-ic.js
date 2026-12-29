// Atatürk açılışı ve Tarihçe'deki kısa film. Açılış kuralı: ilk ziyaret · her haftanın ilk girişi · anlamlı günler · ?ata
window.ataOyna = function (film, ozelNot, yas) {
  if (document.getElementById("ataIntro")) return;
  var el = document.createElement("div"); el.id = "ataIntro"; el.className = "ataIntro" + (film ? " film" : "");
  var SAHNE = [
    ["26 Ağustos 1924 · Ankara", "İş Bankası, Atatürk'ün direktifiyle 2 şube ve 37 çalışanla kuruldu."],
    ["1 milyon liralık sermaye", "Kuruluş sermayesinin dörtte birini, 250 bin lirayı Atatürk karşıladı."],
    ["İlk genel müdür", "Bankanın ilk genel müdürü Celâl Bayar'dı."],
    ["1928 · Kumbara", "Türkiye'ye ilk kumbaraları İş Bankası getirdi; tasarruf alışkanlığının simgesi oldu."],
    ["Vasiyet", "Atatürk'ün hisselerinin kâr payları, vasiyeti gereği Türk Dil Kurumu ve Türk Tarih Kurumu'na gider."],
    ["Bir asırdır", "İş Bankası 2024'te 100 yaşını kutladı; ikinci yüzyılına \"Türkiye'nin Bankası\" olarak girdi."]
  ];
  el.innerHTML = '<div class="aiTop"><span>İş Bankası Gündemi</span><i></i></div>' +
    (ozelNot ? '<div class="aiOzel' + (yas ? " yas" : "") + '">' + ozelNot + '</div>' : "") +
    '<div class="aiImg"><span class="aiGlow"></span><img src="img/ataturk.jpg" alt="Mustafa Kemal Atatürk" decoding="async"></div>' +
    '<blockquote class="aiQ">Sermayenin azlığına bakarak cesaretiniz kırılmasın! Böyle kurumlar için en kuvvetli sermaye; zekâ, dikkat, iffettir; teknik ve metodik çalışmasını bilmektir. Bu inançla işe sarılınız, mutlaka başarırsınız!<cite>Mustafa Kemal Atatürk</cite></blockquote>' +
    (film ? '<div class="aiSahne" id="aiSahne"></div><div class="aiNok">' + SAHNE.map(function () { return "<i></i>"; }).join("") + "</div>" : "") +
    '<button type="button" class="aiSkip">' + (film ? "Kapat ✕" : "Geç ›") + '</button><div class="aiImza">Sadolayn</div>';
  document.body.appendChild(el); document.documentElement.style.overflow = "hidden";
  var bitti = false, zam = [], kapat = function () { if (bitti) return; bitti = true; zam.forEach(clearTimeout); el.classList.add("out"); document.documentElement.style.overflow = ""; setTimeout(function () { el.remove(); }, 900); };
  if (film) el.querySelector(".aiSkip").onclick = kapat; else el.addEventListener("click", kapat);
  var img = el.querySelector(".aiImg img"), basla = function () {
    if (el.classList.contains("go")) return; el.classList.add("go");
    if (!film) { zam.push(setTimeout(kapat, 12500)); return; }
    // Film: söz okunduktan sonra sahneler sırayla gelir, sonunda kapanış
    var box = el.querySelector("#aiSahne"), nok = el.querySelectorAll(".aiNok i");
    SAHNE.forEach(function (sc, i) {
      zam.push(setTimeout(function () {
        el.classList.add("sahnede");
        box.classList.remove("on"); void box.offsetWidth;
        box.innerHTML = "<b>" + sc[0] + "</b><span>" + sc[1] + "</span>"; box.classList.add("on");
        nok.forEach(function (n, k) { n.classList.toggle("on", k <= i); });
      }, 13000 + i * 5200));
    });
    zam.push(setTimeout(function () { box.classList.remove("on"); void box.offsetWidth; box.innerHTML = "<b>Bilgi paylaştıkça büyür</b><span>Saygıyla</span>"; box.classList.add("on", "son"); }, 13000 + SAHNE.length * 5200));
    zam.push(setTimeout(kapat, 13000 + SAHNE.length * 5200 + 6000));
  };
  if (img.complete && img.naturalWidth) basla(); else { img.addEventListener("load", basla); img.addEventListener("error", kapat); zam.push(setTimeout(basla, 4000)); }
};
(function () {
  var t = new Date(), md = ("0" + (t.getMonth() + 1)).slice(-2) + "-" + ("0" + t.getDate()).slice(-2), gun = t.getFullYear() + "-" + md;
  var pzt = new Date(t.getFullYear(), t.getMonth(), t.getDate() - ((t.getDay() + 6) % 7)), hafta = pzt.getFullYear() + "-" + (pzt.getMonth() + 1) + "-" + pzt.getDate();
  // Bayrak emojisi Windows'ta "TR" harfleri olarak görünüyor; onun yerine küçük SVG bayrak
  var TRB = '<svg class="trb" viewBox="0 0 30 20" aria-label="Türk bayrağı" role="img"><rect width="30" height="20" fill="#E30A17"/><circle cx="11" cy="10" r="5" fill="#fff"/><circle cx="12.25" cy="10" r="4" fill="#E30A17"/><polygon fill="#fff" points="14.80,10.00 16.49,9.41 16.53,7.62 17.61,9.05 19.32,8.53 18.30,10.00 19.32,11.47 17.61,10.95 16.53,12.38 16.49,10.59"/></svg>';
  var OZEL = { "10-28": TRB + " Cumhuriyet Bayramı arifesi · 29 Ekim'e hazırlanıyoruz", "10-29": TRB + " Cumhuriyet Bayramımız kutlu olsun", "11-10": "🖤 10 Kasım · Saygı ve özlemle anıyoruz", "05-19": TRB + " 19 Mayıs Atatürk'ü Anma, Gençlik ve Spor Bayramı kutlu olsun", "04-23": TRB + " 23 Nisan Ulusal Egemenlik ve Çocuk Bayramı kutlu olsun", "08-30": TRB + " 30 Ağustos Zafer Bayramı kutlu olsun", "08-26": "🏛️ 26 Ağustos 1924 · İş Bankası'nın kuruluş yıl dönümü (" + (t.getFullYear() - 1924) + ". yıl)" };
  var goster = false, A = {};
  try { A = JSON.parse(localStorage.getItem("ataIntro2") || "{}"); } catch (e) {}
  if (!A.ilk) goster = true;
  if (A.hafta !== hafta) goster = true;
  if (OZEL[md] && A.ozel !== gun) goster = true;
  // Ana sayfa özel gün açılışını bugün zaten gösterdiyse burada tekrarlanmaz
  try { if (OZEL[md] && localStorage.getItem("anaOzel") === gun) { goster = false; A.ilk = 1; A.hafta = hafta; A.ozel = gun; localStorage.setItem("ataIntro2", JSON.stringify(A)); } } catch (e) {}
  if (/[?&]ata\b/.test(location.search)) { goster = true; history.replaceState(null, "", location.pathname + location.hash); }
  if (!goster || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  A.ilk = 1; A.hafta = hafta; if (OZEL[md]) A.ozel = gun;
  try { localStorage.setItem("ataIntro2", JSON.stringify(A)); } catch (e) {}
  ataOyna(false, OZEL[md], md === "11-10");
})();
