/* =====================================================================
   فهرس «النوادر والمناظرات»  ·  hejaili.com
   ---------------------------------------------------------------------
       node tools/wit-index.js            يفحص البطاقات، ثم يكتب wit-index.js
       node tools/wit-index.js --check    يفحص وحده، ولا يكتب
       node tools/wit-index.js --stats    يطبع التوزيع، وما بقي في قائمة المرشحين

   يستدعيه tools/search-index.js تلقائيًا، فالأمر الواحد يكفي.
   ويتوقف إذا وجد: بطاقة بلا مصدر أو درجة، أو حقلًا ناقصًا أو غير معروف، أو معرّفًا أو نصًا مكررًا، أو رابطًا لا يوجد،
   أو آية لا تطابق المصحف، أو عربية دون النصف.
   ===================================================================== */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), CHECK = process.argv.includes('--check'), STATS = process.argv.includes('--stats'), MAX = 420 * 1024;
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8'), has = (f) => fs.existsSync(path.join(ROOT, f));
const box = vm.createContext({ console }); box.window = box; const load = (f) => vm.runInContext(read(f), box, { filename: f });
['wit-data.js', 'wit-shelves.js', 'wit-people.js', 'wit-art.js', 'wit-said.js', 'wit-same.js'].forEach(load);
const W = box.WIT, SH = box.WIT_SHELVES, wrong = [], warn = [], all = [], ids = new Map(), texts = new Map(), listed = new Set();
const fold = (s) => String(s || '').replace(/\[\[[^|\]]*\|([^\]]*)\]\]/g, '$1').replace(/[\u064b-\u0652\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const NEED = ['id', 'ti', 'th', 'src'], MAY = ['na', 'm', 'q', 'fx', 'wd', 'ch', 'st', 'note', 'see', 'o', 'l', 'who', 'wit', 'use'];
const BYK = { n: [['m', 't', 'who', 'use'], ['hk']], r: [['a', 'b', 'who', 'use'], ['ctx']], d: [['m', 'x', 'qn', 'pl', 'dt', 'dlg', 'best', 'cut', 'win', 'rep', 'les'], ['at', 'in', 'other', 'aft', 'fal', 'im', 'rul']] };
const RESERVED = new Set([...W.TABS.map(t => t[0]), 'when', 'quick', 'theme']);
SH.forEach((s, si) => { if (!BYK[s.k] || !W.NATIONS[s.na]) wrong.push(`wit-shelves.js / ${s.id}: نوع أو أمة غير معروفة`); s.files.forEach((f, fi) => {
    listed.add(f); if (!has(f)) return wrong.push(`${f}: في wit-shelves.js وليس في المستودع`);
    if (fs.statSync(path.join(ROOT, f)).size > MAX) wrong.push(`${f}: تجاوز 400 كيلوبايت. ابدأ ملفًا جديدًا في الرف`);
    try { load(f); } catch (e) { return wrong.push(`${f}: ${e.message}`); }
    const list = (box.WIT_FILES || {})[f]; if (!Array.isArray(list)) return wrong.push(`${f}: لم يملأ WIT_FILES['${f}']`);
    list.forEach(p => all.push({ p, s, si, fi, f }));
}); });
fs.readdirSync(ROOT).filter(f => /^wit-.+-\d+\.js$/.test(f) && !listed.has(f)).forEach(f => wrong.push(`${f}: ليس في wit-shelves.js`));
const none = (v) => v === undefined || v === '' || (Array.isArray(v) && !v.length), people = new Set(box.WIT_PEOPLE.map(x => x.id)), fallacies = new Set(box.WIT_ART.fallacies.map(x => x.id));
all.forEach(({ p, s, f }) => {
    const at = `${f} / ${p.id}`, bad = (m) => wrong.push(`${at}: ${m}`), na = p.na || s.na, [need, may] = BYK[s.k], sunna = s.id === 'sunna', known = new Set([...NEED, ...MAY, ...need, ...may, 'g', 'gw']);
    [...NEED, ...need, ...(sunna ? ['hk'] : ['g', 'gw'])].forEach(k => none(p[k]) && bad(`ينقصه ${k}`)); Object.keys(p).forEach(k => known.has(k) || bad(`حقل غير معروف ${k}`));
    if (!/^[a-z0-9-]+$/.test(p.id || '') || RESERVED.has(p.id) || /^(shelf|w|f|a)-/.test(p.id)) bad('المعرّف بحروف لاتينية صغيرة وشرطات، وليس محجوزًا');
    if (ids.has(p.id)) bad(`معرّف مكرر، وهو في ${ids.get(p.id)}`); ids.set(p.id, f);
    const body = fold([].concat(p.t || [], p.a || [], p.b || [], (p.dlg || []).map(x => x[1])).join(' ')), key = body.split(' ').slice(0, 400).join(' '); if (texts.has(key)) bad(`نصه هو نص ${texts.get(key)}`); texts.set(key, p.id); p.words = body.split(' ').length;
    const tk = 'عنوان ' + fold(p.ti); if (texts.has(tk)) bad(`عنوانه هو عنوان ${texts.get(tk)}`); texts.set(tk, p.id);
    if (!W.NATIONS[na]) return bad(`أمة غير معروفة ${na}`); (p.th || []).forEach(x => W.THEMES[x] || bad(`موضوع غير معروف ${x}`)); (p.st || []).forEach(x => W.SITS[x] || bad(`موقف غير معروف ${x}`)); (p.ch || []).forEach(x => people.has(x) || bad(`ليس في wit-people.js: ${x}`)); (p.fal || []).forEach(x => fallacies.has(x) || bad(`مغالطة ليست في wit-art.js: ${x}`));
    if (p.g && !W.GRADES[p.g]) bad(`درجة ${p.g}`); if (p.o && !W.LANGS[p.l]) bad(`لغة ${p.l}`);
    if ((p.src || []).some(x => /^[a-z]{3}( |$)/.test(x) && !W.BOOKS[x.slice(0, 3)])) bad(`رمز كتاب غير معروف في src: ${p.src}`);
    if (p.dlg && p.dlg.some(x => ![0, 1, 2].includes(x[0]) || !x[1])) bad('دور غير معروف في dlg'); if (p.x && (p.x.length !== 2 || p.best && p.best.length !== 2)) bad('الطرفان والحجتان اثنان');
    if ((p.m || '').length > 150) warn.push(`${at}: السطر المشوّق طويل (${p.m.length})`); if (s.k === 'd' && p.words < 120) warn.push(`${at}: مناظرة قصيرة (${p.words} كلمة)`);
});
const arabs = all.filter(x => W.NATIONS[x.p.na || x.s.na]?.[1]).length; if (all.length > 20 && arabs * 2 < all.length) wrong.push(`العربية ${arabs} من ${all.length}، وهي دون النصف`);
/* الآيات بنص المصحف في saah.html */
const Q = JSON.parse(read('saah.html').match(/id="quran-data">([\s\S]*?)<\/script>/)[1]), NAMES = 'الفاتحة البقرة آل_عمران النساء المائدة الأنعام الأعراف الأنفال التوبة يونس هود يوسف الرعد إبراهيم الحجر النحل الإسراء الكهف مريم طه الأنبياء الحج المؤمنون النور الفرقان الشعراء النمل القصص العنكبوت الروم لقمان السجدة الأحزاب سبأ فاطر يس الصافات ص الزمر غافر فصلت الشورى الزخرف الدخان الجاثية الأحقاف محمد الفتح الحجرات ق الذاريات الطور النجم القمر الرحمن الواقعة الحديد المجادلة الحشر الممتحنة الصف الجمعة المنافقون التغابن الطلاق التحريم الملك القلم الحاقة المعارج نوح الجن المزمل المدثر القيامة الإنسان المرسلات النبأ النازعات عبس التكوير الانفطار المطففين الانشقاق البروج الطارق الأعلى الغاشية الفجر البلد الشمس الليل الضحى الشرح التين العلق القدر البينة الزلزلة العاديات القارعة التكاثر العصر الهمزة الفيل قريش الماعون الكوثر الكافرون النصر المسد الإخلاص الفلق الناس'.split(' ').map(x => x.replace('_', ' '));
const bones = (s) => s.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF\u0640\u200A\u2060]/g, '').replace(/[ٱأإآا]/g, '').replace(/[ىیئ]/g, 'ي').replace(/[ؤ]/g, 'و').replace(/ة/g, 'ه').replace(/[ءوي\s.…]/g, '');
let ayat = 0; const verse = (where, o) => { for (const m of JSON.stringify(o).matchAll(/﴿([^﴾]+)﴾(?: \(([^:)]+): (\d+)(?:-(\d+))?\))?/g)) { if (!m[2]) { wrong.push(`${where}: آية بلا سورة ورقم: ${m[1].slice(0, 50)}`); continue; } ayat++; const n = NAMES.indexOf(m[2].trim()), l = n >= 0 ? Q[n].slice(m[3] - 1, m[4] || m[3]).join('') : ''; if (!l || !m[1].split(/…/).every(x => bones(l).includes(bones(x)))) wrong.push(`${where}: آية لا تطابق (${m[2]}: ${m[3]}) ${m[1].slice(0, 60)}`); } };
/* الروابط */
const CACHE = {}, known = (k, id) => {
    if (k === 'wit') return ids.has(id); if (k === 'who') return people.has(id); if (k === 'fal') return fallacies.has(id); if (k === 'said') return box.WIT_SAID.some(x => x.id === id); if (k === 'same') return box.WIT_SAME.some(x => x.id === id); if (k === 'page') return has(id.split(/[#?]/)[0]);
    const list = (re) => fs.readdirSync(ROOT).filter(x => re.test(x));
    const F = { btl: 'battles-data.js', emp: 'empires-data.js', city: 'cities-data.js', ppl: 'peoples-data.js', civ: 'civilizations-data.js', trv: 'travelers-data.js', in: 'in-depth-topics.js', atlas: ['atlas-prophets.js', 'atlas-companions.js', 'atlas-conquests.js'], rel: 'religions-data.js', taj: ['taj-index.js', 'taj-tawqiat.js'], book: 'books-index.js', poem: 'poems-index.js', poet: 'poems-poets.js', pr: 'proverbs-index.js', prs: 'proverbs-said.js', akh: list(/^akhlaq-\d+\.js$/) }[k]; if (!F) return false;
    const t = CACHE[k] || (CACHE[k] = [].concat(F).map(read).join('\n')), x = id.split('/').pop(); return t.includes(`["${x}"`) || new RegExp(`id["']?: ?["']${x}["']`).test(t) || t.includes(`'${x}'`);
};
const scan = (where, o, see = []) => { verse(where, o); [...[...JSON.stringify(o).matchAll(/\[\[([a-z]+):([^\]|]+)\|/g)].map(m => m[1] + ':' + m[2]), ...(see || []).map(x => x[0])].forEach(r => { const i = r.indexOf(':'); if (!known(r.slice(0, i), r.slice(i + 1))) wrong.push(`${where}: رابط لا يوجد ${r}`); }); };
all.forEach(({ p, f }) => scan(`${f} / ${p.id}`, p, p.see));
const uniq = (n, l, must) => { const s = new Set(); l.forEach(x => { if (s.has(x.id)) wrong.push(`${n}: معرّف مكرر ${x.id}`); s.add(x.id); must.forEach(k => none(x[k]) && wrong.push(`${n} / ${x.id}: ينقصه ${k}`)); scan(`${n} / ${x.id}`, x, x.see); }); };
uniq('wit-people.js', box.WIT_PEOPLE, ['id', 'ar', 'na', 'era', 'real', 'sum', 'fact', 'first', 'made', 'src']); uniq('wit-art.js', box.WIT_ART.parts, ['id', 'ti', 'icon', 'body', 'src']); uniq('wit-art.js', box.WIT_ART.fallacies, ['id', 'ti', 'd', 'ex', 'how']);
uniq('wit-said.js', box.WIT_SAID, ['id', 'k', 'q', 'as', 't', 'src', 'g']); uniq('wit-same.js', box.WIT_SAME, ['id', 'ar', 'd', 'steps', 'how', 'src']);
box.WIT_SAME.forEach(x => x.steps.forEach(s => { if (!W.NATIONS[s.na] || !s.y || !s.t) wrong.push(`wit-same.js / ${x.id}: خطوة ناقصة`); if (s.id && !ids.has(s.id)) wrong.push(`wit-same.js / ${x.id}: لا بطاقة باسم ${s.id}`); }));
if (wrong.length) { console.error(`النوادر والمناظرات: لم يُكتب الفهرس:\n  ${wrong.join('\n  ')}`); process.exit(1); }
const plain = (s) => String(s || '').replace(/\[\[[^|]*\|([^\]]*)\]\]/g, '$1').replace(/\*\*/g, ''), trim = (r) => { while (r.length && !r[r.length - 1]) r.pop(); return r; }, len = (n) => +Object.keys(W.LENS).find(k => n <= W.LENS[k][1]);
const rows = all.map(({ p, s, si, fi }) => JSON.stringify(trim([p.id, plain(s.k === 'r' ? p.a : p.ti), plain(s.k === 'r' ? p.b : p.m), si, fi, p.na || s.na, p.th.join(' '), (p.st || []).join(' '), len(p.words), p.g || '', (p.ch || []).join(' '), plain(s.k === 'd' ? p.x.map(x => x[0]).join('|') : p.who), s.k === 'r' ? plain(p.ti) : ''])));
const out = `/* فهرس «النوادر والمناظرات». تولده الأداة: node tools/search-index.js ، ولا يُعدّل باليد.\n   [المعرّف, العنوان (أو القول في الأجوبة), السطر المشوّق (أو الرد), رقم الرف, رقم الملف فيه, الأمة, الموضوعات, المواقف, الطول 1-3, الدرجة, أصحابها, صاحبها أو الطرفان, عنوان الجواب] */\nwindow.WIT_INDEX = [\n${rows.join(',\n')}\n];\n`;
if (!CHECK && (!has('wit-index.js') || read('wit-index.js') !== out)) fs.writeFileSync(path.join(ROOT, 'wit-index.js'), out);
if (CHECK && (!has('wit-index.js') || read('wit-index.js') !== out)) { console.error('wit-index.js قديم. شغّل: node tools/search-index.js'); process.exit(1); }
const n = (k) => all.filter(x => x.s.k === k).length;
console.log(`النوادر والمناظرات: ${n('n')} نادرة، و${n('r')} جوابًا، و${n('d')} مناظرة، و${box.WIT_PEOPLE.length} من أصحاب النوادر، و${box.WIT_ART.fallacies.length} مغالطة، و${box.WIT_SAID.length} في Who Said It، و${box.WIT_SAME.length} في Same Joke. العربية ${Math.round(arabs / all.length * 100)}%، والآيات ${ayat}. الفهرس ${Math.round(Buffer.byteLength(out) / 1024)} كيلوبايت`);
if (warn.length) console.log('تنبيه:\n  ' + warn.slice(0, 15).join('\n  '));
if (STATS) {
    const cand = has('tools/wit-candidates.tsv') ? read('tools/wit-candidates.tsv').split('\n').filter(l => l && l[0] !== '#').map(l => l.split('\t')) : [], left = (s, d) => cand.filter(r => r[2] === s && r[6] === d && /^مرشح/.test(r[7])).length;
    console.log('الرفوف (مكتوب / باقٍ من الدرجة 1 / من 2): ' + SH.map((s, i) => `${s.ar} ${all.filter(x => x.si === i).length}/${left(s.id, '1')}/${left(s.id, '2')}`).join('، '));
    const count = (f) => { const c = {}; all.forEach(x => [].concat(f(x)).forEach(k => { if (k) c[k] = (c[k] || 0) + 1; })); return Object.entries(c).sort((a, b) => b[1] - a[1]).map(x => x.join(' ')).join('، '); };
    console.log('الأمم: ' + count(x => W.NATIONS[x.p.na || x.s.na][0])); console.log('الموضوعات: ' + count(x => x.p.th.map(t => W.THEMES[t][0]))); console.log('المواقف: ' + count(x => (x.p.st || []).map(t => W.SITS[t][0]))); console.log('الدرجات: ' + count(x => x.p.g ? W.GRADES[x.p.g][0] : 'حديث')); console.log('الأطوال: ' + count(x => W.LENS[len(x.p.words)][0]));
}
