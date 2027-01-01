/* يفصل السند عن المتن، ويستخرج الراوي من آخر السند. يستعمله hadith-build.js. */
'use strict';
const PROPHET = /^(ا?ل?نبي|ا?ل?رسول|رسوله|نبيه|نبينا)$/;
const SAW = (f, i) => f[i] === 'صلي' && f[i + 1] === 'الله' && f[i + 2] === 'عليه' ? (f[i + 3] === 'وسلم' ? 4 : 3) : 0;
// صيغ التحمل التي يأتي بعدها اسم
const MARK = /^[وف]?(عن|ان|سمعت|سمع|سمعنا|سمعا|حدثنا|حدثني|حدثه|حدثته|حدثهم|حدثهما|حدثها|حدثتني|حدثتنا|حدثناه|حدثنيه|حدث|اخبرنا|اخبرني|اخبره|اخبرته|اخبرها|اخبرهم|اخبرهما|اخبرتني|اخبرتنا|اخبرتهم|اخبرتهما|انبانا|انباني|انباه|ثنا|ثني|نا|سالت|سال|سالنا|قلت|لقيت|لقيني|لقينا|رايت|نباني|ذكر|بلغني|قالت|قال|روته|رواه|يحدثه|زعم|كتب|شهدت|يذكر|يحدث|دخلت|اتيت)$/;
const STOP = /^(كلهم|كلاهما|وهذا|لولا|وزاد|وزادني|واحسبه|يصدق|فدخلت|فدخل|اشتكت|نباته|اخبر|وجاه|باسناد|باسناده|ورفع|هل|ابلغك|اذ|كلما|حديثين|احاديث|لشي|بحديث|وجد|شي|وزعم|رده|بالحديثين|بالكوفه|بالبصره|بالمدينه|حتي|قط|يقراها|انشدك|تيدكم|وعمن|عمن|فجا|لقي|سمعهما|وغيره|وغيرهما|بمثل|باب|وكلاهما|فاخبرني|فاخبرنا|فحدثني|فحدثنا|فحدثت|فاخبرت|فاخبره|فحدثه|فسالته|فسالت|اسمه|واسمه|ماتت|تزعم|يزعم|وذكر|وذكرت|اخبرتها|حدثتها|حدثتهم|حدثتني|وساله|حدثاه|اخبراه|خطيبا|يستشهد|يحدثنا|يحدثهم|وعنده|وساله|اخبرته|اخبرتني|شهد|عام|خطب|خطبنا|بذلك|يزيد احدهما|يبلغ|يرويه|ينميه|نزلت|نزل|قال|قالت|قالا|قالوا|يقول|تقول|يقولان|رضي|رضوان|رحمه|رحمها|ان|انه|انها|انهما|انهم|عن|سمعت|سمع|سمعه|سمعته|يحدث|تحدث|عليه|عليهما|عليها|اخبره|اخبرته|اخبرهم|اخبرها|اخبرهما|اخبرني|اخبرنا|حدثه|حدثته|حدثهم|حدثها|حدثهما|حدثني|حدثنا|يخطب|كان|كانت|وهو|وهي|وكان|وكانت|ثم|في|علي|فقال|فقالت|يرفعه|رفعه|رفع|يبلغ|روايه|رواه|يخبر|تخبر|لما|اذا|ح|فيما|مرفوعا|نحوه|مثله|بمثله|كلاهما|جميعا|ينشد|يرويه|يذكر|ذكر|ذكرت|قلت|سال|سالت|يا|لي|له|لها|لهم|لنا|حين|حيث|انما|ما|لا|كل|هذا|بهذا|يومءذ|يوميذ|بينما|بينا|كنت|كنا|جا|جات|اتي|رات|راي|رايت|خرج|خرجنا|دخل|دخلت|دخلنا|نهي|قضي|قام|صلي|صلينا|اراه|احسبه|اظنه|موقوفا|موقوف|قوله|قدم|قدمت|غزونا|بعثنا|بعثني|بعث|فلما|واللفظ|يرفع|ينهي|يسال|تسال|يومي|بلغه|بلغها|اول|الا|لعله|شك|كذا|جلوسا|عند|مع|الي|من|فقلت|فذكر|فذكرت|اتيت|ارسل|كتب|كتبت|طلق|تزوج|اعتق|اقبل|توفي|مات|وكل|وقد|قد|لم|يحيي\d)$/;

