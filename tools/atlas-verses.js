/* =====================================================================
   أداة آيات الأطلس الإسلامي والدعاء  ·  hejaili.com
   ---------------------------------------------------------------------
       node tools/atlas-verses.js            تنقل الآيات من المصحف إلى ملفات الأطلس وdua-data.js وrizq-data.js وakhlaq-*.js وpillars-*.js وmadhahib-*.js، وتعدّ مواضع الأنبياء
       node tools/atlas-verses.js --check    تقارن وحدها، ولا تكتب

   الأصل نص المصحف في saah.html (العنصر quran-data). فلا تُكتب آية باليد في ملفات atlas-*.js ولا في dua-data.js ولا في rizq-data.js ولا في akhlaq-*.js ولا في madhahib-*.js، بل يُكتب مرجعها:
       {{11:75}}                    الآية كاملة
       {{37:104-107}}               عدة آيات
       {{2:30~إني جاعل في الأرض}}    جزء من آية: يُكتب بالإملاء المعتاد بلا تشكيل، فتجده الأداة
   فتصير بعد تشغيلها {{11:75|نص المصحف}}. وما كُتب نصه قبل ذلك يُقارن بالمصحف حرفًا حرفًا.
   وتكتب كذلك جدول MENTIONS في atlas-prophets.js: كل موضع ذُكر فيه نبي باسمه.
   ===================================================================== */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), CHECK = process.argv.includes('--check');
const html = fs.readFileSync(path.join(ROOT, 'saah.html'), 'utf8');
const AYAT = JSON.parse(html.match(/<script type="application\/json" id="quran-data">([\s\S]*?)<\/script>/)[1]);
if (AYAT.length !== 114 || AYAT.reduce((n, s) => n + s.length, 0) !== 6236) throw new Error('نص المصحف في saah.html ناقص');

// الحرف بلا رسم: تسقط العلامات وحروف المد، فيتفق رسم المصحف والإملاء المعتاد
const bone = (c) => {
    if (/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u08f0-\u08f3\u0640\u200a-\u200f\u2060\s]/.test(c)) return '';
    if (/[اأإآٱءؤئىیيو]/.test(c)) return '';
    return c === 'ة' ? 'ه' : c;
};
const bones = (s) => { let o = ''; const at = []; [...s].forEach((c, i) => { const b = bone(c); if (b) { o += b; at.push(i); } }); return { o, at }; };
const wrong = [];
// جزء من آية: من أول كلمة إلى آخر كلمة، بلفظ المصحف
const part = (text, plain, where) => {
    const a = bones(text), b = bones(plain).o, i = a.o.indexOf(b);
    if (i < 0 || !b) { wrong.push(`${where}: لم أجد «${plain}»`); return text; }
    let from = a.at[i], to = a.at[i + b.length - 1];
    const chars = [...text], gap = (c) => c === ' ';
    while (from > 0 && !gap(chars[from - 1])) from--;
    while (to < chars.length - 1 && !gap(chars[to + 1])) to++;
    // الرسم يفصل الألف الصغيرة بمسافة رفيعة داخل الكلمة، وهي ليست فاصلًا
    const out = chars.slice(from, to + 1).join(''), n = plain.trim().split(/\s+/).length, m = out.split(' ').length;
    if (Math.abs(n - m) > 2) wrong.push(`${where}: راجع الحدود «${plain}» ← «${out}»`);
    return out;
};
const verse = (s, a, b) => {
    const list = []; for (let i = a; i <= b; i++) { const t = (AYAT[s - 1] || [])[i - 1]; if (!t) { wrong.push(`${s}:${i} ليست آية`); return ''; } list.push(t); }
    return list.join(' ۝ ');
};
let count = 0;
const fill = (text, file) => text.replace(/\{\{(\d+):(\d+)(?:-(\d+))?(?:([|~])([^}]*))?\}\}/g, (all, s, a, b, sign, given) => {
    count++; const full = verse(+s, +a, +(b || a)), ref = `${s}:${a}${b ? '-' + b : ''}`;
    if (sign === '|') {
        const at = full.indexOf(given), whole = at >= 0 && (at === 0 || full[at - 1] === ' ') && (at + given.length === full.length || full[at + given.length] === ' ');
        if (!whole || !given) wrong.push(`${file} ${ref}: النص لا يطابق المصحف «${given.slice(0, 60)}»`);
        return all;
    }
    return `{{${ref}|${sign === '~' ? part(full, given, `${file} ${ref}`) : full}}}`;
});

/* ---------- مواضع ذكر الأنبياء بأسمائهم ----------
   الاسم بحروفه المجردة وما يسبقه من واو وفاء وباء ولام وكاف ويا النداء. وonly لما يشترك لفظه مع غيره: تُحصر مواضعه، وتتحقق الأداة أن اللفظ في كل موضع منها */
