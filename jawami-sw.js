// جوامع الدعاء دون إنترنت. تُعرض النسخة المحفوظة فورًا، ثم تُحدَّث في الخلفية فتظهر في الفتح التالي.
// وبعد تعديل dua-data.js أو jawami.html أو الملفات المشتركة غيّر رقم النسخة، ليصل التعديل من أول فتح.
const VERSION = 'jawami-7';
const FILES = ['jawami.html', 'dua-data.js', 'jawami-manifest.json', 'jawami-icon.png', 'site-sync.js', 'notebook-clip.js', 'to-top.js', 'reading-time.js', 'reading-rules.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('jawami-') && x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const name = u.pathname.split('/').pop(); if (!FILES.includes(name)) return;
  const fresh = () => fetch(u.origin + u.pathname, { cache: 'no-cache' }).then(r => { if (r.ok) { const c = r.clone(); return caches.open(VERSION).then(k => k.put(name, c)).then(() => r); } return r; });
  e.respondWith(caches.match(name).then(r => { if (!r) return fresh(); e.waitUntil(fresh().catch(() => {})); return r; }));
});
