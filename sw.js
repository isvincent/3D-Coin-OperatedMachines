// 離線快取。執行 npm run build 時會自動更新 VERSION。
const VERSION = 'd6163310a8';
const CACHE = 'coin3d-' + VERSION;
const FILES = ['./', './index.html', './css/style.css', './js/app.js', './manifest.webmanifest', './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('coin3d-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  if (request.mode === 'navigate') {
    // 先讀快取並忽略網址參數，離線也能開啟
    e.respondWith(caches.match('./index.html').then(r => r || fetch(request)));
    return;
  }
  e.respondWith(caches.match(request, { ignoreSearch: true }).then(r => r || fetch(request)));
});
