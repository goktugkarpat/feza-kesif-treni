/* Feza'nın Keşif Treni — Müzik Ormanı (sira 11, bölüm 51–55). Sözleşme: SPEC.md §3, PLAN100.md §2
   Kural: büyük/uzun/kalın şey KALIN ses, küçük/kısa/gergin şey İNCE ses çıkarır; vurunca titrer, titreşim durunca ses biter.
   51 Kalın mı ince mi? (ksilofonda tek çubuk: uzun mu kısa mı)   52 Davul sırası (büyük davul bum, küçük davul tık)
   53 Ayıcık uyusun (gong ve çan titrer; keçe dokunca titreşim ve ses durur)   54 Teli ayarla (tel gerildikçe ince)
   55 Orman konseri (şarkıyı tamamla: 3 boy çubuk)
   Fizik: kendi basit, belirli (rastgelesiz) animasyonumuz; Matter gövdesi yok. Ses: SES.nota varsa o, yoksa kendi küçük Web Audio notamız. */
(function (global) {
  'use strict';
  var KON = '#2b4a6b', TAU = Math.PI * 2;
  var GY = 905;                       // çimen yüzeyi (sahne y)
  var BX = 1370, BS = 1.5;            // ayıcığın yeri (ayak ortası) ve boyu
  var BAL = { x: 1255, y: 292 };      // düşünce balonu merkezi
  var SY = 650;                       // ksilofon çubuklarının orta çizgisi
  var KAF = { x: 134, y: -105 };      // tokmak kafasından ele uzaklık (el = kafa + KAF)

  function hata(k, e) { try { global.MF && MF.hata('muzik ' + k, e); } catch (x) {} }
  function ef(O, tur, x, y, o) { try { O.efekt(tur, x, y, o || {}); } catch (e) {} }
  function ses(O, ad, g) { try { O.ses(ad, g); } catch (e) {} }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function es(t) { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }
  function kolayGeri(x) { var u = x - 1; return 1 + 2.7 * u * u * u + 1.7 * u * u; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function yuv(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function rgb(h) { if (h[0] === '#') return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; var m = h.match(/\d+/g); return [+m[0], +m[1], +m[2]]; }
  function kar(a, b, u) { var A = rgb(a), B = rgb(b); return 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * u) + ',' + Math.round(A[1] + (B[1] - A[1]) * u) + ',' + Math.round(A[2] + (B[2] - A[2]) * u) + ')'; }
  function koyu(c, f) { var A = rgb(c); return 'rgb(' + Math.round(A[0] * f) + ',' + Math.round(A[1] * f) + ',' + Math.round(A[2] * f) + ')'; }
  function acik(c, u) { return kar(c, '#ffffff', u); }

  /* ------------------------------------------------------------ ses: SES.nota varsa o; yoksa kendi küçük Web Audio notamız */
  var SESSIZ = !!(global.MF && MF.bayrak && MF.bayrak.sessiz) || /[?&]sessiz(=|&|$)/.test((global.location && global.location.search) || '');
  var AUD = null, PENT = [0, 2, 4, 7, 9];
  function audio() {
    if (AUD) { if (AUD.c.state === 'suspended') { try { AUD.c.resume(); } catch (e) {} } return AUD; }
    var AC = global.AudioContext || global.webkitAudioContext; if (!AC) return null;
    try {
      var c = new AC(), bus = c.createGain(), lp = c.createBiquadFilter();
      bus.gain.value = 0.85; lp.type = 'lowpass'; lp.frequency.value = 5200; lp.Q.value = 0.4;
      bus.connect(lp); lp.connect(c.destination); AUD = { c: c, bus: bus };
      if (c.state === 'suspended') c.resume();
    } catch (e) { AUD = null; }
    return AUD;
  }
  function frek(y) { var n = Math.round(cl(y, 0, 1) * 14), deg = PENT[n % 5] + 12 * Math.floor(n / 5); return 130.81 * Math.pow(2, deg / 12); }
  function yedekNota(y, g, tini, sure) {
    var a = audio(); if (!a) return;
    var c = a.c, t0 = c.currentTime + 0.01, f = frek(y), v = 0.17 * (g == null ? 0.8 : g);
    function ses1(tip, f0, f1, vol, dec, atk, dst) {
      var o = c.createOscillator(), gn = c.createGain();
      o.type = tip; o.frequency.setValueAtTime(f0, t0); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t0 + 0.09);
      gn.gain.setValueAtTime(0.0001, t0); gn.gain.linearRampToValueAtTime(vol, t0 + (atk || 0.004));
      gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dec);
      o.connect(gn); gn.connect(dst || a.bus); o.start(t0); o.stop(t0 + dec + 0.05);
    }
    if (tini === 'davul') { var fd = 62 * Math.pow(2, y * 1.7); ses1('sine', fd * 2.4, fd, v * 1.5, 0.42 - 0.2 * y, 0.003); ses1('triangle', fd * 4, fd * 1.6, v * 0.35, 0.09, 0.002); }
    else if (tini === 'tel') { ses1('triangle', f, 0, v, 1.5 - 0.7 * y); ses1('sine', f * 2, 0, v * 0.35, 0.8); ses1('sine', f * 3, 0, v * 0.15, 0.5); }
    else if (tini === 'gong') { var fg = f * 0.5, dd = sure || 3.4, gg = c.createGain(); gg.gain.value = 1; gg.connect(a.bus); a.gg = gg; ses1('sine', fg, 0, v * 1.1, dd, 0.004, gg); ses1('sine', fg * 1.52, 0, v * 0.5, dd * 0.8, 0.004, gg); ses1('sine', fg * 2.17, 0, v * 0.3, dd * 0.6, 0.004, gg); ses1('sine', fg * 2.9, 0, v * 0.18, dd * 0.4, 0.004, gg); }
    else { ses1('sine', f, 0, v, 1.0 - 0.55 * y); ses1('sine', f * 3.93, 0, v * 0.28, 0.22); }
  }
  function gongSus() { try { if (AUD && AUD.gg) { AUD.gg.gain.cancelScheduledValues(AUD.c.currentTime); AUD.gg.gain.setTargetAtTime(0.0001, AUD.c.currentTime, 0.05); } } catch (e) {} }
  function nota(y, g, tini, sure) {
    if (SESSIZ) return;
    try { if (tini !== 'gong' && global.SES && typeof global.SES.nota === 'function') { global.SES.nota(y, g, tini); return; } } catch (e) {}
    try { yedekNota(y, g, tini, sure); } catch (e) { hata('nota', e); }
  }

  /* ------------------------------------------------------------ parçalar (tepsi + sahne) */
  var PARCA = {
    ks_u: { tur: 'cubuk', w: 92, h: 330, renk: '#ff8a7a', y: 0.1, tau: 1.0 },
    ks_o: { tur: 'cubuk', w: 92, h: 232, renk: '#ffd45c', y: 0.5, tau: 0.72 },
    ks_k: { tur: 'cubuk', w: 92, h: 140, renk: '#7fd8b4', y: 0.9, tau: 0.42 },
    dv_b: { tur: 'davul', r: 112, h: 150, renk: '#b9a6ff', y: 0.08, tau: 0.9 },
    dv_k: { tur: 'davul', r: 62, h: 96, renk: '#8fd3f4', y: 0.86, tau: 0.4 },
    kece: { tur: 'kece' }
  };

  function cubukGovde(c, w, h, renk) {
    yuv(c, -w / 2, -h / 2, w, h, 28); c.fillStyle = renk; c.fill(); c.lineWidth = 4; c.strokeStyle = KON; c.stroke();
    c.fillStyle = 'rgba(43,74,107,0.13)'; yuv(c, w / 2 - 24, -h / 2 + 10, 14, h - 20, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.5)'; yuv(c, -w / 2 + 11, -h / 2 + 16, 15, h - 34, 7.5); c.fill();
    c.fillStyle = 'rgba(43,74,107,0.32)'; c.beginPath(); c.ellipse(0, -h / 2 + 24, 9, 7, 0, 0, TAU); c.ellipse(0, h / 2 - 24, 9, 7, 0, 0, TAU); c.fill();
  }
  function cubukCiz(c, x, y, p, v, t) {          // (x,y) çubuğun merkezi; v = titreşim genliği 0..1
    var om = 16 + 34 * p.y, dx = v * 7 * Math.sin(t * om), i;
    c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineCap = 'round';
    if (v > 0.05) for (i = -1; i <= 1; i += 2) { c.save(); c.globalAlpha = 0.34 * v; c.translate(i * (5 + v * 10), 0); cubukGovde(c, p.w, p.h, p.renk); c.restore(); }
    c.translate(dx, 0); c.rotate(dx * 0.003); cubukGovde(c, p.w, p.h, p.renk);
    c.restore();
  }
  function davulCiz(c, x, yb, p, v, t, zip) {    // (x,yb) davulun zemine değdiği orta nokta
    var r = p.r, h = p.h, ry = r * 0.3, om = 14 + 30 * p.y, dy = -(zip || 0), k, sq = 1 - 0.03 * v * Math.sin(t * om * 1.4);
    c.save(); c.translate(x, yb + dy); c.scale(1, sq); c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = 'rgba(40,70,110,0.16)'; c.beginPath(); c.ellipse(0, 4 - dy, r + 12, ry * 0.9, 0, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(-r, -h); c.lineTo(-r, -ry); c.ellipse(0, -ry, r, ry, 0, Math.PI, 0, true); c.lineTo(r, -h); c.ellipse(0, -h, r, ry, 0, 0, Math.PI, false); c.closePath();
    c.fillStyle = p.renk; c.fill(); c.lineWidth = 4.5; c.strokeStyle = KON; c.stroke();
    c.save(); c.clip();
    c.fillStyle = 'rgba(43,74,107,0.13)'; c.fillRect(r * 0.45, -h - ry, r, h + ry * 2.4);
    c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = Math.max(6, r * 0.08); c.beginPath();
    var n = Math.max(4, Math.round(r / 14));
    for (k = 0; k <= n; k++) { var zx = -r + 2 * r * k / n, zy = -h * 0.52 + (k % 2 ? 22 : -22) * (r / 112 + 0.4); if (k === 0) c.moveTo(zx, zy); else c.lineTo(zx, zy); }
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.45)'; yuv(c, -r + 14, -h + 10, 14, h * 0.6, 7); c.fill();
    c.restore();
    c.beginPath(); c.ellipse(0, -h, r, ry, 0, 0, TAU); c.fillStyle = '#fff7e4'; c.fill(); c.lineWidth = 4.5; c.stroke();
    c.beginPath(); c.ellipse(0, -h, r * 0.84, ry * 0.8, 0, 0, TAU); c.lineWidth = Math.max(5, r * 0.07); c.strokeStyle = acik(p.renk, 0.15); c.stroke();
    if (v > 0.05) {
      c.fillStyle = 'rgba(107,127,215,' + (0.16 * v).toFixed(3) + ')'; c.beginPath(); c.ellipse(0, -h, r * 0.8, ry * 0.76, 0, 0, TAU); c.fill();
      for (k = 0; k < 2; k++) { var q = ((t * (1.2 + 1.4 * p.y) + k * 0.5) % 1); c.strokeStyle = 'rgba(107,127,215,' + (0.55 * v * (1 - q)).toFixed(3) + ')'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, -h, r * (0.15 + 0.65 * q), ry * (0.15 + 0.62 * q), 0, 0, TAU); c.stroke(); }
    }
    c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.ellipse(-r * 0.38, -h - ry * 0.28, r * 0.2, ry * 0.12, -0.1, 0, TAU); c.fill();
    c.restore();
  }
  function keceCiz(c, x, y, s, t) {               // yumuşak keçe: tombul pamuk yastık
    var i, a, n = 9, r = 40;
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
    c.fillStyle = 'rgba(40,70,110,0.14)'; c.beginPath(); c.ellipse(0, 46, 40, 8, 0, 0, TAU); c.fill();
    c.strokeStyle = KON; c.lineWidth = 8;
    for (i = 0; i < n; i++) { a = i * TAU / n; c.beginPath(); c.arc(Math.cos(a) * 28, Math.sin(a) * 28, 18, 0, TAU); c.stroke(); }
    c.beginPath(); c.arc(0, 0, 34, 0, TAU); c.stroke();
    c.fillStyle = '#fff1a8';
    for (i = 0; i < n; i++) { a = i * TAU / n; c.beginPath(); c.arc(Math.cos(a) * 28, Math.sin(a) * 28, 18, 0, TAU); c.fill(); }
    c.beginPath(); c.arc(0, 0, 34, 0, TAU); c.fill();
    c.fillStyle = '#ffe27a'; c.beginPath(); c.arc(0, 2, 22, 0, TAU); c.fill();
    c.setLineDash([5, 6]); c.lineWidth = 2.6; c.strokeStyle = 'rgba(43,74,107,0.5)'; c.beginPath(); c.arc(0, 2, 22, 0, TAU); c.stroke(); c.setLineDash([]);
    c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.ellipse(-16, -22, 11, 5, -0.6, 0, TAU); c.fill();
    c.fillStyle = KON; c.beginPath(); c.arc(-8, 0, 2.8, 0, TAU); c.arc(8, 0, 2.8, 0, TAU); c.fill();
    c.lineWidth = 2.4; c.strokeStyle = KON; c.beginPath(); c.arc(0, 4, 6, 0.25, Math.PI - 0.25); c.stroke();
    c.restore();
  }
  function parcaCiz(c, tip, x, y, s, v, t) {      // tepsi simgesi / sürüklenen parça
    var p = PARCA[tip]; if (!p) return;
    c.save(); c.translate(x, y); c.scale(s, s);
    if (p.tur === 'cubuk') cubukCiz(c, 0, 0, p, v || 0, t || 0);
    else if (p.tur === 'davul') davulCiz(c, 0, p.h / 2 + 8, p, v || 0, t || 0, 0);
    else keceCiz(c, 0, 0, 1, t || 0);
    c.restore();
  }
  function tepsiIkon(tip) {
    if (tip === 'tg0' || tip === 'tg1' || tip === 'tg2' || tip === 'tdugme') return function (c, r) { try { telTepsiIkon(c, tip, r); } catch (e) { hata('telIkon', e); } };
    return function (c, r) {
      var p = PARCA[tip], s;
      if (p.tur === 'cubuk') s = r * 1.78 / 330;
      else if (p.tur === 'davul') s = r * 1.7 / 224;
      else s = r * 0.019;
      parcaCiz(c, tip, 0, 0, s, 0, 0);
    };
  }

  /* ------------------------------------------------------------ nota simgesi, kalp, kuş */
  function notaCiz(c, x, y, s, renk, rot, alfa) {
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(s, s); c.globalAlpha = alfa == null ? 1 : alfa; c.lineJoin = 'round'; c.lineCap = 'round';
    c.strokeStyle = KON; c.lineWidth = 10; c.beginPath(); c.moveTo(11, -2); c.lineTo(11, -50); c.quadraticCurveTo(30, -42, 28, -22); c.stroke();
    c.strokeStyle = renk; c.lineWidth = 4.4; c.stroke();
    c.beginPath(); c.ellipse(0, 0, 14, 10.5, -0.45, 0, TAU); c.fillStyle = renk; c.fill(); c.lineWidth = 3.6; c.strokeStyle = KON; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(-4, -3, 5, 2.6, -0.6, 0, TAU); c.fill();
    c.restore();
  }
  function kalpCiz(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = KON; c.fillStyle = '#ff6f8f';
    c.beginPath(); c.moveTo(0, 22); c.bezierCurveTo(-34, -2, -26, -30, -10, -28); c.bezierCurveTo(-3, -27, 0, -20, 0, -16);
    c.bezierCurveTo(0, -20, 3, -27, 10, -28); c.bezierCurveTo(26, -30, 34, -2, 0, 22); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(-12, -16, 6, 3.5, -0.7, 0, TAU); c.fill(); c.restore();
  }
  function ayCiz(c, x, y, s, a) {                // hilal ay
    c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha = a == null ? 1 : a; c.lineJoin = 'round';
    c.beginPath(); c.arc(0, 0, 40, 0.6, TAU - 0.6); c.arc(16, 0, 32, TAU - 0.9, 0.9, true); c.closePath();
    c.fillStyle = '#ffe27a'; c.fill(); c.lineWidth = 4; c.strokeStyle = KON; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(-22, -14, 6, 12, 0.3, 0, TAU); c.fill(); c.restore();
  }
  function yildizCiz(c, x, y, r, renk) {
    c.save(); c.translate(x, y); c.lineJoin = 'round'; c.fillStyle = renk || '#ffe27a'; c.strokeStyle = KON; c.lineWidth = Math.max(2, r * 0.12); c.beginPath();
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.46 : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
    c.closePath(); c.fill(); c.stroke(); c.restore();
  }
  function kusCiz(c, x, y, s, t, renk, yon, ot) {  // sevimli minik kuş (ötüyorsa gagası açık)
    var fl = Math.sin(t * 11), kat = fl * 0.55;
    c.save(); c.translate(x, y); c.scale(s * (yon || 1), s); c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = 4; c.strokeStyle = KON;
    c.fillStyle = koyu(renk, 0.82); c.beginPath(); c.moveTo(-20, -4); c.lineTo(-48, -14); c.lineTo(-44, 6); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = renk; c.beginPath(); c.ellipse(0, 0, 28, 23, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = acik(renk, 0.55); c.beginPath(); c.ellipse(4, 8, 17, 11, 0, 0, TAU); c.fill();
    c.save(); c.translate(-4, -4); c.rotate(-0.5 + kat); c.fillStyle = koyu(renk, 0.88); c.beginPath(); c.ellipse(-6, -10, 12, 22, -0.3, 0, TAU); c.fill(); c.stroke(); c.restore();
    c.fillStyle = '#ffb84a'; c.beginPath(); if (ot) { c.moveTo(26, -8); c.lineTo(46, -12); c.lineTo(28, -3); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(28, -1); c.lineTo(44, 7); c.lineTo(26, 6); c.closePath(); } else { c.moveTo(26, -6); c.lineTo(46, 0); c.lineTo(26, 6); c.closePath(); } c.fill(); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(14, -9, 8, 0, TAU); c.fill(); c.lineWidth = 3; c.stroke();
    c.fillStyle = KON; c.beginPath(); c.arc(16, -9, 3.8, 0, TAU); c.fill();
    c.restore();
  }

  /* ------------------------------------------------------------ AYICIK */
  var AYI = '#d9a066', AYI2 = '#c28549', KARIN = '#ffe6c2';
  function hortum(c, sx, sy, hx, hy, sag, renk) {   // lastik kol (hortum gibi uzayabilir) + yuvarlak el
    var mx = (sx + hx) / 2, my = (sy + hy) / 2 + sag;
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = KON; c.lineWidth = 34; c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(mx, my, hx, hy); c.stroke();
    c.strokeStyle = renk; c.lineWidth = 26; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.28)'; c.lineWidth = 7; c.beginPath(); c.moveTo(sx, sy - 6); c.quadraticCurveTo(mx, my - 6, hx, hy - 6); c.stroke();
    c.fillStyle = renk; c.strokeStyle = KON; c.lineWidth = 4; c.beginPath(); c.arc(hx, hy, 21, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.ellipse(hx - 6, hy - 8, 8, 4.5, -0.5, 0, TAU); c.fill();
  }
  // o: {t, mood: bekle|dusun|sevin|sarki|kulak|uyku|hmm, hop, agiz 0..1, el:{x,y}|null (sol kolun hedefi, sahne), gx, gy (bakış)}
  function ayi(c, x, y, s, o) {
    var t = o.t || 0, mood = o.mood || 'bekle', hop = o.hop || 0, i;
    var zip = hop > 0 ? -Math.abs(Math.sin(hop * 9)) * 42 * Math.max(0, 1 - hop / 1.3) : 0;
    if (mood === 'sevin') zip -= Math.abs(Math.sin(t * 5.2)) * 22;
    if (mood === 'sarki') zip -= Math.abs(Math.sin(t * 3.4)) * 6;
    var tilt = mood === 'hmm' ? 0.14 : mood === 'dusun' ? -0.07 : mood === 'uyku' ? 0.17 + 0.02 * Math.sin(t * 1.3) : mood === 'sevin' ? Math.sin(t * 5.2) * 0.07 : mood === 'sarki' ? Math.sin(t * 2.4) * 0.05 : 0;
    var ny = 1 + 0.013 * Math.sin(t * 2.1) + (mood === 'uyku' ? 0.012 * Math.sin(t * 1.4) : 0);
    var blink = (t % 4.3) < 0.12, gx = o.gx || 0, gy = o.gy || 0, agiz = o.agiz == null ? 0.5 : o.agiz;
    c.fillStyle = 'rgba(40,70,110,0.16)'; c.beginPath(); c.ellipse(x, y + 4, (80 + zip * 0.4) * s, 13 * s, 0, 0, TAU); c.fill();
    c.save(); c.translate(x, y + zip); c.scale(s, s * ny); c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = 4.5; c.strokeStyle = KON;
    // ayaklar
    c.fillStyle = AYI2; c.beginPath(); c.ellipse(-36, -12, 30, 17, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.ellipse(36, -12, 30, 17, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = KARIN; c.beginPath(); c.ellipse(-36, -9, 15, 8, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(36, -9, 15, 8, 0, 0, TAU); c.fill();
    // gövde
    c.fillStyle = AYI; c.beginPath(); c.ellipse(0, -92, 70, 86, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = KARIN; c.beginPath(); c.ellipse(0, -84, 44, 58, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.32)'; c.beginPath(); c.ellipse(-40, -132, 10, 30, 0.35, 0, TAU); c.fill();
    // kollar (hortum): sağ (ekranda sağ) kol
    var rx0 = 58, ry0 = -136, rhx, rhy, lhx, lhy, ls = -60, lhx0, lhy0;
    if (mood === 'sevin') { rhx = 100; rhy = -258 + Math.sin(t * 7 + 1) * 16; lhx = -100; lhy = -262 + Math.sin(t * 7) * 16; }
    else if (mood === 'kulak') { rhx = 66; rhy = -216; lhx = -66; lhy = -216; }
    else if (mood === 'uyku') { rhx = 40; rhy = -96; lhx = -40; lhy = -92; }
    else if (mood === 'sarki') { rhx = 94 + Math.sin(t * 2.4) * 6; rhy = -166 + Math.sin(t * 4.8) * 22; lhx = -92; lhy = -150 + Math.sin(t * 4.8 + 1.5) * 20; }
    else { rhx = 86; rhy = -70; lhx = -86; lhy = -70; }
    if (o.el) { lhx = (o.el.x - x) / s; lhy = (o.el.y - (y + zip)) / (s * ny); ls = o.sag != null ? o.sag : 70; }
    hortum(c, rx0, ry0, rhx, rhy, 24, AYI);
    hortum(c, -58, -136, lhx, lhy, ls, AYI);
    // kulaklar + baş
    c.save(); c.translate(0, -150); c.rotate(tilt); c.translate(0, 150);
    c.fillStyle = AYI; for (i = -1; i <= 1; i += 2) { c.beginPath(); c.arc(i * 46, -246, 23, 0, TAU); c.fill(); c.stroke(); }
    c.fillStyle = '#ffb6a8'; for (i = -1; i <= 1; i += 2) { c.beginPath(); c.arc(i * 46, -245, 12, 0, TAU); c.fill(); }
    c.fillStyle = AYI; c.beginPath(); c.arc(0, -196, 60, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.3)'; c.beginPath(); c.ellipse(-26, -238, 16, 7, -0.5, 0, TAU); c.fill();
    c.fillStyle = KARIN; c.beginPath(); c.ellipse(0, -180, 30, 24, 0, 0, TAU); c.fill(); c.lineWidth = 3.4; c.stroke();
    c.fillStyle = 'rgba(255,120,140,0.42)'; c.beginPath(); c.ellipse(-42, -184, 10, 6.5, 0, 0, TAU); c.ellipse(42, -184, 10, 6.5, 0, 0, TAU); c.fill();
    c.fillStyle = KON; c.beginPath(); c.ellipse(0, -190, 12, 8.5, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(-3.5, -193, 3.6, 2, -0.4, 0, TAU); c.fill();
    // gözler
    c.lineWidth = 3.6; c.strokeStyle = KON;
    var kapali = mood === 'uyku' || mood === 'sevin' || mood === 'sarki' || mood === 'kulak' || blink;
    for (i = -1; i <= 1; i += 2) {
      var ex = i * 25, ey = -208;
      if (mood === 'sevin' || mood === 'sarki') { c.beginPath(); c.arc(ex, ey + 4, 9, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); }
      else if (mood === 'kulak') { c.beginPath(); c.moveTo(ex - i * 9, ey - 6); c.lineTo(ex + i * 3, ey + 1); c.lineTo(ex - i * 9, ey + 8); c.stroke(); }
      else if (kapali) { c.beginPath(); c.arc(ex, ey - 2, 9, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); }
      else {
        c.fillStyle = '#fff'; c.beginPath(); c.arc(ex, ey, 12, 0, TAU); c.fill(); c.stroke();
        c.fillStyle = KON; c.beginPath(); c.arc(ex + gx * 4 + (mood === 'dusun' ? -3 : 0), ey + gy * 4 + (mood === 'dusun' ? -4 : 0), 6.3, 0, TAU); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + gx * 4 + 2, ey + gy * 4 - 2.5, 2.2, 0, TAU); c.fill();
      }
    }
    if (mood === 'dusun' || mood === 'hmm') { c.lineWidth = 3.4; c.strokeStyle = KON; c.beginPath(); c.moveTo(14, -226); c.quadraticCurveTo(26, -234, 38, -226); c.stroke(); }
    // ağız
    c.lineWidth = 3.4; c.strokeStyle = KON; c.beginPath(); c.moveTo(0, -182); c.lineTo(0, -173); c.stroke();
    if (mood === 'sevin') { c.beginPath(); c.arc(0, -174, 17, 0.05, Math.PI - 0.05); c.closePath(); c.fillStyle = '#a8324e'; c.fill(); c.stroke(); c.fillStyle = '#ff8a9a'; c.beginPath(); c.ellipse(0, -161, 9, 5, 0, 0, TAU); c.fill(); }
    else if (mood === 'sarki') { var ah = 6 + 14 * agiz, aw = 12 + 5 * (1 - agiz); c.beginPath(); c.ellipse(0, -168 + ah * 0.3, aw, ah, 0, 0, TAU); c.fillStyle = '#a8324e'; c.fill(); c.stroke(); c.fillStyle = '#ff8a9a'; c.beginPath(); c.ellipse(0, -168 + ah * 0.9, aw * 0.6, ah * 0.35, 0, 0, TAU); c.fill(); }
    else if (mood === 'kulak') { c.beginPath(); for (i = 0; i <= 6; i++) { var zx = -15 + i * 5, zy = -171 + (i % 2 ? 4 : -2); if (i === 0) c.moveTo(zx, zy); else c.lineTo(zx, zy); } c.stroke(); }
    else if (mood === 'hmm') { c.beginPath(); c.moveTo(-9, -170); c.quadraticCurveTo(0, -176, 12, -172); c.stroke(); }
    else if (mood === 'uyku') { c.beginPath(); c.ellipse(5, -170, 5 + 1.2 * Math.sin(t * 1.4), 4.6 + 1.2 * Math.sin(t * 1.4), 0, 0, TAU); c.fillStyle = '#a8324e'; c.fill(); c.stroke(); }
    else { c.beginPath(); c.arc(0, -178, 13, 0.25, Math.PI - 0.25); c.stroke(); }
    c.restore();
    c.restore();
    if (mood === 'uyku') {   // horlama baloncukları
      for (i = 0; i < 3; i++) {
        var u = ((t * 0.42 + i / 3) % 1), bx = x + (70 + u * 70) * s * 0.9, by = y - (250 + u * 120) * s, br = (7 + 20 * u) * s;
        c.globalAlpha = Math.sin(Math.PI * u) * 0.95; c.fillStyle = '#fff'; c.strokeStyle = KON; c.lineWidth = 3; c.beginPath(); c.arc(bx, by, br, 0, TAU); c.fill(); c.stroke();
        c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.arc(bx - br * 0.3, by - br * 0.3, br * 0.22, 0, TAU); c.fill(); c.globalAlpha = 1;
      }
    }
  }

  /* ------------------------------------------------------------ düşünce balonu */
  function bulut(c, cx, cy, rx, ry) {
    var N = 13, i, a, pr = ry * 0.5, ax = rx - pr * 0.62, ay = ry - pr * 0.62;
    c.lineJoin = 'round'; c.strokeStyle = KON; c.lineWidth = 8;
    for (i = 0; i < N; i++) { a = i * TAU / N; c.beginPath(); c.arc(cx + Math.cos(a) * ax, cy + Math.sin(a) * ay, pr, 0, TAU); c.stroke(); }
    c.fillStyle = '#fff';
    for (i = 0; i < N; i++) { a = i * TAU / N; c.beginPath(); c.arc(cx + Math.cos(a) * ax, cy + Math.sin(a) * ay, pr, 0, TAU); c.fill(); }
    c.beginPath(); c.ellipse(cx, cy, ax, ay, 0, 0, TAU); c.fill();
  }
  function notalar(d) { return d.hedefNota; }
  function balonRx(n) { return n >= 4 ? 205 : n === 3 ? 175 : n === 2 ? 150 : 128; }
  function balonCiz(c, d, O, t) {
    var b = d.bub, n = d.hedefNota.length, rx = balonRx(Math.max(1, n)), ry = 108;
    var pop = Math.max(0.001, kolayGeri(cl(b.t / 0.55, 0, 1))), i;
    // kuyruk (baloncuklar)
    c.save(); c.globalAlpha = Math.min(1, pop);
    c.fillStyle = '#fff'; c.strokeStyle = KON; c.lineWidth = 4;
    c.beginPath(); c.arc(BX - 36, BAL.y + ry + 30, 14, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.arc(BX - 18, BAL.y + ry + 70, 8.5, 0, TAU); c.fill(); c.stroke();
    c.restore();
    c.save(); c.translate(BAL.x, BAL.y + Math.sin(t * 2.2) * 4); c.scale(pop, pop);
    var bumpS = 1 + 0.05 * Math.max(0, Math.sin((t - b.tap) * 14)) * (t - b.tap < 0.5 ? 1 : 0);
    c.scale(bumpS, bumpS);
    c.fillStyle = 'rgba(40,70,110,0.10)'; c.beginPath(); c.ellipse(0, ry + 6, rx * 0.7, 8, 0, 0, TAU); c.fill();
    bulut(c, 0, 0, rx, ry);
    c.fillStyle = 'rgba(255,255,255,0.9)'; c.beginPath(); c.ellipse(-rx * 0.62, -ry * 0.55, 18, 7, -0.55, 0, TAU); c.fill();
    if (d.cfg.tur === 'gong') {      // uyku resmi: uyuyan ayıcık yüzü + ay + yıldız
      c.save(); c.translate(-26, 8); c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = KON; c.fillStyle = AYI;
      c.beginPath(); c.arc(-26, -26, 15, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.arc(26, -26, 15, 0, TAU); c.fill(); c.stroke();
      c.beginPath(); c.arc(0, 0, 40, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = KARIN; c.beginPath(); c.ellipse(0, 12, 19, 14, 0, 0, TAU); c.fill(); c.lineWidth = 3; c.stroke();
      c.fillStyle = KON; c.beginPath(); c.ellipse(0, 6, 6, 4.4, 0, 0, TAU); c.fill();
      c.lineWidth = 3.2; c.beginPath(); c.arc(-15, -8, 7, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); c.beginPath(); c.arc(15, -8, 7, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
      c.restore();
      ayCiz(c, 62, -26, 0.9); yildizCiz(c, 92, 26, 12, '#ffe27a'); yildizCiz(c, 20, -62, 8, '#ffe27a');
    } else {
      var gap = n >= 4 ? 82 : 98;
      for (i = 0; i < n; i++) {
        var p = PARCA[d.hedefNota[i]], py = p.y, sz = (1.32 - 0.72 * py) * (n <= 2 ? 1.5 : n === 3 ? 1.25 : 1.12), nx = (i - (n - 1) / 2) * gap, ny = 34 - (py - 0.5) * 66, age = t - (b.jump[i] || -9), dy = 0, sc = 1;
        if (age >= 0 && age < 0.55) { dy = -Math.sin(age / 0.55 * Math.PI) * 26; sc = 1 + 0.22 * Math.sin(age / 0.55 * Math.PI); }
        var dur = b.dur[i] || 0, renk = '#6b7fd7', al = 1;
        if (dur === 1) renk = '#3fc36a'; else if (dur === 2) { renk = '#aab4d6'; al = 0.8; }
        if (dur === 2) { dy += Math.sin((t - (b.durT[i] || 0)) * 22) * 4 * Math.max(0, 1 - (t - (b.durT[i] || 0)) * 2); }
        c.save(); c.translate(nx, ny + dy); c.scale(sc, sc); notaCiz(c, 0, 0, sz, renk, 0, al); c.restore();
        if (dur === 1) { var ha = t - (b.durT[i] || 0); kalpCiz(c, nx, ny - 66 * sz - 8 - Math.min(14, ha * 40), 0.52 * Math.max(0.001, kolayGeri(Math.min(1, ha / 0.4)))); }
      }
    }
    c.restore();
  }

  /* ------------------------------------------------------------ arka plan: Müzik Ormanı (önbellekli, sahne koordinatında) */
  var onb = { c: null, k: '' }, GECE = 0;
  function tepeCiz(g, vx0, vx1, bas, amp, renk, f, a, alt) {
    g.fillStyle = renk; g.beginPath(); g.moveTo(vx0, alt);
    for (var x = vx0; x <= vx1 + 30; x += 30) g.lineTo(x, bas - amp * (0.5 + 0.5 * Math.sin(x / f + a)));
    g.lineTo(vx1 + 30, alt); g.closePath(); g.fill();
  }
  function bulutCiz(g, x, y, s) {
    g.fillStyle = 'rgba(255,255,255,0.92)'; g.beginPath(); g.arc(x, y, 44 * s, 0, TAU); g.arc(x + 56 * s, y + 10 * s, 34 * s, 0, TAU); g.arc(x - 54 * s, y + 14 * s, 30 * s, 0, TAU); g.arc(x + 20 * s, y - 24 * s, 34 * s, 0, TAU); g.fill();
  }
  function zilCiz(g, x, y, r) {   // minik çan
    g.save(); g.translate(x, y); g.lineJoin = 'round'; g.lineWidth = 2.6; g.strokeStyle = KON; g.fillStyle = '#ffe27a';
    g.beginPath(); g.moveTo(-r, r * 0.6); g.quadraticCurveTo(-r, -r, 0, -r); g.quadraticCurveTo(r, -r, r, r * 0.6); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#ffb84a'; g.beginPath(); g.arc(0, r * 0.75, r * 0.3, 0, TAU); g.fill(); g.stroke(); g.restore();
  }
  function agacCiz(g, x, y, s, kayma, zilli) {
    var i, FR = [[-56, -196, 62], [50, -204, 66], [0, -262, 68], [-6, -176, 72]];
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.strokeStyle = KON; g.lineWidth = 4.5;
    g.fillStyle = '#f0c3b4'; g.beginPath(); g.moveTo(-18, 0); g.quadraticCurveTo(-12, -80, -22, -150); g.lineTo(22, -150); g.quadraticCurveTo(12, -80, 18, 0); g.closePath(); g.fill(); g.stroke();
    var kc = kayma % 2 ? '#a7e8b2' : '#8fdca4';
    g.fillStyle = kc; for (i = 0; i < FR.length; i++) { g.beginPath(); g.arc(FR[i][0], FR[i][1], FR[i][2], 0, TAU); g.fill(); g.stroke(); }
    for (i = 0; i < FR.length; i++) { g.beginPath(); g.arc(FR[i][0], FR[i][1], FR[i][2] - 4, 0, TAU); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,0.28)'; g.beginPath(); g.ellipse(-30, -290, 30, 12, -0.5, 0, TAU); g.fill();
    if (zilli) { var zp = [[-70, -150], [-10, -118], [58, -140], [28, -196]]; for (i = 0; i < zp.length; i++) { g.strokeStyle = KON; g.lineWidth = 2.4; g.beginPath(); g.moveTo(zp[i][0], zp[i][1] - 26); g.lineTo(zp[i][0], zp[i][1]); g.stroke(); zilCiz(g, zp[i][0], zp[i][1] + 10, 11); } }
    g.restore();
  }
  function mantarDavul(g, x, y, s, renk) {   // davul gibi mantar
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = KON;
    g.fillStyle = '#fff3e0'; yuv(g, -22, -70, 44, 72, 16); g.fill(); g.stroke();
    g.fillStyle = renk; g.beginPath(); g.moveTo(-84, -64); g.quadraticCurveTo(-84, -150, 0, -150); g.quadraticCurveTo(84, -150, 84, -64); g.quadraticCurveTo(0, -42, -84, -64); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.9)'; [[-40, -100, 14], [14, -122, 12], [46, -88, 11], [-8, -84, 9]].forEach(function (q) { g.beginPath(); g.arc(q[0], q[1], q[2], 0, TAU); g.fill(); });
    g.fillStyle = 'rgba(255,255,255,0.4)'; g.beginPath(); g.ellipse(-46, -124, 20, 8, -0.6, 0, TAU); g.fill();
    g.restore();
  }
  function cinCicek(g, x, y, s, renk) {   // çan çiçeği
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round';
    g.strokeStyle = KON; g.lineWidth = 8; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(6, -30, 0, -58); g.stroke();
    g.strokeStyle = '#7fd8b4'; g.lineWidth = 4; g.stroke();
    g.lineWidth = 3.2; g.strokeStyle = KON; g.fillStyle = renk;
    g.beginPath(); g.moveTo(-17, -42); g.quadraticCurveTo(-18, -76, 0, -78); g.quadraticCurveTo(18, -76, 17, -42); g.quadraticCurveTo(0, -34, -17, -42); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.ellipse(-7, -62, 3.4, 8, 0.2, 0, TAU); g.fill();
    g.restore();
  }
  function arkaBoya(g, W, H, K) {
    var i, x, r = MF.rnd(1151), vx0 = -K.ox / K.s - 60, vx1 = (W - K.ox) / K.s + 60, vy1 = (H - K.oy) / K.s + 60;
    var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#b4e6fb'); gr.addColorStop(0.55, '#e6f7ff'); gr.addColorStop(1, '#fff7e6');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.save(); g.setTransform(K.s, 0, 0, K.s, K.ox, K.oy);
    tepeCiz(g, vx0, vx1, 640, 120, '#cdeedd', 190, 0.7, 960);
    agacCiz(g, 360, 790, 0.7, 1, true); agacCiz(g, 1680, 800, 0.8, 0, true); agacCiz(g, -300, 790, 0.9, 1, true); agacCiz(g, 2050, 800, 0.85, 1, true);
    tepeCiz(g, vx0, vx1, 790, 90, '#d9f3c9', 150, 2.2, 960);
    agacCiz(g, 90, 820, 1.0, 0, true); agacCiz(g, 1500, 830, 1.1, 1, true); agacCiz(g, 1870, 820, 0.95, 0, true); agacCiz(g, -520, 820, 1.0, 0, true);
    tepeCiz(g, vx0, vx1, 862, 56, '#c6edb4', 120, 4.0, 960);
    mantarDavul(g, 170, 902, 0.72, '#ff9a8a'); mantarDavul(g, 1560, 902, 0.8, '#b9a6ff'); mantarDavul(g, -140, 902, 0.8, '#8fd3f4'); mantarDavul(g, 1790, 902, 0.7, '#ffd45c');
    // çimen zemin
    var zg = g.createLinearGradient(0, GY - 6, 0, 1080); zg.addColorStop(0, '#c9f2a9'); zg.addColorStop(1, '#a5e48f');
    g.fillStyle = zg; g.fillRect(vx0, GY - 2, vx1 - vx0, vy1 - GY + 4);
    g.fillStyle = '#e1f9bf'; g.fillRect(vx0, GY - 2, vx1 - vx0, 10);
    g.strokeStyle = 'rgba(43,74,107,0.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(vx0, GY - 2); g.lineTo(vx1, GY - 2); g.stroke();
    var CR = ['#ff8a7a', '#ffd45c', '#b9a6ff', '#8fd3f4', '#ffb3d1'];
    for (x = vx0 - (vx0 % 80); x < vx1; x += 80) cinCicek(g, x + r() * 40, 925 + r() * 60, 0.62 + r() * 0.3, CR[Math.abs((x / 80) | 0) % 5]);
    for (x = vx0 - (vx0 % 130); x < vx1; x += 130) { g.globalAlpha = 0.65; g.fillStyle = '#9fdc86'; g.beginPath(); g.ellipse(x + r() * 60, 990 + r() * 70, 36 + r() * 20, 7, 0, 0, TAU); g.fill(); }
    g.globalAlpha = 1;
    // ön plan: tepsi kalkınca alt şerit boş kalmasın (büyük papatya/çan çiçekleri, çimen tutamları, yuvarlak taşlar)
    var yA = 1030, yB = Math.max(vy1, 1360), rr2 = MF.rnd(7311), k2;
    for (x = vx0 - (vx0 % 120); x < vx1; x += 120) {
      var ys = yA + rr2() * (yB - yA) * 0.92, tt = rr2();
      var fxx = x + rr2() * 80, fa1 = rr2(), fa2 = rr2(), yuksek = tt < 0.62, sey = false;
      for (k2 = 0; k2 < SEYIR.length; k2++) if (Math.abs(fxx - SEYIR[k2].x) < 170) sey = true;   // kazanınca çıkan hayvanların arkasına uzun çiçek gelmesin
      if (yuksek && sey) { tt = 0.7; }
      if (tt < 0.38) cinCicek(g, fxx, ys + 70, 1.1 + fa1 * 0.8, CR[Math.abs((x / 120) | 0) % 5]);
      else if (tt < 0.62) papatya(g, fxx, ys + 20, 0.95 + fa1 * 0.6, CR[(Math.abs((x / 120) | 0) + 2) % 5]);
      else if (tt < 0.82) cimenTut(g, x + rr2() * 80, ys + 40, 0.8 + rr2() * 0.8);
      else tasCiz(g, x + rr2() * 80, ys + 30, 0.8 + rr2() * 0.6);
    }
    g.restore();
  }
  function papatya(g, x, y, s, renk) {   // büyük papatya
    var i;
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round';
    g.strokeStyle = KON; g.lineWidth = 9; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-8, -34, 0, -64); g.stroke(); g.strokeStyle = '#7fd8b4'; g.lineWidth = 5; g.stroke();
    g.fillStyle = '#8fdca4'; g.lineWidth = 3.2; g.strokeStyle = KON; g.beginPath(); g.ellipse(-16, -24, 14, 6, -0.5, 0, TAU); g.fill(); g.stroke();
    g.translate(0, -76); g.fillStyle = renk;
    for (i = 0; i < 8; i++) { g.save(); g.rotate(i * TAU / 8); g.beginPath(); g.ellipse(0, -21, 9.5, 15, 0, 0, TAU); g.fill(); g.stroke(); g.restore(); }
    g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(0, 0, 11, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.ellipse(-4, -4, 4, 2.4, -0.6, 0, TAU); g.fill();
    g.restore();
  }
  function cimenTut(g, x, y, s) {   // çimen tutamı
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round';
    var B = [[-22, -38, -14], [-8, -56, -3], [8, -62, 6], [22, -44, 15]], i;
    g.strokeStyle = KON; g.lineWidth = 14;
    for (i = 0; i < 4; i++) { g.beginPath(); g.moveTo(B[i][0] * 0.4, 0); g.quadraticCurveTo(B[i][0] * 0.7, B[i][1] * 0.5, B[i][2], B[i][1]); g.stroke(); }
    g.strokeStyle = '#8fdc78'; g.lineWidth = 8;
    for (i = 0; i < 4; i++) { g.beginPath(); g.moveTo(B[i][0] * 0.4, 0); g.quadraticCurveTo(B[i][0] * 0.7, B[i][1] * 0.5, B[i][2], B[i][1]); g.stroke(); }
    g.restore();
  }
  function tasCiz(g, x, y, s) {   // yuvarlak sevimli taş
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round';
    g.fillStyle = 'rgba(40,70,110,0.12)'; g.beginPath(); g.ellipse(2, 8, 48, 9, 0, 0, TAU); g.fill();
    g.fillStyle = '#e6edf5'; g.lineWidth = 4; g.strokeStyle = KON; g.beginPath(); g.moveTo(-40, 6); g.quadraticCurveTo(-42, -30, -4, -32); g.quadraticCurveTo(38, -32, 40, 6); g.quadraticCurveTo(0, 14, -40, 6); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.75)'; g.beginPath(); g.ellipse(-16, -20, 12, 5, -0.4, 0, TAU); g.fill();
    g.restore();
  }
  function ruzgarCani(c, x, y, boylar, t, ph) {   // rüzgâr çanı: tüp boyu = ses (uzun kalın, kısa ince)
    var i, sw = Math.sin(t * 0.9 + ph) * 0.05;
    c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineCap = 'round';
    c.strokeStyle = KON; c.lineWidth = 7; c.beginPath(); c.moveTo(0, -80); c.lineTo(0, 0); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke();
    c.rotate(sw);
    c.fillStyle = '#b9a6ff'; c.lineWidth = 4; c.strokeStyle = KON; c.beginPath(); c.ellipse(0, 0, 54, 13, 0, 0, TAU); c.fill(); c.stroke();
    var cs = ['#ff8a7a', '#ffd45c', '#7fd8b4', '#8fd3f4', '#ffb3d1'];
    for (i = 0; i < boylar.length; i++) {
      var tx = (i - (boylar.length - 1) / 2) * 24, h = boylar[i], sw2 = Math.sin(t * 1.3 + ph + i) * 0.04;
      c.save(); c.translate(tx, 8); c.rotate(sw2); c.fillStyle = cs[i % 5]; yuv(c, -8, 0, 16, h, 8); c.fill(); c.lineWidth = 3; c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.5)'; yuv(c, -4, 6, 4, h - 14, 2); c.fill(); c.restore();
    }
    c.restore();
  }
  function arkaCiz(ctx, W, H, K, t) {
    var key = W + 'x' + H + ':' + Math.round(K.s * 1000) + ':' + Math.round(K.ox) + ':' + Math.round(K.oy);
    if (onb.k !== key) { var c = document.createElement('canvas'); c.width = W; c.height = H; arkaBoya(c.getContext('2d'), W, H, K); onb.c = c; onb.k = key; }
    ctx.drawImage(onb.c, 0, 0);
    ctx.save(); ctx.setTransform(K.s, 0, 0, K.s, K.ox, K.oy);
    var vx0 = -K.ox / K.s, vx1 = (W - K.ox) / K.s, i, x, y;
    var SXg = Math.max(150, vx0 + 105);   // dikey kırpmada güneş/ay görünür alanın içinde kalsın
    if (GECE < 0.98) {   // güneş (geceye doğru solar)
      ctx.globalAlpha = 1 - GECE;
      var sg = ctx.createRadialGradient(SXg, 130, 10, SXg, 130, 240); sg.addColorStop(0, 'rgba(255,240,170,0.8)'); sg.addColorStop(1, 'rgba(255,240,170,0)');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(SXg, 130, 240, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.arc(SXg, 130, 58, 0, TAU); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = KON; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(SXg - 18, 112, 18, 9, -0.6, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    }
    for (i = 0; i < 4; i++) { x = ((i * 0.33 + t * 0.004) % 1.35 - 0.2) * (vx1 - vx0) + vx0; bulutCiz(ctx, x, 110 + i * 62 + (i % 2) * 30, 0.7 + (i % 3) * 0.18); }
    ruzgarCani(ctx, Math.max(560, SXg + 150), 0, [92, 70, 52, 38, 26], t, 0.3); ruzgarCani(ctx, vx1 > 1700 ? 1720 : 1480, 0, [30, 44, 62, 84], t, 1.7);
    var r = MF.rnd(4421), CR = ['#ff8a7a', '#ffd45c', '#7fd8b4', '#8fd3f4', '#b9a6ff'];
    for (i = 0; i < 12; i++) {   // süzülen minik notalar
      var x0 = vx0 + r() * (vx1 - vx0), ph = r() * 6.3, sp = 14 + r() * 12, sz = 0.34 + r() * 0.22, per = 760;
      y = 900 - ((t * sp + r() * per) % per);
      var al = Math.sin(Math.PI * (900 - y) / per) * 0.55;
      notaCiz(ctx, x0 + Math.sin(t * 0.5 + ph) * 26, y, sz, CR[i % 5], Math.sin(t * 0.6 + ph) * 0.3, al);
    }
    ctx.restore();
    if (GECE > 0.01) {   // gece: yumuşak lavanta örtü + yıldızlar + ay + ateş böcekleri
      var gn = ctx.createLinearGradient(0, 0, 0, H);   // yumuşak mor-lacivert gece (gri değil): üstte lacivert, altta pastel mor
      gn.addColorStop(0, 'rgba(78,84,190,0.80)'); gn.addColorStop(0.55, 'rgba(118,112,214,0.74)'); gn.addColorStop(1, 'rgba(160,130,224,0.74)');
      ctx.save(); ctx.globalAlpha = Math.min(1, GECE); ctx.fillStyle = gn; ctx.fillRect(0, 0, W, H); ctx.restore();
      ctx.save(); ctx.setTransform(K.s, 0, 0, K.s, K.ox, K.oy);
      var rr = MF.rnd(881);
      for (i = 0; i < 22; i++) { var sx = vx0 + rr() * (vx1 - vx0), sy = 40 + rr() * 560, tw = 0.65 + 0.35 * Math.sin(t * 0.9 + i); ctx.globalAlpha = GECE * tw; yildizCiz(ctx, sx, sy, 7 + rr() * 8, '#fff3b0'); }
      ctx.globalAlpha = GECE; ayCiz(ctx, SXg, 140, 1.9, 1);
      for (i = 0; i < 9; i++) {
        var fx = vx0 + rr() * (vx1 - vx0) + Math.sin(t * 0.4 + i * 2) * 40, fy = 640 + rr() * 260 + Math.sin(t * 0.5 + i) * 26, fa = GECE * (0.55 + 0.45 * Math.sin(t * 1.1 + i * 1.7));
        var gg = ctx.createRadialGradient(fx, fy, 1, fx, fy, 26); gg.addColorStop(0, 'rgba(255,244,150,' + (0.95 * fa).toFixed(3) + ')'); gg.addColorStop(1, 'rgba(255,244,150,0)');
        ctx.globalAlpha = 1; ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(fx, fy, 26, 0, TAU); ctx.fill();
      }
      ctx.restore(); ctx.globalAlpha = 1;
    }
  }

  /* ------------------------------------------------------------ bölümler */
  PARCA.tel_k = { tur: 'tel', y: 0.1, tau: 1.6 }; PARCA.tel_o = { tur: 'tel', y: 0.5, tau: 1.3 }; PARCA.tel_i = { tur: 'tel', y: 0.92, tau: 1.0 };
  var TELNOTA = ['tel_k', 'tel_o', 'tel_i'], SAG = [74, 32, 0];
  var SEV = {
    1: { tur: 'cubuk', tini: 'ksilofon', sx: [880], kilit: [null], hedef: ['ks_u'], tepsi: [['ks_u', 1], ['ks_k', 1]], tepki: true, rest: { x: 930, y: 470 }, odak: [470, 1560] },
    2: { tur: 'davul', tini: 'davul', sx: [700, 910, 1110], kilit: [null, null, null], hedef: ['dv_k', 'dv_b', 'dv_k'], tepsi: [['dv_k', 2], ['dv_b', 1]], tepki: true, rest: { x: 980, y: 540 }, odak: [440, 1560] },
    3: { tur: 'gong', tepsi: [['kece', 2]], odak: [380, 1560] },
    4: { tur: 'tel', tini: 'tel', hedefNotch: 2, tepsi: [['tg0', 1], ['tg1', 1], ['tg2', 1], ['tdugme', 1]], rest: { x: 970, y: 540 }, odak: [440, 1560] },
    5: { tur: 'cubuk', tini: 'ksilofon', sx: [700, 820, 940, 1060], kilit: ['ks_o', null, 'ks_u', null], hedef: ['ks_o', 'ks_k', 'ks_u', 'ks_k'], tepsi: [['ks_k', 2], ['ks_o', 1], ['ks_u', 1]], tepki: false, rest: { x: 910, y: 470 }, odak: [440, 1560] }
  };
  var TEL = { xa: 560, xb: 1000, y0: 650, px: 1098, py: 1150, pr: 80 };    // tel çalgı geometrisi; px/py = önde duran BÜYÜK ayar düğmesi
  var PEG = { x: 1094, y: 806, r: 36 };                                    // çalgının ucundaki minik ayar anahtarı (süs + o da çevirir)
  var BRD = { x: 900, y: 1150, w: 860, h: 196 };                           // ön plandaki ayar tahtası (tepsi gibi: boş alt kısmı doldurur)
  var GG = [   // 3. bölüm: gong ve çan (ikisini de sarkaç topu çalar)
    { ad: 'gong', x: 640, y: 585, r: 140, pitch: 0.1, tau: 1.5, pp: { px: 466, py: 300, L: 285, br: 34, om: 1.25, ph: 0, A: 0.62, yon: -1, renk: '#b9a6ff' } },
    { ad: 'can', x: 880, y: 552, r: 50, pitch: 0.92, tau: 0.75, pp: { px: 952, py: 300, L: 252, br: 22, om: 2.1, ph: 0, A: 0.45, yon: 1, renk: '#8fd3f4' } }
  ];

  function sev(n) { return SEV[n] || SEV[1]; }
  function tipOf(d) { return d.cfg.tini || 'ksilofon'; }
  function zipH(s) { return (s.zip >= 0 && s.zip < s.zipD) ? s.zipA * Math.sin(Math.PI * s.zip / s.zipD) : 0; }
  function slotY(d, s) { return d.cfg.tur === 'cubuk' ? SY : GY - 70; }
  function vurNokta(d, i) {
    var s = d.slots[i], p = PARCA[s.tip];
    if (d.cfg.tur === 'cubuk') return { x: s.x, y: p ? SY - p.h / 2 + 18 : SY - 84 };
    return { x: s.x, y: p ? GY - 4 - p.h : GY - 150 };
  }
  function ucanEkle(d, x, y, pitch, renk, adet) {
    var CR = ['#ff8a7a', '#ffd45c', '#7fd8b4', '#8fd3f4', '#b9a6ff', '#ffb3d1'], k;
    for (k = 0; k < (adet || 1); k++) {
      if (d.ucan.length > 22) d.ucan.shift();
      var h = d.ucan.length + k;
      d.ucan.push({ x: x + (k - ((adet || 1) - 1) / 2) * 26, y: y, vx: ((h % 3) - 1) * 26, vy: -(90 + 90 * (1 - pitch)) * (0.8 + 0.1 * (h % 4)), t: 0, om: 2.2 + 1.4 * pitch, s: 1.05 - 0.55 * pitch + 0.08 * (h % 3), renk: renk || CR[(h + Math.round(pitch * 5)) % 6], ph: h * 1.3 });
    }
  }
  function halkaEkle(d, x, y, pitch, kalin) {
    if (d.hal.length > 14) d.hal.shift();
    d.hal.push({ x: x, y: y, t: 0, p: pitch, k: kalin || 1 });
  }
  function setV(q, v0, tau, t) { q.v0 = v0; q.vt = t; q.tauC = tau; }
  function vVer(q, t) { if (q.vt < 0 || !q.v0) return 0; var v = q.v0 * Math.exp(-(t - q.vt) / q.tauC); return v < 0.025 ? 0 : v; }
  function ruh(d, m, sure) { d.mood = m; d.moodT = sure || 0; }

  /* ------------------------------------------------------------ vuruş (çubuk/davul/tel) */
  function vur(d, O, i, guc) {
    var s = d.slots[i], p = PARCA[s.tip]; if (!p) return;
    var n = vurNokta(d, i);
    setV(s, 1, p.tau, d.t);
    s.zip = 0; s.zipD = 0.34; s.zipA = d.cfg.tur === 'davul' ? 12 : 5;
    nota(p.y, guc == null ? 0.85 : guc, tipOf(d));
    halkaEkle(d, n.x, n.y, p.y); ucanEkle(d, n.x, n.y - 30, p.y, null, 1);
    ef(O, 'muzik', n.x, n.y, { adet: 2 });
  }
  function telVur(d, O, guc) {
    var T = d.tel, y = PARCA[TELNOTA[T.notch]].y;
    setV(T, 1, PARCA[TELNOTA[T.notch]].tau, d.t);
    nota(y, guc == null ? 0.85 : guc, 'tel');
    var cx = (TEL.xa + TEL.xb) / 2; halkaEkle(d, cx, TEL.y0 + SAG[T.notch] * 0.8, y); ucanEkle(d, cx, TEL.y0 - 30, y, null, 1);
    ef(O, 'muzik', cx, TEL.y0, { adet: 2 });
  }
  function gVur(d, O, q) {
    var pitch = q.pitch, ped = q.pad;
    if (ped) { setV(q, 0.22, 0.09, d.t); ses(O, 'tok', 0.3); q.zip = 0; return; }
    setV(q, 1, q.tau, d.t); q.zip = 0;
    if (q.ad === 'gong') nota(pitch, 0.9, 'gong', 3.4); else nota(pitch, 0.75, 'zil');
    halkaEkle(d, q.x, q.y, pitch, q.ad === 'gong' ? 1.6 : 0.8); ucanEkle(d, q.x, q.y - q.r * 0.7, pitch, null, 1);
    ruh(d, 'kulak', q.ad === 'gong' ? 1.7 : 0.9);
  }

  /* ------------------------------------------------------------ durum kur */
  function slotKur(d) {
    var cf = d.cfg, i;
    d.slots = [];
    if (cf.tur === 'cubuk' || cf.tur === 'davul') for (i = 0; i < cf.sx.length; i++) d.slots.push({ x: cf.sx[i], tip: cf.kilit[i], kilit: !!cf.kilit[i], v0: 0, vt: -99, tauC: 1, v: 0, zip: -1, zipD: 0.34, zipA: 5, pop: -1 });
  }
  function hazirMi(d) {
    var cf = d.cfg, i;
    if (cf.tur === 'cubuk' || cf.tur === 'davul') { for (i = 0; i < d.slots.length; i++) if (!d.slots[i].tip) return false; return true; }
    if (cf.tur === 'tel') return d.tel.dokundu;
    return false;
  }
  function hazirGuncelle(d, O) { try { O.calistirHazir(hazirMi(d)); } catch (e) {} }
  function yuvaBul(d, x, y) {
    var best = null, bd = 1e9, i;
    for (i = 0; i < d.slots.length; i++) {
      var s = d.slots[i]; if (s.tip) continue;
      var dd = Math.hypot((x - s.x), (y - slotY(d, s)) * 0.55);
      if (dd < 300 && dd < bd) { bd = dd; best = i; }
    }
    return best;
  }
  function slotAltinda(d, x, y) {
    var i, s, p;
    for (i = 0; i < d.slots.length; i++) {
      s = d.slots[i]; p = PARCA[s.tip]; if (!p) continue;
      if (p.tur === 'cubuk') { if (Math.abs(x - s.x) < p.w / 2 + 22 && Math.abs(y - SY) < p.h / 2 + 22) return i; }
      else if (x > s.x - p.r - 14 && x < s.x + p.r + 14 && y > GY - 4 - p.h - 40 && y < GY + 10) return i;
    }
    return -1;
  }
  function koy(d, O, i, tip, geriKoy) {
    var s = d.slots[i], hd = d.cfg.hedef[i];
    s.tip = tip; s.pop = 0; s.zip = -1;
    if (!geriKoy) ses(O, 'yapis', 0.5);
    vur(d, O, i, 0.75);
    ef(O, 'pirilti', s.x, slotY(d, s) - 30, { adet: 5 });
    if (d.cfg.tepki) {
      if (tip === hd) { d.hopT = 0.001; ruh(d, 'bekle', 0); } else ruh(d, 'hmm', 1.6);
    }
    hazirGuncelle(d, O);
  }

  /* ------------------------------------------------------------ ipucu / el */
  function tepsiSahne(O, tip) {
    var A = global.ARAYUZ, tp = null;
    try { tp = A && A.tepsiNoktasi && A.tepsiNoktasi(tip); tp = tp && O.ekranSahne(tp.x, tp.y); } catch (e) { tp = null; }
    return tp;
  }
  function sonrakiHamle(d, O) {
    var cf = d.cfg, i;
    if (cf.tur === 'cubuk' || cf.tur === 'davul') {
      for (i = 0; i < d.slots.length; i++) {
        var s = d.slots[i]; if (s.kilit) continue;
        if (!s.tip) return { k: 't', tip: cf.hedef[i], x: s.x, y: slotY(d, s) };
        if (s.tip !== cf.hedef[i]) return { k: 'al', x: s.x, y: slotY(d, s), tip: s.tip };
      }
      return { k: 'c' };
    }
    if (cf.tur === 'gong') {
      for (i = 0; i < GG.length; i++) if (!d.g[i].pad) return { k: 't', tip: 'kece', x: GG[i].x, y: GG[i].y };
      return { k: 'x' };
    }
    if (d.tel.notch !== cf.hedefNotch) return { k: 'tik', x: PEG.x, y: PEG.y };
    return { k: 'c' };
  }
  function ipucuVer(d, O) {
    try {
      var mv = sonrakiHamle(d, O), A = global.ARAYUZ, cn;
      if (mv.k === 't') { O.ipucu(mv.x, mv.y, 130); var tp = tepsiSahne(O, mv.tip); if (tp) O.gosterEl(tp.x, tp.y, mv.x, mv.y); }
      else if (mv.k === 'al') { O.ipucu(mv.x, mv.y, 120); var tp2 = tepsiSahne(O, mv.tip); if (tp2) O.gosterEl(mv.x, mv.y, tp2.x, tp2.y); }
      else if (mv.k === 'tik') { var tp3 = tepsiSahne(O, 'tdugme'); if (tp3) { O.ipucu(tp3.x, tp3.y, 100); O.gosterEl(tp3.x + 40, tp3.y + 80, tp3.x + 4, tp3.y + 16); } else { O.ipucu(PEG.x, PEG.y, 100); O.gosterEl(PEG.x - 70, PEG.y + 122, PEG.x - 6, PEG.y + 34); } }
      else if (mv.k === 'c') { cn = A && A.calistirNoktasi && A.calistirNoktasi(); cn = cn && O.ekranSahne(cn.x, cn.y); if (cn) { O.ipucu(cn.x, cn.y, 95); O.gosterEl(cn.x - 70, cn.y + 190, cn.x - 8, cn.y + 62); } }
    } catch (e) { hata('ipucuVer', e); }
  }
  function ipucuKos(d, O) {
    var esik = (O.bolum && O.bolum.ipucuSonra) || 2;
    if (O.deneme >= esik || (O.bolum && O.bolum.yerGoster && O.deneme >= 1)) ipucuVer(d, O);
  }

  /* ------------------------------------------------------------ örnek şarkı (balona dokununca / başta) */
  function ornekBasla(d, O) {
    if (d.faz !== 'kur' || !d.hedefNota.length) return;
    var T = [], i;
    for (i = 0; i < d.hedefNota.length; i++) T.push(0.15 + i * 0.62);
    d.demo = { t: 0, T: T, done: [] };
    d.bub.tap = d.t;
  }
  function ornekGuncelle(d, dt, O) {
    var m = d.demo; if (!m) return;
    m.t += dt;
    for (var k = 0; k < m.T.length; k++) if (!m.done[k] && m.t >= m.T[k]) {
      m.done[k] = true; var p = PARCA[d.hedefNota[k]];
      nota(p.y, 0.7, d.cfg.tur === 'tel' ? 'tel' : tipOf(d));
      d.bub.jump[k] = d.t;
      var nx = BAL.x + (k - (d.hedefNota.length - 1) / 2) * (d.hedefNota.length >= 4 ? 82 : 98);
      ucanEkle(d, nx, BAL.y + 10, p.y, '#6b7fd7', 1);
    }
    if (m.t > m.T[m.T.length - 1] + 0.8) d.demo = null;
  }

  /* ------------------------------------------------------------ çalıştır (ayıcık vurur) */
  function calistir(d, O) {
    try {
      if (d.faz !== 'kur') return;
      d.demo = null;
      if (d.el) { try { O.tepsiArtir(d.el.tip); } catch (e) {} d.el = null; }
      var cf = d.cfg, T = [], i, n;
      d.vp = [];
      if (cf.tur === 'tel') { d.vp.push({ x: (TEL.xa + TEL.xb) / 2, y: TEL.y0 + SAG[d.tel.notch] * 0.85 }); T = [1.0]; }
      else { n = d.slots.length; for (i = 0; i < n; i++) { d.vp.push(vurNokta(d, i)); T.push(0.95 + i * 0.85); } }
      d.run = { t: 0, T: T, done: [], ok: [] };
      d.bub.dur = []; d.bub.durT = [];
      d.faz = 'calis'; ruh(d, 'bekle', 0);
      ses(O, 'puf', 0.4);
    } catch (e) { hata('calistir', e); }
  }
  function kafaYer(d) {
    var P = d.vp, R = d.rest, r = d.run, T, n, a, b, u, k, e, lift;
    if (!r || !P || !P.length) return { x: R.x, y: R.y + Math.sin(d.t * 2) * 5, sq: 0 };
    T = r.T; n = T.length;
    if (r.t < T[0]) { a = R; b = P[0]; u = r.t / T[0]; lift = 60; }
    else {
      k = 0; while (k + 1 < n && r.t >= T[k + 1]) k++;
      if (k === n - 1) { a = P[k]; b = R; u = cl((r.t - T[k]) / 1.0, 0, 1); lift = 30; }
      else { a = P[k]; b = P[k + 1]; u = (r.t - T[k]) / (T[k + 1] - T[k]); lift = 64; }
    }
    e = es(u);
    var sq = 0; for (k = 0; k < n; k++) if (r.t >= T[k] && r.t - T[k] < 0.16) sq = 1 - (r.t - T[k]) / 0.16;
    return { x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e) - Math.sin(Math.PI * u) * lift, sq: sq };
  }
  function kosuGuncelle(d, dt, O) {
    var r = d.run, cf = d.cfg, k, ok, n = r.T.length;
    r.t += dt;
    for (k = 0; k < n; k++) if (!r.done[k] && r.t >= r.T[k]) {
      r.done[k] = true;
      if (cf.tur === 'tel') { telVur(d, O, 0.95); ok = d.tel.notch === cf.hedefNotch; d.bub.dur[0] = ok ? 1 : 2; d.bub.durT[0] = d.t; r.ok[0] = ok; if (!ok) ruh(d, 'hmm', 1.8); }
      else {
        var s = d.slots[k];
        if (s.tip) { vur(d, O, k, 0.95); ok = s.tip === cf.hedef[k]; }
        else { ok = false; ses(O, 'tok', 0.18); ef(O, 'toz', d.vp[k].x, d.vp[k].y, { adet: 4 }); }
        d.bub.dur[k] = ok ? 1 : 2; d.bub.durT[k] = d.t; r.ok[k] = ok;
        if (!ok) ruh(d, 'hmm', 1.5); else { d.bub.jump[k] = d.t; ef(O, 'kalp', BAL.x + (k - (d.hedefNota.length - 1) / 2) * 80, BAL.y - 70, {}); }
      }
    }
    if (r.t > r.T[n - 1] + (cf.tur === 'tel' ? 1.5 : 1.15)) {
      var hepsi = true; for (k = 0; k < n; k++) if (!r.ok[k]) hepsi = false;
      if (hepsi) kazanOlay(d, O); else { d.faz = 'hop'; ruh(d, 'hmm', 1.6); O.hoppala(); }
    }
  }

  /* ------------------------------------------------------------ kazanma kutlaması */
  function kazanOlay(d, O) {
    d.faz = 'kazandi'; d.kazT = 0; d.kazOl = 0; d.run = null;
    ruh(d, d.cfg.tur === 'gong' ? 'uyku' : 'sevin', 0);
    ses(O, 'kazandi', 0.5);
    try { O.feza('sevin'); } catch (e) {}
    try { O.tepsi([]); } catch (e) {}
    if (d.cfg.tur !== 'gong') { ef(O, 'kazan', BX - 30, 600, {}); ef(O, 'konfeti', BAL.x, 330, { adet: 28 }); }
  }
  function kusAyarla(d) {   // kuş konuk listesi (4 ve 5. bölümde kutlamaya katılır)
    d.kuslar = [
      { tx: BAL.x - 170, ty: BAL.y - 110, renk: '#8fd3f4', gec: 0.5 },
      { tx: BAL.x + 20, ty: BAL.y - 138, renk: '#ffb3d1', gec: 0.85 },
      { tx: BAL.x + 200, ty: BAL.y - 104, renk: '#ffd45c', gec: 1.2 }
    ];
  }
  function kazGuncelle(d, dt, O) {
    var n = d.n, cf = d.cfg, kt, i, OL, s;
    d.kazT += dt; kt = d.kazT;
    function olay(i2, zaman, fn) { if (d.kazOl === i2 && kt >= zaman) { d.kazOl++; try { fn(); } catch (e) { hata('kutlama', e); } } }
    function olayB(ad, zaman, fn) { d.fb = d.fb || {}; if (!d.fb[ad] && kt >= zaman) { d.fb[ad] = 1; try { fn(); } catch (e) { hata('kutlama', e); } } }
    if (n === 1) {
      olay(0, 0.35, function () { ruh(d, 'sarki', 0); vur(d, O, 0, 1); d.dev = { x: d.slots[0].x, y: SY - 40, t: 0 }; ucanEkle(d, d.slots[0].x, SY - 190, 0.1, null, 3); ses(O, 'ayi', 0.7); });
      olay(1, 1.2, function () { vur(d, O, 0, 0.9); ef(O, 'muzik', BX - 50, 500, { adet: 6 }); ucanEkle(d, BX - 80, 470, 0.1, null, 3); ef(O, 'kalp', BX - 20, 430, {}); });
      olay(2, 2.0, function () { vur(d, O, 0, 0.9); ef(O, 'havai', 900, 300, { renk: '#ff8a7a', olcek: 1.4 }); ucanEkle(d, BX - 80, 470, 0.1, null, 3); });
      if (kt > 0.35 && kt < 2.6) d.agiz = 0.55 + 0.45 * Math.sin(kt * 3.3);
      if (kt > 2.7 && !d.kazVerildi) { d.kazVerildi = true; O.kazandi(); }
    } else if (n === 2) {
      var sira = [0.4, 0.8, 1.2, 1.7, 2.1, 2.5];
      for (i = 0; i < sira.length; i++) (function (ii) { olay(ii, sira[ii], function () { var k2 = ii % 3; vur(d, O, k2, 0.9); d.slots[k2].zip = 0; d.slots[k2].zipA = 62; d.slots[k2].zipD = 0.5; if (ii % 3 === 1) ef(O, 'zipzip', d.slots[1].x, GY - 200, { adet: 6 }); else ef(O, 'konfeti', d.slots[k2].x, GY - 160, { adet: 8 }); }); })(i);
      if (kt > 3.2 && !d.kazVerildi) { d.kazVerildi = true; O.kazandi(); }
    } else if (n === 3) {
      GECE = es(kt / 2.8);
      olay(0, 0.5, function () { ef(O, 'pirilti', 760, 360, { adet: 10, renk: '#ffe27a' }); ses(O, 'tik', 0.3); });
      olay(1, 1.4, function () { ef(O, 'kalp', BX - 40, 520, {}); ef(O, 'isik', 600, 260, { r: 120, renk: '#fff3b0' }); });
      olay(2, 2.4, function () { ef(O, 'muzik', 1200, 400, { adet: 4 }); ef(O, 'pirilti', 900, 300, { adet: 12, renk: '#fff3b0' }); });
      if (kt > 3.9 && !d.kazVerildi) { d.kazVerildi = true; O.kazandi(); }
    } else if (n === 4) {
      olay(0, 0.3, function () { ruh(d, 'sarki', 0); telVur(d, O, 1); kusAyarla(d); d.kus = true; });
      olay(1, 1.3, function () { telVur(d, O, 0.9); ef(O, 'kalp', BAL.x, BAL.y - 90, {}); ses(O, 'cik', 0.5); });
      olay(2, 2.2, function () { telVur(d, O, 0.9); ef(O, 'konfeti', BAL.x, BAL.y - 20, { adet: 22 }); ef(O, 'havai', 880, 330, { renk: '#8fd3f4', olcek: 1.5 }); ses(O, 'cik', 0.5); });
      olay(3, 3.0, function () { ef(O, 'kazan', BX - 30, 580, {}); ses(O, 'can', 0.5); });
      if (kt > 0.3 && kt < 3.6) d.agiz = 0.12 + 0.2 * (0.5 + 0.5 * Math.sin(kt * 5));
      if (kt > 3.9 && !d.kazVerildi) { d.kazVerildi = true; O.kazandi(); }
    } else {
      var dizi = [0, 1, 2, 3, 0, 1, 2, 3], ZK = [0.4, 0.85, 1.3, 1.75, 2.3, 2.75, 3.2, 3.65];
      for (i = 0; i < ZK.length; i++) (function (ii) { olay(ii, ZK[ii], function () { var k3 = dizi[ii]; vur(d, O, k3, 0.95); d.slots[k3].zip = 0; d.slots[k3].zipA = 60; d.slots[k3].zipD = 0.5; if (ii === 0) { kusAyarla(d); d.kus = true; ef(O, 'konfeti', BAL.x, 330, { adet: 30 }); } }); })(i);
      olayB('h1', 1.0, function () { ef(O, 'havai', 700, 300, { renk: '#ff8a7a', olcek: 1.8 }); ef(O, 'kazan', BX - 30, 600, {}); ses(O, 'can', 0.5); });
      olayB('h2', 2.0, function () { ef(O, 'havai', 1010, 250, { renk: '#ffd45c', olcek: 2 }); ef(O, 'havai', 560, 360, { renk: '#7fd8b4', olcek: 1.6 }); ses(O, 'cik', 0.5); });
      olayB('h3', 3.0, function () { ef(O, 'havai', 880, 280, { renk: '#b9a6ff', olcek: 2.2 }); ef(O, 'konfeti', 880, 300, { adet: 40 }); ef(O, 'kalp', BAL.x, 300, { adet: 5 }); ses(O, 'can', 0.6); });
      if (kt > 0.3 && kt < 4.4) { ruh(d, 'sarki', 0); d.agiz = 0.3 + 0.3 * (0.5 + 0.5 * Math.sin(kt * 5)); }
      if (kt > 4.6 && !d.kazVerildi) { d.kazVerildi = true; O.kazandi(); }
    }
  }

  /* ------------------------------------------------------------ çizim: çalgılar */
  function ksiloCiz(d, c, t) {
    var cf = d.cfg, xa = cf.sx[0] - 92, xb = cf.sx[cf.sx.length - 1] + 92, i, s, p, yy, sc;
    if (cf.sx.length === 1) { xa = cf.sx[0] - 120; xb = cf.sx[0] + 120; }
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    function bacak(x1, y1, x2, y2) { c.strokeStyle = KON; c.lineWidth = 24; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.strokeStyle = '#c9b8ff'; c.lineWidth = 15; c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 4; c.beginPath(); c.moveTo(x1 - 3, y1); c.lineTo(x2 - 3, y2); c.stroke(); }
    bacak(xa + 6, SY + 96, xa - 44, GY - 4); bacak(xb - 6, SY + 96, xb + 44, GY - 4);
    c.fillStyle = 'rgba(40,70,110,0.14)'; c.beginPath(); c.ellipse((xa + xb) / 2, GY + 2, (xb - xa) / 2 + 80, 14, 0, 0, TAU); c.fill();
    [-1, 1].forEach(function (k) {
      var ry = SY + k * 92 - 13; yuv(c, xa - 22, ry, xb - xa + 44, 26, 13); c.fillStyle = '#b9a6ff'; c.fill(); c.lineWidth = 4; c.strokeStyle = KON; c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.45)'; yuv(c, xa - 8, ry + 5, (xb - xa) * 0.55, 6, 3); c.fill();
    });
    for (i = 0; i < d.slots.length; i++) {
      s = d.slots[i]; p = PARCA[s.tip]; yy = SY - zipH(s);
      if (p) {
        sc = s.pop >= 0 && s.pop < 0.45 ? 0.72 + 0.28 * kolayGeri(s.pop / 0.45) : 1;
        c.save(); c.translate(s.x, yy); c.scale(sc, sc); cubukCiz(c, 0, 0, p, s.v, t); c.restore();
      } else {
        var pu = 0.5 + 0.5 * Math.sin(t * 3.4 + i), yh = cf.sx.length === 1 ? 300 : 230;
        yuv(c, s.x - 54, SY - yh / 2, 108, yh, 30); c.fillStyle = 'rgba(255,255,255,' + (0.5 + 0.15 * pu).toFixed(3) + ')'; c.fill();
        c.setLineDash([16, 11]); c.lineDashOffset = -t * 12; c.lineWidth = 8; c.strokeStyle = 'rgba(255,150,20,' + (0.75 + 0.25 * pu).toFixed(3) + ')'; c.stroke(); c.setLineDash([]);
      }
    }
    c.restore();
  }
  function davulSahne(d, c, t) {
    var i, s, p, cf = d.cfg, sc;
    for (i = 0; i < d.slots.length; i++) {
      s = d.slots[i]; p = PARCA[s.tip];
      if (p) {
        sc = s.pop >= 0 && s.pop < 0.45 ? 0.72 + 0.28 * kolayGeri(s.pop / 0.45) : 1;
        c.save(); c.translate(s.x, GY - 4); c.scale(sc, sc); davulCiz(c, 0, 0, p, s.v, t, zipH(s)); c.restore();
      } else {
        var pu = 0.5 + 0.5 * Math.sin(t * 3.4 + i);
        c.save(); c.fillStyle = 'rgba(255,255,255,' + (0.5 + 0.15 * pu).toFixed(3) + ')'; c.beginPath(); c.ellipse(s.x, GY - 26, 104, 30, 0, 0, TAU); c.fill();
        c.setLineDash([16, 11]); c.lineDashOffset = -t * 12; c.lineWidth = 8; c.strokeStyle = 'rgba(255,150,20,' + (0.75 + 0.25 * pu).toFixed(3) + ')'; c.stroke(); c.setLineDash([]); c.restore();
      }
    }
  }
  function okCiz(c, x, y, t) {   // zıplayan ok
    var b = Math.sin(t * 3.5) * 8;
    c.save(); c.translate(x, y + b); c.lineJoin = 'round'; c.fillStyle = '#ffb02e'; c.strokeStyle = KON; c.lineWidth = 5;
    c.beginPath(); c.moveTo(-20, -26); c.lineTo(20, -26); c.lineTo(20, 0); c.lineTo(36, 0); c.lineTo(0, 38); c.lineTo(-36, 0); c.lineTo(-20, 0); c.closePath(); c.fill(); c.stroke(); c.restore();
  }
  function gongCiz(c, q, t, beamY) {
    var r = q.r, v = q.v, pu = 1 + 0.03 * v * Math.sin(t * 24), i;
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    var ct = Math.sqrt(r * r - 4900) * 0.95;
    c.strokeStyle = KON; c.lineWidth = 9; c.beginPath(); c.moveTo(q.x - 70, beamY + 12); c.lineTo(q.x - 70, q.y - ct); c.moveTo(q.x + 70, beamY + 12); c.lineTo(q.x + 70, q.y - ct); c.stroke();
    c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke();
    c.translate(q.x, q.y); c.scale(pu, pu);
    c.fillStyle = 'rgba(40,70,110,0.14)'; c.beginPath(); c.ellipse(8, 14, r, r, 0, 0, TAU); c.fill();
    if (v > 0.04) for (i = 0; i < 3; i++) { var u = ((t * (1.1 + v) + i / 3) % 1); c.strokeStyle = 'rgba(107,127,215,' + (0.55 * v * (1 - u)).toFixed(3) + ')'; c.lineWidth = 7 * (1 - u) + 2; c.beginPath(); c.arc(0, 0, r * (1.02 + 0.24 * u), 0, TAU); c.stroke(); }
    c.lineWidth = 6; c.strokeStyle = KON; c.fillStyle = '#ffa88f'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#ffd0bc'; c.beginPath(); c.arc(0, 0, r * 0.8, 0, TAU); c.fill(); c.lineWidth = 4; c.stroke();
    c.fillStyle = '#ffe7a8'; c.beginPath(); c.arc(0, 0, r * 0.55, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#ffd45c'; c.beginPath(); c.arc(0, 0, r * 0.26, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.65)'; c.beginPath(); c.ellipse(-r * 0.5, -r * 0.62, r * 0.2, r * 0.07, -0.7, 0, TAU); c.fill();
    c.restore();
  }
  function canCiz(c, q, t, beamY) {
    var r = q.r, v = q.v, sw = 0.2 * v * Math.sin(t * 32), i;
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    c.strokeStyle = KON; c.lineWidth = 8; c.beginPath(); c.moveTo(q.x, beamY + 12); c.lineTo(q.x, q.y - r * 1.2); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 3.4; c.stroke();
    c.translate(q.x, q.y - r * 1.15); c.rotate(sw); c.translate(0, r * 1.15);
    if (v > 0.04) for (i = 0; i < 3; i++) { var u = ((t * (2.2 + v) + i / 3) % 1); c.strokeStyle = 'rgba(107,127,215,' + (0.5 * v * (1 - u)).toFixed(3) + ')'; c.lineWidth = 4 * (1 - u) + 1.6; c.beginPath(); c.arc(0, 0, r * (1.15 + 0.5 * u), 0, TAU); c.stroke(); }
    c.fillStyle = '#7fd8b4'; c.beginPath(); c.moveTo(-r * 1.1, r * 0.85); c.bezierCurveTo(-r * 1.1, -r * 0.5, -r * 0.7, -r * 1.2, 0, -r * 1.2); c.bezierCurveTo(r * 0.7, -r * 1.2, r * 1.1, -r * 0.5, r * 1.1, r * 0.85); c.closePath();
    c.lineWidth = 5; c.strokeStyle = KON; c.fill(); c.stroke();
    c.fillStyle = '#a9ecd0'; c.beginPath(); c.ellipse(0, r * 0.85, r * 1.1, r * 0.22, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#ffd45c'; c.beginPath(); c.arc(0, r * 1.18, r * 0.2, 0, TAU); c.fill(); c.lineWidth = 3.4; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(-r * 0.5, -r * 0.4, r * 0.16, r * 0.46, 0.3, 0, TAU); c.fill();
    c.restore();
  }
  function sarkacTop(q, t, amp) {   // sarkaç topunun yeri
    var p = q.pp, th = p.yon * p.A * (amp == null ? 1 : amp) * Math.abs(Math.cos(p.om * t + p.ph));
    return { x: p.px + p.L * Math.sin(th), y: p.py + p.L * Math.cos(th), th: th };
  }
  function gongSahne(d, c, t) {
    var i, q, beamY = 294;
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    function direk(x) { c.strokeStyle = KON; c.lineWidth = 30; c.beginPath(); c.moveTo(x, beamY); c.lineTo(x, GY - 4); c.stroke(); c.strokeStyle = '#c9b8ff'; c.lineWidth = 21; c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 5; c.beginPath(); c.moveTo(x - 5, beamY + 10); c.lineTo(x - 5, GY - 10); c.stroke(); c.fillStyle = '#b9a6ff'; c.lineWidth = 4; c.strokeStyle = KON; c.beginPath(); c.ellipse(x, GY - 2, 40, 12, 0, 0, TAU); c.fill(); c.stroke(); }
    direk(420); direk(1100);
    yuv(c, 396, beamY - 14, 728, 28, 14); c.fillStyle = '#b9a6ff'; c.fill(); c.lineWidth = 4.5; c.strokeStyle = KON; c.stroke(); c.fillStyle = 'rgba(255,255,255,0.45)'; yuv(c, 412, beamY - 8, 300, 6, 3); c.fill();
    for (i = 0; i < 2; i++) {
      q = d.g[i];
      var tp = sarkacTop(GG[i], d.t, d.sarAmp), pp = GG[i].pp;
      c.strokeStyle = KON; c.lineWidth = 6; c.beginPath(); c.moveTo(pp.px, beamY + 10); c.lineTo(tp.x, tp.y); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 2.6; c.stroke();
      if (i === 0) gongCiz(c, q, t, beamY); else canCiz(c, q, t, beamY);
      c.fillStyle = pp.renk; c.beginPath(); c.arc(tp.x, tp.y, pp.br, 0, TAU); c.fill(); c.lineWidth = 4.2; c.strokeStyle = KON; c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(tp.x - pp.br * 0.35, tp.y - pp.br * 0.4, pp.br * 0.3, pp.br * 0.16, -0.6, 0, TAU); c.fill();
      if (q.pad) { var kb = 1 + 0.08 * Math.max(0, Math.sin((t - q.padT) * 12)) * (t - q.padT < 0.6 ? 1 : 0); keceCiz(c, q.x + (i === 0 ? 0 : 0), q.y + (i === 0 ? 4 : 6), (i === 0 ? 1.9 : 1.15) * kb, t); }
    }
    c.restore();
  }
  function telCiz(d, c, t) {
    var T = d.tel, nt = T.notch, y0 = TEL.y0, i, N = 44, v = T.v;
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    function bacak(x1, y1, x2, y2) { c.strokeStyle = KON; c.lineWidth = 22; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.strokeStyle = '#c9b8ff'; c.lineWidth = 14; c.stroke(); }
    bacak(550, 856, 528, GY - 4); bacak(1070, 856, 1094, GY - 4);
    c.fillStyle = 'rgba(40,70,110,0.14)'; c.beginPath(); c.ellipse(810, GY + 2, 380, 14, 0, 0, TAU); c.fill();
    yuv(c, 480, 745, 690, 116, 48); c.fillStyle = '#8fd3f4'; c.fill(); c.lineWidth = 5; c.strokeStyle = KON; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.5)'; yuv(c, 508, 756, 330, 9, 4.5); c.fill();
    c.fillStyle = 'rgba(43,74,107,0.22)'; c.beginPath(); c.ellipse(780, 800, 38, 24, 0, 0, TAU); c.fill(); c.lineWidth = 4; c.stroke();
    [TEL.xa, TEL.xb].forEach(function (x) { c.beginPath(); c.moveTo(x - 24, 748); c.lineTo(x - 13, 644); c.lineTo(x + 13, 644); c.lineTo(x + 24, 748); c.closePath(); c.fillStyle = '#ffd45c'; c.fill(); c.lineWidth = 4; c.strokeStyle = KON; c.stroke(); });
    // tel
    var sag = T.sag, om = 9 + 22 * PARCA[TELNOTA[nt]].y, A = v * (nt === 2 ? 15 : 28);
    function telYol(k, ek) { c.beginPath(); for (i = 0; i <= N; i++) { var u = i / N, x = lerp(TEL.xa, TEL.xb, u), yy = y0 + sag * Math.sin(Math.PI * u) + ek * A * Math.sin(Math.PI * u) * Math.sin(t * om) + ek * A * 0.3 * Math.sin(2 * Math.PI * u) * Math.sin(t * om * 2 + 1); if (i === 0) c.moveTo(x, yy); else c.lineTo(x, yy); } }
    if (v > 0.05) { c.globalAlpha = 0.3 * v; telYol(0, -1); c.strokeStyle = '#6b7fd7'; c.lineWidth = 11; c.stroke(); c.globalAlpha = 1; }
    telYol(0, 1); c.strokeStyle = KON; c.lineWidth = 19; c.stroke(); c.strokeStyle = '#ff6f8f'; c.lineWidth = 11; c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 3; c.save(); c.translate(0, -3); c.stroke(); c.restore();
    // gerginlik göstergesi (üç çubuk)
    for (i = 0; i < 3; i++) { var gh = 24 + i * 16, gx = 508 + i * 22; yuv(c, gx, 835 - gh, 16, gh, 5); c.fillStyle = i <= nt ? ['#ffd45c', '#ffa84a', '#ff6f6f'][i] : 'rgba(255,255,255,0.7)'; c.fill(); c.lineWidth = 3; c.strokeStyle = KON; c.stroke(); }
    // ucundaki minik ayar anahtarı (büyük düğmeyle birlikte döner)
    knobCiz(c, PEG.x, PEG.y, PEG.r, -0.95 + T.ang * 0.95, false, t);
    c.restore();
  }
  function knobCiz(c, x, y, r, ang, ipucu, t) {   // yuvarlak mercan ayar düğmesi (r yarıçap), işaretçi ang kadar döner
    var i, k = r / 62, kk = Math.max(0.7, k);
    c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = 'rgba(40,70,110,0.15)'; c.beginPath(); c.ellipse(4 * k, 12 * k, r + 6 * k, r, 0, 0, TAU); c.fill();
    if (ipucu) { var hp = 0.5 + 0.5 * Math.sin(t * 3.2); c.fillStyle = 'rgba(255,236,130,' + (0.32 + 0.2 * hp).toFixed(3) + ')'; c.beginPath(); c.arc(0, 0, r + 18 + 10 * hp, 0, TAU); c.fill(); }
    c.rotate(ang);
    c.fillStyle = '#ff8a7a'; c.lineWidth = 5 * kk; c.strokeStyle = KON; c.beginPath();
    for (i = 0; i < 12; i++) { var aa = i * TAU / 12; c.arc(Math.cos(aa) * r * 0.92, Math.sin(aa) * r * 0.92, 11 * k, 0, TAU); }
    c.fill(); c.stroke();
    c.beginPath(); c.arc(0, 0, r * 0.92, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#ffc2b5'; c.beginPath(); c.arc(0, 0, r * 0.66, 0, TAU); c.fill(); c.lineWidth = 4 * kk; c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, -r * 0.58); c.lineTo(11 * k, -4 * k); c.lineTo(-11 * k, -4 * k); c.closePath(); c.fill(); c.lineWidth = 3.4 * kk; c.stroke();
    c.beginPath(); c.arc(0, 4 * k, 9 * k, 0, TAU); c.fill(); c.stroke();
    c.rotate(-ang);
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(-24 * k, -34 * k, 12 * k, 5 * k, -0.7, 0, TAU); c.fill();
    c.restore();
  }
  function kartCiz(c, i, act, s) {   // gerginlik kartı: tel ne kadar gergin (0 gevşek, 1 orta, 2 çok gergin); (0,0) merkez
    var q, py = PARCA[TELNOTA[i]].y;
    c.save(); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
    yuv(c, -58, -62, 116, 124, 30); c.fillStyle = act ? '#fff1b0' : '#eaf5ff'; c.fill(); c.lineWidth = act ? 6 : 4; c.strokeStyle = act ? '#ff9a2e' : 'rgba(43,74,107,0.6)'; c.stroke();
    c.strokeStyle = KON; c.lineWidth = 3.4; c.fillStyle = '#ffd45c';
    for (q = -1; q <= 1; q += 2) { c.beginPath(); c.moveTo(q * 38 - 6, -8); c.lineTo(q * 38 + 6, -8); c.lineTo(q * 38 + 4, 26); c.lineTo(q * 38 - 4, 26); c.closePath(); c.fill(); c.stroke(); }
    c.beginPath(); c.moveTo(-38, -6); c.quadraticCurveTo(0, -6 + SAG[i] * 0.9, 38, -6);
    c.strokeStyle = KON; c.lineWidth = 12; c.stroke(); c.strokeStyle = '#ff6f8f'; c.lineWidth = 6.5; c.stroke();
    notaCiz(c, 0, -34, (1.32 - 0.72 * py) * 0.62, act ? '#6b7fd7' : '#aab4d6', 0, 1);
    c.restore();
  }
  function telTepsiIkon(c, tip, r) {   // tepsi yuvasındaki simge (r = yuva yarıçapı, merkez 0,0): 3 gerginlik kartı + büyük ayar düğmesi
    var d = ADA.d, T = d && d.tel; if (!T) return;
    if (tip === 'tdugme') {
      var pulse = !T.dokundu && d.faz === 'kur';
      knobCiz(c, 0, 0, r * 0.84, -0.95 + T.ang * 0.95, pulse, d.t); return;
    }
    kartCiz(c, +tip.charAt(2), T.notch === +tip.charAt(2), r * 1.34 / 124);
  }
  function tokmakCiz(c, hx, hy, kx, ky, sq) {
    var an = Math.atan2(ky - hy, kx - hx);
    c.save(); c.lineCap = 'round';
    c.strokeStyle = KON; c.lineWidth = 19; c.beginPath(); c.moveTo(hx, hy); c.lineTo(kx, ky); c.stroke();
    c.strokeStyle = '#b9a6ff'; c.lineWidth = 11; c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(hx - 2, hy - 3); c.lineTo(kx - 2, ky - 3); c.stroke();
    c.translate(kx, ky); c.rotate(an); c.scale(1 - 0.16 * sq, 1 + 0.2 * sq);
    c.fillStyle = '#ff8a7a'; c.lineWidth = 4.5; c.strokeStyle = KON; c.beginPath(); c.arc(8, 0, 27, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.65)'; c.beginPath(); c.ellipse(0, -11, 11, 5, -0.5, 0, TAU); c.fill();
    c.restore();
  }

  /* ------------------------------------------------------------ halkalar, notalar, kuşlar */
  function halkaPar(p, k) {
    var n = Math.round(3 + 4 * p), dr = 0.36 - 0.21 * p, sp = 190 + 250 * p, mr = (250 - 120 * p) * k;
    return { n: n, dr: dr, sp: sp, mr: mr, lw: (12 - 8 * p) * (k > 1 ? 1.3 : 1), life: n * dr + mr / sp };
  }
  function halkaCiz(d, c) {
    var i, j, h, q, age, r;
    for (i = 0; i < d.hal.length; i++) {
      h = d.hal[i]; q = halkaPar(h.p, h.k);
      for (j = 0; j < q.n; j++) {
        age = h.t - j * q.dr; if (age <= 0) continue; r = age * q.sp; if (r > q.mr) continue;
        c.strokeStyle = 'rgba(107,127,215,' + (0.6 * (1 - r / q.mr)).toFixed(3) + ')'; c.lineWidth = q.lw * (1 - 0.5 * r / q.mr) + 1;
        c.beginPath(); c.arc(h.x, h.y, 14 + r, 0, TAU); c.stroke();
      }
    }
  }
  function ucanCiz(d, c) {
    var i, u, al;
    for (i = 0; i < d.ucan.length; i++) { u = d.ucan[i]; al = cl(Math.min(u.t / 0.15, (2.2 - u.t) / 0.8), 0, 1); notaCiz(c, u.x, u.y, u.s, u.renk, Math.sin(u.t * u.om + u.ph) * 0.35, al); }
  }
  function kuslarCiz(d, c, t) {
    if (!d.kus || !d.kuslar) return;
    var i, b, u, x, y, sx, sy, ot;
    for (i = 0; i < d.kuslar.length; i++) {
      b = d.kuslar[i]; u = es((d.kazT - b.gec) / 1.4); if (d.kazT < b.gec) continue;
      sx = -120 - i * 70; sy = 60 + i * 30;
      x = lerp(sx, b.tx, u) + Math.sin(t * 2.2 + i) * (1 - u) * 30; y = lerp(sy, b.ty, u) - Math.sin(Math.PI * u) * 90 + (u >= 1 ? Math.sin(t * 3 + i * 2) * 7 : 0);
      ot = u >= 1 && (Math.floor(t * 3 + i) % 2 === 0);
      kusCiz(c, x, y, 0.95, t + i, b.renk, -1, ot);
      if (u >= 1 && ot && (Math.floor(t * 3 + i) !== b.sonOt)) { b.sonOt = Math.floor(t * 3 + i); d.kusNota = (d.kusNota || 0) + 1; if (d.ucan.length < 18) ucanEkle(d, x - 20, y - 36, 0.8, null, 1); }
    }
  }

  /* ------------------------------------------------------------ seyirci: kazanınca alt çimende hayvanlar sevinir */
  function tavsanCiz(c, x, y, s, renk, hop, uyku, t) {   // (x,y) ayak ortası; hop: zıplama yüksekliği 0..1
    var ez = uyku ? 0.04 * Math.sin(t * 1.6) : 0.1 * Math.sin(t * 6);
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = 'rgba(40,70,110,' + (0.16 - 0.08 * hop).toFixed(3) + ')'; c.beginPath(); c.ellipse(0, 4, 46 - 10 * hop, 9, 0, 0, TAU); c.fill();
    c.translate(0, -hop * 46); c.scale(1 - 0.05 * hop, 1 + 0.08 * hop); c.lineWidth = 4.2; c.strokeStyle = KON;
    c.fillStyle = renk; c.beginPath(); c.ellipse(-20, -8, 17, 10, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.ellipse(20, -8, 17, 10, 0, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(0, -34, 40, 32, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(36, -30, 10, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = acik(renk, 0.6); c.beginPath(); c.ellipse(0, -28, 22, 20, 0, 0, TAU); c.fill();
    var ex = [-15, 15], i;
    for (i = 0; i < 2; i++) {
      c.save(); c.translate(ex[i], -108); c.rotate((i ? 1 : -1) * (0.12 + ez)); c.fillStyle = renk; c.beginPath(); c.ellipse(0, -20, 12, 34, 0, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = '#ffc4d4'; c.beginPath(); c.ellipse(0, -18, 6, 24, 0, 0, TAU); c.fill(); c.restore();
    }
    c.fillStyle = renk; c.beginPath(); c.arc(0, -78, 33, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.ellipse(-14, -98, 11, 5, -0.5, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,120,150,0.4)'; c.beginPath(); c.ellipse(-22, -68, 7, 5, 0, 0, TAU); c.ellipse(22, -68, 7, 5, 0, 0, TAU); c.fill();
    c.strokeStyle = KON; c.fillStyle = KON; c.lineWidth = 3.2;
    if (uyku) { for (i = 0; i < 2; i++) { c.beginPath(); c.arc(ex[i] * 0.75, -82, 6, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); } }
    else { for (i = 0; i < 2; i++) { c.beginPath(); c.arc(ex[i] * 0.75, -82, 4.4, 0, TAU); c.fill(); } c.fillStyle = '#fff'; for (i = 0; i < 2; i++) { c.beginPath(); c.arc(ex[i] * 0.75 + 1.4, -83.5, 1.5, 0, TAU); c.fill(); } }
    c.fillStyle = '#ff7f9c'; c.beginPath(); c.ellipse(0, -70, 5, 3.6, 0, 0, TAU); c.fill(); c.lineWidth = 2.4; c.stroke();
    c.beginPath(); c.moveTo(0, -66); c.lineTo(0, -62); c.moveTo(-6, -60); c.quadraticCurveTo(0, -55, 6, -60); c.stroke();
    c.restore();
  }
  function civcivCiz(c, x, y, s, hop, uyku, t) {
    var i;
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = 'rgba(40,70,110,' + (0.16 - 0.08 * hop).toFixed(3) + ')'; c.beginPath(); c.ellipse(0, 4, 40 - 9 * hop, 8, 0, 0, TAU); c.fill();
    c.translate(0, -hop * 40); c.lineWidth = 4.2; c.strokeStyle = KON;
    c.strokeStyle = KON; c.lineWidth = 6; for (i = -1; i <= 1; i += 2) { c.beginPath(); c.moveTo(i * 12, -12); c.lineTo(i * 12, -2); c.lineTo(i * 12 + i * 7, 0); c.stroke(); }
    c.strokeStyle = '#ffb84a'; c.lineWidth = 3; for (i = -1; i <= 1; i += 2) { c.beginPath(); c.moveTo(i * 12, -12); c.lineTo(i * 12, -2); c.lineTo(i * 12 + i * 7, 0); c.stroke(); }
    c.strokeStyle = KON; c.lineWidth = 4.2;
    c.fillStyle = '#ffe27a'; c.beginPath(); c.ellipse(0, -42, 38, 36, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#fff3b8'; c.beginPath(); c.ellipse(0, -34, 22, 20, 0, 0, TAU); c.fill();
    c.fillStyle = '#ffd45c'; c.save(); c.translate(-28, -40); c.rotate(-0.5 + 0.35 * Math.sin(t * (uyku ? 1.2 : 9))); c.beginPath(); c.ellipse(0, 0, 12, 20, 0, 0, TAU); c.fill(); c.stroke(); c.restore();
    c.fillStyle = '#ffe27a'; c.beginPath(); c.moveTo(-5, -76); c.quadraticCurveTo(-4, -92, 4, -88); c.quadraticCurveTo(10, -84, 6, -76); c.fill(); c.stroke();
    c.fillStyle = '#ffb84a'; c.beginPath(); c.moveTo(22, -50); c.lineTo(40, -44); c.lineTo(22, -38); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,120,150,0.4)'; c.beginPath(); c.ellipse(8, -34, 6, 4.4, 0, 0, TAU); c.fill();
    c.strokeStyle = KON; c.fillStyle = KON; c.lineWidth = 3.2;
    if (uyku) { c.beginPath(); c.arc(12, -54, 5.5, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); }
    else { c.beginPath(); c.arc(12, -54, 4.6, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(13.4, -55.5, 1.6, 0, TAU); c.fill(); }
    c.restore();
  }
  var SEYIR = [   // x, y (alt çimen), tür, renk, gecikme
    { x: 650, y: 1235, k: 't', renk: '#fff3ea', g: 0.9, ph: 0 },
    { x: 905, y: 1262, k: 'c', g: 1.3, ph: 1.1 },
    { x: 1160, y: 1240, k: 't', renk: '#ffe1c4', g: 1.7, ph: 2.2 }
  ];
  function seyirciCiz(d, c, t) {
    var kt = d.kazT, i, q, u, hop, ol, z;
    if (d.faz !== 'kazandi') return;
    for (i = 0; i < SEYIR.length; i++) {
      q = SEYIR[i]; u = (kt - q.g) / 0.55; if (u <= 0) continue;
      ol = u >= 1 ? 1 : kolayGeri(u);
      var uyku = d.cfg.tur === 'gong';
      z = kt - q.g - 0.55;
      hop = uyku ? 0 : (z > 0 ? Math.abs(Math.sin(z * 4.2 + q.ph)) * (0.55 + 0.45 * Math.min(1, z / 1.5)) : 0);
      c.save(); c.globalAlpha = Math.min(1, u * 2);
      var sc = 1.7 * ol * (uyku ? 1 + 0.015 * Math.sin(t * 1.6 + q.ph) : 1);
      if (q.k === 't') tavsanCiz(c, q.x, q.y, sc, q.renk, hop, uyku, t + q.ph); else civcivCiz(c, q.x, q.y, sc * 1.05, hop, uyku, t + q.ph);
      c.restore();
    }
  }

  /* ------------------------------------------------------------ ADA */
  var ADA = {
    id: 'muzik', sira: 11, ad: 'Müzik Ormanı', renk: '#5bbf6a',
    ikon: function (ctx, r) {
      try {
        ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        var g = ctx.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#bfe8ff'); g.addColorStop(1, '#f2fbff');
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = g; ctx.fill();
        ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r - 1, 0, TAU); ctx.clip();
        ctx.fillStyle = '#c9f2a9'; ctx.beginPath(); ctx.ellipse(-r * 0.1, r * 0.95, r * 1.3, r * 0.6, 0, 0, TAU); ctx.fill();
        ctx.save(); ctx.translate(-r * 0.58, r * 0.38); ctx.scale(r / 330, r / 330); agacCiz(ctx, 0, 0, 1, 0, false); ctx.restore();
        var s = r / 400, bx = [-0.14, 0.14, 0.42], pk = [PARCA.ks_u, PARCA.ks_o, PARCA.ks_k], i;
        ctx.fillStyle = '#b9a6ff'; ctx.strokeStyle = KON; ctx.lineWidth = 3; ctx.beginPath(); ctx.rect(-r * 0.3, r * 0.2, r * 0.9, r * 0.1); ctx.fill(); ctx.stroke();
        for (i = 0; i < 3; i++) { ctx.save(); ctx.translate(r * bx[i], r * 0.25); ctx.scale(s, s); cubukCiz(ctx, 0, 0, { w: 92, h: pk[i].h, renk: pk[i].renk, y: pk[i].y }, 0, 0); ctx.restore(); }
        notaCiz(ctx, -r * 0.05, -r * 0.38, r / 80, '#6b7fd7', -0.2, 1);
        notaCiz(ctx, r * 0.52, -r * 0.5, r / 120, '#ff8a7a', 0.2, 1);
        ctx.restore(); ctx.restore();
      } catch (e) { hata('ikon', e); }
    },
    arkaPlan: function (ctx, W, H, K, t) { try { arkaCiz(ctx, W, H, K, t); } catch (e) { hata('arkaPlan', e); } },
    bolumler: [
      { adNo: 1, ikon: function (c, r) { bIkon(c, r, 1); }, ad: 'Kalın mı ince mi?', sesler: { giris: 'muzik1_giris', ogret: 'muzik1_ogret', ipucu: 'muzik1_ipucu', bitis: 'muzik1_bitis' }, yerGoster: true, ipucuSonra: 1, dikeyOdak: { x0: 470, x1: 1560 } },
      { adNo: 2, ikon: function (c, r) { bIkon(c, r, 2); }, ad: 'Davul sırası', sesler: { giris: 'muzik2_giris', ogret: 'muzik2_ogret', ipucu: 'muzik2_ipucu', bitis: 'muzik2_bitis' }, yerGoster: true, ipucuSonra: 1, dikeyOdak: { x0: 440, x1: 1560 } },
      { adNo: 3, ikon: function (c, r) { bIkon(c, r, 3); }, ad: 'Ayıcık uyusun', sesler: { giris: 'muzik3_giris', ogret: 'muzik3_ogret', ipucu: 'muzik3_ipucu', bitis: 'muzik3_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 285, x1: 1560 } },
      { adNo: 4, ikon: function (c, r) { bIkon(c, r, 4); }, ad: 'Teli ayarla', sesler: { giris: 'muzik4_giris', ogret: 'muzik4_ogret', ipucu: 'muzik4_ipucu', bitis: 'muzik4_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 410, x1: 1560 } },
      { adNo: 5, ikon: function (c, r) { bIkon(c, r, 5); }, ad: 'Orman konseri', sesler: { giris: 'muzik5_giris', ogret: 'muzik5_ogret', ipucu: 'muzik5_ipucu', bitis: 'muzik5_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 440, x1: 1560 } }
    ],

    baslat: function (n, O) {
      var cf = sev(n), i; GECE = 0;
      var d = {
        n: n, cfg: cf, t: 0, faz: 'kur', slots: [], el: null, ucan: [], hal: [], mood: 'bekle', moodT: 0, hopT: 0, agiz: 0.5, run: null, kazT: 0, kazVerildi: false, kazOl: 0,
        bub: { t: 0, jump: [], dur: [], durT: [], tap: -9 }, demo: null, demoYap: false, hedefNota: [], vp: [], rest: cf.rest || { x: 900, y: 500 }, arac: cf.tur === 'tel' ? 'pati' : 'tokmak',
        g: null, tel: null, kus: false, kuslar: null, dev: null, otoOn: false, otoW: 0, sarAmp: 1, sessizT: 0, sonOt: 0, sagV: -48
      };
      try {
        slotKur(d);
        if (cf.tur === 'cubuk' || cf.tur === 'davul') d.hedefNota = cf.hedef.slice();
        else if (cf.tur === 'tel') { d.hedefNota = ['tel_i']; d.tel = { notch: 0, ang: 0, sag: SAG[0], v0: 0, vt: -99, tauC: 1, v: 0, dokundu: false }; }
        else if (cf.tur === 'gong') {
          d.g = GG.map(function (q, k) { var o2 = { ad: q.ad, x: q.x, y: q.y, r: q.r, pitch: q.pitch, tau: q.tau, pad: false, padT: -9, v0: 0, vt: -99, tauC: 1, v: 0, zip: -1, zipD: 0.3, zipA: 0 }; o2.hk = 0; return o2; });
          GG[0].pp.ph = Math.PI / 2 - GG[0].pp.om * 1.4; GG[1].pp.ph = Math.PI / 2 - GG[1].pp.om * 2.7;
          for (i = 0; i < 2; i++) d.g[i].hk = Math.floor((GG[i].pp.ph - Math.PI / 2) / Math.PI);
        }
        O.tepsi(cf.tepsi.map(function (e) { return { tip: e[0], adet: e[1], ikon: tepsiIkon(e[0]) }; }));
        O.calistirVar(cf.tur !== 'gong'); hazirGuncelle(d, O);
        ipucuKos(d, O);
      } catch (e) { hata('baslat', e); }
      ADA.d = d;
      return d;
    },

    guncelle: function (d, dt, O) {
      try {
        var cf = d.cfg, i, s, h, u, q;
        d.t += dt; d.bub.t += dt;
        if (!d.demoYap && d.t > 7 && d.faz === 'kur' && d.hedefNota.length && !d.el && cf.tur !== 'tel') { d.demoYap = true; ornekBasla(d, O); }
        ornekGuncelle(d, dt, O);
        for (i = 0; i < d.slots.length; i++) { s = d.slots[i]; s.v = vVer(s, d.t); if (s.zip >= 0) { s.zip += dt; if (s.zip >= s.zipD) s.zip = -1; } if (s.pop >= 0) { s.pop += dt; if (s.pop > 0.45) s.pop = -1; } }
        if (d.tel) { var T = d.tel; T.v = vVer(T, d.t); T.sag += (SAG[T.notch] - T.sag) * Math.min(1, dt * 7); T.ang += (T.notch - T.ang) * Math.min(1, dt * 9); }
        if (d.g) for (i = 0; i < d.g.length; i++) { q = d.g[i]; q.v = vVer(q, d.t); if (q.zip >= 0) { q.zip += dt; if (q.zip >= q.zipD) q.zip = -1; } }
        for (i = d.hal.length - 1; i >= 0; i--) { h = d.hal[i]; h.t += dt; if (h.t > halkaPar(h.p, h.k).life + 0.1) d.hal.splice(i, 1); }
        for (i = d.ucan.length - 1; i >= 0; i--) { u = d.ucan[i]; u.t += dt; u.x += (u.vx + Math.sin(u.t * u.om + u.ph) * 26) * dt; u.y += u.vy * dt; u.vy *= (1 - 0.32 * dt); if (u.t > 2.2) d.ucan.splice(i, 1); }
        if (d.dev) { d.dev.t += dt; if (d.dev.t > 2.4) d.dev = null; }
        d.sagV += ((d.faz === 'calis' ? 70 : -48) - d.sagV) * Math.min(1, dt * 5);   // kol: bekleyince yukarı kavisli (çalgıyı örtmesin), vururken aşağı
        if (d.hopT > 0) { d.hopT += dt; if (d.hopT > 1.3) d.hopT = 0; }
        if (d.moodT > 0) { d.moodT -= dt; if (d.moodT <= 0) d.mood = 'bekle'; }
        if (d.faz !== 'kazandi' || cf.tur !== 'cubuk') { /* ayıcık ağzı kutlama dışında normal */ }
        if (d.faz !== 'kazandi') d.agiz = 0.5;
        if (cf.tur === 'gong') {
          var yuksek = false, hepsi = true;
          for (i = 0; i < d.g.length; i++) {
            q = d.g[i]; var pp = GG[i].pp, fi = pp.om * d.t + pp.ph, kk = Math.floor((fi - Math.PI / 2) / Math.PI);
            if (kk > q.hk) { q.hk = kk; if (d.sarAmp > 0.3) gVur(d, O, q); }
            if (!q.pad || q.v > 0.05) hepsi = false;
            if (!q.pad && q.v > 0.3) yuksek = true;
          }
          if (d.faz === 'kur') {
            if (yuksek) { d.mood = 'kulak'; d.moodT = 0.35; }
            if (hepsi) { d.sessizT += dt; if (d.sessizT > 0.9) kazanOlay(d, O); } else d.sessizT = 0;
          } else if (d.faz === 'kazandi') d.sarAmp = Math.max(0, 1 - d.kazT / 1.6);
        }
        if (d.faz === 'calis' && d.run) kosuGuncelle(d, dt, O);
        else if (d.faz === 'kazandi') kazGuncelle(d, dt, O);
        if (d.otoOn && d.faz === 'kur') {
          d.otoW -= dt;
          if (d.otoW <= 0) { if (d.tel.notch !== cf.hedefNotch) { telTik(d, O); d.otoW = 0.7; } else { d.otoOn = false; O.calistirBas(); } }
        }
      } catch (e) { hata('guncelle', e); }
    },

    ciz: function (d, c, O) {
      try {
        var cf = d.cfg, t = d.t, i, el = null, kafa = null, hasTool = cf.tur === 'cubuk' || cf.tur === 'davul';
        // çalgı
        if (cf.tur === 'cubuk') ksiloCiz(d, c, t);
        else if (cf.tur === 'davul') davulSahne(d, c, t);
        else if (cf.tur === 'gong') gongSahne(d, c, t);
        else telCiz(d, c, t);
        // bırakma noktası parıltısı + ok
        if (d.el) {
          var hx = d.el.x, hy = d.el.y;
          if (hasTool) { var yb = yuvaBul(d, hx, hy); if (yb != null) { var sl = d.slots[yb]; c.save(); c.fillStyle = 'rgba(255,236,130,0.5)'; c.beginPath(); c.ellipse(sl.x, slotY(d, sl), 90, cf.tur === 'cubuk' ? 190 : 80, 0, 0, TAU); c.fill(); c.restore(); } }
          else if (cf.tur === 'gong') { var gq = gHedef(d, hx, hy); if (gq >= 0) { c.save(); c.fillStyle = 'rgba(255,236,130,0.5)'; c.beginPath(); c.arc(GG[gq].x, GG[gq].y, GG[gq].r + 24, 0, TAU); c.fill(); c.restore(); } }
        } else if (d.faz === 'kur' && t > 1.6) {
          if (hasTool) { for (i = 0; i < d.slots.length; i++) if (!d.slots[i].tip) { okCiz(c, d.slots[i].x, cf.tur === 'cubuk' ? SY - 190 : GY - 230, t); break; } }
          else if (cf.tur === 'gong') { for (i = 0; i < d.g.length; i++) if (!d.g[i].pad) { okCiz(c, GG[i].x, GG[i].y - GG[i].r - 64, t); break; } }
          else if (cf.tur === 'tel' && !d.tel.dokundu && t > 0.6) { var tk = tepsiSahne(O, 'tdugme'); if (tk) okCiz(c, tk.x, tk.y - 105, t); }
        }
        halkaCiz(d, c);
        if (d.dev) { var dv = d.dev, dp = dv.t / 2.4; c.strokeStyle = 'rgba(107,127,215,' + (0.5 * (1 - dp)).toFixed(3) + ')'; c.lineWidth = 30 * (1 - dp) + 4; c.beginPath(); c.arc(dv.x, dv.y, 30 + dp * 760, 0, TAU); c.stroke(); }
        // tokmak + ayıcık
        var bt = d.faz === 'kazandi' || d.faz === 'hop';
        if (hasTool) {
          kafa = kafaYer(d);
          if (d.faz === 'kazandi') { tokmakCiz(c, BX - 300, GY - 30, BX - 200, GY - 12, 0); }
          else { el = { x: kafa.x + KAF.x, y: kafa.y + KAF.y }; tokmakCiz(c, el.x, el.y, kafa.x, kafa.y, kafa.sq); }
        } else if (cf.tur === 'tel' && d.run && d.faz === 'calis') { kafa = kafaYer(d); el = { x: kafa.x, y: kafa.y }; }
        var bakis = -1, bg = 0.3;
        ayi(c, BX, GY, BS, { t: t, mood: d.mood, hop: d.hopT, agiz: d.agiz, el: el, gx: bakis, gy: bg, sag: d.sagV });
        ucanCiz(d, c);
        seyirciCiz(d, c, t);
        kuslarCiz(d, c, t);
        balonCiz(c, d, O, t);
        if (d.el) {
          c.save(); c.shadowColor = 'rgba(0,0,0,0.25)'; c.shadowBlur = 14; c.shadowOffsetY = 9;
          parcaCiz(c, d.el.tip, d.el.x, d.el.y - 8, d.el.tip === 'kece' ? 1.7 : 1, 0, t); c.restore();
        }
      } catch (e) { hata('ciz', e); }
    },

    dokun: function (d, tur, x, y, O) {
      try {
        var cf = d.cfg, i, q;
        if (tur === 'bas') {
          if (d.faz !== 'kur' || d.otoOn) return;
          // balon
          var rx = balonRx(Math.max(1, d.hedefNota.length));
          if (Math.abs(x - BAL.x) < rx && Math.abs(y - BAL.y) < 112) { if (d.hedefNota.length) ornekBasla(d, O); else { d.bub.tap = d.t; ses(O, 'tik', 0.4); } return; }
          // ayıcık
          if (Math.abs(x - BX) < 115 && y > GY - 420 && y < GY + 20) { d.hopT = 0.001; ses(O, 'ayi', 0.6); ef(O, 'kalp', BX - 10, GY - 440, {}); return; }
          if (cf.tur === 'cubuk' || cf.tur === 'davul') {
            i = slotAltinda(d, x, y); if (i < 0) return;
            var s = d.slots[i];
            if (s.kilit) { vur(d, O, i, 0.85); return; }
            d.el = { tip: s.tip, x: x, y: y, kaynak: i, moved: 0, x0: x, y0: y }; s.tip = null; ses(O, 'al', 0.5); hazirGuncelle(d, O);
          } else if (cf.tur === 'gong') {
            for (i = 0; i < d.g.length; i++) { q = d.g[i]; if (q.pad && Math.hypot(x - q.x, y - q.y) < q.r * 0.8) { q.pad = false; d.el = { tip: 'kece', x: x, y: y, kaynak: i, moved: 0, x0: x, y0: y }; ses(O, 'al', 0.5); return; } }
            for (i = 0; i < d.g.length; i++) { q = d.g[i]; if (Math.hypot(x - q.x, y - q.y) < q.r + 24) { gVur(d, O, q); return; } }
          } else if (cf.tur === 'tel') {
            if (Math.hypot(x - PEG.x, y - PEG.y) < 80) { telTik(d, O); return; }
            if (x > TEL.xa - 30 && x < TEL.xb + 30 && y > TEL.y0 - 60 && y < TEL.y0 + 110) { telVur(d, O, 0.85); ruh(d, 'bekle', 0); }
          }
        } else if (tur === 'surukle') {
          if (d.el) { d.el.moved = Math.hypot(x - d.el.x0, y - d.el.y0); d.el.x = x; d.el.y = y; }
        } else if (tur === 'birak') {
          if (!d.el) return;
          var e2 = d.el; d.el = null;
          if (d.faz !== 'kur') { try { O.tepsiArtir(e2.tip); } catch (e) {} return; }
          if (cf.tur === 'cubuk' || cf.tur === 'davul') {
            var yi = yuvaBul(d, x, y);
            if (e2.kaynak != null && e2.moved < 28) { koy(d, O, e2.kaynak, e2.tip, true); return; }
            if (yi != null) koy(d, O, yi, e2.tip, e2.kaynak != null);
            else { try { O.tepsiArtir(e2.tip); } catch (e) {} ses(O, 'tik', 0.4); hazirGuncelle(d, O); }
          } else if (cf.tur === 'gong') {
            var gi = gHedef(d, x, y);
            if (gi >= 0) padKoy(d, O, gi);
            else { try { O.tepsiArtir('kece'); } catch (e) {} ses(O, 'tik', 0.4); }
          }
        }
      } catch (e) { hata('dokun', e); }
    },

    tepsidenAl: function (d, tip, x, y, O) {
      try {
        if (d.cfg.tur === 'tel') {   // tepsideki kart/düğme: sürüklenmez, dokununca çalışır (eşya almaz)
          if (d.faz === 'kur' && !d.otoOn) { if (tip === 'tdugme') telTik(d, O); else telSec(d, O, +tip.charAt(2)); }
          return;
        }
        if (d.faz !== 'kur' || d.otoOn) { try { O.tepsiArtir(tip); } catch (e) {} return; }
        d.el = { tip: tip, x: x, y: y, kaynak: null, moved: 99, x0: x, y0: y };
        try { O.tepsiAzalt(tip); } catch (e) {}
        ses(O, 'al', 0.6);
      } catch (e) { hata('tepsidenAl', e); }
    },

    calistir: function (d, O) { calistir(d, O); },

    sifirla: function (d, O) {
      try {
        var cf = d.cfg, i, s;
        d.run = null; d.faz = 'kur'; d.el = null; d.mood = 'bekle'; d.moodT = 0; d.bub.dur = []; d.bub.durT = []; d.demo = null; d.otoOn = false;
        for (i = 0; i < d.slots.length; i++) { s = d.slots[i]; if (!s.kilit && s.tip && s.tip !== cf.hedef[i]) { try { O.tepsiArtir(s.tip); } catch (e) {} s.tip = null; } }
        hazirGuncelle(d, O); ipucuKos(d, O);
      } catch (e) { hata('sifirla', e); }
    },

    oto: function (d, O) {
      try {
        var cf = d.cfg, i, s;
        if (d.faz !== 'kur') return;
        if (cf.tur === 'cubuk' || cf.tur === 'davul') {
          for (i = 0; i < d.slots.length; i++) {
            s = d.slots[i]; if (s.kilit) continue;
            if (s.tip && s.tip !== cf.hedef[i]) { try { O.tepsiArtir(s.tip); } catch (e) {} s.tip = null; }
            if (!s.tip) { try { O.tepsiAzalt(cf.hedef[i]); } catch (e) {} koy(d, O, i, cf.hedef[i], false); }
          }
          O.calistirBas();
        } else if (cf.tur === 'gong') {
          for (i = 0; i < d.g.length; i++) if (!d.g[i].pad) { try { O.tepsiAzalt('kece'); } catch (e) {} padKoy(d, O, i); }
        } else { d.otoOn = true; d.otoW = 0.5; }
      } catch (e) { hata('oto', e); }
    },

    ipucu: function (d, O) { try { ipucuVer(d, O); } catch (e) { hata('ipucu', e); } },

    temizle: function (d, O) { GECE = 0; }
  };

  /* ------------------------------------------------------------ yardımcılar (ada dışı) */
  function gHedef(d, x, y) {   // keçeye en yakın, keçesiz çalgı
    var best = -1, bd = 1e9, i, dd;
    for (i = 0; i < d.g.length; i++) { if (d.g[i].pad) continue; dd = Math.hypot(x - GG[i].x, y - GG[i].y); if (dd < 330 && dd < bd) { bd = dd; best = i; } }
    return best;
  }
  function padKoy(d, O, i) {
    var q = d.g[i], vk = vVer(q, d.t);
    q.pad = true; q.padT = d.t; setV(q, vk, 0.09, d.t);
    if (q.ad === 'gong') gongSus();
    ses(O, 'yapis', 0.5); ef(O, 'pirilti', q.x, q.y, { adet: 6 });
    ruh(d, 'bekle', 0); d.hopT = 0.001;
  }
  function telTik(d, O) {
    var T = d.tel; T.notch = (T.notch + 1) % 3; T.dokundu = true;
    telVur(d, O, 0.85); ses(O, 'tik', 0.45); ef(O, 'pirilti', PEG.x, PEG.y - 10, { adet: 5 });
    ruh(d, 'dusun', 1.0); hazirGuncelle(d, O);
  }
  function telSec(d, O, i) {   // gerginlik kartına dokunuldu: tel o gerginliğe gelir
    var T = d.tel; T.notch = i; T.dokundu = true;
    telVur(d, O, 0.85); ses(O, 'tik', 0.45); ef(O, 'pirilti', PEG.x, PEG.y - 10, { adet: 5 });
    ruh(d, 'dusun', 1.0); hazirGuncelle(d, O);
  }
  function bIkon(c, r, n) {
    try {
      c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
      var s = r / 200, i;
      if (n === 1) { c.scale(s * 1.15, s * 1.15); cubukCiz(c, -52, 0, PARCA.ks_u, 0, 0); cubukCiz(c, 56, 52, PARCA.ks_k, 0, 0); }
      else if (n === 2) { c.scale(s * 1.15, s * 1.15); davulCiz(c, -56, 96, PARCA.dv_b, 0, 0, 0); davulCiz(c, 96, 96, PARCA.dv_k, 0, 0, 0); }
      else if (n === 3) { c.scale(s * 1.7, s * 1.7); gongCiz(c, { x: -12, y: 22, r: 80, v: 0 }, 0, -100); ayCiz(c, 54, -54, 0.9); yildizCiz(c, 78, 38, 11, '#ffe27a'); }
      else if (n === 4) {
        c.scale(s * 1.45, s * 1.45); c.translate(0, 14); yuv(c, -100, 20, 200, 52, 24); c.fillStyle = '#8fd3f4'; c.fill(); c.lineWidth = 6; c.strokeStyle = KON; c.stroke();
        c.strokeStyle = KON; c.lineWidth = 15; c.beginPath(); c.moveTo(-70, 0); c.quadraticCurveTo(0, 30, 70, 0); c.stroke(); c.strokeStyle = '#ff6f8f'; c.lineWidth = 8; c.stroke();
        c.fillStyle = '#ff8a7a'; c.beginPath(); c.arc(86, 46, 26, 0, TAU); c.fill(); c.lineWidth = 6; c.strokeStyle = KON; c.stroke();
        notaCiz(c, -14, -34, 1.5, '#6b7fd7', 0, 1);
      } else { c.scale(s * 2.0, s * 2.0); notaCiz(c, -46, 28, 1.5, '#6b7fd7', 0, 1); notaCiz(c, 12, 0, 1.15, '#ff8a7a', 0.1, 1); notaCiz(c, 58, 34, 0.9, '#7fd8b4', 0, 1); yildizCiz(c, 60, -52, 16, '#ffd45c'); yildizCiz(c, -58, -48, 12, '#ffd45c'); }
      c.restore();
    } catch (e) { hata('bIkon', e); }
  }
  global.ADA_MUZIK = ADA;
  global.ADALAR.push(ADA);
})(window);
