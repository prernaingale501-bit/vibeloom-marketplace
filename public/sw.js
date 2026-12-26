const CACHE_NAME = 'vibeloom-site-v1';
const APP_ROOT = new URL('./', self.registration.scope).href;

async function storeResponse(cache, request, response) {
  await cache.put(request, response);
  const assetKeys = (await cache.keys()).filter((key) => key.url !== APP_ROOT);
  while (assetKeys.length > 100) await cache.delete(assetKeys.shift());
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    try {
      const response = await fetch(APP_ROOT, { cache: 'reload' });
      if (response.ok) await (await caches.open(CACHE_NAME)).put(APP_ROOT, response);
    } catch { /* the app can still install its worker while offline */ }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name.startsWith('vibeloom-site-') && name !== CACHE_NAME).map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await storeResponse(cache, APP_ROOT, response.clone());
        }
        return response;
      } catch {
        return (await caches.match(APP_ROOT)) || Response.error();
      }
    })());
    return;
  }

  if (/\.(?:js|css|woff2?|ttf|otf|svg|png|jpe?g|webp|ico)$/.test(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request);
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response.ok) await storeResponse(cache, request, response.clone());
        return response;
      } catch {
        return cached || Response.error();
      }
    })());
  }
});
