/* =====================================================================
   فهرس «العلامات التجارية»  ·  hejaili.com
   ---------------------------------------------------------------------
       node tools/brands-index.js            يفحص البطاقات والأرقام والتبويبات، ثم يكتب brands-index.js ويحدّث الحال في القائمة
       node tools/brands-index.js --check    يفحص وحده، ولا يكتب
       node tools/brands-index.js --stats    يطبع التوزيع وما بقي في كل رف

   يستدعيه tools/search-index.js تلقائيًا، فالأمر الواحد يكفي.
   ويتوقف إذا وجد: حقلًا ناقصًا، أو معرّفًا مكررًا أو ليس في القائمة، أو بطاقة لخمر أو تبغ، أو بطاقة دون 400 كلمة، أو قصة بلا درجة،
   أو رقمًا في economy-numbers-brands.js بلا سنة أو جهة، أو علامة مكررة في تصنيف، أو قيمة كُتبت في نص البطاقة بدل ملف الأرقام، أو رابطًا لا يوجد.
   ===================================================================== */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), CHECK = process.argv.includes('--check'), STATS = process.argv.includes('--stats'), MAX = 420 * 1024, LEAST = 400;
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8'), has = (f) => fs.existsSync(path.join(ROOT, f));
const box = vm.createContext({ console }); box.window = box;
const load = (f) => vm.runInContext(read(f), box, { filename: f });
['economy-numbers-brands.js', 'brands-shelves.js', 'brands-data.js'].forEach(load);
const N = box.ECO_BR, SH = box.BRANDS_SHELVES, B = box.BRANDS, LIST = 'tools/brands-candidates.tsv', wrong = [], warn = [], all = [], ids = new Map(), listed = new Set();
const words = (s) => (String(s || '').match(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*/gu) || []).length;
const cand = new Map(read(LIST).split('\n').filter(l => l && l[0] !== '#').map(l => l.split('\t')).map(r => [r[0], r]));
if (cand.size !== read(LIST).split('\n').filter(l => l && l[0] !== '#').length) wrong.push(`${LIST}: معرّف مكرر`);

/* ---------- البطاقات ---------- */
const MUST = ['id', 'ar', 'en', 'y', 'city', 'c', 'line', 'name', 'who', 'first', 'own', 'story', 'sg', 'str', 'err', 'logo', 'crit', 'fun', 'sa', 'tl'], KNOWN = new Set([...MUST, 'see', 'norev']);
SH.forEach((s, si) => s.files.forEach((f, fi) => {
    listed.add(f); if (!has(f)) return;
    if (fs.statSync(path.join(ROOT, f)).size > MAX) wrong.push(`${f}: تجاوز 400 كيلوبايت. ابدأ ملفًا جديدًا في الرف`);
    try { load(f); } catch (e) { return wrong.push(`${f}: ${e.message}`); }
    const list = (box.BRANDS_FILES || {})[f]; if (!Array.isArray(list)) return wrong.push(`${f}: لم يملأ BRANDS_FILES['${f}']`);
    list.forEach(b => all.push({ b, si, fi, f, s }));
}));
fs.readdirSync(ROOT).filter(f => /^brands-.+-\d+\.js$/.test(f) && !listed.has(f)).forEach(f => wrong.push(`${f}: ليس في brands-shelves.js`));
const RESERVED = new Set(['shelf', 'fallen', ...B.TABS.map(t => t[0])]);