const NAMES = {
    adam: 'ادم', idris: 'ادريس', nuh: 'نوحا?', ibrahim: 'ابرهيم|ابرهم', lut: 'لوطا?', ismail: 'اسمعيل', ishaq: 'اسحق', yaqub: 'يعقوب', yusuf: 'يوسف', ayyub: 'ايوب', shuayb: 'شعيبا?', musa: 'موسي', harun: 'هرون', dhulkifl: 'الكفل', dawud: 'داوود|داود', sulayman: 'سليمن', alyasa: 'اليسع', yunus: 'يونس', zakariya: 'زكريا', isa: 'عيسي',
    hud: ['هودا?', '7:65 11:50 11:53 11:58 11:60 11:89 26:124'], salih: ['صلحا?', '7:73 7:75 7:77 11:61 11:62 11:66 11:89 26:142 27:45'], yahya: ['يحيي', '3:39 6:85 19:7 19:12 21:90'], ilyas: ['الياس|ياسين', '6:85 37:123 37:130'], muhammad: ['محمد|احمد', '3:144 33:40 47:2 48:29 61:6'],
    luqman: 'لقمن', dhulqarnayn: 'القرنين', maryam: 'مريم', uzayr: 'عزير', tubba: ['تبع', '44:37 50:14'], asbat: ['الاسباط', '2:136 2:140 3:84 4:163']
};
const plain = (s) => s.replace(/ \u0670\u2060|\u200a\u0670\u2060/g, '').normalize('NFKD').replace(/[\u0300-\u036f\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u08f0-\u08f3\u0640\u2060\u200a-\u200f]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/[یى]/g, 'ي').replace(/ء/g, '').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
const WORDS = AYAT.map(s => s.map(a => plain(a).split(/\s+/)));
const mentions = {};
Object.entries(NAMES).forEach(([id, rule]) => {
    const [forms, only] = [].concat(rule), re = new RegExp(`^[وفبلك]{0,2}(?:يا?)?(?:ا(?=ا))?(?:${forms})$`), hits = [];
    WORDS.forEach((s, i) => s.forEach((words, j) => { const n = words.filter(w => re.test(w)).length, ref = `${i + 1}:${j + 1}`; if (n && (!only || only.split(' ').includes(ref))) hits.push([i + 1, j + 1, n]); }));
    if (only && hits.length !== only.split(' ').length) wrong.push(`${id}: لم أجد الاسم في بعض مواضعه`);
    const by = {}; hits.forEach(([s, a, n]) => (by[s] = by[s] || []).push(n > 1 ? `${a}x${n}` : a));
    mentions[id] = Object.entries(by).map(([s, l]) => `${s}:${l.join(',')}`).join(' ');
});
const total = (t) => t.split(' ').reduce((n, x) => n + x.split(':')[1].split(',').reduce((m, a) => m + +(a.split('x')[1] || 1), 0), 0);
const block = `/*<MENTIONS>*/ {\n${Object.entries(mentions).map(([id, t]) => `        ${id}: ${JSON.stringify(t)}`).join(',\n')}\n    } /*</MENTIONS>*/`;

const changed = [];
fs.readdirSync(ROOT).filter(f => /^(atlas-.*|dua-data|rizq-data|akhlaq-.*|pillars-.*|madhahib-.*)\.js$/.test(f)).forEach(f => {
    const old = fs.readFileSync(path.join(ROOT, f), 'utf8');
    const head = Math.max(0, old.indexOf('(() => {'));                    // الشرح في أول الملف يُترك كما هو
    let text = old.slice(0, head) + fill(old.slice(head), f);
    if (f === 'atlas-prophets.js') { if (!/\/\*<MENTIONS>\*\/[\s\S]*?\/\*<\/MENTIONS>\*\//.test(text)) wrong.push('لا موضع لجدول MENTIONS'); text = text.replace(/\/\*<MENTIONS>\*\/[\s\S]*?\/\*<\/MENTIONS>\*\//, () => block); }
    if (text !== old) { changed.push(f); if (!CHECK && !wrong.length) fs.writeFileSync(path.join(ROOT, f), text); }
});
if (wrong.length) { console.error('توقفت الأداة:\n  ' + wrong.join('\n  ')); process.exit(1); }
if (CHECK && changed.length) { console.log(`لم تُنقل آيات بعض الملفات (${changed.join('، ')}). شغّل: node tools/atlas-verses.js`); process.exit(1); }
console.log(`${count} آية ومقطعًا طابقت المصحف. ${changed.length ? 'كُتب: ' + changed.join('، ') : 'لا تغيير.'}`);
if (process.argv.includes('--count')) console.log(Object.entries(mentions).map(([id, t]) => `${id} ${t ? total(t) : 0}`).join(' · '));
