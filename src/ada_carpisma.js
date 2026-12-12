/* Feza'nın Keşif Treni — Top Pisti (sira 19, bölüm 91–95). YER TUTUCU (stub): ada ajanı bu dosyayı tamamen kendi koduyla değiştirir. PLAN100.md */
(function (global) {
  'use strict';
  global.ADALAR = global.ADALAR || [];
  global.ADALAR.push({
    id: 'carpisma', sira: 19, ad: 'Top Pisti', renk: '#8c6cf0', yerTutucu: true,
    ikon: function (ctx, r) { ctx.beginPath(); ctx.arc(0, 0, r * 0.8, 0, Math.PI * 2); ctx.fillStyle = '#8c6cf0'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#2b4a6b'; ctx.stroke(); },
    arkaPlan: function (ctx, w, h) { ctx.fillStyle = '#e8f7ff'; ctx.fillRect(0, 0, w, h); },
    bolumler: [
      { adNo: 1, ad: 'Top Pisti 1', sesler: { giris: 'carpisma1_giris', ogret: 'carpisma1_ogret', ipucu: 'carpisma1_ipucu', bitis: 'carpisma1_bitis' }, yerGoster: true, ipucuSonra: 1 },
      { adNo: 2, ad: 'Top Pisti 2', sesler: { giris: 'carpisma2_giris', ogret: 'carpisma2_ogret', ipucu: 'carpisma2_ipucu', bitis: 'carpisma2_bitis' }, yerGoster: true, ipucuSonra: 1 },
      { adNo: 3, ad: 'Top Pisti 3', sesler: { giris: 'carpisma3_giris', ogret: 'carpisma3_ogret', ipucu: 'carpisma3_ipucu', bitis: 'carpisma3_bitis' }, yerGoster: false, ipucuSonra: 2 },
      { adNo: 4, ad: 'Top Pisti 4', sesler: { giris: 'carpisma4_giris', ogret: 'carpisma4_ogret', ipucu: 'carpisma4_ipucu', bitis: 'carpisma4_bitis' }, yerGoster: false, ipucuSonra: 2 },
      { adNo: 5, ad: 'Top Pisti 5', sesler: { giris: 'carpisma5_giris', ogret: 'carpisma5_ogret', ipucu: 'carpisma5_ipucu', bitis: 'carpisma5_bitis' }, yerGoster: false, ipucuSonra: 2 }
    ],
    baslat: function (adaNo, O) { O.tepsi([]); O.calistirVar(true); O.calistirHazir(true); return { n: adaNo }; },
    guncelle: function () {}, ciz: function () {}, dokun: function () {}, tepsidenAl: function () {},
    calistir: function (d, O) { O.kazandi(); }, sifirla: function () {}, oto: function (d, O) { O.calistirBas(); }, temizle: function () {}
  });
})(window);
