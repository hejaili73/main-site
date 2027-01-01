/* =====================================================================
   فحص التقويم وحساب الإجازات  ·  hejaili.com
   ---------------------------------------------------------------------
       node tools/calendar-check.js
   يفحص جدول الشهور ونص الآيات في calendar-data.js، ثم قواعد calendar-rules.js.
   والأمثلة كلها وهمية، فالمستودع عام.
   ===================================================================== */
'use strict';
const fs = require('fs'), path = require('path'), C = require('../calendar-data.js'), R = require('../calendar-rules.js');
const { num, iso } = R, K = R.make(C);
let ok = 0; const bad = [];
const is = (name, got, want) => { const a = JSON.stringify(got), b = JSON.stringify(want); if (a === b) ok++; else bad.push(`${name}\n    الناتج: ${a}\n    المتوقع: ${b}`); };
const h = (y, m, d) => iso(K.toNum(y, m, d));
const P = (t, a, b, s = 'done', more = {}) => ({ t, a, b, s, ...more });
const user = (periods = [], { credits = {}, settings = {}, shifts = {} } = {}) => R.clean({ periods: Object.fromEntries(periods.map((p, i) => ['p' + i, p])), credits, settings, shifts });
const days = (p, mode = 'middle', k = K) => R.daysOf(k, p, mode).length;
const pot = (L, k) => L.pots.find(p => String(p.key) === String(k));

/* ---------- الجدول ---------- */
const years = Object.keys(C.starts).map(Number).sort((a, b) => a - b), all = years.flatMap(y => C.starts[y].map(num)).concat(num(C.end));
is('اثنا عشر شهرًا في كل سنة', years.every(y => C.starts[y].length === 12), true);
is('السنوات متتابعة', years.every((y, i) => !i || y === years[i - 1] + 1), true);
is('كل شهر 29 أو 30، ويبدأ بعد نهاية سابقه', all.slice(1).map((n, i) => n - all[i]).filter(n => n !== 29 && n !== 30), []);
is('كل سنة 354 أو 355', years.map(y => K.yearStart(y + 1) - K.yearStart(y)).filter(n => n !== 354 && n !== 355), []);
is('لا أكثر من أربعة شهور كاملة متوالية', /30,30,30,30,30/.test(all.slice(1).map((n, i) => n - all[i]).join()), false);
for (const [y, m, d, g] of [[1448, 1, 1, '2026-06-16'], [1448, 9, 1, '2027-02-08'], [1448, 10, 1, '2027-03-09'], [1449, 1, 1, '2027-06-06'], [1450, 1, 1, '2028-05-25'], [1453, 12, 29, '2032-04-10']]) is(`${d}/${m}/${y}`, h(y, m, d), g);
is('من الميلادي إلى الهجري', K.toHijri(num('2027-01-01')), { y: 1448, m: 7, d: 23 });
let trip = 0; for (let n = K.first; n <= K.lastDay; n++) { const x = K.toHijri(n); if (K.toNum(x.y, x.m, x.d) !== n) trip++; } is('التحويل ذهابًا وإيابًا لكل الأيام', trip, 0);
is('يوم 30 في شهر ناقص لا وجود له', K.toNum(1448, 9, 30), null);
is('خارج الجدول', K.toHijri(K.lastDay + 1), null);
is('أيام الأسبوع', [R.dow(num('2026-06-16')), R.dow(num('2027-01-01'))], [2, 5]);

/* ---------- الآيات ---------- */
const Q = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'saah.html'), 'utf8').match(/<script type="application\/json" id="quran-data">([\s\S]*?)<\/script>/)[1]);
const SURAH = { 2: 'البقرة', 7: 'الأعراف', 94: 'الشرح', 48: 'الفتح', 11: 'هود', 14: 'إبراهيم' };
for (let y = C.first; y <= C.last; y++) { const Y = C.years[y], [s, a] = Y.ref.split(':'); is(`آية ${y}`, Y.ayah, Q[s - 1][a - 1].split(' ').slice(Y.cut[0], Y.cut[1] + 1).join(' ').replace(/[ۖۗۘۚۛۜ]$/, '')); if (SURAH[s]) is(`سورة ${y}`, [Y.surah, Y.n], [SURAH[s], +a]); }

