# Kampanya toplayıcı: isbank.com.tr, maximum.com.tr ve maximiles.com.tr (her biri bireysel + ticari)
# Günde bir kez (sabah) çalışır; isbank/kampanya_hepsi.json dosyasına YALNIZCA işlenmiş alanları yazar
# (başlık, kısa açıklama, bitiş tarihi, bağlantı, ilk görülme, ne/nere grubu). Ham sayfa kaydedilmez, kayda yalnızca sayı basılır.
# Sigorta: bir kaynak o gün açılmazsa ya da öncekinin yarısından az kampanya gelirse o kaynağın eski listesi korunur.
import json, re, html, os, urllib.request, urllib.error, datetime as dt

OUT = "isbank/kampanya_hepsi.json"
UA = {"User-Agent": "Mozilla/5.0 (compatible; SadolaynBot/1.0)", "Accept-Language": "tr-TR,tr"}
TR = dt.timezone(dt.timedelta(hours=3))
bugun = dt.datetime.now(TR).date()

DURUM = {}  # alan adı -> son HTTP durumu (kayda yalnızca sayı olarak basılır)

def get(url):
    alan = url.split("/")[2]
    try:
        r = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60)
        DURUM[alan] = r.status
        return r.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as e:
        DURUM[alan] = e.code
    except Exception:
        DURUM[alan] = 0
    return ""

def temiz(s):
    return re.sub(r"(?is)<(script|style|noscript|svg)[^>]*>.*?</\1>", " ", s)

# "Bankamız / müşterilerimize" gibi bankanın ağzından yazılmış ifadeler üçüncü kişiye çevrilir (isbank_black.py ile aynı kural)
_BANKAMIZ = [(r"\bBankamızdan\b", "İş Bankası'ndan"), (r"\bBankamıza\b", "İş Bankası'na"), (r"\bBankamızda\b", "İş Bankası'nda"),
             (r"\bBankamızın\b", "İş Bankası'nın"), (r"\bBankamız\b", "İş Bankası")]
_EK3 = {"": "", "in": "nin", "e": "ne", "i": "ni", "de": "nde", "den": "nden", "le": "yle", "dir": "dir"}
def _ucuncu_ek(m):
    kok, ler, ek = m.group(1), m.group(2) or "", (m.group(3) or "").lower()
    return kok + (ler + "i" if ler else "si") + _EK3[ek]

def metin(s):
    s = re.sub(r"(?i)<br\s*/?>", " ", s)
    return normal(html.unescape(re.sub(r"<[^>]+>", " ", s)))

def normal(s):
    """Görünmez boşluklar, "25% indirim" yazımı ve bankanın ağzından iyelikler (her kaynaktaki başlık ve özete uygulanır)."""
    s = (s or "").replace("\u200b", "").replace("\ufeff", "")
    s = re.sub(r"\s+", " ", s).strip()
    s = re.sub(r"(?<![\d%])(\d+(?:,\d+)?)% ", r"%\1 ", s)  # "25% indirim" → "%25 indirim"
    for a, b in _BANKAMIZ:
        s = re.sub(a, b, s, flags=re.I)
    s = re.sub(r"\b(müşteri|şube)(ler)?i?miz(in|den|de|dir|le|e|i)?\b", _ucuncu_ek, s, flags=re.I)
    # "sizi bekliyor / kazanın" gibi davet cümleleri olduğu gibi kalır (kampanyanın kendi metni)
    return s

def kisalt(s, n):
    """Uzun metni kelime ortasında bölmeden kısaltır, sonuna … koyar."""
    s = (s or "").strip()
    if len(s) <= n: return s
    k = s[:n - 1].rsplit(" ", 1)[0].rstrip(" ,;:-–")
    return k + "…"

# Sitenin "sonuç yok" yazısı kampanya özeti sanılmasın
BOS_OZET = re.compile(r"arama sonucuna uygun kampanya bulunamam|tüm kampanyalara göz|maximum dünyasına katılın", re.I)
# Kampanya sayfasının altında eski dönemler "Geçmiş Kampanyalarımız" başlığıyla durur; oradan sonrası bu kampanyanın metni değildir
# (28 Aralık 2026: 14 Maximum kartında açıklama yerine geçen yılın metni çıkıyordu)
GECMIS_HAM = re.compile(r"(?i)Ge(?:ç|&ccedil;|&#231;|&#xe7;)mi(?:ş|&scedil;|&#351;|&#x15f;)(?:\s|&nbsp;|&#160;)+Kampanya")
GECMIS = re.compile(r"Geçmiş\s+Kampanya", re.I)

# ---------- Sınıflandırıcı ----------
# Kampanya sınıflandırıcı: her kampanya "ne" ve "nere" boyutlarında TAM OLARAK BİR gruba girer (ilk eşleşen kazanır).

def _r(*k):
    return re.compile("|".join(k), re.I)

# Ne kazanırım — sıra önemli
NE = [
    ("MaxiMil",       "✈️", _r(r"maximil", r"maximiles[’'`]?(?:ın|in)?ı?z?\s+ile", r"\bmil(?:ler)?\b")),
    ("MaxiPuan",      "🪙", _r(r"maxipuan", r"pazaramapuan", r"\bpuan", r"geri kazan")),
    ("Faiz & Kredi",  "🏦", _r(r"faiz oran", r"\bkredi(?!\s*kart)", r"ek hesap", r"mevduat", r"vadeli", r"faizsiz kredi")),
    ("İndirim",       "🏷️", _r(r"indirim", r"%\s?\d", r"\d\s?%", r"yerine", r"bedava", r"ücretsiz", r"hediye", r"usd\s?'?\s?ye varan", r"bağış")),
    ("Taksit",        "📆", _r(r"taksit", r"erteleme", r"vade fark", r"sonradan")),
]
NE_DIGER = ("Ayrıcalık", "✨")

