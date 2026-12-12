/* Feza'nın Keşif Treni — Balon Vadisi (sira 18, bölüm 86–90). Sözleşme: SPEC.md §3, PLAN100.md
   Kural: SICAK HAVA YUKARI ÇIKAR. Isıtıcı açılınca balonun içindeki hava ısınır, balon yavaşça yükselir; kapanınca hava soğur, balon yavaşça iner.
   Kum torbası atınca balon hafifler, daha yükseğe çıkar. Ateşin sıcak havası ve dumanı hep yukarı gider (ateş balonun ALTINDA olmalı).
   86 Isıt ve yüksel (yuvaya çık, yumurtalar çatlar)   87 Isıtıcıyı kapat (in, balık gölüne kon)   88 Kum torbası (at, dosta ulaş)
   89 Ateşi altına koy (fener balonu, tepsiden ateş sepeti)   90 BÜYÜK YOLCULUK: ısıt + torba at + yavruyu al + kapat, evine kon.
   Fizik: kendi basit, belirli (rastgelesiz) dikey simülasyonumuz — Matter gövdesi yok. Rüzgâr yok: balon yalnız yukarı/aşağı gider. */
(function (global) {
  'use strict';
  var KON = '#2b4a6b', TAU = Math.PI * 2;
  var GY = 840;            // zemin (sepet tabanının oturduğu yer)
  var YG = 810;            // yerdeyken sepet merkezi
  var TOP = 480;           // en yüksekteki sepet merkezi (bulut yuvaların seviyesi)
  var BTN = { x: 640, y: 770, r: 68 };   // ısıtıcı düğmesi
  var DY = 80;             // bütün oyun sahnesi çizimde bu kadar aşağı kaydırılır (üst boşluk + alt denge); mantık yerel koordinatta kalır

  function hata(k, e) { try { global.MF && MF.hata('balon ' + k, e); } catch (x) {} }
  function ef(O, tur, x, y, o, ham) { try { O.efekt(tur, x, ham ? y : y + DY, o || {}); } catch (e) {} }
  function ses(O, ad, g) { try { O.ses(ad, g); } catch (e) {} }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function es(t) { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }
  function kolayGeri(x) { var u = x - 1; return 1 + 2.7 * u * u * u + 1.7 * u * u; }
  function yuv(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }

  /* ------------------------------------------------------------ bölüm tablosu */
  var SEV = {
    1: { bx: 900, hedef: 'yumurta', on: false, torba: 0, btn: true },
    2: { bx: 880, hedef: 'balik', on: true, torba: 0, btn: true, tavan: true, zemin: 620 },
    3: { bx: 900, hedef: 'dost', on: true, torba: 2, caps: [TOP, 590, 705], btn: true },
    4: { bx: 1080, hedef: 'anne', on: false, torba: 0, btn: false, fener: true, tepsi: 2, zemin: 770 },
    5: { bx: 900, hedef: 'yavru', on: false, torba: 1, caps: [TOP, 650], btn: true }
  };
  var BAL1 = ['#ff8a5c', '#fff3d6', '#ffd45c', '#ff9fb5', '#fff3d6', '#ff8a5c'];
  var BAL2 = ['#ffb3c7', '#fff3d6', '#c9b8ff', '#fff3d6', '#ffb3c7', '#ffd45c'];
  var NOTA = ['#ff8a5c', '#ffd45c', '#ff9fb5', '#7fd8b4', '#b9a6ff'];

  /* ------------------------------------------------------------ küçük çizim parçaları */
  function kalp(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = KON; c.fillStyle = '#ff6f8f';
    c.beginPath(); c.moveTo(0, 22); c.bezierCurveTo(-34, -2, -26, -30, -10, -28); c.bezierCurveTo(-3, -27, 0, -20, 0, -16);
    c.bezierCurveTo(0, -20, 3, -27, 10, -28); c.bezierCurveTo(26, -30, 34, -2, 0, 22); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(-12, -16, 6, 3.5, -0.7, 0, TAU); c.fill(); c.restore();
  }
  function alevYol(c, h, w) {   // taban (0,0), uç (0,-h)
    c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-w, -h * 0.15, -w * 0.9, -h * 0.55, -w * 0.1, -h * 0.78); c.bezierCurveTo(-w * 0.05, -h * 0.9, 0, -h * 0.96, 0, -h);
    c.bezierCurveTo(0, -h * 0.96, w * 0.05, -h * 0.9, w * 0.1, -h * 0.78); c.bezierCurveTo(w * 0.9, -h * 0.55, w, -h * 0.15, 0, 0); c.closePath();
  }
  function alev(c, x, y, h, w, t) {
    if (h < 3) return;
    var fl = 1 + 0.07 * Math.sin(t * 17) + 0.04 * Math.sin(t * 29);
    c.save(); c.translate(x, y); c.scale(1, fl); c.lineJoin = 'round';
    alevYol(c, h, w); c.fillStyle = '#ff9a2e'; c.fill(); c.lineWidth = 3; c.strokeStyle = KON; c.stroke();
    c.save(); c.scale(0.62, 0.7); alevYol(c, h, w); c.fillStyle = '#ffd23f'; c.fill(); c.restore();
    c.save(); c.translate(0, -h * 0.05); c.scale(0.3, 0.38); alevYol(c, h, w); c.fillStyle = '#fff6c8'; c.fill(); c.restore();
    c.restore();
  }
  function torba(c, x, y, s, rot) {
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = 3.6; c.strokeStyle = KON;
    c.fillStyle = '#cfe8ff';
    c.beginPath(); c.moveTo(-9, -30); c.bezierCurveTo(-34, -14, -40, 28, -22, 38); c.quadraticCurveTo(0, 46, 22, 38); c.bezierCurveTo(40, 28, 34, -14, 9, -30); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ff8a5c'; yuv(c, -13, -37, 26, 12, 5); c.fill(); c.stroke();
    c.fillStyle = '#ffd45c'; c.beginPath(); c.arc(0, 8, 11, 0, TAU); c.fill(); c.lineWidth = 2.6; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.ellipse(-16, -4, 5, 11, 0.4, 0, TAU); c.fill();
    c.restore();
  }

  /* ------------------------------------------------------------ leylek (hayvan) */
  function LM(yv) {
    return yv ? { leg: 30, bY: -52, bx: 28, by: 24, L: 22, hr: 19, bl: 24, hx: 25, hy: -87 }
              : { leg: 60, bY: -88, bx: 34, by: 28, L: 56, hr: 14, bl: 52, hx: 35, hy: -159 };
  }
  // y = ayak hizası; yon: 1 sağa bakar; pose: bekle | dusun | sevin | hop | otur
  function leylek(c, x, y, s, o) {
    var t = o.t || 0, yon = o.yon || 1, pose = o.pose || 'bekle', yv = !!o.yavru, m = LM(yv);
    var sev = pose === 'sevin' || pose === 'hop', otur = pose === 'otur', dus = pose === 'dusun';
    var kan = pose === 'sevin' ? 0.55 + 0.45 * Math.sin(t * 13) : pose === 'hop' ? 0.8 + 0.2 * Math.sin(t * 17) : (o.selam ? 0.45 + 0.45 * Math.sin(t * 6) : 0);
    var gaga = o.gaga != null ? o.gaga : (sev ? 0.7 : 0);
    var sw = pose === 'bekle' ? Math.sin(t * 1.7) * 2 : 0, i, k;
    c.save(); c.translate(x, y + (otur ? 12 : 0)); c.scale(s * yon, s); c.lineJoin = 'round'; c.lineCap = 'round';
    var bY = m.bY + (otur ? 6 : 0);
    if (!otur) {
      var ayY = -2 - m.leg * (pose === 'hop' ? 0.45 : 0);
      for (i = 0; i < 2; i++) {
        var hx0 = i ? 10 : -8, fx = hx0 + (pose === 'hop' ? (i ? 14 : -12) : 0);
        c.strokeStyle = KON; c.lineWidth = 8.5; c.beginPath(); c.moveTo(hx0, bY + 10); c.lineTo(fx, ayY); c.stroke();
        c.strokeStyle = '#ff7a5c'; c.lineWidth = 4.6; c.stroke();
        c.fillStyle = '#ff7a5c'; c.lineWidth = 3; c.strokeStyle = KON; c.beginPath(); c.ellipse(fx + 6, ayY, 11, 4.2, 0, 0, TAU); c.fill(); c.stroke();
      }
    }
    c.save(); c.translate(0, bY + sw * 0.3); c.rotate(-0.1);
    c.fillStyle = '#3b4f7e'; c.lineWidth = 3.2; c.strokeStyle = KON;
    c.beginPath(); c.moveTo(-m.bx + 6, -8); c.lineTo(-m.bx - 16, 4); c.lineTo(-m.bx + 4, 12); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = yv ? '#fff7e6' : '#ffffff'; c.lineWidth = 3.8; c.beginPath(); c.ellipse(0, 0, m.bx, m.by, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(190,210,245,0.45)'; c.beginPath(); c.ellipse(4, m.by * 0.35, m.bx * 0.78, m.by * 0.5, 0, 0, Math.PI); c.fill();
    if (yv) { c.strokeStyle = 'rgba(43,74,107,0.35)'; c.lineWidth = 2; for (k = 0; k < 3; k++) { c.beginPath(); c.moveTo(6 + k * 7, 2 + k * 2); c.quadraticCurveTo(10 + k * 7, 8 + k * 2, 6 + k * 7, 13 + k * 2); c.stroke(); } c.strokeStyle = KON; }
    c.save(); c.translate(m.bx * 0.1, -m.by * 0.25); c.rotate(-kan * 1.25);
    c.fillStyle = yv ? '#e6ecf9' : '#f3f6ff'; c.lineWidth = 3.4; c.beginPath(); c.ellipse(-m.bx * 0.35, m.by * 0.15, m.bx * 0.72, m.by * 0.55, 0.12, 0, TAU); c.fill();
    c.strokeStyle = '#3b4f7e'; c.lineWidth = yv ? 8 : 9; c.beginPath(); c.ellipse(-m.bx * 0.35, m.by * 0.15, m.bx * 0.66, m.by * 0.5, 0.12, Math.PI * 0.62, Math.PI * 1.12); c.stroke();
    c.strokeStyle = KON; c.lineWidth = 3.4; c.beginPath(); c.ellipse(-m.bx * 0.35, m.by * 0.15, m.bx * 0.72, m.by * 0.55, 0.12, 0, TAU); c.stroke();
    c.restore(); c.restore();
    // boyun + baş
    var hx = m.hx + (dus ? 3 : 0), hy = m.hy + (dus ? -3 : 0) + sw * 0.4 + (o.egil ? 16 : 0);
    c.strokeStyle = KON; c.lineWidth = yv ? 22 : 17; c.beginPath(); c.moveTo(m.bx * 0.55, bY - m.by * 0.5); c.bezierCurveTo(m.bx * 0.55 + 16, bY - m.by - m.L * 0.2, hx - 16, hy + m.L * 0.4, hx, hy + m.hr * 0.6); c.stroke();
    c.strokeStyle = yv ? '#fff7e6' : '#ffffff'; c.lineWidth = yv ? 15.5 : 11; c.stroke();
    c.save(); c.translate(hx, hy); c.rotate(dus ? -0.22 : (o.egil ? 0.2 : 0));
    var bl = m.bl, hr = m.hr, bx0 = hr * 0.62;
    c.fillStyle = '#ff6f5c'; c.lineWidth = 3; c.strokeStyle = KON;
    c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(bx0 - 4, -hr * 0.62); c.lineTo(bx0 + bl, 1); c.lineTo(bx0 + bl * 0.1, hr * 0.28); c.lineTo(bx0 - 4, hr * 0.28); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ff8a6b'; c.beginPath(); c.moveTo(bx0 - 4, hr * 0.28); c.lineTo(bx0 + bl * 0.1, hr * 0.28); c.lineTo(bx0 + bl - 5, 3 + gaga * 15); c.lineTo(bx0 + bl * 0.1, hr * 0.62); c.lineTo(bx0 - 4, hr * 0.62); c.closePath(); c.fill(); c.stroke();
    c.lineWidth = 3;
    c.fillStyle = yv ? '#fff7e6' : '#fff'; c.lineWidth = 3.4; c.beginPath(); c.arc(0, 0, hr, 0, TAU); c.fill(); c.stroke();
    if (yv) { c.fillStyle = '#fff7e6'; for (k = 0; k < 3; k++) { c.beginPath(); c.ellipse(-6 + k * 6, -hr - 2, 3.4, 8, -0.4 + k * 0.4, 0, TAU); c.fill(); c.lineWidth = 2.6; c.stroke(); } }
    c.fillStyle = 'rgba(255,120,150,0.5)'; c.beginPath(); c.arc(hr * 0.1, hr * 0.5, hr * 0.28, 0, TAU); c.fill();
    c.strokeStyle = KON; c.fillStyle = KON;
    if (sev) { c.lineWidth = 3; c.beginPath(); c.arc(hr * 0.38, -hr * 0.1, hr * 0.26, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
    else { c.beginPath(); c.arc(hr * 0.38, -hr * 0.12, hr * 0.27, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(hr * 0.46, -hr * 0.22, hr * 0.1, 0, TAU); c.fill(); }
    if (o.tut) o.tut(c, bx0 + bl, 3 + gaga * 5);
    c.restore();
    c.restore();
  }
  function gagaYeri(e) {   // dünya koordinatında gaga ucu
    var m = LM(e.yavru), yon = e.yon || 1;
    return { x: e.x + yon * e.s * (m.hx + m.hr * 0.62 + m.bl), y: e.y + e.s * (m.hy + 3) };
  }

  /* ------------------------------------------------------------ yuva, bulut, kule, göl */
  function yuvaArka(c, x, y, s, o) {
    var t = o.t || 0, i, ey;
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = '#f2b866'; c.lineWidth = 3.6; c.strokeStyle = KON; c.beginPath(); c.ellipse(0, -14, 98, 24, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#ffe3a8'; c.beginPath(); c.ellipse(0, -17, 82, 15, 0, 0, TAU); c.fill();
    var cik = o.cik || 0, yum = o.yum || 0, kir = o.kirik || 0, sal = o.sal || 0;
    for (i = 0; i < yum; i++) {
      var ex = i ? 28 : -28, eys = (cik > 0 ? es(1 - cik * 2) : 1);
      if (cik >= 0.5) continue;
      c.save(); c.translate(ex, -26); c.rotate((i ? 0.12 : -0.12) + Math.sin(t * 15 + i * 2) * 0.14 * sal);
      c.fillStyle = '#fff6e2'; c.lineWidth = 3.4; c.beginPath(); c.ellipse(0, 0, 18, 24, 0, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = '#ffb3a0'; [[-6, -8, 4], [7, 4, 3.4], [-4, 10, 3]].forEach(function (q) { c.beginPath(); c.arc(q[0], q[1], q[2], 0, TAU); c.fill(); });
      c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.ellipse(-8, -12, 3.6, 7, 0.4, 0, TAU); c.fill();
      if (kir > 0) { c.strokeStyle = KON; c.lineWidth = 2.8; c.beginPath(); c.moveTo(-14, -2); c.lineTo(-7, 4); c.lineTo(-1, -3); c.lineTo(5, 5); c.lineTo(11, -2); c.stroke(); }
      c.restore();
    }
    if (cik > 0) {
      for (i = 0; i < yum; i++) {
        var px = i ? 30 : -30, u = es(cik), py = -20 - u * 30 + Math.sin(t * 8 + i * 2) * 3 * u;
        c.save(); c.translate(px, py); c.scale(0.7 + 0.3 * kolayGeri(u), 0.7 + 0.3 * kolayGeri(u));
        c.fillStyle = '#fff3c4'; c.lineWidth = 3.4; c.strokeStyle = KON; c.beginPath(); c.arc(0, 0, 19, 0, TAU); c.fill(); c.stroke();
        c.fillStyle = '#fff3c4'; for (var k = 0; k < 3; k++) { c.beginPath(); c.ellipse(-6 + k * 6, -21, 3.4, 8, -0.4 + k * 0.4, 0, TAU); c.fill(); c.lineWidth = 2.6; c.stroke(); }
        c.fillStyle = KON; c.beginPath(); c.arc(-6, -3, 3.6, 0, TAU); c.arc(7, -3, 3.6, 0, TAU); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(-5, -4.2, 1.2, 0, TAU); c.arc(8, -4.2, 1.2, 0, TAU); c.fill();
        c.fillStyle = '#ff8a6b'; c.lineWidth = 2.6; c.strokeStyle = KON; c.beginPath(); c.moveTo(-4, 5); c.lineTo(15, 8 + Math.sin(t * 14 + i) * 3); c.lineTo(-4, 13); c.closePath(); c.fill(); c.stroke();
        c.restore();
      }
    }
    c.restore();
  }
  function yuvaOn(c, x, y, s) {
    var k;
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-98, -14); c.bezierCurveTo(-96, 22, -50, 32, 0, 32); c.bezierCurveTo(50, 32, 96, 22, 98, -14); c.bezierCurveTo(70, 4, -70, 4, -98, -14); c.closePath();
    c.fillStyle = '#f2b866'; c.fill(); c.lineWidth = 3.6; c.strokeStyle = KON; c.stroke();
    c.save(); c.clip(); c.strokeStyle = '#d9913a'; c.lineWidth = 3.2;
    for (k = -5; k <= 5; k++) { c.beginPath(); c.moveTo(k * 20 - 14, -8); c.quadraticCurveTo(k * 20 + 4, 14, k * 20 - 8, 34); c.stroke(); }
    c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 5; c.beginPath(); c.moveTo(-70, 6); c.quadraticCurveTo(-30, 16, 10, 16); c.stroke();
    c.restore();
    c.strokeStyle = '#d9913a'; c.lineWidth = 5; [[-96, -10, -118, -22], [96, -10, 120, -26], [-84, 4, -108, 8], [90, 4, 112, 6]].forEach(function (q) { c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.stroke(); });
    c.restore();
  }
  function bulutAda(c, x0, x1, yt, t) {
    var w = x1 - x0, n = Math.max(4, Math.round(w / 84)), i, cx, cy, r;
    c.save(); c.lineJoin = 'round';
    c.fillStyle = 'rgba(40,70,110,0.10)'; c.beginPath(); c.ellipse((x0 + x1) / 2, yt + 118, w * 0.38, 12, 0, 0, TAU); c.fill();
    c.strokeStyle = KON; c.lineWidth = 8;
    for (i = 0; i < n; i++) { cx = x0 + (i + 0.5) * w / n; cy = yt + 34 + 7 * Math.cos(i * 1.3); r = 34 + 12 * Math.sin(i * 2.1 + 1) + 6; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.stroke(); }
    yuv(c, x0 + 4, yt - 2, w - 8, 34, 16); c.lineWidth = 8; c.stroke();
    c.fillStyle = '#ffffff';
    for (i = 0; i < n; i++) { cx = x0 + (i + 0.5) * w / n; cy = yt + 34 + 7 * Math.cos(i * 1.3); r = 34 + 12 * Math.sin(i * 2.1 + 1) + 6; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill(); }
    yuv(c, x0 + 4, yt - 2, w - 8, 34, 16); c.fill();
    c.fillStyle = 'rgba(255,170,190,0.32)';
    for (i = 0; i < n; i++) { cx = x0 + (i + 0.5) * w / n; cy = yt + 34 + 7 * Math.cos(i * 1.3); r = 34 + 12 * Math.sin(i * 2.1 + 1) + 6; c.beginPath(); c.ellipse(cx, cy + r * 0.55, r * 0.8, r * 0.3, 0, 0, Math.PI); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,0.9)'; c.beginPath(); c.ellipse(x0 + 60, yt + 6, 30, 5, 0, 0, TAU); c.fill();
    c.restore();
  }
  function cimTepe(c, x0, x1, yt, h) {   // yeşil kapak + kaya gövde (kule / mesa)
    var w = x1 - x0, k;
    c.save(); c.lineJoin = 'round';
    c.fillStyle = 'rgba(40,70,110,0.12)'; c.beginPath(); c.ellipse((x0 + x1) / 2, yt + h + 6, w * 0.55, 14, 0, 0, TAU); c.fill();
    c.fillStyle = '#ffb59a'; yuv(c, x0 + 8, yt + 8, w - 16, h, 26); c.fill(); c.lineWidth = 4.5; c.strokeStyle = KON; c.stroke();
    c.save(); yuv(c, x0 + 8, yt + 8, w - 16, h, 26); c.clip();
    c.fillStyle = '#ffc9b0'; for (k = 0; k < 6; k++) { c.fillRect(x0, yt + 70 + k * 64, w, 26); }
    c.fillStyle = 'rgba(255,255,255,0.3)'; for (k = 0; k < 7; k++) { c.beginPath(); c.ellipse(x0 + 50 + ((k * 97) % Math.max(60, w - 100)), yt + 54 + ((k * 61) % Math.max(40, h - 90)), 11 + (k % 3) * 4, 7 + (k % 2) * 3, 0.2 * k, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,0.28)'; c.fillRect(x0 + 18, yt + 20, 18, h);
    c.fillStyle = 'rgba(190,120,110,0.16)'; c.fillRect(x1 - 70, yt + 20, 70, h);
    c.restore();
    c.fillStyle = '#8fe0a6'; yuv(c, x0, yt - 6, w, 34, 17); c.fill(); c.lineWidth = 4.5; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.4)'; yuv(c, x0 + 22, yt - 1, w * 0.4, 7, 3.5); c.fill();
    c.fillStyle = '#6fcf8e'; for (k = 0; k < w / 60 - 1; k++) { c.beginPath(); c.arc(x0 + 40 + k * 60, yt + 26, 10, 0, Math.PI); c.fill(); }
    var fc = ['#ff8fab', '#ffd45c', '#ffffff'];
    cicekBas(c, x0 + 36, yt - 2, 9, fc[0]); cicekBas(c, x0 + 66, yt + 2, 7, fc[1]); cicekBas(c, x1 - 40, yt - 2, 9, fc[2]); if (w > 400) cicekBas(c, x0 + w * 0.5, yt, 8, fc[0]);
    c.restore();
  }
  function cicekBas(g, x, y, r, renk) {
    var i, a; g.lineJoin = 'round'; g.strokeStyle = KON; g.lineWidth = Math.max(2, r * 0.16); g.fillStyle = renk;
    for (i = 0; i < 5; i++) { a = i * TAU / 5; g.beginPath(); g.arc(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.46, 0, TAU); g.fill(); g.stroke(); }
    g.beginPath(); g.arc(x, y, r * 0.6, 0, TAU); g.fill();
    g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(x, y, r * 0.34, 0, TAU); g.fill(); g.stroke();
  }
  function bayrak(c, x, yp, t) {   // yıldızlı bayrak
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    c.strokeStyle = KON; c.lineWidth = 7; c.beginPath(); c.moveTo(x, yp); c.lineTo(x, yp - 130); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke();
    var f = Math.sin(t * 3) * 7;
    c.fillStyle = '#ffd45c'; c.lineWidth = 3.6; c.strokeStyle = KON;
    c.beginPath(); c.moveTo(x, yp - 128); c.quadraticCurveTo(x + 38, yp - 124 + f, x + 76, yp - 110 + f * 0.5); c.quadraticCurveTo(x + 40, yp - 96 - f, x, yp - 84); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ff8a5c'; c.beginPath(); c.arc(x + 30, yp - 106 + f * 0.4, 11, 0, TAU); c.fill(); c.lineWidth = 2.6; c.stroke();
    c.restore();
  }
  function samanBalya(c, x, y, r) {   // y = zemin
    c.save(); c.translate(x, y - r); c.lineJoin = 'round';
    c.fillStyle = 'rgba(40,70,110,0.14)'; c.beginPath(); c.ellipse(0, r + 4, r * 1.1, 12, 0, 0, TAU); c.fill();
    c.fillStyle = '#ffe9a8'; c.lineWidth = 4.5; c.strokeStyle = KON; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.stroke();
    c.save(); c.beginPath(); c.arc(0, 0, r - 2, 0, TAU); c.clip(); c.strokeStyle = '#f0c870'; c.lineWidth = 4;
    for (var k = 1; k < 4; k++) { c.beginPath(); c.arc(0, 0, r * k / 4, 0.3, 5.4); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.ellipse(-r * 0.35, -r * 0.5, r * 0.3, r * 0.1, -0.6, 0, TAU); c.fill(); c.restore();
    c.restore();
  }
  function balik(c, x, y, s, rot, t, yon) {
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(s * (yon || 1), s); c.lineJoin = 'round'; c.lineWidth = 3.6; c.strokeStyle = KON;
    var w = Math.sin((t || 0) * 12) * 6;
    c.fillStyle = '#ff9a5c'; c.beginPath(); c.moveTo(-26, 0); c.lineTo(-52, -16 + w); c.lineTo(-48, 0); c.lineTo(-52, 16 - w); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(0, 0, 34, 22, 0, 0, TAU); c.fill(); c.stroke();
    c.save(); c.beginPath(); c.ellipse(0, 0, 33, 21, 0, 0, TAU); c.clip(); c.fillStyle = '#ffd45c'; c.fillRect(-14, -24, 9, 48); c.fillRect(2, -24, 9, 48); c.restore();
    c.fillStyle = '#ff9a5c'; c.beginPath(); c.moveTo(-4, -18); c.quadraticCurveTo(4, -34, 16, -18); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(18, -5, 7, 0, TAU); c.fill(); c.lineWidth = 2.6; c.stroke();
    c.fillStyle = KON; c.beginPath(); c.arc(20, -5, 3.2, 0, TAU); c.fill();
    c.lineWidth = 2.6; c.beginPath(); c.arc(25, 7, 6, 0.2, 1.9); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(-6, -10, 11, 4, -0.2, 0, TAU); c.fill();
    c.restore();
  }
  function gol(c, x0, x1, yt, t) {   // kule/mesa tepesinde göl: yüzey çizgisi yt
    var w = x1 - x0, k;
    c.save(); c.lineJoin = 'round';
    c.fillStyle = '#7fcdf0'; yuv(c, x0, yt - 2, w, 34, 14); c.fill(); c.lineWidth = 4; c.strokeStyle = KON; c.stroke();
    c.save(); yuv(c, x0, yt - 2, w, 34, 14); c.clip();
    c.fillStyle = '#a9e1f8'; c.fillRect(x0, yt - 2, w, 8);
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 3; c.lineCap = 'round';
    for (k = 0; k < 3; k++) { var rx = x0 + w * (0.2 + k * 0.3) + Math.sin(t * 1.2 + k) * 6; c.beginPath(); c.moveTo(rx - 16, yt + 12 + k * 4); c.quadraticCurveTo(rx, yt + 6 + k * 4, rx + 16, yt + 12 + k * 4); c.stroke(); }
    c.restore();
    c.fillStyle = '#7fd8b4'; c.lineWidth = 3; c.beginPath(); c.ellipse(x0 + w * 0.72, yt - 2, 22, 7, 0, 0, TAU); c.fill(); c.stroke();
    c.restore();
  }

  /* ------------------------------------------------------------ sıcak hava balonu */
  var ZH = 112;
  function zarfW(u) { u = cl(u, 0, 1); var w = ZH * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.75)), 0.55); return u > 0.5 ? Math.max(34, w) : w; }
  function zarfY(u) { return -415 + 230 * u; }
  function zarfYol(c) {
    var i, N = 36, u; c.beginPath();
    for (i = 0; i <= N; i++) { u = i / N; c.lineTo(zarfW(u), zarfY(u)); }
    for (i = N; i >= 0; i--) { u = i / N; c.lineTo(-zarfW(u), zarfY(u)); }
    c.closePath();
  }
  // x,y = sepet merkezi. o: {s, heat, t, pal, fener, ic(c) sepetin içi (leylek), sepet}
  function balonCiz(c, x, y, o) {
    var s = o.s || 1, h = o.heat || 0, t = o.t || 0, pal = o.pal || BAL1, i, k, N = 36, u;
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
    c.strokeStyle = KON; c.lineWidth = 3;
    [[-42, -30, -32, -186], [-15, -30, -13, -190], [15, -30, 13, -190], [42, -30, 32, -186]].forEach(function (q) { c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.stroke(); });
    c.save(); c.translate(0, -186); c.scale(1 + 0.04 * h, 0.965 + 0.045 * h); c.translate(0, 186);
    zarfYol(c); c.fillStyle = pal[1]; c.fill();
    for (k = 0; k < 6; k++) {
      var f0 = -1 + k / 3, f1 = f0 + 1 / 3;
      c.beginPath();
      for (i = 0; i <= N; i++) { u = i / N; c.lineTo(f0 * zarfW(u), zarfY(u)); }
      for (i = N; i >= 0; i--) { u = i / N; c.lineTo(f1 * zarfW(u), zarfY(u)); }
      c.closePath(); c.fillStyle = pal[k]; c.fill();
    }
    c.save(); zarfYol(c); c.clip();
    if (h > 0.02) {
      var g = c.createRadialGradient(0, -230, 10, 0, -230, 190); g.addColorStop(0, 'rgba(255,220,120,' + (0.62 * h).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,160,80,0)');
      c.fillStyle = g; c.fillRect(-140, -430, 280, 260);
    }
    if (h < 0.98) { c.fillStyle = 'rgba(150,185,235,' + (0.18 * (1 - h)).toFixed(3) + ')'; c.fillRect(-140, -430, 280, 260); }
    if (h > 0.3) {   // içeride yükselen sıcak hava damlacıkları
      for (k = 0; k < 7; k++) {
        var uu = (t * (0.16 + k * 0.012) + k * 0.19) % 1, px = Math.sin(k * 2.3 + t * 0.9) * (30 + (k % 3) * 18) * (1 - uu * 0.5), py = -190 - uu * 190;
        c.fillStyle = 'rgba(255,214,120,' + (0.8 * Math.sin(Math.PI * uu) * es((h - 0.3) / 0.5)).toFixed(3) + ')'; c.beginPath(); c.arc(px, py, 9 - uu * 3, 0, TAU); c.fill();
      }
    }
    c.restore();
    c.strokeStyle = 'rgba(43,74,107,0.5)'; c.lineWidth = 2.4;
    for (k = 1; k < 6; k++) { var ff = -1 + k / 3; c.beginPath(); for (i = 0; i <= N; i++) { u = i / N; c.lineTo(ff * zarfW(u), zarfY(u)); } c.stroke(); }
    zarfYol(c); c.lineWidth = 4.6; c.strokeStyle = KON; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.ellipse(-58, -330, 15, 52, 0.42, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.arc(-78, -262, 6, 0, TAU); c.fill();
    c.fillStyle = pal[0]; c.lineWidth = 4; c.beginPath(); yuv(c, -36, -192, 72, 12, 6); c.fill(); c.stroke();
    c.restore();
    if (!o.fener) {
      c.fillStyle = '#fff3d6'; c.lineWidth = 3.4; c.strokeStyle = KON; yuv(c, -16, -158, 32, 26, 8); c.fill(); c.stroke();
      c.fillStyle = '#ff8a5c'; yuv(c, -16, -142, 32, 9, 4); c.fill();
      alev(c, 0, -158, (8 + 62 * h) * (h > 0.04 ? 1 : 0), 17, t);
    } else if (h > 0.05) {
      var gg = c.createRadialGradient(0, -176, 4, 0, -176, 70); gg.addColorStop(0, 'rgba(255,200,100,' + (0.6 * h).toFixed(3) + ')'); gg.addColorStop(1, 'rgba(255,200,100,0)');
      c.fillStyle = gg; c.beginPath(); c.arc(0, -176, 70, 0, TAU); c.fill();
    }
    if (o.ic) o.ic(c);
    c.fillStyle = o.sepet || '#b9a6ff'; yuv(c, -48, -28, 96, 58, 16); c.fill(); c.lineWidth = 4; c.strokeStyle = KON; c.stroke();
    c.save(); yuv(c, -48, -28, 96, 58, 16); c.clip(); c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 4;
    for (k = -5; k <= 5; k++) { c.beginPath(); c.moveTo(k * 18 - 20, -28); c.lineTo(k * 18 + 20, 30); c.stroke(); c.beginPath(); c.moveTo(k * 18 + 20, -28); c.lineTo(k * 18 - 20, 30); c.stroke(); }
    c.restore();
    c.fillStyle = '#d8c8ff'; yuv(c, -53, -38, 106, 16, 8); c.fill(); c.lineWidth = 4; c.strokeStyle = KON; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.7)'; yuv(c, -40, -34, 44, 5, 2.5); c.fill();
    c.restore();
  }

  /* ------------------------------------------------------------ ateş sepeti + sıcak hava dalgası */
  function atesSepeti(c, x, y, s, t, yan) {   // y = taban
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = 'rgba(40,70,110,0.16)'; c.beginPath(); c.ellipse(0, 2, 52, 9, 0, 0, TAU); c.fill();
    c.fillStyle = '#b9a6ff'; yuv(c, -26, -8, 52, 12, 6); c.fill(); c.lineWidth = 3.6; c.strokeStyle = KON; c.stroke();
    c.beginPath(); c.moveTo(-46, -62); c.bezierCurveTo(-44, -20, -26, -8, 0, -8); c.bezierCurveTo(26, -8, 44, -20, 46, -62); c.closePath();
    c.fillStyle = '#ff8a7a'; c.fill(); c.stroke();
    c.fillStyle = '#ffb3a0'; c.beginPath(); c.ellipse(0, -62, 47, 12, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#7a3f3f'; c.beginPath(); c.ellipse(0, -62, 36, 7, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(-26, -36, 5, 14, 0.25, 0, TAU); c.fill();
    if (yan !== false) alev(c, 0, -62, 66, 26, t);
    c.restore();
  }
  function atesIkon(ctx, r) { atesSepeti(ctx, 0, r * 0.68, r / 62, 0.4, true); }
  function isiDalga(c, x, y0, y1, t, w, a) {
    if (y1 >= y0 - 4) return;
    var g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(255,170,90,' + (0.34 * a).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,200,130,0)');
    c.save(); c.fillStyle = g; c.fillRect(x - w / 2, y1, w, y0 - y1);
    c.lineCap = 'round'; c.lineWidth = 7;
    var k, y;
    for (k = -1; k <= 1; k++) {
      c.strokeStyle = 'rgba(255,150,80,' + (0.5 * a).toFixed(3) + ')'; c.setLineDash([46, 34]); c.lineDashOffset = -t * 110 - k * 20; c.beginPath();
      for (y = y0; y >= y1; y -= 14) { var px = x + k * w * 0.3 + Math.sin(y * 0.022 - t * 4 + k * 1.7) * 11; if (y === y0) c.moveTo(px, y); else c.lineTo(px, y); }
      c.stroke();
    }
    c.setLineDash([]);
    for (k = 0; k < 8; k++) {
      var u = (t * 0.32 + k * 0.125) % 1; y = y0 - u * (y0 - y1);
      c.fillStyle = 'rgba(255,' + (150 + (k % 3) * 30) + ',80,' + (0.8 * a * Math.sin(Math.PI * u)).toFixed(3) + ')'; c.beginPath(); c.arc(x + Math.sin(k * 2.1 + t * 2) * w * 0.34, y, 5.5 - u * 2, 0, TAU); c.fill();
    }
    c.restore();
  }
  function dugmeCiz(c, d, t) {
    var b = BTN, on = d.on, pr = d.tp.btn != null ? Math.max(0, 1 - (d.t - d.tp.btn) / 0.28) : 0;
    c.save(); c.translate(b.x, b.y); c.lineJoin = 'round';
    c.fillStyle = 'rgba(40,70,110,0.18)'; c.beginPath(); c.ellipse(0, b.r + 22, b.r + 16, 13, 0, 0, TAU); c.fill();
    c.fillStyle = '#ffffff'; c.strokeStyle = KON; c.lineWidth = 4; yuv(c, -b.r - 14, b.r - 6, 2 * b.r + 28, 30, 14); c.fill(); c.stroke();
    c.translate(0, 8 * pr);
    if (on) { c.fillStyle = 'rgba(255,214,120,' + (0.28 + 0.12 * Math.sin(t * 5)).toFixed(3) + ')'; c.beginPath(); c.arc(0, 0, b.r + 22, 0, TAU); c.fill(); }
    c.fillStyle = KON; c.beginPath(); c.arc(0, 0, b.r + 9, 0, TAU); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(0, 0, b.r + 5, 0, TAU); c.fill();
    var g = c.createLinearGradient(0, -b.r, 0, b.r); if (on) { g.addColorStop(0, '#ffa66b'); g.addColorStop(1, '#ff7a4a'); } else { g.addColorStop(0, '#d7e3fb'); g.addColorStop(1, '#b6c8ec'); }
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, b.r - 4, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.ellipse(-b.r * 0.38, -b.r * 0.5, b.r * 0.3, b.r * 0.13, -0.6, 0, TAU); c.fill();
    c.save(); c.translate(0, b.r * 0.46); c.scale(1.12, 1.12);
    if (on) { alev(c, 0, 0, 74, 28, t); }
    else { alevYol(c, 70, 26); c.fillStyle = 'rgba(255,255,255,0.82)'; c.fill(); c.lineWidth = 3.4; c.strokeStyle = 'rgba(43,74,107,0.7)'; c.stroke(); }
    c.restore();
    c.restore();
  }

  /* ------------------------------------------------------------ düşünce balonu (hedefi resimle gösterir) */
  var BULUT = [[-40, 4, 28], [-16, -14, 34], [18, -16, 34], [42, 2, 28], [-18, 14, 27], [18, 14, 27], [0, 0, 32]];
  function dusCiz(c, cx, cy, s, tx, ty, t, alfa, ic) {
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
    if (ic) ic(c, t);
    c.restore();
  }
  function miniCiz(kind, t) {
    return function (c) {
      c.save(); c.lineJoin = 'round';
      if (kind === 'yumurta') { yuvaArka(c, -8, 30, 0.34, { yum: 2, t: t }); yuvaOn(c, -8, 30, 0.34); kalp(c, 34, -18, 0.62); }
      else if (kind === 'balik') { c.strokeStyle = '#7fcdf0'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-40, 26); c.quadraticCurveTo(-20, 16, 0, 26); c.quadraticCurveTo(20, 36, 40, 26); c.stroke(); balik(c, -6, 4, 0.7, -0.3, t); kalp(c, 38, -22, 0.55); }
      else if (kind === 'dost') { leylek(c, -4, 34, 0.3, { t: t, yon: 1, selam: true }); kalp(c, 34, -20, 0.6); }
      else if (kind === 'anne') { leylek(c, -4, 34, 0.3, { t: t, yon: 1, pose: 'bekle' }); kalp(c, 34, -20, 0.6); }
      else if (kind === 'yavru') { leylek(c, -6, 34, 0.52, { t: t, yon: 1, yavru: true }); kalp(c, 34, -20, 0.55); }
      else if (kind === 'ev') { samanBalya(c, -2, 40, 26); yuvaArka(c, -2, -2, 0.3, { t: t }); yuvaOn(c, -2, -2, 0.3); kalp(c, 36, -20, 0.6); }
      c.restore();
    };
  }

  /* ------------------------------------------------------------ arka plan: gün batımı vadisi (önbellekli) */
  var onb = { c: null, k: '' };
  function tepeYol(g, vx0, vx1, bas, amp, f, a, alt) {
    g.beginPath(); g.moveTo(vx0, alt);
    for (var x = vx0; x <= vx1 + 30; x += 30) g.lineTo(x, bas - amp * (0.5 + 0.5 * Math.sin(x / f + a)));
    g.lineTo(vx1 + 30, alt); g.closePath();
  }
  function bulutB(g, x, y, s, a) {
    g.fillStyle = 'rgba(255,255,255,' + a + ')'; g.beginPath(); g.arc(x, y, 44 * s, 0, TAU); g.arc(x + 56 * s, y + 10 * s, 34 * s, 0, TAU); g.arc(x - 54 * s, y + 14 * s, 30 * s, 0, TAU); g.arc(x + 20 * s, y - 24 * s, 34 * s, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,175,195,0.22)'; g.beginPath(); g.ellipse(x + 2 * s, y + 38 * s, 82 * s, 14 * s, 0, 0, TAU); g.fill();
  }
  function uzakBalon(g, x, y, s, k) {
    var cs = [['#ff8a5c', '#fff3d6'], ['#ffd45c', '#ffb3c7'], ['#c9b8ff', '#fff3d6'], ['#7fd8b4', '#fff3d6']][k % 4];
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round';
    zarfYol(g); g.fillStyle = cs[1]; g.fill();
    g.save(); zarfYol(g); g.clip(); g.fillStyle = cs[0]; g.fillRect(-ZH * 0.35, -430, ZH * 0.7, 260); g.fillRect(-ZH, -430, ZH * 0.2, 260); g.fillRect(ZH * 0.8, -430, ZH * 0.2, 260); g.restore();
    zarfYol(g); g.lineWidth = 7; g.strokeStyle = KON; g.stroke();
    g.fillStyle = '#b9a6ff'; yuv(g, -30, -28, 60, 40, 10); g.fill(); g.lineWidth = 6; g.stroke();
    g.restore();
  }
  function altDekor(g, vx0, vx1, vy1) {
    var r = MF.rnd(4417), i, x, y, k, pal = ['#ff8fab', '#ffd45c', '#ffffff', '#b9a6ff', '#ff8a5c'];
    var X0 = Math.max(vx0, 720);
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    // kıvrımlı patika
    g.beginPath(); g.moveTo(X0 - 40, 905); g.bezierCurveTo(1000, 900, 1100, 990, 1250, 985); g.bezierCurveTo(1450, 980, 1520, 920, vx1 + 40, 930);
    g.lineWidth = 58; g.strokeStyle = 'rgba(40,70,110,0.14)'; g.stroke();
    g.lineWidth = 50; g.strokeStyle = '#fff1cf'; g.stroke();
    g.lineWidth = 3; g.strokeStyle = 'rgba(255,200,140,0.9)'; g.setLineDash([14, 20]); g.stroke(); g.setLineDash([]);
    // çalılar ve minik ağaçlar (alt şerit boyunca)
    var bands = [[1040, 1], [1170, 1.15], [1310, 1.3]];
    for (k = 0; k < bands.length; k++) {
      var by = bands[k][0], sc = bands[k][1];
      if (by > vy1 + 60) break;
      for (x = X0 + 40 + r() * 80; x < vx1; x += 230 + r() * 160) {
        g.save(); g.translate(x, by + r() * 20); g.scale(sc * (0.85 + r() * 0.3), sc * (0.85 + r() * 0.3));
        if (r() < 0.5) {   // yuvarlak çalı
          g.fillStyle = 'rgba(40,70,110,0.14)'; g.beginPath(); g.ellipse(0, 6, 70, 14, 0, 0, TAU); g.fill();
          g.fillStyle = '#7fd8a4'; g.strokeStyle = KON; g.lineWidth = 4;
          g.beginPath(); g.arc(-32, -10, 30, 0, TAU); g.arc(0, -28, 38, 0, TAU); g.arc(34, -10, 30, 0, TAU); g.fill();
          g.beginPath(); g.arc(-32, -10, 30, Math.PI * 0.55, Math.PI * 1.5); g.arc(0, -28, 38, Math.PI * 1.15, Math.PI * 1.85); g.arc(34, -10, 30, Math.PI * 1.5, Math.PI * 0.45); g.stroke();
          g.fillStyle = '#ff8fab'; for (i = 0; i < 4; i++) { g.beginPath(); g.arc(-34 + i * 24, -14 - (i % 2) * 18, 5, 0, TAU); g.fill(); }
        } else {   // lolipop ağaç
          g.fillStyle = 'rgba(40,70,110,0.14)'; g.beginPath(); g.ellipse(0, 6, 40, 10, 0, 0, TAU); g.fill();
          g.fillStyle = '#d9b08c'; g.strokeStyle = KON; g.lineWidth = 4; yuv(g, -8, -70, 16, 74, 6); g.fill(); g.stroke();
          g.fillStyle = k % 2 ? '#a9e6c0' : '#8fdcb0'; g.beginPath(); g.arc(0, -98, 40, 0, TAU); g.fill(); g.stroke();
          g.fillStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.ellipse(-14, -112, 11, 6, -0.6, 0, TAU); g.fill();
        }
        g.restore();
      }
    }
    // piknik örtüsü + sepet (sağda)
    var px = 1500, py = 1085;
    if (py < vy1 && px < vx1) {
      g.save(); g.translate(px, py);
      g.fillStyle = 'rgba(40,70,110,0.14)'; g.beginPath(); g.ellipse(0, 22, 150, 20, 0, 0, TAU); g.fill();
      g.beginPath(); g.moveTo(-120, -22); g.lineTo(120, -22); g.lineTo(150, 22); g.lineTo(-150, 22); g.closePath(); g.fillStyle = '#fff7e6'; g.fill();
      g.save(); g.clip(); g.fillStyle = '#ff9fb5';
      for (i = -6; i < 6; i++) { g.fillRect(i * 50, -22, 25, 44); }
      for (i = -2; i < 2; i++) { g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillRect(-160, i * 28 + 4, 320, 14); }
      g.restore();
      g.lineWidth = 4; g.strokeStyle = KON; g.beginPath(); g.moveTo(-120, -22); g.lineTo(120, -22); g.lineTo(150, 22); g.lineTo(-150, 22); g.closePath(); g.stroke();
      g.fillStyle = '#e8b36b'; yuv(g, -20, -26, 58, 36, 10); g.fill(); g.stroke();
      g.beginPath(); g.arc(9, -26, 24, Math.PI, 0); g.stroke();
      g.fillStyle = '#ff5c5c'; g.beginPath(); g.arc(-60, -6, 13, 0, TAU); g.fill(); g.stroke();
      g.fillStyle = '#ffd45c'; g.beginPath(); g.arc(70, 2, 12, 0, TAU); g.fill(); g.stroke();
      g.restore();
    }
    // çiçek tarhları (kümeler)
    for (k = 0; k < 7; k++) {
      var cx = X0 + 120 + r() * Math.max(300, vx1 - X0 - 240), cy = 960 + r() * Math.max(80, Math.min(vy1 - 1010, 300));
      if (Math.abs(cy - 975) < 40 && cx > 1000 && cx < 1500) continue;
      for (i = 0; i < 6; i++) cicekBas(g, cx + (r() - 0.5) * 120, cy + (r() - 0.5) * 50, 11 + r() * 5, pal[(k + i) % 5]);
    }
    g.restore();
  }
  function arkaBoya(g, W, H, K) {
    var i, x, r = MF.rnd(1861), vx0 = -K.ox / K.s - 80, vx1 = (W - K.ox) / K.s + 80, vy1 = (H - K.oy) / K.s + 80 - DY;
    var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#8fd0f2'); gr.addColorStop(0.4, '#d6ecff'); gr.addColorStop(0.68, '#ffe8d6'); gr.addColorStop(1, '#ffd9c2');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.save(); g.setTransform(K.s, 0, 0, K.s, K.ox, K.oy);
    var SX = Math.max(330, vx0 + 80 + 190);   // dikeyde güneş kırpılmasın
    var gs = g.createRadialGradient(SX, 300, 30, SX, 300, 250); gs.addColorStop(0, 'rgba(255,240,170,0.95)'); gs.addColorStop(0.3, 'rgba(255,228,150,0.55)'); gs.addColorStop(1, 'rgba(255,228,150,0)');
    g.fillStyle = gs; g.beginPath(); g.arc(SX, 300, 250, 0, TAU); g.fill();
    g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(SX, 300, 70, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.ellipse(SX - 24, 276, 24, 10, -0.6, 0, TAU); g.fill();
    [[560, 200, 1.0, 0.9], [1020, 130, 0.8, 0.85], [1600, 230, 1.1, 0.9], [-200, 180, 0.9, 0.85], [2050, 150, 0.8, 0.85], [160, 520, 0.7, 0.7], [1500, 560, 0.7, 0.7]].forEach(function (b) { bulutB(g, b[0], b[1], b[2], b[3]); });
    g.translate(0, DY);   // yer, tepeler ve ağaçlar oyun sahnesiyle birlikte aşağı iner
    g.fillStyle = '#e3d9fb'; tepeYol(g, vx0, vx1, 640, 120, 260, 0.9, 960); g.fill();
    g.fillStyle = '#d6c8f7'; tepeYol(g, vx0, vx1, 690, 90, 200, 2.4, 960); g.fill();
    g.fillStyle = '#ffd9c7'; tepeYol(g, vx0, vx1, 760, 80, 190, 0.6, 960); g.fill();
    g.save(); tepeYol(g, vx0, vx1, 760, 80, 190, 0.6, 960); g.clip();     // yamalı tarlalar
    var tc = ['rgba(255,240,168,0.7)', 'rgba(191,236,207,0.75)', 'rgba(255,201,214,0.75)', 'rgba(201,232,255,0.7)'];
    for (x = vx0 - 100, i = 0; x < vx1; x += 74, i++) { g.fillStyle = tc[i % 4]; g.beginPath(); g.moveTo(x, 680); g.lineTo(x + 70, 680); g.lineTo(x + 100, 840); g.lineTo(x + 20, 840); g.closePath(); g.fill(); }
    g.restore();
    uzakBalon(g, 440, 800, 0.16, 0); uzakBalon(g, 1530, 780, 0.14, 1); uzakBalon(g, -60, 790, 0.17, 2); uzakBalon(g, 1900, 800, 0.16, 3);
    g.fillStyle = '#c9f0d8'; tepeYol(g, vx0, vx1, 820, 50, 150, 3.0, 960); g.fill();
    for (x = vx0 + 40; x < vx1; x += 260 + r() * 120) {   // yuvarlak ağaçlar
      var ty = 806 + r() * 10, ts = 0.7 + r() * 0.3;
      if (x > 780 && x < 1020) continue;
      g.save(); g.translate(x, ty); g.scale(ts, ts); g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = KON;
      g.fillStyle = '#ffb3a0'; yuv(g, -7, -60, 14, 62, 5); g.fill(); g.stroke();
      g.fillStyle = '#9be3b0'; g.beginPath(); g.arc(0, -84, 40, 0, TAU); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.ellipse(-14, -98, 12, 6, -0.6, 0, TAU); g.fill(); g.restore();
    }
    // süs bayrakları (ekranın üstünde sabit kalır)
    g.save(); g.translate(0, -DY);
    var ox, k = 0, fc = ['#ff8a5c', '#ffd45c', '#ff9fb5', '#7fd8b4', '#b9a6ff'];
    g.lineJoin = 'round';
    if (W >= H) for (ox = vx0 - 60; ox < vx1 + 400; ox += 480) {   // yalnız yatayda (dikeyde sonuç biletiyle çakışır)
      g.strokeStyle = KON; g.lineWidth = 3; g.beginPath(); g.moveTo(ox, 46); g.quadraticCurveTo(ox + 240, 120, ox + 480, 46); g.stroke();
      for (i = 1; i < 10; i++) {
        var u = i / 10, px = ox + 480 * u, py = 46 + 74 * 2 * u * (1 - u) * 1.0 + 1;
        g.fillStyle = fc[(k++) % 5]; g.lineWidth = 2.6; g.beginPath(); g.moveTo(px - 17, py); g.lineTo(px + 17, py + 2); g.lineTo(px, py + 40); g.closePath(); g.fill(); g.stroke();
      }
    }
    g.restore();
    // çayır
    var zg = g.createLinearGradient(0, GY - 10, 0, vy1); zg.addColorStop(0, '#c7f3cf'); zg.addColorStop(1, '#a8e6b8');
    g.fillStyle = zg; g.fillRect(vx0, GY - 6, vx1 - vx0, vy1 - GY + 6);
    g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillRect(vx0, GY - 6, vx1 - vx0, 8);
    g.fillStyle = 'rgba(110,190,140,0.16)'; for (x = vx0 - (vx0 % 240); x < vx1; x += 240) g.fillRect(x, GY + 2, 120, vy1 - GY);
    var sp = ['#ff8fab', '#ffd45c', '#ffffff', '#b9a6ff', '#ff8a5c'];
    for (x = vx0; x < vx1; x += 64) cicekBas(g, x + r() * 40, GY + 36 + r() * 130, 7 + r() * 3, sp[Math.abs((x / 64) | 0) % 5]);
    altDekor(g, vx0, vx1, vy1);   // alt çimen: yol, çalılar, ağaçlar, piknik (Feza köşesi x<700 boş)
    g.restore();
  }
  function arkaCiz(ctx, W, H, K, t) {
    var key = W + 'x' + H + ':' + Math.round(K.s * 1000) + ':' + Math.round(K.ox) + ':' + Math.round(K.oy);
    if (onb.k !== key) { var c = document.createElement('canvas'); c.width = W; c.height = H; arkaBoya(c.getContext('2d'), W, H, K); onb.c = c; onb.k = key; }
    ctx.drawImage(onb.c, 0, 0);
    ctx.save(); ctx.translate(K.ox, K.oy); ctx.scale(K.s, K.s);
    var i, bl = [[170, 330, 0.2, 0], [1560, 290, 0.17, 1], [1760, 430, 0.13, 2], [-80, 440, 0.15, 3]];
    for (i = 0; i < bl.length; i++) uzakBalon(ctx, bl[i][0], bl[i][1] + Math.sin(t * 0.35 + i * 1.9) * 16, bl[i][2], bl[i][3]);
    for (i = 0; i < 3; i++) bulutB(ctx, ((i * 620 + t * 7) % 2400) - 400, 100 + i * 70, 0.55 + i * 0.12, 0.85);
    ctx.restore();
  }

  /* ------------------------------------------------------------ oyun mantığı */
  function topY(d) { return d.fener ? TOP + 7 : TOP; }
  function asili(d) { var n = 0; d.bags.forEach(function (b) { if (b.hal === 'asili') n++; }); return n; }
  function capY(d) { var c = topY(d); if (d.cf.caps) c = d.cf.caps[Math.min(asili(d), d.cf.caps.length - 1)]; return c + (d.agir || 0); }
  function bagYer(d, i, by) { return { x: d.bx + (i ? 90 : -90), y: by + 34 }; }
  function sepetYer(d) { var s = d.fener ? 0.78 : 1; return { x: d.bx, y: d.by - 16 * s, s: s }; }

  function sonrakiHamle(d) {
    var n = d.n, i;
    if (d.faz !== 'kur') return null;
    if (n === 1) return d.on ? null : { k: 'dugme' };
    if (n === 2) return d.on ? { k: 'dugme' } : null;
    if (n === 3) { for (i = 0; i < d.bags.length; i++) if (d.bags[i].hal === 'asili') return { k: 'torba', i: i }; return d.on ? null : { k: 'dugme' }; }
    if (n === 4) { return d.pots.some(function (p) { return Math.abs(p.x - d.bx) < 130; }) ? null : { k: 'tepsi', x: d.bx, y: GY - 30 }; }
    if (n === 5) {
      if (d.gorev === 1) { if (!d.on) return { k: 'dugme' }; for (i = 0; i < d.bags.length; i++) if (d.bags[i].hal === 'asili') return { k: 'torba', i: i }; return null; }
      return d.on ? { k: 'dugme' } : null;
    }
    return null;
  }
  function hamleNokta(d, m) {
    if (m.k === 'dugme') return { x: BTN.x, y: BTN.y };
    if (m.k === 'torba') { var p = bagYer(d, m.i, d.by); return { x: p.x, y: p.y }; }
    return { x: m.x, y: m.y };
  }
  function elDurdur(d, O) { try { if (d.hn && d.hn.ph) { O.gosterEl(null); O.ipucuSil(); } } catch (e) {} if (d.hn) { d.hn.ph = 0; d.hn.idle = 0; } }
  function yardim(d, O, elVer) {
    var m = sonrakiHamle(d); if (!m) return false;
    var p = hamleNokta(d, m), A = global.ARAYUZ, tp = null;
    O.ipucu(p.x, p.y + DY, m.k === 'tepsi' ? 150 : 105);
    if (elVer) {
      if (m.k === 'tepsi') { try { tp = A && A.tepsiNoktasi && A.tepsiNoktasi('bl_ates'); tp = tp && O.ekranSahne(tp.x, tp.y); } catch (e) { tp = null; } if (tp) O.gosterEl(tp.x, tp.y, p.x, p.y + DY); }
      else O.gosterEl(p.x + 80, p.y + 120 + DY, p.x + 6, p.y + 14 + DY);
    }
    return true;
  }
  function elBaslat(d, O) {
    var hn = d.hn || (d.hn = { ph: 0, idle: 0, ilk: false, t: 0 });
    try { hn.ph = yardim(d, O, true) ? 1 : 0; } catch (e) { hata('elBaslat', e); hn.ph = 0; }
    hn.t = 0;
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
      if (O.deneme >= esik || (O.bolum && O.bolum.yerGoster && O.deneme >= 1)) yardim(d, O, true);
    } catch (e) { hata('ipucu', e); }
  }

  function hedefKur(d) {
    var n = d.n, h;
    if (n === 1) h = { kind: 'yumurta', tx: 1300, ty: 470, bx: 1170, by: 250, bs: 2.0, mx: 1440, my: 250, ms: 1.0, gx: 1300, gy: 470, gr: 220 };
    else if (n === 2) h = { kind: 'balik', tx: 1175, ty: 600, bx: 1140, by: 380, bs: 2.0, mx: 1450, my: 300, ms: 1.0, gx: 1190, gy: 620, gr: 210 };
    else if (n === 3) h = { kind: 'dost', tx: 1320, ty: 330, bx: 1170, by: 250, bs: 2.0, mx: 1440, my: 250, ms: 1.0, gx: 1320, gy: 440, gr: 220 };
    else if (n === 4) h = { kind: 'anne', tx: 700, ty: 330, bx: 700, by: 205, bs: 2.0, mx: 520, my: 250, ms: 1.0, gx: 720, gy: 450, gr: 220 };
    else h = { kind: 'yavru', tx: 1300, ty: 352, bx: 1170, by: 250, bs: 2.0, mx: 1440, my: 250, ms: 1.0, gx: 1300, gy: 450, gr: 220 };
    h.bt = 0; h.re = false; h.kt = 0; d.hd = h;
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
  function minikTikla(d, O, x, y) {
    var h = d.hd; if (!h || h.kt > 0 || h.bt < 4.5) return false;
    if (Math.hypot(x - h.mx, y - h.my) < 100) { h.bt = 0; h.re = true; ses(O, 'tik', 0.5); return true; }
    return false;
  }

  function isitici(d, O, ac) {   // dokununca aç/kapa
    if (d.faz !== 'kur') return;
    d.on = ac == null ? !d.on : ac; d.tp.btn = d.t;
    if (d.on) { ses(O, 'puf', 0.55); ef(O, 'pirilti', BTN.x, BTN.y - 40, { adet: 5, renk: '#ffb866' }); }
    else { ses(O, 'tik', 0.5); ef(O, 'toz', BTN.x, BTN.y - 30, { adet: 3 }); }
    d.hn && (d.hn.ph = 0);
  }
  function torbaAt(d, O, i) {
    var b = d.bags[i]; if (!b || b.hal !== 'asili' || d.faz !== 'kur') return;
    var p = bagYer(d, i, d.by);
    b.hal = 'dus'; b.x = p.x; b.y = p.y; b.vy = 20; b.vx = (i ? 1 : -1) * 40; b.rot = 0;
    d.vy -= 34; ses(O, 'al', 0.6); ef(O, 'pirilti', p.x, p.y, { adet: 4 });
    d.hn && (d.hn.ph = 0);
  }
  function potKoy(d, O, x) {
    var p = { x: cl(x, 430, 1520), t: 0, ok: false, tg: 0 };
    d.pots.push(p); ses(O, 'puf', 0.6); ef(O, 'toz', p.x, GY - 10, { adet: 4 }); ef(O, 'pirilti', p.x, GY - 60, { adet: 5, renk: '#ffb866' });
    d.yanlisT = 0;
    return p;
  }

  function hopB(e, x1, y1, sure, apex) { e.hop = { x0: e.x, y0: e.y, x1: x1, y1: y1, t: 0, sure: sure, apex: apex }; e.pose = 'hop'; e.mod = 'hava'; }
  function varlikG(e, dt) {
    if (!e || !e.hop) return false;
    var h = e.hop, u; h.t += dt; u = cl(h.t / h.sure, 0, 1);
    e.x = h.x0 + (h.x1 - h.x0) * u; e.y = h.y0 + (h.y1 - h.y0) * u - Math.sin(Math.PI * u) * h.apex;
    if (u >= 1) { e.hop = null; e.pose = 'bekle'; e.mod = 'yer'; return true; }
    return false;
  }

  function kazanBasla(d, O) {
    var n = d.n, sk = d.sk, dost = d.dost;
    d.faz = 'kazan'; d.kz = { t: 0, i: 0, ev: [] }; d.kazVer = false; d.sev = true;
    var ev = d.kz.ev, ok = sepetYer(d), dx, dy;
    try { O.tepsi([]); } catch (e) {}
    if (n === 1) {
      var nx = 1300, ny = 510; sk.x = ok.x + 10; sk.y = ok.y; sk.s = 0.6;
      ev.push([0.0, function () { hopB(sk, nx - 6, ny - 12, 0.95, 120); sk.s = 0.72; ses(O, 'leylek', 0.6); }]);
      ev.push([1.0, function () { sk.pose = 'otur'; ses(O, 'tok', 0.4); ef(O, 'pirilti', nx, ny - 30, { adet: 8 }); }]);
      ev.push([2.6, function () { ses(O, 'cik', 0.6); ef(O, 'kalp', nx - 40, ny - 150, {}); }]);
      ev.push([2.85, function () { ses(O, 'cik', 0.5); ef(O, 'kalp', nx + 40, ny - 160, {}); ef(O, 'kazan', nx, ny - 60, {}); ef(O, 'konfeti', nx, ny - 160, { adet: 24 }); ef(O, 'balon', 520, 770, { adet: 4 }, true); ses(O, 'kazandi', 0.5); }]);
    } else if (n === 2) {
      sk.x = ok.x + 10; sk.y = ok.y; sk.s = 0.6;
      ev.push([0.15, function () { ses(O, 'tok', 0.4); ef(O, 'toz', d.bx, 650, { adet: 6 }); try { O.feza('sevin'); } catch (e) {} }]);
      ev.push([0.6, function () { hopB(sk, 1030, 650, 0.8, 90); sk.s = 0.85; ses(O, 'leylek', 0.6); }]);
      ev.push([1.4, function () { sk.pose = 'bekle'; ses(O, 'plop', 0.5); ef(O, 'plop', 1185, 650, { boyut: 0.7 }); }]);
      ev.push([2.15, function () { ses(O, 'tik', 0.5); sk.pose = 'sevin'; ef(O, 'kalp', 1060, 480, {}); ef(O, 'kazan', 1110, 560, {}); ef(O, 'konfeti', 1110, 480, { adet: 22 }); ses(O, 'kazandi', 0.5); }]);
      ev.push([3.0, function () { ses(O, 'plop', 0.4); ef(O, 'plop', 1215, 650, { boyut: 0.6 }); }]);
    } else if (n === 3) {
      sk.x = ok.x + 10; sk.y = ok.y; sk.s = 0.6;
      ev.push([0.0, function () { hopB(sk, 1215, 510, 0.95, 120); sk.s = 0.72; ses(O, 'leylek', 0.6); }]);
      ev.push([1.0, function () { sk.pose = 'sevin'; dost.pose = 'sevin'; ses(O, 'leylek', 0.6); ef(O, 'kalp', 1270, 360, {}); ef(O, 'pirilti', 1270, 440, { adet: 8 }); }]);
      ev.push([1.9, function () { ef(O, 'kazan', 1270, 420, {}); ef(O, 'konfeti', 1270, 360, { adet: 26 }); ses(O, 'kazandi', 0.5); }]);
      ev.push([2.6, function () { ef(O, 'kalp', 1230, 330, {}); ef(O, 'havai', 1300, 250, { renk: '#ff8a5c', olcek: 1.4 }); ses(O, 'balon_cin', 0.5); }]);
    } else if (n === 4) {
      sk.x = ok.x - 6; sk.y = ok.y + 4; sk.s = 0.5;
      ev.push([0.0, function () { hopB(sk, 800, 505, 0.95, 120); sk.s = 0.62; ses(O, 'cik', 0.6); }]);
      ev.push([1.0, function () { dost.pose = 'sevin'; sk.pose = 'sevin'; ses(O, 'leylek', 0.6); ef(O, 'kalp', 750, 330, {}); }]);
      ev.push([1.5, function () { hopB(sk, 745, 505, 0.4, 24); }]);
      ev.push([1.95, function () { sk.pose = 'sevin'; ef(O, 'kalp', 720, 300, {}); ef(O, 'kazan', 740, 400, {}); ef(O, 'konfeti', 740, 330, { adet: 26 }); ses(O, 'kazandi', 0.5); }]);
      ev.push([2.8, function () { ef(O, 'kalp', 770, 310, {}); ef(O, 'havai', 700, 240, { renk: '#ff9fb5', olcek: 1.4 }); }]);
    } else {
      if (d.gorev === 2) {   // eve iniş: ikisi birlikte yuvaya
        sk.x = ok.x - 16; sk.y = ok.y; sk.s = 0.6; d.yv.x = ok.x + 24; d.yv.y = ok.y; d.yv.s = 0.5;
        ev.push([0.0, function () { ses(O, 'tok', 0.5); ef(O, 'toz', d.bx, GY - 6, { adet: 8 }); try { O.feza('sevin'); } catch (e) {} }]);
        ev.push([0.5, function () { hopB(sk, 1262, 727, 1.1, 150); sk.s = 0.78; ses(O, 'leylek', 0.6); }]);
        ev.push([0.8, function () { hopB(d.yv, 1345, 727, 1.1, 130); d.yv.s = 0.64; ses(O, 'cik', 0.6); }]);
        ev.push([2.0, function () { sk.pose = 'sevin'; d.yv.pose = 'sevin'; dost.pose = 'sevin'; ef(O, 'kalp', 1310, 560, {}); ef(O, 'kalp', 1250, 590, {}); ses(O, 'leylek', 0.6); }]);
        ev.push([2.4, function () { ef(O, 'kazan', 1310, 650, {}); ef(O, 'konfeti', 1310, 560, { adet: 30 }); ef(O, 'havai', 1180, 330, { renk: '#ff8a5c', olcek: 1.8 }); ses(O, 'kazandi', 0.5); }]);
        ev.push([3.1, function () { ef(O, 'havai', 1440, 300, { renk: '#ffd45c', olcek: 1.8 }); ef(O, 'kalp', 1370, 580, {}); ses(O, 'balon_cin', 0.5); }]);
        ev.push([3.8, function () { ef(O, 'havai', 1000, 260, { renk: '#ff9fb5', olcek: 1.8 }); ef(O, 'balon', 520, 770, { adet: 5 }, true); }]);
      }
    }
  }
  function kazanTik(d, O, dt) {
    var kz = d.kz, e; kz.t += dt;
    while (kz.i < kz.ev.length && kz.t >= kz.ev[kz.i][0]) { try { kz.ev[kz.i][1](); } catch (x) { hata('olay', x); } kz.i++; }
    varlikG(d.sk, dt); varlikG(d.yv, dt);
    if (d.n === 3 && kz.t > 1.0) { var z = kz.t - 1.0; d.sk.dz = -Math.abs(Math.sin(z * 5.2)) * 26; d.dost.dz = -Math.abs(Math.sin(z * 5.2 + 1.7)) * 26; }
    if (d.n === 2 && kz.t > 2.15 && kz.t < 3.4) d.sk.dz = -Math.abs(Math.sin((kz.t - 2.15) * 6)) * 16; else if (d.n === 2) d.sk.dz = 0;
    if (d.n === 4 && kz.t > 1.95 && kz.t < 3.6) { var z4 = kz.t - 1.95; d.sk.dz = -Math.abs(Math.sin(z4 * 5.5)) * 18; d.dost.dz = -Math.abs(Math.sin(z4 * 5.5 + 1.2)) * 18; }
    if (d.n === 5 && kz.t > 2.0) { var z5 = kz.t - 2.0; d.sk.dz = -Math.abs(Math.sin(z5 * 5.2)) * 20; d.yv.dz = -Math.abs(Math.sin(z5 * 5.2 + 1)) * 14; d.dost.dz = -Math.abs(Math.sin(z5 * 5.2 + 2)) * 18; }
    if (!d.kazVer && kz.t > (d.n === 5 ? 4.2 : d.n === 2 ? 3.7 : 3.6)) { d.kazVer = true; try { O.kazandi(); } catch (x) { hata('kazandi', x); } }
  }
  function yukBindi(d, O) {   // 90: yavru sepete atlar
    var ok = sepetYer(d);
    d.gorev = 2; d.faz = 'yukle'; d.yt = 0;
    d.yv.x = 1300; d.yv.y = 456; d.yv.s = 0.6; d.yv.mod = 'yer';
    hopB(d.yv, ok.x + 28, ok.y, 0.9, 90); d.yv.s = 0.6;
    ses(O, 'cik', 0.6); ef(O, 'kalp', 1300, 380, {});
  }

  /* ------------------------------------------------------------ bölüm ikonları (harita kartı) */
  function bolumIkon(c, r, n) {
    var k = r / 290, one = function (g) { leylek(g, 14, -16, 0.6, { t: 0 }); };
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    function bal(tx, ty, o) { c.save(); c.translate(tx, ty); c.scale(k, k); balonCiz(c, 0, 0, o); c.restore(); }
    if (n === 1) { bal(-0.32 * r, 0.53 * r, { heat: 1, t: 0.4, ic: one }); c.save(); c.translate(0.55 * r, 0.3 * r); c.scale(r / 250, r / 250); yuvaArka(c, 0, 0, 0.9, { yum: 2 }); yuvaOn(c, 0, 0, 0.9); c.restore(); }
    else if (n === 2) { bal(-0.3 * r, 0.53 * r, { heat: 0, t: 0, ic: one }); c.save(); c.translate(0.5 * r, 0.6 * r); c.scale(r / 130, r / 130); balik(c, 0, 0, 0.8, -0.35, 0); c.restore(); c.strokeStyle = '#7fcdf0'; c.lineWidth = r * 0.06; c.beginPath(); c.moveTo(0.2 * r, 0.82 * r); c.quadraticCurveTo(0.5 * r, 0.72 * r, 0.85 * r, 0.82 * r); c.stroke(); }
    else if (n === 3) { bal(-0.3 * r, 0.53 * r, { heat: 1, t: 0.4, ic: one }); c.save(); c.translate(0.52 * r, 0.5 * r); c.scale(r / 110, r / 110); torba(c, 0, 0, 0.8, 0.2); c.restore(); }
    else if (n === 4) { bal(0, 0.28 * r, { s: 0.9, heat: 1, t: 0.3, pal: BAL2, fener: true, ic: function (g) { leylek(g, 0, -16, 0.5, { t: 0, yavru: true }); } }); c.save(); c.translate(0, 0.86 * r); c.scale(r / 130, r / 130); atesSepeti(c, 0, 0, 0.8, 0.3, true); c.restore(); }
    else { bal(-0.15 * r, 0.53 * r, { heat: 1, t: 0.4, ic: function (g) { leylek(g, -20, -16, 0.58, { t: 0 }); leylek(g, 26, -16, 0.46, { t: 0, yavru: true }); } }); c.save(); c.translate(0.6 * r, -0.35 * r); kalp(c, 0, 0, r / 80); c.restore(); }
    c.restore();
  }

  /* ------------------------------------------------------------ ADA */
  function bol(no, ad, yer, ipS) {
    return { adNo: no, ad: ad, ikon: function (c, r) { try { bolumIkon(c, r, no); } catch (e) { hata('ikon', e); } },
      sesler: { giris: 'balon' + no + '_giris', ogret: 'balon' + no + '_ogret', ipucu: 'balon' + no + '_ipucu', bitis: 'balon' + no + '_bitis' },
      yerGoster: yer, ipucuSonra: ipS, dikeyOdak: { x0: 380, x1: 1540 } };
  }
  var ADA = {
    id: 'balon', sira: 18, ad: 'Balon Vadisi', renk: '#ff8a5c',
    ikon: function (ctx, r) {
      try {
        ctx.save(); ctx.lineJoin = 'round';
        var g = ctx.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#9fd8f5'); g.addColorStop(0.6, '#ffe6d2'); g.addColorStop(1, '#ffd0b4');
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = g; ctx.fill();
        ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r - 1, 0, TAU); ctx.clip();
        ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.arc(-r * 0.5, -r * 0.45, r * 0.2, 0, TAU); ctx.fill();
        ctx.fillStyle = '#d9cffb'; ctx.beginPath(); ctx.ellipse(r * 0.3, r * 0.62, r * 0.95, r * 0.4, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#bfeccf'; ctx.beginPath(); ctx.ellipse(-r * 0.4, r * 0.85, r * 1.1, r * 0.4, 0, 0, TAU); ctx.fill();
        ctx.translate(r * 0.02, r * 0.3); var k = r / 330; ctx.scale(k, k); balonCiz(ctx, 0, 0, { heat: 1, t: 0.5, ic: null });
        ctx.restore(); ctx.restore();
      } catch (e) { hata('ada ikon', e); }
    },
    arkaPlan: function (ctx, W, H, K, t) { try { arkaCiz(ctx, W, H, K, t); } catch (e) { hata('arkaPlan', e); } },
    bolumler: [bol(1, 'Isıt ve yüksel', true, 1), bol(2, 'Isıtıcıyı kapat', true, 1), bol(3, 'Kum torbası', false, 2), bol(4, 'Ateşi altına koy', false, 2), bol(5, 'Büyük yolculuk', false, 2)],

    baslat: function (n, O) {
      var cf = SEV[n] || SEV[1], d;
      d = {
        n: n, cf: cf, t: 0, faz: 'kur', bx: cf.bx, fener: !!cf.fener, floor: cf.zemin || YG, by: 0, vy: 0, on: !!cf.on, heat: cf.on ? 1 : 0, agir: 0, gorev: 1,
        bags: [], pots: [], el: null, tp: {}, hn: null, hd: null, kz: null, kazVer: false, sev: false, otoOn: false, otoW: 0, yanlisT: 0, ses: 0, yt: 0,
        sk: { x: 0, y: 0, s: 0.6, yon: n === 4 ? -1 : 1, pose: 'bekle', mod: 'sepet', yavru: n === 4, dz: 0 },
        yv: { x: 0, y: 0, s: 0.6, yon: 1, pose: 'bekle', mod: 'yuva', yavru: true, dz: 0 },
        dost: { x: 0, y: 0, s: 0.8, yon: -1, pose: 'bekle', mod: 'yer', yavru: false, dz: 0 }
      };
      d.by = cf.tavan ? TOP : (cf.zemin || YG);
      if (cf.torba) for (var i = 0; i < cf.torba; i++) d.bags.push({ hal: 'asili', x: 0, y: 0, vy: 0, vx: 0, rot: 0, yer: 0 });
      d.dost.x = n === 3 ? 1330 : n === 4 ? 690 : n === 5 ? 1425 : 0; d.dost.y = n === 3 ? 510 : n === 4 ? 505 : n === 5 ? 727 : 0;
      d.dost.yon = n === 4 ? 1 : -1; d.dost.s = n === 5 ? 0.78 : 0.8;
      try {
        if (n === 4) O.tepsi([{ tip: 'bl_ates', adet: cf.tepsi, ikon: atesIkon }]); else O.tepsi([]);
        O.calistirVar(false);
        hedefKur(d); ipucuVer(d, O);
      } catch (e) { hata('baslat', e); }
      try { global.ADA_BALON.son = d; } catch (e) {}
      return d;
    },

    guncelle: function (d, dt, O) {
      try {
        d.t += dt;
        var n = d.n, i, h = d.hd, hd2 = Math.min(dt, 0.1);
        elGuncelle(d, dt, O);
        if (h) { h.bt += hd2; h.kt = d.sev ? h.kt + hd2 : 0; }
        // ısı
        var hh = d.on ? 1 : 0; d.heat += cl(hh - d.heat, -1.6 * dt, 1.6 * dt);
        // balon fiziği: hedef yükseklik (sıcak: tavan / soğuk: zemin), yumuşak ivme
        var tgt = d.on ? capY(d) : d.floor, dist = tgt - d.by, f, vw;
        if (d.faz === 'yukle' || d.faz === 'kur' || d.faz === 'kazan') {
          if (dist < 0) { f = es((d.heat - 0.25) / 0.5); vw = cl(dist * 1.3, -82, 0) * f; }
          else { f = es((0.85 - d.heat) / 0.5); vw = cl(dist * 1.3, 0, 62) * f; if (!d.on && d.heat > 0.85) vw = 0; }
          d.vy += cl(vw - d.vy, -95 * dt, 95 * dt);
          d.by += d.vy * dt;
          if (Math.abs(dist) < 0.8 && Math.abs(d.vy) < 4) { d.by = tgt; d.vy = 0; }
          if (d.by > d.floor) { d.by = d.floor; if (d.vy > 0) d.vy = 0; }
          if (d.by < 400) { d.by = 400; if (d.vy < 0) d.vy = 0; }
          d.ses -= dt; if (Math.abs(d.vy) > 25 && d.ses <= 0) { d.ses = 1.3; ses(O, 'balon', 0.22); }
        }
        // ağırlık: yavru sepette ise balon biraz çöker
        if (n === 5) { var ag = d.gorev === 2 ? 16 : 0; d.agir += (ag - d.agir) * Math.min(1, dt * 3); }
        // torbalar
        for (i = 0; i < d.bags.length; i++) {
          var b = d.bags[i];
          if (b.hal === 'dus') {
            b.vy += 1500 * dt; b.y += b.vy * dt; b.x += b.vx * dt; b.vx *= 0.99; b.rot += (i ? 1 : -1) * 3 * dt;
            if (b.y >= GY - 26) { b.y = GY - 26; b.hal = 'yer'; b.yer = 0; ses(O, 'tok', 0.6); ef(O, 'toz', b.x, GY - 6, { adet: 7 }); }
          } else if (b.hal === 'yer') b.yer += dt;
        }
        // yuva/kazanma
        if (d.faz === 'kur') {
          var ust = d.on && Math.abs(d.by - capY(d)) < 9 && Math.abs(d.vy) < 12 && Math.abs(capY(d) - topY(d) - d.agir) < 1;
          if ((n === 1 || n === 3 || n === 4) && ust) kazanBasla(d, O);
          else if (n === 5 && d.gorev === 1 && ust) yukBindi(d, O);
          else if (n === 2 && !d.on && d.by >= d.floor - 1.5 && d.heat < 0.2) kazanBasla(d, O);
          else if (n === 5 && d.gorev === 2 && !d.on && d.by >= d.floor - 1.5 && d.heat < 0.2) kazanBasla(d, O);
          // fener: ateş sepeti
          if (n === 4) {
            var anyOk = false;
            for (i = 0; i < d.pots.length; i++) {
              var p = d.pots[i]; p.t += dt; p.ok = Math.abs(p.x - d.bx) < 130;
              if (p.ok) { anyOk = true; if (p.t > 1.1) d.on = true; }
            }
            if (!anyOk && d.pots.length) { d.yanlisT += dt; if (d.yanlisT > 3.6 && !d.on) { d.yanlisT = 0; try { O.feza('dusun'); } catch (e) {} O.hoppala(); } } else d.yanlisT = 0;
          }
          // oto
          if (d.otoOn) { d.otoW -= dt; if (d.otoW <= 0) otoAdim(d, O); }
        } else if (d.faz === 'yukle') {
          d.yt += dt; varlikG(d.yv, dt);
          if (d.yt > 0.9 && d.yv.mod === 'yer') { d.yv.mod = 'sepet'; d.yv.pose = 'bekle'; ses(O, 'tik', 0.4); ef(O, 'pirilti', d.bx, d.by - 80, { adet: 6 }); ef(O, 'kalp', d.bx + 40, d.by - 150, {}); }
          if (d.yt > 1.3) { d.faz = 'kur'; d.agirOk = true; if (d.hd) { d.hd.kind = 'ev'; d.hd.tx = 1310; d.hd.ty = 700; d.hd.bx = 1170; d.hd.by = 300; d.hd.mx = 1440; d.hd.my = 250; d.hd.bt = 0; d.hd.re = false; } }
        } else if (d.faz === 'kazan') kazanTik(d, O, dt);
      } catch (e) { hata('guncelle', e); }
    },

    ciz: function (d, c, O) {
      c.save(); c.translate(0, DY);
      try {
        var t = d.t, n = d.n, cf = d.cf, i, bob = (d.faz === 'kazan' && n === 2) ? 0 : Math.sin(t * 1.3) * 2.6;
        var yb = d.by + bob, ok = sepetYer(d), sk = d.sk, kt = d.kz ? d.kz.t : 0;
        // hedef parıltısı (girişte)
        if (d.hd && d.hd.bt < 2.6 && d.hd.kt === 0) {
          var a = 0.55 * Math.sin(Math.PI * d.hd.bt / 2.6), r0 = d.hd.gr * (0.9 + 0.12 * Math.sin(Math.PI * d.hd.bt / 2.6));
          var gl = c.createRadialGradient(d.hd.gx, d.hd.gy, r0 * 0.15, d.hd.gx, d.hd.gy, r0); gl.addColorStop(0, 'rgba(255,236,130,' + a + ')'); gl.addColorStop(1, 'rgba(255,236,130,0)');
          c.fillStyle = gl; c.beginPath(); c.arc(d.hd.gx, d.hd.gy, r0, 0, TAU); c.fill();
        }
        // zemin parçaları
        if (n !== 2) {   // kalkış alanı
          c.save(); c.lineJoin = 'round'; c.fillStyle = '#fff7e6'; c.strokeStyle = KON; c.lineWidth = 4.5; c.beginPath(); c.ellipse(d.bx, GY + 12, 150, 26, 0, 0, TAU); c.fill(); c.stroke();
          c.strokeStyle = '#ff8a5c'; c.lineWidth = 6; c.beginPath(); c.ellipse(d.bx, GY + 12, 112, 17, 0, 0, TAU); c.stroke(); c.restore();
        }
        // hedefler
        var yn = (n === 1) ? { x: 1300, y: 510 } : null;
        if (n === 1 || n === 5) {
          bulutAda(c, 1090, 1510, n === 5 ? 462 : 510, t);
          if (n === 1) {
            yuvaArka(c, 1300, 510, 1.15, { yum: 2, t: t, sal: (kt > 1.5 && kt < 2.6) ? 1 : 0, kirik: es((kt - 1.9) / 0.5), cik: es((kt - 2.6) / 0.5) });
            if (sk.mod !== 'sepet' && !sk.hop) leylek(c, 1294, 498 + (sk.dz || 0), sk.s, { t: t, yon: 1, pose: sk.pose });
            yuvaOn(c, 1300, 510, 1.15);
          } else {
            yuvaArka(c, 1300, 462, 1.15, { yum: 0, t: t });
            if (d.yv.mod === 'yuva') leylek(c, 1300, 452, 0.74, { t: t, yon: -1, yavru: true, pose: 'bekle', selam: d.gorev === 1 && Math.sin(t * 0.8) > 0.6 });
            yuvaOn(c, 1300, 462, 1.15);
            samanBalya(c, 1335, GY, 64); yuvaArka(c, 1335, 735, 1.5, { yum: 0, t: t });
            leylek(c, d.dost.x, d.dost.y + (d.dost.dz || 0), d.dost.s, { t: t, yon: -1, pose: d.dost.pose, selam: d.gorev === 2 && d.faz !== 'kazan' });
            if (d.faz === 'kazan' && sk.mod === 'yer') leylek(c, sk.x, sk.y + (sk.dz || 0), sk.s, { t: t, yon: 1, pose: sk.pose });
            if (d.faz === 'kazan' && d.yv.mod === 'yer') leylek(c, d.yv.x, d.yv.y + (d.yv.dz || 0), d.yv.s, { t: t, yon: 1, yavru: true, pose: d.yv.pose });
            yuvaOn(c, 1335, 735, 1.5);
          }
        } else if (n === 2) {
          cimTepe(c, 760, 1300, 650, 190);
          gol(c, 1075, 1275, 650, t);
          // zıplayan balık
          var bf = null;
          if (d.faz === 'kazan') {
            if (kt >= 1.4 && kt < 2.15) { var u = (kt - 1.4) / 0.75, bk = gagaYeri({ x: 1030, y: 650, s: 0.85, yon: 1, yavru: false }); bf = { x: 1185 + (bk.x - 1185) * u, y: 650 + (bk.y - 650) * u - Math.sin(Math.PI * u) * 90, rot: -0.9 + u * 1.9, yon: -1 }; }
            else if (kt >= 3.0 && kt < 3.7) { var u2 = (kt - 3.0) / 0.7; bf = { x: 1215 + u2 * 14, y: 650 - Math.sin(Math.PI * u2) * 120, rot: -0.8 + u2 * 1.6, yon: -1 }; }
          } else { var ub = ((t * 0.18) % 1); if (ub < 0.16) { var u3 = ub / 0.16; bf = { x: 1150 + u3 * 40, y: 650 - Math.sin(Math.PI * u3) * 70, rot: -0.7 + u3 * 1.4, yon: -1 }; } }
          if (bf) balik(c, bf.x, bf.y, 0.78, bf.rot * (bf.yon || 1), t * 1.5, bf.yon);
          d.balikYer = bf;
        } else if (n === 3) {
          cimTepe(c, 1110, 1480, 510, 330);
          bayrak(c, 1440, 510, t);
          leylek(c, d.dost.x, d.dost.y + (d.dost.dz || 0), d.dost.s, { t: t, yon: -1, pose: d.dost.pose, selam: d.faz !== 'kazan' });
          if (sk.mod !== 'sepet' && !sk.hop) leylek(c, sk.x, sk.y + (sk.dz || 0), sk.s, { t: t, yon: 1, pose: sk.pose });
        } else if (n === 4) {
          bulutAda(c, 560, 920, 505, t);
          yuvaArka(c, 700, 505, 1.1, { yum: 0, t: t });
          leylek(c, d.dost.x, d.dost.y + (d.dost.dz || 0), d.dost.s, { t: t, yon: 1, pose: d.dost.pose, selam: d.faz !== 'kazan' });
          yuvaOn(c, 700, 505, 1.1);
          if (sk.mod !== 'sepet' && !sk.hop) leylek(c, sk.x, sk.y + (sk.dz || 0), sk.s, { t: t, yon: sk.x > 760 ? -1 : 1, pose: sk.pose, yavru: true });
        }
        // gölge
        var yg = (n === 2 ? 650 : GY) + 8, ya = cl((d.floor - d.by) / 330, 0, 1), sh = 120 - ya * 26;
        c.fillStyle = 'rgba(40,70,110,' + (0.2 - ya * 0.1).toFixed(3) + ')'; c.beginPath(); c.ellipse(d.bx, yg, sh * (d.fener ? 0.75 : 1), 15, 0, 0, TAU); c.fill();
        // fener tabanı
        if (d.fener) {
          c.save(); c.lineJoin = 'round'; c.strokeStyle = KON; c.lineWidth = 4; c.fillStyle = '#d8c8ff';
          c.beginPath(); c.moveTo(d.bx - 40, 794); c.lineTo(d.bx - 74, GY + 4); c.lineTo(d.bx - 48, GY + 4); c.lineTo(d.bx - 20, 800); c.closePath(); c.fill(); c.stroke();
          c.beginPath(); c.moveTo(d.bx + 40, 794); c.lineTo(d.bx + 74, GY + 4); c.lineTo(d.bx + 48, GY + 4); c.lineTo(d.bx + 20, 800); c.closePath(); c.fill(); c.stroke();
          c.fillStyle = '#b9a6ff'; yuv(c, d.bx - 62, 786, 124, 16, 8); c.fill(); c.stroke(); c.restore();
        }
        // ateş sepeti + sıcak hava dalgası
        if (n === 4) {
          for (i = 0; i < d.pots.length; i++) {
            var p = d.pots[i], tl = (d.heat > 0.01 && p.ok) ? 1 : 1, front = Math.min(p.t * 520, 900), mouth = yb - 186 * 0.78 * 0.9;
            var ytop = GY - 88 - front; if (p.ok) ytop = Math.max(ytop, 60);
            isiDalga(c, p.x, GY - 76, Math.max(ytop, 30), t, 120, 1);
            atesSepeti(c, p.x, GY + 2, 1.1, t, true);
          }
        }
        // sepetteki leylek(ler)
        var ic = function (g) {
          if (sk.mod === 'sepet') {
            if (n === 4) leylek(g, 0, -14, 0.56, { t: t, yon: -1, yavru: true, pose: d.faz === 'kur' && (d.heat > 0.5 && d.on) ? 'bekle' : 'dusun' });
            else if (n === 5 && d.yv.mod === 'sepet') leylek(g, -22, -14, 0.58, { t: t, yon: 1, pose: d.faz === 'kur' ? 'bekle' : sk.pose, dusun: false });
            else leylek(g, 16, -14, 0.6, { t: t, yon: 1, pose: tz(d, 'sk') ? 'sevin' : (d.faz === 'kur' && ((n === 1 && !d.on && d.heat < 0.1) || ((n === 3 || n === 5) && asili(d) > 0 && d.heat > 0.5)) ? 'dusun' : 'bekle') });
          }
          if (n === 5 && d.yv.mod === 'sepet') leylek(g, 28, -14, 0.5, { t: t, yon: 1, yavru: true, pose: 'bekle', selam: true });
        };
        var zip = tz(d, 'sk') ? -Math.abs(Math.sin((d.t - d.tp.sk) * 10)) * 6 : 0;
        balonCiz(c, d.bx, yb + zip, { s: d.fener ? 0.78 : 1, heat: d.heat, t: t, pal: d.fener ? BAL2 : BAL1, fener: d.fener, ic: ic });
        // torbalar
        for (i = 0; i < d.bags.length; i++) {
          var bg = d.bags[i], bp = bagYer(d, i, yb);
          if (bg.hal === 'asili') {
            c.strokeStyle = KON; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(d.bx + (i ? 48 : -48), yb - 10); c.quadraticCurveTo(bp.x + (i ? -6 : 6), bp.y - 40, bp.x, bp.y - 34); c.stroke();
            torba(c, bp.x, bp.y, 1, Math.sin(t * 1.7 + i * 2) * 0.07 - d.vy * 0.0015);
          } else if (bg.hal === 'dus') torba(c, bg.x, bg.y, 1, bg.rot);
          else { var sq = 1 - 0.14 * Math.max(0, 1 - bg.yer * 4); c.save(); c.translate(bg.x, GY - 4); c.scale(1 + (1 - sq), sq); torba(c, 0, -22, 1, bg.rot * 0.2); c.restore(); }
        }
        // havadaki leylekler (zıplayan / inen)
        if (sk.mod === 'hava' && sk.hop) leylek(c, sk.x, sk.y, sk.s, { t: t, yon: n === 4 ? -1 : 1, pose: 'hop', yavru: n === 4 });
        if (n === 2 && sk.mod !== 'sepet' && !sk.hop) leylek(c, sk.x, sk.y + (sk.dz || 0), sk.s, { t: t, yon: 1, pose: sk.pose, tut: (kt >= 2.15 && kt < 3.2) ? function (g, tx, ty) { balik(g, tx - 6, ty + 2, 0.5, 0.3 + Math.sin(t * 20) * 0.2, t, 1); } : null, gaga: (kt >= 1.4 && kt < 2.15) ? 0.9 : null });
        if (n === 5 && d.yv.mod === 'hava' && d.yv.hop) leylek(c, d.yv.x, d.yv.y, d.yv.s, { t: t, yon: 1, pose: 'hop', yavru: true });
        if (n === 5 && d.faz === 'kazan') { if (sk.mod === 'hava' && sk.hop) leylek(c, sk.x, sk.y, sk.s, { t: t, yon: 1, pose: 'hop' }); if (d.yv.mod === 'yer' || d.yv.hop) {} }
        if (n === 5 && d.faz === 'yukle' && d.yv.hop) { /* üstte çizildi */ }
        // ısıtıcı düğmesi
        if (cf.btn) dugmeCiz(c, d, t);
        // sürüklenen ateş sepeti
        if (d.el) { c.save(); c.shadowColor = 'rgba(0,0,0,0.25)'; c.shadowBlur = 12; c.shadowOffsetY = 8; atesSepeti(c, d.el.x, d.el.y + 40, 1.4, t, true); c.restore(); if (d.el.y + DY < 940) { c.save(); c.strokeStyle = 'rgba(255,236,130,0.55)'; c.lineWidth = 6; c.setLineDash([14, 12]); c.beginPath(); c.moveTo(d.bx - 130, GY + 30); c.lineTo(d.bx + 130, GY + 30); c.stroke(); c.restore(); } }
        // düşünce balonu
        if (d.hd) {
          var b = balonDurum(d.hd), ic2 = miniCiz(d.hd.kind, t);
          if (d.hd.kt > 0) {
            var uu = d.hd.kt, al = Math.max(0, 1 - uu * 4); dusCiz(c, b.x, b.y, b.s, d.hd.tx, d.hd.ty, t, al, ic2);
          } else dusCiz(c, b.x, b.y, b.s, d.hd.tx, d.hd.ty, t, 1, ic2);
        }
      } catch (e) { hata('ciz', e); }
      c.restore();
    },

    dokun: function (d, tur, x, y, O) {
      try {
        var yr = y; y = y - DY;   // yerel koordinat
        if (tur === 'bas' || tur === 'surukle') elDurdur(d, O);
        if (tur === 'bas') {
          if (minikTikla(d, O, x, y)) return;
          if (d.faz !== 'kur') return;
          var i, n = d.n, cf = d.cf;
          if (n === 4) {   // yerleşmiş ateş sepetini geri al
            for (i = 0; i < d.pots.length; i++) if (Math.abs(x - d.pots[i].x) < 70 && y > GY - 150) { d.pots.splice(i, 1); d.el = { x: x, y: y }; ses(O, 'al', 0.6); return; }
          }
          for (i = 0; i < d.bags.length; i++) { var bp = bagYer(d, i, d.by); if (d.bags[i].hal === 'asili' && Math.hypot(x - bp.x, y - bp.y) < 85) { torbaAt(d, O, i); return; } }
          if (cf.btn && Math.hypot(x - BTN.x, y - BTN.y) < 100) { isitici(d, O); return; }
          if (n !== 4 && Math.abs(x - d.bx) < 135 && y > d.by - 400 && y < d.by + 40) { isitici(d, O); return; }
          if (Math.abs(x - d.bx) < 135 && y > d.by - 400 && y < d.by + 40) { d.tp.sk = d.t; ses(O, 'cik', 0.6); ef(O, 'kalp', d.bx + 10, d.by - 120, {}); return; }
        } else if (tur === 'surukle') { if (d.el) { d.el.x = x; d.el.y = y; } }
        else if (tur === 'birak') {
          if (d.el) {
            var el = d.el; d.el = null;
            if (d.faz !== 'kur' || yr > 950) { try { O.tepsiArtir('bl_ates'); } catch (e) {} ses(O, 'tik', 0.4); }
            else potKoy(d, O, x);
          }
        }
      } catch (e) { hata('dokun', e); }
    },

    tepsidenAl: function (d, tip, x, y, O) {
      try {
        if (d.faz !== 'kur' || d.n !== 4) { try { O.tepsiArtir(tip); } catch (e) {} return; }
        elDurdur(d, O);
        d.el = { x: x, y: y - DY };
        try { O.tepsiAzalt(tip); } catch (e) {}
        ses(O, 'al', 0.6);
      } catch (e) { hata('tepsidenAl', e); }
    },

    calistir: function () {},

    sifirla: function (d, O) {
      try {
        elDurdur(d, O);
        if (d.hn) { d.hn.ph = 0; d.hn.idle = 0; d.hn.ilk = false; }
        if (d.n === 4) {
          d.pots.forEach(function () { try { O.tepsiArtir('bl_ates'); } catch (e) {} });
          d.pots = []; d.el = null; d.yanlisT = 0;
        }
        if (d.hd) { d.hd.bt = 0; d.hd.re = false; }
        ipucuVer(d, O);
      } catch (e) { hata('sifirla', e); }
    },

    oto: function (d, O) { d.otoOn = true; d.otoW = 0.7; },

    ipucu: function (d, O) { try { elBaslat(d, O); } catch (e) { hata('ipucu', e); } },

    temizle: function () {}
  };
  function tz(d, id) { var t0 = d.tp[id]; if (t0 == null) return 0; var u = d.t - t0; return u > 0.6 ? 0 : 1; }
  function otoAdim(d, O) {
    var m = sonrakiHamle(d);
    if (!m) { d.otoW = 0.3; return; }
    if (m.k === 'dugme') { isitici(d, O); d.otoW = 1.2; }
    else if (m.k === 'torba') { torbaAt(d, O, m.i); d.otoW = 1.4; }
    else if (m.k === 'tepsi') { try { O.tepsiAzalt('bl_ates'); } catch (e) {} potKoy(d, O, m.x); d.otoW = 1.0; }
  }
  global.ADA_BALON = { leylek: leylek, yuvaArka: yuvaArka, yuvaOn: yuvaOn, balonCiz: balonCiz, torba: torba, balik: balik, atesSepeti: atesSepeti, cimTepe: cimTepe, bulutAda: bulutAda, samanBalya: samanBalya, gol: gol, kalp: kalp };   // yalnız hata ayıklama
  global.ADALAR = global.ADALAR || [];
  global.ADALAR.push(ADA);
})(window);
