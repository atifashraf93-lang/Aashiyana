/* Real photographs, shipped inside the app (img/<key>.jpg) so they show offline.
   They come from Wikipedia / Wikimedia Commons under free licences; photocredits.js lists the photographer and licence.
   A drawing is shown underneath while a photo loads, and stays if a photo is missing. */
(function (root) {
  'use strict';
  var C = root.AASH_CREDITS || {};
  function has(key) { return !!C[key]; }
  function url(key) { return 'img/' + key + '.jpg'; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* html for a photo box: key = e.g. "plant-rose"; art = fallback svg; cls = extra classes */
  function box(key, art, cls) {
    var ok = has(key);
    return '<div class="ph' + (cls ? ' ' + cls : '') + '">' + (art || '') + (ok ? '<img src="' + url(key) + '" alt="" loading="lazy" decoding="async" onload="this.classList.add(\'on\');this.parentNode.classList.add(\'has\')" onerror="this.remove()">' : '') + '</div>';
  }
  function credit(key) {
    var c = C[key]; if (!c) return '';
    return '<div class="pcap">Photo: ' + esc(c[0]) + ' · ' + esc(c[1]) + ' · Wikimedia Commons</div>';
  }
  function credits() { return Object.keys(C).map(function (k) { return { key: k, a: C[k][0], l: C[k][1], f: C[k][2] }; }); }
  root.AashiyanaPhoto = { has: has, url: url, box: box, credit: credit, credits: credits, hydrate: function () { /* photos are local now */ } };
})(window);