# Nerede — sıra önemli (dar ve kesin olanlar önce)
NERE = [
    # Tarım ilk sırada: çiftçi kampanyaları (İmece Kart, traktör, hasat, sulama...) hiçbir zaman başka gruba karışmasın
    ("Tarım",               "🌾", _r(r"tarım", r"çiftçi", r"zirai", r"tohum", r"gübre", r"traktör", r"hayvancılık", r"besici", r"sulama", r"hasat",
                                  r"imece", r"\btmo\b", r"elüs", r"ürün senedi")),
    ("Pati",                "🐾", _r(r"\bpati\b", r"royal canin", r"veteriner", r"petshop")),
    ("Ödeme & Fatura",      "🧾", _r(r"vergi", r"harç", r"fatura", r"igdaş", r"sağlık", r"eczane", r"bağış", r"katkı pay", r"\bsgk\b", r"tema vakf", r"aidat", r"\bmtv\b", r"farmazon")),
    ("Eğitim & Kitap",      "🎓", _r(r"eğitim", r"okul", r"kırtasiye", r"kitap", r"penguen", r"iş kültür", r"kurs\b")),
    ("Araç & Akaryakıt",    "🚗", _r(r"akaryak", r"\bshell\b", r"opet", r"petrol", r"istasyon", r"şarj", r"lastik", r"pirelli", r"petlas", r"michelin",
                                  r"araç", r"oto\s?(?:yol|yıkama|motiv|park)", r"otomotiv", r"otopark", r"\bhgs\b", r"vinyet", r"europcar", r"tiktak", r"yolcu360",
                                  r"windycar", r"qcar", r"enterprise[’'][dt]an", r"enterprise araç", r"araç kiralama", r"rent\s?go", r"up enerji", r"zeplin", r"taşıt")),
    ("Market & Yemek",      "🛒", _r(r"market", r"migros", r"carrefour", r"\ba101\b", r"\bşok\b", r"\bbim\b", r"getir", r"metro mağaza", r"bonveno", r"yemek",
                                  r"restoran", r"brunch", r"(?<!cinemapink by maximum )büfe", r"uber eats", r"trendyol go", r"kafe", r"\bcafe\b", r"gıda", r"toptan", r"gastropay")),
    ("Seyahat",             "🏖️", _r(r"(?<!swiss)otel", r"tatil", r"uçak", r"uçuş", r"\bets\b", r"ets[’']", r"ucuzabilet", r"\bthy\b", r"türk hava", r"emirates", r"havalimanı",
                                  r"lounge", r"fast track", r"allways", r"hızlı geçiş", r"(?<!online )(?<!internet )yurt dışı(?!na para| internet| online)", r"duty free", r"roaming", r"\besim", r"seyahat", r"turizm", r"\btur(?:lar)?", r"pegasus")),
    ("Giyim & Kozmetik",    "👗", _r(r"giyim", r"kozmetik", r"ayakkab", r"aksesuar", r"zara\b(?! home)", r"lefties", r"massimo", r"stradivarius", r"pull&bear", r"bershka",
                                  r"oysho", r"\bmavi\b", r"mavi[’']", r"\bflo\b", r"flo[’']", r"lumberjack", r"nine west", r"in street", r"reebok", r"under armour", r"sportive",
                                  r"\bgap\b", r"gap[’']", r"marks", r"forever 21", r"lululemon", r"\bdesa\b", r"desa[’']", r"\badl\b", r"adl[’']", r"love my body", r"victoria",
                                  r"sephora", r"m\.a\.c", r"bobbi brown", r"yves rocher", r"kiko", r"cosmetics", r"jimmy key", r"tumi", r"samsonite", r"atasay", r"eleventy",
                                  r"in-formal", r"maje", r"sandro", r"capri", r"decathlon", r"trendyolmilla", r"\bdolap\b", r"zsa zsa", r"mağazalarında vade farksız")),
    ("Elektronik & Beyaz Eşya", "📱", _r(r"elektronik", r"media\s?markt", r"samsung", r"teknosa", r"vatan", r"apple", r"beyaz eşya", r"klima", r"mitsubishi", r"dyson",
                                  r"miele", r"tefal", r"shark ninja", r"süpürge", r"monitör", r"telefon", r"\bmonster\b", r"monster[’']", r"demirdöküm", r"vaillant", r"yapay zeka", r"gemini", r"\btv\b")),
    ("Ev & Yaşam",          "🛋️", _r(r"mobilya", r"yatak", r"yataş", r"doğtaş", r"kelebek", r"ikea", r"bella maison", r"lazzoni", r"zara home", r"karaca", r"korkmaz",
                                  r"paşabahçe", r"yatsan", r"dekorasyon", r"flying tiger", r"yapı sektör", r"toyzz", r"oyuncak", r"ofis kiralama", r"offismekan", r"iş mekan")),
    ("Eğlence & Spor",      "🎭", _r(r"macfit", r"\bspor", r"sport", r"maraton", r"euroleague", r"bubilet", r"passo", r"\bbkm\b", r"etkinlik", r"sinema", r"cinema",
                                  r"kidzania", r"digiturk", r"prime üyel", r"alive", r"konser", r"biletinix", r"webrazzi")),
    ("Online Alışveriş",    "🌐", _r(r"e-ticaret", r"amazon", r"trendyol", r"hepsiburada", r"\bn11\b", r"n11[’']", r"pttavm", r"pazarama", r"yepy", r"internet alışveriş",
                                  r"online", r"\.com", r"sevkiyat", r"kargo")),
    ("Bankacılık",          "🏦", _r(r"maaş", r"emekli", r"kredi", r"ek hesap", r"mevduat", r"sigorta", r"\bbes\b", r"işcep", r"bankamatik", r"temassız", r"karekod",
                                  r"\btroy\b", r"troy[’']", r"kart başvuru", r"ek kart", r"yeni kredi kartı", r"başvurunuz", r"\bpos\b", r"yazarkasa", r"ökc", r"esnaf",
                                  r"tarım", r"çiftçi", r"startup", r"ticari kart", r"ticari kredi", r"eft", r"havale", r"işpay", r"hesap", r"faiz", r"black", r"plus", r"finansman", r"teminat", r"kosgeb", r"imece", r"\bosb\b", r"girişimci", r"paket", r"ihracatçı", r"kart sahibi")),
]
NERE_DIGER = ("Genel", "✨")

# isbank.com.tr kategori adresinden kesin "nere" ipucu (anahtar kelimeden önce gelir)
SLUG_NERE = {
    "ciftci-ve-tarim-bankaciligi-kampanyalari": "Tarım",
    "gida-market-kampanyalari": "Market & Yemek", "akaryakit-kampanyalari": "Araç & Akaryakıt", "otomotiv-kampanyalari": "Araç & Akaryakıt",
    "arac-kiralama-kampanyalari": "Araç & Akaryakıt", "giyim-aksesuar-kampanyalari": "Giyim & Kozmetik", "seyahat-kampanyalari": "Seyahat",
    "turizm-kampanyalari": "Seyahat", "egitim-kirtasiye-kampanyalari": "Eğitim & Kitap", "dekorasyon-mobilya-kampanyalari": "Ev & Yaşam",
    "beyaz-esya-kampanyalari": "Elektronik & Beyaz Eşya", "e-ticaret-kampanyalari": "Online Alışveriş", "fatura-kampanyalari": "Ödeme & Fatura",
    "iste-maasa-ozel": "Bankacılık", "emeklilere-ozel": "Bankacılık", "bireysel-emeklilik": "Bankacılık", "bireysel-kredi-kampanyalari": "Bankacılık",
    "bankamatik-karti-kampanyalari": "Bankacılık",
}

def sinifla(k, slug=""):
    t = (k.get("baslik", "") + " " + k.get("ozet", "")).replace("İ", "i").replace("I", "ı")
    tb = k.get("baslik", "").replace("İ", "i").replace("I", "ı")
    ne = next((ad for ad, _, re_ in NE if re_.search(tb)), None) or next((ad for ad, _, re_ in NE if re_.search(t)), NE_DIGER[0])
    nere = SLUG_NERE.get(slug) or next((ad for ad, _, re_ in NERE if re_.search(tb)), None) or next((ad for ad, _, re_ in NERE if re_.search(t)), NERE_DIGER[0])
    return ne, nere

GRUPLAR = {"ne": [(a, i) for a, i, _ in NE] + [NE_DIGER], "nere": [(a, i) for a, i, _ in NERE] + [NERE_DIGER]}

# ---------- isbank.com.tr ----------
KOK_I = "https://www.isbank.com.tr"

def isb_kategoriler(body):
    """Kategori bağlantıları 'Ad (12)': (tam adres, ad, adet). 'Tüm Kampanyalar' atlanır."""
    out, gor = [], set()
    for m in re.finditer(r'(?is)<a[^>]+href="([^"#]*kampanyalar[^"#]*)"[^>]*>(.*?)</a>', temiz(body)):
        href, ic = m.group(1), metin(m.group(2))
        mm = re.match(r"(.{3,80}?)\s*\((\d+)\)$", ic)
        if not mm or href in gor or mm.group(1).lower().startswith("tüm kampanya"):
            continue
        gor.add(href)
        out.append((href if href.startswith("http") else KOK_I + href, mm.group(1).strip(), int(mm.group(2))))
    return out

def isb_kartlar(body, adet=None):
    """Kategori sayfasındaki güncel kampanya kartları ('Geçmiş Kampanyalar' sonrası alınmaz).
    Bitiş tarihi yazmayan kartlar da alınır; ama sayfadaki adetten fazlası çıkarsa (menü bağlantısı karışmış demektir) yalnızca tarihli olanlar kalır."""
    parca = re.split(r"Geçmiş\s+Kampanyalar", temiz(body), maxsplit=1)
    guncel = parca[0]
    out, gor, tarihsiz = [], set(), []
    # Süresi bitmiş kartlar (sitede "Bu Kampanya Sona Ermiştir" etiketli ya da "Geçmiş Kampanyalar" altında) yalnızca sayılır
    biten = set()
    for m in re.finditer(r'(?is)<a[^>]+href="(/kampanyalar/[^"#?]+)"[^>]*>(.*?)</a>', temiz(body)):
        ic = metin(m.group(2)); sl = m.group(1).rstrip("/").split("/")[-1]
        if re.search(r"sona\s+erm", ic, re.I) or (len(parca) > 1 and m.start() >= len(guncel) and len(ic) >= 15 and not re.search(r"\(\d+\)$", ic)):
            biten.add(sl)
    for m in re.finditer(r'(?is)<a[^>]+href="(/kampanyalar/[^"#?]+)"[^>]*>(.*?)</a>', guncel):
        href, ic = m.group(1).replace("//", "/"), metin(m.group(2))
        slug = href.rstrip("/").split("/")[-1]
        if re.search(r"\(\d+\)$", ic) or slug in gor:
            continue
        if slug in biten or re.search(r"sona\s+erm", ic, re.I):
            continue
        mt = re.match(r"(.*?)\s*Bitiş Tarihi:\s*(\d{1,2})\.(\d{1,2})\.(\d{4})\s*(.*)", ic)
        if not mt:
            if len(ic) >= 20 and not re.match(r"(?i)^(>|›|tüm kampanya|detaylı bilgi|geçmiş kampanya)", ic) and not re.search(r"kampanyaları$", ic, re.I):
                gor.add(slug)
                href = href.strip()
                tarihsiz.append({"baslik": kisalt(re.sub(r"\s*Detaylı Bilgi\s*>?\s*$", "", ic), 160), "bitis": "", "ozet": "", "url": KOK_I + href})
            continue
        gor.add(slug)
        href = href.strip()
        out.append({"baslik": kisalt(mt.group(1), 160), "bitis": f"{mt.group(4)}-{int(mt.group(3)):02d}-{int(mt.group(2)):02d}",
                    "ozet": kisalt(re.sub(r"\s*Detaylı Bilgi\s*>?\s*$", "", mt.group(5)), 220), "url": KOK_I + href})
    if tarihsiz and (adet is None or len(out) + len(tarihsiz) <= adet):
        out += tarihsiz
    isb_kartlar.biten = len(biten)
    return out

