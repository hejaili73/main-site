// الحديث دون إنترنت. الصفحة ومحرك البحث تُعرض نسختهما المحفوظة فورًا ثم تُحدَّث في الخلفية.
// وملفات الأحاديث لا تتغير إلا بعد بناء جديد، ولكل بناء رقم في hadith-books.json يُلحق بروابطها، فلا يُغيّر هنا شيء عند إضافة كتاب.
// وبعد تعديل hadith.html أو hadith-search.js أو الملفات المشتركة غيّر رقم النسخة، ليصل التعديل من أول فتح.
const VERSION = 'hadith-4', DATA = 'hadith-data', FONTS = 'hadith-fonts';
const FILES = ['hadith.html', 'hadith-search.js', 'notebook-clip.js', 'site-sync.js', 'search-button.js', 'to-top.js', 'reading-time.js', 'reading-rules.js'], LIST = 'hadith-books.json';
self.addEventListener('install', e => e.waitUntil((async () => {
  await (await caches.open(VERSION)).addAll(FILES.map(f => new Request(f, { cache: 'reload' })));
  // ملفات البحث تُحفظ من أول مرة، ونصوص العرض تحفظها الصفحة بعدها
  const c = await caches.open(DATA), r = await fetch(LIST, { cache: 'no-cache' }); if (!r.ok) throw new Error(LIST); const m = await r.clone().json(); await c.put(LIST, r);
  for (const f of [...m.books.flatMap(b => b.find), m.groups, ...m.books.map(b => b.groups).filter(Boolean), 'hadith-weak.json', 'hadith-famous.json', 'hadith-day.json']) { const u = f + '?v=' + m.v; if (!(await c.match(u))) await c.add(u); }
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => /^hadith-\d/.test(x) && x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())));
// نسخة قديمة من الملفات تُحذف بعد بناء جديد
const sweep = async (v) => { const c = await caches.open(DATA); for (const q of await c.keys()) { const x = new URL(q.url).searchParams.get('v'); if (x && x !== v) await c.delete(q); } };
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) return e.respondWith(caches.open(FONTS).then(async c => (await c.match(e.request)) || fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; })));
  if (u.origin !== location.origin) return; const name = u.pathname.split('/').pop();
  if (name === LIST) return e.respondWith((async () => { const c = await caches.open(DATA); try { const r = await fetch(e.request.url, { cache: 'no-cache' }); if (!r.ok) throw 0; const k = r.clone(), j = r.clone(); e.waitUntil(j.json().then(m => c.put(LIST, k).then(() => sweep(m.v))).catch(() => {})); return r; } catch (x) { return (await c.match(LIST)) || Response.error(); } })());
  if (/^hadith-.*\.(json|txt)$/.test(name) && u.searchParams.has('v')) return e.respondWith(caches.open(DATA).then(async c => (await c.match(e.request)) || fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); e.waitUntil(c.put(e.request, k)); } return r; })));
  if (!FILES.includes(name)) return;
  const fresh = () => fetch(u.origin + u.pathname, { cache: 'no-cache' }).then(r => { if (r.ok) { const k = r.clone(); return caches.open(VERSION).then(c => c.put(name, k)).then(() => r); } return r; });
  e.respondWith(caches.open(VERSION).then(c => c.match(name)).then(r => { if (!r) return fresh(); e.waitUntil(fresh().catch(() => {})); return r; }));
});
