/* Feza'nın Keşif Treni — Balon Vadisi (sira 18, bölüm 86–90). YER TUTUCU (stub): ada ajanı bu dosyayı tamamen kendi koduyla değiştirir. PLAN100.md */
(function (global) {
  'use strict';
  global.ADALAR = global.ADALAR || [];
  global.ADALAR.push({
    id: 'balon', sira: 18, ad: 'Balon Vadisi', renk: '#ff8a5c', yerTutucu: true,
    ikon: function (ctx, r) { ctx.beginPath(); ctx.arc(0, 0, r * 0.8, 0, Math.PI * 2); ctx.fillStyle = '#ff8a5c'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#2b4a6b'; ctx.stroke(); },
    arkaPlan: function (ctx, w, h) { ctx.fillStyle = '#e8f7ff'; ctx.fillRect(0, 0, w, h); },
    bolumler: [
      { adNo: 1, ad: 'Balon Vadisi 1', sesler: { giris: 'balon1_giris', ogret: 'balon1_ogret', ipucu: 'balon1_ipucu', bitis: 'balon1_bitis' }, yerGoster: true, ipucuSonra: 1 },
      { adNo: 2, ad: 'Balon Vadisi 2', sesler: { giris: 'balon2_giris', ogret: 'balon2_ogret', ipucu: 'balon2_ipucu', bitis: 'balon2_bitis' }, yerGoster: true, ipucuSonra: 1 },
      { adNo: 3, ad: 'Balon Vadisi 3', sesler: { giris: 'balon3_giris', ogret: 'balon3_ogret', ipucu: 'balon3_ipucu', bitis: 'balon3_bitis' }, yerGoster: false, ipucuSonra: 2 },
      { adNo: 4, ad: 'Balon Vadisi 4', sesler: { giris: 'balon4_giris', ogret: 'balon4_ogret', ipucu: 'balon4_ipucu', bitis: 'balon4_bitis' }, yerGoster: false, ipucuSonra: 2 },
      { adNo: 5, ad: 'Balon Vadisi 5', sesler: { giris: 'balon5_giris', ogret: 'balon5_ogret', ipucu: 'balon5_ipucu', bitis: 'balon5_bitis' }, yerGoster: false, ipucuSonra: 2 }
    ],
    baslat: function (adaNo, O) { O.tepsi([]); O.calistirVar(true); O.calistirHazir(true); return { n: adaNo }; },
    guncelle: function () {}, ciz: function () {}, dokun: function () {}, tepsidenAl: function () {},
    calistir: function (d, O) { O.kazandi(); }, sifirla: function () {}, oto: function (d, O) { O.calistirBas(); }, temizle: function () {}
  });
})(window);
