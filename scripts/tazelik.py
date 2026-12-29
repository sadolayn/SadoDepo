# -*- coding: utf-8 -*-
"""Veri dosyaları en son ne zaman güncellendi? (27 Aralık 2026)

  python scripts/tazelik.py           hepsine bakar (tazelik.yml, günde bir); biri sınırı aştıysa adım kırmızı olur, GitHub mail atar
  python scripts/tazelik.py piyasa    yalnızca birine bakar: o tur veri alınamadıysa ama eldeki dosya henüz yeniyse görev kırmızı olmaz

Buradaki sınırlar "site sahibine haber ver" sınırıdır. Sayfadaki "Yenisi bekleniyor" işareti çok daha erken çıkar (ortak.js, Ortak.eski).
Dışarıya istek atmaz, yalnızca depodaki dosyaların kendi saatini okur."""
import datetime as dt, json, sys

TR = dt.timezone(dt.timedelta(hours=3))
# ad: (dosya, saat alanı, en çok kaç saat eski olabilir, görünen ad). Olağan en uzun aralıklar (Kasım-Aralık 2026):
# piyasa ve haber 1 saat, kampanya 19, medya ve şube 32, İş Black 29, KVKK 27 saat.
TABLO = {
    "piyasa": ("data/piyasa.json", "updated", 24, "Döviz ve emtia"),
    "kur": ("data/kur_anlik.json", "guncelleme", 24, "Kur bandı"),
    "haber": ("data/haberler.json", "updated", 24, "Güncel haberler"),
    "siber": ("data/siber_haber.json", "guncelleme", 48, "Siber haberler"),
    "kvkk": ("data/siber_kvkk.json", "guncelleme", 48, "KVKK duyuruları"),
    "kampanya": ("isbank/kampanya_hepsi.json", "guncelleme", 48, "Kampanyalar"),
    "medya": ("isbank/medya.json", "guncelleme", 96, "Medya"),
    "black": ("isbank/black.json", "kontrol", 96, "İş Black ayrıcalıkları"),
    "sube": ("isbank/sube_konum.json", "guncelleme", 168, "Şube konumları"),
}


def zaman(s):
    """Dosyalardaki saat biçimleri: '…Z', '…+03:00', saat dilimsiz (İstanbul) ya da yalnızca gün (o günün sonu sayılır)."""
    s = str(s).strip()
    if len(s) == 10:
        s += "T23:59"
    t = dt.datetime.fromisoformat(s.replace(" ", "T").replace("Z", "+00:00"))
    return t if t.tzinfo else t.replace(tzinfo=TR)


def main(adlar):
    simdi, eski = dt.datetime.now(TR), 0
    for ad in adlar or TABLO:
        dosya, alan, sinir, gorunen = TABLO[ad]
        try:
            with open(dosya, encoding="utf-8") as f:
                t = zaman(json.load(f)[alan])
        except Exception as e:
            print(f"::error::{gorunen}: {dosya} okunamadı ({type(e).__name__})")
            eski += 1
            continue
        saat = max(0, (simdi - t).total_seconds() / 3600)
        son = t.astimezone(TR).strftime("%d.%m.%Y %H.%M")
        if saat > sinir:
            print(f"::error::{gorunen}: {son} tarihinden beri güncellenemiyor (sınır {sinir} saat)")
            eski += 1
        elif adlar:
            print(f"::warning::{gorunen}: bu tur güncellenemedi; eldeki veri {son} tarihli, sonraki turda yeniden denenecek")
        else:
            print(f"{gorunen}: {son}, güncel")
    return 1 if eski else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
