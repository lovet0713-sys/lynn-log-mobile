// 저장해 둔 화면을 먼저 보여 주고, 없는 것만 받아온다. 새 버전은 앱이 version.json을 보고 저장분을 비운 뒤 다시 받는다(index.html의 checkUpdate).
const CACHE = 'lynnlog-v0.31.1';
const SHELL = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png', 'art/moon.png', 'art/nav-today.png', 'art/nav-think.png', 'art/nav-review.png', 'art/nav-stats.png', 'art/nav-settings.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'no-cache' }))))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return; // 다른 사이트(Google, Anthropic)로 가는 요청은 건드리지 않고 저장하지도 않는다
  if (new URL(e.request.url).pathname.endsWith('/version.json')) return; // 버전 확인은 늘 서버에 직접 묻는다
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit ||
    fetch(new Request(e.request.url, { cache: 'no-cache' })) // 브라우저에 남은 옛 사본을 쓰지 않는다
      .then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; })
      .catch(() => caches.match('index.html'))));
});
