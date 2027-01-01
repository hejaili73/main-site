/* =====================================================================
   حساب الميزانية  ·  hejaili.com
   ---------------------------------------------------------------------
   الحساب وحده، بلا عرض ولا تخزين، ليُختبر بـ node tools/budget-check.js
   المبالغ هللات بأعداد صحيحة. والأيام أعداد: كم يومًا منذ 1 يناير 1970، فلا أثر لتوقيت الجهاز.

   بيانات صاحب الموقع (في جهازه وحسابه، لا في المستودع):
   الإعداد، مستند budget:
     pay   { شهر: { d يوم الراتب, l } }      l = 1 إذا بدأ الشهر في الشهر الميلادي الذي قبله: راتب 25 يناير شهره فبراير
     bud   { شهر: مبلغ }                      ميزانية هذا الشهر وما بعده
     ov    { شهر: تاريخ }                     بداية شهر بعينه إن تقدم الراتب أو تأخر
     roll  { شهر: 1 أو 0 }                    ترحيل الباقي من هذا الشهر وما بعده
     cats  { معرّف: { n اسم, i ترتيب, h مخفية, z 'car' لفئة سيارة, lim { شهر: حد } } }
     cars  { معرّف: { n, i } }
     bills { معرّف: { g نوعه, n اسمه, car, v { شهر: { a مبلغ, e تقدير, d يوم الاستحقاق, n كل كم شهر (1 شهري، 0 مرة), at الموعد, rv حجز, p موقوف, z انتهى,
                                                     s الصندوق الذي يُدفع منه ('-' لا صندوق), mb ما حُجز له يعود إلى الشهر لا إلى الصندوق } } } }
     ppl   { معرّف: { n اسم, i ترتيب, h أُزيل وله سجلات } }      الأفراد. وصاحب الميزانية ليس فيهم
     pin   'دورات.ملح.مجزأ'                   رمز صاحب الميزانية، ولا يُكتب كما هو
     sav   { معرّف الصندوق: { n, i, v { شهر: { a مبلغه الشهري, z أُوقف } }, one { شهر: مبلغ ذلك الشهر وحده }, op { a رصيد افتتاحي, m شهره },
                               go { a الهدف, d تاريخه }, tk { شهر: 1 حُوّل إلى حساب الادخار }, es { سيارة: تقدير مصروفها } } }
   المصاريف، مستند لكل سنة budget-2027:
     e { معرّف: { a مبلغ, d تاريخ, k فئة, car, n ملاحظة, b البند, o موعده, c اليوم الذي يُحسب فيه إن خالف d, nx الموعد الذي بعده, sk تخطٍّ,
                  od العداد, nd موعد الصيانة القادمة, no عدادها,
                  w الفرد (وبلا w: صاحب الميزانية), y دفعه من ماله, r سجله عنه صاحب الميزانية, s الصندوق ('-' ميزانية الشهر) } }
     s { معرّف: { r المصروف, p الفرد, a ما عُوِّض, d تاريخه } }                 التعويض. ومعرّفه من المصروف، فلا يتكرر إن سجله جهازان
     m { معرّف: { a مبلغ, d تاريخ, f من صندوق, g إلى صندوق } }                   حركة الصناديق. وبلا f: من ميزانية الشهر، وبلا g: إليها
   والمحذوف يبقى منه { x: 1 } وحدها، فلا يعيده جهاز قديم.

   كل ما يتغير مع الوقت مكتوب بشهره، فتعديله اليوم لا يمس ما قبله.
   والشهر هنا شهر الميزانية، ومفتاحه '2027-02' اسمه لا بدايته.

   المتبقي = الميزانية + المرحّل − ما لم يُدفع من الالتزامات − قسط هذا الشهر من السنوي − (المصروف − ما غطاه حجز سابق − ما صُرف من الصناديق) + ما عاد من حجز
             − اقتطاع الصناديق − الإيداع الإضافي فيها + المُعاد منها
   والتعويض لا يدخل في المعادلة: المصروف خُصم يوم شرائه.

   الصناديق
   - اقتطاع الشهر يُحسب من الإعداد من أول يوم فيه، ولا يُسجل حركة، فلا يتكرر إن فتح جهازان معًا.
   - ما يُصرف من صندوق يُؤخذ من رصيده يوم المصروف، بترتيب الأيام ثم التسجيل. وما زاد على الرصيد يُخصم من الشهر. فالرصيد لا ينقص عن الصفر.
   - صندوق السيارات (sv-car) يُدفع منه كل ما يخصها بلا سؤال، ومعه رخص القيادة، من الشهر الذي صار له فيه مبلغ أو رصيد. وقبله كل شيء كما كان.
   - البند الذي يُدفع من صندوق لا يُحجز له، وما كان محجوزًا ينتقل إليه في أول شهر الربط.
   ===================================================================== */
