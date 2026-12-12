#!/usr/bin/env python3
"""Keşif Treni – anlatıcı seslerini kaydeder: sesler/<anahtar>.mp3

Gerekenler:  python3 -m pip install edge-tts  (kayıt sırasında internet)  ve ffmpeg
Çalıştır:    python3 gen_voice.py            yalnız yeni/değişen cümleler kaydedilir
             python3 gen_voice.py --liste    yalnız listele (YENİ = henüz kaydedilmemiş); ağ yok
             python3 gen_voice.py --hepsi    hepsini yeniden kaydet

Ses: tr-TR-EmelNeural (doğal Türkçe kadın sesi), baş/son sessizlik ffmpeg ile kırpılır, ses düzeyi eşitlenir.
Cümleler: aşağıdaki GENEL + BOLUM sözlükleri; ayrıca proje dışındaki istekler dosyası varsa oradaki
  `→ ses: b1_giris = "…"` satırları (bolum ajanının yazdıkları) BOLUM'ün üstüne yazar.
Hangi cümlenin kaydedildiği sesler/.metinler.json'da tutulur (metin değişince yeniden kaydedilir).
Kural: "Aa", "Oo" gibi kısaltmaya benzeyen sözcük yok; kısa, sıcak, çocuk diliyle.
"""
import asyncio
import json
import os
import re
import shutil
import subprocess
import sys

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, "sesler")
KAYIT = os.path.join(OUT, ".metinler.json")
VOICE = "tr-TR-EmelNeural"
RATE, PITCH = "-8%", "+2Hz"   # biraz yavaş, sıcak

GENEL = {
    "hosgeldin": "Keşif trenine hoş geldin Feza!",
    "harita": "Hangi adaya gidelim? Birine dokun!",
    "calistir_1": "Haydi bakalım, deneyelim!",
    "calistir_2": "Bak bak, nasıl olacak?",
    "hoppala_1": "Hoppala! Bir daha deneyelim.",
    "hoppala_2": "Hoppala! Olsun, yine deneriz.",
    "hoppala_3": "Hoppala! Biraz değiştirip tekrar deneyelim mi?",
    "ovgu_1": "Aferin Feza!",
    "ovgu_2": "Harika yaptın!",
    "ovgu_3": "Sen çok akıllı bir makinistsin!",
    "ovgu_4": "Vay, ne güzel oldu!",
    "ovgu_5": "Süpersin, küçük makinist!",
    "ovgu_6": "Bravo sana!",
    "ada_gol": "Göl'e geldik!",
    "ada_terazi": "Terazi çarşısına geldik!",
    "ada_miknatis": "Mıknatıs madenine geldik!",
    "ada_kaydirak": "Kaydırak dağına geldik!",
    "ada_isik": "Işık kulesine geldik!",
    "ada_ruzgar": "Rüzgâr tepesine geldik!",
    "ada_tekerlek": "Tekerlek Kasabası'na geldik!",
    "ada_selale": "Şelale Vadisi'ne geldik!",
    "ada_zipzip": "Zıpzıp Bahçesi'ne geldik!",
    "ada_renk": "Renk Bahçesi'ne geldik!",
    "vagon": "Trene yeni bir vagon eklendi! Çuf çuf!",
    "yola_cik": "Çuf çuf! Tren yola çıktı!",
    "ada_bitti": "Bu adayı bitirdin! Şimdi yeni bir adaya gidelim.",
    "final": "Bütün adaları gezdin! Keşif treninin en büyük makinisti sensin Feza!",
    "final_vagon": "Bak, trenin on vagonu oldu!",
    "varis_1": "Geldik! Adaya dokun!",
    "varis_2": "Vardık! Haydi, içeri girelim!",
    "baska_yer": "Başka bir yer deneyelim.",
    "once_koyalim": "Önce bir şey koyalım.",
}

# bölüm cümleleri: gol1_giris, gol1_ogret, gol1_ipucu, gol1_bitis ... (ada ajanlarının istekler dosyasından gelir)
BOLUM = {
}

ISTEKLER = [os.environ.get("MF_ISTEKLER", ""),
            os.path.join(os.environ.get("TEMP", ""), "claude", "bcbb18b75291b379",
                         "c808728c-8171-4e41-a6a7-e871c3d240e2", "scratchpad", "kt", "istekler.md")]

# İstekler dosyasının da üstüne yazılanlar (ör. final cümlesiyle üst üste tekrar olmasın)
# (10. bölüm artık final değil; 'final' cümlesi son bölümden — 20. — sonra söylenir)
SON_SOZ = {
}

# Söyleniş düzeltmeleri (yazım aynı kalır)
PRONOUNCE = [
    (r"\.\.\.", "."),
]


