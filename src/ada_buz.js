/* Feza'nın Keşif Treni — Buz Köyü (sira 14, bölüm 66–70). Sözleşme: SPEC.md §3, PLAN100.md
   Kural: soğuk suyu dondurur (buz köprü/kaydırak), sıcak buzu eritir, gölgedeki kardan adam erimez.
   66 Buz köprü (nehre kar bulutu)   67 Buzdaki balık (güneşi buza getir)   68 Buz kaydırağı (yamaçtaki suyu dondur; güneş yanlış seçim)
   69 Kardan adam (güneş + şemsiye)   70 Buz Köyü şenliği (bulut + güneş + şemsiye, finalde şenlik ışıkları)
   Fizik: kendi basit, belirli simülasyonumuz (Matter yok). Hayvan: kutup ayısı yavrusu. */
(function (global) {
  'use strict';
  var KON = '#2b4a6b', TAU = Math.PI * 2;
  var GY = 790;          // yolun yakın kenarı (ayının bastığı yer)
  var FAR = 72;          // yol şeridinin derinliği (uzak kenar = GY - FAR)
  var BOT = 1500;        // zemin alt sınırı
  var BF = 142;          // ayı burnunun gövde merkezinden uzaklığı (ölçek BS'de)
  var BS = 1.1;          // ayı ölçeği
  var HIZ = 215;         // yürüme hızı (px/sn)

  function hata(k, e) { try { global.MF && MF.hata('buz ' + k, e); } catch (x) {} }
  function ef(O, tur, x, y, o) { try { O.efekt(tur, x, y, o || {}); } catch (e) {} }
  function ses(O, ad, g) { try { O.ses(ad, g); } catch (e) {} }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function es(t) { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }
  function sm(a, b, x) { return es((x - a) / (b - a)); }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function kolayGeri(x) { var u = x - 1; return 1 + 2.7 * u * u * u + 1.7 * u * u; }
  function yuv(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }

  /* ------------------------------------------------------------ bölüm tanımları */
  var SEV = {
    1: { x0: 470, su: { tur: 'nehir', a: 720, b: 1060 }, hedef: { tur: 'anne', x: 1340 }, tepsi: [['soguk', 1]] },
    2: { x0: 470, duvar: { x: 1040, w: 250, h: 300, balik: true }, hedef: { tur: 'balik' }, tepsi: [['gunes', 1]] },
    3: { x0: 480, su: { tur: 'yamac', a: 660, b: 1040 }, hedef: { tur: 'sepet', x: 1450 }, tepsi: [['soguk', 1], ['gunes', 1]] },
    4: { x0: 450, duvar: { x: 1000, w: 160, h: 300 }, kar: { x: 770 }, hedef: { tur: 'anne', x: 1345 }, tepsi: [['gunes', 1], ['semsiye', 1]] },
    5: { x0: 330, su: { tur: 'nehir', a: 550, b: 770 }, duvar: { x: 1030, w: 160, h: 300 }, kar: { x: 850 }, hedef: { tur: 'anne', x: 1345 }, tepsi: [['soguk', 1], ['gunes', 1], ['semsiye', 1]] }
  };
  function cfg(n) { return SEV[n] || SEV[1]; }
  var TIPAD = { soguk: 'bz_soguk', gunes: 'bz_gunes', semsiye: 'bz_semsiye' };
  var AKT = 1;

  // yamaçlı bölümde (68) zemin yüksekliği
  function ter(n, x) { return n === 3 ? GY - 170 * (sm(230, 400, x) - sm(640, 1060, x)) : GY; }
  function egimA(n, x) { return Math.atan2(ter(n, x + 5) - ter(n, x - 5), 10); }

  /* ------------------------------------------------------------ küçük çizimler */
  function kristal(c, x, y, r, a) {   // altı kollu kar tanesi
    c.save(); c.translate(x, y); if (a != null) c.rotate(a); c.lineCap = 'round';
    c.strokeStyle = '#ffffff'; c.lineWidth = Math.max(1.6, r * 0.2);
    var i; c.beginPath();
    for (i = 0; i < 3; i++) { var q = i * Math.PI / 3; c.moveTo(Math.cos(q) * r, Math.sin(q) * r); c.lineTo(-Math.cos(q) * r, -Math.sin(q) * r); }
    c.stroke();
    c.strokeStyle = '#9fd8f7'; c.lineWidth = Math.max(1, r * 0.1); c.beginPath();
    for (i = 0; i < 3; i++) { q = i * Math.PI / 3; c.moveTo(Math.cos(q) * r * 0.85, Math.sin(q) * r * 0.85); c.lineTo(-Math.cos(q) * r * 0.85, -Math.sin(q) * r * 0.85); }
    c.stroke();
    c.restore();
  }
  function kalp(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = KON; c.fillStyle = '#ff6f8f';
    c.beginPath(); c.moveTo(0, 22); c.bezierCurveTo(-34, -2, -26, -30, -10, -28); c.bezierCurveTo(-3, -27, 0, -20, 0, -16);
    c.bezierCurveTo(0, -20, 3, -27, 10, -28); c.bezierCurveTo(26, -30, 34, -2, 0, 22); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(-12, -16, 6, 3.5, -0.7, 0, TAU); c.fill(); c.restore();
  }

  /* kutup ayısı yavrusu (yüzü sağa bakar; ayak tabanı y=0). o: yon, t, ph, yuru, kay, egim, agiz, goz(n|m|k|s), bak, atki, titre, hop, rot, sal, ter, golgesiz */
  function ayi(c, x, y, s, o) {
    o = o || {};
    var yon = o.yon || 1, t = o.t || 0, ph = o.ph || 0, yr = o.yuru || 0, kay = o.kay || 0, hop = o.hop || 0;
    var egim = o.egim || 0, ag = o.agiz || 0, goz = o.goz || 'n', bk = o.bak || 0, atki = o.atki || '#ff8a7a', i;
    if (goz === 'n' && (t % 3.7) < 0.13) goz = 'k';
    c.save(); c.translate(x + (o.titre || 0), y - hop); c.scale(s * yon, s);
    c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = KON; c.lineWidth = 4;
    if (!o.golgesiz) { c.fillStyle = 'rgba(40,70,110,0.16)'; c.beginPath(); c.ellipse(0, 3 + hop / s, Math.max(40, 80 - hop / s * 0.4), 11, 0, 0, TAU); c.fill(); }
    if (o.rot) { c.translate(0, -34); c.rotate(o.rot); c.translate(0, 34); }
    var br = 1 + Math.sin(t * 2.2) * 0.016;
    // bacaklar
    var LX = [-46, -16, 24, 52], OF = [0, Math.PI, Math.PI, 0];
    for (i = 0; i < 4; i++) {
      var sw = Math.sin(ph + OF[i]), dx = sw * 13 * yr, lift = Math.max(0, Math.cos(ph + OF[i])) * 9 * yr;
      if (kay) { dx += (i >= 2 ? 1 : -1) * kay * 22; lift += kay * 26; }
      c.fillStyle = (i === 1 || i === 2) ? '#d9e7f6' : '#f7fbff'; yuv(c, LX[i] + dx - 13, -34 - lift, 26, 36, 12); c.fill(); c.stroke();
      c.fillStyle = '#c9dcf0'; c.beginPath(); c.ellipse(LX[i] + dx, -4 - lift, 8, 4, 0, 0, TAU); c.fill();
    }
    // kuyruk
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(-66, -62, 13, 0, TAU); c.fill(); c.stroke();
    // gövde
    c.save(); c.translate(0, -60); c.scale(1, br);
    var g = c.createLinearGradient(0, -48, 0, 46); g.addColorStop(0, '#ffffff'); g.addColorStop(0.6, '#f3f9ff'); g.addColorStop(1, '#d3e4f5');
    c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 67, 47, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.ellipse(-16, -26, 34, 11, -0.18, 0, TAU); c.fill();
    c.restore();
    // atkı kuyruğu
    c.save(); c.translate(42, -52); c.rotate(0.25 + Math.sin(t * 4 + ph) * 0.1 * (0.4 + yr) + kay * 0.9);
    c.fillStyle = atki; yuv(c, -9, -4, 20, 50, 9); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.55)'; yuv(c, -9, 18, 20, 7, 3); c.fill(); c.restore();
    // kol (anne el sallar)
    if (o.sal) {
      c.save(); c.translate(34, -62); c.rotate(-2.15 + Math.sin(t * 9) * 0.32);
      c.fillStyle = '#f7fbff'; yuv(c, -12, -4, 24, 50, 11); c.fill(); c.stroke(); c.restore();
    }
    // atkı halkası
    c.save(); c.translate(46, -84); c.rotate(0.42);
    c.fillStyle = atki; yuv(c, -16, -34, 32, 70, 15); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.55)'; yuv(c, -16, -8, 32, 9, 4); c.fill(); c.restore();
    // baş
    c.save(); c.translate(46, -84); c.rotate(egim);
    c.fillStyle = '#ffffff';
    c.beginPath(); c.arc(0, -64, 15, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.arc(46, -62, 14, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#ffc4cf'; c.beginPath(); c.arc(0, -63, 7.5, 0, TAU); c.fill(); c.beginPath(); c.arc(46, -61, 7, 0, TAU); c.fill();
    var gh = c.createRadialGradient(14, -42, 6, 24, -30, 46); gh.addColorStop(0, '#ffffff'); gh.addColorStop(1, '#e2eefa');
    c.fillStyle = gh; c.beginPath(); c.arc(24, -30, 41, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.9)'; c.beginPath(); c.ellipse(8, -56, 11, 5, -0.5, 0, TAU); c.fill();
    c.fillStyle = '#f3f8ff'; c.beginPath(); c.ellipse(54, -17, 25, 18, 0, 0, TAU); c.fill(); c.lineWidth = 3.2; c.stroke(); c.lineWidth = 4;
    c.fillStyle = 'rgba(255,125,150,0.42)'; c.beginPath(); c.ellipse(32, -12, 9, 6, 0, 0, TAU); c.fill();
    // gözler
    var ex = [44, 16], er = [9.5, 8.5];
    for (i = 0; i < 2; i++) {
      if (goz === 'm') { c.lineWidth = 3.8; c.beginPath(); c.arc(ex[i], -34, er[i] * 0.95, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
      else if (goz === 'k') { c.lineWidth = 3.8; c.beginPath(); c.arc(ex[i], -42, er[i] * 0.9, Math.PI * 0.15, Math.PI * 0.85); c.stroke(); }
      else {
        var rr = goz === 's' ? er[i] + 2 : er[i];
        c.lineWidth = 3; c.fillStyle = '#fff'; c.beginPath(); c.arc(ex[i], -40, rr, 0, TAU); c.fill(); c.stroke();
        c.fillStyle = KON; c.beginPath(); c.arc(ex[i] + bk * 3.2, -39, rr * 0.62, 0, TAU); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(ex[i] + bk * 3.2 + 2.2, -42, rr * 0.2, 0, TAU); c.fill();
      }
    }
    c.lineWidth = 4;
    // burun + ağız
    c.fillStyle = KON; c.beginPath(); c.ellipse(74, -25, 9, 7, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.arc(71, -28, 2, 0, TAU); c.fill();
    c.strokeStyle = KON; c.lineWidth = 3;
    if (ag > 0.05) { c.fillStyle = '#ff7a8f'; c.beginPath(); c.ellipse(62, -6, 12, 4 + 9 * ag, 0, 0, Math.PI); c.closePath(); c.fill(); c.stroke(); }
    else { c.beginPath(); c.moveTo(72, -17); c.quadraticCurveTo(70, -7, 60, -9); c.stroke(); }
    if (o.ter) {
      c.fillStyle = '#8fd3f4'; c.lineWidth = 2.6; var ty = Math.sin(t * 3) * 3;
      c.beginPath(); c.moveTo(-14, -62 + ty); c.quadraticCurveTo(-8, -50 + ty, -14, -44 + ty); c.quadraticCurveTo(-20, -50 + ty, -14, -62 + ty); c.fill(); c.stroke();
    }
    c.restore();
    c.restore();
  }

  function balik(c, x, y, s, rot, o) {
    o = o || {};
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(o.ters ? -s : s, s); c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = 4; c.strokeStyle = KON;
    if (o.alfa != null) c.globalAlpha = o.alfa;
    c.fillStyle = o.kuyruk || '#ff6f8f'; c.beginPath(); c.moveTo(-34, 0); c.lineTo(-68, -26); c.quadraticCurveTo(-58, 0, -68, 26); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = o.renk || '#ff8a7a'; c.beginPath(); c.ellipse(0, 0, 44, 26, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = o.karin || '#ffd1c4'; c.beginPath(); c.ellipse(4, 9, 34, 12, 0, 0, Math.PI); c.fill();
    c.fillStyle = o.kuyruk || '#ff6f8f'; c.beginPath(); c.moveTo(-6, -22); c.quadraticCurveTo(4, -38, 16, -22); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.65)'; c.lineWidth = 4; c.beginPath(); c.moveTo(-14, -14); c.quadraticCurveTo(-20, 0, -14, 14); c.stroke(); c.beginPath(); c.moveTo(-2, -16); c.quadraticCurveTo(-8, 0, -2, 16); c.stroke();
    c.strokeStyle = KON; c.fillStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(24, -6, 8, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = KON; c.beginPath(); c.arc(26, -5, 4, 0, TAU); c.fill();
    c.lineWidth = 2.8; c.beginPath(); c.arc(30, 6, 7, 0.2, 1.6); c.stroke();
    c.restore();
  }
  function kova(c, x, y, s, adet) {   // balık kovası (lavanta plastik)
    var i, q = [[-26, -78, -0.5], [4, -92, 0.1], [32, -76, 0.6]];
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = 4; c.strokeStyle = KON;
    c.fillStyle = 'rgba(40,70,110,0.16)'; c.beginPath(); c.ellipse(0, 4, 92, 12, 0, 0, TAU); c.fill();
    for (i = 0; i < (adet == null ? 3 : adet); i++) balik(c, q[i][0], q[i][1], 0.62, q[i][2] - 1.45);
    c.fillStyle = '#b9a6ff'; c.beginPath(); c.moveTo(-70, -64); c.lineTo(-56, 0); c.lineTo(56, 0); c.lineTo(70, -64); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#d4c8ff'; yuv(c, -78, -82, 156, 26, 12); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.5)'; yuv(c, -56, -52, 14, 44, 6); c.fill();
    c.restore();
  }
  function iglo(c, x, y, s, isik, t) {   // y = taban
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = 4.5; c.strokeStyle = KON;
    c.fillStyle = 'rgba(40,70,110,0.14)'; c.beginPath(); c.ellipse(0, 6, 160, 16, 0, 0, TAU); c.fill();
    var g = c.createLinearGradient(0, -130, 0, 0); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#d9eefc');
    c.beginPath(); c.arc(0, 0, 130, Math.PI, 0); c.closePath(); c.fillStyle = g; c.fill();
    c.save(); c.clip(); c.lineWidth = 3; c.strokeStyle = 'rgba(43,74,107,0.4)';
    var k, j;
    for (k = 1; k <= 3; k++) { c.beginPath(); c.ellipse(0, 0, 130, 40 * k, 0, Math.PI, 0); c.stroke(); }
    for (k = 0; k < 3; k++) for (j = -5; j <= 5; j++) { var rx = (j + (k % 2) * 0.5) * 26; c.beginPath(); c.moveTo(rx * (1 - k * 0.2), -k * 40); c.lineTo(rx * (1 - (k + 1) * 0.2), -(k + 1) * 40); c.stroke(); }
    c.restore();
    c.beginPath(); c.arc(0, 0, 130, Math.PI, 0); c.closePath(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.ellipse(-60, -86, 26, 10, -0.7, 0, TAU); c.fill();
    // giriş tüneli
    c.fillStyle = '#f2faff'; c.beginPath(); c.moveTo(-58, 0); c.lineTo(-58, -42); c.arc(0, -42, 58, Math.PI, 0); c.lineTo(58, 0); c.closePath(); c.fill(); c.stroke();
    var ic = c.createLinearGradient(0, -80, 0, 0); ic.addColorStop(0, isik ? '#fff2b8' : '#a9cdea'); ic.addColorStop(1, isik ? '#ffd873' : '#86b3d9');
    c.fillStyle = ic; c.beginPath(); c.moveTo(-34, 0); c.lineTo(-34, -40); c.arc(0, -40, 34, Math.PI, 0); c.lineTo(34, 0); c.closePath(); c.fill(); c.lineWidth = 3.6; c.stroke();
    if (isik) { var gl = c.createRadialGradient(0, -34, 8, 0, -34, 110); gl.addColorStop(0, 'rgba(255,236,150,' + (0.5 * isik).toFixed(3) + ')'); gl.addColorStop(1, 'rgba(255,236,150,0)'); c.fillStyle = gl; c.fillRect(-130, -150, 260, 170); }
    // bayrak ipi
    c.lineWidth = 3; c.beginPath(); c.moveTo(-122, -40); c.quadraticCurveTo(0, -4 + Math.sin((t || 0) * 1.6) * 2, 122, -40); c.stroke();
    var fc = ['#ff8a7a', '#ffd45c', '#7fd8b4', '#b9a6ff'];
    for (k = 0; k < 7; k++) { var u = (k + 0.5) / 7, bx = lerp(-118, 118, u), by = lerp(-40, -40, u) + 4 * Math.sin(Math.PI * u) * 9 + 4; c.fillStyle = fc[k % 4]; c.lineWidth = 2.6; c.beginPath(); c.moveTo(bx - 9, by); c.lineTo(bx + 9, by); c.lineTo(bx, by + 20); c.closePath(); c.fill(); c.stroke(); }
    c.restore();
  }

  function bulut(c, x, y, s, t, o) {   // kar bulutu (soğuk)
    o = o || {};
    var P = [[-46, 6, 30], [-16, -14, 38], [22, -16, 38], [50, 6, 30], [-20, 16, 30], [24, 16, 30], [0, 2, 34]], i, q;
    c.save(); c.translate(x, y + Math.sin(t * 2.4) * (o.sallan === false ? 0 : 4) * s); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
    c.strokeStyle = KON; c.lineWidth = 8;
    for (i = 0; i < P.length; i++) { q = P[i]; c.beginPath(); c.arc(q[0], q[1], q[2], 0, TAU); c.stroke(); }
    c.fillStyle = '#e9f5ff';
    for (i = 0; i < P.length; i++) { q = P[i]; c.beginPath(); c.arc(q[0], q[1], q[2], 0, TAU); c.fill(); }
    c.fillStyle = '#c7e3f8'; c.beginPath(); c.ellipse(0, 26, 62, 14, 0, 0, Math.PI); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.95)'; c.beginPath(); c.ellipse(-30, -26, 14, 6, -0.6, 0, TAU); c.fill();
    // yüz
    c.strokeStyle = KON; c.lineWidth = 3.4;
    c.beginPath(); c.arc(-14, -2, 6, Math.PI * 0.1, Math.PI * 0.9); c.stroke(); c.beginPath(); c.arc(16, -2, 6, Math.PI * 0.1, Math.PI * 0.9); c.stroke();
    c.fillStyle = 'rgba(255,125,150,0.45)'; c.beginPath(); c.ellipse(-26, 8, 6, 4, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(28, 8, 6, 4, 0, 0, TAU); c.fill();
    c.fillStyle = '#ff8fa5'; c.beginPath(); c.ellipse(1, 12, o.ufle ? 6 : 5, o.ufle ? 7 : 3.4, 0, 0, TAU); c.fill(); c.lineWidth = 2.4; c.stroke();
    kristal(c, 1, 34, 8, t * 0.4);
    c.restore();
  }
  function gunes(c, x, y, s, t, o) {
    o = o || {};
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
    var i, a;
    c.rotate(t * 0.25);
    for (i = 0; i < 12; i++) {
      a = i * TAU / 12; c.save(); c.rotate(a);
      c.fillStyle = '#ffb02e'; c.strokeStyle = KON; c.lineWidth = 3.4;
      c.beginPath(); c.moveTo(-13, -62); c.lineTo(0, -92 - (i % 2) * 8 + Math.sin(t * 4 + i) * 2); c.lineTo(13, -62); c.closePath(); c.fill(); c.stroke(); c.restore();
    }
    c.rotate(-t * 0.25);
    var g = c.createRadialGradient(-14, -16, 6, 0, 0, 64); g.addColorStop(0, '#fff6b8'); g.addColorStop(1, '#ffcf3a');
    c.fillStyle = g; c.strokeStyle = KON; c.lineWidth = 4.2; c.beginPath(); c.arc(0, 0, 60, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(-24, -30, 15, 7, -0.7, 0, TAU); c.fill();
    c.fillStyle = KON; c.beginPath(); c.arc(-19, -6, 5.5, 0, TAU); c.arc(19, -6, 5.5, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(-17, -8, 1.9, 0, TAU); c.arc(21, -8, 1.9, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,110,120,0.5)'; c.beginPath(); c.ellipse(-34, 10, 9, 6, 0, 0, TAU); c.ellipse(34, 10, 9, 6, 0, 0, TAU); c.fill();
    c.strokeStyle = KON; c.lineWidth = 3.4; c.beginPath();
    if (o.sasir) { c.fillStyle = '#ff8a7a'; c.ellipse(0, 20, 7, 9, 0, 0, TAU); c.fill(); } else c.arc(0, 8, 20, 0.25, Math.PI - 0.25);
    c.stroke();
    c.restore();
  }
  function semsiye(c, x, y, s, egim) {   // (x,y) = sap ucu (kardan adamın elinde); yukarı doğru açılır
    c.save(); c.translate(x, y); c.rotate(egim || 0); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
    var R = 112, CY = -182, i, cols = ['#ff8a7a', '#ffffff'];
    c.strokeStyle = KON; c.lineWidth = 11; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, CY); c.stroke();
    c.beginPath(); c.moveTo(0, 0); c.arc(-12, 0, 12, 0, Math.PI * 0.95); c.stroke();
    c.strokeStyle = '#b9a6ff'; c.lineWidth = 5.4; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, CY); c.stroke(); c.beginPath(); c.moveTo(0, 0); c.arc(-12, 0, 12, 0, Math.PI * 0.95); c.stroke();
    c.lineWidth = 4.2; c.strokeStyle = KON;
    for (i = 0; i < 6; i++) {
      c.fillStyle = cols[i % 2]; c.beginPath(); c.moveTo(0, CY);
      c.arc(0, CY, R, Math.PI + i * Math.PI / 6, Math.PI + (i + 1) * Math.PI / 6);
      c.closePath(); c.fill();
    }
    c.beginPath(); c.arc(0, CY, R, Math.PI, TAU); c.stroke();
    c.beginPath(); c.moveTo(-R, CY); for (i = 0; i < 6; i++) { var xa = -R + (i + 0.5) * R / 3, xb = -R + (i + 1) * R / 3; c.quadraticCurveTo(xa, CY + 22, xb, CY); } c.stroke();
    c.fillStyle = '#b9a6ff'; c.beginPath(); c.arc(0, CY - R + 2, 8, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(-48, CY - 70, 22, 8, -0.6, 0, TAU); c.fill();
    c.restore();
  }

  /* kardan adam (taban y; m = erime 0..1; yuz: n | kork | cool | uzgun) */
  function karAdam(c, x, y, s, m, t, yuz, sal) {
    var u = es(m), f = 1 - 0.9 * u, i;
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = KON; c.lineWidth = 4;
    // su birikintisi
    if (m > 0.02) {
      c.fillStyle = '#9ad8f8'; c.beginPath(); c.ellipse(0, -2, 62 + 68 * u, 8 + 13 * u, 0, 0, TAU); c.fill(); c.lineWidth = 3; c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(-20 - 16 * u, -4, 22 + 20 * u, 3, 0, 0, TAU); c.fill(); c.lineWidth = 4;
    }
    var gone = m > 0.985;
    if (!gone) {
      c.save(); c.scale(1 + 0.42 * u, f);
      var sw = (yuz === 'cool' || yuz === 'n') ? Math.sin(t * 1.7) * 0.012 : 0; c.rotate(sw);
      // gövde topları
      var B = [[0, -56, 58], [0, -140, 44], [0, -214, 34]];
      for (i = 0; i < 3; i++) {
        var gr = c.createRadialGradient(B[i][0] - 14, B[i][1] - 14, 4, B[i][0], B[i][1], B[i][2] + 6); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#dcebfa');
        c.fillStyle = gr; c.beginPath(); c.arc(B[i][0], B[i][1], B[i][2], 0, TAU); c.fill(); c.stroke();
      }
      c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.ellipse(-20, -226, 11, 5, -0.6, 0, TAU); c.fill();
      // kollar (dal)
      c.strokeStyle = '#b98a6a'; c.lineWidth = 6; c.beginPath(); c.moveTo(-40, -140); c.lineTo(-84, -170 + (sal ? Math.sin(t * 8) * 8 : 0)); c.moveTo(-70, -162); c.lineTo(-84, -192); c.stroke();
      c.beginPath(); c.moveTo(40, -140); c.lineTo(84, -128); c.moveTo(70, -134); c.lineTo(86, -108); c.stroke();
      c.strokeStyle = KON; c.lineWidth = 4;
      // atkı
      c.fillStyle = '#7fd8b4'; yuv(c, -40, -190, 80, 20, 10); c.fill(); c.stroke();
      c.save(); c.translate(26, -176); c.rotate(0.2); yuv(c, -9, 0, 20, 50, 8); c.fill(); c.stroke(); c.restore();
      // şapka
      c.fillStyle = '#b9a6ff'; yuv(c, -30, -270, 60, 46, 8); c.fill(); c.stroke();
      c.fillStyle = '#ff8a7a'; yuv(c, -30, -236, 60, 12, 4); c.fill(); c.stroke();
      c.fillStyle = '#c9b8ff'; yuv(c, -44, -228, 88, 14, 7); c.fill(); c.stroke();
      // yüz
      c.fillStyle = KON;
      if (yuz === 'cool') {
        c.fillStyle = KON; yuv(c, -26, -222, 24, 15, 6); c.fill(); yuv(c, 2, -222, 24, 15, 6); c.fill(); c.lineWidth = 4; c.beginPath(); c.moveTo(-2, -216); c.lineTo(2, -216); c.stroke();
        c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.ellipse(-18, -218, 5, 2.4, -0.4, 0, TAU); c.fill(); c.beginPath(); c.ellipse(10, -218, 5, 2.4, -0.4, 0, TAU); c.fill();
      } else {
        c.beginPath(); c.arc(-12, -218, 4.6, 0, TAU); c.arc(12, -218, 4.6, 0, TAU); c.fill();
        if (yuz === 'kork') { c.strokeStyle = KON; c.lineWidth = 3; c.beginPath(); c.moveTo(-20, -230); c.lineTo(-6, -226); c.moveTo(20, -230); c.lineTo(6, -226); c.stroke(); }
      }
      // havuç burun
      c.fillStyle = '#ff9a3c'; c.strokeStyle = KON; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -208); c.lineTo(36, -202); c.lineTo(0, -196); c.closePath(); c.fill(); c.stroke();
      // ağız
      c.fillStyle = KON;
      if (yuz === 'kork' || yuz === 'uzgun') { for (i = 0; i < 5; i++) { c.beginPath(); c.arc(-14 + i * 7, -184 + Math.sin(i * 1.3) * 2.5 + 4, 2.4, 0, TAU); c.fill(); } }
      else { for (i = 0; i < 5; i++) { var a = 0.35 + i * (Math.PI - 0.7) / 4; c.beginPath(); c.arc(Math.cos(a) * 17, -192 + Math.sin(a) * 10, 2.5, 0, TAU); c.fill(); } }
      // düğmeler
      c.fillStyle = '#ff8a7a'; c.lineWidth = 2.6; c.strokeStyle = KON;
      for (i = 0; i < 3; i++) { c.beginPath(); c.arc(0, -150 + i * 34, 6, 0, TAU); c.fill(); c.stroke(); }
      c.restore();
      if (yuz === 'kork' && m < 0.9) {   // terleme damlası
        var ph = (t * 0.9) % 1; c.fillStyle = '#8fd3f4'; c.lineWidth = 2.6; c.strokeStyle = KON;
        var dy = -220 * f + ph * 60 * f; c.beginPath(); c.moveTo(44, dy - 12); c.quadraticCurveTo(52, dy, 44, dy + 6); c.quadraticCurveTo(36, dy, 44, dy - 12); c.fill(); c.stroke();
      }
    } else {   // geriye kalanlar: şapka, havuç, düğmeler, atkı
      c.fillStyle = '#7fd8b4'; c.beginPath(); c.ellipse(-30, -8, 36, 7, 0.06, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = '#b9a6ff'; c.beginPath(); c.ellipse(34, -10, 30, 9, -0.1, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = '#ff9a3c'; c.beginPath(); c.moveTo(-4, -8); c.lineTo(22, -2); c.lineTo(-4, 2); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = KON; c.beginPath(); c.arc(-60, -6, 4, 0, TAU); c.arc(-50, -3, 4, 0, TAU); c.fill();
    }
    c.restore();
  }

  /* ------------------------------------------------------------ buz bloğu / duvarı */
  function buzBlok(c, x, w, h, m, t, balikIci) {
    var u = es(m), hf = 1 - 0.95 * u, hh = h * hf, ww = w * (1 + 0.1 * u), r = 22 + 50 * u, l = x - ww / 2, top = GY - hh, i, k;
    // su birikintisi (yol şeridinde)
    if (m > 0.01) {
      var pr = ww * 0.5 + 95 * u;
      c.save(); c.fillStyle = '#92d6f8'; c.strokeStyle = KON; c.lineWidth = 3;
      c.beginPath(); c.ellipse(x, GY - 24, pr, 10 + 22 * u, 0, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(x - pr * 0.3, GY - 28, pr * 0.34, 3 + 3 * u, 0, 0, TAU); c.fill();
      if (m < 1) { var rp = (t * 0.7) % 1; c.strokeStyle = 'rgba(255,255,255,' + (0.6 * (1 - rp)).toFixed(3) + ')'; c.lineWidth = 2.6; c.beginPath(); c.ellipse(x, GY - 24, pr * (0.3 + 0.6 * rp), (10 + 22 * u) * (0.3 + 0.6 * rp), 0, 0, TAU); c.stroke(); }
      c.restore();
    }
    if (hh > 7) {
      c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
      var rr = Math.min(r, hh / 2, ww / 2);
      var g = c.createLinearGradient(l, top, l + ww, GY); g.addColorStop(0, '#f3fcff'); g.addColorStop(0.5, '#c9ecfc'); g.addColorStop(1, '#9bd6f6');
      yuv(c, l, top, ww, hh, rr); c.fillStyle = g; c.fill();
      c.save(); yuv(c, l, top, ww, hh, rr); c.clip();
      if (balikIci) {
        c.globalAlpha = 0.88; balik(c, x, GY - hh * 0.5 + 6, 1.55 * Math.min(1, 0.5 + hf), -0.12 + Math.sin(t * 0.8) * 0.03);
        c.globalAlpha = 1;
        c.fillStyle = 'rgba(226,246,255,' + (0.5 - 0.25 * u).toFixed(3) + ')'; c.fillRect(l, top, ww, hh);
      }
      // yüzey çizgileri (parlak şeritler)
      c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 9;
      var off = (t * 14) % 90;
      for (k = -2; k < 9; k++) { var sx = l + k * 70 + off; c.beginPath(); c.moveTo(sx, GY + 10); c.lineTo(sx + 90, top - 10); c.stroke(); }
      c.strokeStyle = 'rgba(43,74,107,0.22)'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(l + ww * 0.2, top); c.lineTo(l + ww * 0.34, top + hh * 0.35); c.lineTo(l + ww * 0.26, top + hh * 0.6); c.stroke();
      c.beginPath(); c.moveTo(l + ww * 0.78, GY); c.lineTo(l + ww * 0.66, GY - hh * 0.3); c.lineTo(l + ww * 0.74, GY - hh * 0.46); c.stroke();
      c.restore();
      c.lineWidth = 5; c.strokeStyle = KON; yuv(c, l, top, ww, hh, rr); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.ellipse(l + ww * 0.2, top + Math.min(hh * 0.18, 30), ww * 0.1, 6, -0.4, 0, TAU); c.fill();
      c.restore();
    }
    if (m > 0.02 && m < 1) {
      for (i = 0; i < 5; i++) {   // damlalar
        var ph = (t * 1.3 + i * 0.41) % 1, dx = l + ww * (0.12 + 0.19 * i) + Math.sin(i * 2.1) * 6, dy = top + 6 + ph * (GY - top - 22);
        c.fillStyle = 'rgba(143,211,244,' + (0.95 - 0.4 * ph).toFixed(3) + ')'; c.strokeStyle = KON; c.lineWidth = 2.2;
        c.beginPath(); c.moveTo(dx, dy - 10); c.quadraticCurveTo(dx + 7, dy + 1, dx, dy + 6); c.quadraticCurveTo(dx - 7, dy + 1, dx, dy - 10); c.fill(); c.stroke();
      }
      for (i = 0; i < 3; i++) {   // buhar
        var bp = (t * 0.5 + i * 0.33) % 1; c.strokeStyle = 'rgba(255,255,255,' + (0.55 * (1 - bp) * Math.min(1, hh / 80)).toFixed(3) + ')'; c.lineWidth = 7; c.lineCap = 'round';
        c.beginPath(); var bx = x + (i - 1) * ww * 0.28; c.moveTo(bx, top - 4 - bp * 14);
        c.bezierCurveTo(bx + 14, top - 24 - bp * 30, bx - 14, top - 40 - bp * 40, bx + 6, top - 66 - bp * 50); c.stroke();
      }
    }
  }

  /* ------------------------------------------------------------ zemin, su, buz */
  /* buz yüzünün (kesit) içinde donmuş balıklar, deniz yıldızları, kristaller, baloncuklar — alt yarı boş kalmasın */
  var CK = null;   // sahnenin kamera bilgisi (Feza'nın durduğu sol alt köşede süs çizme)
  function fezaBolgesi(x, y) {
    if (!CK) return false;
    var sx = CK.ox + x * CK.s, sy = CK.oy + y * CK.s, yat = CK.ew > CK.eh;
    return sx < (yat ? CK.ew * 0.31 : 150) && sy > CK.eh * (yat ? 0.42 : 0.6);
  }
  var BALIKRENK = [['#b9a6ff', '#9a86f0', '#e4dcff'], ['#7fd8b4', '#5cc29c', '#d3f5e6'], ['#ffd45c', '#ffb02e', '#fff0b8'], ['#ff8a7a', '#ff6f8f', '#ffd1c4'], ['#8fd3f4', '#6fb4ec', '#e0f3ff']];
  function denizYildizi(c, x, y, r, rot, renk) {
    var i, a, q;
    c.save(); c.translate(x, y); c.rotate(rot); c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = 3.4; c.strokeStyle = KON; c.fillStyle = renk;
    c.beginPath();
    for (i = 0; i < 10; i++) { a = -Math.PI / 2 + i * Math.PI / 5; q = i % 2 ? r * 0.5 : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
    c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(-r * 0.1, -r * 0.3, r * 0.16, r * 0.1, -0.6, 0, TAU); c.fill();
    c.restore();
  }
  function buzYuzSusu(c, n, x0, x1, sk, sg) {
    var S = 230, i, k, s, x, y, tip, ty, w, r;
    for (s = Math.floor(x0 / S) - 1; s <= Math.ceil(x1 / S); s++) {
      for (k = 0; k < 3; k++) {
        x = s * S + 50 + ((s * 53 + k * 91) % 70) + [0, 115, 60][k];
        tip = (s * 3 + k * 2 + (k ? 1 : 0)) % 5; if (tip < 0) tip += 5;
        var mg = (tip === 0 || tip === 3) ? 140 : 70;   // nehir kıyısında süs yarım kalmasın
        if (x < x0 + (sk ? mg : 40) || x > x1 - (sg ? mg : 40)) continue;
        ty = ter(n, x) + [100, 176, 268][k] + ((s * 17) % 14);
        y = ty;
        if (fezaBolgesi(x, y)) continue;
        r = (s * 7 + k * 3) % 5; if (r < 0) r += 5;
        c.save();
        if (tip === 0 || tip === 3) {   // donmuş balık: buzun içinden bakar
          var pal = BALIKRENK[r], sc = 0.8 + (r % 3) * 0.12, yon = (s + k) % 2 === 0;
          c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.ellipse(x, y, 84 * sc + 14, 44 * sc + 12, 0, 0, TAU); c.fill();
          balik(c, x, y, sc, (yon ? 1 : -1) * 0.1, { renk: pal[0], kuyruk: pal[1], karin: pal[2], ters: yon, alfa: 0.9 });
          c.fillStyle = 'rgba(233,247,255,0.28)'; c.beginPath(); c.ellipse(x, y, 76 * sc, 40 * sc, 0, 0, TAU); c.fill();
          c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 50 * sc, y - 40 * sc); c.lineTo(x - 22 * sc, y - 46 * sc); c.stroke();
        } else if (tip === 1) {   // kristal kümesi
          var cs = ['#e9f8ff', '#d4ccff', '#c8f0e0'], q, kx = [-30, 0, 30], ky = [8, -6, 10], kh = [24, 38, 26];
          c.lineJoin = 'round'; c.lineWidth = 3.2; c.strokeStyle = KON;
          for (q = 0; q < 3; q++) {
            c.fillStyle = cs[(q + r) % 3]; c.beginPath(); c.moveTo(x + kx[q], y + ky[q] - kh[q]); c.lineTo(x + kx[q] + 19, y + ky[q]); c.lineTo(x + kx[q], y + ky[q] + kh[q] * 0.8); c.lineTo(x + kx[q] - 19, y + ky[q]); c.closePath(); c.fill(); c.stroke();
            c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.moveTo(x + kx[q] - 4, y + ky[q] - kh[q] * 0.55); c.lineTo(x + kx[q] + 5, y + ky[q] - 2); c.lineTo(x + kx[q] - 4, y + ky[q] + 2); c.closePath(); c.fill();
          }
        } else if (tip === 2) {   // deniz yıldızı
          denizYildizi(c, x, y, 34 + (r % 2) * 6, (r - 2) * 0.22, ['#ff9a7a', '#ffd45c', '#ff8fb3'][r % 3]);
        } else {   // baloncuk dizisi
          c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,0.95)'; c.fillStyle = 'rgba(255,255,255,0.3)';
          for (i = 0; i < 4; i++) { w = 8 + i * 3.6; c.beginPath(); c.arc(x + Math.sin(i * 1.7 + s) * 10, y + 34 - i * 24, w, 0, TAU); c.fill(); c.stroke(); }
        }
        c.restore();
      }
    }
  }

  function zeminParca(c, n, x0, x1, solKenar, sagKenar) {
    var st = 16, xs = [], x, i;
    for (x = x0; x < x1; x += st) xs.push(x); xs.push(x1);
    // üst yüzey
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    c.beginPath(); for (i = 0; i < xs.length; i++) c.lineTo(xs[i], ter(n, xs[i]) - FAR);
    for (i = xs.length - 1; i >= 0; i--) c.lineTo(xs[i], ter(n, xs[i]));
    c.closePath(); c.fillStyle = '#f3faff'; c.fill();
    c.beginPath(); for (i = 0; i < xs.length; i++) c.lineTo(xs[i], ter(n, xs[i]) - FAR);
    for (i = xs.length - 1; i >= 0; i--) c.lineTo(xs[i], ter(n, xs[i]) - FAR + 22);
    c.closePath(); c.fillStyle = '#ffffff'; c.fill();
    // ön yüz (buz kesiti)
    var g = c.createLinearGradient(0, GY - 190, 0, GY + 330); g.addColorStop(0, '#d6eefd'); g.addColorStop(0.5, '#a7d9f6'); g.addColorStop(1, '#78bfeb');
    c.beginPath(); for (i = 0; i < xs.length; i++) c.lineTo(xs[i], ter(n, xs[i]));
    c.lineTo(x1, BOT); c.lineTo(x0, BOT); c.closePath(); c.fillStyle = g; c.fill();
    // katman çizgileri
    c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 5;
    for (var k = 1; k <= 3; k++) { c.beginPath(); for (i = 0; i < xs.length; i++) c.lineTo(xs[i], ter(n, xs[i]) + 64 * k + Math.sin(xs[i] * 0.011 + k * 2) * 8); c.stroke(); }
    buzYuzSusu(c, n, x0, x1, solKenar, sagKenar);
    // kar sarkıntısı (yakın kenar)
    c.beginPath(); c.moveTo(x0, ter(n, x0));
    for (i = 0; i < xs.length - 1; i++) { var xm = (xs[i] + xs[i + 1]) / 2; c.quadraticCurveTo(xm, ter(n, xm) + (i % 2 ? 22 : 30), xs[i + 1], ter(n, xs[i + 1])); }
    for (i = xs.length - 1; i >= 0; i--) c.lineTo(xs[i], ter(n, xs[i]) - 4);
    c.closePath(); c.fillStyle = '#ffffff'; c.fill();
    c.strokeStyle = KON; c.lineWidth = 4;
    c.beginPath(); c.moveTo(x0, ter(n, x0));
    for (i = 0; i < xs.length - 1; i++) { xm = (xs[i] + xs[i + 1]) / 2; c.quadraticCurveTo(xm, ter(n, xm) + (i % 2 ? 22 : 30), xs[i + 1], ter(n, xs[i + 1])); }
    c.stroke();
    c.lineWidth = 3; c.strokeStyle = 'rgba(43,74,107,0.5)';
    c.beginPath(); for (i = 0; i < xs.length; i++) c.lineTo(xs[i], ter(n, xs[i]) - FAR); c.stroke();
    // kenar çizgileri (nehir kıyıları)
    c.strokeStyle = KON; c.lineWidth = 5;
    if (solKenar) { c.beginPath(); c.moveTo(x0, GY - FAR); c.lineTo(x0, BOT); c.stroke(); }
    if (sagKenar) { c.beginPath(); c.moveTo(x1, GY - FAR); c.lineTo(x1, BOT); c.stroke(); }
    c.restore();
  }

  function suCiz(c, d, t, n) {
    var cf = SEV[n].su; if (!cf) return;
    var su = d.su, a = cf.a, b = cf.b, yam = cf.tur === 'yamac', i, x, k, xs = [], st = 12;
    for (x = a; x < b; x += st) xs.push(x); xs.push(b);
    function tp(x) { return yam ? Math.min(1, (x - a) / 46, (b - x) / 46) : 1; }
    function yB(x) { return yam ? ter(n, x) - 2 : BOT; }
    function yT(x) { return yam ? ter(n, x) - 2 - (FAR - 6) * tp(x) : GY - FAR; }
    function iceB(x) { return yam ? ter(n, x) - 2 : GY + 92; }
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    // su
    c.beginPath(); for (i = 0; i < xs.length; i++) c.lineTo(xs[i], yT(xs[i]));
    for (i = xs.length - 1; i >= 0; i--) c.lineTo(xs[i], yB(xs[i]));
    c.closePath();
    var g = c.createLinearGradient(0, yam ? 520 : GY - FAR, 0, yam ? 800 : GY + 280); g.addColorStop(0, '#9fe0fb'); g.addColorStop(0.35, '#5fbdf0'); g.addColorStop(1, '#2f86d0');
    c.fillStyle = g; c.fill();
    c.save(); c.clip();
    c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 5;
    for (k = 0; k < (yam ? 4 : 5); k++) {
      c.beginPath();
      for (i = 0; i < xs.length; i++) {
        var yy = yam ? ter(n, xs[i]) - 8 - k * 14 + Math.sin(xs[i] * 0.045 - t * 3.2 + k * 1.7) * 2.4 : GY - FAR + 22 + k * 62 + Math.sin(xs[i] * 0.04 + t * 1.9 + k * 1.3) * 5;
        c.lineTo(xs[i], yy);
      }
      c.stroke();
    }
    c.fillStyle = 'rgba(255,255,255,0.8)';
    for (k = 0; k < 6; k++) { var sx = lerp(a + 30, b - 30, (k + 0.5) / 6), sp = (t * 0.8 + k * 0.37) % 1; if (!yam) { c.beginPath(); c.ellipse(sx, GY - FAR + 40 + (k % 3) * 70, 12 * Math.sin(Math.PI * sp), 3, 0, 0, TAU); c.fill(); } }
    c.restore();
    c.strokeStyle = KON; c.lineWidth = 4;
    if (yam) { c.beginPath(); for (i = 0; i < xs.length; i++) c.lineTo(xs[i], yT(xs[i])); c.stroke(); }
    // buz
    var p = su ? su.p : 0;
    if (p > 0.001) {
      var sx0 = (a + b) / 2, half = (b - a) / 2 + 14, hw = es(p) * half, lx = Math.max(a, sx0 - hw), rx = Math.min(b, sx0 + hw), ex = [], x2;
      for (x2 = lx; x2 < rx; x2 += st) ex.push(x2); ex.push(rx);
      var tam = p >= 1;
      // üst yüzey + ön yüz
      function katman(t0, t1, fill, cizgi) {
        c.beginPath(); for (i = 0; i < ex.length; i++) c.lineTo(ex[i], t0(ex[i]));
        for (i = ex.length - 1; i >= 0; i--) c.lineTo(ex[i], t1(ex[i]));
        c.closePath(); c.fillStyle = fill; c.fill(); if (cizgi) { c.lineWidth = 4; c.stroke(); }
      }
      if (yam) {
        var gi = c.createLinearGradient(0, 480, 0, 800); gi.addColorStop(0, '#e4f8ff'); gi.addColorStop(1, '#6fcdf6');
        c.strokeStyle = KON; katman(yT, iceB, gi, true);
      } else {
        katman(yT, function () { return GY; }, '#f2fcff', false);
        var gf = c.createLinearGradient(0, GY, 0, GY + 95); gf.addColorStop(0, '#d9f3ff'); gf.addColorStop(1, '#9bd7f5');
        katman(function () { return GY; }, iceB, gf, false);
        c.strokeStyle = KON; c.lineWidth = 4; c.beginPath(); c.moveTo(lx, GY + 92); c.lineTo(rx, GY + 92); c.stroke();
        c.beginPath(); c.moveTo(lx, GY); c.lineTo(rx, GY); c.stroke();
      }
      c.save(); c.beginPath(); for (i = 0; i < ex.length; i++) c.lineTo(ex[i], yT(ex[i])); for (i = ex.length - 1; i >= 0; i--) c.lineTo(ex[i], iceB(ex[i])); c.closePath(); c.clip();
      c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 9; var off = (t * 16) % 84;
      for (k = -2; k < 8; k++) { var bx = lx + k * 84 + off; c.beginPath(); c.moveTo(bx, yam ? ter(n, bx) + 20 : GY + 90); c.lineTo(bx + 70, yam ? ter(n, bx) - 90 : GY - FAR - 10); c.stroke(); }
      c.strokeStyle = 'rgba(43,74,107,0.22)'; c.lineWidth = 2.6;
      for (k = 0; k < 4; k++) { var cx0 = lerp(a, b, (k + 0.5) / 4); c.beginPath(); c.moveTo(cx0, yT(cx0) + 8); c.lineTo(cx0 + 16, yT(cx0) + 30); c.lineTo(cx0 - 6, yT(cx0) + 48); c.stroke(); }
      c.restore();
      // pırıltılar
      for (k = 0; k < 8; k++) {
        var qx = lerp(lx, rx, (k + 0.5) / 8), tw = Math.sin(t * 3 + k * 1.7); if (qx < lx || qx > rx || tw < 0.1) continue;
        kristal(c, qx, yT(qx) + (yam ? 16 : 40 + (k % 3) * 18), 5 + 5 * tw, t + k);
      }
      // donma cephesi (parlak buz kristalleri)
      if (!tam) {
        var fr = [lx, rx], fi;
        for (fi = 0; fi < 2; fi++) {
          var fx = fr[fi]; if (fx <= a + 2 || fx >= b - 2) continue;
          var gl = c.createLinearGradient(fx - 26, 0, fx + 26, 0); gl.addColorStop(0, 'rgba(255,255,255,0)'); gl.addColorStop(0.5, 'rgba(255,255,255,0.8)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
          c.fillStyle = gl; c.fillRect(fx - 26, yT(fx) - 2, 52, (yam ? 60 : 160));
          for (k = 0; k < 4; k++) kristal(c, fx + Math.sin(t * 2 + k) * 8, yT(fx) + 10 + k * (yam ? 12 : 34), 9 + (k % 2) * 3, t * 0.8 + k);
        }
      }
    }
    // kıyı çizgileri
    if (!yam) { c.strokeStyle = KON; c.lineWidth = 5; c.beginPath(); c.moveTo(a, GY - FAR); c.lineTo(a, BOT); c.moveTo(b, GY - FAR); c.lineTo(b, BOT); c.stroke(); }
    c.restore();
  }

  /* ------------------------------------------------------------ arka plan (önbellekli) */
  var onb = { c: null, k: '', ba: [], kar: [] };
  function cam(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = KON;
    g.fillStyle = '#c9b8ff'; yuv(g, -9, -30, 18, 34, 5); g.fill(); g.stroke();
    var T = [[-62, -26, 62, -110], [-50, -90, 50, -170], [-36, -150, 36, -230]], i;
    for (i = 0; i < 3; i++) {
      var q = T[i]; g.fillStyle = '#8fdcc0'; g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(0, q[3]); g.lineTo(q[2], q[1]); g.quadraticCurveTo(0, q[1] + 16, q[0], q[1]); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-(q[2] - q[0]) * 0.22, q[3] + (q[1] - q[3]) * 0.4); g.lineTo(0, q[3]); g.lineTo((q[2] - q[0]) * 0.22, q[3] + (q[1] - q[3]) * 0.4);
      g.quadraticCurveTo(10, q[3] + (q[1] - q[3]) * 0.3, 0, q[3] + (q[1] - q[3]) * 0.46); g.quadraticCurveTo(-12, q[3] + (q[1] - q[3]) * 0.3, -(q[2] - q[0]) * 0.22, q[3] + (q[1] - q[3]) * 0.4); g.closePath(); g.fill();
    }
    g.restore();
  }
  function minikEv(g, x, y, w, renk, cati, bacaX) {
    var h = w * 0.62;
    g.save(); g.translate(x, y); g.lineJoin = 'round'; g.lineWidth = 3.5; g.strokeStyle = KON;
    g.fillStyle = renk; yuv(g, -w / 2, -h, w, h, w * 0.07); g.fill(); g.stroke();
    g.fillStyle = cati; g.beginPath(); g.moveTo(-w * 0.62, -h + 5); g.lineTo(0, -h - w * 0.42); g.lineTo(w * 0.62, -h + 5); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-w * 0.5, -h - 2); g.lineTo(-w * 0.12, -h - w * 0.3); g.lineTo(w * 0.12, -h - w * 0.3); g.quadraticCurveTo(w * 0.3, -h - w * 0.06, w * 0.5, -h - 2); g.quadraticCurveTo(0, -h + 14, -w * 0.5, -h - 2); g.closePath(); g.fill();
    g.fillStyle = '#ffe9a8'; yuv(g, -w * 0.36, -h * 0.74, w * 0.22, w * 0.2, 5); g.fill(); g.stroke(); yuv(g, w * 0.14, -h * 0.74, w * 0.22, w * 0.2, 5); g.fill(); g.stroke();
    g.fillStyle = '#ff8a7a'; yuv(g, -w * 0.1, -h * 0.55, w * 0.2, h * 0.55, w * 0.08); g.fill(); g.stroke();
    g.fillStyle = '#b9a6ff'; yuv(g, w * 0.26, -h - w * 0.4, w * 0.12, w * 0.2, 3); g.fill(); g.stroke();
    g.restore();
    if (bacaX) bacaX.push({ x: x + w * 0.32, y: y - h - w * 0.36 });
  }
  function dagCiz(g, x, taban, w, h, renk) {
    g.save(); g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = KON;
    g.fillStyle = renk; g.beginPath(); g.moveTo(x - w / 2, taban); g.quadraticCurveTo(x - w * 0.18, taban - h * 0.9, x, taban - h); g.quadraticCurveTo(x + w * 0.18, taban - h * 0.9, x + w / 2, taban); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x - w * 0.13, taban - h * 0.72); g.quadraticCurveTo(x - w * 0.06, taban - h * 0.88, x, taban - h);
    g.quadraticCurveTo(x + w * 0.06, taban - h * 0.88, x + w * 0.13, taban - h * 0.72); g.quadraticCurveTo(x + w * 0.07, taban - h * 0.66, x + w * 0.02, taban - h * 0.74); g.quadraticCurveTo(x - w * 0.02, taban - h * 0.64, x - w * 0.06, taban - h * 0.72); g.quadraticCurveTo(x - w * 0.1, taban - h * 0.64, x - w * 0.13, taban - h * 0.72); g.closePath(); g.fill();
    g.restore();
  }
  function bulutCiz(g, x, y, s) {
    g.fillStyle = 'rgba(255,255,255,0.92)'; g.beginPath(); g.arc(x, y, 44 * s, 0, TAU); g.arc(x + 56 * s, y + 10 * s, 34 * s, 0, TAU); g.arc(x - 54 * s, y + 14 * s, 30 * s, 0, TAU); g.arc(x + 20 * s, y - 24 * s, 34 * s, 0, TAU); g.fill();
  }
  function arkaBoya(g, W, H, K) {
    var r = MF.rnd(1417), vx0 = -K.ox / K.s - 80, vx1 = (W - K.ox) / K.s + 80, x, i;
    var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#a9dcf8'); gr.addColorStop(0.45, '#d4eefd'); gr.addColorStop(0.78, '#f1faff'); gr.addColorStop(1, '#ffffff');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.save(); g.setTransform(K.s, 0, 0, K.s, K.ox, K.oy);
    // soluk kutup ışığı şeritleri
    var ac = ['#c8f4e4', '#e1d6ff', '#ffe0ee'];
    g.lineCap = 'round';
    for (i = 0; i < 3; i++) {
      g.strokeStyle = ac[i]; g.globalAlpha = 0.45; g.lineWidth = 46;
      g.beginPath(); for (x = vx0; x <= vx1; x += 60) g.lineTo(x, 70 + i * 62 + Math.sin(x * 0.0045 + i * 2.1) * 38); g.stroke();
    }
    g.globalAlpha = 1;
    [[260, 190, 1.0], [980, 130, 0.8], [1640, 200, 1.05], [-300, 160, 0.9], [2060, 140, 0.8], [640, 320, 0.5]].forEach(function (b) { bulutCiz(g, b[0], b[1], b[2]); });
    // uzak dağlar
    var dc = ['#cfd9fb', '#c4e4f7', '#d8cffa'];
    for (x = vx0 - 200, i = 0; x < vx1 + 400; i++) { var w = 420 + r() * 220, h = 190 + r() * 130; dagCiz(g, x + w / 2, 770, w, h, dc[i % 3]); x += w * 0.62; }
    var dc2 = ['#b2dff5', '#c3e9df', '#cdd2f7'];
    for (x = vx0 - 100, i = 0; x < vx1 + 300; i++) { var w2 = 330 + r() * 160, h2 = 120 + r() * 80; dagCiz(g, x + w2 / 2, 772, w2, h2, dc2[(i + 1) % 3]); x += w2 * 0.7; }
    // köy: evler + çamlar
    onb.ba = [];
    var evR = [['#ffe6e0', '#ff8a7a'], ['#e8e0ff', '#b9a6ff'], ['#dcf5ea', '#7fd8b4'], ['#fff2c8', '#ffb02e'], ['#dff1ff', '#6fb4ec']];
    for (x = vx0 + 30, i = 0; x < vx1; i++) { var q = evR[i % 5]; minikEv(g, x + 70, 766, 130 + r() * 30, q[0], q[1], (i % 2 === 0) ? onb.ba : null); x += 330 + r() * 120; }
    for (x = vx0; x < vx1; x += 70 + r() * 70) cam(g, x, 770 + r() * 8, 0.44 + r() * 0.3);
    // yakın tepe
    g.fillStyle = '#eaf6ff'; g.beginPath(); g.moveTo(vx0, 800);
    for (x = vx0; x <= vx1; x += 40) g.lineTo(x, 748 + Math.sin(x * 0.006) * 14 + Math.sin(x * 0.017) * 6);
    g.lineTo(vx1, 800); g.closePath(); g.fill();
    g.restore();
    // kar taneleri parametreleri
    onb.kar = []; var rs = MF.rnd(77); for (i = 0; i < 26; i++) onb.kar.push({ x: rs() * W, y: rs() * H, s: 2.4 + rs() * 3.6, v: 14 + rs() * 22, ph: rs() * 6.3, a: 0.55 + rs() * 0.4 });
  }
  function arkaCiz(ctx, W, H, K, t) {
    var key = W + 'x' + H + ':' + Math.round(K.s * 1000) + ':' + Math.round(K.ox) + ':' + Math.round(K.oy);
    if (onb.k !== key) { var c = document.createElement('canvas'); c.width = W; c.height = H; arkaBoya(c.getContext('2d'), W, H, K); onb.c = c; onb.k = key; }
    ctx.drawImage(onb.c, 0, 0);
    var i, q, u;
    for (i = 0; i < onb.ba.length; i++) {   // baca dumanı
      for (var k = 0; k < 3; k++) {
        u = ((t * 0.18 + k / 3 + i * 0.27) % 1);
        ctx.globalAlpha = 0.55 * (1 - u); ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(K.ox + (onb.ba[i].x + Math.sin(t + k) * 5 + u * 34) * K.s, K.oy + (onb.ba[i].y - u * 90) * K.s, (7 + u * 15) * K.s, 0, TAU); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ffffff';
    for (i = 0; i < onb.kar.length; i++) {
      q = onb.kar[i];
      var fx = (q.x + Math.sin(t * 0.5 + q.ph) * 16 + t * 6) % W, fy = (q.y + t * q.v) % (H * 0.96);
      ctx.globalAlpha = q.a; ctx.beginPath(); ctx.arc(fx, fy, q.s, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  /* ------------------------------------------------------------ düşünce balonu */
  var BULUT = [[-40, 4, 28], [-16, -14, 34], [18, -16, 34], [42, 2, 28], [-18, 14, 27], [18, 14, 27], [0, 0, 32]];
  function balonIcerik(c, t, n) {
    var h = cfg(n).hedef.tur;
    if (h === 'balik') balik(c, -2, 6, 0.46, -0.1);
    else if (h === 'sepet') kova(c, -2, 28, 0.36, 3);
    else ayi(c, -6, 30, 0.2, { yon: -1, atki: '#b9a6ff', t: t, golgesiz: true });
    kalp(c, 40, -20, 0.62);
  }
  function balonCiz(c, cx, cy, s, tx, ty, t, alfa, n) {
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
    balonIcerik(c, t, n);
    c.restore();
  }
  function hedefYeri(n) {   // balonun gösterdiği nokta
    var cf = cfg(n), h = cf.hedef;
    if (h.tur === 'balik') return { x: cf.duvar.x, y: GY - 210 };
    return { x: h.x, y: GY - (h.tur === 'sepet' ? 150 : 270) };
  }
  function hedefKur(d) {
    var hy = hedefYeri(d.n), n = d.n;
    d.h = { tx: hy.x, ty: hy.y, bx: hy.x - 150, by: 250, bs: 2.0, mx: hy.x + 20, my: Math.max(150, hy.y - 90), ms: 1.0, gx: hy.x, gy: GY - 110, gr: 260, bt: 0, re: false, kt: 0 };
    if (n === 2) { d.h.bx = hy.x + 230; d.h.mx = hy.x + 140; }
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
      balonCiz(c, b.x, b.y, b.s, h.tx, h.ty, t, a, d.n);
      var f = es(u / 1.0), hx = b.x + (h.tx - b.x) * f, hy = b.y + (h.ty - 30 - b.y) * f + Math.sin(t * 4) * 4;
      kalp(c, hx, hy, 1.5 * Math.max(0.001, kolayGeri(Math.min(1, u / 0.45))));
    } else balonCiz(c, b.x, b.y, b.s, h.tx, h.ty, t, 1, d.n);
  }
  function minikTikla(d, O, x, y) {
    var h = d.h; if (!h || h.kt > 0 || h.bt < 4.5) return false;
    if (Math.sqrt((x - h.mx) * (x - h.mx) + (y - h.my) * (y - h.my)) < 100) { h.bt = 0; h.re = true; ses(O, 'tik', 0.5); return true; }
    return false;
  }

  /* ------------------------------------------------------------ eşya / hedef yardımcıları */
  function tepsiIkon(tip) {
    return function (c, r) {
      if (tip === 'soguk') bulut(c, 0, -2, r / 86, 0, { sallan: false });
      else if (tip === 'gunes') gunes(c, 0, 0, r / 92, 0.6);
      else { c.save(); c.translate(-r * 0.05, r * 0.74); semsiye(c, 0, 0, r / 200, 0.1); c.restore(); }
    };
  }
  function suMerkez(n) { var s = cfg(n).su; return { x: (s.a + s.b) / 2, y: s.tur === 'yamac' ? ter(n, (s.a + s.b) / 2) - 40 : GY - 30 }; }
  function gerekenler(d) {
    var c = cfg(d.n), l = [], it = d.it;
    if (c.kar) l.push({ tip: 'semsiye', yap: !!it.semsiye, x: c.kar.x, y: GY - 40 - 150 });
    if (c.su) { var m = suMerkez(d.n); l.push({ tip: 'soguk', yap: !!it.soguk, x: m.x, y: m.y }); }
    if (c.duvar) l.push({ tip: 'gunes', yap: !!it.gunes, x: c.duvar.x, y: GY - c.duvar.h / 2 });
    return l;
  }
  function hazirMi(d) { var l = gerekenler(d), i; for (i = 0; i < l.length; i++) if (!l[i].yap) return false; return true; }
  function hazirGuncelle(d, O) { try { O.calistirHazir(hazirMi(d)); } catch (e) {} }
  function sonrakiHamle(d) {
    var l = gerekenler(d), i; for (i = 0; i < l.length; i++) if (!l[i].yap) return { k: 't', tip: l[i].tip, x: l[i].x, y: l[i].y };
    return { k: 'c' };
  }
  function hoverYer(d, tip) {
    var c = cfg(d.n);
    if (tip === 'soguk') { var m = suMerkez(d.n); return { x: m.x - (c.kar ? 45 : 0), y: m.y - 330 }; }
    if (tip === 'gunes') return { x: c.duvar.x - (c.kar ? 70 : 0), y: GY - c.duvar.h - (c.kar ? 250 : 200) };
    return { x: c.kar.x + 84, y: GY - 40 - 128 };   // şemsiye sapı: kardan adamın eli
  }
  function hedefeUygun(d, tip, x, y) {
    var c = cfg(d.n);
    if (tip === 'soguk') return !!(c.su && x > c.su.a - 230 && x < c.su.b + 230 && y < GY + 170);
    if (tip === 'gunes') return !!(c.duvar && Math.abs(x - c.duvar.x) < 400 && y < GY + 170);
    if (tip === 'semsiye') return !!(c.kar && Math.abs(x - c.kar.x) < 290 && y < GY + 170);
    return false;
  }
  function yerles(d, O, tip, x, y) {
    var h = hoverYer(d, tip), it = { tip: tip, x: x, y: y, hx: h.x, hy: h.y, t0: d.t, kilit: false, sev: 0 };
    d.it[tip] = it;
    if (tip === 'soguk') {
      d.su.aktif = true; it.kilit = true; ses(O, 'buz', 0.7); ef(O, 'buz', h.x, GY - 40, { adet: 8 });
    } else if (tip === 'gunes') {
      d.duvar.aktif = true; it.kilit = true; ses(O, 'su', 0.45); ef(O, 'pirilti', cfg(d.n).duvar.x, GY - 200, { adet: 8, renk: '#fff2a8' });
    } else {
      d.kar.golge = true; ses(O, 'yapis', 0.6); ef(O, 'pirilti', cfg(d.n).kar.x, GY - 260, { adet: 6 });
    }
    d.b.mutlu = 1.0; d.b.hopT = 0.001; ef(O, 'kalp', d.b.x + 20, d.b.y - 200, {});
    hazirGuncelle(d, O); d.tp.ayi = d.t;
    return it;
  }
  function yanlisBirak(d, O, tip, x, y) {
    ses(O, 'tik', 0.45); d.b.dusun = 1.1;
    var c = cfg(d.n);
    if (tip === 'gunes' && c.su && x > c.su.a - 150 && x < c.su.b + 150) { ef(O, 'toz', x, y + 40, { adet: 7, renk: '#ffffff' }); ses(O, 'puf', 0.4); }
    else if (tip === 'soguk' && c.duvar && Math.abs(x - c.duvar.x) < 220) ef(O, 'buz', x, y + 40, { adet: 4 });
  }

  /* ------------------------------------------------------------ ayının yolu */
  function sonDurak(d) {   // ayının sıradaki durağı (engel) ya da null
    var c = cfg(d.n), L = [];
    if (c.su) {
      if (c.su.tur === 'yamac') { if (!d.kaydi) L.push({ k: 'yamac', x: c.su.a - 80, ok: d.su.p >= 1, surer: d.su.aktif && d.su.p < 1 }); }
      else L.push({ k: 'su', x: c.su.a - BF - 14, ok: d.su.p >= 1, surer: d.su.aktif && d.su.p < 1 });
    }
    if (c.duvar) L.push({ k: 'duvar', x: c.duvar.x - c.duvar.w / 2 - BF - 16, ok: d.duvar.m >= 0.97, surer: d.duvar.aktif && d.duvar.m < 0.97 });
    var i, best = null;
    for (i = 0; i < L.length; i++) {
      if (L[i].k === 'yamac') { if (d.b.x <= L[i].x + 6 && (!best || L[i].x < best.x)) best = L[i]; continue; }
      if (L[i].ok) continue;
      if (L[i].x >= d.b.x - 4 && (!best || L[i].x < best.x)) best = L[i];
    }
    return best;
  }
  function bitisYeri(d) {
    var c = cfg(d.n), h = c.hedef;
    if (h.tur === 'anne') return h.x - 372;
    if (h.tur === 'balik') return c.duvar.x - 175;
    return h.x - 250;
  }

  function takilBaslat(d, O, dur) {
    var b = d.b; b.mod = 'takil'; b.mt = 0; b.takilK = dur.k;
    ses(O, 'tik', 0.4);
  }
  function kazanBaslat(d, O) {
    d.faz = 'bitir'; d.bt = 0; d.b.mod = 'sevin'; d.b.mt = 0; d.kazFx = 0;
  }
  function hoppalaYap(d, O, sebep) {
    if (d.faz === 'hop') return;
    d.faz = 'hop'; d.hopSebep = sebep || 'yol'; d.b.mod = sebep === 'kar' ? 'dur' : d.b.mod;
    ses(O, 'tok', 0.4); O.hoppala();
  }

  /* ------------------------------------------------------------ yardım eli */
  function elDurdur(d, O) { try { if (d.hn && d.hn.ph) { O.gosterEl(null); O.ipucuSil(); } } catch (e) {} if (d.hn) { d.hn.ph = 0; d.hn.idle = 0; } }
  function elBaslat(d, O) {
    var hn = d.hn || (d.hn = { ph: 0, idle: 0, ilk: false, t: 0 }), A = global.ARAYUZ, mv = sonrakiHamle(d), a = null, ip = null;
    try {
      if (mv.k === 't') {
        var tp = A && A.tepsiNoktasi && A.tepsiNoktasi(TIPAD[mv.tip]); tp = tp && O.ekranSahne(tp.x, tp.y);
        var hy = hoverYer(d, mv.tip);
        if (tp) a = [tp.x, tp.y, mv.x, mv.y]; ip = [mv.x, mv.y, 120];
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
        if (mv.k === 't') {
          O.ipucu(mv.x, mv.y, 120);
          var A = global.ARAYUZ, tp = A && A.tepsiNoktasi && A.tepsiNoktasi(TIPAD[mv.tip]); tp = tp && O.ekranSahne(tp.x, tp.y);
          if (tp) O.gosterEl(tp.x, tp.y, mv.x, mv.y);
        }
      }
    } catch (e) { hata('ipucu', e); }
  }

  /* ------------------------------------------------------------ dokun-sevin */
  function tikla(d, O, x, y) {
    var c = cfg(d.n), b = d.b;
    if (Math.abs(x - b.x) < 120 && y > b.y - 230 && y < b.y + 40) {
      b.hopT = 0.001; b.mutlu = 1.0; d.tp.ayi = d.t; ef(O, 'kalp', b.x + 30, b.y - 210, {}); ses(O, 'ayi', 0.7); return true;
    }
    if (c.hedef.tur === 'anne' && Math.abs(x - c.hedef.x) < 150 && y > GY - 360 && y < GY + 30) {
      d.tp.anne = d.t; ef(O, 'kalp', c.hedef.x - 20, GY - 330, {}); ses(O, 'ayi', 0.6); return true;
    }
    if (c.kar && Math.abs(x - c.kar.x) < 100 && y > GY - 330 && y < GY && d.kar.m < 0.5) {
      d.tp.kar = d.t; ef(O, 'kar', c.kar.x, GY - 250, { adet: 6 }); ses(O, 'kikir', 0.5); return true;
    }
    var k;
    for (k in d.it) { var it = d.it[k]; if (Math.abs(x - it.x) < 90 && Math.abs(y - it.y) < 90) { it.sev = d.t; ses(O, 'kikir', 0.5); ef(O, 'pirilti', it.x, it.y, { adet: 5 }); return true; } }
    return false;
  }

  /* ------------------------------------------------------------ harita kartı resimleri */
  function bolumIkon(n) {
    return function (c, r) {
      try {
        c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; var s = r / 100;
        if (n === 66) {
          c.fillStyle = '#5fbdf0'; c.strokeStyle = KON; c.lineWidth = 4; yuv(c, -90 * s, -40 * s, 180 * s, 110 * s, 14 * s); c.fill(); c.stroke();
          c.fillStyle = '#f2fcff'; yuv(c, -52 * s, -22 * s, 104 * s, 34 * s, 12 * s); c.fill(); c.stroke();
          c.fillStyle = '#ffffff'; yuv(c, -100 * s, -36 * s, 42 * s, 28 * s, 10 * s); c.fill(); c.stroke(); yuv(c, 58 * s, -36 * s, 42 * s, 28 * s, 10 * s); c.fill(); c.stroke();
          kristal(c, 0, 2 * s, 14 * s, 0.3);
          ayi(c, -64 * s, -34 * s, 0.34 * s, { golgesiz: true });
        } else if (n === 67) {
          c.save(); c.scale(s * 0.95, s * 0.95); c.translate(0, -GY + 76); buzBlok(c, 0, 150, 150, 0, 0, true); c.restore();
        } else if (n === 68) {
          c.fillStyle = '#f3faff'; c.strokeStyle = KON; c.lineWidth = 4; c.beginPath(); c.moveTo(-96 * s, 70 * s); c.lineTo(-96 * s, -20 * s); c.lineTo(-30 * s, -30 * s); c.quadraticCurveTo(20 * s, 20 * s, 96 * s, 56 * s); c.lineTo(96 * s, 70 * s); c.closePath(); c.fill(); c.stroke();
          c.strokeStyle = '#8fd8ff'; c.lineWidth = 12 * s; c.beginPath(); c.moveTo(-28 * s, -38 * s); c.quadraticCurveTo(20 * s, 10 * s, 84 * s, 44 * s); c.stroke();
          c.strokeStyle = '#ffffff'; c.lineWidth = 4 * s; c.beginPath(); c.moveTo(-26 * s, -44 * s); c.quadraticCurveTo(18 * s, 4 * s, 76 * s, 38 * s); c.stroke();
          ayi(c, -48 * s, -26 * s, 0.34 * s, { golgesiz: true });
        } else if (n === 69) {
          karAdam(c, -26 * s, 82 * s, 0.4 * s, 0, 0, 'cool', false);
          semsiye(c, 28 * s, 30 * s, 0.4 * s, 0.1);
        } else {
          iglo(c, 0, 66 * s, 0.62 * s, 1, 0);
          kristal(c, -64 * s, -58 * s, 14 * s, 0.2); kristal(c, 70 * s, -50 * s, 11 * s, 0.8);
          c.strokeStyle = '#7fd8b4'; c.globalAlpha = 0.8; c.lineWidth = 10 * s; c.beginPath(); c.moveTo(-90 * s, -70 * s); c.quadraticCurveTo(0, -100 * s, 90 * s, -62 * s); c.stroke();
          c.strokeStyle = '#b9a6ff'; c.beginPath(); c.moveTo(-90 * s, -52 * s); c.quadraticCurveTo(0, -84 * s, 90 * s, -44 * s); c.stroke(); c.globalAlpha = 1;
        }
        c.restore();
      } catch (e) { hata('ikon', e); }
    };
  }

  /* ------------------------------------------------------------ ADA */
  var ADA = {
    id: 'buz', sira: 14, ad: 'Buz Köyü', renk: '#7cc6ee',
    ikon: function (ctx, r) {
      try {
        ctx.save(); ctx.lineJoin = 'round';
        var g = ctx.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#bfe6ff'); g.addColorStop(1, '#f4fbff');
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = g; ctx.fill();
        ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r - 1, 0, TAU); ctx.clip();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(0, r * 0.95, r * 1.3, r * 0.55, 0, 0, TAU); ctx.fill();
        ctx.save(); ctx.translate(-r * 0.12, r * 0.52); ctx.scale(r / 190, r / 190); iglo(ctx, 0, 0, 1, 1, 0); ctx.restore();
        ctx.save(); ctx.translate(r * 0.5, r * 0.5); ctx.scale(r / 300, r / 300); cam(ctx, 0, 0, 1); ctx.restore();
        kristal(ctx, -r * 0.5, -r * 0.42, r * 0.16, 0.2); kristal(ctx, r * 0.42, -r * 0.5, r * 0.12, 0.7); kristal(ctx, r * 0.05, -r * 0.3, r * 0.08, 1.1);
        ctx.restore(); ctx.restore();
      } catch (e) { hata('ada ikon', e); }
    },
    arkaPlan: function (ctx, W, H, K, t) { try { arkaCiz(ctx, W, H, K, t); } catch (e) { hata('arkaPlan', e); } },
    bolumler: [
      { adNo: 1, ikon: bolumIkon(66), ad: 'Buz köprü', sesler: { giris: 'buz1_giris', ogret: 'buz1_ogret', ipucu: 'buz1_ipucu', bitis: 'buz1_bitis' }, yerGoster: true, ipucuSonra: 1, dikeyOdak: { x0: 340, x1: 1600 } },
      { adNo: 2, ikon: bolumIkon(67), ad: 'Buzdaki balık', sesler: { giris: 'buz2_giris', ogret: 'buz2_ogret', ipucu: 'buz2_ipucu', bitis: 'buz2_bitis' }, yerGoster: true, ipucuSonra: 1, dikeyOdak: { x0: 300, x1: 1580 } },
      { adNo: 3, ikon: bolumIkon(68), ad: 'Buz kaydırağı', sesler: { giris: 'buz3_giris', ogret: 'buz3_ogret', ipucu: 'buz3_ipucu', bitis: 'buz3_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 300, x1: 1580 } },
      { adNo: 4, ikon: bolumIkon(69), ad: 'Kardan adam', sesler: { giris: 'buz4_giris', ogret: 'buz4_ogret', ipucu: 'buz4_ipucu', bitis: 'buz4_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 330, x1: 1600 } },
      { adNo: 5, ikon: bolumIkon(70), ad: 'Buz Köyü şenliği', sesler: { giris: 'buz5_giris', ogret: 'buz5_ogret', ipucu: 'buz5_ipucu', bitis: 'buz5_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 230, x1: 1600 } }
    ],

    baslat: function (n, O) {
      AKT = n;
      var c = cfg(n);
      var d = {
        n: n, t: 0, faz: 'kur', it: {}, el: null, tp: {}, hn: null, h: null, kazVerildi: false, kaydi: false, sl: null, hopSebep: '', kazFx: 0, bt: 0,
        b: { x: c.x0, y: ter(n, c.x0), mod: 'dur', ph: 0, mt: 0, hopT: -1, mutlu: 0, dusun: 0, takilK: '', yon: 1 },
        su: c.su ? { p: 0, aktif: false, bitti: false } : null,
        duvar: c.duvar ? { m: 0, aktif: false, bitti: false, wob: 0 } : null,
        kar: c.kar ? { m: 0, golge: false } : null,
        fish: null
      };
      ADA._d = d;
      try {
        O.tepsi(c.tepsi.map(function (e) { return { tip: TIPAD[e[0]], adet: e[1], ikon: tepsiIkon(e[0]) }; }));
        O.calistirVar(true); hazirGuncelle(d, O);
        hedefKur(d); d.tp.ayi = 0;
        ipucuVer(d, O);
      } catch (e) { hata('baslat', e); }
      return d;
    },

    guncelle: function (d, dt, O) {
      try {
        d.t += dt;
        var n = d.n, c = cfg(n), b = d.b, k, it;
        try { elGuncelle(d, dt, O); } catch (e) { hata('el', e); }
        if (d.h) { d.h.bt += Math.min(dt, 0.1); d.h.kt = (d.faz === 'bitir') ? d.h.kt + Math.min(dt, 0.1) : 0; }
        if (b.hopT > 0) { b.hopT += dt; if (b.hopT > 1.1) b.hopT = -1; }
        if (b.mutlu > 0) b.mutlu = Math.max(0, b.mutlu - dt);
        if (b.dusun > 0) b.dusun = Math.max(0, b.dusun - dt);
        // yerleşmiş eşyalar hedeflerine süzülür
        for (k in d.it) { it = d.it[k]; var kk = Math.min(1, dt * 7); it.x += (it.hx - it.x) * kk; it.y += (it.hy - it.y) * kk; }
        // donma
        if (d.su && d.su.aktif && d.su.p < 1) {
          d.su.p = Math.min(1, d.su.p + dt / 3.8);
          d.su.fx = (d.su.fx || 0) - dt;
          if (d.su.fx <= 0) {
            d.su.fx = 0.32; d.su.fc = (d.su.fc || 0) + 1; var sx0 = (c.su.a + c.su.b) / 2, hw = es(d.su.p) * ((c.su.b - c.su.a) / 2 + 14), ex = (d.su.fc & 1) ? sx0 - hw : sx0 + hw;
            ex = cl(ex, c.su.a + 10, c.su.b - 10); ef(O, 'buz', ex, c.su.tur === 'yamac' ? ter(n, ex) - 30 : GY - 30, { adet: 3 });
          }
          if (d.su.p >= 1) { d.su.bitti = true; ses(O, 'isik', 0.7); ses(O, 'can', 0.35); ef(O, 'pirilti', (c.su.a + c.su.b) / 2, GY - 40, { adet: 14, renk: '#e8f7ff' }); b.mutlu = 1.2; b.hopT = 0.001; }
        }
        // erime
        if (d.duvar && d.duvar.aktif && d.duvar.m < 1) {
          d.duvar.m = Math.min(1, d.duvar.m + dt / 4.2);
          d.duvar.fx = (d.duvar.fx || 0) - dt;
          if (d.duvar.fx <= 0 && d.duvar.m < 0.97) { d.duvar.fx = 0.4; d.duvar.fc = (d.duvar.fc || 0) + 1; ef(O, 'plop', c.duvar.x + Math.sin(d.duvar.fc * 2.3) * c.duvar.w * 0.4, GY - 14, { boyut: 0.5, az: true }); }
          if (d.duvar.m >= 1) {
            d.duvar.bitti = true; ses(O, 'plop', 0.6); ses(O, 'su', 0.5);
            ef(O, 'pirilti', c.duvar.x, GY - 90, { adet: 14, renk: '#cfeeff' }); ef(O, 'plop', c.duvar.x, GY - 20, { boyut: 1.0 });
            b.mutlu = 1.2; b.hopT = 0.001;
            if (c.duvar.balik && !d.fish) d.fish = { t: 0, yedi: false, yt: 0 };
          }
        }
        // kardan adam
        if (d.kar) {
          var gunVar = !!d.it.gunes && d.duvar.aktif;
          if (gunVar && !d.kar.golge && d.kar.m < 1) {
            d.kar.m = Math.min(1, d.kar.m + dt / 9);
            if (d.kar.m >= 1) {
              ef(O, 'plop', c.kar.x, GY - 50, { boyut: 1.2 }); ses(O, 'plop', 0.5);
              if (d.faz === 'kur' || d.faz === 'yuru' || d.faz === 'takil') hoppalaYap(d, O, 'kar');
            }
          }
        }
        // balık
        if (d.fish) d.fish.t += dt;
        // ayı
        ayiGuncelle(d, dt, O);
        if (d.faz === 'bitir') bitirGuncelle(d, dt, O);
      } catch (e) { hata('guncelle', e); }
    },

    ciz: function (d, ctx, O) {
      try { sahneCiz(d, ctx, O); } catch (e) { hata('ciz', e); }
    },

    dokun: function (d, tur, x, y, O) {
      try {
        if (tur === 'bas' || tur === 'surukle') elDurdur(d, O);
        if (tur === 'bas') {
          if (minikTikla(d, O, x, y)) return;
          if (d.faz === 'kur') {
            var k, it;
            for (k in d.it) {
              it = d.it[k];
              if (!it.kilit && Math.abs(x - it.x) < 100 && Math.abs(y - it.y) < 130) {
                delete d.it[k]; if (k === 'semsiye' && d.kar) d.kar.golge = false;
                d.el = { tip: k, x: x, y: y }; ses(O, 'al', 0.6); hazirGuncelle(d, O); return;
              }
            }
          }
          tikla(d, O, x, y);
        } else if (tur === 'surukle') {
          if (d.el) { d.el.x = x; d.el.y = y; }
        } else if (tur === 'birak') {
          if (d.el) {
            var el = d.el; d.el = null;
            if (d.faz !== 'kur') { try { O.tepsiArtir(TIPAD[el.tip]); } catch (e) {} return; }
            if (hedefeUygun(d, el.tip, x, y) && !d.it[el.tip]) yerles(d, O, el.tip, x, y);
            else { yanlisBirak(d, O, el.tip, x, y); try { O.tepsiArtir(TIPAD[el.tip]); } catch (e) {} hazirGuncelle(d, O); }
          }
        }
      } catch (e) { hata('dokun', e); }
    },

    tepsidenAl: function (d, tip, x, y, O) {
      try {
        var t = String(tip).replace(/^bz_/, '');
        if (d.faz !== 'kur' || d.it[t]) { try { O.tepsiArtir(tip); } catch (e) {} return; }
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
        if (d.el) { try { O.tepsiArtir(TIPAD[d.el.tip]); } catch (e) {} d.el = null; }
        d.faz = 'yuru'; d.b.mod = 'yuru'; d.b.mt = 0;
        ses(O, 'puf', 0.5);
      } catch (e) { hata('calistir', e); }
    },

    sifirla: function (d, O) {
      try {
        if (d.hn) { d.hn.ph = 0; d.hn.idle = 0; d.hn.ilk = false; }
        var c = cfg(d.n), b = d.b;
        if (d.hopSebep === 'kar' && d.kar) {   // kardan adam eridi: ısı grubunu başa al (güneş tepsiye, duvar yine buz, kardan adam yeniden)
          if (d.it.gunes) { delete d.it.gunes; try { O.tepsiArtir(TIPAD.gunes); } catch (e) {} }
          d.duvar.m = 0; d.duvar.aktif = false; d.duvar.bitti = false; d.kar.m = 0;
          ef(O, 'buz', c.duvar.x, GY - 120, { adet: 8 }); ef(O, 'pirilti', c.kar.x, GY - 120, { adet: 6 });
        }
        if (d.el) { try { O.tepsiArtir(TIPAD[d.el.tip]); } catch (e) {} }
        d.hopSebep = '';
        d.faz = 'kur'; d.el = null; d.kaydi = false; d.sl = null;
        b.x = c.x0; b.y = ter(d.n, b.x); b.mod = 'dur'; b.mt = 0; b.dusun = 1.4; b.takilK = ''; b.rot = 0; b.bek = false;
        if (d.h) { d.h.bt = 0; d.h.re = false; }
        hazirGuncelle(d, O); ipucuVer(d, O);
      } catch (e) { hata('sifirla', e); }
    },

    oto: function (d, O) {
      try {
        var l = gerekenler(d), i;
        for (i = 0; i < l.length; i++) {
          if (!l[i].yap && !d.it[l[i].tip]) { try { O.tepsiAzalt(TIPAD[l[i].tip]); } catch (e) {} yerles(d, O, l[i].tip, l[i].x, l[i].y - 100); }
        }
        O.calistirBas();
      } catch (e) { hata('oto', e); }
    },

    ipucu: function (d, O) { try { elBaslat(d, O); } catch (e) { hata('ipucu', e); } },

    temizle: function (d, O) { }
  };

  /* ------------------------------------------------------------ ayı hareketi */
  function ayiGuncelle(d, dt, O) {
    var b = d.b, c = cfg(d.n), n = d.n;
    b.mt += dt;
    if (d.faz === 'yuru') {
      if (b.mod === 'kayma') {
        var sl = d.sl;
        if (b.x < 1060) sl.v = Math.min(sl.v + 380 * dt * (0.3 + 0.9 * Math.abs(Math.sin(egimA(n, b.x)))), 470);
        else sl.v = Math.max(0, sl.v - 560 * dt);
        b.x += sl.v * dt; b.y = ter(n, b.x); b.rot = egimA(n, b.x) * 0.9;
        sl.sp = (sl.sp || 0) - dt;
        if (sl.sp <= 0 && sl.v > 120) { sl.sp = 0.11; ef(O, 'kar', b.x - 40, b.y - 20, { adet: 3 }); }
        if (sl.v > 200 && !sl.ses) { sl.ses = 1; ses(O, 'buz', 0.8); }
        if (b.x >= 1060 && sl.v <= 30) { b.mod = 'yuru'; b.rot = 0; d.kaydi = true; ef(O, 'toz', b.x, b.y - 10, { adet: 8, renk: '#ffffff' }); ef(O, 'kar', b.x, b.y - 30, { adet: 8 }); ses(O, 'plop', 0.5); b.hopT = 0.001; }
        return;
      }
      if (b.mod === 'takil') {
        if (b.mt > 1.9) hoppalaYap(d, O, 'yol');
        return;
      }
      var dur = sonDurak(d), tx = dur ? dur.x : bitisYeri(d), dx = tx - b.x;
      if (dx > 3) {
        b.x += Math.min(dx, HIZ * dt); b.ph += dt * 9.4; b.mod = 'yuru'; b.bek = false; b.y = ter(n, b.x);
        if (((b.ph / Math.PI) | 0) !== b.pp) { b.pp = (b.ph / Math.PI) | 0; if ((b.pp & 1) === 0) ses(O, 'tik', 0.12); }
      } else {
        b.mod = 'dur'; b.bek = true;
        if (dur) {
          if (dur.k === 'yamac') {
            if (dur.ok) { b.mod = 'kayma'; d.sl = { v: 90 }; ef(O, 'pirilti', b.x + 40, b.y - 160, { adet: 8 }); ses(O, 'ayi', 0.7); b.hopT = 0.001; }
            else if (!dur.surer) takilBaslat(d, O, dur);
          } else if (!dur.surer && !dur.ok) takilBaslat(d, O, dur);
        } else if (d.faz === 'yuru') {
          if (c.hedef.tur === 'balik' && d.fish && d.fish.t < 1.6) return;   // balık yere insin
          if (d.kar && !d.kar.golge && d.it.gunes) return;   // kardan adam güneşte eriyor: şenlik beklesin
          kazanBaslat(d, O);
        }
      }
    } else if (d.faz === 'kur' || d.faz === 'hop') {
      if (b.mod !== 'dur' && d.faz === 'kur') b.mod = 'dur';
    }
  }

  function bitirGuncelle(d, dt, O) {
    var c = cfg(d.n), b = d.b, h = c.hedef, bt, hx = h.x;
    d.bt += dt; bt = d.bt;
    if (d.bt < 0.02) { try { O.feza('sevin'); } catch (e) {} }
    if (h.tur === 'anne') {
      var f = d.kazFx;
      if (f < 1 && bt > 0.3) { d.kazFx = 1; ef(O, 'kalp', (b.x + hx) / 2, GY - 330, {}); ef(O, 'kalp', (b.x + hx) / 2 - 40, GY - 280, {}); ses(O, 'ayi', 0.7); b.hopT = 0.001; d.tp.anne = d.t; }
      if (f < 2 && bt > 0.9) { d.kazFx = 2; ef(O, 'buz', (b.x + hx) / 2, GY - 60, { adet: 8 }); ef(O, 'konfeti', (b.x + hx) / 2, GY - 360, { adet: 24 }); ses(O, 'can', 0.6); }
      if (f < 3 && bt > 1.7) { d.kazFx = 3; ef(O, 'kalp', hx - 40, GY - 330, {}); d.tp.anne = d.t; b.hopT = 0.001; ses(O, 'ayi', 0.6); }
      if (d.n === 5 && f < 4 && bt > 1.0) { d.kazFx = 4; ef(O, 'havai', 1000, 280, { renk: '#7fd8b4', olcek: 1.6 }); ef(O, 'havai', 1300, 260, { renk: '#ff9fcb', olcek: 1.6 }); }
      if (d.n === 5 && d.kazFx === 4 && bt > 2.2) { d.kazFx = 5; ef(O, 'havai', 800, 300, { renk: '#b9a6ff', olcek: 1.6 }); ef(O, 'havai', 1450, 330, { renk: '#ffd45c', olcek: 1.6 }); ef(O, 'konfeti', 1100, 300, { adet: 40 }); ses(O, 'can', 0.6); }
    } else if (h.tur === 'balik') {
      var fh = d.fish;
      if (fh && !fh.yedi && bt > 0.5) { fh.yedi = true; fh.yt = 0; }
      if (fh && fh.yedi) {
        fh.yt += dt;
        if (!fh.ses1 && fh.yt > 0.5) { fh.ses1 = 1; ses(O, 'tik', 0.5); ses(O, 'ayi', 0.5); }
        if (!fh.ses2 && fh.yt > 1.1) { fh.ses2 = 1; ses(O, 'tik', 0.5); }
        if (!fh.ses3 && fh.yt > 1.7) { fh.ses3 = 1; ef(O, 'kalp', b.x + 70, b.y - 230, {}); ef(O, 'konfeti', b.x + 60, GY - 380, { adet: 22 }); ef(O, 'buz', b.x + 60, GY - 60, { adet: 6 }); ses(O, 'can', 0.6); b.hopT = 0.001; }
      }
    } else {   // sepet
      if (!d.fish) d.fish = { t: 0, yedi: false, yt: 0 };
      var fs = d.fish; fs.yt += dt;
      if (!fs.ses1 && fs.yt > 0.9) { fs.ses1 = 1; ses(O, 'tik', 0.5); ses(O, 'ayi', 0.5); }
      if (!fs.ses2 && fs.yt > 1.6) { fs.ses2 = 1; ef(O, 'kalp', b.x + 70, b.y - 230, {}); ef(O, 'konfeti', b.x + 100, GY - 380, { adet: 26 }); ef(O, 'buz', b.x + 90, GY - 60, { adet: 8 }); ses(O, 'can', 0.6); b.hopT = 0.001; }
    }
    if (!d.kazVerildi && bt > (d.n === 5 ? 3.4 : 2.4)) { d.kazVerildi = true; O.kazandi(); }
  }

  /* ------------------------------------------------------------ sahne çizimi */
  function sahneCiz(d, c, O) {
    var n = d.n, cf = cfg(n), t = d.t, b = d.b, K = null, i, k, it;
    try { K = O.kamera(); } catch (e) {}
    CK = K;
    var cw = c.canvas.width, vx0 = K ? -K.ox / K.s - 40 : -300, vx1 = K ? (cw - K.ox) / K.s + 40 : 1900;
    // zemin
    if (cf.su && cf.su.tur === 'nehir') { zeminParca(c, n, vx0, cf.su.a, false, true); zeminParca(c, n, cf.su.b, vx1, true, false); suCiz(c, d, t, n); }
    else { zeminParca(c, n, vx0, vx1, false, false); if (cf.su) suCiz(c, d, t, n); }
    // yol kenarı süsleri (arka şerit)
    for (i = 0; i < 9; i++) {
      var dx = vx0 + 120 + i * 270 + ((i * 97) % 90); if (cf.su && dx > cf.su.a - 40 && dx < cf.su.b + 40) continue;
      if (n === 3 && dx > 220 && dx < 1100) continue;
      var dy = ter(n, dx) - FAR + 18;
      if (i % 3 === 0) kristal(c, dx, dy - 22, 15, 0.3);
      else if (i % 3 === 1) { c.fillStyle = '#ffffff'; c.strokeStyle = KON; c.lineWidth = 3; c.beginPath(); c.ellipse(dx, dy, 30, 12, 0, Math.PI, 0); c.fill(); c.stroke(); }
      else { c.fillStyle = '#dff3ff'; c.strokeStyle = KON; c.lineWidth = 3; c.beginPath(); c.moveTo(dx - 12, dy + 6); c.lineTo(dx - 4, dy - 30); c.lineTo(dx + 8, dy + 6); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(dx + 6, dy + 6); c.lineTo(dx + 16, dy - 18); c.lineTo(dx + 24, dy + 6); c.closePath(); c.fill(); c.stroke(); }
    }
    hedefParla(d, c);
    // iglo (anne hedefi) ve anne
    var hd = cf.hedef;
    if (hd.tur === 'anne') {
      var finalIsik = (n === 5 && d.faz === 'bitir') ? es(d.bt / 1.2) : 0, hazirIsik = (d.faz === 'bitir') ? es(d.bt / 0.8) : 0;
      iglo(c, hd.x + 30, GY - 34, 1.4, Math.max(finalIsik, hazirIsik * 0.8), t);
    }
    if (hd.tur === 'sepet') {
      var sdy = d.fish && d.fish.yt > 0.2 ? 2 : 3;
      kova(c, hd.x, GY - 8, 1.25, sdy);
    }
    // kardan adam (arka şerit)
    if (d.kar) {
      var kx = cf.kar.x, ky = GY - 40, sunA = !!d.it.gunes, yuz = d.kar.m >= 0.985 ? 'uzgun' : (sunA ? (d.kar.golge ? 'cool' : 'kork') : 'n');
      var zp = d.tp.kar != null && t - d.tp.kar < 0.6 ? Math.abs(Math.sin((t - d.tp.kar) * 12)) * 22 : 0;
      if (d.faz === 'bitir') zp = Math.abs(Math.sin(t * 6)) * 24;
      karAdam(c, kx, ky - zp, 1.0, d.kar.m, t, yuz, d.faz === 'bitir');
    }
    if (d.kar && d.it.semsiye && d.it.gunes && d.kar.m < 1) {   // şemsiyenin gölgesi (ayının altında kalsın)
      c.fillStyle = 'rgba(80,110,200,0.16)'; c.beginPath(); c.ellipse(cf.kar.x + 4, GY - 40 - 118, 92, 142, 0, 0, TAU); c.fill();
      c.fillStyle = 'rgba(80,110,200,0.2)'; c.beginPath(); c.ellipse(cf.kar.x, GY - 40, 100, 14, 0, 0, TAU); c.fill();
    }
    // duvar / blok
    if (d.duvar) {
      var wb = d.duvar.aktif && d.duvar.m < 1 ? Math.sin(t * 38) * 0.8 : 0;
      c.save(); c.translate(wb, 0);
      var tak = d.b.mod === 'takil' && b.takilK === 'duvar' ? Math.sin(t * 30) * 2.4 : 0;
      c.translate(tak, 0);
      // balık blok içinde değilse bloktan çıkmış (aşağıda çizilir)
      buzBlok(c, cf.duvar.x, cf.duvar.w, cf.duvar.h, d.duvar.m, t, cf.duvar.balik && !d.fish);
      c.restore();
    }
    // balık (bloktan çıkınca)
    if (d.fish && cf.duvar && cf.duvar.balik) {
      var fh = d.fish, fx2 = cf.duvar.x, fy2, fr = 0, fsc = 1.55;
      if (fh.t < 0.55) { var q = fh.t / 0.55; fx2 = cf.duvar.x + 10 * q; fy2 = GY - 80 - Math.sin(Math.PI * q) * 90 + 60 * q; fr = -0.4 + q * 0.4; }
      else { var q2 = fh.t - 0.55; fx2 = cf.duvar.x + 10; var amp = Math.max(0, 1 - q2 / 1.2); fy2 = GY - 34 - Math.abs(Math.sin(q2 * 7)) * 46 * amp; fr = Math.sin(q2 * 7) * 0.35 * amp; }
      if (fh.yedi) {
        var ye = es(fh.yt / 1.5), ha = b.x + 118, hb = b.y - 98;
        fx2 = lerp(fx2, ha, es(Math.min(1, fh.yt / 0.5))); fy2 = lerp(fy2, hb, es(Math.min(1, fh.yt / 0.5))) - Math.sin(Math.PI * Math.min(1, fh.yt / 0.5)) * 40; fsc = 1.55 * Math.max(0, 1 - ye * 1.0);
        fr = lerp(fr, 0.1, es(Math.min(1, fh.yt / 0.5)));
      }
      if (fsc > 0.05) balik(c, fx2, fy2, fsc, fr);
    }
    if (hd.tur === 'sepet' && d.fish) {   // kovadan ayının ağzına zıplayan balık
      var fs2 = d.fish, pp = fs2.yt / 1.2;
      if (pp > 0 && pp < 1) { var ax = hd.x, ay = GY - 90, bx2 = b.x + 118, by2 = b.y - 98; balik(c, lerp(ax, bx2, es(pp)), lerp(ay, by2, es(pp)) - Math.sin(Math.PI * pp) * 130, 0.85 * (1 - 0.6 * es(pp)), -0.6 + 1.2 * pp); }
    }
    // anne ayı
    if (hd.tur === 'anne') {
      var tm = d.tp.anne != null && t - d.tp.anne < 1.4;
      var sevAn = d.faz === 'bitir' && d.bt > 0.3;
      var wv = (t % 6.5) < 1.6 || tm || sevAn;
      var ah = sevAn ? Math.abs(Math.sin((d.bt - 0.3) * 5)) * 22 * Math.max(0, 1 - (d.bt - 0.3) / 3) : 0;
      ayi(c, hd.x, GY, 1.45, { yon: -1, t: t + 2, atki: '#b9a6ff', sal: wv, goz: sevAn ? 'm' : 'n', agiz: sevAn ? 0.6 : 0, hop: ah, bak: -0.6 });
    }
    // ayı
    ayiCiz(d, c, O);
    // yerleşmiş eşyalar + etkileri
    etkiCiz(d, c, O);
    // balon
    hedefBalon(d, c);
    // sürüklenen eşya
    if (d.el) {
      var el = d.el, uy = hedefeUygun(d, el.tip, el.x, el.y);
      if (uy) {
        c.save(); c.strokeStyle = 'rgba(255,236,130,0.9)'; c.lineWidth = 8; c.setLineDash([16, 12]); c.lineDashOffset = -t * 20;
        var hy2 = el.tip === 'soguk' ? suMerkez(n) : el.tip === 'gunes' ? { x: cf.duvar.x, y: GY - cf.duvar.h / 2 } : { x: cf.kar.x, y: GY - 150 };
        var rw = el.tip === 'soguk' ? (cf.su.b - cf.su.a) / 2 + 70 : el.tip === 'gunes' ? cf.duvar.w / 2 + 60 : 120, rh = el.tip === 'gunes' ? cf.duvar.h / 2 + 50 : (el.tip === 'soguk' ? 90 : 170);
        c.beginPath(); c.ellipse(hy2.x, hy2.y, rw, rh, 0, 0, TAU); c.stroke(); c.restore();
      }
      c.save(); c.shadowColor = 'rgba(0,0,0,0.25)'; c.shadowBlur = 12; c.shadowOffsetY = 8;
      if (el.tip === 'soguk') bulut(c, el.x, el.y - 10, 1.15, t);
      else if (el.tip === 'gunes') gunes(c, el.x, el.y - 10, 1.0, t);
      else semsiye(c, el.x, el.y + 90, 0.95, -0.2);
      c.restore();
    }
    // kutup ışığı (final)
    if (n === 5 && d.faz === 'bitir') {
      var al = es(d.bt / 1.6), cols = ['#7fffd4', '#b9a6ff', '#ff9fcb'], j;
      c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
      for (j = 0; j < 3; j++) {
        c.globalAlpha = 0.3 * al; c.strokeStyle = cols[j]; c.lineWidth = 64 - j * 8;
        c.beginPath(); for (i = vx0; i <= vx1; i += 50) c.lineTo(i, 110 + j * 56 + Math.sin(i * 0.005 + t * 0.7 + j * 2.1) * 46); c.stroke();
        c.globalAlpha = 0.45 * al; c.lineWidth = 16; c.stroke();
      }
      c.restore();
    }
  }

  function ayiCiz(d, c, O) {
    var b = d.b, t = d.t, n = d.n, cf = cfg(n), o = { t: t, atki: '#ff8a7a', yon: 1 };
    var hop = 0, mod = b.mod;
    if (b.hopT > 0) hop = Math.abs(Math.sin(b.hopT * 9)) * 36 * Math.max(0, 1 - b.hopT / 1.1);
    o.hop = hop; o.ph = b.ph;
    var pozY = b.y, x = b.x;
    if (mod === 'yuru') { o.yuru = 1; o.egim = 0; o.goz = 'n'; o.agiz = 0.0; }
    else if (mod === 'kayma') { o.kay = 1; o.rot = b.rot || 0; o.goz = 's'; o.agiz = 1; o.egim = -0.25; o.yuru = 0; }
    else if (mod === 'takil') {
      var mt = b.mt, k2 = b.takilK;
      o.egim = 0.28 + Math.sin(mt * 3) * 0.08; o.goz = 's'; o.agiz = 0;
      if (k2 === 'duvar') { o.titre = Math.sin(mt * 34) * 2; o.ter = true; o.egim = 0.1; o.yuru = 0.25; o.ph = mt * 14; }
      else { o.titre = (mt > 0.6 ? Math.sin(mt * 50) * 2.6 : 0); o.egim = 0.38 + Math.sin(mt * 5) * 0.05; o.ter = false; }
      if (mt > 1.1) o.egim = Math.sin(mt * 9) * 0.22;   // "olmaz" diye başını sallar
    } else if (mod === 'sevin') {
      o.goz = 'm'; o.agiz = 0.9; o.egim = -0.12 + Math.sin(t * 7) * 0.05;
      o.hop = Math.abs(Math.sin(t * 6)) * 24;
    } else {
      o.yuru = 0; o.egim = Math.sin(t * 1.3) * 0.04;
      var sureyor = (d.su && d.su.aktif && d.su.p < 1) || (d.duvar && d.duvar.aktif && d.duvar.m < 1);
      if (d.el) { o.bak = 1; o.egim = -0.18; o.goz = 'n'; }
      else if (sureyor) { o.bak = 1; o.egim = -0.1 + Math.sin(t * 4) * 0.03; o.goz = 'n'; }
      else if (d.faz === 'yuru' && b.bek) { o.bak = 1; o.egim = 0.05; }
      else if (b.mutlu > 0) { o.goz = 'm'; o.agiz = 0.6; }
      else if (b.dusun > 0) { o.egim = Math.sin(t * 5) * 0.1 + 0.15; o.bak = Math.sin(t * 3); }
      else if (d.faz === 'kur') { o.bak = Math.sin(t * 0.6) > 0.4 ? 1 : 0; }
    }
    if (d.faz === 'hop') { o.goz = 's'; o.egim = 0.1; }
    if (d.faz === 'bitir' && cf.hedef.tur !== 'anne') {   // yemek yer
      var fh = d.fish;
      if (fh && fh.yedi && fh.yt > 0.4 && fh.yt < 1.9) { o.agiz = 0.4 + 0.5 * Math.abs(Math.sin(fh.yt * 9)); o.egim = 0.1; o.goz = 'm'; }
      else if (fh && fh.yt >= 1.9) { o.goz = 'm'; o.agiz = 0.7; }
    }
    // beklerken (yüzme/donma sürüyorsa) buza bakar
    ayi(c, x, pozY, BS, o);
  }

  function etkiCiz(d, c, O) {
    var n = d.n, cf = cfg(n), t = d.t, k, it, i;
    // soğuk bulut
    it = d.it.soguk;
    if (it) {
      var su = d.su, aktif = su.p < 1, m = suMerkez(n), hy = cf.su.tur === 'yamac' ? ter(n, m.x) : GY;
      for (i = 0; i < 16; i++) {
        var ph = (t * (aktif ? 0.55 : 0.3) + i / 16 + (i % 3) * 0.07) % 1, fx = it.x + (i % 8 - 3.5) * 36 + Math.sin(t * 1.7 + i) * 9;
        if (fx < cf.su.a - 10 || fx > cf.su.b + 10) { if (cf.su.tur === 'nehir') fx = cl(fx, cf.su.a + 8, cf.su.b - 8); }
        var fy0 = it.y + 50, fy1 = (cf.su.tur === 'yamac' ? ter(n, fx) : GY) - 8, fy = lerp(fy0, fy1, ph);
        c.globalAlpha = (1 - ph * 0.5) * (aktif ? 1 : 0.7); kristal(c, fx, fy, 6 + (i % 3) * 2, t * 0.8 + i);
      }
      c.globalAlpha = 1;
      var sz = it.sev && t - it.sev < 0.7 ? 1 + 0.1 * Math.sin((t - it.sev) * 18) : 1;
      bulut(c, it.x, it.y, 1.35 * sz, t, { ufle: aktif });
    }
    // güneş + ısı
    it = d.it.gunes;
    if (it) {
      var wl = cf.duvar, ey = GY - wl.h * 0.5, hot = d.duvar.m < 1;
      var gr = c.createRadialGradient(it.x, it.y, 40, it.x, it.y, 330); gr.addColorStop(0, 'rgba(255,236,150,0.55)'); gr.addColorStop(1, 'rgba(255,236,150,0)');
      c.fillStyle = gr; c.beginPath(); c.arc(it.x, it.y, 330, 0, TAU); c.fill();
      // ışınlar duvara
      c.save(); c.lineCap = 'round';
      for (i = 0; i < 4; i++) {
        var ox = wl.x + (i - 1.5) * wl.w * 0.3, oy = GY - wl.h * (d.duvar.m > 0.95 ? 0.05 : (1 - es(d.duvar.m) * 0.9)) - 6;
        var tt0 = (t * 0.9 + i * 0.25) % 1, sx0 = it.x + (ox - it.x) * 0.12, sy0 = it.y + (oy - it.y) * 0.12;
        c.strokeStyle = 'rgba(255,190,60,' + (0.55 * Math.sin(Math.PI * tt0)).toFixed(3) + ')'; c.lineWidth = 9;
        c.beginPath(); c.moveTo(lerp(sx0, ox, tt0 * 0.6), lerp(sy0, oy, tt0 * 0.6)); c.lineTo(lerp(sx0, ox, 0.3 + tt0 * 0.7), lerp(sy0, oy, 0.3 + tt0 * 0.7)); c.stroke();
      }
      // kardan adama giden ışınlar
      if (d.kar && d.kar.m < 1) {
        var kx = cf.kar.x, shaded = d.kar.golge;
        for (i = 0; i < 3; i++) {
          var tq = (t * 0.8 + i * 0.33) % 1, ex2 = kx + (i - 1) * 26, ey2 = shaded ? GY - 40 - 285 : GY - 40 - 200 + i * 10;
          c.strokeStyle = 'rgba(255,190,60,' + (0.5 * Math.sin(Math.PI * tq)).toFixed(3) + ')'; c.lineWidth = 8;
          c.beginPath(); c.moveTo(lerp(it.x, ex2, 0.1 + tq * 0.5), lerp(it.y, ey2, 0.1 + tq * 0.5)); c.lineTo(lerp(it.x, ex2, 0.3 + tq * 0.7), lerp(it.y, ey2, 0.3 + tq * 0.7)); c.stroke();
        }
      }
      c.restore();
      // sıcaklık dalgaları
      if (hot) {
        c.save(); c.strokeStyle = 'rgba(255,176,46,0.55)'; c.lineWidth = 5; c.lineCap = 'round';
        for (i = 0; i < 4; i++) {
          var wx = wl.x - wl.w / 2 + (i + 0.5) * wl.w / 4, wtop = GY - wl.h * (1 - es(d.duvar.m) * 0.94) - 20, ph2 = (t * 0.6 + i * 0.27) % 1;
          c.globalAlpha = 1 - ph2; c.beginPath();
          for (var q = 0; q <= 8; q++) c.lineTo(wx + Math.sin(q * 1.2 + t * 6 + i) * 8, wtop - ph2 * 40 - q * 9);
          c.stroke();
        }
        c.restore();
      }
      gunes(c, it.x, it.y + Math.sin(t * 1.6) * 5, 1.25 * (it.sev && t - it.sev < 0.7 ? 1 + 0.1 * Math.sin((t - it.sev) * 18) : 1), t, { sasir: d.kar && !d.kar.golge && d.kar.m > 0.05 && d.kar.m < 1 });
    }
    // şemsiye
    it = d.it.semsiye;
    if (it && d.kar) {
      semsiye(c, it.x, it.y + Math.sin(t * 2) * 2, 1.0, -0.4 + (it.sev && t - it.sev < 0.7 ? Math.sin((t - it.sev) * 16) * 0.08 : 0));
    }
  }

  global.ADA_BUZ = ADA;
  global.ADALAR.push(ADA);
})(window);
