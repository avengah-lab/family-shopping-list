// A small helper ("service worker") that sits between the app and the internet.
//
// - The app's own files: always ask GitHub for the newest copy first, so every
//   update shows up the next time the app is opened. The saved copy is only
//   used when there's no signal, so the app still opens in the supermarket.
// - Library files (Firebase, the QR code maker): their addresses include a
//   version number and never change, so the saved copy is used straight away.
//
// The shopping list itself isn't handled here: Firebase keeps its own copy.

const CACHE = 'shopping-list-v1';
const LIBRARIES = ['https://www.gstatic.com/firebasejs/', 'https://cdn.jsdelivr.net/npm/'];

// The page itself loads before this helper starts, so save the app's
// files straight away: then it opens without signal from the start.
const APP_FILES = [
  './', 'style.css', 'app.js', 'store.js', 'firebase-store.js', 'family.js', 'emoji.js',
  'config.js', 'icon.svg', 'icon-192.png', 'apple-touch-icon.png', 'manifest.json',
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then((cache) => Promise.all(APP_FILES.map(async (file) => {
    const address = new URL(file, self.registration.scope).href;
    try {
      const response = await fetch(address, { cache: 'no-cache' });
      if (response.ok) await cache.put(address, response);
    } catch { /* no signal right now: it gets saved on the next open */ }
  }))));
});
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  if (request.url.startsWith(self.registration.scope)) {
    event.respondWith(newestFirst(request));
  } else if (LIBRARIES.some((start) => request.url.startsWith(start))) {
    event.respondWith(savedFirst(request));
  }
});

async function newestFirst(request) {
  const cache = await caches.open(CACHE);
  const address = request.url.split('#')[0];
  try {
    // "no-cache" makes the phone check with GitHub instead of reusing an old copy.
    const response = await fetch(address, { cache: 'no-cache' });
    if (response.ok) await cache.put(address, response.clone());
    return response;
  } catch (error) {
    const saved = await cache.match(address, { ignoreSearch: true });
    if (saved) return saved;
    throw error;
  }
}

async function savedFirst(request) {
  const cache = await caches.open(CACHE);
  const saved = await cache.match(request);
  if (saved) return saved;
  const response = await fetch(request);
  if (response.ok) await cache.put(request, response.clone());
  return response;
}
