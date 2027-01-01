// Kaynaklar: [bölüm, ad, neye bakılır, adres, giriş notu, kimler için]. Firma adı/sorgu yok; herkese açık resmî adresler, tarafsız açıklama.
// "Kimler için" etiketleri üstteki profil düğmelerini besler: hepsi = her firma; tuzel, sahis, esnaf, ciftci, kobi, ihracatci, nakliye, insaat, deniz, enerji
const GRUP = [
  ["ilan", "📜 Resmî ilanlar", "konkordato, iflas, icra satışı ve kamu ihalesi ilanları; çoğunda firma adıyla aranır", "var(--s-red)"],
  ["kurum", "🏢 Kurum siteleri", "kurumların ana sayfaları; aradığın sorgu bu sayfada yoksa buradan başla", "var(--s-blue)"],
  ["yasak", "🚫 Yasaklılar ve kararlar", "kamu ihale yasağı ve malvarlığı dondurma; adı resmî listelerde geçiyor mu", "var(--s-orange)"],
  ["sicil", "🏛️ Sicil ve kimlik", "kuruluş, ortaklar, yetkililer ve vergi kaydı", "var(--s-purple)"],
  ["belge", "🧾 Belge doğrulama", "firmanın getirdiği belge gerçek mi: barkod ya da doğrulama koduyla", "var(--s-teal)"],
  ["yetki", "🎖️ Yetki ve lisanslar", "sektörüne göre izin, belge, lisans ve üyelik", "var(--s-yellow)"],
  ["finans", "📊 Finansal yetki ve denetim", "halka açık şirket bilgisi, bağımsız denetim, çek geçmişi ve finans kuruluşu izinleri", "var(--s-green)"],
];
const PROFIL = [
  ["hepsi", "🏷️", "Hepsi"], ["tuzel", "🏢", "Şirket (tüzel kişi)"], ["sahis", "👤", "Şahıs firması"], ["esnaf", "🔧", "Esnaf"], ["ciftci", "🌾", "Çiftçi"],
  ["kobi", "🏪", "KOBİ"], ["ihracatci", "🚢", "İhracatçı"], ["nakliye", "🚛", "Nakliyeci"], ["insaat", "🏗️", "İnşaatçı"], ["deniz", "⚓", "Denizcilik"], ["enerji", "⚡", "Enerji"],
];
// Profil notu: o profilde özellikle nereye bakılır (bilgi, yorum değil)
const PROFIL_NOT = {
  sahis: "Şahıs firmasında sicil kaydı gerçek kişinin adına olur; Ticaret Sicil Gazetesi ve vergi kaydı yine geçerlidir.",
  esnaf: "Esnafın sicil kaydı ESBİS'te tutulur; kayıt yalnızca esnafın kendisi ve odalar tarafından görülebildiği için bu sayfada bağlantısı yok. Belgesini doğrulamak için e-Devlet belge doğrulama kullanılır.",
  ciftci: "Çiftçi Kayıt Sistemi (ÇKS) belgesi çiftçinin kendisi tarafından e-Devlet'ten alınır; getirdiği belge e-Devlet belge doğrulama ile kontrol edilir. Ticaret borsası kaydı için TOBB.",
  kobi: "KOBİ beyannamesi ve KOSGEB kaydı firmanın kendisine görünür; dışarıdan bakılabilen kaynaklar sicil, ilan ve belge doğrulamadır.",
};
const KAYNAK = [
  ["ilan", "ilan.gov.tr · Konkordato ve mühlet ilanları", "İİK 288 kapsamındaki geçici ve kesin mühlet, alacaklılara çağrı ve tasdik ilanları. Sayfadaki arama kutusuna unvan yazılır; yayın süresi biten ilanlar sitede görünmeyebilir.", "https://www.ilan.gov.tr/ilan/kategori/49/konkordato-ve-muhlet-iik-288inci-md-", "", ["hepsi"]],
  ["ilan", "ilan.gov.tr · İflas ve tasfiye ilanları", "İflasın açılması, alacak kaydı ve sıra cetveli ilanları.", "https://www.ilan.gov.tr/ilan/kategori/50/iflas-ve-tasfiye-ilanlari", "", ["hepsi"]],
  ["ilan", "Resmî Gazete", "Kanun, karar ve yönetmelikler; ilan bölümünde yargı ve artırma-eksiltme ilanları. Arşivden tarihe göre bakılır.", "https://www.resmigazete.gov.tr/", "", ["hepsi"]],
  ["ilan", "UYAP e-Satış", "İcra ve iflas müdürlüklerinin satışa çıkardığı taşınır ve taşınmazlar; firmanın malları satışta mı.", "https://esatis.uyap.gov.tr/", "e-Devlet ya da SMS ile giriş", ["hepsi"]],
  ["ilan", "EKAP · İhale sonuç ilanları", "Firma hangi kamu ihalelerini almış; kamu müşterisi var mı.", "https://ekap.kik.gov.tr/ekap/ortak/ksp/kspsonucilaniarama.aspx", "", ["tuzel", "sahis", "kobi", "insaat", "nakliye"]],
  ["yasak", "EKAP · Kamu ihale yasaklıları", "Kamu ihalelerinden yasaklanan firma ve kişiler; unvan ya da vergi no ile sorgulanır.", "https://ekapv2.kik.gov.tr/sorgulamalar/yasak-sorgulama", "", ["hepsi"]],
  ["yasak", "MASAK · Malvarlığı dondurma kararları", "Bakanlar Kurulu ve Cumhurbaşkanı kararıyla malvarlığı dondurulanlara ilişkin resmî liste.", "https://masak.hmb.gov.tr/bkk-ile-malvarliklari-dondurulanlar", "", ["hepsi"]],
  ["sicil", "Ticaret Sicil Gazetesi", "Kuruluş, sermaye, ortak, adres, yetkili değişikliği ve tasfiye ilanları.", "https://www.ticaretsicil.gov.tr/view/hizlierisim/ilangoruntuleme.php", "ücretsiz üyelik ya da e-Devlet girişi", ["tuzel", "sahis", "kobi", "ihracatci", "nakliye", "insaat", "deniz", "enerji"]],
  ["sicil", "GİB · Vergi kimlik numarası doğrulama", "Firmanın verdiği vergi no ile unvanı ve bağlı vergi dairesi eşleşiyor mu.", "https://dijital.gib.gov.tr/portal/vkndogrulama", "Dijital Vergi Dairesi şifresi ya da e-Devlet girişi", ["hepsi"]],
  ["finans", "KAP · Kamuyu Aydınlatma Platformu", "Borsada işlem gören şirketse: özel durum açıklamaları, finansal tablolar, ortaklık yapısı.", "https://www.kap.org.tr/tr/bist-sirketler", "", ["tuzel"]],
  ["belge", "GİB · e-Belge doğrulama", "Firmanın kestiği e-Fatura ya da e-Arşiv fatura gerçek mi.", "https://dijital.gib.gov.tr/dogrulamalar/eBelgeDogrulama", "", ["hepsi"]],
  ["belge", "GİB · e-Vergi levhası sorgulama / doğrulama", "Firmanın verdiği vergi levhası gerçek mi; giriş yapınca doğrudan levha sorgulama ekranı açılır.", "https://dijital.gib.gov.tr/portal/login?redirectUrl=eVergiLevhasiSorgulamaDogrulama", "Dijital Vergi Dairesi şifresi ya da e-Devlet girişi", ["hepsi"]],
  ["belge", "GİB · Mükellefiyet yazısı / borç durum yazısı doğrulama", "Firmanın verdiği mükellefiyet ya da vergi borcu durum yazısı gerçek mi: vergi no, dilekçe no ve güvenlik koduyla.", "https://dijital.gib.gov.tr/dogrulamalar/mukellefiyetDogrulama", "", ["hepsi"]],
  ["belge", "GİB · Dijital / İnteraktif Vergi Dairesi belge doğrulama", "Vergi dairesinden alınmış belge gerçek mi: belgedeki doğrulama koduyla.", "https://dijital.gib.gov.tr/dogrulamalar/ivdBelgeDogrulama", "", ["hepsi"]],
  ["belge", "GİB · Gerçek faydalanıcı durumu gösterir belge doğrulama", "Firmanın gerçek faydalanıcısını gösteren GİB belgesi gerçek mi: vergi no ve belge doğrulama koduyla.", "https://dijital.gib.gov.tr/dogrulamalar/gercekFaydalaniciBelgeDogrulama", "", ["tuzel"]],
  ["belge", "GİB · Alındı belgesi doğrulama", "Beyanname ya da bildirimin GİB'e verildiğini gösteren alındı belgesi gerçek mi. Açılan sayfada Doğrulamalar başlığının altından seçilir.", "https://dijital.gib.gov.tr/", "", ["hepsi"]],
  ["belge", "SGK · Tescil ve hizmet dökümü doğrulama", "Firmanın verdiği SGK tescil ya da hizmet dökümü belgesi gerçek mi: belgedeki PDF kodu ve güvenlik koduyla doğrulanır; giriş gerekmez.", "https://uyg.sgk.gov.tr/SGKHizmetDokumuDogrulamaWEB/", "", ["hepsi"]],
  ["belge", "e-Devlet · Belge doğrulama (SGK borcu yoktur dâhil)", "e-Devlet'ten alınmış barkodlu her belge burada doğrulanır: SGK borcu yoktur belgesi, nakliyecinin K1/L2/R2 yetki belgesi, ÇKS, oda kaydı, faaliyet belgesi… Bu belgeleri firma kendi e-Devlet'inden barkodlu alır; belgedeki barkod numarası yazılır, giriş gerekmez.", "https://www.turkiye.gov.tr/belge-dogrulama", "", ["hepsi"]],
  ["finans", "Findeks · Karekodlu Çek Raporu", "Çekteki karekodu Findeks Mobil ile okutarak keşidecinin çek ödeme geçmişi ve çekin durumu.", "https://www.findeks.com/urunler/karekodlu-cek-raporu", "Findeks üyeliği", ["hepsi"]],
  ["finans", "BDDK · Bankacılık Düzenleme ve Denetleme Kurumu", "Bankalar ve BDDK'nın izin verdiği finansal kuruluşlar (finansal kiralama, faktoring, finansman şirketleri vb.); firma izinli bir kuruluş mu, kurum listelerinden bakılır.", "https://www.bddk.org.tr/", "", ["tuzel"]],
  ["finans", "SPK · Sermaye Piyasası Kurulu", "Sermaye piyasası kurumları, faaliyet izinleri, haftalık bülten ve duyurular.", "https://spk.gov.tr/", "", ["tuzel"]],
  ["finans", "TCMB · Türkiye Cumhuriyet Merkez Bankası", "Ödeme ve elektronik para kuruluşları, finansal istatistikler ve düzenlemeler.", "https://www.tcmb.gov.tr/", "", ["tuzel"]],
  ["finans", "KGK · Bağımsız denetim kuruluşu sicili", "Mali tabloları denetleyen kuruluş KGK'nın resmî sicilinde kayıtlı mı.", "https://www.kgk.gov.tr/DynamicContentDetail/5217/Bag%CC%86%C4%B1ms%C4%B1z-Denetim-Kurulus%CC%A7u-Resmi-Sicili", "", ["tuzel"]],
  ["yetki", "Türk Patent · Marka araştırma", "Firmanın marka başvuru ve tescilleri; \"Firma Adı\" alanına yazılır.", "https://www.turkpatent.gov.tr/arastirma-yap", "", ["tuzel", "sahis", "kobi", "ihracatci"]],
  ["yetki", "TSE · Belgeli firma arama", "Firmanın TSE belgeleri var mı, geçerli mi; firma adıyla aranır.", "https://basvuruportal.tse.org.tr/genel/firmaarama.aspx", "", ["tuzel", "sahis", "kobi", "ihracatci", "insaat"]],
  ["yetki", "TİM · İhracatçı birliği üyeliği", "Firmanın hangi ihracatçı birliğine üye olduğu; vergi no ile sorgulanır.", "https://tim.org.tr/tr/uyelik-sorgulama", "", ["ihracatci"]],
  ["yetki", "TİM · İlk 1000 İhracatçı", "Türkiye'nin ilk 1000 ihracatçısı listesi (2025 araştırması).", "https://tim.org.tr/tr/turkiyenin-ilk-1000-ihracatci-arastirmasi-2025", "", ["ihracatci"]],
  ["yetki", "ÇŞB · Müteahhit bilgileri sorgulama", "Müteahhidin yetki belge grubu ve belge durumu; yetki belge no, vergi no ya da TC kimlik no ile sorgulanır, giriş gerekmez.", "https://www.turkiye.gov.tr/csb-muteahhit-bilgileri-sorgulama", "", ["insaat"]],
  ["yetki", "Tarım ve Orman · Onaylı ve kayıtlı gıda işletmeleri", "Gıda üreten ya da işleyen firma Bakanlığın kayıtlı/onaylı işletmeleri arasında mı; Bakanlığın sorgu ekranından bakılır.", "https://ggbs.tarim.gov.tr/cis/servlet/StartCISPage?PAGEURL=/FSIS/ggbs.onayliIsletmeSorgu.html&POPUPTITLE=AnaMenu", "", ["ciftci", "tuzel", "sahis", "kobi"]],
  ["yetki", "EPDK", "Elektrik, doğal gaz, petrol ve LPG lisans sahipleri; lisans sorgulama site menüsünde.", "https://www.epdk.gov.tr/", "", ["enerji"]],
  ["yetki", "Equasis · Gemi bilgileri", "IMO numarasıyla gemi, sahiplik ve denetim geçmişi.", "https://www.equasis.org/EquasisWeb/public/HomePage", "ücretsiz üyelik", ["deniz"]],
  ["yetki", "İMEAK Deniz Ticaret Odası", "Denizcilik firmalarının oda kaydı ve üye bilgileri.", "https://www.denizticaretodasi.org.tr/", "", ["deniz"]],
  ["kurum", "e-Devlet Kapısı", "Kurumların sorgu ve belge hizmetleri tek kapıdan.", "https://www.turkiye.gov.tr/", "e-Devlet girişi", ["hepsi"]],
  ["kurum", "ilan.gov.tr", "Resmî ilanların tamamı: emlak, icra, ihale, tebligat, iflas.", "https://www.ilan.gov.tr/", "", ["hepsi"]],
  ["kurum", "TOBB", "Oda ve borsa üyeliği, kapasite raporu ve sanayi veritabanı; çiftçi için ticaret borsası kaydı.", "https://www.tobb.org.tr/", "", ["tuzel", "sahis", "kobi", "ciftci", "ihracatci"]],
  ["kurum", "MASAK · Mali Suçları Araştırma Kurulu", "Suç gelirlerinin aklanması ve terörün finansmanıyla mücadele: mevzuat, yükümlülükler ve duyurular.", "https://masak.hmb.gov.tr/", "", ["hepsi"]],
  ["kurum", "EKAP (yeni sürüm)", "Elektronik Kamu Alımları Platformu'nun yeni sitesi: ihaleler, duyurular ve sorgular.", "https://ekapv2.kik.gov.tr/", "", ["tuzel", "sahis", "kobi", "insaat", "nakliye"]],
];
const esc = Ortak.esc; // ortak.js
// Türkçe harf ve büyük/küçük farkı gözetmeden arama
const sade = (t) => String(t).toLocaleLowerCase("tr").replace(/[çğıöşüâî]/g, (h) => ({ ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i" })[h]);
// Sık aranan kısaltma ve eş anlamlar: aranan kelime bunlardan biriyse karşılığı da aranır
const ES = { sgk: "sosyal guvenlik", ssk: "sgk", vkn: "vergi", levha: "vergi levhasi", icra: "e-satis", ihale: "ekap", yasakli: "yasak", mersis: "ticaret sicil", gazete: "resmi gazete", cek: "findeks", denetim: "kgk", borsa: "kap", ihracat: "tim", marka: "patent", insaat: "muteahhit", muteahhit: "muteahhit", gida: "gida", gemi: "equasis", enerji: "epdk" };
const AZ = (a, b) => a[1].localeCompare(b[1], "tr");
const sec = "hepsi"; // bölüm düğmeleri kalktı: liste hep bütün bölümleri sırayla gösterir
const kart = (k, q, et) => {
  const vurgu = (t) => { let h = esc(t); if (!q) return h; q.forEach((w) => { if (w.length < 2) return; const s = sade(t); let out = "", i = 0, j; const ham = t; while ((j = sade(ham).indexOf(w, i)) >= 0) { out += esc(ham.slice(i, j)) + "<mark>" + esc(ham.slice(j, j + w.length)) + "</mark>"; i = j + w.length; } h = i ? out + esc(ham.slice(i)) : h; }); return h; };
  const g = GRUP.find((x) => x[0] === k[0]);
  return `<div class="ky"><div><b>${q ? vurgu(k[1]) : esc(k[1])}</b><p>${q ? vurgu(k[2]) : esc(k[2])}</p>${k[4] ? `<span class="gir">🔐 ${esc(k[4])}</span>` : ""}${q || et ? `<span class="grpEt" style="display:block;--c:${g[3]}">${esc(g[1])}</span>` : ""}</div><a class="git" href="${esc(k[3])}" target="_blank" rel="noopener">Aç ↗</a></div>`;
};
function ciz() {
  const ham = document.getElementById("ara").value.trim(), q = sade(ham).split(/\s+/).filter(Boolean);
  document.getElementById("araSil").hidden = !ham;

  const L = document.getElementById("liste");
  if (q.length && kay.value) kay.value = "";
  if (kay.value) {
    const k = KAYNAK.find((x) => x[1] === kay.value);
    if (k) { L.innerHTML = `<p class="sonuc">Seçilen kaynak · listeye dönmek için “Tüm kaynaklar”</p>` + kart(k, null, 1); return; }
  }
  if (q.length) {
    const genis = q.map((w) => [w, ...(ES[w] ? [ES[w]] : [])]);
    const S = KAYNAK.filter((k) => { const metin = sade(k[1] + " " + k[2] + " " + (GRUP.find((g) => g[0] === k[0]) || [])[1]); return genis.every((ws) => ws.some((w) => metin.includes(w))); });
    L.innerHTML = S.length ? `<p class="sonuc">“${esc(ham)}” için ${S.length} kaynak</p>` + S.map((k) => kart(k, q)).join("")
      : `<div class="bos">“${esc(ham)}” ile eşleşen kaynak yok.<br>Aradığın sorgu burada yoksa kurumun ana sayfasından başlayabilirsin.<br><button type="button" data-g="kurum">🏢 Kurum siteleri</button></div>`;
    return;
  }
  if (sec === "hepsi") {
    L.innerHTML = GRUP.map(([g, bas, alt]) => `<h2 id="${g}">${esc(bas)}<small>${esc(alt)}</small></h2>` + KAYNAK.filter((k) => k[0] === g).map((k) => kart(k)).join("")).join("");
    return;
  }
  const [g, bas, alt] = GRUP.find((x) => x[0] === sec);
  L.innerHTML = `<h2 id="${g}">${esc(bas)}<small>${esc(alt)}</small></h2>` + KAYNAK.filter((k) => k[0] === g).map((k) => kart(k)).join("");
}
// Bölüme git: aramayı ve seçimi temizler, listede o bölümün başlığına kayar (ör. "Kurum siteleri" önerisi, eski #bolum adresleri)
function bolum(g, anlik) {
  document.getElementById("ara").value = ""; kay.value = ""; ciz();
  const h = document.getElementById(g); if (!h) return;
  const ust = document.querySelector(".ust");
  window.scrollTo({ top: h.getBoundingClientRect().top + scrollY - ust.offsetHeight - 8, behavior: anlik ? "auto" : "smooth" });
}
document.addEventListener("click", (e) => { const b = e.target.closest("[data-g]"); if (b) bolum(b.dataset.g); });
document.getElementById("ara").addEventListener("input", ciz);
// "Tüm kaynaklar": Haberler'deki gibi arama kutusunun yanında, kaynak adları A'dan Z'ye; seçilen kaynağın kartı açılır
const ara = document.getElementById("ara"), kay = document.getElementById("kay");
kay.innerHTML = `<option value="">Tüm kaynaklar</option>` + [...KAYNAK].sort(AZ).map((k) => `<option value="${esc(k[1])}">${esc(k[1])}</option>`).join("");
kay.addEventListener("change", () => { ara.value = ""; ciz(); if (kay.value) document.getElementById("liste").scrollIntoView({ block: "nearest" }); });
// Arama kutusunda örnekler sırayla yazılıp silinir (ne aranabileceği görünsün); kutuya dokununca ya da yazınca durur
(() => {
  const ORN = ["konkordato", "iflas", "vergi levhası", "SGK borcu yoktur", "ihale yasaklı", "icra", "marka", "müteahhit", "karekodlu çek", "e-Fatura", "ihracatçı", "Ticaret Sicil Gazetesi"]; // her biri aramada sonuç verir
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { ara.placeholder = "Ara: " + ORN.slice(0, 4).join(", ") + "…"; return; }
  let i = 0, n = 0, sil = false, bekle = 0;
  setInterval(() => {
    if (document.activeElement === ara || ara.value) { ara.placeholder = "Ne arıyorsun? ör. konkordato"; return; }
    if (bekle) { bekle--; return; }
    const w = ORN[i];
    n += sil ? -1 : 1;
    if (n >= w.length) { sil = true; bekle = 18; }
    else if (n <= 0) { sil = false; i = (i + 1) % ORN.length; bekle = 3; }
    ara.placeholder = w.slice(0, Math.max(0, n)) + (sil || n >= w.length ? "" : "▏");
  }, 70);
})();
document.getElementById("araSil").onclick = () => { const i = document.getElementById("ara"); i.value = ""; ciz(); i.focus(); };
ciz();
{ const g = (location.hash || "").slice(1); if (GRUP.some((x) => x[0] === g)) setTimeout(() => bolum(g, 1), 300); } // eski #bölüm adresleri o başlığa kayar
