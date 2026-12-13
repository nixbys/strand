/* Offline fallback: when a page cannot load, show offline.html. Register it from your pages with:
   if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js');
   Change VERSION when offline.html or its files change. */
const VERSION = 'offline-v1';
const FILES = ['/offline.html'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).catch(() => caches.match('/offline.html')));
});
