const CACHE = 'boardwalk-bets-shell-v6';
const APP_SHELL = ['./', './index.html', './styles.css', './manifest.webmanifest', './src/startup.js', './src/app.js', './src/game.js', './src/storage.js', './src/content.js', './assets/manifest.json', './assets/placeholder-atlas.svg', './assets/reference/74991341-6b6d-4fa5-9155-6fc61b0677ee.jpg', './assets/reference/7492c587-7f0e-47c7-9120-213d48706831.jpg', './assets/reference/eb0a74d1-a18a-45a6-a1a4-849278e7ceda.jpg', './assets/reference/1ddd8b64-7a89-430f-8981-1cbd576a3804.jpg', './assets/reference/63db2467-dcfc-47b6-a4a3-7134252c78da.jpg', './assets/reference/egypt-slot-placeholder.png'];
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(APP_SHELL))));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('boardwalk-bets-shell-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim())));
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
    if (response.ok && new URL(event.request.url).origin === self.location.origin) {
      const copy = response.clone();
      caches.open(CACHE).then(cache => cache.put(event.request, copy));
    }
    return response;
  })));
});
