// Offline. Höj VERSION vid varje ändring.
const VERSION = 'np-3';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/style.css', 'icons/icon.svg', ...['data/nk1', 'data/nk2', 'data/stubs', 'data/nk3', 'data/svenska', 'data/en1', 'data/en2', 'data/glossary', 'js/core', 'js/ui', 'js/quiz', 'js/lab', 'js/app'].map(f => f + '.js')];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('np-') && n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method === 'GET' && new URL(e.request.url).origin === location.origin) e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request))); });
