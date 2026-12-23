/* Jaringan dulu supaya pembaruan langsung terpakai; simpanan dipakai saat tidak ada internet. */
const CACHE = 'jurnal-react-v1';
self.addEventListener('install', (e) => e.waitUntil((async () => {
  const html = await (await fetch('./', { cache: 'reload' })).text(), assets = html.match(/assets\/[^"']+/g) || [];
  await (await caches.open(CACHE)).addAll(['./', 'manifest.webmanifest', 'icon-192.png', ...assets]);
  await self.skipWaiting();
})()));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('jurnal-') && x !== CACHE).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(CACHE).then((x) => x.put(e.request, c))); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('./'))));
});