def istekleri_oku():
    for yol in ISTEKLER:
        if yol and os.path.exists(yol):
            with open(yol, encoding="utf-8") as f:
                for satir in f:
                    # aynı anahtar birden çok kez yazılırsa SON satır geçerli; "→ ses: (not) b5_x = …" biçimi de olur
                    m = re.match(r'\s*[-*]?\s*→\s*ses:\s*(?:\([^)]*\)\s*)?([a-z0-9_]+)\s*=\s*["“](.+)["”]\s*\.?\s*$', satir)
                    if m:
                        BOLUM[m.group(1)] = m.group(2)
                        continue
                    # yeni adalar: "- tekerlek1_giris = "…"" ya da "tekerlek1_giris: "…"" (ses başlığı altında, ya da her yerde)
                    m = re.match(r'\s*(?:→\s*ses:\s*)?[-*]?\s*`?((?:tekerlek|selale|zipzip|renk)[1-5]_(?:giris|ogret|ipucu|bitis))`?\s*[=:]\s*["“]?(.+?)["”]?\s*$', satir)
                    if m:
                        BOLUM[m.group(1)] = m.group(2).strip()
            break
    BOLUM.update(SON_SOZ)


def spoken(text):
    for pat, rep in PRONOUNCE:
        text = re.sub(pat, rep, text)
    return text


FFMPEG = shutil.which("ffmpeg") or ("/opt/homebrew/bin/ffmpeg" if os.path.exists("/opt/homebrew/bin/ffmpeg") else None)
# baş ~40 ms, son ~120 ms sessizlik bırak; uzun iç duraklamaları kısalt; çıtırtıya karşı yumuşak giriş; düzey eşitle
TRIM = ("silenceremove=stop_periods=-1:stop_threshold=-40dB:stop_duration=0.1:stop_silence=0.38,"
        "silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.04:detection=peak,"
        "areverse,silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.12:detection=peak,"
        "afade=t=in:d=0.03,areverse,afade=t=in:d=0.006,"
        "loudnorm=I=-17:TP=-2:LRA=11")

try:
    import edge_tts
    import edge_tts.communicate as _etc
    # Eski sunucu bazı bölgelerde 403 veriyor; Edge'in yeni sunucusu aynı anahtarla çalışıyor.
    _KEY = "6A5AA1D4EAFF4E9FB37E23D68491D6F4"
    _HOSTS = [_etc.WSS_URL, f"wss://api.msedgeservices.com/tts/cognitiveservices/websocket/v1?Ocp-Apim-Subscription-Key={_KEY}"]
    _host = {"i": 0}

    def _use_host(i):
        _host["i"] = i % len(_HOSTS)
        _etc.WSS_URL = _HOSTS[_host["i"]]
        if _host["i"] == 1:
            _etc.WSS_HEADERS["Ocp-Apim-Subscription-Key"] = _KEY
        else:
            _etc.WSS_HEADERS.pop("Ocp-Apim-Subscription-Key", None)
    _use_host(1)
except ImportError:
    edge_tts = None


async def kaydet(metin, ham):
    son = None
    for deneme in range(4):
        try:
            await edge_tts.Communicate(spoken(metin), VOICE, rate=RATE, pitch=PITCH).save(ham)
            if os.path.getsize(ham) > 1000:
                return
        except Exception as e:  # sunucu değiştir, tekrar dene
            son = e
            _use_host(_host["i"] + 1)
            await asyncio.sleep(1 + deneme)
    raise RuntimeError(f"kayıt olmadı: {son}")


def kirp(ham, hedef):
    subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-i", ham, "-af", TRIM,
                    "-ar", "24000", "-ac", "1", "-b:a", "48k", hedef], check=True)


async def main():
    istekleri_oku()
    hepsi = dict(GENEL)
    hepsi.update({k: v for k, v in BOLUM.items() if k not in GENEL})
    os.makedirs(OUT, exist_ok=True)
    try:
        with open(KAYIT, encoding="utf-8") as f:
            eski = json.load(f)
    except Exception:
        eski = {}
    yeniden = "--hepsi" in sys.argv
    yapilacak = [k for k, v in hepsi.items()
                 if yeniden or eski.get(k) != v or not os.path.exists(os.path.join(OUT, k + ".mp3"))]
    if "--liste" in sys.argv:
        for k, v in hepsi.items():
            print(("YENİ " if k in yapilacak else "     ") + f"{k:14} {v}")
        return
    if yapilacak and (edge_tts is None or not FFMPEG):
        sys.exit("edge-tts ya da ffmpeg yok: python3 -m pip install edge-tts ; ffmpeg kurun")
    for k in yapilacak:
        ham = os.path.join(OUT, f".{k}.ham.mp3")
        await kaydet(hepsi[k], ham)
        kirp(ham, os.path.join(OUT, k + ".mp3"))
        try:
            os.remove(ham)
        except OSError:
            pass
        eski[k] = hepsi[k]
        with open(KAYIT, "w", encoding="utf-8") as f:
            json.dump(eski, f, ensure_ascii=False, indent=1)
        print(f"kaydedildi  {k:14} {hepsi[k]}")
    print(f"tamam: {len(hepsi)} cümle, {len(yapilacak)} yeni kayıt")


if __name__ == "__main__":
    asyncio.run(main())
