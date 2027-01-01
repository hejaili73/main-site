#!/usr/bin/env node
/* =====================================================================
   الأحاديث المشهورة التي لا تصح  ·  hejaili.com
   ---------------------------------------------------------------------
     node tools/hadith-weak.js fetch <مجلد المصادر>     ينزّل كتبها من OpenITI (مرة واحدة)
     node tools/hadith-weak.js <مجلد المصادر>           يقرأ tools/hadith-weak.txt، ويقابل كل سطر بكتابه، ويكتب hadith-weak.json
     node tools/hadith-weak.js <مجلد المصادر> -v        ويطبع ما اختاره من الأحاديث الصحيحة لمراجعتها
     node tools/hadith-weak.js --stats                  الأعداد بالحكم والموضوع (بلا مصادر)

   لا يُكتب حكم من الذاكرة: كل سطر v فيه كلمات من الكتاب نفسه، والأداة تبحث عنها في الموضع الذي ذُكر فيه الحديث، وتستخرج منه الرقم أو الصفحة. فإن لم تجدها وقفت.

   البطاقة في tools/hadith-weak.txt، وتُفصل البطاقات بسطر فارغ:
     = الموضوع                       يبدأ به كل موضوع، واسمه من TOPICS هنا
     # 12 النص / نص آخر              الرقم تكتبه الأداة للبطاقة الجديدة ولا يتغير. والأول هو المعروض، والباقي صيغ يُبحث بها وتظهر تحته
     ! موضوع                         لا أصل له | موضوع | باطل | ضعيف جدًا | ضعيف | مختلف فيه
     v hut: كلمات الحكم              الكتاب من BOOKS في hadith-weak-read.js. والحكم لصاحب الكتاب
     v talkhis > ابن حبان: كلماته    الحكم لغير صاحب الكتاب، نقله عنه
     v kashf!: كلمات                 حكم عام على الباب كله، لا على هذا اللفظ وحده
     v jidd= كلمات                   الكتاب نفسه لما لا يصح، وذكره فيه هو الحكم، وليس عنده لفظ حكم يُنقل
     v jami                          حكم الألباني في «ضعيف الجامع الصغير» أو صحيحه، يُستخرج هو ورقمه
     v @فتوى: نص                     مصدر خارج هذه الكتب. يُكتب فيه: القائل | الكتاب | الموضع | الحكم
     p ...                           من صححه أو حسّنه، بصيغة v. وهي للمختلف فيه
     r سبب الحكم في سطر              ويُترك في «لا أصل له» وحده
     o من قاله في الحقيقة
     s كلمات متتابعة من حديث صحيح    تبحث عنها الأداة في الكتب الستة، وتأخذ الصحيح أو الحسن وحده. ويُزاد قبلها رقمه إن لزم: s b6018: كلماته
     s 20:114: كلمات من الآية
     s @حديث في غير الكتب الستة: النص | من أخرجه وحكمه
     n ملاحظة
     k كلمات يبحث بها الناس، ولا تُعرض
   ===================================================================== */
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), R = require('./hadith-weak-read.js'), H = require('../hadith-search.js');
const ROOT = path.join(__dirname, '..'), SRCF = path.join(__dirname, 'hadith-weak.txt'), OUT = path.join(ROOT, 'hadith-weak.json'), arg = process.argv.slice(2), read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const TOPICS = ['العلم والعلماء', 'النساء والزواج', 'الأولاد والوالدان', 'الطعام والشراب', 'الصحة والطب', 'الأوطان والأقوام', 'الأخلاق والمعاملة', 'الأخوة والصحبة', 'الدعاء والذكر', 'الصلاة والمساجد', 'رمضان ورجب وشعبان وعاشوراء', 'القرآن وفضائل السور', 'الحج والزيارة', 'الدنيا والموت', 'المال والرزق والعمل', 'النبي ﷺ والأنبياء', 'الصحابة وآل البيت', 'الخلق والعقل والغيب', 'الحكم والقضاء والفقه', 'الفتن وآخر الزمان', 'أمثال وحكم تُظن أحاديث'];
const GRADES = ['لا أصل له', 'موضوع', 'باطل', 'ضعيف جدًا', 'ضعيف', 'مختلف فيه'];
const LISTED = { jidd: 'ذكره فيما ليس بحديث', mawduat: 'ذكره في الموضوعات', saghani: 'ذكره في الموضوعات', tanzih: 'ذكره في الموضوعات', fattani: 'ذكره في الموضوعات', shawkani: 'ذكره في الموضوعات', talkhis: 'ذكره في الموضوعات', manar: 'ذكره في الأحاديث المكذوبة', qussas: 'ذكره فيما يرويه القصاص ولا يصح', masnu: 'ذكره في الموضوعات', ilal: 'ذكره في الأحاديث الواهية' };
const stats = (D) => { const c = (f) => { const m = {}; D.cards.forEach(x => { m[f(x)] = (m[f(x)] || 0) + 1; }); return m; }; console.log(`${D.cards.length} حديثًا`); console.log(c(x => x.g)); console.log(c(x => D.topics[x.tp])); };
if (arg[0] === '--stats') { stats(JSON.parse(fs.readFileSync(OUT, 'utf8'))); process.exit(); }
if (arg[0] === 'fetch') {
    const dir = arg[1]; fs.mkdirSync(dir, { recursive: true }); const by = {}; for (const [k, b] of Object.entries(R.BOOKS)) (by[b.r] = by[b.r] || []).push([k, b.f]);
    for (const [r, L] of Object.entries(by)) { if (L.every(([k]) => fs.existsSync(path.join(dir, k + '.txt')))) continue; const g = path.join(dir, r); if (!fs.existsSync(g)) cp.execFileSync('git', ['clone', '-q', '--depth', '1', '--filter=blob:none', '--no-checkout', `https://github.com/OpenITI/${r}.git`, g]); const all = cp.execFileSync('git', ['-C', g, 'ls-tree', '-r', '--name-only', 'HEAD'], { maxBuffer: 1e8 }).toString().split('\n'); for (const [k, f] of L) { const p = all.find(x => x.endsWith('/' + f) || x.endsWith('/' + f + '.completed') || x.endsWith('/' + f + '.mARkdown')); if (!p) throw new Error('غير موجود: ' + f); fs.writeFileSync(path.join(dir, k + '.txt'), cp.execFileSync('git', ['-C', g, 'show', 'HEAD:' + p], { maxBuffer: 1e9 })); console.log(k); } }
    process.exit();
}
const SRC = arg[0]; if (!SRC) { console.error('اكتب مجلد المصادر: node tools/hadith-weak.js <المجلد>'); process.exit(1); }
const errs = [], warn = [], E = {}, load = (k) => E[k] || (E[k] = R.entries(SRC, k).map(e => ({ ...e, w: e.f.trim().split(' ') })));
const W = (s) => R.fold(s).split(' ').filter(Boolean);

