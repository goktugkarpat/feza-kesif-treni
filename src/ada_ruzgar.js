/* Feza'nın Keşif Treni — Rüzgâr Tepesi (sira 6, bölüm 26–30). Sözleşme: SPEC.md §3
   Kural: rüzgâr hafif şeyleri uçurur, ağırları uçuramaz; büyük yelken çok iter; paraşüt yavaş indirir.
   26 Pervane (hafifleri sepete uçur)   27 Yelken (arabayı tepeye çıkar)   28 Paraşüt (yumurtaları yuvaya indir)
   29 Yel değirmeni (un çuvalını kaldır)   30 BÜYÜK FİNAL (göl + terazi + rüzgâr: uçurtmanın 3 parçası) */
(function () {
  'use strict';
  var W = 1600, H = 1000, YER = 900, KON = '#2b4a6b', PI = Math.PI, TAU = PI * 2;

  function hata(k, e) { try { MF.hata('ruzgar.' + k, e); } catch (x) {} }
  function sar(k, f) { return function () { try { return f.apply(this, arguments); } catch (e) { hata(k, e); } }; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function es(t) { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function hh(i) { var s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
  function fxe(tur, x, y, o) { try { if (window.EFEKT) { var f = EFEKT.patlat || EFEKT.yap; if (f) f.call(EFEKT, tur, x, y, o); } } catch (e) {} }
  function ses(O, ad, g) { try { O.ses(ad, g); } catch (e) {} }

  // ------------------------------------------------------------------ çizim araçları
  function yuv(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function dolu(c, renk, lw) { c.fillStyle = renk; c.fill(); c.lineWidth = lw || 4; c.strokeStyle = KON; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
  function daire(c, x, y, r, renk, lw) { c.beginPath(); c.arc(x, y, r, 0, TAU); dolu(c, renk, lw); }
  function elips(c, x, y, rx, ry, rot, renk, lw) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); dolu(c, renk, lw); }
  function parla(c, x, y, rx, ry, rot, a) { c.save(); c.fillStyle = 'rgba(255,255,255,' + (a == null ? 0.6 : a) + ')'; c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); c.fill(); c.restore(); }
  function gol(c, x, y, rx, ry, a) { c.save(); c.fillStyle = 'rgba(43,110,70,' + a + ')'; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); c.restore(); }

  function bulut(c, x, y, s, a) {
    c.save(); c.globalAlpha = a == null ? 0.95 : a; c.fillStyle = '#ffffff';
    c.beginPath(); c.arc(x, y, 34 * s, 0, TAU); c.arc(x + 38 * s, y - 14 * s, 42 * s, 0, TAU); c.arc(x + 84 * s, y, 36 * s, 0, TAU);
    c.arc(x + 40 * s, y + 10 * s, 36 * s, 0, TAU); c.fill();
    c.globalAlpha = 0.35 * (a == null ? 1 : a); c.fillStyle = '#bfe0f5'; c.beginPath(); c.ellipse(x + 42 * s, y + 30 * s, 62 * s, 12 * s, 0, 0, TAU); c.fill();
    c.restore();
  }

  function ucurtma(c, x, y, s, rot, c1, c2, t, i) {
    c.save(); c.translate(x, y); c.rotate(rot);
    // kuyruk
    c.beginPath(); c.moveTo(0, 46 * s);
    for (var k = 1; k <= 6; k++) c.lineTo(Math.sin(t * 1.1 + i + k * 0.9) * 12 * s, (46 + k * 20) * s);
    c.lineWidth = 2 * s; c.strokeStyle = 'rgba(43,74,107,.7)'; c.stroke();
    for (k = 1; k <= 5; k++) { var bx = Math.sin(t * 1.1 + i + k * 0.9) * 12 * s, by = (46 + k * 20) * s; c.fillStyle = k % 2 ? c1 : c2; c.beginPath(); c.moveTo(bx - 9 * s, by - 6 * s); c.lineTo(bx + 9 * s, by + 6 * s); c.lineTo(bx + 9 * s, by - 6 * s); c.lineTo(bx - 9 * s, by + 6 * s); c.closePath(); c.fill(); }
    c.beginPath(); c.moveTo(0, -52 * s); c.lineTo(36 * s, -6 * s); c.lineTo(0, 48 * s); c.lineTo(-36 * s, -6 * s); c.closePath();
    c.fillStyle = c1; c.fill(); c.lineWidth = 3 * s; c.strokeStyle = KON; c.lineJoin = 'round'; c.stroke();
    c.beginPath(); c.moveTo(0, -52 * s); c.lineTo(36 * s, -6 * s); c.lineTo(0, -6 * s); c.closePath(); c.fillStyle = c2; c.fill();
    c.beginPath(); c.moveTo(-36 * s, -6 * s); c.lineTo(0, 48 * s); c.lineTo(0, -6 * s); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(0, -52 * s); c.lineTo(0, 48 * s); c.moveTo(-36 * s, -6 * s); c.lineTo(36 * s, -6 * s); c.lineWidth = 2 * s; c.strokeStyle = KON; c.stroke();
    c.restore();
  }

  // ------------------------------------------------------------------ pervane (fan)
  function cizPervane(c, x, y, s, ang, spin, direk) {
    c.save();
    if (direk !== false && y < YER - 40) {
      var pw = s * 0.2;
      yuv(c, x - pw / 2, y, pw, YER - y, pw * 0.3); dolu(c, '#b9a6ff', 4);
      c.fillStyle = 'rgba(43,74,107,.18)'; c.fillRect(x - pw / 2 + 2, y + 6, pw * 0.3, YER - y - 8);
    }
    if (direk !== false) {   // taban
      yuv(c, x - s * 0.55, YER - 16, s * 1.1, 22, 9); dolu(c, '#8b78e6', 4);
    }
    c.translate(x, y);
    if (spin > 0.2) { c.beginPath(); c.arc(0, 0, s, 0, TAU); c.fillStyle = 'rgba(255,255,255,' + Math.min(0.28, 0.1 * spin) + ')'; c.fill(); }
    c.rotate(ang);
    var cols = ['#ff7a59', '#ffd23f', '#4cc3f0', '#7bd35c'];
    for (var i = 0; i < 4; i++) {
      c.save(); c.rotate(i * PI / 2);
      c.beginPath(); c.moveTo(s * 0.12, -s * 0.05);
      c.bezierCurveTo(s * 0.35, -s * 0.38, s * 0.85, -s * 0.38, s * 0.95, -s * 0.06);
      c.bezierCurveTo(s * 0.9, s * 0.2, s * 0.45, s * 0.2, s * 0.12, s * 0.08); c.closePath();
      dolu(c, cols[i], Math.max(2.5, s * 0.05));
      parla(c, s * 0.5, -s * 0.15, s * 0.22, s * 0.05, -0.15, 0.5);
      c.restore();
    }
    daire(c, 0, 0, s * 0.17, '#f4e2b8', Math.max(2.5, s * 0.05)); parla(c, -s * 0.05, -s * 0.06, s * 0.05, s * 0.035, 0, 0.8);
    c.restore();
  }

  // rüzgâr çizgileri (süzülen yumuşak çizgiler)
  function yumusakIsin(c, x, yo, w, yari, a) {   // keskin köşesiz, kenarları sönen yumuşak oval ışın
    c.save(); c.translate(x + w / 2, yo); c.scale(w / 2, yari * 1.05);
    var g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(255,255,255,' + a + ')'); g.addColorStop(0.6, 'rgba(255,255,255,' + a * 0.7 + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore();
  }
  function ruzgarCiz(c, x, y, w, h, t, tohum, n, alfa) {
    c.save(); c.lineCap = 'round'; c.lineWidth = 5;
    for (var i = 0; i < n; i++) {
      var p = (t * (0.32 + hh(i + tohum) * 0.2) + hh(i * 3 + tohum)) % 1;
      var xs = x + p * (w + 120) - 60, ys = y + (0.06 + hh(i * 7 + tohum + 5) * 0.88) * h + Math.sin(t * 2 + i) * 6;
      var L = 70 + hh(i + 9) * 70, a = Math.sin(p * PI) * alfa;
      if (a <= 0.01) continue;
      c.strokeStyle = 'rgba(255,255,255,' + a + ')';
      c.beginPath(); c.moveTo(xs, ys); c.bezierCurveTo(xs + L * 0.4, ys - 8, xs + L * 0.7, ys + 8, xs + L, ys - 2);
      c.bezierCurveTo(xs + L + 14, ys - 6, xs + L + 18, ys - 22, xs + L + 4, ys - 22); c.stroke();
    }
    c.restore();
  }

  function degirmen(c, x, hy, taban, ang, s, boya, yerli) {   // yel değirmeni; (x, hy) = kanat merkezi
    var kul = taban - (hy + 30);
    c.save();
    // kule
    c.beginPath(); c.moveTo(x - 66 * s, taban); c.lineTo(x - 42 * s, hy + 30); c.lineTo(x + 42 * s, hy + 30); c.lineTo(x + 66 * s, taban); c.closePath();
    dolu(c, boya ? '#f3dcb0' : '#f0e2c8', 4);
    c.save(); c.clip(); c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 3;
    for (var k = 1; k < 6; k++) { var yy = hy + 30 + kul * k / 6; c.beginPath(); c.moveTo(x - 80 * s, yy); c.lineTo(x + 80 * s, yy); c.stroke(); }
    c.restore();
    // çatı
    c.beginPath(); c.moveTo(x - 54 * s, hy + 34); c.quadraticCurveTo(x, hy - 78 * s, x + 54 * s, hy + 34); c.closePath(); dolu(c, '#d9503f', 4);
    parla(c, x - 18 * s, hy - 12 * s, 14 * s, 6 * s, -0.7, 0.45);
    // kapı
    c.beginPath(); c.moveTo(x - 20 * s, taban); c.lineTo(x - 20 * s, taban - 40 * s); c.quadraticCurveTo(x, taban - 66 * s, x + 20 * s, taban - 40 * s); c.lineTo(x + 20 * s, taban); c.closePath(); dolu(c, '#8b78e6', 3.5);
    c.restore();
    // kanatlar
    c.save(); c.translate(x, hy); c.rotate(ang);
    for (var i = 0; i < 4; i++) {
      c.save(); c.rotate(i * PI / 2);
      c.fillStyle = '#a794f5'; yuv(c, -5 * s, -120 * s, 10 * s, 120 * s, 4); dolu(c, '#a794f5', 3.5);
      yuv(c, 6 * s, -118 * s, 44 * s, 70 * s, 5); dolu(c, '#fff8e8', 3.5);
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2;
      for (var q = 1; q < 4; q++) { c.beginPath(); c.moveTo(6 * s, (-118 + q * 17.5) * s); c.lineTo(50 * s, (-118 + q * 17.5) * s); c.stroke(); }
      c.restore();
    }
    daire(c, 0, 0, 15 * s, '#7566d8', 4); parla(c, -4 * s, -4 * s, 4 * s, 3 * s, 0, 0.7);
    c.restore();
  }

  function cuval(c, x, y, s, rot) {
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(s, s);
    c.beginPath(); c.moveTo(-18, -34); c.bezierCurveTo(-50, -20, -52, 30, -30, 36); c.lineTo(30, 36); c.bezierCurveTo(52, 30, 50, -20, 18, -34); c.closePath(); dolu(c, '#f4ead2', 4);
    c.beginPath(); c.moveTo(-18, -34); c.quadraticCurveTo(-28, -50, -8, -46); c.quadraticCurveTo(0, -54, 8, -46); c.quadraticCurveTo(28, -50, 18, -34); c.closePath(); dolu(c, '#f4ead2', 4);
    c.strokeStyle = '#c0392b'; c.lineWidth = 5; c.beginPath(); c.moveTo(-17, -34); c.quadraticCurveTo(0, -27, 17, -34); c.stroke();
    daire(c, 0, 8, 13, '#ffd23f', 3); c.fillStyle = KON; c.beginPath(); c.arc(-4, 6, 1.8, 0, TAU); c.arc(4, 6, 1.8, 0, TAU); c.fill();
    c.strokeStyle = KON; c.lineWidth = 2; c.beginPath(); c.arc(0, 9, 5, 0.2, PI - 0.2); c.stroke();
    parla(c, -28, -4, 5, 12, 0.3, 0.5);
    c.restore();
  }

  function yumurta(c, x, y, rot, s, ton) {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
    c.beginPath(); c.moveTo(0, -42); c.bezierCurveTo(34, -40, 38, 30, 0, 40); c.bezierCurveTo(-38, 30, -34, -40, 0, -42); c.closePath();
    dolu(c, ton || '#fff1cf', 4);
    c.fillStyle = 'rgba(240,160,90,.5)'; c.beginPath(); c.arc(-14, 8, 5, 0, TAU); c.arc(12, 16, 4, 0, TAU); c.arc(8, -14, 3.5, 0, TAU); c.fill();
    c.fillStyle = KON; c.beginPath(); c.arc(-9, -2, 2.8, 0, TAU); c.arc(9, -2, 2.8, 0, TAU); c.fill();
    c.strokeStyle = KON; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.arc(0, 4, 6, 0.25, PI - 0.25); c.stroke();
    c.fillStyle = 'rgba(255,120,110,.45)'; c.beginPath(); c.arc(-17, 6, 4.5, 0, TAU); c.arc(17, 6, 4.5, 0, TAU); c.fill();
    parla(c, -15, -22, 5, 11, 0.4, 0.65);
    c.restore();
  }

  function parasut(c, x, y, a, sal, olcek) {   // (x,y): yumurta merkezi üstü; a: açıklık 0..1
    if (a <= 0.02) return;
    var s = olcek || 1, R = 80 * s * (0.35 + 0.65 * a), top = y - (44 + 120 * a) * s;
    c.save();
    c.strokeStyle = 'rgba(43,74,107,.8)'; c.lineWidth = 2.4 * s; c.lineCap = 'round';
    var cx = x + sal * 18 * s;
    for (var i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(x + i * 6 * s, y - 36 * s); c.lineTo(cx + i * R * 0.42, top + 8 * s * a); c.stroke(); }
    c.translate(cx, top); c.rotate(sal * 0.1);
    var cols = ['#ff7a59', '#fffaf0', '#ff7a59', '#fffaf0', '#ff7a59'];
    for (i = 0; i < 5; i++) {
      var x0 = -R + i * (2 * R / 5), x1 = x0 + 2 * R / 5;
      c.beginPath(); c.moveTo(x0, 0); c.quadraticCurveTo((x0 + x1) / 2, -R * 0.5 * (0.5 + 0.5 * a) - R * 0.12, x1, 0);
      c.quadraticCurveTo((x0 + x1) / 2, 14 * s, x0, 0); c.closePath(); dolu(c, cols[i], 3 * s);
    }
    c.beginPath(); c.ellipse(0, -R * 0.26, R, R * 0.4, 0, PI, TAU); c.lineWidth = 3.4 * s; c.strokeStyle = KON; c.stroke();
    parla(c, -R * 0.4, -R * 0.3, R * 0.2, R * 0.06, -0.3, 0.45);
    c.restore();
  }

  function kus(c, x, y, s, yon, renk, ziplama) {
    c.save(); c.translate(x, y - (ziplama || 0)); c.scale(s * yon, s);
    elips(c, 0, 0, 34, 28, 0, renk || '#5db7e8', 3.5);
    elips(c, -4, 10, 20, 14, 0, '#fff4d6', 0);
    c.beginPath(); c.moveTo(-32, -2); c.lineTo(-52, -10); c.lineTo(-34, -18); c.closePath(); dolu(c, '#ffa726', 3);
    daire(c, -14, -8, 8, '#fff', 2.6); c.fillStyle = KON; c.beginPath(); c.arc(-16, -8, 3.4, 0, TAU); c.fill();
    elips(c, 12, 0, 16, 11, -0.4, '#3c9bd0', 3);
    c.strokeStyle = KON; c.lineWidth = 3; c.beginPath(); c.moveTo(-6, 28); c.lineTo(-6, 38); c.moveTo(8, 28); c.lineTo(8, 38); c.stroke();
    c.restore();
  }

  // eşya çizimi (katalog varsa katalogdan)
  function esyaCiz(c, tip, x, y, s, rot) {
    if (window.ESYA && ESYA.TIPLER && ESYA.TIPLER[tip] && ESYA.cizTip) { ESYA.cizTip(c, tip, x, y, rot || 0, s || 1); return; }
    daire(c, x, y, 24 * (s || 1), '#aaa', 3);
  }


  // kalın, renkli, yanıp sönmeyen hedef çerçevesi (mevcut yol üzerine)
  function kalinCerceve(c, renk) {
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = 'rgba(255,255,255,.38)'; c.fill();
    c.setLineDash([]); c.lineWidth = 20; c.strokeStyle = 'rgba(255,255,255,.98)'; c.stroke();
    c.setLineDash([20, 12]); c.lineWidth = 11; c.strokeStyle = renk; c.stroke();
    c.restore();
  }
  // tepe/çimen dokusu: geçerli yol clip edilmiş olmalı
  function cimDoku(c, x0, y0, x1, y1, tohum) {
    c.save();
    c.fillStyle = 'rgba(255,255,255,.07)';
    for (var b = 0, xx = x0 - 200; xx < x1; xx += 130, b++) { if (b % 2) continue; c.beginPath(); c.moveTo(xx, y0); c.lineTo(xx + 70, y0); c.lineTo(xx + 70 - 160, y1); c.lineTo(xx - 160, y1); c.closePath(); c.fill(); }
    c.strokeStyle = 'rgba(47,125,48,.38)'; c.lineWidth = 3.2; c.lineCap = 'round'; c.beginPath();
    var i = 0;
    for (var y = y0 + 26; y < Math.min(y1, 1130); y += 62) {
      for (var x = x0 + ((i % 2) * 26); x < x1; x += 84, i++) {
        var fx = x + (hh(i * 3 + tohum) - 0.5) * 30, fy = y + (hh(i * 5 + tohum + 2) - 0.5) * 16, hg = 11 + hh(i + tohum) * 8;
        c.moveTo(fx - 7, fy + 4); c.lineTo(fx - 4, fy - hg * 0.8); c.moveTo(fx, fy + 5); c.lineTo(fx, fy - hg); c.moveTo(fx + 7, fy + 4); c.lineTo(fx + 4, fy - hg * 0.8);
      }
      i += 7;
    }
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,.55)';
    for (var q = 0; q < 26; q++) { var qx = x0 + hh(q * 11 + tohum) * (x1 - x0), qy = y0 + 20 + hh(q * 7 + tohum + 1) * Math.min(y1 - y0 - 40, 480); c.beginPath(); c.arc(qx, qy, 4, 0, TAU); c.fill(); c.fillStyle = q % 3 ? 'rgba(255,255,255,.6)' : 'rgba(255,225,90,.8)'; }
    c.restore();
  }
  // oturan tombul tavşan (ayak ortası x,y); sev: 0..1 zıplama
  function tavsanOturan(c, x, y, s, sev, t) {
    var z = sev > 0 ? Math.abs(Math.sin(t * 8)) * 34 : 0;
    c.save(); c.translate(x, y - z); c.scale(s, s);
    c.fillStyle = 'rgba(43,74,107,.16)'; c.beginPath(); c.ellipse(0, z + 3, 38, 9, 0, 0, TAU); c.fill();
    var ew = Math.sin(t * 2.2) * 0.06 + (sev > 0 ? Math.sin(t * 12) * 0.12 : 0);
    elips(c, -14, -128, 10, 30, -0.12 + ew, '#fff7ea', 3.6); elips(c, -14, -126, 4.5, 20, -0.12 + ew, '#ffb3c0', 0);
    elips(c, 14, -128, 10, 30, 0.12 - ew, '#fff7ea', 3.6); elips(c, 14, -126, 4.5, 20, 0.12 - ew, '#ffb3c0', 0);
    elips(c, 0, -34, 38, 34, 0, '#fff7ea', 3.6); elips(c, 0, -24, 22, 22, 0, '#ffe3ea', 0);
    daire(c, 36, -22, 11, '#ffffff', 3);
    elips(c, 0, -84, 34, 30, 0, '#fff7ea', 3.6); parla(c, -12, -98, 10, 6, -0.5, 0.7);
    [-1, 1].forEach(function (u) { daire(c, u * 13, -86, 7.5, '#fff', 2.6); c.fillStyle = KON; c.beginPath(); c.arc(u * 13 + 1, -85, 3.6, 0, TAU); c.fill(); });
    c.fillStyle = '#ff8a9a'; c.beginPath(); c.arc(0, -75, 4.6, 0, TAU); c.fill();
    c.strokeStyle = KON; c.lineWidth = 2.8; c.beginPath(); c.arc(0, -72, sev > 0 ? 9 : 6, 0.2, PI - 0.2); c.stroke();
    c.fillStyle = 'rgba(255,122,138,.5)'; [-1, 1].forEach(function (u) { c.beginPath(); c.ellipse(u * 24, -72, 6, 4, 0, 0, TAU); c.fill(); });
    elips(c, -18, 0, 15, 8, 0, '#fff7ea', 3); elips(c, 18, 0, 15, 8, 0, '#fff7ea', 3);
    c.restore();
  }
  function oyuncakPervane(c, x, y, s, ang) {
    c.save();
    yuv(c, x - 4 * s, y - 120 * s, 8 * s, 120 * s, 3); dolu(c, '#b9a6ff', 3);
    cizPervane(c, x, y - 124 * s, 40 * s, ang, 0, false);
    c.restore();
  }

  // ---- dokun-sevin: arka plandaki sevimli dostlar (oyunu etkilemez)
  var SURD = {   // tek, sakin dost; hedeften uzakta, sahnenin sol alt köşesinde
    1: [{ k: 'dost', di: 1, x: 410, y: 982, s: 0.62 }],
    2: [{ k: 'dost', di: 0, x: 410, y: 982, s: 0.62 }],
    3: [{ k: 'dost', di: 2, x: 410, y: 982, s: 0.62 }],
    4: [{ k: 'dost', di: 3, x: 480, y: 982, s: 0.62 }],
    5: [{ k: 'dost', di: 5, x: 1490, y: 982, s: 0.62 }]
  };
  function surKur(no) { return (SURD[no] || []).map(function (q) { return { k: q.k, di: q.di, x: q.x, y: q.y, s: q.s, t0: -99, baz: 0 }; }); }
  function surCiz(d, c, t) {
    if (!d || !d.sur) return;
    d.sur.forEach(function (q, i) {
      var e = t - q.t0;
      if (q.k === 'dost') dost(c, q.x, q.y, q.s, DOSTLAR[q.di], t, -q.t0 * 5.2, e < 2.0 ? 1 : 0);
      else { var ek = q.baz + (q.t0 > 0 ? 21.6 * (1 - Math.exp(-e / 1.2)) : 0); oyuncakPervane(c, q.x, q.y, q.s, t * 0.9 + i + ek); }
    });
  }
  function surTik(d, x, y, O) {
    if (!d || !d.sur) return false;
    for (var i = 0; i < d.sur.length; i++) {
      var q = d.sur[i], cy = q.k === 'dost' ? q.y - 60 * q.s : q.y - 100 * q.s;
      if (Math.hypot(x - q.x, y - cy) < 95) {
        var t = d.t;
        if (q.k === 'pv') q.baz += q.t0 > 0 ? 21.6 * (1 - Math.exp(-(t - q.t0) / 1.2)) : 0;
        q.t0 = t + 0.0001;
        ses(O, q.k === 'dost' ? (({ ordek: 'vak', tavsan: 'tavsan', ayi: 'ayi', penguen: 'pengu', kurbaga: 'vrak', fil: 'fil' })[DOSTLAR[q.di].tur] || 'sicrama') : 'tik', 0.7);
        fxe('kalp', q.x, cy - 40, { adet: 3 }); fxe('tepe', q.x, cy, { yon: 1 });
        return true;
      }
    }
    return false;
  }

  // ------------------------------------------------------------------ arka plan
  var BG = { cv: null, key: '' };
  function arkaPlanYap(c, w, h, K) {
    var s = K.s, xa = -K.ox / s - 40, xb = (w - K.ox) / s + 40, ya = -K.oy / s - 40, yb = (h - K.oy) / s + 40;
    var g = c.createLinearGradient(0, 0, 0, K.oy + YER * s);
    g.addColorStop(0, '#6fc3f2'); g.addColorStop(0.55, '#a8dcf8'); g.addColorStop(1, '#e3f6fd');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.save(); c.setTransform(s, 0, 0, s, K.ox, K.oy);
    // güneş
    var sg = c.createRadialGradient(1290, 150, 10, 1290, 150, 150); sg.addColorStop(0, 'rgba(255,248,190,1)'); sg.addColorStop(0.35, 'rgba(255,240,160,.5)'); sg.addColorStop(1, 'rgba(255,240,160,0)');
    c.fillStyle = sg; c.beginPath(); c.arc(1290, 150, 150, 0, TAU); c.fill();
    c.fillStyle = '#fff3a8'; c.beginPath(); c.arc(1290, 150, 52, 0, TAU); c.fill();
    // uzak tepeler
    function tepe(base, amp, f, ph, c1, c2, alfa) {
      var gg = c.createLinearGradient(0, base - amp, 0, YER + 20); gg.addColorStop(0, c1); gg.addColorStop(1, c2);
      c.globalAlpha = alfa; c.fillStyle = gg; c.beginPath(); c.moveTo(xa, yb);
      for (var x = xa; x <= xb; x += 20) c.lineTo(x, base - amp * (0.5 + 0.5 * Math.sin(x * f + ph)) - amp * 0.35 * Math.sin(x * f * 2.3 + ph * 2));
      c.lineTo(xb, yb); c.closePath(); c.fill(); c.globalAlpha = 1;
    }
    tepe(640, 120, 0.0042, 1.0, '#cfe9dc', '#b8dfc8', 1);
    // uzak yel değirmenleri (soluk)
    [[430, 700, 0.5], [1180, 715, 0.42], [1830, 690, 0.7], [-230, 700, 0.6]].forEach(function (d) {
      c.globalAlpha = 0.55; var t = d[2];
      c.beginPath(); c.moveTo(d[0] - 40 * t, d[1]); c.lineTo(d[0] - 26 * t, d[1] - 150 * t); c.lineTo(d[0] + 26 * t, d[1] - 150 * t); c.lineTo(d[0] + 40 * t, d[1]); c.closePath();
      c.fillStyle = '#e9efe6'; c.fill(); c.beginPath(); c.moveTo(d[0] - 34 * t, d[1] - 146 * t); c.quadraticCurveTo(d[0], d[1] - 230 * t, d[0] + 34 * t, d[1] - 146 * t); c.closePath(); c.fillStyle = '#e6a8a0'; c.fill();
      c.globalAlpha = 1;
    });
    tepe(760, 90, 0.0058, 2.4, '#a9dc90', '#8fcf78', 1);
    tepe(840, 60, 0.0085, 4.1, '#8fd36e', '#73c25a', 1);
    // orta tepelerde yumuşak ışık, çalılar ve uzak çit
    c.fillStyle = 'rgba(255,255,255,.10)'; c.beginPath(); c.ellipse(300, 800, 260, 26, 0, 0, TAU); c.ellipse(1250, 812, 300, 28, 0, 0, TAU); c.fill();
    [[150, 836, 1.0], [215, 842, 0.8], [1330, 834, 1.1]].forEach(function (b) {
      c.fillStyle = '#6cbf55'; c.beginPath(); c.arc(b[0], b[1], 34 * b[2], PI, TAU); c.arc(b[0] + 36 * b[2], b[1], 28 * b[2], PI, TAU); c.arc(b[0] - 34 * b[2], b[1], 26 * b[2], PI, TAU); c.fill();
      c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.arc(b[0] - 8 * b[2], b[1] - 18 * b[2], 10 * b[2], 0, TAU); c.fill();
    });
    [[-160, 80], [1500, 1760]].forEach(function (f) {   // beyaz çit parçaları (görünen alanda yarım kesilmesin: iki ucu da içeride değilse çizme)
      if (f[0] < xa + 60 || f[1] > xb - 60) return;
      c.fillStyle = '#fffaf0'; c.strokeStyle = 'rgba(43,74,107,.35)'; c.lineWidth = 2;
      c.fillRect(f[0], 836, f[1] - f[0] + 0, 6); c.fillRect(f[0], 852, f[1] - f[0], 6);
      for (var fx2 = f[0]; fx2 <= f[1]; fx2 += 22) { yuv(c, fx2, 822, 12, 46, 4); c.fill(); c.stroke(); }
    });
    // ön çimen: yumuşak gradyan, sert çizgi yok
    var yg = c.createLinearGradient(0, YER - 30, 0, yb); yg.addColorStop(0, '#8fdc66'); yg.addColorStop(0.25, '#7fd35a'); yg.addColorStop(0.7, '#6fc84e'); yg.addColorStop(1, '#63bb45');
    c.fillStyle = yg; c.beginPath(); c.moveTo(xa, yb); c.lineTo(xa, YER);
    for (var gx = xa; gx <= xb + 30; gx += 30) c.lineTo(gx, YER - 6 + Math.sin(gx * 0.011) * 7 + Math.sin(gx * 0.027 + 1) * 3);
    c.lineTo(xb, yb); c.closePath(); c.fill();
    var hg = c.createLinearGradient(0, YER - 10, 0, YER + 60); hg.addColorStop(0, 'rgba(210,255,170,.55)'); hg.addColorStop(1, 'rgba(210,255,170,0)');
    c.fillStyle = hg; c.fillRect(xa, YER - 10, xb - xa, 70);
    for (var yi = 0; yi < 14; yi++) { c.fillStyle = yi % 2 ? 'rgba(255,255,255,.08)' : 'rgba(30,110,40,.08)'; c.beginPath(); c.ellipse(xa + hh(yi * 17 + 4) * (xb - xa), YER + 70 + hh(yi * 9 + 6) * (yb - YER - 90), 110 + hh(yi) * 140, 20 + hh(yi + 3) * 18, 0, 0, TAU); c.fill(); }
    // dolambaçlı patika
    function yol(lw, renk) { c.beginPath(); for (var px = xa; px <= xb; px += 40) { var py = 1040 + Math.sin(px * 0.004 + 0.6) * 44; if (px === xa) c.moveTo(px, py); else c.lineTo(px, py); } c.lineWidth = lw; c.strokeStyle = renk; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
    yol(86, '#ecd79a'); yol(72, '#f8ebbe');
    c.fillStyle = 'rgba(255,255,255,.5)';
    for (var pi = 0; pi < 24; pi++) { var px2 = xa + hh(pi * 5 + 2) * (xb - xa); c.beginPath(); c.ellipse(px2, 1040 + Math.sin(px2 * 0.004 + 0.6) * 44 + (hh(pi * 3) - 0.5) * 40, 6, 4, 0, 0, TAU); c.fill(); }
    // çiçek öbekleri (daha büyük, grup grup) ve otlar
    var cols = ['#ff7a8a', '#ffd23f', '#ffffff', '#b58cff', '#ff9f4a'];
    var yogun = Math.min(2.6, Math.max(1, (xb - xa) * (yb - YER - 60) / (2000 * 380)));   // dikeyde alt yarı boş kalmasın: alan büyüdükçe çiçek/ot sayısı artar
    for (var i = 0; i < Math.round(16 * yogun); i++) {
      var cx0 = xa + hh(i * 13 + 1) * (xb - xa), cy0 = YER + 40 + hh(i * 7 + 3) * (yb - YER - 60), cc = cols[(hh(i * 5) * 5) | 0];
      for (var m = 0; m < 4; m++) {
        var fx = cx0 + (hh(i * 9 + m) - 0.5) * 70, fy = cy0 + (hh(i * 11 + m + 2) - 0.5) * 30;
        c.strokeStyle = '#3f8a2c'; c.lineWidth = 3; c.beginPath(); c.moveTo(fx, fy + 12); c.lineTo(fx, fy - 4); c.stroke();
        c.fillStyle = cc; for (var p = 0; p < 5; p++) { c.beginPath(); c.arc(fx + Math.cos(p * 1.2566) * 7, fy - 8 + Math.sin(p * 1.2566) * 7, 5, 0, TAU); c.fill(); }
        c.fillStyle = '#ffe27a'; c.beginPath(); c.arc(fx, fy - 8, 4, 0, TAU); c.fill();
      }
    }
    c.strokeStyle = 'rgba(63,138,44,.7)'; c.lineWidth = 3; c.lineCap = 'round';
    for (i = 0; i < Math.round(40 * yogun); i++) { var gx2 = xa + hh(i * 19 + 5) * (xb - xa), gy2 = YER + 20 + hh(i * 4 + 1) * (yb - YER - 30); c.beginPath(); c.moveTo(gx2 - 7, gy2 + 6); c.lineTo(gx2 - 3, gy2 - 8); c.moveTo(gx2, gy2 + 6); c.lineTo(gx2, gy2 - 12); c.moveTo(gx2 + 7, gy2 + 6); c.lineTo(gx2 + 3, gy2 - 8); c.stroke(); }
    c.restore();
  }

  var KITE = { t: 0, a: [] }, BALKUTU = [];
  function arkaPlan(c, w, h, K, t) {
    var key = w + 'x' + h + '|' + K.s.toFixed(3) + '|' + Math.round(K.ox) + '|' + Math.round(K.oy);
    if (!BG.cv || BG.key !== key) {
      BG.cv = document.createElement('canvas'); BG.cv.width = w; BG.cv.height = h; BG.key = key;
      arkaPlanYap(BG.cv.getContext('2d'), w, h, K);
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(BG.cv, 0, 0);
    c.save(); c.setTransform(K.s, 0, 0, K.s, K.ox, K.oy);
    var xa = -K.ox / K.s - 200, xb = (w - K.ox) / K.s + 200, span = xb - xa;
    // yavaş bulutlar
    for (var i = 0; i < 7; i++) {
      var bx = xa + ((hh(i * 3 + 1) * span + t * (6 + 5 * hh(i))) % span), by = 70 + hh(i * 5 + 2) * 330;
      bulut(c, bx, by, 0.8 + hh(i + 8) * 0.8, 0.9);
    }
    // uçurtmalar (sakin)
    var kc = [['#ff7a8a', '#ffd23f'], ['#4cc3f0', '#fff'], ['#b58cff', '#ffd23f'], ['#7bd35c', '#fff7d6'], ['#ff9f4a', '#fff']];
    var kp = [[250, 200], [760, 130], [1720, 170]], dtk = Math.min(0.1, Math.max(0, t - KITE.t)); KITE.t = t;
    for (i = 0; i < kp.length; i++) {
      var kx0 = kp[i][0] + Math.sin(t * 0.25 + i * 2) * 26, ky0 = kp[i][1] + Math.sin(t * 0.33 + i) * 16, ks0 = 0.95 + (i % 2) * 0.2, cak = false;
      BALKUTU.forEach(function (q) { if (kx0 + 60 * ks0 > q.x0 && kx0 - 60 * ks0 < q.x1 && ky0 + 170 * ks0 > q.y0 && ky0 - 60 * ks0 < q.y1) cak = true; });   // düşünce balonunun arkasında kalan uçurtma yavaşça silinir
      KITE.a[i] = cl((KITE.a[i] == null ? 1 : KITE.a[i]) + (cak ? -1 : 1) * dtk * 2.5, 0, 1);
      if (KITE.a[i] > 0.01) { c.save(); c.globalAlpha = KITE.a[i]; ucurtma(c, kx0, ky0, ks0, Math.sin(t * 0.3 + i) * 0.1, kc[i][0], kc[i][1], t, i); c.restore(); }
    }
    // uzak değirmen kanatları
    [[430, 700, 0.5], [1180, 715, 0.42], [1830, 690, 0.7], [-230, 700, 0.6]].forEach(function (d, k) {
      var tt = d[2], hy = d[1] - 150 * tt; c.save(); c.globalAlpha = 0.55; c.translate(d[0], hy); c.rotate(t * 0.35 + k);
      c.strokeStyle = '#d8e0d4'; c.lineWidth = 7 * tt; c.lineCap = 'round';
      for (var q = 0; q < 4; q++) { c.rotate(PI / 2); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -100 * tt); c.stroke(); }
      c.restore();
    });
    c.restore();
  }

  function ikon(c, r) {
    c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
    var g = c.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#6fc3f2'); g.addColorStop(1, '#dff5fd'); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r);
    c.fillStyle = '#7fd05a'; c.beginPath(); c.ellipse(-r * 0.2, r * 0.95, r * 1.3, r * 0.5, 0, 0, TAU); c.fill();
    c.fillStyle = '#69bf48'; c.beginPath(); c.ellipse(r * 0.7, r * 1.0, r * 0.9, r * 0.45, 0, 0, TAU); c.fill();
    var s = r / 100;
    c.save(); c.translate(0, 0); degirmen(c, -r * 0.05, -r * 0.12, r * 0.62, 0.5, s * 0.62, false); c.restore();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(r * 0.45, -r * 0.55, r * 0.14, 0, TAU); c.arc(r * 0.6, -r * 0.6, r * 0.18, 0, TAU); c.arc(r * 0.76, -r * 0.53, r * 0.12, 0, TAU); c.fill();
    c.restore();
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.lineWidth = Math.max(3, r * 0.06); c.strokeStyle = KON; c.stroke();
  }

  // ------------------------------------------------------------------ ortak oyun parçaları
  var ADA;   // ADALAR kaydı
  function gec(durum, ad) { return durum && !durum.bitti; }
  function zaman(O) { return O.zaman(); }

  // =================================================================== 26: PERVANE
  var L1_OGE = [
    { t: 'tuy', x: 610, hafif: true, kat: 0.15, ol: 2.5 }, { t: 'tas', x: 790, hafif: false, kat: 0.1, ol: 2.3 }, { t: 'agirlik_5', x: 950, hafif: false, kat: 0.12, ol: 2.0 },
    { t: 'yaprak', x: 1135, hafif: true, kat: 1, ol: 2.7 }
  ];
  var FAN1 = { x: 480, y: 730, s: 84 };
  var SEPET = { x0: 1240, x1: 1500, taban: 985 };

  function baslat1(adaNo, O) {
    var M = O.M, d = { no: 1, t: 0, ruz: false, ruzT: 0, bitti: false, kazT: -1, ogeler: [], ang: 0, hiz: 0, parti: 0, fanVar: false, tut: null, yerT: -9, basT: -1 };
    var B = M.Bodies;
    function sabit(x0, y0, w, h) { var b = B.rectangle(x0 + w / 2, y0 + h / 2, w, h, { isStatic: true, friction: 0.8, restitution: 0.05, label: 'zemin' }); O.ekle(b); d.sabit = d.sabit || []; d.sabit.push(b); return b; }
    sabit(-600, YER, SEPET.x0 + 600, 120); sabit(SEPET.x0, SEPET.taban, SEPET.x1 - SEPET.x0 + 160, 60); sabit(SEPET.x1, 260, 160, 760);
    L1_OGE.forEach(function (o, i) {
      var g = ESYA.yap(O, o.t, o.x, YER - 70, { olcek: o.ol || 2.0 });
      g.ruzgarKat = o.kat; g.hafifKendi = o.hafif; g.bas = { x: g.position.x, y: g.position.y, a: g.angle };
      d.ogeler.push(g);
    });
    d.alan = O.ruzgarAlani({ x: 540, y: 440, w: 730, h: 470, fx: 0.5, fy: -0.5, acik: false });
    O.calistirVar(false);
    O.tepsi([{ tip: 'pervane', adet: 1, ikon: function (c, r) { cizPervane(c, 0, 0, r * 0.8, 0.4, 0, false); } }]);
    O.ipucu(FAN1.x, FAN1.y, 100);
    O.feza('goster', 1.6);
    return d;
  }
  function ruz1(d, O, ac) {
    d.ruz = ac; d.alan.acik = ac; if (ac) d.ruzT = 0;
    ses(O, 'pervane', ac ? 0.7 : 0); ses(O, 'ruzgar', ac ? 0.5 : 0);
  }
  function guncelle1(d, dt, O) {
    d.t += dt;
    if (d.fanVar && d.basT >= 0 && d.t >= d.basT && !d.ruz && !d.bitti) { d.basT = -1; ruz1(d, O, true); }
    var hedef = d.ruz ? 14 : 0; d.hiz += (hedef - d.hiz) * Math.min(1, dt * 2.5); d.ang += d.hiz * dt;
    if (d.bitti) { if (d.ruz) ruz1(d, O, false); return; }
    if (d.ruz) {
      d.ruzT += dt;
      if (d.ruzT > 15) { ruz1(d, O, false); d.bitti = true; O.hoppala(900, 600); return; }
    }
    var hepsi = true;
    d.ogeler.forEach(function (g) {
      if (!g.hafifKendi) return;
      var ic = g.position.x > SEPET.x0 + 8 && g.position.x < SEPET.x1 - 8 && g.position.y > YER - 55;   // sepet sığ: tüy yaprağın üstüne yatar
      if (!ic) hepsi = false;
    });
    if (hepsi) { if (d.kazT < 0) { d.kazT = d.t; O.feza('sevin', 2); fxe('kalp', 1548, 780, { adet: 6 }); fxe('tepe', 1420, 820, { yon: -1 }); } if (d.t - d.kazT > 1.6) { d.bitti = true; ruz1(d, O, false); O.kazandi(); } } else d.kazT = -1;
  }
  function ciz1(d, c, O) {
    if (!d) return;
    var t = O.zaman();
    // sepet içi: arka duvar + arka dudak (eşyalar bunların önünde, ön yüzün arkasında kalır → içeride görünür)
    c.save();
    yuv(c, SEPET.x0 - 6, YER - 58, SEPET.x1 - SEPET.x0 + 12, SEPET.taban - YER + 90, 16); dolu(c, '#ff7a6a', 4);
    c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(SEPET.x0 - 2, YER - 54, SEPET.x1 - SEPET.x0 + 4, 40);
    yuv(c, SEPET.x0 - 16, YER - 72, SEPET.x1 - SEPET.x0 + 32, 26, 13); dolu(c, '#ffd45c', 4.5);
    c.restore();
    // rüzgâr alanı (kapalıyken çok soluk rehber)
    surCiz(d, c, d.t);
    if (d.ruz) ruzgarCiz(c, d.alan.x, d.alan.y, d.alan.w, d.alan.h, t, 3, 18, 0.7);
    if (d.fanVar) cizPervane(c, FAN1.x, FAN1.y, FAN1.s, d.ang, d.hiz / 14 * 3);
    else {
      c.save(); c.beginPath(); c.arc(FAN1.x, FAN1.y, 112, 0, TAU); kalinCerceve(c, '#ff8a3d');
      c.globalAlpha = 0.85; cizPervane(c, FAN1.x, FAN1.y, FAN1.s, 0.4, 0); c.restore();
    }
    d.ogeler.forEach(function (g) { ESYA.ciz(c, g); });
    if (d.tut) cizPervane(c, d.tut.x, d.tut.y, FAN1.s * 1.1, t * 4, 0, false);
    // sepet ön yüzü (örgü) + ön dudak
    c.save();
    var x0 = SEPET.x0, x1 = SEPET.x1, ON = YER - 6, ALT = SEPET.taban + 18;
    yuv(c, x0 - 6, ON, x1 - x0 + 6, ALT - ON, 10); c.fillStyle = 'rgba(255,170,150,.97)'; c.fill();
    c.save(); c.clip(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 4;
    for (var k = -10; k < 16; k++) { c.beginPath(); c.moveTo(x0 + k * 22, ON); c.lineTo(x0 + k * 22 + 60, ALT); c.stroke(); c.beginPath(); c.moveTo(x0 + k * 22 + 60, ON); c.lineTo(x0 + k * 22, ALT); c.stroke(); }
    c.restore();
    yuv(c, x0 - 6, ON, x1 - x0 + 6, ALT - ON, 10); c.lineWidth = 4; c.strokeStyle = KON; c.stroke();
    yuv(c, x0 - 16, YER - 20, x1 - x0 + 16, 34, 16); dolu(c, '#ffd45c', 4.5);
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; for (k = 0; k < 11; k++) { c.beginPath(); c.moveTo(x0 + 10 + k * 24, YER - 14); c.lineTo(x0 + 10 + k * 24, YER + 8); c.stroke(); }
    c.restore();
    // sepeti gösteren zıplayan ok
    c.save(); c.translate((x0 + x1) / 2, YER - 130 + Math.sin(t * 2.4) * 10); c.fillStyle = '#ffd45c'; c.strokeStyle = KON; c.lineWidth = 4; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-18, -30); c.lineTo(18, -30); c.lineTo(18, -4); c.lineTo(34, -4); c.lineTo(0, 30); c.lineTo(-34, -4); c.lineTo(-18, -4); c.closePath(); c.fill(); c.stroke(); parla(c, -8, -20, 5, 9, 0, 0.7); c.restore();
    // sepetin yanındaki tavşan: kazanınca sevinir
    var kv = d.kazT >= 0;
    tavsanOturan(c, 1548, YER + 4, 0.95, kv ? 1 : 0, t);
  }
  function dokun1(d, tur, x, y, O) {
    if (!d || d.bitti) return;
    if (tur === 'surukle' && d.tut) { d.tut.x = x; d.tut.y = y; return; }
    if (tur === 'birak' && d.tut) {
      var q = d.tut; d.tut = null;
      if (Math.hypot(q.x - FAN1.x, q.y - FAN1.y) < 230) {
        d.fanVar = true; d.yerT = d.t; d.basT = d.t + 0.7; O.ipucuSil && O.ipucuSil();
        ses(O, 'birak', 0.6); fxe('pirilti', FAN1.x, FAN1.y, {}); O.feza('goster', 1.4);
      } else { O.tepsiArtir('pervane'); fxe('hoppala', q.x, q.y, {}); ses(O, 'tik', 0.35); O.feza('dusun', 1.2); }
      return;
    }
    if (tur !== 'tik' || !d.fanVar || d.t - d.yerT < 1.0) return;
    if (Math.hypot(x - FAN1.x, y - FAN1.y) < 120) { O.ipucuSil && O.ipucuSil(); ruz1(d, O, !d.ruz); }
  }
  function tepsidenAl1(d, tip, x, y, O) { if (!d || d.fanVar || d.bitti) return; O.tepsiAzalt(tip); d.tut = { x: x, y: y }; O.ipucuSil && O.ipucuSil(); ses(O, 'al', 0.5); }
  function calistir1(d, O) { if (!d) return; if (d.fanVar) { if (!d.ruz) ruz1(d, O, true); } else { O.ipucu(FAN1.x, FAN1.y, 100); O.feza('dusun', 1.2); } }
  function sifirla1(d, O) {
    if (!d) return;
    ruz1(d, O, false); d.bitti = false; d.kazT = -1; d.hiz = 0; if (d.fanVar) d.basT = d.t + 0.8;
    d.ogeler.forEach(function (g) {
      O.M.Body.setPosition(g, { x: g.bas.x, y: g.bas.y }); O.M.Body.setAngle(g, g.bas.a); O.M.Body.setVelocity(g, { x: 0, y: 0 }); O.M.Body.setAngularVelocity(g, 0);
    });
  }
  function oto1(d, O) {
    if (!d || d.bitti) return;
    if (!d.fanVar) { if (O.tepsiSayi('pervane') > 0) O.tepsiAzalt('pervane'); d.fanVar = true; d.yerT = d.t; d.basT = d.t + 0.3; }
  }
  function temizle1(d, O) { if (!d) return; ses(O, 'pervane', 0); ses(O, 'ruzgar', 0); }

  // =================================================================== 27: YELKEN
  var L2 = { basX: 640, egimBas: 800, egimSon: 1280, tepeY: 540, G: 900, C: 1.0, A: { yelken_k: 330, yelken_b: 900 }, hedefX: 1330, son: 1420 };
  function yL2(x) { if (x <= L2.egimBas) return YER; if (x >= L2.egimSon) return L2.tepeY; return YER + (L2.tepeY - YER) * (x - L2.egimBas) / (L2.egimSon - L2.egimBas); }
  function sinL2(x) { if (x <= L2.egimBas || x >= L2.egimSon) return 0; var dy = YER - L2.tepeY, dx = L2.egimSon - L2.egimBas; return dy / Math.sqrt(dy * dy + dx * dx); }
  function egimL2(x) { if (x <= L2.egimBas || x >= L2.egimSon) return 0; return -Math.atan2(YER - L2.tepeY, L2.egimSon - L2.egimBas); }

  function yelkenCiz(c, mx, ustY, altY, bulge, renk1, renk2, ruz, t) {
    var b = bulge * (ruz ? 1.25 + 0.08 * Math.sin(t * 9) : 0.8);
    c.beginPath(); c.moveTo(mx + 3, ustY); c.quadraticCurveTo(mx + 3 + b, (ustY + altY) / 2 - 4, mx + 3, altY); c.closePath(); dolu(c, renk1, 4);
    c.save(); c.clip(); c.fillStyle = renk2; var hh2 = (altY - ustY) / 4;
    c.fillRect(mx, ustY + hh2, bulge * 3, hh2 * 0.8); c.fillRect(mx, ustY + hh2 * 2.6, bulge * 3, hh2 * 0.8); c.restore();
    c.beginPath(); c.moveTo(mx + 3, ustY); c.quadraticCurveTo(mx + 3 + b, (ustY + altY) / 2 - 4, mx + 3, altY); c.lineWidth = 4; c.strokeStyle = KON; c.stroke();
    parla(c, mx + b * 0.45, (ustY + altY) / 2 - (altY - ustY) * 0.22, b * 0.12, (altY - ustY) * 0.12, 0.2, 0.4);
  }
  function yelkenGoruntu(c, tip, mx, taban, ruz, t) {   // direğin dibi (taban) verilir
    if (tip === 'yelken_k') yelkenCiz(c, mx, taban - 118 - 12, taban - 12, 74, '#ffd54f', '#fff3c0', ruz, t);
    else yelkenCiz(c, mx, taban - 205 - 12, taban - 12, 100, '#ff6b4a', '#fff4e6', ruz, t);
  }
  function yelkenIkon(tip) {
    return function (c, r) {
      var buyuk = tip === 'yelken_b', h = buyuk ? r * 1.4 : r * 1.12, w = buyuk ? r * 0.88 : r * 0.74;
      var top = -h / 2 - 4, bot = h / 2 - 2, mx = -w * 0.42;
      c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
      yuv(c, mx - w * 0.55, bot + 2, w * 2.1, r * 0.2, r * 0.1); dolu(c, '#a794f5', 3);
      c.beginPath(); c.moveTo(mx, top - 6); c.lineTo(mx, bot + 4); c.lineWidth = 6; c.strokeStyle = KON; c.stroke();
      c.beginPath(); c.moveTo(mx, top); c.quadraticCurveTo(mx + w * 1.25, (top + bot) / 2 + h * 0.18, mx + w * 0.95, bot); c.lineTo(mx, bot); c.closePath();
      dolu(c, buyuk ? '#ff5a3a' : '#ffbe1a', 4);
      c.save(); c.clip(); c.fillStyle = buyuk ? '#fff4e6' : '#fffbe8';
      c.fillRect(mx, top + h * 0.28, w * 2, h * 0.16); c.fillRect(mx, top + h * 0.6, w * 2, h * 0.16); c.restore();
      parla(c, mx + w * 0.4, top + h * 0.3, w * 0.1, h * 0.1, 0.4, 0.5);
      c.restore();
    };
  }
  function arabaCiz(c, cx, gy, egim, tekerAci, sail, t, ruz, sevinc) {
    c.save(); c.translate(cx, gy); c.rotate(egim);
    // direk
    yuv(c, -70, -318, 8, 262, 3); dolu(c, '#a794f5', 3.5);
    if (sail) yelkenGoruntu(c, sail, -66, -80, ruz, t);
    // gövde
    yuv(c, -88, -92, 176, 58, 14); dolu(c, '#e8553f', 4.5);
    c.save(); yuv(c, -88, -92, 176, 58, 14); c.clip(); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(-88, -92, 176, 18); c.strokeStyle = 'rgba(120,30,20,.35)'; c.lineWidth = 3;
    for (var i = -2; i < 3; i++) { c.beginPath(); c.moveTo(i * 36, -92); c.lineTo(i * 36, -34); c.stroke(); } c.restore();
    daire(c, 78, -62, 9, '#fff3a0', 3);
    // sürücü tavşan
    c.save(); c.translate(54, -92 - (sevinc ? Math.abs(Math.sin(t * 8)) * 12 : 0));
    elips(c, -6, -42, 8, 26, -0.15, '#f4efe6', 3); elips(c, 14, -40, 8, 26, 0.15, '#f4efe6', 3); elips(c, -6, -42, 3.5, 17, -0.15, '#ffb3c0', 0); elips(c, 14, -40, 3.5, 17, 0.15, '#ffb3c0', 0);
    daire(c, 4, -6, 24, '#f4efe6', 3.5);
    c.fillStyle = KON; c.beginPath(); c.arc(-4, -9, 3, 0, TAU); c.arc(13, -9, 3, 0, TAU); c.fill();
    c.fillStyle = '#ff8a9a'; c.beginPath(); c.arc(4, -2, 3.4, 0, TAU); c.fill();
    c.strokeStyle = KON; c.lineWidth = 2.4; c.beginPath(); c.arc(4, 0, 6, 0.3, PI - 0.3); c.stroke();
    c.restore();
    // tekerlekler
    [-52, 52].forEach(function (wx) {
      c.save(); c.translate(wx, -28); c.rotate(tekerAci);
      daire(c, 0, 0, 29, '#4a6fa5', 4); daire(c, 0, 0, 17, '#f3c969', 3);
      c.strokeStyle = KON; c.lineWidth = 3; for (var k = 0; k < 3; k++) { c.rotate(PI / 3); c.beginPath(); c.moveTo(-17, 0); c.lineTo(17, 0); c.stroke(); }
      c.restore();
    });
    c.restore();
  }

  function baslat2(adaNo, O) {
    var d = { no: 2, t: 0, sail: null, tut: null, x: L2.basX, v: 0, ruz: false, ruzT: 0, dur: 0, bitti: false, kazT: -1, ang: 0, hiz: 0, tek: 0, sevin: false };
    O.tepsi([{ tip: 'yelken_k', adet: 1, ikon: yelkenIkon('yelken_k') }, { tip: 'yelken_b', adet: 1, ikon: yelkenIkon('yelken_b') }]);
    O.calistirVar(true); O.calistirHazir(false);
    O.ipucu(d.x, YER - 100, 130);
    O.feza('goster', 1.6);
    return d;
  }
  function arabaYer(d) { var y = yL2(d.x); return { x: d.x, y: y, a: egimL2(d.x) }; }
  function birak2(d, O) {
    var t = d.tut; if (!t) return; d.tut = null;
    var ay = arabaYer(d);
    if (!d.ruz && Math.hypot(t.x - ay.x, t.y - (ay.y - 130)) < 260) {
      if (d.sail) O.tepsiArtir(d.sail);
      d.sail = t.tip; ses(O, 'yapis', 0.6); fxe('pirilti', ay.x, ay.y - 140, {}); O.calistirHazir(true);
    } else { O.tepsiArtir(t.tip); ses(O, 'birak', 0.3); }
  }
  function guncelle2(d, dt, O) {
    d.t += dt;
    d.hiz += ((d.ruz ? 15 : 0) - d.hiz) * Math.min(1, dt * 2.5); d.ang += d.hiz * dt;
    if (d.bitti) { d.v *= Math.exp(-dt * 3); d.x = Math.min(L2.son, d.x + d.v * dt); d.tek += d.v * dt / 29; if (d.kazT >= 0 && d.t - d.kazT > 1.2) { d.kazT = -1; O.kazandi(); } return; }
    if (!d.ruz) return;
    d.ruzT += dt;
    var A = d.sail ? L2.A[d.sail] : 0, sn = sinL2(d.x);
    var a = A - L2.G * sn - L2.C * d.v;
    d.v += a * dt; d.x += d.v * dt;
    if (d.x < L2.basX && d.v < 0) { d.x = L2.basX; d.v = 0; }
    d.tek += d.v * dt / 29;
    if (d.x >= L2.hedefX) { d.bitti = true; d.kazT = d.t; d.sevin = true; O.feza('sevin', 2); ses(O, 'ruzgar', 0); fxe('pirilti', d.x, yL2(d.x) - 150, {}); fxe('kalp', d.x, yL2(d.x) - 220, { adet: 6 }); fxe('tepe', d.x, yL2(d.x) - 150, { yon: 1 }); return; }
    if (!d.sail && d.ruzT > 2.5) { d.bitti = true; d.ruz = false; ses(O, 'ruzgar', 0); ses(O, 'pervane', 0); O.hoppala(d.x, 600); return; }
    if (d.ruzT > 1.2 && d.x > L2.egimBas - 40) {
      if (Math.abs(d.v) < 5) d.dur += dt; else d.dur = 0;
      if (d.dur > 0.5 || d.v < -90) { d.bitti = true; ses(O, 'ruzgar', 0); ses(O, 'pervane', 0); O.hoppala(d.x, 600); }
    }
  }
  function ciz2(d, c, O) {
    if (!d) return; var t = O.zaman();
    surCiz(d, c, d.t);
    // tepe
    c.save();
    c.beginPath(); c.moveTo(L2.egimBas - 40, YER + 4); c.lineTo(L2.egimBas, YER); c.lineTo(L2.egimSon, L2.tepeY); c.lineTo(2600, L2.tepeY); c.lineTo(2600, 1900); c.lineTo(L2.egimBas - 40, 1900); c.closePath();
    var g = c.createLinearGradient(0, L2.tepeY, 0, 1000); g.addColorStop(0, '#7ad254'); g.addColorStop(1, '#5fb843'); c.fillStyle = g; c.fill();
    c.save(); c.clip(); cimDoku(c, L2.egimBas, L2.tepeY, 2600, 1130, 5); c.restore();
    c.beginPath(); c.moveTo(L2.egimBas - 40, YER + 4); c.lineTo(L2.egimBas, YER); c.lineTo(L2.egimSon, L2.tepeY); c.lineTo(2600, L2.tepeY); c.lineWidth = 6; c.strokeStyle = '#3f8a2c'; c.stroke();
    c.beginPath(); c.moveTo(L2.egimBas, YER - 5); c.lineTo(L2.egimSon, L2.tepeY - 5); c.lineWidth = 10; c.strokeStyle = '#ffe08a'; c.stroke();   // yol
    // bayrak
    c.strokeStyle = KON; c.lineWidth = 5; c.beginPath(); c.moveTo(1470, L2.tepeY); c.lineTo(1470, L2.tepeY - 190); c.stroke();
    c.beginPath(); c.moveTo(1470, L2.tepeY - 188); c.quadraticCurveTo(1520, L2.tepeY - 188 + Math.sin(t * 4) * 10, 1560, L2.tepeY - 160); c.quadraticCurveTo(1520, L2.tepeY - 145 + Math.sin(t * 4 + 1) * 10, 1470, L2.tepeY - 130); c.closePath(); dolu(c, '#ff4f6a', 4);
    daire(c, 1470, L2.tepeY - 192, 8, '#ffd23f', 3);
    c.restore();
    // rüzgâr
    var ruzOn = d.ruz && !d.bitti || (d.bitti && d.sevin && d.ruz);
    if (d.ruz) ruzgarCiz(c, 540, 560, 1000, 340, t, 5, 16, 0.65);
    cizPervane(c, 470, 760, 66, d.ang, d.hiz / 15 * 3);
    var ay = arabaYer(d);
    arabaCiz(c, ay.x, ay.y, ay.a, d.tek, d.sail, t, d.ruz && !d.bitti || (d.sevin && d.ruz), d.sevin);
    if (d.tut) {
      c.save(); c.translate(d.tut.x, d.tut.y); c.scale(1.5, 1.5);
      yelkenIkon(d.tut.tip)(c, 80); c.restore();
    }
  }
  function tepsidenAl2(d, tip, x, y, O) { if (!d || d.ruz) return; O.tepsiAzalt(tip); d.tut = { tip: tip, x: x, y: y }; O.ipucuSil && O.ipucuSil(); ses(O, 'al', 0.5); }
  function dokun2(d, tur, x, y, O) {
    if (!d) return;
    if (tur === 'surukle' && d.tut) { d.tut.x = x; d.tut.y = y; }
    else if (tur === 'birak' && d.tut) { d.tut.x = x; d.tut.y = y; birak2(d, O); }
    else if (tur === 'tik' && !d.ruz && d.sail) {
      var ay = arabaYer(d);
      if (Math.hypot(x - ay.x, y - (ay.y - 130)) < 170) { O.tepsiArtir(d.sail); d.sail = null; O.calistirHazir(false); ses(O, 'birak', 0.3); }
    }
  }
  function calistir2(d, O) { if (!d) return; d.ruz = true; d.ruzT = 0; d.dur = 0; ses(O, 'ruzgar', 0.6); ses(O, 'pervane', 0.7); }
  function sifirla2(d, O) {
    if (!d) return; d.x = L2.basX; d.v = 0; d.ruz = false; d.ruzT = 0; d.dur = 0; d.bitti = false; d.kazT = -1; d.sevin = false; d.tek = 0;
    ses(O, 'pervane', 0); ses(O, 'ruzgar', 0); O.calistirHazir(!!d.sail);
  }
  function oto2(d, O) {
    if (!d || d.ruz) return;
    if (d.sail !== 'yelken_b') { if (d.sail) O.tepsiArtir(d.sail); if (O.tepsiSayi('yelken_b') > 0) O.tepsiAzalt('yelken_b'); d.sail = 'yelken_b'; }
    O.calistirHazir(true); O.calistirBas();
  }
  function temizle2(d, O) { ses(O, 'pervane', 0); ses(O, 'ruzgar', 0); }

  // =================================================================== 28: PARAŞÜT
  var L3 = { rv: 85, vT: 105, g: 1800, rx: 42, ry: 53, es: 1.4 };
  var L3_YUMURTA = [{ x0: 500, y0: 235 }, { x0: 380, y0: 470 }];
  function ucusSim(x0, y0, chute) {   // yuva yerini hesaplar (aynı denklem)
    var x = x0, y = y0, vx = 0, vy = 0, dt = 1 / 120;
    for (var i = 0; i < 4000; i++) {
      vy += L3.g * dt;
      if (chute) { if (vy > L3.vT) vy = L3.vT + (vy - L3.vT) * Math.exp(-dt * 80); vx += (L3.rv - vx) * (1 - Math.exp(-dt / 0.6)); }
      x += vx * dt; y += vy * dt;
      if (y + L3.ry >= YER - 14) return x;
    }
    return x;
  }
  function parasutIkon(c, r) {
    c.save(); var k = r / 80; c.scale(k, k);
    c.strokeStyle = 'rgba(43,74,107,.8)'; c.lineWidth = 3; c.lineCap = 'round';
    for (var i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 5, 48); c.lineTo(i * 28, -4); c.stroke(); }
    var cols = ['#ff7a59', '#fffaf0', '#ff7a59', '#fffaf0', '#ff7a59'], R = 72;
    for (i = 0; i < 5; i++) {
      var x0 = -R + i * (2 * R / 5), x1 = x0 + 2 * R / 5;
      c.beginPath(); c.moveTo(x0, -6); c.quadraticCurveTo((x0 + x1) / 2, -R * 0.78, x1, -6); c.quadraticCurveTo((x0 + x1) / 2, 6, x0, -6); c.closePath(); dolu(c, cols[i], 3.5);
    }
    yumurta(c, 0, 62, 0, 0.55, '#fff1cf');
    c.restore();
  }

  function baslat3(adaNo, O) {
    var d = { no: 3, t: 0, ruz: false, calT: 0, tut: null, bitti: false, hop: false, kazT: -1, yumurtalar: [] };
    L3_YUMURTA.forEach(function (e, i) {
      d.yumurtalar.push({ i: i, x0: e.x0, y0: e.y0, x: e.x0, y: e.y0, vx: 0, vy: 0, rot: 0, vr: 0, par: false, acik: 0, st: 'bekle', yuva: ucusSim(e.x0, e.y0, true), carpT: -1, sek: 0, bulut: 1, sal: 0 });
    });
    O.tepsi([{ tip: 'parasut', adet: 2, ikon: parasutIkon }]);
    O.calistirVar(true); O.calistirHazir(false);
    O.feza('goster', 1.6);
    return d;
  }
  function yumurtaYerlestir(e) { e.x = e.x0; e.y = e.y0; e.vx = e.vy = 0; e.rot = e.vr = 0; e.acik = 0; e.st = 'bekle'; e.carpT = -1; e.sek = 0; e.bulut = 1; e.sal = 0; }
  function guncelle3(d, dt, O) {
    d.t += dt;
    d.yumurtalar.forEach(function (e) {
      if (e.st === 'yuva' || e.st === 'bekle') { if (e.st === 'yuva') e.vr = 0; return; }
      if (e.st === 'dus' || e.st === 'sek') {
        if (e.par && e.st === 'dus') e.acik = Math.min(1, e.acik + dt * 2.2);
        e.vy += L3.g * dt;
        if (e.par && e.st === 'dus') { if (e.vy > L3.vT) e.vy = L3.vT + (e.vy - L3.vT) * Math.exp(-dt * 80); e.vx += (L3.rv - e.vx) * (1 - Math.exp(-dt / 0.6)); e.sal = Math.sin(d.t * 2.4 + e.i) * 0.8 + 0.3; }
        e.x += e.vx * dt; e.y += e.vy * dt; e.rot += e.vr * dt;
        var yuvada = Math.abs(e.x - e.yuva) < 72, zemin = yuvada ? YER - 16 : YER;
        if (e.y + L3.ry * 0.92 >= zemin) {
          e.y = zemin - L3.ry * 0.92;
          var carp = e.vy;
          if (e.carpT < 0) e.carpT = d.t;
          if (e.par && carp < 260 && yuvada && e.st === 'dus') {
            e.st = 'yuva'; e.vx = e.vy = 0; e.x = e.yuva; e.y = YER - 18 - L3.ry * 0.78; e.rot = 0; e.vr = 0;
            ses(O, 'plop', 0.5); fxe('pirilti', e.x, e.y, {}); fxe('yaprak', e.x, e.y, {}); fxe('kalp', e.x, e.y - 40, { adet: 5 }); fxe('tepe', e.x, e.y - 20, { yon: 1 }); e.sevT = d.t; O.feza('sevin', 1.8);
          } else {
            e.st = 'sek'; e.par = e.par && carp < 260 ? e.par : e.par;
            if (carp > 140) { e.vy = -carp * 0.34; e.vx = (e.vx * 0.5) + (e.i ? -30 : 40); e.vr = e.vx * 0.02; ses(O, 'sicrama', 0.5); fxe('toz', e.x, YER, {}); e.sek++; }
            else { e.vy = 0; e.vx *= 0.8; e.vr *= 0.8; if (Math.abs(e.vx) < 6) { e.vx = 0; e.vr = 0; } }
            if (e.sek > 4) { e.vy = 0; e.vx = 0; e.vr = 0; }
          }
        }
        if (e.st === 'sek' && e.y + L3.ry * 0.92 < YER - 1) { /* havada */ }
      }
    });
    if (d.bitti) return;
    var hepsiYuva = d.yumurtalar.every(function (e) { return e.st === 'yuva'; });
    if (hepsiYuva) { if (d.kazT < 0) d.kazT = d.t; if (d.t - d.kazT > 1.4) { d.bitti = true; O.kazandi(); } return; }
    // bir yumurta sert düştü → Hoppala (yumuşak)
    if (!d.hop) {
      for (var i = 0; i < d.yumurtalar.length; i++) {
        var e = d.yumurtalar[i];
        if (e.st === 'sek' && e.carpT >= 0 && d.t - e.carpT > 1.5) { d.hop = true; d.bitti = true; ses(O, 'ruzgar', 0); O.hoppala(e.x, e.y - 100); return; }
      }
    }
  }
  function cizYuva(c, x, on) {
    c.save();
    if (!on) {
      elips(c, x, YER - 6, 92, 30, 0, '#ff8a7a', 4);
      elips(c, x, YER - 12, 70, 18, 0, '#ff8a7a', 0);
      c.strokeStyle = 'rgba(43,74,107,.7)'; c.lineWidth = 3; for (var i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(x + i * 20, YER - 28); c.lineTo(x + i * 22 + 6, YER - 6); c.stroke(); }
    } else {
      c.beginPath(); c.moveTo(x - 94, YER - 18); c.quadraticCurveTo(x - 90, YER + 20, x, YER + 22); c.quadraticCurveTo(x + 90, YER + 20, x + 94, YER - 18); c.quadraticCurveTo(x, YER - 4, x - 94, YER - 18); c.closePath(); dolu(c, '#ffb4a2', 4.5);
      c.save(); c.clip(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3;
      for (var k = -5; k < 6; k++) { c.beginPath(); c.moveTo(x + k * 20 - 14, YER - 20); c.quadraticCurveTo(x + k * 20, YER + 4, x + k * 20 + 18, YER + 24); c.stroke(); }
      c.restore();
    }
    c.restore();
  }
  function ciz3(d, c, O) {
    if (!d) return; var t = O.zaman();
    surCiz(d, c, d.t);
    // rüzgâr
    var ruzA = d.ruz ? 0.6 : 0.16;
    ruzgarCiz(c, 340, 120, 1200, 740, t, 8, d.ruz ? 14 : 5, ruzA);
    cizPervane(c, 470, 760, 64, t * (d.ruz ? 14 : 3), d.ruz ? 3 : 1);
    // yuvalar
    d.yumurtalar.forEach(function (e) { cizYuva(c, e.yuva, false); });
    // kuşlar
    d.yumurtalar.forEach(function (e) {
      var z = (e.st === 'yuva') ? Math.abs(Math.sin((d.t - e.sevT) * 7)) * 16 * Math.max(0, 1 - (d.t - e.sevT) / 1.8) : 0;
      kus(c, e.yuva + 128, YER - 34, 0.95, 1, e.i ? '#ffb347' : '#5db7e8', z);
    });
    // bulut tutaçlar
    d.yumurtalar.forEach(function (e) {
      var a = e.st === 'bekle' ? 1 : Math.max(0, 1 - (d.t - (e.dusT || d.t)) * 3);
      if (a > 0.02) { c.save(); c.globalAlpha = a; bulut(c, e.x0 - 66, e.y0 + 34, 1.05, 1); c.restore(); }
    });
    d.yumurtalar.forEach(function (e) {
      if (e.st === 'bekle') { c.save(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(e.x, e.y, 78, 0, TAU); c.fill(); c.restore(); }
      if (e.par) parasut(c, e.x, e.y, e.st === 'bekle' ? 0.35 : (e.st === 'yuva' ? Math.max(0, 1 - (d.t - e.sevT) * 2) * 0.4 : e.acik), e.sal, 1.3);
      yumurta(c, e.x, e.y, e.rot, L3.es, null);
    });
    d.yumurtalar.forEach(function (e) { cizYuva(c, e.yuva, true); });
    if (d.tut) { c.save(); c.translate(d.tut.x, d.tut.y); c.scale(1.5, 1.5); parasutIkon(c, 80); c.restore(); }
  }
  function tepsidenAl3(d, tip, x, y, O) { if (!d || d.ruz) return; O.tepsiAzalt(tip); d.tut = { tip: tip, x: x, y: y }; ses(O, 'al', 0.5); }
  function dokun3(d, tur, x, y, O) {
    if (!d) return;
    if (tur === 'surukle' && d.tut) { d.tut.x = x; d.tut.y = y; }
    else if (tur === 'birak' && d.tut) {
      d.tut.x = x; d.tut.y = y; var t = d.tut; d.tut = null; var en = null, mn = 190;
      d.yumurtalar.forEach(function (e) { if (e.par || e.st !== 'bekle') return; var m = Math.hypot(t.x - e.x, t.y - (e.y - 90)); if (m < mn) { mn = m; en = e; } });
      if (en && !d.ruz) { en.par = true; ses(O, 'yapis', 0.6); fxe('pirilti', en.x, en.y - 100, {}); O.ipucuSil && O.ipucuSil(); }
      else O.tepsiArtir(t.tip);
      O.calistirHazir(d.yumurtalar.every(function (e) { return e.par; }));
    } else if (tur === 'tik' && !d.ruz) {
      d.yumurtalar.forEach(function (e) { if (e.par && e.st === 'bekle' && Math.hypot(x - e.x, y - (e.y - 80)) < 140) { e.par = false; O.tepsiArtir('parasut'); O.calistirHazir(false); } });
    }
  }
  function calistir3(d, O) {
    if (!d) return; d.ruz = true; d.calT = 0; ses(O, 'ruzgar', 0.5); ses(O, 'pervane', 0.6);
    d.yumurtalar.forEach(function (e, i) { e.dusT = d.t + 0.3; (function (e) { e.st = 'ucak'; e.gec = 0.3 + i * 0.25; })(e); });
    // gecikmeli bırakma: guncelleme sırasında
    d.salin = true;
  }
  // 'ucak' durumu: kısa bekleme sonra düşüş
  var guncelle3_ham = guncelle3;
  guncelle3 = function (d, dt, O) {
    if (d && d.salin) {
      d.yumurtalar.forEach(function (e) {
        if (e.st === 'ucak') { e.gec -= dt; e.sal = Math.sin(d.t * 20) * 0.3; if (e.gec <= 0) { e.st = 'dus'; e.dusT = d.t; } }
      });
    }
    guncelle3_ham(d, dt, O);
  };
  function sifirla3(d, O) {
    if (!d) return; d.ruz = false; d.bitti = false; d.hop = false; d.kazT = -1; d.salin = false;
    d.yumurtalar.forEach(function (e) { yumurtaYerlestir(e); e.dusT = null; });
    ses(O, 'ruzgar', 0); ses(O, 'pervane', 0);
    O.calistirHazir(d.yumurtalar.every(function (e) { return e.par; }));
  }
  function oto3(d, O) {
    if (!d || d.ruz) return;
    d.yumurtalar.forEach(function (e) { if (!e.par) { if (O.tepsiSayi('parasut') > 0) O.tepsiAzalt('parasut'); e.par = true; } });
    O.calistirHazir(true); O.calistirBas();
  }
  function temizle3(d, O) { ses(O, 'pervane', 0); ses(O, 'ruzgar', 0); }

  // =================================================================== 29: YEL DEĞİRMENİ
  var L4_DEG = [{ x: 880, hy: 620, taban: 900 }, { x: 1360, hy: 330, taban: 560 }];
  var L4 = { boy: 780, yari: 115, hiz: 1 / 6 };
  function baslat4(adaNo, O) {
    var d = { no: 4, t: 0, ruz: false, ruzT: 0, bitti: false, fanlar: [], tut: null, kazT: -1, mill: [], hop: false };
    L4_DEG.forEach(function (m) { d.mill.push({ x: m.x, hy: m.hy, taban: m.taban, p: 0, ang: 0, w: 0, n: 0, sevinc: 0 }); });
    O.tepsi([{ tip: 'pervane', adet: 2, ikon: function (c, r) { cizPervane(c, 0, 0, r * 0.8, 0.4, 0, false); } }]);
    O.calistirVar(true); O.calistirHazir(false);
    O.feza('goster', 1.6);
    return d;
  }
  function vurur(f, m) { var dx = m.x - f.x, dy = m.hy - f.y; return dx > 70 && dx < L4.boy + 40 && Math.abs(dy) < L4.yari; }
  function guncelle4(d, dt, O) {
    d.t += dt;
    d.fanlar.forEach(function (f) { f.hiz += ((d.ruz ? 15 : 0) - f.hiz) * Math.min(1, dt * 2.5); f.ang += f.hiz * dt; });
    d.mill.forEach(function (m) {
      m.n = d.fanlar.filter(function (f) { return vurur(f, m); }).length;
      var hedef = d.ruz && m.n > 0 ? 2 + 1.2 * (m.n - 1) : 0;
      m.w += (hedef - m.w) * Math.min(1, dt * 2.0); m.ang += m.w * dt;
      if (d.ruz && m.n > 0 && !d.bitti) m.p = Math.min(1, m.p + dt * L4.hiz * m.n);
      if (m.p >= 1) { if (m.sevinc === 0) { fxe('kalp', m.x, m.hy + 100, { adet: 5 }); fxe('tepe', m.x, m.hy + 60, { yon: 1 }); O.feza('sevin', 1.6); } m.sevinc += dt; }
    });
    if (d.bitti) return;
    if (d.ruz) {
      d.ruzT += dt;
      if (d.mill.every(function (m) { return m.p >= 1; })) { if (d.kazT < 0) d.kazT = d.t; if (d.t - d.kazT > 1.3) { d.bitti = true; ses(O, 'pervane', 0); ses(O, 'ruzgar', 0); O.kazandi(); } return; }
      if (d.ruzT > 3.5 && d.mill.some(function (m) { return m.n === 0 && m.p < 1; })) { d.bitti = true; ses(O, 'pervane', 0); ses(O, 'ruzgar', 0); O.hoppala(800, 500); }
    }
  }
  function ciz4(d, c, O) {
    if (!d) return; var t = O.zaman();
    surCiz(d, c, d.t);
    // tepecik (2. değirmenin altı)
    c.save();
    c.beginPath(); c.moveTo(1040, YER + 4); c.bezierCurveTo(1140, YER - 20, 1130, 560, 1230, 560); c.lineTo(2600, 560); c.lineTo(2600, 1900); c.lineTo(1040, 1900); c.closePath();
    var g = c.createLinearGradient(0, 560, 0, 1000); g.addColorStop(0, '#7ad254'); g.addColorStop(1, '#5fb843'); c.fillStyle = g; c.fill();
    c.save(); c.clip(); cimDoku(c, 1040, 560, 2600, 1130, 9); c.restore();
    c.beginPath(); c.moveTo(1040, YER + 4); c.bezierCurveTo(1140, YER - 20, 1130, 560, 1230, 560); c.lineTo(2600, 560); c.lineWidth = 6; c.strokeStyle = '#3f8a2c'; c.stroke();
    c.restore();
    // pervane ışınları
    d.fanlar.forEach(function (f) {
      var vur = d.mill.some(function (m) { return vurur(f, m); });
      c.save();
      yumusakIsin(c, f.x + 40, f.y, L4.boy, L4.yari, d.ruz ? 0.10 : (vur ? 0.24 : 0.13));
      if (d.ruz) { ruzgarCiz(c, f.x + 40, f.y - L4.yari, L4.boy, L4.yari * 2, t, 11 + f.id * 7, 8, 0.75); }
      c.restore();
    });
    // değirmenler
    d.mill.forEach(function (m, i) {
      // vinç kolu
      var ay = m.hy + 55, ax = m.x - 178;
      c.save(); c.strokeStyle = KON; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(m.x - 40, ay + 10); c.lineTo(ax, ay); c.stroke();
      c.strokeStyle = '#a794f5'; c.lineWidth = 7; c.beginPath(); c.moveTo(m.x - 40, ay + 10); c.lineTo(ax, ay); c.stroke(); c.restore();
      degirmen(c, m.x, m.hy, m.taban, m.ang, 1, i === 1, true);
      // pencere + ayı fırıncı
      var py = m.hy + 118;
      daire(c, m.x, py, 24, '#7fd0ee', 3.5);
      c.save(); c.beginPath(); c.arc(m.x, py, 22, 0, TAU); c.clip();
      var zz = m.sevinc > 0 ? Math.abs(Math.sin(m.sevinc * 6)) * 6 : 0;
      daire(c, m.x, py + 12 - zz, 17, '#ff8a7a', 3); daire(c, m.x - 12, py - 4 - zz, 7, '#ff8a7a', 3); daire(c, m.x + 12, py - 4 - zz, 7, '#ff8a7a', 3);
      c.fillStyle = KON; c.beginPath(); c.arc(m.x - 5, py + 8 - zz, 2.2, 0, TAU); c.arc(m.x + 5, py + 8 - zz, 2.2, 0, TAU); c.fill();
      c.fillStyle = '#ffe6c0'; c.beginPath(); c.ellipse(m.x, py + 15 - zz, 6, 4.5, 0, 0, TAU); c.fill(); c.fillStyle = KON; c.beginPath(); c.arc(m.x, py + 13 - zz, 2, 0, TAU); c.fill();
      c.restore();
      c.beginPath(); c.arc(m.x, py, 24, 0, TAU); c.lineWidth = 3.5; c.strokeStyle = KON; c.stroke();
      // halat + çuval
      var by = ay + 36, sy = lerp(m.taban - 62, ay + 50, es(m.p));
      c.strokeStyle = KON; c.lineWidth = 3; c.beginPath(); c.moveTo(ax, ay); c.lineTo(ax, sy - 50); c.stroke();
      daire(c, ax, ay, 9, '#d9d9d9', 3);
      cuval(c, ax, sy, 1.4, Math.sin(t * 2 + i) * 0.04 * (m.p > 0 && m.p < 1 ? 1 : 0));
      if (m.p >= 1) { c.fillStyle = '#ffd23f'; c.strokeStyle = KON; c.lineWidth = 2.5; for (var k = 0; k < 3; k++) { var sx = ax - 30 + k * 30, sy2 = sy - 90 - Math.abs(Math.sin(t * 5 + k)) * 10; c.beginPath(); c.arc(sx, sy2, 5, 0, TAU); c.fill(); c.stroke(); } }
    });
    // pervaneler
    d.fanlar.forEach(function (f) { cizPervane(c, f.x, f.y, 56, f.ang, f.hiz / 15 * 3); });
    if (d.tut) cizPervane(c, d.tut.x, d.tut.y, 62, t * 2, 0, false);
  }
  // tepsi şeridine (sahne koordinatı) bırakıldı mı? (ekran koordinatına çevirip ARAYUZ.tepsideMi'ye sor)
  function bandaSahne(O, x, y) {
    try {
      if (!window.ARAYUZ || !ARAYUZ.tepsideMi || !O.ekranSahne) return false;
      var a = O.ekranSahne(0, 0), b = O.ekranSahne(0, 1), ks = 1 / (b.y - a.y), oy = -a.y * ks;
      return !!ARAYUZ.tepsideMi(0, y * ks + oy);
    } catch (e) { return false; }
  }
  function tepsidenAl4(d, tip, x, y, O) {
    if (!d || d.ruz) return; O.tepsiAzalt(tip);
    d.tut = { x: x, y: y, yeni: true }; ses(O, 'al', 0.5);
  }
  function fanBul(d, x, y) { var en = null, mn = 90; d.fanlar.forEach(function (f) { var m = Math.hypot(x - f.x, y - f.y); if (m < mn) { mn = m; en = f; } }); return en; }
  var fanNo = 0;
  function dokun4(d, tur, x, y, O) {
    if (!d || d.ruz || d.bitti) return;
    if (tur === 'bas') { var f = fanBul(d, x, y); if (f) { d.fanlar.splice(d.fanlar.indexOf(f), 1); d.tut = { x: x, y: y, id: f.id }; O.ipucuSil && O.ipucuSil(); } }
    else if (tur === 'surukle' && d.tut) { d.tut.x = x; d.tut.y = y; }
    else if (tur === 'birak' && d.tut && bandaSahne(O, x, y)) {
      var tb = d.tut; d.tut = null; O.tepsiArtir('pervane'); ses(O, 'birak', 0.3); O.calistirHazir(d.fanlar.length >= 1);
    }
    else if (tur === 'birak' && d.tut) {
      var fx0 = cl(x, 370, 1480), fy0 = cl(y, 160, 850);
      d.mill.forEach(function (m) { if (fx0 > m.x - 230 && fx0 < m.x + 70 && fy0 > m.hy - 130 && fy0 < m.taban + 30) fx0 = Math.max(370, m.x - 290); });   // pervane direği değirmenin/çuvalın üstüne binmesin
      d.fanlar.push({ id: d.tut.id != null ? d.tut.id : (fanNo++ % 2), x: fx0, y: fy0, ang: 0, hiz: 0 }); d.tut = null;
      ses(O, 'birak', 0.4); O.calistirHazir(d.fanlar.length >= 1);
    } else if (tur === 'tik') {
      var g = fanBul(d, x, y); if (g) { d.fanlar.splice(d.fanlar.indexOf(g), 1); O.tepsiArtir('pervane'); O.calistirHazir(d.fanlar.length >= 1); }
    }
  }
  function calistir4(d, O) { if (!d) return; d.ruz = true; d.ruzT = 0; ses(O, 'pervane', 0.7); ses(O, 'ruzgar', 0.5); }
  function sifirla4(d, O) {
    if (!d) return; d.ruz = false; d.bitti = false; d.kazT = -1; d.ruzT = 0;
    d.mill.forEach(function (m) { m.p = 0; m.w = 0; m.sevinc = 0; });
    ses(O, 'pervane', 0); ses(O, 'ruzgar', 0); O.calistirHazir(d.fanlar.length >= 1);
  }
  function oto4(d, O) {
    if (!d || d.ruz) return;
    while (d.fanlar.length) { d.fanlar.pop(); O.tepsiArtir('pervane'); }
    O.tepsiAzalt('pervane'); O.tepsiAzalt('pervane');
    d.fanlar.push({ id: 0, x: 500, y: 640, ang: 0, hiz: 0 }); d.fanlar.push({ id: 1, x: 600, y: 390, ang: 0, hiz: 0 });
    O.calistirHazir(true); O.calistirBas();
  }
  function temizle4(d, O) { ses(O, 'pervane', 0); ses(O, 'ruzgar', 0); }
  function ipucu4(d, O) {
    if (!d) return; var m = d.mill.filter(function (q) { return !d.fanlar.some(function (f) { return vurur(f, q); }); })[0];
    if (m) O.ipucu(m.x - 330, m.hy + 10, 110);
  }


  // ------------------------------------------------------------------ final dostları (tombul oyuncak hayvanlar)
  var DOSTLAR = [
    { tur: 'ordek', renk: '#ffd45c', karin: '#fff3b0' }, { tur: 'tavsan', renk: '#fff7e6', karin: '#ffd1dc' },
    { tur: 'ayi', renk: '#ff9f8c', karin: '#ffd9cc' }, { tur: 'penguen', renk: '#5b79c9', karin: '#ffffff' },
    { tur: 'kedi', renk: '#b9a6ff', karin: '#e6deff' }, { tur: 'kurbaga', renk: '#7fd8b4', karin: '#d6f5e8' }, { tur: 'fil', renk: '#9fd9f0', karin: '#dff3fb' }
  ];
  function dost(c, x, y, s, k, t, ph, sev) {
    var z = Math.abs(Math.sin(t * 5.2 + ph)) * 46 * sev, sq = 1 + (z < 3 ? 0.06 : 0);
    c.save(); c.translate(x, y - z); c.scale(s, s * sq);
    c.fillStyle = 'rgba(43,74,107,.16)'; c.beginPath(); c.ellipse(0, z + 4, 40 - z * 0.3, 9, 0, 0, TAU); c.fill();
    var kolA = sev ? -1.1 + Math.sin(t * 9 + ph) * 0.35 : 0.3;
    [-1, 1].forEach(function (u) { c.save(); c.translate(u * 36, -30); c.rotate(u * -kolA); elips(c, 0, -14, 11, 22, 0, k.renk, 3.4); c.restore(); });
    // kulaklar / ekler (gövdenin arkasında)
    if (k.tur === 'tavsan') { elips(c, -17, -120, 11, 30, -0.15, k.renk, 3.4); elips(c, -17, -118, 5, 20, -0.15, k.karin, 0); elips(c, 17, -120, 11, 30, 0.15, k.renk, 3.4); elips(c, 17, -118, 5, 20, 0.15, k.karin, 0); }
    if (k.tur === 'ayi') { daire(c, -28, -92, 13, k.renk, 3.4); daire(c, 28, -92, 13, k.renk, 3.4); daire(c, -28, -92, 6, k.karin, 0); daire(c, 28, -92, 6, k.karin, 0); }
    if (k.tur === 'kedi') { [-1, 1].forEach(function (u) { c.beginPath(); c.moveTo(u * 12, -100); c.lineTo(u * 34, -122); c.lineTo(u * 38, -84); c.closePath(); dolu(c, k.renk, 3.4); }); }
    if (k.tur === 'fil') { elips(c, -40, -70, 20, 26, 0.2, k.renk, 3.4); elips(c, 40, -70, 20, 26, -0.2, k.renk, 3.4); }
    elips(c, 0, -38, 40, 38, 0, k.renk, 3.6);                         // gövde
    elips(c, 0, -30, 25, 26, 0, k.karin, 0);                          // karın
    elips(c, 0, -82, 38, 33, 0, k.renk, 3.6);                         // kafa
    parla(c, -14, -98, 11, 6, -0.5, 0.65);
    if (k.tur === 'ordek') { elips(c, 0, -76, 15, 8, 0, '#ff9f4a', 3); c.fillStyle = k.renk; c.beginPath(); c.arc(0, -118, 9, 0, TAU); c.fill(); c.stroke(); }
    if (k.tur === 'penguen') { elips(c, 0, -90, 24, 20, 0, '#ffffff', 0); c.beginPath(); c.moveTo(-7, -78); c.lineTo(7, -78); c.lineTo(0, -68); c.closePath(); dolu(c, '#ffb347', 2.6); }
    if (k.tur === 'kurbaga') { daire(c, -22, -112, 13, k.renk, 3.4); daire(c, 22, -112, 13, k.renk, 3.4); }
    if (k.tur === 'fil') { c.beginPath(); c.moveTo(-9, -74); c.quadraticCurveTo(-14, -42, 0, -40); c.quadraticCurveTo(10, -40, 9, -56); c.lineWidth = 15; c.lineCap = 'round'; c.strokeStyle = KON; c.stroke(); c.lineWidth = 9; c.strokeStyle = k.renk; c.stroke(); }
    if (k.tur !== 'ordek' && k.tur !== 'penguen' && k.tur !== 'fil') { daire(c, 0, -74, 5, '#ff7a8a', 2.6); }
    [-1, 1].forEach(function (u) { daire(c, u * 15, -88, 9, '#fff', 2.8); c.fillStyle = KON; c.beginPath(); c.arc(u * 15 + 1, -87, 4.2, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(u * 15 + 3, -89, 1.5, 0, TAU); c.fill(); });
    [-1, 1].forEach(function (u) { c.fillStyle = 'rgba(255,122,138,.5)'; c.beginPath(); c.ellipse(u * 27, -72, 7, 4.5, 0, 0, TAU); c.fill(); });
    c.beginPath(); c.arc(0, -66, sev ? 9 : 6, 0.15 * PI, 0.85 * PI); c.lineWidth = 3; c.strokeStyle = KON; c.lineCap = 'round'; c.stroke();
    [-1, 1].forEach(function (u) { elips(c, u * 17, 0, 15, 8, 0, '#ffb347', 3); });
    c.restore();
  }
  function balon(c, x, y, r, renk, t, i) {
    c.save(); c.translate(x, y);
    c.beginPath(); c.moveTo(0, r * 1.2); c.quadraticCurveTo(Math.sin(t * 2 + i) * 12, r * 2.4, Math.sin(t * 2 + i + 1) * 8, r * 3.4); c.lineWidth = 2.4; c.strokeStyle = 'rgba(43,74,107,.55)'; c.stroke();
    c.beginPath(); c.ellipse(0, 0, r * 0.86, r, 0, 0, TAU); dolu(c, renk, 3.4);
    c.beginPath(); c.moveTo(-5, r * 1.02); c.lineTo(5, r * 1.02); c.lineTo(0, r * 1.2); c.closePath(); dolu(c, renk, 2.6);
    parla(c, -r * 0.34, -r * 0.4, r * 0.2, r * 0.32, 0.5, 0.7);
    c.restore();
  }
  function gokkusagi(c, cx, cy, R, a) {
    var ren = ['#ff8a7a', '#ffb347', '#ffd45c', '#7fd8b4', '#6fc3f2', '#b9a6ff'];
    c.save(); c.globalAlpha = a; c.lineCap = 'round';
    for (var i = 0; i < ren.length; i++) { c.beginPath(); c.arc(cx, cy, R - i * 20, PI * 1.04, PI * 1.96); c.lineWidth = 22; c.strokeStyle = ren[i]; c.stroke(); }
    c.restore();
  }

  // =================================================================== 30: BÜYÜK FİNAL
  var F = {
    golX0: 470, golX1: 770, ayakY: 884,
    sal: { x: 560 }, kumasA: { x: 420, y: 866 },
    pivot: { x: 980, y: 840 }, yari: 170, acBas: 0.32, acSon: -0.32,
    pervane: { x: 560, y: 500 }, direkU: 370,
    kite: { x: 1400, y: 430 },
    slot: { mavi: { x: 1360, y: 372 }, sari: { x: 1360, y: 500 }, kirmizi: { x: 1440, y: 372 }, yesil: { x: 1440, y: 500 } },
    renk: { mavi: '#4aa8f0', sari: '#ffd23f', kirmizi: '#ff5a5f', yesil: '#7bd35c' }
  };
  function bez(a, b, c2, t) { var u = 1 - t; return { x: u * u * a.x + 2 * u * t * b.x + t * t * c2.x, y: u * u * a.y + 2 * u * t * b.y + t * t * c2.y }; }
  function salCiz(c, x, y, s) {   // tombul tahta sal: üç yatay tahta + iki ip bağı + can simidi
    c.save(); c.translate(x, y); c.scale(s, s);
    var kl = ['#f6cf94', '#eeb878', '#f6cf94'], i;
    for (i = 0; i < 3; i++) { yuv(c, -76, -22 + i * 14, 152, 17, 8); dolu(c, kl[i], 3.5); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-58, -19 + i * 14, 54, 3.5); }
    [-42, 42].forEach(function (bx) { yuv(c, bx - 6, -25, 12, 52, 6); dolu(c, '#fff7e6', 3.2); c.strokeStyle = 'rgba(255,138,122,.8)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(bx - 3, -18); c.lineTo(bx + 3, -12); c.moveTo(bx - 3, 0); c.lineTo(bx + 3, 6); c.moveTo(bx - 3, 17); c.lineTo(bx + 3, 23); c.stroke(); });
    c.beginPath(); c.arc(60, -24, 12, 0, TAU); dolu(c, '#ff8a7a', 3.2); c.beginPath(); c.arc(60, -24, 4.5, 0, TAU); dolu(c, '#fff7e6', 2.5);
    c.restore();
  }
  function ogeCiz(c, tip, x, y, s, rot, ang) {
    if (tip === 'sal') salCiz(c, x, y, s);
    else if (tip === 'pervane') cizPervane(c, x, y, 46 * s, ang || 0, 0, false);
    else esyaCiz(c, tip, x, y, s, rot || 0);
  }
  function ogeIkon(tip) {
    return function (c, r) {
      if (tip === 'sal') { c.save(); c.scale(r / 82, r / 82); salCiz(c, 0, 0, 1); c.restore(); }
      else if (tip === 'pervane') cizPervane(c, 0, 0, r * 0.8, 0.4, 0, false);
      else if (window.ESYA && ESYA.ikon) ESYA.ikon(c, tip, r);
    };
  }
  function kumasCiz(c, x, y, rot, renk, s, kivir) {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
    c.beginPath(); c.moveTo(-34, -22); c.quadraticCurveTo(0, -30 + (kivir || 0), 34, -22); c.lineTo(0, 30); c.closePath(); dolu(c, renk, 4);
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3; c.setLineDash([6, 6]); c.beginPath(); c.moveTo(-26, -17); c.lineTo(0, 22); c.lineTo(26, -17); c.stroke(); c.setLineDash([]);
    parla(c, -12, -14, 8, 3, 0.3, 0.5);
    c.restore();
  }
  function baslat5(adaNo, O) {
    var d = { no: 5, t: 0, tut: null, gecici: [], idle: 0, bitti: false, finT: -1,
      sal: { var: false, t0: 0 }, ters: { var: false, t0: 0, tip: null, x: 0, y: 0 }, per: { var: false, t0: 0, ang: 0 },
      parca: { mavi: false, sari: false, kirmizi: false }, sevinc: 0, otoYapildi: false };
    O.tepsi([
      { tip: 'sal', adet: 1, ikon: ogeIkon('sal') }, { tip: 'pervane', adet: 1, ikon: ogeIkon('pervane') }
    ]);
    O.calistirVar(false);
    O.feza('goster', 1.6);
    return d;
  }
  function parcaSay(d) { return (d.parca.mavi ? 1 : 0) + (d.parca.kirmizi ? 1 : 0); }
  function bolge5(x, y) {
    if (x > F.golX0 - 60 && x < F.golX1 + 20 && y > 700) return 'gol';
    if (Math.hypot(x - F.pervane.x, y - F.pervane.y) < 190) return 'pervane';
    return null;
  }
  function birak5(d, O, tip, x, y) {
    var b = bolge5(x, y);
    d.idle = 0;
    function geri(tur, sure) { d.gecici.push({ tip: tip, x: x, y: y, t0: d.t, tur: tur, sure: sure }); fxe('hoppala', x, y, {}); ses(O, 'tik', 0.35); O.feza('dusun', 1.2); }
    if (b === 'gol') {
      if (tip === 'sal' && !d.sal.var) { d.sal.var = true; d.sal.t0 = d.t; ses(O, 'plop', 0.7); fxe('su', F.sal.x, F.ayakY, {}); ses(O, 'su', 0.6); return; }
      if (tip === 'tas' || tip === 'agirlik_5') { geri('bat', 1.5); ses(O, 'plop', 0.7); fxe('su', x, F.ayakY, {}); fxe('kabarcik', x, F.ayakY + 20, {}); ses(O, 'su', 0.6); return; }
      if (tip === 'tuy') { geri('yuz', 1.7); ses(O, 'plop', 0.3); return; }
      geri('don', 0.7); return;
    }
    if (b === 'pervane') {
      if (tip === 'pervane' && !d.per.var && !d.sal.var) { geri('don', 0.7); return; }
      if (tip === 'pervane' && !d.per.var) { d.per.var = true; d.per.t0 = Math.max(d.t, d.sal.t0 + 1.9); ses(O, 'pervane', 0.7); ses(O, 'ruzgar', 0.5); return; }
      geri('don', 0.7); return;
    }
    O.tepsiArtir(tip);
  }
  function guncelle5(d, dt, O) {
    d.t += dt;
    d.idle += dt;
    for (var i = d.gecici.length - 1; i >= 0; i--) { var g = d.gecici[i]; if (d.t - g.t0 > g.sure) { O.tepsiArtir(g.tip); d.gecici.splice(i, 1); } }
    if (d.per.var && d.t >= d.per.t0) d.per.ang += dt * 15;
    // parçaların tamamlanması
    if (d.sal.var && !d.parca.mavi && d.t - d.sal.t0 > 3.0) { d.parca.mavi = true; ses(O, 'pirilti', 0.5); fxe('pirilti', F.slot.mavi.x, F.slot.mavi.y, {}); O.feza('sevin', 1.4); }
    if (d.per.var && !d.parca.kirmizi && d.t - d.per.t0 > 3.0) { d.parca.kirmizi = true; fxe('pirilti', F.slot.kirmizi.x, F.slot.kirmizi.y, {}); O.feza('sevin', 1.4); ses(O, 'ruzgar', 0); ses(O, 'pervane', 0); }
    if (!d.bitti && d.finT < 0 && parcaSay(d) === 2) { d.finT = d.t; d.fxn = 0; ses(O, 'can', 0.7); ses(O, 'vagon', 0.4); O.feza('sevin', 6); fxe('konfeti', F.kite.x, F.kite.y - 120, { adet: 40 }); fxe('tepe', F.kite.x, F.kite.y, { yon: 1 }); fxe('kalp', F.kite.x, F.kite.y - 60, { adet: 8 }); }
    if (d.finT >= 0) {
      var ft = d.t - d.finT, P = [[0.6, 'ses', 'zil'], [0.9, 'havai', 1150, 190, '#ffd45c'], [1.4, 'havai', 1500, 140, '#ff8a7a'], [1.9, 'konfeti', 1300, 120], [2.3, 'havai', 900, 160, '#b9a6ff'], [2.8, 'havai', 1400, 230, '#7fd8b4'], [3.2, 'konfeti', 800, 150]];
      while (d.fxn < P.length && ft >= P[d.fxn][0]) {
        var q = P[d.fxn++];
        if (q[1] === 'ses') ses(O, q[2], 0.6);
        else if (q[1] === 'havai') { fxe('havai', q[2], q[3], { renk: q[4], olcek: 1.2 }); ses(O, 'pirilti', 0.4); }
        else fxe('konfeti', q[2], q[3], { adet: 34 });
      }
    }
    if (d.finT >= 0 && !d.bitti && d.t - d.finT > 3.6) { d.bitti = true; O.kazandi(); }
    // ipucu: uzun süre dokunulmazsa
    if (d.idle > 16 && !d.bitti) {
      d.idle = 0;
      if (!d.sal.var) O.ipucu(F.sal.x, F.ayakY - 10, 110); else if (!d.per.var) O.ipucu(F.pervane.x, F.pervane.y, 110);
    }
  }
  function sagUc(a) { return { x: F.pivot.x + Math.cos(a) * F.yari, y: F.pivot.y + Math.sin(a) * F.yari }; }
  function tersAci(d) {
    if (!d.ters.var) return F.acBas; var u = (d.t - d.ters.t0 - 0.4) / 0.35; return lerp(F.acBas, F.acSon, es(u));
  }
  function ciz5(d, c, O) {
    if (!d) return; var t = O.zaman();
    if (!(d.finT >= 0)) surCiz(d, c, d.t);
    // ------ GÖL (yumuşak, doğal gölet: kıyı çimen, nilüfer)
    c.save();
    var gx0 = F.golX0 - 14, gx1 = F.golX1 + 14, gm = (gx0 + gx1) / 2;
    c.beginPath(); c.moveTo(gx0, YER - 4); c.bezierCurveTo(gx0 - 26, 950, gx0 + 40, 996, gm, 996); c.bezierCurveTo(gx1 - 40, 996, gx1 + 26, 950, gx1, YER - 4); c.closePath();
    var gg = c.createLinearGradient(0, YER, 0, 996); gg.addColorStop(0, '#8fdcf4'); gg.addColorStop(0.5, '#4fb4e0'); gg.addColorStop(1, '#2f8fc8'); c.fillStyle = gg; c.fill();
    c.save(); c.clip(); c.fillStyle = 'rgba(255,255,255,.16)'; for (var wi = 0; wi < 5; wi++) { c.beginPath(); c.ellipse(F.golX0 + 70 + wi * 50, 930 + (wi % 2) * 34, 28, 6, 0, 0, TAU); c.fill(); } c.restore();
    c.beginPath(); c.moveTo(gx0, YER - 4); c.bezierCurveTo(gx0 - 26, 950, gx0 + 40, 996, gm, 996); c.bezierCurveTo(gx1 - 40, 996, gx1 + 26, 950, gx1, YER - 4);
    c.lineCap = 'round'; c.lineWidth = 20; c.strokeStyle = '#7cc957'; c.stroke(); c.lineWidth = 9; c.strokeStyle = '#a6e07a'; c.stroke();
    c.restore();
    // kıyı çimen tutamları + sazlık + nilüferler
    c.save(); c.lineCap = 'round'; c.strokeStyle = '#3f8a2c'; c.lineWidth = 4;
    [[gx0 - 10, YER - 2], [gx0 + 6, YER + 20], [gx1 + 8, YER - 2], [gx1 - 8, YER + 22]].forEach(function (q, i) {
      c.beginPath(); for (var k = -1; k <= 1; k++) { c.moveTo(q[0] + k * 7, q[1] + 8); c.lineTo(q[0] + k * 10 + k * 3, q[1] - 22 - (k === 0 ? 8 : 0) + Math.sin(t * 1.5 + i) * 2); } c.stroke();
    });
    [[F.golX0 + 20, 922, 1.0, 0], [F.golX1 - 24, 936, 0.85, 1], [F.golX0 + 250, 958, 0.7, 2]].forEach(function (n) {
      var ny = n[1] + Math.sin(t * 1.4 + n[3]) * 2;
      c.beginPath(); c.ellipse(n[0], ny, 30 * n[2], 10 * n[2], 0, 0.25, TAU - 0.25); c.lineTo(n[0], ny); c.closePath(); dolu(c, '#5cc24a', 3);
      if (n[3] !== 1) { c.fillStyle = '#ff9ec0'; c.strokeStyle = KON; c.lineWidth = 2.4; for (var p = -1; p <= 1; p++) { c.beginPath(); c.ellipse(n[0] + p * 7 * n[2], ny - 9 * n[2], 5 * n[2], 9 * n[2], p * 0.5, 0, TAU); c.fill(); c.stroke(); } }
    });
    c.restore();
    // ------ parlayan yuvalar (boş hedefler)
    (function () {
      var H = [[!d.sal.var, F.sal.x, F.ayakY - 12, 120], [!d.per.var && d.sal.var && d.t - d.sal.t0 > 1.7, F.pervane.x, F.pervane.y, 90]];
      for (var hi = 0; hi < H.length; hi++) {
        if (!H[hi][0]) continue;
        var pu = 0.5 + 0.5 * Math.sin(t * 3 + hi), rr = H[hi][3] + 18 * pu;
        var gr = c.createRadialGradient(H[hi][1], H[hi][2], 10, H[hi][1], H[hi][2], rr);
        gr.addColorStop(0, 'rgba(255,240,150,.75)'); gr.addColorStop(1, 'rgba(255,240,150,0)');
        c.fillStyle = gr; c.beginPath(); c.arc(H[hi][1], H[hi][2], rr, 0, TAU); c.fill();
      }
    })();
    // ------ UÇURTMA (altı + ip)
    var ky = 0;
    var fu = d.finT >= 0 ? d.t - d.finT : -1;
    if (fu >= 0) {
      ky = -105 * es(fu / 3.0) + Math.sin(t * 1.6) * 6 * es((fu - 3) / 1);
      gokkusagi(c, 820, 700, 640, es((fu - 0.3) / 1.4) * 0.85);
    }
    var kmax = 1.15;
    try { var KK2 = window.OYUN && window.OYUN.kamera && window.OYUN.kamera(); if (KK2 && KK2.s > 0 && KK2.ew > 0) kmax = Math.max(1, Math.min(1.15, ((KK2.ew - KK2.ox) / KK2.s - 30 - F.kite.x) / 120)); } catch (e) {}
    var ksc = fu >= 0 ? 1 + (kmax - 1) * es(fu / 3.0) : 1;
    c.save(); c.strokeStyle = 'rgba(43,74,107,.8)'; c.lineWidth = 3; c.beginPath(); c.moveTo(F.kite.x, F.kite.y + 210 * ksc + ky); c.quadraticCurveTo(F.kite.x + 24, (F.kite.y + 210 * ksc + ky + 880) / 2, F.kite.x, 880); c.stroke();
    daire(c, F.kite.x, 884, 13, '#8b78e6', 3.5);
    c.restore();
    c.save(); c.translate(0, ky); c.translate(F.kite.x, F.kite.y); c.scale(ksc, ksc); c.translate(-F.kite.x, -F.kite.y);
    var kx = F.kite.x, kyy = F.kite.y;
    var rvt = d.per.var ? d.t - d.per.t0 : -1, rp = d.parca.kirmizi ? 1 : (rvt > 0.8 ? es((rvt - 0.8) / 1.8) : 0);
    if (rvt > 0) { c.translate(kx, kyy + 210); c.rotate((0.07 + Math.sin(t * 3) * 0.025) * es(rvt / 0.8)); c.translate(-kx, -kyy - 210); }
    var quad = {
      mavi: [[kx, kyy - 180], [kx - 120, kyy], [kx, kyy]], kirmizi: [[kx, kyy - 180], [kx + 120, kyy], [kx, kyy]],
      sari: [[kx - 120, kyy], [kx, kyy + 210], [kx, kyy]], yesil: [[kx + 120, kyy], [kx, kyy + 210], [kx, kyy]]
    };
    ['mavi', 'kirmizi', 'sari', 'yesil'].forEach(function (k) {
      var q = quad[k], dolu1 = k === 'yesil' || k === 'sari' || d.parca[k];
      c.beginPath(); c.moveTo(q[0][0], q[0][1]); c.lineTo(q[1][0], q[1][1]); c.lineTo(q[2][0], q[2][1]); c.closePath();
      if (dolu1) { c.fillStyle = F.renk[k]; c.fill(); }
      else if (k === 'kirmizi' && rp > 0) { c.fillStyle = 'rgba(255,255,255,.4)'; c.fill(); c.fillStyle = F.renk[k]; c.globalAlpha = 0.32 + 0.68 * rp; c.fill(); c.globalAlpha = 1; }
      else { c.fillStyle = 'rgba(255,255,255,.4)'; c.fill(); c.fillStyle = F.renk[k]; c.globalAlpha = 0.32; c.fill(); c.globalAlpha = 1; kalinCerceve(c, F.renk[k]); }
    });
    c.beginPath(); c.moveTo(kx, kyy - 180); c.lineTo(kx + 120, kyy); c.lineTo(kx, kyy + 210); c.lineTo(kx - 120, kyy); c.closePath(); c.lineWidth = 5; c.strokeStyle = KON; c.lineJoin = 'round'; c.stroke();
    c.beginPath(); c.moveTo(kx, kyy - 180); c.lineTo(kx, kyy + 210); c.moveTo(kx - 120, kyy); c.lineTo(kx + 120, kyy); c.lineWidth = 4; c.stroke();
    // kuyruk
    c.beginPath(); c.moveTo(kx, kyy + 210); for (var k2 = 1; k2 <= 7; k2++) c.lineTo(kx + Math.sin(t * 1.5 + k2 * 0.9) * 16, kyy + 210 + k2 * 22); c.lineWidth = 2.5; c.strokeStyle = 'rgba(43,74,107,.8)'; c.stroke();
    for (k2 = 1; k2 <= 6; k2++) { var bx = kx + Math.sin(t * 1.5 + k2 * 0.9) * 16, by = kyy + 210 + k2 * 22; c.fillStyle = ['#ff7a8a', '#ffd23f', '#4cc3f0'][k2 % 3]; c.beginPath(); c.moveTo(bx - 11, by - 7); c.lineTo(bx + 11, by + 7); c.lineTo(bx + 11, by - 7); c.lineTo(bx - 11, by + 7); c.closePath(); c.fill(); c.lineWidth = 2; c.strokeStyle = KON; c.stroke(); }
    c.restore();
    // ------ SAL / mavi kumaş
    var mavi = d.parca.mavi;
    var yuzey = F.ayakY - 2 + Math.sin(t * 2) * 2;
    if (d.sal.var) {
      var us = d.t - d.sal.t0, sx = F.sal.x, sy = yuzey - 10, kx2 = F.kumasA.x, ky2 = F.kumasA.y;
      if (us < 0.5) { sy = lerp(yuzey - 220, yuzey - 10, es(us / 0.5)); }
      salCiz(c, sx, sy, 1);
      if (!mavi) {
        var kp, hopX = 500, hopY = yuzey - 58;
        if (us < 0.5) kp = { x: kx2, y: ky2 };
        else if (us < 1.2) { var q0 = (us - 0.5) / 0.7; kp = bez({ x: kx2, y: ky2 }, { x: (kx2 + hopX) / 2, y: 760 }, { x: hopX, y: hopY }, es(q0)); }
        else if (us < 1.8) kp = { x: hopX, y: hopY };
        else { var q2 = (us - 1.8) / 1.2; kp = bez({ x: hopX, y: hopY }, { x: 900, y: 150 }, F.slot.mavi, es(Math.min(1, q2))); }
        kumasCiz(c, kp.x, kp.y, us > 1.8 ? es(Math.min(1, (us - 1.8) / 1.2)) * 6 : 0.1, F.renk.mavi, us > 1.8 ? lerp(0.9, 0.6, es((us - 1.8) / 1.2)) : 0.9, us > 1.8 ? Math.sin(t * 14) * 5 : 0);
      }
    } else {
      // hedef gösterge: su üstünde silik sal
      c.save(); c.beginPath(); c.ellipse(F.sal.x, yuzey - 12, 128, 54, 0, 0, TAU); kalinCerceve(c, '#ff8a3d');
      c.globalAlpha = 0.7; salCiz(c, F.sal.x, yuzey - 12, 1.2); c.globalAlpha = 1; c.restore();
      kumasCiz(c, F.kumasA.x, F.kumasA.y, 0.1, F.renk.mavi, 0.9, 0);
    }
    // su ön çizgisi
    c.save(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 4; c.beginPath();
    for (var x = F.golX0; x <= F.golX1; x += 10) { var yq = yuzey + Math.sin(x * 0.05 + t * 2) * 3; if (x === F.golX0) c.moveTo(x, yq); else c.lineTo(x, yq); } c.stroke(); c.restore();
    // ------ PERVANE direği: sal yokken suya yatık, sal gelince salın üstünde dikilir
    var per = F.pervane, pu = d.sal.var ? es((d.t - d.sal.t0 - 0.6) / 1.0) : 0;
    var th = lerp(-0.3, 0, pu), pbx = F.sal.x, pby = lerp(975, yuzey - 18, pu);
    var ptx = pbx + Math.sin(th) * F.direkU, pty = pby - Math.cos(th) * F.direkU;
    c.save(); c.lineCap = 'round';
    function direk() {
      c.strokeStyle = KON; c.lineWidth = 28; c.beginPath(); c.moveTo(pbx, pby); c.lineTo(ptx, pty + 30 * Math.cos(th)); c.stroke();
      c.strokeStyle = '#b9a6ff'; c.lineWidth = 19; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 5; c.beginPath(); c.moveTo(pbx - 4, pby - 4); c.lineTo(ptx - 4, pty + 34 * Math.cos(th)); c.stroke();
    }
    c.save(); c.beginPath(); c.rect(0, 0, W, yuzey); c.clip(); direk(); c.restore();
    if (pu < 1) { c.save(); c.beginPath(); c.rect(0, yuzey, W, 400); c.clip(); c.globalAlpha = 0.4; direk(); c.restore(); }
    var vt = d.per.var ? d.t - d.per.t0 : -1, vw = vt > 0 ? es(vt / 0.7) : 0;
    if (pu > 0.99) {
      // rüzgâr flaması (direğe bağlı): rüzgâr yokken aşağı sarkar, rüzgârda sağa uçar
      var fa = lerp(1.35, 0.04, vw) + (vw > 0 ? Math.sin(t * 11) * 0.11 * vw : Math.sin(t * 1.5) * 0.04);
      c.save(); c.translate(ptx, pty + 96); c.rotate(fa);
      for (var fi = 0; fi < 3; fi++) {
        var x0f = fi * 30, x1f = x0f + 30, h0 = 22 - fi * 5, h1 = 22 - (fi + 1) * 5, wv = Math.sin(t * 11 - fi * 1.3) * 4 * vw;
        c.beginPath(); c.moveTo(x0f, -h0 + wv * 0.5); c.lineTo(x1f, -h1 + wv); c.lineTo(x1f, h1 + wv); c.lineTo(x0f, h0 + wv * 0.5); c.closePath(); dolu(c, fi % 2 ? '#ffffff' : '#ff8a3d', 3);
      }
      c.restore();
    }
    if (!d.per.var) {
      if (pu > 0.99 && d.t - d.sal.t0 > 1.7) { var ra = es((d.t - d.sal.t0 - 1.7) / 0.6); c.globalAlpha = ra; c.beginPath(); c.arc(per.x, per.y, 104, 0, TAU); kalinCerceve(c, '#ff8a3d'); c.globalAlpha = 0.7 * ra; cizPervane(c, per.x, per.y, 66, 0.4, 0, false); c.globalAlpha = 1; }
    } else { cizPervane(c, ptx, pty, 50, d.per.ang, vt > 0 ? 3 : 0, false); }
    c.restore();
    // pervanenin rüzgârı uçurtmaya doğru eser
    if (vt > 0) {
      var wf = d.parca.kirmizi ? 1 - es((d.t - d.per.t0 - 3.0) / 1.0) : 1;
      if (wf > 0.01) ruzgarCiz(c, per.x + 60, per.y - 130, 760, 260, t, 21, 13, 0.9 * vw * wf);
    }
    // ------ geçici (yanlış) eşyalar
    d.gecici.forEach(function (g) {
      var u2 = (d.t - g.t0) / g.sure, y = g.y, a = 1, x = g.x, s = 1, rot = 0;
      if (g.tur === 'bat') { y = lerp(g.y, 960, es(u2 * 1.3)); a = 1 - es((u2 - 0.5) * 2); }
      else if (g.tur === 'yuz') { y = yuzey - 14 + Math.sin(t * 5) * 4; x = g.x + u2 * 40; a = 1 - es((u2 - 0.7) * 3.3); }
      else if (g.tur === 'hafif') { y = lerp(g.y, 730, es(u2 * 2)) + Math.sin(t * 6) * 3; x = 840 + u2 * 20; a = 1 - es((u2 - 0.6) * 2.5); rot = Math.sin(t * 5) * 0.3; }
      else { y = g.y - Math.sin(u2 * PI) * 40; a = 1 - es(u2); }
      c.save(); c.globalAlpha = Math.max(0, a); ogeCiz(c, g.tip, x, y, s, rot, t * 4); c.restore();
    });
    // ------ BÜYÜK FİNAL: ada dostları sevinir, balonlar yükselir
    if (fu >= 0) {
      var DX = [810, 940, 1070, 1200, 1330, 1440, 1545], vsg = 0;
      try { var KK = window.OYUN && window.OYUN.kamera && window.OYUN.kamera(); if (KK && KK.s > 0 && KK.ew > 0) vsg = Math.min(0, (KK.ew - KK.ox) / KK.s - 115 - 1545); } catch (e) {}
      DX = DX.map(function (q) { return q + vsg; });
      for (var di = 0; di < DOSTLAR.length; di++) {
        var gel = es((fu - 0.2 - di * 0.18) / 0.5); if (gel <= 0) continue;
        dost(c, DX[di], 965 + (1 - gel) * 90, 0.95 * (0.4 + 0.6 * gel), DOSTLAR[di], t, di * 1.7, 1);
      }
      var BR = ['#ff8a7a', '#ffd45c', '#7fd8b4', '#6fc3f2', '#b9a6ff', '#ffb4a2', '#ff7a8a', '#9fd9f0'];
      for (var bi = 0; bi < 16; bi++) {
        var bu = ((fu - 0.4 - bi * 0.28) * 0.11) ; if (bu < 0) continue; bu = bu % 1.15;
        balon(c, 380 + ((bi * 97) % 1200) + Math.sin(t * 1.2 + bi) * 26, 940 - bu * 1150, 26 + (bi % 3) * 4, BR[bi % BR.length], t, bi);
      }
    }
    // ------ tutulan
    if (d.tut) { c.save(); c.translate(0, 0); ogeCiz(c, d.tut.tip, d.tut.x, d.tut.y, 1.3, 0, t * 4); c.restore(); }
  }
  function tepsidenAl5(d, tip, x, y, O) { if (!d || d.bitti) return; O.tepsiAzalt(tip); d.tut = { tip: tip, x: x, y: y }; d.idle = 0; O.ipucuSil && O.ipucuSil(); ses(O, 'al', 0.5); }
  function dokun5(d, tur, x, y, O) {
    if (!d) return;
    if (tur === 'surukle' && d.tut) { d.tut.x = x; d.tut.y = y; }
    else if (tur === 'birak' && d.tut) { var t = d.tut; d.tut = null; d.idle = 0; if (bandaSahne(O, x, y)) { O.tepsiArtir(t.tip); ses(O, 'birak', 0.3); return; } d.ters.x = x; birak5(d, O, t.tip, x, y); }
  }
  function oto5(d, O) {
    if (!d || d.otoYapildi) return; d.otoYapildi = true;
    [['sal', 560, 880], ['pervane', F.pervane.x, F.pervane.y]].forEach(function (a) { if (O.tepsiSayi(a[0]) > 0) { O.tepsiAzalt(a[0]); birak5(d, O, a[0], a[1], a[2]); } });
  }
  function ipucu5(d, O) {
    if (!d) return;
    if (!d.sal.var) O.ipucu(F.sal.x, F.ayakY - 10, 110); else if (!d.per.var) O.ipucu(F.pervane.x, F.pervane.y, 110);
  }
  function temizle5(d, O) { ses(O, 'pervane', 0); ses(O, 'ruzgar', 0); }

  // ------------------------------------------------------------------ "NE İSTİYOR?" düşünce balonu (yazısız, resimli)
  function yumurtaMini(c, x, y, s) { yumurta(c, x, y, 0, s, '#fff1cf'); }
  function ic26(c, t) {
    c.save(); c.strokeStyle = '#8fcdf0'; c.lineWidth = 5; c.lineCap = 'round';
    [[-100, -52, -60], [-104, 4, -66], [-98, 50, -62]].forEach(function (w, i) { c.beginPath(); c.moveTo(w[0], w[1]); c.quadraticCurveTo(w[0] + 18, w[1] - 12 + Math.sin(t * 2 + i) * 3, w[0] + 40, w[1]); c.stroke(); });
    c.restore();
    c.beginPath(); c.moveTo(-40, 6); c.lineTo(40, 6); c.lineTo(32, 46); c.lineTo(-32, 46); c.closePath(); dolu(c, '#ffa89a', 4);
    yuv(c, -48, -4, 96, 18, 9); dolu(c, '#ffd45c', 4);
    c.save(); c.translate(64, 0);
    var P0 = { x: -150, y: 40 }, P1 = { x: -70, y: -120 }, P2 = { x: -6, y: -10 };
    c.setLineDash([9, 9]); c.strokeStyle = '#ff8a3d'; c.lineWidth = 5; c.beginPath(); c.moveTo(P0.x, P0.y); c.quadraticCurveTo(P1.x, P1.y, P2.x, P2.y); c.stroke(); c.setLineDash([]);
    c.restore();
    c.save(); c.translate(64, 0);
    esyaCiz(c, 'tuy', -112, 12, 0.95, -0.5); esyaCiz(c, 'yaprak', -52, -46, 0.9, 0.25);
    c.restore();
    c.fillStyle = '#ff8a3d'; c.strokeStyle = KON; c.lineWidth = 3; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(52, -6); c.lineTo(76, -6); c.lineTo(64, 14); c.closePath(); c.fill(); c.stroke();
  }
  function kalinOk(c, x, y, w, h) {   // kalın yeşil yukarı ok; (x,y) = ortası
    c.save(); c.translate(x, y); c.beginPath();
    c.moveTo(0, -h / 2); c.lineTo(w / 2, -h * 0.05); c.lineTo(w * 0.2, -h * 0.05); c.lineTo(w * 0.2, h / 2); c.lineTo(-w * 0.2, h / 2); c.lineTo(-w * 0.2, -h * 0.05); c.lineTo(-w / 2, -h * 0.05); c.closePath();
    dolu(c, '#5cc84a', 6); c.restore();
  }
  function ic27(c, t) {
    c.beginPath(); c.moveTo(-150, 70); c.lineTo(-150, 66); c.lineTo(-20, 56); c.lineTo(150, 56); c.lineTo(150, 70); c.closePath(); dolu(c, '#7ad254', 5);
    c.strokeStyle = KON; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(96, 56); c.lineTo(96, -56); c.stroke();
    c.beginPath(); c.moveTo(96, -56); c.lineTo(134, -42); c.lineTo(96, -26); c.closePath(); dolu(c, '#ff5a5f', 5);
    c.save(); c.translate(6, 56); c.scale(0.62, 0.62); arabaCiz(c, 0, 0, 0, 0, 'yelken_k', t, true, true); c.restore();
    kalinOk(c, -106, 6 + Math.sin(t * 2.4) * 4, 64, 100);
  }
  function ic28(c, t) {
    [-52, 52].forEach(function (x, i) {
      elips(c, x, 52, 46, 17, 0, '#ff8a7a', 3.5);
      c.save(); c.translate(0, 0); parasut(c, x, 14 + Math.sin(t * 2 + i) * 3, 1, Math.sin(t * 1.5 + i) * 0.4, 0.4); c.restore();
      yumurtaMini(c, x, 20 + Math.sin(t * 2 + i) * 3, 0.5);
    });
    c.fillStyle = '#ffd45c'; c.strokeStyle = KON; c.lineWidth = 3; c.lineJoin = 'round';
  }
  function ic29(c, t) {
    cuval(c, -28, 14 + Math.sin(t * 2.4) * 3, 1.45, 0);
    kalinOk(c, 84, 4, 64, 106);
  }
  function ic30(c, t) {
    c.save(); c.translate(0, -6); c.rotate(Math.sin(t * 1.3) * 0.06);
    var kx = 0, ky = 0, T = [-62, 0], R = [48, 0], B = [0, 58], L = [-48, 0], Mm = [0, 0];
    var Q = [['#4aa8f0', T, L], ['#ff5a5f', T, R], ['#ffd23f', B, L], ['#7bd35c', B, R]];
    Q.forEach(function (q) { c.beginPath(); c.moveTo(q[1][0], q[1][1]); c.lineTo(q[2][0], q[2][1]); c.lineTo(0, 0); c.closePath(); c.fillStyle = q[0]; c.fill(); });
    c.beginPath(); c.moveTo(0, -62); c.lineTo(48, 0); c.lineTo(0, 58); c.lineTo(-48, 0); c.closePath(); c.lineWidth = 4; c.strokeStyle = KON; c.lineJoin = 'round'; c.stroke();
    c.beginPath(); c.moveTo(0, -62); c.lineTo(0, 58); c.moveTo(-48, 0); c.lineTo(48, 0); c.lineWidth = 3; c.stroke();
    c.beginPath(); c.moveTo(0, 58); for (var k = 1; k <= 4; k++) c.lineTo(Math.sin(t * 1.5 + k * 0.9) * 9, 58 + k * 10); c.lineWidth = 2.5; c.strokeStyle = 'rgba(43,74,107,.85)'; c.stroke();
    [1, 3].forEach(function (k) { var bx = Math.sin(t * 1.5 + k * 0.9) * 9, by = 58 + k * 10; c.fillStyle = k === 1 ? '#ff7a8a' : '#4cc3f0'; c.beginPath(); c.moveTo(bx - 8, by - 5); c.lineTo(bx + 8, by + 5); c.lineTo(bx + 8, by - 5); c.lineTo(bx - 8, by + 5); c.closePath(); c.fill(); });
    parla(c, -16, -22, 8, 4, -0.7, 0.55);
    c.restore();
    c.fillStyle = '#ffd45c'; c.strokeStyle = KON; c.lineWidth = 2.6; c.lineJoin = 'round';
    [[78, -44, 13], [-80, -30, 10]].forEach(function (s, i) { c.save(); c.translate(s[0], s[1]); c.rotate(t * 0.5 + i); c.beginPath(); for (var j = 0; j < 8; j++) { var r = j % 2 ? s[2] * 0.45 : s[2], a = j * PI / 4; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); c.restore(); });
    c.strokeStyle = '#8fcdf0'; c.lineWidth = 5; c.lineCap = 'round';
    [[-104, 10], [-100, 34]].forEach(function (w, i) { c.beginPath(); c.moveTo(w[0], w[1]); c.quadraticCurveTo(w[0] + 16, w[1] - 10 + Math.sin(t * 2 + i) * 3, w[0] + 36, w[1]); c.stroke(); });
  }
  var BAL = {
    1: { ic: ic26, a: { x: 1370, y: 880 }, big: { x: 1280, y: 520 }, mini: { x: 1370, y: 640 } },
    2: { ic: ic27, a: { x: 1330, y: 540 }, big: { x: 1100, y: 250 }, mini: { x: 1290, y: 390 } },
    3: { ic: ic28, a: { x: 700, y: 880 }, big: { x: 880, y: 560 }, mini: { x: 700, y: 700 } },
    4: { ic: ic29, a: { x: 1360, y: 330 }, big: { x: 950, y: 200 }, mini: { x: 1080, y: 225 } },
    5: { ic: ic30, a: { x: 1400, y: 430 }, big: { x: 1080, y: 200 }, mini: { x: 1170, y: 130 } }
  };
  var BAL_M = 0.85, BAL_B = 1.45;
  function balPos(d) {
    var P = BAL[d.no]; if (!P) return null;
    if (d.no === 3 && d.yumurtalar && d.yumurtalar.length) {
      var ax = 0; d.yumurtalar.forEach(function (e) { ax += e.yuva; }); ax /= d.yumurtalar.length;
      return { ic: P.ic, a: { x: ax, y: 880 }, big: { x: ax + 190, y: 520 }, mini: { x: ax, y: 640 } };
    }
    return P;
  }
  function balSinir(x, y, sc) {   // ekranda görünen sahne alanının içinde kalsın (dikeyde yanlar kırpılır; üst kenarda bulut kesilmesin)
    try {
      var K = window.OYUN && window.OYUN.kamera && window.OYUN.kamera();
      if (K && K.s > 0 && K.ew > 0) {
        var m = 16 / K.s, x0 = -K.ox / K.s + m, x1 = (K.ew - K.ox) / K.s - m, y0 = -K.oy / K.s + m;
        x = cl(x, x0 + 162 * sc, Math.max(x0 + 162 * sc, x1 - 162 * sc)); y = Math.max(y0 + 118 * sc, y);
      }
    } catch (e) {}
    return { x: x, y: y };
  }
  function balKazandi(d, O) {
    var du = ''; try { du = O.durum && O.durum(); } catch (e) {}
    return du === 'kazandi' || d.kazT >= 0 || d.finT >= 0 || (d.no === 2 && d.sevin === true);
  }
  function bulutCiz(c, w, h, lw) {
    var rx = w * 0.36, ry = h * 0.32, n = 10, L = [];
    for (var i = 0; i < n; i++) { var a = i * TAU / n + 0.3; L.push([Math.cos(a) * rx, Math.sin(a) * ry, h * (0.17 + 0.03 * ((i * 7) % 3))]); }
    c.lineJoin = 'round'; c.strokeStyle = KON; c.lineWidth = lw;
    c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); c.stroke();
    L.forEach(function (q) { c.beginPath(); c.arc(q[0], q[1], q[2], 0, TAU); c.stroke(); });
    c.fillStyle = '#ffffff';
    c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); c.fill();
    L.forEach(function (q) { c.beginPath(); c.arc(q[0], q[1], q[2], 0, TAU); c.fill(); });
    c.fillStyle = 'rgba(160,205,240,.28)'; c.beginPath(); c.ellipse(0, h * 0.30, w * 0.34, h * 0.07, 0, 0, TAU); c.fill();
  }
  function kalpCiz(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.beginPath(); c.moveTo(0, 30); c.bezierCurveTo(-70, -12, -40, -60, 0, -26); c.bezierCurveTo(40, -60, 70, -12, 0, 30); c.closePath(); dolu(c, '#ff6f8f', 5);
    parla(c, -22, -26, 12, 6, -0.6, 0.65);
    c.restore();
  }
  function balonCiz(d, c, O) {
    var P = balPos(d); if (!P || !d) return;
    var t = O.zaman(), b = d.bal;
    if (!b) b = d.bal = { t0: t, T0: t + 0.3, gor: false, win: -1, kalp: false };
    var age = t - b.t0, u = t - b.T0, k = 0;
    // hedef ilk 2 sn yumuşakça parlar
    if (age < 2.4 && b.win < 0) {
      var ga = 0.6 * (1 - es((age - 1.5) / 0.9)) * es(age / 0.3), gr = 96 + Math.sin(age * 4.5) * 10;
      c.save(); var g = c.createRadialGradient(P.a.x, P.a.y - 40, 8, P.a.x, P.a.y - 40, gr * 1.6);
      g.addColorStop(0, 'rgba(255,232,120,' + ga + ')'); g.addColorStop(1, 'rgba(255,232,120,0)'); c.fillStyle = g;
      c.beginPath(); c.arc(P.a.x, P.a.y - 40, gr * 1.6, 0, TAU); c.fill(); c.restore();
    }
    if (u >= 0) {
      if (u < 0.45) k = es(u / 0.45); else if (u < 4.0) k = 1; else if (u < 4.6) k = 1 - es((u - 4.0) / 0.6); else k = 0;
      if (u > 0.3) b.gor = true;
    } else if (!b.gor) return;
    var kazan = balKazandi(d, O), al = b.gor ? 1 : es(u / 0.2), wT = 0;
    if (kazan) { if (b.win < 0) b.win = t; wT = t - b.win; k *= 1 - es(wT / 0.35); al *= 1 - es(wT / 0.35); }
    else b.win = -1;
    var sc = lerp(BAL_M, BAL_B, k) * (1 + 0.07 * Math.sin(PI * k)), cx = lerp(P.mini.x, P.big.x, k), cy = lerp(P.mini.y, P.big.y, k);
    var sn = balSinir(cx, cy, sc); cx = sn.x; cy = sn.y;
    BALKUTU = (al > 0.05) ? [{ x0: cx - 165 * sc, x1: cx + 165 * sc, y0: cy - 115 * sc, y1: cy + 115 * sc }] : [];
    if (k < 0.05) { var bob = Math.sin(t * 2.2) * 5; cy += bob; sc *= 1 + 0.04 * Math.sin(t * 3); }
    if (al > 0.01) {
      c.save(); c.globalAlpha = Math.min(1, al);
      // kuyruk: küçük baloncuklar hedefe doğru
      if (k > 0.2) {
        var dx = P.a.x - cx, dy = P.a.y - 40 - cy, D = Math.hypot(dx, dy) || 1, ux = dx / D, uy = dy / D;
        [[160, 20], [198, 14], [230, 9]].forEach(function (q) {
          if (q[0] + 20 > D) return;
          c.save(); c.globalAlpha = Math.min(1, al) * es((k - 0.2) / 0.5); c.beginPath(); c.arc(cx + ux * q[0], cy + uy * q[0], q[1], 0, TAU);
          c.fillStyle = '#fff'; c.fill(); c.lineWidth = 5; c.strokeStyle = KON; c.stroke(); c.restore();
        });
      }
      c.translate(cx, cy); c.scale(sc, sc);
      bulutCiz(c, 310, 210, 9 / Math.max(0.7, sc));
      c.save(); c.beginPath(); c.ellipse(0, 0, 150, 92, 0, 0, TAU); c.clip(); P.ic(c, t); c.restore();
      c.restore();
    }
    if (kazan && wT > 0.15) {
      if (!b.kalp) { b.kalp = true; fxe('kalp', P.mini.x, P.mini.y, { adet: 4 }); }
      var hs = es((wT - 0.15) / 0.4) * (1 + 0.16 * Math.sin(PI * cl((wT - 0.15) / 0.5, 0, 1))) * (1 + 0.05 * Math.sin(t * 5));
      kalpCiz(c, P.mini.x, P.mini.y - 4 - Math.min(14, wT * 10), 1.1 * hs);
    }
  }
  function balTik(d, x, y, O) {
    var P = balPos(d), b = d && d.bal; if (!P || !b || b.win >= 0 || !b.gor) return false;
    var t = O.zaman(), u = t - b.T0;
    if (u < 4.0 && u > 0.2) { if (Math.hypot(x - P.big.x, y - P.big.y) < 200) { b.T0 = t - 4.0; return true; } return false; }
    if (u >= 4.6 && Math.hypot(x - P.mini.x, y - P.mini.y) < 140) { b.T0 = t; ses(O, 'plop', 0.4); return true; }
    return false;
  }

  // ------------------------------------------------------------------ kayıt
  var OYUN = {
    1: { baslat: baslat1, guncelle: guncelle1, ciz: ciz1, dokun: dokun1, tepsidenAl: tepsidenAl1, calistir: calistir1, sifirla: sifirla1, oto: oto1, temizle: temizle1, ipucu: function (d, O) { if (d && !d.fanVar) O.ipucu(FAN1.x, FAN1.y, 100); } },
    2: { baslat: baslat2, guncelle: guncelle2, ciz: ciz2, dokun: dokun2, tepsidenAl: tepsidenAl2, calistir: calistir2, sifirla: sifirla2, oto: oto2, temizle: temizle2, ipucu: function (d, O) { if (d) O.ipucu(d.x, yL2(d.x) - 120, 130); } },
    3: { baslat: baslat3, guncelle: guncelle3, ciz: ciz3, dokun: dokun3, tepsidenAl: tepsidenAl3, calistir: calistir3, sifirla: sifirla3, oto: oto3, temizle: temizle3, ipucu: function (d, O) { if (!d) return; var e = d.yumurtalar.filter(function (q) { return !q.par; })[0]; if (e) O.ipucu(e.x, e.y, 90); } },
    4: { baslat: baslat4, guncelle: guncelle4, ciz: ciz4, dokun: dokun4, tepsidenAl: tepsidenAl4, calistir: calistir4, sifirla: sifirla4, oto: oto4, temizle: temizle4, ipucu: ipucu4 },
    5: { baslat: baslat5, guncelle: guncelle5, ciz: ciz5, dokun: dokun5, tepsidenAl: tepsidenAl5, calistir: function () {}, sifirla: function () {}, oto: oto5, temizle: temizle5, ipucu: ipucu5 }
  };
  function bolumFn(ad, adaNo) { return OYUN[adaNo] && OYUN[adaNo][ad]; }
  function cagir(ad) {
    return function (durum) {
      var a = Array.prototype.slice.call(arguments);
      var O = a[a.length - 1], no = (durum && durum.no) || (O && O.adaNo);
      var f = bolumFn(ad, no);
      if (!f) return undefined;
      try { return f.apply(null, a); } catch (e) { hata(ad + no, e); }
    };
  }
  // baslat: durum henüz yok → adaNo ile
  function baslat(adaNo, O) {
    BALKUTU = [];
    try { var dd = OYUN[adaNo].baslat(adaNo, O); dd.sur = surKur(adaNo); return dd; } catch (e) { hata('baslat' + adaNo, e); return { no: 0, t: 0 }; }
  }
  // ---- gösteren el: boşta kalınca tepsiden hedefe sürükleme (26: ~3 sn, 27-30: ~8 sn); ilk dokunuşta söner ----
  function elTip(d, O) {
    var bi = null; try { bi = window.OYUN && window.OYUN.bilgi && window.OYUN.bilgi(); } catch (e) {}
    var T = (bi && bi.tepsi) || [], kal = {}, i;
    for (i = 0; i < T.length; i++) kal[T[i].tip] = T[i].kalan;
    if (d.no === 30 && d.sal) { if (!d.sal.var && kal.sal > 0) return 'sal'; if (!d.per.var && kal.pervane > 0) return 'pervane'; }
    if (d.no === 2 && kal.yelken_b > 0) return 'yelken_b';
    for (i = 0; i < T.length; i++) if (T[i].kalan > 0) return T[i].tip;
    return null;
  }
  function elHedef(d, O) {
    if (d.no === 1) return { x: FAN1.x, y: FAN1.y };
    var h = null, f = bolumFn('ipucu', d.no);
    if (f) { var P = Object.create(O); P.ipucu = function (x, y) { if (x == null || x !== x) return; h = { x: x, y: y }; }; P.gosterEl = function () {}; try { f(d, P); } catch (e) {} }
    return h;
  }
  function elGuncelle(d, dt, O) {
    if (!d || d.bitti || d.kazT >= 0 || !window.ARAYUZ || !ARAYUZ.tepsiNoktasi) return;
    var du = null; try { du = O.durum && O.durum(); } catch (e) {}
    var ds = du && (du.durum || du); if (typeof ds === 'object') ds = ds.durum;
    if (ds && ds !== 'kur') { d.bosT = 0; d.elAcik = false; return; }
    if (d.basili) { d.bosT = 0; d.elAcik = false; return; }
    d.bosT = (d.bosT || 0) + dt;
    var esik = d.dokundu ? 8 : (d.no === 1 ? 3 : 8);
    if (d.bosT < esik) return;
    if (d.bosT - (d.elSon || 0) < 1 && d.elAcik) return;
    var tip = elTip(d, O), h = elHedef(d, O); if (!tip || !h) { d.elAcik = false; return; }
    var tp = ARAYUZ.tepsiNoktasi(tip); if (!tp) return;
    var s0 = O.ekranSahne(tp.x, tp.y);
    d.elAcik = true; d.elSon = d.bosT; d.elH = h;
    O.gosterEl(s0.x, s0.y, h.x, h.y);
  }
  function elIsaret(d, c) {   // hedefte belirgin, kalın, renkli (yanıp sönmeyen) halka
    if (!d || !d.elAcik || !d.elH) return;
    var x = d.elH.x, y = d.elH.y, n = 0.5 + 0.5 * Math.sin((d.t || 0) * 3), r = 70 + n * 8;
    c.save(); c.lineCap = 'round';
    c.fillStyle = 'rgba(255,240,150,0.28)'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.setLineDash([22, 16]); c.lineDashOffset = -(d.t || 0) * 30;
    c.strokeStyle = KON; c.lineWidth = 14; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
    c.strokeStyle = '#ffd23f'; c.lineWidth = 8; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
    c.restore();
  }
  function ciz(durum, c, O) { var f = bolumFn('ciz', durum && durum.no); if (f) f(durum, c, O); try { elIsaret(durum, c); } catch (e) { hata('elIsaret', e); } try { balonCiz(durum, c, O); } catch (e) { hata('balon', e); } }

  ADALAR.push({
    id: 'ruzgar', sira: 6, ad: 'Rüzgâr Tepesi', renk: '#5bb8e8',
    ikon: sar('ikon', ikon),
    arkaPlan: sar('arkaPlan', arkaPlan),
    bolumler: [
      { adNo: 1, ad: 'Pervane', sesler: { giris: 'ruzgar1_giris', ogret: 'ruzgar1_ogret', ipucu: 'ruzgar1_ipucu', bitis: 'ruzgar1_bitis' }, yerGoster: true, ipucuSonra: 1 },
      { adNo: 2, ad: 'Yelken', sesler: { giris: 'ruzgar2_giris', ogret: 'ruzgar2_ogret', ipucu: 'ruzgar2_ipucu', bitis: 'ruzgar2_bitis' }, yerGoster: true, ipucuSonra: 1 },
      { adNo: 3, ad: 'Paraşüt', sesler: { giris: 'ruzgar3_giris', ogret: 'ruzgar3_ogret', ipucu: 'ruzgar3_ipucu', bitis: 'ruzgar3_bitis' }, yerGoster: false, ipucuSonra: 2 },
      { adNo: 4, ad: 'Yel değirmeni', sesler: { giris: 'ruzgar4_giris', ogret: 'ruzgar4_ogret', ipucu: 'ruzgar4_ipucu', bitis: 'ruzgar4_bitis' }, yerGoster: false, ipucuSonra: 2 },
      { adNo: 5, ad: 'Büyük uçurtma', sesler: { giris: 'ruzgar5_giris', ogret: 'ruzgar5_ogret', ipucu: 'ruzgar5_ipucu', bitis: 'ruzgar5_bitis' }, yerGoster: false, ipucuSonra: 2 }
    ],
    baslat: baslat,
    guncelle: function (d, dt, O) { cagir('guncelle').apply(null, arguments); try { elGuncelle(d, dt, O); } catch (e) { hata('el', e); } }, ciz: sar('ciz', ciz), dokun: function (d, tur, x, y, O) { try { if (d) { d.bosT = 0; d.elAcik = false; d.dokundu = true; d.basili = (tur !== 'birak' && tur !== 'tik'); } } catch (e) {} try { if (tur === 'tik' && (balTik(d, x, y, O) || surTik(d, x, y, O))) return; } catch (e) { hata('sur', e); } return cagir('dokun').apply(null, arguments); }, tepsidenAl: function (d) { try { if (d) { d.bosT = 0; d.elAcik = false; d.dokundu = true; d.basili = true; } } catch (e) {} return cagir('tepsidenAl').apply(null, arguments); },
    calistir: cagir('calistir'), sifirla: cagir('sifirla'), oto: cagir('oto'), temizle: cagir('temizle'), ipucu: cagir('ipucu')
  });
})();
