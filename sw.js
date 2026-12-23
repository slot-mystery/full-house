// Service worker: keeps a copy of the whole game on the device so it works offline.
// When online it fetches the newest files (so updates show up straight away);
// when offline, or if the network is slow, it uses the saved copy.
//
// If you add a file to the game, add it to FILES below too.

const CACHE = 'fullhouse-v17';
const FILES = [
  './',
  'index.html',
  'css/style.css',
  'js/symbols.js',
  'js/story.js',
  'js/state.js',
  'js/audio.js',
  'js/ui.js',
  'js/slots.js',
  'js/world.js',
  'js/bingo.js',
  'js/main.js',
  'manifest.webmanifest',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'art/bev.jpg',
  'art/bg-beach.jpg',
  'art/bg-bingo.jpg',
  'art/bg-hall.jpg',
  'art/bg-map.jpg',
  'art/bg-pier.jpg',
  'art/bg-pub.jpg',
  'art/bg-title.jpg',
  'art/colonel.jpg',
  'art/dotty.jpg',
  'art/intro-1.jpg',
  'art/intro-2.jpg',
  'art/intro-3.jpg',
  'art/intro-4.jpg',
  'art/intro-5.jpg',
  'art/jeeves.jpg',
  'art/nigel.jpg',
  'art/pike.jpg',
  'art/vicar.jpg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function fromCache(request) {
  return caches.match(request, { ignoreSearch: true }).then(hit =>
    hit || (request.mode === 'navigate' ? caches.match('index.html') : undefined));
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

  const fromNetwork = fetch(request, { cache: 'no-cache' }).then(response => {
    if (response.ok) {
      const copy = response.clone();
      caches.open(CACHE).then(cache => cache.put(request, copy));
    }
    return response;
  });

  // Give the network 3 seconds, then use the saved copy (if there isn't one, keep waiting).
  const timeout = new Promise(resolve => setTimeout(resolve, 3000))
    .then(() => fromCache(request))
    .then(hit => hit || fromNetwork);

  event.respondWith(
    Promise.race([fromNetwork, timeout])
      .catch(() => fromCache(request))
      .then(response => response || Response.error())
  );
});
