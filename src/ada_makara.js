/* Feza'nın Keşif Treni — Makara Limanı (sira 12, bölüm 56–60). YER TUTUCU (stub): ada ajanı bu dosyayı tamamen kendi koduyla değiştirir. PLAN100.md */
(function (global) {
  'use strict';
  global.ADALAR = global.ADALAR || [];
  global.ADALAR.push({
    id: 'makara', sira: 12, ad: 'Makara Limanı', renk: '#3d8fd9', yerTutucu: true,
    ikon: function (ctx, r) { ctx.beginPath(); ctx.arc(0, 0, r * 0.8, 0, Math.PI * 2); ctx.fillStyle = '#3d8fd9'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#2b4a6b'; ctx.stroke(); },
    arkaPlan: function (ctx, w, h) { ctx.fillStyle = '#e8f7ff'; ctx.fillRect(0, 0, w, h); },
    bolumler: [
      { adNo: 1, ad: 'Makara Limanı 1', sesler: { giris: 'makara1_giris', ogret: 'makara1_ogret', ipucu: 'makara1_ipucu', bitis: 'makara1_bitis' }, yerGoster: true, ipucuSonra: 1 },
      { adNo: 2, ad: 'Makara Limanı 2', sesler: { giris: 'makara2_giris', ogret: 'makara2_ogret', ipucu: 'makara2_ipucu', bitis: 'makara2_bitis' }, yerGoster: true, ipucuSonra: 1 },
      { adNo: 3, ad: 'Makara Limanı 3', sesler: { giris: 'makara3_giris', ogret: 'makara3_ogret', ipucu: 'makara3_ipucu', bitis: 'makara3_bitis' }, yerGoster: false, ipucuSonra: 2 },
      { adNo: 4, ad: 'Makara Limanı 4', sesler: { giris: 'makara4_giris', ogret: 'makara4_ogret', ipucu: 'makara4_ipucu', bitis: 'makara4_bitis' }, yerGoster: false, ipucuSonra: 2 },
      { adNo: 5, ad: 'Makara Limanı 5', sesler: { giris: 'makara5_giris', ogret: 'makara5_ogret', ipucu: 'makara5_ipucu', bitis: 'makara5_bitis' }, yerGoster: false, ipucuSonra: 2 }
    ],
    baslat: function (adaNo, O) { O.tepsi([]); O.calistirVar(true); O.calistirHazir(true); return { n: adaNo }; },
    guncelle: function () {}, ciz: function () {}, dokun: function () {}, tepsidenAl: function () {},
    calistir: function (d, O) { O.kazandi(); }, sifirla: function () {}, oto: function (d, O) { O.calistirBas(); }, temizle: function () {}
  });
})(window);
