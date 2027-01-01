/* =====================================================================
   فحص حساب مدة القراءة  ·  hejaili.com
   ---------------------------------------------------------------------
       node tools/reading-check.js
   يفحص قواعد reading-rules.js، ثم صفحات الموقع: هل كل صفحة تُحسب أو تُستثنى عن قصد؟
   والأمثلة كلها وهمية، فالمستودع عام ولا يُكتب فيه شيء من السجل.
   ===================================================================== */
'use strict';
process.env.TZ = 'Asia/Riyadh';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), R = require('../reading-rules.js');
let ok = 0; const bad = [], notes = [];
const canon = (x) => JSON.stringify(x, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(q => [q, v[q]])) : v);
const is = (name, got, want) => { const a = canon(got), b = canon(want); if (a === b) ok++; else bad.push(`${name}\n    الناتج: ${a}\n    المتوقع: ${b}`); };
const at = (d, t = '10:00:00') => new Date(`${d}T${t}`).getTime(), A = 'demo:one', B = 'demo:two', C = 'other:three', D = '2027-03-10';

// يشغّل العدّاد نبضة كل ثانية من from مدة secs. وmoves لحظات الحركة بالثواني، وoff فترات الإخفاء، وsleep نوم الجهاز بلا إشعار
const run = (M, from, secs, { moves = [], off = [], sleep = [] } = {}) => {
    const within = (l, s) => l.some(([a, b]) => s > a && s <= b);
    for (let s = 0; s <= secs; s++) { const now = from + s * 1000; if (within(sleep, s)) continue; if (moves.includes(s)) M.touch(now); M.tick(now, !within(off, s)); }
    return from + secs * 1000;
};
const every = (n, to) => Array.from({ length: Math.floor(to / n) + 1 }, (_, i) => i * n), total = (l) => l.reduce((n, x) => n + x[2], 0);
const count = (secs, opt, from = at(D)) => { const M = R.meter(); M.open(A, from); run(M, from, secs, opt); return total(M.take()); };

/* ---------- العدّاد ---------- */
is('قراءة عشر دقائق بحركة كل نصف دقيقة', count(600, { moves: every(30, 600) }), 600);
is('يتوقف بعد دقيقتين بلا حركة', count(3600), 120);
is('آخر حركة في الدقيقة الخامسة، فلا يزيد بعدها على دقيقتين', count(7200, { moves: every(60, 300) }), 420);
is('يعود مع أول حركة، ولا تُحسب فترة التوقف', count(1000, { moves: [900] }), 120 + 100);
is('يتوقف عند الإخفاء ويعود بعده', count(300, { moves: every(20, 300), off: [[100, 200]] }), 100 + 99);
is('نوم الجهاز ثلاثة أيام والصفحة مفتوحة', count(3 * 86400 + 60, { moves: [3 * 86400 + 1], sleep: [[40, 3 * 86400]] }), 40 + 59);
is('نوم قصير دون دقيقتين لا يُحسب أيضًا', count(160, { moves: [150], sleep: [[30, 100]] }), 30 + 19 + 10);
is('زيارة تسع ثوان لا تُحسب', count(9), 0);
is('زيارة عشر ثوان تُحسب كلها', count(10), 10);
{ const M = R.meter(); let t = at(D); M.open(A, t); t = run(M, t, 8); M.open(B, t); t = run(M, t, 8); M.open(A, t); t = run(M, t, 8); is('ثلاث زيارات قصيرة متتابعة لا تُجمع', total(M.take()), 0); M.open(B, t); t = run(M, t, 60); M.open(null, t); run(M, t, 60); is('والانتقال إلى قائمة يوقف الحساب', M.take(), [[D, B, 60]]); }
{ const M = R.meter(); let t = at(D); M.open(A, t); t = run(M, t, 15); const a = total(M.take()); t = run(M, t, 15); is('الحفظ كل 15 ثانية لا يضيع شيئًا ولا يكرره', [a, total(M.take()), total(M.take())], [15, 15, 0]); }
{ const M = R.meter(), t = at(D); M.open(A, t); for (let i = 0; i <= 400; i++) { M.touch(t + i * 250); M.tick(t + i * 250, true); } is('نبضات أقصر من ثانية، والكسور محفوظة', total(M.take()), 100); }
{ const M = R.meter(), t = at(D); M.open(A, t); run(M, t, 30); const back = t - 3600e3; run(M, back, 3600); is('رجوع ساعة الجهاز لا يفتح حسابًا بلا نهاية', total(M.take()), 30 + 120); }
{ const M = R.meter(), t = at('2027-03-10', '23:59:30'); M.open(A, t); run(M, t, 100); is('منتصف الليل يُقسم بين اليومين', M.take(), [['2027-03-10', A, 30], ['2027-03-11', A, 70]]); }
{ const M = R.meter(), t = at('2027-03-10', '23:59:55'); M.open(A, t); run(M, t, 12); is('زيارة قصيرة عبرت منتصف الليل وتمت عشرًا', M.take(), [['2027-03-10', A, 5], ['2027-03-11', A, 7]]); }
is('تقسيم مدة تمر بثلاثة أيام', R.split(at('2026-12-31', '23:00:00'), at('2027-01-02', '01:00:00')).map(([d, ms]) => [d, ms / 3600e3]), [['2026-12-31', 1], ['2027-01-01', 24], ['2027-01-02', 1]]);

