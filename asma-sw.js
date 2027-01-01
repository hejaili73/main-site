// يجعل التطبيق يعمل دون إنترنت. بعد أي تعديل غيّر رقم النسخة ليصل التحديث إلى الأجهزة.
const VERSION = 'asma-4';
const FILES = ['asma.html', 'asma-manifest.json', 'asma-icon.png', 'notebook-clip.js', 'to-top.js', 'reading-time.js', 'reading-rules.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('asma-') && x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
