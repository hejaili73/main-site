// يفتح تطبيق القدرات دون إنترنت. الصفحة نفسها تُطلب من الموقع أولًا، فيصل التحديث تلقائيًا عند الاتصال.
const VERSION = 'qudrat-3';
const PAGE = './';
const SDK = ['app', 'auth', 'firestore'].map(x => `https://www.gstatic.com/firebasejs/10.8.1/firebase-${x}.js`);

self.addEventListener('install', e => e.waitUntil(
  caches.open(VERSION)
    .then(c => c.addAll([new Request(PAGE, { cache: 'reload' }), ...SDK]))
    .then(() => self.skipWaiting())
));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys()
    .then(k => Promise.all(k.filter(x => x.startsWith('qudrat-') && x !== VERSION).map(x => caches.delete(x))))
    .then(() => self.clients.claim())
));

const save = (key, res) => { if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(key, copy)); } return res; };

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then(r => save(PAGE, r)).catch(() => caches.match(PAGE)));
  } else if (/^https:\/\/(www\.gstatic\.com\/firebasejs|fonts\.gstatic\.com|fonts\.googleapis\.com)\//.test(url.href)) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(n => save(e.request, n))));
  }
});