/* ---------- الأيام والحدود ---------- */
is('يوم الأسبوع', ['2027-01-01', '2027-01-03', '2026-02-28'].map(R.dow), [5, 0, 6]);
is('الأسبوع يبدأ بالأحد', [R.week('2027-01-01'), R.week('2027-01-03'), R.week('2027-01-02')], [['2026-12-27', '2027-01-02'], ['2027-01-03', '2027-01-09'], ['2026-12-27', '2027-01-02']]);
is('حدود الشهر، ومنها فبراير الكبيس', [R.month('2027-02-10'), R.month('2028-02-10'), R.month('2026-12-31')], [['2027-02-01', '2027-02-28'], ['2028-02-01', '2028-02-29'], ['2026-12-01', '2026-12-31']]);
is('حدود السنة', R.year('2027-06-05'), ['2027-01-01', '2027-12-31']);
is('تاريخ لا وجود له', ['2027-02-29', '2027-13-01', '27-1-1', '2028-02-29'].map(R.isDay), [false, false, false, true]);

const make = (rows, more = {}) => { const d = R.blank(); rows.forEach(([dev, day, t, n]) => R.record(d, dev, [[day, t, n]])); return R.clean({ ...d, ...more }); };
{
    const b = R.book(make([['p', '2026-12-26', A, 100], ['p', '2026-12-27', A, 200], ['p', '2026-12-31', A, 400], ['p', '2027-01-01', A, 800], ['p', '2027-01-02', A, 1600], ['p', '2027-01-03', A, 3200]])), sum = (r) => b.sum(...r);
    is('مجموع الأسبوع يعبر السنة', sum(R.week('2027-01-01')), 200 + 400 + 800 + 1600);
    is('مجموع الشهر', [sum(R.month('2026-12-31')), sum(R.month('2027-01-01'))], [700, 5600]);
    is('مجموع السنة', [sum(R.year('2026-12-31')), sum(R.year('2027-01-01'))], [700, 5600]);
    is('متوسط اليوم منذ أول يوم', R.average(b, '2027-01-03'), { n: Math.round(6300 / 9), days: 9 });
    is('متوسط اليوم في آخر ثلاثين', R.average(b, '2027-01-31'), { n: Math.round(4800 / 30), days: 30 });
    is('متوسط سجل فارغ', R.average(R.book(R.blank()), D), { n: 0, days: 0 });
    is('الدرجات', [0, 1, 899, 900, 1799, 1800, 3599, 3600, 9999].map(R.grade), [0, 1, 1, 2, 2, 3, 3, 4, 4]);
}

