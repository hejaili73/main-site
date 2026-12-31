/* =====================================================================
   فهرس «القصائد والشعراء»  ·  hejaili.com
   ---------------------------------------------------------------------
       node tools/poems-index.js            يفحص القصائد ويزنها، ثم يكتب poems-index.js
       node tools/poems-index.js --check    يفحص وحده، ولا يكتب
       node tools/poems-index.js --stats    يطبع التوزيع، وما بقي في قائمة المرشحين

   يستدعيه tools/search-index.js تلقائيًا، فالأمر الواحد يكفي.
   ويتوقف إذا وجد: حقلًا ناقصًا، أو معرّفًا مكررًا، أو شطرًا لا يستقيم على بحره ولا عذر له في wz، أو كلمة غريب ليست في بيتها،
   أو معاني مقاطع لا تساوي عدد الأبيات، أو قصيدة محفوظة الحقوق فيها أكثر من بيت، أو شاعرًا أو رابطًا لا يوجد، أو العربية أقل من النصف.
   ===================================================================== */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), { fits } = require('./poems-wazn.js');
const ROOT = path.join(__dirname, '..'), CHECK = process.argv.includes('--check'), STATS = process.argv.includes('--stats'), MAX = 420 * 1024;
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8'), has = (f) => fs.existsSync(path.join(ROOT, f));
const box = vm.createContext({ console }); box.window = box;
const load = (f) => vm.runInContext(read(f), box, { filename: f });
['poems-data.js', 'poems-shelves.js', 'poems-poets.js', 'poems-lines.js', 'poems-craft.js'].forEach(load);
const P = box.POEMS, SH = box.POEMS_SHELVES, POETS = new Map(box.POEMS_POETS.map(p => [p.id, p])), wrong = [], warn = [], all = [], ids = new Map();
const bare = (s) => String(s || '').replace(/[\u064b-\u0652\u0670\u0640]/g, ''), fold = (s) => bare(s).replace(/[أإآٱ]/g, 'ا').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const words = (s) => (String(s || '').match(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*/gu) || []).length;

