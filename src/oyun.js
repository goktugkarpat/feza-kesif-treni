/* Feza'nın Keşif Treni — OYUN (motor): döngü, kamera, giriş, Matter, ortam O (SPEC §4), su/rüzgâr, bölüm akışı, ?oto.
   Ekler (EK-MOTOR) SPEC.md › EKLER bölümünde. */
(function (global) {
  'use strict';
  var MF = global.MF || { W0: 1600, H0: 1000, bayrak: {}, hatalar: [], hata: function () {}, clamp: function (v, a, b) { return v < a ? a : v > b ? b : v; }, ease: function (t) { return t; }, oku: function (a, v) { return v; }, yaz: function () {} };
  var OLAY = global.OLAY || { on: function () {}, emit: function () {} };
  var M = global.Matter;
  var W0 = MF.W0 || 1600, H0 = MF.H0 || 1000, B = MF.bayrak || {};
  var ADIM = 1000 / 120;          // sabit fizik adımı (ms)
  var VMAX = 40;                  // tünellemeye karşı hız sınırı (adım başına)
  var TOPLAM = 30;                // en az 30 (100 turunda 20 ada = 100); yüklü (geçerli) ada sayısı × 5 (ardışık sira, her biri ≥5 bölümlü) — bkz. toplamHesapla
  function toplamHesapla() {
    var n = 0;
    try {
      var L = global.ADALAR || [];
      for (var sr = 1; sr <= 40; sr++) {
        var ok = false;
        for (var i = 0; i < L.length; i++) { var a = L[i]; if (a && +a.sira === sr && a.bolumler && a.bolumler.length >= 5) { ok = true; break; } }
        if (!ok) break;
        n = sr;
      }
    } catch (e) { hata('toplamHesapla', e); }
    TOPLAM = Math.max(30, n * 5);
    if (global.BOLUMLER && global.BOLUMLER.length !== TOPLAM) { global.BOLUMLER.length = 0; for (var bi = 1; bi <= TOPLAM; bi++) global.BOLUMLER.push({ no: bi }); }
    return TOPLAM;
  }
  var YEDEK_RENK = '#2f6f8f';

  function hata(k, e) { try { MF.hata('motor ' + k, e); } catch (x) {} }
  function A() { return global.ARAYUZ || null; }
  function T() { return global.TREN || null; }
  function sesCal(ad, g) { try { global.SES && (SES.efekt || SES.cal) && (SES.efekt || SES.cal)(ad, g); } catch (e) { hata('SES.cal', e); } }
  function konus(k, f) { try { if (k && global.SES && (SES.soyle || SES.konus)) return (SES.soyle || SES.konus)(k, f); } catch (e) { hata('SES.konus', e); } return false; }
  function efekt(tur, x, y, v) { try { global.EFEKT && EFEKT.yap && EFEKT.yap(tur, x, y, v); } catch (e) { hata('EFEKT', e); } }

  // efekt/ses modülleri BOLUMLER.length'e bakar (final = son bölüm)
  if (!global.BOLUMLER) global.BOLUMLER = [];
  toplamHesapla();

  var tuval = document.getElementById('tuval');
  if (!tuval) { tuval = document.createElement('canvas'); tuval.id = 'tuval'; document.body.appendChild(tuval); }
  tuval.style.touchAction = 'none';
  var ctx = tuval.getContext('2d');
  var ew = 0, eh = 0, dpr = 1;
  var K = { s: 1, ox: 0, oy: 0 };

  var OY = global.OYUN = global.OYUN || {};      // dışa açık
  var O = {};                                    // ada ortamı (SPEC §4)
  var durum = 'baslik';          // baslik | harita | kur | calis | hoppala | kazandi | bitti
  var bolumNo = 0, ada = null, bolum = null, adaNo = 0, adaDurum = null, deneme = 0;
  var kazanilan = MF.oku('kazanilan', []); if (!Array.isArray(kazanilan)) kazanilan = [];
  var otoAtlanan = [];
  var trSonuc = 'bolum';
  var motor = null, dunya = null;
  var suListe = [], ruzgarListe = [];
  var tutma = null;              // {govde, kis}
  var tepsiL = [];               // [{tip, adet, ikon, kalan}]
  var calistirVar = false, calistirHazir = false;
  var ipucuV = null, elV = null, ipucuAcik = false, ipucuGoruldu = false;
  var simZ = 0, bolumZ = 0, zaman = 0, sonT = 0, birikim = 0, kareMs = 0;
  var ogretBekle = null;
  var hoppalaT = -1, kazandiT = -1, calisT = 0, kurT = 0;
  var fezaAn = { poz: null, t: 0, sure: 0 };
  var sonKazanilan = 0, sonAdaBitti = false;
  var oto = { faz: 0, t: 0, cagri: 0, bekle: 0 };
  var bos = { t: 0, n: 0, son: 0 };   // boşta yardım: t = son dokunuştan beri sn, n = bu bölümde yapılan yardım sayısı, son = zaman
  var bolumKimlik = 0;           // her bölüm başında artar (zamanlayıcı iptali için)

  // ---------- adalar ----------
  var siraliN = -1;
  function adalar() {
    var L = global.ADALAR || [];
    if (L.length !== siraliN) {
      try { var k = L.map(function (a, i) { return { a: a, i: i }; }).filter(function (x) { return x.a && typeof x.a === 'object'; });
        k.sort(function (p, q) { return (+p.a.sira || 99) - (+q.a.sira || 99) || p.i - q.i; });
        L.length = 0; k.forEach(function (x) { L.push(x.a); }); } catch (e) { hata('sirala', e); }
      siraliN = L.length;
    }
    return L;
  }
  function adaBul(sira) { var L = adalar(); for (var i = 0; i < L.length; i++) if (+L[i].sira === sira) return L[i]; return null; }
  function adaCagir(ad) {   // adaCagir('guncelle', dt) → ada.guncelle(adaDurum, dt, O)
    if (!ada || typeof ada[ad] !== 'function') return undefined;
    var a = Array.prototype.slice.call(arguments, 1);
    try { return ada[ad].apply(ada, [adaDurum].concat(a, [O])); } catch (e) { hata('ada.' + ad, e); }
    return undefined;
  }

  // ---------- tuval ve kamera ----------
  function boyutla() {
    dpr = Math.min(global.devicePixelRatio || 1, 2.5);
    var w = Math.max(1, Math.round((global.innerWidth || 1024) * dpr)), h = Math.max(1, Math.round((global.innerHeight || 768) * dpr));
    if (w !== tuval.width || h !== tuval.height) { tuval.width = w; tuval.height = h; }
    ew = w; eh = h; kamera();
  }
  function tepsiH() {
    var a = A(), v = 0;
    try { if (a && a.tepsiYuksekligi) v = +a.tepsiYuksekligi(ew, eh) || 0; } catch (e) { hata('tepsiYuksekligi', e); }
    return v > 0 && isFinite(v) ? v : Math.round(eh * 0.17);
  }
  function arayuzAlan(ad) {
    var a = A(), v = 0;
    try { if (a && typeof a[ad] === 'function') v = +a[ad](ew, eh) || 0; } catch (e) { hata(ad, e); }
    return v > 0 && isFinite(v) ? v : 0;
  }
  // dikey ekran: etkileşimli alan [x0,x1] (sahne birimi) ekrana tam sığacak kadar yakınlaş; yan dekor ve gökyüzü kırpılabilir.
  // Ada bölümü `dikeyOdak:{x0,x1}` verebilir; yoksa aşağıdaki tablo (bölüm no -> [x0,x1]); o da yoksa tüm genişlik.
  var DIKEY_ODAK = { 1:[0,1600], 2:[340,1560], 3:[60,1600], 4:[200,1450], 5:[60,1600], 6:[100,1450], 7:[120,1450], 8:[280,1560], 9:[450,1250], 10:[140,1450], 11:[100,1600], 12:[60,1600], 13:[80,1600], 14:[100,1600], 15:[100,1300], 16:[0,1580], 17:[0,1580], 18:[0,1580], 19:[0,1580], 20:[0,1580], 21:[110,1500], 22:[0,1560], 23:[170,1500], 24:[0,1450], 25:[100,1500], 26:[200,1600], 27:[160,1600], 28:[110,1500], 29:[420,1560], 30:[90,1600] };
  function dikeyYakin() {
    var od = (bolum && bolum.dikeyOdak) || (DIKEY_ODAK[bolumNo] ? { x0: DIKEY_ODAK[bolumNo][0], x1: DIKEY_ODAK[bolumNo][1] } : null);
    if (!od || !(od.x1 - od.x0 > 200)) return;
    var cy = K.oy + H0 * K.s / 2, th = tepsiH();
    var sMax = Math.max(K.s, 2 * Math.min(cy, eh - th - cy) / H0);   // sahne ne tepsiye ne üst düğmelere taşsın
    var s = Math.min(ew / (od.x1 - od.x0), sMax);
    if (!(s > K.s)) return;
    var gor = ew / s, cx = (od.x0 + od.x1) / 2;
    cx = Math.max(gor / 2, Math.min(W0 - gor / 2, cx));
    K.s = s; K.ox = ew / 2 - cx * s; K.oy = cy - H0 * s / 2;
  }
  function kamera() {
    try {
      var a = A();
      if (a && typeof a.sahneAlani === 'function') {
        var r = a.sahneAlani(ew, eh);
        if (r && isFinite(r.x) && isFinite(r.y) && r.w > 10 && r.h > 10) {
          var s0 = Math.min(r.w / W0, r.h / H0);
          if (eh > ew * 1.1) { var sg = Math.min(ew * 0.995 / W0, r.h * 1.12 / H0); if (sg > s0) { var cy = r.y + r.h / 2; r = { x: (ew - W0 * sg) / 2, y: cy - H0 * sg / 2, w: W0 * sg, h: H0 * sg }; s0 = sg; } }   // dikey: sahne ekran genişliğini doldursun (kenar boşluğu yok), dikeyde aynı merkezde
          K.s = s0; K.ox = r.x + (r.w - W0 * s0) / 2; K.oy = r.y + (r.h - H0 * s0) / 2;
          if (eh > ew * 1.1) dikeyYakin();
          return;
        }
      }
    } catch (e) { hata('sahneAlani', e); }
    var th = tepsiH(), h = eh - th;
    if (eh > ew * 1.1) {   // dikey: tam genişlik; üstte düğmelere, altta tepsiye pay
      var ab = Math.min(arayuzAlan('altBant'), h * 0.3);
      var sd = Math.min(ew * 0.97 / W0, (h - ab) * 0.93 / H0);
      K.s = sd; K.ox = (ew - W0 * sd) / 2;
      K.oy = Math.max(0, Math.min((h - ab - H0 * sd) * 0.6, h - H0 * sd));
    } else {               // yatay: sahne genişliğin ~%76'sı, yanlarda ada dekoru şeritleri
      var tavan = eh * 0.07, alt = eh * 0.008;
      var s = Math.min(ew * 0.76 / W0, (h - tavan - alt) / H0);
      K.s = s; K.ox = (ew - W0 * s) / 2; K.oy = h - alt - H0 * s;
    }
  }
  function kameraDik() { return { s: K.s, ox: K.ox, oy: K.oy, x: K.ox, y: K.oy, w: W0 * K.s, h: H0 * K.s, ew: ew, eh: eh, tepsi: tepsiH(), dikey: eh > ew * 1.1 }; }
  function ekranSahne(x, y) { return { x: (x - K.ox) / K.s, y: (y - K.oy) / K.s }; }

  // ---------- Matter dünyası ----------
  function dunyaKur() {
    if (!M) return;
    try {
      tutma = null;
      if (motor) { M.World.clear(motor.world, false); M.Engine.clear(motor); }
      motor = M.Engine.create({ gravity: { x: 0, y: 1, scale: 0.001 }, positionIterations: 10, velocityIterations: 8, constraintIterations: 4, enableSleeping: false });
      dunya = motor.world;
      suListe = []; ruzgarListe = [];
      O.motor = motor; O.dunya = dunya;
      M.Events.on(motor, 'collisionStart', carpisma);
    } catch (e) { hata('dunyaKur', e); }
  }
  var izler = {};
  function carpisma(ev) {
    ev.pairs.forEach(function (pr) {
      try {
        var a = pr.bodyA, b = pr.bodyB;
        if (a.isSensor || b.isSensor) return;
        var va = a.velocity, vb = b.velocity;
        var hiz = Math.sqrt(Math.pow(va.x - vb.x, 2) + Math.pow(va.y - vb.y, 2));
        if (ada && typeof ada.carpisma === 'function') { try { if (ada.carpisma(adaDurum, a, b, hiz, O) === true) return; } catch (e) { hata('ada.carpisma', e); } }
        if (hiz > 2.5) {
          var c = pr.collision && pr.collision.supports && pr.collision.supports[0];
          var x = c ? c.x : (a.position.x + b.position.x) / 2, y = c ? c.y : (a.position.y + b.position.y) / 2;
          var anah = Math.min(a.id, b.id) + '_' + Math.max(a.id, b.id);
          if (izler[anah] == null || bolumZ - izler[anah] > 0.25) {
            izler[anah] = bolumZ;
            sesCal('carp', Math.min(1, hiz / 12));
            if (hiz > 4) efekt('toz', x, y, { guc: Math.min(1, hiz / 14) });
          }
        }
      } catch (e) { hata('carpisma', e); }
    });
  }

  // ---- su (kaldırma) ve rüzgâr ----
  function rel(g) { var y = g.yogunluk; if (!(y > 0)) y = (g.density || 0.001) / 0.001; return y; }
  function yerCek() { return motor ? motor.gravity.y * motor.gravity.scale : 0.001; }
  var tA = [], tB = [];
  function kirp(poly, a, b, c, out) {   // a*x+b*y+c >= 0 tarafını tut (Sutherland–Hodgman)
    out.length = 0;
    var n = poly.length; if (!n) return out;
    var p = poly[n - 1], dp = a * p.x + b * p.y + c;
    for (var i = 0; i < n; i++) {
      var q = poly[i], dq = a * q.x + b * q.y + c;
      if (dq >= 0) {
        if (dp < 0) { var t = dp / (dp - dq); out.push({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t }); }
        out.push(q);
      } else if (dp >= 0) { var t2 = dp / (dp - dq); out.push({ x: p.x + (q.x - p.x) * t2, y: p.y + (q.y - p.y) * t2 }); }
      p = q; dp = dq;
    }
    return out;
  }
  function batik(parca, al, sonuc) {   // parçanın alan içindeki alanı ve ağırlık merkezi → sonuc'a eklenir
    var v = parca.vertices;
    var s1 = kirp(v, 1, 0, -al.x, tA); if (s1.length < 3) return;
    var s2 = kirp(s1, -1, 0, al.x + al.w, tB); if (s2.length < 3) return;
    var s3 = kirp(s2, 0, 1, -al.y, tA); if (s3.length < 3) return;
    var s4 = kirp(s3, 0, -1, al.y + al.h, tB); if (s4.length < 3) return;
    var a2 = 0, cx = 0, cy = 0;
    for (var i = 0, n = s4.length; i < n; i++) {
      var p = s4[i], q = s4[(i + 1) % n], cr = p.x * q.y - q.x * p.y;
      a2 += cr; cx += (p.x + q.x) * cr; cy += (p.y + q.y) * cr;
    }
    if (a2 === 0) return;
    var alan = Math.abs(a2) / 2, k = 1 / (3 * a2);
    sonuc.a += alan; sonuc.x += cx * k * alan; sonuc.y += cy * k * alan;
  }
  function suUygula(bodies) {
    var g = yerCek();
    for (var si = 0; si < suListe.length; si++) {
      var al = suListe[si]; if (al.acik === false) continue;
      for (var i = 0; i < bodies.length; i++) {
        var b = bodies[i];
        if (b.isStatic || b.isSensor || b.suyaGirmez) continue;
        var bd = b.bounds;
        if (bd.max.x < al.x || bd.min.x > al.x + al.w || bd.max.y < al.y || bd.min.y > al.y + al.h) { if (b._suOran && b._suAl === al) { b.suOrani = 0; b._suOran = 0; } continue; }
        var s = { a: 0, x: 0, y: 0 };
        var p0 = b.parts.length > 1 ? 1 : 0;
        for (var pi = p0; pi < b.parts.length; pi++) batik(b.parts[pi], al, s);
        if (s.a <= 0) continue;
        var oran = Math.min(1, s.a / Math.max(1, b.area));
        var cx = s.x / s.a, cy = s.y / s.a;
        var k = (b.mass / Math.max(1e-6, b.area)) / rel(b);
        var F = (al.yogunluk == null ? 1 : al.yogunluk) * s.a * k * g;
        M.Body.applyForce(b, { x: cx, y: cy }, { x: 0, y: -F });
        var d = (al.direnc == null ? 0.04 : al.direnc) * oran;
        if (d > 0) {
          var v = b.velocity;
          M.Body.setVelocity(b, { x: v.x * (1 - d), y: v.y * (1 - d) });
          M.Body.setAngularVelocity(b, b.angularVelocity * (1 - d * 1.5));
        }
        if (al.akimX || al.akimY) {   // isteğe bağlı akıntı (alan.akimX/akimY: hedef hız)
          var vv = b.velocity; M.Body.setVelocity(b, { x: vv.x + ((al.akimX || 0) - vv.x) * d * 0.5, y: vv.y + ((al.akimY || 0) - vv.y) * d * 0.5 });
        }
        // yüzeye giriş: sıçrama
        if (!b._suOran && oran > 0.04 && bolumZ - (b._suT || -9) > 0.5 && Math.abs(b.velocity.y) > 1.2) {
          b._suT = bolumZ; var sp = Math.min(1, Math.abs(b.velocity.y) / 8);
          efekt('su', Math.max(al.x, Math.min(al.x + al.w, b.position.x)), al.y, { guc: sp });
          sesCal('su', sp);
        }
        b._suOran = oran; b._suAl = al; b.suOrani = oran;
      }
    }
  }
  function ruzgarUygula(bodies) {
    var g = yerCek();
    for (var ri = 0; ri < ruzgarListe.length; ri++) {
      var al = ruzgarListe[ri]; if (al.acik === false) continue;
      for (var i = 0; i < bodies.length; i++) {
        var b = bodies[i]; if (b.isStatic || b.isSensor || b.ruzgarsiz) continue;
        var bd = b.bounds, bw = bd.max.x - bd.min.x, bh = bd.max.y - bd.min.y;
        var ox = Math.min(bd.max.x, al.x + al.w) - Math.max(bd.min.x, al.x), oy = Math.min(bd.max.y, al.y + al.h) - Math.max(bd.min.y, al.y);
        if (ox <= 0 || oy <= 0) continue;
        var fr = (ox * oy) / Math.max(1, bw * bh);
        var kat = (b.ruzgarKat == null ? 1 : b.ruzgarKat) * fr * (b.mass / rel(b)) * g;
        M.Body.applyForce(b, b.position, { x: (al.fx || 0) * kat, y: (al.fy || 0) * kat });
      }
    }
  }

  // ---- sürükleme ----
  function tut(g, x, y) {
    if (!M || !g || g.isStatic || !dunya) return false;
    birak();
    try {
      var ox = x - g.position.x, oy = y - g.position.y, d = Math.sqrt(ox * ox + oy * oy);
      if (d > 45) { ox *= 45 / d; oy *= 45 / d; }
      var kis = M.Constraint.create({ pointA: { x: g.position.x + ox, y: g.position.y + oy }, bodyB: g, pointB: { x: ox, y: oy }, stiffness: 0.14, damping: 0.25, length: 0, render: { visible: false } });
      M.Composite.add(dunya, kis);
      tutma = { govde: g, kis: kis };
      O.tutulan = g; g.tutuluyor = true;
      sesCal('al');
      return true;
    } catch (e) { hata('tut', e); return false; }
  }
  function tasi(x, y) {
    if (!tutma) return;
    tutma.kis.pointA.x = MF.clamp(x, 10, W0 - 10); tutma.kis.pointA.y = MF.clamp(y, -60, H0 - 5);
  }
  function birak() {
    if (!tutma) return;
    try {
      var g = tutma.govde;
      M.Composite.remove(dunya, tutma.kis, true);
      g.tutuluyor = false;
      var v = g.velocity, sp = Math.sqrt(v.x * v.x + v.y * v.y);
      if (sp > 16) M.Body.setVelocity(g, { x: v.x * 16 / sp, y: v.y * 16 / sp });
      sesCal('birak');
    } catch (e) { hata('birak', e); }
    tutma = null; O.tutulan = null;
  }
  function govdeBul(x, y, pay) {   // (x,y)'de en uygun hareketli gövde (cömert pay)
    if (!M || !dunya) return null;
    pay = pay == null ? 30 : pay;
    var L = M.Composite.allBodies(dunya), en = null, ed = 1e9;
    for (var i = 0; i < L.length; i++) {
      var b = L[i]; if (b.isStatic || b.isSensor || b.tutulamaz) continue;
      var bd = b.bounds;
      if (x < bd.min.x - pay || x > bd.max.x + pay || y < bd.min.y - pay || y > bd.max.y + pay) continue;
      var ic = M.Vertices.contains(b.vertices, { x: x, y: y });
      var dx = x - b.position.x, dy = y - b.position.y, d = Math.sqrt(dx * dx + dy * dy) - (ic ? 100000 : 0);
      if (d < ed) { ed = d; en = b; }
    }
    return en;
  }

  // ---------- ortam O ----------
  O.M = M; O.W = W0; O.H = H0;
  O.zaman = function () { return bolumZ; };
  O.ekle = function (g) { try { if (dunya && g) M.Composite.add(dunya, g); } catch (e) { hata('ekle', e); } return g; };
  O.cikar = function (g) {
    try {
      if (!g) return;
      if (tutma && (tutma.govde === g || (Array.isArray(g) && g.indexOf(tutma.govde) >= 0))) birak();
      if (dunya) M.Composite.remove(dunya, g, true);
    } catch (e) { hata('cikar', e); }
  };
  O.tut = tut; O.tasi = tasi; O.birak = birak; O.tutulan = null; O.govdeBul = govdeBul;
  O.suAlani = function (o) {
    var al = { x: 0, y: 0, w: 100, h: 100, yogunluk: 1, direnc: 0.04, acik: true };
    for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) al[k] = o[k];
    suListe.push(al); return al;
  };
  O.ruzgarAlani = function (o) {
    var al = { x: 0, y: 0, w: 100, h: 100, fx: 0, fy: 0, acik: true };
    for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) al[k] = o[k];
    ruzgarListe.push(al); return al;
  };
  O.tepsi = function (L) {
    tepsiL = (L || []).map(function (t) { var n = t.adet == null ? 1 : t.adet; return { tip: t.tip, adet: n, kalan: n, ikon: t.ikon || null }; });
  };
  function tepsiBul(tip) { for (var i = 0; i < tepsiL.length; i++) if (tepsiL[i].tip === tip) return tepsiL[i]; return null; }
  O.tepsiAzalt = function (tip) { var t = tepsiBul(tip); if (t && t.kalan > 0) t.kalan--; };
  var artisSay = 0;
  O.tepsiArtir = function (tip) {
    var t = tepsiBul(tip); artisSay++; if (t && t.kalan < t.adet) t.kalan++;
    try { if (t && sonBirak && zaman - sonBirak.t < 6 && !sonBirak.bant && durum === 'kur' && (!sonBirak.tip || sonBirak.tip === tip)) hopBaslat(tip, sonBirak.x, sonBirak.y); } catch (e) { hata('hop', e); }
  };
  // alakasız yere bırakılan eşya tepsiye kavisle "hop" diye döner (ceza yok: kırmızı/çarpı/sarsıntı yok)
  var sonBirak = null, hoplar = [], hopSayac = 0;
  O.hopSay = function () { return hoplar.length; };
  function hopBaslat(tip, x, y) {
    var a = A(), hd = null; if (!a || !a.tepsiNoktasi) return;
    hd = a.tepsiNoktasi(tip); if (!hd) return;
    sonBirak = null; hopSayac++; if (hopSayac % 3 === 0) konus('baska_yer');   // 3 dönüşte bir
    hoplar.push({ tip: tip, x0: x, y0: y, x1: hd.x, y1: hd.y, t0: zaman, sure: 0.9, ses: false });
    fezaAn = { poz: 'dusun', t: 0, sure: 1.0 };
  }
  function hopCiz(c) {
    if (!hoplar.length) return;
    var a = A();
    for (var i = hoplar.length - 1; i >= 0; i--) {
      var h = hoplar[i], p = (zaman - h.t0) / h.sure;
      if (p >= 1 || durum !== 'kur') { if (p >= 1 && durum === 'kur') sesCal('plop', 0.3); hoplar.splice(i, 1); continue; }
      var e = p * p * (3 - 2 * p), x = h.x0 + (h.x1 - h.x0) * e, y = h.y0 + (h.y1 - h.y0) * e - Math.sin(Math.PI * p) * eh * 0.12; if (y < eh * 0.06) y = eh * 0.06;
      var sc = 1 + 0.18 * Math.sin(Math.PI * p);
      c.save(); c.globalAlpha = 0.95; c.translate(x, y); c.scale(sc, sc);
      if (a && a.ikonCiz) a.ikonCiz(c, tepsiBul(h.tip) || h.tip, 0, 0, 1);
      c.restore();
    }
  }
  O.tepsiSayi = function (tip) { var t = tepsiBul(tip); return t ? t.kalan : 0; };
  O.calistirVar = function (v) { calistirVar = !!v; };
  O.calistirHazir = function (v) { calistirHazir = !!v; };
  O.calistirBas = function () { return calistirBas(); };
  O.kazandi = function () { kazan(); };
  O.hoppala = function (x, y) { hoppala(x, y); };
  O.ipucu = function (x, y, r) { ipucuV = (x == null || x !== x) ? null : { x: x, y: y, r: r || 90 }; };
  O.ipucuSil = function () { ipucuV = null; };
  O.ipucuAcik = function () { return ipucuAcik; };
  O.gosterEl = function (x0, y0, x1, y1) { elV = (x0 == null) ? null : { x0: x0, y0: y0, x1: x1, y1: y1, t0: zaman }; };
  O.soyle = function (k, f) { return konus(k, f); };
  O.ses = sesCal;
  O.efekt = efekt;
  O.feza = function (poz, sure) { fezaAn = { poz: poz, t: 0, sure: sure || 1.6 }; };
  O.rnd = MF.rnd;
  O.kamera = kameraDik;
  O.ekranSahne = ekranSahne;
  O.no = 0; O.adaNo = 0; O.ada = null; O.bolum = null; O.deneme = 0; O.motor = null; O.dunya = null;
  O.simZaman = function () { return simZ; };
  O.durum = function () { return durum; };

  // ---------- bölüm akışı ----------
  function gecis() { try { global.EFEKT && EFEKT.sifirla && EFEKT.sifirla(); } catch (e) { hata('EFEKT.sifirla', e); } }
  function bolumBitir() {   // çıkış temizliği
    if (ada && adaDurum !== undefined) { try { birak(); } catch (e) {} adaCagir('temizle'); }
    ada = null; bolum = null; adaDurum = null; tutma = null; O.tutulan = null;
    try { global.SES && SES.durdur && SES.durdur(); } catch (e) {}
  }
  function bolumBasla(no) {
    no = Math.round(+no) || 1;
    toplamHesapla();
    if (no < 1) no = 1; if (no > TOPLAM) no = TOPLAM;
    bolumBitir();
    bolumKimlik++;
    var kimlik = bolumKimlik;
    bolumNo = no; adaNo = ((no - 1) % 5) + 1;
    ada = adaBul(Math.ceil(no / 5));
    bolum = null;
    if (ada && ada.bolumler) { for (var i = 0; i < ada.bolumler.length; i++) if (ada.bolumler[i].adNo === adaNo) bolum = ada.bolumler[i]; if (!bolum) bolum = ada.bolumler[adaNo - 1] || null; }
    deneme = 0; hoppalaT = -1; kazandiT = -1; calisT = 0; kurT = 0; bolumZ = 0; izler = {}; ogretBekle = null;
    tepsiL = []; calistirVar = false; calistirHazir = false; ipucuV = null; elV = null; ipucuAcik = false; ipucuGoruldu = false; fezaAn.sure = 0;
    oto = { faz: 0, t: 0, cagri: 0, bekle: 0 }; bos = { t: 0, n: 0, son: -99 };  hoplar = []; sonBirak = null;
    dunyaKur();
    O.no = bolumNo; O.adaNo = adaNo; O.ada = ada; O.bolum = bolum; O.deneme = 0;
    durum = 'kur';
    gecis();
    if (ada && typeof ada.baslat === 'function') { try { adaDurum = ada.baslat(adaNo, O); } catch (e) { hata('ada.baslat', e); adaDurum = null; } }
    OLAY.emit('bolumBasladi', { no: bolumNo, adaNo: adaNo, ada: ada ? ada.id : null });
    if (bolum && bolum.sesler) {
      var devam = function () {
        if (kimlik !== bolumKimlik || !bolum || !bolum.sesler.ogret) return;
        ogretBekle = { kimlik: kimlik, t: simZ + 0.45 };   // duvar saati değil, fizik saati (yavaş cihazda da aynı sıra)
      };
      var ok = konus(bolum.sesler.giris, devam);
      if (ok === false) devam();
    }
  }
  function calistirBas() {
    if (durum !== 'kur') return false;
    if (!calistirVar) { bosCalistir(); return true; }
    calistir(); return true;
  }
  // hiçbir şey koymadan 'çalıştır' (ya da gidiş düğmesi) basılınca: deneme sayılır, Feza düşünür, el hemen ilk doğru parçayı gösterir
  function bosCalistir() {
    if (durum !== 'kur' || !bolum) return;
    deneme++; O.deneme = deneme; bos.t = 0; ipucuAcik = true;
    OLAY.emit('bosDeneme', { no: bolumNo, deneme: deneme });
    elV = null; ipucuV = null;
    yardimGoster();
    fezaAn = { poz: 'dusun', t: 0, sure: 1.6 };
    if (bolum.sesler && bolum.sesler.ipucu && deneme % 2 === 1) konus(bolum.sesler.ipucu); else konus('once_koyalim');
  }
  function calistir() {
    if (durum !== 'kur') return;
    birak(); sonBirak = null;
    durum = 'calis'; calisT = 0; elV = null;
    sesCal('calistir');
    adaCagir('calistir');
    OLAY.emit('calisti');
  }
  function hoppala(x, y) {
    if (durum !== 'kur' && durum !== 'calis') return;
    durum = 'hoppala'; hoppalaT = 0; deneme++; O.deneme = deneme;
    birak();
    efekt('hoppala', x == null ? W0 / 2 : x, y == null ? H0 / 2 : y);
    fezaAn = { poz: 'sasir', t: 0, sure: 1.3 };
    OLAY.emit('hoppala', { no: bolumNo, deneme: deneme });
  }
  function sifirla() {   // hoppala sonrası kuruluma dönüş
    sonBirak = null;
    durum = 'kur'; hoppalaT = -1; calisT = 0; kurT = 0;
    oto.faz = 0; oto.t = 0;
    adaCagir('sifirla');
    var esik = bolum && bolum.ipucuSonra > 0 ? bolum.ipucuSonra : 2;
    if (deneme >= esik) {
      var ilk = !ipucuAcik; ipucuAcik = true;
      adaCagir('ipucu');
      if ((ilk || (deneme - esik) % 2 === 0) && bolum && bolum.sesler) konus(bolum.sesler.ipucu);
      fezaAn = { poz: 'goster', t: 0, sure: 2.5 };
    } else fezaAn = { poz: 'dusun', t: 0, sure: 1.4 };
    gecis();
    OLAY.emit('sifirlandi', { no: bolumNo });
  }
  function kazan() {
    if (durum !== 'kur' && durum !== 'calis') return;
    durum = 'kazandi'; kazandiT = 0; hoppalaT = -1; ipucuV = null; elV = null;
    birak();
    var adaBitti = adaNo === 5;
    trSonuc = 'bolum';
    try { var tt = T(); if (tt && tt.bolumBitti) trSonuc = tt.bolumBitti(bolumNo) || 'bolum'; } catch (e) { hata('TREN.bolumBitti', e); }
    if (kazanilan.indexOf(bolumNo) < 0) { kazanilan.push(bolumNo); MF.yaz('kazanilan', kazanilan); }
    sonKazanilan = bolumNo; sonAdaBitti = adaBitti;
    try { global.EFEKT && EFEKT.kutla && (bolumNo > 50 ? EFEKT.kutla(undefined, undefined, ada ? ada.id : undefined, bolumNo) : EFEKT.kutla()); } catch (e) { hata('EFEKT.kutla', e); }
    sesCal('kazandi');
    if (bolum && bolum.sesler) konus(bolum.sesler.bitis);
    OLAY.emit('kazandi', { no: bolumNo, adaNo: adaNo, ada: ada ? ada.id : null, adaBitti: adaBitti });
  }
  function sonraki() {
    var n = bolumNo + 1;
    if (durum === 'baslik' || durum === 'harita') return;
    if (n > TOPLAM || (trSonuc === 'final' && bolumNo >= TOPLAM && !B.oto)) { bolumBitir(); durum = 'bitti'; gecis(); try { var tf = T(); if (tf && tf.final) tf.final(); } catch (e) { hata('TREN.final', e); } OLAY.emit('bitti'); return; }
    if (adaNo === 5 && !B.oto) { haritaya(); return; }   // ada bitti: tren haritası (vagon eklenir)
    bolumBasla(n);
  }
  function haritaya() {
    bolumBitir(); durum = 'harita'; gecis();
    try { var th = T(); if (th && th.harita) th.harita(); } catch (e) { hata('TREN.harita', e); }
    OLAY.emit('harita', { son: sonKazanilan, adaBitti: sonAdaBitti });
  }
  function basliga() { bolumBitir(); durum = 'baslik'; try { var tb = T(); if (tb && tb.baslik) tb.baslik(); } catch (e) { hata('TREN.baslik', e); } OLAY.emit('baslik'); }
  // TREN ekran geçişini kendisi başlatır (başlık→harita, harita↔final): durumu buna uydur
  function ekranAyarla(ad) {
    if (ad !== 'baslik' && ad !== 'harita' && ad !== 'bitti') return;
    if (durum !== 'baslik' && durum !== 'harita' && durum !== 'bitti') return;
    if (durum === ad) return;
    durum = ad; gecis();
    if (ad === 'harita') OLAY.emit('harita', { son: sonKazanilan, adaBitti: sonAdaBitti });
    else if (ad === 'bitti') OLAY.emit('bitti');
    else OLAY.emit('baslik');
  }
  OLAY.on('tren:ekran', ekranAyarla);
  function ilkCozulmemis() { toplamHesapla(); for (var i = 1; i <= TOPLAM; i++) if (kazanilan.indexOf(i) < 0) return i; return 1; }

  OLAY.on('arayuz', komutIsle);
  OLAY.on('tren', komutIsle);
  function komutIsle(v) {
    if (!v) return;
    try {
      switch (v.komut) {
        case 'basla': if (durum === 'baslik') haritaya(); break;
        case 'harita': case 'ev': haritaya(); break;
        case 'baslik': basliga(); break;
        case 'bolumSec': bolumBasla(v.no); break;
        case 'calistir': calistirBas(); break;
        case 'sifirla': if (durum === 'kur' || durum === 'calis') { birak(); sonBirak = null; adaCagir('sifirla'); durum = 'kur'; calisT = 0; gecis(); OLAY.emit('sifirlandi', { no: bolumNo }); } break;
        case 'sonraki': if (durum === 'kazandi') sonraki(); break;
        case 'tekrar': if (bolumNo) bolumBasla(bolumNo); break;
        case 'tepsidenAl': tepsidenAl(v.tip, v.x, v.y, v.id); break;
      }
    } catch (e) { hata('komut ' + v.komut, e); }
  }

  // ---------- fizik ----------
  function fizikAdim() {
    if (!motor) return;
    var bodies = M.Composite.allBodies(dunya);
    try { suUygula(bodies); ruzgarUygula(bodies); } catch (e) { hata('alanlar', e); }
    try { M.Engine.update(motor, ADIM); } catch (e) { hata('Engine.update', e); }
    simZ += ADIM / 1000; bolumZ += ADIM / 1000;
    for (var i = 0; i < bodies.length; i++) {
      var g = bodies[i];
      if (g.isStatic) continue;
      var v = g.velocity, sp = Math.sqrt(v.x * v.x + v.y * v.y);
      if (sp > VMAX) M.Body.setVelocity(g, { x: v.x * VMAX / sp, y: v.y * VMAX / sp });
      if (g.tutuluyor) { if (sp > 22) M.Body.setVelocity(g, { x: v.x * 22 / sp, y: v.y * 22 / sp }); M.Body.setAngularVelocity(g, g.angularVelocity * 0.9); }
      if (g.position.y > H0 + 1500 || g.position.x < -1500 || g.position.x > W0 + 1500 || g.position.y !== g.position.y) { M.Body.setVelocity(g, { x: 0, y: 0 }); M.Body.setStatic(g, true); }
    }
    adaCagir('guncelle', ADIM / 1000);
  }

  // ---------- güncelleme ----------
  function guncelle(dt) {
    zaman += dt;
    if (fezaAn.sure > 0) fezaAn.t += dt;
    if (durum === 'kur' || durum === 'calis' || durum === 'hoppala' || durum === 'kazandi') {
      var n = Math.min(24, Math.round(dt * 1000 * (B.hiz || 1) / ADIM + birikim));
      birikim = dt * 1000 * (B.hiz || 1) / ADIM + birikim - n;
      if (birikim < 0) birikim = 0;
      var j = 0;
      for (; j < n; j++) fizikAdim();
      if (ogretBekle && simZ >= ogretBekle.t) { var ob = ogretBekle; ogretBekle = null; try { if (ob.kimlik === bolumKimlik && durum === 'kur' && bolum && bolum.sesler) konus(bolum.sesler.ogret); } catch (e) { hata('ogret', e); } }
      var sdt = j * ADIM / 1000;
      if (durum === 'calis') calisT += sdt;
      else if (durum === 'kur') kurT += sdt;
      else if (durum === 'hoppala') { hoppalaT += sdt; if (hoppalaT >= 1.2) sifirla(); }
      else if (durum === 'kazandi') { kazandiT += sdt; if (B.oto && kazandiT > 1.5) sonraki(); }
      if (B.oto) otoGuncelle(sdt);
    }
    try { if (sonBirak && sonBirak.g && sonBirak.g.position) { var sp = sonBirak.g.position; sonBirak.x = sp.x * K.s + K.ox; sonBirak.y = sp.y * K.s + K.oy; } if (sonBirak && zaman - sonBirak.t > 6) sonBirak = null; } catch (e) { hata('sonBirak', e); }
    try { bosta(dt); } catch (e) { hata('bosta', e); }
    try { global.EFEKT && EFEKT.guncelle && EFEKT.guncelle(dt); } catch (e) { hata('EFEKT.guncelle', e); }
  }
  // yardım göster: önce adanın kendi ipucusu (el/halka), olmadıysa tepsideki ilk parçadan sahneye el
  function yardimGoster() {
    var yapildi = false;
    if (ada && typeof ada.ipucu === 'function') { adaCagir('ipucu'); yapildi = !!(ipucuV || elV); }
    if (!yapildi) {
      var a = A(), ek = null, hx = null;
      try {
        if (calistirVar && calistirHazir && a && a.calistirNoktasi) { var cn = a.calistirNoktasi(); if (cn) { var cs = ekranSahne(cn.x, cn.y); ipucuV = { x: cs.x, y: cs.y, r: 90 }; yapildi = true; } }
        else if (a && a.tepsiNoktasi) {
          var tp = null; for (var i = 0; i < tepsiL.length; i++) if (tepsiL[i].kalan > 0) { tp = tepsiL[i]; break; }
          if (tp) { ek = a.tepsiNoktasi(tp.tip); if (ek) { var e0 = ekranSahne(ek.x, ek.y); elV = { x0: e0.x, y0: e0.y, x1: W0 * 0.55, y1: H0 * 0.45, t0: zaman }; yapildi = true; } }
        }
      } catch (e) { hata('bosta ipucu', e); }
    }
    ipucuGoruldu = ipucuGoruldu || yapildi;
    return yapildi;
  }
  // ---- boşta yardım: çocuk 15 sn dokunmazsa Feza gösterir (bölüm başına en çok 2 kez) ----
  function bosta(dt) {
    if (B.oto || !bolum) return;
    if (durum !== 'kur' || ptr || tutma) { bos.t = 0; return; }
    if (bos.son > -90 && zaman - bos.son > 9 && !ipucuAcik) { ipucuV = null; elV = null; bos.son = -99; }   // yardım ışığı bir süre sonra söner
    bos.t += dt;
    var bekle = adaNo === 1 ? 7 : 10;   // adanın ilk bölümünde 7 sn, ötekilerde 10; sonraki aralar uzar (10, 15, 20)
    if (bos.n >= 1) bekle = bos.n === 1 ? 10 : (bos.n === 2 ? 15 : 20);
    if (bos.t < bekle || bos.n >= 4) return;
    bos.t = 0; bos.n++; bos.son = zaman;
    fezaAn = { poz: 'goster', t: 0, sure: 4 };
    yardimGoster();
    if (bolum.sesler && bolum.sesler.ipucu) konus(bolum.sesler.ipucu);
  }
  function otoGuncelle(dt) {
    if (!bolumNo) return;
    if (durum === 'kur') {
      oto.t += dt;
      if (!ada || !bolum || typeof ada.oto !== 'function') { if (oto.t > 1) { otoAtlanan.push(bolumNo); sonraki(); } return; }
      if (oto.faz === 0 && oto.t > 0.5) {
        if (++oto.cagri > 4) { otoAtlanan.push(bolumNo); oto.faz = 3; sonraki(); return; }
        oto.faz = 1; oto.t = 0;
        adaCagir('oto');
      } else if (oto.faz === 1 && oto.t > 45) { oto.faz = 0; oto.t = 0.4; }   // hâlâ kurulumda: yeniden dene
    } else if (durum === 'calis' && bolumZ > 240) { otoAtlanan.push(bolumNo); sonraki(); }
  }

  // ---------- dokunma ----------
  function nokta(e) { var r = tuval.getBoundingClientRect(); return { x: (e.clientX - r.left) * (tuval.width / Math.max(1, r.width)), y: (e.clientY - r.top) * (tuval.height / Math.max(1, r.height)) }; }
  var yutulan = {}, basili = {}, ptr = null;
  function tepsidenAl(tip, x, y, id) {
    if ((durum !== 'kur' && durum !== 'calis') || !bolum) return false;
    if (O.tepsiSayi(tip) <= 0) return false;
    var s = ekranSahne(x, y);
    elV = null;
    ptr = { id: id, x0: x, y0: y, t0: zaman, hareket: true, tepsiden: true, yeni: true };
    bos.t = 0; ipucuV = ipucuAcik ? ipucuV : null;
    adaCagir('tepsidenAl', tip, s.x, s.y);
    if (tutma && tutma.govde && !tutma.govde.tepsiTip) tutma.govde.tepsiTip = tip;   // tepsiye geri bırakılırsa geri alınır
    ptr.tip = tip;
    return true;
  }
  function sahneOlay(tur, n, id) {
    var s = ekranSahne(n.x, n.y);
    if (tur === 'bas') {
      if (ptr || (durum !== 'kur' && durum !== 'calis' && durum !== 'kazandi')) return;
      ptr = { id: id, x0: n.x, y0: n.y, t0: zaman, hareket: false };
      elV = null; if (!ipucuAcik) ipucuV = null;
      adaCagir('dokun', 'bas', s.x, s.y);
    } else if (ptr && ptr.id === id) {
      if (durum === 'hoppala') { if (tur === 'birak') ptr = null; return; }
      if (tur === 'surukle') {
        if (!ptr.hareket && Math.hypot(n.x - ptr.x0, n.y - ptr.y0) > 14 * dpr) ptr.hareket = true;
        adaCagir('dokun', 'surukle', s.x, s.y);
      } else {
        var tik = !ptr.hareket && !ptr.tepsiden && zaman - ptr.t0 < 0.5;
        var tg = tutma ? tutma.govde : null, bandaMi = false;
        try { var ar = A(); bandaMi = !!(ar && ar.tepsideMi && ar.tepsideMi(n.x, n.y)); } catch (e) { hata('tepsideMi', e); }
        sonBirak = { t: zaman, x: n.x, y: n.y, bant: bandaMi, tip: ptr.tepsiden ? ptr.tip : ((tg && tg.tepsiTip) || null), g: tg };
        var artis0 = artisSay;
        adaCagir('dokun', 'birak', s.x, s.y);
        if (tik) adaCagir('dokun', 'tik', s.x, s.y);
        if (bandaMi && tg && tg.tepsiTip && tepsiBul(tg.tepsiTip) && (durum === 'kur' || durum === 'calis') && !tg.tepsiyeDondu) {   // tepsiye bırakıldı: geri al
          tg.tepsiyeDondu = true;
          O.cikar(tg); if (artisSay === artis0) O.tepsiArtir(tg.tepsiTip); sesCal('birak');
        }
        if (ptr.tepsiden) { try { var ar2 = A(); if (ar2 && ar2.dokun) ar2.dokun('birak', n.x, n.y, id); } catch (e) { hata('ARAYUZ.dokun birak', e); } }
        ptr = null;
      }
    }
  }
  function ekranDokun(tur, n, id) {   // başlık / harita / bitti
    var t = T(), yut = false;
    try { if (t && t.dokun) yut = t.dokun(tur, n.x, n.y, id, { durum: durum, K: K, ew: ew, eh: eh }) === true; } catch (e) { hata('TREN.dokun', e); }
    if (yut || (t && t.ciz)) return;
    // yedek: TREN yoksa
    if (tur !== 'birak') return;
    if (durum === 'baslik') { haritaya(); return; }
    if (durum === 'bitti') { haritaya(); return; }
    var kol = 10, satir = Math.ceil(TOPLAM / kol), cell = Math.min(ew / (kol + 2), eh / (satir + 2));
    for (var r = 0; r < satir; r++) for (var c = 0; c < kol; c++) {
      var cx = ew / 2 + (c - (kol - 1) / 2) * cell, cy = eh * 0.16 + r * cell * 1.05;
      if (r * kol + c < TOPLAM && Math.hypot(n.x - cx, n.y - cy) < cell * 0.45) { bolumBasla(r * kol + c + 1); return; }
    }
  }
  function dokunOlay(tur, e) {
    try {
      if (e.cancelable) e.preventDefault();
      var n = nokta(e), id = e.pointerId;
      if (tur === 'bas') { basili[id] = 1; bos.t = 0; } else if (!basili[id]) return;
      if (tur === 'birak') delete basili[id];
      if (tur === 'bas') { try { global.SES && SES.ac && SES.ac(); } catch (x) {} }
      if (durum === 'baslik' || durum === 'harita' || durum === 'bitti') { ekranDokun(tur, n, id); return; }
      var benim = ptr && ptr.id === id;
      if (!benim) {
        var a = A(), yut = false;
        try { if (a && a.dokun) yut = a.dokun(tur, n.x, n.y, id) === true; } catch (x) { hata('ARAYUZ.dokun', x); }
        if (ptr && ptr.id === id) { yut = false; if (ptr.yeni) { ptr.yeni = false; return; } }   // tepsidenAl ile parmak bize geçti
        if (yut) { if (tur === 'bas') yutulan[id] = 1; if (tur === 'birak') delete yutulan[id]; return; }
        if (yutulan[id] && tur !== 'bas') { if (tur === 'birak') delete yutulan[id]; return; }
      }
      sahneOlay(tur, n, id);
    } catch (x) { hata('dokun ' + tur, x); }
  }
  tuval.addEventListener('pointerdown', function (e) { try { tuval.setPointerCapture && tuval.setPointerCapture(e.pointerId); } catch (x) {} dokunOlay('bas', e); });
  tuval.addEventListener('pointermove', function (e) { dokunOlay('surukle', e); });
  tuval.addEventListener('pointerup', function (e) { dokunOlay('birak', e); });
  tuval.addEventListener('pointercancel', function (e) { dokunOlay('birak', e); });
  global.addEventListener('keydown', function (e) {
    try {
      if (e.key === 'Enter' || e.key === ' ') { if (durum === 'baslik') haritaya(); else calistirBas(); }
      else if (e.key === 'Escape' && (durum === 'kur' || durum === 'calis' || durum === 'kazandi')) haritaya();
      else if (e.key === 'n' && durum === 'kazandi') sonraki();
    } catch (x) { hata('klavye', x); }
  });

  // ---------- çizim ----------
  var fezaSon = null;
  function fezaPoz() {
    if (durum === 'kazandi' || durum === 'bitti') return 'sevin';
    if (durum === 'hoppala') return 'sasir';
    if (fezaAn.sure > 0 && fezaAn.t < fezaAn.sure && fezaAn.poz) return fezaAn.poz;
    if (tutma) return 'dusun';
    if (durum === 'calis') return 'goster';
    return (zaman % 9 > 6) ? 'dusun' : 'bekle';
  }
  function durumVerisi() {
    var tepsi = tepsiL.map(function (t) { return { tip: t.tip, adet: t.adet, kalan: t.kalan, ikon: t.ikon }; });
    return {
      durum: durum, ekran: ekranAdi(), bolum: bolumNo, no: bolumNo, adaNo: adaNo, ada: ada, adaId: ada ? ada.id : null, adaSira: ada ? ada.sira : 0,
      tepsi: tepsi, calistirVar: calistirVar, calistirHazir: calistirHazir && durum === 'kur', calisiyor: durum === 'calis',
      deneme: deneme, kazanilan: kazanilan.slice(), kazandi: durum === 'kazandi', kazandiT: kazandiT, hoppala: durum === 'hoppala', hoppalaT: hoppalaT,
      ipucu: (durum === 'kur' || durum === 'calis') ? ipucuV : null, el: (durum === 'kur' || durum === 'calis') ? elV : null, elT: elV ? zaman - elV.t0 : 0,
      ipucuAcik: ipucuAcik, tutulan: !!tutma, K: K, bolumSayisi: toplamHesapla(), oto: !!B.oto, sonKazanilan: sonKazanilan, adaBitti: sonAdaBitti,
      hepsiAcik: !!B.hepsiAcik, adalar: global.ADALAR
    };
  }
  function ekranAdi() { return durum === 'baslik' ? 'baslik' : durum === 'harita' ? 'harita' : durum === 'bitti' ? 'bitti' : 'bolum'; }
  function yedekEkran(c, d) {
    var g = c.createLinearGradient(0, 0, 0, eh); g.addColorStop(0, '#79c4e6'); g.addColorStop(1, '#e8f4e0');
    c.fillStyle = g; c.fillRect(0, 0, ew, eh);
    c.textAlign = 'center'; c.fillStyle = '#3b2312'; c.font = 'bold ' + Math.round(eh * 0.07) + 'px sans-serif';
    if (durum === 'baslik' || durum === 'bitti') { c.fillText("FEZA'NIN KEŞİF TRENİ", ew / 2, eh * 0.45); return; }
    var kol = 10, satir = Math.ceil(TOPLAM / kol), cell = Math.min(ew / (kol + 2), eh / (satir + 2));
    c.font = 'bold ' + Math.round(cell * 0.35) + 'px sans-serif';
    for (var r = 0; r < satir; r++) for (var cc = 0; cc < kol; cc++) {
      var no = r * kol + cc + 1, cx = ew / 2 + (cc - (kol - 1) / 2) * cell, cy = eh * 0.16 + r * cell * 1.05;
      if (no > TOPLAM) break;
      c.fillStyle = kazanilan.indexOf(no) >= 0 ? '#ffd35a' : '#fff'; c.beginPath(); c.arc(cx, cy, cell * 0.4, 0, 7); c.fill();
      c.fillStyle = '#3b2312'; c.fillText(String(no), cx, cy + cell * 0.12);
    }
  }
  function ciz() {
    var c = ctx, a = A(), t = T(), d = durumVerisi();
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (durum === 'baslik' || durum === 'harita' || durum === 'bitti') {
      var ok = false;
      try {
        if (t && t.ciz) { t.ciz(c, ew, eh, durum); ok = true; }
        else if (t && durum === 'baslik' && t.baslik) { t.baslik(c, ew, eh, d, zaman); ok = true; }
        else if (t && durum === 'harita' && t.harita) { t.harita(c, ew, eh, d, zaman); ok = true; }
      } catch (e) { hata('TREN.ciz', e); ok = true; }
      if (!ok) yedekEkran(c, d);
      c.setTransform(1, 0, 0, 1, 0, 0);
      return;
    }
    // arka plan (tüm ekran)
    var bg = false;
    try { if (ada && ada.arkaPlan) { ada.arkaPlan(c, ew, eh, K, zaman); bg = true; } } catch (e) { hata('ada.arkaPlan', e); }
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (!bg) { c.fillStyle = YEDEK_RENK; c.fillRect(0, 0, ew, eh); }
    // sahne
    c.setTransform(K.s, 0, 0, K.s, K.ox, K.oy);
    if (ada && ada.ciz) { c.save(); try { ada.ciz(adaDurum, c, O); } catch (e) { hata('ada.ciz', e); } c.restore(); }
    c.setTransform(K.s, 0, 0, K.s, K.ox, K.oy);
    try { global.EFEKT && EFEKT.ciz && EFEKT.ciz(c); } catch (e) { hata('EFEKT.ciz', e); }
    c.setTransform(1, 0, 0, 1, 0, 0);
    try {
      if (global.FEZA && FEZA.ciz) {
        var po = fezaPoz();
        if (po !== fezaSon && FEZA.poz) { FEZA.poz(po); fezaSon = po; }
        var KF = K;
        if (eh > ew * 1.1) {   // dikey: Feza sahnenin alt-sol köşesinde, tepsinin hemen üstündeki boş şeritte, biraz küçük
          var bf = Math.max(90, Math.min(eh * 0.115, ew * 0.2)), sf = bf / 330;
          var yf = eh - tepsiH() - Math.max(4, eh * 0.004), xf = Math.max(bf * 0.3 + 6, ew * 0.045);
          KF = { s: sf, ox: xf - 170 * sf, oy: yf - 975 * sf };
        }
        FEZA.ciz(c, ew, eh, KF);
      }
    } catch (e) { hata('FEZA.ciz', e); }
    c.setTransform(1, 0, 0, 1, 0, 0);
    try { global.EFEKT && EFEKT.cizEkran && EFEKT.cizEkran(c, ew, eh, zaman); } catch (e) { hata('EFEKT.cizEkran', e); }
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (a && a.ciz) { try { a.ciz(c, ew, eh, d, zaman); } catch (e) { hata('ARAYUZ.ciz', e); } }
    c.setTransform(1, 0, 0, 1, 0, 0);
    try { hopCiz(c); } catch (e) { hata('hopCiz', e); }
    c.setTransform(1, 0, 0, 1, 0, 0);
  }

  // ---------- döngü ----------
  var kamT = 0;
  function kare(t) {
    if (++kamT % 30 === 0) { try { kamera(); } catch (e) { hata('kamera', e); } }
    var t0 = (global.performance && performance.now()) || Date.now();
    var dt = sonT ? Math.min(0.05, Math.max(0, (t - sonT) / 1000)) : 1 / 60; sonT = t;
    try { guncelle(dt); } catch (e) { hata('guncelle', e); }
    try { ciz(); } catch (e) { hata('ciz', e); }
    var t1 = (global.performance && performance.now()) || Date.now();
    kareMs = kareMs * 0.9 + (t1 - t0) * 0.1;
    global.requestAnimationFrame(kare);
  }

  // ---------- dışa açık ----------
  OY.toplam = function () { return toplamHesapla(); };
  OY.bilgi = function () {
    return { toplam: TOPLAM, durum: durum, ekran: ekranAdi(), no: bolumNo, ada: ada ? ada.id : null, adaNo: adaNo, deneme: deneme, kazanilan: kazanilan.slice(), otoAtlanan: otoAtlanan.slice(),
      hatalar: (MF.hatalar || []).slice(), kareMs: Math.round(kareMs * 100) / 100, govde: (M && dunya) ? M.Composite.allBodies(dunya).length : 0,
      calisT: Math.round(calisT * 10) / 10, bolumZ: Math.round(bolumZ * 10) / 10, tutulan: !!tutma, ipucuAcik: ipucuAcik, ipucu: !!(ipucuAcik || ipucuGoruldu || ipucuV || elV), tepsi: tepsiL.map(function (t) { return { tip: t.tip, adet: t.adet, kalan: t.kalan }; }) };
  };
  OY.kamera = kameraDik;
  OY.basla = bolumBasla;
  OY.simZaman = function () { return simZ; };
  OY.durum = function () { return durum; };
  OY.ekranAyarla = ekranAyarla; OY.harita = haritaya; OY.baslik = basliga; OY.sonraki = sonraki; OY.calistir = calistirBas; OY.ortam = O; OY.ilkCozulmemis = ilkCozulmemis;
  OY.ekranSahne = ekranSahne; OY.kazanilanlar = function () { return kazanilan.slice(); };

  global.addEventListener('resize', boyutla);
  global.addEventListener('orientationchange', function () { setTimeout(boyutla, 200); });
  boyutla();
  if (B.bolum) bolumBasla(B.bolum);
  else if (B.oto) bolumBasla(1);
  else if (B.harita || B.atla) { durum = 'harita'; try { var t0h = T(); if (t0h && t0h.harita) t0h.harita(); } catch (e) { hata('TREN.harita', e); } }
  else durum = 'baslik';
  global.requestAnimationFrame(kare);
})(window);