const pro = (f, i) => PROPHET.test(f[i]) || (f[i] === 'رسول' && f[i + 1] === 'الله') || (f[i] === 'نبي' && f[i + 1] === 'الله');
// الاسم الذي يلي صيغة التحمل
const nameAt = (f, i, end) => {
    let j = i, out = []; while (j < end && out.length < 11) {
        if (STOP.test(f[j]) && !(f[j - 1] === 'ابن' && j > i && !/^(قال|عن|ان)$/.test(f[j])) && !(j === i && /^(علي)$/.test(f[j]))) break;
        if (pro(f, j) && out.length) { const k = j + (f[j + 1] === 'الله' ? 2 : 1), n = SAW(f, k); if (/^(صاحب|زوج|مولي|مولاه|اصحاب|خادم|ابنه|بنت|ابن|حب|ردف|عم|سبط|سري|ازواج|موذن)$/.test(f[j - 1])) { for (; j < k + n; j++) out.push(f[j]); continue; } break; }
        out.push(f[j]); j++;
    }
    return { a: i, e: j, name: out.join(' ') };
};
// كل أسماء السند بترتيبها
const names = (f, end) => {
    const L = [];
    for (let i = 0; i < end - 0; i++) { const m = f[i].match(MARK); if (!m || i + 1 >= end) continue; if (pro(f, i + 1) || (STOP.test(f[i + 1]) && !(f[i + 1] === 'علي' && /^[وف]?(عن|ان|سمعت|سمع|حدثني|حدثنا|اخبرني)$/.test(f[i]))) || MARK.test(f[i + 1])) continue; const n = nameAt(f, i + 1, end); if (n.name && n.name.length > 2) L.push({ ...n, m: m[1] }); }
    return L;
};

// بداية المتن في النص المشكول
const start = (h) => {
    const s = byStar(h), f = h.w.f; if (s.by === 'jk' && s.at < 3 && /^[وف]?(حدثن[اي]ه?|اخبرن[اي]ه?|انبانا)$/.test(f[0])) return { at: guess(f), by: 'guess' };
    return s;
};
const byStar = (h) => {
    const f = h.w.f;
    if (h.map && h.jkstar >= 0) {
        const S = h.jkstar, M = h.map; let p = -1, k = S, hit = 0; for (let q = 0; q < S; q++) if (M[q] >= 0) p = M[q];
        while (k < M.length && M[k] < 0) k++;
        for (let q = S; q < M.length; q++) if (M[q] >= 0) hit++;
        if (k < M.length && (p >= 0 || S === 0 || M[k] === 0) && hit) { const j = Math.max(p + 1, M[k] - (k - S)); return { at: j, by: 'jk' }; }
        if (S >= M.length - 1 && p >= 0) return { at: p + 1, by: 'jk' };
    }
    return { at: guess(f), by: 'guess' };
};
// بلا علامة: بعد أول «قال النبي ﷺ» قريب، وإلا بعد آخر صيغة تحمل متصلة
const guess = (f) => {
    const N = f.length;
    if (!/^[وف]?(حدثن[اي]|اخبرن[اي]|انبان[اي]|عن|قال|سمعت|ان|باسناده)$/.test(f[0])) return 0;
    for (let i = 0; i < Math.min(N - 4, 120); i++) { const k = i + (f[i + 1] === 'الله' ? 2 : 1); const n = pro(f, i) && /^[وف]?(عن|ان|قال|سمعت|سمع|رايت|سمعا|راي)$/.test(f[i - 1] || '') && SAW(f, k); if (n) { let j = k + n; while (j < N && /^(قال|انه|يقول|فقال|ان)$/.test(f[j])) j++; return j < N - 2 ? j : i; } }
    const L = names(f, Math.min(N, 80)); let e = 0; for (const n of L) if (n.a - e < 6) { e = n.e; while (e < N && /^(قال|قالت|انه|يقول|رضي|الله|عنه|عنها|عنهما)$/.test(f[e])) e++; } else break;
    return e < N - 2 ? e : 0;
};