def isbank(segment):
    ana = get(KOK_I + "/kampanyalar" + ("?v=ticari" if segment == "ticari" else ""))
    if not ana:
        return None
    kats = []
    for url, ad, adet in isb_kategoriler(ana):
        lst = isb_kartlar(get(url), adet)
        slug = url.split("?")[0].rstrip("/").split("/")[-1]
        kats.append({"ad": ad, "slug": slug, "adet": adet, "url": url, "kampanyalar": lst, "biten": isb_kartlar.biten})
    # İş Bankası'nın kategori adetlerine süresi bitmiş ("Bu Kampanya Sona Ermiştir") kampanyalar da dahildir;
    # sitede güncel kampanyalar önce, bitmişler altta ve "Daha Fazla Kampanya Göster" ile listelenir. Burada yalnızca güncel olanlar alınır.
    return {"toplam": sum(k["adet"] for k in kats), "kategoriler": kats}

# ---------- maximum.com.tr ----------
KOK_M = "https://www.maximum.com.tr"

def max_kartlar(body, kok=KOK_M):
    """Kartlar 'Son N Gün' şeridine göre bölünür; başlık şeritten sonraki ilk anlamlı metin, bağlantı kampanya detayı."""
    b = temiz(body)
    # Şerit "Son N Gün" ya da sayısız "Son Gün" (süresi dün bitmiş kart; aşağıda atlanır). İkisi de kart sınırı olarak aranır.
    yer = [m for m in re.finditer(r"Son\s+(?:(\d+)\s+)?G[üu]n\b", b)]
    out, gor = [], set()
    for i, m in enumerate(yer):
        parca = b[m.end(): (yer[i + 1].start() if i + 1 < len(yer) else m.end() + 6000)]
        metinler = [metin(x) for x in re.findall(r">([^<>]{6,400})<", parca)]
        metinler = [x for x in metinler if x and not re.match(r"(?i)^(detaylı bilgi|maximum kart.?a başvur|başvur|son( \d+)? gün$)", x)]
        if not metinler:
            continue
        # Kartın bağlantısı "Son N Gün" şeridinden ÖNCE gelir (görselin bağlantısı): önceki karttan bu şeride kadarki son kampanya bağlantısı
        once = b[(yer[i - 1].end() if i else max(0, m.start() - 6000)): m.start()]
        link = None
        for h in reversed(re.findall(r'href="([^"#]+)"', once)):
            if "kampanya" in h.lower() and not re.search(r"/kampanyalar/(bireysel|ticari)(-kampanyalar)?/?$", h, re.I):
                h = h.strip()  # bankanın bazı adreslerinin sonunda boşluk var
                link = h if h.startswith("http") else kok + h
                break
        anahtar = link or metinler[0]
        # Yenilenen kampanyanın süresi dün biten kartı ("Son Gün") ile yeni kartı ("Son 31 Gün") aynı adresle yan yana durabiliyor: biten kart
        # adresi tutmasın, yoksa yenisi tekrar sanılıp atlanıyordu (1 Ocak 2027: Trendyol, Amazon 6 taksit, IKEA 3.000 TL, Vignetim)
        if not m.group(1): continue
        if anahtar in gor:
            # Aynı adres iki ayrı kartta: adres hangi başlığa uyuyorsa onundur (İş Kültür kartı Amazon'un adresini taşıyordu).
            # Önceki kart uymuyor, bu kart uyuyorsa adres buraya geçer; önceki kart adressiz kalır, öteki siteden tamamlanır.
            onceki = next((k for k in out if k["url"] == link), None) if link else None
            if not (onceki and not adres_uyar(onceki["baslik"], link) and adres_uyar(metinler[0], link)):
                continue
            onceki["url"], onceki["ozet"], onceki["_adressiz"] = "", "", 1
        gor.add(anahtar)
        # Sayısız "Son Gün" şeridi: Maximum, süresi dün biten kampanyayı bir gün daha bu şeritle gösteriyor (31 Ekim'de "Son 1 Gün"
        # yazan ekim kampanyaları 1 Kasım'da "Son Gün" oldu, 2 Kasım'da listeden kalktı). Bitmiş sayılır, alınmaz; şerit yine de
        # kartları birbirinden ayırmak için aranır (yoksa önceki kartın metni sonrakine karışır).
        kalan = int(m.group(1))
        # "Son N Gün" şeridi kampanyaların çoğunda bugünü de sayar (25 Ekim'de "Son 7 Gün" → 31 Ekim). Bazılarında bir gün eksik
        # sayıyor; aynı kampanya isbank.com.tr'de de varsa bitiş günü oradaki açık tarihten alınır (dosyanın sonundaki eşleme)
        out.append({"baslik": kisalt(metinler[0], 160), "bitis": (bugun + dt.timedelta(days=max(0, kalan - 1))).isoformat(),
                    "ozet": (kisalt(metinler[1], 220) if len(metinler) > 1 and len(metinler[1]) > 25 and not BOS_OZET.search(metinler[1]) else ""), "url": link or kok + "/kampanyalar"})
    return out

# Maximum'un liste sayfasındaki kartlarda açıklama yok; yalnızca Maximum'da yayımlanan kampanyanın kartı sitede başlıktan ibaret kalıyordu
# (1 Kasım 2026). Kampanyanın kendi sayfasından yalnızca kısa açıklama (meta description ya da ilk paragraf) alınır; ham sayfa saklanmaz.
# Bir kez okunan sayfa yeniden açılmaz ("oz": 1 hafızası); "Kampanya Bulunamadı" veren sayfa sonraki turda yeniden denenir.
# Her turda en fazla M_SINIR sayfa açılır (banka sitesine yük olmasın; ilk turlarda liste birkaç günde dolar).
M_SINIR = 60
M_ACILAN = [0]
def eski_metin(s):
    """Metindeki tarih aralığı bugünden önce bitmişse True ("1 - 31 Mart 2026 tarihleri arasında…" 4 Kasım'da).
    4 Kasım 2026: Maximum'un yeni kasım kampanyasının sayfasında, ekranda görünen yazı "30 Kasım 2026 tarihine kadar…" iken
    gizli özet etiketi (meta description) mart kampanyasından kalmıştı; o eski metin sitede açıklama olarak çıktı."""
    t = (s or "").lower()
    def d(y, a, g):
        try: return dt.date(int(y), int(a) if str(a).isdigit() else AYLAR[a], int(g))
        except (ValueError, KeyError): return None
    def yakin(a, g):
        L = [x for x in (d(bugun.year + n, a, g) for n in (-1, 0, 1)) if x]
        return min(L, key=lambda x: abs((x - bugun).days)) if L else None
    sonlar = [d(m.group(6), m.group(5), m.group(4)) for m in re.finditer(r"(\d{1,2})[./](\d{1,2})[./](20\d{2})\s*(?:-|–|ile)\s*(\d{1,2})[./](\d{1,2})[./](20\d{2})", t)]
    sonlar += [d(m.group(6), m.group(5), m.group(4)) for m in re.finditer(r"(\d{1,2})\s*(?:(" + AY_RE + r")\s*(?:(20\d{2})\s*)?)?(?:-|–)\s*(\d{1,2})\s+(" + AY_RE + r")\s+(20\d{2})", t)]
    # Tek tarihli yazım: "31 Temmuz 2025 tarihine kadar", "15 Kasım 2026’ya kadar"
    sonlar += [d(m.group(3), m.group(2), m.group(1)) for m in re.finditer(r"(\d{1,2})\s+(" + AY_RE + r")\s+(20\d{2})(?:\s+tarihine|[’'`]?\s?y?[ea])\s+kadar", t)]
    # Yılı yazılmayan bitiş: "31 Ağustos'a kadar", "21 - 31 Temmuz tarihleri" (29 Aralık 2026). Bugüne en yakın yıl sayılır.
    for m in re.finditer(r"(?:-|–)\s*(\d{1,2})\s+(" + AY_RE + r")(?!\s*20\d{2})\b", t): sonlar.append(yakin(m.group(2), m.group(1)))
    for m in re.finditer(r"(\d{1,2})\s+(" + AY_RE + r")(?:\s+tarihine|[’'`]?\s?y?[ea])\s+kadar", t): sonlar.append(yakin(m.group(2), m.group(1)))
    sonlar = [x for x in sonlar if x]
    return bool(sonlar) and max(sonlar) < bugun

