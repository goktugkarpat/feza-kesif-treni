/* Feza'nın Keşif Treni — Karga Pınarı (sira 17, bölüm 81–85). YER TUTUCU (stub): ada ajanı bu dosyayı tamamen kendi koduyla değiştirir. PLAN100.md */
(function (global) {
  'use strict';
  global.ADALAR = global.ADALAR || [];
  global.ADALAR.push({
    id: 'pinar', sira: 17, ad: 'Karga Pınarı', renk: '#2ec4b6', yerTutucu: true,
    ikon: function (ctx, r) { ctx.beginPath(); ctx.arc(0, 0, r * 0.8, 0, Math.PI * 2); ctx.fillStyle = '#2ec4b6'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#2b4a6b'; ctx.stroke(); },
    arkaPlan: function (ctx, w, h) { ctx.fillStyle = '#e8f7ff'; ctx.fillRect(0, 0, w, h); },
    bolumler: [
      { adNo: 1, ad: 'Karga Pınarı 1', sesler: { giris: 'pinar1_giris', ogret: 'pinar1_ogret', ipucu: 'pinar1_ipucu', bitis: 'pinar1_bitis' }, yerGoster: true, ipucuSonra: 1 },
      { adNo: 2, ad: 'Karga Pınarı 2', sesler: { giris: 'pinar2_giris', ogret: 'pinar2_ogret', ipucu: 'pinar2_ipucu', bitis: 'pinar2_bitis' }, yerGoster: true, ipucuSonra: 1 },
      { adNo: 3, ad: 'Karga Pınarı 3', sesler: { giris: 'pinar3_giris', ogret: 'pinar3_ogret', ipucu: 'pinar3_ipucu', bitis: 'pinar3_bitis' }, yerGoster: false, ipucuSonra: 2 },
      { adNo: 4, ad: 'Karga Pınarı 4', sesler: { giris: 'pinar4_giris', ogret: 'pinar4_ogret', ipucu: 'pinar4_ipucu', bitis: 'pinar4_bitis' }, yerGoster: false, ipucuSonra: 2 },
      { adNo: 5, ad: 'Karga Pınarı 5', sesler: { giris: 'pinar5_giris', ogret: 'pinar5_ogret', ipucu: 'pinar5_ipucu', bitis: 'pinar5_bitis' }, yerGoster: false, ipucuSonra: 2 }
    ],
    baslat: function (adaNo, O) { O.tepsi([]); O.calistirVar(true); O.calistirHazir(true); return { n: adaNo }; },
    guncelle: function () {}, ciz: function () {}, dokun: function () {}, tepsidenAl: function () {},
    calistir: function (d, O) { O.kazandi(); }, sifirla: function () {}, oto: function (d, O) { O.calistirBas(); }, temizle: function () {}
  });
})(window);
