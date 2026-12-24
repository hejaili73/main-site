/* =====================================================================
   مزامنة صفحات الموقع بين الأجهزة  ·  Hejaili Digital Repository
   ---------------------------------------------------------------------
   كل صفحة تحفظ في الجهاز أولًا، ثم يدمج هذا الملف ما تغيّر فيها مع السحابة.
   الدمج ثلاثي: هذا الجهاز + السحابة + آخر نسخة اتفقا عليها، فلا تمحو نسخة
   قديمة إضافات جهاز آخر. المستندات في Firestore: family_data/{id}
   ===================================================================== */
import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";
import { getFirestore, doc, onSnapshot, runTransaction } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyDF3GHcEs-By2HQBpF0905LLdV6lV2wzO4",
    authDomain: "hejaili-ec4b9.firebaseapp.com",
    projectId: "hejaili-ec4b9",
    storageBucket: "hejaili-ec4b9.firebasestorage.app",
    messagingSenderId: "656532128742",
    appId: "1:656532128742:web:b6828996ab261bea6c8c27"
};

// ---------- الدمج ----------
const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const canon = (x) => JSON.stringify(x, (k, v) => isObj(v) ? Object.fromEntries(Object.keys(v).sort().map(q => [q, v[q]])) : v);
export const same = (a, b) => canon(a) === canon(b);
const copy = (x) => x === undefined ? undefined : JSON.parse(JSON.stringify(x));
const isBlank = (x) => x === undefined || x === null || x === '';

// هوية العنصر في القائمة: ما له اسم وفروع يُعرف باسمه، وغيره يُعرف بنصه كاملًا
const identity = (x) => !isObj(x) ? canon(x)
    : typeof x.id === 'string' ? 'id:' + x.id
    : 'checked' in x || Array.isArray(x.meaning) ? 'name:' + x.name
    : Array.isArray(x.sections) || Array.isArray(x.hadiths) ? 'title:' + x.title
    : canon(x);
const keyed = (list) => { // المكرر يأخذ رقمًا كي لا يُدمج في غيره
    const seen = {}, map = new Map();
    for (const x of list) { const k = identity(x), n = seen[k] = (seen[k] || 0) + 1; map.set(n > 1 ? k + '#' + n : k, x); }
    return map;
};
const mergeLists = (b, l, r, newer) => {
    const [B, L, R] = [b, l, r].map(keyed), out = [];
    for (const [k, x] of R) {
        if (L.has(k)) out.push(merge3(B.get(k), L.get(k), x, newer));
        else if (!B.has(k) || !same(x, B.get(k))) out.push(x);
    }
    for (const [k, x] of L) if (!R.has(k) && (!B.has(k) || !same(x, B.get(k)))) out.push(x);
    return out;
};
export const merge3 = (b, l, r, newer) => {
    if (same(l, r)) return l;
    if (b !== undefined && same(r, b)) return l;
    if (b !== undefined && same(l, b)) return r;
    if (isObj(l) && isObj(r)) {
        const o = {};
        for (const k of new Set([...Object.keys(r), ...Object.keys(l)])) {
            const v = merge3(isObj(b) ? b[k] : undefined, l[k], r[k], newer);
            if (v !== undefined) o[k] = v;
        }
        return o;
    }
    if (Array.isArray(l) && Array.isArray(r)) return mergeLists(Array.isArray(b) ? b : [], l, r, newer);
    if (b === undefined) {
        if (isBlank(l)) return r;
        if (isBlank(r)) return l;
    }
    return newer ? l : r;
};

// ---------- مؤشر الحالة ----------
const TEXT = {
    ar: { ok: 'متزامن', wait: 'يتصل…', off: 'غير متزامن · محفوظ في هذا الجهاز فقط', login: 'سجّل الدخول للمزامنة' },
    en: { ok: 'Synced', wait: 'Connecting…', off: 'Not synced · saved on this device only', login: 'Sign in to sync' }
};
const COLOR = { ok: '#1f6b42', wait: '#6b5b48', off: '#b45309', login: '#b45309' };
const makePill = () => {
    const el = document.createElement('a');
    el.style.cssText = 'position:fixed;inset-inline-start:12px;bottom:12px;z-index:50;padding:6px 12px;border-radius:999px;background:#fffdf7;border:1px solid #ddcfb4;box-shadow:0 4px 14px -6px rgba(0,0,0,.35);font:700 12px/1.6 Tajawal,Cairo,system-ui,sans-serif;text-decoration:none';
    document.body.appendChild(el);
    return el;
};

/* id: اسم المستند · localKey: مفتاح الحفظ المحلي في الصفحة · defaults: محتوى الصفحة قبل أي تعديل
   read(): البيانات الحالية · write(data): يضعها في الصفحة ويحفظها ويعيد العرض
   busy(): هل المستخدم يحرّر الآن؟ · encode/decode: شكل المستند في السحابة · savedAt: وقت آخر حفظ قديم
   metaKey: لصفحة ثانية تعمل على المستند نفسه بحفظ محلي مستقل */
