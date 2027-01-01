/* =====================================================================
   أداة فهرس البحث الشامل  ·  hejaili.com
   ---------------------------------------------------------------------
   أمر واحد يحدّث فهارس الموقع كلها، ويُشغّل قبل كل رفع:

       node tools/search-index.js            يحدّث in-depth-index.js وtaj-index.js وbooks-index.js وpoems-index.js وproverbs-index.js وspeeches-index.js وwit-index.js وsongs-index.js وscreen-index.js وbrands-index.js ثم فهرس البحث الشامل
       node tools/search-index.js --check    يتحقق وحده، ولا يكتب

   لإضافة قسم جديد إلى البحث، خطوتان:
     1. أضف سطوره في SOURCES داخل search-sources.js. ومثاله في أول ذلك الملف:
            { key: 'poets', ar: 'الشعراء', en: 'Poets', group: 'history', page: 'poets.html', kind: 'شاعر',
              files: ['poets-data.js'],
              cards: (w) => w.POETS.poets.map(p => ({ id: p.id, ar: p.ar, en: p.en, sum: p.sum, body: p })) },
     2. شغّل هذا الأمر.
   والموضوع الجديد في In Depth، والبطاقة الجديدة في قسم موجود، لا يحتاجان إلا إلى الخطوة الثانية.

   إذا وُجد ملف بيانات أو صفحة لها بطاقة ولم تُضف إلى البحث، توقفت الأداة وذكرتها. وما لا يُراد في البحث يُكتب في SKIP أدناه مع سببه.

   ما تكتبه، بترتيب تحميله في search.html:
     search-index.js   العناوين: الرابط والأسماء والنوع والرقم. وبه تظهر أول نتيجة
     search-late.js    عناوين الأقسام الكبيرة، وتُحمّل بعد أول نتيجة. تختارها الأداة بنفسها، انظر GOAL أدناه
     search-sums.js    أوصاف البطاقات
     search-more.js    أيام السنة، والأعلام داخل البطاقات، والروابط بين الأقسام
     search-years.js   السنوات. يُحمّل عند البحث بسنة
   الثلاثة الأخيرة تشير إلى البطاقة برقم ترتيبها في الأول. لذلك في أول كل ملف رقم نسخة واحد يُحسب من محتواها كلها،
   فإن اختلف في المتصفح ملفان، لأن أحدهما نسخة قديمة محفوظة، أعادت الصفحة تحميلها.
   ولا تُعدّل باليد. ولا تقرأ الأداة شيئًا من البيانات الشخصية، فهي في جهاز صاحب الموقع لا في المستودع.
   ===================================================================== */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), zlib = require('zlib'), crypto = require('crypto'), { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..'), CHECK = process.argv.includes('--check');
// أقصى الحجم مضغوطًا: ما يُحمّل قبل ظهور أول نتيجة، ثم كل ملف يُحمّل بعده. ومن تجاوزه يُقسَّم، ولا يُرفع الحد
const LIMIT = { first: 250 * 1024, later: 400 * 1024 };
// الهدف لما يُحمّل قبل أول نتيجة. إذا تجاوزه نقلت الأداة أكبر الأقسام إلى search-late.js، واحدًا بعد آخر، حتى يعود تحته.
// فلا يُحسب حجم عند إضافة بطاقات. وlate: true في search-sources.js يبقى لمن أراد نقل قسم بعينه. ومواضيع In Depth وعناوين أقسامها تظهر مع أول نتيجة دائمًا، من ملفيها
const GOAL = 170 * 1024;
const SKIP = {
    'fasting-rules.js': 'حساب الصوم والمشي، برنامج لا بيانات. وصفحته fasting.html في البحث، وما يُسجل فيها لا يدخله',
    'budget-rules.js': 'حساب الميزانية، برنامج لا بيانات. وصفحته budget.html في البحث باسمها وحده، وما يُسجل فيها لا يدخله',
    'hadith-search.js': 'محرك البحث في الحديث. والأحاديث تُبحث في hadith.html وحدها',
    'index.html': 'الصفحة الرئيسية', 'history.html': 'صفحة تجمع الأقسام، وأقسامها في البحث', 'islamic.html': 'صفحة تجمع الأقسام، وأقسامها في البحث',
    'reading.html': 'مدة القراءة، وبياناتها في جهاز صاحبها', 'reading-rules.js': 'برنامج لا بيانات', 'reading-time.js': 'برنامج لا بيانات',
    'notebook.html': 'بيانات شخصية تُقرأ من الجهاز وقت البحث', 'travel.html': 'روابطها في travel-open.html',
    'crusades-map.js': 'رسم الخارطة، ونصوصها في crusades-data.js', 'lineages-map.js': 'رسم الخارطة، ونصوصها في lineages-ancient.js', 'lineages-map-wide.js': 'رسم الخارطة الواسعة، ونصوصها في lineages-migrations.js', 'lineages-map-world.js': 'رسم خارطة العالم، ونصوصها في lineages-world-pages.js',
    'literature.html': 'صفحة تجمع الأقسام، وأقسامها في البحث', 'entertainment.html': 'صفحة تجمع الأقسام، وأقسامها في البحث', 'economy.html': 'صفحة تجمع الفروع، وفروعها في البحث', 'saudi-economy-map.js': 'رسم خارطة المناطق، وبطاقاتها في saudi-economy-today.js', 'taj-map.js': 'رسم الخارطة، ومواضعها في ملفات الرسائل', 'taj-index.js': 'فهرس تولده tools/taj-index.js، ورسائله في البحث من ملفاتها', 'books-index.js': 'فهرس تولده tools/books-index.js، وكتبه في البحث من ملفاتها', 'poems-index.js': 'فهرس تولده tools/poems-index.js، وقصائده في البحث من ملفاتها', 'speeches-index.js': 'فهرس تولده tools/speeches-index.js، وخطبه في البحث من ملفاتها', 'proverbs-index.js': 'فهرس تولده tools/proverbs-index.js، وأمثاله في البحث من ملفاتها', 'wit-index.js': 'فهرس تولده tools/wit-index.js، ونوادره في البحث من ملفاتها',
    'brands-index.js': 'فهرس تولده tools/brands-index.js، وبطاقاته في البحث من ملفاتها',
    'screen-index.js': 'فهرس تولده tools/screen-index.js، وأعماله في البحث من ملفاتها',
    'songs-index.js': 'فهرس تولده tools/songs-index.js، وأغانيه في البحث من ملفاتها',
    'login.html': 'صفحة الدخول', 'search.html': 'صفحة البحث نفسها',
    'auth-guard.js': 'برنامج لا بيانات', 'site-sync.js': 'برنامج لا بيانات', 'notebook-clip.js': 'برنامج لا بيانات', 'to-top.js': 'برنامج لا بيانات',
    'search-sources.js': 'برنامج لا بيانات', 'search-button.js': 'برنامج لا بيانات', 'search-jump.js': 'برنامج لا بيانات',
    'search-index.js': 'الفهرس نفسه', 'search-late.js': 'الفهرس نفسه', 'search-sums.js': 'الفهرس نفسه', 'search-more.js': 'الفهرس نفسه', 'search-years.js': 'الفهرس نفسه'
};

const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8'), has = (f) => fs.existsSync(path.join(ROOT, f));

/* ---------- 1. فهرس In Depth أولًا، وهو أداة مستقلة ---------- */
const dep = spawnSync(process.execPath, [path.join(__dirname, 'in-depth-index.js'), ...(CHECK ? ['--check'] : [])], { encoding: 'utf8' });
process.stdout.write(dep.stdout); process.stderr.write(dep.stderr);
if (dep.status) process.exit(dep.status);
// ثم فهرس «تاج الرسائل»، وهو أداة مستقلة تفحص الرسائل قبل كتابته
const taj = spawnSync(process.execPath, [path.join(__dirname, 'taj-index.js'), ...(CHECK ? ['--check'] : [])], { encoding: 'utf8' });
process.stdout.write(taj.stdout); process.stderr.write(taj.stderr);
if (taj.status) process.exit(taj.status);

// ثم فهرس «الكتب»، بالطريقة نفسها
const bks = spawnSync(process.execPath, [path.join(__dirname, 'books-index.js'), ...(CHECK ? ['--check'] : [])], { encoding: 'utf8' });
process.stdout.write(bks.stdout); process.stderr.write(bks.stderr);
if (bks.status) process.exit(bks.status);

// ثم فهرس «القصائد والشعراء»، بالطريقة نفسها
const pms = spawnSync(process.execPath, [path.join(__dirname, 'poems-index.js'), ...(CHECK ? ['--check'] : [])], { encoding: 'utf8' });
process.stdout.write(pms.stdout); process.stderr.write(pms.stderr);
if (pms.status) process.exit(pms.status);

// ثم فهرس «الحكم والأمثال»، بالطريقة نفسها
const prv = spawnSync(process.execPath, [path.join(__dirname, 'proverbs-index.js'), ...(CHECK ? ['--check'] : [])], { encoding: 'utf8' });
process.stdout.write(prv.stdout); process.stderr.write(prv.stderr);
if (prv.status) process.exit(prv.status);

// ثم فهرس «الخطب والوصايا»، بالطريقة نفسها
const spc = spawnSync(process.execPath, [path.join(__dirname, 'speeches-index.js'), ...(CHECK ? ['--check'] : [])], { encoding: 'utf8' });
process.stdout.write(spc.stdout); process.stderr.write(spc.stderr);
if (spc.status) process.exit(spc.status);

// ثم فهرس «النوادر والمناظرات»، بالطريقة نفسها
const wit = spawnSync(process.execPath, [path.join(__dirname, 'wit-index.js'), ...(CHECK ? ['--check'] : [])], { encoding: 'utf8' });
process.stdout.write(wit.stdout); process.stderr.write(wit.stderr);
if (wit.status) process.exit(wit.status);

// ثم فهرس «الأغاني»، بالطريقة نفسها
const sng = spawnSync(process.execPath, [path.join(__dirname, 'songs-index.js'), ...(CHECK ? ['--check'] : [])], { encoding: 'utf8' });
process.stdout.write(sng.stdout); process.stderr.write(sng.stderr);
if (sng.status) process.exit(sng.status);

// ثم فهرس «الأفلام والمسلسلات والوثائقيات»، بالطريقة نفسها
const scr = spawnSync(process.execPath, [path.join(__dirname, 'screen-index.js'), ...(CHECK ? ['--check'] : [])], { encoding: 'utf8' });
process.stdout.write(scr.stdout); process.stderr.write(scr.stderr);
if (scr.status) process.exit(scr.status);

// ثم فهرس «العلامات التجارية»، بالطريقة نفسها
const brd = spawnSync(process.execPath, [path.join(__dirname, 'brands-index.js'), ...(CHECK ? ['--check'] : [])], { encoding: 'utf8' });
process.stdout.write(brd.stdout); process.stderr.write(brd.stderr);
if (brd.status) process.exit(brd.status);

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
for (const from of ['index.html', 'history.html', 'literature.html', 'religions.html', 'islamic.html']) for (const [, f] of read(from).matchAll(/<a href="([\w-]+\.html)"[^>]*class="[^"]*card/g)) {
    if (!has(f)) missing.push(f); else if (!used.has(f) && !SKIP[f]) wrong.push(`${f} لها بطاقة في ${from} وليست في البحث. أضف قسمها في search-sources.js، أو اكتبها في SKIP مع السبب`);
}
if (wrong.length) { console.error('لم يُكتب فهرس البحث:\n  ' + [...new Set(wrong)].join('\n  ')); process.exit(1); }

