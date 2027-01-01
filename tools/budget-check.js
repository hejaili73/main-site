/* =====================================================================
   فحص حساب الميزانية  ·  hejaili.com
   ---------------------------------------------------------------------
       node tools/budget-check.js
   يفحص budget-rules.js، ومعه دمج الأجهزة المأخوذ من site-sync.js نفسه.
   والأسماء والمبالغ كلها وهمية، فالمستودع عام.
   ===================================================================== */
'use strict';
const fs = require('fs'), path = require('path'), B = require('../budget-rules.js');
const { num, iso, key, idx } = B;
let ok = 0; const bad = [];
const is = (name, got, want) => { const a = JSON.stringify(got), b = JSON.stringify(want); if (a === b) ok++; else bad.push(`${name}\n    الناتج: ${a}\n    المتوقع: ${b}`); };
const D = num, R = 100;                                           // R: ريال بالهللات
let seq = 0; const rec = (d, a, k = 'misc', x = {}) => ({ id: 'r' + String(++seq).padStart(6, '0'), a, d, k, ...x });
const base = (pay = 25, budget = 10000 * R, from = '2027-02') => { const c = B.setPay(B.blank(), pay, D('2027-02-10')); c.bud = { [from]: budget }; return c; };
const M = (c, recs, k) => B.run(c, recs, idx(k)).find(m => m.key === k);
const left = (c, recs, k) => M(c, recs, k).left;
const rng = (c, k) => B.range(c, idx(k)).map(iso);
const bill = (c, id, v, k = '2027-02', g = 'bill') => B.setBill(c, id, { g, n: 'بند ' + id }, v, idx(k));

/* ---------- المبالغ ---------- */
is('أرقام عربية ولاتينية وفارسية', ['١٢٥٠', '1250', '۱۲۵۰', '١٬٢٥٠', '1,250', '1،250'].map(B.money), Array(6).fill(125000));
is('الهللات أعداد صحيحة', ['0.29', '٠٫٢٩', '19.99', '1.1', '12,5', '12,50', '.5', '7.'].map(B.money), [29, 29, 1999, 110, 1250, 1250, 50, 700]);
is('ما لا يصلح: null، والفارغ: 0', ['1.005', 'abc', '-5', '1,25,0', '.', '99999999999', ''].map(B.money), [null, null, null, null, null, null, 0]);
is('عرض المبلغ', [125000, 125050, 5, -12000, 0].map(B.fmt), ['1,250', '1,250.50', '0.05', '−120', '0']);
is('ثلث مئة مرة عُشر ريال لا يضيع منه شيء', left(base(), Array.from({ length: 300 }, () => rec('2027-02-01', 10)), '2027-02'), 10000 * R - 3000);

/* ---------- حدود الشهر ---------- */
const c25 = base();
is('راتب 25: فبراير من 25 يناير إلى 24 فبراير', rng(c25, '2027-02'), ['2027-01-25', '2027-02-24']);
is('حول يوم الراتب', ['2027-01-24', '2027-01-25', '2027-02-24', '2027-02-25'].map(d => key(B.monthOf(c25, D(d)))), ['2027-01', '2027-02', '2027-02', '2027-03']);
is('نهاية السنة: يناير يبدأ في ديسمبر', [rng(c25, '2028-01'), key(B.monthOf(c25, D('2027-12-31')))], [['2027-12-25', '2028-01-24'], '2028-01']);
is('راتب 31: فبراير القصير', [rng(base(31), '2027-02'), rng(base(31), '2027-03'), rng(base(31), '2028-03')], [['2027-01-31', '2027-02-27'], ['2027-02-28', '2027-03-30'], ['2028-02-29', '2028-03-30']]);
is('راتب 1: الشهر الميلادي نفسه', rng(base(1), '2027-02'), ['2027-02-01', '2027-02-28']);
is('راتب 30 و29 في فبراير', [rng(base(30), '2027-03')[0], rng(base(29), '2028-03')[0]], ['2027-02-28', '2028-02-29']);
const tiled = (c, a = 2026, b = 2030) => { let n = B.start(c, a * 12); for (let i = a * 12; i < b * 12; i++) { const [p, q] = B.range(c, i); if (p !== n || q < p) return key(i); for (const d of [p, q]) if (B.monthOf(c, d) !== i) return key(i) + '!'; n = q + 1; } return true; };
is('لا فجوة ولا تداخل لكل يوم راتب من 1 إلى 31', Array.from({ length: 31 }, (_, i) => tiled(base(i + 1))).every(x => x === true), true);

/* ---------- تقديم الراتب وتأخيره ---------- */
const early = B.setStart(c25, idx('2027-03'), D('2027-02-22')), late = B.setStart(c25, idx('2027-03'), D('2027-03-01'));
is('تقدم الراتب: يقصر ما قبله ويطول هو', [rng(early, '2027-02'), rng(early, '2027-03'), rng(early, '2027-04')], [['2027-01-25', '2027-02-21'], ['2027-02-22', '2027-03-24'], ['2027-03-25', '2027-04-24']]);
is('تأخر الراتب', [rng(late, '2027-02')[1], rng(late, '2027-03')], ['2027-02-28', ['2027-03-01', '2027-03-24']]);
is('ولا فجوة', [tiled(early), tiled(late)], [true, true]);
is('بداية تتجاوز الجار لا تُقبل', [B.setStart(c25, idx('2027-03'), D('2027-01-25')), B.setStart(c25, idx('2027-03'), D('2027-03-25'))], [null, null]);
is('العودة إلى الأصل تمحو التعديل', B.setStart(early, idx('2027-03'), D('2027-02-25')).ov, {});
const mess = B.copy(c25); mess.ov = { '2027-03': '2027-03-20', '2027-04': '2027-03-05', '2027-05': '2031-01-01' };
is('بدايات متعارضة من جهازين لا تكسر التقويم', tiled(mess), true);
is('مصروف يوم 23 فبراير ينتقل مع البداية', [M(c25, [rec('2027-02-23', 500)], '2027-02').spent, M(early, [rec('2027-02-23', 500)], '2027-02').spent, M(early, [rec('2027-02-23', 500)], '2027-03').spent], [500, 0, 500]);

/* ---------- تغيير يوم الراتب ---------- */
const to1 = B.setPay(c25, 1, D('2027-06-10'));
is('تغيير يوم الراتب لا يمس الماضي', [rng(to1, '2027-05'), rng(to1, '2027-06')[0]], [['2027-04-25', '2027-05-24'], '2027-05-25']);
is('والشهر الذي بينهما متصل', [rng(to1, '2027-06')[1], rng(to1, '2027-07')], ['2027-06-30', ['2027-07-01', '2027-07-31']]);
let okPay = true; for (let a = 1; a <= 31; a++) for (let b = 1; b <= 31; b++) { const c = B.setPay(base(a), b, D('2027-06-10')), i = B.monthOf(base(a), D('2027-06-10')), [p, q] = B.range(c, i); if (tiled(c) !== true || q - p + 1 < 14 || q - p + 1 > 47) okPay = false; }
is('كل تغيير من 1..31 إلى 1..31 بلا فجوة وبطول معقول', okPay, true);
const fix = B.setPay(bill(c25, 'a', { n: 1, a: 100, d: 5 }), 5, D('2027-02-10'), true);
is('تصحيح يوم الراتب في البداية ينقل الميزانية والبنود معه', [M(fix, [], key(B.monthOf(fix, D('2027-02-10')))).budget, M(fix, [], key(B.monthOf(fix, D('2027-02-10')))).pend], [10000 * R, 100]);

