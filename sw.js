// بيخزن الموقع عشان يفتح بدون نت (النت أولاً، ولو انقطع فالنسخة المخزنة)
const C = 'site-v1';
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'lessons.json', 'api/lessons', 'api/transcript'])));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || !(u.origin === location.origin || u.hostname.startsWith('fonts.'))) return;
  e.respondWith(fetch(q).then(r => {
    if (r.ok || r.type === 'opaque') { const copy = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(q, copy))); }
    return r;
  }).catch(async () => (await caches.match(q)) || (q.mode === 'navigate' && await caches.match('./')) || Response.error()));
});
