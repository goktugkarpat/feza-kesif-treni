/* Feza'nın Keşif Treni — Şelale Vadisi (sira 8, bölüm 36–40). Sözleşme: SPEC.md §3.
   Su hep AŞAĞI akar: oluk koyarak suyu çiçeğe, değirmene, havuza ulaştır. Matter yok: su yolu kendi hesabımız (yol + akan çizgi/damla). */
(function (global) {
  'use strict';
  var KON = '#2b4a6b', GY = 880, PI = Math.PI, DX = 280, DY = 106, OL = Math.hypot(DX, DY), SRC_Y = 150, SNAP = 0.2;

  function yuvarlak(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function guv(k, f) { try { return f(); } catch (e) { global.MF && MF.hata && MF.hata('ada_selale ' + k, e); } }
  function dam(ctx, x, y, s, a) {     // sevimli su damlası (merkez x,y)
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); if (a != null) ctx.globalAlpha = a;
    ctx.fillStyle = '#6fc8f5'; ctx.strokeStyle = KON; ctx.lineWidth = 3.2 / Math.max(s, 0.5); ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(0, -22); ctx.bezierCurveTo(14, -4, 18, 4, 18, 10); ctx.arc(0, 10, 18, 0, PI); ctx.bezierCurveTo(-18, 4, -14, -4, 0, -22); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.ellipse(-6, 6, 4, 7, 0.3, 0, 7); ctx.fill();
    ctx.restore();
  }

  /* ================= BÖLÜM VERİSİ ================= */
  // src: su kaynağı x'i; tg: hedefler; tray: tepsi; plan: doğru hamleler {tip, fx (düştüğü x), y}; sabit: sabit taş eğimleri; bv: kunduzlar; fr: dostlar
  var SEV = {
    1: { src: [560], tg: [{ tur: 'cicek', x: 756 }], tray: [{ tip: 'sag', n: 1 }], plan: [{ tip: 'sag', fx: 560, y: 360 }], bv: [{ x: 900, y: 0, yon: -1, h: 0 }],
         fr: [['kurbaga', 1110, 880], ['kus', 1290, 840], ['kelebek', 960, 650]], odak: { x0: 140, x1: 1210 } },
    2: { src: [960], tg: [{ tur: 'havuz', x: 764 }], tray: [{ tip: 'sag', n: 1 }, { tip: 'sol', n: 1 }], plan: [{ tip: 'sol', fx: 960, y: 360 }], bv: [{ x: 520, y: 0, yon: 1, h: 0 }],
         fr: [['kurbaga', 1190, 880], ['kus', 1370, 840], ['kelebek', 1210, 600]], odak: { x0: 140, x1: 1270 } },
    3: { src: [450], tg: [{ tur: 'degirmen', x: 842 }], tray: [{ tip: 'sag', n: 2 }], plan: [{ tip: 'sag', fx: 450, y: 300 }, { tip: 'sag', fx: 646, y: 520 }], bv: [{ x: 1140, y: 0, yon: -1, h: 0 }],
         fr: [['kus', 1250, 845], ['kurbaga', 1380, 880], ['kelebek', 620, 700]], odak: { x0: 140, x1: 1325 } },
    4: { src: [700], tg: [{ tur: 'havuz', x: 900 }], tray: [{ tip: 'sag', n: 1 }], plan: [{ tip: 'sag', fx: 700, y: 300 }], sabit: [{ x: 700, y: 500, dir: -1, dx: 300, dy: 80 }], bv: [{ x: 1150, y: 0, yon: -1, h: 0 }],
         fr: [['kurbaga', 1300, 880], ['kus', 1020, 450], ['kelebek', 500, 640]], odak: { x0: 140, x1: 1260 } },
    5: { src: [350, 1180], tg: [{ tur: 'degirmen', x: 546 }, { tur: 'cicek', x: 984 }], tray: [{ tip: 'sag', n: 1 }, { tip: 'sol', n: 1 }], plan: [{ tip: 'sag', fx: 350, y: 330 }, { tip: 'sol', fx: 1180, y: 330 }],
         bv: [{ x: 790, y: 0, yon: -1, h: 0 }, { x: 1330, y: 0, yon: -1, h: 1 }], fr: [['kurbaga', 1500, 880], ['kus', 1590, 845], ['kelebek', 760, 560]], odak: { x0: 140, x1: 1440 } }
  };
  var SES_C = {
    1: ['Kunduzun çiçeği susamış.', 'Oluğu şelalenin altına koy.', 'Oluğu suyun altına sürükle.', 'Çiçek açtı, bak!'],
    2: ['Kunduz havuz istiyor.', 'Oluk suyu sola götürsün.', 'Sola bakan oluğu seç.', 'Havuz doldu, şapır şapır!'],
    3: ['Değirmen dönmek istiyor.', 'Su iki oluktan akacak.', 'Bir oluk daha, aşağıya.', 'Değirmen döndü, yaşasın!'],
    4: ['Taş suyu sola kaçırıyor.', 'Oluğu taşın üstüne koy.', 'Oluk taştan yukarıda olsun.', 'Kunduz havuzda yüzüyor!'],
    5: ['Çiçek ve değirmen susamış.', 'İki şelale, iki oluk.', 'Her şelaleye bir oluk.', 'Hepsi mutlu oldu!']
  };

  /* ================= GEOMETRİ + SU YOLU ================= */
  function geo(n) {
    var h = n.dx / 2, v = n.dy / 2;
    return { ax: n.x - n.dir * h, ay: n.y - v, bx: n.x + n.dir * h, by: n.y + v };
  }
  function yuzeyY(g, x) { return g.ay + (x - g.ax) / (g.bx - g.ax) * (g.by - g.ay); }

  // su yolu: kaynaklardan aşağı; oluğa değince eğim yönünde kayar, ucundan yine aşağı düşer
  function izle(d, haric) {
    var yollar = [], falls = [], hits = [];
    d.src.forEach(function (sx, si) {
      var pts = [[sx, SRC_Y]], x = sx, y = SRC_Y + 4, used = [], dist = 0, i;
      for (var tur = 0; tur < 9; tur++) {
        var best = null, bs = 1e9;
        for (i = 0; i < d.nes.length; i++) {
          var n = d.nes[i]; if (n === haric || used.indexOf(n) >= 0) continue;
          var g = geo(n); if (x < Math.min(g.ax, g.bx) - 4 || x > Math.max(g.ax, g.bx) + 4) continue;
          var sy = yuzeyY(g, x); if (sy <= y + 1 || sy >= bs) continue;
          bs = sy; best = { n: n, g: g, sy: sy };
        }
        var hedef = null;
        for (i = 0; i < d.tg.length; i++) { var o = d.tg[i]; if (Math.abs(x - o.x) <= o.w && o.top > y + 1 && o.top < bs) { bs = o.top; best = null; hedef = o; } }
        if (best) {
          used.push(best.n);
          falls.push({ x: x, y0: y, y1: best.sy, si: si });
          pts.push([x, best.sy - 8]); pts.push([best.g.bx, best.g.by - 8]);
          x = best.g.bx; y = best.g.by;
        } else if (hedef) {
          falls.push({ x: x, y0: y, y1: hedef.top, si: si });
          pts.push([x, hedef.top]);
          hits.push({ o: hedef, si: si, pts: pts }); break;
        } else { falls.push({ x: x, y0: y, y1: GY, si: si }); pts.push([x, GY + 4]); break; }
      }
      var L = [0]; for (i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      yollar.push({ pts: pts, L: L, toplam: L[L.length - 1], hedef: hits.length && hits[hits.length - 1].pts === pts ? hits[hits.length - 1].o : null });
    });
    return { yollar: yollar, falls: falls };
  }

  /* ================= YERLEŞTİRME ================= */
  function yeniNes(d, tur, tip, x, y, o) {
    var n = { tur: tur, tip: tip, x: x, y: y, dir: tip === 'sol' ? -1 : 1, dx: DX, dy: DY, kaldir: 0, dokT: -9 };
    if (o) for (var k in o) n[k] = o[k];
    d.nes.push(n); return n;
  }
  function planXY(p) { var dir = p.tip === 'sol' ? -1 : 1; return { x: p.fx + dir * SNAP * DX, y: p.y }; }
  function nokta2seg(px, py, ax, ay, bx, by) {
    var vx = bx - ax, vy = by - ay, l2 = vx * vx + vy * vy, u = l2 ? Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / l2)) : 0;
    return Math.hypot(px - (ax + vx * u), py - (ay + vy * u));
  }
  function segKes(a, b) {
    function cr(ax, ay, bx, by, cx, cy) { return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); }
    var d1 = cr(a.ax, a.ay, a.bx, a.by, b.ax, b.ay), d2 = cr(a.ax, a.ay, a.bx, a.by, b.bx, b.by), d3 = cr(b.ax, b.ay, b.bx, b.by, a.ax, a.ay), d4 = cr(b.ax, b.ay, b.bx, b.by, a.bx, a.by);
    return d1 * d2 < 0 && d3 * d4 < 0;
  }
  function segMes(a, b) {
    if (segKes(a, b)) return 0;
    return Math.min(nokta2seg(a.ax, a.ay, b.ax, b.ay, b.bx, b.by), nokta2seg(a.bx, a.by, b.ax, b.ay, b.bx, b.by), nokta2seg(b.ax, b.ay, a.ax, a.ay, a.bx, a.by), nokta2seg(b.bx, b.by, a.ax, a.ay, a.bx, a.by));
  }
  function yerGecerli(d, n) {
    if (n.y > GY - 150 || n.y < 190 || n.x < 70 || n.x > 1540) return false;
    if (n.x < 340 && n.y > 620) return false;
    var g = geo(n), i;
    for (i = 0; i < d.nes.length; i++) { var m = d.nes[i]; if (m !== n && segMes(g, geo(m)) < 30) return false; }
    var mid = { x: n.x, y: n.y };
    for (i = 0; i < d.tg.length; i++) { var o = d.tg[i]; var pts = [[g.ax, g.ay], [g.bx, g.by], [mid.x, mid.y]]; for (var k = 0; k < 3; k++) if (Math.abs(pts[k][0] - o.x) < o.w + 24 && pts[k][1] > o.top - 34) return false; }
    for (i = 0; i < d.src.length; i++) if (Math.abs(n.x - d.src[i]) < 40 && n.y < SRC_Y + 50) return false;
    return true;
  }
  function konumla(d, n, x, y) {
    x = Math.max(60, Math.min(1540, x)); y = Math.max(120, Math.min(985, y));
    if (n.tur === 'oluk') {
      var fl = izle(d, n).falls, en = 1e9, bx = null, i;
      for (i = 0; i < fl.length; i++) {
        var f = fl[i], cx = f.x + n.dir * SNAP * DX, sf = y - DY / 2 + 0.3 * DY, dd = Math.abs(x - cx);
        if (dd < 175 && sf > f.y0 + 50 && sf < f.y1 - 12 && dd < en) { en = dd; bx = cx; }
      }
      if (bx != null) x = bx;
    }
    n.x = x; n.y = y;
  }
  function sec(d, x, y) {
    for (var i = d.nes.length - 1; i >= 0; i--) {
      var n = d.nes[i]; if (n.sabit) continue;
      var g = geo(n); if (nokta2seg(x, y, g.ax, g.ay + 14, g.bx, g.by + 14) < 70) return n;
    }
    return null;
  }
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
  function don(d, n, O) {
    if (!n || n.sabit) return;
    n.dir = -n.dir; n.dokunuldu = true; n.dokT = d.t;
    try { O.ses && O.ses('tok', 0.6); O.efekt && O.efekt('pirilti', n.x, n.y, { adet: 5, yay: 40 }); } catch (e) {}
  }
  function birak(d, O) {
    var p = d.bekle; d.bekle = null; d.tutulan = null; if (!p) return;
    var n = p.n; d.sonBirak = O.zaman();
    if (!p.tasindi) { don(d, n, O); return; }
    if (!yerGecerli(d, n)) {
      var i = d.nes.indexOf(n);
      if (i >= 0 && n.tepsiden) { d.nes.splice(i, 1); esitle(d, O); try { O.ses && O.ses('pop', 0.4); } catch (e) {} }
      else if (n.onceki) { n.x = n.onceki.x; n.y = n.onceki.y; }
      return;
    }
    n.dokT = d.t;
    try { O.ses && O.ses('tok', 0.5); O.efekt && O.efekt('gol', n.x, n.y, { adet: 3 }); } catch (e) {}
  }

  /* ================= ÇİZİM: oluk, taş ================= */
  function cizOluk(ctx, n, t, golge) {
    var th = n.dir * Math.atan2(n.dy, n.dx), L = Math.hypot(n.dx, n.dy), lift = n.kaldir * 10;
    ctx.save(); ctx.translate(n.x, n.y - lift); ctx.rotate(th); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (golge !== false) { ctx.fillStyle = 'rgba(43,74,107,' + (0.16 - 0.06 * n.kaldir) + ')'; ctx.beginPath(); ctx.ellipse(0, 54 + lift, L / 2 - 6, 10, 0, 0, 7); ctx.fill(); }
    ctx.strokeStyle = KON; ctx.lineWidth = 4;
    ctx.fillStyle = '#ffcf4a'; yuvarlak(ctx, -L / 2, -2, L, 38, 17); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe486'; yuvarlak(ctx, -L / 2 + 6, 1, L - 12, 11, 5); ctx.fill();
    ctx.fillStyle = '#fff2b8'; yuvarlak(ctx, -L / 2 + 22, 16, L * 0.4, 7, 3.5); ctx.globalAlpha = 0.8; ctx.fill(); ctx.globalAlpha = 1;
    // kenar direkleri (su oluğun içinde kalsın)
    ctx.fillStyle = '#ffcf4a'; yuvarlak(ctx, -L / 2 - 4, -14, 16, 40, 7); ctx.fill(); ctx.stroke(); yuvarlak(ctx, L / 2 - 12, -14, 16, 40, 7); ctx.fill(); ctx.stroke();
    // akış yönü okları
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 4;
    for (var i = -1; i <= 1; i++) { var cx = i * 62 + 8; ctx.beginPath(); ctx.moveTo(cx - 9, 21); ctx.lineTo(cx + 5, 26); ctx.lineTo(cx - 9, 31); ctx.stroke(); }
    ctx.restore();
  }
  function cizTas(ctx, n) {
    var th = n.dir * Math.atan2(n.dy, n.dx), L = Math.hypot(n.dx, n.dy);
    ctx.save(); ctx.translate(n.x, n.y); ctx.rotate(th); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.fillStyle = 'rgba(43,74,107,0.16)'; ctx.beginPath(); ctx.ellipse(0, 84, L / 2, 12, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = KON; ctx.lineWidth = 4;
    ctx.fillStyle = '#b8b6dd'; yuvarlak(ctx, -L / 2 - 6, -4, L + 12, 78, 34); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#d0cef0'; yuvarlak(ctx, -L / 2 + 8, 2, L - 16, 22, 11); ctx.fill();
    ctx.fillStyle = '#9fe3bd'; yuvarlak(ctx, -L / 2 - 2, -12, L + 4, 22, 11); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(-L * 0.22, 30, 34, 9, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(43,74,107,0.12)'; ctx.beginPath(); ctx.ellipse(L * 0.2, 54, 26, 8, 0, 0, 7); ctx.fill();
    ctx.restore();
  }
  function cizKaynak(ctx, sx, t) {    // gökten inen kayalık çıkıntı; yosunlu kaya ağzından su çıkar
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = KON; ctx.lineWidth = 4;
    var B = SRC_Y - 6, i, p;
    function govde() {
      ctx.beginPath(); ctx.moveTo(sx - 215, -900); ctx.lineTo(sx - 190, -80); ctx.quadraticCurveTo(sx - 176, 10, sx - 140, 50);
      ctx.quadraticCurveTo(sx - 124, 86, sx - 88, B - 52); ctx.quadraticCurveTo(sx - 74, B - 6, sx - 40, B); ctx.lineTo(sx + 40, B);
      ctx.quadraticCurveTo(sx + 78, B - 8, sx + 92, B - 56); ctx.quadraticCurveTo(sx + 130, 84, sx + 148, 40); ctx.quadraticCurveTo(sx + 186, 6, sx + 196, -80); ctx.lineTo(sx + 218, -900); ctx.closePath();
    }
    govde(); var gr = ctx.createLinearGradient(sx - 200, 0, sx + 200, 0); gr.addColorStop(0, '#d9d3f6'); gr.addColorStop(1, '#b9b1e6'); ctx.fillStyle = gr; ctx.fill();
    ctx.save(); govde(); ctx.clip();
    // kaya blokları (kademeli taş duvar: fıçı gibi değil, kaya gibi görünsün)
    var row = 0, bx2;
    for (i = -840; i < B - 10; i += 66, row++) {
      for (bx2 = sx - 250 - (row % 2) * 56; bx2 < sx + 250; bx2 += 112) {
        ctx.fillStyle = ((row + Math.round((bx2 - sx) / 112)) % 3 === 0) ? 'rgba(255,255,255,0.20)' : 'rgba(120,108,190,0.10)';
        ctx.strokeStyle = 'rgba(100,90,175,0.40)'; ctx.lineWidth = 4; yuvarlak(ctx, bx2 + 3, i + 3, 106, 60, 18); ctx.fill(); ctx.stroke();
      }
    }
    var gs = ctx.createLinearGradient(sx + 10, 0, sx + 230, 0); gs.addColorStop(0, 'rgba(80,70,160,0)'); gs.addColorStop(1, 'rgba(80,70,160,0.24)'); ctx.fillStyle = gs; ctx.fillRect(sx + 10, -900, 230, 900 + B);
    ctx.fillStyle = 'rgba(255,255,255,0.3)'; yuvarlak(ctx, sx - 160, -900, 30, 900, 15); ctx.fill();
    // yosun lekeleri
    ctx.fillStyle = '#8fdcb0'; [[-150, 20, 34], [-110, 62, 24], [120, 36, 30], [100, 70, 20], [-60, -40, 22], [60, -90, 26], [-170, -120, 26]].forEach(function (q) { ctx.beginPath(); ctx.ellipse(sx + q[0], q[1], q[2], q[2] * 0.55, 0, 0, 7); ctx.fill(); });
    ctx.restore();
    govde(); ctx.stroke();
    // yosunlu üst dudak (kaya ağzının üstü)
    ctx.fillStyle = '#8fdcb0'; ctx.strokeStyle = KON; ctx.lineWidth = 4; yuvarlak(ctx, sx - 78, B - 70, 156, 40, 20); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#b3efcb'; yuvarlak(ctx, sx - 64, B - 66, 100, 10, 5); ctx.fill();
    // sarkan sarmaşık + minik çiçekler
    ctx.strokeStyle = '#5cc98e'; ctx.lineWidth = 4;
    [[-60, 26], [-24, 34], [56, 22]].forEach(function (q) { ctx.beginPath(); ctx.moveTo(sx + q[0], B - 40); ctx.quadraticCurveTo(sx + q[0] + 6, B - 40 + q[1] * 0.5, sx + q[0] - 2, B - 40 + q[1]); ctx.stroke(); ctx.fillStyle = '#7fd8b4'; ctx.beginPath(); ctx.arc(sx + q[0] - 2, B - 40 + q[1], 6, 0, 7); ctx.fill(); });
    ctx.strokeStyle = KON; ctx.lineWidth = 3; ctx.fillStyle = '#ff9db5'; for (i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(sx - 52 + i * 52, B - 66, 7, 0, 7); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = '#ffd45c'; for (i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(sx - 52 + i * 52, B - 66, 2.6, 0, 7); ctx.fill(); }
    // kaya ağzı: koyu oyuk
    ctx.fillStyle = '#3d7fb0'; ctx.strokeStyle = KON; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(sx, B - 22, 40, 24, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2f6c9c'; ctx.beginPath(); ctx.ellipse(sx, B - 28, 32, 14, 0, 0, 7); ctx.fill();
    // minik çağlayanlar (yan oluklardan)
    [-1, 1].forEach(function (dd) {
      var cx = sx + dd * 62, y1 = B - 58;
      ctx.strokeStyle = KON; ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(cx, y1); ctx.lineTo(cx - dd * 4, B + 2); ctx.stroke();
      ctx.strokeStyle = '#38b6ff'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(cx, y1); ctx.lineTo(cx - dd * 4, B + 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3; ctx.setLineDash([8, 14]); ctx.lineDashOffset = -t * 70; ctx.beginPath(); ctx.moveTo(cx - 1, y1); ctx.lineTo(cx - dd * 5, B + 2); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#e9f8ff'; ctx.strokeStyle = KON; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(cx - dd * 4, B + 6, 7 + 1.5 * Math.sin(t * 5 + dd), 0, 7); ctx.fill(); ctx.stroke();
    });
    // ana su: ağızdan oluk dudağına
    ctx.fillStyle = '#38b6ff'; ctx.strokeStyle = KON; ctx.lineWidth = 4; yuvarlak(ctx, sx - 22, B - 22, 44, 34, 14); ctx.fill(); ctx.stroke();
    p = 0.5 + 0.5 * Math.sin(t * 3 + sx);
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.ellipse(sx, SRC_Y + 8, 20 + 4 * p, 7, 0, 0, 7); ctx.fill();
    ctx.restore();
  }

  /* ================= ÇİZİM: hedefler ================= */
  function cizCicek(ctx, o, t, kz, mini) {   // o: {x, fill}; mini: merkez 0,0 küçük simge
    var f = mini ? 1 : o.fill, x = mini ? 0 : o.x, by = mini ? 60 : GY + 10;
    var hx = x + (1 - f) * 42, hy = by - 190 + (1 - f) * 46 + Math.sin(t * 1.6 + x) * 2 * f;
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (!mini) { ctx.translate(x, by); ctx.scale(1.32, 1.32); ctx.translate(-x, -by); }
    if (!mini) { ctx.fillStyle = 'rgba(43,74,107,0.14)'; ctx.beginPath(); ctx.ellipse(x, by + 6, 52, 11, 0, 0, 7); ctx.fill(); }
    ctx.strokeStyle = KON; ctx.lineWidth = 17; ctx.beginPath(); ctx.moveTo(x, by); ctx.quadraticCurveTo(x - 4, by - 100, hx, hy + 34); ctx.stroke();
    ctx.strokeStyle = f > 0.3 ? '#5cc98e' : '#9ec7a6'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x, by); ctx.quadraticCurveTo(x - 4, by - 100, hx, hy + 34); ctx.stroke();
    ctx.lineWidth = 4; ctx.strokeStyle = KON; ctx.fillStyle = f > 0.3 ? '#7fd8b4' : '#bfe0c6';
    var wl = (1 - f) * 0.7;
    ctx.save(); ctx.translate(x - 4, by - 56); ctx.rotate(0.5 + wl); ctx.beginPath(); ctx.ellipse(-30, 0, 34, 15, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.translate(x + 2, by - 84); ctx.rotate(-0.5 - wl * 0.5); ctx.beginPath(); ctx.ellipse(30, 0, 34, 15, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.translate(hx, hy); ctx.rotate((1 - f) * 0.6);
    var pr = 58 * (0.7 + 0.3 * f), n = 8, i;
    ctx.fillStyle = f > 0.3 ? (f > 0.95 ? '#ff8a7a' : '#ff9d90') : '#f1cdd2';
    for (i = 0; i < n; i++) { var a = i * 2 * PI / n; ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(pr * 0.62, 0, pr * 0.46 * (0.55 + 0.45 * f), pr * 0.3, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
    ctx.fillStyle = f > 0.3 ? '#ffd45c' : '#efe2b8'; ctx.beginPath(); ctx.arc(0, 0, 30, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = KON;
    if (f > 0.85) { ctx.lineWidth = 3.6; ctx.beginPath(); ctx.arc(-9, -3, 5, PI + 0.3, -0.3); ctx.stroke(); ctx.beginPath(); ctx.arc(9, -3, 5, PI + 0.3, -0.3); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 6, 9, 0.2, PI - 0.2); ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(-9, -2, 3.4, 0, 7); ctx.arc(9, -2, 3.4, 0, 7); ctx.fill(); ctx.lineWidth = 3.2; ctx.beginPath(); ctx.arc(0, 13, 7, PI + 0.3, -0.3); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(-14, -16, 9, 5, -0.5, 0, 7); ctx.fill();
    ctx.restore(); ctx.restore();
  }
  function cizDegirmen(ctx, o, t, mini) {
    var x = mini ? 0 : o.x, R = mini ? 102 : 128, cy = mini ? 10 : GY - 128, rot = mini ? t * 1.2 : o.rot, i;
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = KON; ctx.lineWidth = 4;
    if (!mini) { ctx.fillStyle = 'rgba(43,74,107,0.14)'; ctx.beginPath(); ctx.ellipse(x, GY + 14, 168, 15, 0, 0, 7); ctx.fill(); }
    // ayaklar
    ctx.fillStyle = '#b9a6ff'; ctx.beginPath(); ctx.moveTo(x - 20, cy); ctx.lineTo(x - 86, cy + R + 4); ctx.lineTo(x - 50, cy + R + 4); ctx.lineTo(x, cy + 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 20, cy); ctx.lineTo(x + 86, cy + R + 4); ctx.lineTo(x + 50, cy + R + 4); ctx.lineTo(x, cy + 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.translate(x, cy); ctx.rotate(rot);
    ctx.fillStyle = '#fff7e6'; ctx.beginPath(); ctx.arc(0, 0, R - 14, 0, 7); ctx.fill(); ctx.stroke();
    for (i = 0; i < 8; i++) {
      ctx.save(); ctx.rotate(i * PI / 4);
      ctx.strokeStyle = KON; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(R - 18, 0); ctx.stroke();
      ctx.strokeStyle = '#9fe3bd'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(R - 18, 0); ctx.stroke();
      ctx.lineWidth = 4; ctx.strokeStyle = KON; ctx.fillStyle = i % 2 ? '#ffd45c' : '#ff8a7a'; yuvarlak(ctx, R - 36, -17, 44, 34, 11); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = '#6fc8f5'; ctx.beginPath(); ctx.arc(0, 0, 26, 0, 7); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = KON; var f = mini ? 1 : o.fill;
    if (f > 0.85) { ctx.lineWidth = 3.2; ctx.beginPath(); ctx.arc(x - 8, cy - 2, 4.5, PI + 0.3, -0.3); ctx.stroke(); ctx.beginPath(); ctx.arc(x + 8, cy - 2, 4.5, PI + 0.3, -0.3); ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(x - 8, cy - 2, 3.2, 0, 7); ctx.arc(x + 8, cy - 2, 3.2, 0, 7); ctx.fill(); }
    ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, cy + 6, 6, 0.2, PI - 0.2); ctx.stroke();
    ctx.restore();
  }
  function cizHavuz(ctx, o, t, mini) {
    var x = mini ? 0 : o.x, y = mini ? 40 : GY + 16, f = mini ? 1 : o.fill, rx = mini ? 70 : 186, ry = mini ? 22 : 42;
    ctx.save(); ctx.lineJoin = 'round';
    ctx.fillStyle = '#d9d7f5'; ctx.strokeStyle = KON; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(x, y, rx + 14, ry + 10, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e8d6a8'; ctx.beginPath(); ctx.ellipse(x, y + 2, rx, ry, 0, 0, 7); ctx.fill(); ctx.stroke();   // kuru kum
    if (f > 0.02) {
      var wy = y + ry * 0.22 * (1 - f), wr = f * 0.92 + 0.08;
      ctx.save(); ctx.beginPath(); ctx.ellipse(x, y + 2, rx - 2, ry - 2, 0, 0, 7); ctx.clip();
      var g = ctx.createLinearGradient(0, y - ry, 0, y + ry); g.addColorStop(0, '#5cc8ff'); g.addColorStop(1, '#1e9bef');
      ctx.globalAlpha = Math.min(1, f * 1.6); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, wy + 2, (rx - 2) * wr, (ry - 2) * (0.35 + 0.65 * wr), 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3;
      for (var i = 0; i < 2; i++) { var q = (t * 0.5 + i * 0.5) % 1; ctx.globalAlpha = (1 - q) * Math.min(1, f * 2); ctx.beginPath(); ctx.ellipse(x - rx * 0.2, y, (rx * 0.5) * q * wr + 6, (ry * 0.5) * q * wr + 2, 0, 0, 7); ctx.stroke(); }
      ctx.globalAlpha = 1; ctx.restore();
    } else {
      ctx.strokeStyle = 'rgba(43,74,107,0.25)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 60, y - 6); ctx.lineTo(x - 20, y + 2); ctx.lineTo(x + 10, y - 8); ctx.moveTo(x + 40, y + 8); ctx.lineTo(x + 80, y); ctx.stroke();
    }
    if (f > 0.6 && !mini) { var dk = Math.min(1, (f - 0.6) * 3), dxx = x + rx * 0.4 + Math.sin(t * 1.1) * 14, dyy = y - 6 + Math.sin(t * 2.2) * 2; ctx.save(); ctx.globalAlpha = dk; ctx.translate(dxx, dyy); ctx.strokeStyle = KON; ctx.lineWidth = 3.4; ctx.fillStyle = '#ffe066'; ctx.beginPath(); ctx.ellipse(0, 0, 26, 17, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(20, -16, 13, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ff9d4a'; ctx.beginPath(); ctx.moveTo(31, -16); ctx.lineTo(43, -12); ctx.lineTo(31, -9); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = KON; ctx.beginPath(); ctx.arc(22, -20, 2.6, 0, 7); ctx.fill(); ctx.restore(); }
    ctx.restore();
  }
  function cizHedef(ctx, o, t, kz) {
    if (o.tur === 'cicek') cizCicek(ctx, o, t, kz); else if (o.tur === 'degirmen') cizDegirmen(ctx, o, t); else cizHavuz(ctx, o, t);
  }

  /* ================= KUNDUZ ================= */
  function cizKunduz(ctx, b, t, mut, kz) {
    var bob = Math.sin(t * 2 + b.x) * 2.5, atla = 0, u = b.r >= 0 ? t - b.r : -1;
    if (u >= 0 && u < 1.0) atla = Math.abs(Math.sin(u * PI * 2.2)) * 46 * (1 - u);
    if (kz > 0.2) atla = Math.max(atla, Math.abs(Math.sin(kz * 4.2 + b.x)) * 38);
    var yy = GY + 30 - atla;
    ctx.save(); ctx.translate(b.x, yy); ctx.scale(b.yon, 1); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = KON; ctx.lineWidth = 3.8;
    ctx.fillStyle = 'rgba(43,74,107,0.16)'; ctx.beginPath(); ctx.ellipse(0, atla + 2, 52, 10, 0, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(-58, -16 + bob * 0.3); ctx.rotate(-0.5 + Math.sin(t * 3 + b.x) * (0.1 + mut * 0.2));
    ctx.fillStyle = '#9aa6ec'; ctx.beginPath(); ctx.ellipse(0, 0, 38, 18, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(43,74,107,0.3)'; ctx.lineWidth = 2.5; for (var i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(i * 15 - 6, -12); ctx.lineTo(i * 15 + 6, 12); ctx.stroke(); }
    ctx.restore(); ctx.lineWidth = 3.8; ctx.strokeStyle = KON;
    ctx.fillStyle = '#d98f4e'; ctx.beginPath(); ctx.ellipse(-20, -6, 18, 11, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(24, -6, 18, 11, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#eba868'; ctx.beginPath(); ctx.ellipse(0, -48 + bob * 0.5, 50, 46, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe6bf'; ctx.beginPath(); ctx.ellipse(12, -40 + bob * 0.5, 30, 31, 0, 0, 7); ctx.fill();
    var up = mut > 0.7 || (u >= 0 && u < 1.2);
    ctx.fillStyle = '#eba868'; ctx.save(); ctx.translate(30, -62 + bob * 0.5); ctx.rotate(up ? -1.9 + Math.sin(t * 9) * 0.25 : -0.3); ctx.beginPath(); ctx.ellipse(14, 0, 22, 10, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
    var hy = -100 + bob;
    ctx.fillStyle = '#d98f4e'; ctx.beginPath(); ctx.arc(6, hy - 32, 12, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(46, hy - 36, 12, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f7b7a0'; ctx.beginPath(); ctx.arc(6, hy - 32, 6, 0, 7); ctx.arc(46, hy - 36, 6, 0, 7); ctx.fill();
    ctx.fillStyle = '#eba868'; ctx.beginPath(); ctx.arc(28, hy, 40, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe6bf'; ctx.beginPath(); ctx.ellipse(46, hy + 12, 23, 18, 0.1, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = KON; ctx.beginPath(); ctx.ellipse(60, hy + 4, 7, 5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.lineWidth = 3; yuvarlak(ctx, 44, hy + 20, 9, 14, 3); ctx.fill(); ctx.stroke(); yuvarlak(ctx, 53, hy + 20, 9, 14, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = KON; ctx.strokeStyle = KON; ctx.lineWidth = 3.4;
    if (up) { ctx.beginPath(); ctx.arc(22, hy - 8, 5.5, PI + 0.3, -0.3); ctx.stroke(); ctx.beginPath(); ctx.arc(44, hy - 10, 5.5, PI + 0.3, -0.3); ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(22, hy - 8, 4.6, 0, 7); ctx.arc(44, hy - 10, 4.6, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(23.5, hy - 9.6, 1.6, 0, 7); ctx.arc(45.5, hy - 11.6, 1.6, 0, 7); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,120,110,0.45)'; ctx.beginPath(); ctx.ellipse(14, hy + 10, 7, 4.5, 0, 0, 7); ctx.fill();
    ctx.restore();
  }

  /* ================= DOKUN-SEVİN DOSTLARI ================= */
  function cizKurbaga(ctx, s, t, u) {
    var hop = 0, ag = false;
    if (u >= 0 && u < 1.0) { hop = Math.abs(Math.sin(u * PI * 2)) * 44 * (1 - u * 0.4); ag = u < 0.8; }
    ctx.save(); ctx.translate(s.x, s.y - hop); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = KON; ctx.lineWidth = 3.6;
    ctx.fillStyle = 'rgba(43,74,107,0.16)'; ctx.beginPath(); ctx.ellipse(0, hop + 2, 40, 8, 0, 0, 7); ctx.fill();
    var sq = 1 + 0.03 * Math.sin(t * 2 + s.x);
    ctx.fillStyle = '#7fd8b4'; ctx.beginPath(); ctx.ellipse(-26, -6, 18, 9, -0.2, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(26, -6, 18, 9, 0.2, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -26, 36 * sq, 25 / sq, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#d6f6e6'; ctx.beginPath(); ctx.ellipse(0, -18, 24, 13, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#7fd8b4'; ctx.beginPath(); ctx.arc(-17, -48, 13, 0, 7); ctx.arc(17, -48, 13, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-17, -49, 8, 0, 7); ctx.arc(17, -49, 8, 0, 7); ctx.fill();
    ctx.fillStyle = KON; ctx.beginPath(); ctx.arc(-15, -48, 4, 0, 7); ctx.arc(19, -48, 4, 0, 7); ctx.fill();
    ctx.lineWidth = 3; ctx.beginPath(); if (ag) ctx.ellipse(0, -22, 10, 6, 0, 0, PI); else ctx.arc(0, -26, 9, 0.2, PI - 0.2); ctx.stroke();
    ctx.restore();
  }
  function cizKus(ctx, s, t, u) {
    var hop = 0, ag = false;
    if (u >= 0 && u < 1.1) { hop = Math.abs(Math.sin(u * PI * 3)) * 26; ag = Math.sin(u * 26) > 0; }
    ctx.save(); ctx.translate(s.x, s.y - hop); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = KON; ctx.lineWidth = 3.6;
    ctx.fillStyle = 'rgba(43,74,107,0.16)'; ctx.beginPath(); ctx.ellipse(0, hop + 2, 32, 7, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-8, -6); ctx.lineTo(-8, 2); ctx.moveTo(10, -6); ctx.lineTo(10, 2); ctx.stroke();
    ctx.fillStyle = '#b9a6ff'; ctx.beginPath(); ctx.moveTo(-26, -30); ctx.lineTo(-56, -40 + 4 * Math.sin(t * 2)); ctx.lineTo(-52, -22); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -30, 32, 28, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#efe8ff'; ctx.beginPath(); ctx.ellipse(8, -22, 20, 16, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#b9a6ff'; ctx.save(); ctx.translate(-10, -32); ctx.rotate(ag ? -0.6 : 0.1); ctx.beginPath(); ctx.ellipse(0, 0, 16, 9, 0.5, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
    ctx.fillStyle = '#ffd45c'; ctx.beginPath(); ctx.moveTo(26, -42); ctx.lineTo(46, -36 + (ag ? -3 : 0)); ctx.lineTo(26, -32 + (ag ? 3 : 0)); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = KON; ctx.beginPath(); ctx.arc(18, -44, 3.8, 0, 7); ctx.fill();
    if (ag) { ctx.fillStyle = KON; ctx.font = 'bold 26px sans-serif'; ctx.fillText('♪', 40, -62 - u * 18); }
    ctx.restore();
  }
  function cizKelebek(ctx, s, t, u) {
    var x = s.x + 48 * Math.sin(t * 0.7 + s.x), y = s.y + 22 * Math.sin(t * 1.3 + s.x);
    if (u >= 0 && u < 1.6) { var p = u / 1.6; x += Math.sin(p * PI * 2) * 160; y -= Math.sin(p * PI) * 120; }
    var fl = Math.abs(Math.sin(t * 9 + s.x)) * 0.75 + 0.25;
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.3 + s.x) * 0.2); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = KON; ctx.lineWidth = 3.2;
    ctx.fillStyle = '#ff8a7a'; ctx.beginPath(); ctx.ellipse(-16 * fl, -8, 18 * fl, 22, 0.4, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(16 * fl, -8, 18 * fl, 22, -0.4, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd45c'; ctx.beginPath(); ctx.ellipse(-13 * fl, 12, 11 * fl, 13, -0.3, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(13 * fl, 12, 11 * fl, 13, 0.3, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = KON; yuvarlak(ctx, -4, -20, 8, 44, 4); ctx.fill();
    ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(-2, -20); ctx.quadraticCurveTo(-10, -36, -16, -34); ctx.moveTo(2, -20); ctx.quadraticCurveTo(10, -36, 16, -34); ctx.stroke();
    ctx.restore();
  }
  function surTetik(d, s, O) {
    s.r = d.t; s.say++;
    try {
      if (s.tip === 'kurbaga') { O.ses && O.ses('vrak', 0.8); O.efekt && O.efekt('kalp', s.x, s.y - 70, { adet: 3, yay: 30 }); }
      else if (s.tip === 'kus') { O.ses && O.ses('cik', 0.8); O.efekt && O.efekt('kalp', s.x, s.y - 70, { adet: 3, yay: 30 }); }
      else { O.ses && O.ses('isik', 0.5); O.efekt && O.efekt('pirilti', s.x, s.y, { adet: 6, yay: 50 }); }
    } catch (e) {}
  }
  function surSec(d, x, y) {
    for (var i = 0; i < d.sur.length; i++) { var s = d.sur[i], yy = s.tip === 'kelebek' ? s.y : s.y - 30; if (Math.hypot(x - s.x, y - yy) < (s.tip === 'kelebek' ? 120 : 90)) return s; }
    return null;
  }

  /* ================= DÜŞÜNCE BALONU ================= */
  var BAL_BUYUK = 1.3, BAL_MINI = 0.45, BAL_KALIS = 4.4, BAL_YENIDEN = 3.8;
  var BULUT = [[-64, 10, 44], [-22, -26, 54], [34, -22, 50], [74, 8, 40], [0, 30, 50], [-34, 32, 42], [42, 34, 42]];
  function bulutCiz(ctx, sc) {
    var lw = 3.6 / Math.max(sc, 0.5), i;
    ctx.lineJoin = 'round'; ctx.strokeStyle = KON; ctx.lineWidth = lw; ctx.fillStyle = '#ffffff';
    for (i = 0; i < BULUT.length; i++) { ctx.beginPath(); ctx.arc(BULUT[i][0], BULUT[i][1], BULUT[i][2], 0, 7); ctx.fill(); ctx.stroke(); }
    for (i = 0; i < BULUT.length; i++) { ctx.beginPath(); ctx.arc(BULUT[i][0], BULUT[i][1], BULUT[i][2] - lw * 0.4, 0, 7); ctx.fill(); }
    ctx.fillStyle = 'rgba(190,215,245,0.35)'; ctx.beginPath(); ctx.ellipse(6, 52, 74, 16, 0, 0, 7); ctx.fill();
  }
  function balIkon(ctx, tur, t) {      // damla + hedef (yazısız: "bana su getir")
    dam(ctx, -58, -6 + 4 * Math.sin(t * 3), 1.15);
    ctx.save(); ctx.translate(26, 0); ctx.scale(0.5, 0.5);
    if (tur === 'cicek') { ctx.translate(-6, 28); cizCicek(ctx, { x: 0, fill: 0.5 }, t, 0, true); }
    else if (tur === 'degirmen') { ctx.translate(0, -2); cizDegirmen(ctx, {}, t, true); }
    else { ctx.translate(0, -34); cizHavuz(ctx, {}, t, true); }
    ctx.restore();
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
    d.tg.forEach(function (o, i) {
      var ty = (o.tur === 'havuz' ? GY - 70 : o.top - 10), bxx = o.x + (o.tur === 'cicek' ? 0 : 0);
      var yon = i === 0 && d.tg.length > 1 ? -1 : 1;
      l.push({ tip: o.tur, tx: o.x, ty: ty, mx: o.x + (d.tg.length > 1 ? yon * 95 : 98), my: ty - 70, bx: Math.max(300, Math.min(1400, bxx)), by: Math.max(130, ty - 250) });
    });
    d.bal = { s: 0, hedef: 1, bitis: BAL_KALIS, acT: 0, hs: 0, list: l, src: d.src.slice(), cok: d.tg.length > 1 };
  }
  function bk(cok) { try { var k = global.OYUN && OYUN.kamera && OYUN.kamera(); return k && k.dikey ? (cok ? 1.15 : 1.25) : 1; } catch (e) { return 1; } }   // dikeyde sahne küçülür: balon büyüsün
  function balKonum(b, o) {
    var e = ease(b.s), sc = (BAL_MINI + (BAL_BUYUK - BAL_MINI) * e) * bk(b.cok), x = o.mx + (o.bx - o.mx) * e, lim = 111 * sc + 48;   // bulut su akışına değmesin
    if (b.src) for (var i = 0; i < b.src.length; i++) if (Math.abs(x - b.src[i]) < lim) x = b.src[i] + (x < b.src[i] ? -lim : lim);
    return { e: e, sc: sc, x: x, y: o.my + (o.by - o.my) * e };
  }
  function balCiz(ctx, d, t) {
    var b = d.bal; if (!b) return;
    var al = (1 - ease(Math.min(1, b.hs * 1.8))) * Math.min(1, d.t / 0.25);
    b.list.forEach(function (o) {
      var q = balKonum(b, o), bob = Math.sin(t * 1.5 + o.mx) * 3 * (0.4 + 0.6 * q.e);
      if (al > 0.01) {
        var sc = q.sc * (1 + (1 - q.e) * 0.05 * Math.sin(t * 2.4)), ux = o.tx - q.x, uy = o.ty - (q.y + bob), ul = Math.hypot(ux, uy) || 1; ux /= ul; uy /= ul;
        ctx.save(); ctx.globalAlpha = al; ctx.translate(q.x, q.y + bob); ctx.scale(sc, sc);
        var lw = 3.6 / Math.max(sc, 0.5); ctx.strokeStyle = KON; ctx.lineWidth = lw; ctx.fillStyle = '#fff';
        var D = ul / sc, t2 = Math.min(126, D - 12);
        ctx.beginPath(); ctx.arc(ux * (t2 - 28), uy * (t2 - 28), 14, 0, 7); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(ux * t2, uy * t2, 8.5, 0, 7); ctx.fill(); ctx.stroke();
        bulutCiz(ctx, sc); balIkon(ctx, o.tip, t);
        ctx.restore();
      }
      if (b.hs > 0.001) {
        var hp = Math.min(1, b.hs), hz = ease(hp) * (1 + 0.28 * Math.sin(hp * PI)) * (1 + 0.05 * Math.sin(t * 3));
        ctx.save(); ctx.translate(o.mx, o.my + Math.sin(t * 1.5 + o.mx) * 3); ctx.globalAlpha = Math.min(1, hp * 2); kalpCiz(ctx, hz); ctx.restore();
      }
    });
  }
  function balVur(d, x, y) {
    var b = d.bal; if (!b || d.kazanildi) return false;
    for (var i = 0; i < b.list.length; i++) {
      var o = b.list[i], q = balKonum(b, o);
      var kk = bk(b.cok);
      if (q.e > 0.5 ? (Math.abs(x - q.x) < 150 * kk && Math.abs(y - q.y) < 105 * kk) : Math.hypot(x - q.x, y - q.y) < 75 * kk) return true;
    }
    return false;
  }
  function balDokun(d, O) {
    var b = d.bal; if (!b) return;
    if (b.hedef === 1 && d.t > b.acT + 0.7) b.hedef = 0;
    else if (b.hedef === 0) { b.hedef = 1; b.acT = d.t; b.bitis = d.t + BAL_YENIDEN; try { O.ses && O.ses('pop', 0.4); } catch (e) {} }
  }
  function ilgiE(t) { if (t < 0.35 || t > 2.55) return 0; var u = (t - 0.35) / 2.2; return Math.abs(Math.sin(u * PI * 2)) * (1 - 0.35 * u); }
  function ilgiHale(ctx, x, y, r, e) {
    if (e < 0.01) return;
    var g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r); g.addColorStop(0, 'rgba(255,244,190,' + (0.55 * e) + ')'); g.addColorStop(1, 'rgba(255,230,150,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }

  /* ================= SU ÇİZİMİ ================= */
  function yolCiz(ctx, y, R, t, d) {
    var pts = y.pts, L = y.L, i, last = Math.min(R, y.toplam);
    if (last <= 1) return;
    function izYap() {
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (i = 1; i < pts.length; i++) {
        if (L[i] <= last) ctx.lineTo(pts[i][0], pts[i][1]);
        else { var u = (last - L[i - 1]) / ((L[i] - L[i - 1]) || 1); ctx.lineTo(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u); break; }
      }
    }
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    izYap(); ctx.strokeStyle = KON; ctx.lineWidth = 29; ctx.stroke();
    izYap(); ctx.strokeStyle = '#1b9bf2'; ctx.lineWidth = 21; ctx.stroke();
    izYap(); ctx.strokeStyle = '#4cc4ff'; ctx.lineWidth = 12; ctx.stroke();
    izYap(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6.5; ctx.setLineDash([16, 30]); ctx.lineDashOffset = -t * 260; ctx.stroke();
    izYap(); ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 4; ctx.setLineDash([3, 40]); ctx.lineDashOffset = -t * 340 - 14; ctx.stroke(); ctx.setLineDash([]);
    // ucu: sıçrayan damlalar
    var son = last >= y.toplam - 0.5, e = pts[pts.length - 1];
    if (son) {
      for (i = 0; i < 4; i++) {
        var ph = (t * 1.6 + i * 0.25) % 1, ang = -PI / 2 + (i - 1.5) * 0.7, rr = 10 + ph * 34;
        ctx.globalAlpha = 1 - ph; ctx.fillStyle = '#bfe8ff'; ctx.strokeStyle = KON; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(e[0] + Math.cos(ang) * rr, e[1] + Math.sin(ang) * rr + ph * ph * 26, 6 - ph * 2.5, 0, 7); ctx.fill(); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      if (!y.hedef) { ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.ellipse(e[0], GY + 8, 44 + 5 * Math.sin(t * 3), 10, 0, 0, 7); ctx.stroke(); ctx.fillStyle = 'rgba(40,170,255,0.55)'; ctx.fill(); }
    }
    ctx.restore();
  }

  /* ================= İKONLAR (tepsi, balon, ada) ================= */
  function ikOluk(dir) {
    return function (ctx, r) {
      var s = r / 50; ctx.save(); ctx.scale(s * dir, s); ctx.rotate(0.34); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = KON; ctx.lineWidth = 4;
      ctx.fillStyle = '#ffcf4a'; yuvarlak(ctx, -52, -10, 104, 26, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffe486'; yuvarlak(ctx, -46, -7, 92, 8, 4); ctx.fill();
      ctx.fillStyle = '#ffcf4a'; yuvarlak(ctx, -54, -22, 12, 30, 6); ctx.fill(); ctx.stroke(); yuvarlak(ctx, 42, -22, 12, 30, 6); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(-8, 4); ctx.lineTo(12, 4); ctx.moveTo(4, -4); ctx.lineTo(14, 4); ctx.lineTo(4, 12); ctx.stroke();
      ctx.restore();
    };
  }

  /* ================= ARKA PLAN ================= */
  var onb = { c: null, key: '' };
  var WFX = 270, WFW = 66, WFY = 330, WFB = GY - 64;     // uzak büyük şelale: orta x, yarım genişlik, dudak y, taban y
  function tepe(g, cx, w, h, renk, y0) {
    g.fillStyle = renk; g.beginPath(); g.moveTo(cx - w, y0); g.quadraticCurveTo(cx - w * 0.35, y0 - h, cx, y0 - h); g.quadraticCurveTo(cx + w * 0.4, y0 - h, cx + w, y0); g.closePath(); g.fill();
  }
  function cam(g, x, y, s, ton) {      // çam: gövde + 3 kat
    g.lineJoin = 'round'; g.strokeStyle = KON; g.lineWidth = 3;
    g.fillStyle = '#b79bd8'; g.fillRect(x - 5 * s, y - 26 * s, 10 * s, 28 * s); g.strokeRect(x - 5 * s, y - 26 * s, 10 * s, 28 * s);
    var ks = [['#5fc59a', '#78d6ad'], ['#4fb98f', '#6cd0a4']][ton ? 1 : 0];
    for (var i = 0; i < 3; i++) {
      var by = y - (22 + i * 36) * s, w = (52 - i * 11) * s, h = 52 * s;
      g.fillStyle = ks[0]; g.beginPath(); g.moveTo(x, by - h); g.lineTo(x + w, by); g.lineTo(x - w, by); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = ks[1]; g.beginPath(); g.moveTo(x, by - h + 6 * s); g.lineTo(x - w * 0.55, by - 4 * s); g.lineTo(x - w * 0.12, by - 4 * s); g.closePath(); g.fill();
    }
  }
  function agac(g, x, y, s, renk) {
    g.strokeStyle = KON; g.lineWidth = 3.4; g.lineJoin = 'round';
    g.fillStyle = '#6faa94'; yuvarlak(g, x - 7 * s, y - 50 * s, 14 * s, 54 * s, 6 * s); g.fill(); g.stroke();
    g.fillStyle = renk; g.beginPath(); g.arc(x, y - 78 * s, 38 * s, 0, 7); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.ellipse(x - 14 * s, y - 92 * s, 10 * s, 15 * s, 0.5, 0, 7); g.fill();
  }
  function eg(poly, x) {      // çokgen üst kenar: x'te y (x artan sırada)
    for (var i = 1; i < poly.length; i++) if (x <= poly[i][0]) { var a = poly[i - 1], b = poly[i], u = (x - a[0]) / ((b[0] - a[0]) || 1); return a[1] + (b[1] - a[1]) * u; }
    return poly[poly.length - 1][1];
  }
  function kayaGovde(g, pts, x0, x1, yAlt, ac, kos) {   // yamaç: pastel yeşil-mor, katman çizgileri, yosun
    g.save(); g.lineJoin = 'round'; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.lineTo(pts[pts.length - 1][0], yAlt); g.lineTo(pts[0][0], yAlt); g.closePath();
    var gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, ac ? '#d6d0f4' : '#bdb6e6'); gr.addColorStop(1, ac ? '#b8b0e4' : '#d6d0f4');
    g.fillStyle = gr; g.fill(); g.clip();
    // katman bantları
    g.strokeStyle = 'rgba(120,108,190,0.30)'; g.lineWidth = 5; g.lineCap = 'round';
    for (var y = 380; y < yAlt; y += 62) { g.beginPath(); for (var x = x0; x <= x1; x += 40) { var yy = y + 12 * Math.sin(x * 0.011 + y * 0.03); if (x === x0) g.moveTo(x, yy); else g.lineTo(x, yy); } g.stroke(); }
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 3;
    for (y = 410; y < yAlt; y += 62) { g.beginPath(); for (x = x0; x <= x1; x += 40) { yy = y + 12 * Math.sin(x * 0.011 + y * 0.03); if (x === x0) g.moveTo(x, yy); else g.lineTo(x, yy); } g.stroke(); }
    // yeşil yosun örtüsü (üst kenarın altında)
    g.strokeStyle = '#8fdcb0'; g.lineWidth = 26; g.lineCap = 'round'; g.beginPath(); g.moveTo(pts[0][0], pts[0][1] + 8);
    for (i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1] + 8); g.stroke();
    g.strokeStyle = '#b3efcb'; g.lineWidth = 9; g.beginPath(); g.moveTo(pts[0][0], pts[0][1] + 1);
    for (i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1] + 1); g.stroke();
    g.restore();
    g.save(); g.strokeStyle = KON; g.lineWidth = 4; g.lineJoin = 'round'; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.stroke(); g.restore();
  }
  function nilufer(g, x, y, s, pembe) {
    g.save(); g.translate(x, y); g.scale(s, s * 0.45); g.fillStyle = '#7fd8a0'; g.strokeStyle = '#3f8f77'; g.lineWidth = 3 / s;
    g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 22, 0.35, PI * 2 - 0.2); g.closePath(); g.fill(); g.stroke(); g.restore();
    if (pembe) { g.save(); g.translate(x + 2 * s, y - 5 * s); g.fillStyle = '#ffb3c9'; g.strokeStyle = KON; g.lineWidth = 2.4;
      for (var i = -1; i <= 1; i++) { g.save(); g.rotate(i * 0.6); g.beginPath(); g.ellipse(0, -8 * s, 5 * s, 10 * s, 0, 0, 7); g.fill(); g.stroke(); g.restore(); }
      g.fillStyle = '#ffd45c'; g.beginPath(); g.arc(0, -2, 3.5, 0, 7); g.fill(); g.restore(); }
  }
  function kopru(g, x, y) {      // küçük kemerli köprü
    g.save(); g.lineJoin = 'round'; g.strokeStyle = KON; g.lineWidth = 3.4;
    g.fillStyle = '#f3c7a0'; g.beginPath(); g.moveTo(x - 82, y + 6); g.quadraticCurveTo(x, y - 52, x + 82, y + 6); g.lineTo(x + 82, y + 22); g.quadraticCurveTo(x, y - 30, x - 82, y + 22); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#ffe0c0'; g.beginPath(); g.moveTo(x - 80, y + 6); g.quadraticCurveTo(x, y - 52, x + 80, y + 6); g.lineTo(x + 78, y + 10); g.quadraticCurveTo(x, y - 44, x - 78, y + 10); g.closePath(); g.fill();
    g.strokeStyle = '#d6a888'; g.lineWidth = 2.4; for (var i = -3; i <= 3; i++) { var bx = x + i * 24, by = y - 40 * (1 - (i / 3.4) * (i / 3.4)) + 14; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx, by + 12); g.stroke(); }
    g.fillStyle = '#b9a6ff'; g.strokeStyle = KON; g.lineWidth = 3; yuvarlak(g, x - 92, y + 2, 20, 30, 7); g.fill(); g.stroke(); yuvarlak(g, x + 72, y + 2, 20, 30, 7); g.fill(); g.stroke();
    g.restore();
  }
  function sisKopuk(g, x, y, r) {
    g.fillStyle = 'rgba(255,255,255,0.88)'; g.strokeStyle = 'rgba(150,180,225,0.8)'; g.lineWidth = 3;
    [[-1.3, 0.2, 0.55], [-0.6, -0.25, 0.7], [0.1, -0.45, 0.8], [0.8, -0.2, 0.7], [1.4, 0.2, 0.55], [-0.2, 0.3, 0.6], [0.6, 0.35, 0.5]].forEach(function (q) {
      g.beginPath(); g.arc(x + q[0] * r, y + q[1] * r * 0.8, q[2] * r * 0.62, 0, 7); g.fill(); g.stroke(); });
    [[-1.3, 0.2, 0.55], [-0.6, -0.25, 0.7], [0.1, -0.45, 0.8], [0.8, -0.2, 0.7], [1.4, 0.2, 0.55], [-0.2, 0.3, 0.6], [0.6, 0.35, 0.5]].forEach(function (q) {
      g.beginPath(); g.arc(x + q[0] * r, y + q[1] * r * 0.8, q[2] * r * 0.62 - 1.5, 0, 7); g.fill(); });
  }
  // ---- alt çayır süsleri (kazanınca tepsi gidince boş kalmasın) ----
  function mantar(g, x, y, sc) {
    g.save(); g.translate(x, y); g.scale(sc, sc); g.lineJoin = 'round'; g.lineWidth = 3.4; g.strokeStyle = KON;
    g.fillStyle = '#fff7e6'; yuvarlak(g, -9, -30, 18, 34, 8); g.fill(); g.stroke();
    g.fillStyle = '#ff8a7a'; g.beginPath(); g.ellipse(0, -32, 36, 26, 0, PI, 0); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#fff'; [[-16, -42, 5], [6, -52, 6], [20, -38, 4.5]].forEach(function (q) { g.beginPath(); g.arc(q[0], q[1], q[2], 0, 7); g.fill(); });
    g.restore();
  }
  function papatya(g, x, y, sc, col) {
    g.save(); g.translate(x, y); g.scale(sc, sc); g.lineJoin = 'round'; g.lineCap = 'round';
    g.strokeStyle = KON; g.lineWidth = 10; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(4, -40, 0, -78); g.stroke();
    g.strokeStyle = '#5cc98e'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(4, -40, 0, -78); g.stroke();
    g.fillStyle = '#7fd8b4'; g.strokeStyle = KON; g.lineWidth = 3; g.beginPath(); g.ellipse(-16, -26, 16, 7, -0.5, 0, 7); g.fill(); g.stroke();
    g.translate(0, -88); g.fillStyle = col;
    for (var i = 0; i < 8; i++) { g.save(); g.rotate(i * PI / 4); g.beginPath(); g.ellipse(17, 0, 13, 8, 0, 0, 7); g.fill(); g.stroke(); g.restore(); }
    g.fillStyle = '#ffd45c'; g.beginPath(); g.arc(0, 0, 10, 0, 7); g.fill(); g.stroke();
    g.restore();
  }
  function kucukTas(g, x, y, sc) {
    g.save(); g.translate(x, y); g.scale(sc, sc); g.lineJoin = 'round'; g.lineWidth = 3.2; g.strokeStyle = KON;
    g.fillStyle = '#c9c2ee'; g.beginPath(); g.ellipse(0, -14, 30, 20, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.ellipse(-9, -22, 10, 5, -0.4, 0, 7); g.fill();
    g.restore();
  }
  function basamak(g, x, y, sc) {
    g.save(); g.translate(x, y); g.scale(sc, sc * 0.5); g.lineWidth = 3.4 / sc; g.strokeStyle = KON; g.fillStyle = '#fff3c4';
    g.beginPath(); g.ellipse(0, 0, 38, 30, 0, 0, 7); g.fill(); g.stroke(); g.restore();
  }
  function altCayir(g, x0, x1, y1, r) {
    var ya = GY + 150, yb = Math.min(y1 - 40, GY + 520), k = 0, x, ty;
    if (yb < ya + 40) return;
    // taş basamak yolu (hafif kıvrımlı)
    for (x = x0 + 40; x < x1; x += 120) { basamak(g, x + 30 * Math.sin(x * 0.01), ya + (yb - ya) * (0.5 + 0.22 * Math.sin(x * 0.006)), 1); }
    var tur = ['p', 'm', 'p', 't', 'p', 'm'];
    for (x = x0 + 70; x < x1 - 30; x += 150 + r() * 70, k++) {
      ty = ya + 20 + r() * (yb - ya - 20);
      var kk = tur[k % tur.length], sc = 0.9 + r() * 0.5;
      if (kk === 'p') papatya(g, x, ty, sc, ['#fff', '#ffb3d1', '#ff9d90', '#ffe27a'][k % 4]);
      else if (kk === 'm') mantar(g, x, ty, sc * 0.9);
      else kucukTas(g, x, ty, sc);
    }
  }
  var SOL = [[-420, 110], [-120, 190], [60, 250], [150, 318], [WFX - WFW - 12, WFY], [WFX + WFW + 12, WFY], [WFX + WFW + 52, 410], [WFX + WFW + 92, 560], [WFX + WFW + 150, 700], [WFX + WFW + 250, GY - 40]];
  var SAG = [[1130, GY - 30], [1240, 760], [1330, 600], [1420, 470], [1520, 360], [1660, 270], [1800, 190], [1950, 90]];
  function arkaPlan(ctx, W, H, K, t) {
    var s = K.s, ox = K.ox, oy = K.oy, dpr = 1;
    try { dpr = ctx.getTransform().a || 1; } catch (e) {}
    var key = [W, H, s.toFixed(3), Math.round(ox), Math.round(oy), dpr].join('|');
    var x0 = -ox / s, x1 = (W - ox) / s, y0 = -oy / s, y1 = (H - oy) / s;
    if (onb.key !== key) {
      var c = document.createElement('canvas'); c.width = Math.ceil(W * dpr); c.height = Math.ceil(H * dpr);
      var g = c.getContext('2d'); g.setTransform(dpr * s, 0, 0, dpr * s, dpr * ox, dpr * oy);
      var sk = g.createLinearGradient(0, y0, 0, GY); sk.addColorStop(0, '#8fd3f4'); sk.addColorStop(0.7, '#cdeefd'); sk.addColorStop(1, '#eafaff');
      g.fillStyle = sk; g.fillRect(x0 - 5, y0 - 5, x1 - x0 + 10, GY - y0 + 10);
      // güneş
      var sunX = Math.min(1350, x1 - 130);   // dikeyde güneş kenarda yarım kalmasın
      var gl = g.createRadialGradient(sunX, 170, 20, sunX, 170, 190); gl.addColorStop(0, 'rgba(255,240,170,0.9)'); gl.addColorStop(1, 'rgba(255,240,170,0)');
      g.fillStyle = gl; g.beginPath(); g.arc(sunX, 170, 190, 0, 7); g.fill();
      g.fillStyle = '#ffd45c'; g.strokeStyle = KON; g.lineWidth = 4; g.beginPath(); g.arc(sunX, 170, 50, 0, 7); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.ellipse(sunX - 16, 152, 12, 18, 0.5, 0, 7); g.fill();
      // uzak dağlar
      var xx;
      for (xx = x0 - 200; xx < x1 + 300; xx += 430) tepe(g, xx + 100, 330, 330, '#b6c8f2', GY - 70);
      for (xx = x0 - 100; xx < x1 + 300; xx += 380) tepe(g, xx + 230, 260, 210, '#c6d6f7', GY - 70);
      // yeşil tepeler + uzak çamlar
      for (xx = x0 - 200; xx < x1 + 300; xx += 360) tepe(g, xx + 40, 300, 150, '#a8e6c3', GY - 10);
      for (xx = 560; xx < 1200; xx += 95) cam(g, xx + (xx % 3) * 9, GY - 66 - ((xx / 95) % 3) * 12, 0.5, 1);
      // sol kayalık: uzak büyük şelale
      g.save(); kayaGovde(g, SOL, x0 - 20, 560, GY - 30, false); g.restore();
      // şelale gövdesi (soluk pastel), kayanın önünde
      (function () {
        var fy0 = WFY + 2, hw = WFW, gg = g.createLinearGradient(0, fy0, 0, WFB);
        gg.addColorStop(0, '#f4fbff'); gg.addColorStop(0.5, '#d4eefc'); gg.addColorStop(1, '#bfe3fa');
        g.save(); g.beginPath(); g.moveTo(WFX - hw, fy0); g.quadraticCurveTo(WFX - hw - 14, (fy0 + WFB) / 2, WFX - hw - 22, WFB); g.lineTo(WFX + hw + 22, WFB); g.quadraticCurveTo(WFX + hw + 14, (fy0 + WFB) / 2, WFX + hw, fy0); g.closePath();
        g.fillStyle = gg; g.fill(); g.strokeStyle = 'rgba(130,165,215,0.75)'; g.lineWidth = 3.5; g.lineJoin = 'round'; g.stroke(); g.clip();
        // yumuşak akış çizgileri
        g.lineCap = 'round';
        for (var i = 0; i < 9; i++) {
          var lx = WFX - hw + 10 + i * (hw * 2 - 20) / 8, ph = i * 37;
          g.strokeStyle = i % 2 ? 'rgba(255,255,255,0.8)' : 'rgba(150,200,240,0.5)'; g.lineWidth = i % 2 ? 6 : 9;
          g.beginPath(); g.moveTo(lx, fy0 + 6); for (var yy = fy0 + 6; yy < WFB; yy += 30) g.lineTo(lx + (yy - fy0) * (lx - WFX) * 0.0004 + 4 * Math.sin(yy * 0.03 + ph), yy); g.stroke();
        }
        g.restore();
        // dudakta küçük kayalar
        [[-hw - 10, 0], [hw + 8, 0]].forEach(function (q) { g.fillStyle = '#c9c2ee'; g.strokeStyle = KON; g.lineWidth = 3.4; g.beginPath(); g.ellipse(WFX + q[0], WFY + 2, 26, 15, 0, 0, 7); g.fill(); g.stroke(); });
        // taban: gölcük + köpük bulutu + ince gökkuşağı
        g.fillStyle = '#c6ecf7'; g.strokeStyle = 'rgba(90,150,190,0.8)'; g.lineWidth = 3.5; g.beginPath(); g.ellipse(WFX + 20, WFB + 12, 170, 30, 0, 0, 7); g.fill(); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 3; for (i = 0; i < 3; i++) { g.beginPath(); g.ellipse(WFX + 20 + i * 36 - 36, WFB + 16, 60 + i * 16, 10 + i * 2, 0, 0.1, PI - 0.1); g.stroke(); }
        var rc = ['#ff9d9d', '#ffd08a', '#fff2a0', '#a8e8b8', '#9fd2ff', '#c4b0ff'];
        g.save(); g.lineWidth = 6; g.globalAlpha = 0.5;
        rc.forEach(function (col, k) { g.strokeStyle = col; g.beginPath(); g.arc(WFX + 150, WFB + 6, 170 - k * 6.5, PI * 1.02, PI * 1.62); g.stroke(); });
        g.restore();
        sisKopuk(g, WFX - 20, WFB - 8, 78); sisKopuk(g, WFX + 92, WFB - 2, 58);
      })();
      [[-60, 1.1], [30, 0.9], [110, 1.0], [-170, 0.95], [-250, 1.05]].forEach(function (q, i) { cam(g, q[0], eg(SOL, q[0]) + 16, q[1] * 0.95, i % 2); });
      // sağ yamaç: yeşil-mor kayalık, teraslar, çamlar
      g.save(); kayaGovde(g, SAG, 1100, x1 + 60, GY - 30, true); g.restore();
      [[1260, 1], [1340, 0.9], [1420, 1.05], [1500, 0.85], [1580, 1], [1660, 0.8], [1740, 0.95], [1820, 0.8]].forEach(function (q, i) { cam(g, q[0], eg(SAG, q[0]) + 14, q[1] * 0.95, i % 2); });
      // sağ yamaçta küçük çağlayan
      (function () {
        var fx = 1590, fy = eg(SAG, fx) + 24; g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
        g.strokeStyle = 'rgba(130,165,215,0.75)'; g.lineWidth = 58; g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx, GY - 60); g.stroke();
        g.strokeStyle = '#d9f0fc'; g.lineWidth = 50; g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx, GY - 60); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 5; for (var i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(fx + i * 10, fy + 4); g.lineTo(fx + i * 10 + i * 2, GY - 64); g.stroke(); }
        sisKopuk(g, fx, GY - 58, 46); g.restore();
      })();
      // uzak çayır şeridi
      var yb = g.createLinearGradient(0, GY - 70, 0, GY); yb.addColorStop(0, '#b6efcb'); yb.addColorStop(1, '#8fe3b0');
      g.fillStyle = yb; g.fillRect(x0 - 5, GY - 62, x1 - x0 + 10, 62);
      // dere (gölcükten gölete), köprü, nilüferli gölet
      (function () {
        var pts = [], i; for (var px = 250; px <= 1010; px += 30) pts.push([px, GY - 34 + 7 * Math.sin(px * 0.012 + 1)]);
        function yol() { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (var k = 1; k < pts.length; k++) g.lineTo(pts[k][0], pts[k][1]); }
        g.lineCap = 'round'; g.lineJoin = 'round'; yol(); g.strokeStyle = 'rgba(90,150,190,0.85)'; g.lineWidth = 32; g.stroke();
        yol(); g.strokeStyle = '#c6ecf7'; g.lineWidth = 25; g.stroke();
        yol(); g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 4; g.setLineDash([22, 40]); g.stroke(); g.setLineDash([]);
        // gölet
        var gx = 1085, gy = GY - 30;
        g.fillStyle = '#c9c2ee'; g.strokeStyle = KON; g.lineWidth = 3.6; g.beginPath(); g.ellipse(gx, gy + 2, 150, 34, 0, 0, 7); g.fill(); g.stroke();
        g.fillStyle = '#b4e7f4'; g.beginPath(); g.ellipse(gx, gy + 4, 136, 26, 0, 0, 7); g.fill(); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 3; g.beginPath(); g.ellipse(gx - 50, gy + 6, 40, 8, 0, 3.4, 5.8); g.stroke();
        nilufer(g, gx - 66, gy + 4, 1.2, true); nilufer(g, gx + 24, gy + 14, 1.0, false); nilufer(g, gx + 82, gy + 2, 1.15, true); nilufer(g, gx - 8, gy - 2, 0.8, false);
        [[gx - 150, gy + 8, 0.9], [gx + 148, gy + 12, 0.8], [gx + 40, gy + 34, 0.7]].forEach(function (q, k) { g.fillStyle = '#d6d0f4'; g.strokeStyle = KON; g.lineWidth = 3; g.beginPath(); g.ellipse(q[0], q[1], 20 * q[2], 13 * q[2], 0, 0, 7); g.fill(); g.stroke(); });
        kopru(g, 350, GY - 34 + 7 * Math.sin(350 * 0.012 + 1) - 4);
      })();
      // yakın çamlar ve yuvarlak ağaçlar
      [[150, 1.05, 0], [560, 0.62, 1], [660, 0.55, 0], [1250, 0.8, 1], [1380, 0.95, 0], [1470, 0.7, 1]].forEach(function (q) { cam(g, q[0], GY - 34 + (q[0] % 7), q[1], q[2]); });
      var r = global.MF.rnd(8836);
      [[330, 0.85, '#7fd8b4'], [1020, 0.8, '#9be3b8']].forEach(function (q) { agac(g, q[0], GY - 22, q[1], q[2]); });
      // çayır
      var yg = g.createLinearGradient(0, GY, 0, y1); yg.addColorStop(0, '#8fe3b0'); yg.addColorStop(1, '#5cc98e');
      g.fillStyle = yg; g.fillRect(x0 - 5, GY, x1 - x0 + 10, y1 - GY + 5);
      g.strokeStyle = KON; g.lineWidth = 4; g.beginPath(); g.moveTo(x0 - 5, GY); g.lineTo(x1 + 5, GY); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(x0 - 5, GY + 3, x1 - x0 + 10, 12);
      var i;
      for (i = 0; i < 46; i++) { var fx = x0 + r() * (x1 - x0), fy = GY + 30 + r() * Math.max(60, y1 - GY - 40), fk = i % 3; g.fillStyle = fk === 0 ? '#ffd45c' : fk === 1 ? '#ff8a7a' : '#fff'; g.beginPath(); g.arc(fx, fy, 5 + r() * 3, 0, 7); g.fill(); g.fillStyle = 'rgba(43,74,107,0.25)'; g.beginPath(); g.arc(fx, fy, 2, 0, 7); g.fill(); }
      // çimen tutamları
      g.strokeStyle = '#4fb97f'; g.lineWidth = 3.4; g.lineCap = 'round';
      for (i = 0; i < 40; i++) { var tx = x0 + r() * (x1 - x0), ty = GY + 10 + r() * Math.max(50, y1 - GY - 20); g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx - 6, ty - 14); g.moveTo(tx, ty); g.lineTo(tx + 6, ty - 14); g.stroke(); }
      altCayir(g, x0, x1, y1, r);
      onb.c = c; onb.key = key;
    }
    ctx.drawImage(onb.c, 0, 0, W, H);
    ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s);
    // uzak şelale: akan çizgiler + köpük nefesi (hafif)
    animSelale(ctx, t);
    // süzülen bulutlar
    var cl = [[0.0, 130, 0.9], [0.35, 90, 0.7], [0.7, 210, 1.1]];
    cl.forEach(function (q, i) {
      var span = x1 - x0 + 500, px = x0 - 250 + ((q[0] * span + t * (10 + i * 4)) % span);
      ctx.save(); ctx.translate(px, q[1]); ctx.scale(q[2] * 0.8, q[2] * 0.8); bulutCiz(ctx, q[2] * 0.8 * s); ctx.restore();
    });
    // güneş bulutların önünde kalsın (bulut güneşi örtmesin)
    var gx = Math.min(1350, x1 - 130);
    ctx.fillStyle = '#ffd45c'; ctx.strokeStyle = KON; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(gx, 170, 50, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(gx - 16, 152, 12, 18, 0.5, 0, 7); ctx.fill();
    // kuşlar
    for (var b = 0; b < 4; b++) {
      var span2 = x1 - x0 + 300, bx = x0 - 150 + ((b * 0.27 * span2 + t * (26 + b * 3)) % span2), by = 250 + b * 38 + 14 * Math.sin(t * 1.3 + b), fl = Math.sin(t * 7 + b * 2) * 9;
      ctx.save(); ctx.translate(bx, by); ctx.strokeStyle = '#5b6fa6'; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(-17, -fl * 0.3 - 4); ctx.quadraticCurveTo(-8, -fl - 6, 0, 0); ctx.quadraticCurveTo(8, -fl - 6, 17, -fl * 0.3 - 4); ctx.stroke(); ctx.restore();
    }
    ctx.restore();
  }
  function animSelale(ctx, t) {
    var i; ctx.save(); ctx.beginPath(); ctx.rect(WFX - WFW - 20, WFY + 2, WFW * 2 + 40, WFB - WFY); ctx.clip();
    ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 5; ctx.setLineDash([34, 70]);
    for (var i = 0; i < 5; i++) { ctx.lineDashOffset = -t * 90 - i * 31; var lx = WFX - WFW + 18 + i * (WFW * 2 - 36) / 4; ctx.beginPath(); ctx.moveTo(lx, WFY + 4); ctx.lineTo(lx + (lx - WFX) * 0.1, WFB); ctx.stroke(); }
    ctx.setLineDash([]); ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (i = 0; i < 4; i++) { var p = Math.sin(t * 1.3 + i * 1.9); ctx.beginPath(); ctx.arc(WFX - 70 + i * 48, WFB - 10 - Math.abs(p) * 9, 14 + 3 * p, 0, 7); ctx.fill(); }
  }

  /* ================= BÖLÜM KURULUMU ================= */
  function kur(d, no, O) {
    var v = SEV[no];
    d.src = v.src.slice();
    v.tg.forEach(function (o) {
      var h = { tur: o.tur, x: o.x, fill: 0, wet: false, rot: 0, ilk: false };
      h.w = o.tur === 'cicek' ? 84 : o.tur === 'degirmen' ? 122 : 165;
      h.top = o.tur === 'cicek' ? GY - 240 : o.tur === 'degirmen' ? GY - 252 : GY;
      d.tg.push(h);
    });
    (v.sabit || []).forEach(function (s) { yeniNes(d, 'tas', 'tas', s.x, s.y, { dir: s.dir, dx: s.dx, dy: s.dy, sabit: true }); });
    d.bv = v.bv.map(function (b) { return { x: b.x, yon: b.yon, h: b.h, r: -9, mut: 0 }; });
    d.sur = v.fr.map(function (a) { return { tip: a[0], x: a[1], y: a[2], r: -9, say: 0 }; });
    d.tepsiToplam = {}; v.tray.forEach(function (q) { d.tepsiToplam[q.tip] = q.n; });
    O.tepsi(v.tray.map(function (q) { return { tip: q.tip, adet: q.n, ikon: ikOluk(q.tip === 'sol' ? -1 : 1) }; }));
    balKur(d);
    O.calistirVar && O.calistirVar(false);
  }
  function tepsiNes(d, tip, x, y) { return yeniNes(d, 'oluk', tip, x, y, { tepsiden: true }); }

  function sonrakiPlan(d) {   // sıradaki doğru hamle (ipucu / gösteren el)
    var v = SEV[d.no];
    for (var i = 0; i < v.plan.length; i++) {
      var p = v.plan[i], q = planXY(p), var_ = d.nes.some(function (n) { return n.tepsiden && n.tip === p.tip && Math.hypot(n.x - q.x, n.y - q.y) < 120 && !d.tutulan; });
      if (!var_) return { p: p, x: q.x, y: q.y };
    }
    return null;
  }
  function planaUyar(d, n) {      // bu oluk planlanan yerlerden birinde mi?
    var v = SEV[d.no];
    return v.plan.some(function (p) { var q = planXY(p); return p.tip === n.tip && Math.hypot(n.x - q.x, n.y - q.y) < 120; });
  }
  function elGoster(d, O) {
    var h = sonrakiPlan(d); if (!h) return false;
    var e0 = null;
    if (O.tepsiSayi && O.tepsiSayi(h.p.tip) > 0) {
      var tp = global.ARAYUZ && ARAYUZ.tepsiNoktasi && ARAYUZ.tepsiNoktasi(h.p.tip); if (!tp || !O.ekranSahne) return false;
      e0 = O.ekranSahne(tp.x, tp.y);
    } else {      // tepsi boş: yanlış yerdeki oluğu doğru yere taşı
      var yn = null; d.nes.forEach(function (n) { if (n.tepsiden && n.tip === h.p.tip && !planaUyar(d, n)) yn = n; });
      if (!yn) return false; e0 = { x: yn.x, y: yn.y };
    }
    O.gosterEl(e0.x, e0.y, h.x, h.y); d.elAcik = true; return true;
  }

  /* ================= harita kartı resimleri ================= */
  function bolumIkon(ctx, r, n) {
    var s, i;
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    function akinti(x, y0, y1, w) {
      ctx.strokeStyle = KON; ctx.lineWidth = w + 7; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke();
      ctx.strokeStyle = '#6fc8f5'; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = w * 0.26; ctx.beginPath(); ctx.moveTo(x - w * 0.16, y0 + 4); ctx.lineTo(x - w * 0.16, y1 - 6); ctx.stroke();
    }
    function kaya(x, y, w, h) {
      ctx.strokeStyle = KON; ctx.lineWidth = 4; ctx.fillStyle = '#c6c3ea'; yuvarlak(ctx, x - w / 2, y, w, h, 14); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#9fe3bd'; yuvarlak(ctx, x - w / 2 - 4, y - 8, w + 8, 18, 9); ctx.fill(); ctx.stroke();
    }
    if (n === 1) { s = r / 125; ctx.scale(s, s); ctx.translate(0, 61); cizCicek(ctx, null, 0, 0, true); }
    else if (n === 2) {
      s = r / 95; ctx.scale(s, s); ctx.translate(0, 8);
      akinti(0, -78, -2, 24);
      ctx.fillStyle = '#6fc8f5'; ctx.strokeStyle = KON; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -102); ctx.quadraticCurveTo(22, -76, 0, -62); ctx.quadraticCurveTo(-22, -76, 0, -102); ctx.fill(); ctx.stroke();
      ctx.translate(0, 34); cizHavuz(ctx, null, 0, true);
    }
    else if (n === 3) { s = r / 108; ctx.scale(s, s); ctx.translate(0, -12); cizDegirmen(ctx, null, 0.4, true); }
    else if (n === 4) {
      s = r / 92; ctx.scale(s, s); ctx.translate(0, -8);
      kaya(-34, -96, 70, 22);
      akinti(-34, -80, -10, 22);
      cizTas(ctx, { x: 0, y: 0, dx: 150, dy: 0, dir: 1, kaldir: 0 });
      ctx.strokeStyle = KON; ctx.lineWidth = 3.5; ctx.fillStyle = '#6fc8f5';
      for (i = 0; i < 2; i++) { ctx.beginPath(); ctx.ellipse(70 + i * 22, 66 - i * 6, 11, 17, 0.35, 0, 7); ctx.fill(); ctx.stroke(); }
    }
    else {
      s = r / 105; ctx.scale(s, s); ctx.translate(0, -6);
      kaya(-52, -92, 66, 20); kaya(52, -92, 66, 20);
      akinti(-52, -74, 38, 20); akinti(52, -74, 38, 20);
      ctx.translate(0, 56); ctx.scale(0.62, 0.62); cizHavuz(ctx, null, 0, true);
    }
    ctx.restore();
  }

  /* ================= ADA TANIMI ================= */
  var BOLUM = [
    ['Çiçeğe su', true, 1], ['Havuza su', true, 1], ['Değirmen', false, 2], ['Taşı aş', false, 2], ['İki şelale', false, 2]
  ];
  var ADA = {
    id: 'selale', sira: 8, ad: 'Şelale Vadisi', renk: '#4fb3d9',
    ikon: function (ctx, r) {
      guv('ikon', function () {
        var s = r / 50; ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = KON; ctx.lineWidth = 3.5 * s;
        ctx.fillStyle = '#c6c3ea'; yuvarlak(ctx, -26 * s, -52 * s, 52 * s, 40 * s, 14 * s); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#9fe3bd'; yuvarlak(ctx, -28 * s, -56 * s, 56 * s, 14 * s, 7 * s); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = KON; ctx.lineWidth = 17 * s; ctx.beginPath(); ctx.moveTo(0, -14 * s); ctx.lineTo(0, 24 * s); ctx.stroke();
        ctx.strokeStyle = '#6fc8f5'; ctx.lineWidth = 11 * s; ctx.beginPath(); ctx.moveTo(0, -14 * s); ctx.lineTo(0, 24 * s); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3 * s; ctx.setLineDash([8 * s, 12 * s]); ctx.beginPath(); ctx.moveTo(0, -14 * s); ctx.lineTo(0, 24 * s); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = KON; ctx.lineWidth = 3.5 * s; ctx.fillStyle = '#8fd8ff'; ctx.beginPath(); ctx.ellipse(0, 34 * s, 48 * s, 15 * s, 0, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(-10 * s, 31 * s, 12 * s, 4 * s, 0, 0, 7); ctx.fill();
        ctx.restore();
      });
    },
    arkaPlan: function (ctx, W, H, K, t) { guv('arkaPlan', function () { arkaPlan(ctx, W, H, K, t); }); },
    bolumler: BOLUM.map(function (b, i) {
      var n = i + 1;
      return { adNo: n, ikon: function (ctx, r) { guv('bikon' + n, function () { bolumIkon(ctx, r, n); }); }, ad: b[0], sesler: { giris: 'selale' + n + '_giris', ogret: 'selale' + n + '_ogret', ipucu: 'selale' + n + '_ipucu', bitis: 'selale' + n + '_bitis' }, yerGoster: b[1], ipucuSonra: b[2], dikeyOdak: SEV[n].odak };
    }),

    baslat: function (adaNo, O) {
      var d = { no: adaNo, t: 0, nes: [], src: [], tg: [], bv: [], sur: [], yol: null, reveal: 0, tepsiToplam: null, bekle: null, tutulan: null, kazanildi: false, tut: 0, sonBirak: 0, sonBas: 0, kz: -1, sonEtk: 0, ses: 0 };
      guv('baslat', function () { kur(d, adaNo, O); d.yol = izle(d, null); });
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
        var i;
        for (i = 0; i < d.nes.length; i++) { var n = d.nes[i]; n.kaldir += ((d.tutulan === n ? 1 : 0) - n.kaldir) * Math.min(1, dt * 12); }
        // su yolu
        var yeni = izle(d, null), eski = d.yol;
        if (d.tutulan) d.reveal = 1e5;
        else if (eski) {
          var yl = Math.min(eski.yollar.length, yeni.yollar.length);
          // her kaynak yolu için ortak önek uzunluğu; ayrıldıysa akış oradan yeniden başlar
          var kes = 1e9;
          for (var k = 0; k < yeni.yollar.length; k++) {
            var a = eski.yollar[k] && eski.yollar[k].pts, b = yeni.yollar[k].pts, m = 0;
            if (!a) { kes = 0; continue; }
            while (m < a.length && m < b.length && Math.abs(a[m][0] - b[m][0]) < 0.6 && Math.abs(a[m][1] - b[m][1]) < 0.6) m++;
            if (m < a.length || m < b.length) kes = Math.min(kes, m > 0 ? eski.yollar[k].L[Math.min(m, a.length) - 1] : 0);
          }
          if (kes < d.reveal) d.reveal = kes;
        }
        d.yol = yeni;
        d.reveal += dt * 1300;
        // hedefler
        var hepsi = true;
        d.tg.forEach(function (o) {
          var yy = null; yeni.yollar.forEach(function (y) { if (y.hedef === o) yy = y; });
          o.wet = !!(yy && d.reveal >= yy.toplam - 1);
          o.fill += (o.wet ? dt * 0.5 : -dt * 0.3); o.fill = Math.max(0, Math.min(1, o.fill));
          if (d.kazanildi) o.fill = 1;
          if (o.wet && !o.ilk) { o.ilk = true; try { O.ses && O.ses('sicrama', 0.5); O.efekt && O.efekt('gol', o.x, o.top, { adet: 5 }); } catch (e) {} }
          if (!o.wet) o.ilk = false;
          o.rot += dt * (o.tur === 'degirmen' ? 5.5 * Math.pow(o.fill, 0.6) : 0);
          if (o.fill < 0.999) hepsi = false;
        });
        d.bv.forEach(function (b) { var o = d.tg[b.h]; var hd = o ? o.fill : 0; b.mut += (hd - b.mut) * Math.min(1, dt * 3); });
        // yanlış kurulum: oluklar bitti, su hedefe ulaşmıyor, parmak yok → birkaç sn sonra yumuşak Hoppala (oluklar yerinde kalır)
        if (!d.kazanildi && !d.tutulan && !hepsi && O.tepsiSayi) {
          var kalan = 0, imza = d.nes.map(function (n) { return n.tip + Math.round(n.x) + ':' + Math.round(n.y) + n.dir; }).join('|');
          Object.keys(d.tepsiToplam || {}).forEach(function (tip) { kalan += O.tepsiSayi(tip) || 0; });
          if (imza !== d.imza) { d.imza = imza; d.yanT = 0; d.yanHop = false; }
          var yerli = d.nes.filter(function (n) { return n.tepsiden; });
          if (kalan === 0 && yerli.length && d.reveal > 1500 && !d.yanHop && !d.tg.some(function (o) { return o.wet && o.fill < 0.999; })) {
            d.yanT += dt;
            if (d.yanT > 3.4) { d.yanHop = true; var ln = yerli[yerli.length - 1]; O.hoppala && O.hoppala(ln.x, ln.y - 60); }
          } else d.yanT = 0;
        }
        var bl = d.bal;
        if (bl) {
          if (d.kazanildi) { bl.hedef = 0; bl.hs = Math.min(1.2, bl.hs + dt * 2); }
          else if (bl.hedef === 1 && (d.t > bl.bitis || (d.tutulan && d.t > bl.acT + 1.5))) bl.hedef = 0;
          bl.s += (bl.hedef - bl.s) * Math.min(1, dt * 6); if (Math.abs(bl.s - bl.hedef) < 0.003) bl.s = bl.hedef;
        }
        if (d.kazanildi) {
          var kz0 = d.kz; d.kz = d.kz < 0 ? 0 : d.kz + dt; var kk = Math.floor(d.kz / 1.3), k0 = Math.floor(Math.max(0, kz0) / 1.3);
          if (kk !== k0 && d.kz < 7) { try { d.tg.forEach(function (h) { O.efekt && O.efekt('kalp', h.x, h.top - 60, { adet: 4, yay: 50 }); }); } catch (e) {} }
        }
        if (hepsi && !d.kazanildi) { d.tut += dt; if (d.tut > 0.7) { d.kazanildi = true; O.kazandi && O.kazandi(); } }
        else if (!hepsi) d.tut = 0;
        if (d.kazanildi && !d.efektYapildi) {
          d.efektYapildi = true;
          try {
            d.tg.forEach(function (h) { O.efekt && O.efekt('gol', h.x, h.top, { adet: 8 }); O.efekt && O.efekt('pirilti', h.x, h.top - 30, { adet: 8, yay: 90 }); O.efekt && O.efekt('kalp', h.x, h.top - 70, { adet: 8, yay: 70 }); });
            d.tg.forEach(function (h) { O.efekt && O.efekt('selale', h.x, h.top - 20, {}); });
            O.ses && O.ses('kazan', 0.8); O.ses && O.ses('kunduz', 0.6);
            d.bv.forEach(function (b, qi) { b.r = d.t + qi * 0.3; });
          } catch (e) {}
        }
      });
    },

    ciz: function (d, ctx, O) {
      guv('ciz', function () {
        var t = d.t, i, ig = d.kazanildi ? 0 : ilgiE(t);
        d.src.forEach(function (sx) { cizKaynak(ctx, sx, t); });
        d.sur.forEach(function (s) { var u = s.r >= 0 ? d.t - s.r : -1; ctx.save(); if (s.tip === 'kurbaga') cizKurbaga(ctx, s, t, u); else if (s.tip === 'kus') cizKus(ctx, s, t, u); else cizKelebek(ctx, s, t, u); ctx.restore(); });
        d.tg.forEach(function (o) {
          ilgiHale(ctx, o.x, o.tur === 'havuz' ? GY - 20 : o.top + 80, 200, ig);
          ctx.save(); if (ig > 0) { ctx.translate(o.x, GY); ctx.scale(1 - ig * 0.02, 1 + ig * 0.05); ctx.translate(-o.x, -GY); }
          cizHedef(ctx, o, t, d.kz); ctx.restore();
        });
        d.bv.forEach(function (b) { var o = d.tg[b.h]; ilgiHale(ctx, b.x, GY - 40, 120, ig * 0.7); cizKunduz(ctx, b, t, b.mut, d.kz); });
        d.nes.forEach(function (n) { if (n.tur === 'tas') cizTas(ctx, n); });
        d.nes.forEach(function (n) { if (n.tur === 'oluk' && d.tutulan !== n) cizOluk(ctx, n, t); });
        d.nes.forEach(function (n) { if (n.tur === 'oluk' && d.tutulan === n) cizOluk(ctx, n, t); });
        var R = d.reveal;
        if (d.yol) d.yol.yollar.forEach(function (y) { yolCiz(ctx, y, R, t, d); });
        balCiz(ctx, d, t);
        // kazanınca tepeden süzülen kuş sürüsü / damlalar
        if (d.kz > 0 && d.kz < 9) {
          for (i = 0; i < 6; i++) {
            var u = d.kz * 0.8 - i * 0.35; if (u < 0 || u > 3) continue;
            var px = 200 + i * 240 + Math.sin(u * 2 + i) * 30, py = 120 + u * 260; ctx.save(); ctx.globalAlpha = Math.min(1, u * 2) * Math.max(0, 1 - u / 3); dam(ctx, px, py, 0.8); ctx.restore();
          }
        }
      });
    },

    dokun: function (d, tur, x, y, O) {
      guv('dokun', function () {
        d.sonEtk = d.t; d.elAcik = false;
        if (d.kazanildi && tur !== 'bas') return;
        if (tur === 'bas') {
          var n = d.kazanildi ? null : sec(d, x, y); d.sonBas = O.zaman();
          if (n) { d.bekle = { n: n, x0: x, y0: y, ox: n.x - x, oy: n.y - y, tasindi: false }; n.onceki = { x: n.x, y: n.y }; }
          else if (balVur(d, x, y)) { d.bekle = null; balDokun(d, O); }
          else {
            d.bekle = null; var su = surSec(d, x, y);
            if (su && (d.t - su.r > 0.8 || su.r < 0)) surTetik(d, su, O);
            else {
              for (var i = 0; i < d.bv.length; i++) { var b = d.bv[i]; if (Math.abs(x - b.x) < 90 && y > GY - 150 && y < GY + 80 && (d.t - b.r > 1.1 || b.r < 0)) { b.r = d.t; try { O.ses && O.ses('kunduz', 0.8); O.efekt && O.efekt('kalp', b.x, GY - 120, { adet: 3, yay: 30 }); } catch (e) {} break; } }
            }
          }
        } else if (tur === 'surukle') {
          var p = d.bekle; if (!p) return;
          if (!p.tasindi && Math.hypot(x - p.x0, y - p.y0) > 18) { p.tasindi = true; d.tutulan = p.n; }
          if (p.tasindi) konumla(d, p.n, x + p.ox, y + p.oy);
        } else if (tur === 'birak') {
          if (d.bekle) birak(d, O);
        } else if (tur === 'tik') {
          // tek dokunuş birak() içinde döndürme yaptı; burada ikinci kez çevirme yok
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
        if (!elGoster(d, O)) { var o = d.tg[0]; if (o) O.ipucu && O.ipucu(o.x, o.top, 100); } else d.elBitis = d.t + 3.6;
      });
    },
    calistir: function (d, O) {},
    sifirla: function (d, O) { d.bekle = null; d.tutulan = null; },

    oto: function (d, O) {
      guv('oto', function () {
        SEV[d.no].plan.forEach(function (p) {
          var q = planXY(p), n = tepsiNes(d, p.tip, q.x, q.y); n.dokunuldu = true;
        });
        esitle(d, O); d.reveal = 0;
      });
    },

    temizle: function (d, O) { d.nes.length = 0; d.bekle = null; d.tutulan = null; }
  };

  global.ADALAR = global.ADALAR || []; global.ADALAR.push(ADA);
  global.ADA_SELALE = { ADA: ADA, SEV: SEV, SES_C: SES_C };
})(window);
