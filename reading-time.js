/* =====================================================================
   مدة القراءة (Reading)  ·  العدّاد  ·  hejaili.com
   ---------------------------------------------------------------------
   يعدّ وقت القراءة في صفحات الموقع، ولا يظهر منه شيء فيها. والمجاميع والتقويم في reading.html.

   كيف يعمل في قسم جديد؟

     • القسم الذي يستعمل auth-guard.js: لا يحتاج إلى شيء، فالحارس يستدعي هذا الملف.

     • القسم الذي لا يستعمله: أضف في صفحته سطرًا واحدًا قبل </body> :
           <script type="module" src="reading-time.js"></script>

     • فإن كان يعمل دون إنترنت: أضف 'reading-time.js' و'reading-rules.js' إلى FILES في ملف sw.js الخاص به وغيّر رقم VERSION.

     • القسم الذي لا يُحسب: أضف اسم صفحته في SKIP أدناه. وهذا كل شيء.

   وإذا عُدّل هذا الملف أو reading-rules.js فغيّر رقم VERSION في كل ملفات sw.js التي تذكرهما.

   من أين يُعرف الموضوع؟ من الصفحة نفسها، كما في notebook-clip.js:
     القسم     اسم ملف الصفحة
     الموضوع   أعلى عنوان ظاهر (h1 ثم h2) لا يكرر اسم القسم
     الرابط    الصفحة وما بعد # . ويبقى أقصر رابط فُتح به الموضوع
   ولا يُحسب إلا إذا كان موضوع مفتوحًا: رابط بعد # ونص يُقرأ. فالقوائم والفهارس أكثر ما فيها روابط، فلا تُحسب.

   الحساب كله في reading-rules.js. والتخزين في الجهاز أولًا (reading_v1)، ثم المستند family_data/reading عبر site-sync.js.
   ===================================================================== */

// ما لا يُحسب: [ اسم الصفحة بلا html, السبب ]. وصفحات القوائم (history وislamic وغيرهما) لا تحتاج إلى ذكر
const SKIP = [
    ['quran', 'القرآن'],
    ['quran-app', 'القرآن'],
    ['saah', 'ساعة مع الرحمن'],
    ['calendar', 'التقويم'],
    ['fasting', 'الصوم'],
    ['budget', 'ميزانية الشهر'],
    ['reading', 'صفحة القراءة نفسها'],
    ['notebook', 'قطوف'],
    ['login', 'الدخول'],
    ['search', 'البحث'],
    ['index', 'الرئيسية'],
    ['travel', 'تخطيط الرحلات'],
    ['travel-open', 'تخطيط الرحلات'],
    ['safar', 'تخطيط الرحلات']
];

import './reading-rules.js';

const R = globalThis.READING, KEY = 'reading_v1', META = 'sync_reading', AT = 'reading_at', DEV = 'reading_dev', ON = 'reading_on', NO = 'reading_no', LEFT = 'reading_unsent', PAUSE = 'reading_off', TURN = 'reading_turn', SWEPT = 'reading_swept', BROKEN = 'reading_broken', HOMES = 'reading_heads';
const get = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const put = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
const cut = (k) => { try { localStorage.removeItem(k); } catch (e) { } };
const json = (k) => { try { return JSON.parse(get(k)); } catch (e) { return null; } };

/* ------------------------------ السجل ------------------------------ */

// رقم عشوائي لهذا الجهاز، لا يدل على صاحبه ولا على نوعه
const device = () => { let d = get(DEV); if (!/^[a-z0-9]{6,20}$/.test(d || '')) { d = Array.from(crypto.getRandomValues(new Uint8Array(10)), b => (b % 36).toString(36)).join(''); put(DEV, d); } return d; };
export const today = () => R.dayKey(Date.now());

export const load = () => {
    const raw = get(KEY); if (!raw) return R.blank();
    try { return R.clean(JSON.parse(raw)); }
    catch (e) { put(BROKEN, raw.slice(0, 2e5)); cut(KEY); cut(META); return R.blank(); }   // سجل تالف: يُستعاد من السحابة، ولا يُفهم غيابه حذفًا
};
const store = (d) => put(KEY, JSON.stringify(d));
const tell = () => { paint(); dispatchEvent(new CustomEvent('reading:change')); };
// كل تعديل من الصفحة يمر من هنا. وfn تعدّل السجل أو تعيد بدله
export const edit = (fn) => { const d = load(), out = R.clean(fn(d) || d); if (!store(out)) return false; put(AT, String(Date.now())); tell(); send(); return true; };