/* ---------- الأرقام ---------- */
const rows = (k) => N[k].trim().split('\n').map(l => l.split('|'));
Object.entries(N.SETS).forEach(([k, s]) => { if (!(s.y > 2000) || !s.ar || !s.when || !s.k) wrong.push(`SETS.${k}: ينقصه سنة أو جهة أو حال`); });
Object.entries(N.REVBY).forEach(([k, s]) => { if (!s.y || !s.by || !s.u || !s.k) wrong.push(`REVBY.${k}: ينقصه سنة أو جهة أو حال`); });
['BF', 'KT', 'IB', 'IB5', 'BFSA', 'KTSA'].forEach(k => { const seen = new Set(), last = [0]; rows(k).forEach(r => { if (!cand.has(r[1])) wrong.push(`${k}: معرّف ليس في القائمة ${r[1]}`); if (seen.has(r[1])) wrong.push(`${k}: ${r[1]} مكرر`); seen.add(r[1]); if (!(+r[2] > 0)) wrong.push(`${k}: قيمة ${r[1]}`); if (r[0] && +r[0] <= last[0]) wrong.push(`${k}: الرتبة ${r[0]} ليست بعد ${last[0]}`); if (r[0]) last[0] = +r[0]; }); });
const top = new Set(rows('IB').map(r => r[1])); rows('IB5').forEach(r => top.has(r[1]) && wrong.push(`IB5: ${r[1]} في IB أيضًا`));
const REV = new Map(); rows('REV').forEach(r => { if (REV.has(r[0])) wrong.push(`REV: ${r[0]} مكرر`); REV.set(r[0], r); if (!cand.has(r[0]) || !(+r[1] > 0) || !N.REVBY[r[2]]) wrong.push(`REV: ${r.join('|')}`); });
Object.entries(N.LEAD).forEach(([y, v]) => v.split(' ').forEach(i => cand.has(i) || wrong.push(`LEAD ${y}: ${i}`)));
N.OLD.rows.split(',').forEach(r => cand.has(r.split(' ')[0]) || r.startsWith('nokia ') || wrong.push(`OLD: ${r}`)); N.TEN.rows.split(',').forEach(r => cand.has(r.split(' ')[1]) || wrong.push(`TEN: ${r}`));

