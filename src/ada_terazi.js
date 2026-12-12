/* Feza'nın Keşif Treni — Terazi Çarşısı (sira 2, bölüm 6–10). Sahip: ada_terazi. Sözleşme: SPEC.md §3
   Kural: ağır ve hafif, denge.  1) iki kefeyi eşitle  2) filin karşısına kaç tavşan  3) tahterevalli (kısa kol/uzun kol)
   4) kule diz (geniş taban altta)  5) farklı eşyalarla denge.
   Terazi: pimli kol (Matter gövdesi), kefeler kolun uçlarından sarkar; üstündeki eşyaların ağırlığı kola gerçek tork verir. */
(function (global) {
  'use strict';
  var MF = global.MF, ADALAR = global.ADALAR;
  var KONTUR = '#2b4a6b';
  var P = { mercan: '#ff8a7a', nane: '#7fd8b4', gunes: '#ffd45c', lavanta: '#b9a6ff', gok: '#8fd3f4', krem: '#fff7e6' };
  var YER = 860;                         // zemin yüzü (sahne y)
  var TWO_PI = Math.PI * 2;

  function guv(kaynak, fn) { try { return fn(); } catch (e) { MF && MF.hata && MF.hata('ada_terazi ' + kaynak, e); } }
  function hiz(b) { var v = b.velocity; return Math.sqrt(v.x * v.x + v.y * v.y); }
  function dikdortgenYol(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function kontur(c, lw) { c.lineWidth = lw || 4; c.strokeStyle = KONTUR; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
  function elips(c, x, y, rx, ry, rot, dolgu, lw) {
    c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TWO_PI);
    if (dolgu) { c.fillStyle = dolgu; c.fill(); } if (lw !== 0) kontur(c, lw || 4);
  }
  function parla(c, x, y, rx, ry, rot, a) { c.save(); c.globalAlpha = a == null ? 0.5 : a; elips(c, x, y, rx, ry, rot, '#fff', 0); c.restore(); }
  function gradDaire(c, r, a, b) {
    var g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r * 1.1); g.addColorStop(0, a); g.addColorStop(1, b); return g;
  }
  function yaprak(c, x, y, s, rot) { c.save(); c.translate(x, y); c.rotate(rot); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(s * 0.5, -s * 0.7, s, 0); c.quadraticCurveTo(s * 0.5, s * 0.5, 0, 0); c.fillStyle = '#7fd8b4'; c.fill(); kontur(c, 3.5); c.restore(); }

  /* ---------- Eşya çizimleri (merkez 0,0) — açık hava, plastik oyuncak dili ---------- */
  function sekil(c, yol, renk, b, lw) {          // dolgu + tek yumuşak iç gölge + büyük beyaz parlama + lacivert kontur
    c.beginPath(); yol(c); c.fillStyle = renk; c.fill();
    c.save(); c.clip();
    var g = c.createLinearGradient(b[0] + b[2] * 0.2, b[1], b[0] + b[2] * 0.6, b[1] + b[3]);
    g.addColorStop(0, 'rgba(255,255,255,0.10)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(43,74,107,0.22)');
    c.fillStyle = g; c.fillRect(b[0] - 3, b[1] - 3, b[2] + 6, b[3] + 6);
    var m = Math.min(b[2], b[3]);
    if (m > 12) {
      c.fillStyle = 'rgba(255,255,255,0.8)';
      var pr = Math.max(4, Math.min(b[2] * 0.2, m * 0.3)), py = b[1] + Math.min(b[3] * 0.28, m * 0.34 + 2);
      c.beginPath(); c.ellipse(b[0] + b[2] * 0.27, py, pr, Math.max(2.5, m * 0.15), -0.6, 0, TWO_PI); c.fill();
      c.beginPath(); c.arc(b[0] + b[2] * 0.27 + pr * 1.25, py + m * 0.1, Math.max(1.5, m * 0.05), 0, TWO_PI); c.fill();
    }
    c.restore();
    c.beginPath(); yol(c); kontur(c, lw || 4.5);
  }
  function elipsYol(x, y, rx, ry) { return function (c) { c.ellipse(x, y, rx, ry, 0, 0, TWO_PI); }; }
  function gozler(c, r, dy, ay) {
    [-1, 1].forEach(function (s) {
      elips(c, s * r * ay, dy, r * 0.11, r * 0.14, 0, KONTUR, 0); parla(c, s * r * ay - 2, dy - r * 0.07, r * 0.045, r * 0.05, 0, 0.95);
      elips(c, s * r * (ay + 0.2), dy + r * 0.3, r * 0.16, r * 0.1, 0, 'rgba(255,138,122,0.6)', 0);
    });
  }
  function cizElma(c, d) {
    var r = d.r;
    c.beginPath(); c.moveTo(0, -r * 0.55); c.quadraticCurveTo(2, -r * 0.95, 8, -r * 1.08); c.lineWidth = 8; c.strokeStyle = KONTUR; c.lineCap = 'round'; c.stroke();
    sekil(c, elipsYol(0, 3, r, r * 0.94), P.mercan, [-r, 3 - r * 0.94, 2 * r, r * 1.88], 4.5);
    yaprak(c, 5, -r * 0.9, r * 0.62, -0.5);
  }
  function cizPortakal(c, d) {
    var r = d.r; sekil(c, elipsYol(0, 0, r, r), '#ffa94d', [-r, -r, 2 * r, 2 * r], 4.5);
    c.fillStyle = 'rgba(255,255,255,0.3)'; [[0.3, 0.2], [0.05, 0.5], [0.5, -0.1], [-0.1, 0.1]].forEach(function (p) { c.beginPath(); c.arc(p[0] * r, p[1] * r, 2.2, 0, TWO_PI); c.fill(); });
    yaprak(c, 1, -r * 0.92, r * 0.55, -0.7);
  }
  function cizKabak(c, d) {
    var r = d.r, rx = r * 1.12, ry = r * 0.9;
    sekil(c, elipsYol(0, 4, rx, ry), '#ffc24d', [-rx, 4 - ry, 2 * rx, 2 * ry], 4.5);
    c.strokeStyle = '#e48a1c'; c.lineWidth = 4.5; c.lineCap = 'round';      // tek dolgu + 2 net dilim çizgisi (saydam halka yok)
    [-1, 1].forEach(function (k) { c.beginPath(); c.moveTo(k * rx * 0.36, 4 - ry * 0.9); c.quadraticCurveTo(k * rx * 0.74, 4, k * rx * 0.36, 4 + ry * 0.9); c.stroke(); });
    sekil(c, function (c) { dikdortgenYol(c, -7, -ry * 1.28, 14, 22, 5); }, P.nane, [-7, -ry * 1.28, 14, 22], 3.5);
  }
  function cizKarpuz(c, d) {
    var r = d.r; c.beginPath(); c.arc(0, 0, r, 0, TWO_PI); c.fillStyle = P.nane; c.fill();
    c.save(); c.clip(); c.strokeStyle = '#3fb98a'; c.lineWidth = r * 0.15; c.lineCap = 'round';
    for (var i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * r * 0.3, -r); c.quadraticCurveTo(i * r * 0.55, 0, i * r * 0.3, r); c.stroke(); }
    var g = c.createLinearGradient(-r * 0.3, -r, r * 0.5, r); g.addColorStop(0, 'rgba(255,255,255,0.12)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(43,74,107,0.22)'); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r);
    c.restore(); c.beginPath(); c.arc(0, 0, r, 0, TWO_PI); kontur(c, 5);
    parla(c, -r * 0.4, -r * 0.42, r * 0.22, r * 0.12, -0.7, 0.85); parla(c, -r * 0.14, -r * 0.62, r * 0.05, r * 0.05, 0, 0.8);
    sekil(c, function (c) { dikdortgenYol(c, -5, -r * 1.2, 10, 18, 4); }, P.gunes, [-5, -r * 1.2, 10, 18], 3.5);
  }
  function cizTavsan(c, d) {
    var r = d.r;
    [-1, 1].forEach(function (s) {
      c.save(); c.translate(s * r * 0.42, -r * 1.3); c.rotate(s * 0.14);
      sekil(c, elipsYol(0, 0, r * 0.27, r * 0.78), '#ffffff', [-r * 0.27, -r * 0.78, r * 0.54, r * 1.56], 4);
      elips(c, 0, r * 0.05, r * 0.13, r * 0.52, 0, '#ffc2cc', 0); c.restore();
    });
    sekil(c, elipsYol(0, 0, r, r * 0.96), '#ffffff', [-r, -r * 0.96, 2 * r, r * 1.92], 4.5);
    gozler(c, r, -r * 0.1, 0.4);
    elips(c, 0, r * 0.14, r * 0.12, r * 0.09, 0, P.mercan, 2.5);
    c.beginPath(); c.moveTo(0, r * 0.22); c.lineTo(0, r * 0.32); c.moveTo(-r * 0.16, r * 0.4); c.quadraticCurveTo(0, r * 0.28, r * 0.16, r * 0.4); c.lineWidth = 2.8; c.strokeStyle = KONTUR; c.stroke();
  }
  function cizFil(c, d) {
    var r = d.r, mavi = '#bcb0f5';
    [-1, 1].forEach(function (s) {
      c.save(); c.translate(s * r * 0.98, -r * 0.1); c.rotate(s * 0.2);
      sekil(c, elipsYol(0, 0, r * 0.55, r * 0.68), '#a69ae8', [-r * 0.55, -r * 0.68, r * 1.1, r * 1.36], 4.5);
      elips(c, 0, 0, r * 0.32, r * 0.46, 0, '#ffc2cc', 0); c.restore();
    });
    sekil(c, elipsYol(0, 0, r, r * 0.96), mavi, [-r, -r * 0.96, 2 * r, r * 1.92], 5);
    c.lineCap = 'round'; c.beginPath(); c.moveTo(0, r * 0.18); c.bezierCurveTo(r * 0.02, r * 0.7, -r * 0.3, r * 1.0, -r * 0.12, r * 1.12);
    c.lineWidth = r * 0.34; c.strokeStyle = KONTUR; c.stroke(); c.lineWidth = r * 0.34 - 9; c.strokeStyle = mavi; c.stroke();
    gozler(c, r, -r * 0.2, 0.36);
    [-1, 1].forEach(function (s) {
      c.beginPath(); c.moveTo(s * r * 0.22, r * 0.42); c.lineTo(s * r * 0.3, r * 0.72); c.lineTo(s * r * 0.1, r * 0.62); c.closePath(); c.fillStyle = P.krem; c.fill(); kontur(c, 3);
    });
  }
  function cizCuval(c, d) {
    var w = d.gw, h = d.gh;
    sekil(c, function (c) {
      c.moveTo(-w * 0.28, -h * 0.5); c.quadraticCurveTo(-w * 0.55, -h * 0.1, -w * 0.5, h * 0.3); c.quadraticCurveTo(-w * 0.48, h * 0.5, -w * 0.3, h * 0.5);
      c.lineTo(w * 0.3, h * 0.5); c.quadraticCurveTo(w * 0.48, h * 0.5, w * 0.5, h * 0.3); c.quadraticCurveTo(w * 0.55, -h * 0.1, w * 0.28, -h * 0.5); c.closePath();
    }, '#ffe08a', [-w * 0.5, -h * 0.5, w, h], 4.5);
    sekil(c, elipsYol(0, -h * 0.4, w * 0.3, h * 0.1), P.mercan, [-w * 0.3, -h * 0.5, w * 0.6, h * 0.2], 4);
    elips(c, 0, h * 0.1, w * 0.19, h * 0.17, 0, P.gok, 3.5); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, h * 0.1, w * 0.05, 0, TWO_PI); c.fill();
  }
  function cizSandik(c, d) {
    var w = d.gw, h = d.gh, x = -w / 2, y = -h / 2;
    sekil(c, function (c) { dikdortgenYol(c, x, y, w, h, 18); }, P.gunes, [x, y, w, h], 5);
    c.save(); dikdortgenYol(c, x, y, w, h, 18); c.clip();
    c.lineCap = 'round'; [[x + w / 2 - 11, y, 22, h], [x, y + h / 2 - 11, w, 22]].forEach(function (q) { c.fillStyle = P.mercan; c.fillRect(q[0], q[1], q[2], q[3]); });
    c.strokeStyle = 'rgba(43,74,107,0.55)'; c.lineWidth = 3; c.strokeRect(x + w / 2 - 11, y, 22, h); c.strokeRect(x, y + h / 2 - 11, w, 22); c.restore();
    c.beginPath(); for (var k = 0; k < 10; k++) { var ra = k % 2 ? 11 : 25, an = -Math.PI / 2 + k * Math.PI / 5; c.lineTo(Math.cos(an) * ra, Math.sin(an) * ra); } c.closePath();
    c.fillStyle = '#ffffff'; c.fill(); kontur(c, 3.5);
    dikdortgenYol(c, x, y, w, h, 18); kontur(c, 5);
    [[x + 14, y + 14], [x + w - 14, y + 14], [x + 14, y + h - 14], [x + w - 14, y + h - 14]].forEach(function (p) { elips(c, p[0], p[1], 5.5, 5.5, 0, '#fff', 3); });
  }
  function cizBlok(c, d) {
    var w = d.gw, h = d.gh, x = -w / 2, y = -h / 2;
    sekil(c, function (c) { dikdortgenYol(c, x, y, w, h, 16); }, d.renk, [x, y, w, h], 5);
    c.fillStyle = 'rgba(255,255,255,0.35)';
    var n = Math.max(1, Math.round(w / 64)); for (var i = 0; i < n; i++) { c.beginPath(); c.ellipse(x + w * (i + 0.5) / n, y + h - 15, 11, 6, 0, 0, TWO_PI); c.fill(); }
    var fy = y + h * 0.36; [-1, 1].forEach(function (sg) { elips(c, sg * 15, fy, 5, 6.5, 0, KONTUR, 0); elips(c, sg * 15 - 1.5, fy - 2, 1.8, 1.8, 0, '#fff', 0); });
    c.beginPath(); c.moveTo(-8, fy + 9); c.quadraticCurveTo(0, fy + 16, 8, fy + 9); c.lineWidth = 3; c.strokeStyle = KONTUR; c.stroke();
  }

  var T = {
    tz_elma:    { ag: 1, sekil: 'daire', r: 44, ex: 65, ey: 71, ciz: cizElma },
    tz_portakal:{ ag: 2, sekil: 'daire', r: 48, ex: 64, ey: 70, ciz: cizPortakal },
    tz_kabak:   { ag: 3, sekil: 'daire', r: 52, ex: 73, ey: 78, ciz: cizKabak },
    tz_karpuz:  { ag: 5, sekil: 'daire', r: 58, ex: 71, ey: 78, ciz: cizKarpuz },
    tz_tavsan:  { ag: 1, sekil: 'daire', r: 33, ex: 46, ey: 80, ciz: cizTavsan },
    tz_fil:     { ag: 6, sekil: 'daire', r: 70, ex: 121, ey: 108, ciz: cizFil },
    tz_cuval:   { ag: 4, sekil: 'kutu', gw: 112, gh: 84, ex: 70, ey: 56, ciz: cizCuval },
    tz_sandik:  { ag: 7, sekil: 'kutu', gw: 118, gh: 106, ex: 70, ey: 66, ciz: cizSandik },
    tz_b1: { ag: 0, sekil: 'kutu', gw: 300, gh: 72, ex: 160, ey: 44, ciz: cizBlok, renk: '#ff8a7a' },
    tz_b2: { ag: 0, sekil: 'kutu', gw: 230, gh: 72, ex: 125, ey: 44, ciz: cizBlok, renk: '#ffd45c' },
    tz_b3: { ag: 0, sekil: 'kutu', gw: 160, gh: 72, ex: 90, ey: 44, ciz: cizBlok, renk: '#7fd8b4' },
    tz_b4: { ag: 0, sekil: 'kutu', gw: 100, gh: 124, ex: 60, ey: 72, ciz: cizBlok, renk: '#8fd3f4' }
  };

  var SPR = {};
  function sprite(tip) {
    if (SPR[tip]) return SPR[tip];
    var d = T[tip], S = 2, c = document.createElement('canvas'); c.width = Math.ceil(d.ex * 2 * S); c.height = Math.ceil(d.ey * 2 * S);
    var x = c.getContext('2d'); x.scale(S, S); x.translate(d.ex, d.ey); d.ciz(x, d);
    return (SPR[tip] = { c: c, ex: d.ex, ey: d.ey });
  }
  function cizEsya(ctx, tip, x, y, a, s) {
    var p = sprite(tip); ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); if (s && s !== 1) ctx.scale(s, s);
    ctx.drawImage(p.c, -p.ex, -p.ey, p.ex * 2, p.ey * 2); ctx.restore();
  }
  // simgenin gerçek (saydam olmayan) kutusu: önbellekli, bir kez ölçülür
  var BBOX = {};
  function gorunenKutu(tip) {
    if (BBOX[tip]) return BBOX[tip];
    var p = sprite(tip), w = p.c.width, h = p.c.height, k = 2, r = { x0: 0, y0: 0, x1: w / k, y1: h / k };
    try {
      var im = p.c.getContext('2d').getImageData(0, 0, w, h).data, x0 = w, y0 = h, x1 = 0, y1 = 0, x, y;
      for (y = 0; y < h; y += 2) for (x = 0; x < w; x += 2) if (im[(y * w + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 > x0) r = { x0: x0 / k, y0: y0 / k, x1: x1 / k, y1: y1 / k };
    } catch (e) { MF.hata && MF.hata('terazi.bbox', e); }
    return (BBOX[tip] = r);
  }
  // blok simgesi: genişlik farkı görünsün (en büyük tam yuva, en küçük yine büyük), tepedeki uzun blok boyuna dolsun
  var BLOK_IKON = { tz_b1: 1.9, tz_b2: 1.6, tz_b3: 1.3, tz_b4: 1.1 };   // b1-b3: genişlik (yuva yarıçapı katı), b4: boy
  var BLOK_CANLI = { tz_b1: '#ff5a48', tz_b2: '#ffc61f', tz_b3: '#27c98a', tz_b4: '#33b1ee' };   // tepside tam opak, doygun renk
  function blokIkon(ctx, r, tip) {
    var d = T[tip], ar = d.gw / d.gh, w, h;
    if (tip === 'tz_b4') { h = r * 1.1; w = h * ar; } else { w = r * BLOK_IKON[tip]; h = w / ar; }
    h = Math.max(h, r * 0.5); var x = -w / 2, y = -h / 2, lw = Math.max(4, r * 0.06);
    ctx.save();
    dikdortgenYol(ctx, x, y, w, h, Math.min(h * 0.3, 14)); ctx.fillStyle = BLOK_CANLI[tip]; ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fillRect(x, y, w, h * 0.38); ctx.restore();
    dikdortgenYol(ctx, x, y, w, h, Math.min(h * 0.3, 14)); kontur(ctx, lw);
    var fs = Math.min(h * 0.62, r * 0.5, w * 0.8) / 22, fy = -7 * fs;
    [-1, 1].forEach(function (sg) { elips(ctx, sg * 15 * fs, fy, 5 * fs, 6.5 * fs, 0, KONTUR, 0); elips(ctx, sg * 15 * fs - 1.5 * fs, fy - 2 * fs, 1.8 * fs, 1.8 * fs, 0, '#fff', 0); });
    ctx.beginPath(); ctx.moveTo(-8 * fs, fy + 9 * fs); ctx.quadraticCurveTo(0, fy + 16 * fs, 8 * fs, fy + 9 * fs); ctx.lineWidth = Math.max(2.5, 3 * fs); ctx.strokeStyle = KONTUR; ctx.lineCap = 'round'; ctx.stroke();
    ctx.restore();
  }
  function ikonCiz(tip) {
    return function (ctx, r) {
      if (BLOK_IKON[tip]) { blokIkon(ctx, r, tip); return; }
      var d = T[tip], p = sprite(tip), bb = gorunenKutu(tip), bw = bb.x1 - bb.x0, bh = bb.y1 - bb.y0, s;
      s = (r * 1.62) / Math.max(bw, bh);
      var cx = (bb.x0 + bb.x1) / 2 - p.ex, cy = (bb.y0 + bb.y1) / 2 - p.ey;   // görünen kutuyu yuvanın ortasına al
      ctx.save(); ctx.translate(-cx * s, -cy * s); cizEsya(ctx, tip, 0, 0, 0, s); ctx.restore();
    };
  }
  // elde tutulan eşya, öteki eşyalardan geçer (parmakla sürüklerken yığını fırlatmasın); zemin/kefe/tahta ile çarpışır
  function elTut(d, O) {
    var tut = O.tutulan, i, b;
    for (i = 0; i < d.esya.length; i++) { b = d.esya[i]; b.collisionFilter.mask = (d.kind === 4 && b === tut) ? 0 : (b === tut || b === d.snap) ? 1 : 0xFFFFFFFF; }   // kule: eldeki blok masanın köşesine takılıp devrilmesin
    if (d.cuval) d.cuval.collisionFilter.mask = d.cuval === tut ? 1 : 0xFFFFFFFF;
  }
  function esyaAg(b) { return b.tzAg || 0; }
  // kefeye bırakılan eşya, kefenin içindeki ilk boş yere kayar: eşyalar yan yana dizilir, üst üste yığılmaz (6 tavşan, 3 elma düzgün sığar)
  function yarimGen(b) { var q = T[b.tz]; return q.sekil === 'daire' ? q.r : q.gw / 2; }
  function clampN(v, a, c) { return v < a ? a : v > c ? c : v; }
  function slotAta(d, b) {
    var R = d.rig; if (!R || !b || !T[b.tz]) return;
    var kk = -1, k, i;
    for (i = 0; i < 2; i++) { var f = R.kefe[i]; if (Math.abs(b.position.x - f.x) < KEFE_W / 2 + 10 && b.position.y < f.y + 40 && b.position.y > f.y - 340) { kk = i; k = f; break; } }
    if (kk < 0) { b.tzSlot = null; return; }
    var hw = yarimGen(b), ic = KEFE_W / 2 - 17, lo = -ic + hw, hi = ic - hw, dolu = [];
    d.esya.forEach(function (o) {
      if (o === b || o.tzKefe !== kk) return;
      if (o.position.y + o.tzY > k.y - 10 - 14) dolu.push([o.position.x - k.x, yarimGen(o)]);   // yalnız kefe tabanındaki sıra
    });
    var dx0 = clampN(b.position.x - k.x, lo, hi), best = null, step;
    for (step = 0; step <= 460; step += 4) {
      var cand = [dx0 + step, dx0 - step];
      for (i = 0; i < 2; i++) {
        var c = cand[i]; if (c < lo - 0.01 || c > hi + 0.01) continue;
        if (dolu.every(function (q) { return Math.abs(c - q[0]) >= hw + q[1] + 1.5; })) { best = c; break; }
      }
      if (best != null) break;
    }
    b.tzSlot = best == null ? null : { kk: kk, dx: best, t: 1.1 };
  }
  function slotYurut(d, O, dt, tut) {
    d.esya.forEach(function (b) {
      var sl = b.tzSlot; if (!sl) return;
      if (b === tut) { b.tzSlot = null; return; }
      var f = d.rig.kefe[sl.kk], tx = f.x + sl.dx, dx = tx - b.position.x;
      sl.t -= dt;
      if (Math.abs(dx) < 1.2 || sl.t <= 0) { b.tzSlot = null; O.M.Body.setVelocity(b, { x: 0, y: b.velocity.y }); return; }
      O.M.Body.setPosition(b, { x: b.position.x + dx * Math.min(1, dt * 9), y: b.position.y });
      O.M.Body.setVelocity(b, { x: 0, y: b.velocity.y });
    });
  }

  function esyaYap(O, tip, x, y, opt) {
    var Mt = O.M, d = T[tip], b;
    var o = { friction: 0.9, frictionStatic: 1.2, restitution: 0.02, frictionAir: 0.012, slop: 0.04, label: 'tz' };
    if (d.sekil === 'daire') b = Mt.Bodies.circle(x, y, d.r, o); else b = Mt.Bodies.rectangle(x, y, d.gw, d.gh, o);
    if (opt && opt.kutle) Mt.Body.setMass(b, opt.kutle); else Mt.Body.setMass(b, d.ag ? 1 + d.ag * 0.4 : 3);
    if (tip === 'tz_tavsan' || tip === 'tz_fil') Mt.Body.setInertia(b, Infinity);   // hayvanlar yüzü yukarı, dik kalır (yuvarlanıp yan yatmaz)
    b.collisionFilter.category = 2; b.tz = tip; b.tzAg = d.ag; b.tzTepsi = !!(opt && opt.tepsi); b.tzY = d.sekil === 'daire' ? d.r : d.gh / 2;
    return b;
  }

  /* ---------- Arka plan: açık havada pastel oyuncak çarşı ---------- */
  var BG = { c: null, key: '' };
  /* ---------- Dokun-sevin sürprizleri + kazanma kutlaması (yalnız görsel/ses; fiziğe dokunmaz) ---------- */
  var PER = 340, NOW = 0, SUR = null;
  function surSifirla(adaNo) { SUR = { fener: {}, bayrak: null, meyve: {}, hay: {}, win: null, adaNo: adaNo || 0 }; }
  surSifirla(0);
  function hopU(u, sure) { return (u > 0 && u < sure) ? Math.sin(u / sure * Math.PI) : 0; }
  function winU() { return (SUR.win && NOW - SUR.win.t0 < 5.5) ? NOW - SUR.win.t0 : null; }
  var KSP = {};
  function onSpr(key, x0, y0, w, h, fn) {   // duran parça: bir kez çiz, sonra drawImage
    var e = KSP[key]; if (e) return e;
    var S = 2, c = document.createElement('canvas'); c.width = Math.ceil(w * S); c.height = Math.ceil(h * S);
    var x = c.getContext('2d'); x.scale(S, S); x.translate(-x0, -y0); fn(x);
    return (KSP[key] = { c: c, x0: x0, y0: y0, w: w, h: h });
  }
  function meyveSpr(col) {
    return onSpr('m' + col, -28, -28, 56, 56, function (c) {
      c.beginPath(); c.ellipse(0, 0, 22, 22, 0, 0, TWO_PI); c.fillStyle = col; c.fill(); kontur(c, 3); parla(c, -7, -8, 5, 8, 0.6, 0.6);
    });
  }
  function meyveler(ctx, x0, x1) {
    var cols = ['#ff8a7a', '#ffc93c', '#7fd8b4', '#ff8a7a', '#ffd45c'], wu = winU();
    for (var ix = Math.floor((x0 - 25) / PER) - 1; ix <= Math.ceil(x1 / PER) + 1; ix++) {
      var ox = ix * PER + 25, tm = SUR.meyve[ix];
      for (var row = 0; row < 3; row++) for (var k = 0; k < 6 - row * 2; k++) {
        var fx = ox + 40 + row * 38 + k * 38, fy = YER - 134 - row * 26, dl = (k + row) * 0.07, h = 0;
        if (tm != null) h = hopU(NOW - tm - dl, 0.65);
        if (wu != null && wu > dl) h = Math.max(h, hopU(((wu - dl) % 1.3), 0.65));
        var ms = meyveSpr(cols[(((k + row + ix + 50) % 5) + 5) % 5]), sx = (22 - h * 1.5) / 22, sy = (22 + h * 2.5) / 22;
        ctx.drawImage(ms.c, fx + ms.x0 * sx, fy - h * 64 + ms.y0 * sy, ms.w * sx, ms.h * sy);
      }
    }
  }
  function bayrakSpr(col) {
    return onSpr('b' + col, -4, -4, 38, 42, function (c) {
      c.beginPath(); c.moveTo(0, 0); c.lineTo(30, 0); c.lineTo(15, 34); c.closePath(); c.fillStyle = col; c.fill(); kontur(c, 2.8);
    });
  }
  function bayraklar(ctx, t, x0, x1) {
    var bf = ['#ff8a7a', '#ffd45c', '#7fd8b4', '#8fd3f4', '#b9a6ff'], by = SUR.bayrak, bu = by ? NOW - by.t0 : 99;
    for (var ls = 0; ls < 2; ls++) {
      var yb = 52 + ls * 48, fi = 0;
      for (var fp = Math.floor(x0 / 52) * 52; fp < x1; fp += 52, fi++) {
        var fy2 = yb + Math.sin((fp + ls * 130) / 190) * 18 + 10, amp = 0.07;
        if (bu < 3.5) amp += 0.55 * Math.exp(-Math.abs(fp - by.x) / 320) * Math.exp(-bu * 1.1);
        var wu = winU(); if (wu != null) amp += 0.16;
        var ang = Math.sin(t * 2.3 + fp * 0.045 + ls) * amp;
        ctx.save(); ctx.translate(fp + 15, fy2); ctx.rotate(ang); ctx.translate(-15, 0);
        var bs = bayrakSpr(bf[(fi + ls * 2) % 5]); ctx.drawImage(bs.c, bs.x0, bs.y0, bs.w, bs.h); ctx.restore();
      }
    }
  }
  function hayTur(ix) {
    var m = (ix - 1) / 3; if (m !== Math.floor(m)) return null;
    var tek = ((m % 2) + 2) % 2 === 1;
    return { tur: tek ? (SUR.adaNo === 2 ? 'kedi2' : 'tavsan') : 'kedi', x: ix * PER + 25 + (tek ? 64 : 272), y: YER - 124 };
  }
  function hayvanlar(ctx, x0, x1) {
    for (var ix = Math.floor((x0 - 25) / PER) - 1; ix <= Math.ceil(x1 / PER) + 1; ix++) { var h = hayTur(ix); if (h) hayvanCiz(ctx, h.tur, h.x, h.y, ix); }
  }
  function hayvanCiz(ctx, tur, x, yb, ix, ov) {
    var tm = SUR.hay[ix], u = tm != null ? NOW - tm : 99, wu = winU(), ph = ix * 1.3, zip = 0, mutlu = false;
    if (wu != null) { zip = Math.abs(Math.sin(wu * 5.5 + ph * 0.3)) * 30; mutlu = true; }
    else if (u < 1.8) { zip = hopU(u, 0.5) * 18; mutlu = true; }
    if (!ov && !mutlu && zip === 0) {   // sakin hâl: nefes/kuyruk/göz kırpma adımlandırılmış önbellek çizimi
      var qn = Math.round((Math.sin(NOW * 2 + ph) + 1) * 1.5), qb = (NOW + ph) % 4.3 < 0.12 ? 1 : 0, qt = Math.round((Math.sin(NOW * 2.4 + ph) + 1) * 6);
      var hs = onSpr('h' + tur + qn + qb + qt, -80, -175, 160, 195, function (c) { c.translate(0, 0); hayvanCiz(c, tur, 0, 0, 0, { nef: qn / 1.5 - 1, blink: qb, tw: (qt / 6 - 1) * 8 }); });
      ctx.drawImage(hs.c, x + hs.x0, yb + hs.y0, hs.w, hs.h); return;
    }
    var nef = ov ? ov.nef : Math.sin(NOW * 2 + ph), tav = tur === 'tavsan', kc = tur === 'kedi' ? '#ffb36b' : tur === 'kedi2' ? '#c9c4d9' : '#ffffff';
    ctx.save(); ctx.translate(x, yb - zip); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.fillStyle = 'rgba(43,74,107,0.18)'; ctx.beginPath(); ctx.ellipse(0, 4 + zip, 34 - zip * 0.3, 8, 0, 0, TWO_PI); ctx.fill();
    if (tav) elips(ctx, 30, -14, 11, 11, 0, '#ffffff', 3.5);
    else {
      var tw = ov ? ov.tw : Math.sin(NOW * (mutlu ? 9 : 2.4) + ph) * (mutlu ? 16 : 8);
      ctx.beginPath(); ctx.moveTo(24, -14); ctx.quadraticCurveTo(58, -18, 52 + tw, -58); ctx.lineWidth = 17; ctx.strokeStyle = KONTUR; ctx.stroke();
      ctx.lineWidth = 10; ctx.strokeStyle = kc; ctx.stroke();
    }
    ctx.save(); ctx.translate(26, -50); ctx.rotate(-0.25); elips(ctx, 0, 16, 8, 19, 0, kc, 3.5); ctx.restore();
    elips(ctx, 0, -30, 31, 30 + nef * 0.6, 0, kc, 4); elips(ctx, 0, -24, 17, 19, 0, 'rgba(255,247,230,0.9)', 0);
    elips(ctx, -14, -4, 13, 8, 0, kc, 3.5); elips(ctx, 14, -4, 13, 8, 0, kc, 3.5);
    ctx.save(); ctx.translate(-26, -50); ctx.rotate(mutlu ? 2.1 + Math.sin(NOW * 14 + ph) * 0.4 : 0.25); elips(ctx, 0, 16, 8, 19, 0, kc, 3.5); ctx.restore();
    var hy = -76 + nef * 0.4, ew = Math.sin(NOW * 12 + ph) * (mutlu ? 0.12 : 0);
    if (tav) {
      [-1, 1].forEach(function (sg) { ctx.save(); ctx.translate(sg * 13, hy - 20); ctx.rotate(sg * 0.1 + ew * sg); elips(ctx, 0, -28, 9, 29, 0, kc, 3.5); elips(ctx, 0, -26, 4.4, 20, 0, '#ffc4cf', 0); ctx.restore(); });
    } else {
      [-1, 1].forEach(function (sg) { ctx.save(); ctx.translate(sg * 17, hy - 18); ctx.rotate(sg * 0.12 + ew * sg);
        sekil(ctx, function (c) { c.moveTo(-12, 4); c.lineTo(0, -28); c.lineTo(12, 4); c.closePath(); }, kc, [-12, -28, 24, 32], 3.5);
        ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(0, -16); ctx.lineTo(5, 0); ctx.closePath(); ctx.fillStyle = '#ffc4cf'; ctx.fill(); ctx.restore(); });
    }
    elips(ctx, 0, hy, 30, 26, 0, kc, 4); parla(ctx, -12, hy - 12, 7, 4, -0.4, 0.55);
    var blink = ov ? !!ov.blink : (NOW + ph) % 4.3 < 0.12;
    [-1, 1].forEach(function (sg) {
      if (mutlu) { ctx.beginPath(); ctx.arc(sg * 10, hy + 2, 5.5, Math.PI, 0); ctx.lineWidth = 3.4; ctx.strokeStyle = '#2b3a55'; ctx.stroke(); }
      else if (blink) { ctx.beginPath(); ctx.moveTo(sg * 10 - 5, hy); ctx.lineTo(sg * 10 + 5, hy); ctx.lineWidth = 3; ctx.strokeStyle = '#2b3a55'; ctx.stroke(); }
      else { elips(ctx, sg * 10, hy, 4.2, 5.4, 0, '#2b3a55', 0); elips(ctx, sg * 10 - 1.3, hy - 2, 1.6, 1.6, 0, '#ffffff', 0); }
      elips(ctx, sg * 19, hy + 8, 6, 4, 0, 'rgba(255,120,150,0.4)', 0);
    });
    elips(ctx, 0, hy + 7, 4, 3, 0, '#ff8fa3', 2.5);
    if (mutlu) elips(ctx, 0, hy + 15, 6, 5, 0, '#c0455b', 2.5);
    else { ctx.beginPath(); ctx.moveTo(-6, hy + 12); ctx.quadraticCurveTo(-3, hy + 17, 0, hy + 11); ctx.quadraticCurveTo(3, hy + 17, 6, hy + 12); ctx.lineWidth = 2.6; ctx.strokeStyle = '#2b3a55'; ctx.stroke(); }
    if (!tav) { ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(43,58,85,0.6)'; [-1, 1].forEach(function (sg) { [-3, 4].forEach(function (dy) { ctx.beginPath(); ctx.moveTo(sg * 26, hy + 8 + dy * 0.6); ctx.lineTo(sg * 44, hy + 8 + dy * 1.6); ctx.stroke(); }); }); }
    ctx.restore();
  }
  function surpriz(d, x, y, O) {
    guv('surpriz', function () {
      var i, k, ix, ef = function (a, b, c, o) { O.efekt && O.efekt(a, b, c, o || {}); }, se = function (a, g) { O.ses && O.ses(a, g); };
      for (ix = Math.floor((x - 25) / PER) - 1; ix <= Math.floor((x - 25) / PER) + 1; ix++) {
        var h = hayTur(ix); if (!h) continue;
        if (Math.abs(x - h.x) < 62 && y > h.y - 150 && y < h.y + 14) { SUR.hay[ix] = NOW; ef('terazi', h.x, h.y - 120, { adet: 10 }); ef('kalp', h.x, h.y - 130, { adet: 3 }); se(h.tur === 'tavsan' ? 'tavsan' : 'kostebek', 0.6); return; }
      }
      for (k = Math.floor((x - 210) / 400) - 1; k <= Math.floor((x - 210) / 400) + 1; k++) {
        var boy = 120 + ((k * 37) % 5 + 5) % 5 * 14, fx = k * 400 + 210, fy = 20 + boy + 30;
        if (Math.abs(x - fx) < 60 && Math.abs(y - fy) < 62) { SUR.fener[k] = NOW; ef('isik', fx, fy, { r: 90 }); ef('pirilti', fx, fy, { adet: 8 }); se('zil', 0.35); return; }
      }
      ix = Math.floor((x - 25) / PER);
      if (x >= ix * PER + 25 && x <= ix * PER + 315 && y > YER - 215 && y < YER - 95) { SUR.meyve[ix] = NOW; ef('terazi', x, YER - 190, { adet: 10 }); se('sicrama', 0.45); return; }
      if (y > 20 && y < 140) { SUR.bayrak = { t0: NOW, x: x }; ef('terazi', x, 90, { adet: 12 }); se('cik', 0.4); }
    });
  }
  function kutlamaBaslat(d, O) {
    guv('kutlama', function () {
      var kd = d.kind, hs = [], ix, w = SUR.win = { t0: NOW, sure: 0, ev: [], hav: [] };
      for (ix = 0; ix <= 5; ix++) { var h = hayTur(ix); if (h) hs.push(h); }
      function kalpler() { hs.forEach(function (h) { O.efekt && O.efekt('kalp', h.x, h.y - 120, { adet: 3 }); }); }
      function hedefKalp() { (d.esya || []).forEach(function (b) { if (b.tz === 'tz_fil' || (kd === 2 && b.tz === 'tz_tavsan')) O.efekt && O.efekt('kalp', b.position.x, b.position.y - 60, { adet: 2 }); }); }
      w.ev.push({ t: 0.15, fn: function () { O.efekt && O.efekt('terazi', 560, 380, { adet: 14 }); O.efekt && O.efekt('terazi', 1100, 380, { adet: 14 }); kalpler(); hedefKalp(); } });
      w.ev.push({ t: 1.5, fn: function () { O.efekt && O.efekt('terazi', 820, 300, { adet: 14 }); kalpler(); hedefKalp(); } });
      w.ev.push({ t: 2.9, fn: function () { O.efekt && O.efekt('terazi', 700, 340, { adet: 12 }); kalpler(); hedefKalp(); } });
      if (kd === 2) { w.ev.push({ t: 0.25, fn: function () { O.ses && O.ses('fil', 0.7); } }); w.ev.push({ t: 1.0, fn: function () { O.ses && O.ses('tavsan', 0.6); } }); }
      else { w.ev.push({ t: 0.3, fn: function () { O.ses && O.ses('kostebek', 0.5); } }); w.ev.push({ t: 0.95, fn: function () { O.ses && O.ses('tavsan', 0.6); } }); }
    });
  }
  function surGuncelle(dt) {
    var w = SUR && SUR.win; if (!w) return; w.sure += dt;
    while (w.ev.length && w.ev[0].t <= w.sure) { var e = w.ev.shift(); try { e.fn(); } catch (x) { MF && MF.hata && MF.hata('ada_terazi ev', x); } }
  }
  function kutlaOyna(d, b) {   // kazanınca hedef hayvan / eşya sevinç zıplaması (yalnız çizimde)
    var wu = winU(); if (wu == null || wu < 0.1) return 0;
    if (d.kind === 2 && b.tz !== 'tz_fil' && b.tz !== 'tz_tavsan') return 0;
    if (d.kind !== 1 && d.kind !== 2 && d.kind !== 5) return 0;
    return hopU(((wu - (b.id % 5) * 0.07) % 1.1 + 1.1) % 1.1, 0.5) * 34;
  }

  var TENTE = [['#ff8a7a', '#fff7e6'], ['#5bb8e6', '#fff7e6'], ['#5fcf9f', '#fff7e6'], ['#ffc93c', '#fff7e6'], ['#a88cff', '#fff7e6']];
  var TEZGAH = ['#ffc2b8', '#b6e2f7', '#b4ecd4', '#ffe9a3', '#d6c9ff'];
  function bulut(x, cx, cy, s) {
    x.fillStyle = 'rgba(255,255,255,0.92)'; x.beginPath();
    x.arc(cx, cy, 34 * s, 0, TWO_PI); x.arc(cx + 38 * s, cy - 14 * s, 42 * s, 0, TWO_PI); x.arc(cx + 82 * s, cy, 34 * s, 0, TWO_PI); x.arc(cx + 40 * s, cy + 12 * s, 38 * s, 0, TWO_PI); x.fill();
  }
  // kaldırım süsleri: saksı çiçeği, meyve sandığı, plaj topu (yalnız resim; Feza'nın köşesi x<330 boş kalır; dikeyde alttaki boşluğu doldurur)
  function susSaksi(x, cx, by, s, ton) {
    var cc = ['#ff8aa8', '#ffd45c', '#b9a6ff', '#ffffff', '#ff9a7a'];
    for (var i = -1; i <= 1; i++) {
      x.beginPath(); x.moveTo(cx + i * 15 * s, by - 52 * s); x.quadraticCurveTo(cx + i * 20 * s, by - 74 * s, cx + i * 24 * s, by - 90 * s); x.lineWidth = 5 * s; x.strokeStyle = '#2b9a6a'; x.lineCap = 'round'; x.stroke();
      for (var q = 0; q < 5; q++) { var a = q * TWO_PI / 5; elips(x, cx + i * 24 * s + Math.cos(a) * 11 * s, by - 94 * s + Math.sin(a) * 11 * s, 8.5 * s, 8.5 * s, 0, cc[(ton + i + 5) % 5], 2.6); }
      elips(x, cx + i * 24 * s, by - 94 * s, 7 * s, 7 * s, 0, P.gunes, 2.6);
    }
    sekil(x, function (c) { c.moveTo(cx - 40 * s, by - 56 * s); c.lineTo(cx + 40 * s, by - 56 * s); c.lineTo(cx + 30 * s, by); c.lineTo(cx - 30 * s, by); c.closePath(); }, ['#ff9a8a', '#8fd3f4', '#b9e8c8', '#ffd98a'][ton % 4], [cx - 40 * s, by - 56 * s, 80 * s, 56 * s], 4);
    sekil(x, function (c) { dikdortgenYol(c, cx - 46 * s, by - 68 * s, 92 * s, 18 * s, 8 * s); }, '#fff7e6', [cx - 46 * s, by - 68 * s, 92 * s, 18 * s], 4);
  }
  function susSandik(x, cx, by, s, ton) {
    var w = 130 * s, h = 62 * s, m = ['#ff8a7a', '#ffa94d', '#7fd8b4', '#ffc24d'];
    for (var i = 0; i < 5; i++) { elips(x, cx - w * 0.36 + i * w * 0.18, by - h - 9 * s - (i % 2) * 6 * s, 17 * s, 17 * s, 0, m[(i + ton) % 4], 3.4); }
    sekil(x, function (c) { dikdortgenYol(c, cx - w / 2, by - h, w, h, 14 * s); }, ['#8fd3f4', '#ffd45c', '#b9a6ff'][ton % 3], [cx - w / 2, by - h, w, h], 4.5);
    x.beginPath(); x.moveTo(cx - w / 2 + 10 * s, by - h * 0.5); x.lineTo(cx + w / 2 - 10 * s, by - h * 0.5); x.lineWidth = 3.4; x.strokeStyle = 'rgba(43,74,107,0.5)'; x.stroke();
  }
  function susTop(x, cx, by, s, ton) {
    var r = 30 * s; x.save(); x.translate(cx, by - r);
    x.beginPath(); x.arc(0, 0, r, 0, TWO_PI); x.fillStyle = '#ffffff'; x.fill();
    x.save(); x.clip(); ['#ff8a7a', '#ffd45c', '#8fd3f4'].forEach(function (col, i) { x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, r * 1.2, i * TWO_PI / 3 + ton, (i + 0.5) * TWO_PI / 3 + ton); x.closePath(); x.fillStyle = col; x.fill(); }); x.restore();
    x.beginPath(); x.arc(0, 0, r, 0, TWO_PI); kontur(x, 4); parla(x, -r * 0.35, -r * 0.4, r * 0.25, r * 0.13, -0.7, 0.85); x.restore();
    elips(x, cx, by + 2, r * 0.8, 5 * s, 0, 'rgba(43,74,107,0.16)', 0);
  }
  function kaldirimSusu(x, x0, x1, y1, tepsiUst) {
    var R = MF.rnd(41), n = 0, y, px, tur;
    for (y = YER + 108; y < y1 - 20; y += 122, n++) {
      for (px = Math.floor(x0 / 300) * 300 + 120 + (n % 2) * 115; px < x1; px += 235 + R() * 80) {
        if (px < 380) continue;                     // Feza'nın köşesi
        if (y + 6 > tepsiUst) continue;                         // tepsinin altında/kenarında yarım kırpılmasın: yalnız tepsinin üstüne tam sığanlar
        tur = Math.floor(R() * 3); var sc = 0.85 + R() * 0.2, jx = px + R() * 40 - 20;
        if (tur === 0) susSaksi(x, jx, y, sc, Math.floor(R() * 5)); else if (tur === 1) susSandik(x, jx, y, sc, Math.floor(R() * 4)); else susTop(x, jx, y, sc, R() * 3);
      }
    }
  }
  function arkaKur(ew, eh, K) {
    var c = document.createElement('canvas'); c.width = ew; c.height = eh; var x = c.getContext('2d');
    x.save(); x.translate(K.ox, K.oy); x.scale(K.s, K.s);
    var x0 = -K.ox / K.s - 20, x1 = (ew - K.ox) / K.s + 20, y0 = -K.oy / K.s - 20, y1 = (eh - K.oy) / K.s + 20;
    var g = x.createLinearGradient(0, y0, 0, YER); g.addColorStop(0, '#8fd3f4'); g.addColorStop(1, '#e8f7ff');
    x.fillStyle = g; x.fillRect(x0, y0, x1 - x0, YER - y0 + 2);
    // güneş
    var sg = x.createRadialGradient(1420, 300, 20, 1420, 300, 190); sg.addColorStop(0, 'rgba(255,240,170,0.95)'); sg.addColorStop(1, 'rgba(255,240,170,0)');
    x.fillStyle = sg; x.fillRect(1150, 40, 520, 520); x.beginPath(); x.arc(1420, 300, 52, 0, TWO_PI); x.fillStyle = '#ffd45c'; x.fill(); kontur(x, 4);
    parla(x, 1404, 282, 18, 10, -0.6, 0.85);
    // bulutlar
    var br = MF.rnd(9); for (var i = Math.floor(x0 / 420) - 1; i < x1 / 420 + 1; i++) { bulut(x, i * 420 + 40 + br() * 160, 230 + br() * 90, 0.8 + br() * 0.5); }
    if (y0 < -40) {     // dikey ekranda üstte kalan gök: ek bulutlar + minik oyuncak sıcak hava balonları (yatayda görünmez)
      var bq = MF.rnd(19);
      for (var cy = -110; cy > y0 - 60; cy -= 150) for (var cx = Math.floor(x0 / 480) * 480 + bq() * 200; cx < x1; cx += 420 + bq() * 160) bulut(x, cx, cy - bq() * 60, 0.8 + bq() * 0.5);
      [[1180, -250, 1], [420, -420, 0.8]].forEach(function (bl) {
        if (bl[1] < y0 + 80) return;
        x.save(); x.translate(bl[0], bl[1]); x.scale(bl[2], bl[2]);
        x.beginPath(); x.moveTo(-18, 70); x.lineTo(-30, 112); x.moveTo(18, 70); x.lineTo(30, 112); x.lineWidth = 3; x.strokeStyle = KONTUR; x.stroke();
        sekil(x, function (c) { dikdortgenYol(c, -34, 108, 68, 36, 10); }, P.krem, [-34, 108, 68, 36], 4);
        sekil(x, function (c) { c.moveTo(0, 82); c.bezierCurveTo(-78, 40, -66, -66, 0, -66); c.bezierCurveTo(66, -66, 78, 40, 0, 82); c.closePath(); }, ['#ff8a7a', '#5bb8e6'][bl[2] === 1 ? 0 : 1], [-72, -66, 144, 148], 5);
        x.save(); x.beginPath(); x.moveTo(0, 82); x.bezierCurveTo(-78, 40, -66, -66, 0, -66); x.bezierCurveTo(66, -66, 78, 40, 0, 82); x.clip();
        x.fillStyle = 'rgba(255,255,255,0.7)'; x.fillRect(-14, -70, 28, 160); x.restore();
        x.restore();
      });
    }
    // uzak yumuşak tepeler
    [['#c8f0e0', 0.0035, 60, 300, 0], ['#dcd2ff', 0.0028, 40, 220, 2]].forEach(function (h) {
      x.beginPath(); x.moveTo(x0, YER);
      for (var px = x0; px <= x1; px += 20) x.lineTo(px, YER - h[3] + Math.sin(px * h[1] + h[4]) * h[2]);
      x.lineTo(x1, YER); x.closePath(); x.fillStyle = h[0]; x.fill();
    });
    // pastel oyuncak evler
    var ra = MF.rnd(17), bx = Math.floor(x0 / 170) * 170, ev = ['#ffd9d2', '#d4eefb', '#d6f5e6', '#fff0b8', '#e6deff'];
    for (; bx < x1; bx += 170) {
      var hh = 130 + ra() * 90, ww = 124 + ra() * 18, ty0 = YER - 190 - hh * 0.4;
      var ec = ev[Math.floor(ra() * 5)];
      x.save(); x.globalAlpha = 0.95;
      sekil(x, function (c) { dikdortgenYol(c, bx + 10, ty0, ww, hh + 50, 18); }, ec, [bx + 10, ty0, ww, hh + 50], 3.5);
      sekil(x, function (c) { c.moveTo(bx - 4, ty0 + 8); c.quadraticCurveTo(bx + ww / 2 + 10, ty0 - 74, bx + ww + 24, ty0 + 8); c.closePath(); }, ['#ff8a7a', '#5bb8e6', '#a88cff'][Math.floor(ra() * 3)], [bx - 4, ty0 - 40, ww + 28, 50], 3.5);
      elips(x, bx + 10 + ww / 2, ty0 + 50, 16, 20, 0, '#fff7e6', 3); x.restore();
    }
    // tezgâhlar
    var PER = 340, si = Math.floor(x0 / PER) - 1;
    for (var sx = si * PER; sx < x1 + PER; sx += PER) {
      var ix = Math.round(sx / PER), tc = TENTE[((ix % 5) + 5) % 5], tz = TEZGAH[((ix % 5) + 5) % 5], sw = 290, ox = sx + 25;
      [ox + 12, ox + sw - 22].forEach(function (px) { sekil(x, function (c) { dikdortgenYol(c, px, YER - 270, 10, 270, 5); }, '#fff7e6', [px, YER - 270, 10, 270], 3); });
      sekil(x, function (c) { dikdortgenYol(c, ox, YER - 120, sw, 120, 16); }, tz, [ox, YER - 120, sw, 120], 4);
      x.fillStyle = 'rgba(255,255,255,0.45)'; for (var dd = 0; dd < 5; dd++) { x.beginPath(); x.ellipse(ox + 40 + dd * 52, YER - 40, 14, 8, 0, 0, TWO_PI); x.fill(); }
      var ty = YER - 275, n = 6, w = sw / n;
      for (var s = 0; s < n; s++) {
        x.beginPath(); x.moveTo(ox + s * w, ty); x.lineTo(ox + (s + 1) * w, ty); x.lineTo(ox + (s + 1) * w, ty + 60); x.arc(ox + (s + 0.5) * w, ty + 60, w / 2, 0, Math.PI, false); x.closePath();
        x.fillStyle = s % 2 ? tc[1] : tc[0]; x.fill(); kontur(x, 3.5);
      }
      sekil(x, function (c) { c.moveTo(ox - 14, ty + 4); c.lineTo(ox + 30, ty - 52); c.lineTo(ox + sw - 30, ty - 52); c.lineTo(ox + sw + 14, ty + 4); c.closePath(); }, tc[0], [ox - 14, ty - 52, sw + 28, 56], 4);
    }
    // bayrak ipleri
    var bf = ['#ff8a7a', '#ffd45c', '#7fd8b4', '#8fd3f4', '#b9a6ff'];
    for (var ls = 0; ls < 2; ls++) {
      var yb = 52 + ls * 48; x.beginPath(); x.moveTo(x0, yb);
      for (var px = x0; px <= x1; px += 20) x.lineTo(px, yb + Math.sin((px + ls * 130) / 190) * 18 + 10);
      x.strokeStyle = 'rgba(43,74,107,0.65)'; x.lineWidth = 2.5; x.stroke();
    }
    // zemin: sakin, büyük taşlı pastel kaldırım (iki yakın ton, ince açık çizgi, desen/benek yok)
    var zg = x.createLinearGradient(0, YER, 0, y1); zg.addColorStop(0, '#dff4ea'); zg.addColorStop(1, '#d2eee2'); x.fillStyle = zg; x.fillRect(x0, YER, x1 - x0, y1 - YER);
    var TW = 220, TH = 78, TON = ['#e9f8f0', '#e2f5ec'];
    for (var ry = YER + 22, row2 = 0; ry < y1; ry += TH + 10, row2++) {
      var off = (row2 % 2) * (TW / 2);
      for (var rx = Math.floor(x0 / TW) * TW - TW + off; rx < x1; rx += TW) {
        x.beginPath(); dikdortgenYol(x, rx + 5, ry, TW - 10, TH, 26); x.fillStyle = TON[(Math.round((rx - off) / TW) + row2) % 2 === 0 ? 0 : 1]; x.fill();
        x.lineWidth = 3; x.strokeStyle = 'rgba(43,74,107,0.12)'; x.stroke();
      }
    }
    // kaldırım kenarı
    sekil(x, function (c) { dikdortgenYol(c, x0 - 10, YER - 8, x1 - x0 + 20, 20, 8); }, '#fff7e6', [x0, YER - 8, x1 - x0, 20], 4);
    kaldirimSusu(x, x0, x1, y1, (eh - 205 - K.oy) / K.s);
    x.restore(); return c;
  }
  function fenerSpr(col) {
    return onSpr('f' + col, -70, -40, 140, 140, function (ctx) {
      var gl = ctx.createRadialGradient(0, 30, 4, 0, 30, 70); gl.addColorStop(0, 'rgba(255,230,150,0.55)'); gl.addColorStop(1, 'rgba(255,230,150,0)');
      ctx.fillStyle = gl; ctx.fillRect(-70, -40, 140, 140);
      elips(ctx, 0, 30, 24, 32, 0, col, 3.5);
      parla(ctx, -8, 20, 5, 11, 0.2, 0.7);
      sekil(ctx, function (c) { dikdortgenYol(c, -12, -2, 24, 9, 4); }, '#fff7e6', [-12, -2, 24, 9], 3); sekil(ctx, function (c) { dikdortgenYol(c, -12, 55, 24, 8, 4); }, '#fff7e6', [-12, 55, 24, 8], 3);
    });
  }
  function fenerler(ctx, t, x0, x1) {
    var n0 = Math.floor((x0 - 120) / 400), n1 = Math.ceil(x1 / 400);
    for (var k = n0; k <= n1; k++) {
      var fx = k * 400 + 210, ya = 20, boy = 120 + ((k * 37) % 5 + 5) % 5 * 14, sal = Math.sin(t * 1.3 + k * 1.7) * 0.07;
      var se = SUR.fener[k]; if (se) { var su = NOW - se; if (su >= 0 && su < 3) sal += Math.sin(su * 8) * 0.34 * Math.exp(-su * 1.5); }
      ctx.save(); ctx.translate(fx, ya); ctx.rotate(sal);
      ctx.strokeStyle = 'rgba(43,74,107,0.7)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, boy); ctx.stroke();
      ctx.translate(0, boy); var fs = fenerSpr(['#ff8a7a', '#ffd45c', '#ff8a7a', '#b9a6ff'][((k % 4) + 4) % 4]); ctx.drawImage(fs.c, fs.x0, fs.y0, fs.w, fs.h); ctx.restore();
    }
  }

  /* ---------- Terazi donanımı (kefe terazisi) ---------- */
  var PX = 880, PY = 270, KOL = 340, ASILI = 310, KEFE_W = 460, RIM = 30;
  function terazKur(d, O) {
    var Mt = O.M, R = { a: 0, w: 0, yer: [] };
    R.kol = Mt.Bodies.rectangle(PX, PY, KOL * 2, 20, { isStatic: false, collisionFilter: { mask: 0 }, label: 'tzkol' });
    R.pim = Mt.Constraint.create({ pointA: { x: PX, y: PY }, bodyB: R.kol, pointB: { x: 0, y: 0 }, length: 0, stiffness: 1 });
    R.kefe = [];
    for (var i = 0; i < 2; i++) {
      var o = { isStatic: true, friction: 1, frictionStatic: 1.5, restitution: 0, label: 'tzkefe' };
      var zemin = Mt.Bodies.rectangle(0, 0, KEFE_W, 20, o), sol = Mt.Bodies.rectangle(0, 0, 16, 64, o), sag = Mt.Bodies.rectangle(0, 0, 16, 64, o);
      R.kefe.push({ zemin: zemin, sol: sol, sag: sag, x: 0, y: 0 });
    }
    terazKonum(R, O, true);
    O.ekle([R.kefe[0].zemin, R.kefe[0].sol, R.kefe[0].sag, R.kefe[1].zemin, R.kefe[1].sol, R.kefe[1].sag]);
    d.rig = R; d.dengeT = 0; d.dengeIsaret = 0; return R;
  }
  function terazKonum(R, O, ilk) {
    var Mt = O.M, ca = Math.cos(R.a), sa = Math.sin(R.a);
    for (var i = 0; i < 2; i++) {
      var s = i ? 1 : -1, k = R.kefe[i];
      k.x = PX + s * KOL * ca; k.y = PY + s * KOL * sa + ASILI;
      var up = !ilk;
      Mt.Body.setPosition(k.zemin, { x: k.x, y: k.y }, up);
      Mt.Body.setPosition(k.sol, { x: k.x - KEFE_W / 2 + 8, y: k.y - 32 }, up);
      Mt.Body.setPosition(k.sag, { x: k.x + KEFE_W / 2 - 8, y: k.y - 32 }, up);
    }
  }
  function terazAdim(d, O, dt, cfg) {
    var R = d.rig, tut = O.tutulan, wl = 0, wr = 0, nl = 0, nr = 0, bekle = 0, i, b, k;
    slotYurut(d, O, dt, tut);
    for (i = 0; i < d.esya.length; i++) {
      b = d.esya[i]; if (b === tut) continue;
      var kk = -1;
      for (k = 0; k < 2; k++) {
        var f = R.kefe[k];
        if (Math.abs(b.position.x - f.x) < KEFE_W / 2 + 10 && b.position.y > f.y - 330 && b.position.y < f.y + 40) { kk = k; break; }
      }
      b.tzKefe = kk; if (kk < 0) continue;
      if (hiz(b) < 9 && Math.abs(b.velocity.y) < 6) { if (kk) { wr += esyaAg(b); nr++; } else { wl += esyaAg(b); nl++; } } else bekle++;
    }
    R.wl = wl; R.wr = wr; R.nl = nl; R.nr = nr;
    // tork: ağırlık farkı * kol uzunluğu - geri çağırma yayı - sönüm
    var net = wr - wl, tork = net * 2.6 * Math.cos(R.a) - 40 * R.a - 11 * R.w;
    R.w += tork * dt; R.a += R.w * dt;
    if (R.a > 0.3) { R.a = 0.3; if (R.w > 0) R.w = 0; } else if (R.a < -0.3) { R.a = -0.3; if (R.w < 0) R.w = 0; }
    O.M.Body.setAngle(R.kol, R.a); O.M.Body.setAngularVelocity(R.kol, 0);
    terazKonum(R, O, false);
    var dengede = net === 0 && wl > 0 && nr >= (cfg.minR || 1) && bekle === 0 && !tut;
    R.dengede = dengede;
    if (dengede && Math.abs(R.a) < 0.012 && Math.abs(R.w) < 0.06) d.dengeT += dt; else d.dengeT = 0;
    d.dengeIsaret = MF.clamp(d.dengeIsaret + (dengede && Math.abs(R.a) < 0.02 ? dt * 3 : -dt * 4), 0, 1);
    if (d.dengeT > 0.9 && !d.bitti) { d.bitti = true; kazan(d, O, PX, PY - 150); }
  }
  function kazan(d, O, x, y) {
    guv('kazan', function () { O.ses && O.ses('denge', 1); O.efekt && O.efekt('pirilti', x, y, {}); O.feza && O.feza('sevin'); });
    kutlamaBaslat(d, O);
    O.kazandi();
  }

  function kefeCiz(ctx, R, d, cfg) {
    var ca = Math.cos(R.a), sa = Math.sin(R.a);
    // direk + taban (oyuncak plastik)
    sekil(ctx, function (c) { dikdortgenYol(c, PX - 22, PY, 44, YER - PY, 16); }, P.nane, [PX - 22, PY, 44, YER - PY], 5);
    sekil(ctx, function (c) { dikdortgenYol(c, PX - 120, YER - 34, 240, 38, 18); }, P.mercan, [PX - 120, YER - 34, 240, 38], 5);
    // kol
    ctx.save(); ctx.translate(PX, PY); ctx.rotate(R.a);
    sekil(ctx, function (c) { dikdortgenYol(c, -KOL - 16, -14, KOL * 2 + 32, 28, 14); }, P.gunes, [-KOL - 16, -14, KOL * 2 + 32, 28], 5);
    [-1, 1].forEach(function (s) { elips(ctx, s * KOL, 0, 12, 12, 0, '#ffffff', 4); });
    ctx.restore();
    // ipler + kefeler
    for (var i = 0; i < 2; i++) {
      var s = i ? 1 : -1, k = R.kefe[i], ex = PX + s * KOL * ca, ey = PY + s * KOL * sa;
      ctx.strokeStyle = KONTUR; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.beginPath();
      ctx.moveTo(ex, ey); ctx.lineTo(k.x - KEFE_W / 2 + 6, k.y - RIM); ctx.moveTo(ex, ey); ctx.lineTo(k.x + KEFE_W / 2 - 6, k.y - RIM); ctx.moveTo(ex, ey); ctx.lineTo(k.x, k.y - RIM); ctx.stroke();
      kefeCizTek(ctx, k, i);
    }
    // pim
    elips(ctx, PX, PY, 24, 24, 0, '#ffffff', 5); elips(ctx, PX, PY, 11, 11, 0, P.mercan, 3.5); parla(ctx, PX - 9, PY - 10, 5, 3, 0.5, 0.9);
  }
  function kefeCizTek(ctx, k, i) {
    var w = KEFE_W / 2, b = [k.x - w - 6, k.y - RIM, KEFE_W + 12, 70];
    sekil(ctx, function (c) {
      c.moveTo(k.x - w - 6, k.y - RIM); c.lineTo(k.x + w + 6, k.y - RIM); c.lineTo(k.x + w - 14, k.y + 14); c.quadraticCurveTo(k.x, k.y + 36, k.x - w + 14, k.y + 14); c.closePath();
    }, P.gok, b, 5);
  }
  function kefeUstu(ctx, R, d, cfg) {
    // kefenin ön dudağı + sayı levhası
    for (var i = 0; i < 2; i++) {
      var k = R.kefe[i];
      kefeCizTek(ctx, k, i);   // ön duvar: eşyaların alt kısmı kefenin içinde kalır (kefe dışına sarkmaz)
      sekil(ctx, function (c) { c.moveTo(k.x - KEFE_W / 2 - 6, k.y - RIM); c.lineTo(k.x + KEFE_W / 2 + 6, k.y - RIM); c.lineTo(k.x + KEFE_W / 2 + 2, k.y - RIM + 14); c.lineTo(k.x - KEFE_W / 2 - 2, k.y - RIM + 14); c.closePath(); }, P.krem, [k.x - KEFE_W / 2 - 6, k.y - RIM, KEFE_W + 12, 14], 4);
      if (cfg.sayi) {
        var hedef = d.hedefAg || R.wl, n = i ? R.wr : hedef, ty = k.y + 96, say = Math.max(hedef, n), q, rows = Math.ceil(say / 5), pw = Math.min(5, say) * 46 + 24;
        ctx.strokeStyle = KONTUR; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(k.x - 20, k.y + 26); ctx.lineTo(k.x - 20, ty - 50); ctx.moveTo(k.x + 20, k.y + 26); ctx.lineTo(k.x + 20, ty - 50); ctx.stroke();
        sekil(ctx, function (c) { dikdortgenYol(c, k.x - 76, ty - 52, 152, 104, 34); }, '#ffffff', [k.x - 76, ty - 52, 152, 104], 5);
        ctx.fillStyle = KONTUR; ctx.font = 'bold 80px "Arial Rounded MT Bold", "Trebuchet MS", Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(n), k.x, ty + 4);
        // rakamın altında o kadar nokta: okuma bilmeyen de sayabilsin (sağda boş halkalar = kaç tane lazım)
        ctx.save(); ctx.globalAlpha = 0.93; ctx.fillStyle = '#ffffff'; dikdortgenYol(ctx, k.x - pw / 2, ty + 58, pw, rows * 46 + 10, 24); ctx.fill(); ctx.restore();
        for (q = 0; q < say; q++) {
          var rw = Math.floor(q / 5), cn = Math.min(5, say - rw * 5), dx = k.x + (q % 5 - (cn - 1) / 2) * 46, dy = ty + 86 + rw * 46, dolu = q < n;
          ctx.beginPath(); ctx.arc(dx, dy, 19, 0, TWO_PI);
          if (dolu) { ctx.fillStyle = i ? P.nane : P.mercan; ctx.fill(); kontur(ctx, 4); parla(ctx, dx - 6, dy - 6, 6, 3.5, -0.6, 0.85); }
          else { ctx.fillStyle = 'rgba(143,211,244,0.55)'; ctx.fill(); ctx.setLineDash([7, 7]); kontur(ctx, 3.5); ctx.setLineDash([]); }
        }
      }
    }
  }
  function onay(ctx, x, y, r, t, ac) {
    // hedef rozeti: boşken beyaz daire + küçük terazi; dengede yeşil tik
    ctx.save(); ctx.translate(x, y);
    if (ac > 0) { var gl = ctx.createRadialGradient(0, 0, r * 0.6, 0, 0, r * (1.9 + 0.15 * Math.sin(t * 5))); gl.addColorStop(0, 'rgba(120,255,170,' + (0.7 * ac) + ')'); gl.addColorStop(1, 'rgba(120,255,170,0)'); ctx.fillStyle = gl; ctx.fillRect(-r * 2.2, -r * 2.2, r * 4.4, r * 4.4); }
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TWO_PI); ctx.fillStyle = ac > 0.5 ? '#4fd68c' : 'rgba(255,255,255,0.92)'; ctx.fill(); kontur(ctx, 5);
    if (ac > 0.5) {
      ctx.beginPath(); ctx.moveTo(-r * 0.45, 0); ctx.lineTo(-r * 0.1, r * 0.35); ctx.lineTo(r * 0.5, -r * 0.35); ctx.lineWidth = r * 0.28; ctx.strokeStyle = '#fff'; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(43,74,107,0.75)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-r * 0.6, -r * 0.1); ctx.lineTo(r * 0.6, -r * 0.1); ctx.moveTo(0, -r * 0.1); ctx.lineTo(0, r * 0.45);
      ctx.moveTo(-r * 0.6, -r * 0.1); ctx.lineTo(-r * 0.6, r * 0.12); ctx.moveTo(r * 0.6, -r * 0.1); ctx.lineTo(r * 0.6, r * 0.12); ctx.stroke();
      ctx.beginPath(); ctx.arc(-r * 0.6, r * 0.12, r * 0.18, 0, Math.PI); ctx.arc(r * 0.6, r * 0.12, r * 0.18, 0, Math.PI); ctx.stroke();
    }
    ctx.restore();
  }

  /* ---------- Ortak bölüm iskeleti ---------- */
  function zeminKur(d, O) {
    d.zemin = O.M.Bodies.rectangle(800, YER + 60, 6000, 120, { isStatic: true, friction: 1, label: 'tzzemin' });
    O.ekle(d.zemin);
  }
  function tepsiAyar(O, liste) {
    O.tepsi(liste.map(function (l) { return { tip: l[0], adet: l[1], ikon: ikonCiz(l[0]) }; }));
  }
  function bul(d, x, y) {
    var best = null, bd = 1e9;
    for (var i = 0; i < d.esya.length; i++) {
      var b = d.esya[i], m = 22, bb = b.bounds;
      if (x < bb.min.x - m || x > bb.max.x + m || y < bb.min.y - m || y > bb.max.y + m) continue;
      var dx = b.position.x - x, dy = b.position.y - y, q = dx * dx + dy * dy; if (q < bd) { bd = q; best = b; }
    }
    return best;
  }
  function esyaEkle(d, O, b) { d.esya.push(b); O.ekle(b); return b; }
  function esyaCikar(d, O, b) { var i = d.esya.indexOf(b); if (i >= 0) d.esya.splice(i, 1); if (O.tutulan === b) O.birak(); O.cikar(b); }
  function temizEsya(d, O) { d.esya.slice().forEach(function (b) { esyaCikar(d, O, b); }); }
  // yere düşen eşya: tepsiye geri (ya da kefedeki sabit eşya ise kefeye yeniden)
  function dusenler(d, O, dt, kefeYeniden) {
    var tut = O.tutulan;
    d.esya = d.esya.filter(function (b) { return !!O.M.Composite.get(O.dunya, b.id, 'body'); });   // motor tepsiye geri aldıysa listeden düş
    d.esya.slice().forEach(function (b) {
      if (b === tut) { b.tzYerde = 0; return; }
      var yerde = b.position.y + b.tzY > YER - 4 || b.position.x < -150 || b.position.x > 1750 || b.position.y > 1100;
      if (yerde) { b.tzYerde = (b.tzYerde || 0) + dt; } else b.tzYerde = 0;
      if (b.tzYerde > 0.9) {
        var x = b.position.x, y = b.position.y;
        esyaCikar(d, O, b); O.efekt && O.efekt('toz', MF.clamp(x, 60, 1540), YER - 6, {});
        if (b.tzTepsi) { O.tepsiArtir(b.tz); if (d.dusen != null) d.dusen++; } else if (kefeYeniden) kefeYeniden(b.tz);
      }
    });
  }

  function dokunGenel(d, tur, x, y, O) {
    if (tur === 'bas') {
      d.bosta = 0; var b = bul(d, x, y);
      if (b) { O.tut(b, x, y); d.elde = b; O.ses && O.ses('al', 0.6); }
    } else if (tur === 'surukle') {
      if (O.tutulan) O.tasi(x, y);
    } else if (tur === 'birak') {
      if (O.tutulan) { var tb = O.tutulan; O.birak(); O.ses && O.ses('birak', 0.7); if (d.kind !== 3 && d.kind !== 4) slotAta(d, tb); } d.elde = null; d.bosta = 0;
    }
  }
  function tepsidenAlGenel(d, tip, x, y, O) {
    d.bosta = 0; var b = esyaYap(O, tip, x, y, { tepsi: true }); esyaEkle(d, O, b); O.tepsiAzalt(tip);
    O.tut(b, x, y); d.elde = b; O.ses && O.ses('al', 0.7); return b;
  }
  function kefeKonum(d, k) { return d.rig.kefe[k]; }

  /* ---------- Terazi bölümleri (1, 2, 5) ---------- */
  function teraziBolum(cfg) {
    return {
      baslat: function (O) {
        var d = { kind: cfg.id, esya: [], t: 0, bosta: 0, bitti: false, cfg: cfg, dusen: 0, kuyruk: [] };
        zeminKur(d, O); terazKur(d, O);
        O.calistirVar(false);
        tepsiAyar(O, cfg.tepsi);
        d.sabit = []; d.hedefAg = 0; cfg.sol.forEach(function (tp) { d.hedefAg += T[tp].ag; });
        cfg.sol.forEach(function (s, i) { d.sabit.push(s); });
        sabitKoy(d, O);
        // sahnenin ilk durumu oturduktan sonra dengesiz görünsün
        for (var i = 0; i < 90; i++) { dunyaAdim(d, O, 1 / 120); }
        if (O.bolum && O.bolum.yerGoster) { d.ipucuT = 1.2; }
        return d;
      }
    };
  }
  function sabitKoy(d, O) {
    var f = d.rig.kefe[0], n = d.sabit.length, i, tot = 0, cur;
    d.sabit.forEach(function (tp) { tot += T[tp].r * 2 + 8; });
    cur = f.x - tot / 2;
    for (i = 0; i < n; i++) {
      var tip = d.sabit[i], q = T[tip], x = cur + q.r + 4, y = f.y - 40 - q.r - Math.floor(i / 5) * 60; cur += q.r * 2 + 8;
      var b = esyaYap(O, tip, x, y, { tepsi: false }); esyaEkle(d, O, b);
    }
  }
  function dunyaAdim(d, O, dt) { /* ilk yerleşme için yalnız terazi mantığı (Matter'ı motor ilerletir) */
    d.rig && (d.rig.a = 0);
  }

  function teraziGuncelle(d, dt, O) {
    d.t += dt; d.bosta += dt;
    d.esya = d.esya.filter(function (b) { return !!O.M.Composite.get(O.dunya, b.id, 'body'); });
    elTut(d, O);
    terazAdim(d, O, dt, d.cfg);
    dusenler(d, O, dt, function (tip) { // sabit eşya düştü: sol kefeye yeniden koy
      var f = d.rig.kefe[0]; var b = esyaYap(O, tip, f.x, f.y - 160, { tepsi: false }); esyaEkle(d, O, b);
    });
    // sıra: oto kuyruğu
    while (d.kuyruk.length && d.kuyruk[0].t <= d.t) { var q = d.kuyruk.shift(); q.fn(); }
    // ipucu
    if (d.ipucuT != null) { d.ipucuT -= dt; if (d.ipucuT <= 0) { d.ipucuT = null; ipucuTeraz(d, O); } }
    if (!d.bitti && d.bosta > (d.cfg.bostaSn || 28)) { d.bosta = 0; ipucuTeraz(d, O); }
  }
  function ipucuTeraz(d, O) {
    guv('ipucu', function () {
      ipucuAl(d, O);
    });
  }
  function teraziCiz(d, ctx, O) {
    var R = d.rig, t = (O.zaman && O.zaman()) || 0;
    kefeCiz(ctx, R, d, d.cfg);
    d.esya.forEach(function (b) { cizEsya(ctx, b.tz, b.position.x, b.position.y - kutlaOyna(d, b) - girisZip(d, b), b.angle); });
    kefeUstu(ctx, R, d, d.cfg);
    onay(ctx, PX, 130, 46, t, d.dengeIsaret);
    balonCiz(d, ctx);
  }

  var TERAZI_CFG = [
    { id: 1, sol: ['tz_elma', 'tz_elma', 'tz_elma'], tepsi: [['tz_elma', 7]], sayi: true, minR: 1, el: true, bostaSn: 26 },
    { id: 2, sol: ['tz_fil'], tepsi: [['tz_tavsan', 9]], sayi: true, minR: 2, el: true, bostaSn: 26 },
    { id: 5, sol: ['tz_karpuz', 'tz_portakal'], tepsi: [['tz_kabak', 2], ['tz_portakal', 3], ['tz_elma', 3]], sayi: true, minR: 2, el: false, bostaSn: 40 }
  ];

  /* ---------- Bölüm 3: tahterevalli ---------- */
  var L3 = { x0: 520, L: 1050, kalin: 26, ph: 120, slotlar: [525, 450, 330, 240] };
  function plankKur(d, O) {
    var Mt = O.M, dl = L3.slotlar[d.slot], fx = L3.x0 + dl, fy = YER - L3.ph, a0 = -Math.asin((L3.ph - 34) / dl);
    ['plank', 'sandik', 'cuval'].forEach(function (n) { if (d[n]) { esyaCikar(d, O, d[n]); d[n] = null; } });
    if (d.pim) { O.dunya && Mt.Composite.remove(O.dunya, d.pim); d.pim = null; }
    var ux = Math.cos(a0), uy = Math.sin(a0), mid = L3.L / 2 - dl;
    var pcx = fx + ux * mid, pcy = fy + uy * mid, po = { friction: 0.9, frictionStatic: 1.3, restitution: 0, chamfer: { radius: 6 } };
    var pl = Mt.Body.create({ parts: [
      Mt.Bodies.rectangle(pcx, pcy, L3.L, L3.kalin, po),
      Mt.Bodies.rectangle(pcx - L3.L / 2 + 8, pcy - L3.kalin / 2 - 21, 16, 46, po),      // uç tutamakları: sandık/çuval kayıp düşmesin
      Mt.Bodies.rectangle(pcx + L3.L / 2 - 8, pcy - L3.kalin / 2 - 21, 16, 46, po)
    ], label: 'tzplank' });
    pl.parts.forEach(function (q) { q.collisionFilter.category = 4; });
    Mt.Body.setMass(pl, 3); Mt.Body.setAngle(pl, a0); pl.collisionFilter.category = 4;
    d.plank = pl; pl.tz = null; O.ekle(pl);
    d.pim = Mt.Constraint.create({ pointA: { x: fx, y: fy }, bodyB: pl, pointB: { x: -mid * ux, y: -mid * uy }, length: 0, stiffness: 1, damping: 0.05 });
    O.ekle(d.pim);
    var nx = Math.sin(a0), ny = -Math.cos(a0), sx = fx - ux * dl, sy = fy - uy * dl; // sol uç
    var cx = sx + ux * 90 + nx * (L3.kalin / 2 + 54 + 2), cy = sy + uy * 90 + ny * (L3.kalin / 2 + 54 + 2);
    var sd = esyaYap(O, 'tz_sandik', cx, cy, { kutle: 7 }); Mt.Body.setAngle(sd, a0); d.sandik = sd; O.ekle(sd);
    d.cuvalVar = false; d.baz = null; d.winT = 0; d.dur = 0; d.t = 0; d.dusenCuval = 0;
  }
  function slotAyarla(d, O, i) {
    if (i === d.slot) return; d.slot = i; plankKur(d, O); O.ses && O.ses('yapis', 0.8);
  }
  function en_yakin_slot(x) {
    var best = 0, bd = 1e9; L3.slotlar.forEach(function (dl, i) { var q = Math.abs(L3.x0 + dl - x); if (q < bd) { bd = q; best = i; } }); return best;
  }
  var B3 = {
    baslat: function (O) {
      var d = { kind: 3, esya: [], t: 0, bosta: 0, slot: 2, bitti: false, kuyruk: [], dusen: 0 };
      zeminKur(d, O); O.calistirVar(false); tepsiAyar(O, [['tz_cuval', 1]]);
      plankKur(d, O); d.sandikIlk = true;
      return d;
    }
  };
  function g3(d, dt, O) {
    d.t += dt; d.bosta += dt;
    var Mt = O.M, sd = d.sandik, cv = d.cuval; elTut(d, O);
    var pw = d.plank.angularVelocity, PW = 0.013; if (pw > PW) O.M.Body.setAngularVelocity(d.plank, PW); else if (pw < -PW) O.M.Body.setAngularVelocity(d.plank, -PW);   // yumuşak sallanma: sandık fırlamasın
    if (d.baz == null && d.t > 1.6 && hiz(sd) < 0.15 && Math.abs(d.plank.angularVelocity) < 0.002) d.baz = sd.position.y;
    while (d.kuyruk.length && d.kuyruk[0].t <= d.t) { d.kuyruk.shift().fn(); }
    if (cv && cv !== O.tutulan) {
      d.cuvalVar = true;
      if (cv.position.y + 42 > YER - 6) { // yere düştü → tepsiye geri
        d.dusenCuval += dt;
        if (d.dusenCuval > 0.8) { esyaCikar(d, O, cv); d.cuval = null; d.cuvalVar = false; O.tepsiArtir('tz_cuval'); O.efekt && O.efekt('toz', cv.position.x, YER - 6, {}); }
      } else d.dusenCuval = 0;
    }
    if (d.cuval && d.baz != null && !d.bitti) {
      var yuk = d.baz - sd.position.y, durgun = hiz(sd) < 0.6 && hiz(d.cuval) < 0.9 && Math.abs(d.plank.angularVelocity) < 0.006;
      if (yuk > 90 && durgun) d.winT += dt; else d.winT = 0;
      if (d.winT > 0.6) { d.bitti = true; d.winT = 0; kazan(d, O, sd.position.x, sd.position.y - 80); return; }
      if (durgun && yuk <= 90 && d.cuval !== O.tutulan) { d.dur += dt; if (d.dur > 2.2) { d.dur = 0; d.bitti = true; O.efekt && O.efekt('hoppala', d.plank.position.x, d.plank.position.y - 100, {}); O.hoppala(); } } else d.dur = 0;
    }
    // sandık/plank dışarı kaçtıysa kur
    if (sd.position.y > YER + 40 || sd.position.x < -50 || sd.position.x > 1650) plankKur(d, O);
    if (d.ipucuT != null) { d.ipucuT -= dt; if (d.ipucuT <= 0) { d.ipucuT = null; ipucu3(d, O); } }
    if (!d.bitti && d.bosta > 40) { d.bosta = 0; ipucu3(d, O); }
  }
  function ipucu3(d, O) {
    guv('ipucu3', function () {
      ipucuAl(d, O);
    });
  }
  function ok(ctx, p, yon, t) {   // oyuncak ok (yon: 'asagi' | 'yukari'), p = [x, y]
    var ao = Math.sin(t * 3) * 7, s = yon === 'asagi' ? 1 : -1, x = p[0], y = p[1] + ao * s;
    ctx.beginPath(); ctx.moveTo(x, y + s * 34); ctx.lineTo(x + 30, y - s * 4); ctx.lineTo(x + 12, y - s * 4); ctx.lineTo(x + 12, y - s * 38); ctx.lineTo(x - 12, y - s * 38); ctx.lineTo(x - 12, y - s * 4); ctx.lineTo(x - 30, y - s * 4); ctx.closePath();
    ctx.fillStyle = P.gunes; ctx.fill(); kontur(ctx, 4.5);
  }
  function c3(d, ctx, O) {
    var t = (O.zaman && O.zaman()) || 0, dl = L3.slotlar[d.slot], fx = L3.x0 + dl, fy = YER - L3.ph, i;
    // raf + hayali sandık (hedef)
    var gx = L3.x0 + 72, gy = YER - 20 - 168 - 53;
    ctx.save();
    sekil(ctx, function (c) { dikdortgenYol(c, gx - 120, gy + 62, 240, 24, 12); }, P.lavanta, [gx - 120, gy + 62, 240, 24], 4.5);
    [-1, 1].forEach(function (s) { sekil(ctx, function (c) { c.moveTo(gx + s * 100, gy + 84); c.lineTo(gx + s * 100, gy + 140); c.lineTo(gx + s * 56, gy + 84); c.closePath(); }, P.lavanta, [gx + s * 78 - 22, gy + 84, 44, 56], 4); });
    ctx.globalAlpha = 0.5 + 0.2 * Math.sin(t * 3 + 1); ctx.setLineDash([14, 10]); ctx.lineWidth = 6; ctx.strokeStyle = d.bitti ? '#4fd68c' : '#2fbf71';
    dikdortgenYol(ctx, gx - 61, gy - 55, 122, 110, 16); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 0.3; cizEsya(ctx, 'tz_sandik', gx, gy, 0, 1); ctx.globalAlpha = 1;
    if (!d.bitti) ok(ctx, [gx + 112, gy - 6], 'yukari', t);
    ctx.restore();
    // destek (üçgen takoz)
    sekil(ctx, function (c) { c.moveTo(fx - 80, YER); c.lineTo(fx - 14, fy + 12); c.quadraticCurveTo(fx, fy + 4, fx + 14, fy + 12); c.lineTo(fx + 80, YER); c.closePath(); }, P.mercan, [fx - 80, fy + 6, 160, YER - fy - 6], 5);
    // tahta (nane plastik)
    var p = d.plank; ctx.save(); ctx.translate(p.position.x, p.position.y); ctx.rotate(p.angle);
    sekil(ctx, function (c) { dikdortgenYol(c, -L3.L / 2, -L3.kalin / 2, L3.L, L3.kalin, 13); }, P.nane, [-L3.L / 2, -L3.kalin / 2, L3.L, L3.kalin], 5);
    [-1, 1].forEach(function (q) { var cx0 = q < 0 ? -L3.L / 2 : L3.L / 2 - 18; sekil(ctx, function (c) { dikdortgenYol(c, cx0, -L3.kalin / 2 - 44, 18, 62, 9); }, P.mercan, [cx0, -L3.kalin / 2 - 44, 18, 62], 4.5); });
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; for (var s = -L3.L / 2 + 90; s < L3.L / 2 - 30; s += 150) { ctx.beginPath(); ctx.ellipse(s, 4, 12, 4.5, 0, 0, TWO_PI); ctx.fill(); }
    ctx.restore();
    elips(ctx, fx, fy, 17, 17, 0, '#ffffff', 4.5); elips(ctx, fx, fy, 7, 7, 0, P.gunes, 2.5);
    // ilk bakışta "çuvalı buraya koy": tahtanın sağ ucunda hayalet çuval + aşağı ok
    if (!d.cuval && !d.bitti) {
      var ux = Math.cos(p.angle), uy = Math.sin(p.angle), dr = L3.L - dl, ex = fx + ux * (dr - 90), ey = fy + uy * (dr - 90), bob = Math.sin(t * 3) * 6;
      ctx.save(); ctx.globalAlpha = 0.5 + 0.2 * Math.sin(t * 3); cizEsya(ctx, 'tz_cuval', ex, ey - 62 + bob, 0, 1); ctx.restore();
      ctx.save(); ctx.setLineDash([12, 9]); ctx.lineWidth = 5; ctx.strokeStyle = '#2fbf71'; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.ellipse(ex, ey - 56, 74, 58, 0, 0, TWO_PI); ctx.stroke(); ctx.restore();
      ok(ctx, [ex, ey - 150], 'asagi', t);
    }
    d.esya.forEach(function (b) { cizEsya(ctx, b.tz, b.position.x, b.position.y, b.angle); });
    if (d.sandik) cizEsya(ctx, 'tz_sandik', d.sandik.position.x, d.sandik.position.y, d.sandik.angle);
    if (d.cuval) cizEsya(ctx, 'tz_cuval', d.cuval.position.x, d.cuval.position.y, d.cuval.angle);
    if (d.bitti) onay(ctx, gx, gy - 20, 40, t, 1);
    balonCiz(d, ctx);
  }

  /* ---------- Bölüm 4: kule ---------- */
  var MASA = { x: 900, w: 430, ust: 760 }, HEDEF_Y = MASA.ust - 340;
  var BLOK_TIPLER = ['tz_b1', 'tz_b2', 'tz_b3', 'tz_b4'];
  var B4 = {
    baslat: function (O) {
      var d = { kind: 4, esya: [], t: 0, bosta: 0, bitti: false, kuyruk: [], dusen: 0, sakin: 0, yerlesti: 0 };
      zeminKur(d, O); O.calistirVar(false);
      d.masa = O.M.Bodies.rectangle(MASA.x, MASA.ust + 15, MASA.w, 30, { isStatic: true, friction: 1, frictionStatic: 1.5, label: 'tzmasa' }); O.ekle(d.masa);
      tepsiAyar(O, BLOK_TIPLER.map(function (t) { return [t, 1]; }));
      return d;
    }
  };
  // cömert yapışma: bırakılan blok, altındaki bloğa/masaya ortalanıp düzelir (kule hep dik kalsın)
  function destekBul(d, b) {
    var best = null, bt = 1e9, hw = (b.bounds.max.x - b.bounds.min.x) / 2, bx = b.position.x, by = b.position.y;
    function dene(x, w, top) { if (Math.abs(bx - x) < w / 2 + 44 + hw && top < bt) { bt = top; best = { x: x, top: top }; } }   // cömert: gövdesi masaya/bloğa değiyorsa (kenarda da olsa) üstüne oturur
    dene(MASA.x, MASA.w, MASA.ust);
    d.esya.forEach(function (o) { if (o === b || o.position.y > MASA.ust) return; dene(o.position.x, o.bounds.max.x - o.bounds.min.x, o.bounds.min.y); });
    return best;
  }
  function yapis(d, O, dt) {
    var b = d.snap; if (!b) return;
    if (O.tutulan === b || d.esya.indexOf(b) < 0) { d.snap = null; return; }
    var s = destekBul(d, b); if (!s) { d.snap = null; return; }
    var Mt = O.M, tx = s.x, ty = s.top - b.tzY - 0.5, f = 1 - Math.exp(-dt * 16), a = b.angle;
    a = a - Math.round(a / TWO_PI) * TWO_PI;
    var nx = b.position.x + (tx - b.position.x) * f, ny = b.position.y + (ty - b.position.y) * f, na = a * (1 - f);
    Mt.Body.setPosition(b, { x: nx, y: ny }); Mt.Body.setAngle(b, na); Mt.Body.setVelocity(b, { x: 0, y: 0 }); Mt.Body.setAngularVelocity(b, 0);
    if (Math.abs(tx - nx) < 0.6 && Math.abs(ty - ny) < 0.6 && Math.abs(na) < 0.003) { Mt.Body.setPosition(b, { x: tx, y: ty }); Mt.Body.setAngle(b, 0); d.snap = null; }
  }
  function g4(d, dt, O) {
    d.t += dt; d.bosta += dt; guv('yapis', function () { yapis(d, O, dt); });
    while (d.kuyruk.length && d.kuyruk[0].t <= d.t) { d.kuyruk.shift().fn(); }
    d.esya = d.esya.filter(function (b) { return !!O.M.Composite.get(O.dunya, b.id, 'body'); });
    elTut(d, O); var tut = O.tutulan, dusen = 0, tops = 0;
    d.esya.slice().forEach(function (b) {
      if (b === tut) return;
      var yerde = b.position.y + b.tzY > MASA.ust + 40 || b.position.x < -150 || b.position.x > 1750;
      if (yerde) { b.tzYerde = (b.tzYerde || 0) + dt; if (b.tzYerde > 0.7) { var x = b.position.x; esyaCikar(d, O, b); O.efekt && O.efekt('toz', MF.clamp(x, 60, 1540), YER - 6, {}); O.tepsiArtir(b.tz); d.dusen++; dusen++; } } else b.tzYerde = 0;
    });
    if (d.dusen >= 3 && !d.bitti) { d.dusen = 0; d.bitti = true; O.efekt && O.efekt('hoppala', MASA.x, MASA.ust - 120, {}); O.hoppala(); return; }
    // başarı: 4 blok masada, hepsi sakin, en üst çizgi hedefin üstünde
    if (!d.bitti && d.esya.length === BLOK_TIPLER.length && !tut) {
      var ust = 1e9, sakin = true;
      d.esya.forEach(function (b) { ust = Math.min(ust, b.bounds.min.y); if (hiz(b) > 0.12 || Math.abs(b.angularVelocity) > 0.004 || Math.abs(b.position.x - MASA.x) > MASA.w / 2) sakin = false; });
      if (sakin && ust <= HEDEF_Y + 2) d.sakin += dt; else d.sakin = 0;
      if (d.sakin > 1.6) { d.bitti = true; kazan(d, O, MASA.x, HEDEF_Y); }
    } else d.sakin = 0;
    if (d.ipucuT != null) { d.ipucuT -= dt; if (d.ipucuT <= 0) { d.ipucuT = null; guv('ip4', function () { ipucuAl(d, O); }); } }
    if (!d.bitti && d.bosta > 45) { d.bosta = 0; guv('ip4b', function () { ipucuAl(d, O); }); }
  }
  function c4(d, ctx, O) {
    var t = (O.zaman && O.zaman()) || 0, ok4 = d.bitti, cx = MASA.x;
    // masa (oyuncak tezgâh)
    sekil(ctx, function (c) { dikdortgenYol(c, cx - MASA.w / 2 + 14, MASA.ust + 26, MASA.w - 28, YER - MASA.ust - 26, 14); }, P.gok, [cx - MASA.w / 2 + 14, MASA.ust + 26, MASA.w - 28, YER - MASA.ust - 26], 5);
    sekil(ctx, function (c) { dikdortgenYol(c, cx - MASA.w / 2, MASA.ust, MASA.w, 32, 14); }, P.gunes, [cx - MASA.w / 2, MASA.ust, MASA.w, 32], 5);
    // hedef: yükselecek kulenin hayaleti + tepede parlak yıldız + aşağıdan yukarı ok
    var gw = 330, gt = HEDEF_Y - 6;
    ctx.save(); ctx.globalAlpha = 0.22 + 0.06 * Math.sin(t * 2.6); ctx.fillStyle = '#ffffff'; dikdortgenYol(ctx, cx - gw / 2, gt, gw, MASA.ust - gt, 26); ctx.fill(); ctx.restore();
    ctx.save(); ctx.setLineDash([16, 12]); ctx.lineWidth = 5; ctx.strokeStyle = ok4 ? '#4fd68c' : 'rgba(255,255,255,0.95)'; dikdortgenYol(ctx, cx - gw / 2, gt, gw, MASA.ust - gt, 26); ctx.stroke(); ctx.restore();
    var sy = gt - 8 + Math.sin(t * 3) * 6;
    ctx.beginPath(); for (var k = 0; k < 10; k++) { var ra = k % 2 ? 20 : 46, an = -Math.PI / 2 + k * Math.PI / 5; ctx.lineTo(cx + Math.cos(an) * ra, sy - 40 + Math.sin(an) * ra); } ctx.closePath();
    ctx.fillStyle = ok4 ? '#4fd68c' : P.gunes; ctx.fill(); kontur(ctx, 5); parla(ctx, cx - 12, sy - 54, 9, 5, -0.6, 0.9);
    if (!ok4 && d.esya.length < 2) ok(ctx, [cx + gw / 2 + 60, (gt + MASA.ust) / 2], 'yukari', t);
    // bayrak
    var fx = MASA.x + MASA.w / 2 + 70;
    ctx.strokeStyle = KONTUR; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(fx, HEDEF_Y - 70); ctx.lineTo(fx, MASA.ust + 20); ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.stroke();
    var w = Math.sin(t * 2.4) * 4;
    sekil(ctx, function (c) { c.moveTo(fx, HEDEF_Y - 70); c.quadraticCurveTo(fx + 40, HEDEF_Y - 78 + w, fx + 84, HEDEF_Y - 54); c.quadraticCurveTo(fx + 40, HEDEF_Y - 46 - w, fx, HEDEF_Y - 36); c.closePath(); }, ok4 ? '#4fd68c' : P.mercan, [fx, HEDEF_Y - 78, 84, 44], 4.5);
    d.esya.forEach(function (b) { cizEsya(ctx, b.tz, b.position.x, b.position.y, b.angle); });
    if (ok4) onay(ctx, MASA.x, HEDEF_Y - 110, 40, t, 1);
    balonCiz(d, ctx);
  }

  /* ---------- "Ne istiyor?" düşünce balonu (resimle; yazı yok). Hepsi önbellekli sprite ---------- */
  var BAL_W = 360, BAL_H = 270, BAL_MS = 0.4;
  function balPos(d) {
    var gx = L3.x0 + 72, gy = YER - 20 - 168 - 53, k = d.kind;
    if (k === 3) return { bx: 560, by: 300, tx: gx, ty: gy - 62, mx: gx - 185, my: gy - 20, gx: gx, gy: gy };
    if (k === 4) return { bx: 575, by: 240, tx: MASA.x - 60, ty: HEDEF_Y - 80, mx: MASA.x - 285, my: HEDEF_Y - 20, gx: MASA.x, gy: HEDEF_Y - 52 };
    var f = d.rig && d.rig.kefe[1];
    return { bx: PX, by: 190, tx: PX, ty: 290, mx: PX - 140, my: 140, gx: f ? f.x : 1220, gy: f ? f.y - 40 : 520 };
  }
  function balSira(c, tip, s, cx, y0) { var d = T[tip]; cizEsya(c, tip, cx, y0 - d.ey * 0 - (d.sekil === 'daire' ? d.r : d.gh / 2) * s, 0, s); }
  function balTepsi(c, cx, items) {   // items: satırlar (arkadan öne); her satır [[tip, ölçek], ...]
    var r, i, w, tot, x, q, d, rowY = 160;
    for (r = 0; r < items.length; r++) {
      var row = items[r], yy = rowY - (items.length - 1 - r) * 15; tot = 0;
      row.forEach(function (it) { var dd = T[it[0]]; tot += (dd.sekil === 'daire' ? dd.r * 2 : dd.gw) * it[1] * 0.92; });
      x = cx - tot / 2 + (items.length > 1 ? (r % 2 ? 8 : -8) : 0);
      row.forEach(function (it) { d = T[it[0]]; w = (d.sekil === 'daire' ? d.r * 2 : d.gw) * it[1] * 0.92; balSira(c, it[0], it[1], x + w / 2, yy); x += w; });
    }
    var pn = [cx - 48, 160, cx + 48, 160];
    sekil(c, function (g) { g.moveTo(pn[0], 160); g.lineTo(pn[2], 160); g.lineTo(pn[2] - 9, 177); g.quadraticCurveTo(cx, 185, pn[0] + 9, 177); g.closePath(); }, P.gok, [pn[0], 160, 96, 22], 3.5);
  }
  function balTeraz(c, L, R) {
    var lw = 3.5;
    sekil(c, function (g) { dikdortgenYol(g, 174, 80, 12, 106, 5); }, P.nane, [174, 80, 12, 106], lw);
    sekil(c, function (g) { dikdortgenYol(g, 138, 182, 84, 14, 6); }, P.mercan, [138, 182, 84, 14], lw);
    [[95, 47, 143], [265, 217, 313]].forEach(function (q) { c.beginPath(); c.moveTo(q[0], 80); c.lineTo(q[1] + 4, 160); c.moveTo(q[0], 80); c.lineTo(q[2] - 4, 160); c.lineWidth = 2.5; c.strokeStyle = KONTUR; c.stroke(); });
    balTepsi(c, 95, L); balTepsi(c, 265, R);
    sekil(c, function (g) { dikdortgenYol(g, 84, 74, 192, 13, 6); }, P.gunes, [84, 74, 192, 13], lw);
    elips(c, 180, 80, 9, 9, 0, '#ffffff', 3);
  }
  function balTahterevalli(c) {
    sekil(c, function (g) { g.moveTo(148, 205); g.lineTo(180, 166); g.lineTo(212, 205); g.closePath(); }, P.mercan, [148, 166, 64, 39], 4);
    c.save(); c.translate(180, 164); c.rotate(0.28);
    sekil(c, function (g) { dikdortgenYol(g, -125, -6, 250, 13, 6); }, P.nane, [-125, -6, 250, 13], 4); c.restore();
    cizEsya(c, 'tz_sandik', 92, 106, 0.28, 0.45); cizEsya(c, 'tz_cuval', 279, 162, 0.28, 0.5);
    c.save(); c.translate(292, 96); c.scale(0.5, 0.5); ok(c, [0, 0], 'asagi', 0); c.restore();
  }
  function balKule(c) {
    sekil(c, function (g) { dikdortgenYol(g, 105, 197, 150, 10, 5); }, P.gok, [105, 197, 150, 10], 3.5);
    var tip = ['tz_b1', 'tz_b2', 'tz_b3'], y = 197, i;
    for (i = 0; i < 3; i++) { y -= 10; cizEsya(c, tip[i], 180, y, 0, 0.28); y -= 10; }
    cizEsya(c, 'tz_b4', 180, y - 17.5, 0, 0.28);
    c.beginPath(); for (var k = 0; k < 10; k++) { var ra = k % 2 ? 9 : 21, an = -Math.PI / 2 + k * Math.PI / 5; c.lineTo(180 + Math.cos(an) * ra, 50 + Math.sin(an) * ra); }
    c.closePath(); c.fillStyle = P.gunes; c.fill(); kontur(c, 3.5);
  }
  function balonSpr(kind) {
    return onSpr('bal' + kind, 0, 0, BAL_W, BAL_H, function (c) {
      var cl = [[70, 129, 50], [120, 84, 58], [190, 74, 62], [255, 94, 55], [295, 139, 50], [250, 179, 52], [180, 194, 50], [110, 184, 50], [180, 134, 100]];
      c.fillStyle = KONTUR; cl.forEach(function (q) { c.beginPath(); c.arc(q[0], q[1], q[2] + 4.5, 0, TWO_PI); c.fill(); });
      c.fillStyle = '#ffffff'; cl.forEach(function (q) { c.beginPath(); c.arc(q[0], q[1], q[2], 0, TWO_PI); c.fill(); });
      var a = ['tz_elma', 0.36];
      if (kind === 1) balTeraz(c, [[a, a, a]], [[a, a, a]]);
      else if (kind === 2) { var tv = ['tz_tavsan', 0.3]; balTeraz(c, [[['tz_fil', 0.5]]], [[tv, tv, tv], [tv, tv, tv]]); }
      else if (kind === 5) balTeraz(c, [[['tz_karpuz', 0.3], ['tz_portakal', 0.34]]], [[['tz_kabak', 0.28], ['tz_kabak', 0.28], ['tz_elma', 0.34]]]);
      else if (kind === 3) balTahterevalli(c);
      else balKule(c);
    });
  }
  function kalpSpr() {
    return onSpr('kalpB', -45, -42, 90, 84, function (c) {
      c.beginPath(); c.moveTo(0, 34); c.bezierCurveTo(-44, 6, -36, -34, -16, -32); c.bezierCurveTo(-6, -31, 0, -22, 0, -16); c.bezierCurveTo(0, -22, 6, -31, 16, -32); c.bezierCurveTo(36, -34, 44, 6, 0, 34); c.closePath();
      c.fillStyle = '#ff6f8f'; c.fill(); kontur(c, 5); parla(c, -17, -14, 9, 5, -0.7, 0.8);
    });
  }
  function parlaSpr() {
    return onSpr('parla', -100, -100, 200, 200, function (c) {
      var g = c.createRadialGradient(0, 0, 10, 0, 0, 100); g.addColorStop(0, 'rgba(255,205,70,0.9)'); g.addColorStop(0.55, 'rgba(255,225,110,0.45)'); g.addColorStop(1, 'rgba(255,225,110,0)'); c.fillStyle = g; c.fillRect(-100, -100, 200, 200);
    });
  }
  function eob(x) { x = Math.max(0, Math.min(1, x)); var c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); }
  function balGuncelle(d, dt) {
    var b = d.bal || (d.bal = { mode: 1, u: -0.35, hu: 0 });
    d.bt = (d.bt || 0) + dt;
    if (SUR && SUR.win) { b.mode = 0; b.hu += dt; return; }
    b.u += dt; if (b.mode === 1 && b.u > 4.6) { b.mode = 0; b.u = 0; }
  }
  function balDokun(d, x, y, O) {
    var b = d.bal; if (!b || b.mode !== 0 || (SUR && SUR.win)) return false;
    var p = balPos(d), dx = x - p.mx, dy = y - p.my;
    if (dx * dx + dy * dy < 80 * 80) { b.mode = 1; b.u = 0; O.ses && O.ses('cik', 0.35); return true; }
    return false;
  }
  function girisZip(d, b) {
    if (d.kind !== 2 || b.tz !== 'tz_fil' || d.bt == null || d.bt < 0.3 || d.bt > 2.5) return 0;
    return hopU(((d.bt - 0.3) % 1.0), 0.55) * 30;
  }
  function balonCiz(d, ctx) {
    var b = d.bal; if (!b) return;
    var p = balPos(d), t = d.bt || 0, sp, x, y, sc;
    if (t > 0.2 && t < 3.2 && !(SUR && SUR.win)) {   // hedefe yumuşak ışık (ilk saniyeler)
      var g = parlaSpr(), ga = Math.sin((t - 0.2) / 3 * Math.PI), gs = 1.5 + 0.25 * Math.sin(t * 5);
      ctx.save(); ctx.globalAlpha = ga; ctx.drawImage(g.c, p.gx - 100 * gs, p.gy - 100 * gs, 200 * gs, 200 * gs); ctx.restore();
    }
    if (SUR && SUR.win) {
      var hs = kalpSpr(), hu = b.hu, k = eob(hu / 0.45) * (1 + 0.06 * Math.sin(hu * 5));
      ctx.drawImage(hs.c, p.mx - 45 * k * 1.1, p.my - 42 * k * 1.1, 90 * k * 1.1, 84 * k * 1.1); return;
    }
    if (b.mode === 1) {
      if (b.u < 0) return;
      var u = b.u, q = Math.max(0, Math.min(1, (u - 4) / 0.6)); q = q * q * (3 - 2 * q);
      sc = (u < 0.55 ? eob(u / 0.55) : 1) * (d.kind === 3 || d.kind === 4 ? 1.25 : 1.08); var bob = (u > 0.55 && u < 4) ? Math.sin(u * 2.5) * 4 : 0;
      x = p.bx + (p.mx - p.bx) * q; y = p.by + bob + (p.my - p.by - bob) * q; sc = sc + (BAL_MS - sc) * q;
      if (u < 4) {   // kuyruk: küçük bulutçuklar hedefe doğru
        var dx = p.tx - x, dy = p.ty - y, ln = Math.sqrt(dx * dx + dy * dy) || 1, sx = x + dx / ln * 150 * sc, sy = y + dy / ln * 105 * sc, rem = Math.max(0, ln - 140 * sc);
        [[0.22, 12], [0.5, 9], [0.78, 6]].forEach(function (z) {
          var cx = sx + dx / ln * rem * z[0], cy = sy + dy / ln * rem * z[0], r = z[1] * sc;
          ctx.beginPath(); ctx.arc(cx, cy, r, 0, TWO_PI); ctx.fillStyle = '#fff'; ctx.fill(); kontur(ctx, 3);
        });
      }
    } else { x = p.mx; y = p.my + Math.sin(t * 2) * 3; sc = BAL_MS * (1 + 0.05 * Math.sin(t * 2.2)); }
    sp = balonSpr(d.kind); ctx.drawImage(sp.c, x - BAL_W / 2 * sc, y - BAL_H / 2 * sc, BAL_W * sc, BAL_H * sc);
  }

  /* ---------- Oto çözümler ---------- */
  function otoTeraz(d, O) {
    var plan = { 1: ['tz_elma', 'tz_elma', 'tz_elma'], 2: ['tz_tavsan', 'tz_tavsan', 'tz_tavsan', 'tz_tavsan', 'tz_tavsan', 'tz_tavsan'], 5: ['tz_kabak', 'tz_kabak', 'tz_elma'] }[d.kind];
    plan.forEach(function (tip, i) {
      d.kuyruk.push({ t: d.t + 0.3 + i * 0.4, fn: function () {
        var f = d.rig.kefe[1], b = esyaYap(O, tip, f.x + (i % 3 - 1) * 96, f.y - 280, { tepsi: true }); esyaEkle(d, O, b); O.tepsiAzalt(tip); slotAta(d, b);
      } });
    });
  }
  function otoKule(d, O) {
    var y = MASA.ust, siralama = ['tz_b1', 'tz_b2', 'tz_b3', 'tz_b4'];
    siralama.forEach(function (tip, i) {
      var q = T[tip], hh = q.gh;
      d.kuyruk.push({ t: d.t + 0.2 + i * 0.7, fn: function () {
        var b = esyaYap(O, tip, MASA.x, y - hh / 2 - 6, { tepsi: true }); esyaEkle(d, O, b); O.tepsiAzalt(tip); y -= hh;
      } });
    });
  }
  function otoTahterevalli(d, O) {
    slotAyarla(d, O, 2);
    d.kuyruk.push({ t: d.t + 1.8, fn: function () {
      var p = d.plank, a = p.angle, u = { x: Math.cos(a), y: Math.sin(a) }, dr = L3.L - L3.slotlar[d.slot];
      var fx = L3.x0 + L3.slotlar[d.slot], fy = YER - L3.ph, ex = fx + u.x * (dr - 90), ey = fy + u.y * (dr - 90);
      var b = esyaYap(O, 'tz_cuval', ex, ey - 120, { kutle: 4 }); d.cuval = b; O.ekle(b); O.tepsiAzalt('tz_cuval'); b.tzY = 42;
    } });
  }

  /* ---------- Bölüm tanımları ---------- */
  function bolumTanim(n, ad, yerGoster) {
    return { dikeyOdak: ({ 1: { x0: 80, x1: 1490 }, 2: { x0: 90, x1: 1490 }, 3: { x0: 250, x1: 1590 }, 5: { x0: 110, x1: 1490 } })[n], adNo: n, ad: ad, sesler: { giris: 'terazi' + n + '_giris', ogret: 'terazi' + n + '_ogret', ipucu: 'terazi' + n + '_ipucu', bitis: 'terazi' + n + '_bitis' },
      yerGoster: yerGoster, ipucuSonra: yerGoster ? 1 : 2 };
  }
  function ikon(ctx, r) {
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; var lw = Math.max(2.5, r * 0.08);
    sekil(ctx, function (c) { dikdortgenYol(c, -r * 0.55, r * 0.7, r * 1.1, r * 0.24, r * 0.12); }, P.mercan, [-r * 0.55, r * 0.7, r * 1.1, r * 0.24], lw);
    sekil(ctx, function (c) { dikdortgenYol(c, -r * 0.11, -r * 0.55, r * 0.22, r * 1.3, r * 0.1); }, P.nane, [-r * 0.11, -r * 0.55, r * 0.22, r * 1.3], lw);
    ctx.save(); ctx.rotate(-0.16); sekil(ctx, function (c) { dikdortgenYol(c, -r * 0.92, -r * 0.66, r * 1.84, r * 0.18, r * 0.09); }, P.gunes, [-r * 0.92, -r * 0.66, r * 1.84, r * 0.18], lw); ctx.restore();
    [[-0.86, -0.38], [0.86, -0.38]].forEach(function (p, i) {
      var x = p[0] * r, y = (i ? -0.78 : -0.5) * r;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - r * 0.26, y + r * 0.5); ctx.moveTo(x, y); ctx.lineTo(x + r * 0.26, y + r * 0.5); ctx.lineWidth = lw * 0.6; ctx.strokeStyle = KONTUR; ctx.stroke();
      sekil(ctx, function (c) { c.moveTo(x - r * 0.34, y + r * 0.46); c.lineTo(x + r * 0.34, y + r * 0.46); c.quadraticCurveTo(x, y + r * 0.9, x - r * 0.34, y + r * 0.46); c.closePath(); }, i ? P.gok : P.mercan, [x - r * 0.34, y + r * 0.46, r * 0.68, r * 0.3], lw);
    });
    elips(ctx, -r * 0.86, r * 0.0, r * 0.15, r * 0.15, 0, '#ffffff', lw * 0.8);
    ctx.restore();
  }

  function secB(d) { return d.kind === 3 ? B3 : d.kind === 4 ? B4 : null; }

  /* ---------- Yardım eli: o anki duruma göre sıradaki doğru hamle ---------- */
  function tepsiSahne(tip, O) {
    var tp = global.ARAYUZ && ARAYUZ.tepsiNoktasi && ARAYUZ.tepsiNoktasi(tip);
    return (tp && O.ekranSahne) ? O.ekranSahne(tp.x, tp.y) : null;
  }
  function elTepsiden(O, tip, x1, y1) {
    var e = tepsiSahne(tip, O); if (!e) return false;
    O.gosterEl(e.x, e.y, x1, y1); return true;
  }
  function ipucuAl(d, O) {
    var k = d.kind, i, b, e, kf, sira;
    O.gosterEl && O.gosterEl(null);
    if (k === 3) {
      var ux = Math.cos(d.plank.angle), uy = Math.sin(d.plank.angle), dr = L3.L - L3.slotlar[d.slot], fx0 = L3.x0 + L3.slotlar[d.slot];
      var hx = fx0 + ux * (dr - 90), hy = YER - L3.ph + uy * (dr - 90) - 60;
      O.ipucu(hx, hy, 110);
      if (!d.cuval) { if (O.tepsiSayi('tz_cuval') > 0) elTepsiden(O, 'tz_cuval', hx, hy - 20); }
      else if (d.cuval !== O.tutulan && Math.abs(d.cuval.position.x - hx) > 110) O.gosterEl(d.cuval.position.x, d.cuval.position.y, hx, hy - 20);
      return true;
    }
    if (k === 4) {
      var ust = MASA.ust, tip = null;
      d.esya.forEach(function (q) { if (q !== O.tutulan && Math.abs(q.position.x - MASA.x) < MASA.w) ust = Math.min(ust, q.bounds.min.y); });
      for (i = 0; i < BLOK_TIPLER.length; i++) {
        var tz = BLOK_TIPLER[i]; if (d.esya.some(function (q) { return q.tz === tz; })) continue;
        if (O.tepsiSayi(tz) > 0) { tip = tz; break; }
      }
      if (!tip) { O.ipucu(MASA.x, ust - 40, 110); return true; }
      var yy = ust - T[tip].gh / 2 - 4;
      O.ipucu(MASA.x, yy, 120); elTepsiden(O, tip, MASA.x, yy);
      return true;
    }
    // 1, 2, 5: sağ kefe, soldaki ağırlığa eşitlensin
    kf = d.rig.kefe[1]; var ty = kf.y - 130, wl = 0, wr = 0, sag = [];
    d.esya.forEach(function (q) { if (q === O.tutulan) return; if (q.tzKefe === 0) wl += esyaAg(q); else if (q.tzKefe === 1) { wr += esyaAg(q); sag.push(q); } });
    var need = wl - wr;
    O.ipucu(kf.x, kf.y - 100, 120);
    if (need < 0 && sag.length) {   // fazla koyulmuş: en ağır olanı geri tepsiye
      var ag = sag[0]; sag.forEach(function (q) { if (esyaAg(q) > esyaAg(ag)) ag = q; });
      var tp = tepsiSahne(ag.tz, O); if (tp) O.gosterEl(ag.position.x, ag.position.y, tp.x, tp.y);
      return true;
    }
    if (need <= 0) return true;
    var en = null; Object.keys(T).forEach(function (tz) { if (T[tz].ag > 0 && T[tz].ag <= need && O.tepsiSayi(tz) > 0 && (!en || T[tz].ag > T[en].ag)) en = tz; });
    if (en) elTepsiden(O, en, kf.x, ty);
    return true;
  }

  var ADA = {
    id: 'terazi', sira: 2, ad: 'Terazi Çarşısı', renk: '#e8872b',
    ikon: ikon,
    arkaPlan: function (ctx, ew, eh, K, t) {
      guv('arka', function () {
        var key = [ew, eh, K.s.toFixed(3), Math.round(K.ox), Math.round(K.oy)].join();
        if (BG.key !== key) { BG.c = arkaKur(ew, eh, K); BG.key = key; }
        ctx.drawImage(BG.c, 0, 0); NOW = t || 0;
        ctx.save(); ctx.translate(K.ox, K.oy); ctx.scale(K.s, K.s);
        var ax0 = -K.ox / K.s, ax1 = (ew - K.ox) / K.s;
        meyveler(ctx, ax0, ax1); hayvanlar(ctx, ax0, ax1); bayraklar(ctx, t || 0, ax0, ax1); fenerler(ctx, t || 0, ax0, ax1); ctx.restore();
      });
    },
    bolumler: [
      bolumTanim(1, 'Kefeleri eşitle', true), bolumTanim(2, 'Fil ve tavşanlar', true), bolumTanim(3, 'Tahterevalli', false),
      (function () { var t = bolumTanim(4, 'Kule', false); t.dikeyOdak = { x0: 330, x1: 1290 }; return t; })(), bolumTanim(5, 'Farklı eşyalar', false)
    ],
    baslat: function (adaNo, O) {
      return guv('baslat', function () {
        var d;
        if (adaNo === 3) d = B3.baslat(O); else if (adaNo === 4) d = B4.baslat(O);
        else d = teraziBolum(TERAZI_CFG[adaNo === 1 ? 0 : adaNo === 2 ? 1 : 2]).baslat(O);
        surSifirla(adaNo); d.adaNo = adaNo; global.ADA_TERAZI.d = d; d.O = O; if (O.bolum && O.bolum.yerGoster && adaNo < 3) d.ipucuT = 1.5;
        return d;
      });
    },
    guncelle: function (d, dt, O) { if (!d) return; guv('guncelle', function () {
      surGuncelle(dt); balGuncelle(d, dt);
      if (d.kind === 3) g3(d, dt, O); else if (d.kind === 4) g4(d, dt, O); else teraziGuncelle(d, dt, O);
    }); },
    ciz: function (d, ctx, O) { if (!d) return; guv('ciz', function () {
      if (d.kind === 3) c3(d, ctx, O); else if (d.kind === 4) c4(d, ctx, O); else teraziCiz(d, ctx, O);
    }); },
    dokun: function (d, tur, x, y, O) { if (!d) return; guv('dokun', function () {
      var held = (d.kind === 4 && tur === 'birak') ? O.tutulan : null;
      if (d.kind === 4 && tur === 'bas') d.snap = null;
      if (tur === 'bas' && !O.tutulan && balDokun(d, x, y, O)) return;
      if (tur === 'bas' && !O.tutulan && !bul(d, x, y)) surpriz(d, x, y, O);
      dokunGenel(d, tur, x, y, O);
      if (held && d.esya.indexOf(held) >= 0) {
        var sd = destekBul(d, held);
        if (sd && held.position.y > sd.top - held.tzY - 0.5) { O.M.Body.setPosition(held, { x: held.position.x, y: sd.top - held.tzY - 0.5 }); O.M.Body.setVelocity(held, { x: 0, y: 0 }); }
        d.snap = held; O.ses && O.ses('yapis', 0.6);
      }
    }); },
    tepsidenAl: function (d, tip, x, y, O) { if (!d) return; guv('tepsidenAl', function () {
      if (d.kind === 3) {
        var b = esyaYap(O, 'tz_cuval', x, y, { kutle: 4 }); d.cuval = b; d.cuvalVar = true; O.ekle(b); O.tepsiAzalt('tz_cuval'); O.tut(b, x, y); d.bosta = 0; d.dusenCuval = 0; O.ses && O.ses('al', 0.7);
      } else tepsidenAlGenel(d, tip, x, y, O);
    }); },
    ipucu: function (d, O) { if (!d) return; guv('ipucuAl', function () { ipucuAl(d, O); }); },
    calistir: function () {},
    sifirla: function (d, O) { if (!d) return; guv('sifirla', function () {
      d.bitti = false; d.bosta = 0;
      if (d.kind === 3) { if (d.cuval) { esyaCikar(d, O, d.cuval); d.cuval = null; O.tepsiArtir('tz_cuval'); } plankKur(d, O); if (O.deneme >= 1) d.ipucuT = 0.8; }
      else if (d.kind === 4) { var n = d.esya.length; d.esya.slice().forEach(function (b) { esyaCikar(d, O, b); O.tepsiArtir(b.tz); }); d.dusen = 0; d.sakin = 0; if (O.deneme >= 1) d.ipucuT = 0.8; }
    }); },
    oto: function (d, O) { if (!d) return; guv('oto', function () {
      if (d.kind === 3) otoTahterevalli(d, O); else if (d.kind === 4) otoKule(d, O); else otoTeraz(d, O);
    }); },
    temizle: function (d, O) { if (!d) return; guv('temizle', function () { d.esya && d.esya.length && (d.esya = []); }); }
  };
  ADALAR.push(ADA);
  global.ADA_TERAZI = { mk: function (O, x, y) { return esyaYap(O, 'tz_cuval', x, y, { kutle: 4 }); }, slotAyarla: slotAyarla, otoTahterevalli: otoTahterevalli, T: T, L3: L3, MASA: MASA, ciz: cizEsya };
})(window);
