/* Feza'nın Keşif Treni — Mıknatıs Madeni (sira 3, bölüm 11–15). Sözleşme: SPEC.md §3
   Kural: mıknatıs metali çeker, tahtayı/plastiği çekmez; aynı uçlar iter, farklı uçlar çeker.
   Çekim kuvveti bu dosyada uygulanır (mesafeyle azalır, yalnız metal:true gövdeler). */
(function (global) {
  'use strict';
  var TAU = Math.PI * 2, KON = '#2b4a6b';
  var CB = 1.4;                       // 15. bölümdeki çubuk mıknatısın büyütme çarpanı
  var YUZ = 58;                       // at nalı mıknatısın uç (yüz) noktası, merkezin altında
  var KIRMIZI = '#e8483f', MAVI = '#3f7be8';

  function hata(k, e) { try { MF.hata('miknatis ' + k, e); if (e && e.stack && MF.bayrak && MF.bayrak.sessiz) console.warn(String(e.stack).split('\n').slice(0, 3).join(' | ')); } catch (x) {} }
  function sinir(v, a, b) { return v < a ? a : v > b ? b : v; }
  function dis(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function dolgu(c, renk, lw) { c.fillStyle = renk; c.fill(); c.lineWidth = lw || 3; c.strokeStyle = KON; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
  function gpx(O) { try { var g = O.motor.gravity; return g.y * (g.scale != null ? g.scale : 0.001) * 1e6 || 1000; } catch (e) { return 1000; } }
  function ivme(O, b, ax, ay) { O.M.Body.applyForce(b, b.position, { x: b.mass * ax * 1e-6, y: b.mass * ay * 1e-6 }); }
  function ses(O, ad, g) { try { O.ses && O.ses(ad, g); } catch (e) {} }
  function efekt(O, ad, x, y, o) { try { O.efekt && O.efekt(ad, x, y, o); } catch (e) {} }
  function glowSprite() {
    if (glowSprite.c) return glowSprite.c;
    var c = document.createElement('canvas'); c.width = c.height = 128; var g = c.getContext('2d');
    var r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, 'rgba(255,236,170,0.85)'); r.addColorStop(0.35, 'rgba(255,205,110,0.35)'); r.addColorStop(1, 'rgba(255,190,90,0)');
    g.fillStyle = r; g.fillRect(0, 0, 128, 128); return (glowSprite.c = c);
  }
  function parlat(c, x, y, r, a) { c.save(); c.globalAlpha = a; c.drawImage(glowSprite(), x - r, y - r, r * 2, r * 2); c.restore(); }
  function yildiz4(c, x, y, r, a, renk) {
    c.save(); c.globalAlpha = a; c.fillStyle = renk || '#fff6c8'; c.beginPath();
    c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r);
    c.fill(); c.restore();
  }

  // ---------------- kristal ----------------
  function kristal(c, x, y, s, renk, rot, a) {
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(s, s); if (a != null) c.globalAlpha = a;
    var P = function (pts) { c.beginPath(); c.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); };
    var G = [-26, 0, -30, -62, -6, -104, 22, -70, 26, 0];
    P(G); c.fillStyle = renk; c.fill();
    P([-26, 0, -30, -62, -6, -104, -4, 0]); c.fillStyle = 'rgba(255,255,255,0.38)'; c.fill();           // sol yüz: açık
    P([-4, 0, -6, -104, 22, -70, 26, 0]); c.fillStyle = 'rgba(70,40,150,0.24)'; c.fill();               // sağ yüz: koyu
    P([-30, -62, -6, -104, 22, -70, -2, -58]); c.fillStyle = 'rgba(255,255,255,0.32)'; c.fill();        // tepe yüzü
    P([-26, 0, -4, 0, -2, -26, -24, -22]); c.fillStyle = 'rgba(255,255,255,0.18)'; c.fill();            // tabanda iç ışık
    P(G); c.lineWidth = 3.2; c.strokeStyle = 'rgba(43,74,107,0.72)'; c.lineJoin = 'round'; c.stroke();
    c.beginPath(); c.moveTo(-6, -104); c.lineTo(-4, 0); c.moveTo(-30, -62); c.lineTo(-2, -58); c.moveTo(-2, -58); c.lineTo(22, -70);
    c.lineWidth = 2; c.strokeStyle = 'rgba(43,74,107,0.32)'; c.stroke();
    c.beginPath(); c.moveTo(-21, -52); c.lineTo(-12, -80); c.strokeStyle = 'rgba(255,255,255,0.92)'; c.lineWidth = 5; c.lineCap = 'round'; c.stroke();
    c.beginPath(); c.arc(-17, -35, 2.6, 0, TAU); c.fillStyle = 'rgba(255,255,255,0.9)'; c.fill();
    c.restore();
  }
  var KRIST = ['#b36bff', '#4fd6e0', '#ff7ab8', '#ffd25a', '#7aa6ff'];
  function kume(c, x, y, s, rot, tohum, tek) {
    var R = MF.rnd(tohum), n = tek ? 1 : 3 + (R() * 2 | 0);
    for (var i = 0; i < n; i++) {
      var a = (i - (n - 1) / 2) * 0.42 + (R() - 0.5) * 0.2, k = KRIST[(R() * KRIST.length) | 0], q = s * (0.55 + R() * 0.55);
      kristal(c, x + Math.sin(rot + a) * 0 + Math.cos(rot) * (i - (n - 1) / 2) * 34 * s, y + Math.sin(rot) * (i - (n - 1) / 2) * 34 * s, q, k, rot + a, 1);
    }
  }


  // ---------------- yer altı dekoru: mantar lamba, parlak taş, minik vagon ----------------
  var MANTAR = ['#ff9ec7', '#8fdcf5', '#ffd978', '#c9a8ff'];
  function mantar(c, x, y, s, renk, sq, yuz, parla) {
    if (parla) parlat(c, x, y - 78 * s, 84 * s, parla);
    c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = 'rgba(43,74,107,0.16)'; c.beginPath(); c.ellipse(0, 2, 30, 7, 0, 0, TAU); c.fill();
    c.beginPath(); dis(c, -13, -52, 26, 54, 12); dolgu(c, '#fff4e2', 3);
    if (yuz) {
      c.fillStyle = KON; c.beginPath(); c.arc(-5, -34, 2.8, 0, TAU); c.arc(5, -34, 2.8, 0, TAU); c.fill();
      c.strokeStyle = KON; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.arc(0, -29, 4.2, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
    }
    c.translate(0, -50); c.scale(1 + sq * 0.16, 1 - sq * 0.26);
    c.beginPath(); c.moveTo(-42, 4); c.quadraticCurveTo(-46, -50, 0, -52); c.quadraticCurveTo(46, -50, 42, 4); c.quadraticCurveTo(0, 14, -42, 4); c.closePath(); dolgu(c, renk, 3.4);
    c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.ellipse(-18, -26, 7, 5, -0.3, 0, TAU); c.ellipse(14, -34, 6, 4.5, 0.2, 0, TAU); c.ellipse(22, -12, 5, 4, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.ellipse(-24, -38, 4, 9, 0.5, 0, TAU); c.fill();
    c.restore();
  }
  var TASR = ['#bfa8ff', '#9fe3ff', '#ffc2da', '#fff0a8', '#a8f0d0'];
  function parlakTas(c, x, y, r, renk, kivilcim) {
    c.save(); c.translate(x, y);
    c.beginPath(); c.moveTo(-r, 0); c.quadraticCurveTo(-r * 0.9, -r * 0.95, 0, -r * 0.95); c.quadraticCurveTo(r * 0.95, -r * 0.9, r, 0); c.quadraticCurveTo(r * 0.5, r * 0.3, 0, r * 0.3); c.quadraticCurveTo(-r * 0.5, r * 0.3, -r, 0); c.closePath(); dolgu(c, renk, 2.6);
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(-r * 0.35, -r * 0.5, r * 0.28, r * 0.14, -0.4, 0, TAU); c.fill();
    if (kivilcim) yildiz4(c, r * 0.35, -r * 0.45, r * 0.45, 0.9, '#fffbe0');
    c.restore();
  }
  function minikVagon(c, x, y, t) {
    c.save(); c.translate(x, y);
    var sal = Math.sin(t * 6 + x * 0.03) * 0.8;
    [-26, 26].forEach(function (wx) { c.save(); c.translate(wx, -8); c.rotate(x / 9); c.beginPath(); c.arc(0, 0, 10, 0, TAU); dolgu(c, '#8f7fd0', 2.6); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 3.4, 0, TAU); c.fill(); c.restore(); });
    c.translate(0, sal);
    kristal(c, -18, -34, 0.3, '#ff7ab8', -0.2, 1); kristal(c, 6, -34, 0.4, '#4fd6e0', 0.1, 1); kristal(c, 26, -33, 0.28, '#ffd25a', 0.25, 1);
    c.beginPath(); c.moveTo(-42, -42); c.lineTo(42, -42); c.lineTo(34, -12); c.lineTo(-34, -12); c.closePath(); dolgu(c, '#b9a6ff', 3);
    c.beginPath(); dis(c, -46, -48, 92, 10, 4); dolgu(c, '#ffd45c', 2.6);
    c.restore();
  }
  function altDekor(c, x0, x1, y1) {
    var Rd = MF.rnd(311), i, j, yb, x;
    // yumuşak ışık havuzları
    for (i = 0; i < 9; i++) { var gx = x0 + (i + 0.4) * (x1 - x0) / 9, gy = 1010 + Rd() * 360; var gg = c.createRadialGradient(gx, gy, 0, gx, gy, 230); gg.addColorStop(0, 'rgba(255,255,255,0.42)'); gg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gg; c.fillRect(gx - 230, gy - 230, 460, 460); }
    // minik madenci rayı (y=1170) + kalın yosun bandı
    var yr = 1170;
    for (x = x0 - 20; x < x1 + 40; x += 46) { c.beginPath(); dis(c, x - 8, yr + 2, 16, 30, 5); dolgu(c, '#ffb3a7', 2.6); }
    c.beginPath(); c.moveTo(x0 - 20, yr); c.lineTo(x1 + 20, yr);
    c.lineCap = 'round'; c.strokeStyle = KON; c.lineWidth = 16; c.stroke(); c.strokeStyle = '#d8e4ff'; c.lineWidth = 10; c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 2.5; c.save(); c.translate(0, -2); c.stroke(); c.restore();
    for (x = x0 + 120; x < x1; x += 520) { c.strokeStyle = KON; c.lineWidth = 7; c.beginPath(); c.moveTo(x, yr - 4); c.lineTo(x, yr - 90); c.stroke(); c.beginPath(); dis(c, x - 20, yr - 120, 40, 36, 12); dolgu(c, '#ffe08a', 3); parlat(c, x, yr - 102, 70, 0.4); }
    // kristal tarlası (satır satır, aşağı büyür)
    for (yb = 962, j = 0; yb < y1 + 90; yb += 74, j++) {
      if (yb > 1100 && yb < 1215) continue;
      var sc = 0.55 + (yb - 940) / 1300, adet = Math.ceil((x1 - x0) / 330);
      for (i = 0; i < adet; i++) {
        x = x0 + (i + Rd() * 0.9) * 330 + (j % 2) * 120;
        if (Rd() < 0.35) continue;
        var q = sc * (0.6 + Rd() * 0.5);
        parlat(c, x, yb - 50 * q, 92 * q, 0.34); kume(c, x, yb, q, 0, 100 + j * 13 + i, Rd() < 0.3);
      }
    }
    // mantar lambalar + parlak taşlar
    for (yb = 940, j = 0; yb < y1 + 90; yb += 62, j++) {
      if (yb > 1100 && yb < 1215) continue;
      var sc2 = 0.62 + (yb - 940) / 1400;
      for (i = 0; i < 4; i++) {
        x = x0 + Rd() * (x1 - x0);
        if (Rd() < 0.5) mantar(c, x, yb + Rd() * 40, sc2 * (0.7 + Rd() * 0.4), MANTAR[(Rd() * 4) | 0], 0, false, 0.33);
        else parlakTas(c, x, yb + 20 + Rd() * 30, (13 + Rd() * 19) * sc2, TASR[(Rd() * 5) | 0], Rd() < 0.45);
      }
    }
  }

  // ---------------- arka plan (önbellekli) ----------------
  var bgC = null, bgKey = '', bgOge = null;
  function bgYap(W, H, Kc) {
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H; var c = cv.getContext('2d');
    var s = Kc.s; c.setTransform(s, 0, 0, s, Kc.ox, Kc.oy);
    var x0 = -Kc.ox / s - 20, x1 = (W - Kc.ox) / s + 20, y0 = -Kc.oy / s - 20, y1 = (H - Kc.oy) / s + 20, i, R;
    var g = c.createLinearGradient(0, y0, 0, y1), st = [[0, '#b7a4f5'], [380, '#d3bcf7'], [760, '#f3c9e6'], [1000, '#ffe3cf']];
    st.forEach(function (p) { g.addColorStop(sinir((p[0] - y0) / (y1 - y0), 0, 1), p[1]); });
    c.fillStyle = g; c.fillRect(x0, y0, x1 - x0, y1 - y0);
    // kaya dokusu
    R = MF.rnd(5);
    for (i = 0; i < 110; i++) {
      var rx = x0 + R() * (x1 - x0), ry = y0 + R() * (900 - y0), rr = 30 + R() * 110;
      c.fillStyle = (i % 2 ? 'rgba(255,255,255,0.14)' : 'rgba(150,120,220,0.08)');
      c.beginPath(); c.ellipse(rx, ry, rr, rr * (0.6 + R() * 0.4), R() * 3, 0, TAU); c.fill();
    }
    // sıcak ışık havuzları
    var pools = [[470, 330, 460], [1130, 380, 480], [800, 160, 380], [60, 600, 300], [1540, 560, 300]], p;
    for (i = 0; i < pools.length; i++) { p = pools[i]; var gg = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], p[2]); gg.addColorStop(0, 'rgba(255,255,255,0.55)'); gg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gg; c.fillRect(p[0] - p[2], p[1] - p[2], p[2] * 2, p[2] * 2); }
    // duvardaki büyük silik kristaller
    var bk = [[250, 560, 1.7, 0.2, 0], [640, 545, 1.4, -0.15, 1], [1000, 620, 1.9, 0.12, 2], [1380, 520, 2.3, -0.2, 3], [480, 250, 1.4, 0.4, 4], [1180, 250, 1.5, -0.35, 2]];
    bk.forEach(function (b) { parlat(c, b[0], b[1] - 80 * b[2] / 2, 150 * b[2] / 1.7, 0.5); kristal(c, b[0], b[1], b[2], KRIST[b[4]], b[3], 0.88); });
    // arkada yumuşak kaya tepeleri (derinlik)
    [[0.0, 700, '#d6c4fb', 90], [0.5, 760, '#e8d2f8', 70]].forEach(function (L2, li) {
      var Rt = MF.rnd(60 + li); c.beginPath(); c.moveTo(x0, 900);
      for (var hx = x0; hx <= x1 + 80; hx += 80) c.quadraticCurveTo(hx + 40, L2[1] - L2[3] * (0.4 + Rt() * 0.8) + li * 20, hx + 80, L2[1] + 30 * Math.sin(hx * 0.01 + li) + 40);
      c.lineTo(x1 + 80, 900); c.closePath(); c.fillStyle = L2[2]; c.fill(); c.lineWidth = 3.4; c.strokeStyle = 'rgba(43,74,107,0.4)'; c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(x0, 860, x1 - x0, 40);
    });
    // yan şeritlerde tünel girişleri
    [[-210, 1], [1810, -1]].forEach(function (t) {
      var tx = t[0];
      c.beginPath(); c.moveTo(tx - 150, 880); c.lineTo(tx - 150, 560); c.quadraticCurveTo(tx, 380, tx + 150, 560); c.lineTo(tx + 150, 880); c.closePath();
      var tg = c.createRadialGradient(tx, 760, 10, tx, 760, 220); tg.addColorStop(0, '#fff3c4'); tg.addColorStop(0.55, '#ffc9a8'); tg.addColorStop(1, '#c9a8f0');
      c.fillStyle = tg; c.fill(); c.lineWidth = 12; c.strokeStyle = '#8fd9bd'; c.stroke(); c.lineWidth = 3.5; c.strokeStyle = KON; c.stroke();
    });
    // tavan: sarkıtlar
    R = MF.rnd(19);
    for (i = 0; i < 26; i++) {
      var sx = x0 + (i + R() * 0.8) * (x1 - x0) / 26, sh = 50 + R() * 90, sw = 30 + R() * 28;
      c.beginPath(); c.moveTo(sx - sw, y0 - 10); c.quadraticCurveTo(sx - sw * 0.2, y0 + sh * 0.6, sx, y0 + sh); c.quadraticCurveTo(sx + sw * 0.2, y0 + sh * 0.6, sx + sw, y0 - 10); c.closePath();
      c.fillStyle = (i % 2 ? '#c9b8fb' : '#d8c9ff'); c.fill(); c.lineWidth = 3; c.strokeStyle = 'rgba(43,74,107,0.5)'; c.stroke();
      c.beginPath(); c.moveTo(sx - sw * 0.45, y0 + 4); c.quadraticCurveTo(sx - sw * 0.2, y0 + sh * 0.5, sx - sw * 0.04, y0 + sh * 0.8); c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineCap = 'round'; c.stroke();
    }
    // tavandan sarkan kristaller
    [[130, 1], [430, 2], [760, 3], [1060, 4], [1330, 5], [1520, 6]].forEach(function (k2, n) {
      var cx = k2[0], cy = y0 + 40 + (n % 2) * 16;
      parlat(c, cx, cy + 50, 90, 0.45); kume(c, cx, cy, 0.62, Math.PI, 40 + k2[1], false);
    });
    // zemin
    var zg = c.createLinearGradient(0, 880, 0, y1); zg.addColorStop(0, '#9fe0c6'); zg.addColorStop(0.12, '#8bd6bb'); zg.addColorStop(1, '#a9dcf0');
    c.fillStyle = zg; c.fillRect(x0, 880, x1 - x0, y1 - 880);
    c.beginPath(); c.moveTo(x0, 880); for (var zx = x0; zx <= x1; zx += 40) c.lineTo(zx, 880 + (Math.sin(zx * 0.05) * 3));
    c.lineTo(x1, 896); c.lineTo(x0, 896); c.closePath(); c.fillStyle = '#fff0c4'; c.fill();
    c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(x0, 880, x1 - x0, 5);
    R = MF.rnd(81);
    for (i = 0; i < 40; i++) { var px = x0 + R() * (x1 - x0), py = 905 + R() * (y1 - 905); c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.ellipse(px, py, 18 + R() * 26, 7 + R() * 8, 0, 0, TAU); c.fill(); }
    // zemin kristalleri (kenarlarda)
    [[-70, 0.8, 1], [-160, 1.1, 2], [1670, 0.9, 3], [1760, 1.2, 4], [40, 0.45, 5], [1565, 0.5, 6]].forEach(function (k2) { parlat(c, k2[0], 820, 80 * k2[1], 0.4); kume(c, k2[0], 884, k2[1], 0, 70 + k2[2], false); });
    altDekor(c, x0, x1, y1);
    // oyuncak borular: lavanta kiriş, nane direkler
    c.beginPath(); dis(c, x0 - 10, -14, x1 - x0 + 20, 54, 20); dolgu(c, '#b9a6ff', 3.6);
    c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); dis(c, x0, -6, x1 - x0, 11, 5); c.fill();
    c.fillStyle = 'rgba(80,60,160,0.18)'; c.fillRect(x0, 30, x1 - x0, 6);
    [-56, 1656].forEach(function (px) {
      c.beginPath(); dis(c, px - 30, 26, 60, 860, 26); dolgu(c, '#7fd8b4', 3.6);
      c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); dis(c, px - 20, 60, 11, 780, 5); c.fill();
      c.beginPath(); dis(c, px - 38, 26, 76, 30, 14); dolgu(c, '#ffd45c', 3.4);
    });
    // fenerler
    bgOge = [[-56, 420], [1656, 420], [84, 190], [1516, 190]];
    bgOge.forEach(function (f, n) {
      var fx = f[0], fy = f[1];
      c.strokeStyle = KON; c.lineWidth = 4; c.beginPath(); c.moveTo(fx, n < 2 ? fy - 40 : 40); c.lineTo(fx, fy - 30); c.stroke();
      parlat(c, fx, fy, 120, 0.7);
      c.beginPath(); dis(c, fx - 20, fy - 30, 40, 56, 12); dolgu(c, '#ffe08a', 3);
      c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(fx - 6, fy - 8, 5, 10, 0, 0, TAU); c.fill();
      c.beginPath(); dis(c, fx - 24, fy - 38, 48, 12, 5); dolgu(c, '#ff8a7a', 3); c.beginPath(); dis(c, fx - 24, fy + 22, 48, 10, 5); dolgu(c, '#ff8a7a', 3);
    });
    return cv;
  }
  function arkaPlan(ctx, W, H, Kc, t) {
    try {
      var key = W + 'x' + H + '/' + Kc.s.toFixed(3) + '/' + Math.round(Kc.ox) + '/' + Math.round(Kc.oy);
      if (!bgC || bgKey !== key) { bgC = bgYap(W, H, Kc); bgKey = key; }
      ctx.drawImage(bgC, 0, 0, W, H);
      ctx.save(); ctx.setTransform(Kc.s, 0, 0, Kc.s, Kc.ox, Kc.oy);
      // yumuşak ışık nefesi + kristal parıltıları (yanıp sönme yok, yavaş)
      for (var i = 0; i < bgOge.length; i++) parlat(ctx, bgOge[i][0], bgOge[i][1], 110, 0.16 + 0.05 * Math.sin(t * 0.9 + i * 1.7));
      var tw = [[250, 500], [700, 400], [1000, 560], [1390, 450], [480, 190], [1180, 200], [130, 820], [1560, 830]];
      for (i = 0; i < tw.length; i++) { var ph = Math.sin(t * 0.8 + i * 2.1); if (ph > 0) yildiz4(ctx, tw[i][0], tw[i][1], 8 + 8 * ph, 0.8 * ph, '#fff6d0'); }
      var vx0 = Kc.vx0 != null ? Kc.vx0 : -(Kc.ox / Kc.s) - 80, vw = W / Kc.s + 160, vx = vx0 + ((t * 34) % vw);
      minikVagon(ctx, vx, 1170, t); minikVagon(ctx, vx - 112, 1170, t + 1);
      ctx.restore();
    } catch (e) { hata('arkaPlan', e); }
  }

  // ---------------- köstebek dost ----------------
  function elp(c, x, y, rx, ry, renk, lw, rot) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); if (lw) dolgu(c, renk, lw); else { c.fillStyle = renk; c.fill(); } }
  function kostebek(c, x, y, s, t, o) {
    o = o || {}; var yon = o.yon || 1, sev = !!o.sevin, uyku = !!o.uyku, faz = o.faz || 0;
    var bob = Math.sin(t * (sev ? 7 : 2.2) + faz) * (sev ? 5 : 1.5), yurur = !!o.yurur;
    c.save(); c.translate(x, y); c.scale(yon * s, s);
    c.fillStyle = 'rgba(43,74,107,0.18)'; c.beginPath(); c.ellipse(0, 2, 50, 9, 0, 0, TAU); c.fill();
    c.translate(0, -Math.abs(bob) * (yurur ? 1.3 : 1) - (o.zip || 0));
    var ay = yurur ? Math.sin(t * 12 + faz) * 5 : 0;
    // ayaklar
    [[-19, -ay], [19, ay]].forEach(function (f) {
      elp(c, f[0], -5 + f[1], 18, 10, '#f2b3ac', 3);
      c.strokeStyle = '#fff'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(f[0] - 6, -2 + f[1]); c.lineTo(f[0] - 6, 3 + f[1]); c.moveTo(f[0] + 4, -2 + f[1]); c.lineTo(f[0] + 4, 3 + f[1]); c.stroke();
    });
    // gövde
    c.beginPath(); c.ellipse(0, -44, 43, 47, 0, 0, TAU); dolgu(c, '#a597e6', 3.4);
    c.fillStyle = 'rgba(80,60,170,0.20)'; c.beginPath(); c.ellipse(14, -36, 28, 38, 0, -0.9, 1.9); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.ellipse(-26, -56, 7, 20, 0.25, 0, TAU); c.fill();
    elp(c, 0, -38, 26, 33, '#fbeaf2'); elp(c, -8, -50, 8, 12, 'rgba(255,255,255,0.7)', 0, 0.3);
    // kollar
    var kol = function (sx) {
      c.save(); c.translate(sx * 41, -52); c.rotate(sev ? -sx * 2.4 : (sx * 0.5 + (yurur ? Math.sin(t * 12 + faz + sx) * 0.3 : 0)));
      elp(c, 0, 8, 12, 21, '#a597e6', 3); elp(c, -3, 2, 3, 10, 'rgba(255,255,255,0.4)', 0, 0.1);
      elp(c, 0, 27, 14, 10, '#f2b3ac', 3);
      c.strokeStyle = '#fff'; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-6, 32); c.lineTo(-6, 38); c.moveTo(0, 34); c.lineTo(0, 40); c.moveTo(6, 32); c.lineTo(6, 38); c.stroke();
      c.restore();
    };
    kol(-1); kol(1);
    // baş
    c.beginPath(); c.ellipse(0, -84, 39, 34, 0, 0, TAU); dolgu(c, '#a597e6', 3.4);
    c.fillStyle = 'rgba(255,255,255,0.32)'; c.beginPath(); c.ellipse(-22, -98, 9, 5, -0.5, 0, TAU); c.fill();
    elp(c, 0, -73, 23, 16, '#fbeaf2');
    // yanaklar
    c.fillStyle = 'rgba(255,120,150,0.5)'; c.beginPath(); c.ellipse(-27, -75, 8, 5.5, 0, 0, TAU); c.ellipse(27, -75, 8, 5.5, 0, 0, TAU); c.fill();
    // bıyık
    c.strokeStyle = 'rgba(43,74,107,0.5)'; c.lineWidth = 1.8; c.lineCap = 'round'; c.beginPath();
    [-1, 1].forEach(function (e) { c.moveTo(e * 17, -70); c.lineTo(e * 34, -73); c.moveTo(e * 17, -66); c.lineTo(e * 33, -64); }); c.stroke();
    // ağız
    if (sev) {
      c.beginPath(); c.moveTo(-11, -66); c.quadraticCurveTo(0, -50, 11, -66); c.quadraticCurveTo(0, -62, -11, -66); c.closePath(); dolgu(c, '#c2455f', 2.4);
      c.save(); c.clip(); elp(c, 0, -53, 7, 5, '#ff9fb2'); c.restore();
    } else {
      c.strokeStyle = KON; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -68); c.lineTo(0, -64); c.stroke();
      c.beginPath(); c.arc(-5, -64, 5, 0.1 * Math.PI, 0.95 * Math.PI); c.stroke(); c.beginPath(); c.arc(5, -64, 5, 0.05 * Math.PI, 0.9 * Math.PI); c.stroke();
      c.beginPath(); dis(c, -3.4, -61, 6.8, 7, 2.5); dolgu(c, '#fff', 2);
    }
    // burun
    elp(c, 0, -78, 10, 7.5, '#f7849e', 2.6); elp(c, -3, -80.5, 3.4, 2, 'rgba(255,255,255,0.85)', 0, -0.3);
    // gözler
    var kirp = (!uyku) && (((t + faz) % 4.2) < 0.13);
    [-1, 1].forEach(function (e) {
      var ex = e * 16, ey = -93;
      if (uyku || kirp || sev) {
        c.strokeStyle = KON; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath();
        if (sev) c.arc(ex, ey + 4, 7, 1.15 * Math.PI, 1.85 * Math.PI); else c.arc(ex, ey - 2, 7, 0.1 * Math.PI, 0.9 * Math.PI);
        c.stroke();
      } else {
        elp(c, ex, ey, 8.4, 9.6, '#fff', 2.4);
        elp(c, ex + 0.5, ey + 1, 6, 7, KON); elp(c, ex + 0.5, ey + 2, 3.2, 3, '#4f7fb0');
        c.fillStyle = '#fff'; c.beginPath(); c.arc(ex - 2, ey - 2.4, 2.6, 0, TAU); c.arc(ex + 2.6, ey + 3, 1.3, 0, TAU); c.fill();
        c.strokeStyle = 'rgba(43,74,107,0.6)'; c.lineWidth = 2.4; c.beginPath(); c.arc(ex, ey - 14, 8, 1.2 * Math.PI, 1.8 * Math.PI); c.stroke();
      }
    });
    // kask + lamba
    c.beginPath(); c.moveTo(-36, -104); c.quadraticCurveTo(-33, -140, 0, -142); c.quadraticCurveTo(33, -140, 36, -104); c.closePath(); dolgu(c, '#ffd84a', 3.2);
    c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.ellipse(-16, -126, 7, 12, 0.5, 0, TAU); c.fill();
    c.fillStyle = 'rgba(240,150,30,0.35)'; c.beginPath(); c.moveTo(14, -134); c.quadraticCurveTo(30, -130, 33, -106); c.lineTo(20, -106); c.closePath(); c.fill();
    c.beginPath(); dis(c, -40, -111, 80, 10, 5); dolgu(c, '#ffb62e', 3);
    c.beginPath(); c.arc(0, -126, 10, 0, TAU); dolgu(c, '#fffbd2', 2.5); elp(c, -3, -129, 3.5, 2.5, '#fff', 0, -0.4);
    c.restore();
    parlat(c, x + yon * 0, y - (126 + (o.zip || 0)) * s, 80 * s, 0.4);
  }

  // ---------------- mıknatıslar ----------------
  function nalCiz(c, x, y, s, aktif, t) {
    c.save(); c.translate(x, y); c.scale(s, s);
    if (aktif) { parlat(c, -41, YUZ, 80, 0.55); parlat(c, 41, YUZ, 80, 0.55); }
    var yol = function () { c.beginPath(); c.moveTo(-41, 44); c.lineTo(-41, -4); c.arc(0, -4, 41, Math.PI, 0); c.lineTo(41, 44); };
    c.lineCap = 'butt'; c.lineJoin = 'round';
    yol(); c.strokeStyle = KON; c.lineWidth = 46; c.stroke();
    yol(); c.strokeStyle = aktif ? '#ee4a40' : '#d4574f'; c.lineWidth = 38; c.stroke();
    yol(); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 7; c.save(); c.translate(-8, -5); c.stroke(); c.restore();
    [-41, 41].forEach(function (px) {
      c.beginPath(); dis(c, px - 23, 34, 46, 24, 5); dolgu(c, '#dfe6f0', 3.2);
      c.fillStyle = 'rgba(255,255,255,0.7)'; c.fillRect(px - 16, 38, 8, 14);
    });
    c.restore();
  }
  function cubukCiz(c, x, y, ang, t, anim) {   // çubuk mıknatıs; alt yarı (ang=0): kırmızı, üst yarı: mavi
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(CB, CB);
    var W = 80, H = 224;
    c.beginPath(); dis(c, -W / 2, 0, W, H / 2, 10); dolgu(c, KIRMIZI, 3.4);
    c.beginPath(); dis(c, -W / 2, -H / 2, W, H / 2, 10); dolgu(c, MAVI, 3.4);
    c.beginPath(); dis(c, -W / 2 + 6, 6, 10, H / 2 - 18, 4); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fill();
    c.beginPath(); dis(c, -W / 2 + 6, -H / 2 + 12, 10, H / 2 - 18, 4); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fill();
    c.beginPath(); dis(c, -W / 2 - 3, H / 2 - 20, W + 6, 20, 6); dolgu(c, '#dfe6f0', 3);
    c.beginPath(); dis(c, -W / 2 - 3, -H / 2, W + 6, 20, 6); dolgu(c, '#dfe6f0', 3);
    c.restore();
  }

  // ---------------- tabela / kap ----------------
  function tabelaCiz(c, st, x, y, t) {
    var L = st.hedefListe, n = L.length, w = n * 84 + 26, i;
    c.save(); c.translate(x, y);
    var TS = 1.45, wz = w * TS / 2 - 38;
    c.strokeStyle = KON; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(-wz, -60); c.lineTo(-wz, -y + 112); c.moveTo(wz, -60); c.lineTo(wz, -y + 112); c.stroke();
    c.strokeStyle = '#b9a6ff'; c.lineWidth = 4; c.beginPath(); c.moveTo(-wz, -60); c.lineTo(-wz, -y + 112); c.moveTo(wz, -60); c.lineTo(wz, -y + 112); c.stroke();
    c.scale(TS, TS);
    c.beginPath(); dis(c, -w / 2, -50, w, 104, 52); dolgu(c, '#ffffff', 3.6);
    c.beginPath(); dis(c, -w / 2 + 8, -42, w - 16, 88, 44); c.fillStyle = '#efe9ff'; c.fill();
    for (i = 0; i < n; i++) {
      var e = L[i], ix = -w / 2 + 13 + 42 + i * 84, tes = !!(e.b && e.b.teslim);
      c.beginPath(); c.arc(ix, 2, 36, 0, TAU); c.fillStyle = tes ? '#fff4b0' : 'rgba(255,255,255,0.8)'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = KON; c.stroke();
      c.save(); c.translate(ix, 2); c.globalAlpha = tes ? 1 : 0.34; var isc = (e.tip === 'kasik' || e.tip === 'anahtar' || e.tip === 'tahta_kasik') ? 0.46 : 0.62; c.scale(isc, isc);
      try { esyaCizTip(c, e.tip, 0, 0, e.tip === 'civi' ? 0.5 : 0, e.ol || 1); } catch (er) {}
      c.restore();
      if (tes) {
        c.beginPath(); c.arc(ix + 24, -26, 14, 0, TAU); dolgu(c, '#59c46a', 2.5);
        c.strokeStyle = '#fff'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(ix + 17, -26); c.lineTo(ix + 22, -20); c.lineTo(ix + 31, -33); c.stroke();
      }
    }
    c.restore();
  }
  function kapYap(st, O, tur, cx, w, rim) {
    var B = O.M.Bodies, e = 24, fl = 880, sol = B.rectangle(cx - w / 2 + e / 2, (rim + fl) / 2, e, fl - rim, { isStatic: true, friction: 0.5, collisionFilter: { category: 4 } });
    var sag = B.rectangle(cx + w / 2 - e / 2, (rim + fl) / 2, e, fl - rim, { isStatic: true, friction: 0.5, collisionFilter: { category: 4 } });
    O.ekle([sol, sag]); st.govdeler.push(sol, sag);
    var k = { tur: tur, cx: cx, w: w, rim: rim, e: e, ix1: cx - w / 2 + e, ix2: cx + w / 2 - e };
    st.kap = k;
    st.birakB = { x1: k.ix1 + 34, x2: k.ix2 - 34, y1: 190, y2: rim + 170 };
    return k;
  }
  function kapIci(k, b) { var p = b.position; return p.x > k.ix1 + 4 && p.x < k.ix2 - 4 && p.y > k.rim + 20 && p.y < 905; }
  function kapAlt(c, k, t) {
    c.save();
    if (k.kapA > 0.01) {   // kazanınca kapak arkaya doğru açılır (öne bakan görünüş)
      var kx = k.cx - k.w / 2, hb = k.rim - (k.tur === 'sandik' ? 40 : 14), lh = 118 * k.kapA, sd = k.tur === 'sandik';
      c.globalAlpha = Math.min(1, k.kapA * 3);
      c.beginPath(); c.moveTo(kx + 16, hb); c.lineTo(kx + k.w - 16, hb); c.lineTo(kx + k.w - 38, hb - lh); c.lineTo(kx + 38, hb - lh); c.closePath(); dolgu(c, sd ? '#ff8a7a' : '#d4eaff', 3.6);
      c.beginPath(); c.moveTo(kx + 42, hb - 10); c.lineTo(kx + k.w - 42, hb - 10); c.lineTo(kx + k.w - 56, hb - lh + 14); c.lineTo(kx + 56, hb - lh + 14); c.closePath(); c.fillStyle = sd ? '#ffb3a7' : '#eef7ff'; c.fill();
      if (sd) { c.beginPath(); dis(c, kx + 38, hb - lh - 4, k.w - 76, 14, 6); dolgu(c, '#ffd45c', 3); }
      c.globalAlpha = 1;
    }
    if (k.tur === 'sandik') {
      c.beginPath(); dis(c, k.cx - k.w / 2 + 14, k.rim - 56, k.w - 28, 64, 14); dolgu(c, '#ff8a7a', 3.4);
      c.beginPath(); dis(c, k.cx - k.w / 2 + 28, k.rim - 44, k.w - 56, 46, 8); c.fillStyle = '#ffb3a7'; c.fill();
    }
    c.beginPath(); dis(c, k.ix1, k.rim, k.ix2 - k.ix1, 880 - k.rim, 6); c.fillStyle = k.tur === 'sandik' ? '#6a4f9a' : '#4d6b9e'; c.fill();
    c.restore();
  }
  function kapUst(c, k, t, tam) {
    c.save(); var x = k.cx - k.w / 2, w = k.w, h = 880 - k.rim;
    if (k.tur === 'sandik') {
      c.globalAlpha = 0.62; c.beginPath(); dis(c, x, k.rim, w, h, 12); dolgu(c, '#ff9d8c', 3.6); c.globalAlpha = 1;
      c.save(); c.beginPath(); dis(c, x, k.rim, w, h, 12); c.clip();
      c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 2; for (var i = 1; i < 5; i++) { c.beginPath(); c.moveTo(x, k.rim + i * h / 5); c.lineTo(x + w, k.rim + i * h / 5); c.stroke(); }
      c.restore();
      [0.14, 0.86].forEach(function (f) { c.beginPath(); dis(c, x + w * f - 16, k.rim, 32, h, 4); dolgu(c, '#ffe38a', 3); });
      c.beginPath(); dis(c, x - 6, k.rim - 6, w + 12, 30, 10); dolgu(c, '#ffd45c', 3.4);
      c.beginPath(); dis(c, x - 4, 880 - 22, w + 8, 24, 8); dolgu(c, '#ffd45c', 3.2);
      c.beginPath(); c.arc(k.cx, k.rim + 74, 22, 0, TAU); dolgu(c, '#fff0a8', 3);
      c.fillStyle = KON; c.beginPath(); c.arc(k.cx, k.rim + 70, 5, 0, TAU); c.fill(); c.fillRect(k.cx - 3, k.rim + 70, 6, 14);
      // mıknatıs amblemi
      c.save(); c.translate(k.cx, k.rim + 150); nalCiz(c, 0, 0, 0.42, false, t); c.restore();
    } else {
      c.globalAlpha = 0.6; c.beginPath(); dis(c, x, k.rim, w, h, 10); dolgu(c, '#8fc4f4', 3.6); c.globalAlpha = 1;
      c.fillStyle = 'rgba(255,255,255,0.22)'; c.fillRect(x + 22, k.rim + 30, 18, h - 60);
      [0.35, 0.72].forEach(function (f) { c.beginPath(); dis(c, x - 3, k.rim + h * f, w + 6, 14, 5); dolgu(c, '#d4eaff', 3); });
      c.beginPath(); dis(c, x - 8, k.rim - 8, w + 16, 24, 9); dolgu(c, '#e8f4ff', 3.4);
      [0.12, 0.5, 0.88].forEach(function (f) { c.fillStyle = '#6b7da0'; c.beginPath(); c.arc(x + w * f, k.rim + 4, 4, 0, TAU); c.fill(); });
      c.save(); c.translate(k.cx, k.rim + 130); nalCiz(c, 0, 0, 0.4, false, t); c.restore();
    }
    c.restore();
  }

  // ---------------- vinç ----------------
  function vincCiz(c, st, t) {
    var x = st.mx, y = st.my, s = st.ms;
    c.save();
    c.beginPath(); c.rect(-300, 92, 2200, 26); dolgu(c, '#c9bdf7', 3);
    c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(-300, 95, 2200, 6);
    c.fillStyle = '#8f7fd0'; for (var i = -280; i < 1900; i += 70) { c.beginPath(); c.arc(i, 112, 3.5, 0, TAU); c.fill(); }
    c.strokeStyle = KON; c.lineWidth = 5; c.beginPath(); c.moveTo(x, 118); c.lineTo(x, y - 48 * s); c.stroke();
    c.strokeStyle = '#a7b2cc'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 1.5, 118); c.lineTo(x - 1.5, y - 48 * s); c.stroke();
    c.beginPath(); dis(c, x - 40, 78, 80, 48, 10); dolgu(c, '#ffd45c', 3.4);
    c.fillStyle = KON; c.beginPath(); c.arc(x - 24, 126, 11, 0, TAU); c.arc(x + 24, 126, 11, 0, TAU); c.fill();
    c.beginPath(); c.arc(x, 102, 10, 0, TAU); dolgu(c, '#fff3b0', 2.5);
    c.beginPath(); dis(c, x - 10, y - 66 * s, 20, 24 * s, 5); dolgu(c, '#c9bdf7', 3);
    nalCiz(c, x, y, s, st.aktif && !st.serbest, t);
    c.restore();
  }
  function dalgaCiz(c, st, t) {
    if (!(st.aktif && !st.serbest)) return;
    var fx = st.mx, fy = st.my + YUZ * st.ms;
    c.save(); c.lineCap = 'round';
    for (var i = 0; i < 3; i++) {
      var ph = ((t * 0.55 + i / 3) % 1), r = 36 + ph * 150 * st.ms;
      c.globalAlpha = Math.sin(ph * Math.PI) * 0.38; c.strokeStyle = '#fff2b0'; c.lineWidth = 5;
      c.beginPath(); c.arc(fx, fy, r, 0.12 * Math.PI, 0.88 * Math.PI); c.stroke();
    }
    c.restore();
  }
  function cekilenCiz(st, c, t) {
    var L = st.esy;
    for (var i = 0; i < L.length; i++) {
      var b = L[i]; if (b.cekim > 0.02 && !b.yapisik) parlat(c, b.position.x, b.position.y, b.rad * 2.4 + 20, Math.min(0.75, b.cekim * 1.4));
      else if (b.yapisik) parlat(c, b.position.x, b.position.y, b.rad * 2.2 + 14, 0.4);
    }
  }

  // ---- gümüş anahtar (esyalar.js'deki altın anahtar yerine: metal = hep gümüş-gri) ----
  var ANH = {};
  function anahtarSprite(s) {
    var key = Math.round(s * 20); if (ANH[key]) return ANH[key];
    var RES = 3, W = Math.ceil((80 * s + 24) * RES), H = Math.ceil((34 * s + 24) * RES), cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var c = cv.getContext('2d'); c.setTransform(RES * s, 0, 0, RES * s, W / 2, H / 2);
    c.fillStyle = 'rgba(43,74,107,0.26)'; c.beginPath(); c.ellipse(0, 18, 35, 5, 0, 0, TAU); c.fill();
    var gum = '#d3dde9', kn = '#2b4a6b', rr = function (x, y, w, h, r) { c.beginPath(); dis(c, x, y, w, h, r); };
    var par = function (x, y, rx, ry, rot, a) { c.save(); c.fillStyle = 'rgba(255,255,255,' + a + ')'; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); c.restore(); };
    var parca = function (x, y, w, h, r) { rr(x, y, w, h, r); c.fillStyle = gum; c.fill(); c.lineWidth = 5; c.strokeStyle = kn; c.lineJoin = 'round'; c.stroke(); };
    parca(-18, -4, 58, 9, 4); parca(27, 4, 8, 13, 2); parca(16, 4, 7, 9, 2);
    c.beginPath(); c.arc(-26, 0, 15, 0, TAU); c.moveTo(-19, 0); c.arc(-26, 0, 7, 0, TAU, true); c.fillStyle = gum; c.fill('evenodd');
    c.save(); c.beginPath(); c.arc(-26, 0, 15, 0, TAU); c.moveTo(-19, 0); c.arc(-26, 0, 7, 0, TAU, true); c.clip('evenodd');
    var g = c.createLinearGradient(-40, -15, -12, 15); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(70,90,120,.35)'); c.fillStyle = g; c.fillRect(-45, -17, 40, 34); c.restore();
    c.beginPath(); c.arc(-26, 0, 15, 0, TAU); c.moveTo(-19, 0); c.arc(-26, 0, 7, 0, TAU, true); c.lineWidth = 5; c.strokeStyle = kn; c.stroke();
    par(-32, -8, 5, 2.4, -0.7, 0.9); par(0, -2, 14, 1.4, 0, 0.85); par(32, 0, 3, 1, 0, 0.7);
    return (ANH[key] = { cv: cv, ox: W / (2 * RES * s) * s, oy: H / (2 * RES * s) * s, k: RES });
  }
  function anahtarCiz(c, x, y, aci, s) {
    var sp = anahtarSprite(s || 1); c.save(); c.translate(x, y); c.rotate(aci || 0);
    c.drawImage(sp.cv, -sp.cv.width / sp.k / 2, -sp.cv.height / sp.k / 2, sp.cv.width / sp.k, sp.cv.height / sp.k); c.restore();
  }
  function esyaCiz(c, b) { if (b.esya === 'anahtar') anahtarCiz(c, b.position.x, b.position.y, b.angle, b.olcek || 1); else ESYA.ciz(c, b); }
  function esyaCizTip(c, tip, x, y, aci, ol) { if (tip === 'anahtar') anahtarCiz(c, x, y, aci, ol || 1); else ESYA.cizTip(c, tip, x, y, aci, ol); }
  function govdeCiz(st, c) {
    var L = st.esy;
    for (var i = 0; i < L.length; i++) { if (L[i].gizle) continue; try { esyaCiz(c, L[i]); } catch (e) { hata('ciz', e); } }
  }

  // ---------------- ortak durum / dünya ----------------
  function yeniDurum(O, adNo) {
    var st = { adNo: adNo, t: 0, mx: 800, my: 300, hx: 800, hy: 300, aktif: false, serbest: false, ms: 1.63, maxTasi: 6, tutulan: [], esy: [], govdeler: [], hedefListe: [],
      bos: 0, bitti: false, kazT: -1, sev: { kos: -99, man1: -99, man2: -99, kri: -99 }, kutlaT: -1, kalpN: 0, yut: false, pf: { x: 800, y: 360 }, pfDown: false, otoGen: null, otoBekle: 0, ilkEl: true, kutla: 0, birakB: null, kap: null, gomulu: null, son: 0, balTik: -1 };
    var B = O.M.Bodies;
    var zem = B.rectangle(800, 940, 3600, 120, { isStatic: true, friction: 0.8, label: 'miknatis_zemin' });
    var sol = B.rectangle(-60, 300, 120, 2400, { isStatic: true, friction: 0.2 });
    var sag = B.rectangle(1660, 300, 120, 2400, { isStatic: true, friction: 0.2 });
    O.ekle([zem, sol, sag]); st.govdeler.push(zem, sol, sag);
    return st;
  }
  function esyaYap(st, O, tip, x, y, ol, aci) {
    var g = ESYA.yap(O, tip, x, y, { olcek: ol || 1, aci: aci || 0 });
    var bb = g.bounds; g.rad = Math.max(bb.max.x - bb.min.x, bb.max.y - bb.min.y) / 2; g.hyy = (bb.max.y - bb.min.y) / 2;
    g.tipAd = tip; g.ol = ol || 1; st.esy.push(g); return g;
  }
  function hedefEkle(st, g) { st.hedefListe.push({ tip: g.tipAd, ol: g.ol, b: g }); }


  // ---------------- dokun-sevin sürprizleri (köstebek, mantar lamba, kristal tarlası) ----------------
  var MAN1 = { x: 560, y: 1040 }, MAN2 = { x: 1215, y: 1060 }, KRI = { x: 880, y: 1075 };
  function kostYer(st) { return st.adNo === 3 ? { x: 1525, y: 822, s: 1.05 } : st.adNo === 5 ? { x: st.kostX, y: 880, s: 1.5 } : { x: 1500, y: 880, s: 1.25 }; }
  function sevListe(st) {
    var k = kostYer(st);
    var bl = [], by = balYer(st), bs = balOlcek(st);
    if (bs > 0.05 && bs < 0.95 && st.kutlaT < 0) bl.push({ ad: 'bal', x: by.ax + by.dx * 1.2 * bs, y: by.ay - by.lift * bs * 1.2, r: 70 });
    return bl.concat([{ ad: 'kos', x: k.x, y: k.y - 62 * k.s, r: 105 * k.s }, { ad: 'man1', x: MAN1.x, y: MAN1.y - 50, r: 95 }, { ad: 'man2', x: MAN2.x, y: MAN2.y - 50, r: 95 }, { ad: 'kri', x: KRI.x, y: KRI.y - 60, r: 135 }]);
  }
  function sevTikla(st, O, h) {
    st.sev[h.ad] = st.t;
    if (h.ad === 'bal') { st.balTik = st.t; ses(O, 'plop', 0.6); return; }
    if (h.ad === 'kos') { if (st.kutlaT < 0) st.balTik = st.t; ses(O, 'kostebek', 0.8); efekt(O, 'kalp', h.x, h.y - 70, { adet: 5 }); efekt(O, 'maden', h.x, h.y - 40, {}); }
    else if (h.ad === 'kri') { ses(O, 'isik', 0.7); efekt(O, 'maden', h.x, h.y - 40, {}); efekt(O, 'pirilti', h.x, h.y - 70, { adet: 8 }); }
    else { ses(O, 'plop', 0.6); efekt(O, 'fener', h.x, h.y - 40, { r: 70 }); efekt(O, 'pirilti', h.x, h.y - 60, { adet: 5 }); }
  }
  function sevBul(st, x, y) {
    var L = sevListe(st), i, bst = null, bd = 1e9;
    for (i = 0; i < L.length; i++) { var d = Math.hypot(x - L[i].x, y - L[i].y); if (d < L[i].r && d < bd) { bd = d; bst = L[i]; } }
    return bst;
  }
  function sevTepki(st, ad) {   // 0..~1 : tıklamadan sonra sönen salınım
    var dz = st.t - st.sev[ad];
    return dz >= 0 && dz < 1.3 ? Math.exp(-dz * 2.6) * Math.sin(dz * 15) : 0;
  }
  function kostSev(st, c, x, y, s, t, o) {
    o = o || {}; var dz = st.t - st.sev.kos, z = 0;
    if (dz >= 0 && dz < 1.4) { o.sevin = true; z = Math.abs(Math.sin(dz * 8)) * Math.max(0, 1 - dz / 1.4) * 52; }
    if (st.kutlaT >= 0) { var dk = st.t - st.kutlaT; if (dk < 4.5) { o.sevin = true; z = Math.max(z, Math.abs(Math.sin(dk * 6.5)) * 38); } }
    if (st.t < 2.4 && st.t > 0.1) z = Math.max(z, Math.abs(Math.sin(st.t * 6.5)) * 34 * Math.min(1, (2.4 - st.t) / 0.5));
    o.zip = z; kostebek(c, x, y, s, t, o);
  }
  function kutlaBasla(st, O) {
    if (st.kutlaT >= 0) return;
    st.kutlaT = st.t; var k = kostYer(st);
    ses(O, 'kostebek', 0.9); efekt(O, 'kalp', k.x, k.y - 150 * k.s, { adet: 6 }); efekt(O, 'maden', k.x, k.y - 100 * k.s, {});
  }
  function sevCiz(st, c, t) {
    var a = sevTepki(st, 'man1'), b = sevTepki(st, 'man2'), k = sevTepki(st, 'kri');
    mantar(c, MAN1.x, MAN1.y, 1.25, MANTAR[0], a, true, 0.4 + 0.12 * Math.sin(t * 1.4) + Math.abs(a) * 0.4);
    mantar(c, MAN2.x, MAN2.y, 1.25, MANTAR[1], b, true, 0.4 + 0.12 * Math.sin(t * 1.4 + 2) + Math.abs(b) * 0.4);
    c.save(); c.translate(KRI.x, KRI.y); c.scale(1 + k * 0.14, 1 + k * 0.14); c.translate(-KRI.x, -KRI.y);
    parlat(c, KRI.x, KRI.y - 70, 150, 0.45 + Math.abs(k) * 0.5 + 0.08 * Math.sin(t * 1.1));
    kume(c, KRI.x - 60, KRI.y, 0.8, 0, 501, false); kume(c, KRI.x + 50, KRI.y + 8, 1.0, 0, 502, false); kume(c, KRI.x, KRI.y + 18, 0.6, 0, 503, true);
    c.restore();
    if (k !== 0 || st.t - st.sev.kri < 1.3) { var ph = Math.max(0, 1 - (st.t - st.sev.kri) / 1.3); if (ph > 0) { yildiz4(c, KRI.x - 50, KRI.y - 150 - (1 - ph) * 30, 16 * ph + 6, ph, '#fff6c8'); yildiz4(c, KRI.x + 60, KRI.y - 120 - (1 - ph) * 24, 13 * ph + 5, ph, '#fff6c8'); } }
  }


  // ---------------- köstebeğin düşünce balonu (ne istiyor?) ----------------
  function minOk(c, x, y, ang, sc, renk) {   // küçük tombul ok; ang=0 sağa, PI/2 aşağı, -PI/2 yukarı
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(sc, sc);
    c.beginPath(); c.moveTo(-22, -9); c.lineTo(2, -9); c.lineTo(2, -20); c.lineTo(24, 0); c.lineTo(2, 20); c.lineTo(2, 9); c.lineTo(-22, 9); c.closePath();
    dolgu(c, renk || '#59c46a', 3.4); c.restore();
  }
  function kalpCiz(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(0, 34); c.bezierCurveTo(-62, -4, -34, -52, 0, -22); c.bezierCurveTo(34, -52, 62, -4, 0, 34); c.closePath();
    dolgu(c, '#ff6f91', 4); c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.ellipse(-22, -20, 9, 5, -0.6, 0, TAU); c.fill(); c.restore();
  }
  function balYer(st) {
    var k = kostYer(st), n = st.hedefListe.length, a = st.adNo;
    var bw = a === 3 ? 270 : a === 5 ? 300 : Math.max(232, n * 72 + 70), bh = 176;
    return { ax: k.x, ay: k.y - 148 * k.s, dx: a === 5 ? 0 : a === 3 ? -133 : -119, lift: a === 3 ? 172 : 180, bw: bw, bh: bh };
  }
  function balOlcek(st) {
    var t0 = Math.max(0.3, st.balTik >= 0 ? st.balTik : 0.3), d = st.t - t0, s;
    if (st.t < t0) return 0;
    if (d < 0.5) { var u = d / 0.5; s = 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2); s = Math.max(0, s); }   // yaylanarak büyür
    else if (d < 4.5) s = 1;
    else if (d < 5.2) { var v = (d - 4.5) / 0.7; s = 1 - 0.38 * v * v * (3 - 2 * v); }
    else s = 0.62;
    return s;
  }
  function balIcerik(st, c, t, w) {
    var L = st.hedefListe, n = L.length, i, a = st.adNo;
    if (st.kutlaT >= 0) { var hb = 1 + 0.1 * Math.sin((st.t - st.kutlaT) * 7); kalpCiz(c, 0, 4, 1.45 * hb); return; }
    if (a === 3) {
      var fk = { position: { x: 0, y: 0 }, angle: 0 };
      c.save(); c.translate(-72, 14); c.scale(0.56, 0.56); arabaCiz(c, fk, 0, true); c.restore();
      minOk(c, 22, 14, 0, 0.9);
      c.save(); c.translate(86, 0);
      [-20, 20].forEach(function (px) { c.beginPath(); dis(c, px - 5, -8, 10, 62, 3); dolgu(c, '#7fd8b4', 2.6); });
      c.beginPath(); dis(c, -32, -22, 64, 18, 7); dolgu(c, '#ffd45c', 2.8); c.restore();
      c.save(); c.translate(-72, -52); c.scale(0.42, 0.42); nalCiz(c, 0, 0, 1, true, 0); c.restore();
      return;
    }
    if (a === 5) {   // sahnedeki gerçek çubuk mıknatıs: mavi uç kapının KIRMIZI tepesine bakar, kapı yukarı çıkar
      var hl = 0.36;
      c.save(); c.translate(-40, -46); c.rotate(0); c.scale(hl, hl); cubukCiz(c, 0, 0, Math.PI, 0); c.restore();
      c.save(); c.translate(-40, 0);
      c.beginPath(); dis(c, -28, 6, 56, 74, 6); dolgu(c, '#ffd9a0', 3); c.fillStyle = '#b9a6ff'; c.fillRect(-27, 34, 54, 7); c.fillRect(-27, 58, 54, 7);
      c.beginPath(); dis(c, -31, -2, 62, 22, 6); dolgu(c, KIRMIZI, 3.2); c.restore();
      c.save(); c.translate(52, 4); c.scale(1, 1);
      c.beginPath(); c.moveTo(-15, 40); c.lineTo(-15, -4); c.lineTo(-30, -4); c.lineTo(0, -44); c.lineTo(30, -4); c.lineTo(15, -4); c.lineTo(15, 40); c.closePath();
      dolgu(c, '#59c46a', 4); c.restore();
      return;
    }
    var sp = 72, x0 = -(n - 1) * sp / 2;
    for (i = 0; i < n; i++) {
      var e = L[i], ix = x0 + i * sp, tes = !!(e.b && e.b.teslim);
      c.beginPath(); c.arc(ix, -34, 33, 0, TAU); c.fillStyle = tes ? '#fff4b0' : '#f3efff'; c.fill(); c.lineWidth = 2.4; c.strokeStyle = KON; c.stroke();
      c.save(); c.translate(ix, -34); var uz = (e.tip === 'kasik' || e.tip === 'anahtar' || e.tip === 'tahta_kasik'), isc = uz ? 0.3 : 0.5; c.scale(isc, isc);
      try { esyaCizTip(c, e.tip, 0, 0, e.tip === 'civi' ? 0.5 : uz ? -0.7 : 0, e.ol || 1); } catch (er) {}
      c.restore();
      if (tes) { c.beginPath(); c.arc(ix + 22, -60, 13, 0, TAU); dolgu(c, '#59c46a', 2.4); c.strokeStyle = '#fff'; c.lineWidth = 3.6; c.beginPath(); c.moveTo(ix + 16, -60); c.lineTo(ix + 21, -54); c.lineTo(ix + 29, -66); c.stroke(); }
    }
    minOk(c, 0, 22, Math.PI / 2, 0.55);
    var kp = st.kap;
    if (kp && kp.tur === 'sandik') { c.beginPath(); dis(c, -42, 44, 84, 40, 8); dolgu(c, '#ffd45c', 3); c.beginPath(); dis(c, -42, 44, 84, 14, 7); dolgu(c, '#ffe38a', 3); c.beginPath(); c.arc(0, 62, 5, 0, TAU); c.fillStyle = KON; c.fill(); }
    else { c.beginPath(); c.moveTo(-40, 44); c.lineTo(40, 44); c.lineTo(32, 88); c.lineTo(-32, 88); c.closePath(); dolgu(c, '#b9a6ff', 3); c.beginPath(); dis(c, -46, 38, 92, 14, 6); dolgu(c, '#d8cbff', 3); }
  }
  function balonCiz(st, c, t) {
    var y = balYer(st), s = balOlcek(st);
    if (st.kutlaT >= 0) { var dk = st.t - st.kutlaT; s = Math.max(s, Math.min(0.85, 0.5 + dk * 0.8)); }
    if (s <= 0.01) return;
    // mıknatıs balona yaklaşınca balon küçülür (üstüne binmesin), uzaklaşınca yine büyür
    var bcx = y.ax + y.dx * 1.2, bcy = y.ay - y.lift * 1.2, bhw = y.bw * 0.6 + 6, bhh = y.bh * 0.6 + 6, ms = st.ms || 1;
    var mgw = (st.adNo === 5 ? 56 * CB : 62 * ms), mgh = (st.adNo === 5 ? 112 * CB : 70 * ms);
    var yakin = Math.abs(st.mx - bcx) < bhw + mgw && Math.abs((st.adNo === 5 ? st.my : st.my + 20 * ms) - bcy) < bhh + mgh ? 1 : 0;
    var dtb = Math.min(0.1, Math.max(0, t - (st.balYt != null ? st.balYt : t))); st.balYt = t;
    st.balYak = (st.balYak || 0) + (yakin - (st.balYak || 0)) * (1 - Math.exp(-dtb * 9));
    s *= 1 - 0.72 * st.balYak;
    var bob = Math.sin(t * 2.1) * 4, bx = y.dx, by = -y.lift, oe = 0;
    if (st.odulT != null && st.adNo !== 3 && st.adNo !== 5) { oe = Math.min(1, (t - st.odulT) / 0.9); oe = oe * oe * (3 - 2 * oe); s *= 1 - 0.14 * oe; }   // kazanınca balon biraz yukarı çekilir: eşyalar görünsün
    c.save(); c.translate(y.ax, y.ay + bob - 125 * oe); c.scale(s * 1.2, s * 1.2);
    // düşünce izi (küçük baloncuklar)
    [[0.16, 9], [0.36, 14], [0.58, 20]].forEach(function (q) { c.beginPath(); c.arc(bx * q[0], by * q[0] - 6, q[1], 0, TAU); c.lineWidth = 3.4; c.strokeStyle = KON; c.stroke(); c.fillStyle = '#fff'; c.fill(); });
    c.translate(bx, by);
    var w = y.bw, h = y.bh, hw = w / 2 - 34, hh = h / 2 - 34;
    var bum = [[-hw, -hh * 0.2, 54], [-hw * 0.45, -hh, 52], [hw * 0.2, -hh - 8, 58], [hw, -hh * 0.3, 52], [hw * 0.9, hh * 0.9, 46], [0, hh + 6, 52], [-hw * 0.9, hh * 0.85, 46], [0, 0, 70]];
    c.lineJoin = 'round'; c.fillStyle = '#fff'; c.strokeStyle = KON; c.lineWidth = 8;
    bum.forEach(function (b) { c.beginPath(); c.ellipse(b[0], b[1], b[2] * w / 270 * 0.95 + 8, b[2] * 0.95, 0, 0, TAU); c.stroke(); });
    bum.forEach(function (b) { c.beginPath(); c.ellipse(b[0], b[1], b[2] * w / 270 * 0.95 + 8, b[2] * 0.95, 0, 0, TAU); c.fill(); });
    c.fillStyle = 'rgba(185,166,255,0.18)'; c.beginPath(); dis(c, -w / 2 + 40, -h / 2 + 34, w - 80, h - 60, 40); c.fill();
    balIcerik(st, c, t, w);
    c.restore();
  }
  function hedefIlk(st, c, t) {   // bölüm başında hedefi ilk 2.5 sn parlat
    if (st.t > 2.6) return;
    var a = Math.min(1, st.t / 0.3) * Math.min(1, (2.6 - st.t) / 0.6) * (0.55 + 0.35 * Math.sin(st.t * 7)), x, y, r = 260;
    if (st.adNo === 3) { x = 1400; y = 720; r = 200; } else if (st.adNo === 5) { x = 1430; y = 790; r = 230; } else { x = st.kap.cx; y = st.kap.rim + 70; }
    parlat(c, x, y, r, Math.max(0, a));
  }

  // ---------------- vinç fiziği: çekim, yapışma, bırakma ----------------
  function hareket(st, dt) {
    var k = 1 - Math.exp(-dt * 12), dx = (st.hx - st.mx) * k, dy = (st.hy - st.my) * k, d = Math.hypot(dx, dy), mx = 1800 * dt;
    if (d > mx) { dx *= mx / d; dy *= mx / d; }
    st.mx += dx; st.my += dy;
  }
  function yavasla(b, f, fx) { var v = b.velocity; O_M.Body.setVelocity(b, { x: v.x * (fx != null ? fx : f), y: v.y * f }); }
  var O_M = null;
  var SX = [-95, 95, 0, -150, 150, 0];
  function vincAdim(st, O, dt) {
    var t = st.t, G = gpx(O), M = O.M, ms = st.ms, i, b; O_M = M;
    if (st.aktif) hareket(st, dt);
    var fx = st.mx, fy = st.my + YUZ * ms, Bz = st.birakB;
    if (Bz) {
      var ic = fx > Bz.x1 && fx < Bz.x2 && fy > Bz.y1 && fy < Bz.y2;
      if (ic && !st.serbest && st.kap && st.tutulan.length) {   // eşyalar da kovanın içinde mi? (arkada kalanlar dışarı düşmesin)
        for (i = 0; i < st.tutulan.length; i++) { var qb = st.tutulan[i], qx = qb.position.x; if (qx < st.kap.ix1 + 10 || qx > st.kap.ix2 - 10) ic = false; }
      }
      if (ic) st.serbest = true; else if (fx < Bz.x1 - 70 || fx > Bz.x2 + 70 || fy < Bz.y1 - 70 || fy > Bz.y2 + 120) st.serbest = false;
    }
    if (!st.aktif) st.serbest = false;
    var etkin = st.aktif && !st.serbest, R = 330 * ms + 20, tut = st.tutulan;
    if (!etkin && tut.length) { for (i = 0; i < tut.length; i++) { tut[i].yapisik = false; yavasla(tut[i], 0.18, st.serbest ? 0.02 : 0.18);
        if (st.serbest && st.kap) { var kq = st.kap, bx = tut[i].position.x, nx = sinir(bx, kq.ix1 + 12 + tut[i].rad, kq.ix2 - 12 - tut[i].rad); if (nx !== bx) M.Body.setPosition(tut[i], { x: nx, y: Math.min(tut[i].position.y, kq.rim - 30) }); } } tut.length = 0; ses(O, 'birak', 0.5); }
    for (i = 0; i < st.esy.length; i++) {
      b = st.esy[i]; b.cekim = 0;
      if (!b.metal) {   // tahta/plastik: kenetli metaller içinden geçer, hızla savrulmaz (havada asılı kalmasın)
        b.collisionFilter.category = 8; b.collisionFilter.mask = 0xFFFFFFFF;
        var sv = Math.hypot(b.velocity.x, b.velocity.y); if (sv > 14) M.Body.setVelocity(b, { x: b.velocity.x * 14 / sv, y: b.velocity.y * 14 / sv });
      } else b.collisionFilter.mask = b.yapisik ? 0xFFFFFFF3 : 0xFFFFFFFF;
      var p = b.position, vx = (p.x - (b.oncX != null ? b.oncX : p.x)) / dt, vy = (p.y - (b.oncY != null ? b.oncY : p.y)) / dt;
      b.oncX = p.x; b.oncY = p.y;
      var dx = fx - p.x, dy = fy - p.y, d = Math.hypot(dx, dy);
      if (!b.metal) {
        if (etkin && d < b.rad + 110 && (st.son - (b.hayirT || -9)) > 2.2) { b.hayirT = st.son; efekt(O, 'toz', p.x, p.y - 6, {}); }
        continue;
      }
      if (b.yapisik) {
        if (!etkin || d > 340) { b.yapisik = false; yavasla(b, 0.18); var ix = tut.indexOf(b); if (ix >= 0) tut.splice(ix, 1); continue; }
        var si = tut.indexOf(b), tx = fx + SX[si % 6] * 1.25, ty = fy + b.hyy + 2 + ((si % 3) === 2 ? 70 * 1.25 : 0) + Math.floor(si / 3) * 40;
        var ax = 900 * (tx - p.x) - 58 * vx, ay = 900 * (ty - p.y) - 58 * vy, am = Math.hypot(ax, ay);
        if (am > 90000) { ax *= 90000 / am; ay *= 90000 / am; }
        ivme(O, b, ax, ay);
        var an = b.angle - Math.round(b.angle / Math.PI) * Math.PI; M.Body.setAngle(b, b.angle - an * 0.1); M.Body.setAngularVelocity(b, 0);
        b.cekim = 0;
      } else if (etkin && d < R && !(st.kap && kapIci(st.kap, b))) {
        if (d < b.rad + 40 * ms && tut.length < st.maxTasi) {
          b.yapisik = true; tut.push(b); ses(O, 'miknatis', 0.5); efekt(O, 'pirilti', p.x, p.y, {});
        } else {
          var f = 6.5 * Math.pow(1 - d / R, 1.5); b.cekim = f / 6.5;
          var dd = Math.max(d, 1), dm = 2.5 * (1 - d / R) * 4;
          ivme(O, b, (dx / dd) * f * G - vx * dm * 0.3, (dy / dd) * f * G - vy * dm * 0.3);
        }
      }
    }
  }
  function teslimAdim(st, O, dt) {
    var k = st.kap, L = st.hedefListe, n = 0, i;
    if (!k) return;
    for (i = 0; i < L.length; i++) {
      var b = L[i].b; if (!b) continue;
      if (kapIci(k, b) && !b.yapisik) b.kapT = (b.kapT || 0) + dt; else b.kapT = 0;
      var yeni = b.kapT > 0.4;
      if (yeni && !b.teslim) { ses(O, 'yapis', 0.6); efekt(O, 'pirilti', b.position.x, b.position.y - 20, {}); }
      b.teslim = yeni; if (yeni) n++;
    }
    st.teslimSayi = n;
    if (!st.bitti && n >= L.length && L.length) { st.bitti = true; st.kazT = 0.9; st.kutla = 1; kutlaBasla(st, O); }
  }
  function bitirAdim(st, O, dt) {
    if (st.kazT >= 0) { st.kazT -= dt; if (st.kazT < 0) { st.kazT = -1; try { O.feza && O.feza('sevin'); O.kazandi(); } catch (e) { hata('kazandi', e); } } }
  }
  function dokunVinc(st, tur, x, y) {
    if (tur === 'bas') { st.aktif = true; st.bos = 0; st.basla = true; }
    if (tur === 'bas' || tur === 'surukle') { st.hx = sinir(x, 130, 1530); st.hy = sinir(y - 60, 235, 766); }
    if (tur === 'birak') st.aktif = false;
  }

  // ---------------- oto (generator) ----------------
  function otoAdim(st, dt) {
    if (!st.otoGen) return;
    if (st.otoBekle > 0) { st.otoBekle -= dt; return; }
    var r; try { r = st.otoGen.next(); } catch (e) { hata('oto', e); st.otoGen = null; return; }
    if (r.done) { st.otoGen = null; return; }
    if (typeof r.value === 'number') st.otoBekle = r.value;
  }
  function* parmakGit(st, A, O, tx, ty, hiz) {
    var ad = (hiz || 1800) / 120;
    while (true) {
      var dx = tx - st.pf.x, dy = ty - st.pf.y, d = Math.hypot(dx, dy);
      if (d <= ad) { st.pf.x = tx; st.pf.y = ty; A.dokun(st, 'surukle', tx, ty, O); return; }
      st.pf.x += dx / d * ad; st.pf.y += dy / d * ad; A.dokun(st, 'surukle', st.pf.x, st.pf.y, O); yield;
    }
  }
  function* bekleSn(sn) { for (var i = 0; i < sn * 120; i++) yield; }
  function ePoz(e) { return e.b ? e.b.position : { x: e.x, y: e.y }; }
  function* vincOto(st, A, O) {
    yield* bekleSn(0.4);
    for (var tur = 0; tur < 40 && !st.bitti; tur++) {
      var hedef = null, i, e, bd = 1e9;
      for (i = 0; i < st.hedefListe.length; i++) {
        e = st.hedefListe[i]; if (e.b && (e.b.teslim || e.b.yapisik || kapIci(st.kap, e.b))) continue;
        var pz = ePoz(e), dd = Math.hypot(pz.x - st.mx, pz.y - st.my); if (dd < bd) { bd = dd; hedef = e; }
      }
      if (hedef) {
        if (!st.pfDown) { st.pf.x = st.mx; st.pf.y = st.my + 60; A.dokun(st, 'bas', st.pf.x, st.pf.y, O); st.pfDown = true; }
        for (i = 0; i < 360 && !(hedef.b && hedef.b.yapisik); i++) {
          var q = ePoz(hedef), tx2 = q.x, ty2 = q.y - YUZ * st.ms + 60 - 4;
          var ddx = tx2 - st.pf.x, ddy = ty2 - st.pf.y, dl = Math.hypot(ddx, ddy), stp = Math.min(dl, 2600 / 120);
          if (dl > 0.1) { st.pf.x += ddx / dl * stp; st.pf.y += ddy / dl * stp; }
          A.dokun(st, 'surukle', st.pf.x, st.pf.y, O); yield;
        }
        continue;
      }
      if (st.tutulan.length) {
        var kp = st.kap; if (!st.pfDown) { st.pf.x = st.mx; st.pf.y = st.my + 60; A.dokun(st, 'bas', st.pf.x, st.pf.y, O); st.pfDown = true; }
        yield* parmakGit(st, A, O, st.pf.x, 420, 1800);
        yield* parmakGit(st, A, O, (kp.ix1 + kp.ix2) / 2 + 20, 400, 1300);
        for (i = 0; i < 420 && st.tutulan.length; i++) yield;
        yield* bekleSn(0.6);
      } else { yield* bekleSn(0.3); if (tur > 25) break; }
    }
    if (st.pfDown) { A.dokun(st, 'birak', st.pf.x, st.pf.y, O); st.pfDown = false; }
  }

  // ================= BÖLÜM KURULUMLARI =================
  var KUR = {}, CIZ = {}, GUN = {};

  function kasaYap(st, O, x1, x2, rim) {
    var B = O.M.Bodies, e = 24, fl = 880;
    var a = B.rectangle(x1 + e / 2, (rim + fl) / 2, e, fl - rim, { isStatic: true, friction: 0.4, collisionFilter: { category: 4 } }), b = B.rectangle(x2 - e / 2, (rim + fl) / 2, e, fl - rim, { isStatic: true, friction: 0.4, collisionFilter: { category: 4 } });
    O.ekle([a, b]); st.govdeler.push(a, b); st.kasa = { x1: x1, x2: x2, rim: rim, ix1: x1 + e, ix2: x2 - e };
  }
  function kasaAlt(c, k) {
    c.beginPath(); dis(c, k.ix1, k.rim, k.ix2 - k.ix1, 880 - k.rim, 6); c.fillStyle = '#7f6fc0'; c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 3; for (var y = k.rim + 40; y < 880; y += 52) { c.beginPath(); c.moveTo(k.ix1, y); c.lineTo(k.ix2, y); c.stroke(); }
  }
  function kasaUst(c, k) {
    var w = k.x2 - k.x1, h = 880 - k.rim;
    c.save(); c.globalAlpha = 0.24; c.beginPath(); dis(c, k.x1, k.rim, w, h, 8); dolgu(c, '#7fd8b4', 3.6); c.globalAlpha = 1;
    c.strokeStyle = 'rgba(43,74,107,0.3)'; c.lineWidth = 2.5; for (var y = k.rim + 52; y < 880; y += 52) { c.beginPath(); c.moveTo(k.x1 + 3, y); c.lineTo(k.x2 - 3, y); c.stroke(); }
    [k.x1, k.x2 - 36].forEach(function (px) { c.beginPath(); dis(c, px, k.rim - 4, 36, h + 4, 6); dolgu(c, '#7fd8b4', 3.6); });
    c.beginPath(); dis(c, k.x1 - 4, k.rim - 10, 44, 22, 5); dolgu(c, '#ffd45c', 3); c.beginPath(); dis(c, k.x2 - 40, k.rim - 10, 44, 22, 5); dolgu(c, '#ffd45c', 3);
    c.restore();
  }

  // ---- 1) Vinçle metalleri kovaya
  KUR[1] = function (st, O) {
    kapYap(st, O, 'kova', 1210, 440, 640);
    esyaYap(st, O, 'kup', 482, 785, 2.2); esyaYap(st, O, 'oyuncak_ordek', 636, 805, 1.6);
    [['demir_bilye', 330, 805, 4.0], ['kasik', 820, 830, 2.6], ['anahtar', 482, 560, 2.6]].forEach(function (a) {
      hedefEkle(st, esyaYap(st, O, a[0], a[1], a[2], a[3]));
    });
    st.mx = st.hx = 800; st.my = st.hy = 300;
  };
  CIZ[1] = function (st, c, t) {
    var k = st.kap;
    kapAlt(c, k, t);
    kostSev(st, c, 1500, 880, 1.25, t, { yon: -1, faz: 1 });
    govdeCiz(st, c); cekilenCiz(st, c, t);
    kapUst(c, k, t); balonCiz(st, c, t); hedefIlk(st, c, t);
    dalgaCiz(c, st, t); vincCiz(c, st, t);
  };

  // ---- 2) Yığından yalnız metalleri ayır (3 metal + 3 tahta, hepsi bir seferde)
  KUR[2] = function (st, O) {
    kapYap(st, O, 'sandik', 1190, 460, 660); kasaYap(st, O, 240, 925, 640);
    // eşyalar kasada tek sıra, aralıklı; metal üçlü (bilye, kaşık, çivi) araya dağılmış
    var L = [['kup', 91, 1.4], ['demir_bilye', 91, 2.8, 1], ['oyuncak_ordek', 93, 1.1], ['kasik', 154, 1.6, 1], ['top', 90, 1.5], ['civi', 48, 2.1, 1]], x = 264 + 10;
    L.forEach(function (a) { var g = esyaYap(st, O, a[0], x + a[1] / 2, 830, a[2]); if (a[3]) hedefEkle(st, g); x += a[1] + 9; });
    st.birakB.y2 = 660 + 170;
    st.mx = st.hx = 900; st.my = st.hy = 300;
  };
  CIZ[2] = function (st, c, t) {
    var k = st.kap;
    kasaAlt(c, st.kasa); kapAlt(c, k, t);
    kostSev(st, c, 1500, 880, 1.25, t, { yon: -1, faz: 2 });
    govdeCiz(st, c); cekilenCiz(st, c, t);
    kasaUst(c, st.kasa); kapUst(c, k, t); balonCiz(st, c, t); hedefIlk(st, c, t);
    dalgaCiz(c, st, t); vincCiz(c, st, t);
  };

  // ---- 3) Madeni arabayı mıknatısla raydan çek
  var RAY = [[300, 810], [620, 810], [900, 700], [980, 700], [1250, 810], [1580, 810]];
  KUR[3] = function (st, O) {
    var M = O.M, B = M.Bodies, i;
    for (i = 0; i < RAY.length - 1; i++) {
      var p = RAY[i], q = RAY[i + 1], a = Math.atan2(q[1] - p[1], q[0] - p[0]), len = Math.hypot(q[0] - p[0], q[1] - p[1]) + 18;
      var cx = (p[0] + q[0]) / 2 - Math.sin(a) * 10, cy = (p[1] + q[1]) / 2 + Math.cos(a) * 10;
      var r = B.rectangle(cx, cy, len, 20, { isStatic: true, angle: a, friction: 0.04, frictionStatic: 0.05 }); O.ekle(r); st.govdeler.push(r);
    }
    var tamp = B.rectangle(1578, 740, 26, 150, { isStatic: true, friction: 0.1 }); O.ekle(tamp); st.govdeler.push(tamp);
    var mk = function (x, metal) {
      var b = B.rectangle(x, 810 - 47, 160, 94, { friction: 0.04, frictionStatic: 0.05, frictionAir: 0.012, restitution: 0.05, chamfer: { radius: 12 }, density: 0.0035, label: 'araba' });
      b.metal = metal; b.esya = metal ? 'maden_arabasi' : 'tahta_araba'; b.rad = 90; O.ekle(b); st.govdeler.push(b); return b;
    };
    st.araba = mk(580, true); st.tahta = mk(400, false);
    st.mx = st.hx = 700; st.my = st.hy = 300; st.aracT = 0;
  };
  function arabaCiz(c, b, t, metal) {
    c.save(); c.translate(b.position.x, b.position.y); c.rotate(b.angle);
    var tek = function (sx) { c.save(); c.translate(sx, 31); c.rotate(b.position.x / 17 * (sx > 0 ? 1 : 1)); c.beginPath(); c.arc(0, 0, 17, 0, TAU); dolgu(c, metal ? '#6b7fb0' : '#e0846f', 3); c.fillStyle = metal ? '#e3ebfa' : '#ffe6c8'; c.beginPath(); c.arc(0, 0, 6, 0, TAU); c.fill(); c.strokeStyle = KON; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-11, 0); c.lineTo(11, 0); c.moveTo(0, -11); c.lineTo(0, 11); c.stroke(); c.restore(); };
    if (metal) {
      kristal(c, -28, -36, 0.42, '#b36bff', -0.15, 1); kristal(c, 8, -38, 0.55, '#4fd6e0', 0.1, 1); kristal(c, 40, -36, 0.4, '#ff7ab8', 0.25, 1);
    }
    kostebek(c, 0, -12, 0.5, t, { faz: metal ? 0.5 : 2, uyku: !metal });
    tek(-50); tek(50);
    c.beginPath(); c.moveTo(-82, -38); c.lineTo(82, -38); c.lineTo(70, 20); c.lineTo(-70, 20); c.closePath(); dolgu(c, metal ? '#8fb0e8' : '#ff9d8c', 3.6);
    c.save(); c.clip();
    if (metal) { c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(-90, -36, 180, 9); c.fillStyle = '#e8b84a'; c.fillRect(-90, -10, 180, 9); }
    else { c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 3; for (var y = -22; y < 20; y += 15) { c.beginPath(); c.moveTo(-90, y); c.lineTo(90, y); c.stroke(); } }
    c.restore();
    c.beginPath(); dis(c, -88, -46, 176, 14, 6); dolgu(c, metal ? '#c6d9ff' : '#ffc0b3', 3.2);
    c.fillStyle = KON; [-64, -22, 22, 64].forEach(function (x) { c.beginPath(); c.arc(x, 4, 3.4, 0, TAU); c.fill(); });
    c.restore();
  }
  GUN[3] = function (st, O, dt) {
    var G = gpx(O), a = st.araba, fx = st.mx, fy = st.my + YUZ * st.ms, i;
    if (st.aktif) { hareket(st, dt); fx = st.mx; fy = st.my + YUZ * st.ms; }
    var p = a.position, vx = (p.x - (a.oncX != null ? a.oncX : p.x)) / dt; a.oncX = p.x;
    var dx = fx - p.x, dy = fy - p.y, d = Math.hypot(dx, dy), R = 400; a.cekim = 0;
    if (st.aktif && d < R) {
      var f = 3.6 * Math.pow(1 - d / R, 1.5); a.cekim = f / 3.6;
      ivme(O, a, (dx / Math.max(d, 1)) * f * G - vx * 2.2 * (f / 3.6), 0);
      if (st.son - (st.sesT || -9) > 1.2) { st.sesT = st.son; ses(O, 'miknatis', 0.35); }
    }
    var tp = st.tahta.position;
    if (st.aktif && Math.hypot(fx - tp.x, fy - tp.y) < 190 && st.son - (st.tozT || -9) > 2.5) { st.tozT = st.son; efekt(O, 'toz', tp.x, tp.y - 40, {}); }
    if (!st.bitti) {
      if (p.x > 1330) st.aracT += dt; else st.aracT = 0;
      if (st.aracT > 0.7) { st.bitti = true; st.kazT = 0.7; st.kutla = 1; kutlaBasla(st, O); ses(O, 'yapis', 0.6); efekt(O, 'pirilti', 1400, 760, {}); }
    }
  };
  CIZ[3] = function (st, c, t) {
    var i, p, q;
    // ayaklar (köprü kirişleri)
    c.save(); c.strokeStyle = KON; c.lineCap = 'butt';
    for (var x = 640; x <= 1240; x += 100) {
      var ry = railY(x); c.lineWidth = 22; c.strokeStyle = KON; c.beginPath(); c.moveTo(x, ry + 12); c.lineTo(x, 880); c.stroke();
      c.lineWidth = 15; c.strokeStyle = '#7fd8b4'; c.beginPath(); c.moveTo(x, ry + 12); c.lineTo(x, 880); c.stroke();
      c.lineWidth = 10; c.strokeStyle = '#b9a6ff'; c.beginPath(); c.moveTo(x, ry + 70); c.lineTo(x + 100, railY(x + 100) + 70); c.stroke();
    }
    c.restore();
    // istasyon
    c.beginPath(); dis(c, 1330, 820, 250, 60, 8); dolgu(c, '#c9bdf7', 3.4);
    kostSev(st, c, 1525, 822, 1.05, t, { yon: -1, faz: 0.7 });
    c.save(); var gl = 0.5 + 0.2 * Math.sin(t * 1.6);
    c.globalAlpha = gl; c.strokeStyle = '#ffe27a'; c.lineWidth = 6; c.beginPath(); c.ellipse(1400, 808, 74, 16, 0, 0, TAU); c.stroke();
    c.globalAlpha = gl * 0.5; c.beginPath(); c.ellipse(1400, 808, 94, 22, 0, 0, TAU); c.stroke(); c.restore();
    // varış kapısı: iki direk + üst bayrak
    [1342, 1458].forEach(function (px) { c.beginPath(); dis(c, px - 9, 590, 18, 220, 5); dolgu(c, '#7fd8b4', 3.2); });
    c.beginPath(); dis(c, 1326, 570, 148, 34, 12); dolgu(c, '#ffd45c', 3.4);
    for (i = 0; i < 6; i++) { c.beginPath(); c.moveTo(1336 + i * 25, 604); c.lineTo(1349 + i * 25, 640 + Math.sin(t * 1.5 + i) * 2); c.lineTo(1362 + i * 25, 604); c.closePath(); dolgu(c, ['#ff7ab8', '#4fd6e0', '#ffd25a', '#b36bff', '#7ad77a', '#ff9a5a'][i], 2.5); }
    parlat(c, 1400, 590, 120, 0.4 + 0.1 * Math.sin(t * 1.3));
    // dekor: tahta variller
    [[300, 880, 0.9], [350, 880, 1.0]].forEach(function (b) { });
    // raylar
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    for (i = 0; i < RAY.length - 1; i++) {
      p = RAY[i]; q = RAY[i + 1]; var ln = Math.hypot(q[0] - p[0], q[1] - p[1]), an = Math.atan2(q[1] - p[1], q[0] - p[0]);
      for (var s = 6; s < ln; s += 46) { c.save(); c.translate(p[0] + Math.cos(an) * s, p[1] + Math.sin(an) * s); c.rotate(an); c.beginPath(); dis(c, -5, 3, 10, 22, 3); dolgu(c, '#ffb3a7', 2.5); c.restore(); }
    }
    c.beginPath(); c.moveTo(RAY[0][0], RAY[0][1]); for (i = 1; i < RAY.length; i++) c.lineTo(RAY[i][0], RAY[i][1]);
    c.strokeStyle = KON; c.lineWidth = 15; c.stroke(); c.strokeStyle = '#d8e4ff'; c.lineWidth = 9; c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 2.5; c.translate(0, -2); c.stroke();
    c.restore();
    arabaCiz(c, st.tahta, t, false); arabaCiz(c, st.araba, t, true);
    if (st.araba.cekim > 0.02) parlat(c, st.araba.position.x, st.araba.position.y - 10, 140, Math.min(0.55, st.araba.cekim * 1.2));
    if (!st.aktif && !st.bitti && st.araba.position.x < 900) okCiz(c, st.araba.position.x + 190 + Math.sin(t * 4) * 12, st.araba.position.y - 70, false, '#7be0a0', 0.9, true);
    balonCiz(st, c, t); hedefIlk(st, c, t);
    dalgaCiz(c, st, t); vincCiz(c, st, t);
  };
  function railY(x) {
    for (var i = 0; i < RAY.length - 1; i++) { var p = RAY[i], q = RAY[i + 1]; if (x >= p[0] && x <= q[0]) return p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0]); }
    return 810;
  }

  // ---- 4) Kumda gömülü metal hazineler
  function kumY(x, t) {
    var a = 735 + 9 * Math.sin(x * 0.021) + 6 * Math.sin(x * 0.053 + 1);
    var e = 1 - MF.ease(Math.min(1, Math.max(0, Math.min(x - KUM_X1, KUM_X2 - x)) / 70));
    return a + (880 - a) * e;
  }
  var KUM_X1 = 320, KUM_X2 = 920;
  KUR[4] = function (st, O) {
    kapYap(st, O, 'sandik', 1190, 460, 660);
    st.maxTasi = 3;
    st.gomulu = [
      { tip: 'anahtar', x: 470, y: 810, ol: 2.6, metal: true }, { tip: 'civi', x: 650, y: 810, ol: 2.6, metal: true }, { tip: 'kasik', x: 810, y: 815, ol: 2.5, metal: true },
      { tip: 'kup', x: 560, y: 830, metal: false }, { tip: 'oyuncak_ordek', x: 735, y: 825, ol: 1.5, metal: false }, { tip: 'top', x: 880, y: 835, metal: false }];
    st.gomulu.forEach(function (g) { if (g.metal) { var e = { tip: g.tip, ol: g.ol, b: null, x: g.x, y: g.y }; g.e = e; st.hedefListe.push(e); } });
    st.mx = st.hx = 700; st.my = st.hy = 300;
  };
  GUN[4] = function (st, O, dt) {
    var fx = st.mx, fy = st.my + YUZ * st.ms, etkin = st.aktif && !st.serbest;
    st.gomulu.forEach(function (g) {
      g.yakin = 0;
      if (!g.metal || g.b) return;
      var d = Math.hypot(fx - g.x, fy - g.y); g.yakin = sinir(1 - d / 330, 0, 1);
      if (etkin && d < 175 && st.tutulan.length <= st.maxTasi + 2) {
        var b = esyaYap(st, O, g.tip, g.x, g.y, g.ol); g.b = b; g.e.b = b; ses(O, 'miknatis', 0.6); efekt(O, 'pirilti', g.x, kumY(g.x, 0), {}); efekt(O, 'toz', g.x, kumY(g.x, 0), {});
      }
    });
  };
  CIZ[4] = function (st, c, t) {
    var k = st.kap, i, x;
    kapAlt(c, k, t);
    // kum (arka kat)
    c.save();
    c.beginPath(); c.moveTo(KUM_X1 - 2, 882); for (x = KUM_X1; x <= KUM_X2; x += 10) { var yy = kumY(x, t); st.gomulu.forEach(function (g) { var dd = Math.abs(x - g.x); if (dd < 55) yy -= (g.metal ? 13 + 22 * g.yakin * (g.b ? 0 : 1) : 13) * Math.cos(dd / 55 * Math.PI / 2); }); c.lineTo(x, yy); }
    c.lineTo(KUM_X2 + 2, 882); c.closePath();
    var sg = c.createLinearGradient(0, 700, 0, 880); sg.addColorStop(0, '#ffeaa8'); sg.addColorStop(1, '#ffd37a'); c.fillStyle = sg; c.fill(); c.lineWidth = 3.5; c.strokeStyle = KON; c.stroke();
    c.clip();
    var R = MF.rnd(404); for (i = 0; i < 140; i++) { c.fillStyle = (i % 3 ? 'rgba(240,130,150,0.38)' : 'rgba(255,245,200,0.4)'); c.beginPath(); c.arc(KUM_X1 + R() * (KUM_X2 - KUM_X1), 720 + R() * 160, 1.5 + R() * 2.4, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(220,130,170,0.35)'; c.lineWidth = 3; for (i = 0; i < 4; i++) { c.beginPath(); for (x = KUM_X1; x <= KUM_X2; x += 20) c.lineTo(x, kumY(x, t) + 30 + i * 32 + Math.sin(x * 0.03 + i) * 5); c.stroke(); }
    c.restore();
    kostSev(st, c, 1500, 880, 1.25, t, { yon: -1, faz: 3 });
    govdeCiz(st, c); cekilenCiz(st, c, t);
    // kum üstü pırıltılar (yakınlık)
    st.gomulu.forEach(function (g, n) {
      if (!g.metal || g.b || g.yakin <= 0.02) return;
      var sy = kumY(g.x, t) - 6, a = g.yakin;
      parlat(c, g.x, sy, 70 + 60 * a, 0.6 * a);
      for (var j = 0; j < 3; j++) { var ph = Math.sin(t * 1.6 + n * 2 + j * 2.1); if (ph > -0.2) yildiz4(c, g.x + (j - 1) * 26, sy - 6 - j * 6 - 10 * a, 7 + 9 * a, Math.min(1, 0.5 + ph * 0.5) * a * 1.4, '#fff6c8'); }
    });
    st.gomulu.forEach(function (g, n) { var yy = kumY(g.x, t); [[-13, 0, 8], [9, 3, 6]].forEach(function (q) { c.beginPath(); c.ellipse(g.x + q[0] + (n % 2) * 4, yy + q[1] + 6, q[2] + 2, q[2] - 2, 0, 0, TAU); dolgu(c, '#d8cbe8', 2.5); }); });
    kapUst(c, k, t); balonCiz(st, c, t); hedefIlk(st, c, t);
    dalgaCiz(c, st, t); vincCiz(c, st, t);
  };

  // ---- 5) İki mıknatıs: iter / çek, iki kapıyı aç
  var KAPI_Y = 580, KAPI_H = 300, KAPI_YOL = 280;
  KUR[5] = function (st, O) {
    st.kapilar = [{ x: 900, kutup: 'kirmizi', top: KAPI_Y, v: 0, kilit: false, kT: 0, etki: 0, tur: 0 }];
    st.mx = st.hx = 430; st.my = st.hy = 340; st.fl = 0; st.fa = 0; st.sur = null; st.kostX = 570; st.itT = 0; st.yuruT = 0;
    st.maxTasi = 0;
  };
  GUN[5] = function (st, O, dt) {
    var G = gpx(O);
    if (st.aktif) hareket(st, dt);
    st.fa += (st.fl - st.fa) * (1 - Math.exp(-dt * 9));
    var fx = st.mx, fy = st.my + 112 * CB, alt = st.fl === 0 ? 'kirmizi' : 'mavi', n = 0;
    st.kapilar.forEach(function (g) {
      var dx = fx - g.x, dy = fy - g.top, d = Math.hypot(dx, dy), R = 400;
      g.etki = 0; g.tur = 0;
      if (g.kilit) { g.top += (KAPI_Y - KAPI_YOL - g.top) * Math.min(1, dt * 5); n++; return; }
      var ay = G;
      if (d < R && Math.abs(dx) < 220) {
        var f = 7 * Math.pow(1 - d / R, 1.5), ceker = alt !== g.kutup, uy = dy / Math.max(d, 1);
        g.etki = f / 7; g.tur = ceker ? 1 : -1; ay += (ceker ? 1 : -1) * f * G * uy;
      }
      g.v += (ay - 7 * g.v) * dt; g.top += g.v * dt;
      if (g.top > KAPI_Y + 12) { g.top = KAPI_Y + 12; g.v = 0; }
      if (g.top < KAPI_Y - KAPI_YOL) { g.top = KAPI_Y - KAPI_YOL; g.v = 0; }
      if (Math.abs(dx) < 100 * CB && g.top < fy - 22) { g.top = fy - 22; if (g.v < 0) g.v = 0; }
      if ((KAPI_Y - g.top) / KAPI_YOL > 0.85) g.kT += dt; else g.kT = 0;
      if (g.kT > 0.3) { g.kilit = true; ses(O, 'yapis', 0.7); efekt(O, 'pirilti', g.x, KAPI_Y - 100, {}); }
    });
    if (!st.bitti && n >= 1) { st.bitti = true; st.kutla = 1; st.yuruT = 0; }
    if (st.bitti) {
      st.yuruT += dt; if (st.yuruT > 2.6) kutlaBasla(st, O); st.kostX = 570 + (1380 - 570) * MF.ease(Math.min(1, st.yuruT / 2.6));
      if (st.yuruT > 2.9 && !st.kazGit) { st.kazGit = true; try { O.feza && O.feza('sevin'); O.kazandi(); } catch (e) { hata('kazandi', e); } }
    }
  };
  function okCiz(c, x, y, yukari, renk, a, sag) {   // büyük tombul ok (aşağı bakar; yukari = ters)
    c.save(); c.globalAlpha = a; c.translate(x, y); if (sag) c.rotate(-Math.PI / 2); c.scale(1, yukari ? -1 : 1);
    c.beginPath(); c.moveTo(-22, -62); c.lineTo(22, -62); c.lineTo(22, 4); c.lineTo(52, 4); c.lineTo(0, 66); c.lineTo(-52, 4); c.lineTo(-22, 4); c.closePath();
    c.fillStyle = renk; c.fill(); c.lineWidth = 4; c.strokeStyle = KON; c.lineJoin = 'round'; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); dis(c, -14, -54, 9, 48, 4); c.fill();
    c.restore();
  }
  CIZ[5] = function (st, c, t) {
    var i;
    // hazine: parlayan kristaller
    parlat(c, 1430, 790, 230, 0.7 + 0.12 * Math.sin(t * 1.2));
    kume(c, 1400, 880, 1.25, 0, 91, false); kume(c, 1500, 880, 0.9, 0, 92, false);
    [[1380, 700], [1470, 740], [1430, 650]].forEach(function (s, n) { var ph = Math.sin(t * 1.1 + n * 2); if (ph > 0) yildiz4(c, s[0], s[1], 10 + 8 * ph, 0.9 * ph, '#fff6c8'); });
    // kapılar
    st.kapilar.forEach(function (g, n) {
      var cx = g.x;
      // çerçeve
      [-1, 1].forEach(function (s) { c.beginPath(); dis(c, cx + s * 82 - 14, 240, 28, 640, 8); dolgu(c, '#c9bdf7', 3.4); c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(cx + s * 82 - 10, 250, 7, 620); });
      var yak = Math.abs(st.mx - cx) < 150 * CB && st.my + 112 * CB > 215 ? 1 : 0;   // mıknatıs üst kirişin içinden geçerken kiriş silikleşsin (iç içe görünmesin)
      st.kirA = (st.kirA == null ? 1 : st.kirA) + ((1 - 0.7 * yak) - (st.kirA == null ? 1 : st.kirA)) * 0.12;
      c.save(); c.globalAlpha = st.kirA;
      c.beginPath(); dis(c, cx - 110, 226, 220, 54, 14); dolgu(c, '#e3dbff', 3.6);
      // kilit lambası
      c.beginPath(); c.arc(cx, 253, 14, 0, TAU); dolgu(c, g.kilit ? '#59d86a' : '#7a6a86', 3);
      if (g.kilit) parlat(c, cx, 253, 70, 0.7);
      c.restore();
      // kapı gövdesi (zemin altına inmez)
      c.save(); c.beginPath(); c.rect(cx - 140, 280, 280, 600); c.clip();
      var gt = g.top;
      c.beginPath(); dis(c, cx - 55, gt, 110, KAPI_H, 8); dolgu(c, '#ffd9a0', 3.6);
      c.save(); c.clip();
      c.strokeStyle = 'rgba(43,74,107,0.25)'; c.lineWidth = 2.5; for (var x = cx - 28; x < cx + 55; x += 28) { c.beginPath(); c.moveTo(x, gt); c.lineTo(x, gt + KAPI_H); c.stroke(); }
      c.fillStyle = '#b9a6ff'; c.fillRect(cx - 56, gt + 90, 112, 14); c.fillRect(cx - 56, gt + 210, 112, 14);
      c.restore();
      c.beginPath(); dis(c, cx - 59, gt - 4, 118, 50, 12); dolgu(c, g.kutup === 'mavi' ? MAVI : KIRMIZI, 3.6);
      c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); dis(c, cx - 48, gt + 4, 18, 32, 6); c.fill();
      c.restore();
    });
    // çek (yeşil, yukarı) / it (mercan, aşağı) okları: kapının yanında, büyük
    st.kapilar.forEach(function (g) {
      if (g.etki < 0.1 || g.kilit) return;
      var ik = g.tur > 0, a = Math.min(1, 0.45 + g.etki * 2.5), by = Math.sin(t * 6) * 6 * (ik ? -1 : 1);
      okCiz(c, g.x + 218, 470 + by, ik, ik ? '#7be0a0' : '#ff8a7a', a);
      if (!ik) { c.save(); c.globalAlpha = a; c.lineCap = 'round'; c.lineWidth = 12; c.strokeStyle = KON; c.beginPath(); c.moveTo(g.x + 194, 400); c.lineTo(g.x + 242, 448); c.moveTo(g.x + 242, 400); c.lineTo(g.x + 194, 448); c.stroke(); c.lineWidth = 6; c.strokeStyle = '#fff'; c.stroke(); c.restore(); }
    });
    // köstebek
    kostSev(st, c, st.kostX, 880, 1.5, t, { yon: 1, sevin: st.bitti && st.yuruT > 2.6, yurur: st.bitti && st.yuruT < 2.6, faz: 1 });
    balonCiz(st, c, t); hedefIlk(st, c, t);
    // çubuk mıknatıs + çevirme halkası
    var ang = st.fa * Math.PI;
    parlat(c, st.mx, st.my, 120 * CB, 0.25);
    cubukCiz(c, st.mx, st.my, ang, t);
    // çevirme okları: kalın, koyu çerçeveli, iki ucu da oklu (iki yönlü) — ışık adasındaki ayna okları gibi
    c.save(); c.translate(st.mx, st.my); c.lineCap = 'round'; c.lineJoin = 'round'; c.globalAlpha = 0.9 + 0.1 * Math.sin(t * 2.2);
    [0, Math.PI].forEach(function (b0) {
      var R = 100 * CB, a0 = b0 - 0.8, a1 = b0 + 0.8, i;
      c.strokeStyle = KON; c.lineWidth = 24; c.beginPath(); c.arc(0, 0, R, a0, a1); c.stroke();
      c.strokeStyle = '#ffe36a'; c.lineWidth = 13; c.beginPath(); c.arc(0, 0, R, a0, a1); c.stroke();
      [[a1, 1], [a0, -1]].forEach(function (e) {
        var ex = Math.cos(e[0]) * R, ey = Math.sin(e[0]) * R, tx = -Math.sin(e[0]) * e[1], ty = Math.cos(e[0]) * e[1];
        c.beginPath(); c.moveTo(ex + tx * 34, ey + ty * 34); c.lineTo(ex - ty * 28 - tx * 4, ey + tx * 28 - ty * 4); c.lineTo(ex + ty * 28 - tx * 4, ey - tx * 28 - ty * 4); c.closePath();
        c.fillStyle = '#ffe36a'; c.fill(); c.lineWidth = 6; c.strokeStyle = KON; c.stroke();
      });
    });
    c.restore();
  };

  // ================= ORTAK ÇİZ / GÜNCELLE =================
  // ---------------- kazanma anı: mıknatıs yukarı, kapak açılır, toplanan eşyalar kabın üstünde zıplar ----------------
  function odulAdim(st, O, dt) {
    if (!st.bitti) return;
    if (st.odulT == null) st.odulT = st.t;
    var d = st.t - st.odulT, k = st.kap, i, e, g;
    st.aktif = false; st.serbest = false;
    var hy = st.adNo === 5 ? 215 : 250; st.my += (hy - st.my) * (1 - Math.exp(-dt * 2.6)); st.hy = st.my; st.hx = st.mx;
    if (st.adNo === 3) { st.mx += (Math.min(st.mx, 1300) - st.mx) * (1 - Math.exp(-dt * 2.2)); st.hx = st.mx; }   // kazanınca mıknatıs sağ üstteki bilet rozetinden uzak dursun
    if (st.adNo === 3) {
      var a = st.araba;
      if (d > 0.7 && a && st.t - (st.hopT || -9) > 1.4 && Math.abs(a.velocity.y) < 0.5) { st.hopT = st.t; O.M.Body.setVelocity(a, { x: a.velocity.x * 0.3, y: -6.5 }); }
      return;
    }
    if (st.adNo === 5 || !k) return;
    var u = Math.max(0, Math.min(1, (d - 0.15) / 0.8)); k.kapA = 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2); if (u <= 0) k.kapA = 0;
    if (!st.ghost) {
      var L = st.hedefListe, n = L.length, ws = L.map(function (h) { return (h.b && h.b.rad ? h.b.rad * 2 : 130) * 1.15 + 20; }), tot = 0, j2, acc = 0;
      ws.forEach(function (w) { tot += w; });
      var fk = Math.min(1, (k.w + 60) / Math.max(1, tot));
      st.ghost = L.map(function (h, j) { var w = ws[j] * fk, x1 = k.cx - 25 - tot * fk / 2 + acc + w / 2; acc += w; return { e: h, g0: 0.5 + 0.6 * j, x1: x1, p0: null }; });
    }
    for (i = 0; i < st.ghost.length; i++) {
      g = st.ghost[i]; e = g.e;
      if (!g.p0 && d >= g.g0) {
        var q = ePoz(e); g.p0 = { x: sinir(q.x, k.ix1 + 20, k.ix2 - 20), y: sinir(q.y, k.rim + 30, 860) };
        if (e.b) e.b.gizle = true;
        g.y1 = k.rim - 78 - (e.b && e.b.hyy ? Math.min(e.b.hyy, 50) : 25) * 1.1;
        ses(O, 'yapis', 0.5); efekt(O, 'pirilti', g.x1, g.y1, {});
      }
    }
  }
  function odulCiz(st, c, t) {
    var d = t - st.odulT, i, j, g, k = st.kap;
    if (st.adNo === 3 || st.adNo === 5) {
      var x = st.adNo === 3 ? st.araba.position.x : 1440, y = st.adNo === 3 ? st.araba.position.y - 30 : 760;
      if (d < 0.5) return;
      var fa = Math.min(1, (d - 0.5) / 0.8);
      parlat(c, x, y, st.adNo === 3 ? 150 : 200, (0.3 + 0.1 * Math.sin(d * 2.2)) * fa);
      for (j = 0; j < 3; j++) { var ph = Math.sin(d * 1.7 + j * 2.1); if (ph > 0) yildiz4(c, x + Math.cos(d * 1.1 + j * 2.1) * 70, y - 40 - j * 14 - ph * 14, 12 + 9 * ph, ph * 0.9 * fa, '#fff6c8'); }
      return;
    }
    if (!st.ghost || !k) return;
    for (i = 0; i < st.ghost.length; i++) {
      g = st.ghost[i]; if (!g.p0) continue;
      var u = d - g.g0, T1 = 0.75, px, py, rot, sc = 1.15;
      if (u < T1) { var s = u / T1, es = 1 - Math.pow(1 - s, 3); px = g.p0.x + (g.x1 - g.p0.x) * es; py = g.p0.y + (g.y1 - g.p0.y) * es - 90 * Math.sin(Math.PI * es); rot = 0.5 * Math.sin(es * Math.PI * 2) * (1 - es); }
      else { var h = u - T1, hp = Math.abs(Math.sin(h * Math.PI / 0.95)); px = g.x1; py = g.y1 - 40 * hp; rot = 0.1 * Math.sin(h * 3.3); sc = 1.15 + 0.05 * hp; }
      var fi = Math.min(1, u / 0.3);
      parlat(c, px, py, 95, (0.34 + 0.12 * Math.sin(u * 2.4)) * fi);
      c.save(); c.globalAlpha = fi; esyaCizTip(c, g.e.tip, px, py, rot, (g.e.ol || 1) * sc); c.restore();
      for (j = 0; j < 3; j++) { var ph2 = Math.sin(u * 1.6 + j * 2.1); if (ph2 > 0.05) yildiz4(c, px + Math.cos(u * 1.0 + j * 2.1) * 62, py - 14 + Math.sin(u * 1.0 + j * 2.1) * 34, 9 + 9 * ph2, ph2 * 0.95 * fi, '#fff6c8'); }
    }
  }
  function adimGenel(st, O, dt) {
    st.t += dt; st.son += dt;
    otoAdim(st, dt);
    if (st.adNo === 3) GUN[3](st, O, dt);
    else if (st.adNo === 5) GUN[5](st, O, dt);
    else { vincAdim(st, O, dt); if (GUN[st.adNo]) GUN[st.adNo](st, O, dt); teslimAdim(st, O, dt); }
    bitirAdim(st, O, dt);
    try { odulAdim(st, O, dt); } catch (e) { hata('odul', e); }
    if (st.kutlaT >= 0 && st.kalpN < 3 && st.t - st.kutlaT > 1.2 * (st.kalpN + 1)) { st.kalpN++; var ky = kostYer(st); efekt(O, 'kalp', ky.x, ky.y - 150 * ky.s, { adet: 4 }); efekt(O, 'maden', ky.x - 80, ky.y - 60, {}); }
    ipucuAdim(st, O, dt);
  }
  function ipucuAdim(st, O, dt) {
    if (st.bitti || st.otoGen || st.pfDown) return;
    st.bos = st.aktif ? 0 : st.bos + dt;
    var esik = st.ilkEl ? 4.5 : 10;
    try {
      if (st.adNo <= 2) {
        if (st.bos > esik) {
          st.bos = 0; st.ilkEl = false;
          if (st.tutulan.length) O.gosterEl && O.gosterEl(st.mx, st.my + 60, (st.kap.ix1 + st.kap.ix2) / 2, 420);
          else {
            var best = null, bd = 1e9; st.hedefListe.forEach(function (e) { if (e.b && !e.b.teslim) { var d = Math.hypot(e.b.position.x - st.mx, e.b.position.y - st.my); if (d < bd) { bd = d; best = e.b; } } });
            if (best) O.gosterEl && O.gosterEl(st.mx, st.my + 60, best.position.x, best.position.y - 20 * st.ms + 60 - YUZ * st.ms + 20);
          }
        }
      } else if (st.adNo === 5) {
        var gk = st.kapilar[0], yanlis = gk && !gk.kilit && gk.tur < 0 && gk.etki > 0.3;
        st.itT = yanlis ? st.itT + dt : 0;
        if (st.itT > 3.5 || st.bos > 9) { st.itT = 0; st.bos = 0; st.ilkEl = false; O.ipucu && O.ipucu(st.mx, st.my, 100); }
      } else if (st.adNo === 3 && st.bos > 5) {
        st.bos = 0; st.ilkEl = false; O.gosterEl && O.gosterEl(st.araba.position.x + 20, st.araba.position.y - 70, st.araba.position.x + 330, st.araba.position.y - 80);
      } else if (st.bos > 24) {
        st.bos = 0; st.ilkEl = false;
        var hx = st.mx, hy = st.my;
        if (st.adNo === 3) { hx = st.araba.position.x; hy = st.araba.position.y - 20; }
        else if (st.adNo === 4) { hx = 700; hy = 780; }
        O.ipucu && O.ipucu(hx, hy, 100);
      }
    } catch (e) { hata('ipucu', e); }
  }

  // ================= DOKUNMA =================
  function dokunIsle(st, tur, x, y, O) {
    if (tur === 'bas' && !st.otoGen && !st.pfDown) { var sh = sevBul(st, x, y); if (sh) { sevTikla(st, O, sh); st.yut = true; return; } st.yut = false; }
    else if (st.yut) { if (tur === 'birak') st.yut = false; return; }
    if (st.bitti && st.adNo !== 5) { return; }
    if (st.adNo === 5) {
      if (st.bitti) return;
      if (tur === 'bas') {
        st.aktif = true; st.bos = 0; st.sur = { x0: x, y0: y, tasi: false, uzerinde: Math.hypot(x - st.mx, y - st.my) < 150 * CB };
        st.hx = sinir(x, 190, 1510); st.hy = sinir(y, 150, 436);
        if (!st.sur.uzerinde) ses(O, 'al', 0.3);
      } else if (tur === 'surukle') {
        if (st.sur && Math.hypot(x - st.sur.x0, y - st.sur.y0) > 24) st.sur.tasi = true;
        st.hx = sinir(x, 190, 1510); st.hy = sinir(y, 150, 436);
      } else if (tur === 'birak') {
        if (st.sur && st.sur.uzerinde && !st.sur.tasi) { st.fl = st.fl ? 0 : 1; ses(O, 'tik', 0.7); efekt(O, 'pirilti', st.mx, st.my, {}); }
        st.sur = null; st.aktif = false;
      }
      return;
    }
    dokunVinc(st, tur, x, y);
    if (tur === 'bas') ses(O, 'miknatis', 0.4);
  }

  // ---------- yardım eli (motor çağırır): o anki duruma göre sıradaki doğru hamle ----------
  function ipucuMik(st, O) {
    if (!st || st.bitti) return;
    O.gosterEl(null);
    var n = st.adNo, i, e;
    if (n === 3) {
      var a = st.araba.position;
      O.ipucu(a.x, a.y - 20, 110);
      O.gosterEl(Math.min(a.x + 20, 1200), a.y - 70, Math.min(a.x + 330, 1480), a.y - 80);
    } else if (n === 5) {
      var g = st.kapilar[0], gerek = g.kutup === 'mavi' ? 0 : 1;   // mavi kapı kırmızı uçla, kırmızı kapı mavi uçla çekilir
      if (st.fl !== gerek) { O.ipucu(st.mx, st.my, 120); }
      else {
        var ty = Math.max(150, g.top - 112 * CB - 40);
        O.ipucu(g.x, ty, 110); O.gosterEl(st.mx, st.my + 50, g.x, ty + 50);
      }
    } else {
      var bekleyen = [], tx, ty2, kp = st.kap, best = null, bd = 1e9;
      for (i = 0; i < st.hedefListe.length; i++) {
        e = st.hedefListe[i]; if (e.b && (e.b.teslim || e.b.yapisik || (kp && kapIci(kp, e.b)))) continue;
        bekleyen.push(e);
        var pz = ePoz(e), dd = Math.hypot(pz.x - st.mx, pz.y - st.my); if (dd < bd) { bd = dd; best = e; }
      }
      if (st.tutulan.length && (!best || st.tutulan.length >= st.maxTasi)) {
        tx = (kp.ix1 + kp.ix2) / 2; O.ipucu(tx, 440, 120); O.gosterEl(st.mx, st.my + 60, tx, 420);
      } else if (best) {
        var q = ePoz(best); tx = q.x; ty2 = q.y - YUZ * st.ms + 60 - 4;
        O.ipucu(q.x, q.y, 100); O.gosterEl(st.mx, st.my + 60, tx, ty2);
      } else if (kp) O.ipucu((kp.ix1 + kp.ix2) / 2, 440, 120);
    }
  }

  // ================= ADA TANIMI =================
  function ikon(c, r) {
    c.save(); c.scale(r / 50, r / 50);
    var g = c.createRadialGradient(-12, -16, 4, 0, 0, 52); g.addColorStop(0, '#b085e0'); g.addColorStop(1, '#5d3a8c');
    c.beginPath(); c.arc(0, 0, 50, 0, TAU); c.fillStyle = g; c.fill(); c.lineWidth = 4; c.strokeStyle = KON; c.stroke();
    kristal(c, -26, 30, 0.34, '#4fd6e0', -0.2, 1); kristal(c, 28, 32, 0.4, '#ffd25a', 0.2, 1);
    nalCiz(c, 0, -8, 0.5, true, 0);
    c.restore();
  }
  var BOL = [
    { adNo: 1, ad: 'Vinç', sesler: { giris: 'miknatis1_giris', ogret: 'miknatis1_ogret', ipucu: 'miknatis1_ipucu', bitis: 'miknatis1_bitis' }, yerGoster: true, ipucuSonra: 1, dikeyOdak: { x0: 30, x1: 1740 } },
    { adNo: 2, ad: 'Yığın', sesler: { giris: 'miknatis2_giris', ogret: 'miknatis2_ogret', ipucu: 'miknatis2_ipucu', bitis: 'miknatis2_bitis' }, yerGoster: true, ipucuSonra: 1, dikeyOdak: { x0: 30, x1: 1740 } },
    { adNo: 3, ad: 'Araba', sesler: { giris: 'miknatis3_giris', ogret: 'miknatis3_ogret', ipucu: 'miknatis3_ipucu', bitis: 'miknatis3_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 30, x1: 1740 } },
    { adNo: 4, ad: 'Kum', sesler: { giris: 'miknatis4_giris', ogret: 'miknatis4_ogret', ipucu: 'miknatis4_ipucu', bitis: 'miknatis4_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 30, x1: 1740 } },
    { adNo: 5, ad: 'Kapı', sesler: { giris: 'miknatis5_giris', ogret: 'miknatis5_ogret', ipucu: 'miknatis5_ipucu', bitis: 'miknatis5_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 40, x1: 1730 } }];

  var ADA = {
    id: 'miknatis', sira: 3, ad: 'Mıknatıs Madeni', renk: '#8b5bbf',
    ikon: ikon, arkaPlan: arkaPlan, bolumler: BOL,
    baslat: function (adNo, O) {
      try { O.calistirVar && O.calistirVar(false); O.tepsi && O.tepsi([]); } catch (e) { hata('tepsi', e); }
      var st = yeniDurum(O, adNo);
      try { KUR[adNo](st, O); } catch (e) { hata('kur' + adNo, e); }
      return st;
    },
    guncelle: function (st, dt, O) { try { adimGenel(st, O, dt); } catch (e) { hata('guncelle', e); } },
    ciz: function (st, c, O) { try { sevCiz(st, c, st.t); CIZ[st.adNo](st, c, st.t); if (st.odulT != null) odulCiz(st, c, st.t); if (st.kutlaT >= 0 && st.kap) { var kp = st.kap, kg = Math.max(0, 1 - (st.t - st.kutlaT) / 4); parlat(c, kp.cx, kp.rim + 90, 260, 0.5 * kg); } } catch (e) { hata('ciz', e); } },
    dokun: function (st, tur, x, y, O) { try { dokunIsle(st, tur, x, y, O); } catch (e) { hata('dokun', e); } },
    ipucu: function (st, O) { try { ipucuMik(st, O); } catch (e) { hata('ipucu', e); } },
    tepsidenAl: function () {},
    calistir: function () {},
    sifirla: function (st, O) { st.aktif = false; st.serbest = false; },
    oto: function (st, O) {
      if (st.otoGen) return;
      try {
        if (st.adNo === 3) st.otoGen = oto3(st, ADA, O);
        else if (st.adNo === 5) st.otoGen = oto5(st, ADA, O);
        else st.otoGen = vincOto(st, ADA, O);
      } catch (e) { hata('oto', e); }
    },
    temizle: function (st, O) { try { st.govdeler.concat(st.esy).forEach(function (b) { O.cikar && O.cikar(b); }); st.otoGen = null; } catch (e) { hata('temizle', e); } }
  };

  function* oto3(st, A, O) {
    yield* bekleSn(0.6);
    st.pf.x = st.mx; st.pf.y = st.my + 60; A.dokun(st, 'bas', st.pf.x, st.pf.y, O); st.pfDown = true;
    for (var i = 0; i < 120 * 40 && !st.bitti; i++) {
      var a = st.araba.position, tx = a.x + 150, ty = a.y - 120 + 60, dx = tx - st.pf.x, dy = ty - st.pf.y, d = Math.hypot(dx, dy), sp = Math.min(d, 900 / 120);
      if (d > 0.1) { st.pf.x += dx / d * sp; st.pf.y += dy / d * sp; }
      A.dokun(st, 'surukle', st.pf.x, st.pf.y, O); yield;
    }
    A.dokun(st, 'birak', st.pf.x, st.pf.y, O); st.pfDown = false;
  }
  function* oto5(st, A, O) {
    yield* bekleSn(0.4);
    var si, i;
    for (si = 0; si < st.kapilar.length; si++) {
      var g = st.kapilar[si], uygun = g.kutup === 'mavi' ? 0 : 1;   // mavi kapı kırmızı uçla çekilir
      if (st.fl !== uygun) {
        A.dokun(st, 'bas', st.mx, st.my, O); yield* bekleSn(0.08); A.dokun(st, 'birak', st.mx, st.my, O); yield* bekleSn(0.4);
      }
      st.pf.x = st.mx; st.pf.y = st.my; A.dokun(st, 'bas', st.pf.x, st.pf.y, O); st.pfDown = true;
      yield* parmakGit(st, A, O, g.x, 370, 2200);
      for (i = 0; i < 120 * 8 && !g.kilit; i++) {
        var ty = Math.max(150, g.top - 112 * CB - 40); var dy = ty - st.pf.y;
        st.pf.y += Math.max(-250 / 120, Math.min(250 / 120, dy)); A.dokun(st, 'surukle', st.pf.x, st.pf.y, O); yield;
      }
      yield* bekleSn(0.3);
      A.dokun(st, 'birak', st.pf.x, st.pf.y, O); st.pfDown = false;
    }
  }

  global.ADALAR = global.ADALAR || [];
  global.ADALAR.push(ADA);
})(window);