/* ---------- جهازان: الدمج نفسه الذي في site-sync.js ---------- */
const src = fs.readFileSync(path.join(ROOT, 'site-sync.js'), 'utf8'), body = src.slice(src.indexOf('// ---------- الدمج ----------'), src.indexOf('// ---------- مؤشر الحالة ----------')).replace(/export /g, '');
const { merge3, same } = new Function(body + 'return { merge3, same };')();
const copy = (x) => JSON.parse(JSON.stringify(x));
// جهاز وهمي: سجله، وآخر ما اتفق عليه مع السحابة. والقراءة والكتابة كما في reading-time.js
const device = (id) => ({
    id, own: R.blank(), base: R.blank(), seen: R.blank(),
    read(day, t, n) { R.record(this.own, id, [[day, t, n]]); },
    view() { return R.join(this.own, this.seen); },
    sync(cloud, newer = true) { this.seen = R.join(this.seen, cloud.d); const m = copy(merge3(this.base, copy(this.view()), cloud.d, newer)); this.own = R.clean(R.join(m, this.own)); if (!same(m, cloud.d)) cloud.d = copy(m); this.base = copy(cloud.d); }
});
{
    const cloud = { d: R.blank() }, P = device('phone'), L = device('laptop');
    P.read(D, A, 300); L.read(D, A, 200); L.read(D, C, 50);
    P.sync(cloud); L.sync(cloud); P.sync(cloud); L.sync(cloud); P.sync(cloud);
    is('جهازان قرآ الموضوع نفسه في اليوم نفسه', [R.dayOf(P.own, D).total, R.dayOf(L.own, D).total, R.dayOf(cloud.d, D).items.map(i => [i.t, i.n])], [550, 550, [[A, 500], [C, 50]]]);
    for (let i = 0; i < 5; i++) { P.sync(cloud); L.sync(cloud); } is('التزامن مرارًا لا يزيد شيئًا', [R.dayOf(P.own, D).total, R.dayOf(cloud.d, D).total], [550, 550]);
    P.read(D, A, 100); L.read(D, A, 10); L.sync(cloud, false); P.sync(cloud, false); L.sync(cloud, false); P.sync(cloud, false); is('قراءة على الجهازين دون اتصال ثم تزامن', [R.dayOf(P.own, D).total, R.dayOf(L.own, D).total, R.dayOf(cloud.d, D).total], [660, 660, 660]);
    const stale = { d: copy(cloud.d) }; P.read(D, B, 40); P.sync(cloud); P.sync(stale, false); is('نسخة قديمة من السحابة لا تنقص ما في الجهاز', R.dayOf(P.own, D).total, 700);
    // نافذتان على الجهاز نفسه: لإحداهما اتفاق قديم
    const W = device('phone'); W.own = P.own; W.base = R.blank(); for (const f of [true, false]) { W.sync(cloud, f); P.sync(cloud, f); L.sync(cloud, f); } is('نافذة قديمة لا تُرجع خانة جهاز آخر', [R.dayOf(cloud.d, D).total, R.dayOf(W.own, D).total, R.dayOf(L.own, D).total], [700, 700, 700]);
    // التصحيح باليد يصل، والتراجع يصل
    R.correct(P.own, D, A, 60, 1000); P.sync(cloud); L.sync(cloud); is('التصحيح يصل إلى الجهاز الآخر', R.dayOf(L.own, D).items.find(i => i.t === A).n, 60);
    L.read(D, A, 30); L.sync(cloud); P.sync(cloud); is('وما يُقرأ بعد التصحيح يُجمع عليه', [R.dayOf(P.own, D).items.find(i => i.t === A).n, R.dayOf(P.own, D).total], [90, 180]);
    delete P.own.fix[D]; P.sync(cloud); L.sync(cloud); is('والتراجع يعيد المحسوب كما كان', [R.dayOf(L.own, D).total, R.dayOf(P.own, D).total], [730, 730]);
    const fresh = device('tablet'); fresh.sync(cloud); is('جهاز جديد يرى السجل كله', R.dayOf(fresh.own, D).total, 730);
}

