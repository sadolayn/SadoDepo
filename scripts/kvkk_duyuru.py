# -*- coding: utf-8 -*-
"""Siber Nabız sayfasının KVKK listesi (data/siber_kvkk.json). 22 Aralık 2026.

Kaynak: KVKK'nin veri ihlali bildirimleri sayfası (resmî duyurular). Yalnızca kuruluş adı, yayın tarihi ve bağlantı yazılır;
duyuru metni, kişi sayısı ya da özet alınmaz, isteyen KVKK'nin sayfasında okur. Ham sayfa kaydedilmez, kayda yalnızca sayılar basılır.
Sayfa açılmazsa ya da yapısı değişmişse eski dosyaya dokunulmaz, adım hata verir.
KVKK sunucusu kimi zaman birkaç dakika yanıt vermiyor (23-25 Aralık 2026: iki kez ad çözülemedi, bir kez bağlantı zaman aşımı).
Geçici aksamada istek aralıklı olarak en çok 4 kez denenir; yine olmazsa çıkış kodu 75, sayfa yapısı değiştiyse 1.

Deneme: python scripts/kvkk_duyuru.py --goster  (dosyaya yazmaz, listeyi ekrana basar)
"""
import datetime as dt, html, http.client, json, os, re, socket, ssl, subprocess, sys, tempfile, time, urllib.error, urllib.request

KOK = "https://www.kvkk.gov.tr"
LISTE = KOK + "/veri-ihlali-bildirimi"
DOSYA = "data/siber_kvkk.json"
UA = {"User-Agent": "SadoDepo/1.0 (+https://sadolayn.github.io/SadoDepo)"}
GUN = 60          # bundan eski duyurular listeden düşer
EN_COK_SAYFA = 10
BEKLE = (15, 45, 90)  # geçici aksamada denemeler arası (saniye)
SURE = 7 * 60         # bu süre dolduktan sonra yeni deneme yapılmaz (görev süresi 12 dakika)
AY = {"ocak": 1, "şubat": 2, "mart": 3, "nisan": 4, "mayıs": 5, "haziran": 6, "temmuz": 7, "ağustos": 8, "eylül": 9, "ekim": 10, "kasım": 11, "aralık": 12}

# Site sahibi İş Bankası çalışanı: banka ve iştirakleriyle ilgili duyurular alınmaz (CLAUDE.md, Siber Nabız kuralı).
# Adlar bankanın "İştiraklerimiz" sayfasından (22 Aralık 2026'da bakıldı); yeni iştirak olursa buraya eklenir.
ISB = re.compile(r"\b(iş ?bankası|işbank|isbank|iş[- ]türk|iş (yatırım|leasing|finansal kiralama|faktoring|portföy|gayrimenkul|gyo|girişim|merkezleri|dijital|enerji|yenilenebilir|sanat|net)|"
                 r"işnet|softtech|anadolu (anonim türk )?sigorta|anadolu hayat|mill[iî] reasürans|türkiye sınai kalkınma|tskb|yatırım finansman|yatırım varlık kiralama|"
                 r"şişecam|şişe ve cam|paşabahçe|moka|maxis|maxi digital|maxitech|efes varlık|trakya yatırım|topkapı danışmanlık|gullseye|imecemobil|livewell|maksmarket|"
                 r"jourma|yüzüncü yıl teknoloji|enaş enerji|bayek|erişim müşteri|kasaba gayrimenkul)\b")
# Şahıs adına yapılan duyurular alınmaz; adında unvan geçen şirketler ("Dr. X Gıda San. ve Tic. AŞ") kalır.
UNVAN = re.compile(r"^(av|avukat|dr|doktor|dt|diş hekimi|doç|prof|op|uzm|ecz|eczacı|psk|psikolog|smmm|mali müşavir|noter)\b\.?")
SIRKET = re.compile(r"\b(a\.? ?ş|ltd|limited|şirketi|san|tic|vakfı|derneği|üniversitesi|hastanesi)\b")


def kucuk(s):
    return s.replace("İ", "i").replace("I", "ı").lower()


def alinir(ad):
    k = kucuk(ad)
    return not ISB.search(k) and not (UNVAN.search(k) and not SIRKET.search(k))


def gecici(e):
    """Kendiliğinden geçebilecek aksama mı? Sertifika hatası ve "sayfa yok" gibi yanıtlar geçici sayılmaz, yeniden denenmez."""
    if isinstance(e, urllib.error.HTTPError):
        return e.code == 429 or e.code >= 500
    if isinstance(e, ssl.SSLCertVerificationError) or isinstance(getattr(e, "reason", None), ssl.SSLCertVerificationError):
        return False
    return isinstance(e, (urllib.error.URLError, socket.gaierror, TimeoutError, ConnectionError, ssl.SSLError, http.client.HTTPException))


def dene(is_, *a):
    for bekle in BEKLE + (None,):
        try:
            return is_(*a)
        except Exception as e:
            if bekle is None or not gecici(e) or time.monotonic() + bekle > BASLA + SURE:
                raise
            print("KVKK: %s, %d sn sonra yeniden denenecek" % (type(e).__name__, bekle))
            time.sleep(bekle)


BASLA = time.monotonic()


def sayfa(n, ctx):
    ist = urllib.request.Request(LISTE + ("" if n == 1 else "?page=%d" % n), headers=UA)
    with urllib.request.urlopen(ist, timeout=40, context=ctx) as r:
        return r.read().decode("utf-8")