/* ---------- العطل الرسمية ---------- */
is('الفطر من 25 رمضان إلى 5 شوال', [K.offKind(K.toNum(1448, 9, 24)), K.offKind(K.toNum(1448, 9, 25)), K.offKind(K.toNum(1448, 10, 5)), K.offKind(K.toNum(1448, 10, 6))], ['', 'fitr', 'fitr', '']);
is('الأضحى من 5 إلى 15 ذي الحجة', [K.offKind(K.toNum(1448, 12, 4)), K.offKind(K.toNum(1448, 12, 5)), K.offKind(K.toNum(1448, 12, 15)), K.offKind(K.toNum(1448, 12, 16))], ['', 'adha', 'adha', 'week']);
is('الخميس 16 ذي الحجة 1449 بين عطلة الأضحى والجمعة', K.offKind(K.toNum(1449, 12, 16)), 'bridge');
is('اليوم الوطني الأربعاء، والخميس بعده يوم بين عطلتين', [K.offKind(num('2026-09-23')), K.offKind(num('2026-09-24'))], ['national', 'bridge']);
is('التأسيس الاثنين، والأحد قبله يوم بين عطلتين', [K.offKind(num('2027-02-21')), K.offKind(num('2027-02-22')), K.offKind(num('2027-02-23'))], ['bridge', 'founding', '']);
is('الوطني السبت، فالتعويض الأحد بعده', [K.offKind(num('2028-09-23')), K.offKind(num('2028-09-24')), K.offKind(num('2028-09-21'))], ['national', 'sub', '']);
is('التأسيس الجمعة، فالتعويض الخميس قبله', [K.offKind(num('2030-02-22')), K.offKind(num('2030-02-21')), K.offKind(num('2030-02-24'))], ['founding', 'sub', '']);
is('التأسيس داخل عطلة الفطر، فلا تعويض', [K.offKind(num('2028-02-22')), R.daysOf(K, P('sick', '2028-02-01', '2028-03-20'), 'middle').filter(n => ['sub', 'founding'].includes(K.offKind(n)))], ['fitr', []]);

/* ---------- عدّ الأيام ---------- */
is('من الأحد إلى الخميس', days(P('annual', '2026-10-04', '2026-10-08')), 5);
is('من الأحد إلى خميس الأسبوع التالي', days(P('annual', '2026-10-04', '2026-10-15')), 12);
is('وبالخيار الثاني', days(P('annual', '2026-10-04', '2026-10-15'), 'never'), 10);
is('الجمعة والسبت في أولها وآخرها', days(P('annual', '2026-10-02', '2026-10-10')), 5);
is('من الخميس إلى الأحد: وسطها يُحسب', [days(P('annual', '2026-10-08', '2026-10-11')), days(P('annual', '2026-10-08', '2026-10-11'), 'never')], [4, 2]);
is('إجازة كلها في نهاية الأسبوع', days(P('annual', '2026-10-09', '2026-10-10')), 0);
is('يوم واحد', days(P('annual', '2026-10-06', '2026-10-06')), 1);
// 2027-02-28 الأحد 21 رمضان، وعطلة الفطر 4–13 مارس، والمباشرة الأحد 14 مارس
is('تتخللها عطلة العيد كاملة', days(P('annual', '2027-02-28', '2027-03-18')), 9);
is('تنتهي داخل عطلة العيد', days(P('annual', '2027-02-28', '2027-03-06')), 4);
is('فيها يوم التأسيس ويوم بين عطلتين', days(P('annual', '2027-02-21', '2027-02-25')), 3);
is('فيها اليوم الوطني', days(P('annual', '2026-09-20', '2026-09-30')), 9);
is('المرضية كل الأيام', days(P('sick', '2026-10-08', '2026-10-11')), 4);
is('الانتداب كل الأيام', days(P('mission', '2026-10-04', '2026-10-15')), 12);
is('الغياب أيام العمل فقط', days(P('absence', '2026-10-08', '2026-10-11', 'done', { x: 'none' })), 2);
is('المباشرة بعد نهاية الأسبوع', iso(R.backAt(K, num('2026-10-08'))), '2026-10-11');
is('المباشرة بعد عطلة العيد', iso(R.backAt(K, num('2027-03-03'))), '2027-03-14');
is('الراحة المتصلة', R.restSpan(K, num('2026-10-04'), num('2026-10-08')).n, 9);