/* ------------------------------ الراوي ------------------------------ */
const R = require('./hadith-read.js'), { LIST, FATHER, GRAND, ABD } = require('./hadith-narrators.js');
const key = (s) => R.words(s).f.join(' ');
const DICT = new Map(); LIST.forEach((p, i) => { p.i = i; for (const a of [p.ar.replace(/ ﷺ/, ''), ...p.a]) { const k = key(a); if (!DICT.has(k)) DICT.set(k, p); } });
const byAr = new Map(LIST.map(p => [p.ar, p])), map = (o) => new Map(Object.entries(o).map(([k, v]) => [key(k), v ? byAr.get(v) : null]));
for (const o of [FATHER, GRAND]) for (const v of Object.values(o)) if (v && !byAr.has(v)) throw new Error('راوٍ غير معرف: ' + v);
const DAD = map(FATHER), GDAD = map(GRAND), MAS = new Set(ABD.mas.map(key)), UMR = new Set(ABD.umar.map(key)), IBNMAS = byAr.get('عبد الله بن مسعود'), IBNUMAR = byAr.get('عبد الله بن عمر');

// الاسم في صيغة واحدة: «أبو» و«أبا» أبي، بلا «زوج النبي ﷺ» وما شابهها
const norm = (n) => n.replace(/(^| )(ابو|ابا)(?= )/g, '$1ابي').replace(/(^| )اخا(?= )/g, '$1اخي').replace(/^ا?ل?نبي الله /, '').replace(/ (صلي الله عليه( وسلم)?|رضي الله عنهم?ا?|عليه السلام)/g, '').replace(/ (زوج|صاحب|خادم|وكان .*|رجل من .*|ام المومنين|امير المومنين|مولي|مولاه|حب|ربيب|ردف|اصحاب) (ال)?(نبي|رسول)( الله)?.*$/, (m, w) => /مولي|مولاه/.test(w) ? ` ${w} النبي` : '').replace(/ (ام المومنين|امير المومنين|الانصاري|وهو .*|يعني .*|هو .*|قال .*)$/, '').trim();
const acc = (w) => /..ا$/.test(w) ? w.slice(0, -1) : w;
const KIN = /^(ابيه|اباه|ابيها|اباها|ابيهما|جده|جدي|جدها|عمه|عمي|عمها|عم|امه|امها|امي|خالته|خالتي|خاله|خالي|اخيه|اخي|اخته|اختي|جدته|جدتي|جدتها|عمته|عمتي|عميه|ابي) /;
const look = (raw) => {
    let n = norm(raw).replace(/^(به|ايضا|هكذا|جلست الي|اتينا) /, ''); if (!n) return null;
    const tr = (x) => DICT.get(x) || DICT.get(x.replace(/^[لبف](?=.{3})/, '')) && /^(ل)/.test(x) && DICT.get(x.slice(1)) || null;
    let p = tr(n); if (p) return p;
    const t = n.split(' '); const a = [acc(t[0]), ...t.slice(1)].join(' '); if ((p = DICT.get(a))) return p;
    if (KIN.test(n)) { const m = n.replace(KIN, ''); if ((p = tr(m))) return p; if (!/^ابي /.test(n) && (p = look(m))) return p; }
    // زيادة بعد الاسم: «أنس بن مالك الكعبي» ليست أنس بن مالك، فلا يُؤخذ أول الاسم إلا إن تبعه فعل أو نسبة معروفة
    for (let k = t.length - 1; k > 1; k--) { const h = [acc(t[0]), ...t.slice(1, k)].join(' '), nx = t[k]; if ((p = DICT.get(h) || DICT.get(t.slice(0, k).join(' '))) && nx !== 'ابن' && (k > 2 || /^(ابي|ام|ابن)$/.test(t[0]))) { if (nx[0] === 'و' && nx.length > 2) return null; return p; } }
    return null;
};
// «أبي هريرة وزيد بن خالد»: راويان
const lookAll = (raw) => { const p = look(raw); if (p) return [p]; const t = norm(raw).split(' '); for (let k = 1; k < t.length; k++) if (/^و..+/.test(t[k])) { const a = look(t.slice(0, k).join(' ')), b = look([t[k].slice(1), ...t.slice(k + 1)].join(' ')); if (a && b) return a === b ? [a] : [a, b]; } return []; };

