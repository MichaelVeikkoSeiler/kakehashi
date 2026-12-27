/* Wird beim Bauen mit Version und Dateiliste gefüllt. Lernstand und Werke liegen in IndexedDB und bleiben unberührt. */
const V = 'kakehashi-__VERSION__', DATEIEN = "__DATEIEN__";
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(DATEIEN.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('kakehashi-') && n !== V).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'weiter') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/api/')) return;
  e.respondWith(caches.open(V).then(async c => (await c.match(e.request.mode === 'navigate' ? 'index.html' : e.request, { ignoreSearch: true, ignoreVary: true })) || fetch(e.request)));
});
