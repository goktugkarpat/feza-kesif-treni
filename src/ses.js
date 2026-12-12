/* Keşif Treni — SES (efekt sentezi + anlatıcı). Sözleşme: SPEC.md (EKLER: SES imzaları)
   SES.ac()                    ilk dokunuşta (iOS kilidini açar; kendisi de ilk dokunuşu dinler)
   SES.efekt(ad, guc)          efekt (= SES.cal); guc 0..1. Tek atım: 'duduk' (tren düdüğü), 'puf', 'plop', 'sicrama', 'terazi', 'denge',
                               'miknatis' (çıt), 'buz' (kayma), 'isik' (tıng), 'can' (kazanma çanı), 'vagon', 'zil', 'tik', 'tok', 'carp',
                               'al', 'birak', 'yapis', 'su', 'yay', 'kazandi', 'hoppala', 'calistir'.
                               Döngü (çağrıldıkça sürer, ~0,4 sn çağrılmazsa söner, guc 0 → hemen sus): 'tekerlek' (tren tıkırtısı, guc = hız),
                               'ruzgar' (hışırtı, guc = şiddet), 'yuvarlan', 'pervane', 'bant'.
   SES.soyle(anahtar, bitince) anlatıcı: sesler/<anahtar>.mp3 (= SES.konus); aynı anda tek konuşma. 'hoppala','calistir','ovgu' → rastgele varyasyon
   SES.ovgu()                  övgü ARA SIRA (sıklık burada denetlenir); konuştuysa true
   SES.durdur()                döngü seslerini sustur; SES.sus() anlatıcıyı keser; SES.konusuyor(); SES.sessiz
   Anlatıcı sırası: _giris / hosgeldin / final / ada_* / harita her şeyi keser; ogret/ipucu/bitis birbirini kesmez (sıraya girer);
   hoppala/calistir/ovgu önemli cümle sürerken söylenmez.
   OLAY 'hoppala' ve 'kazandi' (+ 'calisti','bolumBasladi','bitti') dinlenir: Hoppala sesi + cümlesi, kazanma çanı + ara sıra övgü, 100. bölümde (OYUN.toplam() varsa o) büyük final.
   SES.muzik(ad)               arka plan müziği: 20 ada kimliği ('gol'…'renk','muzik','makara','elek','buz','tohum','elektrik','pinar','balon','carpisma','ay'), 'harita','final'; boş → yumuşakça kapat.
   SES.nota(yukseklik 0..1, guc, tini)  ince-kalın nota: tini 'ksilofon'|'davul'|'tel'|'zil'; yukseklik 0 = kalın/büyük, 1 = ince/küçük (pentatonik, iki oktav).
                               Olaylardan kendiliğinden seçilir (bolumBasladi → adaya göre, harita, bitti → final). İlk dokunuştan önce çalmaz.
   SES.muzikKis(sn)            müziği sn sn (vars. 1,5) ek kıs; anlatıcı konuşurken zaten otomatik kısılır
   ?sessiz → AudioContext ve <audio> KESİNLİKLE açılmaz; her şey sessizce geçer. */
