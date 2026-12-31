/* =====================================================================
   فهرس «الأفلام والمسلسلات والوثائقيات»  ·  hejaili.com
   ---------------------------------------------------------------------
       node tools/screen-index.js            يفحص الأعمال كلها، ثم يكتب screen-index.js، ويحدّث حالها في قائمة المرشحين
       node tools/screen-index.js --check    يفحص وحده، ولا يكتب
       node tools/screen-index.js --stats    يطبع التوزيع، وما بقي من المرشحين في كل رف

   يستدعيه tools/search-index.js تلقائيًا، فالأمر الواحد يكفي.
   ويتوقف إذا وجد: معرّفًا مكررًا أو ليس في القائمة، أو حقلًا ناقصًا، أو عملًا بلا درجة صدق أو تنبيه مشاهدة، أو اقتباسًا أطول من 15 كلمة،
   أو ترشيحًا لعمل ليس في المكتبة، أو رابطًا لا يوجد، أو سنة تخالف القائمة.
   ===================================================================== */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), CHECK = process.argv.includes('--check'), STATS = process.argv.includes('--stats');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8'), has = (f) => fs.existsSync(path.join(ROOT, f)), MAX = 420 * 1024;
const box = vm.createContext({ console }); box.window = box;
const load = (f) => vm.runInContext(read(f), box, { filename: f });
load('screen-data.js');
const S = box.SCREEN, wrong = [], warn = [], all = [], ids = new Map(), listed = new Set();
const words = (s) => (String(s || '').match(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*/gu) || []).length;
const LIST = 'tools/screen-candidates.tsv', KN = { m: 'فيلم', s: 'مسلسل', d: 'وثائقي' };
const cand = new Map(read(LIST).split('\n').filter(l => l && l[0] !== '#').map(l => l.split('\t')).map(r => [r[0], r]));

const ALWAYS = ['id', 'k', 'ar', 'y', 'dir', 'sit', 'len', 'co', 'lg', 'line', 'story', 'when', 'at', 'tr', 'tw', 'ok', 'shot', 'fun', 'aw', 'said', 'crit', 'wn', 'fam', 'next'];
const DOC = ['made', 'voice', 'took', 'found', 'acc'], KNOWN = new Set([...ALWAYS, ...DOC, 'orig', 'y2', 'cast', 'eps', 'end', 't', 'ev', 'ch', 'hi', 'bud', 'gro', 'money', 'img', 'v', 's', 'l', 'fiq', 'see']);
const RESERVED = new Set([...S.TABS.map(t => t[0]), 'compare', 'quiz', ...S.SHELVES.map(s => 'shelf-' + s.id)]);

S.SHELVES.forEach((s, si) => s.files.forEach((f, fi) => {
    listed.add(f); if (!has(f)) return;   // الرف الذي لا ملف له بعد لا يظهر
    if (fs.statSync(path.join(ROOT, f)).size > MAX) wrong.push(`${f}: تجاوز 400 كيلوبايت. ابدأ ملفًا جديدًا في الرف`);
    try { load(f); } catch (e) { return wrong.push(`${f}: ${e.message}`); }
    const list = (box.SCREEN_FILES || {})[f];
    if (!Array.isArray(list)) return wrong.push(`${f}: لم يملأ SCREEN_FILES['${f}']`);
    list.forEach(w => all.push({ w, si, fi, f, s }));
}));
fs.readdirSync(ROOT).filter(f => /^screen-.+-\d+\.js$/.test(f) && !listed.has(f)).forEach(f => wrong.push(`${f}: ليس في SHELVES داخل screen-data.js`));

