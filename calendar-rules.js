/* =====================================================================
   حساب التقويم والإجازات  ·  hejaili.com
   ---------------------------------------------------------------------
   الحساب وحده، بلا عرض ولا تخزين، ليُختبر بـ node tools/calendar-check.js
   وكل يوم هنا رقم: عدد الأيام منذ 1 يناير 1970. فلا أثر لتوقيت الجهاز.

   بيانات صاحب الموقع (في جهازه وحسابه، لا في المستودع):
     { periods:  { معرّف: { t النوع, a البداية, b النهاية, s done|plan, n ملاحظة, x حال الغياب } },     والتواريخ بالميلادي
       credits:  { معرّف: { n الأيام, d تاريخ نهاية التكليف, w السبب } },                              أرصدة التعويضية
       settings: { annual 36, weekend middle|never, cap 108|144, years {سنة: أيام}, carry {سنة|old: أيام}, defer {سنة: 1}, dots },
       shifts:   { '1448-9': 1 أو -1 },                                                                تعديل بداية الشهر
       names:    { سنة: اسم } }
   ===================================================================== */
(function (root) {
    'use strict';

    const DAY = 864e5;
    const num = (iso) => { const [y, m, d] = iso.split('-').map(Number); return Date.UTC(y, m - 1, d) / DAY; };
    const iso = (n) => new Date(n * DAY).toISOString().slice(0, 10);
    const dow = (n) => (((n + 4) % 7) + 7) % 7;                 // 0 الأحد … 5 الجمعة، 6 السبت
    const weekend = (n) => dow(n) > 4;

    const TYPES = {
        annual: { ar: 'إجازة اعتيادية', short: 'اعتيادية', icon: '🌴' },
        comp: { ar: 'إجازة تعويضية', short: 'تعويضية', icon: '🔁' },
        sick: { ar: 'إجازة مرضية', short: 'مرضية', icon: '🩺' },
        mission: { ar: 'انتداب', short: 'انتداب', icon: '🧳' },
        training: { ar: 'تدريب', short: 'تدريب', icon: '🎓' },
        task: { ar: 'مهمة عمل', short: 'مهمة', icon: '💼' },
        absence: { ar: 'غياب', short: 'غياب', icon: '⛔' }
    };
    const ABSENCE = { deduct: 'بعذر، يُحسم من الاعتيادية', excused: 'بعذر، لا يُحسم', none: 'بلا عذر' };
    const OFF = { fitr: 'عطلة عيد الفطر', adha: 'عطلة عيد الأضحى', national: 'اليوم الوطني', founding: 'يوم التأسيس', sub: 'تعويض عن عطلة وافقت نهاية الأسبوع', bridge: 'يوم بين عطلتين', week: 'نهاية الأسبوع' };
    const SMALL = 5, SMALL_MAX = 10;                            // الفترة الأقل من خمسة أيام، ومجموعها في السنة

    const blank = () => ({ periods: {}, credits: {}, settings: { annual: 36, weekend: 'middle', cap: 108, dots: true, years: {}, carry: {}, defer: {} }, shifts: {}, names: {} });
    const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
    const isDate = (s) => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && iso(num(s)) === s;
    const whole = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;
    // يقبل ما يصلح ويترك ما فسد، فلا يعطل الصفحة ملف تالف
    const clean = (d) => {
        const out = blank(); if (!isObj(d)) return out;
        for (const [id, p] of Object.entries(isObj(d.periods) ? d.periods : {})) {
            if (!isObj(p) || !TYPES[p.t] || !isDate(p.a) || !isDate(p.b) || p.a > p.b) continue;
            out.periods[id] = { t: p.t, a: p.a, b: p.b, s: p.s === 'done' ? 'done' : 'plan', ...(p.n ? { n: String(p.n).slice(0, 500) } : {}), ...(p.t === 'absence' ? { x: ABSENCE[p.x] ? p.x : 'deduct' } : {}) };
        }
        for (const [id, c] of Object.entries(isObj(d.credits) ? d.credits : {})) {
            if (isObj(c) && whole(c.n, 200) && c.n > 0 && isDate(c.d)) out.credits[id] = { n: c.n, d: c.d, ...(c.w ? { w: String(c.w).slice(0, 200) } : {}) };
        }
        const s = isObj(d.settings) ? d.settings : {}, o = out.settings;
        if (whole(s.annual, 200)) o.annual = s.annual;
        if (s.weekend === 'never') o.weekend = 'never';
        if (s.cap === 144) o.cap = 144;
        if (s.dots === false) o.dots = false;
        for (const k of ['years', 'carry']) for (const [y, v] of Object.entries(isObj(s[k]) ? s[k] : {})) if (whole(v, 400)) o[k][y] = v;
        for (const [y, v] of Object.entries(isObj(s.defer) ? s.defer : {})) if (v) o.defer[y] = 1;
        for (const [k, v] of Object.entries(isObj(d.shifts) ? d.shifts : {})) if (/^\d{4}-\d{1,2}$/.test(k) && (v === 1 || v === -1)) out.shifts[k] = v;
        for (const [y, v] of Object.entries(isObj(d.names) ? d.names : {})) if (typeof v === 'string' && v.trim()) out.names[y] = v.trim().slice(0, 40);
        return out;
    };

    /* ------------------------------ التقويم ------------------------------ */

    const make = (C, shifts = {}) => {
        const list = [], at = {};                               // كل الشهور بالترتيب: { y, m, n بدايته }
        Object.keys(C.starts).map(Number).sort((a, b) => a - b).forEach(y => C.starts[y].forEach((s, i) => {
            at[y + '-' + (i + 1)] = list.length; list.push({ y, m: i + 1, n: num(s) + (shifts[y + '-' + (i + 1)] || 0), base: num(s) });
        }));
        const END = num(C.end), first = list[0].n, lastDay = END - 1;
        const start = (y, m) => { const i = at[y + '-' + m]; return i === undefined ? null : list[i].n; };
        const yearStart = (y) => start(y, 1) ?? (at[(y - 1) + '-12'] !== undefined ? END : null);
        const len = (y, m) => { const i = at[y + '-' + m]; return i === undefined ? null : (list[i + 1] ? list[i + 1].n : END) - list[i].n; };
        const inside = (n) => n >= first && n <= lastDay;
        const toHijri = (n) => {
            if (!inside(n)) return null;
            let lo = 0, hi = list.length - 1;
            while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (list[mid].n <= n) lo = mid; else hi = mid - 1; }
            return { y: list[lo].y, m: list[lo].m, d: n - list[lo].n + 1 };
        };
        const toNum = (y, m, d) => { const s = start(y, m); return s === null || d < 1 || d > len(y, m) ? null : s + d - 1; };
        const shown = { a: start(C.first, 1), b: yearStart(C.last + 1) - 1 };

        // العطل الرسمية (المادتان 127 و128)
        const off = new Map();
        for (let y = list[0].y; y <= list[list.length - 1].y; y++) {
            for (let n = start(y, 9) + 24; n <= start(y, 10) + 4; n++) off.set(n, 'fitr');
            for (let n = start(y, 12) + 4; n <= start(y, 12) + 14; n++) off.set(n, 'adha');
        }
        const g0 = +iso(first).slice(0, 4), g1 = +iso(lastDay).slice(0, 4);
        for (let y = g0; y <= g1; y++) for (const [md, k] of [['02-22', 'founding'], ['09-23', 'national']]) {
            const n = num(`${y}-${md}`);
            if (off.has(n)) continue;                           // وافق عطلة عيد، فلا تعويض
            off.set(n, k);
            const s = dow(n) === 6 ? n + 1 : dow(n) === 5 ? n - 1 : 0;
            if (s && !off.has(s)) off.set(s, 'sub');
        }
        const rest = (n) => off.has(n) || weekend(n), bridges = [];
        for (let n = first + 1; n < lastDay; n++) if (!rest(n) && rest(n - 1) && rest(n + 1)) bridges.push(n);
        bridges.forEach(n => off.set(n, 'bridge'));

        const offKind = (n) => off.get(n) || (weekend(n) ? 'week' : '');
        const holiday = (n) => off.has(n);
        const isOff = (n) => off.has(n) || weekend(n);

        // مناسبات يوم واحد
        const occ = new Map(), put = (n, o) => { if (n !== null && inside(n)) (occ.get(n) || occ.set(n, []).get(n)).push(o); };
        const spans = [];                                       // كل مناسبة في كل سنة: { o, y, a, b }
        for (let y = list[0].y; y <= list[list.length - 1].y; y++) C.OCC.filter(o => !o.g).forEach(o => [].concat(o.m).forEach(m => {
            const tm = o.tm || m, a = start(y, m) + o.d - 1, b = o.to === undefined ? a : start(y, tm) + (o.to || len(y, tm)) - 1;
            const real = []; for (let n = a; n <= b; n++) { const h = toHijri(n); if (!(o.not || []).includes(h.m + '-' + h.d)) { put(n, o); real.push(n); } }
            spans.push({ o, y, a: real[0], b: real[real.length - 1] });
        }));
        C.OCC.filter(o => o.g).forEach(o => { for (let y = g0; y <= g1; y++) { const n = num(`${y}-${o.g}`); if (inside(n)) { put(n, o); spans.push({ o, y: toHijri(n).y, a: n, b: n }); } } });
        spans.sort((p, q) => p.a - q.a || q.b - p.b);

        return { C, list, start, yearStart, len, toHijri, toNum, inside, shown, first, lastDay, offKind, holiday, isOff, occ: (n) => occ.get(n) || [], spans };
    };
    // الشهور التي صار طولها غير 29 و30 بعد التعديل
    const badMonths = (K) => K.list.filter(x => { const l = K.len(x.y, x.m); return l < 29 || l > 30; }).map(x => ({ y: x.y, m: x.m, len: K.len(x.y, x.m) }));

    /* ------------------------------ عدّ الأيام ------------------------------ */

    // أيام الإجازة المحسوبة: أيام العطل الرسمية لا تُحسب (المادة 160).
    // ونهاية الأسبوع لا تُحسب في أول الإجازة وآخرها، وتُحسب في وسطها إن كان الخيار middle
    const leaveDays = (K, a, b, mode) => {
        while (a <= b && K.isOff(a)) a++;
        while (b >= a && K.isOff(b)) b--;
        const out = []; for (let n = a; n <= b; n++) if (!K.holiday(n) && (mode !== 'never' || !weekend(n))) out.push(n);
        return out;
    };
    const range = (a, b) => { const o = []; for (let n = a; n <= b; n++) o.push(n); return o; };
    const daysOf = (K, p, mode) => {
        const a = num(p.a), b = num(p.b);
        if (p.t === 'annual' || p.t === 'comp') return leaveDays(K, a, b, mode);
        if (p.t === 'absence') return range(a, b).filter(n => !K.isOff(n));
        return range(a, b);
    };
    const backAt = (K, b) => { let n = b + 1; while (K.isOff(n)) n++; return n; };                     // يوم المباشرة
    const restSpan = (K, a, b) => { while (K.isOff(a - 1)) a--; while (K.isOff(b + 1)) b++; return { a, b, n: b - a + 1 }; };   // الراحة المتصلة كلها

    /* ------------------------------ الأرصدة ------------------------------ */

    const sorted = (data) => Object.entries(data.periods).map(([id, p]) => ({ id, ...p })).sort((p, q) => p.a < q.a ? -1 : p.a > q.a ? 1 : p.b < q.b ? -1 : p.b > q.b ? 1 : p.id < q.id ? -1 : 1);
    const charges = (p) => p.t === 'annual' || (p.t === 'absence' && p.x === 'deduct');

    // يخصم أيامًا من أوعية مرتبة. المأخوذ أولًا ثم المخطط له، فلا يغيّر التخطيط ما ثبت
    const spend = (K, list, pots, mode) => {
        const by = {}, used = new Set();
        ['done', 'plan'].forEach(s => list.filter(p => p.s === s).forEach(p => {
            const r = by[p.id] = { days: daysOf(K, p, mode), from: {}, short: 0, twice: 0 };
            r.days.forEach(n => {
                if (used.has(n)) { r.twice++; return; } used.add(n);   // يوم في فترتين متداخلتين لا يُخصم مرتين
                const pot = pots.find(b => b.left > 0 && n >= b.a && (b.b === null || n <= b.b));
                if (!pot) { r.short++; return; }
                pot.left--; pot[s]++; r.from[pot.key] = (r.from[pot.key] || 0) + 1;
            });
        }));
        return by;
    };
    const open = (pot, n) => pot.a <= n && (pot.b === null || n <= pot.b);

    // الاعتيادية: رصيد كل سنة يُضاف في 1 محرم، ومهلته ثلاث سنوات بعد نهايتها، وسنة رابعة إن أُجّل بموافقة الجهة (المادة 131)
    const annual = (K, data, today) => {
        const S = data.settings, pots = [], put = (key, n, a, end) => pots.push({ key, n, a, b: end, left: n, done: 0, plan: 0 });
        if (S.carry.old) put('old', S.carry.old, -Infinity, null);
        const limit = (y) => { const s = K.yearStart(y + 4 + (S.defer[y] ? 1 : 0)); return s === null ? (y < K.C.first ? K.shown.a - 1 : null) : s - 1; };
        Object.keys(S.carry).filter(y => /^\d+$/.test(y) && +y < K.C.first && S.carry[y]).map(Number).sort((a, b) => a - b).forEach(y => put(y, S.carry[y], -Infinity, limit(y)));
        for (let y = K.C.first; y <= K.C.last; y++) put(y, S.years[y] ?? S.annual, K.yearStart(y), limit(y));
        const by = spend(K, sorted(data).filter(charges), pots, S.weekend);
        pots.forEach(p => { p.live = open(p, today); p.lapsed = p.b !== null && p.b < today; });
        const live = pots.filter(p => p.live), sum = (f) => live.reduce((n, p) => n + f(p), 0);
        return { pots, by, left: sum(p => p.left + p.plan), expect: sum(p => p.left) };
    };
    // ما يمكن أخذه في يوم معين بعد كل ما سُجل
    const roomOn = (L, n) => L.pots.filter(p => open(p, n)).reduce((s, p) => s + p.left, 0);

    // التعويضية: كل رصيد ينتهي بعد سنة هجرية كاملة من نهاية التكليف (المادة 129)، ويُخصم أقربها انتهاءً
    const expiry = (K, n) => { const h = K.toHijri(n), s = h && K.start(h.y + 1, h.m); return s === null || s === undefined ? n + 353 : s + h.d - 2; };
    const comp = (K, data, today) => {
        const pots = Object.entries(data.credits).map(([id, c]) => { const a = num(c.d); return { key: id, n: c.n, w: c.w || '', a, b: expiry(K, a), left: c.n, done: 0, plan: 0 }; }).sort((p, q) => p.b - q.b || p.a - q.a || (p.key < q.key ? -1 : 1));
        const by = spend(K, sorted(data).filter(p => p.t === 'comp'), pots, data.settings.weekend);
        pots.forEach(p => { p.live = open(p, today); p.lapsed = p.b < today; p.days = p.b - today; });
        const live = pots.filter(p => p.live), next = live.find(p => p.left + p.plan > 0) || null;
        return { pots, by, left: live.reduce((n, p) => n + p.left + p.plan, 0), expect: live.reduce((n, p) => n + p.left, 0), next };
    };

    /* ------------------------------ الملخصات ------------------------------ */

    const inYear = (K, days, y) => days.filter(n => n >= K.yearStart(y) && n < K.yearStart(y + 1));
    // كل نوع في سنة هجرية: الفترة الممتدة بين سنتين تُقسم بينهما
    const summary = (K, data, y) => {
        const rows = {}, add = (k, p, n) => { const r = rows[k] = rows[k] || { done: 0, plan: 0, doneN: 0, planN: 0, list: [] }; r[p.s] += n; r[p.s + 'N']++; r.list.push({ ...p, days: n }); };
        const a = K.yearStart(y), b = K.yearStart(y + 1) - 1;
        sorted(data).filter(p => num(p.a) <= b && num(p.b) >= a).forEach(p => add(p.t === 'absence' ? 'absence:' + p.x : p.t, p, inYear(K, daysOf(K, p, data.settings.weekend), y).length));
        return rows;
    };
    // المتفرقة: ما قل عن خمسة أيام محسوبة، ومجموعها في السنة لا يتجاوز عشرة (المادة 131)
    const scattered = (K, data, y) => {
        const r = { done: 0, plan: 0 };
        sorted(data).filter(p => p.t === 'annual').forEach(p => { const d = daysOf(K, p, data.settings.weekend); if (d.length && d.length < SMALL) r[p.s] += inYear(K, d, y).length; });
        return { ...r, all: r.done + r.plan, over: r.done + r.plan > SMALL_MAX };
    };
    // المرضية: أربع سنوات تبدأ من أول إجازة مرضية، ثم من أول إجازة بعد انقضائها (المادة 141)
    const sick = (K, data, today) => {
        const days = [...new Set(sorted(data).filter(p => p.t === 'sick' && p.s === 'done').flatMap(p => range(num(p.a), num(p.b))))].sort((a, b) => a - b), spans = [];
        days.forEach(n => {
            let w = spans[spans.length - 1];
            if (!w || n > w.b) { const h = K.toHijri(n), s = K.start(h.y + 4, h.m); spans.push(w = { a: n, b: s === null ? n + 1416 : s + h.d - 2, n: 0 }); }
            w.n++;
        });
        const y = K.toHijri(today)?.y;
        return { spans, now: spans.find(w => today >= w.a && today <= w.b) || null, year: y ? inYear(K, days, y).length : 0 };
    };
    const takenIn = (K, data, y) => { const r = summary(K, data, y); return { annual: r.annual?.done || 0, comp: r.comp?.done || 0, cut: r['absence:deduct']?.done || 0, plan: (r.annual?.plan || 0) + (r.comp?.plan || 0) }; };

    const overlaps = (data, p, self) => sorted(data).filter(q => q.id !== self && q.a <= p.b && q.b >= p.a);
    // قطع فترة قديمة لتحل محلها جديدة: يعيد ما يبقى منها، صفرًا أو قطعة أو قطعتين
    const cutOut = (q, p) => { const { id, ...r } = q, out = []; if (q.a < p.a) out.push({ ...r, b: iso(num(p.a) - 1) }); if (q.b > p.b) out.push({ ...r, a: iso(num(p.b) + 1) }); return out; };

    /* ------------------------------ التنبيهات ------------------------------ */

    const alerts = (K, data, today) => {
        const A = annual(K, data, today), C = comp(K, data, today), out = [], y = K.toHijri(today)?.y;
        A.pots.forEach(p => {
            const left = p.left + p.plan; if (p.b === null || !p.left) return;
            if (p.lapsed) { if (today - p.b < 355) out.push({ k: 'lapsed', level: 2, y: p.key, n: p.left, on: p.b }); return; }
            const h = K.toHijri(p.b); if (p.live && h && today >= K.start(h.y, 7)) out.push({ k: 'annual', level: 1, y: p.key, n: left, free: p.left, on: p.b, days: p.b - today });
        });
        C.pots.forEach(p => { const left = p.left + p.plan; if (p.live && left && p.days <= 60) out.push({ k: 'comp', level: p.days <= 14 ? 2 : 1, n: left, free: p.left, on: p.b, days: p.days, w: p.w }); });
        sorted(data).filter(p => p.s === 'plan' && num(p.b) < today).forEach(p => out.push({ k: 'past', level: 1, p }));
        for (let i = y; i && i <= Math.min(y + 1, K.C.last); i++) {
            if (i < K.C.first) continue;
            const s = scattered(K, data, i); if (s.over) out.push({ k: 'small', level: 1, y: i, n: s.all });
            const r = summary(K, data, i), n = (r.annual?.done || 0) + (r.annual?.plan || 0); if (n > data.settings.cap) out.push({ k: 'cap', level: 1, y: i, n, cap: data.settings.cap });
        }
        sorted(data).forEach(p => { const r = A.by[p.id] || C.by[p.id]; if (r && r.short) out.push({ k: 'short', level: 2, p, n: r.short }); });
        return out.sort((a, b) => b.level - a.level);
    };

    /* ------------------------------ ماذا لو؟ وأفضل الأوقات ------------------------------ */

    // أثر فترة لم تُحفظ. self: معرّفها إن كانت تعديلًا
    const trial = (K, data, p, self, today) => {
        const was = { ...data, periods: { ...data.periods } }; if (self) delete was.periods[self];
        const id = self || '~', now = { ...was, periods: { ...was.periods, [id]: p } }, a = num(p.a), b = num(p.b);
        const days = daysOf(K, p, data.settings.weekend), all = b - a + 1, hol = range(a, b).filter(K.holiday).length, wk = range(a, b).filter(n => !K.holiday(n) && weekend(n)).length;
        const out = { days: days.length, all, hol, week: wk - days.filter(weekend).length, back: backAt(K, b), rest: restSpan(K, a, b), cross: K.toHijri(a).y !== K.toHijri(b).y, small: p.t === 'annual' && days.length > 0 && days.length < SMALL, over: overlaps(was, p) };
        const L = charges(p) ? annual : p.t === 'comp' ? comp : null;
        if (L) { const x = L(K, was, today), z = L(K, now, today); Object.assign(out, { before: roomOn(x, a), after: roomOn(z, b), short: z.by[id].short, from: z.by[id].from }); }
        if (out.small) out.small = { [K.toHijri(a).y]: scattered(K, now, K.toHijri(a).y).all };
        return out;
    };

    // حول كل عطلة رسمية: أطول راحة متصلة بما لا يزيد خصمه على max يوم
    const best = (K, data, y, max, from) => {
        const A = K.yearStart(y), B = K.yearStart(y + 1) - 1, runs = [], out = [];
        for (let n = A; n <= B; n++) if (K.holiday(n) && !['bridge', 'sub'].includes(K.offKind(n))) { const s = restSpan(K, n, n); if (!runs.some(r => r.a === s.a)) runs.push({ ...s, k: K.offKind(n) }); n = s.b; }
        runs.forEach(r => {
            if (r.b < from) return; let top = null; const lo = r.a - 32, hi = r.b + 32;
            const work = range(lo, hi).filter(n => !K.isOff(n) && n >= from && K.inside(n));
            work.forEach(a => work.forEach(b => {
                if (b < a || a > r.b + 1 || b < r.a - 1) return;
                const c = leaveDays(K, a, b, data.settings.weekend).length; if (!c || c > max) return;
                const s = restSpan(K, a, b); if (s.a > r.a || s.b < r.b) return;
                if (!top || s.n > top.rest.n || (s.n === top.rest.n && c < top.cost)) top = { a, b, cost: c, rest: s, k: r.k, base: r.n };
            }));
            if (top) out.push({ ...top, gain: top.rest.n / top.cost });
        });
        return out.sort((p, q) => q.gain - p.gain || p.a - q.a);
    };

    const api = { num, iso, dow, weekend, TYPES, ABSENCE, OFF, SMALL, SMALL_MAX, blank, clean, isDate, make, badMonths, leaveDays, daysOf, backAt, restSpan, sorted, annual, roomOn, expiry, comp, summary, scattered, sick, takenIn, overlaps, cutOut, alerts, trial, best, inYear };
    root.CAL = api;
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