export function startSync({ id, localKey, defaults, read, write, busy = () => false, encode, decode, savedAt = 0, lang = 'ar', status, metaKey = 'sync_' + id }) {
    encode = encode || (d => ({ data: JSON.stringify(d) }));
    decode = decode || (f => typeof f.data === 'string' ? JSON.parse(f.data) : null);
    const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    const auth = getAuth(app), db = getFirestore(app), ref = doc(db, 'family_data', id), META = metaKey;
    defaults = copy(defaults);

    let meta = {};
    try { if (localStorage.getItem(localKey)) meta = JSON.parse(localStorage.getItem(META)) || {}; } catch (e) { }
    let base = meta.base === undefined ? defaults : meta.base, at = Math.max(meta.at || 0, savedAt);
    let tries = 0, user = null, stop = null, timer = 0, sending = false, again = false, waiting = null;
    const remember = () => { try { localStorage.setItem(META, JSON.stringify({ base, at })); } catch (e) { } };

    const pill = status || makePill();
    const show = (s) => {
        pill.dataset.state = s; pill.style.color = COLOR[s]; pill.title = TEXT[lang][s]; pill.textContent = TEXT[lang][s];
        if (s === 'login') pill.setAttribute('href', 'login.html'); else pill.removeAttribute('href');
    };

    // ما كان في الجهاز لحظة كل إرسال: نسخة السحابة التي كتبناها نحن تُقارن به لا بالاتفاق القديم،
    // وإلا بدا ما تراجع عنه المستخدم أثناء الإرسال إضافةً من جهاز آخر فعاد
    // (نعرف أنها نسختنا بمحتواها أيضًا، لا بوقتها وحده: قد يرسل جهازان في اللحظة نفسها)
    const sent = new Map();
    const agreed = (cloud, cloudAt) => { const s = sent.get(cloudAt); return s && same(s.wrote, cloud) ? s.local : base; };
    const combine = (cloud, cloudAt) => copy(merge3(agreed(cloud, cloudAt), copy(read()), cloud, at >= cloudAt));
    // يُدخل نسخة السحابة في الصفحة، ويعيد true إن بقي ما يُرسل
    const absorb = (cloud, cloudAt) => {
        const merged = combine(cloud, cloudAt), changed = !same(merged, copy(read()));
        if (changed && busy()) { // لا نغيّر ما تحت يد المستخدم وهو يكتب
            waiting = [cloud, cloudAt]; setTimeout(() => { if (waiting) { const w = waiting; waiting = null; settle(absorb(...w)); } }, 2000);
            return false;
        }
        waiting = null;
        if (changed) write(merged);
        base = copy(cloud); sent.clear(); remember();
        return !same(merged, cloud);
    };
    const settle = (left) => { tries = 0; if (left) later(300); else show('ok'); };
    const failed = (e) => { console.error('sync', id, e); show('off'); later([3000, 10000, 30000][tries++] || 60000); };
    const later = (ms) => { clearTimeout(timer); timer = setTimeout(() => { stop ? push() : listen(); }, ms); };

    const listen = () => {
        if (!user || stop) return;
        stop = onSnapshot(ref, (s) => {
            if (s.metadata.fromCache || s.metadata.hasPendingWrites) return;
            const f = s.exists() ? s.data() : null, cloud = f && decode(f);
            if (f && !cloud) return failed(new Error('unreadable cloud copy'));
            if (!f) { if (same(copy(read()), defaults)) show('ok'); else later(200); return; }
            settle(absorb(copy(cloud), f.savedAt || 0));
        }, (e) => { stop = null; failed(e); });
    };
    const push = async () => {
        if (!user) return;
        if (sending) { again = true; return; }
        sending = true;
        try {
            const [cloud, cloudAt] = await runTransaction(db, async (t) => {
                const s = await t.get(ref), f = s.exists() ? s.data() : null, now = f && copy(decode(f));
                if (f && !now) throw new Error('unreadable cloud copy');
                const merged = f ? combine(now, f.savedAt || 0) : copy(read());
                if (f && same(merged, now)) return [now, f.savedAt || 0];
                const stamp = Date.now(), out = encode(merged); sent.set(stamp, { local: copy(read()), wrote: copy(decode(out)) });
                t.set(ref, { ...out, savedAt: stamp });
                return [merged, stamp];
            });
            settle(absorb(cloud, cloudAt));
        } catch (e) { failed(e); }
        sending = false;
        if (again) { again = false; push(); }
    };

    show('wait');
    onAuthStateChanged(auth, (u) => { user = u; if (u) { show('wait'); listen(); } else { stop?.(); stop = null; clearTimeout(timer); show('login'); } });
    window.addEventListener('online', () => later(500));
    window.addEventListener('offline', () => { if (user) show('off'); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden && user) later(300); });
    // تستدعيها الصفحة بعد كل حفظ محلي
    return { changed: () => { at = Date.now(); remember(); clearTimeout(timer); return push(); } };
}
