const CACHE_NAME = 'lesekontext-v8';
const APP_SHELL = [
  './',
  './index.html',
  './styles/main.css',
  './data/goethe-b1-b2.js',
  './data/b1-a-c.js',
  './data/b1-d-f.js',
  './data/b1-g-k.js',
  './data/b1-l-p.js',
  './data/b1-q-s.js',
  './data/b1-t-z.js',
  './data/a1-a2-extra.js',
  './data/cefr-levels.js',
  './data/lg/meta.js',
  './data/book-lexicon.js',
  './data/lexicon-mann.js',
  './data/books/mog-1.js',
  './data/books/mog-2.js',
  './data/books/mog-3.js',
  './data/books/mog-4.js',
  './data/books/mog-5.js',
  './data/exercises.js',
  './js/local-dict.js',
  './js/demo-data.js',
  './js/storage.js',
  './js/tts.js',
  './js/ai-service.js',
  './js/pdf-processor.js',
  './js/app.js',
  './manifest.webmanifest',
  './assets/icon.svg',
  './assets/icon-192.png',
  './assets/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
