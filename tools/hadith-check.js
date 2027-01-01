#!/usr/bin/env node
/* =====================================================================
   فحص «الحديث»  ·  hejaili.com
   ---------------------------------------------------------------------
     node tools/hadith-check.js            يفحص الملفات والأرقام، ويشغّل أمثلة البحث كلها، ويقف عند الخطأ
     node tools/hadith-check.js --names    يستخرج أرقام الأحاديث المشهورة من متونها، ويكتب hadith-famous.json
     node tools/hadith-check.js --fails    يعرض ما لم يأت أولًا، وما جاء مكانه
     node tools/hadith-check.js --q "كلمات"   نتائج بحث واحد
   بعد كل بناء: --names ثم بلا خيار.
   ===================================================================== */
'use strict';
const fs = require('fs'), path = require('path'), D = path.join(__dirname, '..'), H = require('../hadith-search.js'), arg = process.argv.slice(2), has = (x) => arg.includes(x);
const read = (f) => fs.readFileSync(path.join(D, f), 'utf8'), B = JSON.parse(read('hadith-books.json')), E = H.create(), errs = [], die = (m) => errs.push(m);
E.books(B); const t0 = Date.now(); for (const b of B.books) E.add(b.k, b.find.map(read).join('')); E.groups(read(B.groups)); const tLoad = Date.now() - t0;
const NAMES = path.join(D, 'hadith-famous.json');

/* ---------- المشهورة بأسمائها ---------- */
const plain = (id) => { const d = E.doc(id); return d ? [...d.T].map(i => E.words()[i]).join(' ') : ''; };
const nameRows = () => fs.readFileSync(path.join(__dirname, 'hadith-famous.txt'), 'utf8').split('\n').filter(l => l.trim() && l[0] !== '#').map(l => l.split('|').map(x => x.trim()));
if (has('--names')) {
    const all = new Map(B.books.map(b => [b.k, E.list({ book: b.k, each: 1, limit: 1e6 }).hits])), out = [], bad = [];
    for (const [n, b, s, no] of nameRows()) {
        const k = H.index(s), L = (all.get(b) || []).filter(h => (' ' + h.text + ' ').includes(' ' + k + ' ') || (' ' + h.text).includes(' ' + k)); if (!L.length) { bad.push(`${n} | ${b} | ${s}`); continue; }
        // أصحها، ثم أقربها بداية إلى الكلمات
        const q = (h) => (h.k === 3 ? 1e5 : h.k ? 0 : 5e4) + h.text.indexOf(k); L.sort((x, y) => q(x) - q(y) || 0); const near = L.filter(h => q(h) <= q(L[0]) + 12), h = near.sort((x, y) => parseFloat(x.id.slice(1)) - parseFloat(y.id.slice(1)))[0];
        if (no) { const x = L.find(y => y.id === b + no); if (!x) { bad.push(`${n} | ${b}${no}: ليست الكلمات في هذا الرقم. وجدتها في ${L.slice(0, 8).map(y => y.id).join(' ')}`); continue; } h.id = x.id; }
        out.push({ n: n.split(';').map(x => x.trim()), id: h.id });
    }
    if (bad.length) { console.error('لم تُوجد كلماتها:\n' + bad.join('\n')); process.exit(1); }
    fs.writeFileSync(NAMES, '[\n' + out.map(x => JSON.stringify(x)).join(',\n') + '\n]\n'); B.v = B.v.split('-')[0] + '-' + require('crypto').createHash('md5').update(read('hadith-famous.json') + read('hadith-day.json')).digest('hex').slice(0, 4); fs.writeFileSync(path.join(D, 'hadith-books.json'), JSON.stringify(B) + '\n'); console.log(`${out.length} حديثًا مشهورًا، و${out.reduce((a, x) => a + x.n.length, 0)} اسمًا`); if (has('-v')) for (const x of out) console.log(x.id, x.n[0], '::', plain(x.id).slice(0, 90)); process.exit();
}
if (fs.existsSync(NAMES)) E.names(JSON.parse(read('hadith-famous.json')));
const brief = (h) => { const w = h.text.split(' '), a = Math.max(0, (h.from || 0) - 2); return `${h.id}${h.agreed ? ' ✓' : ''}${h.weak ? ' ضعيف' : ''}${h.name ? ' ★' + h.name : ''}  ${w.slice(a, a + 16).join(' ')}`; };
if (has('--q')) { const r = E.search(arg[arg.indexOf('--q') + 1]); console.log(r.n, r.near ? 'قريبة' : ''); r.hits.slice(0, 10).forEach(h => console.log('  ' + brief(h))); r.topics.slice(0, 5).forEach(t => console.log('  باب', t.b, t.t)); process.exit(); }

