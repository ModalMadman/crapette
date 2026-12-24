// La crapette is one package. A new version is downloaded completely, then replaces the old one.
const VERSION = '2026-12-24.10';
const FILES = ["./", "index.html", "crapette.html", "cards.css", "cards.js", "kit.css", "kit.js", "icon.png", "manifest.webmanifest"];
self.addEventListener('install', e => e.waitUntil(caches.open('lacrapette-' + VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('lacrapette-') && k !== 'lacrapette-' + VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open('lacrapette-' + VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(hit => hit || fetch(e.request)));
});
