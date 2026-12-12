/* Feza'nın Keşif Treni — Elek Kumsalı (sira 13, bölüm 61–65). Sözleşme: SPEC.md §3, PLAN100.md §2.
   Kural: delik küçükse küçük şey geçer, büyük şey geçemez (elek, huni, kum saati).
   61 Küçük inci geçer (inciyi elekten kovaya düşür)   62 Hangi elek? (üç inci geçsin: doğru eleği tak, Çalıştır)
   63 Kum ve taşlar (elek kumu geçirir, taşı tutar)     64 Huni (inci yağmuru şişeye girsin: huni tak)
   65 Kum saati (taş tıkamayan saati kur; kum akınca zaman geçer, ahtapot uyanır)
   Fizik: inci/taş = Matter daire; kum = ucuz parçacık akışı (fizik gövdesi YOK). Rastgelelik yok (MF.rnd / sabit diziler). */
(function (global) {
  'use strict';
  var KON = '#2b4a6b', TAU = Math.PI * 2, GY = 905;

  function hata(k, e) { try { global.MF && MF.hata('elek ' + k, e); } catch (x) {} }
  function ef(O, tur, x, y, o) { try { O.efekt(tur, x, y, o || {}); } catch (e) {} }
  function ses(O, ad, g) { try { O.ses(ad, g); } catch (e) {} }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function es(t) { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }
  function kolayGeri(x) { var u = x - 1; return 1 + 2.7 * u * u * u + 1.7 * u * u; }
  function yuv(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function bez(a, b, c2, d, u) { var v = 1 - u; return v * v * v * a + 3 * v * v * u * b + 3 * v * u * u * c2 + u * u * u * d; }

  /* ------------------------------------------------------------ inci / taş */
  var INCI = { s: ['#ffc6dc', '#ff8fb8'], m: ['#bfe6ff', '#5fb4f0'], l: ['#ddd2ff', '#9a83f0'] };
  var IR = { s: 26, m: 40, l: 62 };
  function inci(c, x, y, r, tip, rot) {
    var col = INCI[tip] || INCI.s;
    c.save(); c.translate(x, y);
    var g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, col[0]); g.addColorStop(1, col[1]);
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = g; c.fill(); c.lineWidth = Math.max(3, r * 0.11); c.strokeStyle = KON; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.ellipse(-r * 0.38, -r * 0.42, r * 0.27, r * 0.14, -0.7, 0, TAU); c.fill();
    c.rotate(rot || 0); c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.arc(r * 0.46, r * 0.2, r * 0.09, 0, TAU); c.fill();
    c.restore();
  }
  var TASR = [1, 0.93, 1.04, 0.9, 1, 0.95, 1.05, 0.92];
  function tas(c, x, y, r, rot, renk) {
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.lineJoin = 'round';
    var i, P = [];
    for (i = 0; i < 8; i++) P.push([Math.cos(i * TAU / 8) * r * TASR[i] * 0.98, Math.sin(i * TAU / 8) * r * TASR[i] * 0.98]);
    c.beginPath();
    for (i = 0; i < 8; i++) {
      var a = P[i], b = P[(i + 1) % 8], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      if (i === 0) c.moveTo((P[7][0] + a[0]) / 2, (P[7][1] + a[1]) / 2);
      c.quadraticCurveTo(a[0], a[1], mx, my);
    }
    c.closePath(); c.fillStyle = renk || '#b4bfd8'; c.fill(); c.lineWidth = 5; c.strokeStyle = KON; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.ellipse(-r * 0.36, -r * 0.4, r * 0.28, r * 0.13, -0.7, 0, TAU); c.fill();
    c.fillStyle = 'rgba(43,74,107,0.22)'; c.beginPath(); c.arc(r * 0.32, r * 0.2, r * 0.09, 0, TAU); c.fill(); c.beginPath(); c.arc(-r * 0.1, r * 0.45, r * 0.07, 0, TAU); c.fill(); c.beginPath(); c.arc(r * 0.5, -r * 0.2, r * 0.06, 0, TAU); c.fill();
    c.restore();
  }
  function kalpCiz(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = KON;
    c.fillStyle = '#ff6f8f'; c.beginPath(); c.moveTo(0, 22); c.bezierCurveTo(-34, -2, -26, -30, -10, -28); c.bezierCurveTo(-3, -27, 0, -20, 0, -16);
    c.bezierCurveTo(0, -20, 3, -27, 10, -28); c.bezierCurveTo(26, -30, 34, -2, 0, 22); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(-12, -16, 6, 3.5, -0.7, 0, TAU); c.fill();
    c.restore();
  }
  function yildiz(c, x, y, r, renk, rot) {
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.lineJoin = 'round'; c.beginPath();
    for (var i = 0; i < 10; i++) { var q = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * 0.48 : r; c[i ? 'lineTo' : 'moveTo'](Math.cos(q) * rr, Math.sin(q) * rr); }
    c.closePath(); c.fillStyle = renk || '#ffd45c'; c.fill(); c.lineWidth = Math.max(2.5, r * 0.14); c.strokeStyle = KON; c.stroke(); c.restore();
  }

  /* ------------------------------------------------------------ elek (çubuklar + kenar duvarlar) */
  var SW = 560;                      // elek iç genişliği
  var ELEKR = { ince: ['#8fe3c0'], orta: ['#ff9d8f'], mavi: ['#86cdff'], sari: ['#ffe27a'], kapak: ['#e6dcff'] };
  function elekGeo(cx, cy, tip) {
    var g = tip === 'ince' ? 66 : 100, n = tip === 'ince' ? 5 : 3, b = (SW - n * g) / (n + 1), xL = cx - SW / 2, rods = [], gaps = [], i;
    for (i = 0; i <= n; i++) { rods.push(xL + i * (g + b) + b / 2); if (i < n) gaps.push(xL + b + i * (g + b) + g / 2); }
    return { g: g, n: n, b: b, xL: xL, xR: cx + SW / 2, rods: rods, gaps: gaps, cx: cx, cy: cy };
  }
  // elek: üstten hafif bakılan delikli plastik tepsi. Arka (üst yüz + delikler) → inciler → ön (kalınlık bandı)
  function elipsYol(c, x, y, rx, ry) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); }
  function elekArka(c, cx, cy, ton, tip, sa, buyukDelik) {
    var G = tip === 'yok' ? null : elekGeo(cx, cy, tip), R = ELEKR[ton] || ELEKR.orta, ey = cy - 30, i, bk = buyukDelik || 1;
    c.save(); c.lineJoin = 'round'; if (sa != null) c.globalAlpha = sa;
    elipsYol(c, cx, ey, SW / 2 + 60, 44); c.fillStyle = '#b9a6ff'; c.fill(); c.lineWidth = 4.5; c.strokeStyle = KON; c.stroke();
    elipsYol(c, cx, ey, SW / 2 + 6, 31); c.fillStyle = R[0]; c.fill(); c.lineWidth = 3.5; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.ellipse(cx - 40, ey - 18, SW * 0.32, 6, 0, 0, TAU); c.fill();
    if (G) for (i = 0; i < G.gaps.length; i++) {
      var hr = G.g / 2 * 0.96 * bk, vr = Math.min(28, G.g * 0.2 * bk);
      elipsYol(c, G.gaps[i], ey + 2, hr, vr); c.fillStyle = '#2f5d80'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = KON; c.stroke();
      c.fillStyle = 'rgba(143,211,244,0.65)'; c.beginPath(); c.ellipse(G.gaps[i], ey + 2 + vr * 0.35, hr * 0.7, vr * 0.5, 0, 0, Math.PI); c.fill();
    }
    c.restore();
  }
  function elekOn(c, cx, cy, ton, sa) {
    var ey = cy - 30, rx = SW / 2 + 60, ry = 44, th = 22;
    c.save(); c.lineJoin = 'round'; if (sa != null) c.globalAlpha = sa;
    c.beginPath(); c.ellipse(cx, ey, rx, ry, 0, 0, Math.PI); c.lineTo(cx - rx, ey + th); c.ellipse(cx, ey + th, rx, ry, 0, Math.PI, 0, true); c.closePath();
    c.fillStyle = '#9d86f0'; c.fill(); c.lineWidth = 4.5; c.strokeStyle = KON; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.ellipse(cx - rx * 0.45, ey + ry + th * 0.35, rx * 0.25, 4, 0, 0, TAU); c.fill();
    c.restore();
  }
  function elekCiz(c, cx, cy, ton, tip, sa, bk) { elekArka(c, cx, cy, ton, tip, sa, bk); elekOn(c, cx, cy, ton, sa); }
  function kapakCiz(c, cx, cy, sa) { elekArka(c, cx, cy, 'kapak', 'yok', sa); }
  function elekIkon(tip, ton) {   // tepsi simgesi: üstten bakılan yuvarlak elek (ince = çok küçük delik, orta = az büyük delik)
    return function (c, r) {
      var R = ELEKR[ton] || ELEKR.orta, i, j, k;
      c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
      c.strokeStyle = KON; c.lineWidth = Math.max(3, r * 0.1); c.beginPath(); c.moveTo(r * 0.6, r * 0.5); c.lineTo(r * 1.0, r * 0.85); c.stroke();
      c.strokeStyle = '#b9a6ff'; c.lineWidth = Math.max(2, r * 0.05); c.stroke();
      c.beginPath(); c.arc(-r * 0.08, -r * 0.08, r * 0.82, 0, TAU); c.fillStyle = '#b9a6ff'; c.fill(); c.lineWidth = Math.max(3, r * 0.08); c.strokeStyle = KON; c.stroke();
      c.beginPath(); c.arc(-r * 0.08, -r * 0.08, r * 0.7, 0, TAU); c.fillStyle = R[0]; c.fill(); c.lineWidth = Math.max(2, r * 0.04); c.stroke();
      c.fillStyle = KON;
      if (tip === 'ince') {
        var st = r * 0.2;
        for (i = -3; i <= 3; i++) for (j = -3; j <= 3; j++) { var hx = i * st + (j % 2 ? st / 2 : 0), hy = j * st * 0.88; if (hx * hx + hy * hy < (r * 0.58) * (r * 0.58)) { c.beginPath(); c.arc(-r * 0.08 + hx, -r * 0.08 + hy, r * 0.055, 0, TAU); c.fill(); } }
      } else {
        c.beginPath(); c.arc(-r * 0.08, -r * 0.08, r * 0.17, 0, TAU); c.fill();
        for (k = 0; k < 6; k++) { var q = k * TAU / 6 + 0.3; c.beginPath(); c.arc(-r * 0.08 + Math.cos(q) * r * 0.42, -r * 0.08 + Math.sin(q) * r * 0.42, r * 0.14, 0, TAU); c.fill(); }
      }
      c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.ellipse(-r * 0.42, -r * 0.55, r * 0.2, r * 0.08, -0.6, 0, TAU); c.fill();
      c.restore();
    };
  }
  function ayak(c, x, y0, y1, w) {   // sehpa ayağı (plastik, açık mavi)
    yuv(c, x - w / 2, y0, w, y1 - y0, w / 2); c.fillStyle = '#cfe8ff'; c.fill(); c.lineWidth = 4; c.strokeStyle = KON; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.7)'; yuv(c, x - w / 2 + 6, y0 + 10, 7, y1 - y0 - 24, 3); c.fill();
  }

  /* ------------------------------------------------------------ kova (cam kavanoz gibi, iç görünür) */
  function kovaArka(c, P) {
    c.save(); c.lineJoin = 'round';
    c.fillStyle = 'rgba(255,255,255,0.3)'; yuv(c, P.xl - 12, P.yt, P.xr - P.xl + 24, P.yb - P.yt + 12, 14); c.fill();
    c.restore();
  }
  function kovaOn(c, P, ren, t, parla) {
    c.save(); c.lineJoin = 'round';
    c.fillStyle = 'rgba(190,232,255,0.22)'; c.fillRect(P.xl, P.yt + 6, P.xr - P.xl, P.yb - P.yt);
    var hs = [[P.xl - 7, P.yt, 14, P.yb - P.yt + 14], [P.xr - 7, P.yt, 14, P.yb - P.yt + 14]], i;
    c.fillStyle = ren; c.strokeStyle = KON; c.lineWidth = 4;
    for (i = 0; i < 2; i++) { yuv(c, hs[i][0], hs[i][1], hs[i][2], hs[i][3], 7); c.fill(); c.stroke(); }
    yuv(c, P.xl - 7, P.yb - 6, P.xr - P.xl + 14, 22, 11); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.55)'; yuv(c, P.xl - 3, P.yt + 12, 5, P.yb - P.yt - 20, 2.5); c.fill(); yuv(c, P.xr - 3, P.yt + 12, 5, P.yb - P.yt - 20, 2.5); c.fill();
    // kenar kulaklar
    c.strokeStyle = KON; c.lineWidth = 5; c.fillStyle = 'rgba(0,0,0,0)';
    c.beginPath(); c.arc(P.xl - 8, P.yt + 40, 16, Math.PI * 0.5, Math.PI * 1.5); c.stroke(); c.beginPath(); c.arc(P.xr + 8, P.yt + 40, 16, -Math.PI * 0.5, Math.PI * 0.5); c.stroke();
    // üst kenar halkası
    c.fillStyle = ren; yuv(c, P.xl - 12, P.yt - 6, 24, 14, 7); c.fill(); c.stroke(); yuv(c, P.xr - 12, P.yt - 6, 24, 14, 7); c.fill(); c.stroke();
    if (parla > 0) { c.strokeStyle = 'rgba(255,236,130,' + (0.8 * parla) + ')'; c.lineWidth = 9; yuv(c, P.xl - 14, P.yt - 8, P.xr - P.xl + 28, P.yb - P.yt + 26, 16); c.stroke(); }
    c.restore();
  }
  function kovaIkonu(c, r, ren, ic) {   // küçük kova (düşünce balonu için; merkez 0,0, yarıçap ~r)
    var k = r / 70; c.save(); c.scale(k, k); c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = KON;
    c.fillStyle = 'rgba(190,232,255,0.5)'; yuv(c, -52, -50, 104, 100, 12); c.fill(); c.stroke();
    if (ic) ic(c);
    c.fillStyle = ren; yuv(c, -58, -56, 116, 18, 9); c.fill(); c.stroke(); yuv(c, -58, 36, 116, 20, 10); c.fill(); c.stroke();
    c.restore();
  }

  /* ------------------------------------------------------------ ahtapot */
  function ahtapot(c, x, y, s, poz, t, hop, bak) {
    hop = hop || 0; bak = bak || 0;
    var sev = poz === 'sevin', uyku = poz === 'uyku', ah = poz === 'ah', dus = poz === 'dusun', uyan = poz === 'uyan';
    var nefes = Math.sin(t * (uyku ? 1.1 : 2.2)) * (uyku ? 3 : 2);
    c.save(); c.translate(x, y - hop); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = 'rgba(40,70,110,0.16)'; c.beginPath(); c.ellipse(0, hop / s + 6, 150 - hop * 0.15, 14, 0, 0, TAU); c.fill();
    var ORD = [0, 7, 1, 6, 2, 5, 3, 4], oi, i;
    function kol(P) {
      c.beginPath(); c.moveTo(P[0], P[1]); c.bezierCurveTo(P[2], P[3], P[4], P[5], P[6], P[7]);
      c.lineWidth = 36; c.strokeStyle = KON; c.stroke();
      c.lineWidth = 27; c.strokeStyle = '#ff7fa6'; c.stroke();
      c.lineWidth = 8; c.strokeStyle = 'rgba(255,255,255,0.35)'; c.save(); c.translate(-5, -5); c.stroke(); c.restore();
      var u, ui = [0.5, 0.72, 0.9];
      for (u = 0; u < 3; u++) { var qx = bez(P[0], P[2], P[4], P[6], ui[u]), qy = bez(P[1], P[3], P[5], P[7], ui[u]); c.fillStyle = '#ffc4d8'; c.beginPath(); c.arc(qx, qy + 3, 5.5 - u, 0, TAU); c.fill(); }
    }
    for (oi = 0; oi < 8; oi++) {
      i = ORD[oi];
      var dir = (i - 3.5) / 3.5, bx = dir * 60, wv = Math.sin(t * 2 + i * 1.1) * 7;
      var up = (sev || uyan) && (i === 0 || i === 7), P;
      if (up) { var sw = Math.sin(t * 8 + i) * 20; P = [bx, -70, dir * 120, -60, dir * 200, -130, dir * 176 + sw, -236]; }
      else {
        var ex = dir * 150 + Math.sin(t * 1.5 + i * 1.3) * 6, curl = (i === 0 || i === 7) ? 30 : (i === 1 || i === 6) ? 16 : 6;
        if (dus && i === 6) continue;   // bu kol yüzün önüne ayrıca çizilir (çenesine koyar)
        P = [bx, -70, bx + dir * 36, 2 + wv, ex - dir * 34, 8 - wv * 0.6, ex, -12 - curl];
      }
      kol(P);
    }
    var hy = -150 + nefes * 0.5;
    var g = c.createRadialGradient(-30, hy - 46, 12, 0, hy, 112); g.addColorStop(0, '#ffc2d8'); g.addColorStop(1, '#ff7fa6');
    c.beginPath(); c.ellipse(0, hy, 92, 104, 0, 0, TAU); c.fillStyle = g; c.fill(); c.lineWidth = 5; c.strokeStyle = KON; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.32)'; c.beginPath(); c.arc(-54, hy - 36, 9, 0, TAU); c.fill(); c.beginPath(); c.arc(56, hy - 52, 7, 0, TAU); c.fill(); c.beginPath(); c.arc(30, hy - 82, 8, 0, TAU); c.fill(); c.beginPath(); c.arc(-14, hy - 78, 6, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(-44, hy - 74, 24, 11, -0.7, 0, TAU); c.fill();
    var ey = hy + 6, ei;
    for (ei = -1; ei <= 1; ei += 2) {
      var exx = ei * 36;
      if (sev) { c.lineWidth = 5; c.strokeStyle = KON; c.beginPath(); c.arc(exx, ey + 8, 16, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
      else if (uyku) { c.lineWidth = 5; c.strokeStyle = KON; c.beginPath(); c.arc(exx, ey - 2, 15, Math.PI * 0.12, Math.PI * 0.88); c.stroke(); }
      else if ((t % 4.6) > 4.47) { c.lineWidth = 5; c.strokeStyle = KON; c.beginPath(); c.arc(exx, ey - 6, 17, Math.PI * 0.12, Math.PI * 0.88); c.stroke(); }   // göz kırpma
      else {
        c.fillStyle = '#fff'; c.lineWidth = 4; c.strokeStyle = KON; c.beginPath(); c.arc(exx, ey, 22, 0, TAU); c.fill(); c.stroke();
        var pr = ah ? 6 : 11, px = exx + bak * 6, py = ey + (dus ? -6 : 1);
        c.fillStyle = KON; c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(px + 3.5, py - 4, pr * 0.32, 0, TAU); c.fill();
      }
    }
    c.fillStyle = 'rgba(255,90,140,0.45)'; c.beginPath(); c.ellipse(-62, hy + 40, 14, 9, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(62, hy + 40, 14, 9, 0, 0, TAU); c.fill();
    c.lineWidth = 4; c.strokeStyle = KON;
    if (sev || uyan) { c.fillStyle = '#ff5a7a'; c.beginPath(); c.arc(0, hy + 40, 17, 0.05, Math.PI - 0.05); c.closePath(); c.fill(); c.stroke(); }
    else if (ah) { c.fillStyle = '#ff9bb2'; c.beginPath(); c.ellipse(0, hy + 46, 8 + Math.sin(t * 14) * 1.2, 11, 0, 0, TAU); c.fill(); c.stroke(); }
    else if (uyku) { c.fillStyle = '#ff9bb2'; c.beginPath(); c.ellipse(0, hy + 44, 7 + nefes * 0.5, 6 + nefes * 0.4, 0, 0, TAU); c.fill(); c.stroke(); }
    else { c.beginPath(); c.arc(0, hy + 34, 15, 0.25, Math.PI - 0.25); c.stroke(); }
    if (dus) { var ds = Math.sin(t * 2.4) * 3; kol([40, -28, 150, -8, 150, -118 + ds, 80, -106 + ds]); }
    yildiz(c, -64, hy - 70, 20, '#ffd45c', -0.4);
    c.restore();
  }

  /* ------------------------------------------------------------ istiridye (inci makinesi, bulutta) */
  function bulut(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
    var B = [[-60, 6, 26], [-28, -10, 32], [14, -12, 34], [52, 4, 28], [-6, 8, 30]], i;
    c.strokeStyle = KON; c.lineWidth = 8; for (i = 0; i < B.length; i++) { c.beginPath(); c.arc(B[i][0], B[i][1], B[i][2], 0, TAU); c.stroke(); }
    c.fillStyle = '#fff'; for (i = 0; i < B.length; i++) { c.beginPath(); c.arc(B[i][0], B[i][1], B[i][2], 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(190,225,250,0.5)'; c.beginPath(); c.ellipse(0, 26, 70, 8, 0, 0, TAU); c.fill();
    c.restore();
  }
  function istiridye(c, x, y, s, ac, t, bak) {
    c.save(); c.translate(x, y + Math.sin(t * 1.6) * 3); c.scale(s, s); c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = KON;
    c.beginPath(); c.moveTo(-72, 0); c.bezierCurveTo(-72, 52, 72, 52, 72, 0); c.closePath(); c.fillStyle = '#cdb8ff'; c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 3; var i;
    for (i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 12, 6); c.lineTo(i * 26, 40 - Math.abs(i) * 4); c.stroke(); }
    c.fillStyle = '#ffb3d1'; c.strokeStyle = KON; c.lineWidth = 4; c.beginPath(); c.ellipse(0, 0, 66, 12 + ac * 6, 0, 0, TAU); c.fill(); c.stroke();
    if (ac > 0.4) inci(c, 0, -14 + (1 - ac) * 8, 14, 's', t);
    c.save(); c.translate(-70, 0); c.rotate(-ac * 0.75); c.translate(70, 0);
    c.beginPath(); c.moveTo(-72, 0); c.bezierCurveTo(-72, -62, 72, -62, 72, 0); c.closePath(); c.fillStyle = '#b9a0ff'; c.fill(); c.lineWidth = 4; c.strokeStyle = KON; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 3;
    for (i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 12, -6); c.lineTo(i * 26, -44 + Math.abs(i) * 4); c.stroke(); }
    c.fillStyle = '#fff'; c.lineWidth = 3.5; c.strokeStyle = KON;
    c.beginPath(); c.arc(-22, -26, 11, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.arc(22, -26, 11, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = KON; c.beginPath(); c.arc(-22 + (bak || 0) * 3, -25, 5, 0, TAU); c.fill(); c.beginPath(); c.arc(22 + (bak || 0) * 3, -25, 5, 0, TAU); c.fill();
    c.lineWidth = 3; c.beginPath(); c.arc(0, -16, 9, 0.3, Math.PI - 0.3); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(-44, -42, 14, 6, -0.5, 0, TAU); c.fill();
    c.restore();
    c.restore();
  }

  /* ------------------------------------------------------------ düşünce balonu */
  var BULUT = [[-40, 4, 28], [-16, -14, 34], [18, -16, 34], [42, 2, 28], [-18, 14, 27], [18, 14, 27], [0, 0, 32]];
  function balonCiz(ctx, cx, cy, s, tx, ty, t, alfa, icerik) {
    if (alfa <= 0.01 || s <= 0.02) return;
    var i, c, ux = tx - cx, uy = ty - cy, D = Math.sqrt(ux * ux + uy * uy) || 1;
    ux /= D; uy /= D;
    var rx = 70 * s, ry = 48 * s, edge = 1 / Math.sqrt((ux / rx) * (ux / rx) + (uy / ry) * (uy / ry)), L = Math.max(D - edge, 30);
    ctx.save(); ctx.globalAlpha = alfa; ctx.lineJoin = 'round';
    var tails = [[0.28, 9.5 * s + 1], [0.62, 5.5 * s + 1]];
    for (i = 0; i < 2; i++) {
      var px = cx + ux * (edge + L * tails[i][0]), py = cy + uy * (edge + L * tails[i][0]);
      ctx.fillStyle = '#fff'; ctx.strokeStyle = KON; ctx.lineWidth = 3.2 * Math.max(0.7, s);
      ctx.beginPath(); ctx.arc(px, py, tails[i][1], 0, TAU); ctx.fill(); ctx.stroke();
    }
    ctx.translate(cx, cy + Math.sin(t * 2.5) * 3 * s); ctx.scale(s, s);
    ctx.strokeStyle = KON; ctx.lineWidth = 8;
    for (i = 0; i < BULUT.length; i++) { c = BULUT[i]; ctx.beginPath(); ctx.arc(c[0], c[1], c[2], 0, TAU); ctx.stroke(); }
    ctx.fillStyle = '#fff';
    for (i = 0; i < BULUT.length; i++) { c = BULUT[i]; ctx.beginPath(); ctx.arc(c[0], c[1], c[2], 0, TAU); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.ellipse(-30, -22, 12, 5, -0.6, 0, TAU); ctx.fill();
    try { icerik(ctx, t); } catch (e) { hata('balon', e); }
    ctx.restore();
  }

  /* ------------------------------------------------------------ sahne parçaları */
  var SX = 880, SY = 520;                                   // elek yuvası (61–63)
  var PAIL = { xl: 600, xr: 1160, yt: 760, yb: 890 };       // ahtapotun kovası (61–63)
  var BX = 1000;                                            // şişe ekseni (64)
  var ZILX = 614;                                           // zil (65) kum saatinin solunda: saat çevrilirken çarpmasın
  var SAATX = 880, SAATY = 590, SAS = 1.28;                             // kum saati merkezi (65)
  var KOVA_REN = '#ff8a7a';

  function kalinCizgi(c, x1, y1, x2, y2, th, ren, acik) {
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / L * th / 2, ny = dx / L * th / 2;
    c.save(); c.lineJoin = 'round'; c.beginPath();
    c.moveTo(x1 + nx, y1 + ny); c.lineTo(x2 + nx, y2 + ny); c.lineTo(x2 - nx, y2 - ny); c.lineTo(x1 - nx, y1 - ny); c.closePath();
    c.fillStyle = ren; c.fill(); c.lineWidth = 4; c.strokeStyle = KON; c.stroke();
    if (acik) { c.strokeStyle = acik; c.lineWidth = 4; c.beginPath(); c.moveTo(x1 + nx * 0.2 + dx / L * 8, y1 + ny * 0.2 + dy / L * 8); c.lineTo(x2 + nx * 0.2 - dx / L * 8, y2 + ny * 0.2 - dy / L * 8); c.stroke(); }
    c.restore();
  }
  // huni: iç üst yarıçap 150, boğaz yarıçap 28 (cx ekseninde), üst y=470, boğaz y=624
  var NK = 49, BD = 109;
  var HUNI = { ty: 470, by: 624, tr: 176, br: NK };
  function huniCiz(c, cx, sa) {
    c.save(); if (sa != null) c.globalAlpha = sa; c.lineJoin = 'round';
    var H = HUNI;
    c.beginPath(); c.moveTo(cx - H.tr, H.ty); c.lineTo(cx + H.tr, H.ty); c.lineTo(cx + H.br, H.by); c.lineTo(cx - H.br, H.by); c.closePath();
    c.fillStyle = 'rgba(255,214,150,0.28)'; c.fill();
    kalinCizgi(c, cx - H.tr, H.ty, cx - H.br, H.by, 20, '#ffb02e', 'rgba(255,255,255,0.7)');
    kalinCizgi(c, cx + H.tr, H.ty, cx + H.br, H.by, 20, '#ffb02e', 'rgba(255,255,255,0.5)');
    yuv(c, cx - H.br - 10, H.by - 4, 20, 40, 8); c.fillStyle = '#ffb02e'; c.fill(); c.lineWidth = 4; c.strokeStyle = KON; c.stroke();
    yuv(c, cx + H.br - 10, H.by - 4, 20, 40, 8); c.fill(); c.stroke();
    yuv(c, cx - H.tr - 14, H.ty - 12, 44, 22, 11); c.fillStyle = '#ff8a7a'; c.fill(); c.stroke(); yuv(c, cx + H.tr - 30, H.ty - 12, 44, 22, 11); c.fill(); c.stroke();
    c.restore();
  }
  function kaseCiz(c, cx, sa) {
    c.save(); if (sa != null) c.globalAlpha = sa; c.lineJoin = 'round';
    kalinCizgi(c, cx - 150, 590, cx - 188, 512, 20, '#ff9fb8', 'rgba(255,255,255,0.7)');
    kalinCizgi(c, cx + 150, 590, cx + 188, 512, 20, '#ff9fb8', 'rgba(255,255,255,0.5)');
    yuv(c, cx - 170, 574, 340, 32, 16); c.fillStyle = '#ff9fb8'; c.fill(); c.lineWidth = 4; c.strokeStyle = KON; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.6)'; yuv(c, cx - 150, 580, 160, 8, 4); c.fill();
    c.restore();
  }
  function huniIkon(c, r) {
    c.save(); c.lineJoin = 'round'; c.lineWidth = Math.max(3, r * 0.08); c.strokeStyle = KON;
    c.beginPath(); c.moveTo(-r * 0.85, -r * 0.62); c.lineTo(r * 0.85, -r * 0.62); c.lineTo(r * 0.2, r * 0.2); c.lineTo(r * 0.2, r * 0.82); c.lineTo(-r * 0.2, r * 0.82); c.lineTo(-r * 0.2, r * 0.2); c.closePath();
    c.fillStyle = '#ffb02e'; c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.moveTo(-r * 0.62, -r * 0.5); c.lineTo(-r * 0.3, -r * 0.5); c.lineTo(-r * 0.02, -r * 0.05); c.lineTo(-r * 0.12, -r * 0.05); c.closePath(); c.fill();
    yuv(c, -r * 0.95, -r * 0.78, r * 1.9, r * 0.24, r * 0.12); c.fillStyle = '#ff8a7a'; c.fill(); c.stroke();
    c.restore();
  }
  function kaseIkon(c, r) {
    c.save(); c.lineJoin = 'round'; c.lineWidth = Math.max(3, r * 0.08); c.strokeStyle = KON;
    c.beginPath(); c.moveTo(-r * 0.95, -r * 0.35); c.quadraticCurveTo(-r * 0.85, r * 0.85, 0, r * 0.85); c.quadraticCurveTo(r * 0.85, r * 0.85, r * 0.95, -r * 0.35); c.closePath();
    c.fillStyle = '#ff9fb8'; c.fill(); c.stroke();
    c.fillStyle = '#ffd1de'; c.beginPath(); c.ellipse(0, -r * 0.35, r * 0.95, r * 0.22, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(-r * 0.45, r * 0.25, r * 0.12, r * 0.28, 0.5, 0, TAU); c.fill();
    c.restore();
  }
  // şişe (cam): boyun iç yarıçap 28, gövde iç yarıçap 87
  function sisYol(c, cx) {
    var nk = NK + 9, bd = BD + 9;
    c.beginPath(); c.moveTo(cx - nk, 600); c.lineTo(cx - nk, 726); c.lineTo(cx - bd, 790); c.lineTo(cx - bd, 892); c.quadraticCurveTo(cx - bd, 910, cx - bd + 18, 910);
    c.lineTo(cx + bd - 18, 910); c.quadraticCurveTo(cx + bd, 910, cx + bd, 892); c.lineTo(cx + bd, 790); c.lineTo(cx + nk, 726); c.lineTo(cx + nk, 600); c.closePath();
  }
  function sisArka(c, cx) { c.save(); c.lineJoin = 'round'; sisYol(c, cx); c.fillStyle = 'rgba(255,255,255,0.3)'; c.fill(); c.restore(); }
  function sisOn(c, cx, parla, kapak, t) {
    c.save(); c.lineJoin = 'round';
    sisYol(c, cx); c.fillStyle = 'rgba(190,232,255,0.2)'; c.fill(); c.lineWidth = 6; c.strokeStyle = KON; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 7; c.beginPath(); c.moveTo(cx - BD + 16, 815); c.lineTo(cx - BD + 16, 880); c.stroke(); c.beginPath(); c.moveTo(cx - NK + 14, 625); c.lineTo(cx - NK + 14, 700); c.stroke();
    yuv(c, cx - NK - 16, 592, 2 * NK + 32, 18, 9); c.fillStyle = '#cfe8ff'; c.fill(); c.lineWidth = 4; c.strokeStyle = KON; c.stroke();
    c.restore();
  }
  function sisParla(c, cx, parla) {   // kazanınca şişenin arkasında yumuşak ışık (incilerin ÜSTÜNE değil arkasına)
    if (!(parla > 0)) return;
    c.save(); c.globalAlpha = parla * 0.6; var g = c.createRadialGradient(cx, 820, 20, cx, 820, 210); g.addColorStop(0, 'rgba(255,236,130,0.9)'); g.addColorStop(1, 'rgba(255,236,130,0)');
    c.fillStyle = g; c.beginPath(); c.arc(cx, 820, 210, 0, TAU); c.fill(); c.restore();
  }
  function korkCiz(c, cx, kapak) {   // mantar tıpa: yukarıdan boyuna iner, yaylanarak oturur
    if (!(kapak > 0)) return;
    var u = Math.min(1, kapak), oy = (1 - kolayGeri(u)) * -240;
    c.save(); c.translate(cx, 598 + oy); c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = KON;
    yuv(c, -40, -6, 80, 36, 9); c.fillStyle = '#e0a860'; c.fill(); c.stroke();
    c.fillStyle = 'rgba(160,100,40,0.35)'; c.beginPath(); c.arc(-16, 12, 4, 0, TAU); c.fill(); c.beginPath(); c.arc(14, 20, 3.5, 0, TAU); c.fill(); c.beginPath(); c.arc(8, 6, 3, 0, TAU); c.fill();
    yuv(c, -58, -28, 116, 24, 12); c.fillStyle = '#f0c47e'; c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.6)'; yuv(c, -44, -23, 52, 7, 3.5); c.fill();
    c.restore();
  }
  // kum torbası değil: kum kovası + kol (63)
  var KOVAKUM = { px: 810, py: 250 };
  function kumKovasi(c, a, dolu) {
    c.save(); c.lineJoin = 'round';
    ayak(c, 560, 236, GY - 8, 36);
    yuv(c, 548, 222, KOVAKUM.px - 548 + 18, 34, 17); c.fillStyle = '#cfe8ff'; c.fill(); c.lineWidth = 4; c.strokeStyle = KON; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.7)'; yuv(c, 562, 228, 160, 7, 3); c.fill();
    c.translate(KOVAKUM.px, KOVAKUM.py); c.rotate(a);
    c.beginPath(); c.moveTo(-66, -56); c.lineTo(-52, 58); c.quadraticCurveTo(0, 72, 52, 58); c.lineTo(66, -56); c.closePath();
    c.fillStyle = '#ffb02e'; c.fill(); c.lineWidth = 5; c.strokeStyle = KON; c.stroke();
    c.save(); c.clip();
    if (dolu > 0) { c.rotate(-a); c.fillStyle = '#f7d070'; c.fillRect(-140, 70 - dolu * 118, 280, 260); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(-140, 70 - dolu * 118, 280, 6); c.rotate(a); }
    c.fillStyle = 'rgba(255,255,255,0.45)'; yuv(c, -46, -40, 12, 70, 6); c.fill();
    c.restore();
    yuv(c, -74, -66, 148, 20, 10); c.fillStyle = '#ff8a7a'; c.fill(); c.lineWidth = 5; c.strokeStyle = KON; c.stroke();
    c.fillStyle = '#b9a6ff'; c.beginPath(); c.arc(0, 0, 13, 0, TAU); c.fill(); c.lineWidth = 4; c.stroke();
    c.restore();
  }
  function kumKovaAgzi(a) {   // sağ üst dudak (dünya koordinatı)
    return { x: KOVAKUM.px + 66 * Math.cos(a) + 56 * Math.sin(a), y: KOVAKUM.py + 66 * Math.sin(a) - 56 * Math.cos(a) };
  }
  function kaleCiz(c, x, y, s, k1, k2) {
    k1 = k1 || '#f9dc8a'; k2 = k2 || '#e8bd62';
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = KON;
    function kule(kx, w, h, bay) {
      c.fillStyle = k1; yuv(c, kx - w / 2, -h, w, h, 8); c.fill(); c.stroke();
      c.fillStyle = k1; var i, n = 3, bw = w / (n * 2 - 1);
      for (i = 0; i < n; i++) { yuv(c, kx - w / 2 + i * bw * 2, -h - 18, bw, 20, 4); c.fill(); c.stroke(); }
      if (bay) { c.fillStyle = '#ff8a7a'; c.beginPath(); c.moveTo(kx, -h - 62); c.lineTo(kx + 34, -h - 40); c.lineTo(kx, -h - 22); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(kx, -h - 22); c.lineTo(kx, -h - 66); c.stroke(); }
      c.fillStyle = k2; yuv(c, kx - 12, -34, 24, 34, 12); c.fill(); c.stroke();
    }
    c.fillStyle = k1; yuv(c, -92, -78, 184, 78, 10); c.fill(); c.stroke();
    var i; for (i = 0; i < 4; i++) { yuv(c, -92 + i * 52, -96, 30, 22, 5); c.fill(); c.stroke(); }
    kule(-92, 52, 140, true); kule(92, 52, 140, false);
    c.fillStyle = k2; yuv(c, -20, -56, 40, 56, 20); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.5)'; yuv(c, -84, -66, 8, 50, 4); c.fill();
    c.restore();
  }
  function kumSaati(c, x, y, s, rot, top, bot, akis, t, tikali, sa, ikonTas) {
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate(rot); c.lineJoin = 'round'; c.lineCap = 'round';
    if (sa != null) c.globalAlpha = sa;
    var cam = function () {
      c.beginPath(); c.moveTo(-60, -122); c.bezierCurveTo(-60, -60, -10, -40, -10, 0); c.bezierCurveTo(-10, 40, -60, 60, -60, 122); c.lineTo(60, 122);
      c.bezierCurveTo(60, 60, 10, 40, 10, 0); c.bezierCurveTo(10, -40, 60, -60, 60, -122); c.closePath();
    };
    cam(); c.fillStyle = 'rgba(205,238,255,0.55)'; c.fill();
    c.save(); cam(); c.clip();
    var ys = -122 + (1 - top) * 120;
    if (top > 0.002) { c.fillStyle = '#f2c14e'; c.beginPath(); c.moveTo(-70, ys + (tikali ? 0 : 6)); c.quadraticCurveTo(0, ys - (tikali ? 0 : 10) + (akis ? 14 : 0), 70, ys + (tikali ? 0 : 6)); c.lineTo(70, 4); c.lineTo(-70, 4); c.closePath(); c.fill(); }
    var yb = 122 - bot * 112;
    if (bot > 0.002) { c.fillStyle = '#f2c14e'; c.beginPath(); c.moveTo(-70, yb + 14); c.quadraticCurveTo(0, yb - 12, 70, yb + 14); c.lineTo(70, 130); c.lineTo(-70, 130); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.ellipse(-10, yb + 4, 26, 4, 0, 0, TAU); c.fill(); }
    if (akis) {
      c.strokeStyle = '#f2c14e'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -6); c.lineTo(0, yb + 4); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 2.5; c.setLineDash([5, 9]); c.lineDashOffset = -t * 80; c.beginPath(); c.moveTo(0, -6); c.lineTo(0, yb + 4); c.stroke(); c.setLineDash([]);
    }
    c.restore();
    cam(); c.lineWidth = 5; c.strokeStyle = KON; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 6; c.beginPath(); c.moveTo(-46, -108); c.quadraticCurveTo(-48, -64, -22, -40); c.stroke();
    c.beginPath(); c.moveTo(-46, 112); c.quadraticCurveTo(-44, 80, -28, 62); c.stroke();
    if (tikali && ikonTas) tas(c, 0, -22, 36, 0.3, '#8f78e8'); else if (tikali) tas(c, 0, -27 + Math.sin(t * 2) * 0.6, 21, 0.3, '#a99be0');   // tepsi simgesinde taş büyük ve koyu: iki saat bir bakışta ayrılsın
    c.fillStyle = '#ff8a7a'; yuv(c, -80, -146, 160, 26, 13); c.fill(); c.lineWidth = 4.5; c.strokeStyle = KON; c.stroke();
    yuv(c, -80, 120, 160, 26, 13); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.6)'; yuv(c, -66, -141, 70, 6, 3); c.fill();
    yuv(c, -80 - 2, -126, 14, 250, 7); c.fillStyle = '#b9a6ff'; c.fill(); c.stroke(); yuv(c, 68, -126, 14, 250, 7); c.fill(); c.stroke();
    c.restore();
  }
  function saatIkon(tikali) {
    return function (c, r) { var k = r / 175; c.save(); c.scale(k, k); c.rotate(-0.12); kumSaati(c, 0, 0, 1, 0, 0.7, 0.3, false, 0, tikali, null, true); c.restore(); };
  }
  function tabure(c, x, y) {
    c.save(); c.lineJoin = 'round';
    ayak(c, x - 100, y + 10, GY - 6, 28); ayak(c, x + 100, y + 10, GY - 6, 28);
    yuv(c, x - 140, y - 6, 280, 34, 17); c.fillStyle = '#b9a6ff'; c.fill(); c.lineWidth = 4.5; c.strokeStyle = KON; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.55)'; yuv(c, x - 118, y + 1, 120, 8, 4); c.fill();
    c.restore();
  }
  function zilCiz(c, x, y, s, sal) {   // asılı küçük zil (x,y = asılı olduğu nokta)
    c.save(); c.translate(x, y); c.rotate(sal); c.scale(s, s); c.lineJoin = 'round';
    c.strokeStyle = KON; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 22); c.stroke();
    c.beginPath(); c.moveTo(-34, 74); c.bezierCurveTo(-34, 38, -22, 22, 0, 22); c.bezierCurveTo(22, 22, 34, 38, 34, 74); c.closePath();
    c.fillStyle = '#ffd45c'; c.fill(); c.lineWidth = 4.5; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.65)'; c.beginPath(); c.ellipse(-14, 46, 5, 14, 0.2, 0, TAU); c.fill();
    c.fillStyle = '#ffd45c'; yuv(c, -42, 68, 84, 14, 7); c.fill(); c.lineWidth = 4; c.stroke();
    c.fillStyle = '#ff8a7a'; c.beginPath(); c.arc(0, 90, 9, 0, TAU); c.fill(); c.stroke();
    c.restore();
  }
  function minderCiz(c, x, y, w, h) {   // havlu + yastık (65: ahtapotun yatağı)
    c.save(); c.lineJoin = 'round'; c.lineWidth = 4.5; c.strokeStyle = KON;
    yuv(c, x - w / 2, y - h, w, h, 18); c.fillStyle = '#8fd3f4'; c.fill(); c.stroke();
    c.save(); c.clip(); c.fillStyle = '#fff'; var i; for (i = 0; i < 6; i++) c.fillRect(x - w / 2 + 20 + i * 54, y - h - 4, 24, h + 8); c.restore();
    yuv(c, x - w / 2, y - h, w, h, 18); c.stroke();
    c.restore();
  }
  function ucanMartiCiz(c, x, y, s, t) {
    c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 5; c.strokeStyle = KON; c.lineCap = 'round'; c.lineJoin = 'round';
    var k = Math.sin(t * 5) * 14;
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, 0, 18, 10, 0, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-10, -2); c.quadraticCurveTo(-32, -22 + k, -56, -6 + k * 0.5); c.moveTo(10, -2); c.quadraticCurveTo(32, -22 + k, 56, -6 + k * 0.5); c.stroke();
    c.fillStyle = '#ffb02e'; c.beginPath(); c.moveTo(16, -2); c.lineTo(28, 2); c.lineTo(16, 5); c.closePath(); c.fill();
    c.restore();
  }

  /* ------------------------------------------------------------ arka plan (tüm ekran; önbellek) */
  var arkaOnb = { c: null, k: '' };
  function palmiye(g, x, y, s, yon) {
    g.save(); g.translate(x, y); g.scale(s * yon, s); g.lineJoin = 'round'; g.lineCap = 'round';
    g.strokeStyle = KON; g.lineWidth = 46; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(30, -150, 12, -300); g.stroke();
    g.strokeStyle = '#f7c98a'; g.lineWidth = 36; g.stroke();
    g.strokeStyle = '#e6a96a'; g.lineWidth = 6; var i; for (i = 0; i < 6; i++) { var u = 0.12 + i * 0.15, px = bez(0, 30, 30, 12, u) * 0 + (2 * (1 - u) * u * 30 + u * u * 12), py = 2 * (1 - u) * u * -150 + u * u * -300; g.beginPath(); g.moveTo(px - 16, py); g.lineTo(px + 14, py - 8); g.stroke(); }
    var A = [-2.7, -2.15, -1.6, -1.05, -0.5, 0.05, -3.2];
    for (i = 0; i < A.length; i++) {
      g.save(); g.translate(12, -300); g.rotate(A[i]);
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(70, -52, 150, 18); g.quadraticCurveTo(70, -8, 0, 0); g.closePath();
      g.fillStyle = i % 2 ? '#7fd8b4' : '#6fcf9d'; g.fill(); g.lineWidth = 5; g.strokeStyle = KON; g.stroke(); g.restore();
    }
    g.fillStyle = '#b07a4a'; g.lineWidth = 4; g.beginPath(); g.arc(-8, -292, 17, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.arc(28, -288, 17, 0, TAU); g.fill(); g.stroke();
    g.restore();
  }
  function semsiye(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round';
    g.strokeStyle = KON; g.lineWidth = 14; g.beginPath(); g.moveTo(0, 0); g.lineTo(6, -210); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 6; g.stroke();
    g.beginPath(); g.moveTo(-130, -190); g.quadraticCurveTo(6, -330, 142, -190); g.closePath(); g.fillStyle = '#fff'; g.fill();
    g.save(); g.clip(); g.fillStyle = '#ff8a7a'; var i; for (i = -3; i < 4; i += 2) { g.beginPath(); g.moveTo(6, -300); g.lineTo(i * 40 - 16, -170); g.lineTo(i * 40 + 40, -170); g.closePath(); g.fill(); } g.restore();
    g.beginPath(); g.moveTo(-130, -190); g.quadraticCurveTo(6, -330, 142, -190); g.quadraticCurveTo(100, -208, 74, -190); g.quadraticCurveTo(40, -208, 6, -190); g.quadraticCurveTo(-30, -208, -62, -190); g.quadraticCurveTo(-96, -208, -130, -190);
    g.lineWidth = 5; g.stroke();
    g.restore();
  }
  function deniz(g, x, y, s, rnk) {   // deniz kabuğu (yelpaze)
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = KON;
    g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-40, -10, -36, -56, 0, -62); g.bezierCurveTo(36, -56, 40, -10, 0, 0); g.closePath(); g.fillStyle = rnk; g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 3; var i; for (i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(0, -4); g.lineTo(i * 12, -52 + Math.abs(i) * 4); g.stroke(); }
    g.restore();
  }
  function arkaBoya(g, W, H, K) {
    var ks = K.s, yH = K.oy + 430 * ks, ySa = K.oy + 872 * ks, yG = K.oy + GY * ks, i;
    function px(x) { return K.ox + x * ks; }
    var gk = g.createLinearGradient(0, 0, 0, Math.max(yH, 40)); gk.addColorStop(0, '#8fd3f4'); gk.addColorStop(1, '#e8f7ff');
    g.fillStyle = gk; g.fillRect(0, 0, W, H);
    var sr = Math.min(W, H) * 0.055;
    var sg = g.createRadialGradient(W * 0.14, H * 0.12, sr * 0.5, W * 0.14, H * 0.12, sr * 3); sg.addColorStop(0, 'rgba(255,240,170,0.7)'); sg.addColorStop(1, 'rgba(255,240,170,0)');
    g.fillStyle = sg; g.beginPath(); g.arc(W * 0.14, H * 0.12, sr * 3, 0, TAU); g.fill();
    g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(W * 0.14, H * 0.12, sr, 0, TAU); g.fill();
    // uzak ada
    g.fillStyle = '#c5ead6'; g.beginPath(); g.ellipse(W * 0.78, yH + 2, 200 * ks + W * 0.03, 40 * ks + 6, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#a9dcc0'; g.beginPath(); g.ellipse(W * 0.84, yH + 2, 120 * ks + W * 0.02, 30 * ks + 5, 0, Math.PI, 0); g.fill();
    // deniz
    var gd = g.createLinearGradient(0, yH, 0, ySa); gd.addColorStop(0, '#a6ecf0'); gd.addColorStop(1, '#4fc6d6');
    g.fillStyle = gd; g.fillRect(0, yH, W, ySa - yH);
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(0, yH, W, 3);
    var r1 = MF.rnd(61);
    g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,0.45)';
    for (i = 0; i < 34; i++) { var wx = r1() * W, wy = yH + 14 * ks + r1() * (ySa - yH - 40 * ks), wl = (30 + r1() * 60) * ks + 14; g.lineWidth = 4 * Math.max(0.6, ks); g.beginPath(); g.moveTo(wx, wy); g.quadraticCurveTo(wx + wl / 2, wy - 6 * ks - 2, wx + wl, wy); g.stroke(); }
    // köpük kenarı
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, ySa);
    for (var x = 0; x <= W + 40; x += 40) g.quadraticCurveTo(x + 20, ySa - 16 * ks - 6, x + 40, ySa);
    g.lineTo(W, ySa + 12 * ks + 6); g.lineTo(0, ySa + 12 * ks + 6); g.closePath(); g.fill();
    // kum
    var ga = g.createLinearGradient(0, ySa, 0, H); ga.addColorStop(0, '#efd58c'); ga.addColorStop(0.12, '#f8e4a8'); ga.addColorStop(1, '#f4d98f');
    g.fillStyle = ga; g.fillRect(0, ySa + 8 * ks, W, H - ySa);
    g.strokeStyle = 'rgba(255,255,255,0.4)'; g.lineWidth = 4;
    var r2 = MF.rnd(62);
    for (i = 0; i < 18; i++) { var sx = r2() * W, sy = yG + r2() * (H - yG), sl = 60 + r2() * 120; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(sx + sl / 2, sy - 8, sx + sl, sy); g.stroke(); }
    g.fillStyle = 'rgba(201,160,70,0.35)'; for (i = 0; i < 70; i++) { g.beginPath(); g.arc(r2() * W, yG - 20 * ks + r2() * (H - yG + 20 * ks), 2 + r2() * 2, 0, TAU); g.fill(); }
    // süsler
    deniz(g, px(380), yG + 56 * ks, 0.9 * ks + 0.2, '#ffb3d1'); deniz(g, px(560), yG + 70 * ks, 0.8 * ks + 0.2, '#fff'); deniz(g, px(1260), yG + 64 * ks, 0.85 * ks + 0.2, '#ddd2ff');
    yildiz(g, px(470), yG + 76 * ks, 26 * ks + 6, '#ff9a7a', 0.3); yildiz(g, px(1180), yG + 82 * ks, 22 * ks + 6, '#ffd45c', -0.2); yildiz(g, px(1530), yG + 70 * ks, 24 * ks + 6, '#ff8fb8', 0.5);
    if (K.ox > 90) {
      palmiye(g, K.ox * 0.5, yG - 4 * ks, 0.45 + ks * 0.5, 1); palmiye(g, W - K.ox * 0.5, yG - 4 * ks, 0.4 + ks * 0.5, -1);
      semsiye(g, W - K.ox * 0.5 - 90, yG + 60 * ks, 0.35 + ks * 0.4);
    }
    // alt kumsal süsleri: tepsinin İÇİNE sığar (oyun sırasında tepsinin arkasında gizli, kazanınca tepsi kalkınca görünür → alt yarı boş kalmaz)
    var band = 0, th0 = H > W * 1.1 ? Math.min(180, Math.max(112, H * 0.13)) : Math.min(144, Math.max(120, H * 0.165));
    try { band = global.ARAYUZ && ARAYUZ.tepsiYuksekligi ? +ARAYUZ.tepsiYuksekligi(W, H) || 0 : 0; } catch (e) { band = 0; }
    if (!(band > th0)) band = th0 + 64;
    var zt = H - band + 18, zh = Math.max(60, th0 - 34), zc = zt + zh / 2, sb = Math.min(0.68, zh / 126);
    g.save(); g.translate(W * 0.2, zc + 27 * sb); g.scale(sb, sb); g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = 4; g.strokeStyle = KON;
    g.fillStyle = 'rgba(160,120,40,0.18)'; g.beginPath(); g.ellipse(6, 30, 70, 9, 0, 0, TAU); g.fill();
    g.save(); g.translate(58, 6); g.rotate(0.55); yuv(g, -6, -52, 12, 70, 6); g.fillStyle = '#ff8a7a'; g.fill(); g.stroke(); g.beginPath(); g.ellipse(0, 30, 21, 24, 0, 0, TAU); g.fillStyle = '#ffd45c'; g.fill(); g.stroke(); g.restore();
    g.beginPath(); g.arc(-4, -48, 38, Math.PI * 1.06, Math.PI * 1.94); g.stroke();
    g.beginPath(); g.moveTo(-44, -44); g.lineTo(-33, 20); g.quadraticCurveTo(-4, 32, 25, 20); g.lineTo(36, -44); g.closePath(); g.fillStyle = '#6fc3ff'; g.fill(); g.stroke();
    yuv(g, -50, -54, 92, 16, 8); g.fillStyle = '#ff8a7a'; g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.6)'; yuv(g, -32, -30, 8, 40, 4); g.fill();
    g.restore();
    kaleCiz(g, W * 0.7, zc + zh * 0.5 - 4, Math.min(0.4, zh / 215), '#ffb98a', '#f08f66');
    yildiz(g, W * 0.45, zc + 4, Math.min(26, zh * 0.26), '#ff9a7a', 0.3); yildiz(g, W * 0.9, zc - 6, Math.min(22, zh * 0.22), '#ffd45c', -0.4);
    deniz(g, W * 0.33, zc + zh * 0.36, Math.min(0.9, zh / 120), '#ffd1de'); deniz(g, W * 0.58, zc + zh * 0.36, Math.min(0.8, zh / 130), '#fff'); deniz(g, W * 0.09, zc + zh * 0.36, Math.min(0.8, zh / 130), '#ddd2ff');
    // top
    g.save(); g.translate(px(1500), yG + 90 * ks); g.lineWidth = 4; g.strokeStyle = KON; g.beginPath(); g.arc(0, 0, 26 * ks + 8, 0, TAU); g.fillStyle = '#fff'; g.fill(); g.save(); g.clip();
    g.fillStyle = '#ff8a7a'; g.fillRect(-60, -60, 40, 120); g.fillStyle = '#ffd45c'; g.fillRect(-20, -60, 40, 120); g.fillStyle = '#6fc3ff'; g.fillRect(20, -60, 40, 120); g.restore(); g.beginPath(); g.arc(0, 0, 26 * ks + 8, 0, TAU); g.stroke(); g.restore();
  }
  function yengec(c, x, y, s, t, yon, yuru) {
    var sal = yuru ? Math.sin(t * 9) : 0, k, sd;
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = KON;
    c.fillStyle = 'rgba(160,120,40,0.2)'; c.beginPath(); c.ellipse(0, 4, 46, 8, 0, 0, TAU); c.fill();
    for (sd = -1; sd <= 1; sd += 2) for (k = 0; k < 3; k++) {
      var ph = (k % 2 ? sal : -sal) * 4;
      c.beginPath(); c.moveTo(sd * 18, -12 + k * 4); c.lineTo(sd * (34 + k * 3), -14 + k * 5 + ph); c.lineTo(sd * (42 + k * 3), -2 + ph * 0.3);
      c.lineWidth = 11; c.stroke(); c.lineWidth = 6; c.strokeStyle = '#ff8a7a'; c.stroke(); c.strokeStyle = KON;
    }
    for (sd = -1; sd <= 1; sd += 2) {   // kollar + kıskaçlar
      var up = Math.sin(t * 2.1 + sd) * 4;
      c.beginPath(); c.moveTo(sd * 22, -26); c.quadraticCurveTo(sd * 44, -34, sd * 46, -52 + up); c.lineWidth = 11; c.stroke(); c.lineWidth = 6; c.strokeStyle = '#ff8a7a'; c.stroke(); c.strokeStyle = KON;
      c.beginPath(); c.arc(sd * 46, -58 + up, 13, 0, TAU); c.fillStyle = '#ff8a7a'; c.fill(); c.lineWidth = 4; c.stroke();
      c.fillStyle = '#fff4ea'; c.beginPath(); c.moveTo(sd * 46, -58 + up); c.lineTo(sd * 40, -73 + up); c.lineTo(sd * 52, -70 + up); c.closePath(); c.fill(); c.stroke();
    }
    c.beginPath(); c.ellipse(0, -18, 34, 22, 0, 0, TAU); c.fillStyle = '#ff7a6a'; c.fill(); c.lineWidth = 4.5; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.ellipse(-12, -28, 11, 5, -0.5, 0, TAU); c.fill();
    for (sd = -1; sd <= 1; sd += 2) {
      c.beginPath(); c.moveTo(sd * 12, -34); c.lineTo(sd * 12, -42); c.lineWidth = 5; c.stroke();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(sd * 12, -46, 8, 0, TAU); c.fill(); c.lineWidth = 3.5; c.stroke();
      c.fillStyle = KON; c.beginPath(); c.arc(sd * 12 + yon * 2, -46, 3.4, 0, TAU); c.fill();
    }
    c.lineWidth = 3.5; c.beginPath(); c.arc(0, -22, 8, 0.3, Math.PI - 0.3); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.ellipse(-22, -16, 5, 3, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(22, -16, 5, 3, 0, 0, TAU); c.fill();
    c.restore();
  }
  function arkaCiz(ctx, W, H, K, t) {
    var key = W + 'x' + H + ':' + Math.round(K.ox) + ':' + Math.round(K.oy) + ':' + K.s.toFixed(3);
    if (arkaOnb.k !== key) { var c = document.createElement('canvas'); c.width = W; c.height = H; arkaBoya(c.getContext('2d'), W, H, K); arkaOnb.c = c; arkaOnb.k = key; }
    ctx.drawImage(arkaOnb.c, 0, 0);
    var ks = K.s, yH = K.oy + 430 * ks, ySa = K.oy + 872 * ks, i;
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (i = 0; i < 4; i++) {
      var cx = ((i * 0.31 + t * 0.005) % 1.3 - 0.15) * W, cy = Math.max(30, yH * (0.14 + i * 0.17)), s = Math.max(14, H * 0.03) * (1 + (i % 2) * 0.4);
      ctx.beginPath(); ctx.arc(cx, cy, s, 0, TAU); ctx.arc(cx + s * 1.1, cy + s * 0.2, s * 0.8, 0, TAU); ctx.arc(cx - s * 1.1, cy + s * 0.25, s * 0.7, 0, TAU); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = Math.max(2, 4 * ks); ctx.lineCap = 'round';
    for (i = 0; i < 12; i++) { var wx = ((i * 0.083 + t * 0.008 * (1 + i % 3)) % 1.1 - 0.05) * W, wy = yH + (ySa - yH) * (0.12 + (i * 0.37 % 0.8)), wl = 40 * ks + 14; ctx.beginPath(); ctx.moveTo(wx, wy); ctx.quadraticCurveTo(wx + wl / 2, wy - 6, wx + wl, wy); ctx.stroke(); }
    // yelkenli oyuncak tekne
    var dik = H > W, bx = dik ? 50 + Math.sin(t * 0.35) * 6 : ((t * 0.006 + 0.3) % 1.2 - 0.1) * W, by = yH + (dik ? 52 : 22) * ks + Math.sin(t * 1.3) * 3, bs = dik ? 0.56 : 0.5 + ks * 0.6;   // dikeyde elek/direğin arkasına girmesin: sol kenar boşluğunda sallanır
    ctx.save(); ctx.translate(bx, by); ctx.scale(bs, bs); ctx.rotate(Math.sin(t * 1.3) * 0.04); ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = KON;
    ctx.fillStyle = '#ff8a7a'; ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(50, 0); ctx.lineTo(34, 24); ctx.lineTo(-34, 24); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-4, -6); ctx.lineTo(-4, -86); ctx.lineTo(-44, -10); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffd45c'; ctx.beginPath(); ctx.moveTo(6, -6); ctx.lineTo(6, -64); ctx.lineTo(40, -10); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    // yüzen can simidi (sol denizde hafifçe sallanır)
    var sc = 0.55 + ks * 0.6, sx = K.ox + 492 * ks, sy = K.oy + 690 * ks + Math.sin(t * 1.1) * 3.5;
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(Math.sin(t * 0.9) * 0.05); ctx.scale(sc, sc * 0.62); ctx.lineWidth = 30; ctx.strokeStyle = KON; ctx.beginPath(); ctx.arc(0, 0, 26, 0, TAU); ctx.stroke();
    ctx.lineWidth = 21; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.strokeStyle = '#ff8a7a'; ctx.lineCap = 'butt';
    for (i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(0, 0, 26, i * Math.PI / 2 + 0.2, i * Math.PI / 2 + 0.2 + Math.PI / 4); ctx.stroke(); }
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.ellipse(sx, sy + 14 * sc, 40 * sc, 5 * sc, 0, 0, TAU); ctx.fill();
    // yengeç: alt kumsalda yan yan yürür
    var cxp = W * (0.5 + 0.3 * Math.sin(t * 0.13)), cdx = Math.cos(t * 0.13);
    yengec(ctx, cxp, H - 12, 0.58, t, cdx > 0 ? 1 : -1, Math.abs(cdx) > 0.12);   // tepsinin altındaki boş kumsal şeridinde (≥64 px) tamamen görünür
    // martılar
    for (i = 0; i < 3; i++) { var gx = ((t * (0.012 + i * 0.003) + i * 0.37) % 1.25 - 0.12) * W, gy = Math.max(40, yH * (0.3 + i * 0.16)) + Math.sin(t * 0.8 + i) * 10; ucanMartiCiz(ctx, gx, gy, 0.35 + ks * 0.5, t + i * 1.7); }
  }

  /* ------------------------------------------------------------ bölüm ayarları */
  var SEV = {
    1: { tepsi: [['ek_s', 2]] },
    2: { tepsi: [['ek_ince', 1], ['ek_orta', 1]], dogru: 'ek_orta', cx: SX, cy: SY },
    3: { tepsi: [['ek_elek', 1]], dogru: 'ek_elek', cx: SX, cy: SY },
    4: { tepsi: [['ek_huni', 1], ['ek_kase', 1]], dogru: 'ek_huni', cx: BX, cy: 560 },
    5: { tepsi: [['ek_saat', 1], ['ek_saatt', 1]], dogru: 'ek_saat', cx: SAATX, cy: SAATY }
  };
  var TIKON = {
    ek_s: function (c, r) { inci(c, 0, 0, r * 0.72, 's', 0.6); },
    ek_ince: elekIkon('ince', 'ince'), ek_orta: elekIkon('orta', 'orta'), ek_elek: elekIkon('orta', 'mavi'),
    ek_huni: huniIkon, ek_kase: kaseIkon, ek_saat: saatIkon(false), ek_saatt: saatIkon(true)
  };
  var OCT = { 1: [1378, GY - 6, 1.14], 2: [1378, GY - 6, 1.14], 3: [1378, GY - 6, 1.14], 4: [1378, GY - 6, 1.14], 5: [1332, GY - 8, 1.3] };   // dikeyde sağ kenarda kesilmesin: kol uçları ≤ ~1590
  var SAAT_T = 6.0;          // kum saati süresi (sn)
  var KUM_N = 170;           // 63: kum tanesi sayısı

  /* ------------------------------------------------------------ fizik gövdeleri */
  function stRect(O, x, y, w, h, ch, ang) {
    return O.M.Bodies.rectangle(x, y, w, h, { isStatic: true, friction: 0.12, restitution: 0.1, chamfer: ch ? { radius: ch } : undefined, angle: ang || 0 });
  }
  function stSeg(O, x1, y1, x2, y2, th) {
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy);
    return stRect(O, (x1 + x2) / 2, (y1 + y2) / 2, L + th * 0.6, th, th * 0.4, Math.atan2(dy, dx));
  }
  function sB(O, d, b) { O.ekle(b); d.st.push(b); return b; }
  function elekGovde(O, cx, cy, tip) {
    var G = elekGeo(cx, cy, tip), L = [], i;
    for (i = 0; i < G.rods.length; i++) L.push(stRect(O, G.rods[i], cy, G.b, 60, Math.max(2, G.b / 2 - 0.6)));
    L.push(stRect(O, G.xL - 24, cy - 10, 48, 120, 22)); L.push(stRect(O, G.xR + 24, cy - 10, 48, 120, 22));
    return L;
  }
  function kapakGovde(O, cx, cy) { return [stRect(O, cx, cy, SW + 96, 36, 16)]; }
  function huniGovde(O, cx) {
    var H = HUNI;
    return [stSeg(O, cx - H.tr, H.ty, cx - H.br, H.by, 18), stSeg(O, cx + H.tr, H.ty, cx + H.br, H.by, 18),
      stRect(O, cx - H.br, H.by + 18, 18, 40, 6), stRect(O, cx + H.br, H.by + 18, 18, 40, 6)];
  }
  function kaseGovde(O, cx) {
    return [stRect(O, cx, 590, 340, 30, 14), stSeg(O, cx - 150, 590, cx - 188, 512, 18), stSeg(O, cx + 150, 590, cx + 188, 512, 18)];
  }
  function kovaGovde(O, d, P) {
    sB(O, d, stRect(O, (P.xl + P.xr) / 2, P.yb + 10, P.xr - P.xl + 40, 20, 8));
    sB(O, d, stRect(O, P.xl, (P.yt + P.yb) / 2, 14, P.yb - P.yt, 6)); sB(O, d, stRect(O, P.xr, (P.yt + P.yb) / 2, 14, P.yb - P.yt, 6));
  }
  function sisGovde(O, d, cx) {
    sB(O, d, stRect(O, cx - NK, 675, 18, 112, 6)); sB(O, d, stRect(O, cx + NK, 675, 18, 112, 6));
    sB(O, d, stSeg(O, cx - NK, 728, cx - BD, 792, 18)); sB(O, d, stSeg(O, cx + NK, 728, cx + BD, 792, 18));
    sB(O, d, stRect(O, cx - BD, 845, 18, 112, 6)); sB(O, d, stRect(O, cx + BD, 845, 18, 112, 6));
    sB(O, d, stRect(O, cx, 910, 270, 20, 8));
  }
  function inciYap(O, d, tip, x, y, vx, vy) {
    var r = IR[tip], b = O.M.Bodies.circle(x, y, r, { restitution: 0.2, friction: 0.05, frictionStatic: 0.2, frictionAir: 0.012, density: 0.002 });
    O.M.Body.setVelocity(b, { x: (vx || 0) / 120, y: (vy || 0) / 120 }); O.ekle(b);
    var p = { b: b, tip: tip, r: r, in: false, pas: false, gz: 0, sk: 0, t0: d.t }; d.pl.push(p); return p;
  }
  function tasYap(O, d, x, y) {
    var r = 60, b = O.M.Bodies.circle(x, y, r, { restitution: 0.08, friction: 0.15, frictionStatic: 0.3, frictionAir: 0.012, density: 0.003 });
    O.ekle(b); var p = { b: b, tip: 'tas', r: r, in: false, pas: false, gz: 0, sk: 0, t0: d.t, rot: 0 }; d.pl.push(p); return p;
  }
  function govdeleriKaldir(O, d) { d.pl.forEach(function (p) { try { O.cikar(p.b); } catch (e) {} }); d.pl = []; }

  /* ------------------------------------------------------------ ahtapot tepkileri */
  function oTepki(d, poz, sure) { d.ot = { poz: poz, bit: d.t + sure }; }
  function oPoz(d) {
    if (d.faz === 'kazandi') return (d.n === 5 && d.kazT < 0.9) ? 'uyan' : 'sevin';
    if (d.ot && d.t < d.ot.bit) return d.ot.poz;
    if (d.n === 5) return 'uyku';
    if (d.faz === 'hoppala') return 'ah';
    if (d.el && d.faz === 'kur') return 'dusun';   // eşya sürüklenirken ahtapot merakla düşünür
    return 'bekle';
  }
  function ahtapotCiz(d, c, O) {
    var o = OCT[d.n], poz = oPoz(d), hop = 0, t = d.t;
    if (poz === 'sevin') hop = Math.abs(Math.sin(t * 6)) * 30;
    var bak = 0, son = d.pl.length ? d.pl[d.pl.length - 1].b.position.x : (d.el ? d.el.x : o[0] - 300);
    bak = cl((son - o[0]) / 500, -1, 0.3);
    ahtapot(c, o[0], o[1], o[2], poz, t, hop, bak);
    if (poz === 'uyku') {
      var i;
      for (i = 0; i < 3; i++) {
        var u = (t * 0.28 + i / 3) % 1, bx = o[0] + 80 + u * 70, by = o[1] - o[2] * 262 - u * 130, br = 12 + u * 20, al = Math.sin(Math.PI * u);
        c.save(); c.globalAlpha = al * 0.9; c.fillStyle = '#fff'; c.lineWidth = 3.5; c.strokeStyle = KON; c.beginPath(); c.arc(bx, by, br, 0, TAU); c.fill(); c.stroke();
        c.fillStyle = '#ffd45c'; c.beginPath(); c.arc(bx, by, br * 0.5, 0.6, TAU - 0.6); c.arc(bx + br * 0.22, by, br * 0.42, TAU - 0.9, 0.9, true); c.fill(); c.restore();
      }
    }
  }

  /* ------------------------------------------------------------ düşünce balonu (hedef) */
  function balonIcerik(n) {
    return function (c, t) {
      if (n === 1) { c.save(); c.translate(-6, 6); kovaIkonu(c, 46, KOVA_REN, function (q) { inci(q, -20, 20, 20, 's', 0); inci(q, 18, 24, 20, 's', 0); }); c.restore(); }
      else if (n === 2) { c.save(); c.translate(-6, 6); kovaIkonu(c, 46, KOVA_REN, function (q) { inci(q, -26, 24, 18, 's', 0); inci(q, 4, 22, 28, 'm', 0); inci(q, 34, 26, 18, 's', 0); }); c.restore(); }
      else if (n === 3) { c.save(); c.translate(-6, 6); kovaIkonu(c, 46, KOVA_REN, function (q) { q.fillStyle = '#f7d070'; q.beginPath(); q.moveTo(-50, 50); q.lineTo(-50, 0); q.quadraticCurveTo(0, -26, 50, 0); q.lineTo(50, 50); q.closePath(); q.fill(); }); c.restore(); c.save(); c.translate(-6, -10); c.scale(0.28, 0.28); kaleCiz(c, 0, 0, 1); c.restore(); }
      else if (n === 4) {
        c.save(); c.translate(-6, 4); c.scale(0.3, 0.3); c.translate(-BX, -740); sisArka(c, BX);
        inci(c, BX - 50, 872, 26, 's', 0); inci(c, BX + 6, 876, 26, 's', 0); inci(c, BX + 62, 870, 26, 's', 0); inci(c, BX - 20, 822, 26, 's', 0); inci(c, BX + 40, 820, 26, 's', 0); sisOn(c, BX, 0, 0, t); c.restore();
      }
      else { c.save(); c.translate(-8, 2); c.scale(0.55, 0.55); zilCiz(c, 0, -46, 1, Math.sin(t * 6) * 0.3); c.restore(); }
      if (n !== 3) kalpCiz(c, 46, -24, 0.55); else kalpCiz(c, 48, -22, 0.55);
    };
  }
  function hedefKur(d) {
    var o = OCT[d.n], ty = o[1] - 150 * o[2], gx = d.n === 4 ? BX : d.n === 5 ? o[0] : 880, gy = d.n === 5 ? 700 : 810;
    d.h = { tx: o[0], ty: ty - 60, bx: 1230, by: 340, bs: 2.0, mx: o[0] + 40, my: o[1] - 254 * o[2] - 80, ms: 0.95, gx: gx, gy: gy, gr: 250, bt: 0, re: false, kt: 0 };
  }
  function balonDurum(h) {
    var bt = h.bt, k, pop = 1;
    if (!h.re) {
      if (bt < 0.5) { k = 0; pop = Math.max(0.001, kolayGeri(bt / 0.5)); } else if (bt < 4) k = 0; else if (bt < 4.7) k = es((bt - 4) / 0.7); else k = 1;
    } else {
      if (bt < 0.5) k = 1 - es(bt / 0.5); else if (bt < 4) k = 0; else if (bt < 4.7) k = es((bt - 4) / 0.7); else k = 1;
    }
    return { x: h.bx + (h.mx - h.bx) * k, y: h.by + (h.my - h.by) * k, s: (h.bs + (h.ms - h.bs) * k) * pop };
  }
  function hedefParla(d, c) {
    var h = d.h; if (!h || h.kt > 0 || h.bt >= 2.6) return;
    var a = 0.55 * Math.sin(Math.PI * h.bt / 2.6), r = h.gr * (0.9 + 0.12 * Math.sin(Math.PI * h.bt / 2.6));
    var g = c.createRadialGradient(h.gx, h.gy, r * 0.15, h.gx, h.gy, r);
    g.addColorStop(0, 'rgba(255,236,130,' + a + ')'); g.addColorStop(1, 'rgba(255,236,130,0)');
    c.fillStyle = g; c.beginPath(); c.arc(h.gx, h.gy, r, 0, TAU); c.fill();
  }
  function hedefBalon(d, c) {
    var h = d.h; if (!h) return;
    var b = balonDurum(h), t = d.t, ic = balonIcerik(d.n);
    if (h.kt > 0) {
      var u = h.kt, a = Math.max(0, 1 - u * 4);
      balonCiz(c, b.x, b.y, b.s, h.tx, h.ty, t, a, ic);
      var f = es(u / 1.0), hx = b.x + (h.tx - b.x) * f, hy = b.y + (h.ty - 30 - b.y) * f + Math.sin(t * 4) * 4;
      kalpCiz(c, hx, hy, 1.5 * Math.max(0.001, kolayGeri(Math.min(1, u / 0.45))));
    } else balonCiz(c, b.x, b.y, b.s, h.tx, h.ty, t, 1, ic);
  }
  function minikTikla(d, O, x, y) {
    var h = d.h; if (!h || h.kt > 0 || h.bt < 4.5) return false;
    if (Math.sqrt((x - h.mx) * (x - h.mx) + (y - h.my) * (y - h.my)) < 100) { h.bt = 0; h.re = true; ses(O, 'tik', 0.5); return true; }
    return false;
  }
  function oklaCiz(c, x, y, t) {
    var b = Math.sin(t * 3.5) * 7;
    c.save(); c.translate(x, y - 20 + b); c.scale(1.5, 1.5); c.fillStyle = '#ffb02e'; c.strokeStyle = KON; c.lineWidth = 4; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-18, -22); c.lineTo(18, -22); c.lineTo(18, 0); c.lineTo(32, 0); c.lineTo(0, 34); c.lineTo(-32, 0); c.lineTo(-18, 0); c.closePath(); c.fill(); c.stroke(); c.restore();
  }

  /* ------------------------------------------------------------ yer (yuva) mantığı */
  function slotMerkez(n) { var s = SEV[n]; return { x: s.cx, y: s.cy }; }
  function slotta(n, x, y) {
    if (n === 2 || n === 3) return Math.abs(x - SX) < SW / 2 + 110 && Math.abs(y - SY) < 230;
    if (n === 4) return Math.abs(x - BX) < 300 && y > 330 && y < 740;
    if (n === 5) return Math.abs(x - SAATX) < 280 && y > 200 && y < 840;
    return false;
  }
  function slotGovdeler(O, n, tip) {
    if (n === 2) return tip === 'ek_ince' ? elekGovde(O, SX, SY, 'ince') : elekGovde(O, SX, SY, 'orta');
    if (n === 3) return elekGovde(O, SX, SY, 'orta');
    if (n === 4) return tip === 'ek_huni' ? huniGovde(O, BX) : kaseGovde(O, BX);
    return [];
  }
  function kapakAc(O, d) { if (d.n === 2 && !d.kapak) { d.kapak = kapakGovde(O, SX, SY); O.ekle(d.kapak); } }
  function kapakKapa(O, d) { if (d.kapak) { d.kapak.forEach(function (b) { try { O.cikar(b); } catch (e) {} }); d.kapak = null; } }
  function slotBosalt(O, d) {
    if (d.sv && d.sv.b) d.sv.b.forEach(function (b) { try { O.cikar(b); } catch (e) {} });
    d.sv = null; kapakAc(O, d);
  }
  function hazirGuncelle(d, O) { try { O.calistirHazir(!!d.sv); } catch (e) {} }
  function slotKur(d, O, tip) {
    if (d.sv && d.sv.tip !== tip) { try { O.tepsiArtir(d.sv.tip); } catch (e) {} }
    slotBosalt(O, d); kapakKapa(O, d);
    var L = slotGovdeler(O, d.n, tip); L.forEach(function (b) { O.ekle(b); });
    d.sv = { tip: tip, b: L, t: d.t };
    var m = slotMerkez(d.n);
    ses(O, 'yapis', 0.6); ef(O, 'pirilti', m.x, m.y - 20, { adet: 7 }); d.tp.sv = d.t;
    hazirGuncelle(d, O);
  }
  // 65: saati standa koy
  function saatKoy(d, O, tip, x, y) {
    d.sv = { tip: tip, t: d.t, ev: 0, akis: false, u: 0, tikali: tip === 'ek_saatt', rot: 0, y: 0, x0: x == null ? SAATX : x, y0: y == null ? SAATY - 110 : y, dx: 0, sc: 1.1 };
    d.faz = 'calis'; d.rt = 0; ses(O, 'yapis', 0.6); ef(O, 'pirilti', SAATX, SAATY, { adet: 8 });
  }

  /* ------------------------------------------------------------ ipucu / el */
  function sonrakiHamle(d, O) {
    var n = d.n;
    if (n === 1) { if (O.tepsiSayi('ek_s') > 0) return { k: 't', tip: 'ek_s', x: SX, y: 340 }; return null; }
    var s = SEV[n];
    if (n === 5) { if (!d.sv) return { k: 't', tip: s.dogru, x: SAATX, y: SAATY - 60 }; return null; }
    if (!d.sv || d.sv.tip !== s.dogru) return { k: 't', tip: s.dogru, x: s.cx, y: s.cy };
    return { k: 'c' };
  }
  function elDurdur(d, O) { try { if (d.hn && d.hn.ph) { O.gosterEl(null); O.ipucuSil(); } } catch (e) {} if (d.hn) { d.hn.ph = 0; d.hn.idle = 0; } }
  function elBaslat(d, O) {
    var hn = d.hn || (d.hn = { ph: 0, idle: 0, ilk: false, t: 0 }), A = global.ARAYUZ, mv = sonrakiHamle(d, O), a = null, ip = null;
    try {
      if (mv && mv.k === 't') {
        var tp = A && A.tepsiNoktasi && A.tepsiNoktasi(mv.tip); tp = tp && O.ekranSahne(tp.x, tp.y);
        if (tp) a = [tp.x, tp.y, mv.x, mv.y]; ip = [mv.x, mv.y, 120];
      } else if (mv && mv.k === 'c') {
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
  function ipucuVer(d, O) {
    try {
      var esik = (O.bolum && O.bolum.ipucuSonra) || 2;
      if (O.deneme >= esik || (O.bolum && O.bolum.yerGoster && O.deneme >= 1)) {
        var mv = sonrakiHamle(d, O);
        if (mv && mv.k === 't') { O.ipucu(mv.x, mv.y, 120); var A = global.ARAYUZ, tp = A && A.tepsiNoktasi && A.tepsiNoktasi(mv.tip); tp = tp && O.ekranSahne(tp.x, tp.y); if (tp) O.gosterEl(tp.x, tp.y, mv.x, mv.y); }
      }
    } catch (e) { hata('ipucu', e); }
  }

  /* ------------------------------------------------------------ olaylar */
  function kazanOlay(d, O) {
    d.faz = 'kazandi'; d.kazT = 0; d.sev = true; d.bf = {};
    var o = OCT[d.n];
    ef(O, 'kalp', o[0] - 50, o[1] - 380, {}); ef(O, 'kalp', o[0] + 40, o[1] - 340, {}); ef(O, 'pirilti', o[0], o[1] - 250, { adet: 10 });
    try { O.feza('sevin'); } catch (e) {}
    ses(O, 'can', 0.6); ses(O, 'zil', 0.6);
    if (d.n !== 5) ses(O, 'ahtapot', 0.7);
  }
  function hop(d, O) { d.faz = 'hoppala'; d.hopT = d.t; ses(O, 'tok', 0.4); oTepki(d, d.n === 5 ? 'uyku' : 'ah', 1.4); O.hoppala(); }
  function kazanGuncelle(d, dt, O) {
    d.kazT += dt;
    var kt = d.kazT, bf = d.bf, o = OCT[d.n];
    if (!bf.a && kt > 0.3) { bf.a = 1; ef(O, 'konfeti', o[0] - 60, o[1] - 420, { adet: 24 }); ef(O, 'kazan', 880, 700, {}); ses(O, 'kazandi', 0.5); }
    if (!bf.b && kt > 0.9) { bf.b = 1; ef(O, 'pirilti', 880, 760, { adet: 14 }); ef(O, 'kalp', o[0] - 20, o[1] - 400, {}); }
    if (!bf.c && kt > 1.6) { bf.c = 1; ef(O, 'konfeti', 880, 400, { adet: 22 }); ef(O, 'kalp', o[0] + 30, o[1] - 380, {}); ses(O, 'zil', 0.5); }
    if (d.n === 3 && !bf.k && kt > 0.4) { bf.k = 1; ses(O, 'plop', 0.6); ef(O, 'pirilti', 880, 700, { adet: 16 }); }
    if (d.n === 4 && !bf.k && kt > 1.2) { bf.k = 1; ses(O, 'plop', 0.7); ef(O, 'pirilti', BX, 600, { adet: 16 }); }
    if (d.n === 1 && !bf.k && kt > 0.5) { bf.k = 1; d.pl.forEach(function (p) { if (p.tip === 'l') O.M.Body.setVelocity(p.b, { x: 0, y: -5 }); ef(O, 'pirilti', p.b.position.x, p.b.position.y - 30, { adet: 5 }); }); }
    if (!d.kazVerildi && kt > 2.6) { d.kazVerildi = true; O.kazandi(); }
  }
  function gecisEfekti(d, O, p) {   // eşya elekten geçti: ışıltılı halka
    ef(O, 'pirilti', p.b.position.x, SY + 50, { adet: 6 }); ses(O, 'tik', 0.55); oTepki(d, 'sevin', 0.7);
  }
  function kovada(p, P) { return p.b.position.x > P.xl && p.b.position.x < P.xr && p.b.position.y > P.yt + 25; }
  function yavasMi(p) { return p.b.speed < 0.45; }

  /* ------------------------------------------------------------ bölüm güncellemeleri */
  function vel(O, b, vx, vy) { O.M.Body.setVelocity(b, { x: vx / 120, y: vy / 120 }); }
  function inciGuncelle(d, dt, O, gecis, geri) {
    var P = PAIL, i;
    for (i = d.pl.length - 1; i >= 0; i--) {
      var p = d.pl[i], b = p.b, x = b.position.x, y = b.position.y;
      if (gecis && !p.pas && (p.tip === 's' || p.tip === 'm') && y > SY + 62 && Math.abs(x - SX) < 300) { p.pas = true; gecisEfekti(d, O, p); }
      p.in = d.n === 4 ? (x > BX - BD + 9 && x < BX + BD - 9 && y > 775) : kovada(p, P);
      if (geri && !p.in && y > GY - p.r - 8) {
        p.gz += dt;
        if (p.gz > 1.0) { ef(O, 'toz', x, GY - 10, { adet: 5 }); try { O.cikar(b); } catch (e) {} d.pl.splice(i, 1); try { O.tepsiArtir('ek_s'); } catch (e) {} continue; }
      } else p.gz = 0;
      if (p.tip === 's' && y < SY - 20 && b.speed < 0.08 && (d.n === 1 || d.n === 2)) {   // yuvarlak çubuğun tepesinde dengede kalmasın
        p.sk += dt; if (p.sk > 1.6) { vel(O, b, (x < SX ? 90 : -90), -40); p.sk = 0; }
      } else p.sk = 0;
      if (y > 1500 || x < -400 || x > 2000) { try { O.cikar(b); } catch (e) {} d.pl.splice(i, 1); }
    }
  }
  function clamHareket(rt, SP, x0) {
    var px = x0, pt = 0, i;
    for (i = 0; i < SP.length; i++) {
      var ta = SP[i].t - 0.12;
      if (rt < ta) return px + (SP[i].x - px) * es((rt - pt) / Math.max(0.01, ta - pt));
      px = SP[i].x; pt = SP[i].t + 0.25;
      if (rt < pt) return px;
    }
    return px;
  }
  var SP2 = [{ t: 0.5, x: 715, tip: 's' }, { t: 1.7, x: 880, tip: 'm' }, { t: 2.9, x: 1045, tip: 's' }];
  var SP4 = [{ t: 0.5, x: 890, tip: 's' }, { t: 1.3, x: 1105, tip: 's' }, { t: 2.1, x: 1060, tip: 's' }, { t: 2.9, x: 925, tip: 's' }, { t: 3.7, x: 1120, tip: 's' }];
  function acikHesap(d) { var u = d.t - (d.clamT == null ? -9 : d.clamT); return u < 0.55 ? Math.sin(Math.PI * Math.min(1, u / 0.5)) : (d.faz === 'calis' ? 0.12 : 0); }

  function g1(d, dt, O) {
    if (d.otoOn && d.faz === 'kur') {
      d.otoW -= dt;
      if (d.otoW <= 0 && O.tepsiSayi('ek_s') > 0) {
        var xs = [1010, 740]; try { O.tepsiAzalt('ek_s'); } catch (e) {}
        var p = inciYap(O, d, 's', xs[d.otoK % 2], 320, 0, 40); d.otoK++; d.otoW = 1.2; ses(O, 'birak', 0.4);
      }
    }
    inciGuncelle(d, dt, O, true, true);
    if (d.faz === 'kur') {
      var ins = 0; d.pl.forEach(function (p) { if (p.tip === 's' && p.in && yavasMi(p)) ins++; });
      if (ins >= 2) { d.wt += dt; if (d.wt > 0.6) kazanOlay(d, O); } else d.wt = 0;
    }
  }
  function g2(d, dt, O) {
    inciGuncelle(d, dt, O, true, false);
    if (d.faz === 'calis') {
      d.rt += dt; var rt = d.rt;
      SP2.forEach(function (s, i) { if (!d.sp[i] && rt >= s.t) { d.sp[i] = 1; inciYap(O, d, s.tip, s.x, 214, 0, 80); d.clamT = d.t; ses(O, 'plop', 0.5); } });
      d.clamX = clamHareket(rt, SP2, 880);
      var ins = 0; d.pl.forEach(function (p) { if (p.in && yavasMi(p)) ins++; });
      if (d.pl.length === 3 && ins === 3) { d.wt += dt; if (d.wt > 0.6) kazanOlay(d, O); } else d.wt = 0;
      if (d.faz === 'calis' && rt > 6.4) hop(d, O);
    } else if (d.faz === 'kur') d.clamX = 880 + Math.sin(d.t * 0.8) * 28;
  }
  function g3(d, dt, O) {
    var P = PAIL, POUR = 3.2, i;
    inciGuncelle(d, dt, O, false, false);
    var a = d.ka || 0;
    if (d.faz === 'calis') {
      d.rt += dt; var rt = d.rt;
      a = rt < 0.9 ? 2.0 * es(rt / 0.9) : rt < 0.9 + POUR ? 2.0 : 2.0 * (1 - es((rt - 0.9 - POUR) / 0.7));
      d.ka = a;
      var lip = kumKovaAgzi(a);
      if (rt >= 0.9 && rt < 0.9 + POUR) {
        d.acc += dt * KUM_N / POUR;
        while (d.acc >= 1 && d.sayi < KUM_N) { d.acc -= 1; d.sayi++; d.kum.push({ x: lip.x + (d.rn() - 0.5) * 30, y: lip.y + 4, vx: 40 + d.rn() * 110, vy: 60 + d.rn() * 90, pas: false, h: d.rn() }); }
        if (!d.sese || d.t - d.sese > 0.35) { d.sese = d.t; ses(O, 'su', 0.18); }
      }
      if (!d.ta[0] && rt >= 1.2) { d.ta[0] = 1; var p1 = tasYap(O, d, lip.x - 20, lip.y + 20); vel(O, p1.b, 60, 80); ses(O, 'tok', 0.35); }
      if (!d.ta[1] && rt >= 2.3) { d.ta[1] = 1; var p2 = tasYap(O, d, lip.x + 10, lip.y + 20); vel(O, p2.b, 40, 80); ses(O, 'tok', 0.35); }
      var tk = false; d.pl.forEach(function (p) { if (p.tip === 'tas' && p.in) tk = true; });
      if (tk) { d.tk += dt; if (d.tk > 0.7) { hop(d, O); return; } } else d.tk = 0;
      if (rt > 0.9 + POUR + 1.9) {
        if (d.sand >= KUM_N * 0.92 && !tk) kazanOlay(d, O); else hop(d, O);
      }
    }
    // kum taneleri
    var fillH = Math.min(130, d.sand / KUM_N * 130), surf = P.yb - fillH, G = elekGeo(SX, SY, 'orta');
    for (i = d.kum.length - 1; i >= 0; i--) {
      var q = d.kum[i]; q.vy += 1100 * dt; q.x += q.vx * dt; q.y += q.vy * dt;
      if (!q.pas && q.y >= SY - 34) {
        q.pas = true;
        if (d.sv && q.x > G.xL - 40 && q.x < G.xR + 40) {
          var bi = 0, bd = 1e9; G.gaps.forEach(function (gx, gi) { var dd = Math.abs(gx - q.x); if (dd < bd) { bd = dd; bi = gi; } });
          q.x = G.gaps[bi] + (q.h - 0.5) * (G.g - 28); q.vx = 0; q.y = SY - 34;
        }
      }
      if (q.pas && q.y >= surf && q.x > P.xl && q.x < P.xr) { d.sand++; d.kum.splice(i, 1); continue; }
      if (q.y > GY) d.kum.splice(i, 1);
    }
  }
  function g4(d, dt, O) {
    inciGuncelle(d, dt, O, false, false);
    if (d.faz === 'calis') {
      d.rt += dt; var rt = d.rt;
      SP4.forEach(function (s, i) { if (!d.sp[i] && rt >= s.t) { d.sp[i] = 1; inciYap(O, d, 's', s.x, 206, 0, 80); d.clamT = d.t; ses(O, 'plop', 0.5); } });
      d.clamX = clamHareket(rt, SP4, 1000);
      var ins = 0; d.pl.forEach(function (p) { if (p.in && yavasMi(p)) ins++; });
      if (d.pl.length === 5 && ins === 5) { d.wt += dt; if (d.wt > 0.7) kazanOlay(d, O); } else d.wt = 0;
      if (d.faz === 'calis' && rt > 7.4) hop(d, O);
    } else if (d.faz === 'kur') d.clamX = 1000 + Math.sin(d.t * 0.8) * 30;
    d.pl.forEach(function (p) { if (p.in && !p.fx) { p.fx = 1; ef(O, 'pirilti', p.b.position.x, 790, { adet: 5 }); ses(O, 'tik', 0.5); oTepki(d, 'sevin', 0.6); } });
  }
  function g5(d, dt, O) {
    var s = d.sv;
    if (d.faz === 'calis' && s) {
      d.rt += dt; var rt = d.rt;
      if (rt < 0.45) { var ue = es(rt / 0.45); s.dy = (s.y0 - SAATY) * (1 - ue); s.dx = (s.x0 - SAATX) * (1 - ue); s.sc = 1.1 + (SAS - 1.1) * ue; }   // bırakılan yerden standa süzülür
      else if (rt < 0.7) { s.dy = 0; s.dx = 0; s.sc = SAS; if (!s.a) { s.a = 1; ses(O, 'plop', 0.6); ef(O, 'toz', SAATX, 800, { adet: 6 }); } }
      else if (rt < 1.6) { var uf = (rt - 0.7) / 0.9; s.rot = Math.PI * es(uf); s.dy = -Math.sin(Math.PI * uf) * 46; if (!s.b2) { s.b2 = 1; ses(O, 'al', 0.5); } }
      else {
        s.rot = Math.PI; s.dy = 0;
        if (!s.c) { s.c = 1; ses(O, 'tik', 0.6); s.tf = 0; }
        s.tf += dt;
        if (!s.tikali) {
          s.akis = s.tf < SAAT_T; s.u = Math.min(1, s.tf / SAAT_T);
          if (s.tf < SAAT_T && (!d.sese || d.t - d.sese > 0.6)) { d.sese = d.t; ses(O, 'su', 0.12); }
          if (s.tf >= SAAT_T && !s.f) {
            s.f = 1; d.zilT = d.t; ses(O, 'zil', 0.9); setTimeout(function () {}, 0); d.zil2 = d.t + 0.5; d.uyandi = true; oTepki(d, 'uyan', 1.0);
            ef(O, 'isik', ZILX, 600, { r: 120 }); ef(O, 'pirilti', ZILX, 600, { adet: 10 });
          }
          if (s.f && d.zil2 && d.t >= d.zil2) { d.zil2 = 0; ses(O, 'zil', 0.8); }
          if (s.f && s.tf >= SAAT_T + 0.9 && d.faz === 'calis') kazanOlay(d, O);
        } else {
          s.akis = false;
          if (s.tf > 2.8 && d.faz === 'calis') hop(d, O);
        }
      }
    }
  }

  /* ------------------------------------------------------------ çizim */
  function yuvaCiz(c, x, y, w, h, t, guc) {
    c.save(); c.setLineDash([16, 12]); c.lineDashOffset = -t * 10; c.lineWidth = guc ? 9 : 6;
    c.strokeStyle = 'rgba(255,140,20,' + (0.5 + 0.4 * Math.sin(t * 3.2)).toFixed(3) + ')'; c.fillStyle = guc ? 'rgba(255,236,150,0.5)' : 'rgba(255,236,150,0.26)';
    yuv(c, x - w / 2, y - h / 2, w, h, 26); c.fill(); c.stroke(); c.restore();
  }
  function inciler(d, c) {
    d.pl.forEach(function (p) {
      var b = p.b;
      if (p.tip === 'tas') tas(c, b.position.x, b.position.y, p.r, b.angle);
      else inci(c, b.position.x, b.position.y, p.r, p.tip, b.angle);
    });
  }
  function kumKovaIci(c, d, P) {
    if (d.sand <= 0) return;
    var h = Math.min(130, d.sand / KUM_N * 130), y0 = P.yb - h;
    c.save(); c.fillStyle = '#f2c14e'; c.beginPath(); c.moveTo(P.xl + 6, P.yb + 4); c.lineTo(P.xl + 6, y0 + 10); c.quadraticCurveTo((P.xl + P.xr) / 2, y0 - 22, P.xr - 6, y0 + 10); c.lineTo(P.xr - 6, P.yb + 4); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.3)'; c.beginPath(); c.ellipse((P.xl + P.xr) / 2 - 40, y0 + 2, 60, 6, 0, 0, TAU); c.fill(); c.restore();
  }
  function surukleCiz(d, c, O) {
    var el = d.el; if (!el) return;
    c.save(); c.shadowColor = 'rgba(0,0,0,0.25)'; c.shadowBlur = 12; c.shadowOffsetY = 8;
    var tip = el.tip;
    if (tip === 'ek_s') inci(c, el.x, el.y - 10, 20, 's', d.t * 2);
    else if (tip === 'ek_ince' || tip === 'ek_orta' || tip === 'ek_elek') { c.translate(el.x, el.y); c.scale(0.85, 0.85); elekCiz(c, 0, 0, tip === 'ek_ince' ? 'ince' : tip === 'ek_orta' ? 'orta' : 'mavi', tip === 'ek_ince' ? 'ince' : 'orta'); }
    else if (tip === 'ek_huni') { c.translate(el.x, el.y); c.scale(0.85, 0.85); c.translate(0, -555); huniCiz(c, 0); }
    else if (tip === 'ek_kase') { c.translate(el.x, el.y); c.scale(0.85, 0.85); c.translate(0, -560); kaseCiz(c, 0); }
    else { kumSaati(c, el.x, el.y, 1.1, 0, 0, 1, false, d.t, tip === 'ek_saatt'); }
    c.restore();
  }
  function posta(c, cx, y0) { ayak(c, cx - SW / 2 - 24, y0, GY - 8, 34); ayak(c, cx + SW / 2 + 24, y0, GY - 8, 34); }
  function cizDurum(d, c, O) {
    var n = d.n, t = d.t, el = d.el, vur = el && slotta(n, el.x, el.y) && n !== 1;
    var parla = d.faz === 'kazandi' ? Math.min(1, d.kazT * 2) * (0.7 + 0.3 * Math.sin(t * 8)) : 0;
    hedefParla(d, c);
    if (n === 1) {
      posta(c, SX, SY + 30); elekArka(c, SX, SY, 'sari', 'orta'); ahtapotCiz(d, c, O);
      kovaArka(c, PAIL); inciler(d, c); elekOn(c, SX, SY, 'sari'); kovaOn(c, PAIL, KOVA_REN, t, parla);
    } else if (n === 2) {
      posta(c, SX, SY + 30);
      var tn2 = d.sv ? (d.sv.tip === 'ek_ince' ? 'ince' : 'orta') : 'yok';
      if (d.sv) elekArka(c, SX, SY, tn2, tn2); else { kapakCiz(c, SX, SY); if (d.faz === 'kur') yuvaCiz(c, SX, SY - 10, SW + 130, 190, t, vur); if (d.faz === 'kur' && !el) oklaCiz(c, SX, SY - 150, t); }
      ahtapotCiz(d, c, O);
      kovaArka(c, PAIL); inciler(d, c); if (d.sv) elekOn(c, SX, SY, tn2); kovaOn(c, PAIL, KOVA_REN, t, parla);
      bulut(c, d.clamX, 262, 0.95); istiridye(c, d.clamX, 196, 0.9, acikHesap(d), t, 0);
    } else if (n === 3) {
      posta(c, SX, SY + 30); kumKovasi(c, d.ka || 0, d.faz === 'calis' || d.faz === 'hoppala' ? Math.max(0, 1 - d.sayi / KUM_N) : 1);
      if (d.sv) elekArka(c, SX, SY, 'mavi', 'orta');
      else if (d.faz === 'kur') { yuvaCiz(c, SX, SY - 10, SW + 130, 190, t, vur); if (!el) oklaCiz(c, SX, SY - 150, t); }
      ahtapotCiz(d, c, O);
      kovaArka(c, PAIL); kumKovaIci(c, d, PAIL); inciler(d, c); if (d.sv) elekOn(c, SX, SY, 'mavi');
      if (d.kum.length) { c.fillStyle = '#f2c14e'; c.beginPath(); d.kum.forEach(function (q) { c.moveTo(q.x + 4.2, q.y); c.arc(q.x, q.y, 4.2, 0, TAU); }); c.fill(); c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); d.kum.forEach(function (q) { c.moveTo(q.x - 0.6, q.y - 1.6); c.arc(q.x - 1.6, q.y - 1.6, 1.3, 0, TAU); }); c.fill(); }
      kovaOn(c, PAIL, KOVA_REN, t, parla);
      if (d.faz === 'kazandi' && d.kazT > 0.4) { var ks = kolayGeri(Math.min(1, (d.kazT - 0.4) / 0.7)); c.save(); c.beginPath(); c.rect(PAIL.xl - 30, 300, PAIL.xr - PAIL.xl + 60, PAIL.yt + 14 - 300); c.clip(); kaleCiz(c, 880, PAIL.yt + 4 - (1 - Math.min(1, ks)) * -0, Math.max(0.001, ks) * 1.05); c.restore(); }
    } else if (n === 4) {
      sisArka(c, BX); sisParla(c, BX, parla); inciler(d, c);
      sisOn(c, BX, 0, 0, t);
      if (d.sv) {
        var kk = d.faz === 'kazandi' ? d.kazT : 0, ku = es(kk / 0.7);   // kazanınca huni yukarı kalkıp kaybolur, tıpa oturur
        c.save(); c.translate(0, -150 * ku); c.globalAlpha = 1 - ku;
        if (d.sv.tip === 'ek_huni') huniCiz(c, BX); else kaseCiz(c, BX);
        c.restore();
      } else if (d.faz === 'kur') { yuvaCiz(c, BX, 556, 380, 230, t, vur); if (!el) oklaCiz(c, BX, 350, t); }
      korkCiz(c, BX, d.faz === 'kazandi' ? Math.max(0.001, (d.kazT - 0.55) / 0.9) : 0);
      ahtapotCiz(d, c, O);
      bulut(c, d.clamX, 252, 0.95); istiridye(c, d.clamX, 186, 0.9, acikHesap(d), t, 0);
    } else {
      tabure(c, SAATX, 792);
      ayak(c, 556, 520, GY - 8, 28); yuv(c, 538, 508, 112, 28, 14); c.fillStyle = '#cfe8ff'; c.fill(); c.lineWidth = 4; c.strokeStyle = KON; c.stroke();
      var ze = d.zilT != null ? d.t - d.zilT : 99, sal = ze < 3 ? Math.sin(ze * 16) * 0.45 * Math.exp(-ze * 1.1) : Math.sin(t * 1.4) * 0.03;
      zilCiz(c, ZILX, 534, 0.95, sal);
      if (ze < 2.2) {   // zil çalınca yayılan ses halkaları (yumuşak, yanıp sönme yok)
        var k;
        for (k = 0; k < 3; k++) {
          var zu = ze * 1.1 - k * 0.3;
          if (zu > 0 && zu < 1) {
            var zr = 44 + zu * 100; c.save(); c.globalAlpha = 0.75 * (1 - zu); c.lineWidth = 7; c.lineCap = 'round'; c.strokeStyle = '#ffb02e';
            c.beginPath(); c.arc(ZILX, 596, zr, -0.7, 0.7); c.stroke(); c.beginPath(); c.arc(ZILX, 596, zr, Math.PI - 0.7, Math.PI + 0.7); c.stroke(); c.restore();
          }
        }
      }
      minderCiz(c, 1340, GY - 4, 420, 34);
      ahtapotCiz(d, c, O);
      var s = d.sv;
      if (s) {
        var fl = s.rot >= Math.PI - 0.001;
        if (fl) kumSaati(c, SAATX, SAATY + s.dy, SAS, 0, s.tikali ? 1 : 1 - s.u, s.tikali ? 0 : s.u, s.akis, t + (s.tikali ? 0 : 0), s.tikali);
        else kumSaati(c, SAATX + (s.dx || 0), SAATY + (s.dy || 0), s.sc || SAS, s.rot, 0, 1, false, t, s.tikali);
      } else if (d.faz === 'kur') { yuvaCiz(c, SAATX, SAATY, 330, 420, t, vur); if (!el) oklaCiz(c, SAATX, SAATY - 260, t); }
    }
    hedefBalon(d, c);
    surukleCiz(d, c, O);
    if (vur && d.faz === 'kur') { var m = slotMerkez(n); c.save(); c.strokeStyle = 'rgba(255,236,130,0.85)'; c.lineWidth = 8; c.setLineDash([16, 12]); c.beginPath(); c.arc(m.x, m.y, 60 + Math.sin(t * 6) * 6, 0, TAU); c.stroke(); c.restore(); }
  }

  /* ------------------------------------------------------------ harita kartı resimleri */
  function bolumIkon(n) {
    return function (c, r) {
      c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
      var k = r / 300;
      if (n === 1) { c.save(); c.translate(0, r * 0.28); c.scale(r / 350, r / 350); elekCiz(c, 0, 0, 'sari', 'orta'); c.restore(); inci(c, -r * 0.5, -r * 0.55, r * 0.2, 's', 0); inci(c, -r * 0.5, r * 0.78, r * 0.2, 's', 0); inci(c, r * 0.34, -r * 0.06, r * 0.34, 'l', 0); }
      else if (n === 2) { c.save(); c.translate(0, -r * 0.15); c.scale(r / 360, r / 360); elekCiz(c, 0, 0, 'ince', 'ince'); c.restore(); inci(c, -r * 0.3, -r * 0.7, r * 0.24, 'm', 0); inci(c, r * 0.35, r * 0.62, r * 0.14, 's', 0); inci(c, -r * 0.35, r * 0.62, r * 0.14, 's', 0); }
      else if (n === 3) { c.save(); c.translate(0, r * 0.95); c.scale(k * 0.9, k * 0.9); c.fillStyle = '#f2c14e'; c.beginPath(); c.moveTo(-270, 0); c.quadraticCurveTo(0, -380, 270, 0); c.closePath(); c.fill(); c.lineWidth = 12; c.strokeStyle = KON; c.stroke(); c.restore(); tas(c, -r * 0.45, r * 0.25, r * 0.22, 0.3); tas(c, r * 0.42, r * 0.28, r * 0.19, 1); c.save(); c.translate(0, -r * 0.5); c.scale(r / 420, r / 420); elekCiz(c, 0, 0, 'mavi', 'orta'); c.restore(); }
      else if (n === 4) { c.save(); c.translate(0, r * 0.05); huniIkon(c, r * 0.95); c.restore(); inci(c, -r * 0.25, -r * 0.25, r * 0.17, 's', 0); inci(c, r * 0.3, -r * 0.05, r * 0.17, 's', 0); }
      else { c.scale(k * 1.55, k * 1.55); kumSaati(c, 0, 0, 1, 0, 0.55, 0.45, true, 0, false); }
      c.restore();
    };
  }
  var ADA = {
    id: 'elek', sira: 13, ad: 'Elek Kumsalı', renk: '#f2c14e',
    ikon: function (ctx, r) {
      try {
        ctx.save(); ctx.lineJoin = 'round';
        var g = ctx.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#bfe9ff'); g.addColorStop(0.5, '#8fe0e8'); g.addColorStop(1, '#fff3c4');
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = g; ctx.fill();
        ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r - 1, 0, TAU); ctx.clip();
        ctx.fillStyle = '#4fc6d6'; ctx.fillRect(-r, -r * 0.08, r * 2, r * 0.42);
        ctx.fillStyle = '#fff'; ctx.fillRect(-r, r * 0.3, r * 2, r * 0.1);
        ctx.fillStyle = '#f8e4a8'; ctx.fillRect(-r, r * 0.38, r * 2, r);
        ctx.save(); ctx.translate(-r * 0.12, -r * 0.02); ctx.scale(r / 430, r / 430); elekCiz(ctx, 0, 0, 'orta', 'orta'); ctx.restore();
        inci(ctx, -r * 0.2, -r * 0.5, r * 0.15, 's', 0.4); inci(ctx, -r * 0.2, r * 0.38, r * 0.14, 'm', 0);
        ctx.save(); ctx.translate(r * 0.42, r * 0.7); ctx.scale(r / 400, r / 400); ahtapot(ctx, 0, 0, 1, 'bekle', 0, 0, 0); ctx.restore();
        ctx.restore(); ctx.restore();
      } catch (e) { hata('ikon', e); }
    },
    arkaPlan: function (ctx, W, H, K, t) { try { arkaCiz(ctx, W, H, K, t); } catch (e) { hata('arkaPlan', e); } },
    bolumler: [
      { adNo: 1, ikon: bolumIkon(1), ad: 'Küçük inci geçer', sesler: { giris: 'elek1_giris', ogret: 'elek1_ogret', ipucu: 'elek1_ipucu', bitis: 'elek1_bitis' }, yerGoster: true, ipucuSonra: 1, dikeyOdak: { x0: 410, x1: 1600 } },
      { adNo: 2, ikon: bolumIkon(2), ad: 'Hangi elek?', sesler: { giris: 'elek2_giris', ogret: 'elek2_ogret', ipucu: 'elek2_ipucu', bitis: 'elek2_bitis' }, yerGoster: true, ipucuSonra: 1, dikeyOdak: { x0: 410, x1: 1600 } },
      { adNo: 3, ikon: bolumIkon(3), ad: 'Kum ve taşlar', sesler: { giris: 'elek3_giris', ogret: 'elek3_ogret', ipucu: 'elek3_ipucu', bitis: 'elek3_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 410, x1: 1600 } },
      { adNo: 4, ikon: bolumIkon(4), ad: 'Huni', sesler: { giris: 'elek4_giris', ogret: 'elek4_ogret', ipucu: 'elek4_ipucu', bitis: 'elek4_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 410, x1: 1600 } },
      { adNo: 5, ikon: bolumIkon(5), ad: 'Kum saati', sesler: { giris: 'elek5_giris', ogret: 'elek5_ogret', ipucu: 'elek5_ipucu', bitis: 'elek5_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 410, x1: 1600 } }
    ],

    baslat: function (adaNo, O) {
      var n = adaNo, d = { n: n, t: 0, faz: 'kur', el: null, tp: {}, hn: null, h: null, sev: false, kazT: 0, kazVerildi: false, bf: {}, st: [], pl: [], sv: null, kapak: null,
        rt: 0, wt: 0, sp: [], ot: null, clamX: 880, clamT: null, hopT: -9, otoOn: false, otoW: 0, otoK: 0,
        kum: [], sand: 0, sayi: 0, acc: 0, ta: [], ka: 0, tk: 0, rn: MF.rnd(630 + n), zilT: null, uyandi: false };
      try {
        O.tepsi(SEV[n].tepsi.map(function (e) { return { tip: e[0], adet: e[1], ikon: TIKON[e[0]] }; }));
        O.calistirVar(n >= 2 && n <= 4); hazirGuncelle(d, O);
        sB(O, d, stRect(O, 800, GY + 40, 5200, 80));
        if (n <= 3) kovaGovde(O, d, PAIL);
        if (n === 1) { elekGovde(O, SX, SY, 'orta').forEach(function (b) { sB(O, d, b); }); inciYap(O, d, 'l', 800, SY - 110, 0, 0); }
        if (n === 2) kapakAc(O, d);
        if (n === 4) sisGovde(O, d, BX);
        hedefKur(d); ipucuVer(d, O);
      } catch (e) { hata('baslat', e); }
      return d;
    },

    guncelle: function (d, dt, O) {
      try {
        d.t += dt;
        try { elGuncelle(d, dt, O); } catch (e) { hata('el', e); }
        if (d.h) { d.h.bt += Math.min(dt, 0.1); d.h.kt = d.sev ? d.h.kt + Math.min(dt, 0.1) : 0; }
        if (d.faz === 'kazandi') kazanGuncelle(d, dt, O);
        var n = d.n; (n === 1 ? g1 : n === 2 ? g2 : n === 3 ? g3 : n === 4 ? g4 : g5)(d, dt, O);
      } catch (e) { hata('guncelle', e); }
    },

    ciz: function (d, c, O) { try { cizDurum(d, c, O); } catch (e) { hata('ciz', e); } },

    dokun: function (d, tur, x, y, O) {
      try {
        var n = d.n;
        if (tur === 'bas' || tur === 'surukle') elDurdur(d, O);
        if (tur === 'bas') {
          if (minikTikla(d, O, x, y)) return;
          if (d.faz === 'kur' && n >= 2 && n <= 4 && d.sv) {
            var m = slotMerkez(n), hw = n === 4 ? 200 : 300, hh = n === 4 ? 120 : 100;
            if (Math.abs(x - m.x) < hw && Math.abs(y - m.y) < hh) { var tip = d.sv.tip; slotBosalt(O, d); d.el = { tip: tip, x: x, y: y }; ses(O, 'al', 0.6); hazirGuncelle(d, O); return; }
          }
          var o = OCT[n];
          if (Math.abs(x - o[0]) < 150 * o[2] + 12 && y > o[1] - 262 * o[2] && y < o[1] + 20) { d.tp.o = d.t; oTepki(d, 'sevin', 1.1); ef(O, 'kalp', o[0], o[1] - 330, {}); ses(O, 'ahtapot', 0.7); return; }
        } else if (tur === 'surukle') {
          if (d.el) { d.el.x = x; d.el.y = y; }
        } else if (tur === 'birak') {
          if (d.el) {
            var el = d.el; d.el = null;
            if (d.faz !== 'kur') { try { O.tepsiArtir(el.tip); } catch (e) {} return; }
            if (n === 1) {
              if (x > 520 && x < 1240 && y < 640) { inciYap(O, d, 's', cl(x, 680, 1090), Math.min(y, 330), 0, 40); ses(O, 'birak', 0.5); }
              else { try { O.tepsiArtir(el.tip); } catch (e) {} ses(O, 'tik', 0.4); }
            } else if (slotta(n, x, y)) {
              if (n === 5) saatKoy(d, O, el.tip, x, y); else slotKur(d, O, el.tip);
            } else { try { O.tepsiArtir(el.tip); } catch (e) {} ses(O, 'tik', 0.4); hazirGuncelle(d, O); }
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
        d.faz = 'calis'; d.rt = 0; d.wt = 0; d.sp = []; d.kum = []; d.sand = 0; d.sayi = 0; d.acc = 0; d.ta = []; d.tk = 0;
        ses(O, 'puf', 0.5);
        if (d.n === 3) ses(O, 'al', 0.4);
      } catch (e) { hata('calistir', e); }
    },

    sifirla: function (d, O) {
      try {
        elDurdur(d, O);
        if (d.hn) { d.hn.ph = 0; d.hn.idle = 0; d.hn.ilk = false; }
        var n = d.n;
        if (d.el) { try { O.tepsiArtir(d.el.tip); } catch (e) {} d.el = null; }
        if (n === 1) {
          d.pl = d.pl.filter(function (p) { if (p.tip === 'l') return true; try { O.cikar(p.b); } catch (e) {} try { O.tepsiArtir('ek_s'); } catch (e) {} return false; });
        } else {
          govdeleriKaldir(O, d);
          if (n === 5) { if (d.sv) { try { O.tepsiArtir(d.sv.tip); } catch (e) {} d.sv = null; } }
          else if (d.sv && d.sv.tip !== SEV[n].dogru) { try { O.tepsiArtir(d.sv.tip); } catch (e) {} slotBosalt(O, d); }
        }
        d.faz = 'kur'; d.sev = false; d.kazVerildi = false; d.rt = 0; d.wt = 0; d.sp = []; d.kum = []; d.sand = 0; d.sayi = 0; d.acc = 0; d.ta = []; d.ka = 0; d.tk = 0; d.uyandi = false; d.zilT = null; d.clamT = null; d.ot = null;
        d.rn = MF.rnd(630 + n);
        hazirGuncelle(d, O); ipucuVer(d, O);
      } catch (e) { hata('sifirla', e); }
    },

    oto: function (d, O) {
      try {
        var n = d.n;
        if (n === 1) { d.otoOn = true; d.otoW = 0.3; return; }
        var dg = SEV[n].dogru;
        if (n === 5) { if (!d.sv) { try { O.tepsiAzalt(dg); } catch (e) {} saatKoy(d, O, dg); } return; }
        if (!d.sv || d.sv.tip !== dg) { try { O.tepsiAzalt(dg); } catch (e) {} slotKur(d, O, dg); }
        O.calistirBas();
      } catch (e) { hata('oto', e); }
    },

    ipucu: function (d, O) { try { elBaslat(d, O); } catch (e) { hata('ipucu', e); } },

    temizle: function (d, O) { }
  };
  global.ADALAR.push(ADA);
  global.ADA_ELEK = ADA;
})(window);
