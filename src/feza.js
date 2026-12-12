/* FEZA — Feza'nın görüntüsü (SPEC.md › window.FEZA)
   Resimler onaylı 3B Feza modelinden (../feza-kayip-isiklar) çıkarılmış saydam PNG'lerdir: resim/feza_<poz>.png.
   Hepsi aynı çerçeve ve aynı taban çizgisi (305 × 520 px). Resim yoksa hiçbir şey çizilmez (elle çizilmiş Feza yok).
   FEZA.cizAt(ctx, x, y, boy, poz, zaman[, ayna]) (eski imza; FEZA.ciz de 5+ argümanla buna yönlenir) — (x, y) ayak ortası, ekran uzayı; boy = başın tepesinden ayağa yükseklik.
   ayna = -1 verilirse yatay çevrilir (ek; 'goster' resmi sağa işaret eder). */
(function (global) {
  'use strict';
  var POZLAR = ['bekle', 'dusun', 'goster', 'sevin', 'sasir'];
  // Resim ölçüleri (px): genişlik, yükseklik, başın tepesi, ayak tabanı, ayak ortası x
  var RW = 305, RH = 520, UST = 12, TABAN = 506, ORTA = 155;
  var GECIS = 0.22;   // poz değişiminde çapraz geçiş (sn)
  var resim = {}, yuklu = {};
  function hata(k, e) { try { if (global.MF && MF.hata) MF.hata(k, e); } catch (x) {} }

  POZLAR.forEach(function (p) {
    try {
      var im = new Image();
      im.onload = function () { yuklu[p] = true; };
      im.onerror = function () { yuklu[p] = false; };
      im.src = 'resim/feza_' + p + '.png';
      resim[p] = im;
    } catch (e) { hata('FEZA yükle', e); }
  });

  function hazirMi(p) { var im = resim[p]; return !!(yuklu[p] && im && im.complete && im.naturalWidth > 0); }
  function saat() { try { return (global.performance && performance.now ? performance.now() : Date.now()) / 1000; } catch (e) { return 0; } }

  // Poz değişimini izle (çapraz geçiş için)
  var simdiki = null, onceki = null, degisim = -1;

  // Pozun kendi küçük hareketi: { dy (yukarı px), sx, sy (ölçek), golge (0..1 gölge büyüklüğü) }
  function hareket(poz, t, boy) {
    var h = { dy: 0, sx: 1, sy: 1 };
    if (poz === 'bekle' || poz === 'dusun') {
      var n = Math.sin(t * 2 * Math.PI / 3.2);          // yavaş nefes
      h.sy = 1 + 0.012 * n; h.sx = 1 - 0.005 * n;
    } else if (poz === 'sevin') {
      var f = (t * 1.6) % 1;                              // saniyede 1,6 yumuşak zıplama
      var z = Math.sin(Math.PI * f); z = z * z;
      h.dy = 0.055 * boy * z;
      var e = f < 0.12 ? 1 - f / 0.12 : f > 0.88 ? (f - 0.88) / 0.12 : 0;   // yere değerken çok hafif basılma
      h.sy = 1 - 0.025 * e; h.sx = 1 + 0.018 * e;
    } else if (poz === 'goster' || poz === 'sasir') {
      var m = Math.sin(t * 2 * Math.PI / 2.4);
      h.sy = 1 + 0.006 * m;
    }
    return h;
  }

  function golge(ctx, x, y, boy, dy) {
    var k = 1 - Math.min(0.45, dy / (boy * 0.12) * 0.35);
    var rx = boy * 0.2 * k, ry = boy * 0.045 * k;
    ctx.save();
    ctx.translate(x, y); ctx.scale(1, ry / rx);
    var g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, 'rgba(60,32,14,' + (0.34 * k).toFixed(3) + ')');
    g.addColorStop(0.6, 'rgba(60,32,14,' + (0.16 * k).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(60,32,14,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function resimCiz(ctx, poz, x, y, boy, h, alfa, ayna, ek) {
    var im = resim[poz];
    var s = boy / (TABAN - UST);                     // px başına ölçek
    ctx.save();
    ctx.globalAlpha *= alfa;
    ctx.translate(x + ek.dx, y - h.dy - ek.dy);
    if (ek.rot) ctx.rotate(ek.rot);
    ctx.scale(s * h.sx * ek.sx * (ayna < 0 ? -1 : 1), s * h.sy * ek.sy);
    ctx.drawImage(im, -ORTA, -TABAN, RW, RH);
    ctx.restore();
  }

  var FEZA = global.FEZA = global.FEZA || {};

  FEZA.POZLAR = POZLAR.slice();
  FEZA.hazir = function () { return hazirMi('bekle'); };

  // ---- canlılık durumu ----
  var pozT = 0, sonSu = 0, kikT = -9, kikGor = true, sevinIdx = -1;
  var bak = 0, aynaK = 0, aynaHedef = 0;               // bak: -1..1 (parmak yönü), aynaK: 0..1 aynalı karışım
  var kutu = { x: 0, y: 0, boy: 0, W: 0, H: 0, ok: false };
  var ptr = { asagi: false, x0: 0, y0: 0, x: 0, y: 0, surukle: false };
  function karma(n) { n = (n * 2654435761) >>> 0; n ^= n >>> 15; n = (n * 2246822519) >>> 0; return (n >>> 8) / 16777216; }
  function efekt(tur, x, y, o) { try { o = o || {}; o.ekran = true; global.EFEKT && EFEKT.yap && EFEKT.yap(tur, x, y, o); } catch (e) {} }
  function sek(u, f) { var z = Math.sin(Math.PI * Math.min(1, Math.max(0, f))); return z * z; }

  // ek hareket: zıplama, geri sekme, kıkırdama, dönüş
  function ekHareket(poz, su, boy, dt) {
    var ek = { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1 };
    var u = su - pozT;
    if (poz === 'sevin') {                              // ilk 3 neşeli zıplama (0,62 sn'lik), her inişte kalp/yıldız
      var n = Math.floor(u / 0.62);
      if (n < 3) {
        var f = (u - n * 0.62) / 0.62, z = sek(0, f);
        ek.dy = 0.085 * boy * z;
        var e = f < 0.1 ? 1 - f / 0.1 : f > 0.9 ? (f - 0.9) / 0.1 : 0;
        ek.sy = 1 - 0.03 * e; ek.sx = 1 + 0.02 * e;
        ek.sy *= 1 + 0.02 * z; ek.sx *= 1 - 0.01 * z;
        if (n !== sevinIdx && kutu.ok) {
          sevinIdx = n;
          efekt('kalp', kutu.x, kutu.y - boy * 0.95, { adet: 3, yay: boy * 0.4 });
          efekt('pirilti', kutu.x, kutu.y - boy * 0.7, { adet: 5, yay: boy * 0.4 });
        }
      } else if (sevinIdx < 3) sevinIdx = 3;
    } else if (poz === 'sasir') {                       // küçük geri sekme
      if (u < 0.8) {
        var g = u / 0.8, w = Math.sin(Math.PI * Math.min(1, g * 1.6)) * Math.exp(-2.5 * g);
        ek.dx = -0.045 * boy * w; ek.rot = -0.05 * w; ek.dy = 0.012 * boy * w; ek.sy = 1 + 0.02 * w;
      }
    } else if (poz === 'bekle') {                       // arada bir küçük zıplama (9 sn'lik dilimler)
      var k = Math.floor(su / 9), at = 2 + karma(k + 7) * 5, d = su - k * 9 - at;
      if (d > 0 && d < 0.5) { var q = sek(0, d / 0.5); ek.dy += 0.03 * boy * q; ek.sy *= 1 + 0.012 * q; }
    }
    var ku = su - kikT;                                 // dokununca kıkırdama: 2 küçük zıplama + pırıltı
    if (ku >= 0 && ku < 0.7) {
      var hf = (ku / 0.35) % 1, hz = sek(0, hf);
      ek.dy += 0.04 * boy * hz; ek.rot += Math.sin(ku * 22) * 0.025 * (1 - ku / 0.7);
      var ee = hf < 0.12 ? 1 - hf / 0.12 : 0; ek.sy *= 1 - 0.03 * ee; ek.sx *= 1 + 0.02 * ee;
      if (!kikGor && kutu.ok) {
        kikGor = true;
        efekt('kalp', kutu.x, kutu.y - boy * 0.95, { adet: 2, yay: boy * 0.3 });
        efekt('pirilti', kutu.x, kutu.y - boy * 0.7, { adet: 6, yay: boy * 0.4 });
      }
    }
    // parmak sürüklerken o tarafa hafifçe dön (yumuşak)
    var hedef = 0;
    if (ptr.asagi && ptr.surukle && kutu.ok) hedef = Math.max(-1, Math.min(1, (ptr.x - kutu.x) / Math.max(1, kutu.W * 0.3)));
    var ky = 1 - Math.exp(-dt * 6);
    bak += (hedef - bak) * ky;
    if (hedef < -0.3) aynaHedef = 1; else if (hedef > -0.12) aynaHedef = 0;
    aynaK += (aynaHedef - aynaK) * (1 - Math.exp(-dt * 10));
    ek.rot += bak * 0.045; ek.dx += bak * 0.012 * boy;
    return ek;
  }

  FEZA.dokunuldu = function () { kikT = saat(); kikGor = false; };
  FEZA.bak = function (x) {                              // isteğe bağlı: motor sürükleme x'ini (ekran px) bildirebilir; null = bırak
    if (x == null) { ptr.asagi = false; } else { ptr.asagi = true; ptr.surukle = true; ptr.x = x; }
  };

  function pencereOlay() {
    function nk(e) {
      var c = global.document && document.querySelector('canvas'); if (!c) return null;
      var r = c.getBoundingClientRect();
      return { x: (e.clientX - r.left) * (c.width / Math.max(1, r.width)), y: (e.clientY - r.top) * (c.height / Math.max(1, r.height)) };
    }
    global.addEventListener('pointerdown', function (e) {
      try {
        var n = nk(e); if (!n) return;
        ptr.asagi = true; ptr.surukle = false; ptr.x0 = ptr.x = n.x; ptr.y0 = ptr.y = n.y;
        if (kutu.ok && kutu.boy > 0 && Math.abs(n.x - kutu.x) < kutu.boy * 0.34 && n.y < kutu.y + 6 && n.y > kutu.y - kutu.boy * 1.02) {
          ptr.asagi = false; FEZA.dokunuldu();
        }
      } catch (x) { hata('FEZA.dokun', x); }
    }, true);
    global.addEventListener('pointermove', function (e) {
      try {
        if (!ptr.asagi) return; var n = nk(e); if (!n) return;
        ptr.x = n.x; ptr.y = n.y;
        if (!ptr.surukle && Math.hypot(n.x - ptr.x0, n.y - ptr.y0) > 16) ptr.surukle = true;
      } catch (x) {}
    }, true);
    var bit = function () { ptr.asagi = false; ptr.surukle = false; };
    global.addEventListener('pointerup', bit, true); global.addEventListener('pointercancel', bit, true);
  }
  try { if (global.addEventListener) pencereOlay(); } catch (e) { hata('FEZA olay', e); }

  FEZA.cizAt = function (ctx, x, y, boy, poz, zaman, ayna) {
    try {
      if (!ctx || !(boy > 0)) return;
      if (POZLAR.indexOf(poz) < 0) poz = 'bekle';
      if (!hazirMi(poz)) { if (hazirMi('bekle')) poz = 'bekle'; else return; }
      var t = +zaman || 0, su = saat();
      var dt = sonSu ? Math.min(0.1, Math.max(0, su - sonSu)) : 0; sonSu = su;
      var cv = ctx.canvas;
      kutu.x = x; kutu.y = y; kutu.boy = boy; kutu.W = cv ? cv.width : 1000; kutu.H = cv ? cv.height : 700; kutu.ok = true;
      if (poz !== simdiki) {
        onceki = simdiki; simdiki = poz; degisim = onceki ? su : -1; pozT = su; sevinIdx = -1;
      }
      var a = degisim < 0 ? 1 : Math.min(1, (su - degisim) / GECIS);
      if (a >= 1) onceki = null;
      var h = hareket(poz, t, boy);
      if (degisim >= 0 && su - degisim < 0.32) {          // poz değişince çok hafif "canlanma" esnemesi
        var u = Math.sin(Math.PI * (su - degisim) / 0.32);
        h.sy *= 1 + 0.025 * u; h.sx *= 1 - 0.012 * u;
      }
      var ek = ekHareket(poz, su, boy, dt);
      var ho = onceki ? hareket(onceki, t, boy) : null;
      var dy = (ho ? h.dy * a + ho.dy * (1 - a) : h.dy) + ek.dy;
      golge(ctx, x + ek.dx, y, boy, dy);
      var am = aynaK > 0.01 ? aynaK : 0, an = (ayna < 0) ? -1 : 1;
      var kat = function (p, hh, al) {
        resimCiz(ctx, p, x, y, boy, hh, al * (1 - am * 0), an, ek);
        if (am > 0.01) resimCiz(ctx, p, x, y, boy, hh, al * am, -an, ek);
      };
      if (onceki && hazirMi(onceki)) {
        var yumusak = a * a * (3 - 2 * a);
        kat(onceki, ho, 1 - yumusak);
        kat(poz, h, yumusak);
      } else {
        kat(poz, h, 1);
      }
    } catch (e) { hata('FEZA.ciz', e); }
  };

  // ---- Keşif Treni: bölüm içi Feza (sol altta) ----
  // FEZA.poz(ad, sure): pozu ayarla; sure (sn) sonra 'bekle'ye döner (sure verilmezse kalıcı).
  var istek = 'bekle', istekBitis = 0;
  FEZA.poz = function (ad, sure) {
    try {
      if (POZLAR.indexOf(ad) < 0) ad = 'bekle';
      istek = ad; istekBitis = (sure > 0) ? saat() + sure : 0;
    } catch (e) { hata('FEZA.poz', e); }
  };
  FEZA.simdiPoz = function () { return istek; };
  // FEZA.ciz(ctx, W, H, K): ekran uzayında; W,H ekran boyutu, K kamera {s, ox, oy}.
  // Feza sahnenin sol alt köşesine (x≈170, y≈975) oturur; dikeyde/dar ekranda ekrana sığacak şekilde kayar ve küçülür.
  FEZA.ciz = function (ctx, a, b, c, d, e, f) {
    try {
      if (typeof c === 'number') return FEZA.cizAt(ctx, a, b, c, d, e, f);     // eski imza: (ctx, x, y, boy, poz, zaman[, ayna])
      var W = +a, H = +b, K = c || { s: 1, ox: 0, oy: 0 };
      if (!(W > 0 && H > 0)) return;
      if (istekBitis > 0 && saat() > istekBitis) { istek = 'bekle'; istekBitis = 0; }
      var s = K.s || 1;
      var boy = 330 * s, x = K.ox + 170 * s, y = K.oy + 975 * s;
      var enBoy = H * 0.4, kenar = 6;
      if (boy > enBoy) boy = enBoy;
      var yarim = boy * 0.3;                                   // resmin yarı genişliği ≈ boy*0.3
      if (x < yarim + kenar) x = yarim + kenar;
      if (x > W - yarim - kenar) x = W - yarim - kenar;
      if (y > H - kenar) y = H - kenar;
      if (y - boy < kenar) y = boy + kenar;
      FEZA.cizAt(ctx, x, y, boy, istek, saat());
    } catch (err) { hata('FEZA.ciz', err); }
  };
})(window);
