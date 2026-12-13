const CACHE = 'tram-ly-11-v4';
const ASSETS = [
  './', './index.html', './styles.css', './favicon.svg', './manifest.webmanifest',
  './data/content.js', './data/physics-exams.js',
  './js/state.js', './js/grading.js', './js/ui.js', './js/tools.js', './js/main.js',
  './assets/fonts/barlow-600-vi.woff2', './assets/fonts/barlow-600-latin.woff2',
  './assets/fonts/barlow-700-vi.woff2', './assets/fonts/barlow-700-latin.woff2',
  './assets/fonts/barlow-800-vi.woff2', './assets/fonts/barlow-800-latin.woff2',
  './assets/fonts/source-vi.woff2', './assets/fonts/source-latin-ext.woff2', './assets/fonts/source-latin.woff2'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
    if (response.ok && new URL(event.request.url).origin === self.location.origin) {
      const copy = response.clone();
      caches.open(CACHE).then(cache => cache.put(event.request, copy));
    }
    return response;
  }).catch(() => caches.match('./index.html'))));
});