/* ---------- الالتزامات ---------- */
const cA = bill(c25, 'a', { n: 1, a: 1500 * R, d: 10 });
is('تُحجز كاملة من أول الشهر', left(cA, [], '2027-02'), 8500 * R);
const pay = (c, id, o, d, a, k, x = {}) => { const v = B.ver(c.bills[id], B.monthOf(c, D(o))), ch = B.charge(c, v, o, d); return rec(d, a, k || c.bills[id].g, { b: id, o, ...(ch ? { c: ch } : {}), ...x }); };
is('الدفع بالمبلغ نفسه لا يغيّر المتبقي', left(cA, [pay(cA, 'a', '2027-02-10', '2027-02-09', 1500 * R)], '2027-02'), 8500 * R);
is('الدفع بمبلغ مختلف يحل محل المحجوز', [1400, 1650].map(a => left(cA, [pay(cA, 'a', '2027-02-10', '2027-02-10', a * R)], '2027-02')), [8600 * R, 8350 * R]);
is('موعد بعد بداية الشهر الميلادي الجديد يقع في شهر الراتب', [M(cA, [], '2027-02').occ.map(x => iso(x.o)), M(cA, [], '2027-03').occ.map(x => iso(x.o))], [['2027-02-10'], ['2027-03-10']]);
is('موعد يوم الراتب نفسه واليوم الذي قبله', [25, 24].map(d => M(bill(c25, 'q', { n: 1, a: 1, d }), [], '2027-02').occ.map(x => iso(x.o))), [['2027-01-25'], ['2027-02-24']]);
is('موعد 31 في الشهر القصير آخره', ['2027-02', '2027-03', '2027-05'].map(k => M(bill(base(1), 'q', { n: 1, a: 1, d: 31 }), [], k).occ.map(x => iso(x.o))[0]), ['2027-02-28', '2027-03-31', '2027-05-31']);
const once = (c, d) => { const r = B.run(bill(c, 'q', { n: 1, a: 1, d }), [], idx('2029-12')).flatMap(m => m.occ.map(o => iso(o.o).slice(0, 7))); return r.length === new Set(r).size && r.length >= 34; };
is('كل شهر ميلادي مرة واحدة، مهما كان يوم الراتب ويوم الاستحقاق', [1, 5, 15, 16, 25, 31].every(p => [1, 5, 15, 16, 24, 25, 28, 29, 30, 31].every(d => once(base(p), d))), true);
const paidLate = pay(cA, 'a', '2027-02-10', '2027-03-05', 1500 * R);
is('المتأخر يُحسب على شهره الذي حُجز فيه، لا مرتين', [left(cA, [paidLate], '2027-02'), left(cA, [paidLate], '2027-03'), paidLate.c], [8500 * R, 8500 * R, '2027-02-10']);
const paidSoon = pay(cA, 'a', '2027-03-10', '2027-02-25', 1500 * R);
is('والمبكر على شهر استحقاقه', [left(cA, [paidSoon], '2027-02'), left(cA, [paidSoon], '2027-03')], [8500 * R, 8500 * R]);
is('بند بلا مبلغ لا يُحسب صفرًا بصمت', (m => [m.left, m.lack])(M(bill(c25, 'n', { n: 1, d: 10 }), [], '2027-02')), [10000 * R, [{ b: 'n', a: true, d: false }]]);
is('بند بلا يوم: محجوز، وينقصه الموعد', (m => [m.left, m.lack, m.occ.length])(M(bill(c25, 'n', { n: 1, a: 500 * R }), [], '2027-02')), [9500 * R, [{ b: 'n', a: false, d: true }], 1]);
is('إيقاف مؤقت ثم عودة', ['2027-02', '2027-03', '2027-04'].map(k => M(bill(bill(cA, 'a', { n: 1, a: 1500 * R, d: 10, p: 1 }, '2027-03'), 'a', { n: 1, a: 1500 * R, d: 10 }, '2027-04'), [], k).pend), [1500 * R, 0, 1500 * R]);
is('التخطي يرفع الحجز', left(cA, [pay(cA, 'a', '2027-02-10', '2027-02-10', 0, 'bill', { sk: 1 })], '2027-02'), 10000 * R);
const moved = bill(cA, 'a', { n: 1, a: 1500 * R, d: 12 });
is('تغيير يوم الاستحقاق بعد الدفع لا يعيده غير مدفوع', [left(moved, [pay(cA, 'a', '2027-02-10', '2027-02-10', 1500 * R)], '2027-02'), M(moved, [pay(cA, 'a', '2027-02-10', '2027-02-10', 1500 * R)], '2027-02').pend], [8500 * R, 0]);

/* ---------- تعديل بند دون مساس بالماضي ---------- */
const up = bill(cA, 'a', { n: 1, a: 1800 * R, d: 10 }, '2027-05');
is('زيادة من مايو', ['2027-04', '2027-05', '2027-06'].map(k => left(up, [], k)), [8500 * R, 8200 * R, 8200 * R]);
is('حذف من مايو يبقي ما قبله', ['2027-04', '2027-05'].map(k => left(B.endBill(up, 'a', idx('2027-05'), false), [], k)), [8500 * R, 10000 * R]);
is('بند أُضيف هذا الشهر وحُذف يزول', B.endBill(cA, 'a', idx('2027-02'), false).bills.a, { x: 1 });
is('ميزانية هذا الشهر وما بعده', ['2027-03', '2027-04', '2027-05'].map(k => M(B.setBudget(c25, idx('2027-04'), 12000 * R), [], k).budget), [10000 * R, 12000 * R, 12000 * R]);
is('ميزانية هذا الشهر وحده', ['2027-03', '2027-04', '2027-05'].map(k => M(B.setBudget(c25, idx('2027-04'), 7000 * R, true), [], k).budget), [10000 * R, 7000 * R, 10000 * R]);
const lim = B.setLimit(B.setLimit(c25, 'groc', idx('2027-02'), 900 * R), 'groc', idx('2027-04'), 1100 * R);
is('حد الفئة لا يغيّر الماضي', ['2027-01', '2027-03', '2027-04'].map(k => B.limit(lim, 'groc', idx(k))), [0, 900 * R, 1100 * R]);

/* ---------- السنوي وحجزه ---------- */
const yr = (a, at, k = '2027-02', rv = 1, n = 12) => bill(c25, 'y', { n, a, at, rv }, k, 'sub');
const cY = yr(1200 * R, '2028-01-15');                            // من فبراير 2027 إلى يناير 2028: 12 شهرًا
is('يُقسم على الشهور الباقية', ['2027-02', '2027-07', '2028-01'].map(k => M(cY, [], k).share), [100 * R, 100 * R, 100 * R]);
is('والهللات لا تضيع في القسمة', B.run(yr(100001, '2028-01-15'), [], idx('2028-01')).reduce((s, m) => s + m.share, 0), 100001);
const yp = (c, o, d, a, x) => pay(c, 'y', o, d, a, 'sub', x);
is('الدفع في موعده بالمبلغ نفسه: قسط الشهر وحده', left(cY, [yp(cY, '2028-01-15', '2028-01-15', 1200 * R)], '2028-01'), 9900 * R);
is('وبزيادة 50: الزائد وحده من الشهر', left(cY, [yp(cY, '2028-01-15', '2028-01-15', 1250 * R)], '2028-01'), 9850 * R);
is('وبأقل من المحجوز: الفائض يعود', left(cY, [yp(cY, '2028-01-15', '2028-01-15', 1000 * R)], '2028-01'), 10100 * R);
const ye = yp(cY, '2028-01-15', '2027-07-10', 1200 * R);          // المحجوز قبل يوليو 500
is('دفعه مبكرًا: من المحجوز أولًا والباقي من الشهر', (m => [m.used, m.own, m.share, m.left])(M(cY, [ye], '2027-07')), [500 * R, 700 * R, 0, 9300 * R]);
is('وقبله لا يتغير شيء، وبعده يبدأ قسط الدورة التالية', [left(cY, [ye], '2027-06'), M(cY, [ye], '2027-08').share, iso(M(cY, [ye], '2027-08').funds[0].due)], [9900 * R, Math.floor(1200 * R / 18), '2029-01-15']);
const yl = yp(cY, '2028-01-15', '2028-03-10', 1300 * R);
is('دفعه متأخرًا: يبقى محجوزًا، ثم الزائد من شهر الدفع', [M(cY, [], '2028-02').share, left(cY, [yl], '2028-02'), left(cY, [yl], '2028-03'), M(cY, [yl], '2028-04').share], [0, 10000 * R, 9900 * R, Math.floor(1200 * R / 10)]);
is('التجديد بموعد جديد يكتبه صاحبه', iso(M(cY, [yp(cY, '2028-01-15', '2028-01-10', 1200 * R, { nx: '2031-01-09' })], '2028-02').funds[0].due), '2031-01-09');
const yOff = yr(1200 * R, '2027-05-10', '2027-02', 0);
is('بلا حجز: يُخصم كله في شهر موعده', ['2027-04', '2027-05', '2027-06'].map(k => left(yOff, [], k)), [10000 * R, 8800 * R, 10000 * R]);
is('وبلا حجز متأخرًا: لا يُخصم مرتين', ['2027-05', '2027-06'].map(k => left(yOff, [yp(yOff, '2027-05-10', '2027-06-10', 1200 * R)], k)), [8800 * R, 10000 * R]);
is('وبلا حجز مبكرًا: في شهر دفعه', ['2027-04', '2027-05'].map(k => left(yOff, [yp(yOff, '2027-05-10', '2027-04-10', 1200 * R)], k)), [8800 * R, 10000 * R]);
is('تغيير المبلغ في الوسط يوزع الفرق على ما بقي', (c => [M(c, [], '2027-07').share, M(c, [], '2027-08').share, B.run(c, [], idx('2028-01')).reduce((s, m) => s + m.share, 0)])(bill(cY, 'y', { n: 12, a: 1800 * R, at: '2028-01-15', rv: 1 }, '2027-08', 'sub')), [100 * R, 200 * R, 1800 * R]);
is('إلغاء الحجز يعيد ما جُمع', left(bill(cY, 'y', { n: 12, a: 1200 * R, at: '2028-01-15' }, '2027-05', 'sub'), [], '2027-05'), 10300 * R);
is('حذف البند يعيد ما جُمع', left(B.endBill(cY, 'y', idx('2027-05'), false), [], '2027-05'), 10300 * R);
is('كل ستة أشهر من 31 أغسطس: 28 فبراير ثم 31 أغسطس', (c => { const a = yp(c, '2027-08-31', '2027-08-31', 1), b = yp(c, '2028-02-29', '2028-02-29', 1); return [iso(M(c, [a], '2027-10').funds[0].due), iso(M(c, [a, b], '2028-04').funds[0].due)]; })(yr(600 * R, '2027-08-31', '2027-02', 1, 6)), ['2028-02-29', '2028-08-31']);
is('تعديل المبلغ بعد الدفع في الشهر نفسه لا يعيد فتح الدورة', (c => { const p = yp(c, '2028-01-15', '2027-07-10', 1200 * R), e = bill(c, 'y', { n: 12, a: 1300 * R, at: '2029-01-15', rv: 1 }, '2027-07', 'sub'), m = M(e, [p], '2027-07'); return [m.left, iso(m.funds[0].due)]; })(cY), [9300 * R, '2029-01-15']);
is('سنوي بلا موعد أو بلا مبلغ: ناقص ولا يُحسب', [{ n: 12, a: 500 }, { n: 12, at: '2027-12-01' }].map(v => (m => [m.left, m.lack[0].a, m.lack[0].d])(M(bill(c25, 'y', { ...v, rv: 1 }), [], '2027-02'))), [[10000 * R, false, true], [10000 * R, true, false]]);

