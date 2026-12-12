/* Feza'nın Keşif Treni — Ay İstasyonu (sira 20, bölüm 96–100). YER TUTUCU (stub): ada ajanı bu dosyayı tamamen kendi koduyla değiştirir. PLAN100.md */
(function (global) {
  'use strict';
  global.ADALAR = global.ADALAR || [];
  global.ADALAR.push({
    id: 'ay', sira: 20, ad: 'Ay İstasyonu', renk: '#6b7fd7', yerTutucu: true,
    ikon: function (ctx, r) { ctx.beginPath(); ctx.arc(0, 0, r * 0.8, 0, Math.PI * 2); ctx.fillStyle = '#6b7fd7'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#2b4a6b'; ctx.stroke(); },
    arkaPlan: function (ctx, w, h) { ctx.fillStyle = '#e8f7ff'; ctx.fillRect(0, 0, w, h); },
    bolumler: [
      { adNo: 1, ad: 'Ay İstasyonu 1', sesler: { giris: 'ay1_giris', ogret: 'ay1_ogret', ipucu: 'ay1_ipucu', bitis: 'ay1_bitis' }, yerGoster: true, ipucuSonra: 1 },
      { adNo: 2, ad: 'Ay İstasyonu 2', sesler: { giris: 'ay2_giris', ogret: 'ay2_ogret', ipucu: 'ay2_ipucu', bitis: 'ay2_bitis' }, yerGoster: true, ipucuSonra: 1 },
      { adNo: 3, ad: 'Ay İstasyonu 3', sesler: { giris: 'ay3_giris', ogret: 'ay3_ogret', ipucu: 'ay3_ipucu', bitis: 'ay3_bitis' }, yerGoster: false, ipucuSonra: 2 },
      { adNo: 4, ad: 'Ay İstasyonu 4', sesler: { giris: 'ay4_giris', ogret: 'ay4_ogret', ipucu: 'ay4_ipucu', bitis: 'ay4_bitis' }, yerGoster: false, ipucuSonra: 2 },
      { adNo: 5, ad: 'Ay İstasyonu 5', sesler: { giris: 'ay5_giris', ogret: 'ay5_ogret', ipucu: 'ay5_ipucu', bitis: 'ay5_bitis' }, yerGoster: false, ipucuSonra: 2 }
    ],
    baslat: function (adaNo, O) { O.tepsi([]); O.calistirVar(true); O.calistirHazir(true); return { n: adaNo }; },
    guncelle: function () {}, ciz: function () {}, dokun: function () {}, tepsidenAl: function () {},
    calistir: function (d, O) { O.kazandi(); }, sifirla: function () {}, oto: function (d, O) { O.calistirBas(); }, temizle: function () {}
  });
})(window);
