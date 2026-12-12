/* Feza'nın Keşif Treni — Tohum Çiftliği (sira 15, bölüm 71–75). Sözleşme: SPEC.md §3, PLAN100.md §2.
   Kural: bitki SU ve GÜNEŞ ister; kuru toprakta ya da gölgede büyümez; ikisi de olunca hemen büyür.
   71 Tohumu sula (ayçiçeği)   72 Bulut gölgesi (domates: su + güneş)   73 Yağmur bulutu (kabak: bulut hem su verir hem gölge yapar)
   74 Fasulye merdiveni (tohum ek + sula; sırık merdiven olur, civciv mısıra tırmanır)   75 Fasulye köprüsü (hepsi bir arada; sarmaşık köprü olur, civciv annesine geçer)
   Fizik: Matter yok; kendi basit, belirli (rastgelesiz) benzetimimiz. Tepsi: th_su (sulama kabı), th_tohum (fasulye tohumu). */
(function (global) {
  'use strict';
  var KON = '#2b4a6b', TAU = Math.PI * 2, Q0 = 0.12;

  function hata(k, e) { try { global.MF && MF.hata('tohum ' + k, e); } catch (x) {} }
  function ef(O, tur, x, y, o) { try { O.efekt(tur, x, y, o || {}); } catch (e) {} }
  function ses(O, ad, g) { try { O.ses(ad, g); } catch (e) {} }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function es(t) { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }
  function kolayGeri(x) { x = cl(x, 0, 1); var u = x - 1; return 1 + 2.7 * u * u * u + 1.7 * u * u; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function yuv(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function rgb(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  function kar(a, b, u) { var A = rgb(a), B = rgb(b); u = cl(u, 0, 1); return 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * u) + ',' + Math.round(A[1] + (B[1] - A[1]) * u) + ',' + Math.round(A[2] + (B[2] - A[2]) * u) + ')'; }
  function bez(P, t) {
    var u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return { x: a * P[0][0] + b * P[1][0] + c * P[2][0] + d * P[3][0], y: a * P[0][1] + b * P[1][1] + c * P[2][1] + d * P[3][1] };
  }
  function bezT(P, t) {   // teğet açısı
    var u = 1 - t, dx = 3 * u * u * (P[1][0] - P[0][0]) + 6 * u * t * (P[2][0] - P[1][0]) + 3 * t * t * (P[3][0] - P[2][0]);
    var dy = 3 * u * u * (P[1][1] - P[0][1]) + 6 * u * t * (P[2][1] - P[1][1]) + 3 * t * t * (P[3][1] - P[2][1]);
    return Math.atan2(dy, dx);
  }

  /* ------------------------------------------------------------ küçük çizimler */
  function damla(c, x, y, r, renk, parla) {
    c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineWidth = Math.max(2.4, r * 0.16); c.strokeStyle = KON;
    c.beginPath(); c.moveTo(0, -1.5 * r); c.bezierCurveTo(0.35 * r, -0.9 * r, r, -0.3 * r, r, 0.35 * r); c.arc(0, 0.35 * r, r, 0, Math.PI); c.bezierCurveTo(-r, -0.3 * r, -0.35 * r, -0.9 * r, 0, -1.5 * r); c.closePath();
    c.fillStyle = renk || '#4aa3ff'; c.fill(); c.stroke();
    if (parla !== false) { c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.ellipse(-r * 0.38, r * 0.2, r * 0.17, r * 0.34, 0.35, 0, TAU); c.fill(); }
    c.restore();
  }
  function tohumCiz(c, x, y, s, ang) {
    c.save(); c.translate(x, y); c.rotate(ang || 0); c.scale(s, s); c.lineJoin = 'round'; c.lineWidth = 3.4; c.strokeStyle = KON;
    c.beginPath(); c.ellipse(0, 0, 25, 16, 0, 0, TAU); c.fillStyle = '#f4a67a'; c.fill(); c.stroke();
    c.fillStyle = '#e08a5c'; c.beginPath(); c.ellipse(5, 3, 15, 8, 0, 0.2, Math.PI - 0.2); c.fill();
    c.fillStyle = '#fff3d6'; c.beginPath(); c.ellipse(-12, 0, 4.5, 2.8, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(-4, -8, 9, 3.2, -0.15, 0, TAU); c.fill();
    c.restore();
  }
  function yaprak(c, x, y, ang, len, wid, renk) {
    if (len < 2) return;
    c.save(); c.translate(x, y); c.rotate(ang); c.lineJoin = 'round';
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.4, -wid * 1.15, len, 0); c.quadraticCurveTo(len * 0.4, wid * 1.15, 0, 0); c.closePath();
    c.fillStyle = renk || '#7ccf4a'; c.fill(); c.lineWidth = 3.6; c.strokeStyle = KON; c.stroke();
    c.strokeStyle = 'rgba(43,74,107,0.3)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(len * 0.08, 0); c.lineTo(len * 0.8, 0); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.ellipse(len * 0.42, -wid * 0.36, len * 0.2, wid * 0.11, -0.12, 0, TAU); c.fill();
    c.restore();
  }
  function boru(c, pts, w, renk) {
    if (pts.length < 2) return;
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); pts.forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); });
    c.strokeStyle = KON; c.lineWidth = w + 8; c.stroke();
    c.strokeStyle = renk || '#6fc84a'; c.lineWidth = w; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.42)'; c.lineWidth = Math.max(2.5, w * 0.2);
    c.beginPath(); pts.forEach(function (p, i) { var x = p[0] - w * 0.24, y = p[1]; if (i) c.lineTo(x, y); else c.moveTo(x, y); }); c.stroke();
    c.restore();
  }
  function kalpCiz(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = KON; c.fillStyle = '#ff6f8f';
    c.beginPath(); c.moveTo(0, 22); c.bezierCurveTo(-34, -2, -26, -30, -10, -28); c.bezierCurveTo(-3, -27, 0, -20, 0, -16);
    c.bezierCurveTo(0, -20, 3, -27, 10, -28); c.bezierCurveTo(26, -30, 34, -2, 0, 22); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(-12, -16, 6, 3.5, -0.7, 0, TAU); c.fill(); c.restore();
  }

  /* ------------------------------------------------------------ civciv (kahraman) */
  // x,y = ayak ortası. o: dir(±1 bakış yönü), z (zıplama yüksekliği), look [lx,ly], sev (kanat çırpar), kapali (göz kapalı), agiz (0..1), egim, sq (ezilme)
  function civciv(c, x, y, s, t, o) {
    o = o || {};
    var dir = o.dir || 1, z = o.z || 0, lk = o.look || [0, 0], sq = o.sq || 1;
    var bl = ((((t + (o.ph || 0)) * 0.33) % 1) > 0.955 || o.kapali) ? 0.12 : 1;
    var kn = o.sev ? Math.sin(t * 15) * 0.5 - 0.55 : Math.sin(t * 1.7) * 0.06;
    c.save(); c.translate(x, y);
    c.fillStyle = 'rgba(40,70,110,0.16)'; c.beginPath(); c.ellipse(0, 3, 58 * s * (1 - Math.min(0.45, z / 320)), 9 * s, 0, 0, TAU); c.fill();
    c.translate(0, -z); c.rotate(o.egim || 0); c.scale(dir * s / Math.sqrt(sq), s * sq);
    c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = KON; c.lineWidth = 4;
    // bacaklar + ayaklar
    c.strokeStyle = KON; c.lineWidth = 9; c.beginPath(); c.moveTo(-18, -16); c.lineTo(-18, -7); c.moveTo(18, -16); c.lineTo(18, -7); c.stroke();
    c.strokeStyle = '#ff9a3c'; c.lineWidth = 4.5; c.stroke();
    c.lineWidth = 4; c.strokeStyle = KON; c.fillStyle = '#ff9a3c';
    c.beginPath(); c.ellipse(-20, -5, 17, 7, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.ellipse(16, -5, 17, 7, 0, 0, TAU); c.fill(); c.stroke();
    // kuyruk tüyleri
    c.fillStyle = '#ffd24a'; c.beginPath(); c.ellipse(-52, -50, 10, 17, 0.7, 0, TAU); c.fill(); c.stroke();
    // gövde
    c.beginPath(); c.arc(0, -72, 58, 0, TAU); c.fillStyle = '#ffe27a'; c.fill(); c.stroke();
    c.fillStyle = '#fff6c4'; c.beginPath(); c.ellipse(0, -52, 34, 30, 0, 0, TAU); c.fill();
    // kanatlar
    c.fillStyle = '#ffd24a'; c.lineWidth = 3.6;
    [-1, 1].forEach(function (sd) {
      c.save(); c.translate(sd * 50, -64); c.rotate(sd * (0.35 - kn)); c.beginPath(); c.ellipse(0, 12, 14, 27, 0, 0, TAU); c.fill(); c.stroke(); c.restore();
    });
    // tepe tüyleri
    c.lineWidth = 3.4;
    [[-9, -132, -0.35], [0, -138, 0], [10, -132, 0.4]].forEach(function (q) { c.save(); c.translate(q[0], q[1]); c.rotate(q[2]); c.beginPath(); c.ellipse(0, 0, 5.5, 13, 0, 0, TAU); c.fillStyle = '#ffd24a'; c.fill(); c.stroke(); c.restore(); });
    // yanaklar
    c.fillStyle = 'rgba(255,120,150,0.5)'; c.beginPath(); c.ellipse(-39, -64, 10, 7, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(39, -64, 10, 7, 0, 0, TAU); c.fill();
    // gözler
    var ex = [-22, 22], i;
    for (i = 0; i < 2; i++) {
      c.save(); c.translate(ex[i], -86);
      if (bl < 0.5 && o.kapali && o.mutlu) {
        c.lineWidth = 4; c.strokeStyle = KON; c.beginPath(); c.arc(0, 4, 10, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
      } else {
        c.scale(1, bl); c.beginPath(); c.arc(0, 0, 15, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3.4; c.strokeStyle = KON; c.stroke();
        var px = lk[0] * dir * 5.5, py = lk[1] * 5.5;
        c.fillStyle = KON; c.beginPath(); c.arc(px, py, 8.2, 0, TAU); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(px + 3, py - 3.4, 2.8, 0, TAU); c.fill();
      }
      c.restore();
    }
    // gaga
    c.lineWidth = 3.6; c.strokeStyle = KON; c.fillStyle = '#ff9a3c';
    var ag = (o.agiz || 0) * 9;
    c.beginPath(); c.moveTo(-12, -72); c.quadraticCurveTo(0, -80, 12, -72); c.quadraticCurveTo(7, -63, 0, -61 + 0); c.quadraticCurveTo(-7, -63, -12, -72); c.closePath(); c.fill(); c.stroke();
    if (ag > 0.5) { c.fillStyle = '#ff7a6a'; c.beginPath(); c.moveTo(-9, -62); c.quadraticCurveTo(0, -54 + ag, 9, -62); c.quadraticCurveTo(0, -61, -9, -62); c.closePath(); c.fill(); c.stroke(); }
    // parlama
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(-26, -118, 14, 6.5, -0.5, 0, TAU); c.fill();
    c.restore();
  }

  /* ------------------------------------------------------------ anne tavuk (75. bölümün hedefi) — sola bakar */
  function tavuk(c, x, y, s, t, o) {
    o = o || {};
    var dir = o.dir || 1, z = o.z || 0, sev = o.sev;
    var sal = sev ? Math.sin(t * 9) * 0.05 : Math.sin(t * 1.5) * 0.015, kn = sev ? Math.sin(t * 13) * 0.4 : 0;
    c.save(); c.translate(x, y);
    c.fillStyle = 'rgba(40,70,110,0.16)'; c.beginPath(); c.ellipse(0, 3, 96 * s, 12 * s, 0, 0, TAU); c.fill();
    c.translate(0, -z); c.rotate(sal); c.scale(dir * s, s); c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = 4; c.strokeStyle = KON;
    c.strokeStyle = KON; c.lineWidth = 10; c.beginPath(); c.moveTo(-26, -24); c.lineTo(-26, -6); c.moveTo(26, -24); c.lineTo(26, -6); c.stroke();
    c.strokeStyle = '#ff9a3c'; c.lineWidth = 5; c.stroke(); c.lineWidth = 4; c.strokeStyle = KON; c.fillStyle = '#ff9a3c';
    c.beginPath(); c.ellipse(-34, -5, 22, 8, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.ellipse(18, -5, 22, 8, 0, 0, TAU); c.fill(); c.stroke();
    // kuyruk
    var kc = ['#ffd9a0', '#ffc27a', '#ffe6b8'];
    [[84, -104, 0.9], [96, -84, 0.45], [90, -62, 0.05]].forEach(function (q, i) { c.save(); c.translate(q[0], q[1]); c.rotate(q[2]); c.beginPath(); c.ellipse(0, 0, 34, 15, 0, 0, TAU); c.fillStyle = kc[i]; c.fill(); c.stroke(); c.restore(); });
    // gövde
    c.beginPath(); c.ellipse(0, -80, 90, 70, 0, 0, TAU); c.fillStyle = '#fff7e6'; c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.ellipse(-30, -112, 30, 12, -0.4, 0, TAU); c.fill();
    c.save(); c.translate(18, -82); c.rotate(-kn); c.beginPath(); c.ellipse(0, 6, 44, 33, 0.2, 0, TAU); c.fillStyle = '#ffe3b0'; c.fill(); c.stroke();
    c.strokeStyle = 'rgba(43,74,107,0.3)'; c.lineWidth = 3; c.beginPath(); c.arc(4, 8, 22, 0.4, 2.6); c.stroke(); c.restore();
    // kafa
    c.lineWidth = 4; c.strokeStyle = KON;
    [[-60, -168, 17], [-44, -178, 20], [-27, -170, 16]].forEach(function (q) { c.beginPath(); c.arc(q[0], q[1], q[2], 0, TAU); c.fillStyle = '#ff6f7f'; c.fill(); c.stroke(); });
    c.beginPath(); c.arc(-56, -140, 40, 0, TAU); c.fillStyle = '#fff7e6'; c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.ellipse(-70, -158, 12, 5, -0.5, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(-84, -126, 7, 13, 0.1, 0, TAU); c.fillStyle = '#ff6f7f'; c.fill(); c.stroke();
    c.fillStyle = '#ff9a3c'; c.beginPath(); c.moveTo(-90, -146); c.quadraticCurveTo(-118, -142, -112, -132); c.quadraticCurveTo(-100, -128, -88, -132); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(-62, -148, 10, 0, TAU); c.fill(); c.lineWidth = 3.2; c.stroke();
    c.fillStyle = KON; c.beginPath(); c.arc(-65, -147, 5.2, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-63, -149, 1.8, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,120,150,0.5)'; c.beginPath(); c.ellipse(-44, -130, 9, 6, 0, 0, TAU); c.fill();
    c.restore();
  }

  /* ------------------------------------------------------------ güneş */
  function gunes(c, x, y, r, t, o) {
    o = o || {};
    var i, a, gl = o.parla == null ? 1 : o.parla;
    c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineCap = 'round';
    var g = c.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 3.4); g.addColorStop(0, 'rgba(255,236,140,' + (0.5 * gl).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,236,140,0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * 3.4, 0, TAU); c.fill();
    c.fillStyle = '#ffd45c'; c.strokeStyle = KON; c.lineWidth = 3.8;
    for (i = 0; i < 12; i++) {
      a = i * TAU / 12 + t * 0.16; var L = 1.62 + (i % 2) * 0.1 + 0.04 * Math.sin(t * 2 + i);
      c.save(); c.rotate(a); c.beginPath(); c.moveTo(r * 1.16, -r * 0.13); c.lineTo(r * L, 0); c.lineTo(r * 1.16, r * 0.13); c.closePath(); c.fill(); c.stroke(); c.restore();
    }
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = '#ffd45c'; c.fill(); c.lineWidth = 4.4; c.stroke();
    c.fillStyle = '#ffe98a'; c.beginPath(); c.ellipse(-r * 0.18, -r * 0.2, r * 0.7, r * 0.64, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.ellipse(-r * 0.42, -r * 0.55, r * 0.22, r * 0.1, -0.7, 0, TAU); c.fill();
    c.strokeStyle = KON; c.lineWidth = 4;
    c.beginPath(); c.arc(-r * 0.36, -r * 0.08, r * 0.14, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
    if (o.goz) { c.beginPath(); c.moveTo(r * 0.22, -r * 0.08); c.lineTo(r * 0.5, -r * 0.08); c.stroke(); } else { c.beginPath(); c.arc(r * 0.36, -r * 0.08, r * 0.14, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); }
    c.beginPath(); c.arc(0, r * 0.12, r * 0.3, 0.25, Math.PI - 0.25); c.stroke();
    c.fillStyle = 'rgba(255,120,130,0.5)'; c.beginPath(); c.ellipse(-r * 0.56, r * 0.2, r * 0.13, r * 0.08, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(r * 0.56, r * 0.2, r * 0.13, r * 0.08, 0, 0, TAU); c.fill();
    c.restore();
  }

  /* ------------------------------------------------------------ bulut (gölge bulutu uykulu; yağmur bulutu mavi, damlalı) */
  var BC = [[-78, 14, 46], [-34, -20, 58], [28, -28, 60], [80, 6, 48], [-30, 26, 46], [34, 28, 46], [0, 6, 58]];
  function bulut(c, x, y, s, t, o) {
    o = o || {};
    var i, q, yag = o.tur === 'yagmur', dolu = o.tut;
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
    c.strokeStyle = KON; c.lineWidth = 9;
    for (i = 0; i < BC.length; i++) { q = BC[i]; c.beginPath(); c.arc(q[0], q[1], q[2], 0, TAU); c.stroke(); }
    c.fillStyle = yag ? '#bcd1f5' : '#f4f1ff';
    for (i = 0; i < BC.length; i++) { q = BC[i]; c.beginPath(); c.arc(q[0], q[1], q[2], 0, TAU); c.fill(); }
    c.fillStyle = yag ? 'rgba(122,152,214,0.55)' : 'rgba(176,168,228,0.42)'; c.beginPath(); c.ellipse(0, 50, 100, 21, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.ellipse(-40, -26, 20, 8, -0.6, 0, TAU); c.fill();
    // yüz
    c.strokeStyle = KON; c.lineWidth = 4.2;
    var uyku = o.uyku && !dolu, gz = [-27, 27];
    for (i = 0; i < 2; i++) {
      if (uyku) { c.beginPath(); c.arc(gz[i], 0, 11, 0.15, Math.PI - 0.15); c.stroke(); }
      else if (dolu) { c.beginPath(); c.arc(gz[i], 4, 11, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
      else { c.fillStyle = KON; c.beginPath(); c.ellipse(gz[i], 0, 6.5, 9, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(gz[i] + 2, -3, 2.4, 0, TAU); c.fill(); }
    }
    c.beginPath(); c.arc(0, 18, uyku ? 7 : 13, 0.25, Math.PI - 0.25); c.stroke();
    c.fillStyle = 'rgba(255,120,140,0.5)'; c.beginPath(); c.ellipse(-52, 20, 12, 8, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(52, 20, 12, 8, 0, 0, TAU); c.fill();
    if (yag) { [-46, 0, 46].forEach(function (dx, k) { damla(c, dx, 92 + Math.sin(t * 3 + k) * 3, 8, '#7cc6ee'); }); }
    if (uyku) { c.fillStyle = 'rgba(255,255,255,0.9)'; c.strokeStyle = KON; c.lineWidth = 3; var zz = Math.sin(t * 1.6) * 3; c.beginPath(); c.arc(70, -34 + zz, 8, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.arc(92, -58 + zz, 5, 0, TAU); c.fill(); c.stroke(); }
    c.restore();
  }
  function yagmurCiz(c, x, y0, yEnd, t, kuvvet) {
    var i, u, lx, yy;
    c.save(); c.lineCap = 'round';
    for (i = 0; i < 18; i++) {
      lx = x - 128 + (i % 9) * 32 + (i > 8 ? 16 : 0);
      u = (t * 1.25 + i * 0.173) % 1; yy = y0 + (yEnd - y0) * u;
      c.globalAlpha = kuvvet * (u > 0.92 ? (1 - u) / 0.08 : 1);
      c.strokeStyle = KON; c.lineWidth = 8; c.beginPath(); c.moveTo(lx, yy); c.lineTo(lx - 2, yy + 20); c.stroke();
      c.strokeStyle = '#7cc6ee'; c.lineWidth = 4.4; c.stroke();
    }
    c.restore();
  }

  /* ------------------------------------------------------------ sulama kabı (sola bakar; gaga ucu = (-118,-58)) */
  function kap(c, x, y, s, ang, t) {
    c.save(); c.translate(x, y); c.rotate(ang || 0); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
    c.lineWidth = 4.4; c.strokeStyle = KON;
    // tutamak
    c.strokeStyle = KON; c.lineWidth = 15; c.beginPath(); c.arc(40, -6, 38, -1.9, 1.4); c.stroke();
    c.strokeStyle = '#ff8a7a'; c.lineWidth = 8; c.stroke();
    c.strokeStyle = KON; c.lineWidth = 14; c.beginPath(); c.moveTo(-44, 12); c.lineTo(-100, -42); c.stroke();
    c.strokeStyle = '#ffd45c'; c.lineWidth = 7; c.stroke();
    // gövde
    yuv(c, -56, -40, 112, 86, 26); c.fillStyle = '#8fd3f4'; c.fill(); c.lineWidth = 4.4; c.strokeStyle = KON; c.stroke();
    c.fillStyle = '#b9e6fb'; yuv(c, -48, -34, 64, 28, 12); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.85)'; yuv(c, -44, -32, 40, 7, 3.5); c.fill();
    c.fillStyle = '#ffd45c'; yuv(c, -56, 4, 112, 13, 6); c.fill(); c.lineWidth = 3.4; c.strokeStyle = KON; c.stroke();
    damla(c, 4, 28, 10, '#4aa3ff');
    // kapak
    c.beginPath(); c.ellipse(0, -42, 44, 11, 0, 0, TAU); c.fillStyle = '#7ec3e8'; c.fill(); c.lineWidth = 3.6; c.strokeStyle = KON; c.stroke();
    // süzgeç
    c.save(); c.translate(-108, -50); c.rotate(-0.78); c.beginPath(); c.ellipse(0, 0, 11, 25, 0, 0, TAU); c.fillStyle = '#ffd45c'; c.fill(); c.lineWidth = 4; c.stroke();
    c.fillStyle = KON; [[-3, -10], [3, -4], [-3, 3], [3, 9]].forEach(function (p) { c.beginPath(); c.arc(p[0], p[1], 2, 0, TAU); c.fill(); }); c.restore();
    c.restore();
  }
  function kapIkon(ctx, r) { kap(ctx, r * 0.2, r * 0.2, r / 84, 0, 0); }
  function tohumIkon(ctx, r) { tohumCiz(ctx, 0, 0, r / 30, -0.5); }
  function bulutIkon(ctx, r) { bulut(ctx, 0, -r * 0.1, r / 128, 0, { tur: 'yagmur' }); }

  /* ------------------------------------------------------------ ihtiyaç rozetleri (yatağın ön yüzünde): tohum · su · güneş */
  var ROZ = { su: '#d4eeff', gunes: '#fff0b0', tohum: '#ffe3d0' };
  function rozet(c, x, y, tur, ok, t) {
    var r = 36, pu = 0.5 + 0.5 * Math.sin(t * 3.4);
    c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineCap = 'round';
    if (!ok) { c.fillStyle = 'rgba(255,236,130,' + (0.18 + 0.2 * pu).toFixed(3) + ')'; c.beginPath(); c.arc(0, 0, r + 9 + pu * 3, 0, TAU); c.fill(); }
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = ok ? ROZ[tur] : '#ffffff'; c.fill();
    c.lineWidth = 4; c.strokeStyle = KON; if (!ok) c.setLineDash([8, 6]); c.stroke(); c.setLineDash([]);
    c.globalAlpha = ok ? 1 : 0.5;
    if (tur === 'su') damla(c, 0, 4, 12, ok ? '#4aa3ff' : '#a8c4e0');
    else if (tur === 'tohum') tohumCiz(c, 0, 0, 0.78, -0.5);
    else {
      var i; c.fillStyle = ok ? '#ffd45c' : '#e6dca0'; c.strokeStyle = KON; c.lineWidth = 2.6;
      for (i = 0; i < 8; i++) { c.save(); c.rotate(i * TAU / 8 + t * (ok ? 0.5 : 0)); c.beginPath(); c.moveTo(14, -3); c.lineTo(23, 0); c.lineTo(14, 3); c.closePath(); c.fill(); c.stroke(); c.restore(); }
      c.beginPath(); c.arc(0, 0, 11, 0, TAU); c.fill(); c.stroke();
    }
    c.globalAlpha = 1;
    if (ok) {
      c.translate(r * 0.78, -r * 0.78); c.beginPath(); c.arc(0, 0, 11.5, 0, TAU); c.fillStyle = '#5fd68c'; c.fill(); c.lineWidth = 3; c.stroke();
      c.strokeStyle = '#fff'; c.lineWidth = 3.6; c.beginPath(); c.moveTo(-5, 0.5); c.lineTo(-1.5, 4.5); c.lineTo(6, -4); c.stroke();
    }
    c.restore();
  }

  /* ------------------------------------------------------------ bitkiler (köken = (px, Y0): toprak yüzeyi, yukarı eksi y) */
  function boy(q, H) { if (q <= Q0) return 62 * (q / Q0); var z = (q - Q0) / (1 - Q0); return 62 + (H - 62) * (1 - Math.pow(1 - z, 2.4)); }
  function ilerle(q) { if (q <= Q0) return 0; var z = (q - Q0) / (1 - Q0); return 1 - Math.pow(1 - z, 2.2); }

  function filiz(c, h, t, soluk) {
    var sw = Math.sin(t * 1.3) * 2, lean = soluk ? 12 : 0, tx = lean + sw;
    boru(c, [[0, 0], [tx * 0.4, -h * 0.5], [tx, -h]], 8 + h * 0.06, soluk ? '#a4d98e' : '#6fc84a');
    var L = 12 + h * 0.55;
    yaprak(c, tx, -h, soluk ? 0.55 : -0.55, L, L * 0.42, soluk ? '#aedc9f' : '#8be05a');
    yaprak(c, tx, -h, soluk ? Math.PI - 0.55 : Math.PI + 0.55, L, L * 0.42, soluk ? '#aedc9f' : '#7ccf4a');
  }

  function aycicegiBas(c, x, y, R, t, yuz, sev) {
    if (R < 4) return;
    var i, ring, n = 13, a;
    c.save(); c.translate(x, y); c.rotate(Math.sin(t * 1.2) * 0.04); c.lineJoin = 'round';
    for (ring = 0; ring < 2; ring++) {
      for (i = 0; i < n; i++) {
        a = i * TAU / n + ring * (TAU / n / 2);
        c.save(); c.rotate(a); c.translate(R * (ring ? 0.76 : 0.88), 0); c.beginPath(); c.ellipse(0, 0, R * (ring ? 0.36 : 0.42), R * 0.17, 0, 0, TAU);
        c.fillStyle = ring ? '#ffc933' : '#ffdf6a'; c.fill(); c.lineWidth = Math.max(2, R * 0.04); c.strokeStyle = KON; c.stroke(); c.restore();
      }
    }
    c.beginPath(); c.arc(0, 0, R * 0.62, 0, TAU); c.fillStyle = '#b9784a'; c.fill(); c.lineWidth = Math.max(2.4, R * 0.05); c.strokeStyle = KON; c.stroke();
    c.fillStyle = '#d69a62'; c.beginPath(); c.ellipse(-R * 0.08, -R * 0.1, R * 0.44, R * 0.4, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.ellipse(-R * 0.3, -R * 0.38, R * 0.14, R * 0.06, -0.6, 0, TAU); c.fill();
    if (yuz) {
      c.strokeStyle = KON; c.lineWidth = Math.max(3, R * 0.06); c.lineCap = 'round';
      if (sev) { c.beginPath(); c.arc(-R * 0.22, -R * 0.06, R * 0.1, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); c.beginPath(); c.arc(R * 0.22, -R * 0.06, R * 0.1, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
      else { c.fillStyle = KON; c.beginPath(); c.ellipse(-R * 0.22, -R * 0.07, R * 0.065, R * 0.09, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(R * 0.22, -R * 0.07, R * 0.065, R * 0.09, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-R * 0.2, -R * 0.1, R * 0.022, 0, TAU); c.arc(R * 0.24, -R * 0.1, R * 0.022, 0, TAU); c.fill(); }
      c.beginPath(); c.arc(0, R * 0.08, R * 0.2, 0.25, Math.PI - 0.25); c.stroke();
      c.fillStyle = 'rgba(255,110,130,0.5)'; c.beginPath(); c.ellipse(-R * 0.4, R * 0.1, R * 0.1, R * 0.06, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(R * 0.4, R * 0.1, R * 0.1, R * 0.06, 0, 0, TAU); c.fill();
    }
    c.restore();
  }
  function aycicegiBitki(c, q, t, sev, d) {
    var H = 400, h = boy(q, H), r = h / H;
    if (q <= Q0) { filiz(c, h, t, d.soluk); return; }
    var sw = Math.sin(t * 1.4) * (3 + (sev ? 5 : 0)) * r + (d.egil || 0) * r, pts = [], i, n = 12, u;
    for (i = 0; i <= n; i++) { u = i / n; pts.push([sw * u * u * 1.6, -h * u]); }
    boru(c, pts, 15 + 13 * r, '#6fc84a');
    var Ls = 118 * cl((r - 0.1) / 0.4, 0, 1), P;
    P = pts[4]; yaprak(c, P[0], P[1], -0.5, Ls * 0.95, Ls * 0.36, '#7ccf4a');
    P = pts[6]; yaprak(c, P[0], P[1], Math.PI + 0.46, Ls, Ls * 0.36, '#8be05a');
    P = pts[8]; yaprak(c, P[0], P[1], -0.42, Ls * 0.7, Ls * 0.28, '#7ccf4a');
    var hs = es((r - 0.4) / 0.5);
    if (hs > 0) aycicegiBas(c, pts[n][0], -h - 10 * hs, 104 * kolayGeri(hs), t, hs > 0.55, sev);
  }

  function domatesCiz(c, x, y, R, t, sq) {
    if (R < 3) return;
    c.save(); c.translate(x, y); c.scale(1 / Math.sqrt(sq || 1), sq || 1); c.lineJoin = 'round';
    c.beginPath(); c.ellipse(0, 0, R, R * 0.92, 0, 0, TAU); c.fillStyle = '#ff6b5e'; c.fill(); c.lineWidth = Math.max(2.6, R * 0.08); c.strokeStyle = KON; c.stroke();
    c.fillStyle = 'rgba(210,60,60,0.35)'; c.beginPath(); c.ellipse(R * 0.18, R * 0.3, R * 0.78, R * 0.55, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(-R * 0.4, -R * 0.35, R * 0.2, R * 0.1, -0.7, 0, TAU); c.fill();
    var i; c.fillStyle = '#5fbf4a'; c.lineWidth = Math.max(2, R * 0.06);
    for (i = 0; i < 5; i++) { c.save(); c.translate(0, -R * 0.86); c.rotate(-1.57 + (i - 2) * 0.62 + 1.57 * 0); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(R * 0.18, -R * 0.16, R * 0.4, -R * 0.02); c.quadraticCurveTo(R * 0.2, R * 0.05, 0, 0); c.closePath(); c.fill(); c.stroke(); c.restore(); }
    c.beginPath(); c.arc(0, -R * 0.92, R * 0.1, 0, TAU); c.fillStyle = '#4aa83a'; c.fill(); c.stroke();
    c.restore();
  }
  function domatesBitki(c, q, t, sev, d) {
    var H = 400, h = boy(q, H), r = h / H;
    if (q <= Q0) { filiz(c, h, t, d.soluk); return; }
    var pts = [], i, n = 12, u, sw = Math.sin(t * 1.4) * (2 + (sev ? 3 : 0)) * r;
    for (i = 0; i <= n; i++) { u = i / n; pts.push([Math.sin(u * 2.6) * 16 * r + sw * u * u, -h * u]); }
    boru(c, pts, 16 + 10 * r, '#6fc84a');
    var Ls = 122 * cl((r - 0.1) / 0.45, 0, 1), P, k;
    for (k = 2; k <= 11; k += 3) { P = pts[k]; yaprak(c, P[0], P[1], k % 2 ? -0.5 : Math.PI + 0.5, Ls * (1 - k * 0.03), Ls * 0.34 * (1 - k * 0.03), k % 2 ? '#7ccf4a' : '#8be05a'); }
    P = pts[n]; yaprak(c, P[0], P[1], -1.15, Ls * 0.7, Ls * 0.27, '#8be05a'); yaprak(c, P[0], P[1], -1.95, Ls * 0.7, Ls * 0.27, '#7ccf4a');
    var thr = [0.55, 0.68, 0.8], idx = [5, 7, 4], sd = [-1, 1, 1], bk = [0, 0, 0], f, R, a, tw;
    for (k = 0; k < 3; k++) {
      f = es((r - thr[k]) / 0.16); if (f <= 0) continue;
      R = 54 * kolayGeri(f); P = pts[idx[k]];
      var bump = d.fin > 0 ? Math.max(0, Math.sin((d.fin - 0.15 * k) * 9)) * Math.max(0, 1 - Math.max(0, d.fin - 0.15 * k) / 1.4) : 0;
      a = P[0] + sd[k] * (86 + R * 0.35); tw = P[1] + 24 + R * 0.78;
      boru(c, [[P[0], P[1]], [P[0] + sd[k] * 40, P[1] - 4], [a, tw - R * 0.9]], 7, '#6fc84a');
      domatesCiz(c, a, tw - bump * 14, R, t, 1 + bump * 0.1);
    }
  }

  function kabakCiz(c, x, y, R, t, yuz, sev, sq) {
    if (R < 3) return;
    c.save(); c.translate(x, y); c.scale(1 / Math.sqrt(sq || 1), sq || 1); c.lineJoin = 'round';
    c.lineWidth = Math.max(2.8, R * 0.045); c.strokeStyle = KON;
    c.beginPath(); c.ellipse(0, 0, R, R * 0.82, 0, 0, TAU); c.fillStyle = '#ffa23c'; c.fill(); c.stroke();
    c.fillStyle = '#ffc468';
    [[-R * 0.5, R * 0.52], [R * 0.5, R * 0.52]].forEach(function (p) { c.beginPath(); c.ellipse(p[0], 0, R * 0.3, R * 0.76, 0, 0, TAU); c.fill(); c.stroke(); });
    c.beginPath(); c.ellipse(0, 0, R * 0.38, R * 0.8, 0, 0, TAU); c.fillStyle = '#ffb454'; c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.ellipse(-R * 0.55, -R * 0.4, R * 0.16, R * 0.08, -0.6, 0, TAU); c.fill();
    yuv(c, -R * 0.1, -R * 1.04, R * 0.2, R * 0.28, R * 0.06); c.fillStyle = '#5fbf4a'; c.fill(); c.stroke();
    if (yuz) {
      c.strokeStyle = KON; c.lineWidth = Math.max(3, R * 0.045); c.lineCap = 'round';
      if (sev) { c.beginPath(); c.arc(-R * 0.22, -R * 0.06, R * 0.09, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); c.beginPath(); c.arc(R * 0.22, -R * 0.06, R * 0.09, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
      else { c.fillStyle = KON; c.beginPath(); c.ellipse(-R * 0.22, -R * 0.06, R * 0.06, R * 0.085, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(R * 0.22, -R * 0.06, R * 0.06, R * 0.085, 0, 0, TAU); c.fill(); }
      c.beginPath(); c.arc(0, R * 0.08, R * 0.17, 0.25, Math.PI - 0.25); c.stroke();
      c.fillStyle = 'rgba(255,100,120,0.45)'; c.beginPath(); c.ellipse(-R * 0.38, R * 0.1, R * 0.09, R * 0.055, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(R * 0.38, R * 0.1, R * 0.09, R * 0.055, 0, 0, TAU); c.fill();
    }
    c.restore();
  }
  function kabakBitki(c, q, t, sev, d) {
    if (q <= Q0) { filiz(c, boy(q, 1), t, d.soluk); return; }
    var z = (q - Q0) / (1 - Q0), g = 1 - Math.pow(1 - z, 2.4), V = [[-10, -4], [70, -70], [170, 24], [262, -22]], i, n = Math.max(3, Math.ceil(g * 30)), pts = [], p;
    for (i = 0; i <= n; i++) { p = bez(V, g * i / n); pts.push([p.x, p.y]); }
    var sw = Math.sin(t * 1.5) * 0.03;
    // yapraklar (büyük, yuvarlak)
    var Lk = [[-12, -8, Math.PI + 0.3, 200, 78], [8, -14, -1.4, 160, 62], [214, -10, -0.18, 190, 74], [110, -6, -0.9, 140, 54]];
    Lk.forEach(function (l, k) { var s = kolayGeri(cl((g - 0.1 - k * 0.09) / 0.4, 0, 1)); if (s > 0) yaprak(c, l[0], l[1], l[2] + sw * (k % 2 ? 1 : -1), l[3] * s, l[4] * s, k % 2 ? '#7ccf4a' : '#8be05a'); });
    boru(c, pts, 12, '#6fc84a');
    var R = 128 * kolayGeri(es((g - 0.22) / 0.7));
    var bump = d.fin > 0 ? Math.max(0, Math.sin(d.fin * 8)) * Math.max(0, 1 - d.fin / 1.6) : 0;
    kabakCiz(c, 70, -R * 0.78 - bump * 18, R, t, g > 0.85, sev, 1 + bump * 0.1);
    yaprak(c, 160, -6, -0.55, 130 * cl((g - 0.3) / 0.4, 0, 1), 52 * cl((g - 0.3) / 0.4, 0, 1), '#8be05a');
  }

  // sarmaşık sırık (74) ve köprü (75): d.cf.P (kök=(0,0)'a göre kübik Bezier), d.cf.yap (yapraklar)
  function sarmasik(c, q, t, sev, d) {
    var cf = d.cf, P = cf.P, f = ilerle(q);
    if (q <= Q0 || f <= 0.01) { filiz(c, boy(q, 1), t, d.soluk); return; }
    var n = Math.max(3, Math.ceil(f * 56)), pts = [], i, p, sw = Math.sin(t * 1.6) * 0.012;
    for (i = 0; i <= n; i++) { p = bez(P, f * i / n); pts.push([p.x, p.y]); }
    var yl = cf.yap, k, L, s, an, tg;
    // arka yapraklar (sırıktan önce)
    for (k = 0; k < yl.length; k++) {
      L = yl[k]; if (!L.arka) continue;
      s = kolayGeri(cl((f - L.f) / 0.09, 0, 1)); if (s <= 0) continue;
      p = bez(P, L.f); tg = bezT(P, L.f); an = L.adim ? (L.sd > 0 ? -0.16 : Math.PI + 0.16) : tg + L.sd * 1.15;
      yaprak(c, p.x, p.y, an + sw * L.sd, L.len * s, L.wid * s, k % 2 ? '#7ccf4a' : '#8be05a');
    }
    boru(c, pts, cf.w, '#6fc84a');
    // sarmal çizgi (kıvrım hissi)
    c.save(); c.strokeStyle = 'rgba(43,74,107,0.28)'; c.lineWidth = 3; c.lineCap = 'round';
    for (i = 3; i < n - 1; i += 4) { var a0 = pts[i], a1 = pts[i + 1]; c.beginPath(); c.moveTo(a0[0] - cf.w * 0.4, a0[1] + 3); c.lineTo(a1[0] + cf.w * 0.4, a1[1] - 3); c.stroke(); }
    c.restore();
    for (k = 0; k < yl.length; k++) {
      L = yl[k]; if (L.arka) continue;
      s = kolayGeri(cl((f - L.f) / 0.09, 0, 1)); if (s <= 0) continue;
      p = bez(P, L.f); tg = bezT(P, L.f);
      if (L.tur === 'bakla') {
        c.save(); c.translate(p.x + L.sd * 16, p.y + 4); c.rotate(L.sd * 0.2 + sw * 4); c.scale(s, s);
        c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(L.sd * 14, 40, L.sd * 6, 86); c.lineWidth = 22; c.lineCap = 'round'; c.strokeStyle = KON; c.stroke(); c.lineWidth = 14; c.strokeStyle = '#8be05a'; c.stroke();
        c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.moveTo(L.sd * 4, 8); c.quadraticCurveTo(L.sd * 12, 38, L.sd * 4, 70); c.stroke(); c.restore();
      } else if (L.tur === 'cicek') {
        var ci; c.save(); c.translate(p.x + Math.cos(tg - 1.57) * 26, p.y + Math.sin(tg - 1.57) * 26); c.scale(s, s); c.lineWidth = 3; c.strokeStyle = KON;
        c.fillStyle = '#ffffff'; for (ci = 0; ci < 5; ci++) { c.beginPath(); c.arc(Math.cos(ci * 1.2566) * 10, Math.sin(ci * 1.2566) * 10, 8, 0, TAU); c.fill(); c.stroke(); }
        c.fillStyle = '#ffd45c'; c.beginPath(); c.arc(0, 0, 6, 0, TAU); c.fill(); c.stroke(); c.restore();
      } else {
        an = L.adim ? (L.sd > 0 ? -0.16 : Math.PI + 0.16) : tg + L.sd * 1.15;
        yaprak(c, p.x, p.y, an + sw * L.sd, L.len * s, L.wid * s, k % 2 ? '#7ccf4a' : '#8be05a');
      }
    }
    if (f < 0.999) { p = bez(P, f); c.save(); c.translate(p.x, p.y); c.beginPath(); c.arc(0, 0, cf.w * 0.62, 0, TAU); c.fillStyle = '#b6ee8a'; c.fill(); c.lineWidth = 3.6; c.strokeStyle = KON; c.stroke(); c.restore(); }
  }
  function bitkiCiz(c, d, q, t, sev) {
    var tur = d.cf.tur;
    if (tur === 'aycicegi') aycicegiBitki(c, q, t, sev, d);
    else if (tur === 'domates') domatesBitki(c, q, t, sev, d);
    else if (tur === 'kabak') kabakBitki(c, q, t, sev, d);
    else sarmasik(c, q, t, sev, d);
  }

  /* ------------------------------------------------------------ yatak (toprak tarhı) */
  function yatakArka(c, d, px, gy, t) {
    var wet = d.wet, col = kar('#e8c08e', '#a26f50', es(wet));
    c.save(); c.lineJoin = 'round';
    yuv(c, px - 186, gy - 58, 372, 70, 30); c.fillStyle = col; c.fill(); c.lineWidth = 4.4; c.strokeStyle = KON; c.stroke();
    c.save(); yuv(c, px - 186, gy - 58, 372, 70, 30); c.clip();
    if (wet < 0.99) {
      c.globalAlpha = 1 - wet; c.strokeStyle = 'rgba(150,100,62,0.7)'; c.lineWidth = 3.4; c.lineCap = 'round'; c.lineJoin = 'round';
      [[-150, -34, -128, -22, -118, -34, -92, -20], [-30, -40, -12, -26, -26, -16], [60, -36, 84, -24, 104, -38, 130, -22, 150, -30], [-84, -22, -60, -32, -44, -20], [20, -22, 36, -12, 52, -22]].forEach(function (L) {
        c.beginPath(); c.moveTo(px + L[0], gy + L[1]); for (var i = 2; i < L.length; i += 2) c.lineTo(px + L[i], gy + L[i + 1]); c.stroke();
      });
      c.globalAlpha = 1;
    }
    if (wet > 0.05) { c.globalAlpha = wet; c.fillStyle = 'rgba(255,255,255,0.32)'; c.beginPath(); c.ellipse(px - 70, gy - 42, 62, 5, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(px + 90, gy - 36, 40, 4, 0, 0, TAU); c.fill(); c.globalAlpha = 1; }
    else { c.fillStyle = 'rgba(255,255,255,0.3)'; yuv(c, px - 150, gy - 52, 150, 8, 4); c.fill(); }
    if (d.golgeA > 0.01) { c.fillStyle = 'rgba(112,100,196,' + (0.3 * d.golgeA).toFixed(3) + ')'; c.fillRect(px - 190, gy - 62, 380, 80); }
    c.restore();
    c.restore();
  }
  function yatakOn(c, d, px, gy, t) {
    var ik = d.cf.ikon, n = ik.length, xs = n === 3 ? [-112, 0, 112] : [-62, 62], i;
    c.save(); c.lineJoin = 'round';
    yuv(c, px - 202, gy - 14, 404, 96, 26); c.fillStyle = '#bdeed6'; c.fill(); c.lineWidth = 4.4; c.strokeStyle = KON; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.55)'; yuv(c, px - 184, gy - 8, 250, 9, 4.5); c.fill();
    c.fillStyle = 'rgba(80,170,130,0.35)'; yuv(c, px - 196, gy + 66, 392, 10, 5); c.fill();
    for (i = 0; i < n; i++) {
      var tur = ik[i], ok = tur === 'su' ? d.wet >= 0.999 : tur === 'gunes' ? d.gunesAcik : d.ekili;
      rozet(c, px + xs[i], gy + 36, tur, ok, t);
    }
    c.restore();
  }
  function bedde(d, x, y) { var cf = d.cf; return Math.abs(x - cf.px) < 260 && y > cf.gy - 520 && y < cf.gy + 160; }

  /* ------------------------------------------------------------ yer, kayalık, su, sepet, yuva, gökkuşağı */
  function kayalik(c, x0, x1, yt, t) {
    var k, j, g;
    c.save(); c.lineJoin = 'round';
    g = c.createLinearGradient(0, yt, 0, yt + 700); g.addColorStop(0, '#f8dcb4'); g.addColorStop(1, '#eab98a');
    yuv(c, x0, yt, x1 - x0, 1500 - yt, 34); c.fillStyle = g; c.fill();
    c.save(); yuv(c, x0, yt, x1 - x0, 1500 - yt, 34); c.clip();
    // taş duvar: yuvarlak köşeli açık renkli taşlar
    c.lineWidth = 3; c.strokeStyle = 'rgba(43,74,107,0.22)';
    for (j = 0; j < 9; j++) {
      for (k = x0 - 60 + (j % 2) * 70; k < x1 + 20; k += 140) {
        yuv(c, k + 6, yt + 52 + j * 74, 128, 62, 20); c.fillStyle = j % 3 === 0 ? 'rgba(255,255,255,0.28)' : 'rgba(236,190,140,0.5)'; c.fill(); c.stroke();
        c.fillStyle = 'rgba(255,255,255,0.4)'; yuv(c, k + 20, yt + 60 + j * 74, 46, 7, 3.5); c.fill();
      }
    }
    // çimen şeridi (tırtıklı alt kenar)
    c.fillStyle = '#9be37a'; c.fillRect(x0 - 10, yt - 4, x1 - x0 + 20, 36);
    for (k = x0; k < x1 + 40; k += 44) { c.beginPath(); c.arc(k, yt + 30, 22, 0, Math.PI); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,0.35)'; for (k = x0 + 20; k < x1; k += 120) { yuv(c, k, yt + 6, 54, 7, 3.5); c.fill(); }
    c.restore();
    yuv(c, x0, yt, x1 - x0, 1500 - yt, 34); c.lineWidth = 4.8; c.strokeStyle = KON; c.stroke();
    c.restore();
  }
  function calilik(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = KON;
    [[-34, -26, 30], [30, -24, 32], [0, -44, 36]].forEach(function (q) { c.beginPath(); c.arc(q[0], q[1], q[2], 0, TAU); c.stroke(); });
    c.fillStyle = '#7ccf4a'; [[-34, -26, 30], [30, -24, 32], [0, -44, 36]].forEach(function (q) { c.beginPath(); c.arc(q[0], q[1], q[2], 0, TAU); c.fill(); });
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.ellipse(-10, -62, 14, 6, -0.5, 0, TAU); c.fill();
    c.fillStyle = '#ff8a7a'; [[-30, -20], [24, -30], [4, -52], [34, -12]].forEach(function (q) { c.beginPath(); c.arc(q[0], q[1], 6, 0, TAU); c.fill(); c.lineWidth = 2.4; c.stroke(); });
    c.restore();
  }
  function cicekKucuk(c, x, y, r, renk) {
    var a; c.fillStyle = renk; c.strokeStyle = KON; c.lineWidth = 2.2; c.lineJoin = 'round';
    for (a = 0; a < 5; a++) { c.beginPath(); c.arc(x + Math.cos(a * 1.2566) * r, y + Math.sin(a * 1.2566) * r, r * 0.78, 0, TAU); c.fill(); c.stroke(); }
    c.fillStyle = '#ffd45c'; c.beginPath(); c.arc(x, y, r * 0.62, 0, TAU); c.fill(); c.stroke();
  }
  function suCiz(c, x0, x1, yt, t) {
    var g = c.createLinearGradient(0, yt, 0, yt + 400), k;
    g.addColorStop(0, '#a6e0f8'); g.addColorStop(1, '#5fb7e8');
    c.save(); c.fillStyle = g; c.fillRect(x0, yt, x1 - x0, 2000);
    c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 5; c.lineCap = 'round';
    for (k = 0; k < 4; k++) { c.beginPath(); for (var x = x0; x <= x1; x += 16) { var y = yt + 22 + k * 40 + Math.sin(x * 0.05 + t * 1.6 + k) * 6; if (x === x0) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke(); }
    c.fillStyle = '#7ccf4a'; c.strokeStyle = KON; c.lineWidth = 3.4;
    [[x0 + 80, yt + 60], [x1 - 90, yt + 100]].forEach(function (p) { c.beginPath(); c.ellipse(p[0], p[1] + Math.sin(t + p[0]) * 3, 40, 12, 0, 0, TAU); c.fill(); c.stroke(); });
    cicekKucuk(c, x0 + 82, yt + 52 + Math.sin(t + x0 + 80) * 3, 7, '#ffb3d1');
    c.restore();
  }
  function misir(c, x, y, s, ang) {
    c.save(); c.translate(x, y); c.rotate(ang || 0); c.scale(s, s); c.lineJoin = 'round';
    yaprak(c, 0, 20, Math.PI - 1.9, 70, 20, '#7ccf4a'); yaprak(c, 0, 20, -1.24, 70, 20, '#8be05a');
    c.beginPath(); c.ellipse(0, -14, 22, 50, 0, 0, TAU); c.fillStyle = '#ffd45c'; c.fill(); c.lineWidth = 4; c.strokeStyle = KON; c.stroke();
    c.save(); c.beginPath(); c.ellipse(0, -14, 22, 50, 0, 0, TAU); c.clip();
    c.strokeStyle = 'rgba(214,160,40,0.7)'; c.lineWidth = 2.4;
    var k; for (k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(k * 7, -70); c.lineTo(k * 7, 40); c.stroke(); }
    for (k = 0; k < 8; k++) { c.beginPath(); c.moveTo(-26, -58 + k * 14); c.lineTo(26, -58 + k * 14); c.stroke(); }
    c.restore(); c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.ellipse(-9, -34, 5, 16, 0.1, 0, TAU); c.fill();
    c.restore();
  }
  function sepet(c, x, y, s, t, sev) {
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = 'rgba(40,70,110,0.16)'; c.beginPath(); c.ellipse(0, 4, 96, 12, 0, 0, TAU); c.fill();
    misir(c, -38, -86 + (sev ? -Math.abs(Math.sin(t * 7)) * 8 : 0), 1.0, -0.28); misir(c, 38, -84 + (sev ? -Math.abs(Math.sin(t * 7 + 1)) * 8 : 0), 1.0, 0.3); misir(c, 0, -102, 1.1, 0);
    c.beginPath(); c.moveTo(-84, -86); c.lineTo(-66, -4); c.quadraticCurveTo(0, 8, 66, -4); c.lineTo(84, -86); c.closePath(); c.fillStyle = '#ffb27a'; c.fill(); c.lineWidth = 4.4; c.strokeStyle = KON; c.stroke();
    c.save(); c.clip(); c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 6; var k;
    for (k = -4; k <= 4; k++) { c.beginPath(); c.moveTo(k * 22, -90); c.lineTo(k * 22 + 24, 8); c.stroke(); }
    for (k = 0; k < 3; k++) { c.beginPath(); c.moveTo(-90, -62 + k * 28); c.lineTo(90, -62 + k * 28); c.stroke(); }
    c.restore();
    yuv(c, -92, -98, 184, 22, 10); c.fillStyle = '#ffc79a'; c.fill(); c.stroke();
    c.restore();
  }
  function yuva(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
    c.fillStyle = 'rgba(40,70,110,0.16)'; c.beginPath(); c.ellipse(0, 4, 74, 11, 0, 0, TAU); c.fill();
    [['#fff7e6', -34, -30], ['#ffd9e6', 6, -34], ['#d4f3e4', 40, -28]].forEach(function (e) { c.beginPath(); c.ellipse(e[1], e[2], 20, 26, 0.1, 0, TAU); c.fillStyle = e[0]; c.fill(); c.lineWidth = 3.6; c.strokeStyle = KON; c.stroke(); c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(e[1] - 6, e[2] - 10, 5, 8, 0.3, 0, TAU); c.fill(); });
    c.beginPath(); c.ellipse(0, -12, 68, 24, 0, 0, TAU); c.fillStyle = '#efc98a'; c.fill(); c.lineWidth = 4; c.stroke();
    c.strokeStyle = 'rgba(180,130,70,0.6)'; c.lineWidth = 3; var k; for (k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(k * 18 - 6, -26); c.quadraticCurveTo(k * 18, -12, k * 18 + 10, 4); c.stroke(); }
    c.restore();
  }
  function gokkusagi(c, cx, cy, R, a) {
    if (a <= 0.01) return;
    var cols = ['#ff7a7a', '#ffb066', '#ffe37a', '#8fe0a0', '#7fbcff', '#b8a0ff'], i;
    c.save(); c.globalAlpha = a; c.lineCap = 'butt';
    for (i = 0; i < 6; i++) { c.strokeStyle = cols[i]; c.lineWidth = 27; c.beginPath(); c.arc(cx, cy, R - i * 25, Math.PI, TAU); c.stroke(); }
    c.globalAlpha = a * 0.5; c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.arc(cx, cy, R + 7, Math.PI, TAU); c.stroke();
    c.restore();
  }
  function saman(c, x, y, s) {   // yuvarlak saman balyası
    c.save(); c.translate(x, y - 52 * s); c.scale(s, s); c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = KON;
    c.beginPath(); c.arc(0, 0, 52, 0, TAU); c.fillStyle = '#ffe08a'; c.fill(); c.stroke();
    c.strokeStyle = 'rgba(214,160,40,0.7)'; c.lineWidth = 3.4; c.beginPath(); c.arc(0, 0, 36, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, 0, 20, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, 0, 6, 0, TAU); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.ellipse(-22, -30, 14, 6, -0.6, 0, TAU); c.fill();
    c.restore();
  }

  /* ------------------------------------------------------------ arka plan (önbellekli; sahne koordinatında) */
  var onb = { c: null, k: '' };
  function tepe(g, vx0, vx1, bas, amp, renk, f, a, alt) {
    g.fillStyle = renk; g.beginPath(); g.moveTo(vx0, alt);
    for (var x = vx0; x <= vx1 + 30; x += 30) g.lineTo(x, bas - amp * (0.5 + 0.5 * Math.sin(x / f + a)));
    g.lineTo(vx1 + 30, alt); g.closePath(); g.fill();
  }
  function bulutSus(g, x, y, s) {
    g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(x, y, 44 * s, 0, TAU); g.arc(x + 56 * s, y + 10 * s, 34 * s, 0, TAU); g.arc(x - 54 * s, y + 14 * s, 30 * s, 0, TAU); g.arc(x + 20 * s, y - 24 * s, 34 * s, 0, TAU); g.fill();
  }
  function ahir(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = KON;
    // silo
    g.fillStyle = '#e9e4f5'; yuv(g, 120, -230, 84, 230, 10); g.fill(); g.stroke(); g.beginPath(); g.arc(162, -230, 42, Math.PI, 0); g.fillStyle = '#ffb3d1'; g.fill(); g.stroke();
    g.strokeStyle = 'rgba(43,74,107,0.25)'; g.lineWidth = 3; for (var k = 1; k < 5; k++) { g.beginPath(); g.moveTo(122, -230 + k * 46); g.lineTo(202, -230 + k * 46); g.stroke(); }
    g.lineWidth = 4; g.strokeStyle = KON;
    // ahır gövdesi
    g.fillStyle = '#ff9c8c'; yuv(g, -130, -170, 260, 170, 12); g.fill(); g.stroke();
    g.fillStyle = '#ff8272'; g.beginPath(); g.moveTo(-150, -164); g.lineTo(-90, -250); g.lineTo(90, -250); g.lineTo(150, -164); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.moveTo(-130, -168); g.lineTo(-86, -238); g.lineTo(-60, -238); g.lineTo(-104, -168); g.closePath(); g.fill();
    g.fillStyle = '#fff7e6'; yuv(g, -54, -122, 108, 122, 8); g.fill(); g.stroke();
    g.strokeStyle = '#ff9c8c'; g.lineWidth = 7; g.beginPath(); g.moveTo(-46, -114); g.lineTo(46, -8); g.moveTo(46, -114); g.lineTo(-46, -8); g.moveTo(-54, -61); g.lineTo(54, -61); g.stroke();
    g.strokeStyle = KON; g.lineWidth = 4; yuv(g, -54, -122, 108, 122, 8); g.stroke();
    g.fillStyle = '#bdeeff'; g.beginPath(); g.arc(0, -206, 20, 0, TAU); g.fill(); g.stroke();
    g.restore();
  }
  function ruzgarGulu(g, x, y, s) {   // kule (kanatlar hareketli çizilir)
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = KON;
    g.fillStyle = '#fff7e6'; g.beginPath(); g.moveTo(-54, 0); g.lineTo(-34, -200); g.lineTo(34, -200); g.lineTo(54, 0); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#ffd1dc'; g.beginPath(); g.moveTo(-40, -196); g.lineTo(0, -262); g.lineTo(40, -196); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#ff9c8c'; yuv(g, -16, -66, 32, 66, 14); g.fill(); g.stroke();
    g.fillStyle = '#bdeeff'; g.beginPath(); g.arc(0, -128, 14, 0, TAU); g.fill(); g.stroke();
    g.restore();
  }
  function arkaBoya(g, W, H, K, ahirVar) {
    var i, x, r = MF.rnd(715), vx0 = -K.ox / K.s - 80, vx1 = (W - K.ox) / K.s + 80, vy1 = (H - K.oy) / K.s + 80;
    var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#8fd3f4'); gr.addColorStop(0.4, '#c9ecfb'); gr.addColorStop(0.7, '#eaf8ff'); gr.addColorStop(1, '#fff6df');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.save(); g.setTransform(K.s, 0, 0, K.s, K.ox, K.oy);
    [[330, 120, 0.9], [1180, 90, 0.7], [1700, 200, 1.0], [-200, 190, 0.8], [760, 330, 0.5]].forEach(function (b) { bulutSus(g, b[0], b[1], b[2]); });
    tepe(g, vx0, vx1, 640, 120, '#d2f0c4', 230, 0.7, 960);
    tepe(g, vx0, vx1, 708, 90, '#bfe8ac', 180, 2.2, 960);
    // tarla çizgileri ve filizler (uzak tarla)
    var ky, kx;
    for (ky = 0; ky < 5; ky++) {
      g.strokeStyle = 'rgba(120,190,100,0.55)'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath();
      for (x = vx0; x <= vx1; x += 24) { var yy = 742 + ky * 17 + Math.sin(x / 150 + ky * 0.3) * 6; if (x === vx0) g.moveTo(x, yy); else g.lineTo(x, yy); } g.stroke();
      for (kx = vx0 + (ky % 2) * 30; kx < vx1; kx += 62) {
        var sy = 742 + ky * 17 + Math.sin(kx / 150 + ky * 0.3) * 6;
        g.fillStyle = '#6fc84a'; g.strokeStyle = KON; g.lineWidth = 1.8;
        g.beginPath(); g.ellipse(kx - 5, sy - 6, 7, 3.4, -0.7, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.ellipse(kx + 5, sy - 6, 7, 3.4, 0.7, 0, TAU); g.fill(); g.stroke();
      }
    }
    tepe(g, vx0, vx1, 800, 40, '#a6e08a', 210, 4.0, 960);
    // yel değirmeni ve ahır
    ruzgarGulu(g, -120, 805, 1.25); if (ahirVar) ahir(g, 1490, 808, 1.1);
    // çit
    g.lineJoin = 'round';
    g.strokeStyle = KON; g.lineWidth = 4.4; g.fillStyle = '#ffc2d1';
    yuv(g, vx0, 800, vx1 - vx0, 12, 6); g.fill(); g.stroke(); yuv(g, vx0, 830, vx1 - vx0, 12, 6); g.fill(); g.stroke();
    for (x = vx0 - (vx0 % 84); x < vx1; x += 84) { g.fillStyle = '#fff'; yuv(g, x - 9, 780, 18, 84, 8); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillStyle = '#fff'; }
    // zemin
    var zg = g.createLinearGradient(0, 868, 0, 1100); zg.addColorStop(0, '#a8e87c'); zg.addColorStop(1, '#86d067');
    g.fillStyle = zg; g.fillRect(vx0, 868, vx1 - vx0, vy1 - 868);
    g.fillStyle = KON; g.fillRect(vx0, 865, vx1 - vx0, 4);
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(vx0, 872, vx1 - vx0, 7);
    // çimen tutamları, çiçekler, taşlar
    for (i = 0; i < 70; i++) {
      var gx = vx0 + r() * (vx1 - vx0), gyy = 890 + r() * 190;
      g.strokeStyle = '#5bb53a'; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(gx - 7, gyy); g.lineTo(gx - 9, gyy - 14); g.moveTo(gx, gyy); g.lineTo(gx, gyy - 18); g.moveTo(gx + 7, gyy); g.lineTo(gx + 10, gyy - 13); g.stroke();
    }
    var cc = ['#ffffff', '#ffb3d1', '#ffd45c', '#b9a6ff'];
    for (i = 0; i < 26; i++) cicekKucuk(g, vx0 + r() * (vx1 - vx0), 905 + r() * 160, 6 + r() * 2, cc[i % 4]);
    if (vy1 > 1090) {   // dikey ekran: altta uzayan çayır boş kalmasın (yatayda çizilmez)
      var ek = Math.round((vy1 - 1080) / 12), gx2, gy2;
      for (i = 0; i < ek; i++) {
        gx2 = vx0 + r() * (vx1 - vx0); gy2 = 1080 + r() * (vy1 - 1080);
        g.strokeStyle = '#5bb53a'; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(gx2 - 7, gy2); g.lineTo(gx2 - 9, gy2 - 14); g.moveTo(gx2, gy2); g.lineTo(gx2, gy2 - 18); g.moveTo(gx2 + 7, gy2); g.lineTo(gx2 + 10, gy2 - 13); g.stroke();
      }
      for (i = 0; i < ek / 2.2; i++) cicekKucuk(g, vx0 + r() * (vx1 - vx0), 1085 + r() * (vy1 - 1100), 6 + r() * 2, cc[i % 4]);
    }
    // saman balyaları (kenar şeritlerde / altta)
    saman(g, -120, 1010, 1.25); saman(g, 1730, 1000, 1.15); saman(g, -250, 970, 0.9);
    // minik tarla yolu
    g.fillStyle = 'rgba(255,243,196,0.7)'; g.beginPath(); g.ellipse(800, 1070, 760, 36, 0, 0, TAU); g.fill();
    g.restore();
  }
  function arkaCiz(ctx, W, H, K, t) {
    var av = AKT <= 3, key = W + 'x' + H + ':' + Math.round(K.s * 1000) + ':' + Math.round(K.ox) + ':' + Math.round(K.oy) + (av ? ':a' : ':n');
    if (onb.k !== key) { var c = document.createElement('canvas'); c.width = W; c.height = H; arkaBoya(c.getContext('2d'), W, H, K, av); onb.c = c; onb.k = key; }
    ctx.drawImage(onb.c, 0, 0);
    // yavaş bulutlar
    var i;
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (i = 0; i < 3; i++) {
      var cx = ((i * 0.37 + t * 0.005) % 1.3 - 0.15) * W, cy = H * (0.06 + i * 0.05), s = H * 0.03 * (1 + (i % 2) * 0.4);
      ctx.beginPath(); ctx.arc(cx, cy, s, 0, TAU); ctx.arc(cx + s * 1.1, cy + s * 0.2, s * 0.8, 0, TAU); ctx.arc(cx - s * 1.1, cy + s * 0.25, s * 0.7, 0, TAU); ctx.fill();
    }
    // yel değirmeni kanatları
    ctx.save(); ctx.translate(K.ox - 120 * K.s, K.oy + (805 - 128 * 1.25) * K.s); ctx.scale(K.s * 1.25, K.s * 1.25); ctx.rotate(t * 0.45);
    ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = KON;
    for (i = 0; i < 4; i++) { ctx.save(); ctx.rotate(i * Math.PI / 2); ctx.fillStyle = '#ffffff'; yuv(ctx, 6, -15, 130, 30, 12); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffd1dc'; yuv(ctx, 24, -9, 90, 18, 8); ctx.fill(); ctx.restore(); }
    ctx.fillStyle = '#ffd45c'; ctx.beginPath(); ctx.arc(0, 0, 14, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
  }

  /* ------------------------------------------------------------ bölüm ayarları */
  function adimYap() {
    return [
      { f: 0.2, sd: 1, len: 165, wid: 64, adim: true }, { f: 0.4, sd: -1, len: 165, wid: 64, adim: true },
      { f: 0.6, sd: 1, len: 165, wid: 64, adim: true }, { f: 0.8, sd: -1, len: 165, wid: 64, adim: true },
      { f: 0.3, sd: -1, len: 100, wid: 40, arka: true }, { f: 0.5, sd: 1, len: 100, wid: 40, arka: true }, { f: 0.7, sd: -1, len: 100, wid: 40, arka: true },
      { f: 0.5, sd: -1, tur: 'bakla' }, { f: 0.72, sd: 1, tur: 'bakla' }, { f: 0.9, sd: -1, tur: 'bakla' }
    ];
  }
  function koprupYap() {
    var l = [], k;
    for (k = 0; k < 10; k++) l.push({ f: 0.07 + k * 0.095, sd: k % 2 ? 1 : -1, len: 88, wid: 34, arka: k % 3 === 2 });
    [0.3, 0.52, 0.74, 0.92].forEach(function (f) { l.push({ f: f, sd: -1, tur: 'cicek' }); });
    return l;
  }
  var CFG = {
    1: { tur: 'aycicegi', px: 830, gy: 880, cx: 1300, bulut: null, tepsi: [['su', 1]], ekili: true, ikon: ['su', 'gunes'], gt: 3.0 },
    2: { tur: 'domates', px: 830, gy: 880, cx: 1300, bulut: { tur: 'golge', x: 830, y: 360, uyku: true }, tepsi: [['su', 1]], ekili: true, ikon: ['su', 'gunes'], gt: 3.0 },
    3: { tur: 'kabak', px: 830, gy: 880, cx: 1300, bulut: { tur: 'yagmur', x: 520, y: 330, gizli: true }, tepsi: [['bulut', 1]], ekili: true, ikon: ['su', 'gunes'], gt: 3.2 },
    4: { tur: 'fasulye', px: 1010, gy: 880, cx: 620, bulut: null, tepsi: [['tohum', 1], ['su', 1]], ekili: false, ikon: ['tohum', 'su', 'gunes'], gt: 3.6,
         kayalik: [[1240, 2700, 430]], P: [[0, 0], [-95, -200], [125, -330], [240, -408]], w: 42, yap: adimYap(), hedef: { x: 1480, y: 430 } },
    5: { tur: 'kopru', px: 740, gy: 720, cx: 440, bulut: { tur: 'golge', x: 740, y: 300, uyku: true }, rose: 140, bub: { bx: 462, by: 258, mx: 465, my: 380 }, tepsi: [['tohum', 1], ['su', 1]], ekili: false, ikon: ['tohum', 'su', 'gunes'], gt: 3.8,
         kayalik: [[-900, 970, 720], [1240, 2700, 720]], su: [970, 1240, 775], P: [[0, 0], [40, -320], [420, -400], [532, 32]], w: 40, yap: koprupYap(), hedef: { x: 1410, y: 720 } }
  };
  function cfg(n) { var c = CFG[n] || CFG[1]; c.Y0 = c.gy - 46; return c; }
  function mevcutBoy(d) {   // test/ipucu için bitkinin ucu (mutlak)
    var cf = d.cf, q = d.q, h, f, p;
    if (cf.tur === 'aycicegi') { h = boy(q, 400); return { x: cf.px, y: cf.Y0 - h - 60 }; }
    if (cf.tur === 'domates') { h = boy(q, 340); return { x: cf.px, y: cf.Y0 - h }; }
    if (cf.tur === 'kabak') return { x: cf.px + 78, y: cf.Y0 - 150 };
    f = ilerle(q); p = bez(cf.P, f); return { x: cf.px + p.x, y: cf.Y0 + p.y };
  }
  var HEDEFLER = { 1: 'aycicegi', 2: 'domates', 3: 'kabak', 4: 'misir', 5: 'tavuk' };

  /* ------------------------------------------------------------ düşünce balonu */
  var BULUT = [[-40, 4, 28], [-16, -14, 34], [18, -16, 34], [42, 2, 28], [-18, 14, 27], [18, 14, 27], [0, 0, 32]];
  function balonIcerik(n, t) {
    return function (c) {
      var tur = HEDEFLER[n];
      c.save(); c.translate(-6, 6);
      if (tur === 'aycicegi') { boru(c, [[0, 36], [2, 14]], 6, '#6fc84a'); yaprak(c, 1, 30, -0.5, 24, 9, '#7ccf4a'); aycicegiBas(c, 2, -4, 33, t, true, false); }
      else if (tur === 'domates') { yaprak(c, 0, -34, -0.4, 22, 8, '#7ccf4a'); domatesCiz(c, 0, 2, 36, t, 1); }
      else if (tur === 'kabak') { kabakCiz(c, 0, 4, 42, t, false, false, 1); yaprak(c, 24, -28, -0.5, 24, 9, '#7ccf4a'); }
      else if (tur === 'misir') { misir(c, 0, 12, 0.62, 0); }
      else { tavuk(c, 8, 38, 0.3, t, { dir: 1 }); }
      c.restore();
    };
  }
  function balonCiz(c, cx, cy, s, tx, ty, t, alfa, ic) {
    if (alfa <= 0.01 || s <= 0.02) return;
    var i, q, ux = tx - cx, uy = ty - cy, D = Math.sqrt(ux * ux + uy * uy) || 1;
    ux /= D; uy /= D;
    var rx = 70 * s, ry = 48 * s, edge = 1 / Math.sqrt((ux / rx) * (ux / rx) + (uy / ry) * (uy / ry)), L = Math.max(D - edge, 30);
    c.save(); c.globalAlpha = alfa; c.lineJoin = 'round';
    var tails = [[0.28, 9.5 * s + 1], [0.62, 5.5 * s + 1]];
    for (i = 0; i < 2; i++) {
      var px = cx + ux * (edge + L * tails[i][0]), py = cy + uy * (edge + L * tails[i][0]);
      c.fillStyle = '#fff'; c.strokeStyle = KON; c.lineWidth = 3.2 * Math.max(0.7, s); c.beginPath(); c.arc(px, py, tails[i][1], 0, TAU); c.fill(); c.stroke();
    }
    c.translate(cx, cy + Math.sin(t * 2.5) * 3 * s); c.scale(s, s);
    c.strokeStyle = KON; c.lineWidth = 8;
    for (i = 0; i < BULUT.length; i++) { q = BULUT[i]; c.beginPath(); c.arc(q[0], q[1], q[2], 0, TAU); c.stroke(); }
    c.fillStyle = '#fff';
    for (i = 0; i < BULUT.length; i++) { q = BULUT[i]; c.beginPath(); c.arc(q[0], q[1], q[2], 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,0.9)'; c.beginPath(); c.ellipse(-30, -22, 12, 5, -0.6, 0, TAU); c.fill();
    if (ic) ic(c);
    c.restore();
  }
  function hedefKur(d) {
    var cf = d.cf, sag = cf.cx > cf.px;
    var bb = cf.bub || {}; d.h = { tx: cf.cx, ty: cf.gy - 200, bx: bb.bx != null ? bb.bx : cf.cx + (sag ? -70 : 110), by: bb.by != null ? bb.by : 330, bs: 2.0, mx: bb.mx != null ? bb.mx : cf.cx + (sag ? -130 : 110), my: bb.my != null ? bb.my : 560, ms: 1.0, gx: cf.px, gy: cf.Y0 - 70, gr: 230, bt: 0, re: false, kt: 0 };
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

  /* ------------------------------------------------------------ yardımcılar */
  function tepsiKonum(O, tip) {
    try { var A = global.ARAYUZ, tp = A && A.tepsiNoktasi && A.tepsiNoktasi(tip); tp = tp && O.ekranSahne(tp.x, tp.y); if (tp) return tp; } catch (e) {}
    return { x: 800, y: 1040 };
  }
  function uzakBulut(d) { return d.n === 5 ? { x: d.cf.px + 420, y: 230 } : { x: Math.max(570, d.cf.px - 440), y: 320 }; }
  function sulaVar(d) { return d.cf.tepsi.some(function (q) { return q[0] === 'su'; }); }
  // sıradaki doğru hamle (ipucu + ?oto)
  function sonrakiHamle(d, O) {
    var cf = d.cf, b = d.b, yagmur = b && b.tur === 'yagmur';
    if (d.faz !== 'kur' || d.pour || d.tohumA || (b && b.ret)) return null;
    if (!d.ekili) return O.tepsiSayi('th_tohum') > 0 ? { k: 'tep', tip: 'th_tohum', x: cf.px, y: cf.gy - 120 } : null;
    if (d.wet < 0.999) {
      if (sulaVar(d)) return O.tepsiSayi('th_su') > 0 ? { k: 'tep', tip: 'th_su', x: cf.px, y: cf.gy - 170 } : null;
      if (yagmur) { if (b.gizli) return O.tepsiSayi('th_bulut') > 0 ? { k: 'tep', tip: 'th_bulut', x: cf.px, y: 330 } : null; return Math.abs(b.x - cf.px) < 120 ? null : { k: 'bulut', x: cf.px, y: 330 }; }
      return null;
    }
    if (b && Math.abs(b.x - cf.px) < 200) { var u = uzakBulut(d); return { k: 'bulut', x: u.x, y: u.y }; }
    return null;
  }

  /* ------------------------------------------------------------ yardım eli */
  function elDurdur(d, O) { try { if (d.hn && d.hn.ph) { O.gosterEl(null); O.ipucuSil(); } } catch (e) {} if (d.hn) { d.hn.ph = 0; d.hn.idle = 0; } }
  function elBaslat(d, O) {
    var hn = d.hn || (d.hn = { ph: 0, idle: 0, ilk: false, t: 0 }), mv = sonrakiHamle(d, O), a = null, ip = null;
    try {
      if (mv && mv.k === 'tep') { var tp = tepsiKonum(O, mv.tip); a = [tp.x, tp.y, mv.x, mv.y]; ip = [mv.x, mv.y, 130]; }
      else if (mv && mv.k === 'bulut') { a = [d.b.x, d.b.y, mv.x, mv.y]; ip = [mv.x, mv.y, 140]; }
      if (ip) O.ipucu.apply(O, ip);
      if (a) O.gosterEl.apply(O, a);
    } catch (e) { hata('elBaslat', e); }
    hn.ph = (a || ip) ? 1 : 0; hn.t = 0;
  }
  function elGuncelle(d, dt, O) {
    var hn = d.hn || (d.hn = { ph: 0, idle: 0, ilk: true, t: 0 });
    if (d.faz !== 'kur' || d.otoOn) { hn.ph = 0; hn.idle = 0; return; }
    if (d.el || d.pour || d.tohumA || (d.b && d.b.tut)) { if (hn.ph) elDurdur(d, O); hn.idle = 0; return; }
    if (hn.ph === 0) {
      hn.idle += dt;
      var esik = O.adaNo === 1 ? (hn.ilk ? 3 : 5) : 8;
      if (hn.idle >= esik) { hn.ilk = false; elBaslat(d, O); }
    } else {
      hn.t += dt;
      if (hn.t >= 3.6) { try { O.gosterEl(null); O.ipucuSil(); } catch (e) {} hn.ph = 0; hn.idle = 0; }
    }
  }

  /* ------------------------------------------------------------ kutlama (bitki büyüdükten sonra) */
  function sYuru(x0, y0, x1, y1, dur, ev) { return { d: dur, ev: ev, f: function (k, u) { var e = es(u); k.x = lerp(x0, x1, e); k.y = lerp(y0, y1, e); k.z = Math.abs(Math.sin(u * dur * 8)) * 10; k.dir = x1 >= x0 ? 1 : -1; k.egim = 0; k.sq = 1; k.sev = false; } }; }
  function sZipla(x0, y0, x1, y1, dur, h, ev) { return { d: dur, ev: ev, f: function (k, u) { k.x = lerp(x0, x1, u); k.y = lerp(y0, y1, es(u)); k.z = Math.sin(Math.PI * u) * h; k.dir = x1 >= x0 ? 1 : -1; k.egim = (x1 >= x0 ? 1 : -1) * 0.12 * Math.sin(Math.PI * u); k.sq = u > 0.88 ? 0.9 : (u < 0.12 ? 0.92 : 1); k.sev = false; } }; }
  function sKemer(P, ox, oy, s0, s1, dur, ev) { return { d: dur, ev: ev, f: function (k, u) { var s = lerp(s0, s1, es(u)), p = bez(P, s), tg = bezT(P, s); k.x = ox + p.x; k.y = oy + p.y - 20; k.z = Math.abs(Math.sin(u * dur * 7)) * 8; k.dir = 1; k.egim = cl(tg * 0.45, -0.5, 0.5); k.sq = 1; k.sev = false; } }; }
  function sDur(x, y, dur, ev, mut) { return { d: dur, ev: ev, f: function (k, u, T) { k.x = x; k.y = y; k.z = mut ? Math.abs(Math.sin(T * 6.5)) * 36 : Math.abs(Math.sin(u * dur * 11)) * 9; k.egim = 0; k.sq = 1; k.sev = !!mut; k.agiz = mut ? 0.8 : 0.9 * Math.max(0, Math.sin(u * dur * 14)); } }; }

  function kutlamaKur(d, O) {
    var cf = d.cf, px = cf.px, Y0 = cf.Y0, n = d.n, tp = mevcutBoy(d), k;
    d.seg = []; d.segI = -1; d.fin = 0; d.finT = 0;
    function K(fn) { return function () { try { fn(); } catch (e) { hata('kutlama', e); } }; }
    if (n <= 3) {
      var cx = cf.cx, cy = cf.gy + 12;
      d.seg.push(sDur(cx, cy, 1.0, K(function () {
        ses(O, 'can', 0.6); ses(O, 'civciv', 0.8); ef(O, 'konfeti', px, Y0 - 420, { adet: 26 }); ef(O, 'kalp', cx - 40, cy - 240, {}); ef(O, 'pirilti', tp.x, tp.y, { adet: 12 });
        if (n === 3) ef(O, 'yaprak', px + 70, Y0 - 120, { adet: 5, yay: 180 });
      }), true));
      d.seg.push(sDur(cx, cy, 1.0, K(function () { ef(O, 'yaprak', px, Y0 - 260, { adet: 6, yay: 160 }); ef(O, 'kalp', px + 20, tp.y - 40, {}); ses(O, 'zil', 0.6); d.nod = 1; }), true));
      d.seg.push(sDur(cx, cy, 1.0, K(function () { ef(O, 'tohum', px, Y0, {}); ef(O, 'pirilti', cx, cy - 200, { adet: 10 }); ses(O, 'civciv', 0.7); ef(O, 'kalp', cx + 30, cy - 260, {}); }), true));
    } else if (n === 4) {
      var gy = cf.gy, Y = cf.Y0, P = cf.P, L = cf.yap, lp = function (i) { var p = bez(P, L[i].f); return [px + p.x + L[i].sd * L[i].len * 0.45, Y + p.y - L[i].wid * 0.57 - 14]; };
      var a1 = lp(0), a2 = lp(1), a3 = lp(2), a4 = lp(3), top = [px + P[3][0] + 14, Y + P[3][1] + 4], bx = cf.hedef.x - 175, by = top[1];
      d.seg.push(sYuru(cf.cx, gy + 12, px - 230, gy + 12, 0.7, K(function () { ses(O, 'civciv', 0.7); ef(O, 'kalp', px - 230, gy - 200, {}); })));
      d.seg.push(sZipla(px - 230, gy + 12, px - 110, gy - 54, 0.45, 70, K(function () { ses(O, 'sicrama', 0.4); })));
      d.seg.push(sYuru(px - 110, gy - 54, px + 8, Y - 2, 0.35));
      d.seg.push(sZipla(px + 8, Y - 2, a1[0], a1[1], 0.42, 66, K(function () { ses(O, 'sicrama', 0.4); ef(O, 'yaprak', a1[0], a1[1], { adet: 2, yay: 60 }); })));
      d.seg.push(sZipla(a1[0], a1[1], a2[0], a2[1], 0.42, 70, K(function () { ses(O, 'sicrama', 0.4); })));
      d.seg.push(sZipla(a2[0], a2[1], a3[0], a3[1], 0.42, 70, K(function () { ses(O, 'sicrama', 0.4); ef(O, 'pirilti', a3[0], a3[1], { adet: 5 }); })));
      d.seg.push(sZipla(a3[0], a3[1], a4[0], a4[1], 0.42, 70, K(function () { ses(O, 'sicrama', 0.4); })));
      d.seg.push(sZipla(a4[0], a4[1], top[0], top[1], 0.5, 60, K(function () { ses(O, 'zil', 0.6); ef(O, 'konfeti', top[0], top[1] - 120, { adet: 16 }); d.sepetSev = true; })));
      d.seg.push(sYuru(top[0], top[1], bx, by, 0.7));
      d.seg.push(sDur(bx, by, 1.1, K(function () { ses(O, 'civciv', 0.8); ef(O, 'pirilti', cf.hedef.x, cf.hedef.y - 140, { adet: 12 }); d.ye = 1; })));
      d.seg.push(sDur(bx, by, 1.0, K(function () { ef(O, 'kalp', bx, by - 220, {}); ef(O, 'konfeti', bx, by - 300, { adet: 22 }); ses(O, 'can', 0.6); d.ye = 0; }), true));
    } else {
      var gy5 = cf.gy, Y5 = cf.Y0, P5 = cf.P, hx = cf.hedef.x - 125;
      var end = [px + P5[3][0] + 24, gy5 - 2];
      d.seg.push(sZipla(cf.cx, gy5 + 12, px - 120, gy5 - 54, 0.5, 80, K(function () { ses(O, 'civciv', 0.7); d.henSev = true; ef(O, 'kalp', cf.hedef.x - 40, gy5 - 230, {}); })));
      d.seg.push(sYuru(px - 120, gy5 - 54, px + 4, Y5 - 2, 0.4));
      d.seg.push(sKemer(P5, px, Y5, 0.02, 1.0, 2.6, K(function () { ses(O, 'zil', 0.6); ef(O, 'yaprak', px + 160, Y5 - 360, { adet: 5, yay: 200 }); })));
      d.seg.push(sZipla(end[0] - 10, end[1] - 14, hx, gy5 + 12, 0.45, 34, K(function () { ses(O, 'sicrama', 0.4); })));
      d.seg.push(sDur(hx, gy5 + 12, 1.4, K(function () { ses(O, 'civciv', 0.9); ses(O, 'can', 0.6); ef(O, 'kalp', hx + 30, gy5 - 260, {}); ef(O, 'kalp', hx + 90, gy5 - 300, {}); ef(O, 'konfeti', hx + 60, gy5 - 380, { adet: 26 }); d.sarilma = true; }), true));
    }
    d.segT = d.seg.reduce(function (s, q) { return s + q.d; }, 0);
  }
  function kutlamaGuncelle(d, dt, O) {
    d.fin += dt;
    var T = d.fin, i, acc = 0, sg = null, u = 0, ck = d.ck;
    for (i = 0; i < d.seg.length; i++) { if (T < acc + d.seg[i].d || i === d.seg.length - 1) { sg = d.seg[i]; u = cl((T - acc) / sg.d, 0, 1); break; } acc += d.seg[i].d; }
    if (!sg) return;
    if (i !== d.segI) { d.segI = i; if (sg.ev) sg.ev(); }
    sg.f(ck, u, T);
    if (!d.bitti && T >= d.segT + 0.1) { d.bitti = true; O.kazandi(); }
  }

  /* ------------------------------------------------------------ eylemler */
  function suBaslat(d, O, x, y) { d.pour = { t: 0, x0: x, y0: y, ses1: false, ses2: false, fx: 0 }; ses(O, 'birak', 0.4); }
  function tohumEk(d, O, x, y) { d.tohumA = { t: 0, x0: x, y0: y }; ses(O, 'birak', 0.4); }
  function elBirak(d, O, x, y) {
    var el = d.el; if (!el) return; d.el = null;
    if (d.faz !== 'kur') { try { O.tepsiArtir(el.tip); } catch (e) {} return; }
    if (el.tip === 'th_bulut') {
      if (y < d.cf.gy - 90 && d.b) { var bb = d.b; bb.gizli = false; bb.x = Math.abs(x - d.cf.px) < 230 ? d.cf.px : cl(x, 520, 1540); bb.y = Math.abs(x - d.cf.px) < 230 ? 330 : cl(y, 230, 520); bb.wig = d.t; ses(O, 'birak', 0.5); ses(O, 'yay', 0.3); ef(O, 'pirilti', bb.x, bb.y, { adet: 5 }); }
      else { try { O.tepsiArtir(el.tip); } catch (e) {} ses(O, 'tik', 0.4); }
      return;
    }
    if (bedde(d, x, y)) {
      if (el.tip === 'th_su') suBaslat(d, O, x, y);
      else tohumEk(d, O, x, y);
    } else { try { O.tepsiArtir(el.tip); } catch (e) {} ses(O, 'tik', 0.4); }
  }
  function bulutTut(d, O, x, y) {
    var b = d.b; if (!b || b.gizli || b.ret || d.faz !== 'kur' || b.kilit) return false;
    var dx = (x - b.x) / 215, dy = (y - b.y) / 140;
    if (dx * dx + dy * dy > 1) return false;
    b.tut = true; b.ox = b.x - x; b.oy = b.y - y; b.wig = d.t; ses(O, 'al', 0.5); elDurdur(d, O);
    if (b.uyku) b.uyku = false;
    return true;
  }
  function bulutTasi(d, x, y) {
    var b = d.b; if (!b || !b.tut) return;
    b.x = cl(x + b.ox, 520, 1560); b.y = cl(y + b.oy, 200, 560);
  }
  function minikTikla(d, O, x, y) {
    var h = d.h; if (!h || h.kt > 0 || h.bt < 4.5) return false;
    if (Math.hypot(x - h.mx, y - h.my) < 100) { h.bt = 0; h.re = true; d.tp.kap = d.t; ses(O, 'tik', 0.5); return true; }
    return false;
  }
  function tikla(d, O, x, y) {
    var cf = d.cf, ck = d.ck, tp = mevcutBoy(d);
    if (Math.abs(x - ck.x) < 110 && y > ck.y - 250 && y < ck.y + 30) { d.tp.civ = d.t; ses(O, 'civciv', 0.8); ef(O, 'kalp', ck.x + 20, ck.y - 250, {}); return true; }
    if (Math.hypot(x - cf.px, y - 150) < 140) { d.tp.gunes = d.t; ses(O, 'isik', 0.6); ef(O, 'pirilti', cf.px, 150, { adet: 6 }); return true; }
    if (d.q > 0.9 && Math.abs(x - cf.px) < 220 && y < cf.Y0 && y > tp.y - 80) { d.tp.bitki = d.t; ses(O, 'zil', 0.6); ef(O, 'yaprak', cf.px, cf.Y0 - 160, { adet: 3, yay: 100 }); return true; }
    if (cf.hedef && d.n === 5 && Math.abs(x - cf.hedef.x) < 130 && y > cf.hedef.y - 240) { d.tp.tavuk = d.t; ses(O, 'civciv', 0.5); ef(O, 'kalp', cf.hedef.x, cf.hedef.y - 250, {}); return true; }
    return false;
  }

  function otoYuru(d, dt, O) {
    if (!d.otoOn || d.faz !== 'kur') return;
    var a = d.otoA, b = d.b;
    if (!a) {
      if (d.el || d.pour || d.tohumA || (b && b.tut)) return;
      d.otoW -= dt; if (d.otoW > 0) return;
      var mv = sonrakiHamle(d, O); if (!mv) { d.otoW = 0.2; return; }
      if (mv.k === 'tep') {
        var tp = tepsiKonum(O, mv.tip);
        ADA.tepsidenAl(d, mv.tip, tp.x, tp.y, O);
        if (!d.el) { d.otoW = 0.3; return; }
        d.otoA = { k: 'tep', t: 0, dur: 0.9, x0: tp.x, y0: tp.y, x1: mv.x, y1: mv.y };
      } else {
        b.tut = true; b.ox = 0; b.oy = 0; b.uyku = false; ses(O, 'al', 0.5);
        d.otoA = { k: 'bulut', t: 0, dur: 0.9, x0: b.x, y0: b.y, x1: mv.x, y1: mv.y };
      }
      return;
    }
    a.t += dt;
    var u = es(a.t / a.dur), x = lerp(a.x0, a.x1, u), y = lerp(a.y0, a.y1, u) - Math.sin(u * Math.PI) * 40;
    if (a.k === 'tep') { if (d.el) { d.el.x = x; d.el.y = y; } } else { b.x = x; b.y = y; }
    if (a.t >= a.dur) {
      if (a.k === 'tep') elBirak(d, O, a.x1, a.y1); else { b.tut = false; }
      d.otoA = null; d.otoW = 0.5;
    }
  }

  /* ------------------------------------------------------------ bölüm ikonları (harita kartı) */
  function bolumIkon(c, r, n) {
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    if (n === 1) { c.translate(-r * 0.05, -r * 0.1); kap(c, 0, 0, r / 100, -0.45, 0); damla(c, -r * 0.82, r * 0.44, r * 0.14, '#4aa3ff'); damla(c, -r * 0.66, r * 0.68, r * 0.1, '#4aa3ff'); c.fillStyle = '#e8c08e'; c.strokeStyle = KON; c.lineWidth = 3.4; yuv(c, -r * 0.55, r * 0.7, r * 0.9, r * 0.24, r * 0.1); c.fill(); c.stroke(); }
    else if (n === 2) { gunes(c, r * 0.3, -r * 0.28, r * 0.32, 0, { parla: 0.3 }); bulut(c, -r * 0.1, r * 0.2, r * 0.0062, 0, { tur: 'golge', uyku: true }); }
    else if (n === 3) { bulut(c, 0, -r * 0.18, r * 0.0068, 0, { tur: 'yagmur' }); damla(c, -r * 0.36, r * 0.72, r * 0.1, '#7cc6ee'); damla(c, r * 0.02, r * 0.84, r * 0.1, '#7cc6ee'); damla(c, r * 0.4, r * 0.72, r * 0.1, '#7cc6ee'); }
    else if (n === 4) {
      var P = [[0, r * 0.95], [-r * 0.5, r * 0.3], [r * 0.6, -r * 0.1], [r * 0.1, -r * 0.95]], i, pts = [], p;
      for (i = 0; i <= 14; i++) { p = bez(P, i / 14); pts.push([p.x, p.y]); }
      boru(c, pts, r * 0.16, '#6fc84a');
      [[0.3, 1], [0.52, -1], [0.74, 1]].forEach(function (l) { var q = bez(P, l[0]); yaprak(c, q.x, q.y, l[1] > 0 ? -0.2 : Math.PI + 0.2, r * 0.6, r * 0.22, '#8be05a'); });
    } else {
      var P2 = [[-r * 0.9, r * 0.5], [-r * 0.6, -r * 0.9], [r * 0.6, -r * 0.9], [r * 0.9, r * 0.5]], pts2 = [], j, p2;
      for (j = 0; j <= 14; j++) { p2 = bez(P2, j / 14); pts2.push([p2.x, p2.y]); }
      c.fillStyle = '#9be37a'; c.strokeStyle = KON; c.lineWidth = 3.4; yuv(c, -r * 1.05, r * 0.46, r * 0.5, r * 0.5, r * 0.1); c.fill(); c.stroke(); yuv(c, r * 0.55, r * 0.46, r * 0.5, r * 0.5, r * 0.1); c.fill(); c.stroke();
      boru(c, pts2, r * 0.17, '#6fc84a');
      [[0.25, -1], [0.5, -1], [0.75, -1]].forEach(function (l) { var q = bez(P2, l[0]), tg = bezT(P2, l[0]); yaprak(c, q.x, q.y, tg - 1.15, r * 0.3, r * 0.12, '#8be05a'); });
    }
    c.restore();
  }

  /* Feza'nın ayak noktası (sahne uzayı): oyun.js/feza.js yerleşiminin aynısı. 75'te çocuk taş duvarın önünde asılı kalmasın diye altına çimenli bir çıkıntı çizilir. */
  function fezaAyak(O) {
    var k = O.kamera(), s = k.s, x, y, boy;
    if (k.dikey) {
      var bf = Math.max(90, Math.min(k.eh * 0.115, k.ew * 0.2)), sf = bf / 330;
      y = k.eh - k.tepsi - Math.max(4, k.eh * 0.004); x = Math.max(bf * 0.3 + 6, k.ew * 0.045);
      return { x: (x - k.ox) / s, y: (y - k.oy) / s, px: 1 / s };
    }
    boy = Math.min(330 * s, k.eh * 0.4); x = k.ox + 170 * s; y = k.oy + 975 * s;
    var yr = boy * 0.3; x = Math.max(yr + 6, Math.min(k.ew - yr - 6, x)); y = Math.min(y, k.eh - 6); if (y - boy < 6) y = boy + 6;
    return { x: (x - k.ox) / s, y: (y - k.oy) / s, px: 1 / s };
  }
  function cimCikinti(c, f) {
    var u = f.px, w = 118 * u, h = 30 * u, x = f.x - w, y = f.y - 4 * u, i, g;
    c.save(); c.lineJoin = 'round';
    c.fillStyle = 'rgba(43,74,107,0.14)'; c.beginPath(); c.ellipse(f.x, y + h + 3 * u, w * 1.02, 6 * u, 0, 0, TAU); c.fill();
    g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#f1cf9f'); g.addColorStop(1, '#e2a974');
    yuv(c, x, y, w * 2, h, 12 * u); c.fillStyle = g; c.fill();
    c.save(); yuv(c, x, y, w * 2, h, 12 * u); c.clip();
    c.fillStyle = '#9be37a'; c.fillRect(x - 4 * u, y - 2 * u, w * 2 + 8 * u, 12 * u);
    for (i = 0; i < 8; i++) { c.beginPath(); c.arc(x + (i + 0.5) * w * 2 / 8, y + 10 * u, 9 * u, 0, Math.PI); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,0.4)'; yuv(c, x + 16 * u, y + 2 * u, w * 2 - 32 * u, 3.4 * u, 1.7 * u); c.fill();
    c.restore();
    yuv(c, x, y, w * 2, h, 12 * u); c.lineWidth = 3.6 * u; c.strokeStyle = KON; c.stroke();
    cicekKucuk(c, f.x - w * 0.78, y + 1 * u, 6.5 * u, '#ffb3d1'); cicekKucuk(c, f.x + w * 0.76, y + 1 * u, 6.5 * u, '#ffffff');
    c.restore();
  }

  /* ------------------------------------------------------------ ADA */
  var AKT = 1;
  var ADA = {
    id: 'tohum', sira: 15, ad: 'Tohum Çiftliği', renk: '#7ccf4a',
    ikon: function (ctx, r) {
      try {
        ctx.save(); ctx.lineJoin = 'round';
        var g = ctx.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#9bdcf6'); g.addColorStop(1, '#e8f7ff');
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = g; ctx.fill();
        ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r - 1, 0, TAU); ctx.clip();
        ctx.scale(r / 300, r / 300);   // yerel birim: daire yarıçapı 300
        gunes(ctx, -170, -165, 56, 0, { parla: 0.5 });
        tepe(ctx, -320, 320, 60, 70, '#c6ecb0', 160, 0.5, 320);
        tepe(ctx, -320, 320, 130, 50, '#9be37a', 130, 2.0, 320);
        ctx.fillStyle = '#9be37a'; ctx.fillRect(-320, 150, 640, 180);
        ctx.fillStyle = KON; ctx.fillRect(-320, 147, 640, 5);
        ctx.fillStyle = '#e8c08e'; ctx.strokeStyle = KON; ctx.lineWidth = 6; yuv(ctx, -230, 150, 300, 70, 26); ctx.fill(); ctx.stroke();
        ctx.save(); ctx.translate(-80, 150); boru(ctx, [[0, 0], [3, -120]], 26, '#6fc84a'); yaprak(ctx, 0, -50, -0.5, 100, 36, '#7ccf4a'); yaprak(ctx, 0, -80, Math.PI + 0.45, 100, 36, '#8be05a'); aycicegiBas(ctx, 3, -150, 78, 0, true, false); ctx.restore();
        civciv(ctx, 128, 246, 1.3, 0, { dir: -1 });
        ctx.restore(); ctx.restore();
      } catch (e) { hata('ikon', e); }
    },
    arkaPlan: function (ctx, W, H, K, t) { try { arkaCiz(ctx, W, H, K, t); } catch (e) { hata('arkaPlan', e); } },
    bolumler: [
      { adNo: 1, ikon: function (c, r) { try { bolumIkon(c, r, 1); } catch (e) { hata('ikon', e); } }, ad: 'Tohumu sula', sesler: { giris: 'tohum1_giris', ogret: 'tohum1_ogret', ipucu: 'tohum1_ipucu', bitis: 'tohum1_bitis' }, yerGoster: true, ipucuSonra: 1, dikeyOdak: { x0: 430, x1: 1560 } },
      { adNo: 2, ikon: function (c, r) { try { bolumIkon(c, r, 2); } catch (e) { hata('ikon', e); } }, ad: 'Güneş lazım', sesler: { giris: 'tohum2_giris', ogret: 'tohum2_ogret', ipucu: 'tohum2_ipucu', bitis: 'tohum2_bitis' }, yerGoster: true, ipucuSonra: 1, dikeyOdak: { x0: 430, x1: 1560 } },
      { adNo: 3, ikon: function (c, r) { try { bolumIkon(c, r, 3); } catch (e) { hata('ikon', e); } }, ad: 'Yağmur bulutu', sesler: { giris: 'tohum3_giris', ogret: 'tohum3_ogret', ipucu: 'tohum3_ipucu', bitis: 'tohum3_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 430, x1: 1560 } },
      { adNo: 4, ikon: function (c, r) { try { bolumIkon(c, r, 4); } catch (e) { hata('ikon', e); } }, ad: 'Fasulye merdiveni', sesler: { giris: 'tohum4_giris', ogret: 'tohum4_ogret', ipucu: 'tohum4_ipucu', bitis: 'tohum4_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 450, x1: 1640 } },
      { adNo: 5, ikon: function (c, r) { try { bolumIkon(c, r, 5); } catch (e) { hata('ikon', e); } }, ad: 'Fasulye köprüsü', sesler: { giris: 'tohum5_giris', ogret: 'tohum5_ogret', ipucu: 'tohum5_ipucu', bitis: 'tohum5_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 260, x1: 1730 } }
    ],

    baslat: function (n, O) {
      var cf = cfg(n); AKT = n;
      var d = {
        n: n, cf: cf, t: 0, faz: 'kur', ekili: cf.ekili, wet: 0, q: 0, commit: false, soluk: false, golgeli: false, gunesAcik: true, golgeA: 0, sunA: 1,
        b: cf.bulut ? { tur: cf.bulut.tur, x: cf.bulut.x, y: cf.bulut.y, uyku: !!cf.bulut.uyku, tut: false, ox: 0, oy: 0, wig: -9, kilit: false, gizli: !!cf.bulut.gizli } : null,
        el: null, pour: null, tohumA: null, tp: {}, hn: null, h: null, ck: { x: cf.cx, y: cf.gy + 12, dir: cf.cx > cf.px ? -1 : 1, z: 0, egim: 0, sq: 1, sev: false, agiz: 0, look: [0, 0] },
        rb: -1, rbGoster: false, wasOver: false, fin: 0, seg: [], segI: -1, otoOn: false, otoW: 0.8, otoA: null, bitti: false, nod: 0, ye: 0, henSev: false, sarilma: false, sepetSev: false, fx: 0, fx2: 0, egil: 0, sonYapildi: false
      };
      try {
        O.tepsi(cf.tepsi.map(function (e) { return { tip: 'th_' + e[0], adet: e[1], ikon: e[0] === 'su' ? kapIkon : e[0] === 'bulut' ? bulutIkon : tohumIkon }; }));
        O.calistirVar(false);
        hedefKur(d);
      } catch (e) { hata('baslat', e); }
      return d;
    },

    guncelle: function (d, dt, O) {
      try {
        var cf = d.cf, b = d.b, ck = d.ck, t, tp;
        dt = Math.min(dt, 0.05);
        d.t += dt; t = d.t;
        try { elGuncelle(d, dt, O); otoYuru(d, dt, O); } catch (e) { hata('el', e); }
        if (d.h) { d.h.bt += dt; d.h.kt = d.sonYapildi ? d.h.kt + dt : 0; }
        // bulut: gölge / yağmur
        var over = b && !b.gizli ? Math.abs(b.x - cf.px) < 170 : false, yagOver = b && !b.gizli && b.tur === 'yagmur' && Math.abs(b.x - cf.px) < 150;
        if (b && d.commit && !d.sonYapildi) { b.kilit = true; if (b.tut) b.tut = false; }
        if (b && b.kilit && Math.abs(b.x - cf.px) < 360) { var sd = d.n === 5 ? 1 : (b.x <= cf.px ? -1 : 1), gx = cl(cf.px + sd * 420, 570, 1540); b.x += (gx - b.x) * Math.min(1, dt * 2.4); b.y += ((d.n === 5 ? 226 : 300) - b.y) * Math.min(1, dt * 2); }
        // 73: yağmur bulutu yatağa gelmeden bırakılırsa birkaç saniye sonra yumuşakça tepsiye döner
        if (b && b.tur === 'yagmur') {
          if (b.ret) {
            b.ret.t += dt;
            if (b.ret.t >= 0.5) { b.ret = null; b.gizli = true; b.away = 0; try { O.tepsiArtir('th_bulut'); } catch (e) {} ses(O, 'tik', 0.4); }
          } else if (!b.gizli && !b.tut && !yagOver && d.wet < 0.999 && d.faz === 'kur' && !d.otoOn && !d.otoA && !d.el) {
            b.away = (b.away || 0) + dt;
            if (b.away > 3.4) { var tk = tepsiKonum(O, 'th_bulut'); b.ret = { t: 0, x0: b.x, y0: b.y, tx: tk.x, ty: tk.y - 20 }; ses(O, 'yay', 0.3); }
          } else b.away = 0;
        }
        d.golgeli = over; d.gunesAcik = !over;
        d.golgeA += ((over ? 1 : 0) - d.golgeA) * Math.min(1, dt * 5);
        d.sunA += ((over ? 0 : 1) - d.sunA) * Math.min(1, dt * 5);
        if (yagOver && d.ekili) d.wet = Math.min(1, d.wet + dt / 1.5);
        // gökkuşağı: yağmur bulutu çekilirken
        if (b && !b.gizli && b.tur === 'yagmur') {
          if (d.wasOver && !yagOver && d.wet >= 0.999 && !d.rbGoster) { d.rbGoster = true; d.rb = 0; ses(O, 'isik', 0.6); ef(O, 'pirilti', cf.px, cf.Y0 - 380, { adet: 14 }); }
          d.wasOver = yagOver;
        }
        if (d.rb >= 0) { d.rb += dt; if (d.rb > 9) d.rb = -1; }
        // sulama kabı
        if (d.pour) {
          var p = d.pour, pt; p.t += dt; pt = p.t;
          if (pt > 0.7 && !p.ses1) { p.ses1 = true; ses(O, 'su', 0.6); }
          if (pt > 1.25 && !p.ses2) { p.ses2 = true; ses(O, 'su', 0.5); }
          if (pt > 0.75 && pt < 1.9) { p.fx -= dt; if (p.fx <= 0) { p.fx = 0.22; ef(O, 'plop', cf.px - 20 + ((pt * 37) % 1) * 40, cf.Y0 - 6, { boyut: 0.3, adet: 2 }); } }
          if (pt > 0.85) d.wet = Math.max(d.wet, es((pt - 0.85) / 1.0));
          if (pt >= 2.4) { d.pour = null; d.wet = 1; }
        }
        // tohum ekme
        if (d.tohumA) {
          d.tohumA.t += dt;
          if (d.tohumA.t >= 0.5) { d.tohumA = null; d.ekili = true; ses(O, 'plop', 0.6); ef(O, 'toz', cf.px, cf.Y0 - 6, { adet: 6 }); ef(O, 'pirilti', cf.px, cf.Y0 - 24, { adet: 5 }); d.tp.toprak = d.t; }
        }
        // büyüme
        d.soluk = d.ekili && d.wet >= 0.999 && d.golgeli && !d.commit;
        if (d.faz === 'kur') {
          var qt = d.ekili ? Q0 * es(d.wet) : 0;
          if (!d.commit) {
            if (d.q < qt) d.q = Math.min(qt, d.q + dt * 0.2);
            if (d.ekili && d.wet >= 0.999 && d.gunesAcik && !d.pour && !d.tohumA && !(b && b.tut)) {
              d.commit = true; d.faz = 'buyu'; d.fx = 0; d.fx2 = 0; elDurdur(d, O);
              ses(O, 'yay', 0.6); ses(O, 'plop', 0.4); ef(O, 'tohum', cf.px, cf.Y0, {}); ef(O, 'toz', cf.px, cf.Y0 - 6, { adet: 6 });
              try { O.feza('sevin', 1.4); } catch (e) {}
            }
          }
        }
        if (d.faz === 'buyu') {
          d.q = Math.min(1, d.q + dt * (1 - Q0) / cf.gt);
          tp = mevcutBoy(d);
          d.fx -= dt; if (d.fx <= 0) { d.fx = 0.17; ef(O, 'pirilti', tp.x, tp.y, { adet: 3 }); }
          d.fx2 -= dt; if (d.fx2 <= 0) { d.fx2 = 0.55; ef(O, 'yaprak', cf.px, cf.Y0 - 120, { adet: 2, yay: 120 }); }
          if (d.q >= 1) { d.faz = 'kutla'; d.q = 1; d.sonYapildi = true; try { O.feza('sevin', 2.5); } catch (e) {} kutlamaKur(d, O); }
        }
        // civciv
        if (d.faz === 'kutla') kutlamaGuncelle(d, dt, O);
        else {
          ck.x = cf.cx; ck.y = cf.gy + 12; ck.dir = cf.cx > cf.px ? -1 : 1; ck.egim = 0; ck.sq = 1; ck.sev = false; ck.agiz = 0;
          var tz = d.tp.civ != null ? t - d.tp.civ : 9;
          ck.z = tz < 0.8 ? Math.abs(Math.sin(tz * 9)) * 36 * (1 - tz / 0.8) : 0;
          if (d.faz === 'buyu') { ck.z += Math.abs(Math.sin(t * 7)) * 16; ck.sev = d.q > 0.5; ck.agiz = 0.5; }
          var hx = ck.x, hy = ck.y - 120, tx, ty;
          if (d.el) { tx = d.el.x; ty = d.el.y; }
          else if (!d.ekili) { tx = cf.px; ty = cf.gy - 60; }
          else if (d.wet < 0.999) { tx = cf.px; ty = cf.gy - 60; }
          else if (d.golgeli && b && !b.gizli) { tx = b.x; ty = b.y; ck.egim = 0.1 * Math.sin(t * 2.2); }
          else { tp = mevcutBoy(d); tx = tp.x; ty = tp.y; }
          var ll = Math.sqrt((tx - hx) * (tx - hx) + (ty - hy) * (ty - hy)) || 1;
          ck.look[0] += ((tx - hx) / ll - ck.look[0]) * Math.min(1, dt * 8); ck.look[1] += ((ty - hy) / ll - ck.look[1]) * Math.min(1, dt * 8);
        }
      } catch (e) { hata('guncelle', e); }
    },

    ciz: function (d, c, O) {
      try {
        var cf = d.cf, t = d.t, px = cf.px, gy = cf.gy, Y0 = cf.Y0, b = d.b, ck = d.ck, i;
        // 1) kayalık + su (74, 75)
        if (cf.su) suCiz(c, cf.su[0], cf.su[1], cf.su[2], t);
        if (cf.kayalik) cf.kayalik.forEach(function (k) {
          kayalik(c, k[0], k[1], k[2], t);
          for (var q = 0; q < 6; q++) { var fx = (k[0] < 0 ? 140 : k[0] + 70) + q * 170; if (fx < Math.min(k[1], 1560) - 40) cicekKucuk(c, fx, k[2] - 4, 7, ['#ffffff', '#ffb3d1', '#ffd45c'][q % 3]); }
          if (k[0] > 1000) calilik(c, d.n === 5 ? 1522 : 1610, k[2] + 2, 1.0);
        });
        if (d.n === 5) { try { cimCikinti(c, fezaAyak(O)); } catch (e) { hata('cikinti', e); } }
        // 2) hedef (sepet / tavuk + yuva)
        if (d.n === 4) {
          var hd = cf.hedef; sepet(c, hd.x, hd.y, 1.0, t, d.sepetSev || d.ye);
        } else if (d.n === 5) {
          var hz = cf.hedef, tz2 = d.tp.tavuk != null ? t - d.tp.tavuk : 9;
          yuva(c, hz.x + 108, hz.y + 4, 0.8);
          tavuk(c, hz.x, hz.y + 12, 1.0, t, { dir: 1, sev: d.henSev || tz2 < 1, z: d.sarilma ? Math.abs(Math.sin(d.fin * 6)) * 30 : (tz2 < 0.8 ? Math.abs(Math.sin(tz2 * 9)) * 28 * (1 - tz2 / 0.8) : 0) });
        }
        // 3) gökkuşağı (73)
        if (d.rb >= 0) { var ra = es(d.rb / 0.8) * (1 - es((d.rb - 6.5) / 2)); gokkusagi(c, px + 40, gy - 50, 380, 0.62 * ra); }
        // 4) güneş + ışık huzmesi
        var gz = d.tp.gunes != null && t - d.tp.gunes < 0.9;
        gunes(c, px, 150, 58, t, { parla: d.sunA * 0.75 + 0.25, goz: gz });
        if (d.sunA > 0.02) {
          var bg = c.createLinearGradient(0, 210, 0, Y0); bg.addColorStop(0, 'rgba(255,240,150,' + (0.36 * d.sunA).toFixed(3) + ')'); bg.addColorStop(1, 'rgba(255,240,150,' + (0.05 * d.sunA).toFixed(3) + ')');
          c.fillStyle = bg; c.beginPath(); c.moveTo(px - 46, 206); c.lineTo(px + 46, 206); c.lineTo(px + 170, Y0); c.lineTo(px - 170, Y0); c.closePath(); c.fill();
          for (i = 0; i < 6; i++) { var u = (t * 0.12 + i / 6) % 1; c.fillStyle = 'rgba(255,248,200,' + (0.8 * Math.sin(Math.PI * u) * d.sunA).toFixed(3) + ')'; c.beginPath(); c.arc(px + (i - 2.5) * 44 * (0.4 + u * 0.9), 220 + (Y0 - 240) * u, 4 + (i % 2) * 2, 0, TAU); c.fill(); }
        }
        // hedef parıltısı (girişte)
        if (d.h && d.h.bt < 2.6 && d.h.kt === 0) {
          var h = d.h, ga = 0.5 * Math.sin(Math.PI * h.bt / 2.6), gr = h.gr * (0.9 + 0.12 * Math.sin(Math.PI * h.bt / 2.6));
          var rg = c.createRadialGradient(h.gx, h.gy, gr * 0.15, h.gx, h.gy, gr); rg.addColorStop(0, 'rgba(255,236,130,' + ga + ')'); rg.addColorStop(1, 'rgba(255,236,130,0)');
          c.fillStyle = rg; c.beginPath(); c.arc(h.gx, h.gy, gr, 0, TAU); c.fill();
        }
        // 5) bulut gölgesi (zeminde)
        if (b && !b.gizli && (d.n !== 5 || b.x < cf.su[0] - 40 || b.x > cf.su[1] + 40)) {
          var sa = 0.26 * (1 - Math.min(1, Math.max(0, (b.y - 200)) / 700) * 0.5);
          c.fillStyle = 'rgba(110,100,196,' + sa.toFixed(3) + ')'; c.beginPath(); c.ellipse(b.x, gy + 2, 190, 22, 0, 0, TAU); c.fill();
        }
        // 6) yatak + bitki + yatak önü
        yatakArka(c, d, px, gy, t);
        c.save(); c.translate(px, Y0);
        var q = d.q, ps = 1;
        if (d.faz === 'kutla' && d.fin < 0.6) ps = 1 + 0.05 * Math.sin(d.fin * 16) * (1 - d.fin / 0.6);
        var tw = d.tp.bitki != null ? t - d.tp.bitki : 9; if (tw < 0.9) { d.egil = Math.sin(tw * 14) * 10 * (1 - tw / 0.9); } else d.egil = d.nod ? Math.sin(d.fin * 4) * 6 : 0;
        c.scale(ps, ps);
        if (d.ekili) {
          if (q <= 0.002) { tohumCiz(c, 0, -3, 0.8, -0.4); }
          else bitkiCiz(c, d, q, t, d.faz === 'kutla');
        } else {
          // boş yatak: "buraya" halkası (tohum tutulurken ya da bekleyince)
          var hz2 = (d.el && d.el.tip === 'th_tohum') || (d.hn && d.hn.ph);
          if (hz2) { c.setLineDash([14, 10]); c.lineDashOffset = -t * 12; c.lineWidth = 6; c.strokeStyle = 'rgba(255,150,30,' + (0.55 + 0.3 * Math.sin(t * 4)).toFixed(3) + ')'; c.fillStyle = 'rgba(255,236,150,0.3)'; c.beginPath(); c.ellipse(0, -8, 120, 34, 0, 0, TAU); c.fill(); c.stroke(); c.setLineDash([]); }
        }
        if (d.tohumA) { var ta = d.tohumA, tu = es(ta.t / 0.5), tx = lerp(ta.x0, px, tu) - px, ty = lerp(ta.y0, Y0 - 6, tu) - Y0 - Math.sin(Math.PI * tu) * 70; tohumCiz(c, tx, ty, 1.0 - 0.2 * tu, tu * 6); }
        c.restore();
        yatakOn(c, d, px, gy, t);
        // 7) civciv
        var okk = { dir: ck.dir, z: ck.z, look: ck.look, sev: ck.sev, egim: ck.egim, sq: ck.sq, agiz: ck.agiz, ph: 0.3, kapali: false };
        if (d.ye) { okk.agiz = 0.9 * Math.max(0, Math.sin(t * 16)); okk.z = Math.abs(Math.sin(t * 8)) * 9; }
        civciv(c, ck.x, ck.y, 1.55, t, okk);
        // 9) düşünce balonu (bulutun arkasında kalır)
        if (d.h) {
          var bd = balonDurum(d.h), ic = balonIcerik(d.n, t);
          if (d.h.kt > 0) {
            var u2 = d.h.kt, al = Math.max(0, 1 - u2 * 4);
            balonCiz(c, bd.x, bd.y, bd.s, d.h.tx, d.h.ty, t, al, ic);
          } else if (d.faz === 'kur' || d.faz === 'buyu') balonCiz(c, bd.x, bd.y, bd.s, d.h.tx, d.h.ty, t, 1, ic);
        }
        // 8) bulut + yağmur
        if (b && !b.gizli) {
          var bw = t - b.wig, bwig = bw < 0.7 ? Math.sin(bw * 18) * 0.05 * (1 - bw / 0.7) : 0, by = b.y + (b.tut ? 0 : Math.sin(t * 1.3 + 1) * 6);
          var rbx = b.x, rby = by, rsc = 1, ral = 1;
          if (b.ret) { var ru = es(b.ret.t / 0.5); rbx = lerp(b.ret.x0, b.ret.tx, ru); rby = lerp(b.ret.y0, b.ret.ty, ru); rsc = 1 - 0.68 * ru; ral = 1 - 0.6 * ru; }
          if (b.tur === 'yagmur' && !b.ret) { var yOver = Math.abs(b.x - px) < 150, yE = yOver ? Y0 - 20 : gy - 4; yagmurCiz(c, b.x, by + 80, yE, t, 0.85); if (yOver && d.wet < 0.999) { c.fillStyle = 'rgba(124,198,238,0.5)'; c.beginPath(); c.ellipse(px, Y0 - 8, 110, 8, 0, 0, TAU); c.fill(); } }
          c.save(); c.globalAlpha = ral; c.translate(rbx, rby); c.scale(rsc, rsc); c.rotate(bwig); bulut(c, 0, 0, 1.0, t, { tur: b.tur, tut: b.tut, uyku: b.uyku }); c.restore();
        }
        // 10) sulama kabı animasyonu
        if (d.pour) kapAnim(c, d, t);
        // 11) eldeki eşya
        if (d.el) {
          c.save(); c.shadowColor = 'rgba(0,0,0,0.25)'; c.shadowBlur = 12; c.shadowOffsetY = 8;
          if (d.el.tip === 'th_su') kap(c, d.el.x, d.el.y - 14, 1.3, -0.08, t);
          else if (d.el.tip === 'th_bulut') bulut(c, d.el.x, d.el.y - 10, 0.95, t, { tur: 'yagmur', tut: true });
          else tohumCiz(c, d.el.x, d.el.y - 14, 1.5, -0.4);
          c.restore();
          if (d.el.tip !== 'th_bulut' && bedde(d, d.el.x, d.el.y)) { c.save(); c.setLineDash([14, 10]); c.lineDashOffset = -t * 12; c.lineWidth = 6; c.strokeStyle = 'rgba(255,200,40,0.85)'; c.beginPath(); c.ellipse(px, Y0 - 20, 170, 60, 0, 0, TAU); c.stroke(); c.restore(); }
        }
      } catch (e) { hata('ciz', e); }
    },

    dokun: function (d, tur, x, y, O) {
      try {
        if (tur === 'bas' || tur === 'surukle') elDurdur(d, O);
        if (tur === 'bas') {
          if (minikTikla(d, O, x, y)) return;
          if (d.faz === 'kur' && !d.el && !d.otoA && bulutTut(d, O, x, y)) return;
          tikla(d, O, x, y);
        } else if (tur === 'surukle') {
          if (d.el) { d.el.x = x; d.el.y = y; }
          else if (d.b && d.b.tut && !d.otoA) bulutTasi(d, x, y);
        } else if (tur === 'birak') {
          if (d.el && !d.otoA) elBirak(d, O, x, y);
          else if (d.b && d.b.tut && !d.otoA) { d.b.tut = false; ses(O, 'birak', 0.4); }
        }
      } catch (e) { hata('dokun', e); }
    },

    tepsidenAl: function (d, tip, x, y, O) {
      try {
        if (d.faz !== 'kur' || d.el) { try { O.tepsiArtir(tip); } catch (e) {} return; }
        elDurdur(d, O);
        d.el = { tip: tip, x: x, y: y };
        try { O.tepsiAzalt(tip); } catch (e) {}
        ses(O, 'al', 0.6);
      } catch (e) { hata('tepsidenAl', e); }
    },

    calistir: function () {},

    sifirla: function (d, O) {
      try {
        elDurdur(d, O);
        if (d.hn) { d.hn.ph = 0; d.hn.idle = 0; d.hn.ilk = false; }
        if (d.el) { try { O.tepsiArtir(d.el.tip); } catch (e) {} d.el = null; }
        d.otoA = null; if (d.b) d.b.tut = false;
      } catch (e) { hata('sifirla', e); }
    },

    oto: function (d, O) { d.otoOn = true; d.otoW = 0.7; },

    ipucu: function (d, O) { try { elBaslat(d, O); } catch (e) { hata('ipucu', e); } },

    temizle: function () {}
  };
  global.ADALAR.push(ADA);
  try { global.ADA_TOHUM = ADA; } catch (e) {}

  function kapAnim(c, d, t) {
    var cf = d.cf, p = d.pour, pt = p.t, ang = -0.62, s = 1.4, offx = -118 * s, offy = -58 * s;
    var ca = Math.cos(-0.62), sa = Math.sin(-0.62), rx = offx * ca - offy * sa, ry = offx * sa + offy * ca;
    var rose = { x: cf.px - 6, y: cf.Y0 - (cf.rose || 250) }, tgt = { x: rose.x - rx, y: rose.y - ry };
    var fly = es(pt / 0.4), til = es((pt - 0.4) / 0.3), geri = es((pt - 1.9) / 0.5);
    var x = lerp(p.x0, tgt.x, fly), y = lerp(p.y0, tgt.y, fly) - Math.sin(Math.PI * fly) * 40, a = ang * til * (1 - geri) - 0.08 * (1 - til);
    y -= geri * 120; x += geri * 60;
    c.save(); c.globalAlpha = 1 - geri;
    kap(c, x, y, s, a, t);
    c.restore();
    if (pt > 0.7 && pt < 1.95) {
      var kv = es((pt - 0.7) / 0.15) * (1 - es((pt - 1.8) / 0.15)), i, uu, yy, xx;
      var rwx = x + (offx * Math.cos(a) - offy * Math.sin(a)), rwy = y + (offx * Math.sin(a) + offy * Math.cos(a));
      c.save(); c.lineCap = 'round';
      for (i = 0; i < 12; i++) {
        uu = (t * 2.0 + i * 0.083) % 1; yy = rwy + (cf.Y0 - 14 - rwy) * uu; xx = rwx + ((i % 5) - 2) * 8 * uu - 6 * uu;
        c.globalAlpha = kv * (uu > 0.9 ? (1 - uu) / 0.1 : 1);
        c.strokeStyle = KON; c.lineWidth = 9; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx, yy + 18); c.stroke();
        c.strokeStyle = '#7cc6ee'; c.lineWidth = 5; c.stroke();
      }
      c.restore();
    }
  }
})(window);