/* ---------- الاعتيادية ---------- */
const T = num('2026-10-20');
is('36 في أول السنة', R.annual(K, user(), K.yearStart(1448)).left, 36);
is('تُضاف 36 في 1 محرم التالي', [R.annual(K, user(), K.yearStart(1449) - 1).left, R.annual(K, user(), K.yearStart(1449)).left], [36, 72]);
is('رقم آخر من الإعدادات، وسنة بعينها', R.annual(K, user([], { settings: { annual: 30, years: { 1449: 20 } } }), K.yearStart(1449)).left, 50);
is('المأخوذ يُخصم', R.annual(K, user([P('annual', '2026-10-04', '2026-10-08')]), T).left, 31);
const plan = R.annual(K, user([P('annual', '2026-10-04', '2026-10-08'), P('annual', '2026-11-01', '2026-11-05', 'plan')]), T);
is('المخطط لها في المتوقع لا في المتبقي', [plan.left, plan.expect, pot(plan, 1448).done, pot(plan, 1448).plan], [31, 26, 5, 5]);
const old = R.annual(K, user([P('annual', '2026-10-04', '2026-10-15')], { settings: { carry: { 1446: 4, 1447: 10 } } }), T);
is('الخصم من الأقدم', [pot(old, 1446).left, pot(old, 1447).left, pot(old, 1448).left, old.left], [0, 2, 36, 38]);
is('مهلة رصيد 1448 آخر يوم من 1451', iso(pot(plan, 1448).b), iso(K.yearStart(1452) - 1));
const lapse = (on, settings = {}) => R.annual(K, user([], { settings: { annual: 36, carry: { 1445: 8 }, ...settings } }), on);
is('سقوط رصيد سنة بعد مهلتها', [lapse(K.yearStart(1449) - 1).left, lapse(K.yearStart(1449)).left], [44, 72]);
is('التأجيل إلى سنة رابعة', [lapse(K.yearStart(1449), { defer: { 1445: 1 } }).left, lapse(K.yearStart(1450), { defer: { 1445: 1 } }).left], [80, 108]);
const late = R.annual(K, user([P('annual', h(1449, 2, 7), h(1449, 2, 11))], { settings: { carry: { 1445: 8 } } }), K.yearStart(1449) + 60);
is('ما سقط لا يُخصم منه', [pot(late, 1445).done, pot(late, 1448).done], [0, 5]);
is('رصيد بلا سنة يُخصم أولًا ولا يسقط', (() => { const L = R.annual(K, user([P('annual', '2026-10-04', '2026-10-08')], { settings: { carry: { old: 3 } } }), T); return [pot(L, 'old').left, pot(L, 1448).left, pot(L, 'old').b]; })(), [0, 34, null]);
const cross = P('annual', '2027-05-30', '2027-06-10'), crossDays = R.daysOf(K, cross, 'middle');   // 24 ذو الحجة 1448 إلى 5 محرم 1449
is('بين ذي الحجة ومحرم تُقسم', [crossDays.length, R.inYear(K, crossDays, 1448).length, R.inYear(K, crossDays, 1449).length], [12, 7, 5]);
is('وفي ملخص كل سنة حصته', [R.summary(K, user([cross]), 1448).annual.done, R.summary(K, user([cross]), 1449).annual.done], [7, 5]);
is('والخصم كله من الأقدم', (() => { const L = R.annual(K, user([cross]), K.yearStart(1449) + 30); return [pot(L, 1448).left, pot(L, 1449).left]; })(), [24, 36]);
is('ما زاد على الرصيد', R.annual(K, user([P('annual', '2026-10-04', '2026-10-08')], { settings: { annual: 3 } }), T).by.p0.short, 2);
is('الغياب بعذر يُحسم', R.annual(K, user([P('absence', '2026-10-08', '2026-10-11', 'done', { x: 'deduct' })]), T).left, 34);
is('والذي لا يُحسم، وبلا عذر', R.annual(K, user([P('absence', '2026-10-06', '2026-10-06', 'done', { x: 'excused' }), P('absence', '2026-10-07', '2026-10-07', 'done', { x: 'none' })]), T).left, 36);
is('يوم في فترتين متداخلتين لا يُخصم مرتين', R.annual(K, user([P('annual', '2026-10-04', '2026-10-08'), P('annual', '2026-10-07', '2026-10-08')]), T).left, 31);
is('التدريب والمهمة والانتداب لا تُخصم', R.annual(K, user(['training', 'task', 'mission'].map(t => P(t, '2026-10-04', '2026-10-08'))), T).left, 36);

