#!/usr/bin/env python3
"""Keşif Treni – anlatıcı seslerini kaydeder: sesler/<anahtar>.mp3

Gerekenler:  python3 -m pip install edge-tts  (kayıt sırasında internet)  ve ffmpeg
Çalıştır:    python3 gen_voice.py            yalnız yeni/değişen cümleler kaydedilir
             python3 gen_voice.py --liste    yalnız listele (YENİ = henüz kaydedilmemiş); ağ yok
             python3 gen_voice.py --hepsi    hepsini yeniden kaydet

Ses: tr-TR-EmelNeural (doğal Türkçe kadın sesi), baş/son sessizlik ffmpeg ile kırpılır, ses düzeyi eşitlenir.
Cümleler: aşağıdaki GENEL + BOLUM sözlükleri (1–100 bölüm, 20 ada; hepsi burada KALICI, dış dosyaya bağlı değil).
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
    # 2. tur (51–100): yeni ada karşılamaları ve tren cümleleri
    "ada_ay": "Ay İstasyonu'na geldik!",
    "ada_balon": "Balon Vadisi'ne geldik! Bak, gökte ne kadar çok balon var!",
    "ada_buz": "Buz Köyü'ne geldik! Burada soğuk suyu dondurur, sıcak buzu eritir.",
    "ada_carpisma": "Top Pisti'ne geldik! Burada toplar çarpışıp birbirini iter.",
    "ada_elek": "Elek Kumsalına geldik!",
    "ada_elektrik": "Ampul Kasabası'na geldik!",
    "ada_makara": "Makara Limanı'na geldik!",
    "ada_muzik": "Müzik Ormanı'na geldik! Burada her şey şarkı söylüyor.",
    "ada_pinar": "Karga Pınarı'na geldik! Karga çok susamış!",
    "ada_tohum": "Tohum Çiftliği'ne geldik!",
    "yeni_deniz": "Aferin Feza! İlk denizi bitirdin! Bak, yeni bir deniz açıldı. Hadi, uzun köprüden geçelim!",
    "final100": "Feza, yüz bölümün hepsini bitirdin! Sen gerçek bir keşif makinistisin!",
}

# bölüm cümleleri: gol1_giris, gol1_ogret, gol1_ipucu, gol1_bitis ... (ada ajanlarının istekler dosyasından gelir)
BOLUM = {
    "gol1_giris": "Hadi bir şey tut. Suya bırak!",
    "gol1_ogret": "Bak, kimi yüzüyor, kimi batıyor.",
    "gol1_ipucu": "Elmayı tut ve suya bırak.",
    "gol1_bitis": "Hepsini denedin. Yüzenler üstte, batanlar dipte.",
    "gol2_giris": "Yüzen şeyleri kayığa koyalım.",
    "gol2_ogret": "Batanlar dipte kalsın. Yüzenleri kayığa taşı.",
    "gol2_ipucu": "Elmayı tut, kayığa bırak.",
    "gol2_bitis": "Yüzenlerin hepsi kayıkta.",
    "gol3_giris": "Ördek yavruları karşı kıyıya gidecek.",
    "gol3_ogret": "Kayığa iki yavru sığar. Üç olursa batar.",
    "gol3_ipucu": "Kayığa iki yavru bindir, sonra kayığı sürükle.",
    "gol3_bitis": "Yavrular anneye kavuştu.",
    "gol4_giris": "Sandık göl dibinde kalmış.",
    "gol4_ogret": "Mantar ve balon sandığı yukarı çıkarır.",
    "gol4_ipucu": "Balonu tut, sandığın yanına getir.",
    "gol4_bitis": "Sandık yukarı çıktı.",
    "gol5_giris": "Kurbağa karşıya geçmek istiyor.",
    "gol5_ogret": "Tahtalarla bir sal yap.",
    "gol5_ipucu": "Tahtalar yüzer. Taşlar batar.",
    "gol5_bitis": "Kurbağa karşıya geçti.",
    "isik1_giris": "Fener yanmak istiyor. Aynayı çevir!",
    "isik1_ogret": "Aynaya dokun, dönsün. Işık aynadan seker.",
    "isik1_ipucu": "Aynaya dokun. Işık fenere gitsin.",
    "isik1_bitis": "Fener yandı! Işık aynadan sekti.",
    "isik2_giris": "Işık iki köşeyi dönecek. İki aynayı çevir.",
    "isik2_ogret": "Önce üstteki aynayı çevir, sonra alttakini.",
    "isik2_ipucu": "Işığı izle. Hangi ayna yanlış bakıyor?",
    "isik2_bitis": "Işık iki köşeyi döndü. Fener yandı!",
    "isik3_giris": "Kocaman bir taş var. Aynaları sen koy.",
    "isik3_ogret": "Aynayı tepsiden çek, ışığın üstüne bırak.",
    "isik3_ipucu": "Işığın yoluna ayna koy. Dokunup çevir.",
    "isik3_bitis": "Işık taşın etrafından döndü. Harika!",
    "isik4_giris": "Baykuşlar uyumak istiyor. Işık gözlerine giriyor.",
    "isik4_ogret": "Kutuyu ışıkla baykuşun arasına koy.",
    "isik4_ipucu": "Kutu gölge yapar. Baykuşun önüne koy.",
    "isik4_bitis": "Gölge oldu, baykuşlar uyudu. Sessiz, uyuyorlar.",
    "isik5_giris": "Bir lamba kırmızı yanmak istiyor.",
    "isik5_ogret": "Kırmızı camı ışığın önüne koy. Işık renk alır.",
    "isik5_ipucu": "Kırmızı lamba için kırmızı cam koy.",
    "isik5_bitis": "Kırmızı lamba yandı! Ne güzel.",
    "terazi1_giris": "Burası Terazi Çarşısı. Ağır taraf aşağı iner.",
    "terazi1_ogret": "Sağ kefeye elma koy. İki taraf eşit olsun.",
    "terazi1_ipucu": "Elmaları sağ kefeye bırak. Kaç tane lazım?",
    "terazi1_bitis": "Dengede! İki kefe eşit oldu.",
    "terazi2_giris": "Fil çok ağır. Tavşanlar hafif.",
    "terazi2_ogret": "Kaç tavşan filin yerine geçer? Kefeye koy.",
    "terazi2_ipucu": "Tavşanları say ve sağ kefeye koy.",
    "terazi2_bitis": "Altı tavşan, bir fil kadar ağırmış!",
    "terazi3_giris": "Bu sandık çok ağır. Yukarı çıkmak istiyor.",
    "terazi3_ogret": "Önce ortadaki desteği kaydır. Sonra torbayı bırak.",
    "terazi3_ipucu": "Destek sandığa yakın olunca küçük torba bile kaldırır.",
    "terazi3_bitis": "Yaşasın! Sandık yukarı çıktı.",
    "terazi4_giris": "Kuleyi yıkmadan yükselt. Bayrağa ulaş.",
    "terazi4_ogret": "Geniş olan altta durur. Dar olan üste.",
    "terazi4_ipucu": "En geniş parçayı masaya koy. Sonra üstüne diz.",
    "terazi4_bitis": "Kule bayrağa ulaştı. Sağlam duruyor!",
    "terazi5_giris": "Bu sefer farklı eşyalar var.",
    "terazi5_ogret": "Sağ kefeyi sol kefe kadar ağır yap.",
    "terazi5_ipucu": "Büyük eşya ağır, küçük eşya hafif.",
    "terazi5_bitis": "Farklı eşyalarla da denge oldu!",
    "miknatis1_giris": "Köstebek metalleri istiyor. Mıknatısı sürükle!",
    "miknatis1_ogret": "Mıknatıs metali çeker, tahtayı çekmez.",
    "miknatis1_ipucu": "Mıknatısı bir metalin yanına götür, sonra kovaya taşı.",
    "miknatis1_bitis": "Vay, bütün metaller kovada!",
    "miknatis2_giris": "Yığının içinde metaller saklanmış. Yalnız onları ayıralım.",
    "miknatis2_ogret": "Tahtalar kalsın. Yalnız metaller sandığa gitsin.",
    "miknatis2_ipucu": "Metalleri sandığa götür. Tahtalar yığında kalsın.",
    "miknatis2_bitis": "Harika ayırdın! Sandık metal dolu.",
    "miknatis3_giris": "Madenci arabası istasyona gitmek istiyor.",
    "miknatis3_ogret": "Mıknatısı arabanın önünde gezdir, araba gelsin.",
    "miknatis3_ipucu": "Mıknatısı arabanın üstüne götür, sonra sağa doğru çek.",
    "miknatis3_bitis": "Araba istasyona vardı. Yaşasın!",
    "miknatis4_giris": "Kumun altında metal hazineler gömülü.",
    "miknatis4_ogret": "Mıknatıs yaklaşınca metal kumdan fırlar.",
    "miknatis4_ipucu": "Mıknatısı kumun üstünde gezdir, parıltıyı bul.",
    "miknatis4_bitis": "Bütün hazineleri buldun!",
    "miknatis5_giris": "Kapı kilitli. Mıknatısın iki ucu var.",
    "miknatis5_ogret": "Aynı renkler itişir. Farklı renkler çekişir.",
    "miknatis5_ipucu": "Mıknatısa dokun, ucunu çevir. Sonra kapıya yaklaştır.",
    "miknatis5_bitis": "Kapı açıldı. Köstebek hazineye koşuyor!",
    "ruzgar1_giris": "Bak, bir direk var. Pervaneyi koyalım, hafif şeyleri sepete uçuralım.",
    "ruzgar1_ogret": "Pervaneyi direğe koy. Hafif şeyler uçar, taş uçmaz.",
    "ruzgar1_ipucu": "Pervaneyi tepsiden al, direğe koy.",
    "ruzgar1_bitis": "Hafif şeyler uçtu, taş yerinde kaldı. Ne güzel!",
    "ruzgar2_giris": "Arabamız tepeye çıkmak istiyor. Rüzgâr onu itecek.",
    "ruzgar2_ogret": "Bir yelken seç, arabanın direğine koy.",
    "ruzgar2_ipucu": "Büyük yelken rüzgârı çok tutar. Onu dene.",
    "ruzgar2_bitis": "Büyük yelken çok itti. Araba tepeye çıktı!",
    "ruzgar3_giris": "Yumurtalar yuvasına inmek istiyor. Yavaş yavaş inmeli.",
    "ruzgar3_ogret": "Paraşütü yumurtanın üstüne koy.",
    "ruzgar3_ipucu": "Her yumurtaya bir paraşüt lazım.",
    "ruzgar3_bitis": "Paraşüt yavaş indirdi. Yumurtalar yuvada!",
    "ruzgar4_giris": "Yel değirmenleri dönmek istiyor. Un çuvalları yukarı çıkacak.",
    "ruzgar4_ogret": "Pervaneyi değirmenin önüne koy, sonra çalıştır.",
    "ruzgar4_ipucu": "Pervanenin rüzgârı değirmene vurmalı.",
    "ruzgar4_bitis": "Değirmenler döndü, çuvallar yukarı çıktı!",
    "ruzgar5_giris": "Büyük uçurtmanın üç parçası eksik. Hepsini birlikte bulalım.",
    "ruzgar5_ogret": "Gölde ne yüzer? Terazide ne ağır? Rüzgâr neyi uçurur?",
    "ruzgar5_ipucu": "Her parça için doğru eşyayı seç.",
    "ruzgar5_bitis": "Uçurtma tamam! Hep birlikte uçuyoruz!",
    "kaydirak1_giris": "Ayıcık kızağıyla kaymak istiyor. Penguen onu bekliyor.",
    "kaydirak1_ogret": "Buz çok kaygandır, kum ise yavaşlatır. Yola buz koy, bakalım ne olacak.",
    "kaydirak1_ipucu": "Buz parçasını yoldaki boş yere sürükle.",
    "kaydirak1_bitis": "Kızak buzda hızla kaydı. Penguen çok sevindi.",
    "kaydirak2_giris": "Kızak evin önünde durmalı. Kardan adam orada bekliyor.",
    "kaydirak2_ogret": "Kum kızağı yavaşlatır. Yola kum koy, kızak evin önünde dursun.",
    "kaydirak2_ipucu": "Kumu evin yakınındaki boş yere koy.",
    "kaydirak2_bitis": "Kızak tam evin önünde durdu. Kardan adam çok sevindi.",
    "kaydirak3_giris": "Kızak tepeyi aşıp bayrağa ulaşmak istiyor.",
    "kaydirak3_ogret": "Başlangıç tepesi ne kadar yüksekse kızak o kadar hızlı kayar.",
    "kaydirak3_ipucu": "Sarı topu tutup yukarı doğru sürükle.",
    "kaydirak3_bitis": "Kızak tepeyi aştı. Bayrağa vardık.",
    "kaydirak4_giris": "Balıklı kızak pengueni, havuçlu kızak kardan adamı bulacak.",
    "kaydirak4_ogret": "Her kızağın yoluna doğru zemini koy. Kızaklar arkadaşının yanında dursun.",
    "kaydirak4_ipucu": "Üst yola buz, alt yola kum koymayı dene.",
    "kaydirak4_bitis": "İki kızak da arkadaşına ulaştı. Ne güzel kaydılar.",
    "kaydirak5_giris": "Kızak zile çarpıp çalmak istiyor. Yolda buz lazım.",
    "kaydirak5_ogret": "Buz kızağı hızlandırır. Çimen kızağı yavaşlatır. Buzu çimen yerlere koy.",
    "kaydirak5_ipucu": "Buz parçalarını boş yerlere sürükle.",
    "kaydirak5_bitis": "Çıng çıng. Zil çaldı. Kızak çok hızlıydı.",
    "selale1_giris": "Kunduzun çiçeği susamış.",
    "selale1_ogret": "Oluğu şelalenin altına koy.",
    "selale1_ipucu": "Oluğu suyun altına sürükle.",
    "selale1_bitis": "Çiçek açtı, bak!",
    "selale2_giris": "Kunduz havuz istiyor.",
    "selale2_ogret": "Oluk suyu sola götürsün.",
    "selale2_ipucu": "Sola bakan oluğu seç.",
    "selale2_bitis": "Havuz doldu, şapır şapır!",
    "selale3_giris": "Değirmen dönmek istiyor.",
    "selale3_ogret": "Su iki oluktan akacak.",
    "selale3_ipucu": "Bir oluk daha, aşağıya.",
    "selale3_bitis": "Değirmen döndü, yaşasın!",
    "selale4_giris": "Taş suyu sola kaçırıyor.",
    "selale4_ogret": "Oluğu taşın üstüne koy.",
    "selale4_ipucu": "Oluk taştan yukarıda olsun.",
    "selale4_bitis": "Kunduz havuzda yüzüyor!",
    "selale5_giris": "Çiçek ve değirmen susamış.",
    "selale5_ogret": "İki şelale, iki oluk.",
    "selale5_ipucu": "Her şelaleye bir oluk.",
    "selale5_bitis": "Hepsi mutlu oldu!",
    "tekerlek1_giris": "Arabanın tekerleği eksik.",
    "tekerlek1_ogret": "Tekerleği tak, araba gitsin.",
    "tekerlek1_ipucu": "Tekerleği boş yere sürükle.",
    "tekerlek1_bitis": "Kaplumbağa arabaya bindi!",
    "tekerlek2_giris": "Hangi tekerlek yuvarlanır?",
    "tekerlek2_ogret": "Yuvarlak yuvarlanır, köşeli takılır.",
    "tekerlek2_ipucu": "Yuvarlak tekerlekleri tak.",
    "tekerlek2_bitis": "Yuvarlak tekerlek, tıkır tıkır!",
    "tekerlek3_giris": "Yolda basamak var.",
    "tekerlek3_ogret": "Rampa koy, araba tırmansın.",
    "tekerlek3_ipucu": "Rampayı basamağın önüne koy.",
    "tekerlek3_bitis": "Rampa yokuş oldu, tırmandık!",
    "tekerlek4_giris": "Basamak çok yüksek.",
    "tekerlek4_ogret": "Büyük tekerlek basamağı aşar.",
    "tekerlek4_ipucu": "Büyük tekerlekleri tak.",
    "tekerlek4_bitis": "Büyük tekerlekler aştı!",
    "tekerlek5_giris": "Kaplumbağa yolculuğa çıkacak.",
    "tekerlek5_ogret": "Tekerlekleri tak, rampayı koy.",
    "tekerlek5_ipucu": "Yuvarlak tekerlek, sonra rampa.",
    "tekerlek5_bitis": "Tekerlek Kasabası şenlendi!",
    "renk1_giris": "Papağan turuncu olmak istiyor.",
    "renk1_ogret": "Sarının üstüne kırmızı dök.",
    "renk1_ipucu": "Kırmızı kovayı kabın içine bırak.",
    "renk1_bitis": "Bak, turuncu oldu!",
    "renk2_giris": "Papağan yeşil olmak istiyor.",
    "renk2_ogret": "Maviye hangi renk lazım? Sarı mı kırmızı mı?",
    "renk2_ipucu": "Sarı kovayı kabın içine dök.",
    "renk2_bitis": "Mavi ile sarı yeşil yaptı!",
    "renk3_giris": "Papağan mor olmak istiyor.",
    "renk3_ogret": "Kırmızı ile maviyi karıştır.",
    "renk3_ipucu": "İki kovayı da kabın içine dök.",
    "renk3_bitis": "Kırmızı ile mavi mor oldu!",
    "renk4_giris": "Çiçek turuncu olmak istiyor.",
    "renk4_ogret": "Hangi iki renk turuncu yapar?",
    "renk4_ipucu": "Kırmızı ile sarıyı karıştır.",
    "renk4_bitis": "Çiçek turuncu oldu!",
    "renk5_giris": "Gökkuşağının üç rengi eksik. Hepsini yapalım.",
    "renk5_ogret": "Balondaki rengi karıştır, şeridi boyar.",
    "renk5_ipucu": "Sırayla iki kova dök.",
    "renk5_bitis": "Gökkuşağı tamam! Çok güzel oldu!",
    "zipzip1_giris": "Yavru kanguru annesini bekliyor.",
    "zipzip1_ogret": "Trambolini koy, sonra düğmeye bas.",
    "zipzip1_ipucu": "Trambolin zıplatır, taş zıplatmaz.",
    "zipzip1_bitis": "Zıp zıp zıp, yavrusuna kavuştu!",
    "zipzip2_giris": "Yavru biraz daha yukarıda.",
    "zipzip2_ogret": "Hangisi daha çok zıplatır?",
    "zipzip2_ipucu": "Büyük trambolin daha yükseğe atar.",
    "zipzip2_bitis": "Hop! Yukarı çıktı.",
    "zipzip3_giris": "Yavru çok yüksekte!",
    "zipzip3_ogret": "Mor yay en yükseğe zıplatır.",
    "zipzip3_ipucu": "Mor yayı dene.",
    "zipzip3_bitis": "Vay, ne kadar yükseğe zıpladı!",
    "zipzip4_giris": "Önce küçük bir durak, sonra yavru.",
    "zipzip4_ogret": "İki trambolin koy.",
    "zipzip4_ipucu": "Her boş yere bir trambolin koy.",
    "zipzip4_bitis": "Zıp zıp, iki kere zıpladı!",
    "zipzip5_giris": "Altın yıldız çok yüksekte.",
    "zipzip5_ogret": "Önce trambolin, sonra yay.",
    "zipzip5_ipucu": "Küçükten büyüğe, sırayla.",
    "zipzip5_bitis": "Yıldızı yakaladı, harika!",
    "ay1_giris": "Tavşan havucunu almak istiyor. Ama havuç çok yüksekte!",
    "ay1_ogret": "Ay'da her şey hafif, yavaş düşer. Tavşan çok yükseğe zıplar!",
    "ay1_ipucu": "Kayayı tavşanın önüne koy. Tavşan önce kayaya, sonra havuca zıplasın.",
    "ay1_bitis": "Tavşan havucunu aldı! Ay'da zıplamak çok kolay!",
    "ay2_giris": "Tavşan topa vuracak. Top nereye düşecek acaba?",
    "ay2_ogret": "Ay'da top yavaş yavaş, çok uzağa gider. Yıldızlı yola bak!",
    "ay2_ipucu": "Kovayı yıldızlı yolun bittiği yere koy.",
    "ay2_bitis": "Top kovaya girdi! Çok güzel attın!",
    "ay3_giris": "Tavşan bir tüyü ve bir taşı aynı anda düşürecek.",
    "ay3_ogret": "Ay'da hava yok. Tüy de taş da aynı anda yere düşer!",
    "ay3_ipucu": "Tüyü bir kapağın, taşı öbür kapağın üstüne koy. Sonra çalıştır düğmesine bas.",
    "ay3_bitis": "Bak, ikisi aynı anda düştü! Işıklar yandı!",
    "ay4_giris": "Tavşan yıldız fenerini yakmak istiyor.",
    "ay4_ogret": "Ay'da top yavaş uçar ve çok yükseğe çıkar. Topu geri çek, sonra bırak!",
    "ay4_ipucu": "Topu parmağınla aşağıya doğru çek. Yıldız yolu fenere varınca bırak.",
    "ay4_bitis": "Fener yandı! Ay yıldızlarla doldu!",
    "ay5_giris": "Ay'da büyük bir gösteri var! Tavşan balonla zili çalacak.",
    "ay5_ogret": "Ay'da ağır top hafifi iter, sıcak hava da balonu kaldırır!",
    "ay5_ipucu": "Ağır topu rampanın başına koy. Balonu sağdaki boş yere koy. Sonra çalıştır düğmesine bas.",
    "ay5_bitis": "Zil çaldı! Feza, Ay'da harika bir gösteri yaptın!",
    "balon1_giris": "Leylek yuvasına gitmek istiyor. Yuva yukarıda, bulutun üstünde!",
    "balon1_ogret": "Isıtıcıyı açınca balonun içindeki hava ısınır. Sıcak hava yukarı çıkar, balon da yükselir.",
    "balon1_ipucu": "Turuncu ısıtıcı düğmesine dokun.",
    "balon1_bitis": "Balon yükseldi, leylek yuvasına kondu! Bak, yumurtalardan civcivler çıktı!",
    "balon2_giris": "Leylek balık yemek istiyor. Balıklar aşağıdaki gölde!",
    "balon2_ogret": "Isıtıcıyı kapatınca hava soğur. Soğuyan hava ağırlaşır, balon yavaşça aşağı iner.",
    "balon2_ipucu": "Isıtıcı düğmesine dokun, ateşi kapat.",
    "balon2_bitis": "Balon yumuşacık indi! Leylek taze balığı yakaladı!",
    "balon3_giris": "Balon çok ağır, yükselemiyor. Leylek, dostunun yanına gitmek istiyor!",
    "balon3_ogret": "Kum torbalarını atınca balon hafifler. Hafif balon daha yükseğe çıkar.",
    "balon3_ipucu": "Kum torbalarına dokun, aşağı atalım.",
    "balon3_bitis": "Balon hafifledi, yükseğe çıktı! İki leylek buluştu!",
    "balon4_giris": "Minik fener balonu annesine gitmek istiyor. Ama ısıtıcısı yok!",
    "balon4_ogret": "Ateşin sıcak havası hep yukarı çıkar. Ateşi balonun hemen altına koymalısın.",
    "balon4_ipucu": "Ateş sepetini balonun altına bırak.",
    "balon4_bitis": "Sıcak hava balonu yukarı taşıdı! Yavru annesine kavuştu!",
    "balon5_giris": "Leylek, bulutun üstündeki yavruyu alıp evine götürecek.",
    "balon5_ogret": "Isınınca balon yükselir, soğuyunca iner. Torbayı atınca daha da yükselir.",
    "balon5_ipucu": "Önce ısıtıcıyı aç, sonra torbayı at.",
    "balon5_bitis": "Yavru evine kavuştu! Sen çok güzel bir balon pilotusun!",
    "buz1_giris": "Küçük ayıcık annesine gitmek istiyor. Ama önünde bir nehir var!",
    "buz1_ogret": "Soğuk, suyu dondurur. Kar bulutunu nehrin üstüne getir, su buz köprü olsun!",
    "buz1_ipucu": "Kar bulutunu al, nehrin üstüne bırak. Sonra yeşil düğmeye bas.",
    "buz1_bitis": "Harika! Su dondu, buz köprü oldu. Ayıcık annesine kavuştu!",
    "buz2_giris": "Ayıcığın balığı buzun içinde kalmış! Nasıl çıkaracağız?",
    "buz2_ogret": "Sıcak, buzu eritir. Güneşi buzun yanına getir!",
    "buz2_ipucu": "Güneşi al, buzun yanına bırak. Buz erisin, balık çıksın. Sonra yeşil düğmeye bas.",
    "buz2_bitis": "Güneş buzu eritti, balık kurtuldu! Ayıcık çok mutlu!",
    "buz3_giris": "Ayıcık balık kovasına gitmek istiyor. Yamaçta su akıyor!",
    "buz3_ogret": "Soğuk suyu dondurur, buz da çok kaygandır! Hangisi lazım, bulut mu güneş mi?",
    "buz3_ipucu": "Akan suyu dondurmak için kar bulutunu yamacın üstüne bırak. Sonra yeşil düğmeye bas.",
    "buz3_bitis": "Çok güzel! Buz kaydırak oldu, ayıcık kayarak balıklara geldi!",
    "buz4_giris": "Eve gitmek için buz duvarı eritmeliyiz. Ama yanında kardan adam var!",
    "buz4_ogret": "Güneş kardan adamı da eritir! Gölgede kar erimez. Kardan adama şemsiye ver!",
    "buz4_ipucu": "Önce şemsiyeyi kardan adama ver, sonra güneşi buz duvarın yanına bırak.",
    "buz4_bitis": "Kardan adam şemsiyenin gölgesinde kaldı, buz duvar eridi! Çok güzel!",
    "buz5_giris": "Bugün Buz Köyü'nde şenlik var! Ayıcık eve gidecek.",
    "buz5_ogret": "Nehri bulutla dondur, duvarı güneşle erit, kardan adama şemsiye ver. Hepsini yapabilirsin!",
    "buz5_ipucu": "Bulutu nehre, güneşi duvarın yanına, şemsiyeyi kardan adama bırak. Sonra yeşil düğmeye bas.",
    "buz5_bitis": "Yaşasın! Buz Köyü'nde şenlik başladı, gökyüzü renk renk oldu!",
    "carpisma1_giris": "Zürafa, yeşil topun halıya gelmesini istiyor. Hangi topla itelim?",
    "carpisma1_ogret": "Ağır top, hafif topa çarpınca onu çok uzağa iter. Büyük topu yaya koy!",
    "carpisma1_ipucu": "Büyük topu yaya koy, sonra yeşil düğmeye bas. Büyük top ağırdır, yeşil topu uzağa iter.",
    "carpisma1_bitis": "Harika! Ağır top, yeşil topu halıya kadar itti.",
    "carpisma2_giris": "Bu sefer yeşil top çok ağır. Halıya azıcık yaklaşması yeter.",
    "carpisma2_ogret": "Hafif top, ağır topa çarpınca onu azıcık kıpırdatır. Küçük topu seç!",
    "carpisma2_ipucu": "Küçük topu yaya koy. Küçük top hafiftir, büyük topu azıcık iter.",
    "carpisma2_bitis": "Tam yerinde! Hafif top, ağır topu azıcık itti.",
    "carpisma3_giris": "Kaydıraktan top yuvarlanacak. Yeşil top halıya gitmeli.",
    "carpisma3_ogret": "Yüksekten gelen top hızlı olur, hızlı top daha uzağa iter. Topu en yüksek yere koy!",
    "carpisma3_ipucu": "Topu en yukarıdaki halkaya koy. Yüksekten yuvarlanan top daha hızlı gelir.",
    "carpisma3_bitis": "Süper! Yüksekten gelen top çok hızlıydı, yeşil topu uzağa itti.",
    "carpisma4_giris": "Zürafa zil sesini duymak istiyor. Beş top iplerde sallanıyor.",
    "carpisma4_ogret": "Soldaki topu çekip bırak. Çarpan top durur, en sağdaki top fırlar. Hareket öbür uca geçer!",
    "carpisma4_ipucu": "Soldaki kırmızı topu sola çek ve bırak. Sağdaki top zile çarpacak.",
    "carpisma4_bitis": "Çın çın! Zil çaldı. Hareket toplardan geçip öbür uca gitti.",
    "carpisma5_giris": "Son pist! Yeşil top büyük ve ağır. Halıya tam oturmalı.",
    "carpisma5_ogret": "Ağır top ve doğru yükseklik birlikte gerekir. Çok yüksekten bırakırsan top fazla uzağa gider.",
    "carpisma5_ipucu": "Büyük topu al, ortadaki halkaya koy. Ne çok yüksek olsun, ne çok alçak.",
    "carpisma5_bitis": "Muhteşem! Ağır top ve doğru yükseklik, yeşil topu tam halıya getirdi.",
    "elek1_giris": "Bak, ahtapotun kovasına iki küçük inci lazım.",
    "elek1_ogret": "Küçük inci, küçük delikten geçer. Büyük inci geçemez.",
    "elek1_ipucu": "Küçük incileri tepsiden al, eleğin üstüne bırak.",
    "elek1_bitis": "Harika! Küçük incilerin ikisi de deliklerden geçti. Büyük inci eleğin üstünde kaldı.",
    "elek2_giris": "İstiridye üç inci verecek. Hepsi ahtapotun kovasına gitsin.",
    "elek2_ogret": "Deliği büyük olan elek büyük inciyi de geçirir. Deliği küçük olan geçirmez.",
    "elek2_ipucu": "Deliği daha büyük olan eleği tak. Sonra yeşil düğmeye bas.",
    "elek2_bitis": "Bak, üç inci de geçti! Delik büyük olunca büyük inci de sığdı.",
    "elek3_giris": "Kovada kum ve taşlar var. Ahtapot sadece kum istiyor.",
    "elek3_ogret": "Elek kumu geçirir, taşları tutar.",
    "elek3_ipucu": "Eleği kum kovasının altına tak. Sonra yeşil düğmeye bas.",
    "elek3_bitis": "Vay, kum kovaya aktı, taşlar elekte kaldı! Ahtapot kum kalesi yaptı.",
    "elek4_giris": "Ahtapot incileri şişeye doldurmak istiyor. Ama şişenin ağzı çok dar.",
    "elek4_ogret": "Huninin ağzı geniştir, boynu dardır. Huni bütün incileri şişenin içine toplar.",
    "elek4_ipucu": "Huniyi şişenin ağzına tak. Sonra yeşil düğmeye bas.",
    "elek4_bitis": "Aferin! İncilerin hepsi huniden geçip şişeye girdi.",
    "elek5_giris": "Ahtapot uyuyor. Kum saati bitince uyanacak.",
    "elek5_ogret": "Kum, küçücük delikten azar azar akar. Kum akınca zaman geçer.",
    "elek5_ipucu": "Boynunda taş olmayan kum saatini masaya koy.",
    "elek5_bitis": "Kum bitti, zaman doldu! Ahtapot uyandı.",
    "elektrik1_giris": "Sincabın evi karanlık. Haydi, ampulü yakalım!",
    "elektrik1_ogret": "Tel yolu baştan sona tam olunca ampul yanar.",
    "elektrik1_ipucu": "Teli boşluğa koy.",
    "elektrik1_bitis": "Işık yandı! Sincap çok sevindi!",
    "elektrik2_giris": "Şimdi boşluğa bir kaşık koyacağız. Hangisi ışığı yakar?",
    "elektrik2_ogret": "Metal şeyler akımı geçirir, tahta şeyler geçirmez.",
    "elektrik2_ipucu": "Parlak metal kaşığı dene.",
    "elektrik2_bitis": "Metal kaşık akımı geçirdi, ışık yandı!",
    "elektrik3_giris": "Bak, yolda büyük bir düğme var.",
    "elektrik3_ogret": "Düğmeye basınca ışık yanar, bir daha basınca söner.",
    "elektrik3_ipucu": "Önce teli koy, sonra düğmeye bas.",
    "elektrik3_bitis": "Düğmeye bastın, ışık yandı!",
    "elektrik4_giris": "Sincabın pili uyuyor. Yerine hangi pil gelecek?",
    "elektrik4_ogret": "Işığın yanması için uyanık, dolu bir pil lazım.",
    "elektrik4_ipucu": "Gülen, renkli pili tak.",
    "elektrik4_bitis": "Pil uyandı, bütün lambalar yandı!",
    "elektrik5_giris": "Bütün kasaba karanlıkta kaldı. Işıkları birlikte yakalım!",
    "elektrik5_ogret": "Yolu metalle tamamla, sonra düğmeye bas.",
    "elektrik5_ipucu": "İki boşluğa da metal koy, sonra düğmeye bas.",
    "elektrik5_bitis": "Bütün kasaba aydınlandı! Sincap çok mutlu!",
    "makara1_giris": "Fok balık sandığını yukarı çıkarmak istiyor. Ama sandık çok ağır!",
    "makara1_ogret": "Bir ip makaradan geçince, aşağı çektikçe yük yukarı çıkar. Çekmesi de çok kolay olur.",
    "makara1_ipucu": "Makarayı vincin ucuna tak.",
    "makara1_bitis": "Bak, sandık kolayca yukarı çıktı! İçinden balıklar fırladı!",
    "makara2_giris": "Fok yüksek rıhtıma çıkıp balık yemek istiyor. Asansörü çalıştıralım!",
    "makara2_ogret": "Çarklar yan yana değince birbirini döndürür. Biri bir yöne dönerse, yanındaki ters yöne döner.",
    "makara2_ipucu": "Yeşil çarkı boşluğa tak.",
    "makara2_bitis": "Çarklar birbirini döndürdü. Asansör fokumuzu yukarı çıkardı!",
    "makara3_giris": "Vapuru karşı kıyıya götürelim. Fok kıyıda bekliyor!",
    "makara3_ogret": "Çarklar sırayla ters ters döner. Kürek çarkı doğru yöne dönünce vapur ileri gider.",
    "makara3_ipucu": "İki küçük çarkı yan yana tak.",
    "makara3_bitis": "İki küçük çark kürek çarkını doğru döndürdü. Vapur kıyıya vardı!",
    "makara4_giris": "Fok salıncakla uçup yıldızı yakalamak istiyor.",
    "makara4_ogret": "Küçük çark hızlı döner, büyük çark yavaş döner. Hızlı dönen salıncak yükseğe uçar.",
    "makara4_ipucu": "Küçük çarkı direğe tak.",
    "makara4_bitis": "Küçük çark hızlı döndü. Salıncak uçtu, fok yıldızı yakaladı!",
    "makara5_giris": "Kocaman sandığı gemiye yükleyeceğiz. Vinç bize yardım edecek!",
    "makara5_ogret": "Makara yükü yukarı kaldırır, çark da vinci döndürür. Çarkın boşluğa tam oturması gerekir.",
    "makara5_ipucu": "Önce makarayı tak, sonra küçük çarkı boşluğa koy.",
    "makara5_bitis": "Sandık gemiye yerleşti. Fok çok sevindi!",
    "muzik1_giris": "Ayıcık şarkı söylemek istiyor. Önce doğru sesi bulalım.",
    "muzik1_ogret": "Uzun çubuk kalın ses çıkarır. Kısa çubuk ince ses çıkarır. Dokunup dinle!",
    "muzik1_ipucu": "Balonda büyük bir nota var. Büyük nota kalın ses demek. Uzun çubuğu koy, sonra yeşil düğmeye bas.",
    "muzik1_bitis": "Harika! Kalın ses, uzun çubuktan çıktı.",
    "muzik2_giris": "Ayıcık davul çalacak. Balonundaki sıraya bak.",
    "muzik2_ogret": "Büyük davul kalın, bum diye çalar. Küçük davul ince, tık diye çalar.",
    "muzik2_ipucu": "Büyük nota için büyük davulu, küçük notalar için küçük davulları koy.",
    "muzik2_bitis": "Tık, bum, tık! Ayıcık çok güzel davul çaldı.",
    "muzik3_giris": "Ayıcığın uykusu geldi. Ama gong ve çan çalıp duruyor.",
    "muzik3_ogret": "Çalan şey titrer. Titreşim durunca ses de durur. Yumuşak keçeyi dokundur!",
    "muzik3_ipucu": "Keçeyi gonga ve küçük çana koy. Titremesi durunca ses de susar.",
    "muzik3_bitis": "Ses sustu, ayıcık uyudu. Tatlı rüyalar!",
    "muzik4_giris": "Ayıcık telli çalgısını çalacak. Ama telin sesi ayarsız.",
    "muzik4_ogret": "Gergin tel ince ses çıkarır. Gevşek tel kalın ses çıkarır. Düğmeye dokun, tel gerilsin!",
    "muzik4_ipucu": "Büyük düğmeye dokun. Tel gerildikçe ses incelir. Balondaki küçük nota gibi ince olsun.",
    "muzik4_bitis": "Çok güzel! Gergin tel ince ses çıkardı.",
    "muzik5_giris": "Orman konseri başlıyor! Ayıcığın şarkısı eksik kalmış.",
    "muzik5_ogret": "Notalara bak. Büyük nota uzun çubuk, küçük nota kısa çubuk. Boş yerleri doldur!",
    "muzik5_ipucu": "Boş yerlere kısa çubuk koy, sonra yeşil düğmeye bas.",
    "muzik5_bitis": "Bravo Feza! Bütün orman şarkıya katıldı.",
    "pinar1_giris": "Karga çok susamış. Ama kavanozdaki su çok aşağıda!",
    "pinar1_ogret": "Kavanoza taş atınca su yükselir.",
    "pinar1_ipucu": "Taşı al, kavanozun içine bırak.",
    "pinar1_bitis": "Su yükseldi, karga su içti! Taş atınca su yükselir.",
    "pinar2_giris": "Karga yine susamış. Bu sefer büyük taşlar ve küçük çakıllar var.",
    "pinar2_ogret": "Büyük taş suyu çok yükseltir, küçük çakıl azıcık yükseltir.",
    "pinar2_ipucu": "Büyük taşları kavanoza at.",
    "pinar2_bitis": "Büyük taşlar suyu çabucak yükseltti!",
    "pinar3_giris": "İki kap var. Biri geniş, biri ince. Karga ikisinden de içebilir.",
    "pinar3_ogret": "İnce kapta su çabuk yükselir, geniş kapta yavaş yükselir.",
    "pinar3_ipucu": "Taşları ince kaba at.",
    "pinar3_bitis": "İnce kapta su hemen yükseldi!",
    "pinar4_giris": "Bu iki kap boruyla birbirine bağlı. Karga ince kaptan içecek.",
    "pinar4_ogret": "Birbirine bağlı kaplarda su aynı yüksekliğe çıkar.",
    "pinar4_ipucu": "Taşları büyük kaba at, ince kapta da su yükselecek.",
    "pinar4_bitis": "Bak, iki kapta da su yükseldi!",
    "pinar5_giris": "Anne karga ile yavru karga susamış. Kapların hepsi boruyla bağlı.",
    "pinar5_ogret": "Su yükseldikçe önce anne karga, sonra yavru karga içebilir.",
    "pinar5_ipucu": "Büyük taşları en büyük kaba at.",
    "pinar5_bitis": "Anne karga da yavru karga da su içti. Kargalar çok mutlu!",
    "tohum1_giris": "Minik civciv güzel bir ayçiçeği istiyor. Tohum toprağın içinde uyuyor.",
    "tohum1_ogret": "Tohum su içince büyür.",
    "tohum1_ipucu": "Sulama kabını al, toprağa götür.",
    "tohum1_bitis": "Tohum su içti, ayçiçeği büyüdü! Civciv çok sevindi!",
    "tohum2_giris": "Civciv kırmızı bir domates istiyor. Ama bulut güneşi kapatmış.",
    "tohum2_ogret": "Bitki hem su ister, hem güneş ister.",
    "tohum2_ipucu": "Önce toprağı sula, sonra bulutu kenara götür.",
    "tohum2_bitis": "Güneş çıktı, domatesler büyüdü! Çok güzel!",
    "tohum3_giris": "Bu sefer sulama kabı yok. Yağmur bulutu su getirecek.",
    "tohum3_ogret": "Yağmur toprağı sular. Bulut gidince güneş görünür.",
    "tohum3_ipucu": "Bulutu tohumun üstüne götür, sonra kenara al.",
    "tohum3_bitis": "Yağmur yağdı, güneş çıktı, gökkuşağı geldi! Kocaman bir kabak büyüdü!",
    "tohum4_giris": "Civciv yüksekteki mısırlara çıkmak istiyor. Haydi, fasulye tohumu ekelim.",
    "tohum4_ogret": "Fasulye büyüyünce yaprakları merdiven olur.",
    "tohum4_ipucu": "Tohumu toprağa koy, sonra sula.",
    "tohum4_bitis": "Fasulye merdiveni büyüdü! Civciv mısırlara tırmandı!",
    "tohum5_giris": "Civciv annesinin yanına gitmek istiyor. Ama arada bir dere var.",
    "tohum5_ogret": "Tohum, su ve güneş bir araya gelince sarmaşık büyür, köprü olur.",
    "tohum5_ipucu": "Tohumu ek, sula, sonra bulutu kenara götür.",
    "tohum5_bitis": "Sarmaşık köprü oldu! Civciv annesine kavuştu!",
}

# İstekler dosyasının da üstüne yazılanlar (ör. final cümlesiyle üst üste tekrar olmasın)
# (10. bölüm artık final değil; 'final' cümlesi son bölümden — 20. — sonra söylenir)
SON_SOZ = {
}

# Söyleniş düzeltmeleri (yazım aynı kalır)
PRONOUNCE = [
    (r"\.\.\.", "."),
]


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