/* ---------- 4. العناوين والأسماء والأوصاف ---------- */
const cut = (s, n) => { s = plain(s); if (s.length <= n) return s; const t = s.slice(0, n); return t.slice(0, Math.max(t.lastIndexOf(' '), n - 20)).replace(/[،.؛:\s]+$/, '') + '…'; };
const live = cards.filter(c => !c.quiet && !c.own && !c.src.days);
const trim = (r) => { while (r.length && (r[r.length - 1] === '' || r[r.length - 1] === undefined)) r.pop(); return r; };
const js = (r) => JSON.stringify(r), rows = (o) => '{\n' + Object.entries(o).map(([k, l]) => `${js(k)}:[\n${l.map(js).join(',\n')}\n]`).join(',\n') + '\n}';
const gz = (s) => zlib.gzipSync(s, { level: 6 }).length, kb = (n) => Math.round(n / 1024) + ' كيلوبايت';
const titles = {};   // صفوف كل قسم
live.forEach(c => {
    const aka = [...new Set([].concat(c.aka || []).map(plain).filter(a => a && a !== c.ar && a !== c.en))].join('|');
    (titles[c.src.key] = titles[c.src.key] || []).push(trim([c.u || c.id, plain(c.ar), plain(c.en || ''), aka, c.kind && c.kind !== c.src.kind ? c.kind : '', c.no || '', cut(c.sum || '', 150) ? '' : 1]));   // آخرها: 1 لما لا وصف له
});
// ما يُؤجل إلى search-late.js: ما عليه late، ثم الأكبر فالأكبر حتى يبلغ الملف الأول هدفه
const late = new Set(S.SOURCES.filter(s => s.late).map(s => s.key)), moved = [], pick = (on) => Object.fromEntries(Object.entries(titles).filter(([k]) => late.has(k) === on));
const base = ['search-sources.js', 'in-depth-topics.js', 'in-depth-index.js'].reduce((n, f) => n + gz(read(f)), 0);
const bySize = Object.keys(titles).filter(k => !late.has(k)).map(k => [k, gz(rows({ [k]: titles[k] }))]).sort((a, b) => b[1] - a[1]);
while (base + gz(rows(pick(false))) > GOAL - 512 && bySize.length > 1) { const [k] = bySize.shift(); late.add(k); moved.push(k); }
const index = pick(false), lateIndex = pick(true);
// أقسام late آخرها، لأن بقية الملفات تشير إلى البطاقة برقمها
const shown = [...live.filter(c => !late.has(c.src.key)), ...live.filter(c => late.has(c.src.key))], at = new Map(shown.map((c, i) => [c, i])), sums = shown.map(c => cut(c.sum || '', 150));   // الوصف في موضع بطاقته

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
const packs = [
    ['search-index.js', 'index', 'عناوين البطاقات وأسماؤها', `window.SEARCH_INDEX = ${rows(index)};\n`],
    ['search-late.js', 'late', 'عناوين الأقسام الكبيرة، وتُحمّل بعد أول نتيجة', `window.SEARCH_LATE = ${rows(lateIndex)};\n`],
    ['search-sums.js', 'sums', 'أوصاف البطاقات، بترتيبها في search-index.js', `window.SEARCH_SUMS = [\n${sums.map(js).join(',\n')}\n];\n`],
    ['search-more.js', 'more', 'أيام السنة، والأعلام داخل البطاقات، والروابط بين الأقسام', `window.SEARCH_MORE = {\n"names":[\n${names.map(js).join(',\n')}\n],\n"dep":${js(depAt)},\n"refs":${js(refs)},\n"of":${js(of)},\n"to":${js(to)},\n"said":${js(said)},\n"days":{\n${Object.entries(days).map(([k, d]) => `${js(k)}:${js(d)}`).join(',\n')}\n},\n"hijri":${js(hijri)},\n"inline":${js(inline)}\n};\n`],
    ['search-years.js', 'years', 'السنوات', `window.SEARCH_YEARS = [\n${years.map(js).join(',\n')}\n];\n`]
];
const version = crypto.createHash('sha256').update(packs.map(p => p[3]).join('')).digest('hex').slice(0, 12);
const files = Object.fromEntries(packs.map(([f, key, what, text]) => [f, `/* فهرس البحث: ${what}. لا يُعدّل باليد. يُنشأ بالأمر:  node tools/search-index.js */\n(window.SEARCH_V = window.SEARCH_V || {}).${key} = "${version}";\n${text}`]));
const first = base + gz(files['search-index.js']);
const later = packs.slice(1).map(([f]) => [f, gz(files[f])]);
const old = Object.keys(files).filter(f => !has(f) || read(f) !== files[f]);

