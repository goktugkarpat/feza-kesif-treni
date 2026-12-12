/* Feza'nın Keşif Treni — Zıpzıp Bahçesi (sira 9, bölüm 41–45). Sözleşme: SPEC.md §3.
   Kural: esnek şey (trambolin, lastik, yay) zıplatır; sert şey (taş) zıplatmaz. Güçlü yay daha yükseğe atar.
   Fizik: Matter gövdesi + restitution (pedlerde 1, zeminde 0). Zıplama anında hız, pedin gücünden BELİRLENİR
   (deterministik): doğru ped -> kanguru hedefe kesin ulaşır. Konumlar yörünge formülünden hesaplanır. */
(function (global) {
  'use strict';
  var M = global.Matter;
  var KONTUR = '#2b4a6b';
  var G = 1000;                                  // px/sn² (motor: gravity.y * scale * 1e6)
  var R = 70;                                    // kangurunun daire yarıçapı
  var PS = 1.4, PW = 200 * PS, PH = 30 * PS, ZEMIN = 920;   // ped 1,4x büyük (çizim + fizik)
  var HGUC = { lastik: 170, trambolin: 340, yay: 500 };   // zıplama yüksekliği (tepe noktası, ped yüzeyinden px)
  var BUHAR = 1 / 60;                            // px/sn -> Matter setVelocity birimi (60 Hz adımı)

  function ef(O, tur, x, y, o) { try { O.efekt(tur, x, y, o); } catch (e) {} }
  function ses(O, ad, g) { try { O.ses(ad, g); } catch (e) {} }
  function hata(k, e) { try { global.MF && MF.hata('zipzip ' + k, e); } catch (x) {} }
  function yuvarla(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function yumusak(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  function kolayGeri(x) { var u = x - 1; return 1 + 2.7 * u * u * u + 1.7 * u * u; }

  /* ------------------------------------------------------------ bölüm yerleşimi (yörüngeden hesaplanır) */
  function ucus(h, dy) { return Math.sqrt(2 * h / G) + Math.sqrt(Math.max(0, 2 * (h - dy) / G)); }   // çıkış + iniş süresi (sn)
  // ax: ilk ped x; vx: her pedin yatay hızı; ok: doğru ped türleri; dy: her sıçramanın yükseklik farkı (son = hedef)
  var TANIM = {
    1: { ax: 520 + 120, vx: [480], ok: ['trambolin'], dy: [240], tepsi: [['trambolin', 1], ['tas', 1]] },
    2: { ax: 450 + 120, vx: [420], ok: ['trambolin'], dy: [260], tepsi: [['lastik', 1], ['trambolin', 1]] },
    3: { ax: 400 + 120, vx: [350], ok: ['yay'], dy: [410], tepsi: [['lastik', 1], ['trambolin', 1], ['yay', 1]] },
    4: { ax: 420 + 120, vx: [290, 250], ok: ['trambolin', 'trambolin'], dy: [190, 130], tepsi: [['trambolin', 2], ['tas', 1]] },
    5: { ax: 450 + 120, vx: [275, 220], ok: ['trambolin', 'yay'], dy: [150, 380], tepsi: [['lastik', 1], ['trambolin', 1], ['yay', 1]] }
  };
  var DUZ = {};
  (function () {
    for (var n = 1; n <= 5; n++) {
      var c = TANIM[n], slots = [], x = c.ax, y = ZEMIN - PH, i;
      for (i = 0; i < c.ok.length; i++) {
        slots.push({ x: Math.round(x), y: y, vx: c.vx[i], ok: c.ok[i], zemin: i === 0 });
        var h = HGUC[c.ok[i]];
        x += c.vx[i] * ucus(h, c.dy[i]); y -= c.dy[i];
      }
      var gx = Math.round(x), top = Math.round(y);
      // platform: iniş noktasının biraz sağına; yavru platformun sağında
      var gw = 400, gcx = Math.min(gx + 20, 1300);   // (soldaki kenar zıplayanın yoluna çıkmasın diye ÖNCEKİ yerinde; sağda pay odak ile sağlanır)
      var d = { n: n, slots: slots, tepsi: c.tepsi,
        hedef: { landX: gx, top: top, cx: gcx, w: gw, yx: gcx + 125, ax: gcx - 62, ty: top },   // yx: yavru; ax: anne kutlamada durduğu yer (yavruyla iç içe geçmesin)
        spawn: { x: slots[0].x - 220, y: slots[0].y - R - 380 } };   // anne yüksek mantar kulesinin tepesinde
      d.odak = { x0: Math.max(0, Math.round(slots[0].x - 410)), x1: Math.min(1600, Math.round(gcx + gw / 2 + 90)) };
      DUZ[n] = d;
    }
  })();

  /* ------------------------------------------------------------ çizimler: ped türleri */
  // yerel koordinat: x ∈ [-100,100], y=0 gövdenin üstü, y=30 zemin. sq: 0..1 ezilme
  function padCiz(ctx, tip, cx, top, sq, t) {
    ctx.save(); ctx.translate(cx, top); ctx.scale(PS, PS); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    var i;
    function kal(renk, w, ic) {   // kalın lacivert kontur + renkli iç
      ctx.strokeStyle = KONTUR; ctx.lineWidth = w + 9; ctx.stroke(); ctx.strokeStyle = renk; ctx.lineWidth = w; ctx.stroke();
    }
    if (tip === 'trambolin') {
      var sg = sq * 14;
      // ayaklar
      ctx.beginPath(); ctx.moveTo(-66, 8); ctx.lineTo(-84, 30); ctx.moveTo(66, 8); ctx.lineTo(84, 30); kal('#ffd45c', 11);
      // kalın çerçeve
      ctx.beginPath(); ctx.moveTo(-86, 0); ctx.lineTo(86, 0); kal('#b9a6ff', 26);
      // pembe zar (ezilir)
      ctx.beginPath(); ctx.moveTo(-74, -3 + sg * 0.3); ctx.quadraticCurveTo(0, -3 + sg * 1.6, 74, -3 + sg * 0.3); kal('#ff8fb3', 14);
      ctx.beginPath(); ctx.moveTo(-58, -6 + sg * 0.4); ctx.quadraticCurveTo(-24, -6 + sg * 1.2, 0, -6 + sg * 1.2); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = '#ffd45c'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.arc(-90, 0, 14, 0, 6.3); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(90, 0, 14, 0, 6.3); ctx.fill(); ctx.stroke();
    } else if (tip === 'lastik') {
      ctx.fillStyle = '#ff8a7a'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 4.5;
      yuvarla(ctx, -108, -46, 30, 80, 14); ctx.fill(); ctx.stroke(); yuvarla(ctx, 78, -46, 30, 80, 14); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.5)'; yuvarla(ctx, -101, -38, 7, 36, 3.5); ctx.fill(); yuvarla(ctx, 85, -38, 7, 36, 3.5); ctx.fill();
      for (i = 0; i < 2; i++) {
        var yy = -22 + i * 28, sg2 = sq * 24;
        ctx.beginPath(); ctx.moveTo(-84, yy); ctx.quadraticCurveTo(0, yy + sg2 * 2, 84, yy); kal('#5fd38d', 17);
        ctx.beginPath(); ctx.moveTo(-70, yy - 4 + sg2 * 0.3); ctx.quadraticCurveTo(-30, yy - 4 + sg2 * 0.9, -6, yy - 4 + sg2 * 0.9); ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 4; ctx.stroke();
      }
    } else if (tip === 'yay') {
      var ez = sq * 10;
      ctx.fillStyle = '#c9b8ff'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 4.5;
      yuvarla(ctx, -62, 18, 124, 14, 7); ctx.fill(); ctx.stroke();
      for (i = 0; i < 4; i++) {
        var ry = -18 + i * 12 + ez * (0.2 + i * 0.12);
        ctx.beginPath(); ctx.ellipse(0, ry + 8, 50, 9, 0, 0, 6.3); kal('#8f72ff', 12);
      }
      ctx.fillStyle = '#ff8fb3'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 4.5;
      yuvarla(ctx, -100, -36 + ez, 200, 22, 11); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.65)'; yuvarla(ctx, -84, -31 + ez, 80, 5, 2.5); ctx.fill();
    } else {   // taş
      ctx.fillStyle = '#b9c2dc'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-100, 30); ctx.bezierCurveTo(-110, -6, -80, -30, -40, -30); ctx.bezierCurveTo(-10, -38, 40, -36, 66, -24); ctx.bezierCurveTo(96, -12, 110, 10, 100, 30); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#9aa5c8'; ctx.beginPath(); ctx.moveTo(26, 30); ctx.bezierCurveTo(36, 4, 70, -12, 100, 8); ctx.lineTo(100, 30); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(-48, -12, 24, 7, -0.25, 0, 6.3); ctx.fill();
      ctx.strokeStyle = '#7f8bb3'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-10, -2); ctx.lineTo(6, 12); ctx.lineTo(-2, 26); ctx.stroke();
    }
    ctx.restore();
  }
  // tepsi simgesi: kareye yakın, tombul; yuvayı doldurur (x ∈ ±92, y ∈ ±80)
  function ikonCiz(ctx, tip) {
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    function kal(renk, w) { ctx.strokeStyle = KONTUR; ctx.lineWidth = w + 10; ctx.stroke(); ctx.strokeStyle = renk; ctx.lineWidth = w; ctx.stroke(); }
    if (tip === 'trambolin') {
      ctx.beginPath(); ctx.moveTo(-58, 18); ctx.lineTo(-80, 74); ctx.moveTo(58, 18); ctx.lineTo(80, 74); kal('#ffd45c', 16);
      ctx.beginPath(); ctx.ellipse(0, -6, 84, 34, 0, 0, 6.3); kal('#b9a6ff', 22);
      ctx.beginPath(); ctx.ellipse(0, -6, 64, 20, 0, 0, 6.3); ctx.fillStyle = '#ff8fb3'; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(0, -10, 48, 11, 0, 3.5, 5.4); ctx.stroke();
    } else if (tip === 'lastik') {
      ctx.fillStyle = '#ff8a7a'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 6;
      yuvarla(ctx, -90, -74, 34, 150, 16); ctx.fill(); ctx.stroke(); yuvarla(ctx, 56, -74, 34, 150, 16); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.5)'; yuvarla(ctx, -82, -62, 8, 60, 4); ctx.fill(); yuvarla(ctx, 64, -62, 8, 60, 4); ctx.fill();
      var yy = [-34, 8, 46], k;
      for (k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-70, yy[k]); ctx.quadraticCurveTo(0, yy[k] + 28, 70, yy[k]); kal('#5fd38d', 17); }
    } else if (tip === 'yay') {
      ctx.fillStyle = '#c9b8ff'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 6;
      yuvarla(ctx, -62, 58, 124, 20, 10); ctx.fill(); ctx.stroke();
      var j;
      for (j = 0; j < 4; j++) { ctx.beginPath(); ctx.ellipse(0, -20 + j * 24, 56, 13, 0, 0, 6.3); kal('#8f72ff', 14); }
      ctx.fillStyle = '#ff8fb3'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 6;
      yuvarla(ctx, -88, -78, 176, 30, 15); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.65)'; yuvarla(ctx, -72, -71, 70, 7, 3.5); ctx.fill();
    } else {
      ctx.fillStyle = '#b9c2dc'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(-90, 66); ctx.bezierCurveTo(-104, 14, -74, -60, -20, -66); ctx.bezierCurveTo(30, -76, 84, -40, 92, 18); ctx.bezierCurveTo(96, 50, 84, 66, 70, 66); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#9aa5c8'; ctx.beginPath(); ctx.moveTo(24, 66); ctx.bezierCurveTo(30, 20, 62, -10, 92, 18); ctx.bezierCurveTo(96, 50, 84, 66, 70, 66); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(-44, -24, 24, 9, -0.5, 0, 6.3); ctx.fill();
      ctx.strokeStyle = '#7f8bb3'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-10, 10); ctx.lineTo(8, 28); ctx.lineTo(-2, 48); ctx.stroke();
    }
  }
  function padIkon(tip) {
    return function (ctx, r) {
      var s = r * 0.93 / 92;
      ctx.save(); ctx.scale(s, s); ikonCiz(ctx, tip); ctx.restore();
    };
  }

  /* ------------------------------------------------------------ mantar masa (zemin/platform) */
  function mantarMasa(ctx, cx, top, w, renk, benek, kok) {
    ctx.save(); ctx.lineJoin = 'round';
    var sw = Math.min(70, w * 0.26);
    if (kok > top + 46) {
      ctx.fillStyle = '#fff3dc'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 4;
      yuvarla(ctx, cx - sw / 2, top + 30, sw, kok - top - 30, sw * 0.3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(40,70,110,0.10)'; ctx.fillRect(cx - sw / 2 + 4, top + 44, sw * 0.28, kok - top - 56);
    }
    ctx.fillStyle = renk; ctx.strokeStyle = KONTUR; ctx.lineWidth = 4.5;
    yuvarla(ctx, cx - w / 2, top, w, 46, 23); ctx.fill(); ctx.stroke();
    ctx.save(); yuvarla(ctx, cx - w / 2, top, w, 46, 23); ctx.clip();
    ctx.fillStyle = benek;
    var n = Math.max(3, Math.round(w / 70)), i;
    for (i = 0; i < n; i++) { ctx.beginPath(); ctx.ellipse(cx - w / 2 + (i + 0.5) * w / n, top + 26 + (i % 2) * 6, 9, 7, 0, 0, 6.3); ctx.fill(); }
    ctx.fillStyle = 'rgba(40,70,110,0.14)'; ctx.fillRect(cx - w / 2, top + 36, w, 12);
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; yuvarla(ctx, cx - w / 2 + 14, top + 5, w - 28, 7, 3.5); ctx.fill();
    ctx.restore();
  }

  // ön sıradaki küçük mantarlar: [x, ölçek, kapak rengi, benek rengi]
  var ONM = [[70, 0.85, '#ffb3d1'], [250, 0.55, '#c9b8ff'], [680, 0.6, '#ffd45c'], [1090, 0.7, '#c9b8ff'], [1330, 0.55, '#ffb3d1'], [1530, 0.8, '#7fd8b4']];
  function kucukMantar(ctx, x, y, s, renk) {
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineWidth = 4 * Math.max(0.7, s); ctx.strokeStyle = KONTUR;
    ctx.fillStyle = '#fff3dc'; yuvarla(ctx, x - 16 * s, y - 58 * s, 32 * s, 60 * s, 11 * s); ctx.fill(); ctx.stroke();
    ctx.fillStyle = renk; ctx.beginPath(); ctx.ellipse(x, y - 56 * s, 74 * s, 54 * s, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    [[-34, -70, 9], [12, -92, 11], [40, -66, 8]].forEach(function (b) { ctx.beginPath(); ctx.ellipse(x + b[0] * s, y + b[1] * s, b[2] * s, b[2] * s * 0.75, 0, 0, 6.3); ctx.fill(); });
    ctx.restore();
  }
  // kulenin tepesinde küçük bayrak (anne buradan başlar)
  function kuleSusu(ctx, cx, top, t) {
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    var fx = cx - 78, w = Math.sin(t * 3) * 5;
    ctx.strokeStyle = KONTUR; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(fx, top + 6); ctx.lineTo(fx, top - 92); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#ff8fb3'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(fx, top - 90); ctx.quadraticCurveTo(fx + 24, top - 98 + w, fx + 46 + w, top - 80); ctx.quadraticCurveTo(fx + 24, top - 70 + w, fx, top - 64); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  /* ------------------------------------------------------------ kanguru */
  // (x,y) = daire merkezi (ayaklar y+44). o: s, renk, karin, hava, sevinc, joey, kurdele
  function kangurCiz(ctx, x, y, t, o) {
    o = o || {};
    var s = (o.s || 1) * (R / 44), c1 = o.renk || '#f2a65f', c2 = o.karin || '#ffe3bd', hava = o.hava, sev = o.sevinc, k = o.kol || 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 3.4;
    var sal = Math.sin(t * 6) * (sev ? 5 : 0);
    // kuyruk
    var kl = hava ? 22 : 0;
    ctx.fillStyle = c1; ctx.beginPath(); ctx.moveTo(-16, 10); ctx.quadraticCurveTo(-52, 22 - kl * 0.5, -84, 44 - kl); ctx.quadraticCurveTo(-80, 54 - kl, -62, 52 - kl * 0.6);
    ctx.quadraticCurveTo(-34, 50, -14, 40); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.beginPath(); ctx.ellipse(-44, 36 - kl * 0.4, 20, 3.4, 0.35, 0, 6.3); ctx.fill();
    // arka bacak + ayak
    ctx.fillStyle = c1; ctx.beginPath(); ctx.ellipse(-4, 24, 21, 19, 0, 0, 6.3); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.translate(hava ? 10 : 12, hava ? 30 : 41); ctx.rotate(hava ? -0.45 : 0);
    ctx.beginPath(); ctx.ellipse(8, 0, 27, 8.5, 0, 0, 6.3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.ellipse(2, -3, 12, 2.4, 0, 0, 6.3); ctx.fill(); ctx.restore();
    // gövde + karın
    ctx.fillStyle = c1; ctx.beginPath(); ctx.ellipse(0, 0, 28, 38, 0, 0, 6.3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = c2; ctx.beginPath(); ctx.ellipse(9, 6, 17, 27, 0, 0, 6.3); ctx.fill();
    // kese + yavru
    if (o.joey) {
      ctx.fillStyle = '#f7c28a'; ctx.beginPath(); ctx.arc(10, 8, 9.5, 0, 6.3); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(5, -4, 3.4, 9, -0.2, 0, 6.3); ctx.ellipse(14, -5, 3.4, 9, 0.2, 0, 6.3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = KONTUR; ctx.beginPath(); ctx.arc(7, 8, 1.7, 0, 6.3); ctx.arc(14, 8, 1.7, 0, 6.3); ctx.fill();
    }
    ctx.fillStyle = c2; ctx.beginPath(); ctx.moveTo(-6, 14); ctx.quadraticCurveTo(10, 40, 26, 14); ctx.quadraticCurveTo(10, 20, -6, 14); ctx.fill(); ctx.lineWidth = 2.6; ctx.stroke(); ctx.lineWidth = 3.4;
    // kol
    ctx.save(); ctx.translate(18, -6); ctx.rotate(sev ? -2.2 + Math.sin(t * 9) * 0.35 : (hava ? -0.9 : 0.2 + k));
    ctx.fillStyle = c1; ctx.beginPath(); ctx.ellipse(0, 9, 6.2, 12, 0, 0, 6.3); ctx.fill(); ctx.stroke(); ctx.restore();
    // kafa
    ctx.fillStyle = c1; ctx.beginPath(); ctx.arc(12, -40, 20, 0, 6.3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = c2; ctx.beginPath(); ctx.ellipse(28, -33, 13, 10, 0.15, 0, 6.3); ctx.fill(); ctx.lineWidth = 2.6; ctx.stroke(); ctx.lineWidth = 3.4;
    ctx.fillStyle = KONTUR; ctx.beginPath(); ctx.ellipse(38, -37, 4.6, 3.4, 0, 0, 6.3); ctx.fill();
    ctx.lineWidth = 2.4; ctx.beginPath();
    if (hava || sev) { ctx.fillStyle = '#ff8a7a'; ctx.moveTo(24, -27); ctx.quadraticCurveTo(31, -17, 38, -27); ctx.closePath(); ctx.fill(); } else ctx.arc(30, -29, 6, 0.3, 2.7);
    ctx.stroke(); ctx.lineWidth = 3.4;
    ctx.fillStyle = KONTUR; ctx.beginPath(); ctx.arc(18, -44, 3.3, 0, 6.3); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(19, -45.3, 1.2, 0, 6.3); ctx.fill();
    ctx.fillStyle = 'rgba(255,110,130,0.55)'; ctx.beginPath(); ctx.arc(8, -33, 4.6, 0, 6.3); ctx.fill();
    // kulaklar
    var ek = hava ? -0.75 : 0;
    ctx.fillStyle = c1;
    ctx.save(); ctx.translate(-1, -57); ctx.rotate(-0.25 + ek + sal * 0.02); ctx.beginPath(); ctx.ellipse(0, -14, 8.5, 23, 0, 0, 6.3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffb3b8'; ctx.beginPath(); ctx.ellipse(0, -13, 3.8, 16, 0, 0, 6.3); ctx.fill(); ctx.restore();
    ctx.fillStyle = c1;
    ctx.save(); ctx.translate(16, -59); ctx.rotate(0.2 + ek * 0.7 - sal * 0.02); ctx.beginPath(); ctx.ellipse(0, -14, 8.5, 23, 0, 0, 6.3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffb3b8'; ctx.beginPath(); ctx.ellipse(0, -13, 3.8, 16, 0, 0, 6.3); ctx.fill(); ctx.restore();
    // kafa bandı / kurdele
    ctx.strokeStyle = KONTUR; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(12, -40, 19.5, -2.55, -0.75); ctx.stroke();
    ctx.strokeStyle = o.kurdele || '#ff8a7a'; ctx.lineWidth = 5; ctx.stroke();
    ctx.restore();
  }

  /* ------------------------------------------------------------ düşünce balonu (kaydirak ile aynı dil) */
  function kalpCiz(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = KONTUR;
    ctx.fillStyle = '#ff6f8f'; ctx.beginPath(); ctx.moveTo(0, 22); ctx.bezierCurveTo(-34, -2, -26, -30, -10, -28); ctx.bezierCurveTo(-3, -27, 0, -20, 0, -16);
    ctx.bezierCurveTo(0, -20, 3, -27, 10, -28); ctx.bezierCurveTo(26, -30, 34, -2, 0, 22); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(-12, -16, 6, 3.5, -0.7, 0, 6.3); ctx.fill();
    ctx.restore();
  }
  function yildizCiz(ctx, x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin((t || 0) * 2) * 0.12); ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = KONTUR; ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    for (var i = 0; i < 10; i++) { var rr = i % 2 ? 15 : 34, a = -1.5708 + i * 0.6283; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr + 2); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(-8, -12, 6, 3, -0.7, 0, 6.3); ctx.fill();
    ctx.fillStyle = KONTUR; ctx.beginPath(); ctx.arc(-6, 2, 2.6, 0, 6.3); ctx.arc(6, 2, 2.6, 0, 6.3); ctx.fill();
    ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(0, 6, 5, 0.3, 2.84); ctx.stroke();
    ctx.restore();
  }
  function balonIcerik(ctx, tip, t) {
    ctx.save(); ctx.translate(-34, 36); ctx.scale(0.43, 0.43); kangurCiz(ctx, 0, 0, 0, { joey: true }); ctx.restore();
    if (tip === 'anneYildiz') yildizCiz(ctx, 36, -6, 1.05, t); else kalpCiz(ctx, 38, -8, 0.9);
  }
  var BULUT = [[-40, 4, 28], [-16, -14, 34], [18, -16, 34], [42, 2, 28], [-18, 14, 27], [18, 14, 27], [0, 0, 32]];
  function balonCiz(ctx, cx, cy, s, tx, ty, tip, t, alfa) {
    if (alfa <= 0.01 || s <= 0.02) return;
    var i, c, ux = tx - cx, uy = ty - cy, D = Math.sqrt(ux * ux + uy * uy) || 1;
    ux /= D; uy /= D;
    var rx = 70 * s, ry = 48 * s, edge = 1 / Math.sqrt((ux / rx) * (ux / rx) + (uy / ry) * (uy / ry)), L = Math.max(D - edge, 30);
    ctx.save(); ctx.globalAlpha = alfa; ctx.lineJoin = 'round';
    var tails = [[0.28, 9.5 * s + 1], [0.62, 5.5 * s + 1]];
    for (i = 0; i < 2; i++) {
      var px = cx + ux * (edge + L * tails[i][0]), py = cy + uy * (edge + L * tails[i][0]);
      ctx.fillStyle = '#fff'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 3.2 * Math.max(0.7, s);
      ctx.beginPath(); ctx.arc(px, py, tails[i][1], 0, 6.3); ctx.fill(); ctx.stroke();
    }
    ctx.translate(cx, cy + Math.sin(t * 2.5) * 3 * s); ctx.scale(s, s);
    ctx.strokeStyle = KONTUR; ctx.lineWidth = 8;
    for (i = 0; i < BULUT.length; i++) { c = BULUT[i]; ctx.beginPath(); ctx.arc(c[0], c[1], c[2], 0, 6.3); ctx.stroke(); }
    ctx.fillStyle = '#fff';
    for (i = 0; i < BULUT.length; i++) { c = BULUT[i]; ctx.beginPath(); ctx.arc(c[0], c[1], c[2], 0, 6.3); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.ellipse(-30, -22, 12, 5, -0.6, 0, 6.3); ctx.fill();
    balonIcerik(ctx, tip, t);
    ctx.restore();
  }
  function balonDurum(h) {
    var bt = h.bt, k, pop = 1;
    if (!h.re) {
      if (bt < 0.5) { k = 0; pop = Math.max(0.001, kolayGeri(bt / 0.5)); } else if (bt < 4) k = 0; else if (bt < 4.7) k = yumusak((bt - 4) / 0.7); else k = 1;
    } else {
      if (bt < 0.5) k = 1 - yumusak(bt / 0.5); else if (bt < 4) k = 0; else if (bt < 4.7) k = yumusak((bt - 4) / 0.7); else k = 1;
    }
    return { k: k, pop: pop, x: h.bx + (h.mx - h.bx) * k, y: h.by + (h.my - h.by) * k, s: (h.bs + (h.ms - h.bs) * k) * pop };
  }
  function hedefKur(L) {
    var H = L.hedef, tip = L.n === 5 ? 'anneYildiz' : 'anneYavru';
    var tx = H.yx, ty = H.ty - 95;
    var by = Math.max(150, ty - 210), bx = Math.max(220, Math.min(1380, tx - (by > ty - 210 ? 210 : 0)));
    var mx = tx > 1330 ? tx - 130 : tx + 130;
    return { tip: tip, tx: tx, ty: ty, bx: bx, by: by, bs: 1.7, mx: mx, my: ty - 10, ms: 0.85, gx: H.yx, gy: H.top - 70, gr: 150, bt: 0, re: false, kt: 0,
      fx: (H.ax + H.yx) / 2 + 20, fy: Math.max(150, H.top - 275) };   // kazanınca kalp: ikisinin başının üstünde süzülür (yavrunun yüzünü örtmesin)
  }

  /* ------------------------------------------------------------ arka plan (önbellekli) */
  var arkaOnb = { c: null, k: '' };
  function arkaCiz(ctx, W, H, K, t) {
    var key = W + 'x' + H + ':' + Math.round(K.ox) + ':' + Math.round(K.oy) + ':' + K.s.toFixed(3);
    if (arkaOnb.k !== key) {
      var c = document.createElement('canvas'); c.width = W; c.height = H;
      arkaBoya(c.getContext('2d'), W, H, K); arkaOnb.c = c; arkaOnb.k = key;
    }
    ctx.drawImage(arkaOnb.c, 0, 0);
    var rr = MF.rnd(8812), i;
    for (i = 0; i < 26; i++) {      // uçuşan mantar sporları / pembe tozlar
      var x0 = rr() * W, y0 = rr() * H * 0.9, sp = 6 + rr() * 10, r = 2 + rr() * 2.6, ph = rr() * 6.3;
      var x = (x0 + Math.sin(t * 0.4 + ph) * 18 + W) % W, y = ((y0 - t * sp) % (H * 0.9) + H * 0.9) % (H * 0.9);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.8)' : i % 3 === 1 ? 'rgba(255,190,220,0.8)' : 'rgba(200,180,255,0.8)';
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.3); ctx.fill();
    }
    try { gokHayat(ctx, W, H, K, t); } catch (e) { hata('gokHayat', e); }
  }
  // uçan parti balonları + kuşlar (her karede, az sayıda şekil)
  var BALON = [[0.08, 0.30, '#ff8fb3', 0.0], [0.27, 0.22, '#ffd45c', 1.4], [0.44, 0.34, '#7fd8b4', 2.5], [0.63, 0.17, '#b9a6ff', 3.3], [0.88, 0.30, '#ff8fb3', 4.4], [0.96, 0.12, '#ffd45c', 5.1]];
  function gokHayat(ctx, W, H, K, t) {
    var u = K.s, zy = K.oy + ZEMIN * u, i, ph;
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (i = 0; i < BALON.length; i++) {
      var b = BALON[i]; ph = b[3];
      var bx = b[0] * W + Math.sin(t * 0.5 + ph) * 16 * u, by = b[1] * zy + Math.sin(t * 0.8 + ph) * 12 * u, rx = 24 * u, ry = 30 * u;
      ctx.strokeStyle = 'rgba(43,74,107,0.55)'; ctx.lineWidth = 2 * u;
      ctx.beginPath(); ctx.moveTo(bx, by + ry); ctx.bezierCurveTo(bx - 10 * u, by + ry + 24 * u, bx + 10 * u, by + ry + 44 * u, bx + Math.sin(t + ph) * 6 * u, by + ry + 66 * u); ctx.stroke();
      ctx.fillStyle = b[2]; ctx.strokeStyle = KONTUR; ctx.lineWidth = 3.2 * u;
      ctx.beginPath(); ctx.ellipse(bx, by, rx, ry, 0, 0, 6.3); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(bx - 6 * u, by + ry + 7 * u); ctx.lineTo(bx, by + ry - 1 * u); ctx.lineTo(bx + 6 * u, by + ry + 7 * u); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.beginPath(); ctx.ellipse(bx - 8 * u, by - 10 * u, 5 * u, 9 * u, 0.5, 0, 6.3); ctx.fill();
    }
    var KUS = [[0.0, 0.40, 22, '#ffd45c'], [0.5, 0.26, 17, '#ff8fb3'], [0.8, 0.46, 14, '#7fd8b4']];
    for (i = 0; i < KUS.length; i++) {
      var k = KUS[i], sp = 16 + i * 7, bw = W + 160 * u;
      var kx = ((k[0] * bw + t * sp * u) % bw) - 80 * u, ky = k[1] * zy + Math.sin(t * 1.7 + i * 2) * 14 * u, ks = k[2] * u, fl = Math.sin(t * 9 + i * 3);
      ctx.fillStyle = k[3]; ctx.strokeStyle = KONTUR; ctx.lineWidth = 2.6 * u;
      ctx.beginPath(); ctx.ellipse(kx, ky, ks * 1.15, ks * 0.8, 0, 0, 6.3); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(kx + ks * 1.0, ky - ks * 0.45, ks * 0.55, 0, 6.3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffb02e'; ctx.beginPath(); ctx.moveTo(kx + ks * 1.5, ky - ks * 0.55); ctx.lineTo(kx + ks * 2.0, ky - ks * 0.4); ctx.lineTo(kx + ks * 1.5, ky - ks * 0.25); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = KONTUR; ctx.beginPath(); ctx.arc(kx + ks * 1.12, ky - ks * 0.55, ks * 0.11, 0, 6.3); ctx.fill();
      ctx.fillStyle = k[3]; ctx.beginPath(); ctx.moveTo(kx - ks * 0.3, ky - ks * 0.1); ctx.quadraticCurveTo(kx - ks * 0.6, ky - ks * (1.3 + fl * 0.7), kx + ks * 0.3, ky - ks * (0.9 + fl * 0.5)); ctx.quadraticCurveTo(kx + ks * 0.2, ky - ks * 0.3, kx - ks * 0.3, ky - ks * 0.1); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }
  function arkaBoya(g, W, H, K) {
    var i, zy = K.oy + ZEMIN * K.s, u = K.s;
    var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#ffc7e3'); gr.addColorStop(0.45, '#e3d4ff'); gr.addColorStop(0.85, '#fff0f6'); gr.addColorStop(1, '#fff7e6');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,248,214,0.4)'; g.beginPath(); g.arc(W * 0.82, H * 0.14, Math.min(W, H) * 0.1, 0, 6.3); g.fill();
    g.fillStyle = 'rgba(255,248,214,0.95)'; g.beginPath(); g.arc(W * 0.82, H * 0.14, Math.min(W, H) * 0.06, 0, 6.3); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.85)';
    [[0.18, 0.1, 1], [0.5, 0.07, 0.8], [0.36, 0.2, 0.6], [0.68, 0.24, 0.7]].forEach(function (b) {
      var x = b[0] * W, y = b[1] * H, s = b[2] * H * 0.05;
      g.beginPath(); g.arc(x, y, s, 0, 6.3); g.arc(x + s * 1.2, y + s * 0.2, s * 0.8, 0, 6.3); g.arc(x - s * 1.2, y + s * 0.3, s * 0.7, 0, 6.3); g.fill();
    });
    // soluk gökkuşağı
    ['#ff9aa8', '#ffc58a', '#fff0a0', '#a8e6b8', '#a8d6ff', '#c9b8ff'].forEach(function (c, k) {
      g.strokeStyle = c; g.globalAlpha = 0.3; g.lineWidth = 15 * u; g.beginPath(); g.arc(W * 0.34, zy - 120 * u, (440 - k * 15) * u, Math.PI * 1.06, Math.PI * 1.94); g.stroke();
    });
    g.globalAlpha = 1;
    // uzak tepeler
    function tepe(y0, renk, a, f, gen) {
      g.fillStyle = renk; g.beginPath(); g.moveTo(0, H);
      for (var x = 0; x <= W; x += 16) g.lineTo(x, y0 + Math.sin(x / W * f + a) * 40 * u * gen);
      g.lineTo(W, H); g.closePath(); g.fill();
    }
    tepe(zy - 330 * u, '#e7c9f5', 0.5, 5, 1);
    // en uzakta dev, soluk mantar siluetleri
    g.globalAlpha = 0.5; var r0 = MF.rnd(5);
    for (i = 0; i < 6; i++) dMantar2((i + 0.3 + r0() * 0.4) * W / 6, zy - 250 * u, u * (1.7 + r0() * 0.9), i % 2 ? '#f3c4e6' : '#d6c9ff');
    g.globalAlpha = 1;
    tepe(zy - 210 * u, '#cdeed9', 2, 4, 1);
    // uzak mantar ormanı: iki sıra, giderek koyulaşan
    g.globalAlpha = 0.65; var r1 = MF.rnd(19);
    for (i = 0; i < 24; i++) dMantar2((i + r1() * 0.8) * W / 24, zy - 150 * u + r1() * 14 * u, u * (0.38 + r1() * 0.3), i % 3 === 0 ? '#ffb3d1' : i % 3 === 1 ? '#c9b8ff' : '#ffe08a');
    g.globalAlpha = 1;
    function dMantar2(x, y, s, renk) {
      g.fillStyle = 'rgba(255,243,220,0.9)'; g.strokeStyle = 'rgba(43,74,107,0.3)'; g.lineWidth = 2;
      yuvarla(g, x - 12 * s, y - 50 * s, 24 * s, 52 * s, 9 * s); g.fill(); g.stroke();
      g.fillStyle = renk; g.beginPath(); g.ellipse(x, y - 50 * s, 66 * s, 46 * s, 0, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.85)'; [[-28, -64, 8], [12, -80, 9], [34, -58, 7]].forEach(function (b) { g.beginPath(); g.ellipse(x + b[0] * s, y + b[1] * s, b[2] * s, b[2] * s * 0.75, 0, 0, 6.3); g.fill(); });
    }
    // uzak büyük mantarlar
    function dMantar(x, y, s, renk, ben) {
      g.fillStyle = '#fff3dc'; g.strokeStyle = 'rgba(43,74,107,0.35)'; g.lineWidth = 2.5;
      yuvarla(g, x - 14 * s, y - 50 * s, 28 * s, 52 * s, 10 * s); g.fill(); g.stroke();
      g.fillStyle = renk; g.beginPath(); g.ellipse(x, y - 52 * s, 70 * s, 48 * s, 0, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = ben; [[-32, -62, 9], [10, -84, 11], [38, -60, 8], [-6, -58, 7]].forEach(function (b) { g.beginPath(); g.ellipse(x + b[0] * s, y + b[1] * s, b[2] * s, b[2] * s * 0.75, 0, 0, 6.3); g.fill(); });
    }
    var r2 = MF.rnd(77);
    for (i = 0; i < 12; i++) dMantar((i + 0.2 + r2() * 0.6) * W / 12, zy - 40 * u + r2() * 20 * u, u * (0.8 + r2() * 0.7), i % 2 ? '#ffb3d1' : '#c9b8ff', 'rgba(255,255,255,0.9)');
    // çim
    var cg = g.createLinearGradient(0, zy, 0, H); cg.addColorStop(0, '#bff0d0'); cg.addColorStop(1, '#8fdcb2');
    g.fillStyle = cg; g.fillRect(0, zy, W, H - zy);
    g.fillStyle = KONTUR; g.fillRect(0, zy - 1.5, W, 3);
    g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(0, zy + 3, W, 5 * u);
    // yan şeritlerde büyük mantarlar
    var solW = K.ox, sagX = K.ox + 1600 * K.s;
    function buyuk(x, s, renk) {
      var top = zy - 230 * s;
      g.lineJoin = 'round'; g.lineWidth = 4.5 * Math.max(0.6, s); g.strokeStyle = KONTUR;
      g.fillStyle = '#fff3dc'; yuvarla(g, x - 26 * s, top + 60 * s, 52 * s, zy - top - 60 * s, 18 * s); g.fill(); g.stroke();
      g.fillStyle = renk; g.beginPath(); g.ellipse(x, top + 70 * s, 118 * s, 82 * s, 0, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.9)';
      [[-60, 30, 15], [4, 0, 19], [58, 38, 13], [-18, 50, 10]].forEach(function (b) { g.beginPath(); g.ellipse(x + b[0] * s, top + b[1] * s, b[2] * s, b[2] * s * 0.78, 0, 0, 6.3); g.fill(); });
      g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.ellipse(x - 52 * s, top - 6 * s, 28 * s, 8 * s, -0.6, 0, 6.3); g.fill();
    }
    if (solW > 60) buyuk(Math.max(70 * u, solW * 0.55), Math.min(1.2, solW / 230) * 1.0, '#ff8fb3');
    if (W - sagX > 60) buyuk(Math.min(W - 70 * u, sagX + (W - sagX) * 0.5), Math.min(1.2, (W - sagX) / 230), '#b9a6ff');
    // çiçekler
    var r3 = MF.rnd(41);
    for (i = 0; i < 20; i++) {
      var fx = r3() * W, fy = zy + (10 + r3() * 60) * u, a;
      g.fillStyle = i % 2 ? '#ff8fb3' : '#ffd45c'; g.strokeStyle = KONTUR; g.lineWidth = 2;
      for (a = 0; a < 5; a++) { g.beginPath(); g.arc(fx + Math.cos(a * 1.257) * 6 * u, fy + Math.sin(a * 1.257) * 6 * u, 4.4 * u, 0, 6.3); g.fill(); g.stroke(); }
      g.fillStyle = '#fff'; g.beginPath(); g.arc(fx, fy, 3.6 * u, 0, 6.3); g.fill();
    }
    // yüksek saplı büyük çiçekler (çim şeridinden yukarı uzanır)
    var r4 = MF.rnd(63), cr = ['#ff8fb3', '#ffd45c', '#c9b8ff', '#ff9a7a'];
    for (i = 0; i < 16; i++) {
      var cx2 = (i + 0.3 + r4() * 0.4) * W / 16, cb = zy + (6 + r4() * 26) * u, ch = (44 + r4() * 56) * u, cs = (11 + r4() * 6) * u, a2;
      g.strokeStyle = KONTUR; g.lineWidth = 4.5 * u; g.beginPath(); g.moveTo(cx2, cb); g.quadraticCurveTo(cx2 + 8 * u, cb - ch * 0.5, cx2, cb - ch); g.stroke();
      g.strokeStyle = '#5fc98d'; g.lineWidth = 2.4 * u; g.stroke();
      g.fillStyle = '#7fd8a4'; g.strokeStyle = KONTUR; g.lineWidth = 2 * u;
      g.beginPath(); g.ellipse(cx2 + 11 * u, cb - ch * 0.35, 11 * u, 5 * u, -0.5, 0, 6.3); g.fill(); g.stroke();
      g.fillStyle = cr[i % 4];
      for (a2 = 0; a2 < 6; a2++) { g.beginPath(); g.ellipse(cx2 + Math.cos(a2 * 1.047) * cs * 0.95, cb - ch + Math.sin(a2 * 1.047) * cs * 0.95, cs * 0.62, cs * 0.5, a2 * 1.047, 0, 6.3); g.fill(); g.stroke(); }
      g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(cx2, cb - ch, cs * 0.55, 0, 6.3); g.fill(); g.stroke();
    }
    // çim tutamları
    g.strokeStyle = '#5fc98d'; g.lineWidth = 3 * u; g.lineCap = 'round';
    for (i = 0; i < 26; i++) {
      var gx = r4() * W, gy = zy + (4 + r4() * 70) * u;
      g.beginPath(); g.moveTo(gx - 6 * u, gy); g.lineTo(gx - 9 * u, gy - 13 * u); g.moveTo(gx, gy); g.lineTo(gx, gy - 17 * u); g.moveTo(gx + 6 * u, gy); g.lineTo(gx + 9 * u, gy - 13 * u); g.stroke();
    }
    onPlan(g, W, H, K, zy, u);
  }
  // ön plan: çimin alt şeridi (kazanınca tepsi kalkınca ya da dikeyde görünür) boş kalmasın — dalgalı çim şeritleri, çiçekler, ön mantarlar
  function onPlan(g, W, H, K, zy, u) {
    if (H - zy < 40) return;
    var i, x, r = MF.rnd(91), a;
    for (i = 0; i < 4; i++) {
      g.fillStyle = i % 2 ? 'rgba(255,255,255,0.16)' : 'rgba(95,201,141,0.13)'; g.beginPath(); g.moveTo(0, H);
      for (x = 0; x <= W + 24; x += 24) g.lineTo(x, zy + (96 + i * 62) * u + Math.sin(x / (150 * u) + i * 1.9) * 12 * u);
      g.lineTo(W + 24, H); g.closePath(); g.fill();
    }
    g.strokeStyle = '#5fc98d'; g.lineWidth = 3.4 * u; g.lineCap = 'round';
    for (i = 0; i < 22; i++) {
      var tx = r() * W, ty = zy + (110 + r() * 340) * u;
      if (ty > H + 4) continue;
      g.beginPath(); g.moveTo(tx - 7 * u, ty); g.lineTo(tx - 11 * u, ty - 17 * u); g.moveTo(tx, ty); g.lineTo(tx, ty - 22 * u); g.moveTo(tx + 7 * u, ty); g.lineTo(tx + 11 * u, ty - 17 * u); g.stroke();
    }
    var fr = ['#ff8fb3', '#ffd45c', '#c9b8ff', '#ffffff', '#ff9a7a'];
    for (i = 0; i < 30; i++) {
      var fx = r() * W, fy = zy + (100 + r() * 360) * u, fs = (6 + r() * 6) * u;
      if (fy > H + 4 || (fx < K.ox + 300 * u && fy > zy + 130 * u && fy < zy + 420 * u)) continue;   // Feza'nın köşesi boş kalsın
      g.fillStyle = fr[i % 5]; g.strokeStyle = KONTUR; g.lineWidth = 2 * u;
      for (a = 0; a < 5; a++) { g.beginPath(); g.arc(fx + Math.cos(a * 1.257) * fs * 0.78, fy + Math.sin(a * 1.257) * fs * 0.78, fs * 0.58, 0, 6.3); g.fill(); g.stroke(); }
      g.fillStyle = i % 5 === 3 ? '#ffd45c' : '#fff6c8'; g.beginPath(); g.arc(fx, fy, fs * 0.5, 0, 6.3); g.fill();
    }
    var KM = [[0.30, 1.0, '#c9b8ff'], [0.52, 0.8, '#ffd45c'], [0.74, 1.05, '#ffb3d1'], [0.93, 0.85, '#7fd8b4']];
    KM.forEach(function (m) {
      var mx = m[0] * W, my = zy + 250 * u * m[1] + 70 * u;
      if (my < H + 40 * u) kucukMantar(g, mx, my, m[1] * u * 1.1, m[2]);
    });
  }

  /* ------------------------------------------------------------ kur / bölüm durumu */
  function olayKur(d, O) {
    d.olay = function (e) {
      try {
        for (var i = 0; i < e.pairs.length; i++) {
          var p = e.pairs[i], a = p.bodyA, b = p.bodyB, k = a.label === 'kanguru' ? a : b.label === 'kanguru' ? b : null;
          if (!k) continue;
          var o = (k === a) ? b : a, kg = d.kg;
          if (o.label === 'pad') { if (HGUC[o.padTip]) { if (e.name === 'collisionStart' || true) kg.pad = o; } else kg.temasT = d.t; }
          else if (o.label === 'hedef') { kg.hedefT = d.t; kg.temasT = d.t; }
          else kg.temasT = d.t;
        }
      } catch (x) { hata('olay', x); }
    };
    M.Events.on(O.motor, 'collisionStart', d.olay);
    M.Events.on(O.motor, 'collisionActive', d.olay);
  }
  function padKoy(d, O, s, tip) {
    padCikar(d, O, s);
    s.tip = tip;
    var b = M.Bodies.rectangle(s.x, s.y + PH / 2, PW, PH, { isStatic: true, label: 'pad', friction: 0.2, restitution: tip === 'tas' ? 0 : 1 });
    b.padTip = tip; b.slotY = s.y; b.slot = s; s.body = b; O.ekle(b);
  }
  function padCikar(d, O, s) { if (s.body) { try { O.cikar(s.body); } catch (e) {} s.body = null; } s.tip = null; }
  function slotMerkez(s) { return { x: s.x, y: s.y + PH / 2 }; }
  function enYakinSlot(d, x, y) {
    var en = null, ed = 1e9;
    d.slots.forEach(function (s) {
      var dx = Math.abs(x - s.x), dy = Math.abs(y - (s.y - 20));
      if (dx < 230 && dy < 260 && dx + dy * 0.6 < ed) { ed = dx + dy * 0.6; en = s; }
    });
    return en;
  }
  function hazirGuncelle(d, O) {
    var any = false; d.slots.forEach(function (s) { if (s.tip) any = true; });
    try { O.calistirHazir(any); } catch (e) {}
  }
  function kanguruBaslangic(d) {
    var b = d.kg.b, sp = d.L.spawn;
    M.Body.setStatic(b, false);
    M.Body.setPosition(b, { x: sp.x, y: sp.y }); M.Body.setVelocity(b, { x: 0, y: 0 }); M.Body.setAngularVelocity(b, 0); M.Body.setAngle(b, 0);
    d.kg.pad = null; d.kg.temasT = -9; d.kg.hedefT = -9; d.kg.lt = -9; d.kg.durT = 0; d.kg.hava = false;
  }
  function parcacik(d, x, y, n, renkler, hiz) {
    for (var i = 0; i < n; i++) {
      var a = d.rs() * 6.283, v = (0.35 + d.rs() * 0.65) * (hiz || 260);
      d.par.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, r: 4 + d.rs() * 6, c: renkler[i % renkler.length], t: 0, om: 0.9 + d.rs() * 0.6 });
    }
    if (d.par.length > 70) d.par.splice(0, d.par.length - 70);
  }
  var RENK = ['#ff8fb3', '#b9a6ff', '#ffd45c', '#7fd8b4', '#ffffff'];

  function firlat(d, O, pad) {
    var kg = d.kg, b = kg.b, s = pad.slot, h = HGUC[pad.padTip];
    var vy = -Math.sqrt(2 * G * h), vx = s.vx;
    var px = Math.abs(b.position.x - s.x) < 70 ? s.x : b.position.x;
    M.Body.setPosition(b, { x: px, y: s.y - R });
    M.Body.setVelocity(b, { x: vx * BUHAR, y: vy * BUHAR });
    kg.lt = d.t; kg.hava = true; kg.pad = null; s.pt = d.t;
    var ind = d.slots.indexOf(s); d.ziplama++;
    ef(O, 'toz', s.x, s.y + 4, { adet: 6 });
    parcacik(d, s.x, s.y - 10, 7, RENK, 220);
    ses(O, 'yay', 0.55 + 0.08 * Math.min(3, ind + 1));
  }

  var HOP0 = 0.55, HOPP = 0.62;      // birlikte 3 zıplama: başlangıç + her zıplamanın süresi
  function hopYuk(d) {
    var u = (d.kazT - HOP0) / HOPP;
    if (u < 0 || u >= 3) return 0;
    var f = u - Math.floor(u), mx = Math.max(40, Math.min(100, d.L.hedef.top - 300));   // yüksek platformda kulaklar ekran üstünden taşmasın
    return 4 * f * (1 - f) * mx;
  }
  function kutlama(d, O, dt) {
    var H = d.L.hedef, k = Math.floor((d.kazT - HOP0) / HOPP), i, mx = (H.ax + H.yx) / 2;
    function yy(y) { return Math.max(130, y); }   // efektler sahnenin üstünden taşmasın (en yüksek bölümde bile)
    if (k > d.hopK && k >= 0 && k <= 2) {
      d.hopK = k;
      ses(O, 'yay', 0.7); if (k !== 1) ses(O, 'kanguru', 0.5);
      for (i = 0; i < 5; i++) d.kal.push({ x: mx + (d.rs() - 0.5) * 240, y: yy(H.top - 230) - d.rs() * 40, vx: (d.rs() - 0.5) * 50, t: 0, om: 1.4 + d.rs() * 0.6, s: 0.9 + d.rs() * 0.6 });
      ef(O, 'kalp', mx, yy(H.top - 290), {});
      parcacik(d, mx, H.top - 10, 14, RENK, 380);
      if (k === 0) ef(O, 'konfeti', H.cx, yy(H.top - 260), {});
      if (k === 1) { ef(O, 'zipzip', mx, H.top - 120, { adet: 9 }); ef(O, 'pirilti', H.cx, yy(H.top - 200), {}); }
      if (k === 2) {
        ef(O, 'zipzip', H.ax - 30, H.top - 100, { adet: 9 }); ef(O, 'zipzip', H.yx + 20, H.top - 100, { adet: 9 });
        ef(O, 'konfeti', H.cx, yy(H.top - 280), {}); ef(O, 'havai', H.cx - 150, yy(H.top - 320), { olcek: 1.4 }); ef(O, 'havai', H.cx + 150, yy(H.top - 340) + 20, { olcek: 1.4 });
        try { O.efekt('kazan', H.cx, yy(H.top - 150), {}); } catch (e) {}
      }
    }
    for (i = d.kal.length - 1; i >= 0; i--) { var q = d.kal[i]; q.t += dt; q.y -= 70 * dt; q.x += q.vx * dt; if (q.t > q.om) d.kal.splice(i, 1); }
  }
  function sallanma(d) { return d.sev ? Math.sin(d.kazT * 11) * 0.028 * Math.min(1, d.kazT * 5) : 0; }
  function salla(ctx, cx, a, f) {
    if (!a) { f(); return; }
    ctx.save(); ctx.translate(cx, ZEMIN); ctx.rotate(a); ctx.translate(-cx, -ZEMIN); f(); ctx.restore();
  }

  function kazanOlay(d, O) {
    d.faz = 'kazandi'; d.kazT = 0; d.sev = true; d.hopK = -1; d.kal = [];
    var b = d.kg.b; M.Body.setVelocity(b, { x: 0, y: 0 }); M.Body.setStatic(b, true);
    d.kz = { x: b.position.x, y: b.position.y };
    var H = d.L.hedef;
    ef(O, 'konfeti', H.cx, H.top - 200, {}); ef(O, 'kalp', H.yx, H.top - 150, {}); ef(O, 'kalp', H.yx - 60, H.top - 120, {});
    ef(O, 'pirilti', H.cx, H.top - 60, {}); ef(O, 'zipzip', H.yx, H.top - 90, { adet: 9 });
    parcacik(d, H.cx, H.top - 90, 30, RENK, 420);
    try { O.feza('sevin'); } catch (e) {}
    ses(O, 'zil', 0.8); ses(O, 'kanguru', 0.6);
  }

  /* ------------------------------------------------------------ el / ipucu */
  function sonrakiHamle(d, O) {
    for (var i = 0; i < d.slots.length; i++) if (d.slots[i].tip !== d.slots[i].ok) return d.slots[i];
    return null;
  }
  function ipucuVer(d, O) {
    try {
      var esik = (O.bolum && O.bolum.ipucuSonra) || 2;
      if (O.deneme >= esik || (O.bolum && O.bolum.yerGoster && O.deneme >= 1)) {
        var s = sonrakiHamle(d, O);
        if (s) { O.ipucu(s.x, s.y + 10, 175); O.gosterEl(s.x, 900, s.x, s.y - 10); }
      }
    } catch (e) { hata('ipucu', e); }
  }
  function elDurdur(d, O) { try { if (d.hn && d.hn.ph) { O.gosterEl(null); O.ipucuSil(); } } catch (e) {} if (d.hn) { d.hn.ph = 0; d.hn.idle = 0; } }
  function elBaslat(d, O) {
    var hn = d.hn || (d.hn = { ph: 0, idle: 0, ilk: false, plan: [], i: 0, pt: 0 }), A = global.ARAYUZ, s = sonrakiHamle(d, O);
    hn.plan = [];
    if (s) {
      var tp = null;
      try { tp = A && A.tepsiNoktasi && A.tepsiNoktasi(s.ok); tp = tp && O.ekranSahne(tp.x, tp.y); } catch (e) { tp = null; }
      if (tp && O.tepsiSayi(s.ok) > 0) hn.plan.push({ s: 3.6, a: [tp.x, tp.y, s.x, s.y - 10], ip: [s.x, s.y, 165] });
      else hn.plan.push({ s: 3, a: [s.x, s.y - 160, s.x, s.y - 10], ip: [s.x, s.y, 165] });
    } else {
      var cn = null; try { cn = A && A.calistirNoktasi && A.calistirNoktasi(); cn = cn && O.ekranSahne(cn.x, cn.y); } catch (e) { cn = null; }
      if (cn) hn.plan.push({ s: 3.6, a: [cn.x - 70, cn.y + 190, cn.x - 8, cn.y + 62], ip: [cn.x, cn.y, 95] });
    }
    hn.i = 0; hn.pt = 0; hn.ph = hn.plan.length ? 1 : 0;
    if (hn.ph) { O.gosterEl.apply(O, hn.plan[0].a); if (hn.plan[0].ip) O.ipucu.apply(O, hn.plan[0].ip); }
  }
  function elGuncelle(d, dt, O) {
    var hn = d.hn || (d.hn = { ph: 0, idle: 0, ilk: true, plan: [], i: 0, pt: 0 });
    if (d.faz !== 'kur') { hn.ph = 0; hn.idle = 0; return; }
    if (d.el) { if (hn.ph) elDurdur(d, O); hn.idle = 0; return; }
    if (hn.ph === 0) {
      hn.idle += dt;
      var esik = O.adaNo === 1 ? (hn.ilk ? 3 : 5) : 8;
      if (hn.idle >= esik) { hn.ilk = false; elBaslat(d, O); }
    } else {
      hn.pt += dt;
      if (hn.pt >= hn.plan[hn.i].s) {
        hn.i++; hn.pt = 0;
        if (hn.i >= hn.plan.length) { O.gosterEl(null); O.ipucuSil(); hn.ph = 0; hn.idle = 0; }
        else { O.gosterEl.apply(O, hn.plan[hn.i].a); if (hn.plan[hn.i].ip) O.ipucu.apply(O, hn.plan[hn.i].ip); }
      }
    }
  }

  /* ------------------------------------------------------------ dokun-sevin */
  function tikla(d, O, x, y) {
    var H = d.L.hedef, b = d.kg.b, kx = d.faz === 'kur' ? d.L.spawn.x : b.position.x, ky = d.faz === 'kur' ? d.L.spawn.y : b.position.y;
    var dd = Math.sqrt((x - H.yx) * (x - H.yx) + (y - (H.top - 50)) * (y - (H.top - 50)));
    if (dd < 95) { d.tp.yav = d.t; ef(O, 'kalp', H.yx, H.top - 130, {}); ses(O, 'kanguru', 0.7); return true; }
    if (d.faz === 'kur' && Math.sqrt((x - kx) * (x - kx) + (y - ky) * (y - ky)) < 85) { d.tp.kan = d.t; ef(O, 'kalp', kx, ky - 90, {}); ses(O, 'kanguru', 0.6); return true; }
    if (Math.abs(x - H.cx) < H.w / 2 && y > H.top - 25 && y < H.top + 60) { d.tp.kap = d.t; ef(O, 'pirilti', x, H.top, {}); parcacik(d, x, H.top - 10, 8, RENK, 240); ses(O, 'yay', 0.6); return true; }
    return false;
  }
  function tz(d, id) {
    var t0 = d.tp[id]; if (t0 == null) return 0;
    var u = d.t - t0; if (u > 1.3) return 0;
    return Math.abs(Math.sin(u * 10)) * 30 * (1 - u / 1.3);
  }
  function minikTikla(d, O, x, y) {
    var h = d.hd; if (!h || h.kt > 0 || h.bt < 4.5) return false;
    var dd = Math.sqrt((x - h.mx) * (x - h.mx) + (y - h.my) * (y - h.my));
    if (dd < 100) { h.bt = 0; h.re = true; d.tp.yav = d.t; ses(O, 'tik', 0.5); return true; }
    return false;
  }

  /* ------------------------------------------------------------ ada */
  function bolumIkon(n) {
    return function (ctx, r) {
      ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.scale(0.72, 0.72);
      if (n === 41) padIkon('trambolin')(ctx, r * 0.95);
      else if (n === 42) padIkon('lastik')(ctx, r * 0.95);
      else if (n === 43) padIkon('yay')(ctx, r * 0.95);
      else if (n === 44) {
        ctx.save(); ctx.translate(-r * 0.42, r * 0.38); padIkon('trambolin')(ctx, r * 0.58); ctx.restore();
        ctx.save(); ctx.translate(r * 0.42, -r * 0.3); padIkon('trambolin')(ctx, r * 0.58); ctx.restore();
        ctx.strokeStyle = 'rgba(43,74,107,0.55)'; ctx.lineWidth = r * 0.05; ctx.setLineDash([r * 0.1, r * 0.12]);
        ctx.beginPath(); ctx.moveTo(-r * 0.3, r * 0.1); ctx.quadraticCurveTo(-r * 0.15, -r * 0.7, r * 0.3, -r * 0.45); ctx.stroke(); ctx.setLineDash([]);
      } else {
        var i, R0 = r * 0.82, R1 = r * 0.36;
        ctx.beginPath();
        for (i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? R1 : R0; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr + r * 0.04); }
        ctx.closePath(); ctx.fillStyle = '#ffd45c'; ctx.fill(); ctx.lineWidth = r * 0.07; ctx.strokeStyle = KONTUR; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(-r * 0.16, -r * 0.3, r * 0.12, r * 0.06, -0.6, 0, 6.3); ctx.fill();
      }
      ctx.restore();
    };
  }
  var ADA = {
    id: 'zipzip', sira: 9, ad: 'Zıpzıp Bahçesi', renk: '#ff8fb3',
    ikon: function (ctx, r) {
      ctx.save(); ctx.lineJoin = 'round';
      var g = ctx.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#ffc7e3'); g.addColorStop(1, '#f1e6ff');
      ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.3); ctx.fillStyle = g; ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r - 1, 0, 6.3); ctx.clip();
      ctx.fillStyle = '#bff0d0'; ctx.beginPath(); ctx.ellipse(0, r * 0.95, r * 1.3, r * 0.5, 0, 0, 6.3); ctx.fill();
      ctx.strokeStyle = KONTUR; ctx.lineWidth = Math.max(2, r * 0.05);
      ctx.fillStyle = '#fff3dc'; yuvarla(ctx, -r * 0.5, -r * 0.1, r * 0.2, r * 0.7, r * 0.07); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ff8fb3'; ctx.beginPath(); ctx.ellipse(-r * 0.4, -r * 0.1, r * 0.46, r * 0.34, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(-r * 0.55, -r * 0.3, r * 0.07, r * 0.055, 0, 0, 6.3); ctx.ellipse(-r * 0.3, -r * 0.4, r * 0.08, r * 0.06, 0, 0, 6.3); ctx.fill();
      ctx.save(); ctx.translate(r * 0.4, r * 0.35); ctx.scale(r / 210, r / 210); padCiz(ctx, 'trambolin', 0, 0, 0.3, 0); ctx.restore();
      ctx.save(); ctx.translate(r * 0.4, -r * 0.2); ctx.scale(r / 165, r / 165); kangurCiz(ctx, 0, 0, 0, { hava: true, s: 1 }); ctx.restore();
      ctx.restore(); ctx.restore();
    },
    arkaPlan: function (ctx, W, H, K, t) { try { arkaCiz(ctx, W, H, K, t); } catch (e) { hata('arkaPlan', e); } },
    bolumler: [
      { adNo: 1, ikon: bolumIkon(41), ad: 'Zıpla!', sesler: { giris: 'zipzip1_giris', ogret: 'zipzip1_ogret', ipucu: 'zipzip1_ipucu', bitis: 'zipzip1_bitis' }, yerGoster: true, ipucuSonra: 1, dikeyOdak: DUZ[1].odak },
      { adNo: 2, ikon: bolumIkon(42), ad: 'Güçlü olanı seç', sesler: { giris: 'zipzip2_giris', ogret: 'zipzip2_ogret', ipucu: 'zipzip2_ipucu', bitis: 'zipzip2_bitis' }, yerGoster: true, ipucuSonra: 1, dikeyOdak: DUZ[2].odak },
      { adNo: 3, ikon: bolumIkon(43), ad: 'Çok yüksek', sesler: { giris: 'zipzip3_giris', ogret: 'zipzip3_ogret', ipucu: 'zipzip3_ipucu', bitis: 'zipzip3_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: DUZ[3].odak },
      { adNo: 4, ikon: bolumIkon(44), ad: 'İki zıplama', sesler: { giris: 'zipzip4_giris', ogret: 'zipzip4_ogret', ipucu: 'zipzip4_ipucu', bitis: 'zipzip4_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: DUZ[4].odak },
      { adNo: 5, ikon: bolumIkon(45), ad: 'Yıldıza uç', sesler: { giris: 'zipzip5_giris', ogret: 'zipzip5_ogret', ipucu: 'zipzip5_ipucu', bitis: 'zipzip5_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: DUZ[5].odak }
    ],

    baslat: function (adaNo, O) {
      var L = DUZ[adaNo];
      var d = { L: L, slots: [], tp: {}, faz: 'kur', t: 0, ct: 0, el: null, kazT: 0, sev: false, kazVerildi: false, par: [], kal: [], hopK: -1, ziplama: 0, bulutT: -1, rs: MF.rnd(adaNo * 131 + 17), hd: null, bodies: [] };
      try {
        d.slots = L.slots.map(function (s) { return { x: s.x, y: s.y, vx: s.vx, ok: s.ok, zemin: s.zemin, tip: null, body: null, pt: -9 }; });
        // zemin + platformlar
        var zem = M.Bodies.rectangle(800, ZEMIN + 60, 3400, 120, { isStatic: true, label: 'zemin', friction: 0.8, restitution: 0 });
        d.bodies.push(zem);
        d.slots.forEach(function (s) { if (!s.zemin) d.bodies.push(M.Bodies.rectangle(s.x, s.y + PH + 22, 340, 44, { isStatic: true, label: 'zemin', friction: 0.8, restitution: 0 })); });
        var H = L.hedef;
        d.bodies.push(M.Bodies.rectangle(H.cx, H.top + 23, H.w, 46, { isStatic: true, label: 'hedef', friction: 0.8, restitution: 0 }));
        O.ekle(d.bodies);
        var kb = M.Bodies.circle(L.spawn.x, L.spawn.y, R, { friction: 0.1, frictionStatic: 0, frictionAir: 0, restitution: 0, density: 0.002, label: 'kanguru' });
        M.Body.setInertia(kb, Infinity);
        O.ekle(kb);
        d.kg = { b: kb, pad: null, temasT: -9, hedefT: -9, lt: -9, durT: 0, hava: false };
        olayKur(d, O);
        kanguruBaslangic(d);
        O.tepsi(L.tepsi.map(function (e) { return { tip: e[0], adet: e[1], ikon: padIkon(e[0]) }; }));
        O.calistirVar(true); O.calistirHazir(false);
        d.hd = hedefKur(L); d.tp.yav = 0.2; d.tp.kan = 0.5;
        ipucuVer(d, O);
      } catch (e) { hata('baslat', e); }
      return d;
    },

    guncelle: function (d, dt, O) {
      try {
        d.t += dt;
        var h = d.hd, i;
        if (h) { h.bt += Math.min(dt, 0.1); h.kt = d.sev ? h.kt + Math.min(dt, 0.1) : 0; }
        for (i = d.par.length - 1; i >= 0; i--) { var p = d.par[i]; p.t += dt; p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t > p.om) d.par.splice(i, 1); }
        try { elGuncelle(d, dt, O); } catch (e) { hata('el', e); }
        var kg = d.kg, b = kg.b;
        if (d.faz === 'kur') { kanguruBaslangic(d); return; }
        if (d.faz === 'kazandi') {
          d.kazT += dt;
          kutlama(d, O, dt);
          if (!d.kazVerildi && d.kazT > HOP0 + 3 * HOPP + 0.1) { d.kazVerildi = true; O.kazandi(); }
          return;
        }
        if (d.faz !== 'calis') return;
        d.ct += dt;
        // ped teması -> deterministik zıplama
        if (kg.pad && d.t - kg.lt > 0.3) { if (b.position.y < kg.pad.slotY + 2) firlat(d, O, kg.pad); }
        kg.pad = null;
        // sert zeminde yatay hız söner
        if (d.t - kg.temasT < 0.03) { var v = b.velocity; M.Body.setVelocity(b, { x: v.x * 0.9, y: v.y }); }
        var vv = b.velocity, sp = Math.sqrt(vv.x * vv.x + vv.y * vv.y), H = d.L.hedef;
        // kazanma: platforma üstten değdi ya da yavruya yaklaştı
        var yd = Math.sqrt((b.position.x - H.yx) * (b.position.x - H.yx) + (b.position.y - (H.top - 50)) * (b.position.y - (H.top - 50)));
        if ((d.t - kg.hedefT < 0.1 && b.position.y < H.top - R + 30) || yd < 100) { kazanOlay(d, O); return; }
        // yarım yamalak bitiş
        if (d.t - kg.temasT < 0.1 && sp < 0.35 && d.ct > 0.8) kg.durT += dt; else kg.durT = 0;
        if (kg.durT > 1.0 || b.position.y > 1100 || b.position.x > 1700 || b.position.x < -100 || d.ct > 25) { d.faz = 'hoppala'; ses(O, 'hoppala', 0.4); O.hoppala(); }
        kg.hava = d.t - kg.temasT > 0.06;
      } catch (e) { hata('guncelle', e); }
    },

    ciz: function (d, ctx, O) {
      try {
        var t = d.t, L = d.L, H = L.hedef, kg = d.kg, b = kg.b, i;
        // hedef parlaması
        var hd = d.hd;
        if (hd && hd.kt === 0 && hd.bt < 2.6) {
          var a = 0.55 * Math.sin(Math.PI * hd.bt / 2.6), r = hd.gr * (0.9 + 0.12 * Math.sin(Math.PI * hd.bt / 2.6));
          var gg = ctx.createRadialGradient(hd.gx, hd.gy, r * 0.15, hd.gx, hd.gy, r);
          gg.addColorStop(0, 'rgba(255,236,130,' + a + ')'); gg.addColorStop(1, 'rgba(255,236,130,0)');
          ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(hd.gx, hd.gy, r, 0, 6.3); ctx.fill();
        }
        var sa = sallanma(d), sp = L.spawn;
        // ön sıradaki küçük mantarlar (kazanınca sallanır)
        ONM.forEach(function (m, k) {
          var a2 = d.sev ? Math.sin(d.kazT * 9 + k * 1.3) * 0.07 * Math.min(1, d.kazT * 4) : Math.sin(t * 1.3 + k) * 0.012;
          ctx.save(); ctx.translate(m[0], ZEMIN + 4); ctx.rotate(a2); ctx.translate(-m[0], -(ZEMIN + 4));
          kucukMantar(ctx, m[0], ZEMIN + 4, m[1], m[2], m[3]); ctx.restore();
        });
        // platformlar
        var kapZ = tz(d, 'kap') * 0.4;
        salla(ctx, sp.x, sa, function () { mantarMasa(ctx, sp.x, sp.y + R, 250, '#7fd8b4', 'rgba(255,255,255,0.9)', ZEMIN); kuleSusu(ctx, sp.x, sp.y + R, t); });
        salla(ctx, H.cx, sa, function () { mantarMasa(ctx, H.cx, H.top + kapZ, H.w, '#b9a6ff', 'rgba(255,255,255,0.9)', ZEMIN); });
        d.slots.forEach(function (s) { if (!s.zemin) salla(ctx, s.x, sa, function () { mantarMasa(ctx, s.x, s.y + PH, 340, '#ffb3d1', 'rgba(255,255,255,0.9)', ZEMIN); }); });
        // boş yerler (kesik çizgi) + oklar
        var tut = d.el, enY = tut ? enYakinSlot(d, tut.x, tut.y) : null;
        d.slots.forEach(function (s, k) {
          if (s.tip == null && d.faz === 'kur') {
            var al = 0.7 + 0.25 * Math.sin(t * 3.2);
            ctx.save(); ctx.setLineDash([14, 10]); ctx.lineDashOffset = -t * 8; ctx.lineWidth = s === enY ? 7 : 5; ctx.strokeStyle = 'rgba(255,140,20,' + al.toFixed(3) + ')';
            yuvarla(ctx, s.x - 158, s.y - 36, 316, PH + 44, 20); ctx.stroke(); ctx.restore();
            if (!tut && O.adaNo <= 2 && k === 0) {
              var bb = Math.sin(t * 3.5) * 7; ctx.save(); ctx.translate(s.x, s.y - 90 + bb); ctx.scale(1.4, 1.4); ctx.fillStyle = '#ffb02e'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 4; ctx.lineJoin = 'round';
              ctx.beginPath(); ctx.moveTo(-18, -22); ctx.lineTo(18, -22); ctx.lineTo(18, 0); ctx.lineTo(32, 0); ctx.lineTo(0, 34); ctx.lineTo(-32, 0); ctx.lineTo(-18, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
            }
          } else if (s.tip) {
            var u = t - s.pt, sq = u < 0 ? 0 : u < 0.1 ? u / 0.1 : Math.max(0, 1 - (u - 0.1) / 0.28);
            padCiz(ctx, s.tip, s.x, s.y, sq, t);
          }
        });
        // yavru kanguru
        var hy = d.sev ? hopYuk(d) : 0, yv = tz(d, 'yav') + hy;
        ctx.save(); ctx.translate(0, 0);
        salla(ctx, H.cx, sa, function () {
          ctx.fillStyle = 'rgba(40,70,110,0.14)'; ctx.beginPath(); ctx.ellipse(H.yx, H.top + 2, 38 * (1 - hy / 400), 7, 0, 0, 6.3); ctx.fill();
          kangurCiz(ctx, H.yx, H.top - R * 0.82 - yv, t, { s: 0.82, renk: '#f7c28a', karin: '#fff0dc', sevinc: d.sev, kurdele: '#b9a6ff', hava: d.sev && hy > 3 });
        });
        ctx.restore();
        if (L.n === 5) yildizCiz(ctx, H.yx + 5, H.top - 240 - Math.sin(t * 3) * 6 - yv * 0.3, 1.5, t);
        // anne kanguru
        var kx = b.position.x, ky = b.position.y;
        if (d.faz === 'kur') { kx = L.spawn.x; ky = L.spawn.y - tz(d, 'kan'); }
        var anneHava = d.faz === 'calis' && kg.hava;
        if (d.faz === 'kazandi' && d.kz) {   // anne yavrunun yanına gelir, ikisi birlikte zıplar
          var mp = yumusak(d.kazT / 0.5), tx2 = H.ax, ty2 = H.top - R;
          kx = d.kz.x + (tx2 - d.kz.x) * mp; ky = d.kz.y + (ty2 - d.kz.y) * mp - Math.sin(Math.PI * Math.min(1, d.kazT / 0.5)) * 50 - hy;
          anneHava = hy > 3 || d.kazT < 0.5;
          salla(ctx, H.cx, sa, function () { kangurCiz(ctx, kx, ky, t, { joey: true, hava: anneHava, sevinc: true }); });
        } else kangurCiz(ctx, kx, ky, t, { joey: true, hava: anneHava, sevinc: d.sev });
        // yükselen kalpler
        for (i = 0; i < d.kal.length; i++) {
          var q = d.kal[i], qa = Math.min(1, q.t * 5) * Math.max(0, 1 - q.t / q.om);
          ctx.globalAlpha = qa; kalpCiz(ctx, q.x, q.y, q.s * (1 + 0.15 * Math.sin(q.t * 9)));
        }
        ctx.globalAlpha = 1;
        // parçacıklar
        for (i = 0; i < d.par.length; i++) {
          var p = d.par[i], al = 1 - p.t / p.om;
          ctx.globalAlpha = Math.max(0, al); ctx.fillStyle = p.c; ctx.strokeStyle = KONTUR; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.6 + 0.4 * al), 0, 6.3); ctx.fill(); ctx.stroke();
        }
        ctx.globalAlpha = 1;
        // düşünce balonu
        if (hd) {
          var bd = balonDurum(hd);
          if (hd.kt > 0) {
            var uu = hd.kt, aa = Math.max(0, 1 - uu * 4);
            balonCiz(ctx, bd.x, bd.y, bd.s, hd.tx, hd.ty, hd.tip, t, aa);
            var f = yumusak(uu / 1.0), hx = bd.x + (hd.fx - bd.x) * f, hy = bd.y + (hd.fy - bd.y) * f + Math.sin(t * 4) * 4;
            kalpCiz(ctx, hx, hy, 1.5 * Math.max(0.001, kolayGeri(Math.min(1, uu / 0.45))));
          } else balonCiz(ctx, bd.x, bd.y, bd.s, hd.tx, hd.ty, hd.tip, t, 1);
        }
        // sürüklenen ped
        if (tut) {
          ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 8;
          padCiz(ctx, tut.tip, tut.x, tut.y - 40, 0, t); ctx.restore();
        }
      } catch (e) { hata('ciz', e); }
    },

    dokun: function (d, tur, x, y, O) {
      try {
        if (tur === 'bas' || tur === 'surukle') elDurdur(d, O);
        if (tur === 'bas' && minikTikla(d, O, x, y)) return;
        if (tur === 'bas') {
          var s0 = d.faz === 'kur' ? enYakinSlot(d, x, y) : null;
          if (!(s0 && s0.tip && Math.abs(x - s0.x) < 180 && y > s0.y - 110 && y < s0.y + 80)) { if (tikla(d, O, x, y)) return; }
        }
        if (d.faz !== 'kur') return;
        if (tur === 'bas') {
          var s = enYakinSlot(d, x, y);
          if (s && s.tip && Math.abs(x - s.x) < 180 && y > s.y - 110 && y < s.y + 80) {
            var tip = s.tip; padCikar(d, O, s);
            d.el = { tip: tip, x: x, y: y }; ses(O, 'al', 0.6); hazirGuncelle(d, O);
          }
        } else if (tur === 'surukle') {
          if (d.el) { d.el.x = x; d.el.y = y; }
        } else if (tur === 'birak') {
          if (d.el) {
            var el = d.el; d.el = null;
            var hs = enYakinSlot(d, x, y);
            if (hs) {
              if (hs.tip) { try { O.tepsiArtir(hs.tip); } catch (e) {} }
              padKoy(d, O, hs, el.tip); hs.pt = d.t;
              ef(O, 'toz', hs.x, hs.y, {}); parcacik(d, hs.x, hs.y - 6, 5, RENK, 160); ses(O, 'yapis', 0.7);
            } else { try { O.tepsiArtir(el.tip); } catch (e) {} ses(O, 'tik', 0.4); }
            hazirGuncelle(d, O);
          }
        }
      } catch (e) { hata('dokun', e); }
    },

    tepsidenAl: function (d, tip, x, y, O) {
      try {
        if (d.faz !== 'kur') { try { O.tepsiArtir(tip); } catch (e) {} return; }
        elDurdur(d, O);
        d.el = { tip: tip, x: x, y: y };
        try { O.tepsiAzalt(tip); } catch (e) {}
        ses(O, 'al', 0.6);
      } catch (e) { hata('tepsidenAl', e); }
    },

    calistir: function (d, O) {
      try {
        elDurdur(d, O);
        if (d.faz !== 'kur') return;
        if (d.el) { try { O.tepsiArtir(d.el.tip); } catch (e) {} d.el = null; }
        d.faz = 'calis'; d.ct = 0; d.bulutT = d.t; d.kg.lt = d.t - 1;
        kanguruBaslangic(d);
        // kuleden zıplayıp ilk yuvanın üstüne düşer (yay gibi yukarı-ileri atlayış)
        var sp0 = d.L.spawn, s0 = d.slots[0], v0 = 300, dh = s0.y - R - sp0.y, tt = (v0 + Math.sqrt(v0 * v0 + 2 * G * dh)) / G;
        M.Body.setVelocity(d.kg.b, { x: (s0.x - sp0.x) / tt * BUHAR, y: -v0 * BUHAR });
        d.kg.hava = true;
        ef(O, 'toz', d.L.spawn.x, d.L.spawn.y + R + 10, { adet: 8 });
        ses(O, 'puf', 0.5);
      } catch (e) { hata('calistir', e); }
    },

    sifirla: function (d, O) {
      try {
        if (d.hn) { d.hn.ph = 0; d.hn.idle = 0; d.hn.ilk = false; }
        d.faz = 'kur'; d.ct = 0; d.el = null; d.sev = false; d.kazVerildi = false; d.bulutT = -1;
        kanguruBaslangic(d);
        ipucuVer(d, O);
        hazirGuncelle(d, O);
      } catch (e) { hata('sifirla', e); }
    },

    oto: function (d, O) {
      try {
        d.slots.forEach(function (s) {
          if (s.tip === s.ok) return;
          if (s.tip) { try { O.tepsiArtir(s.tip); } catch (e) {} padCikar(d, O, s); }
          try { O.tepsiAzalt(s.ok); } catch (e) {}
          padKoy(d, O, s, s.ok);
        });
        hazirGuncelle(d, O);
        O.calistirBas();
      } catch (e) { hata('oto', e); }
    },

    ipucu: function (d, O) { try { elBaslat(d, O); } catch (e) { hata('ipucu', e); } },

    temizle: function (d, O) {
      try {
        if (d.olay) { M.Events.off(O.motor, 'collisionStart', d.olay); M.Events.off(O.motor, 'collisionActive', d.olay); }
        d.bodies.forEach(function (b) { O.cikar(b); });
        d.slots.forEach(function (s) { if (s.body) O.cikar(s.body); });
        O.cikar(d.kg.b);
      } catch (e) { hata('temizle', e); }
    }
  };
  global.ADA_ZIPZIP = { duz: DUZ, ada: ADA };
  global.ADALAR.push(ADA);
})(window);