all.forEach(({ w, f, s }) => {
    const at = `${f} / ${w.id}`, bad = (t) => wrong.push(`${at}: ${t}`), empty = (v) => v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length);
    [...ALWAYS, ...(w.k === 'd' ? DOC : ['ev', 'ch', 'hi', 'cast'])].forEach(k => empty(w[k]) && bad(`ينقصه ${k}`));
    Object.keys(w).forEach(k => KNOWN.has(k) || bad(`حقل غير معروف ${k}`));
    if (!/^[a-z0-9-]+$/.test(w.id || '') || RESERVED.has(w.id)) bad('معرّف لا يصلح');
    if (ids.has(w.id)) bad(`معرّف مكرر، وهو في ${ids.get(w.id)}`); ids.set(w.id, f);
    const c = cand.get(w.id); if (!c) bad(`ليس في ${LIST}. أضفه إليها أولًا`); else { if (c[4] !== String(w.y)) bad(`السنة ${w.y}، وفي القائمة ${c[4]}`); if (c[1] !== KN[w.k]) bad(`النوع يخالف القائمة`); if (c[2] !== s.id) bad(`الرف في القائمة ${c[2]}`); if (/^مرفوض/.test(c[9])) bad('مرفوض في القائمة'); }
    if (!S.KINDS[w.k]) bad(`نوع غير معروف ${w.k}`); if (s.d && w.k !== 'd') bad('الرف للوثائقيات وحدها');
    if (!S.TRUTH[w.tr]) bad('درجة الصدق'); if (!S.FAMILY[w.fam]) bad('درجة العائلة'); ['v', 's', 'l'].forEach(k => S.LEVEL[w[k]] || bad(`تنبيه المشاهدة ${k}`));
    if (w.k !== 'm' && !w.eps && w.sit < 50) warn.push(`${at}: بلا عدد حلقات`);
    if (w.t !== 0 && !(Array.isArray(w.t) && Number.isInteger(w.t[0]) && w.t[1] >= w.t[0])) bad('زمن القصة t');
    (w.at || []).forEach(p => { if (!(Math.abs(p[1]) <= 90 && Math.abs(p[2]) <= 180)) bad(`موضع ${p[0]}`); });
    (w.ch || []).forEach(p => { if (p.length !== 2) bad('ch: كل بند [ما في العمل, ما في التاريخ]'); });
    if ((w.next || []).length !== 3 || w.next.includes(w.id)) bad('next: ثلاثة أعمال غيره');
    if ((w.line || '').length > 150) warn.push(`${at}: سطر line طويل (${w.line.length})`);
    if ((w.bud && !(w.bud > 0)) || (w.gro && !(w.gro > 0))) bad('الميزانية والإيراد أرقام بالملايين');
    const text = JSON.stringify(w); [...text.matchAll(/«([^»]*)»/g)].forEach(m => { if (words(m[1]) > 15) bad(`اقتباس من ${words(m[1])} كلمة: ${m[1].slice(0, 40)}…`); });
    const n = words(text.replace(/"[a-z0-9]+":/g, ' ')); if (n < 330) warn.push(`${at}: البطاقة ${n} كلمة`); w.n_ = n;
});

