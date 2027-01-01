#!/usr/bin/env node
/* =====================================================================
   بناء بيانات «الحديث»  ·  hejaili.com
   ---------------------------------------------------------------------
   node tools/hadith-build.js <مجلد المصادر>

   لا يُكتب حديث باليد: كل نص مستخرج من المصدرين ومقابل بينهما. والمصادر خارج المستودع، وأسماؤها في مجلدها:
     jk-<الكتاب>.txt      نسخ OpenITI التي في اسمها JK، وفيها « * » بين السند والمتن
     ara-<الكتاب>.json    النص المشكول وأرقامه وأحكام الألباني (fawazahmed0/hadith-api)
     ab-<الكتاب>.json     الكتب والأبواب، ونص ما فرغ من سابقه (AhmedBaset/hadith-json)
     alb-tirmidhi.txt     صحيح وضعيف سنن الترمذي للألباني (OpenITI 1425AH)
   والكتاب: bukhari, muslim, abudawud, tirmidhi, nasai, ibnmajah
     sahiha.bok.json      السلسلة الصحيحة للألباني (ملف الشاملة 9442)
     daifa.bok.json       السلسلة الضعيفة له (ملف الشاملة 12762). وكلاهما من OpenITI/RAWrabicaSham19Y

   الخطوات، وكل خطوة في ملفها:
     hadith-read.js       قراءة المصدرين، ومقابلة كل سجل بأقرب سجل بالنص لا بالرقم
     hadith-assemble.js   السجلات كاملة بأرقامها، وما نقص في أحدهما يؤخذ من الآخر
     hadith-chain.js      موضع بداية المتن، والراوي من آخر السند. والأسماء في hadith-narrators.js
     hadith-series.js     السلسلتان: الرقم والمتن والراوي والحكم ومن أخرجه، ولا شيء من الشرح
     hadith-parse.js      البطاقة: الراوي، والمتن، وتعليق المصنف، والحكم
     وهنا                 جمع الروايات (التخريج)، وكتابة الملفات، والسجل

   ما يُكتب:
     hadith-books.json            الكتب وملفاتها وأعدادها. ومنه تعرف الصفحة ما عندها، فلا تُعدّل عند إضافة كتاب
     hadith-<الكتاب>-N.json       نصوص العرض مشكولة
     hadith-<الكتاب>-find-N.txt   متون البحث بلا تشكيل، وأبواب الكتاب
     hadith-groups.txt            الأحاديث المخرجة في أكثر من موضع، كل حديث في سطر
     hadith-groups-weak.txt       الضعيفة: «x12 z345» لفظ مشهور وهو في الضعيفة، و«> z345 d12» لفظه أو قريب منه في الكتب الأخرى
   ===================================================================== */
'use strict';
const fs = require('fs'), path = require('path');
const assemble = require('./hadith-assemble.js'), parse = require('./hadith-parse.js'), C = require('./hadith-chain.js'), R = require('./hadith-read.js'), S = require('../hadith-search.js');
const SRC = process.argv[2], OUT = path.join(__dirname, '..'); if (!SRC) { console.error('اكتب مجلد المصادر: node tools/hadith-build.js <المجلد>'); process.exit(1); }
const bare = (s) => String(s || '').replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed]/g, '');

const BOOK = {
    b: { top: 7563, file: 'bukhari', ar: 'البخاري', full: 'صحيح البخاري', num: 'ترقيم فتح الباري (محمد فؤاد عبد الباقي)', sahih: 1 },
    m: { top: 3033, file: 'muslim', ar: 'مسلم', full: 'صحيح مسلم', num: 'ترقيم محمد فؤاد عبد الباقي. والروايات تحت الرقم الواحد تُميّز برقم بعده: 8 ثم 8 (2)', sahih: 1 },
    d: { top: 5274, file: 'abudawud', ar: 'أبو داود', full: 'سنن أبي داود', num: 'ترقيم محمد محيي الدين عبد الحميد' },
    t: { top: 3956, file: 'tirmidhi', ar: 'الترمذي', full: 'سنن الترمذي', num: 'ترقيم أحمد شاكر ومن أتمّه' },
    n: { top: 5758, file: 'nasai', ar: 'النسائي', full: 'سنن النسائي (الصغرى)', num: 'ترقيم عبد الفتاح أبو غدة' },
    j: { top: 4341, file: 'ibnmajah', ar: 'ابن ماجه', full: 'سنن ابن ماجه', num: 'ترقيم محمد فؤاد عبد الباقي' }
};