def tl_tutar(s):
    """Metindeki TL tutarları ("1.500 TL", "45.000 - 69.999 TL"): noktasız sayılar kümesi."""
    A = set()
    for m in re.finditer(r"(\d[\d.]*)(?:\s*(?:TL)?\s*(?:-|–|ile|veya|ya da)\s*(\d[\d.]*))?\s*TL", s or ""):
        A |= {x.replace(".", "") for x in m.groups() if x}
    return A

def etiket_eski(ozet, baslik, govde):
    """Gizli özet etiketi (meta description) bankada eski dönemden kalmış mı? Tarih yazmayan etiketi eski_metin yakalayamaz
    (29 Aralık 2026: Petrol Ofisi, KIKO, Toyzz Shop ve Penguen kartlarında önceki kampanyanın tutarları çıkıyordu).
    Etikette, sayfanın güncel bölümünde geçmeyen bir tutar varsa ya da başlıktaki tutarların hiçbiri yoksa etiket alınmaz."""
    T = tl_tutar(ozet)
    if not T: return False
    G, B = tl_tutar(govde), tl_tutar(baslik)
    return bool(G and T - G) or bool(B and not T & B)

def m_detay(url):
    """Dönüş: None (sayfa açılmadı), {"yok": True} (sayfada güncel kampanya yok) ya da {"ozet", "bitis", "baslik"};
    bitiş sayfanın "Kampanya Tarihleri g.a.yyyy - g.a.yyyy" alanından."""
    b = get(url)
    if not b: return None
    t = temiz(b)
    if re.search(r"(?i)kampanya\s+bulunamad", metin(t)): return {"yok": True}  # detay sayfası henüz yayında değil ya da kampanya bitmiş
    h1 = re.search(r"(?is)<h1[^>]*>(.*?)</h1>", t)
    baslik = metin(h1.group(1)) if h1 else ""
    # Yalnızca güncel kampanyanın bölümü: başlıktan "Geçmiş Kampanyalarımız"a kadar
    govde = t[h1.end():h1.end() + 40000] if h1 else ""
    gec = GECMIS_HAM.search(govde)
    if gec: govde = govde[:gec.start()]
    # Adaylar: gizli özet etiketleri, sonra başlığın altındaki ilk paragraflar, en son paragraf etiketi olmayan metin parçaları.
    # Tarihi geçmiş olan (banka eski kampanyadan bırakmış) atlanır.
    aday = []
    for pat in (r'(?i)<meta[^>]+name="description"[^>]+content="([^"]*)"', r'(?i)<meta[^>]+property="og:description"[^>]+content="([^"]*)"'):
        m = re.search(pat, b)
        if m and not etiket_eski(metin(m.group(1)), baslik, metin(govde)): aday.append(metin(m.group(1)))
    # "<p" kalıbının ardına \b konur: yoksa <picture> ve <path> de paragraf sanılır, aradaki eski kampanya metni alınırdı
    aday += [metin(m.group(1)) for m in re.finditer(r"(?is)<p\b[^>]*>(.*?)</p>", govde)][:8]
    aday += [metin(x) for x in re.split(r"(?i)</?(?:p|div|li|ul|ol|h[1-6]|section|article|table|tr|td|br)\b[^>]*>", govde)][:120]
    ozet = ""
    for x in aday:
        if len(x) < 40 or BOS_OZET.search(x) or GECMIS.search(x) or eski_metin(x): continue
        if baslik and x.lower().startswith(baslik.lower()[:30]): continue
        if re.match(r"(?i)(katılmak için|kampanya tarihleri|detaylı bilgi)", x): continue
        ozet = x; break
    bitis = ""
    alan = re.search(r"kampanya\s+tarihleri\s*:?\s*\d{1,2}[./]\d{1,2}[./]20\d{2}\s*[-–]\s*(\d{1,2})[./](\d{1,2})[./](20\d{2})", metin(t).replace("İ", "i").replace("I", "ı").lower())  # "TARİHLERİ".lower() noktalı i üretir
    if alan:
        try: bitis = dt.date(int(alan.group(3)), int(alan.group(2)), int(alan.group(1))).isoformat()
        except ValueError: pass
    return {"ozet": kisalt(ozet, 220), "bitis": bitis, "baslik": baslik}

# Adres denetimi (28 Aralık 2026): Maximum listesinde "İş Kültür'de %25 indirim" kartı Amazon kampanyasının, "MaxiMil'lerinizi Pazarama'da
# kullanın" kartı bitmiş bir Tumi kampanyasının adresini taşıyordu. Aynı adresi gören gerçek Amazon kartı da listeden düşüyordu.
_ADRES_GENEL = {"firsati", "firsat", "firsatlari", "indirim", "indirimi", "indirimli", "maxipuan", "maximil", "taksit", "taksitlendirme", "kampanya", "kampanyasi",
                "pesin", "fiyatina", "vade", "farksiz", "varan", "aya", "ozel", "ilave", "ayricalik", "ayricaligi", "maximum", "maximumdan", "maximiles", "kart", "karta",
                "icin", "ile", "yeni", "alisveris", "alisverislerinize", "alisverislerinizde", "kazanin", "magazalarinda", "magazalarindan", "sonradan", "uzeri"}
def adres_uyar(baslik, url):
    """Adresteki ayırt edici kelimelerden biri başlıkta geçiyorsa (ya da adres yalnızca genel kelimelerden oluşuyorsa) True."""
    ozel = [w for w in re.findall(r"[a-z]+", url.strip().rstrip("/").split("/")[-1].lower()) if len(w) > 2 and w not in _ADRES_GENEL]
    if not ozel: return True
    B = [w for w in _kelimeler(baslik) if len(w) > 2 and not w.isdigit()]
    duz = re.sub(r"[^a-z0-9]", "", baslik.replace("İ", "i").replace("I", "ı").lower().translate(_KATLA))
    return any(w[:4] == x[:4] for w in ozel for x in B) or any(w[:6] in duz for w in ozel)

def m_bos_ozet(ozet, baslik):
    """Açıklama başlığı yeniden söylüyorsa (ETS sayfasının meta description'ı başlığın aynısıydı) bilgi katmaz, boş sayılır."""
    if not ozet or GECMIS.search(ozet) or BOS_OZET.search(ozet): return True
    A, B = _kelimeler(ozet), _kelimeler(baslik)
    return len(A - B) <= 2

