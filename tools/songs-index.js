/* =====================================================================
   فهرس «الأغاني»  ·  hejaili.com
   ---------------------------------------------------------------------
       node tools/songs-index.js            يفحص الأغاني كلها، ثم يكتب songs-index.js
       node tools/songs-index.js --check    يفحص وحده، ولا يكتب
       node tools/songs-index.js --stats    يطبع التوزيع، وما ينقص كل بطاقة

   يستدعيه tools/search-index.js تلقائيًا، فالأمر الواحد يكفي.
   ويتوقف إذا وجد: معرّفًا مكررًا، أو حقلًا ناقصًا أو غير معروف، أو أغنية محمية فيها نص، أو نصًا بلا مصدر، أو قصة بلا درجة،
   أو رابطًا لا يوجد، أو أغنية ليست في tools/songs-candidates.tsv بحال done، أو ملفًا أكبر من الحد.
   ===================================================================== */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), CHECK = process.argv.includes('--check'), STATS = process.argv.includes('--stats'), MAX = 420 * 1024;
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8'), has = (f) => fs.existsSync(path.join(ROOT, f));
const box = vm.createContext({ console }); box.window = box;
const load = (f) => vm.runInContext(read(f), box, { filename: f });
['songs-data.js', 'songs-people.js', 'songs-baligh.js', 'songs-folk.js', 'songs-stories.js'].forEach(load);
const S = box.SONGS, P = box.SONGS_PEOPLE, B = box.SONGS_BALIGH, wrong = [], all = [], ids = new Map();
const NEED = ['id', 'ar', 'c', 'l', 'm', 's', 'line', 'story', 'tune', 'fx'], KNOWN = new Set([...NEED, 'en', 'y', 'ca', 'date', 'mq', 'form', 'rh', 'len', 'on', 'cp', 'mean', 'words', 'txt', 'poem', 'dis', 'hear', 'see']);
const RESERVED = new Set([...S.TABS.map(t => t[0]), 'who', 'story', ...S.SHELVES.map(s => 'shelf-' + s.id)]);
const listed = new Set();
S.SHELVES.forEach((s, si) => s.files.forEach((f, fi) => {
    listed.add(f); if (!has(f)) return wrong.push(`${f}: في SHELVES ولا وجود له`);
    if (fs.statSync(path.join(ROOT, f)).size > MAX) wrong.push(`${f}: تجاوز 400 كيلوبايت. ابدأ ملفًا جديدًا في الرف`);
    try { load(f); } catch (e) { return wrong.push(`${f}: ${e.message}`); }
    (box.SONGS_FILES[f] || (wrong.push(`${f}: لم يملأ SONGS_FILES`), [])).forEach(x => all.push({ x, f, si, fi }));
}));
fs.readdirSync(ROOT).filter(f => /^songs-.+-\d+\.js$/.test(f) && !listed.has(f)).forEach(f => wrong.push(`${f}: ليس في SHELVES`));

