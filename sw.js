// 새 버전을 먼저 받아오고, 연결이 없을 때만 저장해 둔 화면을 쓴다.
const CACHE = 'lynnlog-v0.4.0';
const SHELL = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const fresh = e.request.url.startsWith(self.location.origin) ? new Request(e.request.url, { cache: 'no-cache' }) : e.request; // 브라우저에 남은 옛 사본을 쓰지 않는다
  e.respondWith(fetch(fresh).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