(function (root) {
    'use strict';

    const DAY = 864e5, MAX = 1e9, BASE = '2000-01';
    const num = (iso) => { const [y, m, d] = iso.split('-').map(Number); return Date.UTC(y, m - 1, d) / DAY; };
    const iso = (n) => new Date(n * DAY).toISOString().slice(0, 10);
    const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
    const isDate = (s) => typeof s === 'string' && /^20\d\d-\d\d-\d\d$/.test(s) && !Number.isNaN(num(s)) && iso(num(s)) === s;
    const isKey = (s) => typeof s === 'string' && /^20\d\d-(0[1-9]|1[0-2])$/.test(s);
    const copy = (x) => JSON.parse(JSON.stringify(x));
    const canon = (x) => JSON.stringify(x, (k, v) => isObj(v) ? Object.fromEntries(Object.keys(v).sort().map(q => [q, v[q]])) : v);
    const eq = (a, b) => canon(a) === canon(b);

    const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    const key = (i) => `${Math.floor(i / 12)}-${String(i % 12 + 1).padStart(2, '0')}`;
    const idx = (k) => +k.slice(0, 4) * 12 + +k.slice(5) - 1;
    const gFirst = (i) => Date.UTC(Math.floor(i / 12), i % 12, 1) / DAY;
    const dayIn = (i, d) => gFirst(i) + Math.min(d, gFirst(i + 1) - gFirst(i)) - 1;   // يوم 31 في شهر قصير: آخره
    const gIdx = (n) => idx(iso(n).slice(0, 7));
    const addMonths = (n, k, day) => dayIn(gIdx(n) + k, day || +iso(n).slice(8));

    /* ------------------------------ المال ------------------------------ */

    const digits = (t) => String(t ?? '').replace(/[٠-٩]/g, c => c.charCodeAt(0) - 1632).replace(/[۰-۹]/g, c => c.charCodeAt(0) - 1776);
    // مبلغ مكتوب باليد إلى هللات. فارغ: 0، ولا يصلح: null. والفاصلة للآلاف إن تبعتها ثلاثة أرقام، وللكسر إن تبعها رقم أو رقمان
    const money = (text) => {
        let t = digits(text).replace(/[\s\u00a0\u200e\u200f]/g, '').replace(/٫/g, '.').replace(/[٬،]/g, ',');
        if (t === '') return 0;
        if (/^\d+,\d{1,2}$/.test(t)) t = t.replace(',', '.');
        if (t.includes(',')) { if (!/^\d{1,3}(,\d{3})+(\.\d*)?$/.test(t)) return null; t = t.replace(/,/g, ''); }
        const m = t.match(/^(\d*)\.?(\d{0,2})$/); if (!m || (!m[1] && !m[2])) return null;
        const v = Number(m[1] || 0) * 100 + Number((m[2] + '00').slice(0, 2));
        return v <= MAX ? v : null;
    };
    const fmt = (v) => { const a = Math.abs(v), r = Math.floor(a / 100), h = a % 100; return (v < 0 ? '−' : '') + r.toLocaleString('en-US') + (h ? '.' + String(h).padStart(2, '0') : ''); };
    const plain = (v) => `${v < 0 ? '-' : ''}${Math.floor(Math.abs(v) / 100)}.${String(Math.abs(v) % 100).padStart(2, '0')}`;
    const whole = (text, max) => { const t = digits(text).replace(/[\s,،٬]/g, ''); return t === '' ? 0 : /^\d+$/.test(t) && +t <= max ? +t : null; };

    /* ------------------------------ الفئات والأنواع ------------------------------ */

    const CATS = [['groc', 'المقاضي'], ['food', 'المطاعم'], ['health', 'الصحة'], ['school', 'مدارس'], ['cloth', 'ملابس'], ['home', 'البيت وصيانته'], ['gift', 'الهدايا'], ['alms', 'صدقة'], ['fun', 'ترفيه'], ['trip', 'سفر'], ['misc', 'أخرى']];
    // فُصلت عن غيرها بعد أن سُجل في الصفحة، فترتيبها بين القديم ولا يزحزحه. ومن أضاف مثلها بيده فلا تظهر له مرتين
    const SPLIT = [['veg', 'محل الخضار', 12], ['cafe', 'الكافيهات', 22], ['pharm', 'الصيدلية', 32], ['occ', 'المناسبات', 72]];
    const CAR = [['fuel', 'بنزين'], ['fine', 'قسائم (مخالفات)'], ['ins', 'تجديد التأمين'], ['reg', 'تجديد الاستمارة'], ['insp', 'الفحص الدوري'], ['svc', 'الصيانة الدورية'], ['fix', 'إصلاحات وقطع غيار'], ['wash', 'غسيل السيارة']];
    // أنواع البنود: الاسم المقترح، وهل مبلغه متغير، وتكراره
    const KINDS = {
        maid: { t: 'راتب عمالة منزلية', n: 1 }, mobile: { t: 'باقة جوال', n: 1 }, net: { t: 'إنترنت منزلي', n: 1 }, elec: { t: 'كهرباء', n: 1, e: 1 }, water: { t: 'ماء', n: 1, e: 1 }, rent: { t: 'إيجار أو قسط', n: 1 }, sub: { t: 'اشتراك', n: 1 }, bill: { t: 'التزام آخر', n: 1 },
        ins: { t: 'تجديد التأمين', n: 12, car: 1 }, reg: { t: 'تجديد الاستمارة', n: 12, car: 1 }, insp: { t: 'الفحص الدوري', n: 12, car: 1 }, lic: { t: 'رخصة القيادة', n: 60 }, season: { t: 'موسم', n: 0 }
    };
    const DEF = {}; CATS.forEach(([id, n], i) => { DEF[id] = { n, i: (i + 1) * 10 }; }); SPLIT.forEach(([id, n, i]) => { DEF[id] = { n, i }; }); CAR.forEach(([id, n], i) => { DEF[id] = { n, i: (i + 1) * 10, z: 'car' }; });
    const word = (s) => String(s || '').replace(/[\u064b-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/(^|\s)ال/g, '$1').replace(/\s+/g, ' ').trim();
    const twin = (conf, id) => SPLIT.some(x => x[0] === id) && !conf.cats[id] && Object.entries(conf.cats).some(([k, c]) => !DEF[k] && c.n && word(c.n) === word(DEF[id].n));
    const catList = (conf, z, all) => [...new Set([...Object.keys(DEF), ...Object.keys(conf.cats)])].map(id => ({ id, ...DEF[id], ...conf.cats[id] })).filter(c => c.n && (c.z || '') === (z || '') && (all || !c.h) && !twin(conf, c.id)).sort((a, b) => a.i - b.i || (a.id < b.id ? -1 : 1));
    const catName = (conf, k) => conf.cats[k]?.n || DEF[k]?.n || KINDS[k]?.t || 'أخرى';
    const isCarCat = (conf, k) => (conf.cats[k]?.z || DEF[k]?.z) === 'car';

    // صناديق البداية: بلا مبالغ حتى يكتبها صاحبها. والصندوق المقترح لكل فئة، والطوارئ لا تُقترح
    const FUNDS = [['sv-trip', 'السفر'], ['sv-edu', 'التعليم'], ['sv-gift', 'الهدايا'], ['sv-car', 'السيارات'], ['sv-health', 'الصحة'], ['sv-sos', 'الطوارئ']], CARF = 'sv-car';
    const FDEF = {}; FUNDS.forEach(([id, n], i) => { FDEF[id] = { n, i: (i + 1) * 10 }; });
    const HINT = { trip: 'sv-trip', school: 'sv-edu', gift: 'sv-gift', occ: 'sv-gift', health: 'sv-health', pharm: 'sv-health' };
    const fundList = (conf) => [...new Set([...Object.keys(FDEF), ...Object.keys(conf.sav)])].filter(id => !conf.sav[id]?.x).map(id => ({ id, ...FDEF[id], ...conf.sav[id] })).filter(f => f.n).sort((a, b) => a.i - b.i || (a.id < b.id ? -1 : 1));
    const fundName = (conf, id) => conf.sav[id]?.n || FDEF[id]?.n || 'صندوق محذوف';
    const isCarThing = (conf, k) => k === 'lic' || isCarCat(conf, k);

    /* ------------------------------ التنظيف ------------------------------ */

    const blank = () => ({ pay: {}, bud: {}, ov: {}, roll: {}, cats: {}, cars: {}, bills: {}, ys: {}, ppl: {}, sav: {} });
    const blankYear = () => ({ e: {} });
    const text = (s, n) => typeof s === 'string' ? s.replace(/\s+/g, ' ').trim().slice(0, n).trim() : '';
    const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
    const goodId = (s) => /^[\w-]{1,40}$/.test(s) && s !== '__proto__';
    const each = (o, fn) => { const out = {}; if (isObj(o)) for (const k of Object.keys(o).sort()) { const v = fn(k, o[k]); if (v !== undefined) out[k] = v; } return out; };
    const byKey = (o, fn) => each(o, (k, v) => isKey(k) ? fn(v) : undefined);
    const gone = (v) => isObj(v) && v.x === 1;
    const cleanVer = (v) => {
        if (!isObj(v)) return undefined; if (v.z === 1) return { z: 1 };
        const o = { n: int(v.n, 0, 120) ? v.n : 1 };
        if (int(v.a, 1, MAX)) o.a = v.a; if (v.e === 1) o.e = 1; if (v.p === 1) o.p = 1;
        if (o.n === 1) { if (int(v.d, 1, 31)) o.d = v.d; } else { if (isDate(v.at)) o.at = v.at; if (v.rv === 1) o.rv = 1; if (v.s === '-' || typeof v.s === 'string' && goodId(v.s)) o.s = v.s; if (v.mb === 1) o.mb = 1; }
        return o;
    };
    // يقبل ما يصلح ويترك ما فسد، فلا يعطل الصفحة ملف تالف
    const clean = (c) => {
        const o = blank(); if (!isObj(c)) return o;
        o.pay = byKey(c.pay, v => isObj(v) && int(v.d, 1, 31) ? { d: v.d, l: v.l === 1 ? 1 : 0 } : undefined);
        o.bud = byKey(c.bud, v => v === null || int(v, 1, MAX) ? v : undefined);
        o.ov = byKey(c.ov, v => isDate(v) ? v : undefined);
        o.roll = byKey(c.roll, v => v === 1 || v === 0 ? v : undefined);
        o.ys = each(c.ys, (k, v) => /^20\d\d$/.test(k) && v === 1 ? 1 : undefined);
        o.cats = each(c.cats, (k, v) => {
            if (!goodId(k) || !isObj(v)) return undefined; const q = {}, n = text(v.n, 40); if (n) q.n = n; if (!n && !DEF[k]) return undefined;
            if (Number.isFinite(v.i)) q.i = v.i; else if (!DEF[k]) q.i = 900; if (v.h === 1) q.h = 1; if (v.z === 'car' && !DEF[k]) q.z = 'car';
            const lim = byKey(v.lim, x => x === 0 || int(x, 1, MAX) ? x : undefined); if (Object.keys(lim).length) q.lim = lim;
            return Object.keys(q).length ? q : undefined;
        });
        o.cars = each(c.cars, (k, v) => { if (!goodId(k)) return undefined; if (gone(v)) return { x: 1 }; const n = isObj(v) && text(v.n, 40); return n ? { n, ...(Number.isFinite(v.i) ? { i: v.i } : {}) } : undefined; });
        o.bills = each(c.bills, (k, v) => {
            if (!goodId(k)) return undefined; if (gone(v)) return { x: 1 }; if (!isObj(v) || !KINDS[v.g]) return undefined;
            const n = text(v.n, 60) || KINDS[v.g].t, ver = byKey(v.v, cleanVer); if (!Object.keys(ver).length) return undefined;
            return { g: v.g, n, ...(goodId(String(v.car ?? '')) ? { car: v.car } : {}), v: ver };
        });
        o.ppl = each(c.ppl, (k, v) => { if (!goodId(k)) return undefined; if (gone(v)) return { x: 1 }; const n = isObj(v) && text(v.n, 40); return n ? { n, ...(Number.isFinite(v.i) ? { i: v.i } : {}), ...(v.h === 1 ? { h: 1 } : {}) } : undefined; });
        if (typeof c.pin === 'string' && /^\d{4,7}\.[0-9a-f]{16,64}\.[0-9a-f]{64}$/.test(c.pin)) o.pin = c.pin;
        o.sav = each(c.sav, (k, v) => {
            if (!goodId(k) || !isObj(v)) return undefined; if (gone(v)) return FDEF[k] ? undefined : { x: 1 };
            const q = {}, n = text(v.n, 40), put = (f, m) => { if (Object.keys(m).length) q[f] = m; }; if (n) q.n = n; else if (!FDEF[k]) return undefined; if (Number.isFinite(v.i)) q.i = v.i; else if (!FDEF[k]) q.i = 900;
            put('v', byKey(v.v, w => isObj(w) ? { a: int(w.a, 0, MAX) ? w.a : 0, ...(w.z === 1 ? { z: 1 } : {}) } : undefined));
            put('one', byKey(v.one, a => int(a, 0, MAX) ? a : undefined)); put('tk', byKey(v.tk, t => t === 1 ? 1 : undefined));
            if (isObj(v.op) && int(v.op.a, 1, MAX) && isKey(v.op.m)) q.op = { a: v.op.a, m: v.op.m };
            if (isObj(v.go) && int(v.go.a, 1, MAX)) q.go = { a: v.go.a, ...(isDate(v.go.d) ? { d: v.go.d } : {}) };
            put('es', each(v.es, (id, e) => { if (!goodId(id) || !isObj(e)) return undefined; const m = {}; ['fuel', 'wash', 'svc'].forEach(f => { if (int(e[f], 1, MAX)) m[f] = e[f]; }); return Object.keys(m).length ? m : undefined; }));
            return Object.keys(q).length ? q : undefined;
        });
        return o;
    };
    const cleanRec = (r) => {
        if (gone(r)) return { x: 1 }; if (!isObj(r) || !isDate(r.d) || !goodId(String(r.k ?? '')) || !int(r.a, 0, MAX)) return undefined;
        const id = (v) => typeof v === 'string' && goodId(v), o = { a: r.a, d: r.d, k: r.k };
        if (r.sk === 1) { if (!id(r.b)) return undefined; o.sk = 1; o.a = 0; } else if (r.a === 0 && !['svc', 'insp'].includes(r.k)) return undefined;
        if (id(r.car)) o.car = r.car; if (text(r.n, 200)) o.n = text(r.n, 200);
        if (id(r.b) && isDate(r.o)) { o.b = r.b; o.o = r.o; if (isDate(r.c) && r.c !== r.d) o.c = r.c; if (isDate(r.nx)) o.nx = r.nx; }
        if (int(r.od, 1, 5e6)) o.od = r.od; if (int(r.no, 1, 5e6)) o.no = r.no; if (isDate(r.nd)) o.nd = r.nd;
        if (id(r.w)) { o.w = r.w; if (r.y === 1) o.y = 1; if (r.r === 1) o.r = 1; } if (r.s === '-' || id(r.s)) o.s = r.s;
        return o;
    };
    const cleanSet = (v) => gone(v) ? { x: 1 } : isObj(v) && goodId(String(v.r ?? '')) && goodId(String(v.p ?? '')) && int(v.a, -MAX, MAX) && v.a !== 0 && isDate(v.d) ? { r: v.r, p: v.p, a: v.a, d: v.d } : undefined;
    const cleanMove = (v) => { if (gone(v)) return { x: 1 }; if (!isObj(v) || !int(v.a, 1, MAX) || !isDate(v.d)) return undefined; const o = { a: v.a, d: v.d }; ['f', 'g'].forEach(q => { if (typeof v[q] === 'string' && goodId(v[q])) o[q] = v[q]; }); return o.f === o.g ? undefined : o; };
    // s وm لا تُكتبان وهما فارغتان، فبيانات من لا يستعملهما كما كانت
    const cleanYear = (y) => { const o = { e: {} }; if (!isObj(y)) return o; [['e', cleanRec], ['s', cleanSet], ['m', cleanMove]].forEach(([q, fn]) => { const m = each(y[q], (k, v) => goodId(k) ? fn(v) : undefined); if (q === 'e' || Object.keys(m).length) o[q] = m; }); return o; };
    // لم يُسقط منه شيء. والقسم الفارغ كغير الموجود، فالبيانات القديمة ينقصها ما أُضيف بعدها
    const full = (x) => isObj(x) ? Object.fromEntries(Object.entries(x).filter(([, v]) => !isObj(v) || Object.keys(v).length)) : x;
    const intact = (raw, fn) => eq(full(raw), full(fn(raw)));

    // المصاريف الحية كلها، ومعرّف كل منها معه. ولو بقي معرّف في سنتين أُخذ مرة
    const live = (years) => { const m = new Map(); for (const y of Object.keys(years).sort()) for (const [id, r] of Object.entries(years[y].e)) if (!r.x) m.set(id, { id, ...r }); return [...m.values()]; };
    const extra = (q) => (years) => { const m = new Map(); for (const y of Object.keys(years).sort()) for (const [id, r] of Object.entries(years[y][q] || {})) if (!r.x) m.set(id, { id, ...r }); return [...m.values()]; };
    const moves = extra('m'), settles = extra('s');              // حركات الصناديق، والتعويضات
    const at = (r) => r.c || r.d;
    const cars = (conf) => Object.entries(conf.cars).filter(([, c]) => !c.x).map(([id, c]) => ({ id, ...c })).sort((a, b) => (a.i || 0) - (b.i || 0) || (a.id < b.id ? -1 : 1));

    const people = (conf, all) => Object.entries(conf.ppl).filter(([, p]) => !p.x && (all || !p.h)).map(([id, p]) => ({ id, ...p })).sort((a, b) => (a.i || 0) - (b.i || 0) || (a.id < b.id ? -1 : 1));

    /* ------------------------------ المستحق والتعويض ------------------------------ */

    // لكل فرد: ما دفعه من ماله وما عُوِّض عنه، مصروفًا مصروفًا. rest ما بقي له، وبالناقص إن زاد تعويضه (عُدّل المصروف أو حُذف بعد تعويضه)
    const dues = (recs, list) => {
        const P = {}, row = (p, r) => { const o = P[p] = P[p] || { total: 0, rows: {} }; return o.rows[r] = o.rows[r] || { id: r, r: null, a: 0, paid: 0, rest: 0, by: [] }; };
        recs.forEach(r => { if (r.w && r.y === 1 && r.a) { const q = row(r.w, r.id); q.r = r; q.a = r.a; } });
        list.forEach(s => { const q = row(s.p, s.r); q.paid += s.a; q.by.push(s); });
        const when = (q) => q.r ? q.r.d : q.by[0].d;
        return Object.fromEntries(Object.entries(P).map(([p, o]) => { const rows = Object.values(o.rows); rows.forEach(q => { q.rest = q.a - q.paid; q.by.sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : a.id < b.id ? -1 : 1); }); rows.sort((a, b) => when(a) < when(b) ? -1 : when(a) > when(b) ? 1 : a.id < b.id ? -1 : 1); return [p, { total: rows.reduce((s, q) => s + q.rest, 0), rows }]; }));
    };
    const settled = (list, id) => list.some(s => s.r === id);
    // يعوّض الفرد عما اختير. والمعرّف من المصروف ورقم التعويض، فلو عوّضه جهازان عن الشيء نفسه بلا اتصال بقي تعويض واحد
    const settle = (state, p, ids, d) => {
        const s = copy(state), rows = dues(live(s.years), settles(s.years))[p]?.rows || [], y = d.slice(0, 4), used = (k) => Object.values(s.years).some(q => q.s?.[k]);
        rows.filter(q => q.rest && ids.includes(q.id)).forEach(q => { let n = 1; while (used(`${q.id}-c${n}`)) n++; const t = s.years[y] = s.years[y] || blankYear(); (t.s = t.s || {})[`${q.id}-c${n}`] = { r: q.id, p, a: q.rest, d }; s.conf.ys[y] = 1; });
        return s;
    };

    /* ------------------------------ الشهور ------------------------------ */

    // آخر ما كُتب في هذا الشهر أو قبله
    const eff = (map, k, first) => { let best = null, low = null; for (const q in map) { if (q <= k && (!best || q > best)) best = q; if (!low || q < low) low = q; } return best ? map[best] : first && low ? map[low] : undefined; };
    const def = (conf, i) => { const p = eff(conf.pay, key(i), true) || { d: 1, l: 0 }; return dayIn(i - p.l, p.d); };
    // بداية الشهر. والتعديل الذي يتجاوز جاره لا يُؤخذ به، فلا فجوة ولا تداخل مهما كان في البيانات
    const start = (conf, i) => { const o = conf.ov[key(i)], n = o && num(o); return n && n > def(conf, i - 1) && n < def(conf, i + 1) && n > start(conf, i - 1) ? n : def(conf, i); };
    const range = (conf, i) => [start(conf, i), start(conf, i + 1) - 1];
    const monthOf = (conf, n) => { let i = gIdx(n) + 2; while (start(conf, i) > n) i--; return i; };
    const calendar = (conf) => { const memo = new Map(), s = (i) => { if (!memo.has(i)) memo.set(i, start(conf, i)); return memo.get(i); }; return { start: s, range: (i) => [s(i), s(i + 1) - 1], of: (n) => { let i = gIdx(n) + 2; while (s(i) > n) i--; return i; } }; };

    const lead = (d) => d >= 16 ? 1 : 0;                          // اسم الشهر هو الذي تقع فيه أكثر أيامه
    const drop = (map, k) => Object.fromEntries(Object.entries(map).filter(([q]) => q <= k));
    // يوم الراتب. أول مرة يسري على كل شيء. وبعدها من الشهر القادم، وطول الشهر الذي بينهما أقرب ما يكون إلى المعتاد
    const setPay = (conf, d, today, fresh) => {
        const c = copy(conf), had = Object.keys(c.pay).length > 0;
        if (!had || fresh) {
            const was = had ? monthOf(c, today) : null; c.pay = { [BASE]: { d, l: lead(d) } }; c.ov = {};
            const now = monthOf(c, today), by = was === null ? 0 : now - was, move = (m) => Object.fromEntries(Object.entries(m).map(([k, v]) => [key(idx(k) + by), v]));
            if (by) { c.bud = move(c.bud); c.roll = move(c.roll); Object.values(c.bills).forEach(b => { if (b.v) b.v = move(b.v); }); Object.values(c.cats).forEach(q => { if (q.lim) q.lim = move(q.lim); }); Object.values(c.sav).forEach(f => { ['v', 'one', 'tk'].forEach(q => { if (f[q]) f[q] = move(f[q]); }); if (f.op) f.op.m = key(idx(f.op.m) + by); }); }
            return c;
        }
        const i = monthOf(c, today) + 1, from = start(c, i - 1), base = drop(c.pay, key(i - 1)), far = (l) => Math.abs(dayIn(i - l, d) - from - 30);
        c.pay = { ...base, [key(i)]: { d, l: far(1) < far(0) ? 1 : 0 } }; c.ov = drop(c.ov, key(i - 1));
        if (eq(eff(base, key(i), true), c.pay[key(i)])) c.pay = base;
        return c;
    };
    // بداية شهر بعينه: بين بداية ما قبله وبداية ما بعده. وnull إن لم تصلح
    const setStart = (conf, i, n) => {
        if (n <= start(conf, i - 1) || n >= start(conf, i + 1)) return null;
        const c = copy(conf); delete c.ov[key(i)]; if (def(c, i) !== n) c.ov[key(i)] = iso(n);
        return start(c, i) === n ? c : null;
    };
    const setBudget = (conf, i, a, only) => {
        const c = copy(conf), next = eff(c.bud, key(i + 1));
        if (!only) { c.bud = drop(c.bud, key(i)); c.bud[key(i)] = a; return c; }
        const was = eff(c.bud, key(i)); c.bud[key(i)] = a; if (!(key(i + 1) in c.bud)) c.bud[key(i + 1)] = next ?? was ?? null;
        return c;
    };
    const setRoll = (conf, i, v) => { const c = copy(conf); c.roll = { ...drop(c.roll, key(i)), [key(i)]: v ? 1 : 0 }; return c; };
    const setLimit = (conf, id, i, a) => { const c = copy(conf), q = c.cats[id] || {}; q.lim = { ...drop(q.lim || {}, key(i)), [key(i)]: a || 0 }; c.cats[id] = q; return c; };
    const limit = (conf, id, i) => eff(conf.cats[id]?.lim || {}, key(i)) || 0;

    /* ------------------------------ البنود ------------------------------ */

    const ver = (b, i) => eff(b.v, key(i));
    // تعديل يسري من هذا الشهر وما بعده
    const setBill = (conf, id, head, v, i) => {
        const c = copy(conf), b = c.bills[id] && !c.bills[id].x ? c.bills[id] : { v: {} }, old = drop(b.v, key(i - 1)), nv = cleanVer(v);
        c.bills[id] = { ...b, ...head, v: eq(eff(old, key(i)), nv) ? old : { ...old, [key(i)]: nv } };
        return c;
    };
    // الحذف ينهي البند من هذا الشهر ويبقى ما مضى. وما أُضيف هذا الشهر ولم يُدفع منه شيء يزول كله
    const endBill = (conf, id, i, used) => {
        const c = copy(conf), b = c.bills[id], old = drop(b.v, key(i - 1));
        c.bills[id] = Object.keys(old).length || used ? { ...b, v: { ...old, [key(i)]: { z: 1 } } } : { x: 1 };
        return c;
    };
    // في أي يوم يُحسب الدفع؟ الشهري على شهر استحقاقه. والمتباعد بلا حجز: المتأخر على الشهر الذي خُصم منه. والمحجوز له: يوم دفعه
    // وما يُدفع من صندوق: يوم دفعه، فرصيده ينقص يومها
    const charge = (conf, v, o, d, fund) => {
        if (fund) return undefined;
        const a = monthOf(conf, num(o)), b = monthOf(conf, num(d)), n = v?.n ?? 1;
        if (a === b || n === 0 || (n > 1 && v.rv)) return undefined;
        return n === 1 || b > a ? o : undefined;
    };

    /* ------------------------------ الصناديق ------------------------------ */

    // مبلغ الصندوق من هذا الشهر وما بعده، وما قبله لا يتغير. وz إيقافه: يبقى رصيده ولا يُقتطع له
    const setFund = (conf, id, i, a, z) => { const c = copy(conf), f = c.sav[id] || {}; f.v = { ...drop(f.v || {}, key(i)), [key(i)]: { a: a || 0, ...(z ? { z: 1 } : {}) } }; c.sav[id] = f; return c; };
    // لهذا الشهر وحده: مبلغ، أو 0 لتخطيه، أو null ليعود كغيره
    const setOne = (conf, id, i, a) => { const c = copy(conf), f = c.sav[id] || {}; f.one = { ...f.one }; if (a === null) delete f.one[key(i)]; else f.one[key(i)] = a; c.sav[id] = f; return c; };
    const fundVer = (conf, id, i) => eff(conf.sav[id]?.v || {}, key(i));
    const monthly = (conf, id, i) => { const v = fundVer(conf, id, i); return !v || v.z ? 0 : conf.sav[id].one?.[key(i)] ?? v.a; };
    // من أي صندوق يُدفع البند؟ on: صندوق السيارات يعمل في ذلك الشهر
    const billFund = (b, v, on) => !v || v.z || v.s === '-' ? null : v.s ? v.s : on && (KINDS[b.g]?.car || b.g === 'lic') ? CARF : null;
    // ومن أي صندوق يُؤخذ المصروف؟ null: من ميزانية الشهر
    const source = (conf, r, i, on) => {
        if (r.s === '-') return null; if (r.s) return r.s;
        const b = r.b && conf.bills[r.b], v = b && !b.x && ver(b, i); if (v && !v.z) return billFund(b, v, on);
        return on && isCarThing(conf, r.k) ? CARF : null;
    };
    // كم يلزم كل شهر لبلوغ الهدف في موعده؟ وهذا الشهر يُعد إن لم يُقتطع له بعد
    const goalNeed = (conf, f, bal, now) => { if (!f.go) return null; const rest = Math.max(0, f.go.a - bal); if (!f.go.d) return { rest }; const n = monthOf(conf, num(f.go.d)) - now + (monthly(conf, f.id, now) ? 0 : 1); return { rest, n, a: rest && n > 0 ? Math.ceil(rest / n / 100) * 100 : 0, late: rest > 0 && n <= 0 }; };

    /* ------------------------------ الحساب كله، شهرًا بعد شهر ------------------------------ */

    const MID = 14;                                               // موضع داخلي للبند الشهري الذي بلا يوم، ويُعرض «ينقصه الموعد»
    const run = (conf, recs, to, mv = []) => {
        const C = calendar(conf), by = new Map(), months = [], st = {}, bal = {}, mvBy = new Map(), F = Object.keys(conf.sav).filter(id => !conf.sav[id].x).sort();
        recs.forEach(r => { const i = C.of(num(at(r))); if (!by.has(i)) by.set(i, []); by.get(i).push(r); }); mv.forEach(r => { const i = C.of(num(r.d)); if (!mvBy.has(i)) mvBy.set(i, []); mvBy.get(i).push(r); });
        const bills = Object.entries(conf.bills).filter(([, b]) => !b.x), keys = [...Object.keys(conf.bud), ...bills.flatMap(([, b]) => Object.keys(b.v)), ...F.flatMap(id => [...Object.keys(conf.sav[id].v || {}), ...(conf.sav[id].op ? [conf.sav[id].op.m] : [])])].map(idx);
        const from = Math.min(to, ...keys, ...by.keys(), ...mvBy.keys());
        for (let i = from; i <= to; i++) {
            const k = key(i), [a, b] = C.range(i), list = by.get(i) || [], m = { i, key: k, a, b, budget: eff(conf.bud, k) ?? null, list, occ: [], funds: [], lack: [], spent: 0, pend: 0, share: 0, used: 0, back: 0, sav: 0, dep: 0, ret: 0, cov: 0, on: false, sv: {}, mv: [], via: {} };
            list.forEach(r => { m.spent += r.a; });
            // الصناديق أولًا: ما يدخلها أول الشهر، ثم حركته يومًا بيوم
            const inn = mvBy.get(i) || [], cv = fundVer(conf, CARF, i), sv = (f) => m.sv[f] = m.sv[f] || { bal0: bal[f] || 0, op: 0, add: 0, res: 0, dep: 0, ret: 0, in: 0, out: 0, spent: 0, bal: 0 };
            m.on = !cv?.z && (cv?.a > 0 || bal[CARF] > 0 || conf.sav[CARF]?.op?.m === k || inn.some(x => x.g === CARF));
            const gain = (f, t, v, x) => { if (!v) return; sv(f)[t] += v; bal[f] = (bal[f] || 0) + v; m.mv.push({ f, t, a: v, d: iso(a), ...x }); };
            for (const f of F) { const o = conf.sav[f].op, q = monthly(conf, f, i); if (o?.m === k) gain(f, 'op', o.a); gain(f, 'add', q); m.sav += q; }
            for (const [id, bill] of bills) {                     // رُبط بصندوق: ما حُجز له ينتقل إليه، أو يعود إلى الشهر
                const v = ver(bill, i), s = st[id], f = v && v.n !== 1 && billFund(bill, v, m.on); if (!f || !s || !(s.acc + s.held)) continue;
                if (v.mb) m.back += s.acc + s.held; else gain(f, 'res', s.acc + s.held, { b: id }); s.acc = s.held = 0;
            }
            [...list.map(r => [r, source(conf, r, i, m.on), at(r)]).filter(x => x[1] && x[0].a), ...inn.map(x => [x, null, x.d])].sort((p, q) => p[2] < q[2] ? -1 : p[2] > q[2] ? 1 : p[0].id < q[0].id ? -1 : 1).forEach(([r, f, d]) => {
                if (f) { const v = Math.min(r.a, sv(f) && bal[f] || 0); bal[f] = (bal[f] || 0) - v; m.sv[f].spent += v; m.cov += v; m.via[r.id] = { f, a: v }; m.mv.push({ f, t: 'exp', a: -v, d, id: r.id }); return; }
                const v = r.f ? Math.min(r.a, sv(r.f) && bal[r.f] || 0) : r.a; if (!v) return;
                if (r.f) { bal[r.f] -= v; m.sv[r.f][r.g ? 'out' : 'ret'] += v; m.mv.push({ f: r.f, t: r.g ? 'out' : 'ret', a: -v, d, id: r.id, o: r.g }); if (!r.g) m.ret += v; } else m.dep += v;
                if (r.g) { sv(r.g)[r.f ? 'in' : 'dep'] += v; bal[r.g] = (bal[r.g] || 0) + v; m.mv.push({ f: r.g, t: r.f ? 'in' : 'dep', a: v, d, id: r.id, o: r.f }); }
            });
            Object.keys(bal).forEach(f => { if (bal[f] || m.sv[f]) sv(f).bal = bal[f]; });
            const own = (p) => p.a - (m.via[p.id]?.a || 0);       // ما لم يُؤخذ من صندوق
            for (const [id, bill] of bills) {
                const v = ver(bill, i); if (!v) continue; const fd = billFund(bill, v, m.on);
                const pays = list.filter(r => r.b === id && r.o).sort((x, y) => x.o < y.o ? -1 : x.o > y.o ? 1 : x.id < y.id ? -1 : 1), s = st[id] = st[id] || { due: null, day: 0, acc: 0, z: 0, done: 0, held: 0, open: false };
                if (v.z || v.n === 1) { m.back += s.acc + s.held; s.acc = s.z = s.held = 0; s.open = false; s.due = null; }
                if (v.z) continue;
                if (v.n === 1) {
                    if (v.p) continue;
                    const due = []; if (!v.d) due.push(a + MID); else for (let g = gIdx(a); g <= gIdx(b); g++) { const n = dayIn(g, v.d); if (n >= a && n <= b) due.push(n); }
                    const left = pays.slice(), hit = due.map(n => { const q = left.findIndex(r => num(r.o) === n); return q < 0 ? null : left.splice(q, 1)[0]; });
                    due.forEach((n, q) => {
                        const paid = hit[q] || left.shift() || null, o = { b: id, o: n, v, a: v.a ?? null, paid, undated: !v.d, ...(fd ? { fd } : {}) }; m.occ.push(o);
                        if (!paid) { if (v.a && !fd) m.pend += v.a; if (!v.a || !v.d) m.lack.push({ b: id, a: !v.a, d: !v.d }); }
                    });
                    continue;
                }
                // المتباعد: دورة لها موعد، تنتهي بالدفع، ثم تبدأ التي بعدها من الشهر التالي
                const T = v.a || 0, once = v.n === 0; let fresh = false, closed = false, drew = 0, all = 0;     // drew من مال الشهر والحجز، وall مع ما أُخذ من صندوق
                const apply = () => {
                    if (fresh) return; fresh = true; if (!(k in bill.v) || !v.at) return; const n = num(v.at); if (n === s.due || n <= s.done) return;
                    if (s.held) { m.back += s.held; s.held = 0; } if (!s.open) s.z = 0; s.due = n; s.day = +v.at.slice(8); s.open = true;
                };
                for (const p of pays) {
                    const o = num(p.o); if (!s.open || o !== s.due) apply(); if (!s.open || o !== s.due) continue;
                    if (once && !p.sk) { drew += own(p); all += p.a; continue; }
                    const used = Math.min(own(p) + (once ? drew : 0), s.acc); m.used += used; m.back += s.acc - used + s.held; drew = all = 0;
                    s.acc = s.z = s.held = 0; s.done = s.due; closed = true;
                    if (once) { s.open = false; s.due = null; } else { const nx = p.nx ? num(p.nx) : 0; s.day = nx > s.due ? +p.nx.slice(8) : s.day; s.due = nx > s.due ? nx : addMonths(s.due, v.n, s.day); }
                }
                apply();
                const f = { b: id, v, due: s.due, T: v.a ?? null, share: 0, pend: 0, acc: 0, z: s.z, open: s.open, closed, fd };
                if (!v.rv && s.acc) { m.back += s.acc; s.acc = 0; }
                if (!v.p && (!v.a || !s.due) && !(once && s.done && !s.open)) m.lack.push({ b: id, a: !v.a, d: !s.due });
                if (s.open && !v.p && !fd) {
                    const D = C.of(s.due);
                    if (v.rv) {
                        m.back += s.held; s.held = 0;
                        const over = s.acc + s.z - T; if (T && over > 0 && s.acc) { const r = Math.min(over, s.acc); m.back += r; s.acc -= r; }
                        if (!closed && T) { const need = Math.max(0, T - s.z - s.acc); f.share = i <= D ? Math.floor(need / (D - i + 1)) : need; }
                        m.share += f.share; s.acc += f.share;
                    } else if (!once && T && D === i) { f.pend = T; m.pend += T; s.held = T; }
                }
                if (all) { const u = Math.min(drew, s.acc); m.used += u; s.acc -= u; s.z += all; }
                f.acc = s.acc; f.z = s.z; f.held = s.held; m.funds.push(f);
            }
            const prev = months[months.length - 1];
            m.carry = eff(conf.roll, k) === 1 && prev && prev.left !== null ? prev.left : 0;
            m.total = m.budget === null ? null : m.budget + m.carry + m.back;
            m.own = m.spent - m.used - m.cov; m.hold = m.pend + m.share;   // المصروف من مال الشهر، والمحجوز فيه
            m.net = m.sav + m.dep - m.ret;                       // ما خرج من الشهر إلى الصناديق
            m.left = m.total === null ? null : m.total - m.hold - m.own - m.net;
            months.push(m);
        }
        return months;
    };

    const daily = (m, today) => { const days = m.b - Math.max(today, m.a) + 1; return { days, a: m.left === null ? null : Math.max(0, Math.floor(m.left / days)) }; };
    const sums = (list, by) => { const o = {}; list.forEach(r => { const k = by(r); if (k !== undefined) o[k] = (o[k] || 0) + r.a; }); return o; };
    const total = (o) => Object.values(o).reduce((s, v) => s + v, 0);

    // السنة: اثنا عشر شهرًا من شهور الميزانية
    const year = (months, y, now) => {
        const list = months.filter(m => m.key.slice(0, 4) === String(y) && m.i <= now), recs = list.flatMap(m => m.list);
        return { list, spent: list.reduce((s, m) => s + m.spent, 0), budget: list.reduce((s, m) => s + (m.budget || 0), 0), cats: sums(recs, r => r.k), cars: sums(recs, r => r.car), recs, ppl: sums(recs, r => r.w || ''), funds: fundYear(list) };
    };
    // في السنة: ما دخل كل صندوق (اقتطاع وإيداع ورصيد افتتاحي وحجز انتقل إليه)، وما صُرف منه، وما أُعيد أو نُقل، ورصيده آخرها
    const fundYear = (list) => { const o = {}; list.forEach(m => Object.entries(m.sv).forEach(([f, s]) => { const q = o[f] = o[f] || { saved: 0, spent: 0, moved: 0, bal0: s.bal0, bal: 0 }; q.saved += s.op + s.add + s.res + s.dep; q.spent += s.spent; q.moved += s.in - s.out - s.ret; q.bal = s.bal; })); return o; };
    // هذا الشهر إلى اليوم، مع مثل هذا اليوم من الشهر الماضي، ثم الشهر الماضي كله، ثم متوسط ما اكتمل من الشهور (آخر 12)
    const compare = (months, i, today) => {
        const at_ = (q) => months.find(m => m.i === q), m = at_(i), p = at_(i - 1), past = months.filter(q => q.i < i && q.i >= i - 12 && (q.budget !== null || q.spent));
        const n = today - m.a; return { now: m.spent, same: p ? p.list.filter(r => num(at(r)) - p.a <= n).reduce((s, r) => s + r.a, 0) : null, prev: p ? p.spent : null, avg: past.length ? Math.round(past.reduce((s, q) => s + q.spent, 0) / past.length) : null, count: past.length };
    };

    // القادم: ما تأخر، وما يحل إلى يوم until. والحساب إلى الشهر الذي فيه until
    const upcoming = (conf, recs, today, until, mv) => {
        const months = run(conf, recs, monthOf(conf, until), mv), now = monthOf(conf, today), out = [], add = (b, o, a, x) => out.push({ b, bill: conf.bills[b], o, days: o - today, a, ...x });
        months.forEach(m => m.occ.forEach(x => { if (!x.paid && (x.undated ? m.i <= now : x.o <= until)) add(x.b, x.o, x.a, { v: x.v, undated: x.undated, month: m.i, fd: x.fd || null }); }));
        const cur = months.find(m => m.i === now); cur?.funds.forEach(f => { if (f.open && !f.v.p && f.due <= until) add(f.b, f.due, f.T, { v: f.v, fund: f, fd: f.fd }); });
        return out.sort((p, q) => (p.undated ? 1 : 0) - (q.undated ? 1 : 0) || p.o - q.o || (p.b < q.b ? -1 : 1));
    };
    // الصيانة: آخر ما سُجل لكل سيارة، وقراءة العداد الأخيرة من أي مصروف
    const service = (conf, recs, today) => cars(conf).map(c => {
        const mine = recs.filter(r => r.car === c.id).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : a.id < b.id ? -1 : 1), last = mine.filter(r => r.k === 'svc').pop(), od = Math.max(0, ...mine.map(r => r.od || 0));
        return { car: c.id, last: last || null, od, next: last?.nd ? num(last.nd) : null, days: last?.nd ? num(last.nd) - today : null, km: last?.no ? last.no - od : null, no: last?.no || null };
    });
    // الأكثر استعمالًا أولًا، في آخر 90 يومًا
    const usual = (recs, list, today) => { const n = {}; recs.forEach(r => { if (!r.b && num(r.d) > today - 90) n[r.k] = (n[r.k] || 0) + 1; }); return list.map((c, i) => [c, n[c.id] || 0, i]).sort((a, b) => b[1] - a[1] || a[2] - b[2]).map(x => x[0]); };

    /* ------------------------------ مبلغ صندوق السيارات ------------------------------ */

    const USE = { fuel: ['fuel'], wash: ['wash'], svc: ['svc', 'fix'] }, riyal = (v) => Math.ceil(v / 100) * 100;
    // لكل سيارة: متوسط ما سُجل شهريًا في آخر 12 شهرًا مكتملًا (من أول شهر سُجل لها فيه)، أو التقدير المكتوب إن لم يوجد سجل، ثم نصيب الشهر من كل تجديد.
    // وكل سطر يُجبر إلى ريال، فالمجموع مجموع ما يُعرض
    const carPlan = (conf, months, now, es = conf.sav[CARF]?.es || {}) => {
        const ren = Object.entries(conf.bills).filter(([, b]) => !b.x && (KINDS[b.g].car || b.g === 'lic')).map(([id, b]) => ({ id, ...b, v: ver(b, now) })).filter(b => b.v && !b.v.z && !b.v.p && b.v.n > 0);
        const renew = (b) => ({ k: b.g, b: b.id, a: b.v.a ? riyal(b.v.a / b.v.n) : 0, t: b.v.a || 0, n: b.v.n, from: b.v.a ? 'bill' : 'none' });
        const done = months.filter(m => m.i < now), all = Object.values(USE).flat();
        const list = cars(conf).map(c => {
            const first = done.find(m => m.list.some(r => r.car === c.id && all.includes(r.k)))?.i, n = first === undefined ? 0 : Math.min(12, now - first), recs = done.filter(m => m.i >= now - n).flatMap(m => m.list).filter(r => r.car === c.id);
            const use = Object.entries(USE).map(([k, ks]) => { const t = recs.reduce((s, r) => s + (ks.includes(r.k) ? r.a : 0), 0), e = es[c.id]?.[k] || 0; return t ? { k, a: riyal(t / n), n, from: 'log' } : { k, a: riyal(e), n: 0, from: e ? 'est' : 'none' }; });
            const lines = [...use, ...ren.filter(b => b.car === c.id).map(renew)]; return { id: c.id, n: c.n, lines, total: lines.reduce((s, l) => s + l.a, 0) };
        });
        const lic = ren.filter(b => b.g === 'lic').map(b => ({ ...renew(b), name: b.n })), use = list.reduce((s, c) => s + c.lines.reduce((q, l) => q + (USE[l.k] ? l.a : 0), 0), 0);
        return { cars: list, lic, use, total: list.reduce((s, c) => s + c.total, 0) + lic.reduce((s, l) => s + l.a, 0) };
    };
    // هل يبلغ رصيد الصندوق كل تجديد مربوط به في موعده؟ يُحسب سنتين، ولكل بند موعده القادم وحده، ومعه الاستعمال المعتاد (use في الشهر). يعيد أول ما ينقص، أو null
    const shortfall = (conf, months, now, f, use = 0) => {
        const m = months.find(q => q.i === now); if (!m) return null; let b = m.sv[f]?.bal || 0;
        const due = m.funds.filter(q => q.fd === f && q.open && !q.v.p && q.v.a && q.due).map(q => ({ b: q.b, a: q.v.a, due: q.due })), C = calendar(conf), all = Object.values(USE).flat();
        let left = Math.max(0, use - (f === CARF ? m.list.reduce((s, r) => s + (all.includes(r.k) ? r.a : 0), 0) : 0));
        for (let i = now; i <= now + 24; i++) {
            if (i > now) { b += monthly(conf, f, i); left = use; } b = Math.max(0, b - left); let need = 0; const who = [];
            due.forEach(q => { if (q.due !== null && C.of(q.due) <= i) { need += q.a; who.push(q.b); q.due = null; } });
            if (need > b) return { i, short: need - b, bills: who }; b -= need;
        }
        return null;
    };

    /* ------------------------------ الملف ------------------------------ */

    // شكل المستند في السحابة. النسخة السابقة من الصفحة لا تقرأ إلا data، فإذا لم تجدها وقفت عن المزامنة ولم تمح ما لا تعرفه.
    // ومن أضاف حقلًا جديدًا إلى clean أو cleanYear زاد FORMAT واحدًا، فتقف عنده الأجهزة التي لم يصلها التحديث حتى يصلها
    const FORMAT = 2;
    const wrap = (d) => ({ fmt: FORMAT, body: JSON.stringify(d) });
    const unwrap = (f) => f.fmt > FORMAT ? null : typeof f.body === 'string' ? JSON.parse(f.body) : typeof f.data === 'string' ? JSON.parse(f.data) : null;

    const APP = 'hejaili-budget';
    // الرمز لا يخرج مع النسخة
    const pack = (s, when) => JSON.stringify({ app: APP, v: 2, saved: when, conf: { ...clean(s.conf), pin: undefined }, years: Object.fromEntries(Object.entries(s.years).map(([y, d]) => [y, cleanYear(d)])) }, null, 1);
    const size = (o) => isObj(o) ? Object.keys(o).length : 0;
    // null لغير ملفنا. وbad ما لم يصلح منه
    const unpack = (t) => {
        let j = null; try { j = JSON.parse(String(t).replace(/^\ufeff/, '')); } catch (e) { return null; }
        if (!isObj(j) || j.app !== APP || !isObj(j.conf) || !isObj(j.years)) return null;
        const conf = clean(j.conf), years = {}; let bad = ['bills', 'cars', 'cats', 'ppl', 'sav'].reduce((s, k) => s + size(j.conf[k]) - size(conf[k]), 0);
        for (const y of Object.keys(j.years)) { if (!/^20\d\d$/.test(y)) { bad++; continue; } years[y] = cleanYear(j.years[y]); ['e', 's', 'm'].forEach(q => { bad += size(j.years[y]?.[q]) - size(years[y][q]); }); } delete conf.pin;
        return { conf, years, bad };
    };
    // ما في الملف وليس هنا. الموجود يبقى كما هو. وما حُذف هنا لا يعود إلا بـ revive
    const join = (here, file, revive) => {
        const s = copy(here), n = { exp: 0, bills: 0, cars: 0, cats: 0, ppl: 0, sav: 0, more: 0, set: 0, same: 0, gone: 0 }, sub = (to, from, k) => {
            for (const [id, v] of Object.entries(from)) { if (v.x) continue; const h = to[id]; if (!h) { to[id] = copy(v); n[k]++; } else if (h.x) { n.gone++; if (revive) { to[id] = copy(v); n[k]++; } } else n.same++; }
        };
        ['pay', 'bud', 'roll', 'ov'].forEach(k => { if (!size(here.conf[k]) && size(file.conf[k]) && (k === 'pay' || k === 'bud' || !size(here.conf.pay))) { s.conf[k] = copy(file.conf[k]); n.set++; } });
        sub(s.conf.cats, file.conf.cats, 'cats'); sub(s.conf.cars, file.conf.cars, 'cars'); sub(s.conf.bills, file.conf.bills, 'bills'); sub(s.conf.ppl, file.conf.ppl, 'ppl'); sub(s.conf.sav, file.conf.sav, 'sav');
        const at_ = new Set([live, moves, settles].flatMap(f => f(here.years).map(r => r.id)));
        for (const [y, d] of Object.entries(file.years)) {
            s.years[y] = s.years[y] || blankYear(); s.conf.ys[y] = 1;
            for (const q of ['e', 's', 'm']) {
                const e = {}; for (const [id, r] of Object.entries(d[q] || {})) { if (r.x) continue; if (at_.has(id)) n.same++; else e[id] = r; }   // نُقل إلى سنة أخرى: موجود
                if (size(e)) sub(s.years[y][q] = s.years[y][q] || {}, e, q === 'e' ? 'exp' : 'more');
            }
        }
        return { state: s, n };
    };
    const cell = (v) => { let t = String(v ?? ''); if (/^[=+\-@\t]/.test(t) && !/^-?\d+(\.\d+)?$/.test(t)) t = "'" + t; return /[",\r\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; };
    const csv = (conf, recs, mv) => {
        const C = calendar(conf), via = Object.assign({}, ...(recs.length ? run(conf, recs, Math.max(...recs.map(r => C.of(num(at(r))))), mv) : []).map(m => m.via)), rows = [['التاريخ', 'شهر الميزانية', 'الفئة', 'البند', 'السيارة', 'المبلغ', 'الملاحظة', 'العداد', 'الشخص', 'من ماله', 'من صندوق', 'المأخوذ منه']];
        recs.filter(r => !r.sk).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : a.id < b.id ? -1 : 1).forEach(r => rows.push([r.d, key(C.of(num(at(r)))), catName(conf, r.k), r.b ? conf.bills[r.b]?.n || '' : '', r.car ? conf.cars[r.car]?.n || 'سيارة محذوفة' : '', plain(r.a), r.n || '', r.od || '', r.w ? conf.ppl[r.w]?.n || 'فرد محذوف' : '', r.y ? 'نعم' : '', via[r.id]?.a ? fundName(conf, via[r.id].f) : '', via[r.id]?.a ? plain(via[r.id].a) : '']));
        return '\ufeff' + rows.map(r => r.map(cell).join(',')).join('\r\n') + '\r\n';
    };

    /* ------------------------------ نص الإعداد ------------------------------ */
    // سطر لكل شيء: النوع: الاسم | حقل | حقل. والمعرّف من النوع والاسم، فلصقه مرتين أو في جهازين لا يكرر شيئًا

    const WORD = { 'عمالة': 'maid', 'جوال': 'mobile', 'انترنت': 'net', 'كهرباء': 'elec', 'ماء': 'water', 'ايجار': 'rent', 'قسط': 'rent', 'اشتراك': 'sub', 'بند': 'bill', 'تامين': 'ins', 'استمارة': 'reg', 'فحص': 'insp', 'رخصة': 'lic', 'موسم': 'season' };
    const norm = (s) => digits(s).replace(/[\u064b-\u0652\u0640\u200e\u200f]/g, '').replace(/[أإآ]/g, 'ا').replace(/\s+/g, ' ').trim();
    const hash = (s) => { let a = 0x811c9dc5, b = 0x1000193; for (const c of norm(s)) { a = Math.imul(a ^ c.codePointAt(0), 16777619) >>> 0; b = Math.imul(b + c.codePointAt(0), 2654435761) >>> 0; } return 's' + a.toString(36) + b.toString(36); };
    const fields = (list) => {
        const f = {}, wrong = [];
        for (const raw of list) {
            const t = norm(raw).replace(/^(يوم|مبلغ|تقدير|موعد|حد)\s*:\s*/, '$1 '); let m; if (!t) continue;
            if ((m = t.match(/^يوم\s*(\d+)?$/))) { if (m[1]) { if (+m[1] >= 1 && +m[1] <= 31) f.d = +m[1]; else wrong.push(raw); } }
            else if ((m = t.match(/^(مبلغ|تقدير|حد)\s*(.*?)\s*(ريال)?$/))) { const v = money(m[2]); if (v === null) wrong.push(raw); else if (v) f[m[1] === 'حد' ? 'lim' : 'a'] = v; if (m[1] === 'تقدير') f.e = 1; }
            else if ((m = t.match(/^موعد\s*(.*)$/))) { const d = m[1].replace(/\//g, '-').replace(/^(\d{4})-(\d)(?=-)/, '$1-0$2').replace(/-(\d)$/, '-0$1'); if (d) { if (isDate(d)) f.at = d; else wrong.push(raw); } }
            else if (t === 'شهري') f.n = 1; else if (t === 'سنوي') f.n = 12; else if (t === 'مرة') f.n = 0; else if ((m = t.match(/^كل (\d+) (شهر|شهور|اشهر)$/)) && +m[1] >= 1 && +m[1] <= 120) f.n = +m[1];
            else if (t === 'حجز') f.rv = 1; else if (t === 'بلا حجز') f.rv = 0; else wrong.push(raw);
        }
        return { f, wrong };
    };
    // يعيد الحال الجديدة وما سيُضاف وما هو موجود وما لم يُفهم، ولا يغيّر الأصل
    const setup = (conf, t, today) => {
        let c = copy(conf); const add = [], same = [], bad = [], later = [], lines = String(t).split(/\r?\n/).map(s => s.trim()).filter(s => s && !/^[#*]/.test(s) && !/^نص (ال)?إعداد/.test(s));
        const put = (map, id) => { let q = id, n = 2; while (map[q]?.x) q = id + '-' + n++; return q; };
        const have = (list, name) => list.find(x => norm(x.n) === norm(name));
        for (const line of lines) {
            const m = line.match(/^([^:]+):(.*)$/); if (!m) { bad.push(line); continue; }
            const w = norm(m[1]), [name, ...rest] = m[2].split('|').map(s => s.trim()), { f, wrong } = fields(rest);
            if (w === 'يوم الراتب') { const d = whole(name, 31); if (d === null) bad.push(line); else if (d && !size(c.pay)) { c = setPay(c, d, today); add.push(['يوم الراتب', String(d)]); } else if (d) same.push(['يوم الراتب', String(d)]); continue; }
            if (w === 'الميزانية') { const a = money(name); if (a === null) bad.push(line); else if (a) later.push(a); continue; }
            if (wrong.length || !name) { bad.push(line); if (!name) continue; }
            const label = text(name, 60);
            if (w === 'سيارة') { const id = put(c.cars, hash('سيارة|' + name)); if (c.cars[id] || have(cars(c), name)) same.push(['سيارة', label]); else { c.cars[id] = { n: text(name, 40), i: size(c.cars) + 1 }; add.push(['سيارة', label]); } continue; }
            if (w === 'فئة' || w === 'فئة سيارة') {
                const z = w === 'فئة' ? '' : 'car', old = have(catList(c, z, true), name), id = old ? old.id : hash(w + '|' + name);
                if (!old) c.cats[id] = { n: text(name, 40), i: 500 + size(c.cats), ...(z ? { z } : {}) };
                if (f.lim && !limit(c, id, monthOf(c, today))) { c = setLimit(c, id, monthOf(c, today), f.lim); add.push([old ? 'حد' : 'فئة', label]); } else (old ? same : add).push(['فئة', label]);
                continue;
            }
            const g = WORD[w], K = KINDS[g]; if (!g) { bad.push(line); continue; }
            let car; if (K.car) { car = have(cars(c), name)?.id; if (!car) { bad.push(line); continue; } }
            const now = monthOf(c, today), id = put(c.bills, hash(w + '|' + name)), twin = Object.values(c.bills).some(b => !b.x && b.g === g && !ver(b, now)?.z && (K.car ? b.car === car : norm(b.n) === norm(name)));
            if (c.bills[id] && !ver(c.bills[id], now)?.z || twin) { same.push([K.t, label]); continue; }
            c = setBill(c, c.bills[id] ? id + '-r' : id, { g, n: K.car ? K.t : label, ...(car ? { car } : {}) }, { e: K.e, n: K.n, rv: 1, ...f }, now); add.push([K.t, label]);
        }
        if (later.length) { const i = monthOf(c, today), a = later.pop(); if (eff(c.bud, key(i))) same.push(['الميزانية', '']); else { c = setBudget(c, i, a); add.push(['الميزانية', '']); } }
        return { conf: c, add, same, bad };
    };

    const api = { digits, MAX, BASE, MONTHS, CATS, CAR, KINDS, num, iso, isDate, key, idx, gIdx, dayIn, addMonths, money, fmt, plain, whole, copy, eq, blank, blankYear, clean, cleanYear, intact, live, at, cars, catList, catName, isCarCat, eff, start, range, monthOf, moves, settles, people, dues, settled, settle, FUNDS, CARF, HINT, USE, fundList, fundName, isCarThing, setFund, setOne, fundVer, monthly, billFund, source, goalNeed, carPlan, shortfall, setPay, setStart, setBudget, setRoll, setLimit, limit, ver, setBill, endBill, charge, run, daily, sums, total, year, compare, upcoming, service, usual, FORMAT, wrap, unwrap, pack, unpack, join, csv, setup, hash };
    root.BUDGET = api;
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