/* ---------- الموسم ---------- */
const cS = bill(c25, 's', { n: 0, a: 3000 * R, at: '2027-04-10', rv: 1 }, '2027-02', 'season');
const s1 = rec('2027-04-05', 1000 * R, 'groc', { b: 's', o: '2027-04-10' }), s2 = rec('2027-05-02', 500 * R, 'gift', { b: 's', o: '2027-04-10' }), sEnd = rec('2027-05-03', 0, 'season', { b: 's', o: '2027-04-10', sk: 1 });
is('موسم في ثلاثة أشهر', ['2027-02', '2027-03', '2027-04', '2027-05'].map(k => M(cS, [], k).share), [1000 * R, 1000 * R, 1000 * R, 0]);
is('مصروفاته من حجزه وفي فئاتها، وما بقي يعود عند انتهائه', [left(cS, [s1, s2, sEnd], '2027-04'), left(cS, [s1, s2, sEnd], '2027-05'), M(cS, [s1, s2, sEnd], '2027-06').share], [9000 * R, 11500 * R, 0]);
is('وتجاوزه يُخصم الزائد وحده', left(cS, [rec('2027-04-05', 3200 * R, 'trip', { b: 's', o: '2027-04-10' })], '2027-04'), 8800 * R);
is('وموعده للسنة القادمة يفتحه من جديد', (m => [m.share, iso(m.funds[0].due)])(M(bill(cS, 's', { n: 0, a: 1000 * R, at: '2028-03-15', rv: 1 }, '2027-06', 'season'), [s1, s2, sEnd], '2027-06')), [100 * R, '2028-03-15']);

/* ---------- الترحيل ---------- */
const cR = B.setRoll(c25, idx('2027-03'), 1), spend = [rec('2027-02-01', 9000 * R), rec('2027-03-01', 9500 * R)];
is('يُرحّل الباقي من شهر الاختيار', ['2027-02', '2027-03', '2027-04'].map(k => left(cR, spend, k)), [1000 * R, 1500 * R, 11500 * R]);
is('والزيادة تُرحّل بالناقص', left(cR, [rec('2027-02-01', 10200 * R)], '2027-03'), 9800 * R);
is('وبلا ترحيل يبدأ كل شهر من ميزانيته', left(B.setRoll(c25, idx('2027-03'), 0), spend, '2027-03'), 500 * R);
is('إيقافه من أبريل لا يمس مارس', ['2027-03', '2027-04'].map(k => M(B.setRoll(cR, idx('2027-04'), 0), spend, k).carry), [1000 * R, 0]);

/* ---------- في اليوم، والقادم ---------- */
const m2 = M(c25, [rec('2027-02-14', 9000 * R)], '2027-02');
is('تصرف في اليوم: الباقي على الأيام مع اليوم', [B.daily(m2, D('2027-02-15')), B.daily(m2, D('2027-02-24'))], [{ days: 10, a: 100 * R }, { days: 1, a: 1000 * R }]);
is('ولا يكون سالبًا', B.daily(M(c25, [rec('2027-02-16', 10001 * R)], '2027-02'), D('2027-02-17')).a, 0);
const cU = bill(bill(cA, 'z', { n: 1, a: 100, d: 25 }), 'y', { n: 12, a: 500, at: '2027-03-01', rv: 1 }, '2027-02', 'sub');
is('القادم بترتيب الموعد والمتأخر أوله', B.upcoming(cU, [], D('2027-02-20'), D('2027-03-20')).map(x => [x.b, iso(x.o), x.days]), [['z', '2027-01-25', -26], ['a', '2027-02-10', -10], ['z', '2027-02-25', 5], ['y', '2027-03-01', 9], ['a', '2027-03-10', 18]]);
is('والمدفوع يخرج منه', B.upcoming(cU, [pay(cU, 'a', '2027-02-10', '2027-02-20', 1)], D('2027-02-20'), D('2027-02-24')).map(x => x.b), ['z']);

/* ---------- السيارات والصيانة ---------- */
const cC = B.copy(c25); cC.cars = { k1: { n: 'سيارة أ', i: 1 }, k2: { n: 'سيارة ب', i: 2 } };
const cr = [rec('2027-02-03', 80 * R, 'fuel', { car: 'k1' }), rec('2027-02-04', 300 * R, 'svc', { car: 'k1', od: 50000, no: 60000, nd: '2027-08-01' }), rec('2027-03-03', 70 * R, 'fuel', { car: 'k2' }), rec('2027-03-04', 90 * R, 'fuel', { car: 'k1', od: 58000 })];
is('مجموع كل سيارة في السنة', B.year(B.run(cC, cr, idx('2027-12')), 2027, idx('2027-12')).cars, { k1: 470 * R, k2: 70 * R });
is('الصيانة القادمة بالتاريخ وبالعداد', B.service(cC, cr, D('2027-07-25')).map(s => [s.days, s.km, s.od]), [[7, 2000, 58000], [null, null, 0]]);

/* ---------- المجاميع، وموازنة المال كله ببيانات عشوائية ---------- */
let rnd = 7; const rand = (n) => (rnd = (rnd * 48271) % 2147483647) % n;
let sumsOk = true, keepOk = true;
for (let t = 0; t < 60; t++) {
    let c = B.setPay(B.blank(), 1 + rand(31), D('2027-02-10')); c.bud = { '2027-01': (5000 + rand(9000)) * R }; c.cars = { k1: { n: 'أ' }, k2: { n: 'ب' } };
    for (let i = 0; i < 12; i++) c = bill(c, 'b' + i, [{ n: 1, a: 1 + rand(90000), d: 1 + rand(31) }, { n: 1 + rand(13) || 2, a: 1 + rand(500000), at: iso(D('2027-02-15') + rand(400)), rv: rand(2), d: 3 }, { n: 0, a: 1 + rand(300000), at: iso(D('2027-03-15') + rand(200)), rv: 1 }][i % 3], key(idx('2027-01') + rand(4)), ['bill', 'sub', 'season'][i % 3]);
    if (rand(2)) c = B.setStart(c, idx('2027-06'), B.start(c, idx('2027-06')) + rand(9) - 4) || c;
    if (rand(2)) c = bill(c, 'b1', { n: 12, a: 1 + rand(400000), at: iso(D('2027-09-15') + rand(200)), rv: rand(2) }, '2027-06', 'sub'); if (rand(2)) c = B.endBill(c, 'b4', idx('2027-08'), true);
    const recs = Array.from({ length: 200 }, () => rec(iso(D('2027-01-20') + rand(600)), 1 + rand(40000), [...B.CATS, ...B.CAR][rand(19)][0], rand(3) ? {} : { car: rand(2) ? 'k1' : 'k2' }));
    for (let day = D('2027-02-01'); day < D('2028-09-01'); day += 9) for (const u of B.upcoming(c, recs, day, day + 20)) if (rand(3) === 0 && !recs.some(r => r.b === u.b && r.o === iso(u.o) && (u.v.n || r.sk))) { const o = iso(u.o), d = iso(day), ch = B.charge(c, u.v, o, d), sk = rand(8) === 0; recs.push(rec(d, sk ? 0 : 1 + rand(60000), 'misc', { b: u.b, o, ...(ch ? { c: ch } : {}), ...(sk ? { sk: 1 } : {}) })); }
    const end = Math.max(...recs.map(r => B.monthOf(c, D(B.at(r))))), ms = B.run(c, recs, end);
    for (const m of ms) if (B.total(B.sums(m.list, r => r.k)) !== m.spent) sumsOk = false;
    const ys = [...new Set(ms.map(m => m.key.slice(0, 4)))].map(y => B.year(ms, y, end)); if (ys.reduce((s, y) => s + y.spent, 0) !== recs.reduce((s, r) => s + r.a, 0) || ys.some(y => B.total(y.cats) !== y.spent || y.list.reduce((s, m) => s + m.spent, 0) !== y.spent)) sumsOk = false;
    // الميزانيات كلها = ما بقي + ما صُرف + ما ينتظر الدفع + ما في الحجوزات
    const S = (k) => ms.reduce((s, m) => s + m[k], 0), last = ms[ms.length - 1];
    const acc = last.funds.reduce((s, f) => s + f.acc, 0), shares = S('share') - S('used'), heldBack = S('back') - (shares - acc);
    const freed = ms.reduce((s, m) => s + m.funds.reduce((q, f) => q + f.pend, 0), 0) - last.funds.reduce((s, f) => s + f.held, 0);   // ما خُصم لبند متباعد ثم زال سببه
    if (S('left') !== S('budget') - S('spent') - S('pend') + heldBack - acc || heldBack !== freed || ms.some(m => m.left !== m.budget + m.carry + m.back - m.pend - m.share - m.own || m.used < 0 || m.own < 0 || m.share < 0 || m.back < 0 || !Number.isInteger(m.left)) || acc < 0) keepOk = false;
}
is('مجموع الفئات مصروف الشهر، ومجموع الشهور السنة (60 حالة عشوائية)', sumsOk, true);
is('لا هللة تضيع ولا تُخصم مرتين (60 حالة عشوائية)', keepOk, true);

