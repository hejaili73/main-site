/* =====================================================================
   قُطوف (Notebook)  ·  زر حفظ العبارات من صفحات الموقع  ·  hejaili.com
   ---------------------------------------------------------------------
   كيف تعمل الميزة في قسم جديد؟

     • القسم الذي يستعمل auth-guard.js: لا يحتاج إلى شيء، فالحارس يستدعي هذا الملف.

     • القسم الذي لا يستعمله: أضف في صفحته سطرًا واحدًا قبل </body> :
           <script type="module" src="notebook-clip.js"></script>

     • فإن كان يعمل دون إنترنت: أضف 'notebook-clip.js' إلى FILES في ملف sw.js الخاص به وغيّر رقم VERSION.

   وإذا عُدّل هذا الملف فغيّر رقم VERSION في كل ملفات sw.js التي تذكره، ليصل التعديل إلى التطبيقات.

   من أين تأتي بيانات المصدر؟ لا توجد هنا قائمة بأسماء الصفحات:
     القسم     من عنوان الصفحة <title> ، وهو على صورة:  الموضوع · القسم | hejaili.com
     الموضوع   أعلى عنوان يسبق العبارة (h1 ثم h2 ...) ولا يكرر اسم القسم
     الجزء     العناوين التي بينه وبين العبارة
     الرابط    عنوان الصفحة كاملًا مع ما بعد #
   فيكفي القسمَ الجديد أن تكون عناوينه h1 وh2 وh3، وأن يفتح كل موضوع فيه برابط بعد #.
   والصفحة التي لا يتغير رابطها بتغير الموضوع يُضاف لها سطر في VIEWS أدناه.

   التخزين: في الجهاز أولًا (notebook_v1)، ثم المستند family_data/notebook عبر site-sync.js
     { معرّف: { t النص, n الملاحظة, g الوسوم, f مفضلة, c وقت الحفظ, b القائل أو المرجع,
                s القسم, m الموضوع, k الجزء, u الرابط, o ترتيب الورود, q ما قبل العبارة وما بعدها,
                v موضوع الصفحة التي لا رابط لمواضيعها, r مصدر عبارة من خارج الموقع } }
     والمحذوفة يبقى منها { x: وقت الحذف } كي لا يعيدها جهاز لم يعلم بحذفها.
   ===================================================================== */

const KEY = 'notebook_v1', META = 'sync_notebook', DOC = 'notebook', AT = 'notebook_at', ON = 'notebook_on', GOTO = 'notebook_goto';
export const TAGS = ['حكمة', 'شعر', 'تاريخ', 'فائدة', 'للخطبة'];
export const LIMIT = 1000000;          // سعة المستند الواحد في قاعدة البيانات، بالبايت
const MAX = 5000;                      // أطول عبارة، بالأحرف

/* ------------------------------ النص ------------------------------ */

// توحيد النص للبحث والمقارنة: بلا تشكيل ولا همزات ولا علامات
export const fold = (s) => String(s ?? '').normalize('NFKD')
    .replace(/[\u0300-\u036f\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u08d3-\u08ff\u0640\u061c\u200b-\u200f\u2060\ufeffء]/g, '')
    .toLowerCase().replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632).replace(/[۰-۹]/g, d => d.charCodeAt(0) - 1776)
    .replace(/[ٱأإآ]/g, 'ا').replace(/ؤ/g, 'و').replace(/[ىیئ]/g, 'ي').replace(/ة/g, 'ه').replace(/ک/g, 'ك')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const bare = (s) => fold(s).replace(/ /g, '');
// معرّف العبارة من نصها، فلو حُفظت من جهازين قبل أن يتزامنا بقيت واحدة
const idOf = (t) => {
    let a = 0xdeadbeef, b = 0x41c6ce57;
    for (const ch of bare(t) || t) { const n = ch.codePointAt(0); a = Math.imul(a ^ n, 2654435761); b = Math.imul(b ^ n, 1597334677); }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
    b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
};
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ------------------------------ المخزن ------------------------------ */

const json = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const put = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const alive = (c) => isObj(c) && typeof c.t === 'string' && c.t !== '' && !(c.x >= (c.c || 0));

// لا يُنقص أحدٌ معرّفًا: الحذف علامة، والغائب من التخزين يُستعاد مما في السحابة، فلا يُفهم نقصه حذفًا
let cloud = {};
const raw = () => { const base = json(META)?.base, own = json(KEY); return { ...(isObj(base) ? base : {}), ...cloud, ...(isObj(own) ? own : {}) }; };
const tell = () => dispatchEvent(new CustomEvent('notebook:change'));
const change = (fn) => {
    const d = raw(); fn(d);
    if (!put(KEY, JSON.stringify(d))) return false;
    put(AT, String(Date.now())); tell();
    sync ? sync.changed() : connect();
    return true;
};
const canon = (x) => JSON.stringify(x, (k, v) => isObj(v) ? Object.fromEntries(Object.keys(v).sort().map(q => [q, v[q]])) : v);

export const all = () => Object.entries(raw()).filter(([, c]) => alive(c)).map(([id, c]) => ({ ...c, id }));
export const get = (id) => { const c = raw()[id]; return alive(c) ? { ...c, id } : null; };
export const same = (t) => { const k = bare(t) || t; return all().find(c => (bare(c.t) || c.t) === k) || null; };
export const patch = (id, part) => change(d => { if (alive(d[id])) d[id] = clean({ ...d[id], ...part }); });
export const drop = (id) => change(d => { d[id] = { x: Date.now() }; });
export const revive = (clip) => { const { id, x, ...c } = clip; return change(d => { d[id] = c; }); };
export const add = (clip) => {
    let id = idOf(clip.t); const d = raw();
    if (alive(d[id])) id += '-' + Date.now().toString(36);
    const c = clean({ c: Date.now(), ...clip });
    return change(q => { q[id] = c; }) ? { ...c, id } : null;
};
export const size = () => new Blob([JSON.stringify(raw())]).size;
// ما في هذا الجهاز ولم يصل إلى السحابة بعد
export const waiting = () => { const own = json(KEY) || {}, base = json(META)?.base || {}; return Object.keys(own).filter(k => canon(own[k]) !== canon(base[k]) && !(own[k].x && !base[k])).length; };

// الحقول الفارغة لا تُحفظ
const clean = (c) => Object.fromEntries(Object.entries(c).filter(([k, v]) => k === 't' || k === 'c' || !(v === undefined || v === null || v === '' || v === false || (Array.isArray(v) && !v.length))));

