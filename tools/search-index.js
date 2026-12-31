/* =====================================================================
   أداة فهرس البحث الشامل  ·  hejaili.com
   ---------------------------------------------------------------------
   أمر واحد يحدّث فهارس الموقع كلها، ويُشغّل قبل كل رفع:

       node tools/search-index.js            يحدّث in-depth-index.js ثم فهرس البحث الشامل
       node tools/search-index.js --check    يتحقق وحده، ولا يكتب

   لإضافة قسم جديد إلى البحث، خطوتان:
     1. أضف سطوره في SOURCES داخل search-sources.js. ومثاله في أول ذلك الملف:
            { key: 'poets', ar: 'الشعراء', en: 'Poets', group: 'history', page: 'poets.html', kind: 'شاعر',
              files: ['poets-data.js'],
              cards: (w) => w.POETS.poets.map(p => ({ id: p.id, ar: p.ar, en: p.en, sum: p.sum, body: p })) },
     2. شغّل هذا الأمر.
   والموضوع الجديد في In Depth، والبطاقة الجديدة في قسم موجود، لا يحتاجان إلا إلى الخطوة الثانية.

   إذا وُجد ملف بيانات أو صفحة لها بطاقة ولم تُضف إلى البحث، توقفت الأداة وذكرتها. وما لا يُراد في البحث يُكتب في SKIP أدناه مع سببه.

   ما تكتبه:
     search-index.js   العناوين والأسماء والأوصاف. يُحمّل عند فتح صفحة البحث
     search-more.js    أيام السنة، والأعلام داخل البطاقات، والروابط بين الأقسام. يُحمّل بعده مباشرة
     search-years.js   السنوات. يُحمّل عند البحث بسنة
   ولا تُعدّل باليد. ولا تقرأ الأداة شيئًا من البيانات الشخصية، فهي في جهاز صاحب الموقع لا في المستودع.
   ===================================================================== */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), zlib = require('zlib'), { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..'), CHECK = process.argv.includes('--check');
// أقصى ما يُحمّل عند أول بحث، مضغوطًا
const LIMIT = 500 * 1024;
const SKIP = {
    'index.html': 'الصفحة الرئيسية', 'history.html': 'صفحة تجمع الأقسام، وأقسامها في البحث', 'islamic.html': 'صفحة تجمع الأقسام، وأقسامها في البحث',
    'notebook.html': 'بيانات شخصية تُقرأ من الجهاز وقت البحث', 'travel.html': 'روابطها في travel-open.html',
    'crusades-map.js': 'رسم الخارطة، ونصوصها في crusades-data.js',
    'login.html': 'صفحة الدخول', 'search.html': 'صفحة البحث نفسها',
    'auth-guard.js': 'برنامج لا بيانات', 'site-sync.js': 'برنامج لا بيانات', 'notebook-clip.js': 'برنامج لا بيانات', 'to-top.js': 'برنامج لا بيانات',
    'search-sources.js': 'برنامج لا بيانات', 'search-button.js': 'برنامج لا بيانات', 'search-jump.js': 'برنامج لا بيانات',
    'search-index.js': 'الفهرس نفسه', 'search-more.js': 'الفهرس نفسه', 'search-years.js': 'الفهرس نفسه'
};

const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8'), has = (f) => fs.existsSync(path.join(ROOT, f));

/* ---------- 1. فهرس In Depth أولًا، وهو أداة مستقلة ---------- */
const dep = spawnSync(process.execPath, [path.join(__dirname, 'in-depth-index.js'), ...(CHECK ? ['--check'] : [])], { encoding: 'utf8' });
process.stdout.write(dep.stdout); process.stderr.write(dep.stderr);
if (dep.status) process.exit(dep.status);

/* ---------- 2. قراءة الأقسام ---------- */
require(path.join(ROOT, 'search-sources.js'));
const S = globalThis.SEARCH_SITE, { fold, foldAll, core, plain, texts, yearsIn, slug, linksIn } = S;
const wrong = [], cards = [], pages = {};

const load = (box, files) => files.forEach(f => vm.runInContext(read(f), box, { filename: f }));
for (const src of S.SOURCES) {
    try {
        const box = vm.createContext({ console }); box.window = box;
        if (src.before) src.before(box);
        load(box, src.files || []);
        const w = src.html ? Object.assign(box, src.read(read(src.html), src.extra && read(src.extra))) : box;
        const list = [];
        if (src.own) list.push(...src.own(w).map(c => ({ ...c, own: 1 })));
        if (src.units) src.units(w).forEach(u => { load(box, u.files); list.push(...u.cards(w)); });
        if (!src.units) list.push(...src.cards(w));
        if (src.days) src.year = src.days(w);
        const seen = new Set();
        list.forEach(c => {
            if (!c.ar || !(c.id || c.u)) wrong.push(`${src.key}: بطاقة بلا اسم أو رابط (${c.id || c.ar})`);
            const u = S.urlOf(src, c), file = u.split(/[?#]/)[0];
            pages[file] = pages[file] ?? has(file);
            if (!pages[file]) wrong.push(`${src.key}: الصفحة ${file} غير موجودة`);
            if (!c.quiet && !c.own && !c.find && seen.has(u)) wrong.push(`${src.key}: رابط مكرر ${u}`);
            seen.add(u); cards.push({ ...c, src });
        });
        if (!list.length) wrong.push(`${src.key}: بلا بطاقات. هل تغيرت بنية بياناته؟`);
    } catch (e) { wrong.push(`${src.key}: ${e.message}`); }
}

/* ---------- 3. ما لم يُضف إلى البحث ---------- */
const used = new Set(S.SOURCES.flatMap(s => [...(s.files || []), ...(s.deep || []), s.html, s.page].filter(Boolean)));
S.SOURCES.filter(s => s.units).forEach(s => { const box = vm.createContext({}); box.window = box; load(box, s.files); s.units(box).forEach(u => u.files.forEach(f => used.add(f))); });
fs.readdirSync(ROOT).filter(f => /\.js$/.test(f) && !/-sw\.js$/.test(f) && !used.has(f) && !SKIP[f]).forEach(f => wrong.push(`${f} ليس في البحث. أضفه إلى قسمه في search-sources.js، أو اكتبه في SKIP مع السبب إن كان برنامجًا لا بيانات`));
const missing = [];
for (const from of ['index.html', 'history.html', 'religions.html', 'islamic.html']) for (const [, f] of read(from).matchAll(/<a href="([\w-]+\.html)"[^>]*class="[^"]*card/g)) {
    if (!has(f)) missing.push(f); else if (!used.has(f) && !SKIP[f]) wrong.push(`${f} لها بطاقة في ${from} وليست في البحث. أضف قسمها في search-sources.js، أو اكتبها في SKIP مع السبب`);
}
if (wrong.length) { console.error('لم يُكتب فهرس البحث:\n  ' + [...new Set(wrong)].join('\n  ')); process.exit(1); }

/* ---------- 4. العناوين والأسماء والأوصاف ---------- */
const cut = (s, n) => { s = plain(s); if (s.length <= n) return s; const t = s.slice(0, n); return t.slice(0, Math.max(t.lastIndexOf(' '), n - 20)).replace(/[،.؛:\s]+$/, '') + '…'; };
const shown = cards.filter(c => !c.quiet && !c.own && !c.src.days), at = new Map(shown.map((c, i) => [c, i]));
const trim = (r) => { while (r.length && (r[r.length - 1] === '' || r[r.length - 1] === undefined)) r.pop(); return r; };
const index = {};
shown.forEach(c => {
    const aka = [...new Set([].concat(c.aka || []).map(plain).filter(a => a && a !== c.ar && a !== c.en))].join('|');
    (index[c.src.key] = index[c.src.key] || []).push(trim([c.u || c.id, plain(c.ar), plain(c.en || ''), aka, cut(c.sum || '', 150), c.kind && c.kind !== c.src.kind ? c.kind : '', c.no || '']));
});

/* ---------- 5. الأعلام داخل البطاقات ---------- */
const names = [], once = new Set();
const depAt = [], depNo = new Map(), depOf = (c) => { const k = c.id; if (!depNo.has(k)) { depNo.set(k, depAt.length); depAt.push(k); } return -1 - depNo.get(k); };   // قسم في In Depth: رقم سالب
const place = (c) => at.has(c) ? at.get(c) : c.src.key === 'in-depth' ? depOf(c) : null;
cards.forEach(c => (c.names || []).forEach(([n, line]) => {
    const name = plain(n), p = place(c), k = p + fold(name);
    if (!name || name.length > 90 || p === null || once.has(k) || fold(name) === fold(c.ar)) return;
    once.add(k); names.push(trim([p, name, cut(line || '', 90)]));
}));

/* ---------- 6. الروابط بين الأقسام، والمذكور في In Depth ---------- */
const refs = [], refNo = new Map(), refOf = (r) => { if (!refNo.has(r)) { refNo.set(r, refs.length); refs.push(r); } return refNo.get(r); };
const known = new Set(shown.map(c => c.ref).filter(Boolean)), of = {}, to = {}, broken = new Set();
shown.forEach((c, i) => {
    if (c.ref) (of[refOf(c.ref)] = of[refOf(c.ref)] || []).push(i);
    const list = [...new Set([...(c.refs || []), ...linksIn(c.body)])].filter(r => r !== c.ref);
    list.filter(r => !known.has(r) && !/^(land|aut):/.test(r)).forEach(r => broken.add(`${c.src.key}/${c.id}: ${r}`));
    const ok = list.filter(r => known.has(r)).map(refOf);
    if (ok.length) to[i] = ok;
});
// ما ورد في كل قسم من أقسام In Depth: برابط صريح، أو بذكر الاسم في نصه
const parts = cards.filter(c => c.src.key === 'in-depth' && c.quiet && !/\/(sum|know|brief)$/.test(c.id)), partText = parts.map(c => ' ' + foldAll(texts(c.body)).join(' ') + ' '), said = {};
const NAMED = /^(city|emp|ppl|civ|trv|land|btl|rev|rel|exp):/;
[...known].filter(r => NAMED.test(r)).forEach(r => {
    const own = shown.filter(c => c.ref === r), type = r.split(':')[0], n = refOf(r), found = [];
    // الاسم كما يُكتب في النص، بلا «ال» وبسوابقه. وما قل عن أربعة أحرف يُكتفى فيه بالروابط
    const forms = [...new Set(own.map(c => fold(S.strip(c.ar))).filter(f => f.replace(/^ال/, '').length > 3 && (type !== 'rel' || f.includes(' '))))];
    // «الدولة العثمانية» تُذكر في النص غالبًا بلفظ العثمانيين
    if (type === 'emp') own.forEach(c => { const k = core(c.ar); if (/ي$/.test(k) && !/ /.test(k) && k.length > 4) forms.push(k + '(?:ون|ين|ه|ات)?'); });
    const re = forms.length ? new RegExp(`(?<= )[وفبكل]{0,2}(?:ال|ل)?(?:${forms.map(f => f.replace(/^ال/, '')).join('|')})(?= )`, 'g') : null;
    parts.forEach((c, i) => { const link = linksIn(c.body).filter(x => x === r).length, times = re ? (partText[i].match(re) || []).length : 0; if (link || times > 1) found.push([link * 4 + times, i]); });
    found.sort((a, b) => b[0] - a[0] || a[1] - b[1]);
    if (found.length) said[n] = found.slice(0, 8).map(([, i]) => -1 - depOf(parts[i]));
});

/* ---------- 7. أيام السنة ---------- */
const O = S.SOURCES.find(s => s.days).year, days = {};
Object.entries(O.days).forEach(([k, d]) => { days[k] = [d.events.map(e => trim([e.y, plain(e.title), e.h || ''])), (d.people || []).map(p => [p.t === 'born' ? 1 : 0, p.y, plain(p.text)])]; });
const hijri = O.hijri.map(h => trim([h.m, h.d, h.h || 0, plain(h.title)]));

/* ---------- 8. السنوات ---------- */
const years = [], twice = new Set();
const put = (c, y1, y2, h1, h2, text, kind) => {
    const p = place(c); if (p === null || (!y1 && !h1)) return;
    const row = trim([p, y1 || 0, y2 && y2 !== y1 ? y2 : 0, h1 || 0, h2 && h2 !== h1 ? h2 : 0, kind === 'e' ? '' : kind, cut(text, 160)]), k = JSON.stringify(row);
    if (!twice.has(k)) { twice.add(k); years.push(row); }
};
cards.filter(c => !c.src.days).forEach(c => (c.years || []).forEach(([when, text, kind = 'e']) => {
    let g = [], h = [];
    if (typeof when === 'number') g = [when];
    else if (Array.isArray(when) && typeof when[0] === 'number') { g = when.slice(0, 2); h = when.slice(2, 4); }
    else [].concat(when).forEach(s => { const y = typeof s === 'number' ? { g: [s], h: [] } : yearsIn(s); g.push(...y.g); h.push(...y.h); });
    if (!g.length && !h.length) return;
    if (kind === 'l') { put(c, g[0], 0, h[0], 0, text, 'b'); if (g.length > 1) put(c, g[g.length - 1], 0, h.length > 1 ? h[h.length - 1] : 0, 0, text, 'd'); return; }
    put(c, g[0], g.length > 1 ? Math.max(...g) : 0, h[0], h.length > 1 ? h[h.length - 1] : 0, text, kind);
}));

/* ---------- 9. ما نصه في الفهرس ---------- */
const inline = {};
S.SOURCES.filter(s => s.inline).forEach(s => { inline[s.key] = shown.filter(c => c.src === s).map(c => [at.get(c), texts(c.body)]); });

/* ---------- الكتابة ---------- */
const note = (what) => `/* ${what}. لا يُعدّل باليد. يُنشأ بالأمر:  node tools/search-index.js */\n`;
const rows = (o) => '{\n' + Object.entries(o).map(([k, l]) => `${JSON.stringify(k)}:[\n${l.map(r => JSON.stringify(r)).join(',\n')}\n]`).join(',\n') + '\n}';
const files = {
    'search-index.js': note('فهرس البحث: عناوين البطاقات وأسماؤها وأوصافها') + `window.SEARCH_INDEX = ${rows(index)};\n`,
    'search-more.js': note('فهرس البحث: أيام السنة، والأعلام داخل البطاقات، والروابط بين الأقسام') + `window.SEARCH_MORE = {\n"names":[\n${names.map(r => JSON.stringify(r)).join(',\n')}\n],\n"dep":${JSON.stringify(depAt)},\n"refs":${JSON.stringify(refs)},\n"of":${JSON.stringify(of)},\n"to":${JSON.stringify(to)},\n"said":${JSON.stringify(said)},\n"days":{\n${Object.entries(days).map(([k, d]) => `${JSON.stringify(k)}:${JSON.stringify(d)}`).join(',\n')}\n},\n"hijri":${JSON.stringify(hijri)},\n"inline":${JSON.stringify(inline)}\n};\n`,
    'search-years.js': note('فهرس البحث: السنوات') + `window.SEARCH_YEARS = [\n${years.map(r => JSON.stringify(r)).join(',\n')}\n];\n`
};
const gz = (s) => zlib.gzipSync(s, { level: 6 }).length, kb = (n) => Math.round(n / 1024) + ' كيلوبايت';
const first = ['search-sources.js', 'in-depth-topics.js', 'in-depth-index.js'].reduce((n, f) => n + gz(read(f)), 0) + gz(files['search-index.js']) + gz(files['search-more.js']);
const old = Object.keys(files).filter(f => !has(f) || read(f) !== files[f]);

if (CHECK && old.length) { console.log(`فهرس البحث قديم (${old.join('، ')}). حدّثه بالأمر: node tools/search-index.js`); process.exit(1); }
if (!CHECK) old.forEach(f => fs.writeFileSync(path.join(ROOT, f), files[f]));
console.log(`${old.length ? 'كُتب فهرس البحث' : 'فهرس البحث محدّث'}: ${shown.length} بطاقة، و${names.length} من الأعلام داخلها، و${years.length} سطرًا في السنوات، و${Object.values(days).reduce((n, d) => n + d[0].length, 0)} حدثًا في الأيام.`);
console.log(`يُحمّل عند أول بحث: ${kb(first)} مضغوطة، ومع السنوات ${kb(first + gz(files['search-years.js']))}.`);
if (first > LIMIT) console.log(`تنبيه: تجاوز ما يُحمّل عند أول بحث ${kb(LIMIT)}. قسّم الفهرس: انقل أكبر أقسامه إلى ملف يُحمّل بعده.`);
if (broken.size) console.log(`روابط داخل الأقسام إلى بطاقات غير موجودة، ولا تؤثر في البحث (${broken.size}): ${[...broken].slice(0, 6).join('، ')}`);
if (missing.length) console.log('بطاقات بلا صفحة في المستودع، فلم تُدرج: ' + [...new Set(missing)].join('، '));