export const paused = () => !!get(PAUSE);
export const pause = (on) => { on ? put(PAUSE, String(Date.now())) : cut(PAUSE); tell(); };

/* ------------------------------ المزامنة: كلها في site-sync.js ------------------------------ */

let sync = null, seen = R.blank(), busyWith = null, tries = 0, fails = 0, holding = () => false;
export let state = 'idle';             // idle · wait · ok · off · login
const setState = (s) => {
    state = s;
    if (s === 'ok') { put(ON, '1'); cut(NO); cut(LEFT); fails = 0; }
    if (s === 'off' && navigator.onLine && ++fails > 3 && !get(ON)) put(NO, String(Date.now()));       // لم تقبله السحابة قط: يكفي الجهاز، ويُعاد بعد يوم
    dispatchEvent(new CustomEvent('reading:state'));
};
export const whileBusy = (fn) => { holding = fn; };
export const connect = () => sync ? Promise.resolve() : busyWith || (busyWith = (async () => {
    try {
        const { startSync } = await import('./site-sync.js' + (tries ? '?r=' + tries : ''));
        sync = startSync({
            id: 'reading', metaKey: META, localKey: KEY, defaults: R.blank(), savedAt: Number(get(AT)) || 0, busy: () => holding(),
            // ما رأيناه في السحابة من خانات الأجهزة لا ينقص أبدًا، ولو كانت هذه النافذة أقدم من غيرها
            read: () => R.compact(R.join(load(), seen), today()),
            write: (d) => { store(R.join(R.clean(d), load())); tell(); },
            decode: (f) => { const d = typeof f.data === 'string' ? JSON.parse(f.data) : null; if (!d || typeof d !== 'object') return null; seen = R.join(seen, R.clean(d)); return d; },
            status: { dataset: {}, style: {}, setAttribute() { }, removeAttribute() { }, set textContent(t) { setState(this.dataset.state); } }
        });
    } catch (e) { tries++; setState('off'); }
    busyWith = null;
})());
const home = () => !!document.querySelector('[data-reading]');
// في صفحات المحتوى لا يُتصل إلا من جهاز عُرف فيه الدخول، فالزائر لا يُرسل عنه شيء
const allowed = () => home() || ((get(ON) || get('notebook_on')) && !(Date.now() - Number(get(NO)) < 864e5));
const send = () => { if (!allowed()) return; sentAt = Date.now(); sync ? sync.changed() : connect().then(() => sync?.changed()); };
const unsent = () => Number(get(LEFT)) || 0;
let sentAt = Date.now() - 150000;

/* ------------------------------ ما الموضوع المفتوح؟ ------------------------------ */

