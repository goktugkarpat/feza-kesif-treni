/* Feza'nın Keşif Treni — Tohum Çiftliği (sira 15, bölüm 71–75). YER TUTUCU (stub): ada ajanı bu dosyayı tamamen kendi koduyla değiştirir. PLAN100.md */
(function (global) {
  'use strict';
  global.ADALAR = global.ADALAR || [];
  global.ADALAR.push({
    id: 'tohum', sira: 15, ad: 'Tohum Çiftliği', renk: '#7ccf4a', yerTutucu: true,
    ikon: function (ctx, r) { ctx.beginPath(); ctx.arc(0, 0, r * 0.8, 0, Math.PI * 2); ctx.fillStyle = '#7ccf4a'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#2b4a6b'; ctx.stroke(); },
    arkaPlan: function (ctx, w, h) { ctx.fillStyle = '#e8f7ff'; ctx.fillRect(0, 0, w, h); },
    bolumler: [
      { adNo: 1, ad: 'Tohum Çiftliği 1', sesler: { giris: 'tohum1_giris', ogret: 'tohum1_ogret', ipucu: 'tohum1_ipucu', bitis: 'tohum1_bitis' }, yerGoster: true, ipucuSonra: 1 },
      { adNo: 2, ad: 'Tohum Çiftliği 2', sesler: { giris: 'tohum2_giris', ogret: 'tohum2_ogret', ipucu: 'tohum2_ipucu', bitis: 'tohum2_bitis' }, yerGoster: true, ipucuSonra: 1 },
      { adNo: 3, ad: 'Tohum Çiftliği 3', sesler: { giris: 'tohum3_giris', ogret: 'tohum3_ogret', ipucu: 'tohum3_ipucu', bitis: 'tohum3_bitis' }, yerGoster: false, ipucuSonra: 2 },
      { adNo: 4, ad: 'Tohum Çiftliği 4', sesler: { giris: 'tohum4_giris', ogret: 'tohum4_ogret', ipucu: 'tohum4_ipucu', bitis: 'tohum4_bitis' }, yerGoster: false, ipucuSonra: 2 },
      { adNo: 5, ad: 'Tohum Çiftliği 5', sesler: { giris: 'tohum5_giris', ogret: 'tohum5_ogret', ipucu: 'tohum5_ipucu', bitis: 'tohum5_bitis' }, yerGoster: false, ipucuSonra: 2 }
    ],
    baslat: function (adaNo, O) { O.tepsi([]); O.calistirVar(true); O.calistirHazir(true); return { n: adaNo }; },
    guncelle: function () {}, ciz: function () {}, dokun: function () {}, tepsidenAl: function () {},
    calistir: function (d, O) { O.kazandi(); }, sifirla: function () {}, oto: function (d, O) { O.calistirBas(); }, temizle: function () {}
  });
})(window);