const isC = (p) => p && p.t !== 't';
// الأب: من الجدول، أو من اسم الابن نفسه «عامر بن سعد»
// اسم شخص: فيه «ابن» أو كنية، أو كلمة عُرفت اسمًا في الأسانيد قبل «ابن»
let FIRST = new Set(); const setFirst = (s) => { FIRST = s; };
const person = (n) => /(^| )(ابن|بنت|ابنه|مولي|مولاه)( |$)/.test(n) && !/^(ابن|بنت|ابنه)$/.test(n) || /^(ابي|ابو|ابا|ام|عبد|اخت|اخي) .+/.test(n) || FIRST.has(n.split(' ')[0]) || FIRST.has(acc(n.split(' ')[0])) || KINX.test(n) || /^(امراته|بعض|غير واحد|اصحاب|الزهري|عم|جدتي|جدته) ?/.test(n);
const father = (n) => { n = norm(n); const t = [n, n.split(' ').map((w, i) => i ? w : acc(w)).join(' ')]; for (const x of t) if (DAD.has(x)) return DAD.get(x); const w = n.split(' '); for (let k = w.length - 1; k > 3; k--) { const h = w.slice(0, k).join(' '); if (DAD.has(h) && w[k] !== 'ابن') return DAD.get(h); } const i = w.indexOf('ابن'); if (i >= 0) { const f = w.slice(i + 1).join(' '); if (/^عبد الله$/.test(f)) return null; return look(f); } return null; };
const grand = (n, mid) => { n = norm(n); if (GDAD.has(n)) return GDAD.get(n); const w = n.split(' '), at = w.map((x, i) => x === 'ابن' ? i : -1).filter(i => i > 0); for (const k of GDAD.keys()) if (n.startsWith(k + ' ')) return GDAD.get(k); if (at.length > 1) { const g = look(w.slice(at[1] + 1).join(' ')); if (g) return g; } return null; };