export const backup = () => ({ app: 'hejaili-notebook', version: 1, at: new Date().toISOString(), clips: Object.fromEntries(all().map(({ id, ...c }) => [id, c])) });
// الاستعادة دمج: تضيف الناقص، وتكمل الملاحظة والوسوم الفارغة، ولا تغيّر ما كُتب بعد النسخة
export const merge = (file) => {
    if (!isObj(file) || file.app !== 'hejaili-notebook' || !isObj(file.clips)) return null;
    const str = (v, n) => typeof v === 'string' ? v.slice(0, n) : undefined, num = (v) => Number.isFinite(v) ? v : undefined, out = { added: 0, filled: 0 };
    const ok = change(d => {
        const have = new Map(Object.entries(d).filter(([, c]) => alive(c)).map(([id, c]) => [bare(c.t) || c.t, id]));
        for (const [key, x] of Object.entries(file.clips)) {
            if (!isObj(x) || typeof x.t !== 'string' || !x.t.trim()) continue;
            const c = clean({
                t: x.t.slice(0, 20000), n: str(x.n, 5000), g: Array.isArray(x.g) ? x.g.filter(t => typeof t === 'string').map(t => t.slice(0, 40)) : undefined, f: x.f ? 1 : undefined, c: num(x.c) || Date.now(),
                b: str(x.b, 400), s: str(x.s, 120), m: str(x.m, 200), k: str(x.k, 300), u: safe(x.u) ? x.u : undefined, o: num(x.o), q: str(x.q, 120), v: isObj(x.v) ? x.v : undefined, r: str(x.r, 400)
            });
            const mine = have.get(bare(c.t) || c.t);
            if (!mine) { const id = /^[\w-]{1,40}$/.test(key) && !alive(d[key]) ? key : idOf(c.t); d[id] = c; have.set(bare(c.t) || c.t, id); out.added++; continue; }
            const m = d[mine], n = m.n || c.n, g = [...new Set([...(m.g || []), ...(c.g || [])])], f = m.f || c.f;
            if (n !== m.n || g.length !== (m.g || []).length || f !== m.f) { d[mine] = clean({ ...m, n, g, f }); out.filled++; }
        }
    });
    return ok ? out : false;
};
export const tagsUsed = () => { const n = {}; all().forEach(c => (c.g || []).forEach(t => { n[t] = (n[t] || 0) + 1; })); return Object.keys(n).sort((a, b) => n[b] - n[a]); };

/* ------------------------------ المزامنة: كلها في site-sync.js ------------------------------ */

let sync = null, tries = 0, busyWith = null;
export let state = 'idle';             // idle · wait · ok · off · login
const setState = (s) => { state = s; if (s === 'ok') put(ON, '1'); dispatchEvent(new CustomEvent('notebook:state')); };
const CDN = 'https://www.gstatic.com/firebasejs/10.8.1/firebase-';
// تهيئ saah.html الدخول بخياراتها عند اتصالها، وترفض المكتبة خيارات تخالف ما سبقها. فإن سبقناها هنا هيأناه بخياراتها نفسها
const prepare = async () => {
    const [a, u] = await Promise.all(['app', 'auth'].map(n => import(CDN + n + '.js')));
    if (a.getApps().length) return;
    const app = a.initializeApp({ apiKey: 'AIzaSyDF3GHcEs-By2HQBpF0905LLdV6lV2wzO4', authDomain: 'hejaili-ec4b9.firebaseapp.com', projectId: 'hejaili-ec4b9', storageBucket: 'hejaili-ec4b9.firebasestorage.app', messagingSenderId: '656532128742', appId: '1:656532128742:web:b6828996ab261bea6c8c27' });
    u.initializeAuth(app, { persistence: [u.indexedDBLocalPersistence, u.browserLocalPersistence] });
};
export const connect = () => sync ? Promise.resolve() : busyWith || (busyWith = (async () => {
    try {
        await prepare();
        const { startSync } = await import('./site-sync.js' + (tries ? '?r=' + tries : ''));
        sync = startSync({
            id: DOC, metaKey: META, localKey: KEY, defaults: {}, savedAt: Number(localStorage.getItem(AT)) || 0,
            read: raw, write: (d) => { cloud = d; put(KEY, JSON.stringify(d)); tell(); },
            decode: (f) => { const d = typeof f.data === 'string' ? JSON.parse(f.data) : null; return isObj(d) ? d : null; },
            status: { dataset: {}, style: {}, setAttribute() { }, removeAttribute() { }, set textContent(t) { setState(this.dataset.state); } }
        });
    } catch (e) { tries++; setState('off'); }
    busyWith = null;
})());
const wanted = () => document.querySelector('[data-notebook]') || waiting() > 0;
addEventListener('online', () => { if (wanted()) connect(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && !sync && navigator.onLine && wanted()) connect(); });
addEventListener('storage', (e) => { if (e.key === KEY) tell(); });

// هل سجّل الدخول من قبل على هذا الجهاز؟ تُقرأ الجلسة التي يحفظها Firebase، ولا تُنشأ قاعدته إن غابت
const session = () => new Promise(async (ok) => {
    try {
        if (Object.keys(localStorage).some(k => k.startsWith('firebase:authUser:'))) return ok(true);
        if (indexedDB.databases && !(await indexedDB.databases()).some(d => d.name === 'firebaseLocalStorageDb')) return ok(false);
        const r = indexedDB.open('firebaseLocalStorageDb');
        r.onupgradeneeded = () => r.transaction.abort();
        r.onerror = (e) => { e.preventDefault(); ok(false); };
        r.onsuccess = () => {
            const db = r.result, end = (v) => { db.close(); ok(v); };
            try {
                const q = db.transaction('firebaseLocalStorage').objectStore('firebaseLocalStorage').getAllKeys();
                q.onsuccess = () => end(q.result.some(k => String(k).startsWith('firebase:authUser:'))); q.onerror = () => end(false);
            } catch (e) { end(false); }
        };
    } catch (e) { ok(false); }
});
const known = async () => { try { if (localStorage.getItem(ON)) return true; } catch (e) { return false; } if (await session()) { put(ON, '1'); return true; } return false; };
const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

/* ------------------------------ قراءة الصفحة ------------------------------ */

const HEAD = 'h1,h2,h3,h4,h5,h6,summary,[role=heading]';
const NOT_TEXT = 'script,style,noscript,template,svg,input,textarea,select,option,[aria-hidden=true],[inert],.sr-only';
const NOT_HERE = 'input,textarea,select,[contenteditable]:not([contenteditable=false]),nav,[role=navigation],[role=menu],[role=menubar],[role=listbox],[role=tablist],[role=toolbar],[data-notebook]';
const seen = (e) => e.checkVisibility ? e.checkVisibility({ visibilityProperty: true }) : e.getClientRects().length > 0;
const elOf = (n) => n.nodeType === 1 ? n : n.parentElement;

// زر يحمل نصًا يُقرأ (كما في تطبيقات القرآن والأسماء والثواب) لا زر عمل ولا تنقل
const longest = (b) => { const w = document.createTreeWalker(b, 4); let best = null; while (w.nextNode()) if (!best || w.currentNode.data.trim().length > best.data.trim().length) best = w.currentNode; return best; };
const passage = (b) => {
    if (b.closest(NOT_HERE)) return null;
    const n = longest(b), t = n ? n.data.trim() : '';
    return t.length >= 25 && t.split(/\s+/).length >= 5 || t.includes('﴿') ? n.parentElement : null;
};
const buttonOf = (e) => e.closest('button,[role=button]');
const control = (e) => { const b = buttonOf(e); return !!b && !passage(b); };

