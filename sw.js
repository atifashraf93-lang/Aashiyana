/* Aashiyana service worker (website copy only; the Android app turns it off).
   Same-site files: network first, cache as fallback, so new versions show at once.
   Other sites (GitHub update check, stats) are never cached. */
var VERSION = 'aashiyana-v8';
var SHELL = ['./', 'index.html', 'art.js', 'data.js', 'plants2.js', 'recipes1.js', 'recipes2.js', 'dishart.js', 'photocredits.js', 'photos.js', 'extras.js', 'img/hero-home.jpg', 'fonts/nastaliq-arabic.woff2', 'fonts/nunito-latin.woff2', 'remote.js', 'app.js', 'kitchen.js', 'manifest.webmanifest', 'icon.svg'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(SHELL); }).catch(function () { /* partial cache is fine */ }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== VERSION; }).map(function (x) { return caches.delete(x); })); })
    .then(function () { return self.clients.claim(); })
    .then(function () { return self.clients.matchAll({ type: 'window' }); })
    .then(function (cs) { cs.forEach(function (c) { try { c.navigate(c.url); } catch (er) { /* ignore */ } }); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(fetch(r).then(function (res) {
    if (res && res.ok) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(r, copy); }); }
    return res;
  }).catch(function () { return caches.match(r).then(function (hit) { return hit || caches.match('index.html'); }); }));
});