/* ---------- فحص البطاقات ---------- */
all.forEach(({ b, f, s }) => {
    const at = `${f} / ${b.id}`, bad = (t) => wrong.push(`${at}: ${t}`), empty = (v) => v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length);
    MUST.forEach(k => empty(b[k]) && bad(`ينقصه ${k}`)); Object.keys(b).forEach(k => KNOWN.has(k) || bad(`حقل غير معروف ${k}`));
    if (!/^[a-z0-9-]+$/.test(b.id || '') || RESERVED.has(b.id)) bad('معرّف لا يصلح'); if (ids.has(b.id)) bad(`مكرر، وهو في ${ids.get(b.id)}`); ids.set(b.id, f);
    const c = cand.get(b.id); if (!c) bad(`ليس في ${LIST}. أضفه أولًا`); else { if (c[3] !== s.id) bad(`الرف في القائمة ${c[3]}`); if (/^مرفوض/.test(c[7])) bad(c[7]); }
    if (!B.GRADE[b.sg]) bad('درجة القصة sg'); if (!/^#[0-9A-Fa-f]{6}$/.test(b.c)) bad('اللون c');
    if (!Number.isInteger(b.y)) bad('السنة'); if (!(b.err && b.err.length === 2)) bad('err: [الخطأ، العلاج]'); (b.tl || []).forEach(t => t.length === 2 || bad('tl: [السنة، الحدث]'));
    if (!REV.has(b.id) && !b.norev) bad('لا إيراد له في REV، ولم يُذكر السبب في norev');
    const text = JSON.stringify(b, (k, v) => ['id', 'c', 'sg', 'see'].includes(k) ? undefined : v).replace(/"[a-z]+":/g, ' ').replace(/\[\[[^|\]]+\|/g, ' '), n = words(text); b.n_ = n; if (n < LEAST) bad(`${n} كلمة، والأقل ${LEAST}`);
    if (/قيمة العلامة[^.]{0,40}\d/.test(text)) bad('قيمة العلامة تُكتب في economy-numbers-brands.js وحده');
    [...text.matchAll(/«([^»]*)»/g)].forEach(m => { if (words(m[1]) > 15) bad(`اقتباس من ${words(m[1])} كلمة`); });
    if (b.line.length > 130) warn.push(`${at}: سطر line طويل (${b.line.length})`);
});

/* ---------- الروابط والتبويبات ---------- */
const known = (l) => { const i = l.indexOf(':'), k = l.slice(0, i), id = l.slice(i + 1); return k === 'b' ? ids.has(id) : k === 'fall' ? B.FALLEN.some(x => x.id === id) : k === 'tab' ? B.TABS.some(t => t[0] === id) : k === 'page' ? has(id.split('#')[0]) : k === 'in' ? read('in-depth-topics.js').includes(`id: "${id}"`) : k === 'book' ? read('books-index.js').includes(`["${id}",`) : false; };
const links = (at, o) => [...JSON.stringify(o).matchAll(/\[\[([a-z]+:[^\]|]+)\|/g)].forEach(m => known(m[1]) || (m[1].startsWith('b:') && cand.has(m[1].slice(2)) ? 0 : wrong.push(`${at}: رابط لا يوجد ${m[1]}`)));
all.forEach(({ b, f }) => { links(`${f} / ${b.id}`, b); (b.see || []).forEach(l => known(l[0]) || wrong.push(`${f} / ${b.id}: see ${l[0]}`)); });
links('brands-data.js', B); B.LESSONS.forEach(l => l.ev.length === 2 && l.ev.every(e => ids.has(e[0])) || wrong.push(`درس «${l.ar}»: شاهدان من البطاقات المكتوبة`));
B.OWNERS.forEach(g => [g.id, ...g.subs.map(x => x[2])].forEach(i => i && !cand.has(i) && wrong.push(`OWNERS: ${i}`)));

if (warn.length) console.log('العلامات، للمراجعة:\n  ' + warn.join('\n  '));
if (wrong.length) { console.error('لم يُكتب فهرس العلامات:\n  ' + [...new Set(wrong)].join('\n  ')); process.exit(1); }

/* ---------- الكتابة ---------- */
const cards = all.slice().sort((a, b) => a.si - b.si || a.fi - b.fi).map(({ b, si, fi }) => [b.id, b.ar, b.en, b.y, b.c, si, fi, b.line, b.city]);
const out = `/* فهرس «العلامات التجارية». تولده الأداة: node tools/search-index.js ، ولا يُعدّل باليد.
   CARDS: [المعرّف, الاسم, Name, السنة, اللون, رقم الرف, رقم الملف فيه, السطر, المدينة]   NAMES: المعرّف: [الاسم, Name, البلد, 1 إن كانت خمرًا أو تبغًا] */
window.BRANDS_INDEX = { CARDS: [
${cards.map(r => JSON.stringify(r)).join(',\n')}
], NAMES: {
${[...cand.values()].map(r => `${JSON.stringify(r[0])}:${JSON.stringify(/^مرفوض/.test(r[7]) ? [r[1], r[2], r[4], 1] : [r[1], r[2], r[4]])}`).join(',\n')}
} };
`;
const lines = read(LIST).split('\n').map(l => { const r = l.split('\t'); if (ids.has(r[0])) r[7] = 'مكتوب'; return r.join('\t'); }).join('\n'), was = has('brands-index.js') ? read('brands-index.js') : '';
if (CHECK) { if (was !== out) { console.error('فهرس العلامات قديم. شغّل الأداة دون --check'); process.exit(1); } }
else { if (was !== out) fs.writeFileSync(path.join(ROOT, 'brands-index.js'), out); if (lines !== read(LIST)) fs.writeFileSync(path.join(ROOT, LIST), lines); }
const open = [...cand.values()].filter(r => !ids.has(r[0]) && !/^مرفوض/.test(r[7]));
console.log(`العلامات التجارية: ${all.length} بطاقة. وبقي من المرشحين ${open.length}، منها ${open.filter(r => r[5] === '1').length} من الدرجة الأولى.`);
if (STATS) { SH.forEach((s, i) => console.log(`  ${s.ar}: ${all.filter(x => x.si === i).length} مكتوب / ${open.filter(r => r[3] === s.id && r[5] === '1').length} باقٍ من الأولى / ${open.filter(r => r[3] === s.id && r[5] === '2').length} من الثانية`)); const n = all.map(x => x.b.n_).sort((a, b) => a - b); console.log(`كلمات البطاقة: ${n[0]} / ${n[n.length >> 1]} / ${n[n.length - 1]} (الأقل / الوسيط / الأكثر)`); }
