/* =====================================================================
   محرك البحث في الحديث  ·  hejaili.com
   ---------------------------------------------------------------------
   يعمل في ثلاثة مواضع: عاملًا في الخلفية تستدعيه hadith.html، وفي الصفحة نفسها إن تعذر العامل، وفي Node للفحص.

     const E = HADITH.create();
     E.books(hadith-books.json)            الكتب والرواة
     E.add('b', نص ملف find)               كتاب بعد كتاب، ويصح البحث بعد أول كتاب
     E.groups(نص hadith-groups.txt)        الروايات المجموعة
     E.names([{ n: [أسماء], id }])         الأحاديث المشهورة بأسمائها
     E.search('كلمات', { book, who, good, agreed, limit })
       وبـ split تُفصل الأحاديث الضعيفة عن الصحيح: الصحيح في hits، والضعيف في bad وعدده nBad.

   ومحرك ثان بالطريقة نفسها لما لا يصح وحده: بطاقات hadith-weak.json والكتب التي علامتها weak. فلا يختلط بالأول:
     const X = HADITH.create(); HADITH.weak(X, hadith-weak.json, hadith-books.json)
     HADITH.first(نتيجة الأول, نتيجة الثاني)   هل ما كُتب حديث مشهور لا يصح؟ فيُعرض حكمه أولًا

   كيف تُطابق الكلمة؟ لكل كلمة مكتوبة قائمة بكلمات المتون التي توافقها ووزن كل منها:
     1 هي نفسها · 0.95 بأل أو بحرف قبلها · 0.88 بضمير في آخرها · 0.8 جمعًا أو تأنيثًا · 0.72 بتغير حرف المضارعة
     · 0.75 مرادفة · 0.6 حروفها الأصلية واحدة (أعمال وعمل) · 0.5 خطأ في حرف أو حرفين
   ثم يُرتَّب الحديث بما وُجد فيه من الكلمات، وتتابعها، وقرب بعضها من بعض، ثم بمنزلة كتابه.
   ===================================================================== */
