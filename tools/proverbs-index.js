/* =====================================================================
   فهرس «الحكم والأمثال»  ·  hejaili.com
   ---------------------------------------------------------------------
       node tools/proverbs-index.js            يفحص البطاقات، ثم يكتب proverbs-index.js
       node tools/proverbs-index.js --check    يفحص وحده، ولا يكتب
       node tools/proverbs-index.js --stats    يطبع التوزيع، وما بقي في قائمة المرشحين

   يستدعيه tools/search-index.js تلقائيًا، فالأمر الواحد يكفي.
   ويتوقف إذا وجد: حقلًا ناقصًا أو غير معروف، أو معرّفًا أو نصًا مكررًا، أو مثلًا غير عربي بلا نص بلغته، أو رابطًا لا يوجد،
   أو مقابلًا أو نقيضًا أو موقفًا يشير إلى بطاقة لا توجد.
   ===================================================================== */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), CHECK = process.argv.includes('--check'), STATS = process.argv.includes('--stats'), MAX = 420 * 1024;
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8'), has = (f) => fs.existsSync(path.join(ROOT, f));
const box = vm.createContext({ console }); box.window = box; const load = (f) => vm.runInContext(read(f), box, { filename: f });
['proverbs-data.js', 'proverbs-shelves.js', 'proverbs-same.js', 'proverbs-opposites.js', 'proverbs-said.js', 'proverbs-situations.js'].forEach(load);
const P = box.PROVERBS, SH = box.PROVERBS_SHELVES, wrong = [], warn = [], all = [], ids = new Map(), texts = new Map(), listed = new Set();
const fold = (s) => String(s || '').replace(/[\u064b-\u0652\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const NEED = ['id', 'ar', 'm', 'th', 'src'], KNOWN = new Set([...NEED, 'when', 'na', 'wd', 'note', 'var', 'ls', 'see', 'story', 'g', 'gw', 'ex', 'o', 'l', 'tr', 'im', 'by', 'b', 'old']);
const RESERVED = new Set([...P.TABS.map(t => t[0]), 'picks', 'theme']);
SH.forEach((s, si) => s.files.forEach((f, fi) => {
    listed.add(f); if (!has(f)) return wrong.push(`${f}: في proverbs-shelves.js وليس في المستودع`);
    if (fs.statSync(path.join(ROOT, f)).size > MAX) wrong.push(`${f}: تجاوز 400 كيلوبايت. ابدأ ملفًا جديدًا في الرف`);
    try { load(f); } catch (e) { return wrong.push(`${f}: ${e.message}`); }
    const list = (box.PROVERBS_FILES || {})[f]; if (!Array.isArray(list)) return wrong.push(`${f}: لم يملأ PROVERBS_FILES['${f}']`);
    list.forEach(p => all.push({ p, s, si, fi, f }));
}));
fs.readdirSync(ROOT).filter(f => /^proverbs-.+-\d+\.js$/.test(f) && !listed.has(f)).forEach(f => wrong.push(`${f}: ليس في proverbs-shelves.js`));
all.forEach(({ p, s, f }) => {
    const at = `${f} / ${p.id}`, bad = (m) => wrong.push(`${at}: ${m}`), na = p.na || s.na;
    [...NEED, ...(s.w ? ['by', 'b', 'old'] : ['when']), ...(p.story ? ['g', 'gw', 'ex'] : [])].forEach(k => { const v = p[k]; if (v === undefined || v === '' || (Array.isArray(v) && !v.length)) bad(`ينقصه ${k}`); });
    Object.keys(p).forEach(k => KNOWN.has(k) || bad(`حقل غير معروف ${k}`));
    if (!/^[a-z0-9-]+$/.test(p.id || '') || RESERVED.has(p.id) || /^(shelf|o|w)-/.test(p.id)) bad('المعرّف بحروف لاتينية صغيرة وشرطات، وليس محجوزًا');
    if (ids.has(p.id)) bad(`معرّف مكرر، وهو في ${ids.get(p.id)}`); ids.set(p.id, f); const k = fold(p.ar); if (texts.has(k)) bad(`نصه هو نص ${texts.get(k)}`); texts.set(k, p.id);
    if (!P.NATIONS[na]) return bad(`أمة غير معروفة ${na}`); (p.th || []).forEach(x => P.THEMES[x] || bad(`موضوع غير معروف ${x}`)); (p.ls || []).forEach(x => P.PICKS[x] && x !== 'short' || bad(`مختارات غير معروفة ${x}`));
    if (p.g && !P.GRADES[p.g]) bad(`درجة ${p.g}`); if (p.b && !P.BYS[p.b]) bad(`نسبة ${p.b}`);
    if (!P.NATIONS[na][1] && !['sux', 'egy'].includes(p.l) && !(p.o && P.LANGS[p.l])) bad('ينقصه النص بلغته o ورمزها l'); if (p.o && !P.LANGS[p.l]) bad(`لغة ${p.l}`);
    if ((p.src || []).some(x => /^[a-z]{3}( |$)/.test(x) && !P.BOOKS[x.slice(0, 3)])) bad(`رمز كتاب غير معروف في src: ${p.src}`);
    if ((p.m || '').length > 170) warn.push(`${at}: المعنى طويل (${p.m.length})`);
});
/* الروابط */
const CACHE = {}, known = (k, id) => {
    if (k === 'pr') return ids.has(id); if (k === 'said') return box.PROVERBS_SAID.some(x => x.id === id); if (k === 'page') return has(id.split(/[#?]/)[0]);
    const F = { btl: 'battles-data.js', emp: 'empires-data.js', city: 'cities-data.js', ppl: 'peoples-data.js', civ: 'civilizations-data.js', trv: 'travelers-data.js', in: 'in-depth-topics.js', atlas: ['atlas-prophets.js', 'atlas-companions.js', 'atlas-conquests.js'], cru: ['crusades-data.js', 'crusades-battles.js', 'crusades-more.js'], rel: 'religions-data.js', taj: 'taj-index.js', book: 'books-index.js', poem: 'poems-index.js', poet: 'poems-poets.js', lin: fs.readdirSync(ROOT).filter(x => /^lineages-.*\.js$/.test(x)) }[k]; if (!F) return false;
    const t = CACHE[k] || (CACHE[k] = [].concat(F).map(read).join('\n')), x = id.split('/').pop(); return t.includes(`["${x}"`) || new RegExp(`id["']?: ?["']${x}["']`).test(t) || t.includes(`'${x}'`);
};
const scan = (where, o, see = []) => [...[...JSON.stringify(o).matchAll(/\[\[([a-z]+):([^\]|]+)\|/g)].map(m => m[1] + ':' + m[2]), ...see].forEach(r => { const i = r.indexOf(':'); if (!known(r.slice(0, i), r.slice(i + 1))) wrong.push(`${where}: رابط لا يوجد ${r}`); });
all.forEach(({ p, f }) => scan(`${f} / ${p.id}`, p, (p.see || []).map(x => x[0])));
const uniq = (n, l) => { const s = new Set(); l.forEach(x => { if (s.has(x.id)) wrong.push(`${n}: معرّف مكرر ${x.id}`); s.add(x.id); scan(`${n} / ${x.id}`, x); }); }, there = (n, id) => ids.has(id) || wrong.push(`${n}: لا بطاقة باسم ${id}`);
uniq('proverbs-same.js', box.PROVERBS_SAME); box.PROVERBS_SAME.forEach(g => { if (!(g.ar && g.d)) wrong.push(`proverbs-same.js / ${g.id}: ناقص`); g.of.forEach(x => there(`proverbs-same.js / ${g.id}`, x)); });
uniq('proverbs-opposites.js', box.PROVERBS_OPP); box.PROVERBS_OPP.forEach(o => { if (!(o.t && o.wa && o.wb)) wrong.push(`proverbs-opposites.js / ${o.id}: ناقص`); [o.a, o.b].forEach(x => there(`proverbs-opposites.js / ${o.id}`, x)); });
uniq('proverbs-said.js', box.PROVERBS_SAID); box.PROVERBS_SAID.forEach(x => { if (!(x.q && x.as && x.t && x.src && ['hadith', 'arab', 'west', 'folk'].includes(x.k))) wrong.push(`proverbs-said.js / ${x.id}: ناقص`); });
uniq('proverbs-situations.js', box.PROVERBS_SIT); const sits = {}; box.PROVERBS_SIT.forEach(s => { if (!(s.ar && s.icon && s.d)) wrong.push(`proverbs-situations.js / ${s.id}: ناقص`); s.of.forEach(x => { there(`proverbs-situations.js / ${s.id}`, x[0]); (sits[x[0]] = sits[x[0]] || []).push(s.id); }); });
if (wrong.length) { console.error(`الحكم والأمثال: لم يُكتب الفهرس:\n  ${wrong.join('\n  ')}`); process.exit(1); }
const kind = (x) => x.s.w ? 'w' : x.p.story ? 'q' : 's', trim = (r) => { while (r.length && !r[r.length - 1]) r.pop(); return r; };
const rows = all.map(x => JSON.stringify(trim([x.p.id, x.p.ar, x.p.m.replace(/\[\[[^|]*\|([^\]]*)\]\]/g, '$1').replace(/\*\*/g, ''), x.si, x.fi, kind(x), x.p.na || x.s.na, x.p.th.join(' '), (x.p.by || '').replace(/\[\[[^|]*\|([^\]]*)\]\]/g, '$1'), (x.p.ls || []).join(' '), (sits[x.p.id] || []).join(' ')])));
const out = `/* فهرس «الحكم والأمثال». تولده الأداة: node tools/search-index.js ، ولا يُعدّل باليد.\n   [المعرّف, النص, المعنى, رقم الرف, رقم الملف فيه, نوعه: q له قصة وs قصير وw حكمة, الأمة, الموضوعات, القائل, المختارات, المواقف] */\nwindow.PROVERBS_INDEX = [\n${rows.join(',\n')}\n];\nwindow.PROVERBS_SITS = ${JSON.stringify(Object.fromEntries(box.PROVERBS_SIT.map(s => [s.id, s.ar])))};\n`;
if (!CHECK && (!has('proverbs-index.js') || read('proverbs-index.js') !== out)) fs.writeFileSync(path.join(ROOT, 'proverbs-index.js'), out);
if (CHECK && (!has('proverbs-index.js') || read('proverbs-index.js') !== out)) { console.error('proverbs-index.js قديم. شغّل: node tools/search-index.js'); process.exit(1); }
const n = (k) => all.filter(x => kind(x) === k).length;
console.log(`الحكم والأمثال: ${all.length} بطاقة (${n('q')} بقصة، و${n('s')} قصيرًا، و${n('w')} حكمة)، و${box.PROVERBS_SAME.length} معنى مشتركًا، و${box.PROVERBS_OPP.length} متناقضًا، و${box.PROVERBS_SAID.length} قولًا في Who Said It، و${box.PROVERBS_SIT.length} موقفًا. الفهرس ${Math.round(Buffer.byteLength(out) / 1024)} كيلوبايت`);
if (warn.length) console.log('تنبيه:\n  ' + warn.join('\n  '));
if (STATS) {
    const cand = has('tools/proverbs-candidates.tsv') ? read('tools/proverbs-candidates.tsv').split('\n').filter(l => l && l[0] !== '#').map(l => l.split('\t')) : [], left = (s, d) => cand.filter(r => r[1] === s && r[7] === d && /^مرشح/.test(r[8])).length;
    console.log('الرفوف (مكتوب / باقٍ من الدرجة 1 / من 2): ' + SH.map((s, i) => `${s.ar} ${all.filter(x => x.si === i).length}/${left(s.id, '1')}/${left(s.id, '2')}`).join('، '));
    const count = (f) => { const c = {}; all.forEach(x => [].concat(f(x)).forEach(k => { c[k] = (c[k] || 0) + 1; })); return Object.entries(c).sort((a, b) => b[1] - a[1]).map(x => x.join(' ')).join('، '); };
    console.log('الأمم: ' + count(x => P.NATIONS[x.p.na || x.s.na][0])); console.log('الموضوعات: ' + count(x => x.p.th.map(t => P.THEMES[t][0])));
}
