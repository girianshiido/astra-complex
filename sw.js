const CACHE_PREFIX = 'astra-complex:'+self.registration.scope+':';
const CACHE = CACHE_PREFIX+'5.0.0';
const FILES = ['./','./index.html','./styles.css','./app.js','./math-render.js','./pwa.js','./pwa.css','./trig.js','./advanced.js','./mission.js','./mission.css','./geometry.js','./geometry.css','./backup.js','./progress.js','./campaign.css','./visual.js','./game-ui.js','./game-ui.css','./art-direction.css','./assets/ship.svg','./flight.js','./flight.css','./assets/space.webp','./assets/planets/aurora.svg','./assets/planets/nebula.svg','./assets/planets/kepler.svg','./assets/planets/helios.svg','./assets/planets/vega.svg','./assets/planets/sirius.svg','./assets/planets/orion.svg','./assets/planets/andromeda.svg','./avatars/pilot-1.webp','./avatars/pilot-2.webp','./avatars/pilot-3.webp','./avatars/pilot-4.webp','./avatars/pilot-5.webp','./avatars/pilot-6.webp','./avatars/pilot-7.webp','./avatars/pilot-8.webp','./avatars/pilot-9.webp','./avatars/pilot-10.webp','./avatars/pilot-11.webp','./avatars/pilot-12.webp','./avatars/pilot-13.webp','./avatars/pilot-14.webp','./avatars/pilot-15.webp','./avatars/pilot-16.webp','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install', event => { event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES.map(url => new Request(url, {cache:'reload'}))))); });
self.addEventListener('activate', event => { event.waitUntil((async () => { for (const key of await caches.keys()) if (key.startsWith(CACHE_PREFIX) && key !== CACHE) await caches.delete(key); await self.clients.claim(); })()); });
self.addEventListener('message', event => { if(event.data?.type === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  const url = new URL(event.request.url);
  const scope = self.registration.scope;
  if (!url.href.startsWith(scope)) return;
  if (event.request.mode === 'navigate') { event.respondWith(caches.open(CACHE).then(async cache => (await cache.match('./index.html')) || fetch(event.request))); return; }
  if (FILES.some(path => new URL(path, scope).pathname === url.pathname)) event.respondWith(caches.open(CACHE).then(async cache => (await cache.match(event.request, {ignoreSearch:true})) || fetch(event.request)));
});