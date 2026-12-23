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
  '/assets/world/roulette-felt-speakeasy.jpg',
  '/assets/world/roulette-felt-emerald.jpg',
  '/assets/shop-menus/shop-menu-boutique-bg.jpg',
  '/assets/shop-menus/shop-menu-emporium-bg.jpg',
  '/assets/story/cabinet-power-beam.png',
  '/assets/world/brawl-results-bg.jpg',
  '/assets/world/shop-items/sunglasses-sunset-gold.png',
  '/assets/world/shop-items/scarf-nautical-silk.png',
  '/assets/world/shop-items/pin-chrome-star.png',
  '/assets/world/shop-items/fedora-velvet-speakeasy.png',
  '/assets/world/shop-items/lamp-anchor-neon.png',
  '/assets/world/shop-items/clock-vinyl-45.png',
  '/assets/world/shop-items/planter-coastal-flowers.png',
  '/assets/world/shop-items/lamp-brass-art-deco.png',
  '/assets/world/shop-items/compass-maritime-brass.png',
  '/assets/world/shop-items/snowglobe-lighthouse.png',
  '/assets/world/shop-items/ship-in-bottle.png',
  '/assets/world/shop-items/token-boardwalk-brass.png',
  '/assets/world/shop-items/trophy-disco-microphone.png',
  '/assets/world/shop-items/pass-vip-velvet-rope.png',
  '/assets/world/shop-items/patch-captains-wheel.png',
  '/assets/world/shop-items/jukebox-mini-music-box.png',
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
  // The old copy goes only once everything here is saved
  if (missing === 0) {
    for (const key of await caches.keys()) {
      if (key.startsWith('boardwalk-bets-shell-') && key !== CACHE) await caches.delete(key);
    }
  }
  return { total, missing };
}

self.addEventListener('activate', event => event.waitUntil((async () => {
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

// Wi-Fi that never answers must not leave her on a blank screen when the game is already saved.
const NETWORK_WAIT = 3500;
const fromSaved = new Set(); // pages opened from the saved copy get their scripts from it too, never a mix

async function freshShell(request, cache, key, wait) {
  const stop = new AbortController();
  const timer = wait ? setTimeout(() => stop.abort(), wait) : 0;
  try {
    const fresh = await fetch(request, { cache: 'no-cache', signal: stop.signal });
    clearTimeout(timer);
    if (!storable(fresh)) return null;
    if (key) await cache.put(key, fresh.clone()).catch(() => {}); // a full tablet still gets the new page
    return fresh;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin || NETWORK_ONLY.has(url.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const page = event.request.mode === 'navigate';
    const key = page ? abs('./') : event.request;
    if (isShellRequest(event.request, url)) {
      const saved = await cache.match(key);
      if (!page && saved && fromSaved.has(event.clientId)) return saved;
      // Only the game's own address may replace the saved page, not a picture opened in a tab
      const fresh = await freshShell(event.request, cache, page && url.pathname !== '/' ? null : key, saved ? NETWORK_WAIT : 0);
      if (page && !fresh) fromSaved.add(event.resultingClientId);
      return fresh ?? saved ?? fetch(event.request);
    }
    const hit = await cache.match(key);
    if (hit) return hit;
    let fresh;
    try {
      fresh = await fetch(event.request);
    } catch (error) {
      const older = await caches.match(event.request); // the last version's art, until this one is all saved
      if (older) return older;
      throw error;
    }
    if (storable(fresh)) event.waitUntil(cache.put(key, fresh.clone()));
    return fresh;
  })());
});
