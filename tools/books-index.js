/* =====================================================================
   فهرس «الكتب»  ·  hejaili.com
   ---------------------------------------------------------------------
       node tools/books-index.js            يفحص الكتب كلها، ثم يكتب books-index.js
       node tools/books-index.js --check    يفحص وحده، ولا يكتب
       node tools/books-index.js --stats    يطبع التوزيع على الرفوف والأمم والعلوم والعصور

   يستدعيه tools/search-index.js تلقائيًا، فالأمر الواحد يكفي.
   ويتوقف إذا وجد: معرّفًا مكررًا، أو كتابًا بلا مؤلف أو سنة أو نقد، أو حقلًا ناقصًا، أو ملخصًا أقل من 600 كلمة، أو فوائد غير عشر،
   أو اقتباسًا أطول من 15 كلمة من كتاب محفوظ الحقوق، أو كتاب تراث بلا نسخة، أو رابطًا لا يوجد، أو ملفًا أكبر من الحد أو ليس في books-shelves.js.
   ===================================================================== */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), CHECK = process.argv.includes('--check'), STATS = process.argv.includes('--stats');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8'), has = (f) => fs.existsSync(path.join(ROOT, f)), MAX = 420 * 1024;
const box = vm.createContext({ console }); box.window = box;
const load = (f) => vm.runInContext(read(f), box, { filename: f });
load('books-data.js'); load('books-shelves.js');
const B = box.BOOKS, wrong = [], warn = [], all = [], ids = new Map();
const fold = (s) => String(s || '').replace(/[\u064b-\u065f\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/[^\p{L}\p{N}]+/gu, '');
const words = (s) => (String(s || '').replace(/\[\[[^\]|]*\|([^\]]*)\]\]/g, '$1').match(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*/gu) || []).length;

const FULL = ['id', 'ar', 'au', 'y', 'date', 'lang', 'na', 'f', 'size', 'h', 'lv', 'line', 'why', 'idea', 'sum', 'ten', 'fx', 'crit', 'for', 'ed', 'md'];
const KNOWN = new Set([...FULL, 'orig', 'ca', 'end', 'q', 'pre', 'next', 'att', 'see', 'src', 'ls', 'cr']);
const RESERVED = new Set([...B.TABS.map(t => t[0]), 'compare', 'pick', ...box.BOOKS_SHELVES.map(s => 'shelf-' + s.id)]);
const listed = new Set();
box.BOOKS_SHELVES.forEach((s, si) => s.files.forEach((f, fi) => {
    listed.add(f);
    if (!has(f)) return wrong.push(`${f}: في books-shelves.js ولا وجود له`);
    if (fs.statSync(path.join(ROOT, f)).size > MAX) wrong.push(`${f}: تجاوز 400 كيلوبايت. ابدأ ملفًا جديدًا في الرف`);
    try { load(f); } catch (e) { return wrong.push(`${f}: ${e.message}`); }
    const list = (box.BOOKS_FILES || {})[f];
    if (!Array.isArray(list)) return wrong.push(`${f}: لم يملأ BOOKS_FILES['${f}']`);
    list.forEach(b => all.push({ b, si, fi, f, s }));
}));
fs.readdirSync(ROOT).filter(f => /^books-.+-\d+\.js$/.test(f) && !listed.has(f)).forEach(f => wrong.push(`${f}: ليس في books-shelves.js`));