(function (root) {
    'use strict';

    /* ------------------------------ النص ------------------------------ */
    const fold = (s) => String(s ?? '').replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u08d3-\u08ff\u0640\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '')
        .replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632).replace(/[۰-۹]/g, d => d.charCodeAt(0) - 1776)
        .replace(/[ٱأإآ]/g, 'ا').replace(/[ؤ]/g, 'و').replace(/[ىئیے]/g, 'ي').replace(/[ةۃە]/g, 'ه').replace(/[کﻙ]/g, 'ك').replace(/گ/g, 'ك').replace(/ڤ/g, 'ف').replace(/پ/g, 'ب').replace(/ء/g, '')
        .replace(/ﷺ/g, ' ').replace(/[^ا-ي0-9]+/g, ' ').trim();
    const SAW = /(^| )(اللهم )?صل[يى]? الله (تعالي )?عليه( وعلي اله)?( وصحبه)?( وسلم)?(?= |$)/g;
    // نص الفهرس: موحد، وبلا الصلاة على النبي، و«بن» و«ابن» واحد
    const index = (s) => fold(s).replace(SAW, '$1').replace(/(^| )بن(?= )/g, '$1ابن').replace(/ +/g, ' ').trim();
    const title = (s) => String(s || '').replace(/ى(?=[\u064c-\u0652])/g, 'ي').replace(/\s+/g, ' ').trim();

    // كلمات النص المعروض، ومع كل منها أرقامها في متن البحث. فتُلوّن المطابقة في موضعها
    const spread = (text) => { const T = index(String(text).replace(/[\u064b-\u0652\u0670]/g, '')).split(' '); let z = 0; return String(text).split(' ').map(w => { const at = []; for (let x of fold(w).split(' ')) { if (!x) continue; if (x === 'بن') x = 'ابن'; if (T[z] === x) at.push(z++); } return [w, at]; }); };
    const ART = /^[وف]?(?:ال|لل|بال|كال)(?=..)/;
    const KEEP = new Set('الله اللهم الذي التي الذين الا الي الان الم اله الف الست السن'.split(' '));
    const core = (w) => KEEP.has(w) || w.length < 5 && !/^ال.../.test(w) ? w : w.replace(ART, '');
    // حروف الكلمة الأصلية على التقريب: «أعمال» و«عمل»، و«الصلاة» و«الصلوة»
    const skel = (w) => core(w).replace(/(?:ات|ون|ين|وا|ه|ت)$/, (m, i) => i > 2 ? '' : m).replace(/[اوي]/g, '');
    // الجذر على التقريب، لما كان ثلاثة أحرف صحيحة: «يحرقونه» و«أحرقوني»، و«أنفاس» و«يتنفس»
    const root3 = (w) => { let c = core(w).replace(/^[وف]?(?=[ا-ي]{4})/, '').replace(/^(?:سي|ست|سن|است|يست|تست|نست|مست|يت|تت|نت|ات|مت|ان|ين|تن|من|م|[يتنا])(?=...)/, ''); c = c.replace(/(?:وهما|ونهم|وهم|ونها|ونها|ونه|وني|وها|وه|هما|كما|تها|ته|تم|هم|ها|هن|كم|نا|ني|ات|ون|ين|ان|وا|ت|ه|ي|ك|ن)$/, (m, i) => i > 2 ? '' : m).replace(/[اوي]/g, ''); return c.length === 3 ? c : ''; };
    // أصل الكلمة لجمع الروايات: بلا «ال» ولا واو ولا ضمير
    const stem = (w) => { let c = core(w); if (c.length > 4 && /^[وف]/.test(c)) c = c.slice(1); if (c.length > 4) c = c.replace(/(?:هما|كما|هم|ها|هن|كم|نا|ني|ات|ون|ين|ه|ي|ك|ا)$/, (m, i) => i > 2 ? '' : m); return c.replace(/^[يتن](?=...)/, 'ي'); };

    /* ------------------------------ المرادفات ------------------------------ */
    // ما يكتبه الناس، وما يقابله في ألفاظ الأحاديث. كل سطر: الكلمة: مقابلاتها
    const SAME = {}; `
        زوجه: امراه اهل|زوجته: امراته اهله|الزوجه: المراه الاهل|زوجات: نسا ازواج|الزوجات: النسا|نسوان: نسا|حرمه: امراه|الام: امك ام الوالده|الاب: ابوك الوالد|الوالدين: الوالدين ابويه والديه|الوالده: امك|الاهل: اهله
        ولد: غلام ابن|اولاد: بنيه بني ولد|اولاده: بنيه لبنيه ولده|عياله: بنيه ولده اهله|وصي: اوصي|بنت: ابنه جاريه|بنات: البنات جاريتين|اطفال: الصبيان صبي|الاطفال: الصبيان|طفل: صبي|عيال: ولد اولاد|شاب: شاب الشباب|عجوز: شيخ الكبير|كبار: كبيرنا الكبير|صغار: صغيرنا الصغير|احترام: يوقر يعرف|الاخ: اخيه اخاه
        كذاب: كذب يكذب الكاذب|الكذب: الكذب كذبا|كلام: كلمه حديث|كلمه: الكلمه بالكلمه|لسان: لسانه لسانك|سب: سباب شتم|شتيمه: سباب يشتم|سباب: سباب|غيبه: اغتاب الغيبه|نميمه: نمام قتات|نمام: قتات نمام|فتنه: الفتن
        زعل: غضب|يزعل: يغضب|عصبيه: الغضب غضب|العصبيه: الغضب|معصب: غضبان|هجر: يهجر|هجران: يهجر|مخاصمه: يهجر الخصم|خصام: يهجر الخصم|حقد: غل شحنا تباغضوا|حسد: الحسد تحاسدوا|كراهيه: تباغضوا البغض
        فلوس: مال درهم دينار|مال: المال مالا|دين: الدين دينه|ديون: الدين دين|سلف: قرض سلف|القرض: السلف قرضا|فقير: مسكين فقير|الفقرا: المساكين فقرا|فقرا: المساكين|غني: غنيا غني|غش: غشنا غش|يغش: غشنا غش|غشاش: غشنا|ربا: الربا|رشوه: الراشي المرتشي|الرشوه: الراشي المرتشي|شغل: عمل|عمال: اجير الاجير|عامل: اجير الاجير|راتب: اجره الاجير|تجاره: البيعان التاجر|تاجر: التاجر البيعان|بيع: البيع البيعان|رزق: الرزق رزقه|بركه: البركه بركه
        اكل: طعام ياكل|اللي: الذي|مننا: منا|عماد: عمود|اقدام: رجليها الرجل|قدم: رجل|النهي: تحريم كراهيه|تحريم: النهي كراهيه|كراهيه: النهي تحريم|فضل: فضل فضايل|فضايل: فضل|فضيله: فضل|اداب: ادب|احكام: احكام|الاكل: الطعام ياكل اكل|طعام: الطعام|شرب: يشرب الشراب|مويه: ما|مطعم: طعام|عيب: عاب عيب|منزل: بيته البيت|المنزل: البيت بيته|بيت: بيته البيت|الماء: الشراب الانا|رفض: ابت ابي|رفضت: ابت|يفلح: يفلح|معده: بطن|كرش: بطن بطنه|شبع: شبع بطن
        نظافه: الطهور النظافه طهور|طهاره: الطهور الوضو|الطهاره: الطهور|وضوء: الوضو توضا|الوضوء: الوضو توضا|غسيل: غسل|استحمام: اغتسل|مسواك: السواك|سواك: السواك بالسواك|عطر: الطيب|ريحه: ريح رايحه|شعر: الشعر شعر|لحيه: اللحي لحيته|شنب: الشوارب الشارب|شوارب: الشوارب|صوره: الصور المصورون|تصوير: المصورون الصور|موسيقي: المعازف|اغاني: المعازف|ثوب: الازار ثوبه|اسبال: الازار|ذهب: الذهب|خاتم: خاتما
        كلاب: كلب الكلب|بساس: هره|قطه: هره الهره|بسه: هره|القطه: هره الهره|جمل: بعير الابل|خروف: شاه كبش|حصان: فرس الخيل|طير: الطير|حشره: نمله|وزغ: الوزغ وزغه|ذبابه: الذباب|نحله: النحل|عقرب: العقرب
        مرض: المرض المريض شفا|مريض: المريض مريضا|دوا: الدوا شفا|علاج: الدوا دوا شفا|طب: الدوا|حمي: الحمي|سخونه: الحمي|عين: العين|سحر: السحر سحر|كورونا: الطاعون|وبا: الطاعون|عدوي: عدوي|تشاوم: طيره|تفاول: الفال
        موت: الموت مات|ميت: الميت ميت|وفاه: مات الموت|قبر: القبر قبر|عذاب: يعذب عذاب|جنازه: الجنازه جنازه|عزا: اصطنعوا|انتحار: قتل نفسه|ينتحر: قتل نفسه|انتحر: قتل نفسه|يتيم: اليتيم|ارمله: الارمله|ايتام: اليتيم
        نوم: نام ينام مضجعه|النوم: مضجعك اوي فراشه|ينام: نام مضجعه|صحي: استيقظ|استيقاظ: استيقظ|حلم: الرويا الحلم|احلام: الرويا|منام: المنام رويا|كابوس: الحلم
        مسافر: السفر سافر|سفر: السفر سفرا|طريق: الطريق طريق|شارع: الطريق الطرقات|مجلس: المجالس مجلس|ضيف: ضيفه الضيف|ضيافه: ضيفه|ضيوف: ضيفه الضيف|كرم: فليكرم|جار: الجار جاره|جيران: جاره الجار|هديه: الهديه تهادوا|هدايا: تهادوا الهديه
        علم: العلم علما|مدرسه: علم|معلم: معلم علم|تعليم: علم يعلم|طالب: طالب يلتمس|قراءه: يقرا اقرا|قرايه: اقرا يقرا|حفظ: حفظ|ختم: ختم
        ابتسامه: تبسمك طلق|ابتسم: تبسمك تبسم|تبسم: تبسمك|ضحك: الضحك ضحك|بكاء: بكي|دموع: عيناه عين|خوف: خشيه الخوف|حب: احب يحب|محبه: تحابوا يحب|رحمه: الراحمون يرحم|عفو: عفو يعفو|تواضع: تواضع|كبر: الكبر كبر|متكبر: الكبر المتكبرون|غرور: الكبر|بخل: الشح البخل|بخيل: البخيل|تسامح: سمحا|صدق: الصدق|امانه: الامانه|خيانه: خان الخيانه|وعد: وعد|نفاق: المنافق منافقا|منافق: المنافق|رياء: سمع يرايي|ريا: سمع يرايي|اخلاص: خالصا النيات|نيه: النيات بالنيات|النيه: بالنيات النيات
        توبه: التوبه توبه|استغفار: استغفر استغفار|ذنوب: ذنوب الذنوب خطايا|ذنب: ذنب خطيئه|حسنات: حسنه حسنات|اجر: اجر الاجر|ثواب: اجر|جزا: اجر جزا|شهدا: الشهدا شهيد|شهيد: شهيد الشهدا|جهاد: الجهاد جاهد
        دعا: الدعا دعوه يدعو|ادعيه: دعا يدعو|ذكر: ذكر يذكر|تسبيح: سبحان سبح|صباح: اصبح|مسا: امسي|حاكم: امام امير السلطان|ملك: ملك الملك|قاضي: القاضي القضاه|قاض: القضاه القاضي|ظلم: الظلم ظلمات|ظالم: ظالما|مظلوم: المظلوم مظلوما|حاكم: الامام امير|رييس: امير امام
        عيد: العيد الفطر الاضحي|ضحيه: يضحي اضحيه|اضحيه: يضحي الاضاحي|صيام: الصيام صوم صام|صوم: الصوم الصيام صام|رمضان: رمضان|عمره: العمره|حج: الحج حج|زكاه: الزكاه زكاه صدقه|صلوات: الصلوات|مسجد: المسجد مسجدا|جامع: مسجد|جمعه: الجمعه|خطبه: يخطب|اذان: النداء المؤذن النداء|موذن: المؤذن|قيام: قام|تهجد: قيام الليل|وتر: الوتر|تراويح: قام رمضان|فجر: الفجر الصبح|الفجر: الصبح|عشا: العشا
        كسل: الكسل الكسلان|عجز: العجز|قوه: القوي|قوي: القوي|رياضه: القوي السباق|رمي: الرمي|سباق: سابق|لعب: يلعب|مصيبه: المصيبه مصيبه|بلا: البلا|ابتلا: البلا ابتلاهم|صبر: الصبر|حزن: هم حزن|هم: الهم هم|قلق: هم|راحه: ارحنا|سعاده: طوبي
    `.trim().split(/\n|\|/).forEach(l => { const [k, v] = l.split(':'); if (v) SAME[fold(k)] = [...new Set([...(SAME[fold(k)] || []), ...fold(v).split(' ')])]; });

    /* ------------------------------ المحرك ------------------------------ */
    // كلام الناس حول الحديث، لا يُبحث عنه إن كان معه غيره
    const TALK = new Set('اللي مو مب مهوب وش ايش ليش علشان عشان حديث الحديث صحه متي وين قصه باب معني شرح نص كامل مكتوب يعني فيما عليها'.split(' '));
    const LOW = new Set('من في علي الي عن ان انه انها او ثم و ما يا هو هي هذا هذه ذلك كان كانت كل لا الا قال قالت الله رسول النبي له لها لهم به بها فيه منه قد لم اذا الذي التي'.split(' '));
    const esc = (s) => s.replace(/[ضظ]/g, '[ضظ]');
    const PRE = '(?:[وف]?(?:ال|لل|بال|كال|[بلك])?)', PRO = '(?:ه|ها|هم|هما|هن|ك|كم|كما|كن|ي|نا|ني|ا|وه|وها|وهم)', PLU = '(?:ات|ون|ين|ان|وا|تم|ت|يه|يات|ه|نا|اه)';

    const create = () => {
        const words = [], ids = new Map(), posts = [], skels = [], masks = [], cores = [], roots = new Map();   // المعجم
        let blob = '\n', blobN = 0;
        const docs = [], byId = new Map(), babs = [], kits = [];                  // الأحاديث والأبواب
        let META = { books: [], people: [] }, BK = {}, group = new Map(), glist = [], famous = [], people = [], pAlias = new Map(), cache = new Map();

        const wid = (w) => { let i = ids.get(w); if (i === undefined) { i = words.length; ids.set(w, i); words.push(w); posts.push([]); } return i; };
        const add = (k, text) => {
            if (BK[k] && BK[k].ready) return; let kit = 0, bab = -1, ord = 0;
            for (const line of text.split('\n')) {
                const c = line[0]; if (!c || c === '!') continue;
                if (c === '=') { kit = kits.length; kits.push({ b: k, t: line.slice(1), from: docs.length, to: 0 }); bab = -1; continue; }
                if (c === '-') { const t = line.slice(1); babs.push({ kit, b: k, t, w: t ? [...new Set(index(t).split(' ').filter(x => x && x !== 'باب' && x !== 'كتاب'))].map(wid) : [], from: docs.length, to: 0 }); bab = babs.length - 1; continue; }
                const [n, who, g, t = ''] = line.split('\t'), [a, comp] = who.split('/'), w = t ? t.split(' ') : [], T = new Uint32Array(w.length), d = docs.length, seen = new Set();
                for (let i = 0; i < w.length; i++) { const x = T[i] = wid(w[i]); if (!seen.has(x)) { seen.add(x); posts[x].push(d); } }
                if (bab < 0) { babs.push({ kit, b: k, t: '', w: [], from: d, to: 0 }); bab = babs.length - 1; }
                const doc = { id: k + n, b: k, o: ord++, who: a ? a.split('+').map(Number) : [], comp: comp ? +comp : -1, k: +g, T, bab, kit };
                docs.push(doc); byId.set(doc.id, d); babs[bab].to = kits[kit].to = d + 1;
            }
            (BK[k] = BK[k] || {}).ready = true; cache.clear(); linkGroups();
        };
        const setBooks = (m) => {
            META = m; m.books.forEach((b, i) => { BK[b.k] = { ...b, i, ready: BK[b.k] && BK[b.k].ready }; });
            people = m.people.map(([ar, t, a, n]) => ({ ar, t, n })); pAlias = new Map();
            m.people.forEach(([ar, t, a], i) => [ar.replace(' ﷺ', ''), ...a].forEach(x => { const k = index(x).replace(/^ا?ب[ويا]?(?= )/, 'ابي'); if (!pAlias.has(k)) pAlias.set(k, i); }));
        };
        const setGroups = (t) => { glist = t.split('\n').filter(Boolean).map(l => l.split(' ')); linkGroups(); };
        // المتفق عليه: في البخاري ومسلم معًا، بغير المعلق
        const linkGroups = () => { group = new Map(); glist.forEach(ids => { const g = { ids, agreed: 0, best: 9 }; ids.forEach(x => group.set(x, g)); let b = 0, m = 0; ids.forEach(x => { const d = docs[byId.get(x)]; if (d) { if (x[0] === 'b' && d.k === 1) b = 1; if (x[0] === 'm' && d.k === 1) m = 1; if (d.k && d.k < g.best) g.best = d.k; } else if (!d) { if (x[0] === 'b') b = b || 2; if (x[0] === 'm') m = m || 2; } }); g.agreed = b === 1 && m === 1 ? 1 : 0; }); };
        const setNames = (list) => { famous = list.map(f => ({ ...f, k: f.n.map(nameKey) })); };

        /* ---------- من الكلمة إلى كلمات المعجم ---------- */
        const ready = () => { if (blobN === words.length) return; blob += words.slice(blobN).join('\n') + '\n'; for (let i = blobN; i < words.length; i++) { skels[i] = skel(words[i]); for (const r of new Set([root3(words[i]), skels[i].length === 3 ? skels[i] : ''])) if (r) { const L = roots.get(r); if (L) L.push(i); else roots.set(r, [i]); } cores[i] = enc(core(words[i])); let m = 0; for (const c of words[i]) m |= 1 << ((c.charCodeAt(0) - 1575) & 31); masks[i] = m; } blobN = words.length; };
        const scan = (re, put, wt) => { const r = new RegExp(`\\n(${re})(?=\\n)`, 'g'); let m; while ((m = r.exec(blob))) put(ids.get(m[1]), wt); };
        const forms = (q) => {
            const out = new Map(), put = (i, w) => { if (i !== undefined && !(out.get(i) >= w)) out.set(i, w); };
            put(ids.get(q), 1); const c = core(q), e = esc(c);
            if (/^[0-9]+$/.test(q) || q.length < 2) return out;
            scan(PRE + e, put, .95);
            if (c.length > 2) {
                scan(`${PRE}${e}${PRO}`, put, .88); if (c.length > 3 || /ه$/.test(c)) scan(`${PRE}${e}${PLU}`, put, .8);
                if (/ه$/.test(c)) { const s = esc(c.slice(0, -1)); scan(`${PRE}${s}(?:ت${PRO}|ت)`, put, .9); if (c.length > 3) scan(`${PRE}${s}(?:${PRO}|ات|ي|ا)?`, put, .8); }
                const p = c.match(new RegExp(`^(...+?)(هما|كما|هم|ها|هن|كم|كن|نا|ني|ه|ك|ي)$`)); if (p) { const s = esc(p[1]); scan(`${PRE}${s}${PRO}?`, put, .85); if (/ت$/.test(p[1]) && p[1].length > 3) scan(`${PRE}${esc(p[1].slice(0, -1))}(?:ه|ات|ا)?`, put, .84); }
                const pl = c.match(/^(...+?)(ات|ون|ين|ان|وا|تم|ت|يه)$/); if (pl) { scan(`${PRE}${esc(pl[1])}(?:ه|${PRO}|${PLU})?`, put, .8); scan(`[وفل]?[يتن]${esc(pl[1])}(?:${PRO}|${PLU})?`, put, .68); }
                if (/^[يتنا]...?/.test(c) && c.length > 3) scan(`[وفل]?س?[يتنا]${esc(c.slice(1))}(?:${PRO}|${PLU})?`, put, .72);
                if (c.length > 3) { scan(`[وفل]?س?[يتن]${esc(c)}(?:${PRO}|${PLU})?`, put, .66); if (/^ا/.test(c)) scan(`${PRE}${esc(c.slice(1))}(?:${PRO}|${PLU})?`, put, .66); }
                if (/^[وفبلك]/.test(c) && c.length > 3) scan(`${PRE}${esc(c.slice(1))}${PRO}?`, put, ids.has(q) && !/^[وف]/.test(c) ? .6 : .82);
            }
            const s = skel(q); if (s.length > 2) for (let i = 0; i < words.length; i++) if (skels[i] === s) put(i, Math.abs(words[i].length - q.length) < 2 ? .74 : Math.abs(words[i].length - q.length) < 3 ? .66 : .57);
            if (!LOW.has(q)) for (const r of new Set([root3(q), s.length === 3 ? s : ''])) if (r) for (const i of roots.get(r) || []) put(i, .55);
            for (const x of SAME[q] || SAME[c] || SAME['ال' + c] || []) { const y = core(x); scan(PRE + esc(y), put, .75); if (y.length > 3) scan(`${PRE}${esc(y)}${PRO}`, put, .68); }
            return out;
        };
        // بداية كلمة لم تكتمل
        const starts = (q) => { const out = new Map(), c = core(q); if (c.length < 2) return out; const r = new RegExp(`\\n(${PRE}${esc(c)}[ا-ي]*)(?=\\n)`, 'g'); let m; while ((m = r.exec(blob))) out.set(ids.get(m[1]), .9 * Math.max(.72, c.length / core(m[1]).length)); return out; };
        // خطأ في حرف أو حرفين. والحروف المتشابهة في السمع والرسم نصف خطأ
        const NEAR = ['ضظ', 'ذزدظ', 'ثستص', 'سص', 'تطد', 'هح', 'قكغ', 'اعه', 'وا', 'ايه'], SUB = new Uint8Array(4096).fill(10), SOFT = new Uint8Array(64).fill(10), code = (c) => c.charCodeAt(0) - 1568;
        for (let i = 0; i < 64; i++) SUB[i * 65] = 0; for (const g of NEAR) for (const a of g) for (const b of g) if (a !== b) SUB[code(a) * 64 + code(b)] = 5; for (const c of 'اوي') SOFT[code(c)] = 6;
        // الفرق بين كلمتين بعُشر الحرف، ويتوقف إن جاوز max
        const R0 = new Int32Array(40), R1 = new Int32Array(40), R2 = new Int32Array(40);
        const dist = (a, n, b, m, max) => {
            let p = R0, c = R1, pp = R2; p[0] = 0; for (let j = 1; j <= m; j++) p[j] = p[j - 1] + SOFT[b[j - 1]];
            for (let i = 1; i <= n; i++) {
                const x = a[i - 1], dx = SOFT[x]; c[0] = p[0] + dx; let lo = c[0];
                for (let j = 1; j <= m; j++) { const y = b[j - 1]; let v = p[j - 1] + SUB[x * 64 + y]; const u = p[j] + dx, l = c[j - 1] + SOFT[y]; if (u < v) v = u; if (l < v) v = l; if (i > 1 && j > 1 && x === b[j - 2] && a[i - 2] === y) { const t = pp[j - 2] + 8; if (t < v) v = t; } c[j] = v; if (v < lo) lo = v; }
                if (lo > max) return 99; const t = pp; pp = p; p = c; c = t;
            }
            return p[m];
        };
        const enc = (w) => { const u = new Uint8Array(w.length); for (let i = 0; i < w.length; i++) u[i] = w.charCodeAt(i) - 1568 & 63; return u; };
        const typos = (q) => {
            const out = new Map(), c = core(q), L = c.length; if (L < 3 || L > 30) return out; const max = L < 4 ? 6 : L < 6 ? 10 : L < 8 ? 16 : 20, A = enc(c); let m = 0; for (const x of c) m |= 1 << ((x.charCodeAt(0) - 1575) & 31);
            for (let i = 0; i < words.length; i++) {
                const y = cores[i], dl = y.length - L; if (dl > 3 || dl < -2) continue; let x = m & ~masks[i], n = 0; while (x) { x &= x - 1; n++; } if (n > 2) continue;
                let d = dl < 3 ? dist(A, L, y, y.length, max) : 99; if (d > max && y.length > 4 && y[0] !== A[0] && (y[0] === 40 || y[0] === 33 || y[0] === 8 || y[0] === 36)) d = dist(A, L, y.subarray(1), y.length - 1, max) + 2; if (d <= max) out.set(i, .62 - .01 * d);
            }
            return out;
        };
        const expand = (q, last, loose) => {
            const key = q + (last ? '*' : '') + (loose ? '~' : ''); let r = cache.get(key); if (r) return r; ready();
            const M = new Map(forms(q)); if (last) for (const [i, w] of starts(q)) if (!(M.get(i) >= w)) M.set(i, w);
            let strong = 0; for (const [i, w] of M) if (w >= .8) strong += posts[i].length;
            if ((loose || strong < 1) && !LOW.has(q)) for (const [i, w] of typos(q)) if (!(M.get(i) >= w)) M.set(i, strong < 1 ? w + .12 : w);
            // وزن الكلمة بندرتها، محسوبة من صيغها القوية وحدها
            let df = 0; for (const [i, w] of M) if (w >= .84) df += posts[i].length; if (!df) for (const i of M.keys()) df += posts[i].length;
            const inBab = []; for (let b = 0; b < babs.length; b++) { let w = 0; const L = babs[b].w; for (let z = 0; z < L.length; z++) { const y = M.get(L[z]); if (y > w) w = y; } if (w > .6) inBab.push([b, w]); }
            const N = docs.length || 1; r = { q, M, inBab, L: [...M].sort((a, b) => b[1] - a[1]), idf: !M.size ? 4.5 : LOW.has(q) ? Math.min(.9, Math.log(1 + N / (df + 1))) : Math.max(1, Math.min(6.5, Math.log(1 + N / (df + 1)))), df }; if (cache.size > 600) cache.clear(); cache.set(key, r); return r;
        };

        /* ---------- قراءة المكتوب ---------- */
        const BOOKS = () => META.books.map(b => [b.k, [b.ar, b.full, ...(b.a || [])].map(x => core(index(x)))]);
        const bookOf = (s) => { const c = index(s).split(' ').map(core).join(' ').replace(/^(صحيح|سنن|رواه|اخرجه) /, '').replace(/^(صحيح|سنن|رواه|اخرجه) /, ''); for (const [k, L] of BOOKS()) for (const x of L) { const y = x.split(' ').map(core).join(' ').replace(/^(صحيح|سنن) /, '').replace(/ صغري$/, ''); if (c === y || c.replace(/^ا?بو? /, 'ابي ') === y.replace(/^ا?بو? /, 'ابي ') || c === y.replace(/^ابن /, '') || c.replace(/ا$/, 'ه') === y) return k; } return ''; };
        const nameKey = (s) => index(s).replace(/^(حديث|قصه|خبر|الحديث) (?=.)/, '').split(' ').filter(w => w && !LOW.has(w)).map(stem).filter((w, i, a) => a.indexOf(w) === i);
        const parse = (raw) => {
            const P = { raw, exact: [], num: null, who: null, t: [] }; let s = String(raw || '').replace(/["“”„«»]/g, '"');
            s = s.replace(/"([^"]+)"/g, (m, x) => { const t = index(x); if (t) P.exact.push(t.split(' ')); return ' ' + x + ' '; }).replace(/"/g, ' ');
            let f = index(s); const nm = f.match(/^(.*?)(?: (?:رقم|حديث|الحديث))* ?([0-9]{1,4})(?: ?([0-9]{1,2}))?$/);
            if (nm) { const k = nm[1].trim() ? bookOf(nm[1].replace(/ (رقم|حديث|الحديث)$/, '').replace(/^(حديث|الحديث) /, '')) : '*'; if (k) P.num = { k, n: +nm[2], v: nm[3] ? +nm[3] : 0 }; }
            f = f.replace(/^(?:حديث|الحديث|ما صحه حديث|صحه حديث|هل حديث) (?=.)/, (m) => { P.asked = 1; return ''; });
            const g = f.replace(/^(?:و?عن|و?قال|قال قال|يقول|روي)? ?(?:رسول الله|النبي|الرسول|نبي الله|نبينا|رسولنا)(?: محمد)?(?: انه)?(?: قال| يقول)? (?=.)/, '').replace(/ (?:قال|يقول) (?:رسول الله|النبي|الرسول) /, ' '); if (g.length > 2) f = g;
            P.f = f; let t = f.split(' ').filter(Boolean); { const u = t.filter(w => !TALK.has(w)); if (u.length && t.length > 1) t = u; }
            P.topic = /^(?:باب )?(?:فضل|فضايل|فضيله|اداب|ادب|احكام|حكم|النهي|تحريم|كراهيه|ما جا|الترغيب|الترهيب|صفه|ذم|عقوبه|حق|حقوق|ما يقول|ما يقال|الدعا|دعا|كيف|علامات) ./.test(f) && t.length < 6; P.open = !/\s$/.test(String(raw || '')); P.t = t.slice(0, 30);
            // أطول اسم راوٍ في المكتوب
            for (let n = Math.min(6, P.t.length); n > 0 && !P.who; n--) for (let i = 0; i + n <= P.t.length; i++) {
                const k = P.t.slice(i, i + n).join(' ').replace(/^ا?ب[ويا](?= )/, 'ابي'), p = pAlias.get(k); if (p === undefined) continue; const solo = n === 1; if (solo && !/^(عايشه|انس|جابر|حذيفه|بلال|سلمان|ابي|عثمان|معاويه|ميمونه|حفصه|ثوبان|بريده|صهيب|اسامه|الزهري|جندب|البرا)$/.test(k)) continue; if (people[p].n < 1) continue;
                P.who = { p, i, n, sure: i > 0 && P.t[i - 1] === 'عن' || i === 0 || n > 1 }; break;
            }
            return P;
        };

        /* ---------- البحث ---------- */
        // وحديث «الصحيحة» الذي لم يُضم إلى حديث في الكتب الستة يأتي بعد ما يساويه فيها
        const TIER = (d, g) => { const b = BK[d.b]; if (b && b.series && !b.weak && !(g && g.ids.some(x => !BK[x[0]] || !BK[x[0]].series))) return -70; return g && g.agreed ? 30 : d.b === 'b' ? 22 : d.b === 'm' ? 18 : b && b.sahih ? 15 : Math.min(10, (g ? g.ids.length : 1) * 2) + (d.k === 1 ? 2 : 0); };
        const pass = (d, o) => { if (o.book && d.b !== o.book) return false; if (o.who >= 0 && !d.who.includes(o.who) && d.comp !== o.who) return false; if (o.good && !(d.k === 1 || d.k === 2)) return false; if (o.agreed) { const g = group.get(d.id); if (!g || !g.agreed) return false; } return true; };
        const run = (P, o, loose) => {
            const T = P.t, n = T.length, X = T.map((w, i) => expand(w, P.open && i === n - 1, loose)), N = docs.length, acc = new Float32Array(N), best = new Float32Array(N), stamp = new Int32Array(N).fill(-1);
            const W = P.who, inW = (i) => W && i >= W.i && i < W.i + W.n, all = X.reduce((a, x) => a + x.idf, 0) || 1;
            const bw = X.map(() => new Map()), TF = P.topic ? .97 : .6;
            // في المتن
            for (let i = 0; i < n; i++) {
                const x = X[i]; if (x.idf < .95 && n > 2 && !inW(i)) continue; const L = x.L;
                for (const [v, w] of L) { const ps = posts[v]; for (let z = 0; z < ps.length; z++) { const d = ps[z]; if (stamp[d] !== i) { stamp[d] = i; best[d] = w; acc[d] += w * x.idf; } } }
                if (inW(i)) continue;
                // في عنوان الباب
                if (x.idf >= .95) for (const [b, w] of x.inBab) { bw[i].set(b, w); const tw = w * TF; for (let d = babs[b].from; d < babs[b].to; d++) { if (stamp[d] !== i) { stamp[d] = i; best[d] = tw; acc[d] += tw * x.idf; } else if (best[d] < tw) { acc[d] += (tw - best[d]) * x.idf; best[d] = tw; } } }
            }
            // الراوي: كلماته توافق اسمه وإن لم ترد في المتن
            if (W) { let wi = 0; for (let i = W.i; i < W.i + W.n; i++) wi += X[i].idf; for (let d = 0; d < N; d++) if (docs[d].who.includes(W.p) || docs[d].comp === W.p) acc[d] = acc[d] < wi * .5 && n > W.n ? acc[d] + wi * .9 : Math.max(acc[d] + wi * .5, wi); }
            const filt = o.book || o.who >= 0 || o.good || o.agreed || P.exact.length, top = []; let lo = 0; const K = o.deep || 420;
            for (let d = 0; d < N; d++) if (acc[d] > lo && acc[d] > all * .22) { if (filt && !pass(docs[d], o)) continue; top.push(d); if (top.length > K * 6) { top.sort((a, b) => acc[b] - acc[a]); top.length = K; lo = acc[top[K - 1]]; } }
            top.sort((a, b) => acc[b] - acc[a]); if (top.length > K) top.length = K;
            const hits = []; for (const d of top) { const h = score(d, X, P, all, bw, inW, TF); if (h) hits.push(h); } return hits;
        };
        const score = (d, X, P, all, bw, inW, TF) => {
            const D = docs[d], T = D.T, n = X.length, at = [], W = P.who, byWho = W && (D.who.includes(W.p) || D.comp === W.p); if (P.exact.length && !P.exact.every(e => exactAt(T, e) >= 0)) return null;
            // مواضع كل كلمة
            const w = new Float32Array(n), M = X.map(x => x.M), line = []; for (let j = 0; j < T.length; j++) { let hit = 0; for (let i = 0; i < n; i++) { const y = M[i].get(T[j]); if (y) { (at[i] = at[i] || []).push(j, y); if (y > w[i]) w[i] = y; hit = 1; } } if (hit) line.push(j); }
            let got = 0, full = 1, inT = 0, ttl = 0; for (let i = 0; i < n; i++) { let y = w[i]; const tw = bw[i].get(D.bab); if (tw) { ttl += tw * X[i].idf; if (y < tw * TF) { y = tw * TF; inT++; } } if (inW(i) && byWho) y = 1; if (y < .5 && X[i].idf > .95) full = 0; got += y * X[i].idf; }
            const cov = got / all;
            // أطول تتابع بترتيبه: كل كلمة بعد التي قبلها مباشرة أو بينهما كلمة أو اثنتان
            const own = []; for (let i = 0; i < n; i++) if (at[i] && !(inW(i) && byWho)) own.push(i); let bestRun = 0, runAt = -1, runEnd = -1, tight = 0;
            if (own.length) {
                const prev = new Map(); // آخر خانة: موضع ← { قيمة, بداية, متصل }
                for (const i of own) { const L = at[i], cur = []; for (let z = 0; z < L.length; z += 2) { const j = L[z], v = L[z + 1] * X[i].idf; let b = { v, s: j, c: 1, i }; for (let g = 1; g <= 4; g++) { const p = prev.get(j - g); if (p && p.i < i) { const val = p.v + v * (g === 1 ? 1 : g === 2 ? .9 : .75); if (val > b.v) b = { v: val, s: p.s, c: p.c && g === 1 && p.i === i - 1 ? 1 : 0, i }; } } cur.push([j, b]); } for (const [j, b] of cur) { const p = prev.get(j); if (!p || p.v < b.v) prev.set(j, b); if (b.v > bestRun || (b.v === bestRun && b.c > tight)) { bestRun = b.v; runAt = b.s; runEnd = j; tight = b.c; } } }
            }
            const run = bestRun / all;
            // أضيق نافذة فيها كل ما وُجد
            let span = T.length, s0 = 0, e0 = 0; const need = own.filter(i => X[i].idf > .95); if (need.length > 1) { const pos = []; for (const i of need) for (let z = 0; z < at[i].length; z += 2) if (at[i][z + 1] >= w[i] - .25) pos.push([at[i][z], i]); pos.sort((a, b) => a[0] - b[0]); const c = new Map(); let l = 0; span = 1e9; for (let r = 0; r < pos.length; r++) { c.set(pos[r][1], (c.get(pos[r][1]) || 0) + 1); while (c.size === need.length) { const q = pos[r][0] - pos[l][0] + 1; if (q < span) { span = q; s0 = pos[l][0]; e0 = pos[r][0]; } const k = pos[l][1], y = c.get(k) - 1; if (y) c.set(k, y); else c.delete(k); l++; } } } else if (need.length) { span = 1; s0 = e0 = at[need[0]][0]; }
            const near = need.length > 1 ? Math.min(1, (need.length + 1) / (span + 1)) : need.length ? 1 : 0;
            const phrase = run > .93 * Math.min(1, cov + .02) && cov > .88, first = runAt >= 0 && runAt < 4 && run > .6, G = group.get(D.id);
            const sc = 1000 * cov + 380 * run + 110 * Math.sqrt(near) + (phrase ? first ? 120 : 60 : first ? 40 : 0) + (phrase && tight ? 40 : 0) + TIER(D, G) + 30 / (1 + T.length / 25) + (byWho ? 45 : 0) + (P.topic && ttl / all > .86 ? 420 - 45 * Math.min(7, Math.max(0, babs[D.bab].w.length - n)) + (BK[D.b].sahih ? 130 : 0) : 0) - (need.length > 1 && near < .25 ? 300 * cov * (1 - near / .25) : 0);
            // الطبقة: الكلمات كلها متقاربة، ثم كلها متباعدة أو أكثرها، ثم بعضها
            const lv = full && cov > .74 && (phrase || near > .3 || own.length < 2 || inT) ? 3 : cov > .6 && (need.length < 2 || span < 30 + need.length * 8) ? 2 : 1;
            let miss = 0; for (let i = 0; i < n; i++) if (X[i].idf > 3.2 && w[i] < .5 && !(inW(i) && byWho) && !(bw[i].get(D.bab) > .6)) miss = 1;
            const st = 1000 * cov + 380 * run + 110 * Math.sqrt(near) + (phrase ? 60 + (tight ? 60 : 0) : 0) + 90 * Math.min(1, n / T.length);
            return { d, sc, st, lv, cov, miss, from: run > .5 ? runAt : s0, to: run > .5 ? runEnd : e0, line, at: own.map(i => at[i]) };
        };
        const exactAt = (T, e) => { const L = e.map(w => ids.get(w)), c = core(e[0]); for (let j = 0; j + e.length <= T.length; j++) { let ok = T[j] === L[0] || words[T[j]].replace(/^[وفبل]/, '') === e[0] || core(words[T[j]]) === c; for (let i = 1; ok && i < e.length; i++) ok = T[j + i] === L[i]; if (ok) return j; } return -1; };

        const weak = (d) => docs[d].k === 3;
        // روايات الحديث الواحد نتيجة واحدة، وتُعرض أقربها إلى المكتوب
        const fuse = (hits, split) => {
            const by = new Map(); for (const h of hits) { const g = group.get(docs[h.d].id), k = g || h.d; let x = by.get(k); if (!x) by.set(k, x = { g, L: [] }); x.L.push(h); }
            const out = []; for (const x of by.values()) { x.L.sort((a, b) => b.sc - a.sc); let r = x.L[0]; const t = x.L.find(h => !weak(h.d) && h.sc > r.sc - 60); if (weak(r.d) && t) r = t; if (split && weak(r.d)) { const y = x.L.find(h => !weak(h.d)); if (y) r = { ...y, sc: r.sc, st: y.st }; } const s = x.L.find(h => docs[h.d].k === 1 && BK[docs[h.d].b].sahih && h.sc > r.sc - 45 && h.lv >= r.lv); if (s && !BK[docs[r.d].b].sahih) r = { ...s, sc: Math.max(s.sc, r.sc - 5) }; out.push({ ...r, g: x.g, weak: weak(r.d) && !(x.g && x.g.best < 3) }); } return out;
        };
        const order = (a, b) => b.lv - a.lv || a.weak - b.weak || b.sc - a.sc;
        const show = (h, extra) => { const D = docs[h.d], g = h.g || group.get(D.id), ids = g ? g.ids.filter(x => x !== D.id) : []; return { id: D.id, b: D.b, o: D.o, who: D.who, comp: D.comp, k: D.k, weak: !!h.weak, agreed: !!(g && g.agreed), also: ids, bab: babs[D.bab].t, kit: kits[D.kit].t, text: [...D.T].map(i => words[i]).join(' '), pos: marks(h), from: Math.max(0, h.from || 0), to: h.to || 0, ...extra }; };
        // الكلمات التي تُلوّن: الواقعة في النافذة، وما وافق المكتوب موافقة قوية في غيرها
        const marks = (h) => { if (!h.at) return []; const s = new Set(); for (const L of h.at) for (let z = 0; z < L.length; z += 2) if (L[z] >= h.from && L[z] <= h.to || L[z + 1] >= .84 && !LOW.has(words[docs[h.d].T[L[z]]])) s.add(L[z]); return [...s].sort((a, b) => a - b); };
        const plainHit = (d) => ({ d, sc: 0, lv: 3, from: 0, to: 0, weak: weak(d) && !((group.get(docs[d].id) || {}).best < 3) });

        const named = (P) => {
            const q = nameKey(P.f); if (!q.length || !famous.length) return []; const last = P.open ? q.length - 1 : -1, out = [];
            const eq = (a, b, pre) => a === b || (a.length > 3 && b.length > 3 && Math.abs(a.length - b.length) < 2 && skel(a) === skel(b) && skel(a).length > 2) || (pre && a.length > 1 && b.startsWith(a));
            for (const f of famous) { let b = 0; for (const k of f.k) { if (!k.length) continue; let m = 0; q.forEach((w, i) => { if (k.some(x => eq(w, x, i === last))) m++; }); const r = m / Math.max(q.length, k.length); const v = m === q.length ? r + (P.asked ? .25 : 0) : r - .15; if (v > b) b = v; } if (b >= .62) out.push([b, f]); }
            return out.sort((a, b) => b[0] - a[0]).slice(0, 3);
        };
        const topics = (P) => {
            const own = P.t.filter(w => !LOW.has(w)); if (!own.length) return []; const X = own.map((w, i) => expand(w, P.open && w === P.t[P.t.length - 1], false)), R = [];
            for (let b = 0; b < babs.length; b++) { const B = babs[b]; if (!B.w.length) continue; let s = 0, all = 1; for (const x of X) { let y = 0; for (const v of B.w) { const z = x.M.get(v); if (z > y) y = z; } if (y < .62) { all = 0; break; } s += y; } if (all) R.push([s / X.length - Math.max(0, B.w.length - own.length) * .035 + (B.b === 'b' ? .03 : B.b === 'm' ? .02 : 0), b]); }
            return R.sort((a, b) => b[0] - a[0]).filter(r => r[0] > .45).slice(0, 12).map(([, b]) => ({ bab: b, b: babs[b].b, t: babs[b].t, kit: kits[babs[b].kit].t, n: babs[b].to - babs[b].from, id: docs[babs[b].from].id }));
        };

        const search = (raw, o = {}) => {
            const P = parse(raw), lim = o.limit || 20, R = { q: raw, hits: [], n: 0, near: false, topics: [], who: P.who ? P.who.p : -1 }; if (!docs.length) return R;
            const done = new Set(), lead = [];
            const pin = (id, why) => { const x = resolve(id); if (!x) return; const d = byId.get(x); if (!pass(docs[d], o)) return; const k = group.get(x) || x; if (done.has(k)) return; done.add(k); lead.push(show(plainHit(d), why)); };
            if (P.num) { const L = P.num.k === '*' ? META.books.map(b => b.k) : [P.num.k]; for (const k of L) { const id = k + P.num.n; if (P.num.v > 1) pin(id + '.' + P.num.v, { num: 1 }); pin(id, { num: 1 }); for (let v = 2; v < 12 && P.num.k !== '*'; v++) pin(id + '.' + v, { num: 1 }); } if (lead.length) return { ...R, hits: lead, n: lead.length, num: 1 }; }
            if (!P.t.length) return R;
            const nm = P.exact.length ? [] : named(P); for (const [r, f] of nm) if (r >= .8 || (r >= .66 && P.t.length > 1)) pin(f.id, { name: f.n[0] });
            let hits = fuse(run(P, o, false), o.split).sort(order); if (P.exact.length && !hits.length) { P.exact = []; R.loose = true; hits = fuse(run(P, o, false), o.split).sort(order); }
            // نقصت كلمة أو لم يُوجد شيء قوي: يُعاد البحث مع احتمال الخطأ الإملائي
            if (!P.exact.length && (!hits.length || hits[0].lv < 3 || hits[0].cov < .8)) { const more = fuse(run(P, o, true), o.split).sort(order); if (more.length && (!hits.length || more[0].sc > hits[0].sc + 40)) hits = more; }
            if (o.sort !== 'all') { const top = hits[0] ? hits[0].cov : 0; R.near = !lead.length && (R.loose || top < .5 || (hits[0] && hits[0].miss && P.t.length < 7)); hits = R.near ? hits.slice(0, 5) : hits.filter(h => h.cov > top * .55 && h.cov > .3); }
            if (o.split) { const bad = hits.filter(h => h.weak); if (bad.length) { hits = hits.filter(h => !h.weak); R.nBad = bad.length; R.bad = bad.slice(0, o.bad || 6).map(h => show(h, { lv: h.lv, cov: h.cov, sc: h.sc, st: h.st })); } }
            // المثبت باسمه تُلوّن فيه كلمات البحث أيضًا
            for (const x of lead) { const d = byId.get(x.id), h = hits.find(y => y.d === d); if (h) { x.pos = marks(h); x.from = Math.max(0, h.from || 0); } else { const c = new Set(P.t.filter(w => !LOW.has(w)).map(core)); x.pos = []; docs[d].T.forEach((w, i) => { if (c.has(core(words[w]))) x.pos.push(i); }); x.from = x.pos[0] || 0; } }
            hits = hits.filter(h => !done.has(h.g || docs[h.d].id)); R.n = hits.length + lead.length; R.topics = P.exact.length ? [] : topics(P);
            R.hits = [...lead, ...hits.slice(o.from || 0, (o.from || 0) + lim - ((o.from || 0) ? 0 : lead.length)).map(h => show(h, { lv: h.lv, cov: h.cov, sc: h.sc, st: h.st }))]; if (o.from) R.hits = R.hits.slice(lead.length);
            return R;
        };

        /* ---------- التصفح ---------- */
        const resolve = (id) => { if (byId.has(id)) return id; const b = BK[id[0]], a = b && b.alias && b.alias[id.slice(1)]; if (a) return resolve(id[0] + a); const m = id.match(/^(.\d+)\.\d+$/); return m ? resolve(m[1]) : ''; };
        const tree = (k) => kits.map((x, i) => ({ i, ...x })).filter(x => x.b === k).map(x => ({ i: x.i, t: x.t, n: x.to - x.from, id: docs[x.from].id, last: docs[x.to - 1].id, babs: babs.filter(y => y.kit === x.i).map(y => ({ t: y.t, n: y.to - y.from, id: docs[y.from].id })) }));
        const list = (o) => { const L = []; if (o.ids) o.ids.forEach(x => { const r = resolve(x); if (r) L.push(byId.get(r)); }); else if (o.bab) { const r = resolve(o.bab); if (r) { const B = babs[docs[byId.get(r)].bab]; for (let d = B.from; d < B.to; d++) L.push(d); } } else { const seen = new Set(); docs.forEach((D, d) => { if (!pass(D, { ...o, who: o.who ?? -1 })) return; const g = group.get(D.id); if (g && !o.each) { if (seen.has(g)) return; seen.add(g); } L.push(d); }); } const from = o.from || 0; return { n: L.length, hits: L.slice(from, from + (o.limit || 20)).map(d => show(plainHit(d))) }; };
        const around = (id) => { const r = resolve(id); if (!r) return null; const d = byId.get(r), D = docs[d], B = babs[D.bab]; return { prev: docs[d - 1] && docs[d - 1].b === D.b ? docs[d - 1].id : '', next: docs[d + 1] && docs[d + 1].b === D.b ? docs[d + 1].id : '', bab: B.t, kit: kits[D.kit].t, n: B.to - B.from, first: docs[B.from].id }; };
        const folk = () => { const c = new Int32Array(people.length), seen = new Set(); docs.forEach(D => { const g = group.get(D.id); new Set([...D.who, D.comp]).forEach(p => { if (!(p >= 0)) return; const k = p + '|' + (g ? g.ids[0] : D.id); if (!seen.has(k)) { seen.add(k); c[p]++; } }); }); return people.map((p, i) => ({ i, ar: p.ar, t: p.t, n: c[i] })).filter(p => p.n).sort((a, b) => b.n - a.n); };
        const stats = () => ({ docs: docs.length, words: words.length, books: Object.keys(BK).filter(k => BK[k].ready) });
        return { books: setBooks, add, groups: setGroups, names: setNames, search, resolve, tree, list, around, folk, stats, parse, doc: (id) => { const d = byId.get(resolve(id)); return d === undefined ? null : docs[d]; }, groupOf: (id) => (group.get(resolve(id)) || {}).ids || [resolve(id)], words: () => words };
    };

    /* ------------------------------ ما لا يصح ------------------------------ */
    // بطاقات hadith-weak.json كتابٌ في محرك مستقل، حرفه x. ولكل بطاقة لفظها المشهور، وألفاظه الأخرى، وكلمات يكتبها الناس
    const weak = (E, D, M) => {
        const bad = M.books.filter(b => b.weak); E.books({ books: [{ k: 'x', ar: 'المشهور الذي لا يصح', full: 'أحاديث مشهورة لا تصح', a: [] }, ...bad], people: M.people });
        const by = D.topics.map(() => []); D.cards.forEach(c => by[c.tp].push(c)); const out = [], g = [];
        D.topics.forEach((t, i) => { if (!by[i].length) return; out.push('=' + t); for (const c of by[i]) { const n = c.i.slice(1), T = [c.t, ...(c.a || [])].map((x, z) => [z ? '.' + (z + 1) : '', x]); if (c.k) T.push(['.9', c.k]); T.forEach(([z, x]) => out.push(`${n}${z}\t\t${c.p ? 0 : 3}\t${index(x)}`)); if (T.length > 1) g.push(T.map(([z]) => c.i + z).join(' ')); } });
        E.add('x', out.join('\n')); return g.join('\n');
    };
    // أيعرض حكم ما لا يصح قبل الصحيح؟ نعم إن كان المكتوب أقرب إليه بوضوح
    const first = (good, bad) => {
        const a = good && good.hits[0], b = bad && bad.hits[0]; if (!b || bad.num || !(b.cov > (b.b === 'x' ? .58 : b.b === 'z' ? .95 : .62)) || b.lv < 2) return false; if (!a || good.num) return !a;
        // «نصف كلماته أو أكثر»: من كتب المشهور بلفظه، لا كلمة وردت فيه. وكلمات البحث المخفية (.9) لا تسبق صحيحًا وافق المكتوب
        const q = index(good.q).split(' ').filter(Boolean).length, whole = b.b === 'x' && !/\.9$/.test(b.id) && b.cov > .95 && q / b.text.split(' ').length >= (a.name ? .95 : .7);
        if (a.name || a.lv === 3 && a.cov > .84) return whole && b.k === 3 && (a.name || b.st >= (a.st || 0)); // رقم في «الضعيفة» لا يسبق الصحيح إلا إن كُتب أكثره بلفظه
        return b.st > (a.st || 0) + (b.b === 'z' ? 110 : 70) && (b.b !== 'z' || q > 3);
    };

    // ملف روابط الضعيفة (hadith-groups-weak.txt): «x12 z345» يُضم إلى مجموعات البطاقات، و«> z345 d12» رابط يُعرض ولا يجمع
    const join = (g, text) => { const at = new Map(); for (const l of (g + '\n' + text).split('\n')) { if (!l || l[0] === '>') continue; const w = l.split(' '), k = w.find(x => at.has(x)); if (k) { const L = at.get(k); w.forEach(x => { if (!L.includes(x)) L.push(x); at.set(x, L); }); } else w.forEach(x => at.set(x, w)); } return [...new Set(at.values())].map(w => w.join(' ')).join('\n'); };
    const links = (text) => { const m = new Map(), put = (a, b) => { const l = m.get(a); if (l) l.push(b); else m.set(a, [b]); }; text.split('\n').forEach(l => { if (l[0] !== '>') return; const [, z, ...L] = l.split(' '); L.forEach(x => { put(z, x); put(x, z); }); }); return m; };
    // نتائج ما لا يصح كما تُعرض: البطاقة التي فيها أقوال العلماء قبل رقم الضعيفة، ولا يتكرر حديث ذُكر في بطاقة أو رُبط بنتيجة أخرى. وما كان أصله في الصحيحين لا يُعرض في الخانة الحمراء، بل في صفحته
    const tidy = (L, six, link) => { const X = L.map(h => { const x = h.id[0] === 'x' ? '' : h.also.find(y => y[0] === 'x'); return x ? { ...h, id: x.replace(/\..*/, ''), b: 'x', pos: [], via: h.id } : h; }).filter((h, i, A) => A.findIndex(y => y.id.replace(/^(x\d+)\..*/, '$1') === h.id.replace(/^(x\d+)\..*/, '$1')) === i), cover = new Set(X.filter(h => h.b === 'x').flatMap(h => six(h.id.replace(/\..*/, '')) || [])), ids = new Set(X.filter(h => h.b !== 'x').flatMap(h => [h.id, ...h.also])); return X.filter(h => h.b === 'x' || !(h.b === 'z' && (link.get(h.id) || []).some(y => /^[bm]/.test(y))) && !([h.id, ...h.also].some(y => cover.has(y)) || (link.get(h.id) || []).some(y => cover.has(y) || h.b === 'z' && ids.has(y)))); };
    // حديث في «الضعيفة» لفظه أو قريب منه صحيح في كتاب آخر: لا يُقدَّم على الصحيح
    const sound = (h, link, k) => (link.get(h.id) || []).some(y => k(y) === 1 || k(y) === 2);
    // «الضعيفة 12»: رقم في كتاب من كتب ما لا يصح، فلا يُبحث في الصحيح
    const byNumber = (q, w) => !!(w && w.num && /(^| )(السلسله )?الضعيفه /.test(index(q) + ' '));
    const API = { weak, byNumber, first, join, links, tidy, sound, spread, root3, fold, index, title, core, stem, skel, create };
    if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.HADITH = API;

    /* ------------------------------ عاملًا في الخلفية ------------------------------ */
    if (typeof WorkerGlobalScope !== 'undefined' && root instanceof WorkerGlobalScope) {
        const main = create(), side = create(); root.onmessage = async (e) => {
            const { n, f, a = [], w } = e.data, E = w ? side : main; try { let r; if (f === 'load') { const x = await fetch(a[1]); if (!x.ok) throw new Error(a[1]); const t = await x.text(); a[0] === '*' ? E.groups(t) : E.add(a[0], t); r = E.stats(); } else r = f === 'weak' ? weak(side, ...a) : E[f](...a); root.postMessage({ n, r: r === undefined ? null : r }); } catch (x) { root.postMessage({ n, x: String(x && x.message || x) }); }
        };
    }
})(typeof self !== 'undefined' ? self : globalThis);
