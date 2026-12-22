// 離線可開啟：先試網路拿最新版，3 秒內拿不到就用快取
const CACHE = 'travel-split-v3';
const FILES = ['./', 'config.js', 'cloud.js', 'receipt.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-180.png', 'bg.webp', 'vendor/firebase-app.js', 'vendor/firebase-auth.js', 'vendor/firebase-firestore.js', 'vendor/firebase-app-check.js', 'vendor/firebase-ai.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('travel-split-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  if (u.pathname.includes('/vendor/')) return e.respondWith(caches.match(key).then(r => r || fetch(e.request)));
  const net = fetch(e.request.url, {cache: 'no-cache'}).then(async r => { if (r.ok) await (await caches.open(CACHE)).put(key, r.clone()); return r; });
  e.waitUntil(net.catch(() => {}));
  e.respondWith((async () => {
    const old = await caches.match(key);
    if (!old) return net;
    return Promise.race([net.catch(() => old), new Promise(r => setTimeout(() => r(old), 3000))]);
  })());
});
