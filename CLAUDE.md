# SadoDepo güvenlik kuralları

Bu depo **herkese açık**. Commit'ler, silinmiş dallar ve GitHub Actions logları dahil her şeyi herkes görebilir.

## Asla yapma
- Banka sitelerinden (isbank.com.tr, maximum.com.tr vb.) ham sayfa kaynağı, script listesi, HTML ya da "keşif" çıktısını depoya yazma. Bu kural geçici dallar için de geçerli.
- Keşif ya da deneme amacıyla banka sitelerini GitHub Actions üzerinden tarama. Actions logları da herkese açık.
- Herhangi bir API anahtarı, token ya da şifreyi commit etme. Sitenin kendi Firebase web yapılandırması (alerts.html) bu kuralın dışında, çünkü tarayıcıda zaten görünür olacak şekilde tasarlandı.

## Bunun yerine
- Bir banka sayfasının yapısını öğrenmek gerekiyorsa kullanıcıdan ekran görüntüsü ya da sayfa kaynağı iste.
- Veri çeken script'ler yalnızca işlenmiş ve gereken alanları içeren JSON yazsın, ham yanıtı kaydetmesin.

> Neden: Geçmişte depoya yazılan bir keşif çıktısı üçüncü tarafa ait bir anahtar içerdiği için sorun yarattı. Benzeri tekrarlanmasın diye bu kurallar var.

## İçerik dikkat kuralı (27 Ekim 2026)
Site herkese açık; yanlış ya da abartılı tek bir cümle bile ziyaretçiyi yanıltır ve sitenin güvenilirliğini zedeler.
- Kaynağın açıkça söylediğini yorumundan ayır. Açıklanmamış bilgiyi (ödeme takvimi, başvuru yeri, tutar…) kesinmiş gibi yazma, "henüz açıklanmadı" de.
- Yorum gerekiyorsa "… olabilir" diye belli et ve genel, savunulabilir bir mantığa dayandır; kişi, banka ya da kurum hakkında yeni iddia üretme.
- Rakam, tarih, kişi adı ve unvanı yalnızca kaynakta gördüğün gibi yaz.
- İş Bankası hakkında olumsuz, tartışmalı ya da müşteriyi şubeye/kanala yönlendiren ifade yazma. Emin değilsen o cümleyi hiç yazma.

> Neden: 26 Ekim'deki Tera/Pusula duyurusunun "Bankacılığa etkisi" notunda kaynakta olmayan "yatırımcı başvuruları İş Bankası üzerinden yürüyecek" ifadesi yazılmıştı.

## Yazım kuralı (25 Kasım 2026)
Sitede görünen kendi metinlerimizde (özet, açıklama, başlık, duyuru, kayan yazı) TDK yazımı kullanılır.
- **Resmî Gazete** şapkalı î ile yazılır; "resmî", "millî" gibi kelimeler de öyle. Türkçe karakterler (ç, ğ, ı, İ, ö, ş, ü) eksiksiz olmalı.
- Şapkalı yazılanlar (24 Aralık 2026 taramasında düzeltildi, yeni metinlerde de böyle yazılır): **dâhil**, **nakdî / gayrinakdî** (sıfat olarak; "fonun nakdi" gibi iyelik ekli kullanım şapkasız kalır), **tarihî** (tarihî bina), **dinî**, **hâlâ**, **kâr**, **zekâ**, **imkân**, **mekân**.
- Haber sitelerinden alınan başlıklar, kaynak adları ve mevzuatın kendi adı olduğu gibi kalır; onlar alıntıdır.

> Neden: Günlük Resmî Gazete özetlerinde "Resmi Gazete" yazılıyordu. Site sahibi her metinde TDK yazımını istiyor.

