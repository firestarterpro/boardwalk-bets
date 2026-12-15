const CACHE = 'boardwalk-bets-shell-v30';
const APP_SHELL = [
  './',
  './index.html',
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
  './src/symbols.js',
  './src/bonus-ui.js',
  './src/cabinet-ui.js',
  './src/world-campaign.js',
  './src/world-maps.js',
  './assets/manifest.json',
  './assets/placeholder-atlas.svg',
  './assets/reference/7492c587-7f0e-47c7-9120-213d48706831.jpg',
  './assets/reference/eb0a74d1-a18a-45a6-a1a4-849278e7ceda.jpg',
  './assets/reference/egypt-slot-placeholder.png',
];

self.addEventListener('install', event => event.waitUntil(installShell()));

async function installShell() {
  const cache = await caches.open(CACHE);
  await cache.addAll([...APP_SHELL, './assets/slots.json'].map(path => new Request(new URL(path, self.location.href), { cache: 'reload' })));
  const manifest = await cache.match(new URL('./assets/slots.json', self.location.href));
  const { slots } = await manifest.json();
  const sources = new Set(Object.values(slots).map(slot => slot.src).filter(src => src?.startsWith('/assets/')));
  await cache.addAll([...sources].filter(src => !APP_SHELL.includes(`.${src}`)).map(src => new Request(new URL(src, self.location.origin), { cache: 'reload' })));
  await self.skipWaiting();
}

self.addEventListener('activate', event =>
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith('boardwalk-bets-shell-') && key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  )
);

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const key = event.request.mode === 'navigate' ? new URL('./index.html', self.location.href) : event.request;
    try {
      const fresh = await fetch(event.request);
      if (fresh && fresh.ok) cache.put(key, fresh.clone());
      return fresh;
    } catch {
      return await cache.match(key);
    }
  })());
});