const file = (() => { let f = location.pathname.split('/').pop() || 'index.html'; try { f = decodeURIComponent(f); } catch (e) { } return f.replace(/\.html$/, ''); })();
const page = R.SAME[file] || file, counted = /^[\w-]{1,60}$/.test(file) && !SKIP.some(([p]) => p === file);
// ما يُحسب ولو لم يكن بعد # شيء، أو غلبت عليه الروابط: صفحات تعرض مادتها فور فتحها
const ALWAYS = /^(thawab|on-this-day|popes#mission|names-of-god#\/name\/.+|[\w-]+#read)$/;

const bare = (s) => String(s ?? '').normalize('NFKD').replace(/[\u0300-\u036f\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640\u200b-\u200f\u2060\ufeff]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
const hash = (s) => { let a = 0xdeadbeef, b = 0x41c6ce57; for (const ch of s) { const n = ch.codePointAt(0); a = Math.imul(a ^ n, 2654435761); b = Math.imul(b ^ n, 1597334677); } a ^= a >>> 16; b ^= b >>> 15; return (4294967296 * (1023 & b) + (a >>> 0)).toString(36); };
export const topicKey = (p, m) => p + ':' + hash(bare(m) || m);
const shown = (e) => e.checkVisibility ? e.checkVisibility({ visibilityProperty: true }) : e.getClientRects().length > 0;
const COMMON = /^(موضوعات|له صلة|الأقسام|الخلاصة)$/;   // عناوين تتكرر في الصفحات، فليست أسماء مواضيع
const ARABIC = /[\u0621-\u064a]/, AWAY = 'nav,footer,dialog,[role=dialog],[inert],[aria-hidden=true]', SITE = /^(hejaili(\.com)?|hejaili digital repository|digital repository)$/i;
const textOf = (e) => { const out = [], w = document.createTreeWalker(e, 4); while (w.nextNode()) { const n = w.currentNode; if (n.data.trim() && !n.parentElement.closest('small,button,svg,sup,i,[aria-hidden=true]')) out.push(n.data); } return (out.length ? out.join(' ') : e.textContent).replace(/\s+/g, ' ').replace(/\s*[(（]\d+[)）]$/, '').trim(); };
const titles = () => document.title.split(/\s*[|·]\s*/).map(s => s.trim()).filter(s => s && !SITE.test(s));

// كم في الصفحة من نص يُقرأ، وكم من نص الروابط والأزرار؟ ونص في زر بلا وجهة (كما في التطبيقات) يُقرأ
const LINK = 'a[href],button,[role=button],[role=tab],[data-go],summary,label,select,input,textarea';
const weigh = () => {
    let prose = 0, link = 0; const w = document.createTreeWalker(document.body, 4), vis = new Map();
    while (w.nextNode() && prose < 4000) {
        const n = w.currentNode, t = n.data.trim(), p = n.parentElement; if (!t || !p) continue;
        if (!vis.has(p)) { const a = p.closest('script,style,noscript,template,' + AWAY) || !shown(p) ? null : p.closest(LINK) || 0; vis.set(p, a); }
        const a = vis.get(p); if (a === null) continue;
        if (!a || (a.tagName === 'BUTTON' && !a.dataset.go && t.length >= 25 && t.split(/\s+/).length >= 5)) prose += t.length; else link += t.length;
    }
    return { prose, link };
};

const look = () => {
    const own = R.OWN[page], parts = titles(), tail = location.hash.slice(1), view = tail.split(/[/=~?&]/)[0], opened = !!tail || !!location.search;
    const learned = own ? null : (json(HOMES) || {})[page], names = new Set([...(own ? own.n : []), learned, own ? '' : parts.length > 1 ? parts[parts.length - 1] : '', ...R.GROUPS.map(g => g.en)].filter(Boolean).map(bare));
    const known = (s) => names.has(bare(s)), heads = [...document.querySelectorAll('h1,h2,[role=heading]')].filter(h => !h.closest(AWAY) && shown(h)).slice(0, 12);
    const list = heads.map(h => ({ h1: h.tagName === 'H1', t: textOf(h) })).filter(h => h.t && !COMMON.test(h.t)), h1 = list.find(h => h.h1 && !known(h.t)), h2 = list.find(h => !h.h1 && !known(h.t)), base = list.some(h => known(h.t));
    const rest = parts.filter(p => !known(p)), named = rest.find(p => ARABIC.test(p) && !p.endsWith('…')), always = ALWAYS.test(file) || ALWAYS.test(file + '#' + view) || ALWAYS.test(file + '#' + tail);
    let m = h1 ? (named && !/[/=~]/.test(tail) ? named : h1.t) : rest.length === 1 && named && !/[/=~]/.test(tail) ? named : h2 ? h2.t : named || '', u = file + '.html' + location.search + location.hash, id = '';
    // صفحات لها حال خاص
    if (view === 'read' && file !== 'in-depth') { m = 'قراءة متتابعة'; u = file + '.html#read'; }
    else if (page === 'in-depth') { id = view; u = 'in-depth.html#' + view; if (!h1) m = ''; }
    else if (page === 'hadith' && /^(q|who|by)=/.test(tail)) { m = 'بحث في الحديث'; u = 'hadith.html'; }
    else if (file === 'thawab') { m = h2 ? h2.t : ''; u = 'thawab.html#bab=' + encodeURIComponent(m); }
    else if (page === 'on-this-day') { const [mm, dd] = ['otd-month', 'otd-day'].map(i => document.getElementById(i)); if (!mm || !dd || !dd.value) m = ''; else { m = `${dd.value} ${mm.selectedOptions[0]?.textContent.trim() || mm.value}`; u = `on-this-day.html#${mm.value}-${dd.value}`; } }
    else if (!h1 && !rest.length && opened && !always) {                        // تبويب في واجهة القسم: اسمه اسم القطعة المفتوحة، أو اسم التبويب إن كثرت عناوينه
        const at = [view, 's-' + view].map(i => document.getElementById(i)).find(e => e && e.tagName !== 'BUTTON' && shown(e)), head = at && at.querySelector('h2,h3,summary'); if (head && shown(head) && !known(textOf(head)) && textOf(head).length < 90) m = textOf(head);
        else if (!m || list.filter(h => !h.h1).length > 3) { const tab = [...document.querySelectorAll('[role=tab][aria-selected=true],[class*=tab] [aria-current],[id*=tab] [aria-current]')].find(t => shown(t) && t.textContent.trim()); if (tab) m = textOf(tab); }
    }

    const { prose, link } = weigh(), enough = always ? prose > 0
        : !opened ? prose >= 1500 && prose >= link * 4                              // صفحة بلا رابط لموضوع: تُحسب إن كانت هي المقالة
        : h1 ? prose >= 110 && prose >= link * .12                                  // بطاقة مفتوحة، ولو كان تحتها روابط كثيرة إلى أخواتها
        : h2 && rest.some(x => bare(x) === bare(h2.t)) ? prose >= 40 && prose >= link * .12     // كالحديث الواحد
        : base && !rest.length && page !== 'hadith' ? (prose >= 600 && prose >= link * 3) || (prose >= 2000 && prose >= link * 1.5)    // تبويب في واجهة القسم
        : prose >= 100 && prose >= link * .45;
    if (!own && !opened && !enough && list[0]?.h1) { const all = json(HOMES) || {}; if (all[page] !== list[0].t) { all[page] = list[0].t; put(HOMES, JSON.stringify(all)); } }
    if (!m || !enough) return null;
    const key = id && /^[\w-]{1,60}$/.test(id) ? page + ':' + id : topicKey(page, m), about = { m: m.slice(0, 200), u: R.safe(u) };
    if (own) return { key, about };
    // صفحة لم تُذكر في الأقسام: اسمها من عنوانها، وقسمها من مسارها
    const crumb = [...document.querySelectorAll('nav a[href],.crumb a[href],#breadcrumb a[href]')].map(a => a.getAttribute('href').replace(/\.html.*$/, '')).find(h => R.GROUPS.some(g => g.id === h)), n = parts.length > 1 ? parts[parts.length - 1] : '';
    return { key, about, sec: { n: n && !ARABIC.test(n) ? n : R.nameOf(R.blank(), page), ...(crumb && { g: crumb }) } };
};

/* ------------------------------ العدّ ------------------------------ */

const M = R.meter(), me = Math.random().toString(36).slice(2, 10), about = {}, sections = {};
let sign = '', looked = 0, moved = 0, href = '', savedAt = Date.now(), pending = [], beatTimer = 0;
export const now = () => M.topic && { key: M.topic, ...about[M.topic] };        // للفحص

// أقصر رابط للموضوع: #safavids بدل #safavids/wars
const better = (was, u) => !!u && (!was || (u.length < was.length && was.startsWith(u)));
// يُعاد النظر إذا تغيّر الرابط أو العنوان أو طول الصفحة، لا في كل نبضة. وبعد تغيّر الرابط مهلة حتى يُعرض الموضوع الجديد
const check = (t) => {
    const h = document.querySelector('h1'), s = [location.href, document.title, document.documentElement.className, h ? h.textContent.slice(0, 80) : '', document.documentElement.scrollHeight].join('\n');
    if (href !== location.href) { if (href) moved = t; href = location.href; }
    if (s === sign || t - moved < 700 || t - looked < 900) return;
    sign = s; looked = t; let x = null; try { x = look(); } catch (e) { }
    if (x) { const was = about[x.key]; about[x.key] = { m: x.about.m, u: !was || better(was.u, x.about.u) ? x.about.u : was.u }; if (x.sec) sections[page] = x.sec; }
    M.open(x && x.key, t);
};
// نافذتان ظاهرتان معًا: تعدّ التي فيها آخر حركة وحدها
const mine = () => {
    const [who, at] = (get(TURN) || '').split(','); if (who !== me && Number(at) > M.last && Number(at) <= Date.now()) return false;
    if (who !== me || M.last - Number(at) > 1000) put(TURN, me + ',' + M.last); return true;
};
const save = (t) => {
    savedAt = t; pending.push(...M.take()); if (!pending.length) return;
    const d = R.record(load(), device(), pending), n = pending.reduce((a, x) => a + x[2], 0);
    for (const [, k] of pending) { const a = about[k], w = d.top[k]; if (a && (!w || better(w.u, a.u))) d.top[k] = a.u ? { ...a } : { m: a.m }; }
    Object.assign(d.sec, sections);
    if (get(SWEPT) !== today()) { R.compact(d, today()); put(SWEPT, today()); }
    if (!store(d)) return;                                                     // امتلأ التخزين: يبقى في الذاكرة ويُعاد
    pending = []; put(AT, String(t)); put(LEFT, String(unsent() + n)); tell();
};
const beat = () => {
    const t = Date.now(), on = !document.hidden && document.hasFocus() && !paused() && mine();
    M.tick(t, on); check(t);
    if (t - savedAt >= 15000) { save(t); if (unsent() >= 60 && t - sentAt > 180000) send(); }
};
const stop = (left) => { const t = Date.now(); if (!paused() && beatTimer) M.tick(t, mine()); M.tick(t, false); save(t); clearInterval(beatTimer); beatTimer = 0; if (left && (get(TURN) || '').startsWith(me + ',')) cut(TURN); };
const go = () => { if (document.hidden || beatTimer) return; M.touch(Date.now()); beatTimer = setInterval(beat, 1000); };
const count = () => {
    ['scroll', 'wheel', 'touchstart', 'touchmove', 'pointerdown', 'keydown'].forEach(n => addEventListener(n, () => M.touch(Date.now()), { passive: true, capture: true }));
    document.addEventListener('selectionchange', () => M.touch(Date.now()));
    document.addEventListener('visibilitychange', () => { if (!document.hidden) return go(); stop(); if (sync && unsent() >= 15) send(); });
    addEventListener('focus', () => M.touch(Date.now())); addEventListener('blur', () => { if (!paused() && !document.hidden) M.tick(Date.now(), mine()); });
    addEventListener('pagehide', () => stop(true)); addEventListener('pageshow', go); addEventListener('freeze', () => stop());
    go(); check(Date.now());
};

/* ------------------------------ قراءة اليوم في الرئيسية ------------------------------ */

const paint = () => document.querySelectorAll('[data-reading-today]').forEach(a => {
    const n = R.dayOf(load(), today()).total, off = paused(), box = a.querySelector('span'), say = off ? 'الحساب متوقف' : n ? 'قراءة اليوم: ' + R.long(n) : 'مدة القراءة';
    box.textContent = n ? n < 60 ? '1 د' : R.short(n) : ''; box.hidden = !n; a.classList.toggle('is-off', off); a.title = say; a.setAttribute('aria-label', 'Reading: ' + say);
});
paint(); addEventListener('pageshow', paint); document.addEventListener('visibilitychange', () => { if (!document.hidden) paint(); });
addEventListener('storage', (e) => { if (e.key === KEY || e.key === PAUSE) tell(); });

if (counted) count();
// الرئيسية وصفحة القراءة تتصلان دائمًا، وغيرهما إذا بقي فيه ما لم يُرسل
const link = () => { if (!sync && navigator.onLine && allowed() && (home() || unsent() >= 60)) connect(); };
setTimeout(link, document.querySelector('[data-reading=page]') ? 0 : counted ? 20000 : 1500); addEventListener('online', link);