/* ---------- المتفرقة ---------- */
const four = (d, s) => P('annual', `2026-${d}`, iso(num(`2026-${d}`) + 3), s);
is('أربعة أيام متفرقة، وخمسة ليست منها', [R.scattered(K, user([four('10-04')]), 1448).all, R.scattered(K, user([P('annual', '2026-10-04', '2026-10-08')]), 1448).all], [4, 0]);
is('عشرة لا تتجاوز، واثنا عشر تتجاوز', [R.scattered(K, user([four('10-04'), four('10-11'), P('annual', '2026-10-20', '2026-10-21')]), 1448).over, R.scattered(K, user([four('10-04'), four('10-11'), four('10-18', 'plan')]), 1448).over], [false, true]);

/* ---------- التعويضية ---------- */
const cr = { one: { n: 3, d: h(1448, 2, 10), w: 'مثال' }, two: { n: 4, d: h(1448, 1, 5), w: 'مثال' } };
is('ينتهي الرصيد بعد سنة هجرية كاملة', iso(R.expiry(K, K.toNum(1448, 2, 10))), h(1449, 2, 9));
is('ومن يوم 30 في شهر ناقص بعده', R.expiry(K, K.toNum(1448, 7, 30)) - K.toNum(1449, 7, 29), 0);
is('ورصيد من 1447 ينتهي في 1448', iso(R.expiry(K, K.toNum(1447, 9, 1))), h(1448, 8, 30));
const two = R.comp(K, user([P('comp', '2026-10-04', '2026-10-08')], { credits: cr }), T);
is('رصيدان: الخصم من أقربهما انتهاءً', [pot(two, 'two').left, pot(two, 'one').left, two.left, two.next.key], [0, 2, 2, 'one']);
// رصيد ينتهي وسط إجازة: خمسة أيام تبدأ قبل نهايته بيومين
const end = R.expiry(K, K.toNum(1448, 3, 1)); let a0 = end - 1; while (R.dow(a0) !== 0) a0--;
const mid = user([P('comp', iso(a0), iso(a0 + 4))], { credits: { x: { n: 10, d: h(1448, 3, 1) } } }), midL = R.comp(K, mid, a0), fit = Math.min(5, end - a0 + 1);
is('رصيد ينتهي وسط إجازة: ما بعد نهايته بلا رصيد', [midL.by.p0.short, pot(midL, 'x').left], [5 - fit, 10 - fit]);
is('ومعه رصيد أبعد يكمل الباقي', (() => { const L = R.comp(K, user([P('comp', iso(a0), iso(a0 + 4))], { credits: { x: { n: 10, d: h(1448, 3, 1) }, y: { n: 10, d: h(1448, 6, 1) } } }), a0); return [L.by.p0.short, pot(L, 'y').done]; })(), [0, 5 - fit]);
is('لا يُخصم من رصيد قبل تاريخه', R.comp(K, user([P('comp', h(1448, 1, 20), h(1448, 1, 20))], { credits: { one: cr.one } }), T).by.p0.short, 1);
is('بعد انتهائه لا يبقى في المتبقي', R.comp(K, user([], { credits: cr }), K.toNum(1449, 1, 20)).left, 3);

/* ---------- المرضية ---------- */
const ill = user([P('sick', h(1448, 3, 1), h(1448, 3, 10)), P('sick', h(1450, 5, 1), h(1450, 5, 5)), P('sick', h(1452, 6, 1), h(1452, 6, 3))]);
is('أربع سنوات من أول إجازة مرضية، ثم تبدأ أخرى', R.sick(K, ill, K.toNum(1450, 6, 1)).spans.map(w => w.n), [15, 3]);
is('في السنة', R.sick(K, ill, K.toNum(1450, 6, 1)).year, 5);

/* ---------- التداخل والقطع ---------- */
const big = { ...P('annual', '2026-10-04', '2026-10-15'), id: 'q' }, in1 = P('sick', '2026-10-07', '2026-10-08');
is('التداخل يُكشف', [R.overlaps(user([big]), in1).length, R.overlaps(user([big]), P('sick', '2026-10-16', '2026-10-17')).length], [1, 0]);
is('القطع من الوسط يبقي طرفين', R.cutOut(big, in1).map(x => [x.a, x.b]), [['2026-10-04', '2026-10-06'], ['2026-10-09', '2026-10-15']]);
is('والقطع كله', R.cutOut(big, P('sick', '2026-10-01', '2026-10-20')), []);

