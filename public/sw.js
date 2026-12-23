// Bump the number on EVERY deploy, including art-only changes. Keep the prefix: old caches are found by it.
const CACHE = 'boardwalk-bets-shell-v50';
const SHELL = [
  './',
  './styles.css',
  './manifest.webmanifest',
  './src/core/startup.js',
  './src/core/app.js',
  './src/core/game.js',
  './src/core/storage.js',
  './src/core/content.js',
  './src/slots/tennessee.js',
  './src/world/npcs.js',
  './src/brawl/brawl.js',
  './src/world/heroes.js',
  './src/audio/audio.js',
  './src/audio/music.js',
  './src/audio/voice.js',
  './src/audio/voice-files.js',
  './assets/voices/manifest.json',
  './assets/music/tracks.json',
  './src/slots/symbols.js',
  './src/slots/bonus-ui.js',
  './src/slots/cabinet-ui.js',
  './src/world/world-campaign.js',
  './src/world/world-maps.js',
  './src/world/pier-shop.js',
  './src/world/christmas.js',
  './src/world/card-games.js',
  './src/world/card-tables.js',
  './src/world/ship-bar.js',
  './src/world/vault-roulette.js',
  './src/core/focus-nav.js',
  './assets/slots.json',
  './assets/fonts/dm-sans-latin-400-normal.woff2',
  './assets/fonts/dm-sans-latin-500-normal.woff2',
  './assets/fonts/dm-sans-latin-600-normal.woff2',
  './assets/fonts/dm-sans-latin-700-normal.woff2',
  './assets/fonts/playfair-display-latin-600-normal.woff2',
  './assets/fonts/playfair-display-latin-700-normal.woff2',
  './assets/fonts/playfair-display-latin-800-normal.woff2',
];
// Art that code or CSS names directly instead of through slots.json.
const EXTRA_ART = [
  '/assets/world/roulette-wheel-pro.png',
  '/assets/reference/eb0a74d1-a18a-45a6-a1a4-849278e7ceda.jpg',
  '/assets/icons/icon-192.png',
  '/assets/icons/icon-512.png',
  '/assets/icons/icon-maskable-512.png',
  '/assets/icons/apple-touch-icon.png',
  '/assets/icons/favicon-32.png',
];
// The update check, and the password page for a device whose password has changed.
const NETWORK_ONLY = new Set(['/sw.js', '/enter']);
const abs = path => new URL(path, self.location.href).href;
// A redirected or login response must never be stored as the game.
const storable = response => response.ok && !response.redirected && response.type === 'basic';

self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await Promise.all(SHELL.map(async path => {
    const response = await fetch(abs(path), { cache: 'no-cache' });
    if (!storable(response)) throw new Error(`${path} ${response.status}`);
    await cache.put(abs(path), response);
  }));
  // Do not block activation on all ~400 media files; warm them in the background after activate.
  await self.skipWaiting();
})()));

let filling = null;
function fillArt() {
  filling ??= collectArt().finally(() => { filling = null; });
  return filling;
}

async function collectArt() {
  const cache = await caches.open(CACHE);
  const { slots } = await (await cache.match(abs('./assets/slots.json'))).json();
  const sources = Object.values(slots).map(slot => slot.src).filter(src => src?.startsWith('/assets/'));
  const tracks = await (await cache.match(abs('./assets/music/tracks.json'))).json();
  const voices = await (await cache.match(abs('./assets/voices/manifest.json'))).json();
  const queue = [...new Set([...EXTRA_ART, ...sources, ...tracks.map(name => '/assets/music/' + name), ...voices.map(name => '/assets/voices/' + name + '.ogg')].map(abs))];
  const total = queue.length;
  let missing = 0;
  await Promise.all(Array.from({ length: 6 }, async () => {
    while (queue.length) {
      const url = queue.shift();
      if (await cache.match(url)) continue;
      try {
        const response = await fetch(url, { cache: 'no-cache' });
        if (!storable(response)) throw new Error(String(response.status));
        await cache.put(url, response);
      } catch {
        missing++;
      }
    }
  }));
  return { total, missing };
}

self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) {
    if (key.startsWith('boardwalk-bets-shell-') && key !== CACHE) await caches.delete(key);
  }
  await self.clients.claim();
  void fillArt().catch(() => {});
})()));

self.addEventListener('message', event => {
  if (event.data !== 'offline-status') return;
  event.waitUntil(fillArt().then(status => event.source?.postMessage({ type: 'offline-status', ...status })));
});

// Network-first for HTML & app shell so online players always get the latest deploy on first refresh;
// cache-first for heavy art/music/voices, with full offline fallback for everything.
const isShellRequest = (request, url) =>
  request.mode === 'navigate'
  || url.pathname === '/'
  || url.pathname.endsWith('.js')
  || url.pathname.endsWith('.css')
  || url.pathname.endsWith('.json')
  || url.pathname.endsWith('.webmanifest');

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin || NETWORK_ONLY.has(url.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const key = event.request.mode === 'navigate' ? abs('./') : event.request;
    if (isShellRequest(event.request, url)) {
      try {
        const fresh = await fetch(event.request, { cache: 'no-cache' });
        if (storable(fresh)) {
          await cache.put(key, fresh.clone());
          return fresh;
        }
      } catch {
        // Offline or slow network: fall back to cached shell below.
      }
      const hit = await cache.match(key);
      if (hit) return hit;
      return fetch(event.request);
    }
    const hit = await cache.match(key);
    if (hit) return hit;
    const fresh = await fetch(event.request);
    if (storable(fresh)) event.waitUntil(cache.put(key, fresh.clone()));
    return fresh;
  })());
});
