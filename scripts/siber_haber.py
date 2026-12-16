# -*- coding: utf-8 -*-
"""Siber Nabız sayfasının haber listesi (data/siber_haber.json). 16 Aralık 2026.

Kaynak: Google Haberler aramaları (Türkçe) ve sitenin kendi haber dosyası (data/haberler.json).
Yalnızca başlık, kaynak adı, bağlantı ve tarih yazılır; ham yanıt kaydedilmez. Başlıklar alıntıdır, değiştirilmez.
KVKK duyuruları bu betiğin işi değildir (data/siber_kvkk.json ayrı güncellenir); iki dosya ayrı tutulur ki çakışmasın.
Ağa ulaşılamazsa yalnızca data/haberler.json süzülür; ikisi de boşsa eski dosyaya dokunulmaz.
"""
import datetime as dt, html, json, re, sys, urllib.parse, urllib.request
import xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime

UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/128 Safari/537.36",
      "Accept": "application/rss+xml,application/xml,text/xml,*/*"}
NOW = dt.datetime.now(dt.timezone.utc)
MAX_AGE = dt.timedelta(days=3)
EN_COK = 20
GN = lambda q: "https://news.google.com/rss/search?q=" + urllib.parse.quote(q + " when:3d") + "&hl=tr&gl=TR&ceid=TR:tr"
ARAMALAR = ['"siber saldırı"', '"veri ihlali" OR "veri sızıntısı"', '"fidye yazılımı" OR ransomware', '"siber güvenlik" banka OR finans OR KVKK', '"oltalama" OR "kimlik avı" siber']
# Başlıkta bunlardan biri geçmeli
SIBER = re.compile(r"siber\s?(saldır|güvenli|suç|olay|tehdit|casus|dolandır)|fidye yazılım|ransomware|veri ihlal|veri sızın|veri sızdır|"
                   r"oltalama|kimlik avı|zararlı yazılım|kötü amaçlı yazılım|hack(?:le|er|lendi)|ddos|kvkk", re.I)
# Site sahibi İş Bankası çalışanı: bankayla ilgili siber haberler bu sayfaya alınmaz (CLAUDE.md, içerik dikkat kuralı).
ISB = re.compile(r"iş ?bankası|işbank|isbank|işcep|iscep|isctr|maximiles|maxipuan|maximum kart|maximum mobil", re.I)
# Tık tuzağı ve konu dışı
ELE = re.compile(r"burç|fal\b|astroloji|dizi|fragman|magazin|transfer|maç\b|indirim kodu|hemen tıkla|şok(?:\b| )|flaş", re.I)

def metin(el):
    return html.unescape(re.sub(r"<[^>]+>", "", (el.text or "") if el is not None else "")).strip()

def tarih(s):
    if not s: return None
    try: d = parsedate_to_datetime(s)
    except Exception:
        try: d = dt.datetime.fromisoformat(s.replace("Z", "+00:00"))
        except Exception: return None
    if d.tzinfo is None: d = d.replace(tzinfo=dt.timezone(dt.timedelta(hours=3)))
    return d

def cek(url):
    try:
        root = ET.fromstring(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=20).read())
    except Exception as e:
        print("  alınamadı:", str(e)[:80]); return []
    out = []
    for it in root.findall(".//item")[:40]:
        t = metin(it.find("title")); se = it.find("source"); kaynak = (se.text or "").strip() if se is not None else ""
        if kaynak and t.endswith(" - " + kaynak): t = t[: -(len(kaynak) + 3)]
        u = metin(it.find("link")); d = tarih(metin(it.find("pubDate")))
        if t and kaynak and u.startswith("https://") and d: out.append({"t": t[:220], "s": kaynak, "u": u, "d": d})
    return out

