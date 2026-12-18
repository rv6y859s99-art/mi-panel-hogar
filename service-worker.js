/* NEXO Service Worker · GitHub Pages compatible */
const APP_BASE = new URL(self.registration.scope);
const CACHE_NAME = 'nexo-shell-v1.1.0';
const SHELL = [
  new URL('./', APP_BASE).href,
  new URL('index.html', APP_BASE).href,
  new URL('manifest.json', APP_BASE).href,
  new URL('nexo-icon.png', APP_BASE).href,
  new URL('nexo-icon-180.png', APP_BASE).href,
  new URL('nexo-icon-512.png', APP_BASE).href
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('nexo-shell-') && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then(response =>
      caches.open(CACHE_NAME).then(cache => cache.put(request, response.clone())).then(() => response)
    ).catch(() => caches.match(request).then(cached => cached || caches.match(new URL('./', APP_BASE).href))));
    return;
  }
  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
    if (response && response.ok) {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
    }
    return response;
  })));
});

