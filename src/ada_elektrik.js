/* Feza'nın Keşif Treni — Ampul Kasabası (sira 16, bölüm 76–80). YER TUTUCU (stub): ada ajanı bu dosyayı tamamen kendi koduyla değiştirir. PLAN100.md */
(function (global) {
  'use strict';
  global.ADALAR = global.ADALAR || [];
  global.ADALAR.push({
    id: 'elektrik', sira: 16, ad: 'Ampul Kasabası', renk: '#ffcf3a', yerTutucu: true,
    ikon: function (ctx, r) { ctx.beginPath(); ctx.arc(0, 0, r * 0.8, 0, Math.PI * 2); ctx.fillStyle = '#ffcf3a'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#2b4a6b'; ctx.stroke(); },
    arkaPlan: function (ctx, w, h) { ctx.fillStyle = '#e8f7ff'; ctx.fillRect(0, 0, w, h); },
    bolumler: [
      { adNo: 1, ad: 'Ampul Kasabası 1', sesler: { giris: 'elektrik1_giris', ogret: 'elektrik1_ogret', ipucu: 'elektrik1_ipucu', bitis: 'elektrik1_bitis' }, yerGoster: true, ipucuSonra: 1 },
      { adNo: 2, ad: 'Ampul Kasabası 2', sesler: { giris: 'elektrik2_giris', ogret: 'elektrik2_ogret', ipucu: 'elektrik2_ipucu', bitis: 'elektrik2_bitis' }, yerGoster: true, ipucuSonra: 1 },
      { adNo: 3, ad: 'Ampul Kasabası 3', sesler: { giris: 'elektrik3_giris', ogret: 'elektrik3_ogret', ipucu: 'elektrik3_ipucu', bitis: 'elektrik3_bitis' }, yerGoster: false, ipucuSonra: 2 },
      { adNo: 4, ad: 'Ampul Kasabası 4', sesler: { giris: 'elektrik4_giris', ogret: 'elektrik4_ogret', ipucu: 'elektrik4_ipucu', bitis: 'elektrik4_bitis' }, yerGoster: false, ipucuSonra: 2 },
      { adNo: 5, ad: 'Ampul Kasabası 5', sesler: { giris: 'elektrik5_giris', ogret: 'elektrik5_ogret', ipucu: 'elektrik5_ipucu', bitis: 'elektrik5_bitis' }, yerGoster: false, ipucuSonra: 2 }
    ],
    baslat: function (adaNo, O) { O.tepsi([]); O.calistirVar(true); O.calistirHazir(true); return { n: adaNo }; },
    guncelle: function () {}, ciz: function () {}, dokun: function () {}, tepsidenAl: function () {},
    calistir: function (d, O) { O.kazandi(); }, sifirla: function () {}, oto: function (d, O) { O.calistirBas(); }, temizle: function () {}
  });
})(window);
