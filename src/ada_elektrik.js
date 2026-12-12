/* Feza'nın Keşif Treni — Ampul Kasabası (sira 16, bölüm 76–80). Sözleşme: SPEC.md §3, PLAN100.md §2.
   Kural: akım pilden çıkıp telden geçer, yol baştan sona tamamsa ampul yanar. Metal geçirir, tahta/plastik geçirmez. Düğme aç-kapa.
   76 Ampulü yak (boşluğa tel)   77 Hangi kaşık? (metal / tahta)   78 Düğme (tel + düğmeye bas)
   79 Uyanık pil (uykulu pil / gülen pil; lambalar sırayla yanar)   80 Kasaba aydınlansın (iki boşluk + düğme; bütün kasaba yanar)
   Fizik yok: kendi basit, belirli (rastgelesiz) simülasyonumuz. Akım yolu: yumuşak sarı ışık noktaları. Kıvılcım/çarpılma yok. */
(function (global) {
  'use strict';
  var KON = '#2b4a6b', TAU = Math.PI * 2;
  var DY = 90;     // devre + ağaç ev sahnede bu kadar aşağı oturtulur (sahne dengesi: boş alt kısım yok)
  var BGY = 50;    // arka plandaki ufuk (evler, çimen) bu kadar aşağıda

  function hata(k, e) { try { global.MF && MF.hata('elektrik ' + k, e); } catch (x) {} }
  function ef(O, tur, x, y, o) { try { O.efekt(tur, x, tur === 'final' ? y : y + DY, o || {}); } catch (e) {} }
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

  /* ------------------------------------------------------------ devre yolu (tek döngü) */
  // pil artısı (üst) → yukarı → sağa (ampul) → aşağı → sola → pil eksisi (alt)
  var PT = [[560, 548], [560, 360], [1500, 360], [1500, 810], [560, 810]];
  var CUM = [0], LT = 0;
  (function () { for (var i = 0; i < 4; i++) { LT += Math.abs(PT[i + 1][0] - PT[i][0]) + Math.abs(PT[i + 1][1] - PT[i][1]); CUM.push(LT); } })();
  function yerS(s) {
    s = cl(s, 0, LT);
    for (var i = 0; i < 4; i++) if (s <= CUM[i + 1]) {
      var u = (s - CUM[i]) / (CUM[i + 1] - CUM[i]);
      return { x: PT[i][0] + (PT[i + 1][0] - PT[i][0]) * u, y: PT[i][1] + (PT[i + 1][1] - PT[i][1]) * u };
    }
    return { x: PT[4][0], y: PT[4][1] };
  }
  function sUst(x) { return CUM[1] + (x - PT[1][0]); }
  function sAlt(x) { return CUM[3] + (PT[3][0] - x); }
  function yolCiz(c, a, b) {   // yolun a..b parçasını çizgi olarak çizer
    if (b <= a) return;
    var p = yerS(a), i;
    c.beginPath(); c.moveTo(p.x, p.y);
    for (i = 1; i < 4; i++) if (CUM[i] > a && CUM[i] < b) c.lineTo(PT[i][0], PT[i][1]);
    p = yerS(b); c.lineTo(p.x, p.y);
  }
  var YARI = 105;                 // boşluğun yarı genişliği
  var CAPX = 1215, CAPY = 360;    // ampul başlığı (telin üstünde)
  var S_CAP = sUst(CAPX);
  var HX = 1270, HY = 545;        // ağaç kovuğu
  var AKIS = 900;                 // ışığın yolda ilerleme hızı (ampul/lamba yanması için)
  var DV = 300, ARALIK = 80;      // ışık noktaları hızı ve sıklığı

  /* ------------------------------------------------------------ bölüm ayarları */
  var TIP = {
    tel:      { iletken: true },
    mkasik:   { iletken: true },
    manahtar: { iletken: true },
    tkasik:   { iletken: false },
    pkasik:   { iletken: false }
  };
  var SEV = {
    1: { yuvalar: [{ x: 1000, y: 810, yon: 'a' }], tepsi: [['tel', 1]], dogru: [['tel']] },
    2: { yuvalar: [{ x: 1000, y: 810, yon: 'a' }], tepsi: [['tkasik', 1], ['mkasik', 1]], dogru: [['mkasik']] },
    3: { yuvalar: [{ x: 860, y: 810, yon: 'a' }], dugme: { x: 1250, y: 810 }, tepsi: [['tel', 1]], dogru: [['tel']] },
    4: { yuvalar: [], pilBos: true, lamba: [720, 860, 1000], tepsi: [['bpil', 1], ['pil', 1]], dogru: [] },
    5: { yuvalar: [{ x: 850, y: 360, yon: 'u' }, { x: 980, y: 810, yon: 'a' }], dugme: { x: 1250, y: 810 }, lamba: [650, 1010, 1085],
         tepsi: [['pkasik', 1], ['manahtar', 1], ['mkasik', 1]], dogru: [['mkasik', 'manahtar'], ['manahtar', 'mkasik']] }
  };
  function cfg(n) { return SEV[n] || SEV[1]; }
  function yuvaS(y) {   // boşluğun akış sırasındaki başı / sonu (yol uzunluğu)
    if (y.yon === 'u') return { a: sUst(y.x - YARI), b: sUst(y.x + YARI) };
    return { a: sAlt(y.x + YARI), b: sAlt(y.x - YARI) };
  }
  var PIL = { x: 560, y: 680 };   // pil gövdesi merkezi

  /* ------------------------------------------------------------ renk ve ışık parçaları */
  var SPR = {};
  function sprite(ad, r, stops) {
    if (SPR[ad]) return SPR[ad];
    var cv = document.createElement('canvas'); cv.width = cv.height = r * 2; var g = cv.getContext('2d');
    var gr = g.createRadialGradient(r, r, 0, r, r, r);
    for (var i = 0; i < stops.length; i++) gr.addColorStop(stops[i][0], stops[i][1]);
    g.fillStyle = gr; g.fillRect(0, 0, r * 2, r * 2); SPR[ad] = cv; return cv;
  }
  function isikSpr() { return sprite('isik', 64, [[0, 'rgba(255,244,170,0.95)'], [0.25, 'rgba(255,226,110,0.6)'], [0.6, 'rgba(255,206,80,0.18)'], [1, 'rgba(255,200,70,0)']]); }
  function noktaSpr() { return sprite('nokta', 32, [[0, 'rgba(255,255,255,1)'], [0.28, 'rgba(255,246,150,1)'], [0.55, 'rgba(255,214,60,0.65)'], [1, 'rgba(255,200,40,0)']]); }
  function renkSpr(h) { return sprite('r' + h, 48, [[0, 'rgba(255,255,255,0.95)'], [0.3, h], [1, 'rgba(255,255,255,0)']]); }
  function parla(c, x, y, r, a) {   // yumuşak sarı ışık lekesi
    if (a <= 0.01) return;
    c.save(); c.globalAlpha = Math.min(1, a); c.drawImage(isikSpr(), x - r, y - r, r * 2, r * 2); c.restore();
  }

  /* ------------------------------------------------------------ eşyalar (kendi çizimimiz) */
  var KAS = {
    m: { bowl: '#d6e6f7', hand: '#b4c8e0', hi: 'rgba(255,255,255,0.9)', line: '#8fa6c4' },
    t: { bowl: '#f3c08f', hand: '#eab07a', hi: 'rgba(255,255,255,0.55)', line: '#cf8f56' },
    p: { bowl: '#88e3c6', hand: '#6fd6b4', hi: 'rgba(255,255,255,0.8)', line: '#4fb996' }
  };
  function kasik(c, tur, t, par) {
    var K = KAS[tur];
    c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = 4.5; c.strokeStyle = KON;
    c.fillStyle = K.hand; yuv(c, -60, -14, 216, 28, 14); c.fill(); c.stroke();
    c.fillStyle = K.bowl; c.beginPath(); c.ellipse(-108, 0, 64, 44, 0, 0, TAU); c.fill(); c.stroke();
    c.save(); c.beginPath(); c.ellipse(-108, 0, 61, 41, 0, 0, TAU); c.clip();
    c.strokeStyle = K.line; c.globalAlpha = 0.55;
    if (tur === 't') { c.lineWidth = 3; for (var i = 0; i < 3; i++) { c.beginPath(); c.ellipse(-108, 0, 18 + i * 17, 10 + i * 10, 0, 0.4, 5.6); c.stroke(); } }
    c.restore(); c.globalAlpha = 1;
    c.fillStyle = K.hi; c.beginPath(); c.ellipse(-124, -14, 22, 9, -0.35, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(-30, -4, 36, 4.5, 0, 0, TAU); c.fill();
    if (tur === 't') { c.strokeStyle = K.line; c.lineWidth = 2.6; c.beginPath(); c.moveTo(20, 6); c.lineTo(100, 6); c.moveTo(50, -5); c.lineTo(120, -5); c.stroke(); }
    if (tur === 'm' && par > 0) {   // iletirken metal hafifçe parlar
      var u = (t * 0.9) % 1.6, px = -150 + u * 260;
      c.save(); c.globalAlpha = 0.85 * par * (u < 1.2 ? 1 : 0); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(px, -22); c.lineTo(px + 22, -22); c.lineTo(px + 6, 22); c.lineTo(px - 16, 22); c.closePath(); c.fill(); c.restore();
    }
  }
  function anahtar(c, t, par) {
    c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = 4.5; c.strokeStyle = KON;
    c.fillStyle = '#c9d7e8'; yuv(c, -70, -11, 220, 22, 11); c.fill(); c.stroke();
    c.fillStyle = '#c9d7e8'; yuv(c, 96, 8, 20, 36, 8); c.fill(); c.stroke(); yuv(c, 126, 8, 20, 28, 8); c.fill(); c.stroke();
    c.fillStyle = '#e3ecf6'; c.beginPath(); c.arc(-112, 0, 46, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#f2fbff'; c.beginPath(); c.arc(-112, 0, 20, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.9)'; c.beginPath(); c.ellipse(-128, -24, 18, 8, -0.5, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(20, -4, 40, 4.5, 0, 0, TAU); c.fill();
    if (par > 0) {
      var u = (t * 0.9) % 1.6, px = -150 + u * 280;
      c.save(); c.globalAlpha = 0.85 * par * (u < 1.2 ? 1 : 0); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(px, -22); c.lineTo(px + 22, -22); c.lineTo(px + 6, 22); c.lineTo(px - 16, 22); c.closePath(); c.fill(); c.restore();
    }
  }
  function telParca(c, t, par) {
    c.lineJoin = 'round'; c.lineCap = 'round';
    c.strokeStyle = KON; c.lineWidth = 30; c.beginPath(); c.moveTo(-105, 0); c.lineTo(105, 0); c.stroke();
    c.strokeStyle = '#9db7ea'; c.lineWidth = 19; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 5; c.beginPath(); c.moveTo(-96, -5); c.lineTo(96, -5); c.stroke();
    var i;
    for (i = -1; i <= 1; i += 2) {
      c.fillStyle = '#e3ecf6'; c.strokeStyle = KON; c.lineWidth = 4.5; c.beginPath(); c.arc(i * 105, 0, 19, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.arc(i * 105 - 4, -5, 5, 0, TAU); c.fill();
    }
  }
  function parcaCiz(c, tip, x, y, s, t, par, aci) {
    c.save(); c.translate(x, y); if (aci) c.rotate(aci); c.scale(s, s);
    if (tip === 'tel') telParca(c, t, par);
    else if (tip === 'mkasik') kasik(c, 'm', t, par);
    else if (tip === 'tkasik') kasik(c, 't', t, 0);
    else if (tip === 'pkasik') kasik(c, 'p', t, 0);
    else if (tip === 'manahtar') anahtar(c, t, par);
    else if (tip === 'pil' || tip === 'bpil') pilCiz(c, 0, 0, 0.8, tip === 'pil' ? 1 : 0, t);
    c.restore();
  }
  var YERLES = { tel: { sc: 1, ox: 0 }, mkasik: { sc: 0.66, ox: 5 }, tkasik: { sc: 0.66, ox: 5 }, pkasik: { sc: 0.66, ox: 5 }, manahtar: { sc: 0.66, ox: 4 } };
  function yerles(tip) { return YERLES[tip] || YERLES.tel; }
  function tepsiIkon(tip) {
    return function (c, r) {
      if (tip === 'pil' || tip === 'bpil') { pilCiz(c, 0, 0, r / 170, tip === 'pil' ? 1 : 0, 0); return; }
      if (tip === 'tel') {
        c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; var u = r / 100;
        c.beginPath(); c.moveTo(-70 * u, 36 * u); c.bezierCurveTo(-40 * u, -46 * u, 10 * u, 60 * u, 70 * u, -34 * u);
        c.strokeStyle = KON; c.lineWidth = 30 * u; c.stroke(); c.strokeStyle = '#9db7ea'; c.lineWidth = 18 * u; c.stroke();
        c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 4 * u; c.save(); c.translate(-2 * u, -4 * u); c.stroke(); c.restore();
        [[-70, 36], [70, -34]].forEach(function (q) { c.fillStyle = '#e3ecf6'; c.strokeStyle = KON; c.lineWidth = 5 * u; c.beginPath(); c.arc(q[0] * u, q[1] * u, 17 * u, 0, TAU); c.fill(); c.stroke(); });
        c.restore(); return;
      }
      var s = (r * 1.75) / 330;
      c.save(); c.scale(s, s); c.translate(-10, 0); parcaCiz(c, tip, 0, 0, 1, 0, 0); c.restore();
    };
  }

  /* pil: gövde (x,y) merkez, 130×230 */
  function pilCiz(c, x, y, s, uyanik, t) {
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = KON; c.lineWidth = 5;
    var govde = uyanik ? '#7fe0b8' : '#cdd3e6', ust = uyanik ? '#ff8a7a' : '#bcc3da', metal = uyanik ? '#dfe9f4' : '#d3d9e6';
    c.fillStyle = metal; yuv(c, -26, -150, 52, 40, 12); c.fill(); c.stroke();            // artı ucu
    c.fillStyle = 'rgba(255,255,255,0.85)'; yuv(c, -16, -143, 14, 9, 4); c.fill();
    c.fillStyle = govde; yuv(c, -66, -122, 132, 246, 34); c.fill(); c.stroke();
    c.save(); yuv(c, -66, -122, 132, 246, 34); c.clip();
    c.fillStyle = ust; c.fillRect(-70, -126, 140, 58); c.fillStyle = 'rgba(40,70,110,0.14)'; c.fillRect(-70, -70, 140, 8);
    c.fillStyle = uyanik ? '#5fcfa3' : '#bcc4db'; c.fillRect(-70, 60, 140, 70);
    c.fillStyle = 'rgba(255,255,255,0.5)'; yuv(c, -52, -112, 18, 220, 9); c.fill();
    c.restore();
    c.strokeStyle = KON; c.lineWidth = 5; yuv(c, -66, -122, 132, 246, 34); c.stroke();
    // yüz
    var bl = ((t * 0.37) % 1) > 0.965;
    if (uyanik) {
      c.fillStyle = '#fff'; c.lineWidth = 3.4; c.strokeStyle = KON;
      [-26, 26].forEach(function (ex) { if (bl) { c.beginPath(); c.moveTo(ex - 12, -2); c.lineTo(ex + 12, -2); c.stroke(); } else { c.beginPath(); c.arc(ex, -4, 15, 0, TAU); c.fill(); c.stroke(); c.fillStyle = KON; c.beginPath(); c.arc(ex + 2, -2, 7.5, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + 5, -6, 2.8, 0, TAU); c.fill(); } });
      c.strokeStyle = KON; c.lineWidth = 3.6; c.fillStyle = '#ff8a7a'; c.beginPath(); c.arc(0, 22, 15, 0.1, Math.PI - 0.1); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,110,140,0.5)'; c.beginPath(); c.ellipse(-44, 20, 11, 7, 0, 0, TAU); c.ellipse(44, 20, 11, 7, 0, 0, TAU); c.fill();
      // parıltılar
      var k, a; c.fillStyle = '#fff6b0'; c.strokeStyle = 'rgba(255,255,255,0)';
      for (k = 0; k < 3; k++) { a = 0.5 + 0.5 * Math.sin(t * 2.4 + k * 2.1); c.globalAlpha = 0.35 + 0.6 * a; var px = [-88, 84, 76][k], py = [-70, -20, 70][k], r0 = 7 + 5 * a; c.beginPath(); c.moveTo(px, py - r0 * 1.6); c.lineTo(px + r0 * 0.4, py - r0 * 0.4); c.lineTo(px + r0 * 1.6, py); c.lineTo(px + r0 * 0.4, py + r0 * 0.4); c.lineTo(px, py + r0 * 1.6); c.lineTo(px - r0 * 0.4, py + r0 * 0.4); c.lineTo(px - r0 * 1.6, py); c.lineTo(px - r0 * 0.4, py - r0 * 0.4); c.closePath(); c.fill(); }
      c.globalAlpha = 1;
    } else {
      c.strokeStyle = KON; c.lineWidth = 3.6;
      [-26, 26].forEach(function (ex) { c.beginPath(); c.arc(ex, -6, 13, 0.15, Math.PI - 0.15); c.stroke(); });
      c.beginPath(); c.moveTo(-9, 30); c.lineTo(9, 30); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.7)'; var bu = 0.5 + 0.5 * Math.sin(t * 1.4);
      c.lineWidth = 3; c.strokeStyle = 'rgba(43,74,107,0.6)'; c.beginPath(); c.arc(30, 28, 5 + 9 * bu, 0, TAU); c.fill(); c.stroke();
    }
    c.restore();
  }

  /* ampul: cam merkezi (x,y), b = parlaklık 0..1 */
  function ampulCiz(c, x, y, s, b, t) {
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
    if (b > 0.02) {   // yumuşak ışınlar
      c.save(); c.globalAlpha = 0.5 * b; c.strokeStyle = '#fff0a0'; c.lineWidth = 9;
      for (var k = 0; k < 9; k++) { var a = Math.PI * 0.12 + k * Math.PI * 0.095 + Math.PI * 0.5 - 0.5, r1 = 82 + 4 * Math.sin(t * 2 + k), r2 = r1 + 24; c.beginPath(); c.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); c.lineTo(Math.cos(a) * r2, Math.sin(a) * r2); c.stroke(); }
      c.restore();
    }
    c.beginPath(); c.moveTo(-23, -84); c.bezierCurveTo(-23, -60, -60, -42, -60, 0); c.arc(0, 0, 60, Math.PI, 0, true);
    c.lineTo(60, 0); c.bezierCurveTo(60, -42, 23, -60, 23, -84); c.closePath();
    // (yukarıdaki yol kafa karıştırmasın: gerçek cam yolu aşağıda)
    c.beginPath(); c.moveTo(-23, -84); c.bezierCurveTo(-23, -62, -60, -44, -60, -2); c.arc(0, -2, 60, Math.PI, 0, true);
    c.bezierCurveTo(60, -44, 23, -62, 23, -84); c.closePath();
    var gr = c.createRadialGradient(0, -6, 4, 0, -6, 66);
    gr.addColorStop(0, kar('#f1f7ff', '#fffdf0', b)); gr.addColorStop(0.55, kar('#e4effc', '#ffeb72', b)); gr.addColorStop(1, kar('#cfe0f5', '#ffc94a', b));
    c.fillStyle = gr; c.fill(); c.lineWidth = 5; c.strokeStyle = KON; c.stroke();
    // iç tel
    c.lineWidth = 3.4; c.strokeStyle = b > 0.3 ? kar('#e0a020', '#ff9a1e', b) : 'rgba(43,74,107,0.55)';
    c.beginPath(); c.moveTo(-12, -84); c.lineTo(-12, -34); c.quadraticCurveTo(-24, -14, -8, -12); c.quadraticCurveTo(6, -10, 0, -26); c.quadraticCurveTo(12, -12, 16, -34); c.lineTo(12, -84); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.ellipse(-30, -20, 11, 22, 0.5, 0, TAU); c.fill();
    c.restore();
  }
  function basCiz(c, x, y, s) {   // ampul başlığı: gümüş mavi, telin üstünde
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = KON; c.lineWidth = 5;
    c.fillStyle = '#d3dff0'; yuv(c, -34, 6, 68, 28, 10); c.fill(); c.stroke();
    c.fillStyle = '#e8f0fa'; yuv(c, -42, -26, 84, 40, 14); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(43,74,107,0.4)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-26, 16); c.lineTo(26, 16); c.moveTo(-26, 24); c.lineTo(26, 24); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.9)'; yuv(c, -34, -20, 30, 8, 4); c.fill();
    c.restore();
  }

  /* düğme kutusu: tel kutunun içinden geçer; basınca yanar */
  function dugmeCiz(c, x, y, acik, t, tp) {
    var pop = tp > 0 ? Math.sin(Math.min(1, (t - tp) / 0.35) * Math.PI) * 0.1 : 0;
    c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = 'rgba(40,70,110,0.16)'; c.beginPath(); c.ellipse(0, 52, 120, 14, 0, 0, TAU); c.fill();
    c.strokeStyle = KON; c.lineWidth = 5; c.fillStyle = '#b9a6ff'; yuv(c, -96, -34, 192, 82, 30); c.fill(); c.stroke();
    c.fillStyle = '#d3c6ff'; yuv(c, -88, -28, 176, 36, 18); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.55)'; yuv(c, -76, -24, 90, 8, 4); c.fill();
    c.strokeStyle = KON; c.lineWidth = 5; yuv(c, -96, -34, 192, 82, 30); c.stroke();
    // minik gösterge ışığı
    c.fillStyle = acik ? '#ffe45a' : '#e7e1f7'; c.beginPath(); c.arc(-62, 22, 11, 0, TAU); c.fill(); c.lineWidth = 3.4; c.stroke();
    if (acik) { c.fillStyle = 'rgba(255,240,150,0.5)'; c.beginPath(); c.arc(-62, 22, 21, 0, TAU); c.fill(); }
    // büyük düğme
    var by = acik ? -48 : -66;
    c.fillStyle = acik ? '#d9544a' : '#c9473e'; yuv(c, -42, -46, 84, 22, 10); c.fill(); c.lineWidth = 4; c.stroke();
    c.save(); c.translate(0, by - pop * 40); c.scale(1 + pop * 0.6, 1 - pop);
    c.fillStyle = acik ? '#ffd45c' : '#ff7e6e'; c.beginPath(); c.ellipse(0, 0, 46, 28, 0, 0, TAU); c.fill(); c.lineWidth = 5; c.stroke();
    c.fillStyle = acik ? '#fff0a8' : '#ff9d90'; c.beginPath(); c.ellipse(0, -5, 34, 18, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.ellipse(-16, -12, 12, 5, -0.4, 0, TAU); c.fill();
    c.restore();
    c.restore();
  }

  /* ------------------------------------------------------------ sincap */
  function sincap(c, x, y, s, t, mod, aydin) {
    var hop = mod === 'sevin' ? -Math.abs(Math.sin(t * 6)) * 24 : (mod === 'gul' ? -Math.abs(Math.sin(t * 9)) * 16 : 0);
    var egim = mod === 'dusun' ? 0.2 : 0, sev = mod === 'sevin' || mod === 'gul';
    var bl = ((t * 0.31) % 1) > 0.955;
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = KON; c.lineWidth = 4.5;
    c.fillStyle = 'rgba(40,70,110,0.18)'; c.beginPath(); c.ellipse(0, 4, 62 - hop * 0.3, 11, 0, 0, TAU); c.fill();
    c.translate(0, hop);
    // kuyruk
    var sw = Math.sin(t * 1.7) * 0.05 + (sev ? Math.sin(t * 8) * 0.1 : 0);
    c.save(); c.translate(34, -28); c.rotate(sw);   // sırtından yukarı kıvrılan, kovuğa sığan tombul kuyruk
    c.fillStyle = '#f2a35e'; c.beginPath(); c.moveTo(0, 8); c.bezierCurveTo(56, 12, 74, -36, 64, -92); c.bezierCurveTo(58, -138, 52, -178, 14, -184); c.bezierCurveTo(-8, -184, -12, -160, 6, -150); c.bezierCurveTo(26, -138, 30, -112, 26, -84); c.bezierCurveTo(22, -50, 4, -34, -18, -30); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ffd5a6'; c.beginPath(); c.moveTo(34, -64); c.bezierCurveTo(52, -90, 52, -130, 38, -158); c.bezierCurveTo(30, -150, 28, -132, 30, -112); c.bezierCurveTo(32, -92, 30, -78, 34, -64); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 6; c.beginPath(); c.moveTo(14, -2); c.bezierCurveTo(50, 0, 62, -38, 52, -88); c.stroke();
    c.restore();
    c.strokeStyle = KON; c.lineWidth = 4.5;
    // ayaklar
    c.fillStyle = '#e8873c'; c.beginPath(); c.ellipse(-26, -2, 22, 11, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.ellipse(20, -2, 22, 11, 0, 0, TAU); c.fill(); c.stroke();
    // gövde
    c.fillStyle = '#f29a52'; c.beginPath(); c.ellipse(0, -56, 50, 60, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#fff0d6'; c.beginPath(); c.ellipse(-8, -50, 28, 40, 0, 0, TAU); c.fill();
    // kolları: meşe palamudu tutuyor (sevinince havada)
    var ay = sev ? -86 - Math.abs(Math.sin(t * 6)) * 10 : -52;
    c.fillStyle = '#f29a52';
    c.beginPath(); c.ellipse(-34, ay + (sev ? -6 : 8), 13, 22, sev ? -0.5 : 0.5, 0, TAU); c.fill(); c.stroke();
    if (!sev) {
      c.fillStyle = '#e8b27a'; c.beginPath(); c.ellipse(-44, -40, 17, 21, 0.2, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = '#c98f5f'; c.beginPath(); c.ellipse(-44, -54, 20, 10, 0.2, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#f29a52'; c.beginPath(); c.ellipse(-30, -46, 12, 14, 0.3, 0, TAU); c.fill(); c.stroke();
    } else {
      c.beginPath(); c.ellipse(34, ay + 2, 13, 22, 0.5, 0, TAU); c.fill(); c.stroke();
    }
    // baş
    c.save(); c.translate(-6, -128); c.rotate(egim);
    c.fillStyle = '#f29a52';
    c.beginPath(); c.moveTo(-36, -34); c.lineTo(-44, -76); c.lineTo(-12, -48); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(24, -36); c.lineTo(36, -78); c.lineTo(52, -34); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ffb4b4'; c.beginPath(); c.moveTo(-34, -42); c.lineTo(-39, -64); c.lineTo(-22, -48); c.closePath(); c.fill();
    c.fillStyle = '#f29a52'; c.beginPath(); c.arc(8, 0, 46, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#fff0d6'; c.beginPath(); c.ellipse(4, 12, 32, 25, 0, 0, TAU); c.fill();
    // gözler (ampule bakar)
    var lx = mod === 'dusun' ? -4 : -3, ly = mod === 'dusun' ? -5 : -1;
    [-14, 26].forEach(function (ex) {
      if (sev || bl) { c.lineWidth = 3.6; c.strokeStyle = KON; c.beginPath(); if (sev) c.arc(ex, -4, 9, Math.PI * 1.1, Math.PI * 1.9); else { c.moveTo(ex - 9, -4); c.lineTo(ex + 9, -4); } c.stroke(); }
      else { c.fillStyle = '#fff'; c.lineWidth = 3.2; c.strokeStyle = KON; c.beginPath(); c.arc(ex, -4, 12, 0, TAU); c.fill(); c.stroke(); c.fillStyle = KON; c.beginPath(); c.arc(ex + lx, -4 + ly, 6.2, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + lx + 2.4, -6.4 + ly, 2.2, 0, TAU); c.fill(); }
    });
    c.fillStyle = 'rgba(255,110,140,0.5)'; c.beginPath(); c.ellipse(-26, 14, 9, 6, 0, 0, TAU); c.ellipse(44, 14, 9, 6, 0, 0, TAU); c.fill();
    c.fillStyle = '#7a4a3a'; c.beginPath(); c.ellipse(6, 10, 7, 5, 0, 0, TAU); c.fill();
    c.strokeStyle = KON; c.lineWidth = 3.2;
    if (sev) { c.fillStyle = '#ff8a7a'; c.beginPath(); c.arc(6, 18, 11, 0.1, Math.PI - 0.1); c.closePath(); c.fill(); c.stroke(); }
    else { c.beginPath(); c.arc(6, 14, 8, 0.3, Math.PI - 0.3); c.stroke(); }
    c.fillStyle = '#fff'; yuv(c, -1, sev ? 26 : 21, 8, 9, 3); c.fill(); c.lineWidth = 2; c.stroke(); yuv(c, 7, sev ? 26 : 21, 8, 9, 3); c.fill(); c.stroke();
    c.restore();
    c.restore();
  }
  var KALP_RENK = '#ff6f8f';
  function kalpCiz(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = KON; c.fillStyle = KALP_RENK;
    c.beginPath(); c.moveTo(0, 22); c.bezierCurveTo(-34, -2, -26, -30, -10, -28); c.bezierCurveTo(-3, -27, 0, -20, 0, -16);
    c.bezierCurveTo(0, -20, 3, -27, 10, -28); c.bezierCurveTo(26, -30, 34, -2, 0, 22); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(-12, -16, 6, 3.5, -0.7, 0, TAU); c.fill(); c.restore();
  }

  /* ------------------------------------------------------------ ağaç ev, lamba, ev, ışık dizisi */
  var KAPI = [[1085, 400], [1185, 230], [1300, 190], [1420, 240], [1470, 350]];
  function agacCiz(c, ak, t, hedefSev, sincapMod, d) {
    // gölge
    c.fillStyle = 'rgba(40,70,110,0.14)'; c.beginPath(); c.ellipse(1270, 892, 270, 24, 0, 0, TAU); c.fill();
    // gövde
    c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = KON; c.lineWidth = 5.5;
    c.beginPath(); c.moveTo(1010, 892); c.bezierCurveTo(1100, 872, 1092, 720, 1088, 580); c.bezierCurveTo(1084, 480, 1100, 400, 1116, 330);
    c.lineTo(1424, 330); c.bezierCurveTo(1442, 400, 1458, 480, 1454, 580); c.bezierCurveTo(1450, 720, 1444, 872, 1534, 892); c.closePath();
    c.fillStyle = '#efc19a'; c.fill(); c.stroke();
    c.save(); c.clip();
    c.fillStyle = 'rgba(255,255,255,0.28)'; c.beginPath(); c.moveTo(1120, 340); c.bezierCurveTo(1100, 500, 1110, 700, 1090, 880); c.lineTo(1150, 880); c.bezierCurveTo(1160, 700, 1150, 500, 1176, 340); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(201,143,102,0.55)'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(1400, 400); c.bezierCurveTo(1420, 520, 1410, 640, 1418, 760); c.moveTo(1370, 700); c.bezierCurveTo(1380, 760, 1376, 820, 1384, 870); c.moveTo(1180, 760); c.bezierCurveTo(1170, 800, 1178, 840, 1170, 880); c.stroke();
    c.restore();
    c.strokeStyle = KON; c.lineWidth = 5.5; c.stroke();
    // kovuk
    var hx = HX, hy = HY, rx = 150, ry = 165;
    c.fillStyle = '#d9a07a'; c.beginPath(); c.ellipse(hx, hy, rx + 16, ry + 16, 0, 0, TAU); c.fill(); c.lineWidth = 5.5; c.stroke();
    c.save(); c.beginPath(); c.ellipse(hx, hy, rx, ry, 0, 0, TAU); c.clip();
    var g = c.createRadialGradient(HX - 30, 450, 10, HX, hy, 230);
    g.addColorStop(0, kar('#aab3ec', '#fff6c8', ak)); g.addColorStop(0.55, kar('#8a93d8', '#ffe493', ak)); g.addColorStop(1, kar('#6f78c4', '#ffc85a', ak));
    c.fillStyle = g; c.fillRect(hx - rx, hy - ry, rx * 2, ry * 2);
    // iç eşyalar: yer, yatak yaprağı, çerçeve
    c.fillStyle = kar('#8f97dc', '#ffd98a', ak); c.beginPath(); c.ellipse(hx, 690, 190, 60, 0, 0, TAU); c.fill();
    c.fillStyle = kar('#aeb5ee', '#fff1c4', ak * 0.8); yuv(c, hx - 130, 650, 90, 36, 16); c.fill();
    c.fillStyle = '#9be3a8'; c.beginPath(); c.ellipse(hx - 86, 648, 44, 14, 0, 0, TAU); c.fill(); c.lineWidth = 3; c.stroke();
    c.restore();
    c.strokeStyle = KON; c.lineWidth = 5.5; c.beginPath(); c.ellipse(hx, hy, rx, ry, 0, 0, TAU); c.stroke();
    // sincap (kovuğun içinde)
    c.save(); c.beginPath(); c.ellipse(hx, hy, rx - 2, ry - 2, 0, 0, TAU); c.clip();
    sincap(c, 1325, 706, 1.0, t, sincapMod, ak);
    c.restore();
    // taç
    var yaprak = [[1090, 300, 96], [1176, 214, 108], [1296, 178, 116], [1414, 216, 106], [1488, 304, 88], [1260, 290, 112], [1370, 300, 96], [1160, 316, 80]];
    c.lineWidth = 5.5; c.strokeStyle = KON;
    yaprak.forEach(function (q) { c.beginPath(); c.arc(q[0], q[1], q[2], 0, TAU); c.stroke(); });
    c.fillStyle = '#9be3a8'; yaprak.forEach(function (q) { c.beginPath(); c.arc(q[0], q[1], q[2], 0, TAU); c.fill(); });
    c.fillStyle = '#b4eebd'; c.beginPath(); c.arc(1196, 196, 56, 0, TAU); c.arc(1318, 160, 52, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.ellipse(1150, 170, 36, 14, -0.5, 0, TAU); c.ellipse(1300, 112, 30, 11, -0.4, 0, TAU); c.fill();
    c.fillStyle = '#ffb4c8'; [[1140, 260], [1240, 226], [1380, 180], [1450, 262], [1330, 270]].forEach(function (q) { c.beginPath(); c.arc(q[0], q[1], 10, 0, TAU); c.fill(); c.lineWidth = 3; c.stroke(); });
  }

  /* arka plan evleri (kasaba) */
  var EVLER = [
    { x: -330, y: 802, w: 150, c: 0 }, { x: -130, y: 796, w: 130, c: 1 }, { x: 392, y: 802, w: 118, c: 2 },
    { x: 705, y: 790, w: 100, c: 3 }, { x: 822, y: 790, w: 86, c: 4 }, { x: 934, y: 790, w: 98, c: 5 },
    { x: 1640, y: 806, w: 150, c: 1 }, { x: 1820, y: 800, w: 130, c: 3 }
  ];
  var EV_GOVDE = ['#ffd9b8', '#ffc9d6', '#d3f0dc', '#d6d0f7', '#cde8ff', '#fff0b8'];
  var EV_CATI = ['#ff9a7a', '#ff8fab', '#7fd8b4', '#a99aef', '#6fb7f0', '#ffc24d'];
  function evPenc(e) { var h = e.w * 0.66; return [{ x: e.x - e.w * 0.24, y: e.y - h * 0.58, r: e.w * 0.1 }, { x: e.x + e.w * 0.24, y: e.y - h * 0.58, r: e.w * 0.1 }]; }
  function evCiz(g, e) {
    var w = e.w, h = w * 0.66;
    g.save(); g.translate(e.x, e.y); g.lineJoin = 'round'; g.lineWidth = 3.8; g.strokeStyle = KON;
    g.fillStyle = EV_GOVDE[e.c]; yuv(g, -w / 2, -h, w, h, w * 0.07); g.fill(); g.stroke();
    g.fillStyle = EV_CATI[e.c]; g.beginPath(); g.moveTo(-w * 0.6, -h + 5); g.lineTo(0, -h - w * 0.44); g.lineTo(w * 0.6, -h + 5); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.4)'; g.beginPath(); g.moveTo(-w * 0.46, -h - 2); g.lineTo(-w * 0.04, -h - w * 0.32); g.lineTo(-w * 0.0, -h - w * 0.27); g.lineTo(-w * 0.4, -h + 2); g.closePath(); g.fill();
    g.fillStyle = '#ff8a7a'; yuv(g, -w * 0.1, -h * 0.46, w * 0.2, h * 0.46, w * 0.07); g.fill(); g.stroke();
    g.restore();
  }
  function pencereCiz(g, e, ac, ton) {   // ac: 0 sönük pastel, 1 sarı
    evPenc(e).forEach(function (p) {
      g.fillStyle = ac > 0.5 ? '#ffe27a' : '#cfe6ff'; g.lineWidth = 3.2; g.strokeStyle = KON; g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.fill(); g.stroke();
    });
  }
  function tepe(g, vx0, vx1, bas, amp, renk, f, a, alt) {
    g.fillStyle = renk; g.beginPath(); g.moveTo(vx0, alt);
    for (var x = vx0; x <= vx1 + 30; x += 30) g.lineTo(x, bas - amp * (0.5 + 0.5 * Math.sin(x / f + a)));
    g.lineTo(vx1 + 30, alt); g.closePath(); g.fill();
  }
  function bulutCiz(g, x, y, s) {
    g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(x, y, 44 * s, 0, TAU); g.arc(x + 56 * s, y + 10 * s, 34 * s, 0, TAU); g.arc(x - 54 * s, y + 14 * s, 30 * s, 0, TAU); g.arc(x + 20 * s, y - 24 * s, 34 * s, 0, TAU); g.fill();
  }
  function cicekBas(g, x, y, r, renk) {
    g.lineJoin = 'round'; g.strokeStyle = KON; g.lineWidth = Math.max(2, r * 0.16); g.fillStyle = renk;
    for (var i = 0; i < 5; i++) { var a = i * TAU / 5; g.beginPath(); g.arc(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.48, 0, TAU); g.fill(); g.stroke(); }
    g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(x, y, r * 0.36, 0, TAU); g.fill(); g.stroke();
  }
  function lambaDirek(g, x, y) {   // sokak lambası (sönük, süs)
    g.lineJoin = 'round'; g.lineCap = 'round';
    g.strokeStyle = KON; g.lineWidth = 12; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 150); g.stroke();
    g.strokeStyle = '#c9b8ff'; g.lineWidth = 6; g.stroke();
    g.fillStyle = '#e8f0fa'; g.lineWidth = 3.6; g.strokeStyle = KON; g.beginPath(); g.arc(x, y - 166, 17, 0, TAU); g.fill(); g.stroke();
  }
  function calim(g, x, y, sc, renk, acik) {   // tombul çalı: kontur + parlama + minik çiçekler
    g.save(); g.translate(x, y); g.scale(sc, sc); g.lineJoin = 'round'; g.lineWidth = 4.5; g.strokeStyle = KON;
    var B = [[-70, -34, 44], [-22, -58, 54], [36, -50, 50], [78, -26, 40], [0, -26, 56]];
    B.forEach(function (q) { g.beginPath(); g.arc(q[0], q[1], q[2], 0, TAU); g.stroke(); });
    g.fillStyle = renk; B.forEach(function (q) { g.beginPath(); g.arc(q[0], q[1], q[2], 0, TAU); g.fill(); });
    g.fillStyle = acik; g.beginPath(); g.ellipse(-30, -86, 26, 10, -0.4, 0, TAU); g.ellipse(48, -78, 18, 7, -0.4, 0, TAU); g.fill();
    [[-58, -40, '#ff9fb5'], [8, -70, '#ffd45c'], [60, -44, '#fff'], [-14, -20, '#b9a6ff']].forEach(function (q) { cicekBas(g, q[0], q[1], 9, q[2]); });
    g.restore();
  }
  function citaCiz(g, x0, x1, y) {   // yumuşak renkli çit
    var C = ['#ffd9b8', '#ffc9d6', '#d3f0dc', '#d6d0f7', '#cde8ff', '#fff0b8'], i = 0, x;
    g.lineJoin = 'round'; g.lineWidth = 3.8; g.strokeStyle = KON; g.fillStyle = '#fff7e6';
    yuv(g, x0, y + 24, x1 - x0, 14, 7); g.fill(); g.stroke(); yuv(g, x0, y + 62, x1 - x0, 14, 7); g.fill(); g.stroke();
    for (x = x0 - (x0 % 56) + 28; x < x1; x += 56, i++) {
      g.fillStyle = C[((i % 6) + 6) % 6]; g.beginPath(); g.moveTo(x - 17, y + 96); g.lineTo(x - 17, y + 12); g.quadraticCurveTo(x - 17, y - 4, x, y - 14); g.quadraticCurveTo(x + 17, y - 4, x + 17, y + 12); g.lineTo(x + 17, y + 96); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.55)'; yuv(g, x - 10, y + 6, 7, 52, 3.5); g.fill();
    }
  }
  var onb = { c: null, k: '' };
  function arkaBoya(g, W, H, K) {
    var vx0 = -K.ox / K.s - 80, vx1 = (W - K.ox) / K.s + 80, vy1 = (H - K.oy) / K.s + 80, r = MF.rnd(161), i, x;
    var gr = g.createLinearGradient(0, 0, 0, K.oy + (820 + BGY) * K.s);
    gr.addColorStop(0, '#9fd0f5'); gr.addColorStop(0.5, '#cfe4fb'); gr.addColorStop(1, '#ffe6d6');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.save(); g.setTransform(K.s, 0, 0, K.s, K.ox, K.oy);
    var sg = g.createRadialGradient(210, 150, 20, 210, 150, 240); sg.addColorStop(0, 'rgba(255,244,190,0.9)'); sg.addColorStop(1, 'rgba(255,244,190,0)');
    g.fillStyle = sg; g.beginPath(); g.arc(210, 150, 240, 0, TAU); g.fill();
    g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(210, 150, 62, 0, TAU); g.fill();
    [[420, 120, 1.0], [880, 80, 0.8], [1700, 130, 1.0], [-250, 190, 0.9], [2000, 90, 0.8], [640, 250, 0.6], [1050, -60, 0.9], [-120, -40, 0.8], [1750, -150, 0.9], [420, -190, 0.7]].forEach(function (b) { bulutCiz(g, b[0], b[1], b[2]); });
    g.translate(0, BGY);
    tepe(g, vx0, vx1, 640, 120, '#dcd3fa', 210, 0.7, 960);
    tepe(g, vx0, vx1, 720, 90, '#f9d5e6', 170, 2.1, 960);
    tepe(g, vx0, vx1, 790, 60, '#c3ecd0', 140, 4.0, 960);
    for (i = 0; i < EVLER.length; i++) { g.globalAlpha = i >= 3 && i <= 5 ? 0.78 : 1; evCiz(g, EVLER[i]); } g.globalAlpha = 1;
    for (i = 0; i < EVLER.length; i++) pencereCiz(g, EVLER[i], 0);
    lambaDirek(g, 340, 802); lambaDirek(g, 1610, 806);
    // çimen
    var zg = g.createLinearGradient(0, 800, 0, 1150); zg.addColorStop(0, '#c9f0d2'); zg.addColorStop(1, '#a6e3bb');
    g.fillStyle = zg; g.fillRect(vx0, 802, vx1 - vx0, vy1 - 802);
    g.fillStyle = KON; g.fillRect(vx0, 800, vx1 - vx0, 3);
    g.fillStyle = '#fff2d2'; g.fillRect(vx0, 884, vx1 - vx0, 40);
    g.fillStyle = 'rgba(43,74,107,0.22)'; g.fillRect(vx0, 882, vx1 - vx0, 3); g.fillRect(vx0, 924, vx1 - vx0, 3);
    var sp = ['#ff9fb5', '#ffd45c', '#8fd3f4', '#b9a6ff', '#ffffff'];
    for (x = vx0 - (vx0 % 90); x < vx1; x += 90) cicekBas(g, x + r() * 40, 830 + r() * 40, 9 + r() * 4, sp[Math.abs((x / 90) | 0) % 5]);
    for (x = vx0 - (vx0 % 70); x < vx1; x += 70) { g.globalAlpha = 0.6; cicekBas(g, x + r() * 40, 940 + r() * 130, 8 + r() * 4, sp[Math.abs((x / 70) | 0) % 5]); } g.globalAlpha = 1;
    // alt çayır: çit, çalılar, yumuşak çiçek tarlası (tepsi kalkınca da sahne dolu görünsün)
    for (x = vx0 - (vx0 % 80); x < vx1; x += 80) { g.globalAlpha = 0.75; cicekBas(g, x + r() * 50, 1085 + r() * 30, 9 + r() * 4, sp[Math.abs((x / 80) | 0) % 5]); } g.globalAlpha = 1;
    citaCiz(g, vx0, vx1, 1100);
    var CR = ['#8fdca2', '#7fd8b4', '#a4e6a8'], CA = ['rgba(255,255,255,0.45)', 'rgba(255,255,255,0.4)', 'rgba(255,255,255,0.5)'], k = 0;
    for (x = vx0 - (vx0 % 300) - 120; x < vx1 + 120; x += 300, k++) calim(g, x + 40 + r() * 70, 1300 + r() * 20, 1.05 + r() * 0.35, CR[((k % 3) + 3) % 3], CA[((k % 3) + 3) % 3]);
    for (x = vx0 - (vx0 % 110); x < vx1; x += 110) { g.globalAlpha = 0.85; cicekBas(g, x + r() * 60, 1190 + r() * 70, 10 + r() * 4, sp[Math.abs((x / 110) | 0) % 5]); } g.globalAlpha = 1;
    g.restore();
  }
  function arkaCiz(ctx, W, H, K, t) {
    var key = W + 'x' + H + ':' + Math.round(K.s * 1000) + ':' + Math.round(K.ox) + ':' + Math.round(K.oy);
    if (onb.k !== key) { var c = document.createElement('canvas'); c.width = W; c.height = H; arkaBoya(c.getContext('2d'), W, H, K); onb.c = c; onb.k = key; }
    ctx.drawImage(onb.c, 0, 0);
    var i;   // yavaş süzülen minik ışık tozları
    var r = MF.rnd(91);
    for (i = 0; i < 9; i++) {
      var x0 = r() * W, y0 = r() * H * 0.7, ph = r() * 6.3, s = 3 + r() * 4;
      ctx.globalAlpha = 0.45; ctx.fillStyle = '#fff6b8'; ctx.beginPath(); ctx.arc(x0 + Math.sin(t * 0.4 + ph) * 16, (y0 + t * (6 + r() * 6)) % (H * 0.7), s, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  /* lamba (yolda asılı küçük ampul) */
  function lambaCiz(c, x, y, b, t) {
    c.save(); c.translate(x, y);
    if (b > 0.02) parla(c, 0, 52, 110, b * 0.85);
    c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = KON; c.lineWidth = 4;
    c.fillStyle = '#e8f0fa'; yuv(c, -15, 8, 30, 20, 6); c.fill(); c.stroke();
    c.beginPath(); c.arc(0, 54, 26, 0, TAU);
    var gr = c.createRadialGradient(0, 52, 2, 0, 52, 28); gr.addColorStop(0, kar('#f1f7ff', '#fffdf0', b)); gr.addColorStop(1, kar('#d5e5f8', '#ffd24f', b));
    c.fillStyle = gr; c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.ellipse(-9, 44, 6, 9, 0.5, 0, TAU); c.fill();
    c.restore();
  }
  /* süs ışık dizisi (gökte) */
  var DIZI = { x0: -320, x1: 1060, y: 110, sark: 70, n: 15 };
  var DIZI_R = ['#ff9fb5', '#ffd45c', '#8fd3f4', '#b9a6ff', '#7fd8b4'];
  function diziNokta(i) { var u = i / DIZI.n; return { x: DIZI.x0 + (DIZI.x1 - DIZI.x0) * u, y: DIZI.y + 30 * u + DIZI.sark * 4 * u * (1 - u) }; }
  function diziCiz(c, b, t) {
    var i, p;
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = KON; c.lineWidth = 4; c.beginPath();
    for (i = 0; i <= 40; i++) { var u = i / 40; var x = DIZI.x0 + (DIZI.x1 - DIZI.x0) * u, y = DIZI.y + 30 * u + DIZI.sark * 4 * u * (1 - u); if (i) c.lineTo(x, y); else c.moveTo(x, y); }
    c.stroke();
    for (i = 1; i < DIZI.n; i++) {
      p = diziNokta(i); var k = cl(b * 1.3 - i / DIZI.n * 0.3, 0, 1), col = DIZI_R[i % 5];
      if (k > 0.02) { c.globalAlpha = k * 0.9; c.drawImage(renkSpr(col), p.x - 52, p.y + 18 - 52, 104, 104); c.globalAlpha = 1; }
      c.fillStyle = kar('#eef3fb', col, k); c.lineWidth = 3.4; c.beginPath(); c.arc(p.x, p.y + 20, 14, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.arc(p.x - 4, p.y + 15, 4, 0, TAU); c.fill();
    }
    c.restore();
  }

  /* ------------------------------------------------------------ yardımcı mantık */
  function iletken(tip) { return !!(tip && TIP[tip] && TIP[tip].iletken); }
  function engeller(d) {   // yolu kesen yerler (akış sırasına göre)
    var l = [], i, y, sl;
    if (d.pil !== 'pil') l.push({ s: 0, tur: 'pil' });
    for (i = 0; i < d.yuvalar.length; i++) {
      y = d.yuvalar[i]; sl = yuvaS(y);
      if (!y.tip) l.push({ s: sl.a, tur: 'bos', i: i });
      else if (!iletken(y.tip)) l.push({ s: sl.a, tur: 'madde', i: i });
    }
    if (d.dugme && !d.dugme.acik) l.push({ s: sAlt(d.dugme.x + 96), tur: 'dugme' });
    l.sort(function (a, b) { return a.s - b.s; });
    return l;
  }
  function yanlisVar(d) { return d.pil === 'bpil' || d.yuvalar.some(function (y) { return y.tip && !iletken(y.tip); }); }
  function bosVar(d) { return d.pil == null || d.yuvalar.some(function (y) { return !y.tip; }); }
  function yuvaBul(d, x, y) {
    var best = -1, bd = 250, i;
    for (i = 0; i < d.yuvalar.length; i++) { var q = d.yuvalar[i], dd = Math.hypot(x - q.x, y - q.y); if (dd < bd) { bd = dd; best = i; } }
    return best;
  }
  function pilYakin(x, y) { return Math.hypot(x - PIL.x, y - PIL.y) < 270; }
  function dugmeYakin(d, x, y) { return d.dugme && Math.hypot(x - d.dugme.x, y - (d.dugme.y - 30)) < 105; }

  function sonrakiHamle(d, O) {
    var c = cfg(d.n), i, tip;
    if (c.pilBos && d.pil !== 'pil') return { k: 't', tip: 'pil', x: PIL.x, y: PIL.y };
    for (i = 0; i < d.yuvalar.length; i++) if (!d.yuvalar[i].tip) {
      var dg = c.dogru[i] || ['tel']; tip = dg[0];
      for (var j = 0; j < dg.length; j++) if (O.tepsiSayi('el_' + dg[j]) > 0) { tip = dg[j]; break; }
      return { k: 't', tip: tip, x: d.yuvalar[i].x, y: d.yuvalar[i].y };
    }
    for (i = 0; i < d.yuvalar.length; i++) if (d.yuvalar[i].tip && !iletken(d.yuvalar[i].tip)) return { k: 'c', x: d.yuvalar[i].x, y: d.yuvalar[i].y };
    if (d.pil === 'bpil') return { k: 'c', x: PIL.x, y: PIL.y };
    if (d.dugme && !d.dugme.acik) return { k: 'd', x: d.dugme.x, y: d.dugme.y - 40 };
    return null;
  }
  function tepsiNok(O, tip) {
    try { var A = global.ARAYUZ, tp = A && A.tepsiNoktasi && A.tepsiNoktasi('el_' + tip); return tp && O.ekranSahne(tp.x, tp.y); } catch (e) { return null; }
  }
  function ipucuGoster(d, O) {
    var mv = sonrakiHamle(d, O); if (!mv) return;
    var tp, my = mv.y + DY;   // ekran sahnesindeki gerçek yer
    if (mv.k === 't') { O.ipucu(mv.x, my, 120); tp = tepsiNok(O, mv.tip); if (tp) O.gosterEl(tp.x, tp.y, mv.x, my); }
    else if (mv.k === 'd') { O.ipucu(mv.x, my, 110); O.gosterEl(mv.x - 70, my + 150, mv.x - 8, my + 30); }
    else if (mv.k === 'c') { O.ipucu(mv.x, my, 120); tp = null; var wr = d.yuvalar.filter(function (y) { return y.tip && !iletken(y.tip); })[0]; var tt = wr ? wr.tip : 'bpil'; tp = tepsiNok(O, tt); if (tp) O.gosterEl(mv.x, my, tp.x, tp.y); }
  }
  function ipucuVer(d, O) {
    try {
      var esik = (O.bolum && O.bolum.ipucuSonra) || 2;
      if (O.deneme >= esik || (O.bolum && O.bolum.yerGoster && O.deneme >= 1)) ipucuGoster(d, O);
    } catch (e) { hata('ipucu', e); }
  }
  function elDurdur(d, O) { try { if (d.hn && d.hn.ph) { O.gosterEl(null); O.ipucuSil(); } } catch (e) {} if (d.hn) { d.hn.ph = 0; d.hn.idle = 0; } }
  function elGuncelle(d, dt, O) {
    var hn = d.hn || (d.hn = { ph: 0, idle: 0, ilk: true, t: 0 });
    if (d.faz !== 'kur' || d.otoOn) { hn.ph = 0; hn.idle = 0; return; }
    if (d.el) { if (hn.ph) elDurdur(d, O); hn.idle = 0; return; }
    if (hn.ph === 0) {
      hn.idle += dt;
      var esik = O.adaNo === 1 ? (hn.ilk ? 3 : 5) : 8;
      if (hn.idle >= esik) { hn.ilk = false; hn.ph = 1; hn.t = 0; try { ipucuGoster(d, O); } catch (e) { hata('el', e); } }
    } else {
      hn.t += dt;
      if (hn.t >= 3.6) { try { O.gosterEl(null); O.ipucuSil(); } catch (e) {} hn.ph = 0; hn.idle = 0; }
    }
  }

  function koy(d, O, i, tip, fx, fy) {
    var y = d.yuvalar[i]; y.tip = tip; y.tp = d.t;
    y.fx = fx == null ? y.x : fx; y.fy = fy == null ? y.y - 80 : fy;
    ses(O, 'yapis', 0.6); ef(O, 'pirilti', y.x, y.y - 20, { adet: 5, renk: '#fff2a8' });
    if (!iletken(tip)) { d.sqD = d.t; ef(O, 'toz', y.x + (y.yon === 'u' ? -YARI : YARI), y.y, { adet: 3, renk: '#e8dcc8' }); }
  }
  function pilKoy(d, O, tip, fx, fy) {
    d.pil = tip; d.pilTp = d.t; d.pilFx = fx == null ? PIL.x : fx; d.pilFy = fy == null ? PIL.y - 60 : fy; ses(O, 'yapis', 0.6); if (tip === 'pil') ef(O, 'pirilti', PIL.x, PIL.y - 20, { adet: 6, renk: '#fff2a8' });
    if (tip === 'bpil') d.sqD = d.t;
  }
  function tepsiyeVer(O, tip) { try { O.tepsiArtir('el_' + tip); } catch (e) {} }
  function dugmeBas(d, O) {
    var u = d.dugme; u.acik = !u.acik; u.tp = d.t; ses(O, 'tik', 0.8); ses(O, u.acik ? 'yapis' : 'tok', 0.5);
    ef(O, 'pirilti', u.x, u.y - 50, { adet: 4, renk: '#fff2a8' });
  }

  /* ------------------------------------------------------------ kazanma / kutlama */
  function kazanBasla(d, O) {
    d.faz = 'kazandi'; d.kazT = 0; d.kazVerildi = false; d.olay = 0;
    try { O.feza('sevin'); } catch (e) {}
    ef(O, 'kazan', HX, 520, { r: 300 }); ef(O, 'kalp', HX - 40, 380, {});
    ses(O, 'can', 0.6); ses(O, 'sincap', 0.8);
  }
  var KUTLA = [
    [0.5, function (d, O) { ef(O, 'konfeti', HX, 330, { adet: 40 }); ef(O, 'kalp', HX + 60, 400, { adet: 5 }); }],
    [1.1, function (d, O) { ef(O, 'havai', 900, 200, { renk: '#ffd45c', olcek: 1.6 }); ses(O, 'zil', 0.6); }],
    [1.7, function (d, O) { ef(O, 'pirilti', HX, 420, { adet: 24, renk: '#fff2a8' }); ef(O, 'elektrik', 880, 300, {}); }],
    [2.3, function (d, O) { ef(O, 'havai', 1600, 220, { renk: '#ff9fb5', olcek: 1.6 }); ef(O, 'konfeti', 700, 300, { adet: 30 }); }]
  ];
  var KUTLA5 = [
    [0.3, function (d, O) { ef(O, 'havai', 700, 230, { renk: '#ffd45c', olcek: 2 }); ef(O, 'elektrik', 700, 300, {}); }],
    [0.9, function (d, O) { ef(O, 'havai', 1600, 260, { renk: '#ff9fb5', olcek: 2 }); ef(O, 'havai', 200, 300, { renk: '#8fd3f4', olcek: 1.8 }); ses(O, 'zil', 0.6); }],
    [1.5, function (d, O) { ef(O, 'konfeti', 900, 250, { adet: 60 }); ef(O, 'kalp', HX, 400, { adet: 6 }); ef(O, 'elektrik', 1700, 320, {}); }],
    [2.2, function (d, O) { ef(O, 'havai', 1000, 180, { renk: '#b9a6ff', olcek: 2.2 }); ef(O, 'havai', 1400, 150, { renk: '#7fd8b4', olcek: 2 }); ses(O, 'can', 0.6); }],
    [3.0, function (d, O) { ef(O, 'final', 0, 0, {}); ef(O, 'konfeti', 600, 260, { adet: 60 }); }]
  ];

  /* ------------------------------------------------------------ otomatik (test) */
  function otoAdim(d, O) {
    var c = cfg(d.n), q = d.otoK;
    if (!q || !q.length) { return; }
    var a = q.shift(), i, dg, tip, j;
    if (a.k === 'pil') {
      if (d.pil && d.pil !== 'pil') { tepsiyeVer(O, d.pil); d.pil = null; }
      try { O.tepsiAzalt('el_pil'); } catch (e) {} pilKoy(d, O, 'pil');
    } else if (a.k === 'yuva') {
      var y = d.yuvalar[a.i];
      if (y.tip && !iletken(y.tip)) { tepsiyeVer(O, y.tip); y.tip = null; }
      if (!y.tip) {
        dg = c.dogru[a.i] || ['tel']; tip = null;
        for (j = 0; j < dg.length; j++) if (O.tepsiSayi('el_' + dg[j]) > 0) { tip = dg[j]; break; }
        if (tip) { try { O.tepsiAzalt('el_' + tip); } catch (e) {} koy(d, O, a.i, tip); }
      }
    } else if (a.k === 'dugme') { if (d.dugme && !d.dugme.acik) dugmeBas(d, O); }
  }

  /* ------------------------------------------------------------ ikonlar */
  function bolumIkon(n) {
    return function (c, r) {
      try {
        c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
        if (n === 1) { c.translate(0, -r * 0.05); ampulCiz(c, 0, 0, r / 100, 1, 0); parla(c, 0, 0, r * 1.2, 0.6); ampulCiz(c, 0, 0, r / 100, 1, 0); basCiz(c, 0, -r * 0.88, r / 105); }
        else if (n === 2) { c.rotate(-0.5); c.save(); c.translate(-r * 0.05, -r * 0.34); c.scale(r * 1.7 / 330, r * 1.7 / 330); kasik(c, 't', 0, 0); c.restore(); c.save(); c.translate(-r * 0.05, r * 0.36); c.scale(r * 1.7 / 330, r * 1.7 / 330); kasik(c, 'm', 0, 0); c.restore(); }
        else if (n === 3) { c.translate(0, r * 0.12); c.scale(r / 130, r / 130); dugmeCiz(c, 0, 0, true, 0, 0); }
        else if (n === 4) { pilCiz(c, 0, 0, r / 160, 1, 0.4); }
        else {
          c.translate(0, r * 0.3);
          [[-0.62, 0.62, 2], [0.62, 0.62, 3], [0, 0.78, 1]].forEach(function (q) { var e = { x: q[0] * r, y: q[2] === 1 ? r * 0.55 : r * 0.5, w: q[1] * r, c: q[2] === 1 ? 5 : q[2] === 2 ? 2 : 3 }; evCiz(c, e); pencereCiz(c, e, 1); });
          parla(c, 0, -r * 0.55, r * 1.0, 0.9); ampulCiz(c, 0, -r * 0.5, r / 200, 1, 0); basCiz(c, 0, -r * 0.5 - r * 0.48, r / 200);
        }
        c.restore();
      } catch (e) { hata('ikon', e); }
    };
  }

  /* ------------------------------------------------------------ ADA */
  var ADA = {
    id: 'elektrik', sira: 16, ad: 'Ampul Kasabası', renk: '#ffcf3a',
    ikon: function (ctx, r) {
      try {
        ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        var g = ctx.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#9fcdf5'); g.addColorStop(1, '#ffe3d2');
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = g; ctx.fill();
        ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r - 1, 0, TAU); ctx.clip();
        ctx.fillStyle = '#c3ecd0'; ctx.beginPath(); ctx.ellipse(0, r * 0.98, r * 1.3, r * 0.42, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#9be3a8'; ctx.strokeStyle = KON; ctx.lineWidth = Math.max(2, r * 0.05);
        ctx.beginPath(); ctx.arc(-r * 0.55, -r * 0.15, r * 0.5, 0, TAU); ctx.arc(r * 0.55, -r * 0.12, r * 0.46, 0, TAU); ctx.fill();
        var yg = r * 0.1, sc = r / 120;
        parla(ctx, 0, yg, r * 1.25, 0.95);
        ampulCiz(ctx, 0, yg, sc, 1, 0); basCiz(ctx, 0, yg - 97 * sc, sc * 0.95);
        ctx.restore(); ctx.restore();
      } catch (e) { hata('ada ikon', e); }
    },
    arkaPlan: function (ctx, W, H, K, t) { try { arkaCiz(ctx, W, H, K, t); } catch (e) { hata('arkaPlan', e); } },
    bolumler: [
      { adNo: 1, ikon: bolumIkon(1), ad: 'Ampulü yak', sesler: { giris: 'elektrik1_giris', ogret: 'elektrik1_ogret', ipucu: 'elektrik1_ipucu', bitis: 'elektrik1_bitis' }, yerGoster: true, ipucuSonra: 1, dikeyOdak: { x0: 430, x1: 1600 } },
      { adNo: 2, ikon: bolumIkon(2), ad: 'Hangi kaşık?', sesler: { giris: 'elektrik2_giris', ogret: 'elektrik2_ogret', ipucu: 'elektrik2_ipucu', bitis: 'elektrik2_bitis' }, yerGoster: true, ipucuSonra: 1, dikeyOdak: { x0: 430, x1: 1600 } },
      { adNo: 3, ikon: bolumIkon(3), ad: 'Düğme', sesler: { giris: 'elektrik3_giris', ogret: 'elektrik3_ogret', ipucu: 'elektrik3_ipucu', bitis: 'elektrik3_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 430, x1: 1600 } },
      { adNo: 4, ikon: bolumIkon(4), ad: 'Uyanık pil', sesler: { giris: 'elektrik4_giris', ogret: 'elektrik4_ogret', ipucu: 'elektrik4_ipucu', bitis: 'elektrik4_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 430, x1: 1600 } },
      { adNo: 5, ikon: bolumIkon(5), ad: 'Kasaba aydınlansın', sesler: { giris: 'elektrik5_giris', ogret: 'elektrik5_ogret', ipucu: 'elektrik5_ipucu', bitis: 'elektrik5_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 430, x1: 1600 } }
    ],

    baslat: function (n, O) {
      var c = cfg(n);
      var d = {
        n: n, t: 0, faz: 'kur', yuvalar: c.yuvalar.map(function (y) { return { x: y.x, y: y.y, yon: y.yon, tip: null, tp: -99, fx: y.x, fy: y.y }; }),
        dugme: c.dugme ? { x: c.dugme.x, y: c.dugme.y, acik: false, tp: -9 } : null,
        pil: c.pilBos ? null : 'pil', pilTp: -99, pilFx: PIL.x, pilFy: PIL.y, lamba: (c.lamba || []).map(function (x) { return { x: x, b: 0 }; }),
        dots: [], spT: 0, el: null, hn: null, sb: 0, kapali: false, litT: 0, bulb: 0, kasaba: 0, evler: EVLER.map(function () { return 0; }), parladi: false,
        winT: 0, yanT: 0, kazT: 0, kazVerildi: false, olay: 0, sqD: -9, sqT: -9, sqTik: -9, otoOn: false, otoK: null, otoW: 0, bl: []
      };
      try {
        O.tepsi(c.tepsi.map(function (e) { return { tip: 'el_' + e[0], adet: e[1], ikon: tepsiIkon(e[0]) }; }));
        O.calistirVar(false);
        ipucuVer(d, O);
      } catch (e) { hata('baslat', e); }
      ADA._d = d;   // hata ayıklama
      return d;
    },

    guncelle: function (d, dt, O) {
      try {
        d.t += dt;
        elGuncelle(d, dt, O);
        var i, bl = engeller(d), kap = bl.length === 0, c = cfg(d.n), dd;
        d.bl = bl;
        if (d.faz === 'kazandi') kap = true;   // kutlamada ışık kalıcı
        if (kap && !d.kapali) { d.kapali = true; d.litT = 0; ses(O, 'tik', 0.4); dotInce(d); }
        if (!kap && d.kapali) { d.kapali = false; d.litT = 0; }
        if (kap) d.litT += dt;
        d.sb = d.faz === 'kazandi' ? LT : (bl.length ? bl[0].s : LT);
        // ışık noktaları
        dotGuncelle(d, dt, kap);
        // ampul, lambalar, kasaba
        var hedef = kap && d.litT * AKIS >= S_CAP ? 1 : 0, k = Math.min(1, dt * (hedef ? 7 : 9));
        d.bulb += (hedef - d.bulb) * k;
        for (i = 0; i < d.lamba.length; i++) { var ls = sUst(d.lamba[i].x); d.lamba[i].b += (((kap && d.litT * AKIS >= ls) ? 1 : 0) - d.lamba[i].b) * k; }
        var kh = (c.lamba && kap && d.litT * AKIS >= S_CAP + 120) ? 1 : 0; d.kasaba += (kh - d.kasaba) * Math.min(1, dt * 3);
        for (i = 0; i < d.evler.length; i++) { var eh2 = (d.n === 5 && kap && d.litT > 0.9 + i * 0.22) ? 1 : 0; d.evler[i] += (eh2 - d.evler[i]) * Math.min(1, dt * 5); }
        if (d.bulb > 0.5 && !d.parladi) {
          d.parladi = true; d.sqT = d.t;
          ef(O, 'isik', HX - 30, 450, { r: 120 }); ef(O, 'elektrik', 1175, 650, {}); ses(O, 'isik', 0.7); ses(O, 'can', 0.35);
        }
        if (d.bulb < 0.15 && d.parladi) d.parladi = false;
        // oto
        if (d.otoOn && d.faz === 'kur') { d.otoW -= dt; if (d.otoW <= 0) { otoAdim(d, O); d.otoW = 0.55; } }
        if (d.faz === 'kur') {
          // yanlış yol: tel/kaşık/pil uygun değil
          if (!kap && yanlisVar(d)) d.yanT += dt; else d.yanT = 0;
          if (d.yanT > (bosVar(d) ? 7 : 1.7)) { d.faz = 'hop'; d.yanT = 0; ses(O, 'tok', 0.4); O.hoppala(); return; }
          // kazanma: ışık kalıcı yanınca
          if (kap && d.bulb > 0.92) d.winT += dt; else d.winT = 0;
          if (d.winT > 1.3) kazanBasla(d, O);
        } else if (d.faz === 'kazandi') {
          d.kazT += dt;
          var L = d.n === 5 ? KUTLA5 : KUTLA;
          while (d.olay < L.length && d.kazT >= L[d.olay][0]) { L[d.olay][1](d, O); d.olay++; }
          if (d.kazT > 0.5 && !d.tepsiKalk) { d.tepsiKalk = true; try { O.tepsi([]); } catch (e) {} }
          if (!d.kazVerildi && d.kazT > (d.n === 5 ? 3.3 : 1.7)) { d.kazVerildi = true; O.kazandi(); }
        }
      } catch (e) { hata('guncelle', e); }
    },

    ciz: function (d, c, O) {
      try {
        var t = d.t, i, b = d.bulb, kaz = d.faz === 'kazandi';
        var sq = kaz || d.winT > 0.01 ? 'sevin' : (t - d.sqT < 1.4 && d.sqT > 0 ? 'sevin' : (t - d.sqD < 2.2 && d.sqD > 0 ? 'dusun' : (t - d.sqTik < 0.9 && d.sqTik > 0 ? 'gul' : 'bekle')));
        if (b > 0.6 && sq === 'bekle') sq = 'gul';
        var BIG = 4000;
        c.save();
        // akşam (ışıkların önemi): yumuşak lacivert-lila örtü
        c.fillStyle = 'rgba(86,90,170,' + (d.n === 5 ? 0.2 : 0.11) + ')'; c.fillRect(-BIG, -BIG, BIG * 2 + 1600, BIG * 2 + 1000);
        c.translate(0, DY);
        // ışık dizisi (süs) ve kasaba pencereleri
        diziCiz(c, d.n >= 4 ? d.kasaba : 0, t);
        if (d.n >= 4) {
          for (i = 0; i < EVLER.length; i++) {
            var ev = EVLER[i], a = d.evler[i];
            if (a > 0.02) { c.save(); c.translate(0, BGY - DY); parla(c, ev.x, ev.y - ev.w * 0.45, ev.w * 1.2, a * 0.7); pencereCiz(c, ev, a > 0.5 ? 1 : 0); c.restore(); }
          }
        }
        // ağaç ev + sincap
        parla(c, HX, HY, 420, b * 0.55);
        agacCiz(c, b, t, b, sq, d);
        // yol (kablo)
        ADA._yol(d, c, t);
        // sincap sevgisi kalpleri
        // ampul
        var by = 462 + Math.sin(t * 1.6) * 2 * (1 - b);
        parla(c, CAPX, by, 250, b);
        ampulCiz(c, CAPX, by, 1.05, b, t);
        basCiz(c, CAPX, CAPY, 1.0);
        // lambalar
        for (i = 0; i < d.lamba.length; i++) lambaCiz(c, d.lamba[i].x, CAPY + 6, d.lamba[i].b, t);
        // sürüklenen
        if (d.el) {
          var e0 = d.el, ek = e0.s0 == null ? 1 : es((t - e0.t0) / 0.15), esc = e0.s0 == null ? 1 : e0.s0 + (1 - e0.s0) * ek;
          c.save(); c.shadowColor = 'rgba(0,0,0,0.25)'; c.shadowBlur = 12; c.shadowOffsetY = 8;
          if (e0.tip === 'pil' || e0.tip === 'bpil') pilCiz(c, e0.x, e0.y - 10, 0.9 + 0.05 * ek, e0.tip === 'pil' ? 1 : 0, t);
          else parcaCiz(c, e0.tip, e0.x, e0.y - 10, esc, t, 0);
          c.restore();
        }
        c.restore();
      } catch (e) { hata('ciz', e); }
    },

    _yol: function (d, c, t) {
      var i, y, sl, cuts = [], kap = d.kapali || d.faz === 'kazandi';
      for (i = 0; i < d.yuvalar.length; i++) { sl = yuvaS(d.yuvalar[i]); cuts.push([sl.a, sl.b]); }
      cuts.sort(function (a, b) { return a[0] - b[0]; });
      var parcalar = [], p0 = 0;
      for (i = 0; i < cuts.length; i++) { parcalar.push([p0, cuts[i][0]]); p0 = cuts[i][1]; }
      parcalar.push([p0, LT]);
      c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
      // yanan yol: kabloların altında yumuşak sarı ışık
      if (d.bulb > 0.02) {
        c.globalAlpha = d.bulb * 0.5; c.strokeStyle = 'rgba(255,226,120,1)'; c.lineWidth = 56;
        parcalar.forEach(function (q) { yolCiz(c, q[0], q[1]); c.stroke(); });
        c.globalAlpha = 1;
      }
      c.strokeStyle = KON; c.lineWidth = 30; parcalar.forEach(function (q) { yolCiz(c, q[0], q[1]); c.stroke(); });
      c.strokeStyle = '#9db7ea'; c.lineWidth = 19; parcalar.forEach(function (q) { yolCiz(c, q[0], q[1]); c.stroke(); });
      c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 5; c.save(); c.translate(-2, -4); parcalar.forEach(function (q) { yolCiz(c, q[0], q[1]); c.stroke(); }); c.restore();
      c.restore();
      // boşluk uçları + parçalar
      for (i = 0; i < d.yuvalar.length; i++) {
        y = d.yuvalar[i];
        if (!y.tip && d.faz === 'kur') {   // boş yuva: nazik, nabız gibi sarı halka
          var nab = 0.5 + 0.5 * Math.sin(d.t * 3.4);
          c.save(); c.setLineDash([16, 12]); c.lineDashOffset = -d.t * 14; c.lineWidth = 6; c.strokeStyle = 'rgba(255,190,40,' + (0.5 + 0.4 * nab).toFixed(3) + ')';
          c.fillStyle = 'rgba(255,240,170,0.28)'; yuv(c, y.x - 150, y.y - 52, 300, 104, 40); c.fill(); c.stroke(); c.restore();
        }
        // uç başlıkları (kabloyu tutan yuvarlak kelepçeler): parçanın altında kalır
        [-1, 1].forEach(function (sg) {
          var ex = y.x + sg * YARI, ey = y.y;
          c.fillStyle = '#e3ecf6'; c.strokeStyle = KON; c.lineWidth = 4.5; c.beginPath(); c.arc(ex, ey, 17, 0, TAU); c.fill(); c.stroke();
          c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.arc(ex - 4, ey - 5, 5, 0, TAU); c.fill();
        });
        if (y.tip) {
          var yb = (!iletken(y.tip) && d.t - d.sqD < 0.9) ? Math.sin((d.t - d.sqD) * 30) * 5 * (1 - (d.t - d.sqD) / 0.9) : 0;
          var yl = yerles(y.tip), gu = Math.min(1, (d.t - y.tp) / 0.32), gk = gu < 1 ? kolayGeri(gu) : 1;
          var gx = y.fx + (y.x - y.fx) * gk, gy = y.fy + (y.y - y.fy) * gk, gs = 1 + (yl.sc - 1) * gk;
          parcaCiz(c, y.tip, gx + yl.ox * gs + yb, gy, gs, d.t, d.bulb, 0);
        }
      }
      // düğme
      if (d.dugme) dugmeCiz(c, d.dugme.x, d.dugme.y, d.dugme.acik, d.t, d.dugme.tp);
      // pil
      ADA._pil(d, c, t);
      // ışık noktaları
      var k, di = noktaSpr(), D = d.dots;
      for (k = 0; k < D.length; k++) {
        var q = D[k]; if (q.a < 0.02) continue;
        var pp = yerS(q.s), sc = 30 + 6 * Math.sin(t * 5 + k);
        c.globalAlpha = q.a; c.drawImage(di, pp.x - sc, pp.y - sc, sc * 2, sc * 2);
      }
      c.globalAlpha = 1;
    },
    _pil: function (d, c, t) {
      if (d.pil) {
        var pgu = Math.min(1, (d.t - d.pilTp) / 0.32), pgk = pgu < 1 ? kolayGeri(pgu) : 1;
        var px = d.pilFx + (PIL.x - d.pilFx) * pgk, py = d.pilFy + (PIL.y - d.pilFy) * pgk, ps = 0.95 + (0.9 - 0.95) * pgk;
        c.fillStyle = 'rgba(40,70,110,0.16)'; c.beginPath(); c.ellipse(px, PIL.y + 132, 90 * Math.max(0.4, ps), 14, 0, 0, TAU); c.fill();
        var shk = (d.pil === 'bpil' && d.t - d.sqD < 0.9) ? Math.sin((d.t - d.sqD) * 30) * 4 * (1 - (d.t - d.sqD) / 0.9) : 0;
        pilCiz(c, px + shk, py, ps, d.pil === 'pil' ? 1 : 0, d.t);
      } else if (d.faz === 'kur') {   // boş pil yuvası
        var nab = 0.5 + 0.5 * Math.sin(d.t * 3.4);
        c.save(); c.setLineDash([16, 12]); c.lineDashOffset = -d.t * 14; c.lineWidth = 6; c.strokeStyle = 'rgba(255,190,40,' + (0.5 + 0.4 * nab).toFixed(3) + ')';
        c.fillStyle = 'rgba(255,240,170,0.28)'; yuv(c, PIL.x - 82, PIL.y - 130, 164, 270, 44); c.fill(); c.stroke(); c.restore();
        c.save(); c.globalAlpha = 0.22; pilCiz(c, PIL.x, PIL.y, 0.9, 1, 0); c.restore();
      }
    },

    dokun: function (d, tur, x, y, O) {
      try {
        y -= DY;   // sahne içeriği DY kadar aşağı oturtuldu
        if (tur === 'bas' || tur === 'surukle') elDurdur(d, O);
        if (d.faz !== 'kur') {
          if (tur === 'bas' && d.faz === 'kazandi') ADA._tikla(d, O, x, y);
          return;
        }
        if (tur === 'bas') {
          var i;
          if (dugmeYakin(d, x, y)) { dugmeBas(d, O); return; }
          for (i = 0; i < d.yuvalar.length; i++) {
            var q = d.yuvalar[i];
            if (q.tip && Math.abs(x - q.x) < 160 && Math.abs(y - q.y) < 70) { d.el = { tip: q.tip, x: x, y: y, t0: d.t, s0: yerles(q.tip).sc }; q.tip = null; ses(O, 'al', 0.6); return; }
          }
          if (d.pil && Math.abs(x - PIL.x) < 90 && Math.abs(y - PIL.y) < 140 && cfg(d.n).pilBos) { d.el = { tip: d.pil, x: x, y: y, t0: d.t, s0: 0.9 }; d.pil = null; ses(O, 'al', 0.6); return; }
          ADA._tikla(d, O, x, y);
        } else if (tur === 'surukle') {
          if (d.el) { d.el.x = x; d.el.y = y; }
        } else if (tur === 'birak') {
          if (!d.el) return;
          var el = d.el; d.el = null;
          if (el.tip === 'pil' || el.tip === 'bpil') {
            if (pilYakin(x, y) && cfg(d.n).pilBos) {
              if (d.pil) tepsiyeVer(O, d.pil);
              pilKoy(d, O, el.tip, x, y - 10);
            } else { tepsiyeVer(O, el.tip); ses(O, 'tik', 0.4); }
          } else {
            var yi = yuvaBul(d, x, y);
            if (yi >= 0) {
              var eski = d.yuvalar[yi].tip; if (eski) tepsiyeVer(O, eski);
              koy(d, O, yi, el.tip, x, y - 10);
            } else { tepsiyeVer(O, el.tip); ses(O, 'tik', 0.4); }
          }
        }
      } catch (e) { hata('dokun', e); }
    },
    _tikla: function (d, O, x, y) {   // sincapa ya da ampule dokununca sevinç
      if (Math.hypot(x - 1325, y - 610) < 125 || Math.hypot(x - CAPX, y - 450) < 90) {
        d.sqTik = d.t; ef(O, 'kalp', 1325, 520, {}); ses(O, 'sincap', 0.7); ses(O, 'tik', 0.5); return true;
      }
      return false;
    },

    tepsidenAl: function (d, tip, x, y, O) {
      try {
        y -= DY;
        var t = String(tip).replace(/^el_/, '');
        if (d.faz !== 'kur') { try { O.tepsiArtir(tip); } catch (e) {} return; }
        elDurdur(d, O);
        d.el = { tip: t, x: x, y: y };
        try { O.tepsiAzalt(tip); } catch (e) {}
        ses(O, 'al', 0.6);
      } catch (e) { hata('tepsidenAl', e); }
    },

    calistir: function () {},

    sifirla: function (d, O) {
      try {
        elDurdur(d, O);
        d.yuvalar.forEach(function (y) { if (y.tip && !iletken(y.tip)) { tepsiyeVer(O, y.tip); y.tip = null; } });
        if (d.pil === 'bpil') { tepsiyeVer(O, 'bpil'); d.pil = null; }
        if (d.el) { tepsiyeVer(O, d.el.tip); d.el = null; }
        d.faz = 'kur'; d.yanT = 0; d.winT = 0;
        if (d.hn) { d.hn.ph = 0; d.hn.idle = 0; d.hn.ilk = false; }
        ipucuVer(d, O);
      } catch (e) { hata('sifirla', e); }
    },

    oto: function (d, O) {
      try {
        var c = cfg(d.n), q = [], i;
        if (c.pilBos && d.pil !== 'pil') q.push({ k: 'pil' });
        for (i = 0; i < d.yuvalar.length; i++) q.push({ k: 'yuva', i: i });
        if (d.dugme) q.push({ k: 'dugme' });
        d.otoK = q; d.otoOn = true; d.otoW = 0.3;
      } catch (e) { hata('oto', e); }
    },

    ipucu: function (d, O) { try { ipucuGoster(d, O); } catch (e) { hata('ipucu', e); } },

    temizle: function (d, O) { try { O.gosterEl(null); O.ipucuSil(); } catch (e) {} }
  };

  /* ışık noktaları: boşlukta bekler, yol tamamlanınca akar */
  function dotInce(d) {   // yol tamamlanınca bekleyen yığını seyrelt
    var L = d.dots.slice().sort(function (a, b) { return a.s - b.s; }), son = -1e9, yeni = [];
    for (var i = 0; i < L.length; i++) if (L[i].s - son >= ARALIK * 0.9) { yeni.push(L[i]); son = L[i].s; }
    d.dots = yeni;
  }
  function dotGuncelle(d, dt, kap) {
    var D = d.dots, i, q, sb = d.sb;
    if (kap) {
      for (i = D.length - 1; i >= 0; i--) { q = D[i]; q.s += DV * dt; if (q.s >= LT) q.s -= LT; q.a += (1 - q.a) * Math.min(1, dt * 8); q.w = 0; }
      d.spT -= dt;
      if (d.spT <= 0) {
        d.spT = ARALIK / DV;
        var ok = D.length < LT / ARALIK;
        for (i = 0; i < D.length; i++) if (Math.min(D[i].s, LT - D[i].s) < ARALIK * 0.85) { ok = false; break; }
        if (ok) D.push({ s: 0, a: 1, w: 0 });
      }
      return;
    }
    if (sb < 30) { D.length = 0; return; }   // pil yok: akım yok
    D.sort(function (a, b) { return b.s - a.s; });
    var onde = sb - 8;
    for (i = 0; i < D.length; i++) {
      q = D[i];
      var hiz = DV * cl((sb - q.s) / 260, 0.1, 1);
      q.s = Math.min(q.s + hiz * dt, onde);
      onde = q.s - 30;
      var son = sb - 8 - q.s;
      q.a = 0.45 + 0.55 * cl(son / 220, 0, 1);
      if (q.s >= sb - 14) { q.w += dt; if (q.w > 0.9) { q.s = 1e9; } } else q.w = 0;
    }
    for (i = D.length - 1; i >= 0; i--) if (D[i].s > 1e8) D.splice(i, 1);
    d.spT -= dt;
    if (d.spT <= 0) {
      d.spT = 0.34;
      var ilk = D.length ? D[D.length - 1].s : 1e9, kuyruk = 0;
      for (i = 0; i < D.length; i++) if (D[i].s > sb - 260) kuyruk++;
      if (ilk > 34 && kuyruk < 7 && D.length < 90) D.push({ s: 0, a: 0.6, w: 0 });
    }
  }

  global.ADALAR = global.ADALAR || [];
  global.ADALAR.push(ADA);
  global.ADA_ELEKTRIK = ADA;   // hata ayıklama
})(window);
