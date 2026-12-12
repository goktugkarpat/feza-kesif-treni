# Feza'nın Keşif Treni 🚂

5 yaşındaki Feza için yapılmış, iki boyutlu, yazısız bir fizik ve akıl oyunu. Feza küçük ahşap bir trenin makinisti;
tren **10 adayı** dolaşır ve her adada doğanın başka bir kuralı keşfedilir: yüzmek, batmak, ağır ve hafif, mıknatıs, kayganlık, ışık, rüzgâr, yuvarlanmak, akan su, zıplamak, renkler.
Her adada 5 bölüm, toplam **50 bölüm** vardır. Bir ada bitince trene yeni bir vagon eklenir; sonunda tren 10 vagonlu olur.

Kaybetmek ve ceza yoktur: deneme olmazsa anlatıcı "Hoppala!" der, parçalar yerine döner ve Feza yeniden dener.
Düşünce balonları hayvanın ne istediğini resimle gösterir; takılırsa gösteren bir el yardım eder.
Feza okuma bilmediği için her şey resimle ve doğal bir Türkçe kadın sesiyle (Emel) anlatılır. Ekranda başlık ve rakamlar dışında yazı yoktur.
Korkutucu bir şey, sarsıntı ya da hızlı yanıp sönme yoktur.

**Oyna:** https://goktugkarpat.github.io/feza-kesif-treni/

![Başlık ekranı](ekran/baslik.png)

## On ada

| # | Ada | Ne öğretir | Hayvan |
|---|---|---|---|
| 1 | Göl | Yüzer mi, batar mı? | ördek, kaz, kurbağa |
| 2 | Terazi Çarşısı | Ağır ve hafif, denge | fil, tavşan, kedi |
| 3 | Mıknatıs Madeni | Mıknatıs metali çeker; zıt kutuplar birbirini çeker | köstebek |
| 4 | Kaydırak Dağı | Kayganlık ve yokuş | penguen |
| 5 | Işık Kulesi | Ayna ışığı yansıtır, cisim gölge yapar | martı, baykuş |
| 6 | Rüzgâr Tepesi | Hava ve rüzgâr hafif şeyi uçurur | kuzu |
| 7 | Tekerlek Kasabası | Yuvarlak olan yuvarlanır | kaplumbağa |
| 8 | Şelale Vadisi | Su hep aşağı akar | kunduz |
| 9 | Zıpzıp Bahçesi | Esneklik ve zıplama | kanguru |
| 10 | Renk Bahçesi | Renklerin karışımı; 50. bölüm büyük final | papağan |

Bölümler zorlaşmaz, çeşitlenir: her bölümün tek hedefi ve tek yeni kuralı vardır.

## Ekran görüntüleri

| | | |
|---|---|---|
| ![Harita](ekran/harita.png) | ![Göl](ekran/gol.png) | ![Terazi Çarşısı](ekran/terazi.png) |
| ![Mıknatıs Madeni](ekran/miknatis.png) | ![Kaydırak Dağı](ekran/kaydirak.png) | ![Işık Kulesi](ekran/isik.png) |
| ![Rüzgâr Tepesi](ekran/ruzgar.png) | ![Tekerlek Kasabası](ekran/tekerlek.png) | ![Şelale Vadisi](ekran/selale.png) |
| ![Zıpzıp Bahçesi](ekran/zipzip.png) | ![Renk Bahçesi](ekran/renk.png) | ![Büyük final](ekran/final.png) |

## Nasıl açılır

- **İnternette:** https://goktugkarpat.github.io/feza-kesif-treni/
- **iPad'de uygulama gibi (önerilen):**
  1. iPad'de **Safari**'yi aç ve yukarıdaki adrese git.
  2. Üstteki **Paylaş** düğmesine dokun (kutudan çıkan ok).
  3. Listeden **Ana Ekrana Ekle**'yi seç, sonra **Ekle**'ye dokun.
  4. Ana ekrandaki simgeye dokununca oyun tam ekran, uygulama gibi açılır.
  5. İlk açılışta internet gerekir; sonrasında **internetsiz de çalışır**.
- **Bilgisayarda:** klasördeki `index.html` dosyasına çift tıkla. Kurulum gerekmez.
- iPad yatay tutulunca en güzel görünür; dik tutulunca da oynanır.

## Ebeveyn için notlar

- **Ses:** anlatım doğal bir Türkçe kadın sesiyle (Emel) önceden kaydedildi; makine sesleri oyunun içinde üretilir. Övgü ara sıra ve çeşitlidir.
  İlk dokunuştan sonra ses başlar (iPad kuralı). Sessiz denemek için adresin sonuna `?sessiz` ekle.
- **İnternetsiz:** bir kez açıldıktan sonra uçak modunda da çalışır. Güncelleme gelince oyun bir sonraki açılışta kendini yeniler.
- **Kayıt:** biten bölümler ve vagonlar cihazda saklanır; Safari verisi silinirse ilerleme de silinir.
- **Bölümler sırayla açılır;** denemek için `?hepsiAcik` ile hepsi açılır.
- **Alt kenar:** iPad'in ana ekrana kaydırması oyunu arkaya atmasın diye ekranın en altında dokunulacak düğme yoktur.
- **GitHub'a göndermek:** klasördeki `yayinla.command` dosyasına çift tıkla.

## Geliştirici

Matter.js ile fizik, tek dosyalık klasik script'ler (ES module yok); bu yüzden `file://` ile de çalışır.

```
index.html            çatı (script sırası burada)
manifest.webmanifest  iPad'e ekleme bilgisi
sw.js                 internetsiz çalışma (önbellek adı feza-kesif-treni-v…)
src/ortak.js          ortak yardımcılar (MF, OLAY)
src/oyun.js           döngü, kamera, fizik motoru, bölüm akışı, ?oto
src/arayuz.js         tepsi, düğmeler, kazanma bileti
src/tren.js           başlık, harita, vagonlar, ilerleme kaydı
src/esyalar.js        eşya çizimleri ve özellikleri
src/ada_*.js          10 ada (her biri 5 bölüm)
src/efekt.js, ses.js, feza.js   efektler, ses, Feza'nın pozları
sesler/               Emel'in önceden kaydedilmiş mp3'leri (gen_voice.py üretir)
resim/, icons/, lib/  Feza resimleri, simgeler, Matter.js
SPEC.md               modül sözleşmesi (adlar ve imzalar)
yayinla.command       GitHub'a gönderme (çift tıkla)
```

**Test bayrakları** (adresin sonuna; örnek `index.html?sessiz&sw0&atla&bolum=7&oto`):

| Bayrak | Anlamı |
|---|---|
| `?sessiz` | ses yok |
| `&bolum=N` | doğrudan N. bölüm (1–50) |
| `&oto` | oyun bölümü kendi çözer |
| `&harita` | doğrudan haritadan başla |
| `&hepsiAcik` | bütün kilitler açık |
| `&sw0` | service worker kapalı |

Ayrıntı için `SPEC.md` ve `CLAUDE.md`. Dosya eklenince/değişince `sw.js` içindeki dosya listesi ve sürüm adı güncellenmelidir.

## Yapım

Bu oyun, Feza'nın babası **Göktuğ Karpat** (@goktugkarpat) ile yapay zekâ yardımcısı **Claude Code** (Anthropic) birlikte çalışarak yapılmıştır.
Fikir ve kararlar ailenindir. Fizik için [Matter.js](https://brm.io/matter-js/) (MIT lisansı) kullanılır.
Oyun yalnızca Feza için, kâr amacı olmadan yapılmış bir aile projesidir.
