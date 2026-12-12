/* Feza'nın Keşif Treni — Elek Kumsalı (sira 13, bölüm 61–65). YER TUTUCU (stub): ada ajanı bu dosyayı tamamen kendi koduyla değiştirir. PLAN100.md */
(function (global) {
  'use strict';
  global.ADALAR = global.ADALAR || [];
  global.ADALAR.push({
    id: 'elek', sira: 13, ad: 'Elek Kumsalı', renk: '#f2c14e', yerTutucu: true,
    ikon: function (ctx, r) { ctx.beginPath(); ctx.arc(0, 0, r * 0.8, 0, Math.PI * 2); ctx.fillStyle = '#f2c14e'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#2b4a6b'; ctx.stroke(); },
    arkaPlan: function (ctx, w, h) { ctx.fillStyle = '#e8f7ff'; ctx.fillRect(0, 0, w, h); },
    bolumler: [
      { adNo: 1, ad: 'Elek Kumsalı 1', sesler: { giris: 'elek1_giris', ogret: 'elek1_ogret', ipucu: 'elek1_ipucu', bitis: 'elek1_bitis' }, yerGoster: true, ipucuSonra: 1 },
      { adNo: 2, ad: 'Elek Kumsalı 2', sesler: { giris: 'elek2_giris', ogret: 'elek2_ogret', ipucu: 'elek2_ipucu', bitis: 'elek2_bitis' }, yerGoster: true, ipucuSonra: 1 },
      { adNo: 3, ad: 'Elek Kumsalı 3', sesler: { giris: 'elek3_giris', ogret: 'elek3_ogret', ipucu: 'elek3_ipucu', bitis: 'elek3_bitis' }, yerGoster: false, ipucuSonra: 2 },
      { adNo: 4, ad: 'Elek Kumsalı 4', sesler: { giris: 'elek4_giris', ogret: 'elek4_ogret', ipucu: 'elek4_ipucu', bitis: 'elek4_bitis' }, yerGoster: false, ipucuSonra: 2 },
      { adNo: 5, ad: 'Elek Kumsalı 5', sesler: { giris: 'elek5_giris', ogret: 'elek5_ogret', ipucu: 'elek5_ipucu', bitis: 'elek5_bitis' }, yerGoster: false, ipucuSonra: 2 }
    ],
    baslat: function (adaNo, O) { O.tepsi([]); O.calistirVar(true); O.calistirHazir(true); return { n: adaNo }; },
    guncelle: function () {}, ciz: function () {}, dokun: function () {}, tepsidenAl: function () {},
    calistir: function (d, O) { O.kazandi(); }, sifirla: function () {}, oto: function (d, O) { O.calistirBas(); }, temizle: function () {}
  });
})(window);