def m_ozetler(lst):
    """Açıklaması boş Maximum kampanyalarına kendi sayfasından kısa açıklama; önce hafıza, sonra (sınırlı sayıda) sayfa."""
    bilinen = {k["url"]: k for seg_ in ("bireysel", "ticari") for k in ((eski.get("maximum") or {}).get(seg_) or {}).get("kampanyalar", []) if k.get("oz")}
    for k in lst:
        if k.pop("_adressiz", None): continue  # adresi başka kampanyanın: açıklaması ve adresi öteki siteden tamamlanır
        if not adres_uyar(k["baslik"], k["url"]) and M_ACILAN[0] < M_SINIR:
            # Adres başlıkla ilgisiz görünüyor: sayfanın kendi başlığına bakılır, o da ilgisizse adres bu kampanyanın değildir
            M_ACILAN[0] += 1
            o = m_detay(k["url"])
            if o and (o.get("yok") or (o["baslik"] and len(_kelimeler(o["baslik"]) & _kelimeler(k["baslik"]) - _DOLGU - _ADRES_GENEL) == 0)):
                k["url"], k["ozet"] = "", ""
                continue
        if k.get("ozet") and not eski_metin(k["ozet"]) and not GECMIS.search(k["ozet"]) and not BOS_OZET.search(k["ozet"]): continue
        k["ozet"] = ""
        bk = bilinen.get(k["url"])
        # Hafızadaki açıklama bir kez yeniden okunur: tutar yazıyor ama tutar denetiminden önce alınmışsa ("oz": 1) ya da banka aynı
        # adreste yeni dönemi başlatıp başlığı değiştirmişse. Sayfa açılmazsa hafızadaki kalır, sonraki turda yine denenir.
        if bk and M_ACILAN[0] < M_SINIR and ((bk["oz"] < 2 and tl_tutar(bk.get("ozet"))) or bk["baslik"] != k["baslik"]):
            M_ACILAN[0] += 1
            o = m_detay(k["url"])
            if o and not o.get("yok"):
                k["ozet"], k["oz"] = ("" if m_bos_ozet(o["ozet"], k["baslik"]) else o["ozet"]), 2
                if o["bitis"] and o["bitis"] >= bugun.isoformat(): k["bitis"], k["bt"] = o["bitis"], 1
                continue
        if bk and not eski_metin(bk.get("ozet")) and not (bk.get("ozet") and m_bos_ozet(bk["ozet"], k["baslik"])):
            k["ozet"], k["oz"] = bk.get("ozet", ""), bk["oz"]
            # Hafızadaki açık tarih yalnızca hâlâ ilerideyse geçerlidir. Aynı adresli kampanya ertesi ay yenilenince
            # (Nine West, Lumberjack, IN Street: Kasım → Aralık 2026) eski bitiş günü kalıyor, kampanya listeden düşüyordu.
            # Tarih geçmişse listedeki "Son N Gün" esas alınır ve (sınır içinde) sayfadaki yeni açık tarih yeniden okunur.
            # Banka süreyi uzatınca şerit değişir ama hafızadaki tarih kalırdı (Yurt Dışı İnternet: 31 Aralık → 3 Ocak): 2 gün ve üzeri farkta sayfa yeniden okunur.
            eskimis = bool(bk.get("bt")) and ((bk.get("bitis") or "") < bugun.isoformat()
                or abs((dt.date.fromisoformat(bk["bitis"]) - dt.date.fromisoformat(k["bitis"])).days) >= 2)
            if bk.get("bt") and not eskimis: k["bitis"], k["bt"] = bk["bitis"], 1
            if eskimis and M_ACILAN[0] < M_SINIR:
                M_ACILAN[0] += 1
                o = m_detay(k["url"])
                if o and o.get("bitis") and o["bitis"] >= bugun.isoformat():
                    k["bitis"], k["bt"] = o["bitis"], 1
                    # Süresi değişen kampanyanın tutarı da değişmiş olabilir: açıklama da aynı okumadan yenilenir
                    if o.get("ozet") and not m_bos_ozet(o["ozet"], k["baslik"]): k["ozet"], k["oz"] = o["ozet"], 2
            continue
        if M_ACILAN[0] >= M_SINIR or k["url"].rstrip("/").endswith("/kampanyalar"): continue
        M_ACILAN[0] += 1
        o = m_detay(k["url"])
        if o is None or o.get("yok"): continue
        k["ozet"], k["oz"] = ("" if m_bos_ozet(o["ozet"], k["baslik"]) else o["ozet"]), 2
        # "Son N Gün" şeridi bazı kampanyalarda bir gün eksik sayıyor; sayfadaki açık tarih kesindir
        if o["bitis"] and o["bitis"] >= bugun.isoformat(): k["bitis"], k["bt"] = o["bitis"], 1
    # Birçok kampanyada birebir aynı çıkan açıklama sitenin genel tanıtım yazısıdır, kampanya açıklaması değil
    say = {}
    for k in lst:
        if k.get("ozet"): say[k["ozet"]] = say.get(k["ozet"], 0) + 1
    for k in lst:
        if k.get("ozet") and say[k["ozet"]] >= 3: k["ozet"] = ""
    return lst

def maximum(segment):
    body = get(f"{KOK_M}/kampanyalar/{segment}")
    if not body:
        return None
    lst = m_ozetler(max_kartlar(body))
    print(f"maximum/{segment}: açıklama için açılan sayfa {M_ACILAN[0]}, açıklamalı {sum(1 for k in lst if k.get('ozet'))}/{len(lst)}")
    say = re.search(r"Kampanya\s+Sayısı\s*\(\s*(\d+)\s*\)", temiz(body))
    return {"toplam": int(say.group(1)) if say else len(lst), "kampanyalar": lst}

# ---------- maximiles.com.tr ----------
# Liste sayfası kampanyaları tarayıcıda sonradan yükler; Bireysel/Ticari sekmeleri aynı adreste.
# 1) Kampanya adresleri toplanır: sayfanın kendisinden ve (kuruluysa) gerçek bir tarayıcıyla, iki sekmede ayrı ayrı.
# 2) Her kampanyanın kendi sayfasından yalnızca başlık, kısa açıklama ve bitiş tarihi alınır.
KOK_X = "https://www.maximiles.com.tr"
X_ADRES = re.compile(r"^https?://www\.maximiles\.com\.tr/kampanyalar/([a-z0-9-]+)/?$", re.I)
X_SEKME = {"bireysel", "ticari", "bireysel-kampanyalar", "ticari-kampanyalar"}
AYLAR = {a: i + 1 for i, a in enumerate(["ocak", "şubat", "mart", "nisan", "mayıs", "haziran", "temmuz", "ağustos", "eylül", "ekim", "kasım", "aralık"])}

def x_norm(h):
    h = html.unescape(h).split("#")[0].split("?")[0]
    if not h.startswith("http"):
        h = KOK_X + "/" + h.lstrip("/")
    m = X_ADRES.match(h)
    return f"{KOK_X}/kampanyalar/{m.group(1).lower()}" if m and m.group(1).lower() not in X_SEKME else None

def x_tarayici():
    """Gerçek tarayıcıyla iki sekmede görünen kampanya adresleri: (bireysel, ticari) ya da kurulu değilse None."""
    try:
        from playwright.sync_api import sync_playwright
    except Exception:
        return None
    gor = "els => els.filter(e => e.offsetParent !== null).map(e => e.href)"
    try:
        with sync_playwright() as p:
            b = p.chromium.launch()
            pg = b.new_page(user_agent=UA["User-Agent"], locale="tr-TR", viewport={"width": 1280, "height": 900})
            pg.goto(KOK_X + "/kampanyalar", wait_until="networkidle", timeout=90000)
            pg.wait_for_timeout(2500)
            def topla():
                for _ in range(40):  # "Daha fazla" düğmesi varsa liste bitene kadar
                    d = pg.get_by_role("button", name=re.compile(r"daha fazla|devamını gör|tümünü gör", re.I))
                    if not d.count() or not d.first.is_visible():
                        break
                    d.first.click()
                    pg.wait_for_timeout(1500)
                for _ in range(12):
                    pg.evaluate("window.scrollBy(0, document.body.scrollHeight)")
                    pg.wait_for_timeout(400)
                return {x for x in map(x_norm, pg.eval_on_selector_all("a[href*='kampanyalar/']", gor)) if x}
            bir = topla()
            # "Ticari Kampanyalar" yazısı menüde de olabilir: listeyi gerçekten değiştiren ilk dokunuş sekmedir
            tic = set()
            for sek in pg.get_by_text(re.compile(r"^\s*Ticari\s+Kampanyalar\s*$")).all():
                try:
                    if not sek.is_visible():
                        continue
                    once = pg.url
                    sek.click(timeout=5000)
                    pg.wait_for_timeout(3000)
                    t = topla()
                    if t and t != bir:
                        tic = t
                        break
                    if pg.url != once:
                        pg.goto(KOK_X + "/kampanyalar", wait_until="networkidle", timeout=90000)
                        pg.wait_for_timeout(2500)
                except Exception:
                    continue
            b.close()
            return bir - tic if tic else bir, tic - bir
    except Exception:
        return None

AY_RE = "ocak|şubat|mart|nisan|mayıs|haziran|temmuz|ağustos|eylül|ekim|kasım|aralık"

