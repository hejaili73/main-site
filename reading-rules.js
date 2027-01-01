/* =====================================================================
   حساب مدة القراءة  ·  hejaili.com
   ---------------------------------------------------------------------
   القواعد كلها هنا بلا واجهة ولا تخزين، فيفحصها:  node tools/reading-check.js
   ويستعملها reading-time.js (العدّاد) وreading.html (الصفحة).

   صورة السجل:
     { dev: { رقم الجهاز: { "2027-01-01": { s: { الصفحة: ثوان }, t: { الموضوع: ثوان } } } },
       top: { الموضوع: { m العنوان, u الرابط } },
       fix: { "2027-01-01": { الموضوع: "المدة بعد التصحيح,المحسوب وقت التصحيح,وقت التصحيح" } },
       set: { goal: دقائق },
       sec: { الصفحة: { n اسمها, g مجموعتها } } }      لما ليس في GROUPS أدناه وحده

     • الصفحة اسم ملفها بلا html. والموضوع «الصفحة:معرّف».
     • لكل جهاز خانة لا يكتب فيها غيره، وأعدادها تزيد ولا تنقص. فالدمج يأخذ الأكبر في كل خانة،
       والمجموع جمع الخانات: لا يمحو جهاز وقت جهاز، ولا يُحسب الوقت مرتين ولو دُمج السجل بنفسه.
     • s مجموع الصفحة، وt تفصيله. فإذا حُذف t بعد سنة لم تتغير المجاميع.
     • التصحيح باليد فرق يُضاف إلى المحسوب: (المدة − المحسوب وقت التصحيح). فما يُقرأ بعده يُجمع عليه.
   ===================================================================== */