/* ---------- التنبيهات ---------- */
const kinds = (d, t) => R.alerts(K, d, t).map(x => x.k);
is('قبل سقوط الاعتيادية بستة أشهر لا قبلها', [kinds(user([], { settings: { carry: { 1445: 8 } } }), K.toNum(1448, 6, 29)), kinds(user([], { settings: { carry: { 1445: 8 } } }), K.toNum(1448, 7, 1))], [[], ['annual']]);
const c60 = user([], { credits: { one: cr.one } }), e1 = R.expiry(K, num(cr.one.d));
is('التعويضية: 61 ثم 60 ثم 14', [R.alerts(K, c60, e1 - 61).length, R.alerts(K, c60, e1 - 60)[0].level, R.alerts(K, c60, e1 - 14)[0].level], [0, 1, 2]);
is('مخطط لها مرّ موعدها', kinds(user([P('annual', '2026-10-04', '2026-10-08', 'plan')]), T), ['past']);
is('أكثر من 108 أيام في السنة', kinds(user([P('annual', h(1449, 1, 1), h(1449, 6, 1), 'plan')], { settings: { annual: 200 } }), T).includes('cap'), true);

/* ---------- تعديل بداية الشهر ---------- */
const S = R.make(C, { '1448-9': -1 });
is('رمضان يتقدم يومًا ومعه مناسباته', [iso(S.start(1448, 9)), S.len(1448, 8), S.len(1448, 9), iso(S.toNum(1448, 9, 25)), S.offKind(num('2027-03-03'))], ['2027-02-07', 29, 30, '2027-03-03', 'fitr']);
is('والإجازة المسجلة تبقى بتاريخها الميلادي', R.clean(user([P('annual', '2027-02-14', '2027-02-18')], { shifts: { '1448-9': -1 } })).periods.p0.a, '2027-02-14');
is('شهر طوله 28 يُنبه عليه', R.badMonths(R.make(C, { '1448-9': 1 })).map(x => [x.m, x.len]), [[8, 31], [9, 28]]);
is('بلا تعديل لا تنبيه', R.badMonths(K), []);

/* ---------- ماذا لو؟ وأفضل الأوقات ---------- */
const w = R.trial(K, user(), P('annual', '2026-10-04', '2026-10-08', 'plan'), null, T);
is('ماذا لو؟', [w.days, w.before, w.after, iso(w.back), w.rest.n], [5, 36, 31, '2026-10-11', 9]);
is('وتعديل فترة لا يحسبها مرتين', (() => { const x = R.trial(K, user([P('annual', '2026-10-04', '2026-10-08')]), P('annual', '2026-10-04', '2026-10-06'), 'p0', T); return [x.before, x.after]; })(), [36, 33]);
const top = R.best(K, user(), 1448, 5, K.yearStart(1448));
is('أفضل الأوقات: لا يزيد الخصم، وتشمل العطلة، والترتيب بالعائد', [top.length > 2, top.every(x => x.cost > 0 && x.cost <= 5 && x.rest.n > x.base), top.every((x, i) => !i || x.gain <= top[i - 1].gain)], [true, true, true]);
is('وخصمها هو المحسوب نفسه', top.every(x => days(P('annual', iso(x.a), iso(x.b))) === x.cost && R.restSpan(K, x.a, x.b).n === x.rest.n), true);

/* ---------- ملف تالف أو ناقص ---------- */
is('يقبل ما يصلح ويترك ما فسد', Object.keys(R.clean({ periods: { a: P('annual', '2026-10-04', '2026-10-08'), b: P('x', '2026-10-04', '2026-10-08'), c: P('annual', '2026-10-09', '2026-10-08'), d: P('annual', '2026-02-30', '2026-03-08'), e: null }, credits: { f: { n: -1, d: '2026-10-01' } } }).periods), ['a']);
is('والفارغ', R.clean(null), R.blank());

/* ---------- لا بيانات خاصة في المستودع ---------- */
const src = fs.readFileSync(path.join(__dirname, '..', 'calendar-data.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//, '');
is('ملف البيانات بلا فترات ولا أرصدة', /periods|credits|carry/.test(src), false);

if (bad.length) { console.error(`فشل ${bad.length}:\n\n` + bad.join('\n\n')); process.exit(1); }
console.log(`نجح الفحص: ${ok} حالة`);