## Satır içi kod kuralı (15 Aralık 2026)
Bütün sayfaların güvenlik kuralı (CSP) satır içi kodu çalıştırmaz: `script-src` yalnızca sitenin kendi dosyalarına, gstatic.com ve Firebase'e izin verir.
- Sayfaya `<script> … </script>` içinde kod yazma; kodu ayrı bir `.js` dosyasına koy, `<script src="…">` ile bağla.
- `onclick="…"`, `onerror="…"`, `onsubmit="…"` gibi öznitelikler çalışmaz (JS içinde üretilen HTML'de de). `addEventListener` ya da sayfadaki ortak dinleyiciler kullanılır: `data-gonderme="yok"` (form gönderilmez) ve `data-hata="sil"` (yüklenemeyen görsel kaldırılır) kalkan.js'te hazır.
- Dışarıdan betik ekleme (CDN dahil). Gereken kütüphane `lib/` altına konur (Leaflet ve ziyaret sayacı betiği orada).
- Veriden gelen her metin sayfaya `Ortak.esc(…)` ile yazılır.
- Değişiklikten sonra `test/tarama_sayfa.js` çalıştır: engellenen kod konsolda hata olarak görünür.

> Neden: 33 sayfada satır içi koda izin vardı; veriye sızan bir etiketin çalışmasını önleyen asıl engel bu izin kaldırılınca devreye giriyor.

## Siber Nabız kuralı (16 Aralık 2026)
siber.html yalnızca **resmî duyuruları** (KVKK veri ihlali bildirimleri) ve **yayımlanmış haberleri** gösterir.
- Fidye gruplarının sızıntı sitelerindeki iddialar, "karanlık ağda paylaşıldı" türü doğrulanmamış bilgiler ve ransomware.live gibi izleme sitelerinin kayıtları siteye yazılmaz (site sahibine özel sabah özetinde kalır).
- KVKK listesinde (data/siber_kvkk.json, 22 Aralık 2026) yalnızca kuruluş adı, yayın tarihi ve KVKK bağlantısı bulunur; kişi sayısı, özet, yorum eklenmez, isteyen KVKK'nin sayfasında okur. Türkiye'deki bankalar listede kalır; İş Bankası ile iştirakleri ve şahıs adına yapılan duyurular alınmaz (scripts/kvkk_duyuru.py süzer).
- İş Bankası ile ilgili siber haber ya da duyuru bu sayfaya alınmaz (scripts/siber_haber.py bunu süzer; elle de ekleme).
- Bankalar bölümü (data/siber_banka.json, 18 Aralık 2026) süresizdir ve elle yazılır: yalnızca bankanın kendisinin ya da resmî kurumun doğruladığı, yayımlanmış olaylar; her olayda kaynak bağlantısı. Saldırganların iddiaları ve Türkiye'deki bankalar bu listeye eklenmez (Türkiye için KVKK sekmesi yeterli).
- İki veri dosyası ayrıdır ve ikisini de otomatik adım yazar: data/siber_kvkk.json kvkk.yml ile günde iki kez, data/siber_haber.json haberler.yml ile; birbirine karıştırma, elle düzenleme.

> Neden: Site herkese açık; suç gruplarının doğrulanmamış iddialarını firma adıyla yayımlamak firmaya haksız yere zarar verebilir ve siteyi sorumlu duruma düşürebilir.

## Bağlantı izni kuralı (22 Aralık 2026)
CSP'de `connect-src` ve `frame-src` artık yalnızca kullanılan sitelere izin verir (önceden "her https adresi"ydi).
- Sayfaya dışarıdan veri çeken yeni bir adres (fetch, Firebase, harita, video çerçevesi) eklenirse 35 sayfanın CSP satırına da eklenir; yoksa istek sessizce engellenir.
- Veriden gelen bağlantılar `Ortak.url(…)` ile yazılır: yalnızca https ya da sitenin kendi sayfası geçer.
- GitHub görevlerindeki hazır adımlar (actions/checkout vb.) sürüm etiketi yerine sabit commit koduyla bağlanır.

> Neden: Açık bir kod hatası olursa verinin yabancı bir adrese gönderilebileceği yolları kapatmak için.

## Soru havuzu kuralı (28 Aralık 2026)
isq.js'teki her yeni sorunun sonunda kısa açıklaması ve kaynağı olur: `[soru, şıklar, doğru, "son geçerlilik", "kısa açıklama", "kaynak anahtarı"]`.
- Açıklama tek kısa cümledir ve yalnızca kaynağın sayfasında yazan bilgiyi söyler; kaynak anahtarı ISQ_KAYNAK'a eklenir. Kaynakta bulunamazsa açıklama boş kalır.
- Bitişi olan kampanya ve ayrıcalık sorularına son geçerlilik tarihi yazılır; İş Black soruları her dönem başında bankanın sayfasından yenilenir.

> Neden: Cevaptan sonra ziyaretçi doğrusunu ve nereden bakacağını görür; süresi geçen bilgi sitede kalmaz.