const FULL = ['id', 'po', 'y', 'date', 'era', 'pu', 'na', 'lang', 'n', 'why', 'story', 'g', 'gw', 'v', 'sec', 'bt', 'pk', 'fx', 'cr', 'src'], KNOWN = new Set([...FULL, 'ar', 'nm', 'mt', 'fm', 'gl', 'fam', 'var', 'orig', 'by', 'wz', 'see', 'ls', 'cp']);
const RESERVED = new Set([...P.TABS.map(t => t[0]), 'picks', 'compare']), listed = new Set();
SH.forEach((s, si) => s.files.forEach((f, fi) => {
    listed.add(f); if (!has(f)) return;                                       // رف لم تُكتب قصائده بعد
    if (fs.statSync(path.join(ROOT, f)).size > MAX) wrong.push(`${f}: تجاوز 400 كيلوبايت. ابدأ ملفًا جديدًا في الرف`);
    try { load(f); } catch (e) { return wrong.push(`${f}: ${e.message}`); }
    const list = (box.POEMS_FILES || {})[f]; if (!Array.isArray(list)) return wrong.push(`${f}: لم يملأ POEMS_FILES['${f}']`);
    list.forEach(p => all.push({ p, si, fi, f }));
}));
fs.readdirSync(ROOT).filter(f => /^poems-.+-\d+\.js$/.test(f) && !listed.has(f)).forEach(f => wrong.push(`${f}: ليس في poems-shelves.js`));
const verses = (p) => p.v.filter(x => !(x && x.gap)), firstOf = (p) => { const x = verses(p)[0]; return Array.isArray(x) ? x : [x]; }, arab = (p) => !!P.NATIONS[p.na] && P.NATIONS[p.na][1] === 1;
const texts = new Map(); let weighed = 0;
all.forEach(({ p, f }) => {
    const at = `${f} / ${p.id}`, bad = (m) => wrong.push(`${at}: ${m}`);
    FULL.forEach(k => { const v = p[k]; if (v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length)) bad(`ينقصه ${k}`); });
    Object.keys(p).forEach(k => KNOWN.has(k) || bad(`حقل غير معروف ${k}`)); if (!Array.isArray(p.v) || !p.v.length) return;
    if (!/^[a-z0-9-]+$/.test(p.id || '')) bad('المعرّف بحروف لاتينية صغيرة وشرطات'); if (RESERVED.has(p.id)) bad('معرّف محجوز');
    if (ids.has(p.id)) bad(`معرّف مكرر، وهو في ${ids.get(p.id)}`); ids.set(p.id, f);
    POETS.has(p.po) || bad(`شاعر ليس في poems-poets.js: ${p.po}`); P.ERAS[p.era] || bad(`عصر غير معروف ${p.era}`); P.NATIONS[p.na] || bad(`أمة غير معروفة ${p.na}`); P.LANGS[p.lang] || bad(`لغة غير معروفة ${p.lang}`); P.GRADES[p.g] || bad(`درجة غير معروفة ${p.g}`);
    (p.pu || []).forEach(x => P.THEMES[x] || bad(`غرض غير معروف ${x}`)); (p.ls || []).forEach(x => P.PICKS[x] && x !== 'short' || bad(`مختارات غير معروفة ${x}`));
    if (!Number.isInteger(p.y) || !p.y) bad(`السنة ${p.y}`);
    const V = verses(p), num = V.length;
    if (p.lang === 'ar') { if (!p.mt) bad('ينقصه البحر mt'); else if (!P.METERS.includes(p.mt)) bad(`بحر غير معروف ${p.mt}`); } else { if (!p.ar) bad('ينقصه العنوان ar'); if (!p.fm) bad('ينقصه القالب fm'); if (!(p.orig && p.orig.t && p.orig.tr)) bad('ينقصه سطر بلغته ونطقه orig'); if (!p.by) bad('ينقصه مصدر الترجمة by'); }
    if (!(p.n >= num)) bad(`عدد الأبيات n = ${p.n} والمكتوب ${num}`); if (p.n > num && !p.cp && !p.v.some(x => x.gap)) bad('اختُصرت ولم يُذكر موضع المتروك gap');
    if (p.lang === 'ar' && p.v.some(x => x.gap)) { const gone = p.v.reduce((s, x) => s + (x.gap || 0), 0); if (gone + num !== p.n) bad(`المكتوب ${num} والمتروك ${gone}، والمجموع لا يساوي n = ${p.n}`); }
    const total = (p.sec || []).reduce((s, x) => s + x[0], 0); if (total !== num) bad(`معاني المقاطع تغطي ${total} بيتًا من ${num}`);
    const lineOf = (i) => [].concat(V[i - 1] || []).join(' ');
    (p.gl || []).forEach(([i, w, m]) => { if (!V[i - 1]) bad(`غريب في بيت لا يوجد ${i}`); else if (!lineOf(i).includes(w)) bad(`«${w}» ليست في البيت ${i}: ${lineOf(i)}`); if (!m) bad(`«${w}» بلا معنى`); });
    [p.pk && p.pk[0], ...(p.fam || []).map(x => x[0]), ...Object.keys(p.wz || {}).map(Number)].filter(x => x !== undefined).forEach(i => V[i - 1] || bad(`رقم بيت لا يوجد: ${i}`));
    if (p.cp && num > 1) bad('محفوظة الحقوق، وفيها أكثر من بيت');
    if (words([].concat(p.story).join(' ')) < (p.n <= 12 ? 14 : 22)) bad('القصة قصيرة'); if ((p.why || '').length > 160) warn.push(`${at}: سطر why طويل (${p.why.length})`);
    if (p.lang === 'ar' && !['موشح', 'نبطي'].includes(p.mt)) V.forEach((x, i) => { weighed++; if (!(p.wz || {})[i + 1] && !fits(p.mt, x[0], x[1])) bad(`البيت ${i + 1} لا يستقيم على ${p.mt}: ${x[0]} … ${x[1] || ''}`); });
    const k = fold(firstOf(p).join(' ')); if (texts.has(k)) bad(`مطلعها هو مطلع ${texts.get(k)}`); texts.set(k, p.id);
});
/* الروابط */
const CACHE = {}, later = new Set(), known = (k, id) => {
    if (k === 'poem') return ids.has(id); if (k === 'poet') return POETS.has(id); if (k === 'craft') return box.POEMS_CRAFT.some(c => c.id === id); if (k === 'page') return has(id.split(/[#?]/)[0]);
    const F = { btl: 'battles-data.js', emp: 'empires-data.js', city: 'cities-data.js', ppl: 'peoples-data.js', civ: 'civilizations-data.js', trv: 'travelers-data.js', in: 'in-depth-topics.js', cru: ['crusades-data.js', 'crusades-battles.js', 'crusades-more.js'], rel: 'religions-data.js', taj: 'taj-index.js', book: 'books-index.js', lin: fs.readdirSync(ROOT).filter(x => /^lineages-.*\.js$/.test(x)) }[k]; if (!F) return false;
    const t = CACHE[k] || (CACHE[k] = [].concat(F).map(read).join('\n')), x = id.split('/').pop(); return t.includes(`["${x}"`) || new RegExp(`id["']?: ?["']${x}["']`).test(t) || t.includes(`'${x}'`);
};
const scanLinks = (where, o, see = []) => [...[...JSON.stringify(o).matchAll(/\[\[([a-z]+):([^\]|]+)\|/g)].map(m => m[1] + ':' + m[2]), ...see].forEach(r => { const i = r.indexOf(':'), k = r.slice(0, i), id = r.slice(i + 1); if (known(k, id)) return; if (k === 'poem') later.add(id); else wrong.push(`${where}: رابط لا يوجد ${r}`); });
all.forEach(({ p, f }) => scanLinks(`${f} / ${p.id}`, p, (p.see || []).map(x => x[0])));
box.POEMS_POETS.forEach(p => { ['id', 'ar', 'life', 'era', 'na', 'line', 'bio', 'rank', 'best', 'crit'].forEach(k => p[k] === undefined || p[k] === '' ? wrong.push(`poems-poets.js / ${p.id}: ينقصه ${k}`) : 0); P.ERAS[p.era] || wrong.push(`poems-poets.js / ${p.id}: عصر ${p.era}`); P.NATIONS[p.na] || wrong.push(`poems-poets.js / ${p.id}: أمة ${p.na}`); scanLinks(`poems-poets.js / ${p.id}`, p, (p.see || []).map(x => x[0])); });
if (POETS.size !== box.POEMS_POETS.length) wrong.push('poems-poets.js: شاعر مكرر');
box.POEMS_LINES.forEach((l, i) => { const at = `poems-lines.js / ${i + 1}`; if (!(l.t && (l.po || l.n) && l.when && l.src)) wrong.push(`${at}: ناقص`); if (l.po && !POETS.has(l.po)) wrong.push(`${at}: شاعر ${l.po}`); if (l.mt && !fits(l.mt, l.t[0], l.t[1])) wrong.push(`${at}: لا يستقيم على ${l.mt}: ${l.t.join(' … ')}`); if (l.p && !ids.has(l.p)) later.add(l.p); });
box.POEMS_CRAFT.forEach(c => { scanLinks(`poems-craft.js / ${c.id}`, c); (c.body || []).forEach(b => { if (b.bahr && !fits(b.bahr, b.t[0], b.t[1])) wrong.push(`poems-craft.js / ${c.id}: مثال ${b.bahr} لا يستقيم`); }); });
if (later.size) warn.push(`روابط إلى قصائد لم تُكتب بعد، فتظهر نصًا: ${[...later].join('، ')}`);
/* الآيات: كل ﴿ … ﴾ (السورة رقم) تُقابل بنص المصحف في saah.html */
{
    const m = has('saah.html') && read('saah.html').match(/<script type="application\/json" id="quran-data">([\s\S]*?)<\/script>/), Q = m ? JSON.parse(m[1]) : null;
    const SURA = 'الفاتحة البقرة آل_عمران النساء المائدة الأنعام الأعراف الأنفال التوبة يونس هود يوسف الرعد إبراهيم الحجر النحل الإسراء الكهف مريم طه الأنبياء الحج المؤمنون النور الفرقان الشعراء النمل القصص العنكبوت الروم لقمان السجدة الأحزاب سبأ فاطر يس الصافات ص الزمر غافر فصلت الشورى الزخرف الدخان الجاثية الأحقاف محمد الفتح الحجرات ق الذاريات الطور النجم القمر الرحمن الواقعة الحديد المجادلة الحشر الممتحنة الصف الجمعة المنافقون التغابن الطلاق التحريم الملك القلم الحاقة المعارج نوح الجن المزمل المدثر القيامة الإنسان المرسلات النبأ النازعات عبس التكوير الانفطار المطففين الانشقاق البروج الطارق الأعلى الغاشية الفجر البلد الشمس الليل الضحى الشرح التين العلق القدر البينة الزلزلة العاديات القارعة التكاثر العصر الهمزة الفيل قريش الماعون الكوثر الكافرون النصر المسد الإخلاص الفلق الناس'.split(' ').map(x => x.replace('_', ' '));
    const bones = x => x.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF\u0640\u200A\u2060]/g, '').replace(/[ٱأإآاءويىی]/g, '').replace(/ک/g, 'ك').replace(/[ؤئ]/g, '').replace(/ة/g, 'ه').replace(/\s+/g, '');
    if (Q) all.forEach(({ p, f }) => { const t = JSON.stringify(p); [...t.matchAll(/﴿([^﴾]*)﴾/g)].forEach(x => {
        const r = t.slice(x.index + x[0].length).match(/^ *\(([^)\d]+?) (\d+)\)/); if (!r) return wrong.push(`${f} / ${p.id}: آية بلا سورة ورقم: ${x[1]}`);
        const n = SURA.indexOf(r[1]), a = n < 0 ? null : (Q[n] || [])[r[2] - 1]; if (!a || !bones(a).includes(bones(x[1]))) wrong.push(`${f} / ${p.id}: ليست في ${r[1]} ${r[2]}: ${x[1]}`);
    }); });
}
const ar = all.filter(x => arab(x.p)).length; if (all.length > 20 && ar * 2 <= all.length) wrong.push(`العربية ${ar} من ${all.length}، والشرط أكثر من النصف`);
/* القائمة */
const cand = has('tools/poems-candidates.tsv') ? read('tools/poems-candidates.tsv').split('\n').filter(l => l && l[0] !== '#').map(l => l.split('\t')) : [], state = new Map(cand.map(r => [r[0], r[8] || '']));
all.forEach(({ p }) => { if (!state.has(p.id)) wrong.push(`${p.id}: ليست في tools/poems-candidates.tsv. أضف سطرها`); else if (!/^مكتوبة/.test(state.get(p.id))) wrong.push(`${p.id}: كُتبت، وحالها في القائمة «${state.get(p.id)}». غيّرها إلى «مكتوبة»`); });
state.forEach((s, id) => { if (/^مكتوبة/.test(s) && !ids.has(id)) wrong.push(`${id}: حالها «مكتوبة» ولا توجد`); });

if (warn.length) console.log('القصائد، للمراجعة:\n  ' + warn.join('\n  '));
if (wrong.length) { console.error('لم يُكتب فهرس القصائد:\n  ' + [...new Set(wrong)].join('\n  ')); process.exit(1); }
const rows = all.sort((a, b) => a.si - b.si || a.p.y - b.p.y).map(({ p, si, fi }) => {
    const r = [p.id, p.ar || firstOf(p).join(' … '), p.po, p.y, p.era, p.mt || p.fm, p.pu.join(' '), p.na, p.n, verses(p).length, si, fi, p.why, (p.ls || []).join(' '), p.nm || '', (p.fam || []).map(([i, w]) => [[].concat(verses(p)[i - 1]), w])];
    while (r.length && (r[r.length - 1] === '' || (Array.isArray(r[r.length - 1]) && !r[r.length - 1].length))) r.pop(); return r;
});
const out = `/* فهرس «القصائد والشعراء». تولده الأداة: node tools/search-index.js ، ولا يُعدّل باليد.
   [المعرّف, العنوان, الشاعر, السنة, العصر, البحر أو القالب, الأغراض, الأمة, عدد أبياتها, المعروض منها, رقم الرف, رقم الملف فيه, السطر, المختارات, اسمها المشهور, أبياتها السائرة] */
window.POEMS_INDEX = [
${rows.map(r => JSON.stringify(r)).join(',\n')}
];
// أسماء الشعراء الذين لهم قصائد أو أبيات هنا
window.POEMS_WHO = ${JSON.stringify(Object.fromEntries(box.POEMS_POETS.map(p => [p.id, { ar: p.ar }])))};
`;
const was = has('poems-index.js') ? read('poems-index.js') : '';
if (CHECK) { if (was !== out) { console.error('فهرس القصائد قديم. شغّل الأداة دون --check'); process.exit(1); } } else if (was !== out) fs.writeFileSync(path.join(ROOT, 'poems-index.js'), out);
console.log(`القصائد: ${all.length} قصيدة، منها ${ar} عربية (${all.length ? Math.round(ar / all.length * 100) : 0}%)، لـ${new Set(all.map(x => x.p.po)).size} شاعرًا، في ${new Set(all.map(x => x.si)).size} رفًا. ووُزن ${weighed} بيتًا. وبقي في القائمة ${cand.filter(r => /^مرشحة/.test(r[8] || '')).length}.`);
if (STATS) {
    const count = (f) => { const n = {}; all.forEach(x => [].concat(f(x.p, x)).forEach(k => { n[k] = (n[k] || 0) + 1; })); return Object.entries(n).sort((a, b) => b[1] - a[1]).map(x => x.join(' ')).join('، '); };
    console.log('الرفوف (مكتوبة / باقية من الدرجة 1 / من 2): ' + SH.map((s, i) => `${s.ar} ${all.filter(x => x.si === i).length}/${cand.filter(r => r[1] === s.id && r[7] === '1' && /^مرشحة/.test(r[8])).length}/${cand.filter(r => r[1] === s.id && r[7] === '2' && /^مرشحة/.test(r[8])).length}`).join('، '));
    console.log('الأغراض: ' + count(p => p.pu.map(x => P.THEMES[x][0]))); console.log('الأمم: ' + count(p => P.NATIONS[p.na][0])); console.log('البحور: ' + count(p => p.mt || 'غير عربي')); console.log('الدرجات: ' + count(p => P.GRADES[p.g][0]));
}
