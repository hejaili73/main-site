/* من سجل الكتاب إلى بطاقة: الراوي، وما قبل المتن، والمتن، وتعليق المصنف، والحكم. يستعمله hadith-build.js. */
'use strict';
const { OWN } = require('./hadith-narrators.js');
const C = require('./hadith-chain.js'), R = require('./hadith-read.js');

const GRADES = { 'Sahih': 'صحيح', 'Daif': 'ضعيف', 'Hasan': 'حسن', 'Hasan Sahih': 'حسن صحيح', 'Daif Isnaad': 'ضعيف الإسناد', 'Sahih Isnaad': 'صحيح الإسناد', 'Sahih Maqtu': 'صحيح مقطوع', 'Shadh': 'شاذ', 'Hasan Isnaad': 'حسن الإسناد', 'Munkar': 'منكر', 'Sahih Muquf': 'صحيح موقوف', 'Sahih Isnaad Maqtu': 'صحيح الإسناد مقطوع', 'Sahih Hadith': 'صحيح', 'Daif Maqtu': 'ضعيف مقطوع', 'Maqtu': 'مقطوع', 'Very Daif': 'ضعيف جدًا', 'Daif Isnaad Maqtu': 'ضعيف الإسناد مقطوع', 'Daif Muquf': 'ضعيف موقوف', 'Hasan Maqtu': 'حسن مقطوع', 'Hasan Sahih Isnaad': 'حسن صحيح الإسناد', 'Sahih Isnaad Mauquf': 'صحيح الإسناد موقوف', 'Daif Munkar': 'ضعيف منكر', 'Munkar Daif': 'ضعيف منكر', 'Mawdu': 'موضوع', 'Sahih Mutawatir': 'صحيح متواتر', 'Mursal': 'مرسل', 'Very Daif Isnaad': 'ضعيف الإسناد جدًا', 'Sahih Matn': 'صحيح المتن', 'Sahih Isnaad Mursal': 'صحيح الإسناد مرسل', 'Sahih Lighairihi': 'صحيح لغيره', 'Sanad Daif': 'ضعيف السند', 'Isnaad Malool': 'إسناده معلول' };
// 1 صحيح، 2 حسن، 3 ضعيف فما دونه، 0 بلا حكم
// «صحيح، لكن ذكر الدراهم شاذ»: الحكم أوله، وما بعده قيد
const klass = (g) => !g ? 0 : /بغير هذا اللفظ/.test(g) ? 3 : /^صحيح/.test(g) ? 1 : /^حسن/.test(g) ? 2 : /ضعيف|شاذ|منكر|موضوع|معلول|باطل|لا أصل|مضطرب/.test(g) ? 3 : /صحيح/.test(g) ? 1 : /حسن/.test(g) ? 2 : /^مرسل/.test(g) ? 3 : 0;

