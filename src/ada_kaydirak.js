/* Feza'nın Keşif Treni — Kaydırak Dağı (sira 4, bölüm 16–20). Sözleşme: SPEC.md §3.
   Kural: buz kaygan (hızlı kayar), kum/halı/çim pürüzlü (yavaşlatır, durdurur); yokuş dikleşince hız artar.
   Fizik: Matter sürtünmesi (friction). Zemin = küçük dikdörtgen parçalar; her parçanın sürtünmesi üstündeki şeride göre. */
(function (global) {
  'use strict';
  var M = global.Matter;
  var R = 22;                                   // kızağın (daire gövde) yarıçapı
  var KONTUR = '#2b4a6b';
  var MU = [0.5, 0.015, 2.5, 1.6];              // çim, buz, kum, halı — sürtünme katsayısı (kendi Coulomb sürtünmemiz; Matter friction = 0)
  var KG = 0.2;                                // kızağa etkiyen yerçekimi oranı (yavaş, izlenebilir kayma)

  function ef(O, tur, x, y, o) { try { O.efekt(tur, x, y, o); } catch (e) {} }
  function ses(O, ad, g) { try { O.ses(ad, g); } catch (e) {} }
  function hata(k, e) { try { global.MF && MF.hata('kaydirak ' + k, e); } catch (x) {} }

  /* ------------------------------------------------------------ yol (zemin) */
  function chaikin(p, n) {
    for (var k = 0; k < n; k++) {
      var o = [p[0]];
      for (var i = 0; i < p.length - 1; i++) {
        var a = p[i], b = p[i + 1];
        o.push({ x: a.x * 0.75 + b.x * 0.25, y: a.y * 0.75 + b.y * 0.25 });
        o.push({ x: a.x * 0.25 + b.x * 0.75, y: a.y * 0.25 + b.y * 0.75 });
      }
      o.push(p[p.length - 1]); p = o;
    }
    return p;
  }
  function yolKur(O, pts, zonlar, wallX) {
    var sm = chaikin(pts.map(function (q) { return { x: q[0], y: q[1] }; }), 3);
    var n = sm.length, i;
    for (i = 0; i < n; i++) {
      var a = sm[Math.max(0, i - 1)], b = sm[Math.min(n - 1, i + 1)];
      var dx = b.x - a.x, dy = b.y - a.y, L = Math.sqrt(dx * dx + dy * dy) || 1;
      sm[i].nx = dy / L; sm[i].ny = -dx / L;                // yukarı bakan normal
    }
    var tr = { sm: sm, zonlar: zonlar, bodies: [], wall: null, wallX: wallX };
    var kal = 36, bodies = [];
    for (i = 0; i < n - 1; i++) {
      var p0 = sm[i], p1 = sm[i + 1];
      var ddx = p1.x - p0.x, ddy = p1.y - p0.y, len = Math.sqrt(ddx * ddx + ddy * ddy);
      if (len < 0.5) continue;
      var k2 = Math.max(1, Math.ceil(len / 36)), ux = ddx / len, uy = ddy / len;
      for (var j = 0; j < k2; j++) {
        var sl = len / k2, c = (j + 0.5) * sl;
        var mx = p0.x + ux * c, my = p0.y + uy * c;
        // yukarı normal = (uy, -ux); gövde yüzeyin ALTINDA
        var b2 = M.Bodies.rectangle(mx - uy * kal / 2, my + ux * kal / 2, sl + 7, kal, { isStatic: true, label: 'zemin', angle: Math.atan2(uy, ux) });
        b2.friction = 0; b2.frictionStatic = 0; b2.restitution = 0; b2.mx = mx;
        bodies.push(b2);
      }
    }
    tr.bodies = bodies;
    O.ekle(bodies);
    if (wallX) {
      var wy = yAt(tr, wallX - 30);
      tr.wall = M.Bodies.rectangle(wallX + 20, wy - 100, 40, 300, { isStatic: true, friction: 0, restitution: 0.05, label: 'duvar' });
      O.ekle(tr.wall);
    }
    surtunmeGuncelle(tr);
    return tr;
  }
  function yolSil(O, tr) { if (!tr) return; tr.bodies.forEach(function (b) { O.cikar(b); }); if (tr.wall) O.cikar(tr.wall); }
  function zonMat(z) { return z.slot ? (z.tip != null ? z.tip : z.bos) : z.mat; }
  function matAt(tr, x) {
    for (var i = 0; i < tr.zonlar.length; i++) {
      var z = tr.zonlar[i];
      if (z.slot && x >= z.x0 && x < z.x1) return zonMat(z);
    }
    for (i = 0; i < tr.zonlar.length; i++) { var z2 = tr.zonlar[i]; if (!z2.slot) return z2.mat; }
    return 0;
  }
  function surtunmeGuncelle(tr) {
    tr.bodies.forEach(function (b) { b.friction = 0; b.frictionStatic = 0; });
  }
  function segAt(tr, x) {
    var s = tr.sm, lo = 0, hi = s.length - 2;
    if (x <= s[0].x) return 0;
    if (x >= s[s.length - 1].x) return s.length - 2;
    while (lo < hi) { var mid = (lo + hi + 1) >> 1; if (s[mid].x <= x) lo = mid; else hi = mid - 1; }
    return lo;
  }
  function yAt(tr, x) {
    var i = segAt(tr, x), a = tr.sm[i], b = tr.sm[i + 1];
    var u = b.x === a.x ? 0 : (x - a.x) / (b.x - a.x); u = u < 0 ? 0 : u > 1 ? 1 : u;
    return a.y + (b.y - a.y) * u;
  }
  function angAt(tr, x) {
    var i = segAt(tr, x), a = tr.sm[Math.max(0, i - 1)], b = tr.sm[Math.min(tr.sm.length - 1, i + 2)];
    return Math.atan2(b.y - a.y, b.x - a.x);
  }
  function ptAt(tr, x) {
    var i = segAt(tr, x), a = tr.sm[i], b = tr.sm[i + 1];
    var u = b.x === a.x ? 0 : (x - a.x) / (b.x - a.x); u = u < 0 ? 0 : u > 1 ? 1 : u;
    return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, nx: a.nx + (b.nx - a.nx) * u, ny: a.ny + (b.ny - a.ny) * u };
  }
  function aralik(tr, xa, xb) {
    var r = [ptAt(tr, xa)];
    tr.sm.forEach(function (p) { if (p.x > xa + 0.5 && p.x < xb - 0.5) r.push(p); });
    r.push(ptAt(tr, xb)); return r;
  }
  function bantYol(ctx, pl, off) {
    ctx.beginPath();
    for (var i = 0; i < pl.length; i++) { var p = pl[i]; if (i) ctx.lineTo(p.x + p.nx * off, p.y + p.ny * off); else ctx.moveTo(p.x + p.nx * off, p.y + p.ny * off); }
  }

  /* ------------------------------------------------------------ çizim yardımcıları */
  function yuvarla(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function renkMat(m) { return ['#7fd8b4', '#bdeeff', '#ffd98a', '#ff8a7a'][m]; }

  function seritCiz(ctx, tr, z, mat, t) {
    var pl = aralik(tr, z.x0 + 1, z.x1 - 1);
    ctx.lineJoin = 'round'; ctx.lineCap = 'butt';
    var kal = z.slot ? 46 : 28, of = z.slot ? -19 : -8, ic = z.slot ? 9 : 5;
    bantYol(ctx, pl, of); ctx.strokeStyle = KONTUR; ctx.lineWidth = kal; ctx.stroke();
    bantYol(ctx, pl, of); ctx.strokeStyle = renkMat(mat); ctx.lineWidth = kal - ic; ctx.stroke();
    bantYol(ctx, pl, -1.5); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 4; ctx.stroke();
    var rr = MF.rnd((Math.floor(z.x0) * 7 + mat * 31 + 5) | 0), x;
    if (mat === 0) {
      ctx.strokeStyle = '#3fb88a'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (x = z.x0 + 14; x < z.x1 - 8; x += 22 + rr() * 8) {
        var p = ptAt(tr, x); ctx.beginPath(); ctx.moveTo(p.x, p.y + 1); ctx.lineTo(p.x + p.nx * 9 - 3, p.y + p.ny * 9); ctx.moveTo(p.x + 3, p.y + 1); ctx.lineTo(p.x + p.nx * 7 + 4, p.y + p.ny * 7); ctx.stroke();
      }
    } else if (mat === 1) {
      ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (x = z.x0 + 20; x < z.x1 - 16; x += 40 + rr() * 30) {
        var q = ptAt(tr, x); ctx.beginPath(); ctx.moveTo(q.x + q.nx * -4, q.y + q.ny * -4); ctx.lineTo(q.x + 14 + q.nx * -9, q.y + q.ny * -9); ctx.stroke();
      }
      ctx.strokeStyle = '#7fc4e6'; ctx.lineWidth = 2;
      for (x = z.x0 + 40; x < z.x1 - 20; x += 70 + rr() * 40) {
        var q2 = ptAt(tr, x); ctx.beginPath(); ctx.moveTo(q2.x, q2.y + q2.ny * -14); ctx.lineTo(q2.x + 18, q2.y + q2.ny * -14); ctx.stroke();
      }
    } else if (mat === 2) {
      for (x = z.x0 + 8; x < z.x1 - 6; x += 9 + rr() * 6) {
        var s = ptAt(tr, x), dd = -3 - rr() * 14;
        ctx.fillStyle = rr() < 0.5 ? '#f4c874' : '#fff0b8'; ctx.beginPath(); ctx.arc(s.x + s.nx * dd, s.y + s.ny * dd, 1.6 + rr() * 1.6, 0, 6.3); ctx.fill();
      }
    } else {
      ctx.strokeStyle = '#ffe9c4'; ctx.lineWidth = 4; ctx.lineCap = 'butt';
      for (x = z.x0 + 10; x < z.x1 - 8; x += 26) {
        var h = ptAt(tr, x); ctx.beginPath(); ctx.moveTo(h.x + h.nx * 3, h.y + h.ny * 3); ctx.lineTo(h.x + h.nx * -19, h.y + h.ny * -19); ctx.stroke();
      }
    }
    if (z.slot) {
      [z.x0 + 1, z.x1 - 1].forEach(function (xx) {
        var e = ptAt(tr, xx); ctx.strokeStyle = KONTUR; ctx.lineWidth = 3; ctx.beginPath();
        ctx.moveTo(e.x + e.nx * 5, e.y + e.ny * 5); ctx.lineTo(e.x + e.nx * -21, e.y + e.ny * -21); ctx.stroke();
      });
    }
  }
  function bosYerCiz(ctx, tr, z, t, vurgu) {
    var pl = aralik(tr, z.x0 + 1, z.x1 - 1);
    var a = 0.7 + 0.25 * Math.sin(t * 3.2);
    ctx.lineCap = 'butt'; ctx.setLineDash([14, 10]); ctx.lineDashOffset = -t * 8;
    ctx.strokeStyle = 'rgba(255,140,20,' + a.toFixed(3) + ')'; ctx.lineWidth = vurgu ? 7 : 5;
    bantYol(ctx, pl, 12); ctx.stroke(); bantYol(ctx, pl, -40); ctx.stroke();
    ctx.setLineDash([]);
  }
  function okCiz(ctx, x, y, t) {
    var b = Math.sin(t * 3.5) * 7;
    ctx.save(); ctx.translate(x, y - 70 + b); ctx.scale(1.35, 1.35); ctx.fillStyle = '#ffb02e'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 4; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-18, -22); ctx.lineTo(18, -22); ctx.lineTo(18, 0); ctx.lineTo(32, 0); ctx.lineTo(0, 34); ctx.lineTo(-32, 0); ctx.lineTo(-18, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  }

  function duzSerit(ctx, mat, w, h) {
    ctx.save(); ctx.translate(-w / 2, -h / 2);
    yuvarla(ctx, 0, 0, w, h, h * 0.35); ctx.fillStyle = renkMat(mat); ctx.fill(); ctx.lineWidth = Math.max(2, h * 0.1); ctx.strokeStyle = KONTUR; ctx.stroke();
    ctx.save(); yuvarla(ctx, 0, 0, w, h, h * 0.35); ctx.clip();
    var i, rr = MF.rnd(mat * 13 + 7);
    if (mat === 0) { ctx.strokeStyle = '#3fb88a'; ctx.lineWidth = Math.max(2, h * 0.08); for (i = 0.12; i < 1; i += 0.16) { ctx.beginPath(); ctx.moveTo(w * i, h * 0.8); ctx.lineTo(w * i - h * 0.1, h * 0.35); ctx.moveTo(w * i + h * 0.1, h * 0.8); ctx.lineTo(w * i + h * 0.2, h * 0.4); ctx.stroke(); } }
    else if (mat === 1) { ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(2, h * 0.1); ctx.lineCap = 'round'; for (i = 0.2; i < 1; i += 0.3) { ctx.beginPath(); ctx.moveTo(w * i, h * 0.7); ctx.lineTo(w * i + h * 0.5, h * 0.25); ctx.stroke(); } }
    else if (mat === 2) { for (i = 0; i < 26; i++) { ctx.fillStyle = rr() < 0.5 ? '#f4c874' : '#fff0b8'; ctx.beginPath(); ctx.arc(rr() * w, rr() * h, h * (0.04 + rr() * 0.06), 0, 6.3); ctx.fill(); } }
    else { ctx.strokeStyle = '#ffe9c4'; ctx.lineWidth = Math.max(2, h * 0.14); for (i = 0.1; i < 1; i += 0.15) { ctx.beginPath(); ctx.moveTo(w * i, 0); ctx.lineTo(w * i - h * 0.3, h); ctx.stroke(); } }
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; yuvarla(ctx, h * 0.15, h * 0.1, w - h * 0.3, h * 0.22, h * 0.1); ctx.fill();
    ctx.restore();
  }
  function tepsiIkon(mat) { return function (ctx, r) { duzSerit(ctx, mat, r * 1.8, r * 0.85); }; }

  /* ------------------------------------------------------------ kızak ve karakterler */
  function ayiCiz(ctx, t) {
    var fl = Math.sin(t * 7) * 3.5, i;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = KONTUR;
    // atkı kuyruğu (arkada uçuşur)
    ctx.fillStyle = '#7fd8b4';
    ctx.beginPath(); ctx.moveTo(-6, -27); ctx.quadraticCurveTo(-24, -34 + fl, -42, -26 + fl * 1.6); ctx.lineTo(-40, -17 + fl * 1.6); ctx.quadraticCurveTo(-24, -24 + fl, -4, -19); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd45c'; ctx.beginPath(); ctx.moveTo(-26, -29 + fl * 0.8); ctx.lineTo(-20, -27 + fl * 0.8); ctx.lineTo(-20, -19 + fl * 0.8); ctx.lineTo(-27, -21 + fl * 0.8); ctx.closePath(); ctx.fill();
    // gövde + karın
    ctx.fillStyle = '#f3ac90'; ctx.beginPath(); ctx.ellipse(2, -16, 19, 15, 0, 0, 6.3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe6d4'; ctx.beginPath(); ctx.ellipse(6, -14, 10, 9, 0, 0, 6.3); ctx.fill();
    // kulaklar
    ctx.fillStyle = '#f3ac90';
    ctx.beginPath(); ctx.arc(-11, -54, 8.5, 0, 6.3); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(21, -54, 8.5, 0, 6.3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffb3b8'; ctx.beginPath(); ctx.arc(-11, -53, 4.2, 0, 6.3); ctx.arc(21, -53, 4.2, 0, 6.3); ctx.fill();
    // kafa
    ctx.fillStyle = '#f3ac90'; ctx.beginPath(); ctx.arc(5, -42, 21, 0, 6.3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.32)'; ctx.beginPath(); ctx.ellipse(-4, -52, 7, 4, -0.5, 0, 6.3); ctx.fill();
    // yüz
    ctx.fillStyle = '#ffe6d4'; ctx.beginPath(); ctx.ellipse(10, -35, 11, 8.5, 0, 0, 6.3); ctx.fill();
    ctx.fillStyle = 'rgba(255,110,130,0.55)'; ctx.beginPath(); ctx.arc(-2, -35, 4, 0, 6.3); ctx.arc(22, -35, 4, 0, 6.3); ctx.fill();
    ctx.fillStyle = KONTUR; ctx.beginPath(); ctx.arc(0, -43, 3.1, 0, 6.3); ctx.arc(17, -43, 3.1, 0, 6.3); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(1, -44.3, 1.1, 0, 6.3); ctx.arc(18, -44.3, 1.1, 0, 6.3); ctx.fill();
    ctx.fillStyle = KONTUR; ctx.beginPath(); ctx.ellipse(10, -38, 4, 3, 0, 0, 6.3); ctx.fill();
    ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(10, -35); ctx.lineTo(10, -33); ctx.stroke();
    ctx.beginPath(); ctx.arc(10, -33.5, 4.6, 0.2, Math.PI - 0.2); ctx.stroke();
    // bere
    ctx.lineWidth = 3; ctx.fillStyle = '#ff8a7a';
    ctx.beginPath(); ctx.arc(5, -46, 21.5, Math.PI + 0.15, -0.15); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; yuvarla(ctx, -17, -53, 44, 9, 4.5); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-8, -64); ctx.quadraticCurveTo(-2, -69, 6, -69); ctx.stroke();
    ctx.strokeStyle = KONTUR; ctx.lineWidth = 3; ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(5, -69, 6.5, 0, 6.3); ctx.fill(); ctx.stroke();
    // atkı (boyun)
    ctx.fillStyle = '#7fd8b4'; yuvarla(ctx, -10, -30, 34, 10, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd45c'; for (i = 0; i < 3; i++) ctx.fillRect(-4 + i * 11, -29, 4.5, 8);
    // patiler (ipi tutuyor)
    ctx.fillStyle = '#f3ac90'; ctx.beginPath(); ctx.ellipse(22, -14, 6.5, 5.5, 0.3, 0, 6.3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffb3b8'; ctx.beginPath(); ctx.arc(23, -14, 2.2, 0, 6.3); ctx.fill();
  }
  var SKS = 2.25;
  function kizakCiz(ctx, x, y, ang, yuk, t) {
    t = t || 0;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.translate(0, R); ctx.scale(SKS, SKS); ctx.translate(0, -R);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.fillStyle = 'rgba(40,70,110,0.16)'; ctx.beginPath(); ctx.ellipse(0, R + 3, 48, 5, 0, 0, 6.3); ctx.fill();
    // kızak ayakları: kıvrık uçlu çelik
    ctx.strokeStyle = KONTUR; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(-54, R - 18); ctx.quadraticCurveTo(-58, R - 2, -44, R); ctx.lineTo(42, R); ctx.quadraticCurveTo(58, R, 58, R - 17); ctx.stroke();
    ctx.strokeStyle = '#e4e9f0'; ctx.lineWidth = 4.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-38, R - 1.5); ctx.lineTo(30, R - 1.5); ctx.stroke();
    ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-28, R); ctx.lineTo(-28, 4); ctx.moveTo(28, R); ctx.lineTo(28, 4); ctx.stroke();
    // tahta oturak (mercan, beyaz çizgili, yıldızlı)
    yuvarla(ctx, -48, -8, 100, 19, 8); ctx.fillStyle = '#ff8a7a'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = KONTUR; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.fillRect(-36, -8, 5, 19); ctx.fillRect(-22, -8, 5, 19); ctx.fillRect(22, -8, 5, 19); ctx.fillRect(36, -8, 5, 19);
    ctx.fillStyle = '#ffd45c'; ctx.beginPath();
    for (var k = 0; k < 10; k++) { var rr = k % 2 ? 2.6 : 6, aa = -1.57 + k * 0.628; ctx.lineTo(2 + Math.cos(aa) * rr, 1.5 + Math.sin(aa) * rr); }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; yuvarla(ctx, -40, -6, 74, 4, 2); ctx.fill();
    // ön ip
    ctx.strokeStyle = KONTUR; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(48, -2); ctx.quadraticCurveTo(66, -8, 58, R - 17); ctx.stroke();
    ctx.strokeStyle = '#ffd45c'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = KONTUR; ctx.lineWidth = 4;
    if (yuk === 'balik') {
      ctx.fillStyle = '#5fb4e8'; ctx.beginPath(); ctx.ellipse(0, -20, 27, 15, 0, 0, 6.3); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-24, -20); ctx.lineTo(-44, -33 + Math.sin(t * 7) * 3); ctx.lineTo(-44, -8 - Math.sin(t * 7) * 3); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#a5dcf7'; ctx.beginPath(); ctx.ellipse(4, -13, 15, 6, 0, 0, 6.3); ctx.fill();
      ctx.strokeStyle = '#a5dcf7'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-6, -30); ctx.lineTo(-3, -20); ctx.moveTo(-12, -29); ctx.lineTo(-9, -21); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(14, -24, 6, 0, 6.3); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = KONTUR; ctx.stroke(); ctx.fillStyle = KONTUR; ctx.beginPath(); ctx.arc(15.5, -24, 3, 0, 6.3); ctx.fill();
      ctx.fillStyle = 'rgba(255,110,130,0.55)'; ctx.beginPath(); ctx.arc(20, -15, 3.5, 0, 6.3); ctx.fill();
      ctx.strokeStyle = KONTUR; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(24, -18, 5, 0.3, 2.2); ctx.stroke();
    } else if (yuk === 'havuc') {
      ctx.fillStyle = '#ff8a1f'; ctx.beginPath(); ctx.moveTo(-36, -22); ctx.quadraticCurveTo(-30, -38, 34, -18); ctx.quadraticCurveTo(-30, -8, -36, -22); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#3fa13a'; ctx.beginPath(); ctx.moveTo(-34, -22); ctx.lineTo(-50, -38); ctx.lineTo(-42, -23); ctx.lineTo(-54, -22); ctx.lineTo(-43, -17); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#ffb25e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-14, -26); ctx.lineTo(0, -23); ctx.stroke();
      ctx.fillStyle = KONTUR; ctx.beginPath(); ctx.arc(8, -25, 2.8, 0, 6.3); ctx.arc(20, -22, 2.8, 0, 6.3); ctx.fill();
      ctx.lineWidth = 2.4; ctx.strokeStyle = KONTUR; ctx.beginPath(); ctx.arc(14, -18, 5, 0.2, 2.9); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.ellipse(-8, -26, 12, 2.4, 0.1, 0, 6.3); ctx.fill();
    } else {
      ayiCiz(ctx, t);
    }
    ctx.restore();
  }
  function penguenCiz(ctx, x, y, t, sevinc, olcek, hop) {
    var z = sevinc ? -Math.abs(Math.sin(t * 7)) * 18 : Math.sin(t * 2.2) * 2; if (hop) z -= hop;
    ctx.save(); ctx.translate(x, y + z); ctx.scale(olcek || 1.3, olcek || 1.3); ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = KONTUR;
    ctx.fillStyle = 'rgba(40,70,110,0.16)'; ctx.beginPath(); ctx.ellipse(0, -z, 34, 6, 0, 0, 6.3); ctx.fill();
    ctx.fillStyle = '#ffb02e'; ctx.beginPath(); ctx.ellipse(-14, -4, 13, 7, 0, 0, 6.3); ctx.ellipse(14, -4, 13, 7, 0, 0, 6.3); ctx.fill(); ctx.stroke();
    var wv = sevinc ? Math.sin(t * 9) * 0.45 : Math.sin(t * 3) * 0.12;
    ctx.fillStyle = '#4a67b0';
    ctx.save(); ctx.translate(-38, -62); ctx.rotate(0.5 + wv); ctx.beginPath(); ctx.ellipse(0, 0, 11, 30, 0, 0, 6.3); ctx.fill(); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.translate(38, -62); ctx.rotate(-0.5 - wv); ctx.beginPath(); ctx.ellipse(0, 0, 11, 30, 0, 0, 6.3); ctx.fill(); ctx.stroke(); ctx.restore();
    ctx.beginPath(); ctx.ellipse(0, -52, 38, 52, 0, 0, 6.3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(0, -44, 25, 38, 0, 0, 6.3); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-13, -84, 11, 0, 6.3); ctx.arc(13, -84, 11, 0, 6.3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = KONTUR; ctx.beginPath(); ctx.arc(-12, -83, 5, 0, 6.3); ctx.arc(14, -83, 5, 0, 6.3); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-10, -85, 1.8, 0, 6.3); ctx.arc(16, -85, 1.8, 0, 6.3); ctx.fill();
    ctx.fillStyle = '#ffb02e'; ctx.beginPath(); ctx.moveTo(-9, -74); ctx.quadraticCurveTo(0, -64, 9, -74); ctx.quadraticCurveTo(0, -80, -9, -74); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,120,140,0.5)'; ctx.beginPath(); ctx.arc(-24, -72, 6, 0, 6.3); ctx.arc(24, -72, 6, 0, 6.3); ctx.fill();
    ctx.strokeStyle = KONTUR; ctx.lineWidth = 2.4; ctx.beginPath();
    if (sevinc || hop) { ctx.fillStyle = '#ff8a7a'; ctx.moveTo(-6, -67); ctx.quadraticCurveTo(0, -56, 6, -67); ctx.closePath(); ctx.fill(); } else { ctx.arc(0, -68, 7, 0.3, 2.84); }
    ctx.stroke();
    // atkı
    ctx.lineCap = 'round'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-28, -60); ctx.quadraticCurveTo(0, -50, 28, -60); ctx.stroke();
    ctx.strokeStyle = '#ff8a7a'; ctx.lineWidth = 10; ctx.stroke();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-12, -58); ctx.lineTo(-12, -52); ctx.moveTo(4, -56); ctx.lineTo(4, -50); ctx.moveTo(18, -58); ctx.lineTo(18, -52); ctx.stroke();
    ctx.strokeStyle = KONTUR; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(18, -56); ctx.lineTo(26, -36); ctx.stroke();
    ctx.strokeStyle = '#ff8a7a'; ctx.lineWidth = 8; ctx.stroke();
    // bere
    ctx.lineWidth = 4; ctx.strokeStyle = KONTUR; ctx.fillStyle = '#b9a6ff';
    ctx.beginPath(); ctx.arc(0, -98, 21, Math.PI + 0.1, -0.1); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; yuvarla(ctx, -23, -102, 46, 8, 4); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -121, 6.5, 0, 6.3); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function kardanAdamCiz(ctx, x, y, t, sevinc, olcek, sap) {
    sap = sap || 0;
    var s = olcek || 1, z = sevinc ? -Math.abs(Math.sin(t * 6)) * 12 : 0;
    ctx.save(); ctx.translate(x, y + z); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = KONTUR;
    ctx.fillStyle = 'rgba(40,70,110,0.16)'; ctx.beginPath(); ctx.ellipse(0, -z, 52, 8, 0, 0, 6.3); ctx.fill();
    ctx.lineCap = 'round'; ctx.strokeStyle = '#ff8a7a'; ctx.lineWidth = 6;
    var ka = sevinc ? Math.sin(t * 8) * 0.3 : 0;
    ctx.beginPath(); ctx.moveTo(-34, -66); ctx.lineTo(-76, -96 + ka * 30); ctx.moveTo(-60, -88 + ka * 20); ctx.lineTo(-70, -108 + ka * 30); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(34, -66); ctx.lineTo(76, -96 - ka * 30); ctx.stroke();
    ctx.strokeStyle = KONTUR; ctx.lineWidth = 4;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -32, 40, 0, 6.3); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -86, 30, 0, 6.3); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -134, 24, 0, 6.3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = KONTUR; ctx.beginPath(); ctx.arc(-8, -138, 3.6, 0, 6.3); ctx.arc(9, -138, 3.6, 0, 6.3); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -84, 3.2, 0, 6.3); ctx.arc(0, -66, 3.2, 0, 6.3); ctx.arc(0, -32, 3.2, 0, 6.3); ctx.fill();
    ctx.strokeStyle = KONTUR; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, -128, 10, 0.3, 2.84); ctx.stroke();
    ctx.fillStyle = '#ff8a1f'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(0, -136); ctx.lineTo(24, -131); ctx.lineTo(0, -126); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff8a7a'; yuvarla(ctx, -26, -116, 52, 11, 5); ctx.fill(); ctx.stroke(); yuvarla(ctx, 8, -110, 12, 28, 5); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.translate(0, -sap); ctx.rotate(sap * 0.012);
    ctx.fillStyle = '#4a67b0'; yuvarla(ctx, -17, -164, 34, 22, 4); ctx.fill(); ctx.stroke(); ctx.fillRect(-26, -146, 52, 5); ctx.strokeRect(-26, -146, 52, 5);
    ctx.fillStyle = '#ffd45c'; ctx.fillRect(-17, -152, 34, 5); ctx.restore();
    ctx.fillStyle = 'rgba(255,110,130,0.5)'; ctx.beginPath(); ctx.arc(-15, -126, 5, 0, 6.3); ctx.arc(15, -126, 5, 0, 6.3); ctx.fill();
    ctx.restore();
  }
  function tavsanCiz(ctx, x, y, t, hop) {
    var z = hop || 0, sw = Math.sin(t * 2.4 + 1) * 0.04;
    ctx.save(); ctx.translate(x, y - z); ctx.lineJoin = 'round'; ctx.lineWidth = 3.5; ctx.strokeStyle = KONTUR;
    ctx.fillStyle = 'rgba(40,70,110,0.14)'; ctx.beginPath(); ctx.ellipse(0, z, 34, 6, 0, 0, 6.3); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-30, -18, 9, 0, 6.3); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -22, 30, 22, 0, 0, 6.3); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.rotate(sw);
    ctx.beginPath(); ctx.ellipse(-8, -74, 9, 26, -0.15 - (hop ? 0.2 : 0), 0, 6.3); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(14, -74, 9, 26, 0.15 + (hop ? 0.2 : 0), 0, 6.3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffb3c1'; ctx.beginPath(); ctx.ellipse(-8, -74, 4, 17, -0.15, 0, 6.3); ctx.ellipse(14, -74, 4, 17, 0.15, 0, 6.3); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(3, -42, 22, 0, 6.3); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = KONTUR; ctx.beginPath(); ctx.arc(-6, -45, 3, 0, 6.3); ctx.arc(12, -45, 3, 0, 6.3); ctx.fill();
    ctx.fillStyle = '#ff8a9a'; ctx.beginPath(); ctx.ellipse(3, -38, 3.5, 2.6, 0, 0, 6.3); ctx.fill();
    ctx.strokeStyle = KONTUR; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(-1, -36, 4, 0.2, 2.6); ctx.arc(7, -36, 4, 0.5, 2.9); ctx.stroke();
    ctx.fillStyle = 'rgba(255,120,140,0.5)'; ctx.beginPath(); ctx.arc(-15, -37, 4.5, 0, 6.3); ctx.arc(21, -37, 4.5, 0, 6.3); ctx.fill();
    ctx.restore();
  }
  function tikListe(d, n) {
    var l = [{ id: 'tav', x: 870, y: 905, r: 85 }, { id: 'kar', x: 1400, y: 905, r: 90 }], tr = d.tracks[0];
    if (n === 1) l.push({ id: 'pen', x: PX1, y: yAt(tr, PX1) - 70, r: 100 });
    else if (n === 2) { var m = (SEVIYE[2].kutu.x0 + SEVIYE[2].kutu.x1) / 2; l.push({ id: 'ev', x: m, y: yAt(tr, m) - 110, r: 120 }); }
    else if (n === 3) l.push({ id: 'bay', x: 1350, y: yAt(tr, 1350) - 110, r: 95 });
    else if (n === 4) { l.push({ id: 'pen', x: PX4, y: yAt(tr, PX4) - 90, r: 120 }); l.push({ id: 'kar2', x: KX4, y: yAt(d.tracks[1], KX4) - 90, r: 100 }); }
    else if (n === 5) l.push({ id: 'zil', x: 1450, y: yAt(tr, 1450) - 130, r: 120 });
    return l;
  }
  function tikla(d, O, x, y) {
    var l = tikListe(d, O.adaNo), i, hit = null, bd = 1e9;
    for (i = 0; i < l.length; i++) { var e = l[i], dd = Math.sqrt((x - e.x) * (x - e.x) + (y - e.y) * (y - e.y)); if (dd < e.r && dd < bd) { bd = dd; hit = e; } }
    if (!hit) return false;
    d.tp[hit.id] = d.t;
    var id = hit.id;
    if (id === 'tav') { ef(O, 'kalp', hit.x, hit.y - 90, {}); ses(O, 'tavsan', 0.7); }
    else if (id === 'kar' || id === 'kar2') { ef(O, 'dag', hit.x, hit.y - 60, {}); ses(O, 'tik', 0.6); }
    else if (id === 'pen') { ef(O, 'kalp', hit.x, hit.y - 100, {}); ses(O, 'pengu', 0.7); }
    else if (id === 'ev') { ef(O, 'dag', hit.x + 70, hit.y - 90, {}); ef(O, 'pirilti', hit.x, hit.y - 20, {}); ses(O, 'tik', 0.6); }
    else if (id === 'bay') { ef(O, 'yildiz', hit.x + 40, hit.y - 40, {}); ses(O, 'tik', 0.5); }
    else if (id === 'zil') { ef(O, 'yildiz', hit.x, hit.y - 20, {}); ef(O, 'pirilti', hit.x + 30, hit.y, {}); ses(O, 'zil', 0.7); }
    return true;
  }
  function tz(d, id) {
    var t0 = d.tp[id]; if (t0 == null) return 0;
    var u = d.t - t0; if (u > 1.3) return 0;
    return Math.abs(Math.sin(u * 10)) * 34 * (1 - u / 1.3);
  }
  function evCiz(ctx, x, y, w) {
    var h = w * 0.62;
    ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = KONTUR;
    ctx.fillStyle = 'rgba(40,70,110,0.14)'; ctx.beginPath(); ctx.ellipse(0, 2, w * 0.62, 10, 0, 0, 6.3); ctx.fill();
    ctx.fillStyle = '#b9a6ff'; yuvarla(ctx, w * 0.2, -h - w * 0.4, w * 0.15, w * 0.3, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#9fe0c4'; yuvarla(ctx, -w / 2, -h, w, h, w * 0.1); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; yuvarla(ctx, -w * 0.43, -h + 8, w * 0.86, h * 0.14, 6); ctx.fill();
    ctx.fillStyle = '#ff8a7a'; ctx.beginPath(); ctx.moveTo(-w * 0.62, -h + 6); ctx.quadraticCurveTo(-w * 0.3, -h - w * 0.2, 0, -h - w * 0.42); ctx.quadraticCurveTo(w * 0.3, -h - w * 0.2, w * 0.62, -h + 6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-w * 0.5, -h - 4); ctx.quadraticCurveTo(-w * 0.25, -h - w * 0.2, 0, -h - w * 0.38); ctx.quadraticCurveTo(w * 0.25, -h - w * 0.2, w * 0.5, -h - 4); ctx.quadraticCurveTo(w * 0.32, -h + 6, w * 0.2, -h - 4); ctx.quadraticCurveTo(0, -h + 8, -w * 0.2, -h - 4); ctx.quadraticCurveTo(-w * 0.32, -h + 6, -w * 0.5, -h - 4); ctx.fill();
    var dw = w * 0.26, dh = h * 0.66;
    ctx.fillStyle = '#ffd45c'; yuvarla(ctx, -dw / 2, -dh, dw, dh, dw * 0.45); ctx.fill(); ctx.stroke();
    ctx.fillStyle = KONTUR; ctx.beginPath(); ctx.arc(dw * 0.2, -dh * 0.45, 3.5, 0, 6.3); ctx.fill();
    ctx.fillStyle = '#fff7e6'; yuvarla(ctx, -w * 0.43, -h * 0.72, w * 0.18, w * 0.16, 7); ctx.fill(); ctx.stroke();
    yuvarla(ctx, w * 0.25, -h * 0.72, w * 0.18, w * 0.16, 7); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function zilCiz(ctx, x, y, t, calan) {
    ctx.save(); ctx.translate(x, y); ctx.scale(1.4, 1.4); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.strokeStyle = KONTUR; ctx.lineWidth = 20; ctx.beginPath(); ctx.moveTo(-60, 0); ctx.lineTo(-60, -190); ctx.lineTo(60, -190); ctx.lineTo(60, 0); ctx.stroke();
    ctx.strokeStyle = '#c9b8ff'; ctx.lineWidth = 13; ctx.stroke();
    ctx.strokeStyle = '#ffc2cf'; ctx.lineWidth = 13; ctx.setLineDash([16, 16]); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-63, -4); ctx.lineTo(-63, -186); ctx.lineTo(0, -186); ctx.stroke();
    var sw = calan ? Math.sin(t * 8) * 0.4 : Math.sin(t * 1.5) * 0.04;
    ctx.save(); ctx.translate(0, -186); ctx.rotate(sw);
    ctx.strokeStyle = KONTUR; ctx.lineWidth = 4; ctx.fillStyle = '#ffd23f';
    ctx.beginPath(); ctx.moveTo(-8, 4); ctx.quadraticCurveTo(-36, 30, -46, 88); ctx.lineTo(46, 88); ctx.quadraticCurveTo(36, 30, 8, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.moveTo(-14, 22); ctx.quadraticCurveTo(-24, 44, -28, 68); ctx.lineTo(-18, 68); ctx.quadraticCurveTo(-16, 46, -8, 26); ctx.fill();
    ctx.fillStyle = '#e8a419'; ctx.beginPath(); ctx.arc(0, 92, 9, 0, 6.3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = KONTUR; ctx.beginPath(); ctx.arc(-14, 52, 4, 0, 6.3); ctx.arc(14, 52, 4, 0, 6.3); ctx.fill();
    ctx.fillStyle = 'rgba(255,110,130,0.55)'; ctx.beginPath(); ctx.arc(-26, 64, 5, 0, 6.3); ctx.arc(26, 64, 5, 0, 6.3); ctx.fill();
    ctx.strokeStyle = KONTUR; ctx.lineWidth = 3; ctx.beginPath();
    if (calan) { ctx.fillStyle = '#ff8a7a'; ctx.arc(0, 62, 8, 0, Math.PI); ctx.closePath(); ctx.fill(); } else ctx.arc(0, 60, 8, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.restore(); ctx.restore();
  }
  /* ---- düşünce balonu: hedef ne istiyor? (yazısız, resimle) ---- */
  function kalpCiz(ctx, x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = KONTUR;
    ctx.fillStyle = '#ff6f8f'; ctx.beginPath(); ctx.moveTo(0, 22); ctx.bezierCurveTo(-34, -2, -26, -30, -10, -28); ctx.bezierCurveTo(-3, -27, 0, -20, 0, -16);
    ctx.bezierCurveTo(0, -20, 3, -27, 10, -28); ctx.bezierCurveTo(26, -30, 34, -2, 0, 22); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(-12, -16, 6, 3.5, -0.7, 0, 6.3); ctx.fill();
    ctx.restore();
  }
  function ayiMini(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ayiCiz(ctx, 0); ctx.restore();
  }
  function balonIcerik(ctx, tip, t) {
    ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = KONTUR;
    if (tip === 'balik') {
      ctx.save(); ctx.scale(1.5, 1.5); ctx.lineWidth = 2.8;
      ctx.fillStyle = '#5fb4e8'; ctx.beginPath(); ctx.ellipse(-3, 0, 22, 13, 0, 0, 6.3); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(-34, -11); ctx.lineTo(-34, 11); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(8, -3, 4.5, 0, 6.3); ctx.fill(); ctx.fillStyle = KONTUR; ctx.beginPath(); ctx.arc(9, -3, 2.2, 0, 6.3); ctx.fill();
      ctx.restore();
    } else if (tip === 'havuc') {
      ctx.save(); ctx.scale(1.5, 1.5); ctx.lineWidth = 2.8;
      ctx.fillStyle = '#ff8a1f'; ctx.beginPath(); ctx.moveTo(-26, -6); ctx.quadraticCurveTo(-20, -18, 28, 2); ctx.quadraticCurveTo(-20, 10, -26, -6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#4fc08e'; ctx.beginPath(); ctx.moveTo(-24, -6); ctx.lineTo(-36, -18); ctx.lineTo(-30, -6); ctx.lineTo(-38, -2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    } else if (tip === 'ayi') {
      ayiMini(ctx, -8, 34, 0.9); kalpCiz(ctx, 42, -20, 0.7, t);
    } else if (tip === 'ayiEv') {
      ayiMini(ctx, -34, 34, 0.74); evCiz(ctx, 24, 34, 64);
    } else if (tip === 'ayiBayrak') {
      ayiMini(ctx, -30, 34, 0.74);
      ctx.save(); ctx.translate(32, 36); ctx.scale(0.42, 0.42); bayrakCiz(ctx, 0, 0, t); ctx.restore();
    } else if (tip === 'ayiZil') {
      ayiMini(ctx, -32, 34, 0.74);
      ctx.save(); ctx.translate(34, -30); ctx.scale(0.58, 0.58); ctx.lineWidth = 6; ctx.fillStyle = '#ffd23f';
      ctx.beginPath(); ctx.moveTo(-8, 4); ctx.quadraticCurveTo(-36, 30, -46, 88); ctx.lineTo(46, 88); ctx.quadraticCurveTo(36, 30, 8, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e8a419'; ctx.beginPath(); ctx.arc(0, 94, 11, 0, 6.3); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  }
  var BULUT = [[-40, 4, 28], [-16, -14, 34], [18, -16, 34], [42, 2, 28], [-18, 14, 27], [18, 14, 27], [0, 0, 32]];
  // (cx,cy) bulutun merkezi, s ölçek; (tx,ty) hedefe doğru küçülen iki baloncuk
  function balonCiz(ctx, cx, cy, s, tx, ty, tip, t, alfa) {
    if (alfa <= 0.01 || s <= 0.02) return;
    var i, c, ux = tx - cx, uy = ty - cy, D = Math.sqrt(ux * ux + uy * uy) || 1;
    ux /= D; uy /= D;
    var rx = 70 * s, ry = 48 * s, edge = 1 / Math.sqrt((ux / rx) * (ux / rx) + (uy / ry) * (uy / ry)), L = Math.max(D - edge, 30);
    ctx.save(); ctx.globalAlpha = alfa; ctx.lineJoin = 'round';
    ctx.fillStyle = 'rgba(40,70,110,0.10)'; ctx.beginPath(); ctx.ellipse(cx, cy + 58 * s, 52 * s, 7 * s, 0, 0, 6.3); ctx.fill();
    var tails = [[0.28, 9.5 * s + 1], [0.62, 5.5 * s + 1]];
    for (i = 0; i < 2; i++) {
      var px = cx + ux * (edge + L * tails[i][0]), py = cy + uy * (edge + L * tails[i][0]);
      ctx.fillStyle = '#fff'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 3.2 * Math.max(0.7, s);
      ctx.beginPath(); ctx.arc(px, py, tails[i][1], 0, 6.3); ctx.fill(); ctx.stroke();
    }
    ctx.translate(cx, cy + Math.sin(t * 2.5) * 3 * s); ctx.scale(s, s);
    ctx.strokeStyle = KONTUR; ctx.lineWidth = 8;
    for (i = 0; i < BULUT.length; i++) { c = BULUT[i]; ctx.beginPath(); ctx.arc(c[0], c[1], c[2], 0, 6.3); ctx.stroke(); }
    ctx.fillStyle = '#fff';
    for (i = 0; i < BULUT.length; i++) { c = BULUT[i]; ctx.beginPath(); ctx.arc(c[0], c[1], c[2], 0, 6.3); ctx.fill(); }
    ctx.fillStyle = 'rgba(150,190,230,0.22)'; ctx.beginPath(); ctx.ellipse(0, 33, 40, 7, 0, 0, 6.3); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.ellipse(-30, -22, 12, 5, -0.6, 0, 6.3); ctx.fill();
    balonIcerik(ctx, tip, t);
    ctx.restore();
  }
  function kolayGeri(x) { var u = x - 1; return 1 + 2.7 * u * u * u + 1.7 * u * u; }
  function yumusak(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  // hedefin konumu/ölçeği: büyük (4 sn) → minik simge
  function balonDurum(h) {
    var bt = h.bt, k, pop = 1;
    if (!h.re) {
      if (bt < 0.5) { k = 0; pop = Math.max(0.001, kolayGeri(bt / 0.5)); }
      else if (bt < 4) k = 0;
      else if (bt < 4.7) k = yumusak((bt - 4) / 0.7);
      else k = 1;
    } else {
      if (bt < 0.5) k = 1 - yumusak(bt / 0.5);
      else if (bt < 4) k = 0;
      else if (bt < 4.7) k = yumusak((bt - 4) / 0.7);
      else k = 1;
    }
    return { k: k, pop: pop, x: h.bx + (h.mx - h.bx) * k, y: h.by + (h.my - h.by) * k, s: (h.bs + (h.ms - h.bs) * k) * pop };
  }
  function hedefListe(d, n) {
    var tr = d.tracks[0], L = tikListe(d, n);
    function mk(id, tip, tx, ty, bx, by, bs) {
      var e = null, i; for (i = 0; i < L.length; i++) if (L[i].id === id) e = L[i];
      return { id: id, tip: tip, tx: tx, ty: ty, bx: bx, by: by, bs: bs, mx: tx + (id === 'kar2' ? 110 : -95), my: ty - (id === 'kar2' ? 5 : 25), ms: (n === 4 ? 0.8 : 0.85), gx: e ? e.x : tx, gy: e ? e.y : ty + 90, gr: (e ? e.r : 100) * 1.15, bt: 0, re: false, kt: 0 };
    }
    var y, m;
    if (n === 1) { y = yAt(tr, PX1) - 205; return [mk('pen', 'ayi', PX1, y, PX1 - 40, y - 150, 1.9)]; }
    if (n === 2) { m = (SEVIYE[2].kutu.x0 + SEVIYE[2].kutu.x1) / 2; y = yAt(tr, m) - 294; return [mk('ev', 'ayiEv', m, y, m - 30, y - 150, 1.9)]; }
    if (n === 3) { y = yAt(tr, 1350) - 195; return [mk('bay', 'ayiBayrak', 1385, y, 1365, y - 150, 1.9)]; }
    if (n === 4) return [mk('pen', 'balik', PX4, yAt(tr, PX4) - 205, PX4 - 60, 80 + DY, 1.5), mk('kar2', 'havuc', KX4, yAt(d.tracks[1], KX4) - 170, KX4 + 110, 440 + DY, 1.5)];
    if (n === 5) { y = yAt(tr, 1450) - 282; return [mk('zil', 'ayiZil', 1450, y, 1420, y - 150, 1.9)]; }
    return [];
  }
  function hedefIlerle(d, O, dt) {
    var n = O.adaNo;
    (d.hd || []).forEach(function (h, i) {
      h.bt += Math.min(dt, 0.1);
      var w = (n === 4) ? (d.sleds[i] && d.sleds[i].ok) : d.sev;
      h.kt = w ? h.kt + Math.min(dt, 0.1) : 0;
    });
  }
  function hedefParla(d, ctx) {
    var t = d.t;
    (d.hd || []).forEach(function (h) {
      if (h.kt === 0 && h.bt < 2.6) {
        var a = 0.55 * Math.sin(Math.PI * h.bt / 2.6), r = h.gr * (0.9 + 0.12 * Math.sin(Math.PI * h.bt / 2.6));
        var g = ctx.createRadialGradient(h.gx, h.gy, r * 0.15, h.gx, h.gy, r);
        g.addColorStop(0, 'rgba(255,236,130,' + a + ')'); g.addColorStop(1, 'rgba(255,236,130,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(h.gx, h.gy, r, 0, 6.3); ctx.fill();
      }
    });
  }
  function hedefBalonlar(d, ctx) {
    var t = d.t;
    (d.hd || []).forEach(function (h) {
      var b = balonDurum(h);
      if (h.kt > 0) {
        var u = h.kt, a = Math.max(0, 1 - u * 4);
        balonCiz(ctx, b.x, b.y, b.s, h.tx, h.ty, h.tip, t, a);
        var f = yumusak(u / 1.0), hx = b.x + (h.tx - b.x) * f, hy = b.y + (h.ty - 30 - b.y) * f + Math.sin(t * 4) * 4;
        kalpCiz(ctx, hx, hy, 1.5 * Math.max(0.001, kolayGeri(Math.min(1, u / 0.45))), t);
      } else balonCiz(ctx, b.x, b.y, b.s, h.tx, h.ty, h.tip, t, 1);
    });
  }
  function minikTikla(d, O, x, y) {
    var i, h, b, dd;
    for (i = 0; i < (d.hd || []).length; i++) {
      h = d.hd[i]; if (h.kt > 0 || h.bt < 4.5) continue;
      dd = Math.sqrt((x - h.mx) * (x - h.mx) + (y - h.my) * (y - h.my));
      if (dd < 100) { h.bt = 0; h.re = true; d.tp[h.id] = d.t; ses(O, 'tik', 0.5); return true; }
    }
    return false;
  }
  function kartepeCiz(ctx, tr) {
    var cx = 780, by = yAt(tr, 780) - 20;
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = KONTUR;
    ctx.fillStyle = '#f3f9ff';
    ctx.beginPath(); ctx.moveTo(cx - 230, by + 40); ctx.bezierCurveTo(cx - 160, by - 220, cx + 150, by - 220, cx + 230, by + 40); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(150,190,230,0.35)'; ctx.beginPath(); ctx.moveTo(cx + 40, by - 150); ctx.bezierCurveTo(cx + 130, by - 120, cx + 190, by - 40, cx + 215, by + 30); ctx.lineTo(cx + 120, by + 30); ctx.bezierCurveTo(cx + 110, by - 50, cx + 80, by - 110, cx + 40, by - 150); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.ellipse(cx - 70, by - 130, 48, 13, -0.45, 0, 6.3); ctx.fill();
    cam(ctx, cx - 55, by - 128, 0.62); cam(ctx, cx + 70, by - 112, 0.5);
    ctx.restore();
  }
  // 18. bölümde tepsi yok: sahnenin altındaki boş karı çamlar ve kar yığınlarıyla doldur (sahne koordinatı, y > 1000)
  function onOrman(ctx) {
    var r = MF.rnd(1807), i;
    ctx.save(); ctx.lineJoin = 'round';
    for (i = 0; i < 9; i++) {
      var mx = -60 + i * 215 + r() * 60, my = 1060 + r() * 40, mw = 90 + r() * 60;
      ctx.fillStyle = '#eef7fe'; ctx.beginPath(); ctx.ellipse(mx, my, mw, mw * 0.28, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(120,160,205,0.55)'; ctx.stroke();
    }
    [[40, 1230, 0.95], [330, 1300, 1.15], [640, 1215, 0.85], [980, 1310, 1.2], [1280, 1235, 0.95], [1560, 1305, 1.1], [1840, 1240, 0.9], [-240, 1290, 1.05]].forEach(function (q) { cam(ctx, q[0], q[1], q[2]); });
    ctx.restore();
  }
  function bayrakCiz(ctx, x, y, t) {
    ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round';
    ctx.strokeStyle = KONTUR; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -170); ctx.stroke();
    ctx.strokeStyle = '#e8e0d0'; ctx.lineWidth = 4.5; ctx.stroke();
    var w = Math.sin(t * 3) * 6;
    ctx.fillStyle = '#ff8a7a'; ctx.lineWidth = 4; ctx.strokeStyle = KONTUR;
    ctx.beginPath(); ctx.moveTo(3, -166); ctx.quadraticCurveTo(40, -178 + w, 78, -160); ctx.quadraticCurveTo(44, -146 - w, 78, -130); ctx.quadraticCurveTo(40, -144 + w, 3, -124); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(0, -176, 9, 0, 6.3); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function konuCiz(ctx, x, y) {
    ctx.save(); ctx.translate(x, y); ctx.scale(1.5, 1.5); ctx.lineJoin = 'round'; ctx.lineWidth = 3.5; ctx.strokeStyle = KONTUR;
    ctx.fillStyle = '#ff8a1f'; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-7, -34); ctx.lineTo(7, -34); ctx.lineTo(14, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.fillRect(-10, -22, 20, 7); ctx.restore();
  }
  function cam(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
    ctx.fillStyle = '#b9a6ff'; ctx.fillRect(-7, -22, 14, 24);
    for (var k = 0; k < 3; k++) {
      var yy = -22 - k * 38, w = 54 - k * 12;
      ctx.fillStyle = k % 2 ? '#4fc08e' : '#6fd6a8'; ctx.beginPath(); ctx.moveTo(-w, yy); ctx.lineTo(0, yy - 62); ctx.lineTo(w, yy); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-w * 0.55, yy - 26); ctx.lineTo(0, yy - 62); ctx.lineTo(w * 0.55, yy - 26); ctx.quadraticCurveTo(w * 0.25, yy - 36, 0, yy - 28); ctx.quadraticCurveTo(-w * 0.25, yy - 38, -w * 0.55, yy - 26); ctx.fill();
    }
    ctx.restore();
  }

  /* ------------------------------------------------------------ arka plan */
  var arkaOnb = { c: null, k: '', kx: 0, ky: 0 };
  function arkaCiz(ctx, W, H, K, t) {
    var key = W + 'x' + H + ':' + Math.round(K.ox) + ':' + K.s.toFixed(3);
    if (arkaOnb.k !== key) {
      var c = document.createElement('canvas'); c.width = W; c.height = H; var g = c.getContext('2d');
      arkaBoya(g, W, H, K); arkaOnb.c = c; arkaOnb.k = key;
    }
    ctx.drawImage(arkaOnb.c, 0, 0);
    var rr = MF.rnd(4417), i;
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (i = 0; i < 38; i++) {
      var x0 = rr() * W, y0 = rr() * H, sp = 14 + rr() * 18, r = 1.6 + rr() * 2.2, ph = rr() * 6.3;
      var x = (x0 + Math.sin(t * 0.5 + ph) * 14 + W) % W, y = (y0 + t * sp) % H;
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.3); ctx.fill();
    }
    var lx = arkaOnb.kx, ly = arkaOnb.ky;
    if (lx) for (i = 0; i < 4; i++) {
      var u = ((t * 0.18 + i * 0.25) % 1), a = (1 - u) * 0.55;
      ctx.fillStyle = 'rgba(255,255,255,' + a.toFixed(3) + ')'; ctx.beginPath(); ctx.arc(lx + u * 22 + Math.sin(u * 5 + i) * 4, ly - u * 70, 6 + u * 12, 0, 6.3); ctx.fill();
    }
  }
  function arkaBoya(g, W, H, K) {
    var i;
    var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#9fd8f6'); gr.addColorStop(0.55, '#d5efff'); gr.addColorStop(1, '#f2fbff');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,248,214,0.35)'; g.beginPath(); g.arc(W * 0.82, H * 0.14, Math.min(W, H) * 0.1, 0, 6.3); g.fill();
    g.fillStyle = 'rgba(255,248,214,0.9)'; g.beginPath(); g.arc(W * 0.82, H * 0.14, Math.min(W, H) * 0.06, 0, 6.3); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.8)';
    [[0.2, 0.1, 1], [0.55, 0.06, 0.8], [0.4, 0.2, 0.6]].forEach(function (b) {
      var x = b[0] * W, y = b[1] * H, s = b[2] * H * 0.05;
      g.beginPath(); g.arc(x, y, s, 0, 6.3); g.arc(x + s * 1.2, y + s * 0.2, s * 0.8, 0, 6.3); g.arc(x - s * 1.2, y + s * 0.3, s * 0.7, 0, 6.3); g.fill();
    });
    function tepe(taban, yuk, genis, renk, kar, tohum) {
      var r2 = MF.rnd(tohum), x = -genis * 0.3;
      while (x < W + genis) {
        var w = genis * (0.8 + r2() * 0.6), h = yuk * (0.6 + r2() * 0.5), cx = x + w / 2, ty = taban - h;
        g.fillStyle = renk; g.beginPath(); g.moveTo(x, taban + 4); g.lineTo(cx, ty); g.lineTo(x + w, taban + 4); g.closePath(); g.fill();
        g.fillStyle = kar; g.beginPath(); g.moveTo(cx, ty); g.lineTo(cx - w * 0.16, ty + h * 0.26); g.lineTo(cx - w * 0.07, ty + h * 0.2); g.lineTo(cx, ty + h * 0.32); g.lineTo(cx + w * 0.08, ty + h * 0.2); g.lineTo(cx + w * 0.17, ty + h * 0.27); g.closePath(); g.fill();
        x += w * 0.62;
      }
    }
    tepe(H * 0.55, H * 0.3, W * 0.22, '#b9c9ec', '#ffffff', 11);
    tepe(H * 0.62, H * 0.24, W * 0.2, '#93acd8', '#f4f9ff', 23);
    function yamac(y0, renk, a, f) {
      g.fillStyle = renk; g.beginPath(); g.moveTo(0, H);
      for (var x = 0; x <= W; x += 20) g.lineTo(x, y0 + Math.sin(x / W * f + a) * H * 0.03);
      g.lineTo(W, H); g.closePath(); g.fill();
    }
    yamac(H * 0.68, '#e9f4fb', 1, 5);
    var r3 = MF.rnd(5);
    var solW = K.ox, sagX = K.ox + 1600 * K.s, sagW = W - sagX;
    var ky = H * 0.74, ew = Math.max(70, Math.min(solW * 0.8, H * 0.2)), evx = Math.max(ew * 0.6 + 6, solW * 0.5);
    var dik = solW < 60;   // dikey ekranda yan şerit yok: ev Feza'nın arkasında kalıyordu → çizme
    // arka sıra: küçük çamlar, eşit aralıklı (üst üste yığılmaz); kulübenin yeri boş
    var adim = W / 15;
    for (i = 0; i < 16; i++) { var px = i * adim + r3() * adim * 0.4, py = H * (0.665 + r3() * 0.012); if (!dik && Math.abs(px - evx) < ew * 1.15) continue; cam(g, px, py, H * (0.0009 + r3() * 0.0002)); }
    yamac(H * 0.76, '#f6fbff', 3, 4);
    // ön sıra: birkaç büyük çam, geniş aralıklı
    var adim2 = W / 4.4;
    for (i = 0; i < 5; i++) { var px2 = i * adim2 + adim2 * (0.1 + r3() * 0.3), py2 = H * (0.765 + r3() * 0.015); if ((!dik && Math.abs(px2 - evx) < ew * 1.5) || (px2 > K.ox + 600 * K.s && px2 < K.ox + 1500 * K.s)) continue; cam(g, px2, py2, H * (0.0011 + r3() * 0.0002)); }
    yamac(H * 0.86, '#ffffff', 0.5, 3);
    // alt kar: küçük kar yığınları, ayak izleri, kızak izi
    var r4 = MF.rnd(91), q;
    g.lineJoin = 'round';
    for (i = 0; i < 9; i++) {
      var mx = (i + 0.3 + r4() * 0.4) * W / 9, my = H * (0.9 + r4() * 0.07), mw = H * (0.05 + r4() * 0.04);
      g.fillStyle = '#eaf5fd'; g.beginPath(); g.ellipse(mx, my, mw, mw * 0.4, 0, Math.PI, 0); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(120,160,205,0.5)'; g.lineWidth = 2; g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.ellipse(mx - mw * 0.3, my - mw * 0.22, mw * 0.28, mw * 0.1, -0.3, 0, 6.3); g.fill();
    }
    g.strokeStyle = 'rgba(150,185,225,0.5)'; g.lineWidth = 3; g.lineCap = 'round';
    for (q = 0; q < 2; q++) { g.beginPath(); g.moveTo(W * 0.05, H * (0.935 + q * 0.012)); g.bezierCurveTo(W * 0.3, H * (0.905 + q * 0.012), W * 0.6, H * (0.965 + q * 0.012), W * 0.95, H * (0.92 + q * 0.012)); g.stroke(); }
    g.fillStyle = 'rgba(150,185,225,0.45)';
    for (i = 0; i < 14; i++) { var fx = W * (0.18 + i * 0.025), fy = H * (0.95 - Math.sin(i * 0.5) * 0.012) + (i % 2) * 9; g.beginPath(); g.ellipse(fx, fy, 5, 8, 0.3, 0, 6.3); g.fill(); }
    g.fillStyle = '#ff8a7a'; g.strokeStyle = KONTUR; g.lineWidth = 2.5;
    [[0.62, 0.93], [0.86, 0.95]].forEach(function (c) { var cx = W * c[0], cy = H * c[1]; for (var a = 0; a < 5; a++) { g.beginPath(); g.arc(cx + Math.cos(a * 1.257) * 7, cy + Math.sin(a * 1.257) * 7, 5, 0, 6.3); g.fill(); g.stroke(); } g.fillStyle = '#ffd45c'; g.beginPath(); g.arc(cx, cy, 4.5, 0, 6.3); g.fill(); g.fillStyle = '#ff8a7a'; });
    if (!dik) { cam(g, evx + ew * 1.0, ky - 6, H * 0.0012); evCiz(g, evx - 8, ky, ew); }
    arkaOnb.kx = dik ? 0 : evx - 8 + ew * 0.22; arkaOnb.ky = ky - ew * 1.0;
    var ks = Math.max(0.5, Math.min(sagW / 200, H / 640));
    if (!dik) {   // dikeyde sağ şerit yok: yarım kesik kardan adam çizme
      cam(g, Math.min(W - 18, sagX + sagW * 0.5 + 90 * ks), H * 0.74 + 4, H * 0.0014);
      kardanAdamCiz(g, Math.min(sagX + sagW * 0.5 - 6 * ks, W - 84 * ks), H * 0.74, 0, false, ks);
    }
  }

  /* ------------------------------------------------------------ bölüm tanımları */
  var HY_MIN = 150, HY_MAX = 640, HX = 345;
  // Sahne dengesi: bütün yol/hedef takımı aşağı kaydırılır (üst yarıya sıkışmasın); fizik ve çizim aynı DY'yi kullanır
  var DYL = { 1: 100, 2: 90, 3: 100, 4: 55, 5: 80 }, DY = 0;
  var PX1 = 1485, PX4 = 1465, KX4 = 1240;      // penguen / kardan adam yerleri (kızak önlerinde durur, üst üste binmez)
  function lv3Pts(hy) { return [[HX, hy], [560, 704], [770, 724], [1190, 580], [1520, 580]]; }

  var SEVIYE = {
    1: {
      tepsi: function () { return [{ tip: 'buz', adet: 1, ikon: tepsiIkon(1) }, { tip: 'kum', adet: 1, ikon: tepsiIkon(2) }]; },
      yollar: function () { return [{ pts: [[90, 300], [560, 530], [700, 574], [1540, 574]], zonlar: [{ x0: 0, x1: 2000, slot: false, mat: 1 }, { x0: 790, x1: 1315, slot: true, bos: 0 }], wallX: 1315, sled: { x: 190, yuk: 'ayi' } }]; },
      hedef: { x: 1265 }
    },
    2: {
      tepsi: function () { return [{ tip: 'kum', adet: 1, ikon: tepsiIkon(2) }, { tip: 'hali', adet: 1, ikon: tepsiIkon(3) }]; },
      yollar: function () {
        return [{ pts: [[90, 270], [560, 520], [700, 590], [1540, 590]], zonlar: [
          { x0: 0, x1: 2000, slot: false, mat: 1 },
          { x0: 760, x1: 920, slot: true, bos: 1 }, { x0: 1000, x1: 1160, slot: true, bos: 1 },
          { x0: 1240, x1: 1400, slot: true, bos: 1 }], wallX: 1520, sled: { x: 190, yuk: 'ayi' } }];
      },
      kutu: { x0: 1000, x1: 1220 }
    },
    3: {
      tepsi: function () { return []; },
      yollar: function (d) { return [{ pts: lv3Pts(d.hy), zonlar: [{ x0: 0, x1: 2000, slot: false, mat: 1 }], wallX: 1520, sled: { x: 392, yuk: 'ayi' } }]; },
      hedef: { x: 1320 }
    },
    4: {
      tepsi: function () { return [{ tip: 'buz', adet: 1, ikon: tepsiIkon(1) }, { tip: 'kum', adet: 1, ikon: tepsiIkon(2) }]; },
      yollar: function () {
        return [
          { pts: [[90, 130], [380, 280], [480, 318], [1540, 318]], zonlar: [{ x0: 0, x1: 2000, slot: false, mat: 1 }, { x0: 560, x1: 1200, slot: true, bos: 0 }], wallX: 1295, sled: { x: 180, yuk: 'balik' } },
          { pts: [[470, 540], [660, 680], [740, 740], [1540, 740]], zonlar: [{ x0: 0, x1: 2000, slot: false, mat: 1 }, { x0: 880, x1: 1440, slot: true, bos: 0 }], wallX: 1520, sled: { x: 540, yuk: 'havuc' } }];
      },
      alan: [{ x0: 1100, x1: 1280 }, { x0: 850, x1: 1010 }]
    },
    5: {
      tepsi: function () { return [{ tip: 'buz', adet: 2, ikon: tepsiIkon(1) }, { tip: 'kum', adet: 1, ikon: tepsiIkon(2) }]; },
      yollar: function () {
        return [{ pts: [[90, 170], [420, 410], [520, 410], [740, 410], [980, 290], [1060, 290], [1320, 640], [1540, 640]], zonlar: [
          { x0: 0, x1: 2000, slot: false, mat: 1 },
          { x0: 190, x1: 400, slot: true, bos: 0 }, { x0: 430, x1: 730, slot: true, bos: 0 }], wallX: 1520, sled: { x: 150, yuk: 'ayi' } }];
      },
      hedef: { x: 1440 }
    }
  };

  /* ------------------------------------------------------------ ana mantık */
  function kizakKur(O, tr, sd) {
    var x = sd.x, y = yAt(tr, x) - R - 1;
    var b = M.Bodies.circle(x, y, R, { friction: 0, frictionStatic: 0, restitution: 0, frictionAir: 0, density: 0.003, label: 'kizak', collisionFilter: { group: -1 } });
    M.Body.setInertia(b, Infinity);
    O.ekle(b);
    return { b: b, tr: tr, x0: x, y0: y, yuk: sd.yuk, ang: angAt(tr, x), ok: false, durdu: false, durT: 0, dis: false };
  }
  function yolKurHepsi(d, O) {
    var cfg = SEVIYE[O.adaNo], yl = cfg.yollar(d);
    d.tracks = yl.map(function (y) {
      var zonlar = y.zonlar.map(function (z) { return { x0: z.x0, x1: z.x1, slot: z.slot, bos: z.bos, mat: z.mat, tip: null }; });
      var tr = yolKur(O, y.pts.map(function (q) { return [q[0], q[1] + DY]; }), zonlar, y.wallX); tr.sledTan = y.sled; return tr;
    });
  }
  function slotListe(d) { var l = []; d.tracks.forEach(function (tr) { tr.zonlar.forEach(function (z) { if (z.slot) l.push({ tr: tr, z: z }); }); }); return l; }
  function slotMerkez(s) { var x = (s.z.x0 + s.z.x1) / 2; return { x: x, y: yAt(s.tr, x) }; }
  function hazirGuncelle(d, O) {
    var any = false; slotListe(d).forEach(function (s) { if (s.z.tip != null) any = true; });
    try { O.calistirHazir(O.adaNo === 3 ? d.hyOynadi : any); } catch (e) {}
  }
  function tipMat(tip) { return tip === 'buz' ? 1 : tip === 'kum' ? 2 : tip === 'hali' ? 3 : 0; }
  function matTip(m) { return m === 1 ? 'buz' : m === 2 ? 'kum' : 'hali'; }

  function yerlestir(d, O, s, tip) {
    if (s.z.tip != null) { try { O.tepsiArtir(matTip(s.z.tip)); } catch (e) {} }
    s.z.tip = tipMat(tip);
    surtunmeGuncelle(s.tr);
    var c = slotMerkez(s); ef(O, 'toz', c.x, c.y, {}); ses(O, 'yapis', 0.7);
    hazirGuncelle(d, O);
  }
  function enYakinSlot(d, x, y) {
    var en = null, ed = 1e9;
    slotListe(d).forEach(function (s) {
      var c = slotMerkez(s), cx = Math.max(s.z.x0, Math.min(s.z.x1, x));
      var dx = Math.abs(x - cx), dy = Math.abs(y - c.y + 30);
      if (dx < 110 && dy < 190 && dx + dy * 0.6 < ed) { ed = dx + dy * 0.6; en = s; }
    });
    return en;
  }
  function ipucuVer(d, O) {
    try {
      var esik = (O.bolum && O.bolum.ipucuSonra) || 2;
      if (O.deneme >= esik || (O.bolum && O.bolum.yerGoster && O.deneme >= 1)) {
        var n = O.adaNo;
        if (n === 3) { O.ipucu(HX - 40, d.hy - 30 + DY, 90); O.gosterEl(HX - 40, d.hy + 140 + DY, HX - 40, 190 + DY); return; }
        var sl = slotListe(d), s = n === 2 ? sl[1] : sl[0];
        if (s) { var c = slotMerkez(s); O.ipucu(c.x, c.y - 10, 120); O.gosterEl(c.x, 900, c.x, c.y - 10); }
      }
    } catch (e) { hata('ipucu', e); }
  }
  // ---- boşta gösteren el: ilk bölümde 3 sn'de (sürükle, sonra Çalıştır'a dokun), 17-20'de 8 sn boşta kalınca ----
  var ELTIP = { 1: 'buz', 2: 'kum', 4: 'buz', 5: 'buz' };
  function elDurdur(d, O) { try { if (d.hn && d.hn.ph) { O.gosterEl(null); O.ipucuSil(); } } catch (e) {} if (d.hn) { d.hn.ph = 0; d.hn.idle = 0; } }
  function elBaslat(d, O) {
    var hn = d.hn || (d.hn = { ph: 0, idle: 0, ilk: false, plan: [], i: 0, pt: 0 }), n = O.adaNo, A = global.ARAYUZ, sl = slotListe(d), s = n === 2 ? sl[1] : sl[0];
    hn.plan = [];
    if (n === 3) { hn.plan.push({ s: 3.6, a: [HX - 40, d.hy + 140 + DY, HX - 40, 190 + DY] }); }
    else {
      var bos = s && s.z.tip == null, tp = null;
      try { tp = A && A.tepsiNoktasi && A.tepsiNoktasi(ELTIP[n]); tp = tp && O.ekranSahne(tp.x, tp.y); } catch (e) { tp = null; }
      if (bos && tp) { var c = slotMerkez(s); hn.plan.push({ s: 3.6, a: [tp.x, tp.y, c.x, c.y - 10] }); }
      var cn = null; try { cn = A && A.calistirNoktasi && A.calistirNoktasi(); cn = cn && O.ekranSahne(cn.x, cn.y); } catch (e) { cn = null; }
      if (cn && (!bos || n === 1 || true)) hn.plan.push({ s: 3.6, a: [cn.x - 70, cn.y + 190, cn.x - 8, cn.y + 62], ip: [cn.x, cn.y, 95] });
    }
    hn.i = 0; hn.pt = 0; hn.ph = hn.plan.length ? 1 : 0;
    if (hn.ph) { O.gosterEl.apply(O, hn.plan[0].a); if (hn.plan[0].ip) O.ipucu.apply(O, hn.plan[0].ip); }
  }
  function elGuncelle(d, dt, O) {
    var hn = d.hn || (d.hn = { ph: 0, idle: 0, ilk: true, plan: [], i: 0, pt: 0 });
    if (d.faz !== 'kur') { hn.ph = 0; hn.idle = 0; return; }
    if (d.el) { if (hn.ph) elDurdur(d, O); hn.idle = 0; return; }
    if (hn.ph === 0) {
      hn.idle += dt;
      var esik = O.adaNo === 1 ? (hn.ilk ? 3 : 5) : 8;
      if (hn.idle >= esik) { hn.ilk = false; elBaslat(d, O); }
    } else {
      hn.pt += dt;
      if (hn.pt >= hn.plan[hn.i].s) {
        hn.i++; hn.pt = 0;
        if (hn.i >= hn.plan.length) { O.gosterEl(null); O.ipucuSil(); hn.ph = 0; hn.idle = 0; }
        else { O.gosterEl.apply(O, hn.plan[hn.i].a); if (hn.plan[hn.i].ip) O.ipucu.apply(O, hn.plan[hn.i].ip); }
      }
    }
  }
  function sledSifirla(d) {
    d.sleds.forEach(function (s) {
      M.Body.setPosition(s.b, { x: s.x0, y: s.y0 }); M.Body.setVelocity(s.b, { x: 0, y: 0 }); M.Body.setAngle(s.b, 0); M.Body.setAngularVelocity(s.b, 0);
      s.ok = false; s.durdu = false; s.durT = 0; s.kx = undefined; s.dis = false; s.ang = angAt(s.tr, s.x0);
    });
  }
  function kazanOlay(d, O) {
    d.faz = 'kazandi'; d.kazT = 0; d.sev = true;
    d.sleds.forEach(function (s) { ef(O, 'yildiz', s.b.position.x, s.b.position.y - 40, {}); });
    var h = SEVIYE[O.adaNo].hedef; if (h) ef(O, 'konfeti', h.x, 360 + DY, {});
    var hp = { 1: [PX1, 0], 4: [PX4, 0] }[O.adaNo];
    if (hp) { var yy = yAt(d.tracks[hp[1]], hp[0]); ef(O, 'kalp', hp[0], yy - 150, {}); ef(O, 'kalp', hp[0] + 40, yy - 120, {}); ef(O, 'dag', hp[0], yy - 40, {}); }
    if (O.adaNo === 2) { var k2 = SEVIYE[2].kutu, m2 = (k2.x0 + k2.x1) / 2; ef(O, 'kalp', m2, yAt(d.tracks[0], m2) - 190, {}); ef(O, 'dag', m2 + 70, yAt(d.tracks[0], m2) - 230, {}); }
    if (O.adaNo === 3) { var yb = yAt(d.tracks[0], 1450); ef(O, 'kalp', 1450, yb - 150, {}); ef(O, 'dag', 1350, yb - 180, {}); }
    if (O.adaNo === 5) { var yz = yAt(d.tracks[0], 1450); ef(O, 'yildiz', 1450, yz - 100, {}); ef(O, 'pirilti', 1450, yz - 160, {}); ef(O, 'kalp', 1450, yz - 220, {}); ses(O, 'can', 0.7); }
    try { O.feza('sevin'); } catch (e) {}
    ses(O, 'zil', 0.8);
    if (hp) ses(O, 'pengu', 0.6);
  }
  function tepeAyarla(d, O, hy) {
    d.hy = hy; d.hyOynadi = true; yolSil(O, d.tracks[0]); yolKurHepsi(d, O);
    var s = d.sleds[0]; s.tr = d.tracks[0]; s.y0 = yAt(s.tr, s.x0) - R - 1; M.Body.setPosition(s.b, { x: s.x0, y: s.y0 });
    hazirGuncelle(d, O);
  }

  var ADA = {
    id: 'kaydirak', sira: 4, ad: 'Kaydırak Dağı', renk: '#5aa9e6',
    ikon: function (ctx, r) {
      ctx.save(); ctx.lineJoin = 'round';
      var g = ctx.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#bfe6ff'); g.addColorStop(1, '#eaf7ff');
      ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.3); ctx.fillStyle = g; ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r - 1, 0, 6.3); ctx.clip();
      ctx.fillStyle = '#9db4dc'; ctx.beginPath(); ctx.moveTo(-r, r * 0.3); ctx.lineTo(-r * 0.25, -r * 0.65); ctx.lineTo(r * 0.5, r * 0.3); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-r * 0.25, -r * 0.65); ctx.lineTo(-r * 0.45, -r * 0.3); ctx.lineTo(-r * 0.25, -r * 0.38); ctx.lineTo(-r * 0.05, -r * 0.3); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-r, r * 0.1); ctx.quadraticCurveTo(0, r * 0.35, r, r * 0.9); ctx.lineTo(-r, r * 1.1); ctx.fill();
      cam(ctx, r * 0.55, r * 0.35, r * 0.0075);
      ctx.translate(-r * 0.15, r * 0.3); ctx.rotate(0.3); ctx.fillStyle = '#ff8a7a'; ctx.strokeStyle = KONTUR; ctx.lineWidth = r * 0.04; yuvarla(ctx, -r * 0.3, -r * 0.08, r * 0.6, r * 0.14, r * 0.05); ctx.fill(); ctx.stroke();
      ctx.restore(); ctx.restore();
    },
    arkaPlan: function (ctx, W, H, K, t) { try { arkaCiz(ctx, W, H, K, t); } catch (e) { hata('arkaPlan', e); } },
    bolumler: [
      { adNo: 1, ad: 'Buz mu kum mu?', sesler: { giris: 'kaydirak1_giris', ogret: 'kaydirak1_ogret', ipucu: 'kaydirak1_ipucu', bitis: 'kaydirak1_bitis' }, yerGoster: true, ipucuSonra: 1, dikeyOdak: { x0: 0, x1: 1700 } },
      { adNo: 2, ad: 'Evin önünde dur', sesler: { giris: 'kaydirak2_giris', ogret: 'kaydirak2_ogret', ipucu: 'kaydirak2_ipucu', bitis: 'kaydirak2_bitis' }, yerGoster: true, ipucuSonra: 1, dikeyOdak: { x0: 0, x1: 1700 } },
      { adNo: 3, ad: 'Tepeyi aş', sesler: { giris: 'kaydirak3_giris', ogret: 'kaydirak3_ogret', ipucu: 'kaydirak3_ipucu', bitis: 'kaydirak3_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 0, x1: 1700 } },
      { adNo: 4, ad: 'İki yol', sesler: { giris: 'kaydirak4_giris', ogret: 'kaydirak4_ogret', ipucu: 'kaydirak4_ipucu', bitis: 'kaydirak4_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 0, x1: 1700 } },
      { adNo: 5, ad: 'Zili çal', sesler: { giris: 'kaydirak5_giris', ogret: 'kaydirak5_ogret', ipucu: 'kaydirak5_ipucu', bitis: 'kaydirak5_bitis' }, yerGoster: false, ipucuSonra: 2, dikeyOdak: { x0: 0, x1: 1700 } }
    ],

    baslat: function (adaNo, O) {
      DY = DYL[adaNo] || 0;
      var d = { tp: {}, faz: 'kur', t: 0, ct: 0, hy: 600, hyOynadi: false, el: null, tracks: [], sleds: [], kazT: 0, sev: false, kazVerildi: false, handle: false, handleDy: 0 };
      try {
        yolKurHepsi(d, O);
        d.sleds = d.tracks.map(function (tr) { return kizakKur(O, tr, tr.sledTan); });
        O.tepsi(SEVIYE[adaNo].tepsi());
        O.calistirVar(true); O.calistirHazir(false);
        d.hd = hedefListe(d, adaNo);
        d.hd.forEach(function (h) { d.tp[h.id] = 0.25; });
        ipucuVer(d, O);
      } catch (e) { hata('baslat', e); }
      return d;
    },

    guncelle: function (d, dt, O) {
      try {
        d.t += dt;
        var n = O.adaNo;
        try { elGuncelle(d, dt, O); } catch (e) { hata('el', e); }
        hedefIlerle(d, O, dt);
        if (d.faz === 'kur') {
          d.sleds.forEach(function (s) { M.Body.setPosition(s.b, { x: s.x0, y: s.y0 }); M.Body.setVelocity(s.b, { x: 0, y: 0 }); M.Body.setAngularVelocity(s.b, 0); s.ang = angAt(s.tr, s.x0); });
          return;
        }
        if (d.faz === 'kazandi') {
          d.kazT += dt;
          if (!d.kazVerildi && d.kazT > 0.9) { d.kazVerildi = true; O.kazandi(); }
          return;
        }
        if (d.faz !== 'calis') return;
        d.ct += dt;
        var gs = O.motor.gravity.y * O.motor.gravity.scale, aE = gs * KG * (1000 / 120) * (1000 / 60);
        d.sleds.forEach(function (s) {
          if (s.dis || s.durdu && false) return;
          M.Body.applyForce(s.b, s.b.position, { x: 0, y: -(1 - KG) * s.b.mass * gs });
          var pp = s.b.position, pt = ptAt(s.tr, pp.x), dist = (pp.x - pt.x) * pt.nx + (pp.y - pt.y) * pt.ny;
          if (dist < R + 4) {
            var an = angAt(s.tr, pp.x), cx = Math.cos(an), sy = Math.sin(an), vv = s.b.velocity;
            var vt = vv.x * cx + vv.y * sy, mu = MU[matAt(s.tr, pp.x)], dv = mu * aE * Math.abs(cx);
            var nv = Math.abs(vt) <= dv ? 0 : vt - (vt > 0 ? dv : -dv);
            M.Body.setVelocity(s.b, { x: vv.x + (nv - vt) * cx, y: vv.y + (nv - vt) * sy });
          }
        });
        d.sleds.forEach(function (s) {
          var p = s.b.position, v = s.b.velocity, sp = Math.sqrt(v.x * v.x + v.y * v.y);
          s.ang += (angAt(s.tr, p.x) - s.ang) * 0.18;
          if (p.x > 1700 || p.x < -100 || p.y > 1150) { s.dis = true; s.durdu = true; }
          else if (sp < 0.05 && d.ct > 1.2) { s.durT += dt; if (s.durT > 0.7) s.durdu = true; } else s.durT = 0;
          if (!s.durdu && d.ct > 1.2) {
            if (s.kx === undefined) { s.kx = p.x; s.ky = p.y; s.kt = d.ct; s.mx = p.x; s.mt = d.ct; }
            else if (d.ct - s.kt >= 2) { if (Math.abs(p.x - s.kx) + Math.abs(p.y - s.ky) < 8) s.durdu = true; s.kx = p.x; s.ky = p.y; s.kt = d.ct; }
            // çukurda ileri geri sallanıp ilerlemeyen kızak (1/3/5): yeni en uzak noktaya 3.5 sn varamadıysa "durdu" say
            if (p.x > s.mx + 15) { s.mx = p.x; s.mt = d.ct; }
            else if ((O.adaNo === 1 || O.adaNo === 3 || O.adaNo === 5) && d.ct - s.mt > 3) s.durdu = true;
          }
          if (d.ct > 14) s.durdu = true;   // hiçbir şey olmadan uzun sürerse Hoppala (ipucu açılsın)
        });
        var cfg = SEVIYE[n], sonuc = null, hepsiDurdu = d.sleds.every(function (s) { return s.durdu; });
        if (n === 1 || n === 3 || n === 5) {
          var hx = cfg.hedef.x;
          if (d.sleds.some(function (s) { return s.b.position.x >= hx && !s.dis; })) sonuc = 'k'; else if (hepsiDurdu) sonuc = 'b';
        } else if (n === 2) {
          if (hepsiDurdu) { var s0 = d.sleds[0], px = s0.b.position.x; sonuc = (!s0.dis && px >= cfg.kutu.x0 && px <= cfg.kutu.x1) ? 'k' : 'b'; }
        } else if (n === 4) {
          d.sleds.forEach(function (s, k) { var a = cfg.alan[k], px = s.b.position.x; s.ok = s.durdu && !s.dis && px >= a.x0 && px <= a.x1; });
          if (hepsiDurdu) sonuc = d.sleds.every(function (s) { return s.ok; }) ? 'k' : 'b';
        }
        if (sonuc === 'k') kazanOlay(d, O);
        else if (sonuc === 'b') { d.faz = 'hoppala'; O.hoppala(); }
      } catch (e) { hata('guncelle', e); }
    },

    ciz: function (d, ctx, O) {
      try {
        var t = d.t, n = O.adaNo, cfg = SEVIYE[n];
        if (n === 3) onOrman(ctx);   // tepsisiz bölüm: alt boşluğu kar tarlası/çamlar doldursun
        if (n === 4) kartepeCiz(ctx, d.tracks[1]);
        if (n === 4) d.tracks.forEach(function (tr) {
          ctx.lineJoin = 'round'; ctx.lineCap = 'round';
          bantYol(ctx, tr.sm, -34); ctx.strokeStyle = KONTUR; ctx.lineWidth = 92; ctx.stroke();
        });
        if (n === 4) d.tracks.forEach(function (tr) {
          bantYol(ctx, tr.sm, -34); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 85; ctx.stroke();
          bantYol(ctx, tr.sm, -58); ctx.strokeStyle = 'rgba(150,190,230,0.3)'; ctx.lineWidth = 12; ctx.stroke();
        });
        d.tracks.forEach(function (tr) {
          ctx.lineJoin = 'round'; ctx.lineCap = 'butt';
          if (n !== 4) { bantYol(ctx, tr.sm, -30); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 80; ctx.stroke(); }
          bantYol(ctx, tr.sm, -22); ctx.strokeStyle = KONTUR; ctx.lineWidth = 54; ctx.stroke();
          bantYol(ctx, tr.sm, -22); ctx.strokeStyle = '#eef8ff'; ctx.lineWidth = 48; ctx.stroke();
          bantYol(ctx, tr.sm, -38); ctx.strokeStyle = 'rgba(120,160,205,0.45)'; ctx.lineWidth = 10; ctx.stroke();
          var bas = tr.sm[0].x, son = tr.sm[tr.sm.length - 1].x;
          var taban = tr.zonlar.filter(function (z) { return !z.slot; });
          if (taban.length) taban.forEach(function (z) { seritCiz(ctx, tr, { x0: Math.max(z.x0, bas), x1: Math.min(z.x1, son), slot: false }, z.mat, t); });
          else seritCiz(ctx, tr, { x0: bas, x1: son, slot: false }, 0, t);
          tr.zonlar.filter(function (z) { return z.slot; }).forEach(function (z) { seritCiz(ctx, tr, z, zonMat(z), t); });
        });
        hedefParla(d, ctx);
        tavsanCiz(ctx, 870, 940, t, tz(d, 'tav'));
        kardanAdamCiz(ctx, 1400, 940, t, tz(d, 'kar') > 0, 0.7, tz(d, 'kar') * 1.3);
        var tut = d.el, enY = tut ? enYakinSlot(d, tut.x, tut.y) : null;
        if (d.faz === 'kur') slotListe(d).forEach(function (s) { if (s.z.tip == null || s === enY) bosYerCiz(ctx, s.tr, s.z, t, s === enY); });
        if (d.faz === 'kur' && !tut && n === 1 && slotListe(d)[0].z.tip == null) { var c1 = slotMerkez(slotListe(d)[0]); okCiz(ctx, c1.x, c1.y - 30, t); }
        if (n === 2 && d.faz === 'kur' && !tut && slotListe(d)[1].z.tip == null) { var c2 = slotMerkez(slotListe(d)[1]); okCiz(ctx, c2.x, c2.y - 30, t); }
        if (n === 1) {
          penguenCiz(ctx, PX1, yAt(d.tracks[0], PX1) - 4, t, d.sev, 1.45, tz(d, 'pen'));
        } else if (n === 2) {
          var tr2 = d.tracks[0], k = cfg.kutu, mid = (k.x0 + k.x1) / 2;
          evCiz(ctx, mid, yAt(tr2, mid) - 62 - tz(d, 'ev') * 0.5, k.x1 - k.x0);
          konuCiz(ctx, k.x0, yAt(tr2, k.x0) - 2); konuCiz(ctx, k.x1, yAt(tr2, k.x1) - 2);
          if (d.sev) kardanAdamCiz(ctx, mid + 150, yAt(tr2, mid + 150) - 5, t, true, 0.55);
        } else if (n === 3) {
          var tr3 = d.tracks[0];
          bayrakCiz(ctx, 1350, yAt(tr3, 1350) - 4, t + tz(d, 'bay') * 0.3 + (d.sev ? t * 2 : 0));
          if (d.sev) kardanAdamCiz(ctx, 1450, yAt(tr3, 1450) - 4, t, true, 0.7);
          var hy = d.hy + DY;
          ctx.save();
          ctx.fillStyle = '#e9f3fb'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 5; ctx.lineJoin = 'round';
          ctx.beginPath(); ctx.moveTo(HX - 90, hy + 260); ctx.quadraticCurveTo(HX - 30, hy + 10, HX, hy + 6); ctx.quadraticCurveTo(HX + 40, hy + 20, HX + 85, hy + 150); ctx.lineTo(HX + 85, hy + 260); ctx.closePath(); ctx.fill(); ctx.stroke();
          var mcx = HX - 14, mcy = hy + 118;   // tutamak tepenin gövdesinde (kızağın altında kalmasın)
          ctx.fillStyle = '#ffcf3f'; ctx.beginPath(); ctx.arc(mcx, mcy, 34, 0, 6.3); ctx.fill(); ctx.stroke();
          ctx.fillStyle = KONTUR;
          ctx.beginPath(); ctx.moveTo(mcx, mcy - 26); ctx.lineTo(mcx + 14, mcy - 8); ctx.lineTo(mcx - 14, mcy - 8); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.moveTo(mcx, mcy + 26); ctx.lineTo(mcx + 14, mcy + 8); ctx.lineTo(mcx - 14, mcy + 8); ctx.closePath(); ctx.fill();
          ctx.restore();
          if (!d.hyOynadi && d.faz === 'kur') { var b = Math.sin(t * 3.5) * 8; ctx.save(); ctx.translate(150, 262); ctx.fillStyle = '#ffb02e'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(HX - 50, hy - 140 + b); ctx.lineTo(HX - 28, hy - 106 + b); ctx.lineTo(HX - 40, hy - 106 + b); ctx.lineTo(HX - 40, hy - 84 + b); ctx.lineTo(HX - 60, hy - 84 + b); ctx.lineTo(HX - 60, hy - 106 + b); ctx.lineTo(HX - 72, hy - 106 + b); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
        } else if (n === 4) {
          var ta = d.tracks[0], tb = d.tracks[1], A = cfg.alan;
          penguenCiz(ctx, PX4, yAt(ta, PX4) - 4, t, d.sleds[0].ok, 1.5, tz(d, 'pen'));
          kardanAdamCiz(ctx, KX4, yAt(tb, KX4) - 4, t, d.sleds[1].ok, 0.98, tz(d, 'kar2'));
          konuCiz(ctx, A[1].x0, yAt(tb, A[1].x0) - 2); konuCiz(ctx, A[1].x1, yAt(tb, A[1].x1) - 2);
          konuCiz(ctx, A[0].x0, yAt(ta, A[0].x0) - 2); konuCiz(ctx, A[0].x1, yAt(ta, A[0].x1) - 2);
        } else if (n === 5) {
          zilCiz(ctx, 1450, yAt(d.tracks[0], 1450) - 4, t, d.sev || tz(d, 'zil') > 0);
        }
        d.sleds.forEach(function (s) { kizakCiz(ctx, s.b.position.x, s.b.position.y, s.ang, s.yuk, t); });
        hedefBalonlar(d, ctx);
        if (tut) {
          ctx.save(); ctx.translate(tut.x, tut.y - 36); ctx.rotate(-0.04); ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 8;
          duzSerit(ctx, tipMat(tut.tip), 190, 40); ctx.restore();
        }
      } catch (e) { hata('ciz', e); }
    },

    dokun: function (d, tur, x, y, O) {
      try {
        if (tur === 'bas' || tur === 'surukle') elDurdur(d, O);
        var yl = y - DY;   // 18. bölüm tepeciği için DY'siz y
        if (tur === 'bas' && minikTikla(d, O, x, y)) return;
        if (tur === 'bas' && !(O.adaNo === 3 && d.faz === 'kur' && Math.abs(x - HX) < 150 && yl > d.hy - 130 && yl < d.hy + 270) && !(d.faz === 'kur' && O.adaNo !== 3 && (function () { var s0 = enYakinSlot(d, x, y); return s0 && s0.z.tip != null && Math.abs(y - slotMerkez(s0).y) < 90; })())) { if (tikla(d, O, x, y)) return; }
        if (d.faz !== 'kur') return;
        if (O.adaNo === 3) {
          if (tur === 'bas') { if (Math.abs(x - HX) < 150 && yl > d.hy - 130 && yl < d.hy + 270) { d.handle = true; d.handleDy = d.hy - yl; } }
          else if (tur === 'surukle' && d.handle) {
            var ny = Math.max(HY_MIN, Math.min(HY_MAX, yl + d.handleDy));
            if (Math.abs(ny - d.hy) > 1.5) tepeAyarla(d, O, ny);
          } else if (tur === 'birak') { if (d.handle && d.hyOynadi) ses(O, 'birak', 0.6); d.handle = false; }
          return;
        }
        if (tur === 'bas') {
          var s2 = enYakinSlot(d, x, y);
          if (s2 && s2.z.tip != null && Math.abs(y - slotMerkez(s2).y) < 90) {
            var tip = matTip(s2.z.tip); s2.z.tip = null; surtunmeGuncelle(s2.tr);
            d.el = { tip: tip, x: x, y: y }; ses(O, 'al', 0.6); hazirGuncelle(d, O);
          }
        } else if (tur === 'surukle') {
          if (d.el) { d.el.x = x; d.el.y = y; }
        } else if (tur === 'birak') {
          if (d.el) {
            var el = d.el; d.el = null;
            var hs = enYakinSlot(d, x, y);
            if (hs) yerlestir(d, O, hs, el.tip);
            else { try { O.tepsiArtir(el.tip); } catch (e) {} ses(O, 'tik', 0.4); hazirGuncelle(d, O); }
          }
        }
      } catch (e) { hata('dokun', e); }
    },

    tepsidenAl: function (d, tip, x, y, O) {
      try {
        if (d.faz !== 'kur') { try { O.tepsiArtir(tip); } catch (e) {} return; }
        elDurdur(d, O);
        d.el = { tip: tip, x: x, y: y };
        try { O.tepsiAzalt(tip); } catch (e) {}
        ses(O, 'al', 0.6);
      } catch (e) { hata('tepsidenAl', e); }
    },

    calistir: function (d, O) {
      try {
        elDurdur(d, O);
        if (d.faz !== 'kur') return;
        if (d.el) { try { O.tepsiArtir(d.el.tip); } catch (e) {} d.el = null; }
        d.faz = 'calis'; d.ct = 0; sledSifirla(d);
        ses(O, 'puf', 0.5);
      } catch (e) { hata('calistir', e); }
    },

    sifirla: function (d, O) {
      try {
        if (d.hn) { d.hn.ph = 0; d.hn.idle = 0; d.hn.ilk = false; }
        d.faz = 'kur'; d.ct = 0; d.el = null; d.handle = false; d.sev = false; d.kazVerildi = false;
        sledSifirla(d);
        ipucuVer(d, O);
        hazirGuncelle(d, O);
      } catch (e) { hata('sifirla', e); }
    },

    oto: function (d, O) {
      try {
        var n = O.adaNo, sl = slotListe(d);
        var koy = function (s, tip) { try { O.tepsiAzalt(tip); } catch (e) {} yerlestir(d, O, s, tip); };
        if (n === 1) koy(sl[0], 'buz');
        else if (n === 2) koy(sl[1], 'kum');
        else if (n === 3) tepeAyarla(d, O, 190);
        else if (n === 4) { koy(sl[0], 'buz'); koy(sl[1], 'kum'); }
        else if (n === 5) { koy(sl[0], 'buz'); koy(sl[1], 'buz'); }
        O.calistirBas();
      } catch (e) { hata('oto', e); }
    },

    ipucu: function (d, O) { try { elBaslat(d, O); } catch (e) { hata('ipucu', e); } },

    tepeTest: function (d, O, hy) { tepeAyarla(d, O, hy); },

    temizle: function (d, O) {
      try { d.tracks.forEach(function (tr) { yolSil(O, tr); }); d.sleds.forEach(function (s) { O.cikar(s.b); }); } catch (e) { hata('temizle', e); }
    }
  };
  global.ADALAR.push(ADA);
})(window);
