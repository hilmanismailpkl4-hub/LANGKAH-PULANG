/**
 * Service Worker Otomatis Senyap (Network-First + Offline Asset Cache Terukur) untuk LANGKAH PULANG.
 * Siap untuk instalasi PWA & Google Play Store TWA:
 * - index.html selalu Network-First agar update terbaru langsung aktif otomatis, namun tetap bisa dibuka offline.
 * - Aset ter-hash (/assets/*) & ikon manifest disimpan cepat dengan batas otomatis (maks 42 entri) agar hemat memori HP.
 */
const RUNTIME_CACHE = 'langkah-pulang-live-v2';
const STATIC_SHELL = ['/favicon.svg', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(RUNTIME_CACHE)
      .then((cache) => cache.addAll(STATIC_SHELL))
      .catch(() => {}),
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k !== RUNTIME_CACHE).map((k) => caches.delete(k)));
      await self.clients.claim();
    })(),
  );
});

async function trimCache(cache, maxItems) {
  const reqs = await cache.keys();
  if (reqs.length <= maxItems) return;
  const excess = reqs.length - maxItems;
  for (let i = 0; i < excess; i++) {
    await cache.delete(reqs[i]);
  }
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate' || url.pathname === '/' || url.pathname === '/index.html') {
    event.respondWith(
      fetch(req, { cache: 'no-store' })
        .then((res) => {
          const copy = res.clone();
          caches.open(RUNTIME_CACHE).then((c) => c.put('/index.html', copy)).catch(() => {});
          return res;
        })
        .catch(() => caches.match('/index.html')),
    );
    return;
  }

  if (url.pathname.startsWith('/assets/') || STATIC_SHELL.includes(url.pathname)) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches
              .open(RUNTIME_CACHE)
              .then(async (c) => {
                await c.put(req, copy);
                await trimCache(c, 42);
              })
              .catch(() => {});
          }
          return res;
        });
      }),
    );
  }
});
