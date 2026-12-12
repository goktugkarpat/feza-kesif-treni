/* Feza'nın Keşif Treni — GÖL ADASI (sira 1): yüzer mi, batar mı?  Sözleşme: SPEC.md §3 (ada ajanı: ada_gol)
   Bölümler: 1) eşyaları suya bırak, yüzer/batar gör · 2) yüzenleri kayığa topla · 3) kayıkla ördek yavrularını karşıya taşı (3. yavru kayığı batırır)
             4) göl dibindeki sandığa mantar/balon bağla, yukarı çıkar · 5) tahta/şişe ile sal yap, kurbağayı karşıya taşı.
   Su kuvveti motorda (O.suAlani): gövde.yogunluk < 1 → yüzer. Gövde yoğunluğu her adımda okunur; kayık/sandık/sal "bileşik yoğunluk" ile değişir. */
(function (global) {
  'use strict';
  var TAU = Math.PI * 2;
  var SU = 560, KARA_X = 430, KARA_Y = 510, DIP = 940, SAG_X = 1380, SAG_Y = 520;
  var MOM_X = 1535;   // bölüm 3: anne ördeğin yeri (sağ kıyı SAG_X'ten başlar; yavrular onun solunda sıralanır)
  var KONTUR = '#2b4a6b';
  var seviye = 1;

  function hata(k, e) { try { global.MF && MF.hata('ada_gol ' + k, e); } catch (x) {} }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rnd(s) { return MF.rnd(s); }
  function dalga(x, t) { return SU + 2.2 * Math.sin(x * 0.011 + t * 0.8) + 1.6 * Math.sin(x * 0.027 - t * 0.55); }
  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function daire(c, x, y, r, renk) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = renk; c.fill(); }
  function elips(c, x, y, rx, ry, renk, a) { c.beginPath(); c.ellipse(x, y, rx, ry, a || 0, 0, TAU); c.fillStyle = renk; c.fill(); }
  function ozet(b) { var w = b.bounds.max.x - b.bounds.min.x, h = b.bounds.max.y - b.bounds.min.y; return { w: w, h: h }; }

  // ---------- eşya yardımcıları ----------
  function tipVar(ad) { return !!(global.ESYA && ESYA.al && ESYA.al(ad)); }
  function yap(O, ad, x, y, opt) {
    var b = null;
    try { if (tipVar(ad)) b = ESYA.yap(O, ad, x, y, opt || {}); } catch (e) { hata('yap ' + ad, e); }
    if (!b) {    // yedek (ESYA yoksa): düz daire
      b = O.M.Bodies.circle(x, y, 30, { friction: 0.5, restitution: 0.1 });
      b.esya = null; b.yogunluk = 1; O.ekle(b);
    }
    b.gAd = ad;
    return b;
  }
  function eIkon(ctx, ad, r) { try { ESYA.ikon(ctx, ad, r); } catch (e) { hata('ikon', e); } }
  var silCache = {};
  function siluet(ad) {    // gri gölge resmi (kart için)
    if (silCache[ad]) return silCache[ad];
    var cv = document.createElement('canvas'); cv.width = 140; cv.height = 140;
    var g = cv.getContext('2d'); g.translate(70, 70); eIkon(g, ad, 40);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#b8cde6'; g.fillRect(0, 0, 140, 140);
    silCache[ad] = cv; return cv;
  }
  // Suda/elde dönen eşyanın taban gölgesi gövdeyle birlikte eğilmesin: dinamik gövdeler gölgesiz sprite ile çizilir
  var gsCache = {};
  function golSprite(ad, s) {
    var t = ESYA.al(ad); if (!t || !t.ciz || !t.boy) return null;
    var key = ad + '@' + Math.round(s * 20), o = gsCache[key]; if (o) return o;
    var daireMi = t.sekil === 'daire' || t.sekil === 'cokgen', bw = daireMi ? t.boy.r * 2 : t.boy.w, bh = daireMi ? t.boy.r * 2 : t.boy.h, pad = t.pad || [12, 12, 12, 12], sc = s * 3;
    while ((bw + pad[0] + pad[1]) * sc > 1400 || (bh + pad[2] + pad[3]) * sc > 1400) sc *= 0.8;
    var cv = document.createElement('canvas'); cv.width = Math.ceil((bw + pad[0] + pad[1]) * sc); cv.height = Math.ceil((bh + pad[2] + pad[3]) * sc);
    var g = cv.getContext('2d'); g.setTransform(sc, 0, 0, sc, (pad[0] + bw / 2) * sc, (pad[2] + bh / 2) * sc);
    t.ciz(g, s, 0);
    o = { cv: cv, ox: (pad[0] + bw / 2) * s, oy: (pad[2] + bh / 2) * s, k: sc / s }; gsCache[key] = o; return o;
  }
  function cizGovde(c, b) {
    if (b.ozelCiz) { b.ozelCiz(c, b); return; }
    if (b.esya && !b.isStatic && b.esya !== 'balon') {
      try {
        var sp = golSprite(b.esya, b.olcek || 1);
        if (sp) { c.save(); c.translate(b.position.x, b.position.y); c.rotate(b.angle); c.drawImage(sp.cv, -sp.ox, -sp.oy, sp.cv.width / sp.k, sp.cv.height / sp.k); c.restore(); return; }
      } catch (e) { hata('golSprite', e); }
    }
    if (b.esya) ESYA.ciz(c, b);
    else { var o = ozet(b); c.save(); c.translate(b.position.x, b.position.y); daire(c, 0, 0, o.w / 2, '#e8b04a'); c.restore(); }
  }

  // ---------- küçük çizimler ----------
  function ordekCiz(c, x, y, s, renk, t, bak) {   // sevimli ördek (anne); (x,y) ayak ortası
    c.save(); c.translate(x, y); c.scale(s * (bak || 1), s);
    var bob = Math.sin(t * 2) * 1.5;
    c.translate(0, bob);
    c.beginPath(); c.ellipse(0, -34, 44, 32, 0, 0, TAU); c.fillStyle = renk; c.fill(); c.lineWidth = 3; c.strokeStyle = KONTUR; c.stroke();
    c.beginPath(); c.arc(30, -70, 24, 0, TAU); c.fillStyle = renk; c.fill(); c.stroke();
    c.beginPath(); c.ellipse(-30, -44, 22, 14, -0.4, 0, TAU); c.fillStyle = 'rgba(0,0,0,.08)'; c.fill();
    c.beginPath(); c.ellipse(56, -66, 15, 8, 0, 0, TAU); c.fillStyle = '#ff9a2e'; c.fill(); c.stroke();
    daire(c, 36, -76, 4.2, '#22385a'); daire(c, 37.4, -77.4, 1.4, '#fff');
    c.restore();
  }
  function kalpCiz(c, x, y, r, a) {
    c.save(); c.globalAlpha = a; c.translate(x, y); c.beginPath();
    c.moveTo(0, r * 0.4); c.bezierCurveTo(-r * 1.2, -r * 0.4, -r * 0.5, -r * 1.2, 0, -r * 0.5); c.bezierCurveTo(r * 0.5, -r * 1.2, r * 1.2, -r * 0.4, 0, r * 0.4);
    c.fillStyle = '#ff6f8f'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#b13a5a'; c.stroke(); c.restore();
  }
  function balikCiz(c, x, y, yon, s, renk) {
    c.save(); c.translate(x, y); c.scale(yon * s, s);
    c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = KONTUR;
    c.beginPath(); c.moveTo(-26, 0); c.lineTo(-44, -12); c.lineTo(-40, 0); c.lineTo(-44, 12); c.closePath(); c.fillStyle = renk; c.fill(); c.stroke();
    c.beginPath(); c.ellipse(0, 0, 28, 15, 0, 0, TAU); c.fillStyle = renk; c.fill(); c.stroke();
    c.beginPath(); c.ellipse(4, 5, 16, 6, 0, 0, TAU); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill();
    daire(c, 14, -3, 3.4, '#fff'); daire(c, 15, -3, 1.8, '#222');
    c.restore();
  }
  function kurbagaCiz(c, x, y, s, t, ziplama) {   // (x,y) ayak ortası; sevimli yeşil kurbağa
    c.save(); c.translate(x, y); c.scale(s, s);
    var sq = ziplama ? 0.92 : 1 + Math.sin(t * 2.4) * 0.02;
    c.scale(1, sq);
    c.beginPath(); c.ellipse(0, -22, 30, 22, 0, 0, TAU); c.fillStyle = '#6cc04a'; c.fill(); c.lineWidth = 3; c.strokeStyle = KONTUR; c.stroke();
    c.beginPath(); c.ellipse(0, -14, 19, 12, 0, 0, TAU); c.fillStyle = '#e8f6b8'; c.fill();
    [-1, 1].forEach(function (k) {
      daire(c, k * 15, -42, 11, '#6cc04a'); c.lineWidth = 3; c.strokeStyle = KONTUR; c.beginPath(); c.arc(k * 15, -42, 11, 0, TAU); c.stroke();
      daire(c, k * 15, -43, 7, '#fff'); daire(c, k * 15 + k, -43, 4, '#22385a');
      c.beginPath(); c.ellipse(k * 28, -3, 11, 6, 0, 0, TAU); c.fillStyle = '#5aaa3c'; c.fill(); c.stroke();
    });
    c.beginPath(); c.arc(0, -24, 11, 0.15 * Math.PI, 0.85 * Math.PI); c.lineWidth = 2.6; c.strokeStyle = KONTUR; c.stroke();
    daire(c, -18, -24, 4, 'rgba(255,120,140,.45)'); daire(c, 18, -24, 4, 'rgba(255,120,140,.45)');
    c.restore();
  }
  function tahtaCiz(c, x, y, w, h, a) {   // sal tahtası: sarı oyuncak plak
    c.save(); c.translate(x, y); c.rotate(a || 0);
    c.beginPath(); rr(c, -w / 2, -h / 2, w, h, h * 0.4); c.fillStyle = '#ffd45c'; c.fill();
    c.save(); c.clip();
    var g = c.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, 'rgba(255,255,255,.45)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(230,150,40,.35)');
    c.fillStyle = g; c.fillRect(-w / 2, -h / 2, w, h);
    c.restore();
    c.beginPath(); rr(c, -w / 2, -h / 2, w, h, h * 0.4); c.lineWidth = 3.5; c.strokeStyle = KONTUR; c.stroke();
    c.beginPath(); rr(c, -w / 2 + h * 0.45, -h * 0.34, w * 0.4, h * 0.2, h * 0.1); c.fillStyle = 'rgba(255,255,255,.8)'; c.fill();
    daire(c, -w / 2 + h * 0.5, 0, 3, '#ff8a7a'); daire(c, w / 2 - h * 0.5, 0, 3, '#ff8a7a');
    c.restore();
  }
  function tahtaIkon(c, r) { tahtaCiz(c, 0, 0, r * 1.9, r * 0.8, -0.25); }
  function kayikCiz(c, x, y, w, t, opt) {   // (x,y) gövde merkezi (üst kenar y-25, su çizgisi gövdenin ortasına yakın)
    opt = opt || {};
    var hw = w / 2;
    c.save(); c.translate(x, y + Math.sin(t * 1.3 + x * 0.01) * 0.8);
    c.beginPath(); c.moveTo(-hw - 16, -34); c.lineTo(hw + 16, -34);
    c.bezierCurveTo(hw + 6, 8, hw - 36, 34, hw - 76, 34); c.lineTo(-hw + 76, 34); c.bezierCurveTo(-hw + 36, 34, -hw - 6, 8, -hw - 16, -34); c.closePath();
    c.fillStyle = opt.renk || '#ff8a7a'; c.fill();
    c.save(); c.clip();
    var g = c.createLinearGradient(0, -34, 0, 34); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(.4, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(80,30,5,.32)');
    c.fillStyle = g; c.fillRect(-hw - 20, -36, w + 40, 72);
    c.fillStyle = opt.serit || '#fff7e6'; c.fillRect(-hw - 20, -22, w + 40, 13);
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-hw * 0.45, 8, hw * 0.35, 6, 0, 0, TAU); c.fill();
    c.restore();
    c.lineWidth = 3.8; c.strokeStyle = KONTUR; c.stroke();
    c.beginPath(); rr(c, -hw - 16, -40, w + 32, 12, 6); c.fillStyle = '#ffd45c'; c.fill(); c.lineWidth = 3; c.stroke();
    if (opt.yer) {    // ördek yeri işareti (yan tarafta iki küçük ördek resmi)
      [-hw * 0.6, hw * 0.6].forEach(function (sx) {
        c.save(); c.translate(sx, 6); c.globalAlpha = 0.95;
        daire(c, 0, 4, 12, '#fff3b0'); daire(c, 8, -8, 8, '#fff3b0'); elips(c, 17, -6, 6, 3, '#ff9a2e');
        daire(c, 11, -10, 1.8, '#2b4a6b');
        c.beginPath(); c.arc(0, 4, 12, 0, TAU); c.lineWidth = 2; c.strokeStyle = KONTUR; c.stroke();
        c.restore();
      });
    }
    c.restore();
  }
  function rr0(c, x, y, w, h) { c.beginPath(); rr(c, x, y, w, h, h / 2); c.fillStyle = 'rgba(255,255,255,.7)'; c.fill(); }
  function ok(c, x, y, yukari, renk) {   // yuvarlak rozet + ok
    c.save(); c.translate(x, y);
    daire(c, 0, 0, 22, renk); c.lineWidth = 3; c.strokeStyle = '#fff'; c.beginPath(); c.arc(0, 0, 22, 0, TAU); c.stroke();
    c.strokeStyle = '#fff'; c.lineWidth = 6; c.lineCap = 'round'; c.lineJoin = 'round';
    var k = yukari ? -1 : 1;
    c.beginPath(); c.moveTo(0, -11 * k); c.lineTo(0, 10 * k); c.moveTo(-9, 1 * k); c.lineTo(0, 11 * k); c.lineTo(9, 1 * k); c.stroke();
    c.restore();
  }

  // ---------- ARKA PLAN (önbellekli) ----------
  var bg = { cv: null, key: '' };
  function kamis(g, x, y, h, rg) {   // saz: gövde + kahverengi başak
    g.strokeStyle = '#4fc08d'; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + rg * 8, y - h * 0.5, x + rg * 14, y - h); g.stroke();
    g.beginPath(); g.moveTo(x + rg * 14, y - h + 4); g.lineTo(x + rg * 14.5, y - h - 36); g.lineWidth = 15; g.strokeStyle = '#2b4a6b'; g.lineCap = 'round'; g.stroke(); g.lineWidth = 9; g.strokeStyle = '#ff8a9a'; g.stroke();
    
  }
  function nilufer(g, x, y, r, cicek) {
    g.beginPath(); g.ellipse(x, y, r, r * 0.22, 0, 0.12 * Math.PI, 1.88 * Math.PI + 0.0); g.lineTo(x, y); g.closePath();
    g.fillStyle = '#7fd8b4'; g.fill(); g.lineWidth = 3; g.strokeStyle = KONTUR; g.stroke();
    g.beginPath(); g.ellipse(x - r * 0.2, y - 1, r * 0.4, r * 0.07, 0, 0, TAU); g.fillStyle = 'rgba(255,255,255,.25)'; g.fill();
    if (cicek) {
      for (var i = -2; i <= 2; i++) { g.beginPath(); g.ellipse(x + r * 0.2 + i * 6, y - 10 - (2 - Math.abs(i)) * 2, 5, 11, i * 0.35, 0, TAU); g.fillStyle = '#ffc2dc'; g.fill(); g.lineWidth = 2.4; g.strokeStyle = KONTUR; g.stroke(); }
      daire(g, x + r * 0.2, y - 8, 4.4, '#ffdf5e');
    }
  }
  function agac(g, x, y, s) {   // tombul oyuncak ağaç: pastel gövde, nane taç, beyaz parlama
    g.fillStyle = '#f2b59a'; g.beginPath(); rr(g, x - 16 * s, y - 120 * s, 32 * s, 124 * s, 14 * s); g.fill(); g.lineWidth = 3.5; g.strokeStyle = KONTUR; g.stroke();
    var T = [[0, -190, 78], [-56, -150, 58], [56, -150, 60]];
    T.forEach(function (k) { g.beginPath(); g.arc(x + k[0] * s, y + k[1] * s, k[2] * s, 0, TAU); g.lineWidth = 3.5; g.strokeStyle = KONTUR; g.stroke(); });
    T.concat([[0, -140, 64]]).forEach(function (k) { daire(g, x + k[0] * s, y + k[1] * s, k[2] * s - 1, '#6fdca6'); });
    T.forEach(function (k) { g.beginPath(); g.arc(x + k[0] * s, y + k[1] * s, k[2] * s, 0.15 * Math.PI, 0.85 * Math.PI); g.lineWidth = 7; g.strokeStyle = 'rgba(40,150,110,.35)'; g.stroke(); });
    elips(g, x - 26 * s, y - 214 * s, 28 * s, 15 * s, 'rgba(255,255,255,.7)', -0.5);
    daire(g, x + 20 * s, y - 160 * s, 7 * s, '#ff8a7a'); daire(g, x - 40 * s, y - 130 * s, 6 * s, '#ffd45c'); daire(g, x + 52 * s, y - 120 * s, 6 * s, '#ffd45c');
  }
  // ---- ön plan: Feza'nın bastığı kıyı + toprak altı süsleri + göl dibi küçük detaylar ----
  function kabuk(g, x, y, r, renk) {   // yelpaze deniz kabuğu
    g.save(); g.translate(x, y); g.lineJoin = 'round';
    g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, Math.PI * 1.1, Math.PI * 1.9); g.closePath();
    g.fillStyle = renk; g.fill(); g.lineWidth = 3; g.strokeStyle = KONTUR; g.stroke();
    g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.7)';
    for (var i = 1; i < 4; i++) { var a = Math.PI * (1.1 + 0.2 * i); g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.92); g.stroke(); }
    g.beginPath(); rr(g, -r * 0.3, -3, r * 0.6, 8, 4); g.fillStyle = renk; g.fill(); g.lineWidth = 3; g.strokeStyle = KONTUR; g.stroke();
    g.restore();
  }
  function sarmal(g, x, y, r, renk) {   // sarmal deniz kabuğu
    g.save(); g.translate(x, y);
    daire(g, 0, 0, r, renk); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.lineWidth = 3; g.strokeStyle = KONTUR; g.stroke();
    g.beginPath(); for (var a = 0; a < 11; a += 0.3) { var q = r * 0.1 + a * r * 0.075; var px = Math.cos(a) * q, py = Math.sin(a) * q; if (a === 0) g.moveTo(px, py); else g.lineTo(px, py); }
    g.lineWidth = 2.6; g.strokeStyle = 'rgba(43,74,107,.7)'; g.lineCap = 'round'; g.stroke();
    elips(g, -r * 0.35, -r * 0.4, r * 0.3, r * 0.16, 'rgba(255,255,255,.7)', -0.6);
    g.restore();
  }
  function deniz(g, x, y, r, renk) {   // deniz yıldızı
    g.save(); g.translate(x, y); g.lineJoin = 'round'; g.beginPath();
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.5 : r; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
    g.closePath(); g.fillStyle = renk; g.fill(); g.lineWidth = 6; g.strokeStyle = renk; g.stroke(); g.lineWidth = 3; g.strokeStyle = KONTUR; g.stroke();
    daire(g, -r * 0.1, -r * 0.2, r * 0.12, 'rgba(255,255,255,.75)'); g.restore();
  }
  function minik(g, x, y, r, renk) { elips(g, x, y, r, r * 0.7, renk); g.beginPath(); g.ellipse(x, y, r, r * 0.7, 0, 0, TAU); g.lineWidth = 2.6; g.strokeStyle = KONTUR; g.stroke(); elips(g, x - r * 0.3, y - r * 0.25, r * 0.35, r * 0.2, 'rgba(255,255,255,.65)', -0.4); }
  function mucev(g, x, y, r, renk) {   // pastel mücevher
    g.save(); g.translate(x, y); g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, -r); g.lineTo(r, -r * 0.2); g.lineTo(0, r); g.lineTo(-r, -r * 0.2); g.closePath();
    g.fillStyle = renk; g.fill(); g.lineWidth = 3; g.strokeStyle = KONTUR; g.stroke();
    g.beginPath(); g.moveTo(-r, -r * 0.2); g.lineTo(r, -r * 0.2); g.moveTo(0, -r); g.lineTo(-r * 0.3, -r * 0.2); g.lineTo(0, r); g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.7)'; g.stroke(); g.restore();
  }
  function cicekFg(g, x, y, h, renk) {
    g.strokeStyle = '#2b9a6a'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 4, y - h * 0.5, x, y - h); g.stroke();
    elips(g, x + 9, y - h * 0.45, 10, 5, '#5fd49b', -0.5);
    for (var i = 0; i < 5; i++) { var a = i * TAU / 5; daire(g, x + Math.cos(a) * 9, y - h + Math.sin(a) * 9, 7, renk); }
    for (i = 0; i < 5; i++) { a = i * TAU / 5; g.beginPath(); g.arc(x + Math.cos(a) * 9, y - h + Math.sin(a) * 9, 7, 0, TAU); g.lineWidth = 2; g.strokeStyle = KONTUR; g.stroke(); }
    daire(g, x, y - h, 6, '#ffd45c'); g.beginPath(); g.arc(x, y - h, 6, 0, TAU); g.lineWidth = 2; g.strokeStyle = KONTUR; g.stroke();
  }
  var FG = 962;
  function onPlan(g, xl, xr, yb, sag) {
    var R, x, y, i;
    // göl dibi: kabuk, yıldız, çakıl, nilüfer kökleri (oyun alanının altında, soluk)
    [[560, 12], [700, 8], [980, 14], [1190, 9], [1450, 12]].forEach(function (k, j) { minik(g, k[0], DIP + 8, k[1], ['#e8d6ff', '#ffe0ec', '#d4f0fc', '#fff3c0', '#e8d6ff'][j]); });
    kabuk(g, 880, DIP + 14, 17, '#ffc2dc'); kabuk(g, 1240, DIP + 14, 15, '#b9a6ff'); kabuk(g, 620, DIP + 12, 13, '#ffe9a0');
    deniz(g, 1060, DIP + 12, 17, '#ff9a8a'); deniz(g, 790, DIP + 14, 12, '#ffd45c');
    sarmal(g, 1330, DIP + 12, 13, '#fff3c0');
    g.save(); g.globalAlpha = 0.55; g.lineCap = 'round';
    (sag ? [[520, 46], [575, 30]] : [[520, 46], [575, 30], [1560, 52], [1490, 30]]).forEach(function (k) {
      for (var j = -2; j <= 2; j++) { g.strokeStyle = '#3fc88a'; g.lineWidth = 5; g.beginPath(); g.moveTo(k[0] + j * 6, SU + 8); g.quadraticCurveTo(k[0] + j * 12, SU + 70, k[0] + j * 10 + Math.sin(k[0] + j) * 8, SU + 120 + (j % 2 ? 14 : 0)); g.stroke(); }
    });
    g.restore();
    // ön kıyı: çimenli şerit (Feza'nın bastığı yer) + altında katmanlı toprak
    function top(x) { return FG + 5 * Math.sin(x * 0.012) + 3 * Math.sin(x * 0.031 + 1.3); }
    // katmanlar: yumuşak kum -> çakıllı kum -> mavi-mor taş yatağı (düz şeftali yok)
    var kB1 = FG + 120, kB2 = FG + 250;
    function dalgaY(xx, ky, j) { return ky + 9 * Math.sin(xx * 0.009 + j * 2) + 5 * Math.sin(xx * 0.023 + j); }
    var tg = g.createLinearGradient(0, FG, 0, kB1 + 20); tg.addColorStop(0, '#fff0d2'); tg.addColorStop(1, '#fde2b8');
    g.beginPath(); g.moveTo(xl, yb); for (x = xl; x <= xr; x += 20) g.lineTo(x, top(x)); g.lineTo(xr, yb); g.closePath(); g.fillStyle = tg; g.fill();
    [[kB1, 0, '#f4dcc2', '#ead2dc'], [kB2, 1, '#e3dcf0', '#cfd9ee']].forEach(function (L) {
      var lg = g.createLinearGradient(0, L[0], 0, yb); lg.addColorStop(0, L[2]); lg.addColorStop(1, L[3]);
      g.beginPath(); g.moveTo(xl, yb); for (var xx = xl; xx <= xr; xx += 20) g.lineTo(xx, dalgaY(xx, L[0], L[1])); g.lineTo(xr, yb); g.closePath(); g.fillStyle = lg; g.fill();
      g.beginPath(); for (var x2 = xl; x2 <= xr; x2 += 20) { if (x2 === xl) g.moveTo(x2, dalgaY(x2, L[0], L[1])); else g.lineTo(x2, dalgaY(x2, L[0], L[1])); }
      g.lineWidth = 3.5; g.lineJoin = 'round'; g.strokeStyle = 'rgba(43,74,107,.45)'; g.stroke();
    });
    R = rnd(64);   // çakıllar
    var tasR = ['#cfe3f2', '#e6d9f7', '#fdeaa8', '#ffd2e2', '#c9efe0', '#f3f0ea'];
    for (i = 0; i < 70; i++) {
      x = xl + R() * (xr - xl); y = kB1 + 24 + R() * (yb - kB1 - 40);
      var rx0 = 9 + R() * 17; g.beginPath(); g.ellipse(x, y, rx0, rx0 * 0.62, R() * 0.6 - 0.3, 0, TAU); g.fillStyle = tasR[i % 6]; g.fill(); g.lineWidth = 2.6; g.strokeStyle = 'rgba(43,74,107,.55)'; g.stroke();
      elips(g, x - rx0 * 0.3, y - rx0 * 0.25, rx0 * 0.35, rx0 * 0.17, 'rgba(255,255,255,.8)', -0.3);
    }
    for (i = 0; i < 60; i++) { x = xl + R() * (xr - xl); y = FG + 50 + R() * 70; daire(g, x, y, 2 + R() * 2.2, 'rgba(235,190,140,.7)'); }
    g.beginPath(); for (x = xl; x <= xr; x += 20) { if (x === xl) g.moveTo(x, top(x)); else g.lineTo(x, top(x)); } g.lineWidth = 3.5; g.lineJoin = 'round'; g.strokeStyle = KONTUR; g.stroke();
    // çimen bandı
    g.beginPath(); g.moveTo(xl, top(xl) - 1); for (x = xl; x <= xr; x += 20) g.lineTo(x, top(x) - 1);
    for (x = xr; x >= xl; x -= 20) g.lineTo(x, top(x) + 34 + 6 * Math.sin(x * 0.05));
    g.closePath(); g.fillStyle = '#7fd8b4'; g.fill();
    g.beginPath(); for (x = xl; x <= xr; x += 20) { if (x === xl) g.moveTo(x, top(x) + 6); else g.lineTo(x, top(x) + 6); } g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,.55)'; g.stroke();
    g.beginPath(); for (x = xl; x <= xr; x += 20) { var q = top(x) + 34 + 6 * Math.sin(x * 0.05); if (x === xl) g.moveTo(x, q); else g.lineTo(x, q); } g.lineWidth = 3.5; g.strokeStyle = KONTUR; g.stroke();
    g.beginPath(); for (x = xl; x <= xr; x += 20) { if (x === xl) g.moveTo(x, top(x)); else g.lineTo(x, top(x)); } g.lineWidth = 3.5; g.strokeStyle = KONTUR; g.stroke();
    // çimen püskülleri + çiçekler
    R = rnd(61);
    for (x = xl + 10; x < xr; x += 26 + R() * 24) {
      g.strokeStyle = '#3fc88a'; g.lineWidth = 3.5; g.lineCap = 'round'; g.beginPath();
      g.moveTo(x, top(x)); g.lineTo(x - 5, top(x) - 16); g.moveTo(x + 6, top(x)); g.lineTo(x + 10, top(x) - 18); g.stroke();
    }
    R = rnd(62);
    var cr = ['#ff8aa8', '#ffd45c', '#ffffff', '#b9a6ff', '#ff9a8a'];
    for (x = xl + 30, i = 0; x < xr; x += 70 + R() * 90, i++) { if (x > 90 && x < 260) continue; cicekFg(g, x, top(x) + 2, 34 + R() * 22, cr[i % 5]); }
    // toprak katmanları (dalgalı çizgiler) + gömülü hazineler
    R = rnd(63);
    var renkler = ['#fff7e6', '#ffe9a0', '#ffc2dc', '#d4f0fc', '#e8d6ff'];
    for (i = 0; i < 46; i++) { x = xl + R() * (xr - xl); y = FG + 62 + R() * (yb - FG - 70); elips(g, x, y, 5 + R() * 9, 3 + R() * 5, 'rgba(255,255,255,.55)'); }
    var sx0 = xl + 40, adim = 150, n = 0;
    for (x = sx0; x < xr; x += adim, n++) {
      var jy = FG + 90 + (n % 3) * 60 + R() * 30, jx = x + R() * 40, tur = (n * 7 + 3) % 5;
      if (jy > yb - 30) jy = FG + 90;
      if (tur === 0) kabuk(g, jx, jy + 10, 22, ['#ffc2dc', '#ffe9a0', '#b9a6ff'][n % 3]);
      else if (tur === 1) sarmal(g, jx, jy, 20, '#fff3c0');
      else if (tur === 2) deniz(g, jx, jy, 22, '#ff9a8a');
      else if (tur === 3) mucev(g, jx, jy, 17, ['#b9a6ff', '#7fd8f4', '#ff9ac0'][n % 3]);
      else minik(g, jx, jy, 17, renkler[n % 5]);
    }
    // alt satır (tepsinin altında görünen kısım)
    for (x = xl + 100; x < xr; x += 190) { var yy2 = FG + 250 + R() * 100; if (yy2 > yb - 20) continue; minik(g, x, yy2, 20 + R() * 10, renkler[(x / 190 | 0) % 5]); }
    // kök çizgileri (çimenin altından sarkar)
    g.strokeStyle = 'rgba(120,150,170,.4)'; g.lineWidth = 4; g.lineCap = 'round';
    for (x = xl + 60; x < xr; x += 210) { var rx = x + R() * 50; g.beginPath(); g.moveTo(rx, FG + 36); g.bezierCurveTo(rx - 14, FG + 80, rx + 18, FG + 110, rx + 4, FG + 150); g.stroke(); }
  }
  function bgCiz(g, W, H, K, sag, tepsili, fz) {
    var xl = -K.ox / K.s - 60, xr = (W - K.ox) / K.s + 60, yt = -K.oy / K.s - 60, yb = (H - K.oy) / K.s + 60;
    g.setTransform(K.s, 0, 0, K.s, K.ox, K.oy);
    var gr = g.createLinearGradient(0, yt, 0, SU);
    gr.addColorStop(0, '#8fd3f4'); gr.addColorStop(0.7, '#d4f0fc'); gr.addColorStop(1, '#f2fbff');
    g.fillStyle = gr; g.fillRect(xl, yt, xr - xl, SU - yt + 4);
    // güneş
    var sg = g.createRadialGradient(1480, 130, 10, 1480, 130, 190);
    sg.addColorStop(0, 'rgba(255,250,200,.95)'); sg.addColorStop(0.3, 'rgba(255,240,170,.45)'); sg.addColorStop(1, 'rgba(255,240,170,0)');
    g.fillStyle = sg; g.fillRect(1480 - 190, 130 - 190, 380, 380);
    daire(g, 1480, 130, 54, '#ffd45c'); g.beginPath(); g.arc(1480, 130, 54, 0, TAU); g.lineWidth = 4; g.strokeStyle = KONTUR; g.stroke(); elips(g, 1464, 112, 16, 9, 'rgba(255,255,255,.8)', -0.6);
    // uzak tepeler ve karşı kıyı
    function tepe(off, amp, fr, ph, renk) {
      g.beginPath(); g.moveTo(xl, SU + 2);
      for (var x = xl; x <= xr; x += 24) g.lineTo(x, SU - off - amp * (Math.sin(x * fr + ph) + 0.5 * Math.sin(x * fr * 2.3 + ph * 2)));
      g.lineTo(xr, SU + 2); g.closePath(); g.fillStyle = renk; g.fill();
    }
    tepe(120, 36, 0.0042, 1.2, '#c9b8ff'); tepe(62, 26, 0.0061, 4.1, '#9be6c3');
    var R = rnd(77);
    for (var x = xl; x < xr; x += 46 + R() * 40) {      // minik ağaçlar
      var ty = SU - 40 - 24 * (Math.sin(x * 0.0061 + 4.1) + 0.5 * Math.sin(x * 0.014 + 8.2)) * 0.8 + R() * 6;
      daire(g, x, ty - 14, 15 + R() * 6, '#5fd49b'); g.fillStyle = '#f2b59a'; g.fillRect(x - 2.5, ty, 5, 10);
    }
    // küçük ev (karşı kıyıda)
    g.beginPath(); rr(g, 940, SU - 88, 66, 48, 12); g.fillStyle = '#fff7e6'; g.fill(); g.lineWidth = 3.5; g.strokeStyle = KONTUR; g.stroke();
    g.beginPath(); g.moveTo(928, SU - 84); g.lineTo(973, SU - 124); g.lineTo(1018, SU - 84); g.closePath(); g.fillStyle = '#ff8a7a'; g.fill(); g.lineJoin = 'round'; g.stroke();
    g.beginPath(); rr(g, 962, SU - 72, 20, 30, 8); g.fillStyle = '#b9a6ff'; g.fill(); g.stroke();
    g.beginPath(); rr(g, 946, SU - 78, 13, 13, 4); g.fillStyle = '#8fd3f4'; g.fill(); g.lineWidth = 2.5; g.stroke();
    // su
    var sw = g.createLinearGradient(0, SU, 0, yb);
    sw.addColorStop(0, '#9ff0f0'); sw.addColorStop(0.35, '#5cc8ec'); sw.addColorStop(1, '#3a95d6');
    g.fillStyle = sw; g.fillRect(xl, SU, xr - xl, yb - SU);
    g.save(); g.beginPath(); g.rect(xl, SU, xr - xl, yb - SU); g.clip();
    for (var i = 0; i < 9; i++) {         // ışık huzmeleri
      var bx = xl + (xr - xl) * (i / 9) + 60;
      g.beginPath(); g.moveTo(bx, SU); g.lineTo(bx + 70, SU); g.lineTo(bx - 90, DIP); g.lineTo(bx - 190, DIP); g.closePath(); g.fillStyle = 'rgba(255,255,255,.05)'; g.fill();
    }
    g.restore();
    // göl dibi: kum, çakıl, su bitkisi
    g.beginPath(); g.moveTo(xl, DIP + 4);
    for (var sx = xl; sx <= xr; sx += 30) g.lineTo(sx, DIP + 2 + 5 * Math.sin(sx * 0.02));
    g.lineTo(xr, yb); g.lineTo(xl, yb); g.closePath();
    var sd = g.createLinearGradient(0, DIP, 0, yb); sd.addColorStop(0, '#fff0c4'); sd.addColorStop(1, '#ffd9a0'); g.fillStyle = sd; g.fill();
    R = rnd(9);
    for (var p = 0; p < 40; p++) { elips(g, xl + R() * (xr - xl), DIP + 10 + R() * 40, 5 + R() * 8, 3 + R() * 4, 'rgba(255,255,255,.65)'); }
    [[520, 40], [650, 60], [1110, 50], [1290, 70], [760, 36]].forEach(function (k) {
      g.strokeStyle = '#3fc88a'; g.lineWidth = 9; g.lineCap = 'round';
      for (var j = -1; j <= 1; j++) { g.beginPath(); g.moveTo(k[0] + j * 10, DIP + 4); g.quadraticCurveTo(k[0] + j * 22 + 10, DIP - k[1] * 0.5, k[0] + j * 14, DIP - k[1] - j * 8); g.stroke(); }
    });
    // nilüferler (kıyıda, oyun alanını örtmeyecek yerlerde)
    nilufer(g, 520, SU + 3, 46, false); nilufer(g, 575, SU + 5, 30, true);
    if (!sag) { nilufer(g, 1560, SU + 3, 52, true); nilufer(g, 1490, SU + 6, 30, false); }
    nilufer(g, xl + 40, SU + 5, 40, false);
    // sol kara (krem oyuncak toprak) + oyuncak blok duvar + mercan iskele
    function toprak(x0, y0, x1) {
      var kg = g.createLinearGradient(0, y0, 0, yb); kg.addColorStop(0, '#fff0d2'); kg.addColorStop(0.35, '#fde6c4'); kg.addColorStop(1, '#f1dcea'); g.fillStyle = kg; g.fillRect(x0, y0, x1 - x0, yb - y0);
      var RR = rnd(31);
      for (var t = 0; t < 40; t++) { elips(g, x0 + RR() * (x1 - x0), y0 + 50 + RR() * 400, 7 + RR() * 9, 5 + RR() * 5, 'rgba(255,255,255,.55)'); }
    }
    function duvar(xs, say, ters) {
      var cols = ['#c9b8ff', '#ffc2dc', '#b6efd6', '#ffe9a0'];
      for (var rw = 0; rw < 17; rw++) for (var cl = 0; cl < say; cl++) {
        var bx = ters ? xs + cl * 44 - (rw % 2) * 22 - 2 : xs - 32 - cl * 44 + (rw % 2) * 22, by = (ters ? SAG_Y : KARA_Y) + 20 + rw * 26;
        if (by > DIP) break;
        g.beginPath(); rr(g, bx, by, 42, 24, 9); g.fillStyle = cols[(rw + cl * 2) % 4]; g.fill(); g.lineWidth = 3; g.strokeStyle = KONTUR; g.stroke();
        elips(g, bx + 12, by + 7, 8, 3, 'rgba(255,255,255,.7)');
      }
    }
    function cimen(x0, y0, x1) {
      g.fillStyle = '#7fd8b4'; g.fillRect(x0, y0 - 1, x1 - x0, 26);
      for (var gx = x0; gx < x1; gx += 22) daire(g, gx + 11, y0 + 25, 12, '#7fd8b4');
      g.strokeStyle = KONTUR; g.lineWidth = 3.5; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x0, y0 - 1); g.lineTo(x1, y0 - 1); g.stroke();
      g.fillStyle = '#a6efcf'; g.fillRect(x0, y0 + 3, x1 - x0, 5);
    }
    toprak(xl, KARA_Y, KARA_X);
    duvar(KARA_X, 3, false);
    cimen(xl, KARA_Y, KARA_X);
    R = rnd(33);
    for (var gt = xl + 6; gt < 250; gt += 34) { g.strokeStyle = '#3fc88a'; g.lineWidth = 3.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(gt, KARA_Y); g.lineTo(gt - 4, KARA_Y - 14); g.moveTo(gt + 5, KARA_Y); g.lineTo(gt + 8, KARA_Y - 16); g.stroke(); }
    // iskele (mercan oyuncak platform)
    g.beginPath(); rr(g, 250, KARA_Y - 3, KARA_X - 250 + 4, 24, 10); g.fillStyle = '#ff9a8a'; g.fill(); g.lineWidth = 3.5; g.strokeStyle = KONTUR; g.stroke();
    elips(g, 300, KARA_Y + 4, 40, 3.5, 'rgba(255,255,255,.7)');
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3;
    for (var pl = 290; pl < KARA_X; pl += 34) { g.beginPath(); g.moveTo(pl, KARA_Y + 2); g.lineTo(pl, KARA_Y + 17); g.stroke(); }
    g.beginPath(); rr(g, 402, KARA_Y + 18, 24, DIP - KARA_Y - 12, 11); g.fillStyle = '#ffd45c'; g.fill(); g.lineWidth = 3.5; g.stroke();   // direk
    g.beginPath(); rr(g, 400, KARA_Y - 34, 28, 36, 12); g.fillStyle = '#ffd45c'; g.fill(); g.stroke();
    g.beginPath(); g.ellipse(414, KARA_Y - 34, 14, 6, 0, 0, TAU); g.fillStyle = '#fff0a0'; g.fill(); g.stroke();
    // sol kenarda ağaç ve çiçekler
    agac(g, xl + 30, KARA_Y, 1.1);
    R = rnd(5);
    for (var fl = 0; fl < 7; fl++) { var fx = xl + 90 + R() * 300, fc = ['#ff8aa8', '#ffd45c', '#ffffff', '#b9a6ff'][fl % 4]; if (fx > 240 && fx < 420) continue;
      g.strokeStyle = '#2b9a6a'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(fx, KARA_Y); g.lineTo(fx, KARA_Y - 22); g.stroke(); daire(g, fx, KARA_Y - 27, 9, fc); g.beginPath(); g.arc(fx, KARA_Y - 27, 9, 0, TAU); g.lineWidth = 2.5; g.strokeStyle = KONTUR; g.stroke(); daire(g, fx, KARA_Y - 27, 3.5, '#ffd45c'); }
    // sağ taraf
    if (sag) {
      toprak(SAG_X, SAG_Y, xr); duvar(SAG_X, 2, true); cimen(SAG_X - 2, SAG_Y, xr);
      for (var rk = 0; rk < 4; rk++) kamis(g, SAG_X - 18 - rk * 14, SAG_Y + 4, 100 + rk * 18, -1);
      if (seviye !== 3) agac(g, SAG_X + 250, SAG_Y, 0.95);
    } else {
      for (var rs = 0; rs < 6; rs++) kamis(g, 1590 + rs * 22, SU + 8, 120 + (rs % 3) * 26, rs % 2 ? -1 : 1);
    }
    for (var rs2 = 0; rs2 < 4; rs2++) kamis(g, KARA_X + 18 + rs2 * 16, SU + 8, 100 + (rs2 % 3) * 22, 1);
    onPlan(g, xl, xr, yb, sag);
    uzanti(g, xl, xr, yt, yb, tepsili ? (H - 206 - K.oy) / K.s : 1e9, fz ? { x: (fz.x - K.ox) / K.s, y: (fz.y - K.oy) / K.s } : null);
    if (fz) fezaCimen(g, K, fz);
  }
  // dikey ekran: motor Feza'yı sol altta, tepsinin hemen üstüne koyar (oyun.js). Ayağının altına çimenli küçük bir kıyı ada çizilir:
  // Feza kumun ortasında asılı durmaz, kıyıda duruyormuş gibi görünür (yatayda gerek yok: orada zaten kıyıda).
  function fezaYeri(W, H) {
    if (!(H > W * 1.1)) return null;
    var tp = 0; try { tp = global.OYUN.kamera().tepsi || 0; } catch (e) {}
    var bf = Math.max(90, Math.min(H * 0.115, W * 0.2));
    return { x: Math.max(bf * 0.3 + 6, W * 0.045), y: H - tp - Math.max(4, H * 0.004), bf: bf };
  }
  function fezaCimen(g, K, fz) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    var w = fz.bf * 1.15, x0 = fz.x - w * 0.62, x1 = fz.x + w * 0.62, y0 = fz.y - 8, yb2 = g.canvas.height + 20, i;
    function yol() { g.beginPath(); g.moveTo(x0 - 40, yb2); g.lineTo(x0 - 40, y0 + 6); g.quadraticCurveTo(x0 - 20, y0 - 8, x0 + 12, y0 - 7); g.lineTo(x1 - 34, y0 - 7); g.bezierCurveTo(x1 + 8, y0 - 7, x1 + 30, y0 + 2, x1 + 34, y0 + 26); g.lineTo(x1 + 34, yb2); g.closePath(); }
    yol(); g.fillStyle = '#7fd8b4'; g.fill();
    g.save(); yol(); g.clip();
    g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(x0 - 40, y0 - 7, x1 - x0 + 80, 10);
    g.fillStyle = '#9be6c3'; g.fillRect(x0 - 40, y0 + 3, x1 - x0 + 80, 20);
    g.fillStyle = '#f6e4c4'; g.fillRect(x0 - 40, y0 + 36, x1 - x0 + 80, yb2);
    g.beginPath(); g.moveTo(x0 - 40, y0 + 36); for (i = 0; i <= 12; i++) g.lineTo(x0 - 40 + i * (x1 - x0 + 80) / 12, y0 + 36 + (i % 2 ? 8 : 0)); g.lineTo(x1 + 40, y0 + 20); g.lineTo(x0 - 40, y0 + 20); g.closePath(); g.fillStyle = '#7fd8b4'; g.fill();
    elips(g, x0 + 20, y0 + 70, 12, 6, 'rgba(255,255,255,.6)'); elips(g, x1 - 20, y0 + 96, 14, 7, 'rgba(255,255,255,.6)');
    g.restore();
    yol(); g.lineWidth = 3.5; g.lineJoin = 'round'; g.strokeStyle = KONTUR; g.stroke();
    g.strokeStyle = '#3fc88a'; g.lineWidth = 3.5; g.lineCap = 'round';
    for (i = 0; i < 5; i++) { var tx = x0 + 6 + i * (x1 - x0 - 12) / 4; g.beginPath(); g.moveTo(tx, y0 - 5); g.lineTo(tx - 4, y0 - 18); g.moveTo(tx + 5, y0 - 5); g.lineTo(tx + 9, y0 - 19); g.stroke(); }
    var fx = x1 - 4, fc = ['#ff8aa8', '#ffd45c'];
    for (i = 0; i < 2; i++) {
      var cx = fx + 2 - i * 20, cy = y0 - 4 - 22 - i * 6;
      g.strokeStyle = '#2b9a6a'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, y0 - 5); g.lineTo(cx, cy + 6); g.stroke();
      for (var q = 0; q < 5; q++) { var a = q * TAU / 5; daire(g, cx + Math.cos(a) * 6, cy + Math.sin(a) * 6, 4.6, fc[i]); }
      daire(g, cx, cy, 3.6, '#fff7e6');
    }
  }
  // dikey ekranda sahnenin altında/üstünde kalan boşluğu doldur (yatayda görünmez): derin kumda büyük deniz süsleri, gökte kuşlar
  function uzanti(g, xl, xr, yt, yb, tepsiUst, fz) {
    var R, x, y, i, k, renk = ['#ffc2dc', '#ffe9a0', '#b9a6ff', '#9be6c3', '#ffd2b8'];
    if (yb > 1040) {
      R = rnd(81); i = 0;
      for (y = 1090; y < yb - 30; y += 118, i++) {
        for (x = xl + 70 + (i % 2) * 95 + R() * 40; x < xr - 40; x += 215 + R() * 70) {
          var tur = (i * 3 + Math.floor(x / 215)) % 5, jy = y + R() * 26 - 13;
          if (jy + 46 > tepsiUst) continue;       // tepsinin kenarında yarım kırpılmasın
          if (fz && Math.abs(x - fz.x) < 150 && jy > fz.y - 260) continue;   // Feza'nın çimenliğinin çevresi sakin kalsın
          if (tur === 0) kabuk(g, x, jy + 16, 34 + R() * 8, renk[(i + Math.floor(x / 100)) % 5]);
          else if (tur === 1) sarmal(g, x, jy, 30 + R() * 6, '#fff3c0');
          else if (tur === 2) deniz(g, x, jy, 34 + R() * 6, ['#ff9a8a', '#ffd45c', '#ffb0c8'][(i + Math.floor(x / 100)) % 3]);
          else if (tur === 3) mucev(g, x, jy, 26 + R() * 6, ['#b9a6ff', '#7fd8f4', '#ff9ac0'][(i + Math.floor(x / 100)) % 3]);
          else cicekFg(g, x, jy + 24, 40 + R() * 20, ['#ff8aa8', '#ffd45c', '#ffffff', '#b9a6ff'][(i + Math.floor(x / 100)) % 4]);
        }
      }
    }
    if (yt < -60) {
      R = rnd(83);
      for (k = 0; k < 5; k++) {      // yüksek gökte minik kuş sürüleri (V biçimi, yumuşak)
        x = xl + 200 + R() * (xr - xl - 400); y = yt + 120 + R() * Math.max(10, -60 - yt - 160);
        g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = KONTUR; g.lineWidth = 5;
        for (var q = 0; q < 3; q++) { var bx = x + q * 62, by = y + (q % 2) * 26; g.beginPath(); g.moveTo(bx - 20, by + 4); g.quadraticCurveTo(bx - 8, by - 16, bx, by); g.quadraticCurveTo(bx + 8, by - 16, bx + 20, by + 4); g.stroke(); }
        g.restore();
      }
    }
  }
  function bulutCiz(c, x, y, s) {
    c.fillStyle = '#fff';
    [[0, 0, 36], [34, -12, 42], [76, 0, 34], [38, 10, 40]].forEach(function (k) { c.beginPath(); c.arc(x + k[0] * s, y + k[1] * s, k[2] * s, 0, TAU); c.fill(); });
    c.fillStyle = 'rgba(160,200,240,.35)'; c.beginPath(); c.ellipse(x + 38 * s, y + 38 * s, 62 * s, 10 * s, 0, 0, TAU); c.fill();
  }
  function arkaPlan(ctx, W, H, K, t) {
    try {
      var fz = fezaYeri(W, H);
      var key = [W, H, K.s.toFixed(4), Math.round(K.ox), Math.round(K.oy), seviye === 3 || seviye === 5 ? 1 : 0, seviye >= 4 ? 1 : 0, SAG_X, fz ? Math.round(fz.x) + ',' + Math.round(fz.y) : 0].join('|');
      if (!bg.cv || bg.key !== key) {
        var cv = bg.cv || document.createElement('canvas'); cv.width = W; cv.height = H;
        bgCiz(cv.getContext('2d'), W, H, K, seviye === 3 || seviye === 5, seviye >= 4, fz); bg.cv = cv; bg.key = key;
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(bg.cv, 0, 0);
      ctx.save(); ctx.setTransform(K.s, 0, 0, K.s, K.ox, K.oy);
      var span = 2600, x0 = -K.ox / K.s - 300;
      [[0, 70, 1.1, 9], [800, 150, 0.8, 6], [1500, 40, 0.9, 7.5], [400, -130, 1.0, 5], [1300, -250, 1.2, 8], [900, -380, 0.9, 6.5], [100, -300, 0.8, 7]].forEach(function (b) {
        var bx = ((b[0] + t * b[3]) % span) + x0; bulutCiz(ctx, bx, b[1], b[2]);
      });
      ctx.restore();
    } catch (e) { hata('arkaPlan', e); }
  }

  // ---------- ortak dünya ----------
  function statik(O, x, y, w, h) {
    var b = O.M.Bodies.rectangle(x, y, w, h, { isStatic: true, friction: 0.9, frictionStatic: 1, restitution: 0 });
    b.tutulamaz = true; O.ekle(b); return b;
  }
  function dunyaKur(O, sag) {
    statik(O, 800, DIP + 40, 2600, 80);                   // göl dibi
    statik(O, KARA_X - 400, KARA_Y + 300, 800, 600);      // sol kara (üst y=510)
    statik(O, -30, 500, 60, 2000);                        // sol duvar
    var sagUc = sag ? SAG_X : 1600;
    if (sag) statik(O, SAG_X + 400, SAG_Y + 300, 800, 600);   // sağ kara (üst y=520)
    statik(O, 1630, 500, 60, 2000);                       // sağ duvar
    return O.suAlani({ x: KARA_X, y: SU, w: sagUc - KARA_X, h: DIP - SU, yogunluk: 1, direnc: 0.04 });
  }
  function govdeBul(d, x, y) {
    var M = d.O.M, L = d.cisimler.filter(function (b) { return !b.pasif; }), i, b;
    L.sort(function (a, c) { return a.area - c.area; });
    for (i = 0; i < L.length; i++) { b = L[i]; if (b.bounds.min.x - 6 < x && x < b.bounds.max.x + 6 && b.bounds.min.y - 6 < y && y < b.bounds.max.y + 6 && M.Vertices.contains(b.vertices, { x: x, y: y })) return b; }
    var en = null, ed = 1e9;
    for (i = 0; i < L.length; i++) {
      b = L[i]; var dx = x - b.position.x, dy = y - b.position.y, o = ozet(b);
      var dd = Math.sqrt(dx * dx + dy * dy) - Math.max(o.w, o.h) / 2;
      if (dd < 34 && dd < ed) { ed = dd; en = b; }
    }
    return en;
  }
  function dinamik(O, b) {   // statik gövdeyi serbest bırak (eylemsizlik NaN kalmasın)
    O.M.Body.setStatic(b, false);
    if (b.ordekNo != null) { O.M.Body.setInertia(b, Infinity); O.M.Body.setAngle(b, 0); O.M.Body.setAngularVelocity(b, 0); return; }   // yavru ördek hiç yatmasın
    if (!isFinite(b.inertia)) { var o = ozet(b); O.M.Body.setInertia(b, b.mass * (o.w * o.w + o.h * o.h) / 12); }
  }
  function sabitle(O, b) { O.M.Body.setInertia(b, Infinity); }
  function sifirV(O, b) { O.M.Body.setVelocity(b, { x: 0, y: 0 }); O.M.Body.setAngularVelocity(b, 0); }
  function konum(O, b, x, y) { O.M.Body.setPosition(b, { x: x, y: y }); sifirV(O, b); }
  function ucur(d, x, y) { try { d.O.efekt('plop', x, SU, { boyut: 0.8 }); d.O.ses('plop', 0.6); } catch (e) {} }

  // ---------- kayık gövdesi (L2, L3) ----------
  function kayikYap(O, x, y, w, rayli) {
    var B = O.M.Bodies, hull = B.rectangle(x, y, w, 50, {});
    var parts = [hull];
    if (rayli) { parts.push(B.rectangle(x - w / 2 + 8, y - 36, 14, 44, {}), B.rectangle(x + w / 2 - 8, y - 36, 14, 44, {})); }
    var b = O.M.Body.create({ parts: parts, friction: 0.9, frictionStatic: 1, restitution: 0, frictionAir: 0.01 });
    O.M.Body.setDensity(b, 0.004);
    sabitle(O, b); b.yogunluk = 0.45; b.kayikW = w; b.kayik = true;
    b.ozelCiz = null;
    O.ekle(b); return b;
  }
  function kayikX(b, dy) { return b.position.x; }

  // ---------- DOKUN-SEVİN SÜRPRİZLERİ + KAZANMA KUTLAMASI (yalnız görsel; fiziğe/hedefe dokunmaz) ----------
  function ts() { return (global.performance && performance.now) ? performance.now() / 1000 : Date.now() / 1000; }
  var HOPK = { 1: ['ordek'], 2: ['ordek'], 3: ['anne'], 4: ['ordek'], 5: ['kurb'] };
  var ORDEK_X = { 1: 1240, 2: 1500, 4: 1260 };
  function spYeni() { return { f: [{ t0: -99, a: 0 }, { t0: -99, a: 0 }], gunes: -99, ev: -99, ordek: -99, anne: -99, kurb: -99 }; }
  function hopY(d, k, h) {
    var T = ts(), y = 0, u = (T - (d.sp[k] || -99)) / 0.7;
    if (u >= 0 && u < 1) y = -Math.abs(Math.sin(u * Math.PI)) * h;
    if (d.kazT != null && HOPK[d.n] && HOPK[d.n].indexOf(k) >= 0) { var v = T - d.kazT; if (v >= 0.15 && v < 3.6) y = Math.min(y, -Math.abs(Math.sin((v - 0.15) * 4.4)) * h); }
    return y;
  }
  function ordekYer(d) { return { x: ORDEK_X[d.n] + 22 * Math.sin(d.t * 0.4), y: SU + 14 }; }
  function baliPos(i, t) {
    var a = t * 0.18 + i * 3.1;
    return { x: 800 + 360 * Math.sin(a), y: 770 + i * 70 + Math.sin(t * 0.6 + i) * 10, yon: Math.cos(a) >= 0 ? 1 : -1 };
  }
  function baliZip(f) { var u = (ts() - f.t0) / 1.3; return (u >= 0 && u < 1) ? u : -1; }
  function kazan(d, O) {
    try {
      if (d.kazT == null) {
        var T = ts(), n = d.n;
        d.kazT = T; d.sp.f[0].t0 = T + 0.2; d.sp.f[1].t0 = T + 0.6;
        if (n === 3) { O.efekt('kalp', MOM_X, SAG_Y - 150, { adet: 9, yay: 120 }); O.ses('vak', 0.8); }
        else if (n === 5) { O.efekt('kalp', 1480, SAG_Y - 100, { adet: 9, yay: 110 }); O.ses('vrak', 0.8); }
        else { var dp = ordekYer(d); O.efekt('kalp', dp.x, SU - 50, { adet: 8, yay: 100 }); O.ses('vak', 0.8); }
        if (n === 4) O.efekt('pirilti', d.sandik.position.x, d.sandik.position.y - 60, { adet: 14, yay: 150 });
        if (n === 2) O.efekt('pirilti', d.boat.position.x, d.boat.position.y - 60, { adet: 10, yay: 140 });
        if (n === 1) O.efekt('pirilti', 900, SU - 40, { adet: 10, yay: 200 });
      }
    } catch (e) { hata('kazan', e); }
    O.kazandi();
  }
  function surpriz(d, x, y, O) {    // true: bir sürprize dokunuldu
    try {
      var T = ts(), i, p, n = d.n;
      for (i = 0; i < 2; i++) {
        p = baliPos(i, d.t);
        if (baliZip(d.sp.f[i]) < 0 && Math.hypot(x - p.x, y - p.y) < 85) { d.sp.f[i].t0 = T; d.sp.f[i].a = 0; O.ses('plop', 0.5); return true; }
      }
      if (Math.hypot(x - 1480, y - 130) < 90) { d.sp.gunes = T; O.ses('tik', 0.7); O.efekt('pirilti', 1480, 130, { adet: 10, yay: 130 }); return true; }
      if (x > 905 && x < 1040 && y > SU - 145 && y < SU - 25) { if (T - d.sp.ev > 3.4) { d.sp.ev = T; O.ses('tik', 0.7); O.efekt('kalp', 1048, SU - 70, { adet: 4, yay: 50 }); } return true; }
      if (n === 3) { if (Math.hypot(x - MOM_X, y - (SAG_Y - 80)) < 95) { d.sp.anne = T; O.ses('vak', 0.8); O.efekt('kalp', MOM_X, SAG_Y - 150, { adet: 4, yay: 60 }); return true; } }
      else if (n === 5) { var k = d.kurb; if ((k.d === 'kara' || k.d === 'karsi') && Math.hypot(x - k.x, y - (k.y - 36)) < 85) { d.sp.kurb = T; O.ses('vrak', 0.8); O.efekt('kalp', k.x, k.y - 80, { adet: 3, yay: 40 }); return true; } }
      else { var dp = ordekYer(d); if (Math.hypot(x - dp.x, y - (dp.y - 30)) < 85) { d.sp.ordek = T; O.ses('vak', 0.8); O.efekt('kalp', dp.x, dp.y - 70, { adet: 4, yay: 50 }); return true; } }
    } catch (e) { hata('surpriz', e); }
    return false;
  }
  function tavsan(c, x, y, s, t, el) {
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = KONTUR;
    [-1, 1].forEach(function (k) {
      c.save(); c.translate(k * 8, -72); c.rotate(k * 0.18);
      c.beginPath(); c.ellipse(0, -14, 7, 18, 0, 0, TAU); c.fillStyle = '#fffaf5'; c.fill(); c.stroke();
      c.beginPath(); c.ellipse(0, -13, 3.4, 12, 0, 0, TAU); c.fillStyle = '#ffb3c6'; c.fill(); c.restore();
    });
    c.beginPath(); c.ellipse(0, -20, 18, 21, 0, 0, TAU); c.fillStyle = '#fffaf5'; c.fill(); c.stroke();
    [-1, 1].forEach(function (k) { c.beginPath(); c.ellipse(k * 10, -1, 9, 5, 0, 0, TAU); c.fillStyle = '#fffaf5'; c.fill(); c.stroke(); });
    c.beginPath(); c.arc(0, -50, 16, 0, TAU); c.fillStyle = '#fffaf5'; c.fill(); c.stroke();
    daire(c, -6, -52, 2.8, KONTUR); daire(c, 6, -52, 2.8, KONTUR); daire(c, 0, -46, 3, '#ff8aa8');
    daire(c, -11, -45, 3.6, 'rgba(255,130,160,.5)'); daire(c, 11, -45, 3.6, 'rgba(255,130,160,.5)');
    c.beginPath(); c.arc(0, -44, 5, 0.2 * Math.PI, 0.8 * Math.PI); c.lineWidth = 2; c.stroke();
    c.lineWidth = 7; c.lineCap = 'round'; c.strokeStyle = KONTUR; c.beginPath(); c.moveTo(14, -28); c.lineTo(26, -44 - (el ? 6 + Math.sin(t * 11) * 7 : -12)); c.stroke();
    c.lineWidth = 3.4; c.strokeStyle = '#fffaf5'; c.stroke();
    c.restore();
  }
  function surprizOn(d, c, O) {      // su örtüsünden sonra: zıplayan balık, gülen güneş, tavşan
    var T = ts(), i, u, f, p;
    for (i = 0; i < 2; i++) {
      f = d.sp.f[i]; u = baliZip(f); p = baliPos(i, d.t);
      if (u < 0) { if (f.a === 1) { f.a = 0; } continue; }
      var h = Math.sin(u * Math.PI), y = p.y - (p.y - (SU - 160)) * h;
      if (!f.a && y < SU) { f.a = 1; O.efekt('gol', p.x, SU, { adet: 4 }); O.ses('sicrama', 0.5); }
      if (f.a === 1 && u > 0.5 && y > SU) { f.a = 2; O.efekt('gol', p.x, SU, { adet: 4 }); O.ses('plop', 0.5); }
      c.save(); c.translate(p.x, y); c.rotate(-0.8 * p.yon * (1 - 2 * u));
      balikCiz(c, 0, 0, p.yon, 1.15, i ? '#ffd45c' : '#ff8a7a'); c.restore();
    }
    u = T - d.sp.gunes;
    if (u >= 0 && u < 2.4) {
      var a = Math.min(1, u * 4) * Math.min(1, (2.4 - u) * 3);
      c.save(); c.translate(1480, 130); c.globalAlpha = a; c.rotate(u * 1.2); c.lineJoin = 'round';
      for (i = 0; i < 12; i++) { c.rotate(TAU / 12); c.beginPath(); c.moveTo(-9, -66); c.lineTo(0, -96 - 6 * Math.sin(u * 9 + i)); c.lineTo(9, -66); c.closePath(); c.fillStyle = '#ffd45c'; c.fill(); c.lineWidth = 3; c.strokeStyle = KONTUR; c.stroke(); }
      c.restore();
      c.save(); c.translate(1480, 130); c.globalAlpha = a; c.lineCap = 'round'; c.strokeStyle = KONTUR; c.lineWidth = 4.5;
      c.beginPath(); c.arc(-17, -4, 8, Math.PI, TAU); c.stroke(); c.beginPath(); c.arc(17, -4, 8, Math.PI, TAU); c.stroke();
      c.beginPath(); c.arc(0, 6, 19, 0.12 * Math.PI, 0.88 * Math.PI); c.stroke();
      daire(c, -31, 10, 8, 'rgba(255,120,140,.55)'); daire(c, 31, 10, 8, 'rgba(255,120,140,.55)'); c.restore();
    }
    u = T - d.sp.ev;
    if (u >= 0 && u < 3.4) {
      c.save(); c.beginPath(); rr(c, 962, SU - 72, 20, 30, 8); c.fillStyle = '#4a3b7a'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = KONTUR; c.stroke(); c.restore();
      var bx = 972, by = SU - 40;
      if (u < 0.6) { var q = u / 0.6; bx = 972 + 76 * q; by = SU - 40 - Math.sin(q * Math.PI) * 46; }
      else if (u < 2.7) { bx = 1048; by = SU - 40 + 0 * Math.sin(u * 3); }
      else { var q2 = (u - 2.7) / 0.7; bx = 1048 - 76 * q2; by = SU - 40 - Math.sin(q2 * Math.PI) * 46; }
      if (u < 3.3) { var sc = u > 2.9 ? clamp((3.3 - u) / 0.4, 0.05, 1) * 0.9 : 0.9; tavsan(c, bx, by, sc, T, u > 0.7 && u < 2.7); }
    }
  }

  // ==================== BÖLÜM 1: YÜZER Mİ? ====================
  var B1 = ['elma', 'tas'];
  var RAF1 = 335;
  function kur1(d, O) {
    d.su = dunyaKur(O, false);
    var yerler = [[150, RAF1], [320, RAF1]];   // tek rafta yalnız elma (yüzer) ve taş (batar): ilk bölüm 2 çeşit
    var sira = [0, 1];
    d.k = [];
    for (var i = 0; i < 2; i++) {
      var ad = B1[sira[i]], p = yerler[i];
      var b = yap(O, ad, p[0], p[1] - 40, { statik: true, olcek: 2.1 }); if (!isFinite(b.inertia)) O.M.Body.setInertia(b, Infinity);
      var o = ozet(b); O.M.Body.setPosition(b, { x: p[0], y: p[1] - o.h / 2 - 1 });
      d.cisimler.push(b); b.kIdx = i;
      d.k.push({ b: b, ad: ad, yog: b.yogunluk, sonuc: null, girdi: -1 });
    }
    O.tepsi([]); O.calistirVar(false);
  }
  function gun1(d, dt, O) {
    var bitti = 0, i;
    if (d.oto) {
      d.otoT += dt;
      if (d.otoT > 0.55 && d.otoS < d.k.length) {
        var b = d.k[d.otoS].b; dinamik(O, b); konum(O, b, 640 + d.otoS * 110, SU - 110); d.otoS++; d.otoT = 0;
      }
    }
    for (i = 0; i < d.k.length; i++) {
      var k = d.k[i], b2 = k.b;
      if (k.sonuc) { bitti++; continue; }
      if (k.girdi < 0) {
        if (b2.position.x > KARA_X + 10 && b2.position.y > SU - 6 && !b2.isStatic) { k.girdi = d.t; ucur(d, b2.position.x, SU); d.ilk = true; }
      } else if (d.t - k.girdi > 1.5) {
        k.sonuc = k.yog < 1 ? 'yuzer' : 'batar'; k.t = d.t;
        O.ses(k.sonuc === 'yuzer' ? 'tik' : 'tok', 0.6);
        O.efekt('pirilti', b2.position.x, SU - 70, { adet: 6 });
        d.bos = 0;
      }
    }
    if (bitti >= d.k.length && d.bit < 0) d.bit = d.t;
    if (d.bit >= 0 && d.t - d.bit > 1.6 && !d.kaz) { d.kaz = true; kazan(d, O); }
    // ipucu: bir süre dokunulmazsa elma → suya
    if (d.bos > 3.5 && d.t - d.sonIpucu > 6 && !d.tutulan) {
      for (i = 0; i < d.k.length; i++) if (!d.k[i].sonuc && d.k[i].girdi < 0) {
        O.gosterEl(d.k[i].b.position.x, d.k[i].b.position.y, 880, SU - 40); d.sonIpucu = d.t; break;
      }
    }
  }
  function kartX(i) { return 629 + i * 126 + 56; }
  function ciz1(d, c, O) {
    var t = d.t, i, k;
    // raf
    c.lineJoin = 'round';
    [[40, 420, RAF1]].forEach(function (R) {
      [R[0] + 34, R[1] - 34].forEach(function (x) { c.beginPath(); c.moveTo(x - 14, R[2] + 18); c.lineTo(x + 14, R[2] + 18); c.lineTo(x, R[2] + 42); c.closePath(); c.fillStyle = '#b9a6ff'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = KONTUR; c.stroke(); });
      c.beginPath(); rr(c, R[0], R[2], R[1] - R[0], 20, 10); c.fillStyle = '#7fd8b4'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = KONTUR; c.stroke();
      c.beginPath(); rr(c, R[0] + 18, R[2] + 5, Math.min(160, (R[1] - R[0]) * 0.4), 5, 2.5); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill();
    });
    // davet oku (ilk deneme yapılana dek)
    if (!d.ilk) {
      var a = 0.55 + 0.25 * Math.sin(t * 2.4);
      c.save(); c.globalAlpha = a; c.lineWidth = 12; c.lineCap = 'round'; c.setLineDash([2, 26]); c.strokeStyle = '#fff';
      c.beginPath(); c.moveTo(450, 300); c.quadraticCurveTo(620, 230, 790, SU - 90); c.stroke(); c.setLineDash([]);
      c.beginPath(); c.moveTo(770, SU - 120); c.lineTo(796, SU - 84); c.lineTo(752, SU - 84); c.closePath(); c.fillStyle = '#fff'; c.fill();
      c.restore();
      for (var r = 0; r < 3; r++) {     // suda "buraya" halkaları
        var f = ((t * 0.5 + r / 3) % 1);
        c.save(); c.globalAlpha = (1 - f) * 0.7; c.lineWidth = 4; c.strokeStyle = '#fff'; c.beginPath(); c.ellipse(840, SU + 4, 24 + f * 70, 7 + f * 18, 0, 0, TAU); c.stroke(); c.restore();
      }
    }
    // dokunulmamış eşyaların yumuşak parıltısı
    for (i = 0; i < d.k.length; i++) {
      k = d.k[i]; if (k.girdi >= 0 || k.b.position.x > KARA_X || d.tutulan === k.b) continue;
      var g = 0.35 + 0.25 * Math.sin(t * 2.2 + i * 0.9), o = ozet(k.b);
      c.save(); c.globalAlpha = g; var gg = c.createRadialGradient(k.b.position.x, k.b.position.y, 6, k.b.position.x, k.b.position.y, Math.max(o.w, o.h) * 0.85);
      gg.addColorStop(0, 'rgba(255,248,190,.95)'); gg.addColorStop(1, 'rgba(255,248,190,0)'); c.fillStyle = gg;
      c.fillRect(k.b.position.x - 90, k.b.position.y - 90, 180, 180); c.restore();
    }
    d.cizCisimler(c);
  }
  function ust1(d, c, O) {   // üst şerit kaldırıldı (düşünce balonu isteği gösteriyor); sonuç rozeti eşyanın kendi üstünde
    var t = d.t;
    for (var i = 0; i < d.k.length; i++) {
      var k = d.k[i]; if (!k.sonuc) continue;
      var u = MF.ease(clamp((t - k.t) / 0.4, 0, 1)), o = ozet(k.b), y = k.b.position.y - o.h / 2 - 36 - 10 * (1 - u);
      c.save(); c.globalAlpha = u; c.translate(k.b.position.x, y); c.scale(1.5, 1.5); c.translate(-k.b.position.x, -y);
      ok(c, k.b.position.x, y, k.sonuc === 'yuzer', k.sonuc === 'yuzer' ? '#3aa860' : '#e0782a'); c.restore();
    }
  }

  // ==================== BÖLÜM 2: YÜZENLERİ KAYIĞA TOPLA ====================
  var Y2 = ['elma', 'mantar', 'top'], S2 = ['tas', 'anahtar'];
  function kur2(d, O) {
    d.su = dunyaKur(O, false);
    d.boat = kayikYap(O, 1240, SU - 5, 440, true); d.boat.collisionFilter = { category: 8, mask: 0xFFFF, group: 0 }; d.cisimler.push(d.boat);
    d.y2 = [];
    var i, b;
    for (i = 0; i < Y2.length; i++) { b = yap(O, Y2[i], 610 + i * 150, SU - 40, { olcek: 1.75 }); b.restitution = 0.02; d.cisimler.push(b); d.y2.push({ b: b, ad: Y2[i], ic: false }); }
    for (i = 0; i < S2.length; i++) {
      b = yap(O, S2[i], 690 + i * 150, DIP - 70, { olcek: 1.7 }); d.cisimler.push(b);
    }
    O.tepsi([]); O.calistirVar(false);
  }
  function kayiktaMi(d, b) {
    var bt = d.boat;
    return Math.abs(b.position.x - bt.position.x) < bt.kayikW / 2 - 8 && b.position.y < bt.position.y + 8 && b.position.y > bt.position.y - 220;
  }
  function gun2(d, dt, O) {
    var i, n = 0, agir = 0, ys = d.y2;
    if (d.oto) {
      d.otoT += dt;
      if (d.otoT > 0.7 && d.otoS < ys.length) {
        var b = ys[d.otoS].b; konum(O, b, d.boat.position.x - 84 + d.otoS * 84, d.boat.position.y - 70); d.otoS++; d.otoT = 0;
      }
    }
    for (i = 0; i < ys.length; i++) {
      var ic = kayiktaMi(d, ys[i].b) && d.tutulan !== ys[i].b;
      if (ic && !ys[i].ic) { O.ses('tik', 0.6); O.efekt('pirilti', ys[i].b.position.x, ys[i].b.position.y - 20, { adet: 4 }); d.bos = 0; }
      ys[i].ic = ic; if (ic) n++;
    }
    for (i = 0; i < d.cisimler.length; i++) { var q = d.cisimler[i]; if (q !== d.boat && q.yogunluk > 1 && kayiktaMi(d, q)) agir++; }
    var hedef = 0.45 + 0.07 * agir;
    d.boat.yogunluk += (hedef - d.boat.yogunluk) * Math.min(1, dt * 2);
    if (n >= ys.length) { if (d.bit < 0) d.bit = d.t; } else d.bit = -1;
    if (d.bit >= 0 && d.t - d.bit > 1.4 && !d.kaz) { d.kaz = true; kazan(d, O); }
    if (d.bos > 6 && d.t - d.sonIpucu > 7 && !d.tutulan) {
      for (i = 0; i < ys.length; i++) if (!ys[i].ic) { O.gosterEl(ys[i].b.position.x, ys[i].b.position.y, d.boat.position.x, d.boat.position.y - 60); d.sonIpucu = d.t; break; }
    }
  }
  function ciz2(d, c, O) { d.cizCisimler(c); }
  function on2(d, c, O) {
    kayikCiz(c, d.boat.position.x, d.boat.position.y + 3, 440, d.t, {});
    for (var i = 0; i < d.cisimler.length; i++) { var q = d.cisimler[i]; if (q !== d.boat && !q.isStatic && kayiktaMi(d, q)) cizGovde(c, q); }
  }
  var PAST2 = { elma: '#ffd6d0', mantar: '#fff0b8', top: '#d4ecff' };
  function ust2(d, c, O) {
    var bw = d.y2.length * 120 + 30;
    c.save(); c.translate(1000 - bw / 2 + 15, 74);
    c.beginPath(); rr(c, -26, -62, bw + 22, 124, 62); c.fillStyle = 'rgba(255,255,255,.97)'; c.fill(); c.lineWidth = 4; c.strokeStyle = 'rgba(43,74,107,.35)'; c.stroke();
    for (var i = 0; i < d.y2.length; i++) {
      var x = 26 + i * 120;
      c.save(); c.translate(x + 28, 0);
      if (d.y2[i].ic) { daire(c, 0, 0, 50, 'rgba(120,220,150,.75)'); eIkon(c, d.y2[i].ad, 44); ok(c, 32, 34, true, '#3aa860'); }
      else {
        daire(c, 0, 0, 50, PAST2[d.y2[i].ad] || '#e6f4ff'); c.beginPath(); c.arc(0, 0, 50, 0, TAU); c.lineWidth = 3.5; c.strokeStyle = KONTUR; c.stroke();
        c.save(); c.translate(0, Math.sin(d.t * 2.4 + i) * 2); eIkon(c, d.y2[i].ad, 46); c.restore();
      }
      c.restore();
    }
    c.restore();
  }

  // ==================== BÖLÜM 3: ÖRDEK YAVRULARI ====================
  var SAG3 = 1380, BW3 = 380, KOLTUK = [-112, 112, 0], ORDEK_S = 1.0, VARIS = [1236, 1326, 1416];   // bölüm 3'te sağ kıyı SAG_X=1190'den başlar (baslat'ta ayarlanır)
  function ordekKur(d, O, i, x) {
    var b = yap(O, 'oyuncak_ordek', x, 0, { olcek: ORDEK_S, statik: true }); if (!isFinite(b.inertia)) O.M.Body.setInertia(b, Infinity);
    var o = ozet(b); O.M.Body.setPosition(b, { x: x, y: KARA_Y - o.h / 2 - 1 });
    b.frictionAir = 0.05; b.ordekNo = i; b.kayn = null; b.gitti = false; b.hop = null;
    d.cisimler.push(b); d.o3[i] = b; return b;
  }
  function kur3(d, O) {
    d.su = dunyaKur(O, true);
    d.o3 = [];
    for (var i = 0; i < 3; i++) ordekKur(d, O, i, 135 + i * 118);
    d.boat = kayikYap(O, 660, SU - 4, BW3, false); d.cisimler.push(d.boat);
    d.boat.yogunluk = 0.42; d.batiyor = false; d.bit = -1;
    O.tepsi([]); O.calistirVar(false);
  }
  function kaynakSil(d, b) {
    if (b.kayn) { try { d.O.M.Composite.remove(d.O.dunya, b.kayn); } catch (e) {} b.kayn = null; }
  }
  function kaynat(d, b) {
    var O = d.O, M = O.M, bt = d.boat, kullan = {}, i;
    for (i = 0; i < 3; i++) if (d.o3[i].kayn) kullan[d.o3[i].koltuk] = true;
    var en = -1, ed = 1e9;
    for (i = 0; i < 3; i++) { if (kullan[i]) continue; var dd = Math.abs((bt.position.x + KOLTUK[i]) - b.position.x); if (dd < ed) { ed = dd; en = i; } }
    if (en < 0) return;
    var o = ozet(b), py = -25 - o.h / 2 + 2;
    dinamik(O, b); konum(O, b, bt.position.x + KOLTUK[en], bt.position.y + py);
    var c = M.Constraint.create({ bodyA: bt, bodyB: b, pointA: { x: KOLTUK[en], y: py }, pointB: { x: 0, y: 0 }, length: 0, stiffness: 0.85, damping: 0.3, render: { visible: false } });
    O.ekle(c); b.kayn = c; b.koltuk = en;
    b.binT = d.t; O.ses('yapis', 0.5); O.efekt('pirilti', b.position.x, b.position.y - 20, { adet: 3 });
  }
  function yukSay(d) { var n = 0; for (var i = 0; i < 3; i++) if (d.o3[i] && d.o3[i].kayn) n++; return n; }
  function gun3(d, dt, O) {
    var M = O.M, bt = d.boat, i, b, n = yukSay(d);
    if (d.oto) {
      d.otoT += dt;
      var sagS = SAG3 - BW3 / 2 - 6;
      if (d.faz == null) d.faz = 0;
      if (d.fazS !== d.faz) { d.fazS = d.faz; d.fazT = d.t; }   // fizik saati (d.t): takılırsa yavruları karşıya yerleştir
      if (d.t - d.fazT > 22 && d.faz < 5 && !d.kaz) {
        for (i = 0; i < 3; i++) { var q2 = d.o3[i]; if (q2.gitti) continue; kaynakSil(d, q2); q2.hop = null; dinamik(O, q2); sifirV(O, q2); konum(O, q2, VARIS[i], SAG_Y - ozet(q2).h / 2 - 2); }
        d.faz = 5; d.hop = false;
      }
      if (d.faz === 0 || d.faz === 3) {
        if (d.otoT > 0.5) {
          (d.faz === 0 ? [0, 1] : [2]).forEach(function (ix) { var q = d.o3[ix]; if (!q.gitti && !q.kayn) { dinamik(O, q); konum(O, q, bt.position.x, bt.position.y - 120); kaynat(d, q); } });
          d.faz++; d.otoT = 0;
        }
      } else if (d.faz === 1 || d.faz === 4) {
        if (bt.position.x < sagS) M.Body.setPosition(bt, { x: Math.min(sagS, bt.position.x + 420 * dt), y: bt.position.y });
        else if (d.faz === 1 && d.o3[0].gitti && d.o3[1].gitti) { d.faz = 2; }
      } else if (d.faz === 2) {
        if (bt.position.x > 664) M.Body.setPosition(bt, { x: Math.max(660, bt.position.x - 600 * dt), y: bt.position.y }); else { d.faz = 3; d.otoT = 0; }
      }
    }
    // bileşik yoğunluk: 0,1,2 yavru taşır; 3. yavru batırır
    var hedef = [0.42, 0.52, 0.62, 1.35][n];
    if (n >= 3 && !d.batiyor) { d.batiyor = true; O.ses('su', 0.5); }
    if (n < 3 && d.batiyor && bt.position.y < SU + 8) d.batiyor = false;
    bt.yogunluk += (hedef - bt.yogunluk) * Math.min(1, dt * 2.5);
    if (n >= 3 && bt.position.y > SU + 30 && !d.hop) {
      d.hop = true;
      // Hoppala sonrası çocuğun doğru koyduğu yavrular kayıkta kalsın: en son binen (batıran) yavru kıyıya döner
      d.kalanlar = d.o3.filter(function (q) { return q.kayn; }).sort(function (a, c) { return (a.binT || 0) - (c.binT || 0); }).slice(0, 2);
      for (i = 0; i < 3; i++) kaynakSil(d, d.o3[i]);
      O.efekt('plop', bt.position.x, SU, { boyut: 1.3 }); O.hoppala();
    }
    // sağ kıyıya yanaşınca yavrular atlar
    if (!d.hop) {
      for (i = 0; i < 3; i++) {
        b = d.o3[i];
        if (b.kayn && bt.position.x > SAG3 - BW3 / 2 - 6 - 14 && !d.tutulan) {
          if (d.dok < 0) d.dok = d.t;
          if (d.t - d.dok > 0.35 + 0.35 * i) { kaynakSil(d, b); b.hop = { t0: d.t, x0: b.position.x, y0: b.position.y, x1: VARIS[i], y1: SAG_Y - ozet(b).h / 2 - 1 }; M.Body.setStatic(b, true); O.ses('birak', 0.6); }
        }
      }
      if (!d.o3.some(function (q) { return q.kayn; })) d.dok = -1;
    }
    var varan = 0;
    for (i = 0; i < 3; i++) {
      b = d.o3[i];
      if (b.hop) {
        var u = clamp((d.t - b.hop.t0) / 0.7, 0, 1);
        O.M.Body.setPosition(b, { x: b.hop.x0 + (b.hop.x1 - b.hop.x0) * MF.ease(u), y: b.hop.y0 + (b.hop.y1 - b.hop.y0) * u - Math.sin(u * Math.PI) * 90 });
        if (u >= 1) { sifirV(O, b); b.hop = null; /* karaya inen yavru yerinde kalır (öbürlerini itip suya düşürmesin) */ O.efekt('toz', b.position.x, SAG_Y, { adet: 4 }); O.ses('tik', 0.5); }
      }
      if (!b.hop && !b.kayn && !b.isStatic && d.tutulan !== b && b.position.y > SU - 12 && !(Math.abs(b.position.x - bt.position.x) < BW3 / 2 && b.position.y < bt.position.y)) {
        if (b.suT == null) b.suT = d.t;
        if (d.t - b.suT > 1.6) {   // suya düşen yavru: sevimli bir hop ile kendi kıyısına döner
          b.suT = null; O.efekt('plop', b.position.x, SU, { boyut: 0.9 }); try { O.ses('su', 0.4); } catch (e) {}
          M.Body.setStatic(b, true); sifirV(O, b);
          b.hop = { t0: d.t, x0: b.position.x, y0: Math.min(b.position.y, SU - 30), x1: 135 + i * 118, y1: KARA_Y - ozet(b).h / 2 - 1 };
        }
      } else b.suT = null;
      var kar = !b.hop && !b.kayn && !d.tutulan && b.position.x > SAG3 + 4 && b.position.y < SAG_Y + 10;
      if (kar && !b.gitti) { b.gitti = true; d.kalp = d.t; d.bos = 0; }
      if (!kar && b.gitti && b.position.x < SAG3 - 4) b.gitti = false;
      if (b.gitti) varan++;
    }
    d.varan = varan;
    if (varan >= 3) { if (d.bit < 0) d.bit = d.t; } else d.bit = -1;
    if (d.bit >= 0 && d.t - d.bit > 1.3 && !d.kaz) { d.kaz = true; kazan(d, O); }
    if (d.bos > 8 && d.t - d.sonIpucu > 8 && !d.tutulan && !d.kaz) {
      d.sonIpucu = d.t;
      for (i = 0; i < 3; i++) if (!d.o3[i].gitti && !d.o3[i].kayn) { O.gosterEl(d.o3[i].position.x, d.o3[i].position.y, bt.position.x, bt.position.y - 60); break; }
    }
  }
  function ciz3(d, c, O) {
    var t = d.t, bt = d.boat, n = yukSay(d);
    // karşı kıyıda anne ördek (yavruların arkasında durur; yavrular önünde sırayla dizilir)
    ordekCiz(c, MOM_X, SAG_Y - 22 + hopY(d, 'anne', 46), 0.95, '#ffe27a', t, -1);
    d.cizCisimler(c);
    if (d.varan > 0 && d.t - d.kalp < 3) {
      var a = clamp(1 - (d.t - d.kalp) / 3, 0, 1);
      for (var k = 0; k < 3; k++) kalpCiz(c, MOM_X + k * 22 - 20, SAG_Y - 150 - ((d.t - d.kalp) * 20 + k * 14) % 60, 13 + k * 2, a);
    } else if (d.varan < 3) {   // bekleyen anne için yumuşak kalp
      kalpCiz(c, MOM_X - 10, SAG_Y - 150 + Math.sin(t * 2) * 5, 11, 0.7);
    }
    // batarken küçük kabarcıklar
    if (d.batiyor) for (var q = 0; q < 4; q++) { var ph = (t * 0.9 + q * 0.25) % 1; c.save(); c.globalAlpha = 1 - ph; c.strokeStyle = '#fff'; c.lineWidth = 2.4; c.beginPath(); c.arc(bt.position.x - 90 + q * 60, bt.position.y - 10 - ph * 60, 5 + q, 0, TAU); c.stroke(); c.restore(); }
  }

  function on3(d, c, O) {
    var bt = d.boat;
    kayikCiz(c, bt.position.x, bt.position.y, BW3, d.t, { yer: true });
    for (var i = 0; i < 3; i++) if (d.o3[i].kayn) cizGovde(c, d.o3[i]);
    c.save(); c.translate(bt.position.x - BW3 / 2 - 8, bt.position.y - 38 + Math.sin(d.t * 1.3 + bt.position.x * 0.01) * 0.8);   // bayrak kıçta (solda), bayrağı kayığın üstüne bakar: sağ kıyıdaki yavrulara binmesin
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -64); c.lineWidth = 5; c.lineCap = 'round'; c.strokeStyle = KONTUR; c.stroke();
    c.beginPath(); c.moveTo(1, -62); c.lineTo(42, -50 + Math.sin(d.t * 3) * 3); c.lineTo(1, -36); c.closePath(); c.fillStyle = '#ffd45c'; c.fill(); c.lineWidth = 3; c.lineJoin = 'round'; c.stroke(); c.restore();
  }

  // ==================== BÖLÜM 4: SANDIK ====================
  var MV = { mantar: { m: 0.15, v: 1.2 }, balon: { m: 0.05, v: 3.0 }, tas: { m: 2.0, v: 0.8 } };
  var SB = { w: 147, h: 115 }, SX4 = 700;     // sandık göl dibinde, evden uzakta
  function kur4(d, O) {
    d.su = dunyaKur(O, false);
    var B = O.M.Bodies;
    var s = B.rectangle(SX4, DIP - SB.h / 2 - 1, SB.w, SB.h, { friction: 0.8, frictionStatic: 1, restitution: 0 });
    sabitle(O, s); s.yogunluk = 3; s.sandik = true; s.tutulamaz = true; O.ekle(s); d.sandik = s;
    d.ek = []; d.hedefS = false; d.ust = 0; d.ro = 3;
    d.anahtar = { mantar: yap0('mantar'), balon: yap0('balon'), tas: yap0('tas') };
    O.tepsi([{ tip: d.anahtar.mantar, adet: 3 }, { tip: d.anahtar.balon, adet: 2, ikon: balonIkon }, { tip: d.anahtar.tas, adet: 1 }]);
    O.calistirVar(false);
  }
  function yap0(ad) { return ad; }
  function balonIkon(c, r) {      // tepsi simgesi: ipi kısa, kapsülün içinde kalan tombul kırmızı balon
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, r * 0.62); c.bezierCurveTo(-r * 0.12, r * 0.74, r * 0.12, r * 0.82, 0, r * 0.92); c.lineWidth = r * 0.05; c.strokeStyle = 'rgba(43,74,107,.8)'; c.stroke();
    c.beginPath(); c.moveTo(-r * 0.09, r * 0.64); c.lineTo(r * 0.09, r * 0.64); c.lineTo(0, r * 0.5); c.closePath(); c.fillStyle = '#d63a4a'; c.fill(); c.lineWidth = r * 0.05; c.strokeStyle = KONTUR; c.stroke();
    c.beginPath(); c.moveTo(0, r * 0.56); c.bezierCurveTo(-r * 0.68, r * 0.46, -r * 0.8, -r * 0.1, -r * 0.66, -r * 0.4); c.bezierCurveTo(-r * 0.5, -r * 0.86, r * 0.5, -r * 0.86, r * 0.66, -r * 0.4); c.bezierCurveTo(r * 0.8, -r * 0.1, r * 0.68, r * 0.46, 0, r * 0.56); c.closePath();
    var g = c.createRadialGradient(-r * 0.22, -r * 0.34, r * 0.06, 0, -r * 0.1, r * 0.9); g.addColorStop(0, '#ff8a96'); g.addColorStop(0.6, '#ef4b5a'); g.addColorStop(1, '#c42a42'); c.fillStyle = g; c.fill();
    c.lineWidth = r * 0.07; c.strokeStyle = KONTUR; c.stroke();
    c.beginPath(); c.ellipse(-r * 0.28, -r * 0.4, r * 0.12, r * 0.22, 0.4, 0, TAU); c.fillStyle = 'rgba(255,255,255,.8)'; c.fill();
    c.restore();
  }
  function ekYer(d, ad) {      // eklenen parçanın sandığa göre yeri
    var say = 0, i; for (i = 0; i < d.ek.length; i++) if (d.ek[i].ad === ad) say++;
    if (ad === 'mantar') { var X = [-50, 0, 50, -25, 25, 0]; return { x: X[say % 6], y: -86 - (say >= 3 ? 34 : 0) }; }
    if (ad === 'balon') { var Xb = [-42, 42, 0, -80, 80]; return { x: Xb[say % 5], y: -150 - (say >= 2 ? 40 : 0) }; }
    var Xt = [-108, 108, -138, 138]; return { x: Xt[say % 4], y: 30 };
  }
  function bilesikYog(d) {
    var m = 3, v = 1, i; for (i = 0; i < d.ek.length; i++) { m += MV[d.ek[i].ad].m; v += MV[d.ek[i].ad].v; }
    return m / v;
  }
  function yeniSerbest(d, ad, x, y) {
    var O = d.O, b = yap(O, ad, x, y);
    b.suyaGirmez = true; b.collisionFilter = { category: 2, mask: 0, group: 0 };
    b.serbest = ad; d.cisimler.push(b); return b;
  }
  function sandikTut(d, x, y) {   // sandığa bağlı bir parçaya dokunuldu mu → eline al
    var s = d.sandik;
    for (var i = d.ek.length - 1; i >= 0; i--) {
      var e = d.ek[i], ex = s.position.x + e.x, ey = s.position.y + e.y + (e.ad === 'balon' ? 20 : 0);
      if (Math.hypot(x - ex, y - ey) < 46) {
        d.ek.splice(i, 1); var b = yeniSerbest(d, e.ad, x, y); d.O.M.Body.setPosition(b, { x: x, y: y });
        // kalan parçaların yerlerini düzenle
        var kal = d.ek.slice(); d.ek = []; kal.forEach(function (q) { var p = ekYer(d, q.ad); q.x = p.x; q.y = p.y; d.ek.push(q); });
        return b;
      }
    }
    return null;
  }
  function gun4(d, dt, O) {
    var s = d.sandik, i;
    if (d.oto) {
      d.otoT += dt;
      if (d.otoT > 0.7 && d.otoS < 3) { var p = ekYer(d, 'mantar'); d.ek.push({ ad: 'mantar', x: p.x, y: p.y }); O.tepsiAzalt('mantar'); O.ses('yapis', 0.6); d.otoS++; d.otoT = 0; }
    }
    var hedef = bilesikYog(d);
    d.ro += (hedef - d.ro) * Math.min(1, dt * 2.2);
    s.yogunluk = d.ro;
    var ustte = s.position.y - SB.h / 2 < SU - 14 && s.position.y - SB.h / 2 > SU - 200 && d.ro < 0.9;
    if (ustte) { d.ust += dt; } else d.ust = 0;
    if (d.ust > 1.2 && !d.kaz) { d.kaz = true; O.efekt('kazan', s.position.x, s.position.y - 100); kazan(d, O); }
    if (d.bos > 14 && d.t - d.sonIpucu > 12 && !d.kaz) { d.sonIpucu = d.t; O.ipucu(s.position.x, s.position.y, 110); }
    // balonlu sandıktan kabarcık
    if (d.ro < 1 && s.position.y > SU + 40 && Math.floor(d.t * 6) !== d.kb) { d.kb = Math.floor(d.t * 6); if (d.kb % 3 === 0) O.efekt('kabarcik', s.position.x, s.position.y - 60, { adet: 2 }); }
  }
  function sandikCiz(d, c) {
    var s = d.sandik, x = s.position.x, y = s.position.y, t = d.t;
    // ipler + parçalar
    d.ek.forEach(function (e, i) {
      var ex = x + e.x + Math.sin(t * 1.6 + i) * (e.ad === 'balon' ? 3 : 0), ey = y + e.y + Math.cos(t * 1.3 + i) * (e.ad === 'balon' ? 3 : 0);
      c.strokeStyle = '#ffffff'; c.lineWidth = 3.5; c.lineCap = 'round';
      if (e.ad !== 'balon') { c.beginPath(); c.moveTo(ex, ey + 20); c.lineTo(x + e.x * 0.5, y - SB.h / 2 + 6); c.stroke(); }
      if (e.ad === 'tas') { c.beginPath(); c.moveTo(ex, ey - 24); c.lineTo(x + e.x * 0.6, y - 20); c.stroke(); }
      ESYA.cizTip(c, e.ad, ex, ey, 0, 1);
    });
    try { ESYA.cizTip(c, 'sandik', x, y, 0, 1.6); } catch (er) { c.fillStyle = '#a85a22'; c.fillRect(x - 70, y - 55, 140, 110); }
  }
  function ciz4(d, c, O) {
    var t = d.t, s = d.sandik;
    // hedef: yüzeyde noktalı sandık silüeti
    if (!d.kaz) {
      var a = 0.85 + 0.15 * Math.sin(t * 2.4), hy = SU - SB.h / 2 + 22, GW = SB.w * 1.4, GH = SB.h * 1.4, by = hy - GH / 2 - 215 + 10 * Math.sin(t * 3), X = SX4;
      c.save(); c.globalAlpha = a; c.lineJoin = 'round';
      c.beginPath(); rr(c, X - GW / 2, hy - GH / 2, GW, GH, 26); c.fillStyle = 'rgba(120,240,170,.34)'; c.fill();
      c.save(); c.globalAlpha = a * 0.4; try { ESYA.cizTip(c, 'sandik', X, hy, 0, 1.6); } catch (er) {} c.restore();
      c.beginPath(); rr(c, X - GW / 2, hy - GH / 2, GW, GH, 26);
      c.setLineDash([22, 12]); c.lineWidth = 11; c.lineCap = 'round'; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = 7; c.strokeStyle = '#25b86f'; c.stroke(); c.setLineDash([]);
      c.beginPath(); c.moveTo(X, by + 170); c.lineTo(X + 100, by + 70); c.lineTo(X + 46, by + 70); c.lineTo(X + 46, by); c.lineTo(X - 46, by); c.lineTo(X - 46, by + 70); c.lineTo(X - 100, by + 70); c.closePath();
      c.fillStyle = '#3fcf86'; c.fill(); c.lineWidth = 12; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = 5; c.strokeStyle = KONTUR; c.stroke();
      c.restore();
    }
    sandikCiz(d, c);
    d.cizCisimler(c);
    // parıltı: sandık dipteyken ışıltı
    if (s.position.y > SU + 200) { c.save(); c.globalAlpha = 0.5 + 0.3 * Math.sin(t * 3); for (var k = 0; k < 3; k++) { var ph = (t * 0.7 + k / 3) % 1; c.fillStyle = '#fff6b0'; c.beginPath(); c.arc(s.position.x - 60 + k * 60, s.position.y - 90 - ph * 30, 3 + 2 * (1 - ph), 0, TAU); c.fill(); } c.restore(); }
  }

  // ==================== BÖLÜM 5: SAL ====================
  var MV5 = { kalas: { m: 0.45, v: 1.4 }, sise: { m: 0.08, v: 1.2 }, tas: { m: 2.2, v: 0.8 } };
  var SAL_W = 440, SAL_YER = [-146, 0, 146], FROG_M = 1.2;
  function salYap(O, x, y) {
    var b = O.M.Bodies.rectangle(x, y, SAL_W, 44, { friction: 0.9, frictionStatic: 1, restitution: 0, frictionAir: 0.01 });
    O.M.Body.setDensity(b, 0.004); sabitle(O, b); b.yogunluk = 0.4; b.tutulamaz = false; b.kayikW = SAL_W; O.ekle(b); return b;
  }
  function kur5(d, O) {
    d.su = dunyaKur(O, true);
    d.sal = salYap(O, 626, SU - 3); d.cisimler.push(d.sal); d.boat = d.sal;
    d.slot = [null, null, null]; d.kurb = { d: 'kara', x: 380, y: KARA_Y, t0: 0, x0: 0, y0: 0, x1: 0, y1: 0 };
    d.ro = 0.4; d.batma = false;
    d.tepsiTip = ['g_tahta', 'sise', 'tas'];
    O.tepsi([{ tip: 'g_tahta', adet: 3, ikon: tahtaIkon }, { tip: 'sise', adet: 2 }, { tip: 'tas', adet: 1 }]);
    O.calistirVar(false);
  }
  function parcaAd(tip) { return tip === 'g_tahta' ? 'kalas' : tip; }
  function serbest5(d, tip, x, y) {
    var O = d.O, b;
    if (tip === 'g_tahta') {
      b = O.M.Bodies.rectangle(x, y, 136, 48, {}); b.ozelCiz = function (c, q) { tahtaCiz(c, q.position.x, q.position.y, 136, 48, q.angle); }; O.ekle(b);
    } else b = yap(O, tip, x, y, { olcek: 1.5 });
    b.suyaGirmez = true; b.collisionFilter = { category: 2, mask: 0, group: 0 }; b.serbest = tip; d.cisimler.push(b);
    return b;
  }
  function salYog(d) {
    var m = 0.2, v = 0.5, i; for (i = 0; i < 3; i++) if (d.slot[i]) { var k = MV5[parcaAd(d.slot[i])]; m += k.m; v += k.v; }
    if (d.kurb.d === 'sal') m += FROG_M;
    return m / v;
  }
  function dolu5(d) { return d.slot[0] && d.slot[1] && d.slot[2]; }
  function kurbagaZipla(d, hedefX, hedefY, yeniDurum) {
    var k = d.kurb; k.t0 = d.t; k.x0 = k.x; k.y0 = k.y; k.x1 = hedefX; k.y1 = hedefY; k.sonra = yeniDurum; k.d = 'zipla';
    d.O.ses('birak', 0.6);
  }
  function gun5(d, dt, O) {
    var sal = d.sal, k = d.kurb, i;
    if (d.oto) {
      d.otoT += dt;
      if (d.otoT > 0.65 && d.otoS < 3) { d.slot[d.otoS] = 'g_tahta'; O.tepsiAzalt('g_tahta'); O.ses('yapis', 0.6); d.otoS++; d.otoT = 0; }
      else if (d.otoS >= 3 && k.d === 'sal' && sal.position.x < SAG_X - SAL_W / 2 - 10) { O.M.Body.setPosition(sal, { x: Math.min(SAG_X - SAL_W / 2 - 6, sal.position.x + 3), y: sal.position.y }); }
    }
    // kurbağa
    if (k.d === 'kara' && dolu5(d) && sal.position.x < 760 && !d.tutulan) kurbagaZipla(d, sal.position.x, sal.position.y - 22 - 6, 'sal');
    if (k.d === 'zipla') {
      var u = clamp((d.t - k.t0) / 0.75, 0, 1), ty = k.k1 != null ? 0 : 0;
      var tx1 = k.sonra === 'sal' ? sal.position.x : k.x1, ty1 = k.sonra === 'sal' ? sal.position.y - 28 : k.y1;
      k.x = k.x0 + (tx1 - k.x0) * MF.ease(u); k.y = k.y0 + (ty1 - k.y0) * u - Math.sin(u * Math.PI) * 120;
      if (u >= 1) { k.d = k.sonra; if (k.d === 'sal') O.efekt('plop', sal.position.x, SU, { boyut: 0.7 }); if (k.d === 'karsi') { d.vardi = d.t; O.efekt('pirilti', k.x, k.y - 40, { adet: 8 }); } }
    } else if (k.d === 'sal') { k.x = sal.position.x + 0; k.y = sal.position.y - 28; }
    // bileşik yoğunluk
    var hedef = salYog(d);
    d.ro += (hedef - d.ro) * Math.min(1, dt * 2.5);
    sal.yogunluk = d.ro + (d.batma ? 0.8 : 0);      // ağır sal sallanıp durmasın, belirgin biçimde batsın
    if (k.d === 'sal' && d.ro > 1 && !d.batma) { d.batma = true; d.batT = d.t; O.ses('su', 0.5); }
    if (d.batma && k.d === 'sal' && (sal.position.y > SU + 26 || d.t - d.batT > 2.4)) {
      d.batma = false; O.efekt('plop', sal.position.x, SU, { boyut: 1.2 }); O.hoppala();
      kurbagaZipla(d, 380, KARA_Y, 'kara');
    }
    // karşıya varış: kurbağa iner
    if (k.d === 'sal' && sal.position.x >= SAG_X - SAL_W / 2 - 14 && !d.tutulan) kurbagaZipla(d, KURB_IN, SAG_Y, 'karsi');
    if (k.d === 'karsi' && d.t - d.vardi > 1.5 && !d.kaz) { d.kaz = true; kazan(d, O); }
    if (d.bos > 16 && d.t - d.sonIpucu > 12 && !d.kaz) { d.sonIpucu = d.t; O.ipucu(sal.position.x, sal.position.y - 20, 110); }
  }
  function salCiz(d, c) {
    var sal = d.sal, x = sal.position.x, y = sal.position.y + Math.sin(d.t * 1.4) * 0.8, t = d.t, i;
    // iki kalın tombul kütük (çerçeve)
    [[0, '#ff9a8a'], [1, '#ffb5a0']].forEach(function (q, j) {
      var ky = y + (j ? 8 : -8);
      c.beginPath(); rr(c, x - SAL_W / 2 - 10, ky, SAL_W + 20, 26, 13); c.fillStyle = q[1]; c.fill(); c.lineWidth = 3.5; c.strokeStyle = KONTUR; c.stroke();
      daire(c, x - SAL_W / 2 - 10 + 13, ky + 13, 6, '#fff7e6'); daire(c, x + SAL_W / 2 + 10 - 13, ky + 13, 6, '#fff7e6'); rr0(c, x - SAL_W / 2 + 14, ky + 5, 120, 5);
    });
    for (i = 0; i < 3; i++) {
      var sx = x + SAL_YER[i], tip = d.slot[i];
      if (!tip) {
        c.save(); c.setLineDash([10, 8]); c.lineWidth = 5; c.strokeStyle = 'rgba(255,255,255,' + (0.8 + 0.2 * Math.sin(t * 3 + i)) + ')';
        c.beginPath(); rr(c, sx - 70, y - 52, 140, 52, 18); c.stroke(); c.setLineDash([]); c.restore();
      } else if (tip === 'g_tahta') tahtaCiz(c, sx, y - 22, 136, 48, 0);
      else if (tip === 'sise') ESYA.cizTip(c, 'sise', sx, y - 32, Math.PI / 2, 1.5);
      else ESYA.cizTip(c, 'tas', sx, y - 40, 0, 1.5);
    }
  }
  var KURB_IN = 1425, DOST_X = 1500;
  function dostYer(d, c) {   // sağ kıyıda sevimli yuva: nilüfer yatağı + arkadaş kurbağa + kalp (balondaki kalple eşleşir)
    var t = d.t, x = DOST_X, y = SAG_Y, i, sev = d.kaz ? Math.abs(Math.sin(t * 4.4)) * 26 : 0;
    // iniş yeri: nilüfer yaprağı + yumuşak halka (kurbağanın ineceği yer)
    if (!d.kaz) {
      var a = 0.5 + 0.25 * Math.sin(t * 2.6);
      c.save(); c.globalAlpha = a; c.setLineDash([14, 10]); c.lineWidth = 6; c.strokeStyle = '#ff7fa4'; c.lineCap = 'round';
      c.beginPath(); c.ellipse(KURB_IN, y - 2, 90, 22, 0, 0, TAU); c.stroke(); c.setLineDash([]); c.restore();
    }
    c.save(); c.lineJoin = 'round';
    nilufer(c, KURB_IN, y + 6, 78, false);
    // çiçekli yuva: pembe taç yapraklı halka
    for (i = -3; i <= 3; i++) {
      c.beginPath(); c.ellipse(x + i * 28, y - 8 - (3 - Math.abs(i)) * 6, 15, 38, i * 0.16, 0, TAU); c.fillStyle = i % 2 ? '#ffc2dc' : '#ffadd0'; c.fill(); c.lineWidth = 3; c.strokeStyle = KONTUR; c.stroke();
    }
    c.beginPath(); c.ellipse(x, y + 2, 112, 20, 0, 0, TAU); c.fillStyle = '#7fd8b4'; c.fill(); c.lineWidth = 3.5; c.stroke();
    // arkadaş kurbağa (sola bakar)
    c.save(); c.translate(x, y - 6 - sev); c.scale(-1, 1); kurbagaCiz(c, 0, 0, 2.2, t + 1.3, sev > 2); c.restore();
    // çiçekler
    cicekFg(c, x + 98, y + 2, 62, '#ffd45c'); cicekFg(c, x + 70, y + 2, 40, '#ff8aa8');
    // kalp
    kalpCiz(c, x, y - 165 + Math.sin(t * 2.2) * 6 - sev, 36 * (d.kaz ? 1.3 : 1) * (1 + 0.05 * Math.sin(t * 4)), 1);
    c.restore();
  }
  function ciz5(d, c, O) {
    dostYer(d, c);
    d.cizCisimler(c);
    if (d.batma) for (var q = 0; q < 4; q++) { var ph = (d.t * 0.9 + q * 0.25) % 1; c.save(); c.globalAlpha = 1 - ph; c.strokeStyle = '#fff'; c.lineWidth = 2.4; c.beginPath(); c.arc(d.sal.position.x - 100 + q * 66, d.sal.position.y - 10 - ph * 60, 5 + q, 0, TAU); c.stroke(); c.restore(); }
  }
  function on5(d, c, O) {
    var t = d.t, k = d.kurb;
    salCiz(d, c);
    var zip = k.d === 'zipla', hy = k.d === 'karsi' ? hopY(d, 'kurb', 40) : (k.d === 'kara' ? hopY(d, 'kurb', 40) : 0);
    kurbagaCiz(c, k.x, k.y + hy, 1.9, t, zip);
  }

  // ==================== DÜŞÜNCE BALONU: "NE İSTİYOR?" (yalnız resim; fiziğe/hedefe dokunmaz) ====================
  // Bölüm başında hedef hayvanın üstünde büyük bulut belirir (~4 sn), küçülüp hayvanın yanında minik simge olur;
  // dokununca yeniden büyür. Kazanınca kalbe döner. Zamanlama fizik saatiyle (d.t) yürür.
  var DUS = {
    1: { H: [1240, 520], B: [1150, 300], M: [1340, 428], k: 1.32, ic: dusIc1 },
    2: { H: [1500, 520], B: [1320, 300], M: [1520, 410], k: 1.3, ic: dusIc2 },
    3: { H: [1535, 420], B: [1290, 250], M: [1480, 300], k: 1.12, ic: dusIc3 },
    4: { H: [1260, 520], B: [1140, 300], M: [1350, 428], k: 1.3, ic: dusIc4 },
    5: { H: [385, 430], B: [440, 215], M: [470, 290], k: 1.12, ic: dusIc5 }
  };
  var DUS_KEY = { 1: 'ordek', 2: 'ordek', 3: 'anne', 4: 'ordek', 5: 'kurb' };
  var dusKes = {};
  function dusSu(g, x0, x1, y0, y1) {   // minik su şeridi
    g.beginPath(); rr(g, x0, y0, x1 - x0, y1 - y0, 26);
    var q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, '#9be6f2'); q.addColorStop(1, '#4fb2dc'); g.fillStyle = q; g.fill();
    g.lineWidth = 4; g.strokeStyle = KONTUR; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3.5; g.lineCap = 'round';
    var st = (x1 - x0 - 50) / 3; for (var i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x0 + 22 + i * st, y0 + 14); g.quadraticCurveTo(x0 + 22 + st * 0.3 + i * st, y0 + 6, x0 + 22 + st * 0.6 + i * st, y0 + 14); g.stroke(); }
  }
  function dusIc1(g) {     // elma yüzer, taş batar
    dusSu(g, -108, 108, -2, 84);
    g.save(); g.translate(-62, -26); eIkon(g, 'elma', 46); g.restore();
    g.save(); g.translate(62, 46); eIkon(g, 'tas', 40); g.restore();
    daire(g, 36, 24, 5, 'rgba(255,255,255,.8)'); daire(g, 90, 34, 4, 'rgba(255,255,255,.8)'); daire(g, 62, 14, 3, 'rgba(255,255,255,.8)');
    g.save(); g.translate(-62, 40); ok(g, 0, 0, true, '#3aa860'); g.restore();
  }
  function dusIc2(g) {     // yüzenler kayığın içinde
    ['elma', 'mantar', 'top'].forEach(function (ad, i) { g.save(); g.translate(-70 + i * 70, -22); eIkon(g, ad, 34); g.restore(); });
    g.save(); g.translate(0, 38); g.scale(0.62, 0.62); kayikCiz(g, 0, 0, 220, 0, {}); g.restore();
    g.strokeStyle = 'rgba(79,178,220,.9)'; g.lineWidth = 5; g.lineCap = 'round';
    for (var i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-100 + i * 70, 78); g.quadraticCurveTo(-82 + i * 70, 70, -64 + i * 70, 78); g.stroke(); }
  }
  function dusIc3(g) {     // yavrular kayıkla karşı kıyıya, anne bekliyor
    dusSu(g, -140, 60, 30, 88);
    [-96, -62, -28].forEach(function (x, i) { ordekCiz(g, x, 24, 0.3, '#fff3a0', 0, 1); });
    g.save(); g.translate(-62, 40); g.scale(0.46, 0.46); kayikCiz(g, 0, 0, 220, 0, {}); g.restore();
    g.beginPath(); rr(g, 70, 24, 80, 60, 22); g.fillStyle = '#7fd8b4'; g.fill(); g.lineWidth = 4; g.strokeStyle = KONTUR; g.stroke();
    ordekCiz(g, 112, 28, 0.42, '#ffe27a', 0, -1);
    kalpCiz(g, 112, -38, 18, 1);
    g.save(); g.strokeStyle = '#3aa860'; g.lineWidth = 6; g.lineCap = 'round'; g.setLineDash([2, 14]);
    g.beginPath(); g.moveTo(-30, -26); g.quadraticCurveTo(10, -62, 54, -20); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#3aa860'; g.beginPath(); g.moveTo(62, -12); g.lineTo(38, -14); g.lineTo(52, -34); g.closePath(); g.fill(); g.restore();
  }
  function dusIc4(g) {     // dipteki sandık yukarı, suyun yüzüne
    dusSu(g, -108, 108, 6, 92);
    g.save(); g.globalAlpha = 0.4; g.translate(0, 62); eIkon(g, 'sandik', 26); g.restore();
    g.save(); g.translate(0, -26); eIkon(g, 'sandik', 46); g.restore();
    g.save(); g.translate(-86, 46); ok(g, 0, 0, true, '#3aa860'); g.restore();
    g.save(); g.translate(86, 46); ok(g, 0, 0, true, '#3aa860'); g.restore();
    g.save(); g.fillStyle = '#fff6b0'; [[-58, -60, 7], [60, -54, 6], [40, -78, 4]].forEach(function (q) { g.beginPath(); g.arc(q[0], q[1], q[2], 0, TAU); g.fill(); }); g.restore();
  }
  function dusIc5(g) {     // kurbağa kendi kıyısında, sal ile karşı kıyıya (kalp) gidecek
    dusSu(g, -150, 150, 30, 88);
    g.beginPath(); rr(g, -152, 6, 78, 82, 22); g.fillStyle = '#7fd8b4'; g.fill(); g.lineWidth = 4; g.strokeStyle = KONTUR; g.stroke();
    g.beginPath(); rr(g, 74, 6, 78, 82, 22); g.fillStyle = '#7fd8b4'; g.fill(); g.lineWidth = 4; g.strokeStyle = KONTUR; g.stroke();
    g.save(); g.translate(0, 46); tahtaCiz(g, 0, 0, 96, 28, 0); g.restore();
    kurbagaCiz(g, -113, 14, 0.62, 0, false);
    kalpCiz(g, 113, -26, 17, 1);
    g.save(); g.strokeStyle = '#3aa860'; g.lineWidth = 6; g.lineCap = 'round'; g.setLineDash([2, 14]);
    g.beginPath(); g.moveTo(-84, -16); g.quadraticCurveTo(0, -66, 64, -14); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#3aa860'; g.beginPath(); g.moveTo(80, -6); g.lineTo(54, -6); g.lineTo(68, -30); g.closePath(); g.fill(); g.restore();
  }
  function dusBulut(n) {     // önbellek tuvali: bulut + içindeki resim (2x)
    if (dusKes[n]) return dusKes[n];
    var cv = document.createElement('canvas'); cv.width = 800; cv.height = 600;
    var g = cv.getContext('2d'); g.scale(2, 2); g.translate(200, 150); g.lineJoin = 'round';
    var P = []; for (var i = 0; i < 14; i++) { var a = i / 14 * TAU; P.push([Math.cos(a) * 138, Math.sin(a) * 84, 50]); }
    P.push([0, 0, 100]);
    g.fillStyle = '#fff'; g.strokeStyle = KONTUR; g.lineWidth = 8;
    P.forEach(function (q) { g.beginPath(); g.ellipse(q[0], q[1], q[2], q[2] * (q[2] > 90 ? 0.9 : 1), 0, 0, TAU); g.fill(); g.stroke(); });
    g.lineWidth = 0;
    P.forEach(function (q) { g.beginPath(); g.ellipse(q[0], q[1], q[2] - 3, (q[2] - 3) * (q[2] > 90 ? 0.9 : 1), 0, 0, TAU); g.fillStyle = '#fff'; g.fill(); });
    g.save(); g.globalAlpha = 0.9; g.beginPath(); g.ellipse(-86, -74, 40, 11, -0.35, 0, TAU); g.fillStyle = '#e9f6ff'; g.fill(); g.restore();
    try { g.save(); g.translate(0, -8); g.scale(DUS[n].k, DUS[n].k); DUS[n].ic(g); g.restore(); } catch (e) { hata('dusIc' + n, e); }
    dusKes[n] = cv; return cv;
  }
  function dusE(d) {    // 0 = minik simge, 1 = büyük bulut
    var u = d.t - d.duAc;
    if (u < 0) return 0;
    if (u < 0.55) return MF.ease(u / 0.55);
    if (u < 4.0) return 1;
    if (u < 4.7) return 1 - MF.ease((u - 4.0) / 0.7);
    return 0;
  }
  function dusCiz(d, c, O) {
    var D = DUS[d.n]; if (!D) return;
    var T = d.t, e = dusE(d), M = D.M, B = D.B, H = D.H, i;
    if (T < 2.8 && !d.kaz) {    // hedefe yumuşak parlama (yavaş, titremesiz)
      var ga = Math.min(1, T / 0.3) * Math.min(1, (2.8 - T) / 0.8) * (0.55 + 0.25 * Math.sin(T * 3.2));
      c.save(); c.globalAlpha = ga; var gg = c.createRadialGradient(H[0], H[1] - 20, 8, H[0], H[1] - 20, 130);
      gg.addColorStop(0, 'rgba(255,244,170,.95)'); gg.addColorStop(1, 'rgba(255,244,170,0)'); c.fillStyle = gg; c.fillRect(H[0] - 140, H[1] - 160, 280, 280); c.restore();
    }
    if (d.kaz) {     // kazanınca bulut kalbe dönüşür
      var u = d.t - (d.kazD0 == null ? d.t : d.kazD0);
      var s = u < 0.6 ? 1.7 * MF.ease(u / 0.6) : 1.7 - 0.7 * MF.ease((u - 0.6) / 0.6);
      var fy = M[1] - Math.min(1, u / 2) * 20 + Math.sin(u * 2.6) * 3;
      kalpCiz(c, M[0], fy, 34 * s * (1 + 0.05 * Math.sin(u * 5)), Math.min(1, u * 5));
      return;
    }
    if (T < 0.3) return;
    var sc = 0.36 + 0.64 * e, px = M[0] + (B[0] - M[0]) * e, py = M[1] + (B[1] - M[1]) * e;
    if (e < 0.02 && T > 6) sc *= 1 + 0.05 * Math.sin(T * 2.4);
    var tx = px + (H[0] - px) * 0.12, ty = py + 104 * sc;
    c.save(); c.lineJoin = 'round';
    for (i = 0; i < 3; i++) {     // düşünce kabarcıkları: hayvandan buluta
      var f = 0.18 + i * 0.3, r = (7 + i * 5) * (0.55 + 0.45 * sc);
      var bx = H[0] + (tx - H[0]) * f, by = (H[1] - 30) + (ty - (H[1] - 30)) * f;
      c.beginPath(); c.arc(bx, by, r, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = KONTUR; c.stroke();
    }
    var cv = dusBulut(d.n); c.globalAlpha = 0.97;
    c.drawImage(cv, px - 200 * sc, py - 150 * sc, 400 * sc, 300 * sc);
    c.restore();
  }
  function dusDokun(d, x, y, O) {    // minik simgeye dokununca yeniden büyür
    var D = DUS[d.n]; if (!D || d.t < 0.3 || d.kaz) return false;
    var e = dusE(d);
    if (e < 0.25 && Math.hypot(x - D.M[0], y - D.M[1]) < 90) { d.duAc = d.t; try { O.ses('tik', 0.5); } catch (er) {} return true; }
    return false;
  }

  // ==================== ORTAK: DOKUNMA ====================
  var ADA = {
    1: { kur: kur1, gun: gun1, ciz: ciz1, ust: ust1 },
    2: { kur: kur2, gun: gun2, ciz: ciz2, on: on2, ust: ust2 },
    3: { kur: kur3, gun: gun3, ciz: ciz3, on: on3 },
    4: { kur: kur4, gun: gun4, ciz: ciz4 },
    5: { kur: kur5, gun: gun5, ciz: ciz5, on: on5 }
  };
  function kisit(d, b, x, y) {
    var n = d.n, bt = d.boat;
    x = clamp(x, 20, 1580); y = clamp(y, 40, 930);
    if (b === bt) {
      var yar = (b.kayikW || 300) / 2, sagS = (n === 3 || n === 5) ? SAG_X : 1600, gx = d.tutOx || 0, gy = d.tutOy || 0;
      // tutma noktasının kayma payı korunur: yoksa hedef her karede gövdenin kendi y'sine çekilir ve kayık suyun dışına tırmanır
      return { x: clamp(x - gx, KARA_X + yar + 6, sagS - yar - 6) + gx, y: b.position.y + gy };
    }
    if (n === 3 && b.ordekNo != null) {
      if (x > KARA_X - 10 && x < SAG_X + 10) { x = clamp(x, bt.position.x - 230, bt.position.x + 230); y = Math.min(y, bt.position.y - 70); }
      else y = Math.min(y, (x > SAG_X ? SAG_Y : KARA_Y) - 50);
    }
    if (n === 1 && x < KARA_X) y = Math.min(y, KARA_Y - 40);
    return { x: x, y: y };
  }
  function tutBasla(d, b, x, y, O) {
    if (d.n === 3 && b.ordekNo != null) { kaynakSil(d, b); b.hop = null; }
    if (b.isStatic) dinamik(O, b);
    if (b.kIdx != null || b.ordekNo != null || b.esya) { /* normal */ }
    if (d.n === 2 && b !== d.boat) { b.collisionFilter = { category: 2, mask: 0, group: 0 }; b.elde = true; }   // eldeki eşya ne öbürlerini ne kayığı itsin (kayık fırlamasın)
    if (d.n === 3 && b.ordekNo != null) { b.collisionFilter = { category: 2, mask: 0, group: 0 }; b.elde = true; }   // eldeki yavru komşusunu ve kayığı itmesin
    var gx = x - b.position.x, gy = y - b.position.y, gd = Math.sqrt(gx * gx + gy * gy);
    if (gd > 45) { gx *= 45 / gd; gy *= 45 / gd; }
    d.tutOx = gx; d.tutOy = gy;
    if (O.tut(b, x, y)) d.tutulan = b;
    d.bos = 0;
  }
  function birakIsle(d, b, O) {
    d.bos = 0;
    if (b.elde) {
      b.elde = false;
      if (d.n === 2 && d.boat && b !== d.boat) {      // kayığın gövdesinin içinde bırakıldıysa üstüne al (sert itme olmasın)
        var kb = d.boat;
        if (Math.abs(b.position.x - kb.position.x) < kb.kayikW / 2 + 24 && b.position.y > kb.position.y - 70 && b.position.y < kb.position.y + 60) { d.O.M.Body.setPosition(b, { x: b.position.x, y: kb.position.y - 78 }); sifirV(d.O, b); }
      }
      b.collisionFilter = { category: 1, mask: 0xFFFF, group: 0 };
    }
    var n = d.n, i;
    if (n === 3 && b.ordekNo != null) {
      var bt = d.boat;
      if (Math.abs(b.position.x - bt.position.x) < BW3 / 2 + 50 && b.position.y < bt.position.y + 30 && b.position.y > bt.position.y - 220 && !d.hop) kaynat(d, b);
    }
    if (n === 4 && b.serbest) {
      var s = d.sandik;
      if (Math.hypot(b.position.x - s.position.x, b.position.y - s.position.y) < 190 || Math.abs(b.position.x - s.position.x) < 140 && b.position.y < s.position.y + 60) {
        var p = ekYer(d, b.serbest); d.ek.push({ ad: b.serbest, x: p.x, y: p.y }); O.ses('yapis', 0.6); O.efekt('pirilti', b.position.x, b.position.y, { adet: 4 });
      } else { O.tepsiArtir(b.serbest); O.efekt('hoppala', b.position.x, b.position.y, {}); }
      cisimSil(d, b);
    }
    if (n === 5 && b.serbest) {
      var sl = d.sal, bos = -1, ed = 1e9, yakin = Math.abs(b.position.x - sl.position.x) < SAL_W / 2 + 70 && Math.abs(b.position.y - sl.position.y) < 150;
      if (yakin && d.kurb.d === 'kara') {
        for (i = 0; i < 3; i++) if (!d.slot[i]) { var dd = Math.abs(sl.position.x + SAL_YER[i] - b.position.x); if (dd < ed) { ed = dd; bos = i; } }
      }
      if (bos >= 0) { d.slot[bos] = b.serbest; O.ses('yapis', 0.6); O.efekt('pirilti', sl.position.x + SAL_YER[bos], sl.position.y - 30, { adet: 4 }); }
      else { O.tepsiArtir(b.serbest); O.efekt('hoppala', b.position.x, b.position.y, {}); }
      cisimSil(d, b);
    }
  }
  function cisimSil(d, b) { var i = d.cisimler.indexOf(b); if (i >= 0) d.cisimler.splice(i, 1); d.O.cikar(b); }
  function slotTut(d, x, y) {    // salda dolu yere dokun → parçayı elle al (yalnız kurbağa karada)
    if (d.kurb.d !== 'kara') return null;
    for (var i = 0; i < 3; i++) {
      var tip = d.slot[i]; if (!tip) continue;
      if (Math.abs(x - (d.sal.position.x + SAL_YER[i])) < 70 && y > d.sal.position.y - 70 && y < d.sal.position.y + 30) {
        d.slot[i] = null; return serbest5(d, tip, x, y);
      }
    }
    return null;
  }

  function ada_ikon(c, r) {
    c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
    var g = c.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#bfe9f6'); g.addColorStop(0.45, '#eaf8ef'); g.addColorStop(0.46, '#5cc0dc'); g.addColorStop(1, '#2d86b5');
    c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r);
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = r * 0.06; c.lineCap = 'round';
    for (var i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-r * 0.7 + i * r * 0.2, r * (0.3 + i * 0.22)); c.quadraticCurveTo(-r * 0.4 + i * r * 0.2, r * (0.18 + i * 0.22), -r * 0.1 + i * r * 0.2, r * (0.3 + i * 0.22)); c.stroke(); }
    daire(c, r * 0.5, -r * 0.52, r * 0.16, '#ffe56a');
    c.beginPath(); c.moveTo(-r * 0.46, r * 0.04); c.lineTo(r * 0.46, r * 0.04); c.lineTo(r * 0.3, r * 0.3); c.lineTo(-r * 0.3, r * 0.3); c.closePath(); c.fillStyle = '#d9904a'; c.fill(); c.lineWidth = r * 0.06; c.strokeStyle = KONTUR; c.stroke();
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -r * 0.55); c.lineTo(r * 0.32, -r * 0.1); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.stroke();
    c.restore();
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.lineWidth = r * 0.07; c.strokeStyle = KONTUR; c.stroke();
  }

  // ---------- yardım eli: o anki duruma göre sıradaki doğru hamle ----------
  function tepsiSahne(tip, O) {
    var tp = global.ARAYUZ && ARAYUZ.tepsiNoktasi && ARAYUZ.tepsiNoktasi(tip);
    return (tp && O.ekranSahne) ? O.ekranSahne(tp.x, tp.y) : null;
  }
  function elTepsiden(O, tip, x1, y1) {
    if (!(O.tepsiSayi && O.tepsiSayi(tip) > 0)) return false;
    var e = tepsiSahne(tip, O); if (!e) return false;
    O.gosterEl(e.x, e.y, x1, y1); return true;
  }
  function ipucuGol(d, O) {
    var n = d.n, i, b, bt = d.boat;
    O.gosterEl(null);
    if (d.kaz) return;
    if (n === 1) {
      for (i = 0; i < d.k.length; i++) if (!d.k[i].sonuc && d.k[i].girdi < 0) { b = d.k[i].b; break; }
      O.ipucu(880, SU - 20, 110);
      if (b) O.gosterEl(b.position.x, b.position.y, 880, SU - 40);
    } else if (n === 2) {
      for (i = 0; i < d.y2.length; i++) if (!d.y2[i].ic) { b = d.y2[i].b; break; }
      O.ipucu(bt.position.x, bt.position.y - 50, 120);
      if (b && b !== d.tutulan) O.gosterEl(b.position.x, b.position.y, bt.position.x + (i - 1) * 60, bt.position.y - 70);
    } else if (n === 3) {
      var yuk = yukSay(d), karada = [], sagda = bt.position.x > SAG3 - BW3 / 2 - 40, kalan = 0;
      for (i = 0; i < 3; i++) { b = d.o3[i]; if (b.gitti) continue; kalan++; if (!b.kayn) karada.push(b); }
      var sagX = SAG3 - BW3 / 2 - 6;
      if (sagda && yuk === 0) { O.ipucu(660, bt.position.y - 40, 120); O.gosterEl(bt.position.x, bt.position.y - 30, 660, bt.position.y - 30); return; }
      if (yuk < Math.min(2, kalan) && karada.length && !sagda) {
        b = karada[0]; O.ipucu(bt.position.x, bt.position.y - 80, 120);
        O.gosterEl(b.position.x, b.position.y, bt.position.x + (yuk ? 70 : -70), bt.position.y - 90);
      } else if (yuk > 0) {
        O.ipucu(SAG3 + 60, SAG_Y - 60, 110); O.gosterEl(bt.position.x, bt.position.y - 30, sagX, bt.position.y - 30);
      } else O.ipucu(bt.position.x, bt.position.y - 60, 110);
    } else if (n === 4) {
      var sd = d.sandik, tas = null, tx = sd.position.x, ty = sd.position.y - 70;
      d.ek.forEach(function (e) { if (e.ad === 'tas') tas = e; });
      O.ipucu(tx, ty, 120);
      if (bilesikYog(d) >= 0.9) {
        if (tas) { var tp = tepsiSahne('tas', O); if (tp) O.gosterEl(sd.position.x + tas.x, sd.position.y + tas.y, tp.x, tp.y); }
        else if (!elTepsiden(O, 'balon', tx, ty)) elTepsiden(O, 'mantar', tx, ty);
      }
    } else if (n === 5) {
      var sl = d.sal, k = d.kurb, bos = -1, kotu = -1;
      for (i = 0; i < 3; i++) { if (d.slot[i] === 'tas') kotu = i; if (!d.slot[i] && bos < 0) bos = i; }
      O.ipucu(sl.position.x, sl.position.y - 30, 130);
      if (k.d === 'kara') {
        if (kotu >= 0) { var tq = tepsiSahne('tas', O); if (tq) O.gosterEl(sl.position.x + SAL_YER[kotu], sl.position.y - 30, tq.x, tq.y); }
        else if (bos >= 0) { if (!elTepsiden(O, 'g_tahta', sl.position.x + SAL_YER[bos], sl.position.y - 30)) elTepsiden(O, 'sise', sl.position.x + SAL_YER[bos], sl.position.y - 30); }
        else O.gosterEl(sl.position.x, sl.position.y - 30, 760, sl.position.y - 30);
      } else if (k.d === 'sal') {
        O.ipucu(SAG_X - SAL_W / 2, sl.position.y - 30, 120);
        O.gosterEl(sl.position.x, sl.position.y - 30, SAG_X - SAL_W / 2 - 6, sl.position.y - 30);
      }
    }
  }

  ADALAR.push({
    id: 'gol', sira: 1, ad: 'Göl', renk: '#4aa3c7',
    ikon: function (ctx, r) { try { ada_ikon(ctx, r); } catch (e) { hata('ikon', e); } },
    arkaPlan: arkaPlan,
    bolumler: [
      { adNo: 1, ad: 'Yüzer mi?', sesler: { giris: 'gol1_giris', ogret: 'gol1_ogret', ipucu: 'gol1_ipucu', bitis: 'gol1_bitis' }, yerGoster: true, ipucuSonra: 1, dikeyOdak: { x0: 0, x1: 1400 } },
      { adNo: 2, ad: 'Kayığa topla', sesler: { giris: 'gol2_giris', ogret: 'gol2_ogret', ipucu: 'gol2_ipucu', bitis: 'gol2_bitis' }, yerGoster: true, ipucuSonra: 1 },
      { adNo: 3, ad: 'Yavrular karşıya', sesler: { giris: 'gol3_giris', ogret: 'gol3_ogret', ipucu: 'gol3_ipucu', bitis: 'gol3_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 70, x1: 1600 } },
      { adNo: 4, ad: 'Sandık yukarı', sesler: { giris: 'gol4_giris', ogret: 'gol4_ogret', ipucu: 'gol4_ipucu', bitis: 'gol4_bitis' }, yerGoster: false, ipucuSonra: 2 },
      { adNo: 5, ad: 'Sal yap', sesler: { giris: 'gol5_giris', ogret: 'gol5_ogret', ipucu: 'gol5_ipucu', bitis: 'gol5_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 90, x1: 1600 } }
    ],
    baslat: function (adaNo, O) {
      seviye = adaNo;
      SAG_X = adaNo === 3 ? 1190 : 1380; SAG3 = SAG_X;   // bölüm 3'te kıyı daha geniş: üç yavru + anne sığsın
      var d = { n: adaNo, O: O, t: 0, bos: 0, tutulan: null, cisimler: [], sonIpucu: -9, bit: -1, kaz: false, oto: false, otoT: 0, otoS: 0, dok: -1, hop: false, kb: 0, vardi: 0, kalp: -9, varan: 0, sp: spYeni(), kazT: null, duAc: 0.3, kazD0: null };
      d.cizCisimler = function (c) {
        for (var i = 0; i < d.cisimler.length; i++) { var b = d.cisimler[i]; if (b === d.boat || b === d.sal || b.sandik) continue; cizGovde(c, b); }
      };
      d.kaynat = function (b) { kaynat(d, b); }; 
      global.ADA_GOL = { d: d };
      try { ADA[adaNo].kur(d, O); } catch (e) { hata('baslat ' + adaNo, e); }
      try { d.sp[DUS_KEY[adaNo]] = ts() + 0.5; } catch (e) {}
      return d;
    },
    guncelle: function (d, dt, O) {
      try {
        d.t += dt; d.bos += dt;
        var M = O.M;
        for (var i = 0; i < d.cisimler.length; i++) {        // güvenlik: dünyadan düşen
          var b = d.cisimler[i];
          if (!b.isStatic && (b.position.y > 1100 || b.position.x < -40 || b.position.x > 1640)) { M.Body.setPosition(b, { x: 760, y: 300 }); sifirV(O, b); }
        }
        ADA[d.n].gun(d, dt, O);
        if (d.kaz && d.kazD0 == null) { d.kazD0 = d.t; try { var D0 = DUS[d.n]; O.efekt('pirilti', D0.M[0], D0.M[1], { adet: 6, yay: 60 }); } catch (e2) {} }
        if (!d.duSes && d.t >= 0.3) { d.duSes = true; try { O.ses('tik', 0.4); } catch (e3) {} }
      } catch (e) { hata('guncelle', e); }
    },
    ciz: function (d, c, O) {
      try {
        var t = d.t, n = d.n, i;
        // balıklar (suyun altında, yavaş) + yüzen ördek
        for (i = 0; i < 2; i++) {
          if (baliZip(d.sp.f[i]) >= 0) continue;
          var bp = baliPos(i, t);
          balikCiz(c, bp.x, bp.y, bp.yon, 1.0, i ? '#ffd45c' : '#ff8a7a');
        }
        if (n !== 3 && n !== 5) { var dp = ordekYer(d); ordekCiz(c, dp.x, dp.y + hopY(d, 'ordek', 40), 0.62, '#ffe27a', t, -1); }
        ADA[n].ciz(d, c, O);
        // su örtüsü (derinlik) + dalgalı yüzey
        var x0 = KARA_X, x1 = (n === 3 || n === 5) ? SAG_X : 2200, x, tt = t;
        c.beginPath(); c.moveTo(x0, dalga(x0, tt));
        for (x = x0; x <= Math.min(x1, 1700); x += 18) c.lineTo(x, dalga(x, tt));
        c.lineTo(x1, dalga(x1, tt)); c.lineTo(x1, DIP + 4); c.lineTo(x0, DIP + 4); c.closePath();
        var og = c.createLinearGradient(0, SU, 0, DIP);
        og.addColorStop(0, 'rgba(130,235,240,.30)'); og.addColorStop(0.5, 'rgba(70,170,230,.28)'); og.addColorStop(1, 'rgba(60,130,220,.34)');
        c.fillStyle = og; c.fill();
        c.beginPath(); c.moveTo(x0, dalga(x0, tt));
        for (x = x0; x <= Math.min(x1, 1700); x += 18) c.lineTo(x, dalga(x, tt));
        c.lineWidth = 5; c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineJoin = 'round'; c.stroke();
        for (i = 0; i < 9; i++) {     // ışık parıltıları
          var gx = x0 + 40 + ((i * 133 + t * 11) % (Math.min(x1, 1600) - x0 - 60)), a = 0.4 + 0.4 * Math.sin(t * 1.3 + i * 2.1);
          c.fillStyle = 'rgba(255,255,255,' + a.toFixed(2) + ')'; c.beginPath(); c.ellipse(gx, dalga(gx, tt) + 9 + (i % 3) * 7, 14, 2.2, 0, 0, TAU); c.fill();
        }
        if (ADA[n].on) ADA[n].on(d, c, O);
        surprizOn(d, c, O);
        if (ADA[n].ust) ADA[n].ust(d, c, O);
        dusCiz(d, c, O);
      } catch (e) { hata('ciz', e); }
    },
    dokun: function (d, tur, x, y, O) {
      try {
        d.bos = 0;
        if (d.kaz) { if (tur === 'bas') surpriz(d, x, y, O); return; }
        if (tur === 'bas') {
          if (dusDokun(d, x, y, O)) return;
          var b = null;
          if (d.n === 4) b = sandikTut(d, x, y);
          else if (d.n === 5) b = slotTut(d, x, y);
          if (b) { if (O.tut(b, x, y)) d.tutulan = b; return; }
          if (d.n === 5 && d.kurb.d === 'sal' && !d.hop && Math.abs(x - d.sal.position.x) < SAL_W / 2 + 50 && Math.abs(y - d.sal.position.y) < 110) { tutBasla(d, d.sal, x, y, O); return; }
          if (d.n < 4) { b = govdeBul(d, x, y); if (b) { tutBasla(d, b, x, y, O); return; } }
          surpriz(d, x, y, O);
        } else if (tur === 'surukle') {
          if (d.tutulan) { var p = kisit(d, d.tutulan, x, y); O.tasi(p.x, p.y); }
        } else if (tur === 'birak') {
          if (d.tutulan) { var q = d.tutulan; d.tutulan = null; O.birak(); birakIsle(d, q, O); }
        }
      } catch (e) { hata('dokun', e); }
    },
    tepsidenAl: function (d, tip, x, y, O) {
      try {
        d.bos = 0;
        O.tepsiAzalt(tip);
        var b = d.n === 4 ? yeniSerbest(d, tip, x, y) : serbest5(d, tip, x, y);
        if (O.tut(b, x, y)) d.tutulan = b;
      } catch (e) { hata('tepsidenAl', e); }
    },
    ipucu: function (d, O) { try { if (d) ipucuGol(d, O); } catch (e) { hata('ipucu', e); } },
    calistir: function (d, O) { },
    sifirla: function (d, O) {
      try {
        var M = O.M, i, b;
        d.hop = false; d.batiyor = false; d.batma = false; d.dok = -1; d.bit = -1; d.bos = 0; d.tutulan = null; try { O.birak(); } catch (e) {}
        if (d.n === 3) {
          for (i = 0; i < 3; i++) kaynakSil(d, d.o3[i]);
          var bt = d.boat; konum(O, bt, 660, SU - 4); bt.yogunluk = 0.42; M.Body.setAngle(bt, 0);
          for (i = 0; i < 3; i++) {
            b = d.o3[i];
            if (b.gitti) continue;
            dinamik(O, b); var o = ozet(b); konum(O, b, 135 + i * 118, KARA_Y - o.h / 2 - 1);
          }
          (d.kalanlar || []).forEach(function (q) {   // doğru binmiş yavrular kayıkta yerinde kalır
            if (q.gitti || q.kayn) return;
            dinamik(O, q); sifirV(O, q); q.hop = null; q.suT = null; konum(O, q, bt.position.x + KOLTUK[q.koltuk == null ? 0 : q.koltuk], bt.position.y - 80); kaynat(d, q);
          });
          d.kalanlar = null;
        } else if (d.n === 5) {
          var sl = d.sal; konum(O, sl, 626, SU - 3); sl.yogunluk = 0.4; d.ro = 0.4;
          for (i = 0; i < 3; i++) if (d.slot[i] === 'tas') { d.slot[i] = null; O.tepsiArtir('tas'); }
          d.kurb.d = 'kara'; d.kurb.x = 380; d.kurb.y = KARA_Y;
        }
      } catch (e) { hata('sifirla', e); }
    },
    oto: function (d, O) { d.oto = true; },
    temizle: function (d, O) { d.cisimler = []; try { O.birak(); } catch (e) {} }
  });
})(window);
