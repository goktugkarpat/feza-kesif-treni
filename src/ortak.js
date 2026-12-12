/* Feza'nın Keşif Treni — ortak araçlar (yönetici). Sözleşme: SPEC.md */
(function (global) {
  'use strict';
  var q = (global.location && global.location.search) || '';
  function bayrak(ad) { return new RegExp('[?&]' + ad + '(=|&|$)').test(q); }
  function deger(ad, v) { var m = q.match(new RegExp('[?&]' + ad + '=([^&]*)')); return m ? decodeURIComponent(m[1]) : v; }
  var MF = {
    W0: 1600, H0: 1000,
    bayrak: { sessiz: bayrak('sessiz'), atla: bayrak('atla'), oto: bayrak('oto'), bolum: +deger('bolum', 0) || 0, hiz: +deger('hiz', 1) || 1, sw0: bayrak('sw0'), hepsiAcik: bayrak('hepsiAcik'), harita: bayrak('harita') },
    hatalar: [],
    KAYIT: 'kesifTreni',               // localStorage anahtar öneki (yalnız bununla başlayanlar)
    clamp: function (v, a, b) { return v < a ? a : v > b ? b : v; },
    lerp: function (a, b, t) { return a + (b - a) * t; },
    ease: function (t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); },
    // tohumlu rastgele (aynı tohum → aynı dizi; her karede rastgele sayı yerine bunu kullan)
    rnd: function (seed) { var s = (seed >>> 0) || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; },
    hata: function (kaynak, e) {
      var m = kaynak + ': ' + (e && e.message ? e.message : String(e));
      if (MF.hatalar.length < 50 && MF.hatalar.indexOf(m) < 0) MF.hatalar.push(m);
      try { console.warn(m); } catch (x) {}
    },
    guvenli: function (kaynak, fn) { try { return fn(); } catch (e) { MF.hata(kaynak, e); } },
    oku: function (ad, v) { try { var s = localStorage.getItem(MF.KAYIT + ad); return s == null ? v : JSON.parse(s); } catch (e) { return v; } },
    yaz: function (ad, v) { try { localStorage.setItem(MF.KAYIT + ad, JSON.stringify(v)); } catch (e) {} }
  };
  var dinleyici = {};
  var OLAY = {
    on: function (ad, fn) { (dinleyici[ad] = dinleyici[ad] || []).push(fn); },
    off: function (ad, fn) { var l = dinleyici[ad]; if (l) { var i = l.indexOf(fn); if (i >= 0) l.splice(i, 1); } },
    emit: function (ad, veri) { var l = dinleyici[ad]; if (!l) return; l.slice().forEach(function (fn) { try { fn(veri); } catch (e) { MF.hata('OLAY ' + ad, e); } }); }
  };
  global.addEventListener && global.addEventListener('error', function (e) { MF.hata('sayfa', e.error || e.message); });
  global.MF = MF; global.OLAY = OLAY;
  global.ADALAR = global.ADALAR || [];      // her ada dosyası ADALAR.push({...}) yapar (SPEC.md §3)
})(window);
