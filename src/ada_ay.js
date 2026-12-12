/* Feza'nın Keşif Treni — Ay İstasyonu (sira 20, bölüm 96–100). Sözleşme: SPEC.md §3, PLAN100.md
   Kural: Ay'da yerçekimi azdır — her şey YAVAŞ düşer, tavşan YÜKSEĞE zıplar, top UZAĞA gider.
   Bölümlerin hepsi kendi belirli (rastgelesiz) benzetimimizle çalışır; ivme, motorun ay değerinden (O.motor.gravity) okunur.
   96 Havuca zıpla (kayayı basamak koy, tavşan iki yüksek zıplamayla çıkar)   97 Top uçuyor (kovayı topun düşeceği yere koy)
   98 Tüy ve taş (ikisini rafa koy, aynı anda düşer)   99 Sapan (çek, bırak; fenere ulaş)
   100 BÜYÜK FİNAL: ağır top hafif topu iter (çarpışma) → ay'da süzülür → düğme ısıtıcıyı yakar → sıcak hava balonu yükselip zili çalar */
(function (global) {
  'use strict';
  var KON = '#2b4a6b', TAU = Math.PI * 2;
  var GY = 860;               // ay yüzeyi (sahne y)
  var AYG = 0.00022;          // motor gravity.scale: normalin %22'si → 220 px/sn²
  var G0 = 220;
  var TS = 0.88;             // tavşan ölçeği

  function hata(k, e) { try { global.MF && MF.hata('ay ' + k, e); } catch (x) {} }
  function ef(O, tur, x, y, o) { try { O.efekt(tur, x, y, o || {}); } catch (e) {} }
  function ses(O, ad, g) { try { O.ses(ad, g); } catch (e) {} }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function es(t) { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }
  function kolayGeri(x) { var u = x - 1; return 1 + 2.7 * u * u * u + 1.7 * u * u; }
  function yuv(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function dist(ax, ay, bx, by) { var dx = ax - bx, dy = ay - by; return Math.sqrt(dx * dx + dy * dy); }

  /* ------------------------------------------------------------ küçük çizimler */
  function yildizYol(c, x, y, r, rot) {
    c.beginPath();
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5 + (rot || 0), rr = i % 2 ? r * 0.5 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    c.closePath();
  }
  function yildiz(c, x, y, r, renk, rot, kontur) {
    c.save(); c.lineJoin = 'round';
    yildizYol(c, x, y, r, rot);
    if (kontur) { c.fillStyle = renk; c.fill(); c.lineWidth = Math.max(2.4, r * 0.16); c.strokeStyle = KON; c.stroke(); c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.ellipse(x - r * 0.2, y - r * 0.3, r * 0.16, r * 0.09, -0.7, 0, TAU); c.fill(); }
    else { c.strokeStyle = renk; c.lineWidth = r * 0.34; c.stroke(); c.fillStyle = renk; c.fill(); }
    c.restore();
  }
  function isikNokta(c, x, y, r, a, renk) {   // yumuşak parlak yıldız noktası (tahmin yolu)
    var g = c.createRadialGradient(x, y, 0, x, y, r * 2.2); g.addColorStop(0, 'rgba(255,255,255,' + (0.9 * a).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 2.2, 0, TAU); c.fill();
    c.globalAlpha = Math.min(1, a + 0.15); yildiz(c, x, y, r, renk || '#fffbd0', 0, false); c.globalAlpha = 1;
  }
  function kalp(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = KON; c.fillStyle = '#ff6f8f';
    c.beginPath(); c.moveTo(0, 22); c.bezierCurveTo(-34, -2, -26, -30, -10, -28); c.bezierCurveTo(-3, -27, 0, -20, 0, -16);
    c.bezierCurveTo(0, -20, 3, -27, 10, -28); c.bezierCurveTo(26, -30, 34, -2, 0, 22); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(-12, -16, 6, 3.5, -0.7, 0, TAU); c.fill(); c.restore();
  }
  function yuzlu(c, x, y, r) {   // yüzlü sevimli yıldızın yüzü
    c.fillStyle = KON; c.beginPath(); c.arc(x - r * 0.22, y, r * 0.07, 0, TAU); c.arc(x + r * 0.22, y, r * 0.07, 0, TAU); c.fill();
    c.strokeStyle = KON; c.lineWidth = Math.max(1.6, r * 0.05); c.lineCap = 'round'; c.beginPath(); c.arc(x, y + r * 0.06, r * 0.14, 0.2, Math.PI - 0.2); c.stroke();
    c.fillStyle = 'rgba(255,120,150,0.5)'; c.beginPath(); c.arc(x - r * 0.4, y + r * 0.12, r * 0.09, 0, TAU); c.arc(x + r * 0.4, y + r * 0.12, r * 0.09, 0, TAU); c.fill();
  }

  /* ------------------------------------------------------------ AY TAVŞANI (kask takmış, kulakları kaskın üstünden çıkıyor)
     ayak tabanı (0,0); yüz sağa bakar (yon=-1 aynalar). o: {t, poz bekle|sevin|sasir|dusun, sq (-1 gerilir..1 ezilir), kol 0..1, ku -1..1, tekme 0..1, yon} */
  function tavsan(c, x, y, s, o) {
    o = o || {};
    var t = o.t || 0, poz = o.poz || 'bekle', yon = o.yon || 1, sq = o.sq || 0, kol = o.kol || 0, ku = o.ku || 0, tk = o.tekme || 0;
    var goz = (poz !== 'sevin' && (t % 4.3) < 0.13) ? 'kapali' : poz === 'sevin' ? 'mutlu' : poz === 'sasir' ? 'sasir' : poz === 'dusun' ? 'yukari' : 'normal';
    var hx = 6, hy = -138, i;
    c.save(); c.translate(x, y); c.scale(yon * s, s); c.lineJoin = 'round'; c.lineCap = 'round';
    c.scale(1 + 0.16 * sq, 1 - 0.16 * sq);
    c.strokeStyle = KON; c.lineWidth = 4;
    // sırt çantası + kuyruk
    c.fillStyle = '#b9a6ff'; yuv(c, -66, -112, 36, 64, 11); c.fill(); c.stroke();
    c.fillStyle = '#7fd8b4'; c.beginPath(); c.arc(-58, -92, 6.5, 0, TAU); c.fill(); c.lineWidth = 2.6; c.stroke(); c.lineWidth = 4;
    c.fillStyle = '#fff'; c.beginPath(); c.arc(-50, -34, 16, 0, TAU); c.fill(); c.stroke();
    // arka ayak
    c.beginPath(); c.ellipse(-26, -10, 30, 15, 0, 0, TAU); c.fill(); c.stroke();
    // gövde
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, -64, 50, 58, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#efeaff'; c.beginPath(); c.ellipse(10, -56, 30, 38, 0, 0, TAU); c.fill();
    yildiz(c, 14, -66, 11, '#ffd45c', 0, true);
    // kulaklar
    var kaAc = [-0.18, 0.2], kaX = [hx - 18, hx + 16], kaY = [hy - 34, hy - 38];
    for (i = 0; i < 2; i++) {
      c.save(); c.translate(kaX[i], kaY[i]); c.rotate(kaAc[i] - ku * 0.5 + Math.sin(t * 1.3 + i) * 0.03);
      c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, -50, 16, 56, 0, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = '#ffc1d6'; c.beginPath(); c.ellipse(0, -48, 8, 40, 0, 0, TAU); c.fill();
      c.restore();
    }
    // baş
    c.fillStyle = '#fff'; c.beginPath(); c.arc(hx, hy, 44, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,140,170,0.5)'; c.beginPath(); c.arc(hx - 27, hy + 13, 8.5, 0, TAU); c.arc(hx + 33, hy + 13, 8.5, 0, TAU); c.fill();
    // gözler
    var ex = [hx - 14, hx + 20], ey = hy - 3;
    c.fillStyle = KON; c.strokeStyle = KON;
    for (i = 0; i < 2; i++) {
      if (goz === 'normal') { c.beginPath(); c.ellipse(ex[i], ey, 6.5, 9.5, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ex[i] + 2, ey - 3.5, 2.6, 0, TAU); c.fill(); c.fillStyle = KON; }
      else if (goz === 'yukari') { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ex[i], ey, 8, 10, 0, 0, TAU); c.fill(); c.lineWidth = 2.6; c.stroke(); c.fillStyle = KON; c.beginPath(); c.arc(ex[i] + 3, ey - 4, 4.6, 0, TAU); c.fill(); }
      else if (goz === 'sasir') { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ex[i], ey, 9.5, 12, 0, 0, TAU); c.fill(); c.lineWidth = 2.6; c.stroke(); c.fillStyle = KON; c.beginPath(); c.arc(ex[i], ey, 3.6, 0, TAU); c.fill(); }
      else if (goz === 'mutlu') { c.lineWidth = 3.6; c.beginPath(); c.arc(ex[i], ey + 4, 8, Math.PI * 1.12, Math.PI * 1.88); c.stroke(); }
      else { c.lineWidth = 3.4; c.beginPath(); c.moveTo(ex[i] - 7, ey + 2); c.lineTo(ex[i] + 7, ey + 2); c.stroke(); }
    }
    // burun + ağız
    c.fillStyle = '#ff8fb0'; c.lineWidth = 2.4; c.strokeStyle = KON; c.beginPath(); c.ellipse(hx + 3, hy + 10, 5.5, 4, 0, 0, TAU); c.fill(); c.stroke();
    if (poz === 'sevin') { c.fillStyle = '#ff8a7a'; c.beginPath(); c.arc(hx + 3, hy + 14, 11, 0, Math.PI); c.closePath(); c.fill(); c.lineWidth = 2.6; c.stroke(); }
    else if (poz === 'sasir') { c.fillStyle = '#ff8a7a'; c.beginPath(); c.ellipse(hx + 3, hy + 21, 5, 6.5, 0, 0, TAU); c.fill(); c.stroke(); }
    else { c.lineWidth = 2.8; c.beginPath(); c.arc(hx + 3, hy + 11, 8, 0.3, Math.PI - 0.3); c.stroke(); }
    // kask
    c.beginPath(); c.arc(hx, hy, 60, 0, TAU); c.fillStyle = 'rgba(190,230,255,0.22)'; c.fill();
    c.lineWidth = 4; c.strokeStyle = 'rgba(43,74,107,0.9)'; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 7; c.beginPath(); c.arc(hx, hy, 48, 3.5, 4.35); c.stroke();
    c.lineWidth = 4; c.strokeStyle = KON;
    c.fillStyle = '#b9a6ff'; c.beginPath(); c.ellipse(hx, hy + 56, 40, 11, 0, 0, TAU); c.fill(); c.stroke();
    // kollar
    c.fillStyle = '#fff';
    for (i = 0; i < 2; i++) {
      c.save(); c.translate(i ? 30 : -26, -90); c.rotate(i ? 0.3 - kol * 2.9 : -0.2 + kol * 2.9 * 0.6);
      c.beginPath(); c.ellipse(0, 24, 11, 28, 0, 0, TAU); c.fill(); c.stroke(); c.restore();
    }
    // ön ayak (tekme: kalçadan öne-yukarı)
    c.save(); c.translate(22, -46); c.rotate(-tk * 1.15); c.translate(-22, 46);
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(32, -10, 30, 15, 0, 0, TAU); c.fill(); c.stroke(); c.restore();
    c.restore();
  }
  function golge(c, x, y, w, a) { c.fillStyle = 'rgba(43,74,107,' + (a == null ? 0.2 : a) + ')'; c.beginPath(); c.ellipse(x, y, w, w * 0.14, 0, 0, TAU); c.fill(); }

  function havuc(c, x, y, s, rot, tam) {   // tam=false: toprağa dikili (x,y toprak üstü); tam=true: bütün havuç, merkez (x,y)
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = KON; c.lineWidth = 4;
    if (!tam) { c.fillStyle = '#e4d9ff'; c.beginPath(); c.ellipse(0, 2, 46, 14, 0, 0, TAU); c.fill(); c.stroke(); }
    var oy = tam ? 36 : 0, i;
    c.fillStyle = '#7fd8b4';
    for (i = -1; i <= 1; i++) { c.save(); c.translate(0, -70 - oy + (tam ? 14 : 0) + (tam ? 0 : 0)); c.rotate(i * 0.42); c.beginPath(); c.ellipse(0, -26, 9, 28, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); }
    c.fillStyle = '#ff9a3c'; c.beginPath();
    if (tam) { c.moveTo(-22, -52); c.quadraticCurveTo(0, -76, 22, -52); c.quadraticCurveTo(26, -10, 4, 46); c.quadraticCurveTo(0, 54, -4, 46); c.quadraticCurveTo(-26, -10, -22, -52); }
    else { c.moveTo(-23, -2); c.lineTo(-25, -50); c.quadraticCurveTo(0, -76, 25, -50); c.lineTo(23, -2); c.quadraticCurveTo(0, 10, -23, -2); }
    c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = '#e27a1f'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-14, tam ? -34 : -36); c.lineTo(-4, tam ? -34 : -36); c.moveTo(6, tam ? -12 : -18); c.lineTo(16, tam ? -12 : -18); c.moveTo(-10, tam ? 6 : -4); c.lineTo(-2, tam ? 6 : -4); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.ellipse(-13, -42, 4, 11, 0.1, 0, TAU); c.fill();
    c.restore();
  }

  /* ay kayası (kutu), sütun, kova, toplar, tüy, taş */
  function kaya(c, x, yb, w, h, a) {   // taban orta (x,yb)
    c.save(); if (a != null) c.globalAlpha = a; c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = KON;
    c.fillStyle = '#b9a6ff'; yuv(c, x - w / 2, yb - h, w, h, 26); c.fill(); c.stroke();
    c.fillStyle = '#cdbfff'; yuv(c, x - w / 2 + 10, yb - h + 10, w - 20, h * 0.42, 18); c.fill();
    c.fillStyle = 'rgba(120,100,210,0.45)';
    c.beginPath(); c.ellipse(x - w * 0.18, yb - h * 0.32, w * 0.16, h * 0.07, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(x + w * 0.2, yb - h * 0.55, w * 0.12, h * 0.055, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(x + w * 0.12, yb - h * 0.16, w * 0.1, h * 0.04, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.6)'; yuv(c, x - w / 2 + 16, yb - h + 16, w * 0.38, 9, 4.5); c.fill();
    c.restore();
  }
  function sutun(c, x0, x1, top, a) {
    var w = x1 - x0, i;
    c.save(); c.lineJoin = 'round'; c.lineWidth = 4.5; c.strokeStyle = KON;
    c.fillStyle = '#cbbdf3'; yuv(c, x0, top, w, GY + 40 - top, 20); c.fill(); c.stroke();
    c.save(); yuv(c, x0, top, w, GY + 40 - top, 20); c.clip();
    c.strokeStyle = 'rgba(43,74,107,0.22)'; c.lineWidth = 3;
    for (i = 1; i < 7; i++) { c.beginPath(); c.moveTo(x0, top + i * 74); c.lineTo(x1, top + i * 74); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,0.28)'; c.fillRect(x0 + 12, top, 22, GY - top);
    c.fillStyle = 'rgba(120,100,210,0.35)';
    c.beginPath(); c.ellipse(x0 + w * 0.62, top + 150, 34, 12, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x0 + w * 0.3, top + 280, 26, 9, 0, 0, TAU); c.fill();
    c.restore();
    c.lineWidth = 4.5; c.strokeStyle = KON; c.fillStyle = '#efe7ff'; yuv(c, x0 - 12, top - 22, w + 24, 36, 16); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.7)'; yuv(c, x0 + 6, top - 15, w * 0.5, 7, 3.5); c.fill();
    c.restore();
  }
  function kova(c, x, y, s, icerik) {   // taban orta (x,y); icerik(c): arka kenar ile ön gövde arasına çizilir
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = 4; c.strokeStyle = KON;
    c.fillStyle = '#5fb995'; c.beginPath(); c.ellipse(0, -122, 102, 22, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#4aa07e'; c.beginPath(); c.ellipse(0, -118, 90, 16, 0, 0, TAU); c.fill();
    if (icerik) icerik(c);
    c.fillStyle = '#7fd8b4'; c.beginPath(); c.moveTo(-102, -122); c.lineTo(-68, -8); c.quadraticCurveTo(0, 14, 68, -8); c.lineTo(102, -122); c.quadraticCurveTo(0, -84, -102, -122); c.closePath(); c.fill(); c.stroke();
    c.save(); c.clip(); c.fillStyle = '#ffd45c'; c.fillRect(-110, -92, 220, 22); c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.moveTo(-80, -100); c.lineTo(-64, -20); c.lineTo(-48, -20); c.lineTo(-62, -100); c.closePath(); c.fill(); c.restore();
    c.beginPath(); c.moveTo(-102, -122); c.lineTo(-68, -8); c.quadraticCurveTo(0, 14, 68, -8); c.lineTo(102, -122); c.stroke();
    c.beginPath(); c.ellipse(0, -122, 102, 22, 0, 0.05, Math.PI - 0.05); c.strokeStyle = '#fff'; c.lineWidth = 7; c.stroke(); c.strokeStyle = KON; c.lineWidth = 4; c.stroke();
    c.restore();
  }
  function topCiz(c, x, y, r, rot, renk, ic) {
    c.save(); c.translate(x, y); c.lineJoin = 'round';
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = renk; c.fill();
    c.save(); c.clip(); c.rotate(rot || 0);
    for (var i = 0; i < 3; i++) { var a = i * 2.094; yildizYol(c, Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, r * 0.34, a); c.fillStyle = ic || 'rgba(255,255,255,0.7)'; c.fill(); }
    c.restore();
    c.lineWidth = 4; c.strokeStyle = KON; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(-r * 0.38, -r * 0.44, r * 0.2, r * 0.11, -0.7, 0, TAU); c.fill();
    c.restore();
  }
  function tuy(c, x, y, s, rot) {
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = 3.6; c.strokeStyle = KON;
    c.fillStyle = '#ffb3d1'; c.beginPath(); c.moveTo(-56, 0); c.bezierCurveTo(-40, -36, 30, -42, 70, -3); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ffd1e6'; c.beginPath(); c.moveTo(-56, 0); c.bezierCurveTo(-40, 32, 30, 38, 70, 3); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 2.4;
    for (var i = 0; i < 4; i++) { var u = -30 + i * 24; c.beginPath(); c.moveTo(u, -2); c.lineTo(u + 16, -20 + i * 2); c.moveTo(u, 2); c.lineTo(u + 16, 20 - i * 2); c.stroke(); }
    c.strokeStyle = KON; c.lineWidth = 4.6; c.beginPath(); c.moveTo(-86, 0); c.lineTo(72, 0); c.stroke();
    c.restore();
  }
  function tas(c, x, y, s, rot) {
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(s, s); c.lineJoin = 'round'; c.lineWidth = 4.2; c.strokeStyle = KON;
    var P = [[-36, 8], [-28, -22], [-6, -36], [24, -28], [38, -2], [30, 24], [4, 33], [-22, 28]];
    c.beginPath(); for (var i = 0; i < P.length; i++) c.lineTo(P[i][0], P[i][1]); c.closePath(); c.fillStyle = '#aab1d6'; c.fill(); c.stroke();
    c.fillStyle = '#c4cae8'; c.beginPath(); c.moveTo(-26, -4); c.lineTo(-20, -24); c.lineTo(-4, -30); c.lineTo(10, -20); c.lineTo(-8, -8); c.closePath(); c.fill();
    c.fillStyle = '#8f97c4'; c.beginPath(); c.ellipse(14, 8, 9, 5.5, 0.3, 0, TAU); c.fill(); c.beginPath(); c.ellipse(-12, 17, 6, 3.6, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(-16, -20, 7, 3.5, -0.6, 0, TAU); c.fill();
    c.restore();
  }
  function pad(c, x, y, r, bas, yanik, t) {   // y = zemin
    var dy = bas * 9;
    c.save(); c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = KON;
    golge(c, x, y + 4, r * 1.2, 0.16);
    c.fillStyle = '#9aa6e8'; c.beginPath(); c.moveTo(x - r * 1.1, y - 6); c.lineTo(x - r * 1.1, y - 22); c.ellipse(x, y - 22, r * 1.1, r * 0.3, 0, Math.PI, 0, true); c.lineTo(x + r * 1.1, y - 6); c.ellipse(x, y - 6, r * 1.1, r * 0.3, 0, 0, Math.PI); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#b9c3f5'; c.beginPath(); c.ellipse(x, y - 22, r * 1.1, r * 0.3, 0, 0, TAU); c.fill(); c.stroke();
    if (yanik) { var g = c.createRadialGradient(x, y - 24, r * 0.2, x, y - 24, r * 1.5); g.addColorStop(0, 'rgba(160,255,190,0.7)'); g.addColorStop(1, 'rgba(160,255,190,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y - 24, r * 1.5, 0, TAU); c.fill(); }
    c.fillStyle = yanik ? '#8ff0b6' : '#ffffff'; c.beginPath(); c.ellipse(x, y - 24 + dy, r * 0.82, r * 0.22, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(x - r * 0.3, y - 27 + dy, r * 0.22, r * 0.05, 0, 0, TAU); c.fill();
    c.restore();
  }
  function lamba(c, x, y, h, yanik, t) {
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    c.strokeStyle = KON; c.lineWidth = 15; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.stroke();
    c.strokeStyle = '#b9a6ff'; c.lineWidth = 8; c.stroke();
    if (yanik) { var g = c.createRadialGradient(x, y - h - 20, 6, x, y - h - 20, 90); g.addColorStop(0, 'rgba(255,240,150,0.85)'); g.addColorStop(1, 'rgba(255,240,150,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y - h - 20, 90, 0, TAU); c.fill(); }
    c.fillStyle = yanik ? '#fff1a0' : '#e8e4ff'; c.lineWidth = 4; c.strokeStyle = KON; c.beginPath(); c.arc(x, y - h - 20, 26, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.ellipse(x - 8, y - h - 28, 8, 4.5, -0.6, 0, TAU); c.fill();
    c.restore();
  }
  function zilYildiz(c, x, y, ip, r, sw, yanik, t) {   // (x,y) asılma noktası; ip uzunluğu; r yıldız yarıçapı
    c.save(); c.translate(x, y); c.rotate(sw || 0); c.lineJoin = 'round'; c.lineCap = 'round';
    c.strokeStyle = KON; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, ip); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 2.4; c.stroke();
    if (yanik) { var g = c.createRadialGradient(0, ip + r, r * 0.3, 0, ip + r, r * 2.6); g.addColorStop(0, 'rgba(255,240,150,0.9)'); g.addColorStop(1, 'rgba(255,240,150,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, ip + r, r * 2.6, 0, TAU); c.fill(); }
    yildiz(c, 0, ip + r, r, yanik ? '#fff3a0' : '#ffd45c', 0, true);
    c.fillStyle = '#ffb02e'; c.strokeStyle = KON; c.lineWidth = 3.4; c.beginPath(); c.arc(0, ip + r * 1.5, r * 0.2, 0, TAU); c.fill(); c.stroke();
    yuzlu(c, 0, ip + r * 1.02, r * 0.9);
    c.restore();
  }
  function bulut(c, x, y, s, a) {
    c.fillStyle = 'rgba(255,255,255,' + (a == null ? 0.9 : a) + ')'; c.beginPath(); c.arc(x, y, 44 * s, 0, TAU); c.arc(x + 56 * s, y + 10 * s, 34 * s, 0, TAU); c.arc(x - 54 * s, y + 14 * s, 30 * s, 0, TAU); c.arc(x + 20 * s, y - 24 * s, 34 * s, 0, TAU); c.fill();
  }

  /* sıcak hava balonu: (x,y) sepet tabanı. o: {t, alev 0..1, tav (içinde tavşan), zarf 0..1 (şişkinlik)} */
  function balon(c, x, y, s, o) {
    o = o || {}; var t = o.t || 0, alev = o.alev || 0, i;
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = KON; c.lineWidth = 4;
    // iplar
    c.lineWidth = 3.2; c.beginPath(); c.moveTo(-40, -56); c.lineTo(-56, -190); c.moveTo(40, -56); c.lineTo(56, -190); c.moveTo(-14, -60); c.lineTo(-20, -194); c.moveTo(14, -60); c.lineTo(20, -194); c.stroke();
    // zarf
    c.lineWidth = 4.2;
    c.beginPath(); c.moveTo(-58, -186); c.bezierCurveTo(-150, -232, -136, -380, 0, -414); c.bezierCurveTo(136, -380, 150, -232, 58, -186); c.closePath();
    c.fillStyle = '#ff8a7a'; c.fill();
    c.save(); c.clip();
    var cols = ['#ffd45c', '#7fd8b4', '#ff8a7a', '#b9a6ff', '#ffd45c', '#7fd8b4'];
    for (i = 0; i < 6; i++) { c.fillStyle = cols[i]; c.beginPath(); c.moveTo(-150 + i * 50, -420); c.quadraticCurveTo(-170 + i * 60, -300, -60 + i * 20, -186); c.lineTo(-30 + i * 20, -186); c.quadraticCurveTo(-100 + i * 50, -300, -100 + i * 50, -420); c.closePath(); }
    for (i = 0; i < 6; i++) { c.fillStyle = cols[i]; c.fillRect(-168 + i * 56, -430, 28, 260); }
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.ellipse(-58, -330, 20, 60, 0.25, 0, TAU); c.fill();
    if (alev > 0) { var gl = c.createRadialGradient(0, -230, 10, 0, -230, 150); gl.addColorStop(0, 'rgba(255,230,140,' + (0.65 * alev).toFixed(3) + ')'); gl.addColorStop(1, 'rgba(255,230,140,0)'); c.fillStyle = gl; c.fillRect(-170, -430, 340, 260); }
    c.restore();
    c.beginPath(); c.moveTo(-58, -186); c.bezierCurveTo(-150, -232, -136, -380, 0, -414); c.bezierCurveTo(136, -380, 150, -232, 58, -186); c.closePath(); c.stroke();
    c.fillStyle = '#fff'; yuv(c, -62, -192, 124, 12, 6); c.fill(); c.stroke();
    // ısıtıcı + alev
    c.fillStyle = '#9aa6e8'; yuv(c, -9, -108, 18, 34, 6); c.fill(); c.lineWidth = 3.4; c.stroke();
    if (alev > 0) {
      var fh = (34 + Math.sin(t * 16) * 4) * alev;
      c.beginPath(); c.moveTo(-12, -108); c.quadraticCurveTo(-18, -108 - fh * 0.6, 0, -108 - fh * 1.5); c.quadraticCurveTo(18, -108 - fh * 0.6, 12, -108); c.closePath();
      c.fillStyle = '#ffb02e'; c.fill(); c.lineWidth = 3; c.stroke();
      c.fillStyle = '#fff1a0'; c.beginPath(); c.moveTo(-6, -110); c.quadraticCurveTo(-9, -110 - fh * 0.4, 0, -108 - fh * 0.9); c.quadraticCurveTo(9, -110 - fh * 0.4, 6, -110); c.closePath(); c.fill();
    }
    // tavşan (sepetin içinde)
    if (o.tav) tavsan(c, 0, -4, 0.56, { t: t, poz: o.poz || 'bekle', kol: o.kol || 0, yon: o.yon || 1 });
    // sepet ön yüzü
    c.lineWidth = 4; c.fillStyle = '#b9a6ff'; yuv(c, -48, -58, 96, 58, 14); c.fill(); c.stroke();
    c.fillStyle = '#d8ccff'; yuv(c, -40, -52, 80, 16, 8); c.fill();
    c.fillStyle = '#fff'; yuv(c, -54, -64, 108, 14, 7); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.45)'; yuv(c, -36, -28, 34, 8, 4); c.fill();
    c.restore();
  }

  /* sapan (Y biçimli, pastel); (ax,ay) = lastiğin durduğu nokta; kol uçları ±36, -34; top (bx,by) çekilmiş yerde */
  function sapanTaban(c, ax, ay, k) {
    k = k || 1;
    var ty = ay + 46 * k;
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = KON; c.lineWidth = 4.5;
    c.fillStyle = '#cbbdf3'; c.beginPath(); c.moveTo(ax - 34 * k, ty); c.lineTo(ax - 58 * k, GY + 20); c.lineTo(ax + 58 * k, GY + 20); c.lineTo(ax + 34 * k, ty); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.3)'; c.beginPath(); c.moveTo(ax - 26 * k, ty + 14); c.lineTo(ax - 40 * k, GY - 10); c.lineTo(ax - 28 * k, GY - 10); c.lineTo(ax - 16 * k, ty + 14); c.closePath(); c.fill();
    c.fillStyle = '#efe7ff'; yuv(c, ax - 46 * k, ty - 12 * k, 92 * k, 28 * k, 12 * k); c.fill(); c.stroke();
    c.save(); c.translate(ax, ay); c.scale(k, k);
    c.strokeStyle = KON; c.lineWidth = 26; c.beginPath(); c.moveTo(0, 40); c.lineTo(0, 6); c.lineTo(-40, -36); c.moveTo(0, 6); c.lineTo(40, -36); c.stroke();
    c.strokeStyle = '#7fd8b4'; c.lineWidth = 15; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 4; c.beginPath(); c.moveTo(-5, 34); c.lineTo(-5, 8); c.lineTo(-37, -32); c.stroke();
    c.fillStyle = '#ffd45c'; c.strokeStyle = KON; c.lineWidth = 3.4; c.beginPath(); c.arc(-40, -36, 9, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.arc(40, -36, 9, 0, TAU); c.fill(); c.stroke();
    c.restore();
    c.restore();
  }
  function sapanLastik(c, ax, ay, bx, by, k) {
    k = k || 1;
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    var germe = Math.max(0, Math.min(1, dist(ax, ay, bx, by) / 170));
    c.strokeStyle = KON; c.lineWidth = 12 - germe * 4; c.beginPath(); c.moveTo(ax - 40 * k, ay - 36 * k); c.lineTo(bx, by); c.lineTo(ax + 40 * k, ay - 36 * k); c.stroke();
    c.strokeStyle = '#ff8fb0'; c.lineWidth = 7 - germe * 3; c.stroke();
    c.restore();
  }

  /* ------------------------------------------------------------ düşünce balonu */
  var BULUT = [[-40, 4, 28], [-16, -14, 34], [18, -16, 34], [42, 2, 28], [-18, 14, 27], [18, 14, 27], [0, 0, 32]];
  function dusBalon(c, cx, cy, s, tx, ty, t, alfa, ic) {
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
    if (ic) { c.save(); try { ic(c, t); } catch (e) { hata('balonIc', e); } c.restore(); }
    c.restore();
  }

  /* ------------------------------------------------------------ arka plan: yumuşak lacivert-lila gök, sevimli yıldızlar, pastel Dünya, ay yüzeyi */
  var onb = { c: null, k: '' };
  var arkaN = 1;   // arka plan hangi bölüm için çiziliyor (istasyonun yeri bölüme göre)
  function tepeSirasi(g, vx0, vx1, bas, amp, renk, f, a, alt) {
    g.fillStyle = renk; g.beginPath(); g.moveTo(vx0, alt);
    for (var x = vx0; x <= vx1 + 30; x += 30) g.lineTo(x, bas - amp * (0.5 + 0.5 * Math.sin(x / f + a)));
    g.lineTo(vx1 + 30, alt); g.closePath(); g.fill();
  }
  function dunya(g, x, y, r) {
    g.save(); g.translate(x, y); g.lineJoin = 'round';
    var sg = g.createRadialGradient(0, 0, r * 0.9, 0, 0, r * 1.5); sg.addColorStop(0, 'rgba(200,235,255,0.55)'); sg.addColorStop(1, 'rgba(200,235,255,0)');
    g.fillStyle = sg; g.beginPath(); g.arc(0, 0, r * 1.5, 0, TAU); g.fill();
    g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fillStyle = '#7fc9ff'; g.fill();
    g.save(); g.clip();
    g.fillStyle = '#9be8b0';
    g.beginPath(); g.ellipse(-r * 0.3, -r * 0.2, r * 0.32, r * 0.42, 0.5, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(r * 0.45, r * 0.25, r * 0.28, r * 0.2, -0.4, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(-r * 0.1, r * 0.62, r * 0.22, r * 0.12, 0.2, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.85)';
    g.beginPath(); g.ellipse(r * 0.1, -r * 0.55, r * 0.4, r * 0.1, -0.2, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(r * 0.4, r * 0.0, r * 0.3, r * 0.08, 0.3, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(-r * 0.45, r * 0.42, r * 0.3, r * 0.08, -0.3, 0, TAU); g.fill();
    var sh = g.createLinearGradient(-r, -r, r, r); sh.addColorStop(0.5, 'rgba(60,90,200,0)'); sh.addColorStop(1, 'rgba(60,90,200,0.3)'); g.fillStyle = sh; g.fillRect(-r, -r, r * 2, r * 2);
    g.restore();
    g.lineWidth = 4.5; g.strokeStyle = KON; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.ellipse(-r * 0.45, -r * 0.5, r * 0.18, r * 0.09, -0.8, 0, TAU); g.fill();
    g.restore();
  }
  function istasyon(g, x, y, s) {   // uzaktaki sevimli ay istasyonu (kubbe + anten + güneş paneli)
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = KON; g.lineWidth = 4;
    g.strokeStyle = KON; g.lineWidth = 10; g.beginPath(); g.moveTo(150, -20); g.lineTo(150, -190); g.stroke(); g.strokeStyle = '#d8ccff'; g.lineWidth = 5; g.stroke();
    g.fillStyle = '#ff8fb0'; g.strokeStyle = KON; g.lineWidth = 3.4; g.beginPath(); g.arc(150, -196, 11, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = '#9fd4ff'; yuv(g, 188, -120, 120, 70, 8); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 2.6; for (var i = 1; i < 4; i++) { g.beginPath(); g.moveTo(188 + i * 30, -120); g.lineTo(188 + i * 30, -50); g.stroke(); } g.beginPath(); g.moveTo(188, -85); g.lineTo(308, -85); g.stroke();
    g.strokeStyle = KON; g.lineWidth = 8; g.beginPath(); g.moveTo(170, -30); g.lineTo(188, -60); g.stroke();
    g.fillStyle = '#cfc4fb'; g.lineWidth = 4; g.strokeStyle = KON; g.beginPath(); g.moveTo(-130, 0); g.lineTo(-130, -40); g.arc(0, -40, 130, Math.PI, 0); g.lineTo(130, 0); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(-52, -78, 17, 0, TAU); g.arc(0, -96, 17, 0, TAU); g.arc(52, -78, 17, 0, TAU); g.fill();
    g.strokeStyle = KON; g.lineWidth = 3; g.beginPath(); g.arc(-52, -78, 17, 0, TAU); g.stroke(); g.beginPath(); g.arc(0, -96, 17, 0, TAU); g.stroke(); g.beginPath(); g.arc(52, -78, 17, 0, TAU); g.stroke();
    g.fillStyle = '#7fd8b4'; yuv(g, -26, -44, 52, 44, 12); g.fill(); g.lineWidth = 3.4; g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.ellipse(-60, -128, 30, 9, -0.5, 0, TAU); g.fill();
    g.restore();
  }
  function istasyonYer(solKenar) {   // uzaktaki istasyon: Feza'nın başının arkasında kalmasın, dikeyde sol kenara kırpılmasın
    if (arkaN === 5) return null;   // final sahnesi kalabalık (rampa solda): istasyon çizilmez
    var sc = 0.7, x = 330, min = solKenar + 130 * sc + 40;   // kubbenin sol ucu görünür olsun
    if (x < min) x = min;
    return { x: x, s: sc };
  }
  function tasBlok(g, x, y, r) {   // küçük yuvarlak kaya (taban orta x,y)
    g.save(); g.translate(x, y); g.lineJoin = 'round';
    g.fillStyle = 'rgba(43,74,107,0.16)'; g.beginPath(); g.ellipse(4, 3, r * 1.25, r * 0.28, 0, 0, TAU); g.fill();
    g.fillStyle = '#cbbdf0'; g.strokeStyle = KON; g.lineWidth = 3.4;
    g.beginPath(); g.moveTo(-r * 1.1, 0); g.quadraticCurveTo(-r * 1.2, -r * 0.9, -r * 0.2, -r * 1.0); g.quadraticCurveTo(r * 0.9, -r * 1.05, r * 1.1, 0); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.65)'; g.beginPath(); g.ellipse(-r * 0.4, -r * 0.62, r * 0.32, r * 0.14, -0.4, 0, TAU); g.fill();
    g.restore();
  }
  function ayak(g, x, y, n, yon) {   // Feza ve tavşanın bot izleri
    g.save(); g.fillStyle = 'rgba(160,140,215,0.55)';
    for (var i = 0; i < n; i++) { g.beginPath(); g.ellipse(x + i * 46 * yon, y + (i % 2 ? 9 : -9), 11, 6, 0.15, 0, TAU); g.fill(); }
    g.restore();
  }
  function gezgin(g, x, y, k) {   // sevimli ay gezgin aracı (tekerlek tabanı y)
    g.save(); g.translate(x, y); g.scale(k, k); g.lineJoin = 'round'; g.lineCap = 'round';
    g.fillStyle = 'rgba(43,74,107,0.18)'; g.beginPath(); g.ellipse(0, 4, 100, 12, 0, 0, TAU); g.fill();
    g.strokeStyle = KON; g.lineWidth = 4;
    g.beginPath(); g.moveTo(52, -52); g.lineTo(78, -112); g.stroke();   // anten
    g.fillStyle = '#ff8fb0'; g.beginPath(); g.arc(78, -116, 9, 0, TAU); g.fill(); g.lineWidth = 3.4; g.stroke();
    g.fillStyle = '#7fd8b4'; g.lineWidth = 4; yuv(g, -78, -78, 156, 46, 18); g.fill(); g.stroke();
    g.fillStyle = '#ffe9a8'; yuv(g, -26, -112, 60, 38, 14); g.fill(); g.stroke();
    g.fillStyle = '#9fd4ff'; yuv(g, -18, -105, 44, 24, 9); g.fill();
    g.fillStyle = KON; g.beginPath(); g.arc(-6, -94, 3.4, 0, TAU); g.arc(14, -94, 3.4, 0, TAU); g.fill();
    g.strokeStyle = KON; g.lineWidth = 2.6; g.beginPath(); g.arc(4, -92, 6, 0.3, Math.PI - 0.3); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.7)'; yuv(g, -66, -72, 52, 8, 4); g.fill();
    yildiz(g, 52, -56, 10, '#ffd45c', 0, true);
    var wx = [-52, 0, 52];
    for (var i = 0; i < 3; i++) {
      g.fillStyle = '#b9a6ff'; g.strokeStyle = KON; g.lineWidth = 4; g.beginPath(); g.arc(wx[i], -20, 21, 0, TAU); g.fill(); g.stroke();
      g.fillStyle = '#f2ecff'; g.beginPath(); g.arc(wx[i], -20, 8, 0, TAU); g.fill(); g.lineWidth = 2.4; g.stroke();
    }
    g.restore();
  }
  function arkaBoya(g, W, H, K) {
    var s = K.s, ox = K.ox, oy = K.oy, yG = oy + GY * s;
    var vx0 = -ox / s - 80, vx1 = (W - ox) / s + 80, vy0 = -oy / s - 40, i, r = MF.rnd(2077);
    var gr = g.createLinearGradient(0, 0, 0, yG);
    gr.addColorStop(0, '#4a58b4'); gr.addColorStop(0.45, '#7b82de'); gr.addColorStop(0.8, '#b5a8f0'); gr.addColorStop(1, '#dccffb');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.save(); g.setTransform(s, 0, 0, s, ox, oy);
    // küçük yıldızlar
    var n = Math.round((vx1 - vx0) * (GY - vy0) / 9000);
    for (i = 0; i < n; i++) {
      var x = vx0 + r() * (vx1 - vx0), y = vy0 + r() * (GY - 140 - vy0), z = r(), tip = r();
      var a = 0.45 + 0.5 * (1 - (y - vy0) / (GY - vy0));
      g.globalAlpha = a;
      if (tip < 0.25) yildiz(g, x, y, 4 + z * 5, '#fff6c8', r() * 1.2, false);
      else { g.fillStyle = tip < 0.6 ? '#ffffff' : tip < 0.8 ? '#ffe3f1' : '#e0ecff'; g.beginPath(); g.arc(x, y, 1.6 + z * 2.4, 0, TAU); g.fill(); }
    }
    g.globalAlpha = 1;
    // büyük yüzlü yıldızlar
    var BY = [[330, 150, 26, '#ffe9a0'], [700, 70, 20, '#ffd1e6'], [1060, 250, 22, '#d2f5e4'], [1530, 330, 24, '#ffe9a0'], [-120, 210, 24, '#ffd1e6'], [1800, 150, 22, '#d9ceff']];
    for (i = 0; i < BY.length; i++) { yildiz(g, BY[i][0], BY[i][1], BY[i][2], BY[i][3], 0.1 * i, true); yuzlu(g, BY[i][0], BY[i][1] + 2, BY[i][2]); }
    dunya(g, Math.max(330, vx0 + 235), 170, 86);
    // uzak tepeler + istasyon
    tepeSirasi(g, vx0, vx1, GY - 190, 90, '#8a90e6', 230, 0.8, GY + 20);
    var ist = istasyonYer(vx0 + 80);
    if (ist) istasyon(g, ist.x, GY - 120, ist.s);
    tepeSirasi(g, vx0, vx1, GY - 120, 70, '#a39cf0', 190, 2.2, GY + 20);
    tepeSirasi(g, vx0, vx1, GY - 60, 40, '#c1b4f6', 150, 4.1, GY + 20);
    // zemin
    var zg = g.createLinearGradient(0, GY, 0, GY + 360); zg.addColorStop(0, '#f6f1ff'); zg.addColorStop(1, '#d6c9f6');
    g.fillStyle = zg; g.fillRect(vx0, GY, vx1 - vx0, 600);
    g.fillStyle = KON; g.fillRect(vx0, GY - 2, vx1 - vx0, 4.5);
    g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(vx0, GY + 3, vx1 - vx0, 7);
    // kraterler ve çakıllar
    for (i = 0; i < 9; i++) {
      var cx = vx0 + 40 + i * ((vx1 - vx0) / 9) + r() * 60, cy = GY + 50 + r() * 70, rx = 70 + r() * 70, ry = 14 + r() * 12;
      g.fillStyle = '#e4d9fb'; g.strokeStyle = 'rgba(43,74,107,0.45)'; g.lineWidth = 3; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); g.fill(); g.stroke();
      g.fillStyle = '#cdbff0'; g.beginPath(); g.ellipse(cx, cy + ry * 0.18, rx * 0.8, ry * 0.7, 0, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 4; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, Math.PI * 1.05, Math.PI * 1.55); g.stroke();
    }
    for (i = 0; i < 12; i++) {
      var px = vx0 + r() * (vx1 - vx0), py = GY + 24 + r() * 110, pr = 6 + r() * 8;
      g.fillStyle = '#c9bdee'; g.strokeStyle = 'rgba(43,74,107,0.6)'; g.lineWidth = 2.6; g.beginPath(); g.ellipse(px, py, pr * 1.4, pr, 0, 0, TAU); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.ellipse(px - pr * 0.4, py - pr * 0.35, pr * 0.4, pr * 0.2, -0.4, 0, TAU); g.fill();
    }
    // yakın zemin: perspektifle büyüyen kraterler, kayalar, izler ve sevimli gezgin araç (tepsi yokken alt kısım boş kalmasın)
    var vy1 = (H - oy) / s + 80, rw = vx1 - vx0, row = 0;
    for (var yy = GY + 190; yy < vy1; yy += 120 + row * 18, row++) {
      var nk = Math.max(2, Math.round(rw / 330));
      for (i = 0; i < nk; i++) {
        var kx = vx0 + (i + 0.15 + r() * 0.7) * (rw / nk), ky = yy + r() * 40 - 20, krx = 80 + r() * 60 + row * 14, kry = krx * (0.17 + r() * 0.04);
        g.fillStyle = '#e8defc'; g.strokeStyle = 'rgba(43,74,107,0.4)'; g.lineWidth = 3; g.beginPath(); g.ellipse(kx, ky, krx, kry, 0, 0, TAU); g.fill(); g.stroke();
        g.fillStyle = '#d3c6f2'; g.beginPath(); g.ellipse(kx, ky + kry * 0.2, krx * 0.8, kry * 0.68, 0, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 4; g.beginPath(); g.ellipse(kx, ky, krx, kry, 0, Math.PI * 1.05, Math.PI * 1.55); g.stroke();
      }
    }
    var KY = [[560, 70, 34], [1010, 130, 26], [1450, 60, 30], [-60, 110, 30], [1760, 120, 36], [230, 160, 22]];
    for (i = 0; i < KY.length; i++) tasBlok(g, KY[i][0], GY + KY[i][1] + 10, KY[i][2]);
    ayak(g, 330, GY + 112, 7, 1);
    gezgin(g, 1230, GY + 158, 0.86);
    // minik bayrak (sağ kenara kırpılacaksa hiç çizilmez)
    if (1580 + 90 < vx1 - 30) { g.save(); g.translate(1580, GY + 2); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = KON; g.lineWidth = 9; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -150); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke();
    g.fillStyle = '#7fd8b4'; g.lineWidth = 3.6; g.strokeStyle = KON; g.beginPath(); g.moveTo(3, -148); g.lineTo(70, -132); g.lineTo(3, -112); g.closePath(); g.fill(); g.stroke(); yildiz(g, 26, -131, 9, '#fff3a0', 0, false); g.restore(); }
    g.restore();
  }
  function arkaCiz(ctx, W, H, K, t) {
    var key = arkaN + '|' + W + 'x' + H + ':' + Math.round(K.s * 1000) + ':' + Math.round(K.ox) + ':' + Math.round(K.oy);
    if (onb.k !== key) { var c = document.createElement('canvas'); c.width = W; c.height = H; arkaBoya(c.getContext('2d'), W, H, K); onb.c = c; onb.k = key; }
    ctx.drawImage(onb.c, 0, 0);
    var s = K.s, ox = K.ox, oy = K.oy, r = MF.rnd(913), i;
    ctx.save(); ctx.setTransform(s, 0, 0, s, ox, oy);
    var vx0 = -ox / s, vx1 = (W - ox) / s;
    for (i = 0; i < 14; i++) {   // yavaşça yanıp sönen yıldızlar
      var x = vx0 + r() * (vx1 - vx0), y = -oy / s + r() * (GY - 200 + oy / s), ph = r() * 6.3, z = 6 + r() * 6;
      var k = 0.55 + 0.45 * Math.sin(t * 0.9 + ph);
      ctx.globalAlpha = 0.35 + 0.5 * k; yildiz(ctx, x, y, z * (0.8 + 0.3 * k), '#fff9d6', ph, false);
    }
    for (i = 0; i < 9; i++) {    // yavaşça düşen yıldız tozu (ay'da her şey yavaş düşer)
      var x0 = vx0 + r() * (vx1 - vx0), ph2 = r() * 500, sp = 9 + r() * 7, zz = 4 + r() * 4;
      var top0 = -oy / s, yy = top0 + (ph2 + t * sp) % (GY - 80 - top0);
      ctx.globalAlpha = 0.5; ctx.fillStyle = ['#ffe9a0', '#ffd1e6', '#d2f5e4', '#e0ecff'][i % 4];
      ctx.beginPath(); ctx.arc(x0 + Math.sin(t * 0.3 + ph2) * 14, yy, zz * 0.5, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.restore();
  }

  /* ------------------------------------------------------------ ortak oyun yardımcıları */
  function gOku(O) { try { var m = O.motor; if (m && m.gravity) return m.gravity.y * m.gravity.scale * 1e6; } catch (e) {} return G0; }
  var LV = {};

  /* eşya çizimi (tepsi simgesi + elde taşınan + sahnedeki). (x,y) merkez */
  function esyaCiz(c, tip, x, y, s) {
    s = s || 1;
    if (tip === 'ay_kutu') kaya(c, x, y + 47 * s, 80 * s, 94 * s);
    else if (tip === 'ay_kova') kova(c, x, y + 56 * s, 0.56 * s);
    else if (tip === 'ay_tuy') tuy(c, x, y, 0.8 * s, -0.35);
    else if (tip === 'ay_tas') tas(c, x, y, 1.0 * s, 0);
    else if (tip === 'ay_agir') topCiz(c, x, y, 52 * s, 0.3, '#6b7fd7', '#c9d4ff');
    else if (tip === 'ay_hafif') topCiz(c, x, y, 30 * s, 0.3, '#ffe27a', '#ffffff');
    else if (tip === 'ay_balon') balon(c, x, y + 44 * s, 0.17 * s, {});
  }
  function tepsiIkon(tip) {
    return function (ctx, r) {
      var k = r / 60; ctx.save(); ctx.scale(k, k);
      esyaCiz(ctx, tip, 0, 0, tip === 'ay_kutu' ? 1.0 : 1.0);
      ctx.restore();
    };
  }
  function elCiz(d, c) {
    if (!d.el) return;
    c.save(); c.shadowColor = 'rgba(0,0,0,0.25)'; c.shadowBlur = 12; c.shadowOffsetY = 8;
    var e = d.el, s = e.tip === 'ay_kutu' ? 1.5 : e.tip === 'ay_kova' ? 1.6 : e.tip === 'ay_balon' ? 2.2 : 1.35;
    esyaCiz(c, e.tip, e.x, e.y - 10, s);
    c.restore();
  }
  function okla(c, x, y, t) {
    var b = Math.sin(t * 3.5) * 7;
    c.save(); c.translate(x, y - 20 + b); c.scale(1.4, 1.4); c.fillStyle = '#ffb02e'; c.strokeStyle = KON; c.lineWidth = 4; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-18, -22); c.lineTo(18, -22); c.lineTo(18, 0); c.lineTo(32, 0); c.lineTo(0, 34); c.lineTo(-32, 0); c.lineTo(-18, 0); c.closePath(); c.fill(); c.stroke(); c.restore();
  }
  function yuvaIsaret(c, s, t, hayalet) {   // boş yuva: kesikli halka + silik hayalet eşya + ok
    c.save();
    var pu = 0.55 + 0.45 * Math.sin(t * 4);
    c.setLineDash([14, 10]); c.lineDashOffset = -t * 10; c.lineWidth = 6; c.strokeStyle = 'rgba(255,220,90,' + (0.55 + 0.4 * pu).toFixed(3) + ')'; c.fillStyle = 'rgba(255,245,170,0.28)';
    c.beginPath(); c.arc(s.x, s.y, s.ir || 70, 0, TAU); c.fill(); c.stroke(); c.setLineDash([]);
    if (hayalet) { c.globalAlpha = 0.3; hayalet(c); c.globalAlpha = 1; }
    c.restore();
    okla(c, s.x, s.y - (s.ir || 70) - 10, t);
  }
  function izEkle(d, x, y, ren, boy) { d.izler.push({ x: x, y: y, t: 0, r: boy || 9, ren: ren || '#fff3a0' }); if (d.izler.length > 40) d.izler.shift(); }
  function izGuncelle(d, dt) { for (var i = d.izler.length - 1; i >= 0; i--) { d.izler[i].t += dt; if (d.izler[i].t > 1.5) d.izler.splice(i, 1); } }
  function izCiz(d, c) {
    for (var i = 0; i < d.izler.length; i++) {
      var z = d.izler[i], u = z.t / 1.5; if (u >= 1) continue;
      c.globalAlpha = 0.85 * (1 - u); yildiz(c, z.x, z.y + u * 26, z.r * (1 - 0.5 * u), z.ren, z.t * 2, false);
    }
    c.globalAlpha = 1;
  }
  function tz(d, id) { var t0 = d.tp[id]; if (t0 == null) return 0; var u = d.t - t0; if (u > 1.1) return 0; return Math.abs(Math.sin(u * 10)) * 26 * (1 - u / 1.1); }

  /* ------------------------------------------------------------ hedef balonu (düşünce) */
  function hedefKur(d, k) {
    d.h = { tx: k.tx, ty: k.ty, bx: k.bx, by: k.by, bs: 2.0, mx: k.mx, my: k.my, ms: 1.0, gx: k.gx, gy: k.gy, gr: k.gr || 230, bt: 0, re: false, kt: 0, ic: k.ic };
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
      dusBalon(c, b.x, b.y, b.s, h.tx, h.ty, t, a, h.ic);
      var f = es(u / 1.0), hx = b.x + (h.tx - b.x) * f, hy = b.y + (h.ty - 30 - b.y) * f + Math.sin(t * 4) * 4;
      kalp(c, hx, hy, 1.5 * Math.max(0.001, kolayGeri(Math.min(1, u / 0.45))));
    } else dusBalon(c, b.x, b.y, b.s, h.tx, h.ty, t, 1, h.ic);
  }
  function minikTikla(d, O, x, y) {
    var h = d.h; if (!h || h.kt > 0 || h.bt < 4.5) return false;
    if (dist(x, y, h.mx, h.my) < 100) { h.bt = 0; h.re = true; d.tp.kap = d.t; ses(O, 'tik', 0.5); return true; }
    return false;
  }

  /* ------------------------------------------------------------ yardım eli / ipucu */
  function hamleBul(d, O) { var L = LV[d.n]; return L && L.hamle ? L.hamle(d, O) : { k: 'c' }; }
  function ekranYer(O, tip) { var A = global.ARAYUZ, tp = null; try { tp = A && A.tepsiNoktasi && A.tepsiNoktasi(tip); tp = tp && O.ekranSahne(tp.x, tp.y); } catch (e) { tp = null; } return tp; }
  function elDurdur(d, O) { try { if (d.hn && d.hn.ph) { O.gosterEl(null); O.ipucuSil(); } } catch (e) {} if (d.hn) { d.hn.ph = 0; d.hn.idle = 0; } }
  function hamleGoster(d, O) {
    var mv = hamleBul(d, O), a = null, ip = null, A = global.ARAYUZ;
    try {
      if (mv.k === 't') { var tp = ekranYer(O, mv.tip); if (tp) a = [tp.x, tp.y, mv.x, mv.y]; ip = [mv.x, mv.y, mv.r || 110]; }
      else if (mv.k === 's') { a = [mv.x0, mv.y0, mv.x1, mv.y1]; ip = [mv.x1, mv.y1, mv.r || 100]; }
      else {
        var cn = A && A.calistirNoktasi && A.calistirNoktasi(); cn = cn && O.ekranSahne(cn.x, cn.y);
        if (cn) { a = [cn.x - 70, cn.y + 190, cn.x - 8, cn.y + 62]; ip = [cn.x, cn.y, 95]; }
      }
    } catch (e) { hata('hamleGoster', e); }
    return { a: a, ip: ip };
  }
  function elBaslat(d, O) {
    var hn = d.hn || (d.hn = { ph: 0, idle: 0, ilk: false, t: 0 });
    var r = hamleGoster(d, O);
    try { if (r.ip) O.ipucu.apply(O, r.ip); if (r.a) O.gosterEl.apply(O, r.a); } catch (e) { hata('elBaslat', e); }
    hn.ph = (r.a || r.ip) ? 1 : 0; hn.t = 0;
  }
  function elGuncelle(d, dt, O) {
    var hn = d.hn || (d.hn = { ph: 0, idle: 0, ilk: true, t: 0 });
    if (d.faz !== 'kur') { hn.ph = 0; hn.idle = 0; return; }
    if (d.el || d.aim) { if (hn.ph) elDurdur(d, O); hn.idle = 0; return; }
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
        var r = hamleGoster(d, O);
        if (r.ip) O.ipucu.apply(O, r.ip);
        if (r.a) O.gosterEl.apply(O, r.a);
      }
    } catch (e) { hata('ipucu', e); }
  }
  function hazirGuncelle(d, O) { try { var L = LV[d.n]; O.calistirHazir(!!(L && L.hazir && L.hazir(d))); } catch (e) {} }

  /* yuvalar */
  function yuvaBul(d, x, y, tip) {
    var best = null, bd = 1e9, i;
    for (i = 0; i < d.slots.length; i++) {
      var s = d.slots[i]; if (s.tip || s.kabul.indexOf(tip) < 0) continue;
      var dd = dist(x, y, s.x, s.y); if (dd < s.r && dd < bd) { bd = dd; best = i; }
    }
    return best;
  }
  function yerlestir(d, O, i, tip) {
    var s = d.slots[i]; s.tip = tip; d.tp['y' + i] = d.t;
    ses(O, 'yapis', 0.6); ef(O, 'pirilti', s.x, s.y, { adet: 6 });
    var L = LV[d.n]; if (L && L.yerlesti) L.yerlesti(d, O, i, tip);
    hazirGuncelle(d, O);
  }
  function tepsiGeri(O, tip) { try { O.tepsiArtir(tip); } catch (e) {} }

  /* ------------------------------------------------------------ uçuş fiziği (ortak): hız-adım, platformlar */
  // b: {x,y,vx,vy}; plat: [{x0,x1,top,id}]; bw: yarı genişlik; döner: inen platform ya da null
  function ucusAdim(b, dt, g, plat, bw) {
    var py = b.y, px = b.x, i, p;
    b.vy += g * dt; b.x += b.vx * dt; b.y += b.vy * dt;
    for (i = 0; i < plat.length; i++) {
      p = plat[i];
      if (b.vy > 0 && py <= p.top + 0.5 && b.y >= p.top && b.x > p.x0 - 14 && b.x < p.x1 + 14) { b.y = p.top; b.vy = 0; b.vx = 0; return p; }
    }
    for (i = 0; i < plat.length; i++) {
      p = plat[i]; if (p.top >= GY) continue;
      if (b.y > p.top + 8 && b.x + bw > p.x0 && b.x - bw < p.x1) {
        if (px < (p.x0 + p.x1) / 2) b.x = p.x0 - bw; else b.x = p.x1 + bw;
        b.vx = 0;
      }
    }
    return null;
  }

  /* tavşan durumu */
  function tavsanYeni(x) { return { x: x, y: GY, vx: 0, vy: 0, hava: false, faz: 'dur', ft: 0, hops: 0, yon: 1, sq: 0, ku: 0, kol: 0, tekme: 0, poz: 'bekle', tap: -1, tapH: 150, sur: 'zemin', son: 0 }; }
  function tapHop(d, O, b) {   // dokununca minik yavaş zıplama (ay'da yüksek!)
    if (b.tap >= 0) return; b.tap = 0; ses(O, 'aytavsan', 0.7); ef(O, 'toz', b.x, b.y, { adet: 3 });
  }
  function tapGuncelle(d, dt, b) {
    if (b.tap < 0) return 0;
    var g = d.g, T = 2 * Math.sqrt(2 * b.tapH / g), u;
    b.tap += dt; u = b.tap / T;
    if (u >= 1) { b.tap = -1; b.sq = 0; return 0; }
    b.sq = u < 0.08 ? es(u / 0.08) * 0.8 : u > 0.92 ? es((1 - u) / 0.08) * 0.6 : -0.4;
    b.ku = u < 0.5 ? 0.8 : -0.4;
    return 4 * b.tapH * u * (1 - u);
  }

  /* ============================================================ BÖLÜM 96 — Havuca zıpla */
  var P1 = { bx: 470, kx: 830, kw: 150, kh: 190, px0: 1040, px1: 1400, ph: 370, vx: 175, hopH: 230, bw: 40, hx: 1238 };
  function plat1(d) {
    var l = [{ x0: -9999, x1: 9999, top: GY, id: 'zemin' }, { x0: P1.px0, x1: P1.px1, top: GY - P1.ph, id: 'sutun' }];
    if (d.slots[0].tip) l.push({ x0: P1.kx - P1.kw / 2, x1: P1.kx + P1.kw / 2, top: GY - P1.kh, id: 'kutu' });
    return l;
  }
  LV[1] = {
    tepsi: [['ay_kutu', 1]], dikey: [400, 1500],
    hedef: { tx: P1.hx, ty: GY - P1.ph - 130, bx: 1130, by: 150, mx: 1290, my: 250, gx: P1.hx, gy: GY - P1.ph - 90, gr: 220,
      ic: function (c, t) { havuc(c, -8, 22, 0.52, -0.2, true); yildiz(c, -34, -16, 8, '#ffd45c', t, true); kalp(c, 44, -22, 0.62); } },
    kur: function (d, O) {
      d.slots = [{ x: P1.kx, y: GY - P1.kh / 2, r: 330, ir: 60, kabul: ['ay_kutu'], tip: null }];
      d.b = tavsanYeni(P1.bx); d.havuc = { x: P1.hx, alindi: false };
    },
    hazir: function (d) { return !!d.slots[0].tip; },
    hamle: function (d, O) { if (!d.slots[0].tip) return { k: 't', tip: 'ay_kutu', x: P1.kx, y: GY - P1.kh / 2, r: 120 }; return { k: 'c' }; },
    tikla: function (d, O, x, y) { var b = d.b; if (d.faz === 'kur' && dist(x, y, b.x, b.y - 100) < 120) { tapHop(d, O, b); return true; } return false; },
    calistir: function (d, O) { var b = d.b; b.faz = 'cokme'; b.ft = 0; b.hops = 0; b.poz = 'bekle'; },
    sifirla: function (d, O) { d.b = tavsanYeni(P1.bx); d.havuc.alindi = false; d.izler = []; },
    oto: function (d, O) {
      if (!d.slots[0].tip) { try { O.tepsiAzalt('ay_kutu'); } catch (e) {} yerlestir(d, O, 0, 'ay_kutu'); }
      O.calistirBas();
    },
    guncelle: function (d, dt, O) {
      var b = d.b, g = d.g;
      if (d.faz === 'kur' || d.faz === 'hop') { var yz = tapGuncelle(d, dt, b); b.yUst = yz; return; }
      if (d.faz === 'calis') {
        b.ft += dt;
        if (b.faz === 'cokme') {
          b.sq = es(b.ft / 0.5) * 0.9; b.ku = 0;
          if (b.ft >= 0.5) {
            b.faz = 'hava'; b.ft = 0; b.hava = true; b.hops++; b.vx = P1.vx; b.vy = -Math.sqrt(2 * g * P1.hopH); b.yon = 1; b.sq = -0.7;
            ses(O, 'aytavsan', 0.9); ef(O, 'toz', b.x, GY, { adet: 5 }); b.izT = 0;
          }
        } else if (b.faz === 'hava') {
          var p = ucusAdim(b, dt, g, plat1(d), P1.bw);
          b.izT += dt; if (b.izT > 0.14) { b.izT = 0; izEkle(d, b.x - 18, b.y - 90, b.hops % 2 ? '#fff3a0' : '#ffd1e6', 9); }
          b.sq = -0.5 + 0.5 * es(b.ft / 0.6); b.ku = b.vy < 0 ? 0.9 : -0.5;
          if (p) {
            b.hava = false; b.faz = 'inis'; b.ft = 0; b.sur = p.id; b.ku = 0;
            ef(O, 'toz', b.x, b.y, { adet: 6 }); ses(O, 'tok', 0.45);
            if (p.id !== 'zemin') ef(O, 'pirilti', b.x, b.y - 10, { adet: 7 });
          }
        } else if (b.faz === 'inis') {
          b.sq = (1 - es(b.ft / 0.38)) * 0.9;
          if (b.ft >= 0.45) {
            if (b.sur === 'sutun') { b.faz = 'yuru'; b.ft = 0; b.sq = 0; }
            else if ((b.sur === 'zemin' && (b.hops >= 2 || !d.slots[0].tip)) || b.hops >= 3) { b.faz = 'uzgun'; b.ft = 0; b.poz = 'dusun'; }
            else { b.faz = 'cokme'; b.ft = 0; }
          }
        } else if (b.faz === 'yuru') {
          var hedefX = d.havuc.x - 54, yy = 0;
          b.x += Math.min(110 * dt, Math.max(0, hedefX - b.x)); yy = Math.abs(Math.sin(b.ft * 9)) * 10;
          b.yUst = yy;
          if (hedefX - b.x <= 0.5) { b.faz = 'al'; b.ft = 0; b.yUst = 0; }
        } else if (b.faz === 'al') {
          b.sq = es(b.ft / 0.2) * 0.4;
          if (b.ft >= 0.35) { d.havuc.alindi = true; kazanOlay(d, O); }
        } else if (b.faz === 'uzgun') {
          if (b.ft >= 0.6) { d.faz = 'hop'; O.hoppala(b.x, b.y - 150); }
        }
      } else if (d.faz === 'kazandi') {
        b.ft += dt;
        var T = 2 * Math.sqrt(2 * 150 / g), u = (b.ft % T) / T;
        b.yUst = 4 * 150 * u * (1 - u); b.sq = u < 0.06 ? 0.7 : -0.3; b.ku = u < 0.5 ? 0.8 : -0.4;
        if (u < 0.03 && !b.zipP) { b.zipP = true; ses(O, 'aytavsan', 0.8); }
        if (u > 0.5) b.zipP = false;
        izT(d, dt, b);
        if (d.kazT > 3.4 && !d.kazVerildi) { d.kazVerildi = true; O.kazandi(); }
      }
    },
    ciz: function (d, c, O) {
      var b = d.b, t = d.t;
      sutun(c, P1.px0, P1.px1, GY - P1.ph);
      if (!d.havuc.alindi) havuc(c, d.havuc.x, GY - P1.ph, 1.5, Math.sin(t * 1.5) * 0.04, false);
      if (!d.slots[0].tip && d.faz === 'kur' && !d.el) yuvaIsaret(c, d.slots[0], t, function (cc) { kaya(cc, P1.kx, GY, P1.kw, P1.kh); });
      if (d.slots[0].tip) { var zp = tz(d, 'y0'); kaya(c, P1.kx, GY - zp, P1.kw, P1.kh); }
      izCiz(d, c);
      // gölge
      var gy = GY, pl = plat1(d), i;
      for (i = 1; i < pl.length; i++) if (b.x > pl[i].x0 && b.x < pl[i].x1 && pl[i].top >= b.y - 2 && pl[i].top < gy) gy = pl[i].top;
      golge(c, b.x, gy + 2, 52 - Math.min(24, (gy - b.y) * 0.06), 0.2);
      var poz = d.sev ? 'sevin' : b.poz;
      if (b.faz === 'hava') poz = b.vy < 0 ? 'bekle' : 'sasir'; if (b.faz === 'hava' && b.vy >= -40 && b.vy <= 60) poz = 'bekle';
      tavsan(c, b.x, b.y - (b.yUst || 0), TS, { t: t, poz: poz, yon: b.yon, sq: b.sq, ku: b.ku, kol: d.sev ? 1 : (b.faz === 'hava' ? 0.35 : 0) });
      if (d.havuc.alindi) havuc(c, b.x + 60 * TS, b.y - (b.yUst || 0) - 140 * TS, 0.62, 0.45, true);
    }
  };
  function izT(d, dt, b) { b.izT = (b.izT || 0) + dt; if (b.izT > 0.16) { b.izT = 0; izEkle(d, b.x + (b.ft * 37 % 90) - 45, b.y - (b.yUst || 0) - 60, ['#fff3a0', '#ffd1e6', '#d2f5e4'][Math.floor(b.ft * 5) % 3], 10); } }

  /* ============================================================ BÖLÜM 97 — Top uçuyor */
  var P2 = { bx: 455, tx: 580, v: 390, aci: 50 * Math.PI / 180, r: 38, kmin: 660, kmax: 1540, rim: 122, ic: 80 };
  function tahmin2(d, t) { var vx = P2.v * Math.cos(P2.aci), vy = -P2.v * Math.sin(P2.aci); return { x: P2.tx + vx * t, y: GY - P2.r + vy * t + 0.5 * d.g * t * t }; }
  function girisT2(d) {   // topun merkezi kovanın ağız çizgisinden aşağı inerken geçtiği an
    var vy = -P2.v * Math.sin(P2.aci), dy = (GY - P2.r) - (GY - P2.rim), disk = vy * vy - 2 * d.g * dy;
    return (-vy + Math.sqrt(Math.max(0, disk))) / d.g;
  }
  function inisX2(d) { return P2.tx + P2.v * Math.cos(P2.aci) * girisT2(d); }
  LV[2] = {
    tepsi: [['ay_kova', 1]], dikey: [380, 1580],
    hedef: { tx: 1180, ty: GY - 190, bx: 1000, by: 300, mx: 1450, my: 330, gx: 1220, gy: GY - 90, gr: 230,
      ic: function (c, t) { kova(c, -4, 34, 0.3, null); topCiz(c, -10, -22, 11, t * 2, '#ff8fb0'); yildiz(c, 30, -22, 7, '#ffd45c', t, true); kalp(c, 46, -24, 0.55); } },
    kur: function (d, O) {
      d.b = tavsanYeni(P2.bx); d.kova = null; d.sorf = 0;
      d.top = { x: P2.tx, y: GY - P2.r, vx: 0, vy: 0, rot: 0, faz: 'dur', ic: false, sek: 0, dur: 0 };
    },
    hazir: function (d) { return !!d.kova; },
    hamle: function (d, O) {
      var L = inisX2(d);
      if (!d.kova) return { k: 't', tip: 'ay_kova', x: L, y: GY - 60, r: 130 };
      if (Math.abs(d.kova.x - L) > P2.ic * 0.8) return { k: 's', x0: d.kova.x, y0: GY - 60, x1: L, y1: GY - 60, r: 130 };   // kova yanlış yerde: doğru yere sürüklemeyi göster
      return { k: 'c' };
    },
    tikla: function (d, O, x, y) { var b = d.b; if (d.faz === 'kur' && dist(x, y, b.x, b.y - 100) < 120) { tapHop(d, O, b); return true; } return false; },
    calistir: function (d, O) { var b = d.b; b.faz = 'hazir'; b.ft = 0; b.poz = 'bekle'; },
    sifirla: function (d, O) {
      d.b = tavsanYeni(P2.bx); d.izler = [];
      d.top = { x: P2.tx, y: GY - P2.r, vx: 0, vy: 0, rot: 0, faz: 'dur', ic: false, sek: 0, dur: 0 };
    },
    oto: function (d, O) {
      if (!d.kova) { try { O.tepsiAzalt('ay_kova'); } catch (e) {} d.kova = { x: Math.round(inisX2(d)), pop: d.t }; d.tp.kova = d.t; ses(O, 'yapis', 0.6); hazirGuncelle(d, O); }
      O.calistirBas();
    },
    birak: function (d, O, x, y, tip) {   // kova bırakıldı
      if (x < P2.kmin - 20 || x > P2.kmax + 60) { tepsiGeri(O, tip); ses(O, 'tik', 0.4); return; }
      var L = inisX2(d), kx = cl(x, P2.kmin, P2.kmax);
      if (Math.abs(kx - L) < 120) kx = L;
      d.kova = { x: kx, pop: d.t }; d.tp.kova = d.t; ses(O, 'yapis', 0.6); ef(O, 'toz', kx, GY, { adet: 5 }); hazirGuncelle(d, O);
    },
    sec: function (d, x, y) {   // yerdeki kovayı geri al
      if (d.faz === 'kur' && d.kova && Math.abs(x - d.kova.x) < 120 && y > GY - 190 && y < GY + 40) { var tip = 'ay_kova'; d.kova = null; return tip; }
      return null;
    },
    guncelle: function (d, dt, O) {
      var b = d.b, tp = d.top, g = d.g;
      if (d.faz === 'kur' || d.faz === 'hop') { b.yUst = tapGuncelle(d, dt, b); if (d.faz === 'kur') return; }
      if (d.faz === 'calis' || d.faz === 'hop' || d.faz === 'kazandi') {
        if (d.faz === 'calis' && b.faz === 'hazir') {
          b.ft += dt; b.sq = es(b.ft / 0.5) * 0.9; b.tekme = -0.25 * es(b.ft / 0.5);
          if (b.ft >= 0.55) { b.faz = 'tekme'; b.ft = 0; }
        } else if (b.faz === 'tekme') {
          b.ft += dt; b.tekme = es(b.ft / 0.16); b.sq = 0.9 * (1 - es(b.ft / 0.16));
          if (b.ft >= 0.12 && tp.faz === 'dur') {
            tp.faz = 'uc'; tp.vx = P2.v * Math.cos(P2.aci); tp.vy = -P2.v * Math.sin(P2.aci); tp.t0 = d.t; tp.izT = 0;
            ses(O, 'aytavsan', 0.7); ses(O, 'tok', 0.6); ef(O, 'pirilti', tp.x, tp.y, { adet: 10 }); ef(O, 'toz', tp.x, GY, { adet: 5 });
          }
          if (b.ft >= 0.5) { b.faz = 'izle'; b.ft = 0; b.tekme = 0; b.sq = 0; b.poz = 'dusun'; }
        } else if (b.faz === 'izle') { b.tekme = Math.max(0, b.tekme - dt * 3); b.ft += dt; if (b.ft > 1.0 && b.poz === 'dusun') b.poz = 'bekle'; }
      }
      if (tp.faz === 'uc' || tp.faz === 'sek') {
        var py = tp.y, kv = d.kova;
        tp.vy += g * dt; tp.x += tp.vx * dt; tp.y += tp.vy * dt; tp.rot += (tp.vx / P2.r) * dt * 0.6;
        tp.izT = (tp.izT || 0) + dt; if (tp.izT > 0.16 && tp.faz === 'uc') { tp.izT = 0; izEkle(d, tp.x, tp.y, ['#fff3a0', '#ffd1e6', '#d2f5e4'][Math.floor(tp.izT * 100 + d.t * 3) % 3], 8); }
        if (kv && !tp.ic) {
          var yR = GY - P2.rim, dx = tp.x - kv.x;
          if (tp.vy > 0 && py < yR && tp.y >= yR) {
            if (Math.abs(dx) < P2.ic) { tp.ic = true; tp.faz = 'sek'; ses(O, 'plop', 0.8); ef(O, 'plop', kv.x, yR, { boyut: 0.6 }); ef(O, 'pirilti', kv.x, yR - 20, { adet: 14 }); d.tp.kova = d.t; }
            else if (Math.abs(dx) < P2.ic + 44) { tp.vy = -Math.abs(tp.vy) * 0.45; tp.vx = (dx > 0 ? 1 : -1) * (60 + Math.abs(tp.vx) * 0.3); tp.y = yR - 4; ses(O, 'tok', 0.5); }
          }
        }
        if (tp.ic) {   // kovanın içinde: seker, yerleşir
          if (tp.x < kv.x - 58) { tp.x = kv.x - 58; tp.vx = Math.abs(tp.vx) * 0.4; } if (tp.x > kv.x + 58) { tp.x = kv.x + 58; tp.vx = -Math.abs(tp.vx) * 0.4; }
          if (tp.y >= GY - P2.r - 44) { tp.y = GY - P2.r - 44; if (Math.abs(tp.vy) > 60) { tp.vy = -tp.vy * 0.35; ses(O, 'plop', 0.3); } else { tp.vy = 0; tp.vx *= 0.5; tp.dur += dt; } }
          if (tp.dur > 0.5 && d.faz === 'calis') kazanOlay(d, O);
        } else if (tp.y >= GY - P2.r) {
          tp.y = GY - P2.r;
          if (tp.vy > 45) { tp.vy = -tp.vy * 0.5; tp.vx *= 0.72; tp.sek++; ses(O, 'tok', Math.min(0.6, tp.vy / -300)); ef(O, 'toz', tp.x, GY, { adet: 4 }); }
          else {
            tp.vy = 0; var sg = tp.vx > 0 ? 1 : -1; tp.vx -= sg * 70 * dt; if (tp.vx * sg < 0) tp.vx = 0;
            if (tp.vx === 0) { tp.dur += dt; } else tp.dur = 0;
          }
        }
        if (d.faz === 'calis' && !tp.ic && ((tp.dur > 0.8) || tp.x > 1780)) { d.faz = 'hop'; O.hoppala(tp.x, GY - 120); }
      }
      if (d.faz === 'kazandi') {
        d.b.ft += dt; var T2 = 2 * Math.sqrt(2 * 150 / g), u2 = (d.b.ft % T2) / T2;
        d.b.yUst = 4 * 150 * u2 * (1 - u2); d.b.sq = u2 < 0.06 ? 0.7 : -0.3; d.b.ku = u2 < 0.5 ? 0.8 : -0.4;
        izT(d, dt, d.b);
        if (d.kazT > 3.2 && !d.kazVerildi) { d.kazVerildi = true; O.kazandi(); }
      }
    },
    ciz: function (d, c, O) {
      var b = d.b, tp = d.top, t = d.t, kv = d.kova, i;
      // nokta nokta tahmin yolu (kur durumunda)
      if (d.faz === 'kur' && tp.faz === 'dur') {
        var T = girisT2(d), n = 16;
        for (i = 1; i <= n; i++) {
          var u = i / n * T, q = tahmin2(d, u), k = 0.55 + 0.45 * Math.sin(t * 3 - i * 0.5);
          isikNokta(c, q.x, q.y, 11 + (i === n ? 6 : 0), 0.7 + 0.3 * k, i === n ? '#ffe27a' : '#fffbd0');
        }
        c.globalAlpha = 1;
        if (!kv && d.faz === 'kur' && O.ipucuAcik && O.ipucuAcik()) { var L = inisX2(d); c.save(); c.setLineDash([12, 9]); c.lineWidth = 5; c.strokeStyle = 'rgba(255,220,90,0.9)'; c.beginPath(); c.ellipse(L, GY - 40, 100, 50, 0, 0, TAU); c.stroke(); c.restore(); }
      }
      izCiz(d, c);
      // kova + top
      var topC = function () { topCiz(c, tp.x, tp.y, P2.r, tp.rot, '#ff8fb0', 'rgba(255,255,255,0.75)'); };
      if (kv) {
        var zp = tz(d, 'kova'), ic = tp.ic || (Math.abs(tp.x - kv.x) < 120 && tp.y > GY - 230 && tp.faz !== 'dur');
        if (!ic) topC();
        kova(c, kv.x, GY + 6 - zp, 1, ic ? function (cc) { topCiz(cc, tp.x - kv.x, tp.y - GY - 6 + zp, P2.r, tp.rot, '#ff8fb0', 'rgba(255,255,255,0.75)'); } : null);
        if (tp.ic && d.kazT > 0) { for (i = 0; i < 3; i++) yildiz(c, kv.x - 40 + i * 40, GY - 150 - Math.abs(Math.sin(t * 4 + i)) * 20, 10, '#ffd45c', t + i, true); }
      } else topC();
      // tavşan
      golge(c, b.x, GY + 2, 52 - Math.min(24, (b.yUst || 0) * 0.1), 0.2);
      tavsan(c, b.x, GY - (b.yUst || 0), TS, { t: t, poz: d.sev ? 'sevin' : b.poz, yon: 1, sq: b.sq, ku: b.ku, kol: d.sev ? 1 : 0, tekme: b.tekme });
      golge(c, tp.x, GY + 2, 34 - Math.min(16, (GY - tp.y) * 0.04), 0.16);
    }
  };

  /* ============================================================ BÖLÜM 98 — Tüy ve taş */
  var P3 = { ry: 360, sx: [840, 1160], pr: 62, bx: 500, hw: 150 };
  var HH = { ay_tuy: 20, ay_tas: 34 };
  function pad3Y() { return GY - 22; }
  LV[3] = {
    tepsi: [['ay_tuy', 1], ['ay_tas', 1]], dikey: [420, 1440],
    hedef: { tx: 1000, ty: 196, bx: 740, by: 120, mx: 720, my: 70, gx: 1000, gy: 190, gr: 230,
      ic: function (c, t) { tuy(c, -26, -6, 0.42, -0.3); tas(c, 12, 2, 0.46, 0); yildiz(c, 0, -30, 8, '#ffd45c', t, true); kalp(c, 44, -22, 0.58); } },
    kur: function (d, O) {
      d.slots = [
        { x: P3.sx[0], y: P3.ry - 40, r: 240, ir: 62, kabul: ['ay_tuy', 'ay_tas'], tip: null },
        { x: P3.sx[1], y: P3.ry - 40, r: 240, ir: 62, kabul: ['ay_tuy', 'ay_tas'], tip: null }
      ];
      d.b = tavsanYeni(P3.bx); d.b.yon = 1;
      d.kapi = 0; d.dus = []; d.pads = [{ bas: 0, yanik: false }, { bas: 0, yanik: false }]; d.yildizYanik = 0; d.sonT = 0; d.bekle = 0;
    },
    hazir: function (d) { return !!(d.slots[0].tip && d.slots[1].tip); },
    hamle: function (d, O) {
      for (var i = 0; i < 2; i++) if (!d.slots[i].tip) { var tip = (d.slots[0].tip === 'ay_tuy' || d.slots[1].tip === 'ay_tuy') ? 'ay_tas' : 'ay_tuy'; return { k: 't', tip: tip, x: d.slots[i].x, y: d.slots[i].y, r: 100 }; }
      return { k: 'c' };
    },
    tikla: function (d, O, x, y) { var b = d.b; if (d.faz === 'kur' && dist(x, y, b.x, b.y - 100) < 120) { tapHop(d, O, b); return true; } return false; },
    calistir: function (d, O) {
      d.kapi = 0.001; d.dus = []; d.b.poz = 'dusun'; d.bekle = 0; d.sonT = 0;
      d.slots.forEach(function (s, i) {
        if (s.tip) d.dus.push({ tip: s.tip, i: i, x: s.x, y: P3.ry - HH[s.tip], vy: 0, rot: s.tip === 'ay_tuy' ? -0.3 : 0, ind: false, t0: -1 });
      });
    },
    sifirla: function (d, O) {
      d.kapi = 0; d.dus = []; d.pads = [{ bas: 0, yanik: false }, { bas: 0, yanik: false }]; d.yildizYanik = 0; d.b = tavsanYeni(P3.bx);
      d.slots.forEach(function (s) { if (s.tip) { /* eşya yuvada kalır */ } });
    },
    oto: function (d, O) {
      var tipler = ['ay_tuy', 'ay_tas'], i;
      for (i = 0; i < 2; i++) if (!d.slots[i].tip) { var tp = tipler[i]; if (d.slots[1 - i].tip === tp) tp = tipler[1 - i]; try { O.tepsiAzalt(tp); } catch (e) {} yerlestir(d, O, i, tp); }
      O.calistirBas();
    },
    guncelle: function (d, dt, O) {
      var b = d.b, g = d.g, i;
      if (d.faz === 'kur') { b.yUst = tapGuncelle(d, dt, b); }
      for (i = 0; i < 2; i++) { var p = d.pads[i]; p.bas += ((p.yanik ? 1 : 0) - p.bas) * Math.min(1, dt * 14); }
      if (d.yildizYanik > 0 || (d.pads[0].yanik && d.pads[1].yanik)) d.yildizYanik = Math.min(1, d.yildizYanik + dt * 1.4);
      if (d.kapi > 0 && d.kapi < 1) d.kapi = Math.min(1, d.kapi + dt / 0.4);
      if (d.faz === 'calis' || d.faz === 'kazandi') {
        var dusenVar = false;
        for (i = 0; i < d.dus.length; i++) {
          var it = d.dus[i];
          if (it.ind) continue;
          if (d.kapi < 0.55) { dusenVar = true; continue; }   // kapak açılana dek bekle
          dusenVar = true;
          if (it.t0 < 0) it.t0 = d.t;
          it.vy += g * dt; it.y += it.vy * dt;
          it.izT = (it.izT || 0) + dt; if (it.izT > 0.17) { it.izT = 0; izEkle(d, it.x, it.y - 20, it.tip === 'ay_tuy' ? '#ffd1e6' : '#d9d2ff', 8); }
          var yl = pad3Y() - HH[it.tip];
          if (it.y >= yl) {
            it.y = yl; it.ind = true; it.tL = d.t; d.pads[it.i].yanik = true;
            ses(O, 'tik', 0.8); ses(O, 'isik', 0.7); ef(O, 'toz', it.x, GY, { adet: 7 }); ef(O, 'pirilti', it.x, GY - 70, { adet: 8 });
          }
        }
        if (d.faz === 'calis' && !dusenVar) {
          d.bekle += dt;
          if (d.pads[0].yanik && d.pads[1].yanik) {
            if (!d.ikiT) { d.ikiT = d.t; b.poz = 'sasir'; try { O.feza('sasir', 1.2); } catch (e) {} ses(O, 'can', 0.6); ef(O, 'pirilti', 1000, 220, { adet: 22 }); }
            if (d.t - d.ikiT > 1.5) kazanOlay(d, O);
          } else if (d.bekle > 1.6) { d.faz = 'hop'; b.poz = 'dusun'; O.hoppala(1000, 500); }
        }
        if (d.faz === 'calis' && d.ikiT && d.t - d.ikiT > 0.9 && b.poz === 'sasir') b.poz = 'sevin';
      }
      if (d.faz === 'kazandi') {
        b.ft += dt; var T = 2 * Math.sqrt(2 * 150 / g), u = (b.ft % T) / T;
        b.yUst = 4 * 150 * u * (1 - u); b.sq = u < 0.06 ? 0.7 : -0.3; b.ku = u < 0.5 ? 0.8 : -0.4; izT(d, dt, b);
        if (d.kazT > 3.2 && !d.kazVerildi) { d.kazVerildi = true; O.kazandi(); }
      }
    },
    ciz: function (d, c, O) {
      var t = d.t, b = d.b, i, ry = P3.ry, k = d.kapi;
      // lambalar + yıldız
      lamba(c, 640, GY, 190, d.pads[0].yanik, t); lamba(c, 1360, GY, 190, d.pads[1].yanik, t);
      var yk = d.yildizYanik;
      if (yk > 0) {   // iki lambadan yıldıza ışık yolu
        c.save(); c.globalAlpha = es(yk) * 0.8; c.strokeStyle = '#fff3a0'; c.lineWidth = 7; c.lineCap = 'round'; c.setLineDash([2, 16]); c.lineDashOffset = -t * 30;
        c.beginPath(); c.moveTo(640, GY - 230); c.quadraticCurveTo(650, 330, 960, 230); c.stroke();
        c.beginPath(); c.moveTo(1360, GY - 230); c.quadraticCurveTo(1350, 330, 1040, 230); c.stroke(); c.restore();
      }
      var sr = 54 + yk * 14, sg = c.createRadialGradient(1000, 190, 10, 1000, 190, sr * 2.8); sg.addColorStop(0, 'rgba(255,240,150,' + (0.15 + 0.7 * yk).toFixed(3) + ')'); sg.addColorStop(1, 'rgba(255,240,150,0)');
      c.fillStyle = sg; c.beginPath(); c.arc(1000, 190, sr * 2.8, 0, TAU); c.fill();
      yildiz(c, 1000, 190, sr, yk > 0.3 ? '#fff3a0' : '#e4dcff', t * 0.2 * yk, true); yuzlu(c, 1000, 194, sr * 0.9);
      // padler
      pad(c, P3.sx[0], GY, P3.pr, d.pads[0].bas, d.pads[0].yanik, t); pad(c, P3.sx[1], GY, P3.pr, d.pads[1].bas, d.pads[1].yanik, t);
      // raf (iki kapak)
      c.save(); c.lineJoin = 'round'; c.lineWidth = 4.5; c.strokeStyle = KON;
      var x0 = 700, x1 = 1300, hw = P3.hw / 2, segs = [[x0, P3.sx[0] - hw], [P3.sx[0] + hw, P3.sx[1] - hw], [P3.sx[1] + hw, x1]];
      for (i = 0; i < 3; i++) { c.fillStyle = '#b9a6ff'; yuv(c, segs[i][0], ry, segs[i][1] - segs[i][0], 30, 12); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,0.4)'; yuv(c, segs[i][0] + 8, ry + 5, Math.max(10, segs[i][1] - segs[i][0] - 30), 6, 3); c.fill(); }
      // kapaklar (menteşe dış kenarda)
      for (i = 0; i < 2; i++) {
        var cx = P3.sx[i], ang = es(k) * 1.45 * (i === 0 ? 1 : -1), hx = i === 0 ? cx - hw : cx + hw;
        c.save(); c.translate(hx, ry + 4); c.rotate(ang); c.translate(-hx, -(ry + 4));
        c.fillStyle = '#ffd45c'; yuv(c, cx - hw, ry, P3.hw, 30, 12); c.fill(); c.stroke();
        c.fillStyle = 'rgba(255,255,255,0.5)'; yuv(c, cx - hw + 10, ry + 5, P3.hw * 0.4, 6, 3); c.fill();
        c.restore();
      }
      // destekler
      c.fillStyle = '#cbbdf3'; yuv(c, 706, ry + 26, 26, GY - ry - 18, 8); c.fill(); c.stroke(); yuv(c, 1268, ry + 26, 26, GY - ry - 18, 8); c.fill(); c.stroke();
      c.restore();
      // boş yuvalar
      if (d.faz === 'kur' && !d.el) for (i = 0; i < 2; i++) if (!d.slots[i].tip) yuvaIsaret(c, d.slots[i], t, null);
      // eşyalar: yuvada
      for (i = 0; i < 2; i++) {
        var s = d.slots[i]; if (!s.tip) continue;
        var sit = null, j;
        for (j = 0; j < d.dus.length; j++) if (d.dus[j].i === i) sit = d.dus[j];
        if (sit && d.kapi > 0.55) continue;
        var zp = tz(d, 'y' + i);
        if (s.tip === 'ay_tuy') tuy(c, s.x, ry - HH.ay_tuy - zp, 1.0, -0.3); else tas(c, s.x, ry - HH.ay_tas - zp, 1.0, 0);
      }
      // düşenler
      izCiz(d, c);
      if (d.dus.length === 2 && !(d.dus[0].ind && d.dus[1].ind) && d.dus[0].t0 >= 0) {   // yan yana düştüklerini gösteren yatay çizgi
        var a0 = d.dus[0], a1 = d.dus[1]; c.save(); c.globalAlpha = 0.7; c.setLineDash([10, 10]); c.lineWidth = 4; c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(a0.x + 40, (a0.y + a1.y) / 2); c.lineTo(a1.x - 40, (a0.y + a1.y) / 2); c.stroke(); c.restore();
      }
      for (i = 0; i < d.dus.length; i++) { var it = d.dus[i]; if (d.kapi < 0.55 && !it.ind) continue; if (it.tip === 'ay_tuy') tuy(c, it.x, it.y, 1.0, it.rot); else tas(c, it.x, it.y, 1.0, it.rot); }
      golge(c, b.x, GY + 2, 52, 0.2);
      tavsan(c, b.x, GY - (b.yUst || 0), TS, { t: t, poz: d.sev ? 'sevin' : b.poz, yon: 1, sq: b.sq, ku: b.ku, kol: d.sev ? 1 : 0 });
    }
  };

  /* ------------------------------------------------------------ kazanma (ortak) */
  function kazanOlay(d, O) {
    if (d.faz === 'kazandi') return;
    d.faz = 'kazandi'; d.kazT = 0; d.sev = true; if (d.b) { d.b.ft = 0; d.b.poz = 'sevin'; d.b.zipP = false; }
    try { O.feza('sevin', 8); } catch (e) {}   // kazanma bitene dek sevinç pozunda kalsın (tepsi geri gelip yanıp sönmesin)
    ses(O, 'can', 0.7);
    var L = LV[d.n]; if (L && L.kazan) { try { L.kazan(d, O); } catch (e) { hata('kazan', e); } }
  }

  /* ============================================================ BÖLÜM 99 — Sapan */
  var P4 = { ax: 600, ay: 628, K: 3.7, maxP: 170, minP: 36, a0: 0.5, a1: 1.2, fx: 1290, fy: 332, fr: 84, rb: 26, kx0: 870, kx1: 1030, ktop: 480, bx: 400 };
  function p4Cek(x, y) {
    var ex = Math.max(P4.ax - x, 1), ey = Math.max(y - (P4.ay - 10), 0), th = cl(Math.atan2(ey, ex), P4.a0, P4.a1), len = Math.min(P4.maxP, Math.sqrt(ex * ex + ey * ey));
    return { len: len, th: th, bx: P4.ax - len * Math.cos(th), by: P4.ay - 10 + len * Math.sin(th) };
  }
  function p4Hiz(len, th) { var v = P4.K * len; return { vx: v * Math.cos(th), vy: -v * Math.sin(th) }; }
  function p4Gerekli(g, th) {   // fenerin merkezinden geçen yay için gereken çekme uzunluğu
    var dx = P4.fx - P4.ax, dyUp = (P4.ay - 10) - P4.fy, c2 = Math.cos(th) * Math.cos(th), pay = 2 * c2 * (dx * Math.tan(th) - dyUp);
    var v2 = g * dx * dx / pay; return Math.sqrt(v2) / P4.K;
  }
  function p4Yol(d, len, th) {   // [{x,y,son}]
    var h = p4Hiz(len, th), g = d.g, pts = [], i, t, x, y, son = false;
    for (i = 1; i <= 26 && !son; i++) {
      t = i * 0.16; x = P4.ax + h.vx * t; y = (P4.ay - 10) + h.vy * t + 0.5 * g * t * t;
      var kuleIc = x + P4.rb > P4.kx0 && x - P4.rb < P4.kx1 && y + P4.rb > P4.ktop;
      if (dist(x, y, P4.fx, P4.fy) < P4.fr + P4.rb) { pts.push({ x: x, y: y, son: 'fener' }); son = true; }
      else if (kuleIc || y > GY - P4.rb) { pts.push({ x: x, y: Math.min(y, GY - P4.rb), son: 'engel' }); son = true; }
      else pts.push({ x: x, y: y, son: null });
    }
    return pts;
  }
  function p4Atis(d, O, len, th) {
    var h = p4Hiz(len, th), bl = d.sp.ball;
    bl.faz = 'uc'; bl.x = P4.ax; bl.y = P4.ay - 10; bl.vx = h.vx; bl.vy = h.vy; bl.izT = 0; bl.dur = 0;
    d.faz = 'uc'; d.sp.band = 0; d.b.poz = 'sasir'; d.b.tap = -1;
    ses(O, 'yay', 0.9); ses(O, 'aytavsan', 0.5); ef(O, 'pirilti', P4.ax, P4.ay - 10, { adet: 10 }); ef(O, 'toz', P4.ax, GY, { adet: 4 });
  }
  LV[4] = {
    tepsi: [], dikey: [360, 1520],
    hedef: { tx: P4.fx, ty: P4.fy - 40, bx: 1040, by: 190, mx: 1060, my: 150, gx: P4.fx, gy: P4.fy, gr: 230,
      ic: function (c, t) { yildiz(c, -6, 0, 20, '#fff3a0', 0, true); yuzlu(c, -6, 2, 18); kalp(c, 40, -24, 0.55); yildiz(c, -34, -24, 7, '#ffd45c', t, true); } },
    kur: function (d, O) {
      d.b = tavsanYeni(P4.bx);
      d.sp = { ball: { x: P4.ax, y: P4.ay - 10, vx: 0, vy: 0, rot: 0, faz: 'dur', dur: 0, izT: 0 }, band: 1, fener: { yanik: 0, sw: 0, swv: 0 }, hit: -1, yag: [] };
      d.aim = null; d.otoA = null;
    },
    hazir: function () { return false; },
    hamle: function (d, O) {
      var len = Math.min(P4.maxP, p4Gerekli(d.g, 0.87)), th = 0.87;
      return { k: 's', x0: P4.ax, y0: P4.ay - 10, x1: P4.ax - len * Math.cos(th), y1: P4.ay - 10 + len * Math.sin(th), r: 100 };
    },
    tikla: function (d, O, x, y) { var b = d.b; if (d.faz === 'kur' && dist(x, y, b.x, b.y - 100) < 120) { tapHop(d, O, b); return true; } return false; },
    calistir: function () {},
    sifirla: function (d, O) { d.b = tavsanYeni(P4.bx); d.sp.ball = { x: P4.ax, y: P4.ay - 10, vx: 0, vy: 0, rot: 0, faz: 'dur', dur: 0, izT: 0 }; d.sp.band = 1; d.sp.hit = -1; d.aim = null; d.otoA = null; },
    oto: function (d, O) {
      if (d.otoA || d.faz !== 'kur') return;
      var th = 0.87; d.otoA = { t: 0, len: Math.min(P4.maxP, p4Gerekli(d.g, th)), th: th };
    },
    dokunOzel: function (d, tur, x, y, O) {
      if (tur === 'bas') {
        if (d.faz !== 'kur') return false;
        if (dist(x, y, P4.ax, P4.ay - 10) < 200 && x < P4.ax + 140) { d.aim = { x: x, y: y }; ses(O, 'al', 0.6); try { O.ipucuSil(); } catch (e) {} return true; }
        return false;
      }
      if (tur === 'surukle') { if (d.aim) { d.aim.x = x; d.aim.y = y; return true; } return false; }
      if (tur === 'birak') {
        if (!d.aim) return false;
        var p = p4Cek(d.aim.x, d.aim.y); d.aim = null;
        if (d.faz === 'kur') { if (p.len >= P4.minP) p4Atis(d, O, p.len, p.th); else { ses(O, 'tik', 0.4); d.sp.band = 0; } }
        return true;
      }
      return false;
    },
    guncelle: function (d, dt, O) {
      var sp = d.sp, bl = sp.ball, b = d.b, g = d.g, fe = sp.fener, i;
      if (d.faz === 'kur') {
        b.yUst = tapGuncelle(d, dt, b);
        b.poz = d.aim ? 'dusun' : 'bekle';
        if (d.otoA) {
          var oa = d.otoA; oa.t += dt;
          if (oa.t < 0.9) { var q = es(oa.t / 0.8); d.aim = { x: P4.ax - oa.len * Math.cos(oa.th) * q, y: P4.ay - 10 + oa.len * Math.sin(oa.th) * q }; }
          else { d.aim = null; d.otoA = null; p4Atis(d, O, oa.len, oa.th); }
        }
      }
      if (sp.band < 1) sp.band = Math.min(1, sp.band + dt * 2.2);
      // fener salınımı
      fe.swv += (-60 * fe.sw - 2.2 * fe.swv) * dt; fe.sw += fe.swv * dt;
      if (sp.hit >= 0) fe.yanik = Math.min(1, fe.yanik + dt * 2.2);
      if (d.faz === 'uc' || d.faz === 'hop' || (d.faz === 'kazandi' && bl.faz === 'uc')) {
        if (bl.faz === 'uc') {
          var py = bl.y;
          bl.vy += g * dt; bl.x += bl.vx * dt; bl.y += bl.vy * dt; bl.rot += bl.vx / P4.rb * dt * 0.5;
          bl.izT += dt; if (bl.izT > 0.15 && sp.hit < 0) { bl.izT = 0; izEkle(d, bl.x, bl.y, ['#fff3a0', '#ffd1e6', '#d2f5e4'][Math.floor(d.t * 4) % 3], 8); }
          if (sp.hit < 0 && dist(bl.x, bl.y, P4.fx, P4.fy) < P4.fr + P4.rb) {
            sp.hit = d.t; fe.swv = (bl.vx > 0 ? 1 : -1) * 3.2; bl.vx = -bl.vx * 0.25; bl.vy = -70;
            ses(O, 'zil', 0.9); ses(O, 'isik', 0.8); ef(O, 'pirilti', P4.fx, P4.fy, { adet: 26 }); ef(O, 'ay', P4.fx, P4.fy, { adet: 10 }); ef(O, 'kalp', P4.fx, P4.fy - 90, {});
            b.poz = 'sevin';
          }
          if (bl.x + P4.rb > P4.kx0 && bl.x - P4.rb < P4.kx1 && bl.y + P4.rb > P4.ktop) {
            if (py + P4.rb <= P4.ktop + 3 && bl.vy > 0) { bl.y = P4.ktop - P4.rb; bl.vy = -bl.vy * 0.4; bl.vx *= 0.7; ses(O, 'tok', 0.5); }
            else { bl.x = bl.x < (P4.kx0 + P4.kx1) / 2 ? P4.kx0 - P4.rb : P4.kx1 + P4.rb; bl.vx = -bl.vx * 0.4; ses(O, 'tok', 0.4); }
          }
          if (bl.y >= GY - P4.rb) {
            bl.y = GY - P4.rb;
            if (bl.vy > 45) { bl.vy = -bl.vy * 0.5; bl.vx *= 0.72; ses(O, 'tok', 0.5); ef(O, 'toz', bl.x, GY, { adet: 4 }); }
            else { bl.vy = 0; var sg = bl.vx > 0 ? 1 : -1; bl.vx -= sg * 70 * dt; if (bl.vx * sg < 0) bl.vx = 0; if (bl.vx === 0) bl.dur += dt; }
          }
          if (d.faz === 'uc' && sp.hit >= 0 && d.t - sp.hit > 0.7) kazanOlay(d, O);
          else if (d.faz === 'uc' && sp.hit < 0 && (bl.dur > 0.8 || bl.x > 1780 || bl.x < -150)) { d.faz = 'hop'; b.poz = 'dusun'; O.hoppala(bl.x, GY - 120); }
        }
      }
      if (d.faz === 'kazandi') {
        b.ft += dt; var T = 2 * Math.sqrt(2 * 150 / g), u = (b.ft % T) / T;
        b.yUst = 4 * 150 * u * (1 - u); b.sq = u < 0.06 ? 0.7 : -0.3; b.ku = u < 0.5 ? 0.8 : -0.4;
        if (u < 0.03 && !b.zipP) { b.zipP = true; ses(O, 'aytavsan', 0.8); } if (u > 0.5) b.zipP = false;
        // yavaş yavaş düşen yıldız yağmuru (ay'da her şey yavaş düşer)
        sp.yagT = (sp.yagT || 0) + dt;
        if (sp.yagT > 0.11 && sp.yag.length < 36) {
          sp.yagT = 0; var rr = MF.rnd(Math.floor(d.kazT * 100) + 7);
          sp.yag.push({ x: P4.fx - 120 + rr() * 240, y: P4.fy - 20 + rr() * 40, vx: (rr() - 0.5) * 50, vy: -60 - rr() * 70, r: 7 + rr() * 6, c: ['#fff3a0', '#ffd1e6', '#d2f5e4', '#e0ecff'][Math.floor(rr() * 4)], a: 0 });
        }
        for (i = sp.yag.length - 1; i >= 0; i--) { var s = sp.yag[i]; s.vy += g * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.a += dt; if (s.y > GY - 6) sp.yag.splice(i, 1); }
        if (d.kazT > 3.6 && !d.kazVerildi) { d.kazVerildi = true; O.kazandi(); }
      }
    },
    ciz: function (d, c, O) {
      var sp = d.sp, bl = sp.ball, t = d.t, b = d.b, fe = sp.fener, i;
      // fener direği + fener
      c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
      c.strokeStyle = KON; c.lineWidth = 24; c.beginPath(); c.moveTo(1480, GY + 10); c.lineTo(1480, 110); c.lineTo(P4.fx, 110); c.stroke();
      c.strokeStyle = '#b9a6ff'; c.lineWidth = 14; c.stroke();
      c.fillStyle = '#7fd8b4'; c.lineWidth = 4; c.strokeStyle = KON; c.beginPath(); c.arc(1480, 110, 17, 0, TAU); c.fill(); c.stroke();
      c.restore();
      zilYildiz(c, P4.fx, 110, 142, 82, fe.sw, fe.yanik > 0.2, t);
      if (fe.yanik > 0) { var sg = c.createRadialGradient(P4.fx, P4.fy, 20, P4.fx, P4.fy, 240); sg.addColorStop(0, 'rgba(255,240,150,' + (0.45 * fe.yanik).toFixed(3) + ')'); sg.addColorStop(1, 'rgba(255,240,150,0)'); c.fillStyle = sg; c.beginPath(); c.arc(P4.fx, P4.fy, 240, 0, TAU); c.fill(); }
      // engel kule
      sutun(c, P4.kx0, P4.kx1, P4.ktop);
      // sapan
      sapanTaban(c, P4.ax, P4.ay, 1.5);
      var pull = d.aim ? p4Cek(d.aim.x, d.aim.y) : null;
      var bx = P4.ax, by = P4.ay - 10;
      if (bl.faz === 'dur') {
        if (pull && pull.len > 4) { bx = pull.bx; by = pull.by; }
        else if (sp.band < 1) { var w = Math.sin(sp.band * 14) * (1 - sp.band) * 14; bx = P4.ax + w; }
      }
      sapanLastik(c, P4.ax, P4.ay, bl.faz === 'dur' ? bx : P4.ax, bl.faz === 'dur' ? by : P4.ay - 10 + (sp.band < 1 ? Math.sin(sp.band * 18) * (1 - sp.band) * 12 : 0), 1.5);
      // tahmin yolu
      if (pull && pull.len >= P4.minP * 0.8) {
        var yol = p4Yol(d, pull.len, pull.th);
        for (i = 0; i < yol.length; i++) {
          var q = yol[i], bz = 0.65 + 0.35 * Math.sin(t * 5 - i * 0.6);
          isikNokta(c, q.x, q.y, q.son === 'fener' ? 17 : 11, Math.max(0.4, 1 - i * 0.025) * (0.6 + 0.4 * bz), q.son === 'fener' ? '#ffe27a' : '#fffbd0');
        }
        c.globalAlpha = 1;
      }
      izCiz(d, c);
      // top
      if (bl.faz === 'dur') topCiz(c, bx, by, P4.rb, 0, '#ff8fb0', 'rgba(255,255,255,0.75)');
      else topCiz(c, bl.x, bl.y, P4.rb, bl.rot, '#ff8fb0', 'rgba(255,255,255,0.75)');
      // kazanma yıldızları
      for (i = 0; i < sp.yag.length; i++) { var s = sp.yag[i]; c.globalAlpha = Math.min(1, s.a * 3); yildiz(c, s.x, s.y, s.r * 1.4, s.c, s.a * 2, true); } c.globalAlpha = 1;
      golge(c, b.x, GY + 2, 52, 0.2);
      tavsan(c, b.x, GY - (b.yUst || 0), TS, { t: t, poz: d.sev ? 'sevin' : b.poz, yon: 1, sq: b.sq, ku: b.ku, kol: d.sev ? 1 : 0 });
    }
  };

  /* ============================================================ BÖLÜM 100 — BÜYÜK FİNAL: Ay şöleni */
  var P5 = { s0x: 380, s0y: 470, s1x: 650, s1y: 539, kick: 842, ledgeEnd: 900, alfa: 0.62, rt: 28, tx0: 770, padX: 1250, ped0: 1150, ped1: 1350, pedTop: 700, bx: 1430, sB: 0.8, bunX: 1100, bellX: 1430, bellY: 120, bellIp: 62, bellR: 56, af: 110, M: { ay_agir: 6, ay_hafif: 0.6 }, R: { ay_agir: 46, ay_hafif: 30 } };
  var dx5 = P5.s1x - P5.s0x, dy5 = P5.s1y - P5.s0y, L5 = Math.sqrt(dx5 * dx5 + dy5 * dy5);
  P5.dx = dx5 / L5; P5.dy = dy5 / L5; P5.nx = P5.dy; P5.ny = -P5.dx; P5.L = L5;
  function rampPos(s, r) { return { x: P5.s0x + P5.dx * s + P5.nx * r, y: P5.s0y + P5.dy * s + P5.ny * r }; }
  function plat5() { return [{ x0: P5.ped0, x1: P5.ped1, top: P5.pedTop, id: 'ped' }, { x0: -9999, x1: 9999, top: GY, id: 'zemin' }]; }
  function topBul5(tip) { return { tip: tip, r: P5.R[tip], m: P5.M[tip], renk: tip === 'ay_agir' ? '#6b7fd7' : '#ffe27a', ic: tip === 'ay_agir' ? '#c9d4ff' : '#ffffff' }; }
  function yeniTop5(d) {
    var s = d.slots[0];
    d.hb = null; d.tb = { x: P5.tx0, y: P5.s1y - P5.rt, v: 0, vx: 0, vy: 0, rot: 0, faz: 'dur', dur: 0, izT: 0 };
    if (s.tip) { var k = topBul5(s.tip), p = rampPos(40, k.r); d.hb = { k: k, s: 40, x: p.x, y: p.y, v: 0, rot: 0, faz: 'dur', col: false }; }
  }
  function balonYer(d) { return { x: P5.bx, y: GY - d.bal.yuk }; }
  LV[5] = {
    tepsi: [['ay_agir', 1], ['ay_hafif', 1], ['ay_balon', 1]], dikey: [320, 1560],
    hedef: { tx: P5.bx, ty: 340, bx: 1130, by: 180, mx: 1130, my: 160, gx: P5.bellX, gy: 260, gr: 260,
      ic: function (c, t) { balon(c, -16, 30, 0.12, {}); yildiz(c, 22, -8, 13, '#ffe27a', t * 0.5, true); kalp(c, 46, -24, 0.52); } },
    kur: function (d, O) {
      var p = rampPos(60, 46);
      d.slots = [
        { x: p.x, y: p.y, r: 190, ir: 62, pick: 90, kabul: ['ay_agir', 'ay_hafif'], tip: null },
        { x: P5.bx, y: GY - 120, r: 260, ir: 100, pick: 150, kabul: ['ay_balon'], tip: null }
      ];
      d.bal = { yuk: 0, alev: 0, hiz: 0, kalk: false, vurdu: false, ip: 1, sallan: 0 };
      d.zil = { sw: 0, swv: 0, yanik: 0 }; d.kablo = -1; d.padBas = 0; d.padYanik = false; d.bn = { mod: 'yer', t: 0 };
      d.b = tavsanYeni(P5.bunX); d.b.yon = 1; d.havai = 0;
      yeniTop5(d);
    },
    hazir: function (d) { return !!(d.slots[0].tip && d.slots[1].tip); },
    hamle: function (d, O) {
      var s0 = d.slots[0], s1 = d.slots[1];
      if (!s0.tip) return { k: 't', tip: 'ay_agir', x: s0.x, y: s0.y, r: 100 };
      if (!s1.tip) return { k: 't', tip: 'ay_balon', x: s1.x, y: s1.y, r: 130 };
      return { k: 'c' };
    },
    tikla: function (d, O, x, y) {
      var b = d.b;
      if (d.faz === 'kur' && d.bn.mod === 'yer' && dist(x, y, b.x, b.y - 100) < 120) { tapHop(d, O, b); return true; }
      return false;
    },
    yerlesti: function (d, O, i, tip) {
      if (i === 0) yeniTop5(d);
      else { d.bn = { mod: 'hop', t: 0 }; ses(O, 'aytavsan', 0.8); }
    },
    alindi: function (d, O, i) { if (i === 0) yeniTop5(d); else d.bn = { mod: 'yer', t: 0 }; },
    calistir: function (d, O) { d.bekle = 0; d.olu = 0; d.b.poz = 'dusun'; if (d.hb) { d.hb.faz = 'rampa'; ses(O, 'aytavsan', 0.5); } d.kosT = 0; },
    sifirla: function (d, O) {
      var s0 = d.slots[0];
      if (s0.tip === 'ay_hafif') { tepsiGeri(O, 'ay_hafif'); s0.tip = null; }
      d.bal = { yuk: 0, alev: 0, hiz: 0, kalk: false, vurdu: false, ip: 1, sallan: 0 }; d.zil = { sw: 0, swv: 0, yanik: 0 }; d.kablo = -1; d.padBas = 0; d.padYanik = false; d.izler = [];
      d.b = tavsanYeni(P5.bunX); d.bn = { mod: d.slots[1].tip ? 'icinde' : 'yer', t: 0 };
      yeniTop5(d);
    },
    oto: function (d, O) {
      if (!d.slots[0].tip) { try { O.tepsiAzalt('ay_agir'); } catch (e) {} yerlestir(d, O, 0, 'ay_agir'); }
      if (!d.slots[1].tip) { try { O.tepsiAzalt('ay_balon'); } catch (e) {} yerlestir(d, O, 1, 'ay_balon'); }
      O.calistirBas();
    },
    guncelle: function (d, dt, O) {
      var g = d.g, b = d.b, hb = d.hb, tb = d.tb, bal = d.bal, zl = d.zil, bn = d.bn;
      var kur = d.faz === 'kur';
      if (kur && bn.mod === 'yer') b.yUst = tapGuncelle(d, dt, b);
      // tavşan balona zıplar
      if (bn.mod === 'hop') {
        bn.t += dt; var H = 240, T = 2 * Math.sqrt(2 * H / g), u = bn.t / T;
        if (u >= 1) { bn.mod = 'icinde'; ef(O, 'pirilti', P5.bx, GY - 60, { adet: 8 }); ses(O, 'tok', 0.4); }
      }
      // zil salınımı
      zl.swv += (-40 * zl.sw - 1.6 * zl.swv) * dt; zl.sw += zl.swv * dt;
      if (d.faz === 'calis' || d.faz === 'kazandi') {
        // ağır / hafif top rampada
        if (hb && hb.faz === 'rampa') {
          hb.v += g * P5.dy * dt; hb.s += hb.v * dt; var rr = hb.k.r;
          if (hb.s >= P5.L) { hb.faz = 'duz'; hb.x = P5.s1x + P5.nx * rr; hb.y = P5.s1y - rr; hb.s = P5.L; }
          else { var q = rampPos(hb.s, rr); hb.x = q.x; hb.y = q.y; }
          hb.rot += hb.v / rr * dt;
        } else if (hb && hb.faz === 'duz') {
          hb.x += hb.v * dt; hb.rot += hb.v / hb.k.r * dt;
          if (hb.col) { hb.v -= P5.af * dt * (hb.v > 0 ? 1 : -1); if (Math.abs(hb.v) < 6) { hb.v = 0; hb.faz = 'son'; } }
          else if (tb.faz === 'dur') {
            var rc = hb.k.r + P5.rt, dyy = (P5.s1y - hb.k.r) - (P5.s1y - P5.rt), sep = Math.sqrt(Math.max(1, rc * rc - dyy * dyy));
            if (hb.x + sep >= tb.x) {
              var M = hb.k.m, v = hb.v; tb.v = 2 * M / (M + 1) * v; hb.v = (M - 1) / (M + 1) * v; hb.col = true; tb.faz = 'duz'; tb.vx = tb.v; hb.x = tb.x - sep;
              ses(O, 'carp', Math.min(1, 0.4 + v / 300)); ses(O, 'tok', 0.7); ef(O, 'pirilti', tb.x - 20, tb.y - 10, { adet: 12 }); ef(O, 'toz', tb.x, P5.s1y, { adet: 6 });
              d.b.poz = 'sasir';
            }
          }
        }
        // hedef top
        if (tb.faz === 'duz') {
          tb.x += tb.v * dt; tb.rot += tb.v / P5.rt * dt; tb.v -= P5.af * dt;
          if (tb.x >= P5.kick) {   // sıçrama rampası: yukarı fırlat
            if (tb.v > 20) { tb.faz = 'uc'; tb.vx = tb.v * Math.cos(P5.alfa); tb.vy = -tb.v * Math.sin(P5.alfa); tb.y -= 14; ses(O, 'aytavsan', 0.7); ef(O, 'pirilti', tb.x, tb.y, { adet: 10 }); }
          }
          if (tb.v <= 0) { tb.v = 0; tb.faz = 'dur2'; }
          tb.izT += dt; if (tb.izT > 0.14 && tb.v > 30) { tb.izT = 0; izEkle(d, tb.x, tb.y - 6, '#ffd1e6', 7); }
        } else if (tb.faz === 'uc') {
          var py = tb.y; tb.vy += g * dt; tb.x += tb.vx * dt; tb.y += tb.vy * dt; tb.rot += tb.vx / P5.rt * dt * 0.7;
          tb.izT += dt; if (tb.izT > 0.14) { tb.izT = 0; izEkle(d, tb.x, tb.y, ['#fff3a0', '#ffd1e6', '#d2f5e4'][Math.floor(d.t * 5) % 3], 9); }
          var pl = plat5(), i;
          for (i = 0; i < pl.length; i++) {
            var p = pl[i];
            if (tb.vy > 0 && py + P5.rt <= p.top + 0.5 && tb.y + P5.rt >= p.top && tb.x > p.x0 - 6 && tb.x < p.x1 + 6) {
              tb.y = p.top - P5.rt;
              if (p.id === 'ped' && Math.abs(tb.x - P5.padX) < 100) { tb.faz = 'pad'; tb.x = Math.max(P5.padX - 40, Math.min(P5.padX + 40, tb.x)); tb.vx = 0; tb.vy = 0; d.padYanik = true; d.kablo = 0; d.bal.ip = 1;
                ses(O, 'tik', 0.8); ses(O, 'isik', 0.8); ef(O, 'pirilti', tb.x, P5.pedTop - 40, { adet: 16 }); d.b.poz = 'sasir'; }
              else { tb.vy = -tb.vy * 0.4; tb.vx *= 0.6; tb.faz = 'kay'; ses(O, 'tok', 0.5); tb.dur = 0; }
              break;
            }
          }
        } else if (tb.faz === 'kay') {
          var py2 = tb.y; tb.vy += g * dt; tb.x += tb.vx * dt; tb.y += tb.vy * dt;
          if (tb.y + P5.rt >= GY) { tb.y = GY - P5.rt; if (tb.vy > 40) { tb.vy = -tb.vy * 0.45; tb.vx *= 0.7; } else { tb.vy = 0; tb.vx *= 0.97; tb.dur += dt; } }
        }
        // pad basıldı: kablo kıvılcımı, ısıtıcı, balon
        if (d.padYanik) d.padBas = Math.min(1, d.padBas + dt * 6);
        if (d.kablo >= 0) {
          d.kablo += dt;
          if (d.kablo > 0.9 && d.slots[1].tip && bal.alev < 1) bal.alev = Math.min(1, bal.alev + dt * 1.2);
          if (bal.alev >= 0.6 && !bal.kalk && d.slots[1].tip) { bal.kalk = true; ses(O, 'balon', 0.8); ses(O, 'puf', 0.6); bal.ip = 0; }
        }
        if (bal.kalk && !bal.vurdu) {
          bal.hiz = Math.min(120, bal.hiz + 55 * dt); bal.yuk += bal.hiz * dt; bal.sallan = Math.sin(d.t * 2.2) * 0.03;
          var ust = GY - 414 * P5.sB - bal.yuk, bellAlt = P5.bellY + P5.bellIp + P5.bellR * 1.75;
          if (ust <= bellAlt - 6) {
            bal.vurdu = true; bal.hiz = 0; zl.swv = 3.5; zl.yanik = 1; d.b.poz = 'sevin';
            ses(O, 'zil', 1); ses(O, 'can', 0.9); ses(O, 'isik', 0.8);
            kazanOlay(d, O);
          }
        }
        // uzun süre hiçbir şey olmazsa (boş / yanlış deneme) → Hoppala
        if (d.faz === 'calis') {
          d.bekle += dt;
          var olu = tb.faz === 'dur2' || (tb.faz === 'kay' && tb.dur > 0.7) || (tb.faz === 'uc' && tb.x > 1800);
          if (olu) d.olu = (d.olu || 0) + dt;
          var balonsuz = d.kablo > 1.9 && !d.slots[1].tip;
          if ((olu && d.olu > 0.9) || (!hb && d.bekle > 1.2) || balonsuz) { d.faz = 'hop'; d.b.poz = 'dusun'; O.hoppala(P5.bx - 200, 420); }
        }
      }
      if (d.faz === 'kazandi') {
        // bal.yuk yukarıda süzülür; zil sallanır; havai fişekler
        bal.sallan = Math.sin(d.t * 2.4) * 0.05; bal.yuk += Math.sin(d.t * 2.4) * 8 * dt;
        d.b.ft += dt;
        var KO = [
          [0.25, function () { ef(O, 'havai', 1000, 210, { renk: '#ffd23f', olcek: 2.2 }); ef(O, 'konfeti', P5.bx, 320, { adet: 50 }); ef(O, 'ay', P5.bellX, 260, { adet: 14 }); }],
          [0.9, function () { ef(O, 'havai', 700, 300, { renk: '#ff8fb0', olcek: 2 }); ef(O, 'havai', 1550, 330, { renk: '#7fd8b4', olcek: 2 }); ses(O, 'can', 0.6); }],
          [1.6, function () { ef(O, 'havai', 1150, 140, { renk: '#b9a6ff', olcek: 2.4 }); ef(O, 'kalp', P5.bx, 400, { adet: 5 }); ef(O, 'konfeti', 800, 360, { adet: 40 }); }],
          [2.3, function () { ef(O, 'havai', 520, 220, { renk: '#4aa3ff', olcek: 2 }); ef(O, 'havai', 1350, 200, { renk: '#ff9a2e', olcek: 2.2 }); ses(O, 'zil', 0.7); }],
          [3.0, function () { ef(O, 'havai', 930, 170, { renk: '#ffd23f', olcek: 2.4 }); ef(O, 'pirilti', P5.bx, 300, { adet: 30 }); ef(O, 'kalp', 1000, 600, { adet: 4 }); }]
        ];
        while (d.havai < KO.length && d.kazT >= KO[d.havai][0]) { KO[d.havai][1](); d.havai++; }
        if (d.kazT > 4.6 && !d.kazVerildi) { d.kazVerildi = true; O.kazandi(); }
      }
    },
    ciz: function (d, c, O) {
      var t = d.t, b = d.b, hb = d.hb, tb = d.tb, bal = d.bal, zl = d.zil, i;
      c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
      // rampa destekleri ve rampa
      c.strokeStyle = KON; c.lineWidth = 4.5;
      c.fillStyle = '#cbbdf3'; yuv(c, 372, P5.s0y + 14, 54, GY - P5.s0y - 4, 10); c.fill(); c.stroke();
      yuv(c, 640, P5.s1y + 14, 54, GY - P5.s1y - 4, 10); c.fill(); c.stroke();
      yuv(c, 740, P5.s1y + 22, 70, GY - P5.s1y - 12, 10); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(380, P5.s0y + 30, 10, GY - P5.s0y - 40);
      c.save(); c.translate(P5.s0x, P5.s0y); c.rotate(Math.atan2(P5.dy, P5.dx));
      c.fillStyle = '#b9a6ff'; yuv(c, -20, -4, P5.L + 40, 30, 12); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.45)'; yuv(c, 0, 2, P5.L * 0.6, 7, 3.5); c.fill(); c.restore();
      // düz raf + sıçrama rampası
      c.fillStyle = '#b9a6ff'; yuv(c, P5.s1x - 6, P5.s1y - 4, P5.kick - P5.s1x + 20, 30, 12); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(P5.kick, P5.s1y - 4); c.lineTo(P5.ledgeEnd, P5.s1y - 4 - 44 * Math.tan(P5.alfa) * 0.6 - 4); c.lineTo(P5.ledgeEnd, P5.s1y + 26); c.lineTo(P5.kick, P5.s1y + 26); c.closePath(); c.fillStyle = '#ffd45c'; c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.5)'; yuv(c, P5.s1x + 20, P5.s1y + 2, 120, 6, 3); c.fill();
      // durdurucu (koşu başlayana dek)
      if (d.faz === 'kur' || (hb && hb.faz === 'dur')) { var st = rampPos(8, 14); c.fillStyle = '#ff8a7a'; yuv(c, st.x - 12, st.y - 14, 24, 30, 8); c.fill(); c.stroke(); }
      // kaide + düğme + kablo
      c.fillStyle = '#cbbdf3'; yuv(c, P5.ped0, P5.pedTop, P5.ped1 - P5.ped0, GY - P5.pedTop + 20, 14); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(P5.ped0 + 14, P5.pedTop + 20, 12, GY - P5.pedTop - 26);
      c.restore();
      pad(c, P5.padX, P5.pedTop, 66, d.padBas, d.padYanik, t);
      // kablo (kaideden balona)
      var kx0 = P5.ped1 - 4, ky0 = P5.pedTop + 100, kx1 = P5.bx - 48, ky1 = GY - 28, kcx = P5.ped1 + 34, kcy = GY + 6;
      c.save(); c.lineCap = 'round'; c.strokeStyle = KON; c.lineWidth = 13; c.beginPath(); c.moveTo(kx0, ky0); c.quadraticCurveTo(kcx, kcy, kx1, ky1); c.stroke();
      c.strokeStyle = d.kablo >= 0 ? '#ffe27a' : '#7fd8b4'; c.lineWidth = 8; c.stroke();
      if (d.kablo >= 0 && d.kablo < 1.0) { var u = es(d.kablo / 0.9), v1 = 1 - u, bx0 = v1 * v1 * kx0 + 2 * v1 * u * kcx + u * u * kx1, by0 = v1 * v1 * ky0 + 2 * v1 * u * kcy + u * u * ky1; yildiz(c, bx0, by0, 15, '#fff3a0', t * 3, true); }
      c.restore();
      // zil direği + zil
      c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = KON; c.lineWidth = 24; c.beginPath(); c.moveTo(1580, GY + 10); c.lineTo(1580, P5.bellY); c.lineTo(P5.bellX, P5.bellY); c.stroke();
      c.strokeStyle = '#b9a6ff'; c.lineWidth = 14; c.stroke(); c.fillStyle = '#7fd8b4'; c.lineWidth = 4; c.beginPath(); c.arc(1580, P5.bellY, 17, 0, TAU); c.fill(); c.stroke(); c.restore();
      if (zl.yanik > 0) { var zg = c.createRadialGradient(P5.bellX, P5.bellY + 140, 10, P5.bellX, P5.bellY + 140, 240); zg.addColorStop(0, 'rgba(255,240,150,0.6)'); zg.addColorStop(1, 'rgba(255,240,150,0)'); c.fillStyle = zg; c.beginPath(); c.arc(P5.bellX, P5.bellY + 140, 240, 0, TAU); c.fill(); }
      zilYildiz(c, P5.bellX, P5.bellY, P5.bellIp, P5.bellR, zl.sw, zl.yanik > 0, t);
      // boş yuva işaretleri
      if (d.faz === 'kur' && !d.el) {
        if (!d.slots[0].tip) { var s0 = d.slots[0]; yuvaIsaret(c, s0, t, function (cc) { topCiz(cc, s0.x, s0.y, 46, 0, '#6b7fd7', '#c9d4ff'); }); }
        if (!d.slots[1].tip) { var s1 = d.slots[1]; yuvaIsaret(c, s1, t, function (cc) { balon(cc, P5.bx, GY, P5.sB, {}); }); }
      }
      // balon
      if (d.slots[1].tip) {
        var tp1 = tz(d, 'y1');
        if (bal.ip > 0 && bal.yuk < 2) {   // bağ iplerini
          c.save(); c.strokeStyle = KON; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(P5.bx - 40, GY - 26); c.lineTo(P5.bx - 96, GY + 4); c.moveTo(P5.bx + 40, GY - 26); c.lineTo(P5.bx + 96, GY + 4); c.stroke();
          c.fillStyle = '#ffd45c'; c.beginPath(); c.arc(P5.bx - 96, GY + 4, 6, 0, TAU); c.arc(P5.bx + 96, GY + 4, 6, 0, TAU); c.fill(); c.restore();
        }
        c.save(); c.translate(P5.bx, GY - bal.yuk - tp1); c.rotate(bal.sallan); c.translate(-P5.bx, -(GY - bal.yuk - tp1));
        balon(c, P5.bx, GY - bal.yuk - tp1, P5.sB, { t: t, alev: bal.alev, tav: d.bn.mod === 'icinde', poz: d.sev ? 'sevin' : (bal.kalk ? 'sasir' : 'bekle'), kol: d.sev ? 1 : 0, yon: 1 });
        c.restore();
      }
      izCiz(d, c);
      // toplar
      var oyn = function (k, x, y, rot, r) { topCiz(c, x, y, r, rot, k.renk, k.ic); };
      if (tb) oyn({ renk: '#ff8fb0', ic: 'rgba(255,255,255,0.75)' }, tb.x, tb.y, tb.rot, P5.rt);
      if (hb) oyn(hb.k, hb.x, hb.y, hb.rot, hb.k.r);
      // tavşan
      if (d.bn.mod === 'hop') {
        var H = 240, T = 2 * Math.sqrt(2 * H / d.g), u2 = Math.min(1, d.bn.t / T), hx = P5.bunX + (P5.bx - P5.bunX) * u2, hy = GY - 4 * H * u2 * (1 - u2);
        golge(c, hx, GY + 2, 44, 0.16);
        tavsan(c, hx, hy, TS, { t: t, poz: u2 > 0.5 ? 'sasir' : 'bekle', yon: 1, sq: u2 < 0.08 ? 0.8 : -0.4, ku: u2 < 0.5 ? 0.9 : -0.5, kol: 0.3 });
      } else if (d.bn.mod === 'yer') {
        golge(c, b.x, GY + 2, 52 - Math.min(24, (b.yUst || 0) * 0.1), 0.2);
        tavsan(c, b.x, GY - (b.yUst || 0), TS, { t: t, poz: b.poz, yon: 1, sq: b.sq, ku: b.ku });
      }
    }
  };

  /* ------------------------------------------------------------ harita kartı resimleri */
  function bolumIkon(n) {
    return function (c, r) {
      try {
        var k = r / 100;
        c.save(); c.scale(k, k); c.lineJoin = 'round'; c.lineCap = 'round';
        if (n === 1) {
          kaya(c, -40, 74, 62, 72); tavsan(c, -40, 4, 0.29, { poz: 'bekle' }); havuc(c, 50, 8, 0.56, 0.35, true);
          yildiz(c, 24, -60, 9, '#ffd45c', 0, true);
        } else if (n === 2) {
          kova(c, 34, 84, 0.46, null);
          for (var i = 0; i < 4; i++) yildiz(c, -56 + i * 22, -38 - Math.sin(i * 0.9 + 0.2) * 30 + 12, 6 + (i === 3 ? 3 : 0), '#ffd45c', i, true);
          topCiz(c, -50, 52, 22, 0.5, '#ff8fb0', 'rgba(255,255,255,0.75)');
        } else if (n === 3) {
          tuy(c, -36, -34, 0.66, -0.3); tas(c, 38, -30, 0.9, 0);
          pad(c, -36, 84, 30, 1, true, 0); pad(c, 38, 84, 30, 1, true, 0);
          yildiz(c, 0, -72, 10, '#ffd45c', 0, true);
        } else if (n === 4) {
          c.save(); c.translate(-44, 70 - GY); c.scale(0.78, 0.78); c.translate(-0.22 * 0, GY * 0.22 / 0.78); sapanTaban(c, 0, GY - 92, 1); c.restore();
          topCiz(c, -44, -18, 14, 0.3, '#ff8fb0', 'rgba(255,255,255,0.75)');
          for (var j = 0; j < 3; j++) yildiz(c, -16 + j * 22, -50 - j * 8 + (j === 2 ? 0 : 6), 6, '#ffd45c', j, true);
          yildiz(c, 54, -46, 22, '#fff3a0', 0, true); yuzlu(c, 54, -44, 20);
        } else {
          balon(c, -22, 92, 0.3, { tav: true });
          c.save(); c.translate(48, -66); zilYildiz(c, 0, 0, 18, 20, 0.1, false, 0); c.restore();
          yildiz(c, 58, 60, 8, '#ffd45c', 0, true);
        }
        c.restore();
      } catch (e) { hata('ikon', e); }
    };
  }
  function adaIkon(ctx, r) {
    try {
      ctx.save(); ctx.lineJoin = 'round';
      var g = ctx.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#4a58b4'); g.addColorStop(0.6, '#8f8ae8'); g.addColorStop(1, '#d6c9fb');
      ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = g; ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r - 1, 0, TAU); ctx.clip();
      var sx = [[-0.55, -0.55, 0.07], [-0.15, -0.72, 0.05], [0.1, -0.2, 0.06], [-0.7, -0.15, 0.045], [0.62, -0.62, 0.05]], i;
      for (i = 0; i < sx.length; i++) yildiz(ctx, sx[i][0] * r, sx[i][1] * r, sx[i][2] * r * 1.4, '#fff6c8', i, false);
      dunya(ctx, r * 0.42, -r * 0.34, r * 0.26);
      ctx.fillStyle = '#f1eaff'; ctx.strokeStyle = KON; ctx.lineWidth = Math.max(2.5, r * 0.05);
      ctx.beginPath(); ctx.ellipse(0, r * 1.18, r * 1.35, r * 0.68, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d9cdf6'; ctx.beginPath(); ctx.ellipse(-r * 0.5, r * 0.72, r * 0.2, r * 0.05, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(r * 0.46, r * 0.84, r * 0.14, r * 0.04, 0, 0, TAU); ctx.fill();
      tavsan(ctx, -r * 0.08, r * 0.64, r / 330, { poz: 'bekle' });
      ctx.restore(); ctx.restore();
    } catch (e) { hata('adaIkon', e); }
  }

  /* ------------------------------------------------------------ ADA */
  function yuvaTikla(d, O, x, y) {   // yerleşmiş eşyayı geri al
    var i, s, L = LV[d.n];
    for (i = 0; i < d.slots.length; i++) {
      s = d.slots[i]; if (!s.tip) continue;
      if (dist(x, y, s.x, s.y) < (s.pick || 95)) {
        d.el = { tip: s.tip, x: x, y: y }; s.tip = null; ses(O, 'al', 0.6);
        if (L.alindi) L.alindi(d, O, i);
        hazirGuncelle(d, O); return true;
      }
    }
    return false;
  }
  var ADA = {
    id: 'ay', sira: 20, ad: 'Ay İstasyonu', renk: '#6b7fd7',
    ikon: adaIkon,
    arkaPlan: function (ctx, W, H, K, t) { try { arkaCiz(ctx, W, H, K, t); } catch (e) { hata('arkaPlan', e); } },
    bolumler: [
      { adNo: 1, ikon: bolumIkon(1), ad: 'Havuca zıpla', sesler: { giris: 'ay1_giris', ogret: 'ay1_ogret', ipucu: 'ay1_ipucu', bitis: 'ay1_bitis' }, yerGoster: true, ipucuSonra: 1, dikeyOdak: { x0: 200, x1: 1500 } },
      { adNo: 2, ikon: bolumIkon(2), ad: 'Top uçuyor', sesler: { giris: 'ay2_giris', ogret: 'ay2_ogret', ipucu: 'ay2_ipucu', bitis: 'ay2_bitis' }, yerGoster: true, ipucuSonra: 1, dikeyOdak: { x0: 300, x1: 1580 } },
      { adNo: 3, ikon: bolumIkon(3), ad: 'Tüy ve taş', sesler: { giris: 'ay3_giris', ogret: 'ay3_ogret', ipucu: 'ay3_ipucu', bitis: 'ay3_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 300, x1: 1440 } },
      { adNo: 4, ikon: bolumIkon(4), ad: 'Sapan', sesler: { giris: 'ay4_giris', ogret: 'ay4_ogret', ipucu: 'ay4_ipucu', bitis: 'ay4_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 230, x1: 1520 } },
      { adNo: 5, ikon: bolumIkon(5), ad: 'Büyük final', sesler: { giris: 'ay5_giris', ogret: 'ay5_ogret', ipucu: 'ay5_ipucu', bitis: 'ay5_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 320, x1: 1600 } }
    ],

    baslat: function (n, O) {
      arkaN = n; onb.k = '';
      var d = { n: n, t: 0, faz: 'kur', sev: false, kazT: 0, kazVerildi: false, el: null, tp: {}, hn: null, h: null, slots: [], g: G0, eskiG: null, motor: null, izler: [], aim: null };
      try {
        var m = O.motor;
        if (m && m.gravity) { d.eskiG = { x: m.gravity.x, y: m.gravity.y, scale: m.gravity.scale }; d.motor = m; m.gravity.scale = AYG; }
        d.g = gOku(O);
        var L = LV[n] || LV[1];
        L.kur(d, O);
        O.tepsi(L.tepsi.map(function (e) { return { tip: e[0], adet: e[1], ikon: tepsiIkon(e[0]) }; }));
        O.calistirVar(n !== 4); hazirGuncelle(d, O);
        hedefKur(d, L.hedef); d.tp.kap = 0.25;
        ipucuVer(d, O);
      } catch (e) { hata('baslat', e); }
      ADA.d = d;
      return d;
    },

    guncelle: function (d, dt, O) {
      try {
        if (!d) return;
        d.t += dt;
        try { elGuncelle(d, dt, O); } catch (e) { hata('el', e); }
        if (d.h) { d.h.bt += Math.min(dt, 0.1); d.h.kt = d.sev ? d.h.kt + Math.min(dt, 0.1) : 0; }
        izGuncelle(d, dt);
        if (d.faz === 'kazandi') d.kazT += dt;
        LV[d.n].guncelle(d, dt, O);
      } catch (e) { hata('guncelle', e); }
    },

    ciz: function (d, c, O) {
      try {
        if (!d) return;
        var L = LV[d.n];
        hedefParla(d, c);
        L.ciz(d, c, O);
        hedefBalon(d, c);
        elCiz(d, c);
      } catch (e) { hata('ciz', e); }
    },

    dokun: function (d, tur, x, y, O) {
      try {
        if (!d) return;
        var L = LV[d.n];
        if (tur === 'bas' || tur === 'surukle') elDurdur(d, O);
        if (tur === 'bas' && minikTikla(d, O, x, y)) return;
        if (L.dokunOzel && L.dokunOzel(d, tur, x, y, O)) return;
        if (tur === 'bas') {
          if (d.faz === 'kur') {
            if (yuvaTikla(d, O, x, y)) return;
            if (L.sec) { var tp = L.sec(d, x, y); if (tp) { d.el = { tip: tp, x: x, y: y }; ses(O, 'al', 0.6); hazirGuncelle(d, O); return; } }
            if (L.tikla && L.tikla(d, O, x, y)) return;
          }
        } else if (tur === 'surukle') {
          if (d.el) { d.el.x = x; d.el.y = y; }
        } else if (tur === 'birak') {
          if (d.el) {
            var el = d.el; d.el = null;
            if (d.faz !== 'kur') { tepsiGeri(O, el.tip); return; }
            if (L.birak) { L.birak(d, O, x, y, el.tip); return; }
            var yi = yuvaBul(d, x, y, el.tip);
            if (yi != null) yerlestir(d, O, yi, el.tip); else { tepsiGeri(O, el.tip); ses(O, 'tik', 0.4); hazirGuncelle(d, O); }
          }
        }
      } catch (e) { hata('dokun', e); }
    },

    tepsidenAl: function (d, tip, x, y, O) {
      try {
        if (!d || d.faz !== 'kur') { tepsiGeri(O, tip); return; }
        elDurdur(d, O);
        d.el = { tip: tip, x: x, y: y };
        try { O.tepsiAzalt(tip); } catch (e) {}
        ses(O, 'al', 0.6);
      } catch (e) { hata('tepsidenAl', e); }
    },

    calistir: function (d, O) {
      try {
        if (!d) return;
        elDurdur(d, O);
        if (d.faz !== 'kur') return;
        if (d.el) { tepsiGeri(O, d.el.tip); d.el = null; }
        d.faz = 'calis'; d.sev = false;
        ses(O, 'puf', 0.5);
        LV[d.n].calistir(d, O);
      } catch (e) { hata('calistir', e); }
    },

    sifirla: function (d, O) {
      try {
        if (!d) return;
        if (d.hn) { d.hn.ph = 0; d.hn.idle = 0; d.hn.ilk = false; }
        if (d.el) { tepsiGeri(O, d.el.tip); }
        d.faz = 'kur'; d.el = null; d.sev = false; d.kazVerildi = false; d.kazT = 0; d.izler = []; d.aim = null;
        LV[d.n].sifirla(d, O);
        hazirGuncelle(d, O);
        ipucuVer(d, O);
      } catch (e) { hata('sifirla', e); }
    },

    oto: function (d, O) { try { if (d) LV[d.n].oto(d, O); } catch (e) { hata('oto', e); } },
    hamleDebug: function () { try { return hamleBul(ADA.d, global.OYUN && OYUN.ortam); } catch (e) { return null; } },   // test: bir sonraki doğru hamle

    ipucu: function (d, O) { try { if (d) elBaslat(d, O); } catch (e) { hata('ipucu', e); } },

    temizle: function (d, O) {   // ay yerçekimini ÖNCEKİ değerine aynen geri al
      try {
        if (d && d.eskiG && d.motor && d.motor.gravity) { d.motor.gravity.x = d.eskiG.x; d.motor.gravity.y = d.eskiG.y; d.motor.gravity.scale = d.eskiG.scale; d.eskiG = null; }
        if (d && d.el) { d.el = null; }
      } catch (e) { hata('temizle', e); }
    }
  };
  global.ADALAR.push(ADA);
  global.ADA_AY = ADA;
})(window);
