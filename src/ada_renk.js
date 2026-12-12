/* Feza'nın Keşif Treni — Renk Bahçesi (sira 10, bölüm 46–50). Sözleşme: SPEC.md §3
   Kural: kırmızı+sarı=turuncu, mavi+sarı=yeşil, kırmızı+mavi=mor. İki boya kovasını büyük kaba dök, karışım rengi görünür;
   düşünce balonundaki renk olunca papağan/çiçek/gökkuşağı o renge boyanır.
   46 Turuncu (kapta sarı var, kırmızı ekle)   47 Yeşil (kapta mavi var, doğru boyayı seç)   48 Mor (boş kap, iki kova)
   49 Çiçek (üç kova, turuncu iste)   50 BÜYÜK FİNAL: gökkuşağının eksik üç şeridini (turuncu, yeşil, mor) karıştır */
(function (global) {
  'use strict';
  var KON = '#2b4a6b', TAU = Math.PI * 2;

  function hata(k, e) { try { global.MF && MF.hata('renk ' + k, e); } catch (x) {} }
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

  /* ------------------------------------------------------------ renkler */
  var RENK = { k: '#ff5a5a', s: '#ffd23f', m: '#4aa3ff', o: '#ff9a2e', y: '#4fcf7a', p: '#a56bff', b: '#f1f4f8' };
  var TIP = { k: 'kirmizi', s: 'sari', m: 'mavi' };
  var HARF = { kirmizi: 'k', sari: 's', mavi: 'm' };
  var CIFT = { o: ['k', 's'], y: ['s', 'm'], p: ['k', 'm'] };
  function karisim(a) {
    if (a.length === 1) return a[0];
    if (a[0] === a[1]) return a[0];
    var s = [a[0], a[1]].sort().join('');
    return s === 'ks' ? 'o' : s === 'ms' ? 'y' : 'p';
  }
  function rgb(h) { if (h[0] === '#') return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; var m = h.match(/\d+/g); return [+m[0], +m[1], +m[2]]; }
  function kar(a, b, u) { var A = rgb(a), B = rgb(b); return 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * u) + ',' + Math.round(A[1] + (B[1] - A[1]) * u) + ',' + Math.round(A[2] + (B[2] - A[2]) * u) + ')'; }
  function koyu(c, f) { var A = rgb(c); return 'rgb(' + Math.round(A[0] * f) + ',' + Math.round(A[1] * f) + ',' + Math.round(A[2] * f) + ')'; }
  function acik(c, u) { return kar(c, '#ffffff', u); }

  /* ------------------------------------------------------------ boya kovası (tepsi ikonu + sürükleme + dökme) */
  function kova(c, renk, s) {
    c.save(); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = 4; c.strokeStyle = KON;
    c.beginPath(); c.arc(0, -34, 40, Math.PI * 1.08, Math.PI * 1.92); c.lineWidth = 6; c.stroke();   // sap
    c.lineWidth = 4;
    c.beginPath(); c.moveTo(-46, -34); c.lineTo(-36, 44); c.quadraticCurveTo(0, 54, 36, 44); c.lineTo(46, -34); c.closePath();
    c.fillStyle = renk; c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.38)'; c.beginPath(); c.moveTo(-36, -22); c.lineTo(-30, 30); c.lineTo(-22, 30); c.lineTo(-27, -22); c.closePath(); c.fill();
    c.fillStyle = '#fff'; yuv(c, -49, -44, 98, 20, 10); c.fill(); c.stroke();
    c.fillStyle = acik(renk, 0.35); c.beginPath(); c.ellipse(0, -34, 40, 8, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.ellipse(-14, -36, 9, 3, -0.2, 0, TAU); c.fill();
    c.restore();
  }
  function kovaIkon(h) { return function (ctx, r) { ctx.save(); ctx.translate(0, r * 0.1); kova(ctx, RENK[h], r * 0.86 / 72); ctx.restore(); }; }   // sap dahil tamamı yuvanın içinde

  /* ------------------------------------------------------------ papağan / çiçek / damla */
  function papagan(c, x, y, s, renk, t, hop, sev, ucus) {
    var yz = -Math.abs(Math.sin(hop * 9)) * 34 * Math.max(0, 1 - hop / 1.2) * (hop > 0 ? 1 : 0) - (sev ? Math.abs(Math.sin(t * 5)) * 14 : 0);
    var sal = Math.sin(t * 1.6) * 0.03 + (sev ? Math.sin(t * 7) * 0.05 : 0);
    var kol = koyu(renk, 0.8), kol2 = koyu(renk, 0.64);
    c.save(); c.translate(x, y + yz); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = KON; c.lineWidth = 4;
    if (!ucus) { c.fillStyle = 'rgba(40,70,110,0.14)'; c.beginPath(); c.ellipse(0, 6 - yz / s, 62, 10, 0, 0, TAU); c.fill(); }
    c.rotate(sal);
    // kuyruk
    c.fillStyle = kol2; c.beginPath(); c.moveTo(-12, -40); c.quadraticCurveTo(-44, 14, -54, 46); c.quadraticCurveTo(-34, 38, -20, 28); c.quadraticCurveTo(-16, 46, -6, 56); c.quadraticCurveTo(10, 30, 8, -30); c.closePath(); c.fill(); c.stroke();
    // ayaklar
    c.fillStyle = '#ffb84a'; yuv(c, -20, -4, 14, 12, 5); c.fill(); c.stroke(); yuv(c, 8, -4, 14, 12, 5); c.fill(); c.stroke();
    // gövde
    c.fillStyle = renk; c.beginPath(); c.ellipse(0, -66, 44, 60, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = acik(renk, 0.5); c.beginPath(); c.ellipse(10, -58, 25, 40, 0, 0, TAU); c.fill();
    // kanat
    c.save(); c.translate(-18, -74); c.rotate(sev ? -0.5 + Math.sin(t * 9) * 0.4 : Math.sin(t * 1.6) * 0.05);
    c.fillStyle = kol; c.beginPath(); c.ellipse(0, 6, 22, 42, 0.15, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.ellipse(-6, -8, 5, 16, 0.15, 0, TAU); c.fill();
    c.restore();
    // tepe tüyleri
    c.fillStyle = kol; for (var i = 0; i < 3; i++) { c.beginPath(); c.ellipse(-8 + i * 12, -170 - (i === 1 ? 10 : 0), 8, 18, -0.4 + i * 0.4, 0, TAU); c.fill(); c.stroke(); }
    // baş
    c.fillStyle = renk; c.beginPath(); c.arc(8, -138, 36, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(-6, -158, 11, 5, -0.5, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,120,150,0.5)'; c.beginPath(); c.arc(10, -124, 8, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(16, -146, 11, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = KON; c.beginPath(); c.arc(19, -145, 5.5, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(21, -147, 1.8, 0, TAU); c.fill();
    // gaga
    c.fillStyle = '#ffb84a'; c.beginPath(); c.moveTo(36, -142); c.quadraticCurveTo(64, -140, 58, -110); c.quadraticCurveTo(50, -122, 36, -122); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = KON; c.lineWidth = 3; c.beginPath(); c.moveTo(38, -128); c.quadraticCurveTo(48, -128, 54, -122); c.stroke();
    c.restore();
  }
  function cicek(c, x, y, s, renk, t, hop, sev) {
    var sal = Math.sin(t * 1.5) * 0.04 + (sev ? Math.sin(t * 6) * 0.05 : 0), yz = -Math.abs(Math.sin(hop * 9)) * 20 * Math.max(0, 1 - hop / 1.2) * (hop > 0 ? 1 : 0);
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = KON; c.lineWidth = 4;
    c.fillStyle = 'rgba(40,70,110,0.14)'; c.beginPath(); c.ellipse(0, 4, 56, 9, 0, 0, TAU); c.fill();
    c.save(); c.translate(0, yz); c.rotate(sal);
    c.strokeStyle = KON; c.lineWidth = 14; c.beginPath(); c.moveTo(0, -30); c.quadraticCurveTo(6, -80, 0, -140); c.stroke();
    c.strokeStyle = '#7fd8b4'; c.lineWidth = 8; c.beginPath(); c.moveTo(0, -30); c.quadraticCurveTo(6, -80, 0, -140); c.stroke();
    c.lineWidth = 4; c.strokeStyle = KON; c.fillStyle = '#7fd8b4';
    c.beginPath(); c.moveTo(2, -70); c.quadraticCurveTo(44, -96, 52, -64); c.quadraticCurveTo(22, -50, 2, -70); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-2, -54); c.quadraticCurveTo(-44, -80, -52, -48); c.quadraticCurveTo(-22, -34, -2, -54); c.fill(); c.stroke();
    var i, a;
    c.fillStyle = renk; for (i = 0; i < 7; i++) { a = i * TAU / 7 - 1.57; c.beginPath(); c.arc(Math.cos(a) * 36, -156 + Math.sin(a) * 36, 26, 0, TAU); c.fill(); c.stroke(); }
    c.fillStyle = renk; c.beginPath(); c.arc(0, -156, 30, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.45)'; for (i = 0; i < 7; i++) { a = i * TAU / 7 - 1.57; c.beginPath(); c.ellipse(Math.cos(a) * 40 - 6, -156 + Math.sin(a) * 40 - 6, 8, 4, -0.6, 0, TAU); c.fill(); }
    c.fillStyle = '#ffd45c'; c.beginPath(); c.arc(0, -156, 21, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = KON; c.beginPath(); c.arc(-7, -160, 2.6, 0, TAU); c.arc(7, -160, 2.6, 0, TAU); c.fill();
    c.lineWidth = 2.6; c.beginPath(); if (sev) { c.fillStyle = '#ff8a7a'; c.arc(0, -152, 7, 0, Math.PI); c.closePath(); c.fill(); } else c.arc(0, -154, 6, 0.2, Math.PI - 0.2); c.stroke();
    c.restore();
    c.lineWidth = 4; c.strokeStyle = KON; c.fillStyle = '#b9a6ff';
    c.beginPath(); c.moveTo(-44, -34); c.lineTo(-34, 0); c.lineTo(34, 0); c.lineTo(44, -34); c.closePath(); c.fill(); c.stroke();
    yuv(c, -52, -50, 104, 22, 9); c.fillStyle = '#c9b8ff'; c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.ellipse(-24, -40, 14, 3, 0, 0, TAU); c.fill();
    c.restore();
  }
  function damla(c, x, y, s, renk, t) {   // düşünce balonundaki renk lekesi
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineWidth = 3.4; c.strokeStyle = KON;
    c.beginPath(); c.moveTo(0, -46); c.bezierCurveTo(10, -26, 34, -8, 34, 10); c.arc(0, 10, 34, 0, Math.PI); c.bezierCurveTo(-34, -8, -10, -26, 0, -46); c.closePath();
    c.fillStyle = renk; c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(-14, 4, 8, 14, 0.35, 0, TAU); c.fill();
    c.restore();
  }
  function kalpCiz(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = KON; c.fillStyle = '#ff6f8f';
    c.beginPath(); c.moveTo(0, 22); c.bezierCurveTo(-34, -2, -26, -30, -10, -28); c.bezierCurveTo(-3, -27, 0, -20, 0, -16);
    c.bezierCurveTo(0, -20, 3, -27, 10, -28); c.bezierCurveTo(26, -30, 34, -2, 0, 22); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(-12, -16, 6, 3.5, -0.7, 0, TAU); c.fill(); c.restore();
  }

  /* ------------------------------------------------------------ düşünce balonu */
  var BULUT = [[-40, 4, 28], [-16, -14, 34], [18, -16, 34], [42, 2, 28], [-18, 14, 27], [18, 14, 27], [0, 0, 32]];
  function balonCiz(c, cx, cy, s, tx, ty, renk, t, alfa, ic) {
    if (alfa <= 0.01 || s <= 0.02) return;
    var i, q, ux = tx - cx, uy = ty - cy, D = Math.sqrt(ux * ux + uy * uy) || 1;
    ux /= D; uy /= D;
    var rx = 70 * s, ry = 48 * s, edge = 1 / Math.sqrt((ux / rx) * (ux / rx) + (uy / ry) * (uy / ry)), L = Math.max(D - edge, 30);
    c.save(); c.globalAlpha = alfa; c.lineJoin = 'round';
    c.fillStyle = 'rgba(40,70,110,0.10)'; c.beginPath(); c.ellipse(cx, cy + 58 * s, 52 * s, 7 * s, 0, 0, TAU); c.fill();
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
    if (ic) ic(c, t); else damla(c, 0, 4, 1.15, renk, t);
    c.restore();
  }

  /* ------------------------------------------------------------ gökkuşağı (final) */
  var GK = { cx: 1160, cy: 868, R: 420, bw: 50 };
  var BANT = ['k', 'o', 's', 'y', 'm', 'p'];     // dıştan içe
  function gokkusagi(c, d, t) {
    c.save(); c.lineCap = 'butt';
    var i, r, p, fin = d.faz === 'kazandi', gl = fin ? es(d.kazT / 0.7) : 0, sk = Math.sin(t * 4);
    if (gl > 0) {   // tam renkli parlama: arkada sıcak ışık
      var g = c.createRadialGradient(GK.cx, GK.cy - 40, GK.R * 0.2, GK.cx, GK.cy - 40, GK.R * 1.5);
      g.addColorStop(0, 'rgba(255,244,190,' + (0.75 * gl).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,244,190,0)');
      c.fillStyle = g; c.beginPath(); c.arc(GK.cx, GK.cy - 40, GK.R * 1.5, 0, TAU); c.fill();
      c.lineWidth = GK.bw * 6 + 36; c.strokeStyle = 'rgba(255,255,255,' + (0.28 * gl).toFixed(3) + ')'; c.beginPath(); c.arc(GK.cx, GK.cy, GK.R - GK.bw * 3, Math.PI, TAU); c.stroke();
    }
    for (i = 0; i < 6; i++) {
      r = GK.R - GK.bw * i - GK.bw / 2; p = d.bant[i];
      if (p < 1) {
        var bek = d.rn < 3 && i === ROUND[d.rn].band && d.faz !== 'bitti';
        if (bek) { c.lineWidth = GK.bw + 22; c.strokeStyle = 'rgba(255,232,120,' + (0.3 + 0.22 * sk).toFixed(3) + ')'; c.beginPath(); c.arc(GK.cx, GK.cy, r, Math.PI, TAU); c.stroke(); }
        c.beginPath(); c.arc(GK.cx, GK.cy, r, Math.PI, TAU); c.lineWidth = GK.bw; c.strokeStyle = bek ? '#ffffff' : 'rgba(255,255,255,0.88)'; c.stroke();
        if (bek) { c.strokeStyle = acik(RENK[ROUND[d.rn].c], 0.2); c.globalAlpha = 0.26 + 0.18 * sk; c.stroke(); c.globalAlpha = 1; }
        c.setLineDash([16, 11]); c.lineWidth = 4; c.strokeStyle = KON;
        c.beginPath(); c.arc(GK.cx, GK.cy, r + GK.bw / 2 - 2, Math.PI, TAU); c.stroke();
        c.beginPath(); c.arc(GK.cx, GK.cy, r - GK.bw / 2 + 2, Math.PI, TAU); c.stroke(); c.setLineDash([]);
      }
      if (p > 0) {
        c.lineWidth = GK.bw + 7; c.strokeStyle = KON; c.beginPath(); c.arc(GK.cx, GK.cy, r, Math.PI, Math.PI + Math.PI * p); c.stroke();
      }
    }
    for (i = 0; i < 6; i++) {
      r = GK.R - GK.bw * i - GK.bw / 2; p = d.bant[i];
      if (p > 0) {
        c.lineWidth = GK.bw; c.strokeStyle = RENK[BANT[i]]; c.beginPath(); c.arc(GK.cx, GK.cy, r, Math.PI, Math.PI + Math.PI * p); c.stroke();
        if (gl > 0) { c.lineWidth = GK.bw; c.strokeStyle = 'rgba(255,255,255,' + (gl * (0.2 + 0.12 * Math.sin(t * 5 - i))).toFixed(3) + ')'; c.stroke(); }
        c.lineWidth = 8; c.strokeStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.arc(GK.cx, GK.cy, r - 9, Math.PI, Math.PI + Math.PI * p); c.stroke();
      }
    }
    if (gl > 0) {   // parlak ışık süpürmesi
      var ph = (d.kazT * 0.5) % 1.4, a0 = Math.PI + (ph - 0.2) * Math.PI, a1 = a0 + 0.3;
      c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = GK.bw * 6;
      if (a1 > Math.PI && a0 < TAU) { c.beginPath(); c.arc(GK.cx, GK.cy, GK.R - GK.bw * 3, Math.max(Math.PI, a0), Math.min(TAU, a1)); c.globalAlpha = 0.3 * gl; c.stroke(); c.globalAlpha = 1; }
    }
    c.restore();
  }
  function miniGK(c, d, t) {   // düşünce balonunun içi: küçük gökkuşağı (yalnız sıradaki şerit kalın, renkli ve parlak) + o rengin büyük damlası
    var i, bw = 6.4, R0 = 47, r, hedef = ROUND[Math.min(d.rn, 2)].band, sk = 0.5 + 0.5 * Math.sin(t * 3), cx = -17, cy = 24, kal = 15 + sk * 2.4;
    c.save(); c.lineCap = 'butt';
    for (i = 0; i < 6; i++) {
      r = R0 - bw * i - bw / 2;
      if (i === hedef) continue;
      c.lineWidth = bw; c.strokeStyle = d.bant[i] >= 1 ? RENK[BANT[i]] : '#e8eef6';
      c.beginPath(); c.arc(cx, cy, r, Math.PI, TAU); c.stroke();
    }
    r = R0 - bw * hedef - bw / 2;
    c.lineWidth = kal + 6; c.strokeStyle = KON; c.beginPath(); c.arc(cx, cy, r, Math.PI, TAU); c.stroke();
    c.lineWidth = kal; c.strokeStyle = RENK[BANT[hedef]]; c.stroke();
    c.lineWidth = 3.4; c.strokeStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.arc(cx, cy, r - 3, Math.PI * 1.08, Math.PI * 1.5); c.stroke();
    c.lineWidth = 3; c.strokeStyle = KON; c.beginPath(); c.moveTo(cx - R0 - 4, cy + 1); c.lineTo(cx + R0 + 4, cy + 1); c.stroke();
    damla(c, 46, 14, 0.62, RENK[BANT[hedef]], t);
    c.restore();
  }

  /* final kutlama yardımcıları */
  var FLY0 = 0.8, FLYT = 4.6;
  function ucusU(d) { return cl((d.kazT - FLY0) / FLYT, 0, 1); }
  function ucusYer(d) {
    if (d.faz !== 'kazandi' || d.kazT < FLY0 || d.kazT > FLY0 + FLYT) return null;
    var f = TAU * es(ucusU(d)) + Math.PI / 2, cx0 = GK.cx, cy0 = GK.cy - 330, rx = 600, ry = 300;
    return { x: cx0 + rx * Math.cos(f), y: cy0 + ry * Math.sin(f), dx: -rx * Math.sin(f), dy: ry * Math.cos(f) };
  }
  function akisY(n, u) { var taban = n === 4 ? 880 : 780, tepe = n === 4 ? 415 : 410; return taban - (taban - tepe) * u; }
  function akisCiz(c, d, t, n, ciz1) {   // renk aşağıdan yukarıya yumuşakça akar
    if (d.pu >= 1 || d.pc0 === d.pcT) { ciz1(d.pc); return; }
    var u = es(d.pu), yb = akisY(n, u), x, i;
    ciz1(d.pc0);
    c.save(); c.beginPath(); c.moveTo(OBJ.x - 260, yb + 700);
    for (x = -260; x <= 260; x += 20) c.lineTo(OBJ.x + x, yb + Math.sin(x * 0.045 + t * 8) * 11);
    c.lineTo(OBJ.x + 260, yb + 700); c.closePath(); c.clip();
    ciz1(d.pcT); c.restore();
    c.save(); c.lineCap = 'round'; c.lineWidth = 12; c.strokeStyle = 'rgba(255,255,255,' + (0.55 * Math.sin(Math.PI * u)).toFixed(3) + ')'; c.beginPath();
    for (x = -130; x <= 130; x += 20) { i = OBJ.x + x; if (x === -130) c.moveTo(i, yb + Math.sin(x * 0.045 + t * 8) * 11); else c.lineTo(i, yb + Math.sin(x * 0.045 + t * 8) * 11); }
    c.stroke(); c.restore();
  }
  function cicekAc(c, d, t) {   // son şerit boyanınca bütün tarhlar açar
    var i, k, f, u, hx, hy, ix, mn = Math.floor(-300 / 250) - 1, mx = Math.ceil(2000 / 250);
    for (i = -4; i <= 10; i++) {
      u = es((d.kazT - 0.25 - (i + 4) * 0.12) / 0.9); if (u <= 0) continue;
      var bx = bedX(i), renk = RENK[bedH(i)], pop = kolayGeri(u);
      for (k = 0; k < 5; k++) {
        f = FL[k]; hx = bx + f[0] + Math.sin(t * 2.4 + i + k) * 2.2; hy = 982 - f[1] - 4 * Math.sin(t * 3 + k + i);
        cicekBas(c, hx, hy, f[2] * (0.4 + 0.75 * pop), renk);
      }
    }
  }

  /* ------------------------------------------------------------ bölüm tanımları */
  var ROUND = [{ c: 'o', band: 1 }, { c: 'y', band: 3 }, { c: 'p', band: 5 }];
  var KAP_Y = 700, RX = 190, RY = 170;
  var SEV = {
    1: { cx: 760, ilk: ['s'], tepsi: [['k', 1]], hedef: 'o', obje: 'papagan' },
    2: { cx: 760, ilk: ['m'], tepsi: [['s', 1], ['k', 1]], hedef: 'y', obje: 'papagan' },
    3: { cx: 760, ilk: [], tepsi: [['k', 1], ['m', 1]], hedef: 'p', obje: 'papagan' },
    4: { cx: 760, ilk: [], tepsi: [['k', 1], ['s', 1], ['m', 1]], hedef: 'o', obje: 'cicek' },
    5: { cx: 540, ilk: [], tepsi: [['k', 2], ['s', 2], ['m', 2]], hedef: 'o', obje: 'gokkusagi' }
  };
  var OBJ = { x: 1290, y: 770 };
  function hedefNokta(n, rn) {   // düşünce balonunun gösterdiği yer
    // fx, fy: kazanınca balondaki kalbin süzüleceği yer (nesnenin yüzünü örtmesin: başının üstü)
    if (n === 4) return { tx: OBJ.x, ty: 580, bx: OBJ.x - 50, by: 330, bs: 1.7, mx: OBJ.x - 110, my: 520, ms: 0.85, fx: OBJ.x, fy: 372 };
    if (n === 5) { var b = ROUND[Math.min(rn, 2)].band, r = GK.R - GK.bw * b - GK.bw / 2; return { tx: GK.cx, ty: GK.cy - r, bx: GK.cx + 40, by: 320, bs: 2.5, mx: GK.cx - 10, my: 322, ms: 1.7, fx: GK.cx, fy: 372 }; }
    return { tx: OBJ.x + 20, ty: 500, bx: OBJ.x - 40, by: 290, bs: 1.7, mx: OBJ.x - 120, my: 560, ms: 0.85, fx: OBJ.x + 10, fy: 388 };
  }
  function bolumHedef(d, O) { return O.adaNo === 5 ? ROUND[Math.min(d.rn, 2)].c : SEV[O.adaNo].hedef; }

  function balonKur(d, O) {
    var h = hedefNokta(O.adaNo, d.rn); h.bt = 0; h.re = false; h.kt = 0; h.renk = RENK[bolumHedef(d, O)]; d.hd = h;
  }
  function balonDurum(h) {
    var bt = h.bt, k, pop = 1;
    if (!h.re) {
      if (bt < 0.5) { k = 0; pop = Math.max(0.001, kolayGeri(bt / 0.5)); } else if (bt < 4) k = 0; else if (bt < 4.7) k = es((bt - 4) / 0.7); else k = 1;
    } else {
      if (bt < 0.5) k = 1 - es(bt / 0.5); else if (bt < 4) k = 0; else if (bt < 4.7) k = es((bt - 4) / 0.7); else k = 1;
    }
    return { k: k, x: h.bx + (h.mx - h.bx) * k, y: h.by + (h.my - h.by) * k, s: (h.bs + (h.ms - h.bs) * k) * pop };
  }

  /* ------------------------------------------------------------ kap */
  function kapCiz(c, d, t) {
    var cx = d.cx, y0 = KAP_Y, n = d.kap.length;
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = 'rgba(40,70,110,0.16)'; c.beginPath(); c.ellipse(cx, y0 + RY + 6, RX + 14, 17, 0, 0, TAU); c.fill();
    c.strokeStyle = KON; c.lineWidth = 5; c.fillStyle = '#dce8f5'; c.beginPath(); c.ellipse(cx, y0, RX, RX * 0.25, 0, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(cx, y0, RX, RY, 0, 0, Math.PI); c.closePath(); c.fillStyle = '#f6fbff'; c.fill();
    var h = d.lvC, rx = RX * Math.sqrt(Math.max(0.001, 1 - (h / RY) * (h / RY))), sy = y0 + h + Math.sin(t * 3) * (d.faz === 'dok' ? 2.5 : 0.8);
    if (n > 0) {
      var c0 = RENK[d.kap[0]], res = RENK[karisim(d.kap)], yuzey;
      c.save(); c.beginPath(); c.ellipse(cx, y0, RX, RY, 0, 0, Math.PI); c.closePath(); c.clip();
      c.fillStyle = c0; c.fillRect(cx - RX, sy, RX * 2, RY + 20);
      yuzey = c0;
      if (n === 2) {
        var c1 = RENK[d.kap[1]], mt = d.mixT, sw = mt * 7 + t * 0.4, i;
        c.fillStyle = c1; c.beginPath(); c.rect(cx - RX, sy, RX * 2, RY + 20); c.fill();
        c.save(); c.beginPath(); c.rect(cx - RX, sy, RX * 2, RY + 20); c.clip();
        c.fillStyle = c0;
        for (i = 0; i < 5; i++) { var a = sw + i * 1.26, rr = 34 + i * 16 + Math.sin(t * 2 + i) * 4; c.beginPath(); c.arc(cx + Math.cos(a) * rr * 1.5, sy + 40 + Math.sin(a) * rr * 0.5, 52 - i * 4, 0, TAU); c.fill(); }
        c.restore();
        c.globalAlpha = es(mt / 1.1); c.fillStyle = res; c.fillRect(cx - RX, sy, RX * 2, RY + 20); c.globalAlpha = 1;
        yuzey = kar(kar(c0, c1, 0.5), res, es(mt / 1.1));
      }
      c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(cx - RX, y0 + RY - 40, RX * 2, 60);
      c.restore();
      c.fillStyle = acik(yuzey, 0.3); c.strokeStyle = KON; c.lineWidth = 3; c.beginPath(); c.ellipse(cx, sy, rx, rx * 0.25, 0, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.ellipse(cx - rx * 0.35, sy - 2, rx * 0.2, rx * 0.04, 0, 0, TAU); c.fill();
    }
    c.strokeStyle = KON; c.lineWidth = 5; c.beginPath(); c.ellipse(cx, y0, RX, RY, 0, 0, Math.PI); c.stroke();
    c.beginPath(); c.ellipse(cx, y0, RX, RX * 0.25, 0, 0, Math.PI); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 9; c.beginPath(); c.ellipse(cx, y0, RX - 20, RY - 20, 0, 1.9, 2.6); c.stroke();
    c.lineWidth = 6; c.beginPath(); c.ellipse(cx, y0, RX - 20, RY - 20, 0, 2.75, 2.95); c.stroke();
    // altlık
    c.fillStyle = '#b9a6ff'; yuv(c, cx - 80, y0 + RY - 2, 160, 26, 12); c.fill(); c.strokeStyle = KON; c.lineWidth = 4; c.stroke();
    c.restore();
  }
  function dokmeCiz(c, d, t) {   // dökülen kova
    var p = d.pour; if (!p) return;
    var u = p.t, cx = d.cx, y0 = KAP_Y, bx = cx + 120, by = y0 - 190, renk = RENK[p.h], x, y, ang, s = 1.55, a;
    var gir = es(u / 0.3), egim = es((u - 0.3) / 0.25), cik = es((u - 0.85) / 0.15);
    x = p.x0 + (bx - p.x0) * gir; y = p.y0 + (by - p.y0) * gir - Math.sin(gir * Math.PI) * 40;
    ang = -1.5 * egim;
    if (cik > 0) { y -= cik * 70; }
    c.save(); c.globalAlpha = 1 - cik * 0.9;
    c.translate(x, y); c.rotate(ang);
    // sıvı akışı (kovanın ucundan)
    var lx = -46 * s * 0.0 + (Math.cos(ang) * (-46 * s) - Math.sin(ang) * (-44 * s)), ly = Math.sin(ang) * (-46 * s) + Math.cos(ang) * (-44 * s);
    c.restore();
    if (u > 0.4 && u < 0.85) {
      var f = es((u - 0.4) / 0.1) * (1 - es((u - 0.78) / 0.07)), sx = x + lx, sy = y + ly, hy = y0 + d.lvC + 6;
      c.save(); c.lineCap = 'round'; c.strokeStyle = KON; c.lineWidth = 22; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + 2, sy + (hy - sy) * f); c.stroke();
      c.strokeStyle = renk; c.lineWidth = 15; c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 4; c.beginPath(); c.moveTo(sx - 3, sy); c.lineTo(sx - 3, sy + (hy - sy) * f); c.stroke(); c.restore();
    }
    c.save(); c.globalAlpha = 1 - cik * 0.9; c.translate(x, y); c.rotate(ang); kova(c, renk, s); c.restore();
  }

  /* ------------------------------------------------------------ arka plan: renk atölyesi bahçesi (önbellekli, sahne koordinatında) */
  var onb = { c: null, k: '' }, AKT = 1;
  var YK = ['k', 's', 'm', 'o', 'y', 'p'];                                  // tarh sırası (her renk bir tarh)
  var FL = [[-84, 30, 16], [-42, 46, 19], [0, 28, 16], [42, 48, 19], [84, 32, 16]];
  function bedX(i) { return 100 + i * 250; }
  function bedH(i) { return YK[((i % 6) + 6) % 6]; }
  function cicekBas(g, x, y, r, renk) {
    var i, a; g.lineJoin = 'round'; g.strokeStyle = KON; g.lineWidth = Math.max(2, r * 0.16); g.fillStyle = renk;
    for (i = 0; i < 6; i++) { a = i * TAU / 6; g.beginPath(); g.arc(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.46, 0, TAU); g.fill(); g.stroke(); }
    g.beginPath(); g.arc(x, y, r * 0.6, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.5, r * 0.16, 0, TAU); g.fill();
    g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(x, y, r * 0.34, 0, TAU); g.fill(); g.stroke();
  }
  function tomurcuk(g, x, y, r, renk) {
    g.lineJoin = 'round'; g.strokeStyle = KON; g.lineWidth = 2.6; g.fillStyle = renk;
    g.beginPath(); g.ellipse(x, y - r * 0.1, r * 0.5, r * 0.82, 0, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = '#7fd8b4'; g.beginPath(); g.moveTo(x - r * 0.56, y - r * 0.15); g.quadraticCurveTo(x, y + r * 1.1, x + r * 0.56, y - r * 0.15); g.quadraticCurveTo(x, y + r * 0.2, x - r * 0.56, y - r * 0.15); g.fill(); g.stroke();
  }
  function sap(g, hx, hy, taban) {
    g.lineCap = 'round'; g.strokeStyle = KON; g.lineWidth = 9; g.beginPath(); g.moveTo(hx, taban); g.lineTo(hx, hy); g.stroke();
    g.strokeStyle = '#7fd8b4'; g.lineWidth = 4.6; g.stroke();
    g.fillStyle = '#7fd8b4'; g.strokeStyle = KON; g.lineWidth = 2.6;
    g.beginPath(); g.ellipse(hx + 11, (hy + taban) / 2, 12, 5.5, -0.6, 0, TAU); g.fill(); g.stroke();
  }
  function yatak(g, x, h, ac) {
    var renk = RENK[h], i, f, hx, hy;
    for (i = 0; i < 5; i++) {
      f = FL[i]; hx = x + f[0]; hy = 982 - f[1]; sap(g, hx, hy, 984);
      if (ac) cicekBas(g, hx, hy, f[2], renk); else tomurcuk(g, hx, hy, f[2], renk);
    }
    g.lineJoin = 'round'; g.fillStyle = '#ecd2c4'; yuv(g, x - 118, 968, 236, 40, 16); g.fill(); g.strokeStyle = KON; g.lineWidth = 3.5; g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.45)'; yuv(g, x - 98, 974, 110, 6, 3); g.fill();
    g.fillStyle = renk; g.beginPath(); g.ellipse(x, 990, 26, 7, 0, 0, TAU); g.fill(); g.lineWidth = 2.4; g.stroke();
  }
  function tepe(g, vx0, vx1, bas, amp, renk, f, a, alt) {
    g.fillStyle = renk; g.beginPath(); g.moveTo(vx0, alt);
    for (var x = vx0; x <= vx1 + 30; x += 30) g.lineTo(x, bas - amp * (0.5 + 0.5 * Math.sin(x / f + a)));
    g.lineTo(vx1 + 30, alt); g.closePath(); g.fill();
  }
  function bulutCiz(g, x, y, s) {
    g.fillStyle = 'rgba(255,255,255,0.92)'; g.beginPath(); g.arc(x, y, 44 * s, 0, TAU); g.arc(x + 56 * s, y + 10 * s, 34 * s, 0, TAU); g.arc(x - 54 * s, y + 14 * s, 30 * s, 0, TAU); g.arc(x + 20 * s, y - 24 * s, 34 * s, 0, TAU); g.fill();
  }
  function agac(g, x, y, s, kayma) {
    var i, q, FR = [[-62, -200], [-10, -246], [48, -214], [-30, -160], [30, -158], [70, -168], [-78, -150], [10, -196], [-46, -240], [60, -262]];
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.strokeStyle = KON; g.lineWidth = 4.5;
    g.fillStyle = '#e8bdb0'; g.beginPath(); g.moveTo(-18, 0); g.quadraticCurveTo(-12, -80, -22, -150); g.lineTo(22, -150); g.quadraticCurveTo(12, -80, 18, 0); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#9be3a8'; [[-56, -196, 62], [50, -204, 66], [0, -262, 68], [-6, -176, 72]].forEach(function (q2) { g.beginPath(); g.arc(q2[0], q2[1], q2[2], 0, TAU); g.fill(); g.stroke(); });
    g.fillStyle = '#9be3a8'; [[-56, -196, 58], [50, -204, 62], [0, -262, 64], [-6, -176, 68]].forEach(function (q2) { g.beginPath(); g.arc(q2[0], q2[1], q2[2], 0, TAU); g.fill(); });
    g.fillStyle = 'rgba(255,255,255,0.28)'; g.beginPath(); g.ellipse(-30, -290, 30, 12, -0.5, 0, TAU); g.fill();
    for (i = 0; i < FR.length; i++) {
      q = FR[i]; g.fillStyle = RENK[YK[(i + kayma) % 6]]; g.lineWidth = 3; g.beginPath(); g.arc(q[0], q[1], 13, 0, TAU); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.arc(q[0] - 4, q[1] - 4, 3.6, 0, TAU); g.fill();
    }
    g.restore();
  }
  function sovale(g, x, y, s) {
    var i, cs = [RENK.k, RENK.o, RENK.s, RENK.y, RENK.m, RENK.p];
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round';
    function bacak(x1, y1, x2, y2) { g.strokeStyle = KON; g.lineWidth = 17; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.strokeStyle = '#c9b8ff'; g.lineWidth = 9; g.stroke(); }
    bacak(0, -300, 4, -20); bacak(-14, -300, -84, 0); bacak(14, -300, 84, 0);
    g.strokeStyle = KON; g.lineWidth = 4; g.fillStyle = '#b9a6ff'; yuv(g, -92, -182, 184, 16, 7); g.fill(); g.stroke();
    g.fillStyle = '#ffffff'; yuv(g, -78, -352, 156, 172, 9); g.fill(); g.stroke();
    g.save(); yuv(g, -78, -352, 156, 172, 9); g.clip();
    g.fillStyle = '#cfeaff'; g.fillRect(-78, -352, 156, 172);
    g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(-44, -318, 15, 0, TAU); g.fill();
    for (i = 0; i < 6; i++) { g.strokeStyle = cs[i]; g.lineWidth = 8; g.beginPath(); g.arc(8, -218, 62 - i * 8, Math.PI, TAU); g.stroke(); }
    g.fillStyle = '#9fe0b4'; g.beginPath(); g.ellipse(0, -176, 100, 26, 0, 0, TAU); g.fill();
    g.restore();
    g.strokeStyle = KON; g.lineWidth = 4; yuv(g, -78, -352, 156, 172, 9); g.stroke();
    for (i = 0; i < 4; i++) { g.fillStyle = cs[(i * 2) % 6]; g.beginPath(); g.ellipse(-48 + i * 32, -190, 11, 6, 0, 0, TAU); g.fill(); g.lineWidth = 2.4; g.stroke(); }
    g.restore();
  }
  function raf(g, x0, x1, y) {
    var w = x1 - x0, n = Math.max(3, Math.floor(w / 62)), i, py2 = y + 130, jc = ['y', 'p', 'o', 'k'], cs = ['k', 's', 'm', 'o'];
    g.lineJoin = 'round'; g.strokeStyle = KON; g.lineWidth = 4;
    g.fillStyle = '#d8c8ff'; yuv(g, x0 + 12, y - 40, 16, 905 - y + 40, 6); g.fill(); g.stroke(); yuv(g, x1 - 28, y - 40, 16, 905 - y + 40, 6); g.fill(); g.stroke();
    [y, py2].forEach(function (py) { g.fillStyle = '#b9a6ff'; yuv(g, x0, py, w, 20, 9); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.4)'; yuv(g, x0 + 10, py + 4, w * 0.45, 5, 2.5); g.fill(); });
    for (i = 0; i < n; i++) { g.save(); g.translate(x0 + w * (i + 0.5) / n, y - 25); kova(g, RENK[cs[i % 4]], 0.5); g.restore(); }
    for (i = 0; i < n; i++) {
      var jx = x0 + w * (i + 0.5) / n; g.lineWidth = 3.4; g.fillStyle = RENK[jc[i % 4]]; yuv(g, jx - 20, py2 - 46, 40, 46, 10); g.fill(); g.stroke();
      g.fillStyle = '#fff'; yuv(g, jx - 23, py2 - 58, 46, 15, 6); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.5)'; yuv(g, jx - 13, py2 - 38, 6, 26, 3); g.fill();
    }
  }
  function flama(g, x0, x1, y, sag, faz) {
    var seg = 440, x, i, u, px, py, k = 0;
    g.lineJoin = 'round'; g.lineCap = 'round';
    for (x = x0; x < x1; x += seg) {
      g.strokeStyle = KON; g.lineWidth = 3; g.beginPath();
      for (i = 0; i <= 20; i++) { u = i / 20; g.lineTo(x + seg * u, y + sag * 4 * u * (1 - u)); } g.stroke();
      for (i = 1; i < 10; i++) {
        u = i / 10; px = x + seg * u; py = y + sag * 4 * u * (1 - u) + 1;
        g.fillStyle = acik(RENK[BANT[(k++ + faz) % 6]], 0.1); g.lineWidth = 2.6;
        g.beginPath(); g.moveTo(px - 18, py); g.lineTo(px + 18, py); g.lineTo(px, py + 46); g.closePath(); g.fill(); g.stroke();
      }
    }
  }
  function arkaBoya(g, W, H, K, n5) {
    var i, x, r = MF.rnd(461), vx0 = -K.ox / K.s - 60, vx1 = (W - K.ox) / K.s + 60, vy1 = (H - K.oy) / K.s + 60;
    var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#cfeeff'); gr.addColorStop(0.5, '#eaf7ff'); gr.addColorStop(1, '#fff7ec');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.save(); g.setTransform(K.s, 0, 0, K.s, K.ox, K.oy);
    [[300, 200, 1.0], [1000, 130, 0.8], [1650, 210, 1.1], [-260, 170, 0.9], [2050, 140, 0.8], [620, 330, 0.5]].forEach(function (b) { bulutCiz(g, b[0], b[1], b[2]); });
    if (!n5) {
      var cols = ['#ffb3b3', '#ffd1a3', '#fff0a3', '#b7ecc6', '#b3d7ff', '#d4bfff'];
      g.lineCap = 'butt'; g.globalAlpha = 0.34;
      for (i = 0; i < 6; i++) { g.strokeStyle = cols[i]; g.lineWidth = 38; g.beginPath(); g.arc(800, 1010, 800 - i * 36, Math.PI, TAU); g.stroke(); }
      g.globalAlpha = 1;
    }
    flama(g, vx0 - 200, vx1, 52, 44, 0); flama(g, vx0 - 300, vx1, 98, 38, 3);
    tepe(g, vx0, vx1, 700, 120, '#d4f1e2', 190, 0.6, 940);
    agac(g, 470, 812, 0.86, 0); agac(g, -230, 800, 1.0, 2); if (!n5) agac(g, 1500, 812, 0.95, 4); agac(g, 1900, 800, 1.0, 1); agac(g, -520, 808, 0.95, 3);
    tepe(g, vx0, vx1, 784, 90, '#e8dcff', 150, 2.1, 940);
    sovale(g, n5 ? 40 : -110, 868, 1.0); if (!n5) sovale(g, 1075, 862, 0.74);
    raf(g, -380, -150, 330); if (!n5) raf(g, 1402, 1600, 330); else raf(g, 1700, 1930, 330);
    tepe(g, vx0, vx1, 850, 54, '#ffe4d4', 120, 4.0, 940);
    var sp = ['#ff5a5a', '#ffd23f', '#4aa3ff', '#ff9a2e', '#4fcf7a', '#a56bff'];
    for (x = vx0 - (vx0 % 90); x < vx1; x += 90) { var yy = 850 - 54 * (0.5 + 0.5 * Math.sin(x / 120 + 4.0)) + 24 + r() * 30; cicekBas(g, x + r() * 30, yy, 7 + r() * 3, sp[Math.abs((x / 90) | 0) % 6]); }
    // zemin
    var zg = g.createLinearGradient(0, 905, 0, 1080); zg.addColorStop(0, '#f3fbe4'); zg.addColorStop(1, '#d9f3d6');
    g.fillStyle = zg; g.fillRect(vx0, 905, vx1 - vx0, vy1 - 905);
    g.fillStyle = '#ffeedd'; g.fillRect(vx0, 905, vx1 - vx0, 12);
    for (x = vx0; x < vx1; x += 70) { g.globalAlpha = 0.5; cicekBas(g, x + r() * 40, 1030 + r() * 120, 6 + r() * 3, sp[Math.abs((x / 70) | 0) % 6]); } g.globalAlpha = 1;
    g.strokeStyle = 'rgba(190,160,220,0.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(vx0, 910); g.lineTo(vx1, 910); g.stroke();
    for (i = Math.floor((vx0 - 100) / 250); i <= Math.ceil((vx1 - 100) / 250); i++) {   // boya lekeleri (tarhların arası)
      g.globalAlpha = 0.55; g.fillStyle = sp[((i % 6) + 6) % 6]; g.beginPath(); g.ellipse(bedX(i) + 125, 938 + r() * 18, 34 + r() * 14, 8 + r() * 3, 0, 0, TAU); g.fill();
    }
    g.globalAlpha = 1;
    for (i = Math.floor((vx0 - 100) / 250) - 1; i <= Math.ceil((vx1 - 100) / 250) + 1; i++) { g.save(); g.translate(bedX(i), 1008); g.scale(1.25, 1.25); g.translate(-bedX(i), -1008); yatak(g, bedX(i), bedH(i), !n5); g.restore(); }
    onPlan(g, vx0, vx1, vy1, sp, r);
    g.restore();
  }
  // ön plan: tarhların önündeki çayır (tepsi kalkınca ve dikeyde görünür) boş kalmasın — dalgalı şerit, boya lekeleri, saplı çiçekler, çim
  function onPlan(g, vx0, vx1, vy1, sp, r) {
    if (vy1 < 1040) return;
    var i, x, y, w = vx1 - vx0, n;
    g.fillStyle = 'rgba(255,255,255,0.38)'; g.beginPath(); g.moveTo(vx0, vy1);
    for (x = vx0; x <= vx1 + 30; x += 30) g.lineTo(x, 1056 + Math.sin(x / 150 + 1) * 9);
    g.lineTo(vx1 + 30, vy1); g.closePath(); g.fill();
    g.fillStyle = 'rgba(180,230,190,0.28)'; g.beginPath(); g.moveTo(vx0, vy1);
    for (x = vx0; x <= vx1 + 30; x += 30) g.lineTo(x, 1180 + Math.sin(x / 190 + 3) * 12);
    g.lineTo(vx1 + 30, vy1); g.closePath(); g.fill();
    n = Math.round(w / 120);
    for (i = 0; i < n; i++) {   // boya lekeleri
      x = vx0 + (i + 0.2 + r() * 0.6) * w / n; y = 1078 + r() * Math.max(10, vy1 - 1110);
      if (y > vy1 - 6) continue;
      g.globalAlpha = 0.5; g.fillStyle = sp[i % 6]; g.beginPath(); g.ellipse(x, y, 30 + r() * 20, 8 + r() * 4, 0, 0, TAU); g.fill();
      g.globalAlpha = 0.7; g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x - 10, y - 2, 9, 2.4, 0, 0, TAU); g.fill();
    }
    g.globalAlpha = 1;
    g.strokeStyle = '#7fd8b4'; g.lineWidth = 4; g.lineCap = 'round';
    for (i = 0; i < n * 1.4; i++) {   // çim tutamları
      x = vx0 + r() * w; y = 1070 + r() * Math.max(10, vy1 - 1085);
      if (y > vy1 - 4) continue;
      g.beginPath(); g.moveTo(x - 7, y); g.lineTo(x - 11, y - 16); g.moveTo(x, y); g.lineTo(x, y - 22); g.moveTo(x + 7, y); g.lineTo(x + 11, y - 16); g.stroke();
    }
    for (i = 0; i < n; i++) {   // saplı çiçekler (ön planda daha iri)
      x = vx0 + (i + 0.5 + (r() - 0.5) * 0.5) * w / n; y = 1130 + r() * Math.max(10, vy1 - 1190);
      if (y > vy1 - 40) continue;
      var fr = 20 + r() * 11, fh = y - 64 - r() * 28;
      sap(g, x, fh, y + 40);
      cicekBas(g, x, fh, fr, sp[(i + 2) % 6]);
    }
  }
  function arkaCiz(ctx, W, H, K, t) {
    var key = W + 'x' + H + ':' + Math.round(K.s * 1000) + ':' + Math.round(K.ox) + ':' + Math.round(K.oy) + ':' + (AKT === 5 ? 5 : 1);
    if (onb.k !== key) { var c = document.createElement('canvas'); c.width = W; c.height = H; arkaBoya(c.getContext('2d'), W, H, K, AKT === 5); onb.c = c; onb.k = key; }
    ctx.drawImage(onb.c, 0, 0);
    var r = MF.rnd(77), i, sp = ['#ff5a5a', '#ffd23f', '#4aa3ff', '#4fcf7a', '#a56bff', '#ff9a2e'];
    for (i = 0; i < 14; i++) {       // süzülen minik boya damlaları
      var x0 = r() * W, y0 = r() * H * 0.8, ph = r() * 6.3, s = 4 + r() * 6;
      var x = x0 + Math.sin(t * 0.4 + ph) * 18, y = (y0 + t * (8 + r() * 10)) % (H * 0.8);
      ctx.globalAlpha = 0.5; ctx.fillStyle = sp[i % 6]; ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  /* ------------------------------------------------------------ yardımcılar */
  function kapMerkez(d) { return { x: d.cx, y: KAP_Y + 60 }; }
  function kapta(d, x, y) { var dx = (x - d.cx) / 280, dy = (y - (KAP_Y + 40)) / 230; return dx * dx + dy * dy < 1; }
  function eksik(d, O) {   // sıradaki doğru boya (harf)
    var cf = CIFT[bolumHedef(d, O)], i;
    for (i = 0; i < 2; i++) { var h = cf[i], say = 0, j; for (j = 0; j < d.kap.length; j++) if (d.kap[j] === h) say++; if (say === 0 && d.kap.indexOf(h) < 0) return h; }
    return null;
  }
  function tepsiHarf(d, O) { var l = []; (SEV[O.adaNo].tepsi || []).forEach(function (q) { if (O.tepsiSayi(TIP[q[0]]) > 0) l.push(q[0]); }); return l; }
  function ipucuVer(d, O) {
    try {
      var esik = (O.bolum && O.bolum.ipucuSonra) || 2;
      if (O.deneme >= esik || (O.bolum && O.bolum.yerGoster && O.deneme >= 1)) {
        var h = eksik(d, O), A = global.ARAYUZ, tp = null, km = kapMerkez(d);
        if (h && A && A.tepsiNoktasi) { try { tp = A.tepsiNoktasi(TIP[h]); tp = tp && O.ekranSahne(tp.x, tp.y); } catch (e) { tp = null; } }
        O.ipucu(km.x, km.y - 20, 150);
        if (tp) O.gosterEl(tp.x, tp.y, km.x, km.y - 20);
      }
    } catch (e) { hata('ipucu', e); }
  }
  function elDurdur(d, O) { try { if (d.hn && d.hn.ph) { O.gosterEl(null); O.ipucuSil(); } } catch (e) {} if (d.hn) { d.hn.ph = 0; d.hn.idle = 0; } }
  function elBaslat(d, O) {
    var hn = d.hn || (d.hn = { ph: 0, idle: 0, ilk: false, plan: [], i: 0, pt: 0 }), A = global.ARAYUZ, h = eksik(d, O), tp = null, km = kapMerkez(d);
    hn.plan = [];
    if (h) { try { tp = A && A.tepsiNoktasi && A.tepsiNoktasi(TIP[h]); tp = tp && O.ekranSahne(tp.x, tp.y); } catch (e) { tp = null; } }
    if (tp) hn.plan.push({ s: 3.4, a: [tp.x, tp.y, km.x, km.y - 20], ip: [km.x, km.y - 20, 140] });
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
  function tepsiKur(O, n) {
    O.tepsi(SEV[n].tepsi.map(function (q) { return { tip: TIP[q[0]], adet: q[1], ikon: kovaIkon(q[0]) }; }));
  }
  function dokBasla(d, O, h, x, y) {
    d.pour = { h: h, t: 0, x0: x, y0: y, eklendi: false }; d.faz = 'dok'; d.poured.push(h);
    ses(O, 'al', 0.4);
  }
  function tepsiSol(d, O) {   // kazanınca kalan kovalar soluklaşır (tıklanamaz), kısa sonra tepsi kalkar
    try { SEV[O.adaNo].tepsi.forEach(function (q) { var g = 0; while (O.tepsiSayi(TIP[q[0]]) > 0 && g++ < 9) O.tepsiAzalt(TIP[q[0]]); }); } catch (e) { hata('tepsiSol', e); }
  }
  function sonucBak(d, O) {
    var res = karisim(d.kap), hdf = bolumHedef(d, O), n = O.adaNo;
    d.faz = 'sonuc'; d.sonT = 0; d.sonuc = (res === hdf && d.kap.length === 2) ? 'k' : 'y';
    ses(O, 'plop', 0.5);
  }
  function boya(d, O) {   // doğru renk: nesne boyanır
    var n = O.adaNo, hdf = bolumHedef(d, O), px = OBJ.x, i;
    ef(O, 'pirilti', d.cx, KAP_Y, { renk: RENK[hdf], adet: 24 });
    ef(O, 'renk', n === 5 ? GK.cx : px, n === 5 ? GK.cy - 200 : 560, { adet: (n === 5 && d.rn === 2) ? 40 : 12 });
    if (n === 5) {
      d.bantYon = ROUND[d.rn].band; d.bantT = 0;
      ef(O, 'pirilti', GK.cx, GK.cy - 300, { renk: RENK[hdf], adet: 26 });
      ef(O, 'kalp', GK.cx, 700, {}); ses(O, 'can', 0.6);
    } else {
      d.pc0 = d.pc; d.pcT = RENK[hdf]; d.pu = 0; d.pfx = 0; d.hopT = 0.001;
      ef(O, 'pirilti', px, n === 4 ? 560 : 640, { renk: RENK[hdf], adet: 30 }); ef(O, 'kalp', px + 20, n === 4 ? 460 : 520, {});
      ses(O, n === 4 ? 'pirilti' : 'papagan', 0.7);
    }
  }

  /* ------------------------------------------------------------ dokun-sevin */
  function tikla(d, O, x, y) {
    var n = O.adaNo, ox = n === 5 ? GK.cx : OBJ.x, oy = n === 5 ? 740 : (n === 4 ? 700 : 690);
    if (Math.abs(x - ox) < 130 && y > oy - 220 && y < oy + 200 && (n !== 5 || (y > 650))) {
      d.tp.obj = d.t; d.hopT = 0.001;
      if (n === 4) { ef(O, 'pirilti', ox, 620, { adet: 14 }); ses(O, 'tik', 0.6); } else { ef(O, 'kalp', ox, 600, {}); ses(O, 'papagan', 0.8); }
      return true;
    }
    if (kapta(d, x, y) && d.faz === 'kur') {
      d.tp.kap = d.t; ef(O, 'kabarcik', d.cx, KAP_Y + 20, { adet: 8 }); ses(O, 'plop', 0.5); return true;
    }
    return false;
  }
  function minikTikla(d, O, x, y) {
    var h = d.hd; if (!h || h.kt > 0 || h.bt < 4.5) return false;
    if (Math.hypot(x - h.mx, y - h.my) < 100) { h.bt = 0; h.re = true; ses(O, 'tik', 0.5); return true; }
    return false;
  }

  /* ------------------------------------------------------------ harita kartı resimleri */
  function bolumIkon(c, r, n) {
    var cs = ['', RENK.o, RENK.y, RENK.p], i, s;
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    if (n <= 3) {
      s = r / 60; c.translate(-r * 0.08, -r * 0.1); damla(c, 0, 0, s * 1.35, cs[n], 0);
      c.translate(r * 0.5, r * 0.5); kova(c, n === 2 ? RENK.s : RENK.k, r / 130);
    } else if (n === 4) {
      s = r / 120; cicek(c, 0, 104 * s, s, RENK.o, 0, 0, false);
    } else {
      c.translate(0, r * 0.45);
      var col = [RENK.k, RENK.o, RENK.s, RENK.y, RENK.m, RENK.p];
      c.lineCap = 'butt';
      for (i = 0; i < 6; i++) { c.strokeStyle = KON; c.lineWidth = r * 0.17 + 5; c.beginPath(); c.arc(0, 0, r * (0.95 - i * 0.15), Math.PI, TAU); c.stroke(); }
      for (i = 0; i < 6; i++) { c.strokeStyle = col[i]; c.lineWidth = r * 0.17; c.beginPath(); c.arc(0, 0, r * (0.95 - i * 0.15), Math.PI, TAU); c.stroke(); }
    }
    c.restore();
  }

  /* ------------------------------------------------------------ ADA */
  var ADA = {
    id: 'renk', sira: 10, ad: 'Renk Bahçesi', renk: '#a56bff',
    ikon: function (ctx, r) {
      ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'butt';
      var g = ctx.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#e8f6ff'); g.addColorStop(1, '#ffffff');
      ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = g; ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r - 1, 0, TAU); ctx.clip();
      var i, cs = ['#ff5a5a', '#ff9a2e', '#ffd23f', '#4fcf7a', '#4aa3ff', '#a56bff'];
      for (i = 0; i < 6; i++) { ctx.strokeStyle = cs[i]; ctx.lineWidth = r * 0.12; ctx.beginPath(); ctx.arc(0, r * 0.45, r * (0.9 - i * 0.11), Math.PI, TAU); ctx.stroke(); }
      ctx.fillStyle = '#cfeedd'; ctx.beginPath(); ctx.ellipse(-r * 0.2, r * 0.9, r * 1.2, r * 0.45, 0, 0, TAU); ctx.fill();
      ctx.translate(r * 0.3, r * 0.34); ctx.scale(r / 64, r / 64); kova(ctx, '#ffd23f', 0.5);
      ctx.restore(); ctx.restore();
    },
    arkaPlan: function (ctx, W, H, K, t) { try { arkaCiz(ctx, W, H, K, t); } catch (e) { hata('arkaPlan', e); } },
    bolumler: [
      { adNo: 1, ikon: function (c, r) { try { bolumIkon(c, r, 1); } catch (e) { hata('ikon', e); } }, ad: 'Turuncu yap', sesler: { giris: 'renk1_giris', ogret: 'renk1_ogret', ipucu: 'renk1_ipucu', bitis: 'renk1_bitis' }, yerGoster: true, ipucuSonra: 1, dikeyOdak: { x0: 480, x1: 1460 } },
      { adNo: 2, ikon: function (c, r) { try { bolumIkon(c, r, 2); } catch (e) { hata('ikon', e); } }, ad: 'Yeşil yap', sesler: { giris: 'renk2_giris', ogret: 'renk2_ogret', ipucu: 'renk2_ipucu', bitis: 'renk2_bitis' }, yerGoster: true, ipucuSonra: 1, dikeyOdak: { x0: 480, x1: 1460 } },
      { adNo: 3, ikon: function (c, r) { try { bolumIkon(c, r, 3); } catch (e) { hata('ikon', e); } }, ad: 'Mor yap', sesler: { giris: 'renk3_giris', ogret: 'renk3_ogret', ipucu: 'renk3_ipucu', bitis: 'renk3_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 480, x1: 1460 } },
      { adNo: 4, ikon: function (c, r) { try { bolumIkon(c, r, 4); } catch (e) { hata('ikon', e); } }, ad: 'Çiçeği boya', sesler: { giris: 'renk4_giris', ogret: 'renk4_ogret', ipucu: 'renk4_ipucu', bitis: 'renk4_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 480, x1: 1460 } },
      { adNo: 5, ikon: function (c, r) { try { bolumIkon(c, r, 5); } catch (e) { hata('ikon', e); } }, ad: 'Gökkuşağı', sesler: { giris: 'renk5_giris', ogret: 'renk5_ogret', ipucu: 'renk5_ipucu', bitis: 'renk5_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 300, x1: 1620 } }
    ],

    baslat: function (n, O) {
      var cf = SEV[n]; AKT = n;
      var d = {
        faz: 'kur', t: 0, cx: cf.cx, kap: cf.ilk.slice(), lvC: cf.ilk.length ? 60 : 175, mixT: 0, pour: null, poured: [], el: null, tp: {}, hopT: 0, sonT: 0, sonuc: '', kazT: 0, kazVerildi: false,
        pc: RENK.b, pc0: RENK.b, pcT: RENK.b, pu: 1, rn: 0, bant: [1, 0, 1, 0, 1, 0], bantYon: -1, bantT: 0, otoOn: false, otoW: 0.8, sev: false, hn: null, mini: null, pfx: 0, olay: 0
      };
      if (n === 5) d.mini = function (c, t) { miniGK(c, d, t); };
      try {
        tepsiKur(O, n); O.calistirVar(false);
        balonKur(d, O);
        ipucuVer(d, O);
      } catch (e) { hata('baslat', e); }
      return d;
    },

    guncelle: function (d, dt, O) {
      try {
        d.t += dt;
        var n = O.adaNo, h = d.hd, hd2 = Math.min(dt, 0.1);
        elGuncelle(d, dt, O);
        if (h) { h.bt += hd2; h.kt = d.sev ? h.kt + hd2 : 0; }
        if (d.hopT > 0) { d.hopT += dt; if (d.hopT > 1.3) d.hopT = 0; }
        if (d.pu < 1) {
          d.pu = Math.min(1, d.pu + dt / 1.9); d.pc = kar(d.pc0, d.pcT, es(d.pu));
          d.pfx -= dt;
          if (d.pfx <= 0 && n !== 5) { d.pfx = 0.14; var yb = akisY(n, es(d.pu)); ef(O, 'pirilti', OBJ.x + (Math.random() - 0.5) * 150, yb, { renk: d.pcT, adet: 3 }); }
        }
        if (d.bantYon >= 0) { d.bantT += dt; d.bant[d.bantYon] = es(d.bantT / 1.3); if (d.bantT >= 1.3) { d.bant[d.bantYon] = 1; d.bantYon = -1; } }
        var hedefLv = d.kap.length === 0 ? 175 : d.kap.length === 1 ? 62 : 22;
        d.lvC += (hedefLv - d.lvC) * Math.min(1, dt * 6);
        if (d.faz === 'kur' && d.otoOn) {
          d.otoW -= dt;
          if (d.otoW <= 0) {
            var hh = eksik(d, O);
            if (hh && d.kap.length < 2) { try { O.tepsiAzalt(TIP[hh]); } catch (e) {} var km = kapMerkez(d); dokBasla(d, O, hh, km.x + 300, km.y + 60); d.otoW = 0.4; }
          }
        }
        if (d.faz === 'dok') {
          var p = d.pour; p.t += dt;
          if (!p.eklendi && p.t >= 0.5) { p.eklendi = true; d.kap.push(p.h); ses(O, 'su', 0.5); ef(O, 'plop', d.cx, KAP_Y + d.lvC, { boyut: 0.6 }); d.faz2 = 1; }
          if (p.t >= 1.0) { d.pour = null; if (d.kap.length >= 2) { d.faz = 'mix'; d.mixT = 0; } else d.faz = 'kur'; }
        } else if (d.faz === 'mix') {
          d.mixT += dt;
          if (d.mixT >= 1.2) sonucBak(d, O);
        } else if (d.faz === 'sonuc') {
          d.sonT += dt;
          if (d.sonT >= 0.5) {
            if (d.sonuc === 'k') {
              boya(d, O);
              if (n === 5 && d.rn < 2) { d.faz = 'bekle'; d.sonT = 0; }
              else { d.faz = 'kazandi'; d.kazT = 0; d.sev = true; tepsiSol(d, O); try { O.feza('sevin'); } catch (e) {} }
            } else { d.faz = 'hop'; d.sonT = 0; O.hoppala(); }
          }
        } else if (d.faz === 'bekle') {   // son şerit değilse kap boşalır, sıradaki renk
          d.sonT += dt;
          if (d.sonT > 1.6) {
            d.kap = []; d.poured = []; d.mixT = 0; d.rn++; d.faz = 'kur'; d.sev = false; balonKur(d, O); ses(O, 'tik', 0.4); d.otoW = 0.6;
            try { O.feza('bekle'); } catch (e) {}
          }
        } else if (d.faz === 'kazandi') {
          d.kazT += dt;
          if (d.kazT > 0.3 && !d.kazFx) {
            d.kazFx = true;
            if (n === 5) ef(O, 'kazan', GK.cx, 560, { r: 440 });
            else { ef(O, 'kazan', OBJ.x, 600, {}); ef(O, 'konfeti', OBJ.x, 480, {}); }
            ses(O, 'kazandi', 0.5);
          }
          if (n === 5) {
            var OL = [
              [0.3, function () { ef(O, 'final', 0, 0, {}); ef(O, 'konfeti', GK.cx, 420, { adet: 90 }); ef(O, 'havai', GK.cx, 250, { renk: '#ffd23f', olcek: 2.4 }); }],
              [0.8, function () { ef(O, 'havai', 700, 330, { renk: '#ff5a5a', olcek: 2 }); ef(O, 'havai', 1620, 360, { renk: '#4aa3ff', olcek: 2 }); ses(O, 'can', 0.6); }],
              [1.4, function () { ef(O, 'renk', GK.cx, 430, { adet: 34 }); ef(O, 'havai', 1160, 200, { renk: '#ff9a2e', olcek: 2.2 }); ef(O, 'kalp', GK.cx, 700, { adet: 6 }); }],
              [2.0, function () { ef(O, 'havai', 520, 260, { renk: '#4fcf7a', olcek: 2 }); ef(O, 'havai', 1800, 300, { renk: '#a56bff', olcek: 2 }); ef(O, 'konfeti', 500, 400, { adet: 60 }); ef(O, 'konfeti', 1750, 400, { adet: 60 }); }],
              [2.7, function () { ef(O, 'havai', 940, 170, { renk: '#ff9fb5', olcek: 2.2 }); ef(O, 'havai', 1420, 200, { renk: '#ffd23f', olcek: 2.2 }); ef(O, 'pirilti', GK.cx, GK.cy - 330, { adet: 50 }); ses(O, 'can', 0.6); }],
              [3.5, function () { ef(O, 'havai', 1160, 300, { renk: '#ff5a5a', olcek: 2.6 }); ef(O, 'renk', GK.cx, 460, { adet: 30 }); ef(O, 'kalp', GK.cx, 640, { adet: 6 }); }]
            ];
            while (d.olay < OL.length && d.kazT >= OL[d.olay][0]) { OL[d.olay][1](); d.olay++; }
            if (d.kazT > 0.8 && d.kazT < 5.4) { d.pfx -= dt; if (d.pfx <= 0) { d.pfx = 0.16; var fp = ucusYer(d); if (fp) ef(O, 'pirilti', fp.x, fp.y, { renk: RENK[BANT[Math.floor(d.kazT * 6) % 6]], adet: 3 }); } }
          }
          if (d.kazT > 0.55 && !d.tepsiKalk) { d.tepsiKalk = true; try { O.tepsi([]); } catch (e) {} }
          if (!d.kazVerildi && d.kazT > (n === 5 ? 3.4 : 1.6)) { d.kazVerildi = true; O.kazandi(); }
        }
      } catch (e) { hata('guncelle', e); }
    },

    ciz: function (d, c, O) {
      try {
        var n = O.adaNo, t = d.t, cf = SEV[n], i;
        // masa
        c.save(); c.lineJoin = 'round';
        c.fillStyle = 'rgba(40,70,110,0.12)'; yuv(c, 330, 880, 1210, 44, 20); c.fill();
        c.fillStyle = '#ffffff'; c.strokeStyle = KON; c.lineWidth = 4.5; yuv(c, 330, 866, 1210, 42, 20); c.fill(); c.stroke();
        c.fillStyle = 'rgba(190,215,240,0.45)'; yuv(c, 350, 888, 1170, 10, 5); c.fill();
        c.restore();
        // hedef parıltısı (girişte 2 sn)
        if (d.hd && d.hd.bt < 2.6 && d.hd.kt === 0) {
          var a = 0.55 * Math.sin(Math.PI * d.hd.bt / 2.6), r0 = 190 * (0.9 + 0.12 * Math.sin(Math.PI * d.hd.bt / 2.6));
          var gx = n === 5 ? GK.cx : OBJ.x, gy = n === 5 ? 700 : 640;
          var g = c.createRadialGradient(gx, gy, r0 * 0.15, gx, gy, r0); g.addColorStop(0, 'rgba(255,236,130,' + a + ')'); g.addColorStop(1, 'rgba(255,236,130,0)');
          c.fillStyle = g; c.beginPath(); c.arc(gx, gy, r0, 0, TAU); c.fill();
        }
        var sev = d.sev || d.faz === 'kazandi';
        if (n === 5) {
          gokkusagi(c, d, t);
          c.save(); c.lineJoin = 'round'; c.fillStyle = '#b9a6ff'; c.strokeStyle = KON; c.lineWidth = 4; yuv(c, GK.cx - 46, GK.cy - 50, 92, 52, 14); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,0.45)'; yuv(c, GK.cx - 34, GK.cy - 42, 40, 7, 3); c.fill(); c.restore();
          var fy = ucusYer(d);
          if (d.faz === 'kazandi') cicekAc(c, d, t);
          if (fy) {
            var fc = Math.floor(d.kazT * 1.6), fu = (d.kazT * 1.6) % 1, fcol = kar(RENK[BANT[fc % 6]], RENK[BANT[(fc + 1) % 6]], es(fu));
            var yon = fy.dx >= 0 ? 1 : -1, ang = yon === 1 ? Math.atan2(fy.dy, fy.dx) : Math.atan2(-fy.dy, -fy.dx);
            c.save(); c.translate(fy.x, fy.y); c.rotate(ang * 0.55); c.scale(yon, 1); papagan(c, 0, 70, 1.15, fcol, t, 0, true, true); c.restore();
          } else papagan(c, GK.cx, GK.cy - 50, 1.0, d.faz === 'kazandi' ? kar('#ff8a7a', RENK[BANT[Math.floor(d.kazT * 1.6) % 6]], es(d.kazT / 0.8)) : '#ff8a7a', t, d.hopT, sev || d.faz === 'bekle');
        } else if (n === 4) {
          akisCiz(c, d, t, 4, function (col) { cicek(c, OBJ.x, 870, 2.0, col, t, d.hopT, sev); });
        } else {
          c.save(); c.lineJoin = 'round'; c.strokeStyle = KON; c.lineWidth = 4;
          c.fillStyle = 'rgba(40,70,110,0.14)'; c.beginPath(); c.ellipse(OBJ.x, OBJ.y + 106, 92, 13, 0, 0, TAU); c.fill();
          c.fillStyle = '#b9a6ff'; yuv(c, OBJ.x - 12, OBJ.y + 4, 24, 100, 8); c.fill(); c.stroke();
          c.fillStyle = '#d8c8ff'; yuv(c, OBJ.x - 70, OBJ.y + 88, 140, 22, 11); c.fill(); c.stroke();
          c.fillStyle = '#ffd23f'; c.fillRect(OBJ.x - 12, OBJ.y + 26, 24, 12); c.fillStyle = '#ff7a9c'; c.fillRect(OBJ.x - 12, OBJ.y + 50, 24, 12); c.fillStyle = '#5aaeff'; c.fillRect(OBJ.x - 12, OBJ.y + 74, 24, 12);
          c.lineWidth = 3; c.strokeStyle = KON; c.strokeRect(OBJ.x - 12, OBJ.y + 26, 24, 12); c.strokeRect(OBJ.x - 12, OBJ.y + 50, 24, 12); c.strokeRect(OBJ.x - 12, OBJ.y + 74, 24, 12); c.lineWidth = 4;
          c.fillStyle = '#7fd8b4'; yuv(c, OBJ.x - 100, OBJ.y - 8, 200, 24, 12); c.fill(); c.stroke();
          c.fillStyle = 'rgba(255,255,255,0.5)'; yuv(c, OBJ.x - 90, OBJ.y - 4, 120, 6, 3); c.fill();
          c.fillStyle = '#ffe27a'; c.beginPath(); c.arc(OBJ.x + 62, OBJ.y - 20, 9, 0, TAU); c.fill(); c.lineWidth = 3; c.stroke();   // tüneğin yem tanesi
          c.restore();
          akisCiz(c, d, t, n, function (col) { papagan(c, OBJ.x, OBJ.y - 6, 1.7, col, t, d.hopT, sev); });
        }
        // kap
        kapCiz(c, d, t);
        // dökme
        dokmeCiz(c, d, t);
        // balon
        if (d.hd) {
          var b = balonDurum(d.hd);
          if (d.hd.kt > 0) {
            var u = d.hd.kt, al = Math.max(0, 1 - u * 4);
            balonCiz(c, b.x, b.y, b.s, d.hd.tx, d.hd.ty, d.hd.renk, t, al, d.mini);
            var f = es(u / 1.0), hx = b.x + (d.hd.fx - b.x) * f, hy = b.y + (d.hd.fy - b.y) * f + Math.sin(t * 4) * 4;
            kalpCiz(c, hx, hy, 1.5 * Math.max(0.001, kolayGeri(Math.min(1, u / 0.45))));
          } else balonCiz(c, b.x, b.y, b.s, d.hd.tx, d.hd.ty, d.hd.renk, t, 1, d.mini);
        }
        // sürüklenen kova
        if (d.el) {
          c.save(); c.translate(d.el.x, d.el.y - 24); c.rotate(-0.06); c.shadowColor = 'rgba(0,0,0,0.25)'; c.shadowBlur = 12; c.shadowOffsetY = 8;
          kova(c, RENK[d.el.h], 1.6); c.restore();
          if (kapta(d, d.el.x, d.el.y)) { c.save(); c.strokeStyle = 'rgba(255,236,130,0.85)'; c.lineWidth = 8; c.setLineDash([16, 12]); c.beginPath(); c.ellipse(d.cx, KAP_Y + 40, 280, 230, 0, 0, TAU); c.stroke(); c.restore(); }
        }
      } catch (e) { hata('ciz', e); }
    },

    dokun: function (d, tur, x, y, O) {
      try {
        if (tur === 'bas' || tur === 'surukle') elDurdur(d, O);
        if (tur === 'bas') { if (minikTikla(d, O, x, y)) return; tikla(d, O, x, y); return; }
        if (!d.el) return;
        if (tur === 'surukle') { d.el.x = x; d.el.y = y; }
        else if (tur === 'birak') {
          var el = d.el; d.el = null;
          if (d.faz === 'kur' && kapta(d, x, y) && d.kap.length < 2) dokBasla(d, O, el.h, x, y);
          else if (d.faz !== 'kazandi') { try { O.tepsiArtir(TIP[el.h]); } catch (e) {} ses(O, 'tik', 0.4); }
        }
      } catch (e) { hata('dokun', e); }
    },

    tepsidenAl: function (d, tip, x, y, O) {
      try {
        if (d.faz !== 'kur' || d.kap.length >= 2) { try { O.tepsiArtir(tip); } catch (e) {} return; }
        elDurdur(d, O);
        d.el = { h: HARF[tip], x: x, y: y };
        try { O.tepsiAzalt(tip); } catch (e) {}
        ses(O, 'al', 0.6);
      } catch (e) { hata('tepsidenAl', e); }
    },

    calistir: function () {},

    sifirla: function (d, O) {
      try {
        elDurdur(d, O);
        if (d.hn) { d.hn.ph = 0; d.hn.idle = 0; d.hn.ilk = false; }
        d.poured.forEach(function (h) { try { O.tepsiArtir(TIP[h]); } catch (e) {} });
        d.poured = []; d.pour = null; d.el = null; d.kap = SEV[O.adaNo].ilk.slice(); d.mixT = 0; d.faz = 'kur'; d.sev = false; d.lvC = d.kap.length ? 62 : 175;
        if (d.hd) { d.hd.bt = 0; d.hd.re = false; }
        ipucuVer(d, O);
      } catch (e) { hata('sifirla', e); }
    },

    oto: function (d, O) { d.otoOn = true; d.otoW = 0.7; },

    ipucu: function (d, O) { try { elBaslat(d, O); } catch (e) { hata('ipucu', e); } },

    temizle: function () {}
  };
  global.ADALAR.push(ADA);
})(window);
