/* y2027-veri.js — "2027’de ne değişti?" sayfasının (2027.html) bütün rakamları burada durur.
   KURAL: Buraya yalnızca resmî metinde (Resmî Gazete, TCMB, BDDK, GİB, Emniyet, bakanlıklar) okunan rakam yazılır. Basın tahmini yazılmaz.
   Açıklanmayan her şeyin 2027 değeri null’dır; sayfa onu kendiliğinden "Henüz açıklanmadı" diye gösterir.

   AÇIKLANINCA NE YAPILIR?
   1) İlgili "y27: null" yerine, yanındaki y26 ile AYNI biçimde 2027 rakamlarını yaz.
   2) Aynı yerdeki "k27: null" yerine kaynağını yaz: { ad, t: "YYYY-AA-GG", s: Resmî Gazete sayısı, u: "https://…" }.
   3) En alttaki "kontrol" tarihini güncelle, sw.js sürümünü 1 artır. Sayaçlar, mühürler ve karşılaştırmalar kendiliğinden değişir.
   Gelir vergisi dilimleri çıkınca hesapp.js içindeki MAAS_YIL[2027].dilim de doldurulur (Maaş Hesabı oradan okur). */
(function () {
  var RG = "https://www.resmigazete.gov.tr/eskiler/";
  function rg(t, s, yol, ad) { return { ad: ad, t: t, s: s, u: RG + yol }; }
  function bddk(t, s, no) { return { ad: "BDDK Kurul Kararı (" + s + ")", kurum: "BDDK", t: t, s: s, u: "https://www.bddk.org.tr/Mevzuat/DokumanGetir/" + no }; }

  window.Y2027 = {
    kontrol: "2027-01-02", // 2 Ocak 2027'de 33478 sayılı gazeteyle birlikte bakıldı; Resmî Gazete’nin en son bakılan sayısı

    // ---------- 1) Asgari ücret ----------
    asgari: {
      y26: { gun: 1101, brut: 33030, net: 28075.5 },
      y27: { gun: 1432.2, brut: 42966, net: 36521.1 },
      k26: rg("2025-12-26", 33119, "2025/12/20251226-6.pdf", "Asgari Ücret Tespit Komisyonu Kararı"),
      k27: rg("2026-12-25", 33471, "2026/12/20261225-6-1.pdf", "Asgari Ücret Tespit Komisyonu Kararı")
    },

    // ---------- 2) Gelir vergisi dilimleri: [üst sınır, oran]; son dilimin üst sınırı null ----------
    gelir: {
      y26: {
        ucret: [[190000, 15], [400000, 20], [1500000, 27], [5300000, 35], [null, 40]],
        diger: [[190000, 15], [400000, 20], [1000000, 27], [5300000, 35], [null, 40]]
      },
      y27: {
        ucret: [[240000, 15], [500000, 20], [1900000, 27], [6700000, 35], [null, 40]],
        diger: [[240000, 15], [500000, 20], [1270000, 27], [6700000, 35], [null, 40]]
      },
      k26: rg("2025-12-31", "33124|5. mükerrer", "2025/12/20251231M5-30.pdf", "Gelir Vergisi Genel Tebliği (Seri No: 332)"),
      k27: rg("2026-12-31", "33477|5. mükerrer", "2026/12/20261231M5-20.pdf", "Gelir Vergisi Genel Tebliği (Seri No: 337)")
    },

    // ---------- 3) Motorlu taşıtlar vergisi (yıllık, TL) ----------
    // Sütunlar taşıt yaşı: 1-3, 4-6, 7-11, 12-15, 16 ve üstü
    mtv: {
      y26: {
        // Tescili 1.1.2018 ve sonrası: her motor grubu için [taşıt değeri üst sınırı (null = üstü), [5 yaş grubu]]
        yeni: [
          [[309100, [5750, 4010, 2238, 1689, 593]], [541500, [6319, 4409, 2459, 1861, 655]], [null, [6902, 4807, 2693, 2032, 706]]],
          [[309100, [10016, 7510, 4354, 3077, 1181]], [541500, [11023, 8264, 4794, 3375, 1290]], [null, [12028, 9012, 5220, 3685, 1408]]],
          [[775100, [19472, 15226, 8948, 5458, 2113]], [null, [21251, 16600, 9775, 5964, 2307]]],
          [[775100, [30679, 23625, 13886, 8264, 3248]], [null, [33474, 25784, 15147, 9012, 3547]]],
          [[968100, [46027, 33413, 20874, 12465, 4930]], [null, [50217, 36448, 22768, 13606, 5378]]],
          [[1937500, [64175, 55837, 34878, 18758, 6875]], [null, [70018, 60905, 38053, 20466, 7503]]],
          [[1937500, [97744, 87954, 52976, 26443, 9684]], [null, [106641, 95940, 57791, 28839, 10578]]],
          [[3101800, [153684, 132712, 78152, 34878, 13886]], [null, [167671, 144770, 85271, 38053, 15147]]],
          [[3683200, [251554, 188627, 111714, 50206, 19472]], [null, [274415, 205781, 121873, 54769, 21251]]]
        ],
        // Tescili 31.12.2017 ve öncesi: her motor grubu için [5 yaş grubu]
        eski: [
          [5750, 4010, 2238, 1689, 593], [10016, 7510, 4354, 3077, 1181], [17705, 13829, 8145, 4957, 1917],
          [27898, 21478, 12624, 7510, 2958], [41840, 30372, 18977, 11333, 4479], [58347, 50754, 31704, 17044, 6255],
          [88859, 79955, 48158, 24031, 8813], [139721, 120647, 71048, 31704, 12624], [228681, 171485, 101555, 45632, 17705]
        ],
        moto: [[1069, 799, 589, 362, 136], [2214, 1676, 1069, 589, 362], [5719, 3398, 1676, 1069, 589], [13876, 9167, 5719, 4540, 2214]]
      },
      y27: {
        // %27,83 artış; yayımlanan tabloyla satır satır karşılaştırıldı (1 Ocak 2027)
        yeni: [
          [[395100, [7350, 5125, 2860, 2159, 758]], [692100, [8077, 5636, 3143, 2378, 837]], [null, [8822, 6144, 3442, 2597, 902]]],
          [[395100, [12803, 9600, 5565, 3933, 1509]], [692100, [14090, 10563, 6128, 4314, 1649]], [null, [15375, 11520, 6672, 4710, 1799]]],
          [[990800, [24891, 19463, 11438, 6976, 2701]], [null, [27165, 21219, 12495, 7623, 2949]]],
          [[990800, [39216, 30199, 17750, 10563, 4151]], [null, [42789, 32959, 19362, 11520, 4534]]],
          [[1237500, [58836, 42711, 26683, 15934, 6302]], [null, [64192, 46591, 29104, 17392, 6874]]],
          [[2476700, [82034, 71376, 44584, 23978, 8788]], [null, [89504, 77854, 48643, 26161, 9591]]],
          [[2476700, [124946, 112431, 67719, 33802, 12379]], [null, [136319, 122640, 73874, 36864, 13521]]],
          [[3965000, [196454, 169645, 99901, 44584, 17750]], [null, [214333, 185059, 109001, 48643, 19362]]],
          [[4708200, [321561, 241121, 142804, 64178, 24891]], [null, [350784, 263049, 155790, 70011, 27165]]]
        ],
        eski: [
          [7350, 5125, 2860, 2159, 758],
          [12803, 9600, 5565, 3933, 1509],
          [22632, 17677, 10411, 6336, 2450],
          [35662, 27455, 16137, 9600, 3781],
          [53484, 38824, 24258, 14486, 5725],
          [74584, 64878, 40527, 21787, 7995],
          [113588, 102206, 61560, 30718, 11265],
          [178605, 154223, 90820, 40527, 16137],
          [292322, 219209, 129817, 58331, 22632]
        ],
        moto: [[1366, 1021, 752, 462, 173], [2830, 2142, 1366, 752, 462], [7310, 4343, 2142, 1366, 752], [17737, 11718, 7310, 5803, 2830]]
      },
      k26: rg("2025-12-31", "33124|5. mükerrer", "2025/12/20251231M5-23.pdf", "Motorlu Taşıtlar Vergisi Genel Tebliği (Seri No: 58)"),
      k27: rg("2026-12-31", "33477|5. mükerrer", "2026/12/20261231M5-15.pdf", "Motorlu Taşıtlar Vergisi Genel Tebliği (Seri No: 59)"),
      // Yalnızca elektrik motoru olan otomobil: aynı satırın %25’i, motor gücüne göre
      kElektrik: rg("2026-12-31", "33477|5. mükerrer", "2026/12/20261231M5-15.pdf", "Motorlu Taşıtlar Vergisi Genel Tebliği (Seri No: 59)")
    },

    // ---------- 4) Harçlar (TL) ----------
    harc: [
      { id: "pasaport", ad: "Pasaport", not: "Yalnızca harç tutarı; pasaport defterinin 2027 bedeli 1.727 TL, ayrıca ödenir.",
        satir: ["6 aya kadar", "1 yıl", "2 yıl", "3 yıl", "3 yıldan uzun"],
        y26: [2806.5, 4103, 6698.5, 9516, 13410.4], y27: [3587.5, 5244.8, 8562.6, 12164.3, 17142.5],
        k26: rg("2025-12-31", "33124|5. mükerrer", "2025/12/20251231M5-28.pdf", "Harçlar Kanunu Genel Tebliği (Seri No: 98)"), k27: rg("2026-12-31", "33477|5. mükerrer", "2026/12/20261231M5-18.pdf", "Harçlar Kanunu Genel Tebliği (Seri No: 100)") },
      { id: "ehliyet", ad: "Ehliyet", not: "Yalnızca harç tutarı; sürücü belgesinin 2027 kâğıt bedeli 2.160 TL, ayrıca ödenir.",
        satir: ["A sınıfı (A1 ve A2 dâhil)", "B sınıfı", "F ve H sınıfı", "Uluslararası sürücü belgesi", "Diğer sınıflar"],
        y26: [2239.9, 6754.6, 2239.9, 4500.1, 11271.2], y27: [2863.2, 8634.4, 2863.2, 5752.4, 14407.9],
        k26: rg("2025-12-31", "33124|5. mükerrer", "2025/12/20251231M5-28.pdf", "Harçlar Kanunu Genel Tebliği (Seri No: 98)"), k27: rg("2026-12-31", "33477|5. mükerrer", "2026/12/20261231M5-18.pdf", "Harçlar Kanunu Genel Tebliği (Seri No: 100)") },
      { id: "cikis", ad: "Yurt dışı çıkış", not: "Yurt dışına her çıkışta kişi başı alınır. 2026 tutarıyla önceden yapılan ödemeler 10 Ocak 2027 dâhil geçerli.",
        satir: ["Yurt dışı çıkış harcı"],
        y26: [1250], y27: [1590],
        k26: rg("2025-12-31", "33124|5. mükerrer", "2025/12/20251231M5-17.pdf", "Yurt dışı çıkış harcı düzenlemesi"), k27: rg("2026-12-31", "33477|5. mükerrer", "2026/12/20261231M5-9.pdf", "Yurt Dışına Çıkış Harcı Tebliği (Seri No: 2)") }
    ],

    // ---------- 4b) Trafik cezaları (TL) ----------
    // hiz: [aşılan hız alt, üst (null = üstü), 2026, 2027, ehliyetin geri alındığı gün (0 = yok)]
    ceza: {
      ici: [[6, 10, 2000, 2556, 0], [11, 15, 4000, 5113, 0], [16, 20, 6000, 7669, 0], [21, 25, 8000, 10226, 0], [26, 35, 12000, 15339, 0], [36, 45, 15000, 19174, 0], [46, 55, 20000, 25566, 30], [56, 65, 25000, 31957, 60], [66, null, 30000, 38349, 90]],
      disi: [[11, 15, 2000, 2556, 0], [16, 20, 4000, 5113, 0], [21, 25, 6000, 7669, 0], [26, 30, 8000, 10226, 0], [31, 40, 12000, 15339, 0], [41, 50, 15000, 19174, 0], [51, 60, 20000, 25566, 30], [61, 70, 25000, 31957, 60], [71, null, 30000, 38349, 90]],
      satir: [["Kırmızı ışıkta geçmek", 5000, 6391], ["Elde telefon", 5000, 6391], ["Emniyet kemeri takmamak", 2500, 3195], ["Motosiklette kask takmamak", 2500, 3195], ["Çocuğu koltuksuz ya da kemersiz taşımak", 5000, 6391], ["Alkollü araç kullanmak, ilk kez", 25000, 31957]],
      // Otomobilin hız sınırları: [km/s, yazı]. Genel sınırlar 50, 90, 110, 120; 130 ve 140 Bakanlığın belirlediği otoyollarda. Şehir içinde levhayla 82’ye kadar çıkabiliyor.
      sinir: { ici: [[30, "levhayla"], [50, "levha yoksa"], [70, "levhayla"], [82, "levhayla"]], disi: [[90, "iki yönlü"], [110, "bölünmüş"], [120, "otoyol"], [130, "otoyol"], [140, "otoyol"]] },
      kSinir: { ad: "Emniyet Genel Müdürlüğü, yasal hız sınırları", u: "https://trafik.gov.tr/asiri-hiz" },
      k26: rg("2026-02-27", 33181, "2026/02/20260227-0.htm", "7574 sayılı Kanun"),
      k27: { ad: "Emniyet Genel Müdürlüğü, 2027 Yılı Trafik İdari Para Ceza Rehberi", kurum: "Emniyet", not: "2027 ceza rehberi", u: "https://www.trafik.gov.tr/kurumlar/trafik.gov.tr/trafik-para-cezasi/2027/2027-Yili-Trafik-Idari-Para-Ceza-Rehberi.pdf" }
    },

    // ---------- 5) Diğer değişiklikler ----------
    // ek: başka dayanaklar, [[kaynak, bağlantı yazısı], …].
    // k26: 2026 rakamının ayrı kaynağı (değişiklik metni eski rakamı da yazıyorsa gerekmez).
    // g: maas | vergi | arac | banka | saglik | gunluk. İlki kartın duracağı başlık, ötekiler süzgeçte de çıkacağı yerler.  y27 null ise kart "Henüz açıklanmadı" olur.
    // Birden çok sınırı olan kalemde y26/y27 yerine tablo: [satır, 2026, 2027]; y27: true yazılır. Sütun adı farklıysa sut: ["…", "…"].
    // yeni: "YYYY-AA-GG" kartta bir hafta "Yeni" yazar.  ara: aramada bulunması için eş anlamlı sözcükler.
    kalem: [
      { id: "bagli", g: "maas", ik: "🔗", ad: "Asgari ücretle birlikte değişenler", y27: true, baslik: "Tutar (TL)", tablo: [["İşsizlik maaşı, asgari ücretlide", "13.111,72", "17.055,96"], ["İşsizlik maaşı, en çok", "26.223,44", "34.111,91"], ["Genel sağlık sigortası primi, aylık", "1.981,80", "2.577,96"], ["SGK priminin kesildiği en yüksek maaş", "297.270", "386.694"], ["BES’te devlet katkısı, yılda en çok", "79.272", "103.118,40"]],
        ac: "Hepsi brüt asgari ücrete bağlı; 2027 tutarlarını kurallarına göre biz hesapladık. İşsizlik maaşında damga vergisi düşüldü. Sağlık primi, sigortası olmayıp primini kendi ödeyenler için.",
        ek: [[{ u: "https://www.iskur.gov.tr/is-arayan/issizlik-sigortasi/issizlik-odenegi/" }, "İşsizlik maaşı kuralı"], [{ u: "https://www.sgk.gov.tr/Content/Post/2e0c9e1a-2cfe-4456-af10-49d3de0c58ba/Prime-Esas-Kazanc-Miktarlari-2026-01-14-10-35-39" }, "SGK sınırları"], [rg("2026-01-07", 33130, "2026/01/20260107-1.pdf", "Cumhurbaşkanı Kararı (10811)"), "BES kararı"]],
        k27: rg("2026-12-25", 33471, "2026/12/20261225-6-1.pdf", "Asgari Ücret Tespit Komisyonu Kararı") },
      { id: "degerleme", g: "vergi", ik: "📈", ad: "Yeniden değerleme oranı", y26: "%25,49", y27: "%27,83",
        ac: "Vergi, harç ve cezaların çoğunda yeni yıl artışının başlangıç noktası. Bazı kalemlerde Cumhurbaşkanı kararıyla farklı oran uygulanabilir.",
        k26: rg("2025-12-31", "33124|5. mükerrer", "2025/12/20251231M5-23.pdf", "MTV Genel Tebliği (Seri No: 58), madde 3"),
        k27: rg("2026-11-24", 33440, "2026/11/20261124-3.htm", "Vergi Usul Kanunu Genel Tebliği (Sıra No: 599)") },
      { id: "telefon", g: "gunluk", ik: "📲", ad: "Yurt dışından getirilen telefonun kaydı", y26: "54.258 TL", y27: "69.358 TL",
        ac: "Yolcunun yanında getirdiği telefonu kullanıma açtırırken ödediği kayıt harcı.",
        k27: rg("2026-12-31", "33477|5. mükerrer", "2026/12/20261231M5-18.pdf", "Harçlar Kanunu Genel Tebliği (Seri No: 100)") },
      { id: "istisna", g: "maas vergi", ik: "🍽️", ad: "Yemek, yol ve kira istisnası", y27: true, baslik: "Vergiye girmeyen tutar", tablo: [["Yemek parası, günlük", "300 TL", "380 TL"], ["Yol parası, günlük", "158 TL", "200 TL"], ["Konut kira geliri, yıllık", "58.000 TL", "74.000 TL"]],
        ac: "Çalışana ödenen yemek ve yol parası ile konut kira gelirinin gelir vergisinden istisna tutulan kısmı yükseldi.",
        k27: rg("2026-12-31", "33477|5. mükerrer", "2026/12/20261231M5-20.pdf", "Gelir Vergisi Genel Tebliği (Seri No: 337)") },
      { id: "fatura", g: "vergi", ik: "🧮", ad: "Fatura düzenleme sınırı", y26: "12.000 TL", y27: "15.000 TL",
        ac: "Firmaların doğrudan gider yazabileceği demirbaş sınırı da aynı tutara çıktı.",
        k27: rg("2026-12-31", "33477|5. mükerrer", "2026/12/20261231M5-22.pdf", "Vergi Usul Kanunu Genel Tebliği (Sıra No: 602)") },
      { id: "engelli", g: "arac vergi", ik: "♿", ad: "Engelliler için ÖTV’siz araçta bedel sınırı", y26: "2.873.900 TL", y27: "3.673.700 TL",
        ac: "ÖTV istisnasıyla alınabilecek aracın bedeli bu sınırı aşamaz.",
        k27: rg("2026-12-31", "33477|5. mükerrer", "2026/12/20261231M5-11.pdf", "ÖTV (II) Sayılı Liste Tebliği (Seri No: 18)") },
      { id: "emlak", g: "vergi", ik: "🏠", ad: "Evin ve arsanın vergi değeri", y26: null, y27: "%27,83 artıyor", y27not: "emlak vergisi de aynı oranda",
        ac: "Vergi değeri artık yeniden değerleme oranının tamamı kadar artıyor; 7566 sayılı Kanun’dan önce yarısı kadar artardı. Vergi belediyeye iki taksitte ödenir.",
        ek: [[rg("2025-12-31", "33124|5. mükerrer", "2025/12/20251231M5-27.pdf", "Emlak Vergisi Kanunu Genel Tebliği (Seri No: 89)"), "Kuralın tebliği"]],
        k27: rg("2026-11-24", 33440, "2026/11/20261124-3.htm", "Vergi Usul Kanunu Genel Tebliği (Sıra No: 599)") },
      { id: "miras", yeni: "2027-01-01", g: "vergi", ik: "🎁", ad: "Miras ve hediyede vergisiz tutar", y27: true, baslik: "Kişi başına (TL)", tablo: [["Miras: eş ve çocukların her biri", "2.907.136", "3.716.191"], ["Miras: çocuk yoksa eş", "5.817.845", "7.436.951"], ["Para ya da mal bağışı", "66.935", "85.563"], ["Yarışma ve çekiliş ikramiyesi", "66.935", "85.563"]],
        ac: "Bu tutara kadar veraset ve intikal vergisi alınmaz, aşan kısım vergilenir.", ara: "veraset intikal bağış piyango",
        k26: rg("2025-12-31", "33124|5. mükerrer", "2025/12/20251231M5-22.pdf", "Veraset ve İntikal Vergisi Kanunu Genel Tebliği (Seri No: 57)"),
        k27: rg("2026-12-31", "33477|5. mükerrer", "2026/12/20261231M5-13.pdf", "Veraset ve İntikal Vergisi Kanunu Genel Tebliği (Seri No: 58)") },
      { id: "kagit", yeni: "2027-01-01", g: "vergi gunluk", ik: "🪪", ad: "Kimlik, ruhsat ve çek bedelleri", y27: true, baslik: "Belge (TL)", tablo: [["Kimlik kartı, değiştirme", "220", "281"], ["Kimlik kartı, kayıp", "440", "562"], ["Aile cüzdanı", "1.202", "1.537"], ["Araç ruhsatı", "1.511", "1.932"], ["Vekâletname kâğıdı", "298", "380"], ["Çek yaprağı", "95", "121"]],
        ac: "Devletin belge başına aldığı değerli kâğıt bedeli. Pasaport defteri 1.351’den 1.727, sürücü belgesi 1.690’dan 2.160 TL’ye çıktı; harçları ayrıca ödenir.", ara: "nüfus cüzdanı tescil belgesi değerli kâğıt noter",
        k26: rg("2025-12-24", 33117, "2025/12/20251224-6.htm", "Değerli Kâğıtlar Kanunu Genel Tebliği (Sıra No: 97)"),
        k27: rg("2026-12-31", "33477|5. mükerrer", "2026/12/20261231M5-8.pdf", "Değerli Kâğıtlar Kanunu Genel Tebliği (Sıra No: 103)") },
      { id: "cop", yeni: "2027-01-01", g: "vergi gunluk", ik: "🚰", ad: "Su faturasındaki çevre temizlik vergisi", y27: true, baslik: "Evde, metreküp başına", tablo: [["Büyükşehir belediyeleri", "4 TL", "5 TL"], ["Öteki belediyeler", "3 TL", "3,80 TL"]],
        ac: "Evlerde kullanılan suya göre hesaplanır, su faturasıyla ödenir.", ara: "çöp vergisi belediye",
        k26: rg("2025-12-31", "33124|5. mükerrer", "2025/12/20251231M5-24.pdf", "Belediye Gelirleri Kanunu Genel Tebliği (Seri No: 59)"),
        k27: rg("2026-12-31", "33477|5. mükerrer", "2026/12/20261231M5-16.pdf", "Belediye Gelirleri Kanunu Genel Tebliği (Seri No: 60)") },
      // 2026 tutarı (2.227 TL) TKGM'nin 2026 tarife cetvelinden; o dosyanın bağlantısı artık açılmıyor, bu yüzden k26 yok
      { id: "tapuucret", yeni: "2027-01-02", g: "vergi gunluk", ik: "🏡", ad: "Tapuda döner sermaye ücreti", y26: "2.227 TL", y27: "2.847 TL", y27not: "ilçenin katsayısıyla çarpılır, katsayı en çok 3",
        ac: "Ev ya da arsa satışında tapu harcından ayrı ödenir. Tek taşınmaz kendi müdürlüğünde satılıyorsa en fazla 8.541 TL tutar; başka yerdeki bir müdürlükten yapılırsa iki katı alınır.", ara: "ev konut arsa satış emlak gayrimenkul tkgm harç",
        k27: { ad: "Tapu ve Kadastro Genel Müdürlüğü, 2027 tarife cetveli", kurum: "TKGM", not: "2027 tarifesi", u: "https://www.tkgm.gov.tr/media-library/3ab816996d374a5d9c312962a4bf3a0a.pdf" } },
      { id: "akaryakit", g: "vergi", ik: "⛽", ad: "Akaryakıtta kendiliğinden ÖTV artışı", y26: null, y27: "Yok", y27not: "Ocak-Haziran 2027",
        ac: "Kanuna göre benzin, motorin ve LPG’nin ÖTV’si ocakta üretici enflasyonu kadar artacaktı; ilk altı ayda bu artış uygulanmayacak. Pompa fiyatı petrol ve kur nedeniyle yine değişebilir.",
        k27: rg("2026-12-31", 33477, "2026/12/20261231-4.pdf", "Cumhurbaşkanı Kararı (12186)") },
      { id: "sigara", g: "vergi", ik: "🚬", ad: "Sigaranın ÖTV’si", y27: true, baslik: "4 Ocak’tan itibaren", tablo: [["Fiyat üzerinden alınan", "%42", "%40"], ["20’lik paket başına sabit", "23,74 TL", "28,05 TL"]],
        ac: "Oran indi, paket başına alınan sabit vergi yükseldi. Enflasyona bağlı otomatik artış ilk altı ayda uygulanmayacak.",
        k26: rg("2026-07-03", "33299|mükerrer", "2026/07/20260703M1-2.pdf", "Cumhurbaşkanı Kararı (11489)"),
        k27: rg("2026-12-31", 33477, "2026/12/20261231-3.pdf", "Cumhurbaşkanı Kararı (12185)") },
      { id: "dijital", g: "vergi", ik: "📱", ad: "Dijital hizmet vergisi", y26: "%5", y27: "%2,5",
        ac: "İnternet reklamı, uygulama ve dijital içerik satışı gibi hizmetlerden büyük dijital şirketlerin ödediği vergi yarıya iniyor.",
        k27: rg("2025-12-25", 33118, "2025/12/20251225-21.pdf", "Cumhurbaşkanı Kararı (10767)") },
      { id: "dogum", g: "maas", ik: "👶", ad: "Doğum yardımı, ikinci çocuk", y26: "1.880 TL", y26not: "Aralık 2026", y27: "2.000 TL", y27not: "aylık, Ocak’tan itibaren",
        ac: "İkinci çocuk için her ay ödenen tutar iki adımda yükseldi.",
        k27: rg("2026-12-24", 33470, "2026/12/20261224-15.pdf", "Cumhurbaşkanı Kararı (12143)") },
      { id: "kart", g: "banka", ik: "💳", ad: "Kredi kartı faizinde borç basamakları", y26: "30 ve 180 bin", y27: "40 ve 200 bin", birim: "TL",
        ac: "Azami faiz oranı dönem borcuna göre üç basamakta uygulanıyor; basamakların sınırları yükseldi. Daha çok borç, düşük oranlı basamakta kalıyor.",
        k27: rg("2026-12-18", 33464, "2026/12/20261218-8.htm", "TCMB Tebliği (2026/14)") },
      { id: "mevduat", g: "banka", ik: "🏦", ad: "Mevduat sigortası sınırı", y26: "1,2 milyon TL", y27: "1,6 milyon TL",
        ac: "Bir kişinin bir bankadaki sigortalı mevduatının üst sınırı.",
        k27: rg("2026-12-18", 33464, "2026/12/20261218-12.pdf", "TMSF Kurul Kararı (2026/880)") },
      { id: "gecodeme", yeni: "2027-01-02", g: "banka", ik: "⏰", ad: "Firmalar arası geç ödeme faizi", y27: true, baslik: "1 Ocak’tan itibaren", tablo: [["Yıllık faiz", "%43", "%41"], ["Tahsil masrafı, en az", "2.020 TL", "2.190 TL"]],
        ac: "Mal ya da hizmet alan firma ödemeyi geciktirirse ve sözleşmede geçerli bir faiz oranı yoksa bu oran uygulanır. Satıcı, alacağını tahsil masrafı için de en az bu tutarı isteyebilir.", ara: "temerrüt ticari alacak fatura vade tedarikçi ttk 1530",
        k26: { ad: "TCMB, TTK madde 1530 oranları", u: "https://www.tcmb.gov.tr/wps/wcm/connect/TR/TCMB+TR/Main+Menu/Istatistikler/Piyasa+Verileri/TTK+Md.+1530" },
        k27: rg("2027-01-02", 33478, "2027/01/20270102-2.pdf", "TCMB Tebliği (geç ödemelerde temerrüt faizi)") },
      { id: "eft", g: "banka", ik: "💸", ad: "EFT, FAST ve havale ücretleri", y26: "7,97 · 15,96 · 199,41", birim: "TL", y26not: "mobil ve internetten EFT/FAST üst sınırı, gönderilen tutara göre", y27: "9,64 · 19,31 · 241,29", y27not: "10.100 TL’ye kadar · 482.800 TL’ye kadar · üzeri",
        ac: "Bankanın alabileceği en yüksek ücret; BSMV ayrıca eklenir. Mobil ve internetten havalede üst sınır bunun yarısı kadar. Üst sınırları artık her aralıkta TCMB belirleyip kendi sitesinde ilan ediyor.",
        k26: { ad: "TCMB uygulama talimatı, sayfa 10", u: "https://www.tcmb.gov.tr/wps/wcm/connect/9fcd654e-65a7-4c42-8292-06ec3846e751/2023-39+say%C4%B1l%C4%B1+FT+Tebli%C4%9Fi+Uygulama+Talimat%C4%B1+-13+Ocak+2026.pdf?MOD=AJPERES" },
        kural: rg("2026-12-18", 33464, "2026/12/20261218-9.htm", "TCMB Tebliği (2026/15)"),
        k27: { ad: "TCMB, 2027 Yılı Parasal Sınırlar ve Azami Ücretler Tablosu", kurum: "TCMB", not: "2027 tablosu", u: "https://www.tcmb.gov.tr/wps/wcm/connect/TR/TCMB+TR/Main+Menu/Istatistikler/Bankacilik+Verileri/Para_Transferlerinde_Uygulanacak_Parasal_Sinirlar_ve_+Azami_Ucretler" } },
      { id: "ekspertiz", g: "banka", ik: "🏘️", ad: "İki ekspertiz raporu istenen gayrimenkul", y26: "10 milyon TL", y26not: "üzerindeki gayrimenkuller", y27: "30 milyon TL", y27not: "üzerindeki gayrimenkuller",
        ac: "Banka, değeri bu sınırın üzerindeki gayrimenkul için iki ayrı kuruluştan değerleme raporu alır. İki değer arasındaki fark yüzde 20’yi aşarsa üçüncü rapor istenir; bu oran yüzde 10’du. Tutar her yıl yeniden değerleme oranında artacak.",
        k27: bddk("2026-12-30", 11630, 1380) },
      { id: "buyukkredi", g: "banka", ik: "📑", ad: "Büyük kredilerde belge ve not sınırı", y27: true, baslik: "Firmanın bankalardaki toplam riski (TL)", tablo: [["Denetimli mali tablo ve ek belgeler", "200 milyon", "600 milyon"], ["Kredi derecelendirme notu", "750 milyon", "2 milyar"]],
        ac: "Kredi verilirken bu belgelerin zorunlu olduğu sınırlar yükseldi; istenen kredi de toplam riske eklenir. Kurul başka karar almazsa tutarlar her yıl yeniden değerleme oranında artacak.",
        k27: bddk("2026-12-30", 11630, 1380) },
      { id: "esnaf", g: "banka", ik: "🧰", ad: "Halkbank’ın destekli esnaf kredisi", y26: null, y27: "En az %33’ü", y27not: "faturayla satıcıya ya da nakde kapalı ticari karta",
        ac: "Hazine faiz destekli işletme kredisinde 2027 boyunca geçerli. Krediden alınan ücret ve komisyonların toplamı da kredinin yüzde 2’sini aşamaz.",
        k27: rg("2026-12-31", 33477, "2026/12/20261231-10.pdf", "Cumhurbaşkanı Kararı (12192)") },
      { id: "ciftci", yeni: "2027-01-01", g: "banka", ik: "🚜", ad: "Çiftçiye faizsiz mikro kredi", y26: null, y27: "500.000 TL’ye kadar", y27not: "küçük ölçekli bitkisel ve hayvansal üretimde",
        ac: "Ziraat Bankası ve Tarım Kredi Kooperatifleri veriyor, faizin tamamını Hazine karşılıyor. Traktör kredisinde üst sınır 3 milyon TL. 2029 sonuna kadar geçerli.", ara: "tarım ziraat hayvancılık traktör",
        ek: [[rg("2026-12-31", 33477, "2026/12/20261231-9.pdf", "Cumhurbaşkanı Kararı (12191)"), "Ziraat Katılım kararı"]],
        k27: rg("2026-12-31", 33477, "2026/12/20261231-8.pdf", "Cumhurbaşkanı Kararı (12190)") },
      { id: "trafik", g: "arac", ik: "🛡️", ad: "Trafik sigortası, araç başına maddi teminat", y26: "400.000 TL", y27: "550.000 TL",
        ac: "Kişi başına sağlık ve sakatlanma-ölüm teminatları da ayrı ayrı 3,6 milyondan 5 milyon TL’ye çıktı.",
        k26: rg("2025-12-27", 33120, "2025/12/20251227-10.htm", "SEDDK Yönetmeliği"),
        k27: rg("2026-12-15", 33461, "2026/12/20261215-2.htm", "SEDDK Yönetmeliği") },
      { id: "moped", g: "arac", ik: "🛵", ad: "Motorlu bisiklete trafik sigortası", y26: "Aranmıyor", y27: "Zorunlu",
        ac: "Motoru 50 cm³’ü, elektriklisi 4 kW’ı geçmeyen araçları işleten sorumluluğunun dışında tutan istisna kalktı; motosiklet gibi zorunlu sigortaya giriyorlar. İstisna artık elektrikli skuter için.",
        k27: rg("2026-02-27", 33181, "2026/02/20260227-0.htm", "7574 sayılı Kanun, madde 28 ve 35") },
      { id: "kiralama", g: "arac", ik: "🔑", ad: "Araç kiralarken depozito", y26: null, y27: "En çok 3 günlük kira", y27not: "1-6 günlük kiralamada; 7-29 günde en çok 7 günlük",
        ac: "Depozito 7 gün içinde geri verilir. Teslimden 24 saat öncesine kadar iptal ücretsiz, 1 saate kadar gecikmeden bedel alınmaz, çek ve senet istenemez. Yeni işletmeler 6 yaşından büyük araç kiralayamaz; eskiler için bu kural 1 Ocak 2028’de başlıyor.",
        k27: rg("2026-08-15", 33341, "2026/08/20260815-1.htm", "Ticaret Bakanlığı Yönetmeliği") },
      { id: "plaka", g: "arac", ik: "🔢", ad: "Araç plakaları", y26: "Karekodsuz", y27: "Karekodlu",
        ac: "1 Ocak’tan sonra basılan plakalarda karekod ve seri numarası olacak. Eski plakan geçerli; yeniden basım gerektiren bir işlem olmadıkça değiştirmen gerekmiyor.",
        k27: rg("2026-12-11", 33457, "2026/12/20261211-9.htm", "Karayolları Trafik Yönetmeliği değişikliği") },
      { id: "ikinciel", g: "arac", ik: "🚙", ad: "Sıfıra yakın aracın ikinci el satışı", y26: "6 ay ve 6.000 km", y27: "4 ay",
        ac: "Araç ticareti yapanların yeni tescilli aracı satabilmesi için beklenen süre kısaldı, kilometre şartı kalktı. Kural 1 Temmuz 2027’ye kadar sürecek.",
        k27: rg("2026-12-25", 33471, "2026/12/20261225-4.htm", "Motorlu Kara Taşıtlarının Ticareti Yönetmeliği değişikliği") },
      { id: "muayene", yeni: "2027-01-01", g: "saglik", ik: "🩺", ad: "Muayene ve reçete katılım payı", y27: true, sut: ["Ocak 2026", "2027"], baslik: "Hastanın ödediği", tablo: [["Devlet hastanesi", "26 TL", "50 TL"], ["Eğitim ve araştırma, devlet üniversitesi", "26 TL", "90 TL"], ["Özel hastane", "60 TL", "100 TL"], ["Reçete, 3 kutuya kadar", "3,76 TL", "4,81 TL"], ["Sonraki her kutu", "1,25 TL", "1,60 TL"]],
        ac: "Muayene tutarları temmuzda yükselmişti, ocakta aynı kaldı; 1 Ocak’ta artan reçete payı. Aile hekimi ücretsiz, onun sevkiyle gidilen hastanede tutar yarıya iner.", ara: "sgk hastane ilaç eczane doktor",
        ek: [[rg("2026-07-01", 33297, "2026/07/20260701-13.htm", "SGK Sağlık Uygulama Tebliği değişikliği"), "Temmuz tebliği"]],
        k26: rg("2025-12-31", 33124, "2025/12/20251231-11.htm", "SGK Sağlık Uygulama Tebliği değişikliği"),
        k27: rg("2026-12-31", 33477, "2026/12/20261231-23.pdf", "SGK Sağlık Uygulama Tebliği değişikliği") },
      { id: "oed", yeni: "2027-01-01", g: "saglik", ik: "💓", ad: "İşyerinde otomatik şok cihazı", y26: null, y27: "500 ve üzeri çalışan", y27not: "200-499 çalışanda 1 Ocak 2028, 100-199 çalışanda 1 Ocak 2029",
        ac: "Kalbi duran kişiye ilk müdahalede kullanılan cihaz zorunlu oluyor. Her yıl yangın tatbikatı da zorunlu; mevcut acil durum planları bir yıl içinde yenilenecek.", ara: "defibrilatör oed iş güvenliği işveren tatbikat",
        k27: rg("2026-12-31", 33477, "2026/12/20261231-16.htm", "İşyerlerinde acil durumlar yönetmeliği değişikliği") },
      { id: "tapu", yeni: "2027-01-01", g: "gunluk banka", ik: "🔐", ad: "Tapuda Güvenli Ödeme Sistemi", y26: null, y27: "Ödeme sistemden", y27not: "nakit, havale ve EFT ile ödenen kısım için",
        ac: "Ev ya da arsa alırken banka kredisi dışında kalan para bu sistemden geçer; kullanım bedeli satıcıya aktarılan tutardan düşülür. Yönetmelikteki başlangıç 1 Aralık 2026’ydı; Bakanlığın bunu 1 Ocak diye duyurduğunu haberlerden okuduk.", ara: "ev konut arsa satış emlak gayrimenkul",
        ek: [[rg("2026-10-01", 33387, "2026/10/20261001-1-1.htm", "Taşınmaz Ticareti Yönetmeliği değişikliği"), "Tarihi değiştiren metin"]],
        k27: rg("2026-04-29", 33238, "2026/04/20260429-4.htm", "Taşınmaz Ticareti Yönetmeliği değişikliği") },
      { id: "gida", yeni: "2027-01-01", g: "gunluk", ik: "🍓", ad: "Gıda etiketinde aldatıcı görsel", y26: null, y27: "Yasak", y27not: "yalnızca aroma kullanılan üründe gerçek meyve resmi olamaz",
        ac: "Karıştırılabilecek üründe “tadında”, “lezzetinde” gibi sözler de kullanılamaz. Uyum süresi 31 Aralık’ta doldu; uymayan ürün, ithal olanlar da dâhil, satılamaz.", ara: "ambalaj market aroma",
        k27: rg("2024-04-06", 32512, "2024/04/20240406-17.htm", "Türk Gıda Kodeksi etiketleme yönetmeliği değişikliği") },
      { id: "hakem", g: "gunluk", ik: "⚖️", ad: "Tüketici hakem heyetine başvuru sınırı", y26: "186.000 TL", y27: "237.000 TL",
        ac: "Bu tutarın altındaki tüketici uyuşmazlıklarında mahkemeye değil, hakem heyetine başvurulur.",
        k26: rg("2025-12-23", 33116, "2025/12/20251223-5.htm", "Ticaret Bakanlığı Tebliği"),
        k27: rg("2026-12-25", 33471, "2026/12/20261225-8.htm", "Ticaret Bakanlığı Tebliği") },
      { id: "elektrik", g: "gunluk", ik: "💡", ad: "Evde destekli elektrik sınırı", y26: "4.000 kWh", y26not: "yılda", y27: "3.000 kWh", y27not: "yılda, ayda ortalama 250",
        ac: "Bir yılda bundan çok elektrik kullanan ev, devlet desteği içermeyen daha yüksek tarifeden ödüyor.",
        k26: rg("2025-10-31", 33063, "2025/10/20251031-8.pdf", "EPDK Kurul Kararı (13912)"),
        k27: rg("2026-10-31", 33416, "2026/10/20261031-9.pdf", "EPDK Kurul Kararı (15005)") },
      { id: "serbest", g: "gunluk", ik: "🔌", ad: "Elektrik şirketini seçebilme sınırı", y26: "500 kWh", y26not: "yılda", y27: "300 kWh", y27not: "yılda",
        ac: "Yılda bu kadar elektrik kullanan abone, tedarikçisini kendisi seçip ikili anlaşma yapabilir.",
        k26: rg("2025-12-23", 33116, "2025/12/20251223-9.pdf", "EPDK Kurul Kararı (14039)"),
        k27: rg("2026-12-27", 33473, "2026/12/20261227-4.pdf", "EPDK Kurul Kararı (15162)") },
      { id: "kasa", g: "gunluk", ik: "🧾", ad: "Yazar kasadan fatura", y26: "Bilgi fişi", y27: "e-Arşiv Fatura",
        ac: "Faturalı alışverişte kasadan çıkan bilgi fişi artık kâğıt fatura yerine geçmiyor; izinli yazar kasalar doğrudan e-Arşiv Fatura kesebilecek. Faturasız alışverişteki olağan kasa fişi sürüyor.",
        k27: rg("2026-11-24", 33440, "2026/11/20261124-2.htm", "Vergi Usul Kanunu Genel Tebliği (Sıra No: 598)") },
      { id: "poset", g: "gunluk", ik: "🛍️", ad: "Plastik poşet", y27: true, baslik: "Poşet başına", tablo: [["Kasada ödenen", "1 TL", "1,30 TL"], ["Mağazanın ödediği pay", "1,07 TL", "1,30 TL"]],
        ac: "Mağaza poşeti bundan ucuza da pahalıya da satamaz. Zincir mağazalar kasada bez çanta ya da kâğıt torba gibi bir seçenek de bulunduracak.", ara: "market torba naylon",
        ek: [[{ u: "https://www.alomaliye.com/wp-content/uploads/2026/12/plastik-poset-usul-ve-esaslar.pdf" }, "Bakanlık yazısı (alomaliye)"]],
        k26: rg("2025-12-30", 33123, "2025/12/20251230-6.htm", "Çevre Bakanlığı Tebliği (2026/1)"),
        k27: rg("2026-12-18", 33464, "2026/12/20261218-6.htm", "Çevre Bakanlığı Tebliği (2027/1)") },
      { id: "zam", g: "maas", ik: "🧓", ad: "Memur ve emekli maaş artışı", y26: null, y27: null,
        ac: "Aralık enflasyonu açıklanmadan kesinleşmiyor. Kira artışındaki 12 aylık ortalama da aynı gün belli olacak.", k27: null }
    ],

    // ---------- 6) Yıl bitmeden değişenler: 2026’nın son aylarında başladı, 2027’de sürüyor ----------
    // once: eski kural (resmî metinde okunmadıysa yazılmaz), simdi: yeni kural, k: kararı, kOnce: eski kararı, git: sitedeki hesabı
    // Tutara göre değişen kuralda once/simdi yerine tablo: [satır, önce, şimdi].  ek: başka dayanaklar, [[kaynak, bağlantı yazısı], …]
    erken: [
      { id: "kimlik", g: "banka", ik: "🆔", ad: "Bankada kimlik tespiti sınırı", once: "185.000 TL", simdi: "370.000 TL", simdiNot: "ve üzeri işlemler",
        ac: "Tutar bu sınıra ulaşınca kimlik tespiti zorunlu; birbiriyle bağlantılı işlemler toplanır. Elektronik transferde sınır 15.000 TL’den 30.000 TL’ye çıktı. Hesap açarken ve şüpheli işlemde tutara bakılmaz.",
        k: rg("2026-10-07", 33393, "2026/10/20261007-9.pdf", "Cumhurbaşkanı Kararı (11845)") },
      { id: "tuketici", g: "banka", ik: "🛒", ad: "İhtiyaç kredisinde en uzun vade", baslik: "Kredi tutarı", tablo: [["125 bin TL’ye kadar", "36 ay", "36 ay"], ["125-250 bin TL arası", "24 ay", "36 ay"], ["250 bin TL üzeri", "12 ay", "24 ay"]],
        ac: "Tüketici kredilerinin genel vade sınırı uzadı, 12 aylık sınır kalktı. Kredi yeniden yapılandırılırken de aynı sınır geçerli.",
        kOnce: bddk("2025-02-13", 11152, 1270), k: bddk("2026-12-17", 11620, 1361), git: ["banka.html#tk", "Kredinin taksitini hesapla"] },
      { id: "yapilandirma", g: "banka", ik: "🧩", ad: "Kart ve ihtiyaç kredisi borcunu yapılandırma", simdi: "48 aya kadar", simdiNot: "son başvuru 17 Mart 2027",
        ac: "Dönem borcu tam ödenmemiş bireysel kartlar ile 17 Aralık 2026’dan önce kullanılıp ödemesi 30 günden fazla gecikmiş ihtiyaç kredileri için. Daha önce yapılandırılmış borçlar da girer. Kart borcunun yarısı ödenene kadar limit artmaz. Kararda süre “3 ay” diye yazıyor, son günü biz hesapladık.",
        k: bddk("2026-12-17", 11619, 1360) },
      { id: "avans", g: "banka", ik: "🏧", ad: "Taksitli nakit avans", simdi: "En çok 3 ay", simdiNot: "kart limitinin yüzde 25’i, en çok 40.000 TL",
        ac: "Bireysel kredi kartlarında geçerli. Tutar sınırı kart başına değil, kartı veren banka başına: aynı bankadaki kartların birlikte sayılır.",
        k: bddk("2026-12-17", 11618, 1362) },
      { id: "limit", g: "banka", ik: "📏", ad: "Kart limitini gelire uydurma", once: "1 Ocak 2027", onceNot: "bütün limitlerin gelire uydurulacağı son gün", simdi: "Kaldırıldı", simdiNot: "kullanılmayan limiti azaltma kuralıyla birlikte",
        ac: "Banka başına 400.000 TL’ye kadar yeni kart ve limit artışı taleplerinde bankalar 1 Temmuz 2027’ye kadar eski uygulamayı sürdürebilir. Gelir bilgisini doğrulayacak veri paylaşım sistemi de o güne kadar kurulacak.",
        kOnce: bddk("2026-01-29", 11367, 1326), k: bddk("2026-12-24", 11628, 1364) },
      { id: "raporveri", g: "banka", ik: "📤", ad: "Ekspertiz raporunun Tapu’ya bildirilmesi", simdi: "7 gün içinde", simdiNot: "uyum için 6 ay süre var",
        ac: "Bankalar ve rapor yaptıran öteki kuruluşlar, gayrimenkul değerleme raporundaki verileri Tapu ve Kadastro’ya elektronik ortamda gönderecek. Süre bir kez 6 ay uzatılabilir.",
        k: rg("2026-12-30", 33476, "2026/12/20261230-1.htm", "Taşınmaz değerleme verileri yönetmeliği") },
      { id: "vergiborcu", g: "vergi", ik: "🗂️", ad: "Vergi borcunu taksitlendirme", simdi: "72 aya kadar", simdiNot: "son başvuru 5 Şubat 2027",
        ac: "Vadesi 30 Kasım 2026’ya kadar geçmiş borçlar için, yıllık yüzde 18 faizle. KDV’de en çok 36 ay. 10 milyon TL’ye kadar teminat istenmiyor. ÖTV, BSMV ve 2026 geçici vergisi girmiyor.",
        k: rg("2026-12-03", 33449, "2026/12/20261203-4.htm", "Tahsilat Genel Tebliği (Seri: B, Sıra No: 21)") },
      { id: "gecikme", yeni: "2027-01-02", g: "vergi", ik: "⌛", ad: "Gecikme zammı ve tecil faizi", baslik: "27 Kasım 2026’dan beri", tablo: [["Gecikme zammı, aylık", "%3,7", "%3,2"], ["Tecil faizi, yıllık", "%39", "%29"]],
        ac: "Gecikme zammı, zamanında ödenmeyen vergi gibi kamu borçlarına her ay için ayrı uygulanır. Tecil faizi, bu borç taksitlendirilince işler; 5 Şubat’a kadar başvurulan 72 aylık taksitte oran ayrıca yüzde 18.", ara: "vergi borcu geç ödeme 6183 taksit faiz",
        ek: [[rg("2026-11-27", 33443, "2026/11/20261127-22.htm", "Tahsilat Genel Tebliği (Seri: C, Sıra No: 10)"), "Tecil faizi tebliği"]],
        k: rg("2026-11-27", 33443, "2026/11/20261127-15.pdf", "Cumhurbaşkanı Kararı (12028)"), git: ["takvim.html#vergi", "Vergi takvimine ve gecikme hesabına git"] },
      { id: "istirak", g: "vergi", ik: "🏢", ad: "Şirketin ortaklık payı satışında istisna", once: "%50", onceNot: "kazancın vergiden ayrı tutulan kısmı", simdi: "%0", simdiNot: "31 Aralık 2026’dan itibaren",
        ac: "Şirketler, en az iki yıl elde tuttuğu ortaklık payını satınca kazancın yarısı için kurumlar vergisi ödemiyordu. Artık kazancın tamamı vergiye giriyor.",
        kOnce: rg("2024-11-27", 32735, "2024/11/20241127-24.pdf", "Cumhurbaşkanı Kararı (9160)"), k: rg("2026-12-31", 33477, "2026/12/20261231-6.pdf", "Cumhurbaşkanı Kararı (12188)") },
      { id: "sermaye", g: "vergi", ik: "🏛️", ad: "Şirket sermayesini yükseltme süresi", once: "31 Aralık 2026", simdi: "31 Aralık 2027",
        ac: "Sermayesi anonim şirkette 250.000, limitet şirkette 50.000 TL’nin altında kalanlara bir yıl daha verildi. Süresinde yükseltmeyen şirket dağılmış sayılıyor.",
        k: rg("2026-10-17", 33403, "2026/10/20261017-12.htm", "Ticaret Bakanlığı Tebliği") },
      { id: "evdesaglik", yeni: "2027-01-01", g: "saglik", ik: "🏡", ad: "Evde sağlık hizmeti", simdi: "En geç 3 günde", simdiNot: "başvuru sonucu ve ilk ev ziyareti",
        ac: "Yatağa ya da cihaza bağımlı hastalar ile yaşlılığı yüzünden hastaneye gitmekte zorlananlar için. e-Nabız’dan, aile hekiminden ya da 08.00-22.00 arasında Bakanlığın çağrı merkezinden başvurulur.", ara: "yaşlı hasta bakım palyatif",
        k: rg("2026-06-23", 33289, "2026/06/20260623-1.htm", "Evde Sağlık ve Palyatif Bakım Yönetmeliği") }
    ],

    // ---------- 7) Mevduat stopajı: değişmedi, bu yüzden sayaca girmez ----------
    // Sayfa oranı hesapp.js içindeki STOPAJ satırından da okur; orada değişirse burada da kendiliğinden değişir.
    // Yeni karar çıkınca oran, k ve yeni alanlarını güncelle (yeni: true olunca kartta "Değişti" yazar).
    stopaj: { oran: [17.5, 15, 10], yeni: false, k: rg("2025-07-09", 32951, "2025/07/20250709-6.pdf", "Cumhurbaşkanı Kararı (10041)"),
      // Oranı değiştirmeyen ama karıştırılan karar: kartta tek cümleyle anılır
      not: "31 Aralık’taki karar yalnızca Hazine kâğıtlarının süresini 2027 sonuna uzattı, mevduata dokunmadı.", kNot: rg("2026-12-31", 33477, "2026/12/20261231-5.pdf", "Cumhurbaşkanı Kararı (12187)") },

    // ---------- 8) Sırada ne var? ----------
    sirada: [
      { t: "2026-12-31", ad: "Vergi dilimleri, MTV ve harçlar", ac: "Hepsi Resmî Gazete’nin 5. mükerrer sayısında yayımlandı; yukarıdaki kutular buna göre dolduruldu." },
      { t: "2027-01-04", ad: "Aralık enflasyonu", ac: "Memur ve emekli zammı ile kira artışındaki ortalama belli olur." },
      { t: "2027-01-10", ad: "Eski çıkış harcı için son gün", ac: "2026 tutarıyla (1.250 TL) ödenmiş yurt dışı çıkış harcı bugüne kadar geçerli." },
      { t: "2027-01-21", ad: "TCMB faiz kararı", ac: "Yılın ilk Para Politikası Kurulu toplantısı." },
      { t: "2027-02-01", ad: "MTV birinci taksit için son gün", ac: "31 Ocak pazara geldiği için süre pazartesiye uzar." },
      { t: "2027-02-05", ad: "Vergi borcunu taksitlendirmede son başvuru", ac: "72 aya kadar taksit için. İlk taksit de şubatta ödenir." },
      { t: "2027-03-17", ad: "Borç yapılandırmada son başvuru", ac: "Kart ve ihtiyaç kredisi borcunu 48 aya kadar yapılandırmak için tanınan 3 aylık süre dolar." },
      { t: "2027-05-31", ad: "Emlak vergisinde birinci taksit için son gün", ac: "Birinci taksit mart, nisan ve mayısta; ikincisi kasımda ödenir." },
      { t: "2027-07-01", ad: "Kart limitinde yeni dönem", ac: "Gelir bilgisini doğrulayacak veri paylaşım sistemi için son gün. Banka başına 400.000 TL’ye kadar tanınan kolaylık da biter." },
      { t: "2027-07-01", ad: "Araç kiralama yetki belgesi", ac: "Mevcut kiralama işletmelerinin belge alması için tanınan süre dolar." }
    ],

    // ---------- 9) Konu menüsündeki kısa adlar ----------
    // Menüde konuya dokununca altında çıkan yazılar. Her kartın bir kısa adı olmalı (test/y2027_test.js bakar).
    kisa: {
      asgari: "Asgari ücret", gelir: "Gelir vergisi", mtv: "MTV", harc: "Harçlar", ceza: "Trafik cezaları", stopaj: "Mevduat stopajı",
      bagli: "İşsizlik maaşı, BES", degerleme: "Yeniden değerleme", telefon: "Telefon kaydı", istisna: "Yemek, yol, kira", fatura: "Fatura sınırı", engelli: "ÖTV’siz araç", emlak: "Emlak vergisi",
      miras: "Miras ve hediye", kagit: "Kimlik, ruhsat, çek", cop: "Çevre temizlik", tapuucret: "Tapu ücreti", akaryakit: "Akaryakıt", sigara: "Sigara", dijital: "Dijital hizmet", dogum: "Doğum yardımı",
      kart: "Kart faizi", mevduat: "Mevduat sigortası", gecodeme: "Geç ödeme faizi", eft: "EFT ve FAST", ekspertiz: "Ekspertiz", buyukkredi: "Büyük krediler", esnaf: "Esnaf kredisi", ciftci: "Çiftçi kredisi",
      trafik: "Trafik sigortası", moped: "Motorlu bisiklet", kiralama: "Araç kiralama", plaka: "Plakalar", ikinciel: "İkinci el araç", muayene: "Muayene ve reçete", oed: "Şok cihazı",
      tapu: "Tapuda ödeme", gida: "Gıda etiketi", hakem: "Hakem heyeti", elektrik: "Evde elektrik", serbest: "Elektrik şirketi", kasa: "Yazar kasa", poset: "Poşet", zam: "Memur ve emekli zammı",
      kimlik: "Kimlik tespiti", tuketici: "Kredi vadesi", yapilandirma: "Borç yapılandırma", avans: "Nakit avans", limit: "Kart limiti", raporveri: "Ekspertiz bildirimi",
      vergiborcu: "Vergi borcu", gecikme: "Gecikme zammı", istirak: "Ortaklık payı", sermaye: "Şirket sermayesi", evdesaglik: "Evde sağlık"
    },

    // Geçen yılın ve bu yılın örneği: neden tahmin yazmıyoruz?
    ornek: { oran: "%25,49", uygulanan: "%18,95", k: rg("2025-12-31", 33124, "2025/12/20251231-30.pdf", "Cumhurbaşkanı Kararı (10783)") }
  };
})();