/* ---------- التصحيح باليد ---------- */
{
    const d = make([['p', D, A, 600], ['p', D, B, 300], ['q', D, A, 100]]); R.correct(d, D, A, 0, 5);
    is('حذف موضوع من يوم', [R.dayOf(d, D).total, R.dayOf(d, D).items.find(i => i.t === A).n], [300, 0]);
    R.correct(d, D, 'demo:paper', 1800, 6); is('إضافة قراءة', [R.dayOf(d, D).total, R.dayOf(d, D).pages], [2100, { demo: 2100 }]);
    R.correct(d, D, 'demo:paper', 900, 7); R.correct(d, D, 'demo:paper', 1200, 8); is('تصحيح المضاف مرتين', R.dayOf(d, D).total, 1500);
    R.correct(d, D, A, 900, 9); is('زيادة المدة', [R.dayOf(d, D).total, R.dayOf(d, D).pages.demo], [2400, 2400]);
    R.record(d, 'p', [[D, A, 60]]); is('والقراءة بعدها', R.dayOf(d, D).items.find(i => i.t === A).n, 960);
}

/* ---------- السنة القديمة ---------- */
{
    const d = make([['p', '2025-01-05', A, 600], ['p', '2025-01-05', B, 300], ['p', '2026-12-30', C, 50]], { top: { [A]: { m: 'أ' }, [B]: { m: 'ب' }, [C]: { m: 'ج' } } }); R.correct(d, '2025-01-05', A, 200, 1);
    const was = R.dayOf(d, '2025-01-05'), now = R.dayOf(R.compact(d, '2027-01-01'), '2025-01-05');
    is('بعد سنة يبقى المجموع ويُترك التفصيل', [was.total, now.total, now.pages, now.items.map(i => i.t)], [500, 500, { demo: 500 }, ['~demo']]);
    is('وأسماء ما لم يبق له ذكر تُترك', Object.keys(d.top).sort(), [A, C].sort());
    is('والجمع مع نسخة فيها التفصيل لا يضاعف', R.dayOf(R.compact(R.join(d, make([['p', '2025-01-05', A, 600], ['p', '2025-01-05', B, 300]])), '2027-01-01'), '2025-01-05').total, 500);
    R.correct(d, '2025-01-05', '~demo', 120, 2); is('وتصحيح يوم قديم بالقسم', R.dayOf(d, '2025-01-05').total, 120);
}

/* ---------- التصدير والاستيراد ---------- */
{
    const d = make([['p', D, A, 600], ['q', D, B, 300]], { top: { [A]: { m: 'أ', u: 'demo.html#one' } }, set: { goal: 20 } }); R.correct(d, D, B, 100, 5);
    const file = JSON.parse(JSON.stringify(R.backup(d, at(D)))), sum = (x) => R.dayOf(x, D).total;
    is('استيراد النسخة على السجل نفسه لا يزيد شيئًا', R.restore(R.restore(d, file), file), R.clean(d));
    is('واستيرادها في جهاز فارغ يعيد السجل كله', R.restore(R.blank(), file), R.clean(d));
    const more = copy(d); R.record(more, 'p', [[D, A, 60]]); is('والنسخة الأقدم لا تُنقص ما زاد بعدها', sum(R.restore(more, file)), sum(d) + 60);
    R.correct(more, D, B, 50, 9); is('والتصحيح الأحدث يبقى', R.dayOf(R.restore(more, file), D).items.find(i => i.t === B).n, 50);
    is('ملف من غير هذه الصفحة يُرفض', [R.restore(d, { app: 'x', data: {} }), R.restore(d, null), R.restore(d, { app: 'hejaili-reading' })], [null, null, null]);
}

/* ---------- البيانات التالفة ---------- */
for (const x of [null, undefined, 5, 'نص', [], { dev: 7, top: [], fix: 'x', set: null, sec: 3 }]) is('سجل تالف يصير فارغًا: ' + JSON.stringify(x), R.clean(x), R.blank());
{
    const d = R.clean({ dev: { p: { [D]: { s: { demo: 100, bad: -5, worse: 'x', inf: 1e999 }, t: { [A]: 40, [B]: 'x', 'بلا-صفحة': 9 } }, '2027-02-31': { s: { demo: 9 } }, x: 1 }, 'رقم سيئ': {}, q: null }, top: { [A]: { m: 'أ', u: 'javascript:alert(1)' }, [B]: { m: 5 } }, fix: { [D]: { [A]: '10,20', [B]: '10,0,5' }, y: {} }, set: { goal: -3, more: 1 }, next: { k: 1 } });
    is('يبقى الصالح وحده', d, { dev: { p: { [D]: { s: { demo: 100 }, t: { [A]: 40 } } } }, top: { [A]: { m: 'أ' } }, fix: { [D]: { [B]: '10,0,5' } }, set: { more: 1 }, sec: {}, next: { k: 1 } });
    is('والتنظيف مرتين كمرة', R.clean(d), d);
    is('ولا يتجاوز اليوم يومًا', R.dayOf(R.clean({ dev: { p: { [D]: { s: { demo: 9e9 } } } } }), D).total, 86400);
    const evil = R.clean(JSON.parse(`{"dev":{"__proto__":{"${D}":{"s":{"demo":5}}},"p":{"${D}":{"s":{"__proto__":5,"constructor":5,"demo":5}}}}}`)); is('ولا تُقبل أسماء تعبث بالبرنامج', [Object.keys(evil.dev), R.dayOf(evil, D).total, ({}).demo], [['p'], 5, undefined]);
}

