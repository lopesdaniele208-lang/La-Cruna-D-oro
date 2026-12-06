// Cambia il numero di versione ogni volta che pubblichi una modifica
const CACHE = 'cruna-doro-v12';
const FILES = ['./', './index.html', './app.css', './manifest.json', './icon.svg',
  './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];

// Si salvano solo i file dell'app, i font e la libreria: mai i dati dei clienti
const EXTERNAL = ['https://fonts.googleapis.com', 'https://fonts.gstatic.com', 'https://cdn.jsdelivr.net'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE)
    .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys
      .filter((k) => k.startsWith('cruna-') && k !== CACHE)
      .map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Prima la rete (così gli aggiornamenti arrivano subito), la cache se sei offline
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const { origin } = new URL(e.request.url);
  if (origin !== self.location.origin && !EXTERNAL.includes(origin)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(e.request);
      if (res.ok || res.type === 'opaque') await cache.put(e.request, res.clone()).catch(() => {});
      return res;
    } catch (err) {
      return (await cache.match(e.request, { ignoreSearch: true })) || Response.error();
    }
  })());
});
