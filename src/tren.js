/* TREN — başlık ekranı, tren haritası (6 ada), ada içi 5 bölüm kartları, vagonlar, ilerleme kaydı, büyük final.
   Sahip: tren ajanı. İmzalar SPEC.md › EKLER. Yazı yok (yalnız başlık ve rakamlar). */
(function (global) {
  'use strict';
  var DK = '#2b4a6b', CREAM = '#fff3d6', TAU = Math.PI * 2;
  var TREN = global.TREN = global.TREN || {};

  // ---------------------------------------------------------------- yardımcılar
  function hata(k, e) { try { if (global.MF && MF.hata) MF.hata(k, e); } catch (x) {} }
  function sa() { try { return (global.performance && performance.now ? performance.now() : Date.now()) / 1000; } catch (e) { return 0; } }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function bounce(t) { t = clamp(t, 0, 1); var n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) { t -= 1.5 / d; return n * t * t + 0.75; } if (t < 2.5 / d) { t -= 2.25 / d; return n * t * t + 0.9375; } t -= 2.625 / d; return n * t * t + 0.984375; }
  function ses(ad, g) { try { if (global.SES && SES.cal) SES.cal(ad, g == null ? 0.7 : g); } catch (e) {} }
  function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function dolgu(c, fill, lw) { if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = DK; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); } }
  function hexRgb(h) { h = String(h || '#888').replace('#', ''); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; var n = parseInt(h, 16) || 0; return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function mix(a, b, t) { var A = hexRgb(a), B = hexRgb(b); return 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * t) + ',' + Math.round(A[1] + (B[1] - A[1]) * t) + ',' + Math.round(A[2] + (B[2] - A[2]) * t) + ')'; }
  function yildizYol(c, x, y, r, ic) { c.beginPath(); for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, r2 = i % 2 ? r * (ic || 0.5) : r; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r2, y + Math.sin(a) * r2); } c.closePath(); }
  function yildiz(c, x, y, r, dolu) {
    yildizYol(c, x, y, r, 0.52);
    if (dolu) { c.fillStyle = '#ffcf3a'; c.fill(); c.lineWidth = Math.max(2, r * 0.16); c.strokeStyle = DK; c.lineJoin = 'round'; c.stroke(); yildizYol(c, x - r * 0.08, y - r * 0.1, r * 0.55, 0.5); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill(); }
    else { c.fillStyle = 'rgba(255,255,255,.28)'; c.fill(); c.lineWidth = Math.max(2, r * 0.12); c.strokeStyle = 'rgba(43,74,107,.35)'; c.lineJoin = 'round'; c.stroke(); }
  }
  var FONT = '"Arial Rounded MT Bold","Trebuchet MS","Segoe UI",Verdana,sans-serif';

  // ---------------------------------------------------------------- veriler / kayıt
  var ADA_ZORLA = false; try { ADA_ZORLA = /[?&]ada10(=|&|$)/.test(String(global.location && global.location.search)); } catch (e0) {}   // yalnız deneme: 10 adalık haritayı zorla
  function adalar() { return (global.ADALAR || []).slice().sort(function (a, b) { return (a.sira || 0) - (b.sira || 0); }); }
  function adaAt(ai) { var l = global.ADALAR || []; for (var i = 0; i < l.length; i++) if (l[i] && +l[i].sira === ai + 1) return l[i]; return null; }
  function yuklu() { var n = 0; for (var sr = 1; sr <= 20; sr++) { var a = adaAt(sr - 1); if (a && a.bolumler && a.bolumler.length >= 5) n = sr; else break; } return n; }   // motorla aynı sayım
  function NA() { return ADA_ZORLA ? 10 : Math.max(6, yuklu()); }          // toplam ada sayısı (her denizde en çok 10)
  function TOP() { return ADA_ZORLA ? 50 : Math.max(30, yuklu() * 5); }    // toplam bölüm
  var deniz = 0;                                                            // haritada şu an görünen deniz (0 = ilk deniz, 1 = Gökkuşağı Denizi)
  function denizSay() { return Math.max(1, Math.ceil(NA() / 10)); }
  function denizOf(ai) { return Math.floor(ai / 10); }
  function denizAdaSay(d) { return Math.max(0, Math.min(10, NA() - d * 10)); }
  function kazanilan() { var k = MF.oku('kazanilan', []); return Array.isArray(k) ? k : []; }
  function adaTamam(ai, kz) { kz = kz || kazanilan(); for (var k = 1; k <= 5; k++) if (kz.indexOf(ai * 5 + k) < 0) return false; return true; }
  function sirada(kz) { kz = kz || kazanilan(); for (var n = 1, T = TOP(); n <= T; n++) if (kz.indexOf(n) < 0) return n; return 0; }
  function hepsiBitti(kz) { kz = kz || kazanilan(); for (var n = 1, T = TOP(); n <= T; n++) if (kz.indexOf(n) < 0) return false; return true; }
  function finalGorulduMu() { return !!MF.oku('finalGoruldu', false) && (+MF.oku('finalToplam', 30) || 30) >= TOP(); }   // 30/50'de görülen final, 100'e çıkınca yeniden gelir
  // ara kutlama (50. bölüm sonrası "yeni deniz"): 1-50 bitmiş, ikinci denize hiç geçilmemiş (51+ yok) ve daha önce görülmemişse bekler. Eski kayıtla da bir kez görünür.
  function araBekliyor(kz) {
    kz = kz || kazanilan();
    if (ADA_ZORLA || denizSay() < 2 || MF.oku('araGoruldu', false)) return false;
    var n, i;
    for (n = 1; n <= 50; n++) if (kz.indexOf(n) < 0) return false;
    for (i = 0; i < kz.length; i++) if (kz[i] > 50) return false;
    return true;
  }
  function adaOf(no) { return clamp(Math.floor((no - 1) / 5), 0, NA() - 1); }
  function vagonSirasi(kz) {   // tamamlanan adalar, bitirilme sırasıyla
    kz = kz || kazanilan(); var l = [];
    for (var ai = 0, na = NA(); ai < na; ai++) if (adaTamam(ai, kz)) { var son = 0; for (var k = 1; k <= 5; k++) son = Math.max(son, kz.indexOf(ai * 5 + k)); l.push({ ai: ai, son: son }); }
    l.sort(function (a, b) { return a.son - b.son; });
    return l.map(function (o) { return o.ai; });
  }
  function denizListe(vl, d) { return vl.filter(function (ai) { return denizOf(ai) === d; }); }   // bir denizin vagonları (sırayla)
  var RENK10 = ['#4aa3c7', '#f08a24', '#8a5cc7', '#7cc0e0', '#e8884a', '#6cc5f0', '#f2c230', '#4fc07a', '#ee7fc0', '#ff6f6a', '#5bbf6a', '#3d8fd9', '#f2c14e', '#7cc6ee', '#7ccf4a', '#ffcf3a', '#2ec4b6', '#ff8a5c', '#8c6cf0', '#6b7fd7'];
  function adaRenk(ai) { var a = adaAt(ai); return (a && a.renk) || RENK10[ai] || '#4aa3c7'; }
  // ada simgesi: ada dosyası verirse o, yoksa kendi yedek çizimimiz (merkez 0,0, yarıçap r)
  var IKON_YEDEK = {
    6: function (c, r) {   // tekerlek
      var u = r / 50; c.save(); c.scale(u, u); c.lineJoin = 'round';
      c.beginPath(); c.arc(0, 0, 44, 0, TAU); dolgu(c, '#ffb347', 7);
      c.beginPath(); c.arc(0, 0, 31, 0, TAU); dolgu(c, '#fff3d6', 5);
      for (var q = 0; q < 6; q++) { var a = q * TAU / 6; cizg(c, [0, 0, Math.cos(a) * 28, Math.sin(a) * 28], 6, '#ff9a3c'); }
      c.beginPath(); c.arc(0, 0, 10, 0, TAU); dolgu(c, '#ffd23f', 4);
      c.restore();
    },
    7: function (c, r) {   // su damlası
      var u = r / 50; c.save(); c.scale(u, u); c.lineJoin = 'round';
      c.beginPath(); c.moveTo(0, -46); c.bezierCurveTo(10, -26, 34, -6, 34, 14); c.bezierCurveTo(34, 34, 18, 46, 0, 46); c.bezierCurveTo(-18, 46, -34, 34, -34, 14); c.bezierCurveTo(-34, -6, -10, -26, 0, -46); c.closePath(); dolgu(c, '#5cc3f0', 6);
      c.beginPath(); c.ellipse(-13, 14, 7, 14, 0.35, 0, TAU); c.fillStyle = 'rgba(255,255,255,.7)'; c.fill();
      c.restore();
    },
    8: function (c, r) {   // yay + top
      var u = r / 50; c.save(); c.scale(u, u); c.lineJoin = 'round';
      cizg(c, [-24, 40, 24, 30, -24, 20, 24, 10, -24, 0, 24, -10], 13, DK); cizg(c, [-24, 40, 24, 30, -24, 20, 24, 10, -24, 0, 24, -10], 7, '#b77be0');
      c.beginPath(); c.arc(0, -30, 16, 0, TAU); dolgu(c, '#ff8fb1', 5); c.beginPath(); c.ellipse(-5, -35, 5, 3, -0.5, 0, TAU); c.fillStyle = 'rgba(255,255,255,.7)'; c.fill();
      c.restore();
    },
    9: function (c, r) {   // üç boya topu (renk karışımı)
      var u = r / 50; c.save(); c.scale(u, u); c.lineJoin = 'round';
      var K = [[-17, -11, '#ff6f6a'], [17, -11, '#ffd23f'], [0, 18, '#4aa8f0']], R = 26;
      K.forEach(function (k) { c.beginPath(); c.arc(k[0], k[1], R, 0, TAU); c.fillStyle = k[2]; c.fill(); });
      var M = [[0, 1, '#ff9a3c'], [1, 2, '#6cc46a'], [0, 2, '#a07be0']];
      M.forEach(function (m) { c.save(); c.beginPath(); c.arc(K[m[0]][0], K[m[0]][1], R, 0, TAU); c.clip(); c.beginPath(); c.arc(K[m[1]][0], K[m[1]][1], R, 0, TAU); c.fillStyle = m[2]; c.fill(); c.restore(); });
      K.forEach(function (k) { c.beginPath(); c.arc(k[0], k[1], R, 0, TAU); c.lineWidth = 4.5; c.strokeStyle = DK; c.stroke(); });
      c.restore();
    }
  };
  function ikonCiz(c, ai, r) {
    var a = adaAt(ai), f = a && a.ikon;
    try { if (f) { f(c, r); return true; } if (IKON_YEDEK[ai]) { IKON_YEDEK[ai](c, r); return true; } } catch (e) { hata('TREN ikon ' + ai, e); }
    return false;
  }

  // ---------------------------------------------------------------- önbellek tuvalleri
  var onb = {};
  function tuval(w, h) { var c = document.createElement('canvas'); c.width = Math.max(2, Math.ceil(w)); c.height = Math.max(2, Math.ceil(h)); return c; }
  var S = 1;   // piksel / sanal birim
  function sprite(ad, w, h, fn) {   // w,h sanal birim; çizim 0..w,0..h içinde
    var o = onb[ad]; if (o) return o;
    var q = S * 1.15, c = tuval(w * q, h * q), x = c.getContext('2d'); x.scale(q, q);
    try { fn(x); } catch (e) { hata('TREN sprite ' + ad, e); }
    onb[ad] = c; return c;
  }

  // ---------------------------------------------------------------- tekerlek
  function teker(c, x, y, r, ang, renk) {
    c.save(); c.translate(x, y);
    c.beginPath(); c.arc(0, 0, r, 0, TAU); dolgu(c, renk || '#ff8a7a', Math.max(3, r * 0.12));
    c.beginPath(); c.arc(0, 0, r * 0.78, 0, TAU); c.fillStyle = 'rgba(255,255,255,.28)'; c.fill();
    c.rotate(ang); c.strokeStyle = '#fff'; c.lineWidth = Math.max(2.5, r * 0.15); c.lineCap = 'round';
    for (var i = 0; i < 6; i++) { var a = i * TAU / 6; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78); c.stroke(); }
    c.beginPath(); c.arc(0, 0, r * 0.26, 0, TAU); dolgu(c, '#ffd45c', Math.max(2, r * 0.08));
    c.restore();
  }

  // ---------------------------------------------------------------- lokomotif (sağa bakar; orijin = raya değen orta nokta)
  var LX = 230, LY = 305, LH = 340;
  var PEN = { x: -146, y: -192, w: 104, h: 96, r: 18 };   // kabin penceresi (Feza kırpma)
  function lokoArka() {
    return sprite('lokoArka', 460, LH, function (c) {
      c.translate(LX, LY);
      rr(c, -176, -72, 360, 32, 12); dolgu(c, '#5b86d6', 5);                       // şasi
      rr(c, -168, -66, 344, 8, 4); c.fillStyle = 'rgba(255,255,255,.2)'; c.fill();
      rr(c, -194, -58, 22, 10, 4); dolgu(c, '#b9a6ff', 3);                         // arka kuplaj
      c.beginPath(); c.moveTo(172, -70); c.lineTo(214, -34); c.lineTo(172, -34); c.closePath(); dolgu(c, '#ffd45c', 5);   // ön süpürgelik
      c.strokeStyle = DK; c.lineWidth = 3; for (var i = 0; i < 3; i++) { c.beginPath(); c.moveTo(178 + i * 10, -62 + i * 10); c.lineTo(178 + i * 10, -36); c.stroke(); }
      rr(c, 100, -222, 30, 70, 6); dolgu(c, '#7fd8b4', 5);                         // baca
      rr(c, 90, -238, 50, 22, 11); dolgu(c, '#5cc49b', 5);
      rr(c, 96, -233, 38, 7, 3); c.fillStyle = 'rgba(255,255,255,.25)'; c.fill();
      rr(c, -30, -172, 196, 106, 50); dolgu(c, '#ff8a7a', 6);                      // kazan
      rr(c, -14, -160, 160, 28, 14); c.fillStyle = 'rgba(255,255,255,.28)'; c.fill();
      rr(c, -10, -88, 150, 14, 7); c.fillStyle = 'rgba(180,50,60,.2)'; c.fill();
      [8, 74, 128].forEach(function (x) { rr(c, x, -172, 14, 106, 5); dolgu(c, '#fff7e6', 4); });
      c.beginPath(); c.arc(160, -120, 24, 0, TAU); dolgu(c, '#ffd45c', 5);         // far
      c.beginPath(); c.arc(160, -120, 14, 0, TAU); dolgu(c, '#fff3a8', 4);
      c.beginPath(); c.arc(156, -125, 5, 0, TAU); c.fillStyle = '#fff'; c.fill();
      rr(c, 36, -208, 52, 44, 22); dolgu(c, '#ffd45c', 5);                         // kubbe
      c.beginPath(); c.arc(62, -214, 9, 0, TAU); dolgu(c, '#ffd45c', 4);
      rr(c, 46, -200, 18, 8, 4); c.fillStyle = 'rgba(255,255,255,.45)'; c.fill();
      rr(c, PEN.x, PEN.y, PEN.w, PEN.h, PEN.r); c.fillStyle = '#e8f7ff'; c.fill();   // kabin içi (Feza arkası)
      rr(c, PEN.x, PEN.y, PEN.w, 30, PEN.r); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill();
    });
  }
  function lokoOn() {
    return sprite('lokoOn', 460, LH, function (c) {
      c.translate(LX, LY);
      c.beginPath(); c.rect(-170, -226, 150, 168); c.moveTo(PEN.x + PEN.r, PEN.y); c.arcTo(PEN.x + PEN.w, PEN.y, PEN.x + PEN.w, PEN.y + PEN.h, PEN.r); c.arcTo(PEN.x + PEN.w, PEN.y + PEN.h, PEN.x, PEN.y + PEN.h, PEN.r); c.arcTo(PEN.x, PEN.y + PEN.h, PEN.x, PEN.y, PEN.r); c.arcTo(PEN.x, PEN.y, PEN.x + PEN.w, PEN.y, PEN.r); c.closePath();
      c.fillStyle = '#fff7e6'; c.fill('evenodd');                                   // kabin duvarı, pencere oyuk
      c.lineWidth = 6; c.strokeStyle = DK; c.lineJoin = 'round';
      rr(c, -170, -226, 150, 168, 12); c.stroke();
      c.lineWidth = 7; rr(c, PEN.x, PEN.y, PEN.w, PEN.h, PEN.r); c.stroke();
      c.lineWidth = 3; c.strokeStyle = '#8fd3f4'; rr(c, PEN.x - 5, PEN.y - 5, PEN.w + 10, PEN.h + 10, PEN.r + 4); c.stroke();
      c.strokeStyle = 'rgba(43,74,107,.18)'; c.lineWidth = 3;
      [-155, -30].forEach(function (x) { c.beginPath(); c.moveTo(x, -214); c.lineTo(x, -70); c.stroke(); });
      c.beginPath(); c.moveTo(-160, -86); c.lineTo(-30, -86); c.stroke();
      rr(c, -154, -102, 112, 14, 6); dolgu(c, '#8fd3f4', 4);                        // pencere eşiği
      rr(c, -186, -254, 182, 36, 16); dolgu(c, '#7fd8b4', 6);                       // çatı
      rr(c, -176, -247, 162, 10, 5); c.fillStyle = 'rgba(255,255,255,.3)'; c.fill();
      c.strokeStyle = DK; c.lineWidth = 4; c.beginPath(); c.moveTo(-100, -254); c.lineTo(-100, -292); c.stroke();
      c.beginPath(); c.moveTo(-98, -292); c.lineTo(-62, -282); c.lineTo(-98, -272); c.closePath(); dolgu(c, '#ffd23f', 3);
    });
  }
  var DUMAN = (function () { var R = MF.rnd(4242), l = []; for (var i = 0; i < 9; i++) l.push({ ph: i / 9, sx: (R() - 0.5) * 14, r: 0.8 + R() * 0.5 }); return l; })();
  function dumanCiz(c, x, y, t, v) {
    v = v || 0; c.save();
    for (var i = 0; i < DUMAN.length; i++) {
      var d = DUMAN[i], a = ((t * (0.42 + v * 0.35) + d.ph) % 1);
      var px = x + d.sx * a - a * (30 + v * 150), py = y - a * (84 + v * 20), r = (12 + a * 34) * d.r;
      c.globalAlpha = (a < 0.15 ? a / 0.15 : 1 - (a - 0.15) / 0.85) * 0.8;
      c.beginPath(); c.arc(px, py, r, 0, TAU); c.fillStyle = '#fff'; c.fill();
      c.beginPath(); c.arc(px - r * 0.25, py - r * 0.25, r * 0.55, 0, TAU); c.fillStyle = 'rgba(255,255,255,.9)'; c.fill();
    }
    c.restore();
  }
  // yerel çizim (orijin = raya değen orta); ang tekerlek açısı, poz Feza pozu, duman şiddeti
  function lokoCiz(c, t, ang, poz, duman, fz) {
    c.drawImage(lokoArka(), -LX, -LY, 460, LH);
    try {
      if (global.FEZA && FEZA.ciz) {
        c.save(); rr(c, PEN.x + 2, PEN.y + 2, PEN.w - 4, PEN.h - 4, PEN.r - 2); c.clip();
        var fy = 44 - (fz ? Math.abs(Math.sin(fz * Math.PI * 3)) * 22 * (1 - fz) : 0);
        if (FEZA.cizAt) FEZA.cizAt(c, PEN.x + PEN.w / 2, fy, 238, poz || 'bekle', t); else FEZA.ciz(c, PEN.x + PEN.w / 2, fy, 238, poz || 'bekle', t);
        c.restore();
      }
    } catch (e) { hata('TREN Feza', e); }
    c.drawImage(lokoOn(), -LX, -LY, 460, LH);
    var r1 = 38, y1 = -36, ox = Math.cos(ang) * r1 * 0.5, oy = Math.sin(ang) * r1 * 0.5;
    c.lineCap = 'round'; c.strokeStyle = DK; c.lineWidth = 12; c.beginPath(); c.moveTo(-100 + ox, y1 + oy); c.lineTo(-22 + ox, y1 + oy); c.stroke();
    c.strokeStyle = '#ffd45c'; c.lineWidth = 6; c.stroke();
    teker(c, -100, y1, r1, ang, '#ff8a7a'); teker(c, -22, y1, r1, ang, '#ff8a7a'); teker(c, 100, -28, 28, ang * 1.35, '#b9a6ff');
    dumanCiz(c, 118, -246, t, duman);
  }

  // ---------------------------------------------------------------- vagon (orijin = raya değen orta nokta)
  var CX = 130, CY = 200;
  function vagonSprite(ai) {
    return sprite('vagon' + ai, 260, 230, function (c) {
      var renk = adaRenk(ai);
      c.translate(CX, CY);
      rr(c, -102, -56, 204, 20, 7); dolgu(c, '#5b86d6', 5);
      rr(c, -118, -50, 22, 9, 4); dolgu(c, '#b9a6ff', 3); rr(c, 96, -50, 22, 9, 4); dolgu(c, '#b9a6ff', 3);
      rr(c, -94, -146, 188, 96, 16); dolgu(c, renk, 6);
      rr(c, -86, -138, 172, 22, 11); c.fillStyle = 'rgba(255,255,255,.3)'; c.fill();
      c.strokeStyle = 'rgba(43,74,107,.12)'; c.lineWidth = 3; [-98, -72].forEach(function (y) { c.beginPath(); c.moveTo(-90, y + 12); c.lineTo(90, y + 12); c.stroke(); });
      rr(c, -102, -158, 204, 18, 9); dolgu(c, mix(renk, '#ffffff', 0.5), 5);
      rr(c, -94, -154, 188, 5, 2.5); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill();
      [-80, 80].forEach(function (x) { rr(c, x - 7, -146, 14, 96, 5); dolgu(c, '#fff7e6', 4); });
      c.beginPath(); c.arc(0, -98, 38, 0, TAU); dolgu(c, CREAM, 5);
      c.beginPath(); c.arc(0, -98, 31, 0, TAU); c.fillStyle = 'rgba(255,255,255,.65)'; c.fill();
      c.save(); c.translate(0, -98); ikonCiz(c, ai, 28); c.restore();
      c.beginPath(); c.arc(-60, -166, 14, Math.PI, 0); c.lineTo(-46, -158); c.lineTo(-74, -158); c.closePath(); dolgu(c, '#ffd45c', 4);   // küçük top
    });
  }
  function vagonCiz(c, ai, ang) {
    c.drawImage(vagonSprite(ai), -CX, -CY, 260, 230);
    var tk = ['#ffd45c', '#8fd3f4', '#ff8a7a', '#7fd8b4', '#b9a6ff', '#ffd45c', '#8fd3f4', '#ff8a7a', '#7fd8b4', '#b9a6ff'][ai % 10]; teker(c, -60, -26, 25, ang, tk); teker(c, 60, -26, 25, ang, tk);
  }
  var LOKO_YARI = 194, VAGON_YARI = 118, ARA0 = 300, ARA = 224;   // lokomotif ortasından ilk vagon ortasına; vagonlar arası

  // ---------------------------------------------------------------- düzen
  var L = null, Lkey = '';
  function duzen(W, H) {
    var n = denizAdaSay(deniz) || NA(), key = W + 'x' + H + 'n' + n + 'd' + deniz; if (L && Lkey === key) return L;
    onb = {}; Lkey = key;
    var portrait = W / H < 1.0;
    var s = portrait ? W / 1000 : H / 1000;
    var VW = W / s, VH = H / s;
    S = s;
    var tr = portrait ? 0.42 : 0.5, R = portrait ? 72 : 88;
    var ctrl = [], isl = [], ci = [], i, off, cs0 = 190, okSlot = null;
    if (n <= 6) {   // 6 ada: tek sıra (yatay) / iki sütunlu yılan (dikey)
      if (!portrait) {
        var fx = [0.10, 0.255, 0.41, 0.565, 0.72, 0.915], ys = [545, 450, 548, 450, 548, 470];
        R = Math.min(R, (fx[1] - fx[0]) * VW * 0.4); off = R * 2.6;
        ctrl.push({ x: -900, y: ys[0] }, { x: -450, y: ys[0] }, { x: -150, y: ys[0] });
        for (i = 0; i < 6; i++) { isl.push({ sx: fx[i] * VW, sy: ys[i] }); ctrl.push({ x: fx[i] * VW, y: ys[i] }); }
        ctrl.push({ x: VW + 150, y: ys[5] }, { x: VW + 450, y: ys[5] }, { x: VW + 900, y: ys[5] });
        ci = [3, 4, 5, 6, 7, 8];
      } else {
        var y0 = 335, dy0 = clamp((VH - 335 - 330) / 2, 270, 330), xs0 = [240, 760], rows = [y0, y0 + dy0, y0 + 2 * dy0];
        off = R * 2.6;
        isl = [{ sx: xs0[0], sy: rows[0] }, { sx: xs0[1], sy: rows[0] }, { sx: xs0[1], sy: rows[1] }, { sx: xs0[0], sy: rows[1] }, { sx: xs0[0], sy: rows[2] }, { sx: xs0[1], sy: rows[2] }];
        var P = function (q) { return { x: isl[q].sx, y: isl[q].sy }; };
        ctrl.push({ x: -900, y: rows[0] }, { x: -450, y: rows[0] }, { x: -150, y: rows[0] }, P(0), P(1), { x: 940, y: (rows[0] + rows[1]) / 2 }, P(2), P(3), { x: 60, y: (rows[1] + rows[2]) / 2 }, P(4), P(5),
          { x: 1150, y: rows[2] }, { x: 1450, y: rows[2] }, { x: 1900, y: rows[2] });
        ci = [3, 4, 6, 7, 9, 10];
      }
    } else if (!portrait) {   // 7-10 ada, yatay: iki sıra. Üst sıra soldan sağa, alt sıra sağdan sola; ray sağda U ile döner
      var xsL = [0.09, 0.27, 0.45, 0.63, 0.82].map(function (f) { return f * VW; });
      tr = 0.42; R = Math.min(68, (xsL[1] - xsL[0]) * 0.4); off = R * 2.5; cs0 = 168;
      var sA = 300, sB = 600, xr = VW - 46, hh = sB - sA;
      ctrl.push({ x: -900, y: sA }, { x: -450, y: sA }, { x: -150, y: sA });
      for (i = 0; i < n; i++) {
        var col = i < 5 ? i : 9 - i, yy = i < 5 ? sA : sB;
        if (i === 5) ctrl.push({ x: xr - 40, y: sA + hh * 0.08 }, { x: xr, y: sA + hh / 2 }, { x: xr - 40, y: sB - hh * 0.08 });
        ci.push(ctrl.length); isl.push({ sx: xsL[col], sy: yy }); ctrl.push({ x: xsL[col], y: yy });
      }
      ctrl.push({ x: -150, y: sB }, { x: -450, y: sB }, { x: -900, y: sB });
    } else {   // 7-10 ada, dikey: dört sütunlu yılan (3 sıra); iPad'i yan çevir işareti üstte küçük
      var xsP = [0.19, 0.40, 0.61, 0.82].map(function (f) { return f * VW; }), rowsN = Math.ceil(n / 4);
      tr = 0.36; R = 64; off = R * 2.5; cs0 = 160;
      var csp = Math.min(cs0, (VW - 140) / 5.5), php = csp + 150, sA2 = 330, bottom = VH - php - 16 - 70;
      var dyP = rowsN > 1 ? clamp((bottom - sA2) / (rowsN - 1), 270, 360) : 300, xrP = VW - 62, xlP = 62;
      ctrl.push({ x: -900, y: sA2 }, { x: -450, y: sA2 }, { x: -150, y: sA2 });
      for (i = 0; i < n; i++) {
        var rw = Math.floor(i / 4), cc = i % 4, colP = rw % 2 ? 3 - cc : cc, yP = sA2 + rw * dyP;
        if (cc === 0 && rw > 0) {
          var yp = sA2 + (rw - 1) * dyP, xu = rw % 2 ? xrP : xlP, dxu = rw % 2 ? -40 : 40;
          ctrl.push({ x: xu + dxu, y: yp + dyP * 0.08 }, { x: xu, y: yp + dyP / 2 }, { x: xu + dxu, y: yp + dyP * 0.92 });
        }
        ci.push(ctrl.length); isl.push({ sx: xsP[colP], sy: yP }); ctrl.push({ x: xsP[colP], y: yP });
      }
      var rwL = Math.floor((n - 1) / 4), sg = rwL % 2 ? -1 : 1;
      var mL = n - 4 * (rowsN - 1);   // son sıradaki ada sayısı; boş yuvaların ortası = deniz oku için (adalardan uzak, ilk satırdan ayrı)
      if (mL < 4) { var fr = []; for (var fc = 0; fc < 4; fc++) if (rwL % 2 ? fc <= 3 - mL : fc >= mL) fr.push(xsP[fc]); if (fr.length) okSlot = { x: fr.reduce(function (a, b) { return a + b; }, 0) / fr.length, y: isl[n - 1].sy - off }; }
      var yL = isl[n - 1].sy; if (sg > 0) ctrl.push({ x: VW + 150, y: yL }, { x: VW + 450, y: yL }, { x: VW + 900, y: yL }); else ctrl.push({ x: -150, y: yL }, { x: -450, y: yL }, { x: -900, y: yL });
    }
    var N = 28, px = [], py = [], cum = [], idxOf = [];
    for (var k = 1; k <= ctrl.length - 3; k++) {
      var p0 = ctrl[k - 1], p1 = ctrl[k], p2 = ctrl[k + 1], p3 = ctrl[k + 2];
      idxOf[k] = px.length;
      for (var j = 0; j < N; j++) {
        var t = j / N, t2 = t * t, t3 = t2 * t;
        px.push(0.5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3));
        py.push(0.5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3));
      }
    }
    var kl = ctrl.length - 2; idxOf[kl] = px.length; px.push(ctrl[kl].x); py.push(ctrl[kl].y);
    cum[0] = 0; for (i = 1; i < px.length; i++) cum[i] = cum[i - 1] + Math.hypot(px[i] - px[i - 1], py[i] - py[i - 1]);
    var sIsl = []; for (i = 0; i < n; i++) sIsl.push(cum[idxOf[ci[i]]]);
    var cs = Math.min(cs0, (VW - 140) / 5.5), pw = cs * 5.5 + 100, ph = cs + 150;
    L = { W: W, H: H, s: s, VW: VW, VH: VH, n: n, deniz: deniz, b0: deniz * 10, portrait: portrait, tr: tr, R: R, px: px, py: py, cum: cum, total: cum[cum.length - 1], isl: isl, sIsl: sIsl, sBas: cum[idxOf[2]],
      panel: { cs: cs, w: pw, h: ph, x: (VW - pw) / 2, y: VH - ph - 16, gap: cs * 0.1 }, kartKonum: [], okSlot: okSlot };
    for (i = 0; i < n; i++) { isl[i].ix = isl[i].sx; isl[i].iy = isl[i].sy - off; isl[i].s = sIsl[i]; }
    // deniz geçiş oku (≥70 pt, alt kenar kuralı: alttaki 64 px + güvenli alana konmaz). Yatayda alt köşede, dikeyde üst köşede (panel altta olduğundan).
    if (denizSay() > 1) {
        var dp = Math.min(global.devicePixelRatio || 1, 2.5), yas = Math.max(64 * dp, (global.ARAYUZ && ARAYUZ.altYasakPx ? (+ARAYUZ.altYasakPx() || 0) : 0)) / s;
        var okR = Math.max(50, 46 / s), ileri = deniz === 0;
        if (portrait && okSlot) L.ok = { x: okSlot.x, y: okSlot.y, r: okR * 1.08, d: ileri ? 1 : 0, yon: ileri ? 1 : -1 };   // dikey: alttaki boş ada yuvasında (adalara binmez)
        else if (portrait) L.ok = { x: ileri ? VW - okR - 26 : okR + 26, y: okR + 26 + 8 * dp / s, r: okR, d: ileri ? 1 : 0, yon: ileri ? 1 : -1 };
        else L.ok = { x: ileri ? VW - okR - 30 : okR + 30, y: VH - yas - okR - 22, r: okR, d: ileri ? 1 : 0, yon: ileri ? 1 : -1 };
        L.ok.d = deniz === 0 ? 1 : deniz - 1;
    } else L.ok = null;
    return L;
  }
  function pozYol(sv) {   // yay uzunluğu → {x,y,tx,ty}
    var cum = L.cum, n = cum.length, tot = L.total, a, b, d;
    if (sv <= 0) { a = 0; b = 1; d = sv; }
    else if (sv >= tot) { a = n - 2; b = n - 1; d = sv - cum[n - 2]; }
    else { a = 0; b = n - 1; while (b - a > 1) { var m = (a + b) >> 1; if (cum[m] <= sv) a = m; else b = m; } d = sv - cum[a]; }
    var dx = L.px[b] - L.px[a], dy = L.py[b] - L.py[a], ln = Math.hypot(dx, dy) || 1, tx = dx / ln, ty = dy / ln;
    return { x: L.px[a] + tx * d, y: L.py[a] + ty * d, tx: tx, ty: ty };
  }
  function trenYerlestir(c, p, tr, fn) {
    var sg = p.tx >= 0 ? 1 : -1, f = clamp(p.tx / 0.62, -1, 1);   // dik yola yaklaşınca yan yüz yumuşakça daralıp öbür yana döner (ani ayna çevirmesi yok)
    var th0 = Math.atan2(sg * p.ty, Math.abs(p.tx)), th = 0.26 * Math.tanh(th0 / 0.26);   // dik yolda gövde dışarı yatmasın: eğim yumuşakça en çok ~0.26 rad (15°)
    c.save(); c.translate(p.x, p.y); c.rotate(th); c.scale(Math.max(Math.abs(f), 0.45) * sg * tr, tr); fn(c); c.restore();
  }

  // ---------------------------------------------------------------- arka planlar
  var bulutS = null, golgeS = null;
  function bulut(c, x, y, k, alfa) {
    if (!bulutS) bulutS = (function () { var cv = tuval(320, 160), g = cv.getContext('2d'); g.fillStyle = '#fff';
      [[80, 100, 52], [140, 80, 66], [205, 98, 54], [250, 112, 36], [40, 114, 34]].forEach(function (b) { g.beginPath(); g.arc(b[0], b[1], b[2], 0, TAU); g.fill(); });
      g.fillRect(40, 100, 210, 36); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(160,200,235,.35)'; g.fillRect(0, 118, 320, 60); return cv; })();
    c.globalAlpha = alfa == null ? 0.95 : alfa; c.drawImage(bulutS, x, y, 320 * k, 160 * k); c.globalAlpha = 1;
  }
  function agac(c, x, y, k, renk) {
    c.save(); c.translate(x, y); c.scale(k, k);
    rr(c, -9, -52, 18, 54, 6); dolgu(c, '#e8b88a', 4);
    c.beginPath(); c.arc(0, -86, 46, 0, TAU); dolgu(c, renk, 5);
    c.beginPath(); c.arc(-14, -100, 18, 0, TAU); c.fillStyle = 'rgba(255,255,255,.22)'; c.fill();
    c.restore();
  }
  function tepeler(c, VW, y0, renk, genlik, faz, yuk) {
    c.beginPath(); c.moveTo(0, y0 + 600);
    for (var x = 0; x <= VW + 20; x += 20) c.lineTo(x, y0 - Math.sin(x / genlik + faz) * yuk - Math.sin(x / (genlik * 0.43) + faz * 2) * yuk * 0.3);
    c.lineTo(VW + 20, y0 + 600); c.closePath(); c.fillStyle = renk; c.fill();
  }
  // final: vagonlar satırlara dizilir (alttan üste; alt satırda lokomotif de var)
  function finalSatirlar(n) {
    var r = [], k;
    if (L.portrait) {
      if (n <= 3) return [n]; if (n <= 6) return [3, n - 3];
      if (n <= 13) { var m = Math.min(4, n - 3), son = n - 3 - m; return son > 0 ? [3, m, son] : [3, m]; }
      for (k = n; k > 0; k -= 5) r.push(Math.min(5, k)); return r;   // 14-20 vagon: beşer vagonluk satırlar
    }
    if (n <= 6) return [n]; if (n <= 10) return [5, n - 5];
    for (k = n; k > 0; k -= 7) r.push(Math.min(7, k)); return r;   // 11-21 vagon: yedişer vagonluk satırlar
  }
  function finalRaylar(nr) {   // alttan üste ray y'leri
    var VH = L.VH, b, i, a;
    if (L.portrait) {
      if (nr >= 4) { b = Math.round(VH * 0.82); var sp = Math.min(290, (b - 380) / (nr - 1)); a = []; for (i = 0; i < nr; i++) a.push(Math.round(b - i * sp)); return a; }
      if (nr >= 3) { b = Math.round(VH * 0.76); return [b, b - 290, b - 580]; } b = Math.round(VH * 0.7); return [b, b - 270];
    }
    return nr >= 3 ? [760, 540, 320] : nr >= 2 ? [575, 290] : [745];
  }
  function finalUfuk(nr, ray) { return L.portrait ? ray[ray.length - 1] : (nr >= 3 ? 270 : nr >= 2 ? 450 : ray[0]); }
  function railY() { return L.portrait ? Math.round(L.VH * 0.62) : 745; }
  function istasyon(c, VW, base) {   // uzak tepede küçük istasyon: tren önünden geçse de bina örtülmez
    var sc = L.portrait ? 0.6 : 0.62, cx = VW * 0.5, rail = 0;
    c.save(); c.translate(cx, base); c.scale(sc, sc);
    c.beginPath(); c.ellipse(0, 60, 440, 80, 0, 0, TAU); c.fillStyle = '#8fd48a'; c.fill();
    c.beginPath(); c.ellipse(0, 70, 330, 56, 0, 0, TAU); c.fillStyle = '#a6e09f'; c.fill();
    var bx = 0, bw = 460, by = rail - 36, top = by - 230;
    rr(c, bx - bw / 2 - 40, by - 14, bw + 80, 26, 8); dolgu(c, '#b9a6ff', 5);
    rr(c, bx - bw / 2, top + 60, bw, 170, 14); dolgu(c, '#fff7e6', 6);
    c.beginPath(); c.moveTo(bx - bw / 2 - 26, top + 66); c.lineTo(bx, top - 20); c.lineTo(bx + bw / 2 + 26, top + 66); c.closePath(); dolgu(c, '#ff8a7a', 6);
    c.beginPath(); c.arc(bx, top + 28, 34, 0, TAU); dolgu(c, CREAM, 5);
    c.strokeStyle = DK; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(bx, top + 28); c.lineTo(bx, top + 8); c.moveTo(bx, top + 28); c.lineTo(bx + 14, top + 34); c.stroke();
    rr(c, bx - 34, by - 110, 68, 110, 30); dolgu(c, '#5b86d6', 5);
    [-1, 1].forEach(function (d) { rr(c, bx + d * 150 - 40, top + 110, 80, 74, 14); dolgu(c, '#a8e0ff', 5); c.strokeStyle = DK; c.lineWidth = 4; c.beginPath(); c.moveTo(bx + d * 150, top + 110); c.lineTo(bx + d * 150, top + 184); c.stroke(); });
    c.restore(); c.save();
    var rnd = ['#ff8a7a', '#ffd45c', '#8fd3f4', '#7fd8b4', '#ffb27a', '#b9a6ff'];
    c.strokeStyle = DK; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 90); c.quadraticCurveTo(VW / 2, 250, VW, 90); c.stroke();
    for (var i = 1; i < 22; i++) { var t = i / 22, x = VW * t, y = (1 - t) * (1 - t) * 90 + 2 * t * (1 - t) * 250 + t * t * 90; c.beginPath(); c.moveTo(x - 17, y); c.lineTo(x + 17, y); c.lineTo(x, y + 44); c.closePath(); dolgu(c, rnd[i % rnd.length], 3); }
    c.restore();
  }
  function sahneArka(tur, nr) {   // 'baslik' | 'bitti' | 'bitti2'; nr: final ray sayısı
    nr = nr || 1;
    return sprite('arka_' + tur + (nr > 1 ? '_' + nr : ''), L.VW, L.VH, function (c) {
      var ray = tur !== 'baslik' ? finalRaylar(nr) : [railY()], VW = L.VW, VH = L.VH, R = MF.rnd(tur !== 'baslik' ? 77 : 31), i, xx;
      var gr = tur !== 'baslik' ? finalUfuk(nr, ray) : ray[0];   // gr: zemin/tepe çizgisi
      var g = c.createLinearGradient(0, 0, 0, gr);
      if (tur !== 'baslik') { g.addColorStop(0, '#6fc0ee'); g.addColorStop(0.6, '#ffd9a8'); g.addColorStop(1, '#ffe9c2'); }
      else { g.addColorStop(0, '#6cc4f2'); g.addColorStop(0.65, '#bfe8fa'); g.addColorStop(1, '#fff0c9'); }
      c.fillStyle = g; c.fillRect(0, 0, VW, VH);
      var gx = VW * (tur !== 'baslik' ? 0.1 : 0.88), gy = VH * 0.1;
      var rg = c.createRadialGradient(gx, gy, 10, gx, gy, 190); rg.addColorStop(0, 'rgba(255,244,170,1)'); rg.addColorStop(0.35, 'rgba(255,236,140,.55)'); rg.addColorStop(1, 'rgba(255,236,140,0)');
      c.fillStyle = rg; c.fillRect(gx - 200, gy - 200, 400, 400);
      c.beginPath(); c.arc(gx, gy, 62, 0, TAU); c.fillStyle = '#ffe57a'; c.fill();
      if (tur === 'bitti2') {   // gökkuşağı: uçları tepelerin arkasında
        var gR = Math.min(VW * 0.44, 430, gr - 100), gc = ['#ff8a8a', '#ffb27a', '#ffe27a', '#9fe3a0', '#8fd3f4', '#a9a6f5', '#d9a8f0'];
        c.lineCap = 'butt'; for (i = 0; i < 7; i++) { c.beginPath(); c.arc(VW / 2, gr - 90, gR - i * 22, Math.PI, 0); c.lineWidth = 23; c.strokeStyle = gc[i]; c.stroke(); }
        c.beginPath(); c.arc(VW / 2, gr - 90, gR + 11, Math.PI, 0); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.7)'; c.stroke();
        c.beginPath(); c.arc(VW / 2, gr - 90, gR - 6 * 22 - 11, Math.PI, 0); c.strokeStyle = 'rgba(255,255,255,.7)'; c.stroke();
      }
      tepeler(c, VW, gr - 120, '#9fdc9b', 260, 1.1, 38);
      tepeler(c, VW, gr - 70, '#78c67a', 190, 3.2, 30);
      for (i = 0; i < 9; i++) { xx = (i + 0.3 + R() * 0.5) * VW / 9; agac(c, xx, gr - 38 + (R() - 0.5) * 16, 0.55 + R() * 0.25, ['#58b45f', '#6cc56b', '#4aa356'][i % 3]); }
      var gg = c.createLinearGradient(0, gr - 30, 0, VH); gg.addColorStop(0, '#7ccf6c'); gg.addColorStop(1, '#4f9f4f');
      c.fillStyle = gg; c.fillRect(0, gr - 10, VW, VH - gr + 10);
      for (i = 0; i < 60; i++) { var fx2 = R() * VW, fy = gr + 40 + R() * (VH - gr - 44); c.beginPath(); c.arc(fx2, fy, 5 + R() * 3, 0, TAU); c.fillStyle = ['#fff', '#ffd23f', '#ff8fb1', '#ffb347'][i % 4]; c.fill(); c.beginPath(); c.arc(fx2, fy, 2.2, 0, TAU); c.fillStyle = '#e07a1f'; c.fill(); }
      ray.forEach(function (ry) {
      c.fillStyle = '#e9dcc4'; rr(c, -10, ry - 4, VW + 20, 34, 8); c.fill();
      c.fillStyle = '#ffb27a'; for (xx = -10; xx < VW + 20; xx += 30) { rr(c, xx, ry + 6, 20, 18, 4); c.fill(); }
      c.fillStyle = DK; c.fillRect(0, ry - 6, VW, 12); c.fillStyle = '#e4e8ec'; c.fillRect(0, ry - 4, VW, 6);
      });
      if (tur !== 'baslik' && gr >= 560) istasyon(c, VW, gr - 215);
    });
  }
  function denizArka() {
    var D2 = L.deniz === 1;   // ikinci deniz: turkuaz-lila, uzakta gökkuşağı, inci/yıldız süsleri
    return sprite('deniz' + L.deniz, L.VW, L.VH, function (c) {
      var VW = L.VW, VH = L.VH, R = MF.rnd(D2 ? 7771 : 555), i;
      var g = c.createLinearGradient(0, 0, 0, VH);
      if (D2) { g.addColorStop(0, '#c6f4e6'); g.addColorStop(0.45, '#8fe0e6'); g.addColorStop(0.8, '#8fb8f0'); g.addColorStop(1, '#a99be8'); }
      else { g.addColorStop(0, '#b4ecf6'); g.addColorStop(0.55, '#86d6f0'); g.addColorStop(1, '#68c3ea'); }
      c.fillStyle = g; c.fillRect(0, 0, VW, VH);
      if (D2) {   // uzakta büyük soluk gökkuşağı (adaların arkasında)
        var gc = ['#ff8a8a', '#ffb27a', '#ffe27a', '#9fe3a0', '#8fd3f4', '#a9a6f5', '#d9a8f0'], gcx = VW * 0.5, gcy = L.portrait ? VH * 0.5 : VH * 0.72, gR = L.portrait ? VW * 0.47 : Math.min(VW * 0.4, 560);
        var rq = S * 1.15, rb = tuval(VW * rq, VH * rq), rc = rb.getContext('2d'); rc.scale(rq, rq);   // uçları denize karışsın: alta doğru silinen yumuşak gökkuşağı (sert kesik yok)
        rc.lineCap = 'butt';
        for (i = 0; i < 7; i++) { rc.beginPath(); rc.arc(gcx, gcy, gR - i * 24, Math.PI, 0); rc.lineWidth = 25; rc.strokeStyle = gc[i]; rc.stroke(); }
        rc.globalCompositeOperation = 'destination-in';
        var rg2 = rc.createLinearGradient(0, gcy - gR, 0, gcy + 6); rg2.addColorStop(0, 'rgba(0,0,0,1)'); rg2.addColorStop(0.55, 'rgba(0,0,0,1)'); rg2.addColorStop(1, 'rgba(0,0,0,0)');
        rc.fillStyle = rg2; rc.fillRect(0, 0, VW, VH);
        c.globalAlpha = 0.34; c.drawImage(rb, 0, 0, VW, VH); c.globalAlpha = 1;
      }
      for (i = 0; i < L.n; i++) {   // tek yumuşak sığ su halkası
        var is = L.isl[i]; c.beginPath(); c.ellipse(is.ix, is.iy + 10, L.R * 1.75, L.R * 1.5, 0, 0, TAU); c.fillStyle = D2 ? 'rgba(240,236,255,.6)' : 'rgba(225,252,250,.55)'; c.fill();
      }
      c.strokeStyle = D2 ? 'rgba(255,255,255,.6)' : 'rgba(255,255,255,.55)'; c.lineWidth = 4; c.lineCap = 'round';
      for (i = 0; i < 90; i++) { var x = R() * VW, y = R() * VH, w = 16 + R() * 24; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w / 2, y - 8, x, y); c.quadraticCurveTo(x + w / 2, y + 8, x + w, y); c.stroke(); }
      if (D2) {   // inci kabarcıkları ve küçük yıldız parıltıları
        for (i = 0; i < 26; i++) { var px2 = R() * VW, py2 = R() * VH, pr = 5 + R() * 9; c.beginPath(); c.arc(px2, py2, pr, 0, TAU); c.fillStyle = 'rgba(255,255,255,.38)'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = 'rgba(255,255,255,.75)'; c.stroke(); c.beginPath(); c.arc(px2 - pr * 0.3, py2 - pr * 0.3, pr * 0.25, 0, TAU); c.fillStyle = '#fff'; c.fill(); }
        for (i = 0; i < 14; i++) { yildizYol(c, R() * VW, R() * VH, 8 + R() * 8, 0.4); c.fillStyle = 'rgba(255,255,255,.7)'; c.fill(); }
      }
      for (i = 0; i < (D2 ? 0 : 3); i++) {   // oyuncak yelkenliler
        var bx = (0.2 + i * 0.3 + R() * 0.1) * VW, by = L.portrait ? VH * (0.05 + i * 0.05) : VH * (0.8 + (i % 2) * 0.04);
        if (L.portrait) { bx = [0.47, 0.54, 0.5][i] * VW; by = [VH * 0.36, VH * 0.45, VH * 0.6][i]; }
        if (!L.portrait && i === 1) by = VH * 0.07;
        if (L.n > 6) {   // yelkenliler panelin ve deniz okunun ARKASINA düşmesin: yalnız boş deniz köşelerinde
          if (i > 1 || (L.portrait && !L.okSlot)) continue;
          if (L.portrait) { if (i === 0) continue; bx = 0.92 * VW; by = L.okSlot.y - 4; } else { bx = [0.05, 0.1][i] * VW; by = VH * [0.84, 0.94][i]; }
        }
        c.save(); c.translate(bx, by); c.scale(0.75, 0.75);
        c.beginPath(); c.moveTo(-36, 0); c.lineTo(36, 0); c.lineTo(26, 20); c.lineTo(-26, 20); c.closePath(); dolgu(c, ['#ff8a7a', '#ffd45c', '#b9a6ff'][i % 3], 4);
        c.strokeStyle = DK; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -64); c.stroke();
        c.beginPath(); c.moveTo(4, -62); c.lineTo(32, -10); c.lineTo(4, -10); c.closePath(); dolgu(c, '#fff', 4);
        c.beginPath(); c.moveTo(-4, -54); c.lineTo(-24, -10); c.lineTo(-4, -10); c.closePath(); dolgu(c, ['#7fd8b4', '#ff8a7a', '#8fd3f4'][i % 3], 4);
        c.restore();
      }
      var n = L.px.length;
      function norm(j) { var a = Math.max(0, j - 1), b = Math.min(n - 1, j + 1), dx = L.px[b] - L.px[a], dy = L.py[b] - L.py[a], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; }
      function iz(off) { c.beginPath(); for (var j = 0; j < n; j++) { var nn = norm(j); c[j ? 'lineTo' : 'moveTo'](L.px[j] + nn[0] * off, L.py[j] + nn[1] * off); } }
      c.lineJoin = 'round'; c.lineCap = 'butt';
      c.save(); c.translate(0, 14); iz(0); c.strokeStyle = 'rgba(20,90,140,.22)'; c.lineWidth = 46; c.stroke(); c.restore();
      iz(0); c.strokeStyle = DK; c.lineWidth = 46; c.stroke();           // köprü
      iz(0); c.strokeStyle = '#fff'; c.lineWidth = 38; c.stroke();
      iz(0); c.strokeStyle = D2 ? '#f1e8ff' : '#fff1d0'; c.lineWidth = 30; c.stroke();
      c.strokeStyle = '#ffb27a'; c.lineWidth = 7; c.lineCap = 'round';
      for (var sv = 10; sv < L.total; sv += 20) { var p = pozYol(sv); c.beginPath(); c.moveTo(p.x - p.ty * 14, p.y + p.tx * 14); c.lineTo(p.x + p.ty * 14, p.y - p.tx * 14); c.stroke(); }
      [-8, 8].forEach(function (o) { iz(o); c.strokeStyle = DK; c.lineWidth = 7; c.stroke(); iz(o); c.strokeStyle = '#8fd3f4'; c.lineWidth = 3.5; c.stroke(); });
      for (i = 0; i < L.n; i++) {   // raydan her adaya kısa köprü
        var ik = L.isl[i], x0 = ik.sx, y0 = ik.sy - 18, x1 = ik.ix, y1 = ik.iy + L.R * 0.72, kr = adaRenk(L.b0 + i);
        c.lineCap = 'round';
        c.beginPath(); c.moveTo(x0, y0 + 10); c.lineTo(x1, y1 + 10); c.strokeStyle = 'rgba(20,90,140,.22)'; c.lineWidth = 36; c.stroke();
        c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.strokeStyle = DK; c.lineWidth = 36; c.stroke();
        c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.strokeStyle = D2 ? '#f1e8ff' : '#fff1d0'; c.lineWidth = 27; c.stroke();
        c.lineCap = 'butt'; c.strokeStyle = '#ffb27a'; c.lineWidth = 5;
        for (var q = 0.12; q < 0.95; q += 0.14) { var qx = x0 + (x1 - x0) * q, qy = y0 + (y1 - y0) * q; c.beginPath(); c.moveTo(qx - 10, qy); c.lineTo(qx + 10, qy); c.stroke(); }
        c.beginPath(); c.arc(x0, y0 + 14, 15, 0, TAU); dolgu(c, mix(kr, '#ffffff', 0.35), 5);   // durak noktası
      }
    });
  }
  function adaSprite(ai) {
    var R = L.R, w = R * 2.8, h = R * 3.0;
    return sprite('ada' + ai, w, h, function (c) {
      var renk = adaRenk(ai);
      c.translate(w / 2, R * 1.2);
      function blob(rk, dy, ph, wob) { wob = wob == null ? 1 : wob; c.beginPath(); for (var q = 0; q <= 48; q++) { var th = q / 48 * TAU, rr2 = R * rk * (1 + wob * (0.06 * Math.sin(3 * th + ai * 1.7 + ph) + 0.035 * Math.sin(5 * th + ai + ph * 2))); c[q ? 'lineTo' : 'moveTo'](Math.cos(th) * rr2 * 1.06, dy + Math.sin(th) * rr2 * 0.92); } c.closePath(); }
      function poly(pts, k, dy) { c.beginPath(); pts.forEach(function (p, i) { c[i ? 'lineTo' : 'moveTo'](p[0] * R * k, dy + p[1] * R * k); }); c.closePath(); }
      function agac(x, y, s, g, g2) { c.save(); c.translate(x * R, y * R); c.scale(s, s); c.fillStyle = '#9a6a3a'; rr(c, -5, -4, 10, 18, 3); dolgu(c, '#c58a52', 3); c.beginPath(); c.moveTo(0, -46); c.lineTo(22, -8); c.lineTo(-22, -8); c.closePath(); dolgu(c, g, 4); c.beginPath(); c.moveTo(0, -30); c.lineTo(28, 6); c.lineTo(-28, 6); c.closePath(); dolgu(c, g2 || g, 4); c.restore(); }
      function kristal(x, y, hh, col) { var cw = hh * 0.3 * R; x *= R; y *= R; hh *= R; c.beginPath(); c.moveTo(x - cw, y); c.lineTo(x - cw * 0.85, y - hh * 0.62); c.lineTo(x, y - hh); c.lineTo(x + cw * 0.85, y - hh * 0.62); c.lineTo(x + cw, y); c.closePath(); dolgu(c, col, 4); c.beginPath(); c.moveTo(x - cw * 0.45, y - hh * 0.1); c.lineTo(x - cw * 0.4, y - hh * 0.6); c.lineTo(x - cw * 0.05, y - hh * 0.85); c.lineTo(x - cw * 0.02, y - hh * 0.2); c.closePath(); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill(); }
      var T = ai;
      if (T === 0) {   // GÖL: kum kıyı, mavi su, nilüfer, kamış
        blob(1.0, R * 0.2, 0, 0.7); dolgu(c, '#d9b46a', 6);
        blob(1.0, 0, 0, 0.7); dolgu(c, '#ffe8a6', 6);
        blob(0.86, 0, 0.5, 0.6); dolgu(c, '#74cdee', 5);
        blob(0.74, 0, 0.9, 0.5); c.fillStyle = '#a4e4f8'; c.fill();
        c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, R * 0.8, Math.PI * 1.1, Math.PI * 1.55); c.stroke();
        [[-0.78, 0.42, 0.15, 0], [0.8, 0.3, 0.13, 1.5]].forEach(function (p) { c.beginPath(); c.ellipse(p[0] * R, p[1] * R, p[2] * R * 1.2, p[2] * R * 0.8, 0, 0.5, TAU - 0.1); c.lineTo(p[0] * R, p[1] * R); dolgu(c, '#6fcf7a', 3); });
        c.beginPath(); c.arc(-0.78 * R, 0.4 * R, R * 0.045, 0, TAU); dolgu(c, '#ff9ec0', 2);
        [[0.96, 0.62], [1.08, 0.5], [0.86, 0.5]].forEach(function (p, k) { c.strokeStyle = '#4fa86a'; c.lineWidth = 4; c.beginPath(); c.moveTo(p[0] * R, p[1] * R); c.lineTo(p[0] * R + 2, (p[1] - 0.36 - k * 0.04) * R); c.stroke(); c.beginPath(); c.ellipse(p[0] * R + 2, (p[1] - 0.42 - k * 0.04) * R, R * 0.04, R * 0.09, 0, 0, TAU); dolgu(c, '#b0703c', 3); });
      } else if (T === 1) {   // TERAZİ: turuncu çarşı, çizgili tenteler
        c.beginPath(); rr(c, -R * 1.0, -R * 0.74 + R * 0.2, R * 2.0, R * 1.52, R * 0.36); dolgu(c, '#c9742c', 6);
        rr(c, -R * 1.0, -R * 0.74, R * 2.0, R * 1.52, R * 0.36); dolgu(c, '#ffd9a0', 6);
        rr(c, -R * 0.88, -R * 0.62, R * 1.76, R * 1.28, R * 0.28); dolgu(c, '#ffeccb', 4);
        c.strokeStyle = 'rgba(232,135,43,.25)'; c.lineWidth = 3; for (var gx = -0.6; gx < 0.7; gx += 0.3) { c.beginPath(); c.moveTo(gx * R, 0.5 * R); c.lineTo(gx * R, 0.64 * R); c.stroke(); }
        [-0.78, 0.78].forEach(function (cx, k) {
          var tx = cx * R, ty = -0.52 * R, tw = R * 0.5;
          c.strokeStyle = DK; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(tx - tw * 0.8, ty); c.lineTo(tx - tw * 0.8, ty + R * 0.5); c.moveTo(tx + tw * 0.8, ty); c.lineTo(tx + tw * 0.8, ty + R * 0.5); c.stroke();
          for (var s = 0; s < 4; s++) { var x0 = tx - tw + s * tw / 2; c.beginPath(); c.moveTo(x0, ty - R * 0.3); c.lineTo(x0 + tw / 2, ty - R * 0.3); c.lineTo(x0 + tw / 2 + (s % 2 ? 3 : 0), ty + R * 0.02); c.arc(x0 + tw / 4 + (s % 2 ? 1.5 : 0), ty + R * 0.02, tw / 4, 0, Math.PI); c.lineTo(x0, ty - R * 0.3); c.closePath(); dolgu(c, s % 2 ? '#fff' : '#ff8a4a', 3.5); }
        });
        [[-0.8, 0.5, '#ffb86a'], [0.82, 0.5, '#8fd3f4']].forEach(function (p) { rr(c, p[0] * R - R * 0.14, p[1] * R - R * 0.12, R * 0.28, R * 0.24, 4); dolgu(c, p[2], 3.5); });
      } else if (T === 2) {   // MADEN: taşlı mor kaya + kristaller
        var pts = [[1, 0], [0.8, 0.62], [0.35, 0.95], [-0.3, 0.92], [-0.82, 0.6], [-1.02, -0.05], [-0.78, -0.68], [-0.2, -0.93], [0.5, -0.86], [0.92, -0.42]];
        poly(pts, 1.0, R * 0.22); dolgu(c, '#5b3f91', 6);
        poly(pts, 1.0, 0); dolgu(c, '#a98be0', 6);
        poly(pts, 0.82, 0); dolgu(c, '#c4aef0', 4);
        kristal(-0.84, -0.34, 0.62, '#ff9ad5'); kristal(0.86, -0.32, 0.7, '#7fe3f0'); kristal(0.95, 0.4, 0.42, '#ffe27a'); kristal(-0.92, 0.46, 0.36, '#9bf0c0'); kristal(-0.5, -0.8, 0.4, '#7fe3f0');
      } else if (T === 3) {   // DAĞ: karlı tepeler, çam
        blob(1.02, R * 0.2, 0.3, 0.5); dolgu(c, '#6f9fd6', 6);
        blob(1.02, 0, 0.3, 0.5); dolgu(c, '#f2faff', 6);
        blob(0.86, R * 0.04, 0.8, 0.4); dolgu(c, '#d7ecfb', 4);
        function dag(x, y, hh, ww, col) { x *= R; y *= R; hh *= R; ww *= R; c.beginPath(); c.moveTo(x - ww, y); c.lineTo(x, y - hh); c.lineTo(x + ww, y); c.closePath(); dolgu(c, col, 5); c.beginPath(); c.moveTo(x - ww * 0.36, y - hh * 0.64); c.lineTo(x, y - hh); c.lineTo(x + ww * 0.36, y - hh * 0.64); c.lineTo(x + ww * 0.15, y - hh * 0.5); c.lineTo(x, y - hh * 0.62); c.lineTo(x - ww * 0.16, y - hh * 0.5); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = DK; c.lineJoin = 'round'; c.stroke(); }
        dag(0.62, -0.1, 0.92, 0.55, '#8fb2e6'); dag(-0.4, -0.05, 1.08, 0.72, '#6f95d9');
        agac(-0.92, 0.5, 0.62, '#5dc08a', '#7fd8a4'); agac(0.95, 0.52, 0.5, '#5dc08a', '#7fd8a4');
      } else if (T === 4) {   // FENER: deniz feneri silüeti, kaya, köpük
        blob(1.12, R * 0.2, 0.2, 1.3); c.lineWidth = 15; c.strokeStyle = 'rgba(255,255,255,.7)'; c.stroke();
        blob(1.0, R * 0.2, 0.2, 1.3); dolgu(c, '#6e86aa', 6);
        blob(1.0, 0, 0.2, 1.3); dolgu(c, '#e4d4b8', 6);
        blob(0.84, 0, 0.7, 1.0); dolgu(c, '#f6e8cc', 4);
        var fx = 0.98 * R, fb = 0.26 * R, ft = -0.98 * R;   // kule
        c.save(); c.translate(fx, 0);
        c.beginPath(); c.moveTo(-0.2 * R, fb); c.lineTo(-0.13 * R, ft); c.lineTo(0.13 * R, ft); c.lineTo(0.2 * R, fb); c.closePath(); dolgu(c, '#fff', 5);
        c.save(); c.clip(); c.fillStyle = '#ff6f6a'; [[0.0, 0.3], [0.5, 0.8]].forEach(function (b) { c.fillRect(-R, ft + (fb - ft) * b[0] + 0, 2 * R, (fb - ft) * 0.22); }); c.restore();
        c.beginPath(); c.moveTo(-0.2 * R, fb); c.lineTo(-0.13 * R, ft); c.lineTo(0.13 * R, ft); c.lineTo(0.2 * R, fb); c.closePath(); c.lineWidth = 5; c.strokeStyle = DK; c.stroke();
        rr(c, -0.18 * R, ft - 0.12 * R, 0.36 * R, 0.12 * R, 4); dolgu(c, '#5b86d6', 4);
        rr(c, -0.1 * R, ft - 0.3 * R, 0.2 * R, 0.19 * R, 5); dolgu(c, '#ffe27a', 4);
        c.beginPath(); c.moveTo(-0.15 * R, ft - 0.3 * R); c.lineTo(0, ft - 0.46 * R); c.lineTo(0.15 * R, ft - 0.3 * R); c.closePath(); dolgu(c, '#ff6f6a', 4);
        c.restore();
        c.beginPath(); c.arc(-0.92 * R, 0.5 * R, R * 0.11, 0, TAU); dolgu(c, '#ff6f6a', 3.5); c.beginPath(); c.arc(-0.92 * R, 0.5 * R, R * 0.045, 0, TAU); c.fillStyle = '#fff'; c.fill();
      } else if (T === 6) {   // TEKERLEK KASABASI: çimen, sarı yol, turuncu çatılı evler, tekerlek
        blob(1.0, R * 0.2, 0.4, 0.6); dolgu(c, '#d9a93f', 6);
        blob(1.0, 0, 0.4, 0.6); dolgu(c, '#c9ee8e', 6);
        c.beginPath(); c.ellipse(0, R * 0.04, R * 0.82, R * 0.66, 0, 0, TAU); c.lineWidth = R * 0.25; c.strokeStyle = DK; c.stroke();
        c.beginPath(); c.ellipse(0, R * 0.04, R * 0.82, R * 0.66, 0, 0, TAU); c.lineWidth = R * 0.17; c.strokeStyle = '#ffe27a'; c.stroke();
        c.setLineDash([R * 0.1, R * 0.12]); c.beginPath(); c.ellipse(0, R * 0.04, R * 0.82, R * 0.66, 0, 0, TAU); c.lineWidth = R * 0.03; c.strokeStyle = '#fff'; c.stroke(); c.setLineDash([]);
        [[-0.84, 0.38], [0.84, 0.42]].forEach(function (h) {
          var hx = h[0] * R, hy = h[1] * R; rr(c, hx - R * 0.18, hy - R * 0.12, R * 0.36, R * 0.28, 5); dolgu(c, '#fff3d6', 4);
          c.beginPath(); c.moveTo(hx - R * 0.24, hy - R * 0.1); c.lineTo(hx, hy - R * 0.34); c.lineTo(hx + R * 0.24, hy - R * 0.1); c.closePath(); dolgu(c, '#ff9a4a', 4);
          rr(c, hx - R * 0.045, hy + R * 0.02, R * 0.09, R * 0.14, 3); dolgu(c, '#8fd3f4', 3);
        });
        teker(c, 0.9 * R, -0.34 * R, R * 0.17, 0.3, '#ff8a7a');
      } else if (T === 7) {   // ŞELALE VADİSİ: yeşil vadi, mavi şelale, gölet, taşlar
        blob(1.0, R * 0.2, 0.8, 0.6); dolgu(c, '#4e9a46', 6);
        blob(1.0, 0, 0.8, 0.6); dolgu(c, '#9be07a', 6);
        poly([[-1.0, -0.78], [-0.62, -0.86], [-0.5, -0.1], [-1.0, 0.0]], 1.0, 0); dolgu(c, '#b9c6d9', 5);
        rr(c, -0.86 * R, -0.8 * R, 0.17 * R, 0.78 * R, 6); dolgu(c, '#8fd3f4', 4);
        c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(-0.82 * R, -0.74 * R, 0.04 * R, 0.55 * R);
        c.beginPath(); c.ellipse(-0.64 * R, 0.0, R * 0.27, R * 0.1, 0, 0, TAU); dolgu(c, '#8fd3f4', 4);
        c.beginPath(); c.ellipse(0.12 * R, 0.55 * R, R * 0.66, R * 0.26, 0, 0, TAU); dolgu(c, '#74cdee', 5);
        c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.arc(0.12 * R, 0.55 * R, R * 0.4, Math.PI * 1.1, Math.PI * 1.5); c.stroke();
        [[0.86, 0.36, 0.14], [0.98, 0.18, 0.09], [-0.66, 0.5, 0.1]].forEach(function (b) { c.beginPath(); c.ellipse(b[0] * R, b[1] * R, b[2] * R * 1.2, b[2] * R, 0, 0, TAU); dolgu(c, '#c9d4e8', 4); });
        agac(0.9, -0.12, 0.62, '#5dc08a', '#7fd8a4');
      } else if (T === 8) {   // ZIPZIP BAHÇESİ: pembe-mor bahçe, zıplayan mantarlar
        blob(1.0, R * 0.2, 0.2, 0.6); dolgu(c, '#b565b0', 6);
        blob(1.0, 0, 0.2, 0.6); dolgu(c, '#f7c6ee', 6);
        blob(0.86, 0, 0.9, 0.4); dolgu(c, '#fbd9f3', 4);
        var mant = function (x, y, k, col) {
          x *= R; y *= R; k *= R; rr(c, x - k * 0.13, y - k * 0.28, k * 0.26, k * 0.34, 5); dolgu(c, '#fff3d6', 4);
          c.beginPath(); c.ellipse(x, y - k * 0.26, k * 0.34, k * 0.26, 0, Math.PI, 0); c.closePath(); dolgu(c, col, 5);
          [[-0.15, -0.4, 0.05], [0.1, -0.46, 0.06], [0.2, -0.34, 0.04]].forEach(function (d) { c.beginPath(); c.arc(x + d[0] * k, y + d[1] * k + k * 0.1, d[2] * k, 0, TAU); c.fillStyle = '#fff'; c.fill(); });
        };
        mant(-0.82, 0.42, 0.9, '#ff6f91'); mant(0.84, 0.46, 1.0, '#b98bf0'); mant(0.9, -0.3, 0.62, '#ffd45c'); mant(-0.78, -0.34, 0.6, '#8fd3f4');
        c.beginPath(); c.arc(0.46 * R, 0.82 * R, R * 0.09, 0, TAU); dolgu(c, '#ff8fb1', 3.5);
      } else if (T === 9) {   // RENK BAHÇESİ: beyaz atölye, gökkuşağı tepe, boya damlaları
        blob(1.0, R * 0.2, 0.5, 0.5); dolgu(c, '#a99be0', 6);
        blob(1.0, 0, 0.5, 0.5); dolgu(c, '#fff8f0', 6);
        ['#ff8a8a', '#ffb27a', '#ffe27a', '#9fe3a0', '#8fd3f4', '#a9a6f5'].forEach(function (col, q) {
          c.beginPath(); c.arc(0, R * 0.12, R * (0.98 - q * 0.05), Math.PI * 1.04, Math.PI * 1.96); c.lineWidth = R * 0.055; c.strokeStyle = col; c.lineCap = 'butt'; c.stroke();
        });
        [[-0.56, 0.62, '#ff6f6a'], [0.0, 0.78, '#ffd23f'], [0.56, 0.62, '#4aa8f0']].forEach(function (b) { c.beginPath(); c.arc(b[0] * R, b[1] * R, R * 0.14, 0, TAU); dolgu(c, b[2], 4); c.beginPath(); c.arc((b[0] - 0.04) * R, (b[1] - 0.05) * R, R * 0.04, 0, TAU); c.fillStyle = 'rgba(255,255,255,.7)'; c.fill(); });
        c.beginPath(); c.arc(-0.92 * R, 0.1 * R, R * 0.1, 0, TAU); dolgu(c, '#ee7fc0', 3.5); c.beginPath(); c.arc(0.94 * R, 0.14 * R, R * 0.1, 0, TAU); dolgu(c, '#6cc46a', 3.5);
      } else if (T >= 10) {   // İKİNCİ DENİZ adaları: ada rengine göre yumuşak toprak + her adaya özgü küçük süsler
        var ad2 = adaAt(ai), id2 = ad2 && ad2.id || '';
        blob(1.0, R * 0.2, 0.3 + ai, 0.6); dolgu(c, mix(renk, '#2b4a6b', 0.38), 6);
        blob(1.0, 0, 0.3 + ai, 0.6); dolgu(c, mix(renk, '#ffffff', 0.5), 6);
        blob(0.86, 0, 0.9 + ai, 0.45); dolgu(c, mix(renk, '#ffffff', 0.72), 4);
        var yap2 = function (x, y, k) { c.save(); c.translate(x * R, y * R); c.scale(k, k); };
        if (id2 === 'muzik') {   // çam + nota
          agac(-0.92, 0.5, 0.62, '#4fb36a', '#6fcf86'); agac(0.95, 0.52, 0.5, '#4fb36a', '#6fcf86');
          yap2(0.84, -0.34, R / 100); c.beginPath(); c.ellipse(-8, 14, 9, 7, -0.4, 0, TAU); dolgu(c, '#ff8a7a', 3.5); cizg(c, [-1, 12, -1, -26, 14, -20], 4.5); c.beginPath(); c.ellipse(16, 8, 9, 7, -0.4, 0, TAU); dolgu(c, '#8fd3f4', 3.5); cizg(c, [23, 6, 23, -30], 4.5); c.restore();
        } else if (id2 === 'makara') {   // can simidi şamandıra + çark
          [[-0.9, 0.46, '#ff6f6a'], [-0.74, 0.62, '#ffd45c']].forEach(function (b) { c.beginPath(); c.arc(b[0] * R, b[1] * R, R * 0.13, 0, TAU); dolgu(c, b[2], 4); c.beginPath(); c.arc(b[0] * R, b[1] * R, R * 0.05, 0, TAU); c.fillStyle = '#fff'; c.fill(); });
          teker(c, 0.9 * R, -0.3 * R, R * 0.2, 0.4, '#ffd45c'); teker(c, 0.8 * R, 0.1 * R, R * 0.12, 0.9, '#ff8a7a');
        } else if (id2 === 'elek') {   // şemsiye + deniz kabuğu
          yap2(-0.86, -0.12, R / 100); cizg(c, [0, 8, 0, 56], 5); c.beginPath(); c.moveTo(-34, 8); c.quadraticCurveTo(0, -42, 34, 8); c.closePath(); dolgu(c, '#ff8a7a', 4.5); c.save(); c.clip(); c.fillStyle = '#fff'; c.fillRect(-12, -40, 12, 60); c.restore(); c.restore();
          c.beginPath(); c.arc(0.86 * R, 0.46 * R, R * 0.12, Math.PI, 0); c.lineTo(0.86 * R + R * 0.12, 0.5 * R); c.lineTo(0.86 * R - R * 0.12, 0.5 * R); c.closePath(); dolgu(c, '#ffb6c8', 4);
        } else if (id2 === 'buz') {   // buz kristalleri + kar yığını
          kristal(-0.86, -0.3, 0.64, '#bfe9ff'); kristal(0.88, -0.3, 0.72, '#d9f3ff'); kristal(0.96, 0.4, 0.4, '#a9dcf7'); kristal(-0.5, -0.82, 0.38, '#e8f8ff');
          c.beginPath(); c.ellipse(-0.82 * R, 0.5 * R, R * 0.2, R * 0.1, 0, Math.PI, 0); dolgu(c, '#fff', 4);
        } else if (id2 === 'tohum') {   // fidan + çit
          [[-0.86, 0.5], [0.88, 0.46], [0.9, -0.2]].forEach(function (p2, q) { yap2(p2[0], p2[1], R / 100 * (q === 2 ? 0.7 : 1)); cizg(c, [0, 8, 0, -30], 5, '#4fa86a'); c.beginPath(); c.ellipse(-14, -26, 15, 8, -0.5, 0, TAU); dolgu(c, '#7ccf4a', 3.5); c.beginPath(); c.ellipse(14, -34, 15, 8, 0.5, 0, TAU); dolgu(c, '#9be07a', 3.5); c.restore(); });
          c.strokeStyle = 'rgba(120,80,40,.3)'; c.lineWidth = 5; c.lineCap = 'round'; [0.3, 0.45].forEach(function (yy) { c.beginPath(); c.moveTo(-0.5 * R, yy * R + 0.3 * R); c.lineTo(0.5 * R, yy * R + 0.3 * R); c.stroke(); });
        } else if (id2 === 'elektrik') {   // direk + ampul
          yap2(0.9, -0.1, R / 100); cizg(c, [0, 50, 0, -30], 7); cizg(c, [-24, -30, 24, -30], 6); c.beginPath(); c.arc(0, -46, 15, 0, TAU); dolgu(c, '#fff3a8', 4); c.beginPath(); c.arc(-4, -50, 5, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.restore();
          yap2(-0.9, 0.34, R / 100 * 0.8); c.beginPath(); c.arc(0, 0, 14, 0, TAU); dolgu(c, '#ffe27a', 4); rr(c, -7, 12, 14, 10, 3); dolgu(c, '#b9c6d9', 3); c.restore();
        } else if (id2 === 'pinar') {   // gölet + taşlar + kamış
          c.beginPath(); c.ellipse(0.1 * R, 0.55 * R, R * 0.6, R * 0.22, 0, 0, TAU); dolgu(c, '#5fd4c8', 5);
          [[0.8, 0.4, 0.12], [-0.7, 0.45, 0.1], [0.95, -0.1, 0.09]].forEach(function (b) { c.beginPath(); c.ellipse(b[0] * R, b[1] * R, b[2] * R * 1.2, b[2] * R, 0, 0, TAU); dolgu(c, '#c9d4e8', 4); });
          [[-0.9, 0.1], [-1.0, 0.0]].forEach(function (p2, k) { c.strokeStyle = '#3fae7a'; c.lineWidth = 4; c.beginPath(); c.moveTo(p2[0] * R, (p2[1] + 0.3) * R); c.lineTo(p2[0] * R + 2, (p2[1] - 0.2 - k * 0.06) * R); c.stroke(); c.beginPath(); c.ellipse(p2[0] * R + 2, (p2[1] - 0.26 - k * 0.06) * R, R * 0.04, R * 0.08, 0, 0, TAU); dolgu(c, '#b0703c', 3); });
        } else if (id2 === 'balon') {   // bağlı balon + kum torbası
          yap2(0.88, -0.28, R / 100); cizg(c, [0, 26, 0, 78], 3.5); c.beginPath(); c.ellipse(0, 0, 28, 34, 0, 0, TAU); dolgu(c, '#ff8a5c', 4.5); c.beginPath(); c.ellipse(-9, -10, 7, 11, -0.4, 0, TAU); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill(); rr(c, -7, 30, 14, 10, 3); dolgu(c, '#c58a52', 3); c.restore();
          rr(c, -0.96 * R, 0.36 * R, R * 0.24, R * 0.2, 6); dolgu(c, '#e8c58a', 4);
        } else if (id2 === 'carpisma') {   // bovling labutları + top
          [[0.74, 0.34], [0.9, 0.34], [0.82, 0.14]].forEach(function (p2) { yap2(p2[0], p2[1], R / 100 * 0.9); c.beginPath(); c.moveTo(-9, 14); c.quadraticCurveTo(-16, -4, -6, -14); c.quadraticCurveTo(-8, -26, 0, -30); c.quadraticCurveTo(8, -26, 6, -14); c.quadraticCurveTo(16, -4, 9, 14); c.closePath(); dolgu(c, '#fff', 4); cizg(c, [-8, -8, 8, -8], 4, '#ff6f6a'); c.restore(); });
          c.beginPath(); c.arc(-0.84 * R, 0.4 * R, R * 0.15, 0, TAU); dolgu(c, '#6a4fd0', 4.5); c.fillStyle = '#2b2060'; [[-0.04, -0.04], [0.04, -0.04], [0, 0.04]].forEach(function (h) { c.beginPath(); c.arc(-0.84 * R + h[0] * R, 0.4 * R + h[1] * R - R * 0.02, R * 0.018, 0, TAU); c.fill(); });
        } else if (id2 === 'ay') {   // krater + bayrak + yıldız
          [[-0.5, 0.55, 0.2], [0.62, 0.5, 0.15], [-0.82, 0.05, 0.12]].forEach(function (b) { c.beginPath(); c.ellipse(b[0] * R, b[1] * R, b[2] * R * 1.4, b[2] * R * 0.7, 0, 0, TAU); dolgu(c, mix(renk, '#2b4a6b', 0.18), 3.5); });
          yap2(0.9, -0.02, R / 100); cizg(c, [0, 30, 0, -40], 5); c.beginPath(); c.moveTo(2, -40); c.lineTo(34, -30); c.lineTo(2, -20); c.closePath(); dolgu(c, '#ffd45c', 3.5); c.restore();
          yildiz(c, -0.9 * R, -0.5 * R, R * 0.11, true);
        }
      } else {   // TEPE: yeşil çimen tepe, yel değirmeni, çiçekler
        c.beginPath(); c.ellipse(0, R * 0.22, R * 1.12, R * 0.9, 0, 0, TAU); dolgu(c, '#4e9a46', 6);
        c.beginPath(); c.ellipse(0, 0, R * 1.1, R * 0.92, 0, 0, TAU); dolgu(c, '#9be07a', 6);
        c.save(); c.beginPath(); c.ellipse(0, 0, R * 1.04, R * 0.86, 0, 0, TAU); c.clip();
        c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 6; c.lineCap = 'round'; [0.35, 0.62].forEach(function (k) { c.beginPath(); c.ellipse(0, R * 0.55, R * (1.5 - k), R * (1.0 - k * 0.6), 0, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); });
        c.restore();
        c.save(); c.translate(-0.88 * R, -0.18 * R);
        c.beginPath(); c.moveTo(-0.17 * R, 0.5 * R); c.lineTo(-0.1 * R, -0.12 * R); c.lineTo(0.1 * R, -0.12 * R); c.lineTo(0.17 * R, 0.5 * R); c.closePath(); dolgu(c, '#ffd9b0', 4);
        c.beginPath(); c.moveTo(-0.13 * R, -0.12 * R); c.lineTo(0, -0.26 * R); c.lineTo(0.13 * R, -0.12 * R); c.closePath(); dolgu(c, '#ff8a7a', 4);
        c.translate(0, -0.06 * R); c.rotate(0.35); [0, 1, 2, 3].forEach(function (q) { c.save(); c.rotate(q * Math.PI / 2); rr(c, -R * 0.045, -R * 0.52, R * 0.09, R * 0.5, 3); dolgu(c, '#fff', 3.5); c.restore(); });
        c.beginPath(); c.arc(0, 0, R * 0.06, 0, TAU); dolgu(c, '#ffd45c', 3);
        c.restore();
        [[0.7, 0.45, '#ff8a7a'], [0.85, 0.2, '#ffd45c'], [-0.55, 0.6, '#b9a6ff'], [0.35, 0.74, '#fff']].forEach(function (b) { c.beginPath(); c.arc(b[0] * R, b[1] * R, R * 0.07, 0, TAU); dolgu(c, b[2], 3); c.beginPath(); c.arc(b[0] * R, b[1] * R, R * 0.025, 0, TAU); c.fillStyle = '#ffd45c'; c.fill(); });
      }
      c.beginPath(); c.arc(0, -R * 0.04, R * 0.7, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 5; c.strokeStyle = DK; c.stroke();
      c.beginPath(); c.arc(0, -R * 0.04, R * 0.62, Math.PI * 1.1, Math.PI * 1.6); c.strokeStyle = 'rgba(143,211,244,.5)'; c.lineWidth = 6; c.lineCap = 'round'; c.stroke();
      c.save(); c.translate(0, -R * 0.04); if (!ikonCiz(c, ai, R * 0.57)) yildiz(c, 0, 0, R * 0.4, true); c.restore();
    });
  }
  var HARF_RENK = ['#ff8a7a', '#ffd45c', '#7fd8b4', '#8fd3f4', '#b9a6ff'];
  var HARF_FONT = function (fs) { return '900 ' + fs + 'px ' + FONT; };
  function harfSprite(ch, k, fs) {   // iki katman: dış (parlama+lacivert kontur) ve iç (pastel dolgu + parlak leke)
    var w = fs * 1.2, h = fs * 1.5, ad = ch + k + '_' + Math.round(fs);
    function kur(c) { c.translate(w / 2, h * 0.52); c.font = HARF_FONT(fs); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineCap = 'round'; }
    return { dis: sprite('hd' + ad, w, h, function (c) {
      kur(c); c.lineWidth = fs * 0.44; c.strokeStyle = 'rgba(255,255,255,.8)'; c.strokeText(ch, 0, 0);
      c.lineWidth = fs * 0.22; c.strokeStyle = DK; c.strokeText(ch, 0, 0);
    }), ic: sprite('hi' + ad, w, h, function (c) {
      kur(c); c.fillStyle = HARF_RENK[k % HARF_RENK.length]; c.fillText(ch, 0, 0);
      c.globalCompositeOperation = 'source-atop'; var gr = c.createLinearGradient(0, -fs * 0.5, 0, fs * 0.5);
      gr.addColorStop(0, 'rgba(255,255,255,.7)'); gr.addColorStop(0.4, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(43,74,107,.12)');
      c.fillStyle = gr; c.fillRect(-w, -h, w * 2, h * 2);
    }), w: w, h: h };
  }
  var HL = { l: [], fs: 100 }, HZ = {};
  function baslikHarfleri(c, t, cy) {
    var VW = L.VW, satir = ["FEZA'NIN", 'KEŞİF TRENİ'], mw = Math.min(VW * 0.94, 1080);
    c.font = HARF_FONT(100); var w2 = c.measureText(satir[1]).width + 11 * 24;
    var fs = Math.min(L.portrait ? 150 : 175, mw / w2 * 100), liste = [], k = 0;
    satir.forEach(function (s, li) {
      c.font = HARF_FONT(fs); var gen = [], top = 0, sp = fs * 0.24, i;
      for (i = 0; i < s.length; i++) { var wi = s[i] === ' ' ? fs * 0.34 : c.measureText(s[i]).width + sp; gen.push(wi); top += wi; }
      var x = VW / 2 - top / 2, y = cy + li * fs * 1.04;
      for (i = 0; i < s.length; i++) {
        if (s[i] !== ' ') { liste.push({ hs: harfSprite(s[i], k, fs), x: x + gen[i] / 2, y: y, k: k }); k++; }
        x += gen[i];
      }
    });
    HL.l = liste; HL.fs = fs;
    ['dis', 'ic'].forEach(function (kat) {
      liste.forEach(function (q) {
        var zu = HZ[q.k] != null ? (t - HZ[q.k]) / 0.75 : 2, zip = zu >= 0 && zu < 1 ? -Math.sin(zu * Math.PI) * fs * 0.55 : 0, zr = zu >= 0 && zu < 1 ? Math.sin(zu * Math.PI * 2) * 0.3 : 0;
        var dalga = Math.sin(t * 1.8 + q.k * 0.55) * fs * 0.05 + zip, rot = Math.sin(t * 1.3 + q.k * 0.7) * 0.045 + zr;
        c.save(); c.translate(q.x, q.y + dalga); c.rotate(rot); c.drawImage(q.hs[kat], -q.hs.w / 2, -q.hs.h * 0.52, q.hs.w, q.hs.h); c.restore();
      });
    });
    return fs;
  }
  // ---------------------------------------------------------------- eğlence: buhar halkaları + ada canlıları
  var HAL = [], HOP = {};
  function halkaCiz(c, t) {
    for (var i = HAL.length - 1; i >= 0; i--) {
      var u = (t - HAL[i]) / 1.7; if (u > 1) { HAL.splice(i, 1); continue; } if (u < 0) continue;
      var x = 118 + u * 70, y = -260 - u * 360, r = 34 + u * 95;
      c.save(); c.globalAlpha = (1 - u) * 0.9; c.translate(x, y); c.scale(1, 0.62);
      c.beginPath(); c.arc(0, 0, r, 0, TAU); c.lineWidth = 16 * (1 - u * 0.4) + 4; c.strokeStyle = '#fff'; c.stroke();
      c.lineWidth = 3; c.strokeStyle = 'rgba(143,211,244,.8)'; c.beginPath(); c.arc(0, 0, r + 8, 0, TAU); c.stroke();
      c.restore();
    }
  }
  function goz(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 0.02; c.strokeStyle = DK; c.stroke(); c.beginPath(); c.arc(x + r * 0.25, y, r * 0.5, 0, TAU); c.fillStyle = DK; c.fill(); }
  function canliCiz(c, tur, t) {   // sağa bakar, orijin ayak altı, boy ≈ 1
    c.lineJoin = 'round'; c.lineCap = 'round';
    var sal = Math.sin(t * 7);
    if (tur === 0) {   // ördek
      c.beginPath(); c.ellipse(0, -0.34, 0.46, 0.3, 0, 0, TAU); dolgu(c, '#ffd45c', 0.07);
      c.beginPath(); c.ellipse(-0.3, -0.42, 0.22, 0.16, -0.5, 0, TAU); dolgu(c, '#f5b93a', 0.06);
      c.beginPath(); c.arc(0.3, -0.7, 0.2, 0, TAU); dolgu(c, '#ffd45c', 0.07);
      c.beginPath(); c.ellipse(0.52, -0.66, 0.15, 0.07, 0, 0, TAU); dolgu(c, '#ff9a3c', 0.05); goz(c, 0.34, -0.74, 0.05);
    } else if (tur === 1) {   // köstebek
      c.beginPath(); c.ellipse(0, -0.12, 0.62, 0.28, 0, Math.PI, 0); c.closePath(); dolgu(c, '#c49a6c', 0.07);
      c.beginPath(); c.ellipse(0.04, -0.46, 0.34, 0.3, 0, 0, TAU); dolgu(c, '#9a8a8a', 0.07);
      c.beginPath(); c.arc(0.3, -0.42, 0.09, 0, TAU); dolgu(c, '#ff9bb0', 0.05); goz(c, 0.12, -0.58, 0.045);
      c.beginPath(); c.ellipse(-0.36, -0.18, 0.11, 0.07, 0, 0, TAU); dolgu(c, '#ffe0a8', 0.05);
    } else if (tur === 2) {   // penguen
      c.beginPath(); c.ellipse(-0.12, -0.04, 0.12, 0.05, 0, 0, TAU); dolgu(c, '#ff9a3c', 0.05); c.beginPath(); c.ellipse(0.14, -0.04, 0.12, 0.05, 0, 0, TAU); dolgu(c, '#ff9a3c', 0.05);
      c.beginPath(); c.ellipse(0, -0.45, 0.32, 0.42, 0, 0, TAU); dolgu(c, '#4a6fa5', 0.07);
      c.beginPath(); c.ellipse(0.06, -0.38, 0.2, 0.3, 0, 0, TAU); c.fillStyle = '#fff'; c.fill();
      c.save(); c.translate(-0.3, -0.45); c.rotate(0.3 + sal * 0.15); c.beginPath(); c.ellipse(0, 0.08, 0.08, 0.2, 0, 0, TAU); dolgu(c, '#3a5a8e', 0.05); c.restore();
      c.beginPath(); c.moveTo(0.28, -0.7); c.lineTo(0.46, -0.65); c.lineTo(0.28, -0.6); c.closePath(); dolgu(c, '#ff9a3c', 0.05); goz(c, 0.16, -0.74, 0.055);
    } else if (tur === 4) {   // tavşan
      [[0.22, -0.98, -0.12], [0.37, -0.97, 0.22]].forEach(function (e, q) { c.save(); c.translate(e[0], e[1] + Math.sin(t * 5 + q) * 0.01); c.rotate(e[2] + sal * 0.04); c.beginPath(); c.ellipse(0, 0, 0.075, 0.23, 0, 0, TAU); dolgu(c, '#fff', 0.06); c.beginPath(); c.ellipse(0, 0.02, 0.035, 0.15, 0, 0, TAU); c.fillStyle = '#ffb3c6'; c.fill(); c.restore(); });
      c.beginPath(); c.arc(-0.4, -0.34, 0.1, 0, TAU); dolgu(c, '#fff', 0.06);
      c.beginPath(); c.ellipse(-0.02, -0.3, 0.38, 0.27, 0, 0, TAU); dolgu(c, '#fff', 0.07);
      c.beginPath(); c.ellipse(0.16, -0.06, 0.15, 0.06, 0, 0, TAU); dolgu(c, '#f3eef0', 0.05);
      c.beginPath(); c.arc(0.3, -0.62, 0.2, 0, TAU); dolgu(c, '#fff', 0.07);
      c.beginPath(); c.arc(0.4, -0.55, 0.045, 0, TAU); c.fillStyle = '#ff8fab'; c.fill(); goz(c, 0.36, -0.67, 0.05);
      c.beginPath(); c.arc(0.25, -0.56, 0.04, 0, TAU); c.fillStyle = 'rgba(255,138,160,.5)'; c.fill();
    } else if (tur === 5) {   // kuzu
      c.beginPath(); c.moveTo(-0.12, -0.2); c.lineTo(-0.12, -0.02); c.moveTo(0.16, -0.2); c.lineTo(0.16, -0.02); c.lineWidth = 0.06; c.strokeStyle = DK; c.stroke();
      [[-0.3, -0.38, 0.2], [-0.12, -0.5, 0.22], [0.1, -0.5, 0.22], [0.26, -0.36, 0.18], [-0.02, -0.3, 0.24], [-0.22, -0.28, 0.16]].forEach(function (b) { c.beginPath(); c.arc(b[0], b[1], b[2], 0, TAU); dolgu(c, '#fffaf0', 0.05); });
      [[-0.3, -0.38, 0.2], [-0.12, -0.5, 0.22], [0.1, -0.5, 0.22], [-0.02, -0.3, 0.24]].forEach(function (b) { c.beginPath(); c.arc(b[0], b[1], b[2] * 0.82, 0, TAU); c.fillStyle = '#fffaf0'; c.fill(); });
      c.beginPath(); c.ellipse(0.38, -0.62, 0.16, 0.18, 0, 0, TAU); dolgu(c, '#6b5a64', 0.06);
      c.beginPath(); c.ellipse(0.24, -0.7, 0.1, 0.05, 0.6, 0, TAU); dolgu(c, '#6b5a64', 0.05);
      c.beginPath(); c.arc(0.34, -0.66, 0.045, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.beginPath(); c.arc(0.355, -0.66, 0.022, 0, TAU); c.fillStyle = DK; c.fill();
      c.beginPath(); c.arc(0.5, -0.58, 0.03, 0, TAU); c.fillStyle = '#ff9bb0'; c.fill();
    } else if (tur === 6) {   // kaplumbağa
      c.beginPath(); c.moveTo(-0.5, -0.2); c.lineTo(-0.7, -0.14); c.lineTo(-0.5, -0.1); c.closePath(); dolgu(c, '#9ad98a', 0.05);
      [[-0.3, -0.07], [0.3, -0.07]].forEach(function (l) { c.beginPath(); c.ellipse(l[0], l[1], 0.13, 0.08, 0, 0, TAU); dolgu(c, '#9ad98a', 0.06); });
      c.beginPath(); c.ellipse(0.42, -0.3, 0.16, 0.11, 0.5, 0, TAU); dolgu(c, '#9ad98a', 0.06);
      c.beginPath(); c.ellipse(0.56, -0.42, 0.15, 0.13, 0, 0, TAU); dolgu(c, '#9ad98a', 0.06); goz(c, 0.6, -0.45, 0.04);
      c.beginPath(); c.arc(0.6, -0.4, 0.05, 0.3, 1.4); c.lineWidth = 0.025; c.strokeStyle = DK; c.stroke();
      c.beginPath(); c.ellipse(-0.04, -0.2, 0.5, 0.4, 0, Math.PI, 0); c.closePath(); dolgu(c, '#58c46e', 0.07);
      [[-0.04, -0.4, 0.15], [-0.3, -0.24, 0.1], [0.22, -0.24, 0.1]].forEach(function (p) { c.beginPath(); c.ellipse(p[0], p[1], p[2], p[2] * 0.8, 0, 0, TAU); c.fillStyle = '#9fe9a8'; c.fill(); c.lineWidth = 0.03; c.strokeStyle = 'rgba(43,74,107,.5)'; c.stroke(); });
      c.beginPath(); c.ellipse(-0.04, -0.2, 0.5, 0.06, 0, 0, TAU); dolgu(c, '#f5d98a', 0.05);
    } else if (tur === 7) {   // kunduz
      c.save(); c.translate(-0.46, -0.16); c.rotate(-0.2); c.beginPath(); c.ellipse(-0.16, 0, 0.24, 0.1, 0, 0, TAU); dolgu(c, '#9a7650', 0.06);
      c.lineWidth = 0.025; c.strokeStyle = 'rgba(43,74,107,.45)'; [-0.28, -0.18, -0.08].forEach(function (x) { c.beginPath(); c.moveTo(x, -0.06); c.lineTo(x + 0.04, 0.06); c.stroke(); }); c.restore();
      c.beginPath(); c.ellipse(-0.04, -0.3, 0.42, 0.28, 0, 0, TAU); dolgu(c, '#c49a6c', 0.07);
      c.beginPath(); c.ellipse(0.06, -0.24, 0.25, 0.16, 0, 0, TAU); c.fillStyle = '#ecd3a8'; c.fill();
      [-0.22, 0.2].forEach(function (x) { c.beginPath(); c.ellipse(x, -0.05, 0.12, 0.06, 0, 0, TAU); dolgu(c, '#a9804f', 0.05); });
      c.beginPath(); c.arc(0.14, -0.84, 0.07, 0, TAU); dolgu(c, '#a9804f', 0.05);
      c.beginPath(); c.arc(0.3, -0.62, 0.22, 0, TAU); dolgu(c, '#c49a6c', 0.07);
      c.beginPath(); c.ellipse(0.43, -0.55, 0.12, 0.09, 0, 0, TAU); dolgu(c, '#ecd3a8', 0.05);
      pl(c, [0.38, -0.49, 0.45, -0.49, 0.45, -0.38, 0.38, -0.38], '#fff', 0.03);
      c.beginPath(); c.ellipse(0.52, -0.6, 0.045, 0.03, 0, 0, TAU); c.fillStyle = DK; c.fill(); goz(c, 0.34, -0.7, 0.055);
    } else if (tur === 8) {   // kanguru
      c.save(); c.scale(0.86, 0.86);
      c.beginPath(); c.moveTo(-0.2, -0.22); c.quadraticCurveTo(-0.6, -0.16, -0.78, 0.0); c.lineTo(-0.72, 0.03); c.quadraticCurveTo(-0.5, -0.04, -0.12, -0.06); c.closePath(); dolgu(c, '#e0a06a', 0.06);
      c.beginPath(); c.ellipse(0.0, -0.52, 0.27, 0.4, -0.12, 0, TAU); dolgu(c, '#e8b27a', 0.07);
      c.beginPath(); c.ellipse(-0.08, -0.26, 0.2, 0.2, 0, 0, TAU); dolgu(c, '#e8b27a', 0.07);
      c.beginPath(); c.ellipse(0.04, -0.05, 0.3, 0.06, 0, 0, TAU); dolgu(c, '#e0a06a', 0.05);
      c.beginPath(); c.ellipse(0.1, -0.42, 0.14, 0.16, 0, 0, TAU); c.fillStyle = '#ffe3c0'; c.fill(); c.lineWidth = 0.04; c.strokeStyle = DK; c.stroke();
      [[0.0, -1.14, -0.25], [0.2, -1.16, 0.15]].forEach(function (e) { c.save(); c.translate(e[0], e[1]); c.rotate(e[2]); c.beginPath(); c.ellipse(0, 0, 0.06, 0.18, 0, 0, TAU); dolgu(c, '#e8b27a', 0.05); c.restore(); });
      c.beginPath(); c.ellipse(0.16, -0.94, 0.18, 0.16, 0, 0, TAU); dolgu(c, '#e8b27a', 0.07);
      c.beginPath(); c.ellipse(0.32, -0.9, 0.11, 0.08, 0.1, 0, TAU); dolgu(c, '#ffe3c0', 0.05);
      c.beginPath(); c.arc(0.4, -0.92, 0.03, 0, TAU); c.fillStyle = DK; c.fill(); goz(c, 0.2, -0.98, 0.05);
      c.beginPath(); c.ellipse(0.24, -0.52, 0.06, 0.11, -0.5, 0, TAU); dolgu(c, '#e0a06a', 0.05);
      c.restore();
    } else if (tur === 9) {   // papağan
      pl(c, [-0.14, -0.32, -0.62, -0.1, -0.5, 0.0, -0.1, -0.2], '#4aa8f0', 0.05);
      pl(c, [-0.12, -0.34, -0.5, -0.2, -0.44, -0.1, -0.06, -0.24], '#ff6f6a', 0.05);
      c.beginPath(); c.moveTo(-0.02, -0.2); c.lineTo(-0.02, -0.03); c.moveTo(0.12, -0.2); c.lineTo(0.12, -0.03); c.lineWidth = 0.05; c.strokeStyle = '#ff9a3c'; c.stroke();
      c.beginPath(); c.ellipse(0.02, -0.46, 0.28, 0.38, 0.12, 0, TAU); dolgu(c, '#5fd17a', 0.07);
      c.beginPath(); c.ellipse(0.12, -0.4, 0.15, 0.25, 0.12, 0, TAU); c.fillStyle = '#d4f59a'; c.fill();
      c.beginPath(); c.ellipse(-0.1, -0.42, 0.13, 0.27, 0.3, 0, TAU); dolgu(c, '#4aa8f0', 0.05);
      c.beginPath(); c.ellipse(0.14, -1.0, 0.05, 0.1, -0.4, 0, TAU); dolgu(c, '#ff9a8a', 0.04); c.beginPath(); c.ellipse(0.22, -1.03, 0.05, 0.1, 0.1, 0, TAU); dolgu(c, '#ff9a8a', 0.04);
      c.beginPath(); c.arc(0.2, -0.84, 0.2, 0, TAU); dolgu(c, '#ff6f6a', 0.07);
      c.beginPath(); c.ellipse(0.27, -0.84, 0.1, 0.09, 0, 0, TAU); c.fillStyle = '#ffe9c8'; c.fill(); goz(c, 0.27, -0.87, 0.055);
      c.beginPath(); c.moveTo(0.36, -0.92); c.quadraticCurveTo(0.62, -0.9, 0.52, -0.68); c.quadraticCurveTo(0.46, -0.78, 0.34, -0.76); c.closePath(); dolgu(c, '#ffcf3a', 0.05);
    } else if (tur >= 10) {   // ikinci deniz hayvanları
      yeniHayvan(c, tur, t, sal);
    } else {   // martı
      c.beginPath(); c.ellipse(0, -0.4, 0.42, 0.24, 0, 0, TAU); dolgu(c, '#fff', 0.07);
      c.beginPath(); c.arc(0.34, -0.62, 0.17, 0, TAU); dolgu(c, '#fff', 0.07);
      c.beginPath(); c.moveTo(0.48, -0.64); c.lineTo(0.66, -0.58); c.lineTo(0.48, -0.55); c.closePath(); dolgu(c, '#ffcf3a', 0.05); goz(c, 0.38, -0.66, 0.045);
      c.save(); c.translate(-0.06, -0.5); c.rotate(-0.4 + sal * 0.35); c.beginPath(); c.ellipse(-0.2, 0, 0.3, 0.1, 0, 0, TAU); dolgu(c, '#b9c9d8', 0.06); c.restore();
      c.beginPath(); c.moveTo(0.02, -0.16); c.lineTo(0.02, -0.02); c.moveTo(0.14, -0.16); c.lineTo(0.14, -0.02); c.lineWidth = 0.05; c.strokeStyle = '#ff9a3c'; c.stroke();
    }
  }
  function yeniHayvan(c, tur, t, sal) {   // sağa bakar, orijin ayak altı, boy ≈ 1 (el/ellipse/pl/cizg: aşağıda tanımlı yardımcılar)
    var W7 = 0.065;
    if (tur === 10 || tur === 13) {   // ayıcık (kahverengi) / kutup ayısı yavrusu (beyaz, kırmızı atkılı)
      var kut = tur === 13, g1 = kut ? '#ffffff' : '#b9825a', g2 = kut ? '#e1f1fb' : '#e8c39a';
      el(c, -0.4, -0.36, 0.1, 0.1, g1, W7); el(c, -0.2, -0.06, 0.15, 0.08, g1, 0.055); el(c, 0.2, -0.06, 0.15, 0.08, g1, 0.055);
      el(c, 0, -0.36, 0.4, 0.33, g1, 0.07); el(c, 0.04, -0.3, 0.25, 0.22, g2, 0);
      el(c, 0.13, -1.0, 0.1, 0.1, g1, 0.06); el(c, 0.43, -1.0, 0.1, 0.1, g1, 0.06); el(c, 0.13, -1.0, 0.045, 0.045, g2, 0); el(c, 0.43, -1.0, 0.045, 0.045, g2, 0);
      el(c, 0.28, -0.78, 0.27, 0.25, g1, 0.07); el(c, 0.42, -0.72, 0.13, 0.1, g2, 0.05); el(c, 0.5, -0.75, 0.04, 0.03, DK, 0); goz(c, 0.3, -0.86, 0.05);
      el(c, 0.24, -0.84, 0.045, 0.03, 'rgba(255,138,160,.55)', 0);
      if (kut) { pl(c, [0.05, -0.56, 0.5, -0.58, 0.5, -0.5, 0.05, -0.48], '#ff6f6a', 0.045); pl(c, [0.04, -0.5, 0.14, -0.5, 0.1, -0.3, 0.02, -0.32], '#ff6f6a', 0.045); }
    } else if (tur === 11) {   // fok
      c.save(); c.translate(-0.46, -0.16); c.rotate(-0.15 + sal * 0.1); pl(c, [0.02, 0.0, -0.22, -0.12, -0.2, 0.1], '#8aa3bd', 0.05); c.restore();
      c.beginPath(); c.ellipse(-0.04, -0.3, 0.54, 0.26, -0.25, 0, TAU); dolgu(c, '#9fb4c9', 0.07);
      c.beginPath(); c.ellipse(0.04, -0.2, 0.4, 0.14, -0.25, 0, Math.PI); c.closePath(); c.fillStyle = '#e3ecf4'; c.fill();
      el(c, 0.1, -0.14, 0.15, 0.06, '#8aa3bd', 0.05);
      el(c, 0.36, -0.7, 0.21, 0.2, '#9fb4c9', 0.07); el(c, 0.5, -0.64, 0.11, 0.08, '#e3ecf4', 0.05); el(c, 0.55, -0.67, 0.04, 0.03, DK, 0); goz(c, 0.36, -0.76, 0.05);
      cizg(c, [0.5, -0.62, 0.7, -0.66, 0.5, -0.6, 0.7, -0.58], 0.02, 'rgba(43,74,107,.6)');
    } else if (tur === 12) {   // ahtapot (mor), sallanan kollar
      c.lineCap = 'round';
      for (var q = 0; q < 6; q++) {
        var bx = -0.3 + q * 0.12, w1 = Math.sin(t * 3 + q * 1.1) * 0.06;
        c.beginPath(); c.moveTo(bx, -0.42); c.bezierCurveTo(bx - 0.12 + w1, -0.28, bx + 0.12 - w1, -0.16, bx + (q % 2 ? 0.1 : -0.1) + w1, -0.04);
        c.lineWidth = 0.15; c.strokeStyle = DK; c.stroke(); c.lineWidth = 0.095; c.strokeStyle = '#c78bf0'; c.stroke();
      }
      el(c, 0, -0.7, 0.36, 0.34, '#c78bf0', 0.07); el(c, -0.1, -0.84, 0.12, 0.08, 'rgba(255,255,255,.5)', 0);
      [[-0.18, -0.9], [0.14, -0.96], [0.22, -0.78]].forEach(function (d) { el(c, d[0], d[1], 0.035, 0.035, '#e6c4fb', 0); });
      goz(c, -0.08, -0.66, 0.07); goz(c, 0.14, -0.66, 0.07); el(c, 0.03, -0.55, 0.05, 0.03, '#ff8fb1', 0.03);
    } else if (tur === 14) {   // civciv
      cizg(c, [-0.08, -0.16, -0.08, -0.02, -0.14, -0.02, -0.08, -0.02, -0.02, -0.02], 0.05, '#ff9a3c'); cizg(c, [0.14, -0.16, 0.14, -0.02, 0.08, -0.02, 0.14, -0.02, 0.2, -0.02], 0.05, '#ff9a3c');
      el(c, 0.02, -0.5, 0.4, 0.38, '#ffe066', 0.07); el(c, 0.06, -0.38, 0.24, 0.2, '#fff0a0', 0);
      c.save(); c.translate(-0.14, -0.46); c.rotate(0.25 + sal * 0.12); el(c, 0, 0.04, 0.1, 0.17, '#ffd23f', 0.05); c.restore();
      [[0.02, -0.92, -0.2], [0.12, -0.94, 0.1], [0.2, -0.9, 0.4]].forEach(function (f) { c.save(); c.translate(f[0], f[1]); c.rotate(f[2]); el(c, 0, 0, 0.035, 0.09, '#ffd23f', 0.04); c.restore(); });
      pl(c, [0.36, -0.58, 0.55, -0.52, 0.36, -0.46], '#ff9a3c', 0.05); goz(c, 0.22, -0.62, 0.055); el(c, 0.18, -0.5, 0.05, 0.035, 'rgba(255,138,160,.55)', 0);
    } else if (tur === 15) {   // sincap
      c.save(); c.translate(-0.3, -0.5); c.rotate(-0.2 + sal * 0.04); el(c, 0, -0.1, 0.22, 0.46, '#d9803a', 0.07); el(c, 0.02, -0.18, 0.1, 0.3, '#f2b06a', 0); c.restore();
      el(c, -0.04, -0.3, 0.28, 0.3, '#d9803a', 0.07); el(c, 0.06, -0.26, 0.17, 0.2, '#fbe3c0', 0);
      el(c, 0.02, -0.04, 0.2, 0.07, '#c06c2c', 0.05);
      pl(c, [0.14, -0.88, 0.2, -1.04, 0.3, -0.9], '#d9803a', 0.05); pl(c, [0.3, -0.9, 0.4, -1.02, 0.44, -0.84], '#d9803a', 0.05);
      el(c, 0.28, -0.74, 0.2, 0.19, '#d9803a', 0.07); el(c, 0.38, -0.7, 0.1, 0.08, '#fbe3c0', 0.04); el(c, 0.44, -0.72, 0.03, 0.025, DK, 0); goz(c, 0.3, -0.8, 0.05);
      c.beginPath(); c.ellipse(0.4, -0.38, 0.08, 0.1, 0, 0, TAU); dolgu(c, '#e8c58a', 0.04); c.beginPath(); c.ellipse(0.4, -0.44, 0.09, 0.05, 0, Math.PI, 0); dolgu(c, '#8b5a2b', 0.04);
    } else if (tur === 16) {   // karga (lacivert-gri, parlak)
      cizg(c, [-0.02, -0.2, -0.02, -0.02, -0.1, -0.02, -0.02, -0.02, 0.06, -0.02], 0.05, '#ffb340'); cizg(c, [0.14, -0.2, 0.14, -0.02, 0.06, -0.02, 0.14, -0.02, 0.22, -0.02], 0.05, '#ffb340');
      pl(c, [-0.28, -0.44, -0.66, -0.3, -0.6, -0.22, -0.26, -0.3], '#3f4f78', 0.05);
      el(c, 0.02, -0.46, 0.34, 0.3, '#4a5b88', 0.07); el(c, 0.1, -0.4, 0.18, 0.18, '#6b7fb0', 0);
      c.save(); c.translate(-0.08, -0.46); c.rotate(0.2 + sal * 0.12); el(c, -0.02, 0.02, 0.2, 0.12, '#3f4f78', 0.05); c.restore();
      el(c, 0.28, -0.82, 0.2, 0.19, '#4a5b88', 0.07); pl(c, [0.44, -0.9, 0.66, -0.82, 0.44, -0.74], '#ffb340', 0.05); goz(c, 0.3, -0.86, 0.058);
      c.beginPath(); c.ellipse(-0.04, -0.58, 0.07, 0.03, -0.4, 0, TAU); c.fillStyle = 'rgba(255,255,255,.7)'; c.fill();
    } else if (tur === 17) {   // leylek
      cizg(c, [0.0, -0.5, 0.0, -0.02, -0.06, 0.0], 0.05, '#ff6f6a'); cizg(c, [0.16, -0.5, 0.16, -0.02, 0.22, 0.0], 0.05, '#ff6f6a');
      pl(c, [-0.34, -0.62, -0.62, -0.58, -0.36, -0.5], '#2b4a6b', 0.04);
      el(c, 0.0, -0.64, 0.36, 0.2, '#fff', 0.07);
      c.save(); c.translate(-0.06, -0.66); c.rotate(0.15 + sal * 0.1); el(c, -0.04, 0.0, 0.24, 0.12, '#e8eef5', 0.05); el(c, -0.18, 0.0, 0.08, 0.08, '#2b4a6b', 0.04); c.restore();
      c.beginPath(); c.moveTo(0.22, -0.7); c.quadraticCurveTo(0.34, -0.8, 0.3, -0.96); c.lineWidth = 0.15; c.strokeStyle = DK; c.stroke(); c.lineWidth = 0.09; c.strokeStyle = '#fff'; c.stroke();
      el(c, 0.31, -1.02, 0.12, 0.1, '#fff', 0.06); pl(c, [0.4, -1.06, 0.72, -1.0, 0.4, -0.97], '#ff6f6a', 0.045); goz(c, 0.33, -1.05, 0.04);
    } else if (tur === 18) {   // zürafa
      c.save(); c.scale(0.8, 0.8);
      pl(c, [-0.28, -0.4, -0.2, -0.4, -0.2, 0.0, -0.28, 0.0], '#ffd36b', 0.05); pl(c, [0.2, -0.4, 0.28, -0.4, 0.28, 0.0, 0.2, 0.0], '#ffd36b', 0.05);
      cizg(c, [-0.4, -0.5, -0.5, -0.3], 0.04); c.beginPath(); c.arc(-0.5, -0.28, 0.04, 0, TAU); dolgu(c, '#b5651d', 0.03);
      el(c, 0, -0.52, 0.38, 0.24, '#ffd36b', 0.07);
      pl(c, [0.16, -0.6, 0.38, -0.62, 0.46, -1.28, 0.28, -1.28], '#ffd36b', 0.07);
      el(c, 0.4, -1.34, 0.2, 0.12, '#ffd36b', 0.07); el(c, 0.52, -1.3, 0.07, 0.05, '#e8a94a', 0.03);
      cizg(c, [0.34, -1.44, 0.3, -1.56], 0.04); cizg(c, [0.46, -1.44, 0.5, -1.56], 0.04); c.beginPath(); c.arc(0.3, -1.58, 0.04, 0, TAU); dolgu(c, '#b5651d', 0.03); c.beginPath(); c.arc(0.5, -1.58, 0.04, 0, TAU); dolgu(c, '#b5651d', 0.03);
      goz(c, 0.42, -1.36, 0.045);
      [[-0.16, -0.58, 0.06], [0.1, -0.48, 0.07], [-0.02, -0.4, 0.045], [0.34, -0.9, 0.05], [0.36, -1.12, 0.045]].forEach(function (d) { c.beginPath(); c.arc(d[0], d[1], d[2], 0, TAU); c.fillStyle = '#c47a2c'; c.fill(); });
      c.restore();
    } else {   // 19: ay tavşanı (lavanta-beyaz, alnında yıldız)
      [[0.2, -0.98, -0.12], [0.35, -0.97, 0.22]].forEach(function (e, q) { c.save(); c.translate(e[0], e[1] + Math.sin(t * 5 + q) * 0.01); c.rotate(e[2] + sal * 0.04); c.beginPath(); c.ellipse(0, 0, 0.075, 0.23, 0, 0, TAU); dolgu(c, '#efeaff', 0.06); c.beginPath(); c.ellipse(0, 0.02, 0.035, 0.15, 0, 0, TAU); c.fillStyle = '#d6b8ff'; c.fill(); c.restore(); });
      c.beginPath(); c.arc(-0.4, -0.34, 0.1, 0, TAU); dolgu(c, '#fff', 0.06);
      c.beginPath(); c.ellipse(-0.02, -0.3, 0.38, 0.27, 0, 0, TAU); dolgu(c, '#efeaff', 0.07);
      yildizYol(c, 0.0, -0.3, 0.1, 0.5); c.fillStyle = '#ffd45c'; c.fill(); c.lineWidth = 0.03; c.strokeStyle = DK; c.stroke();
      c.beginPath(); c.ellipse(0.16, -0.06, 0.15, 0.06, 0, 0, TAU); dolgu(c, '#e4dcf8', 0.05);
      c.beginPath(); c.arc(0.3, -0.62, 0.2, 0, TAU); dolgu(c, '#efeaff', 0.07);
      yildizYol(c, 0.27, -0.8, 0.05, 0.5); c.fillStyle = '#ffd45c'; c.fill();
      c.beginPath(); c.arc(0.4, -0.55, 0.045, 0, TAU); c.fillStyle = '#ff8fab'; c.fill(); goz(c, 0.36, -0.67, 0.05);
      c.beginPath(); c.arc(0.25, -0.56, 0.04, 0, TAU); c.fillStyle = 'rgba(255,138,160,.5)'; c.fill();
    }
  }
  var PATI = ['#f5b93a', '#c49a6c', '#3a5a8e', '#e4eaf0', '#ffffff', '#fffaf0', '#9ad98a', '#c49a6c', '#e8b27a', '#5fd17a', '#b9825a', '#9fb4c9', '#c78bf0', '#ffffff', '#ffe066', '#d9803a', '#4a5b88', '#ffffff', '#ffd36b', '#efeaff'];
  function kalp(c, x, y, r, col) { c.beginPath(); c.moveTo(x, y + r * 0.9); c.bezierCurveTo(x - r * 1.5, y - r * 0.1, x - r * 0.7, y - r * 1.2, x, y - r * 0.4); c.bezierCurveTo(x + r * 0.7, y - r * 1.2, x + r * 1.5, y - r * 0.1, x, y + r * 0.9); c.closePath(); dolgu(c, col, 2.5); }
  var VAR = { ai: -1, t0: -9, yon: 1 }, VSURE = 3.2;
  function yaratikCiz(c, ai, t, R) {
    var tur = FTUR[ai] == null ? 0 : FTUR[ai], sz = R * 0.56, ph = ai * 2.1;
    var u = HOP[ai] != null ? (t - HOP[ai]) / 0.8 : 2, hop = u >= 0 && u < 1 ? Math.abs(Math.sin(u * Math.PI * 2)) * (1 - u) * R * 0.5 : 0;
    var sp = Math.sin(t * 0.35 + ph), dir = Math.cos(t * 0.35 + ph) >= 0 ? 1 : -1;
    var x = sp * R * 0.55, y = R * 0.72, el = false, vt = VAR.ai === ai ? t - VAR.t0 : -1;
    if (vt >= 0 && vt < VSURE + 1) {
      var fr = Math.sin(VAR.t0 * 0.35 + ph) * R * 0.55, w = vt < VSURE ? 0 : ease(vt - VSURE);
      x = fr + (x - fr) * w; dir = w < 0.5 ? VAR.yon : dir;
      if (vt < VSURE) { el = vt > 0.7; hop = Math.max(hop, Math.abs(Math.sin(vt * Math.PI * 1.9)) * R * 0.62 * Math.max(0, 1 - vt / 2.3)); u = 2; }
    }
    c.save(); c.translate(x, y - hop);
    if (u >= 0 && u < 1) { var sq = 1 + Math.sin(u * Math.PI * 4) * 0.08; c.scale(sq, 2 - sq); }
    c.beginPath(); c.ellipse(0, hop, sz * 0.5, sz * 0.1, 0, 0, TAU); c.fillStyle = 'rgba(0,50,90,.2)'; c.fill();
    c.scale(sz * dir, sz); canliCiz(c, tur, t);
    if (el) {   // el sallama
      var pp = FKOL[tur];
      c.save(); c.translate(pp[0], pp[1]); c.rotate(-0.5 + Math.sin(t * 13) * 0.5); c.beginPath(); c.ellipse(0, -0.12, 0.07, 0.17, 0, 0, TAU); dolgu(c, PATI[tur], 0.05); c.restore();
    }
    c.restore();
    if (vt > 0.25 && vt < VSURE) {   // kalpler
      for (var q = 0; q < 5; q++) { var a = (vt * 0.55 - q * 0.18 + 5) % 1, kx = x + (q - 2) * R * 0.2 + Math.sin(vt * 4 + q * 2) * R * 0.08, ky = y - sz * 1.1 - a * R * 0.8;
        if (vt - 0.25 - q * 0.18 < 0) continue; c.save(); c.globalAlpha = Math.min(1, a * 5) * (1 - a * a); kalp(c, kx, ky, R * 0.11, ['#ff6f91', '#ff8fb1', '#ff5d7a'][q % 3]); c.restore(); }
    }
  }
  // ---------------------------------------------------------------- durum
  var ic = 'baslik', sonParam = null, oncekiIc = '', sonCizim = 0;
  var G = null, D = {}, F = null, bekleyen = null, bas = null, sonEylem = 0, tootT = -9;

  function emit(ad) { try { TREN.istek = ad; OLAY.emit('tren:ekran', ad); if (global.OYUN && OYUN.ekranAyarla) OYUN.ekranAyarla(ad); } catch (e) { hata('TREN emit', e); } }
  function gec(hedef) { if (G) return; G = { t0: sa(), hedef: hedef, yapildi: false }; }
  function gecGuncelle(t) {
    if (!G) return 0;
    var u = (t - G.t0) / 0.5;
    if (u >= 0.5 && !G.yapildi) { G.yapildi = true; girdi(G.hedef); }
    if (u >= 1) { G = null; return 0; }
    return u < 0.5 ? u / 0.5 : 1 - (u - 0.5) / 0.5;
  }
  function girdi(hedef) { oncekiIc = ic; ic = hedef; if (hedef === 'harita') haritaHazirla(); else if (hedef === 'bitti') finalHazirla(); emit(hedef); }

  function haritaHazirla() { D = { hazir: false }; }
  var DG = null, AK = null, sonAda = -1;   // DG: deniz geçişi dalgası; AK: ara kutlama ("yeni deniz")
  function haritaBaslat(t) {
    var kz = kazanilan(), vs = vagonSirasi(kz);
    var gor = MF.oku('vagonGorulen', null); if (typeof gor !== 'number') gor = 0; gor = Math.min(gor, vs.length);
    var yeni = bekleyen; bekleyen = null;
    var sel, sn;
    if (yeni && yeni.no) sel = adaOf(yeni.no);
    else if (araBekliyor(kz)) sel = 9;   // 1-50 bitmiş ama yeni deniz kutlanmadı: ilk denizin son adasında başla, kutla, köprüden geç
    else { sn = sirada(kz); sel = sn ? adaOf(sn) : NA() - 1; if (oncekiIc === '' && sonAda >= 0 && denizOf(sonAda) !== denizOf(sel)) sel = sonAda; }   // kazanmadan dönüşte, başka denizde oynadığı adada kalsın
    if (denizOf(sel) !== deniz) { deniz = denizOf(sel); duzen(L.W, L.H); }
    var sl = sel - L.b0;
    D.kz = kz; D.sel = sel; D.panelP = 0; D.panelHedef = 0; D.vagon = null; D.pir = []; D.yeniNo = yeni && yeni.no ? yeni.no : 0; D.yeniT = 0; D.finalSonra = 0; D.araSonra = 0; D.kopru = null; D.lastT = t;
    DG = null; AK = null;
    if (yeni && yeni.no && adaTamam(adaOf(yeni.no), kz) && vs.length > gor && denizOf(vs[gor]) === deniz) {
      D.vagon = { ai: vs[gor], idx: denizListe(vs.slice(0, gor), deniz).length, t0: t + 0.9, bitti: false }; D.gor = gor;
    } else { D.gor = vs.length; if (gor !== vs.length) MF.yaz('vagonGorulen', vs.length); }
    if (oncekiIc === 'baslik') { D.s = L.sBas; D.hedefS = L.sIsl[sl]; D.s0 = D.s; D.hareketT0 = t + 0.2; D.hareketSure = clamp((D.hedefS - D.s) / 560, 1.2, 3.4); D.hareket = true; ses('duduk', 0.6); }
    else {
      D.s = L.sIsl[sl]; D.hedefS = D.s; D.hareket = false; D.panelHedef = 1;
      if (D.vagon) {   // yeni vagon ekranda görünsün: tren gerekirse biraz ileri sürülür, panel sonra gelir
        D.panelHedef = 0; var kk = D.vagon.idx, sv = D.s, gerek = 150;
        while (sv < L.total - 50 && pozYol(sv - (ARA0 + ARA * kk) * L.tr).x < gerek) sv += 12;
        D.s = sv; D.hedefS = sv;
      }
    }
    D.poz = 'bekle'; D.pozT = 0; D.hiz = 0; D.hazir = true;
    if (!D.hareket && !D.vagon) { varis(t + 0.6, false); }
  }
  function varis(t, dudukle) {   // adaya varış: hayvan zıplar, el sallar, kalpler; düdük + buhar
    try {
      var ai = D.sel, pl = pozYol(D.s); VAR.ai = ai; VAR.t0 = t; VAR.yon = pl.x < L.isl[ai - L.b0].ix ? -1 : 1;
      if (dudukle) { tootT = t; HAL.push(t, t + 0.3, t + 0.6); ses('duduk', 0.85); try { global.SES && SES.soyle && SES.soyle('varis'); } catch (e3) {} }
    } catch (e) { hata('TREN varis', e); }
  }
  function trenGit(ai, t) {
    if (!D.hazir || ai < 0) return;
    if (denizOf(ai) !== deniz) { denizGec(denizOf(ai), ai, false, t); return; }
    var hedef = L.sIsl[ai - L.b0]; D.sel = ai; D.panelHedef = 0;
    if (Math.abs(hedef - D.s) < 1.5 && !D.hareket) { D.panelHedef = 1; return; }
    D.s0 = D.s; D.hedefS = hedef; D.hareketT0 = t; D.hareketSure = clamp(Math.abs(hedef - D.s) / 640 + 0.45, 0.8, 3.2); D.hareket = true;
    ses('duduk', 0.45);
  }
  // ---- deniz geçişi: dalga perdesi kapanınca deniz değişir (kopru = tren köprüden gelir; yoksa tren doğrudan adada)
  function denizSecimi(d) {   // hedef denizde hangi ada seçili olsun
    var sn = sirada(); if (sn && denizOf(adaOf(sn)) === d) return adaOf(sn);
    var b0 = d * 10, n = denizAdaSay(d); return d < deniz ? b0 + Math.max(0, n - 1) : b0;
  }
  function denizGec(d, sel, kopru, t) {
    if (DG || d < 0 || d >= denizSay() || (d === deniz && !kopru)) return;
    if (sel == null || denizOf(sel) !== d) sel = denizSecimi(d);
    DG = { t0: t, d: d, sel: sel, kopru: !!kopru, yapildi: false, ileri: d > deniz };
    D.panelHedef = 0; ses(kopru ? 'duduk' : 'tik', 0.6);
  }
  function denizYukle(d, sel, kopru, t) {   // dalga tam kapalıyken: yeni denizin düzenini kur
    deniz = d; duzen(L.W, L.H);
    var sl = sel - L.b0;
    D.sel = sel; D.panelP = 0; D.vagon = null; D.pir = []; D.kopru = null; D.yeniNo = 0; D.yeniT = 0; D.finalDene = true; D.araSonra = 0; D.finalSonra = 0;
    D.poz = 'bekle'; D.pozT = 0; D.hiz = 0; D.lastT = t;
    if (kopru) {
      D.s = L.sBas; D.s0 = D.s; D.hedefS = L.sIsl[sl]; D.hareketT0 = t + 0.45; D.hareketSure = clamp((D.hedefS - D.s) / 560, 1.2, 3.4); D.hareket = true; D.panelHedef = 0; ses('duduk', 0.6);
    } else {
      D.s = L.sIsl[sl]; D.hedefS = D.s; D.hareket = false; D.panelHedef = 1; varis(t + 0.5, false);
    }
  }
  function denizGecGuncelle(t) {
    if (!DG) return 0;
    var u = (t - DG.t0) / 1.15;
    if (u >= 0.5 && !DG.yapildi) { DG.yapildi = true; try { denizYukle(DG.d, DG.sel, DG.kopru, t); } catch (e) { hata('TREN denizYukle', e); } }
    if (u >= 1) { DG = null; return 0; }
    return u;
  }
  function kopruGit(d, sel, t) {   // tren köprüden ekranın dışına sürülür, sonra dalga ile öbür denize geçilir
    if (DG || D.kopru) return;
    var nW = denizListe(vagonSirasi(), deniz).length, tr = L.tr, kuyruk = (ARA0 + ARA * Math.max(0, nW - 1) + VAGON_YARI + 40) * tr;
    var sv = Math.max(D.s, L.sIsl[L.n - 1]), g = 0;
    while (g++ < 400) { var pk = pozYol(sv - kuyruk); if (sv > L.sIsl[L.n - 1] + 80 && (pk.x < -90 || pk.x > L.VW + 90)) break; sv += 20; }
    D.kopru = { hd: d, sel: sel, faz: 'git' }; D.panelHedef = 0;
    D.s0 = D.s; D.hedefS = sv; D.hareketT0 = t + 0.15; D.hareketSure = clamp((sv - D.s) / 520, 1.8, 4.6); D.hareket = true; D.poz = 'bekle';
    ses('duduk', 0.9); tootT = t; HAL.push(t, t + 0.3);
  }
  // ---- sıradaki adım: final, ara kutlama ya da sıradaki ada (başka denizdeyse köprüden)
  function sonrakiAdim(t) {
    if (hepsiBitti() && !finalGorulduMu()) { gec('bitti'); return; }
    if (araBekliyor()) { araBasla(t); return; }
    var sn = sirada(), n = sn ? adaOf(sn) : D.sel; if (n < 0) n = D.sel;
    if (denizOf(n) !== deniz) kopruGit(denizOf(n), n, t); else trenGit(n, t);
  }
  function araBasla(t) {
    MF.yaz('araGoruldu', true);
    AK = { t0: t, git: false, gitT: 0, tik: 0 }; D.panelHedef = 0; D.poz = 'sevin'; D.pozT = t; tootT = t; HAL.push(t, t + 0.3, t + 0.6);
    ses('kazandi', 0.9); ses('duduk', 0.8);
    try { if (global.EFEKT && EFEKT.yap) EFEKT.yap('final', 0, 0); } catch (e) { hata('TREN ara efekt', e); }
    try { if (global.SES && SES.soyle) setTimeout(function () { try { SES.soyle('yeni_deniz'); } catch (e2) {} }, 500); } catch (e3) {}
  }
  function araGuncelle(t) {
    if (!AK) return;
    var T = t - AK.t0;
    if (!AK.git && T > 7.2) { AK.git = true; AK.gitT = t; }
    if (AK.git) {
      if (!AK.basladi && t - AK.gitT > 0.45) { AK.basladi = true; var d1 = Math.min(denizSay() - 1, 1); kopruGit(d1, denizSecimi(d1), t); }
      if (t - AK.gitT > 0.95) AK = null;
    }
  }
  function haritaGuncelle(t) {
    var dt = clamp(t - D.lastT, 0, 0.1); D.lastT = t;
    if (D.hareket) {
      var u = (t - D.hareketT0) / D.hareketSure;
      if (u >= 1) {
        D.s = D.hedefS; D.hareket = false; D.hiz = 0;
        if (D.kopru && D.kopru.faz === 'git') { D.kopru.faz = 'dalga'; denizGec(D.kopru.hd, D.kopru.sel, true, t); }
        else { D.panelHedef = 1; D.pozT = t; D.poz = 'sevin'; varis(t, true); }
      } else { if (u > 0) D.s = D.s0 + (D.hedefS - D.s0) * ease(u); D.hiz = u > 0 ? Math.sin(Math.PI * u) : 0; }
    }
    D.panelP += (D.panelHedef - D.panelP) * (1 - Math.exp(-dt * 11));
    if (Math.abs(D.panelHedef - D.panelP) < 0.003) D.panelP = D.panelHedef;
    var va = D.vagon;
    if (va && !va.bitti && t >= va.t0 + 1.25) {
      va.bitti = true; va.bitisT = t; D.gor = D.gor + 1; MF.yaz('vagonGorulen', D.gor);
      ses('vagon', 0.8); ses('yapis', 0.6);
      var p = pozYol(D.s - (ARA0 + ARA * va.idx) * L.tr); for (var i = 0; i < 9; i++) D.pir.push({ x: p.x, y: p.y - 70, a: i / 9 * TAU, t0: t });
      for (i = 0; i < 7; i++) D.pir.push({ x: p.x, y: p.y - 70, a: i / 7 * TAU + 0.45, t0: t + 0.45, kucuk: 1 });
      try { if (global.EFEKT && EFEKT.yap) EFEKT.yap('pirilti', p.x * L.s, (p.y - 70) * L.s, { ekran: true, adet: 14 }); } catch (e) { hata('TREN kutla', e); }
      D.poz = 'sevin'; D.pozT = t;
    }
    if (va && va.bitti && !va.devam && t > va.bitisT + 3.3) { va.devam = true; sonrakiAdim(t); }
    if (!va && !D.finalDene && !D.hareket && !D.kopru && !DG) {
      D.finalDene = true;
      if (hepsiBitti() && !finalGorulduMu()) D.finalSonra = t + 0.9;
      else if (araBekliyor()) D.araSonra = t + 0.9;
    }
    if (D.finalSonra && t > D.finalSonra) { D.finalSonra = 0; gec('bitti'); }
    if (D.araSonra && t > D.araSonra) { D.araSonra = 0; araBasla(t); }
    araGuncelle(t);
    if (D.pozT && t - D.pozT > 2.2 && (D.poz === 'goster' || D.poz === 'sevin') && !AK) D.poz = 'bekle';
    if (t - tootT < 1.2) D.poz = 'sevin';
  }
  function finalHazirla() { F = { t0: sa(), kutla: false, tuut: false, varis: 3.4, ht: {}, kalp: [], pos: [] }; MF.yaz('finalGoruldu', true); MF.yaz('finalToplam', TOP()); }

  // ---------------------------------------------------------------- çizimler
  function vagonlariCiz(c, basS, tr, liste, ang) {
    for (var k = liste.length - 1; k >= 0; k--) {
      var p = pozYol(basS - (ARA0 + ARA * k) * tr);
      var yay = 0, va = D.vagon;
      if (va && va.bitti && va.idx === k && D.lastT) { var uu = D.lastT - va.bitisT; if (uu >= 0 && uu < 1.6) yay = Math.exp(-uu * 4.2) * Math.cos(uu * 13); }
      (function (ai, pp, y) { trenYerlestir(c, pp, tr, function (c2) { if (y) c2.scale(1 + 0.11 * y, 1 - 0.15 * y); vagonCiz(c2, ai, ang); }); })(liste[k], p, yay);
    }
  }
  function yanCevirIsareti(c, t, x, y, k0) {   // dik ekranda: yazısız, "iPad'i yan çevir" resmi (yatay olunca çizilmez)
    if (!L.portrait) return;
    var cyc = (t % 5.2) / 5.2, a;
    if (cyc < 0.2) a = 0; else if (cyc < 0.42) a = ease((cyc - 0.2) / 0.22); else if (cyc < 0.62) a = 1; else if (cyc < 0.84) a = 1 - ease((cyc - 0.62) / 0.22); else a = 0;
    var br = 1 + Math.sin(t * 1.6) * 0.045;
    br *= k0 || 1; c.save(); c.translate(x, y); c.scale(br, br); c.globalAlpha = 0.92;
    c.beginPath(); c.arc(0, 0, 66, 0, TAU); c.fillStyle = 'rgba(255,255,255,.38)'; c.fill();
    c.save(); c.translate(-14, 4); c.rotate(-a * Math.PI / 2 * 0.999);
    c.beginPath(); c.roundRect ? c.roundRect(-24, -34, 48, 68, 9) : c.rect(-24, -34, 48, 68); dolgu(c, '#fff8e4', 5);
    c.beginPath(); c.roundRect ? c.roundRect(-17, -26, 34, 48, 4) : c.rect(-17, -26, 34, 48); c.fillStyle = '#8fd3f4'; c.fill();
    c.beginPath(); c.arc(0, 29, 2.8, 0, TAU); c.fillStyle = DK; c.fill();
    yildiz(c, 0, -2, 9, true);
    c.restore();
    c.strokeStyle = DK; c.fillStyle = DK; c.lineWidth = 6; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.arc(-14, 4, 50, -1.15, 0.2); c.stroke();
    var ax = -14 + Math.cos(0.2) * 50, ay = 4 + Math.sin(0.2) * 50;
    c.beginPath(); c.moveTo(ax - 12, ay - 6); c.lineTo(ax + 3, ay + 12); c.lineTo(ax + 11, ay - 7); c.closePath(); c.fill(); c.stroke();
    c.restore();
  }
  function baslikCiz(c, t) {
    var VW = L.VW, VH = L.VH, rail = railY(), i;
    c.drawImage(sahneArka('baslik'), 0, 0, VW, VH);
    [[0.05, 0.28, 0.9, 11], [0.45, 0.2, 0.7, 8], [0.8, 0.34, 1.0, 14], [0.25, 0.46, 0.6, 9]].forEach(function (b) { var x = ((b[0] * (VW + 500) + t * b[3]) % (VW + 500)) - 330; bulut(c, x, b[1] * VH * (L.portrait ? 0.7 : 0.8), b[2], 0.95); });
    var cy = (L.portrait ? 230 : 190) + Math.sin(t * 0.8) * 10;
    var gl = c.createRadialGradient(VW / 2, cy + 60, 20, VW / 2, cy + 60, Math.min(VW * 0.55, 560)); gl.addColorStop(0, 'rgba(255,255,255,.55)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = gl; c.fillRect(0, 0, VW, VH * 0.6);
    baslikHarfleri(c, t, cy);
    for (i = 0; i < 7; i++) { var ph = (t * 0.3 + i / 7) % 1; c.globalAlpha = Math.sin(ph * Math.PI) * 0.9; var sx = i % 2 ? VW * (0.04 + (i % 3) * 0.035) + (i > 3 ? VW * 0.86 : 0) : VW * (0.07 + i * 0.12), sy = i % 2 ? cy + 40 + (i % 3) * 90 - ph * 20 : Math.max(24, cy - HL.fs * 0.95 - 20 - (i % 3) * 14) - ph * 12; c.save(); c.translate(sx, sy); c.rotate(ph * 2); yildizYol(c, 0, 0, 12 + (i % 3) * 4, 0.45); c.fillStyle = '#fff'; c.fill(); c.restore(); }
    c.globalAlpha = 1;
    var bv = vagonSirasi(); if (!bv.length) bv = [0, 1, 2]; if (bv.length > 10) bv = bv.slice(-10); var nv = bv.length;   // kazanılan adaların vagonları (ilk kez açana süs olarak 3 vagon)
    var tr = Math.min(0.95, (VW - 60) / (LOKO_YARI + ARA0 + ARA * (nv - 1) + VAGON_YARI + 40));
    var by = Math.sin(t * 6.5) * 1.8, ang = t * 1.2;
    var xL = VW / 2 + (ARA0 + ARA * (nv - 1) + VAGON_YARI - LOKO_YARI) * tr / 2;
    for (i = nv - 1; i >= 0; i--) { c.save(); c.translate(xL - (ARA0 + ARA * i) * tr, rail + by * (i % 2 ? 0.6 : 1)); c.scale(tr, tr); vagonCiz(c, bv[i], ang); c.restore(); }
    c.save(); c.translate(xL, rail + by); c.scale(tr, tr); lokoCiz(c, t, ang, Math.sin(t * 1.3) > 0.2 ? 'sevin' : 'bekle', 0.15); c.restore();
    var bx = VW / 2, byy = L.portrait ? rail + (VH - rail) * 0.5 : rail + (VH - rail) * 0.57, br = 84, pu = 1 + Math.sin(t * 3) * 0.05;
    if (bas && bas.hedef === 'oynat') pu *= 0.92;
    c.save(); c.translate(bx, byy); c.scale(pu, pu);
    c.beginPath(); c.ellipse(0, br + 12, br * 0.95, 15, 0, 0, TAU); c.fillStyle = 'rgba(43,74,107,.25)'; c.fill();
    c.beginPath(); c.arc(0, 0, br + 8, 0, TAU); c.fillStyle = '#fff'; c.fill();
    c.beginPath(); c.arc(0, 0, br - 6, 0, TAU); var g = c.createLinearGradient(0, -br, 0, br); g.addColorStop(0, '#8fe66a'); g.addColorStop(1, '#2fb24a'); c.fillStyle = g; c.fill();
    c.beginPath(); c.ellipse(-br * 0.22, -br * 0.5, br * 0.46, br * 0.2, -0.3, 0, TAU); c.fillStyle = 'rgba(255,255,255,.45)'; c.fill();
    c.beginPath(); c.moveTo(-24, -42); c.lineTo(50, 0); c.lineTo(-24, 42); c.closePath(); c.lineWidth = 14; c.strokeStyle = '#fff'; c.lineJoin = 'round'; c.stroke(); c.fillStyle = '#fff'; c.fill();
    c.restore();
    for (i = 0; i < 6; i++) { var ph2 = (t * 0.35 + i / 6) % 1; c.globalAlpha = Math.sin(ph2 * Math.PI) * 0.8; yildiz(c, bx + Math.cos(i * 2.1) * (br + 60 + ph2 * 20), byy + Math.sin(i * 2.1) * (br + 40 + ph2 * 20), 10 + (i % 3) * 3, true); }
    c.globalAlpha = 1;
    yanCevirIsareti(c, t, 110, L.VH - 120);
  }
  function adaCiz(c, ai, t, kz) {
    var is = L.isl[ai - L.b0], R = L.R, sec = D.sel === ai;
    var bob = Math.sin(t * 1.5 + ai * 1.3) * 4, sc = 1 + (sec ? 0.06 + Math.sin(t * 3) * 0.015 : 0);
    if (bas && bas.hedef === 'ada' && bas.i === ai) sc *= 0.94;
    var w = R * 2.8, h = R * 3.0;
    c.save(); c.translate(is.ix, is.iy + bob); c.scale(sc, sc);
    if (sec) { c.beginPath(); c.arc(0, 0, R * 1.2, 0, TAU); c.fillStyle = 'rgba(255,245,170,.5)'; c.fill(); }
    c.beginPath(); c.ellipse(0, R * 1.12, R * 0.8, R * 0.13, 0, 0, TAU); c.fillStyle = 'rgba(0,50,90,.2)'; c.fill();
    c.drawImage(adaSprite(ai), -w / 2, -R * 1.2, w, h);
    yaratikCiz(c, ai, t, R);
    for (var k = 1; k <= 5; k++) {
      var a = -Math.PI / 2 + (k - 3) * 0.3, dx = Math.cos(a) * R * 1.42, dy = Math.sin(a) * R * 1.42, bitti = kz.indexOf(ai * 5 + k) >= 0;
      c.beginPath(); c.arc(dx, dy, 10, 0, TAU); dolgu(c, bitti ? '#ffcf3a' : 'rgba(255,255,255,.7)', 4);
    }
    if (adaTamam(ai, kz)) {
      yildiz(c, R * 1.0, -R * 0.52, R * 0.3, true);   // rozet ve bayrak ilerleme noktalarının (R*1.42 yayı) altında kalır, onlara değmez
      var fx = -R * 0.98, fy = R * 0.12, fh = R * 0.72, fw = R * 0.56, fh2 = R * 0.34;   // dalgalanan bayrak
      c.lineCap = 'round'; c.strokeStyle = DK; c.lineWidth = 9; c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx, fy - fh); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke();
      c.beginPath(); c.arc(fx, fy - fh, 8, 0, TAU); dolgu(c, '#ffd23f', 3);
      c.beginPath(); var n = 10, k2, wx, wy;
      for (k2 = 0; k2 <= n; k2++) { wx = fx - 4 - fw * k2 / n; wy = fy - fh + 6 + Math.sin(t * 6 - k2 * 0.7 + ai) * 6 * (k2 / n); c[k2 ? 'lineTo' : 'moveTo'](wx, wy); }
      for (k2 = n; k2 >= 0; k2--) { wx = fx - 4 - fw * k2 / n; wy = fy - fh + 6 + fh2 + Math.sin(t * 6 - k2 * 0.7 + ai) * 6 * (k2 / n); c.lineTo(wx, wy); }
      c.closePath(); dolgu(c, adaRenk(ai), 4);
      c.save(); c.clip(); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(fx - fw - 10, fy - fh + 4 + fh2 * 0.15, fw + 10, fh2 * 0.28); c.restore();
      yildiz(c, fx - fw * 0.42, fy - fh + 6 + fh2 * 0.5 + Math.sin(t * 6 - 3 + ai) * 3, fh2 * 0.26, true);
    }
    c.restore();
  }
  function okCiz(c, x, y, t) {
    var b = Math.sin(t * 5) * 7;
    c.save(); c.translate(x, y + b);
    c.beginPath(); c.moveTo(0, -34); c.lineTo(34, 2); c.lineTo(14, 2); c.lineTo(14, 30); c.lineTo(-14, 30); c.lineTo(-14, 2); c.lineTo(-34, 2); c.closePath();
    dolgu(c, '#4ed04a', 6); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(0, -26); c.lineTo(-20, -3); c.lineTo(0, -3); c.closePath(); c.fill();
    c.restore();
  }
  // ---- bölüm kartı küçük resimleri: 100x100 kutuda (merkez 0,0), lacivert kontur, pastel
  var KT = [['elma', 'kagit_kayik', 'oyuncak_ordek', 'sandik', 'kurbaga'], ['elma', 'fil', 'sandik', 'kule', 'karpuz'], ['anahtarB', 'kasikB', 'maden', 'hazine', 'miknatis'],
    ['kizakB', 'ev', 'bayrak', 'balik', 'can'], ['fener', 'aynaB', 'kutu', 'baykus', 'lamba'], ['tuyB', 'araba', 'parasut', 'cuval', 'ucurtma']];
  function el(c, x, y, rx, ry, f, lw) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); dolgu(c, f, lw === undefined ? 4.5 : lw); }
  function pl(c, pts, f, lw) { c.beginPath(); for (var i = 0; i < pts.length; i += 2) c[i ? 'lineTo' : 'moveTo'](pts[i], pts[i + 1]); c.closePath(); dolgu(c, f, lw === undefined ? 4.5 : lw); }
  function cizg(c, pts, lw, col) { c.beginPath(); for (var i = 0; i < pts.length; i += 2) c[i ? 'lineTo' : 'moveTo'](pts[i], pts[i + 1]); c.lineWidth = lw; c.strokeStyle = col || DK; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
  function gz(c, x, y, r) { el(c, x, y, r, r * 1.15, '#fff', 3); c.beginPath(); c.arc(x + r * 0.2, y + r * 0.15, r * 0.5, 0, TAU); c.fillStyle = DK; c.fill(); }
  var KRES = {
    kurbaga: function (c) {
      el(c, -26, -22, 15, 15, '#8fdc7a'); el(c, 26, -22, 15, 15, '#8fdc7a'); el(c, 0, 8, 42, 34, '#8fdc7a');
      gz(c, -26, -24, 9); gz(c, 26, -24, 9);
      c.beginPath(); c.arc(0, 8, 22, 0.2, Math.PI - 0.2); c.lineWidth = 4.5; c.strokeStyle = DK; c.lineCap = 'round'; c.stroke();
      el(c, -26, 22, 5, 3, 'rgba(255,140,150,.7)', 0); el(c, 26, 22, 5, 3, 'rgba(255,140,150,.7)', 0);
    },
    fil: function (c) {
      el(c, -26, 2, 15, 24, '#b9c9e6'); el(c, 26, 2, 15, 24, '#b9c9e6');
      el(c, 0, 0, 34, 34, '#c5d3ee');
      c.beginPath(); c.moveTo(-8, 6); c.quadraticCurveTo(-10, 36, -2, 44); c.lineTo(10, 44); c.quadraticCurveTo(14, 30, 8, 6); c.closePath(); dolgu(c, '#c5d3ee', 4.5);
      gz(c, -14, -8, 6); gz(c, 14, -8, 6);
    },
    kule: function (c) {
      pl(c, [-22, 44, -18, -26, 18, -26, 22, 44], '#f6c9a0');
      pl(c, [-28, -26, -28, -42, -16, -42, -16, -34, -6, -34, -6, -42, 6, -42, 6, -34, 16, -34, 16, -42, 28, -42, 28, -26], '#f0b684');
      rr(c, -9, 18, 18, 26, 9); dolgu(c, '#8a6a4a', 4); rr(c, -6, -14, 12, 16, 6); dolgu(c, '#8fd3ff', 4);
    },
    karpuz: function (c) {
      c.beginPath(); c.arc(0, -12, 44, 0, Math.PI); c.closePath(); dolgu(c, '#ff7f8e', 4.5);
      c.beginPath(); c.arc(0, -12, 44, 0, Math.PI); c.lineWidth = 9; c.strokeStyle = '#7fd36b'; c.stroke();
      c.beginPath(); c.arc(0, -12, 44, 0, Math.PI); c.lineWidth = 4.5; c.strokeStyle = DK; c.stroke();
      cizg(c, [-44, -12, 44, -12], 4.5);
      [[-20, 8], [0, 14], [20, 8], [-9, 24], [11, 26]].forEach(function (p) { el(c, p[0], p[1], 3.2, 5, DK, 0); });
    },
    maden: function (c) {
      pl(c, [-40, -14, 40, -14, 32, 24, -32, 24], '#a9b8d4');
      pl(c, [-34, -26, 34, -26, 40, -14, -40, -14], '#c2cfe6');
      el(c, -20, 32, 10, 10, '#7a8fb5'); el(c, 20, 32, 10, 10, '#7a8fb5');
      el(c, -14, -34, 10, 8, '#33384a', 3); el(c, 4, -38, 10, 8, '#33384a', 3); el(c, 20, -34, 8, 6, '#ffd23f', 3);
    },
    hazine: function (c) {
      rr(c, -42, -6, 84, 46, 8); dolgu(c, '#e8b46a', 4.5);
      c.beginPath(); c.moveTo(-42, -6); c.quadraticCurveTo(-42, -42, 0, -42); c.quadraticCurveTo(42, -42, 42, -6); c.closePath(); dolgu(c, '#f0c27c', 4.5);
      cizg(c, [-42, -6, 42, -6], 4.5); rr(c, -7, -14, 14, 20, 4); dolgu(c, '#ffd23f', 4);
      yildizYol(c, -22, -48 + 6, 8, 0.5); dolgu(c, '#ffd23f', 3); yildizYol(c, 26, -50, 6, 0.5); dolgu(c, '#ffd23f', 3);
    },
    ev: function (c) {
      pl(c, [-34, -4, 34, -4, 34, 40, -34, 40], '#ffe3a3'); pl(c, [-44, -2, 0, -40, 44, -2], '#ff9a8a');
      rr(c, -8, 12, 16, 28, 6); dolgu(c, '#9ad0ff', 4); rr(c, 14, 6, 14, 14, 3); dolgu(c, '#fff', 3.5); rr(c, 24, -40, 10, 22, 2); dolgu(c, '#c9a27a', 3.5);
    },
    bayrak: function (c) {
      cizg(c, [-22, 44, -22, -42], 6);
      pl(c, [-22, -42, 38, -28, -22, -10], '#ff7f8e'); el(c, -22, 44, 16, 6, '#cfe6c0', 4);
    },
    balik: function (c) {
      pl(c, [20, 0, 46, -22, 46, 22], '#ffb36b'); el(c, -6, 0, 34, 24, '#ffb36b');
      gz(c, -22, -6, 6); cizg(c, [-34, 8, -28, 12], 3.5);
      cizg(c, [6, -16, 10, 16], 3.5); cizg(c, [-2, -14, 2, 14], 3.5);
    },
    can: function (c) {
      c.beginPath(); c.moveTo(-34, 30); c.quadraticCurveTo(-30, -6, -24, -18); c.quadraticCurveTo(0, -46, 24, -18); c.quadraticCurveTo(30, -6, 34, 30); c.closePath(); dolgu(c, '#ffd86b', 4.5);
      el(c, 0, 32, 36, 8, '#f2b84a'); el(c, 0, 42, 9, 9, '#c9873a', 4); cizg(c, [0, -40, 0, -48], 5);
    },
    fener: function (c) {
      cizg(c, [-14, -30, -14, -44, 14, -44, 14, -30], 4.5);
      rr(c, -28, -32, 56, 12, 5); dolgu(c, '#9bb7e0', 4); rr(c, -28, 32, 56, 12, 5); dolgu(c, '#9bb7e0', 4);
      rr(c, -24, -20, 48, 52, 10); dolgu(c, '#fff3a8', 4.5);
      c.beginPath(); c.moveTo(0, 22); c.quadraticCurveTo(-14, 8, -2, -6); c.quadraticCurveTo(0, 2, 6, 0); c.quadraticCurveTo(14, 8, 0, 22); dolgu(c, '#ffb23f', 3.5);
    },
    baykus: function (c) {
      pl(c, [-30, -22, -34, -44, -12, -32], '#c9a27a'); pl(c, [30, -22, 34, -44, 12, -32], '#c9a27a');
      el(c, 0, 8, 38, 38, '#c9a27a'); el(c, 0, 20, 20, 20, '#f2dcb8', 3.5);
      el(c, -17, -6, 15, 15, '#fff'); el(c, 17, -6, 15, 15, '#fff'); el(c, -15, -5, 6, 6, DK, 0); el(c, 15, -5, 6, 6, DK, 0);
      pl(c, [-6, 0, 6, 0, 0, 12], '#ffb23f', 3.5);
    },
    lamba: function (c) {
      c.beginPath(); c.moveTo(-14, 16); c.quadraticCurveTo(-34, -4, -28, -22); c.quadraticCurveTo(-20, -44, 0, -44); c.quadraticCurveTo(20, -44, 28, -22); c.quadraticCurveTo(34, -4, 14, 16); c.closePath(); dolgu(c, '#fff3a8', 4.5);
      rr(c, -14, 16, 28, 10, 3); dolgu(c, '#b9c9e6', 4); rr(c, -11, 26, 22, 10, 3); dolgu(c, '#b9c9e6', 4); el(c, 0, 40, 7, 5, '#b9c9e6', 4);
      cizg(c, [-6, 14, -10, -8, 0, -16, 10, -8, 6, 14], 3.5, '#f29a2e');
    },
    araba: function (c) {
      pl(c, [-44, 6, -40, -8, -22, -12, -12, -32, 18, -32, 28, -12, 42, -8, 46, 6, 46, 20, -44, 20], '#ff8f8f');
      pl(c, [-10, -26, -18, -12, 0, -12, 0, -26], '#cfeaff', 3.5); pl(c, [6, -26, 6, -12, 22, -12, 14, -26], '#cfeaff', 3.5);
      el(c, -24, 24, 12, 12, '#556', 4.5); el(c, 26, 24, 12, 12, '#556', 4.5); el(c, -24, 24, 4, 4, '#ccd', 0); el(c, 26, 24, 4, 4, '#ccd', 0);
    },
    parasut: function (c) {
      c.beginPath(); c.moveTo(-44, -4); c.quadraticCurveTo(-44, -44, 0, -44); c.quadraticCurveTo(44, -44, 44, -4); c.quadraticCurveTo(22, -14, 0, -4); c.quadraticCurveTo(-22, -14, -44, -4); c.closePath(); dolgu(c, '#ff9ab0', 4.5);
      c.save(); c.clip(); c.fillStyle = '#ffe27a'; c.fillRect(-14, -50, 28, 50); c.restore();
      c.beginPath(); c.moveTo(-44, -4); c.quadraticCurveTo(-44, -44, 0, -44); c.quadraticCurveTo(44, -44, 44, -4); c.quadraticCurveTo(22, -14, 0, -4); c.quadraticCurveTo(-22, -14, -44, -4); c.closePath(); c.lineWidth = 4.5; c.strokeStyle = DK; c.stroke();
      cizg(c, [-42, -2, -8, 26], 3.5); cizg(c, [42, -2, 8, 26], 3.5); cizg(c, [0, -4, 0, 26], 3.5);
      rr(c, -12, 24, 24, 20, 5); dolgu(c, '#9ad0ff', 4);
    },
    cuval: function (c) {
      c.beginPath(); c.moveTo(-26, -30); c.quadraticCurveTo(-46, 6, -38, 38); c.quadraticCurveTo(0, 48, 38, 38); c.quadraticCurveTo(46, 6, 26, -30); c.closePath(); dolgu(c, '#f6ead0', 4.5);
      pl(c, [-26, -30, -32, -42, -12, -34, 0, -44, 12, -34, 32, -42, 26, -30], '#f6ead0');
      cizg(c, [-24, -28, 24, -28], 4.5, '#c9873a');
      c.beginPath(); c.arc(0, 12, 11, 0, TAU); dolgu(c, '#e8a23a', 3.5);
    },
    anahtarB: function (c) {
      c.beginPath(); c.arc(-20, -16, 22, 0, TAU); c.arc(-20, -16, 10, 0, TAU, true); dolgu(c, '#ffd23f', 4.5);
      pl(c, [-6, -4, 2, -12, 40, 28, 32, 36], '#ffd23f'); pl(c, [24, 18, 36, 6, 44, 14, 32, 26], '#ffd23f'); pl(c, [10, 2, 20, -8, 28, 0, 18, 10], '#ffd23f');
    },
    kasikB: function (c) {
      cizg(c, [30, 36, -8, 0], 11, DK); cizg(c, [30, 36, -8, 0], 5, '#c9d4e8');
      c.save(); c.translate(-22, -22); c.rotate(-0.78); el(c, 0, 0, 26, 19, '#dfe7f5'); el(c, -5, -5, 12, 7, 'rgba(255,255,255,.7)', 0); c.restore();
    },
    kizakB: function (c) {
      pl(c, [-40, -6, 40, -6, 40, 6, -40, 6], '#e8a96a', 4.5); rr(c, -36, -22, 72, 14, 5); dolgu(c, '#ff8f8f', 4.5);
      cizg(c, [-30, 6, -30, 20], 5); cizg(c, [30, 6, 30, 20], 5);
      c.beginPath(); c.moveTo(-44, 8); c.quadraticCurveTo(-48, 30, -30, 30); c.lineTo(44, 30); c.quadraticCurveTo(48, 30, 46, 22); c.lineWidth = 6; c.strokeStyle = DK; c.lineCap = 'round'; c.stroke();
      c.lineWidth = 2.5; c.strokeStyle = '#d7e3f4'; c.stroke();
    },
    aynaB: function (c) {
      pl(c, [-6, 20, 6, 20, 8, 46, -8, 46], '#e8b46a'); el(c, 0, -10, 32, 34, '#e8b46a'); el(c, 0, -10, 24, 27, '#d7f1ff', 3.5);
      cizg(c, [-12, -22, -4, -30], 4, '#fff'); cizg(c, [-16, -12, -14, -16], 4, '#fff');
    },
    tuyB: function (c) {
      c.beginPath(); c.moveTo(-36, 40); c.quadraticCurveTo(-44, -10, 8, -44); c.quadraticCurveTo(44, -20, 20, 14); c.quadraticCurveTo(0, 30, -36, 40); c.closePath(); dolgu(c, '#ffb3c7', 4.5);
      cizg(c, [-36, 40, 10, -26], 4.5);
      cizg(c, [-10, 14, -22, 4], 3.5); cizg(c, [0, 2, -14, -10], 3.5); cizg(c, [10, -10, 0, -22], 3.5); cizg(c, [-8, 18, 10, 14], 3.5); cizg(c, [2, 6, 22, 0], 3.5);
    },
    ucurtma: function (c) {
      cizg(c, [0, 30, -10, 40, 8, 46, -4, 56], 3.5);
      pl(c, [0, -46, 30, -8, 0, 30, -30, -8], '#ff9ab0'); cizg(c, [0, -46, 0, 30], 3.5); cizg(c, [-30, -8, 30, -8], 3.5);
      pl(c, [0, -46, 30, -8, 0, -8], '#ffe27a', 0); pl(c, [0, 30, -30, -8, 0, -8], '#9ad0ff', 0);
      pl(c, [0, -46, 30, -8, 0, 30, -30, -8], null, 4.5); cizg(c, [0, -46, 0, 30], 3.5); cizg(c, [-30, -8, 30, -8], 3.5);
    }
  };
  function kartResim(ai, k, r) {   // bölümün en tanınır eşyası: ada dosyasının bölüm ikonu / ESYA ikonu / kendi çizimimiz / ada simgesi
    return sprite('kr2' + ai + '_' + k + '_' + Math.round(r), r * 2, r * 2, function (c) {
      c.translate(r, r);
      var tip = KT[ai] && KT[ai][k - 1], ok = false, a = adaAt(ai), bl = ai >= 6 && a && a.bolumler && a.bolumler[k - 1];
      if (bl && bl.ikon) { try { c.save(); bl.ikon(c, r * 0.9); c.restore(); ok = true; } catch (e) { hata('TREN bolum ikon', e); } }
      if (!ok && tip) {
        if (KRES[tip]) { try { c.save(); var u = r * 0.93 / 50; c.scale(u, u); c.lineJoin = 'round'; KRES[tip](c); c.restore(); ok = true; } catch (e) { hata('TREN kartResim ' + tip, e); } }
        else { try { if (global.ESYA && ESYA.ikon && ESYA.TIPLER && ESYA.TIPLER[tip]) { ESYA.ikon(c, tip, r * 0.95); ok = true; } } catch (e) {} }
      }
      if (!ok) { c.save(); ikonCiz(c, ai, r * 0.8); c.restore(); }
    });
  }
  function kartCiz(c, ai, k, x, y, cs, t, sonraki, kz) {
    var no = ai * 5 + k, bitti = kz.indexOf(no) >= 0, renk = adaRenk(ai);
    var sc = 1; if (sonraki) sc += 0.05 + Math.sin(t * 3.2) * 0.05;
    if (bas && bas.hedef === 'kart' && bas.k === k) sc *= 0.93;
    var yk = 1;
    if (D.yeniNo === no && bitti && D.yeniT) { var u = (t - D.yeniT) / 0.9; yk = u < 0 ? 0 : u > 1 ? 1 : (u < 0.55 ? ease(u / 0.55) * 1.5 : 1.5 - 0.5 * ease((u - 0.55) / 0.45)); }
    c.save(); c.translate(x + cs / 2, y + cs / 2); c.scale(sc, sc);
    if (sonraki) { rr(c, -cs / 2 - 9, -cs / 2 - 9, cs + 18, cs + 18, cs * 0.34); c.fillStyle = 'rgba(255,240,120,.85)'; c.fill(); }
    if (bitti) { c.save(); rr(c, -cs / 2 - 6, -cs / 2 - 6, cs + 12, cs + 12, cs * 0.34); c.fillStyle = '#ffd23f'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#f2a91c'; c.stroke(); c.restore(); }
    rr(c, -cs / 2 + 2, -cs / 2 + 9, cs, cs, cs * 0.3); c.fillStyle = 'rgba(43,74,107,.28)'; c.fill();
    rr(c, -cs / 2, -cs / 2, cs, cs, cs * 0.3);
    if (bitti) { var gg = c.createLinearGradient(0, -cs / 2, 0, cs / 2); gg.addColorStop(0, '#fff3b0'); gg.addColorStop(0.5, '#ffd23f'); gg.addColorStop(1, '#f2a91c'); c.fillStyle = gg; } else c.fillStyle = '#fff';
    c.fill();                                       // kalın kenar (bitenlerde altın)
    rr(c, -cs / 2 + 8, -cs / 2 + 8, cs - 16, cs - 16, cs * 0.24); var g = c.createLinearGradient(0, -cs / 2, 0, cs / 2); g.addColorStop(0, mix(renk, '#ffffff', 0.3)); g.addColorStop(1, mix(renk, '#2b4a6b', 0.08)); c.fillStyle = g; c.fill();
    c.beginPath(); c.ellipse(-cs * 0.12, -cs * 0.3, cs * 0.28, cs * 0.1, -0.25, 0, TAU); c.fillStyle = 'rgba(255,255,255,.5)'; c.fill();
    var fs = cs * 0.42;   // rakam solda
    c.font = '900 ' + fs + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.lineWidth = fs * 0.2; c.strokeStyle = DK; c.strokeText(String(k), -cs * 0.22, -cs * 0.14); c.fillStyle = '#fff'; c.fillText(String(k), -cs * 0.22, -cs * 0.14);
    var ir = cs * 0.19, ix = cs * 0.2, iy = -cs * 0.14;   // küçük resim sağda, beyaz yuvarlakta
    c.beginPath(); c.arc(ix, iy, ir + 4, 0, TAU); c.fillStyle = DK; c.fill(); c.beginPath(); c.arc(ix, iy, ir + 1, 0, TAU); c.fillStyle = '#fff'; c.fill();
    var rp = Math.round(ir * 0.95); c.drawImage(kartResim(ai, k, rp), ix - rp, iy - rp, rp * 2, rp * 2);
    var sy = cs * 0.3, sr = cs * 0.2;
    if (bitti) {
      c.save(); c.translate(0, sy); c.scale(yk, yk);
      var par = 0.5 + 0.5 * Math.sin(t * 3 + k * 1.3);
      c.globalAlpha = 0.35 + 0.3 * par; c.beginPath(); c.arc(0, 0, sr * 1.5, 0, TAU); c.fillStyle = '#fff6b8'; c.fill(); c.globalAlpha = 1;
      yildiz(c, 0, 0, sr * (1 + 0.05 * par), true);
      c.globalAlpha = par; yildizYol(c, sr * 1.0, -sr * 0.9, sr * 0.36, 0.3); c.fillStyle = '#fff'; c.fill(); yildizYol(c, -sr * 1.1, sr * 0.2, sr * 0.24, 0.3); c.fill(); c.globalAlpha = 1;
      c.restore();
    } else yildiz(c, 0, sy, sr * 0.85, false);
    c.restore();
  }
  function panelCiz(c, t, kz) {
    var P = L.panel, p = ease(D.panelP); if (p <= 0.004) return;
    var ai = D.sel, renk = adaRenk(ai), y = P.y + (1 - p) * (P.h + 60);
    c.save();
    rr(c, P.x + 2, y + 10, P.w, P.h, P.h * 0.4); c.fillStyle = 'rgba(43,74,107,.22)'; c.fill();
    rr(c, P.x, y, P.w, P.h, P.h * 0.4); c.fillStyle = 'rgba(255,255,255,.88)'; c.fill();                          // bulut kapsül
    rr(c, P.x + 8, y + 8, P.w - 16, P.h - 16, P.h * 0.35); c.strokeStyle = mix(renk, '#ffffff', 0.55); c.lineWidth = 5; c.stroke();
    var mx = P.x + P.w / 2, my = y - 2;
    c.beginPath(); c.arc(mx, my, 58, 0, TAU); c.fillStyle = '#fff'; c.fill();
    c.beginPath(); c.arc(mx, my, 48, 0, TAU); dolgu(c, mix(renk, '#ffffff', 0.25), 4);
    c.beginPath(); c.arc(mx, my, 38, 0, TAU); c.fillStyle = '#fff'; c.fill();
    c.save(); c.translate(mx, my); ikonCiz(c, ai, 32); c.restore();
    var cs = P.cs, gap = P.gap, x0 = P.x + (P.w - (cs * 5 + gap * 4)) / 2, y0 = y + 64;
    var sn = sirada(kz), snNo = sn && adaOf(sn) === ai ? sn : 0;
    for (var k = 1; k <= 5; k++) {
      var kx = x0 + (k - 1) * (cs + gap), son = snNo === ai * 5 + k;
      kartCiz(c, ai, k, kx, y0, cs, t, son, kz);
      if (son) okCiz(c, kx + cs / 2, y0 + cs + 36, t);
      L.kartKonum[k - 1] = { x: kx, y: y0, s: cs };
    }
    c.restore();
  }
  // ---- alt boşluk süsü: panel kapalıyken (ilk açılış, tren yolda, ara kutlama) alttaki açık denizde zıplayan yunus + yüzen balıklar
  function denizCanli(c, t) {
    var a = 1 - ease(D.panelP); if (a <= 0.01 || !L.panel) return;
    var VW = L.VW, VH = L.VH, y0 = L.panel.y + 40, y1 = VH - 36, su = y0 + (y1 - y0) * 0.58, i, D2 = L.deniz === 1;
    c.save(); c.globalAlpha = a;
    // balıklar (suyun içinde, hafifçe soluk)
    for (i = 0; i < 3; i++) {
      var sp = 26 + i * 9, dir = i % 2 ? -1 : 1, spn = VW * 0.8 + 200, fx = ((t * sp * dir + i * 410) % spn + spn) % spn + VW * 0.2 - 100, fy = su + 40 + i * 38 + Math.sin(t * 1.3 + i * 2) * 8;
      var kol = ['#ffb27a', '#ffd45c', '#ff8aa8'][i];
      c.save(); c.translate(fx, fy); c.scale(dir * 0.9, 0.9); c.globalAlpha = a * 0.92;
      var sw = Math.sin(t * 7 + i) * 0.28;
      c.save(); c.translate(-20, 0); c.rotate(sw); c.beginPath(); c.moveTo(4, 0); c.lineTo(-18, -13); c.lineTo(-18, 13); c.closePath(); dolgu(c, kol, 3.5); c.restore();
      c.beginPath(); c.ellipse(0, 0, 25, 15, 0, 0, TAU); dolgu(c, kol, 3.5);
      c.beginPath(); c.ellipse(-3, -6, 11, 4, -0.2, 0, TAU); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill();
      c.beginPath(); c.arc(13, -3, 3.4, 0, TAU); c.fillStyle = DK; c.fill();
      c.restore();
    }
    // yunus: yaklaşık 6.5 sn'de bir yay çizerek suya dalıp çıkar
    var T = 6.5, k = Math.floor(t / T), u = (t - k * T) / T, ju = u / 0.5;
    var x0 = VW * (0.16 + 0.5 * ((k * 0.37) % 1)), dr = k % 2 ? -1 : 1, wd = 300, hh = Math.min(120, (su - y0) * 1.5 + 40);
    if (ju >= 0 && ju <= 1) {
      var xx = x0 + dr * wd * (ju - 0.5), yy = su + 50 - (hh + 50) * 4 * ju * (1 - ju), vy = -(hh + 50) * 4 * (1 - 2 * ju), ang = Math.atan2(vy, wd);
      c.save(); c.beginPath(); c.rect(0, 0, VW, su + 2); c.clip();
      c.translate(xx, yy); c.scale(dr, 1); c.rotate(ang); c.scale(1.15, 1.15);
      var dk = D2 ? '#a99be8' : '#6fb6ff';
      c.save(); c.translate(-58, 4); c.rotate(Math.sin(t * 9) * 0.25); c.beginPath(); c.moveTo(6, 0); c.quadraticCurveTo(-14, -6, -26, -22); c.quadraticCurveTo(-18, -2, -22, 0); c.quadraticCurveTo(-18, 2, -26, 22); c.quadraticCurveTo(-14, 6, 6, 0); c.closePath(); dolgu(c, dk, 3.5); c.restore();
      c.beginPath(); c.moveTo(-12, -18); c.quadraticCurveTo(-6, -40, 10, -34); c.quadraticCurveTo(2, -26, 6, -16); c.closePath(); dolgu(c, dk, 3.5);   // sırt yüzgeci
      c.beginPath(); c.ellipse(0, 0, 62, 23, 0, 0, TAU); dolgu(c, dk, 3.5);
      c.beginPath(); c.ellipse(8, 8, 46, 11, 0.05, 0, Math.PI); c.fillStyle = '#e9f6ff'; c.fill();
      c.beginPath(); c.ellipse(60, 6, 17, 7, 0.1, 0, TAU); dolgu(c, dk, 3.5);   // gaga
      c.beginPath(); c.ellipse(-10, -11, 28, 5, -0.05, 0, TAU); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill();
      c.beginPath(); c.arc(38, -5, 4.2, 0, TAU); c.fillStyle = DK; c.fill(); c.beginPath(); c.arc(39.4, -6.4, 1.4, 0, TAU); c.fillStyle = '#fff'; c.fill();
      c.beginPath(); c.moveTo(48, 8); c.quadraticCurveTo(54, 12, 60, 9); c.lineWidth = 2.6; c.strokeStyle = DK; c.lineCap = 'round'; c.stroke();   // gülümseme
      c.beginPath(); c.ellipse(10, 14, 12, 5, 0.6, 0, TAU); dolgu(c, dk, 3);   // yan yüzgeç
      c.restore();
    }
    // su sıçrama halkaları (dalış ve çıkış noktası)
    [[0, x0 - dr * wd * 0.5], [0.5, x0 + dr * wd * 0.5]].forEach(function (q) {
      var rv = (u - q[0]) / 0.3;
      if (rv < 0 || rv > 1) return;
      c.globalAlpha = a * (1 - rv) * 0.85; c.lineWidth = 4; c.strokeStyle = '#fff';
      for (var r = 0; r < 2; r++) { var rr2 = clamp(rv - r * 0.22, 0, 1); if (rr2 <= 0) continue; c.beginPath(); c.ellipse(q[1], su + 2, 14 + rr2 * 60, 4 + rr2 * 14, 0, 0, TAU); c.stroke(); }
    });
    c.restore();
  }
  function haritaCiz(c, t) {
    if (!D.hazir) haritaBaslat(t);
    var VW = L.VW, VH = L.VH;
    c.drawImage(denizArka(), 0, 0, VW, VH);
    var gk = 'golge' + L.deniz;
    if (!onb[gk]) sprite(gk, 340, 170, function (g) { g.fillStyle = L.deniz === 1 ? '#6a4fb0' : '#19609a'; [[85, 105, 55], [150, 85, 70], [215, 103, 57], [262, 118, 38], [45, 120, 36]].forEach(function (q) { g.beginPath(); g.arc(q[0], q[1], q[2], 0, TAU); g.fill(); }); g.fillRect(45, 105, 220, 38); });
    var golgeS2 = onb[gk];
    [[0.0, 0.3, 1.5, 7], [0.4, 0.62, 1.2, 5], [0.75, 0.15, 1.7, 6], [0.2, 0.85, 1.1, 8]].forEach(function (b) { var x = ((b[0] * (VW + 700) + t * b[3]) % (VW + 700)) - 450; c.globalAlpha = 0.17; c.drawImage(golgeS2, x, b[1] * VH, 340 * b[2], 170 * b[2]); c.globalAlpha = 1; });
    var dgu = denizGecGuncelle(t);
    if (!D.hazir) haritaBaslat(t);
    VW = L.VW; VH = L.VH;
    haritaGuncelle(t);
    var kz = kazanilan(); D.kz = kz;
    if (D.yeniNo && !D.yeniT && D.panelP > 0.05) D.yeniT = t + 0.35;
    denizCanli(c, t);
    for (var i = 0; i < L.n; i++) adaCiz(c, L.b0 + i, t, kz);
    var tr = L.tr, ang = D.s / (36 * tr), vs = vagonSirasi(kz), liste = denizListe(vs.slice(0, Math.min(D.gor, vs.length)), L.deniz);
    vagonlariCiz(c, D.s, tr, liste, ang);
    var va = D.vagon;
    if (va && !va.bitti && t >= va.t0) {
      var u = (t - va.t0) / 1.25, p = pozYol(D.s - (ARA0 + ARA * va.idx) * tr);
      var yuk = (1 - bounce(u)), sal = Math.sin(u * 9) * 0.1 * (1 - u);
      c.globalAlpha = clamp(u * 3, 0, 1) * 0.28 * (1 - yuk * 0.6);
      c.beginPath(); c.ellipse(p.x, p.y + 6, 110 * tr * (1 - yuk * 0.4), 14 * tr, 0, 0, TAU); c.fillStyle = '#19609a'; c.fill();
      c.globalAlpha = clamp(u * 3, 0, 1);
      trenYerlestir(c, { x: p.x, y: p.y - yuk * 560 * tr, tx: p.tx, ty: p.ty }, tr, function (c2) { c2.translate(0, -60); c2.rotate(sal); c2.translate(0, 60); vagonCiz(c2, va.ai, ang); });
      c.globalAlpha = 1;
      for (var q2 = 0; q2 < 4; q2++) { var ph3 = (t * 0.9 + q2 / 4) % 1; c.globalAlpha = Math.sin(ph3 * Math.PI) * 0.8 * clamp(u * 3, 0, 1); yildiz(c, p.x + (q2 - 1.5) * 46 * tr * 1.6, p.y - yuk * 560 * tr - 150 * tr - ph3 * 40, 9 + (q2 % 2) * 4, true); }
      c.globalAlpha = 1;
    }
    var pl = pozYol(D.s), jolt = 0;
    if (va && va.bitti && t - va.bitisT < 1.2) jolt = Math.exp(-(t - va.bitisT) * 5) * Math.cos((t - va.bitisT) * 12) * 7 * tr;
    var tu = (t - tootT) / 1.4, ziy = tu >= 0 && tu < 1 ? Math.abs(Math.sin(tu * Math.PI * 3)) * (1 - tu) * 16 * tr : 0;
    trenYerlestir(c, { x: pl.x - pl.tx * jolt, y: pl.y - pl.ty * jolt - ziy, tx: pl.tx, ty: pl.ty }, tr, function (c2) { lokoCiz(c2, t, ang, D.poz, D.hiz || 0, (t - tootT) < 1.4 ? (t - tootT) / 1.4 : 0); halkaCiz(c2, t); });
    if (va && va.bitti) {   // vagonun ada simgesi balon gibi süzülür
      var bu = (t - va.bitisT) / 2.8;
      if (bu >= 0 && bu < 1) {
        var vp = pozYol(D.s - (ARA0 + ARA * va.idx) * tr), sc3 = bounce(clamp(bu * 4, 0, 1)) * (1.15 + Math.sin(t * 5) * 0.04), a3 = bu > 0.75 ? 1 - (bu - 0.75) / 0.25 : 1;
        var bx2 = vp.x + Math.sin(bu * 6) * 14, by2 = vp.y - 240 * tr - bu * 150;
        c.save(); c.globalAlpha = a3; c.translate(bx2, by2); c.scale(sc3, sc3);
        c.beginPath(); c.arc(0, 0, 66, 0, TAU); c.fillStyle = 'rgba(255,245,170,.55)'; c.fill();
        c.beginPath(); c.arc(0, 0, 50, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 6; c.strokeStyle = adaRenk(va.ai); c.stroke();
        c.save(); ikonCiz(c, va.ai, 38); c.restore();
        yildiz(c, 42, -44, 18, true);
        c.restore();
      }
    }
    for (var j = D.pir.length - 1; j >= 0; j--) {
      var q = D.pir[j], uu = (t - q.t0) / 1.4; if (uu > 1) { D.pir.splice(j, 1); continue; } if (uu < 0) continue;
      var r2 = 30 + ease(uu) * (q.kucuk ? 150 : 110); c.globalAlpha = (1 - uu) * 0.95; yildiz(c, q.x + Math.cos(q.a) * r2, q.y + Math.sin(q.a) * r2 * 0.8 - uu * 30, (q.kucuk ? 10 : 14) * (1 - uu * 0.4), true);
    }
    c.globalAlpha = 1;
    if (tu >= 0 && tu < 1.3) for (var hq = 0; hq < 4; hq++) { var ha = tu * 0.9 - hq * 0.15; if (ha < 0 || ha > 1) continue; c.save(); c.globalAlpha = Math.min(1, ha * 6) * (1 - ha * ha); kalp(c, pl.x - 150 * tr + hq * 36 * tr + Math.sin(tu * 5 + hq) * 8, pl.y - 330 * tr - ha * 110 * tr, 14 * tr + 5, ['#ff6f91', '#ff8fb1', '#ffd45c', '#ff5d7a'][hq]); c.restore(); }
    L.loko = { x: pl.x, y: pl.y - 70 * tr * 1.5, r: 150 * tr * 1.5 };
    if (L.n > 6) yanCevirIsareti(c, t, VW / 2, 52, 0.62); else yanCevirIsareti(c, t, VW / 2, 92);
    panelCiz(c, t, kz);
    if (AK) araCiz(c, t);
    denizOkCiz(c, t);
    if (DG) dalgaCiz(c, t, (t - DG.t0) / 1.15);
  }
  // ---------------------------------------------------------------- deniz geçişi: simge, ok düğmesi, dalga perdesi, ara kutlama kartı
  function denizIkon(c, d, r) {   // küçük deniz resmi (merkez 0,0): 0 = mavi ilk deniz, 1 = turkuaz-lila Gökkuşağı Denizi
    c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
    var g = c.createLinearGradient(0, -r, 0, r);
    if (d === 1) { g.addColorStop(0, '#c6f4e6'); g.addColorStop(0.5, '#8fe0e6'); g.addColorStop(1, '#a99be8'); } else { g.addColorStop(0, '#b4ecf6'); g.addColorStop(0.55, '#86d6f0'); g.addColorStop(1, '#5fb9e6'); }
    c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2);
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = r * 0.07; c.lineCap = 'round';
    [[-0.5, 0.55], [0.1, 0.72], [0.45, 0.4]].forEach(function (w) { c.beginPath(); c.moveTo((w[0] - 0.22) * r, w[1] * r); c.quadraticCurveTo((w[0] - 0.11) * r, (w[1] - 0.1) * r, w[0] * r, w[1] * r); c.quadraticCurveTo((w[0] + 0.11) * r, (w[1] + 0.1) * r, (w[0] + 0.22) * r, w[1] * r); c.stroke(); });
    if (d === 1) { var gc = ['#ff8a8a', '#ffd27a', '#9fe3a0', '#8fb8f4']; for (var i = 0; i < 4; i++) { c.beginPath(); c.arc(0, r * 0.5, r * (0.78 - i * 0.12), Math.PI, 0); c.lineWidth = r * 0.12; c.strokeStyle = gc[i]; c.lineCap = 'butt'; c.stroke(); } yildizYol(c, -r * 0.5, -r * 0.45, r * 0.13, 0.45); c.fillStyle = '#fff'; c.fill(); yildizYol(c, r * 0.52, -r * 0.3, r * 0.1, 0.45); c.fill(); }
    else { c.beginPath(); c.moveTo(-r * 0.3, r * 0.22); c.lineTo(r * 0.3, r * 0.22); c.lineTo(r * 0.2, r * 0.4); c.lineTo(-r * 0.2, r * 0.4); c.closePath(); dolgu(c, '#ff8a7a', r * 0.05); cizg(c, [0, r * 0.22, 0, -r * 0.5], r * 0.05); c.beginPath(); c.moveTo(r * 0.04, -r * 0.46); c.lineTo(r * 0.34, r * 0.16); c.lineTo(r * 0.04, r * 0.16); c.closePath(); dolgu(c, '#fff', r * 0.045); }
    c.restore();
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.lineWidth = Math.max(3, r * 0.08); c.strokeStyle = DK; c.stroke();
  }
  function denizOkCiz(c, t) {
    var b = L.ok; if (!b || AK || D.kopru || DG || G) return;
    var sn = sirada(), vurgu = sn && denizOf(adaOf(sn)) === b.d;   // sıradaki bölüm o denizdeyse ok zıplar
    var pu = 1 + Math.sin(t * 2.6) * 0.03 + (vurgu ? 0.05 + Math.abs(Math.sin(t * 4)) * 0.05 : 0);
    if (bas && bas.hedef === 'deniz') pu *= 0.92;
    var r = b.r;
    c.save(); c.translate(b.x + (vurgu ? Math.sin(t * 5) * 5 * b.yon : 0), b.y); c.scale(pu, pu);
    c.beginPath(); c.ellipse(0, r * 1.03, r * 0.92, r * 0.16, 0, 0, TAU); c.fillStyle = 'rgba(43,74,107,.25)'; c.fill();
    c.beginPath(); c.arc(0, 0, r + 9, 0, TAU); c.fillStyle = '#fff'; c.fill();
    denizIkon(c, b.d, r);
    c.beginPath(); c.arc(0, 0, r + 9, 0, TAU); c.lineWidth = 3; c.strokeStyle = DK; c.stroke();
    c.scale(b.yon, 1); var u = r;
    c.beginPath(); c.moveTo(-0.52 * u, -0.2 * u); c.lineTo(0.02 * u, -0.2 * u); c.lineTo(0.02 * u, -0.5 * u); c.lineTo(0.56 * u, 0); c.lineTo(0.02 * u, 0.5 * u); c.lineTo(0.02 * u, 0.2 * u); c.lineTo(-0.52 * u, 0.2 * u); c.closePath();
    dolgu(c, '#fff', Math.max(5, r * 0.11)); c.fillStyle = vurgu ? '#4ed04a' : '#fff'; c.fill();
    c.restore();
  }
  function dalgaCiz(c, t, u) {
    var VW = L.VW, VH = L.VH, Wb = VW * 1.4, e = ease(clamp(u, 0, 1)), ileri = DG.ileri, d = DG.d;
    var cx = ileri ? (VW + Wb / 2) - e * (VW + Wb) : -Wb / 2 + e * (VW + Wb), x0 = cx - Wb / 2, x1 = cx + Wb / 2, y;
    var g = c.createLinearGradient(x0, 0, x1, 0);
    if (d === 1) { g.addColorStop(0, '#c6f4e6'); g.addColorStop(0.5, '#8fe0e6'); g.addColorStop(1, '#b7a9ee'); } else { g.addColorStop(0, '#b4ecf6'); g.addColorStop(0.5, '#86d6f0'); g.addColorStop(1, '#68c3ea'); }
    function yol() {
      c.beginPath();
      for (y = -30; y <= VH + 30; y += 20) { var xx = x0 + Math.sin(y * 0.014 + t * 4) * 36 + Math.sin(y * 0.031 + t * 2.3) * 14; c[y === -30 ? 'moveTo' : 'lineTo'](xx, y); }
      for (y = VH + 30; y >= -30; y -= 20) c.lineTo(x1 + Math.sin(y * 0.014 + t * 4 + 2) * 36 + Math.sin(y * 0.031 + t * 2.3 + 1) * 14, y);
      c.closePath();
    }
    c.save(); yol(); c.fillStyle = g; c.fill(); c.lineWidth = 14; c.strokeStyle = 'rgba(255,255,255,.92)'; c.lineJoin = 'round'; c.stroke();
    c.clip(); var R = MF.rnd(4141 + d);
    for (var i = 0; i < 26; i++) { var bx = x0 + R() * Wb, by = R() * VH, br = 10 + R() * 22; c.beginPath(); c.arc(bx + Math.sin(t * 1.5 + i) * 8, by, br, 0, TAU); c.fillStyle = 'rgba(255,255,255,.28)'; c.fill(); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.7)'; c.stroke(); }
    for (i = 0; i < 10; i++) { c.save(); c.translate(x0 + R() * Wb, R() * VH); c.rotate(t * 0.5 + i); yildizYol(c, 0, 0, 14 + R() * 12, 0.45); c.fillStyle = '#fff'; c.globalAlpha = 0.85; c.fill(); c.restore(); }
    if (d === 1) { c.globalAlpha = 0.5; var gc = ['#ff8a8a', '#ffb27a', '#ffe27a', '#9fe3a0', '#8fd3f4', '#a9a6f5', '#d9a8f0']; var rcy = VH * 0.62, rR = Math.min(VW, VH) * 0.42;
      for (i = 0; i < 7; i++) {   // uçları yumuşakça silinir (sert yatay kesik yok)
        var rgb = hexRgb(gc[i]), rg = c.createLinearGradient(0, rcy - rR, 0, rcy), rs = 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',';
        rg.addColorStop(0, rs + '1)'); rg.addColorStop(0.55, rs + '1)'); rg.addColorStop(1, rs + '0)');
        c.beginPath(); c.arc(cx, rcy, rR - i * 22, Math.PI, 0); c.lineWidth = 22; c.strokeStyle = rg; c.lineCap = 'butt'; c.stroke();
      } c.globalAlpha = 1; }
    c.restore();
  }
  function araCiz(c, t) {   // 50. bölüm sonrası: "yeni deniz açıldı" — yazısız resim kartı (köprü + yeni deniz)
    var T = t - AK.t0, VW = L.VW, VH = L.VH, out = AK.git ? 1 - ease((t - AK.gitT) / 0.4) : 1;
    if (out <= 0 || T < 0) return;
    var pop = bounce(clamp((T - 0.3) / 0.9, 0, 1)), kk = L.portrait ? 1.05 : 1.28, cx = VW / 2, cy = L.portrait ? VH * 0.3 : VH * 0.4, pu = 1 + Math.sin(t * 3) * 0.035;
    var CR = MF.rnd(5150), i;
    c.save(); c.globalAlpha = out * clamp(T / 0.7, 0, 1) * 0.4; c.fillStyle = "#eefaff"; c.fillRect(0, 0, VW, VH);   // harita yumuşakça soluklaşır: kutlama öne çıkar
    c.globalAlpha = out;
    for (i = 0; i < 46; i++) {   // yavaş konfeti
      var qx = CR() * VW, qs = 40 + CR() * 40, qph = CR() * 9, qc = PASTEL[i % 7], qw = 8 + CR() * 6, qy = ((T * qs + CR() * (VH + 80)) % (VH + 80)) - 40;
      c.save(); c.globalAlpha = out * clamp((T - 0.3) / 1.2, 0, 1) * 0.9; c.translate(qx + Math.sin(t * 0.7 + qph) * 22, qy); c.rotate(Math.sin(t * 0.5 + qph) * 1.2 + qph); c.fillStyle = qc;
      if (i % 3 === 0) { c.beginPath(); c.arc(0, 0, qw * 0.55, 0, TAU); c.fill(); } else { rr(c, -qw / 2, -qw * 0.75, qw, qw * 1.5, 2); c.fill(); }
      c.restore();
    }
    c.translate(cx, cy); c.scale(pop * kk, pop * kk);
    c.beginPath(); c.arc(0, 0, 330, 0, TAU); var gl = c.createRadialGradient(0, 0, 40, 0, 0, 330); gl.addColorStop(0, 'rgba(255,248,190,.75)'); gl.addColorStop(1, 'rgba(255,248,190,0)'); c.fillStyle = gl; c.fill();
    rr(c, -330 + 3, -160 + 12, 660, 320, 160); c.fillStyle = 'rgba(43,74,107,.22)'; c.fill();
    rr(c, -330, -160, 660, 320, 160); c.fillStyle = 'rgba(255,255,255,.94)'; c.fill(); c.lineWidth = 7; c.strokeStyle = '#b9e6ff'; c.stroke();
    // sol: ilk deniz (yıldızlı, bitti)
    c.save(); c.translate(-205, 18); denizIkon(c, 0, 92); yildiz(c, 62, -66, 30, true); c.restore();
    // orta: gökkuşağı köprü
    var gc = ['#ff8a8a', '#ffb27a', '#ffe27a', '#9fe3a0', '#8fd3f4', '#a9a6f5', '#d9a8f0'];
    c.lineCap = 'butt'; for (i = 0; i < 7; i++) { c.beginPath(); c.arc(0, 62, 118 - i * 9, Math.PI * 1.03, Math.PI * 1.97); c.lineWidth = 10; c.strokeStyle = gc[i]; c.stroke(); }
    c.lineCap = 'round'; c.beginPath(); c.moveTo(-112, 60); c.lineTo(112, 60); c.lineWidth = 34; c.strokeStyle = DK; c.stroke(); c.lineWidth = 26; c.strokeStyle = '#fff1d0'; c.stroke();
    c.strokeStyle = '#ffb27a'; c.lineWidth = 4; c.lineCap = 'butt'; for (i = -100; i <= 100; i += 20) { c.beginPath(); c.moveTo(i, 50); c.lineTo(i, 70); c.stroke(); }
    // sağ: yeni deniz (parlıyor)
    c.save(); c.translate(205, 14); c.scale(pu, pu); c.beginPath(); c.arc(0, 0, 130, 0, TAU); var g2 = c.createRadialGradient(0, 0, 60, 0, 0, 130); g2.addColorStop(0, 'rgba(255,245,170,.85)'); g2.addColorStop(1, 'rgba(255,245,170,0)'); c.fillStyle = g2; c.fill();
    c.beginPath(); c.arc(0, 0, 112, 0, TAU); c.fillStyle = '#fff'; c.fill(); denizIkon(c, 1, 104);
    for (i = 0; i < 5; i++) { var ph = (t * 0.5 + i / 5) % 1; c.globalAlpha = out * Math.sin(ph * Math.PI); yildiz(c, Math.cos(i * 1.7 + t * 0.4) * 130, Math.sin(i * 1.7 + t * 0.4) * 130, 11 + (i % 2) * 5, true); } c.globalAlpha = out;
    c.restore();
    c.restore();
  }
  function balonSprite(k) {
    var renk = ['#ff8a7a', '#ffd45c', '#7fd8b4', '#8fd3f4', '#b9a6ff', '#ffa8c8'][k % 6];
    return sprite('balon' + (k % 6), 90, 150, function (c) {
      c.strokeStyle = DK; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(45, 100); c.quadraticCurveTo(38, 124, 46, 146); c.stroke();
      c.beginPath(); c.ellipse(45, 52, 36, 46, 0, 0, TAU); dolgu(c, renk, 5);
      c.beginPath(); c.moveTo(45, 98); c.lineTo(37, 110); c.lineTo(53, 110); c.closePath(); dolgu(c, renk, 4);
      c.beginPath(); c.ellipse(32, 34, 9, 15, -0.4, 0, TAU); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill();
    });
  }
  var FLOKO = 20, FBTN = 11.5;   // büyük yeşil "ev" düğmesinin çıktığı an (sn)
  var FTUR = [0, 4, 1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];             // ada sırası → hayvan (ördek, tavşan, köstebek, penguen, martı, kuzu, kaplumbağa, kunduz, kanguru, papağan)
  var FSES = ['vak', 'tavsan', 'kostebek', 'pengu', 'cik', 'kikir', 'kaplumbaga', 'kunduz', 'kanguru', 'papagan', 'ayi', 'fok', 'ahtapot', 'kutup', 'civciv', 'sincap', 'karga', 'leylek', 'zurafa', 'tavsan'];   // 10+: ses ajanının yeni hayvan sesleri; yoksa ses() yedeğe düşer
  var FSES_YEDEK = { fok: 'kostebek', ahtapot: 'plop', kutup: 'ayi', civciv: 'cik', sincap: 'kostebek', karga: 'cik', leylek: 'cik', zurafa: 'fil' };
  function hayvanSes(ad, g) { try { if (global.SES && SES.cal && SES.cal(ad, g) === false && FSES_YEDEK[ad]) SES.cal(FSES_YEDEK[ad], g); } catch (e) {} }
  var FKOL = [[0.2, -0.4], [0.22, -0.2], [0.3, -0.42], [0.12, -0.36], [0.2, -0.32], [0.22, -0.3], [0.3, -0.1], [0.28, -0.3], [0.24, -0.5], [0.0, -0.45], [0.18, -0.4], [0.2, -0.2], [0.1, -0.4], [0.18, -0.4], [0.1, -0.4], [0.2, -0.3], [0.1, -0.38], [0.16, -0.5], [0.1, -0.35], [0.12, -0.34]];
  var PASTEL = ['#ff8a7a', '#ffd45c', '#7fd8b4', '#8fd3f4', '#b9a6ff', '#ffa8c8', '#ffb86a'];
  function ucurtma(c, x, y, rot, k1, k2, t, ph) {
    c.save(); c.translate(x, y); c.rotate(rot); c.lineJoin = 'round'; c.lineCap = 'round';
    c.strokeStyle = 'rgba(43,74,107,.45)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, 40); c.quadraticCurveTo(-24, 120, 8 + Math.sin(t * 0.8 + ph) * 12, 190); c.stroke();
    var sx = Math.sin(t * 1.4 + ph);
    c.strokeStyle = DK; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 40); c.bezierCurveTo(10 * sx, 66, -10 * sx, 96, 8 * sx, 122); c.bezierCurveTo(14 * sx, 134, -6 * sx, 142, 4 * sx, 150); c.stroke();
    [[8, 74, k2], [-6, 104, k1], [8, 134, k2]].forEach(function (b, q) { c.save(); c.translate(b[0] * (0.6 + 0.4 * sx), b[1]); c.rotate(0.25 * sx + q * 0.3); c.beginPath(); c.moveTo(0, 0); c.lineTo(11, -7); c.lineTo(11, 7); c.closePath(); dolgu(c, b[2], 2.5); c.beginPath(); c.moveTo(0, 0); c.lineTo(-11, -7); c.lineTo(-11, 7); c.closePath(); dolgu(c, b[2], 2.5); c.restore(); });
    c.beginPath(); c.moveTo(0, -46); c.lineTo(0, 40); c.lineTo(-31, -8); c.closePath(); dolgu(c, k1, 4);
    c.beginPath(); c.moveTo(0, -46); c.lineTo(31, -8); c.lineTo(0, 40); c.closePath(); dolgu(c, k2, 4);
    c.beginPath(); c.moveTo(0, -46); c.lineTo(31, -8); c.lineTo(0, 40); c.lineTo(-31, -8); c.closePath(); c.lineWidth = 4.5; c.strokeStyle = DK; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, -40); c.lineTo(0, 34); c.moveTo(-26, -8); c.lineTo(26, -8); c.stroke();
    c.restore();
  }
  function evDugme(c, x, y, r, t, pop) {
    c.save(); c.translate(x, y); var k = pop * (1 + Math.sin(t * 3) * 0.04); c.scale(k, k);
    var gl = 0.25 + 0.15 * Math.sin(t * 3); c.beginPath(); c.arc(0, 0, r * 1.28, 0, TAU); c.fillStyle = 'rgba(255,255,255,' + gl + ')'; c.fill();
    c.beginPath(); c.arc(0, 6, r, 0, TAU); c.fillStyle = 'rgba(30,90,50,.35)'; c.fill();
    c.beginPath(); c.arc(0, 0, r, 0, TAU); dolgu(c, '#4cc46a', 0); c.lineWidth = r * 0.16; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = 4; c.strokeStyle = DK; c.beginPath(); c.arc(0, 0, r + r * 0.08, 0, TAU); c.stroke();
    c.beginPath(); c.ellipse(-r * 0.3, -r * 0.5, r * 0.3, r * 0.14, -0.5, 0, TAU); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill();
    var u = r / 75; c.scale(u, u);   // ev simgesi
    rr(c, -34, -6, 68, 50, 8); dolgu(c, '#fff', 4);
    c.beginPath(); c.moveTo(-46, -4); c.lineTo(0, -46); c.lineTo(46, -4); c.closePath(); dolgu(c, '#ff8a7a', 5);
    rr(c, -11, 14, 22, 30, 8); dolgu(c, '#8fd3f4', 4);
    rr(c, 16, 8, 14, 14, 4); dolgu(c, '#ffd45c', 3);
    c.restore();
  }
  function finalHayvan(c, tur, t, el) {
    c.save(); c.scale(124, 124); canliCiz(c, tur, t);
    if (el) { var pp = FKOL[tur]; c.save(); c.translate(pp[0], pp[1]); c.rotate(-0.5 + Math.sin(t * 9) * 0.5); c.beginPath(); c.ellipse(0, -0.12, 0.07, 0.17, 0, 0, TAU); dolgu(c, PATI[tur], 0.05); c.restore(); }
    c.restore();
  }
  function finalCiz(c, t) {
    var VW = L.VW, VH = L.VH, i, k;
    if (!F) finalHazirla();
    var vs = vagonSirasi(), n = vs.length, sat = finalSatirlar(n), nr = sat.length, nrBg = L.portrait ? Math.max(2, nr) : nr, ray = finalRaylar(nrBg), rail = ray[0], rowOf = [], jOf = [];
    sat.forEach(function (cnt, r) { for (var j = 0; j < cnt; j++) { rowOf.push(r); jOf.push(j); } });
    var T = t - F.t0;
    c.drawImage(sahneArka('bitti', nrBg), 0, 0, VW, VH);
    var ga = ease((T - 0.4) / 2.6);
    if (ga > 0) { c.globalAlpha = ga; c.drawImage(sahneArka('bitti2', nrBg), 0, 0, VW, VH); c.globalAlpha = 1; }
    [[0.1, 0.3, 0.9, 10], [0.6, 0.22, 0.7, 8], [0.85, 0.4, 1.0, 12]].forEach(function (b) { var x = ((b[0] * (VW + 500) + t * b[3]) % (VW + 500)) - 330; bulut(c, x, b[1] * VH * (L.portrait ? 0.55 : 0.7), b[2], 0.9); });
    var ek1 = ARA0 + ARA * Math.max(0, sat[0] - 1) + VAGON_YARI;   // alt satır: lokomotif + ilk vagonlar; üst satırlar lokomotifin üstünden sola
    var tr = Math.min(nr === 1 ? 0.8 : L.portrait ? (nr === 2 ? 0.8 : 0.62) : (nr >= 3 ? 0.6 : 0.66), (VW - 130) / (LOKO_YARI + ek1 + 40)), uzun = (LOKO_YARI + ek1) * tr;
    var xSon = VW / 2 + uzun / 2 - LOKO_YARI * tr, xBas = -30 - LOKO_YARI * tr;
    var xL = xBas + (xSon - xBas) * ease(T / F.varis), hiz = T < F.varis ? Math.sin(Math.PI * clamp(T / F.varis, 0, 1)) : 0;
    var ang = (T < F.varis ? xL : xSon) / (36 * tr);
    if (!F.kutla && T > 0.3) { F.kutla = true; try { if (global.EFEKT && EFEKT.yap) EFEKT.yap('final', 0, 0); } catch (e) { hata('TREN final kutla', e); } ses('kazandi', 0.9); try { if (global.SES && SES.muzik) SES.muzik('final'); } catch (e2) {} try { if (global.SES && SES.soyle && TOP() >= 100) SES.soyle('final100'); } catch (e4) {} }
    if (!F.tuut && T > F.varis * 0.9) { F.tuut = true; ses('duduk', 0.8); }
    if (!F.tuut2 && T > F.varis + 1.5) { F.tuut2 = true; tootT = t; ses('duduk', 0.7); }
    if (!F.tuut3 && T > FBTN) { F.tuut3 = true; ses('duduk', 0.6); }
    var by = T > F.varis ? Math.sin(t * 1.7) * 2.2 : Math.sin(T * 9) * 1.2 * hiz;
    // uçurtmalar (yavaş süzülür)
    var kfr = [0.1, 0.27, 0.73, 0.9, 0.62], kyy = [250, 330, 300, 230, 360], kr1 = ['#ff8a7a', '#8fd3f4', '#ffd45c', '#b9a6ff', '#7fd8b4'], kr2 = ['#ffd45c', '#fff', '#ff8a7a', '#8fd3f4', '#ffa8c8'];
    var ku = ease((T - 0.8) / 2);
    for (i = 0; i < 5; i++) { if (ku <= 0) break; var kx = kfr[i] * VW + Math.sin(t * 0.45 + i * 1.9) * 34, ky = kyy[i] * (L.portrait ? 1.1 : 1) + Math.sin(t * 0.6 + i * 2.3) * 22 - (1 - ku) * 200; ucurtma(c, kx, ky, Math.sin(t * 0.7 + i) * 0.14, kr1[i], kr2[i], t, i * 1.3); }
    if (T > 1.2) {   // yumuşak yükselen balonlar
      var BR = MF.rnd(321);
      for (i = 0; i < 7; i++) {
        var bx0 = (0.06 + BR() * 0.88) * VW, bsp = 0.05 + BR() * 0.04, bph = BR(), bu2 = ((T - 1.2) * bsp + bph) % 1;
        var bxx = bx0 + Math.sin(t * 0.9 + i * 1.7) * 18, byy2 = rail - 60 - bu2 * (rail + 120), bs = 0.6 + (i % 3) * 0.12;
        c.globalAlpha = clamp((T - 1.2) / 1.5, 0, 1) * 0.95; c.drawImage(balonSprite(i), bxx - 45 * bs, byy2 - 52 * bs, 90 * bs, 150 * bs);
      }
      c.globalAlpha = 1;
    }
    F.pos = [];
    for (i = n - 1; i >= 0; i--) {
      var rw = rowOf[i], jw = jOf[i], vx = rw ? xL - ARA * jw * tr : xL - (ARA0 + ARA * jw) * tr, ry = ray[rw];
      c.save(); c.translate(vx, ry + by); c.scale(tr, tr); vagonCiz(c, vs[i], ang);
      var ai = vs[i], tur = FTUR[ai], gir = bounce(clamp((T - 0.3 - i * 0.18) / 0.7, 0, 1));
      if (gir > 0) {
        var hu = (((T + i * 0.55) % 3.1) / 0.75), hop = hu < 1 ? Math.abs(Math.sin(hu * Math.PI)) * 34 : 0, tu = F.ht[ai] != null ? (t - F.ht[ai]) / 0.9 : 2;
        if (tu >= 0 && tu < 1) hop = Math.max(hop, Math.abs(Math.sin(tu * Math.PI * 2)) * 70 * (1 - tu * 0.5));
        var sq = hu < 1 || (tu >= 0 && tu < 1) ? 1 + Math.sin((hu < 1 ? hu : tu) * Math.PI * 4) * 0.05 : 1;
        c.save(); c.translate(4, -160 - hop); c.scale(gir * sq, gir * (2 - sq)); finalHayvan(c, tur, t + i, T > F.varis * 0.5); c.restore();
        F.pos[ai] = { x: vx + 4 * tr, y: ry - (160 + 60) * tr };
      }
      c.restore();
    }
    c.save(); c.translate(xL, rail + by); c.scale(tr, tr);
    var cyc = (T % 3.2); lokoCiz(c, t, ang, T > F.varis * 0.6 && cyc < 2.3 ? 'sevin' : 'bekle', hiz > 0 ? hiz : 0.2); c.restore();
    F.pos[FLOKO] = { x: xL - 100 * tr, y: rail - 190 * tr };
    // büyük yıldız (ışınlı)
    if (T > F.varis * 0.6) {
      var u = clamp((T - F.varis * 0.6) / 1.6, 0, 1);
      var sx0 = VW / 2, sy0, skk = 1;
      if (L.portrait) { if (nr >= 3) { sy0 = nr >= 4 ? 104 : 120; skk = nr >= 4 ? 0.66 : 0.72; } else sy0 = (nrBg >= 2 ? ray[1] : ray[0] - 270) - 465; } else if (nr >= 3) { sx0 = VW - 96; sy0 = 112; skk = 0.6; } else if (nr >= 2) { sx0 = VW - 105; sy0 = 185; skk = 0.8; } else sy0 = rail - 625;
      var ks = (1 + Math.sin(t * 1.6) * 0.04) * bounce(clamp(u * 1.3, 0, 1)) * 1.1 * skk;
      c.save(); c.translate(sx0, sy0); c.globalAlpha = 0.3;
      for (i = 0; i < 12; i++) { var ra = t * 0.1 + i * TAU / 12; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 150 * ks, ra, ra + 0.14); c.closePath(); c.fillStyle = '#fff6c0'; c.fill(); }
      c.restore(); c.globalAlpha = 1;
      c.save(); c.translate(sx0, sy0); c.scale(ks, ks); c.rotate(Math.sin(t * 1.2) * 0.05); yildiz(c, 0, 0, 56, true); c.restore();
    }
    // yavaş konfeti + yıldız yağmuru (hızlı yanıp sönme yok)
    var CR = MF.rnd(555), ka = clamp((T - 0.5) / 2, 0, 1);
    if (ka > 0) for (i = 0; i < 90; i++) {
      var cx0 = CR() * VW, cs = 34 + CR() * 36, cph = CR() * 9, cc = PASTEL[i % 7], cw = 7 + CR() * 6, cy = ((T * cs + CR() * (VH + 80)) % (VH + 80)) - 40;
      var cxx = cx0 + Math.sin(t * 0.7 + cph) * 26;
      c.save(); c.globalAlpha = ka * 0.92; c.translate(cxx, cy); c.rotate(Math.sin(t * 0.5 + cph) * 1.2 + cph); c.scale(1, 0.75 + 0.25 * Math.sin(t * 0.9 + cph * 2));
      c.fillStyle = cc;
      if (i % 3 === 0) { c.beginPath(); c.arc(0, 0, cw * 0.55, 0, TAU); c.fill(); } else { rr(c, -cw / 2, -cw * 0.75, cw, cw * 1.5, 2); c.fill(); }
      c.restore();
    }
    if (T > 2) {
      var SR = MF.rnd(909), sa2 = clamp((T - 2) / 2, 0, 1);
      for (i = 0; i < 14; i++) {
        var sx2 = SR() * VW, ssp = 38 + SR() * 34, sph = SR() * 9, sr = 10 + SR() * 8, sy = ((T * ssp + SR() * (VH + 100)) % (VH + 100)) - 50;
        c.save(); c.globalAlpha = sa2 * 0.9; c.translate(sx2 + Math.sin(t * 0.5 + sph) * 22, sy); c.rotate(Math.sin(t * 0.6 + sph) * 0.35); yildiz(c, 0, 0, sr, true); c.restore();
      }
    }
    // dokunma kalpleri / yıldız serpintisi
    for (i = F.kalp.length - 1; i >= 0; i--) {
      var q = F.kalp[i], a = (t - q.t) / 1.6; if (a > 1) { F.kalp.splice(i, 1); continue; } if (a < 0) continue;
      c.save(); c.globalAlpha = Math.min(1, (1 - a) * 2); if (q.y) yildiz(c, q.x, q.y - a * 90, 14, true); else kalp(c, q.x, q.hy - a * 110, 18, q.c); c.restore();
    }
    // büyük yeşil ev düğmesi
    if (T > FBTN) {
      var dpf = Math.min(global.devicePixelRatio || 1, 2.5), yasF = Math.max(64 * dpf, (global.ARAYUZ && ARAYUZ.altYasakPx ? (+ARAYUZ.altYasakPx() || 0) : 0)) / L.s;   // alt kenar kuralı: alttaki 48 px + güvenli alan boş
      var bY0 = rail + 36, bY1 = VH - yasF - 8, bp = bounce(clamp((T - FBTN) / 0.8, 0, 1)), br = Math.max(46, Math.min(L.portrait ? 84 : 80, (bY1 - bY0) / 2));
      F.btn = { x: VW / 2, y: Math.min(bY1 - br, Math.max(bY0 + br, (bY0 + bY1) / 2)), r: br };
      evDugme(c, F.btn.x, F.btn.y, br, t, bp);
    }
  }

  // ---------------------------------------------------------------- ana çizim
  TREN.ciz = function (ctx, W, H, ekran) {
    try {
      var t = sa();
      if (sonParam !== ekran) {
        sonParam = ekran;
        if (ic !== ekran) { oncekiIc = ic; ic = ekran; if (ekran === 'harita') haritaHazirla(); else if (ekran === 'bitti') finalHazirla(); }
      }
      if (sonCizim && t - sonCizim > 0.6 && ic === 'harita') { oncekiIc = ''; haritaHazirla(); }   // oyundan geri dönüş
      sonCizim = t;
      duzen(W, H);
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(L.s, L.s);
      var f = gecGuncelle(t);
      if (ic === 'harita') haritaCiz(ctx, t); else if (ic === 'bitti') finalCiz(ctx, t); else baslikCiz(ctx, t);
      ctx.restore();
      if (global.EFEKT && EFEKT.cizEkran && (ic === 'bitti' || ic === 'harita')) { try { EFEKT.cizEkran(ctx, W, H, t); } catch (e) { hata('TREN cizEkran', e); } }
      if (f > 0) { ctx.save(); ctx.globalAlpha = f; ctx.fillStyle = '#fff6df'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    } catch (e) { hata('TREN.ciz', e); try { ctx.restore(); } catch (x) {} }
  };

  // ---------------------------------------------------------------- dokunma
  function hedefBul(x, y) {
    if (!L) return null;
    var p = { x: x / L.s, y: y / L.s };
    if (ic === 'baslik') {
      for (var hi = 0; hi < HL.l.length; hi++) { var hq = HL.l[hi]; if (Math.abs(p.x - hq.x) < HL.fs * 0.5 && Math.abs(p.y - hq.y) < HL.fs * 0.55) return { hedef: 'harf', k: hq.k }; }
      return { hedef: 'oynat' };
    }
    if (ic === 'bitti') return { hedef: 'bitti', px: p.x, py: p.y };
    if (ic !== 'harita' || !D.hazir || G || DG) return null;
    if (AK) return AK.git ? null : { hedef: 'ara' };
    if (D.kopru) return null;
    var k;
    if (L.ok && Math.hypot(p.x - L.ok.x, p.y - L.ok.y) < L.ok.r * 1.25) return { hedef: 'deniz', d: L.ok.d };
    if (D.panelHedef === 1 && D.panelP > 0.7) {
      for (k = 0; k < 5; k++) { var q = L.kartKonum[k]; if (q && p.x >= q.x - 8 && p.x <= q.x + q.s + 8 && p.y >= q.y - 8 && p.y <= q.y + q.s + 8) return { hedef: 'kart', k: k + 1 }; }
    }
    var en = -1, ed = 1e9;
    for (var i = 0; i < L.n; i++) { var d = Math.hypot(p.x - L.isl[i].ix, p.y - (L.isl[i].iy + 4)); if (d < L.R * 1.4 && d < ed) { ed = d; en = i; } }
    if (en >= 0) return { hedef: 'ada', i: L.b0 + en };
    if (L.loko && Math.hypot(p.x - L.loko.x, p.y - L.loko.y) < L.loko.r) return { hedef: 'loko' };
    return null;
  }
  function finalDokun(px, py, t) {   // kutlama sırasında dokunma: hayvan zıplar, ses çıkarır, kalp uçar
    var en = -1, ed = 1e9, i;
    for (i = 0; i <= FLOKO; i++) { var q = F.pos && F.pos[i]; if (!q) continue; var d = Math.hypot(px - q.x, py - q.y); if (d < ed) { ed = d; en = i; } }
    if (en >= 0 && ed < 170) {
      var q2 = F.pos[en];
      if (en === FLOKO) { tootT = t; ses('duduk', 0.8); try { if (global.FEZA && FEZA.dokunuldu) FEZA.dokunuldu(); } catch (e) {} }
      else { F.ht[en] = t; hayvanSes(FSES[en], 0.7); }
      for (i = 0; i < 3; i++) F.kalp.push({ x: q2.x + (i - 1) * 26, hy: q2.y - 20, t: t + i * 0.12, c: ['#ff6f91', '#ff8fb1', '#ff5d7a'][i] });
    } else { ses('tik', 0.5); F.kalp.push({ x: px, y: py, t: t }); F.kalp.push({ x: px + 24, y: py - 10, t: t + 0.1 }); }
  }
  function eylem(h) {
    if (!h) return null;
    var t = sa(); if (t - sonEylem < 0.25) return null; sonEylem = t;
    if (h.hedef === 'harf') { HZ[h.k] = t; ses('tik', 0.6); return null; }
    if (h.hedef === 'oynat') { ses('duduk', 0.8); gec('harita'); return 'harita'; }
    if (h.hedef === 'bitti') {
      if (!F) return null; var T = t - F.t0;
      if (T > FBTN + 0.5) { ses('duduk', 0.8); gec('harita'); return 'harita'; }
      if (T > 0.8) finalDokun(h.px, h.py, t);
      return null;
    }
    if (h.hedef === 'ara') { if (AK && !AK.git && t - AK.t0 > 2.6) { AK.git = true; AK.gitT = t; ses('tik', 0.5); } return null; }
    if (h.hedef === 'deniz') { ses('tik', 0.6); denizGec(h.d, denizSecimi(h.d), false, t); return null; }
    if (h.hedef === 'ada') { ses('tik', 0.5); HOP[h.i] = t; trenGit(h.i, t); return null; }
    if (h.hedef === 'loko') { tootT = t; HAL.push(t, t + 0.25, t + 0.5, t + 0.75); D.pozT = t; ses('duduk', 0.9); return null; }
    if (h.hedef === 'kart') { ses('tik', 0.6); sonAda = D.sel; try { if (global.OYUN && OYUN.basla) OYUN.basla(D.sel * 5 + h.k); } catch (e) { hata('TREN basla', e); } return 'bolum'; }
    return null;
  }
  TREN.dokun = function (tur, x, y) {
    try {
      if (!L) return null;
      if (tur === 'bas') { var h = hedefBul(x, y); bas = h ? Object.assign({ x: x, y: y, t: sa() }, h) : null; return null; }
      if (tur === 'surukle') { if (bas && Math.hypot(x - bas.x, y - bas.y) > 40) bas = null; return null; }
      if (tur === 'tik') { var r = eylem(hedefBul(x, y)); bas = null; return r; }
      if (tur === 'birak') { var b = bas; bas = null; if (b && Math.hypot(x - b.x, y - b.y) < 40 && sa() - b.t < 0.9) return eylem(hedefBul(x, y)); return null; }
    } catch (e) { hata('TREN.dokun', e); }
    return null;
  };

  // ---------------------------------------------------------------- genel arayüz
  TREN.bolumBitti = function (no) {
    try {
      if (ic === 'baslik') ic = 'bolum';   // doğrudan bölümden açıldıysa başlıktan gelmiş sayılmaz
      no = +no; var kz = kazanilan(), yeni = kz.indexOf(no) < 0;
      if (no >= 1 && no <= TOP() && yeni) { kz.push(no); MF.yaz('kazanilan', kz); }
      bekleyen = { no: no, yeni: yeni };
      if (hepsiBitti(kz) && !finalGorulduMu()) return 'final';
      if (adaTamam(adaOf(no), kz)) { var g = MF.oku('vagonGorulen', 0); if (typeof g !== 'number') g = 0; if (vagonSirasi(kz).length > g) return 'vagon'; }
      return 'bolum';
    } catch (e) { hata('TREN.bolumBitti', e); return 'bolum'; }
  };
  TREN.harita = function () { try { bas = null; G = null; oncekiIc = ic === 'baslik' ? 'baslik' : ''; ic = 'harita'; sonParam = 'harita'; haritaHazirla(); } catch (e) { hata('TREN.harita', e); } };
  TREN.baslik = function () { ic = 'baslik'; sonParam = 'baslik'; G = null; };
  TREN.final = function () { ic = 'bitti'; sonParam = 'bitti'; G = null; finalHazirla(); };
  TREN.ekran = function () { return ic; };
  TREN.kazanilan = kazanilan;
  TREN.sirada = function () { return sirada(); };
  TREN.vagonSayisi = function () { return vagonSirasi().length; };
  TREN.sonrakiNo = function (no) { var kz = kazanilan(), n; for (n = no + 1; n <= TOP(); n++) if (kz.indexOf(n) < 0) return n; for (n = 1; n < no; n++) if (kz.indexOf(n) < 0) return n; return 0; };
  TREN.secAda = function (ai) { try { if (D.hazir) trenGit(clamp(ai, 0, NA() - 1), sa()); } catch (e) { hata('TREN.secAda', e); } };
  TREN.denizDegis = function (d) { try { if (D.hazir) denizGec(clamp(d, 0, denizSay() - 1), denizSecimi(clamp(d, 0, denizSay() - 1)), false, sa()); } catch (e) { hata('TREN.denizDegis', e); } };
  TREN.deniz = function () { return deniz; };
  TREN.araBekliyor = function () { return araBekliyor(); };
  TREN.bilgi = function () { return { ekran: ic, onc: oncekiIc, deniz: deniz, ara: !!AK, dalga: !!DG, kopru: !!D.kopru, ok: L && L.ok ? [Math.round(L.ok.x * L.s), Math.round(L.ok.y * L.s), Math.round(L.ok.r * L.s)] : null, vg: !!D.vagon, sel: D.sel, s: D.s, hareket: !!D.hareket, panel: D.panelP, vagon: D.gor, adaR: L ? Math.round(L.R * 1.4 * L.s) : 0, panel: L ? [Math.round(L.panel.x * L.s), Math.round(L.panel.y * L.s), Math.round(L.panel.w * L.s), Math.round(L.panel.h * L.s)] : null, ada: L ? L.isl.map(function (a) { return [Math.round(a.ix * L.s), Math.round(a.iy * L.s)]; }) : null, kart: L ? L.kartKonum.map(function (k) { return k && [Math.round((k.x + k.s / 2) * L.s), Math.round((k.y + k.s / 2) * L.s)]; }) : null }; };
})(window);
