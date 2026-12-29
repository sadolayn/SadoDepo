#!/usr/bin/env python3
"""Döviz ve kıymetli maden fiyatlarını (TL) toplayıp data/piyasa.json yazar.
Kur: Avrupa Merkez Bankası referans kurları (frankfurter.app) — USD/TRY, EUR/TRY, GBP/TRY.
Madenler: Yahoo Finance GC=F, SI=F, PL=F, PA=F (USD/ons) -> TL/gram (1 ons = 31.1034768 gr).
Petrol: Yahoo Finance BZ=F (Brent vadeli, USD/varil) -> TL/varil; alınamazsa sayfada kutusu çıkmaz.
Haftalık geçmiş (2020-11'den beri) + son 21 gün günlük."""
import json, urllib.request, urllib.error, datetime as dt, sys, os, time
from concurrent.futures import ThreadPoolExecutor

OZ = 31.1034768
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0 Safari/537.36",
      "Accept": "application/json,text/plain,*/*", "Accept-Language": "en-GB,en;q=0.9",
      "Referer": "https://www.lbma.org.uk/", "Origin": "https://www.lbma.org.uk"}
TODAY = dt.date.today()

def get(url, tries=3):
    last = None
    for i in range(tries):
        if i: time.sleep(5 * i)  # peş peşe değil, aralıklı dene
        try:
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=30) as r:
                return r.read().decode()
        except Exception as e:
            last = e
    raise last

# ---- Kurlar (ECB) ----
fx = json.loads(get("https://api.frankfurter.app/2020-11-01..?base=USD&symbols=TRY,EUR,GBP"))["rates"]
fx_dates = sorted(fx)
print(f"::notice::ECB kur günleri {len(fx_dates)} ({fx_dates[0]} – {fx_dates[-1]})")
def fx_on(d):
    lo, hi = 0, len(fx_dates) - 1
    if d < fx_dates[0]: return None
    while lo < hi:
        m = (lo + hi + 1) // 2
        if fx_dates[m] <= d: lo = m
        else: hi = m - 1
    return fx[fx_dates[lo]]

# ---- Madenler ----
def metal_urls(d):
    s = d.isoformat()
    urls = []
    if d >= dt.date(2024, 3, 2):
        urls += [f"https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@{s}/v1/currencies/usd.min.json",
                 f"https://{s}.currency-api.pages.dev/v1/currencies/usd.min.json"]
    urls += [f"https://cdn.jsdelivr.net/gh/fawazahmed0/currency-api@1/{s}/currencies/usd.min.json"]
    return urls

def metal(d):
    for u in metal_urls(d):
        try:
            j = json.loads(get(u, 2))
            r = j.get("usd", j)
            vals = {k: r.get(k) for k in ("xau", "xag", "xpt", "xpd")}
            if all(v and v > 0 for v in vals.values()):
                return d.isoformat(), {k: 1 / v for k, v in vals.items()}
        except Exception:
            pass
    return d.isoformat(), None

# 1) Madenler: Yahoo Finance vadeli ons fiyatları (USD)
lb = {}
import http.cookiejar
_yahoo = None
def yahoo_oturum():
    """Beş kalem için tek oturum (27 Aralık 2026; önceden her kalem ayrı oturum açıyordu). Yahoo "çok istek" (429) derse
    20 ve 60 saniye bekleyip yeniden dener: 18 Aralık'ta güncelleme bu yüzden aksamıştı."""
    global _yahoo
    if _yahoo: return _yahoo
    h = {"User-Agent": UA["User-Agent"]}
    for bekle in (20, 60, None):
        op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
        try:
            try: op.open(urllib.request.Request("https://fc.yahoo.com", headers=h), timeout=20)
            except Exception: pass
            _yahoo = op, h, op.open(urllib.request.Request("https://query2.finance.yahoo.com/v1/test/getcrumb", headers=h), timeout=20).read().decode()
            return _yahoo
        except Exception as e:
            print(f"::warning::yahoo oturumu: {str(e)[:80]}")
            if bekle is None: raise
            time.sleep(bekle)
def yahoo_series(sym):
    try:
        op, h, crumb = yahoo_oturum()
        p1 = int(dt.datetime(2020, 10, 1).timestamp()); p2 = int(time.time())
        for attempt in range(4):
            try:
                u = f"https://query2.finance.yahoo.com/v8/finance/chart/{sym}?period1={p1}&period2={p2}&interval=1d&crumb={crumb}"
                j = json.loads(op.open(urllib.request.Request(u, headers=h), timeout=30).read())["chart"]["result"][0]
                return {dt.datetime.utcfromtimestamp(t).strftime("%Y-%m-%d"): c for t, c in zip(j["timestamp"], j["indicators"]["quote"][0]["close"]) if c}
            except Exception as e:
                print(f"::warning::yahoo {sym} deneme {attempt}: {str(e)[:80]}"); time.sleep(8)
    except Exception as e:
        print(f"::warning::yahoo {sym}: {str(e)[:100]}")
    return None
for m, sym in {"xau": "GC=F", "xag": "SI=F", "xpt": "PL=F", "xpd": "PA=F"}.items():
    if m not in lb:
        r = yahoo_series(sym)
        if r and len(r) > 500:
            lb[m] = r; print(f"::notice::Yahoo {sym}: {len(r)} gün")
        elif not _yahoo: break  # oturum üç denemede açılmadı: kaynağı öteki kalemler için yormadan bu turu bitir