def x_tarih(t):
    """Kampanya metnindeki bitiş: önce tarih aralığının sonu, yoksa metindeki en geç tarih.
    Dönüş: ISO tarih, "" (tarih yok) ya da None (bütün tarihler geçmiş: kampanya bitmiş)."""
    t = t.lower()
    def d(y, a, g):
        try: return dt.date(int(y), int(a) if str(a).isdigit() else AYLAR[a], int(g))
        except (ValueError, KeyError): return None
    sonlar = []
    for m in re.finditer(r"(\d{1,2})[./](\d{1,2})[./](20\d{2})\s*(?:-|–|ile)\s*(\d{1,2})[./](\d{1,2})[./](20\d{2})", t):
        sonlar.append(d(m.group(6), m.group(5), m.group(4)))
    for m in re.finditer(r"(\d{1,2})\s*(?:(" + AY_RE + r")\s*(?:(20\d{2})\s*)?)?(?:-|–)\s*(\d{1,2})\s+(" + AY_RE + r")\s+(20\d{2})", t):
        sonlar.append(d(m.group(6), m.group(5), m.group(4)))
    tum = [d(y, a, g) for g, a, y in re.findall(r"\b(\d{1,2})[./](\d{1,2})[./](20\d{2})\b", t)]
    tum += [d(y, a, g) for g, a, y in re.findall(r"\b(\d{1,2})\s+(" + AY_RE + r")\s+(20\d{2})\b", t)]
    sonlar, tum = [x for x in sonlar if x], [x for x in tum if x]
    aday = sonlar or tum
    if not aday:
        return ""
    gelecek = [x for x in aday if bugun <= x <= bugun + dt.timedelta(days=400)]
    return max(gelecek).isoformat() if gelecek else None

def x_baslik_gun(baslik):
    """Başlık tek bir günü söylüyorsa ("25 Ekim'de …") o gün; yoksa None."""
    tg = re.search(r"\b(\d{1,2})\s+(" + AY_RE + r")[’'`]?(?:d|t)[ae]\b", baslik.lower())
    if not tg: return None
    try:
        g = dt.date(bugun.year, AYLAR[tg.group(2)], int(tg.group(1)))
        return g.replace(year=bugun.year + 1) if g < bugun - dt.timedelta(days=180) else g
    except (ValueError, KeyError):
        return None

def x_detay(url):
    b = get(url)
    if not b:
        return None
    t = temiz(b)
    h1 = re.search(r"(?is)<h1[^>]*>(.*?)</h1>", t)
    baslik = metin(h1.group(1)) if h1 else ""
    if not baslik:
        og = re.search(r'(?i)<meta[^>]+property="og:title"[^>]+content="([^"]+)"', b)
        baslik = re.sub(r"\s*[|–-]\s*Maximiles.*$", "", html.unescape(og.group(1))).strip() if og else ""
    if len(baslik) < 8:
        return None
    ac = re.search(r'(?i)<meta[^>]+name="description"[^>]+content="([^"]*)"', b)
    ozet = re.sub(r"\s+", " ", html.unescape(ac.group(1))).strip() if ac else ""
    if ozet.lower().startswith(baslik.lower()[:30]) or eski_metin(ozet):
        ozet = ""
    ticari = bool(re.search(r"Kampanyalar\s*(?:[›>/»]\s*)?Ticari\s+Kampanyalar", metin(t)))
    duz_metin = metin(t)
    # Site "kampanya sona ermiştir" diyorsa sayfa yıllar önceki bir kampanyadır (3 Kasım 2026: 2023'ün GMSİ kampanyası "yeni" diye listelenmişti)
    if re.search(r"kampanya\s+sona\s+ermi[şs]tir|kampanya\s+süresi\s+(?:sona\s+ermi|dolmu)", duz_metin, re.I):
        return "bitti"
    # Tarih yalnızca başlığın altındaki kampanya metninde aranır (menü, alt bilgi ve öteki kampanya kartları dışarıda kalır);
    # "Diğer / Benzer Kampanyalar" kartlarından önce kesilir, yoksa oradaki tarih bu kampanyanın bitişi sanılır
    govde = metin(t[h1.end():] if h1 else t)
    govde = re.split(r"(?i)(?:diğer|benzer|ilginizi çekebilecek)\s+kampanyalar", govde)[0]
    if etiket_eski(ozet, baslik, GECMIS.split(govde)[0]): ozet = ""  # öteki sitedeki açıklamasından tamamlanır
    govde = govde[:3500]
    # Başlık tek bir günü söylüyorsa ("25 Ekim'de …") kampanya o gündür; metindeki puan yükleme tarihi bitiş sanılmasın
    gun_ = x_baslik_gun(baslik)
    if gun_:
        if gun_ < bugun: return "bitti"
        return {"baslik": kisalt(baslik, 160), "bitis": gun_.isoformat(), "ozet": kisalt(ozet, 220), "url": url, "tv": 3}, ticari
    # Sayfanın kendi "Başlangıç - Bitiş Tarihi" alanı varsa kesin olan odur (metindeki puan yükleme tarihi gibi sonraki tarihler bitiş sanılmasın)
    alan = re.search(r"başlangıç\s*[-–]\s*bitiş\s*tarihi\s*:?\s*\d{1,2}[./]\d{1,2}[./]20\d{2}\s*[-–]\s*(\d{1,2})[./](\d{1,2})[./](20\d{2})", metin(t).lower())
    if alan:
        try:
            son = dt.date(int(alan.group(3)), int(alan.group(2)), int(alan.group(1)))
            if son < bugun: return "bitti"
            return {"baslik": kisalt(baslik, 160), "bitis": son.isoformat(), "ozet": kisalt(ozet, 220), "url": url, "tv": 2}, ticari
        except ValueError:
            pass
    bitis = x_tarih(govde)
    if bitis is None:
        return "bitti"
    return {"baslik": kisalt(baslik, 160), "bitis": bitis, "ozet": kisalt(ozet, 220), "url": url, "tv": 2}, ticari

X_HEPSI = None

def x_hepsi():
    global X_HEPSI
    if X_HEPSI is not None:
        return X_HEPSI
    X_HEPSI = {}
    ana = get(KOK_X + "/kampanyalar")
    duz = {x for x in map(x_norm, re.findall(r'href=["\']([^"\']*kampanyalar/[a-z0-9-]+/?)["\']', ana, re.I)) if x}
    tr = x_tarayici()
    bir_t, tic_t = tr if tr else (set(), set())
    print(f"maximiles: sayfada {len(duz)} bağlantı, tarayıcıda {len(bir_t)} bireysel + {len(tic_t)} ticari" + ("" if tr else " (tarayıcı yok)"))
    biten = 0
    # Daha önce okunmuş ve bitişi gelmemiş kampanyanın sayfası yeniden açılmaz (banka sitesine gereksiz yük olmasın):
    # yalnızca yeni çıkan kampanyaların kendi sayfası okunur
    bilinen = {k["url"]: k for seg_ in ("bireysel", "ticari") for k in ((eski.get("maximiles") or {}).get(seg_) or {}).get("kampanyalar", [])
               if k.get("bitis") and k["bitis"] >= bugun.isoformat() and k.get("tv", 0) >= 2}  # tv: bitiş tarihi yeni okuyucuyla okundu (eskiler bir kez yeniden okunur)
    acilan = 0
    for url in sorted(duz | bir_t | tic_t):
        if url in bilinen:
            k = {x: bilinen[url][x] for x in ("baslik", "bitis", "ozet", "url", "tv")}
            g_ = x_baslik_gun(k["baslik"])
            if g_ and g_ < bugun:
                biten += 1
                continue
            if g_: k["bitis"] = g_.isoformat()
            if eski_metin(k["ozet"]) or GECMIS.search(k["ozet"] or "") or BOS_OZET.search(k["ozet"] or ""): k["ozet"] = ""
            seg = "ticari" if url in tic_t else "bireysel" if url in bir_t else next((s_ for s_ in ("bireysel", "ticari") if any(y["url"] == url for y in ((eski.get("maximiles") or {}).get(s_) or {}).get("kampanyalar", []))), "bireysel")
            X_HEPSI.setdefault(seg, []).append(k)
            continue
        acilan += 1
        r = x_detay(url)
        if r == "bitti":
            biten += 1
            continue
        if not r:
            continue
        k, ticari_iz = r
        if url in tic_t: seg = "ticari"
        elif url in bir_t: seg = "bireysel"
        else: seg = "ticari" if ticari_iz or re.search(r"ticari|business|işyeri|kobi|şirket", url + " " + k["baslik"], re.I) else "bireysel"
        X_HEPSI.setdefault(seg, []).append(k)
    print(f"maximiles: yeni açılan sayfa {acilan}, hafızadan {len(bilinen)}, süresi geçmiş {biten}, bitişi okunamayan {sum(1 for v in X_HEPSI.values() for k in v if not k['bitis'])}")
    return X_HEPSI

