/* =====================================================================
   أداة فحص «محاسن الأخلاق وأضدادها»  ·  hejaili.com
   ---------------------------------------------------------------------
       node tools/akhlaq-check.js     تقرأ akhlaq-data.js وملفات الأزواج، وتتوقف إن وجدت:
     خلقًا تنقصه خانة أو أُفرغت · حديثًا بلا من أخرجه، أو خارج الصحيحين بلا حكم، أو حكمه ضعيف
     آية بلا نص (شغّل قبلها node tools/atlas-verses.js) · قولًا أو شعرًا بلا مرجع · قصة بلا مصدر أو درجة
     رابطًا إلى خلق أو باب رزق أو موضوع أو ملف لا وجود له · معرّفًا مكررًا
   ثم تطبع عدد الأزواج والآيات والأحاديث والقصص.
   ===================================================================== */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), ROOT = path.join(__dirname, '..'), read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const box = vm.createContext({}); box.window = box; const run = (f) => vm.runInContext(read(f), box, { filename: f });
run('akhlaq-data.js'); const K = box.AKHLAQ; K.files.forEach(run); run('in-depth-topics.js'); run('rizq-data.js');
const wrong = [], ids = new Set(), topics = new Set(box.IN_DEPTH.topics.map(t => t.id)), rizq = new Set([...box.RIZQ.open, ...box.RIZQ.closed, ...box.RIZQ.sections].map(x => x.id)), say = (p, t) => wrong.push(`${p.id}: ${t}`);
K.pairs.forEach(p => { if (ids.has(p.id)) say(p, 'معرّف مكرر'); ids.add(p.id); });
const groups = new Set(K.groups.map(g => g[0])), intro = new Set(K.sections.map(s => s.id)), similar = new Set(K.similar.map(s => s.id)), VIEWS = ['compare', 'ask', 'ayat', 'ahadith', 'weak', 'intro'];
const aya = (p, t) => { for (const m of String(t).matchAll(/\{\{[^}]*\}\}/g)) if (!/^\{\{\d+:\d+(-\d+)?\|[^}]+\}\}$/.test(m[0])) say(p, 'آية لم تُنقل: ' + m[0]); };
const every = (v, f) => { if (typeof v === 'string') f(v); else if (Array.isArray(v)) v.forEach(x => every(x, f)); else if (v && typeof v === 'object') Object.values(v).forEach(x => every(x, f)); };
const hadith = (p, d) => { if (!d.h || !d.src) return say(p, 'حديث بلا نص أو بلا من أخرجه'); if (!/البخاري \(|مسلم( في المقدمة)? \(/.test(d.src) && !d.gr) say(p, 'حديث خارج الصحيحين بلا حكم: ' + d.h.slice(0, 40)); if (/ضعيف/.test(d.gr || '')) say(p, 'حديث ضعيف في موضع الصحيح: ' + d.h.slice(0, 40)); if (!d.n) say(p, 'حديث بلا راوٍ: ' + d.h.slice(0, 40)); };
const link = (p, h) => { const [f, a = ''] = h.split('#'), [x, y] = a.split('/'); if (f && !fs.existsSync(path.join(ROOT, f))) return say(p, 'ملف لا وجود له: ' + h); if (f === 'in-depth.html' && x && !topics.has(x)) say(p, 'موضوع لا وجود له: ' + h); if (f === 'rizq.html' && x && !rizq.has(x)) say(p, 'باب لا وجود له: ' + h); if (!f && !(ids.has(x) || VIEWS.includes(x) && (!y || (x === 'intro' ? intro : x === 'compare' ? similar : ids).has(y)))) say(p, 'خلق لا وجود له: ' + h); };
const later = [];
K.pairs.forEach(p => {
    ['id', 'ar', 'op', 'en', 'icon', 'one', 'two'].forEach(k => p[k] || say(p, 'ينقصه ' + k)); if (!groups.has(p.g)) say(p, 'مجموعة لا وجود لها');
    ['diff', 'q', 'd', 'st', 'say', 'signs', 'how', 'exc', 'tales', 'weak', 'ask', 'l'].forEach(k => (p[k] || []).length || say(p, 'خانة فارغة: ' + k)); ['q', 'd', 'why', 'harm', 'cure'].forEach(k => ((p.opp || {})[k] || []).length || say(p, 'خانة فارغة في الضد: ' + k));
    if (!(p.deg && p.deg.x.length)) say(p, 'بلا درجات'); if (!p.over || !['less', 'mid', 'more'].every(k => p.over[k] && p.over[k].length === 2)) say(p, 'رسم الحد ناقص'); ['home', 'work', 'market', 'phone'].forEach(k => (p.now || {})[k] || say(p, 'ينقصه موقف: ' + k)); if (!((p.poem || []).length + (p.wis || []).length + (p.prov || []).length)) say(p, 'بلا شيء مما قيل فيه');
    [...p.d, ...p.opp.d].forEach(d => hadith(p, d)); every(p, t => { aya(p, t); if (/undefined|NaN|TODO|؟؟/.test(t)) say(p, 'نص ناقص: ' + t.slice(0, 60)); });
    [...p.say, ...(p.opp.say || []), ...(p.wis || [])].forEach(s => s[0] && s[2] || say(p, 'قول بلا مرجع: ' + s)); (p.poem || []).forEach(v => v.who && v.ref || say(p, 'شعر بلا قائل أو مرجع')); [...p.st, ...p.tales].forEach(s => s.s && [1, 2, 3].includes(s.g) || say(p, 'قصة بلا مصدر أو درجة: ' + s.t)); p.weak.forEach(w => w.ar && w.v && w.x || say(p, 'حديث لا يصح بلا تفصيل')); p.exc.forEach(e => e[1] && (e[2] || e[3]) || say(p, 'استثناء بلا قائل: ' + e[0]));
    p.l.forEach(([h]) => /^#/.test(h) && !ids.has(h.slice(1)) && !h.includes('/') ? later.push(`${p.id} ← ${h}`) : link(p, h));
});
K.sections.forEach(s => s.b.forEach(x => { if (x.t === 'd') hadith(s, x); if (x.t === 'l') x.l.forEach(([h]) => link(s, h)); every(x, t => aya(s, t)); }));
if (wrong.length) { console.error(wrong.join('\n')); process.exit(1); }
const n = (f) => K.pairs.reduce((a, p) => a + f(p), 0), set = (f) => new Set(K.pairs.flatMap(f)).size;
console.log(`سليم: ${K.pairs.length} زوجًا · آيات ${set(p => [...p.q, ...p.opp.q])} · أحاديث ${set(p => [...p.d, ...p.opp.d].map(d => d.src + d.h.slice(0, 30)))} · قصص ${n(p => p.st.length + p.tales.length)} · أقوال ${n(p => p.say.length + (p.opp.say || []).length)} · أمثال ${n(p => (p.wis || []).length + (p.prov || []).length)} · لا يصح ${n(p => p.weak.length) + K.weak.length}`);
if (later.length) console.log('روابط إلى أخلاق لم تُكتب بعد (لا تظهر في الصفحة): ' + later.join('، '));
