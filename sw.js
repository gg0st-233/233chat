const CACHE = 'ec233-v2';
const ASSETS = ['./', 'manifest.json', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin || e.request.method !== 'GET') return;
  // 强制绕过 HTTP 缓存（GitHub Pages 对 HTML 有 10 分钟缓存，曾导致用户拿到旧版页面），失败回退缓存
  e.respondWith(
    fetch(e.request, { cache: 'no-store' }).then((r) => {
      const cp = r.clone();
      caches.open(CACHE).then((c) => c.put(e.request, cp));
      return r;
    }).catch(() => caches.match(e.request))
  );
});