(function (global) {
  'use strict';
  var MF = global.MF || {};
  var bay = MF.bayrak || {};
  var SESSIZ = !!bay.sessiz || /[?&]sessiz(=|&|$)/.test((global.location && global.location.search) || '');
  function hata(k, e) { try { MF.hata ? MF.hata('ses ' + k, e) : console.warn(k, e); } catch (x) {} }

  var VARYANT = { calistir: 2, hoppala: 3, ovgu: 6, varis: 2 };
  var SES = global.SES = global.SES || {};
  SES.sessiz = SESSIZ;
  SES.VARYANT = VARYANT;

  if (SESSIZ) {
    var bos = function () { return false; };
    SES.ac = bos; SES.cal = bos; SES.efekt = bos; SES.soyle = function (a, f) { if (typeof f === 'function') { try { setTimeout(f, 0); } catch (e) {} } return false; }; SES.yuvarlan = bos; SES.konus = function (a, f) { if (typeof f === 'function') { try { setTimeout(f, 0); } catch (e) {} } return false; };
    SES.ovgu = bos; SES.parcaAdi = bos; SES.sus = bos; SES.konusuyor = bos; SES.durdur = bos; SES.muzik = bos; SES.muzikKis = bos; SES.muzikAdi = bos; SES.nota = bos;
    return;
  }

  /* ---------------- Web Audio ---------------- */
  var ctx = null, ana = null, efektBus = null, gurultu = null;
  var yuv = null; // yuvarlanma döngüsü
  function kur() {
    if (ctx) return ctx;
    var AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
      // zincir: efektBus → yumuşatıcı alçak geçiren → sıkıştırıcı → ana → hoparlör (tiz ve sert olmasın)
      ana = ctx.createGain(); ana.gain.value = 0.85;
      var komp = ctx.createDynamicsCompressor();
      komp.threshold.value = -18; komp.knee.value = 12; komp.ratio.value = 4; komp.attack.value = 0.004; komp.release.value = 0.2;
      var yumus = ctx.createBiquadFilter(); yumus.type = 'lowpass'; yumus.frequency.value = 7000; yumus.Q.value = 0.5;
      efektBus = ctx.createGain(); efektBus.gain.value = 0.9;
      efektBus.connect(yumus); yumus.connect(komp); komp.connect(ana); ana.connect(ctx.destination);
      // ortak beyaz gürültü (1 sn)
      var n = ctx.sampleRate | 0, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      gurultu = b;
    } catch (e) { hata('kur', e); ctx = null; }
    return ctx;
  }
  var testCtx = false; // yalnız çevrimdışı ölçüm düzeneği
  function hazir() { return ctx && (testCtx || ctx.state === 'running'); }

  // yardımcılar
  function kazanc(v, hedef) { var g = ctx.createGain(); g.gain.value = v == null ? 1 : v; g.connect(hedef || efektBus); return g; }
  function zarf(g, t, atak, tepe, sonum) { // üstel sönümlü zarf
    var p = g.gain; p.cancelScheduledValues(t); p.setValueAtTime(0.0001, t);
    p.linearRampToValueAtTime(tepe, t + atak);
    p.setTargetAtTime(0.0001, t + atak, sonum / 4);
  }
  function osc(tip, f, t, sure, hedef) {
    var o = ctx.createOscillator(); o.type = tip; o.frequency.setValueAtTime(f, t);
    o.connect(hedef); o.start(t); o.stop(t + sure + 0.05); return o;
  }
  function gurultuKaynak(t, sure, hedef, oran) {
    var s = ctx.createBufferSource(); s.buffer = gurultu; s.loop = true;
    if (oran) s.playbackRate.value = oran;
    s.connect(hedef); s.start(t, Math.random() * 0.5); s.stop(t + sure + 0.05); return s;
  }
  function filtre(tip, f, q, hedef) { var b = ctx.createBiquadFilter(); b.type = tip; b.frequency.value = f; b.Q.value = q || 0.7; b.connect(hedef); return b; }
  function oynat(f) { return f * (0.94 + Math.random() * 0.12); }

  /* ---- tek tek sesler ---- */
  // tahta "tok": kısa sinüs + ikinci kısmi + bant geçiren gürültü vuruşu
  function tahtaTok(t, temel, guc, uzun) {
    var v = 0.18 + 0.42 * guc, s = uzun || 0.12;
    var g = kazanc(0); zarf(g, t, 0.002, v, s);
    var o = osc('sine', temel, t, s * 2, g); o.frequency.exponentialRampToValueAtTime(temel * 0.82, t + s);
    var g2 = kazanc(0); zarf(g2, t, 0.001, v * 0.45, s * 0.5);
    osc('sine', temel * 2.76, t, s, g2);
    var g3 = kazanc(0); zarf(g3, t, 0.001, v * 0.5, 0.03);
    gurultuKaynak(t, 0.06, filtre('bandpass', temel * 2.2, 1.6, g3));
  }
  function tik(t, guc, f) {
    var g = kazanc(0); zarf(g, t, 0.001, 0.12 + 0.2 * guc, 0.035);
    osc('triangle', f || 1500, t, 0.06, filtre('lowpass', 3200, 0.7, g));
    var g2 = kazanc(0); zarf(g2, t, 0.001, 0.1 * (0.5 + guc), 0.015);
    gurultuKaynak(t, 0.03, filtre('bandpass', 2600, 2, g2));
  }
  function pop(t, f1, f2, sure, v) { // yumuşak "pup"
    var g = kazanc(0); zarf(g, t, 0.006, v, sure);
    var o = osc('sine', f1, t, sure * 1.5, g); o.frequency.exponentialRampToValueAtTime(f2, t + sure * 0.8);
  }
  function zil(t, guc, taban) { // pirinç zil: çan benzeri uyumsuz kısmiler, uzun sönüm, hafif vuru
    var f = taban || 740, v = 0.16 + 0.22 * guc;
    var kismi = [[0.5, 1.0, 3.2], [1.0, 1.0, 2.6], [1.19, 0.55, 2.0], [1.5, 0.45, 1.7], [2.0, 0.42, 1.4], [2.74, 0.22, 0.9], [3.76, 0.14, 0.6], [5.4, 0.07, 0.35]];
    var cik = kazanc(1);
    // çok hafif "ding-ding" titreşimi (tremolo)
    var trem = ctx.createOscillator(), tg = ctx.createGain(); trem.frequency.value = 5.5; tg.gain.value = 0.12;
    trem.connect(tg); tg.connect(cik.gain); trem.start(t); trem.stop(t + 3.6);
    for (var i = 0; i < kismi.length; i++) {
      var k = kismi[i], g = ctx.createGain(); g.connect(cik);
      zarf(g, t, 0.003, v * k[1] / 2.2, k[2]);
      osc('sine', f * k[0], t, k[2] * 1.3, g);
      osc('sine', f * k[0] * 1.003 + 0.7, t, k[2] * 1.3, g); // hafif vuru
    }
    var gv = kazanc(0); zarf(gv, t, 0.001, 0.12 * guc + 0.05, 0.02); // çekiç vuruşu
    gurultuKaynak(t, 0.03, filtre('bandpass', 3000, 1.2, gv));
  }
  function damla(t, v) { // su kabarcığı: yükselen sinüs
    var f0 = 380 + Math.random() * 380, s = 0.05 + Math.random() * 0.04;
    var g = kazanc(0); zarf(g, t, 0.004, v, s);
    var o = osc('sine', f0, t, s * 2, g); o.frequency.exponentialRampToValueAtTime(f0 * (2.2 + Math.random()), t + s);
  }
  function su(t, guc) {
    var n = 2 + Math.round(guc * 3), v = 0.1 + 0.16 * guc;
    for (var i = 0; i < n; i++) damla(t + i * (0.03 + Math.random() * 0.05), v * (1 - i * 0.12));
    var g = kazanc(0); zarf(g, t, 0.01, 0.05 + 0.06 * guc, 0.14); // şıpırtı hışırtısı
    gurultuKaynak(t, 0.2, filtre('bandpass', 1400, 1.0, g));
  }
  function yay(t, guc) { // "boing": FM vibratolu, yükselip inen üçgen dalga
    var s = 0.55, v = 0.14 + 0.2 * guc, f = oynat(170);
    var g = kazanc(0); zarf(g, t, 0.004, v, s);
    var o = osc('triangle', f, t, s, filtre('lowpass', 1800, 0.8, g));
    o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * 1.9, t + 0.09); o.frequency.exponentialRampToValueAtTime(f * 1.35, t + s);
    var lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 13; lg.gain.setValueAtTime(f * 0.35, t); lg.gain.exponentialRampToValueAtTime(2, t + s);
    lfo.connect(lg); lg.connect(o.frequency); lfo.start(t); lfo.stop(t + s + 0.05);
    tahtaTok(t, 260, guc * 0.5, 0.06);
  }
  function kaldirac(t, guc) { // tahta gıcırtısı: düzensiz titreşen testere dalga, bant geçiren
    var s = 0.32 + 0.2 * guc, v = 0.035 + 0.05 * guc;
    var g = kazanc(0); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.05); g.gain.setValueAtTime(v, t + s * 0.7); g.gain.linearRampToValueAtTime(0.0001, t + s);
    var bp = filtre('bandpass', 1100, 3.5, g);
    var f = oynat(95), o = osc('sawtooth', f, t, s, bp);
    o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * 1.45, t + s);
    var lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.type = 'square'; lfo.frequency.value = 23; lg.gain.value = f * 0.25;
    lfo.connect(lg); lg.connect(o.frequency); lfo.start(t); lfo.stop(t + s + 0.05);
    tahtaTok(t + s * 0.9, 330, guc * 0.25, 0.08);
  }
  function calistir(t) { // dişli kurma tıkları (hızlanan) + "vın"
    var z = 0, aralik = 0.085;
    for (var i = 0; i < 7; i++) { tik(t + z, 0.4, 1100 + i * 60); z += aralik; aralik *= 0.86; }
    var tv = t + z + 0.02, s = 0.7;
    var g = kazanc(0); g.gain.setValueAtTime(0.0001, tv); g.gain.linearRampToValueAtTime(0.16, tv + 0.12); g.gain.setTargetAtTime(0.0001, tv + 0.35, 0.12);
    var lp = filtre('lowpass', 600, 1.2, g);
    lp.frequency.setValueAtTime(500, tv); lp.frequency.exponentialRampToValueAtTime(1800, tv + 0.35);
    var o = osc('sawtooth', 110, tv, s, lp); o.frequency.exponentialRampToValueAtTime(420, tv + 0.4);
    var o2 = osc('triangle', 220, tv, s, g); o2.frequency.exponentialRampToValueAtTime(840, tv + 0.4);
  }
  function nota(t, f, s, v, tip) { // marimba/çelesta benzeri yumuşak nota
    var g = kazanc(0); zarf(g, t, 0.004, v, s);
    osc(tip || 'sine', f, t, s * 1.4, g);
    var g2 = kazanc(0); zarf(g2, t, 0.002, v * 0.3, s * 0.3);
    osc('sine', f * 4, t, s * 0.5, g2);
  }
  function kazandi(t) { // neşeli kısa ezgi: Do Mi Sol Do' + akor + ışıltı
    var C5 = 523.25, E5 = 659.25, G5 = 783.99, C6 = 1046.5, A5 = 880;
    var ez = [[0, C5], [0.13, E5], [0.26, G5], [0.39, A5], [0.52, G5], [0.68, C6]];
    for (var i = 0; i < ez.length; i++) nota(t + ez[i][0], ez[i][1], 0.35, 0.16);
    var ta = t + 0.68;
    [C5, E5, G5].forEach(function (f) { nota(ta, f, 1.2, 0.07, 'triangle'); });
    for (var j = 0; j < 6; j++) nota(ta + 0.15 + j * 0.07, C6 * [2, 2.5, 3, 2.5, 3, 4][j] / 2, 0.25, 0.035);
  }
  function hoppala(t) { // komik yumuşak "puf" + aşağı kayan "fiyuuv"
    var g = kazanc(0); zarf(g, t, 0.02, 0.13, 0.22);
    var lp = filtre('lowpass', 900, 0.7, g); lp.frequency.setValueAtTime(1200, t); lp.frequency.exponentialRampToValueAtTime(250, t + 0.3);
    gurultuKaynak(t, 0.35, lp);
    var t2 = t + 0.08, g2 = kazanc(0);
    g2.gain.setValueAtTime(0.0001, t2); g2.gain.linearRampToValueAtTime(0.1, t2 + 0.04); g2.gain.setTargetAtTime(0.0001, t2 + 0.45, 0.08);
    var o = osc('sine', 620, t2, 0.7, g2); o.frequency.exponentialRampToValueAtTime(240, t2 + 0.55);
    var lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 7; lg.gain.value = 18;
    lfo.connect(lg); lg.connect(o.frequency); lfo.start(t2); lfo.stop(t2 + 0.7);
  }
  function carp(t, guc) { // genel çarpma: alçak tahta "küt"
    tahtaTok(t, oynat(210 + 120 * guc), guc, 0.1);
    var g = kazanc(0); zarf(g, t, 0.002, 0.1 + 0.2 * guc, 0.08);
    var o = osc('sine', 110, t, 0.2, g); o.frequency.exponentialRampToValueAtTime(60, t + 0.12);
  }

  // kutu: ağır tahta sandık "tok" + kısa sürtünme (gürültü, alçak geçiren, kayan)
  function kutu(t, guc) {
    tahtaTok(t, oynat(150 + 70 * guc), Math.min(1, 0.5 + 0.6 * guc), 0.16);
    var g = kazanc(0); zarf(g, t, 0.003, 0.14 + 0.18 * guc, 0.11);
    var o = osc('sine', 82, t, 0.3, g); o.frequency.exponentialRampToValueAtTime(48, t + 0.2);
    var gs = kazanc(0), ts = t + 0.03, sure = 0.16 + 0.14 * guc;
    gs.gain.setValueAtTime(0.0001, ts); gs.gain.linearRampToValueAtTime(0.05 + 0.07 * guc, ts + 0.03);
    gs.gain.setTargetAtTime(0.0001, ts + sure * 0.6, sure * 0.25);
    var bp = filtre('bandpass', 700, 1.2, gs);
    bp.frequency.setValueAtTime(900, ts); bp.frequency.exponentialRampToValueAtTime(380, ts + sure);
    gurultuKaynak(ts, sure + 0.2, bp, 0.6);
  }

  // pervane: yumuşak vızıltı döngüsü (çağrıldıkça açık kalır, çağrılmazsa yavaşça söner)
  var perv = null;
  function pervKur() {
    if (perv || !ctx) return;
    var g = ctx.createGain(); g.gain.value = 0; g.connect(efektBus);
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = 0.5; lp.connect(g);
    var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 600; bp.Q.value = 0.8;
    var ng = ctx.createGain(); ng.gain.value = 0.7; bp.connect(ng); ng.connect(lp);
    var s = ctx.createBufferSource(); s.buffer = gurultu; s.loop = true; s.connect(bp); s.start();
    var o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = 95; var og = ctx.createGain(); og.gain.value = 0.18; o.connect(og); og.connect(lp); o.start();
    // kanat "vuv vuv" titreşimi
    var am = ctx.createOscillator(), amg = ctx.createGain(); am.frequency.value = 9; amg.gain.value = 0; am.connect(amg); amg.connect(g.gain); am.start();
    perv = { g: g, lp: lp, o: o, am: am, amg: amg, son: -1, bas: -1, acik: false };
  }
  function pervaneAyarla(guc) {
    pervKur(); if (!perv) return;
    var t = ctx.currentTime, v = 0.06 + 0.09 * guc;
    if (!perv.acik) { perv.acik = true; perv.bas = t; }
    perv.son = t;
    perv.g.gain.setTargetAtTime(v, t, 0.15);
    perv.amg.gain.setTargetAtTime(v * 0.3, t, 0.15);
    perv.lp.frequency.setTargetAtTime(700 + 600 * guc, t, 0.2);
    perv.o.frequency.setTargetAtTime(80 + 40 * guc, t, 0.2);
    perv.am.frequency.setTargetAtTime(7 + 6 * guc, t, 0.2);
  }
  function pervaneSondur() {
    if (!perv || !ctx || !perv.acik) return;
    perv.acik = false;
    perv.g.gain.setTargetAtTime(0, ctx.currentTime, 0.18); perv.amg.gain.setTargetAtTime(0, ctx.currentTime, 0.18);
  }
  setInterval(function () { // tek çağrıda en az ~0,9 sn, sonra son çağrıdan 0,4 sn sonra söner
    try { if (perv && ctx && perv.acik && ctx.currentTime - perv.son > 0.4 && ctx.currentTime - perv.bas > 0.9) pervaneSondur(); } catch (e) {}
  }, 120);

  // yuvarlanma döngüsü: kahverengi gürültü + alçak uğultu, hıza göre
  function yuvKur() {
    if (yuv || !ctx) return;
    var g = ctx.createGain(); g.gain.value = 0; g.connect(efektBus);
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 300; lp.Q.value = 0.6; lp.connect(g);
    var s = ctx.createBufferSource(); s.buffer = gurultu; s.loop = true; s.playbackRate.value = 0.5; s.connect(lp); s.start();
    var o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = 55; var og = ctx.createGain(); og.gain.value = 0.5; o.connect(og); og.connect(g); o.start();
    // hafif "tıkırtı" yuvarlanma ritmi
    var am = ctx.createOscillator(), amg = ctx.createGain(); am.frequency.value = 6; amg.gain.value = 0; am.connect(amg); amg.connect(g.gain); am.start();
    yuv = { g: g, lp: lp, o: o, am: am, amg: amg, son: 0, hiz: 0 };
  }
  function yuvarlanAyarla(hiz) {
    if (!hazir()) return;
    yuvKur(); if (!yuv) return;
    hiz = Math.max(0, Math.min(1, +hiz || 0));
    var t = ctx.currentTime, v = hiz < 0.03 ? 0 : 0.03 + 0.11 * hiz;
    yuv.hiz = hiz; yuv.son = t;
    yuv.g.gain.setTargetAtTime(v, t, 0.06);
    yuv.lp.frequency.setTargetAtTime(220 + 600 * hiz, t, 0.08);
    yuv.o.frequency.setTargetAtTime(45 + 50 * hiz, t, 0.1);
    yuv.am.frequency.setTargetAtTime(3 + 14 * hiz, t, 0.1);
    yuv.amg.gain.setTargetAtTime(v * 0.35, t, 0.1);
  }
  // çağrılmazsa sön
  setInterval(function () {
    try { if (yuv && ctx && ctx.currentTime - yuv.son > 0.2 && yuv.hiz > 0) { yuv.hiz = 0; yuv.g.gain.setTargetAtTime(0, ctx.currentTime, 0.08); yuv.amg.gain.setTargetAtTime(0, ctx.currentTime, 0.08); } } catch (e) {}
  }, 120);


  /* ---- 3. tur: araba, balon, bant, kavanoz ---- */
  // araba: tahta tekerlek tıkırtısı (döngü; çağrıldıkça sürer, hız arttıkça tıkırtı sıklaşır; ~0,3 sn çağrılmazsa susar; guc 0 → hemen sus)
  var arb = { acik: false, hiz: 0, son: -1, sonraki: 0, g: null, lp: null };
  function arabaKur() {
    if (arb.g || !ctx) return;
    var g = ctx.createGain(); g.gain.value = 0; g.connect(efektBus);
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260; lp.Q.value = 0.5; lp.connect(g);
    var s = ctx.createBufferSource(); s.buffer = gurultu; s.loop = true; s.playbackRate.value = 0.4; s.connect(lp); s.start();
    arb.g = g; arb.lp = lp; // alttaki yumuşak tahta uğultusu
  }
  function arabaAyarla(hiz) {
    arabaKur(); if (!arb.g) return;
    var t = ctx.currentTime;
    hiz = Math.max(0, Math.min(1, +hiz || 0));
    if (!arb.acik) { arb.acik = true; arb.sonraki = t + 0.02; }
    arb.hiz = hiz; arb.son = t;
    arb.g.gain.setTargetAtTime(0.02 + 0.07 * hiz, t, 0.08);
    arb.lp.frequency.setTargetAtTime(200 + 350 * hiz, t, 0.1);
  }
  function arabaSondur() {
    if (!arb.acik || !ctx) return;
    arb.acik = false; arb.g.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
  }
  function arabaTik(t, hiz, i) { // tekerlek tahta derzinden geçer: kısa, yumuşak "tıkı-tık"
    var f = (i % 2 ? 820 : 700) * (0.96 + 0.08 * ((i * 37) % 10) / 10);
    var g = kazanc(0); zarf(g, t, 0.001, 0.05 + 0.09 * hiz, 0.03);
    gurultuKaynak(t, 0.04, filtre('bandpass', f * 1.8, 2.2, g));
    var g2 = kazanc(0); zarf(g2, t, 0.001, 0.04 + 0.07 * hiz, 0.05);
    osc('sine', f * 0.5, t, 0.08, g2);
  }
  var arbSay = 0;
  setInterval(function () {
    try {
      if (!arb.acik || !ctx) return;
      var t = ctx.currentTime;
      if (t - arb.son > 0.3 || arb.hiz < 0.03) { if (t - arb.son > 0.3) arabaSondur(); return; }
      if (arb.sonraki < t) arb.sonraki = t + 0.01;
      var aralik = 0.26 - 0.19 * arb.hiz; // yavaşta tık... tık, hızlıda tıkıtıkıtık
      while (arb.sonraki < t + 0.12) {
        arabaTik(arb.sonraki, arb.hiz, arbSay++);
        if (arbSay % 2) arabaTik(arb.sonraki + aralik * 0.28, arb.hiz * 0.7, arbSay++); // iki tekerlek
        arb.sonraki += aralik;
      }
    } catch (e) {}
  }, 40);

  // balon: hafif lastik hışırtısı (tek atım; süzülürken ara ara çağrılabilir)
  function balonHis(t, guc) {
    var s = 0.25 + 0.2 * guc;
    var g = kazanc(0); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.025 + 0.05 * guc, t + 0.06);
    g.gain.setTargetAtTime(0.0001, t + s * 0.5, s * 0.3);
    var bp = filtre('bandpass', 2400, 0.9, g);
    bp.frequency.setValueAtTime(1800, t); bp.frequency.linearRampToValueAtTime(3000, t + s);
    gurultuKaynak(t, s + 0.2, bp);
    var g2 = kazanc(0); zarf(g2, t + 0.03, 0.02, 0.015 + 0.02 * guc, 0.12); // minik lastik gıcırtısı
    var o = osc('sine', oynat(900), t + 0.03, 0.2, filtre('lowpass', 2000, 0.7, g2));
    o.frequency.linearRampToValueAtTime(1150, t + 0.18);
  }
  // balon hedefe ulaştı: tatlı "çın" (yumuşak çan + ışıltı)
  function balonCin(t, guc) {
    var v = 0.09 + 0.08 * guc;
    nota(t, 1567.98, 1.1, v);           // Sol6
    nota(t + 0.09, 2093, 0.9, v * 0.7); // Do7
    var cik = kazanc(1);
    [[1, 1, 1.6], [2.76, 0.25, 0.6], [5.4, 0.08, 0.3]].forEach(function (k) {
      var g = ctx.createGain(); g.connect(cik); zarf(g, t, 0.002, v * 0.5 * k[1], k[2]);
      osc('sine', 1318.5 * k[0], t, k[2] * 1.3, g);
    });
    for (var j = 0; j < 4; j++) nota(t + 0.2 + j * 0.06, 2637 * [1, 1.26, 1.5, 2][j], 0.2, 0.02);
  }

  // bant: yumuşak mekanik uğultu (döngü; çağrıldıkça sürer, ~0,4 sn çağrılmazsa yavaşça söner; guc 0 → hemen sus)
  var bnt = null;
  function bantKur() {
    if (bnt || !ctx) return;
    var g = ctx.createGain(); g.gain.value = 0; g.connect(efektBus);
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500; lp.Q.value = 0.6; lp.connect(g);
    var o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 62; var og = ctx.createGain(); og.gain.value = 0.22; o.connect(og); og.connect(lp); o.start();
    var o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = 124.5; var og2 = ctx.createGain(); og2.gain.value = 0.35; o2.connect(og2); og2.connect(lp); o2.start();
    var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 1.2;
    var ng = ctx.createGain(); ng.gain.value = 0.25; bp.connect(ng); ng.connect(lp);
    var s = ctx.createBufferSource(); s.buffer = gurultu; s.loop = true; s.playbackRate.value = 0.7; s.connect(bp); s.start();
    // silindirlerin hafif "tırr tırr" dalgası
    var am = ctx.createOscillator(), amg = ctx.createGain(); am.frequency.value = 5; amg.gain.value = 0; am.connect(amg); amg.connect(g.gain); am.start();
    bnt = { g: g, lp: lp, o: o, o2: o2, am: am, amg: amg, son: -1, bas: -1, acik: false };
  }
  function bantAyarla(guc) {
    bantKur(); if (!bnt) return;
    var t = ctx.currentTime, v = 0.035 + 0.05 * guc;
    if (!bnt.acik) { bnt.acik = true; bnt.bas = t; }
    bnt.son = t;
    bnt.g.gain.setTargetAtTime(v, t, 0.2);
    bnt.amg.gain.setTargetAtTime(v * 0.25, t, 0.2);
    bnt.lp.frequency.setTargetAtTime(400 + 300 * guc, t, 0.2);
    bnt.am.frequency.setTargetAtTime(4 + 4 * guc, t, 0.2);
  }
  function bantSondur(hemen) {
    if (!bnt || !ctx || !bnt.acik) return;
    bnt.acik = false;
    bnt.g.gain.setTargetAtTime(0, ctx.currentTime, hemen ? 0.05 : 0.25); bnt.amg.gain.setTargetAtTime(0, ctx.currentTime, hemen ? 0.05 : 0.25);
  }
  setInterval(function () {
    try { if (bnt && ctx && bnt.acik && ctx.currentTime - bnt.son > 0.4 && ctx.currentTime - bnt.bas > 0.9) bantSondur(); } catch (e) {}
  }, 120);

  // kavanoz: cam şıngırtısı + parıltı (yıldız kavanozu yandı)
  function kavanoz(t, guc) {
    var v = 0.08 + 0.1 * guc;
    // cam "tın": yüksek, uyumsuz kısmiler, kısa
    [[2300, 1, 0.5], [3420, 0.55, 0.35], [5150, 0.25, 0.2], [6900, 0.06, 0.12]].forEach(function (k, i) {
      var g = kazanc(0); zarf(g, t + i * 0.004, 0.001, v * k[1] * 0.6, k[2]);
      osc('sine', oynat(k[0]), t, k[2] * 1.4, g);
    });
    var gv = kazanc(0); zarf(gv, t, 0.001, 0.035 + 0.035 * guc, 0.012); // çok tiz olmasın
    gurultuKaynak(t, 0.03, filtre('highpass', 3500, 0.7, gv));
    // ikinci küçük şıngırtı
    var g2 = kazanc(0); zarf(g2, t + 0.11, 0.001, v * 0.35, 0.25); osc('sine', oynat(2900), t + 0.11, 0.35, g2);
    // parıltı: yükselen ışıltılı notalar
    var dizi = [1318.5, 1568, 1975.5, 2637, 3136];
    for (var j = 0; j < dizi.length; j++) nota(t + 0.22 + j * 0.075, dizi[j], 0.4, 0.035 + 0.01 * guc);
    nota(t + 0.22 + dizi.length * 0.075, 2093, 1.0, 0.04, 'triangle');
  }


  /* ---- Keşif Treni efektleri ---- */
  function duduk(t, guc) { // sevimli tren düdüğü: "tu-tuuu", iki yumuşak nota, hafif titreşim
    var v = 0.1 + 0.1 * guc;
    [[0, 0.16, 523], [0.2, 0.55, 659]].forEach(function (n) {
      var t0 = t + n[0], s = n[1];
      var g = kazanc(0); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(v, t0 + 0.04);
      g.gain.setValueAtTime(v, t0 + s * 0.6); g.gain.setTargetAtTime(0.0001, t0 + s * 0.65, s * 0.12);
      var lp = filtre('lowpass', 1700, 0.6, g);
      var o1 = osc('triangle', n[2], t0, s + 0.1, lp), o2 = osc('sine', n[2] * 1.5, t0, s + 0.1, lp), o3 = osc('sine', n[2] * 1.004, t0, s + 0.1, lp);
      var lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 6; lg.gain.value = 4;
      lfo.connect(lg); lg.connect(o1.frequency); lfo.start(t0); lfo.stop(t0 + s + 0.1);
      var gn = kazanc(0); zarf(gn, t0, 0.03, v * 0.12, 0.15); gurultuKaynak(t0, 0.25, filtre('bandpass', 1500, 1, gn)); // nefes
    });
  }
  function puf(t, guc) { // buhar "puf"
    var g = kazanc(0); zarf(g, t, 0.02, 0.16 + 0.22 * guc, 0.12);
    var lp = filtre('lowpass', 900, 0.7, g); lp.frequency.setValueAtTime(1100, t); lp.frequency.exponentialRampToValueAtTime(300, t + 0.14);
    gurultuKaynak(t, 0.2, lp);
  }
  function plop(t, guc) { // su "plop": tek yuvarlak kabarcık
    var v = 0.16 + 0.14 * guc, f = oynat(260), g = kazanc(0); zarf(g, t, 0.004, v, 0.11);
    var o = osc('sine', f, t, 0.2, g); o.frequency.exponentialRampToValueAtTime(f * 2.6, t + 0.07);
    var g2 = kazanc(0); zarf(g2, t, 0.002, v * 0.3, 0.03); gurultuKaynak(t, 0.05, filtre('bandpass', 1800, 1.2, g2));
  }
  function sicrama(t, guc) { // iri sıçrama: alçak "bloop" + su serpintisi
    plop(t, guc);
    su(t + 0.03, Math.min(1, 0.4 + guc * 0.6));
    var g = kazanc(0); zarf(g, t, 0.01, 0.1 + 0.1 * guc, 0.2);
    var o = osc('sine', 150, t, 0.4, g); o.frequency.exponentialRampToValueAtTime(70, t + 0.25);
  }
  function terazi(t, guc) { // terazi kefesi oturdu: tahta "tık" + küçük metal tıngı
    tik(t, guc, 1000); tahtaTok(t + 0.01, 300, 0.35 + 0.3 * guc, 0.08); nota(t + 0.03, 1480, 0.25, 0.035);
  }
  function denge(t, guc) { // terazi eşitlendi: iki yumuşak, uyumlu çın
    nota(t, 784, 0.7, 0.09 + 0.05 * guc, 'triangle'); nota(t + 0.12, 1046.5, 0.9, 0.08 + 0.05 * guc, 'triangle');
    nota(t + 0.12, 1318.5, 0.9, 0.04);
  }
  function miknatis(t, guc) { // mıknatıs "çıt": kısa metalik yapışma
    var g = kazanc(0); zarf(g, t, 0.001, 0.12 + 0.12 * guc, 0.02);
    osc('square', 2300, t, 0.04, filtre('lowpass', 3000, 0.8, g));
    var g2 = kazanc(0); zarf(g2, t, 0.001, 0.12 * (0.5 + guc), 0.012); gurultuKaynak(t, 0.03, filtre('bandpass', 3800, 2.2, g2));
    var g3 = kazanc(0); zarf(g3, t + 0.012, 0.002, 0.14 + 0.1 * guc, 0.06);
    var o = osc('sine', 420, t + 0.012, 0.12, g3); o.frequency.exponentialRampToValueAtTime(260, t + 0.09);
  }
  function buz(t, guc) { // buzda kayma: tiz hışırtı + minik kristal tıngı
    var s = 0.4 + 0.25 * guc;
    var g = kazanc(0); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.045 + 0.05 * guc, t + 0.08);
    g.gain.setTargetAtTime(0.0001, t + s * 0.55, s * 0.2);
    var bp = filtre('bandpass', 3400, 0.9, g); bp.frequency.setValueAtTime(2600, t); bp.frequency.exponentialRampToValueAtTime(5200, t + s);
    gurultuKaynak(t, s + 0.2, bp, 1.3);
    nota(t + 0.02, 3136, 0.3, 0.018); nota(t + 0.1, 3951, 0.3, 0.014);
  }
  function isik(t, guc) { // ışık "tıng": parlak, kısa, tatlı çın
    var v = 0.07 + 0.07 * guc;
    nota(t, 1760, 0.7, v, 'sine'); nota(t + 0.05, 2637, 0.6, v * 0.55);
    var g = kazanc(0); zarf(g, t, 0.001, v * 0.35, 0.02); gurultuKaynak(t, 0.03, filtre('highpass', 4000, 0.7, g));
  }
  function can(t, guc) { // kazanma çanı: yumuşak büyük çan + üst çan
    zil(t, 0.5 + 0.3 * guc, 523); zil(t + 0.28, 0.4 + 0.3 * guc, 784);
    nota(t + 0.55, 1568, 1.0, 0.05);
  }
  function vagon(t, guc) { // vagon takıldı: "klak" + düdük
    tahtaTok(t, 180, 0.8, 0.12); tik(t + 0.02, 0.6, 900); tik(t + 0.11, 0.5, 1100); duduk(t + 0.22, guc * 0.8);
  }

  // rüzgâr: yumuşak hışırtı döngüsü (çağrıldıkça sürer; ~0,4 sn çağrılmazsa söner)
  var rzg = null;
  function rzgKur() {
    if (rzg || !ctx) return;
    var g = ctx.createGain(); g.gain.value = 0; g.connect(efektBus);
    var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 700; bp.Q.value = 0.7; bp.connect(g);
    var s = ctx.createBufferSource(); s.buffer = gurultu; s.loop = true; s.playbackRate.value = 0.8; s.connect(bp); s.start();
    var lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.35; lg.gain.value = 250; lfo.connect(lg); lg.connect(bp.frequency); lfo.start(); // salınan "vuuu"
    var am = ctx.createOscillator(), amg = ctx.createGain(); am.frequency.value = 0.5; amg.gain.value = 0; am.connect(amg); amg.connect(g.gain); am.start();
    rzg = { g: g, bp: bp, am: am, amg: amg, son: -1, bas: -1, acik: false };
  }
  function ruzgarAyarla(guc) {
    rzgKur(); if (!rzg) return;
    var t = ctx.currentTime, v = 0.025 + 0.08 * guc;
    if (!rzg.acik) { rzg.acik = true; rzg.bas = t; }
    rzg.son = t;
    rzg.g.gain.setTargetAtTime(v, t, 0.25); rzg.amg.gain.setTargetAtTime(v * 0.4, t, 0.25);
    rzg.bp.frequency.setTargetAtTime(500 + 700 * guc, t, 0.3);
  }
  function ruzgarSondur(hemen) {
    if (!rzg || !ctx || !rzg.acik) return;
    rzg.acik = false; var k = hemen ? 0.05 : 0.3;
    rzg.g.gain.setTargetAtTime(0, ctx.currentTime, k); rzg.amg.gain.setTargetAtTime(0, ctx.currentTime, k);
  }
  setInterval(function () {
    try { if (rzg && ctx && rzg.acik && ctx.currentTime - rzg.son > 0.4 && ctx.currentTime - rzg.bas > 0.9) ruzgarSondur(); } catch (e) {}
  }, 120);

  /* ---- hayvan / dokun-sevin sesleri (yumuşak, kısa, tiz değil) ---- */
  function glis(tip, f1, f2, t, s, v, lp, hedef) { // süzgeçli kayan ton
    var g = kazanc(0); zarf(g, t, 0.012, v, s);
    var o = osc(tip, f1, t, s * 1.6, filtre('lowpass', lp, 0.7, g));
    o.frequency.exponentialRampToValueAtTime(f2, t + s * 0.8); return o;
  }
  function vak(t, guc) { // ördek: genizden "vak"
    var f = oynat(300), v = 0.8 + 0.4 * guc;
    var g = kazanc(0); zarf(g, t, 0.012, v, 0.12);
    var bp = filtre('bandpass', 950, 1.6, filtre('lowpass', 1700, 0.6, g));
    var o = osc('sawtooth', f, t, 0.2, bp); o.frequency.exponentialRampToValueAtTime(f * 0.72, t + 0.13);
  }
  function vrak(t, guc) { // kurbağa: titreşimli alçak "vrrak"
    var f = oynat(165), v = 0.5 + 0.3 * guc, s = 0.22;
    var g = kazanc(0); zarf(g, t, 0.015, v, s);
    var am = ctx.createGain(); am.gain.value = 0.6; am.connect(g);
    var lp = filtre('lowpass', 800, 0.8, am);
    var o = osc('triangle', f, t, s * 1.4, lp); o.frequency.linearRampToValueAtTime(f * 0.8, t + s);
    var lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 38; lg.gain.value = 0.4;
    lfo.connect(lg); lg.connect(am.gain); lfo.start(t); lfo.stop(t + s + 0.1);
    glis('sine', f * 1.5, f * 2.2, t + 0.13, 0.08, 0.08 * v / 0.2, 900);
  }
  function cik(t, guc) { // kuş / martı: iki yumuşak cıvıltı
    var v = 0.2 + 0.16 * guc, f = oynat(1250);
    glis('sine', f, f * 1.45, t, 0.07, v, 2600);
    glis('sine', f * 1.2, f * 1.7, t + 0.1, 0.08, v * 0.85, 2600);
  }
  function pengu(t, guc) { // penguen hoplaması: pıt pıt + yumuşak "pof"
    var v = 0.2 + 0.1 * guc;
    glis('sine', 260, 430, t, 0.07, v, 1500);
    glis('sine', 300, 500, t + 0.11, 0.07, v * 0.9, 1500);
    tahtaTok(t + 0.24, 190, 0.35 * guc + 0.2, 0.07);
  }
  function kostebek(t, guc) { // köstebek: minik kıkırdama
    var v = 0.24 + 0.16 * guc, f = oynat(520);
    for (var i = 0; i < 4; i++) glis('sine', f * (1 + 0.06 * (i % 2)), f * 1.3, t + i * 0.075, 0.05, v * (1 - i * 0.12), 1800);
  }
  function tavsan(t, guc) { // tavşan: hafif "hop"
    var v = 0.2 + 0.1 * guc;
    glis('sine', 210, 400, t, 0.1, v, 1300);
    var g = kazanc(0); zarf(g, t, 0.01, 0.06, 0.07);
    gurultuKaynak(t, 0.12, filtre('lowpass', 700, 0.7, g));
    tahtaTok(t + 0.13, 240, 0.25, 0.05);
  }
  function ayi(t, guc) { // ayı: yumuşak "hmmm"
    var v = 0.26 + 0.1 * guc, s = 0.3;
    var g = kazanc(0); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.08); g.gain.setTargetAtTime(0.0001, t + 0.16, 0.05);
    var lp = filtre('lowpass', 420, 0.8, g);
    var o = osc('triangle', 128, t, s + 0.1, lp); o.frequency.linearRampToValueAtTime(104, t + s);
    osc('sine', 256, t, s + 0.1, filtre('lowpass', 500, 0.7, kazanc(v * 0.25)));
  }
  function fil(t, guc) { // fil: minik, şirin borazan (korkutucu değil)
    var v = 0.22 + 0.13 * guc, s = 0.3;
    var g = kazanc(0); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.05); g.gain.setTargetAtTime(0.0001, t + 0.18, 0.06);
    var lp = filtre('lowpass', 950, 0.7, g);
    var o = osc('sawtooth', 300, t, s + 0.1, lp);
    o.frequency.setValueAtTime(300, t); o.frequency.linearRampToValueAtTime(430, t + 0.1); o.frequency.linearRampToValueAtTime(390, t + s);
    var lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 9; lg.gain.value = 9;
    lfo.connect(lg); lg.connect(o.frequency); lfo.start(t); lfo.stop(t + s + 0.1);
  }
  function mik(t, guc) { // kaplumbağa: yumuşak, alçak "mık"
    var v = 0.2 + 0.1 * guc, f = oynat(330);
    var g = kazanc(0); zarf(g, t, 0.012, v, 0.1);
    var o = osc('triangle', f, t, 0.18, filtre('lowpass', 900, 0.7, g)); o.frequency.exponentialRampToValueAtTime(f * 0.7, t + 0.1);
    glis('sine', f * 1.6, f * 1.2, t, 0.05, v * 0.4, 1200);
  }
  function kunduz(t, guc) { // kunduz: iki hızlı "çıt çıt" diş sesi
    var v = 0.3 + 0.2 * guc;
    for (var i = 0; i < 2; i++) { tik(t + i * 0.09, v * (1 - i * 0.15), 2300 - i * 250); tahtaTok(t + i * 0.09 + 0.004, 640 - i * 60, 0.22 * v / 0.4, 0.04); }
  }
  function kanguru(t, guc) { // kanguru: yaylı "hop" (zıplarken yükselip iner) + yumuşak iniş
    var v = 0.22 + 0.1 * guc;
    glis('sine', 220, 520, t, 0.13, v, 1500);
    glis('sine', 440, 270, t + 0.16, 0.12, v * 0.55, 1300);
    tahtaTok(t + 0.3, 210, 0.3 * guc + 0.15, 0.06);
  }
  function papagan(t, guc) { // papağan: tatlı cıvıltı (yukarı kayan üç nota)
    var v = 0.17 + 0.1 * guc, f = oynat(1050);
    glis('sine', f, f * 1.5, t, 0.08, v, 2800);
    glis('sine', f * 1.35, f * 1.1, t + 0.1, 0.07, v * 0.9, 2800);
    glis('sine', f * 1.1, f * 1.75, t + 0.2, 0.1, v, 2800);
  }
  function kikir(t, guc) { // Feza'ya dokununca minik çan
    var v = 0.17 + 0.12 * guc;
    nota(t, 988, 0.22, v); nota(t + 0.09, 1318.5, 0.26, v * 0.9); nota(t + 0.17, 1568, 0.2, v * 0.6);
  }


  /* ---- 3. tur hayvanları (yumuşak, ≤0,4 sn) ---- */
  function fok(t, guc) { // fok: yuvarlak, yumuşak "orf"
    var v = 0.4 + 0.15 * guc, f = oynat(240);
    var g = kazanc(0); zarf(g, t, 0.02, v, 0.17);
    var o = osc('sawtooth', f, t, 0.24, filtre('lowpass', 620, 0.8, g)); o.frequency.exponentialRampToValueAtTime(f * 0.6, t + 0.18);
    glis('sine', f * 0.5, f * 0.32, t + 0.01, 0.12, v * 0.5, 500);
  }
  function ahtapot(t, guc) { // ahtapot: üç minik "blup" kabarcığı
    var v = 0.27 + 0.135 * guc, f = oynat(330);
    for (var i = 0; i < 3; i++) glis('sine', f * (1 + 0.12 * i), f * (1.9 + 0.12 * i), t + i * 0.1, 0.07, v * (1 - i * 0.18), 1700);
  }
  function kutup(t, guc) { // kutup ayısı yavrusu: minik, tatlı "hım-mm"
    var v = 0.275 + 0.11 * guc, f = oynat(205);
    for (var i = 0; i < 2; i++) {
      var tt = t + i * 0.17, g = kazanc(0); g.gain.setValueAtTime(0.0001, tt); g.gain.linearRampToValueAtTime(v * (1 - i * 0.2), tt + 0.05); g.gain.setTargetAtTime(0.0001, tt + 0.08, 0.04);
      var o = osc('triangle', f * (1 + 0.1 * i), tt, 0.2, filtre('lowpass', 700, 0.7, g)); o.frequency.linearRampToValueAtTime(f * (1.12 - 0.12 * i), tt + 0.14);
    }
  }
  function civciv(t, guc) { // civciv: üç yumuşak "cik"
    var v = 0.21 + 0.12 * guc, f = oynat(1750);
    for (var i = 0; i < 3; i++) glis('sine', f * (1 - 0.04 * i), f * 1.28, t + i * 0.1, 0.05, v * (1 - i * 0.12), 2800);
  }
  function sincap(t, guc) { // sincap: hızlı minik "tırt tırt"
    var v = 0.29 + 0.13 * guc, f = oynat(980);
    for (var i = 0; i < 5; i++) glis('triangle', f * (1 + 0.1 * (i % 2)), f * 1.25, t + i * 0.055, 0.035, v * (1 - i * 0.1), 2200);
  }
  function karga(t, guc) { // karga: yumuşatılmış "kaa", sert değil
    var v = 0.34 + 0.14 * guc, f = oynat(255);
    for (var i = 0; i < 2; i++) {
      var tt = t + i * 0.2, g = kazanc(0); zarf(g, tt, 0.02, v * (1 - i * 0.2), 0.15);
      var o = osc('sawtooth', f * (1 - 0.07 * i), tt, 0.2, filtre('bandpass', 720, 1.1, filtre('lowpass', 1050, 0.6, g))); o.frequency.exponentialRampToValueAtTime(f * 0.78, tt + 0.14);
    }
  }
  function leylek(t, guc) { // leylek: gagası "tak-tak-tak" (tahta çıtırtısı)
    var v = 0.3 + 0.15 * guc;
    for (var i = 0; i < 3; i++) { tahtaTok(t + i * 0.085, 520 - i * 25, 0.05 + 0.15 * guc * (1 - i * 0.1), 0.045); tik(t + i * 0.085, v * 0.15, 1900); }
  }
  function zurafa(t, guc) { // zürafa: nazik, uzun boyunlu "mmm" (yukarı kayar)
    var v = 0.22 + 0.08 * guc, f = oynat(180), s = 0.4;
    var g = kazanc(0); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.12); g.gain.setTargetAtTime(0.0001, t + 0.24, 0.07);
    var o = osc('triangle', f, t, s + 0.1, filtre('lowpass', 560, 0.7, g)); o.frequency.linearRampToValueAtTime(f * 1.25, t + s * 0.7);
    var lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 6; lg.gain.value = 3.5; lfo.connect(lg); lg.connect(o.frequency); lfo.start(t); lfo.stop(t + s + 0.1);
    osc('sine', f * 2, t, s + 0.1, filtre('lowpass', 700, 0.7, kazanc(v * 0.2)));
  }
  function aytavsan(t, guc) { // ay tavşanı: yavaş, süzülen "hooop" + minik yıldız tıngı
    var v = 0.36 + 0.14 * guc;
    glis('sine', 190, 470, t, 0.2, v, 1300);
    glis('sine', 470, 300, t + 0.2, 0.14, v * 0.45, 1200);
    nota(t + 0.24, 1174.7, 0.18, 0.1 + 0.06 * guc);
  }

  var ARALIK = { domino: 0.035, carp: 0.06, raf: 0.05, tik: 0.03, su: 0.07, yay: 0.12, kaldirac: 0.35, zil: 0.25, yapis: 0.08, al: 0.06, birak: 0.06, dondur: 0.05, calistir: 0.5, kazandi: 1.0, hoppala: 0.8, kutu: 0.09, balon: 0.35, balon_cin: 0.6, kavanoz: 0.6, duduk: 1.0, puf: 0.12, plop: 0.07, sicrama: 0.2, terazi: 0.08, denge: 0.5, miknatis: 0.07, buz: 0.3, isik: 0.15, can: 1.0, vagon: 1.0, tok: 0.05, vak: 0.2, vrak: 0.25, cik: 0.15, pengu: 0.3, kostebek: 0.3, tavsan: 0.2, ayi: 0.4, fil: 0.5, kikir: 0.25, fok: 0.4, ahtapot: 0.4, kutup: 0.4, civciv: 0.3, sincap: 0.3, karga: 0.45, leylek: 0.35, zurafa: 0.5, aytavsan: 0.4 };
  var sonCal = {}, sonSaniye = 0, saniyeSayac = 0;
  SES.cal = function (ad, guc) {
    try {
      if (!ctx || !hazir() || !ad) return false;
      if (ad === 'yuvarlan') { yuvarlanAyarla(guc == null ? 0.5 : guc); return true; }
      if (ad === 'araba' || ad === 'tekerlek') { if (guc === 0) arabaSondur(); else arabaAyarla(guc == null ? 0.5 : guc); return true; }
      if (ad === 'bant') { if (guc === 0) bantSondur(true); else bantAyarla(guc == null ? 0.6 : Math.max(0.05, Math.min(1, +guc || 0))); return true; }
      if (ad === 'pervane') { if (guc === 0) pervaneSondur(); else pervaneAyarla(guc == null ? 0.6 : Math.max(0.05, Math.min(1, +guc || 0))); return true; }
      if (ad === 'ruzgar') { if (guc === 0) ruzgarSondur(true); else ruzgarAyarla(guc == null ? 0.5 : Math.max(0.05, Math.min(1, +guc || 0))); return true; }
      var t = ctx.currentTime;
      if (sonCal[ad] != null && t - sonCal[ad] < (ARALIK[ad] || 0.03)) return false; // aynı sesi üst üste yığma
      // saniyede en fazla ~30 efekt
      if (t - sonSaniye > 1) { sonSaniye = t; saniyeSayac = 0; }
      if (++saniyeSayac > 30) return false;
      sonCal[ad] = t;
      guc = guc == null ? 0.6 : Math.max(0.05, Math.min(1, +guc || 0));
      t += 0.005;
      switch (ad) {
        case 'tik': tik(t, guc); break;
        case 'al': pop(t, 330, 640, 0.09, 0.2 + 0.1 * guc); tik(t, 0.2, 1700); break;
        case 'birak': pop(t, 520, 240, 0.1, 0.13 + 0.08 * guc); tahtaTok(t + 0.01, 420, 0.3, 0.07); break;
        case 'yapis': tik(t, 0.45, 1300); tahtaTok(t + 0.06, 560, 0.35, 0.08); nota(t + 0.1, 1318.5, 0.25, 0.05); break;
        case 'dondur': tik(t, 0.35, 1250); tik(t + 0.05, 0.25, 1500); break;
        case 'domino': tahtaTok(t, oynat(760 + 220 * guc), guc, 0.09); break;
        case 'raf': tahtaTok(t, oynat(380), guc, 0.12); break;
        case 'carp': carp(t, guc); break;
        case 'zil': zil(t, guc); break;
        case 'su': su(t, guc); break;
        case 'yay': yay(t, guc); break;
        case 'kaldirac': kaldirac(t, guc); break;
        case 'calistir': calistir(t); break;
        case 'kazandi': kazandi(t); break;
        case 'hoppala': hoppala(t); break;
        case 'kutu': kutu(t, guc); break;
        case 'balon': balonHis(t, guc); break;
        case 'balon_cin': case 'balonCin': balonCin(t, guc); break;
        case 'kavanoz': kavanoz(t, guc); break;
        case 'duduk': case 'tren': duduk(t, guc); break;
        case 'puf': puf(t, guc); break;
        case 'plop': plop(t, guc); break;
        case 'sicrama': sicrama(t, guc); break;
        case 'terazi': terazi(t, guc); break;
        case 'denge': denge(t, guc); break;
        case 'miknatis': miknatis(t, guc); break;
        case 'buz': buz(t, guc); break;
        case 'isik': isik(t, guc); break;
        case 'can': can(t, guc); break;
        case 'vagon': vagon(t, guc); break;
        case 'tok': tahtaTok(t, oynat(330), guc, 0.1); break;
        case 'vak': vak(t, guc); break;
        case 'vrak': vrak(t, guc); break;
        case 'cik': cik(t, guc); break;
        case 'pengu': pengu(t, guc); break;
        case 'kostebek': kostebek(t, guc); break;
        case 'tavsan': tavsan(t, guc); break;
        case 'ayi': ayi(t, guc); break;
        case 'fil': fil(t, guc); break;
        case 'kikir': kikir(t, guc); break;
        case 'kaplumbaga': mik(t, guc); break;
        case 'kunduz': kunduz(t, guc); break;
        case 'kanguru': kanguru(t, guc); break;
        case 'papagan': papagan(t, guc); break;
        case 'fok': fok(t, guc); break;
        case 'ahtapot': ahtapot(t, guc); break;
        case 'kutup': case 'kutup_ayisi': kutup(t, guc); break;
        case 'civciv': civciv(t, guc); break;
        case 'sincap': sincap(t, guc); break;
        case 'karga': karga(t, guc); break;
        case 'leylek': leylek(t, guc); break;
        case 'zurafa': zurafa(t, guc); break;
        case 'aytavsan': case 'ay_tavsani': aytavsan(t, guc); break;
        default: tik(t, guc * 0.5); return false;
      }
      return true;
    } catch (e) { hata('cal ' + ad, e); return false; }
  };

  /* ---- SES.nota: ince-kalın nota (müzik adası). yukseklik 0 = kalın/büyük, 1 = ince/küçük; pentatonik, iki oktav ---- */
  var PENT = [0, 2, 4, 7, 9];
  function pentFreq(taban, y) { var i = Math.round(Math.max(0, Math.min(1, +y || 0)) * 10); return taban * Math.pow(2, (Math.floor(i / 5) * 12 + PENT[i % 5]) / 12); }
  var NOTA_TABAN = { ksilofon: 261.63, davul: 98, tel: 130.81, zil: 392 };
  function notaKsilofon(t, f, v) { // tahta çubuk: yuvarlak "tok-ing"; çubuk kısaldıkça sönüm kısalır
    var s = 0.55 - 0.25 * Math.min(1, f / 1100);
    var g = kazanc(0); zarf(g, t, 0.003, v, s); osc('sine', f, t, s * 1.6, g);
    var g2 = kazanc(0); zarf(g2, t, 0.003, v * 0.3, s * 0.3); osc('sine', f * 3.9, t, s * 0.5, g2);
    var g3 = kazanc(0); zarf(g3, t, 0.001, v * 0.25, 0.02); gurultuKaynak(t, 0.03, filtre('bandpass', Math.min(f * 3, 3200), 1.5, g3));
  }
  function notaDavul(t, f, v) { // gergin deri: vurunca yüksekten iner, büyük davul daha uzun öter
    var s = 0.34 - 0.14 * Math.min(1, f / 400);
    var g = kazanc(0); zarf(g, t, 0.003, v, s);
    var o = osc('sine', f * 1.7, t, s * 1.8, g); o.frequency.exponentialRampToValueAtTime(f, t + 0.06);
    var g2 = kazanc(0); zarf(g2, t, 0.003, v * 0.3, s * 0.5); osc('sine', f * 2.3, t, s, g2);
    var g3 = kazanc(0); zarf(g3, t, 0.001, v * 0.35, 0.04); gurultuKaynak(t, 0.05, filtre('lowpass', Math.max(500, f * 4), 0.7, g3));
  }
  function notaTel(t, f, v) { // yumuşak çekilmiş tel: ince tel kısa, kalın tel uzun
    var s = 1.0 - 0.45 * Math.min(1, f / 520);
    var g = kazanc(0); zarf(g, t, 0.004, v, s);
    var lp = filtre('lowpass', Math.min(f * 5, 3000), 0.7, g); lp.frequency.setValueAtTime(Math.min(f * 6, 3200), t); lp.frequency.exponentialRampToValueAtTime(Math.max(f * 1.4, 300), t + s * 0.6);
    var a = osc('triangle', f, t, s * 1.6, lp), b = osc('sawtooth', f, t, s * 1.6, filtre('lowpass', 1600, 0.5, kazanc(0.25, lp))); a.detune.value = -4; b.detune.value = 4;
  }
  function notaZil(t, f, v) { // küçük çan/zil: ince ve parlak ama yumuşak
    var k = [[1, 1, 1.2], [2.76, 0.4, 0.6], [5.4, 0.12, 0.3]];
    for (var i = 0; i < k.length; i++) { var g = kazanc(0); zarf(g, t, 0.003, v * k[i][1], k[i][2]); osc('sine', f * k[i][0], t, k[i][2] * 1.6, g); }
  }
  var notaSaniye = 0, notaSay = 0;
  SES.nota = function (yukseklik, guc, tini) {
    try {
      if (!ctx || !hazir()) return false;
      var t = ctx.currentTime;
      if (t - notaSaniye > 1) { notaSaniye = t; notaSay = 0; }
      if (++notaSay > 40) return false;
      guc = guc == null ? 0.6 : Math.max(0.05, Math.min(1, +guc || 0));
      tini = String(tini || 'ksilofon');
      if (tini === 'ksilo') tini = 'ksilofon';
      if (!NOTA_TABAN[tini]) return false;
      var f = pentFreq(NOTA_TABAN[tini], yukseklik), v = 0.34 + 0.5 * guc;
      t += 0.005;
      if (tini === 'ksilofon') notaKsilofon(t, f, v); else if (tini === 'davul') notaDavul(t, f, v * 1.35); else if (tini === 'tel') notaTel(t, f, v * 1.15); else notaZil(t, f, v * 0.85);
      return true;
    } catch (e) { hata('nota', e); return false; }
  };

  SES.yuvarlan = function (hiz) { try { yuvarlanAyarla(hiz); } catch (e) { hata('yuvarlan', e); } };
  SES.efekt = SES.cal;
  SES.durdur = function () { try { ruzgarSondur(true); if (yuv && ctx) { yuv.hiz = 0; yuv.g.gain.setTargetAtTime(0, ctx.currentTime, 0.05); } pervaneSondur(); arabaSondur(); bantSondur(true); } catch (e) {} };

  /* ---------------- Anlatıcı (<audio>, tek konuşma) ---------------- */
  var el = null, simdiki = null, bitinceFn = null, kilitAcik = false, duzey = 1;
  // 0.05 sn sessiz WAV (iOS'ta öğeyi ilk dokunuşta açmak için)
  function sessizWav() {
    var n = 400, b = new Uint8Array(44 + n), v = new DataView(b.buffer);
    function yaz(o, s) { for (var i = 0; i < s.length; i++) b[o + i] = s.charCodeAt(i); }
    yaz(0, 'RIFF'); v.setUint32(4, 36 + n, true); yaz(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); yaz(36, 'data'); v.setUint32(40, n, true);
    for (var i = 0; i < n; i++) b[44 + i] = 128;
    var s = ''; for (var j = 0; j < b.length; j++) s += String.fromCharCode(b[j]);
    return 'data:audio/wav;base64,' + btoa(s);
  }
  function oge() {
    if (el) return el;
    try {
      el = new Audio(); el.preload = 'auto';
      el.addEventListener('ended', bitti);
      el.addEventListener('error', function () { if (simdiki) bitti(); });
    } catch (e) { hata('audio', e); el = null; }
    return el;
  }
  function bitti() {
    var f = bitinceFn; simdiki = null; bitinceFn = null;
    try { if (efektBus && ctx) efektBus.gain.setTargetAtTime(0.9, ctx.currentTime, 0.15); } catch (e) {}
    try { muzikDuzey(); } catch (e) {}
    if (typeof f === 'function') { try { f(); } catch (e) { hata('bitince', e); } }
    if (bekleyen && !simdiki) { var b = bekleyen; bekleyen = null; setTimeout(function () { if (!simdiki || dusuk(simdiki)) SES.konus(b[0], b[1]); else bitinceGec(b[1]); }, 150); }
  }
  var bekleyen = null; // "Hoppala!" bitmeden gelen cümle (ör. ipucu) yarıda kesmesin, ardından söylensin
  function sec(anahtar) {
    var n = VARYANT[anahtar];
    if (!n) return anahtar;
    // aynı varyasyonu art arda söyleme
    var son = sec.son[anahtar], i;
    do { i = 1 + Math.floor(Math.random() * n); } while (n > 1 && i === son);
    sec.son[anahtar] = i;
    return anahtar + '_' + i;
  }
  sec.son = {};
  // 6. tur: anlatıcı cümleleri birbirini yarıda kesmesin, ipucu çocuğu bunaltmasın.
  //  - kısa/önemsiz cümleler (hoppala, calistir, ovgu, parça adı) önemli bir cümle sürerken söylenmez;
  //  - önemli cümle (ogret, ipucu, bitis, yardim_…) sürerken gelen önemli cümle ardından söylenir (sırada tek yer);
  //  - yeni bölüm girişi, hoş geldin ve final her şeyi keser (çocuğun kendi dokunuşuyla gelir), sırayı temizler;
  //  - aynı ipucu cümlesi en az 25 sn, aynı yardım cümlesi en az 20 sn arayla (motor çok sık isterse sessizce geçer).
  function dusuk(a) { return /^(hoppala|calistir|ovgu|ad_)/.test(a); }
  function keser(a) { return /_giris$|^final$|^final100$|^yeni_deniz$|^deniz2$|^hosgeldin$|^harita$|^ada_|^vagon|^yola_cik$/.test(a); }
  var sonDeme = {};
  var adaDuyuruldu = {}, ADA_ADLARI = ['gol', 'terazi', 'miknatis', 'kaydirak', 'isik', 'ruzgar', 'tekerlek', 'selale', 'zipzip', 'renk', 'muzik', 'makara', 'elek', 'buz', 'tohum', 'elektrik', 'pinar', 'balon', 'carpisma', 'ay'];
  function adaDe(no) { return ADA_ADLARI[Math.max(0, Math.min(ADA_ADLARI.length - 1, Math.ceil(no / 5) - 1))]; }
  function bitinceGec(f) { if (typeof f === 'function') { try { setTimeout(f, 0); } catch (e) {} } return false; }
  SES.konus = function (anahtar, bitince) {
    try {
      var a = oge(); if (!a || !anahtar) { if (typeof bitince === 'function') setTimeout(bitince, 0); return false; }
      anahtar = String(anahtar);
      var am = /^([a-z]+)1_giris$/.exec(anahtar);   // adanın ilk bölümü: önce adanın adı ("Göl'e geldik!"), sonra giriş cümlesi
      if (am && !adaDuyuruldu[am[1]] && ADA_ADLARI.indexOf(am[1]) >= 0) {
        adaDuyuruldu[am[1]] = true;
        var gAnahtar = anahtar, gBitince = bitince;
        return SES.konus('ada_' + am[1], function () { SES.konus(gAnahtar, gBitince); });
      }
      var simdi = Date.now();
      if (/^(final100|yeni_deniz)$/.test(anahtar) && simdi - (sonDeme[anahtar] || -1e9) < 20000) return bitinceGec(bitince); // tren de SES de isterse tek söylenir
      if (/^(hoppala|ovgu)$/.test(anahtar) && simdi - (sonDeme[anahtar] || -1e9) < 2500) return bitinceGec(bitince); // motor + olay aynı anda isterse tek söylenir
      if (/_ipucu$|^yardim/.test(anahtar) && simdi - (sonDeme[anahtar] || -1e9) < (/^yardim/.test(anahtar) ? 20000 : 25000)) return bitinceGec(bitince);
      if (keser(anahtar)) bekleyen = null;
      else if (simdiki) {
        if (dusuk(anahtar)) { if (!/^hoppala_/.test(simdiki) || !/^hoppala/.test(anahtar)) return bitinceGec(bitince); }
        else if (simdiki !== 'hosgeldin' && !dusuk(simdiki) || /^hoppala_/.test(simdiki)) {
          if (bekleyen && bekleyen[0] !== anahtar) bitinceGec(bekleyen[1]);
          bekleyen = [anahtar, bitince]; return true;
        }
      }
      sonDeme[anahtar] = simdi;
      var dosya = sec(anahtar);
      if (simdiki) { var eski = bitinceFn; bitinceFn = null; try { a.pause(); } catch (e) {} simdiki = null; if (typeof eski === 'function') { try { eski(); } catch (e) {} } }
      simdiki = dosya; bitinceFn = bitince || null;
      a.src = 'sesler/' + dosya + '.mp3';
      a.volume = duzey;
      try { if (efektBus && ctx) efektBus.gain.setTargetAtTime(0.65, ctx.currentTime, 0.1); } catch (e) {}
      try { muzikDuzey(); } catch (e) {}
      var p = a.play();
      if (p && p.catch) p.catch(function () { if (simdiki === dosya) bitti(); });
      return true;
    } catch (e) { hata('konus', e); return false; }
  };
  SES.soyle = SES.konus;
  SES.konusuyor = function () { return !!simdiki; };
  SES.sus = function () { bekleyen = null; try { if (el && simdiki) { el.pause(); bitinceFn = null; bitti(); } } catch (e) {} };

  // Övgü ara sıra: ilk başarıda değil her zaman; en az 25 sn arayla, yaklaşık 3 fırsatta bir; konuşma sürüyorsa geçer.
  var ovguSon = -1e9, ovguFirsat = 0;
  SES.ovgu = function (zorla) {
    try {
      var simdi = Date.now();
      ovguFirsat++;
      if (!zorla) {
        if (simdiki) return false;
        if (simdi - ovguSon < 25000) return false;
        if (ovguFirsat < 2 && Math.random() > 0.3) return false;  // ilk fırsatta nadiren
        if (Math.random() > 0.55) return false;
      }
      ovguSon = simdi; ovguFirsat = 0;
      return SES.konus('ovgu');
    } catch (e) { hata('ovgu', e); return false; }
  };
  SES.parcaAdi = function () { return false; }; // Keşif Treni'nde eşya adı söylenmez

  /* ---------------- Arka plan müziği (sentez; dosya yok) ----------------
     Her ada ve harita için kendine özgü, çok sakin, 17-24 sn'lik döngü. Notalar tek tek önceden (≈1,5 sn ileriye) zamanlanır;
     döngü sonunda sönümler bir sonraki turun başına karışır (dikişsiz). Düzey çok düşük; anlatıcı konuşurken otomatik kısılır. */
  var MUZIK_AD = { gol: 'gol', terazi: 'terazi', miknatis: 'maden', maden: 'maden', kaydirak: 'dag', dag: 'dag', isik: 'fener', fener: 'fener', ruzgar: 'tepe', tepe: 'tepe', harita: 'harita', final: 'final', bitti: 'final', tekerlek: 'tekerlek', kasaba: 'tekerlek', selale: 'selale', vadi: 'selale', zipzip: 'zipzip', bahce: 'zipzip', renk: 'renk', muzik: 'muzik', makara: 'makara', elek: 'elek', buz: 'buz', tohum: 'tohum', elektrik: 'elektrik', pinar: 'pinar', balon: 'balon', carpisma: 'carpisma', ay: 'ay' };
  var NOTA_AD = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function nf(s) { // 'C#5' / 'Bb4' → Hz
    var m = /^([A-G])([#b]?)(-?\d)$/.exec(s); if (!m) return 440;
    var n = NOTA_AD[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (parseInt(m[3], 10) + 1) * 12;
    return 440 * Math.pow(2, (n - 69) / 12);
  }
  // her enstrüman: (t, f, süre, ses, hedef)
  var ENS = {
    ksilo: function (t, f, d, v, h) { var g = kazanc(0, h); zarf(g, t, 0.004, v, 0.55); osc('sine', f, t, 0.8, g); var g2 = kazanc(0, h); zarf(g2, t, 0.003, v * 0.28, 0.12); osc('sine', f * 3, t, 0.2, g2); },
    marimba: function (t, f, d, v, h) { var g = kazanc(0, h); zarf(g, t, 0.005, v, 0.9); osc('sine', f, t, 1.2, g); var g2 = kazanc(0, h); zarf(g2, t, 0.004, v * 0.2, 0.1); osc('sine', f * 4, t, 0.2, g2); },
    can: function (t, f, d, v, h) { var g = kazanc(0, h); zarf(g, t, 0.004, v, 1.6); osc('sine', f, t, 2, g); var g2 = kazanc(0, h); zarf(g2, t, 0.004, v * 0.26, 0.8); osc('sine', f * 2.0, t, 1, g2); var g3 = kazanc(0, h); zarf(g3, t, 0.004, v * 0.1, 0.4); osc('sine', f * 2.76, t, 0.6, g3); },
    celesta: function (t, f, d, v, h) { var g = kazanc(0, h); zarf(g, t, 0.006, v, 1.0); osc('sine', f, t, 1.3, g); var g2 = kazanc(0, h); zarf(g2, t, 0.006, v * 0.22, 0.45); osc('sine', f * 2, t, 0.6, g2); },
    pluk: function (t, f, d, v, h) { var g = kazanc(0, h); zarf(g, t, 0.003, v, 0.5); osc('triangle', f, t, 0.7, filtre('lowpass', 1800, 0.6, g)); },
    bas: function (t, f, d, v, h) { var g = kazanc(0, h); zarf(g, t, 0.012, v, Math.max(0.4, d * 1.1)); osc('sine', f, t, Math.max(0.5, d * 1.3), g); },
    pad: function (t, f, d, v, h) { var g = kazanc(0, h), p = g.gain; p.setValueAtTime(0.0001, t); p.linearRampToValueAtTime(v, t + Math.min(0.9, d * 0.35)); p.setValueAtTime(v, t + d); p.setTargetAtTime(0.0001, t + d, 0.35); osc('sine', f, t, d + 1.6, g); },
    flut: function (t, f, d, v, h) {
      var g = kazanc(0, h), p = g.gain; p.setValueAtTime(0.0001, t); p.linearRampToValueAtTime(v, t + 0.1); p.setValueAtTime(v * 0.92, t + Math.max(0.12, d - 0.05)); p.setTargetAtTime(0.0001, t + Math.max(0.12, d - 0.05), 0.09);
      var o = osc('sine', f, t, d + 0.5, g), g2 = kazanc(0, g), o2 = osc('sine', f * 2, t, d + 0.5, g2); g2.gain.value = 0.16;
      var lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 4.8; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.005, t + 0.35);
      lfo.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency); lfo.start(t); lfo.stop(t + d + 0.55);
      var gb = kazanc(0, h); zarf(gb, t, 0.06, v * 0.05, 0.25); gurultuKaynak(t, 0.4, filtre('bandpass', Math.min(f * 2, 2600), 2, gb));
    },
    akor: function (t, f, d, v, h) { // akordeon dili: ince, yumuşatılmış testere
      var g = kazanc(0, h), p = g.gain, bit = t + Math.max(0.1, d * 0.85);
      p.setValueAtTime(0.0001, t); p.linearRampToValueAtTime(v, t + 0.03); p.setValueAtTime(v, bit); p.setTargetAtTime(0.0001, bit, 0.05);
      var lp = filtre('lowpass', 1300, 0.5, g);
      var a = osc('sawtooth', f, t, d + 0.4, lp), b = osc('sawtooth', f, t, d + 0.4, lp); a.detune.value = -7; b.detune.value = 7;
    },
    korna: function (t, f, d, v, h) { // oyuncak korna "düt": kısa, yumuşatılmış üçgen dalga
      var g = kazanc(0, h), p = g.gain, bit = t + Math.max(0.08, d * 0.8);
      p.setValueAtTime(0.0001, t); p.linearRampToValueAtTime(v, t + 0.012); p.setValueAtTime(v, bit); p.setTargetAtTime(0.0001, bit, 0.03);
      var lp = filtre('lowpass', 1100, 0.6, g); osc('triangle', f, t, d + 0.3, lp); osc('sine', f * 2, t, d + 0.3, filtre('lowpass', 1800, 0.5, kazanc(0.25, lp)));
    },
    harp: function (t, f, d, v, h) { var g = kazanc(0, h); zarf(g, t, 0.004, v, 1.4); osc('sine', f, t, 1.8, g); var g2 = kazanc(0, h); zarf(g2, t, 0.004, v * 0.3, 0.5); osc('triangle', f * 2, t, 0.8, filtre('lowpass', 2400, 0.5, g2)); },
    boing: function (t, f, d, v, h) { // hoplayan bas: yaylı "boing"
      var g = kazanc(0, h); zarf(g, t, 0.01, v, Math.max(0.35, d));
      var o = osc('sine', f * 1.7, t, Math.max(0.5, d * 1.2), g);
      o.frequency.exponentialRampToValueAtTime(f * 0.96, t + 0.14); o.frequency.setTargetAtTime(f, t + 0.14, 0.05);
      var lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 22; lg.gain.setValueAtTime(f * 0.03, t); lg.gain.linearRampToValueAtTime(0, t + 0.3);
      lfo.connect(lg); lg.connect(o.frequency); lfo.start(t); lfo.stop(t + 0.4);
    },
    davul: function (t, f, d, v, h) { var g = kazanc(0, h); zarf(g, t, 0.006, v, 0.28); var o = osc('sine', f * 1.6, t, 0.5, g); o.frequency.exponentialRampToValueAtTime(f, t + 0.07); },
    bip: function (t, f, d, v, h) { var g = kazanc(0, h); zarf(g, t, 0.006, v, 0.12); var o = osc('sine', f, t, 0.2, g); o.frequency.exponentialRampToValueAtTime(f * 1.12, t + 0.05); },
    san: function (t, f, d, v, h) { var g = kazanc(0, h); zarf(g, t, 0.012, v, 0.1); gurultuKaynak(t, 0.14, filtre('bandpass', f || 2800, 1.1, g)); },
    firca: function (t, f, d, v, h) { var g = kazanc(0, h); zarf(g, t, 0.012, v, 0.16); gurultuKaynak(t, 0.2, filtre('lowpass', 1700, 0.5, g)); },
    tik: function (t, f, d, v, h) { var g = kazanc(0, h); zarf(g, t, 0.002, v, 0.03); gurultuKaynak(t, 0.05, filtre('bandpass', f || 2000, 1.6, g)); },
    damla: function (t, f, d, v, h) {
      for (var k = 0; k < 2; k++) {
        var tt = t + k * 0.2, vv = v * (k ? 0.35 : 1), g = kazanc(0, h); zarf(g, tt, 0.004, vv, 0.1);
        var o = osc('sine', f * (k ? 0.99 : 1), tt, 0.2, g); o.frequency.exponentialRampToValueAtTime(f * 1.7, tt + 0.08);
      }
    }
  };
  function notalar(L, dizi, ens, v, bpm, bpb, bar, ofs, hedefDizi) { // "beat:Not:süre ..." → olaylar
    var sn = 60 / bpm, p = dizi.split(/\s+/);
    for (var i = 0; i < p.length; i++) {
      var q = p[i].split(':'); if (q.length < 3) continue;
      L.push({ t: (bar * bpb + parseFloat(q[0])) * sn + (ofs || 0), k: ens, f: nf(q[1]), d: parseFloat(q[2]) * sn, v: v });
    }
  }
  // parça tanımları: bpm, bpb (vuruş/ölçü), ölçüler [{ch: akor notaları, bas: bas notası, m: melodi}], ek: ölçü başına ekstra
  var PARCA = {
    gol: { bpm: 76, bpb: 4, mel: 'ksilo', mv: 0.085, sev: 0.72, bar: [
      { ch: 'C4 E4 G4', bas: 'C3', m: '0:E5:1 1:G5:1 2:E5:1 3:D5:1' },
      { ch: 'A3 C4 E4', bas: 'A2', m: '0:C5:1 1:E5:1 2:A5:1.5 3.5:G5:.5' },
      { ch: 'F3 A3 C4', bas: 'F2', m: '0:A5:1 1:G5:1 2:F5:1 3:E5:1' },
      { ch: 'G3 B3 D4', bas: 'G2', m: '0:D5:1 1:B4:1 2:D5:2' },
      { ch: 'F3 A3 C4', bas: 'F2', m: '0:F5:1 1:A5:1 2:G5:1 3:E5:1' },
      { ch: 'G3 B3 D4', bas: 'G2', m: '0:D5:1 1:E5:1 2:G5:2' }],
      ek: function (L, b, T) { if (b === 1) L.push({ t: T(b, 3.5), k: 'damla', f: 880, d: 0.2, v: 0.045 }); if (b === 3) L.push({ t: T(b, 1.5), k: 'damla', f: 1040, d: 0.2, v: 0.04 }); if (b === 5) L.push({ t: T(b, 3.5), k: 'damla', f: 760, d: 0.2, v: 0.045 }); if (b === 0) L.push({ t: T(b, 2.5), k: 'damla', f: 990, d: 0.2, v: 0.035 }); } },
    terazi: { bpm: 100, bpb: 4, mel: 'akor', mv: 0.05, sev: 0.66, ritim: 1, bar: [
      { ch: 'C4 E4 G4', bas: 'C3', bas2: 'G3', m: '0:E4:.5 .5:G4:.5 1:C5:1 2:B4:.5 2.5:G4:.5 3:E4:1' },
      { ch: 'B3 D4 G4', bas: 'G2', bas2: 'D3', m: '0:D4:.5 .5:G4:.5 1:B4:1 2:A4:.5 2.5:G4:.5 3:D4:1' },
      { ch: 'C4 E4 G4', bas: 'C3', bas2: 'G3', m: '0:E4:.5 .5:G4:.5 1:C5:1 2:E5:1 3:D5:1' },
      { ch: 'A3 C4 F4', bas: 'F2', bas2: 'C3', m: '0:C5:.5 .5:A4:.5 1:F4:1 2:A4:1 3:C5:1' },
      { ch: 'C4 E4 G4', bas: 'C3', bas2: 'G3', m: '0:E5:1 1:C5:1 2:G4:1 3:E4:1' },
      { ch: 'B3 D4 G4', bas: 'G2', bas2: 'D3', m: '0:G4:.5 .5:A4:.5 1:B4:1 2:D5:1 3:B4:1' },
      { ch: 'A3 C4 F4', bas: 'F2', bas2: 'C3', m: '0:A4:1 1:C5:1 2:A4:1 3:G4:1' },
      { ch: 'B3 D4 G4', bas: 'G2', bas2: 'D3', m: '0:G4:1 1:B4:1 2:D5:2' }] },
    maden: { bpm: 66, bpb: 4, mel: 'can', mv: 0.07, sev: 0.66, arp: 1, bar: [
      { ch: 'G4 B4 D5 F#5', bas: 'G2' }, { ch: 'E4 G4 B4 D5', bas: 'E2' }, { ch: 'C5 E5 G5 B5', bas: 'C3' },
      { ch: 'A4 D5 F#5 A5', bas: 'D3' }, { ch: 'G4 B4 D5 F#5', bas: 'G2' }, { ch: 'C5 E5 G5 B5', bas: 'C3' }] },
    dag: { bpm: 84, bpb: 3, mel: 'celesta', mv: 0.085, sev: 0.73, vals: 1, bar: [
      { ch: 'A3 C4 F4', bas: 'F2', m: '0:A4:2 2:C5:1' },
      { ch: 'A3 D4 F4', bas: 'D3', m: '0:D5:2 2:C5:1' },
      { ch: 'D4 F4 Bb4'.replace('Bb4', 'Bb3'), bas: 'Bb2', m: '0:D5:1.5 1.5:C5:.5 2:Bb4:1' },
      { ch: 'G3 C4 E4', bas: 'C3', m: '0:G4:2 2:G4:1' },
      { ch: 'A3 C4 F4', bas: 'F2', m: '0:A4:1 1:C5:1 2:F5:1' },
      { ch: 'A3 C4 E4', bas: 'A2', m: '0:E5:2 2:C5:1' },
      { ch: 'D4 F4 Bb3', bas: 'Bb2', m: '0:D5:1 1:C5:1 2:Bb4:1' },
      { ch: 'G3 C4 E4', bas: 'C3', m: '0:G4:2 2:E4:1' }] },
    fener: { bpm: 70, bpb: 4, mel: 'marimba', mv: 0.085, sev: 0.64, bar: [
      { ch: 'D4 F#4 A4', bas: 'D3', m: '0:F#5:1.5 1.5:E5:.5 2:D5:1 3:A4:1' },
      { ch: 'B3 D4 F#4', bas: 'B2', m: '0:B4:1 1:D5:1 2:F#5:2' },
      { ch: 'G3 B3 D4', bas: 'G2', m: '0:G5:1.5 1.5:F#5:.5 2:E5:1 3:D5:1' },
      { ch: 'A3 C#4 E4', bas: 'A2', m: '0:C#5:1 1:E5:1 2:A4:2' },
      { ch: 'D4 F#4 A4', bas: 'D3', m: '0:D5:1 1:F#5:1 2:A5:1 3:F#5:1' },
      { ch: 'G3 B3 D4', bas: 'G2', m: '0:G5:1 1:E5:1 2:C#5:2' }] },
    tepe: { bpm: 92, bpb: 4, mel: 'flut', mv: 0.075, sev: 0.55, harp: 1, bar: [
      { ch: 'G3 B3 D4', bas: 'G2', m: '0:B4:1 1:D5:1 2:G5:1.5 3.5:F#5:.5' },
      { ch: 'E3 G3 C4', bas: 'C3', m: '0:E5:1 1:G5:1 2:E5:1 3:C5:1' },
      { ch: 'G3 B3 D4', bas: 'G2', m: '0:D5:1.5 1.5:E5:.5 2:D5:1 3:B4:1' },
      { ch: 'F#3 A3 D4', bas: 'D3', m: '0:A4:1 1:D5:1 2:F#5:2' },
      { ch: 'E3 G3 B3', bas: 'E3', m: '0:G5:1 1:E5:1 2:B4:1 3:E5:1' },
      { ch: 'E3 G3 C4', bas: 'C3', m: '0:G5:1.5 1.5:E5:.5 2:C5:2' },
      { ch: 'F#3 A3 D4', bas: 'D3', m: '0:A4:1 1:C5:1 2:D5:1 3:F#5:1' },
      { ch: 'G3 B3 D4', bas: 'G2', m: '0:G5:2 2:D5:1 3:B4:1' }] },
    harita: { bpm: 120, bpb: 4, mel: 'pluk', mv: 0.085, sev: 0.84, tren: 1, bar: [
      { ch: 'C4 E4 G4', bas: 'C3', bas2: 'G2', m: '0:E5:1 1:E5:.5 1.5:G5:.5 2:E5:1 3:C5:1' },
      { ch: 'C4 E4 G4', bas: 'C3', bas2: 'G2', m: '0:D5:1 1:D5:.5 1.5:E5:.5 2:C5:2' },
      { ch: 'C4 F4 A4', bas: 'F2', bas2: 'C3', m: '0:F5:1 1:F5:.5 1.5:A5:.5 2:F5:1 3:C5:1' },
      { ch: 'C4 E4 G4', bas: 'C3', bas2: 'G2', m: '0:E5:1 1:D5:1 2:C5:2' },
      { ch: 'C4 E4 G4', bas: 'C3', bas2: 'G2', m: '0:E5:1 1:E5:.5 1.5:G5:.5 2:E5:1 3:G5:1' },
      { ch: 'B3 D4 G4', bas: 'G2', bas2: 'D3', m: '0:D5:1 1:D5:.5 1.5:F5:.5 2:D5:1 3:B4:1' },
      { ch: 'C4 E4 G4', bas: 'C3', bas2: 'G2', m: '0:C5:1 1:E5:1 2:G5:2' },
      { ch: 'C4 F4 A4', bas: 'F2', bas2: 'C3', m: '0:A5:1 1:F5:1 2:C5:2' },
      { ch: 'B3 D4 G4', bas: 'G2', bas2: 'D3', m: '0:B4:1 1:D5:1 2:G5:1 3:F5:1' },
      { ch: 'C4 E4 G4', bas: 'C3', bas2: 'G2', m: '0:E5:1 1:D5:1 2:C5:2' }] },
    tekerlek: { bpm: 108, bpb: 4, mel: 'ksilo', mv: 0.08, sev: 0.66, kasaba: 1, bar: [
      { ch: 'C4 E4 G4', bas: 'C3', bas2: 'G2', m: '0:G4:.5 .5:C5:.5 1:E5:1 2:D5:.5 2.5:C5:.5 3:G4:1' },
      { ch: 'C4 F4 A4', bas: 'F2', bas2: 'C3', m: '0:A4:.5 .5:C5:.5 1:F5:1 2:E5:.5 2.5:C5:.5 3:A4:1' },
      { ch: 'B3 D4 G4', bas: 'G2', bas2: 'D3', m: '0:B4:.5 .5:D5:.5 1:G5:1 2:F5:.5 2.5:D5:.5 3:B4:1' },
      { ch: 'C4 E4 G4', bas: 'C3', bas2: 'G2', m: '0:E5:1 1:D5:.5 1.5:C5:.5 2:C5:2' },
      { ch: 'C4 E4 G4', bas: 'C3', bas2: 'G2', m: '0:E5:.5 .5:G5:.5 1:E5:1 2:C5:.5 2.5:E5:.5 3:G4:1' },
      { ch: 'C4 F4 A4', bas: 'F2', bas2: 'C3', m: '0:F5:.5 .5:A5:.5 1:F5:1 2:C5:.5 2.5:F5:.5 3:A4:1' },
      { ch: 'B3 D4 G4', bas: 'G2', bas2: 'D3', m: '0:D5:1 1:G5:1 2:F5:1 3:D5:1' },
      { ch: 'C4 E4 G4', bas: 'C3', bas2: 'G2', m: '0:C5:1 1:E5:1 2:C5:2' }],
      ek: function (L, b, T) { if (b === 3 || b === 7) { L.push({ t: T(b, 3), k: 'korna', f: nf('G4'), d: 0.12, v: 0.03 }); L.push({ t: T(b, 3.5), k: 'korna', f: nf('C5'), d: 0.16, v: 0.034 }); } } },
    selale: { bpm: 72, bpb: 4, mel: 'harp', mv: 0.06, sev: 0.68, su: 1, bar: [
      { ch: 'D4 F#4 A4 C#5', bas: 'D3', m: '0:A5:1.5 1.5:F#5:.5 2:E5:2' },
      { ch: 'B3 D4 F#4 A4', bas: 'B2', m: '0:D5:1 1:F#5:1 2:B5:2' },
      { ch: 'G3 B3 D4 F#4', bas: 'G2', m: '0:B5:1.5 1.5:A5:.5 2:F#5:2' },
      { ch: 'A3 C#4 E4 G4', bas: 'A2', m: '0:E5:1 1:A5:1 2:G5:2' },
      { ch: 'D4 F#4 A4 C#5', bas: 'D3', m: '0:F#5:1.5 1.5:E5:.5 2:D5:2' },
      { ch: 'B3 D4 F#4 A4', bas: 'B2', m: '0:D5:1 1:F#5:1 2:A5:2' },
      { ch: 'G3 B3 D4 E4', bas: 'G2', m: '0:G5:1 1:F#5:1 2:E5:1 3:D5:1' },
      { ch: 'A3 C#4 E4 G4', bas: 'A2', m: '0:C#5:2 2:A4:2' }] },
    zipzip: { bpm: 104, bpb: 4, mel: 'marimba', mv: 0.08, sev: 0.62, zip: 1, bar: [
      { ch: 'F4 A4 C5', bas: 'F2', bas2: 'C3', m: '0:A4:.5 .5:C5:.5 1:F5:1 2:E5:.5 2.5:C5:.5 3:A4:1' },
      { ch: 'F4 A4 C5', bas: 'F2', bas2: 'C3', m: '0:C5:.5 .5:F5:.5 1:A5:1 2:G5:.5 2.5:E5:.5 3:C5:1' },
      { ch: 'Bb3 D4 F4', bas: 'Bb2', bas2: 'F3', m: '0:D5:.5 .5:F5:.5 1:Bb5:1 2:A5:.5 2.5:F5:.5 3:D5:1' },
      { ch: 'C4 E4 G4', bas: 'C3', bas2: 'G2', m: '0:E5:1 1:G5:1 2:E5:1 3:C5:1' },
      { ch: 'F4 A4 C5', bas: 'F2', bas2: 'C3', m: '0:A5:.5 .5:G5:.5 1:F5:1 2:A4:.5 2.5:C5:.5 3:F5:1' },
      { ch: 'Bb3 D4 F4', bas: 'Bb2', bas2: 'F3', m: '0:F5:.5 .5:D5:.5 1:Bb4:1 2:D5:.5 2.5:F5:.5 3:A5:1' },
      { ch: 'C4 E4 G4', bas: 'C3', bas2: 'G2', m: '0:G5:1 1:E5:1 2:C5:1 3:E5:1' },
      { ch: 'F4 A4 C5', bas: 'F2', bas2: 'C3', m: '0:F5:1 1:A4:1 2:F5:2' }] },
    renk: { bpm: 80, bpb: 4, mel: 'celesta', mv: 0.085, sev: 0.62, renk: 1, bar: [
      { ch: 'G3 B3 D4 F#4', bas: 'G2', m: '0:D6:1 1:B5:1 2:G5:2' },
      { ch: 'E3 G3 B3 D4', bas: 'E2', m: '0:B5:1 1:G5:1 2:E5:1 3:G5:1' },
      { ch: 'C4 E4 G4 B4', bas: 'C3', m: '0:E5:1 1:G5:1 2:B5:2' },
      { ch: 'D4 F#4 A4 C5', bas: 'D3', m: '0:A5:1.5 1.5:F#5:.5 2:D5:2' },
      { ch: 'G3 B3 D4 F#4', bas: 'G2', m: '0:G5:1 1:B5:1 2:D6:2' },
      { ch: 'E3 G3 B3 D4', bas: 'E2', m: '0:E6:1 1:D6:1 2:B5:2' },
      { ch: 'C4 E4 G4 B4', bas: 'C3', m: '0:C6:1 1:B5:1 2:G5:1 3:E5:1' },
      { ch: 'D4 F#4 A4 C5', bas: 'D3', m: '0:F#5:2 2:G5:2' }] },
    final: { bpm: 112, bpb: 4, mel: 'can', mv: 0.07, sev: 0.58, kutlama: 1, bar: [
      { ch: 'C4 E4 G4', bas: 'C3', m: '0:C5:.5 .5:E5:.5 1:G5:1 2:E5:.5 2.5:G5:.5 3:G5:1' },
      { ch: 'B3 D4 G4', bas: 'G2', m: '0:D5:.5 .5:G5:.5 1:G5:1 2:F5:.5 2.5:D5:.5 3:D5:1' },
      { ch: 'A3 C4 E4', bas: 'A2', m: '0:C5:.5 .5:E5:.5 1:A5:1 2:G5:.5 2.5:E5:.5 3:E5:1' },
      { ch: 'A3 C4 F4', bas: 'F2', m: '0:F5:.5 .5:A5:.5 1:A5:1 2:G5:.5 2.5:F5:.5 3:C5:1' },
      { ch: 'C4 E4 G4', bas: 'C3', m: '0:C5:.5 .5:E5:.5 1:G5:1 2:E5:.5 2.5:G5:.5 3:G5:1' },
      { ch: 'B3 D4 G4', bas: 'G2', m: '0:B4:.5 .5:D5:.5 1:G5:1 2:F5:1 3:D5:1' },
      { ch: 'A3 C4 F4', bas: 'F2', m: '0:A4:.5 .5:C5:.5 1:F5:1 2:A5:1 3:G5:1' },
      { ch: 'C4 E4 G4', bas: 'C3', m: '0:G5:1 1:E5:1 2:C5:2' }] },
    muzik: { bpm: 92, bpb: 4, mel: 'ksilo', mv: 0.085, sev: 0.66, orman: 1, b2: 1, bar: [
      { ch: 'C4 E4 G4', bas: 'C3', bas2: 'G2', m: '0:E5:.5 .5:G5:.5 1:A5:1 2:G5:.5 2.5:E5:.5 3:D5:1' },
      { ch: 'A3 C4 E4', bas: 'A2', bas2: 'E3', m: '0:C5:.5 .5:E5:.5 1:G5:1 2:E5:1 3:D5:1' },
      { ch: 'F3 A3 C4', bas: 'F2', bas2: 'C3', m: '0:A5:.5 .5:G5:.5 1:E5:1 2:C5:.5 2.5:D5:.5 3:E5:1' },
      { ch: 'G3 B3 D4', bas: 'G2', bas2: 'D3', m: '0:D5:1 1:G5:1 2:E5:2' },
      { ch: 'C4 E4 G4', bas: 'C3', bas2: 'G2', m: '0:E5:.5 .5:G5:.5 1:A5:1 2:G5:1 3:E5:1' },
      { ch: 'A3 C4 E4', bas: 'A2', bas2: 'E3', m: '0:C5:1 1:E5:.5 1.5:G5:.5 2:A5:2' },
      { ch: 'F3 A3 C4', bas: 'F2', bas2: 'C3', m: '0:A5:1 1:G5:.5 1.5:E5:.5 2:D5:1 3:C5:1' },
      { ch: 'G3 B3 D4', bas: 'G2', bas2: 'D3', m: '0:D5:1 1:E5:1 2:G5:1 3:D5:1' }] },
    makara: { bpm: 96, bpb: 4, mel: 'pluk', mv: 0.08, sev: 0.72, mak: 1, b2: 1, bar: [
      { ch: 'G3 B3 D4', bas: 'G2', bas2: 'D3', m: '0:B4:.5 .5:D5:.5 1:G5:1 2:F#5:.5 2.5:D5:.5 3:B4:1' },
      { ch: 'C4 E4 G4', bas: 'C3', bas2: 'G2', m: '0:C5:.5 .5:E5:.5 1:G5:1 2:E5:1 3:C5:1' },
      { ch: 'D4 F#4 A4', bas: 'D3', bas2: 'A2', m: '0:D5:.5 .5:F#5:.5 1:A5:1 2:F#5:1 3:D5:1' },
      { ch: 'G3 B3 D4', bas: 'G2', bas2: 'D3', m: '0:B4:1 1:D5:1 2:G5:2' },
      { ch: 'E4 G4 B4', bas: 'E3', bas2: 'B2', m: '0:G5:.5 .5:E5:.5 1:B4:1 2:E5:.5 2.5:G5:.5 3:B5:1' },
      { ch: 'C4 E4 G4', bas: 'C3', bas2: 'G2', m: '0:C5:1 1:E5:1 2:G5:1 3:E5:1' },
      { ch: 'D4 F#4 A4', bas: 'D3', bas2: 'A2', m: '0:A4:.5 .5:D5:.5 1:F#5:1 2:A5:1 3:F#5:1' },
      { ch: 'D4 F#4 A4', bas: 'D3', bas2: 'A2', m: '0:D5:1 1:A4:1 2:D5:2' }] },
    elek: { bpm: 78, bpb: 4, mel: 'celesta', mv: 0.08, sev: 0.68, kum: 1, bar: [
      { ch: 'D4 F#4 A4', bas: 'D3', m: '0:A4:1 1:D5:1 2:F#5:1.5 3.5:E5:.5' },
      { ch: 'G3 B3 D4', bas: 'G2', m: '0:D5:1 1:B4:1 2:G5:2' },
      { ch: 'A3 C#4 E4', bas: 'A2', m: '0:E5:1 1:A5:1 2:G5:1 3:E5:1' },
      { ch: 'B3 D4 F#4', bas: 'B2', m: '0:F#5:1.5 1.5:E5:.5 2:D5:2' },
      { ch: 'G3 B3 D4', bas: 'G2', m: '0:G5:1 1:F#5:1 2:E5:1 3:D5:1' },
      { ch: 'A3 C#4 E4', bas: 'A2', m: '0:C#5:1 1:E5:1 2:A4:2' }] },
    buz: { bpm: 72, bpb: 4, mel: 'can', mv: 0.06, sev: 0.7, buzz: 1, bar: [
      { ch: 'A3 C4 E4', bas: 'A2', m: '0:E5:1.5 1.5:C5:.5 2:A4:2' },
      { ch: 'F3 A3 C4', bas: 'F2', m: '0:A4:1 1:C5:1 2:F5:2' },
      { ch: 'C4 E4 G4', bas: 'C3', m: '0:G5:1.5 1.5:E5:.5 2:C5:2' },
      { ch: 'G3 B3 D4', bas: 'G2', m: '0:D5:1 1:G5:1 2:B4:2' },
      { ch: 'F3 A3 C4', bas: 'F2', m: '0:C5:1 1:A4:1 2:C5:2' },
      { ch: 'E3 G#3 B3', bas: 'E2', m: '0:B4:1 1:G#4:1 2:E5:2' }] },
    tohum: { bpm: 100, bpb: 4, mel: 'marimba', mv: 0.08, sev: 0.66, tohum: 1, b2: 1, bar: [
      { ch: 'F4 A4 C5', bas: 'F2', bas2: 'C3', m: '0:F5:.5 .5:G5:.5 1:A5:1 2:G5:.5 2.5:F5:.5 3:C5:1' },
      { ch: 'Bb3 D4 F4', bas: 'Bb2', bas2: 'F3', m: '0:D5:.5 .5:F5:.5 1:A5:1 2:F5:1 3:D5:1' },
      { ch: 'C4 E4 G4', bas: 'C3', bas2: 'G2', m: '0:E5:.5 .5:G5:.5 1:A5:1 2:G5:1 3:E5:1' },
      { ch: 'F4 A4 C5', bas: 'F2', bas2: 'C3', m: '0:F5:1 1:A5:1 2:C5:2' },
      { ch: 'D4 F4 A4', bas: 'D3', bas2: 'A2', m: '0:A5:.5 .5:F5:.5 1:D5:1 2:F5:1 3:A5:1' },
      { ch: 'Bb3 D4 F4', bas: 'Bb2', bas2: 'F3', m: '0:F5:1 1:D5:1 2:F5:.5 2.5:A5:.5 3:G5:1' },
      { ch: 'C4 E4 G4', bas: 'C3', bas2: 'G2', m: '0:G5:1 1:E5:1 2:G5:1 3:A5:1' },
      { ch: 'C4 E4 G4', bas: 'C3', bas2: 'G2', m: '0:G5:1 1:E5:1 2:C5:2' }] },
    elektrik: { bpm: 112, bpb: 4, mel: 'celesta', mv: 0.07, sev: 0.66, elk: 1, b2: 1, bar: [
      { ch: 'A3 C#4 E4', bas: 'A2', bas2: 'E3', m: '0:E5:.5 .5:A5:.5 1:A5:1 2:E5:.5 2.5:C#5:.5 3:E5:1' },
      { ch: 'D4 F#4 A4', bas: 'D3', bas2: 'A2', m: '0:F#5:.5 .5:A5:.5 1:F#5:1 2:D5:1 3:F#5:1' },
      { ch: 'E4 G#4 B4', bas: 'E3', bas2: 'B2', m: '0:G#5:.5 .5:B5:.5 1:G#5:1 2:E5:1 3:G#5:1' },
      { ch: 'A3 C#4 E4', bas: 'A2', bas2: 'E3', m: '0:A5:1 1:E5:1 2:C#5:2' },
      { ch: 'F#3 A3 C#4', bas: 'F#2', bas2: 'C#3', m: '0:C#5:.5 .5:E5:.5 1:A5:1 2:F#5:1 3:E5:1' },
      { ch: 'D4 F#4 A4', bas: 'D3', bas2: 'A2', m: '0:D5:.5 .5:F#5:.5 1:A5:1 2:F#5:1 3:D5:1' },
      { ch: 'E4 G#4 B4', bas: 'E3', bas2: 'B2', m: '0:E5:.5 .5:G#5:.5 1:B5:1 2:G#5:1 3:E5:1' },
      { ch: 'E4 G#4 B4', bas: 'E3', bas2: 'B2', m: '0:B4:1 1:E5:1 2:E5:2' }] },
    pinar: { bpm: 76, bpb: 4, mel: 'marimba', mv: 0.07, sev: 0.7, pin: 1, bar: [
      { ch: 'E3 G3 B3', bas: 'E2', m: '0:B4:1.5 1.5:G4:.5 2:E5:2' },
      { ch: 'C4 E4 G4', bas: 'C3', m: '0:G5:1 1:E5:1 2:C5:2' },
      { ch: 'G3 B3 D4', bas: 'G2', m: '0:D5:1.5 1.5:B4:.5 2:G5:2' },
      { ch: 'D4 F#4 A4', bas: 'D3', m: '0:A5:1 1:F#5:1 2:D5:2' },
      { ch: 'E3 G3 B3', bas: 'E2', m: '0:E5:1 1:G5:1 2:G5:1 3:E5:1' },
      { ch: 'D4 F#4 A4', bas: 'D3', m: '0:F#5:1.5 1.5:A4:.5 2:B4:2' }] },
    balon: { bpm: 70, bpb: 4, mel: 'flut', mv: 0.06, sev: 0.62, bln: 1, bar: [
      { ch: 'D4 F#4 A4', bas: 'D3', m: '0:A4:1 1:D5:1 2:F#5:2' },
      { ch: 'A3 C#4 E4', bas: 'A2', m: '0:E5:1 1:A5:1 2:E5:2' },
      { ch: 'B3 D4 F#4', bas: 'B2', m: '0:D5:1 1:F#5:1 2:B5:2' },
      { ch: 'G3 B3 D4', bas: 'G2', m: '0:B5:1 1:A5:1 2:G5:2' },
      { ch: 'D4 F#4 A4', bas: 'D3', m: '0:A5:1 1:F#5:1 2:D5:1 3:F#5:1' },
      { ch: 'A3 C#4 E4', bas: 'A2', m: '0:E5:1 1:C#5:1 2:A4:2' }] },
    carpisma: { bpm: 108, bpb: 4, mel: 'marimba', mv: 0.08, sev: 0.66, carp: 1, b2: 1, bar: [
      { ch: 'A3 C4 E4', bas: 'A2', bas2: 'E3', m: '0:A4:.5 .5:C5:.5 1:E5:1 2:E5:.5 2.5:D5:.5 3:C5:1' },
      { ch: 'D4 F4 A4', bas: 'D3', bas2: 'A2', m: '0:D5:.5 .5:F5:.5 1:A5:1 2:A5:.5 2.5:G5:.5 3:F5:1' },
      { ch: 'E4 G#4 B4', bas: 'E3', bas2: 'B2', m: '0:E5:.5 .5:G#5:.5 1:B5:1 2:G#5:1 3:E5:1' },
      { ch: 'A3 C4 E4', bas: 'A2', bas2: 'E3', m: '0:C5:1 1:A4:1 2:E5:2' },
      { ch: 'C4 E4 G4', bas: 'C3', bas2: 'G2', m: '0:G5:.5 .5:E5:.5 1:C5:1 2:E5:.5 2.5:G5:.5 3:A5:1' },
      { ch: 'G3 B3 D4', bas: 'G2', bas2: 'D3', m: '0:G5:.5 .5:D5:.5 1:B4:1 2:D5:1 3:G5:1' },
      { ch: 'F3 A3 C4', bas: 'F2', bas2: 'C3', m: '0:A5:1 1:F5:1 2:C5:1 3:A4:1' },
      { ch: 'E4 G#4 B4', bas: 'E3', bas2: 'B2', m: '0:B4:1 1:G#4:1 2:E5:2' }] },
    ay: { bpm: 66, bpb: 4, mel: 'celesta', mv: 0.07, sev: 0.7, ayy: 1, bar: [
      { ch: 'C4 E4 G4 B4', bas: 'C3', m: '0:G5:2 2:E5:1 3:D5:1' },
      { ch: 'D4 F#4 A4 C5', bas: 'D3', m: '0:A5:2 2:F#5:2' },
      { ch: 'E4 G4 B4 D5', bas: 'E3', m: '0:G5:2 2:B4:2' },
      { ch: 'G3 B3 D4 F#4', bas: 'G2', m: '0:D5:2 2:G5:2' },
      { ch: 'C4 E4 G4 B4', bas: 'C3', m: '0:E5:2 2:C5:1 3:E5:1' },
      { ch: 'D4 F#4 A4 C5', bas: 'D3', m: '0:F#5:2 2:A4:2' }] }
  };
  var parcaOl = {};
  function parcaUret(ad) { // bir döngünün olayları (saniye, döngü başına göre) + döngü uzunluğu
    if (parcaOl[ad]) return parcaOl[ad];
    var P = PARCA[ad], L = [], sn = 60 / P.bpm, bpb = P.bpb, nb = P.bar.length;
    function T(b, beat) { return (b * bpb + beat) * sn; }
    for (var b = 0; b < nb; b++) {
      var B = P.bar[b], ch = B.ch.split(' ');
      if (B.m) notalar(L, B.m, P.mel, P.mv, P.bpm, bpb, b);
      // bas
      if (P.vals) { L.push({ t: T(b, 0), k: 'bas', f: nf(B.bas), d: sn * 2, v: 0.07 }); }
      else if (P.ritim || P.tren || P.b2) { L.push({ t: T(b, 0), k: 'bas', f: nf(B.bas), d: sn * 0.9, v: 0.075 }); L.push({ t: T(b, 2), k: 'bas', f: nf(B.bas2 || B.bas), d: sn * 0.9, v: 0.065 }); }
      else L.push({ t: T(b, 0), k: 'bas', f: nf(B.bas), d: sn * 2.5, v: 0.07 }), L.push({ t: T(b, 2), k: 'bas', f: nf(B.bas), d: sn * 1.5, v: 0.05 });
      // dolgu
      if (P.ritim) { // oom-pah: 2. ve 4. vuruşta akor
        for (var q = 1; q < 4; q += 2) for (var i = 0; i < ch.length; i++) L.push({ t: T(b, q), k: 'akor', f: nf(ch[i]), d: sn * 0.55, v: 0.022 });
        L.push({ t: T(b, 1), k: 'tik', f: 2200, d: 0.05, v: 0.02 }); L.push({ t: T(b, 3), k: 'tik', f: 2200, d: 0.05, v: 0.02 });
      } else if (P.kasaba) { // oyuncak kasaba: oom-pah bas, her vuruşta minik tekerlek tıkı, ksilofon kemeri
        for (var q4 = 1; q4 < 4; q4 += 2) for (var i4 = 0; i4 < ch.length; i4++) L.push({ t: T(b, q4), k: 'marimba', f: nf(ch[i4]), d: sn, v: 0.016 });
        for (var u3 = 0; u3 < 4; u3++) L.push({ t: T(b, u3 + 0.5), k: 'tik', f: 2400, d: 0.04, v: 0.013 });
      } else if (P.su) { // akan su: yumuşak harp arpeji (sekizlikler yukarı-aşağı) + pad + ara sıra damla
        var sd = [0, 1, 2, 3, 2, 1, 2, 3];
        for (var s2 = 0; s2 < 8; s2++) L.push({ t: T(b, s2 * 0.5), k: 'harp', f: nf(ch[sd[s2]]) * 2, d: sn, v: s2 === 0 ? 0.034 : 0.024 });
        for (var j5 = 0; j5 < 3; j5++) L.push({ t: T(b, 0), k: 'pad', f: nf(ch[j5]), d: sn * 4, v: 0.016 });
        if (b % 2 === 1) L.push({ t: T(b, 3.5), k: 'damla', f: 1180, d: 0.2, v: 0.026 });
      } else if (P.zip) { // hoplayan bas: her vuruşta "boing", arada marimba akoru
        L.push({ t: T(b, 1), k: 'boing', f: nf(B.bas) * 2, d: sn * 0.6, v: 0.05 }); L.push({ t: T(b, 3), k: 'boing', f: nf(B.bas2 || B.bas) * 2, d: sn * 0.6, v: 0.045 });
        for (var q5 = 0.5; q5 < 4; q5 += 1) for (var i5 = 0; i5 < 3; i5++) L.push({ t: T(b, q5), k: 'marimba', f: nf(ch[i5]), d: sn * 0.5, v: 0.012 });
      } else if (P.renk) { // renk bahçesi: parlak celesta ışıltısı + geniş yumuşak pad
        for (var j6 = 0; j6 < ch.length; j6++) L.push({ t: T(b, 0), k: 'pad', f: nf(ch[j6]), d: sn * 4, v: 0.02 });
        var rd = [0, 2, 1, 3, 2, 3, 1, 2];
        for (var r2 = 0; r2 < 8; r2++) L.push({ t: T(b, r2 * 0.5), k: 'celesta', f: nf(ch[rd[r2]]) * 2, d: sn, v: 0.018 });
        L.push({ t: T(b, 0), k: 'san', f: 3200, d: 0.1, v: 0.014 });
      } else if (P.orman) { // müzik ormanı: yumuşak davul vuruşu, ahşap tıkı, ksilofon yankısı
        L.push({ t: T(b, 0), k: 'davul', f: 98, d: sn, v: 0.05 }); L.push({ t: T(b, 2), k: 'davul', f: 123, d: sn, v: 0.036 });
        for (var o1 = 1; o1 < 4; o1 += 2) { L.push({ t: T(b, o1), k: 'tik', f: 1500, d: 0.04, v: 0.012 }); for (var o2 = 0; o2 < 3; o2++) L.push({ t: T(b, o1 + 0.02 * o2), k: 'marimba', f: nf(ch[o2]), d: sn, v: 0.014 }); }
        L.push({ t: T(b, 3.5), k: 'ksilo', f: nf(ch[2]) * 2, d: sn, v: 0.02 });
      } else if (P.mak) { // makara limanı: çark tıkları (her sekizlikte), marimba akor, iplik gibi akan arpej
        for (var m1 = 0; m1 < 8; m1++) L.push({ t: T(b, m1 * 0.5), k: 'tik', f: m1 % 2 ? 2300 : 1700, d: 0.04, v: m1 % 4 === 0 ? 0.018 : 0.011 });
        for (var m2 = 1; m2 < 4; m2 += 2) for (var m3 = 0; m3 < 3; m3++) L.push({ t: T(b, m2), k: 'marimba', f: nf(ch[m3]), d: sn, v: 0.016 });
      } else if (P.kum) { // elek kumsalı: kum gibi hışırtı, uzun akor, yavaş harp arpeji
        for (var k1 = 0; k1 < 3; k1++) L.push({ t: T(b, 0), k: 'pad', f: nf(ch[k1]), d: sn * 4, v: 0.02 });
        for (var k3 = 0; k3 < 8; k3++) L.push({ t: T(b, k3 * 0.5), k: 'san', f: 2600, d: 0.08, v: k3 % 2 ? 0.007 : 0.011 });
        L.push({ t: T(b, 1), k: 'firca', f: 0, d: 0.1, v: 0.016 }); L.push({ t: T(b, 3), k: 'firca', f: 0, d: 0.1, v: 0.016 });
        var kh = [0, 1, 2, 1]; for (var k4 = 0; k4 < 4; k4++) L.push({ t: T(b, k4 + 0.5), k: 'harp', f: nf(ch[kh[k4]]), d: sn, v: 0.02 });
      } else if (P.buzz) { // buz köyü: soğuk berrak çan, uzun pad, ara sıra kristal tıngı
        for (var z1 = 0; z1 < ch.length; z1++) L.push({ t: T(b, 0), k: 'pad', f: nf(ch[z1]), d: sn * 4, v: 0.02 });
        L.push({ t: T(b, 0.5), k: 'can', f: nf(ch[2]) * 2, d: sn, v: 0.02 }); L.push({ t: T(b, 2.5), k: 'can', f: nf(ch[1]) * 2, d: sn, v: 0.016 });
        L.push({ t: T(b, 3.5), k: 'san', f: 3000, d: 0.1, v: 0.008 });
      } else if (P.tohum) { // tohum çiftliği: neşeli, büyüyen; yumuşak çekilmiş tel akoru, adım tıkı
        for (var h1 = 1; h1 < 4; h1 += 2) for (var h2 = 0; h2 < 3; h2++) L.push({ t: T(b, h1 + 0.03 * h2), k: 'pluk', f: nf(ch[h2]), d: sn, v: 0.017 });
        for (var h3 = 0; h3 < 4; h3++) L.push({ t: T(b, h3), k: 'tik', f: 1400, d: 0.04, v: 0.011 });
        L.push({ t: T(b, 3.5), k: 'marimba', f: nf(ch[0]) * 2, d: sn, v: 0.018 });
      } else if (P.elk) { // ampul kasabası: yumuşak "bip" arpeji (sekizlik) + her vuruşta alçak nabız
        var ed = [0, 1, 2, 1, 2, 1, 2, 1];
        for (var e1 = 0; e1 < 8; e1++) L.push({ t: T(b, e1 * 0.5), k: 'bip', f: nf(ch[ed[e1]]) * 2, d: 0.1, v: e1 % 2 ? 0.011 : 0.017 });
        for (var e2 = 0; e2 < 3; e2++) L.push({ t: T(b, 0), k: 'pad', f: nf(ch[e2]), d: sn * 4, v: 0.015 });
      } else if (P.pin) { // karga pınarı: damlalar, yuvarlak marimba arpeji, yumuşak pad
        for (var p1 = 0; p1 < 3; p1++) L.push({ t: T(b, 0), k: 'pad', f: nf(ch[p1]), d: sn * 4, v: 0.016 });
        for (var p2 = 0; p2 < 4; p2++) L.push({ t: T(b, p2), k: 'marimba', f: nf(ch[[0, 2, 1, 2][p2]]) * 2, d: sn, v: 0.016 });
        L.push({ t: T(b, 1.5 + (b % 2) * 1), k: 'damla', f: 1050 - 120 * (b % 3), d: 0.2, v: 0.03 });
      } else if (P.bln) { // balon vadisi: havada süzülen: uzun pad, nefes gibi yükselen hışırtı, ışıltı
        for (var l1 = 0; l1 < 3; l1++) L.push({ t: T(b, 0), k: 'pad', f: nf(ch[l1]), d: sn * 4, v: 0.022 });
        L.push({ t: T(b, 0), k: 'firca', f: 0, d: 0.2, v: 0.012 }); L.push({ t: T(b, 2), k: 'harp', f: nf(ch[2]) * 2, d: sn, v: 0.016 });
        L.push({ t: T(b, 3.5), k: 'san', f: 3000, d: 0.1, v: 0.008 });
      } else if (P.carp) { // top pisti: ağır "dum" + hafif "tik" toplar, marimba vuruşları
        L.push({ t: T(b, 0), k: 'davul', f: 82, d: sn, v: 0.055 }); L.push({ t: T(b, 2), k: 'davul', f: 110, d: sn, v: 0.03 });
        for (var c1 = 0; c1 < 4; c1++) L.push({ t: T(b, c1 + 0.5), k: 'tik', f: 1900 + 200 * (c1 % 2), d: 0.04, v: 0.013 });
        for (var c2 = 1; c2 < 4; c2 += 2) for (var c3 = 0; c3 < 3; c3++) L.push({ t: T(b, c2), k: 'marimba', f: nf(ch[c3]), d: sn, v: 0.014 });
      } else if (P.ayy) { // ay istasyonu: yavaş, ağır çekimde süzülen; geniş pad, uzak çan yankısı, yıldız ışıltısı
        for (var y1 = 0; y1 < ch.length; y1++) L.push({ t: T(b, 0), k: 'pad', f: nf(ch[y1]), d: sn * 4, v: 0.019 });
        L.push({ t: T(b, 2), k: 'can', f: nf(ch[ch.length - 1]), d: sn, v: 0.02 });
        L.push({ t: T(b, 1), k: 'celesta', f: nf(ch[2]) * 2, d: sn, v: 0.012 });
        L.push({ t: T(b, 3.5), k: 'san', f: 3200, d: 0.1, v: b % 2 ? 0.008 : 0.011 });
      } else if (P.arp) { // kristal arpej: sekiz sekizlik
        var ds = [0, 1, 2, 3, 2, 1, 2, 1];
        for (var a = 0; a < 8; a++) L.push({ t: T(b, a * 0.5), k: 'can', f: nf(ch[ds[a]]), d: sn, v: a === 0 ? 0.07 : 0.045 });
        if (b % 2 === 1) L.push({ t: T(b, 2.5), k: 'can', f: nf(ch[3]) * 0.5 * 2, d: sn, v: 0.03 });
        for (var j = 0; j < 3; j++) L.push({ t: T(b, 0), k: 'pad', f: nf(ch[j]) / 2, d: sn * 4, v: 0.02 });
      } else if (P.vals) { // vals: 2. ve 3. vuruşta yumuşak akor, çıngırak
        for (var q2 = 1; q2 < 3; q2++) for (var i2 = 0; i2 < ch.length; i2++) L.push({ t: T(b, q2), k: 'celesta', f: nf(ch[i2]), d: sn, v: 0.018 });
        for (var z = 0; z < 3; z++) L.push({ t: T(b, z), k: 'san', f: 3000, d: 0.1, v: z === 0 ? 0.022 : 0.014 });
        if (b % 2 === 0) { L.push({ t: T(b, 0.02), k: 'can', f: nf('F5'), d: sn, v: 0.02 }); L.push({ t: T(b, 0.1), k: 'can', f: nf('A5'), d: sn, v: 0.014 }); }
      } else if (P.harp) { // hafif harp: sekizlik arpej, alçak
        var hd = [0, 1, 2, 1, 2, 1, 0, 1];
        for (var h = 0; h < 8; h++) L.push({ t: T(b, h * 0.5), k: 'pluk', f: nf(ch[hd[h]]) * 2, d: sn, v: 0.028 });
        for (var j3 = 0; j3 < 3; j3++) L.push({ t: T(b, 0), k: 'pad', f: nf(ch[j3]), d: sn * 4, v: 0.016 });
      } else if (P.tren) { // tren: her vuruşta yumuşak "puf", arada tık; akor yarım vuruşta
        for (var u = 0; u < 4; u++) { L.push({ t: T(b, u), k: 'firca', f: 0, d: 0.1, v: u % 2 ? 0.02 : 0.03 }); L.push({ t: T(b, u + 0.5), k: 'tik', f: 1900, d: 0.04, v: 0.016 }); }
        for (var q3 = 1; q3 < 4; q3 += 2) for (var i3 = 0; i3 < ch.length; i3++) L.push({ t: T(b, q3), k: 'marimba', f: nf(ch[i3]), d: sn, v: 0.02 });
      } else if (P.kutlama) { // sevinç: marimba sekizlik arpej + hafif şakırtı
        var kd = [0, 1, 2, 1, 2, 1, 2, 1];
        for (var k2 = 0; k2 < 8; k2++) L.push({ t: T(b, k2 * 0.5), k: 'marimba', f: nf(ch[kd[k2] % 3]), d: sn, v: 0.032 });
        for (var u2 = 0; u2 < 4; u2++) L.push({ t: T(b, u2 + 0.5), k: 'san', f: 3000, d: 0.1, v: 0.014 });
        L.push({ t: T(b, 0), k: 'san', f: 3000, d: 0.1, v: 0.02 });
      } else { // sakin: akor yastığı + hafif arpej (ksilo/marimba için)
        for (var j4 = 0; j4 < 3; j4++) L.push({ t: T(b, 0), k: 'pad', f: nf(ch[j4]), d: sn * 4, v: 0.02 });
        if (ad === 'fener') for (var f2 = 0; f2 < 4; f2++) L.push({ t: T(b, f2), k: 'marimba', f: nf(ch[[0, 2, 1, 2][f2]]), d: sn, v: 0.026 });
      }
      if (P.ek) P.ek(L, b, T);
    }
    L.sort(function (a, c) { return a.t - c.t; });
    return parcaOl[ad] = { ol: L, uz: nb * bpb * sn };
  }

  var muzikBus = null, muzikIst = null, muzikCal = null, muzikKisUntil = 0, muzikKisKat = 1, muzikTimer = null;
  function muzikBusKur() {
    if (muzikBus || !ctx) return;
    muzikBus = ctx.createGain(); muzikBus.gain.value = 1;
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3000; lp.Q.value = 0.4;
    muzikBus.connect(lp); lp.connect(ana);
  }
  function muzikDuzey() { // anlatıcı konuşurken ya da muzikKis() çağrılınca kısılır
    if (!muzikBus || !ctx) return;
    var kisik = !!simdiki || Date.now() < muzikKisUntil;
    muzikBus.gain.setTargetAtTime(kisik ? 0.3 : 1, ctx.currentTime, kisik ? 0.2 : 0.7);
  }
  function muzikZamanla(c) { // çalan parçanın önümüzdeki ~1,6 sn'lik notalarını sıraya koy
    var P = parcaUret(c.ad), ufuk = ctx.currentTime + 1.6, n = 0;
    while (n++ < 400) {
      if (c.i >= P.ol.length) { c.i = 0; c.t0 += P.uz; }
      var e = P.ol[c.i], t = c.t0 + e.t;
      if (t > ufuk) break;
      if (t >= ctx.currentTime - 0.05) { try { ENS[e.k](Math.max(t, ctx.currentTime), e.f, e.d, e.v, c.g); } catch (x) { hata('muzik not', x); } }
      c.i++;
    }
  }
  function muzikBaslat(ad) {
    muzikBusKur();
    var eski = muzikCal;
    if (eski) { // yumuşak geçiş: eskiyi 2 sn'de söndür
      try { eski.g.gain.cancelScheduledValues(ctx.currentTime); eski.g.gain.setTargetAtTime(0, ctx.currentTime, 0.6); } catch (e) {}
      setTimeout(function () { try { eski.g.disconnect(); } catch (e) {} }, 6000);
    }
    var g = ctx.createGain(); g.gain.value = 0; g.connect(muzikBus);
    g.gain.setTargetAtTime(PARCA[ad].sev, ctx.currentTime + 0.4, 0.8);
    muzikCal = { ad: ad, g: g, i: 0, t0: ctx.currentTime + 0.5 };
    muzikDuzey();
  }
  function muzikTik() {
    try {
      if (!muzikIst && !muzikCal) return;
      if (!hazir()) return;
      if (muzikIst !== (muzikCal && muzikCal.ad)) {
        if (muzikIst) muzikBaslat(muzikIst);
        else if (muzikCal) { var e = muzikCal; muzikCal = null; e.g.gain.cancelScheduledValues(ctx.currentTime); e.g.gain.setTargetAtTime(0, ctx.currentTime, 0.6); setTimeout(function () { try { e.g.disconnect(); } catch (x) {} }, 6000); }
      }
      if (muzikCal) { muzikZamanla(muzikCal); if (muzikKisUntil && Date.now() > muzikKisUntil) { muzikKisUntil = 0; muzikDuzey(); } }
    } catch (e) { hata('muzik tik', e); }
  }
  // SES.muzik(ad): 'gol'|'terazi'|'maden'|'dag'|'fener'|'tepe'|'harita'|'final' (ada kimlikleri de olur: miknatis, kaydirak, isik, ruzgar); boş/null → müziği yumuşakça kapat.
  SES.muzik = function (ad) {
    try {
      var a = ad ? MUZIK_AD[String(ad)] : null;
      if (ad && !a) return false;
      muzikIst = a || null;
      if (!muzikTimer) muzikTimer = setInterval(muzikTik, 200);
      muzikTik();
      return true;
    } catch (e) { hata('muzik', e); return false; }
  };
  // SES.muzikKis(sn): müziği sn saniye (varsayılan 1,5) ek olarak kıs (ör. kutlama çanı); anlatıcı konuşurken zaten otomatik kısılır.
  SES.muzikKis = function (sn) {
    try { muzikKisUntil = Date.now() + (sn == null ? 1.5 : sn) * 1000; muzikDuzey(); } catch (e) { hata('muzikKis', e); }
    return true;
  };
  SES.muzikAdi = function () { return muzikIst; };
  SES._parcaOlay = function (ad) { return PARCA[ad] ? parcaUret(ad) : null; }; // test: notaların listesi (ses çalmaz)
  // test düzeneği (çevrimdışı ölçüm): [0,sn) aralığındaki tüm notaları ctx'e yazar; ses çalmaz
  SES._muzikSinama = function (ad, sn) {
    kur(); muzikBusKur(); var g = ctx.createGain(); g.gain.value = PARCA[ad].sev; g.connect(muzikBus);
    var P = parcaUret(ad), uz = P.uz, o = 0.1;
    for (var t0 = o; t0 < sn; t0 += uz) for (var i = 0; i < P.ol.length; i++) { var e = P.ol[i]; if (t0 + e.t < sn) ENS[e.k](t0 + e.t, e.f, e.d, e.v, g); }
    return uz;
  };

  // test düzeneği: OfflineAudioContext'te ölç (hoparlöre çalmaz). tur: 'muzik' (ad, sn) | 'efekt' (ad, guc) | 'nota' (yukseklik, guc, tini)
  // → Promise {tepe, rms, nan, sn}. Müzikte gerçek zincir (parça düzeyi → muzikBus → alçak geçiren → ana), efektte efektBus → yumuşatıcı → sıkıştırıcı → ana.
  SES._olc = function (tur, a, b, c) {
    var OAC = global.OfflineAudioContext || global.webkitOfflineAudioContext; if (!OAC) return Promise.reject('OAC yok');
    kur();
    var yedek = { ctx: ctx, ana: ana, efektBus: efektBus, muzikBus: muzikBus, sonCal: sonCal, tc: testCtx, ns: notaSaniye };
    var sr = 44100, sn = tur === 'muzik' ? (b || 40) : 1.8, oc = new OAC(1, Math.ceil(sr * sn), sr);
    try {
      ctx = oc; testCtx = true; sonCal = {}; notaSaniye = 0;
      ana = oc.createGain(); ana.gain.value = 0.85; ana.connect(oc.destination);
      if (tur === 'muzik') {
        var lp = oc.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3000; lp.Q.value = 0.4; lp.connect(ana);
        muzikBus = oc.createGain(); muzikBus.gain.value = 1; muzikBus.connect(lp);
        var g = oc.createGain(); g.gain.value = PARCA[a].sev; g.connect(muzikBus);
        var P = parcaUret(a);
        for (var t0 = 0.1; t0 < sn; t0 += P.uz) for (var i = 0; i < P.ol.length; i++) { var e = P.ol[i]; if (t0 + e.t < sn) ENS[e.k](t0 + e.t, e.f, e.d, e.v, g); }
      } else {
        var komp = oc.createDynamicsCompressor(); komp.threshold.value = -18; komp.knee.value = 12; komp.ratio.value = 4; komp.attack.value = 0.004; komp.release.value = 0.2;
        var yumus = oc.createBiquadFilter(); yumus.type = 'lowpass'; yumus.frequency.value = 7000; yumus.Q.value = 0.5;
        efektBus = oc.createGain(); efektBus.gain.value = 0.9; efektBus.connect(yumus); yumus.connect(komp); komp.connect(ana);
        if (tur === 'efekt') SES.cal(a, b); else SES.nota(a, b, c);
      }
    } finally { ctx = yedek.ctx; ana = yedek.ana; efektBus = yedek.efektBus; muzikBus = yedek.muzikBus; sonCal = yedek.sonCal; testCtx = yedek.tc; notaSaniye = yedek.ns; }
    return oc.startRendering().then(function (buf) {
      var d = buf.getChannelData(0), tepe = 0, ss = 0, nan = 0, bas = tur === 'muzik' ? Math.floor(sr * 12) : 0, n = 0;
      for (var i = 0; i < d.length; i++) { var x = d[i]; if (x !== x || !isFinite(x)) { nan++; continue; } if (i >= bas) { var ax = Math.abs(x); if (ax > tepe) tepe = ax; ss += x * x; n++; } }
      return { tepe: +tepe.toFixed(4), rms: +Math.sqrt(ss / Math.max(1, n)).toFixed(4), nan: nan, sn: sn };
    });
  };

  /* ---------------- iOS kilidi ---------------- */
  SES.ac = function () {
    try {
      kur();
      if (ctx && ctx.state !== 'running' && ctx.resume) ctx.resume();
      if (ctx && !kilitAcik) {
        var b = ctx.createBuffer(1, 1, 22050), s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(0);
      }
      var a = oge();
      if (a && !kilitAcik && !simdiki) {
        kilitAcik = true;
        a.src = sessizWav();
        var p = a.play(); if (p && p.catch) p.catch(function () { kilitAcik = false; });
      }
    } catch (e) { hata('ac', e); }
    return true;
  };
  var merhabaDendi = false;
  function muzikDurumdan(b) { // olay ilk dokunuştan önce geldiyse: oyunun şu anki durumuna göre parça seç
    if (!b) return;
    if (b.durum === 'harita') SES.muzik('harita');
    else if (b.durum === 'bitti') SES.muzik('final');
    else if (bolumNo > 0) SES.muzik(adaDe(bolumNo));
  }
  function ilkDokunus() {
    SES.ac();
    try {
      if (!merhabaDendi) {
        merhabaDendi = true;
        var b = global.OYUN && OYUN.bilgi && OYUN.bilgi();
        if (!b || b.durum === 'baslik') SES.konus('hosgeldin'); // dokunuşun içinde çalar: iOS öğesi de böylece açılır
        else if (!muzikIst) muzikDurumdan(b);
      }
    } catch (e) { hata('hosgeldin', e); }
  }

  /* ---------------- oyun olaylarına bağlı konuşmalar ----------------
     Motor yalnız bölümün giris/ipucu/bitis cümlelerini söyler; gerisini SES olaylardan yürütür. */
  var bolumNo = 0, bolumCalisma = 0, bolumT0 = 0, haritaIlk = true;
  function bolumSes(ad) {
    try {
      var L = global.ADALAR || [], sira = Math.ceil(bolumNo / 5), n = (bolumNo - 1) % 5;
      for (var i = 0; i < L.length; i++) if (L[i] && L[i].sira === sira) { var b = L[i].bolumler && L[i].bolumler[n]; return b && b.sesler && b.sesler[ad]; }
    } catch (e) {}
    return null;
  }
  function susunca(fn, kalan) { // konuşma bitince (en çok ~8 sn bekler)
    kalan = kalan == null ? 40 : kalan;
    setTimeout(function () { if ((simdiki || bekleyen) && kalan > 0) susunca(fn, kalan - 1); else { try { fn(); } catch (e) { hata('susunca', e); } } }, 200);
  }
  var finalSon = -1e9;
  function toplamBolum() { try { var T = global.OYUN && OYUN.toplam && OYUN.toplam(); return Math.max(100, T || 0); } catch (e) { return 100; } }
  function sonBolum(no) { return no >= toplamBolum(); } // büyük final: 100. bölüm (50. bölüm yalnız ara kutlama: onu TREN söyler)
  function finalDe() {
    finalSon = Date.now();
    setTimeout(function () { susunca(function () { setTimeout(function () { SES.konus('final100'); }, 350); }); }, 400);
  }
  try {
    var O = global.OLAY;
    if (O && O.on) {
      O.on('bolumBasladi', function (v) { bolumNo = v && v.no || 0; bolumCalisma = 0; bolumT0 = Date.now(); if (bolumNo > 0) SES.muzik(adaDe(bolumNo)); });
      O.on('calisti', function () {
        bolumCalisma++;
        var og = bolumCalisma === 1 && bolumSes('ogret');
        if (og && (sonDeme[og] || -1e9) >= bolumT0) og = null;   // öğretme cümlesi bu bölümde zaten söylendi: tekrarlama
        if (og) { SES.konus(og); return; }  // ilk çalıştırmada fizik fikri anlatılır (giriş sürüyorsa ardından)
        if (!simdiki && Math.random() < 0.35) SES.konus('calistir');
      });
      O.on('hoppala', function () { setTimeout(function () { SES.konus('hoppala'); }, 350); });
      // harita: ada bitince "vagon eklendi" + "yeni adaya gidelim"; ilk girişte "yola çıktı" + "hangi adaya"; ardından adalar tekrar duyurulur
      O.on('harita', function (v) {
        adaDuyuruldu = {};
        SES.muzik('harita');
        var ilk = haritaIlk; haritaIlk = false;
        var adaBitti = v && v.adaBitti;
        setTimeout(function () { susunca(function () {
          try {
            var b = global.OYUN && OYUN.bilgi && OYUN.bilgi();
            if (b && b.durum && b.durum !== 'harita') return;
            if (adaBitti) SES.konus('vagon', function () { SES.konus('ada_bitti'); });
            else if (ilk) SES.konus('yola_cik', function () { SES.konus('harita'); });
            else SES.konus('harita');
          } catch (e) { hata('harita', e); }
        }); }, 600);
      });
      // oyun sonu: son bölüm (BOLUMLER.length) bitince "final" cümlesi (övgünün yerine); 'bitti'de söylenmediyse orada
      O.on('kazandi', function (v) {
        var no = v && v.no || bolumNo;
        if (sonBolum(no)) { finalDe(); setTimeout(function () { SES.muzik('final'); }, 2500); return; }
        if (no === 50) return; // ara kutlama: "yeni deniz" cümlesini TREN söyler; övgü araya girmesin
        setTimeout(function () { susunca(function () { setTimeout(function () { SES.ovgu(); }, 300); }); }, 400);
      });
      O.on('bitti', function () { SES.muzik('final'); if (Date.now() - finalSon > 30000) { finalSon = Date.now(); SES.sus(); SES.konus('final100'); } });
      O.on('sifirlandi', function () { try { ruzgarSondur(true); pervaneSondur(); arabaSondur(); bantSondur(true); } catch (e) {} });
      O.on('bolumBasladi', function () { try { ruzgarSondur(true); pervaneSondur(); arabaSondur(); bantSondur(true); } catch (e) {} });
      // kazanma çanı + hoppala sesi: olaylardan (motor ayrıca O.ses çağırırsa ARALIK yığılmayı önler)
      O.on('kazandi', function () { try { setTimeout(function () { SES.cal('can', 0.8); }, 80); } catch (e) {} });
      O.on('hoppala', function () { try { SES.cal('hoppala', 0.7); } catch (e) {} });
    }
  } catch (e) { hata('olaylar', e); }
  ['pointerdown', 'touchend', 'mousedown', 'keydown'].forEach(function (ad) {
    try { global.addEventListener(ad, ilkDokunus, { passive: true, capture: true }); } catch (e) {}
  });
  // uygulama arka plana geçince sustur, dönünce aç
  try {
    document.addEventListener('visibilitychange', function () {
      try {
        if (document.hidden) { if (ctx && ctx.suspend) ctx.suspend(); SES.sus(); }
        else if (ctx && ctx.resume) ctx.resume();
      } catch (e) {}
    });
  } catch (e) {}
})(window);