def maximiles(segment):
    lst = x_hepsi().get(segment, [])
    return {"toplam": len(lst), "kampanyalar": lst} if lst else None

# ---------- Birleştir, sigorta, kaydet ----------
eski = {}
if os.path.exists(OUT):
    try: eski = json.load(open(OUT, encoding="utf-8"))
    except Exception: eski = {}

# İlk görülme hafızası: bağlantı → [ilk görüldüğü gün, son görüldüğü gün]. Kampanya bir gün listeden düşüp
# (site eksik yüklenince) geri gelince "yeni" sanılmasın; 90 gündür görülmeyen kayıt silinir. Yalnızca bağlantı ve tarih tutulur.
ILK = "isbank/kampanya_ilk.json"
# Not: toplayıcı 24-25 Ekim 2026'da kuruldu; o günlerde yalnızca toplayıcı düzeltmesiyle okunmaya başlayan kampanyalar (sitedeki toplam
# değişmeden okunan sayı artanlar) "yeni" sayılmadı. Sitenin kendi toplamı da artanlar (Maximum'da 25 Ekim'de 211 → 219, 8 Inditex markası) yeni kaldı.
_KATLA = str.maketrans("çğıöşüâîû", "cgiosuaiu")
def _kelimeler(b):
    t = re.sub(r"[’'`]", "", b.replace("İ", "i").replace("I", "ı").lower().translate(_KATLA))
    return set(re.findall(r"[a-z0-9%]+", t))
# Başlıklar arasında fark sayılmayan kelimeler (sitelerin yazım farkı: "%8'e varan … kazanın" / "%8 …", "Maximiles Business …")
_DOLGU = {"varan", "firsati", "firsat", "kazanin", "ozel", "ek", "ile", "ve", "icin", "tl", "maximum", "maximiles", "business"}
def _benzer(a, b):
    """Aynı kampanyanın başka sitedeki yazımı mı: sayılar aynı, sayı ve dolgu kelimeleri dışında kelime farkı yok
    ("…anında %8'e varan ek indirim kazanın!" ile "…Anında %8 Ek İndirim" aynı; "Zara" ile "Zara Home", "Slack" ile "Salesforce" farklı)."""
    if set(re.findall(r"\d+", a.replace(".", ""))) != set(re.findall(r"\d+", b.replace(".", ""))): return False
    A, B = _kelimeler(a), _kelimeler(b)
    fark = {w for w in A ^ B if not re.search(r"\d", w)} - _DOLGU
    return len(A & B) >= 3 and not fark

def _kampanyalar(v, out):
    if isinstance(v, dict):
        if "url" in v and "baslik" in v: out.append(v)
        for x in v.values(): _kampanyalar(x, out)
    elif isinstance(v, list):
        for x in v: _kampanyalar(x, out)
    return out

