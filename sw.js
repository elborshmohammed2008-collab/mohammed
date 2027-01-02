// الملفات الثابتة من النسخة المخزنة فوراً وتتحدث بالخلفية، والبيانات من النت أولاً
const C = 'site-v2';
const FILES = ["./", "design.css", "lessons.json", "api/lessons", "api/transcript", "img/c0.webp", "img/c1.webp", "img/c2.webp", "img/c3.webp", "img/c4.webp", "img/c5.webp", "img/c6.webp", "img/c7.webp", "img/c8.webp", "img/c9.webp", "img/c10.webp"];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(C).then(c => c.addAll(FILES).then(() =>
    Promise.all(['api/lessons', 'api/transcript', 'api/pdfs', 'api/edits'].map(x => c.add(x).catch(() => {}))))));
});
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || !(u.origin === location.origin || u.hostname.startsWith('fonts.'))) return;
  if (u.pathname.endsWith('.zip')) return;
  const net = fetch(q).then(async r => {
    if (r.ok || r.type === 'opaque') await (await caches.open(C)).put(q, r.clone());
    return r;
  });
  e.waitUntil(net.catch(() => {}));
  if (u.pathname.startsWith('/api/')) {
    e.respondWith(net.catch(async () => (await caches.match(q)) || Response.error()));
  } else {
    e.respondWith(caches.match(q).then(hit => hit || net.catch(async () =>
      (q.mode === 'navigate' && await caches.match('./')) || Response.error())));
  }
});
