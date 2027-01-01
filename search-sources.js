/* =====================================================================
   مصادر البحث الشامل  ·  hejaili.com
   ---------------------------------------------------------------------
   يقرأ هذا الملفَ كلٌّ من:
     • tools/search-index.js   لإنشاء الفهرس
     • search.html             للبحث داخل النصوص
   فالقسم يُعرَّف هنا مرة واحدة، ويعمل في المرحلتين.

   لإضافة قسم جديد: أضف كائنًا في SOURCES أدناه، ثم شغّل:  node tools/search-index.js
   ومثال كامل لقسم في ملف بيانات:

     { key: 'poets', ar: 'الشعراء', en: 'Poets', group: 'history', page: 'poets.html', kind: 'شاعر',
       files: ['poets-data.js'],
       cards: (w) => w.POETS.poets.map(p => ({ id: p.id, ar: p.ar, en: p.en, sum: p.sum, body: p })) },

   حقول القسم:
     key          معرّف القسم، ولا يتكرر
     ar, en       اسمه كما يظهر في النتائج
     group        موضعه: history أو literature أو religions أو islamic أو other. للترتيب وحده
     page         صفحته. ورابط البطاقة page#id
     kind         نوع البطاقة: «معركة»، «مدينة»
     files        ملفات بياناته
     html         أو صفحة بياناتها داخلها، ومعها read(نص الصفحة) تعيد البيانات
     cards(w)     بطاقاته. وw هو window أو ما أعاده read
     late         true: عناوينه في search-late.js، فتظهر بعد أول نتيجة بلحظة. للأقسام الكبيرة (اختياري)
     deep         ملفات لا تُحمّل إلا للبحث داخل النصوص، إن اختلفت عن files (اختياري)

   حقول البطاقة، وكلها اختيارية إلا id وar:
     id           ما بعد # في الرابط. أو u رابط كامل: 'peoples.html?author=jahiz'
     ref          مفتاحها عند غيرها: 'city:cairo'. وبه تُبنى البطاقة الجامعة
     ar, en, aka  الاسم بالعربية والإنجليزية، و[ أسماء أخرى ]
     sum          وصف قصير
     kind         إن خالف نوع القسم
     refs         [ 'emp:ottoman', 'land:Egypt' ]  ما ترتبط به. وروابط [[emp:ottoman|...]] داخل النص تُقرأ تلقائيًا
     names        [ [اسم, سطر عنه] ]  أعلام ومعالم داخل البطاقة تظهر في البحث الفوري
     years        [ [التاريخ, الحدث, النوع] ]  للبحث بالسنة. والتاريخ رقم أو نص مثل "1258م" أو ["1258م","656هـ"] أو [من, إلى]
                  والنوع: e حدث · b ولادة · d وفاة · r مدة حكم · p مدة دولة
     body         النص كله، يُبحث فيه داخل النصوص. أي بنية كانت

   لا يُكتب هنا شيء من البيانات الشخصية. قطوف والرحلات تقرؤها search.html من الجهاز وحدها.
   ===================================================================== */

