# Feza'nın Keşif Treni (`feza-kesif-treni`) — çalışma notları

`../CLAUDE.md` (bütün Feza oyunlarının kuralları: PWA + internetsiz, dokunmatik, Türkçe kadın anlatıcı `tr-TR-EmelNeural`,
`file://` ile çalışır, test `?sessiz`, GitHub'a yalnız ebeveyn "gönder" deyince) BAĞLAYICIDIR.
Modül sözleşmesi, adlar ve imzalar: **`SPEC.md`** (önce onu oku; adları değiştirme, ekleme serbest).

## Ebeveynin isteği (12 Aralık 2026)
Mucit Feza'yı Feza çok sevdi; ona benzer ama farklı, fizik kuralları öğreten bir akıl oyunu. Uzun, çok bölümlü; hepsi su olmasın.
Fikir: Feza ahşap bir trenin makinisti; 10 ada (Göl: yüzer/batar · Terazi Çarşısı: ağır/hafif, denge · Mıknatıs Madeni · Kaydırak Dağı:
kayganlık/yokuş · Işık Kulesi: ayna/gölge · Rüzgâr Tepesi: hava/rüzgâr · Tekerlek Kasabası: yuvarlak yuvarlanır · Şelale Vadisi: su aşağı akar · Zıpzıp Bahçesi: esneklik/zıplama · Renk Bahçesi: renk karışımı, 50 = büyük final), her adada 5 bölüm = 50 bölüm.
Ada bitince trene vagon eklenir. "Feza'nın çok eğlenmesini istiyoruz; oyunu ve bütün bölümlerini kusursuz hâle getir."

## Oyuncu için kurallar
Yazı yok (başlık ve rakamlar hariç). Kaybetmek/ceza yok; korkutucu şey, böcek, ekran sarsıntısı, vuruşta donma, hızlı yanıp sönme yok.
Dokunma ≥ 70 pt, sürükle-bırak cömert. Yatay öncelikli, dikeyde bozulmasın. Feza yalnız `resim/feza_*.png` (onaylı 3B model resimleri).
Fizikte rastgelelik parça kimliğine bağlanmasın (Mucit Feza dersi). Her bölüm `?oto` ile ilk denemede çözülür, boş denemeyle çözülmez.

## Test
Görünmez tarayıcı + sessiz: `index.html?sessiz&sw0`. Bayraklar: `&atla`, `&bolum=N` (1–100), `&oto`, `&hiz=N`, `&harita`, `&hepsiAcik`.
Durum: `OYUN.bilgi()`; hatalar `MF.hatalar`.

## Yayın
Yalnız ebeveyn "yükle / GitHub'a gönder" deyince: `yayinla.command` (depo `goktugkarpat/feza-kesif-treni`, doğrudan `main`, PR yok).
`sw.js` önbellek adı `feza-kesif-treni-v…`; eski önbellek silerken YALNIZ `feza-kesif-treni-` önekliler.

## Ebeveynin ikinci isteği (12 Aralık 2026): 100 bölüm
"100 bölüm yapabilir miyiz, çeşitli yeni eğlenceli şeyler öğreterek? … tüm 100 bölüm detaylıca kontrol edilir." Oyun **20 ada × 5 = 100 bölüm**, **iki deniz**:
1. deniz (1–50, 10 ada) ve **Gökkuşağı Denizi** (51–100): Müzik Ormanı (ses kalın/ince), Makara Limanı (makara, çarklar), Elek Kumsalı (delik büyüklüğü),
Buz Köyü (soğuk dondurur, sıcak eritir), Tohum Çiftliği (su + güneş), Ampul Kasabası (metal iletir), Karga Pınarı (su seviyesi), Balon Vadisi (sıcak hava yükselir),
Top Pisti (çarpışma), Ay İstasyonu (az yerçekimi; **100 = büyük final**, 20 vagon). 50. bölüm bitince ara kutlama + köprüden ikinci denize geçiş.
Bayrak `bolum=N` artık 1–100. Ayrıntılar: `PLAN100.md` (2. tur sözleşmesi) ve `SPEC.md` EKLER "2. TUR". Anlatıcı kayıtları (444 cümle) `gen_voice.py` içinde kalıcıdır; yeni cümle eklerken yalnız yeni olanlar kaydedilir (`--hepsi` kullanma).
