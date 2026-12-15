// Bölgem: şube ve bölge müdürünün kendi il / ilçesinde olanları izlemesi için. Haber derlenmez, listelenmez;
// her düğme Google'ın Haberler sekmesinde (ya da Haritalar'da) o yerin aramasını açar. Yer yalnızca bu cihazda tutulur (localStorage).
const $ = (x) => document.getElementById(x);
const esc = Ortak.esc; // ortak.js
const sade = (t) => String(t).toLocaleLowerCase("tr").replace(/[çğıöşüâî]/g, (h) => ({ ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i" })[h]);
const fold = (t) => String(t || "").toLocaleLowerCase("tr");
// Tamlama eki: Aydın'ın, İzmir'in, İstanbul'un, Muğla'nın
const ilEk = (ad) => { const k = ad.toLocaleLowerCase("tr"), v = (k.match(/[aeıioöuü]/g) || ["e"]).pop(), u = { a: "ın", ı: "ın", e: "in", i: "in", o: "un", u: "un", ö: "ün", ü: "ün" }[v]; return (/[aeıioöuü]$/.test(k) ? "n" : "") + u; };

const GRUP = BolgeSorgu.GRUP; // konular ve sorgu kuralları bolgesorgu.js'te (ana sayfadaki Açılış kartı da kullanır)

let S = { il: "", ilce: "", elle: "", konum: false, son: [], sure: "7d", mod: "tr", ulke: "", dil: "", dar: false, dilYok: false }, IL = null, ILMAP = null, ON = [];
try { const v = JSON.parse(localStorage.getItem("bolgem") || localStorage.getItem("haber_yerel2") || "null"); if (v && typeof v === "object") S = { ...S, ...v }; } catch (e) {}
if (!Array.isArray(S.son)) S.son = [];
S.mod = location.hash === "#dunya" ? "dunya" : "tr"; // sayfa her açılışta Türkiye sekmesiyle açılır (ana sayfadaki YENİ şeridinden #dunya ile Dünya); Dünya'da seçilen ülke hatırlanır
const sakla = () => { try { localStorage.setItem("bolgem", JSON.stringify(S)); } catch (e) {} };
// Semt de yazılabilir: "Hatay İzmir" → elle: Hatay, il: İzmir (İzmir'deki Hatay semti, Hatay ili değil)
const yerAd = () => [S.elle || S.ilce, S.il].filter(Boolean).join(", ");
const yerHarita = () => [S.elle || S.ilce, S.il].filter(Boolean).join(" ");
const SURE = BolgeSorgu.SURE;
if (!SURE[S.sure]) S.sure = "7d";
// 3 Kasım 2026: varsayılan süre 1 aydan 1 haftaya indi (Google'ın eski sayfayı yeni sanması 1 aylık aramada daha sık çıkıyordu).
// Daha önce kaydedilmiş "1 ay" seçimi bir kez 1 haftaya çekilir; sonra kişi istediğini seçer, o hatırlanır.
if (!S.s7) { S.sure = "7d"; S.s7 = 1; try { localStorage.setItem("bolgem", JSON.stringify(S)); } catch (e) {} }
const gunAd = (d) => d.toLocaleDateString("tr-TR", { day: "numeric", month: "long" });
const donem = () => { const b = new Date(), a = new Date(b - { "1d": 1, "7d": 7 }[S.sure] * 864e5 || b); if (S.sure === "30d") a.setMonth(a.getMonth() - 1); return gunAd(a) + " – " + gunAd(b); };
const gn = (ek) => BolgeSorgu.gn(S, ILMAP, ek);
// Kurum adı yerin ardından: "Nazilli Kaymakamlığı Aydın", "Aydın Valiliği"
// Semtte kaymakamlık yok: valilik il adıyla aranır ("İzmir Valiliği"), diğer kurumlar semt + il ("Hatay Vergi Dairesi İzmir")
const gmK = (ne) => { const y = S.elle || (S.ilce !== "Merkez" && S.ilce); return `https://www.google.com/maps/search/${encodeURIComponent(!S.il ? S.elle + " " + ne : y && ne !== "Valiliği" ? `${y} ${ne} ${S.il}` : `${S.il} ${ne}`)}`; };
const gm = (ne) => `https://www.google.com/maps/search/${encodeURIComponent(ne + " " + yerHarita())}`;

// ---- Dünya: Türkiye'yle bağı güçlü ülkeler (Kasım 2026). Ülke adı ve konu başlıkta aranır; ülke tek kalıp (OR'lu yer, Google'ın konuyu atmasına yol açıyordu) ----
// Ticaret ilk 5 şeridi TIC5'te; ülke listesi kıtalara göre.
const ULKE_GRUP = [
  ["Avrupa", [["🇩🇪", "Almanya"], ["🇬🇧", "İngiltere"], ["🇮🇹", "İtalya"], ["🇫🇷", "Fransa"], ["🇳🇱", "Hollanda"], ["🇧🇪", "Belçika"], ["🇦🇹", "Avusturya"], ["🇨🇭", "İsviçre"], ["🇸🇪", "İsveç"], ["🇪🇸", "İspanya"], ["🇬🇷", "Yunanistan"]]],
  ["Amerika", [["🇺🇸", "ABD"], ["🇨🇦", "Kanada"]]],
  ["Orta Doğu & Kafkasya", [["🇮🇶", "Irak"], ["🇮🇷", "İran"], ["🇦🇿", "Azerbaycan"], ["🇦🇪", "BAE"], ["🇸🇦", "Suudi Arabistan"], ["🇶🇦", "Katar"]]],
  ["Asya & Uzak Doğu", [["🇨🇳", "Çin"], ["🇷🇺", "Rusya"], ["🇯🇵", "Japonya"], ["🇰🇷", "Güney Kore"], ["🇮🇳", "Hindistan"]]],
];
const ULKELER = ULKE_GRUP.flatMap((g) => g[1]);
// 2025 dış ticaret ilk 5, TÜİK Ocak-Aralık 2025 (TRT Haber 30.01.2026): ihracat Almanya, B. Krallık, ABD, İtalya, Irak; ithalat Çin, Rusya, Almanya, ABD, İsviçre (15,7 milyar $)
const TIC5 = { "İhracat": ["Almanya", "İngiltere", "ABD", "İtalya", "Irak"], "İthalat": ["Çin", "Rusya", "Almanya", "ABD", "İsviçre"] };
// Bayraklar resim olarak (img/bayrak, flag-icons, MIT): Windows bayrak emojisini çizemiyor, "DE", "GB" gibi harf gösteriyordu (3 Kasım 2026)
const bayImg = (e) => { const k = [...String(e || "")].map((c) => c.codePointAt(0) - 0x1f1e6); if (k.length !== 2 || k.some((x) => x < 0 || x > 25)) return e || "🌍";
  const kod = k.map((x) => String.fromCharCode(97 + x)).join(""); return `<img class="bayr" src="img/bayrak/${kod}.svg" alt="" width="20" height="15" loading="lazy">`; };
const bayrak = (ad) => bayImg((ULKELER.find((x) => x[1] === ad) || ["🌍"])[0]);
function ticHtml() {
  const tic = Object.entries(TIC5).map(([k, L]) => `<div class="tk"><div class="tkB">${k === "İhracat" ? "📤" : "📥"} ${k} · ilk 5</div><div class="tkS">${L.map((ad, i) => ad ? `<button type="button" data-ulke="${esc(ad)}" class="${S.ulke === ad ? "on" : ""}" aria-label="${esc(ad)}, ${k.toLowerCase()} ${i + 1}."><i>${bayrak(ad)}</i><b>${i + 1}.</b></button>` : `<button type="button" class="bos" disabled aria-label="5. ülke kaynakta doğrulanamadı"><i>·</i><b>5.</b></button>`).join("")}</div></div>`).join("");
  return `<div class="tic5">${tic}<div class="tkN">2025 dış ticaret sıralaması, TÜİK yıllık verisi (TRT Haber, 30 Ocak 2026) · bayrağa dokun, ülkenin haberleri açılsın</div></div>
`;
}
// Konular dört grupta. Dördüncü alan verilirse o konu yalnızca listedeki ülkelerde çıkar ("ORTAK": en büyük ticaret ortakları).
const ENERJI = ["Rusya", "İran", "Irak", "Azerbaycan", "Katar", "Suudi Arabistan", "BAE"];
const ORTAK = () => [...new Set([...TIC5["İhracat"], ...TIC5["İthalat"]])];
const DUNYA_KONU = [
  ["Ekonomi & finans", "#7fb4ff", [
    ["💱", "Ekonomi & kur", 'enflasyon OR ekonomi OR büyüme OR resesyon OR borsa'],
    ["🏛️", "Merkez bankası & faiz", '"merkez bankası" OR faiz OR Fed OR ECB'],
    ["⭐", "Kredi notu", '"kredi notu" OR Moody\'s OR Fitch OR "S&P"'],
    ["🚫", "Yaptırımlar & ambargo", 'yaptırım OR yaptırımlar OR ambargo OR OFAC'],
    ["💸", "Para transferi & ödeme", 'SWIFT OR havale OR "para transferi" OR "ödeme sistemi"'],
  ]],
  ["Ticaret", "#3fc283", [
    ["🤝", "Türkiye ile ilişkiler & ticaret", 'Türkiye OR ihracat OR ithalat OR "ticaret hacmi"'],
    ["🧾", "Gümrük & tarifeler", 'gümrük OR tarife OR "ek vergi" OR kota OR SKDM', () => ORTAK()],
    ["🚚", "Lojistik & taşımacılık", 'liman OR navlun OR lojistik OR "sınır kapısı" OR tır', () => ORTAK().concat(["İran", "Azerbaycan"])],
    ["🛢️", "Enerji & emtia", 'petrol OR doğalgaz OR OPEC OR enerji', () => ENERJI],
  ]],
  ["İnsanlar", "#f0c64a", [
    ["👨‍👩‍👧", "Gurbetçiler", 'gurbetçi OR gurbetçiler OR Türkler OR "Türk vatandaşı" OR "Türk toplumu"'],
    ["🏠", "Çalışma & göç", '"çalışma izni" OR oturum OR göç OR göçmen OR "mavi kart"'],
    ["🎓", "Öğrenci & eğitim", 'öğrenci OR üniversite OR burs OR "öğrenci vizesi"'],
    ["✈️", "Seyahat & vize", 'vize OR turist OR uçuş OR "seyahat uyarısı" OR havalimanı'],
  ]],
  ["Gündem", "#b48cf0", [
    ["🗳️", "Seçim & siyaset", 'seçim OR hükümet OR başbakan OR cumhurbaşkanı OR koalisyon'],
    ["⚠️", "Afet & güvenlik", 'deprem OR sel OR saldırı OR grev OR "olağanüstü hal"'],
  ]],
];
// 30 büyükşehir; ülke + il aramasında yalnızca bunlar
const BUYUK = ["Adana", "Ankara", "Antalya", "Aydın", "Balıkesir", "Bursa", "Denizli", "Diyarbakır", "Erzurum", "Eskişehir", "Gaziantep", "Hatay", "İstanbul", "İzmir", "Kahramanmaraş",
  "Kayseri", "Kocaeli", "Konya", "Malatya", "Manisa", "Mardin", "Mersin", "Muğla", "Ordu", "Sakarya", "Samsun", "Şanlıurfa", "Tekirdağ", "Trabzon", "Van"];
// Ülkeyle ili birbirine bağlayan kelimeler (başlıkta en az biri geçmeli)
// Kısa tutuldu: Google ~32 kelimeyi aşan aramanın sonunu kesiyor; 9 kelimeyle uzunluk Atama aramasına yakın (5 Kasım 2026, 12 çiftte denendi)
const BAG = 'ihracat OR ihracatı OR ithalat OR yatırım OR ticaret OR turist OR uçuş OR fabrika OR "iş birliği"';
const ugn = (ek) => BolgeSorgu.haberUrl(`intitle:"${S.ulke}"` + (ek ? " (" + ek.split(" OR ").map((t) => "intitle:" + t.trim()).join(" OR ") + ")" : ""), S.sure); // Google Haberler (bolgesorgu.js)
// "Konuları şehre göre daralt" açıkken: ülke + büyükşehir + konu başlıkta birlikte (konu verilmezse bağ kelimeleri); Google Arama'da en yeni üstte, hep son 1 ay
const ugnDar = (dil, ek) => BolgeSorgu.aramaUrl(`intitle:"${S.ulke}" intitle:"${dil}" (${(ek || BAG).split(" OR ").map((t) => "intitle:" + t.trim()).join(" OR ")})`, "30d");
function dunyaCiz() {
  const tr = S.mod !== "dunya";
  document.querySelectorAll("[data-mod]").forEach((b) => { b.classList.toggle("on", (b.dataset.mod === "dunya") !== tr); b.setAttribute("aria-selected", String((b.dataset.mod === "dunya") !== tr)); });
  $("turkiye").hidden = !tr; $("dunya").hidden = tr; $("notTr").hidden = !tr; $("notDunya").hidden = tr;
  if (tr) return;
  $("ulkeler").innerHTML = ticHtml() + ULKE_GRUP.map(([g, L]) => `<div class="ugB">${esc(g)}</div><div class="ulkeler kucuk">${L.map(([b, ad, sira]) => `<button type="button" data-ulke="${esc(ad)}" class="${S.ulke === ad ? "on" : ""}${sira ? " top" : ""}"><span class="bay">${bayImg(b)}</span><span class="un">${esc(ad)}${sira ? `<small>${esc(sira).replace(" · ", "<br>")}</small>` : ""}</span></button>`).join("")}</div>`).join("");
  $("ulkeSec").hidden = !S.ulke;
  if (!S.ulke) return;
  const b = (ULKELER.find((x) => x[1] === S.ulke) || ["🌍"])[0], sureAd = SURE[S.sure];
  $("ulkeAd").innerHTML = bayImg(b) + " " + esc(S.ulke);
  document.querySelectorAll("#ulkeSec [data-sure]").forEach((x) => x.classList.toggle("on", x.dataset.sure === S.sure));
  $("ulkeTum").href = ugn(""); $("ulkeTum").innerHTML = `Tüm ${esc(S.ulke)} haberleri ↗<small>${sureAd} · ${donem()}</small>`;
  // Ülke + büyükşehir: başlıkta ülke, il ve ikisini bağlayan bir kelime (ihracat, yatırım, uçuş…) birlikte geçen haberler; son 1 ay, en yeni üstte.
  // 5 Kasım 2026 denemesi: yalnızca ülke + il başlıkta arandığında sayfa başlığındaki gazete adı ("… - Aydın Ses Gazetesi") eşleşiyor,
  // yerel gazetenin her Almanya haberi geliyordu. Bağ kelimesiyle sonuçlar seyrek ama nokta atışı ("İngiltere'ye Denizli ihracatı yüzde 40,7 arttı",
  // "Gaziantep-Irak İş ve Yatırım Forumu"); seyrek olduğu için süre her zaman 1 ay. İl ya da ülke metinde aranınca alakasız haber karışıyordu.
  // İl, Türkiye sekmesinde seçilen yer büyükşehirse oradan gelir; burada seçilen hatırlanır (S.dil).
  // "Büyükşehir seç" seçilirse (S.dilYok) Türkiye sekmesindeki il de kullanılmaz
  const dil = BUYUK.includes(S.dil) ? S.dil : !S.dilYok && BUYUK.includes(S.il) ? S.il : "", sel = $("ulkeIl");
  if (sel.options.length < 2) sel.innerHTML = `<option value="">Büyükşehir seç</option>` + BUYUK.map((x) => `<option>${esc(x)}</option>`).join("");
  sel.value = dil;
  $("ulkeIlNot").textContent = dil ? "Şehir değiştir" : "Büyükşehrinle bağı";
  $("ulkeIlA").hidden = !dil;
  if (dil) { $("ulkeIlA").href = ugnDar(dil); $("ulkeIlA").innerHTML = `📍 ${esc(dil)} – ${esc(S.ulke)}: ticaret, yatırım, turizm ↗<small>Son 1 ay · en yeni üstte</small>`; }
  // Anahtar: büyükşehir seçiliyken "Konuları şehre göre daralt" (S.dar). Açıkken tüm haberler ve her konu şehir + ülke + konu arar (5 Kasım 2026).
  const dar = !!(dil && S.dar);
  $("daraltK").hidden = !dil; $("daralt").checked = dar;
  // Yönelme eki: Aydın'a, İzmir'e, Muğla'ya, Ordu'ya (ilEk tamlama içindir)
  const eEk = (ad) => { const k = ad.toLocaleLowerCase("tr"), v = (k.match(/[aeıioöuü]/g) || ["e"]).pop(); return ad + "'" + (/[aeıioöuü]$/.test(k) ? "y" : "") + (/[aıou]/.test(v) ? "a" : "e"); };
  $("daraltM").innerHTML = `Konuları <b>${esc(dil ? eEk(dil) : "şehre")}</b> göre daralt<small>${dar ? "Açık: her düğme " + esc(dil) + " + " + esc(S.ulke) + " + konu arar; seyrek ama nokta atışı, bazı düğmeler boş gelebilir" : "Kapalı: konular ülke geneli"}</small>`;
  if (dar) { $("ulkeTum").href = ugnDar(dil); $("ulkeTum").innerHTML = `${esc(dil)} ile ilgili tüm ${esc(S.ulke)} haberleri ↗<small>Son 1 ay · en yeni üstte</small>`; $("ulkeIlA").hidden = true; }
  $("ulkeDonem").innerHTML = dar ? `📍 <span><b>${esc(dil)}</b> + <b>${esc(S.ulke)}</b> + konu, başlıkta birlikte · son 1 ay, en yeni üstte</span>` : `📅 <span><b>${donem()}</b> arası haberler</span>`; // Google Haberler alaka sırasıyla gösterir, "en yeni üstte" denmez
  $("ulkeKonu").innerHTML = DUNYA_KONU.map(([g, renk, L]) => {
    const K = L.filter((k) => !k[3] || k[3]().includes(S.ulke)); // ülkeye uygun konular
    return K.length ? `<div class="grp" style="--g:${renk}"><div class="grpB">${esc(g)}</div><div class="izgara">${K.map(([ic, n, q]) => `<a href="${esc(dar ? ugnDar(dil, q) : ugn(q))}" target="_blank" rel="noopener"><span class="ik">${ic}</span><span class="ad">${esc(n)}</span><span class="ok">↗</span></a>`).join("")}</div></div>` : "";
  }).join("");
}

function sec(y) {
  S = { ...S, il: y.il || "", ilce: y.ilce || "", elle: y.elle || "", konum: !!y.konum };
  const ad = yerAd(); S.son = [{ il: S.il, ilce: S.ilce, elle: S.elle, ad }, ...S.son.filter((x) => x.ad !== ad)].slice(0, 4);
  sakla(); $("yaz").value = ""; $("oner").innerHTML = ""; ON = []; mesaj(""); ciz();
  if (S.il && !ILMAP) ilYukle(); // komşu ilçeler için liste
  window.Rapor && Rapor.bolum("bolgem");
}
const mesaj = (t) => { $("not").textContent = t; $("not").hidden = !t; };

function ciz() {
  const sn = { "1d": "son 24 saatle", "7d": "son 7 günle", "30d": "son 1 ayla" }[S.sure]; // uyarı notu seçilen süreyi söylesin
  document.querySelectorAll(".sureNot").forEach((x) => { x.textContent = sn; });
  dunyaCiz();
  const ad = yerAd();
  $("konum").textContent = "📍 Konum bul";
  $("konum").classList.toggle("ikinci", !!ad);
  const son = S.son.filter((x) => x.ad !== ad);
  $("son").hidden = !son.length;
  $("sonL").innerHTML = son.map((x, k) => `<span class="sonC"><button type="button" data-son="${k}">${esc(x.ad)}</button><button type="button" class="sonX" data-sonsil="${esc(x.ad)}" aria-label="${esc(x.ad)} listeden kaldır">✕</button></span>`).join("");
  $("secili").hidden = !ad;
  if (!ad) return;
  $("yerAd").textContent = ad; $("yerNe").textContent = S.konum ? "konumundan" : "aradığın yer";
  document.querySelectorAll("[data-sure]").forEach((b) => b.classList.toggle("on", b.dataset.sure === S.sure));
  $("tum").href = gn("");
  const sureAd = SURE[S.sure];
  $("tum").innerHTML = `Bölgenin tüm haberleri ↗<small>${sureAd} · ${donem()}</small>`;
  $("kSure").textContent = "⏱ " + sureAd;
  $("donem").innerHTML = `📅 <span><b>${donem()}</b> arası haberler, en yeni üstte</span>`;
  $("hft").innerHTML = [["🔨", "Büyük satışlar"], ["⚖️", "Konkordato & iflas"]].map(([ic, n]) => { const k = GRUP.flatMap((g) => g[2]).find((x) => x[1] === n); return k ? `<a href="${esc(BolgeSorgu.gn(S, ILMAP, k[2], "7d"))}" target="_blank" rel="noopener" data-hft="${esc(n)}"><span>${ic}</span><span><b>${esc(n)}</b><small>son 7 gün ↗</small></span></a>` : ""; }).join("");
  $("konular").innerHTML = GRUP.map(([g, renk, L]) => `<div class="grp" style="--g:${renk}"><div class="grpB">${esc(g)}</div><div class="izgara">${L.map(([ic, n, q]) => `<a href="${esc(gn(q))}" target="_blank" rel="noopener"><span class="ik">${ic}</span><span class="ad">${esc(n)}</span><span class="ok">↗</span></a>`).join("")}</div></div>`).join("");
  $("harita").innerHTML = [
    ["🏦", "İş Bankası şubeleri", "adres, çalışma saatleri, puanlar ve yorumlar", "Türkiye İş Bankası"],
    ["🏧", "İş Bankası bankamatikleri", "bölgedeki İş Bankası ATM'leri", "İş Bankası ATM"],
    ["🏭", "Organize sanayi ve fabrikalar", "bölgenin üretim noktaları", "organize sanayi bölgesi"],
  ].map(([ic, b, d, q]) => `<a href="${esc(gm(q))}" target="_blank" rel="noopener"><span>${ic}</span><div><b>${b} ↗</b><small>${d}</small></div></a>`).join("");
  // Şube müdürünün sık aradığı kurumlar: numara yazılmaz, Google Haritalar'da kurumun kartı (telefon ve "Ara" düğmesi) açılır
  const ilceVar = S.ilce && S.ilce !== "Merkez";
  $("kurum").innerHTML = [
    ["🏛️", ilceVar ? "Kaymakamlık" : "Valilik", ilceVar ? "Kaymakamlığı" : "Valiliği"],
    ["🏢", "Belediye", "Belediyesi"],
    ["🧾", "Vergi dairesi", "Vergi Dairesi"],
    ["📜", "Tapu müdürlüğü", "Tapu Müdürlüğü"],
    ["🛡️", "SGK", "SGK"],
    ["✍️", "Noter", "Noter"],
    ["⚖️", "Adliye & icra", "Adliyesi"],
    ["💼", "İŞKUR", "İŞKUR"],
    ["🤝", "Ticaret odası", "Ticaret Odası"],
    ["🧰", "Esnaf odası", "Esnaf ve Sanatkarlar Odası"],
    ["🌾", "Ziraat odası", "Ziraat Odası"],
    ["🚜", "Tarım müdürlüğü", "Tarım ve Orman Müdürlüğü"],
  ].map(([ic, n, q]) => `<a href="${esc(gmK(q))}" target="_blank" rel="noopener"><span class="ik">${ic}</span><span class="ad">${esc(n)}</span><span class="ok">📞</span></a>`).join("");
  // Aynı ildeki diğer ilçeler
  const L = S.il && ILMAP ? (ILMAP[S.il] || []).filter((c) => c !== S.ilce).sort((a, b) => a.localeCompare(b, "tr")) : [];
  $("komsuK").hidden = !L.length;
  if (L.length) {
    $("komsuB").textContent = `${S.il}'${ilEk(S.il)} ${S.ilce ? "diğer " : ""}ilçeleri`;
    const ust = S.ilce || S.elle;
    $("komsu").innerHTML = (ust ? `<button type="button" data-kom="">${esc(S.il)} geneli</button>` : "") + L.map((c) => `<button type="button" data-kom="${esc(c)}">${esc(c)}</button>`).join("");
  }
}

// İl / ilçe önerisi: 81 il, 973 ilçe (data/ililce.json); Türkçe harf gerekmez ("cine" → Çine · Aydın), internete sorulmaz
function ilYukle() {
  if (!IL) IL = Ortak.json("data/ililce.json").then((j) => { ILMAP = j; ciz(); return Object.entries(j).flatMap(([il, ic]) => [{ il, ilce: "", s: sade(il) }, ...ic.map((c) => ({ il, ilce: c, s: sade(c) }))]); }).catch(() => []);
  return IL;
}
async function oner() {
  const q = sade($("yaz").value).trim();
  if (q.length < 2) { $("oner").innerHTML = ""; ON = []; return; }
  const L = await ilYukle();
  if (sade($("yaz").value).trim() !== q) return;
  ON = L.map((x) => ({ ...x, p: x.s.startsWith(q) ? 0 : x.s.includes(q) ? 1 : sade(x.il).startsWith(q) && x.ilce ? 2 : 9 })).filter((x) => x.p < 9)
    .sort((a, b) => a.p - b.p || (a.ilce ? 1 : 0) - (b.ilce ? 1 : 0) || a.s.localeCompare(b.s)).slice(0, 8);
  $("oner").innerHTML = ON.length ? ON.map((x, k) => `<button type="button" data-on="${k}"><b>${esc(x.ilce || x.il)}</b><small>${x.ilce ? esc(x.il) : "il geneli"}</small></button>`).join("")
    : `<small>Eşleşen il ya da ilçe yok; "Ara" ile yazdığın gibi aranır.</small>`;
}

// "kusadasi aydin", "Nazilli Aydın" gibi yazılanlar öneriye uymaz; içinde il / ilçe adı varsa o yer seçilir
function coz(t, L) {
  const q = " " + sade(t).replace(/[^a-z0-9]+/g, " ").trim() + " ", var_ = (s) => q.includes(" " + s + " ");
  const ic = L.filter((x) => x.ilce && var_(x.s)), il = L.filter((x) => !x.ilce && var_(x.s));
  const x = ic.find((c) => il.some((i) => i.il === c.il)) || (ic.length === 1 ? ic[0] : null);
  if (x) return { il: x.il, ilce: x.ilce };
  if (!il.length) return null;
  // İl adının yanında kalan kelimeler o ildeki bir semttir; iki il adı varsa sondaki il sayılır ("Hatay İzmir" → İzmir'deki Hatay)
  const k = t.trim().split(/[\s,]+/), j = k.map((w) => sade(w)).findLastIndex((w) => il.some((i) => i.s === w));
  const y = il.find((i) => i.s === sade(k[j])), elle = k.filter((w, n) => n !== j).join(" ");
  return elle ? { il: y.il, elle } : { il: y.il };
}

function konumBul() {
  if (!navigator.geolocation) { mesaj("Bu tarayıcı konum vermiyor; il / ilçe yazabilirsin."); return; }
  mesaj("Konum bulunuyor…");
  navigator.geolocation.getCurrentPosition(async (pos) => {
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&format=json&accept-language=tr&zoom=10`);
      const a = (await r.json()).address || {}, il = a.province || a.state || "", ilce = a.town || a.county || a.city || a.district || "";
      if (!il && !ilce) throw 0;
      sec({ il, ilce: fold(ilce) === fold(il) ? "" : ilce, konum: true });
    } catch (e) { mesaj("Konumdan yer bulunamadı; il / ilçe yazabilirsin."); }
  }, () => mesaj("Konum izni verilmedi; il / ilçe yazabilirsin."), { timeout: 15000, maximumAge: 600000 });
}

$("konum").onclick = konumBul;
$("ulkeIl").addEventListener("change", (e) => { S.dil = e.target.value; S.dilYok = !S.dil; sakla(); ciz(); window.Rapor && Rapor.bolum("bolgem-dunya-il"); });
$("daralt").addEventListener("change", (e) => { S.dar = e.target.checked; sakla(); ciz(); window.Rapor && Rapor.bolum("bolgem-dunya-daralt"); });
$("yaz").addEventListener("input", oner);
$("yaz").addEventListener("focus", ilYukle);
// Yazarken öneriler klavyenin altında kalmasın: kutu ekranın üstüne kayar
$("yaz").addEventListener("focus", () => { document.body.classList.add("yaziyor"); setTimeout(() => $("form").scrollIntoView({ block: "start", behavior: "smooth" }), 250); });
$("yaz").addEventListener("blur", () => setTimeout(() => { if (document.activeElement !== $("yaz")) document.body.classList.remove("yaziyor"); }, 400));
$("form").onsubmit = async (e) => {
  e.preventDefault();
  const t = $("yaz").value.trim(); if (!t) return;
  if (ON.length) { const x = ON[0]; sec({ il: x.il, ilce: x.ilce }); return; } // önerilerden ilki
  sec(coz(t, await ilYukle()) || { elle: t });
};
document.addEventListener("click", (e) => {
  const on = e.target.closest("[data-on]"); if (on) { const x = ON[+on.dataset.on]; if (x) sec({ il: x.il, ilce: x.ilce }); return; }
  // Son baktıkların: tek tek ✕ ya da hepsini temizle (yalnızca bu cihazdaki liste)
  const ss = e.target.closest("[data-sonsil]"); if (ss) { S.son = S.son.filter((y) => y.ad !== ss.dataset.sonsil); sakla(); ciz(); return; }
  if (e.target.closest("#sonHepsi")) { S.son = S.son.filter((y) => y.ad === yerAd()); sakla(); ciz(); return; }
  const sn = e.target.closest("[data-son]"); if (sn) { const x = S.son.filter((y) => y.ad !== yerAd())[+sn.dataset.son]; if (x) sec(x); return; }
  const km = e.target.closest("[data-kom]"); if (km) { sec({ il: S.il, ilce: km.dataset.kom }); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
  const su = e.target.closest("[data-sure]"); if (su) { S.sure = su.dataset.sure; sakla(); ciz(); return; }
  if (e.target.closest("#kSure")) { S.sure = { "1d": "7d", "7d": "30d", "30d": "1d" }[S.sure]; sakla(); ciz(); return; }
  if (e.target.closest("#sil")) { S = { ...S, il: "", ilce: "", elle: "", konum: false }; sakla(); ciz(); }
  const md = e.target.closest("[data-mod]"); if (md) { S.mod = md.dataset.mod; sakla(); ciz(); window.Rapor && Rapor.bolum("bolgem-" + S.mod); return; }
  const ul = e.target.closest("[data-ulke]"); if (ul) { S.ulke = ul.dataset.ulke; sakla(); ciz(); $("ulkeSec").scrollIntoView({ behavior: "smooth", block: "start" }); return; }
  if (e.target.closest("#ulkeSil")) { S.ulke = ""; sakla(); ciz(); }
});
ciz();
if (S.il) ilYukle(); // komşu ilçeler için
