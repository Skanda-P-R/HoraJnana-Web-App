const CACHE_NAME = 'horajnana-v41';
const STATIC_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './apple-touch-icon.png',
  './favicon.ico',
  './assets/google-play-badge.png',
  './assets/apple-logo.png',
  './css/theme.css',
  './css/base.css',
  './css/components.css',
  './css/screens.css',
  './js/config.js',
  './js/i18n.js',
  './js/state.js',
  './js/api.js',
  './js/repository.js',
  './js/router.js',
  './js/app.js',
  './js/ui/common.js',
  './js/ui/components/vault.js',
  './js/ui/components/tutorial.js',
  './js/ui/login.js',
  './js/ui/home.js',
  './js/ui/panchanga.js',
  './js/ui/hora.js',
  './js/ui/solar.js',
  './js/ui/muhurta.js',
  './js/ui/transit.js',
  './js/ui/birth.js',
  './js/ui/matchmaking.js',
  './js/ui/locations.js',
  './js/ui/settings.js',
  './js/ui/licenses.js',
  './js/ui/privacy.js',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // Only cache static frontend assets (GET requests not targeting the API)
  if (event.request.method !== 'GET' || event.request.url.includes('/api/')) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
        }
        return networkResponse;
      })
      .catch(() => caches.match(event.request))
  );
});