/* ---------- جهازان يتزامنان: بدمج site-sync.js نفسه ---------- */
const src = fs.readFileSync(path.join(__dirname, '..', 'site-sync.js'), 'utf8'), part = src.slice(src.indexOf('const isObj'), src.indexOf('// ---------- مؤشر الحالة')).replace(/export const/g, 'const');
const merge3 = new Function(part + 'return merge3;')();
const Y = (o) => B.cleanYear({ e: o }), sync = (base_, a, b) => { const cloud = B.cleanYear(merge3(base_, B.copy(a), B.copy(b), true)); return [cloud, B.cleanYear(merge3(b, B.copy(b), B.copy(cloud), false))]; };
const r0 = { a: 100, d: '2027-02-01', k: 'groc' }, r1 = { a: 200, d: '2027-02-01', k: 'groc' };
is('مصروفان من جهازين بلا اتصال يبقيان، ولو تماثلا', sync(Y({}), Y({ p1: r0 }), Y({ q1: r0 })).map(x => Object.keys(x.e).sort()), [['p1', 'q1'], ['p1', 'q1']]);
is('المحذوف لا يعود من جهاز قديم له نسخة سابقة', B.live({ 2027: sync(Y({ p1: r0 }), Y({ p1: r0 }), Y({ p1: { x: 1 } }))[0] }), []);
is('ولا من جهاز نسي آخر اتفاق', B.live({ 2027: sync(undefined, Y({ p1: r0 }), Y({ p1: { x: 1 } }))[0] }), []);
is('ولا إن عُدّل في الآخر بعد حذفه', B.live({ 2027: sync(Y({ p1: r0 }), Y({ p1: r1 }), Y({ p1: { x: 1 } }))[0] }), []);
is('تعديلان لحقلين مختلفين يجتمعان', sync(Y({ p1: r0 }), Y({ p1: { ...r0, a: 150 } }), Y({ p1: { ...r0, n: 'خبز' } }))[0].e.p1, { a: 150, d: '2027-02-01', k: 'groc', n: 'خبز' });
const cfg = (a, b, x) => B.clean(merge3(x, B.copy(a), B.copy(b), true));
is('بند من جهاز وسيارة من آخر', (c => [Object.keys(c.bills), Object.keys(c.cars)])(cfg(cA, cC, c25)), [['a'], ['k1', 'k2']]);
is('الدمج مستقر: إعادته لا تغيّر شيئًا', (x => B.eq(x, cfg(x, x, x)))(cfg(cA, cC, c25)), true);

/* ---------- التصدير والاستيراد ---------- */
const state = (c, recs) => { const years = {}; recs.forEach(({ id, ...r }) => { const y = B.at(r).slice(0, 4); (years[y] = years[y] || { e: {} }).e[id] = r; c.ys[y] = 1; }); return { conf: B.clean(c), years: Object.fromEntries(Object.entries(years).map(([y, d]) => [y, B.cleanYear(d)])) }; };
const full = state(bill(cC, 'a', { n: 1, a: 1500 * R, d: 10 }), [...cr, rec('2026-12-30', 55, 'food', { n: 'قهوة، "حلوى"' }), rec('2028-01-02', 66, 'food', { n: '=1+1' })]);
const file = B.unpack(B.pack(full, '2027-01-01T00:00:00Z')), empty = { conf: B.blank(), years: {} };
is('التصدير ثم الاستيراد في صفحة فارغة يعيد كل شيء', [B.eq(B.join(empty, file).state, full), file.bad], [true, 0]);
is('والاستيراد مرة أخرى لا يضيف شيئًا', (j => [B.eq(j.state, full), j.n.exp, j.n.same])(B.join(full, file)), [true, 0, 9]);
const del = B.copy(full), gid = Object.keys(del.years['2027'].e)[0]; del.years['2027'].e[gid] = { x: 1 };
is('المحذوف بعد النسخة لا يعود إلا بطلب', [false, true].map(v => (j => [j.n.exp, j.n.gone, !!j.state.years['2027'].e[gid].x])(B.join(del, file, v))), [[0, 1, true], [1, 1, false]]);
is('ملف غيرنا أو تالف', ['{}', 'x', '[]', '{"app":"hejaili-fasting","conf":{},"years":{}}'].map(B.unpack), [null, null, null, null]);
const sheet = B.csv(full.conf, B.live(full.years)).split('\r\n');
is('CSV: علامة UTF-8 وأعمدة عربية ومبلغ بالهللات', [sheet[0].charCodeAt(0), sheet[0].slice(1, 8), sheet[1], sheet.length], [0xfeff, 'التاريخ', '2026-12-30,2027-01,المطاعم,,,0.55,"قهوة، ""حلوى""",,,,,', 8]);
is('ولا تُنفذ ملاحظة تبدأ بعلامة يساوي', sheet[6].includes("'=1+1"), true);

/* ---------- البيانات التالفة ---------- */
const junk = { pay: { '2027-13': { d: 5 }, '2027-02': { d: 40 } }, bud: { '2027-02': -5, '2027-03': 1.5, '2027-04': 700 }, ov: { '2027-02': '2027-02-31' }, bills: { a: null, b: { g: 'zz' }, c: { g: 'sub', n: '  س  ', v: { '2027-02': { a: 'x', d: 99, n: 1 } } } }, cars: [1], cats: { groc: { n: '', h: 5 } }, roll: 7 };
is('إعداد تالف يُقرأ ما صلح منه', B.clean(junk), { ...B.blank(), bud: { '2027-04': 700 }, bills: { c: { g: 'sub', n: 'س', v: { '2027-02': { n: 1 } } } } });
is('مصاريف تالفة', Object.keys(B.cleanYear({ e: { a: r0, b: { a: 1.5, d: '2027-02-01', k: 'x' }, c: { a: 5, d: '2027-02-30', k: 'x' }, d: 7, '<b>': r0, e: { x: 1, a: 9 } } }).e), ['a', 'e']);
is('لا شيء يوقف الحساب', [null, 5, 'x', [], {}].map(x => B.run(B.clean(x), B.live({ 2027: B.cleanYear(x) }), idx('2027-02')).length), [1, 1, 1, 1, 1]);
is('التنظيف مرتين كمرة', [full.conf, B.clean(junk), cS].every(c => B.eq(B.clean(c), B.clean(B.clean(c)))), true);

/* ---------- نص الإعداد ---------- */
const TXT = `نص الإعداد
# ملاحظة
يوم الراتب: ٢٥
الميزانية: ٩٬٠٠٠
سيارة: سيارة أ
جوال: خط أ
جوال: خط ب | يوم 5 | مبلغ 115
كهرباء: كهرباء | تقدير 300
تأمين: سيارة أ | موعد 2027/9/5 | مبلغ 1,000 | بلا حجز
اشتراك: اشتراك أ | سنوي | موعد 2027-11-01
فئة: قرطاسية | حد 200
فئة: المقاضي | حد 1500
شيء غريب
ماء: ماء | يوم 45`;
const T1 = B.setup(B.blank(), TXT, D('2027-02-10')), T2 = B.setup(T1.conf, TXT, D('2027-02-12'));
is('يضيف كل شيء دفعة واحدة ويذكر ما لم يفهمه', [T1.add.length, T1.bad], [10 + 1, ['شيء غريب', 'ماء: ماء | يوم 45']]);
is('ولصقه مرة أخرى لا يكرر', [T2.add.length, B.eq(T2.conf, T1.conf)], [0, true]);
is('والحال بعده', (m => [m.budget, m.pend, m.lack.length, rng(T1.conf, m.key)[0]])(M(T1.conf, [], '2027-02')), [9000 * R, 41500, 4, '2027-01-25']);
is('ولا يعيد ما تغير اسمه', (c => { const id = Object.keys(c.bills).find(k => c.bills[k].n === 'خط أ'); c.bills[id].n = 'اسم جديد'; return B.setup(c, TXT, D('2027-02-12')).add.length; })(B.copy(T1.conf)), 0);

/* ---------- الفئات ---------- */
const hid = B.copy(c25); hid.cats = { food: { h: 1 }, zz: { n: 'جديدة', i: 5 }, misc: { n: 'غير ذلك' } };
is('إخفاء وإضافة وتسمية وترتيب', [B.catList(hid).map(c => c.id).slice(0, 3), B.catName(hid, 'misc'), M(hid, [rec('2027-02-02', 70, 'food')], '2027-02').spent], [['zz', 'groc', 'veg'], 'غير ذلك', 70]);
is('الأكثر استعمالًا أولًا', B.usual([rec('2027-02-02', 1, 'fun'), rec('2027-02-03', 1, 'fun'), rec('2027-02-03', 1, 'gift')], B.catList(c25), D('2027-02-10')).slice(0, 3).map(c => c.id), ['fun', 'gift', 'groc']);