const who = new Set(P.map(p => p.id)); if (who.size !== P.length) wrong.push('songs-people.js: معرّف مكرر');
P.forEach(p => { ['ar', 'r', 'c', 'line', 'bio'].forEach(k => p[k] && p[k].length || wrong.push(`who/${p.id}: ينقصه ${k}`)); S.COUNTRIES[p.c] || wrong.push(`who/${p.id}: بلد غير معروف`); });
const cand = {}; if (has('tools/songs-candidates.tsv')) read('tools/songs-candidates.tsv').split('\n').slice(1).filter(Boolean).forEach((l, i) => { const c = l.split('\t'); if (c.length !== 11) wrong.push(`songs-candidates.tsv سطر ${i + 2}: ${c.length} خانة لا 11`); if (cand[c[0]]) wrong.push(`songs-candidates.tsv: ${c[0]} مكرر`); cand[c[0]] = c[10]; });
all.forEach(({ x, f }) => {
    const at = `${f} / ${x.id}`;
    NEED.forEach(k => { const v = x[k]; if (v === undefined || v === '' || (Array.isArray(v) && !v.length && k !== 'l')) wrong.push(`${at}: ينقصه ${k}`); });
    Object.keys(x).forEach(k => KNOWN.has(k) || wrong.push(`${at}: حقل غير معروف ${k}`));
    if (!/^[a-z0-9-]+$/.test(x.id) || RESERVED.has(x.id)) wrong.push(`${at}: معرّف محجوز أو فيه غير الحروف اللاتينية الصغيرة`);
    if (ids.has(x.id)) wrong.push(`${at}: معرّف مكرر، وهو في ${ids.get(x.id)}`); ids.set(x.id, f);
    if (!Number.isInteger(x.y)) wrong.push(`${at}: السنة ليست رقمًا. اكتب 0 إن لم تُعرف`);
    S.COUNTRIES[x.c] || wrong.push(`${at}: بلد غير معروف ${x.c}`); if (x.mq) S.MAQAMS[x.mq] || wrong.push(`${at}: مقام غير معروف ${x.mq}`); if (x.hear) S.CHANNELS[x.hear] || wrong.push(`${at}: قناة غير معروفة ${x.hear}`);
    [...x.l, ...x.m, ...x.s].forEach(p => /^[a-z-]+$/.test(p) && !who.has(p) && wrong.push(`${at}: ${p} ليس في songs-people.js`));
    x.story.forEach(s => S.GRADES[s[0]] && s[1] || wrong.push(`${at}: قصة بلا درجة`));
    if (x.cp && x.txt) wrong.push(`${at}: كلماتها محمية وفيها نص. احذف txt واكتب mean`);
    if (!x.txt && !x.mean) wrong.push(`${at}: لا نص ولا معنى`);
    if (x.txt && !(x.txt.src && x.txt.v && x.txt.v.length)) wrong.push(`${at}: نص بلا مصدر`);
    if (Object.keys(cand).length && cand[x.id] !== 'done') wrong.push(`${at}: حالها في tools/songs-candidates.tsv ليست done`);
});
Object.keys(cand).forEach(k => cand[k] === 'done' && !ids.has(k) && wrong.push(`songs-candidates.tsv: ${k} حالها done ولا بطاقة لها`));
const uniq = (list, name) => { const s = new Set(list.map(x => x.id)); if (s.size !== list.length) wrong.push(`${name}: معرّف مكرر`); return s; };
const folk = uniq(box.SONGS_FOLK.list, 'songs-folk.js'), story = uniq(box.SONGS_STORIES.list, 'songs-stories.js');
box.SONGS_FOLK.list.forEach(k => box.SONGS_FOLK.GROUPS.some(g => g[0] === k.g) || wrong.push(`folk/${k.id}: منطقة غير معروفة`)); box.SONGS_STORIES.list.forEach(k => box.SONGS_STORIES.TYPES[k.t] && S.GRADES[k.g] && k.so || wrong.push(`story/${k.id}: نوع أو درجة أو خلاصة ناقصة`));
const seen = new Set(); B.LOG.forEach(r => { const k = r[0] + r[1]; if (seen.has(k)) wrong.push(`سجل بليغ: ${r[0]} مكررة`); seen.add(k); [r[1], r[3]].forEach(p => /^[a-z-]+$/.test(p) && !who.has(p) && wrong.push(`سجل بليغ / ${r[0]}: ${p} ليس في songs-people.js`)); if (r[6] && !ids.has(r[6])) wrong.push(`سجل بليغ / ${r[0]}: لا بطاقة باسم ${r[6]}`); if (![1, 2].includes(r[5])) wrong.push(`سجل بليغ / ${r[0]}: عدد المصادر`); });
B.poets.forEach(p => who.has(p[0]) || wrong.push(`شعراء بليغ: ${p[0]}`));

/* الروابط */
const poems = has('poems-index.js') ? read('poems-index.js') : '', cities = read('cities-data.js'), battles = read('battles-data.js'), topics = read('in-depth-topics.js'), heads = read('in-depth-index.js');
const idIn = (t, id) => new RegExp(`id"?: ?["']${id}["']`).test(t), parts = new Set([...B.life, ...B.style].map(x => x.id).concat('life', 'style', 'log', 'poets', 'screen', 'cards'));
const ok = (k, id) => k === 'song' ? ids.has(id) : k === 'who' ? who.has(id) : k === 'folk' ? folk.has(id) : k === 'story' ? story.has(id) : k === 'poem' ? poems.includes(`["${id}"`) : k === 'city' ? idIn(cities, id) : k === 'btl' ? idIn(battles, id)
    : k === 'in' ? (([t, h]) => idIn(topics, t) && (!h || heads.includes(`["${h}"`)))(id.split('/')) : k === 'page' ? has(id.split('#')[0]) && (!id.startsWith('songs.html#baligh/') || parts.has(id.split('/')[1])) : false;