const seen = new Map();
all.forEach(({ b, f }) => {
    const at = `${f} / ${b.id || b.ar}`;
    FULL.forEach(k => { const v = b[k]; if (v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length)) wrong.push(`${at}: ينقصه ${k}`); });
    Object.keys(b).forEach(k => KNOWN.has(k) || wrong.push(`${at}: حقل غير معروف ${k}`));
    if (!(b.au && b.au.n && b.au.w)) wrong.push(`${at}: المؤلف ناقص`);
    if (!/^[a-z0-9-]+$/.test(b.id || '')) wrong.push(`${at}: المعرّف بحروف لاتينية صغيرة وشرطات`);
    if (RESERVED.has(b.id)) wrong.push(`${at}: معرّف محجوز`);
    if (ids.has(b.id)) wrong.push(`${at}: معرّف مكرر، وهو في ${ids.get(b.id)}`); ids.set(b.id, f);
    const key = fold(b.ar) + '|' + fold(b.au && b.au.n); if (seen.has(key)) wrong.push(`${at}: هو نفسه ${seen.get(key)}`); seen.set(key, b.id);
    B.LANGS[b.lang] || wrong.push(`${at}: لغة غير معروفة ${b.lang}`); B.NATIONS[b.na] || wrong.push(`${at}: أمة غير معروفة ${b.na}`); B.FIELDS[b.f] || wrong.push(`${at}: علم غير معروف ${b.f}`); B.LEVELS[b.lv] || wrong.push(`${at}: مستوى غير معروف ${b.lv}`);
    (b.md || []).forEach(x => B.MOODS[x] || wrong.push(`${at}: مزاج غير معروف ${x}`)); Object.keys(b.ls || {}).forEach(x => B.LISTS[x] && !B.LISTS[x].auto || wrong.push(`${at}: قائمة غير معروفة ${x}`));
    if (!Number.isInteger(b.y) || !b.y || b.y > 2100) wrong.push(`${at}: السنة ${b.y}`);
    if (!(b.h > 0)) wrong.push(`${at}: الساعات ${b.h}`);
    if (b.lang !== 'ar' && !(b.orig && b.orig[1])) wrong.push(`${at}: ينقصه العنوان الأصلي orig`);
    const n = words([...(b.sum || []), ...(b.end || [])].join(' ')); if (n < 600) wrong.push(`${at}: الملخص ${n} كلمة، والأدنى 600`); if (n > 3500) warn.push(`${at}: الملخص ${n} كلمة`);
    if ((b.ten || []).length !== 10) wrong.push(`${at}: الفوائد ${(b.ten || []).length} لا 10`);
    if (words((b.crit || []).join(' ')) < 30) wrong.push(`${at}: النقد قصير`);
    if ((b.line || '').length > 170) warn.push(`${at}: سطر line طويل (${b.line.length})`);
    if (B.NATIONS[b.na] && B.NATIONS[b.na][1] && !b.src) wrong.push(`${at}: من التراث وينقصه src`);
    if (b.cr) {
        if ((b.q || []).length > 1) wrong.push(`${at}: محفوظ الحقوق، وفيه أكثر من عبارة`);
        const text = JSON.stringify({ ...b, q: 0 });
        [...(b.q || []).flatMap(q => [q.t, q.o]), ...[...text.matchAll(/«([^»]*)»|“([^”]*)”/g)].map(m => m[1] || m[2])].filter(Boolean).forEach(t => { if (words(t) > 15) wrong.push(`${at}: محفوظ الحقوق، وفيه اقتباس من ${words(t)} كلمة: ${t.slice(0, 40)}…`); });
    } else if (b.y > 1930) warn.push(`${at}: نُشر بعد 1930م بلا cr. هل صار ملكًا عامًا؟`);
});
// الروابط الداخلية. وlater: كتب ذُكرت ولم تُكتب بعد
const later = new Set();
const CACHE = {}, known = (k, id) => {
    if (k === 'book') return ids.has(id);
    if (k === 'page') return has(id.split('#')[0]);
    if (k === 'taj') return /^(letters|exchanges|tawqiat|map|art)/.test(id) || read('taj-index.js').includes(`["${id}",`);
    const F = { btl: 'battles-data.js', emp: 'empires-data.js', city: 'cities-data.js', ppl: 'peoples-data.js', civ: 'civilizations-data.js', trv: 'travelers-data.js', in: 'in-depth-topics.js', atlas: ['atlas-companions.js', 'atlas-prophets.js', 'atlas-conquests.js'], cru: ['crusades-data.js', 'crusades-battles.js', 'crusades-more.js'], exp: 'exploration-data.js', rel: 'religions-data.js', rev: 'revolutions-data.js' }[k];
    if (!F) return false;
    const t = CACHE[k] || (CACHE[k] = [].concat(F).map(read).join('\n')), [head, part] = id.split('/');
    const there = (x) => new RegExp(`id["']?: ?["']${x}["']`).test(t) || t.includes(`'${x}'`);
    if (k === 'in' && part) { load('in-depth-index.js'); return there(head) && ((box.IN_DEPTH_INDEX[head] || {}).heads || []).some(h => h[0] === part); }
    return there(part || head);
};
all.forEach(({ b, f }) => [...[...JSON.stringify(b).matchAll(/\[\[([a-z]+):([^\]|]+)\|/g)].map(m => m[1] + ':' + m[2]), ...(b.see || []).map(x => x[0]), ...(b.au && b.au.u ? [b.au.u] : [])].forEach(r => { const i = r.indexOf(':'), k = r.slice(0, i), id = r.slice(i + 1); if (known(k, id)) return; if (k === 'book') later.add(id); else wrong.push(`${f} / ${b.id}: رابط لا يوجد ${r}`); }));
// الكتب المذكورة في pre وnext وفي المسارات والمقارنات. وما لم يُكتب بعد يظهر نصًا بلا رابط
all.forEach(({ b, f }) => [...(b.pre || []), ...(b.next || [])].forEach(x => { if (/^[a-z0-9-]+$/.test(x) && !ids.has(x)) later.add(x); }));
B.PATHS.forEach(p => { if (p.b.length !== 10) wrong.push(`المسار ${p.id}: فيه ${p.b.length} كتب لا 10`); p.b.forEach(r => { if (r[0] && !ids.has(r[0])) later.add(r[0]); if (!r[1]) wrong.push(`المسار ${p.id}: كتاب بلا عنوان`); }); }); B.PAIRS.forEach(p => p.slice(0, 2).forEach(x => ids.has(x) || later.add(x)));
if (later.size) warn.push(`مذكور في pre أو next أو المسارات أو المقارنات ولم يُكتب بعد، فلا يظهر رابطه: ${[...later].join('، ')}`);

if (warn.length) console.log('الكتب، للمراجعة:\n  ' + warn.join('\n  '));
if (wrong.length) { console.error('لم يُكتب فهرس الكتب:\n  ' + [...new Set(wrong)].join('\n  ')); process.exit(1); }

/* ---------- الكتابة ---------- */
const rows = all.sort((a, b) => a.b.y - b.b.y || (a.b.id < b.b.id ? -1 : 1)).map(({ b, si, fi }) => {
    const r = [b.id, b.ar, b.au.n, b.y, b.ca || 0, b.lang, b.na, b.f, b.lv, b.h, si, fi, b.line, b.md.join(' '), b.ls || 0, b.orig ? b.orig[1] : 0];
    while (!r[r.length - 1]) r.pop(); return r;
});
const out = `/* فهرس «الكتب». تولده الأداة: node tools/search-index.js ، ولا يُعدّل باليد.
   [المعرّف, العنوان, المؤلف, السنة, تقريبية, اللغة, الأمة, العلم, المستوى, الساعات, رقم الرف, رقم الملف فيه, السطر, الأمزجة, القوائم, العنوان الأصلي] */
window.BOOKS_INDEX = [
${rows.map(r => JSON.stringify(r)).join(',\n')}
];
`;
const was = has('books-index.js') ? read('books-index.js') : '';
if (CHECK) { if (was !== out) { console.error('فهرس الكتب قديم. شغّل الأداة دون --check'); process.exit(1); } } else if (was !== out) fs.writeFileSync(path.join(ROOT, 'books-index.js'), out);
const own = all.filter(({ b }) => B.NATIONS[b.na][1]).length;
console.log(`الكتب: ${all.length} كتابًا، منها ${own} من التراث العربي والإسلامي، في ${new Set(all.map(x => x.si)).size} رفًا.`);
if (STATS) {
    const count = (f, name) => { const n = {}; all.forEach(x => { const k = f(x); n[k] = (n[k] || 0) + 1; }); return Object.entries(n).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${name(k)} ${v}`).join('، '); };
    console.log('الرفوف: ' + box.BOOKS_SHELVES.map((s, i) => [s.ar, all.filter(x => x.si === i).length]).sort((a, b) => a[1] - b[1]).map(x => x.join(' ')).join('، '));
    console.log('الأمم: ' + count(({ b }) => b.na, k => B.NATIONS[k][0])); console.log('العلوم: ' + count(({ b }) => b.f, k => B.FIELDS[k])); console.log('العصور: ' + count(({ b }) => B.ERAS.find(e => b.y >= e[2] && b.y <= e[3])[1], k => k));
    console.log('كلمات الملخص: ' + all.map(({ b }) => words([...b.sum, ...(b.end || [])].join(' '))).sort((a, b) => a - b).filter((_, i, a) => [0, a.length >> 1, a.length - 1].includes(i)).join(' / ') + ' (الأقل / الوسيط / الأكثر)');
}
