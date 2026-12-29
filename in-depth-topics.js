/* =====================================================================
   قائمة مواضيع قسم In Depth  ·  hejaili.com  ·  «ملفات معمّقة»
   ---------------------------------------------------------------------
   يقرأ هذا الملفَ كلٌّ من:
     • in-depth.html   لعرض البطاقات وفتح المواضيع
     • empires.html    لإظهار رابط «اقرأ الملف المعمّق» في بطاقة الدولة

   لإضافة موضوع:
     1. اكتب ملفه المستقل، مثل in-depth-tatars.js، على مثال in-depth-safavids.js
     2. أضف سطرًا واحدًا في TOPICS أدناه. ولا تُعدَّل الصفحة.
   ملف الموضوع لا يُحمّل إلا عند فتحه أو عند البحث.

   حقول السطر:
     id      الرابط المباشر: in-depth.html#safavids ، ولقسم فيه: in-depth.html#safavids/wars
     file    ملف الموضوع
     cat     التصنيف: history أو muslim أو culture أو science أو economy. ولا يظهر تصنيف بلا موضوع
     ar, en  العنوان، والاسم الإنجليزي في المسار أعلى الصفحة
     icon    رمز من Font Awesome
     hook    سطر يثير الاهتمام
     min     مدة القراءة بالدقائق: عدد كلمات الموضوع ÷ 190
     emp     id الدولة في empires-data.js، أو [ ... ] لأكثر من دولة (اختياري)

   ---------------------------------------------------------------------
   بنية ملف الموضوع:   IN_DEPTH.add({ id, sum, know, sections, brief })
     id        كما في القائمة
     sum       [ 5 أسطر ]                 الخلاصة
     know      [ [الشائع, الصحيح] ]       «ما تعرفه، وما لا تعرفه»، من 5 إلى 7
     sections  [ { id, ar, icon, body } ] الأقسام بترتيب القراءة، وid بالإنجليزية للرابط المباشر
     brief     [ 10 معلومات ]             «باختصار»
     ayah      [ الآية مضبوطة, موضعها ]   آية تُكتب بخط Amiri فوق عنوان الموضوع، بلا القوسين
     updated   "29 ديسمبر 2026م"         آخر تحديث، لموضوع تتغير أرقامه. يظهر تحت العنوان
     says      { by, items }              الأقوال، لمواضيع «قالوا» وحدها. وشرحها أدناه
     lex       { by, items, ... }         معجم فيه بحث وتصفية، لموضوع كثير المفردات. وشرحه أدناه
   كل جزء منها اختياري، وما لا يُكتب لا يظهر.

   body قائمة قطع تُعرض بترتيبها. النص المجرد فقرة، وغيره كائن فيه مفتاح واحد مما يلي:
     { h }         عنوان فرعي
     { list }      [ نقاط ]
     { steps }     [ [عنوان, نص] ]  مراحل مرقمة
     { story }     [عنوان, نص]  قصة قصيرة
     { note }      خلاف مهم أو تنبيه إلى أن الرقم تقدير، في سطر أو سطرين
     { nums }      [ [الرقم, معناه] ]  أرقام بارزة
     { bars }      { title, unit, rows: [ [الاسم, القيمة, ملاحظة] ] }  مقارنة بالأرقام
     { pairs }     { title, unit, of: ["الأوج", "اليوم"], rows: [ [الاسم, [القيمة, السنة], [القيمة, السنة], ملاحظة] ] }  قيمتان لكل اسم في زمنين
                   والأشرطة كلها بمقياس واحد، فلا يُجمع في رسم واحد ما تباعدت قيمه كثيرًا
     { line }      رسم خطي لقيم تتغير مع السنوات، كسعر عملة أو دخل فرد:
                   { title, unit, series: [ { ar, c: لون, pts: [ [السنة, القيمة], ... ] } ], log, note }
                     حتى 6 خطوط. وألوانها بهذا الترتيب، وقد فُحصت ليميزها من لا يفرق بين بعض الألوان:
                       #3f51c4  #d0562f  #1787a8  #b87a00  #8a3f9e  #14865a
                     pts   السنوات من الأقدم إلى الأحدث، ولا يلزم أن تتساوى المسافات بينها
                     unit  يُكتب بعد القيمة، مثل "دولار"
                     log   true إذا تباعدت القيم كثيرًا: كل خط أفقي عشرة أضعاف الذي تحته. ويُشرح ذلك للقارئ في note
                   ويظهر معه تلقائيًا: قيم كل سنة عند لمس الرسم، وإبراز خط واحد بالضغط على اسمه، وجدول بالأرقام
     { table }     { head: [ ... ], rows: [ [ ... ] ], title }  والعمود الأول عنوان الصف
     { compare }   { head: ["", الأول, الثاني], rows }  كالجدول، بأعمدة متساوية
     { battles }   [ { ar, link, when: [ميلادي, هجري], sides: [طرف, طرف], force, why, what, end, win } ]
                   win رقم الطرف المنتصر: 0 أو 1، أو null بلا حسم
     { timeline }  [ [التاريخ, الهجري, الحدث, عصر] ]  وعصر عنوان يظهر قبل الحدث (اختياري)
     { people }    [ { ar, role, life: [ميلادي, هجري], text, fact } ]
     { quote }     { q, by, on }  قول ثبتت نسبته، ومناسبته
     { verses }    { lines: [ [صدر, عجز] ], by, on }
     { proverbs }  [ [المثل, معناه أو قصته] ]
     { map }       { view: [غرب, جنوب, شرق, شمال], areas, border, marks, note }  على خارطة geography-map.js
                     areas   [ { ar, c: لون, ring: [ [طول, عرض] ], hatch, at: موضع الاسم, text } ]  والبحر يُقص منها تلقائيًا
                     lands   [ { ar, c: لون, iso: ["iq", "ly"] } ]  تلوين دول كاملة بحدودها الحالية، ورموزها كما في geography-map.js
                     border  { ar, pairs: [ ["ir","iq"] ] }  حد بين دولتين حاليتين يُبرز بخط
                     kinds   { مفتاح: [ الاسم, لون, "star" أو "diamond" أو "dot" ] }
                     marks   [ { ar, k: مفتاح من kinds, at: [طول, عرض], when, text, link } ]
                     routes  [ { ar, c: لون, by: [ [طول, عرض], ... ], text } ]  طرق بأسهم من أول محطة إلى آخرها، يُضغط اسمها فتظهر وحدها. حتى 6، بألوان line
     { fig }       رسم توضيحي بصيغة SVG، بإحدى صورتين. ومثاله in-depth-table-manners.js:
                     title, note   العنوان، وسطر يشرح الرسم. ولا يُترك رسم بلا الاثنين
                   رسم واحد:
                     svg     نص الرسم كاملًا، وفيه viewBox بلا width ولا height
                     max     أقصى عرض له بالبكسل (اختياري)
                     parts   [ [المعرّف, الاسم, الاسم بالإنجليزية, الشرح] ]  لرسم تُضغط قطعه فيظهر اسمها وشرحها (اختياري)
                             وكل قطعة في svg:  <g data-p="المعرّف"><rect class="spot" .../> شكلها </g>
                             وspot مستطيل خلفها يوسّع موضع اللمس، ويظهر لونه عند اختيارها
                   لوحات متتابعة، لخطوات أو مقارنة:
                     frames  [ { ar: عنوان اللوحة, svg, text } ]
                     w       أصغر عرض للوحة: 138 تجعلها اثنتين في صف الجوال، و200 فأكثر واحدة
                   الكتابة داخل الرسم قليلة وكبيرة وtext-anchor="middle"، وأي id فيه لا يتكرر في الموضوع. والشرح في text ليصله البحث و«قُطوف»
     { pocket }    { figs: [ { ar, svg } ], rules: [ قاعدة ] }  بطاقة تسعها شاشة الجوال: رسمان و12 سطرًا قصيرًا، نحو 40 حرفًا للسطر

   الأقوال: لموضوع كثير الأقوال يحتاج القارئ إلى تصفيتها، مثل in-depth-said-of-islam.js. يُكتب كل قول مرة واحدة في says:
     by      المعايير، وعددها وأسماؤها حسب الموضوع:
               { era: { ar: "العصر", of: { early: ["القرون الأولى"], ... } },
                 view: { ar: "الموقف", of: { fair: ["منصف", لون, رمز], ... } } }
             ما له لون يظهر شارة على البطاقة، ويصلح للرسم. وما ليس له لون يظهر كلمة، إلا إذا كُتب معه quiet: true
     items   [ { id, q, by, who, when: [ميلادي, هجري], src, on, all, ... } ]  ومع كل قول قيمته من كل معيار: era: "early", about: ["quran", "peace"]
               q نص القول · by قائله · who من هو · src أين ورد · on مناسبته · all موقفه العام
               واختياري: ctx سياقه وما انتقده أو مدحه مع ذلك · rank درجة الرواية · later ما حدث بعده
               sum: true  إذا كان q تلخيصًا لكلامه لا نصًا منه، فيُعرض بلا علامتي تنصيص
     ثم تُوضع في body بثلاث قطع:
       { says }      [ "id", "id" ]   بطاقات الأقوال في موضعها. ويُعرض كل قول في موضع واحد
       { sift }      { pick: [ "id", ... ] }   التصفية بكل المعايير، وتبدأ بالمختارة في pick. ومرة واحدة في الموضوع
       { spread }    { of: ["era", "view"], title }   أشرطة: صف لكل قيمة من الأول، مقسم بألوان الثاني. وتُحسب من الأقوال نفسها

   المعجم: لقائمة طويلة يبحث فيها القارئ، كالكلمات والمصطلحات والأعلام. ومثاله in-depth-words.js. تُكتب في lex:
     by      المعايير التي يُصفّى بها، وعددها وأسماؤها حسب الموضوع، كما في says:
               { dir: { ar: "الاتجاه", of: { out: ["خرجت", لون, رمز], in: [...] } },
                 lang: { ar: "اللغة", menu: true, of: { fa: ["الفارسية"], ... } } }
             الأصل أزرار. وmenu: true قائمة منسدلة، لمعيار كثير القيم. وما له لون يظهر شارة على البطاقة. وما لا كلمة فيه لا يظهر
     items   [ { w, say, now, from, fsay, mean, way, note, tag, ... } ]  ومع كل كلمة قيمتها من كل معيار: dir: "out", lang: "en"
               w الكلمة · say نطقها بالعربية · now معناها اليوم · from أصلها · fsay نطق الأصل · mean معناه الأصلي
               way [ "العربية", "اللاتينية", ... ] الطريق من الأقدم إلى الأحدث · note ملاحظة · tag عبارة قصيرة آخر البطاقة
             وكلها اختيارية إلا w وnow. وأولها أول ما يُعرض
     of      المعيار الذي يُكتب قبل المعنى في البطاقة، مثل "lang" (اختياري). وlead: { by: "dir", of: { out: "في", in: "من" } } حرف قبله
     unit    ["كلمة واحدة", "كلمتان", "كلمات", "كلمة"]  لعدّ النتائج. وhint أمثلة في خانة البحث
     ثم توضع في body بـ { lexicon: true }، مرة واحدة في الموضوع. ويُعرض منها 8 على الجوال و16 على الحاسوب، ثم «أظهر المزيد»
     البحث في كل حقول البطاقة، بلا التفات إلى الهمزات والتشكيل وعلامات الحروف اللاتينية. والكلمة نفسها أولًا، ثم أصلها، ثم معناها
     والرابط إلى كلمة: [[in:words/lexicon=سكر|النص]]. وكلماته تظهر في البحث العام أيضًا

   داخل النصوص:
     **نص**                 إبراز
     {{algebra}}             كلمة أجنبية، تُعزل فلا ينقلب ما حولها من أقواس وعلامات. ولا حاجة إليها لكلمة مفردة بين كلمات عربية
     [[emp:ottoman|النص]]    رابط إلى بطاقة. والأنواع:
         emp دولة · btl معركة · city مدينة · ppl شعب · pope بابا · rev ثورة · trv رحالة · exp رحلة اكتشاف
         rel دين أو مذهب في Religions
         land دولة حالية في Travel باسمها الإنجليزي، ولا تُربط دولة ليس لها صفحة هناك
         col  بطاقة الدولة في Colonization باسمها الإنجليزي أيضًا
         in موضع في هذا القسم: [[in:safavids/wars|النص]]
     يُربط الاسم عند أول ذكر له في القسم، وبعد التأكد من وجود بطاقته.

   قواعد الكتابة:
     • معلومات عامة واضحة تغني عن البحث في مكان آخر: القراءة ما يحتاجه الموضوع، حتى نحو 40 دقيقة، بلا حشو ولا تكرار، ولا نقاش أكاديمي.
     • جمل قصيرة، وسرد مدعوم بالقصص والأمثلة والأرقام، وصياغة خاصة لا منقولة.
     • يُتحقق من كل تاريخ واسم ورقم في الإنترنت، ولا يُعتمد على الذاكرة.
     • التاريخ بالميلادي ثم الهجري: 1514م (920هـ). وإذا وقعت السنة بين سنتين هجريتين كُتبت الأولى أو كلتاهما.
     • أعداد الجيوش والقتلى القديمة تقديرات، ويُذكر ذلك. والخلاف المهم في سطر.
     • الحياد في المسائل المذهبية والسياسية: يُذكر ما حدث كما هو، وتُنسب الأحكام إلى أصحابها.
     • لا يُذكر قول منسوب إلى أحد إلا بعد التحقق منه.
     • لا مراجع ولا مصادر، لا في الصفحة ولا في ملفات البيانات.
   ===================================================================== */

