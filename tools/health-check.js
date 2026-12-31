/* =====================================================================
   أداة فحص قسم الصحة  ·  hejaili.com
   ---------------------------------------------------------------------
       node tools/health-check.js     تقرأ كل ملفات التبويبات، وتتوقف إن وجدت:
     بطاقة بلا نبذة، أو بلا قيمة غذائية ولا سبب، أو بلا تحذير · فائدة بلا درجة · رقمًا خارج المعقول
     معرّفًا مكررًا · رابطًا إلى بطاقة أو موضوع لا وجود له · آية تخالف نص المصحف في saah.html · حديثًا بلا من أخرجه
   ===================================================================== */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), ROOT = path.join(__dirname, '..'), read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const box = vm.createContext({}); box.window = box; const run = (f) => vm.runInContext(read(f), box, { filename: f });
run('health-data.js'); const H = box.HEALTH; [...new Set(H.TABS.flatMap(t => t.files))].forEach(run); run('in-depth-topics.js'); run('cities-data.js');
const deep = new Set(box.IN_DEPTH.topics.map(t => t.id)), city = new Set((box.CITIES.cities || box.CITIES.list).map(c => c.id)), dua = new Set([...read('dua-data.js').matchAll(/"id":"([^"]+)","b":"([^"]+)"/g)].map(m => m[2] + '/' + m[1])), geo = new Set([...read('geography-land.js').matchAll(/\{ id: "([^"]+)"/g)].map(m => m[1])), peo = new Set([...read('peoples-data.js').matchAll(/id: ?['"]([a-z-]+)['"]/g)].map(m => m[1])), wrong = [], seen = new Set(), say = (x, t) => wrong.push(`${x.id}: ${t}`);
const Q = JSON.parse(read('saah.html').match(/<script type="application\/json" id="quran-data">([\s\S]*?)<\/script>/)[1]).map(s => s.join(' ').replace(/[ۖۗۘۚۛۜ۞۩]/g, '').replace(/ +/g, ' '));
const all = (v, f) => { if (typeof v === 'string') f(v); else if (Array.isArray(v)) v.forEach(i => all(i, f)); else if (v && typeof v === 'object') { f(v); Object.values(v).forEach(i => all(i, f)); } };
const TOOLS = new Set(['find', 'compare', 'seasons', 'table', ...H.TABS.map(t => t.id)]);
const text = (x, v) => all(v, (o) => {
    if (typeof o === 'string') { for (const [, k, id] of o.matchAll(/\[\[([a-z]+):([^\]|]+)\|[^\]]*\]\]/g)) link(x, k, id); if (/undefined|NaN|TODO/.test(o)) say(x, 'نص ناقص: ' + o.slice(0, 60)); }
    else { if (o.aya && !Q.some(s => (' ' + s + ' ').includes(' ' + o.aya.replace(/[ۖۗۘۚۛۜ۞۩]/g, '').replace(/ +/g, ' ').trim() + ' '))) say(x, 'آية تخالف المصحف: ' + o.aya); if (o.aya && !o.at) say(x, 'آية بلا موضع'); if (o.d && !Array.isArray(o.d) && typeof o.d === 'string' && !o.by) say(x, 'حديث بلا من أخرجه'); if (o.v && !o.by) say(x, 'شعر بلا قائل'); if (o.say && !o.by) say(x, 'قول بلا صاحب'); }
});
const link = (x, k, id) => { const a = id.split('/')[0]; if (k === 'h' ? !H.byId[a] : k === 'go' ? !TOOLS.has(a) : k === 'in' ? !deep.has(a) : k === 'city' ? !city.has(a) : k === 'dua' ? !dua.has(id) : k === 'geo' ? !geo.has(a) : k === 'peo' ? !peo.has(a) : k !== 'emp') say(x, `رابط لا وجود له: ${k}:${id}`); if ((k === 'in' && !id.includes('/') || ['dua', 'geo', 'peo'].includes(k)) && !H.NAMES[k + ':' + id]) say(x, `رابط بلا اسم في NAMES: ${k}:${id}`); };
const TOP = { kcal: 900, water: 100, carb: 100, sugar: 100, fiber: 60, prot: 60, fat: 100, c: 2000, a: 2000, k: 1000, e: 60, fol: 700, b1: 5, b2: 5, b3: 40, b5: 10, b6: 5, pot: 3500, mg: 600, ca: 1500, fe: 40, cu: 5, mn: 12, zn: 12, ph: 1300, na: 6000 };
const nums = (x, n, name) => { for (const k of Object.keys(H.NUT)) { if (!(k in n)) say(x, `${name}: العنصر ${k} غير مكتوب`); else if (n[k] !== null && !(n[k] >= 0 && n[k] <= TOP[k])) say(x, `${name}: ${k} خارج المعقول: ${n[k]}`); } const s = (n.water || 0) + (n.carb || 0) + (n.prot || 0) + (n.fat || 0); if (s < 90 || s > 107) say(x, `${name}: مجموع الماء والكربوهيدرات والبروتين والدهن ${s.toFixed(1)}`); if (n.sugar != null && n.fiber != null && n.sugar + n.fiber > n.carb + 2) say(x, `${name}: السكر والألياف أكثر من الكربوهيدرات`); const e = 4 * n.carb + 4 * n.prot + 9 * n.fat; if (n.kcal > e * 1.3 + 5 || n.kcal < e * .6 - 5) say(x, `${name}: السعرات ${n.kcal} والمحسوب ${e.toFixed(0)}`); };
for (const x of H.items) {
    if (seen.has(x.id) || TOOLS.has(x.id)) say(x, 'معرّف مكرر'); seen.add(x.id);
    ['ar', 'en', 'sum', 'c', 'gr'].forEach(k => x[k] || say(x, 'ينقصه ' + k)); if (!H.groups[x.gr]) say(x, 'مجموعة غير معرّفة'); if (!(x.about || []).length) say(x, 'بلا نبذة');
    if (!x.n && !x.near) say(x, 'بلا قيمة غذائية ولا سبب'); if (x.n) nums(x, x.n, x.ar); if (x.nearOf && !(H.byId[x.nearOf] || {}).n) say(x, 'nearOf بلا أرقام'); if (x.n && !x.serv) say(x, 'بلا حصة'); (x.alt || []).forEach(a => nums(x, a.n, a.ar));
    if (!(x.good || []).length) say(x, 'بلا فوائد'); (x.good || []).forEach(g => { if (!H.GRADES[g[0]] || !g[1]) say(x, 'فائدة بلا درجة: ' + g); }); if (!(x.warn || []).length) say(x, 'بلا تحذير'); (x.warn || []).forEach(w => { if (!H.WARN[w[0]] || w[0] !== 'none' && !w[1]) say(x, 'تحذير بلا نوع: ' + w); });
    (x.months || []).forEach(m => m >= 1 && m <= 12 || say(x, 'شهر خطأ')); (x.links || []).forEach(l => link(x, l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1))); text(x, x);
}
Object.entries(H.intro).forEach(([t, I]) => text({ id: t + '/before' }, I));
if (wrong.length) { console.error(wrong.join('\n')); process.exit(1); }
const by = {}; H.items.forEach(x => by[x.tab] = (by[x.tab] || 0) + 1); console.log('سليم: ' + Object.entries(by).map(([t, n]) => `${t} ${n}`).join('، ') + ` · فوائد ${H.items.reduce((n, x) => n + x.good.length, 0)} · تحذيرات ${H.items.reduce((n, x) => n + x.warn.length, 0)}`);