const links = (o, at) => { const t = JSON.stringify(o); for (const [, k, id] of t.matchAll(/\[\[([a-z]+):([^\]|]+)\|/g)) ok(k, id) || wrong.push(`${at}: رابط لا يوجد ${k}:${id}`); (o.see || []).forEach(([l]) => { const i = l.indexOf(':'); ok(l.slice(0, i), l.slice(i + 1)) || wrong.push(`${at}: رابط لا يوجد ${l}`); }); if (o.poem) ok('poem', o.poem) || wrong.push(`${at}: قصيدة لا توجد ${o.poem}`); };
all.forEach(({ x }) => links(x, x.id)); P.forEach(p => links(p, 'who/' + p.id)); box.SONGS_FOLK.list.forEach(k => links(k, 'folk/' + k.id)); box.SONGS_STORIES.list.forEach(k => links(k, 'story/' + k.id)); links(B, 'بليغ'); links({ t: S.LAW }, 'LAW');

if (wrong.length) { console.error('لم يُكتب فهرس الأغاني:\n  ' + [...new Set(wrong)].join('\n  ')); process.exit(1); }
if (STATS) {
    const by = (f) => { const n = {}; all.forEach(k => [].concat(f(k.x, k)).forEach(v => { n[v || '—'] = (n[v || '—'] || 0) + 1; })); return Object.entries(n).sort((a, b) => b[1] - a[1]).map(e => e.join(' ')).join('، '); };
    console.log('الرفوف: ' + by((x, k) => S.SHELVES[k.si].ar) + '\nالبلدان: ' + by(x => S.COUNTRIES[x.c]) + '\nالملحنون: ' + by(x => x.m) + '\nالمقامات: ' + by(x => x.mq));
    console.log('بلا شاعر: ' + all.filter(k => !k.x.l.length).map(k => k.x.id).join(' ') + '\nبلا مقام: ' + all.filter(k => !k.x.mq && S.SHELVES[k.si].id !== 'world').map(k => k.x.id).join(' ') + '\nبلا سنة: ' + all.filter(k => !k.x.y).map(k => k.x.id).join(' '));
}
const trim = (r) => { while (r.length && (r[r.length - 1] === '' || r[r.length - 1] === undefined)) r.pop(); return r; };
const out = `/* فهرس «الأغاني». تولده الأداة: node tools/search-index.js ، ولا يُعدّل باليد.\n   [المعرّف, العنوان, السنة, تقريبية, البلد, الشعراء, الملحنون, المغنون, المقام, رقم الرف, رقم الملف فيه, السطر, السنة كما تُقرأ, العنوان بلغته] */\nwindow.SONGS_INDEX = [\n${all.map(({ x, si, fi }) => JSON.stringify(trim([x.id, x.ar, x.y, x.ca || 0, x.c, x.l, x.m, x.s, x.mq || '', si, fi, x.line, x.date || '', x.en || '']))).join(',\n')}\n];\n`;
const old = has('songs-index.js') ? read('songs-index.js') : '';
if (CHECK) { if (old !== out) { console.error('songs-index.js قديم. شغّل: node tools/search-index.js'); process.exit(1); } } else if (old !== out) fs.writeFileSync(path.join(ROOT, 'songs-index.js'), out);
console.log(`الأغاني: ${all.length} بطاقة، و${P.length} علمًا، و${B.LOG.length} لحنًا في سجل بليغ (${B.LOG.filter(r => r[5] > 1).length} من مصدرين)، و${folk.size} فنًا، و${story.size} قصة. ${Object.values(cand).filter(v => v !== 'done').length} تنتظر الكتابة.`);
