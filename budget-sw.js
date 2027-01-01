// ميزانية الشهر دون إنترنت. نطاقه budget.html وحدها، فلا يمس بقية الموقع ولا تطبيقاته.
// الصفحة وملفاتها تُطلب من الشبكة أولًا، فيصل كل تعديل من أول فتح. وإن تأخرت الشبكة أو انقطعت فُتحت النسخة المحفوظة كاملة، ويصل التعديل في الفتح الذي بعده.
// والنسخة المحفوظة تُجدد بعد كل فتح دفعة واحدة، فلا تجتمع صفحة جديدة وحساب قديم.
// متى يُغيّر VERSION؟ إذا أُضيف إلى FILES ملف أو حُذف منه، أو عُدّل هذا الملف. أما تعديل budget.html وbudget-rules.js وبقية الملفات فلا يحتاج إلى تغييره.
const VERSION = 'budget-app-1', LIBS = 'budget-libs', FONTS = 'budget-fonts', WAIT = 3000;
const FILES = ['budget.html', 'budget-rules.js', 'budget-manifest.json', 'budget-icon.png', 'auth-guard.js', 'site-sync.js', 'notebook-clip.js', 'search-button.js', 'to-top.js', 'reading-time.js', 'reading-rules.js'];
const LIB = /https:\/\/www\.gstatic\.com\/firebasejs\/[\w./-]+\.js/g;

// يجلب الملفات كلها ثم يحفظها معًا. ومعها ملفات Firebase التي يذكرها الحارس والمزامنة، فلو تغير إصدارها حُفظ الجديد وحده
const refresh = async () => {
  const got = await Promise.all(FILES.map(async f => { const r = await fetch(f, { cache: 'no-cache' }); if (!r.ok) throw new Error(f); return [f, r]; }));
  const text = (await Promise.all(got.filter(([f]) => f === 'auth-guard.js' || f === 'site-sync.js').map(([, r]) => r.clone().text()))).join('\n'), libs = [...new Set(text.match(LIB) || [])], l = await caches.open(LIBS);
  for (const u of libs) if (!(await l.match(u))) await l.add(u);
  const c = await caches.open(VERSION); await Promise.all(got.map(([f, r]) => c.put(f, r)));
  for (const q of await l.keys()) if (!libs.includes(q.url)) await l.delete(q);
};
// الخطوط: إن تعذرت فالصفحة تعمل بخط الجهاز
const fonts = async () => {
  const c = await caches.open(FONTS), page = await (await (await caches.open(VERSION)).match('budget.html')).text(), u = page.match(/https:\/\/fonts\.googleapis\.com\/css2[^"]+/)?.[0].replace(/&amp;/g, '&'); if (!u || await c.match(u)) return;
  const r = await fetch(u); if (!r.ok) return; await c.put(u, r.clone()); for (const f of (await r.text()).match(/https:\/\/fonts\.gstatic\.com\/[^)'"]+/g) || []) await c.add(f);
};
self.addEventListener('install', e => e.waitUntil(refresh().then(() => fonts().catch(() => {})).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('budget-app-') && x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())));

const saved = async (name) => (await caches.open(VERSION)).match(name), old = new Set();      // old: نوافذ فُتحت من المحفوظ، فبقية ملفاتها منه
const keep = (name) => async (e) => { const c = await caches.open(name); return (await c.match(e.request.url)) || fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); e.waitUntil(c.put(e.request.url, k)); } return r; }); };
const libs = keep(LIBS), type = keep(FONTS);
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) return e.respondWith(type(e));
  if (u.hostname === 'www.gstatic.com' && u.pathname.startsWith('/firebasejs/')) return e.respondWith(libs(e));
  if (u.origin !== location.origin) return; const name = u.pathname.split('/').pop(); if (!FILES.includes(name)) return;
  const fresh = () => fetch(u.origin + u.pathname, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(name); return r; });
  if (e.request.mode === 'navigate') return e.respondWith((async () => {
    const had = await saved(name), net = fresh(), id = e.resultingClientId; let r = null;
    try { r = await Promise.race([net, ...(had ? [new Promise((_, no) => setTimeout(() => no(new Error('slow')), WAIT))] : [])]); } catch (x) { net.catch(() => {}); if (!had) throw x; old.add(id); }
    e.waitUntil(net.then(() => refresh()).catch(() => {})); return r || had;
  })());
  e.respondWith((async () => { if (old.has(e.clientId)) { const r = await saved(name); if (r) return r; } try { return await fresh(); } catch (x) { return (await saved(name)) || Response.error(); } })());
});