/* ---------- الكتب الستة ---------- */
const M = JSON.parse(read('hadith-books.json')), six = [], byId = new Map(); for (const b of M.books) for (const [f] of b.show) for (const r of JSON.parse(read(f))) { const h = { id: r[0], t: r[3], g: r[4], k: 0, f: ' ' + R.fold(r[3]) + ' ' }; six.push(h); byId.set(h.id, h); }
for (const b of M.books) for (const f of b.find) for (const l of read(f).split('\n')) { const x = l.split('\t'); if (x.length > 3) { const h = byId.get(b.k + x[0]); if (h) h.k = +x[2]; } }
const Q = JSON.parse(read('saah.html').match(/<script type="application\/json" id="quran-data">([\s\S]*?)<\/script>/)[1]), SURA = 'الفاتحة البقرة آل_عمران النساء المائدة الأنعام الأعراف الأنفال التوبة يونس هود يوسف الرعد إبراهيم الحجر النحل الإسراء الكهف مريم طه الأنبياء الحج المؤمنون النور الفرقان الشعراء النمل القصص العنكبوت الروم لقمان السجدة الأحزاب سبأ فاطر يس الصافات ص الزمر غافر فصلت الشورى الزخرف الدخان الجاثية الأحقاف محمد الفتح الحجرات ق الذاريات الطور النجم القمر الرحمن الواقعة الحديد المجادلة الحشر الممتحنة الصف الجمعة المنافقون التغابن الطلاق التحريم الملك القلم الحاقة المعارج نوح الجن المزمل المدثر القيامة الإنسان المرسلات النبأ النازعات عبس التكوير الانفطار المطففين الانشقاق البروج الطارق الأعلى الغاشية الفجر البلد الشمس الليل الضحى الشرح التين العلق القدر البينة الزلزلة العاديات القارعة التكاثر العصر الهمزة الفيل قريش الماعون الكوثر الكافرون النصر المسد الإخلاص الفلق الناس'.split(' ').map(x => x.replace('_', ' '));
// كلمات المصحف بالرسم الإملائي على التقريب، للمقابلة وحدها
const bones = (s) => s.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF\u0640\u200A\u2060]/g, '').replace(/[ٱأإآا]/g, '').replace(/[یىئ]/g, 'ي').replace(/ک/g, 'ك').replace(/ؤ/g, 'و').replace(/ة/g, 'ه').replace(/[ءوي]/g, '').replace(/[^ب-ي ]/g, '');
// موضع كلمات متتابعة في نص، ويعيدها كما هي فيه
const slice = (text, want, f = R.fold) => { const o = text.split(' '), F = o.map(x => f(x).replace(/ /g, '')), ix = F.map((x, i) => x ? i : -1).filter(i => i >= 0), w = want.filter(Boolean); for (let a = 0; a + w.length <= ix.length; a++) { let ok = 1; for (let j = 0; j < w.length; j++) if (F[ix[a + j]] !== w[j]) { ok = 0; break; } if (ok) return { a: ix[a], b: ix[a + w.length - 1] + 1, t: o.slice(ix[a], ix[a + w.length - 1] + 1).join(' '), all: ix.length, from: a }; } return null; };
const trim = (s) => s.replace(/\s*\(\d+\)|\*/g, '').replace(/^[\s.،:؛"'«»()\[\]*\/-]+/, '').replace(/[\s،:؛"'«(\[*\/-]+$/, '').replace(/\s*\/\/\s*/g, ' ').trim();

/* ---------- قراءة البطاقات ---------- */
const lines = fs.readFileSync(SRCF, 'utf8').split('\n'), cards = []; let tp = -1, cur = null, top = 0;
lines.forEach((l, i) => {
    if (!l.trim()) { cur = null; return; } if (l.startsWith('//')) return; const c = l[0], v = l.slice(1).trim();
    if (c === '=') { tp = TOPICS.indexOf(v); if (tp < 0) errs.push(`سطر ${i + 1}: موضوع غير معروف «${v}»`); return; }
    if (c === '#') { const m = v.match(/^(\d+)\s+(.*)$/), t = (m ? m[2] : v).split(/\s+\/\s+/); cur = { no: m ? +m[1] : 0, ln: i, t: t[0], a: t.slice(1), tp, v: [], p: [], s: [] }; if (m) top = Math.max(top, +m[1]); cards.push(cur); return; }
    if (!cur) { errs.push(`سطر ${i + 1}: خارج بطاقة`); return; }
    if (c === '!') cur.g = v; else if (c === 'v' || c === 'p') cur[c].push(v); else if (c === 's') cur.s.push(v); else if ('ronk'.includes(c)) cur[c] = v; else errs.push(`سطر ${i + 1}: «${c}» غير معروف`);
});
for (const c of cards) if (!c.no) { c.no = ++top; lines[c.ln] = `# ${c.no} ${lines[c.ln].slice(1).trim()}`; }
{ const s = new Set(); for (const c of cards) { if (s.has(c.no)) errs.push(`رقم مكرر ${c.no}`); s.add(c.no); } }

/* ---------- المقابلة ---------- */
// النص كله، أو كلماته الأربع الأولى إن طال
const keyw = (c) => [c.t, ...c.a].flatMap(x => { const w = W(x).filter(w => w.length > 2); return w.length > 6 ? [w, w.slice(0, 4)] : [w]; });
const share = (e, K) => Math.max(...K.map(k => k.length ? k.filter(w => e.f.includes(w)).length / k.length : 0));
const verdict = (c, s) => {
    if (s[0] === '@') { const x = s.slice(1).split('|').map(y => y.trim()); if (x.length !== 4) { errs.push(`${c.t}: «${s}» ينقصه حقل`); return null; } return x; }
    const as = /^[a-z]+=/.test(s); if (as) s = s.replace('=', ':'); const m = s.match(/^([a-z]+)!?(?:\s*>\s*([^:]+))?(?::\s*(.*))?$/); if (!m || !R.BOOKS[m[1]]) { errs.push(`${c.t}: كتاب غير معروف «${s}»`); return null; }
    const B = R.BOOKS[m[1]], K = keyw(c), L = load(m[1]);
    if (m[1] === 'jami') {
        let best = null; for (const e of L) { const x = e.t.split('¦'), f = ' ' + R.fold(x[0]) + ' '; const q = Math.max(...K.map(k => k.length ? k.filter(w => f.includes(w)).length / k.length - f.length / 4000 : 0)); if (!best || q > best.q) best = { q, e, x }; }
        const w = m[3] && W(m[3]); if (w) { const e = L.find(e => e.f.includes(' ' + w.join(' ') + ' ')); if (e) best = { q: 1, e, x: e.t.split('¦') }; else { const u = w.filter(y => y.length > 2); best = null; for (const e of L) { const x = e.t.split('¦'), f = ' ' + R.fold(x[0]) + ' ', q = u.filter(y => f.includes(y)).length / u.length - f.length / 4000; if (!best || q > best.q) best = { q, e, x }; } } }
        if (best.q < .7) { errs.push(`${c.t}: لم يوجد في الجامع (${best.q.toFixed(2)}: ${best.x[0].slice(0, 70)})`); return null; }
        const g = best.x.slice(1).join(' ').match(/\(([^)]*)\)[^()]{0,40}?انظر حديث رقم: (\d+) في (صحيح|ضعيف) الجامع/); if (!g) { errs.push(`${c.t}: لا حكم في الجامع ${best.e.n}`); return null; }
        c.jm = best.x[0].slice(0, 110); return ['الألباني', `${g[3]} الجامع الصغير`, `رقم ${g[2]}`, g[1].trim().replace(/جدا$/, 'جدًا')];
    }
    if (!m[3]) { errs.push(`${c.t}: «${s}» بلا كلمات`); return null; } const w = W(m[3]); let best = null;
    for (let i = 0; i < L.length; i++) { const e = L[i]; if (!e.f.includes(' ' + w.join(' ') + ' ')) continue; let q = share(e, K); if (B.by === 'p' && q < .6) for (let j = 1; j < 9 && i - j >= 0; j++) q = Math.max(q, share(L[i - j], K) - j * .01); if (!best || q > best.q + 1e-9) best = { q, e }; }
    if (!best) { errs.push(`${c.t}: ليس في ${B.t} «${m[3]}»`); return null; } if (best.q < .6 && !/^[a-z]+!/.test(s)) { errs.push(`${c.t}: «${m[3]}» في ${B.t} في موضع آخر (${best.q.toFixed(2)}): ${best.e.t.slice(0, 80)}`); return null; }
    const z = slice(best.e.t, w), q = as ? LISTED[m[1]] : z ? trim(z.t) : m[3],  pg = best.e.p && best.e.p.split('/'); let loc = B.by === 'n' && best.e.n ? `رقم ${best.e.n}` : pg ? (B.one ? `ص ${pg[1]}` : `${pg[0]}/${pg[1]}`) : ''; if (!loc) errs.push(`${c.t}: لا موضع في ${B.t}`); if (as && !LISTED[m[1]]) errs.push(`${c.t}: «=» لا تصلح مع ${B.t}`);
    return [(m[2] || B.who).trim(), B.t, loc, q, ...(m[2] && !B.own ? [B.who] : [])];
};
const sahih = (c, s) => {
    if (s[0] === '@') { const x = s.slice(1).split('|').map(y => y.trim()); if (x.length !== 2) errs.push(`${c.t}: «${s}» ينقصه حقل`); return ['', x[0], x[1]]; }
    let m = s.match(/^(\d+):(\d+)(?:-(\d+))?(?::\s*(.*))?$/);
    if (m) { const A = []; for (let i = +m[2]; i <= +(m[3] || m[2]); i++) A.push((Q[m[1] - 1] || [])[i - 1]); if (A.some(x => !x)) { errs.push(`${c.t}: آية غير موجودة ${s}`); return null; } const t = A.join(' ').replace(/[ۖۗۘۚۛۜ۞۩]/g, '').replace(/\s*۝\s*/g, ' ').replace(/ +/g, ' ').trim(); let q = t; if (m[4]) { const z = slice(t, m[4].split(' ').map(x => bones(x)).filter(Boolean), (x) => bones(x)); if (!z) { errs.push(`${c.t}: ليس في الآية ${m[1]}:${m[2]} «${m[4]}» :: ${bones(t)}`); return null; } q = z.t; } return ['q', q, `${SURA[m[1] - 1]}: ${m[2]}${m[3] ? '-' + m[3] : ''}`]; }
    m = s.match(/^([a-z]\d+(?:\.\d+)?):\s*(.*)$/); const w = W(m ? m[2] : s), L = (m ? [byId.get(m[1])].filter(Boolean) : six.filter(h => h.k === 1 || h.k === 2)).filter(h => h.f.includes(' ' + w.join(' ') + ' ')); if (!L.length) { errs.push(`${c.t}: لا حديث صحيحًا فيه «${s}»${six.some(h => h.f.includes(' ' + w.join(' ') + ' ')) ? ' (وُجد ضعيفًا)' : ''}`); return null; }
    const P = 'bmdtnj'; L.sort((a, b) => P.indexOf(a.id[0]) - P.indexOf(b.id[0]) || a.t.length - b.t.length); const h = L[0]; if (!(h.k === 1 || h.k === 2)) { errs.push(`${c.t}: ${h.id} ليس صحيحًا ولا حسنًا (${h.g})`); return null; }
    const z = slice(h.t, w); return [h.id, trim(z ? z.t : w.join(' ')), h.id[0] === 'b' || h.id[0] === 'm' ? '' : h.g];
};
const out = [], verbose = [];
for (const c of cards) {
    const at = errs.length; if (!GRADES.includes(c.g)) errs.push(`${c.t}: الحكم «${c.g}»`); if (c.tp < 0) errs.push(`${c.t}: بلا موضوع`); if (!c.v.length) errs.push(`${c.t}: بلا قائل`); if (!c.r && c.g !== 'لا أصل له') errs.push(`${c.t}: بلا سبب`); if (c.g === 'مختلف فيه' && !c.p.length) errs.push(`${c.t}: مختلف فيه بلا من صححه`); if (c.g !== 'مختلف فيه' && c.p.length) errs.push(`${c.t}: فيه من صححه وليس في المختلف فيه`);
    const v = c.v.map(x => verdict(c, x)).filter(Boolean), p = c.p.map(x => verdict(c, x)).filter(Boolean), s = c.s.map(x => sahih(c, x)).filter(Boolean);
    // من حكم بالصحة أو الحسن لا يدخل إلا في المختلف فيه
    for (const x of v) if (/^(صحيح|حسن)/.test(x[3]) && x[1].includes('الجامع')) errs.push(`${c.t}: الألباني ${x[3]} في ${x[1]}. موضعه p`); for (const x of p) if (/^(ضعيف|موضوع)/.test(x[3])) errs.push(`${c.t}: «${x[3]}» في p`);
    // هو في الكتب الستة؟ يُربط به، ويُنبّه إن كان حكمه هناك غير الضعف
    const L = new Set(); for (const t of [c.t, ...c.a]) { const w = W(t); if (w.length < 3) continue; const f = ' ' + w.join(' ') + ' '; for (const h of six) if (h.f.includes(f)) L.add(h); } const good = [...L].filter(h => h.k === 1 || h.k === 2), bad = [...L].filter(h => h.k === 3); if (good.length && c.g !== 'مختلف فيه') warn.push(`${c.no} ${c.t}: لفظه في الكتب الستة بحكم القبول: ${good.slice(0, 4).map(h => h.id + ' ' + h.g).join('، ')}`);
    if (errs.length === at) { const o = { i: 'x' + c.no, t: c.t, g: c.g, tp: c.tp, v }; if (c.a.length) o.a = c.a; if (p.length) o.p = p; if (c.r) o.r = c.r; if (c.o) o.o = c.o; if (s.length) o.s = s; if (c.n) o.n = c.n; if (c.k) o.k = c.k; const l = c.g === 'مختلف فيه' ? [...L] : bad; if (l.length) o.six = l.slice(0, 4).map(h => h.id); out.push(o); verbose.push(`${o.i} ${c.t} | ${c.g}\n   ${v.map(x => x.join(' · ')).join('\n   ')}${c.jm ? '\n   جامع: ' + c.jm : ''}${s.length ? '\n   ✓ ' + s.map(x => x.join(' ')).join('\n   ✓ ') : ''}${o.six ? '\n   ستة: ' + o.six.join(' ') : ''}`); }
}
{ const f = new Map(); for (const c of cards) for (const t of [c.t, ...c.a]) { const k = H.index(t); if (f.has(k) && f.get(k) !== c.no) errs.push(`مكرر: ${t} (${f.get(k)} و${c.no})`); f.set(k, c.no); } }
fs.writeFileSync(SRCF, lines.join('\n')); if (arg.includes('-v')) console.log(verbose.join('\n'));
if (warn.length) console.log('راجع:\n' + warn.join('\n')); if (errs.length) { console.error(`\n${errs.length} خطأ:\n` + errs.join('\n')); process.exit(1); }
const D = { topics: TOPICS, grades: GRADES, cards: out.sort((a, b) => a.i.slice(1) - b.i.slice(1)) }; fs.writeFileSync(OUT, `{"topics":${JSON.stringify(D.topics)},"grades":${JSON.stringify(D.grades)},"cards":[\n${D.cards.map(x => JSON.stringify(x)).join(',\n')}\n]}\n`); stats(D);
