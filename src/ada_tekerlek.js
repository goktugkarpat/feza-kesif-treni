/* Feza'nın Keşif Treni — Tekerlek Kasabası (sira 7, bölüm 31–35). Sözleşme: SPEC.md §3.
   Kural: yuvarlak yuvarlanır (araba gider), köşeli takılır; büyük tekerlek basamağı aşar, küçük aşamaz; rampa yokuş yapar.
   Fizik: kendi basit, belirli (rastgelesiz) simülasyonumuz — Matter gövdesi kullanılmaz. */
(function (global) {
  'use strict';
  var KONTUR = '#2b4a6b';
  var GY = 870;                 // yol yüzeyi (sahne y) — yol ekranın orta-alt bölümünde
  var YOLH = 120;               // yol kalınlığı (sahne birimi)
  var RL = 240;                 // rampa uzunluğu
  var CX0 = 590;                // arabanın başlangıç merkezi (Feza köşesi x<330 boş kalsın; sol tekerlek kenarı ≈375)
  var FX = 75;                  // dingil yarı aralığı
  var RD = 46;                  // boş yuvada varsayılan yarıçap
  var Q = 1.7;                  // araba/tekerlek ölçeği (önce 1,3 idi)
  var FXP = FX * Q;             // fizikte dingil yarı aralığı
  var TS = 1.65;                // kaplumbağa ölçeği
  var XG = 1415;                // kaplumbağanın yeri
  var XW = 1020;                // arabanın duracağı yer (kazanma)
  var WR = { yuvarlak: 46, buyuk: 60, kucuk: 38, kare: 42 };

  // yuva sırası: [arka, ön]
  var SEV = {
    1: { pre: ['yuvarlak', null], tepsi: [['yuvarlak', 1]], dogru: 'yuvarlak' },
    2: { pre: [null, null], tepsi: [['yuvarlak', 2], ['kare', 1]], dogru: 'yuvarlak' },
    3: { pre: ['yuvarlak', 'yuvarlak'], tepsi: [['rampa', 1]], xs: 880, h: 100, ramp: true, dogru: 'yuvarlak' },
    4: { pre: [null, null], tepsi: [['buyuk', 2], ['kucuk', 2]], xs: 880, h: 89, ramp: false, dogru: 'buyuk' },
    5: { pre: [null, null], tepsi: [['yuvarlak', 2], ['kare', 1], ['rampa', 1]], xs: 880, h: 129, ramp: true, dogru: 'yuvarlak' }
  };
  function cfg(n) { return SEV[n] || SEV[1]; }

  function ef(O, tur, x, y, o) { try { O.efekt(tur, x, y, o || {}); } catch (e) {} }
  function ses(O, ad, g) { try { O.ses(ad, g); } catch (e) {} }
  function hata(k, e) { try { global.MF && MF.hata('tekerlek ' + k, e); } catch (x) {} }
  function yuvarla(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function yumusak(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  function kolayGeri(x) { var u = x - 1; return 1 + 2.7 * u * u * u + 1.7 * u * u; }

  /* ------------------------------------------------------------ yüzey */
  function rampaX0(n) { return cfg(n).xs - RL; }
  function yuzey(d, x) {
    var c = cfg(d.n);
    if (c.xs == null) return GY;
    if (d.rampa && x >= rampaX0(d.n) && x < c.xs) return GY - c.h * (x - rampaX0(d.n)) / (c.xs - rampaX0(d.n));
    return x >= c.xs ? GY - c.h : GY;
  }
  function turtleY(d) { var c = cfg(d.n); return c.xs == null ? GY : GY - c.h; }

  /* ------------------------------------------------------------ tekerlek / araba çizimi */
  function tekerCiz(ctx, tip, x, y, ang, a) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    var r = WR[tip] || RD, i;
    if (a) ctx.globalAlpha = a;
    if (tip === 'kare') {
      var s = r * 2;
      yuvarla(ctx, -s / 2, -s / 2, s, s, 12); ctx.fillStyle = '#ff9a3c'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = KONTUR; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.45)'; yuvarla(ctx, -s / 2 + 8, -s / 2 + 7, s * 0.55, 8, 4); ctx.fill();
      ctx.fillStyle = '#ffd45c'; ctx.beginPath(); ctx.arc(0, 0, r * 0.32, 0, 6.3); ctx.fill(); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.3); ctx.fillStyle = '#4a67b0'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = KONTUR; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, r * 0.66, 0, 6.3); ctx.fillStyle = '#dff2ff'; ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
      ctx.strokeStyle = '#7fa6d8'; ctx.lineWidth = Math.max(3, r * 0.08);
      for (i = 0; i < 5; i++) { var q = i * 1.2566; ctx.beginPath(); ctx.moveTo(Math.cos(q) * r * 0.14, Math.sin(q) * r * 0.14); ctx.lineTo(Math.cos(q) * r * 0.62, Math.sin(q) * r * 0.62); ctx.stroke(); }
      ctx.fillStyle = '#ffd45c'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, r * 0.3, 0, 6.3); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
    if (tip !== 'kare') { ctx.save(); if (a) ctx.globalAlpha = a; ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(x - r * 0.42, y - r * 0.5, r * 0.22, r * 0.1, -0.7, 0, 6.3); ctx.fill(); ctx.restore(); }
  }
  // yerel çerçeve: dingil çizgisi y=0, arka -FX, ön +FX
  var halkaSoluk = false;   // ipucu yokken boş yuva halkaları sakin/soluk
  function arabaCiz(ctx, x, y, ang, tips, rots, bos, vurgu, t) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(Q, Q); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // kabin
    ctx.fillStyle = '#7fd8b4'; yuvarla(ctx, -66, -150, 124, 62, 20); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = KONTUR; ctx.stroke();
    ctx.fillStyle = '#bdeeff'; yuvarla(ctx, -50, -140, 42, 40, 10); ctx.fill(); ctx.stroke(); yuvarla(ctx, 0, -140, 42, 40, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(-38, -128, 9, 4, -0.6, 0, 6.3); ctx.fill();
    // gövde
    ctx.fillStyle = '#ffd45c'; yuvarla(ctx, -122, -104, 244, 84, 26); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff8a7a'; yuvarla(ctx, -122, -62, 244, 16, 8); ctx.fill(); ctx.strokeStyle = KONTUR; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; yuvarla(ctx, -100, -98, 150, 11, 5); ctx.fill();
    // yüzlü farlar: iki büyük göz + gülümseme + yanak
    var gz = [[112, -80, 15], [82, -84, 12]], gi;
    for (gi = 0; gi < 2; gi++) {
      var G = gz[gi];
      ctx.fillStyle = '#fff'; ctx.lineWidth = 3; ctx.strokeStyle = KONTUR; ctx.beginPath(); ctx.arc(G[0], G[1], G[2], 0, 6.3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = KONTUR; ctx.beginPath(); ctx.arc(G[0] + 3.5, G[1] + 1, G[2] * 0.5, 0, 6.3); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(G[0] + 5.5, G[1] - 2.5, G[2] * 0.18, 0, 6.3); ctx.fill();
    }
    ctx.lineWidth = 3; ctx.strokeStyle = KONTUR; ctx.beginPath(); ctx.arc(100, -66, 11, 0.25, 2.9); ctx.stroke();
    ctx.fillStyle = 'rgba(255,100,130,0.55)'; ctx.beginPath(); ctx.ellipse(66, -64, 7, 4.5, 0, 0, 6.3); ctx.fill();
    ctx.fillStyle = '#ff6f8f'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(-112, -78, 9, 0, 6.3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff'; yuvarla(ctx, 112, -34, 22, 10, 5); ctx.fill(); ctx.stroke();
    // tekerlekler
    var i, sx = [-FX, FX];
    for (i = 0; i < 2; i++) {
      if (tips[i]) tekerCiz(ctx, tips[i], sx[i], 0, rots[i] || 0);
      else if (bos[i]) {
        var pu = halkaSoluk && vurgu !== i ? 0.2 : 0.55 + 0.45 * Math.sin((t || 0) * 4 + i), r0 = 52 + (vurgu === i ? 8 : 0);
        ctx.save(); ctx.setLineDash([14, 10]); ctx.lineDashOffset = -(t || 0) * 10; ctx.lineWidth = vurgu === i ? 7 : 5;
        ctx.strokeStyle = 'rgba(255,140,20,' + (0.5 + 0.4 * pu).toFixed(3) + ')'; ctx.fillStyle = halkaSoluk && vurgu !== i ? 'rgba(255,236,150,0.22)' : 'rgba(255,236,150,0.35)';
        ctx.beginPath(); ctx.arc(sx[i], 0, r0, 0, 6.3); ctx.fill(); ctx.stroke(); ctx.restore();
      }
    }
    ctx.restore();
  }
  function oklaCiz(ctx, x, y, t) {
    var b = Math.sin(t * 3.5) * 7;
    ctx.save(); ctx.translate(x, y - 20 + b); ctx.scale(1.5, 1.5); ctx.fillStyle = '#ffb02e'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 4; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-18, -22); ctx.lineTo(18, -22); ctx.lineTo(18, 0); ctx.lineTo(32, 0); ctx.lineTo(0, 34); ctx.lineTo(-32, 0); ctx.lineTo(-18, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  function rampaCiz(ctx, x0, x1, yA, yB, tam, t) {
    ctx.save(); ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x0, yA); ctx.lineTo(x1, yA); ctx.lineTo(x1, yB); ctx.closePath();
    if (tam) {
      ctx.fillStyle = '#ff8a7a'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = KONTUR; ctx.stroke();
      ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 8;
      for (var k = 1; k < 6; k++) { var u = k / 6; ctx.beginPath(); ctx.moveTo(x0 + (x1 - x0) * u - 30, yA + 10); ctx.lineTo(x0 + (x1 - x0) * u + 20, yB + (yA - yB) * (1 - u) - 60); ctx.stroke(); }
      ctx.restore();
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x0 + 6, yA - 4); ctx.lineTo(x1 - 6, yB + 4); ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(255,236,150,0.3)'; ctx.fill();
      ctx.setLineDash([16, 12]); ctx.lineDashOffset = -t * 10; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,140,20,' + (0.55 + 0.35 * Math.sin(t * 3.2)).toFixed(3) + ')'; ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.restore();
  }
  function kaplumbagaCiz(ctx, x, y, t, sevinc, olcek, hop, yon, sabit, dalga) {
    var z = sabit ? 0 : sevinc ? -Math.abs(Math.sin(t * 6)) * 22 : Math.sin(t * 1.8) * 2; if (hop) z -= hop;
    ctx.save(); ctx.translate(x, y + z); ctx.scale((yon || 1) * (olcek || 1.5), olcek || 1.5); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.lineWidth = 3.5; ctx.strokeStyle = KONTUR;
    ctx.fillStyle = 'rgba(40,70,110,0.16)'; ctx.beginPath(); ctx.ellipse(0, -z, 58, 7, 0, 0, 6.3); ctx.fill();
    ctx.fillStyle = '#a8e6a0';
    ctx.beginPath(); ctx.ellipse(-34, -8, 13, 9, 0, 0, 6.3); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(34, -8, 13, 9, 0, 0, 6.3); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(60, -26); ctx.lineTo(80, -18); ctx.lineTo(58, -18); ctx.closePath(); ctx.fill(); ctx.stroke();
    // kafa (sol, arabaya bakıyor)
    ctx.beginPath(); ctx.moveTo(-40, -30); ctx.quadraticCurveTo(-62, -30, -66, -42); ctx.fill();
    ctx.beginPath(); ctx.arc(-70, -48, 23, 0, 6.3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-76, -54, 8, 0, 6.3); ctx.fill(); ctx.stroke(); ctx.fillStyle = KONTUR; ctx.beginPath(); ctx.arc(-78, -54, 3.6, 0, 6.3); ctx.fill();
    ctx.fillStyle = 'rgba(255,110,130,0.5)'; ctx.beginPath(); ctx.arc(-80, -38, 5, 0, 6.3); ctx.fill();
    ctx.lineWidth = 2.6; ctx.beginPath(); if (sevinc) { ctx.fillStyle = '#ff8a7a'; ctx.arc(-70, -40, 8, 0, Math.PI); ctx.closePath(); ctx.fill(); } else ctx.arc(-72, -41, 7, 0.3, 2.5); ctx.stroke();
    ctx.lineWidth = 3.5;
    // kabuk
    ctx.fillStyle = '#4fc08e'; ctx.beginPath(); ctx.ellipse(0, -36, 56, 42, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd45c'; yuvarla(ctx, -58, -38, 116, 12, 6); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#9fe0c4'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-26, -40); ctx.lineTo(-14, -64); ctx.lineTo(14, -64); ctx.lineTo(26, -40); ctx.moveTo(-14, -64); ctx.lineTo(-30, -70); ctx.moveTo(14, -64); ctx.lineTo(30, -70); ctx.moveTo(0, -64); ctx.lineTo(0, -76); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.ellipse(-22, -62, 14, 5, -0.5, 0, 6.3); ctx.fill();
    if (dalga) { ctx.save(); ctx.translate(-44, -30); ctx.rotate(-0.5 + Math.sin(t * 9) * 0.5); ctx.fillStyle = '#a8e6a0'; ctx.lineWidth = 3.5; ctx.strokeStyle = KONTUR; ctx.beginPath(); ctx.ellipse(0, -24, 11, 26, 0, 0, 6.3); ctx.fill(); ctx.stroke(); ctx.restore(); }
    ctx.restore();
  }
  function kalpCiz(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = KONTUR;
    ctx.fillStyle = '#ff6f8f'; ctx.beginPath(); ctx.moveTo(0, 22); ctx.bezierCurveTo(-34, -2, -26, -30, -10, -28); ctx.bezierCurveTo(-3, -27, 0, -20, 0, -16);
    ctx.bezierCurveTo(0, -20, 3, -27, 10, -28); ctx.bezierCurveTo(26, -30, 34, -2, 0, 22); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(-12, -16, 6, 3.5, -0.7, 0, 6.3); ctx.fill();
    ctx.restore();
  }
  function tepsiIkon(tip) {
    return function (ctx, r) {
      if (tip === 'rampa') { rampaCiz(ctx, -r * 0.95, r * 0.95, r * 0.55, -r * 0.55, true, 0); return; }
      var k = tip === 'buyuk' ? 0.95 : tip === 'kucuk' ? 0.62 : tip === 'kare' ? 0.8 : 0.8;
      ctx.save(); ctx.scale(r * k / (WR[tip] || RD), r * k / (WR[tip] || RD)); tekerCiz(ctx, tip, 0, 0, 0); ctx.restore();
    };
  }

  /* ------------------------------------------------------------ düşünce balonu */
  var BULUT = [[-40, 4, 28], [-16, -14, 34], [18, -16, 34], [42, 2, 28], [-18, 14, 27], [18, 14, 27], [0, 0, 32]];
  function balonIcerik(ctx, t) {
    ctx.save(); ctx.translate(-8, 22); ctx.scale(0.21, 0.21); arabaCiz(ctx, 0, 0, 0, ['yuvarlak', 'yuvarlak'], [t * 4, t * 4], [false, false], -1, t); ctx.restore();
    kalpCiz(ctx, 44, -22, 0.62);
  }
  function balonCiz(ctx, cx, cy, s, tx, ty, t, alfa) {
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
    balonIcerik(ctx, t);
    ctx.restore();
  }
  function hedefKur(d) {
    var ys = turtleY(d), ty = ys - 290;
    d.h = { tx: XG, ty: ty, bx: XG - 110, by: ys - 560, bs: 2.0, mx: XG + 50, my: ty - 70, ms: 1.0, gx: XG, gy: ys - 100, gr: 250, bt: 0, re: false, kt: 0 };
  }
  function balonDurum(h) {
    var bt = h.bt, k, pop = 1;
    if (!h.re) {
      if (bt < 0.5) { k = 0; pop = Math.max(0.001, kolayGeri(bt / 0.5)); } else if (bt < 4) k = 0; else if (bt < 4.7) k = yumusak((bt - 4) / 0.7); else k = 1;
    } else {
      if (bt < 0.5) k = 1 - yumusak(bt / 0.5); else if (bt < 4) k = 0; else if (bt < 4.7) k = yumusak((bt - 4) / 0.7); else k = 1;
    }
    return { x: h.bx + (h.mx - h.bx) * k, y: h.by + (h.my - h.by) * k, s: (h.bs + (h.ms - h.bs) * k) * pop };
  }
  function hedefParla(d, ctx) {
    var h = d.h; if (!h || h.kt > 0 || h.bt >= 2.6) return;
    var a = 0.55 * Math.sin(Math.PI * h.bt / 2.6), r = h.gr * (0.9 + 0.12 * Math.sin(Math.PI * h.bt / 2.6));
    var g = ctx.createRadialGradient(h.gx, h.gy, r * 0.15, h.gx, h.gy, r);
    g.addColorStop(0, 'rgba(255,236,130,' + a + ')'); g.addColorStop(1, 'rgba(255,236,130,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(h.gx, h.gy, r, 0, 6.3); ctx.fill();
  }
  function dikeyK() { try { var k = global.OYUN && OYUN.kamera && OYUN.kamera(); return k && k.dikey ? 1.3 : 1; } catch (e) { return 1; } }   // dikeyde sahne küçülür: balon büyüsün
  function hedefBalon(d, ctx) {
    var h = d.h; if (!h) return;
    var b = balonDurum(h), t = d.t; b.s *= dikeyK();
    if (h.kt > 0) {
      var u = h.kt, a = Math.max(0, 1 - u * 4);
      balonCiz(ctx, b.x, b.y, b.s, h.tx, h.ty, t, a);
      var f = yumusak(u / 1.0), hx = b.x + (h.tx - b.x) * f, hy = b.y + (h.ty - 30 - b.y) * f + Math.sin(t * 4) * 4;
      kalpCiz(ctx, hx, hy, 1.5 * Math.max(0.001, kolayGeri(Math.min(1, u / 0.45))));
    } else balonCiz(ctx, b.x, b.y, b.s, h.tx, h.ty, t, 1);
  }
  function minikTikla(d, O, x, y) {
    var h = d.h; if (!h || h.kt > 0 || h.bt < 4.5) return false;
    var dd = Math.sqrt((x - h.mx) * (x - h.mx) + (y - h.my) * (y - h.my));
    if (dd < 100 * dikeyK()) { h.bt = 0; h.re = true; d.tp.kap = d.t; ses(O, 'tik', 0.5); return true; }
    return false;
  }
  function tz(d, id) {
    var t0 = d.tp[id]; if (t0 == null) return 0;
    var u = d.t - t0; if (u > 1.3) return 0;
    return Math.abs(Math.sin(u * 10)) * 34 * (1 - u / 1.3);
  }

  /* ------------------------------------------------------------ arka plan */
  var arkaOnb = { c: null, k: '', yG: 0, sagX: 0, sagW: 0 };
  function evCiz(g, x, y, w, ton) {
    var h = w * 0.62;
    g.save(); g.translate(x, y); g.lineJoin = 'round'; g.lineWidth = 3.5; g.strokeStyle = KONTUR;
    g.fillStyle = ton ? '#ffe6a8' : '#fff7e6'; yuvarla(g, -w / 2, -h, w, h, w * 0.08); g.fill(); g.stroke();
    g.fillStyle = '#ff9a3c'; g.beginPath(); g.moveTo(-w * 0.62, -h + 6); g.lineTo(0, -h - w * 0.42); g.lineTo(w * 0.62, -h + 6); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#ff8a7a'; yuvarla(g, -w * 0.12, -h * 0.55, w * 0.24, h * 0.55, w * 0.08); g.fill(); g.stroke();
    g.fillStyle = '#bdeeff'; yuvarla(g, -w * 0.42, -h * 0.78, w * 0.2, w * 0.18, 5); g.fill(); g.stroke(); yuvarla(g, w * 0.22, -h * 0.78, w * 0.2, w * 0.18, 5); g.fill(); g.stroke();
    g.restore();
  }
  function agacCiz(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = KONTUR;
    g.fillStyle = '#ffb3a0'; yuvarla(g, -7, -70, 14, 72, 5); g.fill(); g.stroke();
    g.fillStyle = '#7fd8b4'; g.beginPath(); g.arc(0, -96, 34, 0, 6.3); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.ellipse(-12, -108, 11, 6, -0.6, 0, 6.3); g.fill();
    g.restore();
  }
  var GOVDE = ['#ffe6a8', '#ffd1dc', '#cfeedd', '#d9d2f5', '#cfe8ff', '#fff3c4'];
  var CATI = ['#ff9a3c', '#ff8a7a', '#ff9a3c', '#ffb02e', '#ff8a7a', '#ff9a3c'];
  function kasabaEv(g, x, y, w, i) {
    var h = w * 0.62, tur = i % 3; // 0 ev, 1 dükkân (tentesi), 2 çift katlı
    if (tur === 2) h = w * 0.85;
    g.save(); g.translate(x, y); g.lineJoin = 'round'; g.lineWidth = 3.5; g.strokeStyle = KONTUR;
    g.fillStyle = GOVDE[i % 6]; yuvarla(g, -w / 2, -h, w, h, w * 0.06); g.fill(); g.stroke();
    g.fillStyle = CATI[i % 6]; g.beginPath(); g.moveTo(-w * 0.6, -h + 5); g.lineTo(0, -h - w * 0.4); g.lineTo(w * 0.6, -h + 5); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.4)'; g.beginPath(); g.moveTo(-w * 0.45, -h - 2); g.lineTo(-w * 0.05, -h - w * 0.3); g.lineTo(-w * 0.02, -h - w * 0.26); g.lineTo(-w * 0.4, -h + 2); g.closePath(); g.fill();
    g.fillStyle = '#ff6f8f'; yuvarla(g, w * 0.26, -h - w * 0.34, w * 0.1, w * 0.18, 3); g.fill(); g.stroke(); // baca
    g.fillStyle = '#bdeeff'; g.lineWidth = 3;
    g.beginPath(); g.arc(0, -h - w * 0.12, w * 0.07, 0, 6.3); g.fill(); g.stroke(); // çatı penceresi
    if (tur === 1) { // dükkân: büyük vitrin + çizgili tente
      g.fillStyle = '#bdeeff'; yuvarla(g, -w * 0.4, -h * 0.62, w * 0.5, h * 0.4, 6); g.fill(); g.stroke();
      g.fillStyle = '#ff8a7a'; yuvarla(g, w * 0.18, -h * 0.55, w * 0.2, h * 0.55, 6); g.fill(); g.stroke();
      var k, tw = w * 0.9 / 6; g.lineWidth = 2.5;
      for (k = 0; k < 6; k++) { g.fillStyle = k % 2 ? '#fff' : '#ff6f8f'; g.beginPath(); g.moveTo(-w * 0.45 + k * tw, -h * 0.7); g.lineTo(-w * 0.45 + (k + 1) * tw, -h * 0.7); g.lineTo(-w * 0.47 + (k + 1) * tw, -h * 0.58); g.arc(-w * 0.47 + (k + 0.5) * tw, -h * 0.58, tw / 2, 0, Math.PI); g.closePath(); g.fill(); g.stroke(); }
    } else {
      g.fillStyle = '#ff8a7a'; yuvarla(g, -w * 0.11, -h * 0.5, w * 0.22, h * 0.5, w * 0.07); g.fill(); g.stroke();
      g.fillStyle = '#bdeeff';
      g.beginPath(); g.arc(-w * 0.3, -h * 0.6, w * 0.095, 0, 6.3); g.fill(); g.stroke();
      g.beginPath(); g.arc(w * 0.3, -h * 0.6, w * 0.095, 0, 6.3); g.fill(); g.stroke();
      if (tur === 2) { g.beginPath(); g.arc(-w * 0.3, -h * 0.88, w * 0.085, 0, 6.3); g.fill(); g.stroke(); g.beginPath(); g.arc(w * 0.3, -h * 0.88, w * 0.085, 0, 6.3); g.fill(); g.stroke(); }
    }
    g.restore();
  }
  function trafikIsigi(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = KONTUR;
    g.fillStyle = '#b9a6ff'; yuvarla(g, -6, -150, 12, 150, 4); g.fill(); g.stroke();
    g.fillStyle = '#fff'; yuvarla(g, -22, -222, 44, 86, 14); g.fill(); g.stroke();
    var c = ['#ff6f6f', '#ffd45c', '#5fd68c'], i;
    for (i = 0; i < 3; i++) { g.fillStyle = c[i]; g.beginPath(); g.arc(0, -202 + i * 26, 10, 0, 6.3); g.fill(); g.lineWidth = 2.5; g.stroke(); }
    g.restore();
  }
  function agacCiz(g, x, y, s, tur) {
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = KONTUR;
    g.fillStyle = '#ffb3a0'; yuvarla(g, -8, -80, 16, 82, 5); g.fill(); g.stroke();
    g.fillStyle = tur ? '#ffb3d1' : '#7fd8b4';
    if (tur === 2) { g.beginPath(); g.moveTo(0, -190); g.lineTo(44, -60); g.lineTo(-44, -60); g.closePath(); g.fill(); g.stroke(); }
    else { g.beginPath(); g.arc(0, -108, 42, 0, 6.3); g.fill(); g.stroke(); g.beginPath(); g.arc(-26, -88, 24, 0, 6.3); g.fill(); g.stroke(); g.beginPath(); g.arc(26, -88, 24, 0, 6.3); g.fill(); g.stroke(); g.beginPath(); g.arc(0, -108, 40, 0, 6.3); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.ellipse(-14, -122, 13, 6, -0.6, 0, 6.3); g.fill();
    g.restore();
  }
  function cicek(g, fx, fy, c, r) {
    g.fillStyle = c; g.strokeStyle = KONTUR; g.lineWidth = 2;
    for (var a = 0; a < 5; a++) { g.beginPath(); g.arc(fx + Math.cos(a * 1.257) * r, fy + Math.sin(a * 1.257) * r, r * 0.75, 0, 6.3); g.fill(); g.stroke(); }
    g.fillStyle = '#ffd45c'; g.beginPath(); g.arc(fx, fy, r * 0.6, 0, 6.3); g.fill();
  }
  // ---- alt dekor çizimleri (hepsi bir kez, önbellekli arka planda) ----
  function oyuncakArabaCiz(g, x, y, w, renk, ters) {
    var s = w / 100;
    g.save(); g.translate(x, y); g.scale(ters ? -s : s, s); g.lineJoin = 'round'; g.lineWidth = 3.5; g.strokeStyle = KONTUR;
    g.fillStyle = renk[1]; yuvarla(g, -26, -52, 50, 28, 12); g.fill(); g.stroke();
    g.fillStyle = '#dff4ff'; yuvarla(g, -18, -47, 16, 16, 5); g.fill(); g.stroke(); yuvarla(g, 2, -47, 16, 16, 5); g.fill(); g.stroke();
    g.fillStyle = renk[0]; yuvarla(g, -46, -34, 92, 24, 10); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.55)'; yuvarla(g, -38, -31, 50, 6, 3); g.fill();
    g.fillStyle = '#fff'; yuvarla(g, 38, -26, 8, 6, 3); g.fill();
    var k, wx = [-28, 28];
    for (k = 0; k < 2; k++) { g.fillStyle = '#4a67b0'; g.beginPath(); g.arc(wx[k], -9, 12, 0, 6.3); g.fill(); g.stroke(); g.fillStyle = '#ffd45c'; g.beginPath(); g.arc(wx[k], -9, 4.5, 0, 6.3); g.fill(); }
    g.restore();
  }
  function bisikletCiz(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round';
    var k;
    for (k = 0; k < 2; k++) {
      var cx = k ? 34 : -34;
      g.strokeStyle = KONTUR; g.lineWidth = 9; g.beginPath(); g.arc(cx, -22, 22, 0, 6.3); g.stroke();
      g.strokeStyle = '#8fd3f4'; g.lineWidth = 4.5; g.stroke();
    }
    g.strokeStyle = KONTUR; g.lineWidth = 9; g.beginPath(); g.moveTo(-34, -22); g.lineTo(-6, -58); g.lineTo(24, -58); g.lineTo(34, -22); g.moveTo(-6, -58); g.lineTo(2, -22); g.lineTo(-34, -22); g.moveTo(24, -58); g.lineTo(20, -72); g.moveTo(14, -73); g.lineTo(28, -73); g.moveTo(-6, -58); g.lineTo(-8, -68); g.moveTo(-15, -68); g.lineTo(0, -68); g.stroke();
    g.strokeStyle = '#ff8a7a'; g.lineWidth = 4.5; g.beginPath(); g.moveTo(-34, -22); g.lineTo(-6, -58); g.lineTo(24, -58); g.lineTo(34, -22); g.moveTo(-6, -58); g.lineTo(2, -22); g.lineTo(-34, -22); g.stroke();
    g.restore();
  }
  function cesmeCiz(g, x, y, s) {   // y = taban
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = KONTUR;
    g.fillStyle = '#d9d2f5'; yuvarla(g, -86, -34, 172, 34, 14); g.fill(); g.stroke();
    g.fillStyle = '#8fd3f4'; g.beginPath(); g.ellipse(0, -34, 78, 13, 0, 0, 6.3); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.ellipse(-26, -35, 24, 4, 0, 0, 6.3); g.fill();
    g.fillStyle = '#e9e4f5'; yuvarla(g, -10, -96, 20, 62, 6); g.fill(); g.stroke();
    g.fillStyle = '#d9d2f5'; g.beginPath(); g.ellipse(0, -98, 34, 10, 0, 0, 6.3); g.fill(); g.stroke();
    g.fillStyle = '#ffb3d1'; g.beginPath(); g.arc(0, -108, 9, 0, 6.3); g.fill(); g.stroke();
    g.restore();
  }
  function cesmeSu(ctx, x, y, s, t) {   // hareketli su damlaları (az sayıda yay)
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round';
    var i;
    for (i = 0; i < 8; i++) {
      var u = ((t * 0.9 + i / 8) % 1), dir = (i % 2 ? 1 : -1) * (0.35 + (i % 4) * 0.22), px = dir * 60 * u, py = -112 - (1 - (2 * u - 1) * (2 * u - 1)) * 46 + 0 * u + (u * u) * 80;
      ctx.fillStyle = 'rgba(143,211,244,' + (0.95 - u * 0.5).toFixed(2) + ')'; ctx.strokeStyle = 'rgba(43,74,107,0.55)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(px, py, 6 - u * 2, 0, 6.3); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.ellipse(Math.sin(t * 3) * 30, -34, 12 + 8 * Math.sin(t * 2), 3, 0, 0, 6.3); ctx.fill();
    ctx.restore();
  }
  function bankCiz(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineWidth = 3.5; g.strokeStyle = KONTUR;
    g.fillStyle = '#ffb3a0'; yuvarla(g, -42, -46, 84, 10, 4); g.fill(); g.stroke(); yuvarla(g, -42, -74, 84, 22, 6); g.fill(); g.stroke();
    g.fillStyle = '#b9a6ff'; yuvarla(g, -36, -36, 10, 36, 3); g.fill(); g.stroke(); yuvarla(g, 26, -36, 10, 36, 3); g.fill(); g.stroke();
    g.restore();
  }
  function lambaCiz(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineWidth = 3.5; g.strokeStyle = KONTUR;
    g.fillStyle = '#b9a6ff'; yuvarla(g, -5, -130, 10, 130, 3); g.fill(); g.stroke();
    g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(0, -140, 16, 0, 6.3); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.ellipse(-5, -146, 5, 3, 0, 0, 6.3); g.fill();
    g.restore();
  }
  function cimCicekTarhi(g, x, y, w, h, ks, tohum) {
    g.lineWidth = 3.5; g.strokeStyle = KONTUR; g.fillStyle = '#8fd9a8'; yuvarla(g, x, y, w, h, h / 2); g.fill(); g.stroke();
    var r4 = MF.rnd(tohum), cc = ['#ff8a7a', '#ffffff', '#b9a6ff', '#ffd45c', '#ffb3d1'], n = Math.max(6, Math.round(w / (26 * ks)));
    for (var i = 0; i < n; i++) cicek(g, x + h * 0.4 + r4() * (w - h * 0.8), y + h * 0.3 + r4() * h * 0.4, cc[i % 5], 6 * ks + 2);
  }
  function piknikCiz(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineWidth = 3.5; g.strokeStyle = KONTUR;
    g.beginPath(); g.moveTo(-110, 0); g.lineTo(110, 0); g.lineTo(90, -44); g.lineTo(-90, -44); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.save(); g.clip();
    g.fillStyle = '#ff9fb8'; var i; for (i = -5; i < 5; i++) g.fillRect(i * 44, -50, 22, 60); for (i = 0; i < 2; i++) g.fillRect(-120, -40 + i * 40, 240, 20);
    g.restore(); g.stroke();
    g.fillStyle = '#ffd45c'; yuvarla(g, -24, -74, 48, 32, 8); g.fill(); g.stroke(); g.beginPath(); g.arc(0, -74, 24, Math.PI, 0); g.stroke();
    g.fillStyle = '#ff8a7a'; g.beginPath(); g.arc(60, -62, 15, 0, 6.3); g.fill(); g.stroke();
    g.restore();
  }
  function topCiz(g, x, y, r) {
    g.save(); g.translate(x, y - r); g.lineWidth = 3.5; g.strokeStyle = KONTUR; g.fillStyle = '#ff8a7a'; g.beginPath(); g.arc(0, 0, r, 0, 6.3); g.fill(); g.stroke();
    g.save(); g.clip(); g.fillStyle = '#fff'; g.fillRect(-r, -r * 0.2, r * 2, r * 0.4); g.fillStyle = '#8fd3f4'; g.fillRect(-r * 0.15, -r, r * 0.3, r * 2); g.restore();
    g.beginPath(); g.arc(0, 0, r, 0, 6.3); g.stroke(); g.restore();
  }
  function arkaBoya(g, W, H, K) {
    var i, ks = K.s, yG = K.oy + GY * ks, yh = YOLH * ks;
    var yk = yG - 78 * ks;   // evlerin tabanı (arkada, yükseltilmiş çimen)
    var gr = g.createLinearGradient(0, 0, 0, yk); gr.addColorStop(0, '#8fd3f4'); gr.addColorStop(0.7, '#d8f1ff'); gr.addColorStop(1, '#fff6e0');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,240,170,0.4)'; g.beginPath(); g.arc(W * 0.12, H * 0.13, Math.min(W, H) * 0.1, 0, 6.3); g.fill();
    g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(W * 0.12, H * 0.13, Math.min(W, H) * 0.06, 0, 6.3); g.fill();
    if (H > W * 1.15) {   // dikey ekran: üst gök boş kalmasın, yumuşak gökkuşağı
      var rR = Math.min(W * 0.44, yk * 0.62), rcx = W * 0.5, rcy = yk - 110 * ks, rb = ['#ff9d9d', '#ffd08a', '#fff2a0', '#a8e8b8', '#9fd2ff', '#c4b0ff'], rw = rR * 0.055, rk;
      g.save(); g.globalAlpha = 0.5; g.lineWidth = rw; g.lineCap = 'butt';
      for (rk = 0; rk < 6; rk++) { g.strokeStyle = rb[rk]; g.beginPath(); g.arc(rcx, rcy, rR - rk * rw * 0.96, Math.PI * 1.03, Math.PI * 1.97); g.stroke(); }
      g.restore();
    }
    function tepe(taban, yuk, genis, renk, tohum) {
      var r2 = MF.rnd(tohum), x = -genis * 0.4;
      g.fillStyle = renk; g.beginPath(); g.moveTo(-10, taban + 2);
      while (x < W + genis) { var w = genis * (0.8 + r2() * 0.5), h = yuk * (0.5 + r2() * 0.6); g.quadraticCurveTo(x + w * 0.5, taban - h * 2, x + w, taban); x += w; }
      g.lineTo(W + 10, taban + 2); g.closePath(); g.fill();
    }
    tepe(yk - 170 * ks, 140 * ks, 560 * ks, '#e3d9fa', 3);
    tepe(yk - 110 * ks, 120 * ks, 480 * ks, '#fbd3e6', 11);
    tepe(yk - 55 * ks, 100 * ks, 440 * ks, '#c6ecd0', 7);
    tepe(yk - 12 * ks, 70 * ks, 380 * ks, '#a6e0bd', 19);
    // kasaba: renkli oyuncak evler/dükkânlar, ağaçlar, trafik ışığı (daha büyük)
    var kx0 = K.ox + (XG - 230) * ks, kx1 = K.ox + (XG + 200) * ks;   // kaplumbağanın arkası boş kalsın (ağaç tacı/direk ikinci kafa gibi okunmasın)
    function kapZ(px, y2) { return px + y2 > kx0 && px - y2 < kx1; }
    var sira = [[0.02, 'e', 0], [0.13, 'e', 1], [0.25, 'a', 1], [0.34, 'e', 5], [0.5, 'a', 1], [0.56, 't', 0], [0.66, 'e', 2], [0.76, 'a', 0], [0.82, 'e', 3], [0.93, 'a', 2], [0.99, 'e', 4]];
    for (i = 0; i < sira.length; i++) {
      var q = sira[i], px = q[0] * W;
      if (q[1] !== 'e' && kapZ(px, 70 * ks)) continue;
      g.globalAlpha = q[1] === 'e' ? 0.62 : 0.85;
      if (q[1] === 'e') kasabaEv(g, px, yk, 270 * ks, q[2] + 1);
      else if (q[1] === 'a') agacCiz(g, px, yk, ks * 1.5, q[2]);
      else trafikIsigi(g, px, yk, ks * 1.35);
    }
    g.globalAlpha = 1;
    // park şeridi (evler ile yol arası): çimen, çit, çeşme, bank, lamba, çiçek
    var yp = yk, ph = yG - yk;
    var pg = g.createLinearGradient(0, yp, 0, yG); pg.addColorStop(0, '#a6e0bd'); pg.addColorStop(1, '#c4f0cf');
    g.fillStyle = pg; g.fillRect(0, yp, W, ph + 2);
    g.fillStyle = KONTUR; g.fillRect(0, yp - 2, W, 3);
    // patika
    g.fillStyle = '#fff3c4'; g.beginPath(); g.moveTo(W * 0.05, yp + 4); g.lineTo(W * 0.12, yp + 4); g.lineTo(W * 0.2, yG); g.lineTo(W * 0.0, yG); g.closePath(); g.fill();
    var r6 = MF.rnd(5), ci = ['#ff8a7a', '#ffffff', '#b9a6ff', '#ffd45c', '#ffb3d1'];
    for (i = 0; i < 40; i++) { var fx = r6() * W; if (fx > W * 0.0 && fx < W * 0.17) continue; cicek(g, fx, yp + 10 * ks + r6() * (ph - 18 * ks), ci[i % 5], 5 * ks + 2); }
    if (!kapZ(W * 0.5, 60 * ks)) bankCiz(g, W * 0.5, yG - 8 * ks, 1.3 * ks);
    if (!kapZ(W * 0.9, 60 * ks)) bankCiz(g, W * 0.9, yG - 8 * ks, 1.3 * ks);
    if (!kapZ(W * 0.36, 30 * ks)) lambaCiz(g, W * 0.36, yG - 6 * ks, 1.2 * ks);
    if (!kapZ(W * 0.80, 30 * ks)) lambaCiz(g, W * 0.80, yG - 6 * ks, 1.2 * ks);
    cesmeCiz(g, W * 0.085, yG - 6 * ks, 1.9 * ks);
    arkaOnb.fx = W * 0.085; arkaOnb.fy = yG - 6 * ks; arkaOnb.fs = 1.9 * ks;
    // yol (sarı)
    g.fillStyle = '#e9e4f5'; g.fillRect(0, yG - 12 * ks, W, 12 * ks); g.fillStyle = KONTUR; g.fillRect(0, yG - 12 * ks, W, 3);
    g.fillStyle = KONTUR; g.fillRect(0, yG - 4, W, yh + 8);
    g.fillStyle = '#ffd45c'; g.fillRect(0, yG, W, yh);
    g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(0, yG + 4, W, 7 * ks);
    g.fillStyle = '#fff7e6';
    for (var x = -20; x < W; x += 120 * ks) yuvarla(g, x, yG + yh * 0.55, 66 * ks, 11 * ks, 4 * ks), g.fill();
    // alt kaldırım
    var yS = yG + yh;
    g.fillStyle = KONTUR; g.fillRect(0, yS + 4, W, 22 * ks + 3);
    g.fillStyle = '#e9e4f5'; g.fillRect(0, yS + 7, W, 22 * ks - 3);
    g.fillStyle = 'rgba(43,74,107,0.18)'; for (var kx = 0; kx < W; kx += 52 * ks) g.fillRect(kx, yS + 8, 3, 18 * ks);
    // alt çimen: çiçek tarhları, oyuncak arabalar, bisiklet, çiçekler
    var yg0 = yS + 26 * ks;
    g.fillStyle = '#b7ecc4'; g.fillRect(0, yg0, W, H - yg0);
    cimCicekTarhi(g, W * 0.02, yg0 + 8 * ks, W * 0.30, 34 * ks, ks, 81);
    cimCicekTarhi(g, W * 0.68, yg0 + 8 * ks, W * 0.30, 34 * ks, ks, 83);
    var yI = yg0 + 108 * ks;   // oyuncakların tabanı
    oyuncakArabaCiz(g, W * 0.41, yI, 150 * ks, ['#ff8a7a', '#ffd1dc'], false);
    oyuncakArabaCiz(g, W * 0.52, yI + 2 * ks, 140 * ks, ['#8fd3f4', '#cfe8ff'], true);
    oyuncakArabaCiz(g, W * 0.62, yI, 130 * ks, ['#b9a6ff', '#e6dcff'], false);
    bisikletCiz(g, W * 0.30, yI + 2 * ks, 1.3 * ks);
    bisikletCiz(g, W * 0.86, yI + 2 * ks, 1.2 * ks);
    // daha alt: küçük ağaçlar, piknik örtüsü, top, patika (kazanma ekranında tepsi yokken de dolu görünsün)
    var yL = yI + 70 * ks;
    g.fillStyle = 'rgba(255,243,196,0.9)'; g.beginPath(); g.ellipse(W * 0.5, yL + 70 * ks, W * 0.62, 26 * ks, 0, 0, 6.3); g.fill();
    var tx = [0.05, 0.19, 0.74, 0.9, 0.97];
    for (i = 0; i < tx.length; i++) agacCiz(g, W * tx[i], yL + 118 * ks, ks * (0.95 + (i % 2) * 0.2), i % 3);
    piknikCiz(g, W * 0.36, yL + 70 * ks, 1.25 * ks);
    topCiz(g, W * 0.52, yL + 80 * ks, 17 * ks);
    oyuncakArabaCiz(g, W * 0.62, yL + 84 * ks, 130 * ks, ['#ffd45c', '#fff3c4'], true);
    bankCiz(g, W * 0.84, yL + 100 * ks, 1.2 * ks);
    var r5 = MF.rnd(29);
    for (i = 0; i < 22; i++) {
      var fy = yg0 + 50 * ks + r5() * Math.max(10, H - yg0 - 50 * ks);
      if (fy < H - 12) cicek(g, r5() * W, fy, cc2(i), 6);
    }
    arkaOnb.yG = yG; arkaOnb.sagX = K.ox + 1680 * K.s; arkaOnb.sagW = W - arkaOnb.sagX;
  }
  function cc2(i) { return ['#ff8a7a', '#ffffff', '#b9a6ff'][i % 3]; }
  function balonUc(ctx, cx, cy, r, t) {
    var y = cy + Math.sin(t * 0.7) * r * 0.12;
    ctx.save(); ctx.translate(cx, y); ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = KONTUR;
    ctx.beginPath(); ctx.moveTo(-r * 0.4, r * 0.95); ctx.lineTo(-r * 0.25, r * 1.35); ctx.moveTo(r * 0.4, r * 0.95); ctx.lineTo(r * 0.25, r * 1.35); ctx.stroke();
    ctx.fillStyle = '#ffb02e'; yuvarla(ctx, -r * 0.3, r * 1.3, r * 0.6, r * 0.34, 6); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, r * 1.0); ctx.bezierCurveTo(-r * 1.15, r * 0.2, -r * 0.85, -r * 1.0, 0, -r); ctx.bezierCurveTo(r * 0.85, -r * 1.0, r * 1.15, r * 0.2, 0, r * 1.0); ctx.closePath();
    ctx.fillStyle = '#ff8a7a'; ctx.fill(); ctx.stroke();
    ctx.save(); ctx.clip(); ctx.fillStyle = '#ffd45c'; ctx.fillRect(-r * 0.45, -r * 1.1, r * 0.3, r * 2.2); ctx.fillStyle = '#b9a6ff'; ctx.fillRect(r * 0.15, -r * 1.1, r * 0.3, r * 2.2); ctx.restore();
    ctx.beginPath(); ctx.moveTo(0, r * 1.0); ctx.bezierCurveTo(-r * 1.15, r * 0.2, -r * 0.85, -r * 1.0, 0, -r); ctx.bezierCurveTo(r * 0.85, -r * 1.0, r * 1.15, r * 0.2, 0, r * 1.0); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(-r * 0.45, -r * 0.4, r * 0.13, r * 0.3, 0.4, 0, 6.3); ctx.fill();
    ctx.restore();
  }
  function dolapCiz(ctx, cx, cy, R, t) {
    ctx.save(); ctx.translate(cx, cy); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // ayak
    ctx.strokeStyle = KONTUR; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-R * 0.45, R * 1.3); ctx.lineTo(0, 0); ctx.lineTo(R * 0.45, R * 1.3); ctx.stroke();
    ctx.strokeStyle = '#ff8a7a'; ctx.lineWidth = 5; ctx.stroke();
    ctx.rotate(t * 0.25);
    ctx.strokeStyle = KONTUR; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, R, 0, 6.3); ctx.stroke();
    ctx.strokeStyle = '#b9a6ff'; ctx.lineWidth = 4; ctx.stroke();
    var i, cols = ['#ff8a7a', '#ffd45c', '#7fd8b4', '#8fd3f4'];
    for (i = 0; i < 8; i++) {
      var a = i * 0.7854;
      ctx.strokeStyle = KONTUR; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R); ctx.stroke();
      var gx = Math.cos(a) * R, gy = Math.sin(a) * R;
      ctx.save(); ctx.translate(gx, gy); ctx.rotate(-t * 0.25);
      ctx.fillStyle = cols[i % 4]; yuvarla(ctx, -R * 0.14, 0, R * 0.28, R * 0.24, R * 0.07); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = KONTUR; ctx.stroke(); ctx.restore();
    }
    ctx.fillStyle = '#ffd45c'; ctx.beginPath(); ctx.arc(0, 0, R * 0.12, 0, 6.3); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = KONTUR; ctx.stroke();
    ctx.restore();
  }
  function arkaCiz(ctx, W, H, K, t) {
    var key = W + 'x' + H + ':' + Math.round(K.ox) + ':' + Math.round(K.oy) + ':' + K.s.toFixed(3);
    if (arkaOnb.k !== key) {
      var c = document.createElement('canvas'); c.width = W; c.height = H; arkaBoya(c.getContext('2d'), W, H, K); arkaOnb.c = c; arkaOnb.k = key;
    }
    ctx.drawImage(arkaOnb.c, 0, 0);
    if (arkaOnb.fs) cesmeSu(ctx, arkaOnb.fx, arkaOnb.fy, arkaOnb.fs, t);
    // yavaş bulutlar
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    for (var i = 0; i < 4; i++) {
      var cx = ((i * 0.31 + t * 0.006) % 1.3 - 0.15) * W, cy = H * (0.08 + i * 0.07), s = H * 0.035 * (1 + (i % 2) * 0.4);
      ctx.beginPath(); ctx.arc(cx, cy, s, 0, 6.3); ctx.arc(cx + s * 1.1, cy + s * 0.2, s * 0.8, 0, 6.3); ctx.arc(cx - s * 1.1, cy + s * 0.25, s * 0.7, 0, 6.3); ctx.fill();
    }
    // uçan balon
    balonUc(ctx, ((t * 0.012 + 0.62) % 1.2 - 0.1) * W, H * 0.2, Math.min(W, H) * 0.055, t);
    if (H > W * 1.15) {   // dikeyde ikinci küçük balon + kuşlar (gök dolu dursun)
      balonUc(ctx, ((t * 0.008 + 0.15) % 1.2 - 0.1) * W, H * 0.36, Math.min(W, H) * 0.04, t + 3);
      ctx.save(); ctx.strokeStyle = '#5b6fa6'; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (var kb = 0; kb < 3; kb++) {
        var kx = ((t * 0.02 + kb * 0.09 + 0.3) % 1.2 - 0.1) * W, ky = H * (0.15 + kb * 0.035) + Math.sin(t * 1.3 + kb) * 8, kf = Math.sin(t * 7 + kb * 2) * 8;
        ctx.beginPath(); ctx.moveTo(kx - 16, ky - kf * 0.3 - 4); ctx.quadraticCurveTo(kx - 8, ky - kf - 6, kx, ky); ctx.quadraticCurveTo(kx + 8, ky - kf - 6, kx + 16, ky - kf * 0.3 - 4); ctx.stroke();
      }
      ctx.restore();
    }
    // dönen dönme dolap (sağ şerit, yer varsa)
    if (arkaOnb.sagW > 130) {
      var R = Math.min(arkaOnb.sagW * 0.36, H * 0.17);
      dolapCiz(ctx, arkaOnb.sagX + arkaOnb.sagW * 0.5, arkaOnb.yG - R * 1.35, R, t);
    }
  }

  /* ------------------------------------------------------------ oyun mantığı */
  function slotKonum(d, i) { return { x: d.x + (i ? FXP : -FXP), y: d.ay[i] }; }
  function yaricap(tip) { return (tip ? WR[tip] : RD) * Q; }
  function dingilHedef(d, i) {
    var wx = d.x + (i ? FXP : -FXP), r = yaricap(d.slots[i].tip), tip = d.slots[i].tip;
    if (tip === 'kare') {
      var u = ((d.rot[i] % 1.5708) + 1.5708) % 1.5708;
      return yuzey(d, wx) - 42 * Q * (Math.cos(u) + Math.sin(u));
    }
    return yuzey(d, wx) - r;
  }
  function eksikVar(d) { return d.slots.some(function (s) { return !s.tip; }); }
  function hazirMi(d) { var c = cfg(d.n); return !eksikVar(d) && (!c.ramp || d.rampa); }
  function xMax(d) {
    var c = cfg(d.n), m = 1e9;
    if (c.xs == null || d.rampa) return m;
    d.slots.forEach(function (s, i) {
      var r = yaricap(s.tip);
      if (r < 0.8 * c.h) m = Math.min(m, c.xs - r - (i ? FXP : -FXP));
    });
    return m;
  }
  function yuvaBul(d, x, y) {
    var best = null, bd = 230;
    d.slots.forEach(function (s, i) {
      if (s.tip) return;
      var p = slotKonum(d, i), dd = Math.sqrt((x - p.x) * (x - p.x) + (y - p.y) * (y - p.y));
      if (dd < bd) { bd = dd; best = i; }
    });
    return best;
  }
  function rampaBolgesi(d, x, y) {
    var c = cfg(d.n); if (!c.ramp) return false;
    return x > rampaX0(d.n) - 230 && x < c.xs + 100 && y > GY - 420 && y < GY + 260;
  }
  function hazirGuncelle(d, O) { try { O.calistirHazir(hazirMi(d)); } catch (e) {} }
  function sonrakiHamle(d, O) {
    var c = cfg(d.n), i;
    for (i = 1; i >= 0; i--) if (!d.slots[i].tip) { var p = slotKonum(d, i); return { k: 't', tip: c.dogru, x: p.x, y: p.y }; }
    if (c.ramp && !d.rampa) return { k: 't', tip: 'rampa', x: rampaX0(d.n) + 130, y: GY - 50 };
    return { k: 'c' };
  }
  function elDurdur(d, O) { try { if (d.hn && d.hn.ph) { O.gosterEl(null); O.ipucuSil(); } } catch (e) {} if (d.hn) { d.hn.ph = 0; d.hn.idle = 0; } }
  function elBaslat(d, O) {
    var hn = d.hn || (d.hn = { ph: 0, idle: 0, ilk: false, t: 0 }), A = global.ARAYUZ, mv = sonrakiHamle(d, O), a = null, ip = null;
    try {
      if (mv.k === 't') {
        var tp = A && A.tepsiNoktasi && A.tepsiNoktasi('tk_' + mv.tip); tp = tp && O.ekranSahne(tp.x, tp.y);
        if (tp) a = [tp.x, tp.y, mv.x, mv.y]; ip = [mv.x, mv.y, 110];
      } else {
        var cn = A && A.calistirNoktasi && A.calistirNoktasi(); cn = cn && O.ekranSahne(cn.x, cn.y);
        if (cn) { a = [cn.x - 70, cn.y + 190, cn.x - 8, cn.y + 62]; ip = [cn.x, cn.y, 95]; }
      }
      if (ip) O.ipucu.apply(O, ip);
      if (a) O.gosterEl.apply(O, a);
    } catch (e) { hata('elBaslat', e); }
    hn.ph = (a || ip) ? 1 : 0; hn.t = 0;
  }
  function elGuncelle(d, dt, O) {
    var hn = d.hn || (d.hn = { ph: 0, idle: 0, ilk: true, t: 0 });
    if (d.faz !== 'kur') { hn.ph = 0; hn.idle = 0; return; }
    if (d.el) { if (hn.ph) elDurdur(d, O); hn.idle = 0; return; }
    if (hn.ph === 0) {
      hn.idle += dt;
      var esik = O.adaNo === 1 ? (hn.ilk ? 3 : 5) : 8;
      if (hn.idle >= esik) { hn.ilk = false; elBaslat(d, O); }
    } else {
      hn.t += dt;
      if (hn.t >= 3.6) { try { O.gosterEl(null); O.ipucuSil(); } catch (e) {} hn.ph = 0; hn.idle = 0; }
    }
  }
  function ipucuAcik(d, O) {
    var b = O.bolum || {};
    return !!(b.yerGoster || O.deneme >= (b.ipucuSonra || 2) || (d.hn && d.hn.ph));
  }
  function ipucuVer(d, O) {
    try {
      var esik = (O.bolum && O.bolum.ipucuSonra) || 2;
      if (O.deneme >= esik || (O.bolum && O.bolum.yerGoster && O.deneme >= 1)) {
        var mv = sonrakiHamle(d, O);
        if (mv.k === 't') { O.ipucu(mv.x, mv.y, 110); var A = global.ARAYUZ, tp = A && A.tepsiNoktasi && A.tepsiNoktasi('tk_' + mv.tip); tp = tp && O.ekranSahne(tp.x, tp.y); if (tp) O.gosterEl(tp.x, tp.y, mv.x, mv.y); }
      }
    } catch (e) { hata('ipucu', e); }
  }
  function axleSnap(d) { d.slots.forEach(function (s, i) { d.ay[i] = dingilHedef(d, i); }); }
  function arabaSifirla(d) {
    d.x = d.x0; d.v = 0; d.ct = 0; d.st = 0; d.rot = [0, 0]; d.jig = 0;
    axleSnap(d);
  }
  function yerlestir(d, O, i, tip) {
    d.slots[i].tip = tip; d.rot[i] = 0; d.ay[i] = dingilHedef(d, i);
    ses(O, 'yapis', 0.6); ef(O, 'pirilti', d.x + (i ? FXP : -FXP), d.ay[i], { adet: 6 });
    d.tp.araba = d.t; hazirGuncelle(d, O);
  }
  function rampaKoy(d, O) {
    d.rampa = true; ses(O, 'yapis', 0.6); var c = cfg(d.n);
    ef(O, 'toz', rampaX0(d.n) + 120, GY - 10, { adet: 6 }); ef(O, 'pirilti', rampaX0(d.n) + 160, GY - 50, { adet: 5 });
    hazirGuncelle(d, O); axleSnap(d);
  }
  function tikListe(d) {
    var ys = turtleY(d);
    return [{ id: 'kap', x: XG, y: ys - 100, r: 220 }, { id: 'araba', x: d.x, y: d.ay[0] - 100, r: 260 }];
  }
  function tikla(d, O, x, y) {
    if (d.faz === 'calis') return false;
    var l = tikListe(d), i, hit = null, bd = 1e9;
    for (i = 0; i < l.length; i++) { var e = l[i], dd = Math.sqrt((x - e.x) * (x - e.x) + (y - e.y) * (y - e.y)); if (dd < e.r && dd < bd) { bd = dd; hit = e; } }
    if (!hit) return false;
    d.tp[hit.id] = d.t;
    if (hit.id === 'kap') { ef(O, 'kalp', hit.x - 60, hit.y - 100, {}); ses(O, 'plop', 0.6); ses(O, 'kaplumbaga', 0.7); }
    else { ef(O, 'pirilti', hit.x, hit.y - 60, { adet: 5 }); ses(O, 'zil', 0.7); }
    return true;
  }
  function kazanOlay(d, O) {
    d.faz = 'kazandi'; d.kazT = 0; d.sev = true; d.v = 0; d.honk = false; d.toz = 0; d.fl = 1; d.bz = 0; d.xs0 = d.x; d.bf = {}; d.xc = d.x + 90;
    var ys = turtleY(d);
    ef(O, 'kalp', XG - 60, ys - 220, {}); ef(O, 'kalp', XG + 40, ys - 180, {}); ef(O, 'kalp', XG - 10, ys - 270, {});
    ef(O, 'konfeti', XG - 100, ys - 380, { adet: 22 }); ef(O, 'toz', XW - 80, GY - 6, { adet: 10 }); ef(O, 'pirilti', d.x + 40, d.ay[0] - 120, { adet: 8 });
    try { O.feza('sevin'); } catch (e) {}
    ses(O, 'zil', 0.8); ses(O, 'can', 0.6); d.tp.araba = d.t; d.tp.kap = d.t;
  }
  function hop(d, O) { d.faz = 'hoppala'; ses(O, 'tok', 0.4); O.hoppala(); }

  function bolumIkon(n) {
    return function (ctx, r) {
      ctx.save(); ctx.lineJoin = 'round'; ctx.scale(0.82, 0.82);
      if (n === 31) { ctx.save(); ctx.scale(r * 0.92 / 46, r * 0.92 / 46); tekerCiz(ctx, 'yuvarlak', 0, 0, 0.3); ctx.restore(); }
      else if (n === 32) {
        ctx.save(); ctx.translate(-r * 0.5, 0); ctx.scale(r * 0.55 / 46, r * 0.55 / 46); tekerCiz(ctx, 'yuvarlak', 0, 0, 0.3); ctx.restore();
        ctx.save(); ctx.translate(r * 0.5, 0); ctx.scale(r * 0.5 / 42, r * 0.5 / 42); tekerCiz(ctx, 'kare', 0, 0, 0); ctx.restore();
      }
      else if (n === 33) { rampaCiz(ctx, -r * 0.95, r * 0.95, r * 0.55, -r * 0.55, true, 0); }
      else if (n === 34) {
        ctx.fillStyle = KONTUR; ctx.fillRect(r * 0.12, -r * 0.3, r * 0.9, r * 1.3); ctx.fillStyle = '#ffd45c'; ctx.fillRect(r * 0.12 + 3, -r * 0.3 + 3, r * 0.9, r * 1.3);
        ctx.save(); ctx.translate(-r * 0.35, r * 0.1); ctx.scale(r * 0.62 / 46, r * 0.62 / 46); tekerCiz(ctx, 'buyuk', 0, 0, 0.3); ctx.restore();
      }
      else { var k = r * 2 / 330; ctx.translate(0, r * 0.2); ctx.scale(k, k); arabaCiz(ctx, 0, 0, 0, ['yuvarlak', 'yuvarlak'], [0.4, 0.4], [false, false], -1, 0); }
      ctx.restore();
    };
  }

  /* ------------------------------------------------------------ ada */
  var ADA = {
    id: 'tekerlek', sira: 7, ad: 'Tekerlek Kasabası', renk: '#ffb02e',
    ikon: function (ctx, r) {
      ctx.save(); ctx.lineJoin = 'round';
      var g = ctx.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#bfe6ff'); g.addColorStop(1, '#fff3c4');
      ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.3); ctx.fillStyle = g; ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r - 1, 0, 6.3); ctx.clip();
      ctx.fillStyle = '#b7ecc4'; ctx.fillRect(-r, r * 0.1, r * 2, r);
      ctx.fillStyle = KONTUR; ctx.fillRect(-r, r * 0.42, r * 2, r * 0.5); ctx.fillStyle = '#ffd45c'; ctx.fillRect(-r, r * 0.46, r * 2, r * 0.42);
      evCiz(ctx, r * 0.42, r * 0.28, r * 0.5, 0);
      ctx.translate(-r * 0.2, r * 0.32); ctx.scale(r * 0.0035, r * 0.0035); arabaCiz(ctx, 0, 0, 0, ['yuvarlak', 'yuvarlak'], [0.5, 0.5], [false, false], -1, 0);
      ctx.restore(); ctx.restore();
    },
    arkaPlan: function (ctx, W, H, K, t) { try { arkaCiz(ctx, W, H, K, t); } catch (e) { hata('arkaPlan', e); } },
    bolumler: [
      { adNo: 1, ikon: bolumIkon(31), ad: 'Tekerleği tak', sesler: { giris: 'tekerlek1_giris', ogret: 'tekerlek1_ogret', ipucu: 'tekerlek1_ipucu', bitis: 'tekerlek1_bitis' }, yerGoster: true, ipucuSonra: 1, dikeyOdak: { x0: 100, x1: 1600 } },
      { adNo: 2, ikon: bolumIkon(32), ad: 'Yuvarlak mı köşeli mi?', sesler: { giris: 'tekerlek2_giris', ogret: 'tekerlek2_ogret', ipucu: 'tekerlek2_ipucu', bitis: 'tekerlek2_bitis' }, yerGoster: true, ipucuSonra: 1, dikeyOdak: { x0: 100, x1: 1600 } },
      { adNo: 3, ikon: bolumIkon(33), ad: 'Rampa kur', sesler: { giris: 'tekerlek3_giris', ogret: 'tekerlek3_ogret', ipucu: 'tekerlek3_ipucu', bitis: 'tekerlek3_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 100, x1: 1600 } },
      { adNo: 4, ikon: bolumIkon(34), ad: 'Büyük tekerlek', sesler: { giris: 'tekerlek4_giris', ogret: 'tekerlek4_ogret', ipucu: 'tekerlek4_ipucu', bitis: 'tekerlek4_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 100, x1: 1600 } },
      { adNo: 5, ikon: bolumIkon(35), ad: 'Büyük yolculuk', sesler: { giris: 'tekerlek5_giris', ogret: 'tekerlek5_ogret', ipucu: 'tekerlek5_ipucu', bitis: 'tekerlek5_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 100, x1: 1600 } }
    ],

    baslat: function (adaNo, O) {
      var c = cfg(adaNo);
      var d = { n: adaNo, t: 0, faz: 'kur', x0: CX0, x: CX0, v: 0, ct: 0, st: 0, rot: [0, 0], jig: 0, ay: [0, 0], rampa: false, sev: false, kazT: 0, kazVerildi: false, el: null, tp: {}, slots: [], hn: null, h: null };
      try {
        d.slots = [{ tip: c.pre[0], kilit: !!c.pre[0] }, { tip: c.pre[1], kilit: !!c.pre[1] }];
        axleSnap(d);
        O.tepsi(c.tepsi.map(function (e) { return { tip: 'tk_' + e[0], adet: e[1], ikon: tepsiIkon(e[0]) }; }));
        O.calistirVar(true); hazirGuncelle(d, O);
        hedefKur(d); d.tp.kap = 0.25;
        ipucuVer(d, O);
      } catch (e) { hata('baslat', e); }
      return d;
    },

    guncelle: function (d, dt, O) {
      try {
        d.t += dt;
        try { elGuncelle(d, dt, O); } catch (e) { hata('el', e); }
        if (d.h) { d.h.bt += Math.min(dt, 0.1); d.h.kt = d.sev ? d.h.kt + Math.min(dt, 0.1) : 0; }
        var k = Math.min(1, dt * 14), i, c = cfg(d.n);
        if (d.faz === 'kur') {
          d.x = d.x0; d.v = 0; d.jig = 0;
          for (i = 0; i < 2; i++) d.ay[i] += (dingilHedef(d, i) - d.ay[i]) * k;
          return;
        }
        if (d.faz === 'kazandi') {
          d.kazT += dt;
          var kt = d.kazT, dxk0 = d.x, bf = d.bf || (d.bf = {});
          if (!d.honk && kt > 0.35) { d.honk = true; ses(O, 'korna', 0.8); ef(O, 'tekerlek', d.x + 150, d.ay[1] - 60, { adet: 3 }); d.tp.araba = d.t; }
          // kaplumbağa bindikten sonra (1,4 sn) araba kısa bir tur atıp ekranda durur, sonra yavaşça gider
          d.fl = 1; d.xc = d.xs0 + 90;
          if (kt > 1.4 && kt < 2.5) d.x = d.xs0 + (d.xc - d.xs0) * yumusak((kt - 1.4) / 1.1);
          else if (kt >= 2.5 && kt < 6.4) d.x = d.xc;
          else if (kt >= 6.4) { d.v = Math.min(d.v + 140 * dt, 230); d.x += d.v * dt; }
          // ortada dur: zıpla, korna çal, imza efekti + konfeti (ilk ~4 sn)
          if (kt >= 2.5 && kt < 6.4) {
            var uu = ((kt - 2.5) % 1.15) / 1.15; d.bz = uu < 0.6 ? Math.sin(Math.PI * uu / 0.6) * 52 : 0;
            if (!bf.a && kt > 2.55) { bf.a = 1; ses(O, 'korna', 0.8); ef(O, 'konfeti', d.x, d.ay[0] - 380, { adet: 26 }); ef(O, 'tekerlek', d.x - 140, d.ay[0] - 60, { adet: 4 }); ef(O, 'kalp', d.x + 20, d.ay[0] - 340, {}); }
            if (!bf.b && kt > 3.7) { bf.b = 1; ef(O, 'konfeti', d.x - 160, d.ay[0] - 360, { adet: 20 }); ef(O, 'pirilti', d.x + 100, d.ay[0] - 260, { adet: 8 }); ef(O, 'kalp', d.x - 120, d.ay[0] - 300, {}); }
            if (!bf.c && kt > 4.7) { bf.c = 1; ses(O, 'korna', 0.7); ef(O, 'konfeti', d.x + 160, d.ay[0] - 380, { adet: 20 }); ef(O, 'tekerlek', d.x + 140, d.ay[0] - 60, { adet: 4 }); ef(O, 'kalp', d.x + 60, d.ay[0] - 330, {}); }
            if (!bf.d && kt > 5.6) { bf.d = 1; ef(O, 'pirilti', d.x, d.ay[0] - 280, { adet: 10 }); ef(O, 'kalp', d.x - 40, d.ay[0] - 320, {}); }
          } else d.bz = 0;
          var ddx = d.x - dxk0;
          if (Math.abs(ddx) > 0.01) {
            for (i = 0; i < 2; i++) { var tq = d.slots[i].tip; if (tq) d.rot[i] += tq === 'kare' ? ddx / (84 * Q) * 1.5708 : ddx / (WR[tq] * Q); }
            if (!d.toz || d.t - d.toz > 0.18) { d.toz = d.t; ef(O, 'toz', d.x - 150, GY - 6, { adet: 2 }); }
            ses(O, 'tekerlek', Math.min(0.4, Math.abs(ddx) / dt / 520 * 0.5));
          }
          if (!d.kazVerildi && kt > 2.3) { d.kazVerildi = true; O.kazandi(); }
        }
        if (d.faz === 'calis') {
          d.ct += dt;
          var dx0 = d.x, bos = eksikVar(d), kare = d.slots.some(function (s) { return s.tip === 'kare'; }), spinStuck = false;
          d.jig = 0;
          if (bos) { spinStuck = true; d.jig = Math.sin(d.t * 40) * 2.5; if (d.ct > 1.7) { hop(d, O); return; } }
          else if (kare) {
            if (d.x < d.x0 + 130) { d.x += 100 * dt; d.v = 100; } else { d.v = 0; d.st += dt; spinStuck = true; if (d.st > 0.9) { hop(d, O); return; } }
          } else {
            var xm = xMax(d);
            d.v = Math.min(d.v + 520 * dt, 340);
            var dist = XW - d.x; d.v = Math.min(d.v, Math.sqrt(2 * 640 * Math.max(0, dist)) + 25);
            d.x += d.v * dt;
            if (d.x >= xm) { d.x = xm; d.v = 0; d.st += dt; spinStuck = true; d.jig = Math.sin(d.t * 40) * 2.5; if (d.st > 1.1) { hop(d, O); return; } }
            if (d.x >= XW - 3) { d.x = XW; kazanOlay(d, O); }
          }
          var dx = d.x - dx0;
          for (i = 0; i < 2; i++) {
            var tp = d.slots[i].tip;
            if (!tp) continue;
            if (spinStuck) d.rot[i] += (tp === 'kare' ? 0 : 6 * dt);
            else d.rot[i] += tp === 'kare' ? dx / (84 * Q) * 1.5708 : dx / (WR[tp] * Q);
          }
          if (d.faz === 'calis') ses(O, 'tekerlek', Math.min(0.5, d.v / 340 * 0.5));
        }
        for (i = 0; i < 2; i++) {
          var tg = dingilHedef(d, i);
          if (d.slots[i].tip === 'kare' && d.faz === 'calis') d.ay[i] = tg; else d.ay[i] += (tg - d.ay[i]) * k;
        }
      } catch (e) { hata('guncelle', e); }
    },

    ciz: function (d, ctx, O) {
      try {
        var t = d.t, c = cfg(d.n), ys = turtleY(d);
        // yol yüksekliği (basamak) ve rampa
        if (c.xs != null) {
          var x0 = c.xs, yt = GY - c.h;
          ctx.save(); ctx.lineJoin = 'round';
          ctx.fillStyle = KONTUR; ctx.fillRect(x0 - 4, yt - 4, 2400 - x0, GY + YOLH - yt + 8);
          ctx.fillStyle = '#ffd45c'; ctx.fillRect(x0, yt, 2400 - x0, GY + YOLH - yt);
          ctx.fillStyle = '#ffb02e'; ctx.fillRect(x0, yt + 22, 2400 - x0, GY + 4 - yt - 22 + 0); // yan yüz gölgesi
          ctx.fillStyle = '#ffd45c'; ctx.fillRect(x0, yt, 2400 - x0, 22);
          ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(x0 + 4, yt + 4, 2400 - x0 - 4, 7);
          ctx.fillStyle = '#ffd45c'; ctx.fillRect(x0, GY + 4, 2400 - x0, YOLH - 4);
          ctx.restore();
          if (c.ramp) { var rx0 = rampaX0(d.n); rampaCiz(ctx, rx0, x0, GY, yt, d.rampa, t); if (!d.rampa && d.faz === 'kur' && !d.el && ipucuAcik(d, O)) oklaCiz(ctx, rx0 + 150, GY - 130, t); }
        }
        hedefParla(d, ctx);
        var binP = d.faz === 'kazandi' ? (d.kazT - 0.5) / 0.8 : 0;
        if (binP <= 0) kaplumbagaCiz(ctx, XG, ys - 3, t, d.sev, TS, tz(d, 'kap'));
        // araba
        var ayR = d.ay[0], ayF = d.ay[1], mid = (ayR + ayF) / 2, ang = Math.atan2(ayF - ayR, 2 * FXP);
        var vur = -1, tut = d.el;
        if (tut && tut.tip !== 'rampa') { var yb = yuvaBul(d, tut.x, tut.y); if (yb != null) vur = yb; }
        var zip = tz(d, 'araba') * 0.5 + (d.bz || 0), fl = d.faz === 'kazandi' ? d.fl : 1;
        halkaSoluk = !ipucuAcik(d, O);
        if (d.faz === 'kur' && !tut && !halkaSoluk) { for (var q = 1; q >= 0; q--) if (!d.slots[q].tip) { oklaCiz(ctx, d.x + (q ? FXP : -FXP), d.ay[q] - 330, t); break; } }
        var tips = [d.slots[0].tip, d.slots[1].tip];
        ctx.save(); ctx.fillStyle = 'rgba(43,74,107,0.18)'; ctx.beginPath(); ctx.ellipse(d.x, GY + 6, 250 - (d.bz || 0) * 1.2, 16, 0, 0, 6.3); ctx.fill();
        ctx.translate(d.x, mid + d.jig - zip); ctx.rotate(ang); ctx.scale(Q * 1.25, Q * 0.82); var hg = ctx.createRadialGradient(0, -92, 20, 0, -92, 170); hg.addColorStop(0, 'rgba(255,255,255,0.7)'); hg.addColorStop(0.6, 'rgba(255,255,255,0.4)'); hg.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(0, -92, 170, 0, 6.3); ctx.fill(); ctx.restore();
        ctx.save(); ctx.translate(d.x, 0); ctx.scale(fl || 0.001, 1); ctx.translate(-d.x, 0);
        arabaCiz(ctx, d.x, mid + d.jig - zip, ang, tips, d.rot, [!tips[0] && d.faz === 'kur', !tips[1] && d.faz === 'kur'], vur, t);
        if (binP > 0) {
          var rY = (d.ay[0] + d.ay[1]) / 2 - 150 * Q + 6 - (d.bz || 0), rX = d.x - 8, dal = d.faz === 'kazandi' && d.kazT > 1.8;
          if (binP < 1) { var e = yumusak(binP), hx = XG + (rX - XG) * e, hy = (ys - 3) + (rY - (ys - 3)) * e - Math.sin(Math.PI * binP) * 170; kaplumbagaCiz(ctx, hx, hy, t, true, TS + (1.4 - TS) * e, 0, 1, true); }
          else kaplumbagaCiz(ctx, rX, rY, t, true, 1.4, 0, -1, true, dal);
        }
        ctx.restore();
        hedefBalon(d, ctx);
        if (tut) {
          ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 8;
          if (tut.tip === 'rampa') { var rw = RL + 40; rampaCiz(ctx, tut.x - rw / 2, tut.x + rw / 2, tut.y + 52, tut.y - 52, true, t); }
          else { ctx.translate(tut.x, tut.y - 10); ctx.scale(Q, Q); tekerCiz(ctx, tut.tip, 0, 0, 0); }
          ctx.restore();
        }
      } catch (e) { hata('ciz', e); }
    },

    dokun: function (d, tur, x, y, O) {
      try {
        if (tur === 'bas' || tur === 'surukle') elDurdur(d, O);
        if (tur === 'bas') {
          if (minikTikla(d, O, x, y)) return;
          if (d.faz === 'kur') {
            // yerleşmiş parçayı geri al
            var i, p, dd;
            for (i = 0; i < 2; i++) {
              if (!d.slots[i].tip || d.slots[i].kilit) continue;
              p = slotKonum(d, i); dd = Math.sqrt((x - p.x) * (x - p.x) + (y - p.y) * (y - p.y));
              if (dd < 75) { d.el = { tip: d.slots[i].tip, x: x, y: y }; d.slots[i].tip = null; ses(O, 'al', 0.6); hazirGuncelle(d, O); return; }
            }
            if (d.rampa && rampaBolgesi(d, x, y) && y > GY - 110) {
              var rxa = rampaX0(d.n), cx = cfg(d.n).xs;
              if (x > rxa + 40 && x < cx - 20) { d.rampa = false; d.el = { tip: 'rampa', x: x, y: y }; ses(O, 'al', 0.6); hazirGuncelle(d, O); axleSnap(d); return; }
            }
          }
          if (tikla(d, O, x, y)) return;
        } else if (tur === 'surukle') {
          if (d.el) { d.el.x = x; d.el.y = y; }
        } else if (tur === 'birak') {
          if (d.el) {
            var el = d.el; d.el = null;
            if (d.faz !== 'kur') { try { O.tepsiArtir('tk_' + el.tip); } catch (e) {} return; }
            if (el.tip === 'rampa') {
              if (rampaBolgesi(d, x, y)) rampaKoy(d, O); else { try { O.tepsiArtir('tk_rampa'); } catch (e) {} ses(O, 'tik', 0.4); }
            } else {
              var yi = yuvaBul(d, x, y);
              if (yi != null) yerlestir(d, O, yi, el.tip); else { try { O.tepsiArtir('tk_' + el.tip); } catch (e) {} ses(O, 'tik', 0.4); hazirGuncelle(d, O); }
            }
          }
        }
      } catch (e) { hata('dokun', e); }
    },

    tepsidenAl: function (d, tip, x, y, O) {
      try {
        var t = String(tip).replace(/^tk_/, '');
        if (d.faz !== 'kur') { try { O.tepsiArtir(tip); } catch (e) {} return; }
        elDurdur(d, O);
        d.el = { tip: t, x: x, y: y };
        try { O.tepsiAzalt(tip); } catch (e) {}
        ses(O, 'al', 0.6);
      } catch (e) { hata('tepsidenAl', e); }
    },

    calistir: function (d, O) {
      try {
        elDurdur(d, O);
        if (d.faz !== 'kur') return;
        if (d.el) { try { O.tepsiArtir('tk_' + d.el.tip); } catch (e) {} d.el = null; }
        d.faz = 'calis'; d.ct = 0; d.st = 0; d.v = 0; d.x = d.x0; d.rot = [0, 0];
        ses(O, 'puf', 0.5);
      } catch (e) { hata('calistir', e); }
    },

    sifirla: function (d, O) {
      try {
        if (d.hn) { d.hn.ph = 0; d.hn.idle = 0; d.hn.ilk = false; }
        // yanlış parçaları (köşeli, küçük) tepsiye geri ver; doğrularını koru
        d.slots.forEach(function (s) {
          if (s.tip && !s.kilit && s.tip !== cfg(d.n).dogru) { try { O.tepsiArtir('tk_' + s.tip); } catch (e) {} s.tip = null; }
        });
        d.faz = 'kur'; d.el = null; d.sev = false; d.kazVerildi = false;
        arabaSifirla(d); hazirGuncelle(d, O);
        ipucuVer(d, O);
      } catch (e) { hata('sifirla', e); }
    },

    oto: function (d, O) {
      try {
        var c = cfg(d.n), i;
        for (i = 0; i < 2; i++) if (!d.slots[i].tip) { try { O.tepsiAzalt('tk_' + c.dogru); } catch (e) {} yerlestir(d, O, i, c.dogru); }
        if (c.ramp && !d.rampa) { try { O.tepsiAzalt('tk_rampa'); } catch (e) {} rampaKoy(d, O); }
        O.calistirBas();
      } catch (e) { hata('oto', e); }
    },

    ipucu: function (d, O) { try { elBaslat(d, O); } catch (e) { hata('ipucu', e); } },

    temizle: function (d, O) { }
  };
  global.ADALAR.push(ADA);
})(window);