if (CHECK && old.length) { console.log(`فهرس البحث قديم (${old.join('، ')}). حدّثه بالأمر: node tools/search-index.js`); process.exit(1); }
if (!CHECK) old.forEach(f => fs.writeFileSync(path.join(ROOT, f), files[f]));
console.log(`${old.length ? 'كُتب فهرس البحث' : 'فهرس البحث محدّث'}: ${shown.length} بطاقة، و${names.length} من الأعلام داخلها، و${years.length} سطرًا في السنوات، و${Object.values(days).reduce((n, d) => n + d[0].length, 0)} حدثًا في الأيام.`);
console.log(`قبل أول نتيجة: ${kb(first)} مضغوطة، والحد ${kb(LIMIT.first)}. وبعدها: ${later.map(([f, n]) => `${f} ${kb(n)}`).join('، و')}، والحد لكل ملف ${kb(LIMIT.later)}.`);
if (moved.length) console.log(`نُقلت عناوينها تلقائيًا إلى search-late.js، ليبقى الأول تحت ${kb(GOAL)}: ${moved.join('، ')}.`);
if (first > LIMIT.first) console.log(`تنبيه: تجاوز ما يُحمّل قبل أول نتيجة ${kb(LIMIT.first)}، ولم يبق قسم يُنقل. الكبير الآن search-sources.js أو ملفا In Depth، فيُقسَّم أكبرها.`);
later.filter(([, n]) => n > LIMIT.later).forEach(([f]) => console.log(`تنبيه: تجاوز ${f} ${kb(LIMIT.later)}. انقل أكبر أقسامه إلى ملف مستقل يُحمّل بعده.`));
if (broken.size) console.log(`روابط داخل الأقسام إلى بطاقات غير موجودة، ولا تؤثر في البحث (${broken.size}): ${[...broken].slice(0, 6).join('، ')}`);
if (missing.length) console.log('بطاقات بلا صفحة في المستودع، فلم تُدرج: ' + [...new Set(missing)].join('، '));