/* ---------- الملفات ---------- */
const ids = new Set(); let empty = 0, left = 0, big = 0;
for (const b of B.books) {
    let n = 0; for (const [f, c] of b.show) { const s = fs.statSync(path.join(D, f)).size; if (s > 2097152) die(`${f} أكبر من 2 ميغابايت`); big = Math.max(big, s); const R = JSON.parse(read(f)); if (R.length !== c) die(`${f}: العدد ${R.length} لا ${c}`); n += c; for (const r of R) { if (ids.has(r[0])) die('معرّف مكرر: ' + r[0]); ids.add(r[0]); if (!r[3]) empty++; if (/^(حدثنا|أخبرنا|حدثني|أخبرني) .{0,40} (حدثنا|أخبرنا|عن) /.test(r[3].replace(/[\u064b-\u0652]/g, ''))) left++; const d = E.doc(r[0]); if (!d) die('ليس في ملف البحث: ' + r[0]); else if (d.T.length !== (H.index(r[3].replace(/[\u064b-\u0652\u0670]/g, '')).split(' ').filter(Boolean).length)) die('متن العرض غير متن البحث: ' + r[0]); } }
    if (n !== b.count) die(`${b.ar}: ${n} لا ${b.count}`); for (const [x, y] of Object.entries(b.alias)) if (!E.resolve(b.k + y)) die(`إحالة إلى رقم غير موجود: ${b.k}${x}→${y}`);
    const miss = []; for (let i = 1; i <= b.top; i++) if (!E.resolve(b.k + i)) miss.push(i); if (miss.length) die(`${b.ar}: أرقام لا سجل لها: ${miss.slice(0, 20).join('، ')}`);
    for (const f of b.find) if (fs.statSync(path.join(D, f)).size > 2097152) die(`${f} أكبر من 2 ميغابايت`);
}
for (const l of read(B.groups).split('\n').filter(Boolean)) for (const x of l.split(' ')) if (!ids.has(x)) die('في الروايات المجموعة رقم غير موجود: ' + x);
if (fs.existsSync(NAMES)) for (const x of JSON.parse(read('hadith-famous.json'))) if (!ids.has(x.id)) die(`«${x.n[0]}»: ${x.id} غير موجود`);

{ const A = E.list({ each: 1, limit: 1e6 }).hits.map(h => h.id), seen = new Set(); for (const x of A) { if (!/^[a-z]\d+(\.\d+)?$/.test(x)) die(`معرّف فاسد: ${x}`); if (seen.has(x)) die(`معرّف مكرر: ${x}`); seen.add(x); } }
{ const day = JSON.parse(read('hadith-day.json')); for (const x of day) { const d = E.doc(x); if (!d || d.id !== x) die(`حديث اليوم: ${x} غير موجود`); else if (d.k !== 1 || !/^[bm]/.test(x) || d.T.length > 60) die(`حديث اليوم: ${x} ليس قصيرًا من الصحيحين`); } if (B.v.split('-').length < 2) die('شغّل: node tools/hadith-check.js --names'); }

/* ---------- أمثلة البحث ---------- */
const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'hadith-tests.json'), 'utf8')), times = [], kinds = {}; let first = 0, three = 0; const fails = [];
for (const t of T) {
    const want = [].concat(t.id), p0 = process.hrtime.bigint(), r = E.search(t.q); times.push(Number(process.hrtime.bigint() - p0) / 1e6);
    // ما ليس في الكتب الستة: تُعرض خمسة قريبة ويُقال إنها قريبة
    if (t.id === '-') { const ok = r.near && r.hits.length === 5, k = kinds[t.k] = kinds[t.k] || [0, 0, 0]; k[0]++; if (ok) { first++; three++; k[1]++; k[2]++; } else fails.push(`غائب  «${t.q}»  لم يُقل إنها قريبة\n     ${r.hits.slice(0, 3).map(brief).join('\n     ')}`); continue; }
    // الحديث نفسه بأي رواياته المجموعة
    const at = r.hits.findIndex(h => want.some(w => h.id === w || h.also.includes(w) || E.groupOf(w).includes(h.id))); const k = kinds[t.k || ''] = kinds[t.k || ''] || [0, 0, 0]; k[0]++;
    for (const w of want) if (!ids.has(w) && !E.resolve(w)) die(`مثال «${t.q}»: ${w} غير موجود`);
    if (at === 0) { first++; k[1]++; } if (at >= 0 && at < 3) { three++; k[2]++; } if (at !== 0) fails.push(`${at < 0 ? '—' : at + 1}  «${t.q}»  المنتظر ${want.join(' ')}\n     ${r.hits.slice(0, 3).map(brief).join('\n     ')}`);
}
times.sort((a, b) => a - b); const pc = (x) => (100 * x / T.length).toFixed(1), med = times[times.length >> 1], p95 = times[Math.floor(times.length * .95)];
if (has('--fails')) console.log(fails.join('\n'));
console.log(`الملفات: ${ids.size} بطاقة، ${empty} بلا متن، ${left} بقي في أول متنها شيء من السند، وأكبر ملف ${(big / 1048576).toFixed(2)} ميغابايت`);
console.log(`البحث: ${T.length} مثالًا. أولًا ${pc(first)}%، وفي الثلاثة الأولى ${pc(three)}%. التحميل ${tLoad} جزءًا من الألف، والبحث ${med.toFixed(0)} في الوسط و${p95.toFixed(0)} في أبطأ 5%`);
console.log(Object.entries(kinds).map(([k, [n, a, c]]) => `${k || 'عام'} ${a}/${c}/${n}`).join(' · '));
if (T.length < 150) die('أمثلة البحث أقل من 150'); if (first / T.length < .85) die('النتيجة الأولى أقل من 85%'); if (three / T.length < .95) die('النتائج الثلاث الأولى أقل من 95%');
if (errs.length) { console.error(`\n${errs.length} خطأ:\n` + errs.slice(0, 40).join('\n')); process.exit(1); } console.log('سليم');
