/* =====================================================================
   فحص المذاهب الأربعة  ·  hejaili.com
   ---------------------------------------------------------------------
       node tools/madhahib-check.js                      البنية: يرفض مسألة ينقصها قول مذهب أو نصه أو مصدره أو دليله، وكل مرجع أو رابط لا يوجد
       node tools/madhahib-check.js --texts <مجلد>       ومعها النصوص: كل قول بين علامتي تنصيص يُقابل بكتابه في صفحته
   والمجلد فيه ملف لكل كتاب من OpenITI اسمه رمزه في BOOKS: ‏hidaya.txt مثلًا. وموضع الملف في المستودع مكتوب في BOOKS نفسها. وما ليس في المجلد يُترك.
   ===================================================================== */
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
global.window = {};
fs.readdirSync(ROOT).filter(f => /^madhahib-.*\.js$/.test(f)).sort((a, b) => (b === 'madhahib-data.js') - (a === 'madhahib-data.js')).forEach(f => require(path.join(ROOT, f)));
const M = window.MADHAHIB, bad = [], no = (w, t) => bad.push(`${w}: ${t}`);

/* ---------- المراجع والروابط ---------- */
const REF = /^([a-z]+):(\S+)$/, quotes = [];
const okRef = (r, w) => { if (typeof r !== 'string' || !r) return no(w, 'مرجع ناقص'); if (r[0] === '=') return; const m = REF.exec(r); if (!m || !M.BOOKS[m[1]]) no(w, `مرجع لا يُعرف «${r}»`); else if (!/^([\dXV-]+\/[\w-]+|رقم[- ]\d+|[\w]+\/رقم-\d+)$/.test(m[2])) no(w, `المرجع بلا صفحة «${r}»`); };
const ids = new Set(['', 'books']);
const add = (t, l) => { if (!l) return; ids.add(t); l.forEach(s => { if (ids.has(`${t}/${s.id}`)) no(t, `معرّف مكرر ${s.id}`); ids.add(`${t}/${s.id}`); (s.b || []).forEach(x => { if (x && x.card && x.id) ids.add(`${t}/${x.id}`); if (x && x.id && t === 'imams') ids.add(`imams/${s.id}/${x.id}`); }); }); };
['origins', 'imams', 'usul', 'masail', 'spread', 'follow', 'sayings'].forEach(t => add(t, M[t])); (M.asbab || []).forEach(s => ids.add('masail/' + s.id)); ['time', 'meet'].forEach(x => ids.add('imams/' + x)); (M.imams || []).forEach(i => ['bitaqa', 'rihla'].forEach(x => ids.add(`imams/${i.id}/${x}`)));
(M.countries || []).forEach(c => ids.add('spread/' + c.id)); ['asbab', 'bilad'].forEach(x => { ids.add('masail/' + x); ids.add('spread/' + x); });
const link = (h, w) => { const [p, a] = h.split('#'); if (!p) { if (!ids.has(a)) no(w, `رابط إلى ما لا يوجد «${h}»`); } else if (!/^https?:/.test(p) && !fs.existsSync(path.join(ROOT, p))) no(w, `صفحة لا توجد «${p}»`); };
const walk = (v, w) => {
    if (typeof v === 'string') { for (const m of v.matchAll(/\[\[([^\]|]+)\|/g)) link(m[1], w); if (/\{\{\d+:\d+(-\d+)?(~[^}]*)?\}\}/.test(v)) no(w, 'آية لم تُنقل من المصحف: شغّل tools/atlas-verses.js'); return; }
    if (!v || typeof v !== 'object') return;
    if (Array.isArray(v)) { if (v[0] === 'q') { if (!/^\{\{/.test(v[1])) { okRef(v[2], w); quotes.push([v[1], v[2], w]); } return walk(v[1], w); } if (v.length >= 2 && v.length <= 3 && typeof v[0] === 'string' && typeof v[1] === 'string' && REF.test(v[1]) && !REF.test(v[0])) { okRef(v[1], w); quotes.push([v[0], v[1], w]); } return v.forEach((x, i) => walk(x, `${w}/${(x && x.id) || i}`)); }
    if (v.s && typeof v.s !== 'number' && !/^[hmsb]$/.test(v.s) && typeof v.s !== 'object') okRef(v.s, w); if (Array.isArray(v.s)) v.s.forEach(r => okRef(r, w));
    if (v.l) v.l.forEach(x => link(x[0], w));
    if (v.h && v.src !== undefined) { if (!v.src) no(w, 'حديث بلا تخريج'); if (!/البخاري|مسلم/.test(v.src) && !v.gr) no(w, `حديث بلا حكم (${v.src})`); if (/ضعيف|موضوع|منكر/.test(v.gr || '')) no(w, 'حديث لا يصح في غير بابه'); }
    Object.entries(v).forEach(([k, x]) => { if (k === 'facts') x.forEach(f => okRef(f[2], w)); else if (k !== 'l' && k !== 's' || (k === 's' && x && !Array.isArray(x) && typeof x === 'object')) walk(x, `${w}.${k}`); });
};
Object.entries(M).forEach(([k, v]) => { if (!['BOOKS', 'schools', 'tabs'].includes(k)) walk(v, k); });

/* ---------- المسائل ---------- */
const AUTH = /^(اللجنة الدائمة|ابن باز|ابن عثيمين)$/, OWN = { h: 'hidaya radd badaic mabsut usulsar', m: 'khalil dusuqi kharshi dhakhira', s: 'minhaj mughnim tuhfa rawda majmuc umm', b: 'iqnac kashshaf muntaha' };
(M.masail || []).forEach(x => {
    const w = 'masail/' + x.id; ['id', 'bab', 'ar', 'say', 'why', 'agree', 'fat'].forEach(k => { if (!x[k]) no(w, `ينقصه ${k}`); });
    M.schools.forEach(s => { const y = (x.say || {})[s.id]; if (!y) return no(w, `ينقصه قول ${s.pl}`); if (!y.r) no(w, `${s.pl}: بلا قول`); if (!y.e) no(w, `${s.pl}: بلا دليل`); if (!y.q || !y.q[0]) no(w, `${s.pl}: بلا نص من كتاب معتمد`); else if (!OWN[s.id].split(' ').includes(String(y.q[1]).split(':')[0])) no(w, `${s.pl}: المصدر ليس من كتب المذهب (${y.q[1]})`); });
    (x.fat || []).forEach(f => { if (!AUTH.test(f[0])) no(w, `فتوى من غير الجهات الثلاث: ${f[0]}`); if (!f[1] || !f[2]) no(w, 'فتوى بلا نص أو مصدر'); });
    if (M.babs && !M.babs.some(b => b.id === x.bab)) no(w, `باب لا يُعرف ${x.bab}`);
});

/* ---------- مقابلة النصوص بكتبها ---------- */
const at = process.argv.indexOf('--texts'); let seen = 0;
if (at > 0) {
    const DIR = process.argv[at + 1], books = {}, bare = (s) => s.replace(/\(\D?\d{1,2}\)/g, ' ').replace(/[\u0610-\u061a\u064b-\u065f\u0670\u0640\u06d6-\u06ed\u08d3-\u08ff]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/[ىئ]/g, 'ي').replace(/ؤ/g, 'و').replace(/ة/g, 'ه').replace(/[^\u0621-\u064a0-9]/g, '').replace(/ء/g, '');
    const load = (k) => books[k] !== undefined ? books[k] : (books[k] = (() => { const f = path.join(DIR, k + '.txt'); if (!fs.existsSync(f)) return null; const t = fs.readFileSync(f, 'utf8').split('#META#Header#End#').pop().replace(/\n~~/g, ' ').replace(/ms[A-Z]?\d+/g, ''), pages = {}; let all = ''; t.split(/(PageV\w+P\w+)/).reduce((buf, x) => { const m = /^PageV(\w+)P(\w+)$/.exec(x); if (!m) return buf + x; const key = `${m[1].replace(/^0+/, '') || '0'}/${m[2].replace(/^0+/, '') || '0'}`, b = bare(buf); (pages[key] = pages[key] || []).push(all.length); all += b; return ''; }, ''); return { all, pages }; })());
    quotes.forEach(([t, r, w]) => {
        const [k, p] = r.split(':'), b = M.BOOKS[k] && load(k); if (!b) return; seen++;
        const parts = t.split(/…|\.\.\.|\{\{[^}]*\}\}|\[[^\]]*\]/).map(bare).filter(x => x.length > 2), starts = b.pages[p];
        const near = (from) => { let i = b.all.indexOf(parts[0], Math.max(0, from)); if (i < 0) return -1; let e = i + parts[0].length; for (const x of parts.slice(1)) { const j = b.all.indexOf(x, e); if (j < 0 || j - e > 2500) return -1; e = j + x.length; } return i; };
        if (!parts.length) return; if (near(0) < 0 && !(starts || []).some(s => near(s - 50) >= 0)) return no(w, `النص ليس في ${M.BOOKS[k][0]}: «${t.slice(0, 50)}»`);
        if (starts && !starts.some(s => { const i = near(s - 5); return i >= 0 && i - s < 6000; })) no(w, `النص في غير صفحته ${r}: «${t.slice(0, 50)}»`);
    });
}
if (bad.length) { console.error(`توقف الفحص: ${bad.length}\n - ` + bad.slice(0, 60).join('\n - ')); process.exit(1); }
const n = (l) => (l || []).length;
console.log(`سليم. أئمة ${n(M.imams)}، ومسائل ${n(M.masail)}، وأقسام ${['origins', 'usul', 'asbab', 'spread', 'follow', 'sayings'].reduce((a, t) => a + n(M[t]), 0)}، ونصوص بصفحاتها ${quotes.length}${at > 0 ? `، قوبل منها ${seen}` : ''}.`);
