/* Keşif Treni — EFEKT: yumuşak parçacıklar (Mucit Feza'dan uyarlandı). Sözleşme: SPEC.md (EKLER)
   EFEKT.yap(tur, x, y, opt)  tur: plop(su), tekerlek/selale/zipzip/renk (8. tur ada imzaları), kabarcik, toz, kar, pirilti, isik, yaprak, tuy, hoppala, konfeti, kazan, final
   EFEKT.guncelle(dt) · EFEKT.ciz(ctx) sahne uzayı · EFEKT.cizEkran(ctx, ew, eh) ekran uzayı · EFEKT.sifirla() · EFEKT.sayi()
   Kurallar: sahne ≤ 200, ekran ≤ 150 parçacık; kare başına rastgele yok (tohumlu); yanıp sönme/sarsıntı yok (hepsi yumuşak girer/çıkar). */
(function (global) {
  'use strict';
  var TAU = Math.PI * 2;
  var SAHNE_SINIR = 200, EKRAN_SINIR = 150;
  var sahneP = [], ekranP = [];
  var sayac = 0, sonEw = 1024, sonEh = 768;
  var finalT = -1, finalPlan = [], guncelAktif = 0, sonSaat = 0;

  function hata(e) { try { global.MF && MF.hata && MF.hata('efekt', e); } catch (x) {} }
  function rnd(s) { s = (s >>> 0) || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function saat() { return (global.performance && performance.now ? performance.now() : Date.now()) / 1000; }
  function smooth(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

  // ---------- önbellek resimleri ----------
  var onb = {};
  function tuval(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function yumusak(renk) {
    var k = 'y' + renk; if (onb[k]) return onb[k];
    var c = tuval(64, 64), g = c.getContext('2d');
    g.fillStyle = renk; g.fillRect(0, 0, 64, 64);
    g.globalCompositeOperation = 'destination-in';
    var m = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(0.45, 'rgba(0,0,0,0.8)'); m.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = m; g.fillRect(0, 0, 64, 64);
    return (onb[k] = c);
  }
  function pirilti(renk) {
    var k = 'p' + renk; if (onb[k]) return onb[k];
    var c = tuval(64, 64), g = c.getContext('2d');
    var gr = g.createRadialGradient(32, 32, 0, 32, 32, 20);
    gr.addColorStop(0, 'rgba(255,255,245,0.9)'); gr.addColorStop(1, 'rgba(255,245,210,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    g.fillStyle = renk; g.beginPath();
    for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4, r = (i % 2 === 0) ? 30 : 6; g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); }
    g.closePath(); g.fill();
    g.fillStyle = '#fffdf2'; g.beginPath(); g.arc(32, 32, 5, 0, TAU); g.fill();
    return (onb[k] = c);
  }

  var PASTEL = ['#ffc8dd', '#bde0fe', '#ffe8a3', '#cdeac0', '#e2cfff', '#ffd6a5', '#a8e6cf'];
  var KONFETI = ['#ff6b8b', '#ffd166', '#5ec8e5', '#7bd88f', '#b58cff', '#ff9f5a'];
  var HAVAI = ['#ff7a9c', '#ffd166', '#6fd3ff', '#8be28f', '#c39bff', '#ffa65c'];
  var YAPRAK = ['#8cc152', '#6bb04a', '#e8a33d', '#d9783a', '#a8d56a'];

  var OL = 1;   // 2. deniz imzaları sahnede (ölçek ~0,6) okunsun diye büyütülür
  // ---------- parçacık ekleme ----------
  function ekle(liste, sinir, p, oncelik) {
    if (liste.length >= sinir) {
      if (!oncelik) return null;
      liste.shift();                // önemli efekt: en eskisini yumuşakça yerinden et
    }
    if (OL !== 1) { p.s0 *= OL; p.s1 *= OL; if (p.lw) p.lw *= OL; if (p.sal) p.sal *= OL; if (p.h) p.h *= OL; }
    p.t = 0; p.rot = p.rot || 0; p.vr = p.vr || 0; p.sur = p.sur || 0; p.g = p.g || 0;
    p.giris = p.giris == null ? 0.08 : p.giris; p.cikis = p.cikis == null ? 0.4 : p.cikis;
    p.a = p.a == null ? 1 : p.a; p.ph = p.ph || 0;
    liste.push(p); return p;
  }

  var YAP = {};
  YAP.plop = function (L, S, x, y, R, o) {
    var k = o.boyut || 1;
    ekle(L, S, { k: 'halka', x: x, y: y, s0: 10 * k, s1: 70 * k, omur: 0.95, renk: 'rgba(255,255,255,1)', lw: 4 * k, giris: 0.04, cikis: 0.7 });
    ekle(L, S, { k: 'halka', x: x, y: y, s0: 4 * k, s1: 105 * k, omur: 1.25, renk: 'rgba(170,225,245,1)', lw: 3 * k, giris: 0.1, cikis: 0.7, gecik: 0.14 });
    ekle(L, S, { k: 'halka', x: x, y: y, s0: 2 * k, s1: 135 * k, omur: 1.5, renk: 'rgba(255,255,255,1)', lw: 2 * k, giris: 0.12, cikis: 0.75, gecik: 0.3, a: 0.8 });
    var n = Math.round((o.adet || 11) * (o.az ? 0.5 : 1));
    for (var i = 0; i < n; i++) {
      var a = -Math.PI / 2 + (R() - 0.5) * 1.9, v = (150 + R() * 230) * k;
      ekle(L, S, { k: 'damla', x: x + (R() - 0.5) * 24 * k, y: y, vx: Math.cos(a) * v * 0.7, vy: Math.sin(a) * v, g: 820, s0: (5 + R() * 6) * k, s1: (3 + R() * 3) * k, omur: 0.8 + R() * 0.4, renk: R() < 0.5 ? '#bfe9fb' : '#e6f7ff', giris: 0.03, cikis: 0.35 });
    }
    var kb = o.kabarcik === false ? 0 : 4;
    for (var j = 0; j < kb; j++) ekle(L, S, { k: 'kabarcik', x: x + (R() - 0.5) * 40 * k, y: y + 6, vx: 0, vy: -(30 + R() * 30), s0: (5 + R() * 6) * k, s1: (6 + R() * 6) * k, omur: 1.3 + R() * 0.8, ph: R() * TAU, sal: 10 + R() * 8, giris: 0.2, cikis: 0.5, gecik: 0.1 + R() * 0.3 });
  };
  YAP.su = YAP.plop;
  YAP.kabarcik = function (L, S, x, y, R, o) {
    var n = o.adet || 6;
    for (var i = 0; i < n; i++) ekle(L, S, { k: 'kabarcik', x: x + (R() - 0.5) * (o.yay || 50), y: y + (R() - 0.5) * 20, vx: 0, vy: -(35 + R() * 45), s0: 5 + R() * 9, s1: 7 + R() * 9, omur: 1.4 + R() * 1.1, ph: R() * TAU, sal: 8 + R() * 10, giris: 0.25, cikis: 0.5, gecik: R() * 0.5 });
  };
  YAP.toz = function (L, S, x, y, R, o) {
    var n = o.adet || 9, renk = o.renk || '#e9d9bb';
    for (var i = 0; i < n; i++) {
      var d = R() < 0.5 ? -1 : 1;
      ekle(L, S, { k: 'daire', x: x + (R() - 0.5) * 40, y: y - R() * 8, vx: d * (25 + R() * 60), vy: -(8 + R() * 36), sur: 1.6, s0: 9 + R() * 8, s1: 26 + R() * 14, omur: 0.8 + R() * 0.5, renk: renk, a: 0.42, giris: 0.12, cikis: 0.7 });
    }
  };
  YAP.kar = function (L, S, x, y, R, o) {
    var n = o.adet || 12;
    for (var i = 0; i < n; i++) {
      var a = R() * TAU, v = 30 + R() * 90;
      ekle(L, S, { k: 'daire', x: x + (R() - 0.5) * 30, y: y + (R() - 0.5) * 10, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.5 - 50, g: 140, sur: 1.2, s0: 4 + R() * 5, s1: 3 + R() * 3, omur: 1.0 + R() * 0.8, renk: '#ffffff', a: 0.85, giris: 0.1, cikis: 0.6 });
    }
  };
  YAP.pirilti = function (L, S, x, y, R, o) {
    var n = o.adet || 8, yay = o.yay || 60;
    for (var i = 0; i < n; i++) {
      var a = R() * TAU, d = R() * yay;
      ekle(L, S, { k: 'pirilti', x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, vx: (R() - 0.5) * 20, vy: -(6 + R() * 22), s0: 8 + R() * 10, s1: 10 + R() * 10, omur: 0.9 + R() * 0.7, renk: o.renk || (R() < 0.5 ? '#ffe27a' : '#fff4b8'), rot: R() * 1.5, vr: (R() - 0.5) * 1.2, gecik: R() * 0.45, giris: 0.3, cikis: 0.5 });
    }
  };
  YAP.yildiz = YAP.pirilti; YAP.kivilcim = YAP.pirilti;
  YAP.isik = function (L, S, x, y, R, o) {
    var r = o.r || 80;
    ekle(L, S, { k: 'daire', x: x, y: y, s0: r * 0.6, s1: r * 1.1, omur: o.omur || 1.6, renk: o.renk || '#fff3b0', a: 0.55, giris: 0.35, cikis: 0.55 }, true);
    var n = o.adet == null ? 3 : o.adet;
    for (var i = 0; i < n; i++) ekle(L, S, { k: 'pirilti', x: x + (R() - 0.5) * r, y: y + (R() - 0.5) * r, s0: 8 + R() * 8, s1: 14 + R() * 6, omur: 1.2 + R() * 0.4, renk: '#fff2a8', rot: R(), vr: 0.4, gecik: R() * 0.3, giris: 0.35, cikis: 0.5 });
  };
  YAP.yaprak = function (L, S, x, y, R, o) {
    var n = o.adet || 5;
    for (var i = 0; i < n; i++) {
      ekle(L, S, { k: 'yaprak', x: x + (R() - 0.5) * (o.yay || 60), y: y + (R() - 0.5) * 30, vx: (o.yon == null ? 1 : o.yon) * (40 + R() * 90), vy: -(10 + R() * 50), g: 70, sur: 0.9, s0: 9 + R() * 6, s1: 9 + R() * 6, omur: 1.6 + R() * 1.0, renk: YAPRAK[(R() * YAPRAK.length) | 0], rot: R() * TAU, vr: (R() - 0.5) * 2.5, ph: R() * TAU, sal: 18 + R() * 20, giris: 0.12, cikis: 0.55 });
    }
  };
  YAP.tuy = function (L, S, x, y, R, o) {
    var n = o.adet || 5;
    for (var i = 0; i < n; i++) {
      ekle(L, S, { k: 'tuy', x: x + (R() - 0.5) * (o.yay || 50), y: y + (R() - 0.5) * 20, vx: (o.yon == null ? 1 : o.yon) * (30 + R() * 70), vy: -(15 + R() * 40), g: 28, sur: 1.0, s0: 12 + R() * 6, s1: 12 + R() * 6, omur: 1.8 + R() * 1.0, renk: o.renk || '#fffaf0', rot: R() * TAU, vr: (R() - 0.5) * 1.6, ph: R() * TAU, sal: 22 + R() * 22, giris: 0.12, cikis: 0.6 });
    }
  };
  YAP.hoppala = function (L, S, x, y, R, o) {
    for (var i = 0; i < 5; i++) {
      var a = -Math.PI / 2 + (i - 2) * 0.5 + (R() - 0.5) * 0.3;
      ekle(L, S, { k: 'daire', x: x + Math.cos(a) * 14, y: y - 10, vx: Math.cos(a) * 70, vy: Math.sin(a) * 60, sur: 1.8, s0: 16, s1: 46 + R() * 12, omur: 1.0 + R() * 0.2, renk: PASTEL[(i + 1) % PASTEL.length], a: 0.62, giris: 0.18, cikis: 0.65 }, true);
    }
    ekle(L, S, { k: 'daire', x: x, y: y - 6, s0: 24, s1: 70, omur: 1.1, renk: '#fff6dc', a: 0.6, giris: 0.15, cikis: 0.7 }, true);
    for (var j = 0; j < 4; j++) ekle(L, S, { k: 'pirilti', x: x + (R() - 0.5) * 80, y: y - 20 - R() * 40, vy: -20, s0: 8 + R() * 6, s1: 12, omur: 1.0 + R() * 0.4, renk: '#ffe9a8', rot: R(), vr: 0.5, gecik: 0.1 + R() * 0.3, giris: 0.3, cikis: 0.5 });
  };
  YAP.konfeti = function (L, S, x, y, R, o) {
    var n = o.adet || 24;
    for (var i = 0; i < n; i++) {
      var a = -Math.PI / 2 + (R() - 0.5) * (o.yay || 2.4), v = (o.hiz || 330) * (0.35 + R() * 0.65);
      ekle(L, S, { k: 'konfeti', x: x + (R() - 0.5) * 30, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 460, sur: 1.5, s0: 8 + R() * 5, s1: 8, omur: 1.7 + R() * 1.0, renk: KONFETI[(R() * KONFETI.length) | 0], rot: R() * TAU, vr: (R() - 0.5) * 6, ph: R() * TAU, giris: 0.05, cikis: 0.5 });
    }
  };
  YAP.kazan = function (L, S, x, y, R, o) {
    var r = o.r || 220;
    ekle(L, S, { k: 'isinlar', x: x, y: y, s0: r * 0.4, s1: r, omur: 2.4, n: 12, rot: R() * 1, vr: 0.18, renk: '#fff0a0', a: 0.55, giris: 0.5, cikis: 0.8 }, true);
    ekle(L, S, { k: 'daire', x: x, y: y, s0: r * 0.25, s1: r * 0.6, omur: 2.0, renk: '#fff6c8', a: 0.7, giris: 0.4, cikis: 0.7 }, true);
    YAP.pirilti(L, S, x, y, R, { adet: 10, yay: r * 0.7 });
    YAP.konfeti(L, S, x, y, R, { adet: 22 });
  };
  function havaiPatla(L, S, x, y, R, renk, sc) {
    ekle(L, S, { k: 'daire', x: x, y: y, s0: 20 * sc, s1: 90 * sc, omur: 0.8, renk: renk, a: 0.45, giris: 0.06, cikis: 0.8 }, true);
    var n = 22;
    for (var i = 0; i < n; i++) {
      var a = i / n * TAU + R() * 0.2, v = (170 + R() * 110) * sc;
      ekle(L, S, { k: 'kivilcim', x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 150 * sc, sur: 1.7, s0: 5 * sc, s1: 2.5 * sc, omur: 1.3 + R() * 0.4, renk: renk, giris: 0.04, cikis: 0.7 }, true);
    }
    ekle(L, S, { k: 'pirilti', x: x, y: y, s0: 16 * sc, s1: 30 * sc, omur: 0.9, renk: '#fff4b8', giris: 0.2, cikis: 0.6 }, true);
  }
  YAP.havai = function (L, S, x, y, R, o) { havaiPatla(L, S, x, y, R, o.renk || HAVAI[0], o.olcek || 1); };
  YAP.final = function (L, S, x, y, R, o) {      // ekran uzayında; 5 sn'de yumuşakça söner
    finalT = 0; finalPlan = [];
    var r = rnd(97);
    for (var i = 0; i < 11; i++) finalPlan.push({ t: 0.1 + i * 0.3, fx: 0.15 + r() * 0.7, fy: 0.14 + r() * 0.36, renk: HAVAI[i % HAVAI.length], yap: false });
    for (var j = 0; j < 4; j++) finalPlan.push({ t: 0.3 + j * 0.9, fx: 0.2 + 0.2 * j, fy: -0.02, konfeti: true, yap: false });
  };

  try {                                   // ilk karede takılma olmasın: resimleri önceden hazırla
    PASTEL.concat(['#ffffff', '#e9d9bb', '#fff3b0', '#fff6dc', '#fff6c8', '#fff4b8']).forEach(function (r) { yumusak(r); });
    ['#ffe27a', '#fff4b8', '#fff2a8', '#ffe9a8'].forEach(pirilti);
  } catch (e) { hata(e); }


  // ---------- Keşif Treni: kalp + ada imza efektleri ----------
  var PEMBE = ['#ff7a9c', '#ff9fb5', '#ff6b8b', '#ffb3c6'];
  YAP.kalp = function (L, S, x, y, R, o) {
    var n = o.adet || 3;
    for (var i = 0; i < n; i++) ekle(L, S, { k: 'kalp', x: x + (R() - 0.5) * (o.yay || 70), y: y + (R() - 0.5) * 20, vx: (R() - 0.5) * 30, vy: -(55 + R() * 60), sur: 0.5, s0: 9 + R() * 5, s1: 13 + R() * 5, omur: 1.2 + R() * 0.6, renk: PEMBE[(R() * PEMBE.length) | 0], ph: R() * TAU, sal: 12 + R() * 10, giris: 0.2, cikis: 0.5, gecik: R() * 0.25 });
  };
  // göl: kabarcıklar + küçük sıçrama
  YAP.gol = function (L, S, x, y, R, o) {
    YAP.plop(L, S, x, y, R, { boyut: (o.boyut || 1) * 0.75, adet: 7, kabarcik: false });
    YAP.kabarcik(L, S, x, y, R, { adet: o.adet || 7, yay: 70 });
  };
  // terazi: konfeti şeritleri
  YAP.terazi = function (L, S, x, y, R, o) {
    var n = o.adet || 16;
    for (var i = 0; i < n; i++) {
      var a = -Math.PI / 2 + (R() - 0.5) * (o.yay || 2.2), v = (o.hiz || 300) * (0.4 + R() * 0.6);
      ekle(L, S, { k: 'serit', x: x + (R() - 0.5) * 30, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 380, sur: 1.5, s0: 14 + R() * 8, s1: 14, omur: 1.8 + R() * 0.9, renk: KONFETI[(R() * KONFETI.length) | 0], rot: R() * TAU, vr: (R() - 0.5) * 2.2, ph: R() * TAU, giris: 0.05, cikis: 0.5 });
    }
  };
  // maden: kristal pırıltısı
  var KRISTAL = ['#c9b6ff', '#9fe8ff', '#ffe27a', '#b6f5d8', '#ffc2e6'];
  YAP.maden = function (L, S, x, y, R, o) {
    var n = o.adet || 7, yay = o.yay || 70;
    for (var i = 0; i < n; i++) {
      var a = R() * TAU, d = R() * yay;
      ekle(L, S, { k: 'kristal', x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * 0.7, vx: (R() - 0.5) * 30, vy: -(10 + R() * 40), sur: 0.4, s0: 6 + R() * 6, s1: 8 + R() * 6, omur: 1.1 + R() * 0.8, renk: KRISTAL[(R() * KRISTAL.length) | 0], rot: (R() - 0.5) * 0.8, vr: (R() - 0.5) * 0.8, giris: 0.25, cikis: 0.5, gecik: R() * 0.3 });
    }
    YAP.pirilti(L, S, x, y, R, { adet: 4, yay: yay, renk: '#e9deff' });
  };
  // dağ: kar tozu + kar taneleri
  YAP.dag = function (L, S, x, y, R, o) {
    YAP.kar(L, S, x, y, R, { adet: Math.round((o.adet || 14) * 0.7) });
    for (var i = 0; i < 4; i++) ekle(L, S, { k: 'kartane', x: x + (R() - 0.5) * 70, y: y - R() * 20, vx: (R() - 0.5) * 30, vy: -(10 + R() * 30), g: 45, sur: 0.8, s0: 7 + R() * 4, s1: 8, omur: 1.6 + R() * 0.8, rot: R() * TAU, vr: (R() - 0.5) * 1.2, ph: R() * TAU, sal: 14, giris: 0.2, cikis: 0.5, gecik: R() * 0.3 });
  };
  // fener: ışık zerreleri
  YAP.fener = function (L, S, x, y, R, o) {
    var n = o.adet || 9;
    for (var i = 0; i < n; i++) ekle(L, S, { k: 'daire', x: x + (R() - 0.5) * (o.yay || 80), y: y + (R() - 0.5) * 40, vx: (R() - 0.5) * 18, vy: -(12 + R() * 28), sur: 0.3, s0: 4 + R() * 7, s1: 3 + R() * 4, omur: 1.6 + R() * 1.0, renk: R() < 0.5 ? '#fff3b0' : '#ffd98a', a: 0.9, ph: R() * TAU, sal: 10 + R() * 10, giris: 0.4, cikis: 0.5, gecik: R() * 0.5 });
    YAP.isik(L, S, x, y, R, { r: (o.r || 60), adet: 0, omur: 1.4 });
  };
  // tepe: yapraklar + uçurtma kurdelesi
  var KURDELE = ['#ff6b8b', '#ffd166', '#5ec8e5', '#b58cff', '#7bd88f'];
  YAP.tepe = function (L, S, x, y, R, o) {
    var yon = o.yon == null ? 1 : o.yon;
    YAP.yaprak(L, S, x, y, R, { adet: o.adet || 4, yon: yon, yay: 50 });
    for (var i = 0; i < 3; i++) ekle(L, S, { k: 'kurdele', x: x + (R() - 0.5) * 40, y: y + (R() - 0.5) * 20, vx: yon * (60 + R() * 70), vy: -(20 + R() * 50), g: 14, sur: 0.7, s0: 16 + R() * 6, s1: 18, omur: 1.7 + R() * 0.8, renk: KURDELE[(R() * KURDELE.length) | 0], rot: (R() - 0.5) * 0.8, ph: R() * TAU, sal: 14, giris: 0.15, cikis: 0.55, gecik: R() * 0.2 });
  };

  // ---------- 8. tur: yeni ada imzaları ----------
  var BOYA = ['#ff8fab', '#ffd166', '#6fd3ff', '#8be28f', '#c39bff', '#ffa65c'];
  var TOP = ['#ff8fab', '#ffd166', '#6fd3ff', '#8be28f', '#c39bff'];
  var GOKK = ['#ff8fa3', '#ffb86b', '#ffe08a', '#a8e6a1', '#8fd3ff', '#c1a8ff'];
  // tekerlek: dönen küçük tekerlekler + toz bulutu + "düt" konfeti
  YAP.tekerlek = function (L, S, x, y, R, o) {
    var yon = o.yon == null ? 1 : o.yon, n = o.adet || 3;
    YAP.toz(L, S, x, y + 20, R, { adet: 6, renk: '#f3e3b8' });
    for (var i = 0; i < n; i++) ekle(L, S, { k: 'tekerlek', x: x + (i - (n - 1) / 2) * 34, y: y, vx: yon * (60 + R() * 60), vy: -(40 + R() * 40), g: 90, sur: 0.8, s0: 13 + R() * 5, s1: 15, omur: 1.7 + R() * 0.5, renk: TOP[(R() * TOP.length) | 0], rot: 0, vr: yon * (3 + R() * 2), giris: 0.18, cikis: 0.5, gecik: i * 0.08 });
    for (var j = 0; j < 3; j++) ekle(L, S, { k: 'daire', x: x - yon * (10 + j * 22), y: y + 14, vx: -yon * (20 + R() * 20), vy: -(6 + R() * 8), sur: 1.2, s0: 12, s1: 30 + R() * 8, omur: 1.2 + R() * 0.3, renk: '#f1e4c2', a: 0.4, giris: 0.2, cikis: 0.65, gecik: j * 0.12 });
    YAP.konfeti(L, S, x, y - 10, R, { adet: 10, yay: 1.8, hiz: 260 });
  };
  // şelale: su sıçraması damlaları + küçük gökkuşağı yayı
  YAP.selale = function (L, S, x, y, R, o) {
    var k = o.boyut || 1;
    ekle(L, S, { k: 'gokyay', x: x, y: y - 10 * k, s0: 45 * k, s1: 95 * k, omur: 2.4, giris: 0.4, cikis: 0.5, a: 0.8 });
    ekle(L, S, { k: 'halka', x: x, y: y + 12, s0: 8 * k, s1: 80 * k, omur: 1.1, renk: 'rgba(255,255,255,1)', lw: 3.5 * k, giris: 0.05, cikis: 0.7 });
    var n = o.adet || 12;
    for (var i = 0; i < n; i++) {
      var a = -Math.PI / 2 + (R() - 0.5) * 2.0, v = (130 + R() * 200) * k;
      ekle(L, S, { k: 'damla', x: x + (R() - 0.5) * 30 * k, y: y, vx: Math.cos(a) * v * 0.8, vy: Math.sin(a) * v, g: 760, s0: (4 + R() * 5) * k, s1: (3 + R() * 3) * k, omur: 0.85 + R() * 0.4, renk: R() < 0.5 ? '#aee3fb' : '#e6f7ff', giris: 0.03, cikis: 0.35 });
    }
    YAP.kabarcik(L, S, x, y, R, { adet: 3, yay: 50 });
  };
  // zıpzıp: zıplayan renkli toplar + yaylı halkalar
  YAP.zipzip = function (L, S, x, y, R, o) {
    var n = o.adet || 5;
    for (var i = 0; i < n; i++) ekle(L, S, { k: 'top', x: x + (i - (n - 1) / 2) * 38 + (R() - 0.5) * 10, y: y, vx: (R() - 0.5) * 24, vy: 0, sur: 0.8, s0: 11 + R() * 5, s1: 12, h: 55 + R() * 50, hiz: 4.2 + R() * 1.4, omur: 1.9 + R() * 0.5, renk: TOP[i % TOP.length], ph: R() * 1.5, giris: 0.15, cikis: 0.45, gecik: i * 0.07 });
    for (var j = 0; j < 3; j++) ekle(L, S, { k: 'yayhalka', x: x + (j - 1) * 60, y: y + 10, s0: 20, s1: 24, omur: 1.6 + j * 0.15, renk: PASTEL[(j * 2 + 1) % PASTEL.length], ph: R() * TAU, giris: 0.2, cikis: 0.5, gecik: 0.1 + j * 0.12, a: 0.95 });
    YAP.pirilti(L, S, x, y - 30, R, { adet: 4, yay: 70, renk: '#ffe9f4' });
  };
  // renk: renkli boya damlaları + yıldız yağmuru
  YAP.renk = function (L, S, x, y, R, o) {
    var n = o.adet || 9;
    for (var i = 0; i < n; i++) {
      var a = -Math.PI / 2 + (R() - 0.5) * 2.4, v = 120 + R() * 200;
      ekle(L, S, { k: 'boya', x: x + (R() - 0.5) * 30, y: y, vx: Math.cos(a) * v * 0.8, vy: Math.sin(a) * v, g: 520, sur: 0.6, s0: 7 + R() * 5, s1: 6 + R() * 3, omur: 1.3 + R() * 0.5, renk: BOYA[i % BOYA.length], giris: 0.05, cikis: 0.45, gecik: R() * 0.12 });
    }
    for (var j = 0; j < 9; j++) ekle(L, S, { k: 'pirilti', x: x + (R() - 0.5) * 240, y: y - 150 - R() * 60, vx: (R() - 0.5) * 16, vy: 70 + R() * 70, s0: 8 + R() * 6, s1: 10 + R() * 5, omur: 1.5 + R() * 0.6, renk: ['#ffe27a', '#ffc2e6', '#bfe9fb', '#e2cfff'][j % 4], rot: R(), vr: (R() - 0.5) * 1.2, gecik: R() * 0.6, giris: 0.25, cikis: 0.5 });
  };
  // ---------- 2. deniz (PLAN100): 10 yeni ada imzası — hepsi yumuşak, ≤ ~30 parçacık ----------
  var NOTA = ['#ff8fab', '#ffd166', '#6fd3ff', '#8be28f', '#c39bff'];
  var BALON = ['#ff8a5c', '#ffd166', '#ff8fab', '#ffb86b', '#c39bff'];
  // muzik: yukarı süzülen renkli notalar
  YAP.muzik = function (L, S, x, y, R, o) {
    var n = o.adet || 6;
    for (var i = 0; i < n; i++) ekle(L, S, { k: 'nota', x: x + (i - (n - 1) / 2) * 40 + (R() - 0.5) * 16, y: y, vx: (R() - 0.5) * 16, vy: -(60 + R() * 50), sur: 0.5, s0: 15 + R() * 6, s1: 17, omur: 2.0 + R() * 0.6, renk: NOTA[i % NOTA.length], ph: R() * TAU, sal: 16 + R() * 12, tip: i % 2, giris: 0.2, cikis: 0.5, gecik: i * 0.09 });
    YAP.pirilti(L, S, x, y - 20, R, { adet: 3, yay: 90, renk: '#e6ffe9' });
  };
  // makara: iki çark TERS yöne döner, yavaşça yükselir
  YAP.makara = function (L, S, x, y, R, o) {
    for (var i = 0; i < 2; i++) ekle(L, S, { k: 'tekerlek', x: x + (i ? 26 : -26), y: y, vx: 0, vy: -(46 + R() * 10), sur: 0.4, s0: i ? 14 : 20, s1: i ? 15 : 22, omur: 2.2, renk: i ? '#ffd166' : '#6fd3ff', rot: 0, vr: i ? -3.4 : 2.3, giris: 0.25, cikis: 0.55 });
    for (var j = 0; j < 3; j++) ekle(L, S, { k: 'daire', x: x + (j - 1) * 30, y: y + 28, vx: 0, vy: -20, sur: 0.5, s0: 6, s1: 16, omur: 1.6, renk: '#cfe9ff', a: 0.5, giris: 0.2, cikis: 0.6, gecik: j * 0.15 });
    YAP.pirilti(L, S, x, y - 30, R, { adet: 3, yay: 80, renk: '#e0f1ff' });
  };
  // elek: kum taneleri ince bir akıntı olarak süzülür + minik kum saati
  YAP.elek = function (L, S, x, y, R, o) {
    for (var i = 0; i < 22; i++) ekle(L, S, { k: 'kum', x: x + (R() - 0.5) * 22, y: y - 60 - R() * 20, vx: (R() - 0.5) * 12, vy: 20 + R() * 30, g: 260, s0: 4 + R() * 2.5, s1: 4, omur: 1.5 + R() * 0.6, renk: ['#f2c14e', '#f7d98a', '#e8b04a'][i % 3], giris: 0.1, cikis: 0.5, gecik: i * 0.05 });
    ekle(L, S, { k: 'kumsaati', x: x, y: y - 130, vx: 0, vy: -16, sur: 0.2, s0: 26, s1: 28, omur: 2.6, giris: 0.4, cikis: 0.6 });
    ekle(L, S, { k: 'halka', x: x, y: y + 4, s0: 20, s1: 90, omur: 1.3, renk: 'rgba(247,217,138,1)', lw: 3, giris: 0.08, cikis: 0.7 });
  };
  // buz: yavaşça dönen kar kristalleri
  YAP.buz = function (L, S, x, y, R, o) {
    var n = o.adet || 7;
    for (var i = 0; i < n; i++) ekle(L, S, { k: 'kristalkar', x: x + (R() - 0.5) * 140, y: y - 10 - R() * 30, vx: (R() - 0.5) * 30, vy: -(26 + R() * 34), g: 22, sur: 0.4, s0: 14 + R() * 10, s1: 17 + R() * 6, omur: 2.2 + R() * 0.8, rot: R() * TAU, vr: (R() - 0.5) * 0.9, ph: R() * TAU, sal: 12, renk: i % 2 ? '#ffffff' : '#bfe8ff', giris: 0.25, cikis: 0.55, gecik: R() * 0.4 });
    for (var j = 0; j < 4; j++) ekle(L, S, { k: 'kristal', x: x + (R() - 0.5) * 110, y: y - R() * 20, vx: (R() - 0.5) * 20, vy: -(30 + R() * 30), sur: 0.5, s0: 7 + R() * 3, s1: 8, omur: 1.7, renk: '#c9ecff', rot: (R() - 0.5) * 0.6, giris: 0.2, cikis: 0.5, gecik: R() * 0.3 });
  };
  // tohum: toprakta filiz büyür, yapraklar açılır
  YAP.tohum = function (L, S, x, y, R, o) {
    for (var i = 0; i < 3; i++) ekle(L, S, { k: 'filiz', x: x + (i - 1) * 46, y: y + 10, s0: 10, s1: 54 - Math.abs(i - 1) * 12, omur: 2.4, giris: 0.55, cikis: 0.35, gecik: i * 0.18, ph: i });
    for (var j = 0; j < 5; j++) ekle(L, S, { k: 'yaprak', x: x + (R() - 0.5) * 90, y: y - 20, vx: (R() - 0.5) * 50, vy: -(30 + R() * 40), g: 40, sur: 0.8, s0: 8 + R() * 4, s1: 9, omur: 1.8 + R() * 0.6, renk: YAPRAK[(R() * 5) | 0], rot: R() * TAU, vr: (R() - 0.5) * 2, ph: R() * TAU, sal: 14, giris: 0.15, cikis: 0.5, gecik: 0.4 + R() * 0.4 });
    YAP.toz(L, S, x, y + 14, R, { adet: 3, renk: '#e8d3a8' });
  };
  // elektrik: yumuşak sarı ışık + minik ampuller
  YAP.elektrik = function (L, S, x, y, R, o) {
    ekle(L, S, { k: 'daire', x: x, y: y, s0: 30, s1: 120, omur: 2.2, renk: '#fff0a0', a: 0.6, giris: 0.3, cikis: 0.7 });
    ekle(L, S, { k: 'daire', x: x, y: y, s0: 14, s1: 54, omur: 1.9, renk: '#fffbe0', a: 0.8, giris: 0.25, cikis: 0.7 });
    for (var i = 0; i < 4; i++) ekle(L, S, { k: 'ampul', x: x + (i - 1.5) * 44, y: y, vx: (R() - 0.5) * 10, vy: -(34 + R() * 20), sur: 0.4, s0: 13, s1: 14, omur: 2.0 + R() * 0.4, ph: R() * TAU, sal: 8, giris: 0.3, cikis: 0.55, gecik: i * 0.12 });
    YAP.pirilti(L, S, x, y - 20, R, { adet: 5, yay: 110, renk: '#fff2a8' });
  };
  // pinar: su damlaları düşer, halkalar yukarı doğru genişler
  YAP.pinar = function (L, S, x, y, R, o) {
    for (var i = 0; i < 3; i++) ekle(L, S, { k: 'halka', x: x, y: y - i * 16, s0: 10, s1: 70 + i * 18, omur: 1.6, renk: i % 2 ? 'rgba(255,255,255,1)' : 'rgba(120,225,215,1)', lw: 3.5, giris: 0.08, cikis: 0.7, gecik: i * 0.28 });
    for (var j = 0; j < 7; j++) ekle(L, S, { k: 'boya', x: x + (j - 3) * 26 + (R() - 0.5) * 10, y: y - 190 - R() * 40, vx: 0, vy: 40, g: 520, sur: 0.2, s0: 7 + R() * 3, s1: 7, omur: 0.9 + R() * 0.2, renk: j % 2 ? '#7de3d8' : '#bff3ee', giris: 0.05, cikis: 0.3, gecik: j * 0.1 });
    YAP.pirilti(L, S, x, y - 60, R, { adet: 3, yay: 80, renk: '#dffaf6' });
  };
  // balon: renkli balonlar yukarı süzülür
  YAP.balon = function (L, S, x, y, R, o) {
    var n = o.adet || 5;
    for (var i = 0; i < n; i++) ekle(L, S, { k: 'balon', x: x + (i - (n - 1) / 2) * 42, y: y, vx: (R() - 0.5) * 14, vy: -(70 + R() * 50), sur: 0.35, s0: 20 + R() * 5, s1: 22, omur: 2.5 + R() * 0.6, renk: BALON[i % BALON.length], ph: R() * TAU, sal: 12 + R() * 10, giris: 0.2, cikis: 0.55, gecik: i * 0.1 });
    ekle(L, S, { k: 'daire', x: x, y: y + 6, s0: 20, s1: 90, omur: 1.6, renk: '#ffd9b8', a: 0.5, giris: 0.2, cikis: 0.7 });
  };
  // carpisma: ortadaki top halka bırakır, iki yana toplar yuvarlanarak saçılır
  YAP.carpisma = function (L, S, x, y, R, o) {
    ekle(L, S, { k: 'halka', x: x, y: y + 6, s0: 16, s1: 110, omur: 1.0, renk: 'rgba(255,255,255,1)', lw: 4, giris: 0.04, cikis: 0.7 });
    ekle(L, S, { k: 'halka', x: x, y: y + 6, s0: 8, s1: 70, omur: 0.9, renk: 'rgba(190,170,255,1)', lw: 3, giris: 0.05, cikis: 0.7, gecik: 0.1 });
    for (var i = 0; i < 6; i++) { var yon = i % 2 ? 1 : -1, c = (i / 2) | 0; ekle(L, S, { k: 'bilya', x: x + yon * 20, y: y + 10 + c * 4, vx: yon * (240 + c * 90 + R() * 30), vy: -(40 + R() * 20), g: 200, sur: 1.2, s0: 12 - c * 2, s1: 12 - c * 2, omur: 1.6 + c * 0.15, renk: ['#a78bfa', '#ffd166', '#6fd3ff'][c], rot: 0, vr: yon * 6, giris: 0.08, cikis: 0.5 }); }
    YAP.pirilti(L, S, x, y - 10, R, { adet: 4, yay: 80, renk: '#e9deff' });
  };
  // ay: az yerçekimi — yıldızlar yükseğe zıplayıp yavaş iner, minik hilal süzülür
  YAP.ay = function (L, S, x, y, R, o) {
    ekle(L, S, { k: 'hilal', x: x, y: y - 40, vx: 0, vy: -14, sur: 0.1, s0: 30, s1: 36, omur: 2.8, giris: 0.5, cikis: 0.5 });
    for (var i = 0; i < 9; i++) ekle(L, S, { k: 'yildiz5', x: x + (i - 4) * 28 + (R() - 0.5) * 12, y: y, vx: (R() - 0.5) * 24, vy: -(230 + R() * 90), g: 70, sur: 0.05, s0: 9 + R() * 5, s1: 10, omur: 2.6 + R() * 0.5, renk: ['#fff2a8', '#ffffff', '#cdd8ff', '#ffd6f0'][i % 4], rot: R() * TAU, vr: (R() - 0.5) * 1.5, giris: 0.1, cikis: 0.5, gecik: R() * 0.3 });
    YAP.isik(L, S, x, y, R, { r: 70, adet: 0, omur: 1.6 });
  };

  ['muzik', 'makara', 'elek', 'buz', 'tohum', 'elektrik', 'pinar', 'balon', 'carpisma', 'ay'].forEach(function (ad) {
    var f0 = YAP[ad]; YAP[ad] = function (L, S, x, y, R, o) { var eski = OL; OL = 1.45; try { f0(L, S, x, y, R, o); } finally { OL = eski; } };
  });
  ['#ffc2e6', '#bfe9fb', '#e2cfff'].forEach(function (r) { try { pirilti(r); } catch (e) {} });

  var EFEKT = global.EFEKT = global.EFEKT || {};
  EFEKT.TURLER = ['plop', 'su', 'kabarcik', 'toz', 'kar', 'pirilti', 'yildiz', 'kivilcim', 'isik', 'yaprak', 'tuy', 'hoppala', 'konfeti', 'kazan', 'havai', 'final', 'kalp', 'gol', 'terazi', 'maden', 'dag', 'fener', 'tepe', 'tekerlek', 'selale', 'zipzip', 'renk', 'muzik', 'makara', 'elek', 'buz', 'tohum', 'elektrik', 'pinar', 'balon', 'carpisma', 'ay'];

  EFEKT.yap = function (tur, x, y, opt) {
    try {
      var o = opt || {}, f = YAP[tur];
      if (!f) return;
      var ekran = !!o.ekran || tur === 'final';
      var R = rnd((((x || 0) * 7 + (y || 0) * 13) | 0) + 1009 * (++sayac) + 17);
      f(ekran ? ekranP : sahneP, ekran ? EKRAN_SINIR : SAHNE_SINIR, +x || 0, +y || 0, R, o);
    } catch (e) { hata(e); }
  };

  // ---------- güncelle ----------
  function adim(L, dt, ekran) {
    for (var i = L.length - 1; i >= 0; i--) {
      var p = L[i];
      if (p.gecik > 0) { p.gecik -= dt; continue; }
      p.t += dt;
      if (p.t >= p.omur) { L.splice(i, 1); continue; }
      if (p.vx != null || p.vy != null) {
        var d = p.sur ? Math.exp(-p.sur * dt) : 1;
        p.vx = (p.vx || 0) * d; p.vy = ((p.vy || 0) + p.g * dt) * d;
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.sal) p.x += Math.cos(p.t * 2.2 + p.ph) * p.sal * dt;
      }
      p.rot += p.vr * dt;
    }
  }
  EFEKT.guncelle = function (dt) {
    try {
      dt = Math.min(0.05, Math.max(0, +dt || 0));
      guncelAktif = 2; sonSaat = saat();
      adim(sahneP, dt); adim(ekranP, dt, true);
      if (finalT >= 0) {
        finalT += dt;
        for (var i = 0; i < finalPlan.length; i++) {
          var b = finalPlan[i];
          if (!b.yap && finalT >= b.t) {
            b.yap = true;
            var R = rnd(300 + i * 31);
            if (b.konfeti) {
              for (var k = 0; k < 14; k++) ekle(ekranP, EKRAN_SINIR, { k: 'konfeti', x: (b.fx + (R() - 0.1) * 0.3) * sonEw, y: -10, vx: (R() - 0.5) * 80, vy: 60 + R() * 80, g: 170, sur: 0.6, s0: 9 * sonEw / 1000 + 5, s1: 8, omur: 2.0 + R() * 0.6, renk: KONFETI[(R() * KONFETI.length) | 0], rot: R() * TAU, vr: (R() - 0.5) * 4, ph: R() * TAU, giris: 0.1, cikis: 0.7, final: true });
            } else {
              havaiPatla(ekranP, EKRAN_SINIR, b.fx * sonEw, b.fy * sonEh, R, b.renk, Math.max(0.7, Math.min(1.6, sonEw / 1000)));
              for (var q = 0; q < ekranP.length; q++) if (ekranP[q].final !== true && ekranP[q].t === 0) ekranP[q].final = true;
            }
          }
        }
        if (finalT > 6) finalT = -1;
      }
    } catch (e) { hata(e); }
  };

  // ---------- çiz ----------
  function zarf(p) {
    var u = p.t / p.omur;
    return smooth(0, Math.max(0.001, p.giris), u) * (1 - smooth(1 - p.cikis, 1, u));
  }
  function ciz1(ctx, p, k) {
    var u = p.t / p.omur, e = zarf(p) * p.a;
    if (p.final && finalT >= 0) e *= 1 - smooth(4.0, 5.0, finalT);
    if (e <= 0.004) return;
    var s = (p.s0 + (p.s1 - p.s0) * u) * (k || 1);
    ctx.globalAlpha = e;
    switch (p.k) {
      case 'daire': ctx.drawImage(yumusak(p.renk), p.x - s, p.y - s, s * 2, s * 2); break;
      case 'pirilti':
        var pu = 0.75 + 0.25 * Math.sin(u * Math.PI);
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.drawImage(pirilti(p.renk), -s * pu, -s * pu, s * 2 * pu, s * 2 * pu); ctx.restore(); break;
      case 'halka':
        ctx.save(); ctx.translate(p.x, p.y); ctx.strokeStyle = p.renk; ctx.lineWidth = Math.max(1, p.lw * (1 - u * 0.5)) * (k || 1);
        ctx.beginPath(); ctx.ellipse(0, 0, s, s * 0.3, 0, 0, TAU); ctx.stroke(); ctx.restore(); break;
      case 'damla':
        ctx.fillStyle = p.renk; ctx.beginPath(); ctx.arc(p.x, p.y, s, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.arc(p.x - s * 0.3, p.y - s * 0.3, s * 0.3, 0, TAU); ctx.fill(); break;
      case 'kabarcik':
        ctx.fillStyle = 'rgba(210,240,255,0.25)'; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = Math.max(1.2, s * 0.14);
        ctx.beginPath(); ctx.arc(p.x, p.y, s, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.arc(p.x - s * 0.35, p.y - s * 0.35, s * 0.22, 0, TAU); ctx.fill(); break;
      case 'yaprak':
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot + Math.sin(p.t * 3 + p.ph) * 0.5);
        ctx.fillStyle = p.renk; ctx.beginPath(); ctx.ellipse(0, 0, s, s * 0.5, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(70,45,20,0.55)'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(-s, 0); ctx.lineTo(s * 0.8, 0); ctx.stroke(); ctx.restore(); break;
      case 'tuy':
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot + Math.sin(p.t * 2.4 + p.ph) * 0.6);
        ctx.fillStyle = p.renk; ctx.beginPath(); ctx.ellipse(0, 0, s, s * 0.22, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(150,130,110,0.6)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-s, 0); ctx.lineTo(s, 0); ctx.stroke(); ctx.restore(); break;
      case 'konfeti':
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot * 0.3);
        var fl = Math.cos(p.rot * 0.8 + p.ph); ctx.scale(1, 0.25 + 0.75 * Math.abs(fl));
        ctx.fillStyle = p.renk; ctx.fillRect(-s * 0.55, -s * 0.3, s * 1.1, s * 0.6); ctx.restore(); break;
      case 'kivilcim':
        var sp = Math.hypot(p.vx, p.vy) || 1, tl = Math.min(0.09, 0.05 + sp * 0.0001);
        ctx.strokeStyle = p.renk; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(1.5, s);
        ctx.beginPath(); ctx.moveTo(p.x - p.vx * tl, p.y - p.vy * tl); ctx.lineTo(p.x, p.y); ctx.stroke();
        ctx.globalAlpha = e * 0.9; ctx.fillStyle = '#fffbe8'; ctx.beginPath(); ctx.arc(p.x, p.y, s * 0.45, 0, TAU); ctx.fill(); break;
      case 'kalp':
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.sin(p.t * 3 + p.ph) * 0.2);
        ctx.fillStyle = p.renk; ctx.beginPath(); ctx.moveTo(0, s * 0.9);
        ctx.bezierCurveTo(-s * 1.5, -s * 0.1, -s * 0.7, -s * 1.1, 0, -s * 0.4);
        ctx.bezierCurveTo(s * 0.7, -s * 1.1, s * 1.5, -s * 0.1, 0, s * 0.9); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(-s * 0.5, -s * 0.3, s * 0.2, 0, TAU); ctx.fill(); ctx.restore(); break;
      case 'serit': case 'kurdele':
        var uz = p.k === 'serit' ? s : s * 1.6, wv = Math.sin(p.t * (p.k === 'serit' ? 7 : 4) + p.ph) * s * 0.6;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.strokeStyle = p.renk; ctx.lineCap = 'round';
        ctx.lineWidth = Math.max(2, s * (p.k === 'serit' ? 0.32 : 0.22));
        ctx.beginPath(); ctx.moveTo(-uz, 0); ctx.bezierCurveTo(-uz * 0.4, wv, uz * 0.4, -wv, uz, 0); ctx.stroke(); ctx.restore(); break;
      case 'kristal':
        var kp = s * (0.9 + 0.1 * Math.sin(p.t * 4 + p.x));
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.renk; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = Math.max(1.2, kp * 0.14); ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(0, -kp * 1.3); ctx.lineTo(kp * 0.7, 0); ctx.lineTo(0, kp * 1.3); ctx.lineTo(-kp * 0.7, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.moveTo(-kp * 0.1, -kp * 0.9); ctx.lineTo(kp * 0.25, -kp * 0.2); ctx.lineTo(-kp * 0.2, -kp * 0.15); ctx.closePath(); ctx.fill();
        ctx.restore(); break;
      case 'kartane':
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.strokeStyle = '#ffffff'; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(1.5, s * 0.22);
        ctx.beginPath(); for (var q = 0; q < 3; q++) { var qa = q * Math.PI / 3; ctx.moveTo(-Math.cos(qa) * s, -Math.sin(qa) * s); ctx.lineTo(Math.cos(qa) * s, Math.sin(qa) * s); } ctx.stroke(); ctx.restore(); break;
      case 'tekerlek':
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.renk; ctx.strokeStyle = '#2b4a6b'; ctx.lineWidth = Math.max(2, s * 0.16);
        ctx.beginPath(); ctx.arc(0, 0, s, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = Math.max(1.5, s * 0.14);
        ctx.beginPath(); for (var ti = 0; ti < 4; ti++) { var ta = ti * Math.PI / 2; ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ta) * s * 0.7, Math.sin(ta) * s * 0.7); } ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, s * 0.22, 0, TAU); ctx.fill(); ctx.restore(); break;
      case 'gokyay':
        ctx.save(); ctx.translate(p.x, p.y); ctx.lineCap = 'butt';
        var bw = Math.max(2, s * 0.11);
        for (var gi = 0; gi < GOKK.length; gi++) { ctx.strokeStyle = GOKK[gi]; ctx.lineWidth = bw + 0.6; ctx.beginPath(); ctx.arc(0, 0, s - gi * bw, Math.PI, TAU); ctx.stroke(); }
        ctx.restore(); break;
      case 'top':
        var tz = Math.abs(Math.sin(p.t * p.hiz + p.ph)) * p.h, tsq = 1 + 0.12 * (1 - Math.min(1, tz / 12));
        ctx.save(); ctx.translate(p.x, p.y - tz); ctx.scale(tsq, 1 / tsq);
        ctx.fillStyle = p.renk; ctx.strokeStyle = '#2b4a6b'; ctx.lineWidth = Math.max(1.8, s * 0.14);
        ctx.beginPath(); ctx.arc(0, 0, s, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(-s * 0.35, -s * 0.35, s * 0.25, 0, TAU); ctx.fill(); ctx.restore(); break;
      case 'yayhalka':
        var yz = 0.5 + 0.5 * Math.sin(p.t * 5 + p.ph);
        ctx.save(); ctx.translate(p.x, p.y); ctx.strokeStyle = p.renk; ctx.lineWidth = Math.max(2.5, s * 0.16);
        for (var yi = 0; yi < 3; yi++) { var yy = -yi * (7 + yz * 9) - p.t * 28; ctx.globalAlpha = e * (1 - yi * 0.22); ctx.beginPath(); ctx.ellipse(0, yy, s * (1 + yi * 0.08), s * 0.32, 0, 0, TAU); ctx.stroke(); }
        ctx.restore(); break;
      case 'boya':
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.atan2(p.vy, p.vx) - Math.PI / 2);
        ctx.fillStyle = p.renk; ctx.strokeStyle = 'rgba(43,74,107,0.7)'; ctx.lineWidth = Math.max(1.2, s * 0.12);
        ctx.beginPath(); ctx.moveTo(0, -s * 1.7); ctx.bezierCurveTo(s * 0.5, -s * 0.7, s, -s * 0.3, s, s * 0.25); ctx.arc(0, s * 0.25, s, 0, Math.PI); ctx.bezierCurveTo(-s, -s * 0.3, -s * 0.5, -s * 0.7, 0, -s * 1.7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(-s * 0.35, s * 0.1, s * 0.22, 0, TAU); ctx.fill(); ctx.restore(); break;
      case 'nota':
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.sin(p.t * 2 + p.ph) * 0.18);
        ctx.fillStyle = p.renk; ctx.strokeStyle = '#2b4a6b'; ctx.lineWidth = Math.max(2, s * 0.13); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(s * 0.55, s * 0.55); ctx.lineTo(s * 0.55, -s * 1.5); if (p.tip) ctx.quadraticCurveTo(s * 1.4, -s * 1.1, s * 1.0, -s * 0.2); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, s * 0.62, s * 0.7, s * 0.5, -0.35, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(-s * 0.2, s * 0.5, s * 0.14, 0, TAU); ctx.fill(); ctx.restore(); break;
      case 'kum':
        ctx.fillStyle = p.renk; ctx.beginPath(); ctx.arc(p.x, p.y, s, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.arc(p.x - s * 0.3, p.y - s * 0.3, s * 0.3, 0, TAU); ctx.fill(); break;
      case 'kumsaati':
        ctx.save(); ctx.translate(p.x, p.y); ctx.strokeStyle = '#2b4a6b'; ctx.lineWidth = Math.max(2, s * 0.1); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.moveTo(-s * 0.7, -s); ctx.lineTo(s * 0.7, -s); ctx.lineTo(s * 0.08, 0); ctx.lineTo(s * 0.7, s); ctx.lineTo(-s * 0.7, s); ctx.lineTo(-s * 0.08, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f2c14e'; ctx.beginPath(); ctx.moveTo(-s * 0.55, s * 0.95); ctx.lineTo(s * 0.55, s * 0.95); ctx.lineTo(0, s * 0.35 + (1 - u) * s * 0.2); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-s * 0.4, -s * 0.9); ctx.lineTo(s * 0.4, -s * 0.9); ctx.lineTo(0, -s * 0.9 + u * s * 0.8); ctx.closePath(); ctx.fill(); ctx.restore(); break;
      case 'kristalkar':
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot + Math.sin(p.t * 1.4 + p.ph) * 0.2); ctx.strokeStyle = p.renk; ctx.lineCap = 'round';
        ctx.lineWidth = Math.max(2, s * 0.16); ctx.shadowColor = 'rgba(120,190,240,0.9)'; ctx.shadowBlur = 4;
        ctx.beginPath(); for (var ka = 0; ka < 6; ka++) { var kg = ka * Math.PI / 3, cx1 = Math.cos(kg), sy1 = Math.sin(kg); ctx.moveTo(0, 0); ctx.lineTo(cx1 * s, sy1 * s); ctx.moveTo(cx1 * s * 0.55, sy1 * s * 0.55); ctx.lineTo(Math.cos(kg + 0.7) * s * 0.85, Math.sin(kg + 0.7) * s * 0.85); ctx.moveTo(cx1 * s * 0.55, sy1 * s * 0.55); ctx.lineTo(Math.cos(kg - 0.7) * s * 0.85, Math.sin(kg - 0.7) * s * 0.85); } ctx.stroke(); ctx.restore(); break;
      case 'filiz':
        var fh = s, sw = Math.sin(p.t * 2 + p.ph) * 4;
        ctx.save(); ctx.translate(p.x, p.y); ctx.strokeStyle = '#4fa63a'; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(3, s * 0.12);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(sw, -fh * 0.5, sw * 1.4, -fh); ctx.stroke();
        var lf = Math.min(1, u * 2.2); ctx.fillStyle = '#8fdc5a'; ctx.strokeStyle = '#2b4a6b'; ctx.lineWidth = Math.max(1.6, s * 0.05);
        for (var fi = -1; fi <= 1; fi += 2) { ctx.save(); ctx.translate(sw * 1.4, -fh); ctx.rotate(fi * 0.8); ctx.beginPath(); ctx.ellipse(fi * 10 * lf, -4, 14 * lf, 7 * lf, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore(); }
        ctx.restore(); break;
      case 'ampul':
        ctx.save(); ctx.translate(p.x, p.y);
        ctx.drawImage(yumusak('#fff2a0'), -s * 2.2, -s * 2.2, s * 4.4, s * 4.4);
        ctx.fillStyle = '#fff3a6'; ctx.strokeStyle = '#2b4a6b'; ctx.lineWidth = Math.max(1.8, s * 0.13);
        ctx.beginPath(); ctx.arc(0, -s * 0.2, s * 0.8, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#9fb4c7'; ctx.fillRect(-s * 0.35, s * 0.5, s * 0.7, s * 0.55); ctx.strokeRect(-s * 0.35, s * 0.5, s * 0.7, s * 0.55);
        ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(-s * 0.3, -s * 0.45, s * 0.2, 0, TAU); ctx.fill(); ctx.restore(); break;
      case 'balon':
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.sin(p.t * 1.6 + p.ph) * 0.1);
        ctx.strokeStyle = 'rgba(43,74,107,0.7)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(0, s * 1.1); ctx.quadraticCurveTo(Math.sin(p.t * 3 + p.ph) * 6, s * 1.9, 0, s * 2.6); ctx.stroke();
        ctx.fillStyle = p.renk; ctx.strokeStyle = '#2b4a6b'; ctx.lineWidth = Math.max(2, s * 0.12);
        ctx.beginPath(); ctx.ellipse(0, 0, s * 0.85, s * 1.1, 0, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = p.renk; ctx.beginPath(); ctx.moveTo(0, s * 1.08); ctx.lineTo(-s * 0.2, s * 1.35); ctx.lineTo(s * 0.2, s * 1.35); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.ellipse(-s * 0.3, -s * 0.4, s * 0.17, s * 0.3, 0.4, 0, TAU); ctx.fill(); ctx.restore(); break;
      case 'bilya':
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.renk; ctx.strokeStyle = '#2b4a6b'; ctx.lineWidth = Math.max(1.8, s * 0.14);
        ctx.beginPath(); ctx.arc(0, 0, s, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(0, 0, s * 0.55, 0.2, 2.2); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.arc(-s * 0.4, -s * 0.4, s * 0.2, 0, TAU); ctx.fill(); ctx.restore(); break;
      case 'hilal':
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(-0.4 + Math.sin(p.t * 1.2) * 0.08); ctx.fillStyle = '#fff1a6'; ctx.strokeStyle = '#2b4a6b'; ctx.lineWidth = Math.max(2, s * 0.1); ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.arc(0, 0, s, Math.PI * 0.5, Math.PI * 1.5, false); ctx.arc(s * 0.38, 0, s * 0.82, Math.PI * 1.5, Math.PI * 0.5, true); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(-s * 0.55, -s * 0.2, s * 0.1, 0, TAU); ctx.fill(); ctx.restore(); break;
      case 'yildiz5':
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.renk; ctx.strokeStyle = 'rgba(43,74,107,0.75)'; ctx.lineWidth = Math.max(1.5, s * 0.13); ctx.lineJoin = 'round';
        ctx.beginPath(); for (var yi5 = 0; yi5 < 10; yi5++) { var ya = -Math.PI / 2 + yi5 * Math.PI / 5, yr = yi5 % 2 ? s * 0.48 : s; ctx.lineTo(Math.cos(ya) * yr, Math.sin(ya) * yr); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); break;
      case 'isinlar':
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        var R2 = s, gr = ctx.createRadialGradient(0, 0, 0, 0, 0, R2);
        gr.addColorStop(0, 'rgba(255,244,170,0.9)'); gr.addColorStop(1, 'rgba(255,244,170,0)');
        ctx.fillStyle = gr;
        for (var i = 0; i < p.n; i++) {
          var a = i / p.n * TAU, w = TAU / p.n * 0.28;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R2, a - w, a + w); ctx.closePath(); ctx.fill();
        }
        ctx.restore(); break;
    }
  }
  function cizListe(ctx, L, k) {
    for (var i = 0; i < L.length; i++) { var p = L[i]; if (p.gecik > 0) continue; ctx.save(); ciz1(ctx, p, k); ctx.restore(); }
  }
  function kendiKendine() {               // guncelle çağrılmıyorsa saatten ilerlet
    var su = saat();
    if (guncelAktif > 0) { guncelAktif--; sonSaat = su; return; }
    var dt = sonSaat ? Math.min(0.05, su - sonSaat) : 0; sonSaat = su;
    if (dt > 0) { var g = guncelAktif; EFEKT.guncelle(dt); guncelAktif = g; }
  }
  EFEKT.ciz = function (ctx) {
    try { kendiKendine(); if (sahneP.length) cizListe(ctx, sahneP, 1); } catch (e) { hata(e); }
  };
  EFEKT.cizEkran = function (ctx, ew, eh) {
    try {
      if (ew > 0) { sonEw = ew; sonEh = eh; }
      if (ekranP.length) cizListe(ctx, ekranP, 1);
    } catch (e) { hata(e); }
  };
  EFEKT.sifirla = function () { sahneP.length = 0; ekranP.length = 0; finalT = -1; finalPlan = []; };
  EFEKT.sayi = function () { return sahneP.length + ekranP.length; };
  EFEKT.kutla = function (x, y, ada, no) {   // ada (id) verilirse imza da eklenir; 31-100 doğru imzayı alır
    x = x == null ? 800 : x; y = y == null ? 420 : y;
    EFEKT.yap('kazan', x, y);
    var A = ada;
    if (A == null && no > 30) A = ['tekerlek', 'selale', 'zipzip', 'renk', 'muzik', 'makara', 'elek', 'buz', 'tohum', 'elektrik', 'pinar', 'balon', 'carpisma', 'ay'][Math.min(13, Math.floor((no - 31) / 5))];
    if (A && YAP[A]) EFEKT.yap(A, x, y + 40);
  };
})(window);
