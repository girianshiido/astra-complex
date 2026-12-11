const CACHE = 'astra-complex-v4.0.2';
const FILES = ['./','./index.html','./styles.css','./app.js','./math-render.js','./pwa.js','./pwa.css','./trig.js','./advanced.js','./mission.js','./mission.css','./geometry.js','./geometry.css','./workshop.js','./workshop.css','./progress.js','./campaign.css','./visual.js','./avatars/pilot-1.svg','./avatars/pilot-2.svg','./avatars/pilot-3.svg','./avatars/pilot-4.svg','./avatars/pilot-5.svg','./avatars/pilot-6.svg','./avatars/pilot-7.svg','./avatars/pilot-8.svg','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install', event => { event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES.map(url => new Request(url, {cache:'reload'}))))); });
self.addEventListener('activate', event => { event.waitUntil((async () => { for (const key of await caches.keys()) if (key.startsWith('astra-complex-') && key !== CACHE) await caches.delete(key); await self.clients.claim(); })()); });
self.addEventListener('message', event => { if(event.data?.type === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  const url = new URL(event.request.url);
  const scope = self.registration.scope;
  if (!url.href.startsWith(scope)) return;
  if (event.request.mode === 'navigate') { event.respondWith(caches.open(CACHE).then(async cache => (await cache.match('./index.html')) || fetch(event.request))); return; }
  if (FILES.some(path => new URL(path, scope).pathname === url.pathname)) event.respondWith(caches.open(CACHE).then(async cache => (await cache.match(event.request, {ignoreSearch:true})) || fetch(event.request)));
});