def ilk_tarih(yeni, eski_v):
    """Her kampanyaya ilk görüldüğü günü yaz (YENİ rozeti için): önce aynı bağlantı (önceki liste ya da hafıza),
    yoksa önceki listede ya da başka sitede aynı kampanyanın benzer yazımı; hiçbiri yoksa bugün."""
    try: hafiza = json.load(open(ILK, encoding="utf-8"))
    except Exception: hafiza = {}
    eskiler, yeniler = _kampanyalar(eski_v, []), _kampanyalar(yeni, [])
    gor = {u: v[0] for u, v in hafiza.items()}
    for k in eskiler:
        if k.get("ilk"): gor[k["url"]] = min(k["ilk"], gor.get(k["url"], k["ilk"]))
    ilk_calisma = not gor
    # Geri dönen adres: önceki listede yok ve hafızada en son 2+ gün önce görülmüş. Banka biten kampanyanın adresini yeni dönem
    # kampanyası için yeniden kullanıyor (PttAVM taksit: 31 Ekim'de bitti, 4 Kasım'da aynı adresle yeni kampanya); hafızadaki
    # eski tarih alınırsa YENİ rozeti çıkmaz. Böyle adres bugün yeni sayılır, hafızası sıfırlanır. 1 günlük düşüşler (site eksik
    # yüklenince) eskisi gibi hatırlanır.
    eski_url = {k["url"] for k in eskiler}
    donus = (bugun - dt.timedelta(days=2)).isoformat()
    geri = 0
    for k in yeniler:
        k.pop("ilk", None)
        if k["url"] in gor:
            if k["url"] not in eski_url and k["url"] in hafiza and hafiza[k["url"]][1] <= donus:
                hafiza.pop(k["url"]); geri += 1; continue
            k["ilk"] = gor[k["url"]]
    bilinen = [(k["baslik"], k["ilk"]) for k in eskiler if k.get("ilk")] + [(k["baslik"], k["ilk"]) for k in yeniler if "ilk" in k]
    benzer = 0
    for k in yeniler:
        if "ilk" in k: continue
        aday = [i for b, i in bilinen if _benzer(b, k["baslik"])]
        if aday: benzer += 1
        k["ilk"] = min(aday) if aday else ("2000-01-01" if ilk_calisma else bugun.isoformat())
    for k in yeniler:
        hafiza[k["url"]] = [min(k["ilk"], hafiza.get(k["url"], [k["ilk"]])[0]), bugun.isoformat()]
    sinir = (bugun - dt.timedelta(days=90)).isoformat()
    hafiza = {u: v for u, v in sorted(hafiza.items()) if v[1] >= sinir}
    json.dump(hafiza, open(ILK, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print(f"ilk görülme: hafızada {len(hafiza)}, benzer yazımdan {benzer}, geri dönen adres {geri}, bugün yeni {sum(1 for k in yeniler if k['ilk'] == bugun.isoformat())}")

def adet(v):
    if not v: return 0
    # Tekil bağlantı sayısı: bağlantılar okunamayıp hepsi aynı adrese düşerse sigorta devreye girer
    if "kategoriler" in v: return len({k["url"] for c in v["kategoriler"] for k in c["kampanyalar"]})
    return len({k["url"] for k in v.get("kampanyalar", [])})

KOK = {"isbank": KOK_I, "maximum": KOK_M, "maximiles": KOK_X}
veri = {"guncelleme": dt.datetime.now(TR).strftime("%Y-%m-%dT%H:%M"), "isbank": {}, "maximum": {}, "maximiles": {}}
for kaynak, fn in [("isbank", isbank), ("maximum", maximum), ("maximiles", maximiles)]:
    for seg in ["bireysel", "ticari"]:
        yeni = fn(seg)
        onceki = (eski.get(kaynak) or {}).get(seg)
        # Yarım okunan sayfa eldeki listeyi bozmasın. Kıyas yalnızca süresi devam edenlerle yapılır: ay başında ve yılbaşında kampanyaların çoğu
        # aynı gün bitiyor; eski sayıyla kıyaslanınca doğru okunan yeni liste "eksik" sanılıp atılıyordu (1 Ocak 2027: okunan 62, önceki 155'in 125'i bitmiş).
        gecerli = sum(1 for k in _kampanyalar({kaynak: {seg: onceki}}, []) if not k.get("bitis") or k["bitis"] >= bugun.isoformat()) if onceki else 0
        if not yeni or adet(yeni) < 0.5 * gecerli or (onceki and not adet(yeni)):
            print(f"::warning::{kaynak}/{seg}: okunan {adet(yeni)} (önceki {adet(onceki)}, süresi devam eden {gecerli}, HTTP {DURUM.get(KOK[kaynak].split('/')[2], '-')}) — eski liste korundu")
            yeni = onceki
        # Maximiles listesi tarayıcıda her seferinde aynı eksiksizlikte yüklenmeyebilir:
        # bu turda görünmeyen ama bitiş günü gelmemiş kampanya korunur (sayı oynamasın, geri gelen "yeni" sanılmasın)
        if kaynak == "maximiles" and yeni and onceki and yeni is not onceki:
            var = {k["url"] for k in yeni["kampanyalar"]}
            kalan = [k for k in onceki.get("kampanyalar", []) if k["url"] not in var and k.get("bitis") and k["bitis"] >= bugun.isoformat()]
            if kalan:
                yeni["kampanyalar"] += kalan
                yeni["toplam"] = len(yeni["kampanyalar"])
        veri[kaynak][seg] = yeni
        if yeni:
            print(f"{kaynak}/{seg}: sitede {yeni['toplam']}, okunan {adet(yeni)}" + (f", kategori {len(yeni['kategoriler'])}" if "kategoriler" in yeni else ""))

# Adresi başka kampanyaya ait çıkan Maximum kartı: aynı kampanyanın öteki sitedeki sayfası kullanılır, yoksa Maximum'un liste sayfası
# (adres sonuna #başlık eklenir ki sitede iki kart aynı sayılmasın)
for seg, v in veri["maximum"].items():
    for k in (v or {}).get("kampanyalar", []):
        if k["url"]: continue
        es_ = next((x for kay in ("isbank", "maximiles") for x in _kampanyalar(veri[kay], []) if x["url"] and _benzer(x["baslik"], k["baslik"])), None)
        k["url"] = es_["url"] if es_ else f"{KOK_M}/kampanyalar/{seg}#" + "-".join(sorted(_kelimeler(k["baslik"])))[:60]
        if es_ and not k.get("ozet"): k["ozet"] = es_.get("ozet", "")

ilk_tarih(veri, eski)
# Bir kaynak/bölüm ilk kez toplanıyorsa kampanyaları "yeni" sayılmaz (hepsine birden YENİ rozeti çıkmasın)
for kaynak in ("isbank", "maximum", "maximiles"):
    for seg, v in veri[kaynak].items():
        if v and not adet((eski.get(kaynak) or {}).get(seg)):
            for k in v.get("kampanyalar", []) + [x for c in v.get("kategoriler", []) for x in c["kampanyalar"]]:
                k["ilk"] = "2000-01-01"

# Her kampanyaya tek bir "ne" ve tek bir "nere" grubu: toplamlar her zaman tutar.
# isbank'ta aynı kampanya birden çok kategoride olabilir; hepsine aynı grup verilir (kategori ipucu olan ilk adres önce).
for kaynak in veri:
    if not isinstance(veri[kaynak], dict): continue
    for seg, v in veri[kaynak].items():
        if not v: continue
        if "kategoriler" in v:
            ipucu, cok = {}, {}
            for kat in v["kategoriler"]:
                for k in kat["kampanyalar"]:
                    if kat["slug"] in SLUG_NERE: cok.setdefault(k["url"], set()).add(SLUG_NERE[kat["slug"]])
                    if k["url"] not in ipucu or (kat["slug"] in SLUG_NERE and ipucu[k["url"]] not in SLUG_NERE):
                        ipucu[k["url"]] = kat["slug"]
            # Sitede birbirinden farklı gruplara giren birden çok kategoride listelenen kampanyada kategori ipucu kullanılmaz
            for u, g in cok.items():
                if len(g) > 1: ipucu[u] = ""
            liste = [(k, ipucu[k["url"]]) for kat in v["kategoriler"] for k in kat["kampanyalar"]]
        else:
            liste = [(k, "") for k in v.get("kampanyalar", [])]
        sonuc = {}
        for k, slug in liste:
            if k["url"] not in sonuc: sonuc[k["url"]] = sinifla(k, slug)
            k["ne"], k["nere"] = sonuc[k["url"]]
# Aynı kampanya başka sitede açıklamasıyla bir gruba girdiyse, kısa yazıldığı için "Genel" kalan kopyası da o gruba alınır
def _ayni(b): return re.sub(r"[^a-z0-9]", "", b.lower().replace("ı", "i"))
_tum = [k for kaynak in veri if isinstance(veri[kaynak], dict) for v in veri[kaynak].values() if v
        for k in v.get("kampanyalar", []) + [x for c in v.get("kategoriler", []) for x in c["kampanyalar"]]]
_grup = {}
for k in _tum:
    if k.get("nere") and k["nere"] != NERE_DIGER[0]: _grup.setdefault(_ayni(k["baslik"]), k["nere"])
for k in _tum:
    if k.get("nere") == NERE_DIGER[0] and _ayni(k["baslik"]) in _grup: k["nere"] = _grup[_ayni(k["baslik"])]
# Maximum'un "Son N Gün" sayacı ve Maximiles sayfalarındaki tarih alanı bazen bir gün kayıyor (ör. metin "1–31 Ekim", alan 30.10).
# isbank.com.tr kampanya sayfası bitişi açık tarih olarak yazar: aynı kampanya orada da varsa bitiş günü oradan alınır
_isb = {}
for v in (veri.get("isbank") or {}).values():
    if not v: continue
    for k in v.get("kampanyalar", []) + [x for c in v.get("kategoriler", []) for x in c["kampanyalar"]]:
        if (k.get("bitis") or "") >= bugun.isoformat(): _isb[_ayni(k["baslik"])] = k["bitis"]  # geçmiş gün, Maximum'un "Son 31 Gün"ünü ezmesin
for v in (veri.get("maximum") or {}).values():
    if not v: continue
    for k in v.get("kampanyalar", []) + [x for c in v.get("kategoriler", []) for x in c["kampanyalar"]]:
        if _ayni(k["baslik"]) in _isb: k["bitis"] = _isb[_ayni(k["baslik"])]
_bitis = {}
for kaynak in ("maximum", "isbank"):
    for v in (veri.get(kaynak) or {}).values():
        if not v: continue
        for k in v.get("kampanyalar", []) + [x for c in v.get("kategoriler", []) for x in c["kampanyalar"]]:
            if k.get("bitis"): _bitis[_ayni(k["baslik"])] = k["bitis"]
for v in (veri.get("maximiles") or {}).values():
    if not v: continue
    for k in v.get("kampanyalar", []):
        if _ayni(k["baslik"]) in _bitis: k["bitis"] = _bitis[_ayni(k["baslik"])]
# Aynı kampanyanın bir sitedeki açıklaması boşsa öbür sitedeki açıklaması kullanılır (isbank.com.tr en ayrıntılı yazar)
_ozet = {}
for kaynak in ("isbank", "maximiles", "maximum"):
    for v in (veri.get(kaynak) or {}).values():
        if not v: continue
        for k in v.get("kampanyalar", []) + [x for c in v.get("kategoriler", []) for x in c["kampanyalar"]]:
            if k.get("ozet"): _ozet.setdefault(_ayni(k["baslik"]), k["ozet"])
for kaynak in ("maximum", "maximiles", "isbank"):
    for v in (veri.get(kaynak) or {}).values():
        if not v: continue
        for k in v.get("kampanyalar", []) + [x for c in v.get("kategoriler", []) for x in c["kampanyalar"]]:
            if not k.get("ozet") and _ayni(k["baslik"]) in _ozet: k["ozet"] = _ozet[_ayni(k["baslik"])]
for kaynak in ("isbank", "maximum", "maximiles"):
    for v in (veri.get(kaynak) or {}).values():
        if not v: continue
        for k in v.get("kampanyalar", []) + [x for c in v.get("kategoriler", []) for x in c["kampanyalar"]]:
            for a in ("baslik", "ozet"):
                if k.get(a): k[a] = normal(k[a])
veri["gruplar"] = {b: [{"ad": a, "ikon": i} for a, i in g] for b, g in GRUPLAR.items()}
os.makedirs("isbank", exist_ok=True)
# Başka sitede biraz farklı yazılmış aynı kampanyalara ortak anahtar ("es"): sitede (arama, sayılar, yeni gelenler) bir kez sayılır.
# Yalnızca grubu birden çok yazımdan oluşan kampanyalara yazılır; anahtar "~" ile başlar, başlık anahtarlarıyla karışmaz.
def esdeger(veri):
    T = _kampanyalar({k: veri.get(k) for k in ("isbank", "maximum", "maximiles")}, [])
    basliklar = sorted({k["baslik"] for k in T})
    kok = {b: b for b in basliklar}
    def bul(b):
        while kok[b] != b: b = kok[b]
        return b
    for i, a in enumerate(basliklar):
        for b in basliklar[i + 1:]:
            if _benzer(a, b): kok[bul(b)] = bul(a)
    gruplar, es = {}, {}
    for b in basliklar: gruplar.setdefault(bul(b), []).append(b)
    for uyeler in gruplar.values():
        anah = {re.sub(r"[^a-z0-9%]", "", re.sub(r"[’'`]", "", x.replace("İ", "i").replace("I", "ı").lower().translate(_KATLA))) for x in uyeler}
        if len(anah) > 1:
            for x in uyeler: es[x] = "~" + min(anah)
    for k in T:
        if k["baslik"] in es: k["es"] = es[k["baslik"]]
        else: k.pop("es", None)
    print(f"benzer yazım: {len(set(es.values()))} grup, {sum(1 for k in T if 'es' in k)} kayıt")
esdeger(veri)
json.dump(veri, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