// السلسلتان. والضعيفة علامتها weak، فلا تدخل محرك الصحيح. وfile اسم ملف المصدر بلا امتداده
const SERIES = {
    s: { top: 4035, file: 'sahiha', ar: 'الصحيحة', full: 'السلسلة الصحيحة', num: 'ترقيم الألباني في الكتاب المطبوع، وفيه أرقام لا حديث تحتها', a: ['السلسلة الصحيحة', 'سلسلة الأحاديث الصحيحة'], series: 1 },
    z: { top: 7162, file: 'daifa', ar: 'الضعيفة', full: 'السلسلة الضعيفة', num: 'ترقيم الألباني في الكتاب المطبوع، وفيه أرقام لا حديث تحتها', a: ['السلسلة الضعيفة', 'سلسلة الأحاديث الضعيفة'], series: 1, weak: 1 }
};

/* ------------------------------ 1. البطاقات ------------------------------ */
const { all, log } = assemble(SRC); parse.learn(all); all.forEach(parse);
// تتمة حديث قبله بلا سند: راويه راوي ما قبله
all.forEach((h, i) => { const p = all[i - 1]; if (p && p.b === h.b && !h.who.length && (!h.raw || bare(h.raw) === 'عبد الله') && Math.abs(p.n - h.n) <= 1 && p.who.length && /^و/.test(bare(h.w.o[0])) && h.by === 'guess') { h.who = p.who; h.comp = p.comp; h.raw = ''; h.cont = 1; } });

