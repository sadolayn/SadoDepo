// İş Bankası soru havuzu: Günün sorusu, Batak MaxiPuan sorusu ve Oyunlar giriş sorusu ortak kullanır
// Format (ISQ içinde): [soru, şıklar, doğru şık indeksi, son geçerlilik tarihi ("" = süresiz), konu, eklenme tarihi (yeni rozeti için), açıklama, kaynak anahtarı]
// Aşağıya yazarken: [soru, şıklar, doğru şık indeksi, "son geçerlilik", "kısa açıklama", "kaynak"]; konu ile eklenme tarihini K(...) ekler.
// Açıklama (28 Aralık 2026): cevap verilince Günün sorusu'nda görünür. Tek kısa cümle; yalnızca kaynağın sayfasında yazan bilgi. Kaynak anahtarı ISQ_KAYNAK'ta
// olmalı; yeni sayfa için oraya satır eklenir. Kaynakta bulunamayan soruda açıklama boş bırakılır (uydurulmaz).
// Sorular konu konu yazılır; Günün sorusu her gün bunları karıştırır ve aynı konuyu art arda getirmez.
// İzmir Şubesi 12 Temmuz 1925'te açıldı; yıl sayısı bugüne göre hesaplanır
function izmirQ() {
  const t = new Date();
  let y = t.getFullYear() - 1925;
  if (t < new Date(t.getFullYear(), 6, 12)) y--;
  return ["İş Bankası İzmir Şubesi kaç yıldır hizmet veriyor? (" + t.toLocaleDateString("tr-TR") + " itibarıyla)", [(y - 25) + " yıl", (y - 10) + " yıl", y + " yıl", (y + 6) + " yıl"], 2];
}
// Bir grup soruya konu (ve istenirse eklenme tarihi) yazar
function K(konu, liste, eklendi) {
  return liste.map((q) => { const x = q.slice(0, 3); x[3] = q[3] || ""; x[4] = konu; if (eklendi) x[5] = eklendi; if (q[4]) { x[6] = q[4]; x[7] = q[5] || ""; } return x; });
}
const ISQ_KONU = {
  tarih: "🏛️ Tarihçe",
  kart: "💳 Maximum, kartlar ve ürünler",
  iscep: "📲 İşCep ve dijital",
  black: "🖤 İş Black ve Maximiles Black",
  matik: "🏧 Bankamatik ve Gişematik",
  kurum: "🏆 Ödüller, iştirakler ve kurum",
};
// Açıklamaların kaynakları: anahtar → [görünen ad, adres]. Adres boşsa yalnızca ad yazılır.
const ISQ_KAYNAK = {
  gunler: ["İş Bankası · O Günlerden Bugünlere", "https://www.isbank.com.tr/bankamizi-taniyin/o-gunlerden-bugunlere"],
  ilkler: ["İş Bankası · İlklerimiz", "https://www.isbank.com.tr/bankamizi-taniyin/ilklerimiz"],
  yuzyil: ["Patronlar Dünyası · 100 yıllık öykü", "https://www.patronlardunyasi.com/250-bin-lira-ile-kurulan-is-bankasinin-100-yillik-oykusu"],
  rapor: ["İş Bankası · 2024 Entegre Faaliyet Raporu", "https://www.isbank.com.tr/contentmanagement/IsbankSurdurulebilirlik/pdf/EFR2024.pdf"],
  rapor11: ["İş Bankası · 2011 Faaliyet Raporu", "https://gorsel.isbank.com.tr/ir/annual/2011/tr/m-1-4.html"],
  ortak: ["İş Bankası · Ortaklık Yapısı", "https://www.isbank.com.tr/bankamizi-taniyin/ortaklik-yapisi"],
  muze: ["İş Bankası · İktisadi Bağımsızlık Müzesi", "https://www.isbank.com.tr/bankamizi-taniyin/turkiye-is-bankasi-iktisadi-bagimsizlik-muzesi"],
  girisim: ["İş Bankası · Kuruluştan bugüne iştirakler", "https://www.isbank.com.tr/bankamizi-taniyin/gazi-mustafa-kemal-ataturkun-kurucu-celal-bayarin-es-kurucu-oldugu-bir-girisim-turkiye-is-bankasi"],
  itibar: ["Sakarya Üniversitesi · İtibar-ı Millî Bankası çalışması", "https://acikerisim.sakarya.edu.tr/handle/20.500.12619/100702"],
  kumbara: ["Milliyet arşivi · İş Bankası Tarihi", "https://core.ac.uk/download/95045795.pdf"],
  yayin: ["İş Bankası · Kültür Yayınları", "https://www.isbank.com.tr/bankamizi-taniyin/kultur-yayinlari"],
  parakod: ["İş Bankası · Parakod duyurusu", "https://www.isbank.com.tr/bankamizi-taniyin/is-bankasindan-odeme-sistemlerinde-devrim-yaratacak-uygulama-parakod"],
  maxipuan: ["Maximum · MaxiPuan", "https://www.maximum.com.tr/maxipuan"],
  sticker: ["İş Bankası · MaxSticker", "https://www.isbank.com.tr/maxsticker-kart"],
  saat: ["İş Bankası · Akıllı saat ile ödeme", "https://www.isbank.com.tr/iscep-akilli-saat-ile-odeme"],
  samsung: ["İş Bankası · Maximum'la saatten ödeme", "https://www.isbank.com.tr/bankamizi-taniyin/maximum-karttan-samsung-akilli-saat-ile-odeme-yapma-kolayligi"],
  dijital: ["İş Bankası · Dijital Kullanım", "https://www.isbank.com.tr/dijital-kullanim"],
  on: ["İş Bankası · ON Kredi Kartı duyurusu", "https://www.isbank.com.tr/bankamizi-taniyin/is-bankasi-ile-burgan-banktan-is-birligi-on-kredi-karti-maximum-ekosistemine-katildi"],
  imece: ["İş Bankası · İmece Kart", "https://www.isbank.com.tr/is-ticari/imece-kart"],
  mmobil: ["İş Bankası · Maximum Mobil", "https://www.isbank.com.tr/bankamizi-taniyin/maximum-mobil-daha-sade-hizli-kisisel"],
  ekhesap: ["İş Bankası · Ek Hesap", "https://www.isbank.com.tr/ek-hesap"],
  bddk: ["CNBC-e · BDDK'nin 19 Kasım 2026 kararı", "https://www.cnbce.com/haberler/bddk-kredi-karti-asgari-odeme-oranlarini-yeniden-belirledi-h42288"],
  odul26: ["İş Bankası · 2026 ödül duyurusu", "https://www.isbank.com.tr/bankamizi-taniyin/iscepe-artarda-4kez-dunyanin-en-iyi-bireysel-mobil-bankacilik-uygulamasi-odulu"],
  odul25: ["İş Bankası · 2025 ödül duyurusu", "https://www.isbank.com.tr/bankamizi-taniyin/iscep-ucuncu-kez-dunyanin-en-iyi-mobil-bankacilik-uygulamasi-secildi"],
  odul23: ["İş Bankası · 2023 ödül duyurusu", "https://www.isbank.com.tr/bankamizi-taniyin/dunyanin-en-iyi-mobil-bankacilik-uygulamasi-iscep"],
  musteri: ["İş Bankası · Müşteri Olmak İstiyorum", "https://www.isbank.com.tr/musteri-olmak-istiyorum"],
  acik: ["İş Bankası · Açık Bankacılık", "https://www.isbank.com.tr/acik-bankacilik"],
  edevlet: ["İş Bankası · e-Devlet Kapısı", "https://www.isbank.com.tr/e-devlet-kapisi"],
  gecis: ["İş Bankası · Şifresiz geçiş duyurusu", "https://www.isbank.com.tr/bankamizi-taniyin/is-bankasi-musterileri-artik-iscepten-anadolu-hayat-emeklilik-ve-anadolu-sigortaya-sifresiz-gecis-yapabiliyor"],
  iste: ["İş Bankası · Ödeme İste duyurusu", "https://www.isbank.com.tr/bankamizi-taniyin/odeme-almanin-yeni-yolu-odeme-iste-iscepte"],
  kolay: ["İş Bankası · Kolay Adres", "https://www.isbank.com.tr/kolay-adres"],
  maxi: ["İş Bankası · Maxi", "https://www.isbank.com.tr/maxi"],
  findeks: ["İş Bankası · Kredi Risk Raporu", "https://www.isbank.com.tr/kredi-risk-raporu"],
  wu: ["İş Bankası · Western Union", "https://www.isbank.com.tr/western-union"],
  osym: ["İş Bankası · ÖSYM ödemeleri", "https://www.isbank.com.tr/osym-odemeleri"],
  on10: ["Capital · İşCep 10 yaşında (2017)", "https://www.capital.com.tr/sektorler/teknoloji/iscep-10-yasinda"],
  sunum: ["İş Bankası · Yatırımcı Sunumu, Eylül 2026", "https://www.isbank.com.tr/contentmanagement/IsbankInvestorDocuments/pdf/YatirimciSunumu.pdf"],
  visa: ["İş Bankası · Visa ile yurt dışı para transferi", "https://www.isbank.com.tr/visa-ile-yurt-disi-para-transferi"],
  temassiz: ["İş Bankası · Mobil temassız ödeme", "https://www.isbank.com.tr/iscep-mobil-temassiz-odeme"],
  kiz: ["İş Bankası · Girişimci Kız Çocukları Hesabı", "https://www.isbank.com.tr/girisimci-kiz-cocuklari-hesabi"],
  koruma: ["İş Bankası · Antivirüs ve Gelen Arama Bilgilendirme", "https://www.isbank.com.tr/antivirus-ve-gelen-arama-bilgilendirme"],
  seyahat: ["İş Bankası · İşCep Seyahatim", "https://www.isbank.com.tr/iscep-seyahatim"],
  isplus: ["İş Bankası · İş Plus", "https://www.isbank.com.tr/isplus"],
  iscep: ["İş Bankası · İşCep", "https://www.isbank.com.tr/iscep"],
  uyg: ["İşCep uygulaması", ""],
  aracim: ["İş Bankası · İşCep Aracım", "https://www.isbank.com.tr/iscep-aracim"],
  evim: ["İş Bankası · İşCep Evim", "https://www.isbank.com.tr/iscep-evim"],
  ailem: ["İş Bankası · İşCep Ailem", "https://www.isbank.com.tr/iscep-ailem"],
  black: ["İş Bankası · İş Black", "https://www.isbank.com.tr/is-black"],
  blackay: ["İş Bankası · İş Black Ayrıcalıkları", "https://www.isbank.com.tr/kampanyalar/is-black-ayricaliklari"],
  kultur: ["İş Bankası · Kültür ve sanat ayrıcalığı", "https://www.isbank.com.tr/kampanyalar/is-black-kultur-ve-sanat-harcamalarinizda-indirim-ayricaliklari"],
  uzman: ["İş Bankası · İş Portföy uzman desteği", "https://www.isbank.com.tr/kampanyalar/is-black-is-portfoyden-uzman-destegi"],
  swift: ["İş Bankası · Yurt dışına para transferi ayrıcalığı", "https://www.isbank.com.tr/kampanyalar/yurt-disina-para-transferi-ayricaligi"],
  mblack: ["İş Bankası · Maximiles Black", "https://www.isbank.com.tr/maximiles-black"],
  mblack2: ["Maximiles · Maximiles Black", "https://www.maximiles.com.tr/maximilesblack-kart-nedir"],
  erbil: ["İş Bankası · Bankamatik haberi", "https://www.isbank.com.tr/bankamizi-taniyin/irak-ve-gurcistandaki-is-bankasi-musterileri-de-bankamatik-kullaniyor"],
  matik: ["İş Bankası · Bankamatik", "https://www.isbank.com.tr/bankamatik"],
  cepmatik: ["İş Bankası · İşCepmatik duyurusu", "https://www.isbank.com.tr/bankamizi-taniyin/is-bankasindan-onemli-bir-yenilik-iscepmatik"],
  vapur: ["İş Bankası · İş Vapur", "https://www.isbank.com.tr/is-vapur"],
  vapur2: ["İş Bankası · İş Vapur duyurusu", "https://www.isbank.com.tr/bankamizi-taniyin/is-bankasindan-yuzen-sube-is-vapur-hizmete-acildi"],
  tarim56: ["İş Bankası · 25 Ağustos 2025 duyurusu", "https://www.isbank.com.tr/bankamizi-taniyin/turkiye-is-bankasi-ikinci-yuzyilinda"],
  banker: ["İş Bankası · The Banker ödülü, 2026", "https://www.isbank.com.tr/bankamizi-taniyin/is-bankasina-the-banker-dan-acik-bankacilik-odulu"],
  banker24: ["İş Bankası · The Banker ödülü, 2024", "https://www.isbank.com.tr/bankamizi-taniyin/is-bankasina-the-bankerdan-yilin-bankasi-odulu"],
  euromoney: ["İş Bankası · Euromoney ödülü, 2026", "https://www.isbank.com.tr/bankamizi-taniyin/is-bankasi-orta-ve-dogu-avrupanin-en-iyi-dijital-bankasi-secildi"],
  onder: ["İş Bankası · Geleceğin Önder Çiftçileri", "https://www.isbank.com.tr/is-ticari/gelecegin-onder-ciftcileri"],
  kobi: ["İş Bankası · İş'te KOBİ Sigortası", "https://www.isbank.com.tr/bankamizi-taniyin/iste-kobi-sigortasi-iscepte"],
  ets: ["İş Bankası · ETS uçak bileti kampanyası", "https://www.isbank.com.tr/kampanyalar/maximum-ile-yurtici-ucak-biletlerinde-taksit-firsati-etsde"],
  diji: ["İş Bankası · DijiKolay", "https://www.isbank.com.tr/bankamizi-taniyin/is-bankasindan-ticari-hayati-kolaylastiran-cozum-dijikolay"],
  kazanc: ["İş Bankası · Ticari Kazanç Hesabı", "https://www.isbank.com.tr/kazanc-hesap-ticari"],
  zara: ["İş Bankası · Zara taksit kampanyası", "https://www.isbank.com.tr/kampanyalar/zara-magazalarinda-taksit-firsati"],
  prime: ["Maximum · Amazon Prime kampanyası", "https://www.maximum.com.tr/kampanyalar/12-aya-varan-amazon-prime-uyeligi"],
  euroleague: ["Maximum · EuroLeague bileti kampanyası", "https://www.maximum.com.tr/kampanyalar/euroleague-mac-biletlerine-passoda-indirim-firsati"],
  uniq: ["Maximum · Maximum Uniq BKM kampanyası", "https://www.maximum.com.tr/kampanyalar/maximum-uniq-bkm-etkinliklerinde-maximum-karta-yuzde-10-geri-kazanin"],
  emirates: ["Maximum · Emirates kampanyası", "https://www.maximum.com.tr/kampanyalar/is-bankasi-visa-logolu-bireysel-kredi-kartlari-ile-emirates-ten-300-usd-ye-varan-indirim-firsati"],
  kadin: ["İş Bankası · Çiftçi Kadın İmece Kart", "https://www.isbank.com.tr/is-ticari/ciftci-kadin-imece-kart"],
  bilim: ["DHA · Bilim Fabrikası haberi", "https://www.dha.com.tr/ekonomi/is-bankasindan-cocuklara-ucretsiz-dijital-ogrenme-platformu-bilim-fabrikasi-2967536"],
  zaman: ["Maximum · Kampanyalar", "https://www.maximum.com.tr/kampanyalar"],
};
const ISQ_ALL = [].concat(
  // --- Tarihçe (isbank.com.tr "O Günlerden Bugünlere" ve sitedeki tarihçe) ---
  K("tarih", [
    ["Türkiye İş Bankası hangi yıl kuruldu?", ["1923", "1924", "1927", "1933"], 1, "", "Cumhuriyet'in ilk ulusal bankası olarak 26 Ağustos 1924'te kuruldu.", "gunler"],
    ["Türkiye İş Bankası hangi liderin öncülüğünde kuruldu?", ["Mustafa Kemal Atatürk", "İsmet İnönü", "Kâzım Karabekir", "Fevzi Çakmak"], 0, "", "Atatürk'ün direktifiyle ve İzmir İktisat Kongresi'nin kararları doğrultusunda kuruldu.", "gunler"],
    ["İş Bankası'nın ilk genel müdürü kimdir?", ["Muammer Eriş", "Celâl Bayar", "Şükrü Saracoğlu", "Hasan Saka"], 1, "", "Banka, Celâl Bayar'ın yönetiminde 2 şube ve 37 çalışanla işe başladı.", "gunler"],
    ["İş Bankası hangi tarihte kuruldu?", ["29 Ekim 1923", "26 Ağustos 1924", "23 Nisan 1920", "30 Ağustos 1922"], 1, "", "Kuruluş tarihi 26 Ağustos 1924; açılış töreni ise 9 Eylül 1924'te yapıldı.", "gunler"],
    ["İş Bankası hangi şehirde kuruldu?", ["İstanbul", "İzmir", "Ankara", "Bursa"], 2, "", "İlk bina Ankara'da, İstasyon Caddesi'ndeydi; açılış töreni de orada yapıldı.", "gunler"],
    ["İş Bankası'nın kuruluş sermayesi ne kadardı?", ["100 bin lira", "500 bin lira", "1 milyon lira", "10 milyon lira"], 2, "", "Nominal sermaye 1 milyon liraydı; başlangıçta bunun 250 bin lirası ödendi.", "gunler"],
    ["Atatürk, İş Bankası'nın 1 milyon liralık kuruluş sermayesinin ne kadarını karşıladı?", ["100 bin lira", "250 bin lira", "500 bin lira", "Tamamını"], 1, "", "Fiilen ödenen ilk 250 bin lirayı, yani sermayenin dörtte birini Atatürk koydu.", "gunler"],
    ["Atatürk'ün İş Bankası hisselerinin kâr payları hangi kurumlara gider?", ["TÜBİTAK ve YÖK", "Türk Dil Kurumu ve Türk Tarih Kurumu", "Kızılay ve Darüşşafaka", "Millî Eğitim ve Diyanet"], 1, "", "Atatürk'ün vasiyeti gereği bu hisselerin kâr payları iki kuruma ödenir: Türk Dil Kurumu ve Türk Tarih Kurumu.", "ortak"],
    ["İş Bankası İktisadi Bağımsızlık Müzesi, bankanın Ankara'daki tarihî genel müdürlük binasındadır. Bu bina hangi semttedir?", ["Kızılay", "Çankaya", "Ulus", "Bahçelievler"], 2, "", "Ulus'taki bina uzun yıllar bankanın genel müdürlüğüydü; 2 Mayıs 2019'da müze olarak açıldı.", "muze"],
    izmirQ(),
    ["İş Bankası kurulduğunda kaç şubesi vardı?", ["1", "2", "5", "10"], 1, "", "Banka 1924'te 2 şube ve 37 çalışanla başladı.", "gunler"],
    ["İş Bankası kurulduğunda kaç çalışanı vardı?", ["12", "37", "100", "250"], 1, "", "Banka 1924'te 37 çalışan ve 2 şubeyle başladı.", "gunler"],
    ["İş Bankası 1924'te Ankara'da ilk olarak hangi caddedeki binada faaliyete başladı?", ["Anafartalar Caddesi", "Çankırı Caddesi", "İstasyon Caddesi", "Bankalar Caddesi"], 2, "", "9 Eylül 1924'teki açılış töreni İstasyon Caddesi'ndeki ilk binada yapıldı; davetlilere limonata ve pasta ikram edildi.", "gunler"],
    ["İş Bankası kuruluş yılı olan 1924'ü kaç müşteriyle kapattı?", ["133", "433", "1.433", "4.330"], 1, "", "Kuruluştan yaklaşık dört ay sonra, 1924 sonunda bankanın 433 müşterisi vardı.", "yuzyil"],
    ["İş Bankası'nın ilk sanayi yatırımı hangisidir?", ["Şişecam", "Sümerbank", "Paşabahçe", "İpekiş"], 3, "", "İpekiş, 1925'te 250 bin lira sermayeyle Bursa'da kuruldu. Şişecam yatırımı 1930'larda geldi.", "yuzyil"],
    ["Bugünkü Anadolu Sigorta hangi yıl kuruldu?", ["1925", "1938", "1951", "1990"], 0, "", "Anadolu Anonim Türk Sigorta Şirketi adıyla 1925'te kuruldu; Türkiye'nin ilk millî sigorta şirketi olarak anılır.", "girisim"],
    ["İş Bankası 1927'de hangi bankayla birleşti?", ["Osmanlı Bankası", "Millî İtibar Bankası", "Emlak Bankası", "Ziraat Bankası"], 1, "", "1917'de kurulan Osmanlı İtibar-ı Millî Bankası, 1927'de İş Bankası'yla birleştirildi.", "itibar"],
    ["Kumbarayı Türkiye'ye hangi banka getirdi?", ["Ziraat Bankası", "Akbank", "İş Bankası", "Yapı Kredi"], 2, "", "Banka, kumbarayı tasarruf alışkanlığını yaymak için tanıttı ve \"ilkleri\" arasında sayıyor.", "ilkler"],
    ["İş Bankası Türkiye'ye kumbarayı hangi yıl getirdi?", ["1928", "1945", "1960", "1975"], 0, "", "1928'de başlayan tasarruf kampanyası için aynı yıl Avrupa'dan kumbaralar getirildi.", "kumbara"],
    ["İş Bankası'nın 1929'da kurduğu ve bugün de faaliyette olan reasürans şirketi hangisidir?", ["Anadolu Hayat", "Millî Reasürans", "Türk Reasürans", "Anadolu Sigorta"], 1, "", "Millî Reasürans 1929'da kuruldu. Reasürans, sigorta şirketlerinin sigortasıdır.", "girisim"],
    ["Büyük Buhran yıllarında (1929–1934) İş Bankası'nın mevduatı kaç katına çıktı?", ["2 katına", "4 katına", "9 katına", "20 katına"], 2, "", "Krize rağmen mevduat 5 yılda 9 katına çıktı, bankanın sektördeki payı %4'ten %21'e yükseldi.", "yuzyil"],
    ["Yurt dışında şube açan ilk Türk bankası olan İş Bankası, 1932'de hangi şehirlerde şube açtı?", ["Londra ve Paris", "Berlin ve Kahire", "Viyana ve Atina", "Hamburg ve İskenderiye"], 3, "", "İlk yurt dışı şubeleri 1932'de Hamburg ve İskenderiye'de açıldı.", "rapor"],
    ["İş Bankası'nın kurduğu Şişecam'ın Paşabahçe fabrikası hangi yıl üretime başladı?", ["1929", "1935", "1946", "1953"], 1, "", "Fabrika 1935'te açıldı ve üç yıl içinde ülkenin şişe ve züccaciye ihtiyacını karşılar hâle geldi.", "girisim"],
    ["İş Bankası Kültür Yayınları hangi yıldan beri kesintisiz kitap yayımlıyor?", ["1934", "1956", "1972", "1999"], 1, "", "Yayınevini 1956'da Hasan Âli Yücel kurdu.", "yayin"],
    ["1979'da İş Bankası kaç şubeye ulaşmıştı?", ["265", "565", "865", "1.265"], 2, "", "1979'da 865 şube ve 19.074 çalışan vardı.", "yuzyil"],
    ["1979'da Türkiye'deki mevduatın yaklaşık yüzde kaçı İş Bankası'ndaydı?", ["%5", "%12", "%22", "%40"], 2, "", "1979'da mevduatın %22,2'si İş Bankası'ndaydı.", "yuzyil"],
    ["İş Bankası'nın merkezi bilgisayar sistemi ilk olarak hangi yıl çalışmaya başladı?", ["1973", "1983", "1993", "2003"], 1, "", "Sistem 1983'te Ankara'daki 6 şubede başladı; 1993'te bütün şubeler ağa bağlandı.", "yuzyil"],
    ["Bugünkü Anadolu Hayat Emeklilik, hayat sigortası şirketi olarak hangi yıl kuruldu?", ["1975", "1990", "2001", "2010"], 1, "", "Şirket 1990'da kuruldu.", "yuzyil"],
    ["İş Bankası internet şubesini hangi yıl açtı?", ["1993", "1997", "2001", "2005"], 1, "", "1997'de açılan İnternet Şubesi, bankanın \"İlklerimiz\" sayfasında Türkiye'nin ilki olarak geçiyor.", "ilkler"],
    ["İş Bankası genel müdürlüğü 2000 yılında Ankara'dan nereye taşındı?", ["İstanbul Levent, İş Kuleleri", "İstanbul Maslak", "İzmir Konak", "İstanbul Ataşehir"], 0, "", "Genel müdürlük 2000 yılında Ankara'dan İstanbul'a, Levent'teki İş Kuleleri'ne taşındı.", "rapor11"],
    ["İş Bankası'nın ilk genel müdürü Celâl Bayar hangi yıl Cumhurbaşkanı oldu?", ["1938", "1946", "1950", "1960"], 2, "", "Kurucu genel müdür Celâl Bayar 1950'de Cumhurbaşkanı oldu.", "yuzyil"],
    ["İş Bankası'nın QR kodla ödeme sistemi Parakod hangi yıl hayata geçti?", ["2005", "2012", "2018", "2022"], 1, "", "Banka Parakod'u 31 Ekim 2012'de duyurdu; Türkiye'nin ilk QR kodlu ödeme sistemi olarak tanıtıyor.", "parakod"],
    ["İş Bankası'nın yapay zekâ destekli dijital asistanı Maxi hangi yıl devreye girdi?", ["2012", "2015", "2018", "2024"], 2, "", "Maxi, 2018'de İşCep'e eklendi.", "rapor"],
    ["İş Bankası 100. yaşını hangi yıl kutladı?", ["2014", "2023", "2024", "2025"], 2, "", "1924'te kurulan banka 100. yaşını 26 Ağustos 2024'te kutladı.", "gunler"],
  ]),

  // --- Maximum, kartlar ve ürünler ---
  K("kart", [
    ["Maximum kart harcamalarında kazanılan puanın adı nedir?", ["MaxiPuan", "Bonus", "ParaPuan", "Chip-para"], 0, "", "1 MaxiPuan, anlaşmalı Maximum işyerlerinde 1 TL yerine geçer.", "maxipuan"],
    ["Telefona ya da eşyaya yapıştırılıp temassız ödeme yapılan İş Bankası kart ürününün adı nedir?", ["MaxiPara", "MaxSticker", "Maximiles Black", "İşCep Pay"], 1, "", "MaxSticker, kredi kartının özelliklerini küçük bir etikete sığdırır; telefonun arkasına yapıştırıp temassız ödersin.", "sticker"],
    ["MaxSticker'ın üzerinde aşağıdakilerden hangisi bulunmaz?", ["Kart numarası, son kullanma tarihi ve CVV", "Temassız ödeme çipi", "Maximum özelliği", "MaxiPuan kazanımı"], 0, "", "Etiketin üzerinde kart numarası, son kullanma tarihi ve CVV yazmaz; kaybolsa bile bilgilerin görünmez.", "sticker"],
    ["MaxSticker başvurusu nereden yapılır?", ["Sadece şubeden", "İşCep'teki 'MaxSticker Kartlarım' menüsünden", "ATM'den", "Kargo ile"], 1, "", "Başvuru İşCep'teki \"MaxSticker Kartlarım\" menüsünden yapılır; etiket sıfır limitle gelir, limitini sen yüklersin.", "sticker"],
    ["Maximum kartla akıllı saatten ödeme ('Saat ile Öde') hangi uygulamadan etkinleştirilir?", ["İşCep", "Maximum Mobil", "İşCep ve Maximum Mobil", "İmece Mobil"], 2, "", "İşCep'te \"Akıllı Saat ile Öde\", Maximum Mobil'de \"Saat ile Öde\" menüsünden açılır.", "samsung"],
    ["Fiziksel kartın özelliklerini dijital ortama taşıyıp plastik kullanımını azaltan İş Bankası uygulamasının adı nedir?", ["Esnek Kart", "Dijital Kullanım", "Çevre Kart", "Yeşil Cüzdan"], 1, "", "Dijital Kullanım'da kart basılıp gönderilmez, telefondan kullanılır; plastik ve kâğıt azalır.", "dijital"],
    ["Akıllı saatle temassız ödeme hangi teknoloji kategorisine girer?", ["Giyilebilir teknoloji", "Blokzincir transferi", "Biyometrik göz taraması", "Sesli komutla kredi"], 0, "", "Saat, bileklik gibi üzerinde taşıdığın cihazlar giyilebilir teknoloji sayılır.", "saat"],
    ["İş Bankası ile Burgan Bank iş birliğiyle Maximum ekosistemine katılan kart hangisidir?", ["Bonus Kart", "Axess Kart", "ON Kredi Kartı", "World Card"], 2, "", "ON Kredi Kartı, 9 Eylül 2026'da duyurulan anlaşmayla Maximum'a katıldı; MaxiPuan ve taksit geçerli.", "on"],
    ["İş Bankası'nın tarım üreticilerine girdi alımları için sunduğu kartın adı nedir?", ["Başak Kart", "İmece Kart", "Üretici Kart", "Bereket Kart"], 1, "", "İmece Kart tohum, gübre, ilaç, mazot ve yem gibi girdileri tarım kredisiyle almayı sağlar.", "imece"],
    ["Kredi kartı kampanyalarını, harcama ve MaxiPuan takibini tek yerde toplayan İş Bankası uygulaması hangisidir?", ["Maximum Mobil", "İşCep Cüzdan", "Bonus Flaş", "Axess Mobil"], 0, "", "Maximum Mobil'den kampanyalara katılır, kazandığın MaxiPuan ve MaxiMil'i izlersin.", "mmobil"],
    ["İş Bankası'nda kredili mevduat hesabının (KMH) yaygın adı nedir?", ["Artı Para", "Ek Hesap", "Avans Hesap", "Esnek Hesap"], 1, "", "Ek Hesap, vadesiz hesaba bağlı bir kredidir; bakiye yetmediğinde devreye girer.", "ekhesap"],
    ["BDDK'nin 19 Kasım 2026 kararına göre limiti 100.000 TL'nin üzerinde olup 200.000 TL'yi aşmayan kredi kartlarında asgari ödeme tutarı dönem borcunun yüzde kaçıdır?", ["%20", "%30", "%40", "%50"], 1, "", "Limiti 100 bin TL'ye kadar olan kartta %20, 100–200 bin TL arasında %30, 200 bin TL'nin üstünde %40.", "bddk"],
  ]),

  // --- İşCep ve dijital ---
  K("iscep", [
    ["İşCep, hangi derginin 'En İyi Dijital Banka Ödülleri'nde birçok kez 'Dünyanın En İyi Mobil Bankacılık Uygulaması' seçildi?", ["Forbes", "Global Finance", "Time", "National Geographic"], 1, "", "Ödülü Global Finance dergisi veriyor; İşCep 2023'ten 2026'ya kadar dört yıl art arda kazandı.", "odul26"],
    ["İş Bankası'na uzaktan, görüntülü görüşmeyle müşteri olmak için İşCep'teki özelliğin adı nedir?", ["Hızlı Kredi", "Müşteri Olmak İstiyorum", "Kolay Adres", "QR ile Öde"], 1, "", "İşCep açılış ekranındaki \"Müşteri Olmak İstiyorum\" ile kimliğini okutur, görüntülü görüşmeyle hesabını açarsın.", "musteri"],
    ["İşCep'teki Açık Bankacılık hizmetine eklenen yeni özellik hangisidir?", ["Sadece kripto varlık takibi", "Farklı bankalardaki kartların İşCep'ten görüntülenmesi", "Yabancı borsa hisse alımı", "Araç kiralama entegrasyonu"], 1, "", "Kartlar menüsündeki \"Diğer Banka Kartlarım\"da harcama, ekstre ve puan bilgileri görünür.", "acik"],
    ["İş Bankası İnternet Şubesi bilgileriyle ayrı şifre almadan giriş yapılabilen kamu platformu hangisidir?", ["Vergi Dairesi Portalı", "e-Devlet Kapısı", "e-Nabız", "UYAP Vatandaş"], 1, "", "İnternet Şubesi ya da İşCep şifrenle e-Devlet'e ayrı şifre almadan, ücretsiz girersin.", "edevlet"],
    ["İşCep'ten şifre girmeden doğrudan geçiş yapılabilen iki iştirak hangileridir?", ["Anadolu Hayat Emeklilik ve Anadolu Sigorta", "Şişecam ve Türk Telekom", "İş Yatırım ve Softtech", "Arçelik ve Migros"], 0, "", "İşCep'e giriş yaptıktan sonra bu iki uygulamaya ayrıca şifre yazman gerekmez.", "gecis"],
    ["Farklı bankalardaki hesapların tek ekrandan izlenmesini sağlayan altyapının genel adı nedir?", ["Mobil Cüzdan", "Açık Bankacılık", "Ortak ATM Ağı", "Dijital Köprü"], 1, "", "Açık bankacılıkta sen izin verirsin, bankalar hesap bilgini TCMB'nin kurallarıyla paylaşır.", "acik"],
    ["7/24 kesintisiz ve anlık TL transferi sağlayan, İş Bankası'nın da kullandığı sistem hangisidir?", ["SWIFT", "FAST", "EFT", "Western Union"], 1, "", "FAST günün her saati çalışır; Ödeme İste de bu sistemi kullanır.", "iste"],
    ["Hesap numarası yerine telefon, e-posta ya da TCKN ile para almayı sağlayan özelliğin adı nedir?", ["Pratik Kod", "CepBank", "Kolay Adres", "Hızlı Transfer"], 2, "", "Kolay Adres'te cep numaran, e-postan ya da kimlik numaran IBAN'ının yerine geçer.", "kolay"],
    ["İşCep'teki, WhatsApp'tan da ulaşılabilen yapay zekâ destekli kişisel asistanın adı nedir?", ["Maxi", "Pepper", "İşbot", "Asistan İş"], 0, "", "Maxi'ye İşCep'ten, WhatsApp'tan ve Facebook Messenger'dan ulaşılır.", "maxi"],
    ["Kredi notu sorgulaması dijital kanallardan hangi kuruluş üzerinden yapılır?", ["Kredi Kayıt Bürosu (Findeks)", "Merkez Bankası", "BDDK", "Hazine"], 0, "", "Not, Findeks altyapısıyla hesaplanır; raporun verisi Kredi Kayıt Bürosu sisteminden gelir.", "findeks"],
    ["İşCep üzerinden de kullanılabilen uluslararası para transferi hizmeti hangisidir?", ["Western Union", "MoneyGram", "Ripple", "Wise"], 0, "", "İşCep'in Para Aktarma menüsünden Western Union ile hem para gönderilir hem alınır.", "wu"],
    ["İş Bankası dijital kanallarından vergi, trafik cezası ve MTV dışında hangileri de ödenebilir?", ["ÖSYM sınav ücretleri", "Pasaport harcı", "Tapu harcı", "Hepsi"], 3, "", "Üçü de olur: ÖSYM ücretleri İşCep ve İnternet Şubesi'nden ödenir; pasaport ve tapu harcı da ödeme işlemleri arasında.", "osym"],
    ["İşCep hangi yıl yayına girdi?", ["2003", "2007", "2012", "2016"], 1, "", "Banka, İşCep'in 10. yılını 2017'de kutladı; başlangıcı 2007.", "on10"],
    ["İşCep, Global Finance'ın 'Dünyanın En İyi Mobil Bankacılık Uygulaması' ödülünü 2025'te kaçıncı kez kazandı?", ["1. kez", "2. kez", "3. kez", "5. kez"], 2, "", "2025'teki ödül üçüncüydü; Kasım 2026'da dördüncüsü geldi.", "odul25"],
    ["İşCep, Global Finance'ın 'Dünyanın En İyi Mobil Bankacılık Uygulaması' ödülünü ilk kez hangi yıl kazandı?", ["2019", "2021", "2023", "2025"], 2, "", "Banka ilk ödülünü 1 Kasım 2023'te duyurdu; sonra her yıl yeniden kazandı.", "odul23"],
    ["Global Finance'ın İşCep'e verdiği ödülün 2025'teki töreni hangi şehirde yapıldı?", ["New York", "Londra", "Dubai", "Frankfurt"], 1, "", "2025'teki tören Londra'daydı; 2026'daki Singapur'da yapıldı.", "odul25"],
    ["Eylül 2026 yatırımcı sunumuna göre İşCep'in yaklaşık kaç müşterisi var?", ["6 milyon", "11 milyon", "16 milyon", "26 milyon"], 2, "", "Sunumdaki sayı 16,1 milyon.", "sunum"],
    ["İşCep üzerinden yaklaşık kaç farklı işlem yapılabiliyor?", ["100'den fazla", "300'den fazla", "800'den fazla", "2.000'den fazla"], 2, "", "Bankanın Ekim 2025 duyurusuna göre İşCep'ten 800'ü aşkın işlem yapılabiliyor.", "odul25"],
    ["Diğer bankalardaki paranı İşCep'ten İş Bankası'na getirmek için hangi menü kullanılır?", ["Para Aktar › İş Bankası Hesabıma Para Getir", "Hesaplarım › Hesap Kapat", "Kartlarım › Limit Artır", "Ayarlar › Açık Hesap"], 0, "", "Diğer bankadaki vadesiz TL hesabını seçersin, para İş Bankası hesabına gelir.", "acik"],
  ]),

  // --- İşCep'in gizli özellikleri (21 Ekim 2026; isbank.com.tr ürün sayfaları ve sitedeki İşCep ipuçları) ---
  K("iscep", [
    ["İşCep'te Visa ile yurt dışı para transferinin ücreti ne kadar?", ["Ücretsiz", "Gönderilen tutarın %1'i", "250 TL sabit", "25 USD + muhabir banka masrafı"], 2, "", "Ücret sabit 250 TL; gönderdiğin tutardan ayrıca kesinti yapılmaz.", "visa"],
    ["İşCep'ten Visa ile yurt dışına tek işlemde en fazla ne kadar gönderilebilir?", ["1.000 USD", "5.000 USD", "10.000 USD", "50.000 USD"], 1, "", "İşlem başına 30–5.000 USD, günde 10.000 USD, ayda 50.000 USD gönderilebilir.", "visa"],
    ["Visa ile yurt dışı para transferi İşCep'te hangi menüde?", ["Para Aktar › Başka Hesaba › Visa ile Yurt Dışı Para Transferi", "Kartlar › Visa İşlemleri", "Yatırım › Döviz › Transfer", "Ödeme Yap › Yurt Dışı"], 0, "", "Menü yolu: Para Aktar › Başka Hesaba › Visa ile Yurt Dışı Para Transferi.", "visa"],
    ["Visa ile yurt dışına gönderilen para alıcının bankasına ne kadar sürede iletilir?", ["Dakikalar içinde", "Ertesi iş günü", "2–3 iş günü", "1 hafta"], 0, "", "Para alıcının bankasına dakikalar içinde iletilir; hesaba geçmesi o bankanın kontrollerine bağlıdır.", "visa"],
    ["İşCep'le telefondan temassız ödemede kaç TL'nin altındaki alışverişler şifresizdir?", ["750 TL", "1.500 TL", "2.500 TL", "5.000 TL"], 2, "", "2.500 TL'nin altı şifresiz; 2.500 TL ve üzerinde POS'a kart şifresi girilir.", "temassiz"],
    ["İşCep'le telefondan temassız ödeme için telefon nasıl olmalı?", ["NFC'li, Android 9 ve üzeri", "Herhangi bir iPhone", "Çift SIM kartlı", "Sadece tablet"], 0, "", "Temassız için NFC, İşCep için de Android 9 ve üzeri gerekir.", "temassiz"],
    ["Telefonla temassız öderken İşCep'i açıp giriş yapmak gerekir mi?", ["Evet, her seferinde", "Hayır, telefonun ekran kilidi açık olması yeter", "Sadece 100 TL üzerinde", "Sadece gece"], 1, "", "Ekran kilidi açık telefonu POS'a yaklaştırman yeter; işlem adedi sınırı dolarsa bir kez giriş yaparsın.", "temassiz"],
    ["İşCep'le akıllı saatten ödeme için saatte hangi işletim sistemi olmalı?", ["watchOS 9", "Wear OS 3.0 ve üzeri", "Tizen 5", "Herhangi bir akıllı bileklik"], 1, "", "NFC'li ve Wear OS 3.0 ve üzeri Android saat gerekir.", "saat"],
    ["Kart akıllı saate yüklendikten sonra saatle ödeme ve Bankamatik'ten para çekme için ne gerekir?", ["Telefon yanında olmalı", "İnternet bağlantısı şart", "Bluetooth açık olmalı", "Hiçbiri; internet, Bluetooth ve telefon gerekmez"], 3, "", "Kart saate tanımlandıktan sonra ödeme ve para çekme için telefon, internet ya da Bluetooth gerekmez.", "saat"],
    ["Girişimci Kız Çocukları Hesabı en az kaç TL ile açılır?", ["100 TL", "500 TL", "1.000 TL", "10.000 TL"], 2, "", "Hesap en az 1.000 TL ile, 180 gün vadeyle açılır.", "kiz"],
    ["Girişimci Kız Çocukları Hesabı kaç gün vadeyle açılır?", ["32 gün", "92 gün", "180 gün", "365 gün"], 2, "", "Vade 180 gün; en az açılış tutarı 1.000 TL.", "kiz"],
    ["Girişimci Kız Çocukları Hesabı'na faiz nasıl verilir?", ["Sabit %10", "Yıllık TÜFE değişimi üzerine prim eklenerek", "Politika faizinin yarısı kadar", "Faiz verilmez, MaxiPuan verilir"], 1, "", "Faiz, yıllık TÜFE değişiminin üstüne prim eklenerek hesaplanır.", "kiz"],
    ["Kız çocuğu 18 yaşına gelince Girişimci Kız Çocukları Hesabı'ndaki birikim ne olur?", ["Velinin hesabına geçer", "Bloke olur", "Çocuğun vadesiz hesabına aktarılır", "Vakfa bağışlanır"], 2, "", "18 yaşında hesap kendiliğinden kapanır, birikim vadesiz hesaba geçer.", "kiz"],
    ["İşCep'te Gelen Arama Bilgilendirme açıkken Çözüm Merkezi'nin araması ekranda nasıl görünür?", ["Bilinmeyen Numara", "Türkiye İş Bankası Müşteri Hizmetleri", "Gizli Numara", "İşCep Destek"], 1, "", "Bankanın araması adıyla görünür, böylece bankayı taklit eden aramayı ayırt etmek kolaylaşır.", "koruma"],
    ["İşCep, şüpheli numaradan gelen aramayı ekranda nasıl gösterir?", ["Olası Şüpheli Çağrı", "Spam", "Dolandırıcı", "Engellenen Arama"], 0, "", "Şüpheli numaralar ekranda \"Olası Şüpheli Çağrı\" uyarısıyla görünür.", "koruma"],
    ["İşCep'in Zararlı Yazılım Koruma (antivirüs) özelliği hangi telefonlarda var?", ["Sadece iPhone", "Sadece Android", "Hem Android hem iPhone", "Sadece tabletler"], 1, "", "Bu koruma yalnızca Android telefonlarda çalışır; iPhone'da Gelen Arama Bilgilendirme var.", "koruma"],
    ["İşCep'in Zararlı Yazılım Koruması açıkken İşCep kapatılırsa ne olur?", ["Koruma da kapanır", "Arka planda çalışmaya devam eder", "Telefon yeniden başlar", "Sadece Wi-Fi'de çalışır"], 1, "", "Koruma açıksa İşCep'i kullanmadığında da arka planda çalışır.", "koruma"],
    ["İşCep Seyahatim'den hangi havalimanı için lounge ve fast track satın alınabilir?", ["Esenboğa", "Sabiha Gökçen", "Adnan Menderes", "Antalya"], 1, "", "Lounge ve fast track, Sabiha Gökçen'den (SAW) uçmadan önce İşCep'ten alınabiliyor.", "seyahat"],
    ["Yapay zekâ asistanı Maxi'ye İşCep dışında hangi kanallardan da ulaşılabilir?", ["Telegram ve Signal", "WhatsApp ve Facebook Messenger", "Sadece e-posta", "Hiçbiri"], 1, "", "Maxi, İşCep'in yanında WhatsApp ve Facebook Messenger'da da yanıt veriyor.", "maxi"],
    ["Maxi, İşCep'e kaydettiğin faturalar için ne yapar?", ["Faturayı iptal eder", "Ödeme günü gelince hatırlatır", "Faturayı başkasına ödetir", "Hiçbir şey yapmaz"], 1, "", "Kayıtlı faturalarını izler, ödeme günü gelince haber verir.", "maxi"],
    ["Maxi'ye WhatsApp'tan hangi numarayla yazılabilir?", ["0850 724 0 724", "444 0 202", "0850 222 0 600", "WhatsApp'ta yoktur"], 0, "", "Numara, Çözüm Merkezi'ninkiyle aynı: 0850 724 0 724.", "maxi"],
    ["Maxi'de, hazır kredi limitini sohbet ederek kullandıran özelliğin adı nedir?", ["Maxi Kredi Asistanım", "Kredi Sihirbazı", "Hızlı Kredi Robotu", "İşCep Kredi Kutusu"], 0, "", "Tutarı ve vadeyi yazarsın; Maxi taksiti hesaplar ve krediyi sohbet içinde tamamlar.", "maxi"],
    // 27 Kasım 2026: Maxi 8 yaşında (Kasım 2018); kaynak isbank.com.tr/maxi
    ["İşCep'teki 'Ödeme İste' ile gönderilen istek onaylanınca para hangi sistemle anında geçer?", ["SWIFT", "EFT", "FAST", "Western Union"], 2, "", "Karşı taraf onayladığı anda para FAST ile hesabına geçer; 7/24 çalışır.", "iste"],
    ["İş Plus seviyeleri hangileridir?", ["Bronz, Gümüş, Altın", "Turkuaz, Mavi, Lacivert", "Klasik, Gold, Platinum", "Yeşil, Sarı, Kırmızı"], 1, "", "İş Plus'ta seviyeler sırasıyla Turkuaz, Mavi ve Lacivert.", "isplus"],
    ["İşCep ana sayfasındaki tutarları tek dokunuşla gizleyen özelliğin adı nedir?", ["Gizli Hesap", "Hassas Mod", "Karanlık Mod", "Kilitli Ekran"], 1, "", "Göz simgesine dokununca Hassas Mod açılır ve tutarlar gizlenir.", "iscep"],
    ["İşCep'te para gönderirken IBAN'ı elle yazmak yerine ne yapılabilir?", ["IBAN alanındaki kamerayla okutulur", "Sesli söylenir", "Sadece şubeden yazdırılır", "SMS ile gönderilir"], 0, "", "IBAN alanındaki kamera simgesiyle kâğıttaki ya da ekrandaki IBAN okunur.", "uyg"],
    ["Telefonun ana ekranında İşCep simgesine basılı tutunca ne çıkar?", ["Uygulama silinir", "Karekodla öde, para çek gibi kısayollar", "Bakiye bildirimi", "Şifre değiştirme ekranı"], 1, "", "Uygulamayı açmadan karekodla ödeme, para çekme ve yatırma kısayolları çıkar.", "uyg"],
    ["İşCep'teki 'Kanal Kullanım Tercihleri' ile ne yapılabilir?", ["Kart limiti artırılır", "İnternet Şube, Maximum Mobil ve Çözüm Merkezi açılıp kapatılır, saat aralığı belirlenir", "Döviz kuru sabitlenir", "Şube randevusu alınır"], 1, "", "Kullanmadığın kanalı kapatmak ya da saatle sınırlamak yetkisiz işlem riskini azaltır.", "uyg"],
    ["İşCep Aracım, aracın için ne söyler?", ["Tahmini değerini ve satış süresini", "Yakıt tüketimini", "Lastik basıncını", "Motor arızasını"], 0, "", "Aracının tahmini fiyatını ve kaç günde satılabileceğini gösterir.", "aracim"],
    ["İşCep Evim'de konutun için ne hesaplanabilir?", ["Deprem riski", "Satış ve kira değeri", "Elektrik faturası", "Emlak vergisi cezası"], 1, "", "Evim menüsündeki Gayrimenkul Değerleme, konutun satış ve kira değerini hesaplar.", "evim"],
    ["İşCep Ailem'de çocuğunla ilgili hangisi görülebilir?", ["ÖSYM sınav sonuçları", "e-Okul notları ve okul duyuruları", "Doktor raporları", "Diş randevusu"], 1, "", "İşCep Ailem, e-Okul'a bağlanır; not ve duyurular oradan gelir.", "ailem"],
    ["İşCep'te kaç kısayol eklenebilir, kaçı ana sayfada durur?", ["8 / 2", "16 / 4", "20 / 6", "Sınırsız / 10"], 1, "", "Menüye 16 işlem eklenir, 4'ü Özetim sekmesinde durur.", "iscep"],
    ["İşCep'te işlem kısıtlaması için hangi seviyeler seçilebilir?", ["Standart, Kısıtlı, Çok Kısıtlı", "Düşük, Orta, Yüksek", "Açık, Kapalı", "Gündüz, Gece"], 0],
    ["Katılım isteyen kampanyalarda İşCep'te KATIL'a basmadan yapılan harcama ne olur?", ["Yine puan kazandırır", "Puan kazandırmaz", "İki kat puan kazandırır", "İptal edilir"], 1, "", "Bu kampanyalarda katılım, harcamanın sayılması için şarttır; çoğunda alışverişten önce KATIL'a basılır.", "zaman"],
  ], "2026-10-21"),

  // --- İş Black ve Maximiles Black (isbank.com.tr/is-black ve kampanyalar/is-black-ayricaliklari, 1 Ocak 2027'de yeniden kontrol edildi) ---
  // Ayrıcalıkların bitişi bankada 31.12.2027; oran, tutar ve varlık sınırı soran sorular da o gün düşer. Yeni dönem açıklanınca sayfadan bakılıp tarih yenilenir.
  // Kiralık kasa depozitosu sorusu çıkarıldı: banka o ayrıcalığı geçmiş kampanyalara almış.
  K("black", [
    ["İş Black programına dâhil olmak için İş Bankası'ndaki aylık ortalama varlık en az ne kadar olmalı?", ["250 bin TL", "500 bin TL", "1 milyon TL", "4 milyon TL"], 2, "2027-12-31", "Vadesiz, vadeli ve yatırım hesaplarının toplamı ya da aylık ortalaması en az 1 milyon TL olmalı.", "black"],
    ["İş Black Plus kademesi için aylık ortalama varlık en az ne kadar olmalı?", ["1 milyon TL", "2 milyon TL", "4 milyon TL", "10 milyon TL"], 2, "2027-12-31", "Black için 1 milyon, Black Plus için 4 milyon TL varlık aranır.", "black"],
    ["İş Black programına nasıl dâhil olunur?", ["Şubeye dilekçeyle başvurulur", "Yıllık üyelik ücreti ödenir", "Varlığa göre kendiliğinden tanımlanır", "Sadece davetle"], 2, "", "Başvuru yok; varlık ölçütünü sağlayınca sistem seni kendiliğinden programa alır.", "black"],
    ["İş Black müşterileri Maksimum Vadeli Hesap'ta ne kadar ek faiz alır?", ["+%0,5", "+%1", "+%2", "+%3"], 1, "2027-12-31", "Black'te ek faiz %1, Black Plus'ta %3.", "blackay"],
    ["İş Black Plus müşterileri Maksimum Vadeli Hesap'ta ne kadar ek faiz alır?", ["+%1", "+%2", "+%3", "+%5"], 2, "2027-12-31", "Black Plus'ta ek faiz %3; 20 milyon TL'nin üstündeki hesaplarda ek faiz verilmiyor.", "blackay"],
    ["İş Black Plus müşterileri ayda kaç kez ücretsiz yurt dışı para transferi yapabilir?", ["1", "2", "5", "Sınırsız"], 1, "2027-12-31", "Ayda ilk 2 işlem ücretsiz; aracı (muhabir) bankaların masrafı buna dâhil değil.", "swift"],
    ["İş Black Plus müşterileri İş Portföy uzmanıyla ne sıklıkla görüşebilir?", ["Haftada bir", "Ayda bir", "3 ayda bir", "Yılda bir"], 2, "2027-12-31", "Uygunluk testini yapmış Black Plus müşterileri 3 ayda bir görüşebilir.", "uzman"],
    ["İş Black ayrıcalıkları İşCep'te hangi menüden görülür?", ["Kampanyalar › Black", "İş Black", "Ayarlar › Üyelik", "Kartlarım"], 1, "", "İşCep'teki İş Black menüsünde ayrıcalıkların ayrıntısı ve kodları bulunur.", "black"],
    ["İş Black programının Black seviyesinde kültür-sanat harcamalarına yüzde kaç indirim var?", ["%10", "%20", "%30", "%50"], 1, "2027-12-31", "Black'te %20 (en fazla 300 TL), Black Plus'ta %50 (en fazla 500 TL).", "kultur"],
    ["Maximiles Black kartta 1 MaxiMil kaç TL değerindedir?", ["0,10 TL", "0,50 TL", "1 TL", "2 TL"], 2, "", "1 MaxiMil 1 TL yerine geçer; kazanılan MaxiMil'ler 2 yıl geçerli.", "mblack"],
    ["Maximiles Black'te bilet ve konaklama kartla ödenirse yurt dışı seyahat sigortası limiti ne kadardır?", ["5.000 €", "10.000 €", "30.000 €", "100.000 €"], 2, "2027-12-31", "Poliçe 30.000 € teminatla düzenlenir; uçak bileti ve konaklama Maximiles Black'le ödenmiş olmalı.", "mblack2"],
    ["Maximiles Black sahiplerine havalimanı otopark ödemelerinde yüzde kaça varan indirim var?", ["%10", "%25", "%50", "%100"], 2, "2027-12-31", "Havalimanı otopark ödemelerinde indirim %50'ye kadar çıkıyor.", "mblack"],
  ]),

  // --- Bankamatik ve Gişematik ---
  K("matik", [
    ["Herkesin ATM'lere dediği \"Bankamatik\" adı aslında nedir?", ["Bir Japon üreticinin model adı", "İş Bankası'nın ATM'lerine verdiği marka", "Merkez Bankası'nın sistem adı", "Bir Alman üreticinin model adı"], 1, "", "Bankamatik, bankanın kendi ATM'lerine verdiği marka; zamanla bütün ATM'lerin adı gibi kullanıldı.", "erbil"],
    ["Türkiye'nin ilk ATM'sini (Bankamatik) hangi banka sundu?", ["Ziraat Bankası", "Akbank", "Garanti", "İş Bankası"], 3, "", "İş Bankası ATM'yi ve onunla çalışan banka kartını 1982'de sundu.", "erbil"],
    ["İş Bankası ilk Bankamatik'i ve onunla çalışan kartı hangi yıl sundu?", ["1975", "1982", "1990", "1997"], 1, "", "İlk ATM ve banka kartı 1982'de, bugünkü anlamda çevrim içi olanlar 1987'de geldi.", "erbil"],
    ["Çevrim içi çalışan modern Bankamatik'ler ve banka kartları hangi yıl hizmete girdi?", ["1980", "1987", "1995", "2001"], 1, "", "1982'deki ilk cihazlardan sonra çevrim içi ATM ve banka kartları 1987'de geldi.", "erbil"],
    ["İş Bankası'nın yurt dışındaki ilk Bankamatik'i hangi şehirde kuruldu?", ["Londra", "Erbil", "Batum", "Bağdat"], 1, "", "İlki 2012'de Irak'taki Erbil Şubesi'nde kuruldu; Batum 2013'te geldi.", "erbil"],
    ["İşCep ile Bankamatik'i birleştiren hizmetin adı nedir?", ["İşCepmatik", "CepATM", "MaxiMatik", "Gişematik"], 0, "", "İşCepmatik'te kart yuvası ve tuş takımı yok; bütün işlem telefondan yürür.", "cepmatik"],
    // Gişematik limitleri: çekme 120.000 TL, yatırma 500.000 TL
    ["İş Bankası Gişematik'ten tek seferde en fazla kaç TL para çekilebilir?", ["20.000 TL", "50.000 TL", "120.000 TL", "250.000 TL"], 2],
    ["İş Bankası Gişematik'e tek seferde en fazla kaç TL para yatırılabilir?", ["100.000 TL", "250.000 TL", "500.000 TL", "1.000.000 TL"], 2],
  ]),
  // --- Bankamatik ve Gişematik: yeni sorular (21 Ekim 2026; isbank.com.tr/bankamatik ve İş Vapur duyurusu) ---
  K("matik", [
    ["İş Bankası'nın yüzen şubesi İş Vapur'da nakit işlemler için hangi cihazlar var?", ["2 Bankamatik", "1 Gişematik ve 1 Bankamatik", "Sadece İşCepmatik", "Cihaz yok, sadece gişe"], 1, "", "İş Vapur'da 1 Gişematik ve 1 Bankamatik bulunuyor.", "vapur"],
    ["İş Bankası'nın Türkiye genelinde kaç Bankamatik'i var?", ["2.500'e varan", "4.000'e varan", "7.000'e varan", "15.000'e varan"], 2, "", "Ülke genelinde 7.000'e varan Bankamatik 7/24 çalışıyor.", "matik"],
    ["Bankamatik'ten (kartla ya da İşCep karekoduyla) günde kaç TL'ye kadar ücretsiz para çekilir?", ["10.000 TL", "20.000 TL", "30.000 TL", "50.000 TL"], 1, "", "Günde 20.000 TL'ye kadar ücretsiz; 30.000 TL'ye kadarı ücretli.", "matik"],
    ["Bankamatik'ten günlük 20.000 TL'yi aşan çekim hangi tutara kadar ücret karşılığı yapılabilir?", ["25.000 TL", "30.000 TL", "40.000 TL", "50.000 TL"], 1, "", "20.000–30.000 TL arasındaki kısım için ücret alınır.", "matik"],
    ["Bankamatik'ten günlük döviz çekme limiti nedir?", ["300 USD / 300 EUR", "500 USD / 500 EUR", "800 USD / 800 EUR", "2.000 USD / 2.000 EUR"], 2, "", "Günlük sınır 800 USD ya da 800 EUR; TL limitinden ayrı işler.", "matik"],
    ["Bankamatik'te kartsız olarak başkasının hesabına para yatırmak için ne kullanılır?", ["Alıcının TCKN'si ya da YKN'si", "Alıcının araç plakası", "Alıcının doğum tarihi", "Sadece kart numarası"], 0, "", "Kartsız menüden alıcının TCKN'sini ya da YKN'sini girip parayı yatırırsın.", "matik"],
    ["Bankamatik'e yatırılan TL hesaba ne zaman geçer?", ["Anında", "Aynı gün 17:00'de", "Ertesi iş günü", "2 iş günü sonra"], 0, "", "Yatırdığın TL hesaba ya da karta hemen geçer.", "matik"],
    ["'Bankamatik'te Ara' özelliği hangi Bankamatik'lerde kullanılabilir?", ["Bütün Bankamatik'lerde, her dilde", "Sadece dokunmatik ekranlı Bankamatik'lerde, Türkçe", "Sadece şube içindekilerde", "Sadece havalimanlarında"], 1, "", "Dokunmatik ekranlı cihazda, kart ve şifreyle girdikten sonra Türkçe kullanılır.", "matik"],
    ["Kart Bankamatik'te kalırsa hangi numara aranır?", ["112", "0 850 724 0 724", "155", "Aramaya gerek yok, kart kendiliğinden geri gelir"], 1, "", "0 850 724 0 724'ü arayıp 1'i tuşlarsan temsilciye bağlanırsın; en yakın şubeye de gidebilirsin.", "matik"],
    ["Bankamatik'te altınla ilgili hangi işlem yapılabilir?", ["Fiziki altın çekme", "Altın hesabı sorgulama ve altın alım-satımı", "Fiziki altın yatırma", "Hiçbiri"], 1, "", "Yatırım işlemleri arasında altın hesabı sorma ve altın alış-satışı var.", "matik"],
    ["Akıllı saatle Bankamatik'ten para çekerken kart şifresi nereye girilir?", ["Bankamatik'in tuş takımına", "Saatin ekranına", "Telefona", "Şifre gerekmez"], 1],
    ["Kartı yanında olmayan müşteri Bankamatik'ten nasıl para çeker?", ["TCKN'sini tuşlayarak", "Bankamatik ekranındaki karekodu İşCep'le okutarak", "Parmak iziyle", "Para çekemez"], 1, "", "İşCep'te hesabı ve tutarı seçer, Bankamatik ekranındaki karekodu okutursun.", "matik"],
    ["İş Bankası Gişematik cihazları nerede bulunur?", ["Sokaktaki Bankamatik noktalarında", "Şube içinde", "Sadece AVM'lerde", "Sadece havalimanlarında"], 1],
  ], "2026-10-21"),

  // --- Ödüller, iştirakler ve kurum ---
  K("kurum", [
    ["Ağustos 2025 itibarıyla İş Bankası'nın kaç Tarım İhtisas Şubesi vardı?", ["24", "40", "56", "100"], 2, "", "Genel müdürün 25 Ağustos 2025 açıklamasındaki sayı 56.", "tarim56"],
    ["'Hasan Âli Yücel Klasikler Dizisi' hangi yayınevine aittir?", ["Yapı Kredi Yayınları", "İş Bankası Kültür Yayınları", "Can Yayınları", "Remzi Kitabevi"], 1, "", "Dizi, 1956'da Hasan Âli Yücel'in kurduğu İş Bankası Kültür Yayınları'ndan çıkıyor.", "yayin"],
    ["İş Bankası açık bankacılık alanındaki çalışmalarıyla hangi uluslararası yayından ödül aldı?", ["Financial Times", "The Banker", "Forbes", "Bloomberg"], 1, "", "The Banker, Haziran 2026'da İş Bankası'nı \"Açık Bankacılıkta En İyi Banka\" seçti.", "banker"],
    ["Euromoney Mükemmellik Ödülleri'nde İş Bankası hangi unvana layık görüldü?", ["Dünyanın En İyi Yenilikçi Bankası", "Avrupa'nın En Sürdürülebilir Bankası", "Orta ve Doğu Avrupa'nın En İyi Dijital Bankası", "Global En İyi Perakende Bankası"], 2, "", "Banka bu unvanı Temmuz 2026'da ikinci kez art arda aldı; Türkiye'nin en iyi dijital bankası da seçildi.", "euromoney"],
    ["İş Bankası'nın Sabancı Üniversitesi ile tarımda yeni kuşağı desteklemek için başlattığı programın adı nedir?", ["Dijital Çiftçi Akademisi", "Geleceğin Önder Çiftçileri", "Modern Tarım Liderleri", "Toprak ve Üretim Zirvesi"], 1, "", "Program, ailesi tarımla uğraşan ziraat fakültesi öğrencilerine finans, pazarlama ve markalaşma eğitimi veriyor.", "onder"],
    ["KOBİ'lerin risklerini tek poliçede güvenceye alan ve İşCep'ten alınabilen sigortanın adı nedir?", ["İş'te KOBİ Sigortası", "Esnafın Güvencesi Paketi", "KOBİ Koruma Kalkanı", "Ticari Risk Sigortası"], 0, "", "Yangın, deprem, hırsızlık ve iş durması gibi riskleri tek poliçede toplar; İşCep'ten alınır.", "kobi"],
    ["İş'te KOBİ Sigortası İş Bankası'nın hangi iştirakiyle sunuluyor?", ["Anadolu Sigorta", "Allianz", "Axa Sigorta", "Türkiye Sigorta"], 0, "", "Poliçeyi Anadolu Sigorta düzenliyor.", "kobi"],
    ["İş Bankası'nın seyahat ve otel kampanyalarında sıkça iş birliği yaptığı tur platformu hangisidir?", ["ETS Tur", "Tatilsepeti", "Booking.com", "Jolly Tur"], 0, "", "ETS'de uçak bileti ve otel için dönem dönem taksit ve MaxiPuan kampanyası oluyor.", "ets"],
    ["İş Bankası'nın KOBİ'ler için dijitalleşme ürünlerini tek çatıda topladığı platformun adı nedir?", ["DijiKolay", "Kolay Ticaret", "E-Şirket", "Dijital Esnaf"], 0, "", "DijiKolay; e-fatura, e-ticaret, ön muhasebe ve ödeme sistemlerini tek yerde toplar.", "diji"],
    ["The Banker dergisi İş Bankası'nı hangi unvana layık gördü?", ["Türkiye'de Yılın Bankası", "Dünyanın En Büyük Bankası", "Avrupa'nın En Eski Bankası", "Yılın Yatırım Bankası"], 0, "", "Banka bu ödülü Aralık 2024'te duyurdu.", "banker24"],
  ]),
  K("kurum", [
    ["İş Bankası'nın yüzen şubesi İş Vapur hangi limanda hizmete açıldı?", ["Haydarpaşa", "Galataport", "Kadıköy", "Pendik"], 1, "", "İş Vapur yılın büyük bölümünde Galataport'ta duruyor.", "vapur"],
    ["İş Vapur, afet durumunda kaç kişiyi barındırabilecek şekilde tasarlandı?", ["50", "150", "300", "1.000"], 2, "", "6 Şubat depremlerinin ardından tasarlandı; afette 300 kişiye kadar barınma sağlayabiliyor.", "vapur2"],
  ], "2026-10-21"),

  // --- İşCep ödülü (isbank.com.tr/bankamizi-taniyin/iscepe-artarda-4kez-dunyanin-en-iyi-bireysel-mobil-bankacilik-uygulamasi-odulu, 2 Kasım 2026) ---
  K("iscep", [
    ["Kasım 2026'da İşCep art arda kaçıncı kez \"Dünyanın En İyi Bireysel Mobil Bankacılık Uygulaması\" seçildi?", ["2. kez", "3. kez", "4. kez", "5. kez"], 2, "", "2023, 2024, 2025 ve 2026: art arda dört yıl.", "odul26"],
  ], "2026-11-02"),

  // --- Kolay Adres tanımlama (isbank.com.tr/kolay-adres, 18 Kasım 2026'da kontrol edildi) ---
  K("iscep", [
    ["Aynı hesaba en fazla kaç Kolay Adres tanımlanabilir?", ["1", "3", "5", "10"], 2, "", "Bir hesaba cep, e-posta, kimlik numarası gibi en fazla 5 Kolay Adres bağlanır.", "kolay"],
    ["Cep numaranı İş Bankası'ndaki hesabına Kolay Adres olarak tanımladıysan, aynı numarayı başka bir bankadaki hesabına da tanımlayabilir misin?", ["Evet, en fazla 2 bankada", "Evet, sınırsız bankada", "Hayır, bir Kolay Adres yalnızca tek bir hesaba bağlanır", "Yalnızca hafta içi mesai saatlerinde"], 2, "", "Her Kolay Adres tek bir IBAN'a bağlanır; numaran bir bankada tanımlıysa başka bankada tanımlanamaz.", "kolay"],
    ["İşCep'te Kolay Adres tanımlama hangi menünün altında?", ["Para Aktar", "Kartlar", "Yatırım", "Başvurular"], 0, "", "Menü yolu: Para Aktar › Kolay Adres Tanımlama.", "kolay"],
  ], "2026-11-18"),

  // --- Ticari Kazanç Hesabı (isbank.com.tr/kazanc-hesap-ticari ve bankanın 18.11.2026 açıklaması) ---
  K("kart", [
    ["Ticari Kazanç Hesabı'nda vadesiz hesapta belirlenen tutarın üstündeki bakiye her iş günü saat kaçta vadeli hesaba aktarılır?", ["12.00", "15.30", "17.45", "23.59"], 2, "", "Aktarım her iş günü saat 17.45'te kendiliğinden yapılır.", "kazanc"],
    ["Ticari Kazanç Hesabı'na aktarılan bakiye ne tür bir faiz getirisi sağlar?", ["Aylık faiz", "Gecelik faiz", "3 aylık faiz", "Yıllık faiz"], 1, "", "Faiz gün gün hesaplanır ve anaparaya eklenir; tatil günleri izleyen iş günü işlenir.", "kazanc"],
    ["Ticari Kazanç Hesabı ile ticari vadesiz hesabın toplamı 1.000.001 – 2.500.000,99 TL arasındaysa vadesiz hesapta ne kadar tutulur?", ["100.000 TL", "250.000 TL", "500.000 TL", "1.000.000 TL"], 1, "", "Tabloda 1.000.001–2.500.000,99 TL diliminin karşısında 250.000 TL yazıyor.", "kazanc"],
    ["Ticari Kazanç Hesabı'nda vadesiz hesaptaki para bir ödemeye yetmezse ne olur?", ["İşlem reddedilir", "Vade sonu beklenir", "Eksik tutar Kazanç Hesabı'ndan otomatik aktarılır", "İşlem ertesi iş günü yapılır"], 2, "", "Eksik kalan tutar Kazanç Hesabı'ndan vadesize anında geçer, ödeme aksamaz.", "kazanc"],
  ], "2026-11-18"),

  // --- 2027 kampanyaları (maximum.com.tr kampanya sayfaları, 1 Ocak 2027'de kontrol edildi; bitişte düşer) ---
  K("kart", [
    ["12 aya varan Amazon Prime kampanyasında Maximiles kart sahibine kaç aylık üyelik veriliyor?", ["3 ay", "6 ay", "9 ay", "12 ay"], 3, "2027-04-30", "Maximiles, Maximiles Select ve Maximiles Black'te süre 12 ay.", "prime"],
    ["12 aya varan Amazon Prime kampanyasında Maximum Kart sahibine kaç aylık üyelik veriliyor?", ["3 ay", "6 ay", "9 ay", "12 ay"], 1, "2027-04-30", "Maximum Kart ve Bankamatik Kartı'nda süre 6 ay.", "prime"],
    ["31 Mayıs 2027'ye kadar Passo'dan alınan EuroLeague maç biletlerinde Maximum Kart'a yüzde kaç indirim var?", ["%5", "%10", "%20", "%50"], 2, "2027-05-31", "İndirim işlem başına %20.", "euroleague"],
    ["Passo'daki EuroLeague bileti kampanyasında Maximum Kart'la işlem başına en fazla kaç TL indirim kazanılabilir?", ["250 TL", "500 TL", "750 TL", "1.000 TL"], 0, "2027-05-31", "İşlem başına kazanılabilecek indirim 250 TL ile sınırlı.", "euroleague"],
    ["Maximum Uniq'teki BKM etkinliklerinin biletlerinde Maximum Kart'a yüzde kaç geri kazanım var?", ["%5", "%10", "%20", "%25"], 1, "2027-06-30", "Kampanya 30 Haziran 2027'ye kadar %10 geri kazandırıyor; biletten önce katılmak gerekiyor.", "uniq"],
    ["BKM etkinliklerinin yapıldığı Maximum Uniq İstanbul'un hangi semtinde?", ["Kadıköy", "Beşiktaş", "Ataşehir", "Maslak"], 3, "2027-06-30", "Kampanya sayfasına göre Maximum Uniq Maslak'ta yer alıyor.", "uniq"],
    ["31 Mayıs 2027'ye kadar İş Bankası Visa logolu bireysel kredi kartlarıyla Emirates biletlerinde kaç USD'ye varan indirim var?", ["100 USD", "200 USD", "300 USD", "500 USD"], 2, "2027-05-31", "İndirim 300 USD'ye kadar çıkıyor.", "emirates"],
  ], "2027-01-01"),

  // --- Aralık 2026 kampanyaları (maximum.com.tr ve isbank.com.tr kampanya sayfaları, 1 Aralık 2026'da kontrol edildi; bitişte düşer) ---
  K("kart", [
    ["Ocak 2027 sonuna kadar Zara mağazalarında Maximum Kart'la kaç vade farksız taksit yapılabiliyor?", ["3 taksit", "6 taksit", "9 taksit", "12 taksit"], 1, "2027-01-31", "Kampanya 31 Ocak 2027'ye kadar vade farksız 6 taksit veriyor.", "zara"],
  ], "2026-12-01"),

  // --- Çiftçi Kadın İmece Kart (isbank.com.tr/is-ticari/ciftci-kadin-imece-kart, 22 Ekim 2026'da kontrol edildi) ---
  K("kart", [
    ["İş Bankası'nın üretici kadınlara özel kartının adı nedir?", ["Çiftçi Kadın İmece Kart", "Toprak Ana Kart", "Bereket Kadın Kart", "Hasat Kart"], 0, "", "Kart, üretim yapan kadın çiftçilere İmece Puan ve faizsiz TARSİM gibi ek avantajlar sunar.", "kadin"],
    ["Çiftçi Kadın İmece Kart'a başvururken üretim hangi belgeyle gösterilebilir?", ["ÇKS, Hayvan Varlık Belgesi ya da Arıcılık Belgesi", "Üniversite diploması", "Ehliyet", "Vergi levhası"], 0, "", "Üretimini ÇKS, Hayvan Varlık ya da Arıcılık Belgesi gibi bir belgeyle göstermen gerekir.", "kadin"],
    ["Çiftçi Kadın İmece Kart'ta kredinin vadesi hasada göre en fazla ne kadar olabilir?", ["3 ay", "6 ay", "1 yıl", "3 yıl"], 2, "", "Vade hasat dönemine göre belirlenir, en fazla bir yıl olur.", "kadin"],
    ["Çiftçi Kadın İmece Kart'ın limiti İşCep'ten teminatsız olarak kaç TL'ye kadar artırılabilir?", ["250.000 TL", "500.000 TL", "1.000.000 TL", "2.000.000 TL"], 3, "", "İşCep'teki limit artışıyla teminatsız limit 2.000.000 TL'ye kadar çıkar.", "kadin"],
    ["Çiftçi Kadın İmece Kart'la anlaşmalı işyerlerinde kazanılan puanın adı nedir?", ["İmece Puan", "MaxiPuan", "Bereket Puan", "Hasat Puan"], 0, "", "Anlaşmalı işyerlerinde kazanılan puanın adı İmece Puan.", "kadin"],
    ["Çiftçi Kadın İmece Kart'la hangi alışverişte İmece Puan kazanılmaz?", ["Mazot", "Tohum", "Gübre", "Yem"], 0, "", "Mazot dışındaki alışverişler puan kazandırır.", "kadin"],
    ["Çiftçi Kadın İmece Kart'la TARSİM tarım sigortası kaç ay faizsiz alınabilir?", ["3 ay", "6 ay", "9 ay", "12 ay"], 2, "", "TARSİM poliçesi 9 ay faizsiz alınır, geri ödemesi hasada bırakılabilir.", "kadin"],
    ["İmece Kart'ın geçtiği anlaşmalı işyerleri hangi ücretsiz uygulamadan bulunur?", ["İmeceMobil", "Maximum Mobil", "İşCep Tarım", "Çiftçi Cep"], 0, "", "Ücretsiz İmeceMobil uygulaması anlaşmalı işyerlerini gösterir.", "kadin"],
    ["Çiftçi Kadın İmece Kart'a nereden başvurulur?", ["İş Bankası şubelerinden", "Sadece e-Devlet'ten", "Tarım Kredi'den", "Sadece Ziraat Odası'ndan"], 0, "", "Başvuru, üretimi gösteren belgeyle şubeden yapılır.", "kadin"],
  ], "2026-10-22"),

  // --- Bilim Fabrikası (İş Bankası'nın 22 Ekim 2026 basın duyurusu; Aksiyon, Ekonomi Politikası vb. haberleri.
  //     Henüz isbank.com.tr'de sayfası yok, açılınca yeniden kontrol edilecek) ---
  K("kurum", [
    ["İş Bankası'nın Ekim 2026'da çocuklar için başlattığı ücretsiz dijital öğrenme platformunun adı nedir?", ["Bilim Fabrikası", "Merak Atölyesi", "Kâşif Akademi", "Deney Kampı"], 0, "", "Bilim Fabrikası, oyun ve deneylerle öğreten ücretsiz bir platform; 22 Ekim 2026'da duyuruldu.", "bilim"],
    ["Bilim Fabrikası'nı İş Bankası hangi teknoloji şirketiyle geliştirdi?", ["Imona Technologies", "Softtech", "Turkcell", "Aselsan"], 0, "", "Platform, Imona Technologies ile birlikte geliştirildi.", "bilim"],
    ["Bilim Fabrikası'nda çocukların topladığı puanlar neye eklenir?", ["Seçtikleri şehrin puanına", "Okulun bütçesine", "Velinin MaxiPuan'ına", "Hiçbir yere, sadece eğlence için"], 0, "", "Çocuk katılırken şehrini seçer; görevleri bitirdikçe şehrinin puanı yükselir.", "bilim"],
    ["Hangisi Bilim Fabrikası'nın konuları arasında yok?", ["Devre tasarımı", "Kimya", "Tarım", "Futbol taktikleri"], 3, "", "Konular: matematik, devre tasarımı, mantık ve bulmaca, kimya, biyoloji ve tarım.", "bilim"],
    ["Bilim Fabrikası'nın öğretmen materyallerine hangi kuruluşun Öğretmen Ağı geri bildirim verdi?", ["Eğitim Reformu Girişimi", "TÜBİTAK", "Türk Eğitim Vakfı", "YÖK"], 0, "", "İçerikler, Eğitim Reformu Girişimi'nin (ERG) yürüttüğü Öğretmen Ağı'nın görüşleriyle hazırlandı.", "bilim"],
    ["Bilim Fabrikası'nı kullanmak ne kadar?", ["Ücretsiz", "Aylık abonelikle", "Ders başına ücretle", "Yıllık üyelikle"], 0, "", "Platform ücretsiz ve Türkiye'nin her yerinden açılıyor.", "bilim"],
  ], "2026-10-22")
);
const ISQ = ISQ_ALL.filter((q) => !q[3] || new Date() <= new Date(q[3] + "T23:59:59"));
