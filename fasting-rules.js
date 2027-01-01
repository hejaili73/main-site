/* =====================================================================
   حساب الصوم والمشي  ·  hejaili.com
   ---------------------------------------------------------------------
   الحساب وحده، بلا عرض ولا تخزين، ليُختبر بـ node tools/fasting-check.js
   وكل يوم هنا رقم: عدد الأيام منذ 1 يناير 1970. فلا أثر لتوقيت الجهاز.

   بيانات صاحب الموقع (في جهازه وحسابه، لا في المستودع):
     { days:  { 'السنة-الشهر-اليوم': { f 1 صيام 20/4, w 1 مشي, m دقائق المشي, s خطواته, n ملاحظة } },     وكلها اختيارية
       goals: { f: 5, w: 5 } }                                                                          هدف الأسبوع

   رمضان من starts في calendar-data.js. وما بعد آخر سنة فيه يُؤخذ من تقويم أم القرى الذي في المتصفح،
   ويُكتب في الصفحة أنه تقديري، حتى تُضاف السنة إلى الجدول. فلا يحتاج هذا الملف إلى تعديل كل سنة.
   ===================================================================== */
(function (root) {
    'use strict';

    const DAY = 864e5, START = '2027-01-01', MAX = { m: 1440, s: 200000, n: 200 }, GOAL = { f: 5, w: 5 };
    const num = (iso) => { const [y, m, d] = iso.split('-').map(Number); return Date.UTC(y, m - 1, d) / DAY; };
    const iso = (n) => new Date(n * DAY).toISOString().slice(0, 10);
    const dow = (n) => (((n + 4) % 7) + 7) % 7;                 // 0 الأحد … 6 السبت
    const FIRST = num(START), FIRST_YEAR = +START.slice(0, 4);

    const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
    const isDate = (s) => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && !Number.isNaN(num(s)) && iso(num(s)) === s;
    const whole = (v, max) => Number.isInteger(v) && v > 0 && v <= max;
    // رقم مكتوب باليد، ولو بالأرقام العربية أو بفاصلة الآلاف. فارغ: 0، ولا يصلح: null
    const int = (text, max) => {
        const t = String(text ?? '').replace(/[٠-٩]/g, c => c.charCodeAt(0) - 1632).replace(/[۰-۹]/g, c => c.charCodeAt(0) - 1776).replace(/[\s,،٬]/g, '');
        return t === '' ? 0 : /^\d+$/.test(t) && +t <= max ? +t : null;
    };

    /* ------------------------------ السجل ------------------------------ */

    const blank = () => ({ days: {}, goals: { ...GOAL } });
    const cleanDay = (d) => {
        if (!isObj(d)) return null; const o = {}, on = (v) => v === 1 || v === true;
        if (on(d.f)) o.f = 1;
        if (on(d.w)) { o.w = 1; if (whole(d.m, MAX.m)) o.m = d.m; if (whole(d.s, MAX.s)) o.s = d.s; }
        if (typeof d.n === 'string' && d.n.trim()) o.n = d.n.trim().slice(0, MAX.n);
        return Object.keys(o).length ? o : null;
    };
    // يقبل ما يصلح ويترك ما فسد، فلا يعطل الصفحة ملف تالف. واليوم القادم لا يُحذف هنا: قد يكون سُجّل في جهاز سبقنا توقيته
    const clean = (data) => {
        const out = blank(); if (!isObj(data)) return out;
        const days = isObj(data.days) ? data.days : {}, goals = isObj(data.goals) ? data.goals : {};
        Object.keys(days).filter(k => isDate(k) && k >= START).sort().forEach(k => { const d = cleanDay(days[k]); if (d) out.days[k] = d; });
        for (const k of ['f', 'w']) if (whole(goals[k], 7)) out.goals[k] = goals[k];
        return out;
    };
    const canon = (x) => JSON.stringify(x, (k, v) => isObj(v) ? Object.fromEntries(Object.keys(v).sort().map(q => [q, v[q]])) : v);
    const intact = (data) => canon(data) === canon(clean(data));   // لم يُسقط منه شيء

    // تعديل يوم. ويعيد null إن كان لا يُسجل: يوم قادم، أو قبل البداية، أو صيام في رمضان
    const set = (data, R, n, patch, today) => {
        if (n < FIRST || n > today || (patch.f && R.is(n))) return null;
        const k = iso(n), d = { ...data.days[k] };
        for (const q of ['f', 'w', 'm', 's', 'n']) if (q in patch) { if (patch[q]) d[q] = patch[q]; else delete d[q]; }
        if (patch.m || patch.s) d.w = 1;                        // من كتب دقائقه فقد مشى
        const days = { ...data.days, [k]: d };
        return clean({ ...data, days });
    };

    /* ------------------------------ رمضان ------------------------------ */

    const ramadan = (C) => {
        const from = num(Object.values(C.starts).flat().sort()[0]), end = num(C.end), table = new Set(), seen = new Map();
        for (const y of Object.values(C.starts)) for (let n = num(y[8]); n < num(y[9]); n++) table.add(n);
        let month = null;
        try { const f = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { month: 'numeric', timeZone: 'UTC' }); if (f.resolvedOptions().calendar === 'islamic-umalqura') month = (n) => parseInt(f.format(new Date(n * DAY)), 10); } catch (e) { }
        const is = (n) => {
            if (n < end) return n >= from && table.has(n);
            if (!month) return false; if (!seen.has(n)) seen.set(n, month(n) === 9); return seen.get(n);
        };
        return { is, guess: (n) => n >= end && is(n), covers: (n) => n < end || !!month };
    };

    /* ------------------------------ العدّ ------------------------------ */

    const monthStart = (y, m) => Date.UTC(y, m - 1, 1) / DAY, monthLen = (y, m) => monthStart(y, m + 1) - monthStart(y, m);
    const parts = (n) => { const [y, m, d] = iso(n).split('-').map(Number); return { y, m, d }; };
    const spans = (today) => {
        const { y, m } = parts(today), w = today - dow(today);
        return { week: [w, w + 6], month: [monthStart(y, m), monthStart(y, m + 1) - 1], year: [monthStart(y, 1), monthStart(y + 1, 1) - 1] };
    };
    // ما في يوم واحد كما يُحسب: صيام رمضان ليس من المتقطع
    const marks = (data, R, n) => { const d = data.days[iso(n)] || {}; return { f: !!d.f && !R.is(n), w: !!d.w, m: d.w && d.m || 0, s: d.w && d.s || 0, n: d.n || '' }; };
    const count = (data, R, a, b, today) => {
        const o = { f: 0, w: 0, both: 0, m: 0, s: 0 };
        for (let n = Math.max(a, FIRST); n <= Math.min(b, today); n++) { const d = marks(data, R, n); if (d.f) o.f++; if (d.w) o.w++; if (d.f && d.w) o.both++; o.m += d.m; o.s += d.s; }
        return o;
    };
    // هدف الأسبوع لا يزيد على أيامه المتاحة: أول أسبوع يومان، وأسبوع رمضان لا صيام متقطع فيه
    const week = (data, R, today) => {
        const [a, b] = spans(today).week, c = count(data, R, a, b, today), open = { f: 0, w: 0 };
        for (let n = Math.max(a, FIRST); n <= b; n++) { open.w++; if (!R.is(n)) open.f++; }
        const one = (k) => { const goal = Math.min(data.goals[k], open[k]); return { done: c[k], goal, set: data.goals[k], open: open[k], met: goal > 0 && c[k] >= goal }; };
        return { a, b, f: one('f'), w: one('w') };
    };
    const months = (data, R, y, today) => Array.from({ length: 12 }, (_, i) => ({ no: i + 1, ...count(data, R, monthStart(y, i + 1), monthStart(y, i + 2) - 1, today) }));
    // أكثرها أيامًا في الاثنين، فإن تساوت فأكثرها جمعًا بينهما. وقد يكون أكثر من شهر
    const best = (list) => { const v = (x) => (x.f + x.w) * 100 + x.both, top = Math.max(...list.map(v)); return top ? list.filter(x => v(x) === top) : []; };

    /* ------------------------------ الملف ------------------------------ */

    const APP = 'hejaili-fasting';
    const pack = (data, when) => JSON.stringify({ app: APP, v: 1, saved: when, data: clean(data) }, null, 1);
    // null لغير ملفنا. وskipped ما لم يصلح من أيامه، ومنها اليوم القادم
    const unpack = (text, today) => {
        let j = null; try { j = JSON.parse(String(text).replace(/^\ufeff/, '')); } catch (e) { return null; }
        if (!isObj(j) || j.app !== APP || !isObj(j.data) || !isObj(j.data.days)) return null;
        const data = clean(j.data); Object.keys(data.days).filter(k => num(k) > today).forEach(k => { delete data.days[k]; });
        return { data, skipped: Object.keys(j.data.days).length - Object.keys(data.days).length };
    };
    // الإضافة إلى ما هنا: لا يُمحى يوم، وما في الملف أولى عند الاختلاف. والهدف يبقى كما هو هنا
    const join = (here, file) => { const days = { ...here.days }; Object.entries(file.days).forEach(([k, d]) => { days[k] = { ...days[k], ...d }; }); return clean({ days, goals: here.goals }); };

    const api = { START, FIRST, FIRST_YEAR, MAX, num, iso, dow, int, blank, clean, intact, set, ramadan, monthStart, monthLen, parts, spans, marks, count, week, months, best, pack, unpack, join };
    root.FAST = api;
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
