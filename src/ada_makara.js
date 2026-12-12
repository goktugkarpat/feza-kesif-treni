/* Feza'nın Keşif Treni — Makara Limanı (sira 12, bölüm 56–60). Sözleşme: SPEC.md §3, PLAN100.md.
   Kural (basit makineler): makara + ip → ağır yük kolay kalkar; çark çarka değince ters yöne döner;
   büyük çark yavaş, küçük çark hızlı döner; hepsi birlikte = vinç. Hayvan: fok.
   56 Makara (ip makaradan geçince çekmek kolay)   57 Çarklar (motor → boşluğa çark → asansör)
   58 Çarklı vapur (tek büyük çark mı, iki küçük çark mı? yön ters döner)   59 Hızlı çark (küçük çark hızlı → salıncak uçar)
   60 Büyük vinç (makara + tam oturan çark: sandık gemiye)
   Fizik: kendi basit, belirli (rastgelesiz) simülasyonumuz — Matter gövdesi yok. Çarklar renkli plastik oyuncak (metal/pirinç değil). */
(function (global) {
  'use strict';
  var KON = '#2b4a6b', TAU = Math.PI * 2, GY = 830;

  function hata(k, e) { try { global.MF && MF.hata('makara ' + k, e); } catch (x) {} }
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
  function rgb(h) { if (h[0] === '#') return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; var m = h.match(/\d+/g); return [+m[0], +m[1], +m[2]]; }
  function kar(a, b, u) { var A = rgb(a), B = rgb(b); return 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * u) + ',' + Math.round(A[1] + (B[1] - A[1]) * u) + ',' + Math.round(A[2] + (B[2] - A[2]) * u) + ')'; }
  function koyu(c, f) { var A = rgb(c); return 'rgb(' + Math.round(A[0] * f) + ',' + Math.round(A[1] * f) + ',' + Math.round(A[2] * f) + ')'; }
  function acik(c, u) { return kar(c, '#ffffff', u); }

  /* ------------------------------------------------------------ çark (renkli plastik oyuncak; tombul dişler) */
  var PITCH = 42;
  function grR(N) { return N * PITCH / TAU; }
  var RENK = { m: '#ffd45c', l: '#8fd3f4', cark: '#7fd8b4', kucuk: '#ff8a7a', buyuk: '#b9a6ff' };
  function cark(c, x, y, N, th, renk, o) {
    o = o || {};
    var r = grR(N), i, a, kol = koyu(renk, 0.84), ac = acik(renk, 0.5);
    c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineCap = 'round';
    if (o.a != null) c.globalAlpha = o.a;
    c.save(); c.rotate(th);
    c.strokeStyle = KON; c.lineWidth = 9;
    c.beginPath(); c.arc(0, 0, r - 5, 0, TAU); c.stroke();
    for (i = 0; i < N; i++) { c.save(); c.rotate(i * TAU / N); yuv(c, r - 9, -8, 18, 16, 6); c.stroke(); c.restore(); }
    c.fillStyle = renk; c.beginPath(); c.arc(0, 0, r - 5, 0, TAU); c.fill();
    for (i = 0; i < N; i++) { c.save(); c.rotate(i * TAU / N); yuv(c, r - 9, -8, 18, 16, 6); c.fill(); c.restore(); }
    c.fillStyle = kol; c.beginPath(); c.arc(0, 0, r * 0.74, 0, TAU); c.fill();
    c.fillStyle = ac; c.beginPath(); c.arc(0, 0, r * 0.62, 0, TAU); c.fill();
    c.strokeStyle = KON; c.lineWidth = 3; c.stroke();
    // beyaz yuvarlak delikler (dönüşü gösterir) + tek renkli yıldız işareti
    var nh = N >= 12 ? 6 : 5;
    c.fillStyle = '#fff'; c.lineWidth = 2.5;
    for (i = 0; i < nh; i++) { a = i * TAU / nh; c.beginPath(); c.arc(Math.cos(a) * r * 0.4, Math.sin(a) * r * 0.4, r * 0.105, 0, TAU); c.fill(); c.stroke(); }
    yildiz(c, r * 0.4 * Math.cos(0.5 * TAU / nh), r * 0.4 * Math.sin(0.5 * TAU / nh), r * 0.13, 0.3, '#ff5a8a', true);
    c.fillStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, r * 0.17, 0, TAU); c.fill(); c.stroke();
    c.restore();
    if (o.om && Math.abs(o.om) > 0.3) {   // dönüş izi: yıldızın arkasında solan pembe yay (yön oksuz, hareketle belli)
      var sg = o.om > 0 ? 1 : -1, ths = th + Math.PI / nh, k;
      c.lineCap = 'round';
      for (k = 0; k < 4; k++) {
        c.strokeStyle = 'rgba(255,90,138,' + (0.22 + 0.2 * k).toFixed(2) + ')'; c.lineWidth = r * 0.11;
        c.beginPath(); c.arc(0, 0, r * 0.4, ths - sg * (0.9 - k * 0.22), ths - sg * (0.9 - (k + 1) * 0.22), sg < 0); c.stroke();
      }
    }
    c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.ellipse(-r * 0.4, -r * 0.56, r * 0.2, r * 0.075, -0.7, 0, TAU); c.fill();
    c.restore();
  }
  function yildiz(c, x, y, r, rot, renk, ince) {
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.lineJoin = 'round'; c.beginPath();
    for (var i = 0; i < 10; i++) { var rr = i % 2 ? r * 0.5 : r, a = -Math.PI / 2 + i * Math.PI / 5; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); }
    c.closePath(); c.fillStyle = renk; c.fill(); c.lineWidth = ince ? 2 : 3.5; c.strokeStyle = KON; c.stroke(); c.restore();
  }
  function kalp(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = KON; c.fillStyle = '#ff6f8f';
    c.beginPath(); c.moveTo(0, 22); c.bezierCurveTo(-34, -2, -26, -30, -10, -28); c.bezierCurveTo(-3, -27, 0, -20, 0, -16);
    c.bezierCurveTo(0, -20, 3, -27, 10, -28); c.bezierCurveTo(26, -30, 34, -2, 0, 22); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(-12, -16, 6, 3.5, -0.7, 0, TAU); c.fill(); c.restore();
  }
  // motor kutusu (çark arkasında yuvarlak kapak + bacası; çalışınca buhar)
  function motorKutu(c, x, y, N, t, calis, kok) {
    var r = grR(N) + 22;
    c.save(); c.translate(x, y); c.lineJoin = 'round';
    c.fillStyle = '#d9d2f5'; yuv(c, -r, -r, r * 2, r * 2, 30); c.fill(); c.lineWidth = 4; c.strokeStyle = KON; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.5)'; yuv(c, -r + 10, -r + 9, r * 1.1, 9, 4); c.fill();
    c.fillStyle = '#ff8a7a'; yuv(c, -r + 14, -r - 38, 30, 44, 8); c.fill(); c.stroke();
    c.fillStyle = '#fff'; yuv(c, -r + 8, -r - 48, 42, 16, 8); c.fill(); c.stroke();
    // yeşil ışık
    c.fillStyle = calis ? '#5fd68c' : '#c8d6e8'; c.beginPath(); c.arc(r - 22, -r + 24, 9, 0, TAU); c.fill(); c.lineWidth = 3; c.stroke();
    c.restore();
    if (calis) {
      for (var i = 0; i < 4; i++) {
        var u = ((t * 0.55 + i / 4) % 1), px = x - r + 29 + Math.sin(u * 6 + i) * 8 + u * 16, py = y - r - 54 - u * 95, pr = 9 + u * 17;
        c.fillStyle = 'rgba(255,255,255,' + (0.9 * (1 - u)).toFixed(3) + ')'; c.strokeStyle = 'rgba(43,74,107,' + (0.45 * (1 - u)).toFixed(3) + ')'; c.lineWidth = 2.5;
        c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fill(); c.stroke();
      }
    }
  }
  // boş yuva: mil + parlayan kesik halka
  function yuvaCiz(c, x, y, r, t, vurgu, hazir) {
    c.save(); c.translate(x, y);
    var pu = 0.5 + 0.5 * Math.sin(t * 4);
    c.setLineDash([14, 10]); c.lineDashOffset = -t * 12; c.lineWidth = vurgu ? 7 : 5;
    c.strokeStyle = 'rgba(255,140,20,' + (0.5 + 0.4 * pu).toFixed(3) + ')'; c.fillStyle = 'rgba(255,236,150,' + (vurgu ? 0.5 : 0.32) + ')';
    c.beginPath(); c.arc(0, 0, r + (vurgu ? 8 : 0), 0, TAU); c.fill(); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#e9eef6'; c.strokeStyle = KON; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 14, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(-4, -4, 4, 0, TAU); c.fill();
    c.restore();
  }
  function oklaCiz(c, x, y, t) {
    var b = Math.sin(t * 3.5) * 7;
    c.save(); c.translate(x, y - 20 + b); c.scale(1.4, 1.4); c.fillStyle = '#ffb02e'; c.strokeStyle = KON; c.lineWidth = 4; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-18, -22); c.lineTo(18, -22); c.lineTo(18, 0); c.lineTo(32, 0); c.lineTo(0, 34); c.lineTo(-32, 0); c.lineTo(-18, 0); c.closePath(); c.fill(); c.stroke(); c.restore();
  }

  /* ------------------------------------------------------------ makara (plastik, oluklu) */
  function makara(c, x, y, r, th, o) {
    o = o || {};
    var renk = o.renk || '#ff8fb8';
    c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineCap = 'round';
    if (o.a != null) c.globalAlpha = o.a;
    if (o.kanca) {   // üstte çatal + halka
      c.strokeStyle = KON; c.lineWidth = 22; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -r - 34); c.stroke();
      c.strokeStyle = '#e9eef6'; c.lineWidth = 14; c.stroke();
      c.fillStyle = '#e9eef6'; c.lineWidth = 4; c.beginPath(); c.arc(0, -r - 38, 13, 0, TAU); c.fill(); c.stroke();
    }
    c.fillStyle = renk; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.lineWidth = 5; c.strokeStyle = KON; c.stroke();
    c.strokeStyle = koyu(renk, 0.78); c.lineWidth = r * 0.17; c.beginPath(); c.arc(0, 0, r * 0.86, 0, TAU); c.stroke();
    c.fillStyle = acik(renk, 0.55); c.beginPath(); c.arc(0, 0, r * 0.68, 0, TAU); c.fill(); c.lineWidth = 3.5; c.strokeStyle = KON; c.stroke();
    c.save(); c.rotate(th);
    c.fillStyle = '#fff'; c.lineWidth = 2.5;
    for (var i = 0; i < 6; i++) { var a = i * TAU / 6; c.beginPath(); c.arc(Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42, r * 0.1, 0, TAU); c.fill(); c.stroke(); }
    yildiz(c, r * 0.42 * Math.cos(TAU / 12), r * 0.42 * Math.sin(TAU / 12), r * 0.12, 0.3, '#ffd45c', true);
    c.restore();
    c.fillStyle = '#fff'; c.lineWidth = 3.5; c.beginPath(); c.arc(0, 0, r * 0.17, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(-r * 0.45, -r * 0.62, r * 0.2, r * 0.075, -0.7, 0, TAU); c.fill();
    c.restore();
  }
  // ip: yol çizici fn(c) → path kurar; kayma = desen kayması (hareketi gösterir)
  function ipCiz(c, yol, kayma, kalin) {
    var w = kalin || 8;
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    c.strokeStyle = KON; c.lineWidth = w + 5; c.beginPath(); yol(c); c.stroke();
    c.strokeStyle = '#ff9a8a'; c.lineWidth = w; c.beginPath(); yol(c); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = w * 0.4; c.setLineDash([9, 17]); c.lineDashOffset = -(kayma || 0); c.beginPath(); yol(c); c.stroke(); c.setLineDash([]);
    c.restore();
  }

  /* ------------------------------------------------------------ fok (sevimli, tombul) */
  function fok(c, x, y, s, o) {
    o = o || {};
    var t = o.t || 0, hal = o.hal || 'bekle', yon = o.yon || 1, lean = o.lean || 0, z = o.z || 0, i;
    var nef = Math.sin(t * 2.3) * 1.6, BODY = '#a9c1ea', BELLY = '#f4f8ff', DARK = '#8aa6d6';
    if (!o.golgesiz) {
      c.save(); c.fillStyle = 'rgba(40,70,110,' + (0.17 - Math.min(z, 90) * 0.0014).toFixed(3) + ')';
      c.beginPath(); c.ellipse(x, y + 3, 64 * s * (1 - Math.min(z, 90) * 0.003), 10 * s, 0, 0, TAU); c.fill(); c.restore();
    }
    c.save(); c.translate(x, y - z); c.rotate(lean); c.scale(s * yon, s); c.lineJoin = 'round'; c.lineCap = 'round';
    // kuyruk yüzgeçleri
    c.fillStyle = DARK; c.strokeStyle = KON; c.lineWidth = 4;
    c.beginPath(); c.ellipse(-32, -7, 32, 12, 0.3, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(32, -7, 32, 12, -0.3, 0, TAU); c.fill(); c.stroke();
    // gövde + baş (tek siluet)
    c.strokeStyle = KON; c.lineWidth = 9;
    c.beginPath(); c.ellipse(0, -70, 54, 74, 0, 0, TAU); c.stroke();
    c.beginPath(); c.arc(0, -150, 47, 0, TAU); c.stroke();
    c.fillStyle = BODY; c.beginPath(); c.ellipse(0, -70, 54, 74, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(0, -150, 47, 0, TAU); c.fill();
    c.fillStyle = BELLY; c.beginPath(); c.ellipse(0, -56 + nef * 0.3, 35, 51, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.ellipse(-30, -112, 11, 22, 0.35, 0, TAU); c.fill();
    // yüzgeçler
    var sh = [[-46, -104], [46, -104]], hd = [], k = o.kol || [], wob = Math.sin(t * 2.6) * 4;
    for (i = 0; i < 2; i++) {
      var tg = null;
      if (k[i]) {
        var dx = k[i][0] - x, dy = k[i][1] - (y - z), cs = Math.cos(lean), sn = Math.sin(lean);
        tg = [(dx * cs + dy * sn) / (s * yon), (-dx * sn + dy * cs) / s];
      } else if (hal === 'mutlu') { var ap = Math.sin(t * 10) * 9; tg = [(i ? 1 : -1) * (24 - ap), -118 + Math.abs(ap) * 0.4]; }
      else if (hal === 'sasir') tg = [(i ? 1 : -1) * 72, -140];
      else tg = [(i ? 1 : -1) * (64 + wob * (i ? 1 : -1) * 0.3), -52 + (i ? 1 : -1) * wob * 0.3];
      hd.push(tg);
    }
    for (i = 0; i < 2; i++) {
      var sx = sh[i][0], sy = sh[i][1], hx = hd[i][0], hy = hd[i][1], ddx = hx - sx, ddy = hy - sy, L = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
      if (L > 98) { hx = sx + ddx * 98 / L; hy = sy + ddy * 98 / L; }
      c.strokeStyle = KON; c.lineWidth = 35; c.beginPath(); c.moveTo(sx, sy); c.lineTo(hx, hy); c.stroke();
      c.strokeStyle = BODY; c.lineWidth = 27; c.stroke();
      c.fillStyle = DARK; c.beginPath(); c.arc(hx, hy, 13, 0, TAU); c.fill();
    }
    // denizci şapkası
    c.fillStyle = '#fff'; c.strokeStyle = KON; c.lineWidth = 4;
    c.beginPath(); c.ellipse(0, -186, 38, 27, 0, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#4a67b0'; yuv(c, -39, -190, 78, 12, 5); c.fill(); c.stroke();
    c.fillStyle = '#ff6f8f'; c.beginPath(); c.arc(0, -212, 8, 0, TAU); c.fill(); c.stroke();
    // yüz
    c.fillStyle = BELLY; c.lineWidth = 3; c.beginPath(); c.ellipse(0, -133, 31, 21, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = KON; c.beginPath(); c.ellipse(0, -141, 10.5, 7.5, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.ellipse(-3, -144, 3.4, 2, -0.4, 0, TAU); c.fill();
    c.fillStyle = 'rgba(43,74,107,0.55)';
    for (i = 0; i < 2; i++) { var sg = i ? 1 : -1; c.beginPath(); c.arc(sg * 17, -137, 1.8, 0, TAU); c.arc(sg * 22, -132, 1.8, 0, TAU); c.arc(sg * 17, -127, 1.8, 0, TAU); c.fill(); }
    var cabuk = hal === 'cabuk';
    c.fillStyle = cabuk ? 'rgba(255,80,90,0.55)' : 'rgba(255,110,140,0.42)';
    c.beginPath(); c.arc(-39, -143, cabuk ? 11 : 9, 0, TAU); c.arc(39, -143, cabuk ? 11 : 9, 0, TAU); c.fill();
    c.strokeStyle = KON; c.fillStyle = KON; c.lineWidth = 4;
    var ey = hal === 'dusun' ? -163 : -157;
    if (cabuk) {
      c.beginPath(); c.moveTo(-30, -166); c.lineTo(-15, -158); c.lineTo(-30, -150); c.moveTo(30, -166); c.lineTo(15, -158); c.lineTo(30, -150); c.stroke();
      c.lineWidth = 3.5; c.beginPath(); c.moveTo(-14, -122); c.quadraticCurveTo(-7, -129, 0, -122); c.quadraticCurveTo(7, -115, 14, -122); c.stroke();
      for (i = 0; i < 2; i++) { var u = ((t * 1.3 + i * 0.5) % 1), sg2 = i ? 1 : -1; c.fillStyle = '#bfe9ff'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(sg2 * (58 + i * 4), -176 + u * 34, 5, 8, 0, 0, TAU); c.fill(); c.stroke(); }
    } else if (hal === 'mutlu') {
      c.lineWidth = 4.5; c.beginPath(); c.arc(-19, -153, 9, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); c.beginPath(); c.arc(19, -153, 9, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
      c.fillStyle = '#ff8a7a'; c.lineWidth = 3; c.beginPath(); c.moveTo(-13, -128); c.quadraticCurveTo(0, -102, 13, -128); c.closePath(); c.fill(); c.stroke();
    } else {
      var big = hal === 'sasir' ? 1.2 : 1, goz = (t % 4.3) > 4.14;
      if (goz) { c.lineWidth = 4; c.beginPath(); c.moveTo(-28, ey + 2); c.quadraticCurveTo(-19, ey + 8, -10, ey + 2); c.moveTo(10, ey + 2); c.quadraticCurveTo(19, ey + 8, 28, ey + 2); c.stroke(); }
      else { c.fillStyle = KON; c.beginPath(); c.ellipse(-19, ey, 8.2 * big, 10.5 * big, 0, 0, TAU); c.ellipse(19, ey, 8.2 * big, 10.5 * big, 0, 0, TAU); c.fill(); }
      var gx = hal === 'dusun' ? -2.5 : 0, gy = hal === 'dusun' ? -3 : 0;
      if (!goz) { c.fillStyle = '#fff'; c.beginPath(); c.arc(-21 + gx + 4, ey - 3.5 + gy, 3.2, 0, TAU); c.arc(17 + gx + 4, ey - 3.5 + gy, 3.2, 0, TAU); c.fill();
      c.beginPath(); c.arc(-16 + gx, ey + 3 + gy, 1.5, 0, TAU); c.arc(22 + gx, ey + 3 + gy, 1.5, 0, TAU); c.fill(); }
      c.strokeStyle = KON; c.lineWidth = 3.4;
      if (hal === 'dusun' || hal === 'sasir') { c.fillStyle = '#c0504d'; c.beginPath(); c.ellipse(0, -125, 5, hal === 'sasir' ? 7 : 4.5, 0, 0, TAU); c.fill(); c.stroke(); }
      else { c.beginPath(); c.moveTo(-13, -129); c.quadraticCurveTo(-6.5, -120, 0, -129); c.quadraticCurveTo(6.5, -120, 13, -129); c.stroke(); }
    }
    c.restore();
  }

  /* ------------------------------------------------------------ sandık, balık */
  function balik(c, x, y, s, rot, renk) {
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(s, s); c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = KON; c.fillStyle = renk || '#ff9a3c';
    c.beginPath(); c.moveTo(-26, 0); c.lineTo(-48, -17); c.lineTo(-44, 0); c.lineTo(-48, 17); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(0, 0, 34, 20, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.ellipse(-4, -9, 15, 5, -0.1, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(18, -4, 6, 0, TAU); c.fill(); c.lineWidth = 2.5; c.stroke(); c.fillStyle = KON; c.beginPath(); c.arc(19.5, -4, 2.8, 0, TAU); c.fill();
    c.restore();
  }
  function capa(c, x, y, h, kal) {
    c.save(); c.translate(x, y); c.lineCap = 'round'; c.lineJoin = 'round';
    var p = function () {
      c.beginPath(); c.arc(0, -h * 0.3, h * 0.085, 0, TAU); c.moveTo(0, -h * 0.215); c.lineTo(0, h * 0.24); c.moveTo(-h * 0.14, -h * 0.1); c.lineTo(h * 0.14, -h * 0.1);
      c.moveTo(-h * 0.24, h * 0.06); c.quadraticCurveTo(-h * 0.2, h * 0.26, 0, h * 0.26); c.quadraticCurveTo(h * 0.2, h * 0.26, h * 0.24, h * 0.06);
    };
    c.strokeStyle = KON; c.lineWidth = kal + 5; p(); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = kal; p(); c.stroke(); c.restore();
  }
  // sandık: merkez (x,y); ac 0..1 kapak açılışı
  function sandik(c, x, y, w, h, o) {
    o = o || {}; var ac = o.ac || 0, renk = o.renk || '#ff9a3c';
    c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = renk; yuv(c, -w / 2, -h / 2 + 14, w, h - 14, 14); c.fill(); c.lineWidth = 4.5; c.strokeStyle = KON; c.stroke();
    c.fillStyle = koyu(renk, 0.86); c.fillRect(-w / 2 + 14, -h / 2 + 14, 16, h - 28); c.fillRect(w / 2 - 30, -h / 2 + 14, 16, h - 28);
    c.fillStyle = 'rgba(255,255,255,0.45)'; yuv(c, -w / 2 + 38, -h / 2 + 22, w * 0.42, 8, 4); c.fill();
    if (o.capa) capa(c, 0, 8, h * 0.8, 6);
    if (ac > 0.03) {   // açılan kapağın altında koyu iç görünür
      c.save(); c.globalAlpha = Math.min(1, ac * 3); c.fillStyle = koyu(renk, 0.42); yuv(c, -w / 2 + 9, -h / 2 + 6, w - 18, 20, 8); c.fill(); c.lineWidth = 3.5; c.strokeStyle = KON; c.stroke(); c.restore();
    }
    // kapak (sol menteşe)
    c.save(); c.translate(-w / 2 + 6, -h / 2 + 14); c.rotate(-ac * 1.25);
    c.fillStyle = acik(renk, 0.18); yuv(c, -10, -22, w + 8, 26, 10); c.fill(); c.lineWidth = 4.5; c.strokeStyle = KON; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.45)'; yuv(c, 14, -17, w * 0.4, 6, 3); c.fill();
    c.restore();
    c.restore();
  }

  /* ------------------------------------------------------------ düşünce balonu */
  var BULUT = [[-40, 4, 28], [-16, -14, 34], [18, -16, 34], [42, 2, 28], [-18, 14, 27], [18, 14, 27], [0, 0, 32]];
  function balonCiz(c, cx, cy, s, tx, ty, t, alfa, icerik) {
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
    if (icerik) icerik(c, t);
    c.restore();
  }

  /* ------------------------------------------------------------ arka plan: oyuncak liman (gök, deniz, uzak kıyı, rıhtım) */
  var arkaOnb = { c: null, k: '' }, curLv = 56;
  function konteyner(g, x, y, w, h, renk) {   // x,y sol-alt
    g.save(); g.translate(x, y); g.lineJoin = 'round'; g.lineWidth = 3; g.strokeStyle = KON;
    g.fillStyle = renk; yuv(g, 0, -h, w, h, 5); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(43,74,107,0.35)'; g.lineWidth = 2; for (var i = 1; i < 5; i++) { g.beginPath(); g.moveTo(w * i / 5, -h + 5); g.lineTo(w * i / 5, -5); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,0.45)'; yuv(g, 6, -h + 5, w * 0.5, 4, 2); g.fill();
    g.restore();
  }
  function depo(g, x, y, w, h, renk, cati) {
    g.save(); g.translate(x, y); g.lineJoin = 'round'; g.lineWidth = 3; g.strokeStyle = KON;
    g.fillStyle = renk; yuv(g, 0, -h, w, h, 5); g.fill(); g.stroke();
    g.fillStyle = cati; g.beginPath(); g.moveTo(-6, -h + 3); g.lineTo(w / 2, -h - w * 0.22); g.lineTo(w + 6, -h + 3); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#bdeeff'; yuv(g, w * 0.14, -h * 0.7, w * 0.22, h * 0.3, 4); g.fill(); g.stroke(); yuv(g, w * 0.64, -h * 0.7, w * 0.22, h * 0.3, 4); g.fill(); g.stroke();
    g.restore();
  }
  function vincUzak(g, x, y, s) {   // pastel oyuncak vinç silueti
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = 4; g.strokeStyle = KON;
    g.fillStyle = '#ffd45c'; yuv(g, -14, -150, 28, 150, 6); g.fill(); g.stroke();
    g.fillStyle = '#ff8a7a'; yuv(g, -30, -166, 150, 22, 8); g.fill(); g.stroke();
    g.strokeStyle = KON; g.lineWidth = 3; g.beginPath(); g.moveTo(90, -144); g.lineTo(90, -96); g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(90, -90, 9, 0, TAU); g.fill(); g.stroke();
    g.restore();
  }
  function yelkenli(c, x, y, s, renk, t, bob) {
    var b = bob ? Math.sin(t * 1.1 + x * 0.01) * 3 * s : 0;
    c.save(); c.translate(x, y + b); c.scale(s, s); c.lineJoin = 'round'; c.lineWidth = 3.5; c.strokeStyle = KON;
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(2, -92); c.lineTo(2, -14); c.lineTo(50, -14); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = renk; c.beginPath(); c.moveTo(-4, -80); c.lineTo(-4, -14); c.lineTo(-42, -14); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = KON; c.lineWidth = 4; c.beginPath(); c.moveTo(-2, -100); c.lineTo(-2, -4); c.stroke();
    c.fillStyle = '#ff8a7a'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(-58, -12); c.lineTo(62, -12); c.quadraticCurveTo(50, 14, 28, 14); c.lineTo(-34, 14); c.quadraticCurveTo(-52, 12, -58, -12); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.ellipse(-20, -6, 22, 3, 0, 0, TAU); c.fill();
    c.restore();
  }
  function simit(g, x, y, r) {   // can simidi
    g.save(); g.translate(x, y); g.lineWidth = 3.5; g.strokeStyle = KON;
    g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.arc(0, 0, r * 0.45, 0, TAU, true); g.fill('evenodd'); g.stroke(); g.beginPath(); g.arc(0, 0, r * 0.45, 0, TAU); g.stroke();
    g.fillStyle = '#ff6f6f'; for (var i = 0; i < 4; i++) { g.beginPath(); g.arc(0, 0, r * 0.99, i * Math.PI / 2 - 0.22, i * Math.PI / 2 + 0.22); g.arc(0, 0, r * 0.46, i * Math.PI / 2 + 0.22, i * Math.PI / 2 - 0.22, true); g.closePath(); g.fill(); }
    g.restore();
  }
  function babaCiz(g, x, y, s) {   // bağlama babası
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = KON; g.fillStyle = '#ff8a7a';
    yuv(g, -18, -50, 36, 50, 10); g.fill(); g.stroke(); g.fillStyle = '#ffd45c'; yuv(g, -24, -62, 48, 18, 9); g.fill(); g.stroke(); g.restore();
  }

  /* rıhtım zemini süsleri (sahne birimi; taban ortası 0,0) */
  function halatKangal(g) {
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = 3.5; g.strokeStyle = KON;
    for (var i = 0; i < 3; i++) { g.fillStyle = i % 2 ? '#ffe6b8' : '#fff3d6'; g.beginPath(); g.ellipse(0, -8 - i * 13, 46 - i * 3, 17, 0, 0, TAU); g.fill(); g.stroke(); }
    g.fillStyle = '#ffd9a0'; g.beginPath(); g.ellipse(0, -34, 20, 7, 0, 0, TAU); g.fill(); g.stroke();
    g.strokeStyle = KON; g.lineWidth = 9; g.beginPath(); g.moveTo(40, -10); g.quadraticCurveTo(76, -2, 92, -12); g.stroke();
    g.strokeStyle = '#ff9a8a'; g.lineWidth = 5; g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.ellipse(-20, -44, 12, 3.5, -0.2, 0, TAU); g.fill();
    g.restore();
  }
  function sandikIki(g) {
    sandik(g, -40, -38, 84, 76, { renk: '#7fd8b4' });
    sandik(g, 42, -31, 70, 62, { renk: '#ffd45c' });
    sandik(g, 0, -100, 56, 50, { renk: '#ff8a7a' });
  }
  function balikSepeti(g) {
    g.save(); g.lineJoin = 'round';
    balik(g, -14, -52, 0.62, -0.5, '#ff9a3c'); balik(g, 18, -56, 0.56, 0.45, '#8fd3f4');
    g.fillStyle = '#ffe0a8'; yuv(g, -48, -44, 96, 44, 16); g.fill(); g.lineWidth = 3.5; g.strokeStyle = KON; g.stroke();
    g.save(); yuv(g, -48, -44, 96, 44, 16); g.clip(); g.strokeStyle = 'rgba(43,74,107,0.3)'; g.lineWidth = 2.5;
    for (var i = -3; i < 5; i++) { g.beginPath(); g.moveTo(-48 + i * 24, -44); g.lineTo(-24 + i * 24, 0); g.stroke(); g.beginPath(); g.moveTo(-24 + i * 24, -44); g.lineTo(-48 + i * 24, 0); g.stroke(); }
    g.restore();
    g.fillStyle = '#ff8a7a'; yuv(g, -54, -52, 108, 14, 7); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.55)'; yuv(g, -40, -48, 46, 5, 2.5); g.fill();
    g.restore();
  }
  function capaSusu(g) {
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    var yol = function () { g.beginPath(); g.moveTo(0, -78); g.lineTo(0, -8); g.moveTo(-24, -56); g.lineTo(24, -56); g.moveTo(-42, -26); g.quadraticCurveTo(-34, 2, 0, 2); g.quadraticCurveTo(34, 2, 42, -26); };
    g.strokeStyle = KON; g.lineWidth = 17; yol(); g.stroke(); g.beginPath(); g.arc(0, -88, 12, 0, TAU); g.stroke();
    g.strokeStyle = '#ffd45c'; g.lineWidth = 9; yol(); g.stroke(); g.beginPath(); g.arc(0, -88, 12, 0, TAU); g.stroke();
    g.fillStyle = '#ffd45c'; g.strokeStyle = KON; g.lineWidth = 3.5; g.beginPath(); g.arc(-42, -26, 8, 0, TAU); g.arc(42, -26, 8, 0, TAU); g.fill(); g.stroke();
    g.restore();
  }
  function saksiCicek(g) {
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    g.strokeStyle = KON; g.lineWidth = 9; g.beginPath(); g.moveTo(0, -42); g.lineTo(0, -88); g.moveTo(0, -56); g.lineTo(-24, -74); g.moveTo(0, -60); g.lineTo(24, -80); g.stroke();
    g.strokeStyle = '#7fd8b4'; g.lineWidth = 5; g.stroke();
    g.fillStyle = '#7fd8b4'; g.lineWidth = 3; g.strokeStyle = KON; g.beginPath(); g.ellipse(-28, -78, 12, 7, -0.6, 0, TAU); g.ellipse(28, -84, 12, 7, 0.6, 0, TAU); g.fill(); g.stroke();
    var i, a; g.fillStyle = '#ffb3d1'; g.lineWidth = 3.5;
    for (i = 0; i < 6; i++) { a = i * TAU / 6; g.beginPath(); g.arc(Math.cos(a) * 14, -100 + Math.sin(a) * 14, 11, 0, TAU); g.fill(); g.stroke(); }
    g.fillStyle = '#ffd45c'; g.beginPath(); g.arc(0, -100, 9, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = '#ff8a7a'; g.beginPath(); g.moveTo(-34, -46); g.lineTo(34, -46); g.lineTo(26, 0); g.lineTo(-26, 0); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#ffd45c'; yuv(g, -38, -54, 76, 14, 7); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.5)'; yuv(g, -22, -36, 8, 28, 4); g.fill();
    g.restore();
  }
  var DEKOR_FN = { halat: halatKangal, sandik: sandikIki, sepet: balikSepeti, capa: capaSusu, saksi: saksiCicek };
  // zemin süsleri: [tür, sahne x, ölçek]; su kanalı ve Feza'nın durduğu sol köşe (x<340) boş bırakılır
  var DEKOR = {
    56: [['halat', 780, 1], ['saksi', 1000, 1], ['capa', 1250, 1], ['sepet', 1480, 1]],
    57: [['saksi', 700, 1], ['halat', 920, 1], ['sepet', 1180, 1], ['capa', 1450, 1]],
    58: [['sandik', 1515, 0.85]],
    59: [['halat', 880, 1], ['saksi', 1090, 1], ['sepet', 1290, 1], ['sandik', 1480, 0.9]],
    60: [['sepet', 840, 1], ['saksi', 1080, 1], ['sandik', 1330, 1], ['halat', 1500, 0.95]]
  };
  function arkaBoya(g, W, H, K) {
    var ks = K.s, yG = K.oy + GY * ks, yH = K.oy + 520 * ks, yD = yG - 26 * ks, i, x;
    var gr = g.createLinearGradient(0, 0, 0, yH); gr.addColorStop(0, '#8fd3f4'); gr.addColorStop(0.72, '#d8f1ff'); gr.addColorStop(1, '#fff6e0');
    g.fillStyle = gr; g.fillRect(0, 0, W, yH + 2);
    // uzak kıyı: tepeler + depolar + konteynerler + vinçler
    function tepe(taban, yuk, genis, renk, tohum) {
      var r2 = MF.rnd(tohum), xx = -genis * 0.4;
      g.fillStyle = renk; g.beginPath(); g.moveTo(-10, taban + 2);
      while (xx < W + genis) { var w = genis * (0.8 + r2() * 0.5), h = yuk * (0.5 + r2() * 0.6); g.quadraticCurveTo(xx + w * 0.5, taban - h * 2, xx + w, taban); xx += w; }
      g.lineTo(W + 10, taban + 2); g.closePath(); g.fill();
    }
    tepe(yH, 70 * ks, 520 * ks, '#e3d9fa', 5);
    tepe(yH + 4 * ks, 46 * ks, 420 * ks, '#c9ecd6', 9);
    var r3 = MF.rnd(21), kc = ['#ff8a7a', '#7fd8b4', '#ffd45c', '#b9a6ff', '#8fd3f4', '#ffb3d1'];
    g.globalAlpha = 0.9;
    for (x = -20 * ks; x < W; x += (92 + r3() * 70) * ks) {
      var tur = Math.floor(r3() * 5), w0 = (52 + r3() * 36) * ks;
      if (tur === 0) depo(g, x, yH + 10 * ks, w0 * 1.3, 46 * ks, '#fff7e6', kc[Math.floor(r3() * 6)]);
      else if (tur === 1) vincUzak(g, x + w0 * 0.3, yH + 10 * ks, 0.34 * ks * (0.9 + r3() * 0.3));
      else { var nn = 2 + Math.floor(r3() * 2), q; for (q = 0; q < nn; q++) konteyner(g, x + q * 54 * ks, yH + 10 * ks, 50 * ks, 26 * ks, kc[Math.floor(r3() * 6)]); if (nn > 2 || r3() > 0.5) konteyner(g, x + 24 * ks, yH - 16 * ks, 50 * ks, 26 * ks, kc[Math.floor(r3() * 6)]); }
    }
    g.globalAlpha = 1;
    // deniz
    var sg = g.createLinearGradient(0, yH, 0, yD); sg.addColorStop(0, '#b4ecf3'); sg.addColorStop(1, '#5cc2e2');
    g.fillStyle = sg; g.fillRect(0, yH + 12 * ks, W, yD - yH - 12 * ks);
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(0, yH + 12 * ks, W, 3 * ks + 1);
    var r4 = MF.rnd(33);
    g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 3 * ks + 1;
    for (i = 0; i < 60; i++) { var wx = r4() * W, wy = yH + 22 * ks + r4() * (yD - yH - 40 * ks), wl = (24 + r4() * 40) * ks; g.beginPath(); g.moveTo(wx, wy); g.quadraticCurveTo(wx + wl * 0.25, wy - 4 * ks, wx + wl * 0.5, wy); g.quadraticCurveTo(wx + wl * 0.75, wy + 4 * ks, wx + wl, wy); g.stroke(); }
    // rıhtım: üst yüzey + taş duvar
    g.fillStyle = KON; g.fillRect(0, yD - 3, W, 4);
    var dg = g.createLinearGradient(0, yD, 0, yG); dg.addColorStop(0, '#fbf8ff'); dg.addColorStop(1, '#e6dfff');
    g.fillStyle = dg; g.fillRect(0, yD, W, yG - yD);
    g.strokeStyle = 'rgba(43,74,107,0.22)'; g.lineWidth = 2;
    for (x = 0; x < W; x += 96 * ks) { g.beginPath(); g.moveTo(x, yD + 2); g.lineTo(x - 14 * ks, yG); g.stroke(); }
    g.fillStyle = KON; g.fillRect(0, yG - 2, W, 4);
    var wg = g.createLinearGradient(0, yG, 0, H); wg.addColorStop(0, '#bcd9f7'); wg.addColorStop(1, '#9ec3ee');
    g.fillStyle = wg; g.fillRect(0, yG + 2, W, H - yG);
    g.strokeStyle = 'rgba(43,74,107,0.28)'; g.lineWidth = 2.5;
    var row = 0;
    for (var yy = yG + 2 + 62 * ks; yy < H + 60; yy += 62 * ks, row++) {
      g.beginPath(); g.moveTo(0, yy); g.lineTo(W, yy); g.stroke();
      for (x = (row % 2) * 90 * ks; x < W; x += 180 * ks) { g.beginPath(); g.moveTo(x, yy - 62 * ks); g.lineTo(x, yy); g.stroke(); }
    }
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(0, yG + 6, W, 6 * ks + 1);
    // yan şeritlerde süs: bağlama babaları, can simitleri, sandık yığını
    var sol = K.ox, sag = K.ox + 1600 * ks;
    if (sol > 70) { babaCiz(g, sol * 0.55, yG - 4 * ks, 1.1 * ks); simit(g, sol * 0.25, yG + 70 * ks, 34 * ks); }
    if (W - sag > 70) { babaCiz(g, sag + (W - sag) * 0.4, yG - 4 * ks, 1.1 * ks); simit(g, sag + (W - sag) * 0.62, yG + 70 * ks, 34 * ks); konteyner(g, sag + (W - sag) * 0.25, yG - 28 * ks, 70 * ks, 40 * ks, '#7fd8b4'); konteyner(g, sag + (W - sag) * 0.55, yG - 28 * ks, 70 * ks, 40 * ks, '#ffd45c'); }
    var dk = DEKOR[curLv] || DEKOR[56], q;
    for (q = 0; q < dk.length; q++) {
      g.save(); g.translate(K.ox + dk[q][1] * ks, K.oy + (GY + 132) * ks); g.scale(ks * dk[q][2] * 1.15, ks * dk[q][2] * 1.15);
      g.fillStyle = 'rgba(43,74,107,0.14)'; g.beginPath(); g.ellipse(0, 2, 70, 9, 0, 0, TAU); g.fill();
      DEKOR_FN[dk[q][0]](g); g.restore();
    }
    arkaOnb.yH = yH; arkaOnb.yD = yD; arkaOnb.yG = yG;
  }
  function bulut(c, cx, cy, s) { c.beginPath(); c.arc(cx, cy, s, 0, TAU); c.arc(cx + s * 1.1, cy + s * 0.2, s * 0.8, 0, TAU); c.arc(cx - s * 1.1, cy + s * 0.25, s * 0.7, 0, TAU); c.fill(); }
  function marti(c, x, y, s, t) {
    var f = Math.sin(t * 2.2 + x * 0.01) * 0.35;
    c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = KON; c.lineWidth = 3.4;
    c.beginPath(); c.moveTo(-26, -6 - f * 18); c.quadraticCurveTo(-13, -16 - f * 10, 0, 0); c.quadraticCurveTo(13, -16 - f * 10, 26, -6 - f * 18); c.stroke();
    c.restore();
  }
  function arkaCiz(ctx, W, H, K, t) {
    var key = curLv + ':' + W + 'x' + H + ':' + Math.round(K.ox) + ':' + Math.round(K.oy) + ':' + K.s.toFixed(3);
    if (arkaOnb.k !== key) {
      var c = document.createElement('canvas'); c.width = W; c.height = H; arkaBoya(c.getContext('2d'), W, H, K); arkaOnb.c = c; arkaOnb.k = key;
    }
    ctx.drawImage(arkaOnb.c, 0, 0);
    var yH = arkaOnb.yH, yD = arkaOnb.yD, ks = K.s, i;
    // güneş
    var pu = 0.5 + 0.5 * Math.sin(t * 0.8);
    ctx.fillStyle = 'rgba(255,240,170,' + (0.32 + 0.1 * pu).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(W * 0.86, H * 0.12, Math.min(W, H) * 0.1, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.arc(W * 0.86, H * 0.12, Math.min(W, H) * 0.058, 0, TAU); ctx.fill();
    // bulutlar
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (i = 0; i < 4; i++) { var cx = ((i * 0.31 + t * 0.005) % 1.3 - 0.15) * W, cy = H * (0.07 + i * 0.065), s = H * 0.034 * (1 + (i % 2) * 0.4); bulut(ctx, cx, cy, s); }
    // yelkenliler (yavaş süzülür)
    yelkenli(ctx, ((t * 0.006 + 0.18) % 1.2 - 0.1) * W, yH + (yD - yH) * 0.2, 0.42 * ks * 1.2, '#ffd45c', t, true);
    yelkenli(ctx, ((t * 0.004 + 0.63) % 1.2 - 0.1) * W, yH + (yD - yH) * 0.33, 0.5 * ks * 1.2, '#b9a6ff', t, true);
    // martılar
    for (i = 0; i < 3; i++) marti(ctx, ((t * (0.013 + i * 0.004) + i * 0.37) % 1.2 - 0.1) * W, H * (0.2 + i * 0.05) + Math.sin(t * 0.7 + i) * 8, 0.9 * ks * 1.3 + 0.3, t + i);
    // deniz parıltıları + şamandıra
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2.5 * ks + 1; ctx.lineCap = 'round';
    for (i = 0; i < 9; i++) {
      var wx = ((i * 0.117 + t * (0.008 + (i % 3) * 0.003)) % 1.1 - 0.05) * W, wy = yH + (yD - yH) * (0.18 + (i * 0.37 % 0.7)), a = 0.4 + 0.4 * Math.sin(t * 1.3 + i * 2);
      ctx.globalAlpha = a; ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + 30 * ks, wy); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    var bx = W * 0.3, by = yH + (yD - yH) * 0.78 + Math.sin(t * 1.6) * 3 * ks;
    ctx.save(); ctx.translate(bx, by); ctx.scale(ks * 1.1, ks * 1.1); ctx.lineJoin = 'round'; ctx.lineWidth = 3.5; ctx.strokeStyle = KON;
    ctx.fillStyle = '#ff6f6f'; ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-12, -34); ctx.lineTo(12, -34); ctx.lineTo(18, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-15, -14); ctx.lineTo(-13, -22); ctx.lineTo(13, -22); ctx.lineTo(15, -14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd45c'; ctx.beginPath(); ctx.arc(0, -42, 8, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
  }

  /* ------------------------------------------------------------ ada simgesi (harita/kart) */
  function adaIkon(ctx, r) {
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    var g = ctx.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#bfe6ff'); g.addColorStop(0.5, '#e8f7ff'); g.addColorStop(0.52, '#7fd0ea'); g.addColorStop(1, '#4fb8da');
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = g; ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r - 1, 0, TAU); ctx.clip();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-r * 0.5, -r * 0.55, r * 0.14, 0, TAU); ctx.arc(-r * 0.35, -r * 0.5, r * 0.11, 0, TAU); ctx.fill();
    ctx.fillStyle = KON; ctx.fillRect(-r, r * 0.42, r * 2, r * 0.7); ctx.fillStyle = '#efe9ff'; ctx.fillRect(-r, r * 0.46, r * 2, r * 0.18); ctx.fillStyle = '#bcd9f7'; ctx.fillRect(-r, r * 0.64, r * 2, r);
    // vinç: direk + kol + makara + sandık
    ctx.strokeStyle = KON; ctx.lineWidth = r * 0.17; ctx.beginPath(); ctx.moveTo(r * 0.5, r * 0.46); ctx.lineTo(r * 0.5, -r * 0.62); ctx.lineTo(-r * 0.28, -r * 0.62); ctx.stroke();
    ctx.strokeStyle = '#ffd45c'; ctx.lineWidth = r * 0.1; ctx.stroke();
    makara(ctx, -r * 0.28, -r * 0.34, r * 0.28, 0.6, {});
    ctx.strokeStyle = KON; ctx.lineWidth = r * 0.07; ctx.beginPath(); ctx.moveTo(-r * 0.56, -r * 0.34); ctx.lineTo(-r * 0.56, r * 0.04); ctx.stroke();
    ctx.restore();
    ctx.save(); ctx.translate(-r * 0.56, r * 0.22); ctx.scale(r / 200, r / 200); sandik(ctx, 0, 0, 120, 110, { capa: true }); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r - 1, 0, TAU); ctx.clip(); ctx.translate(r * 0.38, r * 0.42); ctx.scale(r / 150, r / 150); cark(ctx, 0, 0, 8, 0.4, RENK.kucuk); ctx.restore();
    ctx.restore();
  }

  /* ------------------------------------------------------------ çark zinciri: açılar (yalnız hareketle belli: yönler zincirde değişir) */
  // zl: [{x,y,N} | null,...] (0 = motor). Dönen: [{th, om}|null] ; motor her zaman döner; boşluktan sonrakiler motora bağlı değildir.
  function zincir(zl, T, om0, th0) {
    var out = [], i, drv = true, pr = null, w;
    for (i = 0; i < zl.length; i++) {
      w = zl[i];
      if (!w) { out.push(null); drv = false; pr = null; continue; }
      if (i === 0) { out.push({ om: om0, th: th0 + om0 * T, drv: true }); pr = out[0]; continue; }
      var TT = (drv ? T : 0);
      if (pr && zl[i - 1]) {
        var a = zl[i - 1], phi = Math.atan2(w.y - a.y, w.x - a.x), om = -pr.om * a.N / w.N;
        // pr.th zaman TT'de değil, kendi anındaki açısıdır; hesap kendi açısından yapılır
        var th = phi + Math.PI - Math.PI / w.N + (phi - pr.th) * a.N / w.N;
        out.push({ om: drv ? om : 0, th: th, drv: drv }); pr = out[out.length - 1];
      } else { out.push({ om: 0, th: (w.th0 || 0.4), drv: false }); pr = out[out.length - 1]; }
    }
    return out;
  }

  /* ------------------------------------------------------------ düzen: yuvalar, çekme/bırakma, ipucu eli */
  var LV = {};
  function adLv(n) { return LV[n] || LV[56]; }
  function tepsiIkon(tip, N) {
    return function (ctx, r) {
      if (tip === 'makara') { makara(ctx, 0, 0, r * 0.78, 0.3, {}); return; }
      var k = (r * 0.8) / (grR(N) + 9);
      ctx.save(); ctx.scale(k, k); cark(ctx, 0, 0, N, 0.3, RENK[tip]); ctx.restore();
    };
  }
  function slotBul(d, id) { for (var i = 0; i < d.slots.length; i++) if (d.slots[i].id === id) return d.slots[i]; return null; }
  function yuvaKonum(d, s) { return d.lv.konum ? d.lv.konum(d, s) : { x: s.x, y: s.y }; }
  function yuvaBul(d, tip, x, y) {
    var best = null, bd = 250;
    d.slots.forEach(function (s) {
      if (s.tip || s.kabul.indexOf(tip) < 0) return;
      var p = yuvaKonum(d, s), dd = Math.sqrt((x - p.x) * (x - p.x) + (y - p.y) * (y - p.y));
      if (dd < bd) { bd = dd; best = s; }
    });
    return best;
  }
  function hazirMi(d) {
    var g = d.lv.gerekli, i;
    for (i = 0; i < g.length; i++) { var s = slotBul(d, g[i].s); if (!s || s.tip !== g[i].tip) return false; }
    return true;
  }
  function hazirGuncelle(d, O) { try { O.calistirHazir(hazirMi(d)); } catch (e) {} }
  function degisti(d, O) { try { if (d.lv.degisti) d.lv.degisti(d, O); } catch (e) { hata('degisti', e); } hazirGuncelle(d, O); }
  function yerlestir(d, O, s, tip) {
    var i;
    if (s.catisir) for (i = 0; i < s.catisir.length; i++) { var o2 = slotBul(d, s.catisir[i]); if (o2 && o2.tip) { try { O.tepsiArtir('mk_' + o2.tip); } catch (e) {} o2.tip = null; } }
    s.tip = tip; s.t0 = d.t;
    var p = yuvaKonum(d, s);
    ses(O, 'yapis', 0.6); ef(O, 'pirilti', p.x, p.y, { adet: 6 });
    d.tp.yuva = d.t;
    degisti(d, O);
  }
  function parcaAl(d, O, x, y) {
    var i, s, p, dd, bd = 80, bs = null;
    for (i = 0; i < d.slots.length; i++) {
      s = d.slots[i]; if (!s.tip || s.kilit) continue;
      p = yuvaKonum(d, s); dd = Math.sqrt((x - p.x) * (x - p.x) + (y - p.y) * (y - p.y));
      if (dd < (s.alR || 70) && dd < bd) { bd = dd; bs = s; }
    }
    if (!bs) return false;
    d.el = { tip: bs.tip, x: x, y: y }; bs.tip = null; ses(O, 'al', 0.6); degisti(d, O); return true;
  }

  /* ------------------------------------------------------------ ipucu eli (tepsiden doğru yuvaya) */
  function sonrakiHamle(d) {
    var g = d.lv.gerekli, i;
    for (i = 0; i < g.length; i++) {
      var s = slotBul(d, g[i].s);
      if (s && s.tip !== g[i].tip) { var p = yuvaKonum(d, s); return { k: 't', tip: g[i].tip, x: p.x, y: p.y, r: (s.r || 90) + 20 }; }
    }
    return { k: 'c' };
  }
  function elDurdur(d, O) { try { if (d.hn && d.hn.ph) { O.gosterEl(null); O.ipucuSil(); } } catch (e) {} if (d.hn) { d.hn.ph = 0; d.hn.idle = 0; } }
  function elBaslat(d, O) {
    var hn = d.hn || (d.hn = { ph: 0, idle: 0, ilk: false, t: 0 }), A = global.ARAYUZ, mv = sonrakiHamle(d), a = null, ip = null;
    try {
      if (mv.k === 't') {
        var tp = A && A.tepsiNoktasi && A.tepsiNoktasi('mk_' + mv.tip); tp = tp && O.ekranSahne(tp.x, tp.y);
        if (tp) a = [tp.x, tp.y, mv.x, mv.y]; ip = [mv.x, mv.y, mv.r];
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
  function ipucuVer(d, O) {
    try {
      var esik = (O.bolum && O.bolum.ipucuSonra) || 2;
      if (O.deneme >= esik || (O.bolum && O.bolum.yerGoster && O.deneme >= 1)) {
        var mv = sonrakiHamle(d);
        if (mv.k === 't') { O.ipucu(mv.x, mv.y, mv.r); var A = global.ARAYUZ, tp = A && A.tepsiNoktasi && A.tepsiNoktasi('mk_' + mv.tip); tp = tp && O.ekranSahne(tp.x, tp.y); if (tp) O.gosterEl(tp.x, tp.y, mv.x, mv.y); }
      }
    } catch (e) { hata('ipucu', e); }
  }

  /* ------------------------------------------------------------ düşünce balonu (hedef resmi) */
  function hedefKur(d) {
    var b = d.lv.balonYer(d);
    d.h = { tx: b.tx, ty: b.ty, bx: b.bx, by: b.by, bs: 2.0, mx: b.mx, my: b.my, ms: 1.0, gx: b.gx, gy: b.gy, gr: b.gr, bt: 0, re: false, kt: 0 };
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
    var b = balonDurum(h), t = d.t;
    if (h.kt > 0) {
      var u = h.kt, a = Math.max(0, 1 - u * 4);
      balonCiz(c, b.x, b.y, b.s, h.tx, h.ty, t, a, d.lv.balon);
      if (h.px == null) { h.px = b.x; h.py = b.y; }
      var fy = null, ex = h.tx, ey = h.ty - 30;
      try { fy = d.lv.fokYer(d); } catch (e) {}
      if (fy) { ex = fy.x; ey = fy.y - 250 * fy.s; }
      var kk = 1 - Math.exp(-Math.min(0.05, Math.max(0.001, t - (h.lt || t))) * 7); h.lt = t;
      h.px += (ex - h.px) * kk; h.py += (ey - h.py) * kk;
      kalp(c, h.px, h.py + Math.sin(t * 4) * 4, 1.5 * Math.max(0.001, kolayGeri(Math.min(1, u / 0.45))));
    } else balonCiz(c, b.x, b.y, b.s, h.tx, h.ty, t, 1, d.lv.balon);
  }
  function minikTikla(d, O, x, y) {
    var h = d.h; if (!h || h.kt > 0 || h.bt < 4.5) return false;
    var dd = Math.sqrt((x - h.mx) * (x - h.mx) + (y - h.my) * (y - h.my));
    if (dd < 100) { h.bt = 0; h.re = true; d.tp.balon = d.t; ses(O, 'tik', 0.5); return true; }
    return false;
  }
  function tz(d, id, genlik) {
    var t0 = d.tp[id]; if (t0 == null) return 0;
    var u = d.t - t0; if (u > 1.3) return 0;
    return Math.abs(Math.sin(u * 10)) * (genlik || 30) * (1 - u / 1.3);
  }
  // fok dokununca kıkırdar
  function fokTikla(d, O, x, y) {
    var f = d.lv.fokYer(d); if (!f) return false;
    var dd = Math.sqrt((x - f.x) * (x - f.x) + (y - (f.y - 100 * f.s)) * (y - (f.y - 100 * f.s)));
    if (dd < 120 * f.s + 20) { d.tp.fok = d.t; ef(O, 'kalp', f.x - 20, f.y - 230 * f.s, {}); ses(O, 'fok', 0.7); return true; }
    return false;
  }

  /* ------------------------------------------------------------ bölüm akışı */
  function kazanOlay(d, O) {
    if (d.faz !== 'calis') return;
    d.faz = 'kazandi'; d.kazT = 0; d.kz = {}; d.sev = true; d.kazVerildi = false;
    try { O.feza('sevin'); } catch (e) {}
    ses(O, 'zil', 0.8); ses(O, 'can', 0.6);
  }
  function kazanBitir(d, O, kt, sn) {
    if (!d.kazVerildi && kt > sn) { d.kazVerildi = true; O.kazandi(); }
  }
  function hop(d, O) { if (d.faz !== 'calis') return; d.faz = 'hoppala'; ses(O, 'tok', 0.4); O.hoppala(); }

  function bolumIkon(n) {
    return function (ctx, r) {
      ctx.save(); ctx.lineJoin = 'round'; ctx.scale(0.86, 0.86);
      if (n === 56) { makara(ctx, 0, -r * 0.1, r * 0.6, 0.5, { kanca: false }); ctx.strokeStyle = KON; ctx.lineWidth = r * 0.12; ctx.beginPath(); ctx.moveTo(-r * 0.5, -r * 0.1); ctx.lineTo(-r * 0.5, r * 0.5); ctx.stroke(); ctx.save(); ctx.translate(-r * 0.5, r * 0.62); ctx.scale(r / 260, r / 260); sandik(ctx, 0, 0, 120, 110, { capa: true }); ctx.restore(); }
      else if (n === 57) { var k = r * 0.64 / 80.2; ctx.save(); ctx.translate(-r * 0.46, 0); ctx.scale(k, k); cark(ctx, 0, 0, 14, 0.3, RENK.m); ctx.restore(); ctx.save(); ctx.translate(r * 0.5, 0); ctx.scale(k * 0.72, k * 0.72); cark(ctx, 0, 0, 10, 0.9, RENK.cark); ctx.restore(); }
      else if (n === 58) {
        ctx.lineWidth = r * 0.06; ctx.strokeStyle = KON;
        ctx.fillStyle = '#7fd8b4'; ctx.beginPath(); ctx.arc(-r * 0.62, -r * 0.1, r * 0.42, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ff8a7a'; ctx.beginPath(); ctx.moveTo(-r * 0.8, 0); ctx.lineTo(r * 0.85, 0); ctx.quadraticCurveTo(r * 0.7, r * 0.62, r * 0.35, r * 0.62); ctx.lineTo(-r * 0.4, r * 0.62); ctx.quadraticCurveTo(-r * 0.75, r * 0.55, -r * 0.8, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.fillRect(-r * 0.78, r * 0.1, r * 1.6, r * 0.12);
        ctx.fillStyle = '#efe9ff'; yuv(ctx, -r * 0.5, -r * 0.62, r * 1.2, r * 0.62, r * 0.12); ctx.fill(); ctx.stroke();
        ctx.save(); ctx.translate(-r * 0.12, -r * 0.31); ctx.scale(r * 0.42 / 80.2 * 0.8, r * 0.42 / 80.2 * 0.8); cark(ctx, 0, 0, 14, 0.3, RENK.m); ctx.restore();
        ctx.save(); ctx.translate(r * 0.38, -r * 0.31); ctx.scale(r * 0.3 / 80.2 * 0.8, r * 0.3 / 80.2 * 0.8); cark(ctx, 0, 0, 8, 0.9, RENK.kucuk); ctx.restore();
      }
      else if (n === 59) {
        ctx.lineWidth = r * 0.06; ctx.strokeStyle = KON;
        ctx.fillStyle = '#d9d2f5'; yuv(ctx, -r * 0.07, -r * 0.5, r * 0.14, r * 1.3, r * 0.05); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ff8a7a'; ctx.beginPath(); ctx.moveTo(-r * 0.78, -r * 0.42); ctx.lineTo(0, -r * 0.95); ctx.lineTo(r * 0.78, -r * 0.42); ctx.quadraticCurveTo(0, -r * 0.3, -r * 0.78, -r * 0.42); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-r * 0.1, -r * 0.88); ctx.lineTo(r * 0.1, -r * 0.88); ctx.lineTo(r * 0.3, -r * 0.38); ctx.lineTo(-r * 0.3, -r * 0.38); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(r * 0.6, -r * 0.4); ctx.lineTo(r * 0.92, r * 0.1); ctx.moveTo(-r * 0.6, -r * 0.4); ctx.lineTo(-r * 0.7, r * 0.2); ctx.stroke();
        ctx.fillStyle = '#ffd45c'; yuv(ctx, r * 0.74, r * 0.08, r * 0.36, r * 0.22, r * 0.06); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#7fd8b4'; yuv(ctx, -r * 0.88, r * 0.18, r * 0.36, r * 0.22, r * 0.06); ctx.fill(); ctx.stroke();
        yildiz(ctx, r * 1.0, -r * 0.3, r * 0.2, 0.2, '#ffd45c');
      }
      else { ctx.strokeStyle = KON; ctx.lineWidth = r * 0.16; ctx.beginPath(); ctx.moveTo(r * 0.55, r * 0.85); ctx.lineTo(r * 0.55, -r * 0.7); ctx.lineTo(-r * 0.7, -r * 0.7); ctx.stroke(); ctx.strokeStyle = '#ffd45c'; ctx.lineWidth = r * 0.09; ctx.stroke(); ctx.strokeStyle = KON; ctx.lineWidth = r * 0.06; ctx.beginPath(); ctx.moveTo(-r * 0.5, -r * 0.7); ctx.lineTo(-r * 0.5, r * 0.1); ctx.stroke(); ctx.save(); ctx.translate(-r * 0.5, r * 0.3); ctx.scale(r / 260, r / 260); sandik(ctx, 0, 0, 120, 110, {}); ctx.restore(); ctx.save(); ctx.translate(r * 0.42, r * 0.2); ctx.scale(r * 0.4 / 80.2, r * 0.4 / 80.2); cark(ctx, 0, 0, 8, 0.3, RENK.kucuk); ctx.restore(); }
      ctx.restore();
    };
  }

  /* ============================================================ 56 — MAKARA: ip makaradan geçince ağır sandık kolay kalkar */
  var PX = 1000, PY = 285, PR = 110, RG = 96, CW = 164, CH = 150, CY0 = GY - CH / 2, CYG = 490, FSX = PX + RG, FSS = 1.7;
  function direk(c, x, y0, y1, w, renk) {   // plastik vinç direği (sarı, mercan şeritli)
    c.save(); c.lineJoin = 'round'; c.fillStyle = renk || '#ffd45c'; yuv(c, x - w / 2, y0, w, y1 - y0, 10); c.fill(); c.lineWidth = 4.5; c.strokeStyle = KON; c.stroke();
    c.save(); yuv(c, x - w / 2, y0, w, y1 - y0, 10); c.clip(); c.fillStyle = '#ff8a7a';
    for (var yy = y0 + 40; yy < y1; yy += 110) c.fillRect(x - w / 2, yy, w, 30);
    c.restore();
    c.fillStyle = 'rgba(255,255,255,0.5)'; yuv(c, x - w / 2 + 7, y0 + 8, 9, y1 - y0 - 16, 4); c.fill();
    c.restore();
  }
  function kolYatay(c, x0, x1, y, h, renk) {   // yatay vinç kolu
    c.save(); c.lineJoin = 'round'; c.fillStyle = renk || '#ffd45c'; yuv(c, x0, y, x1 - x0, h, 12); c.fill(); c.lineWidth = 4.5; c.strokeStyle = KON; c.stroke();
    c.save(); yuv(c, x0, y, x1 - x0, h, 12); c.clip(); c.fillStyle = '#ff8a7a';
    for (var xx = x0 + 50; xx < x1; xx += 120) c.fillRect(xx, y, 34, h);
    c.restore();
    c.fillStyle = 'rgba(255,255,255,0.5)'; yuv(c, x0 + 12, y + 6, x1 - x0 - 24, 7, 3); c.fill();
    c.restore();
  }
  function kutuYigin(c, x, y, s) {   // süs: küçük pastel sandıklar (etkileşimsiz)
    sandik(c, x, y - 36 * s, 72 * s, 66 * s, { renk: '#7fd8b4' });
    sandik(c, x + 78 * s, y - 36 * s, 72 * s, 66 * s, { renk: '#b9a6ff' });
    sandik(c, x + 40 * s, y - 100 * s, 72 * s, 66 * s, { renk: '#ffd45c' });
  }
  function ip56(c, d, kayma) {
    var cy = d.cy, ty = cy - CH / 2, m = d.slots[0].tip === 'makara';
    if (m) ipCiz(c, function (g) { g.moveTo(PX - RG, ty + 4); g.lineTo(PX - RG, PY); g.arc(PX, PY, RG, Math.PI, TAU, false); g.lineTo(FSX, GY - 8); g.quadraticCurveTo(FSX + 44, GY - 2, FSX + 66, GY - 24); }, kayma);
    else {
      var hy = d.hy0 || 700;
      ipCiz(c, function (g) { g.moveTo(PX - RG, ty + 4); g.quadraticCurveTo((PX - RG + FSX) / 2, Math.max(ty, hy) + 22, FSX - 18, hy); }, 0);
    }
  }
  LV[56] = {
    N: {}, tepsi: [['makara', 1]], gerekli: [{ s: 'P', tip: 'makara' }],
    yuvalar: function () { return [{ id: 'P', x: PX, y: PY, kabul: ['makara'], r: 100, alR: 96 }]; },
    baslat: function (d) { d.cy = CY0; d.hph = 0; d.rv = 0; d.kayma = 0; d.pth = 0.4; d.hy0 = 700; d.gerg = 0; },
    sifirlaDurum: function (d) { d.cy = CY0; d.hph = 0; d.rv = 0; d.kayma = 0; d.gerg = 0; },
    yanlis: function () { return []; },
    fokYer: function (d) { return { x: FSX, y: GY, s: FSS }; },
    balonYer: function (d) { return { tx: FSX + 20, ty: 500, bx: 1310, by: 290, bs: 2.0, mx: 1290, my: 380, ms: 1.0, gx: PX - RG, gy: CYG, gr: 240 }; },
    balon: function (c, t) {
      c.scale(1.12, 1.12);
      c.save(); c.translate(-6, 0); c.scale(0.3, 0.3); sandik(c, 0, -60, 164, 150, { capa: true }); c.restore();
      c.strokeStyle = KON; c.lineWidth = 2.5; c.setLineDash([4, 5]); c.beginPath(); c.moveTo(-6, 22); c.lineTo(-6, 36); c.stroke(); c.setLineDash([]);
      kalp(c, 40, -22, 0.55);
    },
    konum: null,
    calisBasla: function (d) { d.rv = 0; d.gerg = 0; },
    calis: function (d, dt, O) {
      var m = d.slots[0].tip === 'makara';
      if (m) {
        d.rv = Math.min(d.rv + 240 * dt, 100);
        var dy = d.rv * dt; d.cy -= dy; d.kayma += dy; d.pth += dy / RG; d.hph += dt * 0.65 * d.rv / 100;
        d.hy0 = 700;
        if (d.cy <= CYG) { d.cy = CYG; kazanOlay(d, O); ef(O, 'toz', PX - RG, CYG + 60, { adet: 3 }); }
        ses(O, 'bant', 0.22);
      } else {
        d.hph += dt * 1.6;
        if (d.ct > 2.3) hop(d, O);
      }
    },
    kazan: function (d, dt, O) {
      var kt = d.kazT, kz = d.kz;
      d.hph += dt * 0.3;
      if (!kz.a && kt > 0.35) { kz.a = 1; ses(O, 'plop', 0.6); ef(O, 'konfeti', PX - RG, CYG - 80, { adet: 22 }); ef(O, 'pirilti', PX - RG, CYG, { adet: 8 }); }
      if (!kz.b && kt > 1.2) { kz.b = 1; ses(O, 'fok', 0.8); ef(O, 'kalp', FSX - 40, GY - 400, {}); ef(O, 'kalp', FSX + 50, GY - 370, {}); }
      if (!kz.c && kt > 2.0) { kz.c = 1; ef(O, 'konfeti', FSX, GY - 440, { adet: 16 }); ef(O, 'pirilti', FSX, GY - 330, { adet: 8 }); }
      kazanBitir(d, O, kt, 2.9);
    },
    ciz: function (d, c, O) {
      var t = d.t, m = d.slots[0].tip === 'makara', cyc = d.cy, sal = d.faz === 'kazandi' ? Math.sin(d.kazT * 5) * 3 * Math.exp(-d.kazT * 1.2) : 0;
      // süs: küçük sandıklar, bağlama babası (sağda)
      kutuYigin(c, 1330, GY, 1.0); babaCiz2(c, 1530, GY);
      // vinç direği + kol + destek
      direk(c, 704, 150, GY, 70);
      c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = KON; c.lineWidth = 22; c.beginPath(); c.moveTo(704, 390); c.lineTo(850, 170); c.stroke(); c.strokeStyle = '#ffd45c'; c.lineWidth = 14; c.stroke(); c.restore();
      kolYatay(c, 668, 1160, 120, 52);
      yuv(c, 664, GY - 14, 100, 20, 8); c.fillStyle = '#ff8a7a'; c.fill(); c.lineWidth = 4; c.strokeStyle = KON; c.stroke();
      // hedef: parlayan sandık konturu
      if (d.faz !== 'kazandi') {
        var pu = 0.5 + 0.5 * Math.sin(t * 3.2);
        c.save(); c.setLineDash([16, 12]); c.lineDashOffset = -t * 10; c.lineWidth = 6; c.strokeStyle = 'rgba(255,140,20,' + (0.45 + 0.35 * pu).toFixed(3) + ')'; c.fillStyle = 'rgba(255,236,150,0.28)';
        yuv(c, PX - RG - CW / 2 - 6, CYG - CH / 2 - 6, CW + 12, CH + 12, 18); c.fill(); c.stroke(); c.restore();
      }
      // makara yuvası / makara
      if (!m) {
        var tut = d.el, vur = false;
        if (tut) { var dd = Math.sqrt((tut.x - PX) * (tut.x - PX) + (tut.y - PY) * (tut.y - PY)); vur = dd < 250; }
        c.save(); c.strokeStyle = KON; c.lineWidth = 18; c.lineCap = 'round'; c.beginPath(); c.moveTo(PX, 172); c.lineTo(PX, PY - 20); c.stroke(); c.strokeStyle = '#e9eef6'; c.lineWidth = 10; c.stroke(); c.restore();
        yuvaCiz(c, PX, PY, PR + 8, t, vur, true);
        if (d.faz === 'kur' && !tut) oklaCiz(c, PX, PY - 150, t);
      } else {
        var pop = d.slots[0].t0 != null ? Math.max(0.001, kolayGeri(Math.min(1, (t - d.slots[0].t0) / 0.4))) : 1;
        c.save(); c.translate(PX, PY); c.scale(pop, pop); makara(c, 0, 0, PR, d.pth, { kanca: true }); c.restore();
      }
      // sandık
      var shk = !m && d.faz === 'calis' ? Math.sin(t * 38) * 1.6 : 0, hp = !m && d.faz === 'calis' ? -Math.abs(Math.sin(t * 13)) * 2.5 : 0;
      c.save(); c.fillStyle = 'rgba(43,74,107,0.18)'; c.beginPath(); c.ellipse(PX - RG, GY + 4, 112 - (GY - cyc - CH / 2) * 0.05, 13, 0, 0, TAU); c.fill(); c.restore();
      var ac = d.faz === 'kazandi' ? es((d.kazT - 0.25) / 0.45) : 0;
      sandik(c, PX - RG + shk + sal, cyc + hp, CW, CH, { capa: true, ac: ac });
      // ip (sandığın üstüne, makara oluğunda)
      ip56(c, d, d.kayma);
      if (d.faz === 'kazandi') {   // balıklar fırlar
        var kt = d.kazT, i;
        for (i = 0; i < 3; i++) {
          var u = (kt - 0.4 - i * 0.18) / 1.3; if (u < 0 || u > 1) continue;
          var bx0 = PX - RG, by0 = CYG - 20, bx1 = FSX - 20 + (i - 1) * 40, by1 = GY - 380 + i * 24;
          var bx = bx0 + (bx1 - bx0) * u, by = by0 + (by1 - by0) * u - Math.sin(Math.PI * u) * 190;
          balik(c, bx, by, 0.75, (u - 0.5) * 2.2, ['#ff9a3c', '#8fd3f4', '#ffd45c'][i]);
        }
      }
      // fok
      var pull = m ? 'bekle' : 'cabuk', hal = d.faz === 'kazandi' && d.kazT > 1.0 ? 'mutlu' : (d.faz === 'hoppala' ? 'dusun' : (d.faz === 'kur' ? 'bekle' : pull));
      if (d.tp.fok != null && t - d.tp.fok < 1.1) hal = 'mutlu';
      var ph = d.hph % 1, hA, hB;
      function hy(p) { p = p % 1; return p < 0.65 ? 600 + 170 * (p / 0.65) : 770 - 170 * ((p - 0.65) / 0.35); }
      hA = hy(ph); hB = hy(ph + 0.5);
      var kol = null, lean = 0, z = 0;
      if (d.faz === 'calis' || d.faz === 'hoppala') {
        if (m) kol = [[FSX, hA], [FSX, hB]];
        else { var tg = Math.sin(t * 18) * 10; kol = [[FSX - 56, 690 + tg], [FSX - 26, 706 - tg]]; lean = 0.2 + Math.sin(t * 18) * 0.02; }
      } else if (d.faz === 'kazandi') { z = d.kazT > 1.0 ? Math.abs(Math.sin(d.kazT * 7)) * 34 : 0; }
      else if (d.faz === 'kur') { kol = [[FSX - 50, 690], [FSX - 20, 706]]; }
      d.hy0 = kol ? (kol[0][1] + kol[1][1]) / 2 : 705;
      fok(c, FSX, GY, FSS, { t: t, hal: hal, kol: kol, lean: lean, z: z + tz(d, 'fok', 30) });
    }
  };
  function babaCiz2(c, x, y) { c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = KON; c.fillStyle = '#ff8a7a'; yuv(c, -20, -56, 40, 56, 12); c.fill(); c.stroke(); c.fillStyle = '#ffd45c'; yuv(c, -28, -70, 56, 20, 10); c.fill(); c.stroke(); c.restore(); }

  /* ============================================================ 57 — ÇARKLAR: çark çarkı ters döndürür (motor → boşluğa çark → asansör) */
  var G57 = { y: 190, mN: 14, gN: 10, lN: 14, DR: 52, mx: 596, om: -2.0 };
  G57.gx = G57.mx + grR(G57.mN) + grR(G57.gN);
  G57.lx = G57.gx + grR(G57.gN) + grR(G57.lN);
  G57.rx = G57.lx + G57.DR;                 // ip / sepet ekseni
  var PLT = 600;                            // yüksek rıhtım yüzeyi
  var BY0 = GY - 65, BYG = PLT - 65;        // sepet merkezi: yerde / üstte
  function pano(c, x0, y0, x1, y1) {
    c.save(); c.lineJoin = 'round'; c.fillStyle = '#efe9ff'; yuv(c, x0, y0, x1 - x0, y1 - y0, 34); c.fill(); c.lineWidth = 5; c.strokeStyle = KON; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.7)'; yuv(c, x0 + 18, y0 + 12, (x1 - x0) * 0.5, 10, 5); c.fill();
    c.fillStyle = 'rgba(185,166,255,0.28)'; for (var i = 0; i < 9; i++) { c.beginPath(); c.arc(x0 + 40 + i * ((x1 - x0 - 80) / 8), y1 - 20, 6, 0, TAU); c.fill(); }
    c.restore();
  }
  function ray(c, x, y0, y1) {
    c.save(); c.lineJoin = 'round'; c.fillStyle = '#b9a6ff'; yuv(c, x - 7, y0, 14, y1 - y0, 5); c.fill(); c.lineWidth = 4; c.strokeStyle = KON; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.5)'; yuv(c, x - 3, y0 + 6, 4, y1 - y0 - 12, 2); c.fill(); c.restore();
  }
  function platform(c, x0, y0, x1, y1) {   // yüksek rıhtım: pastel taş blok
    c.save(); c.lineJoin = 'round';
    c.fillStyle = '#c9defa'; c.fillRect(x0, y0, x1 - x0, y1 - y0); c.lineWidth = 4.5; c.strokeStyle = KON; c.strokeRect(x0, y0, x1 - x0, y1 - y0);
    c.strokeStyle = 'rgba(43,74,107,0.28)'; c.lineWidth = 2.5;
    for (var yy = y0 + 70, r = 0; yy < y1; yy += 70, r++) { c.beginPath(); c.moveTo(x0, yy); c.lineTo(x1, yy); c.stroke(); for (var xx = x0 + (r % 2) * 80; xx < x1; xx += 160) { c.beginPath(); c.moveTo(xx, yy - 70); c.lineTo(xx, yy); c.stroke(); } }
    c.fillStyle = '#fbf8ff'; yuv(c, x0 - 8, y0 - 22, x1 - x0 + 16, 30, 10); c.fill(); c.lineWidth = 4.5; c.strokeStyle = KON; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.8)'; yuv(c, x0 + 6, y0 - 17, (x1 - x0) * 0.4, 6, 3); c.fill();
    c.restore();
  }
  function tezgah(c, x, y, s, balikSay, t) {   // balık tezgâhı: çizgili tente + masa + balıklar
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineWidth = 4.5; c.strokeStyle = KON;
    c.fillStyle = '#fff7e6'; yuv(c, -90, -70, 180, 70, 12); c.fill(); c.stroke();
    c.fillStyle = '#ffb3d1'; yuv(c, -90, -70, 180, 16, 8); c.fill(); c.stroke();
    c.fillStyle = '#ff8a7a'; yuv(c, -80, -190, 8, 120, 3); c.fill(); c.stroke(); yuv(c, 72, -190, 8, 120, 3); c.fill(); c.stroke();
    var k, tw = 176 / 6;
    for (k = 0; k < 6; k++) { c.fillStyle = k % 2 ? '#fff' : '#ff6f8f'; c.beginPath(); c.moveTo(-98 + k * tw, -190); c.lineTo(-98 + (k + 1) * tw, -190); c.lineTo(-100 + (k + 1) * tw, -160); c.arc(-100 + (k + 0.5) * tw, -160, tw / 2, 0, Math.PI); c.closePath(); c.fill(); c.stroke(); }
    c.fillStyle = '#8fd3f4'; c.lineWidth = 3.5; yuv(c, -68, -88, 136, 22, 10); c.fill(); c.stroke();
    var bc = ['#ff9a3c', '#ffd45c', '#ff8a7a'];
    for (k = 0; k < balikSay; k++) balik(c, -40 + k * 40, -90 - Math.sin(t * 2 + k) * 1.5, 0.42, 0, bc[k % 3]);
    c.restore();
  }
  function sepet(c, x, cy, t, ac) {   // asma sepet: gövde + korkuluk (fok ayrıca çizilir)
    c.save(); c.translate(x, cy); c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = '#7fd8b4'; yuv(c, -100, -8, 200, 78, 18); c.fill(); c.lineWidth = 4.5; c.strokeStyle = KON; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.45)'; yuv(c, -84, 0, 110, 9, 4); c.fill();
    c.fillStyle = '#ffd45c'; yuv(c, -108, -16, 216, 16, 8); c.fill(); c.stroke();
    c.restore();
  }
  function sepetOn(c, x, cy) {   // sepetin ön korkuluğu (fokun önünde)
    c.save(); c.translate(x, cy); c.lineJoin = 'round'; c.fillStyle = '#7fd8b4'; yuv(c, -100, 18, 200, 52, 16); c.fill(); c.lineWidth = 4.5; c.strokeStyle = KON; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.45)'; yuv(c, -84, 26, 100, 8, 4); c.fill(); c.fillStyle = '#ffd45c'; yuv(c, -108, 10, 216, 16, 8); c.fill(); c.stroke(); c.restore();
  }
  function tambur(c, x, y, r, th, ipSarim) {
    c.save(); c.translate(x, y); c.lineJoin = 'round';
    c.fillStyle = '#ffb3d1'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.lineWidth = 5; c.strokeStyle = KON; c.stroke();
    c.save(); c.rotate(th); c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 5;
    for (var i = 0; i < 4; i++) { var a = i * TAU / 4; c.beginPath(); c.moveTo(Math.cos(a) * r * 0.25, Math.sin(a) * r * 0.25); c.lineTo(Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78); c.stroke(); }
    c.restore();
    c.strokeStyle = '#ff9a8a'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, r * 0.88, 0.2, Math.PI * 1.5); c.stroke();
    c.fillStyle = '#fff'; c.lineWidth = 3.5; c.strokeStyle = KON; c.beginPath(); c.arc(0, 0, r * 0.22, 0, TAU); c.fill(); c.stroke();
    c.restore();
  }
  function zl57(d) {
    var g = slotBul(d, 'G');
    return [{ x: G57.mx, y: G57.y, N: G57.mN }, g.tip ? { x: G57.gx, y: G57.y, N: G57.gN } : null, { x: G57.lx, y: G57.y, N: G57.lN, th0: 0.5 }];
  }
  LV[57] = {
    N: { cark: 10 }, tepsi: [['cark', 1]], gerekli: [{ s: 'G', tip: 'cark' }],
    yuvalar: function () { return [{ id: 'G', x: G57.gx, y: G57.y, kabul: ['cark'], r: grR(10) + 10, alR: grR(10) + 8 }]; },
    baslat: function (d) { d.by = BY0; d.T = 0; d.kayma = 0; d.ofok = 0; },
    sifirlaDurum: function (d) { d.by = BY0; d.T = 0; d.kayma = 0; d.ofok = 0; },
    fokYer: function (d) { return d.ofok > 0.99 ? { x: 1240, y: PLT, s: 1.0 } : { x: G57.rx, y: d.by + 60, s: 1.0 }; },
    balonYer: function (d) { return { tx: G57.rx + 120, ty: BY0 - 120, bx: 1330, by: 250, bs: 2.0, mx: 1310, my: 315, ms: 1.0, gx: 1250, gy: PLT - 130, gr: 270 }; },
    balon: function (c, t) {
      c.scale(1.22, 1.22);
      c.strokeStyle = KON; c.lineWidth = 3; c.fillStyle = '#c9defa'; c.fillRect(-50, 14, 100, 18); c.strokeRect(-50, 14, 100, 18);
      balik(c, 24, 4, 0.5, 0, '#ff9a3c'); balik(c, -2, 6, 0.4, 0, '#ffd45c');
      c.save(); c.translate(-26, 14); c.scale(0.22, 0.22); fok(c, 0, 0, 1, { golgesiz: true, hal: 'mutlu', t: t }); c.restore();
      kalp(c, 42, -26, 0.5);
    },
    calisBasla: function (d) { d.T = 0; },
    calis: function (d, dt, O) {
      var zl = zl57(d), a = zincir(zl, d.T, G57.om, 0.3), L = a[2], bagli = !!zl[1];
      if (bagli) {
        d.T += dt; var dy = L.om * G57.DR * dt;   // + = aşağı
        d.by += dy; d.kayma += -dy;
        if (d.by <= BYG) { d.by = BYG; kazanOlay(d, O); ef(O, 'toz', G57.rx, BYG + 70, { adet: 3 }); }
        if (d.by > BY0) d.by = BY0;
        ses(O, 'tekerlek', 0.22);
      } else { d.T += dt; if (d.ct > 2.0) hop(d, O); }
    },
    kazan: function (d, dt, O) {
      var kt = d.kazT, kz = d.kz;
      d.T += Math.max(0, 1 - kt * 2) * dt;
      d.ofok = es((kt - 0.5) / 0.9);
      if (!kz.a && kt > 0.5) { kz.a = 1; ses(O, 'fok', 0.8); ef(O, 'pirilti', G57.rx, BYG, { adet: 8 }); }
      if (!kz.b && kt > 1.5) { kz.b = 1; ses(O, 'plop', 0.6); ef(O, 'konfeti', 1240, PLT - 330, { adet: 22 }); }
      if (!kz.c && kt > 2.4) { kz.c = 1; ef(O, 'kalp', 1220, PLT - 350, {}); ef(O, 'kalp', 1290, PLT - 320, {}); ses(O, 'can', 0.5); }
      kazanBitir(d, O, kt, 3.6);
    },
    ciz: function (d, c, O) {
      var t = d.t, zl = zl57(d), run = d.faz === 'calis' || (d.faz === 'kazandi' && d.kazT < 0.6);
      var a = zincir(zl, d.T, G57.om, 0.3), g = slotBul(d, 'G');
      // dekor + rıhtım + tezgâh
      platform(c, 1130, PLT, 1580, GY);
      tezgah(c, 1385, PLT, 1.1, 3, t);
      // pano, raylar
      pano(c, 470, 40, 1062, 306);
      ray(c, G57.rx - 114, 306, GY); ray(c, G57.rx + 114, 306, GY);
      yuv(c, G57.rx - 128, GY - 14, 256, 16, 8); c.fillStyle = '#ff8a7a'; c.fill(); c.lineWidth = 4; c.strokeStyle = KON; c.stroke();
      // motor + çarklar
      motorKutu(c, G57.mx, G57.y, G57.mN, t, run, 0);
      cark(c, G57.mx, G57.y, G57.mN, a[0].th, RENK.m, { om: run ? a[0].om : 0 });
      if (!g.tip) {
        var tut = d.el, vur = false;
        if (tut) { var dd = Math.sqrt((tut.x - G57.gx) * (tut.x - G57.gx) + (tut.y - G57.y) * (tut.y - G57.y)); vur = dd < 260; }
        yuvaCiz(c, G57.gx, G57.y, grR(10) + 10, t, vur, true);
        if (d.faz === 'kur' && !tut) oklaCiz(c, G57.gx, G57.y - 130, t);
      } else {
        var pop = g.t0 != null ? Math.max(0.001, kolayGeri(Math.min(1, (t - g.t0) / 0.4))) : 1;
        c.save(); c.translate(G57.gx, G57.y); c.scale(pop, pop); cark(c, 0, 0, G57.gN, a[1].th, RENK.cark, { om: run ? a[1].om : 0 }); c.restore();
      }
      cark(c, G57.lx, G57.y, G57.lN, a[2].th, RENK.l, { om: run ? a[2].om : 0 });
      tambur(c, G57.lx, G57.y, G57.DR, a[2].th, 0);
      // ip + sepet
      var by = d.by, jy = by - 196;
      ipCiz(c, function (q) { q.moveTo(G57.rx, G57.y); q.lineTo(G57.rx, jy); }, d.kayma);
      c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = KON; c.lineWidth = 8; c.beginPath(); c.moveTo(G57.rx - 98, by - 10); c.lineTo(G57.rx, jy); c.lineTo(G57.rx + 98, by - 10); c.stroke();
      c.strokeStyle = '#ffd45c'; c.lineWidth = 4; c.stroke(); c.restore();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(G57.rx, jy, 9, 0, TAU); c.fill(); c.lineWidth = 3.5; c.strokeStyle = KON; c.stroke();
      sepet(c, G57.rx, by, t, 0);
      // fok
      var fo = d.ofok || 0, hal = d.faz === 'kazandi' ? (fo > 0.99 ? 'mutlu' : 'bekle') : (d.faz === 'calis' ? 'bekle' : (d.faz === 'hoppala' ? 'dusun' : 'bekle'));
      if (d.tp.fok != null && t - d.tp.fok < 1.1) hal = 'mutlu';
      if (fo <= 0) fok(c, G57.rx, by + 60, 1.0, { t: t, hal: hal, z: tz(d, 'fok', 20), golgesiz: true });
      else if (fo < 1) {
        var px = G57.rx + (1240 - G57.rx) * fo, py = (by + 60) + (PLT - (by + 60)) * fo - Math.sin(Math.PI * fo) * 160, sc = 1.0;
        fok(c, px, py, sc, { t: t, hal: 'mutlu', golgesiz: true, z: 0 });
      } else {
        var bz = d.kazT > 1.5 ? Math.abs(Math.sin(d.kazT * 7)) * 30 : 0;
        fok(c, 1240, PLT, 1.0, { t: t, hal: 'mutlu', z: bz + tz(d, 'fok', 20), yon: 1 });
        if (d.kazT > 1.2 && d.kazT < 2.2) { var u = (d.kazT - 1.2) / 1.0; balik(c, 1385 + (1250 - 1385) * u, PLT - 100 - Math.sin(Math.PI * u) * 120 - u * 60, 0.55, u * 6, '#ff9a3c'); }
      }
      sepetOn(c, G57.rx, by);
    }
  };

  /* ============================================================ 58 — ÇARKLI VAPUR: tek büyük çark mı, iki küçük çark mı? (zincirde yön değişir) */
  var WL = GY - 4, AY = -150, XD = 1405, BX0 = 420, BXMIN = 350, BXEND = XD - 753;
  var V58 = { mN: 14, sN: 8, bN: 16, lN: 14, om: -2.0, kv: 46 };
  V58.lx = 170; V58.s1 = V58.lx + grR(14) + grR(8); V58.b = V58.lx + grR(14) + grR(16); V58.s2 = V58.s1 + 2 * grR(8); V58.mx = V58.s2 + grR(8) + grR(14);
  function padel(c, x, y, R, th, t, calis) {
    c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineCap = 'round';
    c.save(); c.rotate(th);
    var i, a;
    c.strokeStyle = KON; c.lineWidth = 13; for (i = 0; i < 8; i++) { a = i * Math.PI / 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * (R - 16), Math.sin(a) * (R - 16)); c.stroke(); }
    c.strokeStyle = '#d9d2f5'; c.lineWidth = 7; for (i = 0; i < 8; i++) { a = i * Math.PI / 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * (R - 16), Math.sin(a) * (R - 16)); c.stroke(); }
    for (i = 0; i < 8; i++) {
      a = i * Math.PI / 4; c.save(); c.rotate(a); c.fillStyle = '#7fd8b4'; yuv(c, R - 40, -26, 44, 52, 10); c.fill(); c.lineWidth = 4.5; c.strokeStyle = KON; c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.5)'; yuv(c, R - 34, -20, 8, 36, 4); c.fill(); c.restore();
    }
    c.strokeStyle = KON; c.lineWidth = 11; c.beginPath(); c.arc(0, 0, R - 40, 0, TAU); c.stroke(); c.strokeStyle = '#d9d2f5'; c.lineWidth = 5; c.stroke();
    c.restore(); c.restore();
  }
  function zl58(d) {
    var s1 = slotBul(d, 'S1'), s2 = slotBul(d, 'S2'), sb = slotBul(d, 'SB');
    var M = { x: V58.mx, y: AY, N: V58.mN }, L = { x: V58.lx, y: AY, N: V58.lN, th0: 0.5 };
    if (sb.tip) return [M, { x: V58.b, y: AY, N: V58.bN }, L];
    return [M, s2.tip ? { x: V58.s2, y: AY, N: V58.sN } : null, s1.tip ? { x: V58.s1, y: AY, N: V58.sN } : null, L];
  }
  function suCiz(c, d, t, on, xa, xb) {
    // kanal: arka su (ön su, tekne çizildikten sonra yarı saydam çizilir)
    var x0 = xa || 330, x1 = xb || XD, y0 = WL;
    if (!on) {
      c.save(); c.lineJoin = 'round';
      var g = c.createLinearGradient(0, y0, 0, 1010); g.addColorStop(0, '#8fe0f0'); g.addColorStop(1, '#4fb0d8');
      c.fillStyle = g; c.fillRect(x0, y0 - 4, x1 - x0, 1010 - y0 + 4);
      c.fillStyle = KON; c.fillRect(x0 - 5, y0 - 30, 6, 1040 - y0); c.fillRect(x1 - 1, y0 - 30, 6, 1040 - y0);
      c.restore();
    } else {
      c.save(); c.globalAlpha = 0.55;
      var g2 = c.createLinearGradient(0, y0, 0, 1010); g2.addColorStop(0, '#9be7f4'); g2.addColorStop(1, '#4fb0d8');
      c.fillStyle = g2; c.beginPath(); c.moveTo(x0, y0 + 6);
      for (var x = x0; x <= x1; x += 20) c.lineTo(x, y0 + 4 + Math.sin(x * 0.04 + t * 2.4) * 4);
      c.lineTo(x1, 1010); c.lineTo(x0, 1010); c.closePath(); c.fill(); c.globalAlpha = 1;
      c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath();
      for (var x2 = x0 + 6; x2 <= x1 - 6; x2 += 20) { var yy = y0 + 4 + Math.sin(x2 * 0.04 + t * 2.4) * 4; if (x2 === x0 + 6) c.moveTo(x2, yy); else c.lineTo(x2, yy); }
      c.stroke();
      // sıçrama / köpük (paddle dönünce)
      if (d.kopuk > 0.05) {
        var px = d.bx + V58.lx;
        for (var i = 0; i < 7; i++) {
          var u = ((t * 1.6 + i / 7) % 1), s = d.kopuk;
          c.fillStyle = 'rgba(255,255,255,' + (0.9 * (1 - u) * s).toFixed(3) + ')'; c.strokeStyle = 'rgba(43,74,107,' + (0.4 * (1 - u) * s).toFixed(3) + ')'; c.lineWidth = 2;
          c.beginPath(); c.arc(px - 40 - u * 90 * (d.vYon || 1) + Math.sin(i * 3) * 20, y0 - 6 - Math.sin(Math.PI * u) * (22 + (i % 3) * 8), 7 + (i % 3) * 3, 0, TAU); c.fill(); c.stroke();
        }
      }
      c.restore();
    }
  }
  LV[58] = {
    N: { kucuk: 8, buyuk: 16 }, tepsi: [['kucuk', 2], ['buyuk', 1]], gerekli: [{ s: 'S1', tip: 'kucuk' }, { s: 'S2', tip: 'kucuk' }],
    yuvalar: function () {
      return [
        { id: 'S1', lx: V58.s1, ly: AY, x: 0, y: 0, kabul: ['kucuk'], r: grR(8) + 8, alR: grR(8) + 4, catisir: ['SB'] },
        { id: 'S2', lx: V58.s2, ly: AY, x: 0, y: 0, kabul: ['kucuk'], r: grR(8) + 8, alR: grR(8) + 4, catisir: ['SB'] },
        { id: 'SB', lx: V58.b, ly: AY, x: 0, y: 0, kabul: ['buyuk'], r: grR(16) + 8, alR: grR(16) - 6, catisir: ['S1', 'S2'], buyuk: true }
      ];
    },
    konum: function (d, s) { return { x: d.bx + s.lx, y: WL + s.ly }; },
    baslat: function (d) { d.bx = BX0; d.v = 0; d.T = 0; d.st = 0; d.kopuk = 0; d.vYon = 1; d.dock = 0; },
    sifirlaDurum: function (d) { d.bx = BX0; d.v = 0; d.T = 0; d.st = 0; d.kopuk = 0; d.dock = 0; },
    fokYer: function (d) { return d.dock > 0.99 ? { x: d.bx + 700, y: WL - 62, s: 1.1 } : { x: 1490, y: GY, s: 1.5 }; },
    balonYer: function (d) { return { tx: 1490, ty: 520, bx: 1130, by: 250, bs: 2.0, mx: 1250, my: 340, ms: 1.0, gx: 1400, gy: 700, gr: 260 }; },
    balon: function (c, t) {
      c.scale(1.0, 1.0); c.translate(-2, 2);
      c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = KON;
      c.fillStyle = '#c9defa'; c.fillRect(26, 12, 38, 20); c.strokeRect(26, 12, 38, 20);
      c.fillStyle = '#8fd3f4'; c.beginPath(); c.arc(-48, 4, 12, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = '#ff8a7a'; c.beginPath(); c.moveTo(-44, 6); c.lineTo(18, 6); c.quadraticCurveTo(13, 24, -2, 24); c.lineTo(-30, 24); c.quadraticCurveTo(-42, 22, -44, 6); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#efe9ff'; yuv(c, -28, -12, 34, 18, 5); c.fill(); c.stroke();
      c.fillStyle = '#bdeeff'; c.beginPath(); c.arc(-18, -3, 4, 0, TAU); c.arc(-6, -3, 4, 0, TAU); c.fill();
      c.fillStyle = '#ffd45c'; yuv(c, -24, -26, 11, 14, 3); c.fill(); c.stroke();
      c.save(); c.translate(45, 14); c.scale(0.19, 0.19); fok(c, 0, 0, 1, { golgesiz: true, hal: 'mutlu', t: t }); c.restore();
      kalp(c, 46, -40, 0.5);
    },
    calisBasla: function (d) { d.T = 0; d.st = 0; d.v = 0; },
    calis: function (d, dt, O) {
      var zl = zl58(d), a = zincir(zl, d.T, V58.om, 0.3), L = a[a.length - 1], tam = zl.indexOf(null) < 0;
      d.T += dt;
      var om = tam ? L.om : 0, vt = V58.kv * om;
      d.v += cl(vt - d.v, -170 * dt, 170 * dt);
      d.bx += d.v * dt;
      d.kopuk = tam ? Math.min(1, d.kopuk + dt * 2) : Math.max(0, d.kopuk - dt * 2); d.vYon = d.v >= 0 ? 1 : -1;
      if (tam) ses(O, 'pervane', 0.2);
      if (d.bx >= BXEND) { d.bx = BXEND; d.v = 0; kazanOlay(d, O); d.dock = 0; ef(O, 'plop', d.bx + 740, WL, { boyut: 1.2 }); ses(O, 'duduk', 0.7); return; }
      if (d.bx <= BXMIN) { d.bx = BXMIN; if (d.v < 0) d.v = 0; d.st += dt; if (d.st > 0.9) { hop(d, O); return; } }
      if (!tam && d.ct > 2.0) hop(d, O);
      if (d.ct > 12) hop(d, O);
    },
    kazan: function (d, dt, O) {
      var kt = d.kazT, kz = d.kz;
      d.T += dt * Math.max(0, 1 - kt);
      d.kopuk = Math.max(0, d.kopuk - dt);
      d.dock = 0;   // fok kıyıda kalır ve orada sevinir (güvertedeki çarkın önüne geçmesin)
      if (!kz.a && kt > 0.6) { kz.a = 1; ses(O, 'fok', 0.8); ef(O, 'pirilti', 1460, GY - 200, { adet: 8 }); }
      if (!kz.b && kt > 1.5) { kz.b = 1; ses(O, 'duduk', 0.6); ef(O, 'konfeti', d.bx + 640, WL - 330, { adet: 22 }); ef(O, 'kalp', 1500, GY - 330, {}); }
      if (!kz.c && kt > 2.5) { kz.c = 1; ef(O, 'havai', d.bx + 700, WL - 420, { renk: '#ff8a7a' }); ef(O, 'kalp', 1480, GY - 340, {}); ses(O, 'can', 0.5); }
      kazanBitir(d, O, kt, 3.7);
    },
    ciz: function (d, c, O) {
      var t = d.t, zl = zl58(d), a = zincir(zl, d.T, V58.om, 0.3), i;
      var run = d.faz === 'calis' || (d.faz === 'kazandi' && d.kazT < 0.9);
      // sağ rıhtım + sol kıyı süsü
      c.save(); c.lineJoin = 'round'; c.fillStyle = '#c9defa'; c.fillRect(XD, GY - 30, 400, 40); c.restore();
      suCiz(c, d, t, false);
      var bx = d.bx, sal = Math.sin(t * 1.3) * 2.5 + (d.faz === 'calis' ? Math.sin(t * 8) * 1 : 0);
      c.save(); c.translate(bx, WL + sal);
      // gölge/su yansıması yok; kürek çarkı arkada
      var LA = a[a.length - 1];
      // arka panel
      c.save(); c.lineJoin = 'round'; c.fillStyle = '#efe9ff'; yuv(c, 62, -292, 668, 232, 34); c.fill(); c.lineWidth = 5; c.strokeStyle = KON; c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.7)'; yuv(c, 80, -280, 300, 10, 5); c.fill(); c.restore();
      padel(c, V58.lx, AY, 178, LA.th, t, run);
      // motor + zincir
      motorKutu(c, V58.mx, AY, V58.mN, t, run, 0);
      cark(c, V58.mx, AY, V58.mN, a[0].th, RENK.m, { om: run ? a[0].om : 0 });
      var sl = ['S1', 'S2', 'SB'].map(function (id) { return slotBul(d, id); }), tut = d.el, vs = tut ? yuvaBul(d, tut.tip, tut.x, tut.y) : null;
      // boş yuvalar
      var k;
      for (k = 0; k < 3; k++) {
        var s = sl[k]; if (s.tip) continue;
        if (s.id === 'SB') { if (tut && tut.tip === 'buyuk') yuvaCiz(c, s.lx, AY, s.r, t, vs === s, true); continue; }
        yuvaCiz(c, s.lx, AY, s.r, t, vs === s, true);
      }
      // yerleşmiş çarklar (zincir sırasına göre açı)
      if (slotBul(d, 'SB').tip) {
        var sbs = slotBul(d, 'SB'), popb = sbs.t0 != null ? Math.max(0.001, kolayGeri(Math.min(1, (t - sbs.t0) / 0.4))) : 1;
        c.save(); c.translate(V58.b, AY); c.scale(popb, popb); cark(c, 0, 0, V58.bN, a[1].th, RENK.buyuk, { om: run ? a[1].om : 0 }); c.restore();
      } else {
        var s2 = slotBul(d, 'S2'), s1 = slotBul(d, 'S1');
        // zl: [M, s2?, s1?, L]
        if (s2.tip) { var p2 = s2.t0 != null ? Math.max(0.001, kolayGeri(Math.min(1, (t - s2.t0) / 0.4))) : 1; c.save(); c.translate(V58.s2, AY); c.scale(p2, p2); cark(c, 0, 0, V58.sN, a[1].th, RENK.kucuk, { om: run ? a[1].om : 0 }); c.restore(); }
        if (s1.tip) { var p1 = s1.t0 != null ? Math.max(0.001, kolayGeri(Math.min(1, (t - s1.t0) / 0.4))) : 1; c.save(); c.translate(V58.s1, AY); c.scale(p1, p1); cark(c, 0, 0, V58.sN, a[2].th, RENK.kucuk, { om: run ? a[2].om : 0 }); c.restore(); }
      }
      cark(c, V58.lx, AY, V58.lN, LA.th, RENK.l, { om: run ? LA.om : 0 });
      // gövde önü
      c.save(); c.lineJoin = 'round'; c.fillStyle = '#ff8a7a';
      c.beginPath(); c.moveTo(48, -62); c.lineTo(742, -62); c.lineTo(760, -44); c.quadraticCurveTo(730, 54, 650, 54); c.lineTo(120, 54); c.quadraticCurveTo(66, 54, 54, -20); c.closePath(); c.fill(); c.lineWidth = 5; c.strokeStyle = KON; c.stroke();
      c.fillStyle = '#fff'; c.fillRect(60, -48, 690, 16); c.strokeStyle = KON; c.lineWidth = 3; c.strokeRect(60, -48, 690, 16);
      c.fillStyle = 'rgba(255,255,255,0.45)'; yuv(c, 90, -58, 300, 6, 3); c.fill();
      for (i = 0; i < 4; i++) { c.fillStyle = '#bdeeff'; c.beginPath(); c.arc(190 + i * 140, 4, 17, 0, TAU); c.fill(); c.lineWidth = 4.5; c.strokeStyle = KON; c.stroke(); c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(184 + i * 140, -2, 6, 3, -0.6, 0, TAU); c.fill(); }
      c.fillStyle = '#ffd45c'; yuv(c, 36, -70, 30, 26, 8); c.fill(); c.lineWidth = 4; c.stroke();
      c.restore();
      if (d.faz === 'kur' && !tut) { var oy = slotBul(d, 'S1').tip ? (slotBul(d, 'S2').tip ? null : V58.s2) : V58.s1; if (oy != null) oklaCiz(c, oy, AY - 130, t); }
      c.restore();
      suCiz(c, d, t, true);
      // kıyıdaki fok
      var hal = d.faz === 'kazandi' ? (d.kazT > 0.5 ? 'mutlu' : 'bekle') : (d.faz === 'hoppala' ? 'dusun' : 'bekle');
      if (d.tp.fok != null && t - d.tp.fok < 1.1) hal = 'mutlu';
      if (d.dock <= 0) fok(c, 1500, GY, 1.5, { t: t, hal: hal, z: (d.faz === 'kazandi' && d.kazT > 1.5 ? Math.abs(Math.sin(d.kazT * 7)) * 30 : 0) + tz(d, 'fok', 30), yon: -1 });
      else if (d.dock < 1) {
        var px = 1490 + ((bx + 700) - 1490) * d.dock, py = GY + ((WL - 62 + sal) - GY) * d.dock - Math.sin(Math.PI * d.dock) * 170, sc = 1.5 + (1.1 - 1.5) * d.dock;
        fok(c, px, py, sc, { t: t, hal: 'mutlu', golgesiz: true, yon: -1 });
      } else {
        var bz = d.kazT > 1.5 ? Math.abs(Math.sin(d.kazT * 7)) * 30 : 0;
        fok(c, bx + 700, WL - 62 + sal, 1.1, { t: t, hal: 'mutlu', z: bz + tz(d, 'fok', 24), yon: -1, golgesiz: true });
      }
      // kıyı: sağ duvar önü
      c.save(); c.fillStyle = KON; c.fillRect(XD - 2, GY - 30, 6, 4); c.restore();
    }
  };

  /* ============================================================ 59 — HIZLI ÇARK: küçük çark hızlı, büyük çark yavaş döner; hızlı dönen salıncak uçar */
  var C59 = { cx: 1090, cy: 690, yT: 300, R0: 170, RY: 30, Lc: 250, mN: 14, om: 2.0, mRest: 790, sN: 8, bN: 20, starY: 470 };
  function karGuc(om) { var o2 = om * om; return 1.2 * o2 / (o2 + 5.76); }
  function salinciOnek(d, k) {   // k. salıncağın konumu
    var al = d.al + k * TAU / 3, ph = d.ph, r = C59.R0 + C59.Lc * Math.sin(ph), ca = Math.cos(al), sa = Math.sin(al);
    return { al: al, x: C59.cx + r * ca, y: C59.yT + C59.RY * (r / C59.R0) * sa + C59.Lc * Math.cos(ph), xr: C59.cx + C59.R0 * ca, yr: C59.yT + C59.RY * sa, on: sa >= 0 };
  }
  function koltuk(c, p, k, t, kokpit) {
    var rn = ['#7fd8b4', '#ffd45c', '#ff8a7a'][k], S = 1.25;
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    c.strokeStyle = KON; c.lineWidth = 6; c.beginPath(); c.moveTo(p.xr - 16, p.yr); c.lineTo(p.x - 38 * S, p.y - 6 * S); c.moveTo(p.xr + 16, p.yr); c.lineTo(p.x + 38 * S, p.y - 6 * S); c.stroke();
    c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.stroke();
    if (kokpit) kokpit(c, p.x, p.y);
    c.translate(p.x, p.y); c.scale(S, S);
    c.fillStyle = rn; yuv(c, -48, -4, 96, 52, 18); c.fill(); c.lineWidth = 4.5; c.strokeStyle = KON; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.5)'; yuv(c, -34, 4, 44, 8, 4); c.fill();
    c.fillStyle = '#fff'; yuv(c, -52, -10, 104, 12, 6); c.fill(); c.stroke();
    c.restore();
  }
  function atlikarinca(c, d, t) {
    var cx = C59.cx, yT = C59.yT, i, ps = [0, 1, 2].map(function (k) { return salinciOnek(d, k); });
    var seal = function (c2, x, y) { fok(c2, x, y + 20, 0.95, { t: t, hal: d.kHal, golgesiz: true, kol: null }); };
    // arka koltuklar
    for (i = 0; i < 3; i++) if (!ps[i].on) koltuk(c, ps[i], i, t, i === 0 ? seal : null);
    // direk
    c.save(); c.lineJoin = 'round'; c.fillStyle = '#d9d2f5'; yuv(c, cx - 20, yT, 40, GY - yT, 8); c.fill(); c.lineWidth = 5; c.strokeStyle = KON; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.5)'; yuv(c, cx - 11, yT + 8, 7, GY - yT - 16, 3); c.fill();
    c.fillStyle = '#ff8a7a'; yuv(c, cx - 70, GY - 20, 140, 22, 10); c.fill(); c.stroke();
    c.restore();
    return ps;
  }
  function atlikarincaOn(c, d, t, ps, seal) {
    var cx = C59.cx, yT = C59.yT, i, a, RXc = 218, RYc = 40;
    // çatı: koni + dönen şeritler
    c.save(); c.lineJoin = 'round';
    c.fillStyle = '#fff7e6'; c.beginPath(); c.ellipse(cx, yT, RXc, RYc, 0, 0, TAU); c.fill(); c.lineWidth = 5; c.strokeStyle = KON; c.stroke();
    var peak = yT - 125;
    c.fillStyle = '#ff8a7a'; c.beginPath(); c.moveTo(cx - RXc, yT); c.lineTo(cx, peak); c.lineTo(cx + RXc, yT); c.ellipse(cx, yT, RXc, RYc, 0, 0, Math.PI); c.closePath(); c.fill(); c.stroke();
    c.save(); c.beginPath(); c.moveTo(cx - RXc, yT); c.lineTo(cx, peak); c.lineTo(cx + RXc, yT); c.ellipse(cx, yT, RXc, RYc, 0, 0, Math.PI); c.closePath(); c.clip();
    for (i = 0; i < 8; i++) {
      var a0 = d.al + i * Math.PI / 4, a1 = a0 + Math.PI / 4, k;
      if (i % 2) continue;
      c.fillStyle = '#fff'; c.beginPath(); c.moveTo(cx, peak);
      for (k = 0; k <= 6; k++) { a = a0 + (a1 - a0) * k / 6; c.lineTo(cx + RXc * Math.cos(a), yT + RYc * Math.sin(a)); }
      c.closePath(); c.fill();
    }
    c.restore();
    c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.ellipse(cx - 70, yT - 52, 34, 11, -0.7, 0, TAU); c.fill();
    c.fillStyle = '#ffd45c'; c.beginPath(); c.arc(cx, peak - 4, 15, 0, TAU); c.fill(); c.lineWidth = 4; c.stroke();
    c.restore();
    for (i = 0; i < 3; i++) if (ps[i].on) koltuk(c, ps[i], i, t, i === 0 ? seal : null);
  }
  function altinYildiz(c, x, y, r, t, i) {
    var pu = 0.5 + 0.5 * Math.sin(t * 3 + i * 2);
    var g = c.createRadialGradient(x, y, r * 0.3, x, y, r * 2.4); g.addColorStop(0, 'rgba(255,236,130,' + (0.5 + 0.25 * pu).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,236,130,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 2.4, 0, TAU); c.fill();
    yildiz(c, x, y + Math.sin(t * 2 + i) * 4, r, Math.sin(t * 1.5 + i) * 0.15, '#ffd45c');
  }
  function zl59(d) {
    var L = slotBul(d, 'L');
    return [{ x: d.mx, y: C59.cy, N: C59.mN }, L.tip ? { x: C59.cx, y: C59.cy, N: L.tip === 'kucuk' ? C59.sN : C59.bN, th0: 0.4 } : null];
  }
  LV[59] = {
    N: { kucuk: 8, buyuk: 20 }, tepsi: [['kucuk', 1], ['buyuk', 1]], gerekli: [{ s: 'L', tip: 'kucuk' }],
    yuvalar: function () { return [{ id: 'L', x: C59.cx, y: C59.cy, kabul: ['kucuk', 'buyuk'], r: 78, alR: 70 }]; },
    baslat: function (d) { d.mx = C59.mRest; d.al = 0.6; d.ph = 0.03; d.T = 0; d.got = [0, 0]; d.kHal = 'bekle'; d.omL = 0; d.kt = 0; },
    sifirlaDurum: function (d) { d.al = 0.6; d.ph = 0.03; d.T = 0; d.got = [0, 0]; d.omL = 0; },
    fokYer: function (d) { var p = salinciOnek(d, 0); return { x: p.x, y: p.y + 20, s: 0.95 }; },
    balonYer: function (d) { var cxs = C59.cx + 352; return { tx: C59.cx + 60, ty: 560, bx: 1420, by: 190, bs: 3.0, mx: 1440, my: 200, ms: 1.5, gx: cxs, gy: C59.starY, gr: 210 }; },
    balon: function (c, t) {
      c.scale(1.5, 1.5);
      yildiz(c, 30, -14, 18, 0.2, '#ffd45c', true);
      c.strokeStyle = KON; c.lineWidth = 2.5; c.setLineDash([4, 5]); c.beginPath(); c.moveTo(-32, 8); c.quadraticCurveTo(-4, 6, 20, -8); c.stroke(); c.setLineDash([]);
      c.save(); c.translate(-34, 22); c.scale(0.2, 0.2); fok(c, 0, 0, 1, { golgesiz: true, hal: 'mutlu', t: t }); c.restore();
      kalp(c, -8, -30, 0.45);
    },
    ani: function (d, dt, O) {
      var L = slotBul(d, 'L'), tg = L.tip ? C59.cx - (grR(C59.mN) + grR(L.tip === 'kucuk' ? C59.sN : C59.bN)) : C59.mRest;
      d.mx += (tg - d.mx) * Math.min(1, dt * 5);
      if (d.faz === 'kur' || d.faz === 'hoppala') { d.al += dt * 0.22; d.ph += (0.04 - d.ph) * Math.min(1, dt * 2); }
      d.kHal = d.faz === 'kazandi' ? 'mutlu' : (d.faz === 'calis' ? (d.ph > 0.5 ? 'mutlu' : 'bekle') : (d.faz === 'hoppala' ? 'dusun' : 'bekle'));
      if (d.tp.fok != null && d.t - d.tp.fok < 1.1) d.kHal = 'mutlu';
    },
    calisBasla: function (d) { d.T = 0; d.got = [0, 0]; },
    calis: function (d, dt, O) {
      var L = slotBul(d, 'L'); d.T += dt;
      if (!L.tip) { if (d.ct > 2.0) hop(d, O); return; }
      var zl = zl59(d), a = zincir(zl, d.T, C59.om, 0.3), om = Math.abs(a[1].om), oy = Math.abs(tg0(d)) < 6 ? a[1].om : 0;
      d.omL = oy; d.al += oy * dt;
      d.ph += (karGuc(Math.abs(oy)) - d.ph) * Math.min(1, dt * 2.4);
      ses(O, 'pervane', Math.min(0.3, Math.abs(oy) * 0.08));
      var p = salinciOnek(d, 0), i, sx = [C59.cx + 352, C59.cx - 352];
      if (d.ph > 0.62) for (i = 0; i < 2; i++) { var dd = Math.sqrt((p.x - sx[i]) * (p.x - sx[i]) + (p.y - C59.starY) * (p.y - C59.starY)); if (dd < 88 && !d.got[i]) { d.got[i] = d.t; d.sx = sx[i]; ef(O, 'pirilti', sx[i], C59.starY, { adet: 10 }); ses(O, 'tik', 0.7); kazanOlay(d, O); return; } }
      if (d.ct > 4.8) hop(d, O);
    },
    kazan: function (d, dt, O) {
      var kt = d.kazT, kz = d.kz;
      var om = d.omL * Math.max(0.25, 1 - kt * 0.25);
      d.al += om * dt; d.ph += (karGuc(Math.abs(om)) - d.ph) * Math.min(1, dt * 2);
      if (!kz.a && kt > 0.05) { kz.a = 1; ses(O, 'fok', 0.8); ef(O, 'konfeti', d.sx || C59.cx, C59.starY - 40, { adet: 24 }); ef(O, 'kalp', d.sx || C59.cx, C59.starY - 80, {}); }
      if (!kz.b && kt > 0.9) { kz.b = 1; ef(O, 'havai', C59.cx, 150, { renk: '#ffd45c' }); ses(O, 'zil', 0.6); }
      if (!kz.c && kt > 1.7) { kz.c = 1; ef(O, 'konfeti', C59.cx, 250, { adet: 20 }); ef(O, 'pirilti', C59.cx + 200, 400, { adet: 8 }); }
      kazanBitir(d, O, kt, 3.3);
    },
    ciz: function (d, c, O) {
      var t = d.t, zl = zl59(d), a = zincir(zl, d.T, C59.om, 0.3), L = slotBul(d, 'L'), i;
      var run = d.faz === 'calis' || (d.faz === 'kazandi' && d.kazT < 1.5);
      // yıldızlar
      var sx = [C59.cx + 352, C59.cx - 352];
      for (i = 0; i < 2; i++) { if (!(d.got && d.got[i])) altinYildiz(c, sx[i], C59.starY, 40, t, i); }
      var ps = atlikarinca(c, d, t);
      // L çark yuvası / çarkı
      var tut = d.el;
      if (!L.tip) {
        var vur = false; if (tut) { var dd = Math.sqrt((tut.x - C59.cx) * (tut.x - C59.cx) + (tut.y - C59.cy) * (tut.y - C59.cy)); vur = dd < 260; }
        yuvaCiz(c, C59.cx, C59.cy, 74, t, vur, true);
      }
      // kızak + motor (kutu önce: çark dişleri kutunun üstünde görünsün)
      c.save(); c.lineJoin = 'round'; c.fillStyle = '#d9d2f5'; yuv(c, 640, 806, 520, 20, 8); c.fill(); c.lineWidth = 4.5; c.strokeStyle = KON; c.stroke(); c.restore();
      motorKutu(c, d.mx, C59.cy, C59.mN, t, run, 0);
      if (L.tip) { var pop2 = L.t0 != null ? Math.max(0.001, kolayGeri(Math.min(1, (t - L.t0) / 0.4))) : 1; c.save(); c.translate(C59.cx, C59.cy); c.scale(pop2, pop2); cark(c, 0, 0, L.tip === 'kucuk' ? C59.sN : C59.bN, a[1].th, RENK[L.tip], { om: run && tg0(d) < 6 ? a[1].om : 0 }); c.restore(); }
      cark(c, d.mx, C59.cy, C59.mN, a[0].th, RENK.m, { om: run ? a[0].om : 0 });
      var seal = function (c2, x, y) { fok(c2, x, y + 20, 0.95, { t: t, hal: d.kHal, golgesiz: true }); };
      atlikarincaOn(c, d, t, ps, seal);
      if (!L.tip && d.faz === 'kur' && !tut) oklaCiz(c, C59.cx, C59.cy - 120, t);   // ok, dönen koltukların önünde kalsın
      // L çarkı salıncakların önünde kalsın (ön koltuk geçerken)
    }
  };
  function tg0(d) {   // motorun temas konumuna uzaklığı (kayarken çark dönmesin)
    var L = slotBul(d, 'L'); if (!L.tip) return 999;
    return d.mx - (C59.cx - (grR(C59.mN) + grR(L.tip === 'kucuk' ? C59.sN : C59.bN)));
  }

  /* ============================================================ 60 — BÜYÜK VİNÇ: makara + tam oturan çark = sandık gemiye (hepsi birlikte) */
  var D60 = { PX0: 900, PY: 250, gx: 1290, DR: 52, mN: 14, sN: 8, bN: 16, lN: 14, om: 2.0, deck: 590, shipX0: 330, shipX1: 700, kx: 510, jibY: 84 };
  D60.ly = D60.PY - RG + D60.DR;                               // drum eksen y (ip yatay gelsin)
  D60.sy = D60.ly + grR(D60.lN) + grR(D60.sN);
  D60.my = D60.sy + grR(D60.sN) + grR(D60.mN);
  var C60 = { y0: GY - CH / 2, yTop: 495, yDeck: D60.deck - CH / 2, xEnd: D60.kx + RG };
  function gemi(c, t, calis) {
    var x0 = D60.shipX0, x1 = D60.shipX1, dk = D60.deck, i;
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    // gövde
    c.fillStyle = '#4a67b0'; c.beginPath(); c.moveTo(x0 - 6, dk - 6); c.lineTo(x1 + 8, dk - 6); c.lineTo(x1 + 36, dk + 24); c.lineTo(x1 - 20, dk + 300); c.lineTo(x0 + 30, dk + 300); c.lineTo(x0 - 6, dk + 30); c.closePath(); c.fill(); c.lineWidth = 5; c.strokeStyle = KON; c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x0 - 4, dk + 22); c.lineTo(x1 + 24, dk + 22); c.lineTo(x1 + 30, dk + 44); c.lineTo(x0 - 2, dk + 44); c.closePath(); c.fill(); c.lineWidth = 3.5; c.stroke();
    c.fillStyle = '#ff8a7a'; c.beginPath(); c.moveTo(x0 + 22, dk + 230); c.lineTo(x1 - 14, dk + 230); c.lineTo(x1 - 20, dk + 300); c.lineTo(x0 + 30, dk + 300); c.closePath(); c.fill(); c.stroke();
    for (i = 0; i < 4; i++) { c.fillStyle = '#bdeeff'; c.beginPath(); c.arc(x0 + 62 + i * 88, dk + 100, 20, 0, TAU); c.fill(); c.lineWidth = 4.5; c.strokeStyle = KON; c.stroke(); c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(x0 + 55 + i * 88, dk + 93, 7, 3.5, -0.6, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,0.28)'; yuv(c, x0 + 14, dk + 60, 250, 8, 4); c.fill();
    // köprüüstü + baca
    c.fillStyle = '#fff7e6'; yuv(c, x0 + 14, dk - 118, 92, 114, 14); c.fill(); c.lineWidth = 4.5; c.stroke();
    c.fillStyle = '#ff8a7a'; yuv(c, x0 + 6, dk - 134, 108, 24, 10); c.fill(); c.stroke();
    c.fillStyle = '#bdeeff'; yuv(c, x0 + 26, dk - 98, 30, 28, 7); c.fill(); c.stroke(); yuv(c, x0 + 66, dk - 98, 30, 28, 7); c.fill(); c.stroke();
    c.fillStyle = '#ffd45c'; yuv(c, x0 + 48, dk - 188, 34, 56, 8); c.fill(); c.stroke(); c.fillStyle = '#ff6f8f'; c.fillRect(x0 + 49, dk - 176, 32, 12);
    c.restore();
    for (i = 0; i < 3; i++) {
      var u = ((t * 0.5 + i / 3) % 1), px = x0 + 65 - u * 26, py = dk - 200 - u * 90, pr = 10 + u * 16;
      c.fillStyle = 'rgba(255,255,255,' + (0.85 * (1 - u)).toFixed(3) + ')'; c.strokeStyle = 'rgba(43,74,107,' + (0.4 * (1 - u)).toFixed(3) + ')'; c.lineWidth = 2.5;
      c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fill(); c.stroke();
    }
  }
  function zl60(d) {
    var g = slotBul(d, 'G');
    return [{ x: D60.gx, y: D60.my, N: D60.mN }, g.tip ? { x: D60.gx, y: D60.sy, N: g.tip === 'kucuk' ? D60.sN : D60.bN } : null, { x: D60.gx, y: D60.ly, N: D60.lN, th0: 0.4 }];
  }
  LV[60] = {
    N: { kucuk: 8, buyuk: 16 }, tepsi: [['makara', 1], ['kucuk', 1], ['buyuk', 1]], gerekli: [{ s: 'P', tip: 'makara' }, { s: 'G', tip: 'kucuk' }],
    yuvalar: function () {
      return [
        { id: 'P', x: D60.PX0, y: D60.PY, kabul: ['makara'], r: PR + 10, alR: 100 },
        { id: 'G', x: D60.gx, y: D60.sy, kabul: ['kucuk', 'buyuk'], r: grR(D60.sN) + 10, alR: 70 }
      ];
    },
    baslat: function (d) { d.cy = C60.y0; d.cx = D60.PX0 - RG; d.px = D60.PX0; d.T = 0; d.kayma = 0; d.pth = 0.4; d.jam = 0; d.dock = 0; },
    sifirlaDurum: function (d) { d.cy = C60.y0; d.cx = D60.PX0 - RG; d.px = D60.PX0; d.T = 0; d.kayma = 0; d.jam = 0; d.dock = 0; },
    fokYer: function (d) { return { x: 655, y: D60.deck, s: 1.0 }; },
    balonYer: function (d) { return { tx: 665, ty: D60.deck - 230, bx: 480, by: 245, bs: 2.0, mx: 520, my: 255, ms: 1.0, gx: D60.kx, gy: D60.deck - CH / 2, gr: 240 }; },
    balon: function (c, t) {
      c.scale(1.22, 1.22);
      c.save(); c.translate(-6, 6); c.lineWidth = 3; c.strokeStyle = KON; c.fillStyle = '#4a67b0'; c.beginPath(); c.moveTo(-44, 6); c.lineTo(48, 6); c.lineTo(36, 34); c.lineTo(-30, 34); c.closePath(); c.fill(); c.stroke(); c.restore();
      c.save(); c.translate(-6, 0); c.scale(0.22, 0.22); sandik(c, 0, -10, 164, 150, { capa: true }); c.restore();
      kalp(c, 42, -26, 0.5);
    },
    calisBasla: function (d) { d.T = 0; d.jam = 0; },
    calis: function (d, dt, O) {
      var P = slotBul(d, 'P'), G = slotBul(d, 'G'), m = P.tip === 'makara', g = G.tip;
      if (!g) { d.T += dt; if (d.ct > 2.0) hop(d, O); return; }
      if (g === 'buyuk') { d.T += dt * 0.0; d.jam = Math.sin(d.ct * 42) * 0.07; ses(O, 'tok', 0.12); if (d.ct > 1.8) hop(d, O); return; }
      if (!m) {   // makarasız: ip sandığı sürükleyemez; çarklar zorlanır
        d.T += dt * (0.18 + 0.1 * Math.sin(d.ct * 9)); d.jam = Math.sin(d.ct * 30) * 0.02; if (d.ct > 2.1) hop(d, O); return;
      }
      d.T += dt; var a = zincir(zl60(d), d.T, D60.om, 0.3), v = a[2].om * D60.DR;
      d.cy -= v * dt; d.kayma += -v * dt; d.pth += (v / RG) * dt;
      ses(O, 'bant', 0.22);
      if (d.cy <= C60.yTop) { d.cy = C60.yTop; kazanOlay(d, O); ef(O, 'pirilti', d.cx, d.cy, { adet: 8 }); }
    },
    kazan: function (d, dt, O) {
      var kt = d.kazT, kz = d.kz;
      d.T += dt * Math.max(0, 1 - kt * 0.9);
      // araba (makara) hafifçe sola kayar; sandık gemiye iner
      var u = es((kt - 0.6) / 1.9);
      var pxA = D60.PX0 + (C60.xEnd - D60.PX0) * u, geri = es((kt - 3.5) / 0.9);   // sandık inince araba yana çekilir (fokun/kalbin önünde kalmasın)
      d.px = pxA + (D60.PX0 - pxA) * geri; d.cx = pxA - RG;
      var lag = Math.sin(kt * 4.5) * 7 * Math.sin(Math.PI * Math.min(1, u * 1.2));
      d.cx += lag;
      var dn = es((kt - 2.6) / 0.7); d.cy = C60.yTop + (C60.yDeck - C60.yTop) * dn;
      d.dock = es((kt - 3.3) / 0.5);
      if (!kz.a && kt > 0.55) { kz.a = 1; ses(O, 'tik', 0.5); ef(O, 'kalp', D60.PX0 - RG, C60.yTop - 120, {}); }
      if (!kz.b && kt > 3.3) { kz.b = 1; ses(O, 'plop', 0.7); ef(O, 'toz', D60.kx, D60.deck - 4, { adet: 6 }); ef(O, 'konfeti', D60.kx, D60.deck - 320, { adet: 26 }); }
      if (!kz.c && kt > 3.6) { kz.c = 1; ses(O, 'duduk', 0.8); ses(O, 'fok', 0.8); ef(O, 'kalp', 655, D60.deck - 250, {}); }
      if (!kz.d && kt > 4.4) { kz.d = 1; ef(O, 'havai', 520, 300, { renk: '#ff8a7a' }); ef(O, 'konfeti', 640, D60.deck - 340, { adet: 20 }); ef(O, 'kalp', 600, D60.deck - 280, {}); }
      kazanBitir(d, O, kt, 5.6);
    },
    ciz: function (d, c, O) {
      var t = d.t, zl = zl60(d), a = zincir(zl, d.T, D60.om, 0.3), P = slotBul(d, 'P'), G = slotBul(d, 'G'), m = P.tip === 'makara', run = d.faz === 'calis' || (d.faz === 'kazandi' && d.kazT < 1.5), i;
      var jam = d.jam || 0, tut = d.el;
      suCiz(c, d, t, false, 330, 740);
      gemi(c, t, run);
      // hedef: gemi güvertesinde parlayan sandık yeri
      if (d.faz !== 'kazandi') {
        var pu = 0.5 + 0.5 * Math.sin(t * 3.2);
        c.save(); c.setLineDash([16, 12]); c.lineDashOffset = -t * 10; c.lineWidth = 6; c.strokeStyle = 'rgba(255,140,20,' + (0.45 + 0.35 * pu).toFixed(3) + ')'; c.fillStyle = 'rgba(255,236,150,0.28)';
        yuv(c, D60.kx - CW / 2 - 6, D60.deck - CH - 6, CW + 12, CH + 12, 18); c.fill(); c.stroke(); c.restore();
      }
      suCiz(c, d, t, true, 330, 740);
      // kule + kol + pano
      direk(c, 1510, D60.jibY, GY, 80);
      kolYatay(c, 560, 1550, D60.jibY, 52);
      c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = KON; c.lineWidth = 22; c.beginPath(); c.moveTo(1510, 360); c.lineTo(1380, D60.jibY + 52); c.stroke(); c.strokeStyle = '#ffd45c'; c.lineWidth = 14; c.stroke(); c.restore();
      yuv(c, 1470, GY - 14, 100, 20, 8); c.fillStyle = '#ff8a7a'; c.fill(); c.lineWidth = 4; c.strokeStyle = KON; c.stroke();
      pano(c, 1150, 64, 1430, 652);
      motorKutu(c, D60.gx, D60.my, D60.mN, t, run, 0);
      c.save(); c.translate(D60.gx, D60.my); c.rotate(jam * 0.5); c.translate(-D60.gx, -D60.my); cark(c, D60.gx, D60.my, D60.mN, a[0].th, RENK.m, { om: d.faz === 'calis' && G.tip === 'kucuk' && m ? a[0].om : (d.faz === 'kazandi' ? a[0].om * Math.max(0, 1 - d.kazT * 0.9) : 0) }); c.restore();
      if (!G.tip) {
        var vur = false; if (tut && tut.tip !== 'makara') { var dd = Math.sqrt((tut.x - D60.gx) * (tut.x - D60.gx) + (tut.y - D60.sy) * (tut.y - D60.sy)); vur = dd < 260; }
        yuvaCiz(c, D60.gx, D60.sy, grR(D60.sN) + 10, t, vur, true);
        if (d.faz === 'kur' && !tut && P.tip) oklaCiz(c, D60.gx - 130, D60.sy - 40, t);
      } else {
        var popg = G.t0 != null ? Math.max(0.001, kolayGeri(Math.min(1, (t - G.t0) / 0.4))) : 1, gN = G.tip === 'kucuk' ? D60.sN : D60.bN;
        c.save(); c.translate(D60.gx, D60.sy); c.scale(popg, popg); c.rotate(jam); cark(c, 0, 0, gN, a[1].th, RENK[G.tip], { om: G.tip === 'kucuk' && m && d.faz === 'calis' ? a[1].om : 0 }); c.restore();
      }
      c.save(); c.translate(D60.gx, D60.ly); c.rotate(jam * 0.5); c.translate(-D60.gx, -D60.ly); cark(c, D60.gx, D60.ly, D60.lN, a[2].th, RENK.l, { om: G.tip === 'kucuk' && m && d.faz === 'calis' ? a[2].om : 0 }); tambur(c, D60.gx, D60.ly, D60.DR, a[2].th, 0); c.restore();
      // makara yuvası / makara (iz: kolun altında kayan araba)
      var px = d.px;
      if (!P.tip) {
        var vur2 = false; if (tut && tut.tip === 'makara') { var d2 = Math.sqrt((tut.x - px) * (tut.x - px) + (tut.y - D60.PY) * (tut.y - D60.PY)); vur2 = d2 < 250; }
        c.save(); c.strokeStyle = KON; c.lineWidth = 18; c.lineCap = 'round'; c.beginPath(); c.moveTo(px, D60.jibY + 52); c.lineTo(px, D60.PY - 20); c.stroke(); c.strokeStyle = '#e9eef6'; c.lineWidth = 10; c.stroke(); c.restore();
        yuvaCiz(c, px, D60.PY, PR + 8, t, vur2, true);
        if (d.faz === 'kur' && !tut) oklaCiz(c, px, D60.PY - 150, t);
      } else {
        var popm = P.t0 != null ? Math.max(0.001, kolayGeri(Math.min(1, (t - P.t0) / 0.4))) : 1;
        c.save(); c.translate(px, D60.PY); c.scale(popm, popm); makara(c, 0, 0, PR, d.pth, { kanca: true }); c.restore();
      }
      // sandık
      var cy = d.cy, cx = d.cx, shk = (!m || G.tip !== 'kucuk') && d.faz === 'calis' && G.tip ? Math.sin(t * 36) * 1.4 : 0;
      c.save(); c.fillStyle = 'rgba(43,74,107,0.18)'; if (d.faz !== 'kazandi' || d.kazT < 2.4) { c.beginPath(); c.ellipse(cx, GY + 4, 112, 13, 0, 0, TAU); c.fill(); } c.restore();
      var ac = d.faz === 'kazandi' ? es((d.kazT - 3.5) / 0.5) : 0;
      sandik(c, cx + shk, cy, CW, CH, { capa: true, ac: ac });
      if (d.faz === 'kazandi') {   // kapak açılır, balıklar fokun yanına fırlar
        for (i = 0; i < 3; i++) {
          var uu = (d.kazT - 3.7 - i * 0.16) / 1.1; if (uu < 0 || uu > 1) continue;
          var fx = cx + (655 - 20 + (i - 1) * 34 - cx) * uu, fy = cy - 30 + (D60.deck - 190 - (cy - 30)) * uu - Math.sin(Math.PI * uu) * 170;
          balik(c, fx, fy, 0.72, (uu - 0.5) * 2.2, ['#ff9a3c', '#8fd3f4', '#ffd45c'][i]);
        }
      }
      // ip
      var ty = cy - CH / 2;
      c.save(); if (d.faz === 'kazandi') c.globalAlpha = Math.max(0, 1 - es((d.kazT - 3.5) / 0.9) * 2.5);
      if (m) ipCiz(c, function (g) { g.moveTo(D60.gx, D60.PY - RG); g.lineTo(px, D60.PY - RG); g.arc(px, D60.PY, RG, 1.5 * Math.PI, Math.PI, true); g.lineTo(cx, ty + 4); }, d.kayma);
      else ipCiz(c, function (g) { g.moveTo(D60.gx, D60.ly - D60.DR); g.quadraticCurveTo((D60.gx + cx) / 2, (D60.ly + ty) / 2 + 80 + (d.jam || 0) * 100, cx + 10, ty + 4); }, 0);
      c.restore();
      // fok
      var hal = d.faz === 'kazandi' ? (d.kazT > 3.2 ? 'mutlu' : 'bekle') : (d.faz === 'hoppala' ? 'dusun' : 'bekle');
      if (d.tp.fok != null && t - d.tp.fok < 1.1) hal = 'mutlu';
      var bz = d.kazT > 3.6 && d.faz === 'kazandi' ? Math.abs(Math.sin(d.kazT * 7)) * 30 : 0;
      fok(c, 655, D60.deck, 1.0, { t: t, hal: hal, z: bz + tz(d, 'fok', 24), yon: -1 });
    }
  };

  /* ------------------------------------------------------------ ada */
  function parcaCiz(d, c, tip, x, y) {
    c.save(); c.shadowColor = 'rgba(0,0,0,0.25)'; c.shadowBlur = 12; c.shadowOffsetY = 8;
    if (tip === 'makara') makara(c, x, y - 10, PR * 0.9, 0.4, {});
    else cark(c, x, y - 10, d.lv.N[tip] || 8, 0.4, RENK[tip] || '#ff8a7a');
    c.restore();
  }
  function yanlisYuvalar(d) {
    var g = d.lv.gerekli, out = [];
    d.slots.forEach(function (s) {
      if (!s.tip || s.kilit) return;
      var ok = g.some(function (e) { return e.s === s.id && e.tip === s.tip; });
      if (!ok) out.push(s.id);
    });
    return out;
  }
  var ADA = {
    id: 'makara', sira: 12, ad: 'Makara Limanı', renk: '#3d8fd9',
    ikon: adaIkon,
    arkaPlan: function (ctx, W, H, K, t) { try { arkaCiz(ctx, W, H, K, t); } catch (e) { hata('arkaPlan', e); } },
    bolumler: [
      { adNo: 1, ikon: bolumIkon(56), ad: 'Makara', sesler: { giris: 'makara1_giris', ogret: 'makara1_ogret', ipucu: 'makara1_ipucu', bitis: 'makara1_bitis' }, yerGoster: true, ipucuSonra: 1, dikeyOdak: { x0: 470, x1: 1530 } },
      { adNo: 2, ikon: bolumIkon(57), ad: 'Çarklar', sesler: { giris: 'makara2_giris', ogret: 'makara2_ogret', ipucu: 'makara2_ipucu', bitis: 'makara2_bitis' }, yerGoster: true, ipucuSonra: 1, dikeyOdak: { x0: 440, x1: 1560 } },
      { adNo: 3, ikon: bolumIkon(58), ad: 'Çarklı vapur', sesler: { giris: 'makara3_giris', ogret: 'makara3_ogret', ipucu: 'makara3_ipucu', bitis: 'makara3_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 330, x1: 1720 } },
      { adNo: 4, ikon: bolumIkon(59), ad: 'Hızlı çark', sesler: { giris: 'makara4_giris', ogret: 'makara4_ogret', ipucu: 'makara4_ipucu', bitis: 'makara4_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 650, x1: 1560 } },
      { adNo: 5, ikon: bolumIkon(60), ad: 'Büyük vinç', sesler: { giris: 'makara5_giris', ogret: 'makara5_ogret', ipucu: 'makara5_ipucu', bitis: 'makara5_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 300, x1: 1720 } }
    ],

    baslat: function (adaNo, O) {
      var n = 55 + adaNo, lv = LV[n] || LV[56]; curLv = n;
      var d = { n: n, an: adaNo, lv: lv, t: 0, faz: 'kur', ct: 0, kazT: 0, kz: {}, el: null, tp: {}, slots: [], hn: null, h: null, sev: false, kazVerildi: false };
      try {
        d.slots = lv.yuvalar().map(function (s) { s.tip = null; return s; });
        lv.baslat(d, O);
        O.tepsi(lv.tepsi.map(function (e) { return { tip: 'mk_' + e[0], adet: e[1], ikon: tepsiIkon(e[0], lv.N[e[0]]) }; }));
        O.calistirVar(true); hazirGuncelle(d, O);
        hedefKur(d); d.tp.balon = 0.25;
        ipucuVer(d, O);
      } catch (e) { hata('baslat', e); }
      ADA._d = d;
      return d;
    },

    guncelle: function (d, dt, O) {
      try {
        d.t += dt;
        try { elGuncelle(d, dt, O); } catch (e) { hata('el', e); }
        if (d.h) { d.h.bt += Math.min(dt, 0.1); d.h.kt = d.sev ? d.h.kt + Math.min(dt, 0.1) : 0; }
        if (d.lv.ani) d.lv.ani(d, dt, O);
        if (d.faz === 'calis') { d.ct += dt; d.lv.calis(d, dt, O); }
        else if (d.faz === 'kazandi') { d.kazT += dt; d.lv.kazan(d, dt, O); }
      } catch (e) { hata('guncelle', e); }
    },

    ciz: function (d, c, O) {
      try {
        hedefParla(d, c);
        d.lv.ciz(d, c, O);
        hedefBalon(d, c);
        if (d.el) parcaCiz(d, c, d.el.tip, d.el.x, d.el.y);
      } catch (e) { hata('ciz', e); }
    },

    dokun: function (d, tur, x, y, O) {
      try {
        if (tur === 'bas' || tur === 'surukle') elDurdur(d, O);
        if (tur === 'bas') {
          if (minikTikla(d, O, x, y)) return;
          if (d.faz === 'kur' && parcaAl(d, O, x, y)) return;
          if (fokTikla(d, O, x, y)) return;
        } else if (tur === 'surukle') {
          if (d.el) { d.el.x = x; d.el.y = y; }
        } else if (tur === 'birak') {
          if (d.el) {
            var el = d.el; d.el = null;
            if (d.faz !== 'kur') { try { O.tepsiArtir('mk_' + el.tip); } catch (e) {} return; }
            var s = yuvaBul(d, el.tip, x, y);
            if (s) yerlestir(d, O, s, el.tip); else { try { O.tepsiArtir('mk_' + el.tip); } catch (e) {} ses(O, 'tik', 0.4); hazirGuncelle(d, O); }
          }
        }
      } catch (e) { hata('dokun', e); }
    },

    tepsidenAl: function (d, tip, x, y, O) {
      try {
        var t = String(tip).replace(/^mk_/, '');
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
        if (d.el) { try { O.tepsiArtir('mk_' + d.el.tip); } catch (e) {} d.el = null; }
        d.faz = 'calis'; d.ct = 0;
        if (d.lv.calisBasla) d.lv.calisBasla(d, O);
        ses(O, 'puf', 0.5);
      } catch (e) { hata('calistir', e); }
    },

    sifirla: function (d, O) {
      try {
        if (d.hn) { d.hn.ph = 0; d.hn.idle = 0; d.hn.ilk = false; }
        yanlisYuvalar(d).forEach(function (id) { var s = slotBul(d, id); if (s && s.tip) { try { O.tepsiArtir('mk_' + s.tip); } catch (e) {} s.tip = null; } });
        d.faz = 'kur'; d.el = null; d.sev = false; d.kazVerildi = false; d.ct = 0;
        d.lv.sifirlaDurum(d); degisti(d, O);
        ipucuVer(d, O);
      } catch (e) { hata('sifirla', e); }
    },

    oto: function (d, O) {
      try {
        yanlisYuvalar(d).forEach(function (id) { var s = slotBul(d, id); if (s && s.tip) { try { O.tepsiArtir('mk_' + s.tip); } catch (e) {} s.tip = null; } });
        d.lv.gerekli.forEach(function (e) {
          var s = slotBul(d, e.s);
          if (s && s.tip !== e.tip) { try { O.tepsiAzalt('mk_' + e.tip); } catch (x) {} yerlestir(d, O, s, e.tip); }
        });
        O.calistirBas();
      } catch (e) { hata('oto', e); }
    },

    ipucu: function (d, O) { try { elBaslat(d, O); } catch (e) { hata('ipucu', e); } },

    temizle: function (d, O) { }
  };
  global.ADALAR = global.ADALAR || [];
  global.ADALAR.push(ADA);
  global.ADA_MAKARA = ADA;
})(window);