// قطع النص المقروء تحت عنصر، بلا أزرار ولا رموز
const texts = (root, inside) => {
    const skip = new Map(), hidden = (e) => {
        if (!e || e === root.parentElement) return false;
        if (skip.has(e)) return skip.get(e);
        const v = e.matches(NOT_TEXT) || (e.matches('button,[role=button]') && !passage(e)) || hidden(e.parentElement);
        skip.set(e, v); return v;
    };
    const out = [], w = document.createTreeWalker(root, 5);
    for (let n = root.nodeType === 3 ? root : w.nextNode(); n; n = root.nodeType === 3 ? null : w.nextNode()) {
        if (inside && !inside.intersectsNode(n)) continue;
        if (n.nodeType === 1) { if (n.tagName === 'BR') out.push(n); continue; }
        if (n.data && !hidden(n.parentElement)) out.push(n);
    }
    return out;
};

// نص المدى كما يُقرأ: الأسطر عند <br> وعند انتقال الكتلة، فتبقى أشطر الشعر في أسطرها
const readRange = (range) => {
    const style = new Map(), css = (e) => style.get(e) || (style.set(e, getComputedStyle(e)), style.get(e));
    const up = (n, test) => { let e = n.parentElement; while (e && !test(css(e).display)) e = e.parentElement; return e; };
    let out = '', last = null, br = 0;
    for (const n of texts(range.commonAncestorContainer, range)) {
        if (n.nodeType === 1) { br++; continue; }
        const p = n.parentElement; if (!seen(p)) continue;
        let s = n.data.slice(n === range.startContainer ? range.startOffset : 0, n === range.endContainer ? range.endOffset : undefined);
        if (!/^(pre|break)/.test(css(p).whiteSpace)) s = s.replace(/[ \t\r\n\f]+/g, ' ');
        if (!s.trim() && !s.includes('\n')) { if (s && last && !br) out += ' '; continue; }
        const block = up(n, d => !/^(inline|contents|ruby)/.test(d)), atom = up(n, d => !/^(inline|contents|ruby)$/.test(d));
        if (last) {
            if (block !== last.block) {
                // شطران في سطر واحد من الصفحة يبقيان متتاليين، وبين البيتين سطر فارغ
                const halves = [block, last.block].every(b => b && b.tagName === 'SPAN') && block.parentElement !== last.block.parentElement;
                out = out.trimEnd() + (halves ? '\n\n' : '\n'); s = s.trimStart();
            } else if (br) { out = out.trimEnd() + '\n'.repeat(Math.min(br, 2)); s = s.trimStart(); }
            else if (atom !== last.atom && !/\s$/.test(out)) s = ' ' + s;
        }
        out += s; last = { block, atom }; br = 0;
    }
    return out.replace(/ {2,}/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim();
};
const whole = (e) => { const r = document.createRange(); r.selectNodeContents(e); return r; };
const textOf = (e) => readRange(whole(e)).replace(/\s*\n\s*/g, ' ');

// العناوين التي تقع العبارة تحتها، من الأعلى إلى الأدنى
const level = (h) => h.tagName === 'SUMMARY' ? 5.5 : Number(h.getAttribute('aria-level') || h.tagName[1]) || 7;
const flat = (e) => e.textContent.replace(/\s+/g, ' ').trim();
const headIn = (s) => { // كتلة ليست إلا ترويسة لما بعدها
    const hs = [...s.querySelectorAll(HEAD)].filter(seen); if (!hs.length) return null;
    const top = hs.reduce((a, b) => level(b) < level(a) ? b : a);
    return s.tagName === 'HEADER' || level(top) === 1 || (hs.length === 1 && flat(s).length - flat(top).length < (level(top) === 2 ? 160 : 90)) ? top : null;
};
const headsOf = (el) => {
    const out = []; let low = 9;
    for (let n = el; n && n !== document.documentElement; n = n.parentElement) {
        for (let s = n; s; s = s.previousElementSibling) {
            const h = s.matches(HEAD) ? s : s === n ? null : headIn(s);
            if (h && seen(h) && level(h) < low && !h.closest('[inert]')) { out.unshift(h); low = level(h); }
        }
    }
    if (low > 1) { const h = [...document.querySelectorAll('h1')].find(h => seen(h) && !h.closest('[inert]') && !h.contains(el)); if (h) out.unshift(h); }
    return out;
};

// صفحة بلا عناوين: السطر القصير الذي فوق العبارة
const above = (el) => { for (let n = el, i = 0; n && n !== document.body && i < 5; n = n.parentElement, i++) { const s = n.previousElementSibling; if (!s) continue; if (s.matches(HEAD) || s.querySelector(HEAD)) return ''; const t = s.matches(NOT_HERE) ? '' : short(s, 90); if (t) return t; } return ''; };

const pageOf = (path) => decodeURIComponent(path.split('/').pop() || 'index.html');
const safe = (u) => typeof u === 'string' && /^[\w-]+\.html([?#][^\s<>"]*)?$/.test(u);
const SITE = /^(hejaili(\.com)?|hejaili digital repository|digital repository)$/i;
const slug = (s) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const titleParts = () => {
    const parts = document.title.split(/\s*[|·]\s*/).map(s => s.trim()).filter(s => s && !SITE.test(s));
    const file = pageOf(location.pathname).replace(/\.html$/, ''), s = parts.find(p => slug(p) === file) || parts[parts.length - 1] || file;
    return { section: s, rest: parts.filter(p => p !== s) };
};

/* الصفحات التي لا يتغير رابطها بتغير الموضوع: تُعرف بما فيها لا باسمها.
   save(): ما يلزم لإعادة فتح الموضوع، أو null · open(v, clip): يفتحه · hash(): رابط الموضوع المعروض إن خلا العنوان منه */
/* global showDetail, currentEditingSurahId, selectChapter, selectSection, database */
const VIEWS = [
    { // quran.html
        on: () => typeof showDetail === 'function' && typeof currentEditingSurahId !== 'undefined',
        save: () => document.getElementById('detailView')?.classList.contains('hidden') ? null : { surah: currentEditingSurahId },
        open: (v) => { if (v.surah) showDetail(v.surah); }
    },
    { // thawab.html ، ومن نتائج البحث فيها يُعرف الباب من النص نفسه
        on: () => typeof selectChapter === 'function' && typeof database !== 'undefined' && Array.isArray(database),
        save: (text) => {
            const k = bare(text);
            for (const ch of database) for (const s of ch.sections || []) if ((s.hadiths || []).some(h => bare(h.text).includes(k))) return { m: ch.title, k: s.title, n: ch.sections.indexOf(s) };
            return null;
        },
        open: (v, c) => { const i = database.findIndex(x => x.title === (v.m || c.m)); if (i < 0) return; selectChapter(i); const j = (database[i].sections || []).findIndex(x => x.title === (v.k || c.k)); if (j > 0) selectSection(j); }
    },
    { // travel.html
        on: () => typeof window.renderCities === 'function' && !!document.getElementById('breadcrumb'),
        save: () => {
            const b = document.querySelector('#breadcrumb [onclick^="renderCities("]'); if (!b) return null;
            const args = [...b.getAttribute('onclick').matchAll(/'((?:[^'\\]|\\.)*)'/g)].map(m => m[1].replace(/\\(.)/g, '$1')), city = b.parentElement.lastElementChild;
            return { at: args, city: city.tagName === 'SPAN' ? city.textContent.trim() : undefined };
        },
        open: (v) => { if (!Array.isArray(v.at)) return; window.renderCities(...v.at); if (v.city) window.renderCityDetails(v.at[0], v.at[1], v.city); }
    },
    { // on-this-day.html دون تاريخ في رابطها تعرض يوم فتحها
        on: () => !!document.getElementById('otd-day') && !location.hash,
        hash: () => { const [m, d] = ['otd-month', 'otd-day'].map(i => document.getElementById(i).value); return m && d ? `#${m}-${d}` : ''; }
    },
    { // شاشة القراءة المتتابعة في التطبيقات: يُحفظ رابط الباب أو الاسم المعروض، لا رابط الشاشة
        on: () => /^#read\b/.test(location.hash) && !!document.querySelector('main [data-go*="/"]'),
        hash: () => '#' + document.querySelector('main [data-go*="/"]').dataset.go
    }
];
const viewNow = () => VIEWS.find(v => { try { return v.on(); } catch (e) { return false; } });

/* ------------------------------ القائل والسورة والتخريج ------------------------------ */

const OPEN = /^[\s]*[«﴿"“]/, SOURCE = 'figcaption,cite,.by,.src,.say-by,.narrator,.source';
const tidy = (s) => { s = s.replace(/\s*\n\s*/g, ' ').replace(/^[\s\-–—،:([﴾»]+|[\s\-–—،:]+$/g, '').trim(); return (/^[^([]*[)\]]$/.test(s) ? s.slice(0, -1) : s).replace(/^(?:قال|المرجع|المصدر)\s*:?\s+/, ''); };
const short = (e, n = 170) => { if (!e || !seen(e) || e.matches(HEAD) || e.querySelector(HEAD)) return ''; const t = textOf(e); return /\p{L}{2}/u.test(t) && t.length <= n ? t : ''; };
// اسم القائل ثم وصفه
const named = (e) => { const t = short(e), b = e.querySelector('b,strong,.font-bold'), n = b && textOf(b); return n && t.startsWith(n + ' ') && /^\p{L}/u.test(t.slice(n.length + 1)) ? n + '، ' + t.slice(n.length + 1) : t; };
const speaker = (range) => {
    const start = elOf(range.startContainer), end = elOf(range.endContainer);
    let leaf = start; while (leaf.parentElement && /^inline/.test(getComputedStyle(leaf).display)) leaf = leaf.parentElement;
    const cut = (a, b) => { const r = document.createRange(); r.selectNodeContents(leaf); if (a) r.setStart(range.endContainer, range.endOffset); else r.setEnd(range.startContainer, range.startOffset); return r.toString(); };
    const before = cut(0), after = leaf.contains(end) ? cut(1) : '', picked = range.toString();

    // ما يلي النص في سطره: ﴿...﴾ (البقرة: 255) ، و«...» رواه مسلم
    const tail = after.replace(/^[^﴾»()[\]]*[﴾»]/, ''), near = /[﴾»]\s*$/.test(picked) || tail !== after ? tail : after;
    const inner = picked.includes('﴾') ? picked.slice(picked.lastIndexOf('﴾')) : '', verse = (picked + after).includes('﴾') && (inner.slice(1) + near).match(/^[\s.،]*[([]\s*((?:سورة\s+)?[^()[\]:،]{2,30}[:،]\s*(?:الآي\S+\s*)?[\d٠-٩][\d٠-٩\s\-–،,]*)[)\]]/);
    if (verse) return tidy(verse[1]);
    const told = near.match(/^[\s.،()[\]-]*((?:رواه|أخرجه|متفق عليه|صحيح البخاري|صحيح مسلم)[^«»\n.()[\]]{0,90})/);
    if (told) return tidy(told[1]);

    // ثم ما كُتب بجانبه في البطاقة نفسها
    const quoted = OPEN.test(leaf.textContent) || OPEN.test(picked) || !!start.closest('blockquote,q');
    for (let n = leaf, i = 0; n && i < 4 && n !== document.body; n = n.parentElement, i++) {
        const next = [], prev = [];
        for (let s = n.nextElementSibling; s && next.length < 3 && !s.matches(HEAD); s = s.nextElementSibling) next.push(s);
        for (let s = n.previousElementSibling; s && prev.length < 2 && !s.matches(HEAD); s = s.previousElementSibling) prev.push(s);
        const ref = next.find(s => s.matches(SOURCE) || s.tagName === 'SMALL');
        if (ref) { const t = short(ref, 400); if (t) return tidy(t).slice(0, 400); }
        if (quoted) {
            const who = prev.find(s => !OPEN.test(s.textContent) && (s.matches('b,strong,.font-bold') || s.querySelector('b,strong,.font-bold')) && short(s));
            const book = next.map(s => s.querySelector('a[target=_blank]')).find(a => a && short(a));
            const line = !who && next[0] && !OPEN.test(next[0].textContent) && short(next[0]);
            if (who) return tidy([named(who), book && short(book)].filter(Boolean).join('، '));
            if (line) return tidy(line);
        }
        if (/^(LI|ARTICLE|FIGURE|SECTION|MAIN|TR|TD)$/.test(n.tagName) || n.nextElementSibling?.matches(HEAD)) break;
    }
    // ثم «قال فلان: »
    if (OPEN.test(picked) || before.lastIndexOf('«') > before.lastIndexOf('»')) {
        const m = before.replace(/«[^«»]*$/, '').match(/(?:^|[\s،.؛(])[وف]?(?:قال|يقول|كتب|أنشد)\s+([^«»:.،؛()]{3,50}?)\s*:\s*$/);
        if (m && !/^(له|لها|لهم|لي|لنا|فيه|فيها|فيهم|عنه|عنها|عنهم|إنه|تعالى)$/.test(m[1])) return tidy(m[1]);
        if (m && m[1] === 'تعالى') return 'القرآن الكريم';
    }
    return '';
};

/* ------------------------------ من المدى إلى عبارة ------------------------------ */

const GAP = /[\s\u200b-\u200f\u2060]/, squash = (s) => s.replace(/[\s\u200b-\u200f\u2060]+/g, '');
// نص الصفحة متصلًا بلا مسافات، مع موضع كل حرف منه
const pageText = () => {
    let s = ''; const at = [];
    for (const n of texts(document.body)) if (n.nodeType === 3) for (let i = 0; i < n.data.length; i++) if (!GAP.test(n.data[i])) { s += n.data[i]; at.push([n, i]); }
    return { s, at };
};
const clipOf = (range) => {
    const t = readRange(range); if (!/[\p{L}\p{N}]/u.test(t)) return null;
    const { section, rest } = titleParts(), view = viewNow(), page = pageOf(location.pathname);
    const like = (a, b) => { const x = bare(a), y = bare(b); return x === y || (y.length > 5 && x.startsWith(y)); };
    const heads = headsOf(elOf(range.startContainer)).map(h => textOf(h).replace(/\s*[(（]?\d+[)）]?$/, '').slice(0, 160)).filter(h => h && !like(h, section));
    const v = view?.save?.(t) || undefined, m = v?.m || heads[0] || rest[0] || above(elOf(range.startContainer)), k = v?.k || heads.slice(1).slice(-2).join(' › ');
    // ترتيب الورود: عدد الأحرف قبل العبارة، وما حولها يميّزها عن مثلها في الصفحة
    const { s, at } = pageText(), len = squash(t).length;
    let was = null, hit = false; const first = at.findIndex(([n, i]) => { if (n !== was) { was = n; hit = range.intersectsNode(n); } return hit && (n !== range.startContainer || i >= range.startOffset); });
    let by = speaker(range); if (!by && t.includes('﴿') && /^سورة\s/.test(m)) by = m;
    return clean({
        t, b: by && bare(by) !== bare(t) ? by : '', s: section, m, k,
        u: page + location.search + (view?.hash?.() || location.hash), o: first < 0 ? undefined : first + (v?.n || 0) * 1e6, v: v && !v.m ? v : undefined,
        q: first < 0 ? '' : s.slice(Math.max(0, first - 24), first) + '|' + s.slice(first + len, first + len + 24)
    });
};

/* ------------------------------ العودة إلى الموضع ------------------------------ */

const locate = (clip, loose) => {
    const { s, at } = pageText(), [pre = '', post = ''] = (clip.q || '').split('|');
    let hay = s, map = null, needle = squash(clip.t), best = null;
    const find = () => {
        if (!needle) return;
        for (let i = hay.indexOf(needle); i >= 0; i = hay.indexOf(needle, i + 1)) {
            const a = map ? map[i] : i, b = map ? map[i + needle.length - 1] : i + needle.length - 1, [n1, o1] = at[a], [n2, o2] = at[b];
            const box = n1.parentElement.closest('details:not([open])'), score = (pre && s.slice(0, a).endsWith(pre) ? 2 : 0) + (post && s.startsWith(post, b + 1) ? 2 : 0) + (seen(n1.parentElement) ? 1 : 0);
            if (!score && !box) continue;
            if (!best || score > best.score) { const r = document.createRange(); r.setStart(n1, o1); r.setEnd(n2, o2 + 1); best = { score, r }; }
        }
    };
    find();
    if (!best && loose) { // عُدّل التشكيل أو العلامات بعد الحفظ
        hay = ''; map = []; for (let i = 0; i < s.length; i++) for (const ch of bare(s[i])) { hay += ch; map.push(i); }
        needle = bare(clip.t); if (needle.length > 5) find();
    }
    return best && best.r;
};
const mark = (range) => {
    if (window.Highlight && CSS.highlights) {
        const css = document.createElement('style'); css.textContent = '::highlight(notebook){background-color:#f7d774;color:#2c2017}'; document.head.append(css);
        CSS.highlights.set('notebook', new Highlight(range));
        const off = () => { CSS.highlights.delete('notebook'); css.remove(); removeEventListener('pointerdown', off, true); };
        setTimeout(() => addEventListener('pointerdown', off, true), 1500); setTimeout(off, 15000);
        return;
    }
    quiet = true; const s = getSelection(); s.removeAllRanges(); s.addRange(range); setTimeout(() => { quiet = false; }, 1200);
};
const reveal = (range) => {
    for (let d = elOf(range.startContainer).closest('details'); d; d = d.parentElement?.closest('details')) d.open = true;
    const el = elOf(range.startContainer), go = () => {
        if (!el.isConnected) return;
        const r = range.getBoundingClientRect(), mid = (r.top + Math.min(r.bottom, r.top + innerHeight * .6)) / 2;
        if (mid > innerHeight * .2 && mid < innerHeight * .75 && r.right > 0 && r.left < innerWidth) return;
        el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
        const q = range.getBoundingClientRect(), y = (q.top + Math.min(q.bottom, q.top + innerHeight * .6)) / 2;
        if (y < innerHeight * .2 || y > innerHeight * .75) scrollBy({ top: y - innerHeight * .45, behavior: 'instant' });
    };
    // بعض الصفحات تضبط موضعها بعد اكتمال الخطوط والصور، فيُثبّت الموضع حتى يلمسها القارئ
    let held = true; const back = () => { if (held) go(); }, free = () => { held = false; removeEventListener('scroll', back); };
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(e => addEventListener(e, free, { passive: true, once: true, capture: true }));
    const keep = () => { go(); [120, 350, 700, 1100, 1700, 2600].forEach(ms => setTimeout(() => { if (held) go(); }, ms)); };
    keep(); addEventListener('scroll', back, { passive: true }); setTimeout(free, 4000);
    if (document.readyState !== 'complete') addEventListener('load', () => { if (held) keep(); }, { once: true });
    mark(range);
};
const comeBack = async () => {
    const g = json(GOTO); if (!g || !(Date.now() - g.at < 60000)) return;
    const clip = get(g.id); if (!clip || !safe(clip.u) || pageOf(clip.u.split(/[?#]/)[0]) !== pageOf(location.pathname)) return;
    localStorage.removeItem(GOTO);
    const wait = (ms) => new Promise(r => setTimeout(r, ms));
    const view = viewNow(), opens = view?.open && (clip.v || view === VIEWS[1]);
    const reopen = () => { if (opens) try { view.open(clip.v || {}, clip); } catch (e) { } };
    // ما يُفتح بدالة ينتظر اكتمال الصفحة، فبعضها يعرض صفحته الأولى عندئذ
    if (opens) { if (document.readyState !== 'complete') await Promise.race([new Promise(r => addEventListener('load', r, { once: true })), wait(6000)]); await wait(150); reopen(); }
    for (let i = 0; i < 40; i++) {
        if (getComputedStyle(document.body).visibility !== 'hidden') { const r = locate(clip, i > 12 && i % 6 === 0); if (r) return reveal(r); if (i === 12) reopen(); }
        await wait(200);
    }
    // تغيّر النص بعد حفظه: يُفتح الجزء الذي كان فيه
    for (const name of [...(clip.k || '').split(' › ').reverse(), clip.m || '']) {
        const h = name && [...document.querySelectorAll(HEAD)].find(h => seen(h) && bare(h.textContent).startsWith(bare(name)));
        if (h) { h.scrollIntoView({ block: 'start', behavior: 'instant' }); scrollBy({ top: -90, behavior: 'instant' }); return say('لم أجد العبارة بنصها، وهذا هو الجزء الذي وردت فيه.'); }
    }
    say('لم أجد العبارة في الصفحة. لعلها عُدّلت بعد حفظها.');
};
// تستدعيها صفحة قطوف قبل فتح الرابط
export const willOpen = (id) => put(GOTO, JSON.stringify({ id, at: Date.now() }));
export const linkOf = (c) => safe(c.u) ? c.u : '';

/* ------------------------------ الواجهة ------------------------------ */

export const EDITOR_CSS = `
.ed label{display:block;font-weight:700;font-size:15px;margin:0 0 6px;color:#3f3a33}
.ed textarea,.ed input,.field{width:100%;font:500 17px/1.7 'Tajawal','Cairo',system-ui,sans-serif;color:#2c2823;background:#fff;border:1px solid #d8cfbe;border-radius:12px;padding:9px 13px;box-sizing:border-box}
.ed textarea,textarea.field{resize:vertical;min-height:78px;display:block}
.ed textarea:focus,.ed input:focus,.field:focus{outline:2px solid #8a5a12;outline-offset:1px;border-color:transparent}
.ed .tags{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}
.ed .tag{font:700 15px/1 'Tajawal','Cairo',system-ui,sans-serif;min-height:40px;padding:0 14px;border-radius:20px;border:1px solid #d8cfbe;background:#fdfbf6;color:#3f3a33;cursor:pointer}
.ed .tag[aria-pressed=true]{background:#6e4608;border-color:#6e4608;color:#fff}
.ed .part+.part{margin-top:14px}`;
/* خانتا الملاحظة والوسوم: يستعملهما الزر وصفحة قطوف */
export const editor = (clip) => {
    const box = document.createElement('div'), on = new Set(clip.g || []); box.className = 'ed';
    box.innerHTML = `<div class="part"><label for="ed-n">ملاحظة</label><textarea id="ed-n" rows="2" dir="auto" maxlength="5000"></textarea></div>
        <div class="part"><label for="ed-t">الوسوم</label><div class="tags" role="group" aria-label="الوسوم"></div><input id="ed-t" type="text" dir="auto" maxlength="40" autocomplete="off" enterkeyhint="done" placeholder="وسم آخر"></div>`;
    const note = box.querySelector('textarea'), input = box.querySelector('input'), tags = box.querySelector('.tags'); note.value = clip.n || '';
    const pool = [...new Set([...(clip.g || []), ...TAGS, ...tagsUsed()])];
    const paint = () => {
        const q = fold(input.value), hit = pool.filter(t => on.has(t) || !q || fold(t).includes(q));
        tags.innerHTML = hit.slice(0, Math.max(14, on.size)).map(t => `<button type="button" class="tag" data-t="${esc(t)}" aria-pressed="${on.has(t)}">${esc(t)}</button>`).join('');
    };
    const take = () => { input.value.split(/[,،\n#]+/).map(s => s.replace(/\s+/g, ' ').trim()).filter(Boolean).forEach(t => { const old = pool.find(p => fold(p) === fold(t)) || t; if (!pool.includes(old)) pool.unshift(old); on.add(old); }); input.value = ''; paint(); };
    tags.addEventListener('click', (e) => { const b = e.target.closest('.tag'); if (!b) return; const t = b.dataset.t; on.has(t) ? on.delete(t) : on.add(t); if (input.value) input.value = ''; paint(); [...tags.children].find(x => x.dataset.t === t)?.focus(); });
    input.addEventListener('input', () => /[,،]/.test(input.value) ? take() : paint());
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && input.value.trim()) { e.preventDefault(); e.stopPropagation(); take(); } });
    paint();
    return { box, value: () => { take(); return { n: note.value.trim(), g: [...on] }; }, focus: () => note.focus() };
};

const ICON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M6 4h12v16l-6-4.500L6 20z"/></svg>';
let host = null, ui = null, chip = null, card = null, quiet = false, ready = null, press = null, touch = matchMedia('(pointer: coarse)').matches, dragging = false, cardTimer = 0;
const build = () => {
    if (host) return;
    host = document.createElement('div'); host.id = 'notebook-clip'; host.lang = 'ar'; host.dir = 'rtl';
    host.style.cssText = 'position:fixed;inset:auto 0 0 0;width:auto;height:0;z-index:2147483000;margin:0;padding:0;border:0;background:none;visibility:visible;overflow:visible';
    ui = host.attachShadow({ mode: 'open' });
    ui.innerHTML = `<style>
        *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}[hidden]{display:none!important}
        button,a{font:700 16px/1 'Tajawal','Cairo',system-ui,sans-serif}
        #chip{position:fixed;display:flex;align-items:center;gap:7px;min-height:38px;padding:0 15px;border:1px solid #c79a4e;border-radius:20px;background:#3b2a1c;color:#fbf3e0;box-shadow:0 6px 18px -6px rgba(0,0,0,.55);cursor:pointer;white-space:nowrap;user-select:none;-webkit-user-select:none}
        #chip.low{left:50%;transform:translateX(-50%);min-height:48px;padding:0 24px;border-radius:24px;font-size:18px}
        #chip:focus-visible,.act:focus-visible{outline:3px solid #c79a4e;outline-offset:2px}
        #card{position:fixed;left:50%;transform:translateX(-50%);width:min(440px,calc(100vw - 24px));max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);overflow-y:auto;background:#fbf7ee;color:#2c2823;border:1px solid #c79a4e;border-radius:18px;box-shadow:0 14px 40px -12px rgba(0,0,0,.6);padding:12px 16px;font:500 16.500px/1.7 'Tajawal','Cairo',system-ui,sans-serif;text-align:right}
        #card p{margin:0}#card .more{color:#6b5b48;font-size:15px}#card .warn{color:#8a3a06;font-weight:700}
        .row{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px}.row>p{flex:1 1 130px}.acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
        .act{min-height:44px;padding:0 14px;border-radius:12px;border:0;background:none;color:#6e4608;cursor:pointer;display:inline-flex;align-items:center;text-decoration:none}
        .act:hover{background:#efe4cd}.act.main{background:#6e4608;color:#fff;padding:0 22px}.act.main:hover{background:#573704}.act:disabled{opacity:.6}
        form .part{margin-top:10px}${EDITOR_CSS}
    </style><button type="button" id="chip" hidden></button><div id="card" role="status" hidden></div>`;
    chip = ui.getElementById('chip'); card = ui.getElementById('card');
    // ما يجري داخل الزر والرسالة لا يصل إلى الصفحة، فلا تنتقل ولا تُغلق شيئًا
    ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'touchstart', 'touchend', 'keydown', 'keyup', 'input', 'change', 'submit'].forEach(t => host.addEventListener(t, e => e.stopPropagation()));
    chip.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') e.preventDefault(); chip.dataset.hold = '1'; });
    chip.addEventListener('click', () => { const c = ready, gate = chip.dataset.gate; hideChip(); if (gate) return signIn(c); if (c) save(c); });
    card.addEventListener('pointerenter', () => clearTimeout(cardTimer));
    card.addEventListener('focusin', () => clearTimeout(cardTimer));
    document.documentElement.append(host);
};
// أعلى ما يشغله شريط ثابت في أسفل الشاشة، ليظهر الزر فوقه
const floor = (half) => {
    let y = innerHeight; const spots = [-half, 0, half].map(d => innerWidth / 2 + d);
    for (let i = 0; i < 6; i++) {
        let top = y;
        for (const x of spots) for (const d of [6, 26, 50]) for (const e of document.elementsFromPoint(x, y - d)) {
            if (e === host || host.contains(e)) continue;
            for (let p = e, b = buttonOf(e); p && p !== document.body; p = p.parentElement) {
                if (!/^(fixed|sticky)$/.test(getComputedStyle(p).position)) continue;
                // شاشة ثابتة تملأ الصفحة (كمحطات «ساعة مع الرحمن»): يُراعى زرها السفلي لا هي كلها
                let r = p.getBoundingClientRect(); if (b && !passage(b) && r.height > innerHeight * .5) r = b.getBoundingClientRect();
                if (r.height && r.height < innerHeight * .35 && r.top > innerHeight * .5 && r.top < top) top = r.top;
            }
        }
        if (top === y) break; y = top;
    }
    return Math.max(innerHeight - y + 12, 18);
};
const lift = (el, half) => { const y = floor(half); el.style.top = 'auto'; el.style.right = 'auto'; el.style.left = '50%'; el.style.bottom = y > 18 ? y + 'px' : 'calc(18px + env(safe-area-inset-bottom))'; };
const hideChip = () => { ready = null; if (chip) { chip.hidden = true; delete chip.dataset.hold; delete chip.dataset.gate; } };
const showChip = (range, label, gate) => {
    build(); chip.innerHTML = ICON + `<span>${label}</span>`; gate ? chip.dataset.gate = '1' : delete chip.dataset.gate;
    const low = touch || innerWidth < 640; chip.classList.toggle('low', low); chip.hidden = false;
    if (low) return lift(chip, 60);
    const rs = [...range.getClientRects()].filter(r => r.width > 1), r = rs[rs.length - 1] || range.getBoundingClientRect(), w = chip.offsetWidth, h = chip.offsetHeight;
    if (r.bottom < 0 || r.top > innerHeight) { chip.hidden = true; return; }
    const rtl = getComputedStyle(elOf(range.endContainer)).direction === 'rtl', x = (rtl ? r.left : r.right) - w / 2, y = r.bottom + 8 + h > innerHeight ? r.top - h - 8 : r.bottom + 8;
    chip.style.bottom = 'auto'; chip.style.right = 'auto'; chip.style.left = Math.max(8, Math.min(innerWidth - w - 8, x)) + 'px'; chip.style.top = Math.max(8, y) + 'px';
};

const showCard = (html, ms) => {
    build(); clearTimeout(cardTimer); card.innerHTML = html; card.hidden = false; lift(card, Math.min(200, innerWidth / 2 - 14));
    if (ms) cardTimer = setTimeout(hideCard, ms);
};
const hideCard = () => { clearTimeout(cardTimer); if (card) { card.hidden = true; card.innerHTML = ''; } last = null; };
const say = (t) => showCard(`<div class="row"><p>${esc(t)}</p><button type="button" class="act" data-do="close">حسنًا</button></div>`, 7000) || wire();
const wire = (on = {}) => card.querySelectorAll('[data-do]').forEach(b => b.addEventListener('click', () => (on[b.dataset.do] || hideCard)()));

// بعد الحفظ: ملاحظة أو وسم، وتراجع، وتنبيه إن بقيت العبارة في هذا الجهاز وحده
let last = null;
const saved = () => {
    if (!last || last.editing) return;
    const login = state === 'login', off = state === 'off' || !navigator.onLine;
    showCard(`<div class="row"><p><b>${login ? 'حُفظت في هذا ' + (installed() ? 'التطبيق' : 'الجهاز') + ' فقط' : 'حُفظت في قطوف'}</b></p><span><button type="button" class="act" data-do="note">ملاحظة أو وسم</button><button type="button" class="act" data-do="undo">تراجع</button></span></div>
        ${login ? `<p class="warn">لن تصل إلى قطوف حتى تسجّل الدخول ${installed() ? 'من هنا' : ''}.</p><div class="acts"><button type="button" class="act main" data-do="login">تسجيل الدخول</button><button type="button" class="act" data-do="close">لاحقًا</button></div>` : off ? '<p class="more">محفوظة في هذا الجهاز، وتصل إلى بقية أجهزتك عند عودة الاتصال.</p>' : ''}`, login ? 0 : 7000);
    wire({ note: () => note(last.id), undo: () => { const id = last.id; hideCard(); drop(id); say('تراجعت عن الحفظ.'); }, login: () => signIn() });
};
const note = (id) => {
    const c = get(id); if (!c) return hideCard();
    const ed = editor(c); if (last) last.editing = true;
    showCard('<form></form>'); const f = card.firstElementChild; f.append(ed.box); f.insertAdjacentHTML('beforeend', '<div class="acts"><button class="act main">حفظ</button><button type="button" class="act" data-do="close">إلغاء</button></div>');
    f.addEventListener('submit', (e) => { e.preventDefault(); const v = ed.value(), ok = patch(id, v); hideCard(); say(ok ? 'حُفظت الإضافة.' : FULL); });
    f.addEventListener('keydown', (e) => { if (e.key === 'Escape') hideCard(); });
    wire(); lift(card, Math.min(200, innerWidth / 2 - 14)); ed.focus();
};
const FULL = 'لم تُحفظ: مساحة التخزين في هذا المتصفح ممتلئة أو معطّلة.';
const save = (c) => {
    getSelection().removeAllRanges();
    if (c.t.length > MAX) return say(`النص طويل. ظلّل عبارة لا تزيد على ${MAX.toLocaleString('en-US')} حرف.`);
    const old = same(c.t);
    if (old) {
        showCard(`<div class="row"><p><b>هذه العبارة محفوظة من قبل</b></p><span><button type="button" class="act" data-do="note">${old.n || old.g ? 'تعديل ملاحظتها' : 'ملاحظة أو وسم'}</button><button type="button" class="act" data-do="close">حسنًا</button></span></div>`, 8000);
        return wire({ note: () => note(old.id) });
    }
    const done = add(c); if (!done) return say(FULL);
    last = { id: done.id }; saved();
};

/* الدخول من داخل التطبيق المثبت: بياناته في بعض الجوالات منفصلة عن المتصفح، ولا يكفيه الدخول من الموقع */
const signIn = (then) => {
    connect();
    showCard(`<form class="ed"><p><b>تسجيل الدخول إلى قطوف</b></p><p class="more">بحساب موقعك نفسه، ويكفي مرة واحدة في هذا ${installed() ? 'التطبيق' : 'الجهاز'}.</p>
        <div class="part"><label for="si-e">البريد الإلكتروني</label><input id="si-e" type="email" dir="ltr" autocomplete="username" required></div>
        <div class="part"><label for="si-p">كلمة المرور</label><input id="si-p" type="password" dir="ltr" autocomplete="current-password" required></div>
        <p class="warn" id="si-x" role="alert"></p><div class="acts"><button class="act main">دخول</button><button type="button" class="act" data-do="close">إلغاء</button>${then ? '<button type="button" class="act" data-do="never">لا تسألني هنا</button>' : ''}</div></form>`);
    wire({ never: () => { put('notebook_no', '1'); hideCard(); } }); const f = card.querySelector('form'), $ = (i) => ui.getElementById(i); $('si-e').focus();
    f.addEventListener('submit', async (e) => {
        e.preventDefault(); const b = f.querySelector('.main'); b.disabled = true; $('si-x').textContent = '';
        try {
            await connect(); if (!sync) throw { code: 'auth/network-request-failed' };
            const a = await import(CDN + 'auth.js');
            await a.signInWithEmailAndPassword(a.getAuth(), $('si-e').value.trim(), $('si-p').value);
            put(ON, '1'); hideCard(); then ? save(then) : say('تم الدخول، وستصل عباراتك إلى قطوف.');
        } catch (x) {
            if (!$('si-x')) return; b.disabled = false;
            $('si-x').textContent = { 'auth/too-many-requests': 'محاولات كثيرة. انتظر قليلًا ثم أعد المحاولة.', 'auth/network-request-failed': 'يلزم الاتصال بالإنترنت لتسجيل الدخول.' }[x.code] || (/^auth\//.test(x.code || '') ? 'البريد أو كلمة المرور غير صحيحة.' : 'تعذر الاتصال. تأكد من الإنترنت ثم أعد المحاولة.');
        }
    });
};

/* ------------------------------ التظليل ------------------------------ */

// هل تفتح الصفحة الآن نافذة تحرير؟
const editing = () => {
    if (document.activeElement?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable=false])')) return true;
    return [...document.querySelectorAll('dialog[open],[role=dialog],[aria-modal=true],[id*=modal i]')].some(e => seen(e) && e.querySelector('input,textarea,select'));
};
const allowed = (range) => {
    const a = elOf(range.startContainer), b = elOf(range.endContainer);
    return a && b && document.body.contains(a) && document.body.contains(b) && ![a, b].some(e => e.closest(NOT_HERE) || control(e)) && !a.closest('dialog[open]') && !editing();
};
const offer = async (range) => {
    if (!allowed(range)) return hideChip();
    const text = readRange(range); if (text.replace(/[^\p{L}\p{N}]/gu, '').length < 2) return hideChip();
    const mine = offer.n = (offer.n || 0) + 1, ok = await known(); if (mine !== offer.n) return;
    // في تطبيق مثبت لم يُسجَّل الدخول فيه: لا زر حفظ، بل تنبيه إلى الدخول، ويُسكت بإغلاقه
    if (!ok && !(installed() && !localStorage.getItem('notebook_no'))) return hideChip();
    const c = clipOf(range); if (!c) return hideChip();
    if (card && !card.hidden && !card.querySelector('form')) hideCard();
    ready = c; showChip(range, ok ? 'حفظ' : 'سجّل الدخول لحفظ العبارات', !ok);
};
let timer = 0;
const look = () => {
    if (quiet || dragging) return;
    const s = getSelection(); if (!s || s.isCollapsed || !s.rangeCount) { if (!press?.shown && !chip?.dataset.hold) hideChip(); return; }
    offer(s.getRangeAt(0).cloneRange()).catch(() => hideChip());
};
const later = (ms) => { clearTimeout(timer); timer = setTimeout(look, ms); };

/* نص داخل زر (في تطبيقات القرآن والأسماء والثواب) لا يقبل التظليل: الضغطة المطوّلة عليه تعرض زر الحفظ */
const cancelPress = () => { if (press && !press.shown) { clearTimeout(press.t); press = null; } };
const startPress = (e) => {
    if (press?.shown) { press = null; hideChip(); }
    if (e.button || host?.contains(e.target)) return;
    const b = e.target.closest?.('button,[role=button]'), p = b && passage(b); if (!p) return;
    const r = whole(p); if (!allowed(r)) return;
    press = { x: e.clientX, y: e.clientY, b, t: setTimeout(() => { if (press) { press.shown = true; press.fresh = true; offer(r).catch(() => { }); } }, 480) };
};

const start = () => {
    if (document.documentElement.dataset.notebook === 'home') return;   // صفحة قطوف نفسها
    document.addEventListener('selectionchange', () => later(touch ? 260 : 120));
    addEventListener('pointerdown', (e) => { if (host?.contains(e.target)) return; if (chip) delete chip.dataset.hold; touch = e.pointerType !== 'mouse'; dragging = !touch; if (card && !card.hidden && !card.querySelector('form') && !card.querySelector('.warn')) hideCard(); startPress(e); }, true);
    addEventListener('pointermove', (e) => { if (press && !press.shown && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 10) cancelPress(); }, { capture: true, passive: true });
    addEventListener('pointerup', () => { dragging = false; cancelPress(); later(40); }, true);
    addEventListener('pointercancel', () => { dragging = false; cancelPress(); later(260); }, true);
    // الضغطة المطوّلة لا تفتح ما يفتحه الزر عند نقره
    addEventListener('click', (e) => { if (press?.fresh && !host?.contains(e.target)) { press.fresh = false; if (press.b.contains(e.target)) { e.preventDefault(); e.stopImmediatePropagation(); } } }, true);
    addEventListener('contextmenu', (e) => { if (press && press.b.contains(e.target) && touch) e.preventDefault(); }, true);
    addEventListener('scroll', () => { cancelPress(); if (chip && !chip.hidden && !chip.classList.contains('low')) later(80); }, { capture: true, passive: true });
    addEventListener('resize', () => { if (chip && !chip.hidden) later(80); if (card && !card.hidden) lift(card, Math.min(200, innerWidth / 2 - 14)); });
    addEventListener('hashchange', () => { press = null; hideChip(); });
    addEventListener('notebook:state', () => { if (last && !last.editing && card && !card.hidden) saved(); });
};

// عبارات حُفظت هنا من قبل ولم تصل إلى قطوف: تُرسل الآن، ويُنبَّه إن منعها شيء
const settle = async () => {
    if (wanted()) connect();
    if (document.documentElement.dataset.notebook === 'home') return;
    let told = false, stuck = 0; try { told = !!sessionStorage.getItem('notebook_later'); } catch (e) { }
    const check = () => {
        const n = waiting(); if (told || !n || last || (card && !card.hidden)) return;
        const many = n === 1 ? 'عبارة واحدة' : n === 2 ? 'عبارتان' : n < 11 ? `${n} عبارات` : `${n} عبارة`, here = installed() ? 'هذا التطبيق' : 'هذا الجهاز';
        const show = (t, b) => { told = true; try { sessionStorage.setItem('notebook_later', '1'); } catch (e) { } showCard(`<p class="warn">في ${here} ما لم يصل إلى قطوف بعد: ${many}.</p><p class="more">${t}</p><div class="acts">${b}<button type="button" class="act" data-do="close">لاحقًا</button></div>`); wire({ login: () => signIn() }); };
        if (state === 'login') show('سجّل الدخول هنا ليصل إلى بقية أجهزتك.', '<button type="button" class="act main" data-do="login">تسجيل الدخول</button>');
        else if (state === 'off' && navigator.onLine && stuck++ > 4) show('تعذر الرفع الآن، وستُعاد المحاولة تلقائيًا.', '');
    };
    addEventListener('notebook:state', check); setInterval(() => { if (state === 'off') check(); }, 5000);
};

start(); comeBack().catch(() => { }); setTimeout(settle, document.querySelector('[data-notebook]') ? 0 : 1500);
