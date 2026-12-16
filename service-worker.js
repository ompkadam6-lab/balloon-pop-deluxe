const CACHE_NAME = 'balloon-pop-deluxe-v2';
const PRECACHE_URLS = [
  './',
  './index.html',
  './style.css',
  './game.js',
  './manifest.json',
  './icon.svg',
  './icon-180.png',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => Promise.all(
        cacheNames
          .filter((cacheName) => cacheName.startsWith('balloon-pop-deluxe-') && cacheName !== CACHE_NAME)
          .map((cacheName) => caches.delete(cacheName))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cachedResponse = await cache.match(request);
    if (cachedResponse) return cachedResponse;

    try {
      return await fetch(request);
    } catch (error) {
      if (request.mode === 'navigate') {
        const indexUrl = new URL('./index.html', self.registration.scope);
        const offlinePage = await cache.match(indexUrl.href);
        if (offlinePage) return offlinePage;
      }
      throw error;
    }
  })());
});
