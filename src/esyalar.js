/* Feza'nın Keşif Treni — ESYA: ortak eşya kataloğu (fizik özellikleri + çizim + ikon). Sözleşme: SPEC.md §5 ve EKLER */
(function (global) {
  'use strict';
  var K = '#2b4a6b';              // yumuşak lacivert kontur
  var RES = 3;                    // önbellek çözünürlüğü (sahne birimi başına piksel)
  var PI = Math.PI;
  function hata(e) { try { global.MF && MF.hata('esya', e); } catch (x) {} }

  // ---------- çizim yardımcıları ----------
  function rr(c, x, y, w, h, r, rb) {   // yuvarlak köşeli dikdörtgen (rb: alt köşe yarıçapı, yoksa r)
    if (rb == null) rb = r;
    r = Math.min(r, w / 2, h / 2); rb = Math.min(rb, w / 2, h / 2);
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - rb); c.quadraticCurveTo(x + w, y + h, x + w - rb, y + h); c.lineTo(x + rb, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - rb); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function kontur(c, lw) { c.lineWidth = Math.max(5, (lw || 3) * 1.55); c.strokeStyle = K; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
  // şekil: dolgu + yumuşak ışık/gölge (köşegen) + kontur. b = [x,y,w,h] sınır kutusu
  function sekil(c, yol, renk, b, lw, isik) {
    c.beginPath(); yol(c); c.fillStyle = renk; c.fill();
    c.save(); c.clip();
    // tek yumuşak iç gölge (alt-sağ, lacivert tonlu)
    var g = c.createLinearGradient(b[0] + b[2] * 0.2, b[1], b[0] + b[2] * 0.6, b[1] + b[3]);
    g.addColorStop(0, 'rgba(255,255,255,0.10)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(43,74,107,0.22)');
    c.fillStyle = g; c.fillRect(b[0] - 3, b[1] - 3, b[2] + 6, b[3] + 6);
    // büyük beyaz parlama lekesi (sol üst)
    var m = Math.min(b[2], b[3]);
    if (m > 12) {
      c.fillStyle = 'rgba(255,255,255,' + (0.72 + (isik || 0.3) * 0.2) + ')';
      var pr = Math.max(4, Math.min(b[2] * 0.2, m * 0.3)), py = b[1] + Math.min(b[3] * 0.28, m * 0.34 + 2);
      c.beginPath(); c.ellipse(b[0] + b[2] * 0.27, py, pr, Math.max(2.5, m * 0.15), -0.6, 0, PI * 2); c.fill();
      c.beginPath(); c.arc(b[0] + b[2] * 0.27 + pr * 1.25, py + m * 0.1, Math.max(1.5, m * 0.05), 0, PI * 2); c.fill();
    }
    c.restore();
    c.beginPath(); yol(c); kontur(c, lw);
  }
  function parla(c, x, y, rx, ry, rot, a) {
    c.save(); c.fillStyle = 'rgba(255,255,255,' + (a == null ? 0.7 : a) + ')';
    c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, PI * 2); c.fill(); c.restore();
  }
  function elips(c, x, y, rx, ry, rot) { c.ellipse(x, y, rx, ry, rot || 0, 0, PI * 2); }
  function cizgi(c, pts, renk, lw) {
    c.beginPath(); c.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.strokeStyle = renk; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
  }
  function yildiz(c, x, y, R, r, n, rot) {
    for (var i = 0; i < n * 2; i++) { var a = rot + i * PI / n, q = i % 2 ? r : R; if (i) c.lineTo(x + Math.sin(a) * q, y - Math.cos(a) * q); else c.moveTo(x + Math.sin(a) * q, y - Math.cos(a) * q); }
    c.closePath();
  }
  function rnd(s) { return MF.rnd(s); }
  function nokta(c, x, y, r, renk) { c.beginPath(); c.arc(x, y, r, 0, PI * 2); c.fillStyle = renk; c.fill(); }

  // ---------- tip çizimleri (merkez 0,0; boy kutusu içinde; ctx zaten ölçekli) ----------
  var CIZ = {};

  CIZ.tas = function (c) {
    var r = 34, n = 7, th = 2 * PI / n, p = [], R = rnd(11), i;
    for (i = 0; i < n; i++) { var a = th * 0.5 + i * th, f = 0.93 + R() * 0.1; p.push([Math.cos(a) * r * f, Math.sin(a) * r * f]); }
    var yol = function (c) {
      var m0 = [(p[n - 1][0] + p[0][0]) / 2, (p[n - 1][1] + p[0][1]) / 2]; c.moveTo(m0[0], m0[1]);
      for (var i = 0; i < n; i++) { var q = p[i], q2 = p[(i + 1) % n]; c.quadraticCurveTo(q[0], q[1], (q[0] + q2[0]) / 2, (q[1] + q2[1]) / 2); }
      c.closePath();
    };
    sekil(c, yol, '#b9bfd6', [-r, -r, 2 * r, 2 * r], 3.2, 0.34);
    c.save(); c.beginPath(); yol(c); c.clip();
    nokta(c, 10, 10, 8, 'rgba(90,92,104,.35)'); nokta(c, -14, 14, 5, 'rgba(90,92,104,.3)'); nokta(c, 16, -12, 4, 'rgba(90,92,104,.28)');
    nokta(c, -4, 20, 3, 'rgba(90,92,104,.3)');
    c.restore();
    cizgi(c, [-8, -2, -2, 4, -4, 10], 'rgba(70,72,84,.55)', 2.2);
    parla(c, -14, -15, 9, 5, -0.6, 0.65); parla(c, 4, -22, 3, 2, -0.2, 0.5);
  };

  CIZ.mantar = function (c) {
    var yol = function (c) { rr(c, -20, -29, 40, 58, 16); };
    sekil(c, yol, '#ffd75e', [-20, -29, 40, 58], 3.2, 0.34);
    c.save(); c.beginPath(); yol(c); c.clip();
    var R = rnd(5);
    for (var i = 0; i < 16; i++) nokta(c, -16 + R() * 32, -25 + R() * 50, 1.2 + R() * 1.6, 'rgba(214,150,20,.55)');
    c.restore();
    c.beginPath(); c.moveTo(-20, -20); c.quadraticCurveTo(0, -14, 20, -20); c.strokeStyle = 'rgba(43,74,107,.35)'; c.lineWidth = 2; c.stroke();
    parla(c, -11, -6, 4.5, 15, 0, 0.8);
  };

  CIZ.elma = function (c) {
    var yol = function (c) {
      c.moveTo(0, -22); c.bezierCurveTo(14, -34, 33, -22, 31, 2); c.bezierCurveTo(30, 22, 14, 32, 5, 29);
      c.quadraticCurveTo(0, 27, -5, 29); c.bezierCurveTo(-14, 32, -30, 22, -31, 2); c.bezierCurveTo(-33, -22, -14, -34, 0, -22); c.closePath();
    };
    // sap
    c.beginPath(); c.moveTo(0, -20); c.quadraticCurveTo(-1, -30, 4, -37); c.strokeStyle = K; c.lineWidth = 8; c.lineCap = 'round'; c.stroke();
    c.beginPath(); c.moveTo(0, -20); c.quadraticCurveTo(-1, -30, 4, -37); c.strokeStyle = '#8a5a2b'; c.lineWidth = 4; c.stroke();
    sekil(c, yol, '#ff5a5f', [-32, -33, 64, 63], 3.4, 0.3);
    c.save(); c.beginPath(); yol(c); c.clip();
    var g = c.createRadialGradient(8, 12, 4, 6, 10, 34); g.addColorStop(0, 'rgba(255,120,90,0)'); g.addColorStop(1, 'rgba(120,10,20,.28)'); c.fillStyle = g; c.fillRect(-34, -34, 68, 68);
    c.restore();
    // yaprak
    var yy = function (c) { c.moveTo(3, -29); c.bezierCurveTo(8, -44, 24, -44, 28, -36); c.bezierCurveTo(22, -26, 10, -24, 3, -29); c.closePath(); };
    sekil(c, yy, '#7be063', [3, -44, 25, 20], 2.6, 0.3);
    cizgi(c, [6, -31, 20, -37], 'rgba(40,110,30,.7)', 1.6);
    parla(c, -16, -9, 6, 11, 0.5, 0.65); parla(c, -8, -22, 2.6, 1.8, 0, 0.6);
  };

  CIZ.anahtar = function (c) {
    var sap = function (c) { rr(c, -18, -4, 58, 9, 4); };
    var altin = '#ffd94d';
    sekil(c, sap, altin, [-18, -4, 58, 9], 3);
    sekil(c, function (c) { rr(c, 27, 4, 8, 13, 2); }, altin, [27, 4, 8, 13], 2.6);
    sekil(c, function (c) { rr(c, 16, 4, 7, 9, 2); }, altin, [16, 4, 7, 9], 2.6);
    var halka = function (c) { c.arc(-26, 0, 15, 0, PI * 2); c.moveTo(-26 + 7, 0); c.arc(-26, 0, 7, 0, PI * 2, true); };
    c.beginPath(); halka(c); c.fillStyle = altin; c.fill('evenodd');
    c.save(); c.beginPath(); halka(c); c.clip('evenodd');
    var g = c.createLinearGradient(-40, -15, -12, 15); g.addColorStop(0, 'rgba(255,255,255,.4)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(120,60,0,.3)'); c.fillStyle = g; c.fillRect(-45, -17, 40, 34); c.restore();
    c.beginPath(); halka(c); kontur(c, 3);
    parla(c, -32, -8, 5, 2.4, -0.7, 0.75); parla(c, 0, -2, 14, 1.4, 0, 0.6);
  };

  function kasikCiz(c, renk, bolge, parlak) {
    var sap = function (c) { rr(c, -47, -5, 56, 10, 5); };
    sekil(c, sap, renk, [-47, -5, 56, 10], 3);
    var kase = function (c) { elips(c, 29, 0, 20, 12.5); };
    sekil(c, kase, renk, [9, -12, 40, 25], 3.2);
    c.beginPath(); c.ellipse(30, 1, 13, 7, 0, 0, PI * 2); c.fillStyle = bolge; c.fill();
    parla(c, 24, -3, 7, 2.6, -0.2, parlak); parla(c, -30, -2, 14, 1.4, 0, parlak * 0.8);
  }
  CIZ.tahta_kasik = function (c) {
    kasikCiz(c, '#ffd75e', 'rgba(214,150,20,.4)', 0.8);
    cizgi(c, [-40, 1, -10, 1], 'rgba(43,74,107,.3)', 1.4);
  };
  CIZ.kasik = function (c) {
    kasikCiz(c, '#dbe5f2', 'rgba(110,125,145,.5)', 0.9);
  };

  CIZ.top = function (c) {
    var r = 30, ren = ['#ef4b4b', '#fff6e8', '#ffc928', '#fff6e8', '#3d95e8', '#fff6e8'];
    c.save(); c.beginPath(); c.arc(0, 0, r, 0, PI * 2); c.clip();
    for (var i = 0; i < 6; i++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r + 4, i * PI / 3, (i + 1) * PI / 3); c.closePath(); c.fillStyle = ren[i]; c.fill(); }
    var g = c.createRadialGradient(-10, -12, 3, 0, 0, r + 4); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(.55, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(60,20,0,.34)'); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r);
    c.restore();
    c.beginPath(); c.arc(0, 0, r, 0, PI * 2); kontur(c, 3.2);
    c.beginPath(); c.arc(0, 0, 6, 0, PI * 2); c.fillStyle = '#fff'; c.fill(); kontur(c, 2.2);
    parla(c, -12, -14, 8, 4.4, -0.7, 0.7);
  };

  CIZ.tuy = function (c) {
    var yol = function (c) { c.moveTo(-36, 4); c.bezierCurveTo(-22, -14, 14, -14, 38, -5); c.bezierCurveTo(18, 12, -14, 14, -36, 4); c.closePath(); };
    sekil(c, yol, '#8fd6f5', [-36, -14, 74, 28], 2.8, 0.35);
    c.save(); c.beginPath(); yol(c); c.clip();
    for (var i = -30; i < 32; i += 6) { cizgi(c, [i, 3 - i * 0.12, i + 5, -10 - i * 0.1], 'rgba(255,255,255,.55)', 1.2); cizgi(c, [i, 3 - i * 0.12, i + 5, 11 - i * 0.1], 'rgba(40,110,160,.35)', 1.2); }
    var g = c.createLinearGradient(0, -12, 0, 12); g.addColorStop(0, 'rgba(255,170,200,.0)'); g.addColorStop(1, 'rgba(255,170,200,.35)'); c.fillStyle = g; c.fillRect(-40, -14, 80, 28);
    c.restore();
    c.beginPath(); c.moveTo(-42, 6); c.quadraticCurveTo(0, -3, 38, -4); c.strokeStyle = K; c.lineWidth = 4.6; c.lineCap = 'round'; c.stroke();
    c.beginPath(); c.moveTo(-42, 6); c.quadraticCurveTo(0, -3, 38, -4); c.strokeStyle = '#fff3d6'; c.lineWidth = 2; c.stroke();
    c.beginPath(); yol(c); kontur(c, 2.6);
  };

  CIZ.demir_bilye = function (c) {
    var g = c.createRadialGradient(-5, -6, 2, 0, 0, 17); g.addColorStop(0, '#f4f8fc'); g.addColorStop(.35, '#a9b6c7'); g.addColorStop(1, '#4a566a');
    c.beginPath(); c.arc(0, 0, 16, 0, PI * 2); c.fillStyle = g; c.fill(); kontur(c, 3);
    parla(c, -6, -7, 4.6, 2.6, -0.7, 0.9); nokta(c, 7, 8, 2, 'rgba(255,255,255,.35)');
  };

  CIZ.kagit_kayik = function (c) {
    var govde = function (c) { c.moveTo(-42, 5); c.lineTo(42, 5); c.lineTo(29, 20); c.lineTo(-29, 20); c.closePath(); };
    var yelken = function (c) { c.moveTo(-33, 5); c.lineTo(0, -21); c.lineTo(33, 5); c.closePath(); };
    sekil(c, govde, '#fff3d2', [-42, 5, 84, 15], 3, 0.4);
    c.save(); c.beginPath(); govde(c); c.clip(); c.fillStyle = 'rgba(80,150,230,.5)'; c.fillRect(-42, 9, 84, 3.4); c.restore();
    sekil(c, yelken, '#fffaf0', [-33, -21, 66, 26], 3, 0.4);
    c.save(); c.beginPath(); yelken(c); c.clip(); c.fillStyle = 'rgba(255,150,170,.55)'; c.beginPath(); c.moveTo(0, -21); c.lineTo(33, 5); c.lineTo(0, 5); c.closePath(); c.fill(); c.restore();
    cizgi(c, [0, -21, 0, 5], K, 2); c.beginPath(); yelken(c); kontur(c, 3);
    parla(c, -18, 0, 8, 1.6, -0.3, 0.7);
  };

  CIZ.sise = function (c) {
    var yol = function (c) {
      c.moveTo(-7, -41); c.lineTo(-7, -20); c.bezierCurveTo(-7, -12, -18, -10, -18, 0); c.lineTo(-18, 34);
      c.quadraticCurveTo(-18, 42, -10, 42); c.lineTo(10, 42); c.quadraticCurveTo(18, 42, 18, 34); c.lineTo(18, 0);
      c.bezierCurveTo(18, -10, 7, -12, 7, -20); c.lineTo(7, -41); c.closePath();
    };
    // mantar kapak (alt kısım içeride)
    sekil(c, function (c) { rr(c, -8, -48, 16, 14, 4); }, '#d99a56', [-8, -48, 16, 14], 2.8);
    c.beginPath(); yol(c); c.fillStyle = 'rgba(176,232,244,.62)'; c.fill();
    c.save(); c.beginPath(); yol(c); c.clip();
    var g = c.createLinearGradient(-18, 0, 18, 0); g.addColorStop(0, 'rgba(255,255,255,.3)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(40,110,150,.3)'); c.fillStyle = g; c.fillRect(-20, -42, 40, 90);
    c.restore();
    c.beginPath(); yol(c); kontur(c, 3);
    sekil(c, function (c) { rr(c, -8, -43, 16, 8, 3); }, '#d99a56', [-8, -43, 16, 8], 2.8);
    parla(c, -10, 14, 2.8, 17, 0, 0.75); parla(c, -3, -24, 1.6, 7, 0, 0.6);
    nokta(c, 6, 30, 2, 'rgba(255,255,255,.5)');
  };

  CIZ.civi = function (c) {
    var govde = function (c) { c.moveTo(-3.4, -22); c.lineTo(3.4, -22); c.lineTo(3, 22); c.lineTo(0, 28); c.lineTo(-3, 22); c.closePath(); };
    sekil(c, govde, '#b6c0cc', [-3.4, -22, 6.8, 50], 3, 0.5);
    sekil(c, function (c) { rr(c, -11, -28, 22, 8, 3); }, '#c9d2dc', [-11, -28, 22, 8], 3, 0.5);
    parla(c, -1, 0, 0.9, 16, 0, 0.8); parla(c, -5, -24, 3.5, 1.1, 0, 0.8);
  };

  CIZ.dugme = function (c) {
    c.beginPath(); c.arc(0, 0, 20, 0, PI * 2);
    var g = c.createRadialGradient(-6, -7, 2, 0, 0, 21); g.addColorStop(0, '#ff9aa8'); g.addColorStop(1, '#e6405a'); c.fillStyle = g; c.fill(); kontur(c, 3.2);
    c.beginPath(); c.arc(0, 0, 14, 0, PI * 2); c.strokeStyle = 'rgba(150,20,45,.55)'; c.lineWidth = 2; c.stroke();
    var d = [[-5, -5], [5, -5], [-5, 5], [5, 5]], i;
    for (i = 0; i < 4; i++) nokta(c, d[i][0], d[i][1], 2.8, '#7a1a2b');
    cizgi(c, [-5, -5, 5, 5], '#fff3d6', 1.8); cizgi(c, [5, -5, -5, 5], '#fff3d6', 1.8);
    for (i = 0; i < 4; i++) { c.beginPath(); c.arc(d[i][0], d[i][1], 2.8, 0, PI * 2); c.strokeStyle = 'rgba(60,10,20,.8)'; c.lineWidth = 1.2; c.stroke(); }
    parla(c, -9, -12, 5.5, 2.6, -0.7, 0.75);
  };

  CIZ.yaprak = function (c) {
    cizgi(c, [-34, 7, -43, 11], K, 6); cizgi(c, [-34, 7, -43, 11], '#8a6a2b', 3);
    var yol = function (c) { c.moveTo(-34, 6); c.bezierCurveTo(-18, -22, 20, -20, 38, -2); c.bezierCurveTo(22, 17, -14, 19, -34, 6); c.closePath(); };
    sekil(c, yol, '#7be063', [-34, -18, 72, 36], 3, 0.34);
    c.save(); c.beginPath(); yol(c); c.clip();
    c.beginPath(); c.moveTo(-34, 6); c.quadraticCurveTo(0, -2, 38, -2); c.strokeStyle = 'rgba(30,100,30,.7)'; c.lineWidth = 2.4; c.stroke();
    for (var i = -22; i < 30; i += 10) { cizgi(c, [i, 1 - i * 0.05, i + 8, -10 - i * 0.1], 'rgba(30,100,30,.5)', 1.5); cizgi(c, [i, 1 - i * 0.05, i + 8, 11 - i * 0.05], 'rgba(30,100,30,.5)', 1.5); }
    c.restore();
    parla(c, -6, -8, 12, 2.6, -0.2, 0.5);
  };

  CIZ.oyuncak_ordek = function (c) {
    var sari = '#ffe14d';
    sekil(c, function (c) { c.moveTo(-34, 8); c.lineTo(-48, -6); c.quadraticCurveTo(-34, -6, -22, 0); c.closePath(); }, sari, [-48, -6, 26, 14], 3);
    sekil(c, function (c) { elips(c, -2, 15, 41, 22); }, sari, [-43, -7, 82, 44], 3.4, 0.3);
    sekil(c, function (c) { elips(c, -8, 16, 19, 11, -0.25); }, '#ffc21d', [-27, 5, 38, 22], 2.6, 0.2);
    cizgi(c, [-22, 18, -6, 20], 'rgba(150,90,0,.35)', 1.5);
    sekil(c, function (c) { elips(c, 46, -7, 13, 6.5, 0.1); }, '#ff9330', [33, -14, 26, 14], 2.8, 0.35);
    cizgi(c, [34, -6, 56, -5], 'rgba(120,40,0,.6)', 1.6);
    sekil(c, function (c) { c.arc(20, -13, 22, 0, PI * 2); }, sari, [-2, -35, 44, 44], 3.4, 0.35);
    nokta(c, 31, -3, 5.5, 'rgba(255,120,130,.6)');
    nokta(c, 27, -19, 5.2, '#2b1608'); nokta(c, 28.6, -21, 1.9, '#fff'); nokta(c, 26, -16.6, 0.9, '#fff');
    cizgi(c, [22, -28, 31, -27], K, 2);
    parla(c, 11, -26, 6, 3, -0.7, 0.8); parla(c, -24, 8, 11, 2.4, -0.15, 0.55);
  };

  CIZ.kup = function (c) {
    var yol = function (c) { rr(c, -32, -32, 64, 64, 18); };
    sekil(c, yol, '#ff9a88', [-32, -32, 64, 64], 3.4, 0.3);
    c.save(); c.beginPath(); yol(c); c.clip();
    c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(-32, 14, 64, 20);
    c.restore();
    c.beginPath(); yildiz(c, 0, 0, 17, 7.5, 5, 0); c.fillStyle = '#ffe36a'; c.fill(); kontur(c, 2.6);
    parla(c, -4, -5, 4, 2, -0.5, 0.8);
    nokta(c, -24, 24, 3, 'rgba(255,255,255,.6)'); nokta(c, 24, 24, 3, 'rgba(255,255,255,.6)');
  };

  CIZ.sandik = function (c) {
    var kapak = function (c) { c.moveTo(-46, -4); c.lineTo(-46, -16); c.bezierCurveTo(-46, -42, 46, -42, 46, -16); c.lineTo(46, -4); c.closePath(); };
    var altin = '#ffd23f';
    sekil(c, function (c) { rr(c, -46, -4, 92, 40, 14); }, '#4fa8f0', [-46, -4, 92, 40], 3.4, 0.25);
    sekil(c, kapak, '#7cc4ff', [-46, -36, 92, 32], 3.4, 0.3);
    c.save(); c.beginPath(); rr(c, -46, -4, 92, 40, 14); c.clip(); cizgi(c, [-46, 14, 46, 14], 'rgba(43,74,107,.35)', 1.8); c.restore();
    var bant = function (x) { sekil(c, function (c) { rr(c, x - 6, -35, 12, 71, 3); }, altin, [x - 6, -35, 12, 71], 2.8, 0.35); };
    c.save(); c.beginPath(); kapak(c); rr(c, -46, -4, 92, 40, 14); c.clip(); bant(-30); bant(30); c.restore();
    c.beginPath(); kapak(c); kontur(c, 3.4); c.beginPath(); rr(c, -46, -4, 92, 40, 14); kontur(c, 3.4);
    cizgi(c, [-46, -4, 46, -4], K, 3);
    sekil(c, function (c) { rr(c, -9, -10, 18, 20, 4); }, altin, [-9, -10, 18, 20], 2.8, 0.4);
    nokta(c, 0, -2, 2.6, K); cizgi(c, [0, -2, 0, 4], K, 2.4);
    parla(c, -20, -27, 15, 4.5, -0.15, 0.85);
  };

  var AGR = { 1: ['#6fdc86', 56], 2: ['#5eb2f5', 64], 5: ['#ff6b63', 80] };
  function agirlikCiz(n) {
    return function (c) {
      var a = AGR[n], w = a[1], h = a[1], renk = a[0], x = -w / 2, y = -h / 2;
      var halka = function (c) { c.moveTo(-12, y + 2); c.bezierCurveTo(-12, y - 14, 12, y - 14, 12, y + 2); };
      c.beginPath(); halka(c); c.strokeStyle = K; c.lineWidth = 9; c.lineCap = 'round'; c.stroke();
      c.beginPath(); halka(c); c.strokeStyle = '#9aa5b3'; c.lineWidth = 4.6; c.stroke();
      var yol = function (c) { rr(c, x, y, w, h, 20, 10); };
      sekil(c, yol, renk, [x, y, w, h], 3.4, 0.32);
      c.save(); c.beginPath(); yol(c); c.clip(); c.fillStyle = 'rgba(40,20,10,.22)'; c.fillRect(x, y + h - 9, w, 9); c.restore();
      c.beginPath(); c.arc(0, 2, w * 0.3, 0, PI * 2); c.fillStyle = '#fffaf0'; c.fill(); kontur(c, 2.6);
      c.fillStyle = '#2b4a6b'; c.font = 'bold ' + Math.round(w * 0.42) + 'px "Arial Rounded MT Bold", Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(String(n), 0, 4);
      parla(c, x + 12, y + 12, 8, 3.4, -0.7, 0.6);
    };
  }
  CIZ.agirlik_1 = agirlikCiz(1); CIZ.agirlik_2 = agirlikCiz(2); CIZ.agirlik_5 = agirlikCiz(5);

  CIZ.balon = function (c) {
    var ip = function (c) { c.moveTo(0, 40); c.bezierCurveTo(-10, 54, 10, 66, 0, 80); c.bezierCurveTo(-6, 90, 4, 98, 0, 104); };
    c.beginPath(); ip(c); c.strokeStyle = 'rgba(120,90,60,.9)'; c.lineWidth = 2.2; c.lineCap = 'round'; c.stroke();
    sekil(c, function (c) { c.moveTo(-5, 40); c.lineTo(5, 40); c.lineTo(0, 33); c.closePath(); }, '#d63a4a', [-5, 33, 10, 7], 2.4);
    var yol = function (c) { c.moveTo(0, 35); c.bezierCurveTo(-30, 28, -36, -4, -30, -18); c.bezierCurveTo(-24, -42, 24, -42, 30, -18); c.bezierCurveTo(36, -4, 30, 28, 0, 35); c.closePath(); };
    c.beginPath(); yol(c); var g = c.createRadialGradient(-10, -16, 3, 0, 0, 40); g.addColorStop(0, '#ff8a96'); g.addColorStop(.6, '#ef4b5a'); g.addColorStop(1, '#c42a42'); c.fillStyle = g; c.fill(); kontur(c, 3.2);
    parla(c, -13, -17, 6, 11, 0.4, 0.75); parla(c, -7, -30, 3, 1.8, 0.3, 0.7);
  };

  CIZ.kizak = function (c) {
    var rayYol = function (c) { c.moveTo(-60, 13); c.lineTo(48, 13); c.quadraticCurveTo(66, 13, 66, -5); };
    c.beginPath(); rayYol(c); c.strokeStyle = K; c.lineWidth = 9; c.lineCap = 'round'; c.stroke();
    c.beginPath(); rayYol(c); c.strokeStyle = '#c7d0da'; c.lineWidth = 4.6; c.stroke();
    sekil(c, function (c) { rr(c, -38, 0, 9, 13, 2); }, '#9a5a2a', [-38, 0, 9, 13], 2.6);
    sekil(c, function (c) { rr(c, 30, 0, 9, 13, 2); }, '#9a5a2a', [30, 0, 9, 13], 2.6);
    sekil(c, function (c) { rr(c, -62, -14, 124, 17, 7); }, '#ff7a68', [-62, -14, 124, 17], 3.4, 0.35);
    c.save(); c.beginPath(); rr(c, -62, -14, 124, 17, 7); c.clip();
    c.fillStyle = 'rgba(255,240,200,.85)'; for (var i = -50; i < 56; i += 24) c.fillRect(i, -14, 11, 17);
    c.restore(); c.beginPath(); rr(c, -62, -14, 124, 17, 7); kontur(c, 3.4);
    parla(c, -30, -10, 16, 1.8, 0, 0.6); cizgi(c, [-18, 11, 30, 11], 'rgba(255,255,255,.7)', 1.2);
  };

  CIZ.kutu = function (c) {
    var yol = function (c) { rr(c, -36, -31, 72, 62, 15); };
    sekil(c, yol, '#7fd8b4', [-36, -31, 72, 62], 3.4, 0.3);
    c.save(); c.beginPath(); yol(c); c.clip();
    c.fillStyle = 'rgba(20,110,90,.18)'; c.fillRect(-36, -31, 72, 15);
    c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(-8, -31, 16, 62);
    c.fillStyle = 'rgba(40,140,110,.25)'; c.fillRect(-8, -31, 16, 15);
    c.restore();
    cizgi(c, [-36, -16, 36, -16], 'rgba(43,74,107,.4)', 2); cizgi(c, [-8, -31, -8, 31], 'rgba(43,74,107,.35)', 1.6); cizgi(c, [8, -31, 8, 31], 'rgba(43,74,107,.35)', 1.6);
    c.beginPath(); c.ellipse(-22, 12, 8, 4, 0, 0, PI * 2); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill();
    c.beginPath(); yol(c); kontur(c, 3.4);
    parla(c, -25, -22, 8, 3.4, -0.4, 0.85);
  };

  CIZ.miknatis = function (c) {
    c.translate(0, 9);
    var yay = function (c) { c.moveTo(-29, 10); c.lineTo(-29, 0); c.arc(0, 0, 29, PI, 2 * PI); c.lineTo(29, 10); };
    c.beginPath(); yay(c); c.strokeStyle = K; c.lineWidth = 28; c.lineCap = 'butt'; c.lineJoin = 'round'; c.stroke();
    c.beginPath(); yay(c); c.strokeStyle = '#e8383d'; c.lineWidth = 22; c.stroke();
    c.beginPath(); c.moveTo(-29, 0); c.arc(0, 0, 33, PI, 2 * PI); c.moveTo(29, 0); c.lineTo(29, 0); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 4; c.stroke();
    [[-40, 'l'], [18, 'r']].forEach(function (a) {
      sekil(c, function (c) { rr(c, a[0], 8, 22, 15, 3); }, '#cfd7e0', [a[0], 8, 22, 15], 3, 0.5);
      cizgi(c, [a[0] + 4, 12, a[0] + 18, 12], 'rgba(255,255,255,.9)', 1.5);
    });
    cizgi(c, [-40, 8, -18, 8], K, 2.6); cizgi(c, [18, 8, 40, 8], K, 2.6);
  };

  CIZ.ayna = function (c) {
    // tombul mercan çerçeve (fizik 104x18; çizim biraz taşar, pad var)
    sekil(c, function (c) { rr(c, -52, -12, 104, 24, 11); }, '#ff8a7a', [-52, -12, 104, 24], 3.2, 0.4);
    var yol = function (c) { rr(c, -44, -6, 88, 12, 6); };
    c.beginPath(); yol(c); var g = c.createLinearGradient(0, -6, 0, 6); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#bfe6f8'); c.fillStyle = g; c.fill();
    c.save(); c.beginPath(); yol(c); c.clip(); c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.moveTo(-30, 7); c.lineTo(-14, 7); c.lineTo(-4, -7); c.lineTo(-20, -7); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(4, 7); c.lineTo(10, 7); c.lineTo(20, -7); c.lineTo(14, -7); c.closePath(); c.fill(); c.restore();
    c.beginPath(); yol(c); kontur(c, 1.6);
  };

  CIZ.buz_kup = function (c) {
    var yol = function (c) { rr(c, -32, -32, 64, 64, 20); };
    c.beginPath(); yol(c); c.fillStyle = 'rgba(190,236,255,.88)'; c.fill();
    c.save(); c.beginPath(); yol(c); c.clip();
    var g = c.createLinearGradient(-32, -32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(.5, 'rgba(255,255,255,.05)'); g.addColorStop(1, 'rgba(90,170,230,.5)'); c.fillStyle = g; c.fillRect(-34, -34, 68, 68);
    cizgi(c, [-32, 14, -6, -32], 'rgba(255,255,255,.45)', 2); cizgi(c, [-10, 32, 32, -14], 'rgba(255,255,255,.4)', 2); cizgi(c, [-22, 8, 14, 2], 'rgba(110,180,230,.5)', 1.5);
    c.restore();
    c.beginPath(); yol(c); kontur(c, 3.4);
    c.beginPath(); yildiz(c, -15, -15, 7, 2, 4, 0); c.fillStyle = '#fff'; c.fill();
    parla(c, 18, 20, 3, 1.6, 0.6, 0.7);
  };

  CIZ.kum_torbasi = function (c) {
    var yol = function (c) { c.moveTo(-15, -26); c.bezierCurveTo(-42, -8, -46, 30, -30, 32); c.lineTo(30, 32); c.bezierCurveTo(46, 30, 42, -8, 15, -26); c.closePath(); };
    sekil(c, function (c) { c.moveTo(-16, -23); c.quadraticCurveTo(-26, -34, -8, -31); c.quadraticCurveTo(0, -36, 8, -31); c.quadraticCurveTo(26, -34, 16, -23); c.closePath(); }, '#9b86f0', [-24, -34, 48, 12], 2.8);
    sekil(c, yol, '#c3b3ff', [-44, -26, 88, 58], 3.4, 0.3);
    c.save(); c.beginPath(); yol(c); c.clip();
    var R = rnd(8); for (var i = 0; i < 26; i++) nokta(c, -38 + R() * 76, -10 + R() * 40, 1 + R() * 1.2, 'rgba(255,255,255,.55)');
    c.restore();
    sekil(c, function (c) { rr(c, -17, -26, 34, 8, 4); }, '#ff8a7a', [-17, -26, 34, 8], 2.8);
    c.setLineDash([4, 4]); cizgi(c, [-28, 20, 28, 20], 'rgba(255,255,255,.8)', 2); c.setLineDash([]);
    parla(c, -22, -2, 8, 14, 0.3, 0.8);
  };

  CIZ.kalas = function (c) {
    var yol = function (c) { rr(c, -90, -10, 180, 20, 10); };
    sekil(c, yol, '#6fe3d8', [-90, -10, 180, 20], 3.4, 0.35);
    c.save(); c.beginPath(); yol(c); c.clip();
    var R = rnd(31); for (var i = 0; i < 9; i++) { var y = -6 + R() * 12, x = -86 + R() * 150; cizgi(c, [x, y, x + 20 + R() * 40, y], 'rgba(255,255,255,.4)', 1.8); }
    c.restore();
    [-76, 76].forEach(function (x) { nokta(c, x, 0, 3, '#ffd23f'); parla(c, x - 0.8, -0.8, 1.1, 1.1, 0, 0.9); });
    parla(c, -30, -5, 42, 2.4, 0, 0.8);
  };

  // ---------- katalog ----------
  function kutuBoy(w, h) { return { w: w, h: h }; }
  var T = {};
  function tip(ad, ozel) {
    var t = { ad: ad, yogunluk: 1, metal: false, agirlik: 1, kaygan: 0.3, hafif: false, sekil: 'kutu', boy: kutuBoy(40, 40),
      ciz: CIZ[ad], pad: [12, 12, 12, 12], surtunmeHava: 0.01, sekme: 0.1, miknatisli: false };
    for (var k in ozel) t[k] = ozel[k];
    T[ad] = t; return t;
  }
  tip('tas', { yogunluk: 2.6, agirlik: 5, kaygan: 0.1, sekil: 'cokgen', boy: { r: 34 }, sekme: 0.05 });
  tip('mantar', { yogunluk: 0.24, agirlik: 1, boy: kutuBoy(40, 58), kose: 8 });
  tip('elma', { yogunluk: 0.85, agirlik: 2, sekil: 'daire', boy: { r: 30 }, pad: [12, 12, 20, 12] });
  tip('anahtar', { yogunluk: 7.8, metal: true, agirlik: 1, kaygan: 0.4, boy: kutuBoy(80, 34), kose: 6 });
  tip('tahta_kasik', { yogunluk: 0.6, agirlik: 1, boy: kutuBoy(96, 26), kose: 6 });
  tip('top', { yogunluk: 0.3, agirlik: 1, sekil: 'daire', boy: { r: 30 }, sekme: 0.78 });
  tip('tuy', { yogunluk: 0.05, agirlik: 1, kaygan: 0.2, hafif: true, boy: kutuBoy(76, 18), kose: 6, surtunmeHava: 0.09, pad: [12, 12, 12, 12] });
  tip('demir_bilye', { yogunluk: 7.8, metal: true, agirlik: 2, kaygan: 0.4, sekil: 'daire', boy: { r: 16 }, sekme: 0.3 });
  tip('kagit_kayik', { yogunluk: 0.35, agirlik: 1, hafif: true, boy: kutuBoy(84, 44), kose: 7, surtunmeHava: 0.03 });
  tip('sise', { yogunluk: 0.4, agirlik: 2, kaygan: 0.6, boy: kutuBoy(36, 84), kose: 9, pad: [12, 12, 14, 12] });
  tip('civi', { yogunluk: 7.8, metal: true, agirlik: 1, kaygan: 0.4, boy: kutuBoy(22, 56), kose: 3 });
  tip('dugme', { yogunluk: 1.4, agirlik: 1, sekil: 'daire', boy: { r: 20 } });
  tip('yaprak', { yogunluk: 0.3, agirlik: 1, kaygan: 0.2, hafif: true, boy: kutuBoy(76, 34), kose: 8, surtunmeHava: 0.06 });
  tip('kasik', { yogunluk: 7.8, metal: true, agirlik: 2, kaygan: 0.5, boy: kutuBoy(96, 26), kose: 6 });
  tip('oyuncak_ordek', { yogunluk: 0.3, agirlik: 2, kaygan: 0.5, boy: kutuBoy(84, 72), kose: 20, dikKal: true });
  tip('kup', { yogunluk: 0.6, agirlik: 3, boy: kutuBoy(64, 64), kose: 8 });
  tip('sandik', { yogunluk: 1.2, agirlik: 6, boy: kutuBoy(92, 72), kose: 10 });
  tip('agirlik_1', { yogunluk: 7.8, metal: true, agirlik: 1, boy: kutuBoy(56, 56), kose: 8, pad: [12, 12, 22, 12] });
  tip('agirlik_2', { yogunluk: 7.8, metal: true, agirlik: 2, boy: kutuBoy(64, 64), kose: 8, pad: [12, 12, 22, 12] });
  tip('agirlik_5', { yogunluk: 7.8, metal: true, agirlik: 5, boy: kutuBoy(80, 80), kose: 10, pad: [12, 12, 22, 12] });
  tip('balon', { yogunluk: 0.01, agirlik: 1, hafif: true, sekil: 'daire', boy: { r: 34 }, surtunmeHava: 0.02, sekme: 0.4, pad: [12, 12, 10, 82] });
  tip('kizak', { yogunluk: 0.5, agirlik: 3, kaygan: 0.6, boy: kutuBoy(130, 30), kose: 8 });
  tip('kutu', { yogunluk: 0.25, agirlik: 2, boy: kutuBoy(72, 62), kose: 6 });
  tip('miknatis', { yogunluk: 5, agirlik: 4, miknatisli: true, boy: kutuBoy(80, 62), kose: 6 });
  tip('ayna', { yogunluk: 2.5, agirlik: 3, kaygan: 0.5, boy: kutuBoy(104, 18), kose: 5 });
  tip('buz_kup', { yogunluk: 0.92, agirlik: 4, kaygan: 1, boy: kutuBoy(64, 64), kose: 12 });
  tip('kum_torbasi', { yogunluk: 1.6, agirlik: 6, kaygan: 0, boy: kutuBoy(84, 66), kose: 14 });
  tip('kalas', { yogunluk: 0.6, agirlik: 4, boy: kutuBoy(180, 20), kose: 5 });

  var ADLAR = { tas: 'Taş', mantar: 'Mantar', elma: 'Elma', anahtar: 'Anahtar', tahta_kasik: 'Tahta kaşık', top: 'Top', tuy: 'Tüy', demir_bilye: 'Demir bilye',
    kagit_kayik: 'Kâğıt kayık', sise: 'Şişe', civi: 'Çivi', dugme: 'Düğme', yaprak: 'Yaprak', kasik: 'Kaşık', oyuncak_ordek: 'Oyuncak ördek', kup: 'Küp',
    sandik: 'Sandık', agirlik_1: 'Ağırlık 1', agirlik_2: 'Ağırlık 2', agirlik_5: 'Ağırlık 5', balon: 'Balon', kizak: 'Kızak', kutu: 'Kutu', miknatis: 'Mıknatıs',
    ayna: 'Ayna', buz_kup: 'Buz küp', kum_torbasi: 'Kum torbası', kalas: 'Kalas' };
  for (var an in ADLAR) T[an].ad = ADLAR[an];

  function norm(s) {
    s = String(s == null ? '' : s).replace(/İ/g, 'i').toLowerCase();
    var m = { 'ş': 's', 'ı': 'i', 'ğ': 'g', 'ü': 'u', 'ö': 'o', 'ç': 'c', 'â': 'a', 'î': 'i', 'û': 'u' };
    return s.replace(/[şığüöçâîû]/g, function (ch) { return m[ch]; }).replace(/[\s-]+/g, '_');
  }
  function al(ad) { if (T[ad]) return T[ad]; var n = norm(ad); if (T[n]) return T[n]; if (n === 'agirlik1') return T.agirlik_1; if (n === 'agirlik2') return T.agirlik_2; if (n === 'agirlik5') return T.agirlik_5; return null; }

  // ---------- önbellekli sprite ----------
  var onbellek = {};
  function olc(t) { return t.sekil === 'daire' || t.sekil === 'cokgen' ? [t.boy.r * 2, t.boy.r * 2] : [t.boy.w, t.boy.h]; }
  function sprite(t, s) {
    s = s || 1;
    var key = t.anahtar + '@' + Math.round(s * 20), o = onbellek[key];
    if (o) return o;
    var b = olc(t), pad = t.pad, sc = s * RES;
    while ((b[0] + pad[0] + pad[1]) * sc > 1400 || (b[1] + pad[2] + pad[3]) * sc > 1400) sc *= 0.8;
    var W = Math.ceil((b[0] + pad[0] + pad[1]) * sc), H = Math.ceil((b[1] + pad[2] + pad[3]) * sc);
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var c = cv.getContext('2d');
    c.setTransform(sc, 0, 0, sc, (pad[0] + b[0] / 2) * sc, (pad[2] + b[1] / 2) * sc);
    if (t.anahtar !== 'balon') {   // yumuşak lacivert-şeffaf yer gölgesi
      c.save(); c.fillStyle = 'rgba(43,74,107,0.26)'; c.beginPath();
      c.ellipse(0, b[1] / 2 + 1, Math.max(8, b[0] * 0.44), Math.min(7, 3 + b[1] * 0.06), 0, 0, PI * 2); c.fill(); c.restore();
    }
    try { t.ciz(c, s, 0); } catch (e) { hata(e); }
    o = { cv: cv, ox: (pad[0] + b[0] / 2) * s, oy: (pad[2] + b[1] / 2) * s, k: sc / s, b: b, pad: pad };
    onbellek[key] = o; return o;
  }
  for (var an2 in T) T[an2].anahtar = an2;
  for (var an3 in T) (function (t) { t.ikon = function (ctx, r) { ESYA.ikon(ctx, t.anahtar, r); }; })(T[an3]);

  // ---------- genel API ----------
  var ESYA = {
    TIPLER: T,
    al: al,
    liste: function () { return Object.keys(T); },
    yap: function (O, ad, x, y, opt) {
      opt = opt || {};
      var t = al(ad); if (!t) { MF.hata('esya', 'bilinmeyen tip: ' + ad); t = T.kup; }
      var M = (O && O.M) || global.Matter, B = M.Bodies, s = opt.olcek || 1;
      var yog = opt.yogunluk != null ? opt.yogunluk : t.yogunluk;
      var kay = opt.kaygan != null ? opt.kaygan : t.kaygan;
      var fr = opt.friction != null ? opt.friction : 0.01 + 0.55 * (1 - kay);
      var o = { friction: fr, frictionStatic: Math.max(0.01, fr * 1.3), frictionAir: opt.frictionAir != null ? opt.frictionAir : t.surtunmeHava,
        restitution: opt.sekme != null ? opt.sekme : t.sekme, isStatic: !!opt.statik, angle: opt.aci || 0, slop: 0.05 };
      var g, w, h, area;
      if (t.sekil === 'daire') { g = B.circle(x, y, t.boy.r * s, o, 28); area = PI * t.boy.r * t.boy.r * s * s; }
      else if (t.sekil === 'cokgen') { g = B.polygon(x, y, 7, t.boy.r * s, o); area = g.area; }
      else { w = t.boy.w * s; h = t.boy.h * s; o.chamfer = { radius: Math.min((t.kose || 6) * s, w / 2 - 0.5, h / 2 - 0.5) }; g = B.rectangle(x, y, w, h, o); area = g.area; }
      var dens = yog * 0.001;
      if (/^agirlik_/.test(t.anahtar) && opt.yogunluk == null) dens = t.agirlik * 24.5 / (area || 1);   // kütle ∝ N (1 → 24.5)
      M.Body.setDensity(g, dens);
      if (t.dikKal) M.Body.setInertia(g, Infinity);
      g.esya = t.anahtar; g.yogunluk = yog; g.agirlik = t.agirlik; g.metal = t.metal; g.hafif = t.hafif; g.kaygan = kay; g.olcek = s; g.miknatisli = t.miknatisli;
      g.label = t.anahtar;
      if (opt.vx != null || opt.vy != null) M.Body.setVelocity(g, { x: opt.vx || 0, y: opt.vy || 0 });
      if (opt.ekle !== false && O && O.ekle) O.ekle(g);
      return g;
    },
    ciz: function (ctx, g) {
      try {
        var t = al(g.esya); if (!t) return;
        var sp = sprite(t, g.olcek || 1);
        ctx.save(); ctx.translate(g.position.x, g.position.y); ctx.rotate(g.angle);
        ctx.drawImage(sp.cv, -sp.ox, -sp.oy, sp.cv.width / sp.k, sp.cv.height / sp.k);
        ctx.restore();
      } catch (e) { hata(e); }
    },
    cizTip: function (ctx, ad, x, y, aci, olcek) {
      try {
        var t = al(ad); if (!t) return; var s = olcek || 1, sp = sprite(t, s);
        ctx.save(); ctx.translate(x, y); ctx.rotate(aci || 0);
        ctx.drawImage(sp.cv, -sp.ox, -sp.oy, sp.cv.width / sp.k, sp.cv.height / sp.k);
        ctx.restore();
      } catch (e) { hata(e); }
    },
    ikon: function (ctx, ad, r) {
      try {
        var t = al(ad); if (!t) return; var sp = sprite(t, 1), b = sp.b;
        var mx = Math.max(b[0], b[1]), mn = Math.min(b[0], b[1]), ince = mx / mn > 3;
        var f = (r * 1.6) / Math.max(ince ? mx * 0.66 : mx, 40); if (f > 1.9) f = 1.9;
        ctx.save(); if (ince) ctx.rotate(-0.42); ctx.scale(f, ince ? f * 1.45 : f);
        ctx.drawImage(sp.cv, -sp.ox, -sp.oy, sp.cv.width / sp.k, sp.cv.height / sp.k);
        ctx.restore();
      } catch (e) { hata(e); }
    },
    sprite: function (ad, s) { var t = al(ad); return t ? sprite(t, s || 1) : null; }
  };
  global.ESYA = ESYA;
})(window);
