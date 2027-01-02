// Gündem sayfası (2 Ocak 2027): ana sayfadaki üst şeride dokununca açılır; şeritten düşen haberler de 7 gün boyunca tam metniyle burada kalır.
// Sadolayn Alerts'teki kayan "GÜNDEM" şeridi de buraya, #haberler bölümüne gelir.
// Kaynaklar: data/son_dakika.json (haberler + gecmis), data/haberler.json, gazete/<gün>.json, gazete/duyurular.json, gundem-veri.js. Yeni veri toplamaz, hepsi sitede zaten olan dosyalar.
// Veriden gelen her metin Ortak.esc, her bağlantı Ortak.url ile yazılır. İş Bankası adı geçen madde, şeritteki kuralla aynı biçimde Resmî Gazete ve kurum bölümlerine alınmaz.
(function () {
  "use strict";
  const GUN = 7, YENI_GUN = 14, e = Ortak.esc, $ = (id) => document.getElementById(id);
  const AY = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  const HF = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"], HK = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
  const trGun = (ms) => new Date(ms + 3 * 3600e3).toISOString().slice(0, 10); // İstanbul günü
  const bugun = trGun(Date.now());
  const gd = (g) => new Date(g + "T12:00:00Z");
  const fark = (g) => Math.round((gd(bugun) - gd(g)) / 864e5); // bugün 0, dün 1
  const gecerli = (g, n) => /^\d{4}-\d\d-\d\d$/.test(g || "") && fark(g) >= 0 && fark(g) < n;
  const gunAd = (g) => gd(g).getUTCDate() + " " + AY[gd(g).getUTCMonth()];
  const saat = (iso) => { const d = new Date(iso); return isNaN(d) ? "" : d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" }).replace(":", "."); };
  const banka = (x) => /iş bankası|işbank/.test(((x.baslik || "") + " " + (x.aciklama || x.ozet || "")).toLocaleLowerCase("tr"));
  const tdk = (t) => String(t == null ? "" : t).replace(/\bResmi Gazete/g, "Resmî Gazete"); // özetler sitenin kendi metni (gazete-ic.js ile aynı)
  const m = (t) => e(tdk(t));

  // Bağlantının adı: resmî metin mi, haber mi ziyaretçi dokunmadan bilsin
  function kaynak(u) {
    if (!/^https:\/\//.test(u || "")) return "";
    let h = ""; try { h = new URL(u).hostname.replace(/^www\./, ""); } catch (x) { return ""; }
    const ad = { "resmigazete.gov.tr": "Resmî Gazete metni", "bddk.org.tr": "BDDK metni", "spk.gov.tr": "SPK duyurusu", "tcmb.gov.tr": "TCMB duyurusu", "aa.com.tr": "AA haberi" }[h] || h;
    return `<a href="${Ortak.url(u)}" target="_blank" rel="noopener noreferrer">${e(ad)}&nbsp;↗</a>`;
  }
  const yaprak = (g) => `<time class="yp" datetime="${g}"><i>${AY[gd(g).getUTCMonth()]}</i><b>${gd(g).getUTCDate()}</b><small>${fark(g) === 0 ? "Bugün" : fark(g) === 1 ? "Dün" : HK[gd(g).getUTCDay()]}</small></time>`;
  const gunler = (L, al) => [...new Set(L.map(al))].sort().reverse();
  const yaz = (id, h, n) => { $(id).querySelector(".ic").innerHTML = h; const s = document.querySelector(`#sek a[href="#${id}"] b`); if (s && n != null) s.textContent = n; };
  const ozet = []; // "Öne çıkanlar" adayları: { g, s (bölüm sınıfı), ad, t, id, u }
  let no = 0;

  function sonDakika(J, DUY) {
    const gor = new Set(), L = [].concat((J && J.haberler) || [], (J && J.gecmis) || []).filter((x) => x && x.t && /^https:\/\//.test(x.u || "") && !gor.has(x.id || x.u) && gor.add(x.id || x.u))
      .map((x) => ({ x, z: x.d || x.gor, g: trGun(Date.parse(x.d || x.gor) || 0) })).filter((o) => gecerli(o.g, GUN)).sort((a, b) => (a.z < b.z ? 1 : -1));
    const h = gunler(L, (o) => o.g).map((g) => `<div class="gn">${yaprak(g)}<div>` + L.filter((o) => o.g === g).map(({ x, z }) => {
      const id = "n" + ++no, d = DUY.find((y) => y.url === x.u), canli = Date.parse(x.son) > Date.now(); // resmî duyuruysa tam metni aşağıda
      ozet.push({ g, s: "sd", ad: "Son dakika", t: x.t, id, u: x.u });
      return `<article class="hb" id="${id}"><p class="et">${saat(z)}${canli ? "<em>ŞU AN</em>" : ""}<small>${e(x.s)}${x.n >= 3 ? " · " + Number(x.n) + " kaynak" : ""}</small></p><h3>${m(x.t)}</h3><div class="bg">${d ? `<a href="#${d._id}">Ayrıntısını oku ↓</a>` : kaynak(x.u)}</div></article>`;
    }).join("") + "</div></div>").join("");
    yaz("sondakika", (J ? Ortak.eski("haber", J.guncelleme) : "") + (h || `<p class="bos">${J ? "Son 7 günde son dakika gelişmesi olmadı." : "Son dakika haberleri şu an alınamadı."}</p>`), J ? L.length : "–");
  }

  // Alerts şeridinde akan haberler ve devamı: her grupta en yeni başlıklar. Dosyada haberin metni yok; satıra dokununca kaynağın sayfası açılır.
  function haberler(H) {
    const C = (H && H.cats) || {}, gor = new Set(); let n = 0;
    const h = [["Gündem", "gundem", 12], ["Ekonomi", "ekonomi", 8], ["İş Bankası", "isbank", 5]].map(([ad, k, kac]) => {
      const L = (Array.isArray(C[k]) ? C[k] : []).filter((x) => x && x.t && /^https:\/\//.test(x.u || "") && !(k === "isbank" && Ortak.tikTuzagi(x.t)) && !gor.has(x.u) && gor.add(x.u)).slice(0, kac);
      n += L.length;
      return L.length ? `<div class="hg"><h3>${ad}</h3><ul>` + L.map((x) => {
        const g = trGun(Date.parse(x.d) || 0), z = saat(x.d);
        return `<li><a href="${Ortak.url(x.u)}" target="_blank" rel="noopener noreferrer"><time>${g === bugun || !z ? "" : fark(g) === 1 ? "<i>Dün</i>" : `<i>${gunAd(g)}</i>`}${z}</time><span><b>${e(x.t)}</b><small>${e(x.s)}&nbsp;↗</small></span></a></li>`;
      }).join("") + "</ul></div>" : "";
    }).join("");
    yaz("haberler", (H ? Ortak.eski("haber", H.updated) : "") + (h ? `<div class="hgs">${h}</div>` : `<p class="bos">${H ? "Şu an yeni haber yok." : "Haberler şu an alınamadı."}</p>`) + '<a class="gt" href="haberler.html">Bütün haberler ›</a>', H ? n : "–");
  }

  function resmiGazete(GZ, DUY) {
    const kisa = (x, d) => { // aynı madde kurum duyurularında da varsa metin iki kez yazılmaz
      const id = "n" + ++no;
      return { id, h: `<article class="hb" id="${id}"><h3>${m(x.baslik)}</h3>` + (d ? `<div class="bg"><a href="#${d._id}">Kurum duyurularında oku ↓</a></div>` :
        (x.aciklama ? `<p>${m(x.aciklama)}</p>` : "") + (x.yururluk ? `<p class="ek">Yürürlük: ${m(x.yururluk)}</p>` : "") + `<div class="bg">${kaynak(x.url)}</div>`) + "</article>" };
    };
    const es = (x) => x.url && DUY.find((y) => y.url === x.url);
    let n = 0;
    const h = GZ.map(({ g, j }) => {
      const al = (k) => (Array.isArray(j[k]) ? j[k] : []).filter((x) => x && x.baslik && !banka(x));
      let B = al("bankacilik"); const V = al("vergi"), K = al("kurumsal"); let acik = false;
      if (!B.length && V.length + K.length <= 2) { B = V.concat(K); acik = true; }
      n += B.length + (acik ? 0 : V.length + K.length);
      let s = B.map((x) => { const d = es(x), r = kisa(x, d); ozet.push({ g, s: "rg", ad: "Resmî Gazete", t: x.baslik, id: d ? d._id : r.id, u: x.url }); return r.h; }).join("");
      if (!B.length && j.ozet) s = `<article class="hb"><p>${m(j.ozet)}</p></article>`;
      if (!acik) [["Vergi", V], ["Şirketler", K]].forEach(([ad, L]) => { if (L.length) s += `<details class="dh"><summary>${ad}: ${L.length} madde</summary>${L.map((x) => kisa(x, es(x)).h).join("")}</details>`; });
      return `<div class="gn">${yaprak(g)}<div>${s}<a class="gt" href="gazete.html#${g}">O günün tam özeti ›</a></div></div>`;
    }).join("");
    yaz("resmigazete", h || '<p class="bos">Resmî Gazete özetleri şu an alınamadı.</p>', GZ.length ? n : "–");
  }

  function kurumlar(DUY, geldi) {
    const h = gunler(DUY, (x) => x.tarih).map((g) => `<div class="gn">${yaprak(g)}<div>` + DUY.filter((x) => x.tarih === g).map((x) => {
      ozet.push({ g, s: "kr", ad: x.kurum, t: x.baslik, id: x._id, u: x.url, o: x.onemli });
      return `<article class="hb" id="${x._id}"><p class="et">${m(x.kurum)}${x.onemli ? "<em>ÖNEMLİ</em>" : ""}</p><h3>${m(x.baslik)}</h3>${x.ozet ? `<p>${m(x.ozet)}</p>` : ""}${x.etki ? `<p class="ek">${m(x.etki)}</p>` : ""}<div class="bg">${kaynak(x.url)}</div></article>`;
    }).join("") + "</div></div>").join("");
    yaz("kurumlar", (h || `<p class="bos">${geldi ? "Son 7 günde kurum duyurusu yok." : "Kurum duyuruları şu an alınamadı."}</p>`) + '<a class="gt" href="gazete.html?kurum">Bütün kurum duyuruları ›</a>', geldi ? DUY.length : "–");
  }

  // gundem-veri.js: sitenin kendi dosyası, elle yazılır (cümlelerdeki <b> ve <small> bu yüzden olduğu gibi kalır)
  function elle() {
    const V = window.GundemVeri || {}, Y = (V.YENI || []).filter((x) => gecerli(x[4], YENI_GUN));
    const git = (u) => Ortak.url(u.charAt(0) === "#" ? "index.html" + u : u);
    yaz("yenilikler", Y.map(([s, ad, not, u, g]) => `<div class="gn">${yaprak(g)}<a class="sy" href="${git(u)}"><span aria-hidden="true">${e(s)}</span><span><b>${e(ad)}</b><small>${e(not)}</small></span></a></div>`).join("") || '<p class="bos">Son iki haftada yeni bölüm eklenmedi.</p>', Y.length);
    const O = (V.UST || []).filter((x) => x[4] && fark(x[4]) >= 0 && fark(x[2]) <= 3);
    $("onecikan").hidden = !O.length;
    if (O.length) yaz("onecikan", gunler(O, (x) => x[4]).map((g) => `<div class="gn">${yaprak(g)}<div>` + O.filter((x) => x[4] === g).map(([u, c]) => {
      const dis = /^https:/.test(u); return `<article class="hb"><p>${c.replace(/<b class="gir">.*?<\/b>/g, "").replace(/\s*↗/g, "")}</p><div class="bg"><a href="${dis ? Ortak.url(u) : git(/\.html/.test(u) ? u : "isbank.html#" + u)}"${dis ? ' target="_blank" rel="noopener noreferrer"' : ""}>${dis ? "Kaynağı aç&nbsp;↗" : "Sayfayı aç ›"}</a></div></article>`;
    }).join("") + "</div></div>").join(""));
  }

  // En üstte öne çıkanlar: bugünün başlıkları (en çok dört); üçten azsa son günlerin son dakika ve ÖNEMLİ işaretli haberleriyle tamamlanır. Aynı haber bir kez yazılır.
  function oneCikanlar() {
    const gor = new Set(), tek = (x) => { const k = x.u || x.t; if (gor.has(k)) return false; gor.add(k); return true; };
    const sira = (a, b) => (a.g < b.g ? 1 : a.g > b.g ? -1 : (b.s === "sd") - (a.s === "sd") || !!b.o - !!a.o || (b.s === "kr") - (a.s === "kr"));
    const L = ozet.slice().sort(sira), B = L.filter((x) => fark(x.g) === 0 && tek(x)).slice(0, 4);
    if (B.length < 3) B.push(...L.filter((x) => fark(x.g) > 0 && (x.o || x.s === "sd") && tek(x)).slice(0, 3 - B.length));
    if (!B.length) return;
    $("ozL").innerHTML = B.map((x) => `<li><a href="#${x.id}" class="${x.s}"><span>${m(x.ad)} · ${fark(x.g) === 0 ? "Bugün" : fark(x.g) === 1 ? "Dün" : gunAd(x.g)}</span>${m(x.t)}</a></li>`).join("");
    $("ozet").hidden = false;
  }

  // Sayfa içi bağlantılar geçmişe yazılmaz: telefonun geri tuşu tek dokunuşta ana sayfaya döner
  document.addEventListener("click", (ev) => {
    const a = ev.target.closest('.gdm a[href^="#"]'); if (!a || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
    const h = $(a.getAttribute("href").slice(1)); if (!h) return;
    ev.preventDefault();
    const d = h.closest("details"); if (d) d.open = true;
    h.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    h.tabIndex = -1; h.focus({ preventScroll: true });
    if (h.classList.contains("hb")) { h.classList.remove("parla"); void h.offsetWidth; h.classList.add("parla"); }
  });
  // Ekrandaki bölüm seçicide altı çizili durur
  function izle() {
    const S = [...document.querySelectorAll("#sek a")], B = S.map((a) => $(a.hash.slice(1)));
    let bekle = false;
    const bak = () => { bekle = false; let k = -1; B.forEach((b, i) => { if (b.getBoundingClientRect().top < innerHeight * .4) k = i; }); S.forEach((a, i) => { a.classList.toggle("on", i === k); if (i === k) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); }); };
    addEventListener("scroll", () => { if (!bekle) { bekle = true; requestAnimationFrame(bak); } }, { passive: true }); bak();
  }

  async function yukle() {
    $("hata").innerHTML = ""; $("izg").hidden = false; $("ozet").hidden = true; ozet.length = 0;
    const al = (u) => Ortak.json(u).catch(() => null);
    const [SD, H, D, I] = await Promise.all([al("data/son_dakika.json"), al("data/haberler.json"), al("gazete/duyurular.json"), al("gazete/index.json")]);
    const G = (Array.isArray(I) ? I : []).filter((g) => gecerli(g, GUN)).sort().reverse();
    const GZ = (await Promise.all(G.map((g) => al("gazete/" + g + ".json").then((j) => ({ g, j }))))).filter((x) => x.j);
    if (!SD && !H && !D && !GZ.length) { $("izg").hidden = true; Ortak.hata("hata", { ne: "Gündem", tekrar: yukle }); return; }
    const DUY = ((D && D.duyurular) || []).filter((x) => x && x.baslik && gecerli(x.tarih, GUN) && !banka(x)).sort((a, b) => (a.tarih < b.tarih ? 1 : a.tarih > b.tarih ? -1 : !!b.onemli - !!a.onemli));
    DUY.forEach((x) => { x._id = "n" + ++no; });
    sonDakika(SD, DUY); haberler(H); resmiGazete(GZ, DUY); kurumlar(DUY, !!D); elle(); oneCikanlar();
  }
  $("bugunAd").textContent = gunAd(bugun) + " " + bugun.slice(0, 4) + " " + HF[gd(bugun).getUTCDay()];
  // Alerts şeridinden gelen (#haberler) doğruca o bölümü görür; üstteki bölümler sonradan dolduğu için kaydırma yüklemeden sonra yapılır
  yukle().then(() => { const b = /^#(sondakika|haberler|resmigazete|kurumlar|yenilikler)$/.test(location.hash) && $(location.hash.slice(1)); if (b) b.scrollIntoView({ block: "start" }); izle(); });
})();