// أحكام الألباني على الترمذي من كتابه نفسه، ففيها ما قيّده: «صحيح دون قوله…»
const albani = (() => {
    const t = fs.readFileSync(`${SRC}/alb-tirmidhi.txt`, 'utf8').split('#META#Header#End#')[1].replace(/\n~~/g, ' ').split('\n'), G = new Map(), X = new Map(); let n = 0, on = 0;
    for (const l of t) { const m = l.match(/^# (\d+) /); if (m && !on) { n = +m[1]; X.set(n, (X.get(n) || '') + ' ' + S.index(l.replace(/ms\d+/g, ''))); } else if (/تحقيق الألباني/.test(l)) { on = 1; if (!G.has(n)) G.set(n, ''); } else if (/PageV|سنن الترمذي/.test(l)) on = 0; else if (on && n) G.set(n, G.get(n) + ' ' + l.replace(/^#\s*/, '').replace(/ms\d+/g, '')); }
    const out = new Map();
    for (const [k, v] of G) {
        let s = v.replace(/\s+/g, ' ').replace(/#+|\|/g, ' ').trim(); const m = s.match(/^(صحيح متواتر|حسن صحيح|صحيح الإسناد|حسن الإسناد|ضعيف الإسناد|صحيح المتن|صحيح|حسن|ضعيف|موضوع|منكر|شاذ|مقطوع|باطل)( جدًّ?ا| جدا)?/); if (!m) continue;
        let g = m[0].replace(/جدا|جدًّا/, 'جدًا'), r = s.slice(m[0].length); const q = r.match(/^\s*(-\s*)?((دون|إلا|بهذا|بغير|بذكر|بزيادة|موقوف|مقطوع|مع وقفه|مرسل|متواتر|لغيره|بلفظ)[^(،/]*?)(?=\s*(\(|،|\/\/|\.|$|ابن ماجة|الإرواء|المشكاة|صحيح أبي|ضعيف أبي|الصحيحة|الضعيفة|ظلال|الظلال|غاية|مختصر|تخريج|أحاديث|ضعيف الجامع|صحيح الجامع|ومضى|وقد مضى|انظر))/);
        if (q) g += ' ' + q[2].replace(/"\s*/g, '').trim();
        // القيد الذي يأتي بعد المراجع أو بين شرطتين: «لكن ذكر بلال فيه منكر»، «والصحيح موقوف»، «المرفوع منه»
        const x = r.match(/(لكن|والصحيح) ("[^"]*"|[^،()\/"-])+/), y = r.match(/^\s*المرفوع منه/), z = r.match(/^،\s*(ضعيف - ?[^،()-]+)/); if (x) g += '، ' + x[0].replace(/"\s*([^"]*?)\s*"/g, '«$1»').trim(); else if (y) g += ' ' + y[0].trim(); else if (z) g += '، ' + z[1].replace(/\s*-\s*/, ' ').trim();
        out.set(k, g.replace(/\s*الكلم الطيب.*$|\s*0000/g, '').replace(/\s+/g, ' ').replace(/[\s:-]+$/, '').replace(/ -،/g, '،').trim());
    }
    out.text = X; return out;
})();
// رقم اجتمع تحته حديثان في كتاب الألباني (2392): حكمه لأحدهما، فيبقى حكم المصدر الأول إن خالفه
const twice = (n) => ((albani.text.get(n) || '').match(/ [0-9]+ حدثنا/g) || []).length > 1;
const gcmp = { same: 0, diff: [], only: 0, qual: 0 };
for (const h of all) if (h.b === 't') { const a = h.v === 1 || Number.isInteger(h.num) ? albani.get(h.n) : null; if (!a) continue; if (h.g && twice(h.n) && parse.klass(a) !== parse.klass(h.g)) { (gcmp.twice = gcmp.twice || []).push(`${h.id}: ${h.g} ✗ ${a}`); continue; } if (!h.g) gcmp.only++; else if (parse.klass(a) === parse.klass(h.g)) gcmp.same++; else gcmp.diff.push(`${h.id}: ${h.g} ← ${a}`); if (/دون|إلا|بهذا|بغير|بذكر|بزيادة/.test(a)) gcmp.qual++; if (h.v !== 1) continue; const own = h.g; h.g = a; // «صحيح بلفظ كذا» والنص المعروض بغير ذلك اللفظ: هو بلفظه هذا ضعيف
    const o = a.match(/^(صحيح|حسن) بلفظ(:? ?)(.*)$/); if (o && parse.klass(own) === 3) h.g = `ضعيف بهذا اللفظ، و${o[1]} بلفظ ${o[3].trim() ? ': ' + o[3].trim() : 'آخر'}`.replace(' :', ':'); }
for (const h of all) { if (BOOK[h.b].sahih) { h.g = h.taliq ? 'معلق' : 'صحيح'; h.k = h.taliq ? 0 : 1; if (h.b === 'm' && /المقدمة/.test(h.ch || '')) { h.g = 'في مقدمة الصحيح'; h.k = 0; } } else h.k = parse.klass(h.g); }

/* ------------------------------ 2. ما أحيل على لفظ قبله ------------------------------ */
const refLog = { ref: {}, alone: [] }; let last = {};
for (const h of all) {
    if (h.ref) { const p = last[h.b]; if (p && (p.bab === h.bab && p.kitab === h.kitab || p.n === h.n)) { h.to = p; (p.also = p.also || []).push(h); refLog.ref[h.b] = (refLog.ref[h.b] || 0) + 1; continue; } refLog.alone.push(h.id); h.ref = false; }
    last[h.b] = h;
}
const cards = all.filter(h => !h.to);

/* ------------------------------ 3. التخريج ------------------------------ */
const STOPW = new Set('من في علي الي عن ان انه انها قال قالت فقال فقالت ثم او لا ما يا رسول الله النبي صلي عليه وسلم وهو وهي هو هي الا كان كانت وكان اذا فاذا هذا ذلك له لها لهم به بها فيه فيها منه منها وان فان ولا وما حتي كل بن ابن ابي ابو الذي التي قد وقد لم فلم مع بين عند يقول قلت فقلت رضي عنه عنها تعالي عز وجل'.split(' '));
const stem = (w) => S.stem(w);
cards.forEach(h => { h.find = S.index(bare(h.matn)); h.tok = [...new Set(h.find.split(' ').filter(w => w && !STOPW.has(w)).map(stem))]; });
const df = new Map(); cards.forEach(h => h.tok.forEach(w => df.set(w, (df.get(w) || 0) + 1)));
const ND = cards.length, idf = (w) => Math.log(1 + ND / (df.get(w) || 1));
cards.forEach(h => { h.set = new Set(h.tok); h.wt = h.tok.reduce((a, w) => a + idf(w), 0); });
const sim = (a, b) => { const [s, l] = a.tok.length < b.tok.length ? [a, b] : [b, a]; let x = 0; for (const w of s.tok) if (l.set.has(w)) x += idf(w); return { j: x / (a.wt + b.wt - x), c: x / Math.min(a.wt, b.wt), n: s.tok.length, r: s.wt / l.wt }; };
const rare = (a, b) => { let n = 0; for (const w of a.tok) if (b.set.has(w) && idf(w) > 4.6) n++; return n; };
// الراوي نفسه: يكفي تشابه متوسط. وراويان مختلفان معروفان: حديثان ولو اتفق اللفظ. وإن جُهل أحدهما فلا بد من تطابق قريب
// المتن القصير بلفظه داخل الطويل عن الصحابي نفسه: الحديث نفسه وفيه زيادة أو قصة
const inside = (a, b) => { const [x, y] = (a.find.length < b.find.length ? [a, b] : [b, a]).map(h => h.find.split(' ')); const at = new Map(); y.forEach((w, i) => { const l = at.get(w); if (l) l.push(i); else at.set(w, [i]); }); let best = 0, prev = new Map(); for (const w of x) { const cur = new Map(); for (const i of at.get(w) || []) { const n = (prev.get(i - 1) || 0) + 1; cur.set(i, n); if (n > best) best = n; } prev = cur; } return best >= 7 && best >= x.length * .7; };
const same = (a, b) => {
    const s = sim(a, b), kin = [...a.kin].some(x => b.kin.has(x)), C1 = a.comp || (a.who[0] && C.isC(a.who[0])), C2 = b.comp || (b.who[0] && C.isC(b.who[0]));
    if (!kin) return !(C1 && C2) && s.n >= 5 && (s.j >= .7 || s.c >= .9 && s.r >= .6);
    if (s.c >= .75 && inside(a, b)) return true;
    if (s.n < 4) return s.j >= .5 || (s.c > .97 && s.n > 1 && Math.max(a.tok.length, b.tok.length) < 30 && rare(a, b) > 0);
    if (s.c >= .42 && s.r >= .3 && rare(a, b) >= 12 || (s.c >= .28 && s.r >= .3 && rare(a, b) >= 20) || (s.c >= .4 && s.r >= .5 && s.n <= 22 && rare(a, b) >= 6) || (s.c >= .72 && s.r >= .25 && rare(a, b) >= 4) || (s.j >= .3 && rare(a, b) >= 4)) return true;
    return (s.j >= .36 || (s.j >= .28 && s.c >= .62) || (s.c >= .88 && s.r >= .2 && s.n >= 6)) && (rare(a, b) >= (s.j >= .42 ? 1 : 2) || s.j >= .5);
};
const groups = [], inv = new Map(); const PRI = Object.keys(BOOK).join('');
for (const h of [...cards].sort((a, b) => PRI.indexOf(a.b) - PRI.indexOf(b.b) || a.i - b.i)) {
    if (!h.tok.length) continue;
    const key = [...h.tok].sort((x, y) => df.get(x) - df.get(y)).slice(0, 18), v = new Map(); for (const x of key) for (const g of inv.get(x) || []) v.set(g, (v.get(g) || 0) + idf(x));
    let best = null; for (const [g] of [...v].sort((x, y) => y[1] - x[1]).slice(0, 60)) { const M = g.m.length > 10 ? [...g.m.slice(0, 5), ...g.m.slice(-5)] : g.m, ok = M.filter(m => same(m, h)); if (ok.length && (ok.length * 2 >= M.length || ok.some(m => sim(m, h).j > .7))) { const q = Math.max(...ok.map(m => sim(m, h).j)); if (!best || q > best.q) best = { g, q }; } }
    let g = best && best.g; if (!g) { g = { m: [] }; groups.push(g); } g.m.push(h); h.grp = g;
    for (const x of h.tok) { const l = inv.get(x); if (!l) inv.set(x, [g]); else if (!l.includes(g)) l.push(g); }
}
// مجموعتان لحديث واحد: يُضم بعضهما إلى بعض إن تشابه أكثر ما فيهما
for (let pass = 0; pass < 2; pass++) for (const g of groups) {
    if (!g.m.length) continue; const h = g.m[0], v = new Map(); for (const x of [...h.tok].sort((x, y) => df.get(x) - df.get(y)).slice(0, 18)) for (const q of inv.get(x) || []) if (q !== g && q.m.length) v.set(q, (v.get(q) || 0) + idf(x));
    for (const [q] of [...v].sort((x, y) => y[1] - x[1]).slice(0, 12)) { const A = g.m.slice(0, 8), B = q.m.slice(0, 8); let ok = 0; for (const a of A) for (const b of B) if (same(a, b)) ok++; if (ok >= A.length * B.length * .5) { const [to, from] = PRI.indexOf(g.m[0].b) * 1e5 + g.m[0].i <= PRI.indexOf(q.m[0].b) * 1e5 + q.m[0].i ? [g, q] : [q, g]; for (const x of from.m) { x.grp = to; to.m.push(x); } from.m = []; for (const x of new Set(to.m.flatMap(y => y.tok))) { const l = inv.get(x); if (l && !l.includes(to)) l.push(to); } if (from === g) break; } }
}
for (let i = groups.length - 1; i >= 0; i--) if (!groups[i].m.length) groups.splice(i, 1); else groups[i].m.sort((a, b) => PRI.indexOf(a.b) - PRI.indexOf(b.b) || a.i - b.i);
// السلسلتان: كل حديث من «الصحيحة» يُضم إلى مجموعته في الكتب الستة إن وُجدت. فلا تتغير مجموعات الستة بإضافتهما
const look = (s) => C.look(R.words(s).f.join(' ')) || null, serial = {};
for (const [b, M] of Object.entries(SERIES)) {
    const seen = new Map(), L = R.series(`${SRC}/${M.file}.bok.json`, b, M.top, look).map((x, i) => {
        const v = (seen.get(x.n) || 0) + 1; seen.set(x.n, v); const g = x.g || (M.weak ? 'في السلسلة الضعيفة' : 'في السلسلة الصحيحة'), find = S.index(bare(x.matn)), tok = [...new Set(find.split(' ').filter(w => w && !STOPW.has(w)).map(stem))];
        return { b, n: x.n, v, id: b + x.n + (v > 1 ? '.' + v : ''), i, who: x.who ? [x.who] : [], comp: null, kin: new Set(x.who ? [x.who.i] : []), raw: '', lead: '', matn: x.matn, g, k: M.weak ? 3 : /حسن|جيد|قوي|لا بأس/.test(g) && !/صحيح/.test(g) ? 2 : 1, own: !!x.g, note: x.th, find, tok, set: new Set(tok), wt: tok.reduce((a, w) => a + idf(w), 0), pro: 1, ch: `الأحاديث ${Math.floor((x.n - 1) / 100) * 100 + 1} إلى ${Math.min(M.top, Math.floor((x.n - 1) / 100) * 100 + 100)}` };
    });
    serial[b] = L;
}
const nearest = (h, test) => { const v = new Map(); for (const x of [...h.tok].sort((x, y) => (df.get(x) || 1) - (df.get(y) || 1)).slice(0, 18)) for (const g of inv.get(x) || []) if (g.m.length) v.set(g, (v.get(g) || 0) + idf(x)); let best = null; for (const [g] of [...v].sort((x, y) => y[1] - x[1]).slice(0, 40)) { const M = g.m.length > 12 ? [...g.m.slice(0, 6), ...g.m.slice(-6)] : g.m, ok = M.filter(m => test(m, h)); if (ok.length) { const q = Math.max(...ok.map(m => sim(m, h).j)) + ok.length / M.length / 4; if (!best || q > best.q) best = { g, q, ok }; } } return best; };
for (const h of serial.s) { if (!h.tok.length) continue; const best = nearest(h, same); let g = best && (best.ok.length * 3 >= Math.min(12, best.g.m.length) || best.ok.some(m => sim(m, h).j > .6)) ? best.g : null; if (!g) { g = { m: [] }; groups.push(g); } g.m.push(h); h.grp = g; for (const x of h.tok) { const l = inv.get(x); if (!l) inv.set(x, [g]); else if (!l.includes(g)) l.push(g); } }
// الضعيفة لا تُضم إلى شيء، بل يُربط بها ما لفظه لفظها أو قريب جدًا منه
const near = (a, b) => { const s = sim(a, b); if (!s.n) return false; if (a.find === b.find) return true; const kin = [...a.kin].some(x => b.kin.has(x)); return s.n >= 3 && (s.j >= (s.n < 5 ? .8 : kin ? .55 : .68) || s.c >= .92 && s.r >= (kin ? .5 : .65)); };
// أحاديث في الصحيحين تكلم الألباني في إسنادها أو لفظها، ومتنها في «الضعيفة» أقصر من أن تلحقه القاعدة
const BYHAND = { z976: ['m350'], z1038: ['m450'], z4835: ['b1683'], z4992: ['m2548.2'], z5399: ['m2767.4'], z6947: ['b59', 'b6496'], z6949: ['b5613', 'b5621'] }, cardOf = new Map(cards.map(h => [h.id, h]));
const links = []; for (const h of serial.z) { if (!h.tok.length) continue; const own = (BYHAND[h.id] || []).map(x => cardOf.get(x)).filter(Boolean), b = nearest(h, near), L = [...own, ...(b ? b.ok.filter(x => !own.includes(x)) : [])].slice(0, 6); if (L.length) links.push([h, L]); }
// والمشهور الذي لا يصح: بطاقته، وألفاظها الأخرى
const xz = []; { const WK = JSON.parse(fs.readFileSync(path.join(OUT, 'hadith-weak.json'), 'utf8')), at = new Map(); serial.z.forEach(h => h.tok.forEach(w => { const l = at.get(w); if (l) l.push(h); else at.set(w, [h]); }));
    for (const c of WK.cards) { const hit = new Set(); for (const t of [c.t, ...(c.a || [])]) { const find = S.index(bare(t)), tok = [...new Set(find.split(' ').filter(w => w && !STOPW.has(w)).map(stem))], x = { find, tok, set: new Set(tok), wt: tok.reduce((a, w) => a + idf(w), 0), kin: new Set() }, v = new Set(tok.flatMap(w => at.get(w) || [])); for (const h of v) { const s = sim(x, h); if (x.find === h.find || s.n >= 2 && s.j >= .75 || s.n >= 3 && (s.j >= .6 || s.c >= .95 && s.r >= .45)) hit.add(h.id); } }
        for (const v of c.v) if (/^السلسلة الضعيفة/.test(v[1])) { const n = (v[2].match(/\d+/) || [])[0]; if (n && serial.z.some(h => h.id === 'z' + n)) hit.add('z' + n); } if (hit.size) xz.push([c.i, ...hit]); } }
const inBook = (g, b) => g.m.some(h => h.b === b && h.k === 1);
const multi = groups.filter(g => g.m.length > 1), agreed = groups.filter(g => inBook(g, 'b') && inBook(g, 'm'));

// مقابلة التجميع بتخريج زبير علي زئي في المصدر (لا يُعرض، بل يُفحص به فقط)
const chk = { ref: 0, hit: 0, miss: [], mut: 0, mutHit: 0, mutMiss: [] }, byId = new Map(all.map(h => [h.id, h]));
for (const h of cards) {
    if (!h.zub || !h.grp) continue; const B = h.zub.match(/Bukhari \((\d+)/), M = h.zub.match(/Muslim \((\d+)/); const nums = (b) => new Set(h.grp.m.filter(x => x.b === b).map(x => x.n));
    for (const [b, m] of [['b', B], ['m', M]]) if (m) { chk.ref++; const c = [...(log[b].alias[b + m[1]] ? [log[b].alias[b + m[1]]] : [b + m[1]])][0]; if (nums(b).has(+c.slice(1))) chk.hit++; else chk.miss.push(`${h.id}→${b}${m[1]}`); }
    if (/Agreed Upon|Bukhari And Muslim/.test(h.zub)) { chk.mut++; if (inBook(h.grp, 'b') && inBook(h.grp, 'm')) chk.mutHit++; else chk.mutMiss.push(h.id); }
}

/* ------------------------------ 4. الكتابة ------------------------------ */
const kit = (h) => S.title(bare(h.ch || h.kitab || '')).replace(/ عن رسول الله صلى الله عليه وسلم$/, '').replace(/^(?!كتاب|أبواب|المقدمة|أول|الأحاديث \d)/, 'كتاب ').replace(/^كتاب المقدمة$/, 'المقدمة').replace('بدء الوحى', 'بدء الوحي');
const babName = (h) => String(h.bab || '').replace(/ﷺ/g, 'صلى الله عليه وسلم').replace(/@\w+@/g, '').replace(/\s+/g, ' ').replace(/صلى الله عليه وسلم/g, 'ﷺ').replace(/(عن|أن|إلى|من|في|على|قال|حديث) بن /g, '$1 ابن ').trim();
const people = [], pid = new Map(); const person = (p) => { if (!pid.has(p)) { pid.set(p, people.length); people.push({ ar: p.ar, t: p.t, a: p.a, n: 0 }); } return pid.get(p); };
const books = [], sizes = {}; let total = 0;
for (const old of fs.readdirSync(OUT)) if (/^hadith-(bukhari|muslim|abudawud|tirmidhi|nasai|ibnmajah|sahiha|daifa)-/.test(old)) fs.unlinkSync(path.join(OUT, old));
for (const b of [...PRI, ...Object.keys(SERIES)]) {
    const M = BOOK[b] || SERIES[b], L = serial[b] || cards.filter(h => h.b === b), find = ['!' + b], parts = []; let ck = '', cb = '', cur = [], size = 0, kn = '';
    const flush = () => { if (!cur.length) return; const f = `hadith-${M.file}-${parts.length + 1}.json`; fs.writeFileSync(path.join(OUT, f), '[' + cur.join(',\n') + ']\n'); parts.push([f, cur.length]); cur = []; size = 0; };
    for (const h of L) {
        kn = h.ch || h.kitab ? kit(h) : kn; const bn = babName(h); if (kn !== ck) { find.push('=' + kn); ck = kn; cb = ''; } if (bn !== cb) { find.push('-' + bn); cb = bn; }
        const ids = h.who.map(person), c = h.comp && !h.who.includes(h.comp) ? person(h.comp) : ''; if (!M.weak) h.who.forEach(p => people[pid.get(p)].n++);
        h.agreed = h.grp && inBook(h.grp, 'b') && inBook(h.grp, 'm') ? 1 : 0;
        // المعرّف، والرواة، والصحابي إن كان الراوي تابعيًا، ودرجة الحكم، والمتن
        find.push([h.id.slice(1), ids.join('+') + (c !== '' ? '/' + c : ''), h.k, h.find].join('\t'));
        const row = [h.id, ids.length ? ids : h.raw, h.lead, h.matn, h.g, h.note || 0, h.hk || 0, h.also ? h.also.map(x => [x.id, [x.raw || x.who.map(p => p.ar).join(' و'), x.lead, x.matn].filter(Boolean).join(' ')]) : 0, (h.novoc ? 1 : 0) + (h.type === 't' ? 2 : 0) + (h.muq ? 4 : 0) + (h.taliq ? 8 : 0) + (h.pro ? 0 : 16)];
        while (row.length > 5 && !row[row.length - 1]) row.pop(); const s = JSON.stringify(row), z = Buffer.byteLength(s) + 2; if (size + z > 9e5) flush(); cur.push(s); size += z;
    }
    flush(); const ff = [], W = []; { let z = 0; for (const l of find) { const n = Buffer.byteLength(l) + 1; if (!W.length || z + n > 1900000) { W.push([]); z = 0; } W[W.length - 1].push(l); z += n; } W.forEach((x, i) => { const f = `hadith-${M.file}-find-${i + 1}.txt`; fs.writeFileSync(path.join(OUT, f), x.join('\n') + '\n'); ff.push(f); }); }
    books.push({ k: b, ar: M.ar, full: M.full, num: M.num, sahih: M.sahih || 0, count: L.length, all: serial[b] ? L.length : all.filter(h => h.b === b).length, ...(M.a ? { a: M.a } : {}), ...(M.series ? { series: 1 } : {}), ...(M.weak ? { weak: 1, groups: 'hadith-groups-weak.txt' } : {}), top: M.top || Math.max(...L.map(h => h.n)), find: ff, show: parts, alias: serial[b] ? {} : Object.fromEntries([...Object.entries(log[b].alias).map(([x, y]) => [x.slice(1), y.slice(1)]), ...all.filter(h => h.b === b && h.to).map(h => [h.id.slice(1), h.to.id.slice(1)])]) });
    total += L.length;
}
fs.writeFileSync(path.join(OUT, 'hadith-groups.txt'), multi.map(g => g.m.map(h => h.id).join(' ')).join('\n') + '\n');
fs.writeFileSync(path.join(OUT, 'hadith-groups-weak.txt'), [...xz.map(x => x.join(' ')), ...links.map(([h, L]) => `> ${h.id} ${L.map(x => x.id).join(' ')}`)].join('\n') + '\n');
const v = require('crypto').createHash('md5').update(books.map(b => b.find.map(f => fs.readFileSync(path.join(OUT, f))).join('') + b.show.map(s => fs.readFileSync(path.join(OUT, s[0]))).join('')).join('')).update(fs.readFileSync(path.join(OUT, 'hadith-groups.txt'))).update(fs.readFileSync(path.join(OUT, 'hadith-groups-weak.txt'))).digest('hex').slice(0, 8);
fs.writeFileSync(path.join(OUT, 'hadith-books.json'), JSON.stringify({ v, groups: 'hadith-groups.txt', books, people: people.map(p => [p.ar, p.t, p.a, p.n]) }) + '\n');

/* ------------------------------ 5. التقرير ------------------------------ */
const cnt = (f) => Object.fromEntries([...PRI].map(b => [b, all.filter(h => h.b === b && f(h)).length]));
const rep = {
    v, total: all.length, cards: total, perBook: cnt(() => 1), cardsPerBook: cnt(h => !h.to), ref: refLog.ref, refAlone: refLog.alone,
    source: Object.fromEntries(Object.entries(log).map(([k, l]) => [k, { jk: l.jk, star: l.jkstar, api: l.api, empty: l.empty, emptyIntro: l.emptyIntro, same: l.same, split: l.split.length, added: l.added.length, novoc: l.novoc.length, dropped: l.dropped }])),
    sim: Object.fromEntries([...PRI].map(b => { const L = all.filter(h => h.b === b && !h.novoc), q = (x, y) => L.filter(h => h.sim >= x && h.sim < y).length; return [b, { exact: q(.999, 2), high: q(.95, .999), mid: q(.8, .95), low: q(0, .8) }]; })),
    guess: cnt(h => h.by === 'guess'), noNarrator: cnt(h => !h.to && !h.who.length && !h.raw), rawNarrator: cnt(h => !h.to && !h.who.length && h.raw), tabii: cnt(h => !h.to && h.type === 't'), nograde: cnt(h => !h.to && !h.g), taliq: cnt(h => h.taliq),
    gcmp: { ...gcmp, diff: gcmp.diff }, groups: groups.length, multi: multi.length, agreed: agreed.length, chk: { ...chk, miss: chk.miss, mutMiss: chk.mutMiss }, people: people.length,
    series: Object.fromEntries(Object.entries(serial).map(([b, L]) => { const N = new Set(L.map(h => h.n)), c = (f) => L.filter(f).length; return [b, { cards: L.length, numbers: N.size, missing: Array.from({ length: SERIES[b].top }, (_, i) => i + 1).filter(n => !N.has(n)), noNarrator: c(h => !h.who.length), noGrade: c(h => !h.own), noTakhrij: c(h => !h.note), k: [1, 2, 3].map(k => c(h => h.k === k)), grouped: c(h => h.grp && h.grp.m.some(x => BOOK[x.b])) }]; })), xz: xz.length, zlinks: links.length, zSahihayn: links.filter(([, L]) => L.some(x => /[bm]/.test(x.b) && x.k === 1)).map(([h, L]) => h.id + '~' + L.map(x => x.id).join('+'))
};
if (process.env.HADITH_REPORT) { fs.writeFileSync(process.env.HADITH_REPORT, JSON.stringify(rep, null, 1)); const low = all.filter(h => !h.novoc && h.sim < .8).map(h => [h.id, +h.sim.toFixed(2), h.w.f.slice(0, 30).join(' '), (h.jkw ? h.jkw.f : []).slice(0, 30).join(' ')]); fs.writeFileSync(process.env.HADITH_REPORT + '.low', JSON.stringify(low)); }
console.log(`${all.length} سجلًا في ${total} بطاقة، و${groups.length} حديثًا بعد جمع الروايات، منها ${agreed.length} متفق عليها. النسخة ${v}`);
console.log(JSON.stringify({ chkRef: `${chk.hit}/${chk.ref}`, mut: `${chk.mutHit}/${chk.mut}`, gradeDiff: gcmp.diff.length, same: gcmp.same, only: gcmp.only, qual: gcmp.qual }));
