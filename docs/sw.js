/* Hisaabat offline cache. Online: always the newest files (so iPhone updates arrive at once).
   Offline: the last saved copy. */
var C = 'hisaabat-2.1.2';
var FILES = ['./', 'index.html', 'style.css', 'app.js', 'icon.svg', 'icon-180.png', 'icon-192.png', 'manifest.webmanifest', 'fonts/Rajdhani-Medium.ttf', 'fonts/Rajdhani-SemiBold.ttf', 'fonts/Rajdhani-Bold.ttf', 'fonts/Orbitron.ttf', 'cars/prius.webp', 'cars/auris.webp', 'sounds/engine-start.mp3', 'sounds/engine-idle.mp3'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(C).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== C; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.indexOf('/android/') >= 0) return;
  var font = u.pathname.indexOf('/fonts/') >= 0 || u.pathname.indexOf('/cars/') >= 0 || u.pathname.indexOf('/sounds/') >= 0 || /\.png$/.test(u.pathname);
  e.respondWith(caches.open(C).then(function (c) {
    return c.match(e.request, { ignoreSearch: true }).then(function (hit) {
      if (font && hit) return hit; /* fonts and icons never change: use the saved copy */
      return fetch(e.request, { cache: 'no-cache' }).then(function (r) { if (r && r.ok) c.put(e.request, r.clone()); return r; }).catch(function () { return hit; });
    });
  }));
});
