/* global VERSION, FILES -- filled in by offline/plugin.ts */
// Keeps a copy of the game on the device, so it opens without a connection.

// Other sites can share our origin, so only caches with this name are ours.
const PREFIX = 'vocab-shooter-';
const CACHE = PREFIX + VERSION;
const PAGE = 'index.html';
/** After this long a bad connection counts as none. */
const PATIENCE_MS = 3000;

self.addEventListener('install', (event) => {
  // Files with a hash in their name never change; the others must not come from the browser's old cache.
  const requests = FILES.map((file) => new Request(file, { cache: file.startsWith('assets/') ? 'default' : 'reload' }));
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(requests)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((names) => Promise.all(names.filter((name) => name.startsWith(PREFIX) && name !== CACHE).map((name) => caches.delete(name))))
    .then(() => self.clients.claim()));
});

/** The newest page when there is a connection, so updates arrive by themselves. */
async function openPage(request) {
  const saved = await caches.match(PAGE, { cacheName: CACHE });
  if (saved === undefined) return fetch(request);
  const patience = new Promise((resolve) => setTimeout(() => resolve(saved), PATIENCE_MS));
  // The host lets browsers keep pages for minutes; asking again costs little and brings updates at once.
  const fresh = fetch(request.url, { cache: 'no-cache' }).then((response) => (response.ok ? response : saved), () => saved);
  return Promise.race([fresh, patience]);
}

async function openFile(request) {
  const saved = await caches.match(request, { cacheName: CACHE, ignoreVary: true });
  if (saved !== undefined) return saved;
  const response = await fetch(request);
  // Parts that only some players need are kept once they were used.
  if (response.ok && request.url.includes('/assets/')) {
    const copy = response.clone();
    void caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => undefined);
  }
  return response;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  // Signing in and saving talk to other servers; those are none of our business.
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith(request.mode === 'navigate' ? openPage(request) : openFile(request));
});
