/* Feza'nın Keşif Treni — Top Pisti (sira 19, bölüm 91–95). Sözleşme: SPEC.md §3 + PLAN100.md
   Kural: ÇARPIŞMA. Ağır top hafif topu uzağa iter; hafif top ağırı az kıpırdatır; hızlı gelen daha uzağa iter; sıra toplarda hareket öbür uca geçer.
   91 Ağır iter (küçük/büyük top: hedef topu zürafanın halısına ulaştır)   92 Hafif az kıpırdatır (büyük topu halıya yaklaştır)
   93 Yüksekten hızlı (kaydıraktan hangi yükseklik)   94 Sallanan toplar (soldan çek, sağdaki zili çaldır)
   95 Ağır + doğru yükseklik (iki karar, 1–2 hamle).
   Fizik: kendi basit, BELİRLİ (rastgelesiz) tek boyutlu çarpışma benzetimi (sabit 1/120 sn adım × 8 alt adım, esnek çarpışma, yuvarlanma sürtünmesi);
   Matter gövdesi kullanılmaz → tünelleme yok, her çalıştırmada aynı sonuç. */
(function (global) {
  'use strict';
  var KON = '#2b4a6b', TAU = Math.PI * 2;
  var LY = 800, LX0 = 380, PIL = 1420, ALT = 8;      // pist yüzeyi, sol uç, sağ yastık yüzü, alt adım
  var GX = 1446, GY = LY + 58, GS = 1.0;            // zürafanın yeri (ayak) ve ölçeği (dikeyde sağ kenarda kırpılmasın: kuyruk ≤ 1590)
  var YO4 = 90;                                      // 94. bölümde (tepsi yok) tüm oyun alanı bu kadar aşağı iner: alt yarı boş kalmaz
  var EYO = 0;                                       // şu anki bölümün sahne kaydırması (efekt/ipucu konumları için)
  var LAUN = 520;                                    // atıcıdaki top merkezi

  function hata(k, e) { try { global.MF && MF.hata('carpisma ' + k, e); } catch (x) {} }
  function ef(O, tur, x, y, o) { try { O.efekt(tur, x, y + EYO, o || {}); } catch (e) {} }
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
  function karC(a, b, u) { var A = rgb(a), B = rgb(b); return 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * u) + ',' + Math.round(A[1] + (B[1] - A[1]) * u) + ',' + Math.round(A[2] + (B[2] - A[2]) * u) + ')'; }
  function acikC(c, u) { return karC(c, '#ffffff', u); }
  function koyuC(c, u) { return karC(c, '#2b2a6b', u); }

  /* ------------------------------------------------------------ toplar ve bölüm tablosu */
  var TOP = {
    kucuk: { r: 48, m: 1, c: '#ffd45c', s: '#ff8a7a' },
    orta: { r: 68, m: 2, c: '#ff8a7a', s: '#fff3c4' },
    buyuk: { r: 88, m: 4, c: '#8c6cf0', s: '#ffd45c' },
    hedef: { c: '#7fd8b4', s: '#4fb98f' }
  };
  var SLOT = [500, 630, 755];   // kaydırak üstündeki üç duraklama yeri (x)
  var RMP = { rx0: 420, rx1: 900, H: 270 };
  RMP.y = function (x) { if (x <= RMP.rx0) return LY - RMP.H; if (x >= RMP.rx1) return LY; var u = (x - RMP.rx0) / (RMP.rx1 - RMP.rx0); return LY - RMP.H * (1 - u) * (1 - u); };
  RMP.m = function (x) { if (x <= RMP.rx0 || x >= RMP.rx1) return 0; var u = (x - RMP.rx0) / (RMP.rx1 - RMP.rx0); return 2 * RMP.H * (1 - u) / (RMP.rx1 - RMP.rx0); };
  function yc(x, r) { var m = RMP.m(x); return RMP.y(x) - r * Math.sqrt(1 + m * m); }      // topun merkezi (kaydırakta)

  // tur: 'atis' (yaylı atıcı) | 'rampa' (kaydırak) | 'salincak'
  var LV = {
    1: { tur: 'atis', v0: 460, A: 260, tepsi: [['kucuk', 1], ['buyuk', 1]], hedef: { x: 830, r: 48, m: 1 }, hal: [1230, 1385], dogru: { tip: 'buyuk' } },
    2: { tur: 'atis', v0: 700, A: 200, tepsi: [['kucuk', 1], ['buyuk', 1]], hedef: { x: 1000, r: 88, m: 4 }, hal: [1104, 1212], dogru: { tip: 'kucuk' } },
    3: { tur: 'rampa', G: 320, A: 240, tepsi: [['orta', 1]], hedef: { x: 1060, r: 68, m: 2 }, hal: [1250, 1375], dogru: { tip: 'orta', slot: 0 } },
    4: { tur: 'salincak' },
    5: { tur: 'rampa', G: 380, A: 240, tepsi: [['kucuk', 1], ['buyuk', 1]], hedef: { x: 1100, r: 88, m: 4 }, hal: [1204, 1296], dogru: { tip: 'buyuk', slot: 1 } }
  };
  function cfg(n) { return LV[n] || LV[1]; }
  function tipAd(k) { return 'top_' + k; }
  function adTip(ad) { return String(ad).replace(/^top_/, ''); }

  // sallanan toplar (Newton beşiği)
  var CR = { L: 280, r: 46, sp: 92, px0: 660, py: 390, K: 9, C: 0.06, bellT: 24 * Math.PI / 180, max: 50 * Math.PI / 180, ring: 36 };
  function crPos(i, th) { return { x: CR.px0 + i * CR.sp + CR.L * Math.sin(th), y: CR.py + CR.L * Math.cos(th) }; }
  (function () { var p = crPos(4, CR.bellT), q = CR.r + CR.ring - 8; CR.bx = p.x + Math.cos(CR.bellT) * q; CR.by = p.y - Math.sin(CR.bellT) * q; })();
  var CRC = ['#ff8a7a', '#ffd45c', '#7fd8b4', '#7cc6ee', '#b9a6ff'];

  /* ------------------------------------------------------------ top çizimi */
  function yuzCiz(c, r, mod, t) {   // 0 normal, 1 şaşkın, 2 mutlu, 3 üzgün
    var ex = r * 0.3, ey = -r * 0.12, er = r * 0.27, i, s;
    c.lineWidth = Math.max(2, r * 0.06); c.strokeStyle = KON;
    for (i = -1; i <= 1; i += 2) {
      s = i;
      if (mod === 2) { c.beginPath(); c.arc(s * ex, ey + er * 0.2, er * 0.62, Math.PI * 1.1, Math.PI * 1.9); c.lineWidth = Math.max(2.6, r * 0.08); c.stroke(); c.lineWidth = Math.max(2, r * 0.06); }
      else {
        c.fillStyle = '#fff'; c.beginPath(); c.arc(s * ex, ey, er * (mod === 1 ? 1.12 : 1), 0, TAU); c.fill(); c.stroke();
        c.fillStyle = KON; c.beginPath(); c.arc(s * ex + er * 0.18, ey + er * (mod === 3 ? 0.3 : 0.08), er * (mod === 1 ? 0.38 : 0.5), 0, TAU); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(s * ex + er * 0.34, ey - er * 0.18, er * 0.16, 0, TAU); c.fill();
      }
    }
    c.fillStyle = 'rgba(255,120,150,0.5)'; c.beginPath(); c.ellipse(-r * 0.52, r * 0.22, r * 0.13, r * 0.08, 0, 0, TAU); c.ellipse(r * 0.52, r * 0.22, r * 0.13, r * 0.08, 0, 0, TAU); c.fill();
    c.strokeStyle = KON; c.lineWidth = Math.max(2.2, r * 0.07); c.beginPath();
    if (mod === 1) { c.fillStyle = '#ff8a7a'; c.ellipse(0, r * 0.42, r * 0.1, r * 0.13, 0, 0, TAU); c.fill(); c.stroke(); }
    else if (mod === 2) { c.fillStyle = '#ff8a7a'; c.arc(0, r * 0.26, r * 0.2, 0, Math.PI); c.closePath(); c.fill(); c.stroke(); }
    else if (mod === 3) c.arc(0, r * 0.5, r * 0.15, Math.PI * 1.15, Math.PI * 1.85);
    else c.arc(0, r * 0.3, r * 0.16, 0.25, Math.PI - 0.25);
    if (mod !== 1 && mod !== 2) c.stroke();
  }
  function topCiz(c, tip, x, y, r, rot, o) {   // (x,y) top merkezi
    o = o || {};
    var T = TOP[tip] || TOP.hedef, sq = o.sq || 0, i;
    c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineCap = 'round';
    if (sq > 0) { c.translate(0, r); c.scale(1 + 0.2 * sq, 1 - 0.2 * sq); c.translate(0, -r); }
    if (o.a != null) c.globalAlpha = o.a;
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = T.c; c.fill();
    c.save(); c.beginPath(); c.arc(0, 0, r - 1, 0, TAU); c.clip(); c.rotate(rot || 0);
    if (tip === 'hedef') {
      c.fillStyle = T.s; for (i = 0; i < 4; i++) { var a = i * 1.57 + 0.5; c.beginPath(); c.arc(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72, r * 0.2, 0, TAU); c.fill(); }
    } else {
      c.fillStyle = T.s; c.fillRect(-r, -r * 0.17, r * 2, r * 0.34);
      if (tip === 'buyuk') { c.fillStyle = 'rgba(255,255,255,0.9)'; c.fillRect(-r, -r * 0.56, r * 2, r * 0.1); c.fillRect(-r, r * 0.46, r * 2, r * 0.1); }
      c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(-r, -r * 0.05, r * 2, r * 0.07);
    }
    c.restore();
    c.fillStyle = 'rgba(40,40,120,0.16)'; c.beginPath(); c.arc(0, 0, r - 1, 0.1, 1.9); c.arc(0, 0, r * 0.62, 1.9, 0.1, true); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.ellipse(-r * 0.36, -r * 0.5, r * 0.26, r * 0.12, -0.7, 0, TAU); c.fill();
    c.lineWidth = Math.max(3.4, r * 0.1); c.strokeStyle = KON; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke();
    if (tip === 'hedef' && !o.yuzsuz) yuzCiz(c, r, o.yuz || 0);
    c.restore();
  }
  function kalpCiz(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = KON; c.fillStyle = '#ff6f8f';
    c.beginPath(); c.moveTo(0, 22); c.bezierCurveTo(-34, -2, -26, -30, -10, -28); c.bezierCurveTo(-3, -27, 0, -20, 0, -16);
    c.bezierCurveTo(0, -20, 3, -27, 10, -28); c.bezierCurveTo(26, -30, 34, -2, 0, 22); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(-12, -16, 6, 3.5, -0.7, 0, TAU); c.fill(); c.restore();
  }
  function tepsiIkon(k) {
    return function (c, r) { var T = TOP[k], s = k === 'kucuk' ? 0.5 : k === 'orta' ? 0.66 : 0.84; topCiz(c, k, 0, 0, r * s * (T.r / T.r), 0.5, {}); };
  }

  /* ------------------------------------------------------------ zürafa */
  function zurafaCiz(c, x, y, s, t, g) {
    // x,y = ayak ortası; g: {lean, up, tilt, hop, agiz, goz, gx, gy, sway, blink, kuyruk}
    var lean = g.lean || 0, up = g.up || 0, tilt = g.tilt || 0, hop = g.hop || 0, sw = g.sway || 0, i;
    c.save(); c.translate(x, y - hop); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = KON; c.lineWidth = 4.2;
    // gölge
    c.fillStyle = 'rgba(40,70,110,0.16)'; c.beginPath(); c.ellipse(0, 6 + hop / s, 112 - hop * 0.3, 14, 0, 0, TAU); c.fill();
    // kuyruk
    var ks = Math.sin(t * 3.2) * 0.25 + (g.kuyruk || 0);
    c.save(); c.translate(90, -150); c.rotate(ks);
    c.lineWidth = 11; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(26, 16, 28, 56); c.stroke();
    c.strokeStyle = '#ffd45c'; c.lineWidth = 5.5; c.stroke(); c.strokeStyle = KON; c.lineWidth = 4.2;
    c.fillStyle = '#b9a6ff'; c.beginPath(); c.arc(28, 64, 13, 0, TAU); c.fill(); c.stroke(); c.restore();
    // uzaktaki bacaklar
    c.fillStyle = '#f2c447';
    yuv(c, -36, -96, 28, 92, 12); c.fill(); c.stroke(); yuv(c, 52, -96, 28, 92, 12); c.fill(); c.stroke();
    c.fillStyle = '#c9b8ff'; yuv(c, -38, -22, 32, 20, 9); c.fill(); c.stroke(); yuv(c, 50, -22, 32, 20, 9); c.fill(); c.stroke();
    // gövde
    c.fillStyle = '#ffd45c'; c.beginPath(); c.ellipse(0, -142, 98, 68, 0, 0, TAU); c.fill(); c.stroke();
    c.save(); c.beginPath(); c.ellipse(0, -142, 96, 66, 0, 0, TAU); c.clip();
    c.fillStyle = '#ffe9a0'; c.beginPath(); c.ellipse(-4, -112, 82, 40, 0, 0, TAU); c.fill();
    c.fillStyle = '#ffab4a'; var SP = [[-50, -176, 20], [8, -190, 17], [58, -160, 22], [-14, -134, 15], [40, -108, 16], [-62, -120, 14]];
    for (i = 0; i < SP.length; i++) { c.beginPath(); c.ellipse(SP[i][0], SP[i][1], SP[i][2], SP[i][2] * 0.82, i * 0.6, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.ellipse(-44, -184, 30, 8, -0.4, 0, TAU); c.fill();
    c.restore();
    c.beginPath(); c.ellipse(0, -142, 98, 68, 0, 0, TAU); c.stroke();
    // yakın bacaklar
    c.fillStyle = '#ffd45c';
    yuv(c, -66, -96, 30, 94, 13); c.fill(); c.stroke(); yuv(c, 26, -96, 30, 94, 13); c.fill(); c.stroke();
    c.fillStyle = '#b9a6ff'; yuv(c, -68, -22, 34, 22, 10); c.fill(); c.stroke(); yuv(c, 24, -22, 34, 22, 10); c.fill(); c.stroke();
    // boyun
    var by = -178, bx = -52, hx = bx + lean + sw, hy = by - 206 - up, cx = (bx + hx) / 2 - 22 + sw * 0.3, cy = (by + hy) / 2;
    c.fillStyle = '#ffd45c'; c.beginPath(); c.moveTo(bx - 38, by + 10); c.quadraticCurveTo(cx - 36, cy, hx - 26, hy + 26); c.lineTo(hx + 26, hy + 26); c.quadraticCurveTo(cx + 36, cy, bx + 38, by + 10); c.closePath(); c.fill(); c.stroke();
    c.save(); c.clip();
    c.fillStyle = '#ffab4a';
    for (i = 0; i < 4; i++) { var u = 0.14 + i * 0.22, px = bx + (hx - bx) * u + (-22 + 0) * Math.sin(u * Math.PI) + sw * 0.3 * Math.sin(u * Math.PI), py = by + (hy - by) * u; c.beginPath(); c.ellipse(px + (i % 2 ? 11 : -11), py, 13 - i, 10 - i * 0.6, i, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.ellipse(cx - 18, cy - 10, 5, 46, 0.1, 0, TAU); c.fill();
    c.restore();
    c.beginPath(); c.moveTo(bx - 38, by + 10); c.quadraticCurveTo(cx - 36, cy, hx - 26, hy + 26); c.moveTo(hx + 26, hy + 26); c.quadraticCurveTo(cx + 36, cy, bx + 38, by + 10); c.stroke();
    // baş
    c.save(); c.translate(hx, hy); c.rotate(tilt);
    // boynuzcuklar
    c.fillStyle = '#ffd45c';
    for (i = -1; i <= 1; i += 2) { c.lineWidth = 9; c.beginPath(); c.moveTo(i * 20, -34); c.lineTo(i * 26, -64); c.stroke(); c.strokeStyle = '#ffd45c'; c.lineWidth = 4.4; c.stroke(); c.strokeStyle = KON; c.lineWidth = 4.2; c.fillStyle = '#b9a6ff'; c.beginPath(); c.arc(i * 26, -68, 10, 0, TAU); c.fill(); c.stroke(); }
    // kulaklar
    c.fillStyle = '#ffd45c'; c.beginPath(); c.ellipse(-62, -8, 22, 12, -0.5, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.ellipse(62, -8, 22, 12, 0.5, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#ffb3c6'; c.beginPath(); c.ellipse(-62, -8, 12, 6, -0.5, 0, TAU); c.fill(); c.beginPath(); c.ellipse(62, -8, 12, 6, 0.5, 0, TAU); c.fill();
    c.fillStyle = '#ffd45c'; c.beginPath(); c.ellipse(0, 0, 58, 46, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.ellipse(-20, -28, 18, 7, -0.4, 0, TAU); c.fill();
    c.fillStyle = '#ffab4a'; c.beginPath(); c.arc(-34, -22, 7, 0, TAU); c.arc(30, -26, 6, 0, TAU); c.fill();
    // burun bölgesi
    c.fillStyle = '#fff1bd'; c.beginPath(); c.ellipse(0, 20, 34, 22, 0, 0, TAU); c.fill(); c.lineWidth = 3.2; c.stroke();
    c.fillStyle = KON; c.beginPath(); c.ellipse(-11, 14, 3.6, 5, 0, 0, TAU); c.ellipse(11, 14, 3.6, 5, 0, 0, TAU); c.fill();
    // gözler
    var gx = (g.gx || 0) * 4.5, gy = (g.gy || 0) * 3, goz = g.goz || 0, bl = g.blink > 0;
    for (i = -1; i <= 1; i += 2) {
      var ex = i * 24, ey = -10;
      if (goz === 1 || bl) { c.lineWidth = 3.6; c.beginPath(); c.arc(ex, ey + 4, 9, Math.PI * 1.12, Math.PI * 1.88); c.stroke(); }
      else {
        c.fillStyle = '#fff'; c.lineWidth = 3.2; c.beginPath(); c.arc(ex, ey, 13.5, 0, TAU); c.fill(); c.stroke();
        c.fillStyle = KON; c.beginPath(); c.arc(ex + gx, ey + gy + (goz === 2 ? 3 : 0), 7, 0, TAU); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + gx + 2.6, ey + gy - 2.6, 2.4, 0, TAU); c.fill();
        if (goz === 2) { c.strokeStyle = KON; c.lineWidth = 3.4; c.beginPath(); c.moveTo(ex - i * 12, ey - 14 + (i < 0 ? 0 : 0)); c.lineTo(ex + i * 10, ey - 20 + 5 * i * -1); c.stroke(); }
      }
    }
    c.lineWidth = 3.4; c.strokeStyle = KON;
    c.fillStyle = 'rgba(255,120,150,0.5)'; c.beginPath(); c.ellipse(-42, 12, 9, 6, 0, 0, TAU); c.ellipse(42, 12, 9, 6, 0, 0, TAU); c.fill();
    c.beginPath();
    if (g.agiz === 1) { c.fillStyle = '#ff8a7a'; c.arc(0, 28, 11, 0, Math.PI); c.closePath(); c.fill(); c.stroke(); }
    else if (g.agiz === 2) c.arc(0, 40, 8, Math.PI * 1.15, Math.PI * 1.85);
    else c.arc(0, 26, 8, 0.3, Math.PI - 0.3);
    if (g.agiz !== 1) c.stroke();
    c.restore();
    c.restore();
  }
  function zurafaBas(s, g, t) { var hx = -52 + (g.lean || 0) + (g.sway || 0), hy = -178 - 206 - (g.up || 0); return { x: GX + hx * s, y: GY - (g.hop || 0) + hy * s }; }

  /* ------------------------------------------------------------ düşünce balonu */
  var BULUT = [[-40, 4, 28], [-16, -14, 34], [18, -16, 34], [42, 2, 28], [-18, 14, 27], [18, 14, 27], [0, 0, 32]];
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
    if (ic) ic(c, t);
    c.restore();
  }
  function halMini(c, w, y) {   // balon içindeki küçük halı
    c.save(); c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = KON; c.fillStyle = '#ff8a7a'; yuv(c, -w, y, w * 2, 11, 5); c.fill(); c.stroke();
    c.fillStyle = '#ffd45c'; for (var i = -1; i <= 1; i++) c.fillRect(i * w * 0.5 - 5, y + 3, 10, 5);
    c.restore();
  }
  function ziliMini(c, t) {
    c.save(); c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = KON; c.translate(0, -2); c.rotate(Math.sin(t * 5) * 0.14);
    c.fillStyle = '#ffd45c'; c.beginPath(); c.moveTo(-22, 16); c.bezierCurveTo(-22, 6, -16, -4, -14, -14); c.bezierCurveTo(-12, -28, 12, -28, 14, -14); c.bezierCurveTo(16, -4, 22, 6, 22, 16); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ff8a7a'; yuv(c, -25, 12, 50, 10, 5); c.fill(); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 28, 6, 0, TAU); c.fill(); c.stroke();
    c.restore();
    c.save(); c.strokeStyle = KON; c.lineWidth = 3; c.lineCap = 'round';
    for (var i = -1; i <= 1; i += 2) { c.beginPath(); c.arc(i * 34, 0, 12, i < 0 ? Math.PI * 0.7 : -Math.PI * 0.3, i < 0 ? Math.PI * 1.3 : Math.PI * 0.3); c.stroke(); }
    c.restore();
  }
  function minikIcerik(d) {
    return function (c, t) {
      if (d.n === 4) { c.save(); c.translate(-6, 4); ziliMini(c, t); c.restore(); kalpCiz(c, 46, -22, 0.55); return; }
      var h = cfg(d.n).hedef, k = Math.max(12, Math.min(25, h.r * 0.48));
      c.save(); c.translate(-6, 0); halMini(c, 44, 22);
      topCiz(c, 'hedef', 0, 22 - k, k, 0, { yuz: 2 });
      c.restore(); kalpCiz(c, 44, -20, 0.55);
    };
  }
  function balonKur(d) {
    var hd = zurafaBas(GS, { lean: -10 }, 0);
    var h = { tx: hd.x - 20, ty: hd.y + 10 + (d.n === 4 ? YO4 : 0), bx: 1100, by: 270, bs: 1.8, mx: 1255, my: d.n === 4 ? 372 : 450, ms: 0.85, bt: 0, re: false, kt: 0 };
    d.hd = h;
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

  /* ------------------------------------------------------------ arka plan (önbellekli) */
  var onb = { c: null, k: '' }, altDekorSade = false;   // 94: oyun alanı aşağı indiği için pistin hemen altındaki kegleler çizilmez
  function bulutCiz(g, x, y, s) {
    g.fillStyle = 'rgba(255,255,255,0.92)'; g.beginPath(); g.arc(x, y, 44 * s, 0, TAU); g.arc(x + 56 * s, y + 10 * s, 34 * s, 0, TAU); g.arc(x - 54 * s, y + 14 * s, 30 * s, 0, TAU); g.arc(x + 20 * s, y - 24 * s, 34 * s, 0, TAU); g.fill();
  }
  function tepeCiz(g, vx0, vx1, bas, amp, renk, f, a, alt) {
    g.fillStyle = renk; g.beginPath(); g.moveTo(vx0, alt);
    for (var x = vx0; x <= vx1 + 30; x += 30) g.lineTo(x, bas - amp * (0.5 + 0.5 * Math.sin(x / f + a)));
    g.lineTo(vx1 + 30, alt); g.closePath(); g.fill();
  }
  function kegleCiz(g, x, y, s, ton) {   // dekor: kocaman oyuncak kegle
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = KON;
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-18, 0); g.bezierCurveTo(-52, -40, -14, -86, -16, -120); g.bezierCurveTo(-40, -150, 40, -150, 16, -120); g.bezierCurveTo(14, -86, 52, -40, 18, 0); g.closePath(); g.fill(); g.stroke();
    g.save(); g.clip(); g.fillStyle = ton; g.fillRect(-60, -126, 120, 12); g.fillRect(-60, -104, 120, 9); g.restore();
    g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.ellipse(-12, -40, 6, 22, 0.2, 0, TAU); g.fill();
    g.restore();
  }
  function arkaBoya(g, W, H, K) {
    var i, x, r = MF.rnd(1919), vx0 = -K.ox / K.s - 60, vx1 = (W - K.ox) / K.s + 60, vy1 = (H - K.oy) / K.s + 60;
    var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#bfdcff'); gr.addColorStop(0.55, '#ece4ff'); gr.addColorStop(1, '#fff1f6');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.save(); g.setTransform(K.s, 0, 0, K.s, K.ox, K.oy);
    // güneş
    g.fillStyle = 'rgba(255,240,170,0.9)'; g.beginPath(); g.arc(250, 190, 70, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,240,170,0.35)'; g.beginPath(); g.arc(250, 190, 110, 0, TAU); g.fill();
    [[620, 170, 1.0], [1020, 120, 0.8], [1500, 190, 1.0], [-250, 150, 0.9], [1950, 140, 0.8], [820, 300, 0.5]].forEach(function (b) { bulutCiz(g, b[0], b[1], b[2]); });
    if (K.oy / K.s > 140) {   // dikey ekran: bunting'in üstündeki gökyüzü boş kalmasın
      var ty0 = -K.oy / K.s;
      [[300, ty0 + 150, 0.9], [760, ty0 + 90, 1.1], [1240, ty0 + 200, 0.8], [1580, ty0 + 110, 1.0], [520, ty0 + 330, 0.6], [1020, ty0 + 360, 0.7]].forEach(function (b) { bulutCiz(g, b[0], b[1], b[2]); });
    }
    // bayrak ipi
    var cols = ['#ff8a7a', '#ffd45c', '#7fd8b4', '#b9a6ff', '#7cc6ee'], k = 0;
    g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = KON; g.lineWidth = 3;
    for (x = vx0 - 200; x < vx1; x += 420) {
      g.beginPath(); for (i = 0; i <= 16; i++) { var u = i / 16; g.lineTo(x + 420 * u, 60 + 46 * 4 * u * (1 - u)); } g.stroke();
      for (i = 1; i < 10; i++) { var uu = i / 10, px = x + 420 * uu, py = 60 + 46 * 4 * uu * (1 - uu) + 1; g.fillStyle = cols[k++ % 5]; g.lineWidth = 2.6; g.beginPath(); g.moveTo(px - 17, py); g.lineTo(px + 17, py); g.lineTo(px, py + 42); g.closePath(); g.fill(); g.stroke(); }
    }
    tepeCiz(g, vx0, vx1, 650, 110, '#e2d6ff', 200, 0.7, 960);
    kegleCiz(g, 150, 650, 1.5, '#b9a6ff'); kegleCiz(g, 1760, 650, 1.6, '#7fd8b4'); kegleCiz(g, -230, 650, 1.3, '#ffd45c'); kegleCiz(g, 2050, 650, 1.4, '#ff8a7a');
    tepeCiz(g, vx0, vx1, 740, 80, '#d3f2e2', 160, 2.1, 960);
    // dev oyuncak toplar
    [[-110, 730, 62, '#8c6cf0', '#ffd45c'], [-380, 730, 56, '#ff8a7a', '#fff3c4'], [2000, 730, 58, '#ffd45c', '#ff8a7a']].forEach(function (q) {
      g.beginPath(); g.arc(q[0], q[1], q[2], 0, TAU); g.fillStyle = q[3]; g.fill();
      g.save(); g.clip(); g.fillStyle = q[4]; g.fillRect(q[0] - q[2], q[1] - q[2] * 0.18, q[2] * 2, q[2] * 0.36); g.restore();
      g.lineWidth = 4; g.strokeStyle = KON; g.beginPath(); g.arc(q[0], q[1], q[2], 0, TAU); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.ellipse(q[0] - q[2] * 0.36, q[1] - q[2] * 0.5, q[2] * 0.26, q[2] * 0.12, -0.7, 0, TAU); g.fill();
    });
    tepeCiz(g, vx0, vx1, 820, 50, '#bfeccd', 130, 4.0, 960);
    // çim
    var zg = g.createLinearGradient(0, LY + 30, 0, vy1); zg.addColorStop(0, '#d8f5cf'); zg.addColorStop(1, '#b9e8b4');
    g.fillStyle = zg; g.fillRect(vx0, LY + 44, vx1 - vx0, vy1 - LY - 44);
    g.fillStyle = '#ffffff'; g.globalAlpha = 0.5; g.fillRect(vx0, LY + 44, vx1 - vx0, 7); g.globalAlpha = 1;
    // alt çimen dekoru: büyük oyuncak kegleler ve top (dikey ekranda alt boşluğu doldurur)
    if (!altDekorSade) { kegleCiz(g, 760, LY + 250, 1.25, '#7cc6ee'); kegleCiz(g, 880, LY + 262, 1.1, '#ff9fc2'); kegleCiz(g, 1500, LY + 258, 1.3, '#ffd45c'); kegleCiz(g, 1640, LY + 250, 1.15, '#b9a6ff'); }
    (altDekorSade ? [] : [[1160, LY + 215, 50, '#ff8a7a', '#fff3c4'], [420, LY + 232, 44, '#7fd8b4', '#ffd45c']]).forEach(function (q) {
      g.beginPath(); g.arc(q[0], q[1], q[2], 0, TAU); g.fillStyle = q[3]; g.fill();
      g.save(); g.clip(); g.fillStyle = q[4]; g.fillRect(q[0] - q[2], q[1] - q[2] * 0.18, q[2] * 2, q[2] * 0.36); g.restore();
      g.lineWidth = 4; g.strokeStyle = KON; g.beginPath(); g.arc(q[0], q[1], q[2], 0, TAU); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.ellipse(q[0] - q[2] * 0.36, q[1] - q[2] * 0.5, q[2] * 0.26, q[2] * 0.12, -0.7, 0, TAU); g.fill();
    });
    var sp = ['#ff8a7a', '#ffd45c', '#b9a6ff', '#7cc6ee', '#ff9fc2'];
    for (var fk = 0; fk < 2; fk++) {   // çiçekler: önce pistin altı, sonra (dikey/tepsisiz ekranda görünen) daha aşağı çimen
      for (x = vx0; x < vx1; x += (fk ? 78 : 64)) {
        var fx = x + r() * 40, fy = fk ? LY + 230 + r() * 640 : LY + 80 + r() * 160, fr = 7 + r() * 4 + fk * 2, fc = sp[Math.abs((x / 64) | 0) % 5];
        g.lineWidth = 2.4; g.strokeStyle = KON; g.fillStyle = fc;
        for (i = 0; i < 5; i++) { var a = i * TAU / 5; g.beginPath(); g.arc(fx + Math.cos(a) * fr * 0.8, fy + Math.sin(a) * fr * 0.8, fr * 0.6, 0, TAU); g.fill(); g.stroke(); }
        g.fillStyle = '#fff2a8'; g.beginPath(); g.arc(fx, fy, fr * 0.5, 0, TAU); g.fill(); g.stroke();
      }
    }
    // daha aşağıdaki çimen: büyük oyuncak topları, kegleler ve oyuncak küpler (tepsisiz bölümde ve dikey ekranda alt boşluğu doldurur)
    var tp5 = [['#ff8a7a', '#fff3c4'], ['#8c6cf0', '#ffd45c'], ['#7fd8b4', '#ffd45c'], ['#ffd45c', '#ff8a7a'], ['#7cc6ee', '#fff3c4']], kt5 = ['#b9a6ff', '#7fd8b4', '#ffd45c', '#ff9fc2', '#7cc6ee'], q5 = 0;
    for (x = vx0 + 60; x < vx1 + 60; x += 290) {
      var jx = (r() - 0.5) * 70, rr = 54 + r() * 22, tq = tp5[q5 % 5];
      kegleCiz(g, x + jx - 110, LY + 372 + r() * 20, 1.35 + r() * 0.2, kt5[(q5 + 2) % 5]);
      kegleCiz(g, x + jx - 40, LY + 384 + r() * 14, 1.15 + r() * 0.2, kt5[(q5 + 4) % 5]);
      g.beginPath(); g.arc(x + jx + 70, LY + 420 + r() * 10, rr, 0, TAU); g.fillStyle = tq[0]; g.fill();
      g.save(); g.clip(); g.fillStyle = tq[1]; g.fillRect(x + jx + 70 - rr, LY + 420 - rr * 0.18, rr * 2, rr * 0.36); g.restore();
      g.lineWidth = 4; g.strokeStyle = KON; g.beginPath(); g.arc(x + jx + 70, LY + 420, rr, 0, TAU); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.ellipse(x + jx + 70 - rr * 0.36, LY + 420 - rr * 0.5, rr * 0.26, rr * 0.12, -0.7, 0, TAU); g.fill();
      q5++;
    }
    for (x = vx0 + 150, q5 = 0; x < vx1 + 100; x += 330, q5++) {   // oyuncak küpler (kenar çizgili, yıldızlı)
      var ks = 60 + r() * 22, ky = LY + 560 + r() * 60, kx = x + (r() - 0.5) * 60;
      g.save(); g.translate(kx, ky); g.rotate((r() - 0.5) * 0.35); g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = KON; g.fillStyle = kt5[(q5 + 1) % 5];
      yuv(g, -ks, -ks, ks * 2, ks * 2, ks * 0.28); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.55)'; yuv(g, -ks * 0.8, -ks * 0.8, ks * 0.7, ks * 0.18, ks * 0.09); g.fill();
      g.fillStyle = '#fff'; g.beginPath();
      for (i = 0; i < 10; i++) { var sa = -Math.PI / 2 + i * Math.PI / 5, sr = i % 2 ? ks * 0.2 : ks * 0.46; g.lineTo(Math.cos(sa) * sr, ks * 0.06 + Math.sin(sa) * sr); }
      g.closePath(); g.fill(); g.stroke(); g.restore();
    }
    g.restore();
  }
  function arkaCiz(ctx, W, H, K, t) {
    altDekorSade = EYO > 0;
    var key = W + 'x' + H + ':' + Math.round(K.s * 1000) + ':' + Math.round(K.ox) + ':' + Math.round(K.oy) + (altDekorSade ? 'a' : 'b');
    if (onb.k !== key) { var c = document.createElement('canvas'); c.width = W; c.height = H; arkaBoya(c.getContext('2d'), W, H, K); onb.c = c; onb.k = key; }
    ctx.drawImage(onb.c, 0, 0);
    var r = MF.rnd(88), i, sp = ['#ffd45c', '#ff9fc2', '#b9a6ff', '#7fd8b4', '#7cc6ee'];
    for (i = 0; i < 10; i++) {   // süzülen minik toplar
      var x0 = r() * W, y0 = r() * H * 0.62, ph = r() * 6.3, s = 5 + r() * 6;
      var x = x0 + Math.sin(t * 0.35 + ph) * 22, y = (y0 + t * (7 + r() * 8)) % (H * 0.62);
      ctx.globalAlpha = 0.55; ctx.fillStyle = sp[i % 5]; ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fill();
      ctx.globalAlpha = 0.8; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - s * 0.3, y - s * 0.3, s * 0.28, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  /* ------------------------------------------------------------ pist, halı, kaydırak, atıcı, yastık */
  function pistCiz(c, d) {
    var x0 = LX0 - 36, x1 = PIL + 8;
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = 'rgba(40,70,110,0.16)'; c.beginPath(); c.ellipse((x0 + x1) / 2, LY + 92, (x1 - x0) / 2 + 20, 14, 0, 0, TAU); c.fill();
    c.fillStyle = '#d4c4ff'; yuv(c, x0, LY, x1 - x0, 86, 20); c.fill();
    c.fillStyle = '#f4edff'; yuv(c, x0, LY, x1 - x0, 24, 12); c.fill();
    c.fillStyle = '#e8dcff'; c.fillRect(x0 + 2, LY + 20, x1 - x0 - 4, 5);
    c.strokeStyle = KON; c.lineWidth = 4.6; yuv(c, x0, LY, x1 - x0, 86, 20); c.stroke();
    c.beginPath(); c.moveTo(x0 + 6, LY + 24); c.lineTo(x1 - 6, LY + 24); c.lineWidth = 3; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.65)'; yuv(c, x0 + 22, LY + 4, (x1 - x0) * 0.4, 6, 3); c.fill();
    c.setLineDash([26, 20]); c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 6; c.beginPath(); c.moveTo(x0 + 30, LY + 56); c.lineTo(x1 - 30, LY + 56); c.stroke(); c.setLineDash([]);
    for (var i = 0; i < 7; i++) { var mx = x0 + 120 + i * 150; c.fillStyle = '#b9a6ff'; c.beginPath(); c.moveTo(mx, LY + 36); c.lineTo(mx + 14, LY + 48); c.lineTo(mx, LY + 60); c.lineTo(mx - 14, LY + 48); c.closePath(); c.fill(); c.lineWidth = 2.4; c.strokeStyle = KON; c.stroke(); }
    c.restore();
  }
  function yastikCiz(c, d) {
    var sq = d.pilT > 0 ? Math.sin(Math.PI * Math.min(1, d.pilT / 0.4)) : 0;
    c.save(); c.translate(PIL + 64, 0); c.scale(1 - 0.16 * sq, 1); c.translate(-(PIL + 64), 0);
    c.lineJoin = 'round'; c.fillStyle = '#ff9aa8'; yuv(c, PIL, LY - 76, 64, 162, 24); c.fill();
    c.save(); yuv(c, PIL, LY - 76, 64, 162, 24); c.clip(); c.fillStyle = '#ffd1d8'; c.fillRect(PIL + 14, LY - 80, 12, 170); c.fillRect(PIL + 42, LY - 80, 12, 170); c.restore();
    c.fillStyle = 'rgba(255,255,255,0.6)'; yuv(c, PIL + 7, LY - 66, 8, 70, 4); c.fill();
    c.strokeStyle = KON; c.lineWidth = 4.6; yuv(c, PIL, LY - 76, 64, 162, 24); c.stroke();
    c.restore();
  }
  function halCiz(c, d, t) {
    var C = cfg(d.n), x0 = C.hal[0], x1 = C.hal[1], gl = d.hedefGl > 0 ? 0.3 + 0.45 * d.hedefGl : 0, sk = Math.sin(t * 2.6);
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    var g = c.createLinearGradient(0, LY - 300, 0, LY); g.addColorStop(0, 'rgba(255,240,150,0)'); g.addColorStop(1, 'rgba(255,240,150,' + (0.5 + 0.1 * sk + gl).toFixed(3) + ')');
    c.fillStyle = g; c.fillRect(x0, LY - 300, x1 - x0, 300);
    c.fillStyle = '#ff8a7a'; yuv(c, x0, LY - 12, x1 - x0, 14, 6); c.fill(); c.strokeStyle = KON; c.lineWidth = 3.4; c.stroke();
    c.fillStyle = '#ffd45c'; for (var x = x0 + 18; x < x1 - 14; x += 34) c.fillRect(x, LY - 9, 14, 6);
    c.fillStyle = 'rgba(255,255,255,0.55)'; yuv(c, x0 + 10, LY - 10, (x1 - x0) * 0.35, 3, 1.5); c.fill();
    var fl = [x0 + 4, x1 - 4];
    for (var i = 0; i < 2; i++) {
      var fx = fl[i], dir = i ? -1 : 1, w = Math.sin(t * 3 + i) * 3;
      c.strokeStyle = KON; c.lineWidth = 8; c.beginPath(); c.moveTo(fx, LY - 8); c.lineTo(fx, LY - 190); c.stroke();
      c.strokeStyle = '#fff'; c.lineWidth = 3.6; c.stroke();
      c.fillStyle = i ? '#7fd8b4' : '#ffd45c'; c.lineWidth = 3.4; c.strokeStyle = KON;
      c.beginPath(); c.moveTo(fx, LY - 190); c.quadraticCurveTo(fx + dir * 30, LY - 190 + w - 8, fx + dir * 60, LY - 172 + w); c.quadraticCurveTo(fx + dir * 30, LY - 156 + w, fx, LY - 148); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#ff8a7a'; c.beginPath(); c.arc(fx, LY - 192, 8, 0, TAU); c.fill(); c.stroke();
    }
    c.restore();
  }
  function yayCiz(c, d, t) {   // yaylı atıcı (91, 92)
    var sh = d.balls.filter(function (b) { return b.id === 's'; })[0];
    var ext = d.faz === 'kur' || d.faz === 'hop' && !d.firladi ? 0 : (d.firladi ? 1 : 0);
    var yy = LY - 52, face = sh ? sh.x - sh.r - 6 + (d.pln || 0) : LAUN - 36 + (d.pln || 0), x0 = LX0 + 16;
    var n = 9, i, len = Math.max(20, face - 8 - x0 - 34);
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = '#b9a6ff'; yuv(c, LX0 - 20, yy - 44, 52, 88, 16); c.fill(); c.strokeStyle = KON; c.lineWidth = 4.4; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.5)'; yuv(c, LX0 - 12, yy - 36, 10, 40, 5); c.fill();
    // yay
    c.strokeStyle = KON; c.lineWidth = 11; c.beginPath();
    for (i = 0; i <= n * 8; i++) { var u = i / (n * 8), xx = x0 + 34 + len * u, yv = yy + Math.sin(u * n * TAU) * 26; if (i) c.lineTo(xx, yv); else c.moveTo(xx, yv); }
    c.stroke(); c.strokeStyle = '#ff8a7a'; c.lineWidth = 6; c.stroke();
    // piston
    c.fillStyle = '#e8dcff'; yuv(c, face - 16, yy - 56, 22, 112, 11); c.fill(); c.strokeStyle = KON; c.lineWidth = 4.4; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.6)'; yuv(c, face - 12, yy - 46, 6, 50, 3); c.fill();
    c.restore();
  }
  function kaydirakCiz(c, d, t) {   // eğri kaydırak (93, 95)
    var x, i, R = RMP;
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    c.beginPath(); c.moveTo(R.rx0, LY);
    for (x = R.rx0; x <= R.rx1; x += 10) c.lineTo(x, R.y(x));
    c.lineTo(R.rx1, R.y(R.rx1)); c.lineTo(R.rx1, LY); c.closePath();
    c.fillStyle = '#9fe0c4'; c.fill();
    c.save(); c.clip(); c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 12;
    for (i = 0; i < 9; i++) { var bx = R.rx0 + i * 64; c.beginPath(); c.moveTo(bx, LY + 4); c.lineTo(bx + 150, LY - 340); c.stroke(); }
    c.restore();
    c.strokeStyle = KON; c.lineWidth = 4.6; c.beginPath(); c.moveTo(R.rx0, LY); for (x = R.rx0; x <= R.rx1; x += 10) c.lineTo(x, R.y(x)); c.lineTo(R.rx1, LY); c.stroke();
    // yüzey şeridi
    c.strokeStyle = '#f4edff'; c.lineWidth = 8; c.beginPath(); for (x = R.rx0; x <= R.rx1; x += 10) c[x === R.rx0 ? 'moveTo' : 'lineTo'](x, R.y(x) - 2); c.stroke();
    c.strokeStyle = KON; c.lineWidth = 3; c.beginPath(); for (x = R.rx0; x <= R.rx1; x += 10) c[x === R.rx0 ? 'moveTo' : 'lineTo'](x, R.y(x) - 6.5); c.stroke();
    // üç durak (yükseklik işareti): daha yüksek = daha çok yıldız
    for (i = 0; i < 3; i++) {
      var sx = SLOT[i], sy = R.y(sx), ang = Math.atan(R.m(sx));
      var pu = 0.5 + 0.5 * Math.sin(t * 3 + i), cy0 = yc(sx, 52);
      c.save(); c.fillStyle = 'rgba(255,240,150,0.40)'; c.strokeStyle = 'rgba(255,150,30,' + (0.6 + 0.3 * pu).toFixed(3) + ')'; c.lineWidth = 6; c.setLineDash([14, 10]); c.lineDashOffset = -t * 14;
      c.beginPath(); c.arc(sx, cy0, 56, 0, TAU); c.fill(); c.stroke(); c.setLineDash([]); c.restore();
    }
    c.restore();
  }
  function yildizMini(c, x, y, r, renk) {
    c.save(); c.translate(x, y); c.lineJoin = 'round'; c.fillStyle = renk; c.strokeStyle = KON; c.lineWidth = 2.6; c.beginPath();
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.46 : r; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    c.closePath(); c.fill(); c.stroke(); c.restore();
  }
  function durakTutucu(c, d, b, t, aci) {   // topun önündeki tıkaç
    var R = RMP, sx = b.x + b.r * 0.92, sy = R.y(sx), a = Math.atan(R.m(sx));
    c.save(); c.translate(sx, sy); c.rotate(a + aci); c.fillStyle = '#ff8a7a'; c.strokeStyle = KON; c.lineWidth = 3.6; c.lineJoin = 'round';
    yuv(c, -9, -36, 18, 38, 7); c.fill(); c.stroke(); c.restore();
  }

  /* ------------------------------------------------------------ sallanan toplar (94) */
  function crCiz(c, d, t) {
    var i, p;
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    // çerçeve
    c.fillStyle = '#7fd8b4'; yuv(c, 342, CR.py - 46, 36, LY - CR.py + 46, 14); c.fill(); c.strokeStyle = KON; c.lineWidth = 4.4; c.stroke();
    yuv(c, 1306, CR.py - 46, 36, LY - CR.py + 46, 14); c.fillStyle = '#7fd8b4'; c.fill(); c.stroke();
    c.fillStyle = '#a8ecd0'; yuv(c, 330, CR.py - 58, 1026, 34, 15); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.6)'; yuv(c, 350, CR.py - 52, 380, 8, 4); c.fill();
    // zil ipi + zil
    var bw = d.cr.bellW, ba = Math.sin(bw.t * 14) * 0.36 * Math.max(0, 1 - bw.t / 1.6) * (bw.on ? 1 : 0);
    c.strokeStyle = KON; c.lineWidth = 7; c.beginPath(); c.moveTo(CR.bx, CR.py - 26); c.lineTo(CR.bx, CR.by - 40); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke();
    c.save(); c.translate(CR.bx, CR.by - 36); c.rotate(ba); c.translate(0, 36); c.scale(1.16, 1.16);
    c.lineWidth = 3.6; c.strokeStyle = KON;
    c.fillStyle = '#ffd45c'; c.beginPath(); c.moveTo(-26, 20); c.bezierCurveTo(-26, 8, -19, -4, -17, -16); c.bezierCurveTo(-14, -34, 14, -34, 17, -16); c.bezierCurveTo(19, -4, 26, 8, 26, 20); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ff8a7a'; yuv(c, -30, 16, 60, 12, 6); c.fill(); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 34, 7, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(-9, -10, 4, 12, 0.2, 0, TAU); c.fill();
    c.restore();
    // ipler + toplar (hepsi önce iplik, sonra top)
    for (i = 0; i < 5; i++) {
      p = crPos(i, d.cr.th[i]);
      c.strokeStyle = KON; c.lineWidth = 6; c.beginPath(); c.moveTo(CR.px0 + i * CR.sp, CR.py - 12); c.lineTo(p.x, p.y); c.stroke();
      c.strokeStyle = '#fff'; c.lineWidth = 2.6; c.stroke();
    }
    for (i = 0; i < 5; i++) {
      p = crPos(i, d.cr.th[i]);
      var fl = d.cr.fl[i] > 0 ? d.cr.fl[i] : 0;
      c.fillStyle = '#e8dcff'; c.beginPath(); c.arc(CR.px0 + i * CR.sp, CR.py - 12, 9, 0, TAU); c.fill(); c.lineWidth = 3; c.strokeStyle = KON; c.stroke();
      c.save(); c.translate(p.x, p.y);
      c.beginPath(); c.arc(0, 0, CR.r, 0, TAU); c.fillStyle = CRC[i]; c.fill();
      c.save(); c.clip(); c.rotate(d.cr.th[i] * 2); c.fillStyle = 'rgba(255,255,255,0.55)'; c.fillRect(-CR.r, -CR.r * 0.16, CR.r * 2, CR.r * 0.3); c.restore();
      c.fillStyle = 'rgba(40,40,120,0.14)'; c.beginPath(); c.arc(0, 0, CR.r - 1, 0.1, 1.9); c.arc(0, 0, CR.r * 0.62, 1.9, 0.1, true); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.78)'; c.beginPath(); c.ellipse(-CR.r * 0.36, -CR.r * 0.5, CR.r * 0.26, CR.r * 0.12, -0.7, 0, TAU); c.fill();
      c.lineWidth = 4; c.strokeStyle = KON; c.beginPath(); c.arc(0, 0, CR.r, 0, TAU); c.stroke();
      if (fl > 0) { c.globalAlpha = 0.55 * fl; c.strokeStyle = '#fff'; c.lineWidth = 8; c.beginPath(); c.arc(0, 0, CR.r + 5, 0, TAU); c.stroke(); }
      c.restore();
    }
    c.restore();
  }

  /* ------------------------------------------------------------ fizik: pist (tek boyutlu esnek çarpışma) */
  function xSirala(a, b) { return a.x - b.x; }
  function topEkle(d, id, tip, x, r, m, mode) {
    var b = { id: id, tip: tip, x: x, v: 0, r: r, m: m, rot: 0, mode: mode || 'bekle', ys: 0, vs: 30, sq: 0 };
    d.balls.push(b); return b;
  }
  function topYuzde(b) { return LY - b.r; }
  function topY(d, b) { return (d.C.tur === 'rampa' && (b.mode === 'rampa' || (b.mode === 'bekle' && b.id === 's'))) ? yc(b.x, b.r) : LY - b.r; }
  function atisAdim(d, dt) {
    var C = d.C, h = dt / ALT, B = d.balls, k, i, j, a, b, pass;
    for (k = 0; k < ALT; k++) {
      for (i = 0; i < B.length; i++) {
        b = B[i];
        if (b.mode === 'rampa') {
          var m = RMP.m(b.x), vs = Math.sqrt(b.vs * b.vs + 2 * C.G * Math.max(0, yc(b.x, b.r) - b.ys));
          b.v = vs / Math.sqrt(1 + m * m); b.x += b.v * h; b.rot += vs * h / b.r;
          if (b.x >= RMP.rx1) { b.mode = 'lane'; b.x = RMP.rx1; }
        } else if (b.mode === 'lane') {
          if (b.v > 0) { b.v -= C.A * h; if (b.v < 6) b.v = 0; } else if (b.v < 0) { b.v += C.A * h; if (b.v > -6) b.v = 0; }
          b.x += b.v * h; b.rot += b.v * h / b.r;
        }
      }
      B.sort(xSirala);
      for (pass = 0; pass < 3; pass++) for (i = 0; i < B.length - 1; i++) {
        a = B[i]; b = B[i + 1];
        if (a.mode === 'bekle' || b.mode === 'bekle') continue;
        var gap = (b.x - b.r) - (a.x + a.r);
        if (gap < 0) {
          var va = a.v, vb = b.v;
          if (va - vb > 0) {
            var M = a.m + b.m, na = ((a.m - b.m) * va + 2 * b.m * vb) / M, nb = ((b.m - a.m) * vb + 2 * a.m * va) / M, rel = va - vb;
            a.v = na; b.v = nb; if (a.mode === 'rampa') a.mode = 'lane';
            if (d.ev.length < 12) d.ev.push({ x: a.x + a.r, rel: rel, a: a, b: b, ma: a.m, mb: b.m });
          }
          var ov = -gap; a.x -= ov / 2; b.x += ov / 2;
        }
      }
      for (i = 0; i < B.length; i++) {
        b = B[i];
        if (b.mode === 'bekle') continue;
        if (b.x + b.r > PIL) { if (b.v > 150 && d.ev.length < 12) d.ev.push({ x: PIL, rel: b.v, duvar: 1, a: b }); b.x = PIL - b.r; if (b.v > 0) b.v = 0; }
        if (b.x - b.r < LX0) { b.x = LX0 + b.r; if (b.v < 0) b.v = 0; }
      }
    }
  }
  function durgun(d) {
    for (var i = 0; i < d.balls.length; i++) { var b = d.balls[i]; if (b.mode === 'rampa' || b.mode === 'bekle') return false; if (b.v !== 0) return false; }
    return true;
  }
  function hedefTop(d) { for (var i = 0; i < d.balls.length; i++) if (d.balls[i].id === 't') return d.balls[i]; return null; }
  function atisTop(d) { for (var i = 0; i < d.balls.length; i++) if (d.balls[i].id === 's') return d.balls[i]; return null; }
  function topKur(d) {   // kurulum: hedef + (varsa) çocuğun koyduğu atış topu
    var C = d.C; d.balls = [];
    var h = topEkle(d, 't', 'hedef', C.hedef.x, C.hedef.r, C.hedef.m, 'lane');
    if (d.sh) {
      var T = TOP[d.sh.tip], x = C.tur === 'rampa' ? SLOT[d.sh.slot] : LAUN;
      var s = topEkle(d, 's', d.sh.tip, x, T.r, T.m, 'bekle');
      if (C.tur === 'rampa') s.ys = yc(x, T.r);
    }
    d.ev = []; d.tutT = 0;
  }

  /* ------------------------------------------------------------ fizik: sallanan toplar */
  function crAdim(d, dt) {
    var cr = d.cr, h = dt / 4, k, i, pass, a, b, p, q;
    for (k = 0; k < 4; k++) {
      for (i = 0; i < 5; i++) {
        if (i === 0 && cr.tut) continue;
        cr.w[i] += (-CR.K * Math.sin(cr.th[i]) - CR.C * cr.w[i]) * h; cr.th[i] += cr.w[i] * h;
      }
      for (pass = 0; pass < 6; pass++) for (i = 0; i < 4; i++) {
        p = crPos(i, cr.th[i]); q = crPos(i + 1, cr.th[i + 1]);
        if (q.x - p.x < 2 * CR.r && cr.w[i] > cr.w[i + 1]) {
          var rel = cr.w[i] - cr.w[i + 1], tmp = cr.w[i]; cr.w[i] = cr.w[i + 1]; cr.w[i + 1] = tmp;
          if (cr.ev.length < 10) cr.ev.push({ i: i, rel: rel * CR.L });
        }
      }
    }
  }

  /* ------------------------------------------------------------ hamle / yardım */
  function dogruHamle(d, O) {
    var C = d.C;
    if (C.tur === 'salincak') return { k: 'cek' };
    var dg = C.dogru;
    if (d.sh && d.sh.tip === dg.tip && (C.tur !== 'rampa' || d.sh.slot === dg.slot)) return { k: 'c' };
    var x = C.tur === 'rampa' ? SLOT[dg.slot] : LAUN, r = TOP[dg.tip].r;
    return { k: 't', tip: dg.tip, x: x, y: C.tur === 'rampa' ? yc(x, r) : LY - r };
  }
  function elPlani(d, O) {
    var mv = dogruHamle(d, O), A = global.ARAYUZ, a = null, ip = null;
    try {
      if (mv.k === 't') {
        var tp = A && A.tepsiNoktasi && A.tepsiNoktasi(tipAd(mv.tip)); tp = tp && O.ekranSahne(tp.x, tp.y);
        if (tp) a = [tp.x, tp.y, mv.x, mv.y]; ip = [mv.x, mv.y, 120];
      } else if (mv.k === 'c') {
        var cn = A && A.calistirNoktasi && A.calistirNoktasi(); cn = cn && O.ekranSahne(cn.x, cn.y);
        if (cn) { a = [cn.x - 70, cn.y + 190, cn.x - 8, cn.y + 62]; ip = [cn.x, cn.y, 95]; }
      } else {
        var p0 = crPos(0, 0), p1 = crPos(0, -46 * Math.PI / 180);
        a = [p0.x - 12, p0.y + 4 + EYO, p1.x - 4, p1.y + EYO]; ip = [p0.x, p0.y + EYO, 100];
      }
    } catch (e) { hata('elPlani', e); }
    return { a: a, ip: ip };
  }
  function ipucuVer(d, O) {
    try {
      var esik = (O.bolum && O.bolum.ipucuSonra) || 2;
      if (O.deneme >= esik || (O.bolum && O.bolum.yerGoster && O.deneme >= 1)) {
        var pl = elPlani(d, O);
        if (pl.ip) O.ipucu.apply(O, pl.ip);
        if (pl.a) O.gosterEl.apply(O, pl.a);
      }
    } catch (e) { hata('ipucu', e); }
  }
  function elDurdur(d, O) { try { if (d.hn && d.hn.ph) { O.gosterEl(null); O.ipucuSil(); } } catch (e) {} if (d.hn) { d.hn.ph = 0; d.hn.idle = 0; } }
  function elBaslat(d, O) {
    var hn = d.hn || (d.hn = { ph: 0, idle: 0, ilk: false, t: 0 }), pl = elPlani(d, O);
    try { if (pl.ip) O.ipucu.apply(O, pl.ip); if (pl.a) O.gosterEl.apply(O, pl.a); } catch (e) { hata('elBaslat', e); }
    hn.ph = (pl.a || pl.ip) ? 1 : 0; hn.t = 0;
  }
  function elGuncelle(d, dt, O) {
    var hn = d.hn || (d.hn = { ph: 0, idle: 0, ilk: true, t: 0 });
    if (d.faz !== 'kur') { hn.ph = 0; hn.idle = 0; return; }
    if (d.el || d.cr && d.cr.tut) { if (hn.ph) elDurdur(d, O); hn.idle = 0; return; }
    if (hn.ph === 0) {
      hn.idle += dt;
      var esik = O.adaNo === 1 ? (hn.ilk ? 3 : 5) : 8;
      if (hn.idle >= esik) { hn.ilk = false; elBaslat(d, O); }
    } else {
      hn.t += dt;
      if (hn.t >= 3.6) { try { O.gosterEl(null); O.ipucuSil(); } catch (e) {} hn.ph = 0; hn.idle = 0; }
    }
  }
  function hazirGuncelle(d, O) {
    try { var var_ = !!d.sh; O.calistirVar(var_); O.calistirHazir(var_); } catch (e) {}
  }

  /* ------------------------------------------------------------ yerleştirme */
  function yuvaBul(d, x, y) {   // bırakılan nokta için kaydırak durağı / atıcı
    var C = d.C, i, best = null, bd = 1e9, dd;
    if (C.tur === 'rampa') {
      for (i = 0; i < 3; i++) { dd = Math.hypot(x - SLOT[i], y - (RMP.y(SLOT[i]) - 50)); if (dd < bd) { bd = dd; best = i; } }
      return bd < 190 ? best : null;
    }
    return Math.hypot(x - LAUN, y - (LY - 60)) < 230 ? 0 : null;
  }
  function yerlestir(d, O, tip, slot) {
    if (d.sh) { try { O.tepsiArtir(tipAd(d.sh.tip)); } catch (e) {} }
    d.sh = { tip: tip, slot: slot || 0 };
    topKur(d); d.pln = 0; d.firladi = false;
    ses(O, 'yapis', 0.6); var b = atisTop(d);
    ef(O, 'pirilti', b.x, topY(d, b) - 10, { adet: 6 });
    d.tp.sh = d.t; hazirGuncelle(d, O);
  }

  /* ------------------------------------------------------------ zürafa durumu */
  function zurafaDurum(d, dt) {
    var g = d.gz, hdf = { lean: 0, up: 0, tilt: 0, agiz: 0, goz: 0, gx: 0, gy: 0 }, th = hedefTop(d);
    var mood = d.mood;
    if (mood === 'bekle' && (d.el || (d.cr && d.cr.tut))) mood = 'bak';
    if (mood === 'dusun') {
      hdf.lean = -34; hdf.up = 8; hdf.tilt = -0.1; hdf.agiz = 0; hdf.goz = 0;
      if (th) { hdf.gx = cl((th.x - (GX - 110)) / 600, -1, 0.2); hdf.lean = -20 + cl((th.x - 900) / 500, -1, 1) * -22; }
      if (d.n === 4) { hdf.gx = -1; hdf.lean = -40; }
    } else if (mood === 'sevin') { hdf.lean = -20; hdf.tilt = Math.sin(d.t * 7) * 0.16; hdf.agiz = 1; hdf.goz = 1; hdf.up = 14; }
    else if (mood === 'uzgun') { hdf.lean = -34; hdf.up = -50; hdf.tilt = 0.22; hdf.agiz = 2; hdf.goz = 2; hdf.gy = 1; }
    else if (mood === 'bak') { hdf.lean = -26; hdf.up = 4; hdf.tilt = 0.06; hdf.agiz = 0; hdf.gx = -0.9; }
    else { hdf.tilt = Math.sin(d.t * 0.9) * 0.05; }
    var k = Math.min(1, dt * 6);
    g.lean += (hdf.lean - g.lean) * k; g.up += (hdf.up - g.up) * k; g.tilt += (hdf.tilt - g.tilt) * k; g.gx += (hdf.gx - g.gx) * k; g.gy += (hdf.gy - g.gy) * k;
    g.agiz = hdf.agiz; g.goz = hdf.goz;
    g.sway = Math.sin(d.t * 1.3) * 7 * (mood === 'sevin' ? 1.8 : 1);
    var ph = d.t % 4.2; g.blink = (ph > 3.95 && mood !== 'sevin') ? 1 : 0;
    // zıplama
    if (mood === 'sevin') g.hop = Math.abs(Math.sin(d.t * 6.2)) * 38; else if (g.zipT > 0) { g.zipT -= dt; g.hop = Math.abs(Math.sin((0.7 - g.zipT) * 9)) * 34 * Math.max(0, g.zipT / 0.7); if (g.zipT <= 0) g.hop = 0; } else g.hop = 0;
  }
  function zurafaTikla(d, O) {
    d.gz.zipT = 0.7; d.tp.gz = d.t; ef(O, 'kalp', GX - 70, GY - 360, {}); ses(O, 'zurafa', 0.7);
    if (d.mood === 'bekle') { d.mood = 'bak'; d.moodT = 1.2; }
  }

  /* ------------------------------------------------------------ olaylar */
  function carpEfekt(d, O, e) {
    if (e.duvar) { d.pilT = 0.0001; ses(O, 'tok', 0.5); ef(O, 'toz', PIL - 20, LY - 10, { adet: 4 }); return; }
    var guc = cl(e.rel / 520, 0.15, 1), cx = e.x, cy = LY - Math.max(e.a.r, e.b.r) * 0.8;
    e.a.sq = 1; e.b.sq = 1;
    if (e.rel > 260) { ef(O, 'carpisma', cx, cy, {}); ses(O, 'carp', 0.9); ses(O, 'tok', 0.7); }
    else if (e.rel > 110) { ef(O, 'pirilti', cx, cy, { adet: 6 }); ses(O, 'carp', 0.6); }
    else ses(O, 'tok', 0.4);
    d.yuzT = 0.9; d.tp.hedef = d.t;
    if (e.b.id === 't' || e.a.id === 't') d.vurdu = true;
  }
  function degerlendir(d, O) {
    var C = d.C, th = hedefTop(d), ic = th && th.x >= C.hal[0] && th.x <= C.hal[1];
    d.faz2 = 'son';
    if (ic) { kazanBasla(d, O); }
    else {
      d.faz = 'hop'; d.yanlis = true; d.mood = 'uzgun'; d.moodT = 1.4;
      ses(O, 'tok', 0.35);
      O.hoppala(th ? th.x : 1000, LY - 110 + EYO);
    }
  }
  function kazanBasla(d, O) {
    d.faz = 'kazandi'; d.kazT = 0; d.mood = 'sevin'; d.moodT = 99; d.hedefGl = 1; d.kfx = 0; d.kazVerildi = false;
    try { O.feza('sevin'); } catch (e) {}
    try { O.tepsi([]); O.calistirVar(false); } catch (e) {}
  }

  /* ------------------------------------------------------------ bölüm ikonları (harita kartı) */
  function bolumIkon(c, r, n) {
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    var i;
    function hiz(x, y, w) { c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = r * 0.06; for (var q = 0; q < 3; q++) { c.beginPath(); c.moveTo(x - w, y + (q - 1) * r * 0.14); c.lineTo(x - w * 0.3, y + (q - 1) * r * 0.14); c.stroke(); } }
    if (n === 1) { hiz(-r * 0.2, 0, r * 0.5); topCiz(c, 'buyuk', -r * 0.42, r * 0.1, r * 0.46, 0.5, {}); topCiz(c, 'hedef', r * 0.55, r * 0.28, r * 0.26, 0, { yuz: 1 }); }
    else if (n === 2) { topCiz(c, 'kucuk', -r * 0.55, r * 0.34, r * 0.24, 0.5, {}); topCiz(c, 'hedef', r * 0.2, r * 0.02, r * 0.46, 0, { yuz: 0 }); c.strokeStyle = KON; c.lineWidth = r * 0.07; c.beginPath(); c.moveTo(-r * 0.4, -r * 0.5); c.quadraticCurveTo(-r * 0.7, -r * 0.7, -r * 0.8, -r * 0.4); c.stroke(); }
    else if (n === 3) {
      c.beginPath(); c.moveTo(-r * 0.9, r * 0.6); c.lineTo(-r * 0.9, -r * 0.7); c.quadraticCurveTo(-r * 0.4, -r * 0.05, r * 0.25, r * 0.6); c.closePath(); c.fillStyle = '#9fe0c4'; c.fill(); c.lineWidth = r * 0.07; c.strokeStyle = KON; c.stroke();
      topCiz(c, 'orta', -r * 0.62, -r * 0.62, r * 0.26, 0.5, {}); topCiz(c, 'hedef', r * 0.55, r * 0.34, r * 0.26, 0, { yuz: 1 });
    }
    else if (n === 4) {
      c.strokeStyle = KON; c.lineWidth = r * 0.12; c.beginPath(); c.moveTo(-r * 0.95, -r * 0.8); c.lineTo(r * 0.95, -r * 0.8); c.stroke(); c.strokeStyle = '#a8ecd0'; c.lineWidth = r * 0.06; c.stroke();
      var xs = [-0.6, -0.3, 0, 0.3, 0.6];
      for (i = 0; i < 5; i++) { var bx = r * xs[i], by = r * 0.45; if (i === 0) { bx = r * -0.95; by = r * 0.22; } if (i === 4) { bx = r * 0.95; by = r * 0.22; } c.strokeStyle = KON; c.lineWidth = r * 0.04; c.beginPath(); c.moveTo(r * xs[i], -r * 0.8); c.lineTo(bx, by); c.stroke(); topCiz(c, 'kucuk', bx, by, r * 0.16, 0, { yuzsuz: 1 }); }
    }
    else {
      c.beginPath(); c.moveTo(-r * 0.95, r * 0.65); c.lineTo(-r * 0.95, -r * 0.2); c.quadraticCurveTo(-r * 0.6, r * 0.4, -r * 0.2, r * 0.65); c.closePath(); c.fillStyle = '#9fe0c4'; c.fill(); c.lineWidth = r * 0.06; c.strokeStyle = KON; c.stroke();
      topCiz(c, 'buyuk', -r * 0.35, r * 0.4, r * 0.24, 0.5, {}); topCiz(c, 'hedef', r * 0.35, r * 0.4, r * 0.26, 0, { yuz: 2 });
      c.fillStyle = '#ff8a7a'; yuv(c, r * 0.5, r * 0.62, r * 0.5, r * 0.12, r * 0.05); c.fill(); c.stroke();
      yildizMini(c, r * 0.1, -r * 0.55, r * 0.22, '#ffd45c');
    }
    c.restore();
  }

  /* ------------------------------------------------------------ ADA */
  var ADA = {
    id: 'carpisma', sira: 19, ad: 'Top Pisti', renk: '#8c6cf0',
    ikon: function (ctx, r) {
      try {
        ctx.save(); ctx.lineJoin = 'round';
        var g = ctx.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#cfe3ff'); g.addColorStop(1, '#f1e9ff');
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = g; ctx.fill();
        ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r - 1, 0, TAU); ctx.clip();
        ctx.fillStyle = '#d3f2e2'; ctx.beginPath(); ctx.ellipse(-r * 0.1, r * 0.95, r * 1.3, r * 0.55, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#d4c4ff'; yuv(ctx, -r * 1.1, r * 0.28, r * 2.2, r * 0.36, r * 0.1); ctx.fill(); ctx.lineWidth = r * 0.045; ctx.strokeStyle = KON; ctx.stroke();
        ctx.fillStyle = '#f4edff'; yuv(ctx, -r * 1.1, r * 0.28, r * 2.2, r * 0.1, r * 0.05); ctx.fill();
        topCiz(ctx, 'buyuk', -r * 0.4, r * 0.0, r * 0.3, 0.6, {});
        topCiz(ctx, 'orta', r * 0.12, r * 0.08, r * 0.22, 0.2, {});
        topCiz(ctx, 'kucuk', r * 0.52, r * 0.14, r * 0.16, 1.0, {});
        ctx.strokeStyle = '#ffd45c'; ctx.lineWidth = r * 0.06; ctx.beginPath(); ctx.arc(r * 0.02, -r * 0.22, r * 0.14, 0.2, 2.6); ctx.stroke();
        yildizMini(ctx, -r * 0.02, -r * 0.52, r * 0.18, '#ffd45c');
        ctx.restore(); ctx.restore();
      } catch (e) { hata('ikon', e); }
    },
    arkaPlan: function (ctx, W, H, K, t) { try { arkaCiz(ctx, W, H, K, t); } catch (e) { hata('arkaPlan', e); } },
    bolumler: [
      { adNo: 1, ikon: function (c, r) { try { bolumIkon(c, r, 1); } catch (e) { hata('bikon', e); } }, ad: 'Ağır top iter', sesler: { giris: 'carpisma1_giris', ogret: 'carpisma1_ogret', ipucu: 'carpisma1_ipucu', bitis: 'carpisma1_bitis' }, yerGoster: true, ipucuSonra: 1, dikeyOdak: { x0: 260, x1: 1780 } },
      { adNo: 2, ikon: function (c, r) { try { bolumIkon(c, r, 2); } catch (e) { hata('bikon', e); } }, ad: 'Hafif top az iter', sesler: { giris: 'carpisma2_giris', ogret: 'carpisma2_ogret', ipucu: 'carpisma2_ipucu', bitis: 'carpisma2_bitis' }, yerGoster: true, ipucuSonra: 1, dikeyOdak: { x0: 260, x1: 1780 } },
      { adNo: 3, ikon: function (c, r) { try { bolumIkon(c, r, 3); } catch (e) { hata('bikon', e); } }, ad: 'Yüksekten hızlı', sesler: { giris: 'carpisma3_giris', ogret: 'carpisma3_ogret', ipucu: 'carpisma3_ipucu', bitis: 'carpisma3_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 300, x1: 1780 } },
      { adNo: 4, ikon: function (c, r) { try { bolumIkon(c, r, 4); } catch (e) { hata('bikon', e); } }, ad: 'Sallanan toplar', sesler: { giris: 'carpisma4_giris', ogret: 'carpisma4_ogret', ipucu: 'carpisma4_ipucu', bitis: 'carpisma4_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 330, x1: 1780 } },
      { adNo: 5, ikon: function (c, r) { try { bolumIkon(c, r, 5); } catch (e) { hata('bikon', e); } }, ad: 'Ağır ve hızlı', sesler: { giris: 'carpisma5_giris', ogret: 'carpisma5_ogret', ipucu: 'carpisma5_ipucu', bitis: 'carpisma5_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 300, x1: 1780 } }
    ],

    baslat: function (n, O) {
      var C = cfg(n); EYO = (n === 4) ? YO4 : 0;
      var d = {
        n: n, C: C, t: 0, faz: 'kur', balls: [], ev: [], sh: null, el: null, tp: {}, hn: null, hd: null, pilT: 0, pln: 0, firladi: false, yanlis: false,
        ct: 0, rest: 0, sonT: 0, mood: 'bekle', moodT: 0, yuzT: 0, vurdu: false, hedefGl: 0, kazT: 0, kazVerildi: false, kfx: 0, tz: 0, ipT: 0,
        gz: { lean: 0, up: 0, tilt: 0, agiz: 0, goz: 0, gx: 0, gy: 0, sway: 0, blink: 0, hop: 0, zipT: 0, kuyruk: 0 },
        cr: null
      };
      try {
        if (C.tur === 'salincak') {
          d.cr = { th: [0, 0, 0, 0, 0], w: [0, 0, 0, 0, 0], tut: false, rel: false, tepe: false, ev: [], fl: [0, 0, 0, 0, 0], ringT: -1, bellW: { on: false, t: 0 }, cT: 0, ilkHareket: false, ring: false };
          O.tepsi([]); O.calistirVar(false);
        } else {
          topKur(d);
          O.tepsi(C.tepsi.map(function (q) { return { tip: tipAd(q[0]), adet: q[1], ikon: tepsiIkon(q[0]) }; }));
          O.calistirVar(false); O.calistirHazir(false);
        }
        balonKur(d);
        d.hd.mini = minikIcerik(d);
        ipucuVer(d, O);
      } catch (e) { hata('baslat', e); }
      global.ADA_CARPISMA && (global.ADA_CARPISMA.d = d);
      return d;
    },

    guncelle: function (d, dt, O) {
      try {
        d.t += dt;
        elGuncelle(d, dt, O);
        var i, e, th = hedefTop(d);
        if (d.hd) { d.hd.bt += Math.min(dt, 0.1); d.hd.kt = (d.faz === 'kazandi') ? d.hd.kt + Math.min(dt, 0.1) : 0; }
        if (d.yuzT > 0) d.yuzT -= dt;
        if (d.pilT > 0) { d.pilT += dt; if (d.pilT > 0.4) d.pilT = 0; }
        if (d.moodT > 0) { d.moodT -= dt; if (d.moodT <= 0 && d.mood !== 'sevin') d.mood = (d.faz === 'calis') ? 'dusun' : 'bekle'; }
        if (d.faz === 'kur' && d.mood === 'bekle' && d.el && d.C.tur !== 'salincak') { /* tutarken bakar */ }
        for (i = 0; i < d.balls.length; i++) if (d.balls[i].sq > 0) d.balls[i].sq = Math.max(0, d.balls[i].sq - dt * 4);
        if (d.hedefGl > 0 && d.faz !== 'kazandi') d.hedefGl = Math.max(0, d.hedefGl - dt * 0.8);

        if (d.C.tur === 'salincak') salincakGuncelle(d, dt, O);
        else if (d.faz === 'calis') {
          d.ct += dt;
          var sh = atisTop(d);
          if (d.C.tur === 'atis') {
            if (!d.firladi && sh) {
              d.firladi = true; sh.mode = 'lane'; sh.v = d.C.v0; d.pln = 0; d.plnV = d.C.v0;
              ses(O, 'yay', 0.8); ef(O, 'toz', sh.x - sh.r - 10, LY - 8, { adet: 4 });
            }
            if (d.plnV) { d.pln += d.plnV * dt; if (d.pln >= 62) { d.pln = 62; d.plnV = 0; } }
          } else if (sh && sh.mode === 'bekle' && d.ct >= 0.28) {
            sh.mode = 'rampa'; sh.ys = yc(sh.x, sh.r); sh.vs = 30; d.firladi = true; ses(O, 'yay', 0.6);
          }
          if (d.ct >= 0.28 || d.C.tur === 'atis') {
            atisAdim(d, dt);
            for (i = 0; i < d.ev.length; i++) carpEfekt(d, O, d.ev[i]);
            d.ev.length = 0;
          }
          d.hedefHiz = th ? Math.abs(th.v) : 0;
          if (th && Math.abs(th.v) > 120) { d.tz += Math.abs(th.v) * dt; if (d.tz > 70) { d.tz = 0; ef(O, 'toz', th.x - th.r, LY - 6, { adet: 2 }); } }
          var vm = 0; for (i = 0; i < d.balls.length; i++) vm = Math.max(vm, Math.abs(d.balls[i].v));
          if (vm > 40) ses(O, 'yuvarlan', cl(vm / 1000, 0.05, 0.35));
          if (d.ct > 0.4 && durgun(d)) { d.rest += dt; if (d.rest >= 0.6) { d.rest = 0; degerlendir(d, O); } } else d.rest = 0;
          if (d.ct > 14) degerlendir(d, O);
        } else if (d.faz === 'kazandi') {
          d.kazT += dt;
          var kt = d.kazT;
          if (kt > 0.15 && d.kfx === 0) {
            d.kfx = 1; ef(O, 'kazan', (d.C.hal ? (d.C.hal[0] + d.C.hal[1]) / 2 : 1200), 640, {}); ef(O, 'konfeti', GX - 120, 420, { adet: 28 }); ses(O, 'can', 0.6);
          }
          if (kt > 0.6 && d.kfx === 1) { d.kfx = 2; ef(O, 'kalp', GX - 80, GY - 380, {}); ef(O, 'kalp', GX - 20, GY - 330, {}); ef(O, 'carpisma', d.C.hal ? (d.C.hal[0] + d.C.hal[1]) / 2 : 1200, 700, {}); ses(O, 'zurafa', 0.8); }
          if (kt > 1.2 && d.kfx === 2) { d.kfx = 3; ef(O, 'pirilti', GX - 70, GY - 300, { adet: 12 }); ef(O, 'konfeti', 900, 400, { adet: 24 }); }
          if (!d.kazVerildi && kt > 1.9) { d.kazVerildi = true; O.kazandi(); }
        }
        zurafaDurum(d, dt);
      } catch (e) { hata('guncelle', e); }
    },

    ciz: function (d, c, O) {
      try {
        var t = d.t, C = d.C, i, b;
        EYO = (d.n === 4) ? YO4 : 0;
        c.save(); c.translate(0, EYO);
        // zürafa (pistin arkasında)
        zurafaCiz(c, GX, GY, GS, t, d.gz);
        pistCiz(c, d);
        if (C.tur === 'salincak') {
          crCiz(c, d, t);
          // zürafanın boynu/başı çerçevenin sağ direğinin önünde kalsın (eğilince direğin arkasına girmesin)
          c.save(); c.beginPath(); c.rect(1270, GY - 700, 260, 700 - 215 * GS); c.clip(); zurafaCiz(c, GX, GY, GS, t, d.gz); c.restore();
        } else {
          halCiz(c, d, t);
          if (C.tur === 'atis') yayCiz(c, d, t); else kaydirakCiz(c, d, t);
          var sh = atisTop(d);
          if (C.tur === 'rampa' && sh && sh.mode === 'bekle') durakTutucu(c, d, sh, t, 0);
          else if (C.tur === 'rampa' && sh && d.faz !== 'kur') durakTutucu(c, d, { x: SLOT[d.sh ? d.sh.slot : 0], r: sh.r }, t, d.ct > 0.2 ? 1.2 : 0.4);
          // yön oku (yalnız atıcıda; kaydıraklarda yükseklik çocuğun kararı)
          if (d.faz === 'kur' && !d.el && !d.sh && C.tur === 'atis') {
            var ax = C.tur === 'rampa' ? SLOT[C.dogru.slot] : LAUN, ay = C.tur === 'rampa' ? RMP.y(ax) - 160 : LY - 190, bob = Math.sin(t * 3.5) * 8;
            c.save(); c.translate(ax, ay + bob); c.scale(1.3, 1.3); c.fillStyle = '#ffb02e'; c.strokeStyle = KON; c.lineWidth = 4; c.lineJoin = 'round';
            c.beginPath(); c.moveTo(-18, -22); c.lineTo(18, -22); c.lineTo(18, 0); c.lineTo(32, 0); c.lineTo(0, 34); c.lineTo(-32, 0); c.lineTo(-18, 0); c.closePath(); c.fill(); c.stroke(); c.restore();
          }
          // toplar
          for (i = 0; i < d.balls.length; i++) {
            b = d.balls[i];
            var by = topY(d, b), kz = 0, yz = 0;
            if (b.id === 't') {
              if (d.faz === 'kazandi') { var u = Math.max(0, d.kazT - 0.1); yz = -Math.abs(Math.sin(u * 7)) * 40 * Math.max(0, 1 - u / 1.8); }
              else if (d.tp.hedef != null && t - d.tp.hedef < 0.6 && d.faz !== 'calis') yz = -Math.abs(Math.sin((t - d.tp.hedef) * 10)) * 18 * (1 - (t - d.tp.hedef) / 0.6);
              kz = d.faz === 'kazandi' ? 2 : (d.faz === 'hop' ? 3 : ((d.faz === 'calis' && (d.yuzT > 0 || Math.abs(b.v) > 60)) ? 1 : 0));
              if (d.tp.tikHedef != null && t - d.tp.tikHedef < 0.8) { kz = 2; yz = -Math.abs(Math.sin((t - d.tp.tikHedef) * 11)) * 22 * (1 - (t - d.tp.tikHedef) / 0.8); }
            }
            // hız çizgileri
            if (Math.abs(b.v) > 240 && b.mode !== 'bekle') {
              var sg = b.v > 0 ? -1 : 1, ln = Math.min(120, Math.abs(b.v) * 0.18);
              c.save(); c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 7;
              for (var q = -1; q <= 1; q++) { c.beginPath(); c.moveTo(b.x + sg * (b.r + 10), by + q * b.r * 0.5); c.lineTo(b.x + sg * (b.r + 10 + ln * (1 - Math.abs(q) * 0.3)), by + q * b.r * 0.5); c.stroke(); }
              c.restore();
            }
            // yer gölgesi
            c.fillStyle = 'rgba(40,70,110,0.16)'; c.beginPath(); c.ellipse(b.x, LY + 3, b.r * 0.9, 6, 0, 0, TAU); c.fill();
            topCiz(c, b.tip, b.x, by + yz, b.r, b.rot, { sq: b.sq, yuz: kz });
          }
          // zemin üstü sürüklenen top
          if (d.el) {
            var T = TOP[d.el.tip];
            c.save(); c.shadowColor = 'rgba(0,0,0,0.25)'; c.shadowBlur = 14; c.shadowOffsetY = 9;
            topCiz(c, d.el.tip, d.el.x, d.el.y - 24, T.r, t * 2, {}); c.restore();
            var ys = yuvaBul(d, d.el.x, d.el.y);
            if (ys != null) { var sx2 = C.tur === 'rampa' ? SLOT[ys] : LAUN, sy2 = C.tur === 'rampa' ? yc(SLOT[ys], T.r) : LY - T.r; c.save(); c.strokeStyle = 'rgba(255,236,130,0.9)'; c.lineWidth = 7; c.setLineDash([14, 10]); c.beginPath(); c.arc(sx2, sy2, T.r + 12, 0, TAU); c.stroke(); c.restore(); }
          }
        }
        yastikCiz(c, d);
        c.restore();
        // düşünce balonu
        if (d.hd) {
          var bl = balonDurum(d.hd);
          if (d.hd.kt > 0) {
            var uu = d.hd.kt, al = Math.max(0, 1 - uu * 4);
            balonCiz(c, bl.x, bl.y, bl.s, d.hd.tx, d.hd.ty, t, al, d.hd.mini);
            var hh = zurafaBas(GS, d.gz, t), f = es(uu / 1.0), hx = bl.x + (hh.x + 20 - bl.x) * f, hy = bl.y + (hh.y + (d.n === 4 ? YO4 : 0) - 135 - bl.y) * f + Math.sin(t * 4) * 5;
            kalpCiz(c, hx, hy, 1.5 * Math.max(0.001, kolayGeri(Math.min(1, uu / 0.45))));
          } else balonCiz(c, bl.x, bl.y, bl.s, d.hd.tx, d.hd.ty, t, 1, d.hd.mini);
        }
      } catch (e) { hata('ciz', e); }
    },

    dokun: function (d, tur, x, y, O) {
      try {
        if (tur === 'bas' || tur === 'surukle') elDurdur(d, O);
        if (d.C.tur === 'salincak') { if (tur === 'bas' && minikTikla(d, O, x, y)) return; salincakDokun(d, tur, x, y - EYO, O); return; }
        if (tur === 'bas') {
          if (minikTikla(d, O, x, y)) return;
          if (d.faz === 'kur' && d.sh) {
            var sh = atisTop(d);
            if (sh && Math.hypot(x - sh.x, y - topY(d, sh)) < sh.r + 40) {
              d.el = { tip: d.sh.tip, x: x, y: y }; d.sh = null; topKur(d); d.firladi = false; d.pln = 0; ses(O, 'al', 0.6); hazirGuncelle(d, O); return;
            }
          }
          tikla(d, O, x, y);
        } else if (tur === 'surukle') {
          if (d.el) { d.el.x = x; d.el.y = y; }
        } else if (tur === 'birak') {
          if (d.el) {
            var el = d.el; d.el = null;
            if (d.faz !== 'kur') { try { O.tepsiArtir(tipAd(el.tip)); } catch (e) {} return; }
            var ys = yuvaBul(d, x, y);
            if (ys != null) yerlestir(d, O, el.tip, ys); else { try { O.tepsiArtir(tipAd(el.tip)); } catch (e) {} ses(O, 'tik', 0.4); hazirGuncelle(d, O); }
          }
        }
      } catch (e) { hata('dokun', e); }
    },

    tepsidenAl: function (d, tip, x, y, O) {
      try {
        if (d.faz !== 'kur' || d.C.tur === 'salincak') { try { O.tepsiArtir(tip); } catch (e) {} return; }
        elDurdur(d, O);
        d.el = { tip: adTip(tip), x: x, y: y };
        try { O.tepsiAzalt(tip); } catch (e) {}
        ses(O, 'al', 0.6);
      } catch (e) { hata('tepsidenAl', e); }
    },

    calistir: function (d, O) {
      try {
        elDurdur(d, O);
        if (d.faz !== 'kur' || !d.sh) return;
        if (d.el) { try { O.tepsiArtir(tipAd(d.el.tip)); } catch (e) {} d.el = null; }
        d.faz = 'calis'; d.ct = 0; d.rest = 0; d.yanlis = false; d.vurdu = false; d.mood = 'dusun'; d.moodT = 0; d.firladi = false; d.pln = 0; d.plnV = 0; d.tz = 0;
        d.ev.length = 0;
        ses(O, 'puf', 0.4);
      } catch (e) { hata('calistir', e); }
    },

    sifirla: function (d, O) {
      try {
        elDurdur(d, O);
        if (d.hn) { d.hn.ph = 0; d.hn.idle = 0; d.hn.ilk = false; }
        d.faz = 'kur'; d.el = null; d.ct = 0; d.rest = 0; d.mood = 'bekle'; d.moodT = 0; d.hedefGl = 0; d.kazT = 0; d.kfx = 0; d.kazVerildi = false;
        if (d.C.tur === 'salincak') {
          var cr = d.cr; cr.th = [0, 0, 0, 0, 0]; cr.w = [0, 0, 0, 0, 0]; cr.tut = false; cr.rel = false; cr.tepe = false; cr.ring = false; cr.ev.length = 0; cr.bellW.on = false; cr.bellW.t = 0;
        } else {
          if (d.yanlis && d.sh) { try { O.tepsiArtir(tipAd(d.sh.tip)); } catch (e) {} d.sh = null; }
          d.yanlis = false; topKur(d); d.firladi = false; d.pln = 0; d.plnV = 0; d.pilT = 0;
          hazirGuncelle(d, O);
        }
        if (d.hd) { d.hd.bt = 0; d.hd.re = false; }
        ipucuVer(d, O);
      } catch (e) { hata('sifirla', e); }
    },

    oto: function (d, O) {
      try {
        if (d.faz !== 'kur') return;
        if (d.C.tur === 'salincak') { var cr = d.cr; cr.th[0] = -46 * Math.PI / 180; cr.w[0] = 0; cr.rel = true; cr.tepe = false; cr.cT = 0; return; }
        var dg = d.C.dogru;
        if (!d.sh || d.sh.tip !== dg.tip || (d.C.tur === 'rampa' && d.sh.slot !== dg.slot)) {
          if (!d.sh) { try { O.tepsiAzalt(tipAd(dg.tip)); } catch (e) {} d.sh = null; }
          if (d.sh) { try { O.tepsiArtir(tipAd(d.sh.tip)); O.tepsiAzalt(tipAd(dg.tip)); } catch (e) {} d.sh = null; }
          d.sh = { tip: dg.tip, slot: dg.slot || 0 }; topKur(d); hazirGuncelle(d, O);
          d.tp.sh = d.t;
        }
        O.calistirBas();
      } catch (e) { hata('oto', e); }
    },

    ipucu: function (d, O) { try { elBaslat(d, O); } catch (e) { hata('ipucu', e); } },

    temizle: function (d, O) { }
  };

  /* ------------------------------------------------------------ yardımcı: dokun / sallanan */
  function minikTikla(d, O, x, y) {
    var h = d.hd; if (!h || h.kt > 0 || h.bt < 4.5) return false;
    if (Math.hypot(x - h.mx, y - h.my) < 100) { h.bt = 0; h.re = true; ses(O, 'tik', 0.5); return true; }
    return false;
  }
  function tikla(d, O, x, y) {
    var th = hedefTop(d);
    if (Math.abs(x - GX) < 150 && y > GY - 460 && y < GY + 30) { zurafaTikla(d, O); return true; }
    if (th && d.faz === 'kur' && Math.hypot(x - th.x, y - (LY - th.r)) < th.r + 36) { d.tp.tikHedef = d.t; ef(O, 'kalp', th.x, LY - th.r * 2 - 20, {}); ses(O, 'tik', 0.6); return true; }
    return false;
  }
  function salincakDokun(d, tur, x, y, O) {
    var cr = d.cr;
    if (tur === 'bas') {
      if (d.faz === 'kur') {
        var p = crPos(0, cr.th[0]);
        if (Math.hypot(x - p.x, y - p.y) < CR.r + 56) { cr.tut = true; cr.w[0] = 0; cr.rel = false; cr.tepe = false; cr.ring = false; ses(O, 'al', 0.5); salincakSur(d, x, y); return; }
      }
      if (Math.abs(x - GX) < 150 && y > GY - 460 && y < GY + 30) { zurafaTikla(d, O); return; }
      if (Math.hypot(x - CR.bx, y - CR.by) < 70) { cr.bellW.on = true; cr.bellW.t = 0; ses(O, 'zil', 0.6); ef(O, 'pirilti', CR.bx, CR.by - 20, { adet: 5 }); return; }
      for (var i = 1; i < 5; i++) { var q = crPos(i, cr.th[i]); if (Math.hypot(x - q.x, y - q.y) < CR.r + 20) { cr.fl[i] = 1; ses(O, 'tik', 0.4); return; } }
    } else if (tur === 'surukle') { if (cr.tut) salincakSur(d, x, y); }
    else if (tur === 'birak') {
      if (cr.tut) {
        cr.tut = false; cr.w[0] = 0;
        if (cr.th[0] < -12 * Math.PI / 180) { cr.rel = true; cr.tepe = false; cr.cT = 0; ses(O, 'birak', 0.5); d.mood = 'dusun'; d.moodT = 0; }
        else { cr.rel = false; }
      }
    }
  }
  function salincakSur(d, x, y) {
    var cr = d.cr, dx = x - CR.px0, dy = y - CR.py, a;
    if (dy < 30) a = dx < 0 ? -CR.max : 0; else a = Math.atan2(dx, dy);
    cr.th[0] = cl(a, -CR.max, 0);
  }
  function salincakGuncelle(d, dt, O) {
    var cr = d.cr, i, e;
    if (d.faz === 'kur' || d.faz === 'kazandi' || d.faz === 'hop') {
      crAdim(d, dt);
      for (i = 0; i < cr.ev.length; i++) {
        e = cr.ev[i]; var p = crPos(e.i, cr.th[e.i]), strong = e.rel > 150;
        cr.fl[e.i] = 1; cr.fl[e.i + 1] = 1;
        ses(O, strong ? 'carp' : 'tok', strong ? 0.8 : 0.4); if (strong && e.i === 0) ef(O, 'pirilti', p.x + CR.r, p.y - 4, { adet: 6 });
      }
      cr.ev.length = 0;
    }
    for (i = 0; i < 5; i++) if (cr.fl[i] > 0) cr.fl[i] = Math.max(0, cr.fl[i] - dt * 3);
    if (cr.bellW.on) cr.bellW.t += dt;
    if (d.faz === 'kur' && cr.rel) {
      cr.cT += dt;
      var p5 = crPos(4, cr.th[4]), dist = Math.hypot(p5.x - CR.bx, p5.y - CR.by);
      if (dist < CR.r + CR.ring && !cr.tut) {
        cr.bellW.on = true; cr.bellW.t = 0; cr.ring = true;
        ses(O, 'zil', 0.9); ef(O, 'muzik', CR.bx, CR.by - 50, {}); ef(O, 'pirilti', CR.bx, CR.by, { adet: 10 });
        kazanBasla(d, O); cr.rel = false;
      } else {
        if (cr.th[4] > 3 * Math.PI / 180) cr.tepe = true;
        if (cr.tepe && cr.w[4] <= 0 && cr.th[4] > 0 || cr.cT > 7) {   // en yüksek noktadan döndü: zile ulaşamadı
          cr.rel = false; d.faz = 'hop'; d.yanlis = true; d.mood = 'uzgun'; d.moodT = 1.4;
          O.hoppala(CR.bx - 120, CR.by - 60 + EYO);
        }
      }
    }
    if (d.faz === 'kazandi') {
      d.kazT += dt; var kt = d.kazT;
      if (kt > 0.35 && d.kfx === 0) { d.kfx = 1; ef(O, 'kazan', CR.bx, CR.by - 60, {}); ef(O, 'konfeti', GX - 120, 420, { adet: 28 }); ses(O, 'can', 0.6); ef(O, 'kalp', GX - 80, GY - 380, {}); ses(O, 'zurafa', 0.8); }
      if (kt > 0.9 && d.kfx === 1) { d.kfx = 2; ef(O, 'kalp', GX - 20, GY - 330, {}); ef(O, 'muzik', CR.bx - 80, CR.by - 120, {}); ef(O, 'konfeti', 900, 400, { adet: 24 }); }
      if (kt > 1.5 && d.kfx === 2) { d.kfx = 3; ef(O, 'pirilti', GX - 70, GY - 300, { adet: 12 }); }
      if (!d.kazVerildi && kt > 2.1) { d.kazVerildi = true; O.kazandi(); }
    }
  }

  // TEST: aynı fizik işleviyle bir atışı baştan sona koşar (ekransız): {x: hedef topun son yeri, ic: halıda mı}
  function deneSim(n, tip, slot) {
    var C = cfg(n), d = { n: n, C: C, balls: [], ev: [], sh: { tip: tip, slot: slot || 0 } }, i;
    topKur(d); var sh = atisTop(d);
    if (C.tur === 'atis') { sh.mode = 'lane'; sh.v = C.v0; } else { sh.mode = 'rampa'; sh.ys = yc(sh.x, sh.r); sh.vs = 30; }
    for (i = 0; i < 120 * 14; i++) { atisAdim(d, 1 / 120); d.ev.length = 0; if (i > 40 && durgun(d)) break; }
    var th = hedefTop(d); return { x: Math.round(th.x * 10) / 10, ic: th.x >= C.hal[0] && th.x <= C.hal[1], s: Math.round(sh.x * 10) / 10, sn: i };
  }
  global.ADA_CARPISMA = { LV: LV, TOP: TOP, CR: CR, RMP: RMP, deneSim: deneSim };
  global.ADALAR = global.ADALAR || [];
  global.ADALAR.push(ADA);
})(window);
