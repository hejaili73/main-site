/* =====================================================================
   فهرس «تاج الرسائل»  ·  hejaili.com
   ---------------------------------------------------------------------
       node tools/taj-index.js            يفحص الرسائل كلها، ثم يكتب taj-index.js
       node tools/taj-index.js --check    يفحص وحده، ولا يكتب
       node tools/taj-index.js --stats    يطبع التوزيع على الأمم واللغات والثبوت

   يستدعيه tools/search-index.js تلقائيًا، فالأمر الواحد يكفي.
   ويتوقف إذا وجد: معرّفًا مكررًا، أو رسالة واحدة في رفين، أو حقلًا ناقصًا، أو رمزًا غير معروف، أو ملفًا أكبر من الحد،
   أو ملف رسائل ليس في taj-shelves.js.
   الرسائل العربية أكثر من النصف، وتبقى كل الأمم حاضرة. وإن نقصت العربية عن النصف نبّه ولم يتوقف.
   ===================================================================== */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), CHECK = process.argv.includes('--check'), STATS = process.argv.includes('--stats');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8'), MAX = 420 * 1024;
const box = vm.createContext({ console }); box.window = box;
const load = (f) => vm.runInContext(read(f), box, { filename: f });
['taj-data.js', 'taj-shelves.js', 'taj-tawqiat.js'].filter(f => fs.existsSync(path.join(ROOT, f))).forEach(load);
const T = box.TAJ, wrong = [], warn = [], all = [], ids = new Map();
const fold = (s) => String(s || '').replace(/[\u064b-\u065f\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/[^\p{L}\p{N}]+/gu, '');

const FULL = ['id', 'ar', 'from', 'to', 'y', 'date', 'at', 'lang', 'on', 'pur', 'na', 'g', 'gw', 'why', 'scene', 'text', 'after', 'last', 'where', 'src'];
const RESERVED = new Set([...T.TABS.map(t => t[0]), ...box.TAJ_SHELVES.map(s => 'shelf-' + s.id)]);
const listed = new Set();
box.TAJ_SHELVES.forEach((s, si) => s.files.forEach((f, fi) => {
    listed.add(f);
    if (!fs.existsSync(path.join(ROOT, f))) return wrong.push(`${f}: في taj-shelves.js ولا وجود له`);
    if (fs.statSync(path.join(ROOT, f)).size > MAX) wrong.push(`${f}: تجاوز 400 كيلوبايت. ابدأ ملفًا جديدًا في الرف`);
    try { load(f); } catch (e) { return wrong.push(`${f}: ${e.message}`); }
    const list = (box.TAJ_FILES || {})[f];
    if (!Array.isArray(list)) return wrong.push(`${f}: لم يملأ TAJ_FILES['${f}']`);
    list.forEach(l => all.push({ l, si, fi, f, s }));
}));
fs.readdirSync(ROOT).filter(f => /^taj-.+-\d+\.js$/.test(f) && !listed.has(f)).forEach(f => wrong.push(`${f}: ليس في taj-shelves.js`));

const seen = new Map();
all.forEach(({ l, f }) => {
    const at = `${f} / ${l.id || l.ar}`;
    FULL.forEach(k => { const v = l[k]; if (v === undefined || v === '' || (Array.isArray(v) && !v.length) || v === null && k !== 'at') wrong.push(`${at}: ينقصها ${k}`); });
    if (!/^[a-z0-9-]+$/.test(l.id || '')) wrong.push(`${at}: المعرّف بحروف لاتينية صغيرة وشرطات`);
    if (RESERVED.has(l.id)) wrong.push(`${at}: معرّف محجوز`);
    if (ids.has(l.id)) wrong.push(`${at}: معرّف مكرر، وهو في ${ids.get(l.id)}`); ids.set(l.id, f);
    const key = [l.y, fold(l.from && l.from.n), fold(l.to && l.to.n)].join('|'), open = fold([].concat(l.text || []).find(p => typeof p === 'string')).slice(0, 80);
    if (seen.has(key)) warn.push(`${at}: المرسل والمستلم والسنة كما في ${seen.get(key)}. أهي الرسالة نفسها؟`); seen.set(key, l.id);
    if (open.length > 40) { if (seen.has(open)) wrong.push(`${at}: نصها هو نص ${seen.get(open)}`); seen.set(open, l.id); }
    [].concat(l.lang || []).forEach(x => T.LANGS[x] || wrong.push(`${at}: لغة غير معروفة ${x}`));
    (l.pur || []).forEach(x => T.PURPOSES[x] || wrong.push(`${at}: غرض غير معروف ${x}`));
    (l.picks || []).forEach(x => T.PICKS[x] || wrong.push(`${at}: مختارة غير معروفة ${x}`));
    T.GRADES[l.g] || wrong.push(`${at}: درجة غير معروفة ${l.g}`); T.NATIONS[l.na] || wrong.push(`${at}: أمة غير معروفة ${l.na}`);
    if (!Number.isInteger(l.y) || !l.y || l.y > 2000) wrong.push(`${at}: السنة ${l.y}`);
    [l.at, l.to_at].filter(Boolean).forEach(p => { if (!(Array.isArray(p) && p.length === 3 && Math.abs(p[1]) <= 90 && Math.abs(p[2]) <= 180)) wrong.push(`${at}: موضع غير صحيح ${p}`); });
    if (l.reply && !l.x) wrong.push(`${at}: فيها جواب بلا x`);
    if (l.orig && !(T.LANGS[l.orig.l] && l.orig.t)) wrong.push(`${at}: orig ناقص`);
    if ((l.why || '').length > 170) warn.push(`${at}: سطر why طويل (${l.why.length})`);
    if (l.g === 'fake' && !(l.picks || []).includes('fake')) wrong.push(`${at}: المصنوعة تُضاف إلى مختارة fake`);
});
// الروابط الداخلية
const CACHE = {}, known = (k, id) => {
    if (k === 'taj') return ids.has(id) || /^tawqi\//.test(id) || T.TABS.some(t => t[0] === id.split('/')[0]);
    const F = { btl: 'battles-data.js', emp: 'empires-data.js', city: 'cities-data.js', pope: 'popes-data.js', ppl: 'peoples-data.js', civ: 'civilizations-data.js', trv: 'travelers-data.js', in: 'in-depth-topics.js', atlas: ['atlas-companions.js', 'atlas-prophets.js', 'atlas-conquests.js'], cru: ['crusades-data.js', 'crusades-battles.js', 'crusades-more.js'], exp: 'exploration-data.js', rel: 'religions-data.js', rev: 'revolutions-data.js' }[k];
    if (!F) return false;
    const t = CACHE[k] || (CACHE[k] = [].concat(F).map(read).join('\n'));
    return new RegExp(`id["']?: ?["']${id.split('/').pop()}["']`).test(t) || k === 'atlas' && t.includes(`'${id.split('/').pop()}'`);
};
const links = (s) => [...s.matchAll(/\[\[([a-z]+):([^\]|]+)\|/g)].map(m => [m[1], m[2]]);
all.forEach(({ l, f }) => [...links(JSON.stringify(l)), ...(l.see || []).map(x => { const i = x.indexOf(':'); return [x.slice(0, i), x.slice(i + 1)]; })].forEach(([k, id]) => { if (!known(k, id)) wrong.push(`${f} / ${l.id}: رابط لا يوجد ${k}:${id}`); }));
// روابط «فن الرسالة» والتوقيعات
if (fs.existsSync(path.join(ROOT, 'taj-art.js'))) { load('taj-art.js'); [...(T.ART || []), ...(T.TAWQIAT || [])].forEach(a => links(JSON.stringify(a)).forEach(([k, id]) => { if (!known(k, id)) wrong.push(`taj-art.js أو taj-tawqiat.js / ${a.id}: رابط لا يوجد ${k}:${id}`); })); }
(T.SEE_USED = all.flatMap(({ l }) => l.see || [])).forEach(k => { if (!/^taj:/.test(k) && !(T.SEE || {})[k]) wrong.push(`الرابط ${k} بلا اسم في SEE داخل taj-data.js`); });

const arab = all.filter(({ l }) => (T.NATIONS[l.na] || [])[1]).length;
if (all.length > 10 && arab * 2 <= all.length) warn.push(`الرسائل العربية أقل من النصف: ${arab} من ${all.length}`);
if (warn.length) console.log('تاج الرسائل، للمراجعة:\n  ' + warn.join('\n  '));
if (wrong.length) { console.error('لم يُكتب فهرس تاج الرسائل:\n  ' + [...new Set(wrong)].join('\n  ')); process.exit(1); }

/* ---------- الكتابة ---------- */
const P = Object.keys(T.PURPOSES), one = (v) => [].concat(v), r1 = (p) => p ? [p[0], +p[1].toFixed(1), +p[2].toFixed(1)] : 0;
const rows = all.sort((a, b) => a.l.y - b.l.y || (a.l.id < b.l.id ? -1 : 1)).map(({ l, si, fi }) => {
    const r = [l.id, l.ar, l.from.n, l.to.n, l.y, l.ca || 0, one(l.lang).join(' '), l.pur.map(p => P.indexOf(p)), l.g, l.na, si, fi, r1(l.at), r1(l.to_at), l.why, (l.picks || []).join(' '), l.x || 0];
    while (!r[r.length - 1]) r.pop(); return r;
});
const out = `/* فهرس «تاج الرسائل». تولده الأداة: node tools/search-index.js ، ولا يُعدّل باليد.
   [المعرّف, العنوان, المرسل, المستلم, السنة, تقريبية, اللغات, الأغراض بترتيبها في taj-data.js, الثبوت, الأمة, رقم الرف, رقم الملف فيه, من أين, إلى أين, لماذا تُقرأ, المختارات, سطرا المراسلة] */
window.TAJ_INDEX = [
${rows.map(r => JSON.stringify(r)).join(',\n')}
];
`;
const was = fs.existsSync(path.join(ROOT, 'taj-index.js')) ? read('taj-index.js') : '';
if (CHECK) { if (was !== out) { console.error('فهرس تاج الرسائل قديم. شغّل الأداة دون --check'); process.exit(1); } } else if (was !== out) fs.writeFileSync(path.join(ROOT, 'taj-index.js'), out);
console.log(`تاج الرسائل: ${all.length} رسالة، منها ${arab} عربية (${Math.round(arab / all.length * 100)}%) و${all.length - arab} لغير العرب، و${(T.TAWQIAT || []).length} توقيعًا.`);
if (STATS) {
    const count = (f, name) => { const n = {}; all.forEach(({ l, s }) => one(f(l, s)).forEach(k => { n[k] = (n[k] || 0) + 1; })); return Object.entries(n).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${name(k)} ${v}`).join('، '); };
    console.log('الثبوت: ' + count(l => l.g, k => T.GRADES[k][0])); console.log('الأمم: ' + count(l => l.na, k => T.NATIONS[k][0])); console.log('اللغات: ' + count(l => l.lang, k => T.LANGS[k][0]));
    console.log('الرفوف: ' + count((l, s) => s.ar, k => k)); console.log('القارات: ' + count(l => l.na, k => k) .replace(/.*/, '') + count(l => T.NATIONS[l.na][2], k => k)); console.log('الأغراض: ' + count(l => l.pur, k => T.PURPOSES[k]));
    const none = Object.keys(T.NATIONS).filter(k => !all.some(({ l }) => l.na === k)); if (none.length) console.log('أمم بلا رسائل: ' + none.map(k => T.NATIONS[k][0]).join('، '));
}