/* ---------- بيانات قديمة بلا أفراد ولا صناديق: الأرقام نفسها ---------- */
// البصمة أُخذت من budget-rules.js قبل إضافة الأفراد والصناديق، على 40 ميزانية عشوائية ثابتة. فإن تغيرت تغير رقم قديم
const OLD = ['groc', 'food', 'health', 'school', 'cloth', 'home', 'gift', 'alms', 'fun', 'trip', 'misc', 'fuel', 'fine', 'ins', 'reg', 'insp', 'svc', 'fix', 'wash'];
const print_ = () => {
    let s = 11, h = 0; const q = (n) => (s = (s * 48271) % 2147483647) % n, out = [];
    for (let t = 0; t < 40; t++) {
        let c = B.setPay(B.clean({}), 1 + q(31), D('2027-02-10')); c.bud = { '2027-01': (5000 + q(9000)) * R, '2027-08': (5000 + q(9000)) * R }; c.cars = { k1: { n: 'أ' }, k2: { n: 'ب' } }; if (q(2)) c = B.setRoll(c, idx('2027-02'), 1);
        for (let i = 0; i < 15; i++) { const g = ['bill', 'sub', 'season', 'ins', 'lic'][i % 5]; c = B.setBill(c, 'b' + i, { g, n: 'بند' + i, ...(g === 'ins' ? { car: 'k1' } : {}) }, [{ n: 1, a: 1 + q(90000), d: 1 + q(31) }, { n: 2 + q(12), a: 1 + q(500000), at: iso(D('2027-02-15') + q(400)), rv: q(2) }, { n: 0, a: 1 + q(300000), at: iso(D('2027-03-15') + q(200)), rv: 1 }, { n: 12, a: 1 + q(200000), at: iso(D('2027-03-15') + q(300)), rv: q(3) ? 1 : 0 }, { n: 60, a: 1 + q(60000), at: iso(D('2027-06-15') + q(300)), rv: 1 }][i % 5], idx('2027-01') + q(4)); }
        const recs = Array.from({ length: 150 }, (_, i) => ({ id: 'g' + String(i).padStart(4, '0'), a: 1 + q(40000), d: iso(D('2027-01-20') + q(600)), k: OLD[q(19)], ...(q(3) ? {} : { car: 'k' + (1 + q(2)) }) }));
        for (let day = D('2027-02-01'); day < D('2028-09-01'); day += 11) for (const u of B.upcoming(c, recs, day, day + 20)) if (q(3) === 0 && !recs.some(r => r.b === u.b && r.o === iso(u.o) && (u.v.n || r.sk))) { const o = iso(u.o), d = iso(day), ch = B.charge(c, u.v, o, d); recs.push({ id: 'h' + String(recs.length).padStart(4, '0'), d, a: 1 + q(60000), k: 'misc', b: u.b, o, ...(ch ? { c: ch } : {}) }); }
        B.run(c, recs, idx('2028-10')).forEach(m => out.push([m.key, m.budget, m.carry, m.total, m.spent, m.own, m.used, m.back, m.pend, m.share, m.hold, m.left, m.lack.length, m.funds.map(f => [f.b, f.due, f.share, f.acc, f.z])]));
    }
    for (const ch of JSON.stringify(out)) h = (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0; return [out.length, h];
};
is('بيانات قديمة بلا صناديق: الأرقام كما كانت قبل التحديث', print_(), [880, 265824105]);
is('والبيانات القديمة لا تُعد تالفة', [B.intact({ pay: {}, bud: { '2027-02': 5 }, ov: {}, roll: {}, cats: {}, cars: {}, bills: {}, ys: {} }, B.clean), B.intact({ e: { a: r0 } }, B.cleanYear), B.intact({ e: { a: { ...r0, zz: 1 } } }, B.cleanYear), B.intact(null, B.clean)], [true, true, false, false]);

/* ---------- الفئات المفصولة ---------- */
is('ما كان مدموجًا يبقى بمعرّفه، والجديد فئة وحده', ['food', 'cafe', 'health', 'pharm', 'gift', 'occ', 'groc', 'veg'].map(k => B.catName(B.blank(), k)), ['المطاعم', 'الكافيهات', 'الصحة', 'الصيدلية', 'الهدايا', 'المناسبات', 'المقاضي', 'محل الخضار']);
const ren = B.copy(c25); ren.cats = { food: { n: 'اسم كتبه صاحبها', lim: { '2027-02': 500 } }, u1: { n: 'صيدلية', i: 900 } };
is('ومن غيّر اسمًا أو أضاف مثلها بيده يبقى ما كتبه ولا يتكرر', [B.catName(ren, 'food'), B.limit(ren, 'food', idx('2027-05')), B.catList(ren).filter(c => /صيدلية/.test(c.n)).map(c => c.id)], ['اسم كتبه صاحبها', 500, ['u1']]);
const ord = B.copy(c25); ord.cats = { health: { i: 10 }, groc: { i: 20 }, food: { i: 30 } };
is('والترتيب الذي اختاره لا يتزحزح', B.catList(ord).map(c => c.id).filter(k => !['veg', 'cafe', 'pharm', 'occ'].includes(k)).slice(0, 4), ['health', 'groc', 'food', 'school']);

/* ---------- المستحق والتعويض ---------- */
const cP = B.copy(c25); cP.ppl = { p1: { n: 'فرد ١', i: 1 }, p2: { n: 'فرد ٢', i: 2 } };
const st = (recs, c = cP) => state(B.copy(c), recs), due = (s, p = 'p1') => B.dues(B.live(s.years), B.settles(s.years))[p], L = (s, k = '2027-02') => left(s.conf, B.live(s.years), k);
const e1 = rec('2027-02-03', 100 * R, 'groc', { w: 'p1', y: 1 }), e2 = rec('2027-02-05', 50 * R, 'pharm', { w: 'p1', y: 1 }), e3 = rec('2027-02-06', 30 * R, 'groc', { w: 'p1' }), e4 = rec('2027-02-06', 70 * R, 'food', { w: 'p2', y: 1 }), e5 = rec('2027-02-06', 10 * R, 'food');
const s0 = st([e1, e2, e3, e4, e5]);
is('المستحق: ما دفعه كل فرد من ماله وحده', [due(s0).total, due(s0, 'p2').total, due(s0).rows.length], [150 * R, 70 * R, 2]);
is('ويُخصم من ميزانية الشهر يوم شرائه وفي فئته', [L(s0), B.sums(M(s0.conf, B.live(s0.years), '2027-02').list, r => r.k).groc], [9740 * R, 130 * R]);
const sAll = B.settle(s0, 'p1', [e1.id, e2.id], '2027-02-10'), sOne = B.settle(s0, 'p1', [e2.id], '2027-02-10');
is('التعويض كله، ولا يُخصم مرتين', [due(sAll).total, L(sAll), M(sAll.conf, B.live(sAll.years), '2027-02').spent], [0, 9740 * R, 260 * R]);
is('والتعويض بعضه', [due(sOne).total, due(sOne).rows.map(q => q.rest), due(sOne, 'p2').total], [100 * R, [100 * R, 0], 70 * R]);
const undoSet = B.copy(sAll); Object.keys(undoSet.years['2027'].s).forEach(k => { undoSet.years['2027'].s[k] = { x: 1 }; });
is('والتراجع عنه، ثم تعويضه من جديد', [due(undoSet).total, due(B.settle(undoSet, 'p1', [e1.id, e2.id], '2027-02-11')).total], [150 * R, 0]);
const amend = (s, id, x) => { const q = B.copy(s); q.years['2027'].e[id] = x === null ? { x: 1 } : { ...q.years['2027'].e[id], ...x }; return q; };
is('تعديل المعوَّض: يبقى الفرق له أو عليه', [150, 80].map(a => due(amend(sAll, e1.id, { a: a * R })).total), [50 * R, -20 * R]);
is('وحذفه: ما دُفع له يُحسب من القادم', (s => [due(s).total, L(s), due(B.settle(s, 'p1', [e1.id], '2027-02-12')).total])(amend(sAll, e1.id, null)), [-100 * R, 9840 * R, 0]);
is('ومستحق شهر سابق يبقى ظاهرًا', [due(st([e1, rec('2028-01-03', 5 * R, 'misc', { w: 'p1', y: 1 })])).rows.map(q => [q.r.d, q.rest]), L(B.settle(st([e1]), 'p1', [e1.id], '2027-09-01'), '2027-10')], [[['2027-02-03', 100 * R], ['2028-01-03', 5 * R]], 10000 * R]);
is('والسجل القديم بلا شخص لصاحب الميزانية، بلا مستحق', [B.dues([e5], []), B.cleanYear({ e: { a: r0 } }).e.a, B.year(B.run(cP, [e1, e5], idx('2027-02')), 2027, idx('2027-02')).ppl], [{}, r0, { p1: 100 * R, '': 10 * R }]);
is('ولا يُحفظ «من ماله» بلا صاحب', B.cleanYear({ e: { a: { ...r0, y: 1, r: 1 }, b: { ...r0, w: 'p1', y: 1, r: 1, s: 'sv-trip' } } }).e, { a: r0, b: { ...r0, w: 'p1', y: 1, r: 1, s: 'sv-trip' } });

/* ---------- ثلاثة أجهزة ---------- */
// كل جهاز: ما فيه، وآخر ما اتفق عليه مع السحابة. والسحابة تُكتب بـ wrap وتُقرأ بـ unwrap كما في الصفحة
const net = (first) => { let cloud = B.wrap(first); const dev = () => ({ base: B.copy(first), now: B.copy(first), sync() { const c = B.unwrap(cloud), m = merge3(this.base, this.now, c, true); cloud = B.wrap(m); this.now = B.cleanYear(m); this.base = B.unwrap(cloud); } }); return { dev, get cloud() { return B.unwrap(cloud); } }; };
const N = net(B.cleanYear({ e: { a1: { a: 100, d: '2027-02-03', k: 'groc', w: 'p1', y: 1 } } })), [dA, dB, dC] = [N.dev(), N.dev(), N.dev()], asState = (d) => ({ conf: cP, years: { 2027: d.now } });
dB.now.e.b1 = { a: 20, d: '2027-02-04', k: 'veg', w: 'p1', y: 1 }; dC.now.e.c1 = { a: 30, d: '2027-02-04', k: 'veg', w: 'p2', y: 1 }; dA.now = B.settle(asState(dA), 'p1', ['a1'], '2027-02-05').years['2027']; dB.now.e.a1.a = 130;
[dA, dB, dC, dA, dB].forEach(d => d.sync());
is('ثلاثة أجهزة سجلت بلا اتصال: يبقى كل شيء فيها كلها', [dA, dB, dC].map(d => Object.keys(d.now.e).sort().join()), Array(3).fill('a1,b1,c1'));
is('وتعويض في جهاز مع تعديل في آخر: لا يضيع التعويض ولا التعديل', [dA, dB, dC].map(d => [d.now.e.a1.a, due(asState(d)).total]), Array(3).fill([130, 50]));
const two = [dB, dC].map(d => { d.now = B.settle(asState(d), 'p1', ['a1', 'b1'], '2027-02-06').years['2027']; return d; }); [...two, dA, dB].forEach(d => d.sync());
is('وجهازان عوّضا عن الشيء نفسه: تعويض واحد', [dA, dB, dC].map(d => due(asState(d)).total), [0, 0, 0]);
const oldDecode = (f) => typeof f.data === 'string' ? JSON.parse(f.data) : null;
is('نسخة قديمة من الصفحة لا تقرأ الشكل الجديد، فلا تكتب فوقه', [oldDecode(B.wrap(dA.now)), B.eq(B.unwrap({ data: JSON.stringify(dA.now) }), dA.now), B.unwrap({ fmt: B.FORMAT + 1, body: '{}' })], [null, true, null]);

/* ---------- الصناديق ---------- */
const F = (c, recs, k, mv = []) => B.run(c, recs, idx(k), mv).find(m => m.key === k), sv = (c, recs, k, f, mv) => F(c, recs, k, mv).sv[f]?.bal || 0, fset = (c, f, k, a, z) => B.setFund(c, f, idx(k), a * R, z);
const mvr = (d, a, f, g) => ({ id: 'v' + String(++seq).padStart(6, '0'), a: a * R, d, ...(f ? { f } : {}), ...(g ? { g } : {}) });
const cT = fset(c25, 'sv-trip', '2027-03', 500);
is('ستة صناديق للبداية بلا مبالغ', [B.fundList(c25).map(f => f.n), F(c25, [], '2027-02').net], [['السفر', 'التعليم', 'الهدايا', 'السيارات', 'الصحة', 'الطوارئ'], 0]);
is('يبدأ من شهر إنشائه لا قبله، ويُقتطع من أول الشهر', ['2027-02', '2027-03'].map(k => [left(cT, [], k), sv(cT, [], k, 'sv-trip')]), [[10000 * R, 0], [9500 * R, 500 * R]]);
is('ويتراكم سنتين', [sv(cT, [], '2028-02', 'sv-trip'), sv(cT, [], '2029-02', 'sv-trip')], [6000 * R, 12000 * R]);
const cT2 = fset(cT, 'sv-trip', '2027-06', 800);
is('تغيير المبلغ من شهره وما بعده', ['2027-05', '2027-06', '2027-07'].map(k => [F(cT2, [], k).sav, sv(cT2, [], k, 'sv-trip')]), [[500 * R, 1500 * R], [800 * R, 2300 * R], [800 * R, 3100 * R]]);
is('وتخطي شهر أو تغييره وحده', [0, 200 * R, null].map(a => (c => ['2027-04', '2027-05'].map(k => F(c, [], k).sav))(B.setOne(B.setOne(cT, 'sv-trip', idx('2027-04'), 7), 'sv-trip', idx('2027-04'), a))), [[0, 500 * R], [200 * R, 500 * R], [500 * R, 500 * R]]);
is('وإيقافه يبقي رصيده', (c => ['2027-05', '2027-06'].map(k => [F(c, [], k).sav, sv(c, [], k, 'sv-trip')]))(fset(cT, 'sv-trip', '2027-05', 0, 1)), [[0, 1000 * R], [0, 1000 * R]]);
const cOp = B.copy(cT); cOp.sav['sv-trip'].op = { a: 2000 * R, m: '2027-03' };
is('والرصيد الافتتاحي لا يُخصم من الشهر', [left(cOp, [], '2027-03'), sv(cOp, [], '2027-03', 'sv-trip')], [9500 * R, 2500 * R]);
const t1 = rec('2027-03-10', 300 * R, 'trip', { s: 'sv-trip' });
is('الصرف من الصندوق: ينقص رصيده ولا يمس المتبقي، ويدخل في فئته', (m => [m.left, m.sv['sv-trip'].bal, m.own, m.spent, B.sums(m.list, r => r.k).trip])(F(cT, [t1], '2027-03')), [9500 * R, 200 * R, 0, 300 * R, 300 * R]);
const t2 = rec('2027-03-12', 700 * R, 'trip', { s: 'sv-trip' });
is('وما زاد على رصيده يُخصم من الشهر', (m => [m.left, m.sv['sv-trip'].bal, m.via[t2.id].a, m.own])(F(cT, [t1, t2], '2027-03')), [9000 * R, 0, 200 * R, 500 * R]);
const cTG = fset(cT, 'sv-gift', '2027-03', 100), mvs = [mvr('2027-03-05', 200, 'sv-trip', 'sv-gift'), mvr('2027-03-06', 50, 'sv-gift', ''), mvr('2027-03-07', 1000, '', 'sv-trip')];
is('النقل لا يمس الشهر، والإعادة تزيده، والإيداع ينقصه', [1, 2, 3].map(n => (m => [m.left, m.sv['sv-trip'].bal, m.sv['sv-gift'].bal])(F(cTG, [], '2027-03', mvs.slice(0, n)))), [[9400 * R, 300 * R, 300 * R], [9450 * R, 300 * R, 250 * R], [8450 * R, 1300 * R, 250 * R]]);
is('ولا يخرج من صندوق أكثر مما فيه', (m => [m.left, m.ret, m.sv['sv-trip'].bal])(F(cT, [], '2027-03', [mvr('2027-03-06', 9000, 'sv-trip', '')])), [10000 * R, 500 * R, 0]);
is('وكم يلزم لبلوغ الهدف', [[5000, '2027-12-20', 500, '2027-03'], [5000, '2027-03-20', 500, '2027-03'], [400, undefined, 500, '2027-03']].map(([a, d, b, k]) => B.goalNeed(cT, { id: 'sv-trip', go: { a: a * R, d } }, b * R, idx(k))), [{ rest: 4500 * R, n: 9, a: 500 * R, late: false }, { rest: 4500 * R, n: 0, a: 0, late: true }, { rest: 0 }]);
is('والسنة: ما ادُّخر وما صُرف من كل صندوق', B.year(B.run(cT, [t1], idx('2027-12')), 2027, idx('2027-12')).funds['sv-trip'], { saved: 5000 * R, spent: 300 * R, moved: 0, bal0: 0, bal: 4700 * R });
const eT = rec('2027-03-08', 120 * R, 'pharm', { w: 'p1', y: 1, s: 'sv-health' }), cH = fset(cP, 'sv-health', '2027-03', 400), sH = st([eT], cH), sH2 = B.settle(sH, 'p1', [eT.id], '2027-04-02');
is('مصروف فرد من صندوق: يبقى مستحقًا حتى يُعوَّض، ولا يُخصم من الشهر', [sH, sH2].map(s => [due(s).total, L(s, '2027-03'), L(s, '2027-04'), sv(s.conf, B.live(s.years), '2027-04', 'sv-health')]), [[120 * R, 9600 * R, 9600 * R, 680 * R], [0, 9600 * R, 9600 * R, 680 * R]]);
const cfgA = B.setFund(c25, 'sv-trip', idx('2027-03'), 500 * R), cfgB = B.copy(cfgA); cfgB.sav['sv-trip'].tk = { '2027-03': 1 }; const both = cfg(cfgA, cfgB, c25);
is('جهازان فتحا الشهر نفسه: اقتطاع واحد، والعلامة لا تغيّر شيئًا', [F(both, [], '2027-03').sav, left(both, [], '2027-03'), both.sav['sv-trip'].tk], [500 * R, 9500 * R, { '2027-03': 1 }]);
is('وحركتان من جهازين تبقيان', (y => Object.keys(y.m).sort())(sync(Y({}), B.cleanYear({ e: {}, m: { m1: { a: 5, d: '2027-03-01', g: 'sv-trip' } } }), B.cleanYear({ e: {}, m: { m2: { a: 5, d: '2027-03-01', g: 'sv-trip' } } }))[0]), ['m1', 'm2']);

/* ---------- بند سنوي من صندوق ---------- */
const link = (c, k, x) => bill(c, 'y', { n: 12, a: 1200 * R, at: '2028-01-15', ...x }, k, 'sub'), cY2 = fset(cY, 'sv-edu', '2027-05', 100);
const lk = (x) => link(cY2, '2027-05', { s: 'sv-edu', ...x });
is('ربطه بصندوق يلغي حجزه وينقل ما حُجز إليه', (m => [m.share, m.back, m.sv['sv-edu'].res, m.sv['sv-edu'].bal, m.left])(F(lk(), [], '2027-05')), [0, 0, 300 * R, 400 * R, 9900 * R]);
is('أو يعيده إلى الشهر كما يختار', (m => [m.back, m.sv['sv-edu'].bal, m.left])(F(lk({ mb: 1 }), [], '2027-05')), [300 * R, 100 * R, 10200 * R]);
const pL = rec('2028-01-15', 1200 * R, 'sub', { b: 'y', o: '2028-01-15' });
is('ودفعه منه بلا خصم مرتين', (m => [m.pend, m.share, m.own, m.left, m.sv['sv-edu'].bal])(F(lk(), [pL], '2028-01')), [0, 0, 0, 9900 * R, 0]);
is('ومجموع ما خُصم لأجله من أول حجز إلى دفعه هو مبلغه', B.run(lk(), [pL], idx('2028-01')).reduce((s, m) => s + m.share + m.sav + m.own, 0), 1200 * R);
is('وما قبل شهر الربط لا يتغير', ['2027-02', '2027-04'].map(k => left(lk(), [], k)), [9900 * R, 9900 * R]);
is('وغير المربوط يبقى حجزه كما هو', F(cY2, [], '2027-05').share, 100 * R);
const cS2 = B.setBill(fset(cS, 'sv-trip', '2027-03', 200), 's', {}, { n: 0, a: 3000 * R, at: '2027-04-10', s: 'sv-trip' }, idx('2027-03'));
is('وموسم من صندوق', (m => [m.share, m.sv['sv-trip'].bal, m.left])(F(cS2, [s1], '2027-04')), [0, 400 * R, 9800 * R]);

/* ---------- صندوق السيارات ---------- */
const cK = (() => { let c = B.copy(cC); c.ppl = cP.ppl; c = B.setBill(c, 'i1', { g: 'ins', n: 'تجديد التأمين', car: 'k1' }, { n: 12, a: 1200 * R, at: '2028-01-15', rv: 1 }, idx('2027-02')); return B.setBill(c, 'l1', { g: 'lic', n: 'سائق' }, { n: 60, a: 600 * R, at: '2028-01-20', rv: 1 }, idx('2027-02')); })();
const fuel1 = rec('2027-05-02', 200 * R, 'fuel', { car: 'k1' });
is('قبل تشغيله كل شيء على الشهر كما كان', [F(cK, [fuel1], '2027-05'), F(fset(cK, 'sv-car', '2027-05', 0), [fuel1], '2027-05')].map(m => [m.on, m.left, m.share, m.own]), Array(2).fill([false, 9650 * R, 150 * R, 200 * R]));
const cK2 = fset(cK, 'sv-car', '2027-05', 1000);
is('وبعد تشغيله: يُلغى الحجز وينتقل إليه بلا زيادة ولا نقص', (m => [m.on, m.share, m.sv['sv-car'].res, m.sv['sv-car'].bal, m.left])(F(cK2, [], '2027-05')), [true, 0, 450 * R, 1450 * R, 9000 * R]);
is('وما قبله لا يتغير', ['2027-02', '2027-03', '2027-04'].map(k => left(cK2, [], k)), ['2027-02', '2027-03', '2027-04'].map(k => left(cK, [], k)));
is('وكل فئة من فئات السيارة منه، ومعها الرخصة', [...B.CAR.map(x => x[0]), 'lic'].map(k => (m => [m.left, m.sv['sv-car'].bal])(F(cK2, [rec('2027-05-03', 90 * R, k, k === 'lic' ? {} : { car: 'k2' })], '2027-05'))), Array(9).fill([9000 * R, 1360 * R]));
is('وغيرها ليس منه', F(cK2, [rec('2027-05-03', 90 * R, 'groc')], '2027-05').left, 8910 * R);
is('ويمكن جعل مصروف بعينه من الشهر', (m => [m.left, m.sv['sv-car'].bal])(F(cK2, [{ ...fuel1, s: '-' }], '2027-05')), [8800 * R, 1450 * R]);
const big = [rec('2027-05-03', 1400 * R, 'fix', { car: 'k1' }), rec('2027-05-09', 100 * R, 'fuel', { car: 'k1' }), rec('2027-05-10', 30 * R, 'wash', { car: 'k2' })];
is('ونفاد الرصيد في وسط الشهر: الزائد وحده من الشهر', (m => [big.map(r => m.via[r.id].a), m.left, m.sv['sv-car'].bal])(F(cK2, big, '2027-05')), [[1400 * R, 50 * R, 0], 8920 * R, 0]);
is('وتجديد التأمين منه في موعده', (m => [m.pend, m.own, m.left])(F(cK2, [rec('2028-01-15', 1200 * R, 'ins', { b: 'i1', o: '2028-01-15', car: 'k1' })], '2028-01')), [0, 0, 9000 * R]);
const eK = rec('2027-05-04', 80 * R, 'wash', { car: 'k2', w: 'p1', y: 1 }), sK = st([eK], cK2), sK2 = B.settle(sK, 'p1', [eK.id], '2027-05-06');
is('ومصروف فرد للسيارة من ماله: من الصندوق، ويبقى له حتى يُعوَّض', [sK, sK2].map(s => [due(s).total, L(s, '2027-05'), sv(s.conf, B.live(s.years), '2027-05', 'sv-car')]), [[80 * R, 9000 * R, 1370 * R], [0, 9000 * R, 1370 * R]]);
is('وإيقافه يعيد الحجز الشهري', (m => [m.on, m.share > 0])(F(fset(cK2, 'sv-car', '2027-07', 0, 1), [], '2027-07')), [false, true]);
const cKo = B.copy(cK); cKo.sav = { 'sv-car': { op: { a: 100 * R, m: '2027-05' } } };
is('وبرصيد افتتاحي وحده: يعمل حتى ينفد ثم يعود كل شيء كما كان', ['2027-05', '2027-06'].map(k => F(cKo, [rec('2027-05-03', 700 * R, 'fix', { car: 'k1' })], k).on), [true, false]);
// احسب لي
const logK = [rec('2027-03-05', 300 * R, 'fuel', { car: 'k1' }), rec('2027-04-05', 200 * R, 'fuel', { car: 'k1' }), rec('2027-04-06', 90 * R, 'svc', { car: 'k1' }), rec('2027-04-07', 11 * R, 'fix', { car: 'k1' }), rec('2027-05-01', 999 * R, 'fuel', { car: 'k1' })];
const plan = B.carPlan(cK, B.run(cK, logK, idx('2027-05')), idx('2027-05'), { k2: { fuel: 150 * R, wash: 40 * R }, k1: { fuel: 1, wash: 60 * R } });
is('احسب لي: متوسط السجل، أو التقدير إن لم يوجد، ونصيب التجديد، والرخصة على مدتها', [plan.cars.map(c => [c.id, c.lines.map(l => [l.k, l.a / R, l.from]), c.total / R]), plan.lic.map(l => l.a / R), plan.use / R, plan.total / R],
    [[['k1', [['fuel', 250, 'log'], ['wash', 60, 'est'], ['svc', 51, 'log'], ['ins', 100, 'bill']], 461], ['k2', [['fuel', 150, 'est'], ['wash', 40, 'est'], ['svc', 0, 'none']], 190]], [10], 551, 661]);
is('والمجموع مجموع ما يُعرض', plan.total, plan.cars.reduce((s, c) => s + c.lines.reduce((q, l) => q + l.a, 0), 0) + plan.lic.reduce((s, l) => s + l.a, 0));
const sf = (a, use) => { const c = fset(cK, 'sv-car', '2027-11', a); return B.shortfall(c, B.run(c, [], idx('2027-11')), idx('2027-11'), 'sv-car', use * R); };   // حُجز قبله 9 × 150 = 1350
is('وينبه إن لم يبلغ تجديدًا قادمًا: كم ينقص وفي أي شهر', [sf(200, 0), sf(100, 0), sf(200, 150)].map(x => x && [key(x.i), x.short / R, x.bills]), [null, ['2028-01', 150, ['i1', 'l1']], ['2028-01', 300, ['i1', 'l1']]]);

/* ---------- الموازنة الكبرى بالصناديق والأفراد، ببيانات عشوائية ---------- */
let eqOk = true, allOk = true, posOk = true, dueOk = true;
for (let t = 0; t < 80; t++) {
    let c = B.setPay(B.blank(), 1 + rand(31), D('2027-02-10')); c.bud = { '2027-01': (4000 + rand(9000)) * R }; c.cars = { k1: { n: 'أ' }, k2: { n: 'ب' } }; c.ppl = cP.ppl; if (t % 2) c = B.setRoll(c, idx('2027-03'), 1);
    const ids = B.FUNDS.map(f => f[0]), g = ['bill', 'sub', 'season', 'ins', 'lic', 'reg'];
    for (let i = 0; i < 12; i++) { const w = g[i % 6], n = w === 'bill' ? 1 : w === 'season' ? 0 : w === 'lic' ? 60 : 1 + rand(13) || 2; c = B.setBill(c, 'b' + i, { g: w, n: 'ب' + i, ...(B.KINDS[w].car ? { car: 'k1' } : {}) }, { n, a: 1 + rand(300000), d: 1 + rand(31), at: iso(D('2027-02-15') + rand(400)), rv: rand(4) ? 1 : 0 }, idx('2027-01') + rand(4)); if (n !== 1 && rand(2)) c = B.setBill(c, 'b' + i, {}, { ...B.ver(c.bills['b' + i], idx('2027-08')), s: rand(4) ? ids[rand(6)] : '-', mb: rand(2) }, idx('2027-05') + rand(5)); }
    for (const f of ids) { if (rand(4)) c = B.setFund(c, f, idx('2027-03') + rand(5), rand(90000)); if (rand(2)) c = B.setFund(c, f, idx('2027-09') + rand(5), rand(90000), rand(5) === 0); if (rand(3) === 0) c = B.setOne(c, f, idx('2027-10'), rand(50000)); if (rand(3) === 0) (c.sav[f] = c.sav[f] || {}).op = { a: 1 + rand(200000), m: key(idx('2027-03') + rand(5)) }; }
    c = B.clean(c); const recs = Array.from({ length: 180 }, () => rec(iso(D('2027-01-20') + rand(600)), 1 + rand(40000), [...OLD, 'veg', 'cafe', 'pharm', 'occ'][rand(23)], { ...(rand(3) ? {} : { car: 'k' + (1 + rand(2)) }), ...(rand(3) ? {} : { w: 'p' + (1 + rand(2)), ...(rand(2) ? { y: 1 } : {}) }), ...(rand(5) ? {} : { s: rand(4) ? ids[rand(6)] : '-' }) }));
    const mv = Array.from({ length: 30 }, () => { const a = [ids[rand(6)], ids[rand(6)], ''], f = a[rand(3)], h = a[rand(3)]; return f === h ? null : { ...mvr(iso(D('2027-03-10') + rand(500)), 1 + rand(900), f, h) }; }).filter(Boolean);
    for (let day = D('2027-02-01'); day < D('2028-09-01'); day += 9) for (const u of B.upcoming(c, recs, day, day + 20, mv)) if (rand(3) === 0 && !recs.some(r => r.b === u.b && r.o === iso(u.o) && (u.v.n || r.sk))) { const o = iso(u.o), d = iso(day), ch = B.charge(c, u.v, o, d, u.fd), sk = rand(8) === 0; recs.push(rec(d, sk ? 0 : 1 + rand(60000), u.bill.g, { b: u.b, o, ...(ch ? { c: ch } : {}), ...(sk ? { sk: 1 } : {}), ...(!sk && rand(8) === 0 ? { s: '-' } : {}) })); }
    const end = idx('2028-12'), ms = B.run(c, recs, end, mv), S = (k) => ms.reduce((s, m) => s + m[k], 0), last = ms[ms.length - 1];
    if (ms.some(m => m.budget + m.carry !== m.own + (m.hold - m.back) + m.net + m.left)) eqOk = false;
    if (ms.some(m => m.own < 0 || m.used < 0 || m.cov < 0 || m.share < 0 || m.back < 0 || Object.values(m.sv).some(q => q.bal < 0 || !Number.isInteger(q.bal)) || Object.values(m.via).reduce((s, v) => s + v.a, 0) !== m.cov)) posOk = false;
    if (ms.some(m => Object.entries(m.sv).some(([f, q]) => q.bal !== q.bal0 + q.op + q.add + q.res + q.dep + q.in - q.ret - q.out - q.spent || q.bal - q.bal0 !== m.mv.filter(x => x.f === f).reduce((s, x) => s + x.a, 0)))) posOk = false;
    // كل مال دخل (ميزانيات وأرصدة افتتاحية) = ما بقي + ما صُرف + ما ينتظر الدفع + الحجوزات + أرصدة الصناديق
    const acc = last.funds.reduce((s, f) => s + f.acc, 0), bals = Object.values(last.sv).reduce((s, q) => s + q.bal, 0), ops = ms.reduce((s, m) => s + Object.values(m.sv).reduce((q, x) => q + x.op, 0), 0), freed = ms.reduce((s, m) => s + m.funds.reduce((q, f) => q + f.pend, 0), 0) - last.funds.reduce((s, f) => s + (f.held || 0), 0);
    if (S('left') - S('carry') !== S('budget') + ops - S('spent') - S('pend') - acc - bals + freed) allOk = false;
    let s = { conf: c, years: {} }; recs.forEach(({ id, ...r }) => { const y = B.at(r).slice(0, 4); (s.years[y] = s.years[y] || { e: {} }).e[id] = r; }); const was = JSON.stringify(ms.map(m => m.left));
    for (let i = 0; i < 4; i++) for (const p of ['p1', 'p2']) s = B.settle(s, p, (due(s, p)?.rows || []).filter(() => rand(2)).map(q => q.id), iso(D('2027-06-01') + i * 90)); ['p1', 'p2'].forEach(p => { const a = recs.filter(r => r.w === p && r.y).reduce((q, r) => q + r.a, 0), b = B.settles(s.years).filter(q => q.p === p).reduce((q, r) => q + r.a, 0); if ((due(s, p)?.total || 0) !== a - b) dueOk = false; });
    if (JSON.stringify(B.run(c, B.live(s.years), end, mv).map(m => m.left)) !== was) dueOk = false;
}
is('في كل شهر: الميزانية والمرحّل = المصروف منها + المحجوز + المقتطع للادخار + المتبقي (80 حالة عشوائية)', eqOk, true);
is('ولا هللة تضيع بين الشهر والحجز والصناديق', allOk, true);
is('ولا رصيد ينقص عن الصفر، ورصيد كل صندوق مجموع حركته', posOk, true);
is('والتعويض لا يغيّر المتبقي في أي شهر', dueOk, true);

/* ---------- النسخة الاحتياطية ---------- */
const st2 = B.settle(B.copy(sK), 'p1', [eK.id], '2027-05-06'); st2.conf.pin = '200000.' + 'ab'.repeat(16) + '.' + 'cd'.repeat(32); st2.conf = B.clean(st2.conf); st2.years['2027'].m = { mm: { a: 5, d: '2027-05-06', g: 'sv-trip' } };
const f2 = B.unpack(B.pack(st2, 'x')), back2 = B.join(empty, f2).state;
is('النسخة الجديدة تعيد الأفراد والصناديق والتعويض، ولا يخرج الرمز معها', [back2.conf.pin, B.eq({ ...back2.conf, pin: st2.conf.pin }, st2.conf), B.eq(back2.years, st2.years), f2.bad], [undefined, true, true, 0]);
const v1 = JSON.stringify({ app: 'hejaili-budget', v: 1, saved: 'x', conf: { pay: { '2000-01': { d: 25, l: 1 } }, bud: { '2027-02': 5 }, ov: {}, roll: {}, cats: { food: { n: 'اسم' } }, cars: {}, bills: {}, ys: { 2027: 1 } }, years: { 2027: { e: { a: r0 } } } });
is('والنسخة القديمة تُستورد كما كانت', (j => [j.state.years['2027'], j.state.conf.cats, j.state.conf.bud, B.unpack(v1).bad])(B.join(empty, B.unpack(v1))), [{ e: { a: r0 } }, { food: { n: 'اسم' } }, { '2027-02': 5 }, 0]);
is('وتصحيح يوم الراتب في البداية ينقل الصناديق معه', Object.keys(B.setPay(B.setFund(c25, 'sv-trip', idx('2027-02'), 5), 5, D('2027-02-10'), true).sav['sv-trip'].v)[0], key(B.monthOf(B.setPay(c25, 5, D('2027-02-10'), true), D('2027-02-10'))));
is('وصناديق تالفة يُقرأ ما صلح منها', B.clean({ sav: { 'sv-trip': { v: { '2027-02': { a: -5 }, x: 1 }, op: { a: 5 }, go: { a: 7, d: 'x' } }, zz: { v: {} }, q: { n: 'ص', v: 5 } }, ppl: { a: { n: '' }, b: { n: 'ف', h: 1 } }, pin: '1234' }), { ...B.blank(), sav: { q: { n: 'ص', i: 900 }, 'sv-trip': { v: { '2027-02': { a: 0 } }, go: { a: 7 } } }, ppl: { b: { n: 'ف', h: 1 } } });

if (bad.length) { console.error(`✗ ${bad.length} من ${ok + bad.length}:\n\n` + bad.join('\n\n')); process.exit(1); }
console.log(`✓ حساب الميزانية: ${ok} حالة سليمة`);