if len(lb) < 4: sys.exit("::error::Maden verisi eksik: " + ",".join(lb))

# Brent petrol (isteğe bağlı: alınamazsa diğer veriler yine yazılır)
brent = yahoo_series("BZ=F")
if brent and len(brent) > 500: print(f"::notice::Yahoo BZ=F: {len(brent)} gün")
else: print("::warning::Brent alınamadı"); brent = None
brent_d = sorted(brent) if brent else []
def brent_on(d):  # o gün ya da öncesindeki son kapanış (tatil ve eksik günler için)
    lo, hi = 0, len(brent_d) - 1
    if not brent_d or d < brent_d[0]: return None
    while lo < hi:
        m = (lo + hi + 1) // 2
        if brent_d[m] <= d: lo = m
        else: hi = m - 1
    return brent[brent_d[lo]]

ok = {}
last = {}
for d0 in sorted(set().union(*[set(v) for v in lb.values()])):
    for m in lb:
        if d0 in lb[m]: last[m] = lb[m][d0]
    if len(last) == 4: ok[d0] = dict(last)

# 2) Eksik son günler için yedek: currency-api
lastd = dt.date.fromisoformat(max(ok))
extra = [lastd + dt.timedelta(days=i) for i in range(1, (TODAY - lastd).days + 1)]
with ThreadPoolExecutor(8) as ex:
    for k, v in ex.map(metal, extra):
        if v and dt.date.fromisoformat(k).weekday() < 5: ok[k] = v
print(f"::notice::Toplam maden günü {len(ok)}, son {max(ok)}")

# Bugünün satırı (15 Aralık 2026): AMB o günün kurunu akşamüstü açıklar; o saate kadar bugünün satırı dünkü kurla doluyor,
# sayfada "bugün" diye dünkü dolar ve %0,00 değişim görünüyordu. AMB'nin o güne ait kuru yoksa ve kur bandının dosyası
# (data/kur_anlik.json, Yahoo Finance) aynı güne aitse bugünün satırı o anlık kurla hesaplanır. AMB kuru gelince satır
# kendiliğinden AMB kuruna döner. Dosya yoksa, eskiyse ya da AMB'den çok uzaksa eski davranış sürer.
def anlik_kur(gun):
    try:
        if gun <= fx_dates[-1]: return None
        A = json.load(open("data/kur_anlik.json", encoding="utf-8"))
        if str(A.get("guncelleme", ""))[:10] != gun: return None
        K = A.get("k") or {}
        u, e, g = (float(K[x]["v"]) for x in ("usd", "eur", "gbp"))
        son = fx[fx_dates[-1]]
        if not (u > 0 and e > 0 and g > 0) or abs(u / son["TRY"] - 1) > 0.03: return None
        return {"TRY": u, "EUR": u / e, "GBP": u / g}
    except Exception:
        return None

cols = {k: [] for k in ["usd", "eur", "gbp", "xau", "xag", "xpt", "xpd"] + (["brent"] if brent else [])}
keep = []
anlik_gun = ""
for s in sorted(ok):
    r = fx_on(s)
    if not r: continue
    ra = anlik_kur(s)
    if ra: r, anlik_gun = ra, s
    u = r["TRY"]
    keep.append(s)
    cols["usd"].append(round(u, 4))
    cols["eur"].append(round(u / r["EUR"], 4))
    cols["gbp"].append(round(u / r["GBP"], 4))
    for m in ("xau", "xag", "xpt", "xpd"):
        cols[m].append(round(ok[s][m] * u / OZ, 3))
    if brent:
        b = brent_on(s); cols["brent"].append(round(b * u, 2) if b else None)

def sample(s):
    i = min(range(len(keep)), key=lambda j: abs((dt.date.fromisoformat(keep[j]) - dt.date.fromisoformat(s)).days))
    usd = cols["usd"][i]
    return keep[i] + " " + ", ".join(f"{k}={cols[k][i]}" for k in cols) + \
        " | USD/ons: " + ", ".join(f"{m}={round(cols[m][i]*OZ/usd)}" for m in ("xau", "xag", "xpt", "xpd"))
for s in ("2021-10-15", "2023-12-29", keep[-1]):
    print("::notice::" + sample(s))

out = {
    "updated": dt.datetime.now(dt.timezone(dt.timedelta(hours=3))).strftime("%Y-%m-%d %H:%M"),
    "source": "Kurlar: Avrupa Merkez Bankası referans kurları (frankfurter.app). Madenler: Yahoo Finance altın, gümüş, platin, paladyum vadeli ons fiyatları, TL/gram'a çevrilmiştir." + (" Petrol: Yahoo Finance Brent vadeli (USD/varil), TL/varil'e çevrilmiştir." if brent else "") + (" Bugünün kuru, Avrupa Merkez Bankası açıklayana kadar Yahoo Finance anlık kurudur." if anlik_gun == keep[-1] else ""),
    "dates": keep, **cols,
}
os.makedirs("data", exist_ok=True)
json.dump(out, open("data/piyasa.json", "w"), separators=(",", ":"))
print("yazıldı", len(keep))