const REAL = /^[وف]?(عن|سمعت|سمع|حدثني|حدثنا|حدثه|حدثته|حدثهم|حدثتني|حدثتنا|حدثها|حدثهما|اخبرني|اخبرنا|اخبره|اخبرته|اخبرتني|اخبرتنا|اخبرهم|اخبرها|ان|قال|قالت|لقيت|رايت|سالت|قلت|نباني|انبانا|اتيت|دخلت)$/;
const NOT = /^(بحديث|بحديثين|بهذا|الحديث|حديثهم|الهدنه|الدجال|المسح|النبيذ|قضا|تعليق|كرا|شاه|بني|قصه|كراهيه|ربهم|ربكم|ربك|ميت|مولود|ثلاث|سبع|اربع|خمس|يوميذ|يهود|قريش|بكل|لعايشه|الرسول|رسول|عبد من|الله|ربه|رجل|رجلا|رجلين|امراه|ناس|ناسا|الناس|اناس|قوم|قوما|قيل|قلنا|صلاه|صيام|احاديث|ابو القاسم|ذلك|نعم|اني|اشهد|والله|للنبي|يومي|خطبنا|شكوت|شكونا|بلغنا|احد|اهل|ركوب|حديث|حديثا|يوما|ذات|يوم|هذا|هذه|الذي|جبريل|هرقل|غير واحد|احدهما|اعرابيا|ركعت|نسوه|نسا|نفر|نفرا|فلان|فلانا|سايل|سايلا|قايل|ابنه|ابنا|غلام|غلاما|يهودي|يهوديا|عبدا|بعيرا|الوضو|الصيام|الصلاه|وتر|كان|لاصحابه|لرجل|بما|لولا|مثل|فيه|اليه|شي|بشي|نبيكم|نفسه|بعض)( |$)/;
const KINX = /^(ابيه|اباه|ابي|جده|جدي|عمه|عمي|امه|امي|ابيها|جدته|جدتي|عمته|خالته|خالتي|اخيه|ابيهما|امها)$/;
/* الراوي من أسماء السند: who قائمة، e نهاية اسمه في الكلمات، raw كما ورد إن لم يُعرف */
const narrator = (f, end) => {
    const L = names(f, end); let last = null;
    for (let i = L.length - 1; i >= 0 && i >= L.length - 6; i--) {
        const x = L[i], prev = L[i - 1];
        if (KINX.test(x.name)) {
            const k = x.name;
            if (/^(ابيه|اباه|ابي|ابيهما)$/.test(k)) { const p = prev ? prev.name === k ? null : father(prev.name) : null; if (p) return { who: [p], e: x.e, L, i }; }
            if (/^(جده|جدي)$/.test(k)) { const q = L[i - 2], self = prev && /^(ابيه|اباه|ابي)$/.test(prev.name); const p = self ? q && grand(q.name) : prev && grand(prev.name); if (p) return { who: [p], e: x.e, L, i }; }
            if (k === 'عمه' && prev && /^عباد ابن تميم/.test(prev.name)) return { who: [byAr.get('عبد الله بن زيد بن عاصم')], e: x.e, L, i };
            if (k === 'عمه' && prev && /^زياد ابن علاقه/.test(prev.name)) return { who: [byAr.get('قطبة بن مالك')], e: x.e, L, i };
            if (k === 'عمته' && prev && /^عماره ابن عمير/.test(prev.name)) return { who: [], raw: [x.a, x.e, prev], e: x.e, L, i };
            return { who: [], raw: [x.a, x.e, prev], e: x.e, L, i };
        }
        let who = [];
        if (norm(x.name) === 'عبد الله' || norm(x.name) === 'عبد الله ابن') { for (let j = i - 1; j >= Math.max(0, i - 3) && !who.length; j--) { const pv = L[j], q = KINX.test(pv.name) ? L[j - 1] && father(L[j - 1].name) : look(pv.name), pn = norm(pv.name); if (MAS.has(pn) || (q && MAS.has(key(q.ar)))) who = [IBNMAS]; else if (UMR.has(pn) || (q && UMR.has(key(q.ar)))) who = [IBNUMAR]; else if (q) break; } }
        else if (norm(x.name) === 'ابي سلمه' && prev && isC(look(prev.name))) who = [byAr.get('أبي سلمة بن عبد الأسد')];
        else who = lookAll(x.name);
        if (who.length) {
            // «أن عمر رأى…» من رواية ابن عمر: عمر هنا صاحب القصة لا الراوي
            if (/^[وف]?(ان|ذكر|قال|رايت|سالت|سال|قلت|قيل|دخلت|شهدت|راي|اتيت|قالت)$/.test(x.m) && i > 0) {
                const nx = f[x.e + SAWskip(f, x.e)], says = /^(قال|قالت|يقول|تقول|حدثه|حدثها|حدثهم|حدثته|حدثهما|اخبره|اخبرته|اخبرهم|اخبرها|اخبرهما|سمع|سمعت|يحدث|كتب|قالا|ذكر|ذكرت)$/.test(nx || '');
                for (let j = i - 1; j >= Math.max(0, i - 2); j--) { const q = KINX.test(L[j].name) ? null : lookAll(L[j].name); if (q && q.length && isC(q[0]) && q[0] !== who[0] && (!says || !/^[وف]?ان$/.test(x.m))) { if (/^[وف]?(عن|ان|سمعت|سمع|حدثني|حدثنا|حدثه|اخبرني|اخبرنا|اخبره|حدثهم|اخبرهم)$/.test(L[j].m)) return { who: q, e: L[j].e, L, i: j }; } }
            }
            // اسم أخير لم يُعرف وقبله تابعي: الأخير هو الراوي
            if (last && (!isC(who[0]) || (/^[وف]?(عن|سمعت|سمع|حدثني|اخبرني|حدثتني|حدثه)$/.test(last.m) && /^(عن|قال|قالت|ان|انه|انها|يقول|تقول|رضي|سمع|سمعت)$/.test(f[last.e] || ''))) && /^[وف]?(عن|سمعت|سمع|حدثني|حدثنا|اخبرني|حدثه|اخبره|حدثتني|ان)$/.test(last.m) && !NOT.test(last.name)) return { who: [], raw: [last.a, last.e, x], e: last.e, L, i };
            return { who, e: x.e, L, i };
        }
        if (!last && !NOT.test(x.name) && REAL.test(x.m) && person(x.name)) last = x;
    }
    if (last) return { who: [], raw: [last.a, last.e, null], e: last.e, L, i: L.indexOf(last) };
    return { who: [], e: 0, L, i: -1 };
};
const SAWskip = (f, i) => { let j = i; while (j < f.length && /^(رضي|الله|عنه|عنها|عنهما|صلي|عليه|وسلم|تعالي)$/.test(f[j])) j++; return j - i; };
// أول صحابي يُذكر في المتن، لما كان راويه تابعيًا
const companion = (f, a, b) => { for (const n of names(f.slice(a, b), b - a)) { if (/^[وف]?(عن|ان|سمع|سمعت|راي|رايت|سال|سالت|قال|قالت|قلت|لقيت|حدثني|اخبرني|حدثه|اخبره|دخلت|اتيت|شهدت)$/.test(n.m)) { const p = look(n.name); if (isC(p)) return p; } } return null; };

module.exports = { setFirst, narrator, companion, look, lookAll, norm, isC, LIST, father, byAr, start, names, nameAt, pro, SAW, MARK, STOP, guess };
