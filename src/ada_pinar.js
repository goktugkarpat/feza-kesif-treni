/* Feza'nın Keşif Treni — Karga Pınarı (sira 17, bölüm 81–85). Sözleşme: SPEC.md §3, PLAN100.md
   Kural: taş (kaba taş) kavanoza girince su YÜKSELİR (karga hikâyesi); büyük taş çok, küçük çakıl az yükseltir;
          ince uzun kapta su çabuk, geniş kapta yavaş yükselir; birbirine bağlı kaplarda su aynı yüksekliğe çıkar.
   81 Susuz karga (tek kavanoz, kaba taş)   82 Büyük taş, küçük çakıl   83 İnce kap mı geniş kap mı (iki kap)
   84 Bağlı kaplar (taş büyük kaba, karga ince kaptan içer)   85 Karga ailesi (anne ve yavru karga, bağlı üç kap)
   Fizik: Matter gövdesi YOK. Su seviyesi her karede HESAPLANIR: kap içi hacim − taşların kapladığı yer.
   Taşlar kendi içinde, belirli (rastgelesiz) bir yerleşme hesabıyla kabın dibine dizilir. */
(function (global) {
  'use strict';
  var KON = '#2b4a6b', TAU = Math.PI * 2;

  function hata(k, e) { try { global.MF && MF.hata('pinar ' + k, e); } catch (x) {} }
  // dikey ekranda sahne yukarı kayar (üstteki boş gökyüzü azalsın): içerideki y değeri ekranda y - DY olur
  var DYD = -20;
  function DY() { try { var k = global.OYUN && global.OYUN.kamera && global.OYUN.kamera(); return k && k.dikey ? DYD : 0; } catch (e) { return 0; } }
  function ef(O, tur, x, y, o) { try { O.efekt(tur, x, y - DY(), o || {}); } catch (e) {} }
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

  /* ------------------------------------------------------------ sabitler */
  var GY = 866;            // tezgâh (taş sıra) üstü
  var DOLGU = 16;          // cam kalınlığı
  var Z = 1.25;            // her şeyin ölçeği (kap, taş, karga): sahne büyük görünsün
  var GR = 3200, VT = 420; // düşüş ivmesi, suda batış hızı (px/sn)
  var CAM_ISIK = 'rgba(255,255,255,0.30)';
  var TASREN = { tas: '#a99be8', cakil: '#ffbd8c' };
  var TIPAD = { tas: 'pn_tas', cakil: 'pn_cakil' };
  function tipOf(ad) { return String(ad).replace(/^pn_/, ''); }
  var KARGA_A = { ren: '#5b6bc0', karin: '#c3ccff', s: 1.25 };   // anne karga
  var KARGA_B = { ren: '#7a8be6', karin: '#d9dfff', s: 0.95 };   // yavru karga
  var DALIS = 64;          // karganın kabın ağzından ne kadar aşağı uzanabildiği (mark = kap ağzı − DALIS)

  /* Bölüm tanımları. kaplar: x (merkez), w (iç genişlik), h0 (başlangıç su yüksekliği), tur, grp (bağlı kap grubu)
     kargalar: kaplar (içebileceği kap(lar)), x (dinlenme yeri), dir, plan (karganın doyması için gereken EN AZ taş: [tip, kap, adet]) */
  var SEV = {
    1: { rad: { tas: 52 },
         kaplar: [{ x: 880, w: 130, h0: 140, tur: 'kavanoz' }],
         kargalar: [{ kaplar: [0], x: 1160, dir: -1, plan: [['tas', 0, 3]], ac: KARGA_A }],
         tepsi: [['tas', 4]], dogru: [0], balik: false, odak: [430, 1450] },
    2: { rad: { tas: 52, cakil: 24 },
         kaplar: [{ x: 1020, w: 130, h0: 130, tur: 'kavanoz' }],
         kargalar: [{ kaplar: [0], x: 740, dir: 1, plan: [['tas', 0, 2]], ac: KARGA_A }],
         tepsi: [['tas', 2], ['cakil', 3]], dogru: [0], balik: true, odak: [430, 1450] },
    3: { rad: { tas: 40 },
         kaplar: [{ x: 680, w: 300, h0: 100, tur: 'genis', grp: 0 }, { x: 1335, w: 110, h0: 100, tur: 'ince', grp: 1 }],
         kargalar: [{ kaplar: [0, 1], x: 1048, dir: 1, plan: [['tas', 1, 2]], olc: 1, ac: KARGA_A }],
         tepsi: [['tas', 3]], dogru: [1], balik: true, odak: [440, 1480] },
    4: { rad: { tas: 46 },
         kaplar: [{ x: 690, w: 200, h0: 190, tur: 'genis', grp: 0 }, { x: 1130, w: 64, h0: 190, tur: 'tup', grp: 0 }],
         kargalar: [{ kaplar: [1], x: 1365, dir: -1, plan: [['tas', 0, 3]], ac: KARGA_A }],
         tepsi: [['tas', 4]], dogru: [0], balik: true, boru: true, odak: [430, 1480] },
    5: { rad: { tas: 46, cakil: 22 },
         kaplar: [{ x: 570, w: 130, h0: 190, tur: 'kavanoz', grp: 0 }, { x: 830, w: 50, h0: 190, tur: 'tup', grp: 0 }, { x: 1278, w: 50, h0: 190, tur: 'tup', grp: 0 }],
         kargalar: [{ kaplar: [1], x: 1068, dir: -1, plan: [['tas', 0, 2]], ac: KARGA_A }, { kaplar: [2], x: 1470, dir: -1, plan: [['tas', 0, 3]], ac: KARGA_B }],
         tepsi: [['tas', 3], ['cakil', 2]], dogru: [0], balik: true, boru: true, odak: [400, 1560] }
  };
  function cfg(n) { return SEV[n] || SEV[1]; }

  /* ------------------------------------------------------------ yerleşme ve su hesabı */
  // taşın (merkez x, yarıçap r) kabın dibinden/öteki taşlardan aldığı destek (merkez y; küçük y = yüksek)
  function destekY(k, list, x, r, yoksay) {
    var y = k.floor - r, i, s, dx, dd, yy;
    for (i = 0; i < list.length; i++) {
      s = list[i]; if (s === yoksay) continue;
      dx = x - s.rx; dd = s.r + r;
      if (dx < dd && dx > -dd) { yy = s.ry - Math.sqrt(dd * dd - dx * dx); if (yy < y) y = yy; }
    }
    return y;
  }
  // taş x0'dan düşer, en alçak yere yuvarlanır. Döner {x, y, path:[{x,y}]} (path[0] = ilk değme yeri)
  function dalis(k, list, r, x0) {
    var lo = k.xl + r + 5, hi = k.xr - r - 5, step = 4, x, y, path, it, yl, yr, yb, ny;
    if (lo > hi) return null;
    x = cl(x0, lo, hi); y = destekY(k, list, x, r); path = [{ x: x, y: y }];
    for (it = 0; it < 320; it++) {
      yl = (x - step >= lo) ? destekY(k, list, x - step, r) : -1e9;
      yr = (x + step <= hi) ? destekY(k, list, x + step, r) : -1e9;
      yb = Math.max(yl, yr);
      if (yb <= y + 0.002) break;
      if (yl > yr) x -= step; else if (yr > yl) x += step; else x += (list.length % 2 ? step : -step);
      ny = destekY(k, list, x, r); y = ny; path.push({ x: x, y: y });
    }
    return { x: x, y: y, path: path };
  }
  // taşın su yüzeyinin (y = ys) altında kalan alanı
  function altAlan(s, ys) {
    var r = s.r, dd = s.ry - ys;
    if (dd >= r) return Math.PI * r * r;
    if (dd <= -r) return 0;
    return Math.PI * r * r - (r * r * Math.acos(dd / r) - dd * Math.sqrt(r * r - dd * dd));
  }
  // grubun su yüksekliği (kap dibinden): kap içi hacim − taşların kapladığı yer = toplam su
  function seviyeCoz(d, gi, taslar) {
    var g = d.grp[gi], lo = 0, hi = 1400, i, mid, f, j, s, kp = g.kaplar, fl = d.kap[kp[0]].floor, sw = 0;
    for (i = 0; i < kp.length; i++) sw += d.kap[kp[i]].w;
    for (i = 0; i < 44; i++) {
      mid = (lo + hi) / 2; f = sw * mid - g.vol;
      for (j = 0; j < taslar.length; j++) { s = taslar[j]; if (d.kap[s.kap].grp === gi) f -= altAlan(s, fl - mid); }
      if (f > 0) hi = mid; else lo = mid;
    }
    return (lo + hi) / 2;
  }
  function aktifTaslar(d) { var l = [], i; for (i = 0; i < d.tas.length; i++) if (d.tas[i].say) l.push(d.tas[i]); return l; }
  function planSeviye(d, plan, gi) {   // boş kapta plan taşlarını ortadan bırakıp su yüksekliğini hesapla
    var tmp = d.kap.map(function () { return []; }), all = [];
    plan.forEach(function (p) {
      for (var i = 0; i < p[2]; i++) {
        var k = d.kap[p[1]], r = d.rad[p[0]], res = dalis(k, tmp[p[1]], r, k.x);
        var o = { kap: p[1], r: r, rx: res.x, ry: res.y }; tmp[p[1]].push(o); all.push(o);
      }
    });
    return seviyeCoz(d, gi, all);
  }

  /* ------------------------------------------------------------ çizim: taş, balık, karga */
  function tasSekil(seed) { var r = MF.rnd(seed), v = [], i; for (i = 0; i < 9; i++) v.push(r()); return v; }
  function tasYol(c, x, y, r, rot, v) {
    var n = v.length, pts = [], i, a, rr;
    for (i = 0; i < n; i++) { a = rot + i / n * TAU; rr = r * (0.9 + 0.13 * v[i]); pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
    c.beginPath();
    c.moveTo((pts[0][0] + pts[n - 1][0]) / 2, (pts[0][1] + pts[n - 1][1]) / 2);
    for (i = 0; i < n; i++) { var p = pts[i], q = pts[(i + 1) % n]; c.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
    c.closePath();
  }
  function tasCiz(c, x, y, r, rot, tip, v, ek) {
    var ren = TASREN[tip] || '#a99be8';
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    c.lineWidth = Math.max(2.6, r * 0.085); c.strokeStyle = KON;
    tasYol(c, x, y, r, rot, v); c.fillStyle = ren; c.fill();
    c.save(); c.clip();
    c.fillStyle = koyu(ren, 0.84); c.beginPath(); c.ellipse(x + r * 0.28, y + r * 0.36, r * 0.9, r * 0.62, rot * 0.3 + 0.5, 0, TAU); c.fill();
    c.fillStyle = koyu(ren, 0.72);
    c.beginPath(); c.arc(x + Math.cos(rot + 1.0) * r * 0.45, y + Math.sin(rot + 1.0) * r * 0.45, r * 0.11, 0, TAU); c.fill();
    c.beginPath(); c.arc(x + Math.cos(rot + 3.6) * r * 0.5, y + Math.sin(rot + 3.6) * r * 0.5, r * 0.08, 0, TAU); c.fill();
    c.beginPath(); c.arc(x + Math.cos(rot + 5.2) * r * 0.36, y + Math.sin(rot + 5.2) * r * 0.36, r * 0.1, 0, TAU); c.fill();
    c.restore();
    tasYol(c, x, y, r, rot, v); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(x - r * 0.34, y - r * 0.4, r * 0.3, r * 0.14, -0.7, 0, TAU); c.fill();
    c.restore();
  }
  function tasIkon(tip) {
    var v = tasSekil(tip === 'tas' ? 311 : 523);
    return function (ctx, r) { var k = tip === 'tas' ? 0.86 : 0.42; tasCiz(ctx, 0, 0, r * k, 0.4, tip, v); };
  }

  function balik(c, x, y, s, yon, t, sev) {
    var sal = Math.sin(t * 5) * 0.12;
    c.save(); c.translate(x, y); c.scale(s * yon, s); c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = 3.4; c.strokeStyle = KON;
    c.save(); c.translate(-26, 0); c.rotate(sal);
    c.fillStyle = '#ffb84a'; c.beginPath(); c.moveTo(4, 0); c.quadraticCurveTo(-20, -18, -28, -20); c.quadraticCurveTo(-18, 0, -28, 20); c.quadraticCurveTo(-20, 18, 4, 0); c.closePath(); c.fill(); c.stroke(); c.restore();
    c.fillStyle = '#ff9a5c'; c.beginPath(); c.ellipse(0, 0, 32, 22, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#ffd9b0'; c.beginPath(); c.ellipse(4, 8, 22, 10, 0, 0, TAU); c.fill();
    c.fillStyle = '#ffb84a'; c.beginPath(); c.moveTo(-6, -18); c.quadraticCurveTo(0, -34, 12, -20); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(16, -4, 7.5, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = KON; c.beginPath(); c.arc(18, -4, 3.6, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(19.4, -5.6, 1.3, 0, TAU); c.fill();
    c.lineWidth = 2.6; c.beginPath();
    if (sev) { c.fillStyle = '#ff6f8f'; c.arc(26, 7, 5, 0, Math.PI); c.closePath(); c.fill(); } else c.arc(25, 5, 4, 0.2, 2.6);
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.ellipse(-6, -10, 9, 3.6, -0.3, 0, TAU); c.fill();
    c.restore();
  }

  function damla(c, x, y, s, renk) {
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineWidth = 3.6; c.strokeStyle = KON;
    c.beginPath(); c.moveTo(0, -46); c.bezierCurveTo(10, -26, 34, -8, 34, 10); c.arc(0, 10, 34, 0, Math.PI); c.bezierCurveTo(-34, -8, -10, -26, 0, -46); c.closePath();
    c.fillStyle = renk || '#5fe0d6'; c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.ellipse(-13, 4, 7, 13, 0.35, 0, TAU); c.fill();
    c.restore();
  }
  function kalpCiz(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = KON; c.fillStyle = '#ff6f8f';
    c.beginPath(); c.moveTo(0, 22); c.bezierCurveTo(-34, -2, -26, -30, -10, -28); c.bezierCurveTo(-3, -27, 0, -20, 0, -16);
    c.bezierCurveTo(0, -20, 3, -27, 10, -28); c.bezierCurveTo(26, -30, 34, -2, 0, 22); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(-12, -16, 6, 3.5, -0.7, 0, TAU); c.fill(); c.restore();
  }

  /* karga: ayak (x,y) yere basar; yerel çerçeve sağa bakar (dir=-1 → aynalanır). hx,hy = baş merkezi (yerel, gövde eğiminden bağımsız) */
  function karga(c, o) {
    var s = o.s, dir = o.dir, t = o.t, tilt = o.tilt || 0, ren = o.ren, kn = o.kanat || 0, hx = o.hx, hy = o.hy, ha = o.ha || 0, agiz = o.agiz || 0, goz = o.goz || 'n';
    var kK = koyu(ren, 0.78), kar2 = o.karin, ct = Math.cos(tilt), st = Math.sin(tilt);
    c.save(); c.translate(o.x, o.y); c.scale(dir * s, s); c.lineJoin = 'round'; c.lineCap = 'round';
    // bacaklar + ayaklar
    c.strokeStyle = KON; c.lineWidth = 10;
    c.beginPath(); c.moveTo(-14, -34); c.lineTo(-16, -3); c.moveTo(16, -34); c.lineTo(18, -3); c.stroke();
    c.strokeStyle = '#ffb84a'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(-14, -34); c.lineTo(-16, -3); c.moveTo(16, -34); c.lineTo(18, -3); c.stroke();
    c.fillStyle = '#ffb84a'; c.strokeStyle = KON; c.lineWidth = 3.4; yuv(c, -34, -8, 34, 11, 5.5); c.fill(); c.stroke(); yuv(c, 0, -8, 34, 11, 5.5); c.fill(); c.stroke();
    // gövde (eğilebilir)
    c.save(); c.rotate(tilt);
    c.fillStyle = kK; c.lineWidth = 4; c.strokeStyle = KON;
    c.save(); c.translate(-44, -70); c.rotate(0.5); c.beginPath(); c.ellipse(-22, 0, 36, 14, 0, 0, TAU); c.fill(); c.stroke(); c.restore();
    c.save(); c.translate(-42, -60); c.rotate(0.95); c.beginPath(); c.ellipse(-20, 0, 32, 13, 0, 0, TAU); c.fill(); c.stroke(); c.restore();
    c.fillStyle = ren; c.beginPath(); c.ellipse(0, -80, 47, 53, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = kar2; c.beginPath(); c.ellipse(14, -68, 28, 38, 0.1, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.ellipse(-16, -116, 15, 6, -0.7, 0, TAU); c.fill();
    c.save(); c.translate(2, -100); c.rotate(-kn * 1.25 + Math.sin(t * 1.4) * 0.03);
    c.fillStyle = kK; c.beginPath(); c.ellipse(-16, 22, 25, 42, 0.28, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.ellipse(-22, 4, 5, 18, 0.28, 0, TAU); c.fill();
    c.restore();
    c.restore();
    // boyun
    var sx = 20 * ct + 108 * st, sy = 20 * st - 108 * ct;
    var mx = (sx + hx) / 2 - 10, my = (sy + hy) / 2 + 6;
    c.strokeStyle = KON; c.lineWidth = 46; c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(mx, my, hx, hy); c.stroke();
    c.strokeStyle = ren; c.lineWidth = 38; c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(mx, my, hx, hy); c.stroke();
    // baş
    c.save(); c.translate(hx, hy); c.rotate(ha);
    c.fillStyle = ren; c.strokeStyle = KON; c.lineWidth = 4;
    c.beginPath(); c.ellipse(-8, -32, 6, 12, -0.5, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(2, -35, 6, 12, -0.15, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.arc(0, 0, 32, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.ellipse(-10, -19, 11, 5, -0.5, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,120,150,0.45)'; c.beginPath(); c.arc(6, 13, 7, 0, TAU); c.fill();
    // gaga
    c.save(); c.translate(22, 6); c.rotate(agiz * 0.5);
    c.fillStyle = '#ff9f2e'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(24, -1, 38, 8); c.quadraticCurveTo(20, 14, 0, 11); c.closePath(); c.fill(); c.stroke();
    if (agiz > 0.2) { c.fillStyle = '#ff7a9c'; c.beginPath(); c.ellipse(15, 3, 11 * Math.min(1, agiz * 1.4), 3.4, 0.2, 0, TAU); c.fill(); }
    c.restore();
    c.fillStyle = '#ffb84a'; c.lineWidth = 3.6; c.beginPath(); c.moveTo(20, -14); c.quadraticCurveTo(52, -16, 66, 2); c.quadraticCurveTo(46, 5, 20, 5); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(43,74,107,0.55)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(34, -5); c.lineTo(40, -4); c.stroke();
    // göz
    if (goz === 'mutlu') { c.strokeStyle = KON; c.lineWidth = 4; c.beginPath(); c.arc(5, -5, 9, Math.PI * 1.12, Math.PI * 1.88); c.stroke(); }
    else if (goz === 'kapali') { c.strokeStyle = KON; c.lineWidth = 4; c.beginPath(); c.moveTo(-4, -7); c.quadraticCurveTo(5, -2, 14, -7); c.stroke(); }
    else {
      var er = goz === 'sasir' ? 13.5 : 11, pr = goz === 'sasir' ? 3.8 : 5.6;
      c.fillStyle = '#fff'; c.strokeStyle = KON; c.lineWidth = 3.4; c.beginPath(); c.arc(5, -7, er, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = KON; c.beginPath(); c.arc(8.2, -6, pr, 0, TAU); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(9.6, -8.2, 2, 0, TAU); c.fill();
    }
    c.restore();
    c.restore();
  }

  /* ------------------------------------------------------------ kap, su, boru */
  function camYolu(c, x0, y0, x1, y1, rb) {   // üstü açık U
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0, y1 - rb); c.arcTo(x0, y1, x0 + rb, y1, rb); c.lineTo(x1 - rb, y1); c.arcTo(x1, y1, x1, y1 - rb, rb); c.lineTo(x1, y0);
  }
  var LIPREN = { kavanoz: '#7fd8b4', genis: '#ffd45c', ince: '#ff8a7a', tup: '#b9a6ff' };
  function kapCiz(c, d, k, t) {
    var g = d.grp[k.grp], ys = k.floor - g.hd, xl = k.xl, xr = k.xr, W = DOLGU, fl = k.floor, rim = k.rim, i, x;
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = 'rgba(40,70,110,0.16)'; c.beginPath(); c.ellipse(k.x, GY + 6, k.w / 2 + W + 28, 11, 0, 0, TAU); c.fill();
    // cam arkası
    camYolu(c, xl - W, rim, xr + W, fl + W, 18); c.lineTo(xl - W, rim); c.closePath(); c.fillStyle = 'rgba(255,255,255,0.34)'; c.fill();
    // iç: önce su, sonra balık ve taşlar, en üstte ince su tonu (taşlar suyun içinde ama net görünür)
    c.save(); c.beginPath(); c.rect(xl, rim - 520, k.w, fl - rim + 520 + 1); c.clip();
    var fju = (k.fj != null && k.fj >= 0) ? (d.t - k.fj) : -1;
    var rp = k.rip, wave = function (xx) { return ys + Math.sin(xx * 0.07 + t * 2.4) * 1.8 + (rp > 0.02 ? Math.sin((xx - k.x) * 0.1 - t * 11) * rp * 3.2 : 0); };
    var suYol = function () {
      c.beginPath(); c.moveTo(xl - 2, fl + 4); c.lineTo(xl - 2, wave(xl));
      for (x = xl; x <= xr; x += 6) c.lineTo(x, wave(x));
      c.lineTo(xr + 2, wave(xr)); c.lineTo(xr + 2, fl + 4); c.closePath();
    };
    var gr = c.createLinearGradient(0, ys, 0, fl);
    gr.addColorStop(0, 'rgba(128,236,228,0.62)'); gr.addColorStop(1, 'rgba(38,190,198,0.78)');
    suYol(); c.fillStyle = gr; c.fill();
    if (k.fish && !(fju >= 0 && fju < 1.05)) {
      var fs = k.w < 150 ? 0.62 : 0.85, fp = k.fish, fx = k.x + Math.sin(t * fp.hiz + fp.ph) * Math.max(0, k.w / 2 - 40 * fs - 8);
      var fy = ys + 46 * fs + Math.sin(t * 1.7 + fp.ph) * 6 + (k.fishZ || 0);
      balik(c, fx, fy, fs, Math.cos(t * fp.hiz + fp.ph) >= 0 ? 1 : -1, t, d.sev);
    }
    for (i = 0; i < k.st.length; i++) { var s = k.st[i]; tasCiz(c, s.x, s.y, s.r, s.rot, s.tip, s.v); }
    suYol(); c.fillStyle = 'rgba(70,205,212,0.22)'; c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 3.4; c.beginPath();
    for (x = xl; x <= xr; x += 6) { if (x === xl) c.moveTo(x, wave(x)); else c.lineTo(x, wave(x)); } c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(xl, Math.min(fl - 6, ys + 16), k.w, 7);
    c.restore();
    if (k.fish && fju >= 0 && fju < 1.05) {   // balık sudan zıplar
      var ju = Math.min(1, fju), fs2 = (k.w < 150 ? 0.62 : 0.85) * 1.1, jx = k.x + (ju - 0.5) * Math.min(60, k.w * 0.3), jy = ys + 20 - Math.sin(Math.PI * ju) * 150;
      c.save(); c.translate(jx, jy); c.rotate(Math.cos(Math.PI * ju) * -0.9); balik(c, 0, 0, fs2, 1, t, true); c.restore();
    }
    // dış cam çizgisi
    camYolu(c, xl - W, rim, xr + W, fl + W, 18); c.strokeStyle = KON; c.lineWidth = 5; c.stroke();
    camYolu(c, xl, rim + 4, xr, fl, 6); c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 3; c.stroke();
    // cam parlaması
    c.fillStyle = 'rgba(255,255,255,0.55)'; yuv(c, xl + 7, rim + 30, 8, Math.max(40, (fl - rim) * 0.5), 4); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.4)'; yuv(c, xl + 7, rim + 30 + Math.max(40, (fl - rim) * 0.5) + 10, 8, 12, 4); c.fill();
    // dudak
    var lr = LIPREN[k.tur] || '#7fd8b4';
    c.fillStyle = lr; c.strokeStyle = KON; c.lineWidth = 4.4; yuv(c, xl - W - 9, rim - 8, k.w + 2 * W + 18, 19, 9.5); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.55)'; yuv(c, xl - W + 2, rim - 4, Math.max(14, (k.w + 2 * W) * 0.4), 5, 2.5); c.fill();
    c.restore();
  }
  function boruCiz(c, d, k1, k2, t) {   // iki kabın dibini bağlayan cam boru
    var x0 = k1.xr + DOLGU, x1 = k2.xl - DOLGU, y0 = k1.floor - 44, y1 = k1.floor - 6, g = d.grp[k1.grp], hz = g.hv, i;
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = 'rgba(255,255,255,0.4)'; c.fillRect(x0 - 4, y0 - 5, x1 - x0 + 8, y1 - y0 + 10);
    c.fillStyle = 'rgba(55,200,208,0.9)'; c.fillRect(x0 - 8, y0, x1 - x0 + 16, y1 - y0);
    // boru içi akış çizgileri
    c.save(); c.beginPath(); c.rect(x0 - 8, y0, x1 - x0 + 16, y1 - y0); c.clip();
    c.strokeStyle = 'rgba(255,255,255,0.65)'; c.lineWidth = 3.2;
    var fl = (t * 40 * (hz > 1 ? 1 : (hz < -1 ? -1 : 0.25))) % 46;
    for (i = -1; i < (x1 - x0) / 46 + 1; i++) { var xx = x0 + i * 46 + fl; c.beginPath(); c.moveTo(xx, (y0 + y1) / 2 - 4); c.lineTo(xx + 20, (y0 + y1) / 2 - 4); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x0 - 8, y0 + 4, x1 - x0 + 16, 5);
    c.restore();
    c.strokeStyle = KON; c.lineWidth = 5; c.beginPath(); c.moveTo(x0 - 8, y0 - 5); c.lineTo(x1 + 8, y0 - 5); c.moveTo(x0 - 8, y1 + 5); c.lineTo(x1 + 8, y1 + 5); c.stroke();
    // boru kelepçeleri
    c.fillStyle = '#b9a6ff'; yuv(c, x0 + 12, y0 - 10, 18, y1 - y0 + 20, 6); c.fill(); c.lineWidth = 4; c.stroke();
    yuv(c, x1 - 30, y0 - 10, 18, y1 - y0 + 20, 6); c.fill(); c.stroke();
    c.restore();
  }
  function isaretCiz(c, d, k, mark, t, aktif) {   // karganın ulaşabildiği çizgi: kesikli çizgi + damla
    var y = k.floor - mark, p = 0.5 + 0.5 * Math.sin(t * 4);
    c.save(); c.lineCap = 'round';
    if (aktif) {
      c.setLineDash([14, 11]); c.lineDashOffset = -t * 18;
      c.strokeStyle = 'rgba(43,74,107,0.6)'; c.lineWidth = 8; c.beginPath(); c.moveTo(k.xl - 4, y); c.lineTo(k.xr + 4, y); c.stroke();
      c.strokeStyle = 'rgba(255,212,92,' + (0.78 + 0.2 * p).toFixed(3) + ')'; c.lineWidth = 5; c.beginPath(); c.moveTo(k.xl - 4, y); c.lineTo(k.xr + 4, y); c.stroke();
      c.setLineDash([]);
    }
    // damla işareti (kabın yanında)
    var side = k.isx != null ? k.isx : -1, dx = side < 0 ? k.xl - DOLGU - 40 : k.xr + DOLGU + 40;
    c.globalAlpha = aktif ? 1 : 0.35;
    damla(c, dx, y + 4, 0.78 + 0.05 * p, '#5fe0d6');
    c.strokeStyle = 'rgba(43,74,107,0.5)'; c.lineWidth = 3; c.setLineDash([6, 7]);
    c.beginPath(); c.moveTo(dx + (side < 0 ? 26 : -26), y); c.lineTo(side < 0 ? k.xl - DOLGU - 2 : k.xr + DOLGU + 2, y); c.stroke(); c.setLineDash([]);
    c.restore();
  }

  /* ------------------------------------------------------------ taş yolu */
  function yolKur(d, st, k, res) {
    var g = d.grp[k.grp], ys = k.floor - g.hd, p0 = res.path[0], y0 = k.rim - 90 - st.r, pts = [{ x: p0.x, y: y0, t: 0 }], tt = 0, i, dd, yA, v, q, a, len;
    yA = Math.min(ys, p0.y); dd = Math.max(0, yA - y0);
    tt += Math.sqrt(2 * dd / GR); pts.push({ x: p0.x, y: yA, t: tt, eas: 1 });
    st.tE = tt;
    if (p0.y > yA + 0.5) { v = Math.max(VT * 0.6, Math.min(Math.sqrt(2 * GR * dd), VT)); tt += (p0.y - yA) / v * 1.15; pts.push({ x: p0.x, y: p0.y, t: tt }); }
    else st.tE = -1;   // yüzeye düşmeden önce dibe oturdu (suyun üstünde)
    for (i = 1; i < res.path.length; i++) {
      q = res.path[i]; a = res.path[i - 1]; len = Math.sqrt((q.x - a.x) * (q.x - a.x) + (q.y - a.y) * (q.y - a.y));
      tt += len / 240; pts.push({ x: q.x, y: q.y, t: tt });
    }
    st.pts = pts; st.u = 0; st.faz = 'dus'; st.ent = false;
  }
  function tasKonum(st) {
    var pts = st.pts, u = st.u, i, a, b, p;
    if (u >= pts[pts.length - 1].t) return pts[pts.length - 1];
    for (i = 1; i < pts.length; i++) {
      if (u <= pts[i].t) {
        a = pts[i - 1]; b = pts[i]; p = (b.t - a.t) > 1e-6 ? (u - a.t) / (b.t - a.t) : 1;
        if (b.eas) p = p * p; else if (b.yum) p = es(p);
        return { x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p };
      }
    }
    return pts[pts.length - 1];
  }

  /* ------------------------------------------------------------ arka plan: pınar kıyısı (önbellekli, sahne koordinatında) */
  var onb = { c: null, k: '' };
  function bulutCiz(g, x, y, s, a) {
    g.fillStyle = 'rgba(255,255,255,' + (a || 0.92) + ')'; g.beginPath(); g.arc(x, y, 44 * s, 0, TAU); g.arc(x + 56 * s, y + 10 * s, 34 * s, 0, TAU); g.arc(x - 54 * s, y + 14 * s, 30 * s, 0, TAU); g.arc(x + 20 * s, y - 24 * s, 34 * s, 0, TAU); g.fill();
  }
  function tepe(g, vx0, vx1, bas, amp, renk, f, a, alt) {
    g.fillStyle = renk; g.beginPath(); g.moveTo(vx0, alt);
    for (var x = vx0; x <= vx1 + 30; x += 30) g.lineTo(x, bas - amp * (0.5 + 0.5 * Math.sin(x / f + a)));
    g.lineTo(vx1 + 30, alt); g.closePath(); g.fill();
  }
  function cam(g, x, y, s, renk) {   // tombul yuvarlak çam
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = KON;
    g.fillStyle = '#e8bfa8'; yuv(g, -9, -40, 18, 42, 5); g.fill(); g.stroke();
    var i, w = [78, 62, 44], yy = [-48, -96, -140], cs = [koyu(renk, 0.95), renk, acik(renk, 0.12)];
    for (i = 0; i < 3; i++) {
      g.fillStyle = cs[i]; g.beginPath(); g.moveTo(-w[i], yy[i]); g.quadraticCurveTo(-w[i] * 0.55, yy[i] - 58, 0, yy[i] - 70); g.quadraticCurveTo(w[i] * 0.55, yy[i] - 58, w[i], yy[i]);
      g.quadraticCurveTo(0, yy[i] + 16, -w[i], yy[i]); g.closePath(); g.fill(); g.stroke();
    }
    g.fillStyle = 'rgba(255,255,255,0.4)'; g.beginPath(); g.ellipse(-16, -176, 11, 5, -0.6, 0, TAU); g.fill();
    g.restore();
  }
  function kaya(g, x, y, w, h, renk) {   // tombul kaya (y = taban)
    g.save(); g.translate(x, y); g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = KON;
    g.fillStyle = renk; g.beginPath(); g.moveTo(-w / 2, 0); g.quadraticCurveTo(-w * 0.58, -h * 0.9, -w * 0.18, -h); g.quadraticCurveTo(w * 0.12, -h * 1.12, w * 0.4, -h * 0.74); g.quadraticCurveTo(w * 0.62, -h * 0.4, w / 2, 0); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = acik(renk, 0.4); g.beginPath(); g.ellipse(-w * 0.18, -h * 0.72, w * 0.14, h * 0.07, -0.5, 0, TAU); g.fill();
    g.fillStyle = '#9be3b0'; g.beginPath(); g.moveTo(-w * 0.34, -h * 0.9); g.quadraticCurveTo(-w * 0.1, -h * 1.22, w * 0.26, -h * 0.98); g.quadraticCurveTo(0, -h * 0.84, -w * 0.34, -h * 0.9); g.fill(); g.stroke();
    g.restore();
  }
  function cicek(g, x, y, r, renk) {
    var i, a; g.lineJoin = 'round'; g.strokeStyle = KON; g.lineWidth = Math.max(2, r * 0.16); g.fillStyle = renk;
    for (i = 0; i < 5; i++) { a = i * TAU / 5 - 1.57; g.beginPath(); g.arc(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.5, 0, TAU); g.fill(); g.stroke(); }
    g.beginPath(); g.arc(x, y, r * 0.55, 0, TAU); g.fill();
    g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(x, y, r * 0.32, 0, TAU); g.fill(); g.stroke();
  }
  function ninufer(g, x, y, s, cic) {
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineWidth = 3.6; g.strokeStyle = KON;
    g.fillStyle = '#7fd8b4'; g.beginPath(); g.ellipse(0, 0, 54, 15, 0, 0.18, TAU - 0.18); g.lineTo(0, 0); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.4)'; g.beginPath(); g.ellipse(-16, -4, 18, 4, 0, 0, TAU); g.fill();
    if (cic) { var i; for (i = -1; i <= 1; i++) { g.fillStyle = i ? '#ffb3d1' : '#ff8fb8'; g.beginPath(); g.ellipse(i * 11, -12 - (i ? 0 : 6), 9, 16 - (i ? 3 : 0), i * 0.5, 0, TAU); g.fill(); g.stroke(); } g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(0, -4, 6, 0, TAU); g.fill(); g.stroke(); }
    g.restore();
  }
  function kamis(g, x, y, h) {
    g.lineCap = 'round'; g.strokeStyle = KON; g.lineWidth = 9; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 8, y - h * 0.5, x + 4, y - h); g.stroke();
    g.strokeStyle = '#8fdca8'; g.lineWidth = 4.4; g.stroke();
    g.fillStyle = '#d9a98c'; g.strokeStyle = KON; g.lineWidth = 3; yuv(g, x - 6, y - h - 22, 20, 44, 9); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.4)'; yuv(g, x - 2, y - h - 16, 5, 22, 2.5); g.fill();
  }
  function pinarSelale(g, x, y, w, h) {   // kayadan akan minik pınar (statik; akış çizgileri canlı katmanda)
    kaya(g, x, y, w, h, '#cfc9f2');
    g.fillStyle = '#8ceee2'; g.strokeStyle = KON; g.lineWidth = 3.4; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(x + w * 0.12, y - h * 0.5); g.quadraticCurveTo(x + w * 0.3, y - h * 0.5, x + w * 0.34, y - h * 0.3); g.lineTo(x + w * 0.34, y - 6); g.lineTo(x + w * 0.12, y - 6); g.closePath(); g.fill(); g.stroke();
  }
  // dikey ekran: göl şeridi süsü (ördek, kamış, Feza'nın bastığı taş kıyı) — ekran px'ten sahne koordinatına
  function dikSuAlan(W, H, K) {
    var th = 0.19 * H; try { var kk = global.OYUN && global.OYUN.kamera && global.OYUN.kamera(); if (kk && kk.tepsi) th = kk.tepsi; } catch (e) {}
    return { tepsiUst: H - th, th: th };
  }
  function ordek(c, x, y, s, dir, t, ph) {
    c.save(); c.translate(x, y + Math.sin(t * 2.1 + ph) * 2.2 * s); c.lineJoin = 'round'; c.lineCap = 'round';
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 3 * s;
    c.beginPath(); c.ellipse(-4 * s * dir, 15 * s, (46 + 3 * Math.sin(t * 1.7 + ph)) * s, 8 * s, 0, 0, TAU); c.stroke();
    c.scale(dir * s, s); c.lineWidth = 3.8; c.strokeStyle = KON;
    c.fillStyle = '#ffe27a'; c.beginPath(); c.moveTo(-30, -6); c.lineTo(-46, -16); c.lineTo(-34, 4); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(0, 0, 35, 21, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#ffd34f'; c.beginPath(); c.ellipse(-6, 3, 20, 11, 0.2, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#ffe27a'; c.beginPath(); c.arc(25, -24, 16, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#ff9f43'; c.beginPath(); c.ellipse(43, -21, 11, 6.5, 0.1, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = KON; c.beginPath(); c.arc(29, -28, 3.2, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(30, -29, 1.1, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.ellipse(-14, -10, 12, 4, -0.3, 0, TAU); c.fill();
    c.restore();
  }
  function dikSuSuslu(g, W, H, K, dyb) {
    var A = dikSuAlan(W, H, K), S = K.s, sy = function (py) { return (py - K.oy) / S + dyb; }, sx = function (px) { return (px - K.ox) / S; };
    var xf = Math.max(0.3 * Math.max(90, Math.min(H * 0.115, W * 0.2)) + 6, W * 0.045), yf = A.tepsiUst - Math.max(4, H * 0.004), i;
    // sağ ve alt kenarda kamışlar
    kamis(g, sx(W - 26), sy(Math.min(H - 20, yf + 190)), 120 / S * 0.8);
    kamis(g, sx(W - 62), sy(Math.min(H - 6, yf + 205)), 90 / S * 0.8);
    kamis(g, sx(22), sy(Math.min(H - 8, yf + 215)), 100 / S * 0.8);
    // Feza'nın bastığı yassı taş kıyı
    g.save(); g.lineJoin = 'round'; g.lineWidth = 3.8; g.strokeStyle = KON;
    g.fillStyle = 'rgba(40,70,110,0.16)'; g.beginPath(); g.ellipse(sx(xf), sy(yf + 9), 72 / S, 13 / S, 0, 0, TAU); g.fill();
    g.fillStyle = '#efe7ff'; g.beginPath(); g.ellipse(sx(xf), sy(yf + 2), 66 / S, 13 / S, 0, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = '#dccfff'; g.beginPath(); g.ellipse(sx(xf), sy(yf + 6), 58 / S, 7 / S, 0, 0, Math.PI); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.ellipse(sx(xf) - 22 / S, sy(yf - 1), 18 / S, 3.4 / S, 0, 0, TAU); g.fill();
    for (i = 0; i < 3; i++) { g.fillStyle = i % 2 ? '#cfc9f2' : '#e0dbf8'; g.beginPath(); g.ellipse(sx(xf + 70 + i * 17), sy(yf + 8 - i * 2), (11 - i * 2) / S, (6 - i) / S, 0, 0, TAU); g.fill(); g.stroke(); }
    g.restore();
  }
  function dikSuCanli(ctx, W, H, K, t, dyb) {
    var A = dikSuAlan(W, H, K), S = K.s, yf = A.tepsiUst, i;
    var sy = function (py) { return (py - K.oy) / S + dyb; }, sx = function (px2) { return (px2 - K.ox) / S; };
    // üç ördek ayrı sıralarda süzülür (tepsi kalkınca görünen alt gölde); uçlarda durup döner, birbirine girmez
    function yol(f0, gen, mrk) { var q = t * f0 + mrk; return { x: W * 0.52 + Math.sin(q) * W * gen, d: Math.cos(q) >= 0 ? 1 : -1 }; }
    var SR = [[0.14, 0.3, 0, 60, 0.9], [0.1, 0.3, 2.3, 121, 0.74], [0.17, 0.28, 4.1, 172, 0.55]], a;
    for (i = 0; i < 3; i++) { a = yol(SR[i][0], SR[i][1], SR[i][2]); ordek(ctx, sx(a.x), sy(Math.min(H - 34, yf + SR[i][3])), SR[i][4] / S, a.d, t, i * 1.7); }
  }
  function arkaBoya(g, W, H, K) {
    var i, x, r = MF.rnd(917), vx0 = -K.ox / K.s - 80, vx1 = (W - K.ox) / K.s + 80, dyb = H > W * 1.1 ? DYD : 0, vy1 = (H - K.oy) / K.s + 60 + dyb;
    var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#bdeaff'); gr.addColorStop(0.55, '#e6f8ff'); gr.addColorStop(1, '#f1fff7');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.save(); g.setTransform(K.s, 0, 0, K.s, K.ox, K.oy - dyb * K.s);
    // güneş
    var sg = g.createRadialGradient(1380, 150, 10, 1380, 150, 190); sg.addColorStop(0, 'rgba(255,244,190,0.95)'); sg.addColorStop(0.35, 'rgba(255,244,190,0.45)'); sg.addColorStop(1, 'rgba(255,244,190,0)');
    g.fillStyle = sg; g.beginPath(); g.arc(1380, 150, 190, 0, TAU); g.fill();
    g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(1380, 150, 56, 0, TAU); g.fill(); g.lineWidth = 4; g.strokeStyle = KON; g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.ellipse(1362, 132, 18, 9, -0.6, 0, TAU); g.fill();
    tepe(g, vx0, vx1, 430, 100, '#d4efe6', 260, 0.9, 1100);
    for (x = vx0 + 100; x < vx1; x += 330) cam(g, x + r() * 90, 560 + r() * 18, 0.55 + r() * 0.12, '#8fd9bb');
    tepe(g, vx0, vx1, 560, 90, '#e6dcff', 210, 2.4, 1100);
    for (x = vx0 + 30; x < vx1; x += 250) cam(g, x + r() * 90, 655 + r() * 16, 0.78 + r() * 0.16, '#7fd8b4');
    tepe(g, vx0, vx1, 740, 70, '#cdf1dc', 170, 4.3, 1100);
    // çimenlik ve çiçekler
    var cs = ['#ffb3d1', '#fff3a8', '#ffffff', '#c9b8ff', '#ffc9a3'];
    for (x = vx0; x < vx1; x += 62) { var yy = 774 + r() * 70; cicek(g, x + r() * 36, yy, 8 + r() * 4, cs[Math.abs((x / 62) | 0) % 5]); }
    // pınar kayaları (sol ve sağ şeritte)
    kaya(g, -230, 800, 260, 190, '#cfc9f2'); kaya(g, -140, 804, 170, 120, '#e0dbf8');
    pinarSelale(g, -330, 800, 230, 220);
    kaya(g, 1850, 806, 280, 170, '#cfc9f2'); kaya(g, 1760, 806, 170, 110, '#e0dbf8');
    cam(g, 1960, 770, 1.15, '#7fd8b4'); cam(g, -470, 770, 1.0, '#7fd8b4');
    // ön zemin: pınar suyu (dere) + kıyı
    var yz = 906;
    g.fillStyle = '#d8f6e4'; g.fillRect(vx0, yz - 4, vx1 - vx0, vy1 - yz + 4);
    var wg = g.createLinearGradient(0, yz + 8, 0, vy1); wg.addColorStop(0, '#9ff0e6'); wg.addColorStop(1, '#4fd5cb');
    g.fillStyle = wg; g.beginPath(); g.moveTo(vx0, yz + 14);
    for (x = vx0; x <= vx1 + 20; x += 20) g.lineTo(x, yz + 14 + 5 * Math.sin(x / 90));
    g.lineTo(vx1 + 20, vy1); g.lineTo(vx0, vy1); g.closePath(); g.fill();
    g.strokeStyle = KON; g.lineWidth = 3.6; g.beginPath(); for (x = vx0; x <= vx1 + 20; x += 20) { if (x === vx0) g.moveTo(x, yz + 14 + 5 * Math.sin(x / 90)); else g.lineTo(x, yz + 14 + 5 * Math.sin(x / 90)); } g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 3;
    for (x = vx0; x < vx1; x += 140) { g.beginPath(); g.moveTo(x + r() * 40, yz + 40 + r() * 30); g.lineTo(x + 50 + r() * 30, yz + 40 + r() * 30); g.stroke(); }
    for (x = vx0 + 50; x < vx1; x += 330) ninufer(g, x + r() * 80, yz + 52 + r() * 22, 0.7 + r() * 0.25, (x / 330 | 0) % 2 === 0);
    for (x = vx0 + 20; x < vx1; x += 460) { var kx = x + r() * 70, kh = 70 + r() * 30; if (kx < 300 || kx > 1660) kamis(g, kx, yz + 12, kh); }   // tezgâhın arkasında kalan kamış başı olmasın
    // dere ön tarafı: boş kalmasın (kazanınca tepsi kalkınca da güzel görünsün)
    var ry2, rowi = 0;
    for (ry2 = yz + 118; ry2 < vy1 - 10; ry2 += 74, rowi++) {
      for (x = vx0 + 40 + (rowi % 2) * 130; x < vx1; x += 300) {
        var px2 = x + r() * 90, py2 = ry2 + r() * 20;
        if ((rowi + ((x / 300) | 0)) % 3 === 0) ninufer(g, px2, py2, 0.62 + r() * 0.25, (rowi + ((x / 300) | 0)) % 2 === 0); else { g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(px2, py2); g.lineTo(px2 + 60 + r() * 30, py2 + 2); g.stroke(); g.beginPath(); g.moveTo(px2 + 20, py2 + 14); g.lineTo(px2 + 62, py2 + 14); g.stroke(); }
      }
    }
    if (dyb) dikSuSuslu(g, W, H, K, dyb);
    g.restore();
  }
  function arkaCiz(ctx, W, H, K, t) {
    var dyb = H > W * 1.1 ? DYD : 0, key = dyb + ':' + W + 'x' + H + ':' + Math.round(K.s * 1000) + ':' + Math.round(K.ox) + ':' + Math.round(K.oy);
    if (onb.k !== key) { var c = document.createElement('canvas'); c.width = W; c.height = H; arkaBoya(c.getContext('2d'), W, H, K); onb.c = c; onb.k = key; }
    ctx.drawImage(onb.c, 0, 0);
    ctx.save(); ctx.setTransform(K.s, 0, 0, K.s, K.ox, K.oy - dyb * K.s);
    var vx0 = -K.ox / K.s - 80, vx1 = (W - K.ox) / K.s + 80, span = vx1 - vx0, i, x, y;
    for (i = 0; i < 4; i++) { x = vx0 + ((i * 0.31 + t * 0.004) % 1.25) * span - 150; bulutCiz(ctx, x, 120 + i * 62 + (i % 2) * 30, 0.8 + (i % 3) * 0.2, 0.9); }
    // pınar kayasından akan su (sol şerit) — akış çizgileri
    ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 5;
    for (i = 0; i < 3; i++) { var u = (t * 0.7 + i / 3) % 1; ctx.beginPath(); ctx.moveTo(-258, 660 + u * 130); ctx.lineTo(-258, 676 + u * 130); ctx.stroke(); }
    // dere parıltıları
    for (i = 0; i < 16; i++) {
      x = vx0 + ((i * 197) % Math.max(10, span)); y = 930 + ((i * 53) % 70);
      var a = 0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.9); if (a < 0.45) continue;
      ctx.fillStyle = 'rgba(255,255,255,' + (a * 0.85).toFixed(2) + ')'; ctx.beginPath(); ctx.moveTo(x, y - 7 * a); ctx.lineTo(x + 3, y); ctx.lineTo(x, y + 7 * a); ctx.lineTo(x - 3, y); ctx.closePath(); ctx.fill();
    }
    if (dyb) dikSuCanli(ctx, W, H, K, t, dyb);
    ctx.restore();
  }

  /* ------------------------------------------------------------ sahne parçaları */
  function tezgah(c) {
    c.save(); c.lineJoin = 'round';
    c.fillStyle = 'rgba(40,70,110,0.14)'; yuv(c, 346, GY + 10, 1230, 48, 22); c.fill();
    c.fillStyle = '#efe7ff'; c.strokeStyle = KON; c.lineWidth = 4.6; yuv(c, 340, GY - 4, 1230, 46, 22); c.fill(); c.stroke();
    c.fillStyle = '#dccfff'; yuv(c, 346, GY + 20, 1218, 16, 8); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.7)'; yuv(c, 362, GY + 2, 560, 7, 3.5); c.fill();
    c.restore();
  }
  function balonCiz(c, h, t, alfa, ic) {
    var s = h.s, cx = h.x, cy = h.y, i, q, ux = h.tx - cx, uy = h.ty - cy, D = Math.sqrt(ux * ux + uy * uy) || 1;
    if (alfa <= 0.01 || s <= 0.02) return;
    ux /= D; uy /= D;
    var BUL = [[-40, 4, 28], [-16, -14, 34], [18, -16, 34], [42, 2, 28], [-18, 14, 27], [18, 14, 27], [0, 0, 32]];
    var rx = 70 * s, ry = 48 * s, edge = 1 / Math.sqrt((ux / rx) * (ux / rx) + (uy / ry) * (uy / ry)), L = Math.max(D - edge, 30);
    c.save(); c.globalAlpha = alfa; c.lineJoin = 'round';
    var tails = [[0.28, 9.5 * s + 1], [0.62, 5.5 * s + 1]];
    for (i = 0; i < 2; i++) {
      var px = cx + ux * (edge + L * tails[i][0]), py = cy + uy * (edge + L * tails[i][0]);
      c.fillStyle = '#fff'; c.strokeStyle = KON; c.lineWidth = 3.2 * Math.max(0.7, s); c.beginPath(); c.arc(px, py, tails[i][1], 0, TAU); c.fill(); c.stroke();
    }
    c.translate(cx, cy + Math.sin(t * 2.5) * 3 * s); c.scale(s, s);
    c.strokeStyle = KON; c.lineWidth = 8;
    for (i = 0; i < BUL.length; i++) { q = BUL[i]; c.beginPath(); c.arc(q[0], q[1], q[2], 0, TAU); c.stroke(); }
    c.fillStyle = '#fff';
    for (i = 0; i < BUL.length; i++) { q = BUL[i]; c.beginPath(); c.arc(q[0], q[1], q[2], 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,0.9)'; c.beginPath(); c.ellipse(-30, -22, 12, 5, -0.6, 0, TAU); c.fill();
    ic(c, t);
    c.restore();
  }
  function miniKap(c, t) {   // düşünce balonunun içi: ağzına kadar dolu kavanoz + damla
    c.save(); c.translate(-12, 6); c.lineJoin = 'round'; c.lineWidth = 3.4; c.strokeStyle = KON;
    c.fillStyle = 'rgba(255,255,255,0.8)'; yuv(c, -17, -32, 34, 62, 6); c.fill();
    c.save(); yuv(c, -17, -32, 34, 62, 6); c.clip();
    c.fillStyle = '#5fe0d6'; c.fillRect(-18, -20 + Math.sin(t * 3) * 1.2, 36, 56);
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.fillRect(-18, -20 + Math.sin(t * 3) * 1.2, 36, 3.5);
    c.restore(); yuv(c, -17, -32, 34, 62, 6); c.stroke();
    c.restore();
    damla(c, 26, 2, 0.5 + 0.03 * Math.sin(t * 4), '#5fe0d6');
  }
  function hedefBalonKur(d, O) {
    var cf = cfg(O.adaNo), kg = cf.kargalar[0], bx = kg.x - 20 * kg.dir, by = 330;
    d.hd = { x: bx, y: by, s: 0.01, tx: kg.x, ty: 560, bx: bx, by: by, bs: 1.7, mx: bx - 50 * kg.dir, my: 470, ms: 0.85, bt: 0, re: false, kt: 0 };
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

  /* ------------------------------------------------------------ ipucu / el */
  function kapAgzi(d, vi) { var k = d.kap[vi]; return { x: k.x, y: k.rim - 30 }; }
  function sonrakiHamle(d, O) {
    var cf = cfg(O.adaNo), i, p, say, j;
    var plan = cf.kargalar.reduce(function (a, kg) { kg.plan.forEach(function (q) { var f = a.filter(function (z) { return z[0] === q[0] && z[1] === q[1]; })[0]; if (f) f[2] = Math.max(f[2], q[2]); else a.push([q[0], q[1], q[2]]); }); return a; }, []);
    for (i = 0; i < plan.length; i++) {
      p = plan[i]; say = 0;
      for (j = 0; j < d.tas.length; j++) if (d.tas[j].tip === p[0] && d.tas[j].kap === p[1]) say++;
      if (d.el && d.el.tip === p[0]) say++;
      if (say < p[2] && O.tepsiSayi(TIPAD[p[0]]) > 0) return { tip: p[0], vi: p[1] };
    }
    return null;
  }
  function ipucuVer(d, O) {
    try {
      var esik = (O.bolum && O.bolum.ipucuSonra) || 2;
      if (O.deneme >= esik || (O.bolum && O.bolum.yerGoster && O.deneme >= 1)) elBaslat(d, O, true);
    } catch (e) { hata('ipucu', e); }
  }
  function elDurdur(d, O) { try { if (d.hn && d.hn.ph) { O.gosterEl(null); O.ipucuSil(); } } catch (e) {} if (d.hn) { d.hn.ph = 0; d.hn.idle = 0; } }
  function elBaslat(d, O, kalici) {
    var hn = d.hn || (d.hn = { ph: 0, idle: 0, ilk: false, t: 0 }), A = global.ARAYUZ, mv = sonrakiHamle(d, O), ag, tp = null;
    hn.t = 0; hn.ph = 0;
    if (!mv) return;
    ag = kapAgzi(d, mv.vi);
    try { tp = A && A.tepsiNoktasi && A.tepsiNoktasi(TIPAD[mv.tip]); tp = tp && O.ekranSahne(tp.x, tp.y); } catch (e) { tp = null; }
    var dy = DY();
    O.ipucu(ag.x, ag.y + 10 - dy, 120);
    if (tp) O.gosterEl(tp.x, tp.y, ag.x, ag.y + 40 - dy);
    hn.ph = 1;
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

  /* ------------------------------------------------------------ taş ekle / çıkar */
  function sigar(k, r) { return 2 * r + 8 <= k.w; }
  function tasEkle(d, O, tip, vi, x0) {
    var k = d.kap[vi], r = d.rad[tip], res = dalis(k, k.st, r, x0);
    if (!res) return null;
    d.sayac++;
    var st = { tip: tip, r: r, kap: vi, v: tasSekil(700 + d.n * 37 + d.sayac * 11), dx: x0, rx: res.x, ry: res.y, x: res.path[0].x, y: k.rim - 90 - r, rot: d.sayac * 0.9, faz: 'dus', say: false, u: 0, pts: null, tE: -1, ent: false };
    yolKur(d, st, k, res);
    k.st.push(st); d.tas.push(st);
    d.son = d.t; d.bosT = 0;
    ses(O, 'birak', 0.35);
    return st;
  }
  function yenidenYerlestir(d, vi) {
    var k = d.kap[vi], list = [], i, st, res;
    for (i = 0; i < k.st.length; i++) {
      st = k.st[i]; res = dalis(k, list, st.r, st.dx) || { x: st.rx, y: st.ry };
      if (Math.abs(res.x - st.rx) > 0.1 || Math.abs(res.y - st.ry) > 0.1) {
        st.pts = [{ x: st.x, y: st.y, t: 0 }, { x: res.x, y: res.y, t: 0.45, yum: 1 }]; st.u = 0; st.faz = 'dus'; st.ent = true; st.say = true; st.tE = -1;
      }
      st.rx = res.x; st.ry = res.y; list.push(st);
    }
  }
  function tasKaldir(d, st) {
    var k = d.kap[st.kap], i = k.st.indexOf(st); if (i >= 0) k.st.splice(i, 1);
    i = d.tas.indexOf(st); if (i >= 0) d.tas.splice(i, 1);
    yenidenYerlestir(d, st.kap);
  }
  function kapBul(d, x, y, r) {
    var best = -1, bd = 1e9, i, k, dx;
    for (i = 0; i < d.kap.length; i++) {
      k = d.kap[i]; dx = Math.abs(x - k.x);
      if (dx < k.w / 2 + DOLGU + 70 && y < k.floor + 10 && y > k.rim - 480 && dx < bd) { bd = dx; best = i; }
    }
    return best;
  }
  function tasTepsiAd(tip) { return TIPAD[tip]; }
  function tepsiBos(d, O) { var cf = cfg(O.adaNo), i, s = 0; for (i = 0; i < cf.tepsi.length; i++) s += O.tepsiSayi(TIPAD[cf.tepsi[i][0]]); return s; }

  /* ------------------------------------------------------------ karga durumu */
  function kargaKur(d, cf) {
    return cf.kargalar.map(function (kg, i) {
      return { cf: kg, i: i, x0: kg.x, y0: GY - 2, dir: kg.dir, s: kg.ac.s, ren: kg.ac.ren, karin: kg.ac.karin, durum: 'bekle', t: 0, vi: kg.kaplar[0], px: 0, py: 0, drank: false, tepki: -1, ziplaT: -1, dipSay: 0, hx: 0, hy: 0, bekT: 0, mark: 0, terT: 2 + i * 1.7 };
    });
  }
  function kargaBasla(d, O, kr, vi) {
    var k = d.kap[vi], solda = kr.x0 < k.x;
    kr.vi = vi; kr.durum = 'hop'; kr.t = 0; kr.dipSay = 0;
    kr.px = solda ? k.xl - DOLGU * 0.5 - 2 : k.xr + DOLGU * 0.5 + 2; kr.py = k.rim - 8;
    kr.dir = solda ? 1 : -1;
    ses(O, 'karga', 0.7); try { O.feza('goster', 2.2); } catch (e) {}
  }
  var HOP = 0.65, DIPS = 2, DIPT = 0.7, ICER = 0.4 + 2 * 0.7 + 0.3, SEVT = 1.15;
  function kargaGuncelle(d, O, kr, dt) {
    kr.t += dt;
    if (kr.tepki >= 0) { kr.tepki += dt; if (kr.tepki > 0.7) kr.tepki = -1; }
    if (kr.ziplaT >= 0) { kr.ziplaT += dt; if (kr.ziplaT > 0.7) kr.ziplaT = -1; }
    if (kr.durum === 'bekle') {
      kr.terT -= dt;
    } else if (kr.durum === 'hop') {
      if (kr.t >= HOP) { kr.durum = 'icer'; kr.t = 0; kr.dip = -1; ses(O, 'tik', 0.3); }
    } else if (kr.durum === 'icer') {
      var u = kr.t - 0.4, cyc = Math.floor(u / DIPT), ph = u / DIPT - cyc, k = d.kap[kr.vi], ys = k.floor - d.grp[k.grp].hd;
      if (u >= 0 && cyc < DIPS && ph >= 0.55 && kr.dip !== cyc) {
        kr.dip = cyc; ses(O, 'su', 0.3); ses(O, 'plop', 0.35); k.rip = Math.min(2.2, k.rip + 0.9);
        ef(O, 'plop', k.x, ys, { boyut: 0.45 }); ef(O, 'pirilti', k.x, ys - 10, { adet: 3, renk: '#bff6f1' });
      }
      if (kr.t >= ICER) { kr.durum = 'sevin'; kr.t = 0; kr.sevFx = 0; }
    } else if (kr.durum === 'sevin') {
      var kk = d.kap[kr.vi], yy = kk.floor - d.grp[kk.grp].hd;
      if (kr.sevFx === 0) {
        kr.sevFx = 1; ef(O, 'pinar', kk.x, yy, {}); ef(O, 'kalp', kr.px, kr.py - 150, {}); ses(O, 'karga', 0.8); ses(O, 'can', 0.5);
        ef(O, 'pirilti', kr.px, kr.py - 120, { adet: 10, renk: '#ffe27a' });
      }
      if (kr.sevFx === 1 && kr.t > 0.9) { kr.sevFx = 2; ef(O, 'kalp', kr.px - 30 * kr.dir, kr.py - 170, {}); ef(O, 'konfeti', kr.px, kr.py - 200, { adet: 14 }); if (kk.fish) kk.fj = d.t; }
      if (kr.t >= SEVT) { kr.durum = 'tup'; kr.t = 0; kr.drank = true; }
    }
  }
  function kargaPoz(d, kr, t) {
    var o = { x: kr.x0, y: kr.y0, s: kr.s, dir: kr.dir, t: t, ren: kr.ren, karin: kr.karin, tilt: 0, kanat: 0, hx: 36, hy: -146, ha: 0, agiz: 0, goz: 'n', ter: false };
    var k, g, ys, u;
    if (kr.durum === 'bekle') {
      var sev = d.sev;
      o.hy = -140 + Math.sin(t * 2.0) * 3; o.hx = 34 + Math.sin(t * 1.3) * 2; o.ha = 0.18 + Math.sin(t * 1.7) * 0.04;
      o.agiz = 0.22 + 0.3 * Math.max(0, Math.sin(t * 5.5)); o.kanat = 0.06 + 0.1 * Math.max(0, Math.sin(t * 2.6));
      if (kr.tepki >= 0) { var q = kr.tepki / 0.7; o.goz = 'sasir'; o.y -= Math.sin(Math.PI * Math.min(1, q * 1.6)) * 18; o.kanat = 0.6 * (1 - q); o.hy = -156; o.ha = -0.1; }
      if (kr.ziplaT >= 0) { var z = kr.ziplaT / 0.7; o.y -= Math.abs(Math.sin(Math.PI * Math.min(1, z * 2))) * 30; o.goz = 'mutlu'; o.kanat = 0.7; o.agiz = 0.6; }
      if (d.faz === 'hop') { o.goz = 'kapali'; o.hy = -128; o.ha = 0.5 + Math.sin(t * 9) * 0.25; o.agiz = 0; }
    } else if (kr.durum === 'hop') {
      u = cl(kr.t / HOP, 0, 1); var e = es(u);
      o.x = kr.x0 + (kr.px - kr.x0) * e; o.y = kr.y0 + (kr.py - kr.y0) * e - Math.sin(Math.PI * u) * 190;
      o.dir = kr.px >= kr.x0 ? 1 : -1; o.kanat = 0.9 + 0.5 * Math.sin(t * 34); o.agiz = 0.45; o.hy = -150; o.hx = 38; o.ha = -0.2;
    } else if (kr.durum === 'icer' || kr.durum === 'sevin' || kr.durum === 'tup') {
      k = d.kap[kr.vi]; g = d.grp[k.grp]; ys = k.floor - g.hd;
      o.x = kr.px; o.y = kr.py; o.dir = kr.dir;
      if (kr.durum === 'icer') {
        u = kr.t - 0.4; var cyc = Math.floor(u / DIPT), ph = u / DIPT - cyc, dp;
        if (u < 0) dp = 0; else if (cyc >= DIPS) dp = 0; else dp = ph < 0.55 ? es(ph / 0.55) : 1 - es((ph - 0.55) / 0.45);
        var gir = es(kr.t / 0.4), cik = es((kr.t - (ICER - 0.3)) / 0.3);
        o.tilt = 0.5 * gir * (1 - cik);
        var ua = ys - 6 - 64 * kr.s, wy = ua - 46 * (1 - dp) * 1 + 0, wx = k.x - kr.dir * 6;   // dünya koordinatında baş merkezi
        wy = (ys - 6 - 64 * kr.s - 30) + 30 * dp;
        // dışarıdayken (gir=0) dinlenme başı
        var hxl = (wx - kr.px) * kr.dir / kr.s, hyl = (wy - kr.py) / kr.s;
        o.hx = 36 + (hxl - 36) * gir * (1 - cik); o.hy = -146 + (hyl + 146) * gir * (1 - cik);
        o.ha = 1.3 * gir * (1 - cik) * (0.55 + 0.45 * dp) + 0.0;
        o.agiz = dp > 0.8 ? 0.3 : 0.5 * gir; o.goz = dp > 0.7 ? 'kapali' : 'n'; o.kanat = 0.1;
      } else if (kr.durum === 'sevin') {
        u = kr.t / SEVT; o.y -= Math.abs(Math.sin(kr.t * 7.5)) * 22 * (1 - u * 0.4);
        o.goz = 'mutlu'; o.kanat = 0.85 + 0.35 * Math.sin(kr.t * 22); o.agiz = 0.7; o.hy = -152; o.hx = 38; o.ha = -0.12 + Math.sin(kr.t * 7.5) * 0.1;
      } else {
        o.goz = 'mutlu'; o.hy = -148 + Math.sin(t * 2) * 2; o.agiz = 0.15; o.kanat = 0.05; o.ha = Math.sin(t * 1.6) * 0.05;
      }
    }
    return o;
  }

  /* ------------------------------------------------------------ ADA */
  function bolumIkon(n) {
    return function (c, r) {
      try {
        c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
        var sc = r / 100, tek = function (x, y, w, h, su, tas) {   // minik kap çiz
          c.save(); c.translate(x, y); c.lineWidth = 5; c.strokeStyle = KON;
          c.fillStyle = 'rgba(255,255,255,0.7)'; yuv(c, -w / 2, -h / 2, w, h, 8); c.fill();
          c.save(); yuv(c, -w / 2, -h / 2, w, h, 8); c.clip(); c.fillStyle = '#5fe0d6'; c.fillRect(-w / 2, h / 2 - h * su, w, h * su);
          c.fillStyle = 'rgba(255,255,255,0.8)'; c.fillRect(-w / 2, h / 2 - h * su, w, 4);
          if (tas) { var i; for (i = 0; i < tas; i++) tasCiz(c, (i % 2 ? 1 : -1) * w * 0.12, h / 2 - w * 0.4 - i * w * 0.62, w * 0.36, i, 'tas', tasSekil(40 + i)); }
          c.restore(); yuv(c, -w / 2, -h / 2, w, h, 8); c.stroke(); c.restore();
        };
        c.scale(sc, sc);
        if (n === 1) { tek(-18, 6, 50, 110, 0.55, 2); damla(c, 46, -40, 0.55, '#5fe0d6'); }
        else if (n === 2) { tek(-20, 4, 52, 100, 0.6, 1); tasCiz(c, 44, 50, 30, 0.5, 'tas', tasSekil(5)); tasCiz(c, 20, 66, 13, 0.5, 'cakil', tasSekil(9)); tasCiz(c, 64, 70, 13, 0.5, 'cakil', tasSekil(11)); }
        else if (n === 3) { tek(-44, 24, 70, 70, 0.55, 0); tek(40, -4, 30, 124, 0.7, 0); }
        else if (n === 4) { tek(-48, 14, 50, 90, 0.6, 1); tek(46, -10, 26, 116, 0.6, 0);
          c.fillStyle = '#5fe0d6'; c.strokeStyle = KON; c.lineWidth = 4; yuv(c, -24, 38, 52, 14, 5); c.fill(); c.stroke(); }
        else { tek(-50, 22, 44, 76, 0.55, 1); tek(2, -4, 24, 106, 0.6, 0); tek(46, -14, 24, 126, 0.64, 0);
          c.fillStyle = '#5fe0d6'; c.strokeStyle = KON; c.lineWidth = 4; yuv(c, -34, 44, 90, 14, 5); c.fill(); c.stroke(); }
        c.restore();
      } catch (e) { hata('bolumIkon', e); }
    };
  }
  function adaIkon(ctx, r) {
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    var g = ctx.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#bdeaff'); g.addColorStop(1, '#f1fff7');
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = g; ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r - 1, 0, TAU); ctx.clip();
    ctx.fillStyle = '#e6dcff'; ctx.beginPath(); ctx.ellipse(-r * 0.3, r * 0.55, r * 1.1, r * 0.55, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#cdf1dc'; ctx.beginPath(); ctx.ellipse(r * 0.5, r * 0.75, r * 1.0, r * 0.5, 0, 0, TAU); ctx.fill();
    var wg = ctx.createLinearGradient(0, r * 0.55, 0, r); wg.addColorStop(0, '#9ff0e6'); wg.addColorStop(1, '#4fd5cb');
    ctx.fillStyle = wg; ctx.fillRect(-r, r * 0.62, r * 2, r);
    // kavanoz
    var s = r / 100; ctx.save(); ctx.translate(r * 0.34, r * 0.18); ctx.scale(s, s);
    ctx.lineWidth = 5; ctx.strokeStyle = KON; ctx.fillStyle = 'rgba(255,255,255,0.65)'; yuv(ctx, -22, -62, 44, 112, 8); ctx.fill();
    ctx.save(); yuv(ctx, -22, -62, 44, 112, 8); ctx.clip(); ctx.fillStyle = '#5fe0d6'; ctx.fillRect(-24, -24, 48, 80); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(-24, -24, 48, 5);
    tasCiz(ctx, -2, 34, 17, 0.4, 'tas', tasSekil(21)); tasCiz(ctx, 4, 6, 15, 1, 'tas', tasSekil(22)); ctx.restore();
    yuv(ctx, -22, -62, 44, 112, 8); ctx.stroke();
    ctx.fillStyle = '#7fd8b4'; yuv(ctx, -29, -68, 58, 14, 7); ctx.fill(); ctx.stroke();
    ctx.restore();
    // karga
    ctx.save(); ctx.translate(-r * 0.42, r * 0.7); karga(ctx, { x: 0, y: 0, s: r / 215, dir: 1, t: 0, ren: '#5b6bc0', karin: '#c3ccff', tilt: 0, kanat: 0.05, hx: 34, hy: -140, ha: 0.1, agiz: 0.2, goz: 'n' }); ctx.restore();
    ctx.restore(); ctx.restore();
  }

  var ADA = {
    id: 'pinar', sira: 17, ad: 'Karga Pınarı', renk: '#2ec4b6',
    ikon: adaIkon,
    arkaPlan: function (ctx, W, H, K, t) { try { arkaCiz(ctx, W, H, K, t); } catch (e) { hata('arkaPlan', e); } },
    bolumler: [
      { adNo: 1, ikon: bolumIkon(1), ad: 'Susuz karga', sesler: { giris: 'pinar1_giris', ogret: 'pinar1_ogret', ipucu: 'pinar1_ipucu', bitis: 'pinar1_bitis' }, yerGoster: true, ipucuSonra: 1, dikeyOdak: { x0: 430, x1: 1450 } },
      { adNo: 2, ikon: bolumIkon(2), ad: 'Büyük taş, küçük çakıl', sesler: { giris: 'pinar2_giris', ogret: 'pinar2_ogret', ipucu: 'pinar2_ipucu', bitis: 'pinar2_bitis' }, yerGoster: true, ipucuSonra: 1, dikeyOdak: { x0: 470, x1: 1320 } },
      { adNo: 3, ikon: bolumIkon(3), ad: 'İnce kap, geniş kap', sesler: { giris: 'pinar3_giris', ogret: 'pinar3_ogret', ipucu: 'pinar3_ipucu', bitis: 'pinar3_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 395, x1: 1500 } },
      { adNo: 4, ikon: bolumIkon(4), ad: 'Bağlı kaplar', sesler: { giris: 'pinar4_giris', ogret: 'pinar4_ogret', ipucu: 'pinar4_ipucu', bitis: 'pinar4_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 430, x1: 1540 } },
      { adNo: 5, ikon: bolumIkon(5), ad: 'Karga ailesi', sesler: { giris: 'pinar5_giris', ogret: 'pinar5_ogret', ipucu: 'pinar5_ipucu', bitis: 'pinar5_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 350, x1: 1610 } }
    ],

    baslat: function (n, O) {
      var cf = cfg(n), rad = {}, d = {
        n: n, t: 0, faz: 'kur', sev: false, kap: [], grp: [], tas: [], rad: rad, sayac: 0, el: null, krg: [], tp: {}, hn: null, hd: null, bosT: 0, son: 0,
        otoOn: false, otoW: 0.7, kazT: 0, kazVerildi: false, bitisT: 0, olay: 0, hopT: 0, fz: 0
      };
      try {
        var i, gmax = 0;
        for (var rk in cf.rad) rad[rk] = cf.rad[rk] * Z;
        cf.kaplar.forEach(function (q, qi) {
          var k = { i: qi, x: q.x, w: q.w * Z, h0: q.h0 * Z, tur: q.tur, grp: q.grp || 0, st: [], rip: 0, fish: null, fishZ: 0, fishZ0: -9, H: 0 };
          k.xl = k.x - k.w / 2; k.xr = k.x + k.w / 2; k.floor = GY - DOLGU; k.rim = k.floor - 300;
          if (cf.balik && (qi === 0 || n === 3 || n === 5)) k.fish = { hiz: 0.9 + qi * 0.3, ph: qi * 1.9 };
          d.kap.push(k); gmax = Math.max(gmax, k.grp);
        });
        for (i = 0; i <= gmax; i++) {
          var g = { kaplar: [], vol: 0, hT: 0, hd: 0, hv: 0 };
          d.kap.forEach(function (k) { if (k.grp === i) { g.kaplar.push(k.i); g.vol += k.w * k.h0; } });
          g.hT = g.hd = d.kap[g.kaplar[0]].h0; d.grp.push(g);
        }
        // karga çizgileri (işaret) ve kap yüksekliği
        var mx = 0;
        d.krg = kargaKur(d, cf); d.krg.forEach(function (kr) { kr.s *= Z; });
        d.krg.forEach(function (kr) {
          var gi = d.kap[kr.cf.plan[0][1]].grp, m = planSeviye(d, kr.cf.plan, gi) - 8;
          kr.mark = m; mx = Math.max(mx, m);
        });
        d.kap.forEach(function (k) { k.H = mx + DALIS * Z; k.rim = k.floor - k.H; });
        // işaret damlası hangi yanda
        d.krg.forEach(function (kr) { kr.cf.kaplar.forEach(function (vi) { var k = d.kap[vi]; k.isx = kr.x0 > k.x ? 1 : -1; }); });
        d.krg.forEach(function (kr) { kr.y0 = GY - 2; });
        O.tepsi(cf.tepsi.map(function (q) { return { tip: TIPAD[q[0]], adet: q[1], ikon: tasIkon(q[0]) }; }));
        O.calistirVar(false);
        hedefBalonKur(d, O);
        ipucuVer(d, O);
      } catch (e) { hata('baslat', e); }
      ADA._d = d;
      return d;
    },

    guncelle: function (d, dt, O) {
      try {
        d.t += dt; if (d.hay) { for (var hi = d.hay.length - 1; hi >= 0; hi--) { d.hay[hi].t += dt; if (d.hay[hi].t > 0.5) d.hay.splice(hi, 1); } }
        var n = O.adaNo, cf = cfg(n), i, j, st, k, g;
        elGuncelle(d, dt, O);
        if (d.hd) { d.hd.bt += Math.min(dt, 0.1); d.hd.kt = d.sev ? d.hd.kt + Math.min(dt, 0.1) : 0; }
        // taşlar
        var ucuyor = false;
        for (i = 0; i < d.tas.length; i++) {
          st = d.tas[i];
          if (st.faz !== 'dus') continue;
          ucuyor = true; k = d.kap[st.kap];
          var ox = st.x, oy = st.y; st.u += dt;
          var q = tasKonum(st); st.x = q.x; st.y = q.y;
          st.rot += (st.x - ox) / st.r + (st.y > oy && Math.abs(st.x - ox) < 0.01 ? dt * 1.2 : 0);
          if (!st.ent && st.tE >= 0 && st.u >= st.tE) {
            st.ent = true; st.say = true; g = d.grp[k.grp];
            var ys = k.floor - g.hd;
            ef(O, 'plop', st.x, ys, { boyut: st.r / 52 }); ses(O, 'sicrama', cl(0.3 + st.r / 120, 0, 0.8)); ses(O, 'plop', 0.4);
            k.rip = Math.min(2.4, k.rip + st.r / 30);
            d.krg.forEach(function (kr) { if (kr.durum === 'bekle' && kr.tepki < 0) kr.tepki = 0; });
            if (k.fish) d.fz = d.t;
          }
          if (st.u >= st.pts[st.pts.length - 1].t) {
            st.faz = 'yat'; st.x = st.rx; st.y = st.ry;
            if (!st.ent) { st.ent = true; st.say = true; }
            st.say = true;
            ses(O, 'tok', 0.3);
            if (st.y > k.floor - g_h(d, k) - 4) ef(O, 'kabarcik', st.x, st.y - 10, { adet: 3 });
          }
        }
        d.ucuyor = ucuyor;
        // su seviyesi (hesap) + yaylı yaklaşım
        var akt = aktifTaslar(d);
        for (i = 0; i < d.grp.length; i++) {
          g = d.grp[i]; g.hT = seviyeCoz(d, i, akt);
          var ac = (g.hT - g.hd) * 90 - g.hv * 11; g.hv += ac * dt; g.hd += g.hv * dt;
          if (Math.abs(g.hT - g.hd) < 0.02 && Math.abs(g.hv) < 0.1) { g.hd = g.hT; g.hv = 0; }
        }
        for (i = 0; i < d.kap.length; i++) {
          k = d.kap[i]; k.rip = Math.max(0, k.rip - dt * 1.1);
          if (k.fj != null && k.fj >= 0) { var fu = d.t - k.fj; if (!k.fjA && fu > 0.02) { k.fjA = true; var ysj = k.floor - d.grp[k.grp].hd; ef(O, 'plop', k.x, ysj, { boyut: 0.5 }); ses(O, 'sicrama', 0.35); } if (!k.fjB && fu > 0.98) { k.fjB = true; var ysj2 = k.floor - d.grp[k.grp].hd; ef(O, 'plop', k.x + 10, ysj2, { boyut: 0.5 }); ses(O, 'plop', 0.4); } if (fu > 1.1) { k.fj = -1; k.fjA = k.fjB = false; } }
          k.fishZ = 0; var fz = d.t - d.fz; if (k.fish && fz < 0.9) k.fishZ = -Math.sin(Math.PI * Math.min(1, fz / 0.9)) * 10;
        }
        // kargalar
        for (i = 0; i < d.krg.length; i++) kargaGuncelle(d, O, d.krg[i], dt);
        if (d.hopT > 0) { d.hopT += dt; if (d.hopT > 1.2) d.hopT = 0; }
        // su çizgisine ulaşma (sırayla)
        if (d.faz === 'kur') {
          var mesgul = d.krg.some(function (kr) { return kr.durum === 'hop' || kr.durum === 'icer' || kr.durum === 'sevin'; });
          if (!mesgul && !d.ucuyor) {
            for (i = 0; i < d.krg.length; i++) {
              var kr = d.krg[i]; if (kr.drank || kr.durum !== 'bekle') continue;
              for (j = 0; j < kr.cf.kaplar.length; j++) {
                var vi = kr.cf.kaplar[j]; k = d.kap[vi]; g = d.grp[k.grp];
                var m = kr.mark;
                if (g.hT >= m - 0.5 && g.hd >= m - 3 && Math.abs(g.hv) < 14) { kargaBasla(d, O, kr, vi); mesgul = true; break; }
              }
              if (mesgul) break;
            }
          }
          if (d.krg.every(function (kr) { return kr.drank; })) {
            d.faz = 'kazandi'; d.kazT = 0; d.sev = true; d.el = null; elDurdur(d, O);
            try { O.feza('sevin'); } catch (e) {}
          }
          // yolun sonu: tepsi boş, kimse hamle yapmıyor, karga doymadı → yumuşak hoppala
          if (d.faz === 'kur' && !d.el && !d.ucuyor && !mesgul && tepsiBos(d, O) === 0 && !d.otoOn) {
            d.bosT += dt;
            if (d.bosT > 3.4) { d.bosT = 0; d.faz = 'hop'; d.hopZ = 0; ses(O, 'tok', 0.35); O.hoppala(); }
          } else if (d.faz === 'kur') d.bosT = 0;
        } else if (d.faz === 'hop') { d.hopZ += dt; }
        // oto
        if (d.faz === 'kur' && d.otoOn) {
          d.otoW -= dt;
          if (d.otoW <= 0 && !d.ucuyor && !d.krg.some(function (kr) { return kr.durum === 'hop' || kr.durum === 'icer' || kr.durum === 'sevin'; })) {
            var mv = sonrakiHamle(d, O);
            if (!mv) {   // plan tamam ama kargalar doymadı: kalan taşı ilk kaba at
              var cf2 = cfg(n), q2;
              for (j = 0; j < cf2.tepsi.length && !mv; j++) { q2 = cf2.tepsi[j][0]; if (O.tepsiSayi(TIPAD[q2]) > 0) mv = { tip: q2, vi: cf2.dogru[0] }; }
            }
            if (mv) { try { O.tepsiAzalt(TIPAD[mv.tip]); } catch (e) {} tasEkle(d, O, mv.tip, mv.vi, d.kap[mv.vi].x); d.otoW = 0.95; }
          }
        }
        // kazanma töreni
        if (d.faz === 'kazandi') {
          d.kazT += dt;
          var kk = d.krg[d.krg.length - 1];
          if (d.kazT > 0.2 && !d.tepsiKalk) { d.tepsiKalk = true; tepsiSol(d, O); }
          if (d.kazT > 0.3 && d.olay < 1) { d.olay = 1; var kp = d.kap[kk.vi]; ef(O, 'kazan', kp.x + 60, kp.rim - 40, { r: 260 }); ses(O, 'kazandi', 0.5); }
          if (d.kazT > 0.8 && d.olay < 2) { d.olay = 2; d.kap.forEach(function (kp2) { var ysx = kp2.floor - d.grp[kp2.grp].hd; ef(O, 'pinar', kp2.x, ysx, {}); ef(O, 'kabarcik', kp2.x, ysx + 30, { adet: 6 }); if (kp2.fish) kp2.fj = d.t; }); d.fz = d.t; }
          if (d.kazT > 1.3 && d.olay < 3) { d.olay = 3; d.krg.forEach(function (kr) { ef(O, 'kalp', kr.px - 20 * kr.dir, kr.py - 190, {}); }); d.fz = d.t; ef(O, 'konfeti', 1000, 330, { adet: 26 }); }
          if (!d.kazVerildi && d.kazT > 1.8) { d.kazVerildi = true; O.kazandi(); }
        }
      } catch (e) { hata('guncelle', e); }
    },

    ciz: function (d, c, O) {
      try {
        var t = d.t, n = O.adaNo, cf = cfg(n), i, k, kr, dyc = DY();
        c.save(); if (dyc) c.translate(0, -dyc);
        tezgah(c);
        // taş yakalama bölgesi vurgusu / önizleme için tutulan taş
        var tut = d.el, hv = -1;
        if (tut) hv = kapBul(d, tut.x, tut.y - 24, tut.r);
        // işaretler (kap arkasında)
        for (i = 0; i < d.krg.length; i++) {
          kr = d.krg[i];
          kr.cf.kaplar.forEach(function (vi) { isaretCiz(c, d, d.kap[vi], kr.mark, t, !kr.drank && kr.durum === 'bekle'); });
        }
        // kaplar
        for (i = 0; i < d.kap.length; i++) kapCiz(c, d, d.kap[i], t);
        if (cf.boru) {
          var sir = d.kap.slice().sort(function (a, b) { return a.x - b.x; }), gi;
          for (gi = 0; gi + 1 < sir.length; gi++) if (sir[gi].grp === sir[gi + 1].grp) boruCiz(c, d, sir[gi], sir[gi + 1], t);
        }
        // önizleme: tutulan taş kabın üstündeyse suyun çıkacağı yeri göster
        if (tut && hv >= 0 && sigar(d.kap[hv], tut.r)) {
          var kv = d.kap[hv], res = dalis(kv, kv.st, tut.r, tut.x);
          if (res) {
            var ek = { kap: hv, r: tut.r, rx: res.x, ry: res.y }, aktl = aktifTaslar(d).concat([ek]), gp = d.grp[kv.grp];
            var ph = seviyeCoz(d, kv.grp, aktl), pulse = 0.5 + 0.5 * Math.sin(t * 6);
            gp.kaplar.forEach(function (vj) {
              var kj = d.kap[vj], y0 = kj.floor - gp.hd, y1 = kj.floor - ph;
              c.save(); c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(kj.xl, Math.min(y0, y1), kj.w, Math.abs(y0 - y1));
              c.setLineDash([12, 9]); c.lineDashOffset = -t * 20; c.strokeStyle = 'rgba(43,74,107,0.7)'; c.lineWidth = 6; c.beginPath(); c.moveTo(kj.xl, y1); c.lineTo(kj.xr, y1); c.stroke();
              c.strokeStyle = 'rgba(255,255,255,' + (0.8 + 0.2 * pulse).toFixed(2) + ')'; c.lineWidth = 3; c.stroke(); c.restore();
            });
            c.save(); c.strokeStyle = 'rgba(255,236,130,0.9)'; c.lineWidth = 7; c.setLineDash([14, 10]); c.lineDashOffset = -t * 16;
            yuv(c, kv.xl - DOLGU - 12, kv.rim - 30, kv.w + 2 * DOLGU + 24, kv.floor - kv.rim + 40, 22); c.stroke(); c.restore();
          }
        }
        // kargalar
        for (i = 0; i < d.krg.length; i++) {
          kr = d.krg[i];
          var po = kargaPoz(d, kr, t);
          // gölge (yerdeyken)
          if (kr.durum === 'bekle' || kr.durum === 'hop') {
            var gy = GY + 4, uu = kr.durum === 'hop' ? cl(kr.t / HOP, 0, 1) : 0, gx = kr.durum === 'hop' ? kr.x0 + (kr.px - kr.x0) * es(uu) : kr.x0, up = kr.durum === 'hop' ? Math.sin(Math.PI * uu) : 0;
            c.fillStyle = 'rgba(40,70,110,' + (0.18 - 0.1 * up).toFixed(3) + ')'; c.beginPath(); c.ellipse(gx, kr.durum === 'hop' ? GY + 4 : gy, (58 - 14 * up) * kr.s, 9, 0, 0, TAU); c.fill();
          }
          // sahipsiz taş korunsun: karga kabın önünde
          karga(c, po);
          // susuzluk: ter damlası
          if (kr.durum === 'bekle' && d.faz !== 'kazandi') {
            var tu = (t * 0.45 + i * 0.37) % 1;
            if (tu < 0.5) { var uu2 = tu / 0.5; c.save(); c.globalAlpha = Math.sin(Math.PI * uu2); damla(c, po.x + kr.dir * (60 + 4) * kr.s * 0.0 + (-kr.dir * 16 * kr.s) + kr.dir * 6, po.y - 190 * kr.s + uu2 * 40 + 0, 0.28 * kr.s + 0.04, '#aeeafc'); c.restore(); }
          }
        }
        // düşünce balonu
        if (d.hd) {
          var b = balonDurum(d.hd), h = d.hd;
          if (h.kt > 0) {
            var u = h.kt, al = Math.max(0, 1 - u * 4);
            balonCiz(c, { x: b.x, y: b.y, s: b.s, tx: h.tx, ty: h.ty }, t, al, miniKap);
            var f = es(u / 1.0), hx = b.x + (h.tx - b.x) * f, hy = b.y + (h.ty - 30 - b.y) * f + Math.sin(t * 4) * 4;
            kalpCiz(c, hx, hy, 1.5 * Math.max(0.001, kolayGeri(Math.min(1, u / 0.45))));
          } else balonCiz(c, { x: b.x, y: b.y, s: b.s, tx: h.tx, ty: h.ty }, t, 1, miniKap);
        }
        // Hoppala sonrası kaptan çıkan taşlar: yukarı süzülüp küçülerek kaybolur (ani yok olma yok)
        if (d.hay) d.hay.forEach(function (h) {
          var u = cl(h.t / 0.5, 0, 1), e2 = es(u);
          c.save(); c.globalAlpha = 1 - u * u; tasCiz(c, h.x, h.y - 150 * e2, h.r * (1 - 0.45 * e2), h.rot + u * 2, h.tip, h.v); c.restore();
        });
        // tutulan taş
        if (tut) {
          c.save(); c.shadowColor = 'rgba(0,0,0,0.28)'; c.shadowBlur = 14; c.shadowOffsetY = 9;
          tasCiz(c, tut.x, tut.y - 24, tut.r, Math.sin(t * 3) * 0.12 + tut.rot, tut.tip, tut.v); c.restore();
        }
        c.restore();
      } catch (e) { hata('ciz', e); }
    },

    dokun: function (d, tur, x, y, O) {
      try {
        y += DY();
        if (tur === 'bas' || tur === 'surukle') elDurdur(d, O);
        d.bosT = 0;
        if (tur === 'bas') {
          var h = d.hd; if (h && h.kt === 0 && h.bt > 4.5 && Math.hypot(x - h.mx, y - h.my) < 100) { h.bt = 0; h.re = true; ses(O, 'tik', 0.5); return; }
          if (d.faz === 'kur' && !d.el && tasAl(d, O, x, y)) return;
          tikla(d, O, x, y);
        } else if (tur === 'surukle') {
          if (d.el) { d.el.x = x; d.el.y = y; }
        } else if (tur === 'birak') {
          if (d.el) tasBirak(d, O, x, y);
        }
      } catch (e) { hata('dokun', e); }
    },

    tepsidenAl: function (d, tip, x, y, O) {
      try {
        y += DY();
        if (d.faz !== 'kur') { try { O.tepsiArtir(tip); } catch (e) {} return; }
        elDurdur(d, O);
        var t = tipOf(tip);
        d.el = { tip: t, x: x, y: y, r: d.rad[t], v: tasSekil(900 + d.n * 17 + (t === 'tas' ? 3 : 9)), rot: 0 };
        try { O.tepsiAzalt(tip); } catch (e) {}
        ses(O, 'al', 0.6); d.bosT = 0;
      } catch (e) { hata('tepsidenAl', e); }
    },

    calistir: function () {},

    sifirla: function (d, O) {
      try {
        elDurdur(d, O);
        if (d.hn) { d.hn.ph = 0; d.hn.idle = 0; d.hn.ilk = false; }
        var cf = cfg(O.adaNo), i, st;
        if (d.el) { try { O.tepsiArtir(TIPAD[d.el.tip]); } catch (e) {} d.el = null; }
        // yanlış kaptaki taşlar tepsiye döner; doğru kaptakiler yerinde kalır
        for (i = d.tas.length - 1; i >= 0; i--) {
          st = d.tas[i];
          if (cf.dogru.indexOf(st.kap) < 0) { try { O.tepsiArtir(TIPAD[st.tip]); } catch (e) {} (d.hay || (d.hay = [])).push({ x: st.x, y: st.y, r: st.r, rot: st.rot, tip: st.tip, v: st.v, t: 0 }); tasKaldir(d, st); }
        }
        d.faz = 'kur'; d.sev = false; d.bosT = 0; d.hopZ = 0;
        d.krg.forEach(function (kr) { if (!kr.drank) { kr.durum = 'bekle'; kr.t = 0; kr.tepki = -1; } });
        if (d.hd) { d.hd.bt = 0; d.hd.re = false; }
        ipucuVer(d, O);
      } catch (e) { hata('sifirla', e); }
    },

    oto: function (d, O) { d.otoOn = true; d.otoW = 0.7; },

    ipucu: function (d, O) { try { elBaslat(d, O); } catch (e) { hata('ipucu', e); } },

    temizle: function (d, O) { }
  };

  function g_h(d, k) { return d.grp[k.grp].hd; }
  function tepsiSol(d, O) {
    try { cfg(O.adaNo).tepsi.forEach(function (q) { var gg = 0; while (O.tepsiSayi(TIPAD[q[0]]) > 0 && gg++ < 9) O.tepsiAzalt(TIPAD[q[0]]); }); O.tepsi([]); } catch (e) { hata('tepsiSol', e); }
  }
  function tasAl(d, O, x, y) {   // kaptaki taşı geri al (en yakın, oturmuş)
    var i, st, best = null, bd = 1e9, dd;
    for (i = 0; i < d.tas.length; i++) {
      st = d.tas[i]; if (st.faz !== 'yat') continue;
      dd = Math.hypot(x - st.x, y - st.y);
      if (dd < st.r + 22 && dd < bd) { bd = dd; best = st; }
    }
    if (!best) return false;
    var el = { tip: best.tip, x: x, y: y, r: best.r, v: best.v, rot: best.rot };
    tasKaldir(d, best);
    d.el = el; ses(O, 'al', 0.5);
    return true;
  }
  function tasBirak(d, O, x, y) {
    var el = d.el; d.el = null;
    if (d.faz !== 'kur') { try { O.tepsiArtir(TIPAD[el.tip]); } catch (e) {} return; }
    var vi = kapBul(d, x, y - 24, el.r);
    if (vi < 0) { try { O.tepsiArtir(TIPAD[el.tip]); } catch (e) {} ses(O, 'tik', 0.4); return; }
    var k = d.kap[vi];
    if (!sigar(k, el.r)) {   // sığmadı: kabın ağzından sekip geri döner (ceza yok, yumuşak)
      ef(O, 'toz', x, k.rim - 10, { adet: 3 }); ses(O, 'tok', 0.4); d.tp.kap = d.t;
      try { O.tepsiArtir(TIPAD[el.tip]); } catch (e) {}
      return;
    }
    tasEkle(d, O, el.tip, vi, x);
  }
  function tikla(d, O, x, y) {
    var i, kr;
    for (i = 0; i < d.krg.length; i++) {
      kr = d.krg[i];
      var kx = (kr.durum === 'bekle') ? kr.x0 : kr.px, ky = (kr.durum === 'bekle') ? kr.y0 : kr.py;
      if (Math.abs(x - kx) < 100 && y > ky - 260 * kr.s && y < ky + 14) {
        if (kr.durum === 'bekle') kr.ziplaT = 0.001;
        ef(O, 'kalp', kx, ky - 210 * kr.s, {}); ses(O, 'karga', 0.7);
        if (d.hd && d.hd.bt > 4.5) { d.hd.bt = 0; d.hd.re = true; }
        return true;
      }
    }
    for (i = 0; i < d.kap.length; i++) {
      var k = d.kap[i];
      if (Math.abs(x - k.x) < k.w / 2 + 20 && y > k.rim && y < k.floor) {
        k.rip = Math.min(2.4, k.rip + 1.2); ef(O, 'kabarcik', k.x, k.floor - 40, { adet: 4 }); ses(O, 'plop', 0.5); d.fz = d.t; return true;
      }
    }
    return false;
  }

  ADA._f = { seviyeCoz: seviyeCoz, planSeviye: planSeviye, dalis: dalis };   // yalnız test için
  global.ADALAR.push(ADA);
  global.ADA_PINAR = ADA;
})(window);
