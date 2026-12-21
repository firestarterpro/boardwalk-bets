// Bump the number on EVERY deploy, including art-only changes. Keep the prefix: old caches are found by it.
const CACHE = 'boardwalk-bets-shell-v40';
const SHELL = [
  './',
  './styles.css',
  './manifest.webmanifest',
  './src/startup.js',
  './src/app.js',
  './src/game.js',
  './src/storage.js',
  './src/content.js',
  './src/tennessee.js',
  './src/npcs.js',
  './src/brawl.js',
  './src/heroes.js',
  './src/audio.js',
  './src/music.js',
  './src/voice.js',
  './src/voice-files.js',
  './assets/voices/manifest.json',
  './assets/music/tracks.json',
  './src/symbols.js',
  './src/bonus-ui.js',
  './src/cabinet-ui.js',
  './src/world-campaign.js',
  './src/world-maps.js',
  './src/christmas.js',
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
  // One missing picture must not cancel offline play; the page asks again later for any that failed.
  await fillArt();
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
})()));

self.addEventListener('message', event => {
  if (event.data !== 'offline-status') return;
  event.waitUntil(fillArt().then(status => event.source?.postMessage({ type: 'offline-status', ...status })));
});

// Saved copy first, so weak or dead Wi-Fi never leaves the game waiting. New versions arrive through a new CACHE name.
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin || NETWORK_ONLY.has(url.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const key = event.request.mode === 'navigate' ? abs('./') : event.request;
    const hit = await cache.match(key);
    if (hit) return hit;
    const fresh = await fetch(event.request);
    if (storable(fresh)) event.waitUntil(cache.put(key, fresh.clone()));
    return fresh;
  })());
});
