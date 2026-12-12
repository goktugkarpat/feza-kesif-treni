/* Feza'nın Keşif Treni — Işık Kulesi (sira 5, bölüm 21–25). Sözleşme: SPEC.md §3.
   Işık düz gider, ayna yansıtır, cisim ışığı keser (gölge), renkli cam ışığa renk verir. Işın izleme 2B, kendi hesabımız (Matter yok). */
(function (global) {
  'use strict';
  var KON = '#2b4a6b', GY = 880, PI = Math.PI, ARAD = 70, KUTU = 66, CAMR = 62, CAMS = 62 / 52;
  var RENK = { 1: [90, 150, 255], 2: [90, 235, 120], 3: [90, 235, 235], 4: [255, 95, 90], 5: [255, 120, 230], 6: [255, 225, 80], 7: [255, 238, 170] };

  function rgba(k, a, beyaz) {
    var c = RENK[k] || RENK[7], b = beyaz || 0;
    return 'rgba(' + Math.round(c[0] + (255 - c[0]) * b) + ',' + Math.round(c[1] + (255 - c[1]) * b) + ',' + Math.round(c[2] + (255 - c[2]) * b) + ',' + a + ')';
  }
  function yuvarlak(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function guv(k, f) { try { return f(); } catch (e) { global.MF && MF.hata && MF.hata('ada_isik ' + k, e); } }

  /* ================= ÇİZİM PARÇALARI ================= */
  function cizGunes(ctx, x, y, aci, t) {      // ışık veren sevimli güneşçik + ışık ağzı
    ctx.save(); ctx.translate(x, y); ctx.scale(1.25, 1.25);
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(4, 52, 40, 10, 0, 0, 7); ctx.fill();
    ctx.save(); ctx.rotate(t * 0.12);
    ctx.fillStyle = '#ffd45c'; ctx.strokeStyle = KON; ctx.lineWidth = 3.5; ctx.lineJoin = 'round';
    for (var i = 0; i < 10; i++) { ctx.save(); ctx.rotate(i * PI / 5); ctx.beginPath(); ctx.moveTo(-9, -50); ctx.lineTo(0, -66); ctx.lineTo(9, -50); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
    ctx.restore();
    // ışık ağzı (merceğin dışarı baktığı yön)
    ctx.save(); ctx.rotate(aci);
    ctx.fillStyle = '#ff8a7a'; yuvarlak(ctx, 26, -22, 40, 44, 16); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff6c8'; ctx.beginPath(); ctx.ellipse(62, 0, 6, 15, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.restore();
    var g = ctx.createRadialGradient(-12, -14, 4, 0, 0, 48); g.addColorStop(0, '#fff3a0'); g.addColorStop(0.55, '#ffd24a'); g.addColorStop(1, '#ff9f2e');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 44, 0, 7); ctx.fill(); ctx.stroke();
    // yüz (ışık yönüne doğru bakar)
    var gx = Math.cos(aci) * 4, gy = Math.sin(aci) * 4;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(-14, -6, 9, 11, 0, 0, 7); ctx.ellipse(14, -6, 9, 11, 0, 0, 7); ctx.fill();
    ctx.fillStyle = KON; ctx.beginPath(); ctx.arc(-14 + gx, -5 + gy, 5, 0, 7); ctx.arc(14 + gx, -5 + gy, 5, 0, 7); ctx.fill();
    ctx.strokeStyle = KON; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 8, 13, 0.25, PI - 0.25); ctx.stroke();
    ctx.fillStyle = 'rgba(255,120,90,0.45)'; ctx.beginPath(); ctx.ellipse(-27, 8, 7, 5, 0, 0, 7); ctx.ellipse(27, 8, 7, 5, 0, 0, 7); ctx.fill();
    ctx.restore();
  }

  function cizKule(ctx, x, y, p, t, kz) {   // deniz feneri: (x,y) = fener odası merkezi; p = parlaklık 0..1
    var SK = 1.22; y = GY - (GY - y) / SK; var yu = y + 50, h = GY - yu, wt = 78, wb = 116, kv = kz != null && kz >= 0;
    ctx.save(); ctx.translate(x, GY); ctx.scale(SK, SK); ctx.translate(-x, -GY);
    if (kv) { var zp = Math.sin(Math.min(kz, 1.2) * PI / 1.2) * 0.035 * (1 - Math.min(1, kz / 2.5)); ctx.translate(x, GY); ctx.scale(1 - zp * 0.5, 1 + zp); ctx.translate(-x, -GY); }
    ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.beginPath(); ctx.ellipse(x + 8, GY + 4, 90, 14, 0, 0, 7); ctx.fill();
    // gövde
    ctx.beginPath(); ctx.moveTo(x - wt / 2, yu); ctx.lineTo(x + wt / 2, yu); ctx.lineTo(x + wb / 2, GY); ctx.lineTo(x - wb / 2, GY); ctx.closePath();
    ctx.save(); ctx.clip(); ctx.fillStyle = '#fff5e6'; ctx.fillRect(x - 80, yu, 160, h);
    ctx.fillStyle = '#ff8a7a'; var bh = 64, k = 0;
    for (var yy = yu + 8; yy < GY; yy += bh * 2, k++) ctx.fillRect(x - 80, yy + 4, 160, bh);
    var gr = ctx.createLinearGradient(x - 60, 0, x + 60, 0); gr.addColorStop(0, 'rgba(255,255,255,0.28)'); gr.addColorStop(0.35, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(60,20,40,0.22)');
    ctx.fillStyle = gr; ctx.fillRect(x - 80, yu, 160, h); ctx.restore();
    ctx.strokeStyle = KON; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x - wt / 2, yu); ctx.lineTo(x - wb / 2, GY); ctx.lineTo(x + wb / 2, GY); ctx.lineTo(x + wt / 2, yu); ctx.stroke();
    // kapı + yüz
    if (h > 120) {
      var fy = yu + Math.min(78, h * 0.34), açık = p > 0.45;
      ctx.fillStyle = '#fff'; ctx.strokeStyle = KON; ctx.lineWidth = 3.5;
      if (açık) {
        var wk = 1;   // sağ göz: kazanınca yavaşça bir kez göz kırpar (yumuşak, yanıp sönme değil)
        if (kv) { var wq = (kz - 0.6) % 5; if (wq >= 0 && wq < 1.1) wk = 1 - 0.92 * Math.sin(wq / 1.1 * PI); }
        ctx.beginPath(); ctx.ellipse(x - 15, fy, 9, 12, 0, 0, 7); ctx.ellipse(x + 15, fy, 9, 12 * wk, 0, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = KON; ctx.beginPath(); ctx.arc(x - 15, fy + 1, 5, 0, 7); ctx.arc(x + 15, fy + 1, 5 * Math.max(0.15, wk), 0, 7); ctx.fill();
        ctx.beginPath(); if (kv) { ctx.arc(x, fy + 16, 19, 0.1, PI - 0.1); ctx.lineWidth = 4; } else ctx.arc(x, fy + 18, 15, 0.2, PI - 0.2); ctx.stroke(); ctx.lineWidth = 3.5;
      } else {
        ctx.beginPath(); ctx.arc(x - 15, fy, 9, 0.15, PI - 0.15); ctx.arc(x + 15, fy, 9, 0.15, PI - 0.15, false); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x - 24, fy); ctx.quadraticCurveTo(x - 15, fy + 9, x - 6, fy); ctx.moveTo(x + 6, fy); ctx.quadraticCurveTo(x + 15, fy + 9, x + 24, fy); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(x, fy + 20, 6, 4, 0, 0, 7); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,110,100,0.4)'; ctx.beginPath(); ctx.ellipse(x - 29, fy + 14, 7, 5, 0, 0, 7); ctx.ellipse(x + 29, fy + 14, 7, 5, 0, 0, 7); ctx.fill();
    }
    // balkon
    ctx.fillStyle = '#b9a6ff'; ctx.strokeStyle = KON; ctx.lineWidth = 4; yuvarlak(ctx, x - 62, yu - 10, 124, 20, 10); ctx.fill(); ctx.stroke();
    // fener odası
    var ic = ctx.createRadialGradient(x - 8, y - 8, 4, x, y, 50);
    ic.addColorStop(0, p > 0.02 ? 'rgba(255,252,215,1)' : '#e8f7ff'); ic.addColorStop(0.6, p > 0.02 ? 'rgba(255,224,120,1)' : '#a9d8ef'); ic.addColorStop(1, p > 0.02 ? 'rgba(255,184,70,1)' : '#7fb8dc');
    ctx.fillStyle = '#7b8aa6'; ctx.fillStyle = ic;
    yuvarlak(ctx, x - 40, y - 40, 80, 84, 22); ctx.fill();
    if (p > 0.02) { ctx.globalAlpha = p; ctx.fillStyle = 'rgba(255,255,230,0.95)'; yuvarlak(ctx, x - 40, y - 40, 80, 84, 22); ctx.fill(); ctx.globalAlpha = 1; ctx.fillStyle = ic; ctx.globalAlpha = 1 - p * 0.6; yuvarlak(ctx, x - 40, y - 40, 80, 84, 22); ctx.fill(); ctx.globalAlpha = 1; }
    ctx.strokeStyle = KON; ctx.lineWidth = 4; yuvarlak(ctx, x - 40, y - 40, 80, 84, 22); ctx.stroke();
    ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 13, y - 38); ctx.lineTo(x - 13, y + 42); ctx.moveTo(x + 13, y - 38); ctx.lineTo(x + 13, y + 42); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(x - 28, y - 14, 5, 14, 0.15, 0, 7); ctx.fill();
    // çatı
    ctx.fillStyle = '#ff8a7a'; ctx.strokeStyle = KON; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x - 52, y - 38); ctx.quadraticCurveTo(x - 40, y - 82, x, y - 92); ctx.quadraticCurveTo(x + 40, y - 82, x + 52, y - 38); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd45c'; ctx.beginPath(); ctx.arc(x, y - 96, 8, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(x - 20, y - 66, 7, 14, 0.7, 0, 7); ctx.fill();
    ctx.restore();
  }

  function cizLamba(ctx, x, y, k, p, t, kz) {      // renkli lamba (hedef): k = istenen renk anahtarı
    var SL = 1.32; y = GY - (GY - y) / SL;
    ctx.save(); ctx.translate(x, GY); ctx.scale(SL, SL); ctx.translate(-x, -GY);
    if (kz != null && kz >= 0 && p > 0.5) { var zb = Math.abs(Math.sin(Math.min(kz, 1.6) * 3.2)) * 10 * (1 - Math.min(1, kz / 1.7)); ctx.translate(0, -zb); }
    ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.beginPath(); ctx.ellipse(x + 6, GY + 4, 44, 9, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#b9a6ff'; ctx.strokeStyle = KON; ctx.lineWidth = 4; yuvarlak(ctx, x - 10, y + 46, 20, GY - y - 46, 9); ctx.fill(); ctx.stroke();
    yuvarlak(ctx, x - 36, GY - 18, 72, 22, 11); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#7fd8b4'; yuvarlak(ctx, x - 28, y + 36, 56, 22, 10); ctx.fill(); ctx.stroke();
    var c = RENK[k]; var g = ctx.createRadialGradient(x - 12, y - 14, 4, x, y, 52);
    var m = 0.68 + 0.32 * p;
    g.addColorStop(0, 'rgba(255,255,255,' + (0.4 + 0.45 * p) + ')');
    g.addColorStop(0.45, 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + m + ')');
    g.addColorStop(1, 'rgba(' + Math.round(c[0] * 0.55) + ',' + Math.round(c[1] * 0.55) + ',' + Math.round(c[2] * 0.55) + ',' + (0.55 + 0.4 * p) + ')');
    ctx.fillStyle = '#fff7e6'; ctx.beginPath(); ctx.arc(x, y, 46, 0, 7); ctx.fill();
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 46, 0, 7); ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = KON; ctx.beginPath(); ctx.arc(x, y, 46, 0, 7); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.beginPath(); ctx.ellipse(x - 17, y - 19, 8, 14, 0.7, 0, 7); ctx.fill();
    ctx.fillStyle = '#7fd8b4'; ctx.lineWidth = 4; yuvarlak(ctx, x - 22, y - 64, 44, 20, 10); ctx.fill(); ctx.stroke();
    // sevimli yüz (uyuyor / yanık)
    ctx.strokeStyle = KON; ctx.lineWidth = 3; ctx.lineCap = 'round';
    if (p > 0.5) { ctx.fillStyle = KON; ctx.beginPath(); ctx.arc(x - 12, y - 2, 4, 0, 7); ctx.arc(x + 12, y - 2, 4, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x, y + 8, 10, 0.2, PI - 0.2); ctx.stroke(); }
    else { ctx.beginPath(); ctx.moveTo(x - 17, y - 2); ctx.quadraticCurveTo(x - 12, y + 3, x - 7, y - 2); ctx.moveTo(x + 7, y - 2); ctx.quadraticCurveTo(x + 12, y + 3, x + 17, y - 2); ctx.stroke(); }
    ctx.restore();
  }

  function cizAynaGovde(ctx, n, t, ipucu, dt0) {
    ctx.save(); ctx.translate(n.x, n.y - 14 * n.kaldir);
    var sc = 1 + 0.08 * n.kaldir; ctx.scale(sc, sc);
    // taban: küçük ayak + yuvarlak mafsal
    ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.beginPath(); ctx.ellipse(0, 62 + 14 * n.kaldir, 50, 12, 0, 0, 7); ctx.fill();
    ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = KON; ctx.lineWidth = 4;
    ctx.fillStyle = '#b9a6ff'; yuvarlak(ctx, -11, 14, 22, 44, 9); ctx.fill(); ctx.stroke();
    yuvarlak(ctx, -34, 50, 68, 16, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#d6c9ff'; ctx.beginPath(); ctx.arc(0, 0, 36, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(-14, -16, 10, 5, -0.5, 0, 7); ctx.fill();
    // ayna levhası (döner): pembe çerçeve + parlak cam + yansıma çizgileri
    ctx.save(); ctx.rotate(n.aci);
    var AW = ARAD + 12;
    ctx.fillStyle = 'rgba(43,74,107,0.14)'; yuvarlak(ctx, -AW + 3, -22 + 6, 2 * AW, 44, 22); ctx.fill();
    ctx.fillStyle = '#ff9ab5'; ctx.strokeStyle = KON; ctx.lineWidth = 4; yuvarlak(ctx, -AW, -23, 2 * AW, 46, 23); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; yuvarlak(ctx, -AW + 14, -20, 2 * AW - 28, 6, 3); ctx.fill();
    var cx0 = -ARAD - 2, cw = 2 * ARAD + 4, g = ctx.createLinearGradient(0, -14, 0, 14);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, '#d3effb'); g.addColorStop(1, '#8fcdea');
    ctx.fillStyle = g; yuvarlak(ctx, cx0, -14, cw, 28, 13); ctx.fill();
    ctx.save(); yuvarlak(ctx, cx0, -14, cw, 28, 13); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    for (var q = 0; q < 3; q++) { var qx = -ARAD + 16 + q * 52 + (q === 2 ? 14 : 0), qw = q === 1 ? 7 : 14; ctx.beginPath(); ctx.moveTo(qx, 16); ctx.lineTo(qx + qw, 16); ctx.lineTo(qx + qw + 22, -16); ctx.lineTo(qx + 22, -16); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    ctx.strokeStyle = KON; ctx.lineWidth = 3; yuvarlak(ctx, cx0, -14, cw, 28, 13); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#ffd45c'; ctx.strokeStyle = KON; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(0, 0, 11, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(-3, -3, 3, 0, 7); ctx.fill();
    ctx.restore();
    var dk = n.dokT != null ? (dt0 - n.dokT) : 9;
    if (dk >= 0 && dk < 0.7) {   // dokununca yumuşak ışıltı halkası (yavaşça büyür, söner)
      var u = dk / 0.7; ctx.save(); ctx.translate(n.x, n.y); ctx.globalAlpha = (1 - u) * 0.85; ctx.strokeStyle = '#fff'; ctx.lineWidth = 8 * (1 - u) + 2;
      ctx.beginPath(); ctx.arc(0, 0, 40 + 70 * ease(u), 0, 7); ctx.stroke();
      ctx.strokeStyle = '#ffe27a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 40 + 70 * ease(u) + 6, 0, 7); ctx.stroke(); ctx.restore();
    }
    if (ipucu) {   // "çevir" halkası: iki yönlü kavisli ok (üstte + altta), yumuşak nefes alır
      var a = 0.8 + 0.2 * Math.sin(t * 2), R = 108 + 4 * Math.sin(t * 2);
      ctx.save(); ctx.translate(n.x, n.y); ctx.globalAlpha = a; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      var yaylar = [[-2.55, -0.59], [0.59, 2.55]];
      function bas(th, ileri) {
        ctx.save(); ctx.translate(Math.cos(th) * R, Math.sin(th) * R); ctx.rotate(ileri ? th : th - PI);
        ctx.beginPath(); ctx.moveTo(-24, -3); ctx.lineTo(24, -3); ctx.lineTo(0, 30); ctx.closePath();
        ctx.fillStyle = '#ffd45c'; ctx.strokeStyle = KON; ctx.lineWidth = 5; ctx.fill(); ctx.stroke(); ctx.restore();
      }
      yaylar.forEach(function (y) {
        ctx.strokeStyle = KON; ctx.lineWidth = 20; ctx.beginPath(); ctx.arc(0, 0, R, y[0], y[1]); ctx.stroke();
        ctx.strokeStyle = '#ffd45c'; ctx.lineWidth = 11; ctx.beginPath(); ctx.arc(0, 0, R, y[0], y[1]); ctx.stroke();
        bas(y[1], true); bas(y[0], false);
      });
      ctx.restore();
    }
  }

  // ---- gösteren el: çevirme yayı (21-22) / tepsiden yere sürükleme (23-25) ----
  function elYay(n) {
    var R = 108, a0 = -2.1, a1 = -0.75;   // saat yönü: ayna yukarıdan sağa doğru döner
    return [n.x + Math.cos(a0) * R, n.y + Math.sin(a0) * R, n.x + Math.cos(a1) * R, n.y + Math.sin(a1) * R];
  }
  function elHedefNokta(d) {   // 23-25: sıradaki tepsi eşyası ve konulacağı yer
    var say = function (tur) { return d.nes.filter(function (n) { return n.tepsiden && n.tur === tur; }).length; };
    if (d.no === 3) return { tip: 'ayna', x: 620, y: say('ayna') ? 270 : 560 };
    if (d.no === 4) { var L = d.lamba, o = d.hedefler[Math.min(say('kutu'), d.hedefler.length - 1)]; return { tip: 'kutu', x: L.x + (o.x - L.x) * 0.42, y: L.y + (o.y - L.y) * 0.42 }; }
    var k = d.nes.some(function (n) { return n.tip === 'cam_k'; });
    return { tip: k ? 'cam_y' : 'cam_k', x: 850, y: 500 };
  }
  function dogru22(n) { return Math.abs(Math.sin(n.hAci - 5 * D45)) < 0.02; }
  function sirada22(d, n) { return n === d.nes[0] || (n === d.nes[1] && dogru22(d.nes[0])); }   // 22: ikinci aynanın halkası ilki doğru olunca belirir
  function elGoster(d, O) {
    var no = d.no, y = null;
    if (no <= 2) {
      var m = null; d.nes.forEach(function (n) { if (!m && n.tur === 'ayna' && n.donebilir !== false) m = n; });
      if (no === 2) { m = d.nes[0]; if (dogru22(m) && d.nes[1]) m = d.nes[1]; }
      if (!m) return false; y = elYay(m);
    } else {
      var h = elHedefNokta(d); if (!(O.tepsiSayi && O.tepsiSayi(h.tip) > 0)) return false;
      var tp = global.ARAYUZ && ARAYUZ.tepsiNoktasi && ARAYUZ.tepsiNoktasi(h.tip); if (!tp || !O.ekranSahne) return false;
      var e0 = O.ekranSahne(tp.x, tp.y); y = [e0.x, e0.y, h.x, h.y];
    }
    O.gosterEl(y[0], y[1], y[2], y[3]); d.elAcik = true; return true;
  }

  /* ===== 24: yuvalar (kutunun konacağı yerler), koni, gölge ===== */
  function yuvalar(d) {
    if (!d.yuva) { d.yuva = d.hedefler.map(function (o) { return { x: d.lamba.x + (o.x - d.lamba.x) * 0.42, y: d.lamba.y + (o.y - d.lamba.y) * 0.42 }; }); }
    return d.yuva;
  }
  function cizYuvaTaban(ctx, y) {     // kutunun oturacağı sağlam taş sütun
    var top = y.y + KUTU + 2;
    ctx.save(); ctx.lineJoin = 'round'; ctx.strokeStyle = KON; ctx.lineWidth = 4; ctx.fillStyle = '#c9b8ff';
    yuvarlak(ctx, y.x - 40, top + 14, 80, GY - top - 14, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; yuvarlak(ctx, y.x - 28, top + 30, 12, GY - top - 60, 6); ctx.fill();
    ctx.fillStyle = '#b9a6ff'; yuvarlak(ctx, y.x - 84, top, 168, 22, 11); ctx.fill(); ctx.stroke();
    yuvarlak(ctx, y.x - 66, GY - 16, 132, 22, 11); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function cizBaykusDal(ctx, o) {     // baykuşun tünediği dal: yere basan ince sırık
    ctx.save(); ctx.lineJoin = 'round'; ctx.strokeStyle = KON; ctx.lineWidth = 4; ctx.fillStyle = '#f2c28a';
    yuvarlak(ctx, o.x - 9, o.y + 62, 18, GY - o.y - 62, 8); ctx.fill(); ctx.stroke();
    yuvarlak(ctx, o.x - 30, GY - 14, 60, 20, 10); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function yildiz4(ctx, x, y, r) { ctx.beginPath(); ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.closePath(); ctx.fill(); }
  function cizHayalet(ctx, d, y, kutular, t) {   // "buraya koy": kesik çizgili hayalet kutu + pırıltı + zıplayan ok
    for (var i = 0; i < kutular.length; i++) { var k = kutular[i]; if (d.tutulan !== k && Math.abs(k.x - y.x) < 60 && Math.abs(k.y - y.y) < 60) return; }
    var yak = d.tutulan && d.tutulan.tur === 'kutu' && Math.hypot(d.tutulan.x - y.x, d.tutulan.y - y.y) < 190 ? 1 : 0;
    var nb = 0.5 + 0.5 * Math.sin(t * 3.2), s = KUTU;
    ctx.save(); ctx.translate(y.x, y.y);
    var g = ctx.createRadialGradient(0, 0, 20, 0, 0, 150); g.addColorStop(0, 'rgba(255,240,170,' + (0.35 + 0.2 * nb + 0.2 * yak) + ')'); g.addColorStop(1, 'rgba(255,240,170,0)');
    ctx.fillStyle = g; ctx.fillRect(-150, -150, 300, 300);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.fillStyle = 'rgba(255,255,255,' + (0.32 + 0.12 * nb + 0.2 * yak) + ')'; yuvarlak(ctx, -s, -s, 2 * s, 2 * s, 26); ctx.fill();
    ctx.setLineDash([16, 11]); ctx.lineDashOffset = -t * 14; ctx.strokeStyle = 'rgba(255,110,120,0.95)'; ctx.lineWidth = 6; yuvarlak(ctx, -s, -s, 2 * s, 2 * s, 26); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,138,122,0.35)'; ctx.beginPath();
    for (var q = 0; q < 10; q++) { var a = -PI / 2 + q * PI / 5, rr = q % 2 ? 16 : 38; ctx.lineTo(Math.cos(a) * rr, 4 + Math.sin(a) * rr); }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,248,200,0.95)';
    for (var m = 0; m < 4; m++) { var ph = t * 1.6 + m * 1.57, sc = 0.5 + 0.5 * Math.sin(ph); yildiz4(ctx, Math.cos(m * 1.57 + 0.8) * (s + 18), Math.sin(m * 1.57 + 0.8) * (s + 18), 5 + 9 * sc); }
    var by = -s - 46 - 10 * nb;
    ctx.fillStyle = '#ff8a7a'; ctx.strokeStyle = KON; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-18, by - 16); ctx.lineTo(18, by - 16); ctx.lineTo(18, by); ctx.lineTo(30, by); ctx.lineTo(0, by + 28); ctx.lineTo(-30, by); ctx.lineTo(-18, by); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function cizKoni(ctx, d, L, o, kutular, t) {   // lamba → baykuş ışık konisi; kutunun/duvarın arkası gölge
    var dx = o.x - L.x, dy = o.y - L.y, dist = Math.hypot(dx, dy); if (dist < 1) return;
    var a0 = Math.atan2(dy, dx), ux = Math.cos(a0), uy = Math.sin(a0), len = dist + 230;
    var ha = Math.asin(Math.min(0.9, (o.r + 40) / dist));
    ctx.save();
    function koni(h) { ctx.beginPath(); ctx.moveTo(L.x, L.y); ctx.arc(L.x, L.y, len, a0 - h, a0 + h); ctx.closePath(); }
    var gr = ctx.createLinearGradient(L.x, L.y, L.x + ux * len, L.y + uy * len);
    gr.addColorStop(0, 'rgba(255,238,150,0.50)'); gr.addColorStop(0.7, 'rgba(255,230,140,0.28)'); gr.addColorStop(1, 'rgba(255,230,140,0)');
    ctx.fillStyle = gr; koni(ha * 1.2); ctx.globalAlpha = 0.5; ctx.fill(); ctx.globalAlpha = 1; koni(ha); ctx.fill();
    // gölgeler (koninin içinde kalır)
    koni(ha * 1.2); ctx.clip();
    var engel = kutular.map(function (n) { return [n.x - KUTU, n.y - KUTU, n.x + KUTU, n.y + KUTU]; });
    d.duvarlar.forEach(function (W) { engel.push([W.x, W.y, W.x + W.w, W.y + W.h]); });
    var gs = ctx.createLinearGradient(L.x, L.y, L.x + ux * len, L.y + uy * len); gs.addColorStop(0, 'rgba(84,70,176,0.36)'); gs.addColorStop(dist / len, 'rgba(84,70,176,0.34)'); gs.addColorStop(1, 'rgba(84,70,176,0)');
    ctx.fillStyle = gs;
    engel.forEach(function (e) {
      var mn = 9, mx = -9, cx = (e[0] + e[2]) / 2, cy = (e[1] + e[3]) / 2; if ((cx - L.x) * ux + (cy - L.y) * uy < 0) return;
      var P = [[e[0], e[1]], [e[2], e[1]], [e[2], e[3]], [e[0], e[3]]], A = [];
      P.forEach(function (c) { var a = Math.atan2(c[1] - L.y, c[0] - L.x) - a0; while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; A.push(a); if (a < mn) mn = a; if (a > mx) mx = a; });
      var i1 = A.indexOf(mn), i2 = A.indexOf(mx), p1 = P[i1], p2 = P[i2];
      var q1 = Math.atan2(p1[1] - L.y, p1[0] - L.x), q2 = Math.atan2(p2[1] - L.y, p2[0] - L.x);
      ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(L.x + Math.cos(q1) * 2200, L.y + Math.sin(q1) * 2200); ctx.lineTo(L.x + Math.cos(q2) * 2200, L.y + Math.sin(q2) * 2200); ctx.lineTo(p2[0], p2[1]); ctx.closePath(); ctx.fill();
    });
    ctx.restore();
    // baykuşun üstüne düşen ışık: uyanıkken sıcak parıltı
    var aw = 1 - o.uyku;
    if (aw > 0.02) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; var g2 = ctx.createRadialGradient(o.x, o.y, 6, o.x, o.y, 120); g2.addColorStop(0, 'rgba(255,236,150,' + (0.4 * aw) + ')'); g2.addColorStop(1, 'rgba(255,236,150,0)'); ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(o.x, o.y, 120, 0, 7); ctx.fill(); ctx.restore(); }
  }

  function cizKutu(ctx, n) {     // sevimli oyuncak blok (gölge yapar): mercan, yıldızlı
    ctx.save(); ctx.translate(n.x, n.y - 12 * n.kaldir); var sc = 1 + 0.08 * n.kaldir; ctx.scale(sc, sc);
    ctx.fillStyle = 'rgba(43,74,107,0.18)'; ctx.beginPath(); ctx.ellipse(4, KUTU + 8 + 12 * n.kaldir, 66, 14, 0, 0, 7); ctx.fill();
    var s = KUTU;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.fillStyle = '#ff8a7a'; ctx.strokeStyle = KON; ctx.lineWidth = 4; yuvarlak(ctx, -s, -s, 2 * s, 2 * s, 26); ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(190,60,80,0.28)'; ctx.fillRect(-s, s * 0.45, 2 * s, s); ctx.restore();
    yuvarlak(ctx, -s, -s, 2 * s, 2 * s, 26); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; yuvarlak(ctx, -s + 9, -s + 9, 34, 15, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(-s + 14, -s + 40, 5, 0, 7); ctx.fill();
    // krem yıldız
    ctx.fillStyle = '#fff7e6'; ctx.lineWidth = 3.5; ctx.beginPath();
    for (var i = 0; i < 10; i++) { var a = -PI / 2 + i * PI / 5, rr = i % 2 ? 16 : 38; ctx.lineTo(Math.cos(a) * rr, 4 + Math.sin(a) * rr); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function cizDuvar(ctx, w) {      // tombul lavanta "bulut taşı" duvar
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.fillStyle = 'rgba(43,74,107,0.16)'; ctx.beginPath(); ctx.ellipse(w.x + w.w / 2 + 6, w.y + w.h + 2, w.w / 2 + 24, 12, 0, 0, 7); ctx.fill();
    var g = ctx.createLinearGradient(w.x, 0, w.x + w.w, 0); g.addColorStop(0, '#cfc3ff'); g.addColorStop(0.6, '#b9a6ff'); g.addColorStop(1, '#9d8aee');
    ctx.fillStyle = g; ctx.strokeStyle = KON; ctx.lineWidth = 4.5; yuvarlak(ctx, w.x, w.y, w.w, w.h, 40); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 7;
    for (var yy = w.y + 90; yy < w.y + w.h - 30; yy += 100) { ctx.beginPath(); ctx.moveTo(w.x + 36, yy); ctx.lineTo(w.x + w.w - 36, yy); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; yuvarlak(ctx, w.x + 14, w.y + 24, 16, w.h - 80, 8); ctx.fill();
    // üstünde nane çimen kapağı
    ctx.fillStyle = '#7fd8b4'; ctx.strokeStyle = KON; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(w.x - 6, w.y + 30); ctx.quadraticCurveTo(w.x - 10, w.y - 24, w.x + w.w * 0.25, w.y - 16); ctx.quadraticCurveTo(w.x + w.w * 0.5, w.y - 34, w.x + w.w * 0.75, w.y - 16);
    ctx.quadraticCurveTo(w.x + w.w + 10, w.y - 24, w.x + w.w + 6, w.y + 30); ctx.quadraticCurveTo(w.x + w.w * 0.5, w.y + 12, w.x - 6, w.y + 30); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(w.x + w.w * 0.3, w.y - 6, 20, 6, -0.1, 0, 7); ctx.fill();
    ctx.restore();
  }

  function cizCam(ctx, n, t) {
    ctx.save(); ctx.translate(n.x, n.y - 12 * n.kaldir); var sc = (1 + 0.08 * n.kaldir) * CAMS; ctx.scale(sc, sc);
    var CAMR = 52; var k = n.k; var c = RENK[k];
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(0, CAMR + 12 + 12 * n.kaldir, 42, 10, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#b9a6ff'; ctx.strokeStyle = KON; ctx.lineWidth = 4; yuvarlak(ctx, -32, CAMR - 14, 64, 22, 11); ctx.fill(); ctx.stroke();
    // çerçeve
    ctx.fillStyle = '#fff7e6'; ctx.beginPath(); ctx.arc(0, 0, CAMR + 8, 0, 7); ctx.fill(); ctx.stroke();
    var g = ctx.createRadialGradient(-14, -16, 4, 0, 0, CAMR);
    g.addColorStop(0, 'rgba(255,255,255,0.8)'); g.addColorStop(0.35, 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',0.78)'); g.addColorStop(1, 'rgba(' + Math.round(c[0] * 0.7) + ',' + Math.round(c[1] * 0.7) + ',' + Math.round(c[2] * 0.7) + ',0.7)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, CAMR, 0, 7); ctx.fill();
    ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, CAMR, 0, 7); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(-19, -21, 7, 16, 0.7, 0, 7); ctx.fill();
    ctx.restore();
  }

  function cizMarti(ctx, x, y, t, s) {   // sevimli martı: tombul beyaz gövde, yumuşak kanat çırpışı
    var fl = Math.sin(t * 5) * 0.55;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = KON; ctx.lineWidth = 3.5; ctx.fillStyle = '#fff';
    for (var q = -1; q <= 1; q += 2) { ctx.save(); ctx.rotate(q * (0.25 + fl)); ctx.beginPath(); ctx.ellipse(q * 24, -6, 28, 9, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
    ctx.beginPath(); ctx.ellipse(0, 0, 18, 13, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(15, -7, 8, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd45c'; ctx.beginPath(); ctx.moveTo(22, -8); ctx.lineTo(32, -5); ctx.lineTo(22, -3); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = KON; ctx.beginPath(); ctx.arc(17, -9, 2.2, 0, 7); ctx.fill();
    ctx.restore();
  }
  var bayOnb = {}, bayRes = 0;
  function resKova(ctx) {   // çizim ölçeğini kovaya yuvarla (önbellek sık yenilenmesin)
    var a = 1; try { a = Math.abs(ctx.getTransform().a) || 1; } catch (e) {}
    return Math.min(8, Math.pow(2, Math.ceil(Math.log(Math.max(a, 0.15)) / Math.LN2 * 2 - 1e-6) / 2));
  }
  function cizBaykus(ctx, o, t) {    // sakin hâller (uyanık / uyuyan) önbellekten; geçişte canlı çizilir
    var u = o.uyku;
    if (u > 0.003 && u < 0.997) return cizBaykusCanli(ctx, o, t, false);
    var st = u >= 0.997 ? 1 : 0, res = bayRes || resKova(ctx), key = st + '|' + res, im = bayOnb[key];
    if (!im) {
      im = document.createElement('canvas'); im.width = Math.ceil(240 * res); im.height = Math.ceil(230 * res);
      var g = im.getContext('2d'); g.scale(res, res); g.translate(120, 120);
      cizBaykusCanli(g, { uyku: st, x: 0, y: 0 }, 0, true);
      bayOnb[key] = im;
    }
    ctx.save(); ctx.translate(o.x, o.y);
    if (st) { ctx.rotate(Math.sin(t * 1.1 + o.x) * 0.045); var pf = 1 + 0.02 * Math.sin(t * 1.5); ctx.translate(0, 50); ctx.scale(pf, pf); ctx.translate(0, -50); }
    ctx.drawImage(im, -120, -120, 240, 230);
    ctx.restore();
    if (st) cizUykuHarf(ctx, o, t);
  }
  function cizBaykusCanli(ctx, o, t, zYok) {    // o.uyku: 0 = uyanık (ışıktan rahatsız) .. 1 = uyuyor
    var u = o.uyku, x = o.x, y = o.y;
    ctx.save(); ctx.translate(x, y); ctx.scale(1.3, 1.3);
    if (u > 0.5) ctx.rotate(Math.sin(t * 1.1 + x) * 0.045 * ease((u - 0.5) * 2));   // uyurken usulca sallanır
    // dal
    ctx.fillStyle = '#7fd8b4'; ctx.strokeStyle = KON; ctx.lineWidth = 4;
    yuvarlak(ctx, -74, 46, 148, 24, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#9be8c6'; ctx.beginPath(); ctx.ellipse(-62, 44, 16, 9, -0.4, 0, 7); ctx.ellipse(66, 46, 16, 9, 0.4, 0, 7); ctx.fill(); ctx.stroke();
    var puf = 1 + 0.04 * u + 0.02 * Math.sin(t * 1.5) * u;
    ctx.save(); ctx.scale(puf, puf);
    // gövde
    ctx.fillStyle = '#b9a6ff'; ctx.beginPath(); ctx.ellipse(0, 6, 48, 52, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.ellipse(-26, -20, 8, 18, 0.5, 0, 7); ctx.fill(); ctx.fillStyle = '#b9a6ff';
    ctx.beginPath(); ctx.moveTo(-34, -38); ctx.lineTo(-44, -64); ctx.lineTo(-16, -48); ctx.closePath(); ctx.moveTo(34, -38); ctx.lineTo(44, -64); ctx.lineTo(16, -48); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff7e6'; ctx.beginPath(); ctx.ellipse(0, 16, 28, 34, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(185,166,255,0.9)'; ctx.lineWidth = 3; ctx.beginPath();
    for (var i = 0; i < 3; i++) { ctx.moveTo(-14, 6 + i * 14); ctx.quadraticCurveTo(0, 14 + i * 14, 14, 6 + i * 14); } ctx.stroke();
    ctx.strokeStyle = KON; ctx.lineWidth = 4;
    ctx.fillStyle = '#9a86f0'; ctx.beginPath(); ctx.ellipse(-44, 12, 12, 32, 0.15, 0, 7); ctx.ellipse(44, 12, 12, 32, -0.15, 0, 7); ctx.fill(); ctx.stroke();
    // gözler
    var ac = 1 - u;
    for (var s = -1; s <= 1; s += 2) {
      var ex = s * 17, ey = -14;
      ctx.fillStyle = '#fff6dc'; ctx.beginPath(); ctx.arc(ex, ey, 17, 0, 7); ctx.fill(); ctx.strokeStyle = KON; ctx.lineWidth = 3; ctx.stroke();
      if (ac > 0.08) {
        ctx.fillStyle = KON; ctx.beginPath(); ctx.arc(ex, ey + 2, 3 + 5 * ac, 0, 7); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex - 3, ey - 2, 2.5, 0, 7); ctx.fill();
      }
      // göz kapağı: uyudukça iner
      ctx.save(); ctx.beginPath(); ctx.arc(ex, ey, 16.5, 0, 7); ctx.clip();
      ctx.fillStyle = '#b9a6ff'; ctx.fillRect(ex - 20, ey - 20, 40, 3 + 31 * u); ctx.restore();
      ctx.strokeStyle = KON; ctx.lineWidth = 3; ctx.beginPath();
      if (u > 0.5) { ctx.moveTo(ex - 13, ey + 1); ctx.quadraticCurveTo(ex, ey + 10, ex + 13, ey + 1); }
      else { ctx.moveTo(ex - s * 14, ey - 20 - 4 * ac); ctx.lineTo(ex + s * 12, ey - 12 + 2 * ac); }
      ctx.stroke();
    }
    ctx.fillStyle = '#ffd45c'; ctx.strokeStyle = KON; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-7, 4); ctx.lineTo(7, 4); ctx.lineTo(0, 17); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (u > 0.7) { ctx.fillStyle = 'rgba(255,120,150,0.5)'; ctx.beginPath(); ctx.ellipse(-30, 6, 8, 5, 0, 0, 7); ctx.ellipse(30, 6, 8, 5, 0, 0, 7); ctx.fill(); }
    ctx.restore();
    ctx.restore();
    if (!zYok) cizUykuHarf(ctx, o, t);
  }
  function cizUykuHarf(ctx, o, t) {
    var u = o.uyku, x = o.x, y = o.y;
    // uyku harfleri
    if (u > 0.6) {
      ctx.save(); ctx.translate(x, y); ctx.scale(1.3, 1.3); ctx.translate(-x, -y); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      for (var z = 0; z < 3; z++) {
        var ph = ((t * 0.28 + z / 3) % 1), zs = 10 + z * 5 + ph * 4;
        ctx.globalAlpha = Math.min(1, ph * 4) * (1 - ph) * 1.4 * ease((u - 0.6) / 0.4);
        var zx = x + 54 + ph * 30 + z * 4, zy = y - 40 - ph * 70;
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(zx - zs, zy - zs); ctx.lineTo(zx + zs, zy - zs); ctx.lineTo(zx - zs, zy + zs); ctx.lineTo(zx + zs, zy + zs); ctx.stroke();
        ctx.strokeStyle = '#7a66e0'; ctx.lineWidth = 3.5; ctx.stroke();
      }
      ctx.restore();
    }
  }

  var lamOnb = {};
  function lamImg(ad, L, res, w, h, ox, oy, fn) {   // (L.x+ox, L.y+oy) köşeli w×h dünya kutusu önbelleği
    var key = ad + '|' + L.x + '|' + L.y + '|' + res, im = lamOnb[key];
    if (!im) {
      im = document.createElement('canvas'); im.width = Math.ceil(w * res); im.height = Math.ceil(h * res);
      var g = im.getContext('2d'); g.scale(res, res); g.translate(-(L.x + ox), -(L.y + oy)); fn(g); lamOnb[key] = im;
    }
    return im;
  }
  function cizLambaDirek(ctx, L, t) {
    var res = resKova(ctx), im = lamImg('direk', L, res, 100, GY - L.y + 20, -50, 20, function (g) { cizLambaDirekCanli(g, L, 0); });
    ctx.drawImage(im, L.x - 50, L.y + 20, 100, GY - L.y + 20);
  }
  function cizLambaBas(ctx, L, t) {
    var res = resKova(ctx);
    var gl = lamImg('parla', L, res, 480, 480, -240, -240, function (g) {
      var q = g.createRadialGradient(L.x, L.y, 2, L.x, L.y, 240); q.addColorStop(0, 'rgba(255,236,170,0.26)'); q.addColorStop(0.4, 'rgba(255,224,150,0.10)'); q.addColorStop(1, 'rgba(255,224,150,0)');
      g.fillStyle = q; g.beginPath(); g.arc(L.x, L.y, 240, 0, 7); g.fill();
    });
    var hd = lamImg('bas', L, res, 140, 160, -70, -90, function (g) { cizLambaBasCanli(g, L, 0); });
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(gl, L.x - 240, L.y - 240, 480, 480); ctx.restore();
    ctx.drawImage(hd, L.x - 70, L.y - 90, 140, 160);
  }
  function cizLambaDirekCanli(ctx, L, t) {   // 4. bölümdeki sokak feneri (ışık kaynağı)
    ctx.save();
    ctx.fillStyle = '#8fd3f4'; ctx.strokeStyle = KON; ctx.lineWidth = 4;
    yuvarlak(ctx, L.x - 14, L.y + 30, 28, GY - L.y - 30, 12); ctx.fill(); ctx.stroke();
    yuvarlak(ctx, L.x - 38, GY - 16, 76, 22, 11); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.beginPath(); ctx.ellipse(L.x + 6, GY + 6, 46, 9, 0, 0, 7); ctx.fill();
    ctx.restore();
  }
  function cizLambaBasCanli(ctx, L, t) {
    ctx.save();
    ctx.translate(L.x, L.y); ctx.scale(1.35, 1.35); ctx.translate(-L.x, -L.y);
    ctx.strokeStyle = KON; ctx.lineWidth = 4;
    ctx.fillStyle = '#8fd3f4'; yuvarlak(ctx, L.x - 32, L.y - 50, 64, 18, 9); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#8fd3f4'; yuvarlak(ctx, L.x - 28, L.y + 24, 56, 16, 8); ctx.fill(); ctx.stroke();
    var gg = ctx.createRadialGradient(L.x - 6, L.y - 8, 3, L.x, L.y, 40); gg.addColorStop(0, '#fffbe0'); gg.addColorStop(0.6, '#ffe28a'); gg.addColorStop(1, '#ffbb4a');
    ctx.fillStyle = gg; yuvarlak(ctx, L.x - 28, L.y - 34, 56, 62, 18); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(L.x - 14, L.y - 12, 5, 11, 0.2, 0, 7); ctx.fill();
    ctx.restore();
  }


  /* ================= DOKUN-SEVİN SÜRPRİZLERİ (arka plan dostları) ================= */
  var SURLER = {
    1: [['balik', 900, 770], ['ordek', 1110, 825], ['yildiz', 780, 985]],
    2: [['balik', 520, 770], ['samandira', 1010, 800], ['yildiz', 1130, 985]],
    3: [['balik', 1130, 770], ['ordek', 560, 815], ['yildiz', 700, 990]],
    4: [['balik', 500, 770], ['samandira', 1120, 805], ['yildiz', 1010, 990]],
    5: [['ordek', 650, 810], ['balik', 1010, 765], ['yildiz', 1150, 985]]
  };
  function surKur(d, no) {
    d.sur = (SURLER[no] || []).map(function (a) { return { tip: a[0], x: a[1], y: a[2], r: -9, say: 0, sp: true, tetik: -1 }; });
  }
  function surTetik(d, s, O) {
    s.r = d.t; s.say++; s.sp = false; s.tetik = -1;
    try {
      if (s.tip === 'balik') { O.ses && O.ses('sicrama', 0.6); O.efekt && O.efekt('gol', s.x, s.y, { adet: 6 }); }
      else if (s.tip === 'ordek') { O.ses && O.ses('vak', 0.8); O.efekt && O.efekt('kalp', s.x, s.y - 60, { adet: 3, yay: 30 }); }
      else if (s.tip === 'yildiz') { O.ses && O.ses('isik', 0.5); O.efekt && O.efekt('kalp', s.x, s.y - 30, { adet: 3, yay: 30 }); }
      else { O.ses && O.ses('isik', 0.7); O.efekt && O.efekt('fener', s.x, s.y - 70, { r: 90 }); }
    } catch (e) {}
  }
  function surSec(d, x, y) {
    if (!d.sur) return null;
    for (var i = 0; i < d.sur.length; i++) { var s = d.sur[i]; if (Math.hypot(x - s.x, y - (s.y - 24)) < 95) return s; }
    return null;
  }
  function cizBalik(ctx, s, t, u) {
    var wy = s.y, ay = 0, x = s.x, y = wy - 8, atla = u >= 0 && u < 1.1;
    if (atla) { var p = u / 1.1; x = s.x + (p - 0.5) * 220; y = wy - 4 * p * (1 - p) * 190; ay = Math.atan2(-760 * (1 - 2 * p), 220); }
    else x = s.x + Math.sin(t * 0.5 + s.x) * 38;
    ctx.save();
    if (!atla) { ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, wy + 2, 46 + 4 * Math.sin(t * 1.5), 9, 0, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.rect(x - 90, wy - 120, 180, 120 + 4); ctx.clip(); }
    ctx.translate(x, y); ctx.rotate(ay); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = KON; ctx.lineWidth = 3.5;
    ctx.fillStyle = '#ff8a7a'; ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(-58, -20 + 6 * Math.sin(t * 5)); ctx.lineTo(-58, 20 + 6 * Math.sin(t * 5)); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd45c'; ctx.beginPath(); ctx.moveTo(-6, -20); ctx.quadraticCurveTo(6, -40, 18, -18); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#7fd8b4'; ctx.beginPath(); ctx.ellipse(0, 0, 38, 24, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c9f3df'; ctx.beginPath(); ctx.ellipse(2, 9, 28, 10, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(-10, -12, 11, 5, -0.3, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(17, -5, 8, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = KON; ctx.beginPath(); ctx.arc(19, -4, 3.6, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(27, 6, 7, 0.2, PI - 0.6); ctx.stroke();
    ctx.restore();
  }
  function cizOrdek(ctx, s, t, u) {
    var hop = 0, tilt = 0, ag = false;
    if (u >= 0 && u < 1.3) { var q = 1 - u / 1.3; hop = Math.abs(Math.sin(u * PI * 2.6)) * 34 * q; tilt = Math.sin(u * 14) * 0.12 * q; ag = Math.sin(u * 14) > 0; }
    var x = s.x, y = s.y + Math.sin(t * 1.3 + s.x) * 3 - hop;
    ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = KON; ctx.lineWidth = 3.5;
    ctx.fillStyle = '#ffd45c'; ctx.beginPath(); ctx.moveTo(-36, -18); ctx.lineTo(-58, -36); ctx.lineTo(-30, -6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -14, 42, 26, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(26, -46, 20, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe98a'; ctx.beginPath(); ctx.ellipse(-4, -12, 20, 12, 0.2, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(12, -52, 4, 7, 0.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#ff9a52'; ctx.beginPath(); ctx.ellipse(48, -42, 14, ag ? 8 : 5, 0, 0, 7); ctx.fill(); ctx.stroke();
    if (ag) { ctx.fillStyle = '#c0485c'; ctx.beginPath(); ctx.ellipse(48, -40, 9, 3, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = KON; ctx.beginPath(); ctx.arc(30, -52, 3.6, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,120,110,0.5)'; ctx.beginPath(); ctx.ellipse(18, -40, 5, 3.5, 0, 0, 7); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.ellipse(x, s.y + 2, 54 + 4 * Math.sin(t * 1.3), 9, 0, 0.1, PI - 0.1); ctx.stroke();
  }
  function cizDenizYildizi(ctx, s, t, u) {
    var sc = 1 + 0.03 * Math.sin(t * 1.6 + s.x), r = 0, hop = 0;
    if (u >= 0 && u < 1.1) { var p = u / 1.1; r = ease(p) * PI * 2; hop = Math.sin(p * PI) * 46; sc += 0.1 * Math.sin(p * PI); }
    ctx.save(); ctx.translate(s.x, s.y - hop); ctx.rotate(r - 0.12); ctx.scale(sc, sc); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.fillStyle = 'rgba(43,74,107,0.16)'; ctx.beginPath(); ctx.ellipse(6, 30 + hop * 0.3, 40, 10, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#ff9a7a'; ctx.strokeStyle = KON; ctx.lineWidth = 4; ctx.beginPath();
    for (var i = 0; i < 10; i++) { var a = -PI / 2 + i * PI / 5, rr = i % 2 ? 22 : 48; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd0b8'; for (var k = 0; k < 5; k++) { var b = -PI / 2 + k * 2 * PI / 5; ctx.beginPath(); ctx.arc(Math.cos(b) * 32, Math.sin(b) * 32, 3.2, 0, 7); ctx.fill(); }
    ctx.rotate(-(r - 0.12));
    ctx.fillStyle = KON; ctx.beginPath(); ctx.arc(-8, -3, 3.6, 0, 7); ctx.arc(8, -3, 3.6, 0, 7); ctx.fill();
    ctx.strokeStyle = KON; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 4, 7, 0.2, PI - 0.2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(-12, -22, 5, 9, 0.5, 0, 7); ctx.fill();
    ctx.restore();
  }
  function cizSamandira(ctx, s, t, u) {
    var sal = Math.sin(t * 1.1 + s.x) * 0.06, goz = 1, par = 0.35;
    if (u >= 0 && u < 1.3) { var q = 1 - u / 1.3; sal += Math.sin(u * 9) * 0.18 * q; goz = u < 0.9 ? 0.1 : 1; par = 0.35 + 0.65 * q; }
    ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(sal);
    ctx.globalCompositeOperation = 'lighter'; var g = ctx.createRadialGradient(0, -86, 2, 0, -86, 90); g.addColorStop(0, 'rgba(255,236,150,' + par + ')'); g.addColorStop(1, 'rgba(255,236,150,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -86, 90, 0, 7); ctx.fill(); ctx.globalCompositeOperation = 'source-over';
    ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = KON; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.ellipse(0, -30, 28, 36, 0, 0, 7); ctx.fillStyle = '#fff7e6'; ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = '#ff8a7a'; ctx.fillRect(-30, -50, 60, 16); ctx.fillRect(-30, -14, 60, 16); ctx.restore();
    ctx.beginPath(); ctx.ellipse(0, -30, 28, 36, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = '#b9a6ff'; yuvarlak(ctx, -10, -74, 20, 14, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe28a'; ctx.beginPath(); ctx.arc(0, -86, 12, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = KON; ctx.beginPath(); ctx.arc(-9, -34, 3.4, 0, 7); ctx.fill();
    if (goz > 0.5) { ctx.beginPath(); ctx.arc(9, -34, 3.4, 0, 7); ctx.fill(); } else { ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(4, -34); ctx.lineTo(14, -34); ctx.stroke(); }
    ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -26, 7, 0.2, PI - 0.2); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.ellipse(s.x, s.y + 2, 40 + 3 * Math.sin(t * 1.1), 8, 0, 0.1, PI - 0.1); ctx.stroke();
  }
  function cizSurler(ctx, d, t) {
    if (!d.sur) return;
    d.sur.forEach(function (s) {
      var u = s.r >= 0 ? d.t - s.r : -1;
      ctx.save();
      if (s.tip === 'balik') cizBalik(ctx, s, t, u); else if (s.tip === 'ordek') cizOrdek(ctx, s, t, u); else if (s.tip === 'yildiz') cizDenizYildizi(ctx, s, t, u); else cizSamandira(ctx, s, t, u);
      ctx.restore();
    });
  }

  /* ================= "NE İSTİYOR?" DÜŞÜNCE BALONU (yazısız, resimli) ================= */
  var BAL_BUYUK = 1.4, BAL_MINI = 0.95, BAL_KALIS = 4.4, BAL_YENIDEN = 3.8;
  var BULUT = [[-64, 10, 44], [-22, -26, 54], [34, -22, 50], [74, 8, 40], [0, 30, 50], [-34, 32, 42], [42, 34, 42]];
  function bulutCiz(ctx, sc) {
    var lw = 3.6 / Math.max(sc, 0.5), i;
    ctx.lineJoin = 'round'; ctx.strokeStyle = KON; ctx.lineWidth = lw; ctx.fillStyle = '#ffffff';
    for (i = 0; i < BULUT.length; i++) { ctx.beginPath(); ctx.arc(BULUT[i][0], BULUT[i][1], BULUT[i][2], 0, 7); ctx.fill(); ctx.stroke(); }
    for (i = 0; i < BULUT.length; i++) { ctx.beginPath(); ctx.arc(BULUT[i][0], BULUT[i][1], BULUT[i][2] - lw * 0.4, 0, 7); ctx.fill(); }
    ctx.fillStyle = 'rgba(190,215,245,0.35)'; ctx.beginPath(); ctx.ellipse(6, 52, 74, 16, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.ellipse(-40, -52, 20, 8, -0.5, 0, 7); ctx.fill();
  }
  function ikFener(ctx, t) {      // güneş → ışık → yanan fener
    var pr = 0.5 + 0.5 * Math.sin(t * 2.2);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = KON; ctx.lineWidth = 3.5;
    // altın ışık şeridi (güneşten fenere)
    var g = ctx.createLinearGradient(-38, 0, 24, 0); g.addColorStop(0, 'rgba(255,214,90,0.95)'); g.addColorStop(1, 'rgba(255,240,170,0.95)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-40, -8); ctx.lineTo(18, -18); ctx.lineTo(18, 2); ctx.lineTo(-40, 8); ctx.closePath(); ctx.fill();
    // güneş
    ctx.save(); ctx.translate(-48, 0); ctx.fillStyle = '#ffd45c';
    for (var i = 0; i < 8; i++) { ctx.save(); ctx.rotate(i * PI / 4 + t * 0.3); ctx.beginPath(); ctx.moveTo(-5, -26); ctx.lineTo(0, -36); ctx.lineTo(5, -26); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
    ctx.beginPath(); ctx.arc(0, 0, 24, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = KON; ctx.beginPath(); ctx.arc(-8, -4, 3, 0, 7); ctx.arc(8, -4, 3, 0, 7); ctx.fill();
    ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 4, 8, 0.2, PI - 0.2); ctx.stroke(); ctx.restore();
    // fener
    ctx.save(); ctx.translate(46, 0); ctx.lineWidth = 3.5;
    ctx.fillStyle = '#fff5e6'; ctx.beginPath(); ctx.moveTo(-13, -8); ctx.lineTo(13, -8); ctx.lineTo(20, 46); ctx.lineTo(-20, 46); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff8a7a'; ctx.beginPath(); ctx.moveTo(-15, 12); ctx.lineTo(15, 12); ctx.lineTo(17, 26); ctx.lineTo(-17, 26); ctx.closePath(); ctx.fill();
    var gl = ctx.createRadialGradient(0, -22, 2, 0, -22, 44); gl.addColorStop(0, 'rgba(255,240,150,' + (0.7 + 0.2 * pr) + ')'); gl.addColorStop(1, 'rgba(255,240,150,0)');
    ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, -22, 44, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff3a0'; yuvarlak(ctx, -14, -34, 28, 26, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff8a7a'; ctx.beginPath(); ctx.moveTo(-17, -34); ctx.quadraticCurveTo(0, -56, 17, -34); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function ikBaykus(ctx, t) {     // ay + uyuyan baykuş
    ctx.save(); ctx.translate(-52, -22); ctx.fillStyle = '#ffe28a'; ctx.strokeStyle = KON; ctx.lineWidth = 3.5; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.arc(0, 0, 20, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(9, -5, 17, 0, 7); ctx.fill();
    ctx.restore();
    ctx.save(); ctx.translate(14, 4); ctx.scale(0.5, 0.5); bayRes = 1; cizBaykus(ctx, { uyku: 1, x: 0, y: 0 }, t); bayRes = 0; ctx.restore();
  }
  function ikLamba(ctx, t, k) {   // yanık renkli lamba
    var c = RENK[k] || RENK[4], pr = 0.5 + 0.5 * Math.sin(t * 2.2);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = KON; ctx.lineWidth = 3.5;
    ctx.strokeStyle = 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',0.9)'; ctx.lineWidth = 6;
    for (var i = 0; i < 10; i++) { var a = i * PI / 5 + 0.3; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 42, -6 + Math.sin(a) * 42); ctx.lineTo(Math.cos(a) * (54 + 4 * pr), -6 + Math.sin(a) * (54 + 4 * pr)); ctx.stroke(); }
    ctx.strokeStyle = KON; ctx.lineWidth = 3.5;
    ctx.fillStyle = '#7fd8b4'; yuvarlak(ctx, -16, 30, 32, 16, 7); ctx.fill(); ctx.stroke();
    var g = ctx.createRadialGradient(-10, -16, 3, 0, -6, 38); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.4, 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')'); g.addColorStop(1, 'rgb(' + Math.round(c[0] * 0.75) + ',' + Math.round(c[1] * 0.75) + ',' + Math.round(c[2] * 0.75) + ')');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -6, 34, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = KON; ctx.beginPath(); ctx.arc(-11, -8, 3.6, 0, 7); ctx.arc(11, -8, 3.6, 0, 7); ctx.fill();
    ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 9, 0.2, PI - 0.2); ctx.stroke();
  }
  function kalpCiz(ctx, s) {
    ctx.save(); ctx.scale(s, s); ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(0, 30); ctx.bezierCurveTo(-60, -4, -44, -56, 0, -28); ctx.bezierCurveTo(44, -56, 60, -4, 0, 30); ctx.closePath();
    ctx.fillStyle = '#ff6f8f'; ctx.strokeStyle = KON; ctx.lineWidth = 4.5 / Math.max(s, 0.5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(-22, -22, 9, 14, 0.6, 0, 7); ctx.fill();
    ctx.restore();
  }
  function balKur(d) {
    var l = [];
    d.hedefler.forEach(function (o) {   // mx,my = küçük hâl (hedefin hemen üstünde, hedefe binmeden); bx,by = büyük hâl
      var b = { tip: o.tur, k: o.k || 4, x: o.x, y: o.y };
      if (o.tur === 'fener') { b.tx = o.x; b.ty = o.y - 125; b.mx = o.x; b.my = b.ty - 112; b.bx = o.x - 205; b.by = Math.max(100, b.ty - 170); if (d.no === 2) { b.bx = 1090; b.by = 445; b.my = 440; b.sk = 1.12; } }   // 22: ışın y=270'te geçer; balon ışının üstünde kalsın
      else if (o.tur === 'lamba') { b.tx = o.x; b.ty = o.y - 92; b.mx = o.x; b.my = b.ty - 112; b.bx = o.x - 45; b.by = b.ty - 170; }
      else { b.tx = o.x; b.ty = o.y - 92; b.mx = o.x; b.my = b.ty - 112; b.bx = o.x; b.by = b.ty - 170; }
      l.push(b);
    });
    d.bal = { s: 0, hedef: 1, bitis: BAL_KALIS, acT: 0, hs: 0, list: l };
  }
  function gorunurAlan() {   // ekranda görünen sahne dikdörtgeni (dikeyde yan kısımlar kırpılır): balon taşmasın
    var r = { x0: -1e4, x1: 1e4, y0: -1e4, y1: 1e4 };
    try {
      var K = global.OYUN && OYUN.kamera && OYUN.kamera();
      if (K && K.s > 0 && K.ew > 0) { var m = 18 / K.s; r.x0 = -K.ox / K.s + m; r.x1 = (K.ew - K.ox) / K.s - m; r.y0 = -K.oy / K.s + m; }
    } catch (e) {}
    return r;
  }
  function balKonum(b, o) {
    var e = ease(b.s), sc = BAL_MINI + (BAL_BUYUK * (o.sk || 1) - BAL_MINI) * e;
    var x = o.mx + (o.bx - o.mx) * e, y = o.my + (o.by - o.my) * e, g = gorunurAlan();
    x = Math.max(g.x0 + 112 * sc, Math.min(g.x1 - 114 * sc, x)); y = Math.max(g.y0 + 82 * sc, y);
    return { e: e, sc: sc, x: x, y: y };
  }
  function balCiz(ctx, d, t) {
    var b = d.bal; if (!b) return;
    var al = (1 - ease(Math.min(1, b.hs * 1.8))) * Math.min(1, d.t / 0.25);
    b.list.forEach(function (o) {
      var q = balKonum(b, o), bob = Math.sin(t * 1.5 + o.mx) * 3 * (0.4 + 0.6 * q.e);
      if (al > 0.01) {
        var sc = q.sc * (1 + (1 - q.e) * 0.05 * Math.sin(t * 2.4)), ux = o.tx - q.x, uy = o.ty - (q.y + bob), ul = Math.hypot(ux, uy) || 1; ux /= ul; uy /= ul;
        ctx.save(); ctx.globalAlpha = al; ctx.translate(q.x, q.y + bob); ctx.scale(sc, sc);
        var lw = 3.6 / Math.max(sc, 0.5);   // kuyruk: iki küçük baloncuk, hedefe doğru
        ctx.strokeStyle = KON; ctx.lineWidth = lw; ctx.fillStyle = '#fff';
        var D = ul / sc, t2 = Math.min(126, D - 12);
        ctx.beginPath(); ctx.arc(ux * (t2 - 28), uy * (t2 - 28), 14, 0, 7); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(ux * t2, uy * t2, 8.5, 0, 7); ctx.fill(); ctx.stroke();
        bulutCiz(ctx, sc);
        if (o.tip === 'fener') ikFener(ctx, t); else if (o.tip === 'baykus') ikBaykus(ctx, t); else ikLamba(ctx, t, o.k);
        ctx.restore();
      }
      if (b.hs > 0.001) {   // kazanınca balon kalbe dönüşür
        var hp = Math.min(1, b.hs), hz = ease(hp) * (1 + 0.28 * Math.sin(hp * PI)) * (1 + 0.05 * Math.sin(t * 3));
        ctx.save(); ctx.translate(o.mx, o.my + Math.sin(t * 1.5 + o.mx) * 3); ctx.globalAlpha = Math.min(1, hp * 2); kalpCiz(ctx, 1.0 * hz); ctx.restore();
      }
    });
  }
  function balVur(d, x, y) {   // dokunuş balona / küçük simgeye / hedefin kendisine mi?
    var b = d.bal; if (!b || d.kazanildi) return false;
    for (var i = 0; i < b.list.length; i++) {
      var o = b.list[i], q = balKonum(b, o);
      if (q.e > 0.5 ? (Math.abs(x - q.x) < 150 && Math.abs(y - q.y) < 105) : Math.hypot(x - q.x, y - q.y) < 105) return true;
      if (Math.hypot(x - o.x, y - (o.ty + 70)) < 86) return true;
    }
    return false;
  }
  function balDokun(d, O) {
    var b = d.bal; if (!b) return;
    if (b.hedef === 1 && d.t > b.acT + 0.7) b.hedef = 0;
    else if (b.hedef === 0) { b.hedef = 1; b.acT = d.t; b.bitis = d.t + BAL_YENIDEN; try { O.ses && O.ses('pop', 0.4); } catch (e) {} }
  }
  function ilgiE(t) {   // bölüm girişinde hedef: iki yumuşak "bak buraya" kabarması (0..1)
    if (t < 0.35 || t > 2.55) return 0;
    var u = (t - 0.35) / 2.2; return Math.abs(Math.sin(u * PI * 2)) * (1 - 0.35 * u);
  }
  function ilgiHale(ctx, x, y, r, e) {
    if (e < 0.01) return;
    var g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r); g.addColorStop(0, 'rgba(255,244,190,' + (0.55 * e) + ')'); g.addColorStop(1, 'rgba(255,230,150,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }

  /* ================= IŞIN İZLEME ================= */
  function kesisSeg(px, py, dx, dy, ax, ay, bx, by) {   // ışın ile doğru parçası: t ya da -1
    var sx = bx - ax, sy = by - ay, den = dx * sy - dy * sx;
    if (Math.abs(den) < 1e-7) return -1;
    var qx = ax - px, qy = ay - py, t = (qx * sy - qy * sx) / den, u = (qx * dy - qy * dx) / den;
    return (t > 0.5 && u >= 0 && u <= 1) ? t : -1;
  }
  function kesisKutu(px, py, dx, dy, x0, y0, x1, y1) {
    var tmin = -1e9, tmax = 1e9;
    if (Math.abs(dx) < 1e-9) { if (px < x0 || px > x1) return -1; } else { var a = (x0 - px) / dx, b = (x1 - px) / dx; tmin = Math.max(tmin, Math.min(a, b)); tmax = Math.min(tmax, Math.max(a, b)); }
    if (Math.abs(dy) < 1e-9) { if (py < y0 || py > y1) return -1; } else { var c = (y0 - py) / dy, e = (y1 - py) / dy; tmin = Math.max(tmin, Math.min(c, e)); tmax = Math.min(tmax, Math.max(c, e)); }
    return (tmax >= tmin && tmin > 0.5) ? tmin : -1;
  }
  function kesisDaire(px, py, dx, dy, cx, cy, r) {   // [giris, cikis] ya da null
    var fx = px - cx, fy = py - cy, b = fx * dx + fy * dy, c = fx * fx + fy * fy - r * r, D = b * b - c;
    if (D < 0) return null; var s = Math.sqrt(D), t1 = -b - s, t2 = -b + s;
    if (t2 < 0.5) return null; return [t1, t2];
  }

  function izle(d, haric) {
    var yollar = [], hedefIsik = d.hedefler.map(function () { return 0; });
    d.kaynaklar.forEach(function (K) {
      if (K.tip !== 'isin') return;
      var px = K.x + Math.cos(K.aci) * 82, py = K.y + Math.sin(K.aci) * 82, dx = Math.cos(K.aci), dy = Math.sin(K.aci), k = K.k || 7, son = null;
      var seg = [];
      for (var sek = 0; sek < 16; sek++) {
        var tb = 2600;   // ışın ekranın içinde biter (kenarlardan taşmaz)
        if (dx > 1e-6) tb = Math.min(tb, (1570 - px) / dx); else if (dx < -1e-6) tb = Math.min(tb, (30 - px) / dx);
        if (dy > 1e-6) tb = Math.min(tb, (960 - py) / dy); else if (dy < -1e-6) tb = Math.min(tb, (50 - py) / dy);
        tb = Math.max(tb, 1);
        var bt = tb, bn = null, tur = 'bos', ti = -1, kenar = true;
        for (var i = 0; i < d.nes.length; i++) {
          var n = d.nes[i]; if (n === haric || n === son) continue;
          var t = -1;
          if (n.tur === 'ayna') { var cs = Math.cos(n.aci), sn = Math.sin(n.aci); t = kesisSeg(px, py, dx, dy, n.x - cs * ARAD, n.y - sn * ARAD, n.x + cs * ARAD, n.y + sn * ARAD); if (t > 0 && t < bt) { bt = t; bn = n; tur = 'ayna'; } }
          else if (n.tur === 'kutu') { t = kesisKutu(px, py, dx, dy, n.x - KUTU, n.y - KUTU, n.x + KUTU, n.y + KUTU); if (t > 0 && t < bt) { bt = t; bn = n; tur = 'engel'; } }
          else if (n.tur === 'cam') { var h = kesisDaire(px, py, dx, dy, n.x, n.y, CAMR); if (h && h[0] > 0.5 && h[0] < bt) { bt = h[0]; bn = n; tur = 'cam'; n._t2 = h[1]; } }
        }
        for (var w = 0; w < d.duvarlar.length; w++) { var W = d.duvarlar[w]; var tw = kesisKutu(px, py, dx, dy, W.x, W.y, W.x + W.w, W.y + W.h); if (tw > 0 && tw < bt) { bt = tw; bn = W; tur = 'engel'; } }
        for (var j = 0; j < d.hedefler.length; j++) { var H = d.hedefler[j]; if (H.tur === 'baykus') continue; var hh = kesisDaire(px, py, dx, dy, H.x, H.y, H.r); if (hh && hh[0] > 0.5 && hh[0] < bt) { bt = hh[0]; bn = H; tur = 'hedef'; ti = j; } }
        for (var gk = 0; gk < d.kaynaklar.length; gk++) { var GK = d.kaynaklar[gk]; var hg = kesisDaire(px, py, dx, dy, GK.x, GK.y, 56); if (hg && hg[0] > 0.5 && hg[0] < bt) { bt = hg[0]; bn = GK; tur = 'engel'; } }
        var qx = px + dx * bt, qy = py + dy * bt;
        seg.push({ x0: px, y0: py, x1: qx, y1: qy, k: k, son: tur === 'bos' ? 'bos' : '' });
        if (tur === 'bos') break;
        if (tur === 'hedef') { seg[seg.length - 1].son = 'hedef'; if (d.hedefler[ti].herhangi ? k > 0 : k === d.hedefler[ti].k) hedefIsik[ti] = 1; break; }
        if (tur === 'engel') { seg[seg.length - 1].son = 'engel'; break; }
        if (tur === 'ayna') {
          var m = Math.cos(bn.aci), mm = Math.sin(bn.aci), dp = dx * m + dy * mm;
          dx = 2 * dp * m - dx; dy = 2 * dp * mm - dy; px = qx; py = qy; son = bn; seg[seg.length - 1].son = 'ayna'; continue;
        }
        if (tur === 'cam') {
          var yeni = k & bn.k, t2 = bn._t2, ex = px + dx * t2, ey = py + dy * t2;
          if (yeni === 0) { seg.push({ x0: qx, y0: qy, x1: qx + dx * 26, y1: qy + dy * 26, k: k, son: 'engel' }); break; }
          seg.push({ x0: qx, y0: qy, x1: ex, y1: ey, k: yeni, son: '' });
          k = yeni; px = ex; py = ey; son = bn; continue;
        }
      }
      yollar.push(seg);
    });
    return { yollar: yollar, hedefIsik: hedefIsik };
  }

  function nokta2seg(px, py, s) {     // noktanın doğru parçasına izdüşümü: {x,y,d}
    var vx = s.x1 - s.x0, vy = s.y1 - s.y0, L2 = vx * vx + vy * vy; if (L2 < 1) return null;
    var u = ((px - s.x0) * vx + (py - s.y0) * vy) / L2; u = u < 0 ? 0 : u > 1 ? 1 : u;
    var x = s.x0 + vx * u, y = s.y0 + vy * u; return { x: x, y: y, d: Math.hypot(px - x, py - y), dikey: Math.abs(vx) < 1e-3, yatay: Math.abs(vy) < 1e-3 };
  }

  // lamba ↔ nokta arasında kutu engeli var mı (gölge)
  function golgeVar(d, L, px, py) {
    var dx = px - L.x, dy = py - L.y, mesafe = Math.hypot(dx, dy); if (mesafe < 1) return false;
    var ux = dx / mesafe, uy = dy / mesafe;
    for (var i = 0; i < d.nes.length; i++) { var n = d.nes[i]; if (n.tur !== 'kutu') continue; var t = kesisKutu(L.x, L.y, ux, uy, n.x - KUTU, n.y - KUTU, n.x + KUTU, n.y + KUTU); if (t > 0 && t < mesafe) return true; }
    for (var w = 0; w < d.duvarlar.length; w++) { var W = d.duvarlar[w]; var tw = kesisKutu(L.x, L.y, ux, uy, W.x, W.y, W.x + W.w, W.y + W.h); if (tw > 0 && tw < mesafe) return true; }
    return false;
  }

  /* ================= BÖLÜM KURULUMU ================= */
  function yeniNes(d, tur, x, y, o) {
    o = o || {};
    var n = { id: d.say++, tur: tur, x: x, y: y, aci: o.aci || 0, hAci: o.aci || 0, kilitli: !!o.kilitli, donebilir: tur === 'ayna', k: o.k, tip: o.tip, tepsiden: !!o.tepsiden, kaldir: 0, dokunuldu: false };
    d.nes.push(n); return n;
  }
  function ikAyna(ctx, r) {
    ctx.save(); ctx.rotate(-PI / 4); var w = r * 0.98;
    ctx.fillStyle = '#ff9ab5'; ctx.strokeStyle = KON; ctx.lineWidth = Math.max(2, r * 0.09); yuvarlak(ctx, -w, -r * 0.3, 2 * w, r * 0.6, r * 0.3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#d3effb'; yuvarlak(ctx, -w + r * 0.12, -r * 0.17, 2 * w - r * 0.24, r * 0.34, r * 0.17); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-r * 0.3, r * 0.17); ctx.lineTo(-r * 0.12, r * 0.17); ctx.lineTo(r * 0.06, -r * 0.17); ctx.lineTo(-r * 0.12, -r * 0.17); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(r * 0.22, r * 0.17); ctx.lineTo(r * 0.3, r * 0.17); ctx.lineTo(r * 0.48, -r * 0.17); ctx.lineTo(r * 0.4, -r * 0.17); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function ikKutu(ctx, r) {
    var s = r * 0.72; ctx.fillStyle = '#ff8a7a'; ctx.strokeStyle = KON; ctx.lineWidth = Math.max(2, r * 0.09); yuvarlak(ctx, -s, -s, 2 * s, 2 * s, s * 0.45); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; yuvarlak(ctx, -s * 0.7, -s * 0.72, s * 0.7, s * 0.26, s * 0.12); ctx.fill();
    ctx.fillStyle = '#fff7e6'; ctx.beginPath();
    for (var i = 0; i < 10; i++) { var a = -PI / 2 + i * PI / 5, rr = i % 2 ? s * 0.22 : s * 0.5; ctx.lineTo(Math.cos(a) * rr, s * 0.08 + Math.sin(a) * rr); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  function ikCam(k) {
    return function (ctx, r) {
      var c = RENK[k]; ctx.fillStyle = '#fff7e6'; ctx.strokeStyle = KON; ctx.lineWidth = Math.max(2, r * 0.09); ctx.beginPath(); ctx.arc(0, 0, r * 0.8, 0, 7); ctx.fill(); ctx.stroke();
      var g = ctx.createRadialGradient(-r * 0.25, -r * 0.3, 2, 0, 0, r * 0.65); g.addColorStop(0, 'rgba(255,255,255,0.85)'); g.addColorStop(0.4, 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',0.9)'); g.addColorStop(1, 'rgba(' + Math.round(c[0] * 0.7) + ',' + Math.round(c[1] * 0.7) + ',' + Math.round(c[2] * 0.7) + ',0.9)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, 7); ctx.fill(); ctx.stroke();
    };
  }

  var D45 = PI / 4;
  function kur(d, no, O) {
    var BEYAZ = [7];
    if (no === 1) {
      d.kaynaklar.push({ tip: 'isin', x: 420, y: 790, aci: -PI / 2, k: 7 });
      d.hedefler.push({ tur: 'fener', x: 1370, y: 300, r: 70, k: 7, herhangi: true, parlak: 0 });
      yeniNes(d, 'ayna', 420, 300, { aci: D45, kilitli: true });
    } else if (no === 2) {
      d.kaynaklar.push({ tip: 'isin', x: 200, y: 270, aci: 0, k: 7 });
      d.hedefler.push({ tur: 'fener', x: 1370, y: 620, r: 70, k: 7, herhangi: true, parlak: 0 });
      yeniNes(d, 'ayna', 800, 270, { aci: 4 * D45, kilitli: true });
      yeniNes(d, 'ayna', 800, 620, { aci: 0, kilitli: true });
    } else if (no === 3) {
      d.kaynaklar.push({ tip: 'isin', x: 400, y: 560, aci: 0, k: 7 });
      d.hedefler.push({ tur: 'fener', x: 1370, y: 270, r: 70, k: 7, herhangi: true, parlak: 0 });
      d.duvarlar.push({ x: 780, y: 450, w: 170, h: GY - 450 });
      d.tepsiToplam = { ayna: 2 };
      O.tepsi([{ tip: 'ayna', adet: 2, ikon: ikAyna }]);
    } else if (no === 4) {
      d.lamba = { x: 800, y: 380, R: 1500 };
      d.hedefler.push({ tur: 'baykus', x: 330, y: 400, r: 58, uyku: 0 });
      d.hedefler.push({ tur: 'baykus', x: 1290, y: 600, r: 58, uyku: 0 });
      d.tepsiToplam = { kutu: 2 };
      O.tepsi([{ tip: 'kutu', adet: 2, ikon: ikKutu }]);
    } else {
      d.kaynaklar.push({ tip: 'isin', x: 400, y: 500, aci: 0, k: 7 });
      d.hedefler.push({ tur: 'lamba', x: 1400, y: 500, r: 64, k: 4, parlak: 0 });
      d.tepsiToplam = { cam_k: 1, cam_y: 1 };
      O.tepsi([{ tip: 'cam_k', adet: 1, ikon: ikCam(4) }, { tip: 'cam_y', adet: 1, ikon: ikCam(2) }]);
    }
    surKur(d, no); balKur(d);
    O.calistirVar && O.calistirVar(false);
  }

  /* ================= TEPSİ / YERLEŞTİRME ================= */
  function esitle(d, O) {
    if (!d.tepsiToplam || !O.tepsiSayi) return;
    Object.keys(d.tepsiToplam).forEach(function (tip) {
      var say = 0; d.nes.forEach(function (n) { if (n.tepsiden && n.tip === tip) say++; });
      var hedef = d.tepsiToplam[tip] - say, mevcut = O.tepsiSayi(tip);
      for (var g = 0; g < 8 && mevcut !== hedef; g++) {
        if (mevcut > hedef) O.tepsiAzalt(tip); else O.tepsiArtir(tip);
        var yeni = O.tepsiSayi(tip); if (yeni === mevcut) break; mevcut = yeni;
      }
    });
  }
  function tipToK(tip) { return tip === 'cam_k' ? 4 : tip === 'cam_y' ? 2 : 1; }

  function tepsiNes(d, tip, x, y, aci) {
    if (tip === 'ayna') return yeniNes(d, 'ayna', x, y, { aci: aci == null ? D45 : aci, tepsiden: true, tip: tip });
    if (tip === 'kutu') return yeniNes(d, 'kutu', x, y, { tepsiden: true, tip: tip });
    return yeniNes(d, 'cam', x, y, { k: tipToK(tip), tepsiden: true, tip: tip });
  }

  function mıknatis(d, n, x, y) {   // yardım: ışına/gölge çizgisine yapış, fenerle hizalan
    var tut = izle(d, n), sn = null, enYakin = 56;
    if (n.tur === 'ayna' || n.tur === 'cam') {
      if (n.tur === 'ayna' && d.hedefler.length === 1) {   // feneri gören yükseklik
        var H = d.hedefler[0]; if (Math.abs(y - H.y) < 70 && x < H.x - 200) y = H.y;
      }
      tut.yollar.forEach(function (seg) { seg.forEach(function (s) {
        if (n.tur === 'cam' && s.k !== 7 && false) return;
        var q = nokta2seg(x, y, s); if (q && q.d < enYakin && Math.hypot(q.x - s.x0, q.y - s.y0) > 90) { enYakin = q.d; sn = q; } }); });
      if (sn) { if (sn.dikey) x = sn.x; else if (sn.yatay) y = sn.y; else { x = sn.x; y = sn.y; } }
    } else if (n.tur === 'kutu' && d.lamba) {
      var yq = null, yd = 150; yuvalar(d).forEach(function (yy) {
        var dd = Math.hypot(x - yy.x, y - yy.y); if (dd >= yd) return;
        for (var z = 0; z < d.nes.length; z++) { var m = d.nes[z]; if (m !== n && m.tur === 'kutu' && Math.hypot(m.x - yy.x, m.y - yy.y) < 40) return; }
        yd = dd; yq = yy;
      });
      if (yq) return { x: yq.x, y: yq.y };
      d.hedefler.forEach(function (o) {
        var q = nokta2seg(x, y, { x0: d.lamba.x, y0: d.lamba.y, x1: o.x, y1: o.y });
        if (q && q.d < enYakin && Math.hypot(q.x - o.x, q.y - o.y) > 120 && Math.hypot(q.x - d.lamba.x, q.y - d.lamba.y) > 120) { enYakin = q.d; sn = q; }
      });
      if (sn) { x = sn.x; y = sn.y; }
    }
    return { x: x, y: y };
  }

  function konumla(d, n, x, y) {
    x = Math.max(60, Math.min(1540, x)); y = Math.max(90, Math.min(985, y));
    if (y < GY - 20) { var q = mıknatis(d, n, x, y); x = q.x; y = q.y; }
    n.x = x; n.y = y; n.hy = null;
  }

  function yerGecerli(d, n) {
    if (n.y > GY - 10 || n.x < 40 || n.x > 1560 || n.y < 60) return false;
    var r = n.tur === 'kutu' ? 82 : n.tur === 'cam' ? 54 : 50;
    for (var w = 0; w < d.duvarlar.length; w++) { var W = d.duvarlar[w], cx = Math.max(W.x, Math.min(n.x, W.x + W.w)), cy = Math.max(W.y, Math.min(n.y, W.y + W.h)); if (Math.hypot(n.x - cx, n.y - cy) < r) return false; }
    for (var k = 0; k < d.kaynaklar.length; k++) if (Math.hypot(n.x - d.kaynaklar[k].x, n.y - d.kaynaklar[k].y) < r + 52) return false;
    for (var j = 0; j < d.hedefler.length; j++) if (Math.hypot(n.x - d.hedefler[j].x, n.y - d.hedefler[j].y) < r + 40) return false;
    if (d.lamba && Math.hypot(n.x - d.lamba.x, n.y - d.lamba.y) < r + 30) return false;
    return true;
  }

  function sec(d, x, y) {
    for (var i = d.nes.length - 1; i >= 0; i--) {
      var n = d.nes[i];
      if (n.tur === 'ayna') { if (Math.hypot(x - n.x, y - n.y) < 96) return n; }
      else if (n.tur === 'kutu') { if (Math.abs(x - n.x) < 80 && Math.abs(y - n.y) < 80) return n; }
      else if (Math.hypot(x - n.x, y - n.y) < 66) return n;
    }
    return null;
  }
  function don(d, n, O) {
    if (!n || !n.donebilir) return;
    n.hAci += D45; n.dokunuldu = true; n.dokT = d.t;
    try { O.ses && O.ses('isik', 0.7); O.efekt && O.efekt('pirilti', n.x, n.y, { adet: 6, yay: 40 }); } catch (e) {}
  }
  function birak(d, O) {
    var p = d.bekle; d.bekle = null; d.tutulan = null; if (!p) return;
    var n = p.n; n.birakildi = true;
    if (!p.tasindi) { don(d, n, O); d.sonBirak = O.zaman(); return; }
    d.sonBirak = O.zaman();
    if (!yerGecerli(d, n)) {
      var i = d.nes.indexOf(n); if (i >= 0 && n.tepsiden) { d.nes.splice(i, 1); esitle(d, O); try { O.ses && O.ses('pop', 0.4); } catch (e) {} }
      else if (n.onceki) { n.x = n.onceki.x; n.y = n.onceki.y; }
      return;
    }
    if (n.tur === 'kutu' && d.lamba && !yuvalar(d).some(function (yy) { return Math.hypot(n.x - yy.x, n.y - yy.y) < 3; })) {   // yuvada değilse yere otursun
      n.hy = GY - KUTU - 4; if (Math.abs(n.x - d.lamba.x) < 120) n.x = d.lamba.x + (n.x < d.lamba.x ? -120 : 120);
    }
    if (n.tur === 'cam') {   // üst üste cam olmasın: yakındaki öteki cam tepsiye geri döner (ışın yolunda tek cam)
      for (var ci = d.nes.length - 1; ci >= 0; ci--) {
        var m2 = d.nes[ci];
        if (m2 !== n && m2.tur === 'cam' && Math.hypot(m2.x - n.x, m2.y - n.y) < 118) {
          d.nes.splice(ci, 1); if (m2.tepsiden) esitle(d, O);
          try { O.efekt && O.efekt('pirilti', m2.x, m2.y, { adet: 4, yay: 30 }); O.ses && O.ses('pop', 0.35); } catch (e) {}
        }
      }
    }
    n.dokT = d.t;
    try { O.ses && O.ses('isik', 0.5); O.efekt && O.efekt('pirilti', n.x, n.y, { adet: 5, yay: 40 }); } catch (e) {}
  }

  /* ================= KUMSAL SÜSÜ (arka plan önbelleğine, sahne koordinatında) ================= */
  function kumsalSusu(g, ust) {   // ust: tepsi varsa tepsinin sahnedeki üst kenarı (süs onun üstünde kalsın)
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = KON; g.lineWidth = 3.5;
    function kule(x, by, w, h, renk) {
      var k = Math.max(4, w / 5), mw = (w - 2 * k) / 3, i;
      g.fillStyle = renk; yuvarlak(g, x - w / 2, by - h, w, h, 7); g.fill(); g.stroke();
      for (i = 0; i < 3; i++) { yuvarlak(g, x - w / 2 + i * (mw + k), by - h - 13, mw, 16, 4); g.fill(); g.stroke(); }
      g.fillStyle = 'rgba(255,255,255,0.4)'; yuvarlak(g, x - w / 2 + 6, by - h + 8, 7, h * 0.5, 3.5); g.fill();
      g.fillStyle = '#b9854d'; g.beginPath(); g.moveTo(x - 8, by - h * 0.55); g.lineTo(x - 8, by - h * 0.7); g.quadraticCurveTo(x, by - h * 0.82, x + 8, by - h * 0.7); g.lineTo(x + 8, by - h * 0.55); g.closePath(); g.fill(); g.stroke();
    }
    // kum kalesi
    var cx = 1330, by = Math.min(1050, ust - 22), i;
    g.save(); g.translate(cx, by); g.scale(0.85, 0.85); g.translate(-cx, -by);
    g.fillStyle = 'rgba(190,140,90,0.22)'; g.beginPath(); g.ellipse(cx, by + 4, 128, 14, 0, 0, 7); g.fill();
    g.fillStyle = '#f2c785'; yuvarlak(g, cx - 100, by - 48, 200, 48, 9); g.fill(); g.stroke();
    kule(cx - 92, by, 46, 92, '#f6cf94'); kule(cx + 92, by, 46, 92, '#f6cf94'); kule(cx, by, 66, 134, '#f9d9a6');
    g.fillStyle = '#b9854d'; g.beginPath(); g.moveTo(cx - 22, by); g.lineTo(cx - 22, by - 24); g.quadraticCurveTo(cx, by - 46, cx + 22, by - 24); g.lineTo(cx + 22, by); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(cx, by - 150); g.lineTo(cx, by - 196); g.stroke();
    g.fillStyle = '#ff8a7a'; g.beginPath(); g.moveTo(cx, by - 196); g.lineTo(cx + 34, by - 184); g.lineTo(cx, by - 172); g.closePath(); g.fill(); g.stroke();
    g.restore();
    // plaj topu
    var bx = 520, bb = Math.min(1012, ust - 20), r = 40, cols = ['#ff8a7a', '#fff7e6', '#ffd45c', '#fff7e6', '#6fc3f2', '#fff7e6'];
    g.fillStyle = 'rgba(190,140,90,0.22)'; g.beginPath(); g.ellipse(bx + 6, bb + 2, r * 0.95, 10, 0, 0, 7); g.fill();
    g.save(); g.beginPath(); g.arc(bx, bb - r, r, 0, 7); g.clip();
    for (i = 0; i < 6; i++) { g.fillStyle = cols[i]; g.beginPath(); g.moveTo(bx, bb - r); g.arc(bx, bb - r, r + 4, i * PI / 3 - 0.35, (i + 1) * PI / 3 - 0.35); g.closePath(); g.fill(); }
    g.restore();
    g.beginPath(); g.arc(bx, bb - r, r, 0, 7); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.75)'; g.beginPath(); g.ellipse(bx - 14, bb - r - 16, 9, 14, 0.6, 0, 7); g.fill();
    // şemsiye + havlu
    var ux = 800, ub = Math.min(1335, ust - 24);
    g.fillStyle = 'rgba(190,140,90,0.2)'; g.beginPath(); g.ellipse(ux, ub + 4, 120, 14, 0, 0, 7); g.fill();
    g.fillStyle = '#b9a6ff'; yuvarlak(g, ux - 90, ub - 24, 180, 26, 12); g.fill(); g.stroke();
    g.fillStyle = '#fff7e6'; for (i = -2; i <= 2; i++) { g.fillRect(ux - 90 + 30 + i * 28, ub - 22, 10, 22); }
    g.beginPath(); g.moveTo(ux + 20, ub - 24); g.lineTo(ux + 20, ub - 190); g.lineWidth = 6; g.stroke(); g.lineWidth = 3.5;
    var ucx = ux + 20, ucy = ub - 186, ur = 110;
    for (i = 0; i < 4; i++) {
      var a0 = PI + i * PI / 4, a1 = PI + (i + 1) * PI / 4;
      g.fillStyle = i % 2 ? '#fff7e6' : '#ff8a7a'; g.beginPath(); g.moveTo(ucx, ucy); g.ellipse(ucx, ucy, ur, ur * 0.62, 0, a0, a1); g.closePath(); g.fill(); g.stroke();
    }
    g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.ellipse(ucx - 52, ucy - 40, 10, 5, -0.5, 0, 7); g.fill();
    // kova + kürek
    var kx = 1100, kb = Math.min(1290, ust - 20);
    g.fillStyle = 'rgba(190,140,90,0.2)'; g.beginPath(); g.ellipse(kx, kb + 3, 70, 10, 0, 0, 7); g.fill();
    g.beginPath(); g.moveTo(kx - 38, kb - 66); g.quadraticCurveTo(kx, kb - 112, kx + 38, kb - 66); g.lineWidth = 5; g.stroke(); g.lineWidth = 3.5;
    g.fillStyle = '#6fc3f2'; g.beginPath(); g.moveTo(kx - 44, kb - 70); g.lineTo(kx + 44, kb - 70); g.lineTo(kx + 34, kb); g.lineTo(kx - 34, kb); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#ffd45c'; g.fillRect(kx - 41, kb - 52, 82, 14); g.strokeRect(kx - 41, kb - 52, 82, 14);
    g.fillStyle = 'rgba(255,255,255,0.45)'; yuvarlak(g, kx - 30, kb - 64, 8, 52, 4); g.fill();
    g.beginPath(); g.moveTo(kx + 90, kb - 6); g.lineTo(kx + 140, kb - 74); g.lineWidth = 7; g.stroke(); g.strokeStyle = '#ff8a7a'; g.lineWidth = 3.5; g.stroke(); g.strokeStyle = KON;
    g.fillStyle = '#ff8a7a'; g.beginPath(); g.ellipse(kx + 148, kb - 86, 16, 22, 0.55, 0, 7); g.fill(); g.stroke();
    g.restore();
  }

  /* ================= ARKA PLAN ================= */
  var TEPSI_VAR = false, onb = { c: null, key: '' }, denizOnb = { c: null, key: '', t: -9 };
  function arkaPlan(ctx, W, H, K, t) {
    var s = K.s, ox = K.ox, oy = K.oy, yh = oy + s * 650, dpr = 1;
    try { dpr = ctx.getTransform().a || 1; } catch (e) {}
    var ust = 1e4;   // tepsili bölümlerde süsler tepsinin arkasında kalmasın
    try { var KK = global.OYUN && OYUN.kamera && OYUN.kamera(); if (TEPSI_VAR && KK && KK.tepsi > 0) ust = (H - KK.tepsi - oy) / s; } catch (e) {}
    var key = [W, H, s.toFixed(3), Math.round(ox), Math.round(oy), dpr, Math.round(ust)].join('|');
    if (onb.key !== key) {
      var c = document.createElement('canvas'); c.width = Math.ceil(W * dpr); c.height = Math.ceil(H * dpr);
      var g = c.getContext('2d'); g.scale(dpr, dpr);
      var sk = g.createLinearGradient(0, 0, 0, yh);
      sk.addColorStop(0, '#8fd3f4'); sk.addColorStop(0.32, '#b9bdff'); sk.addColorStop(0.62, '#ffb3c8'); sk.addColorStop(0.86, '#ffcf9a'); sk.addColorStop(1, '#ffe9b8');
      g.fillStyle = sk; g.fillRect(0, 0, W, yh + 1);
      var sea = g.createLinearGradient(0, yh, 0, H);
      sea.addColorStop(0, '#ffb08f'); sea.addColorStop(0.14, '#d9a6d8'); sea.addColorStop(0.5, '#8fb5f0'); sea.addColorStop(1, '#6fa8e8');
      g.fillStyle = sea; g.fillRect(0, yh, W, H - yh);
      // yıldızlar (üst gökte, tohumlu, sabit)
      var r = global.MF.rnd(5150); g.fillStyle = 'rgba(255,255,255,0.9)';
      for (var i = 0; i < 14; i++) { var sx = r() * W, sy = r() * yh * 0.35, sr = 1.4 + r() * 2.2; g.globalAlpha = 0.5 + r() * 0.4; g.beginPath(); g.arc(sx, sy, sr, 0, 7); g.fill(); }
      g.globalAlpha = 1;
      // uzak adacıklar
      function adacik(cx, w, h, renk) { g.fillStyle = renk; g.beginPath(); g.moveTo(cx - w, yh + 2); g.quadraticCurveTo(cx - w * 0.4, yh - h, cx, yh - h * 0.8); g.quadraticCurveTo(cx + w * 0.5, yh - h * 1.05, cx + w, yh + 2); g.closePath(); g.fill(); }
      adacik(ox + s * 1020, s * 220, s * 70, '#b9a6ff'); adacik(ox + s * 1230, s * 130, s * 46, '#c9b8ff');
      adacik(ox + s * 180, s * 150, s * 52, '#c0b0ff');
      // küçük kulübe + yelkenli (uzakta)
      g.fillStyle = '#fff7e6'; g.fillRect(ox + s * 1000, yh - s * 66, s * 28, s * 20); g.beginPath(); g.moveTo(ox + s * 996, yh - s * 66); g.lineTo(ox + s * 1014, yh - s * 86); g.lineTo(ox + s * 1032, yh - s * 66); g.fillStyle = '#ff8a7a'; g.fill();
      g.fillStyle = 'rgba(255,214,120,0.9)'; g.fillRect(ox + s * 1008, yh - s * 60, s * 8, s * 8);
      // ön ada (zemin)
      g.save(); g.setTransform(dpr * s, 0, 0, dpr * s, dpr * ox, dpr * oy);
      var gr = g.createLinearGradient(0, GY - 30, 0, 1400); gr.addColorStop(0, '#9be8c6'); gr.addColorStop(0.1, '#7fd8b4'); gr.addColorStop(0.2, '#ffe6bd'); gr.addColorStop(1, '#ffcfa0');
      g.fillStyle = gr; g.strokeStyle = KON; g.lineWidth = 5;
      g.beginPath(); g.moveTo(-3400, GY + 8);
      for (var x = -3400; x <= 5000; x += 100) g.lineTo(x, GY + 8 - 16 * Math.sin(x * 0.011) - 8 * Math.sin(x * 0.031));
      g.lineTo(5000, 2400); g.lineTo(-3400, 2400); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.moveTo(-3400, GY + 12); for (var x2 = -3400; x2 <= 5000; x2 += 100) g.lineTo(x2, GY + 12 - 16 * Math.sin(x2 * 0.011) - 8 * Math.sin(x2 * 0.031)); for (var x3 = 5000; x3 >= -3400; x3 -= 100) g.lineTo(x3, GY + 34 - 16 * Math.sin(x3 * 0.011) - 8 * Math.sin(x3 * 0.031)); g.closePath(); g.fill();
      // kenar şeritlerde sevimli dekor: çalılar, çiçekler, kayalar
      var rr = global.MF.rnd(777);
      for (var q = 0; q < 46; q++) {
        var px = -1800 + q * 150 + rr() * 90, py = GY + 22 + rr() * 60, tip = rr();
        if (px > 120 && px < 1480 && tip < 0.7) continue;
        if (tip < 0.4) { g.fillStyle = '#6fcfa6'; g.beginPath(); g.ellipse(px, py - 8, 34, 26, 0, 0, 7); g.ellipse(px + 24, py - 4, 26, 20, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#ff7aa0'; g.beginPath(); g.arc(px - 8, py - 14, 5, 0, 7); g.arc(px + 14, py - 8, 5, 0, 7); g.fill(); }
        else if (tip < 0.7) { g.fillStyle = '#c9bcff'; g.beginPath(); g.ellipse(px, py - 6, 32, 20, 0, 0, 7); g.fill(); g.stroke(); }
        else { g.fillStyle = '#ffd45c'; g.beginPath(); g.arc(px, py - 4, 7, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#6fcfa6'; g.beginPath(); g.moveTo(px, py + 2); g.lineTo(px, py + 22); g.stroke(); g.strokeStyle = KON; }
      }
      var r3 = global.MF.rnd(4242);
      for (var q2 = 0; q2 < 70; q2++) {
        var sx2 = -1800 + q2 * 52 + r3() * 40, sy2 = GY + 70 + r3() * 480, tp = r3();
        g.lineWidth = 3; g.strokeStyle = KON; g.lineJoin = 'round'; g.lineCap = 'round';
        if (tp < 0.4) { g.fillStyle = '#fff7e6'; g.beginPath(); g.moveTo(sx2 - 15, sy2 + 8); g.quadraticCurveTo(sx2 - 18, sy2 - 14, sx2, sy2 - 16); g.quadraticCurveTo(sx2 + 18, sy2 - 14, sx2 + 15, sy2 + 8); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = 'rgba(255,138,122,0.8)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(sx2, sy2 + 6); g.lineTo(sx2, sy2 - 12); g.moveTo(sx2 - 8, sy2 + 6); g.lineTo(sx2 - 8, sy2 - 8); g.moveTo(sx2 + 8, sy2 + 6); g.lineTo(sx2 + 8, sy2 - 8); g.stroke(); }
        else if (tp < 0.65) { g.fillStyle = '#e3d9ff'; g.beginPath(); g.ellipse(sx2, sy2, 14 + r3() * 8, 9, 0, 0, 7); g.fill(); g.stroke(); }
        else if (tp < 0.8) { g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 5; g.beginPath(); g.moveTo(sx2 - 30, sy2); g.quadraticCurveTo(sx2, sy2 - 12, sx2 + 30, sy2); g.stroke(); }
      }
      // kumsal oyuncakları (alt yarı boş kalmasın): kum kalesi, plaj topu, şemsiye, kova + kürek
      kumsalSusu(g, ust);
      g.restore();
      onb.c = c; onb.key = key;
    }
    ctx.drawImage(onb.c, 0, 0, W, H);
    // büyük batan güneş (yumuşak, nefes alır)
    var gx = ox + s * 700, gr0 = s * (150 + 4 * Math.sin(t * 0.25));
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, yh + 1); ctx.clip();
    var gl = ctx.createRadialGradient(gx, yh, 0, gx, yh, gr0 * 3.2); gl.addColorStop(0, 'rgba(255,230,160,0.75)'); gl.addColorStop(0.3, 'rgba(255,170,110,0.35)'); gl.addColorStop(1, 'rgba(255,120,120,0)');
    ctx.fillStyle = gl; ctx.fillRect(gx - gr0 * 3.2, Math.max(0, yh - gr0 * 3.2), gr0 * 6.4, Math.min(yh, gr0 * 3.2) + 1);
    var sg = ctx.createLinearGradient(0, yh - gr0, 0, yh); sg.addColorStop(0, '#ffe9a0'); sg.addColorStop(1, '#ff9a52');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(gx, yh + gr0 * 0.35, gr0, 0, 7); ctx.fill();
    // bulutlar (yavaş kayar)
    for (var b = 0; b < 6; b++) {
      var bx = ((b * 520 + t * (6 + b * 1.5)) % 2800) - 600, by = 140 + (b % 3) * 90 + (b > 2 ? 40 : 0);
      var X = ox + s * bx, Y = oy + s * by;
      ctx.fillStyle = b % 2 ? 'rgba(255,255,255,0.78)' : 'rgba(255,240,235,0.7)';
      ctx.beginPath(); ctx.ellipse(X, Y, s * 110, s * 20, 0, 0, 7); ctx.ellipse(X + s * 60, Y - s * 10, s * 70, s * 18, 0, 0, 7); ctx.ellipse(X - s * 50, Y + s * 6, s * 60, s * 14, 0, 0, 7); ctx.fill();
    }
    // martılar (uzakta, küçük, yavaş)
    ctx.strokeStyle = 'rgba(43,74,107,0.55)'; ctx.lineWidth = Math.max(1.5, s * 2.4); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (var m = 0; m < 5; m++) {
      var mx = ((m * 430 + t * (14 + m * 3)) % 2600) - 500, my = 190 + (m * 61) % 190 + 14 * Math.sin(t * 0.4 + m);
      var fl = Math.sin(t * 2.2 + m * 1.7) * 7 * s, X2 = ox + s * mx, Y2 = oy + s * my, sz = s * (13 + (m % 3) * 4);
      ctx.beginPath(); ctx.moveTo(X2 - sz * 1.5, Y2 - fl * 0.8 - sz * 0.2); ctx.quadraticCurveTo(X2 - sz * 0.6, Y2 - fl - sz * 0.5, X2, Y2); ctx.quadraticCurveTo(X2 + sz * 0.6, Y2 - fl - sz * 0.5, X2 + sz * 1.5, Y2 - fl * 0.8 - sz * 0.2); ctx.stroke();
    }
    ctx.restore();
    // deniz: güneş yansıması + yavaş dalgalar (ayrı tuvalde, saniyede ~30 kez yenilenir)
    var sh = Math.max(1, Math.ceil((H - yh) * dpr)), sk2 = key + '|' + sh;
    if (!denizOnb.c || denizOnb.key !== sk2) { denizOnb.c = document.createElement('canvas'); denizOnb.c.width = Math.ceil(W * dpr); denizOnb.c.height = sh; denizOnb.key = sk2; denizOnb.t = -9; }
    if (Math.abs(t - denizOnb.t) >= 0.033 || t < denizOnb.t) {
      denizOnb.t = t;
      var dc = denizOnb.c.getContext('2d'); dc.setTransform(1, 0, 0, 1, 0, 0); dc.clearRect(0, 0, denizOnb.c.width, denizOnb.c.height);
      dc.setTransform(dpr, 0, 0, dpr, 0, -yh * dpr);
      var ctx0 = ctx; ctx = dc;
      ctx.save(); ctx.beginPath(); ctx.rect(0, yh, W, H - yh); ctx.clip();
    for (var w = 0; w < 13; w++) {
      var f = (w + 1) / 13, wy = yh + (H - yh) * Math.pow(f, 1.5) * 0.92 + 3, amp = 1.5 + 5 * f, wl = 60 + 220 * f;
      ctx.lineWidth = Math.max(1.5, 1.5 + 3 * f * s); ctx.strokeStyle = 'rgba(255,255,255,' + (0.35 - 0.2 * f) + ')';
      ctx.beginPath(); var ph = t * (0.35 + 0.15 * f) + w * 1.7;
      for (var xx = -20; xx <= W + 20; xx += 22) { var yy = wy + amp * Math.sin(xx / wl * 6.28 + ph); if (xx === -20) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy); }
      ctx.stroke();
      // güneş yolu (pırıltı çizgileri)
      var cw = (60 + 240 * f) * s * 0.55; ctx.strokeStyle = 'rgba(255,236,170,' + (0.5 - 0.28 * f) + ')'; ctx.lineWidth = 2 + 3 * f * s;
      var cx0 = gx + 14 * Math.sin(t * 0.3 + w) * f; ctx.beginPath(); ctx.moveTo(cx0 - cw * (0.4 + 0.3 * Math.sin(w * 2.1)), wy + 6); ctx.lineTo(cx0 + cw * (0.4 + 0.3 * Math.cos(w * 1.3)), wy + 6); ctx.stroke();
    }
      ctx.restore();
      ctx = ctx0;
    }
    ctx.drawImage(denizOnb.c, 0, yh, W, H - yh);
  }

  /* ================= ADA TANIMI ================= */
  var ADA = {
    id: 'isik', sira: 5, ad: 'Işık Kulesi', renk: '#e8a24c',
    ikon: function (ctx, r) {
      guv('ikon', function () {
        ctx.save(); var s = r / 50;
        var g = ctx.createRadialGradient(0, 8 * s, 4, 0, 8 * s, 60 * s); g.addColorStop(0, 'rgba(255,226,140,0.9)'); g.addColorStop(1, 'rgba(255,226,140,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -14 * s, 58 * s, 0, 7); ctx.fill();
        ctx.fillStyle = '#fff5e6'; ctx.strokeStyle = KON; ctx.lineWidth = 3.5 * s; ctx.beginPath(); ctx.moveTo(-15 * s, -8 * s); ctx.lineTo(15 * s, -8 * s); ctx.lineTo(22 * s, 40 * s); ctx.lineTo(-22 * s, 40 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ff8a7a'; ctx.beginPath(); ctx.moveTo(-17 * s, 8 * s); ctx.lineTo(17 * s, 8 * s); ctx.lineTo(19 * s, 22 * s); ctx.lineTo(-19 * s, 22 * s); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffe28a'; yuvarlak(ctx, -13 * s, -28 * s, 26 * s, 22 * s, 7 * s); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ff8a7a'; ctx.beginPath(); ctx.moveTo(-17 * s, -28 * s); ctx.quadraticCurveTo(0, -52 * s, 17 * s, -28 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      });
    },
    arkaPlan: function (ctx, W, H, K, t) { guv('arkaPlan', function () { arkaPlan(ctx, W, H, K, t); }); },
    bolumler: [
      { adNo: 1, ad: 'Aynayı çevir', sesler: { giris: 'isik1_giris', ogret: 'isik1_ogret', ipucu: 'isik1_ipucu', bitis: 'isik1_bitis' }, yerGoster: true, ipucuSonra: 1 },
      { adNo: 2, ad: 'İki köşe', sesler: { giris: 'isik2_giris', ogret: 'isik2_ogret', ipucu: 'isik2_ipucu', bitis: 'isik2_bitis' }, yerGoster: true, ipucuSonra: 1 },
      { adNo: 3, ad: 'Aynaları koy', sesler: { giris: 'isik3_giris', ogret: 'isik3_ogret', ipucu: 'isik3_ipucu', bitis: 'isik3_bitis' }, yerGoster: false, ipucuSonra: 2 },
      { adNo: 4, ad: 'Baykuş uyusun', sesler: { giris: 'isik4_giris', ogret: 'isik4_ogret', ipucu: 'isik4_ipucu', bitis: 'isik4_bitis' }, yerGoster: false, ipucuSonra: 2 },
      { adNo: 5, ad: 'Renkli ışık', sesler: { giris: 'isik5_giris', ogret: 'isik5_ogret', ipucu: 'isik5_ipucu', bitis: 'isik5_bitis' }, yerGoster: false, ipucuSonra: 2 }
    ],

    baslat: function (adaNo, O) {
      var d = { no: adaNo, say: 1, t: 0, nes: [], kaynaklar: [], hedefler: [], duvarlar: [], lamba: null, tepsiToplam: null, bekle: null, tutulan: null, iz: null, tut: 0, kazanildi: false, sonBirak: 0, sonBas: 0, kz: -1 };
      guv('baslat', function () { kur(d, adaNo, O); d.iz = izle(d); TEPSI_VAR = !!d.tepsiToplam; });
      return d;
    },

    guncelle: function (d, dt, O) {
      guv('guncelle', function () {
        d.t += dt;
        if (d.tutulan || d.kazanildi) d.sonEtk = d.t;
        if (d.elAcik && (d.kazanildi || d.t >= d.elBitis)) { d.elAcik = false; O.gosterEl && O.gosterEl(null); }
        else if (!d.elAcik && O.gosterEl) {
          var tz = d.t - (d.sonEtk || 0), bs = d.no === 1 ? 3 : 8, pr = d.no === 1 ? 5 : 7;
          if (tz >= bs) { var ph = (tz - bs) % pr; if (ph < 3.0 && elGoster(d, O)) d.elBitis = d.t + 3.6 - ph; }
        }
        for (var i = 0; i < d.nes.length; i++) {
          var n = d.nes[i], f = Math.min(1, dt * 14), df = n.hAci - n.aci;
          n.aci = Math.abs(df) < 0.0005 ? n.hAci : n.aci + df * f;
          if (n.hy != null && d.tutulan !== n) { n.vy = (n.vy || 0) + dt * 2600; n.y += n.vy * dt; if (n.y >= n.hy) { n.y = n.hy; n.vy = 0; n.hy = null; } } else n.vy = 0;
          var kh = (d.tutulan === n) ? 1 : 0; n.kaldir += (kh - n.kaldir) * Math.min(1, dt * 12);
        }
        d.iz = izle(d);
        var hepsi = true;
        if (d.lamba) {
          d.hedefler.forEach(function (o) {
            var yan = (o.r * 0.8), dx = o.x - d.lamba.x, dy = o.y - d.lamba.y, L = Math.hypot(dx, dy) || 1, px = -dy / L, py = dx / L;
            var golge = golgeVar(d, d.lamba, o.x, o.y) && golgeVar(d, d.lamba, o.x + px * yan, o.y + py * yan) && golgeVar(d, d.lamba, o.x - px * yan, o.y - py * yan);
            o.golge = golge; o.uyku += ((golge ? 1 : 0) - o.uyku) * Math.min(1, dt * 1.8);
            if (o.uyku < 0.97) hepsi = false;
          });
        } else {
          d.hedefler.forEach(function (o, j) {
            var yak = d.iz.hedefIsik[j] ? 1 : 0; o.parlak += (yak - o.parlak) * Math.min(1, dt * (yak ? 2.6 : 1.4));
            if (yak && o.parlak > 0.995) o.parlak = 1;
            if (o.parlak < 0.97) hepsi = false;
          });
        }
        var bl = d.bal;
        if (bl) {
          if (d.kazanildi) { bl.hedef = 0; bl.hs = Math.min(1.2, bl.hs + dt * 2); }
          else if (bl.hedef === 1 && (d.t > bl.bitis || (d.tutulan && d.t > bl.acT + 1.5))) bl.hedef = 0;
          bl.s += (bl.hedef - bl.s) * Math.min(1, dt * 6); if (Math.abs(bl.s - bl.hedef) < 0.003) bl.s = bl.hedef;
        }
        if (d.sur) d.sur.forEach(function (q, qi) {
          if (q.tetik >= 0 && d.t >= q.tetik) surTetik(d, q, O);
          if (q.tip === 'balik' && !q.sp && q.r >= 0 && d.t - q.r > 1.05) { q.sp = true; try { O.efekt && O.efekt('gol', q.x + 110, q.y, { adet: 5 }); O.ses && O.ses('plop', 0.4); } catch (e) {} }
        });
        if (d.kazanildi) { var kz0 = d.kz; d.kz = d.kz < 0 ? 0 : d.kz + dt; var kk = Math.floor(d.kz / 1.3), k0 = Math.floor(Math.max(0, kz0) / 1.3);
          if (kk !== k0 && d.kz < 7) { try { d.hedefler.forEach(function (h) { O.efekt && O.efekt('kalp', h.x, h.y - 70, { adet: 4, yay: 50 }); }); } catch (e) {} } }
        if (hepsi && !d.kazanildi) { d.tut += dt; if (d.tut > 0.9) { d.kazanildi = true; O.kazandi && O.kazandi(); } }
        else if (!hepsi) d.tut = 0;
        if (d.kazanildi && !d.efektYapildi) { d.efektYapildi = true; try { d.hedefler.forEach(function (h) { O.efekt && O.efekt('pirilti', h.x, h.y); O.efekt && O.efekt('kalp', h.x, h.y - 70, { adet: 10, yay: 70 }); O.efekt && O.efekt('pirilti', h.x, h.y - 20, { adet: 8, yay: 90 }); }); O.ses && O.ses('kazan', 0.8); O.ses && O.ses('cik', 0.6); (d.sur || []).forEach(function (q, qi) { q.tetik = d.t + 0.5 + qi * 0.6; }); } catch (e) {} }
      });
    },

    ciz: function (d, ctx, O) {
      guv('ciz', function () {
        var t = d.t, i, j;
        cizSurler(ctx, d, t);
        // 1) hedefler (gövde)
        var ig = d.kazanildi ? 0 : ilgiE(t);
        if (!d.lamba) d.hedefler.forEach(function (o) {
          ilgiHale(ctx, o.x, o.y, 190, ig);
          ctx.save(); if (ig > 0) { ctx.translate(o.x, GY); ctx.scale(1 - ig * 0.02, 1 + ig * 0.05); ctx.translate(-o.x, -GY); }
          if (o.tur === 'fener') cizKule(ctx, o.x, o.y, o.parlak, t, d.kz); else cizLamba(ctx, o.x, o.y, o.k, o.parlak, t, d.kz);
          ctx.restore();
        });
        d.duvarlar.forEach(function (w) { cizDuvar(ctx, w); });
        if (d.lamba) {
          cizLambaDirek(ctx, d.lamba, t);
          // gece tonu + lamba ışığı: baykuşa doğru yumuşak koni; kutu önüne girince arkasına gölge düşer
          var L = d.lamba, yv = yuvalar(d);
          var kutular = d.nes.filter(function (n) { return n.tur === 'kutu'; });
          ctx.save();
          ctx.fillStyle = 'rgba(150,130,225,0.14)'; ctx.fillRect(-800, -500, 3200, 2000);
          ctx.restore();
          yv.forEach(function (y) { cizYuvaTaban(ctx, y); });
          d.hedefler.forEach(function (o) { cizBaykusDal(ctx, o); });
          d.hedefler.forEach(function (o) { cizKoni(ctx, d, L, o, kutular, t); });
          if (!d.kazanildi) yv.forEach(function (y) { cizHayalet(ctx, d, y, kutular, t); });
          d.hedefler.forEach(function (o) { ilgiHale(ctx, o.x, o.y, 150, ig); ctx.save(); ctx.translate(0, -ig * 24); cizBaykus(ctx, o, t); ctx.restore(); });
          balCiz(ctx, d, t);
          d.nes.forEach(function (n) { if (n.tur === 'kutu' && d.tutulan !== n) cizKutu(ctx, n); });
          cizLambaBas(ctx, L, t);
          d.nes.forEach(function (n) { if (n.tur === 'kutu' && d.tutulan === n) cizKutu(ctx, n); });
          // uyku harfleri parlak kalsın (baykuşlar yeniden, sadece harfler)
          return;
        }
        // 2) ışınlar
        var ay = d.iz ? d.iz.yollar : [];
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ay.forEach(function (seg) {
          ctx.save(); ctx.globalCompositeOperation = 'source-over';
          seg.forEach(function (s) { ctx.strokeStyle = s.k === 7 ? 'rgba(255,170,60,0.30)' : rgba(s.k, 0.34); ctx.lineWidth = 30; ctx.beginPath(); ctx.moveTo(s.x0, s.y0); ctx.lineTo(s.x1, s.y1); ctx.stroke(); });
          ctx.restore();
          seg.forEach(function (s) { ctx.strokeStyle = rgba(s.k, 0.10); ctx.lineWidth = 46; ctx.beginPath(); ctx.moveTo(s.x0, s.y0); ctx.lineTo(s.x1, s.y1); ctx.stroke(); });
          seg.forEach(function (s) { ctx.strokeStyle = rgba(s.k, 0.24); ctx.lineWidth = 24; ctx.beginPath(); ctx.moveTo(s.x0, s.y0); ctx.lineTo(s.x1, s.y1); ctx.stroke(); });
          seg.forEach(function (s) { ctx.strokeStyle = rgba(s.k, 0.95, 0.65); ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(s.x0, s.y0); ctx.lineTo(s.x1, s.y1); ctx.stroke(); });
          seg.forEach(function (s) {   // ışık tozu: ışın boyunca yavaşça akan minik parıltılar
            var L = Math.hypot(s.x1 - s.x0, s.y1 - s.y0); if (L < 60) return;
            var ux = (s.x1 - s.x0) / L, uy = (s.y1 - s.y0) / L, nn = Math.floor(L / 110);
            ctx.fillStyle = rgba(s.k, 0.8, 0.8);
            for (var a = 0; a < nn; a++) { var pos = ((t * 40 + a * 110 + (s.x0 * 7 + s.y0 * 3) % 100) % L); var off = Math.sin(t * 0.7 + a * 2.3 + s.x0) * 9; ctx.beginPath(); ctx.arc(s.x0 + ux * pos - uy * off, s.y0 + uy * pos + ux * off, 3.2, 0, 7); ctx.fill(); }
          });
          seg.forEach(function (s) {
            if (s.son === 'engel' || s.son === 'ayna') {
              var r = s.son === 'ayna' ? 34 : 50, g = ctx.createRadialGradient(s.x1, s.y1, 1, s.x1, s.y1, r);
              g.addColorStop(0, rgba(s.k, 0.8, 0.5)); g.addColorStop(1, rgba(s.k, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(s.x1, s.y1, r, 0, 7); ctx.fill();
            }
          });
        });
        ctx.restore();
        balCiz(ctx, d, t);
        // 3) kaynaklar + nesneler
        d.kaynaklar.forEach(function (K) { cizGunes(ctx, K.x, K.y, K.aci, t); });
        var oge = d.nes.slice().sort(function (a, b) { return (d.tutulan === a ? 1 : 0) - (d.tutulan === b ? 1 : 0); });
        oge.forEach(function (n) {
          if (n.tur === 'ayna') cizAynaGovde(ctx, n, t, !d.kazanildi && n.donebilir && d.no <= 3 && (d.no !== 2 || sirada22(d, n)) && (!n.dokunuldu || (d.ipucuT != null && d.t - d.ipucuT < 9)), d.t);
          else if (n.tur === 'kutu') cizKutu(ctx, n);
          else cizCam(ctx, n, t);
        });
        // 4) hedef parıltısı (yumuşak, sürekli)
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        d.hedefler.forEach(function (o) {
          if (o.parlak < 0.01) return;
          var R = 230 * o.parlak + 30, g = ctx.createRadialGradient(o.x, o.y, 8, o.x, o.y, R);
          var c = o.tur === 'lamba' ? RENK[o.k] : RENK[6];
          g.addColorStop(0, 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (0.34 * o.parlak) + ')'); g.addColorStop(1, 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(o.x, o.y, R, 0, 7); ctx.fill();
          if (o.tur === 'fener') {   // yavaş dönen ışık yelpazesi
            for (var q = 0; q < 2; q++) {
              var a = t * 0.5 + q * PI, ln = 520 * o.parlak;
              var gg = ctx.createLinearGradient(o.x, o.y, o.x + Math.cos(a) * ln, o.y + Math.sin(a) * ln); gg.addColorStop(0, 'rgba(255,230,150,' + (0.14 * o.parlak) + ')'); gg.addColorStop(1, 'rgba(255,230,150,0)');
              ctx.fillStyle = gg; ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(o.x + Math.cos(a - 0.12) * ln, o.y + Math.sin(a - 0.12) * ln); ctx.lineTo(o.x + Math.cos(a + 0.12) * ln, o.y + Math.sin(a + 0.12) * ln); ctx.closePath(); ctx.fill();
            }
          }
        });
        ctx.restore();
        if (d.kz > 0 && d.kz < 9 && d.hedefler[0] && d.hedefler[0].tur === 'fener') {   // kutlama: martılar fenerin yanından süzülüp uçar
          var H0 = d.hedefler[0], kq = d.kz;
          for (var mi = 0; mi < 4; mi++) {
            var u2 = kq - 0.3 - mi * 0.45; if (u2 < 0) continue;
            var mx = H0.x - 120 - u2 * (150 + mi * 12), my = H0.y - 60 - u2 * (45 + mi * 8) - Math.sin(u2 * 1.3 + mi) * 24 + mi * 26;
            ctx.save(); ctx.globalAlpha = Math.min(1, u2 * 1.5) * Math.max(0, Math.min(1, (8.6 - kq) / 1.5)); cizMarti(ctx, mx, my, kq + mi, 0.9 - mi * 0.06); ctx.restore();
          }
        }
      });
    },

    dokun: function (d, tur, x, y, O) {
      guv('dokun', function () {
        d.sonEtk = d.t; d.elAcik = false;
        if (tur === 'bas') {
          var n = sec(d, x, y); d.sonBas = O.zaman();
          if (n) { d.bekle = { n: n, x0: x, y0: y, ox: n.x - x, oy: n.y - y, tasindi: false }; n.onceki = { x: n.x, y: n.y }; }
          else if (balVur(d, x, y)) { d.bekle = null; balDokun(d, O); }
          else { d.bekle = null; var su = surSec(d, x, y); if (su && (d.t - su.r > 0.5 || su.r < 0)) surTetik(d, su, O); }
        } else if (tur === 'surukle') {
          var p = d.bekle; if (!p) return;
          if (!p.tasindi && !p.n.kilitli && Math.hypot(x - p.x0, y - p.y0) > 18) { p.tasindi = true; d.tutulan = p.n; if (p.n.donebilir === false) {} }
          if (p.tasindi) konumla(d, p.n, x + p.ox, y + p.oy);
        } else if (tur === 'birak') {
          if (d.bekle) birak(d, O);
        } else if (tur === 'tik') {
          if (O.zaman() - Math.max(d.sonBirak || 0, d.sonBas || 0) > 0.4) { var m = sec(d, x, y); if (m) { don(d, m, O); } }
        }
      });
    },

    tepsidenAl: function (d, tip, x, y, O) {
      guv('tepsidenAl', function () {
        d.sonEtk = d.t; d.elAcik = false;
        var n = tepsiNes(d, tip, x, y); n.onceki = null;
        d.bekle = { n: n, x0: x, y0: y, ox: 0, oy: 0, tasindi: true }; d.tutulan = n;
        konumla(d, n, x, y); esitle(d, O);
        try { O.ses && O.ses('pop', 0.4); } catch (e) {}
      });
    },

    ipucu: function (d, O) {
      guv('ipucu', function () {
        d.ipucuT = d.t;
        if (!elGoster(d, O)) { var n = d.nes[0]; if (n) O.ipucu && O.ipucu(n.x, n.y, 90); } else d.elBitis = d.t + 3.6;
      });
    },
    calistir: function (d, O) {},
    sifirla: function (d, O) { d.bekle = null; d.tutulan = null; },

    oto: function (d, O) {
      guv('oto', function () {
        function ayarla(n, a) { n.hAci = a; n.dokunuldu = true; }
        var no = d.no, ay = d.nes;
        if (no === 1) ayarla(ay[0], 3 * D45);
        else if (no === 2) { ayarla(ay[0], 5 * D45); ayarla(ay[1], 5 * D45); }
        else if (no === 3) {
          var a = tepsiNes(d, 'ayna', 620, 560, 3 * D45), b = tepsiNes(d, 'ayna', 620, 270, 3 * D45); a.dokunuldu = b.dokunuldu = true; a.aci = a.hAci; b.aci = b.hAci; esitle(d, O);
        } else if (no === 4) {
          var L = d.lamba, kutular = 0;
          d.hedefler.forEach(function (o) { var f = 0.42; tepsiNes(d, 'kutu', L.x + (o.x - L.x) * f, L.y + (o.y - L.y) * f); });
          esitle(d, O);
        } else if (no === 5) {
          tepsiNes(d, 'cam_k', 850, 500);
          esitle(d, O);
        }
      });
    },

    temizle: function (d, O) { d.nes.length = 0; d.bekle = null; d.tutulan = null; }
  };

  global.ADALAR = global.ADALAR || []; global.ADALAR.push(ADA);
})(window);
