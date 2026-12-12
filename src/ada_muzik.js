/* Feza'nın Keşif Treni — Müzik Ormanı (sira 11, bölüm 51–55). YER TUTUCU (stub): ada ajanı bu dosyayı tamamen kendi koduyla değiştirir. PLAN100.md */
(function (global) {
  'use strict';
  global.ADALAR = global.ADALAR || [];
  global.ADALAR.push({
    id: 'muzik', sira: 11, ad: 'Müzik Ormanı', renk: '#5bbf6a', yerTutucu: true,
    ikon: function (ctx, r) { ctx.beginPath(); ctx.arc(0, 0, r * 0.8, 0, Math.PI * 2); ctx.fillStyle = '#5bbf6a'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#2b4a6b'; ctx.stroke(); },
    arkaPlan: function (ctx, w, h) { ctx.fillStyle = '#e8f7ff'; ctx.fillRect(0, 0, w, h); },
    bolumler: [
      { adNo: 1, ad: 'Müzik Ormanı 1', sesler: { giris: 'muzik1_giris', ogret: 'muzik1_ogret', ipucu: 'muzik1_ipucu', bitis: 'muzik1_bitis' }, yerGoster: true, ipucuSonra: 1 },
      { adNo: 2, ad: 'Müzik Ormanı 2', sesler: { giris: 'muzik2_giris', ogret: 'muzik2_ogret', ipucu: 'muzik2_ipucu', bitis: 'muzik2_bitis' }, yerGoster: true, ipucuSonra: 1 },
      { adNo: 3, ad: 'Müzik Ormanı 3', sesler: { giris: 'muzik3_giris', ogret: 'muzik3_ogret', ipucu: 'muzik3_ipucu', bitis: 'muzik3_bitis' }, yerGoster: false, ipucuSonra: 2 },
      { adNo: 4, ad: 'Müzik Ormanı 4', sesler: { giris: 'muzik4_giris', ogret: 'muzik4_ogret', ipucu: 'muzik4_ipucu', bitis: 'muzik4_bitis' }, yerGoster: false, ipucuSonra: 2 },
      { adNo: 5, ad: 'Müzik Ormanı 5', sesler: { giris: 'muzik5_giris', ogret: 'muzik5_ogret', ipucu: 'muzik5_ipucu', bitis: 'muzik5_bitis' }, yerGoster: false, ipucuSonra: 2 }
    ],
    baslat: function (adaNo, O) { O.tepsi([]); O.calistirVar(true); O.calistirHazir(true); return { n: adaNo }; },
    guncelle: function () {}, ciz: function () {}, dokun: function () {}, tepsidenAl: function () {},
    calistir: function (d, O) { O.kazandi(); }, sifirla: function () {}, oto: function (d, O) { O.calistirBas(); }, temizle: function () {}
  });
})(window);