def baglam():
    """KVKK sunucusu ara sertifikayı göndermiyor. Eksik parça, sertifikanın gösterdiği adresten alınır ve
    sistemdeki kök sertifikalara göre doğrulanmadan kullanılmaz; güvenlik kontrolü hiçbir durumda kapatılmaz."""
    ctx = ssl.create_default_context()
    ctx.verify_flags &= ~getattr(ssl, "VERIFY_X509_PARTIAL_CHAIN", 0)
    try:
        urllib.request.urlopen(urllib.request.Request(KOK + "/robots.txt", headers=UA), timeout=30, context=ctx).close()
        return ctx
    except urllib.error.HTTPError:
        return ctx
    except urllib.error.URLError as e:
        if not isinstance(e.reason, ssl.SSLCertVerificationError):
            raise
    ana = KOK.split("//")[1]
    with tempfile.TemporaryDirectory() as t:
        site, ara = os.path.join(t, "site.pem"), os.path.join(t, "ara.pem")
        with open(site, "w") as f:
            f.write(ssl.get_server_certificate((ana, 443), timeout=30))
        bilgi = subprocess.run(["openssl", "x509", "-in", site, "-noout", "-ext", "authorityInfoAccess"], capture_output=True, text=True, check=True).stdout
        m = re.search(r"CA Issuers - URI:(http[^\s]+)", bilgi)
        if not m:
            raise RuntimeError("ara sertifika adresi bulunamadı")
        ham = urllib.request.urlopen(urllib.request.Request(m.group(1), headers=UA), timeout=30).read(100_000)
        with open(ara, "w") as f:
            f.write(ham.decode("ascii") if ham.startswith(b"-----BEGIN") else ssl.DER_cert_to_PEM_cert(ham))
        subprocess.run(["openssl", "verify", ara], capture_output=True, check=True)
        ctx.load_verify_locations(ara)
    return ctx


def slug(s):
    s = kucuk(html.unescape(s)).translate(str.maketrans("çğıöşüâîû", "cgiosuaiu"))
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


BASLIK = re.compile(r"Kamuoyu Duyurusu\s*\(Veri İhlali Bildirimi\)\s*[–—-]\s*([^\n]+)")
TARIH = re.compile(r"\b(\d{1,2}) (Ocak|Şubat|Mart|Nisan|Mayıs|Haziran|Temmuz|Ağustos|Eylül|Ekim|Kasım|Aralık) (20\d\d)\b")


def coz(s):
    """Sayfadaki duyurular: başlık, ardından gelen tarih ve başlıkla eşleşen bağlantı. Üçü birden bulunmazsa kayıt alınmaz."""
    baglar = {}
    for yol in re.findall(r"""href=["'](?:https://www\.kvkk\.gov\.tr)?(/Icerik/\d+/[A-Za-z0-9_-]+)["']""", s):
        baglar.setdefault(re.sub(r"^/Icerik/\d+/", "", yol).lower().strip("-"), yol)
    duz = re.sub(r"(?is)<(script|style)\b.*?</\1>", " ", s)
    duz = html.unescape(re.sub(r"<[^>]+>", "\n", duz)).replace("\xa0", " ")
    duz = re.sub(r"[ \t\r]+", " ", duz)
    bas = list(BASLIK.finditer(duz))
    out, eksik = [], 0
    for i, m in enumerate(bas):
        ad = m.group(1).strip()
        t = TARIH.search(duz, m.end(), bas[i + 1].start() if i + 1 < len(bas) else len(duz))
        yol = baglar.get("kamuoyu-duyurusu-veri-ihlali-bildirimi-" + slug(ad))
        if not t or not yol:
            eksik += 1
            continue
        out.append({"ad": ad, "tarih": "%s-%02d-%02d" % (t.group(3), AY[kucuk(t.group(2))], int(t.group(1))), "url": KOK + yol})
    return out, eksik


def main():
    goster = "--goster" in sys.argv
    bugun = dt.datetime.now(dt.timezone(dt.timedelta(hours=3))).date()
    sinir = (bugun - dt.timedelta(days=GUN)).isoformat()
    ctx, hepsi, gor, eksik = dene(baglam), [], set(), 0
    for n in range(1, EN_COK_SAYFA + 1):
        L, e = coz(dene(sayfa, n, ctx))
        eksik += e
        if not L:
            raise RuntimeError("%d. sayfada duyuru okunamadı; sayfa yapısı değişmiş olabilir" % n)
        yeni = [x for x in L if x["url"] not in gor]
        gor.update(x["url"] for x in yeni)
        hepsi += yeni
        if not yeni or min(x["tarih"] for x in L) < sinir:
            break
        time.sleep(2)
    liste = [x for x in hepsi if sinir <= x["tarih"] <= bugun.isoformat() and alinir(x["ad"])]
    liste.sort(key=lambda x: x["tarih"], reverse=True)
    print("KVKK: %d sayfa, listede %d duyuru, eşleşmeyen %d" % (n, len(liste), eksik))
    if goster:
        for x in liste:
            print(" ", x["tarih"], x["ad"], x["url"].split("/")[4])
        return 0
    if not liste:
        raise RuntimeError("son %d günde duyuru bulunamadı; eski dosya korunuyor" % GUN)
    with open(DOSYA, "w", encoding="utf-8") as f:
        json.dump({"guncelleme": bugun.isoformat(), "kaynak": LISTE, "kvkk": liste}, f, ensure_ascii=False, indent=1)
        f.write("\n")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception as e:
        print("KVKK listesi güncellenmedi, eski dosya duruyor:", type(e).__name__, str(e)[:160])
        sys.exit(75 if gecici(e) else 1)
