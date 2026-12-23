// Önce internetteki yeni sürüm, internet yoksa ya da çok yavaşsa son açılan sürüm.
const C = 'dxf-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  const key = q.mode === 'navigate' ? self.registration.scope : u.origin + u.pathname;
  e.respondWith((async () => {
    const c = await caches.open(C), old = await c.match(key);
    const net = fetch(q.mode === 'navigate' ? u.href : q, { cache: 'no-cache' }).then(r => {
      if (r.ok) { const k = r.clone(); e.waitUntil(c.put(key, k)); }
      return r;
    });
    if (!old) return net;
    net.catch(() => {});
    const slow = new Promise(r => setTimeout(() => r(old), 5000));
    return Promise.race([net.then(r => r.ok ? r : old, () => old), slow]);
  })());
});
