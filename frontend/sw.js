/**
 * DAYSTAR UNITED FC - OFFLINE-FIRST PWA SERVICE WORKER
 * Caches core shell pages, stylesheets, scripts, and club crest assets
 * so supporters and officials can browse seamlessly even on low-bandwidth connections.
 */
const CACHE_NAME = 'daystar-fc-v2.11';
const CORE_ASSETS = [
  './',
  './index.html',
  './news.html',
  './fixtures.html',
  './standings.html',
  './squad.html',
  './academy.html',
  './portal.html',
  './404.html',
  './config.js',
  './public.js',
  './app.js',
  './public-style.css',
  './styles.css',
  './manifest.json',
  './llms.txt',
  './llms-full.txt',
  './ai.txt',
  './humans.txt',
  './feed.xml',
  './sitemap.xml',
  './robots.txt',
  './data/club-profile.json',
  './data/clubs-arua-city-zone.json',
  './data/season-2026-2027-fixtures.json',
  './data/season-2026-2027-fixtures.csv',
  './data/season-2026-2027.ics',
  './data/official-fixtures-2026-2027.html',
  './data/standings.json',
  './data/squad.json',
  './data/academy.json',
  './data/news.json',
  './data/faq.json',
  './assets/daystar-crest.svg',
  './assets/daystar-logo.png',
  './assets/favicon.png',
  './assets/icon-192.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  // Network-first for HTML pages so CMS/updates load fresh when online
  if (request.mode === 'navigate' || request.headers.get('accept')?.includes('text/html')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match('./404.html')))
    );
    return;
  }

  // Stale-while-revalidate for static assets (CSS, JS, images)
  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});
