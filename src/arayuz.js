/* Feza'nın Keşif Treni — ARAYUZ (arayuz ajanı). Sözleşme: SPEC.md (EKLER: arayüz imzaları)
   Bölüm içi arayüz: alttaki beyaz bulut-kapsül tepsi, Çalıştır, ev (basılı tut), kazanınca tren bileti/ileri/tekrar, ipucu ışığı, gösteren el, Hoppala.
   Her şey tuvalde, ekran uzayında çizilir. Yazı yok (yalnız adet rakamı). Komutlar motora: OLAY.emit('arayuz', {komut, ...}).
   Görsel kimlik: oyuncak plastik düğmeler, lacivert kontur (SPEC §0); Mucit Feza'dan bilerek ayrı. */
(function (global) {
  'use strict';
  var A = global.ARAYUZ = global.ARAYUZ || {};
  var PI = Math.PI, TAU = PI * 2;
  function simdi() { return (global.performance && performance.now ? performance.now() : Date.now()) / 1000; }
  function hata(k, e) { if (global.MF && MF.hata) MF.hata('ARAYUZ.' + k, e); }
  function rnd(s) { return global.MF && MF.rnd ? MF.rnd(s) : (function () { var x = s >>> 0 || 1; return function () { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; }; })(); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function geriEase(t) { t = clamp(t, 0, 1); var c = 1.70158, c3 = c + 1; return 1 + c3 * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
  function dpr(ew) { var w = global.innerWidth || ew; return Math.max(1, ew / Math.max(1, w)); }
  function ses(ad, g) { try { if (global.SES && SES.cal) SES.cal(ad, g); } catch (e) { } }
  function komut(ad, veri) { var o = veri || {}; o.komut = ad; A.sonKomut = o; try { if (global.OLAY) OLAY.emit('arayuz', o); } catch (e) { hata('komut', e); } }
  function yd(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  // ================= KEŞİF TRENİ GÖRSEL KİMLİĞİ: gökyüzü oyuncağı =================
  // lacivert yumuşak kontur (#2b4a6b), canlı düz dolgu, büyük beyaz parlama, şişkin plastik düğmeler, beyaz bulut tepsi, tren bileti.
  var LAC = '#2b4a6b';
  function yildizYol(ctx, x, y, r, ic, a) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var rr = i % 2 ? r * (ic || 0.48) : r, aa = (a || 0) - PI / 2 + i * PI / 5;
      ctx.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr);
    }
    ctx.closePath();
  }
  // tombul güneş-sarısı yıldız (lacivert kontur, beyaz parlama)
  function yildiz(ctx, x, y, r, a, bos) {
    ctx.save();
    ctx.lineJoin = 'round';
    if (bos) {
      yildizYol(ctx, x, y, r, 0.5, a);
      ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fill();
      ctx.strokeStyle = 'rgba(43,74,107,0.4)'; ctx.lineWidth = r * 0.12; ctx.stroke();
      ctx.restore(); return;
    }
    yildizYol(ctx, x, y + r * 0.08, r, 0.55, a); ctx.fillStyle = 'rgba(43,74,107,0.25)'; ctx.fill();
    yildizYol(ctx, x, y, r, 0.55, a);
    var g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r * 1.1);
    g.addColorStop(0, '#fff2a0'); g.addColorStop(0.6, '#ffd45c'); g.addColorStop(1, '#ffb93a');
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = LAC; ctx.lineWidth = Math.max(2, r * 0.12); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.ellipse(x - r * 0.28, y - r * 0.3, r * 0.17, r * 0.1, -0.6, 0, TAU); ctx.fill();
    ctx.restore();
  }
  // ---------- OYUNCAK PLASTİK DÜĞME: kalın beyaz kenar, renkli şişkin dolgu, alt gölge, basınca ezilip zıplar ----------
  // tur: 'yesil' (Çalıştır/ileri), 'mavi' (ev), 'mercan' (baştan/tekrar); 'bakir'/'ahsap' eski adlar → mercan/mavi. p: 0..1 basılma
  var PLASTIK = {
    yesil: ['#9cf0a8', '#3fc65e', '#1f9a45'],
    mavi: ['#a9dcff', '#4aa8f0', '#2477c9'],
    mercan: ['#ffc2b4', '#ff7f6e', '#e0553f']
  };
  function atolyeDugme(ctx, x, y, r, tur, p, ikonF, aci) {
    var E = PLASTIK[tur === 'bakir' ? 'mercan' : tur === 'ahsap' ? 'mavi' : tur] || PLASTIK.yesil;
    p = clamp(p || 0, 0, 1);
    ctx.save(); ctx.lineJoin = 'round';
    // yumuşak alt gölge (basınca küçülür)
    var gs = 1 - 0.35 * p;
    ctx.fillStyle = 'rgba(43,74,107,0.22)'; ctx.beginPath(); ctx.ellipse(x, y + r * 1.02, r * 0.92 * gs, r * 0.2 * gs, 0, 0, TAU); ctx.fill();
    // ezilme + zıplama: basınca basık-geniş, bırakınca hafif uzar
    var sx = 1 + 0.10 * p, sy = 1 - 0.14 * p, by = y + r * 0.95;
    ctx.translate(x, by); ctx.scale(sx, sy); ctx.translate(-x, -by);
    // lacivert dış kontur + kalın beyaz kenar
    ctx.fillStyle = LAC; ctx.beginPath(); ctx.arc(x, y, r * 1.04, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, r * 0.97, 0, TAU); ctx.fill();
    var kr = r * 0.8;
    ctx.strokeStyle = 'rgba(43,74,107,0.3)'; ctx.lineWidth = Math.max(1.5, r * 0.035); ctx.beginPath(); ctx.arc(x, y, kr * 1.02, 0, TAU); ctx.stroke();
    // şişkin renkli dolgu + tek iç gölge
    var g = ctx.createRadialGradient(x - kr * 0.25, y - kr * 0.35, kr * 0.1, x, y, kr);
    g.addColorStop(0, E[0]); g.addColorStop(0.55, E[1]); g.addColorStop(1, E[2]);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, kr, 0, TAU); ctx.fill();
    // büyük beyaz parlama lekesi
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(x - kr * 0.34, y - kr * 0.55, kr * 0.34, kr * 0.17, -0.55, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(x - kr * 0.72, y - kr * 0.2, kr * 0.06, 0, TAU); ctx.fill();
    if (ikonF) { ctx.save(); ikonF(ctx, x, y + kr * 0.02, kr * 1.05); ctx.restore(); }
    ctx.restore();
  }
  // beyaz simge: hafif koyu gölge + beyaz dolgu
  function gravur(ctx, kr, yolF, cizgi) {
    function boya(dy, renk, ek) {
      ctx.save(); ctx.translate(0, dy); yolF();
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      if (cizgi) { ctx.strokeStyle = renk; ctx.lineWidth = cizgi + ek; ctx.stroke(); }
      else { ctx.fillStyle = renk; ctx.fill(); if (ek) { ctx.strokeStyle = renk; ctx.lineWidth = ek; ctx.stroke(); } }
      ctx.restore();
    }
    boya(kr * 0.07, 'rgba(20,60,70,0.28)', kr * 0.1);
    boya(0, '#ffffff', kr * 0.1);
  }
  function gOk(ctx, x, y, kr) {
    gravur(ctx, kr, function () {
      ctx.beginPath();
      ctx.moveTo(x - kr * 0.5, y - kr * 0.15); ctx.lineTo(x + kr * 0.04, y - kr * 0.15); ctx.lineTo(x + kr * 0.04, y - kr * 0.42);
      ctx.lineTo(x + kr * 0.56, y); ctx.lineTo(x + kr * 0.04, y + kr * 0.42); ctx.lineTo(x + kr * 0.04, y + kr * 0.15);
      ctx.lineTo(x - kr * 0.5, y + kr * 0.15); ctx.closePath();
    });
  }
  // küçük oyuncak tren (Çalıştır simgesi)
  function gTren(ctx, x, y, kr) {
    gravur(ctx, kr, function () {
      ctx.beginPath();
      ctx.rect(x - kr * 0.58, y - kr * 0.12, kr * 0.74, kr * 0.4);        // kazan
      ctx.rect(x + kr * 0.12, y - kr * 0.42, kr * 0.4, kr * 0.7);         // kabin
      ctx.rect(x - kr * 0.46, y - kr * 0.36, kr * 0.16, kr * 0.28);       // baca
      ctx.rect(x - kr * 0.52, y - kr * 0.44, kr * 0.28, kr * 0.1);
      ctx.moveTo(x - kr * 0.3 + kr * 0.15, y + kr * 0.4); ctx.arc(x - kr * 0.3, y + kr * 0.4, kr * 0.15, 0, TAU);
      ctx.moveTo(x + kr * 0.0 + kr * 0.15, y + kr * 0.4); ctx.arc(x, y + kr * 0.4, kr * 0.15, 0, TAU);
      ctx.moveTo(x + kr * 0.3 + kr * 0.15, y + kr * 0.4); ctx.arc(x + kr * 0.3, y + kr * 0.4, kr * 0.15, 0, TAU);
    });
    // kabin penceresi (renkli oyuk)
    ctx.fillStyle = 'rgba(40,150,80,0.9)'; yd(ctx, x + kr * 0.2, y - kr * 0.3, kr * 0.24, kr * 0.22, kr * 0.06); ctx.fill();
  }
  function gEv(ctx, x, y, kr) {
    gravur(ctx, kr, function () {
      ctx.beginPath();
      ctx.moveTo(x, y - kr * 0.56); ctx.lineTo(x + kr * 0.58, y - kr * 0.02); ctx.lineTo(x + kr * 0.4, y - kr * 0.02);
      ctx.lineTo(x + kr * 0.4, y + kr * 0.5); ctx.lineTo(x + kr * 0.12, y + kr * 0.5); ctx.lineTo(x + kr * 0.12, y + kr * 0.16);
      ctx.lineTo(x - kr * 0.12, y + kr * 0.16); ctx.lineTo(x - kr * 0.12, y + kr * 0.5); ctx.lineTo(x - kr * 0.4, y + kr * 0.5);
      ctx.lineTo(x - kr * 0.4, y - kr * 0.02); ctx.lineTo(x - kr * 0.58, y - kr * 0.02); ctx.closePath();
    });
  }
  function gDondur(ctx, x, y, kr) {
    var a0 = -PI * 0.3, a1 = PI * 1.3, rr = kr * 0.4;
    gravur(ctx, kr, function () { ctx.beginPath(); ctx.arc(x, y, rr, a0, a1); }, kr * 0.15);
    var ux = x + Math.cos(a1) * rr, uy = y + Math.sin(a1) * rr, t = a1 + PI / 2;
    gravur(ctx, kr, function () {
      ctx.beginPath();
      ctx.moveTo(ux + Math.cos(t) * kr * 0.26, uy + Math.sin(t) * kr * 0.26);
      ctx.lineTo(ux + Math.cos(t + 2.3) * kr * 0.27, uy + Math.sin(t + 2.3) * kr * 0.27);
      ctx.lineTo(ux + Math.cos(t - 2.3) * kr * 0.27, uy + Math.sin(t - 2.3) * kr * 0.27);
      ctx.closePath();
    });
  }
  // delikli tren bileti: lacivert kontur, beyaz kenar, kenarlarda yuvarlak çentik, noktalı delik çizgisi, ortada yıldız
  function bilet(ctx, x, y, r, z) {
    var w = r * 2.2, h = r * 1.5, c = r * 0.3, n = r * 0.22;
    ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.fillStyle = 'rgba(43,74,107,0.2)'; ctx.beginPath(); ctx.ellipse(0, h * 0.62, w * 0.42, h * 0.1, 0, 0, TAU); ctx.fill();
    function yol() {
      ctx.beginPath();
      ctx.moveTo(-w / 2 + c, -h / 2); ctx.lineTo(w / 2 - c, -h / 2); ctx.arcTo(w / 2, -h / 2, w / 2, -h / 2 + c, c);
      ctx.lineTo(w / 2, -n); ctx.arc(w / 2, 0, n, -PI / 2, PI / 2, true);
      ctx.lineTo(w / 2, h / 2 - c); ctx.arcTo(w / 2, h / 2, w / 2 - c, h / 2, c);
      ctx.lineTo(-w / 2 + c, h / 2); ctx.arcTo(-w / 2, h / 2, -w / 2, h / 2 - c, c);
      ctx.lineTo(-w / 2, n); ctx.arc(-w / 2, 0, n, PI / 2, -PI / 2, true);
      ctx.lineTo(-w / 2, -h / 2 + c); ctx.arcTo(-w / 2, -h / 2, -w / 2 + c, -h / 2, c); ctx.closePath();
    }
    yol(); ctx.strokeStyle = LAC; ctx.lineWidth = r * 0.2; ctx.stroke();
    yol(); ctx.strokeStyle = '#fff'; ctx.lineWidth = r * 0.12; ctx.stroke();
    yol(); var g = ctx.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#ffe98a'); g.addColorStop(1, '#ffc23d');
    ctx.fillStyle = g; ctx.fill();
    // sol küçük kısım (koçan) için mercan şerit
    ctx.save(); yol(); ctx.clip();
    ctx.fillStyle = '#ff8a7a'; ctx.fillRect(-w / 2, -h / 2, w * 0.24, h);
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.ellipse(w * 0.05, -h * 0.34, w * 0.3, h * 0.1, -0.05, 0, TAU); ctx.fill();
    ctx.restore();
    // delik çizgisi (küçük yuvarlak delikler)
    var dx = -w / 2 + w * 0.24;
    for (var i = 0; i < 6; i++) {
      var hy = -h * 0.4 + i * h * 0.16;
      ctx.fillStyle = '#e8f7ff'; ctx.beginPath(); ctx.arc(dx, hy, r * 0.065, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(43,74,107,0.6)'; ctx.lineWidth = r * 0.03; ctx.stroke();
    }
    yildiz(ctx, w * 0.1, h * 0.02 + Math.sin(z * 2.4) * r * 0.03, r * 0.5, Math.sin(z * 1.6) * 0.08);
    // parıltı süpürmesi
    var sw = ((z * 0.45) % 1.6) - 0.3;
    if (sw > 0 && sw < 1) {
      ctx.save(); yol(); ctx.clip(); ctx.translate(-w / 2 + sw * w, 0); ctx.rotate(0.5);
      ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(-r * 0.1, -r * 1.4, r * 0.2, r * 2.8); ctx.restore();
    }
    ctx.restore();
  }
  function golge(ctx, x, y, rx, ry, a) {
    ctx.save(); var g = ctx.createRadialGradient(x, y, 0, x, y, rx);
    g.addColorStop(0, 'rgba(43,74,107,' + (a || 0.35) * 0.7 + ')'); g.addColorStop(1, 'rgba(43,74,107,0)');
    ctx.fillStyle = g; ctx.scale(1, ry / rx); ctx.beginPath(); ctx.arc(x, y * rx / ry, rx, 0, TAU); ctx.fill(); ctx.restore();
  }
  function rakam(ctx, n, x, y, boy, renk) {
    ctx.save();
    ctx.font = '900 ' + Math.round(boy) + 'px "Arial Rounded MT Bold","Trebuchet MS","Segoe UI",Arial,sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round'; ctx.strokeStyle = LAC; ctx.lineWidth = boy * 0.2;
    ctx.strokeText(String(n), x, y + boy * 0.04);
    ctx.fillStyle = renk || '#ffffff'; ctx.fillText(String(n), x, y + boy * 0.04);
    ctx.restore();
  }

  var guv = { alt: 0, t: -9, el: null };
  function guvAlt() {   // CSS piksel cinsinden safe-area-inset-bottom
    var z = simdi();
    if (z - guv.t < 0.5) return guv.alt;
    guv.t = z;
    try {
      if (!guv.el && global.document && document.body) {
        var e = document.createElement('div');
        e.setAttribute('aria-hidden', 'true');
        e.style.cssText = 'position:fixed;left:0;bottom:0;width:1px;height:env(safe-area-inset-bottom,0px);height:var(--alt,0px);visibility:hidden;pointer-events:none;';
        document.body.appendChild(e); guv.el = e;
      }
      if (guv.el) guv.alt = guv.el.offsetHeight || 0;
    } catch (e) { guv.alt = 0; }
    return guv.alt;
  }
  function altYasak(u) { return Math.max(guvAlt() + 48, 64) * u; }   // ekran pikseli

  // ================= KEŞİF TRENİ: düzen =================
  // Yatay: solda dar şerit (ev), sağda dar şerit (Çalıştır / madalya / ileri), altta tüm genişlikte bulut-kapsül tepsi.
  // Dikey: üstte ev, sahne ortada, altta tepsi (Çalıştır sağ uçta). Düzen eşya sayısından BAĞIMSIZ (kamera zıplamasın).
  // Sahne alanı = ARAYUZ.sahneAlani(ew, eh): motor sahneyi (1600x1000) bu dikdörtgene sığdırıp ortalar. Düğmeler sahneyi örtmez.
  var sonEw = 1024, sonEh = 768, sonU = 1, Lc = { key: '', L: null };
  function duzen(ew, eh) {
    var u = dpr(ew), alt = altYasak(u), dik = eh > ew * 1.1;
    var key = ew + 'x' + eh + ':' + Math.round(alt);
    if (Lc.key === key) return Lc.L;
    var L = { u: u, dik: dik, alt: alt, ew: ew, eh: eh }, th, bt;
    if (!dik) {
      var sw = clamp(ew * 0.125, 104 * u, 184 * u);
      th = clamp(eh * 0.165, 120 * u, 144 * u); bt = eh - alt - th;
      L.sw = sw; L.th = th; L.bant = { x: 0, y: bt, w: ew, h: eh - bt };
      var er = clamp(sw * 0.33, 36 * u, 52 * u), cr = clamp(sw * 0.31, 40 * u, 58 * u), cxs = ew - sw / 2;
      L.ev = { x: sw / 2, y: 12 * u + er, r: er };
      L.cal = { x: cxs, y: bt * 0.5, r: cr };
      L.tek = { x: cxs, y: L.cal.y + cr + clamp(sw * 0.3, 34 * u, 48 * u) + 18 * u, r: clamp(sw * 0.26, 34 * u, 46 * u) };
      L.odul = { x: cxs, y: bt * 0.27, r: Math.min(clamp(sw * 0.34, 36 * u, 58 * u), Math.max(30 * u, (sw / 2 - 20 * u) / 1.45)) };   // bilet (genişlik 2,2r + kontur + sallanma) şeritten taşmasın
      L.yuva = { x: sw + 8 * u, y: bt + 6 * u, w: Math.max(100, ew - 2 * sw - 16 * u), h: th - 10 * u };
      L.sahne = { x: sw, y: 6 * u, w: Math.max(100, ew - 2 * sw), h: Math.max(100, bt - 12 * u) };
    } else {
      th = clamp(eh * 0.13, 112 * u, 180 * u); bt = eh - alt - th;
      L.th = th; L.bant = { x: 0, y: bt, w: ew, h: eh - bt };
      var er2 = 40 * u, cr2 = clamp(th * 0.36, 44 * u, 66 * u), pd = 14 * u;
      L.ev = { x: 14 * u + er2, y: 14 * u + er2, r: er2 };
      L.cal = { x: ew - pd - cr2 - 10 * u, y: bt + th * 0.52, r: cr2 };
      var trr = Math.max(36 * u, cr2 * 0.66);
      L.tek = { x: L.cal.x - cr2 - trr - 16 * u, y: L.cal.y, r: trr };
      L.yuva = { x: pd, y: bt + 14 * u, w: Math.max(80 * u, L.cal.x - cr2 - 2 * pd), h: th - 20 * u };
      var ytop = 14 * u + 2 * er2 + 10 * u, ybot = bt - 8 * u, sw0 = ew * 0.97, sh0 = sw0 / 1.6;
      if (sh0 > ybot - ytop) { sh0 = Math.max(100, ybot - ytop); sw0 = sh0 * 1.6; }
      var free = Math.max(0, ybot - ytop - sh0);
      L.sahne = { x: (ew - sw0) / 2, y: ytop + free * 0.5, w: sw0, h: sh0 };
      var orr = clamp(L.sahne.y * 0.3, 46 * u, 64 * u);
      L.odul = { x: ew * 0.5, y: Math.max(L.sahne.y * 0.5, orr * 2.1 + 8 * u), r: orr };
    }
    Lc.key = key; Lc.L = L; return L;
  }
  A.sahneAlani = function (ew, eh) {
    try { var s = duzen(ew || sonEw, eh || sonEh).sahne; return { x: s.x, y: s.y, w: s.w, h: s.h }; } catch (e) { hata('sahneAlani', e); return null; }
  };
  A.tepsiYuksekligi = function (ew, eh) { try { return Math.round(duzen(ew || sonEw, eh || sonEh).bant.h); } catch (e) { return Math.round((eh || 768) * 0.2); } };
  function yuvaDuzeni(L, n) {   // n yuva: yuva alanında yan yana
    var a = L.yuva, r = Math.min(a.h * 0.48, 64 * L.u), ara, i, out = [];
    r = Math.max(r, 48 * L.u); ara = r * 2.3;
    if (n > 1 && (n - 1) * ara + 2 * r > a.w) { ara = (a.w - 2 * r) / (n - 1); if (ara < r * 2.1) r = Math.max(36 * L.u, ara / 2.1); }
    var tot = (n - 1) * ara, x0 = a.x + a.w / 2 - tot / 2;
    for (i = 0; i < n; i++) out.push({ x: x0 + i * ara, y: a.y + a.h / 2, r: r });
    return out;
  }
  var yuvaSon = { n: -1, ew: 0, eh: 0, y: [] };
  function yuvalarAl(L, n) {
    if (yuvaSon.n !== n || yuvaSon.ew !== L.ew || yuvaSon.eh !== L.eh) yuvaSon = { n: n, ew: L.ew, eh: L.eh, y: yuvaDuzeni(L, n) };
    return yuvaSon.y;
  }

  // ================= durum okuma =================
  // d (motor verir): {durum, no, deneme, tepsi:[{tip, kalan, adet, ikon}], calistirVar, calistirHazir, ipucu:{x,y,r}|null, el:{x0,y0,x1,y1}|null, K:{s,ox,oy}, sonBolum}
  function oku(d) {
    var o = {}, b = null, k;
    try { b = global.OYUN && OYUN.bilgi ? OYUN.bilgi() : null; } catch (e) { b = null; }
    if (typeof d === 'string') o.durum = d; else if (d && typeof d === 'object') for (k in d) o[k] = d[k];
    if (!o.durum && b) o.durum = b.durum;
    if (o.no == null && b) o.no = b.no;
    if (!o.K) { try { o.K = global.OYUN && OYUN.kamera ? OYUN.kamera() : null; } catch (e) { } }
    if ((!o.tepsi || !o.tepsi.length) && b && b.tepsi) o.tepsi = b.tepsi;
    var t = o.tepsi || [], ts = [];
    if (typeof t === 'string') t = [t];
    for (var i = 0; i < t.length; i++) if (typeof t[i] === 'string') t[i] = { tip: t[i], adet: 1 };
    for (var i = 0; i < t.length; i++) if (t[i] && t[i].tip) {
      var ad = t[i].adet != null ? t[i].adet : (t[i].toplam != null ? t[i].toplam : 1);
      ts.push({ tip: t[i].tip, kalan: t[i].kalan != null ? t[i].kalan : ad, adet: ad, ikon: t[i].ikon });
    }
    o.tepsi = ts;
    if (o.sonBolum == null) { var tp = 100; try { tp = Math.max(30, (global.OYUN && OYUN.toplam && OYUN.toplam()) || 100); } catch (e) {} o.sonBolum = (o.no || 0) >= tp; }
    return o;
  }

  // ================= tepsi simgesi (bölümün kendi ikonu ya da ESYA) =================
  function ikon(ctx, t, x, y, r) {
    ctx.save(); ctx.translate(x, y);
    try {
      if (typeof t.ikon === 'function') t.ikon(ctx, r);
      else if (global.ESYA && ESYA.ikon) ESYA.ikon(ctx, t.tip, r);
      else yedekIkon(ctx, r);
    } catch (e) { hata('ikon ' + t.tip, e); }
    ctx.restore();
  }
  function yedekIkon(ctx, r) {
    var g = ctx.createRadialGradient(-r * 0.2, -r * 0.25, r * 0.05, 0, 0, r * 0.6);
    g.addColorStop(0, '#ffe7a3'); g.addColorStop(1, '#c98a3e');
    ctx.fillStyle = g; ctx.strokeStyle = '#2b4a6b'; ctx.lineWidth = Math.max(2, r * 0.07);
    ctx.beginPath(); ctx.arc(0, 0, r * 0.5, 0, TAU); ctx.fill(); ctx.stroke();
  }

  // ================= etkileşim =================
  var hedefler = [], hedefZaman = 0, yutulan = {}, basili = { ad: '', t: 0 };
  function hedefEkle(ad, x, y, r, f) { hedefler.push({ ad: ad, x: x, y: y, r: r, f: f }); }
  function icinde(h, x, y) {
    var dx = x - h.x, dy = y - h.y, rr = Math.max(h.r * 1.12, 38 * sonU); return dx * dx + dy * dy <= rr * rr;
  }
  function basmaP(ad, z) {
    if (basili.ad !== ad) return 0;
    var t = z - basili.t; if (t < 0 || t > 0.45) return 0;
    return t < 0.06 ? t / 0.06 : t < 0.2 ? 1 : 1 - ease((t - 0.2) / 0.25);
  }
  var ic = { onceki: '', kazT: -9, kurT: -9, hopT: -9, calisT: -9, tut: null, tutGeri: null, el: null, elT: 0, ip: null, ipT: 0 };
  A.sifirla = function () { ic.tut = null; ic.tutGeri = null; ic.el = null; ic.ip = null; yutulan = {}; };

  // ================= tepsi (vagon tahtası + raylar) =================
  var onb = { c: null, key: '' };
  function adaTema(no) {
    var sr = Math.ceil((no || 1) / 5), r = null, a = global.ADALAR || [];
    for (var i = 0; i < a.length; i++) if (a[i] && a[i].sira === sr) r = a[i];
    if (!r && a[sr - 1]) r = a[sr - 1];
    return { id: r ? r.id : '', renk: (r && r.renk) || '#7fb8e8' };
  }
  function tepsiTuvali(ew, eh, L, yuvalar, no) {
    var tm = adaTema(no);
    var key = 'v4:' + tm.id + tm.renk + ':' + ew + 'x' + eh + ':' + yuvalar.length + ':' + Math.round(L.alt) + ':' + Math.round(yuvalar.length ? yuvalar[0].r : 0);
    if (onb.key === key && onb.c) return onb.c;
    var B = L.bant, u = L.u, c = global.document.createElement('canvas');
    c.width = Math.ceil(B.w); c.height = Math.ceil(B.h); var g = c.getContext('2d');
    // bulut-kapsül şerit: önce opak beyaz bir tuvale çiz (üst üste binen yerler çift koyulaşmasın), sonra yarı saydam bas
    var k = global.document.createElement('canvas'); k.width = c.width; k.height = c.height; var q = k.getContext('2d');
    var mx = 16 * u, ty = 20 * u, th = L.th - 22 * u, cr = th / 2;
    function yol(pp) {
      q.beginPath(); yd(q, mx + pp, ty + pp, B.w - 2 * mx - 2 * pp, th - 2 * pp, cr - pp);
      var R = rnd(977), n = Math.max(4, Math.round(B.w / (210 * u)));
      for (var i = 0; i < n; i++) {
        var bx = mx + cr + (i + 0.3 + R() * 0.4) / n * (B.w - 2 * mx - 2 * cr), br = (9 + R() * 7) * u;
        q.moveTo(bx + br + pp, ty + 10 * u); q.arc(bx, ty + 10 * u, br + pp, 0, TAU);
      }
    }
    var buz = tm.id === 'kaydirak', kw = (buz ? 7 : 2.5) * u, kc = buz ? '#bfe6ff' : tm.renk;
    q.lineJoin = 'round';
    q.strokeStyle = '#2b4a6b'; q.lineWidth = 10 * u + 2 * (kw + 2 * u); yol(0); q.stroke();   // dış lacivert kontur
    q.strokeStyle = kc; q.lineWidth = 10 * u + 2 * kw; yol(0); q.stroke();                    // ada rengi kenar
    q.fillStyle = buz ? '#eaf6ff' : '#fff'; q.strokeStyle = q.fillStyle; q.lineWidth = 10 * u; yol(0); q.stroke(); yol(0); q.fill();
    g.save(); g.globalAlpha = 1;
    g.shadowColor = 'rgba(43,74,107,0.38)'; g.shadowBlur = 12 * u; g.shadowOffsetY = 7 * u;
    g.drawImage(k, 0, 0); g.restore();
    // yuvalar: beyaz daire + yumuşak iç gölge + ince lacivert halka
    yuvalar.forEach(function (y) {
      var yy = y.y - B.y, xx = y.x - B.x;
      g.fillStyle = 'rgba(43,74,107,0.15)'; g.beginPath(); g.arc(xx, yy + y.r * 0.1, y.r * 1.07, 0, TAU); g.fill();
      var cg = g.createRadialGradient(xx, yy - y.r * 0.3, y.r * 0.1, xx, yy, y.r);
      cg.addColorStop(0, '#ffffff'); cg.addColorStop(0.7, '#f4fbff'); cg.addColorStop(1, '#cfe9fa');
      g.fillStyle = cg; g.beginPath(); g.arc(xx, yy, y.r, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(43,74,107,0.55)'; g.lineWidth = Math.max(3, y.r * 0.07); g.beginPath(); g.arc(xx, yy, y.r, 0, TAU); g.stroke();
    });
    c.ox = B.x; c.oy = B.y; onb.c = c; onb.key = key; return c;
  }
  function tepsiCiz(ctx, ew, eh, L, o, z) {
    if (!o.tepsi.length) return;   // bölüm parçaları sahnede veriyorsa boş bulut çizme
    var Y = yuvalarAl(L, Math.max(1, o.tepsi.length));
    var c = tepsiTuvali(ew, eh, L, o.tepsi.length ? Y : [], o.no);
    var bitis = o.durum === 'kazandi' || o.durum === 'bitti';
    var gp = bitis ? Math.max(ease((z - (ic.trT != null ? ic.trT : ic.kazT)) / 0.45), ic.kz || 0) : Math.max(1 - ease((z - ic.kurT) / 0.6), ic.kz || 0);   // 0..1: kayıp solma / geri gelme (kazanınca 0,45 sn'de tamamen gider)
    if ((bitis || (ic.kz || 0) > 0) && gp >= 0.999) return;
    ctx.save();
    if (gp > 0.001) { ctx.globalAlpha = 1 - gp; ctx.translate(0, gp * L.bant.h * 0.6); }
    ctx.drawImage(c, c.ox, c.oy);
    var calis = o.durum === 'calis' || o.durum === 'hoppala';
    if (bitis || (ic.kz || 0) > 0.02) { ctx.restore(); return; }   // kazanırken yuvalar/ikonlar çizilmez (soluk yuva kalmasın)
    o.tepsi.forEach(function (t, i) {
      var y = Y[i]; if (!y) return;
      var var_ = t.kalan > 0;
      ctx.save();
      if (!var_) ctx.globalAlpha = 0.4; else if (calis) ctx.globalAlpha = 0.85;
      if (var_) golge(ctx, y.x, y.y + y.r * 0.55, y.r * 0.7, y.r * 0.18, 0.45);
      ikon(ctx, t, y.x, y.y - y.r * 0.02, y.r * 1.0);
      ctx.restore();
      if (var_ && (t.adet > 1 || t.kalan > 1)) {
        var bx = y.x + y.r * 0.74, by = y.y - y.r * 0.7, br = Math.max(22 * L.u, y.r * 0.4);
        ctx.save(); if (calis) ctx.globalAlpha = 0.9;
        vidaRozet(ctx, bx, by, br); rakam(ctx, t.kalan, bx, by, br * 1.3, '#ffffff');
        ctx.restore();
      }
      if (var_ && o.durum === 'kur') hedefEkle('tepsi' + i, y.x, y.y, y.r * 1.08, function (x, yy, id) {
        ses('al'); komut('tepsidenAl', { tip: t.tip, x: x, y: yy, id: id, sira: i });
        return 'birak';   // sürükleme motora geçer (sonraki surukle/birak olaylarını motor yönetir)
      });
    });
    ctx.restore();
  }
  function vidaRozet(ctx, x, y, r) {   // mercan yuvarlak sayı kabarcığı, beyaz kenar
    ctx.save();
    ctx.fillStyle = 'rgba(43,74,107,0.25)'; ctx.beginPath(); ctx.arc(x, y + r * 0.12, r, 0, TAU); ctx.fill();
    ctx.fillStyle = LAC; ctx.beginPath(); ctx.arc(x, y, r * 1.06, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, r * 0.98, 0, TAU); ctx.fill();
    var g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r);
    g.addColorStop(0, '#ffb3a6'); g.addColorStop(1, '#ff6f5e');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 0.78, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(x - r * 0.25, y - r * 0.45, r * 0.25, r * 0.11, -0.5, 0, TAU); ctx.fill();
    ctx.restore();
  }

  // ================= ev (parça konmuşsa basılı tut) =================
  var TUT_SN = 0.6;
  function emekVar(o) {
    if (o.durum !== 'kur' && o.durum !== 'calis') return false;
    for (var i = 0; i < o.tepsi.length; i++) if (o.tepsi[i].kalan < o.tepsi[i].adet) return true;
    return false;
  }
  function evCiz(ctx, e, o, z) {
    var tut = ic.tut && ic.tut.ad === 'ev' ? ic.tut : null, dol = 0;
    if (tut) {
      dol = clamp((z - tut.t0) / TUT_SN, 0, 1);
      if (dol >= 1) { ic.tut = null; ic.tutGeri = null; ses('tik'); komut('ev'); return; }
    } else if (ic.tutGeri) {
      var gt = z - ic.tutGeri.t; dol = ic.tutGeri.p * (1 - ease(gt / 0.3));
      if (gt > 0.3) { ic.tutGeri = null; dol = 0; }
    }
    var p = tut ? 1 : basmaP('ev', z);
    var buy = tut ? 1 + 0.12 * ease((z - tut.t0) / 0.15) : 1, er = e.r * buy;
    atolyeDugme(ctx, e.x, e.y, er, 'mavi', p, gEv, 0.1);
    if (tut || dol > 0.001) {
      var rr = er * 1.3;
      ctx.save(); ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(43,74,107,0.35)'; ctx.lineWidth = er * 0.34; ctx.beginPath(); ctx.arc(e.x, e.y, rr, 0, TAU); ctx.stroke();
      var hg = ctx.createLinearGradient(e.x, e.y - rr, e.x, e.y + rr);
      hg.addColorStop(0, '#fffbe0'); hg.addColorStop(0.5, '#ffd45c'); hg.addColorStop(1, '#ffb93a');
      ctx.shadowColor = 'rgba(255,210,90,0.9)'; ctx.shadowBlur = er * 0.35;
      ctx.strokeStyle = hg; ctx.lineWidth = er * 0.26; ctx.beginPath(); ctx.arc(e.x, e.y, rr, -PI / 2, -PI / 2 + TAU * dol); ctx.stroke();
      ctx.restore();
    }
    var korumali = emekVar(o);
    hedefEkle('ev', e.x, e.y, e.r * 1.1, function (x, y, id) {
      if (!korumali) { komut('ev'); return; }
      ic.tut = { ad: 'ev', id: id, t0: simdi(), x: x, y: y, r: e.r }; ic.tutGeri = null; ses('tik');
    });
  }
  function tutBirak(id) {
    var t = ic.tut; if (!t || t.id !== id) return;
    ic.tutGeri = { t: simdi(), p: clamp((simdi() - t.t0) / TUT_SN, 0, 1) }; ic.tut = null;
  }

  // ================= Çalıştır (her zaman görünür; hazırsa nefes alır + buhar) =================
  function buhar(ctx, x, y, r, z) {
    for (var i = 0; i < 3; i++) {
      var ph = ((z * 0.55 + i / 3) % 1), a = Math.sin(ph * PI) * 0.7;
      var px = x + r * (0.7 + ph * 0.5) + Math.sin(z * 2 + i * 2) * r * 0.06, py = y - r * (0.95 + ph * 0.9), pr = r * (0.13 + ph * 0.22);
      ctx.fillStyle = 'rgba(255,255,255,' + a.toFixed(3) + ')'; ctx.strokeStyle = 'rgba(43,74,107,' + (a * 0.6).toFixed(3) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px, py, pr, 0, TAU); ctx.fill(); ctx.stroke();
    }
  }
  function calistirCiz(ctx, L, o, z) {
    var x = L.cal.x, y = L.cal.y, r = L.cal.r;
    if (o.durum === 'kazandi' || o.durum === 'bitti') return;
    if (o.durum === 'calis') {
      var kzA = 1 - (ic.kz || 0); if (kzA <= 0.02) return;   // kazanıyor: kırmızı düğme yok, dokunma hedefi de yok
      var ct = z - ic.calisT, gor = ease(ct / 0.18);
      ctx.save(); ctx.globalAlpha = (0.3 + 0.7 * gor) * kzA;
      atolyeDugme(ctx, x, y, r * 0.9, 'mercan', basmaP('sifirla', z), gDondur, 0);
      ctx.restore();
      if (ct > 0.3 && (ic.kz || 0) < 0.02) hedefEkle('sifirla', x, y, r * 1.1, function () { ses('tik'); komut('sifirla'); });
      return;
    }
    if (o.durum === 'hoppala' || !o.calistirVar) return;
    var hz = !!o.calistirHazir, nf = 0.5 - 0.5 * Math.cos(z * 3.0), s = hz ? 1 + 0.07 * nf : 1;
    ctx.save();
    if (hz) {
      var hl = ctx.createRadialGradient(x, y, r * 0.8, x, y, r * (1.5 + 0.15 * nf));
      hl.addColorStop(0, 'rgba(255,255,255,' + (0.45 + 0.25 * nf).toFixed(3) + ')'); hl.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = hl; ctx.beginPath(); ctx.arc(x, y, r * 1.7, 0, TAU); ctx.fill();
      buhar(ctx, x, y, r, z);
    }
    ctx.translate(x, y); ctx.scale(s, s); ctx.translate(-x, -y);
    atolyeDugme(ctx, x, y, r, 'yesil', basmaP('calistir', z), gTren, 0);
    ctx.restore();
    hedefEkle('calistir', x, y, r * 1.12, function () { ses('calistir'); komut('calistir'); });
  }

  // ================= Hoppala: yumuşak zıplayan yay, hafif sıcak örtü (sahne örtülmez, ceza yok) =================
  function hoppalaCiz(ctx, ew, eh, L, z) {
    var t = z - ic.hopT; if (t < 0 || t > 2.2) return;
    var a = t < 0.2 ? t / 0.2 : t > 1.8 ? 1 - (t - 1.8) / 0.4 : 1;
    ctx.save(); ctx.globalAlpha = clamp(a, 0, 1);
    var vg = ctx.createRadialGradient(ew / 2, eh / 2, Math.min(ew, eh) * 0.35, ew / 2, eh / 2, Math.max(ew, eh) * 0.75);
    vg.addColorStop(0, 'rgba(255,255,255,0)'); vg.addColorStop(1, 'rgba(255,200,190,0.25)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, ew, eh);
    var Y = L.odul, r = Y.r * 0.95, x = Y.x, y0 = Y.y + r * 0.6;
    var zip = Math.abs(Math.sin(t * 6)) * Math.exp(-t * 1.7) * r * 1.2;
    var yy = y0 - zip, ezil = 1 + Math.cos(t * 12) * 0.16 * Math.exp(-t * 2);
    ctx.save(); ctx.translate(x, y0 + r * 1.1);
    ctx.strokeStyle = LAC; ctx.lineWidth = r * 0.16; ctx.lineCap = 'round'; ctx.beginPath();
    var yuk = (r * 1.1 + zip) * ezil * 0.9;
    for (var i = 0; i <= 8; i++) ctx.lineTo((i % 2 ? 1 : -1) * r * 0.42, -i * yuk / 8);
    ctx.stroke(); ctx.strokeStyle = '#bfe3f7'; ctx.lineWidth = r * 0.07; ctx.stroke(); ctx.restore();
    var g = ctx.createRadialGradient(x - r * 0.3, yy - r * 0.35, r * 0.1, x, yy, r);
    g.addColorStop(0, '#fff3a0'); g.addColorStop(1, '#ffc23d');
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, yy, r * 0.86, 0, TAU); ctx.fill();
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, yy, r * 0.8, 0, TAU); ctx.fill();
    ctx.strokeStyle = LAC; ctx.lineWidth = r * 0.08; ctx.stroke();
    ctx.lineWidth = r * 0.06; ctx.lineCap = 'round';
    [-1, 1].forEach(function (k) {   // dönen şaşkın gözler
      ctx.beginPath();
      for (var j = 0; j < 22; j++) { var aa = j * 0.55 + t * 5 * k, rr = j / 22 * r * 0.16; ctx.lineTo(x + k * r * 0.28 + Math.cos(aa) * rr, yy - r * 0.12 + Math.sin(aa) * rr); }
      ctx.stroke();
    });
    ctx.beginPath(); ctx.arc(x, yy + r * 0.12, r * 0.3, 0.15 * PI, 0.85 * PI); ctx.stroke();
    for (var k = 0; k < 3; k++) { var a2 = t * 3 + k * TAU / 3; yildiz(ctx, x + Math.cos(a2) * r * 1.0, yy - r * 0.95 + Math.sin(a2) * r * 0.25, r * 0.2, a2); }
    ctx.restore();
  }

  // ================= Kazanma: tren bileti + büyük ileri + küçük tekrar =================
  function kazanmaCiz(ctx, ew, eh, L, o, z) {
    var t = z - ic.kazT, Y = L.odul, s = geriEase(t / 0.7);
    if (s > 0) {
      var sal = Math.sin(z * 2.2) * 0.06 * Math.exp(-Math.max(0, t - 0.7) * 0.6) + Math.sin(z * 1.3) * 0.02;
      var isik = ease(t / 0.5) * (0.55 + 0.15 * Math.sin(z * 2));
      ctx.save();
      var ig = ctx.createRadialGradient(Y.x, Y.y, Y.r * 0.4, Y.x, Y.y, Y.r * 1.5);
      ig.addColorStop(0, 'rgba(255,255,255,' + (0.7 * isik) + ')'); ig.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(Y.x, Y.y, Y.r * 1.5, 0, TAU); ctx.fill();
      ctx.translate(Y.x, Y.y - Y.r * 1.85); ctx.rotate(sal); ctx.scale(s, s); ctx.translate(-Y.x, -(Y.y - Y.r * 1.85));
      bilet(ctx, Y.x, Y.y, Y.r, z);
      ctx.restore();
    }
    // küçük yıldız serpintisi (bilet çevresinde, kısa ve yumuşak)
    if (t > 0.15 && t < 3.6) {
      var SR = Math.max(Y.r, 56 * L.u), Rr = rnd(4242), xmin = L.dik ? 0 : L.sahne.x + L.sahne.w + 6 * L.u;
      ctx.save();
      for (var q = 0; q < 16; q++) {
        var t0 = 0.2 + Rr() * 0.9, ang = -PI / 2 + (Rr() - 0.5) * 3.6, sp = (0.9 + Rr() * 1.3) * SR, tt = t - t0;
        var rs = (0.14 + Rr() * 0.14) * SR, ro = Rr() * 6;
        if (tt < 0) continue;
        var al = Math.min(1, tt / 0.12) * Math.max(0, 1 - tt / 1.7); if (al <= 0) continue;
        var px = Y.x + Math.cos(ang) * sp * tt * 1.3, py = Y.y + Math.sin(ang) * sp * tt * 1.3 + 0.9 * SR * tt * tt;
        px = Math.max(px, xmin + rs);
        ctx.globalAlpha = al; yildiz(ctx, px, py, rs, ro + tt * 3);
      }
      ctx.restore();
    }
    var gor = ease((t - 0.7) / 0.5); if (gor <= 0) return;   // kutlama önce, yeşil ok ~0,7 sn sonra yumuşakça büyüyerek gelir
    var nr = L.cal.r * 1.15, nx = L.cal.x, ny = L.cal.y, tr = L.tek.r, tx = L.tek.x, ty = L.tek.y, gorT = ease((t - 0.4) / 0.4);
    ctx.save(); ctx.globalAlpha = gor;
    var dy = (1 - gor) * 14 * L.u, gb = 0.55 + 0.45 * geriEase((t - 0.7) / 0.5);
    var nf = 0.5 - 0.5 * Math.cos(z * 3.4), nab = 1 + 0.08 * nf;
    var hl = ctx.createRadialGradient(nx, ny + dy, nr * 0.8, nx, ny + dy, nr * 1.7);
    hl.addColorStop(0, 'rgba(255,255,255,' + (0.5 + 0.25 * nf).toFixed(3) + ')'); hl.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = hl; ctx.beginPath(); ctx.arc(nx, ny + dy, nr * 1.8, 0, TAU); ctx.fill();
    ctx.save(); ctx.translate(nx, ny + dy); ctx.scale(nab * gb, nab * gb); ctx.translate(-nx, -(ny + dy));
    var okF = o.sonBolum ? gEv : function (c, x, y, k) { gOk(c, x + k * 0.08 * Math.max(0, Math.sin(z * 3 - 0.6)), y, k); };
    atolyeDugme(ctx, nx, ny + dy, nr, 'yesil', basmaP('sonraki', z), okF, 0);
    ctx.restore(); ctx.restore();
    if (gor > 0.6) hedefEkle('sonraki', nx, ny, nr * 1.1, function () { ses('tik'); komut(o.sonBolum ? 'ev' : 'sonraki'); });
  }

  // ================= İpucu ışığı + gösteren el (sahne koordinatı → ekran) =================
  function sahneEkran(K, x, y) { K = K || { s: 1, ox: 0, oy: 0 }; return { x: x * K.s + K.ox, y: y * K.s + K.oy, s: K.s }; }
  function ipucuCiz(ctx, o, L, z) {
    var p = o.ipucu; if (!p) { ic.ip = null; return; }
    if (!ic.ip || ic.ip.x !== p.x || ic.ip.y !== p.y) { ic.ip = { x: p.x, y: p.y }; ic.ipT = z; }
    var q = sahneEkran(o.K, p.x, p.y), R = Math.max(30 * L.u, (p.r || 60) * q.s), t = z - ic.ipT, f = ease(t / 0.5);
    var nf = 0.5 - 0.5 * Math.cos(z * 3.2);
    ctx.save(); ctx.globalAlpha = f;
    var g = ctx.createRadialGradient(q.x, q.y, R * 0.2, q.x, q.y, R * (1.5 + 0.2 * nf));
    g.addColorStop(0, 'rgba(255,250,200,' + (0.6 + 0.2 * nf).toFixed(3) + ')'); g.addColorStop(0.6, 'rgba(255,225,110,0.3)'); g.addColorStop(1, 'rgba(255,210,80,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q.x, q.y, R * 1.8, 0, TAU); ctx.fill();
    for (var i = 0; i < 2; i++) {   // yayılan yumuşak halka
      var ph = (z * 0.6 + i * 0.5) % 1;
      ctx.strokeStyle = 'rgba(255,255,255,' + ((1 - ph) * 0.95).toFixed(3) + ')'; ctx.lineWidth = Math.max(4, R * 0.11);
      ctx.beginPath(); ctx.arc(q.x, q.y, R * (0.6 + ph * 0.8), 0, TAU); ctx.stroke();
    }
    for (var k = 0; k < 4; k++) {   // yavaş dönen küçük yıldızlar
      var a2 = z * 0.9 + k * PI / 2, sr = R * 0.14 * (0.7 + 0.3 * Math.sin(z * 2 + k));
      yildiz(ctx, q.x + Math.cos(a2) * R * 0.95, q.y + Math.sin(a2) * R * 0.95, sr, a2);
    }
    ctx.restore();
  }
  function elCiz1(ctx, x, y, g, bas) {   // parmak ucu (x,y); g = boyut; bas: 0..1 basma
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.28); var k = 1 - 0.08 * bas; ctx.scale(k, k);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.fillStyle = 'rgba(43,74,107,0.2)'; ctx.beginPath(); ctx.ellipse(g * 0.12, g * 1.8, g * 0.6, g * 0.16, 0, 0, TAU); ctx.fill();
    var kum = ctx.createLinearGradient(-g * 0.5, 0, g * 0.5, 0); kum.addColorStop(0, '#d9ecfa'); kum.addColorStop(0.45, '#ffffff'); kum.addColorStop(1, '#cfe6f6');
    ctx.strokeStyle = LAC; ctx.lineWidth = Math.max(2.5, g * 0.09);
    yd(ctx, -g * 0.46, g * 1.35, g * 0.92, g * 0.42, g * 0.1); ctx.fillStyle = '#7fd8b4'; ctx.fill(); ctx.stroke();   // nane manşet
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, g * 1.56, g * 0.07, 0, TAU); ctx.fill();
    ctx.fillStyle = kum; yd(ctx, -g * 0.46, g * 0.62, g * 0.92, g * 0.8, g * 0.3); ctx.fill(); ctx.stroke();   // avuç
    for (var i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(g * (0.1 + i * 0.12), g * 0.66, g * 0.19, 0, TAU); ctx.fill(); ctx.stroke(); }   // kıvrık parmaklar
    ctx.beginPath(); ctx.ellipse(-g * 0.5, g * 0.98, g * 0.17, g * 0.3, 0.5, 0, TAU); ctx.fill(); ctx.stroke();   // başparmak
    yd(ctx, -g * 0.22, -g * 0.02, g * 0.36, g * 0.95, g * 0.18); ctx.fill(); ctx.stroke();   // işaret parmağı
    ctx.restore();
  }
  function elCiz(ctx, o, L, z) {
    var e = o.el; if (!e) { ic.el = null; return; }
    var key = e.x0 + ',' + e.y0 + ',' + e.x1 + ',' + e.y1;
    if (!ic.el || ic.el.key !== key) { ic.el = { key: key }; ic.elT = z; }
    var a = sahneEkran(o.K, e.x0, e.y0), b = sahneEkran(o.K, e.x1, e.y1), g = clamp(55 * a.s, 34 * L.u, 64 * L.u);
    var C = 3.6, t = ((z - ic.elT) % C), al, p, bas;
    if (t < 0.5) { al = ease(t / 0.4); p = 0; bas = 0; }
    else if (t < 0.8) { al = 1; p = 0; bas = ease((t - 0.5) / 0.3); }
    else if (t < 2.3) { al = 1; p = ease((t - 0.8) / 1.5); bas = 1; }
    else if (t < 2.7) { al = 1; p = 1; bas = 1 - ease((t - 2.3) / 0.4); }
    else { al = 1 - ease((t - 2.7) / 0.5); p = 1; bas = 0; }
    var x = a.x + (b.x - a.x) * p, y = a.y + (b.y - a.y) * p;
    ctx.save();
    ctx.setLineDash([g * 0.12, g * 0.3]); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,' + (0.9 * al).toFixed(3) + ')'; ctx.lineWidth = Math.max(4, g * 0.14);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.setLineDash([]);
    if (bas > 0.01) { ctx.fillStyle = 'rgba(255,225,110,' + (0.55 * bas * al).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(x, y, g * (0.4 + 0.3 * bas), 0, TAU); ctx.fill(); }
    ctx.globalAlpha = al; elCiz1(ctx, x, y, g, bas); ctx.restore();
  }

  // ================= ana çizim: ARAYUZ.ciz(ctx, ekranW, ekranH, d, zaman) =================
  A.ciz = function (ctx, ew, eh, d, zaman) {
    try {
      var o = oku(d), z = simdi();
      try { var FZ = global.FEZA; if (FZ && FZ.poz && !FZ.poz.__ar) { var f0 = FZ.poz, w0 = function (p) { ic.poz = p; return f0.apply(this, arguments); }; w0.__ar = 1; FZ.poz = w0; } } catch (e) { }
      var kzHedef = (o.durum === 'calis' && ic.poz === 'sevin') ? 1 : 0, kzDt = clamp(z - (ic.kzZ == null ? z : ic.kzZ), 0, 0.1);   // bölüm kendi sevincini başlattı: kazanma yaklaşıyor
      ic.kzOnce = ic.kz || 0; ic.kzZ = z; ic.kz = o.durum === 'kazandi' || o.durum === 'bitti' ? 0 : clamp((ic.kz || 0) + (kzHedef ? kzDt / 0.45 : -kzDt / 0.3), 0, 1);
      sonEw = ew; sonEh = eh;
      var L = duzen(ew, eh); sonU = L.u;
      if (o.durum !== ic.onceki) {
        if (o.durum === 'kazandi') { ic.kazT = z; ic.trT = z - (ic.kzOnce || 0) * 0.45; }   // önceden sönmüş tepsi geri gelmesin
        if (o.durum === 'kur' && (ic.onceki === 'kazandi' || ic.onceki === 'bitti' || ic.onceki === 'baslik' || ic.onceki === 'harita' || ic.onceki === '')) ic.kurT = z;
        if (o.durum === 'hoppala') ic.hopT = z;
        if (o.durum === 'calis') ic.calisT = z;
        if (o.durum !== 'kur' && o.durum !== 'calis') ic.tut = null;
        ic.onceki = o.durum;
      }
      hedefler = []; hedefZaman = z;
      if (o.durum === 'baslik' || o.durum === 'harita') return;   // başlık/harita: arayüz yok (TREN çizer)
      ctx.save();
      tepsiCiz(ctx, ew, eh, L, o, z);
      if (o.durum === 'kur' || o.durum === 'calis') { ipucuCiz(ctx, o, L, z); elCiz(ctx, o, L, z); }
      calistirCiz(ctx, L, o, z);
      evCiz(ctx, L.ev, o, z);
      hoppalaCiz(ctx, ew, eh, L, z);
      if (o.durum === 'kazandi' || o.durum === 'bitti') kazanmaCiz(ctx, ew, eh, L, o, z);
      ctx.restore();
    } catch (e) { hata('ciz', e); try { ctx.restore(); } catch (x) { } }
  };

  // ================= dokunma: ARAYUZ.dokun(tur, x, y, id) → true = arayüz yuttu (ekran pikseli) =================
  A.dokun = function (tur, x, y, id) {
    try {
      var z = simdi(); id = id == null ? 0 : id;
      if (tur === 'bas' || tur === 'tik') {
        if (z - hedefZaman > 0.5) return false;
        if (y >= sonEh - altYasak(sonU)) { yutulan[id] = true; return true; }   // alt yasak bölge: yalnız süs, dokunuş yutulur
        for (var i = hedefler.length - 1; i >= 0; i--) {
          var h = hedefler[i];
          if (icinde(h, x, y)) {
            basili.ad = h.ad; basili.t = z;
            var r = h.f(x, y, id);
            if (r !== 'birak') yutulan[id] = true;
            return true;
          }
        }
        var L = duzen(sonEw, sonEh);
        if (y >= L.bant.y && ic.onceki !== 'baslik' && ic.onceki !== 'harita') { yutulan[id] = true; return true; }   // tepsinin boş yeri: yut
        if (ic.onceki === 'kazandi' || ic.onceki === 'bitti') { yutulan[id] = true; return true; }
        return false;
      }
      if (ic.tut && ic.tut.id === id) {
        if (tur === 'birak') tutBirak(id);
        else if (tur === 'surukle') { var dx = x - ic.tut.x, dy = y - ic.tut.y; if (dx * dx + dy * dy > ic.tut.r * ic.tut.r * 2.6) tutBirak(id); }
      }
      if (yutulan[id]) { if (tur === 'birak') delete yutulan[id]; return true; }
      return false;
    } catch (e) { hata('dokun', e); return false; }
  };

  // ================= motorun sorguları =================
  A.tepsiNoktasi = function (tip) {   // ekran pikseli {x,y}: tepsideki yuvanın merkezi (?oto / el için)
    try {
      var L = duzen(sonEw, sonEh), o = oku(null), Y = yuvalarAl(L, Math.max(1, o.tepsi.length));
      for (var i = 0; i < o.tepsi.length; i++) if (o.tepsi[i].tip === tip && Y[i]) return { x: Y[i].x, y: Y[i].y };
      return { x: L.yuva.x + L.yuva.w / 2, y: L.yuva.y + L.yuva.h / 2 };
    } catch (e) { hata('tepsiNoktasi', e); return null; }
  };
  A.ikonCiz = function (ctx, tip, x, y, olcek) {   // tepsi simgesini (x,y)'de çiz (eşya tepsiye dönerken); olcek: yuva yarıçapına çarpan
    try {
      var L = duzen(sonEw, sonEh), o = oku(null), Y = yuvalarAl(L, Math.max(1, o.tepsi.length));
      var tt = typeof tip === 'object' ? tip : null, tp = tt ? tt.tip : tip;
      for (var i = 0; i < o.tepsi.length; i++) if (o.tepsi[i].tip === tp && Y[i]) { ikon(ctx, tt || o.tepsi[i], x, y, Y[i].r * (olcek || 1)); return true; }
    } catch (e) { hata('ikonCiz', e); }
    return false;
  };
  A.calistirNoktasi = function () { try { var L = duzen(sonEw, sonEh); return { x: L.cal.x, y: L.cal.y, r: L.cal.r }; } catch (e) { hata('calistirNoktasi', e); return null; } };
  A.sonrakiNoktasi = A.calistirNoktasi;   // kazanınca "sonraki" Çalıştır'ın yerinde
  A.tepsideMi = function (x, y) { try { var L = duzen(sonEw, sonEh); return y >= L.bant.y; } catch (e) { return false; } };   // parça tepsiye bırakıldı mı
  A.altYasakPx = function () { return altYasak(sonU); };
  A.hedefler = function () { return hedefler.map(function (h) { return { ad: h.ad, x: h.x, y: h.y, r: h.r }; }); };
})(window);