/* ---------- الأقسام والصفحات ---------- */
is('اسم صفحة معروفة وقسمها', [R.nameOf(R.blank(), 'battles'), R.groupOf(R.blank(), 'battles')], ['Battles', 'history']);
is('صفحة جديدة لم تُذكر', [R.nameOf(R.blank(), 'great-trees'), R.groupOf(R.blank(), 'great-trees')], ['Great Trees', 'great-trees']);
is('وصفحة جديدة عُرف قسمها من مسارها', (d => [R.nameOf(d, 'great-trees'), R.groupOf(d, 'great-trees')])(R.clean({ sec: { 'great-trees': { n: 'Trees', g: 'geography' } } })), ['Trees', 'geography']);

const pages = fs.readdirSync(ROOT).filter(f => f.endsWith('.html')), read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8'), timer = read('reading-time.js');
const SKIP = new Function('return ' + timer.match(/const SKIP = (\[[\s\S]*?\n\]);/)[1])(), skip = new Set(SKIP.map(x => x[0]));
is('القرآن لا يُحسب، ولا ما ليس قراءة', ['quran', 'quran-app', 'saah', 'calendar', 'fasting', 'reading', 'notebook', 'login', 'search', 'index', 'safar'].filter(p => !skip.has(p)), []);
is('لا صفحة مذكورة في الأقسام ومستثناة معًا', Object.keys(R.OWN).filter(p => skip.has(p)), []);
is('والصفحات المذكورة موجودة', Object.keys(R.OWN).filter(p => !pages.includes(p + '.html')), []);
const calls = (f) => { const t = read(f); return /<script[^>]*src="auth-guard\.js"/.test(t) || /<script[^>]*src="reading-time\.js"/.test(t) || /import[^;]*auth-guard\.js/.test(t); };
is('كل صفحة تُحسب يصلها العدّاد', pages.filter(f => !skip.has(f.slice(0, -5)) && !calls(f)), []);
is('والحارس يستدعيه بلا أثر إن تعذر', /import\("\.\/reading-time\.js"\)\.catch\(\(\) => \{\}\);/.test(read('auth-guard.js')), true);
for (const f of fs.readdirSync(ROOT).filter(f => f.endsWith('-sw.js'))) { const p = f.replace('-sw.js', '.html'); if (/src="reading-time\.js"/.test(read(p))) is(`${f} يحفظ العدّاد لما دون إنترنت`, ['reading-time.js', 'reading-rules.js'].filter(x => !read(f).includes(`'${x}'`)), []); }
pages.forEach(f => { const p = f.slice(0, -5); if (!skip.has(p) && !R.OWN[p] && !R.SAME[p] && !R.GROUPS.some(g => g.id === p)) notes.push(`${f}: تُحسب باسم «${R.nameOf(R.blank(), p)}». ولتُضم إلى قسمها أضفها إلى GROUPS في reading-rules.js`); });

if (bad.length) { console.error(`سقط ${bad.length}:\n` + bad.map(b => '  ✗ ' + b).join('\n')); process.exit(1); }
console.log(`✓ حساب مدة القراءة: ${ok} فحصًا سليمة.` + (notes.length ? '\nللعلم:\n' + notes.map(n => '  • ' + n).join('\n') : ''));
