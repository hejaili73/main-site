/* =====================================================================
   فهرس «الخطب والوصايا»  ·  hejaili.com
   ---------------------------------------------------------------------
       node tools/speeches-index.js            يفحص البطاقات، ثم يكتب speeches-index.js
       node tools/speeches-index.js --check    يفحص وحده، ولا يكتب
       node tools/speeches-index.js --stats    يطبع التوزيع، وما بقي في قائمة المرشحين

   يستدعيه tools/search-index.js تلقائيًا، فالأمر الواحد يكفي.
   ويتوقف إذا وجد: حقلًا ناقصًا، أو معرّفًا أو نصًا مكررًا، أو نصًا عُدّل بعد نقله من كتابه، أو آية تخالف المصحف، أو كلمة غريب ليست في النص،
   أو نصًا محفوظ الحقوق أطول من حده، أو رابطًا لا يوجد، أو العربية أقل من النصف، أو حالًا في القائمة تخالف الواقع.
   ومقابلة النص بكتابه حرفًا حرفًا:  python3 tools/speeches-text.py check     ويحتاج الكتب في جهاز العمل.
   ===================================================================== */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..'), CHECK = process.argv.includes('--check'), STATS = process.argv.includes('--stats'), MAX = 420 * 1024;
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8'), has = (f) => fs.existsSync(path.join(ROOT, f));
const box = vm.createContext({ console }); box.window = box;
const load = (f) => vm.runInContext(read(f), box, { filename: f });
['speeches-data.js', 'speeches-shelves.js', 'speeches-true.js', 'speeches-art.js'].filter(has).forEach(load);
const P = box.SPEECHES, SH = box.SPEECHES_SHELVES, TRUE = box.SPEECHES_TRUE || [], ART = box.SPEECHES_ART || [], wrong = [], warn = [], all = [], ids = new Map();
// الرسم وحده: يطابق key في tools/speeches-text.py
const key = (s) => String(s || '').replace(/[\u0610-\u061a\u064b-\u065f\u0670\u0640\u06d6-\u06ed\u08d3-\u08ff]/g, '').replace(/[ٱأإآ]/g, 'ا').replace(/[ىئ]/g, 'ي').replace(/ؤ/g, 'و').replace(/ة/g, 'ه').replace(/ء/g, '').replace(/[^\u0621-\u064a0-9]/g, '');
const count = (t) => (t.filter(x => !x.startsWith('# ')).join(' ').match(/[^\s.،؛:؟!«»()﴿﴾…\[\]]+/g) || []).length;

