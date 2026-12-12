/* Feza'nın Keşif Treni — Buz Köyü (sira 14, bölüm 66–70). YER TUTUCU (stub): ada ajanı bu dosyayı tamamen kendi koduyla değiştirir. PLAN100.md */
(function (global) {
  'use strict';
  global.ADALAR = global.ADALAR || [];
  global.ADALAR.push({
    id: 'buz', sira: 14, ad: 'Buz Köyü', renk: '#7cc6ee', yerTutucu: true,
    ikon: function (ctx, r) { ctx.beginPath(); ctx.arc(0, 0, r * 0.8, 0, Math.PI * 2); ctx.fillStyle = '#7cc6ee'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#2b4a6b'; ctx.stroke(); },
    arkaPlan: function (ctx, w, h) { ctx.fillStyle = '#e8f7ff'; ctx.fillRect(0, 0, w, h); },
    bolumler: [
      { adNo: 1, ad: 'Buz Köyü 1', sesler: { giris: 'buz1_giris', ogret: 'buz1_ogret', ipucu: 'buz1_ipucu', bitis: 'buz1_bitis' }, yerGoster: true, ipucuSonra: 1 },
      { adNo: 2, ad: 'Buz Köyü 2', sesler: { giris: 'buz2_giris', ogret: 'buz2_ogret', ipucu: 'buz2_ipucu', bitis: 'buz2_bitis' }, yerGoster: true, ipucuSonra: 1 },
      { adNo: 3, ad: 'Buz Köyü 3', sesler: { giris: 'buz3_giris', ogret: 'buz3_ogret', ipucu: 'buz3_ipucu', bitis: 'buz3_bitis' }, yerGoster: false, ipucuSonra: 2 },
      { adNo: 4, ad: 'Buz Köyü 4', sesler: { giris: 'buz4_giris', ogret: 'buz4_ogret', ipucu: 'buz4_ipucu', bitis: 'buz4_bitis' }, yerGoster: false, ipucuSonra: 2 },
      { adNo: 5, ad: 'Buz Köyü 5', sesler: { giris: 'buz5_giris', ogret: 'buz5_ogret', ipucu: 'buz5_ipucu', bitis: 'buz5_bitis' }, yerGoster: false, ipucuSonra: 2 }
    ],
    baslat: function (adaNo, O) { O.tepsi([]); O.calistirVar(true); O.calistirHazir(true); return { n: adaNo }; },
    guncelle: function () {}, ciz: function () {}, dokun: function () {}, tepsidenAl: function () {},
    calistir: function (d, O) { O.kazandi(); }, sifirla: function () {}, oto: function (d, O) { O.calistirBas(); }, temizle: function () {}
  });
})(window);