(function (root) {
    'use strict';

    const IDLE = 120000,        // يتوقف بعد دقيقتين بلا حركة
        LEAST = 10000,          // زيارة أقل من عشر ثوان لا تُحسب
        GAP = 5000,             // بين نبضتين أكثر من هذا: كان الجهاز نائمًا، فلا يُحسب
        KEEP = 365;             // تفصيل المواضيع سنة، ثم المجاميع وحدها

    // الأقسام كما في الرئيسية، وصفحات كل قسم: [ الاسم, عنوان الصفحة ]. والصفحة التي ليست هنا تُحسب أيضًا،
    // ويُعرف اسمها من عنوانها وقسمها من مسارها. وفائدة ذكرها هنا أن عنوانها لا يُظن موضوعًا
    const GROUPS = [
        { id: 'in-depth', en: 'In Depth', pages: { 'in-depth': ['In Depth', 'ملفات معمّقة'] } },
        { id: 'islamic', en: 'Islamic', pages: {
            hadith: ['Hadith', 'الحديث'], dua: ['Dua', 'الدعاء'], jawami: ['Jawami', 'جوامع الدعاء'], 'names-of-god': ['Names of God', 'أسماء الله الحسنى'], thawab: ['Thawab', 'المتجر الرابح', 'الثواب'],
            pillars: ['Pillars', 'أركان الإسلام'], rizq: ['Doors of Rizq', 'أبواب الرزق'], akhlaq: ['Character', 'محاسن الأخلاق وأضدادها'], madhahib: ['Four Schools', 'المذاهب الأربعة'], atlas: ['Islamic Atlas', 'الأطلس الإسلامي', 'أطلس الأنبياء', 'أطلس الصحابة', 'أطلس الفتوحات', 'أطلس المذاهب'], guide: ['Mosques Guide', 'دليل المساجد التاريخية'] } },
        { id: 'history', en: 'History', pages: {
            battles: ['Battles', 'المعارك الفاصلة'], cities: ['Cities', 'المدن التاريخية'], civilizations: ['Civilizations', 'الحضارات'], colonization: ['Colonization', 'الاستعمار'], crusades: ['Crusades', 'الحروب الصليبية'], empires: ['Empires', 'الدول والإمبراطوريات'],
            exploration: ['Exploration', 'عصور الاكتشافات'], lineages: ['Lineages', 'الأنساب'], 'on-this-day': ['On This Day', 'حدث في مثل هذا اليوم'], peoples: ['Peoples', 'مناقب الشعوب ومثالبها'], revolutions: ['Revolutions', 'الثورات الكبرى'], travelers: ['Travelers', 'الرحالة'] } },
        { id: 'literature', en: 'Literature', pages: { taj: ['Letters', 'تاج الرسائل'], books: ['Books', 'الكتب'], poems: ['Poems', 'القصائد والشعراء'], proverbs: ['Proverbs', 'الحكم والأمثال'], speeches: ['Speeches', 'الخطب والوصايا'], wit: ['Wit & Debates', 'النوادر والمناظرات'] } },
        { id: 'geography', en: 'Geography', pages: { geography: ['Geography', 'الجغرافيا'] } },
        { id: 'religions', en: 'Religions', pages: { religions: ['Religions', 'الأديان والمذاهب'], popes: ['Popes', 'معجم الباباوات'], missions: ['Missions', 'انتشار المسيحية والتنصير'] } },
        { id: 'economy', en: 'Economy', pages: { currencies: ['Currencies', 'العملات'], debt: ['Debt', 'الديون'], organizations: ['Organizations', 'المنظمات'], brands: ['Brands', 'العلامات التجارية'], crises: ['Crises', 'الأزمات', 'الأزمات الاقتصادية'], 'saudi-economy': ['Saudi Economy', 'الاقتصاد السعودي'], 'economy-terms': ['Glossary', 'معجم المصطلحات', 'معجم المصطلحات الاقتصادية'] } },
        { id: 'health', en: 'Health', pages: { health: ['Health', 'الصحة'] } },
        { id: 'entertainment', en: 'Entertainment', pages: { football: ['Football', 'كرة القدم'], screen: ['Movies & Series', 'الأفلام والمسلسلات والوثائقيات'], songs: ['Songs', 'الأغاني'] } }
    ];
    // التطبيق المثبت والصفحة التي أُخذ منها شيء واحد
    const SAME = { asma: 'names-of-god', 'thawab-app': 'thawab' };
    const OWN = {}; GROUPS.forEach(g => Object.entries(g.pages).forEach(([p, n]) => { OWN[p] = { g: g.id, n }; }));

    /* ------------------------------ الأيام، بتوقيت الجهاز ------------------------------ */

    const two = (n) => String(n).padStart(2, '0');
    const dayKey = (ms) => { const d = new Date(ms); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; };
    const num = (k) => { const [y, m, d] = k.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
    const key = (n) => new Date(n * 864e5).toISOString().slice(0, 10);
    const isDay = (k) => /^\d{4}-\d{2}-\d{2}$/.test(k) && Number.isFinite(num(k)) && key(num(k)) === k;
    const dow = (k) => (num(k) + 4) % 7;                            // الأحد 0
    const add = (k, n) => key(num(k) + n);
    const monthDays = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
    const week = (k) => { const a = add(k, -dow(k)); return [a, add(a, 6)]; };
    const month = (k) => { const [y, m] = k.split('-'); return [`${y}-${m}-01`, `${y}-${m}-${two(monthDays(+y, +m))}`]; };
    const year = (k) => [k.slice(0, 4) + '-01-01', k.slice(0, 4) + '-12-31'];
    // مدة تعبر منتصف الليل تُقسم بين أيامها
    const split = (from, to) => {
        const out = [];
        while (from < to) { const d = new Date(from), next = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime(), end = Math.min(to, next); out.push([dayKey(from), end - from]); from = end; }
        return out;
    };

    /* ------------------------------ العدّاد ------------------------------ */

    // لا يقرأ الساعة بنفسه، فكل وقت يُمرر إليه. tick تُستدعى كل ثانية، وtouch عند كل حركة
    const meter = () => {
        let topic = null, last = -Infinity, prev = null, seen = 0, held = {}, bank = {};
        const put = (box, k, ms) => { box[k] = (box[k] || 0) + ms; };
        return {
            get topic() { return topic; }, get last() { return last; },
            open(t, now) { if (t === topic) return; topic = t; seen = 0; held = {}; last = now; prev = t ? now : null; },
            touch(now) { if (now - last > IDLE || now < last) prev = prev === null ? null : now; last = now; },
            active: (now) => !!topic && now - last < IDLE,
            tick(now, on) {
                if (!on || !topic) { prev = null; return; }
                const from = prev; prev = now;
                if (now < last) last = now;                                        // رجعت ساعة الجهاز
                if (from === null || now <= from || now - from > GAP) return;      // أول نبضة، أو كان الجهاز نائمًا
                const end = Math.min(now, last + IDLE); if (end <= from) return;
                for (const [day, ms] of split(from, end)) { put(seen >= LEAST ? bank : held, day + '|' + topic, ms); seen += ms; }
                if (seen >= LEAST) { for (const k in held) put(bank, k, held[k]); held = {}; }
            },
            // ما يُحفظ الآن بالثواني الكاملة، والكسر يبقى لما بعده
            take() { const out = []; for (const k in bank) { const n = Math.floor(bank[k] / 1000); if (!n) continue; bank[k] -= n * 1000; const i = k.indexOf('|'); out.push([k.slice(0, i), k.slice(i + 1), n]); } for (const k in bank) if (bank[k] < 1 && !k.endsWith('|' + topic)) delete bank[k]; return out; }
        };
    };

    /* ------------------------------ السجل ------------------------------ */

    const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
    const NAME = /^[\w-]{1,60}$/, TOPIC = /^[\w-]{1,60}:[^\s,|]{1,80}$/, BAD = /^(__proto__|constructor|prototype)$/;
    const MAX_DAY = 86400, secs = (n) => Number.isFinite(n) && n > 0 ? Math.min(MAX_DAY, Math.round(n)) : 0;
    const pageOf = (t) => t.slice(0, t.indexOf(':'));
    const safe = (u) => typeof u === 'string' && /^[\w-]+\.html([?#][^\s<>"]*)?$/.test(u) ? u.slice(0, 400) : '';
    const blank = () => ({ dev: {}, top: {}, fix: {}, set: {}, sec: {} });
    const packFix = (n, c, at) => [secs(n), secs(c), Math.round(at) || 0].join(',');
    const readFix = (f) => { const m = typeof f === 'string' && f.match(/^(\d{1,6}),(\d{1,6}),(\d{1,15})$/); return m ? { n: Math.min(MAX_DAY, +m[1]), c: Math.min(MAX_DAY, +m[2]), at: +m[3] } : null; };

    const nums = (o, ok) => { const r = {}; if (isObj(o)) for (const k in o) { const n = ok.test(k) && !BAD.test(k) ? secs(o[k]) : 0; if (n) r[k] = n; } return r; };
    // يبقي الصالح ويترك التالف. وما زاد على أجزاء السجل المعروفة يبقى كما هو، فقد تكتبه نسخة أحدث
    const clean = (x) => {
        const r = blank(); if (!isObj(x)) return r;
        for (const k in x) if (!(k in r) && !BAD.test(k)) r[k] = x[k];
        if (isObj(x.dev)) for (const d in x.dev) {
            if (!NAME.test(d) || BAD.test(d) || !isObj(x.dev[d])) continue; const days = {};
            for (const k in x.dev[d]) {
                const v = x.dev[d][k]; if (!isDay(k) || !isObj(v)) continue;
                const s = nums(v.s, NAME), t = nums(v.t, TOPIC), sum = {};
                for (const q in t) sum[pageOf(q)] = (sum[pageOf(q)] || 0) + t[q];
                for (const p in sum) s[p] = Math.max(s[p] || 0, sum[p]);          // المجموع لا يقل عن تفصيله
                if (Object.keys(s).length) days[k] = Object.keys(t).length ? { s, t } : { s };
            }
            if (Object.keys(days).length) r.dev[d] = days;
        }
        if (isObj(x.top)) for (const t in x.top) { const v = x.top[t]; if (TOPIC.test(t) && isObj(v) && typeof v.m === 'string' && v.m.trim()) { r.top[t] = { m: v.m.slice(0, 200) }; if (safe(v.u)) r.top[t].u = safe(v.u); } }
        if (isObj(x.fix)) for (const d in x.fix) { if (!isDay(d) || !isObj(x.fix[d])) continue; const o = {}; for (const t in x.fix[d]) if ((TOPIC.test(t) || /^~[\w-]{1,60}$/.test(t)) && readFix(x.fix[d][t])) o[t] = x.fix[d][t]; if (Object.keys(o).length) r.fix[d] = o; }
        if (isObj(x.set)) { r.set = { ...x.set }; const g = Math.round(x.set.goal); if (g >= 1 && g <= 1440) r.set.goal = g; else delete r.set.goal; }
        if (isObj(x.sec)) for (const p in x.sec) { const v = x.sec[p]; if (NAME.test(p) && !BAD.test(p) && isObj(v) && typeof v.n === 'string' && v.n) { r.sec[p] = { n: v.n.slice(0, 80) }; if (typeof v.g === 'string' && NAME.test(v.g)) r.sec[p].g = v.g; } }
        return r;
    };

    // جمع الخانات: الأكبر في كل خانة. وما عداها من الأول، ويُكمل الناقص من الثاني إن طُلب
    const join = (a, b, fill) => {
        const r = { ...a, dev: {} };
        for (const d of new Set([...Object.keys(a.dev), ...Object.keys(b.dev)])) {
            const x = a.dev[d] || {}, y = b.dev[d] || {}, o = r.dev[d] = {};
            for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) {
                if (!x[k] || !y[k]) { o[k] = x[k] || y[k]; continue; }
                const most = (p = {}, q = {}) => { const m = { ...p }; for (const i in q) m[i] = Math.max(m[i] || 0, q[i]); return m; };
                const s = most(x[k].s, y[k].s), t = most(x[k].t, y[k].t); o[k] = Object.keys(t).length ? { s, t } : { s };
            }
        }
        if (fill) {
            for (const p of ['top', 'sec', 'set']) r[p] = { ...b[p], ...a[p] };
            r.fix = { ...a.fix };
            for (const d in b.fix) { const o = r.fix[d] = { ...r.fix[d] }; for (const t in b.fix[d]) if (!o[t] || readFix(b.fix[d][t]).at > readFix(o[t]).at) o[t] = b.fix[d][t]; }
        }
        return r;
    };

    // وقت جديد في خانة الجهاز
    const record = (data, dev, list) => {
        const mine = data.dev[dev] = data.dev[dev] || {};
        for (const [day, t, n] of list) { const d = mine[day] = mine[day] || { s: {} }, p = pageOf(t); d.t = d.t || {}; d.t[t] = secs((d.t[t] || 0) + n); d.s[p] = secs((d.s[p] || 0) + n); }
        return data;
    };
    // تفصيل ما مضى عليه سنة يُترك، وتبقى مجاميعه. ثم تُحذف أسماء المواضيع التي لم يبق لها ذكر
    const compact = (data, today, keep = KEEP) => {
        const from = add(today, -keep), used = new Set();
        for (const d in data.dev) for (const k in data.dev[d]) { const v = data.dev[d][k]; if (!v.t) continue; if (k < from) data.dev[d][k] = { s: v.s }; else for (const t in v.t) used.add(t); }
        for (const d in data.fix) for (const t in data.fix[d]) used.add(t);
        for (const t in data.top) if (!used.has(t)) delete data.top[t];
        return data;
    };

    /* ------------------------------ المجاميع ------------------------------ */

    // يوم واحد: المجموع، وكل صفحة، وكل موضوع. وc هو المحسوب قبل التصحيح
    const dayOf = (data, day) => {
        const S = {}, T = {}, fix = data.fix[day] || {}, items = [], rest = {};
        for (const d in data.dev) { const v = data.dev[d][day]; if (!v) continue; for (const p in v.s) { S[p] = (S[p] || 0) + v.s[p]; rest[p] = (rest[p] || 0) + v.s[p]; } for (const t in v.t) { T[t] = (T[t] || 0) + v.t[t]; rest[pageOf(t)] -= v.t[t]; } }
        const each = (t, p, c) => {
            const f = fix[t] && readFix(fix[t]); let n = c;
            if (f) { n = Math.max(0, f.n + Math.max(0, c - f.c)); S[p] = (S[p] || 0) + (c < f.c ? f.n - f.c : n - c); if (c < f.c) return; }   // تُرك تفصيله بعد سنة، وبقي أثر تصحيحه
            if (n > 0 || f) items.push({ t, p, n, c, fixed: !!f });
        };
        for (const t of new Set([...Object.keys(T), ...Object.keys(fix).filter(t => t[0] !== '~')])) each(t, pageOf(t), T[t] || 0);
        for (const p of new Set([...Object.keys(rest), ...Object.keys(fix).filter(t => t[0] === '~').map(t => t.slice(1))])) if (rest[p] > 0 || fix['~' + p]) each('~' + p, p, Math.max(0, S[p] - items.filter(i => i.p === p).reduce((a, i) => a + i.n, 0)));
        let total = 0; for (const p in S) { if (S[p] <= 0) delete S[p]; else total += S[p]; }
        return { total, pages: S, items: items.sort((a, b) => b.n - a.n) };
    };
    const daysIn = (data) => { const a = new Set(Object.keys(data.fix)); for (const d in data.dev) for (const k in data.dev[d]) a.add(k); return [...a].sort(); };
    // كل الأيام مرة واحدة، فتُبنى منها المجاميع والتقويم
    const book = (data) => {
        const days = {}; for (const k of daysIn(data)) { const d = dayOf(data, k); if (d.total || d.items.length) days[k] = d; }
        const keys = Object.keys(days), within = (a, b) => keys.filter(k => k >= a && k <= b);
        return {
            days, first: keys.find(k => days[k].total) || null,
            of: (k) => days[k] ? days[k].total : 0,
            sum: (a, b) => within(a, b).reduce((n, k) => n + days[k].total, 0),
            pages: (a, b) => { const o = {}; for (const k of within(a, b)) for (const p in days[k].pages) o[p] = (o[p] || 0) + days[k].pages[p]; return o; },
            topics: (a, b) => { const o = {}; for (const k of within(a, b)) for (const i of days[k].items) { if (i.t[0] === '~' || !i.n) continue; const x = o[i.t] = o[i.t] || { t: i.t, p: i.p, n: 0, last: k, days: 0 }; x.n += i.n; x.days++; if (k > x.last) x.last = k; } return Object.values(o).sort((x, y) => y.n - x.n); }
        };
    };
    // متوسط اليوم في آخر ثلاثين يومًا، أو منذ أول يوم إن كان أقرب. واليوم الفارغ يُعد
    const average = (B, today, span = 30) => { if (!B.first || B.first > today) return { n: 0, days: 0 }; const a = [add(today, 1 - span), B.first].sort()[1], days = num(today) - num(a) + 1; return { n: Math.round(B.sum(a, today) / days), days }; };
    // أربع درجات: دون ربع ساعة، ودون نصف ساعة، ودون ساعة، وساعة فأكثر
    const grade = (n) => n <= 0 ? 0 : n < 900 ? 1 : n < 1800 ? 2 : n < 3600 ? 3 : 4;

    // المدة كما تُكتب: «25 د» و«1 س 20 د»، ومفصّلة لقارئ الشاشة
    const parts = (n) => { const m = Math.round(n / 60); return [Math.floor(m / 60), m % 60]; };
    const short = (n) => { if (n <= 0) return '0 د'; if (n < 60) return 'أقل من دقيقة'; const [h, m] = parts(n); return [h ? h + ' س' : '', m ? m + ' د' : ''].filter(Boolean).join(' '); };
    const plural = (n, one, two, few, many) => n === 1 ? one : n === 2 ? two : n % 100 > 2 && n % 100 < 11 ? `${n} ${few}` : n % 100 > 10 ? `${n} ${many}` : `${n} ${one.split(' ')[0]}`;
    const long = (n) => { if (n <= 0) return 'لا قراءة'; if (n < 60) return 'أقل من دقيقة'; const [h, m] = parts(n); return [h ? plural(h, 'ساعة', 'ساعتان', 'ساعات', 'ساعة') : '', m ? plural(m, 'دقيقة', 'دقيقتان', 'دقائق', 'دقيقة') : ''].filter(Boolean).join(' و'); };

    const groupOf = (data, p) => OWN[p] ? OWN[p].g : data.sec[p] && GROUPS.some(g => g.id === data.sec[p].g) ? data.sec[p].g : p;
    const nameOf = (data, p) => OWN[p] ? OWN[p].n[0] : data.sec[p] ? data.sec[p].n : p.replace(/(^|-)([a-z])/g, (m, a, c) => (a ? ' ' : '') + c.toUpperCase());
    const groupName = (data, g) => (GROUPS.find(x => x.id === g) || { en: nameOf(data, g) }).en;

    /* ------------------------------ التصحيح باليد، والنسخة ------------------------------ */

    // المدة الجديدة لموضوع في يوم. وصفر يعني حذفه من اليوم
    const correct = (data, day, t, n, now) => { const c = (dayOf(data, day).items.find(i => i.t === t) || { c: 0 }).c; (data.fix[day] = data.fix[day] || {})[t] = packFix(n, c, now); return data; };
    const backup = (data, now) => ({ app: 'hejaili-reading', version: 1, at: new Date(now).toISOString(), data });
    // الاستيراد دمج بالخانات، فاستيراد النسخة مرتين، أو على السجل الذي خرجت منه، لا يزيد شيئًا
    const restore = (data, file) => isObj(file) && file.app === 'hejaili-reading' && isObj(file.data) ? join(data, clean(file.data), true) : null;

    root.READING = { IDLE, LEAST, GAP, KEEP, GROUPS, OWN, SAME, dayKey, num, key, isDay, dow, add, monthDays, week, month, year, split, meter, blank, clean, join, record, compact, dayOf, book, average, grade, groupOf, nameOf, groupName, correct, short, long, plural, readFix, backup, restore, pageOf, safe };
    if (typeof module !== 'undefined' && module.exports) module.exports = root.READING;
})(typeof globalThis !== 'undefined' ? globalThis : this);
