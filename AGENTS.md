# Feza'nın Keşif Treni (`feza-kesif-treni`) — yapay zekâ ajanları için notlar (CLAUDE.md ile aynı özet)

`../CLAUDE.md` (bütün Feza oyunlarının kuralları: PWA + internetsiz, dokunmatik, Türkçe kadın anlatıcı `tr-TR-EmelNeural`,
`file://` ile çalışır, test `?sessiz`, GitHub'a yalnız ebeveyn "gönder" deyince) BAĞLAYICIDIR.
Önce **`SPEC.md`**'yi oku: modül sözleşmesi, adlar ve imzalar orada; adları değiştirme, ekleme serbest (dosyanın sonundaki "EKLER" bölümüne yaz).
Ayrıca bu klasördeki `CLAUDE.md` oyuna özel kuralları içerir.

## Oyun
Feza ahşap bir oyuncak trenin makinisti; 20 ada × 5 bölüm = 100 bölüm (iki deniz; 1. deniz 1–50, Gökkuşağı Denizi 51–100): Göl, Terazi Çarşısı, Mıknatıs Madeni, Kaydırak Dağı, Işık Kulesi,
Rüzgâr Tepesi, Tekerlek Kasabası, Şelale Vadisi, Zıpzıp Bahçesi, Renk Bahçesi; ikinci deniz: Müzik Ormanı, Makara Limanı, Elek Kumsalı, Buz Köyü, Tohum Çiftliği, Ampul Kasabası, Karga Pınarı, Balon Vadisi, Top Pisti, Ay İstasyonu (100. bölüm büyük final). Ayrıntı: PLAN100.md. Ada bitince trene vagon eklenir.
Matter.js ile 2B fizik, tek dosyalık klasik script'ler (ES module yok).

## Oyuncu için kurallar
Yazı yok (başlık ve rakamlar hariç). Kaybetmek/ceza yok; korkutucu şey, böcek, ekran sarsıntısı, vuruşta donma, hızlı yanıp sönme yok.
Dokunma alanları ≥ 70 pt, sürükle-bırak cömert. Yatay öncelikli, dikeyde bozulmasın. Her bölümde TEK hedef, TEK yeni kural; çok zor ya da karışık olmasın.
Feza yalnız `resim/feza_*.png` ile görünür. Alt kenarda dokunulacak düğme olmasın.
Fizikte rastgelelik gövde kimliğine/sayaca bağlanmasın (tohum: bölüm no + yer).
Her bölüm `?oto` ile ilk denemede çözülür; hiçbir şey yapmadan çözülmez.

## Test
Görünmez tarayıcı + sessiz: `index.html?sessiz&sw0`. Bayraklar: `&atla` (başlığı atla), `&bolum=N` (1–100), `&oto`, `&hiz=N`, `&harita`, `&hepsiAcik`.
Durum: `OYUN.bilgi()` → `{durum, no, ada, adaNo, deneme, kazanilan, hatalar, kareMs}`; hatalar `MF.hatalar` içinde ve boş kalmalı.
Değişiklikten sonra bölümü hem tek başına hem 1→100 zincirle dene; resimlere kendi gözünle bak.
Ses/ffmpeg: yeni cümle için `gen_voice.py` (`pip install -U edge-tts`, ffmpeg PATH'te). "Aa", "Oo" gibi ünlem ya da kısaltmaya benzeyen sözcük kullanma.

## sw.js (internetsiz çalışma)
- Önbellek adı `feza-kesif-treni-v…`; eski önbellekleri silerken YALNIZ `k.startsWith('feza-kesif-treni-') && k !== CACHE`.
- `index.html` önce ağ, diğer her şey önce önbellek.
- **Dosya eklenince/silinince/değişince** (yeni `src/*.js`, `sesler/*.mp3`, `resim/*`, simge) `sw.js` dosya listesini ve sürüm adını GÜNCELLE; son adım budur.

## Yayın
Yalnız ebeveyn "yükle / GitHub'a gönder" deyince: `yayinla.command` (depo `goktugkarpat/feza-kesif-treni`, doğrudan `main`, PR yok;
commit e-postası `goktugkarpat@users.noreply.github.com`). GitHub Pages: https://goktugkarpat.github.io/feza-kesif-treni/