(function (root) {
    'use strict';

    /* ------------------------------ النص ------------------------------ */

    // توحيد النص: بلا تشكيل ولا همزات ولا علامات، والتاء المربوطة هاء، والألف المقصورة ياء. والسطر الجديد يبقى فاصلًا
    const fold = (s) => String(s ?? '').normalize('NFKD')
        .replace(/[\u0300-\u036f\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u08d3-\u08ff\u0640\u061c\u200b-\u200f\u2060\ufeffء\u02b0-\u02ff']/g, '')
        .toLowerCase().replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632).replace(/[۰-۹]/g, d => d.charCodeAt(0) - 1776)
        .replace(/[ٱأإآ]/g, 'ا').replace(/ؤ/g, 'و').replace(/[ىیئ]/g, 'ي').replace(/ة/g, 'ه').replace(/ک/g, 'ك').replace(/ı/g, 'i').replace(/ø/g, 'o').replace(/ł/g, 'l').replace(/đ/g, 'd').replace(/ß/g, 'ss').replace(/æ/g, 'ae')
        .replace(/[^\p{L}\p{N}\n]+/gu, ' ').replace(/^ | $/gm, '');
    // توحيد قائمة دفعة واحدة، وهو أسرع كثيرًا من توحيدها واحدًا واحدًا
    const foldAll = (list) => list.length ? fold(list.map(s => String(s ?? '').replace(/\n/g, ' ')).join('\n')).split('\n') : [];

    // الكلمة بلا «ال». ولا تُنزع من لفظ الجلالة ولا مما يبقى منه حرف واحد
    const bare = (w) => /^ال.{2,}/.test(w) && !/^الل?ه(م)?$/.test(w) ? w.slice(2) : w;
    // أصل قريب للكلمة: العثمانيون والعثمانيين والعثمانية كلها «عثماني»
    const stem = (w) => {
        const b = bare(w);
        if (!/[ا-ي]/.test(b)) return b;
        if (b.length > 5 && /ي(ون|ين|ات|ه)$/.test(b)) return b.replace(/(ون|ين|ات|ه)$/, '');
        if (b.length > 5 && /(ون|ين|ات)$/.test(b)) return b.slice(0, -2);
        if (b.length > 4 && /ه$/.test(b)) return b.slice(0, -1);
        return b;
    };
    // ما يسبق الاسم ولا يميزه
    const COMMON = new Set(fold('دولة الدولة إمبراطورية الإمبراطورية خلافة الخلافة سلطنة السلطنة مملكة المملكة إمارة الإمارة معركة غزوة فتح حصار موقعة مدينة أهل بلاد بنو بني ثورة الثورة رحلة حضارة الحضارة جمهورية الجمهورية القديمة القديم المذهب مذهب البابا سورة نهر بحيرة جبال جبل مضيق قناة صحراء ولاية battle of the siege empire caliphate dynasty kingdom sultanate revolution lake river mount strait').split(' '));
    const core = (name) => {
        const all = fold(String(name ?? '').replace(/[(（][^)）]*[)）]/g, ' ')).split(/\s+/).filter(Boolean), own = all.filter(w => !COMMON.has(w));
        return (own.length ? own : all).map(stem).join(' ');
    };

    // علامات النص في الملفات: **إبراز** و[[نوع:معرّف|نص]] و{{كلمة}}
    const plain = (s) => String(s ?? '').replace(/\[\[[^\]|]*\|([^\]]*)\]\]/g, '$1').replace(/\[\[([^\]]*)\]\]/g, '$1').replace(/\{\{age:-?\d+\}\}/g, '…').replace(/\*\*|\{\{|\}\}/g, '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    const LINK = /\[\[([a-z]+):([^\]|]+)/g;

    // نصوص البطاقة قطعة قطعة، من أي بنية. وما ليس كلامًا (رموز وألوان ورسوم وروابط) يُترك
    const SKIP = new Set(['id', 'svg', 'url', 'icon', 'color', 'g', 'ext', 'ring', 'via', 'path', 'glyph', 'sky', 'country', 'continent', 'iso']);
    const speech = (s) => { const t = plain(s); return /[\u0621-\u064a]/.test(t) || (/[A-Za-z\u00c0-\u024f]{2}/.test(t) && !/^[a-z0-9 _:#,.%()/-]+$/.test(t) && !/^https?:/.test(t) && !(t.length > 24 && !/ /.test(t))) ? t : ''; };
    const flat = (v) => v === null || typeof v !== 'object' || (Array.isArray(v) && v.every(x => x === null || typeof x !== 'object'));
    const JOIN = ' · ';
    const texts = (node, out = [], depth = 0) => {
        if (typeof node === 'string') { const t = speech(node); if (t) out.push(t); return out; }
        if (node === null || typeof node !== 'object') return out;
        if (Array.isArray(node)) {
            const strings = node.filter(x => typeof x === 'string');
            // [السنة, الحدث] قطعة واحدة. أما قائمة الجمل فكل جملة قطعة
            if (node.every(x => typeof x === 'string' || typeof x === 'number' || x === null) && !(strings.length > 1 && strings.length === node.length && strings.every(s => /[.؟!»)]$/.test(s)))) {
                const t = node.map(x => typeof x === 'number' ? (strings.length && Number.isInteger(x) ? (x < 0 ? -x + ' ق.م' : String(x)) : '') : speech(x)).filter(Boolean).join(JOIN);
                if (strings.length && t) out.push(t);
            } else node.forEach(x => texts(x, out, depth + 1));
            return out;
        }
        const own = Object.entries(node).filter(([k]) => !SKIP.has(k));
        if (depth > 0 && own.every(([, v]) => flat(v))) {
            const parts = own.flatMap(([, v]) => [].concat(v)).filter(v => typeof v === 'string').map(speech).filter(Boolean);
            if (parts.join('').length < 900) { if (parts.length) out.push(parts.join(JOIN)); return out; }
        }
        own.forEach(([, v]) => texts(v, out, depth + 1));
        return out;
    };

    /* ------------------------------ التاريخ ------------------------------ */

    // السنوات في نص تاريخ: "1088 – 1099م" و"ذو الحجة 480هـ" و"539 ق.م". والسالب قبل الميلاد
    const yearsIn = (s) => {
        const g = [], h = [], t = String(s ?? '').replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632).replace(/(\d),(\d{3})/g, '$1$2').replace(/القرن\S*\s+(\d+\s*(هـ|م|ق\.م)?(\s*\(\d+\s*(هـ|م)\))?)/g, '');
        const re = /(\d{1,4})(?:\s*(?:–|-|\/|إلى|أو|و)\s*(\d{1,4}))?\s*(ق\.?\s?م|هـ|م(?![\u0621-\u064a]))?/g;
        for (const m of t.matchAll(re)) {
            const pair = [m[1], m[2]].filter(Boolean).map(Number), unit = m[3] || '';
            if (/^هـ/.test(unit)) h.push(...pair);
            else if (/^ق/.test(unit)) g.push(...pair.map(n => -n));
            else if (unit === 'م') g.push(...pair);
            else g.push(...pair.filter(n => n >= 1000 && n < 2100));
        }
        return { g, h };
    };

    const slug = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    const land = (name) => /^[A-Za-z]/.test(name || '') ? ['land:' + slug(name)] : [];
    const lands = (list) => [].concat(list || []).flatMap(land);
    const as = (type, list) => [].concat(list || []).filter(Boolean).map(id => type + ':' + id);
    const strip = (s) => plain(s).replace(/\s*[(（][^)）]*[)）]\s*/g, ' ').trim();
    // جزء من صفحة بين علامتين، يُقرأ كما هو مكتوب فيها
    const literal = (html, from, to) => { const a = html.indexOf(from); if (a < 0) throw new Error('لم أجد ' + from); const s = html.slice(a + from.length); return new Function('return ' + s.slice(0, s.indexOf(to) + to.trimEnd().replace(/;$/, '').length))(); };
    const untag = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

    /* ------------------------------ الأقسام ------------------------------ */

    const SOURCES = [
        { key: 'cities', ar: 'المدن التاريخية', en: 'Cities', group: 'history', page: 'cities.html', kind: 'مدينة', files: ['cities-data.js'],
            cards: (w) => w.CITIES.cities.map(c => ({
                id: c.id, ref: 'city:' + c.id, ar: c.ar, en: c.en, aka: c.names.map(n => n[0]), sum: c.sum,
                refs: [...land(c.country), ...as('emp', c.states.map(s => s[0])), ...[...c.events, ...c.people].map(x => x[2]).filter(Boolean).map(x => x.replace('battle:', 'btl:'))],
                names: [...c.people.map(p => [p[0], p[1]]), ...c.sites.map(s => [s[0], s[2]])],
                years: [...(c.fy ? [[c.fy, 'تأسيس ' + strip(c.ar)]] : []), ...c.events.map(e => [e[0], e[1]])], body: { ...c, fy: 0 }
            })) },

        { key: 'empires', ar: 'الدول والإمبراطوريات', en: 'Empires', group: 'history', page: 'empires.html', kind: 'دولة', files: ['empires-data.js'],
            cards: (w) => w.EMPIRES.empires.map(e => ({
                id: e.id, ref: 'emp:' + e.id, ar: e.ar, en: e.en, sum: e.sum,
                refs: [...as('emp', [...e.prev || [], ...e.next || []].filter(x => w.EMPIRES.byId[x])), ...as('ppl', e.people), ...lands((e.colony || []).concat((e.sites || []).map(s => s[2])))],
                names: [...(e.founder ? [[e.founder, 'المؤسس']] : []), ...e.rulers.map(r => [r[0], r[3]]), ...(e.sites || []).map(s => [s[0], s[1]])],
                years: [[[e.from, e.to, ...(e.h || [])], e.ar, 'p'], ...e.rulers.map(r => [[r[1], r[2]], r[0], 'r']), ...e.events.map(v => [v[0], v[1]])],
                body: [{ ...e, rulers: null }, e.rulers.map(r => [r[0], `${r[1]} – ${r[2]}`, r[3]]), w.EMPIRES.relations.filter(r => r[0] === e.id && r[3]).map(r => [w.EMPIRES.byId[r[1]].ar, r[3]])]
            })) },

        { key: 'battles', ar: 'المعارك الفاصلة', en: 'Battles', group: 'history', page: 'battles.html', kind: 'معركة', files: ['battles-data.js'],
            cards: (w) => w.BATTLES.battles.map(b => ({
                id: b.id, ref: 'btl:' + b.id, ar: b.ar, en: b.en, aka: b.aka, sum: b.sum,
                refs: [...lands(b.lands), ...as('emp', b.sides.flatMap(s => (s.states || []).map(x => x[0]))), ...as('rev', (b.rev || []).map(x => x[0]))],
                names: b.sides.flatMap(s => (s.lead || []).map(l => [l[0], l[1]])), years: [[b.date || b.y, b.ar, 'b!']].map(x => [x[0], x[1]]), body: { ...b, y: 0 }
            })) },

        { key: 'crusades', ar: 'الحروب الصليبية', en: 'Crusades', group: 'history', page: 'crusades.html', kind: 'حملة صليبية', files: ['crusades-data.js', 'crusades-battles.js', 'crusades-more.js'],
            cards: (w) => { const C = w.CRUSADES, B = w.CRUSADES_BATTLES, X = w.CRUSADES_MORE, tab = (id, ar, sum, body) => ({ id, ar, kind: 'باب', sum, body }); return [
                ...B.battles.map(b => ({
                    id: b.id, ar: b.ar, en: b.en, aka: b.aka, sum: b.sum, kind: /^(معركة|غزوة)/.test(b.ar) ? 'معركة' : 'حصار', refs: [...lands(b.lands), ...as('emp', b.sides.flatMap(s => (s.states || []).map(x => x[0])))],
                    names: b.sides.flatMap(s => (s.lead || []).map(l => [l[0], l[1]])), years: [[b.date, b.ar]], body: { ...b, y: 0, y0: 0, map: 0, side: 0 }
                })),
                ...C.campaigns.map(c => ({ id: c.id, ar: c.ar, en: c.en, aka: c.aka, sum: `${c.when.join(' · ')}. ${plain(c.result)}`, names: c.lead.map(l => [l[0], plain(l[1])]), body: { ...c, y: 0, y2: 0, routes: 0 } })),
                ...C.states.map(s => ({ id: s.id, ar: s.ar, en: s.en, kind: 'إمارة صليبية', sum: `${s.span}. ${plain(s.sum)}`, names: s.rulers.map(r => [r[0], `${r[1]}، ${strip(s.ar)}`]), years: [[[s.from, s.to], s.ar, 'p']], body: { ...s, from: 0, to: 0, at: 0, year: 0 } })),
                ...C.story.parts.map(p => ({ id: 'story/' + p.id, ar: `قصة الحروب الصليبية: ${p.ar}`, kind: 'باب', sum: `${p.span} · ${p.h}`, body: p.text })),
                tab('why', 'لماذا جاء الصليبيون؟', 'دوافع الفرنج، وحال المسلمين قبل الحملة الأولى', C.why),
                tab('map', 'خارطة الحروب الصليبية', 'شريط سنوات من 1095 إلى 1302م، ومسار كل حملة', C.years.map(y => y[1])),
                tab('campaigns', C.numbering.title, 'ترقيم الحملات الصليبية ومن وضعه', C.numbering.text),
                ...X.leaders.map(l => ({ id: l.id, ar: l.ar, en: l.en, aka: l.aka, kind: l.side === 'm' ? 'قائد مسلم' : 'قائد فرنجي', sum: `${l.who}. ${plain(l.sum)}`, years: [[l.died, `وفاة ${l.ar}`]], body: { ...l, y: 0, cards: 0, links: 0, side: 0 } })),
                ...X.orders.map(o => ({ id: o.id, ar: o.ar, en: o.en, aka: o.aka, kind: 'جماعة مقاتلة', sum: plain(o.sum), body: { ...o, links: 0, side: 0 } })),
                ...X.jerusalem.map(j => ({ id: 'jerusalem/' + j.id, ar: `القدس: ${j.ar}`, kind: 'انتقال القدس', sum: `${j.when.join(' · ')}. ${j.how}`, body: { ...j, from: 0, to: 0 } })),
                ...X.deeds.map(d => ({ id: d.id, ar: d.ar, kind: d.kind === 'kill' ? 'مذبحة' : 'صلح أو عهد', sum: `${d.when.join(' · ')}. ${plain(d.text)}`, years: [[d.when, d.ar]], body: { ...d, y: 0, links: 0 } })),
                ...X.voices.map(v => ({ id: v.id, ar: `بعيون الفريقين: ${v.ar}`, kind: 'نص قديم', sum: [...new Set([...v.m, ...v.f].map(x => x.who))].join('، '), body: v })),
                ...X.exchange.groups.map(g => ({ id: g.id, ar: `ماذا تبادل المسلمون والفرنج؟ ${g.ar}`, kind: 'باب', body: g.items.map(i => i.text) })),
                ...X.elsewhere.map(e => ({ id: e.id, ar: `الحملات الأخرى: ${e.ar}`, kind: 'باب', sum: e.when, body: [e.text, e.points] })),
                ...X.legacy.map(l => ({ id: l.id, ar: `أثر الحروب الصليبية: ${l.ar}`, kind: 'باب', body: l.items })),
                ...X.sayings.map(s => ({ id: s.id, ar: s.ar, kind: s.kind, sum: `${s.who} · ${s.when}`, body: { v: (s.v || []).map(b => b.join('  ')), q: s.q, on: s.on } })),
                ...X.myths.map(m => ({ id: m.id, ar: m.ar, kind: m.v === 'صحيح' ? 'قصة صحيحة' : 'ما لا يصح', sum: plain(m.truth), body: m })),
                ...[X.krak, ...X.remains].map(r => ({ id: r.id, ar: r.ar, en: r.en, kind: 'قلعة أو موقع', sum: plain(r.lead || r.state), body: { ...r, at: 0, links: 0 } })),
                tab('quiz', 'اختبار الحروب الصليبية', 'خمسة عشر سؤالًا قصيرًا', '')
            ]; } },

        { key: 'civilizations', ar: 'الحضارات', en: 'Civilizations', group: 'history', page: 'civilizations.html', kind: 'حضارة', files: ['civilizations-data.js'],
            cards: (w) => { const C = w.CIVILIZATIONS; return [
                ...C.civs.map(c => ({
                    id: c.id, ref: 'civ:' + c.id, ar: c.ar, en: c.en, sum: c.sum, refs: [...as('emp', c.empires), ...as('city', c.sites.map(s => s[5]))],
                    names: [...c.sites.map(s => [s[0], s[4]]), ...(c.museums || []).map(m => [m[0], m[1]])],
                    years: [[[c.from, c.to || C.NOW], c.ar, 'p'], ...c.phases.map(p => [[p[0], p[1]], `${strip(c.ar)}: ${p[2]}`, 'q'])], body: { ...c, lands: 0, lent: 0, from: 0, to: 0 }
                })),
                ...C.scripts.map(s => ({ u: 'civilizations.html#scripts', ar: s.ar, kind: 'كتابة قديمة', sum: s.when, refs: as('civ', s.civ), body: s, find: s.ar })),
                ...C.firsts.map(f => ({ u: 'civilizations.html#firsts', ar: f.t, kind: 'من سبق؟', sum: `${f.where}، ${f.when}`, refs: as('civ', f.civ), body: { ...f, y: 0 }, find: f.t }))
            ]; } },

        { key: 'peoples', ar: 'مناقب الشعوب ومثالبها', en: 'Peoples', group: 'history', page: 'peoples.html', kind: 'شعب', files: ['peoples-data.js'],
            cards: (w) => { const P = w.PEOPLES, A = P.authors, list = Array.isArray(A) ? A : Object.entries(A).map(([key, a]) => ({ key, ...a })), who = Object.fromEntries(list.map(a => [a.key, a.ar])); return [
                ...P.peoples.map(p => {
                    const say = (x) => ({ who: who[x.a] || '', lead: x.lead, q: x.q, s: x.s, orig: x.orig, ctx: x.ctx, book: x.src && x.src.book });
                    return {
                        id: p.id, ref: 'ppl:' + p.id, ar: p.ar, en: p.en, aka: p.old, sum: p.note, refs: lands(p.countries),
                        body: [p.note, p.old, ...['virtues', 'vices', 'notes'].map(k => (p[k] || []).map(say)), ...['saidOf', 'saidBy'].map(k => (p[k] || []).map(x => ({ p: x.p, orig: x.orig, mean: x.mean, story: x.story, from: x.from }))),
                            (p.poems || []).map(x => ({ v: (x.lines || []).map(l => l.join('  ')).join('  '), who: who[x.a] || '', on: x.on, tr: x.tr }))]
                    };
                }),
                ...list.filter(a => !a.hide && P.peoples.some(p => JSON.stringify(p).includes(`"a":"${a.key}"`))).map(a => ({ u: 'peoples.html?author=' + a.key, ref: 'aut:' + a.key, ar: a.ar, kind: 'قائل', sum: [a.who, a.date].filter(Boolean).join('، ') }))
            ]; } },

        { key: 'lineages', ar: 'الأنساب', en: 'Lineages', group: 'history', page: 'lineages.html', kind: 'قبيلة', files: ['lineages-data.js', 'lineages-ancient.js', 'lineages-tribes-mudar.js', 'lineages-tribes-rabia.js', 'lineages-tribes-qahtan.js', 'lineages-tribes-qudaa.js', 'lineages-companions.js', 'lineages-harb.js', 'lineages-harb-branches.js', 'lineages-harb-history.js', 'lineages-harb-life.js', 'lineages-juhaynah.js', 'lineages-juhaynah-branches.js', 'lineages-juhaynah-history.js', 'lineages-juhaynah-men.js', 'lineages-juhaynah-africa.js', 'lineages-juhaynah-life.js', 'lineages-today.js', 'lineages-today-tree.js', 'lineages-today-north.js', 'lineages-today-hijaz.js', 'lineages-arab.js', 'lineages-arab-pages.js', 'lineages-arab-maghreb.js', 'lineages-arab-iraq.js', 'lineages-arab-sham.js', 'lineages-arab-misr.js', 'lineages-arab-sudan.js', 'lineages-arab-yemen.js', 'lineages-arab-gulf.js', 'lineages-world.js', 'lineages-world-pages.js', 'lineages-world-asia.js', 'lineages-world-muslims.js', 'lineages-world-peoples.js', 'lineages-world-ancient.js', 'lineages-world-west.js', 'lineages-families.js', 'lineages-families-qassim.js', 'lineages-families-najd.js', 'lineages-families-hijaz.js', 'lineages-families-madinah.js', 'lineages-families-east-south.js', 'lineages-families-rulers.js', 'lineages-families-world.js'],
            cards: (w) => { const L = w.LINEAGES, cut = ({ line, lineS, node, gr, root, tab, links, ...r }) => r; return [
                ...L.tribes.map(t => ({ id: t.id, ar: t.ar, en: t.en, aka: t.aka || [], sum: plain(t.sum), ...(t.tab === 'families' ? { kind: 'أسرة' } : {}), names: (t.names || []).map(n => [n[0], `${n[1]}، ${t.ar}`]), body: { ...cut(t), men: (L.men.by[t.id] || {}).top, rest: ((L.men.by[t.id] || {}).rest || []).join('، ') } })),
                ...L.pages.map(p => ({ id: `${p.tab}/${p.id}`, ar: p.tab === 'harb' ? (/حرب/.test(p.ar) ? p.ar : `${p.ar} (حرب)`) : p.tab === 'juhaynah-tab' ? (/جهينة/.test(p.ar) ? p.ar : `${p.ar} (جهينة)`) : p.tab === 'today' ? (/القبائل/.test(p.ar) ? p.ar : `${p.ar} (القبائل اليوم)`) : p.tab === 'migrations' ? (/هجر/.test(p.ar) ? p.ar : `${p.ar} (الهجرات)`) : p.tab === 'families' ? (/الأسر|أسر|العقيلات/.test(p.ar) ? p.ar : `${p.ar} (الأسر)`) : /الأنساب|النسب|القبائل|العرب|النساب/.test(p.ar) ? p.ar : `${p.ar} (الأنساب)`, en: p.en, kind: 'باب', sum: plain(p.sum || ''),
                    names: [...(p.body || []).flatMap(b => (b.cards || []).map(c => [c.ar, 'نسّابة'])), ...(p.nodes || []).filter(n => !(n[3] || {}).t).map(n => [n[2], (n[3] && n[3].k) || 'في شجرة الأنساب'])], body: { ...p, days: 0, nodes: (p.nodes || []).map(n => [n[2], (n[3] || {}).s || ''].join(': ')), tribes: 0, places: (p.places || []).map(x => [x[1], x[4], x[5]]) } })),
                ...L.pages.flatMap(p => (p.days || []).map(d => ({ id: `${p.tab}/${p.id}/${d.id}`, ar: d.ar, kind: 'يوم من أيام العرب', sum: `${plain(d.sides)}. ${plain(d.end)}`, body: d })))
            ]; } },

        { key: 'revolutions', ar: 'الثورات الكبرى', en: 'Revolutions', group: 'history', page: 'revolutions.html', kind: 'ثورة', files: ['revolutions-data.js'],
            cards: (w) => w.REVOLUTIONS.revolutions.map(r => ({
                id: r.id, ref: 'rev:' + r.id, ar: r.ar, en: r.en, sum: r.sum, refs: [...as('emp', (r.states || []).map(s => s[0])), ...as('ppl', r.people), ...lands(r.colony), ...as('rev', r.inspired.map(x => x[0]).filter(x => w.REVOLUTIONS.byId[x]))],
                names: r.leaders.map(l => [l[0], l[1]]), years: [[r.from === r.to ? r.begin : [r.from, r.to, ...(r.h || [])], r.ar, r.from === r.to ? 'e' : 'p'], ...r.stages.map(s => [s[0], s[1]])], body: { ...r, from: 0, to: 0 }
            })) },

        { key: 'travelers', ar: 'الرحالة', en: 'Travelers', group: 'history', page: 'travelers.html', kind: 'رحالة', files: ['travelers-data.js'],
            cards: (w) => w.TRAVELERS.travelers.map(t => ({
                id: t.id, ref: 'trv:' + t.id, ar: t.ar, en: t.en, aka: [t.full], sum: t.sum,
                refs: [...as('city', t.stops.map(s => s.city)), ...lands(t.stops.map(s => s.country)), ...as('emp', t.emp), ...as('aut', t.ppl)],
                names: [...(t.book && t.book.n ? [[t.book.n, 'كتاب ' + t.ar]] : [])], years: [[t.born, 'مولد ' + t.ar, 'b'], [t.died, 'وفاة ' + t.ar, 'd'], [[t.y[0], t.y[1]], 'رحلة ' + t.ar, 'p']], body: { ...t, y: 0 }
            })) },

        { key: 'exploration', ar: 'عصور الاكتشافات', en: 'Exploration', group: 'history', page: 'exploration.html', kind: 'رحلة اكتشاف', files: ['travelers-data.js', 'exploration-data.js'],
            cards: (w) => { const X = w.EXPLORATION; return [
                ...X.voyages.map(v => ({
                    id: v.id, ref: 'exp:' + v.id, ar: v.ar, en: v.en, aka: [v.lead], sum: v.sum,
                    refs: [...as('emp', v.emp), ...as('btl', v.btl), ...as('trv', v.trv), ...as('city', v.stops.map(s => s.city)), ...lands((v.col || []).concat(v.stops.map(s => s.country)))],
                    years: [[[v.y[0], v.y[1]], v.ar, 'p']], body: { ...v, y: 0 }
                })),
                ...Object.values(X.eras).filter(e => e.ready).map(e => ({ id: e.id, ref: 'exp:' + e.id, ar: e.ar, en: e.en, kind: 'عصر', sum: e.note, refs: as('emp', e.emp), body: { ...e, y: 0, note: 0 } })),
                ...Object.values(X.topics).filter(e => e.ready).map(e => ({ id: e.id, ref: 'exp:' + e.id, ar: e.ar, en: e.en, kind: 'صفحة جامعة', sum: e.note, refs: as('emp', e.emp), names: (e.sections || []).map(s => [s.h, e.ar]), body: { ...e, note: 0 } }))
            ]; } },

        { key: 'colonization', ar: 'الاستعمار', en: 'Colonization', group: 'history', page: 'colonization.html', kind: 'دولة', files: ['colonization-data.js'],
            cards: (w) => w.COLONIZATION.countries.filter(c => w.COLONIZATION.isComplete(c)).map(c => ({
                id: w.COLONIZATION.slug(c.name), ref: 'land:' + slug(c.name), ar: c.ar, en: c.name, sum: c.never || c.summary,
                refs: lands((c.colonizers || []).map(x => (w.COLONIZATION.powers[x.power] || {}).country)), names: c.places.map(p => [p.name, p.note]), years: [[c.independence, 'استقلال ' + c.ar]].filter(x => !c.never),
                body: { ...c, sources: 0, colonizers: (c.colonizers || []).map(x => [(w.COLONIZATION.powers[x.power] || {}).ar || '', x.period, x.type, x.note || '']), pressures: (c.pressures || []).map(x => [(w.COLONIZATION.powers[x.power] || {}).ar || '', x.period, x.type, x.note || '']) }
            })) },

        // أيام السنة: لها ملف فهرس مختصر وحدها (days)
        { key: 'on-this-day', ar: 'حدث في مثل هذا اليوم', en: 'On This Day', group: 'history', page: 'on-this-day.html', kind: 'حدث', files: ['on-this-day-data.js'], days: (w) => w.ON_THIS_DAY,
            cards: (w) => Object.entries(w.ON_THIS_DAY.days).map(([k, d]) => ({ id: k, ar: SITE.dayName(k), body: [d.events.map(e => [SITE.yearText(e.y) + (e.h ? ` (${e.h}هـ)` : ''), e.title, e.place || '', e.text]), (d.people || []).map(p => [p.t === 'born' ? 'وُلد' : 'توفي', SITE.yearText(p.y), p.text])] })) },

        // المواضيع وأقسامها من in-depth-topics.js وin-depth-index.js كما هما، فلا تُكرر في الفهرس. وبطاقات المعجم والتقويم وغيرها هنا
        { key: 'in-depth', ar: 'ملفات معمّقة', en: 'In Depth', group: 'depth', page: 'in-depth.html', kind: 'موضوع', files: ['in-depth-topics.js', 'in-depth-index.js'],
            units: (w) => w.IN_DEPTH.topics.map(t => ({ files: [t.file], cards: (w) => SITE.topicCards(t, w.IN_DEPTH.loaded[t.id], w.IN_DEPTH.surahs) })),
            own: (w) => w.IN_DEPTH.topics.flatMap(t => [
                { id: t.id, ar: t.ar, en: t.en, sum: t.hook, no: t.no, refs: as('emp', t.emp) },
                ...((w.IN_DEPTH_INDEX[t.id] || {}).heads || []).map(([id, ar]) => ({ id: `${t.id}/${id}`, ar, kind: 'قسم في ' + t.ar }))
            ]) },

        // تاج الرسائل: كل ملف رف وحدة تُحمّل وحدها عند البحث داخل النصوص. والرف الجديد يدخل من taj-shelves.js بلا تعديل هنا
        { key: 'taj', ar: 'تاج الرسائل', en: 'Letters', group: 'literature', page: 'taj.html', kind: 'رسالة', late: true, files: ['taj-data.js', 'taj-shelves.js'],
            units: (w) => [
                ...w.TAJ_SHELVES.flatMap(s => s.files.map(f => ({ files: [f], cards: (w) => w.TAJ_FILES[f].map(l => ({ id: l.id, ar: l.ar, sum: l.why, names: [[l.from.n, l.ar], [l.to.n, l.ar]], years: [[l.y, l.ar]], refs: (l.see || []).filter(x => /^(btl|emp|city|ppl|civ|trv|rev|rel|exp):/.test(x)), body: { ...l, y: 0, lang: 0, pur: 0, na: 0, g: 0, see: 0, picks: 0, x: 0, at: l.at && l.at[0], to_at: 0 } })) }))),
                { files: ['taj-tawqiat.js'], cards: (w) => w.TAJ.TAWQIAT.map(t => ({ id: 'tawqi/' + t.id, ar: `توقيع ${t.w}: ${t.t.length > 48 ? t.t.slice(0, 46).replace(/\s\S*$/, '') + '…' : t.t}`, kind: 'توقيع', sum: t.q, body: t })) },
                { files: ['taj-art.js'], cards: (w) => w.TAJ.ART.map(a => ({ id: 'art/' + a.id, ar: a.ar, kind: 'باب', sum: a.sum, body: a.body })) }
            ] },

        // الكتب: في الفهرس العنوان والمؤلف وسطر واحد. ونص الكتاب يُحمّل ملفه وحده عند البحث داخل النصوص. والرف الجديد يدخل من books-shelves.js بلا تعديل هنا
        { key: 'books', ar: 'الكتب', en: 'Books', group: 'literature', page: 'books.html', kind: 'كتاب', late: true, files: ['books-data.js', 'books-shelves.js'],
            units: (w) => w.BOOKS_SHELVES.flatMap(s => s.files.map(f => ({ files: [f], cards: (w) => w.BOOKS_FILES[f].map(b => ({ id: b.id, ref: 'book:' + b.id, ar: b.ar, en: b.orig && /[a-z]/i.test(b.orig[1]) ? b.orig[1] : '', aka: [b.au.n], sum: `${b.au.n}. ${b.line}`, body: { ...b, y: 0, ca: 0, h: 0, lv: 0, na: 0, f: 0, lang: 0, md: 0, see: 0, pre: 0, next: 0, cr: 0, orig: b.orig ? b.orig[1] : 0 } })) }))) },

        // القصائد والشعراء: القصيدة باسم شاعرها ومطلعها، ونصها يُحمّل ملف رفها وحده. والرف الجديد يدخل من poems-shelves.js بلا تعديل هنا
        { key: 'poems', ar: 'القصائد والشعراء', en: 'Poems', group: 'literature', page: 'poems.html', kind: 'قصيدة', late: true, files: ['poems-data.js', 'poems-shelves.js', 'poems-poets.js'],
            units: (w) => { const who = Object.fromEntries(w.POEMS_POETS.map(p => [p.id, p.ar])), bare = (t) => t.replace(/[\u064b-\u0652\u0670]/g, ''); return [
                ...w.POEMS_SHELVES.flatMap(s => s.files.map(f => ({ files: [f], cards: (w) => w.POEMS_FILES[f].map(p => { const v = [].concat(p.v.find(x => !x.gap)); return { id: p.id, ref: 'poem:' + p.id, ar: p.ar || bare(v[0]), aka: [p.nm, who[p.po]].filter(Boolean), sum: `${who[p.po]}. ${p.why}`, refs: (p.see || []).map(x => x[0]).filter(x => /^(btl|emp|city|ppl|civ|trv|rev|rel|exp):/.test(x)), body: { nm: p.nm, why: p.why, story: p.story, v: p.v.filter(x => !x.gap).map(x => [].concat(x).join(' … ')), sec: p.sec.map(x => x[1]), gl: (p.gl || []).map(x => `${x[1]}: ${x[2]}`), bt: p.bt.map(x => `${x[0]}: ${x[1]}`), pk: p.pk[1], fam: (p.fam || []).map(x => x[1]), gw: p.gw, fx: p.fx, cr: p.cr, var: p.var } }; }) }))),
                { files: [], cards: (w) => w.POEMS_POETS.filter(p => p.id !== 'anon').map(p => ({ id: 'poet/' + p.id, ref: 'poet:' + p.id, ar: p.ar, kind: 'شاعر', sum: p.line, body: { line: p.line, bio: p.bio, rank: p.rank, best: p.best, crit: p.crit } })) },
                { files: ['poems-lines.js'], cards: (w) => [{ id: 'lines', ar: 'الأبيات السائرة', kind: 'باب', sum: 'أبيات صارت أمثالًا: قائلها، وقصيدتها، ومتى تُقال', body: w.POEMS_LINES.map(l => `${l.t.join(' … ')} (${l.n || who[l.po]}) ${l.when} ${l.note || ''}`) }] },
                { files: ['poems-craft.js'], cards: (w) => w.POEMS_CRAFT.map(c => ({ id: 'craft/' + c.id, ar: c.ar, kind: 'باب', sum: c.d, body: c.body.map(b => typeof b === 'string' ? b.replace(/^[#-] /, '') : b.bahr ? `${b.bahr}: ${b.t.join(' … ')} (${b.by}) ${b.d || ''}` : b.table ? b.table.map(r => r.join(': ')) : '') })) }
            ]; } },

        // الحكم والأمثال: المثل بنصه ومعناه، وقصته تُحمّل ملف رفها وحده. والرف الجديد يدخل من proverbs-shelves.js بلا تعديل هنا
        { key: 'proverbs', ar: 'الحكم والأمثال', en: 'Proverbs', group: 'literature', page: 'proverbs.html', kind: 'مثل', late: true, files: ['proverbs-data.js', 'proverbs-shelves.js'],
            units: (w) => { const bare = (t) => t.replace(/[\u064b-\u0652\u0670]/g, ''), cut = (t, n) => t.length > n ? t.slice(0, n - 2).replace(/\s\S*$/, '') + '…' : t; return [
                ...w.PROVERBS_SHELVES.flatMap(s => s.files.map(f => ({ files: [f], cards: (w) => w.PROVERBS_FILES[f].map(p => ({ id: p.id, ref: 'pr:' + p.id, ar: cut(bare(p.ar), 70), en: p.o && /^[a-z]/i.test(p.o) ? cut(p.o, 60) : '', ...(p.by ? { kind: 'حكمة' } : {}), sum: `${p.by || w.PROVERBS.NATIONS[p.na || s.na][0]}. ${p.m}`, body: { ar: bare(p.ar), o: p.o, tr: p.tr, m: p.m, when: p.when, story: p.story, gw: p.gw, ex: p.ex, wd: (p.wd || []).map(x => `${x[0]}: ${x[1]}`), im: p.im, note: p.note, var: p.var, old: p.old } })) }))),
                { files: ['proverbs-same.js'], cards: (w) => w.PROVERBS_SAME.map(x => ({ id: 'same/' + x.id, ar: x.ar, kind: 'معنى واحد', sum: x.d, body: x.d })) },
                { files: ['proverbs-opposites.js'], cards: (w) => w.PROVERBS_OPP.map(x => ({ id: 'opposites/' + x.id, ar: x.t, kind: 'مثلان متناقضان', sum: x.wa, body: [x.wa, x.wb] })) },
                { files: ['proverbs-said.js'], cards: (w) => w.PROVERBS_SAID.map(x => ({ id: 'said/' + x.id, ar: cut(x.q, 70), en: x.o ? cut(x.o, 60) : '', kind: 'من قالها؟', sum: `نُسب إلى: ${x.as}`, body: [x.q, x.as, x.o, ...x.t] })) },
                { files: ['proverbs-situations.js'], cards: (w) => w.PROVERBS_SIT.map(x => ({ id: 'situations/' + x.id, ar: `ماذا أقول حين ${x.q || x.ar}؟`, kind: 'موقف', sum: x.d, body: [x.d, ...x.of.map(y => y[1])] })) }
            ]; } },

        // الخطب والوصايا: الخطبة باسم صاحبها ومناسبتها، ونصها يُحمّل ملف رفها وحده. والملف الجديد يدخل من speeches-shelves.js بلا تعديل هنا
        { key: 'speeches', ar: 'الخطب والوصايا', en: 'Speeches', group: 'literature', page: 'speeches.html', kind: 'خطبة', late: true, files: ['speeches-data.js', 'speeches-shelves.js'],
            units: (w) => { const bare = (t) => String(t || '').replace(/[\u064b-\u0652\u0670]/g, ''), flat = (L) => L.map(b => typeof b === 'string' ? b.replace(/^[#-] /, '') : b.table ? b.table.map(r => r.join(': ')) : b.say ? `${b.say} (${b.by})` : b.step ? `${b.ar}: ${b.d}` : ''), plain = (x) => JSON.parse(JSON.stringify(x).replace(/\[\[[a-z]+:[^\]|]+\|([^\]]*)\]\]/g, '$1').replace(/\*\*/g, '')); return [
                ...w.SPEECHES_SHELVES.flatMap(s => s.files.map(f => ({ files: [f], cards: (w) => w.SPEECHES_FILES[f].map(p => ({ id: p.id, ref: 'sp:' + p.id, ar: bare(p.ar), aka: [p.by], ...(p.k === 'w' ? { kind: 'وصية' } : p.k === 'l' ? { kind: 'كلمة أخيرة' } : {}), sum: `${p.by}. ${p.occ}`, refs: (p.see || []).map(x => x[0]).filter(x => /^(btl|emp|civ|rev|rel|pr|poem|poet|book):/.test(x)), body: { who: p.who, pl: p.pl, t: p.t.map(x => typeof x === 'string' ? bare(x) : ''), pk: bare(p.pk), gl: (p.gl || []).map(x => `${x[0]}: ${x[1]}`), fx: p.fx, why: p.why, gw: p.gw } })) }))),
                { files: ['speeches-true.js'], cards: (w) => w.SPEECHES_TRUE.map(x => ({ id: 'true/' + x.id, ar: x.ar, kind: 'هل قيلت؟', sum: `نُسبت إلى: ${x.as}. ${x.v}`, body: [x.q, x.v, ...flat(plain(x.t))] })) },
                { files: ['speeches-art.js'], cards: (w) => w.SPEECHES_ART.map(x => ({ id: 'art/' + x.id, ar: x.ar, kind: 'فن الخطابة', sum: x.d, body: flat(plain(x.body)) })) }
            ]; } },

        // النوادر والمناظرات: القطعة بعنوانها، ونصها تُحمّل ملف رفها وحده. والرف الجديد يدخل من wit-shelves.js بلا تعديل هنا
        { key: 'wit', ar: 'النوادر والمناظرات', en: 'Wit & Debates', group: 'literature', page: 'wit.html', kind: 'نادرة', late: true, files: ['wit-data.js', 'wit-shelves.js'],
            units: (w) => { const bare = (t) => String(t).replace(/[\u064b-\u0652\u0670]/g, ''), cut = (t, n) => t.length > n ? t.slice(0, n - 2).replace(/\s\S*$/, '') + '…' : t; return [
                ...w.WIT_SHELVES.flatMap(s => s.files.map(f => ({ files: [f], cards: (w) => w.WIT_FILES[f].map(p => ({ id: p.id, ref: 'wit:' + p.id, ar: bare(p.ti), ...(s.k === 'n' ? {} : { kind: s.k === 'r' ? 'جواب مسكت' : 'مناظرة' }), sum: bare(p.m || `${p.a} ${p.b}`), body: [p.who, p.ctx, p.t, p.a, p.b, p.x, p.qn, p.pl, p.at, p.in, (p.dlg || []).map(x => x[1]), p.wit, p.use, p.best, p.cut, p.win, p.rep, p.other, p.aft, p.les, p.rul, p.note, p.o, (p.wd || []).map(x => `${x[0]}: ${x[1]}`)].filter(Boolean) })) }))),
                { files: ['wit-people.js'], cards: (w) => w.WIT_PEOPLE.map(x => ({ id: 'characters/' + x.id, ar: x.ar, en: /^[a-z]/i.test(x.o || '') ? x.o : '', kind: 'من أصحاب النوادر', sum: x.sum, body: [x.real, x.fact, x.first, x.made] })) },
                { files: ['wit-art.js'], cards: (w) => [...w.WIT_ART.parts.map(x => ({ id: 'art/' + x.id, ar: x.ti, kind: 'فن المناظرة', sum: x.d, body: x.body })), ...w.WIT_ART.fallacies.map(x => ({ id: 'art/f-' + x.id, ar: x.ti, en: x.en, kind: 'مغالطة', sum: x.d, body: [x.ex, x.how] }))] },
                { files: ['wit-said.js'], cards: (w) => w.WIT_SAID.map(x => ({ id: 'said/' + x.id, ar: cut(bare(x.q), 70), en: x.o ? cut(x.o, 60) : '', kind: 'من قالها؟', sum: `نُسبت إلى: ${x.as}`, body: [x.q, x.as, x.o, ...x.t].filter(Boolean) })) },
                { files: ['wit-same.js'], cards: (w) => w.WIT_SAME.map(x => ({ id: 'same/' + x.id, ar: x.ar, kind: 'نكتة عند أمم', sum: x.d, body: [x.steps.map(s => s.t), x.how] })) }
            ]; } },

        { key: 'geography', ar: 'الجغرافيا', en: 'Geography', group: 'other', page: 'geography.html', kind: 'معلم', files: ['geography-map.js', 'geography-water.js', 'geography-land.js', 'geography-us.js', 'geography-uk.js', 'geography-minerals.js', 'geography-languages.js', 'geography-names.js'], deep: ['geography-water.js', 'geography-land.js', 'geography-us.js', 'geography-uk.js', 'geography-minerals.js', 'geography-languages.js', 'geography-names.js'],
            // ملف الخارطة كبير وليس فيه نص، فلا يُحمّل للبحث داخل النصوص، وتؤخذ أسماء الدول من الفهرس
            before: (w) => {
                w.GEOGRAPHY = { list: [], add(b) { this.list.push(b); } };
                if (!w.GEO_MAP && w.SEARCH_INDEX) w.GEO_MAP = { zones: [], countries: Object.fromEntries(w.SEARCH_INDEX.geography.filter(x => /^country-/.test(x[0])).map(x => [x[0].slice(8), { ar: x[1], en: x[2] }])) };
            },
            cards: (w) => { const M = w.GEO_MAP, gems = w.GEOGRAPHY.list.find(b => b.key === 'minerals'), talk = w.GEOGRAPHY.list.find(b => b.key === 'languages'), named = w.GEOGRAPHY.list.find(b => b.key === 'names'); return [
                ...w.GEOGRAPHY.list.flatMap(b => b.items.map(i => ({
                    id: i.id, ref: 'geo:' + i.id, ar: i.ar, en: i.en, aka: [].concat(i.aka || [], i.al || [], b.key === 'us' || b.key === 'uk' ? [i.cap, i.big].filter(Array.isArray).flatMap(c => [c[0], c[1]]) : []), kind: i.page ? b.key === 'uk' ? 'موضوع في المملكة المتحدة' : b.key === 'languages' ? 'موضوع في اللغات' : b.key === 'names' ? 'موضوع في الأسماء والحدود' : 'موضوع في المعادن' : i.k === 'ores' ? 'معدن' : (b.layers.find(l => l.id === i.k) || {}).one,
                    sum: i.sum ? i.sum : b.key === 'us' ? [i.cap && `العاصمة ${i.cap[0]}`, i.nick].filter(Boolean).join('. ') : i.fame || i.imp || i.what || i.hook || i.now,
                    refs: M && b.key !== 'us' ? (i.ppl ? ['ppl:' + i.ppl] : []).concat(String(i.c || '').split(' ').map(c => M.countries[c]).filter(c => c && c.t).map(c => 'land:' + c.t)) : [],
                    years: i.adm ? [[+i.adm.slice(0, 4), `انضمام ${i.ar} إلى الولايات المتحدة`]] : b.key === 'uk' || b.key === 'names' ? i.years || [] : i.start ? [[i.start, `${i.ar}: ${i.start}`]] : [],
                    body: i.page ? b.below(i, { fmt: (t) => t, back: '', date: () => '' }).split('</article>')[0].split(/<\/(?:p|li|dd|h2|h3|tr)>/).map(untag).filter(Boolean) : { ...i, c: 0, v: 0, near: 0, reg: 0, ab: 0, k: 0, adm: 0, group: 0, hue: 0, shape: 0, code: 0, codes: 0, set: 0, ppl: 0, sum: 0, spread: 0, wash_: 0, branch: 0, layer: 0, ...(b.key === 'uk' ? { xy: 0, km: 0, gss: 0, in: 0, nat: 0, city: 0, g: 0, years: 0 } : b.key === 'names' ? { draw: 0, al: 0, g: 0, years: 0, why: 0, sure: 0, from: 0, to: 0, span: 0 } : {}) }
                }))),
                ...riches(gems, M),
                // لغات كل دولة
                ...(M && talk ? talk.lands().map(x => ({ id: 'speaks-' + x.iso, ref: M.countries[x.iso].t ? 'land:' + M.countries[x.iso].t : 'geo:speaks-' + x.iso, ar: 'لغات ' + M.countries[x.iso].ar, kind: 'لغات الدولة', sum: x.sum, body: [x.note] })) : []),
                // معنى اسم كل دولة
                ...(M && named ? named.lands().map(x => ({ id: 'named-' + x.iso, ref: M.countries[x.iso].t ? 'land:' + M.countries[x.iso].t : 'geo:named-' + x.iso, ar: 'اسم ' + M.countries[x.iso].ar, kind: 'معنى اسم الدولة', sum: x.sum, aka: x.aka, body: [x.own] })) : []),
                ...(M ? Object.entries(M.countries).map(([iso, c]) => ({ id: 'country-' + iso, ref: c.t ? 'land:' + c.t : 'geo:country-' + iso, ar: c.ar, en: c.en, kind: 'بلد على الخارطة' })) : []),
                ...(M ? M.zones.filter(z => !M.countries[z.id]).map(z => ({ id: 'country-' + z.id, ar: z.ar, kind: 'منطقة متنازع عليها', sum: z.note })) : [])
            ]; } },

        { key: 'religions', ar: 'الأديان والمذاهب', en: 'Religions', group: 'religions', page: 'religions.html', kind: 'مذهب', files: ['religions-data.js'],
            cards: (w) => { const R = w.RELIGIONS, part = { history: 'history', belief: 'beliefs', worship: 'worship' }; return [
                ...R.religions.map(r => ({
                    id: r.id, ref: 'rel:' + r.id, ar: r.ar, en: r.en, kind: 'دين', sum: r.sum, names: [[r.founder, 'المؤسس'], ...((r.worship || {}).feasts || []), ...((r.worship || {}).holy || []), ...((r.belief || {}).books || [])].filter(x => x[0] && x[0].length < 60),
                    years: ((r.history || {}).events || []).map(e => [e[0], e[1]]), body: [r.sum, r.when, r.founder, r.place, r.book, r.god, r.count, r.lands, r.short, r.brief, r.verses]
                })),
                // أبواب الدين الثلاثة، ولكل باب رابطه. وتظهر في البحث داخل النصوص وحده
                ...R.religions.flatMap(r => Object.keys(part).filter(k => r[k]).map(k => ({ id: `${r.id}=${part[k]}`, ar: r.ar, kind: 'دين', quiet: 1, body: r[k] }))),
                ...R.sects.map(s => ({
                    id: s.id, ref: 'rel:' + s.id, ar: s.ar, en: s.en, sum: [s.founder && 'المؤسس: ' + s.founder, s.when].filter(Boolean).join('. '), kind: 'مذهب في ' + R.relById[s.rel].ar, refs: as('rel', s.rel),
                    names: [...(s.founder ? [[s.founder, 'المؤسس']] : []), ...(s.people || []).map(p => [p, s.ar])], years: [[s.when, 'نشأة ' + s.ar]], body: { ...s, from: 0, to: 0, rel: 0, tree: 0, up: 0 }
                }))
            ]; } },

        { key: 'popes', ar: 'معجم الباباوات', en: 'Popes', group: 'religions', page: 'popes.html', kind: 'بابا', files: ['popes-data.js'],
            cards: (w) => { const P = w.POPES; return [
                ...P.popes.map(p => ({
                    id: p.id, ref: 'pope:' + p.id, ar: p.ar, en: p.en, aka: [p.la, p.name], sum: `${p.span}. ${p.sum}`, no: p.n,
                    years: [[[p.from, p.to || P.NOW || new Date().getFullYear()], 'البابا ' + p.ar, 'r'], ...((p.more || {}).ev || []).map(e => [e[0], `${p.ar}: ${e[1]}`])],
                    body: [p.sum, p.top, p.born, p.endNote, { ...(p.more || {}), cru: ((p.more || {}).cru || []).map(c => c[1]) }]
                })),
                { id: 'muslims', ar: 'الباباوات والمسلمون', kind: 'صفحة جامعة', years: P.muslims.map(m => [m.when, m.title]), body: P.muslims.map(m => [m.when, m.title, m.text]) },
                { id: 'crusades', ar: 'الحروب الصليبية', kind: 'صفحة جامعة للباباوات', names: P.crusades.map(c => [c.name, c.target]), years: P.crusades.map(c => [c.when, `${c.name}: ${c.target}`]), body: P.crusades.map(c => ({ when: c.when, name: c.name, target: c.target, by: c.popes.map(p => p[2]).join(' '), result: c.result })) },
                { id: 'mission', ar: 'نشر المسيحية', kind: 'صفحة جامعة للباباوات', body: P.mission.map(m => [m.ar, m.note, m.items.map(i => [i[0], i[2]])]) }
            ]; } },

        { key: 'missions', ar: 'انتشار المسيحية والتنصير', en: 'Missions', group: 'religions', page: 'missions.html', kind: 'دولة', files: ['missions-data.js'],
            cards: (w) => { const M = w.MISSIONS, pct = (n) => n < .1 ? 'أقل من 0.1%' : n + '%', sections = (key, p) => [
                { id: key, ar: p.ar, kind: 'صفحة جامعة', sum: p.intro, body: p.intro },
                ...(p.sections || []).map(s => ({ id: `${key}=${s.id}`, ar: s.ar, kind: 'قسم في ' + p.ar, sum: s.lead, names: (s.people || []).map(x => [x[1], x[2]]), years: (s.people || []).map(x => [x[0], `${x[1]}: ${x[2]}`]), body: { ...s, ar: 0, id: 0 } }))
            ]; return [
                ...M.countries.map(c => ({
                    id: c.id, ref: 'land:' + (c.travel ? slug(c.name) : c.id), ar: c.ar, en: c.name, sum: `المسيحيون ${pct(c.C)}، والمسلمون ${pct(c.M)}`,
                    names: ((c.card || {}).people || []).map(p => [p[1], p[2]]), years: ((c.card || {}).people || []).map(p => [p[0], `${p[1]}: ${p[2]}`]), body: c.card
                })),
                ...Object.entries(M.pages).flatMap(([k, p]) => sections(k, p)),
                ...sections('africa', { ...M.africa, ar: 'أفريقيا: كيف تغيّر دينها؟' })
            ]; } },

        { key: 'health', ar: 'الصحة', en: 'Health', group: 'other', page: 'health.html', kind: 'فاكهة', files: ['health-data.js', 'health-fruits.js', 'health-vegetables.js', 'health-grains.js', 'health-pharmacy.js', 'health-pharmacy-2.js', 'health-pharmacy-3.js', 'health-vitamins.js', 'health-vitamins-2.js', 'health-vitamins-3.js', 'health-vitamins-4.js', 'health-habits.js', 'health-habits-2.js', 'health-sunnah.js', 'health-sunnah-2.js'],
            cards: (w) => { const H = w.HEALTH, cut = ({ n, alt, c, tab, gr, db, ...r }) => ({ ...r, alt: (alt || []).map(a => a.ar) }), one = Object.fromEntries(H.TABS.map(t => [t.id, t])); return [
                ...H.items.map(x => ({ id: x.id, ar: x.ar, en: x.en, aka: [...(x.aka || []), ...(x.alt || []).map(a => a.ar)], kind: one[x.tab].one, sum: plain(x.sum), refs: as('city', (x.links || []).filter(l => l.startsWith('city:')).map(l => l.slice(5))), body: cut(x) })),
                ...H.ASK.map(k => ({ id: 'find/' + k, ar: H.NUT[k].ar, aka: [H.NUT[k].aka.split(' ').slice(0, 2).join(' ')], kind: 'عنصر غذائي', sum: `أين أجده؟ أغنى الأطعمة به: ${H.rank(k).filter(r => !r.x.alt || !r.x.alt.some(a => a.ar === r.ar)).slice(0, 5).map(r => r.ar).join('، ')}`, body: H.NUT[k].why })),
                ...Object.entries(H.intro).flatMap(([t, I]) => I.parts.map(p => ({ id: `${t}/before/${p.id}`, ar: p.ar, kind: I.ar, sum: '', body: p.body }))),
                { id: 'seasons', ar: 'تقويم مواسم الفواكه والخضروات في المملكة', kind: 'أداة', sum: 'ما الذي في موسمه اليوم؟' }, { id: 'compare', ar: 'مقارنة الأطعمة', kind: 'أداة', sum: 'مقارنة القيمة الغذائية بين صنفين أو ثلاثة من الفواكه والخضروات والحبوب والمكسرات.' }
            ]; } },

        // الصفحة نفسها وحدها. أما ما يُسجل فيها ففي جهاز صاحبها وحسابه، ولا يدخل الفهرس ولا البحث
        { key: 'fasting', ar: 'الصوم والمشي', en: 'Fasting', group: 'other', page: 'fasting.html', kind: 'أداة', files: [],
            cards: () => [{ id: 'fasting', u: 'fasting.html', ar: 'الصوم والمشي', en: 'Fasting', aka: ['تقويم الصيام المتقطع', 'سجل المشي', '20/4'], sum: 'تقويم ميلادي لتسجيل أيام الصيام المتقطع والمشي، وعددها في الأسبوع والشهر والسنة' }] },

        // الأغاني: في الفهرس العنوان والشاعر والملحن وسطر، ونص البطاقة يُحمّل ملف رفها وحده. والرف الجديد يدخل من SHELVES في songs-data.js بلا تعديل هنا
        // المناسبات وحدها. أما الإجازات والأرصدة ففي جهاز صاحبها، ولا تدخل الفهرس ولا البحث
        { key: 'calendar', ar: 'التقويم', en: 'Calendar', group: 'other', page: 'calendar.html', kind: 'مناسبة', files: ['calendar-data.js', 'calendar-rules.js'],
            cards: (w) => { const C = w.CALENDAR, K = w.CAL.make(C), day = (n) => { const [y, m, d] = w.CAL.iso(n).split('-'); return `${+d} ${C.G_MONTHS[m - 1]} ${y}م`; }; return [
                { id: 'upcoming', ar: 'التقويم الهجري', en: 'Hijri Calendar', aka: ['تقويم أم القرى'], kind: 'أداة', sum: `الهجري والميلادي من ${C.first} إلى ${C.last}هـ، والمناسبات، والعطل الرسمية` },
                { id: 'tool-convert', ar: 'تحويل التاريخ', en: 'Date Converter', aka: ['محول التاريخ', 'هجري إلى ميلادي'], kind: 'أداة', sum: 'من الهجري إلى الميلادي، وعكسه' },
                ...C.OCC.map(o => ({ id: 'occ-' + o.id, ar: o.ar, sum: o.id === 'white-days' ? '13 و14 و15 من كل شهر هجري' : K.spans.filter(s => s.o.id === o.id && s.a >= K.shown.a && s.a <= K.shown.b).map(s => `${s.y}: ${day(s.a)}`).join('، ') }))
            ]; } },

        { key: 'songs', ar: 'الأغاني', en: 'Songs', group: 'other', page: 'songs.html', kind: 'أغنية', late: true, files: ['songs-data.js', 'songs-people.js'],
            units: (w) => { const who = Object.fromEntries(w.SONGS_PEOPLE.map(p => [p.id, p.ar])), nm = (a) => a.map(x => who[x] || x).join(' و'), own = (x) => (x.see || []).map(l => l[0]).filter(k => /^(btl|city):/.test(k)); return [
                ...w.SONGS.SHELVES.flatMap(s => s.files.map(f => ({ files: [f], cards: (w) => w.SONGS_FILES[f].map(x => ({ id: x.id, ref: 'song:' + x.id, ar: x.ar, en: x.en, sum: [x.l.length && 'كلمات ' + nm(x.l), x.m.length && 'لحن ' + nm(x.m), nm(x.s)].filter(Boolean).join('، ') + '. ' + x.line, refs: own(x), body: { line: x.line, mean: x.mean, words: x.words, txt: x.txt && [x.txt.v.map(v => [].concat(v).join(' … ')), x.txt.tr, x.txt.note, (x.txt.gl || []).map(g => g.join(': '))], story: x.story.map(a => a[1]), tune: x.tune, fx: x.fx, dis: x.dis, on: x.on } })) }))),
                { files: [], cards: (w) => w.SONGS_PEOPLE.map(p => ({ id: 'who/' + p.id, ref: 'who:' + p.id, ar: p.ar, kind: { c: 'ملحن', l: 'شاعر أغنية', s: 'مطرب' }[p.r[0]], sum: p.line, body: [p.bio, p.ear, p.life] })) },
                { files: ['songs-baligh.js'], cards: (w) => { const B = w.SONGS_BALIGH; return [{ id: 'baligh', ar: 'ركن بليغ حمدي', kind: 'باب', sum: 'سيرته وأسلوبه وسجل ألحانه ومن كتب له', years: B.timeline.map(t => [t[0], 'بليغ حمدي: ' + t[1]]), body: [B.life, B.style, B.poets.map(p => p[1]), B.screen, B.LOG.map(r => `${r[0]}: ${nm([r[1]])}، ${nm([r[3]])} ${r[4]}`)] }]; } },
                { files: ['songs-folk.js'], cards: (w) => w.SONGS_FOLK.list.map(k => ({ id: 'folk/' + k.id, ref: 'folk:' + k.id, ar: k.ar, kind: 'فن تراثي', sum: k.line, refs: own(k), body: { ...k, id: 0, g: 0, see: 0 } })) },
                { files: ['songs-stories.js'], cards: (w) => w.SONGS_STORIES.list.map(k => ({ id: 'story/' + k.id, ar: k.ar, kind: 'قصة أغنية', sum: k.line, body: [k.body, k.so] })) }
            ]; } },

        // كرة القدم: ملفات القصص تُحمّل للبحث داخل النصوص. وcheck يقف عند معرّف بلا اسم أو رقم في غير موضعه
        { key: 'football', ar: 'كرة القدم', en: 'Football', group: 'other', page: 'football.html', kind: 'نادٍ', late: true, files: ['football-numbers.js', 'football-data.js', 'football-clubs-sa.js', 'football-clubs-es.js', 'football-clubs-en.js', 'football-clubs-itdefr.js', 'football-clubs-europe.js', 'football-clubs-arab.js', 'football-clubs-america.js', 'football-comps.js', 'football-teams.js', 'football-saudi.js', 'football-stories.js'],
            cards: (w) => { const F = w.FB, S = w.FB_STORIES; F.check(); const own = (x) => (x.see || []).map(l => l[0]).filter(k => /^(btl|emp|city):/.test(k)), cell = (b) => b.map(p => p.table ? p.table.rows.map(r => r.join(': ')) : p.replace(/^# /, '')); return [
                ...F.CLUBS.map(c => { const x = w.FB_CLUBS.find(k => k.id === c.id), s = F.stadium(c); return { id: c.id, ref: 'club:' + c.id, ar: 'نادي ' + c.ar, en: c.en, aka: [...new Set([c.ar, c.full, ...x.nick])], sum: x.line, refs: own(x), years: [[c.y, `تأسيس نادي ${c.ar}`]], names: [...x.men.map(m => [m[0], m[1]]), ...(s ? [[s.ar, 'ملعب ' + c.ar]] : [])], body: [c.city, x.by, x.yn, x.crest, x.kit, x.story, x.men, x.boss, x.rival, x.school, x.fun].filter(Boolean) }; }),
                ...w.FB_COMPS.list.map(c => ({ id: 'comp/' + c.id, ar: c.ar, en: c.en, kind: 'بطولة', sum: c.line, body: [c.born, c.now, c.tales, c.lost] })),
                ...w.FB_TEAMS.map(t => ({ id: 'team/' + t.id, ar: 'منتخب ' + t.ar, en: t.en, aka: [t.nick], kind: 'منتخب', sum: t.line, names: t.men.map(m => [m[0], m[1]]), body: [t.story, t.men, t.boss, t.fun] })),
                { id: 'saudi', ar: 'الدوري السعودي', en: 'Saudi Pro League', aka: ['دوري روشن', 'دوري المحترفين'], kind: 'بطولة', sum: 'الأندية والأبطال سنة بسنة والهدافون وأنظمته عبر الزمن', body: w.FB_SAUDI.PARTS.map(p => [p.ar, ...cell(p.body)]) },
                ...S.list.map(s => ({ id: 'story/' + s.id, ar: s.ar, kind: 'قصة في كرة القدم', sum: s.line, refs: own(s), years: s.y && s.g !== 'odd' ? [[s.y, s.ar]] : [], body: cell(s.body) })),
                ...[['compare', 'مقارنة ناديين'], ['map', 'خارطة ملاعب كرة القدم'], ['oldest', 'أقدم أندية كرة القدم'], ['stadiums', 'أكبر ملاعب كرة القدم'], ['records', 'أكثر الأندية تتويجًا']].map(([id, ar]) => ({ id, ar, kind: 'أداة' }))
            ]; } },

        // الميزانية: اسم الصفحة وحده. وما فيها من بنود ومبالغ في جهاز صاحبها وحسابه، فلا يُقرأ هنا
        { key: 'budget', ar: 'ميزانية الشهر', en: 'Budget', group: 'other', page: 'budget.html', kind: 'أداة', files: [],
            cards: () => [{ id: 'budget', u: 'budget.html', ar: 'ميزانية الشهر', en: 'Budget' }] },

        // الاقتصاد: لكل فرع سطره. والعملات: الأقسام والحالات والأدوات، وcheck يقف عند رقم مطلوب غير موجود أو رابط داخلي مكسور
        { key: 'currencies', ar: 'العملات', en: 'Currencies', group: 'other', page: 'currencies.html', kind: 'قسم في العملات', late: true, files: ['economy-numbers-currencies.js', 'currencies-data.js', 'currencies-collapse.js', 'currencies-more.js'],
            cards: (w) => { const C = w.CURRENCY, V = w.ECO_CUR.V; C.check(w.ECO_CUR); const said = (v) => typeof v === 'string' ? v.replace(/\{\{([^}]+)\}\}/g, (m, k) => V[k] ? V[k].v + (V[k].u || '') : '') : Array.isArray(v) ? v.map(said) : v && typeof v === 'object' ? Object.values(v).filter(x => typeof x !== 'number').map(said) : ''; return [
                ...C.chapters.map(c => ({ id: c.id, ar: c.ar, sum: c.one, years: c.body.flatMap(b => b.time || []).map(t => [t[0], t[1]]), names: c.body.filter(b => b.story).map(b => [b.story[0], 'قصة في العملات']), body: said(c.body) })),
                ...C.cases.map(c => ({ id: 'case/' + c.id, ar: 'انهيار العملة في ' + c.ar, aka: [c.ar], kind: 'انهيار عملة', sum: said(c.line), body: said([c.y, c.facts, c.why, c.how, c.life, c.end, c.now || '']) })),
                ...[['inflation', 'حاسبة التضخم', 'ماذا يبقى من مبلغك بعد سنوات؟'], ['crisis', 'محاكاة انهيار عملة', 'أنت محافظ البنك المركزي، وفي كل جولة قرار'], ['compare', 'مقارنة أسعار العملات', 'السعر أمام الدولار اليوم وقبل عشر سنوات وعشرين'], ['map', 'خارطة أنظمة الصرف', 'المثبت والمعوّم والدولرة والعملات المشتركة']].map(([id, ar, sum]) => ({ id: 'tool/' + id, ar, kind: 'أداة', sum }))
            ]; } },

        // الاقتصاد السعودي: الأقسام والقطاعات والمناطق والبيوت التجارية. وcheck يقف عند رقم مطلوب غير موجود، أو ميزانية لا يطابق مجموعها، أو رابط داخلي مكسور
        { key: 'saudi-economy', ar: 'الاقتصاد السعودي', en: 'Saudi Economy', group: 'other', page: 'saudi-economy.html', kind: 'قسم في الاقتصاد السعودي', late: true, files: ['economy-numbers-saudi.js', 'saudi-economy-data.js', 'saudi-economy-today.js', 'saudi-economy-more.js'],
            cards: (w) => { const C = w.SAUDI, N = w.ECO_SAU; C.check(N); const said = (v) => typeof v === 'string' ? v.replace(/\{\{([^}]+)\}\}/g, (m, k) => { const x = N.V[k.replace(/\.y$/, '')]; return !x ? '' : k.endsWith('.y') ? x.y : x.v + (x.u || ''); }) : Array.isArray(v) ? v.map(said) : v && typeof v === 'object' ? Object.values(v).filter(x => typeof x !== 'number').map(said) : ''; return [
                ...C.chapters.map(c => ({ id: c.id, ar: { timeline: 'الخط الزمني للاقتصاد السعودي', myths: 'أقوال لا تصح عن الاقتصاد السعودي', said: 'ماذا قيل عن الاقتصاد السعودي؟', before: 'اقتصاد الجزيرة قبل التوحيد', work: 'العمل في السعودية', challenges: 'تحديات الاقتصاد السعودي', hard: 'السنوات الصعبة في الاقتصاد السعودي', boom: 'الطفرة في السعودية', founding: 'تأسيس المالية السعودية', compare: 'السعودية بين العشرين والخليج', sectors: 'قطاعات الاقتصاد السعودي', regions: 'مناطق السعودية اقتصاديًا' }[c.id] || c.ar, sum: c.one, years: c.body.flatMap(b => b.time || []).map(t => [t[0], said(t[1])]), names: c.body.filter(b => b.story).map(b => [b.story[0], 'قصة في الاقتصاد السعودي']), body: said([c.body, c.id === 'myths' ? C.MYTHS.map(m => [m[0], m[1]]) : '', c.id === 'said' ? C.SAYINGS : '', c.id === 'vision' ? N.VISION.map(v => v.slice(0, 4)) : '']) })),
                ...C.sectors.map(x => ({ id: 'sector/' + x.id, ar: x.ar + ' في السعودية', aka: [x.ar], kind: 'قطاع اقتصادي', sum: said(x.one), body: said([x.num, x.from, x.now, x.hard]) })),
                ...C.regions.map(x => ({ id: 'region/' + x.id, ar: 'اقتصاد منطقة ' + x.ar, aka: [x.ar, x.cap], kind: 'منطقة سعودية', sum: x.tag.join('، '), body: said([x.line, x.old, x.now]) })),
                ...C.houses.map(x => ({ id: 'house/' + x.id, ar: x.ar, kind: 'بيت تجاري', sum: x.city + '. ' + x.trade, body: said([x.y, x.text, x.doubt || '']) })),
                { id: 'tool/riyal', ar: 'ريال الميزانية السعودية', kind: 'أداة', sum: 'من أين يأتي ريال الميزانية وأين يذهب؟', body: said(Object.values(C.RIYAL)) }
            ]; } },

        // المنظمات: البطاقات والأقسام وما مات منها. وcheck يقف إذا خالف عددُ الأعضاء قائمتهم، أو طُلب رقم أو رابط غير موجود
        { key: 'organizations', ar: 'المنظمات الاقتصادية', en: 'Organizations', group: 'other', page: 'organizations.html', kind: 'منظمة', late: true, files: ['economy-numbers-organizations.js', 'organizations-data.js', 'organizations-cards-1.js', 'organizations-cards-2.js', 'organizations-cards-3.js', 'organizations-more.js'],
            cards: (w) => { const C = w.ORGS, N = w.ECO_ORG; C.check(N); const said = (v) => typeof v === 'string' ? v.replace(/\{\{([^}]+)\}\}/g, (m, k) => { const [a, b] = k.split(':'), x = N.V[k]; return a === 'n' ? String(N.MEMBERS[b].n) : a === 'head' ? N.HEADS[b].who : x ? x.v + (x.u || '') : ''; }) : Array.isArray(v) ? v.map(said) : v && typeof v === 'object' ? Object.values(v).filter(x => typeof x !== 'number').map(said) : ''; return [
                ...C.cards.map(c => ({ id: 'org/' + c.id, ar: c.ar, en: c.en, aka: [c.ab], sum: said(c.def[0]), names: [[c.fun[0], 'قصة في المنظمات']], body: said([c.hq, N.HEADS[c.id].role, N.HEADS[c.id].who, c.def, c.born, c.mem, c.rule, c.cash, c.did, c.pro, c.con, c.sa, c.fun.slice(0, 2), c.mix.map(m => m[1])]) })),
                ...C.chapters.map(c => ({ id: c.id, ar: c.id === 'timeline' ? 'الخط الزمني للمنظمات الاقتصادية' : c.id === 'myths' ? 'أقوال لا تصح عن المنظمات الاقتصادية' : c.ar, kind: 'قسم في المنظمات', sum: c.one, years: c.id === 'timeline' ? c.body[0].time.map(t => [t[0], t[1]]) : [], names: c.id === 'dead' ? C.dead.map(d => [d.ar, 'منظمة ماتت، ' + d.y]) : c.body.filter(b => b.story).map(b => [b.story[0], 'قصة في المنظمات']), body: said([c.body, c.id === 'dead' ? C.dead : '', c.id === 'myths' ? C.myths.map(m => [m[0], m[1]]) : '']) })),
                ...[['map', 'خارطة المنظمات الاقتصادية', 'اختر منظمة فترى أعضاءها، أو دولة فترى منظماتها'], ['versus', 'مقارنة منظمتين', 'المشترك والمنفرد من الأعضاء']].map(([id, ar, sum]) => ({ id, ar, kind: 'أداة', sum }))
            ]; } },

        // العلامات التجارية: البطاقات من ملفات رفوفها، ومعها التي سقطت والتبويبات. والرف الجديد يدخل من brands-shelves.js بلا تعديل هنا
        { key: 'brands', ar: 'العلامات التجارية', en: 'Brands', group: 'other', page: 'brands.html', kind: 'علامة تجارية', late: true, files: ['economy-numbers-brands.js', 'brands-shelves.js', 'brands-data.js', 'brands-index.js'],
            units: (w) => { const B = w.BRANDS, done = new Set(w.BRANDS_INDEX.CARDS.map(r => `${r[5]}/${r[6]}`)); return [
                ...w.BRANDS_SHELVES.flatMap((s, si) => s.files.filter((f, fi) => done.has(`${si}/${fi}`)).map(f => ({ files: [f], cards: (w) => w.BRANDS_FILES[f].map(b => ({ id: b.id, ar: b.ar, en: b.en, sum: b.line, years: [[b.y, `بداية ${b.ar}`], ...b.tl.filter(t => /^\d{4}م$/.test(t[0])).map(t => [t[0], `${b.ar}: ${t[1]}`])], body: { city: b.city, line: b.line, name: b.name, who: b.who, first: b.first, own: b.own, story: b.story, str: b.str, err: b.err, logo: b.logo, crit: b.crit, fun: b.fun, sa: b.sa, tl: b.tl } })) }))),
                { files: [], cards: () => [
                    ...B.FALLEN.map(f => ({ id: 'fallen/' + f.id, ar: 'سقوط ' + f.ar, en: f.en, aka: [f.ar], kind: 'علامة سقطت', sum: f.end, body: [f.born, f.peak, f.end, f.wrong, f.told, f.only, f.now] })),
                    { id: 'rankings', ar: 'تصنيفات العلامات التجارية', en: 'Brand Rankings', kind: 'باب', sum: 'Brand Finance وKantar وInterbrand جنبًا إلى جنب، ولماذا تختلف', body: [B.METHODS, B.WHY, B.SAUDI] },
                    { id: 'owners', ar: 'من يملك من؟', en: 'Who Owns Whom', kind: 'باب', sum: 'المجموعات الكبرى وعلاماتها، وعلامات يظنها الناس من بلد وهي من آخر', body: [B.OWNERS.map(g => [g.ar, g.en, g.subs.map(s => [s[0], s[1]])]), B.FOREIGN] },
                    { id: 'lessons', ar: 'كيف تُبنى العلامة التجارية؟', kind: 'باب', sum: 'الاسم والشعار والثقة والتجربة والأزمات، ولكل درس شاهدان', body: B.LESSONS.map(l => [l.ar, l.x, l.ev.map(e => e[1])]) },
                    { id: 'true', ar: 'قصص العلامات: صحيحة أم لا؟', en: 'True or Not?', kind: 'أداة', sum: 'قصص مشهورة عن العلامات: ما صح، وما بولغ فيه، وما لا أصل له', body: B.TRUE.map(t => [t[0], t[2]]) }
                ] }
            ]; } },

        // الديون: الأقسام وقصص الدول والأدوات، وcheck كما في العملات
        { key: 'debt', ar: 'الديون', en: 'Debt', group: 'other', page: 'debt.html', kind: 'قسم في الديون', late: true, files: ['economy-numbers-debt.js', 'debt-data.js', 'debt-more.js', 'debt-end.js', 'debt-cases.js'],
            cards: (w) => { const D = w.DEBT, V = w.ECO_DEBT.V; D.check(w.ECO_DEBT); const said = (v) => typeof v === 'string' ? v.replace(/\{\{([^}]+)\}\}/g, (m, k) => V[k] ? V[k].v + (V[k].u || '') : '') : Array.isArray(v) ? v.map(said) : v && typeof v === 'object' ? Object.values(v).filter(x => typeof x !== 'number').map(said) : ''; return [
                ...D.chapters.map(c => ({ id: c.id, ar: c.ar, sum: c.one, years: c.body.flatMap(b => b.time || []).map(t => [t[0], said(t[1])]), names: c.body.filter(b => b.story).map(b => [b.story[0], 'قصة في الديون']), body: said(c.body) })),
                ...D.cases.map(c => ({ id: 'case/' + c.id, ar: (c.k === 'fall' ? 'تعثر ' : 'ديون ') + c.ar, aka: [c.ar], kind: 'قصة دين', sum: said(c.line), body: said([c.y, c.facts, c.why, c.how, c.life, c.end]) })),
                ...[['grow', 'كيف يتراكم الدين؟ (محاكاة)', 'غيّر الدين والعجز والفائدة والنمو والتضخم وانظر إلى ثلاثين سنة'], ['map', 'خارطة الديون', 'الدول ملونة بالدين إلى الناتج'], ['compare', 'مقارنة ديون دولتين', 'كل رقم بجانب نظيره منذ سنة 2000م'], ['table', 'جدول ديون الدول', 'الدين إلى الناتج والمبلغ ونصيب الفرد والفائدة']].map(([id, ar, sum]) => ({ id: 'tool/' + id, ar, kind: 'أداة', sum }))
            ]; } },

        // الأزمات: الأقسام والبطاقات والأدوات، وcheck يقف عند رقم مطلوب غير موجود أو رابط داخلي مكسور
        { key: 'crises', ar: 'الأزمات الاقتصادية', en: 'Crises', group: 'other', page: 'crises.html', kind: 'أزمة اقتصادية', late: true, files: ['economy-numbers-crises.js', 'crises-data.js', 'crises-cases.js', 'crises-modern.js', 'crises-more.js'],
            cards: (w) => { const C = w.CRISES, V = w.ECO_CRI.V; C.check(w.ECO_CRI); const said = (v) => typeof v === 'string' ? v.replace(/\{\{([^}]+)\}\}/g, (m, k) => V[k] ? V[k].v + (V[k].u || '') : '') : Array.isArray(v) ? v.map(said) : v && typeof v === 'object' ? Object.values(v).filter(x => typeof x !== 'number').map(said) : ''; return [
                ...C.cases.map(c => ({ id: 'case/' + c.id, ar: c.ar, en: c.en, sum: said(c.line), years: [[c.y, c.ar]], names: c.tale ? [[c.tale[0], 'قصة في الأزمات']] : [], body: said([c.h, c.facts, c.before, c.spark, c.worst || '', c.lost, c.won, c.end, c.after, c.two || '', c.tale || '', (c.myth || []).map(m => m.slice(0, 2))]) })),
                ...C.chapters.map(c => ({ id: c.id, ar: c.ar, kind: 'قسم في الأزمات', sum: c.one, years: c.body.flatMap(b => b.time || []).map(t => [t[0], t[1]]), names: c.body.filter(b => b.story).map(b => [b.story[0], 'قصة في الأزمات']), body: said(c.body) })),
                ...[['drops', 'كم هبط؟ وكم احتاج ليعود؟', 'هبوط الأسواق وعودتها بمقياس واحد'], ['compare', 'مقارنة أزمتين', 'ما اشتركتا فيه وما افترقتا'], ['back', 'حساب العودة بعد الهبوط', 'كم يجب أن يرتفع الثمن ليعود؟']].map(([id, ar, sum]) => ({ id: 'tool/' + id, ar, kind: 'أداة', sum }))
            ]; } },

        // معجم المصطلحات: كل مصطلح بطاقة. وأرقامه من ثلاثة ملفات، فلا يُكرر رقم
        { key: 'terms', ar: 'معجم المصطلحات الاقتصادية', en: 'Glossary', group: 'other', page: 'economy-terms.html', kind: 'مصطلح اقتصادي', late: true, files: ['economy-numbers-currencies.js', 'economy-numbers-crises.js', 'economy-numbers-terms.js', 'economy-terms.js'],
            cards: (w) => { const T = w.TERMS, V = { '': w.ECO_TRM.V, cur: w.ECO_CUR.V, cri: w.ECO_CRI.V }; T.check(w.ECO_TRM, w.ECO_CUR, w.ECO_CRI); const said = (s) => String(s || '').replace(/\{\{(?:(\w+):)?(\w+)(\.y)?\}\}/g, (m, f, k, y) => { const v = V[f || ''][k]; return y ? v.y : v.v + (v.u || ''); }); return [
                ...T.list.map(t => ({ id: t.id, ar: t.ar, en: t.en, aka: t.aka ? [t.aka] : [], sum: t.d, body: [t.x, t.w, t.m, said(t.n), t.sh || '', t.h || '', t.near.map(n => n[1])] })),
                { id: 'quiz', ar: 'اختبار المصطلحات الاقتصادية', kind: 'أداة', sum: 'عشرة أسئلة: تقرأ المثال وتختار المصطلح' }
            ]; } },

        // الأفلام والمسلسلات والوثائقيات: في الفهرس العنوان والسطر والمخرج. وبطاقة العمل تُحمّل ملف رفها وحده. والرف الجديد يدخل من SHELVES في screen-data.js بلا تعديل هنا
        { key: 'screen', ar: 'الأفلام والمسلسلات والوثائقيات', en: 'Movies & Series', group: 'other', page: 'screen.html', kind: 'فيلم', late: true, files: ['screen-data.js'],
            units: (w) => { const S = w.SCREEN; return [
                ...S.SHELVES.flatMap(s => s.files.map(f => ({ files: [f], cards: (w) => w.SCREEN_FILES[f].map(x => ({ id: x.id, ref: 'film:' + x.id, ar: x.ar, en: x.orig && /[a-z]/i.test(x.orig[1]) ? x.orig[1] : '', kind: S.KINDS[x.k][0], sum: `${x.dir}، ${x.y}م. ${x.line}`, refs: (x.see || []).map(l => l[0]).filter(k => /^(btl|emp|city|ppl|civ|trv|rev|exp):/.test(k)), years: [[x.y, `عرض ${S.KINDS[x.k][0]} «${x.ar}»`]], body: { dir: x.dir, cast: x.cast, when: x.when, line: x.line, story: x.story, end: x.end, tw: x.tw, ok: x.ok, ch: x.ch, hi: x.hi, ev: x.ev, at: x.at.map(p => [p[0], p[3]]), made: x.made, voice: x.voice, took: x.took, found: x.found, acc: x.acc, shot: x.shot, money: x.money, fun: x.fun, aw: x.aw, said: x.said, crit: x.crit, img: x.img, wn: x.wn, fiq: x.fiq } })) }))),
                { files: [], cards: () => [{ id: 'truth', ar: 'الحقيقة والخيال في الأفلام', en: 'True or Not?', kind: 'أداة', sum: 'حدث أم لم يحدث؟ ودرجات الصدق، وأخطاء تتكرر على الشاشة', body: S.MYTHS.map(m => m.join(' ')) }, { id: 'timeline', ar: 'تاريخ العالم في أفلام', kind: 'أداة', sum: 'الأعمال مرتبة بزمن قصتها على خط وخارطة' }] }
            ]; } },

        { key: 'travel', ar: 'السفر', en: 'Travel', group: 'other', page: 'travel-open.html', kind: 'دولة', files: ['colonization-data.js'], html: 'travel.html', only: 'index',
            // المدن من القائمة الثابتة في الصفحة، وأسماؤها العربية من safar.html. وما أضافه صاحب الموقع يُقرأ من جهازه
            extra: 'safar.html',
            read: (html, more) => ({ db: [...html.matchAll(/\{ name: "([^"]+)", iso: "(\w\w)", cities: \[(.*?)\] \}/g)].map(m => ({ name: m[1], cities: [...m[3].matchAll(/initCityObj\("([^"]+)"\)/g)].map(x => x[1]) })), cityAr: literal(more, 'const CITY_AR = ', '};') }),
            cards: (w) => w.db.flatMap(c => {
                const co = w.COLONIZATION.countries.find(x => x.name === c.name), id = slug(c.name);
                return [{ id, ref: 'land:' + id, ar: co ? co.ar : c.name, en: c.name, sum: c.cities.map(n => w.cityAr[n] || n).join('، ') }, ...c.cities.map(n => ({ id: `${id}/${n}`, ar: w.cityAr[n] || n, en: n, kind: 'مدينة في ' + (co ? co.ar : c.name), refs: ['land:' + id] }))];
            }) },

        { key: 'names', ar: 'أسماء الله الحسنى', en: 'Names of God', group: 'islamic', page: 'names-of-god.html', kind: 'اسم', html: 'names-of-god.html',
            read: (html) => ({ names: literal(html, 'const NAMES = ', '\n];') }),
            cards: (w) => w.names.map(n => ({ id: '/name/' + n.name, ar: n.name, sum: (n.meaning[0] || {}).text, no: n.n, body: ['meaning', 'linguistic', 'evidence', 'explanation', 'benefits', 'dua', 'stories'].map(k => n[k]) })) },

        // طبقة الأطلس الجديدة: يضاف ملفها هنا، وتُقرأ بطاقاتها وخصالها وأقوامها وأسئلتها كطبقة الأنبياء
        { key: 'atlas', ar: 'الأطلس الإسلامي', en: 'Islamic Atlas', group: 'islamic', page: 'atlas.html', kind: 'نبي', files: ['atlas-prophets.js', 'atlas-companions.js', 'atlas-conquests.js', 'atlas-madhahib.js'],
            cards: (w) => w.ATLAS.list.flatMap(l => {
                // الآيات يجدها قسم القرآن، فيبقى هنا ما كُتب حولها
                const said = (v) => typeof v === 'string' ? v.replace(/\{\{\d+:[^}]*\}\}/g, '﴿…﴾') : Array.isArray(v) ? v.map(said) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, said(x)])) : v;
                const D = l.data || {}, id = (x) => `${l.key}/${x}`, by = Object.fromEntries(l.items.map(p => [p.id, p])), hadith = (k) => (D.HADITH || {})[k], nabi = (x) => (D.REF || 'nabi') + ':' + x;   // REF مفتاح بطاقات الطبقة، وKIND نوعها إن لم تكن للأنبياء
                const traits = (D.TRAITS || []), at = (p) => l.places.filter(x => (x.who || []).includes(p.id));
                return [
                    { id: l.key, ar: l.ar, en: l.en, kind: 'طبقة في الأطلس', sum: l.pages.map(x => x.ar).join('، ') },
                    ...l.items.map(p => ({
                        id: id(p.id), ref: nabi(p.id), ar: p.ar, en: p.en, kind: D.KIND ? D.KIND(p) : p.g === 3 ? 'مختلف في نبوته' : undefined, aka: D.KIND ? p.aka : undefined, sum: p.sum, names: D.KIND ? [] : at(p).map(x => [x.ar, 'موضع على خارطة الأطلس']), years: D.YEARS ? D.YEARS(p) : undefined,
                        body: said([p.nasab, p.folk, p.sent, p.ord, p.story, p.views, p.sign, p.book, p.fate, p.place, at(p).map(x => x.text), traits.filter(t => t[0] === p.id).map(t => [D.TRAIT_NAMES[t[1]], ...t.slice(4)]), (D.DUAS || []).filter(d => d[0] === p.id).map(d => d.slice(2)), (p.hadith || p.fadl || []).map(hadith), p.lessons, p.weak, D.TEXT ? D.TEXT(p) : ''])
                    })),
                    ...l.pages.map(x => ({ id: id(x.id), ar: x.ar, en: x.en, kind: 'صفحة في الأطلس' })),
                    ...(D.NATIONS || []).map(n => ({ id: id('nations=' + n.id), ar: n.ar, kind: 'قوم', sum: `${n.sin}. عاقبتهم: ${n.end}`, refs: n.who.map(nabi), body: said([n.left, hadith(n.h)]) })),
                    ...Object.entries(D.TRAIT_NAMES || {}).map(([k, ar]) => ({ id: id('traits=' + k), ar, kind: 'خصلة من خصال الأنبياء', sum: [...new Set(traits.filter(t => t[1] === k).map(t => by[t[0]].ar))].join('، '), body: said(traits.filter(t => t[1] === k).map(t => [by[t[0]].ar, ...t.slice(4)])) })),
                    ...(D.FAQ || []).map(f => ({ id: id('questions=' + f[0]), ar: f[1], kind: D.KIND ? 'سؤال عن الصحابة' : 'سؤال عن الأنبياء', body: said([f[2], (f[3] || []).map(hadith)]) })),
                    ...(D.CARDS ? D.CARDS(said) : []).map(c => ({ ...c, id: id(c.id) }))
                ];
            }) },

        { key: 'quran', ar: 'القرآن الكريم', en: 'Quran', group: 'islamic', page: 'quran.html', kind: 'سورة', html: 'saah.html', mushaf: true,
            read: (html) => ({ ayat: JSON.parse(html.match(/<script type="application\/json" id="quran-data">([\s\S]*?)<\/script>/)[1]), surahs: literal(html, 'const SURAHS = ', '\n];').map(s => s[0]) }),
            cards: (w) => w.surahs.map((s, i) => ({ id: 'surah-' + (i + 1), ar: 'سورة ' + s, aka: [s], sum: `رقمها ${i + 1}، وآياتها ${w.ayat[i].length}`, no: i + 1, ayat: w.ayat[i] })) },

        { key: 'dua', ar: 'الدعاء', en: 'Dua', group: 'islamic', page: 'dua.html', kind: 'دعاء', files: ['dua-data.js'],
            cards: (w) => {
                const D = w.DUA, bab = Object.fromEntries(D.babs.map(b => [b.id, b])), said = (t) => String(t || '').replace(/\{\{\d+:[^}]*\}\}/g, '﴿…﴾');   // الآيات يجدها قسم القرآن
                return [
                    { u: 'jawami.html', id: 'jawami-page', ar: 'جوامع الدعاء', en: 'Jawami', kind: 'للقراءة في العمرة', sum: 'دعاء في كل شاشة بخط كبير، للطواف والسعي وعرفة، وتعمل دون إنترنت: ' + D.jawami.map(s => s.ar).join('، ') },
                    { u: 'jawami.html#umrah', id: 'umrah-page', ar: 'العمرة خطوة خطوة', kind: 'للقراءة في العمرة', sum: D.umrah.map(s => s.ar).join('، '), body: D.umrah.map(s => s.do) },
                    ...D.babs.map(b => ({ id: b.id, ar: b.ar, en: b.en, kind: 'باب في الدعاء', sum: [...new Set(D.items.filter(i => i.b === b.id).map(i => i.s).filter(Boolean))].join('، ') || b.intro })),
                    ...D.items.map(i => ({ id: `${i.b}/${i.id}`, ar: i.ar, kind: bab[i.b].ar, sum: said(i.when), refs: i.nabi ? ['nabi:' + i.nabi] : undefined, body: [said(i.t), said(i.why), said(i.ans), said(i.note), i.g, i.src] })),
                    ...(D.about || []).map(s => ({ id: 'about/' + s.id, ar: s.ar, kind: 'عن الدعاء', sum: s.list.map(x => x[0]).join('، '), body: s.list.map(x => [said(x[1]), said(x[2])]) })),
                    ...(D.weak || []).map(x => ({ id: 'weak/' + x.id, ar: x.ar, kind: 'دعاء لا يصح', sum: `${x.st}. ${x.why}`, body: [x.when] }))
                ];
            } },

        { key: 'pillars', ar: 'أركان الإسلام', en: 'Pillars', group: 'islamic', page: 'pillars.html', kind: 'حكم', files: ['pillars-shahada.js', 'pillars-salah.js', 'pillars-zakat.js', 'pillars-siyam.js', 'pillars-hajj.js', 'pillars-eid.js'],
            cards: (w) => {
                const said = (v) => typeof v === 'string' ? v.replace(/\{\{\d+:[^}]*\}\}/g, '﴿…﴾') : Array.isArray(v) ? v.map(said) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, said(x)])) : v;   // الآيات يجدها قسم القرآن
                return w.PILLARS.flatMap(p => [{ id: p.id, ar: p.ar, en: p.en, kind: p.side ? 'ما يتصل بالأركان' : 'ركن', sum: p.sum },
                    ...(p.calc ? [{ id: p.id + '/hasiba', ar: 'حاسبة الزكاة', en: 'Zakat Calculator', kind: 'حاسبة', sum: 'النقود والذهب والفضة والأسهم وعروض التجارة والديون' }] : []),
                    ...p.babs.flatMap(b => [{ id: `${p.id}/${b.id}`, ar: b.ar, en: b.en, kind: 'باب في ' + p.ar, sum: b.items.map(i => i.ar).join('، ') },
                        ...b.items.map(i => ({ id: `${p.id}/${b.id}/${i.id}`, ar: i.ar, kind: b.ar, sum: said(i.r), body: said([i.ol, i.tb && i.tb.r, i.say, i.v, (i.d || []).map(d => d.q || [d.p, d.h, d.src]), i.x, i.k, i.ok, i.s.map(s => s[0] + ': ' + s[1])]) }))])]);
            } },

        { key: 'rizq', ar: 'أبواب الرزق', en: 'Rizq', group: 'islamic', page: 'rizq.html', kind: 'باب رزق', files: ['rizq-data.js'],
            cards: (w) => {
                const said = (v) => typeof v === 'string' ? v.replace(/\{\{\d+:[^}]*\}\}/g, '﴿…﴾').replace(/<\/?b>/g, '') : Array.isArray(v) ? v.map(said) : v && typeof v === 'object' ? Object.values(v).map(said) : v;   // الآيات يجدها قسم القرآن
                const R = w.RIZQ, door = (d) => ({ id: d.id, ar: d.ar, en: d.en, ...(d.g ? { kind: 'باب مغلق' } : {}), sum: said(d.one), body: said([d.hk, d.d, d.m, d.st, d.how, d.now, d.key, d.w]) });
                return [{ u: 'rizq.html', id: 'rizq-page', ar: 'أبواب الرزق', en: 'Doors of Rizq', kind: 'مرجع', sum: 'ما يفتح الرزق وما يغلقه، كل باب بدليله' },
                    ...R.open.map(door), ...R.closed.map(door),
                    ...R.sections.map(s => ({ id: s.id, ar: s.ar, en: s.en, kind: 'عن الرزق', body: s.b.map(x => said([x.x, x.k, x.h, x.src, x.gr, x.who, x.ref, x.t === 'v' ? x.v : ''])) })),
                    ...R.disputed.map(x => ({ id: 'fihi-kalam/' + x.id, ar: x.ar, kind: 'نص فيه كلام', sum: x.v, body: said(x.x) })),
                    ...R.weak.map(x => ({ id: 'la-yasih/' + x.id, ar: x.ar, kind: 'لا يصح', sum: x.v, body: said(x.x) }))];
            } },

        // الأحاديث نفسها لا تُفهرس هنا لكثرتها: search.html تعرض سطرًا يفتح صفحة الحديث بالكلمات نفسها
        { key: 'hadith', ar: 'الحديث', en: 'Hadith', group: 'islamic', page: 'hadith.html', kind: 'مرجع', files: [],
            cards: () => [{ u: 'hadith.html', id: 'hadith-page', ar: 'الحديث', en: 'Hadith', aka: ['الأحاديث', 'الكتب الستة', 'صحيح البخاري', 'صحيح مسلم', 'سنن أبي داود', 'سنن الترمذي', 'سنن النسائي', 'سنن ابن ماجه'], sum: 'البحث في الكتب الستة بما تذكره من كلمات الحديث، مع درجته وتخريجه' },
                { u: 'hadith.html#weak', id: 'hadith-weak', ar: 'أحاديث مشهورة لا تصح', en: 'Not Authentic', aka: ['الأحاديث الضعيفة', 'الأحاديث الموضوعة', 'أحاديث لا أصل لها', 'المقاصد الحسنة', 'ما ليس بحديث'], sum: 'ما اشتهر على الألسنة ولا يصح: حكمه ومن حكم به وسببه، والصحيح في معناه' },
                { u: 'hadith.html#books/s', id: 'hadith-sahiha', ar: 'السلسلة الصحيحة', en: 'Silsila Sahiha', aka: ['سلسلة الأحاديث الصحيحة', 'الألباني'], sum: 'متونها وأرقامها وحكم الألباني ومن أخرجها' },
                { u: 'hadith.html#books/z', id: 'hadith-daifa', ar: 'السلسلة الضعيفة', en: 'Silsila Daifa', aka: ['سلسلة الأحاديث الضعيفة والموضوعة', 'الألباني'], sum: 'متونها وأرقامها وحكم الألباني ومن أخرجها' }] },

        { key: 'akhlaq', ar: 'محاسن الأخلاق وأضدادها', en: 'Character', group: 'islamic', page: 'akhlaq.html', kind: 'خلق', late: true, files: ['akhlaq-data.js', /*<AKHLAQ>*/'akhlaq-1.js', 'akhlaq-2.js', 'akhlaq-3.js', 'akhlaq-4.js', 'akhlaq-5.js'/*</AKHLAQ>*/],
            cards: (w) => {
                const said = (v) => typeof v === 'string' ? v.replace(/\{\{\d+:[^}]*\}\}/g, '﴿…﴾').replace(/<\/?b>/g, '') : Array.isArray(v) ? v.map(said) : v && typeof v === 'object' ? Object.values(v).map(said) : v;   // الآيات يجدها قسم القرآن
                const K = w.AKHLAQ;
                return [{ u: 'akhlaq.html', id: 'akhlaq-page', ar: 'محاسن الأخلاق وأضدادها', en: 'Character', kind: 'مرجع', sum: 'كل خلق مع ضده، بنصوصه وقصصه وكيف يُكتسب' },
                    ...K.pairs.map(p => ({ id: p.id, ar: `${p.ar} و${p.op}`, en: p.en, aka: [p.ar, p.op, ...(p.aka || []), ...(p.opEn ? [p.opEn] : [])], sum: p.one, body: said([p.two, p.diff, p.d, p.st, p.say, p.deg, p.over, p.signs, p.how, p.opp, p.exc, p.tales, p.poem, p.wis, p.prov, p.now, p.weak]) })),
                    ...K.sections.map(s => ({ id: 'intro/' + s.id, ar: s.ar, en: s.en, kind: 'مقدمة في الأخلاق', body: s.b.map(x => said([x.x, x.h, x.src, x.gr, x.who, x.ref])) })),
                    ...K.similar.map(c => ({ id: 'compare/' + c.id, ar: `الفرق بين ${c.a} و${c.b}`, kind: 'خلقان متشابهان', body: said(c.rows) })),
                    ...K.weak.map(x => ({ id: 'weak/' + x.id, ar: x.ar, kind: 'لا يصح', sum: x.v, body: said(x.x) }))];
            } },

        // المذاهب الأربعة: المسألة والإمام والقسم كلها بطاقات. والملف الجديد يُضاف هنا وفي madhahib.html
        { key: 'madhahib', ar: 'المذاهب الأربعة', en: 'Four Schools', group: 'islamic', page: 'madhahib.html', kind: 'المذاهب الأربعة', late: true, files: ['madhahib-data.js', 'madhahib-origins.js', 'madhahib-imams.js', 'madhahib-usul.js', 'madhahib-masail.js', 'madhahib-spread.js', 'madhahib-follow.js', 'madhahib-sayings.js'],
            cards: (w) => {
                const M = w.MADHAHIB, said = (v) => typeof v === 'string' ? (/^[a-z]+:\S+$/.test(v) ? '' : v.replace(/\{\{\d+:[^}]*\}\}/g, '﴿…﴾').replace(/\[\[[^\]|]+\|([^\]]+)\]\]/g, '$1')) : Array.isArray(v) ? v.map(said) : v && typeof v === 'object' ? Object.values(v).map(said) : v;   // الآيات يجدها قسم القرآن
                const list = (tab, kind, l) => (l || []).flatMap(s => [{ id: `${tab}/${s.id}`, ar: s.ar, kind, body: said(s.b.filter(x => !x.card)) }, ...s.b.filter(x => x.card && x.id).map(x => ({ id: `${tab}/${x.id}`, ar: x.card, kind: s.ar, sum: x.sub, body: said(x.b) }))]);
                return [{ u: 'madhahib.html', id: 'madhahib-page', ar: 'المذاهب الأربعة', en: 'Four Schools', kind: 'مرجع', aka: ['الحنفي', 'المالكي', 'الشافعي', 'الحنبلي', 'الأئمة الأربعة'], sum: 'الأئمة والأصول والمسائل والانتشار، ومصدر كل قول تحته' },
                    ...M.imams.map(i => ({ id: 'imams/' + i.id, ar: i.ar, en: i.en, kind: 'إمام', aka: [i.full], sum: i.one, body: said([i.facts.map(f => f[1]), i.b]) })),
                    ...(M.masail || []).map(x => ({ id: 'masail/' + x.id, ar: x.ar, kind: 'مسألة خلافية', aka: x.aka, sum: M.schools.map(s => `${s.pl}: ${x.say[s.id].r}`).join('. '), body: said([x.say, x.d, x.why, x.agree, x.fat]) })),
                    ...list('origins', 'نشأة المذاهب', M.origins), ...list('usul', 'أصول المذاهب', M.usul), ...list('masail', 'أسباب الاختلاف', M.asbab), ...list('spread', 'انتشار المذاهب', M.spread), ...list('follow', 'اتباع المذهب', M.follow), ...list('sayings', 'ما قيل في الفقه والاختلاف', M.sayings),
                    ...(M.countries || []).map(c => ({ id: 'spread/' + c.id, ar: 'مذهب ' + c.ar, kind: 'مذهب البلد', sum: c.r, body: said([c.law, c.x]) }))];
            } },

        { key: 'saah', ar: 'ساعة مع الرحمن', en: 'Saah', group: 'islamic', page: 'saah.html', kind: 'محطة', html: 'saah.html',
            read: (html) => ({ dhikr: literal(html, 'const DHIKR = ', '\n};'), stations: literal(html, 'const STATIONS = ', '\n];') }),
            cards: (w) => w.stations.map(s => ({ id: 'station-' + s.id, ar: s.name, ...(w.dhikr[s.id] ? { sum: `${w.dhikr[s.id].length} من الأذكار والأدعية` } : {}), items: (w.dhikr[s.id] || []).map((x, i) => ({ id: `station-${s.id}-${i + 1}`, text: [x.t, x.s].filter(Boolean).join(JOIN) })) })) },

        { key: 'thawab', ar: 'المتجر الرابح', en: 'Thawab', group: 'islamic', page: 'thawab.html', kind: 'أبواب', html: 'thawab.html',
            read: (html) => ({ db: literal(html, 'let database = ', '\n        ];') }),
            cards: (w) => w.db.flatMap(c => [{ id: 'bab=' + c.title, ar: c.title, sum: c.sections.map(s => s.title).join('، ') },
                ...c.sections.map(s => ({ id: 'bab=' + c.title + '=' + s.title, ar: s.title, kind: 'باب في ' + c.title, body: s.hadiths.map(h => [h.text, h.narrator || '']) }))]) },

        // صورها أكبر من نصها كثيرًا، فيُحفظ نصها في الفهرس ولا تُحمّل الصفحة
        { key: 'mosques', ar: 'دليل المساجد التاريخية', en: 'Mosques Guide', group: 'islamic', page: 'guide.html', kind: 'مسجد', html: 'guide.html', inline: true,
            read: (html) => ({ list: html.replace(/data:[a-z]+\/[a-z+]+;base64,[A-Za-z0-9+/=]+/g, '').split('<!-- MOSQUE ').slice(1) }),
            cards: (w) => w.list.map(h => {
                const pick = (re) => [...h.matchAll(re)].map(m => untag(m[1])), info = pick(/class="info-value">([\s\S]*?)<\/span>/g), also = pick(/class="also-known-names">([\s\S]*?)<\/span>/g).flatMap(s => s.split('•').map(x => x.trim()));
                const ar = pick(/class="mosque-title">([\s\S]*?)<\/div>/g)[0];
                return { id: 'mosque-' + parseInt(h, 10), ar, aka: also, sum: info.join('. '), refs: ['city:madinah'], body: [info.join(JOIN), also.join(JOIN), ...pick(/class="section-text">([\s\S]*?)<\/p>/g), ...pick(/class="event-text">([\s\S]*?)<\/div>/g)] };
            }) }
    ];

    // بطاقة «ثروات» كل دولة لها نصيب معروف من معدن
    const riches = (b, M) => {
        const of = {}; if (b) b.items.filter(i => i.k === 'ores').forEach(o => ['p', 'r'].forEach(m => { const x = b.paint(o, m); if (x.mode && x.mode !== m) return; Object.entries(x.share).forEach(([iso, [f, t]]) => (of[iso] = of[iso] || []).push([f, `${t} من ${m === 'p' ? 'إنتاج' : 'احتياطي'} ${o.ar}`])); if (!x.mode) Object.keys(x.color).forEach(iso => (of[iso] = of[iso] || []).push([0, o.ar])); }));
        return Object.entries(of).filter(([iso]) => M.countries[iso]).map(([iso, l]) => ({ id: 'riches-' + iso, ref: M.countries[iso].t ? 'land:' + M.countries[iso].t : 'geo:riches-' + iso, ar: 'ثروات ' + M.countries[iso].ar, kind: 'معادن الدولة', sum: [...new Set(l.sort((x, y) => y[0] - x[0]).slice(0, 4).map(x => x[1]))].join('، ') }));
    };

    // بطاقات موضوع واحد في In Depth: أقسامه، ثم ما له رابط خاص من معجم وتقويم ودائرة وغيرها
    const topicCards = (t, d, surahs) => {
        const out = [], sub = 'في ' + t.ar, where = (k) => (d.sections.find(s => s.body.some(b => b[k])) || {}).id;
        const part = (id, ar, body, more) => out.push({ id: `${t.id}/${id}`, ar, kind: 'قسم ' + sub, body, quiet: 1, ...more });
        const says = {}; ((d.says || {}).items || []).forEach(x => { says[x.id] = { who: x.by, more: x.who, q: x.q, src: x.src, on: x.on, all: x.all, ctx: x.ctx, later: x.later, mean: x.mean, use: x.use }; });
        const real = (b) => typeof b === 'string' ? b : b.says ? b.says.map(id => says[id]).filter(Boolean) : b.map ? { ar: (b.map.marks || []).map(m => [m.ar, m.when || '', m.text || '']), areas: [...(b.map.areas || []), ...(b.map.routes || [])].map(a => [a.ar, a.text || '']), note: b.map.note }
            : b.table || b.compare ? (b.table || b.compare).rows : b.fig ? [b.fig.title, b.fig.note, (b.fig.parts || []).map(p => p.slice(1)), (b.fig.frames || []).map(f => [f.ar, f.text])] : b.pocket ? b.pocket.rules : b.verses ? [{ v: b.verses.lines.map(l => l.join('  ')).join('  '), by: b.verses.by, on: b.verses.on }]
                : b.quote ? [b.quote] : b.quiz ? b.quiz.items.map(x => [x.q, x.of[x.ok], x.why].join(' · ')) : b.bars || b.pairs || b.line ? [(b.bars || b.pairs || b.line).title, (b.bars || b.pairs || b.line).note] : b.sift || b.spread || b.lexicon || b.ayat || b.tally || b.calendar || b.wheel || b.reckon || b.scales || b.gauge || b.stride || b.board || b.roll ? null : b.lives ? [b.lives.title] : b;
        if (d.sum) part('sum', 'الخلاصة', d.sum); if (d.know) part('know', 'ما تعرفه، وما لا تعرفه', d.know.map(k => [k[0], k[1]].map(x => x.replace(/[.؟!]$/, '')).concat('')));
        d.sections.forEach(s => {
            const years = [], names = [];
            s.body.forEach(b => {
                if (b.timeline) b.timeline.forEach(x => years.push([[x[0], x[1] || ''].map(String), plain(x[2])]));
                if (b.people) b.people.forEach(p => { names.push([plain(p.ar), plain(p.role || p.text)]); if (p.life) years.push([p.life, plain(p.ar), 'l']); });
                if (b.battles) b.battles.forEach(x => { names.push([/^(معركة|غزوة|فتح|حصار|سقوط)/.test(x.ar) ? plain(x.ar) : 'معركة ' + plain(x.ar), plain(x.why)]); years.push([x.when, 'معركة ' + plain(x.ar)]); });
                if (b.says) b.says.forEach(id => { const x = (d.says.items || []).find(i => i.id === id); if (x) names.push([d.says.find ? plain(x.q).split(' ').slice(0, 14).join(' ') : plain(x.by), 'قول ' + sub]); });
            });
            part(s.id, s.ar, s.body.map(real), { years, names });
        });
        if (d.brief) part('brief', 'باختصار', d.brief);
        const item = (sec, key, ar, kind, more) => sec && out.push({ id: `${t.id}/${sec}=${String(key).toLowerCase()}`, ar: plain(ar), kind: `${kind} ${sub}`, ...more });
        if (d.lex) d.lex.items.forEach(x => item(where('lexicon'), plain(x.w), x.w, d.lex.kind || 'كلمة', { aka: [x.from, x.say].filter(Boolean).map(plain), sum: [x.now, x.from && `من ${x.from}`, x.mean].filter(Boolean).map(plain).join('. '), body: x }));
        if (d.places) d.places.items.forEach(x => { const [s, a] = x.at.split(':'); item(where('ayat'), x.at, `${surahs[s - 1]} ${a}`, 'آية', { sum: plain(x.mean), body: [x.plain, x.mean] }); });
        if (d.cal) d.cal.items.forEach(x => item(where('calendar'), x.id, x.ar, t.id === 'festivals' ? 'عيد' : 'موعد', { en: x.en, sum: plain([x.who, x.when, x.from].filter(Boolean).join('. ')), body: { ...x, on: 0, kind: 0, area: 0, move: 0 } }));
        if (d.wheel) d.wheel.items.forEach(x => item(where('wheel'), x.id, 'برج ' + x.ar, 'برج', { en: x.en, aka: [x.ar], sum: plain([x.when, x.from].filter(Boolean).join('. ')), body: { ...x, look: 0, tint: 0 } }));
        d.sections.forEach(s => s.body.forEach(b => { if (b.board) b.board.rows.forEach(x => item(s.id, x.id, x.ar, b.board.kind, { en: x.en, body: [plain(x.ar), ...x.cells], ...(b.board.quiet ? { quiet: 1 } : {}) })); }));
        // السجلات: أعمارها تُحسب في الصفحة، فلا تُكتب في الفهرس حتى لا يقدم
        d.sections.forEach(s => s.body.forEach(b => { if (b.roll) { const R = d.rolls[b.roll]; R.items.forEach(x => item(s.id, x.id, x.ar, R.kind, { en: x.en, sum: plain(`${x.sub}. ${x.tale || x.rows[0][1]}`), body: [plain(x.ar), x.sub, x.tale, x.link, ...x.rows.filter(r => r[1] !== '@hijri')] })); } }));
        ['scales', 'gauge'].forEach(k => { if (d[k]) d[k].items.forEach(x => item(where(k), x.id, x.ar, k === 'scales' ? 'محطة' : 'جرم', { sum: plain(x.say || x.size), body: x })); });
        return out;
    };

    const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    const HIJRI = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
    const yearText = (y) => y < 0 ? `${-y} ق.م` : `${y}م`;
    const dayName = (k) => { const [m, d] = k.split('-'); return `${d} ${MONTHS[m - 1]}`; };

    // في الفهرس رابط قصير، وهنا كامله
    const urlOf = (src, c) => encodeURI(c.u || `${src.page}#${c.id}`);
    // ما في نص البطاقة من روابط [[نوع:معرّف|...]]، بأسماء الأنواع الموحدة
    const TYPES = { emp: 'emp', city: 'city', btl: 'btl', trv: 'trv', go: 'exp', exp: 'exp', ppl: 'ppl', pope: 'pope', rev: 'rev', rel: 'rel', civ: 'civ', p: 'pope', r: 'rel', g: 'geo', geo: 'geo', t: 'city', land: 'land', col: 'land', c: 'land' };
    const linksIn = (node) => [...JSON.stringify(node ?? '').matchAll(LINK)].filter(m => TYPES[m[1]]).map(m => TYPES[m[1]] + ':' + (TYPES[m[1]] === 'land' ? slug(m[2]) : m[2]));

    const SITE = root.SEARCH_SITE = { SOURCES, fold, foldAll, bare, stem, core, plain, strip, texts, JOIN, yearsIn, slug, topicCards, MONTHS, HIJRI, yearText, dayName, urlOf, linksIn };
})(typeof window === 'undefined' ? globalThis : window);
