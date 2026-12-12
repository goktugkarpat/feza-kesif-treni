# Feza'nın Keşif Treni — SÖZLEŞME (SPEC)

5 yaşındaki, okuma bilmeyen Feza için iPad'de oynanan 2B fizik/akıl oyunu. Feza küçük ahşap bir trenin makinisti;
tren 6 adayı dolaşır, her adada BAŞKA bir doğa kuralı öğrenilir (5 bölüm × 6 ada = 30 bölüm). Ada bitince trene vagon eklenir.
Önceki oyun **Mucit Feza** (`../feza-mucit`) çok sevildi: aynı kalite çıtası, aynı "kur → dene → gör" keyfi, kaybetmek yok.

Adlar/imzalar bu dosyada TANIMLIDIR: değiştirme; ekleme serbest (eklediğini dosyanın sonundaki "EKLER" bölümüne yaz).

## 0. GÖRSEL KİMLİK — MUCİT FEZA'DAN MUTLAKA AYRI (ebeveyn şartı, 01:37)
"Bu oyun menü ve grafik tarzı olarak Mucit Feza'dan mutlaka ayrılmalı; farklı bir oyun hissi vermeli."
Mucit Feza = kapalı, sıcak ahşap atölye, pirinç dişliler, koyu kahve kontur. Keşif Treni bunların HİÇBİRİNİ kullanmaz:
- **YASAK:** ahşap tahta düğmeler/tepsi, pirinç/altın dişli çerçeveler, perçin, koyu kahve (#3b2312) kontur, atölye dekoru, madalya.
- **Hava:** AÇIK HAVA, ferah, aydınlık, oyuncak-gibi. Bol gök, güneş, bulut, deniz; yumuşak pastel ama canlı.
- **Palet:** gök #8fd3f4→#e8f7ff, nane #7fd8b4, mercan #ff8a7a, güneş sarısı #ffd45c, lavanta #b9a6ff, krem #fff7e6. Her adanın kendi ana rengi (ada.renk).
- **Çizim dili:** yumuşak LACİVERT kontur (#2b4a6b, 3–4 px, yuvarlak uçlar), düz canlı dolgu + tek yumuşak iç gölge + büyük beyaz parlama lekesi
  (plastik oyuncak / çizgi kitap hissi). Köşeler bol yuvarlak, şekiller tombul.
- **Arayüz:** yuvarlak, şişkin "oyuncak plastik" düğmeler: renkli dolgu, kalın BEYAZ kenar, altta yumuşak gölge, basınca ezilip zıplar.
  Ev = mavi yuvarlak + beyaz ev simgesi. Çalıştır = büyük yeşil yuvarlak + beyaz tren/ok simgesi. Tepsi = alt kenarda yarı saydam beyaz,
  yuvarlak köşeli bulut-kapsül şerit (ahşap DEĞİL), yuvalar beyaz daire. Kazanınca madalya yerine **delikli tren bileti + yıldız** (zıplayarak gelir).
- **Başlık/menü:** gökte süzülen renkli harfler (beyaz dolgu değil: her harf ayrı pastel renk, lacivert kontur), oyuncak tren tepede yol alır.
  Harita: yukarıdan bakış, pastel deniz, 6 tombul ada, aralarında köprülü ray; bulut gölgeleri yavaş kayar.

## 0b. ZORLUK SINIRI (ebeveyn şartı, 01:50)
"Çok zor olmasın, karışık da olmasın. Feza Mucit Feza'yı iyi anladı; EN FAZLA o kadar karışık olsun."
- Her bölümde TEK hedef (tek hayvan/tek amaç), TEK yeni kural. Ekranda en fazla ~6 etkileşimli nesne.
- Tepside en fazla 3 çeşit eşya (toplam en fazla 6 adet); 1. ve 2. bölümler 1–2 çeşit.
- Doğru çözüm 1–3 hamle. Ince ayar (milimetrik yer, açı) GEREKMESİN: cömert yapışma/tolerans.
- Hedef ve sonuç resimle hemen belli (sevinen hayvan, parlayan hedef). Yanlışta yumuşak Hoppala + 1–2 denemeden sonra ipucu.
- Sayı gerekiyorsa en fazla 10'a kadar ve resimle (nokta/eşya) desteklenmiş.

## 1. Genel kurallar (hepsi bağlayıcı)
- Klasik `<script>` (ES module YOK), `file://` ile çalışır. Dış bağlantı yok. Matter.js 0.20 → global `Matter` (`lib/matter.min.js`).
- Sahne birimi: 1600 × 1000 (`MF.W0`, `MF.H0`). Motor kamerayla ekrana sığdırır (yatayda sahne ekran genişliğinin ~%76'sı, kenar şeritlere ada dekoru).
- Yazı YOK (başlık "FEZA'NIN KEŞİF TRENİ" ve rakamlar hariç). Her şey resim + Türkçe kadın anlatıcı. Kaybetmek/ceza yok. Korkutucu şey,
  böcek, ekran sarsıntısı, vuruşta donma, hızlı yanıp sönme yok. Dokunma alanları ≥ 70 pt. Sürükle-bırak cömert.
- Feza yalnız `resim/feza_{bekle,dusun,goster,sevin,sasir}.png` (onaylı 3B model resimleri) ile görünür; ELLE FEZA ÇİZME.
- Titreme yok: her karede rastgele sayı yok → `MF.rnd(tohum)`; ağır çizimleri önbellek tuvaline çiz. Hedef iPad 60 fps, `OYUN.bilgi().kareMs` < 4.
- FİZİKTE RASTGELELİK Matter gövde kimliğine / oyunun artan sayaçlarına BAĞLANMASIN (aynı bölüm tek başına çözülüp önceki bölümden gelince
  çözülmeyebiliyor — Mucit Feza'da oldu). Tohumu bölüm no + nesnenin sahnedeki yerinden üret.
- Hatalar: `try/catch` → `MF.hata('kaynak', e)`. Başka modül yarım olabilir: savunmalı çağır (`window.X && X.f && X.f()`).
- Kayıt: `MF.oku(ad, v)` / `MF.yaz(ad, v)` (önek `kesifTreni`). `localStorage.clear()` YASAK.

## 2. Modüller ve sahipler (herkes YALNIZ kendi dosyasına yazar)
| Dosya | Sahip | Global | İçerik |
|---|---|---|---|
| `index.html`, `src/ortak.js`, `SPEC.md`, `CLAUDE.md` | yönetici | `MF`, `OLAY`, `ADALAR` | çatı |
| `src/oyun.js` | motor | `OYUN` | döngü, kamera, giriş (dokunma), Matter motoru, ortam `O` (§4), su/rüzgâr kuvvetleri, sürükleme yardımcısı, bölüm akışı, `?oto` |
| `src/arayuz.js` | arayuz | `ARAYUZ` | bölüm içi düğmeler: tepsi, Çalıştır, ev, kazanma madalyası/sonraki/tekrar, ipucu ışığı, gösteren el |
| `src/tren.js` | tren | `TREN` | başlık ekranı, tren haritası (6 ada), ada içi 5 bölüm seçimi, vagonlar, ilerleme kaydı, büyük final |
| `src/esyalar.js` | esya | `ESYA` | ortak eşya kataloğu (§5): fizik özellikleri + çizim + tepsi ikonu |
| `src/ada_gol.js` … `ada_ruzgar.js` | ada ajanları | `ADALAR.push` | her ada: arka plan + 5 bölümün oyunu (§3) |
| `src/efekt.js` | efekt | `EFEKT` | parçacıklar (su sıçrama, toz, pırıltı, konfeti, ışık…) — Mucit Feza'dan uyarlanır |
| `src/ses.js`, `gen_voice.py`, `sesler/` | ses | `SES` | efekt sentezi + anlatıcı (edge-tts `tr-TR-EmelNeural`) — Mucit Feza'dan uyarlanır |
| `src/feza.js` | efekt | `FEZA` | Feza resmi, pozlar, yumuşak geçiş — Mucit Feza'dan uyarlanır |
| `manifest.webmanifest`, `sw.js`, `icons/`, `README.md`, `yayinla.command` | paket | — | internetsiz çalışma, simge, tanıtım |

Script sırası `index.html`'de: matter, ortak, esyalar, ada_gol, ada_terazi, ada_miknatis, ada_kaydirak, ada_isik, ada_ruzgar, efekt, ses, feza, arayuz, tren, oyun.

## 3. Ada sözleşmesi
Her ada dosyası bir kez çağırır:
```js
ADALAR.push({
  id: 'gol', sira: 1, ad: 'Göl', renk: '#4aa3c7',        // sira 1..6 → bölüm no = (sira-1)*5 + adaNo
  ikon: function (ctx, r) {},                             // harita/kartlar için ada simgesi (yarıçap r, merkez 0,0)
  arkaPlan: function (ctx, ekranW, ekranH, K, t) {},      // TÜM ekranı boyar (kenar şeritler dahil); K = kamera {s, ox, oy}; önbellek kullan
  bolumler: [                                             // tam 5 tane
    { adNo: 1, ad: 'Yüzer mi?', sesler: { giris: 'gol1_giris', ogret: 'gol1_ogret', ipucu: 'gol1_ipucu', bitis: 'gol1_bitis' },
      yerGoster: true,  ipucuSonra: 1 }                   // ilk 2 bölümde yer gösterilebilir; 3–5'te gösterme (ipucu 1–2 denemeden sonra)
  ],
  baslat: function (adaNo, O) { return durum; },          // bölümü kurar (gövdeler O.dunya'ya), tepsiyi O.tepsi ile ayarlar
  guncelle: function (durum, dt, O) {},                   // her fizik adımında (dt saniye, sabit 1/120)
  ciz: function (durum, ctx, O) {},                       // sahne koordinatında (kamera uygulanmış), arka plandan sonra
  dokun: function (durum, tur, x, y, O) {},               // tur: 'bas' | 'surukle' | 'birak' | 'tik'  (sahne koordinatı) — tepsi/düğme dışındaki dokunuşlar
  tepsidenAl: function (durum, tip, x, y, O) {},          // çocuk tepsiden bir eşya çekti (parmak x,y'de; sonrası 'surukle'/'birak' ile gelir)
  calistir: function (durum, O) {},                       // Çalıştır'a basıldı (O.calistirVar(true) ise)
  sifirla: function (durum, O) {},                        // Hoppala sonrası kuruluma dönüş: çocuğun koyduklarını KORU
  oto: function (durum, O) {},                            // TEST: doğru çözümü kendisi yapar (gerekirse sonra O.calistirBas())
  temizle: function (durum, O) {}                         // bölümden çıkış
});
```
**Kazanma/kaybetme:** ada `O.kazandi()` çağırır (bölüm hedefi gerçekleşti). Deneme boşa çıkınca `O.hoppala()` (motor Hoppala der,
1,2 sn sonra `sifirla`'yı çağırır, deneme sayacını artırır, `ipucuSonra` dolunca ipucunu açar). Çalıştır kullanmayan bölümler
(ör. eşyayı suya bırakınca hemen sonuç) de aynı kuralla `kazandi/hoppala` çağırır.
**Her bölüm:** `?oto` ile ilk denemede çözülür; hiçbir şey yapmadan (Çalıştır'a basmak dahil) ÇÖZÜLMEZ; 5 yaşına ÇOK ZOR değil;
bölümler zorlaşmaz, ÇEŞİTLENİR. Bir bölüm 2–5 dakika. Sahne ferah; Feza'nın durduğu sol alt köşe (x<330, y>620) boş.

## 4. Ortam `O` (motor sağlar; adalar yalnız bunu kullanır)
```
O.M, O.motor, O.dunya, O.W, O.H, O.zaman()                // Matter kısayolu, motor, dünya, 1600, 1000, bölüm saati (sn, fizik saati)
O.no, O.adaNo, O.ada, O.bolum, O.deneme                   // genel no (1..30), ada içi no, ada tanımı, bölüm tanımı, deneme sayısı
O.ekle(govde | [govdeler]), O.cikar(govde)                // Matter dünyasına ekle/çıkar
O.tut(govde, x, y), O.tasi(x, y), O.birak()               // dinamik gövdeyi parmakla sürükleme (yay kısıtlı, yumuşak); tutulan gövde O.tutulan
O.suAlani({x, y, w, h, yogunluk: 1, direnc: 0.04})       // dikdörtgen su: içindeki gövdelere kaldırma kuvveti (gövde.yogunluk < su → yüzer) + sürtünme; döner: alan
O.ruzgarAlani({x, y, w, h, fx, fy})                       // içindeki gövdelere sabit itme (pervane/yelken için); döner: alan (alan.acik = true/false)
O.tepsi([{ tip, adet, ikon: function (ctx, r) {} }])      // alttaki tepsiyi kur (ikon yoksa ESYA ikonu); O.tepsiAzalt(tip), O.tepsiArtir(tip), O.tepsiSayi(tip)
O.calistirVar(bool), O.calistirHazir(bool), O.calistirBas()   // Çalıştır düğmesi görünsün mü / "nefes alsın" mı / (oto için) bas
O.kazandi(), O.hoppala()
O.ipucu(x, y, r), O.gosterEl(x0, y0, x1, y1)              // parlayan yer, sürüklemeyi gösteren el (sahne koordinatı)
O.soyle(anahtar), O.ses(ad, guc), O.efekt(tur, x, y, opt), O.feza(poz)   // anlatıcı / efekt sesi / parçacık / Feza pozu
O.rnd(tohum)                                              // = MF.rnd
```
Motor ayrıca: `OYUN.bilgi()` → `{durum, ekran, no, ada, adaNo, deneme, kazanilan:[no…], otoAtlanan:[], hatalar, kareMs}`;
`OYUN.kamera()` → `{s, ox, oy}`; `OYUN.basla(no)`; `OYUN.simZaman()`.
`durum`: 'baslik' | 'harita' | 'kur' | 'calis' | 'hoppala' | 'kazandi' | 'bitti'.
Bayraklar: `?sessiz` (ses yok), `&atla` (başlığı atla), `&bolum=N` (N=1..30 doğrudan bölüm), `&oto` (her bölümü ada.oto ile çözer,
kazanınca sonrakine geçer; 4 denemede çözülmezse `otoAtlanan`'a ekler ve geçer), `&hiz=N`, `&sw0`, `&hepsiAcik`, `&harita` (doğrudan harita).

## 5. Eşya kataloğu `ESYA` (esyalar.js)
```
ESYA.TIPLER[tip] = { ad, yogunluk,   // suya göre (1 = su); < 1 yüzer, > 1 batar
                     metal: bool, agirlik: 1..10 (terazi için sayı gibi), kaygan: 0..1, hafif: bool (rüzgâr uçurur mu),
                     sekil: 'daire'|'kutu'|'cokgen', boy: {r} | {w, h}, ciz: function (ctx, s, t) {}, ikon: function (ctx, r) {} }
ESYA.yap(O, tip, x, y, opt) → Matter gövdesi (gövde.esya = tip, gövde.yogunluk = ...); O.ekle ile dünyaya koyar
ESYA.ciz(ctx, govde)        → gövdeyi kendi yerinde/açısında çizer
ESYA.ikon(ctx, tip, r)
```
En az şu tipler: taş, mantar, elma, anahtar, tahta_kaşık, top (lastik), tüy, demir_bilye, kâğıt_kayık, şişe (boş), çivi, düğme, yaprak,
kaşık (metal), oyuncak_ördek, küp (ahşap), sandık, ağırlık_1/2/5 (terazi), balon, kızak, kutu (karton), mıknatıs (çizim), ayna (çizim).
Çizimler sıcak, yuvarlak hatlı, çizgi film; koyu kahve kontur (#3b2312), yumuşak gölge, parlak vurgu. Mucit Feza'nın `src/parcalar.js` çizim dilini örnek al.

## 6. Adalar ve bölüm fikirleri (ada ajanı tasarlar; hepsi YAZISIZ, hedef resimle belli)
1. **Göl** (sira 1, mavi-yeşil): yüzer mi batar mı. Eşyayı suya bırak → yüzer/batar; yüzenleri kayığa topla; kayığı batırmadan hayvanı taşı; batanı mantar/balonla kurtar; sal yap.
2. **Terazi Çarşısı** (sira 2, sıcak turuncu pazar): ağır-hafif, denge. Terazide iki kefeyi eşitle; filin karşısına kaç tavşan; kule dizme (geniş taban); tahterevalliyle ağırı kaldır.
3. **Mıknatıs Madeni** (sira 3, mor-altın, ışıklı kristaller — karanlık/korkutucu DEĞİL): mıknatıs metali çeker, tahtayı çekmez. Vinçle metalleri topla; mıknatısla kayan arabayı çek; iki mıknatıs iter/çeker.
4. **Kaydırak Dağı** (sira 4, karlı-çimenli): kayganlık, yokuş. Buz kaygan, kum durdurur; yokuşun dikliği hızı değiştirir; doğru zemini seçip kızağı hedefe ulaştır.
5. **Işık Kulesi** (sira 5, gün batımı, deniz feneri): ışık düz gider, ayna yansıtır, cisim gölge yapar. Aynaları çevirip ışığı fenere ulaştır; gölgeyle şekil.
6. **Rüzgâr Tepesi** (sira 6, açık mavi gök, uçurtmalar): hafif şeyi rüzgâr uçurur, ağırı uçuramaz; yelken büyükse çok iter; paraşüt yavaş iner. **5. bölümü (30) BÜYÜK FİNAL**: önceki adaların kurallarından birkaçını birlikte kullanır.

## 7. Test
Görünmez Chrome + sessiz: `python "S\dene.py" <etiket> "&atla&bolum=N&oto" 2 6 12` (S = çalışma klasörü). `DIKEY` dikey, `GIRIS` başlık.
Her bölüm için: oto ilk denemede (`kazanilan` içinde N, `deneme` 0), boş deneme çözülmez, `MF.hatalar` boş, resimlere KENDİ GÖZÜNLE bak.

## EKLER (ajanlar buraya ekleme yapar; tarih-saat ve adınla)

### [ses ajanı] SES imzaları (src/ses.js)
- `SES.ac()` ilk dokunuşta; `SES.efekt(ad, guc)` (= `SES.cal`), guc 0..1. Tek atım: `duduk` (tren düdüğü), `puf`, `plop`, `sicrama`, `terazi`, `denge`,
  `miknatis` (çıt), `buz`, `isik` (tıng), `can` (kazanma çanı), `vagon`, `zil`, `tik`, `tok`, `carp`, `al`, `birak`, `yapis`, `su`, `yay`, `kazandi`, `hoppala`, `calistir`.
  Döngü (her karede çağır; ~0,4 sn çağrılmazsa söner; guc 0 → hemen sus): `tekerlek` (guc = hız), `ruzgar` (guc = şiddet), `yuvarlan`, `pervane`, `bant`.
- `SES.soyle(anahtar, bitince)` (= `SES.konus`): `sesler/<anahtar>.mp3`; `hoppala`, `calistir`, `ovgu` rastgele varyasyon. `SES.ovgu()` ara sıra söyler.
  `SES.durdur()` döngüleri susturur; `SES.sus()` anlatıcıyı keser; `SES.konusuyor()`.
- Genel anahtarlar (kayıtlı): `hosgeldin`, `harita`, `ada_gol|terazi|miknatis|kaydirak|isik|ruzgar` (haritada adaya girince), `vagon`, `yola_cik`, `ada_bitti`, `final`.
  Bölüm cümleleri: `<adaid><adNo>_<giris|ogret|ipucu|bitis>`; `S\istekler.md` içindeki `→ ses: anahtar = "…"` satırlarından kaydedilir.
- OLAY dinler: `hoppala` (ses+cümle), `kazandi` (çan + ara sıra övgü; no ≥ 30 ise `final`), `calisti`, `bolumBasladi {no}`, `bitti`. Motor ayrıca `O.ses/O.soyle` çağırsa da yığılma engellenir.
  Anlatıcı sırası: `_giris`, `ada_*`, `harita`, `vagon`, `final`, `hosgeldin` keser; ogret/ipucu/bitis sıraya girer; hoppala/calistir/ovgu önemli cümleyi kesmez.

### [esya] ESYA tip listesi (kimlik = ASCII; Türkçe yazılış da kabul: 'taş','şişe','ağırlık_5' → normalize edilir)
yogunluk: suya göre (<1 yüzer). Gövdenin fizik yoğunluğu = yogunluk×0.001 (ağırlık_N hariç: kütle ∝ N). boy = tasarım boyu (olcek ile çarpılır).
```
tip            yogunluk metal agirlik boy(px)      kaygan hafif  not
tas            2.6      -     5       {r:34}       .10    -      çokgen(7)
mantar         0.24     -     1       40x58        .30    -      şarap mantarı
elma           0.85     -     2       {r:30}       .30    -      yüzer ama dibe yakın
anahtar        7.8      evet  1       80x34        .40    -
tahta_kasik    0.6      -     1       96x26        .30    -
top            0.3      -     1       {r:30}       .30    -      lastik, çok seker
tuy            0.05     -     1       76x18        .20    evet
demir_bilye    7.8      evet  2       {r:16}       .40    -
kagit_kayik    0.35     -     1       84x44        .30    evet
sise           0.4      -     2       36x84        .60    -      boş, kapalı
civi           7.8      evet  1       22x56        .40    -
dugme          1.4      -     1       {r:20}       .30    -      batar
yaprak         0.3      -     1       76x34        .20    evet
kasik          7.8      evet  2       96x26        .50    -      metal kaşık
oyuncak_ordek  0.3      -     2       84x72        .50    -      suda hep dik kalır (dönmez)
kup            0.6      -     3       64x64        .30    -      ahşap
sandik         1.2      -     6       92x72        .30    -      batar
agirlik_1/2/5  7.8      evet  1/2/5   56x56/64x64/80x80 .30 -   kütle tam 1:2:5; üstünde 1,2,5 rakamı
balon          0.01     -     1       {r:34}       .30    evet   ipi aşağı sarkar (gövdeden ~70 aşağı çizilir)
kizak          0.5      -     3       130x30       .60    -
kutu           0.25     -     2       72x62        .30    -      karton
miknatis       5.0      -     4       80x62        .30    -      miknatisli:true (metal değil)
ayna           2.5      -     3       104x18       .50    -
buz_kup        0.92     -     4       64x64        1.0    -      (ekstra)
kum_torbasi    1.6      -     6       84x66        0.0    -      (ekstra) kaymaz
kalas          0.6      -     4       180x20       .30    -      (ekstra) sal/köprü
```
API: `ESYA.yap(O, tip, x, y, {aci, olcek, statik, yogunluk, kaygan, vx, vy, ekle:false})` → gövde (gövde.esya, .yogunluk, .agirlik, .metal, .hafif, .olcek, .kaygan);
`ESYA.ciz(ctx, govde)`, `ESYA.cizTip(ctx, tip, x, y, aci, olcek)` (gövdesiz çizim), `ESYA.ikon(ctx, tip, r)`, `ESYA.liste()` (tip adları), `ESYA.TIPLER[tip].ikon(ctx,r)`.

### efekt (EFEKT / FEZA)
- `EFEKT.yap(tur, x, y, opt)` — sahne koordinatı (x,y). `tur`: `plop` (=`su`: sıçrama + halkalar + kabarcık; opt.boyut, opt.adet, opt.az), `kabarcik` (opt.adet, opt.yay),
  `toz` (opt.renk, opt.adet), `kar`, `pirilti` (=`yildiz`/`kivilcim`; opt.adet, opt.yay, opt.renk), `isik` (yumuşak ışık parıltısı; opt.r, opt.renk, opt.omur),
  `yaprak` / `tuy` (uçuşan; opt.adet, opt.yon = 1|-1 rüzgâr yönü, opt.yay), `hoppala` (pastel yumuşak puf), `konfeti` (opt.adet, opt.hiz, opt.yay),
  `kazan` (ışınlar + pırıltı + konfeti; opt.r), `havai` (tek havai fişek; opt.renk, opt.olcek), `final` (BÜYÜK havai fişek; x,y yok sayılır, EKRAN uzayında, ~5 sn'de söner).
  `opt.ekran = true` verilirse x,y EKRAN pikselidir (ekran uzayı listesine gider).
- `EFEKT.guncelle(dt)` (dt saniye; ya her fizik adımında ya karede; çağrılmazsa `ciz` saatten kendi ilerler) · `EFEKT.ciz(ctx)` SAHNE uzayında (kamera uygulanmışken) ·
  `EFEKT.cizEkran(ctx, ew, eh)` EKRAN uzayında (final ve opt.ekran efektleri; kameradan SONRA, arayüz altında/üstünde) · `EFEKT.sifirla()` · `EFEKT.sayi()` · `EFEKT.kutla(x,y)` (= kazan).
  Sınır: sahne ≤ 200, ekran ≤ 150 parçacık. Titremesiz, tohumlu.
- `FEZA.ciz(ctx, W, H, K)` — EKRAN uzayında (kamera YOK; K = OYUN.kamera()): Feza sahne (170, 975) civarına, boyu ≈ 330 sahne birimi; dikeyde/dar ekranda ekrana sığacak biçimde kayar-küçülür.
  `FEZA.poz(ad, sure)` — ad: bekle|dusun|goster|sevin|sasir; sure (sn) verilirse o kadar sonra kendiliğinden `bekle`'ye döner, verilmezse kalıcı. Geçiş yumuşak (0,22 sn).
  `FEZA.simdiPoz()`, `FEZA.cizAt(ctx, x, y, boy, poz, zaman, ayna)` (ayak ortası ekran pikseli; eski Mucit imzası; FEZA.ciz 5+ argümanla da buna yönlenir).

### EKLER — arayuz (ARAYUZ, src/arayuz.js) motor ↔ arayüz imzaları
Tüm koordinatlar ARAYUZ'de **ekran pikseli** (tuval pikseli); yalnız `d.ipucu` / `d.el` **sahne** koordinatıdır (K ile çevrilir).
- `ARAYUZ.sahneAlani(ew, eh)` → `{x,y,w,h}`: motor sahneyi (1600×1000) BU dikdörtgene sığdırıp ortalar (kamera K'yı buradan kur). Yatayda solda/sağda ~%11.5'lik şerit (ev + Çalıştır/madalya buraya), altta tepsi bandı; dikeyde üstte ev + madalya payı, altta tepsi. Düzen eşya sayısından bağımsızdır (kamera zıplamaz). Ekran boyutu değişince yeniden çağır.
- `ARAYUZ.ciz(ctx, ew, eh, d)` — her karede, sahneden SONRA, kamera uygulanmamış ekran uzayında. `d = { durum, no, tepsi:[{tip, kalan, adet, ikon?}], calistirVar, calistirHazir, ipucu:{x,y,r}|null, el:{x0,y0,x1,y1}|null, K:{s,ox,oy}, sonBolum? }`
  (`durum`: 'kur'|'calis'|'hoppala'|'kazandi'|'bitti'; 'baslik'/'harita'te hiçbir şey çizmez. `d` eksikse `OYUN.bilgi()`/`OYUN.kamera()`'den tamamlanır; `sonBolum` yoksa no≥30.)
  `tepsi[i].kalan` = şu an tepside kalan adet, `adet` = başlangıç adedi (kalan<adet ise "emek var" → ev düğmesi basılı tutma ister). `ikon(ctx, r)` yoksa `ESYA.ikon(ctx, tip, r)` (merkez 0,0) kullanılır.
- `ARAYUZ.dokun(tur, x, y, id)` → `true` = arayüz yuttu. Her 'bas' için ÖNCE bunu çağır; `true` dönerse sahneye iletme. Tepsiden parça çekince `true` döner ama sonraki 'surukle'/'birak' için `false` döner (motor sürüklemeyi yönetir).
  Alt yasak şerit (safe-area+48 px) ve tepsi bandının boş yeri dokunuşu yutar.
- Arayüzün motora komutları: `OLAY.on('arayuz', function (e) {...})`, `e.komut`:
  `'tepsidenAl'` {tip, x, y (ekran), id, sira} → motor ada.tepsidenAl'ı sahne koordinatıyla çağırır, `O.tepsiAzalt(tip)` yapar ve sürüklemeyi başlatır;
  `'calistir'` (calistirVar iken basıldı → ada.calistir, durum 'calis'); `'sifirla'` (çalışırken beliren küçük bakır "baştan" düğmesi: Hoppala SAYMADAN kuruluma dön);
  `'ev'` (parça konmuşsa 0.6 sn basılı tutunca gelir; haritaya dön); `'sonraki'`; `'tekrar'` (bölümü baştan oyna). Son bölümde "sonraki" düğmesi ev simgesi olur ve `'ev'` yollar.
- Motor sorguları: `ARAYUZ.tepsideMi(x, y)` (ekran px; parça tepsi bandına bırakıldıysa motor onu geri alır: `O.tepsiArtir` + gövdeyi `O.cikar`), `ARAYUZ.tepsiNoktasi(tip)` → `{x,y}` yuva merkezi (?oto/el için), `ARAYUZ.calistirNoktasi()` → `{x,y,r}` (kazanınca "sonraki" aynı yerde), `ARAYUZ.tepsiYuksekligi(ew, eh)`, `ARAYUZ.altYasakPx()`, `ARAYUZ.hedefler()` (test), `ARAYUZ.sifirla()` (bölüm değişince geçici durumu sil).
- Hoppala/kazanma görünümü durum geçişinden otomatik başlar (olay gerekmez). Hoppala: hafif sıcak kenar örtüsü + yaylı sarı yüz (sahne örtülmez). Kazanma: madalya + büyük nefes alan yeşil ileri + küçük bakır tekrar.
- Çalıştır: `calistirVar` doğruysa görünür; `calistirHazir` doğruysa nefes alır + buhar çıkarır.

### EK-MOTOR (motor ajanı) — motorun diğer modüllerden beklediği/sunduğu ek sözleşme
**Fizik:** dünyada zemin/duvar YOK (ada kendi statik gövdelerini koyar). Fizik 'kur','calis','hoppala','kazandi' durumlarında hep işler (Çalıştır'sız bölümler de). Sahne dışına 1500 birim kaçan gövde dondurulur.
**Su:** `suAlani` kaldırma = batık alan × alan.yogunluk × (gövde kütlesi/alanı/gövde.yogunluk) × g. Yani `gövde.yogunluk` (suya göre; <1 yüzer, 0.5 → yarısı batık yüzer) belirleyicidir; yoksa Matter density/0.001. Gövdede `suOrani` (0..1) güncellenir; alan `{akimX, akimY, acik}` isteğe bağlı; gövde `suyaGirmez:true` ise etkilenmez.
**Rüzgâr:** `ruzgarAlani` kuvveti = (fx,fy) × örtüşme × gövde.kütlesi/yogunluk × g → `fy:-1` yoğunluğu 1 olan gövdeyi tam taşır, -1.5 yoğunluğu 1.5'e kadar; hafif (yogunluk<1) şeyler uçar. Gövdede `ruzgarKat` (varsayılan 1; yelken için 2–3) çarpan, `ruzgarsiz:true` etkilenmez; alan.acik=false → kapalı.
**Ek O işlevleri:** `O.govdeBul(x,y,pay)` (parmağın altındaki hareketli gövde; `tutulamaz:true` olanı atlar), `O.ipucuSil()`, `O.ipucuAcik()` (deneme ≥ ipucuSonra olunca true), `O.kamera()`, `O.ekranSahne(x,y)`, `O.durum()`. `O.tepsiAzalt(tip)` ADA'nın işi: motor tepsidenAl'da AZALTMAZ; ada eşyayı yaratınca kendisi azaltır (tepsiden çekilen tip için `O.tepsiSayi(tip)>0` değilse ada hiç çağrılmaz).
**Ada isteğe bağlı kancaları:** `ada.ipucu(durum,O)` (ipucuAcik olunca çağrılır; içinde O.ipucu(x,y,r)/O.gosterEl çağırabilir), `ada.carpisma(durum,a,b,hiz,O)` (true dönerse motor çarpma sesi çalmaz).
**dokun:** tur 'bas' → 'surukle'… → 'birak' (+ düz dokunuşsa ardından 'tik'). Tepsiden çekilen eşyada 'bas' YOK: önce `tepsidenAl`, sonra 'surukle'/'birak'. Koordinat sahne (1600×1000). 'hoppala' durumunda dokunuş gelmez.
**İpucu/el:** `O.ipucu(x,y,r)` ve `O.gosterEl(..)` yalnız değeri tutar; ARAYUZ çizer: `d.ipucu={x,y,r}` (sahne), `d.el={x0,y0,x1,y1}` (sahne) + `d.elT` (el gösterildiğinden beri sn). İpucu bölüm sonu/kazanma'ya dek kalır; el çocuk dokununca silinir.
**ARAYUZ'dan motorun beklediği:** `ARAYUZ.ciz(ctx,ew,eh,d,zaman)`, `ARAYUZ.dokun(tur,x,y,id)→bool` (ekran pikseli), `ARAYUZ.tepsiYuksekligi(ew,eh)`, isteğe bağlı `sahneAlani(ew,eh)→{x,y,w,h}`, `fezaYeri(ew,eh)→{x,y,boy}`, `altBant`. Komutlar `OLAY.emit('arayuz',{komut, …})`: 'calistir','sifirla','ev'(→harita),'sonraki','tekrar','tepsidenAl'{tip,x,y,id},'harita'.
`d` = {durum,ekran,bolum/no,adaNo,ada,adaId,tepsi:[{tip,adet,kalan,ikon}],calistirVar,calistirHazir,calisiyor,deneme,kazanilan,kazandi,kazandiT,hoppala,ipucu,el,elT,ipucuAcik,K,sonKazanilan,adaBitti,…}. Kamera: sahne yatayda ekranın %76'sı, K.oy = tepsinin hemen üstü; Feza'yı motor sahnenin sol altına çizer.
**TREN'den motorun beklediği:** `TREN.ciz(ctx,ew,eh,d,zaman)` ('baslik','harita','bitti' için d.durum'a bak) ve `TREN.dokun(tur,x,y,id)→bool`. Komutlar `OLAY.emit('tren',{komut,…})` (ya da 'arayuz'): 'basla' (başlık→harita), 'bolumSec'{no}, 'harita', 'baslik'. Ayrıca `OYUN.basla(no)`, `OYUN.harita()`, `OYUN.baslik()`. Kayıt: motor `MF.yaz('kazanilan',[no…])` yazar (TREN okuyabilir: `OYUN.bilgi().kazanilan`). Olaylar: 'bolumBasladi','calisti','hoppala','sifirlandi','kazandi'{no,adaNo,ada,adaBitti},'harita'{son,adaBitti},'bitti'. Ada 5. bölümü kazanılınca 'sonraki' → harita ('harita' olayında adaBitti=true → vagon eklenir); 30. bölümden sonra durum 'bitti'.
**Bilgi:** `OYUN.bilgi()` ek alanlar: ekran, bolumZ, govde, tepsi, ipucuAcik. `global.BOLUMLER` = 30 yer tutucu (efekt/ses 'final' için).
- ada_terazi: ADA_TERAZI global (hata ayıklama: .d, .T); eşya tipleri tz_* kendi içinde çizilir (ESYA'ya bağımlı değil).

### EKLER — tren (tren ajanı)
`TREN` (src/tren.js). Ekran adları: 'baslik' | 'harita' | 'bitti' (= büyük final istasyonu). Koordinatlar tuval pikseli (ctx, W, H aynı birim; ctx dönüşümü sıfırlanıp kendi ölçeği uygulanır).
- `TREN.ciz(ctx, W, H, ekran)` — ilgili ekranı çizer (kendi zamanını tutar). Final/ara kutlamasında `EFEKT.cizEkran`'ı kendisi çağırır (harita ve bitti'de) → motor bu ekranlarda ayrıca ÇAĞIRMASIN.
- `TREN.dokun(tur, x, y)` — 'bas'|'surukle'|'birak'|'tik'; kart/ada/oynat/lokomotif dokunuşlarını işler. Döner: 'harita' | 'bolum' | null. Kart dokunuşu `OYUN.basla(no)` çağırır.
- Ekran geçişini TREN başlatır (başlık→harita, final→harita, harita→final): `OLAY.emit('tren:ekran', ad)`, `TREN.istek = ad` ve varsa `OYUN.ekranAyarla(ad)` çağrılır → motor `durum`'u buna göre ayarlayıp `TREN.ciz(..., ad)` çağırsın. Motor `ekran`'ı değiştirirse TREN buna uyar.
- `TREN.bolumBitti(no)` — bölüm kazanılınca motor çağırır: 'kazanilan' kaydına ekler (MF.yaz), döner 'bolum' | 'vagon' (ada bitti) | 'final' (30/30). Sonra motor haritaya dönerken `TREN.harita()` çağırsın (vagon düşer, sıradaki adaya gidilir; 30 bitince TREN kendiliğinden finale geçer; 'final' dönerse motor doğrudan 'bitti' gösterebilir veya TREN.final()).
- `TREN.harita()`, `TREN.baslik()`, `TREN.final()` — ekranı zorla; `TREN.ekran()`, `TREN.kazanilan()`, `TREN.sirada()` (ilk oynanmamış no, 0=hepsi bitti), `TREN.sonrakiNo(no)`, `TREN.vagonSayisi()`, `TREN.secAda(0..5)`, `TREN.bilgi()` (test: ada/kart ekran konumları).
- Kayıtlar: 'kazanilan' (dizi), 'vagonGorulen' (sayı), 'finalGoruldu' (bool). Yazı yok; ada ikonları `ada.ikon(ctx, r)` ile çizilir. Final kutlaması `EFEKT.kutla('final', 30)` (5 sn).

### [ada_miknatis] Mıknatıs Madeni (src/ada_miknatis.js)
- id `miknatis`, ses anahtarları `miknatis<N>_<giris|ogret|ipucu|bitis>`. Bölümler: 11 vinç+kova, 12 yığından ayır (bir seferde 2), 13 madeni araba (ray, tepe), 14 kumda gömülü hazine, 15 iki kapı (çubuk mıknatıs; dokununca ucu çevrilir).
- Çekim bu dosyada: yalnız `gövde.metal === true`; ivme px/sn² → kuvvet = kütle × ivme × 1e-6. Parmak = mıknatıs yüzü (sahne koordinatı), `ADA._st` yalnız hata ayıklama içindir.
- [tren 3. görev] vagon gelişi (gölgeli düşüş, yaylanma, ada balonu, ~5 sn) ve final (balonlar, ışınlı yıldız, süzülen ada madalyonları) yenilendi; vagon ekranda görünsün diye tren gerekirse ileri sürülür; doğrudan &bolum= ile açılıp kazanılınca başlıktan gelmiş sayılmaz.

### [efekt 2. görev] EFEKT imza türleri + FEZA canlılığı
- Yeni `EFEKT.yap(tur, x, y, opt)` türleri: `kalp` (opt.adet, opt.yay) · ada imzaları: `gol` (kabarcık+sıçrama) · `terazi` (konfeti şeritleri; opt.adet, opt.hiz, opt.yay) · `maden` (kristal pırıltısı) · `dag` (kar tozu+kar tanesi) · `fener` (ışık zerreleri; opt.r) · `tepe` (yaprak + uçurtma kurdelesi; opt.yon = 1|-1).
- FEZA kendi dinleyicisiyle (pointer, yakalama aşaması) dokunuşu algılar: Feza'ya dokununca kıkırdama zıplaması + kalp/pırıltı; parmak sürüklenirken o yöne hafif döner/aynalanır. Motorun ek bir şey yapması GEREKMEZ. İsteğe bağlı: `FEZA.dokunuldu()` (kıkırdat), `FEZA.bak(ekranX | null)` (sürükleme yönü).
- Pozlar: bekle'de nefes + arada küçük zıplama; sevin'de 3 neşeli zıplama + kalp/yıldız; sasir'da geri sekme.

### [ses ajanı, 2. tur] Hayvan / dokun-sevin sesleri (SES.efekt, `O.ses(ad)`)
- Yeni tek atımlar (sentez, ≤0,4 sn, yumuşak, tepe ≈0,35–0,45): `vak` (ördek), `vrak` (kurbağa), `cik` (kuş/martı), `pengu` (penguen hoplaması), `kostebek` (minik kıkırdama),
  `tavsan` (hop), `ayi` (yumuşak hımm), `fil` (minik borazan), `kikir` (Feza'ya dokununca minik çan). guc 0..1 (varsayılan 0,6).

### [ses ajanı, 4. tur] Arka plan müziği (src/ses.js; sentez, dosya yok)
- `SES.muzik(ad)` — `ad`: `'gol'|'terazi'|'maden'|'dag'|'fener'|'tepe'|'harita'|'final'` (ada kimlikleri de olur: `miknatis`→maden, `kaydirak`→dag, `isik`→fener, `ruzgar`→tepe). Boş/null → yumuşakça kapatır. Tanımsız ad → false.
  Aynı parça tekrar istenirse yeniden başlamaz; değişince eski ~2 sn'de söner, yenisi ~1 sn'de açılır (yumuşak geçiş). `?sessiz`'de hiçbir şey yapmaz (false). iOS: ilk dokunuştan (`SES.ac`) önce çalmaz; istek saklanır, ses açılınca başlar.
- `SES.muzikKis(sn)` — müziği `sn` saniye (vars. 1,5) ek kısar (ör. kutlama çanı sırasında). Anlatıcı konuşurken müzik zaten otomatik kısılır (~%30), bitince yavaşça geri gelir.
- `SES.muzikAdi()` — seçili parça (test).
- Olaylardan otomatik: `bolumBasladi{no}` → adaya göre (1-5 göl, 6-10 terazi, 11-15 maden, 16-20 dağ, 21-25 fener, 26-30 tepe), `harita` → harita, `bitti` ve 30. bölüm `kazandi` → final. Motor/arayüzün ayrıca bir şey çağırması GEREKMEZ.
- Parçalar 17-22 sn döngü; tepe ≈0,12 (çıkışta, tüm zincir dahil), tiz/sert ses yok.

### EKLER — motor (t5m)
- Boşta yardım (`bosta`): adanın ilk bölümünde (adNo 1) 7 sn, ötekilerde 10 sn sonra; en çok 4 kez, aralar uzar (10/15/20 sn). Çocuk bir şeye dokununca sayaç sıfırlanır.
- Alakasız bırakılıp tepsiye dönen eşya: `O.tepsiArtir` sarmalandı. Bırakıştan ≤6 sn sonra (tepsi bandı dışında bırakılmışsa) eşya son yerinden tepsi yuvasına kavisle "hop" uçar (0.9 sn, `hopCiz`), Feza 1 sn 'dusun', hafif 'plop' sesi; ceza yok. Ada kodunda değişiklik gerekmez (her ada `O.tepsiArtir` çağırdığı için 6 adada da çalışır).
- `ARAYUZ.ikonCiz(ctx, tepsiGirdisi|tip, x, y, olcek)` eklendi (tepsi simgesini istenen yerde çizer); `OYUN.ortam.hopSay()` test için.

### EKLER — motor (t5n)
- Boş Çalıştır (`calistirVar` false iken `OYUN.calistir()` / arayüz 'calistir'): deneme +1, `OLAY 'bosDeneme'`, Feza 'dusun', yardım hemen gösterilir (önce adanın `ipucu(d,O)` işlevi, yoksa tepsideki ilk parçadan sahneye el). Adalar kendi `ipucu` işlevinde `O.gosterEl`/`O.ipucu` ile doğru hamleyi hemen göstermelidir.
- `OYUN.bilgi().ipucu`: boşta/boş-Çalıştır/yanlış deneme sonrası yardım (el/halka) gösterildiyse true.
- Dikey ekran yakınlaştırma: bölüm nesnesinde isteğe bağlı `dikeyOdak:{x0,x1}` (sahne birimi, 0..1600; etkileşimli alanın yatay aralığı). Yoksa oyun.js içindeki `DIKEY_ODAK` tablosu (bölüm no → [x0,x1]) kullanılır; o da yoksa tüm genişlik. Kamera bu aralığı ekran genişliğine sığdırır (yan dekor/gökyüzü kırpılır); ölçek sahne tepsiye/üst düğmeye taşmayacak kadarla sınırlıdır. Feza ekranın sol kenarına yaslanır: sol kenara yakın eşyalar için x0'ı küçük tut (eşya ≥ x0 + ~200).

### EKLER — motor (t8)
- `TOPLAM` artık sabit değil: `toplamHesapla()` = ardışık sira 1..n'de her biri ≥5 bölümlü yüklü ada sayısı × 5, en az 30 (boş/hatalı ada dosyası varsa 30'da kalır). Bölüm başlarken ve `ilkCozulmemis()`te yeniden hesaplanır; `BOLUMLER` aynı uzunluğa getirilir. `OYUN.toplam()`, `OYUN.bilgi().toplam`, `durumVerisi.bolumSayisi` bunu verir.
- Final yalnız `n > TOPLAM` iken (veya TREN 'final' dönerse ve bölüm no ≥ TOPLAM) tetiklenir; 30. bölüm TOPLAM=50 iken normal ada sonu (adaNo 5 → harita/vagon).
- `DIKEY_ODAK` tablosu yalnız 1–30 içindir; 31+ için bölüm `dikeyOdak:{x0,x1}` verir, yoksa tüm genişlik [0,1600].
- Eski kayıt (1–30 hepsi kazanılmış): motor bozulmaz, `ilkCozulmemis()` 31'i verir. NOT tren.js: `kazanilan().length >= 30` ile final tetiklemesi ve `sirada()` içindeki `n <= 30` döngüsü tren ajanında; `OYUN.bilgi().toplam` kullanmalı.

### EKLER — ses, 8. tur (ses ajanı): 4 yeni ada
- Müzik (Web Audio sentez, çok kısık, dikişsiz döngü): `tekerlek` (neşeli oyuncak kasaba: ksilofon + korna "düt"), `selale` (akan su arpeji, yumuşak harp), `zipzip` (boing'li hoplayan bas + marimba), `renk` (parlak celesta + yumuşak pad). `SES.muzik('tekerlek'|'selale'|'zipzip'|'renk')` (ada kimlikleri de olur). `bolumBasladi` bölüm 1–50'yi `ceil(no/5)` ile adaya yönlendirir; final müziği `bitti` olayında ve 50. bölüm kazanılınca. `sonBolum` artık no ≥ 50.
- Hayvan sesleri (`SES.efekt(ad, guc)`): `kaplumbaga` (yumuşak "mık"), `kunduz` ("çıt çıt" diş), `kanguru` (yaylı "hop"), `papagan` (tatlı cıvıltı).
- Anlatıcı anahtarları: `ada_tekerlek|ada_selale|ada_zipzip|ada_renk` (haritada adaya girince, ilk bölüm girişinden önce otomatik), `<adaid><1-5>_<giris|ogret|ipucu|bitis>` (ör. `tekerlek1_giris`), `final_vagon` ("Bak, trenin on vagonu oldu!").
  Ada ajanları `S\istekler.md`'ye `→ ses: tekerlek1_giris = "…"` ya da `- tekerlek1_giris = "…"` satırı yazar; `gen_voice.py` ikisini de okur.

### EKLER — efekt, 8. tur (efekt ajanı): 4 yeni ada imzası
- `EFEKT.yap('tekerlek'|'selale'|'zipzip'|'renk', x, y, opt)` (sahne uzayı): tekerlek = dönen küçük renkli tekerlekler + toz bulutu + "düt" konfeti (`opt.yon` ±1, `adet`);
  selale = su sıçraması damlaları + küçük gökkuşağı yayı (`boyut`, `adet`); zipzip = zıplayan renkli toplar + yaylı halkalar (`adet`); renk = renkli boya damlaları + yıldız yağmuru (`adet`).
  Hepsi yumuşak girer/çıkar, yanıp sönme/sarsıntı yok; parçacık sınırı aynı (sahne ≤ 200).
- `EFEKT.kutla(x, y, ada, no)`: ada (id) verilirse `kazan` + o adanın imzası; ada yoksa ve no > 30 ise ada no'dan seçilir (31–35 tekerlek, 36–40 selale, 41–45 zipzip, 46–50 renk). `EFEKT.TURLER`e dört tür eklendi.

## EKLER — 2. TUR — 100 bölüm (12 Aralık 2026, koordinatör özeti; ayrıntı `PLAN100.md`)
Oyun 20 ada × 5 = 100 bölüm, iki deniz. §0 görsel kimlik, §0b zorluk sınırı, §3 ada sözleşmesi, §4 ortam O AYNEN geçerli; 1–50 değişmedi.
- **Yeni adalar (sira 11–20):** `muzik` (51–55, ayıcık: ince/kalın ses) · `makara` (56–60, fok: makara, çarklar ters döner) · `elek` (61–65, ahtapot: delik büyüklüğü, huni, kum saati) · `buz` (66–70, kutup ayısı yavrusu: soğuk dondurur/sıcak eritir) · `tohum` (71–75, civciv: su+güneş) · `elektrik` (76–80, sincap: metal iletir, düğme) · `pinar` (81–85, karga: su seviyesi) · `balon` (86–90, leylek: sıcak hava yükselir) · `carpisma` (91–95, zürafa: ağır/hafif çarpışma) · `ay` (96–100, ay tavşanı: az yerçekimi; 100 = büyük final).
- **İki deniz:** 1. deniz (adalar 1–10) ve Gökkuşağı Denizi (adalar 11–20, turkuaz-lila, uzakta gökkuşağı). Haritada ≥70 pt ok düğmesiyle geçilir; açılışta sıradaki oynanmamış bölümün denizi gösterilir. Her denizin vagonları ayrı sıralanır. 50. bölüm kazanılınca TREN ara kutlama yapar (`yeni_deniz` sesi) ve tren köprüden ikinci denize geçer; eski kayıtta (1–50 bitmiş) ara kutlama bir kez görünür (`araGoruldu`). 100. bölümde büyük final: 20 vagon satırlar hâlinde, `final100` sesi.
- **Motor:** `TOPLAM` dinamik (20 ada → 100); final yalnız 100'de; `DIKEY_ODAK` yalnız 1–30, 31+ için bölüm kendi `dikeyOdak:{x0,x1}` verir; `?bolum=N` N>100 → 100. `EFEKT.yap` yeni türler: `muzik, makara, elek, buz, tohum, elektrik, pinar, balon, carpisma, ay`; `EFEKT.kutla(x,y,ada,no)` 51–100 için ada imzası.
- **Ses:** 10 yeni müzik parçası (`SES.muzik(id)`), `SES.nota(yukseklik 0..1, guc, tini 'ksilofon'|'davul'|'tel'|'zil')`, yeni hayvan sesleri `fok, ahtapot, kutup, civciv, sincap, karga, leylek, zurafa, aytavsan`. Anlatıcı anahtarları: `ada_<id>`, `<id><1-5>_<giris|ogret|ipucu|bitis>` (her ada kendi adNo'sunu kullanır: `elek1_giris`, … `ay5_bitis`), `yeni_deniz`, `final100`. Hepsi `gen_voice.py` içinde KALICI (GENEL/BOLUM; dış istek dosyasına bağlı değil); 444 mp3.
- **Ay (`ada_ay`):** `baslat`'ta `O.motor.gravity.scale = 0.00022`; `temizle` önceki değeri aynen geri yazar (96→1. bölüm geçişi denendi).
- **Matter dışı benzetimler:** `elektrik, pinar, balon, carpisma, ay, tohum, buz, makara` kendi belirli (rastgelesiz) benzetimini kullanır; yalnız `elek` (inci/taş daireleri) Matter gövdesi kullanır; `muzik` da fizik gövdesi kullanmaz. Her biri hata ayıklama için `ADA_<ID>` global verir.
- **Test (koordinatör, 12 Aralık):** `?atla&bolum=1&oto&hiz=8` zinciri 1→100 tek seferde: 100 bölümün hepsi ilk denemede (deneme 0), `otoAtlanan` boş, `MF.hatalar` boş, kareMs ≈ 0,4–0,7; 1–25, 26–50, 51–75, 76–100 parçaları ayrıca aynı sonuç. Final ekranında 20 vagon görüldü.
- **Dosyalar:** `sw.js` 485 dosya (20 ada, 444 mp3), önbellek `feza-kesif-treni-v2-…`; `ekran/` 25 resim (`deniz2.png` ikinci deniz haritası, 10 yeni ada, `final100.png`).