// الروابط الداخلية
const CACHE = {}, F = { btl: 'battles-data.js', emp: 'empires-data.js', city: 'cities-data.js', ppl: 'peoples-data.js', civ: 'civilizations-data.js', trv: 'travelers-data.js', in: 'in-depth-topics.js', cru: ['crusades-data.js', 'crusades-battles.js', 'crusades-more.js'], exp: 'exploration-data.js', rev: 'revolutions-data.js', atlas: ['atlas-companions.js', 'atlas-prophets.js', 'atlas-conquests.js'], geo: ['geography-us.js', 'geography-land.js', 'geography-water.js', 'geography-uk.js'], lin: ['lineages-ancient.js', 'lineages-data.js', 'lineages-harb.js', 'lineages-tribes-rabia.js', 'lineages-tribes-mudar.js', 'lineages-tribes-qudaa.js', 'lineages-tribes-qahtan.js'] };
const known = (k, id) => {
    if (k === 'film') return ids.has(id); if (k === 'page') return has(id.split('#')[0]); if (k === 'book') return read('books-index.js').includes(`["${id}",`);
    if (k === 'col') { load('colonization-data.js'); return box.COLONIZATION.countries.some(c => box.COLONIZATION.slug(c.name) === id); }
    if (!F[k]) return false; const t = CACHE[k] || (CACHE[k] = [].concat(F[k]).filter(has).map(read).join('\n'));
    return new RegExp(`(id["']?: ?|\\[|^|\\s)["']${id}["']|^\\s+${id}: \\{`, 'm').test(t);
};
const link = (at, r) => { const i = r.indexOf(':'); if (!known(r.slice(0, i), r.slice(i + 1))) wrong.push(`${at}: رابط لا يوجد ${r}`); };
all.forEach(({ w, f }) => { const at = `${f} / ${w.id}`; [...JSON.stringify(w).matchAll(/\[\[([a-z]+:[^\]|]+)\|/g)].forEach(m => link(at, m[1])); (w.see || []).forEach(x => link(at, x[0])); (w.next || []).forEach(x => ids.has(x) || wrong.push(`${at}: next يذكر ${x} وليس في المكتبة`)); });
[...JSON.stringify(S.MYTHS).matchAll(/\[\[([a-z]+:[^\]|]+)\|/g)].forEach(m => link('MYTHS', m[1]));

if (warn.length) console.log('الأفلام، للمراجعة:\n  ' + warn.join('\n  '));
if (wrong.length) { console.error('لم يُكتب فهرس الأفلام:\n  ' + [...new Set(wrong)].join('\n  ')); process.exit(1); }

/* ---------- الكتابة ---------- */
const rows = all.sort((a, b) => a.w.y - b.w.y || (a.w.id < b.w.id ? -1 : 1)).map(({ w, si, fi }) => { const r = [w.id, w.k, w.ar, w.orig ? w.orig[1] : '', w.y, w.y2 || 0, w.dir, si, fi, w.line, w.t || 0, w.when, w.tr, w.fam, w.sit, w.eps || 0, w.len, w.at[0][1], w.at[0][2], w.at[0][0], w.co]; return r; });
const out = `/* فهرس «الأفلام والمسلسلات والوثائقيات». تولده الأداة: node tools/search-index.js ، ولا يُعدّل باليد.
   [المعرّف, النوع, العنوان, الأصلي, السنة, آخر سنة, المخرج, رقم الرف, رقم الملف فيه, السطر, زمن القصة, الزمن كما يُقرأ, الصدق, العائلة, دقائق الجلسة, الحلقات, المدة, عرض, طول, الموضع, البلد] */
window.SCREEN_INDEX = [
${rows.map(r => JSON.stringify(r)).join(',\n')}
];
`;
const lines = read(LIST).split('\n').map(l => { const r = l.split('\t'); if (ids.has(r[0])) r[9] = 'مكتوب'; return r.join('\t'); }).join('\n');
const was = has('screen-index.js') ? read('screen-index.js') : '';
if (CHECK) { if (was !== out) { console.error('فهرس الأفلام قديم. شغّل الأداة دون --check'); process.exit(1); } }
else { if (was !== out) fs.writeFileSync(path.join(ROOT, 'screen-index.js'), out); if (lines !== read(LIST)) fs.writeFileSync(path.join(ROOT, LIST), lines); }
const of = (k) => all.filter(x => x.w.k === k).length, open = [...cand.values()].filter(r => !ids.has(r[0]) && !/^مرفوض/.test(r[9]));
console.log(`الأفلام والمسلسلات والوثائقيات: ${of('m')} فيلمًا و${of('s')} مسلسلًا و${of('d')} وثائقيًا. وبقي من المرشحين ${open.length}، منها ${open.filter(r => r[8] === '1').length} من الدرجة الأولى.`);
if (STATS) {
    console.log('الرفوف (مكتوب / باقٍ من الأولى / باقٍ من الثانية):'); S.SHELVES.forEach((s, i) => console.log(`  ${s.ar}${s.d ? ' (وثائقي)' : ''}: ${all.filter(x => x.si === i).length} / ${open.filter(r => r[2] === s.id && r[8] === '1').length} / ${open.filter(r => r[2] === s.id && r[8] === '2').length}`));
    const n = all.map(x => x.w.n_).sort((a, b) => a - b); console.log(`كلمات البطاقة: ${n[0]} / ${n[n.length >> 1]} / ${n[n.length - 1]} (الأقل / الوسيط / الأكثر)`);
}