const joinW = (o) => o.join(' ');
// علامات التنصيص أزواج، والمسافات قبل العلامات تُحذف
const neat = (s) => {
    let open = 0, out = ''; for (const ch of s) { if (ch === '«') { if (open) continue; open = 1; out += ch; } else if (ch === '»') { if (!open) continue; open = 0; out += ch; } else out += ch; }
    if (open) { const i = out.lastIndexOf('«'); const rest = out.slice(i + 1).trim(); out = rest.length > 3 ? out.replace(/\s*[.،]?\s*$/, '') + '».' : out.slice(0, i) + rest; }
    return out.replace(/صَ?لَّ?ى\s+ا?لل?َّ?هُ?\s+عَ?لَ?يْ?هِ?\s+وَ?سَ?لَّ?مَ?(?![ء-ي])/g, 'ﷺ').replace(/صلى الله عليه وسلم/g, 'ﷺ').replace(/«\s+/g, '«').replace(/\s+»/g, '»').replace(/﴿\s+/g, '﴿').replace(/\s+﴾/g, '﴾').replace(/\s+([.،؛:؟!])/g, '$1').replace(/،\s*-\s*/g, '، ').replace(/(\s)-\s*([.،])/g, '$2').replace(/([.،])(\s*[.،])+/g, (m) => /\./.test(m) ? '.' : '،').replace(/»\s*\.\s*»/g, '».').replace(/\.«/g, '«').replace(/«»/g, '').replace(/\s+/g, ' ').replace(/^[\s.،\-:]+/, '').trim();
};
const quotes = (t) => { let n = 0; return t.replace(/["“”]/g, () => n++ % 2 ? ' » ' : ' « '); };

const at = (f, i, ...w) => w.every((x, k) => x === null || (x instanceof RegExp ? x.test(f[i + k] || '') : f[i + k] === x));
const GW = /^(حسن|صحيح|غريب|ضعيف|مضطرب|منكر|مرسل|جيد|محفوظ|مشهور|حسنا|غريبا)$/;
// أول كلمة من كلام المصنف بعد المتن، أو -1
const tail = (b, f, s) => {
    const N = f.length, back = (i) => i > s && /^(قال|وقال)$/.test(f[i - 1]) ? i - 1 : i;
    // إسناد ثان بعد المتن آخره «نحوه» أو «بهذا الإسناد»: ليس من المتن، فينتقل إلى التعليق
    const again = (i) => i - s > 3 && /^و?(حدثنا|حدثني|اخبرنا)$/.test(f[i]) && !/^(رسول|النبي|نبي|عن|الا|ما|حديثا)$/.test(f[i + 1] || '') && f.slice(i + 1, i + 16).filter(w => /^(حدثنا|حدثني|اخبرنا|انبانا|عن)$/.test(w)).length > 1 && (f[i + 1] === 'بذلك' || f.slice(i, i + 60).some((w, k) => /^(ب?نحوه|ب?مثله|بمعناه)$/.test(w) || (/^(بهذا|باسناده)$/.test(w) && /^(الاسناد|الحديث|نحوه|مثله)$/.test(f[i + k + 1] || ''))));
    for (let i = s + 1; i < N - 1; i++) {
        if (/[tdj]/.test(b) && again(i)) return back(i);
        if (b === 't') {
            if (at(f, i, /^و?قال$/, 'ابو', 'عيسي') || at(f, i, /^و?ه?ذ?ا?و?في$/, 'الباب', /^(عن|ايضا|حديث|غير)/) || at(f, i, 'ابو', 'عيسي', /^(هذا|وهذا|حديث|وفي)/)) return back(i);
            if (at(f, i, /^و?هذا$/, 'حديث', GW) && (i - s > 3)) return back(i);
            if (at(f, i, /^و?هذا$/, 'حديث', /^(لا|انما|اسناده|رواه|ليس|قد|يروي|لم|في)$/) && i - s > 3 && /^و?قال$/.test(f[i - 1])) return back(i);
            if (at(f, i, /^و?حديث$/, /^(ابي|ابن|عايشه|انس|عمر|علي|جابر|عبد|ام|سعد|معاذ|حذيفه|زيد|سهل|البرا|عثمان|ثوبان|ابو)$/) && f.slice(i + 2, i + 11).some((x, k) => x === 'حديث' && GW.test(f[i + 3 + k] || ''))) return back(i);
        }
        if (b === 'd' && at(f, i, /^و?قال$/, 'ابو', 'داود')) return i;
        if (b === 'n' && at(f, i, /^و?قال$/, 'ابو', 'عبد', 'الرحمن') && !/^(يا|انا|اني|كنا|كنت|ما|لا|بلي|نعم)$/.test(f[i + 4] || '')) return i;
        if (b === 'j' && (at(f, i, 'قال', 'ابو', 'عبد', 'الله', /^(ابن|هذا|سمعت|غريب|لم|ما|و.*)$/) || at(f, i, 'قال', 'ابو', 'الحسن', /^(ابن|القطان|حدثنا|ثنا|و.*)$/) || at(f, i, /^و?(حدثنا|حدثناه|اخبرنا)$/, 'ابو', 'حاتم') || at(f, i, 'قال', 'ابن', 'ماجه') || at(f, i, 'قال', 'القطان'))) return i;
        if (b === 'm' && (at(f, i, 'قال', 'مسلم') || at(f, i, 'قال', 'ابو', 'اسحاق', /^(حدثنا|قال)$/) || at(f, i, 'قال', 'ابراهيم', /^(حدثنا|قال)$/, /^(ابو|مسلم|الحسن)$/))) return i;
        if (b === 'b') {
            if (at(f, i, /^و?قال$/, 'ابو', 'عبد', 'الله') && i - s > 2) return i;
            if (at(f, i, 'تابعه') || at(f, i, 'وتابعه')) return i;
            if (at(f, i, /^(و?رواه|وعن)$/) && f.slice(i + 1, i + 9).some(x => x === 'عن') && N - i < 40 && i - s > 4) return i;
            if (at(f, i, 'وقال') && N - i < 48 && i - s > 4) { const seg = f.slice(i + 1, i + 9), k = seg.findIndex(x => /^(عن|حدثنا|حدثني|اخبرنا|اخبرني)$/.test(x)); if (k > 0 && !seg.slice(0, k).some(x => /^(يا|رسول|النبي|الله|له|لها|لهم|لي|ان|ما|لا)$/.test(x)) && f.slice(i, N).filter(x => /^(عن|حدثنا|حدثني|اخبرنا|اخبرني)$/.test(x)).length) return i; }
        }
    }
    return -1;
};
const hukm = (f, o) => {
    let i = f.findIndex((x, k) => x === 'حديث' && GW.test(f[k + 1] || '')); if (i < 0) { i = f.findIndex((x, k) => x === 'اصح' && f[k + 1] === 'شي'); if (i >= 0) return 'أصح شيء في هذا الباب' + (f.slice(i, i + 7).includes('واحسن') ? ' وأحسن' : ''); return ''; }
    const W = { حسن: 'حسن', صحيح: 'صحيح', غريب: 'غريب', ضعيف: 'ضعيف', مضطرب: 'مضطرب', منكر: 'منكر', مرسل: 'مرسل', جيد: 'جيد', محفوظ: 'محفوظ', مشهور: 'مشهور' }; const out = []; let k = i + 1; while (GW.test(f[k] || '')) out.push(W[f[k++]] || f[k - 1]); if (f[i - 1] === 'غير' || (f[i - 1] === 'ليس')) return ''; if (at(f, k, 'من', 'هذا', 'الوجه')) out.push('من هذا الوجه'); return out.join(' ');
};

const LIKE = /^[وفب]*(مثله|مثلها|نحوه|نحوها|نحوهما|مثلهما|نحوهم|مثلهم|مثلهن|معناه|معناها|معناهم|معناهما)$/;
// رواية أحال فيها المصنف إلى لفظ قبلها ولم يسقه
const refers = (f, s, e, lead) => {
    const m = f.slice(s, e), n = m.length, h = m.slice(0, 7).join(' '), all = m.join(' ');
    const sign = /(^| )([وفب]*(مثله|نحوه|معناه|مثلهما|نحوهما|معناهما|نحوهم|مثلهم|معناهم|نحوها|مثلها|معناها)|بهذا الاسناد|هذا الاسناد|بهذا الحديث|باسناده|باسنادهما|باسنادهم|باسناد|بمثل حديث|بنحو حديث|نحو حديث|مثل حديث|بمعني حديث|بمعني|بمثل|بنحو|بنحو هذا|بمثل هذا|بمثل ذلك|نحو ذلك|مثل ذلك|نحو هذا|مثل هذا|بهذا|مثل معني|بمثل معني|بحديث|حديثهم|بعض هذا الحديث|هذه القصه|بهذه القصه|بقصه|بالحديث|الحديث بطوله|بطوله|فذكر الحديث|فذكر مثله|فذكر نحوه|وساق الحديث|فذكر بمثل|مثل رسول|كنحو حديثهم)( |$)/;
    if (n <= 1) return true;
    if (sign.test(h) && n <= 45) return true;
    if (n <= 14 && sign.test(all)) return true;
    const L = lead.slice(-26).join(' ');
    if (n <= 24 && /(بهذا الاسناد|نحو حديث|بمثل حديث|مثل حديث|بنحو حديث|نحوه|مثله|بمعناه|بهذا الحديث|بمعني حديث)/.test(L) && /(غير ان|الا ان|الا$|وزاد|زاد|ولم يذكر|وقال|قال في)/.test(L)) return true;
    return false;
};

module.exports = function parse(h) {
    const b = h.b, T = R.words(quotes(h.w.o.join(' '))), f = T.f, o = T.o; if (f.length !== h.w.f.length) { h.map = null; }
    const st = C.start({ ...h, w: T }); let s = st.at; h.by = st.by;
    const nr = C.narrator(f, s); let who = nr.who, e = nr.e, raw = '';
    // «سألت عائشة»: المتكلم هو الراوي عنها، فيبدأ النص من كلامه
    if (nr.i > 0 && nr.L[nr.i] && /^[وف]?(سالت|قلت|دخلت|لقيت|رايت|اتيت|شهدت|سالنا|سال|قيل|راي|ذكر|كتب)$/.test(nr.L[nr.i].m) && who.length) {
        const p = nr.L[nr.i - 1]; if (p && !/^(ابيه|جده|عمه|امه|ابي)$/.test(p.name)) { const q = C.lookAll(p.name); h.comp = who[0]; if (q.length) { who = q; raw = ''; e = p.e; } else { who = []; nr.raw = [p.a, p.e, null]; e = p.e; } }
    }
    if (!who.length && nr.raw) { const [a, z, prev] = nr.raw; raw = neat(o.slice(a, z).join(' ')); if (prev && /^(ابيه|اباه|ابي|جده|جدي|عمه|عمي|امه|امي|عمته|جدته|خالته|ابيها|امها|ابيهما|اخيه|جدتي)$/.test(f.slice(a, z).join(' '))) { const i = nr.L.indexOf(prev); const g = /^(ابيه|ابي)$/.test(prev.name) && nr.L[i - 1]; raw = neat((g ? o.slice(g.a, g.e).join(' ') + ' عن ' : '') + o.slice(prev.a, prev.e).join(' ') + ' عن ' + o.slice(a, z).join(' ')); } raw = raw.replace(/^(أَ?بِ?ي?هِ?|أَبِيهِ|جَدِّهِ|عَمِّهِ|أُمِّهِ)،? (?=\S+ (بْنِ|ابْنِ|بِنْتِ))/, '').replace(/[،.«»]/g, '').replace(/\s-\s?/g, ' ').trim(); }
    { const own = OWN[b + h.n]; if (own && !(who.length && who[0].t !== 't')) { const p = C.LIST.find(x => x.ar === own); if (!p) throw new Error('راو مجهول: ' + own); who = [p]; raw = ''; h.comp = p; } }
    let t = tail(b, f, s); let M = o.slice(s, t < 0 ? undefined : t), L = o.slice(e, s), X = t < 0 ? [] : o.slice(t);
    // علامة التنصيص المفتوحة تنتقل مع أول المتن
    const carry = (A, B) => { if (A.length && /\s*«\s*$/.test(A[A.length - 1])) { A[A.length - 1] = A[A.length - 1].replace(/\s*«\s*$/, ''); B[0] = '« ' + B[0]; } };
    if (M.length) { if (L.length) carry(L, M); else if (s > 0 && /«\s*$/.test(o[s - 1])) M[0] = '« ' + M[0]; } if (X.length) carry(M, X);
    let lead = neat(joinW(L)).replace(/^[-–\s]*رضي الله (تعالى )?عنه(ما|م|ا)?[-–\s]*[،.]?\s*/, '').replace(/^[-–]\s*/, '').replace(/[-–]\s*$/, '').replace(/،$/, '').trim();
    if (!lead && who.length && nr.L[nr.i] && /^[وف]?(قال|قالت)$/.test(nr.L[nr.i].m) && !/^(قال|أن|إن)/.test(neat(joinW(M)).replace(/[\u064b-\u0652]/g, ''))) lead = /قالت/.test(nr.L[nr.i].m) ? 'قَالَتْ' : 'قَالَ';
    h.start = s; h.who = who; h.raw = raw; h.lead = lead; h.matn = neat(joinW(M)).replace(/^(أَنَّ(?: [^ ،]+){1,4})، (?=\S)/, '$1 ').replace(/(رضي الله عنه[ام]?) -(?= )/g, '$1'); h.note = neat(joinW(X)); h.nf = M.length;
    // ما بعد علامة التنصيص من المتن. والمصدر يغلقها أحيانًا بعد أول كلمة («سيد». الاستغفار…)، فتُزال العلامتان وتبقى الكلمات
    { const q = h.lead.indexOf('«'); if (q >= 0) { const x = h.lead.slice(q).trim(); h.lead = h.lead.slice(0, q).trim(); h.matn = (/^«[^«»]*»\.?$/.test(x) && h.matn && !/^«/.test(h.matn) ? x.replace(/^«\s*|\s*»\.?$/g, '') + ' ' : x + ' ') + h.matn; h.matn = h.matn.trim(); h.cut = 1; } }
    h.ref = refers(f, s, t < 0 ? f.length : t, f.slice(0, s));
    h.hk = b === 't' && t >= 0 ? hukm(f.slice(t), o) : '';
    if (!h.comp) h.comp = who.length && C.isC(who[0]) ? who[0] : C.companion(f, e, Math.min(f.length, s + 45));
    // كل من يُنسب إليه الحديث: الراوي، والصحابي، ومن روى عنه صحابي آخر. للتخريج وحده
    h.kin = new Set([...who, h.comp, ...nr.L.slice(-3).flatMap(x => C.lookAll(x.name).filter(C.isC))].filter(Boolean).map(p => p.i)); if (!h.kin.size && raw) h.kin.add('r' + R.words(raw).f.join(' '));
    h.type = who.length && who[0].t === 't' ? 't' : '';
    h.pro = /ﷺ|رسول الله|النبي|نبي الله|نهينا|أمرنا|نؤمر/.test((lead + ' ' + h.matn).replace(/[\u064b-\u0652\u0670]/g, ''));
    h.muq = !h.pro && /(قال|قالت|يقول|تقول|أنه|أنها|أن|إن)$/.test(lead.replace(/[\u064b-\u0652\u0670]/g, '') || 'قال');
    h.taliq = b === 'b' && /^(و?قال|وعن|عن|و?رواه|ويذكر|و?زاد|وزادني)$/.test(f[0]) && !/^(ابن|لي|لنا|ابو|محمد|حدثني|عروه|اخبرنا|حدثنا|سفيان|شعبه)$/.test(f[1]) ? 1 : 0;
    h.g = GRADES[h.grade] || ''; if (h.grade && !h.g) throw new Error('حكم بلا ترجمة: ' + h.grade);
    return h;
};
// الأسماء التي ترد قبل «ابن» في الأسانيد، ثلاث مرات فأكثر
module.exports.learn = (all) => { const c = new Map(); for (const h of all) for (let i = 1; i < Math.min(60, h.w.f.length); i++) if (h.w.f[i] === 'ابن') c.set(h.w.f[i - 1], (c.get(h.w.f[i - 1]) || 0) + 1); C.setFirst(new Set([...c].filter(([w, n]) => n > 2 && w.length > 2 && !/^(عن|ان|حدثنا|حدثني|سمعت|قال|اخبرنا|اخبرني|الله|يعني|وهو|سمع|حدثه|اخبره)$/.test(w)).map(x => x[0]))); };
module.exports.klass = klass; module.exports.neat = neat; module.exports.GRADES = GRADES;