(function () {
    'use strict';

    const CATS = {
        history: { ar: "تاريخ ودول",       en: "History",      icon: "fa-landmark" },
        muslim:  { ar: "العالم الإسلامي",  en: "Muslim World", icon: "fa-mosque" },
        culture: { ar: "ثقافة",            en: "Culture",      icon: "fa-feather-pointed" },
        science: { ar: "علوم",             en: "Science",      icon: "fa-atom" },
        economy: { ar: "اقتصاد",           en: "Economy",      icon: "fa-coins" }
    };

    const TOPICS = [
        { id: "safavids", file: "in-depth-safavids.js", cat: "history", ar: "الدولة الصفوية", en: "Safavids", icon: "fa-crown", min: 30, emp: "safavid", hook: "طريقة صوفية أسسها شيخ شافعي، فصارت دولة شيعية غيّرت مذهب إيران إلى اليوم." },
        { id: "tatars", file: "in-depth-tatars.js", cat: "muslim", ar: "التتار المسلمون", en: "Muslim Tatars", icon: "fa-horse", min: 32, emp: ["golden-horde", "ilkhanate"], hook: "كيف أسلم أحفاد جنكيز خان بعد أن دمروا بغداد، وماذا صنعوا بعد إسلامهم؟" },
        { id: "minorities", file: "in-depth-minorities.js", cat: "muslim", ar: "الأقليات الإسلامية", en: "Muslim Minorities", icon: "fa-earth-asia", min: 42, hook: "كيف وصل الإسلام إلى بلاد لم يصبح أغلب أهلها مسلمين، وكيف حافظ المسلمون فيها على دينهم؟" },
        { id: "lost-lands", file: "in-depth-lost-lands.js", cat: "muslim", ar: "بلاد الإسلام المنسية", en: "Lost Lands of Islam", icon: "fa-monument", min: 39, emp: ["cordoba", "nasrid"], hook: "كيف زال الإسلام أو حكمه عن بلاد عاش فيها قرونًا، وماذا بقي منه؟" },
        { id: "missed-chance", file: "in-depth-missed-chance.js", cat: "muslim", ar: "الفرصة الضائعة", en: "The Missed Chance", icon: "fa-hourglass-half", min: 28, emp: ["aksum", "ethiopia"], hook: "بلاد اقتربت من الإسلام ولم تدخله." },
        { id: "apostates", file: "in-depth-apostates.js", cat: "muslim", ar: "المرتدون", en: "Apostates", icon: "fa-person-walking-arrow-right", min: 31, hook: "من أشهر الذين تركوا الإسلام وماتوا على ذلك، وما الذي دفعهم؟" },
        { id: "said-of-islam", file: "in-depth-said-of-islam.js", cat: "muslim", ar: "قالوا عن الإسلام", en: "What They Said of Islam", icon: "fa-quote-right", min: 37, hook: "أقوال غير المسلمين في الإسلام والنبي ﷺ، من قريش إلى اليوم." },
        { id: "nations-of-cross", file: "in-depth-nations-of-cross.js", cat: "history", ar: "أمم الصليب", en: "Nations of the Cross", icon: "fa-cross", min: 40, emp: ["byzantine", "holy-roman"], hook: "الكاثوليك والأرثوذكس والبروتستانت: ما فرّقهم، وما جرى بينهم من حروب." },
        { id: "faith-changers", file: "in-depth-faith-changers.js", cat: "history", ar: "البوالس", en: "Faith Changers", icon: "fa-shuffle", min: 40, hook: "الذين غيّروا الأديان والمذاهب" },
        { id: "renewers", file: "in-depth-renewers.js", cat: "muslim", ar: "المجددون", en: "The Renewers", icon: "fa-seedling", min: 43, hook: "الذين أحيوا الأديان من داخلها" },
        { id: "fortunes", file: "in-depth-fortunes.js", cat: "economy", ar: "الأيام دول", en: "Fortunes Turn", icon: "fa-scale-unbalanced-flip", min: 43, hook: "دول تبدّل حالها بين الغنى والفقر" },
        { id: "riba", file: "in-depth-riba.js", cat: "economy", ar: "الربا وخراب العالم", en: "Riba and Ruin", icon: "fa-percent", min: 36, hook: "كيف يكبر الدين بفائدة حتى يُسقط أسرة أو شركة أو دولة؟" },
        { id: "eve", file: "in-depth-eve.js", cat: "culture", ar: "حواء", en: "Eve", icon: "fa-person-dress", min: 49, hook: "المرأة عند الشعوب وفي الأديان والأمثال والشعر" },
        { id: "travel", file: "in-depth-travel.js", cat: "culture", ar: "سيروا في الأرض", en: "On Travel", icon: "fa-route", min: 46, hook: "السفر: تاريخه وفوائده وعيوبه وما قيل فيه" },
        { id: "table-manners", file: "in-depth-table-manners.js", cat: "culture", ar: "آداب المائدة", en: "Table Manners", icon: "fa-utensils", min: 32, hook: "إمساك الشوكة والسكين، وترتيب المائدة، وآداب المطاعم والدعوات" },
        { id: "lands", file: "in-depth-lands.js", cat: "culture", ar: "وصف البلدان", en: "Describing Lands", icon: "fa-tags", min: 38, hook: "ألقاب البلدان والمدن، وأشهر ما قيل في وصفها" },
        { id: "words", file: "in-depth-words.js", cat: "culture", ar: "الكلمات المهاجرة", en: "Migrating Words", icon: "fa-language", min: 28, hook: "كلمات عربية في لغات العالم، وكلمات أجنبية في العربية" },
        { id: "appearance", file: "in-depth-appearance.js", cat: "culture", ar: "خذوا زينتكم", en: "Good Appearance", icon: "fa-shirt", min: 42, hook: "أثر اللباس والزينة في الإنسان، ودليل عملي لحسن المظهر" },
        { id: "mahjar", file: "in-depth-mahjar.js", cat: "culture", ar: "شعراء المهجر", en: "Mahjar Poets", icon: "fa-feather", min: 47, hook: "أدباء العرب في الأمريكتين: حياتهم وشعرهم وأثرهم" }
    ];

    const loaded = {};
    window.IN_DEPTH = {
        cats: CATS, topics: TOPICS, loaded,
        byId: Object.fromEntries(TOPICS.map(t => [t.id, t])),
        add: (topic) => { loaded[topic.id] = topic; },
        ofEmpire: (id) => TOPICS.filter(t => [].concat(t.emp || []).includes(id)),
        link: (id, section) => 'in-depth.html#' + id + (section ? '/' + section : '')
    };
})();