const FULL = ['id', 'k', 'ar', 'by', 'who', 'ty', 'dt', 'oc', 'occ', 't', 'pk', 'why', 'g', 'gw', 'src'], KNOWN = new Set([...FULL, 'wk', 'hj', 'pl', 'gl', 'fx', 'ed', 'by_tr', 'orig', 'cp', 'mins', 'fp', 'T', 'see', 'tl', 'ls']);
const RESERVED = new Set(P.TABS.map(t => t[0])), listed = new Set(), picks = new Set(P.PICKS.map(x => x[0]));
SH.forEach((s, si) => s.files.forEach((f, fi) => {
    listed.add(f); if (!has(f)) return;                                       // رف لم تُكتب بطاقاته بعد
    if (fs.statSync(path.join(ROOT, f)).size > MAX) wrong.push(`${f}: تجاوز 400 كيلوبايت. ابدأ ملفًا جديدًا في الرف`);
    try { load(f); } catch (e) { return wrong.push(`${f}: ${e.message}`); }
    const list = (box.SPEECHES_FILES || {})[f]; if (!Array.isArray(list)) return wrong.push(`${f}: لم يملأ SPEECHES_FILES['${f}']`);
    list.forEach(p => all.push({ p, si, fi, f, a: !!s.a }));
}));
fs.readdirSync(ROOT).filter(f => /^speeches-.+-\d+\.js$/.test(f) && !listed.has(f)).forEach(f => wrong.push(`${f}: ليس في speeches-shelves.js`));
const texts = new Map();
all.forEach(({ p, f, a }) => {
    const at = `${f} / ${p.id}`, bad = (m) => wrong.push(`${at}: ${m}`);
    FULL.forEach(k => { const v = p[k]; if (v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length)) bad(`ينقصه ${k}`); });
    Object.keys(p).forEach(k => KNOWN.has(k) || bad(`حقل غير معروف ${k}`)); if (!Array.isArray(p.t) || !p.t.length) return;
    if (!/^[a-z0-9-]+$/.test(p.id || '')) bad('المعرّف بحروف لاتينية صغيرة وشرطات'); if (RESERVED.has(p.id)) bad('معرّف محجوز');
    if (ids.has(p.id)) bad(`معرّف مكرر، وهو في ${ids.get(p.id)}`); ids.set(p.id, f);
    P.KINDS[p.k] || bad(`نوع غير معروف ${p.k}`); P.GRADES[p.g] || bad(`درجة غير معروفة ${p.g}`); (p.oc || []).forEach(x => P.OCC[x] || bad(`مناسبة غير معروفة ${x}`)); (p.ls || []).forEach(x => picks.has(x) && x !== 'short' || bad(`مختارات غير معروفة ${x}`));
    if (p.k === 'w' ? !P.WILLS[p.wk] : p.wk) bad('wk للوصية وحدها، ومن WILLS'); if (p.k !== 'l' && !p.fx) bad('ينقصه ما أحدثته fx');
    if (!Number.isInteger(p.ty) || !p.ty) bad(`السنة ${p.ty}`);
    const K = key(p.t.join(''));
    if (p.T) { const h = crypto.createHash('md5').update(key(p.t.filter(x => !x.startsWith('# ')).join(''))).digest('hex').slice(0, 8); if (h !== p.fp) bad('النص عُدّل بعد نقله من كتابه. أعده بالأداة tools/speeches-text.py add'); } else if (a && !p.cp) bad('نص عربي بلا T: لا يُكتب من الذاكرة');
    if (p.T && !K.includes(key(p.pk))) bad(`أجمل عبارة ليست في النص: ${p.pk}`);
    (p.gl || []).forEach(([w, m]) => { if (!K.includes(key(w))) bad(`«${w}» ليست في النص`); if (!m) bad(`«${w}» بلا معنى`); });
    if (!a && !p.by_tr && !p.cp && !p.T) bad('ينقصه مصدر الترجمة by_tr');
    if (p.cp && count([p.pk]) > 15) bad('محفوظة الحقوق، والعبارة المنقولة منها أطول من 15 كلمة');
    if ((p.why || '').length > 170) warn.push(`${at}: سطر why طويل (${p.why.length})`); if (p.cp && count(p.t) < 60) bad('ملخصها قصير');
    if (texts.has(K.slice(0, 60)) && K.length > 60) bad(`نصها هو نص ${texts.get(K.slice(0, 60))}`); texts.set(K.slice(0, 60), p.id);
});
/* True or Not? وThe Art */
TRUE.forEach(x => { const at = `speeches-true.js / ${x.id}`; ['id', 'ar', 'as', 'q', 'g', 'v', 't'].forEach(k => x[k] && x[k].length !== 0 || wrong.push(`${at}: ينقصه ${k}`)); P.GRADES[x.g] || wrong.push(`${at}: درجة ${x.g}`); if (ids.has(x.id)) wrong.push(`${at}: معرّف مكرر`); });
ART.forEach(x => ['id', 'ar', 'icon', 'd', 'body'].forEach(k => x[k] && x[k].length || wrong.push(`speeches-art.js / ${x.id}: ينقصه ${k}`)));
/* الروابط */
const CACHE = {}, known = (k, id) => {
    if (k === 'sp') return ids.has(id); if (k === 'true') return TRUE.some(x => x.id === id); if (k === 'art') return ART.some(x => x.id === id); if (k === 'page') return has(id.split(/[#?]/)[0]);
    const F = { btl: 'battles-data.js', emp: 'empires-data.js', rev: 'revolutions-data.js', civ: 'civilizations-data.js', sah: 'atlas-companions.js', nabi: 'atlas-prophets.js', in: 'in-depth-topics.js', cru: ['crusades-data.js', 'crusades-battles.js', 'crusades-more.js'], rel: 'religions-data.js', taj: 'taj-index.js', book: 'books-index.js', poem: 'poems-index.js', poet: 'poems-poets.js', pr: 'proverbs-index.js', lin: fs.readdirSync(ROOT).filter(x => /^lineages-.*\.js$/.test(x)) }[k]; if (!F) return false;
    const t = CACHE[k] || (CACHE[k] = [].concat(F).map(read).join('\n')), x = id.split('/').pop(); return t.includes(`["${x}"`) || new RegExp(`id["']?: ?["']${x}["']`).test(t) || t.includes(`'${x}'`);
};
const scan = (where, o, see = []) => [...[...JSON.stringify(o).matchAll(/\[\[([a-z]+):([^\]|]+)\|/g)].map(m => m[1] + ':' + m[2]), ...see].forEach(r => { const i = r.indexOf(':'); known(r.slice(0, i), r.slice(i + 1)) || wrong.push(`${where}: رابط لا يوجد ${r}`); });
all.forEach(({ p, f }) => scan(`${f} / ${p.id}`, p, (p.see || []).map(x => x[0]))); TRUE.forEach(x => scan(`speeches-true.js / ${x.id}`, x, (x.see || []).map(y => y[0]))); ART.forEach(x => scan(`speeches-art.js / ${x.id}`, x));
/* الآيات: كل ﴿ … ﴾ (السورة رقم) تُقابل بنص المصحف في saah.html */
{
    const m = has('saah.html') && read('saah.html').match(/<script type="application\/json" id="quran-data">([\s\S]*?)<\/script>/), Q = m ? JSON.parse(m[1]) : null;
    const SURA = 'الفاتحة البقرة آل_عمران النساء المائدة الأنعام الأعراف الأنفال التوبة يونس هود يوسف الرعد إبراهيم الحجر النحل الإسراء الكهف مريم طه الأنبياء الحج المؤمنون النور الفرقان الشعراء النمل القصص العنكبوت الروم لقمان السجدة الأحزاب سبأ فاطر يس الصافات ص الزمر غافر فصلت الشورى الزخرف الدخان الجاثية الأحقاف محمد الفتح الحجرات ق الذاريات الطور النجم القمر الرحمن الواقعة الحديد المجادلة الحشر الممتحنة الصف الجمعة المنافقون التغابن الطلاق التحريم الملك القلم الحاقة المعارج نوح الجن المزمل المدثر القيامة الإنسان المرسلات النبأ النازعات عبس التكوير الانفطار المطففين الانشقاق البروج الطارق الأعلى الغاشية الفجر البلد الشمس الليل الضحى الشرح التين العلق القدر البينة الزلزلة العاديات القارعة التكاثر العصر الهمزة الفيل قريش الماعون الكوثر الكافرون النصر المسد الإخلاص الفلق الناس'.split(' ').map(x => x.replace('_', ' '));
    const bones = x => key(x.replace(/ی/g, 'ي').replace(/ک/g, 'ك')).replace(/[اوي]/g, ''); let n = 0;
    if (Q) [...all.map(x => [`${x.f} / ${x.p.id}`, { ...x.p, T: 0 }]), ...TRUE.map(x => [`speeches-true.js / ${x.id}`, x]), ...ART.map(x => [`speeches-art.js / ${x.id}`, x])].forEach(([at, o]) => { const t = JSON.stringify(o); [...t.matchAll(/﴿([^﴾]*)﴾/g)].forEach(x => {
        n++; const r = t.slice(x.index + x[0].length).match(/^ *\(([^)\d]+?) (\d+)(?:-(\d+))?\)/); if (!r) return wrong.push(`${at}: آية بلا سورة ورقم: ${x[1]}`);
        const s = SURA.indexOf(r[1]), v = s < 0 ? '' : (Q[s] || []).slice(r[2] - 1, r[3] || r[2]).join(' '); if (!v || !bones(v).includes(bones(x[1]))) wrong.push(`${at}: ليست في ${r[1]} ${r[2]}: ${x[1]}`);
    }); }); box.ayat = n;
}
const ar = all.filter(x => x.a).length; if (all.length > 20 && ar * 2 <= all.length) wrong.push(`العربية ${ar} من ${all.length}، والشرط أكثر من النصف`);
/* القائمة */
const cand = has('tools/speeches-candidates.tsv') ? read('tools/speeches-candidates.tsv').split('\n').filter(l => l && l[0] !== '#').map(l => l.split('\t')) : [], state = new Map(cand.map(r => [r[0], r[6] || '']));
all.forEach(({ p }) => { if (!/^مكتوبة/.test(state.get(p.id) || '')) wrong.push(`${p.id}: كُتبت، وحالها في tools/speeches-candidates.tsv «${state.get(p.id)}»`); }); state.forEach((s, id) => { if (/^مكتوبة/.test(s) && !ids.has(id)) wrong.push(`${id}: حالها «مكتوبة» ولا توجد`); });

if (warn.length) console.log('الخطب، للمراجعة:\n  ' + warn.join('\n  '));
if (wrong.length) { console.error('لم يُكتب فهرس الخطب:\n  ' + [...new Set(wrong)].join('\n  ')); process.exit(1); }
const rows = all.sort((a, b) => a.si - b.si || a.p.ty - b.p.ty).map(({ p, si, fi }) => { const r = [p.id, p.k + (p.wk ? ':' + p.wk : ''), p.ar, p.by, p.ty, p.hj || '', p.dt, p.oc.join(' '), p.g, p.mins || 0, si, fi, p.why, p.pk, p.cp || 0, (p.ls || []).join(' '), p.tl || '']; while (r[r.length - 1] === '' || r[r.length - 1] === 0) r.pop(); return r; });
const out = `/* فهرس «الخطب والوصايا». تولده الأداة: node tools/search-index.js ، ولا يُعدّل باليد.
   [المعرّف, النوع, العنوان, القائل, السنة, الهجري, الميلادي, المناسبات, الدرجة, الدقائق, رقم الرف, رقم الملف فيه, السطر, أجمل عبارة, محفوظة الحقوق, المختارات, سطر الخط الزمني] */
window.SPEECHES_INDEX = [
${rows.map(r => JSON.stringify(r)).join(',\n')}
];
`;
const was = has('speeches-index.js') ? read('speeches-index.js') : '';
if (CHECK) { if (was !== out) { console.error('فهرس الخطب قديم. شغّل الأداة دون --check'); process.exit(1); } } else if (was !== out) fs.writeFileSync(path.join(ROOT, 'speeches-index.js'), out);
const n = (k) => all.filter(x => x.p.k === k).length;
console.log(`الخطب: ${all.length} بطاقة (${n('s')} خطبة، و${n('w')} وصية، و${n('l')} كلمة أخيرة)، منها ${ar} عربية (${all.length ? Math.round(ar / all.length * 100) : 0}%)، في ${new Set(all.map(x => x.si)).size} رفًا. وقوبلت ${box.ayat || 0} آية. وبقي في القائمة ${cand.filter(r => /^مرشحة/.test(r[6] || '')).length}.`);
if (STATS) {
    const tally = (f) => { const n = {}; all.forEach(x => [].concat(f(x.p, x)).forEach(k => { n[k] = (n[k] || 0) + 1; })); return Object.entries(n).sort((a, b) => b[1] - a[1]).map(x => x.join(' ')).join('، '); };
    console.log('الرفوف (مكتوبة / باقية من الدرجة 1 / من 2): ' + SH.map((s, i) => `${s.ar} ${all.filter(x => x.si === i).length}/${cand.filter(r => r[4] === s.id && r[5] === '1' && /^مرشحة/.test(r[6])).length}/${cand.filter(r => r[4] === s.id && r[5] === '2' && /^مرشحة/.test(r[6])).length}`).join('، '));
    console.log('المناسبات: ' + tally(p => p.oc.map(x => P.OCC[x][0]))); console.log('الدرجات: ' + tally(p => P.GRADES[p.g][0])); console.log('بلا روابط: ' + all.filter(x => !x.p.see).length);
}
