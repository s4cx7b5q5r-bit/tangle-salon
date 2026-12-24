const NAME = 'tangle-salon-files';
const FILES = ['./', 'icon.png'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES)));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

async function newest(req) {
  const cache = await caches.open(NAME);
  const key = req.mode === 'navigate' ? './' : req;
  const net = fetch(req.url, { cache: 'no-cache' }).then(r => {
    if (r.ok) cache.put(key, r.clone());
    return r;
  });
  const slow = new Promise((_, no) => setTimeout(no, 4000));
  try {
    return await Promise.race([net, slow]);
  } catch (_) {
    return (await cache.match(key)) || net;
  }
}
async function lettering(req) {
  const cache = await caches.open(NAME);
  const hit = await cache.match(req);
  if (hit) return hit;
  const r = await fetch(req);
  if (r.ok || r.type === 'opaque') cache.put(req, r.clone());
  return r;
}
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.href.startsWith(self.registration.scope)) e.respondWith(newest(e.request));
  else if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) e.respondWith(lettering(e.request));
});
