// Üst şeridin (GÜNDEM / YENİ) elle yazılan satırları (2 Ocak 2027). Ana sayfadaki şerit (anasayfa.js) ve Gündem sayfası (gundem.js) aynı listeyi okur.
// Resmî Gazete, kurum duyurusu ve son dakika satırları burada değildir; onlar kendi veri dosyalarından gelir.
window.GundemVeri = {
  // Elle yazılan gündem satırları: [adres, cümle (HTML), şeritteki son gün, sayım anahtarı, yazıldığı gün]. Gündem sayfasında yazıldığı günden sonra, son günü geçince 3 gün daha durur.
  UST: [
    // 25 Kasım 2026: İş Yatırım (İş Bankası iştiraki) YK başkanlığı; kaynak İş Yatırım'ın 24.11.2026 tarihli KAP açıklaması (CNBC-e, Investing, Banka Dünyası aynı bilgi).
    // Yalnızca açıklamada yazanlar: Özşuca 24.11.2026 itibarıyla YK üyeliğinden ayrıldı, görev dağılımında Ayvacı başkan seçildi, GM Devecioğlu YK üyesi atandı (ilk genel kurul onayına sunulacak).
    // Ayvacı'nın İş Bankası'ndaki yeni unvanı BDDK iznine bağlı olduğundan yazılmaz. Kullanıcı isteği: üst şeritte 2-3 gün → 27 Kasım'dan sonra kendiliğinden kalkar.
    ["https://www.cnbce.com/borsa/is-yatirimda-yeni-donem-yonetim-kurulu-baskani-degisti-h42547", "📈 İş Bankası iştiraki <b>İş Yatırım'da</b> yeni dönem: Ebru Özşuca'nın yerine Yönetim Kurulu Başkanlığına <b>Kenan Ayvacı</b> seçildi; Genel Müdür <b>Serhat Devecioğlu</b> da yönetim kuruluna katıldı<small>KAP açıklaması, 24 Kasım 2026 · CNBC-e ↗</small>", "2026-11-27", "isyatirim-baskan", "2026-11-25"],
    // 23 Kasım 2026: İş Bankası–DenizBank Maximum iş birliği (DHA, AA, Fintech Dünyası aynı açıklama). 24 Kasım: bağlantı İş Bankası'nın kendi duyurusuna çevrildi. Yalnızca açıklamada
    // yazanlar: imzalayanlar ve unvanları, 6 Aralık 2026, "500 bini aşkın" üye iş yeri, Çınar'ın sözleri birebir (art arda gelen iki cümle). İmza yeri/tarihi açıklamada yok, yazılmaz.
    // "ust" işareti: ana sayfanın en üstündeki GÜNDEM şeridinde geçer (alttaki kayan yazıda tekrar etmez); geçiş gününe kadar kalır.
    // (5 Kasım'daki DenizBank duyurusu satırı bunun yerine kaldırıldı.)
    ["https://www.isbank.com.tr/bankamizi-taniyin/is-bankasi-ve-denizbanktan-odeme-sistemlerinde-is-birligi", "🤝 <b>İş Bankası ile DenizBank</b> Maximum'un 25. yılında ödeme sistemlerinde iş birliğine imza attı: DenizBank kredi kartları <b>6 Aralık 2026</b> itibarıyla Maximum özellikleri kazanıyor<small>İş Bankası duyurusu ↗</small>", "2026-12-06", "denizbank-maximum", "2026-11-23"],
    ["https://www.isbank.com.tr/bankamizi-taniyin/is-bankasi-ve-denizbanktan-odeme-sistemlerinde-is-birligi", "✍️ Anlaşmayı İş Bankası Genel Müdürü <b>H. Cahit Çınar</b> ve DenizBank Genel Müdürü <b>Recep Baştuğ</b> imzaladı. Çınar: “İki bankanın deneyimini, teknolojik altyapısını ve yaygın erişimini bir araya getirerek ödeme sistemlerinde daha büyük bir ölçek ve daha geniş bir etki alanı oluşturmayı hedefliyoruz. Tüm DenizBank müşterilerine ‘Maximum dünyasına hoş geldiniz’ diyoruz”", "2026-12-06", "denizbank-cinar", "2026-11-23"],
    ["https://www.isbank.com.tr/bankamizi-taniyin/is-bankasi-ve-denizbanktan-odeme-sistemlerinde-is-birligi", "🛍️ DenizBank kredi kartı kullanıcıları Maximum'un <b>500 bini aşkın</b> üye iş yerinde taksitli alışveriş yapabilecek; DenizBank üye iş yerleri de Maximum Kart sahiplerine açılacak", "2026-12-06", "denizbank-isyeri", "2026-11-23"],
  ],
  // Sitede yeni: [simge, ad, kısa not, sitedeki yeri, başlangıç günü]. Şeritte 5 gün, Gündem sayfasında 14 gün durur.
  YENI: [
    ["🗓️", "2027’de ne değişti?", "asgari ücret, vergi, kredi, kart ve EFT kuralları resmî kaynağıyla tek sayfada", "2027.html", "2026-12-27"],
    ["💼", "Maaş Hesabı", "Hesaplamalar'da: brütten nete, netten brüte; 2026 ile 2027 yan yana", "hesap.html#maas", "2026-12-23"],
    ["🛡️", "Siber Nabız", "KVKK veri ihlali duyuruları ve günün siber güvenlik haberleri", "siber.html", "2026-12-16"],
    ["🏢", "Ticari Kazanç Hesabı", "Bankacılık'ta: bakiyeni ve oranı yaz, gecelik getiriyi gör", "banka.html#tkh", "2026-11-18"],
    ["📱", "Kolay Adres", "İşCep ipuçlarında: IBAN yerine cep numaranla para al", "isbank.html#iscep", "2026-11-18"],
    ["🔨", "Bölge Nabzı", "Büyük satışlar: bölgendeki icra, iflas ve taşınmaz satışı haberleri", "bolge.html", "2026-11-18"],
    ["📝", "Dilekçe Örnekleri", "Hesaplamalar'da: 55 hazır dilekçe: PDF ya da Word, ekrana imza, süre hatırlatıcısı", "dilekce.html", "2026-11-14"],
    ["↩️", "Geri · 🏠 · ↑", "sayfalarda aşağı inince sağ altta, kaydırma çubuğunun yanında; bilgisayarda 📱 Telefonda aç sol altta", "haberler.html", "2026-11-13"],
    ["🌓", "Görünüm", "artık takvimin hemen altında: Açık · Koyu · Sistem", "#datec", "2026-11-13"],
    ["🖥️", "Bilgisayarda", "ana sayfa ve 10 sayfa geniş ekranda iki sütun", "banka.html", "2026-11-11"],
    ["☕", "Sabah bandı", "bilgisayarda daha uzun: çeyrek, faiz, PPK, kampanya ve kurum duyurusu", "#acilis", "2026-11-13"],
    ["🧭", "Pusula", "Hesaplamalar'da: telefonu düz tut, yönünü gör", "hesap.html#pusula", "2026-11-06"],
    ["🏬", "Bölge Nabzı", "AVM & proje düğmesi: yerel firmaların mağaza ve proje haberleri", "bolge.html", "2026-11-06"],
    ["🌍", "Bölge Nabzı › Dünya", "24 ülkede ekonomi, ticaret ve gurbetçi haberleri", "bolge.html#dunya", "2026-11-05"],
    ["🚗", "Bölge Nabzı", "trafik kazası ve dolandırıcılık haberleri de bölgende", "bolge.html", "2026-11-05"],
    ["⭐", "Favorilerim", "sık kullandığın 8 aracı ana sayfaya sabitle", "#fav", "2026-11-05"],
    ["📍", "Bölge Nabzı", "ilini ya da ilçeni seç: atama, vefat, yatırım, konkordato…", "bolge.html", "2026-10-29"],
    ["🧭", "Yol Gösteren", "firmayı tanımak için resmî kaynaklar tek yerde", "firma.html", "2026-10-28"],
    ["💡", "Pratik", "Hesaplamalar'da kısayollar: yüzde, KDV, tarih, mesafe…", "hesap.html#klavye", "2026-10-27"],
    ["🎁", "Kampanyalar", "İş Bankası, Maximum ve Maximiles tek ekranda; arama ve \"Bana uygun\"", "isbank.html#maximum", "2026-10-29"],
  ],
};