# Kaynak süzgeci (16 Aralık 2026): Google Haberler araması çeviri sitelerini ve konu dışı küçük siteleri de getiriyor.
# Bilinen haber ve teknoloji/finans yayınları her zaman alınır; diğer kaynaklar yalnızca başlık Türkiye'yi ya da finansı ilgilendiriyorsa.
BILINEN = re.compile(r"^(aa|anadolu ajansı|trt haber|ntv|hürriyet|habertürk|sözcü|cumhuriyet|milliyet|sabah|t24|cnn türk|bbc|dw|euronews|bloomberg ht|dünya|ekonomim|"
                     r"para analiz|finans gündem|foreks|ekotürk|banka dünyası|sigortahaber|sigorta gündem|bthaber|webtekno|donanımhaber|shiftdelete|chip|log|teknoblog|"
                     r"technopat|siber bülten|cybermag|teknoloji\.org|independent türkçe|gazete oksijen|diken|karar|ensonhaber|haberler\.com|iha|dha|ankara haber ajansı)", re.I)
ILGILI = re.compile(r"türkiye|türk |banka|finans|sigorta|kvkk|bddk|tcmb|btk|usom|e-devlet|kredi kart|ödeme|borsa|fintek|kripto", re.I)

def uygun(x):
    if not (BILINEN.search(x["s"]) or ILGILI.search(x["t"])): return False
    return bool(SIBER.search(x["t"])) and not ISB.search(x["t"]) and not ELE.search(x["t"]) and NOW - x["d"] <= MAX_AGE and x["d"] <= NOW + dt.timedelta(hours=1)

def anahtar(t):
    return re.sub(r"[^a-z0-9çğıöşü]+", " ", t.lower().replace("İ", "i").replace("I", "ı")).strip()[:70]

GENEL = {"siber", "saldı", "güven", "ihlal", "veri", "haber", "açıkl", "uyarı", "karşı", "yaşad", "oldu", "olara", "büyük", "yeni", "şirke", "bilgi", "sızın", "türki"}
def kok(t):
    return {w[:5] for w in re.findall(r"[a-zçğıöşü0-9]+", t.lower().replace("İ", "i").replace("I", "ı")) if len(w) >= 4} - GENEL

def main():
    hepsi = []
    for q in ARAMALAR: hepsi += cek(GN(q))
    try:  # sitenin kendi haber dosyası (AA, NTV, TRT Haber… akışları)
        def gez(o):
            if isinstance(o, dict):
                if "t" in o and "u" in o: yield o
                else:
                    for v in o.values(): yield from gez(v)
            elif isinstance(o, list):
                for v in o: yield from gez(v)
        for x in gez(json.load(open("data/haberler.json", encoding="utf-8"))):
            d = tarih(x.get("d"))
            if d and str(x.get("u", "")).startswith("https://") and x.get("s"): hepsi.append({"t": str(x["t"])[:220], "s": str(x["s"]), "u": x["u"], "d": d})
    except Exception as e:
        print("  haberler.json okunamadı:", str(e)[:80])
    gor, liste, kokler = set(), [], []
    # Aynı olayı anlatan haberlerden yalnızca biri kalır: bilinen kaynak öne alınır, başlıkların ayırt edici kelime kökleri karşılaştırılır.
    for x in sorted((x for x in hepsi if uygun(x)), key=lambda x: (bool(BILINEN.search(x["s"])), x["d"]), reverse=True):
        k = anahtar(x["t"])
        if k in gor: continue
        ko = kok(x["t"])
        if any(len(ko & o) >= 3 for o in kokler): continue
        gor.add(k); kokler.append(ko); liste.append({"t": x["t"], "s": x["s"], "u": x["u"], "d": x["d"].astimezone(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")})
    liste = sorted(liste, key=lambda x: x["d"], reverse=True)[:EN_COK]
    if not liste:
        print("Siber haber bulunamadı; eski dosya korunuyor."); return 0
    json.dump({"guncelleme": NOW.strftime("%Y-%m-%dT%H:%M:%SZ"), "haber": liste}, open("data/siber_haber.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print("Siber haber:", len(liste)); return 0

if __name__ == "__main__":
    sys.exit(main())
