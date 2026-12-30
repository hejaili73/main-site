/* =====================================================================
   بيانات قسم Peoples  ·  hejaili.com  ·  «مناقب الشعوب ومثالبها»
   ---------------------------------------------------------------------
   يقرأ هذا الملفَ كلٌّ من:
     • peoples.html   لعرض البطاقات
     • travel.html    لتفعيل مربع Peoples في صفحة الدولة

   لإضافة شعب: أضف عنصرًا جديدًا في PEOPLES بالبنية نفسها.
     • id هو الرابط المباشر: peoples.html#persians
     • countries أسماء الدول كما في travel.html حرفيًا، ويجب أن تكون معرّفة في COUNTRIES.
     • يتفعّل المربع في travel.html متى اكتملت بطاقة شعب واحد مرتبط بالدولة (انظر isComplete).
     • أي خانة تُترك فارغة أو تُحذف لا تظهر في الصفحة.

   حقول الشعب:
     id, ar, en            التعريف
     old                   [ ... ]  الأسماء القديمة
     countries             [ ... ]  الدول الحالية (كما في travel.html)
     also                  دول أخرى لا بطاقة لها في travel.html (اختياري)
     note                  المقصود بالاسم في النصوص (اختياري)
     virtues, vices, notes [ نص ]   المناقب، المثالب، الطرائف والمشاهدات
     saidOf, saidBy        [ مثل ]  أمثال قيلت فيهم، أمثال من عندهم
     poems                 [ شعر ]

   حقول النص:
     a      مفتاح القائل من AUTHORS
     q      النص الحرفي (يظهر بين علامتي تنصيص، و… تعني حذفًا)
     s      التلخيص (يظهر موسومًا بأنه تلخيص)
     tr     true إذا كان q ترجمة، ومعه orig النص بلغته الأصلية إن توفر
     src    المصدر { book, ref, url }
     w      seen شاهد بنفسه · told نقل عن غيره · view حكم عام بلا مشاهدة
     attr   true إذا اختُلف في النسبة أو جاءت بالرواية (يظهر «منسوب إلى»)
     lead   عمّن يتكلم النص إذا لم يتضح منه (اختياري)
     ctx    سياق أثّر في الوصف: حرب أو منافسة أو عصبية (اختياري)
     y      سنة النص الميلادية للترتيب (وإلا فسنة القائل)، و1700 فما بعدها «حديث»

   حقول المثل:  p المثل · orig نصه بلغته · mean معناه · story قصته · from أصله وبلده · a راويه أو جامعه · src
   حقول الشعر:  lines [[صدر, عجز]] · a · type مدح/هجاء/فخر/وصف/رثاء · on المناسبة · words [[كلمة, معناها]] · tr ترجمة · src
   ===================================================================== */

(function () {
    'use strict';

    // ترتيب القارات كما في travel.html
    const CONTINENTS = [
        { name: "Asia & Oceania", icon: "fa-earth-asia",     color: "text-amber-500 bg-amber-50 border-amber-100" },
        { name: "Europe",         icon: "fa-earth-europe",   color: "text-blue-500 bg-blue-50 border-blue-100" },
        { name: "Africa",         icon: "fa-earth-africa",   color: "text-emerald-500 bg-emerald-50 border-emerald-100" },
        { name: "Americas",       icon: "fa-earth-americas", color: "text-rose-500 bg-rose-50 border-rose-100" }
    ];

    // الدول المرتبطة بشعوب مضافة: name و continent كما في travel.html
    const COUNTRIES = [
        { name: "Vietnam", ar: "فيتنام", iso: "vn", continent: "Asia & Oceania" },
        { name: "Thailand", ar: "تايلند", iso: "th", continent: "Asia & Oceania" },
        { name: "Philippines", ar: "الفلبين", iso: "ph", continent: "Asia & Oceania" },
        { name: "Malaysia", ar: "ماليزيا", iso: "my", continent: "Asia & Oceania" },
        { name: "Indonesia", ar: "إندونيسيا", iso: "id", continent: "Asia & Oceania" },
        { name: "Laos", ar: "لاوس", iso: "la", continent: "Asia & Oceania" },
        { name: "Brunei", ar: "بروناي", iso: "bn", continent: "Asia & Oceania" },
        { name: "Singapore", ar: "سنغافورة", iso: "sg", continent: "Asia & Oceania" },
        { name: "South Korea", ar: "كوريا الجنوبية", iso: "kr", continent: "Asia & Oceania" },
        { name: "Japan", ar: "اليابان", iso: "jp", continent: "Asia & Oceania" },
        { name: "China", ar: "الصين", iso: "cn", continent: "Asia & Oceania" },
        { name: "Hong Kong", ar: "هونغ كونغ", iso: "hk", continent: "Asia & Oceania" },
        { name: "Macau", ar: "ماكاو", iso: "mo", continent: "Asia & Oceania" },
        { name: "Nepal", ar: "نيبال", iso: "np", continent: "Asia & Oceania" },
        { name: "Bhutan", ar: "بوتان", iso: "bt", continent: "Asia & Oceania" },
        { name: "Maldives", ar: "المالديف", iso: "mv", continent: "Asia & Oceania" },
        { name: "Sri Lanka", ar: "سريلانكا", iso: "lk", continent: "Asia & Oceania" },
        { name: "India", ar: "الهند", iso: "in", continent: "Asia & Oceania" },
        { name: "Australia", ar: "أستراليا", iso: "au", continent: "Asia & Oceania" },
        { name: "New Zealand", ar: "نيوزيلندا", iso: "nz", continent: "Asia & Oceania" },
        { name: "Fiji", ar: "فيجي", iso: "fj", continent: "Asia & Oceania" },
        { name: "Tajikistan", ar: "طاجيكستان", iso: "tj", continent: "Asia & Oceania" },
        { name: "Kazakhstan", ar: "كازاخستان", iso: "kz", continent: "Asia & Oceania" },
        { name: "Uzbekistan", ar: "أوزبكستان", iso: "uz", continent: "Asia & Oceania" },
        { name: "Kyrgyzstan", ar: "قيرغيزستان", iso: "kg", continent: "Asia & Oceania" },
        { name: "Azerbaijan", ar: "أذربيجان", iso: "az", continent: "Asia & Oceania" },
        { name: "Georgia", ar: "جورجيا", iso: "ge", continent: "Asia & Oceania" },
        { name: "Armenia", ar: "أرمينيا", iso: "am", continent: "Asia & Oceania" },
        { name: "Kuwait", ar: "الكويت", iso: "kw", continent: "Asia & Oceania" },
        { name: "Oman", ar: "عُمان", iso: "om", continent: "Asia & Oceania" },
        { name: "Bahrain", ar: "البحرين", iso: "bh", continent: "Asia & Oceania" },
        { name: "Qatar", ar: "قطر", iso: "qa", continent: "Asia & Oceania" },
        { name: "United Arab Emirates", ar: "الإمارات", iso: "ae", continent: "Asia & Oceania" },
        { name: "Saudi Arabia", ar: "السعودية", iso: "sa", continent: "Asia & Oceania" },
        { name: "Jordan", ar: "الأردن", iso: "jo", continent: "Asia & Oceania" },
        { name: "Lebanon", ar: "لبنان", iso: "lb", continent: "Asia & Oceania" },
        { name: "Syria", ar: "سوريا", iso: "sy", continent: "Asia & Oceania" },
        { name: "Turkey", ar: "تركيا", iso: "tr", continent: "Asia & Oceania" },
        { name: "Iraq", ar: "العراق", iso: "iq", continent: "Asia & Oceania" },
        { name: "Iran", ar: "إيران", iso: "ir", continent: "Asia & Oceania" },
        { name: "Yemen", ar: "اليمن", iso: "ye", continent: "Asia & Oceania" },
        { name: "Spain", ar: "إسبانيا", iso: "es", continent: "Europe" },
        { name: "United Kingdom", ar: "المملكة المتحدة", iso: "gb", continent: "Europe" },
        { name: "Ireland", ar: "إيرلندا", iso: "ie", continent: "Europe" },
        { name: "France", ar: "فرنسا", iso: "fr", continent: "Europe" },
        { name: "Germany", ar: "ألمانيا", iso: "de", continent: "Europe" },
        { name: "Italy", ar: "إيطاليا", iso: "it", continent: "Europe" },
        { name: "Greece", ar: "اليونان", iso: "gr", continent: "Europe" },
        { name: "Netherlands", ar: "هولندا", iso: "nl", continent: "Europe" },
        { name: "Belgium", ar: "بلجيكا", iso: "be", continent: "Europe" },
        { name: "Denmark", ar: "الدنمارك", iso: "dk", continent: "Europe" },
        { name: "Norway", ar: "النرويج", iso: "no", continent: "Europe" },
        { name: "Finland", ar: "فنلندا", iso: "fi", continent: "Europe" },
        { name: "Sweden", ar: "السويد", iso: "se", continent: "Europe" },
        { name: "Portugal", ar: "البرتغال", iso: "pt", continent: "Europe" },
        { name: "Austria", ar: "النمسا", iso: "at", continent: "Europe" },
        { name: "Slovakia", ar: "سلوفاكيا", iso: "sk", continent: "Europe" },
        { name: "Slovenia", ar: "سلوفينيا", iso: "si", continent: "Europe" },
        { name: "Czech Republic", ar: "التشيك", iso: "cz", continent: "Europe" },
        { name: "Hungary", ar: "المجر", iso: "hu", continent: "Europe" },
        { name: "Serbia", ar: "صربيا", iso: "rs", continent: "Europe" },
        { name: "Croatia", ar: "كرواتيا", iso: "hr", continent: "Europe" },
        { name: "Albania", ar: "ألبانيا", iso: "al", continent: "Europe" },
        { name: "Bosnia", ar: "البوسنة", iso: "ba", continent: "Europe" },
        { name: "Bulgaria", ar: "بلغاريا", iso: "bg", continent: "Europe" },
        { name: "North Macedonia", ar: "مقدونيا الشمالية", iso: "mk", continent: "Europe" },
        { name: "Poland", ar: "بولندا", iso: "pl", continent: "Europe" },
        { name: "Moldova", ar: "مولدوفا", iso: "md", continent: "Europe" },
        { name: "Luxembourg", ar: "لوكسمبورغ", iso: "lu", continent: "Europe" },
        { name: "Lithuania", ar: "ليتوانيا", iso: "lt", continent: "Europe" },
        { name: "Liechtenstein", ar: "ليختنشتاين", iso: "li", continent: "Europe" },
        { name: "Latvia", ar: "لاتفيا", iso: "lv", continent: "Europe" },
        { name: "Iceland", ar: "آيسلندا", iso: "is", continent: "Europe" },
        { name: "Montenegro", ar: "الجبل الأسود", iso: "me", continent: "Europe" },
        { name: "Malta", ar: "مالطا", iso: "mt", continent: "Europe" },
        { name: "Andorra", ar: "أندورا", iso: "ad", continent: "Europe" },
        { name: "Belarus", ar: "بيلاروسيا", iso: "by", continent: "Europe" },
        { name: "Russia", ar: "روسيا", iso: "ru", continent: "Europe" },
        { name: "Romania", ar: "رومانيا", iso: "ro", continent: "Europe" },
        { name: "Estonia", ar: "إستونيا", iso: "ee", continent: "Europe" },
        { name: "Cyprus", ar: "قبرص", iso: "cy", continent: "Europe" },
        { name: "Switzerland", ar: "سويسرا", iso: "ch", continent: "Europe" },
        { name: "Egypt", ar: "مصر", iso: "eg", continent: "Africa" },
        { name: "Tunisia", ar: "تونس", iso: "tn", continent: "Africa" },
        { name: "Algeria", ar: "الجزائر", iso: "dz", continent: "Africa" },
        { name: "Morocco", ar: "المغرب", iso: "ma", continent: "Africa" },
        { name: "Mauritania", ar: "موريتانيا", iso: "mr", continent: "Africa" },
        { name: "Senegal", ar: "السنغال", iso: "sn", continent: "Africa" },
        { name: "Kenya", ar: "كينيا", iso: "ke", continent: "Africa" },
        { name: "Tanzania", ar: "تنزانيا", iso: "tz", continent: "Africa" },
        { name: "Ethiopia", ar: "إثيوبيا", iso: "et", continent: "Africa" },
        { name: "South Africa", ar: "جنوب أفريقيا", iso: "za", continent: "Africa" },
        { name: "Uganda", ar: "أوغندا", iso: "ug", continent: "Africa" },
        { name: "Comoros", ar: "جزر القمر", iso: "km", continent: "Africa" },
        { name: "Zimbabwe", ar: "زيمبابوي", iso: "zw", continent: "Africa" },
        { name: "Zambia", ar: "زامبيا", iso: "zm", continent: "Africa" },
        { name: "Namibia", ar: "ناميبيا", iso: "na", continent: "Africa" },
        { name: "Botswana", ar: "بوتسوانا", iso: "bw", continent: "Africa" },
        { name: "Mozambique", ar: "موزمبيق", iso: "mz", continent: "Africa" },
        { name: "Madagascar", ar: "مدغشقر", iso: "mg", continent: "Africa" },
        { name: "Ghana", ar: "غانا", iso: "gh", continent: "Africa" },
        { name: "Burkina Faso", ar: "بوركينا فاسو", iso: "bf", continent: "Africa" },
        { name: "Cote d'Ivoire", ar: "ساحل العاج", iso: "ci", continent: "Africa" },
        { name: "Cameroon", ar: "الكاميرون", iso: "cm", continent: "Africa" },
        { name: "Nigeria", ar: "نيجيريا", iso: "ng", continent: "Africa" },
        { name: "Niger", ar: "النيجر", iso: "ne", continent: "Africa" },
        { name: "Angola", ar: "أنغولا", iso: "ao", continent: "Africa" },
        { name: "Benin", ar: "بنين", iso: "bj", continent: "Africa" },
        { name: "Guinea", ar: "غينيا", iso: "gn", continent: "Africa" },
        { name: "Guinea-Bissau", ar: "غينيا بيساو", iso: "gw", continent: "Africa" },
        { name: "Mauritius", ar: "موريشيوس", iso: "mu", continent: "Africa" },
        { name: "Djibouti", ar: "جيبوتي", iso: "dj", continent: "Africa" },
        { name: "Central Africa", ar: "أفريقيا الوسطى", iso: "cf", continent: "Africa" },
        { name: "Gabon", ar: "الغابون", iso: "ga", continent: "Africa" },
        { name: "Chad", ar: "تشاد", iso: "td", continent: "Africa" },
        { name: "The Gambia", ar: "غامبيا", iso: "gm", continent: "Africa" },
        { name: "Sierra Leone", ar: "سيراليون", iso: "sl", continent: "Africa" },
        { name: "Congo", ar: "الكونغو", iso: "cg", continent: "Africa" },
        { name: "Canada", ar: "كندا", iso: "ca", continent: "Americas" },
        { name: "Mexico", ar: "المكسيك", iso: "mx", continent: "Americas" },
        { name: "United States", ar: "الولايات المتحدة", iso: "us", continent: "Americas" },
        { name: "Brazil", ar: "البرازيل", iso: "br", continent: "Americas" },
        { name: "Argentina", ar: "الأرجنتين", iso: "ar", continent: "Americas" },
        { name: "Cuba", ar: "كوبا", iso: "cu", continent: "Americas" },
        { name: "Jamaica", ar: "جامايكا", iso: "jm", continent: "Americas" },
        { name: "Haiti", ar: "هايتي", iso: "ht", continent: "Americas" },
        { name: "The Bahamas", ar: "جزر الباهاما", iso: "bs", continent: "Americas" },
        { name: "Costa Rica", ar: "كوستاريكا", iso: "cr", continent: "Americas" },
        { name: "Guatemala", ar: "غواتيمالا", iso: "gt", continent: "Americas" },
        { name: "Nicaragua", ar: "نيكاراغوا", iso: "ni", continent: "Americas" },
        { name: "Honduras", ar: "هندوراس", iso: "hn", continent: "Americas" },
        { name: "Peru", ar: "بيرو", iso: "pe", continent: "Americas" },
        { name: "Chile", ar: "تشيلي", iso: "cl", continent: "Americas" },
        { name: "Colombia", ar: "كولومبيا", iso: "co", continent: "Americas" },
        { name: "Ecuador", ar: "الإكوادور", iso: "ec", continent: "Americas" },
        { name: "Bolivia", ar: "بوليفيا", iso: "bo", continent: "Americas" },
        { name: "Venezuela", ar: "فنزويلا", iso: "ve", continent: "Americas" },
        { name: "Uruguay", ar: "الأوروغواي", iso: "uy", continent: "Americas" },
        { name: "Paraguay", ar: "باراغواي", iso: "py", continent: "Americas" },
        { name: "Suriname", ar: "سورينام", iso: "sr", continent: "Americas" },
        { name: "Dominican Republic", ar: "جمهورية الدومينيكان", iso: "do", continent: "Americas" },
        { name: "Barbados", ar: "بربادوس", iso: "bb", continent: "Americas" },
        { name: "Panama", ar: "بنما", iso: "pa", continent: "Americas" },
        { name: "Guyana", ar: "غيانا", iso: "gy", continent: "Americas" }
    ];

    // القائلون: date تاريخ الوفاة أو العصر كما يظهر، و y سنة ميلادية للترتيب، و f للمؤنث، و hide لإخفائه من قائمة القائلين
    const AUTHORS = {
        herodotus:  { ar: "هيرودوت", date: "ت نحو 425 ق.م", y: -425, who: "مؤرخ ورحالة يوناني" },
        adi:        { ar: "عدي بن زيد العبادي", date: "جاهلي", y: 590, who: "شاعر من الحيرة، عمل في بلاط كسرى" },
        amr:        { ar: "عمرو بن العاص", date: "ت 43هـ", y: 663, who: "صحابي، فاتح مصر" },
        ibnamr:     { ar: "عبد الله بن عمرو بن العاص", date: "ت 65هـ", y: 684, who: "صحابي، سكن مصر" },
        qirriyya:   { ar: "ابن القِرِّيّة", date: "ت 84هـ", y: 703, who: "خطيب أعرابي في عصر الحجاج" },
        nasr:       { ar: "نصر بن سيّار", date: "ت 131هـ", y: 748, who: "آخر ولاة بني أمية على خراسان" },
        muqaffa:    { ar: "ابن المقفّع", date: "ت 142هـ", y: 759, who: "كاتب فارسي الأصل" },
        yazid:      { ar: "يزيد بن مزيد الشيباني", date: "ت 185هـ", y: 801, who: "قائد عباسي" },
        abunuwas:   { ar: "أبو نواس", date: "ت نحو 198هـ", y: 814, who: "شاعر عباسي" },
        thumama:    { ar: "ثمامة بن أشرس", date: "ت 213هـ", y: 828, who: "متكلم معتزلي" },
        sulayman:   { ar: "سليمان التاجر", date: "رحلته نحو 237هـ", y: 851, who: "تاجر سافر إلى الهند والصين" },
        asla:       { ar: "أبو الأصلع الهندي", date: "قبل 255هـ", y: 855, who: "شاعر هندي بالعربية" },
        dibil:      { ar: "دِعبل الخزاعي", date: "ت 246هـ", y: 860, who: "شاعر عباسي هجّاء" },
        anon:       { ar: "شاعر مجهول", date: "عصر المستعين، نحو 251هـ", y: 865, who: "لم يُسمَّ في المصدر" },
        jahiz:      { ar: "الجاحظ", date: "ت 255هـ", y: 868, who: "أديب بصري" },
        ibnqutayba: { ar: "ابن قتيبة", date: "ت 276هـ", y: 889, who: "أديب ومحدّث" },
        ibnrumi:    { ar: "ابن الرومي", date: "ت 283هـ", y: 896, who: "شاعر عباسي رومي الأصل" },
        buhturi:    { ar: "البحتري", date: "ت 284هـ", y: 897, who: "شاعر عباسي" },
        harun:      { ar: "هارون بن يحيى", date: "أواخر القرن 3هـ", y: 900, who: "أسير مسلم في القسطنطينية" },
        ibnfadlan:  { ar: "ابن فضلان", date: "رحلته 309هـ", y: 921, who: "رسول المقتدر إلى ملك الصقالبة" },
        mutanabbi:  { ar: "المتنبي", date: "ت 354هـ", y: 965, who: "شاعر" },
        abufiras:   { ar: "أبو فراس الحمداني", date: "ت 357هـ", y: 968, who: "أمير وشاعر، أسره الروم" },
        ibnfaqih:   { ar: "ابن الفقيه الهمذاني", date: "ت نحو 365هـ", y: 975, who: "جغرافي" },
        sukkari:    { ar: "أبو الفضل السكّري المروزي", date: "القرن 4هـ", y: 985, who: "شاعر نقل أمثال الفرس إلى العربية" },
        maqdisi:    { ar: "المقدسي البشاري", date: "ت نحو 380هـ", y: 990, who: "جغرافي ورحالة" },
        ferdowsi:   { ar: "الفردوسي", date: "ت نحو 411هـ", y: 1020, who: "شاعر فارسي، صاحب الشاهنامه" },
        tawhidi:    { ar: "أبو حيان التوحيدي", date: "ت 414هـ", y: 1023, who: "أديب" },
        mihyar:     { ar: "مهيار الديلمي", date: "ت 428هـ", y: 1037, who: "شاعر فارسي الأصل" },
        thaalibi:   { ar: "الثعالبي", date: "ت 429هـ", y: 1038, who: "أديب نيسابوري" },
        biruni:     { ar: "البيروني", date: "ت 440هـ", y: 1048, who: "عالم أقام في الهند وتعلم لغتها" },
        kashgari:   { ar: "محمود الكاشغري", date: "القرن 5هـ", y: 1077, who: "لغوي تركي" },
        maydani:    { ar: "الميداني", date: "ت 518هـ", y: 1124, who: "جامع الأمثال" },
        abusalt:    { ar: "أبو الصلت الأندلسي", date: "ت 529هـ", y: 1134, who: "أديب وطبيب أقام في مصر" },
        idrisi:     { ar: "الإدريسي", date: "ت 560هـ", y: 1165, who: "جغرافي" },
        baghdadi:   { ar: "عبد اللطيف البغدادي", date: "ت 629هـ", y: 1231, who: "طبيب أقام في مصر" },
        ibnbattuta: { ar: "ابن بطوطة", date: "ت 770هـ، وقيل 779هـ", y: 1369, who: "رحالة" },
        ibnkhaldun: { ar: "ابن خلدون", date: "ت 808هـ", y: 1406, who: "مؤرخ، سكن القاهرة" },
        maqrizi:    { ar: "المقريزي", date: "ت 845هـ", y: 1442, who: "مؤرخ مصري" },
        abshihi:    { ar: "الأبشيهي", date: "ت نحو 850هـ", y: 1446, who: "أديب مصري" },
        montagu:    { f: true, ar: "الليدي ماري مونتاغو", date: "ت 1762م", y: 1762, who: "زوجة سفير بريطانيا لدى العثمانيين" },
        malcolm:    { ar: "جون مالكوم", date: "ت 1833م", y: 1833, who: "مبعوث بريطاني إلى إيران" },
        macaulay:   { ar: "ماكولي", date: "ت 1859م", y: 1859, who: "مؤرخ وسياسي بريطاني" },
        lane:       { ar: "إدوارد لين", date: "ت 1876م", y: 1876, who: "مستشرق أقام في القاهرة" },
        muller:     { ar: "ماكس مولر", date: "ت 1900م", y: 1900, who: "عالم سنسكريتية ألماني" },
        lecky:      { ar: "وليم ليكي", date: "ت 1903م", y: 1903, who: "مؤرخ إيرلندي" },
        yaziji:     { ar: "إبراهيم اليازجي", date: "ت 1906م", y: 1906, who: "لغوي وشاعر لبناني" },
        deamicis:   { ar: "إدموندو دي أميتشيس", date: "ت 1908م", y: 1908, who: "أديب ورحالة إيطالي" },
        twain:      { ar: "مارك توين", date: "ت 1910م", y: 1910, who: "أديب أمريكي" },
        elias:      { ar: "إدوار إلياس", date: "ت 1923م", y: 1923, who: "رحالة" },
        bell:       { f: true, ar: "جيرترود بل", date: "ت 1926م", y: 1926, who: "رحالة بريطانية" },
        blunt:      { f: true, ar: "فاني بلنت", date: "ت 1926م", y: 1926, who: "زوجة قنصل بريطاني، أقامت في الدولة العثمانية" },
        bustani:    { ar: "يوسف البستاني", date: "نُشر كتابه 1912م", y: 1912, who: "جامع أمثال" },
        taymur:     { ar: "أحمد تيمور باشا", date: "ت 1930م", y: 1930, who: "أديب مصري، جامع الأمثال العامية" },
        lebon:      { ar: "غوستاف لوبون", date: "ت 1931م", y: 1931, who: "طبيب ومؤرخ فرنسي" },
        shawqi:     { ar: "أحمد شوقي", date: "ت 1932م", y: 1932, who: "شاعر مصري" },
        ahmadamin:  { ar: "أحمد أمين", date: "ت 1954م", y: 1954, who: "أديب ومؤرخ مصري" },
        yaqut:      { ar: "ياقوت الحموي", date: "ت 626هـ", y: 1229, who: "جغرافي وأديب" },
        nabi:       { ar: "النبي ﷺ", date: "", y: 632, who: "حديث نبوي", hide: true },
        numan:      { ar: "النعمان بن المنذر", date: "جاهلي", y: 600, who: "ملك الحيرة" },
        kisra:      { ar: "كسرى", date: "قبل الإسلام", y: 599, who: "ملك الفرس" },
        hajjaj:     { ar: "الحجاج بن يوسف", date: "ت 95هـ", y: 714, who: "والي العراق" },
        nasir:      { ar: "ناصر خسرو", date: "ت 481هـ", y: 1088, who: "رحالة فارسي" },
        ibnjubayr:  { ar: "ابن جبير", date: "ت 614هـ", y: 1217, who: "رحالة أندلسي" },
        burckhardt: { ar: "يوهان بوركهارت", date: "ت 1817م", y: 1817, who: "رحالة سويسري" },
        burton:     { ar: "ريتشارد بيرتون", date: "ت 1890م", y: 1890, who: "رحالة بريطاني" },
        meakin:     { ar: "بادجت ميكن", date: "ت 1906م", y: 1906, who: "كاتب بريطاني أقام في المغرب" },
        richardson: { ar: "جيمس ريتشاردسون", date: "ت 1851م", y: 1851, who: "رحالة بريطاني" },
        shaer:      { ar: "شاعر لم يُسمَّ", date: "قبل 626هـ", y: 1220, who: "أورده ياقوت", hide: true },
        qazwini:    { ar: "القزويني", date: "ت 682هـ", y: 1283, who: "جغرافي" },
        bakri:      { ar: "أبو عبيد البكري", date: "ت 487هـ", y: 1094, who: "جغرافي أندلسي" },
        yaqub:      { ar: "إبراهيم بن يعقوب الطرطوشي", date: "القرن 4هـ", y: 966, who: "تاجر أندلسي رحل إلى أوروبا" },
        usama:      { ar: "أسامة بن منقذ", date: "ت 584هـ", y: 1188, who: "أمير وفارس من شيزر" },
        masudi:     { ar: "المسعودي", date: "ت 346هـ", y: 957, who: "مؤرخ ورحالة" },
        park:       { ar: "منغو بارك", date: "ت 1806م", y: 1806, who: "رحالة اسكتلندي" },
        kingsley:   { ar: "ماري كنغسلي", date: "ت 1900م", y: 1900, who: "رحالة بريطانية", f: true },
        livingstone: { ar: "ديفيد لفنغستون", date: "ت 1873م", y: 1873, who: "رحالة ومبشر اسكتلندي" },
        speke:      { ar: "جون سبيك", date: "ت 1864م", y: 1864, who: "رحالة بريطاني" },
        harris:     { ar: "وليم هاريس", date: "ت 1848م", y: 1848, who: "مبعوث بريطاني إلى الحبشة" },
        lobo:       { ar: "جيرونيمو لوبو", date: "ت 1678م", y: 1678, who: "مبشر برتغالي" },
        pfeiffer:   { ar: "إيدا فايفر", date: "ت 1858م", y: 1858, who: "رحالة نمساوية", f: true },
        matthews:   { ar: "ت. ماثيوز", date: "نُشر كتابه 1904م", y: 1904, who: "مبشر بريطاني" },
        monteiro:   { ar: "يواكيم مونتيرو", date: "ت 1878م", y: 1878, who: "مهندس تعدين أقام في أنغولا" },
        huish:      { ar: "روبرت هيوش", date: "ت 1850م", y: 1850, who: "جامع رحلات بريطاني" },
        haggard:    { ar: "رايدر هاغارد", date: "ت 1925م", y: 1925, who: "أديب بريطاني عمل في جنوب أفريقيا" },
        polo:       { ar: "ماركو بولو", date: "ت 1324م", y: 1324, who: "رحالة بندقي" },
        burnes:     { ar: "ألكسندر بيرنز", date: "ت 1841م", y: 1841, who: "رحالة وضابط بريطاني" },
        huc:        { ar: "إيفاريست هوك", date: "ت 1860م", y: 1860, who: "مبشر ورحالة فرنسي" },
        smith:      { ar: "آرثر سميث", date: "ت 1932م", y: 1932, who: "مبشر أمريكي أقام في الصين" },
        giles:      { ar: "هربرت جايلز", date: "ت 1935م", y: 1935, who: "عالم بالصينيات، قنصل بريطاني" },
        bird:       { ar: "إيزابيلا بيرد", date: "ت 1904م", y: 1904, who: "رحالة بريطانية", f: true },
        hamilton:   { ar: "فرنسيس هاملتون", date: "ت 1829م", y: 1829, who: "طبيب اسكتلندي زار نيبال" },
        hearn:      { ar: "لافكاديو هيرن", date: "ت 1904م", y: 1904, who: "أديب أقام في اليابان" },
        underwood:  { ar: "ليلياس أندروود", date: "ت 1921م", y: 1921, who: "طبيبة ومبشرة أمريكية في كوريا", f: true },
        hafiz:      { ar: "حافظ إبراهيم", date: "ت 1932م", y: 1932, who: "شاعر مصري" },
        landor:     { ar: "سافج لاندور", date: "ت 1924م", y: 1924, who: "رسام ورحالة بريطاني" },
        wallace:    { ar: "ألفرد والاس", date: "ت 1913م", y: 1913, who: "عالم طبيعة بريطاني" },
        barbosa:    { ar: "دوارتي باربوسا", date: "ت 1521م", y: 1521, who: "رحالة برتغالي" },
        comyn:      { ar: "توماس دي كومين", date: "كتب سنة 1810م", y: 1810, who: "إسباني عمل في الفلبين" },
        wilkes:     { ar: "تشارلز ويلكس", date: "ت 1877م", y: 1877, who: "ضابط بحري أمريكي" },
        rizal:      { ar: "خوسيه ريزال", date: "ت 1896م", y: 1896, who: "أديب ووطني فلبيني" },
        finlayson:  { ar: "جورج فنلايسون", date: "ت 1823م", y: 1823, who: "طبيب البعثة البريطانية إلى سيام" },
        cort:       { ar: "ماري كورت", date: "نُشر كتابها 1886م", y: 1886, who: "مبشرة أمريكية أقامت في سيام", f: true },
        mouhot:     { ar: "هنري موهو", date: "ت 1861م", y: 1861, who: "رحالة فرنسي" },
        knox:       { ar: "روبرت نوكس", date: "ت 1720م", y: 1720, who: "بحار إنجليزي أُسر في سيلان" },
        cook:       { ar: "جيمس كوك", date: "ت 1779م", y: 1779, who: "بحار ومستكشف إنجليزي" },
        thomson:    { ar: "بازل تومسون", date: "ت 1939م", y: 1939, who: "موظف بريطاني في فيجي" },
        caesar:     { ar: "يوليوس قيصر", date: "ت 44 ق.م", y: -44, who: "قائد روماني" },
        tacitus:    { ar: "تاسيتوس", date: "ت نحو 120م", y: 120, who: "مؤرخ روماني" },
        maqqari:    { ar: "المقّري التلمساني", date: "ت 1041هـ", y: 1631, who: "مؤرخ الأندلس" },
        shidyaq:    { ar: "أحمد فارس الشدياق", date: "ت 1887م", y: 1887, who: "أديب لبناني أقام في مالطة وأوروبا" },
        smollett:   { ar: "توبياس سموليت", date: "ت 1771م", y: 1771, who: "روائي اسكتلندي" },
        voltaire:   { ar: "فولتير", date: "ت 1778م", y: 1778, who: "أديب فرنسي" },
        emerson:    { ar: "رالف إمرسون", date: "ت 1882م", y: 1882, who: "كاتب أمريكي" },
        young:      { ar: "آرثر يونغ", date: "ت 1820م", y: 1820, who: "كاتب إنجليزي في الزراعة" },
        thackeray:  { ar: "وليم ثاكري", date: "ت 1863م", y: 1863, who: "روائي إنجليزي" },
        tynan:      { ar: "كاثرين تينان", date: "ت 1931م", y: 1931, who: "أديبة إيرلندية", f: true },
        bohn:       { ar: "هنري بون", date: "ت 1884م", y: 1884, who: "جامع أمثال الأمم" },
        kelly:      { ar: "والتر كيلي", date: "نُشر كتابه 1859م", y: 1859, who: "جامع أمثال الأمم" },
        gerard:     { ar: "إميلي جيرارد", date: "ت 1905م", y: 1905, who: "أديبة اسكتلندية أقامت في ترانسلفانيا", f: true },
        ibnrusta:   { ar: "ابن رسته", date: "ت نحو 300هـ", y: 912, who: "جغرافي" },
        dickens:    { ar: "تشارلز ديكنز", date: "ت 1870م", y: 1870, who: "روائي إنجليزي" },
        howells:    { ar: "وليم هاولز", date: "ت 1920م", y: 1920, who: "أديب أمريكي، قنصل في البندقية" },
        borrow:     { ar: "جورج بورو", date: "ت 1881م", y: 1881, who: "رحالة ومبشر إنجليزي" },
        beckford:   { ar: "وليم بكفورد", date: "ت 1844م", y: 1844, who: "أديب إنجليزي" },
        hough:      { ar: "ب. م. هوف", date: "نُشر كتابه 1901م", y: 1901, who: "كاتب أقام في هولندا" },
        omond:      { ar: "جورج أوموند", date: "ت 1929م", y: 1929, who: "كاتب اسكتلندي" },
        wollstonecraft: { ar: "ماري وولستونكرافت", date: "ت 1797م", y: 1797, who: "كاتبة إنجليزية", f: true },
        thomson2:   { ar: "م. بيرسون تومسون", date: "طبعة 1921م", y: 1921, who: "صاحب كتاب عن الدنمارك" },
        taylor:     { ar: "بايارد تايلور", date: "ت 1878م", y: 1878, who: "أديب ورحالة أمريكي" },
        tweedie:    { ar: "إثيل ألِك تويدي", date: "ت 1940م", y: 1940, who: "رحالة بريطانية", f: true },
        dufferin:   { ar: "اللورد دوفرين", date: "ت 1902م", y: 1902, who: "دبلوماسي بريطاني" },
        dmwallace:  { ar: "دونالد ماكنزي والاس", date: "ت 1919م", y: 1919, who: "كاتب اسكتلندي أقام في روسيا" },
        stephens:   { ar: "جون ستيفنز", date: "ت 1852م", y: 1852, who: "رحالة أمريكي" },
        mickiewicz: { ar: "آدم ميتسكيفيتش", date: "ت 1855م", y: 1855, who: "شاعر بولندا" },
        gleig:      { ar: "جورج غليغ", date: "ت 1888م", y: 1888, who: "كاتب اسكتلندي" },
        gbaker:     { ar: "غرانفيل بيكر", date: "نُشر كتابه 1923م", y: 1923, who: "كاتب ورسام بريطاني" },
        samuelson:  { ar: "جيمس صموئلسون", date: "نُشر كتابه 1882م", y: 1882, who: "كاتب بريطاني" },
        fox:        { ar: "فرانك فوكس", date: "ت 1960م", y: 1960, who: "صحفي أسترالي" },
        paton:      { ar: "أندرو باتون", date: "ت 1874م", y: 1874, who: "دبلوماسي بريطاني" },
        whitwell:   { ar: "السيدة ويتويل", date: "نُشر كتابها 1909م", y: 1909, who: "رسامة بريطانية", f: true },
        wyon:       { ar: "ريجينالد وايون", date: "نُشر كتابه 1903م", y: 1903, who: "كاتب بريطاني" },
        durham:     { ar: "إديث دورهام", date: "ت 1944م", y: 1944, who: "رحالة بريطانية في البلقان", f: true },
        ballou:     { ar: "ماتورين بالو", date: "ت 1895م", y: 1895, who: "رحالة أمريكي" },
        saurus:     { ar: "بيتر ساوروسايتيس", date: "نُشر كتابه 1922م", y: 1922, who: "أمريكي من أصل ليتواني" },
        tocqueville: { ar: "ألكسي دي توكفيل", date: "ت 1859م", y: 1859, who: "مفكر فرنسي زار أمريكا" },
        ftrollope:  { ar: "فرانسيس ترولوب", date: "ت 1863م", y: 1863, who: "كاتبة إنجليزية", f: true },
        cherokee:   { ar: "الشيروكي", date: "عريضة سنة 1829م", y: 1829, who: "شعب من سكان أمريكا الأصليين" },
        canniff:    { ar: "كانيف هايت", date: "ت 1901م", y: 1901, who: "كاتب كندي" },
        brooke:     { ar: "روبرت بروك", date: "ت 1915م", y: 1915, who: "شاعر إنجليزي" },
        calderon:   { ar: "فاني كالديرون دي لا باركا", date: "ت 1882م", y: 1882, who: "زوجة سفير إسبانيا في المكسيك", f: true },
        maudslay:   { ar: "آن مودسلي", date: "ت 1926م", y: 1926, who: "رحالة، زوجة عالم آثار", f: true },
        franck:     { ar: "هاري فرانك", date: "ت 1962م", y: 1962, who: "رحالة أمريكي" },
        belt:       { ar: "توماس بلت", date: "ت 1878م", y: 1878, who: "عالم طبيعة إنجليزي" },
        saillard:   { ar: "م. سايار", date: "نُشرت رحلته 1907م", y: 1907, who: "رحالة فرنسي" },
        columbus:   { ar: "كريستوفر كولومبوس", date: "ت 1506م", y: 1506, who: "بحار جنوي" },
        lascasas:   { ar: "بارتولومي دي لاس كاساس", date: "ت 1566م", y: 1566, who: "راهب إسباني دافع عن الهنود" },
        robinson:   { ar: "ألبرت روبنسون", date: "نُشر كتابه 1915م", y: 1915, who: "صحفي أمريكي" },
        schoenrich: { ar: "أوتو شونريش", date: "نُشر كتابه 1918م", y: 1918, who: "قانوني أمريكي" },
        rodway:     { ar: "جيمس رودواي", date: "ت 1926م", y: 1926, who: "مؤرخ أقام في غيانا البريطانية" },
        stedman:    { ar: "جون ستيدمان", date: "ت 1797م", y: 1797, who: "ضابط في الجيش الهولندي بسورينام" },
        humboldt:   { ar: "ألكسندر فون هومبولت", date: "ت 1859م", y: 1859, who: "عالم ورحالة ألماني" },
        orton:      { ar: "جيمس أورتون", date: "ت 1877م", y: 1877, who: "عالم طبيعة أمريكي" },
        prescott:   { ar: "وليم بريسكوت", date: "ت 1859م", y: 1859, who: "مؤرخ أمريكي" },
        bingham:    { ar: "هيرام بنغهام", date: "ت 1956م", y: 1956, who: "مستكشف أمريكي" },
        post:       { ar: "تشارلز بوست", date: "ت 1956م", y: 1956, who: "رحالة ورسام أمريكي" },
        darwin:     { ar: "تشارلز داروين", date: "ت 1882م", y: 1882, who: "عالم طبيعة إنجليزي" },
        cgraham:    { ar: "كننغهام غراهام", date: "ت 1936م", y: 1936, who: "كاتب اسكتلندي عاش في أمريكا الجنوبية" },
        roosevelt:  { ar: "ثيودور روزفلت", date: "ت 1919م", y: 1919, who: "رئيس أمريكي سابق" },
        folk:       { ar: "مثل شعبي", date: "", y: 1960, who: "", hide: true }
    };

    /* ---------------------------- المصادر ---------------------------- */

    // كتب المكتبة الشاملة: sh(الكتاب، رقم الصفحة في الموقع، الجزء والصفحة في المطبوع)
    const SHAMELA = {
        imta:      ["الإمتاع والمؤانسة", 10521],
        rasail:    ["الرسائل للجاحظ", 10428],
        bayan:     ["البيان والتبيين", 10614],
        hayawan:   ["الحيوان", 23775],
        thimar:    ["ثمار القلوب في المضاف والمنسوب", 6896],
        tamthil:   ["التمثيل والمحاضرة", 5683],
        yatima:    ["يتيمة الدهر", 6743],
        khaldun:   ["مقدمة ابن خلدون", 12320],
        khaldun7:  ["تاريخ ابن خلدون", 12320],
        battuta:   ["رحلة ابن بطوطة", 11769],
        ahsan:     ["أحسن التقاسيم في معرفة الأقاليم", 23696],
        iqd:       ["العقد الفريد", 23789],
        uyun:      ["عيون الأخبار", 23790],
        mustatraf: ["المستطرف في كل فن مستظرف", 23802],
        sirafi:    ["رحلة السيرافي", 11269],
        nuzha:     ["نزهة المشتاق في اختراق الآفاق", 11787],
        hind:      ["تحقيق ما للهند من مقولة", 11655],
        muslim:    ["صحيح مسلم", 1727],
        buldan:    ["البلدان لابن الفقيه", 11685],
        maydani:   ["مجمع الأمثال", 12929],
        fadlan:    ["رحلة ابن فضلان", 11772],
        khulafa:   ["تاريخ الخلفاء للسيوطي", 11997],
        husn:      ["حسن المحاضرة للسيوطي", 3283],
        khitat:    ["الخطط المقريزية", 11566],
        ifada:     ["الإفادة والاعتبار", 37031],
        yaqut:     ["معجم البلدان لياقوت", 23735],
        jubayr:    ["رحلة ابن جبير", 10883],
        safar:     ["سفرنامه لناصر خسرو", 6707],
        athar:     ["آثار البلاد وأخبار العباد", 9631],
        itibar:    ["الاعتبار لأسامة بن منقذ", 21564],
        bakri:     ["المسالك والممالك للبكري", 23849],
        nafh:      ["نفح الطيب", 1002],
        saq:       ["الساق على الساق", 9693],
        tabari:    ["تاريخ الطبري", 9783]
    };
    const sh = (key, page, ref) => ({ book: SHAMELA[key][0], ref, url: `https://shamela.ws/book/${SHAMELA[key][1]}/${page}` });

    // كتب مؤسسة هنداوي: hw(الكتاب، رقم الفصل، وصفه)
    const HINDAWI = {
        mutanabbi: ["شرح ديوان المتنبي للبرقوقي", 82959503],
        shawqi:    ["الشوقيات", 70706142],
        taymur:    ["الأمثال العامية", 75241938],
        bustani:   ["أمثال الشرق والغرب", 48020527],
        elias:     ["مشاهد الممالك", 61386419],
        amin:      ["قاموس العادات والتقاليد والتعابير المصرية", 81902572],
        lebon:     ["حضارات الهند، ترجمة عادل زعيتر", 97095179],
        aqqad:     ["ابن الرومي: حياته من شعره، للعقاد", 38697931],
        hafiz:     ["المؤلفات الكاملة لحافظ إبراهيم", 63795362]
    };
    const hw = (key, ch, ref) => ({ book: HINDAWI[key][0], ref, url: `https://www.safahat.org/books/${HINDAWI[key][1]}/${ch}/` });

    // مشروع غوتنبرغ
    const pg = (id, book, ref) => ({ book, ref, url: `https://www.gutenberg.org/ebooks/${id}` });
    const HERODOTUS = "تاريخ هيرودوت، ترجمة ماكولي (G. C. Macaulay)";
    const BLUNT = "Twenty Years' Residence among the People of Turkey (1878)";
    const LANE = "Manners and Customs of the Modern Egyptians (1836)";
    const RUSTA = { book: "الأعلاق النفيسة لابن رسته", url: "https://raw.githubusercontent.com/OpenITI/0300AH/master/data/0300IbnRusta/0300IbnRusta.AclaqNafisa/0300IbnRusta.AclaqNafisa.Masaha004394-ara1" };
    const NURI = { book: "أمثال ديوان لغات الترك، دراسة على موقع DergiPark", url: "https://dergipark.org.tr/download/article-file/757117" };

    const MURUJ = (ref) => ({ book: "مروج الذهب للمسعودي", ref, url: "https://raw.githubusercontent.com/OpenITI/0350AH/master/data/0346Mascudi/0346Mascudi.MurujDhahab/0346Mascudi.MurujDhahab.JK010344-ara1" });
    const ARMLIT = "Armenian Literature (1901)";
    const POLO = "رحلات ماركو بولو، ترجمة يول وكوردييه (Yule-Cordier)";
    const HUC = "Travels in Tartary, Thibet, and China";
    const GILES = "The Civilization of China (1911)";
    const WALLACE = "The Malay Archipelago (1869)";
    const FORMERPH = "The Former Philippines thru Foreign Eyes";
    const FINLAYSON = "The Mission to Siam, and Hué (1826)";
    const MOUHOT = "Travels in Indo-China, Cambodia, and Laos";
    const KNOX = "An Historical Relation of the Island Ceylon (1681)";
    const COOK = "Captain Cook's Journal, First Voyage";
    const THOMSON = "The Fijians: A Study of the Decay of Custom (1908)";
    const BOHN = "A Polyglot of Foreign Proverbs (1857)";
    const KELLY = "Proverbs of All Nations (1859)";
    const HISLOP = "The Proverbs of Scotland, Alexander Hislop";
    const CAESAR = "تعليقات قيصر على حرب الغال";
    const GERARD = "The Land Beyond the Forest (1888)";
    const WOLL = "Letters Written in Sweden, Norway, and Denmark (1796)";
    const TWEEDIE = "Through Finland in Carts (1897)";
    const LANDER = "Lander's Travels (1836)";
    const TOCQ1 = "Democracy in America, Vol. 1 (1835)";
    const TOCQ2 = "Democracy in America, Vol. 2 (1840)";
    const FRANCK = "Tramping Through Mexico, Guatemala and Honduras (1916)";
    const LASCASAS = "A Brief Account of the Destruction of the Indies";
    const GOMBO = "Gombo Zhèbes: Creole Proverbs (1885)";
    const HUMBOLDT = "Equinoctial Regions of America";
    const ORTON = "The Andes and the Amazon (1870)";
    const BEAGLE = "The Voyage of the Beagle";

    // سياقات تتكرر في أكثر من بطاقة
    const CTX = {
        tawhidi: "من مفاضلة بين الأمم ختمها التوحيدي بأن هذه الصفات شائعة في الأمة، وليست في كل فرد منها.",
        muqaffa: "من مجلس بالبصرة رواه التوحيدي، فاضل فيه ابن المقفّع بين الأمم وانتهى إلى تفضيل العرب، مع أنه فارسي الأصل."
    };

    /* ---------------------------- الشعوب ---------------------------- */

    const PEOPLES = [

        /* ======================== آسيا وأوقيانوسيا ======================== */
        {
            id: "arabs", ar: "العرب", en: "Arabs",
            old: ["بنو إسماعيل", "الأعراب", "أهل البادية"],
            countries: ["Saudi Arabia", "Yemen", "Oman", "United Arab Emirates", "Qatar", "Bahrain", "Kuwait", "Iraq", "Syria", "Jordan", "Lebanon"],
            note: "كثير من النصوص القديمة والرحلات الأوروبية تريد بالعرب أهل البادية خاصة. ولأهل الأقاليم بطاقات مستقلة.",
            virtues: [
                { a: "numan", w: "seen", attr: true, lead: "في جوابه لكسرى عن كرم العرب",
                  q: "فإن أدناهم رجلا الذي تكون عنده البكرة والناب عليها بلاغه … فيطرقه الطارق الذي يكتفي بالفلذة ويجتزيء بالشربة فيعقرها له ويرضى أن يخرج عن دنياه كلها فيما يكسبه حسن الأحدوثة وطيب الذكر",
                  src: sh("iqd", 280, "ج1 ص277"), ctx: "من مفاخرة تُروى بينه وبين كسرى بحضرة وفود الأمم، وهي مروية بعد زمانها بقرون." },
                { a: "muqaffa", w: "view", attr: true,
                  q: "ليس لهم كلام إلا وهم يتحاضون به على اصطناع المعروف ثم حفظ الجار وبذل المال وابتناء المحامد",
                  src: sh("imta", 67, "ج1 ص71"), ctx: CTX.muqaffa },
                { a: "jahiz", w: "seen", q: "وكل شيء للعرب فإنما هو بديهة وإرتجال، وكأنه إلهام",
                  src: sh("bayan", 571, "ج3 ص20"), ctx: "من ردّه على الشعوبية الذين كانوا يفضّلون العجم على العرب." },
                { a: "tawhidi", w: "view", q: "وللعرب النجدة والقرى والوفاء والبلاء والجود والذمام والخطابة والبيان",
                  src: sh("imta", 68, "ج1 ص72"), ctx: CTX.tawhidi },
                { a: "ibnkhaldun", w: "view", lead: "عن أهل البادية", q: "أهل البدو أقرب إلى الشجاعة من أهل الحضر",
                  src: sh("khaldun", 153, "ج1 ص155"), ctx: "يعلّله بأن أهل الحضر وكلوا الدفاع عنهم إلى الولاة والأسوار." },
                { a: "burton", y: 1855, w: "seen", tr: true, lead: "عن البدو",
                  q: "أحسن طباع البدوي مزيج نبيل حقًا من العزم والرفق والكرم.",
                  orig: "The best character of the Badawi is a truly noble compound of determination, gentleness, and generosity",
                  src: pg(4658, "Personal Narrative of a Pilgrimage, Vol. 2 (1855)") },
                { a: "burckhardt", y: 1812, w: "seen", tr: true, lead: "عن نساء البدو",
                  q: "الحياء والرشاقة، لا الجمال وحده، من هبات الطبيعة لهن.",
                  orig: "that grace and modesty are not less than beauty the gifts of nature",
                  src: pg(8884, "Travels in Syria and the Holy Land"), ctx: "قاله وهو يقارنهن بنساء أرقى مدن أوروبا." }
            ],
            vices: [
                { a: "kisra", w: "told", attr: true,
                  q: "ولم أر للعرب شيئا من خصال الخير في أمر دين ولا دنيا، ولا حزم ولا قوة",
                  src: sh("iqd", 278, "ج1 ص275"), ctx: "كلام خصم في مفاخرة، وردّ عليه النعمان في المجلس نفسه. واستثنى كسرى منهم أهل اليمن." },
                { a: "ibnkhaldun", w: "view", q: "العرب إذا تغلبوا على أوطان أسرع إليها الخراب",
                  src: sh("khaldun", 185, "ج1 ص187"), ctx: "عنوان فصل في المقدمة، والكلام فيه عن أهل البادية والرحلة لا عن أهل المدن، وهو نفسه عربي النسب." },
                { a: "ibnkhaldun", w: "view", q: "أصعب الأمم انقيادا بعضهم لبعض للغلظة والأنفة وبعد الهمة والمنافسة في الرئاسة فقلما تجتمع أهواؤهم",
                  src: sh("khaldun", 187, "ج1 ص189"), ctx: "ثم قال إن الدين يذهب بهذه الأنفة فيسهل اجتماعهم." },
                { a: "burckhardt", y: 1812, w: "seen", tr: true, lead: "عن دليله البدوي",
                  q: "كان ككل العرب مولعًا بالبطالة وبالعيش الرغد على حساب غيره.",
                  orig: "like all Arabs, fond of idleness, and of living well at other people’s expense",
                  src: pg(8884, "Travels in Syria and the Holy Land") }
            ],
            saidBy: [
                { p: "أجود من حاتم", a: "maydani", from: "العرب، من طيّئ",
                  mean: "للكريم البالغ الكرم.", story: "حاتم الطائي. ومن أخباره أن أسيرًا في قبيلة عنزة استغاث به ولا مال معه، فاشتراه وأقام مكانه في القيد حتى جيء بالفداء.",
                  src: sh("maydani", 995, "ج1 ص182، رقم 966") },
                { p: "أوفى من السموأل", a: "maydani", from: "العرب، من تيماء",
                  mean: "لمن بلغ الغاية في الوفاء.", story: "أودع امرؤ القيس دروعه عند السموأل. فلما مات طلبها ملك من ملوك الشام، وأسر ابن السموأل ليبادله بها، فأبى أن يسلّم الأمانة، فذُبح ابنه وهو ينظر، ثم ردّ الدروع إلى الورثة.",
                  src: sh("maydani", 4532, "ج2 ص374") },
                { p: "في الصيف ضيعت اللبن", a: "maydani", from: "العرب، من تميم",
                  mean: "لمن يطلب شيئًا فوّته على نفسه.", story: "كرهت دختنوس بنت لقيط زوجها الشيخ الموسر فطلّقها في الصيف، ثم تزوجت فتى، فأجدبت وأرسلت إلى الأول تطلب لبنًا، فقال هذا.",
                  src: sh("maydani", 2801, "ج2 ص68") },
                { p: "كمستبضع التمر إلى هجر", a: "maydani", from: "العرب، وهجر هي الأحساء",
                  mean: "لمن يحمل الشيء إلى معدنه.", src: sh("maydani", 3164, "ج2 ص152") }
            ],
            notes: [
                { a: "numan", w: "seen", attr: true, lead: "عن وفائهم",
                  q: "وإن أحدهم ليرفع عودا من الأرض فيكون رهنا بدينه فلا يغلق رهنه ولا تخفر ذمته",
                  src: sh("iqd", 280, "ج1 ص277") },
                { a: "burton", y: 1855, w: "seen", s: "ذكر أن قاطع الطريق البدوي يطلب السلب بأدب، فيقول: «اخلع هذا الثوب وهذه العمامة، فابنة عمي تريدهما».",
                  orig: "they are wanted by the daughter of my paternal uncle",
                  src: pg(4658, "Personal Narrative of a Pilgrimage, Vol. 2 (1855)") }
            ]
        },
        {
            id: "hijazis", ar: "أهل الحجاز", en: "People of Hijaz",
            old: ["أهل الحرمين", "أهل مكة", "أهل يثرب"],
            countries: ["Saudi Arabia"],
            virtues: [
                { a: "ibnbattuta", w: "seen", lead: "عن أهل مكة",
                  q: "ولاهل مكة الأفعال الجميلة والمكارم التامة والأخلاق الحسنة والايثار إلى الضعفاء والمنقطعين وحسن الجوار للغرباء",
                  src: sh("battuta", 357, "ج1 ص387") },
                { a: "burton", y: 1855, w: "seen", tr: true, lead: "عن المكّي",
                  q: "تشفع له شجاعته، وطيب معشره، ولطف طباعه، وغيرته على شرفه، وشدة تعلقه بأهله.",
                  orig: "The redeeming qualities of the Meccan are his courage, his bonhommie, his manly suavity of manners, his fiery sense of honour, his strong family affections",
                  src: pg(4658, "Personal Narrative of a Pilgrimage, Vol. 2 (1855)") }
            ],
            vices: [
                { a: "qirriyya", w: "view", attr: true, q: "أهل الحجاز أسرع الناس إلى الفتنة وأعجزهم عنها",
                  src: sh("husn", 950, "ج2 ص337"), ctx: "قاله للحجاج بعد فتنة ابن الزبير، في جواب لم يسلم فيه بلد من الذم." },
                { a: "maqdisi", w: "seen", q: "ولا أطمع من أهل مكة ولا أفقر من أهل يثرب",
                  src: sh("ahsan", 35, "ص34"), ctx: "من سجع يوزع فيه الصفات على مدن الإسلام مدحًا وذمًا." },
                { a: "ibnjubayr", w: "seen", lead: "عن معاملتهم الحجاج",
                  q: "قد صيروهم من أعظم غلاتهم التي يستغلونها: ينتهبونهم انتهابا، ويسببون لاستجلاب ما بأيديهم استجلابا",
                  src: sh("jubayr", 45, "ص48"), ctx: "كتبه وهو حاج فُرضت عليه المكوس في جدة، وفي كلامه خصومة مذهبية مع أهل الجهة يومئذ." }
            ],
            saidOf: [
                { p: "ظرف الحجاز", a: "thaalibi", from: "مثل عربي", mean: "يُضرب في خفة الروح. قال الثعالبي: «المثل جار بذلك على الألسنة».",
                  src: sh("thimar", 552, "ص546") }
            ],
            notes: [
                { a: "ibnbattuta", w: "seen", lead: "عن أهل مكة",
                  q: "وأهل مكة لهم ظرف ونظافة في الملابس، وأكثر لباسهم البياض فترى ثيابهم أبدا ناصعة ساطعة ويستعملون الطيب كثيرا",
                  src: sh("battuta", 357, "ج1 ص387") },
                { a: "ibnbattuta", w: "seen", lead: "عن أهل مكة", q: "وأهل مكة لا يأكلون في اليوم إلا مرة واحدة بعد العصر",
                  src: sh("battuta", 359, "ج1 ص389"), ctx: "قال إن من جاع في النهار أكل التمر، ولذلك صحت أبدانهم." }
            ]
        },
        {
            id: "yemenis", ar: "أهل اليمن", en: "Yemenis",
            old: ["بنو قحطان", "حِمير", "أهل سبأ"],
            countries: ["Yemen"],
            virtues: [
                { a: "nabi", w: "seen", q: "جاء أهل اليمن، هم أرق أفئدة، الإيمان يمان، والفقه يمان، والحكمة يمانية",
                  src: sh("muslim", 146, "ج1 ص71، رقم 52") },
                { a: "qirriyya", w: "view", attr: true, q: "وأهل اليمن أهل سمع وطاعة، ولزوم الجماعة",
                  src: sh("husn", 950, "ج2 ص337") },
                { a: "ibnbattuta", w: "seen", lead: "عن أهل زبيد", q: "ولأهلها لطافة الشمائل وحسن الأخلاق وجمال الصور",
                  src: sh("battuta", 493, "ج2 ص105") }
            ],
            vices: [
                { a: "ibnbattuta", w: "seen", lead: "عن أهل تعز", q: "وأهلها ذوو تجبر وتكبر وفظاظة، وكذلك الغالب على البلاد التي يسكنها الملوك",
                  src: sh("battuta", 495, "ج2 ص107"), ctx: "كانت تعز يومئذ عاصمة بني رسول." }
            ],
            notes: [
                { a: "ibnbattuta", w: "seen", lead: "عن «سبوت النخل» في زبيد",
                  q: "يخرجون في أيام البسر والرطب في كل سبت إلى حدائق النخل، ولا يبقى بالمدينة أحد من أهلها ولا من الغرباء",
                  src: sh("battuta", 493, "ج2 ص105") }
            ]
        },
        {
            id: "omanis", ar: "أهل عُمان", en: "Omanis",
            old: ["الأزد", "أهل نزوى"],
            countries: ["Oman", "United Arab Emirates"],
            note: "كانت عُمان عند القدماء اسمًا للإقليم كله، ومنه ساحل الإمارات اليوم.",
            virtues: [
                { a: "nabi", w: "seen", q: "لو أن أهل عمان أتيت، ما سبوك ولا ضربوك",
                  src: sh("muslim", 6430, "ج4 ص1971، رقم 2544"), ctx: "قاله لرجل بعثه إلى حي من أحياء العرب فسبّوه وضربوه." },
                { a: "ibnbattuta", w: "seen", lead: "عن أهل نزوى", q: "ولهم نجدة وشجاعة، والحرب قائمة فيما بينهم أبدا",
                  src: sh("battuta", 525, "ج2 ص137") },
                { a: "ibnbattuta", w: "seen", lead: "عن سلطانهم", q: "ولا يمنع أحد من الدخول إليه من غريب أو غيره، ويكرم الضيف على عادة العرب",
                  src: sh("battuta", 526, "ج2 ص138") }
            ],
            vices: [
                { a: "maqdisi", w: "seen", q: "ولا ابخس من أهل عمان", src: sh("ahsan", 35, "ص34"),
                  ctx: "يعني بخس الميزان، من سجع يوزع فيه الصفات على مدن الإسلام مدحًا وذمًا." }
            ],
            notes: [
                { a: "ibnbattuta", w: "seen", lead: "عن أهل نزوى",
                  q: "وعادة أهلها انهم يأكلون في صحون المساجد، ياتي كل إنسان بما عنده ويجتمعون للأكل في صحن المسجد، ويأكل معهم الوارد والصادر",
                  src: sh("battuta", 525, "ج2 ص137") }
            ]
        },
        {
            id: "bahrainis", ar: "أهل البحرين والأحساء", en: "People of Bahrain & Eastern Arabia",
            old: ["أهل هجر", "بنو عبد القيس", "أهل الخط"],
            countries: ["Bahrain", "Qatar", "Kuwait", "Saudi Arabia"],
            note: "«البحرين» عند القدماء اسم للساحل كله بين البصرة وعُمان، لا للجزيرة وحدها.",
            virtues: [
                { a: "nasir", y: 1051, w: "seen", lead: "عن أهل الأحساء",
                  q: "وكل غريب ينزل في هذه المدينة وله صناعة يعطى ما يكفيه من المال حتى يشتري ما يلزم صناعته من عدد وآلات ويرد (إلى الحكام) ما أخذ حين يشاء",
                  src: sh("safar", 112, "ص143"), ctx: "كانت الأحساء يومئذ دولة القرامطة، وهو يخالفهم في كثير مما هم عليه." }
            ],
            vices: [
                { a: "qirriyya", w: "view", attr: true, q: "وأهل البحرين قبط استعربوا",
                  src: sh("husn", 950, "ج2 ص337"), ctx: "طعن في النسب قيل في زمن العصبية القبلية." },
                { a: "maqdisi", w: "told", q: "ولا ابله من أهل البحرين", src: sh("ahsan", 35, "ص34"),
                  ctx: "من سجع يوزع فيه الصفات على مدن الإسلام مدحًا وذمًا." }
            ],
            notes: [
                { a: "nasir", y: 1051, w: "seen", s: "إذا افتقر أحد أو استدان أعانوه حتى يستقيم حاله، ولا يطالب الدائن إلا برأس ماله، وتطحن مطاحن السلطان حبوب الناس مجانًا.",
                  src: sh("safar", 112, "ص143") }
            ]
        },
        {
            id: "iraqis", ar: "أهل العراق", en: "Iraqis",
            old: ["أهل السواد", "أهل بغداد", "أهل المِصرين (البصرة والكوفة)"],
            countries: ["Iraq"],
            virtues: [
                { a: "maqdisi", w: "seen", q: "هذا إقليم الظرفا، ومنبع العلماء، لطيف الما، عجيب الهوا، ومختار الخلفاء",
                  src: sh("ahsan", 114, "ص113") },
                { a: "ibnbattuta", w: "seen", lead: "عن أهل البصرة", q: "وأهل البصرة لهم مكارم أخلاق وايناس للغريب وقيام بحقه فلا يستوحش فيما بينهم غريب",
                  src: sh("battuta", 403, "ج2 ص12") }
            ],
            vices: [
                { a: "qirriyya", w: "view", attr: true, q: "وأهل العراق أبحث الناس عن صغيرة، وأضيعهم لكبيرة",
                  src: sh("husn", 950, "ج2 ص337") },
                { a: "hajjaj", w: "seen", q: "يا أهل العراق، ويا أهل الشقاق والنفاق، ومساوىء الأخلاق",
                  src: sh("bayan", 304, "ج1 ص311"), ctx: "خطبة وعيد من والٍ ثاروا عليه مرارًا وقاتلوه." },
                { a: "maqdisi", w: "seen", q: "غير انه بيت الفتن والغلا، وهو في كل يوم الى ورا",
                  src: sh("ahsan", 114, "ص113"), ctx: "ختم به مدح الإقليم، وكانت بغداد يومئذ في ضعفها أيام بني بويه." },
                { a: "ibnjubayr", w: "seen", lead: "عن أهل بغداد",
                  q: "وأما أهلها فلا تكاد تلقى منهم الا من يتصنع بالتواضع رياء، ويذهب بنفسه عجبا وكبرياء، يزدرون الغرباء",
                  src: sh("jubayr", 171, "ص174") }
            ],
            saidOf: [
                { p: "ظريف العراق", a: "thaalibi", from: "مثل عربي",
                  mean: "يُضرب به المثل في الظرف وخفة الروح.", story: "هو شراعة بن الزندبوذ، استقدمه الخليفة الوليد بن يزيد لما بلغه من ظرفه.",
                  src: sh("thimar", 238, "ص238") }
            ],
            poems: [
                { a: "shaer", type: "هجاء", lines: [["بغداد أرض لأهل المال طيبة", "وللمفاليس دار الضنك والضيق"], ["أصبحت فيها مضاعا بين أظهرهم", "كأنني مصحف في بيت زنديق"]],
                  on: "أوردهما ياقوت من الشعر السائر في بغداد، ولم يسمّ قائلهما.",
                  words: [["المفاليس", "الفقراء"], ["الضنك", "الضيق"]], src: sh("yaqut", 459, "ج1 ص464") }
            ]
        },
        {
            id: "levantines", ar: "أهل الشام", en: "Syrians & Levantines",
            old: ["الشاميون", "أهل دمشق"],
            countries: ["Syria", "Lebanon", "Jordan"],
            also: "وفلسطين",
            virtues: [
                { a: "maqdisi", w: "seen", q: "وأكثرها بركات وصالحين وزهادا ومشاهد الشام",
                  src: sh("ahsan", 34, "ص33"), ctx: "من مفاضلة بين الأقاليم، والمقدسي من أهل الشام." },
                { a: "ibnjubayr", w: "seen", lead: "عن إكرام طلبة العلم الغرباء",
                  q: "فهذا المشرق بابه مفتوح لذلك، فادخل أيها المجتهد بسلام",
                  src: sh("jubayr", 229, "ص232"), ctx: "يخاطب شباب المغرب بعد أن رأى أوقاف دمشق على الطلاب." },
                { a: "ibnbattuta", w: "seen", lead: "عن أهل دمشق",
                  q: "وأهل دمشق يتنافسون في عمارة المساجد والزوايا والمدارس والمشاهد، وهم يحسنون الظن بالمغاربة",
                  src: sh("battuta", 304, "ج1 ص331") },
                { a: "burckhardt", y: 1812, w: "seen", tr: true, lead: "عن أهل حوران",
                  q: "إكرام الغريب خصلة أخرى يشترك فيها العرب وأهل حوران.",
                  orig: "Hospitality to strangers is another characteristic common to the Arabs, and to the people of Haouran",
                  src: pg(8884, "Travels in Syria and the Holy Land") }
            ],
            vices: [
                { a: "qirriyya", w: "view", attr: true, q: "وأهل الشام أطوعهم لمخلوق وأعصاهم لخالق",
                  src: sh("husn", 950, "ج2 ص337"), ctx: "قيل في زمن الخصومة بين العراق والشام في الدولة الأموية." }
            ],
            saidOf: [
                { p: "طاعة أهل الشام", a: "thaalibi", from: "مثل عربي",
                  mean: "يُضرب في الطاعة والمتابعة.", story: "ذكر الثعالبي أن معاوية كان يعدّ طاعة جنده مما أعانه، وأن عليًا كان في جند يعصيه.",
                  src: sh("thimar", 552, "ص546") }
            ],
            notes: [
                { a: "ibnbattuta", w: "seen", q: "وأهل دمشق لا يعملون يوم السبت عملا، إنما يخرجون إلى المنتزهات وشطوط الأنهار، ودوحات الأشجار",
                  src: sh("battuta", 280, "ج1 ص306") },
                { a: "ibnjubayr", w: "seen", lead: "عن جنائز دمشق",
                  q: "يمشون أمام الجنائز بقراء يقرءون القرآن بأصوات شجية، وتلاحين مبكية",
                  src: sh("jubayr", 238, "ص241") }
            ]
        },
        {
            id: "persians", ar: "الفرس", en: "Persians",
            old: ["فارس", "العجم", "آل ساسان", "الأكاسرة"],
            countries: ["Iran", "Tajikistan"],
            also: "وأجزاء من أفغانستان",
            note: "يسمّيهم القدماء العجم غالبًا، وقد يُطلق اللفظ على كل من ليس عربيًا.",
            virtues: [
                { a: "herodotus", w: "seen", tr: true,
                  q: "يعلّمون أبناءهم من الخامسة إلى العشرين ثلاثة أشياء فقط: ركوب الخيل، والرمي، وقول الصدق.",
                  orig: "in three things only, in riding, in shooting, and in speaking the truth",
                  src: pg(2707, HERODOTUS, "الكتاب 1، الفقرة 136"),
                  ctx: "كتبه يوناني بعد الحروب بين اليونان والفرس، ومع ذلك مدح هذه العادة." },
                { a: "qirriyya", w: "view", attr: true, q: "وأهل فارس أهل بأس شديد، وعز عتيد",
                  src: sh("husn", 950, "ج2 ص337"), ctx: "من جواب طويل للحجاج عن طبائع أهل البلدان." },
                { a: "jahiz", w: "view",
                  q: "وفي الفرس خطباء، إلا أن كل كلام للفرس، وكل معنى للعجم، فإنما هو عن طول فكرة وعن اجتهاد رأي، وطول خلوة، وعن مشاورة ومعاونة",
                  src: sh("bayan", 571, "ج3 ص20"),
                  ctx: "من ردّه على الشعوبية، وغرضه تفضيل العرب بالبديهة والارتجال." },
                { a: "maqdisi", w: "seen", q: "ففارس إقليم جليل طيب كثير الخيرات، ومعدن التجارات",
                  src: sh("ahsan", 422, "ص421") },
                { a: "tawhidi", w: "view", q: "فللفرس السياسة والآداب والحدود والرسوم",
                  src: sh("imta", 68, "ج1 ص72"), ctx: CTX.tawhidi },
                { a: "ibnbattuta", w: "seen", q: "وأهل شيراز أهل صلاح ودين وعفاف وخصوصا نساءها",
                  src: sh("battuta", 427, "ج2 ص36") },
                { a: "ibnbattuta", w: "seen",
                  q: "وأهل إصفهان حسان الصور … والغالب عليهم الشجاعة والنجدة وفيهم كرم وتنافس عظيم فيما بينهم في الأطعمة",
                  src: sh("battuta", 422, "ج2 ص31") },
                { a: "ibnkhaldun", w: "view",
                  q: "من الغريب الواقع أن حملة العلم في الملة الإسلامية أكثرهم العجم لا من العلوم الشرعية ولا من العلوم العقلية إلا في القليل النادر",
                  src: sh("khaldun", 745, "ج1 ص747"),
                  ctx: "علّل ذلك بأن العلم صناعة تنشأ في الحضر، وكان العجم أهل الحضر يومئذ." },
                { a: "bell", y: 1894, w: "seen", tr: true, lead: "عن مضيف لا تعرفه في إحدى القرى", q: "استقبلنا بالمجاملة التي هي ميراث الجنس الفارسي.",
                  orig: "greeted us with the courtesy which is the heirloom of the Persian race",
                  src: pg(47612, "Safar Nameh, Persian Pictures (1894)") }
            ],
            vices: [
                { a: "herodotus", w: "seen", tr: true,
                  q: "يعدّون أنفسهم أفضل البشر جميعًا في كل شيء بفارق بعيد … ويرون أن أبعد الناس عنهم أسوؤهم.",
                  orig: "esteeming themselves to be by far the best of all the human race on every point",
                  src: pg(2707, HERODOTUS, "الكتاب 1، الفقرة 134"),
                  ctx: "كتبه يوناني بعد الحروب بين اليونان والفرس." },
                { a: "muqaffa", w: "view", attr: true,
                  q: "هم قوم علموا فتعلموا، ومثل لهم فامتثلوا واقتدوا وبدئوا بأمر فصاروا إلى اتباعه، ليس لهم استنباط ولا استخراج",
                  src: sh("imta", 66, "ج1 ص70"), ctx: CTX.muqaffa },
                { a: "maqdisi", w: "seen",
                  q: "الا انه معدن الجور والفساد كثير العقارب وحش اللسان ثقيل الضرائب",
                  src: sh("ahsan", 422, "ص421"),
                  ctx: "يصف إقليم فارس في عهد بني بويه، بعد أن مدح خيراته في الصفحة نفسها." },
                { a: "maqdisi", w: "seen", q: "واكيسها قوما وتجارا وأكثرها فسقا فارس",
                  src: sh("ahsan", 34, "ص33"), ctx: "من مفاضلة بين الأقاليم، تجمع المدح والذم في جملة واحدة." },
                { a: "malcolm", y: 1827, w: "told", tr: true, lead: "نقلًا عن الشاه فتح علي في حديثه إليه",
                  q: "كان سلفك فارسيًا، وكلنا نبالغ، أما أنت فتقول الصدق.",
                  orig: "your predecessor was a Persian, and we all exaggerate--you speak truth",
                  src: pg(52189, "Sketches of Persia (1827)"),
                  ctx: "قاله الشاه معتذرًا عن خبر كاذب بلغه من المبعوث الذي سبق مالكوم." }
            ],
            saidOf: [
                { p: "عدل أنوشروان", a: "thaalibi", from: "مثل عربي",
                  mean: "يُضرب للعدل البالغ.",
                  story: "أنوشروان من ملوك بني ساسان. قال الثعالبي إنه أعدل الأكاسرة بعد أزدشير، وإن سائرهم كانوا ظلمة، فضُرب به المثل من بينهم.",
                  src: sh("thimar", 176, "ص178") },
                { p: "إيوان كسرى", a: "thaalibi", from: "مثل عربي",
                  mean: "يُضرب للبنيان الرفيع العجيب الصنعة البالغ الحصانة.",
                  story: "هو قصر الأكاسرة بالمدائن قرب بغداد. قيل بناه كسرى أبرويز في نيف وعشرين سنة، وقيل بناه أنوشروان.",
                  src: sh("thimar", 178, "ص180") }
            ],
            saidBy: [
                { p: "الثوب رهن في يد القصار", a: "sukkari", from: "فارس، نقله شعرًا من مرو",
                  mean: "من كانت حاجته في يد غيره فهو مرتهن له. والقصّار غسّال الثياب.",
                  src: sh("yatima", 1586, "ج4 ص100") },
                { p: "الشمس بالتطيين لا تغطى", a: "sukkari", from: "فارس، نقله شعرًا من مرو",
                  mean: "الحق الظاهر لا يُستر.", src: sh("yatima", 1586, "ج4 ص100") },
                { p: "الليل حبلى ليس يدري ما يلد", a: "sukkari", from: "فارس، نقله شعرًا من مرو",
                  mean: "الغيب مستور، ولا يُعرف ما تأتي به الأيام.", src: sh("yatima", 1586, "ج4 ص100") },
                { p: "ادعى الثعلب شيئا وطلب … قيل هل من شاهد قال الذنب", a: "sukkari", from: "فارس، نقله شعرًا من مرو",
                  mean: "لمن يستشهد على دعواه بمن هو منه، فلا تُقبل شهادته.", src: sh("yatima", 1587, "ج4 ص101") },
                { p: "من أحرق كدسه تمنى إحراق كدس غيره", a: "thaalibi", from: "العجم",
                  mean: "المصاب يتمنى أن يصاب غيره مثله. والكُدس الحَبّ المحصود المجموع.", src: sh("tamthil", 15, "ص17") },
                { p: "ما حيلة الريح إذا هبت من داخل", a: "thaalibi", from: "فارس",
                  mean: "إذا جاء البلاء من داخل البيت فلا حيلة في دفعه.", src: sh("tamthil", 41, "ص43") },
                { p: "إذا جمل حانت منيته … أطاف بالبير حتى يهلك الجمل", a: "thaalibi", from: "فارس",
                  mean: "من حان هلاكه سعى إليه برجله.", src: sh("tamthil", 335, "ص337") },
                { p: "ما ندمت على ما لم أقل مرة، وندمت على ما قلت مرارا", a: "abshihi", from: "فارس، منسوب إلى أحد ملوكها",
                  mean: "في فضل الصمت وحفظ اللسان.",
                  story: "من خبر أربعة ملوك اجتمعوا فتكلم كل منهم بحكمة في الصمت: ملك الفرس، وقيصر، وملك الصين، وملك الهند.",
                  src: sh("mustatraf", 89, "ص94") }
            ],
            poems: [
                { a: "adi", type: "رثاء واعتبار",
                  lines: [["أين كسرى كسرى الملوك أنوشر", "وان أم أين قبله سابور"]],
                  on: "من قصيدة يتعظ فيها بزوال الملوك.",
                  words: [["سابور", "من ملوك بني ساسان"]],
                  src: sh("iqd", 874, "ج3 ص141") },
                { a: "nasr", type: "هجاء",
                  lines: [["قدما يدينون دينا ما سمعت به", "عن الرسول ولم تنزل به الكتب"], ["فمن يكن سائلا عن أصل دينهم", "فإن دينهم أن تقتل العرب"]],
                  on: "كتبها إلى قبائل العرب في مرو يحذرهم أنصار الدعوة العباسية في خراسان، وكان فيهم كثير من الموالي الفرس. فهي في خصومه السياسيين، لا في الفرس عامة.",
                  src: sh("iqd", 1646, "ج5 ص221") },
                { a: "buhturi", type: "مدح",
                  lines: [["ليس يدرى أصنع إنس لجن", "سكنوه أم صنع جن لإنس"], ["ذاك عندي وليست الدار داري", "باقتراب منها ولا الجنس جنسي"], ["غير نعمى لأهلها عند أهلي", "غرسوا من ذكائها خير غرس"], ["أيدوا ملكنا وشدوا قواه", "بكماة تحت السنور حمس"], ["وأراني من بعد أكلف بالأشراف", "طرا من كل سنخ وإس"]],
                  on: "أبيات مختارة من سينيته في إيوان كسرى. يذكر فيها يد الفرس عند قومه اليمن حين أعانوهم على الحبشة.",
                  words: [["كماة", "شجعان مدججون بالسلاح"], ["السنوّر", "لباس الحرب كالدرع"], ["حُمس", "أشداء في القتال"], ["السنخ والإس", "الأصل"], ["أكلف", "أولع"]],
                  src: sh("yaqut", 291, "ج1 ص296") },
                { a: "mutanabbi", type: "وصف",
                  lines: [["مغاني الشعب طيبا في المغاني", "بمنزلة الربيع من الزمان"], ["ولكن الفتى العربي فيها", "غريب الوجه واليد واللسان"]],
                  on: "قالها حين مرّ بشِعب بوّان في فارس قاصدًا عضد الدولة.",
                  words: [["المغاني", "المنازل"], ["الشِّعب", "ما انفرج بين جبلين"]],
                  src: hw("mutanabbi", 22, "قافية النون") },
                { a: "ferdowsi", type: "فخر", lang: "fa",
                  lines: [["هنر نیز ز ایرانیانست و بس", "ندارند کرگ ژیان را به کس"]],
                  tr: "والفضل أيضًا للإيرانيين وحدهم، لا يقيمون للكركدن الهائج وزنًا.",
                  on: "من جواب الملك بهرام غور لملك الصين في الشاهنامه.",
                  words: [["هنر", "الفضل والبراعة في الفارسية القديمة"]],
                  src: { book: "الشاهنامه، موقع گنجور", ref: "ملك بهرام غور، القسم 38", url: "https://ganjoor.net/ferdousi/shahname/bahgoor/sh38" } },
                { a: "mihyar", type: "فخر",
                  lines: [["قومي استولوا على الدهر فتى", "ومشوا فوق رءوس الحقب"], ["عمموا بالشمس هاماتهم", "وبنوا أبياتهم بالشهب"], ["وأبي كسرى على إيوانه", "أين في الناس أب مثل أبي"], ["وضممت الفخر من أطرافه", "سودد الفرس ودين العرب"]],
                  on: "يفخر بنسبه الفارسي وإسلامه معًا، جوابًا لامرأة سألت عن حسبه.",
                  words: [["الحقب", "الدهور"], ["هاماتهم", "رؤوسهم"], ["السودد", "السيادة"]],
                  src: { book: "ديوان مهيار، موقع الديوان", url: "https://www.aldiwan.net/poem56289.html" } }
            ],
            notes: [
                { a: "herodotus", w: "seen", s: "إذا أرادوا أمرًا مهمًا تشاوروا فيه وهم سكارى، ثم أعاد صاحب البيت عرضه عليهم في الغد وهم صاحون، فإن رضوه أمضوه وإلا تركوه. وما تشاوروا فيه صاحين أعادوا النظر فيه على الشراب.",
                  orig: "they are wont to deliberate when drinking hard about the most important of their affairs",
                  src: pg(2707, HERODOTUS, "الكتاب 1، الفقرة 133") },
                { a: "herodotus", w: "seen", s: "أكثر الناس قبولًا لعادات غيرهم. لبسوا ثياب الميديين لأنهم رأوها أجمل من ثيابهم، ولبسوا في الحرب دروع المصريين.",
                  orig: "The Persians more than any other men admit foreign usages",
                  src: pg(2707, HERODOTUS, "الكتاب 1، الفقرة 135") },
                { a: "maqdisi", w: "seen", q: "ومن رسومهم إذا صليت العصر كل يوم جلس العلماء للعوام الى المغرب",
                  src: sh("ahsan", 440, "ص439") },
                { a: "ibnbattuta", w: "seen",
                  q: "يجتمعن لسماع الواعظ في كل يوم اثنين وخميس وجمعة بالجامع الأعظم، فربما اجتمع منهن الألف والألفان بايديهن المراوح يروحن بها على أنفسهن من شدة الحر",
                  src: sh("battuta", 427, "ج2 ص36"), lead: "عن نساء شيراز" },
                { a: "ibnbattuta", w: "told",
                  s: "كان الرجل في أصفهان يدعو صاحبه إلى «نان وماس»، أي خبز ولبن، ثم يفاجئه بأنواع الطعام مباهاة. وذُكر له أن جماعة منهم طبخت لضيوفها بنار الشمع، فردّت الأخرى الضيافة وطبخت بالحرير.",
                  src: sh("battuta", 422, "ج2 ص31") }
            ]
        },
        {
            id: "kurds", ar: "الأكراد", en: "Kurds",
            old: ["الكُرد"],
            countries: ["Iraq", "Turkey", "Iran", "Syria"],
            virtues: [
                { a: "qazwini", w: "told", lead: "عن الأكراد البشنوية قرب جزيرة ابن عمر", q: "وهم قوم فيهم مروة وعصبية، يحمون من التجأ إليهم",
                  src: sh("athar", 430, "ص432") },
                { a: "ibnbattuta", w: "seen", q: "وأهل سنجار أكراد، ولهم شجاعة وكرم", src: sh("battuta", 476, "ج2 ص85") }
            ],
            vices: [
                { a: "masudi", w: "view", q: "فلذلك أخلاق قطانها على ما هي عليه من الجفاء والغلظ", src: MURUJ("ج1 ص217"),
                  lead: "عن الأكراد وسكان الجبال", ctx: "جعل الطباع تابعة لطبيعة الأرض، وفي الفقرة نفسها يفضّل أخلاق العرب." },
                { a: "ibnjubayr", w: "told", lead: "عن قطّاع الطريق منهم بين الموصل ونصيبين",
                  q: "الأكراد الذين هم آفة هذه الجهات من الموصل الى نصيبين", src: sh("jubayr", 190, "ص193"),
                  ctx: "كتبه مسافر يخشى الغارة على قافلته." }
            ]
        },
        {
            id: "turks", ar: "الترك", en: "Turks",
            old: ["الأتراك", "الغُزّ", "التركمان", "بنو قنطوراء"],
            countries: ["Turkey", "Azerbaijan", "Kazakhstan", "Uzbekistan", "Kyrgyzstan"],
            also: "وتركمانستان",
            note: "المقصود في النصوص القديمة قبائل الترك في آسيا الوسطى وجندهم في بغداد وسامراء، ثم تركمان الأناضول، ثم العثمانيون في النصوص الحديثة.",
            virtues: [
                { a: "thumama", w: "seen", q: "وقد غبرت في أيديهم أسيرا فما رأيت كإكرامهم وتحفهم وألطافهم",
                  src: sh("rasail", 58, "ج1 ص61"), ctx: "ينقله عنه الجاحظ، ويقول: «وهو عربي لا يتهم في الإخبار عنهم»." },
                { a: "jahiz", w: "seen",
                  q: "والأتراك قوم لا يعرفون الملق ولا الخلابة، ولا النفاق ولا السعاية، ولا التصنع ولا النميمة ولا الرياء، ولا البذخ على الأولياء، ولا البغي على الخلطاء",
                  src: sh("rasail", 59, "ج1 ص62"),
                  ctx: "من رسالة «مناقب الترك»، كتبها إلى الفتح بن خاقان، وهو تركي من كبار رجال الخلافة." },
                { a: "jahiz", w: "view", q: "ولم يرعب قلوب أجناد العرب مثل الترك",
                  src: sh("rasail", 73, "ج1 ص76"),
                  ctx: "ذكر قبله الحديث المأثور «تاركوا الترك ما تاركوكم»، وهو عند أبي داود (4302) بلفظ «واتركوا الترك ما تركوكم»، وحسّنه الألباني." },
                { a: "tawhidi", w: "view", q: "وللترك الشجاعة والإقدام", src: sh("imta", 68, "ج1 ص72"), ctx: CTX.tawhidi },
                { a: "ibnbattuta", w: "seen", lead: "عن تركمان الأناضول، وكانت تُسمى بلاد الروم",
                  q: "فأهله أجمل الناس صورا وأنظفهم ملابس وأطيبهم مطاعم واكثر خلق الله شفقة",
                  src: sh("battuta", 547, "ج2 ص161") },
                { a: "ibnbattuta", w: "seen", lead: "عن جماعات «الأخيّة» في الأناضول",
                  q: "ولا يوجد في الدنيا مثلهم أشد احتفالا بالغرباء من الناس وأسرع إلى إطعام الطعام وقضاء الحوائج",
                  src: sh("battuta", 549, "ج2 ص163") },
                { a: "montagu", y: 1717, w: "seen", tr: true, lead: "عن نساء في حمّام عام دخلته بثياب السفر",
                  q: "لا أعرف بلاطًا أوروبيًا كانت سيداته ليعاملن غريبة بمثل هذا الأدب.",
                  orig: "I know no European court where the ladies would have behaved themselves in so polite a manner to a stranger",
                  src: pg(10590, "Lady Mary Wortley Montague, Her Life and Letters", "رسائلها سنة 1717") },
                { a: "blunt", y: 1878, w: "seen", tr: true, lead: "عن ولائم الختان",
                  q: "الأتراك كرماء في كل مناسبة … ويرون العناية بالفقراء والمعوزين واجبًا دينيًا.",
                  orig: "The Turks, hospitable on all occasions … consider it a religious duty to show special regard and attention to the poor and destitute",
                  src: pg(67626, BLUNT) }
            ],
            vices: [
                { a: "muqaffa", w: "view", attr: true, q: "سباع للهراش", src: sh("imta", 66, "ج1 ص70"), ctx: CTX.muqaffa },
                { a: "yazid", w: "seen",
                  q: "أما التركي فلأن ينال الكفاف غصبا أحب إليه من أن ينال الملك عفوا",
                  src: sh("rasail", 56, "ج1 ص59"), ctx: "كلام قائد عربي قاتل معهم، ينقله الجاحظ في وصف بأسهم." },
                { a: "jahiz", w: "seen",
                  q: "وإنما كان عيبهم، والذي يوحش منهم، الحنين إلى الأوطان، وحب التقلب في البلدان، والصبابة بالغارات، والشغف بالنهب",
                  src: sh("rasail", 59, "ج1 ص62"), ctx: "ذكره بعد مدحهم مباشرة، وفي سياق الاعتذار لهم." },
                { a: "ibnfadlan", w: "seen", lead: "عن قبيلة الغُزّ قبل إسلامها",
                  q: "وهم مع ذلك كالحمير الضالة، لا يدينون لله بدين ولا يرجعون إلى عقل ولا يعبدون شيئا",
                  src: sh("fadlan", 54, "ص62"), ctx: "رسول خليفة مسلم يصف بدوًا وثنيين مرّ بهم في الشتاء." },
                { a: "ibnbattuta", w: "seen", lead: "عن أهل الأناضول", q: "إلا أنهم ياكلون الحشيش ولا يعيبون ذلك",
                  src: sh("battuta", 547, "ج2 ص161"), ctx: "استدرك به بعد ثناء طويل عليهم." },
                { a: "deamicis", y: 1877, w: "seen", tr: true,
                  q: "أن يكون متفرجًا عاطلًا في مسرح العالم الكبير، ذلك أسمى ما يطمح إليه التركي.",
                  orig: "to be an idle spectator in the world's great theatre is the Turk's most lofty aspiration",
                  src: pg(52251, "Constantinople, Vol. II (1877)") }
            ],
            saidOf: [
                { p: "ما هم إلا الترك والديلم", a: "jahiz", from: "مثل عربي",
                  mean: "كانت العرب تضربه في العداوة الشديدة. والديلم من أهل الجبال جنوبي بحر قزوين.",
                  src: sh("rasail", 73, "ج1 ص76") },
                { p: "ناقل المسك إلى أرض الترك", a: "thaalibi", from: "مثل عربي",
                  mean: "لمن يهدي الشيء إلى معدنه وأهله. وكان المسك يُجلب من بلادهم.",
                  src: sh("thimar", 1, "ص3") },
                { p: "البركة في الشام والشفقة في الروم", a: "ibnbattuta", from: "الأناضول",
                  mean: "في وصف أهل الأناضول بالرحمة. قال ابن بطوطة: «وانما عني به أهل هذه البلاد».",
                  src: sh("battuta", 547, "ج2 ص161") },
                { p: "آخر خدمة الغز علقة", a: "taymur", from: "مصر",
                  mean: "لمن يكافئ على الإحسان بالإساءة. والعلقة الوجبة من الضرب.",
                  story: "الغُزّ عند العامة هم الترك الذين حكموا مصر. يقول المثل إن من أخلص في خدمتهم ضربوه في آخرها.",
                  src: hw("taymur", 1, "حرف الألف") },
                { p: "جور الغز ولا عدل العرب", a: "taymur", from: "مصر",
                  mean: "في تفضيل سيئات قوم على حسنات آخرين. ورآه تيمور من آثار إكبار العامة لحكامهم وتملقهم لهم.",
                  src: hw("taymur", 4, "حرف الجيم") }
            ],
            saidBy: [
                { p: "بالحيلة يُمسك الأسد، وبالقوة لا يُمسك الفأر", orig: "Alın arslan tutar, küçin sıçgan tutmas", lang: "tr", a: "kashgari", from: "ترك آسيا الوسطى",
                  mean: "الحيلة تبلغ ما لا تبلغه القوة.", src: NURI },
                { p: "بقدر ما يعرف الصياد من حيل يعرف الدب من طرق", orig: "Awçı neçe āl bilse, adıg anca yol bilir", lang: "tr", a: "kashgari", from: "ترك آسيا الوسطى",
                  mean: "لكل ذي حيلة من يقابله بمثلها.", src: NURI },
                { p: "ألوان الإنسان في باطنه، وألوان الدابة على ظاهرها", orig: "Kişi alası içtin, yılkı alası taştın", lang: "tr", a: "kashgari", from: "ترك آسيا الوسطى",
                  mean: "الناس لا يُعرفون من ظاهرهم.", src: NURI },
                { p: "السمكة تفسد من رأسها", orig: "Balık baştan kokar", lang: "tr", a: "blunt", y: 1878, from: "تركيا العثمانية",
                  mean: "فساد القوم من فساد رئيسهم. أوردته بلنت وهي تتكلم عن إصلاح نفقات القصر السلطاني.", src: pg(67626, BLUNT) },
                { p: "العقل للإفرنج، والمال للهند، والأبهة لآل عثمان", orig: "Aklı Frengistan, malı Hindustan, saltanat Âl-i Osman", lang: "tr", a: "blunt", y: 1878, from: "تركيا العثمانية",
                  mean: "لكل أمة ما تُعرف به. واستشهدت به بلنت على ولع العثمانيين بالمظاهر.", src: pg(67626, BLUNT) },
                { p: "بالصبر يصير الحصرم حلوى", a: "bustani", y: 1912, from: "الترك",
                  mean: "الصبر يبلغ بصاحبه ما يريد. والحصرم العنب قبل نضجه.", src: hw("bustani", 4, "الصبر") },
                { p: "الكسلان يحب أكل اللوز، ولكن لا يحب أن يتعب في تكسير قشره", a: "bustani", y: 1912, from: "الترك",
                  mean: "لمن يطلب الغنيمة ولا يحتمل تعبها.", src: hw("bustani", 3, "الكسل") },
                { p: "إذا أغلق الله بابا فتح ألفا", a: "bustani", y: 1912, from: "الترك",
                  mean: "الفرج واسع إذا ضاق وجه منه.", src: hw("bustani", 5, "الضيق") }
            ],
            poems: [
                { a: "dibil", type: "هجاء",
                  lines: [["لقد ضاع أمر الناس حيث يسوسهم", "وصيف وأشناس وقد عظم الخطب"]],
                  on: "من هجائه المعتصم بعد أن قدّم القادة الترك. والبيت في الخليفة وقادته، لا في الترك عامة.",
                  words: [["وصيف وأشناس", "قائدان تركيان"], ["الخطب", "الأمر الشديد"]],
                  src: sh("khulafa", 385, "ص393") },
                { a: "anon", type: "هجاء",
                  lines: [["خليفة في قفص", "بين وصيف وبغا"], ["يقول ما قالا له", "كما تقول الببغا"]],
                  on: "قيلت في الخليفة المستعين حين غلب عليه القائدان التركيان. ورواها المسعودي قبله في مروج الذهب.",
                  words: [["وصيف وبغا", "قائدان تركيان"], ["الببغا", "الببغاء"]],
                  src: sh("khaldun", 31, "ج1 ص33") },
                { a: "yaziji", y: 1878, type: "هجاء",
                  lines: [["أقداركم في عيون الترك نازلة", "وحقكم بين أيدي الترك مغتصب"]],
                  on: "من قصيدته «تنبهوا واستفيقوا أيها العرب»، يحرّض فيها على الحكم العثماني.",
                  words: [["نازلة", "منحطة"]],
                  src: { book: "ديوان إبراهيم اليازجي، موقع الديوان", url: "https://www.aldiwan.net/poem67087.html" } },
                { a: "shawqi", y: 1922, type: "مدح",
                  lines: [["الله أكبر كم في الفتح من عجب", "يا خالد الترك جدد خالد العرب"], ["صلح عزيز على حرب مظفرة", "فالسيف في غمده والحق في النصب"]],
                  on: "«انتصار الأتراك في الحرب والسياسة»، في مصطفى كمال بعد انتصاره على اليونان سنة 1922.",
                  words: [["خالد العرب", "خالد بن الوليد"]],
                  src: hw("shawqi", 4, "انتصار الأتراك في الحرب والسياسة") }
            ],
            notes: [
                { a: "jahiz", w: "told",
                  q: "ولو حصلت عمر التركي وحسبت أيامه لوجدت جلوسه على ظهر دابته أكثر من جلوسه على ظهر الأرض",
                  src: sh("rasail", 45, "ج1 ص48"), ctx: "من كلام القادة الذين فاضلوا بين الترك والخوارج في الحرب." },
                { a: "ibnfadlan", w: "seen", q: "والترك كلهم ينتفون لحاهم إلا أسبلتهم",
                  src: sh("fadlan", 59, "ص67") },
                { a: "ibnbattuta", w: "seen", lead: "عن ترك القبجاق شمالي البحر الأسود",
                  q: "وهؤلاء الأتراك لا يأكلون الخبز ولا الطعام الغليظ، وانما يصنعون طعاما من شيء عندهم شبه أنلي يسمونه الدوقي",
                  src: sh("battuta", 604, "ج2 ص220"), ctx: "وصف أنهم يصبّون عليه اللبن الرائب ويشربون لبن الخيل ويسمونه القمز، وأنهم يرون أكل الحلواء عيبًا." },
                { a: "ibnbattuta", w: "seen", lead: "عن ترك القبجاق",
                  q: "ورأيت بهذه البلاد عجبا من تعظيم النساء عندهم وهن أعلى شأنا من الرجال",
                  src: sh("battuta", 609, "ج2 ص225") },
                { a: "elias", y: 1910, w: "seen", lead: "عن كلاب الآستانة",
                  q: "والناس يرأفون بها ويعدون الشفقة عليها من أكبر الفضائل",
                  src: hw("elias", 7, "الدولة العلية") }
            ]
        },
        {
            id: "armenians", ar: "الأرمن", en: "Armenians",
            old: ["أهل أرمينية"],
            countries: ["Armenia", "Turkey", "Georgia"],
            virtues: [
                { a: "blunt", y: 1878, w: "seen", tr: true, lead: "عن الأرمن الكاثوليك في الدولة العثمانية",
                  q: "مسالمون، منتظمون في عاداتهم، مجدّون، يحبون جمع المال.",
                  orig: "are peaceable, regular in their habits, industrious, and fond of amassing wealth", src: pg(67626, BLUNT) }
            ],
            vices: [
                { a: "blunt", y: 1878, w: "seen", tr: true, lead: "عنهم أيضًا", q: "مقترون، بل بخلاء في تفكيرهم.",
                  orig: "parsimonious and even miserly in their ideas", src: pg(67626, BLUNT), ctx: "واستثنت حبهم للمظاهر وحسن المأكل، فهم ينفقون فيهما." }
            ],
            saidBy: [
                { p: "عقل الأرمني في رأسه، وعقل الجورجي في عينيه.", orig: "The Armenian has his understanding in his head, the Georgian in his eyes.",
                  a: "folk", y: 1901, from: "مثل أرمني", mean: "يفاخرون جيرانهم بالتفكير، ويصفونهم بالأخذ بظاهر ما يرون.", src: pg(11461, ARMLIT) },
                { p: "من قال الحق فلتكن إحدى رجليه في الركاب.", orig: "He who speaks the truth must have one foot in the stirrup.",
                  a: "folk", y: 1901, from: "مثل أرمني", mean: "الصادق معرّض للأذى فليستعد للهرب.", src: pg(11461, ARMLIT) },
                { p: "جرح الخنجر يبرأ، وجرح اللسان لا يبرأ أبدًا.", orig: "The wound of a dagger heals, but that of the tongue, never.",
                  a: "folk", y: 1901, from: "مثل أرمني", mean: "أثر الكلمة أبقى من أثر السلاح، وله نظير في العربية.", src: pg(11461, ARMLIT) }
            ]
        },
        {
            id: "georgians", ar: "الكُرج (الجورجيون)", en: "Georgians",
            old: ["الكرج", "الجرزان", "الأبخاز"],
            countries: ["Georgia"],
            virtues: [
                { a: "polo", y: 1298, w: "told", tr: true, q: "أهلها حسان الوجوه جدًا، رماة مهرة، وجنود من أشجع الناس.",
                  orig: "The people are very handsome, capital archers, and most valiant soldiers", src: pg(10636, POLO) },
                { a: "yaqut", w: "told", q: "ولهم ولاية تنسب إليهم وملك ولغة برأسها وشوكة وقوة وكثرة عدد", src: sh("yaqut", 1983, "ج4 ص446"),
                  ctx: "كتبه بعد أن غلبوا على تفليس وكانت بيد المسلمين." }
            ],
            saidOf: [
                { p: "عقل الأرمني في رأسه، وعقل الجورجي في عينيه.", orig: "The Armenian has his understanding in his head, the Georgian in his eyes.",
                  a: "folk", y: 1901, from: "مثل أرمني", mean: "غمز من الجيران بأن الجورجي يحكم بما يراه.", src: pg(11461, ARMLIT) }
            ]
        },
        {
            id: "uzbeks", ar: "الأوزبك", en: "Uzbeks",
            countries: ["Uzbekistan", "Tajikistan", "Kyrgyzstan"],
            also: "وشمال أفغانستان",
            virtues: [
                { a: "burnes", y: 1834, w: "seen", tr: true, q: "الأوزبك قوم بسطاء، من أسرع الناس إلى التعارف.",
                  orig: "The Uzbeks are a simple people, with whom one gets most readily acquainted", src: pg(58074, "Travels into Bokhara (1834)") },
                { a: "burnes", y: 1834, w: "seen", tr: true, q: "قوم وقورون عراض الوجوه مسالمون.",
                  orig: "a grave, broad-faced, peaceable people", src: pg(58074, "Travels into Bokhara (1834)") }
            ],
            notes: [
                { a: "burnes", y: 1834, w: "seen", tr: true, lead: "عن طريقتهم في الكلام", q: "يتكلمون بنبرة غريبة كأنهم يحتقرونك أو غاضبون عليك.",
                  orig: "they speak in a curious tone of voice, as if they despised or were angry with you", src: pg(58074, "Travels into Bokhara (1834)") }
            ]
        },
        {
            id: "mongols", ar: "المغول", en: "Mongols",
            old: ["التتر", "التتار"],
            countries: ["China", "Russia"],
            also: "ومنغوليا",
            virtues: [
                { a: "huc", y: 1850, w: "seen", tr: true, q: "طبع المغولي على خشونة ظاهره ممتلئ رقةً وطيبة.",
                  orig: "the disposition of the Mongol is full of gentleness and good nature", src: pg(32747, HUC) },
                { a: "huc", y: 1850, w: "seen", tr: true, lead: "عن سخائهم في الدين مع تقشفهم في المعيشة", q: "هؤلاء القوم كرماء، بل مسرفون إسرافًا مدهشًا في كل ما يتصل بالعبادة.",
                  orig: "these people are generous, we might say, astonishingly prodigal in all that concerns religious worship", src: pg(32747, HUC) }
            ],
            vices: [
                { a: "huc", y: 1850, w: "seen", tr: true, q: "المغول لا يعرفون شيئًا من الصناعات.",
                  orig: "The Mongols are strangers to every kind of industry", src: pg(32747, HUC), ctx: "واستثنى اللبابيد ودبغ الجلود والتطريز." },
                { a: "huc", y: 1850, w: "told", tr: true, q: "النفور من العمل وحياة الاستقرار، وحب السلب والنهب، والقسوة … هي الرذائل التي نُسبت إلى التتر المغول في الغالب.",
                  orig: "Aversion to toil and a sedentary life, the love of pillage and rapine, cruelty … are the vices which have been generally attributed to the Mongol Tartars",
                  src: pg(32747, HUC), ctx: "ينقل صورتهم القديمة أيام الغزو، ثم يقول إن أهل زمانه تغيّروا كثيرًا." }
            ]
        },
        {
            id: "indians", ar: "الهنود", en: "Indians",
            old: ["أهل الهند", "أهل السند والهند"],
            countries: ["India"],
            also: "وباكستان وبنغلاديش",
            note: "كانت «الهند» عند القدماء تشمل شبه القارة كلها، ويفرّقون أحيانًا بينها وبين السند.",
            virtues: [
                { a: "qirriyya", w: "view", attr: true, lead: "في وصف البلاد", q: "الهند بحر هادر، وجبلها ياقوت، وشجرها عود، وورقها عطر",
                  src: sh("husn", 950, "ج2 ص337"),
                  ctx: "جاء في ثمار القلوب (ص533) بلا تسمية قائله، ولفظه: «بحرها در»." },
                { a: "sulayman", w: "seen", attr: true,
                  q: "وأهل الهند يعيبون الملاهي، ولا يتخذونها، ولا يشربون الشراب ولا يأكلون الخل لأنه من الشراب، وليس ذلك دين ولكن أنفه",
                  src: sh("sirafi", 43, "ص47"),
                  ctx: "الكتاب الأول من الرحلة يُنسب إلى سليمان التاجر، وفي النسبة خلاف." },
                { a: "jahiz", w: "told",
                  q: "وأما الهند فوجدناهم يقدمون في النجوم والحساب، ولهم الخط الهندي خاصة، ويقدمون في الطب … ولهم الشطرنج، وهي أشرف لعبة وأكثرها تدبيرا وفطنة … وعنهم أخذ كتاب كليلة ودمنة. ولهم رأي ونجدة",
                  src: sh("rasail", 211, "ج1 ص223-224"),
                  ctx: "من رسالة «فخر السودان على البيضان»، وغرضها تعداد مفاخر الأمم السمر." },
                { a: "tawhidi", w: "view", q: "وللهند الفكر والروية والخفة والسحر والأناة",
                  src: sh("imta", 68, "ج1 ص72"), ctx: CTX.tawhidi },
                { a: "idrisi", w: "told",
                  q: "وبسط العدل في أهل الهند طبيعة هولاء لا يعولون على شيء سواه ولفضل عدالتهم وحفظ عقودهم وحسن سيرهم",
                  src: sh("nuzha", 194, "ج1 ص189") },
                { a: "muller", y: 1883, w: "told", tr: true,
                  q: "لو سُئلت تحت أي سماء بلغ العقل البشري أتمّ نموّ لبعض أنفس مواهبه … لأشرت إلى الهند.",
                  orig: "If I were asked under what sky the human mind has most full developed some of its choicest gifts … I should point to India",
                  src: pg(20847, "India: What Can It Teach Us? (1883)"),
                  ctx: "من محاضرات لطلاب كمبردج المرشحين للعمل في إدارة الهند. اعتمد على النصوص السنسكريتية، ولم يزر الهند." },
                { a: "lebon", y: 1887, w: "seen", tr: true, q: "إن عوام الهندوس أفضل من عوام الأوربيين",
                  src: hw("lebon", "2.4", "الصفات المشتركة بين عروق الهند"),
                  ctx: "علّق حكمه على مقياس بعينه: احترام المرء لعادات بلده وشرائعها، والتقوى، والتسامح." }
            ],
            vices: [
                { a: "muqaffa", w: "view", attr: true, q: "أصحاب وهم ومخرقة وشعبذة وحيلة",
                  src: sh("imta", 66, "ج1 ص70"), ctx: CTX.muqaffa },
                { a: "biruni", w: "seen",
                  q: "وذلك أنهم يعتقدون في الأرض أنها أرضهم وفي الناس أنهم جنسهم وفي الملوك أنهم رؤساؤهم وفي الدين أنه نحلتهم وفي العلم أنه ما معهم فيترفعون … ويعجبون بأنفسهم فيجهلون، وفي طباعهم الضن بما يعرفونه",
                  src: sh("hind", 17, "ص20"),
                  ctx: "كتبه في زمن غزوات محمود الغزنوي للهند، وذكر أن الحروب زادت القطيعة. واستدرك أن أوائلهم لم يكونوا على هذه الغفلة." },
                { a: "macaulay", y: 1841, w: "seen", tr: true,
                  q: "ما القرون للجاموس، وما المخلب للنمر … فذلك الخداع للبنغالي.",
                  orig: "What the horns are to the buffalo, what the paw is to the tiger … deceit is to the Bengalee",
                  src: pg(28046, "Critical and Historical Essays, Vol. III"),
                  ctx: "من مقال عن وارن هيستنغز، كتبه مسؤول سابق في حكومة الهند البريطانية. وخصّ به أهل البنغال لا عامة الهنود." }
            ],
            saidOf: [
                { p: "كمهدي العود إلى الهنود", a: "thaalibi", from: "مثل عربي",
                  mean: "لمن يهدي الشيء إلى معدنه وأهله. والهند معدن العود.",
                  story: "قاله الثعالبي معتذرًا وهو يهدي كتابه إلى الأمير الميكالي.",
                  src: sh("thimar", 1, "ص3") },
                { p: "سحرة الهند", a: "thaalibi", from: "مثل عربي",
                  mean: "يُضرب بهم المثل في السحر والبراعة العجيبة. وعلّله الثعالبي بأن للهند السحر والرقى والحساب والشطرنج وخرط التماثيل.",
                  src: sh("thimar", 237, "ص237") }
            ],
            saidBy: [
                { p: "شر المال ما لا ينفق منه وشر الإخوان الخاذل وشر السلطان من خافه البريء وشر البلاد ما ليس فيه خصب ولا أمن",
                  a: "ibnqutayba", from: "الهند، من كتاب مترجم",
                  mean: "الشيء بمنفعته، فإذا غابت صار شرًا.", src: sh("uyun", 50, "ج1 ص55") },
                { p: "من التمس من الإخوان الرخصة عند المشورة ومن الأطباء عند المرض ومن الفقهاء عند الشبهة، أخطأ الرأي وازداد مرضا وحمل الوزر",
                  a: "ibnqutayba", from: "الهند، من كتاب مترجم",
                  mean: "اطلب الصدق ممن تستشيره، لا الموافقة.", src: sh("uyun", 80, "ج1 ص85") },
                { p: "وإنما تشبه بالجبل الوعر فيه الثمار الطيبة والسباع العادية", a: "ibnqutayba", from: "الهند، من كتاب مترجم",
                  mean: "في صحبة السلطان: خيرها كثير وخطرها عظيم.", src: sh("uyun", 69, "ج1 ص74") },
                { p: "العجيب ممن يتكلم بكلمة إن رفعت ضرت وإن لم ترفع لم تنفع", a: "abshihi", from: "الهند، منسوب إلى أحد ملوكها",
                  mean: "في فضل الصمت. ورفع الكلمة نقلها إلى الناس أو السلطان.",
                  story: "من خبر أربعة ملوك اجتمعوا فتكلم كل منهم بحكمة في الصمت.",
                  src: sh("mustatraf", 89, "ص94") },
                { p: "لا يحسن الرقص فيقول: الفناء أعوج", orig: "ناچ نہ جانے آنگن ٹیڑھا", lang: "ur", a: "folk", from: "الهند وباكستان، بالأردية والهندية",
                  mean: "لمن يستر عجزه بالأعذار.", y: 1960,
                  src: { book: "معجم ريختا الأردي", url: "https://www.rekhtadictionary.com/meaning-of-naach-na-jaane-aangan-tedhaa" } }
            ],
            poems: [
                { a: "asla", type: "فخر",
                  lines: [["لقد يعذلني صحبي", "وما ذلك بالأمثل"], ["وفي مدحتي الهند", "وسهم الهند في المقتل"], ["وفيه الساج والعاج", "وفيه الفيل والدغفل"], ["وإن التوتيا فيه", "كمثل الجبل الأطول"], ["وفيه الدارصيني", "وفيه ينبت الفلفل"]],
                  on: "قال الجاحظ: «يفخر بالهند وما أخرجت بلاد الهند». وأورد القزويني القصيدة أطول، وسمّى صاحبها أبا الضلع السندي (آثار البلاد ص128).",
                  words: [["يعذلني", "يلومني"], ["الساج", "شجر عظيم صلب الخشب"], ["الدغفل", "ولد الفيل"], ["التوتيا", "حجر يُكتحل به"], ["الدارصيني", "القرفة"]],
                  src: sh("hayawan", 1648, "ج7 ص104") }
            ],
            notes: [
                { a: "sulayman", w: "seen", attr: true, q: "وأهل الهند يستاكون ولا يأكل احدهم حتى يستاك ويغتسل وليس يفعل ذلك أهل الصين",
                  src: sh("sirafi", 46, "ص50") },
                { a: "idrisi", w: "told",
                  s: "إذا لقي الدائن غريمه خطّ حوله حلقة في الأرض، فيدخلها المدين طائعًا ولا يخرج منها حتى يؤدي ما عليه أو يعفو عنه صاحب الحق.",
                  src: sh("nuzha", 194, "ج1 ص189") },
                { a: "ibnbattuta", w: "seen", lead: "في حرق الأرامل",
                  q: "وإحراق المرأة بعد زوجها عندهم أمر مندوب إليه، غير واجب، لكن من أحرقت نفسها بعد زوجها أحرز أهل بيتها شرفا بذلك",
                  src: sh("battuta", 711, "ج3 ص100"),
                  ctx: "حضر إحراق ثلاث نساء، وقال إنه كاد يسقط عن فرسه لولا أن تداركه أصحابه بالماء." },
                { a: "twain", y: 1897, w: "seen", tr: true,
                  q: "أرض الأحلام والخيال، أرض الغنى الأسطوري والفقر الأسطوري … بلد المئة أمة والمئة لسان.",
                  orig: "the land of dreams and romance, of fabulous wealth and fabulous poverty … the country of a hundred nations and a hundred tongues",
                  src: pg(2895, "Following the Equator (1897)") }
            ]
        },
        {
            id: "sinhalese", ar: "السنهاليون (أهل سيلان)", en: "Sinhalese",
            old: ["أهل سرنديب", "أهل سيلان"],
            countries: ["Sri Lanka"],
            virtues: [
                { a: "ibnbattuta", w: "seen", q: "إلا أنهم يعظمون فقراء المسلمين ويؤوونهم إلى دورهم ويطعمونهم الطعام", src: sh("battuta", 439, "ج2 ص48"),
                  ctx: "وقارنهم بغيرهم من أهل الهند ممن لا يؤاكلون المسلمين." }
            ],
            vices: [
                { a: "knox", y: 1681, w: "seen", tr: true, q: "السنهاليون بطبعهم قوم مالوا إلى الكسل.", orig: "the Chingulays are Naturally, a people given to sloth and laziness",
                  src: pg(14346, KNOX), ctx: "أقام فيهم أسيرًا نحو عشرين سنة. ثم اعتذر لهم بأن ملكهم يأخذ ما يزيد من أموالهم، فلا نفع لهم في الكد." },
                { a: "knox", y: 1681, w: "seen", tr: true, q: "ماكرون غادرون، لا يوثق بهم مهما أكدوا، وكلامهم ليّن مهذب.",
                  orig: "They are crafty and treacherous, not to be trusted upon any protestations: for their manner of speaking is very smooth and courteous", src: pg(14346, KNOX) }
            ]
        },
        {
            id: "maldivians", ar: "أهل المالديف", en: "Maldivians",
            old: ["أهل ذيبة المهل"],
            countries: ["Maldives"],
            virtues: [
                { a: "ibnbattuta", w: "seen", q: "وأهل هذه الجزائر أهل صلاح وديانة وإيمان صحيح ونية صادقة", src: sh("battuta", 881, "ج4 ص57"), ctx: "ولي القضاء عندهم وتزوج منهم." }
            ],
            notes: [
                { a: "ibnbattuta", w: "seen", s: "ذكر أن أبدانهم ضعيفة، وأنه لا عهد لهم بالقتال، وأن سلاحهم الدعاء.", src: sh("battuta", 881, "ج4 ص57") }
            ]
        },
        {
            id: "nepalis", ar: "النيباليون", en: "Nepalis",
            old: ["النيوار", "الغوركا"],
            countries: ["Nepal"],
            virtues: [
                { a: "hamilton", y: 1819, w: "seen", tr: true, lead: "عن النيوار", q: "النيوار قوم مسالمون.", orig: "The Newars are a peaceable people",
                  src: pg(30364, "An Account of the Kingdom of Nepal (1819)") }
            ],
            vices: [
                { a: "hamilton", y: 1819, w: "seen", tr: true, lead: "عن هندوس الجبال", q: "يبدون لي قومًا مخادعين غادرين، قساةً على من تحت أيديهم.",
                  orig: "appear to me a deceitful and treacherous people, cruel and arrogant towards those in their power",
                  src: pg(30364, "An Account of the Kingdom of Nepal (1819)"), ctx: "كاتب من موظفي شركة الهند الشرقية، ونُشر كتابه بعد حربها مع نيبال." }
            ]
        },
        {
            id: "tibetans", ar: "التبتيون", en: "Tibetans",
            old: ["أهل التبّت"],
            countries: ["China", "Nepal", "Bhutan"],
            virtues: [
                { a: "qazwini", w: "told", q: "وفي أهلها رقة طبع وبشاشة وأريحية تبعث على كثرة استعمال الملاهي وأنواع الرقص", src: sh("athar", 77, "ص79") },
                { a: "bird", y: 1894, w: "seen", tr: true, lead: "عن أهل لاداخ", q: "التبتيون صادقون مستقلون ودودون، من ألطف الشعوب.",
                  orig: "the Tibetans truthful, independent, and friendly, one of the pleasantest of peoples", src: pg(4244, "Among the Tibetans (1894)"),
                  ctx: "قارنتهم بجيرانهم الكشميريين الذين ذمّتهم." }
            ],
            vices: [
                { a: "bird", y: 1894, w: "seen", tr: true, q: "أخلاقهم في بعض الوجوه شديدة العيب.", orig: "terribly faulty though their morals are in some respects",
                  src: pg(4244, "Among the Tibetans (1894)"), ctx: "قالته بمعيارها الديني، ثم أكدت أن رأيها الحسن فيهم لم يتغير." }
            ],
            notes: [
                { a: "qazwini", w: "told", q: "فلا يزال الإنسان بها ضاحكا فرحا لا يعرض له الهم والحزن، ولا يكاد يرى بها شيخ حزين أو عجوز كئيبة", src: sh("athar", 77, "ص79"), ctx: "ونسب ذلك إلى هواء بلادهم." }
            ]
        },
        {
            id: "chinese", ar: "الصينيون", en: "Chinese",
            old: ["أهل الصين", "الخطا"],
            countries: ["China", "Hong Kong", "Macau", "Singapore"],
            virtues: [
                { a: "thaalibi", w: "told", q: "وأهل الصين مختصون بصناعة اليد والحذق فى عمل الطرف", src: sh("thimar", 549, "ص543") },
                { a: "ibnbattuta", w: "seen", q: "وأهل الصين أعظم الأمم إحكاما للصناعات، وأشدهم إتقانا فيها", src: sh("battuta", 953, "ج4 ص132") },
                { a: "smith", y: 1899, w: "seen", tr: true, q: "الصيني في الغالب طيب الطبع، معتدل المزاج، مسالم، مستعد لأداء نصيبه في الحياة بلا تهرّب.",
                  orig: "The typical Chinese is a good-natured, even-tempered, peaceable individual, ready to do his part in life without shirking",
                  src: pg(33485, "Village Life in China (1899)") },
                { a: "giles", y: 1911, w: "told", tr: true, q: "من المألوف اليوم أن يقال إن الصينيين مجدّون مقتصدون معتدلون في الشراب.",
                  orig: "to assert that the Chinese are hardworking, thrifty, and sober", src: pg(2076, GILES) }
            ],
            vices: [
                { a: "muqaffa", w: "view", q: "أصحاب أثاث وصنعة، لا فكر لها ولا روية", src: sh("imta", 66, "ج1 ص70"), ctx: CTX.muqaffa },
                { a: "ibnbattuta", w: "seen", q: "وكفار الصين يأكلون لحوم الخنازير والكلاب ويبيعونها في أسواقهم", src: sh("battuta", 948, "ج4 ص127") },
                { a: "smith", y: 1899, w: "view", tr: true, q: "القمار والأفيون رذيلتان توأمان في الجنس الصيني.",
                  orig: "the gambling and the opium habit, twin vices of the Chinese race", src: pg(33485, "Village Life in China (1899)"),
                  ctx: "كتبه مبشر أمريكي، وكان الأفيون قد فُتحت له أسواق الصين بحروب شنّتها بريطانيا." }
            ],
            saidOf: [
                { p: "طرائف الصين", a: "thaalibi", from: "مما يُضرب به المثل عند العرب", mean: "يُضرب للتحف النفيسة. وقال الثعالبي إن العرب كانت تقول لكل طرفة من الأواني «صينية».", src: sh("thimar", 549, "ص543") }
            ],
            saidBy: [
                { p: "أهل الدنيا ما عدانا عمى إلا أهل بابل فإنهم عور", a: "thaalibi", from: "قول نقله الثعالبي عن أهل الصين", mean: "يفخرون بأن صنعتهم لا يبصرها غيرهم، ولا يقاربهم فيها إلا أهل العراق.", src: sh("thimar", 549, "ص543") },
                { p: "ما لم أتكلم بكلمة ملكتها، فإذا تكلمت بها ملكتني", a: "abshihi", from: "منسوب إلى ملك الصين", mean: "من مجلس ذُكر فيه حفظ اللسان.", src: sh("mustatraf", 89, "ص94") },
                { p: "ليست الخمر هي التي تسكر المرء، بل المرء نفسه.", orig: "It is not wine … which makes a man drunk; it is the man himself.", a: "giles", y: 1911, from: "مثل صيني", mean: "الإسراف من صاحبه لا من الشراب.", src: pg(2076, GILES) },
                { p: "لا دواء خير من طبيب متوسط.", orig: "No medicine … is better than a middling doctor", a: "giles", y: 1911, from: "مثل صيني", mean: "ترك العلاج أسلم من علاج من لا يحسنه.", src: pg(2076, GILES) },
                { p: "الغراب أسود في كل مكان.", orig: "The crow is everywhere equally black.", a: "smith", y: 1899, from: "مثل صيني", mean: "العيوب واحدة حيثما كان الناس.", src: pg(33485, "Village Life in China (1899)") }
            ],
            notes: [
                { a: "ibnbattuta", w: "seen", lead: "عن براعتهم في التصوير", q: "ما دخلت قط مدينة من مدنهم ثم عدت إليها إلا ورأيت صورتي وصور أصحابي منقوشة في الحيطان والكواغد",
                  src: sh("battuta", 953, "ج4 ص132") },
                { a: "ibnbattuta", w: "seen", lead: "عن العكّاز", q: "ولكل واحد منهم عكاز يعتمد عليه في المشي، ويقولون: هو الرجل الثالثة", src: sh("battuta", 948, "ج4 ص127") },
                { a: "ibnbattuta", w: "seen", lead: "عن تقشف أغنيائهم", q: "وترى التاجر الكبير منهم الذي لا تحصى أمواله كثرة وعليه جبة قطن خشنة", src: sh("battuta", 948, "ج4 ص127") }
            ]
        },
        {
            id: "koreans", ar: "الكوريون", en: "Koreans",
            old: ["أهل السيلا"],
            countries: ["South Korea"],
            also: "وكوريا الشمالية",
            virtues: [
                { a: "landor", y: 1895, w: "seen", tr: true, q: "بدا لي الكوريون دائمًا أذكياء غاية الذكاء، سريعين في تحصيل المعرفة.",
                  orig: "they always struck me as being extremely intelligent and quick at acquiring knowledge", src: pg(13128, "Corea or Cho-sen (1895)") },
                { a: "underwood", y: 1908, w: "seen", tr: true, q: "الكوريون لا يحملون الحقد، وليسوا شديدي الانتقام ولا القسوة ما لم يُستفزوا كثيرًا.",
                  orig: "The Koreans do not bear malice, nor are they very revengeful or cruel without great provocation", src: pg(50609, "Fifteen Years Among the Top-Knots") }
            ],
            vices: [
                { a: "landor", y: 1895, w: "seen", tr: true, lead: "عن النبلاء", q: "أما العمل باليد فالنبيل الكوري يؤثر الانتحار على شيء مهين كهذا.",
                  orig: "as for manual labour, a Corean nobleman would much prefer suicide to anything so disgraceful", src: pg(13128, "Corea or Cho-sen (1895)") },
                { a: "landor", y: 1895, w: "seen", tr: true, q: "قوم شديدو التطيّر.", orig: "an extremely superstitious race", src: pg(13128, "Corea or Cho-sen (1895)"), ctx: "قاله في اهتمامهم بالأحلام وتعبيرها." }
            ]
        },
        {
            id: "japanese", ar: "اليابانيون", en: "Japanese",
            countries: ["Japan"],
            virtues: [
                { a: "hearn", y: 1904, w: "seen", tr: true, lead: "عن أثر التقاليد في تربيتهم",
                  q: "التقاليد التي فرضت إنكار الذات والطاعة ربّت الشجاعة أيضًا وألزمت بالبِشر.",
                  orig: "the traditions that compelled self-denial and obedience, also cultivated courage, and insisted upon cheerfulness",
                  src: pg(5979, "Japan: An Attempt at Interpretation (1904)") }
            ],
            vices: [
                { a: "hearn", y: 1904, w: "seen", tr: true, q: "وجوه القسوة والأنانية في الخُلق الياباني آخذة في الظهور الآن.",
                  orig: "the hard and selfish aspects of Japanese character are coming to the surface",
                  src: pg(5979, "Japan: An Attempt at Interpretation (1904)"), ctx: "كتبه محب لليابان القديمة يأسى على تغيرها بالمدنية الغربية." },
                { a: "underwood", y: 1908, w: "told", tr: true, lead: "عن العمال في مزارع هاواي", q: "اليابانيون كثيرو الخصام متقلبون.",
                  orig: "the Japanese, who are quarrelsome and unstable", src: pg(50609, "Fifteen Years Among the Top-Knots"),
                  ctx: "نقلته عن أصحاب المزارع وهي تدافع عن الكوريين أمام احتلال اليابان لبلادهم." }
            ],
            saidBy: [
                { p: "الفم باب كل مصيبة.", orig: "Kuchi wa wazawai no kado.", a: "hearn", y: 1899, from: "مثل ياباني بوذي", mean: "حذّر من زلة اللسان.", src: pg(8128, "In Ghostly Japan (1899)") },
                { p: "حلق القلب خير من حلق الرأس.", orig: "Atama soru yori kokoro wo sore.", a: "hearn", y: 1899, from: "مثل ياباني بوذي", mean: "تطهير الباطن أولى من مظهر الرهبنة.", src: pg(8128, "In Ghostly Japan (1899)") },
                { p: "الأعمى لا يخاف الحية.", orig: "Mekura hebi ni ojizu.", a: "hearn", y: 1899, from: "مثل ياباني", mean: "الجاهل بالخطر يُقدم عليه.", src: pg(8128, "In Ghostly Japan (1899)") },
                { p: "الحسنة لا تتجاوز الباب، والسيئة تجري ألف فرسخ.", orig: "Koji mon wo idezu: akuji sen ni wo hashiru.", a: "hearn", y: 1899, from: "مثل ياباني", mean: "الناس يتناقلون القبيح ويسكتون عن الجميل.", src: pg(8128, "In Ghostly Japan (1899)") }
            ],
            poems: [
                { a: "hafiz", y: 1904, type: "مدح", on: "من قصيدة «غادة اليابان»، نشرها في أبريل 1904م أيام الحرب بين اليابان وروسيا، والكلام فيها على لسان فتاة يابانية.",
                  lines: [["إن قومي استعذبوا ورد الردى", "كيف تدعوني ألا أشربا؟"], ["أنا يابانية لا أنثني", "عن مرادي أو أذوق العطبا"], ["هكذا (الميكاد) قد علمنا", "أن نرى الأوطان أما وأبا"]],
                  words: [["الرّدى", "الموت"], ["العطب", "الهلاك"], ["الميكاد", "الميكادو، لقب إمبراطور اليابان"]], src: hw("hafiz", 9, "السياسيات، «غادة اليابان»") }
            ]
        },
        {
            id: "vietnamese", ar: "الفيتناميون", en: "Vietnamese",
            old: ["أهل أنام", "أهل كوشين الصين"],
            countries: ["Vietnam"],
            virtues: [
                { a: "finlayson", y: 1826, w: "seen", tr: true, q: "أهل كوشين الصين أنشط مما قد نظن، إذا اعتبرنا ظلم حكومتهم.",
                  orig: "The Cochin Chinese are more industrious than we should be apt to suspect, considering the oppressive nature of the government", src: pg(45505, FINLAYSON) },
                { a: "mouhot", y: 1861, w: "seen", tr: true, q: "أرى الأنامي نشيطًا حاذقًا ذكيًا شجاعًا.", orig: "I believe the Annamite to be lively, adroit, intelligent, and courageous", src: pg(46559, MOUHOT + " (Vol. 1)") }
            ],
            vices: [
                { a: "mouhot", y: 1861, w: "seen", tr: true, q: "لكنه عنيد حقود مراءٍ كذاب سارق، بطيء الغضب، مخيف إذا غضب.",
                  orig: "but obstinate, vindictive, a dissembler, a liar, and a thief; slow to get into a passion, but terrible when he does so",
                  src: pg(46559, MOUHOT + " (Vol. 1)"), ctx: "كتبه رحالة فرنسي وبلاده تحارب في فيتنام." }
            ]
        },
        {
            id: "lao", ar: "أهل لاوس", en: "Lao",
            countries: ["Laos"],
            virtues: [
                { a: "mouhot", y: 1861, w: "seen", tr: true, q: "وجدتهم، على تطيّرهم، شجعانًا جدًا، ولا سيما من يقطعون هذه الغابة ثماني مرات أو عشرًا في السنة.",
                  orig: "I have found them, although superstitious, very courageous, especially those who traverse this forest eight or ten times a year", src: pg(46560, MOUHOT + " (Vol. 2)") }
            ],
            vices: [
                { a: "mouhot", y: 1861, w: "seen", tr: true, q: "اللاوي متطيّر كالكمبودي، ولعله أشد من السيامي.",
                  orig: "The Laotian is as superstitious as the Cambodian, and perhaps more so than the Siamese", src: pg(46560, MOUHOT + " (Vol. 2)"), ctx: "ومات بينهم بالحمى بعد أشهر من كتابته." }
            ]
        },
        {
            id: "siamese", ar: "السياميون (التايلنديون)", en: "Siamese (Thai)",
            old: ["أهل سيام"],
            countries: ["Thailand"],
            virtues: [
                { a: "finlayson", y: 1826, w: "seen", tr: true, q: "السياميون بلا شك قوم محسنون جدًا، يسرّهم إعانة المحتاج وإطعام الجائع.",
                  orig: "the Siamese are undoubtedly a very charitable people, and appear to take delight in assisting the needy, feeding the hungry", src: pg(45505, FINLAYSON) }
            ],
            vices: [
                { a: "cort", y: 1886, w: "seen", tr: true, q: "السياميون قوم لطاف طيبو الطبع، لكنهم كسالى إلى أبعد حد، وفيهم غرور وسطحية.",
                  orig: "The Siamese are a pleasant, good-natured people, but lazy and indolent to the utmost degree, and vain, shallow, and self-conceited",
                  src: pg(38078, "Siam (G. B. Bacon)"), ctx: "مبشرة تقيس القوم بمعيارها الديني." }
            ]
        },
        {
            id: "malays", ar: "الملايو", en: "Malays",
            old: ["أهل الزابج"],
            countries: ["Malaysia", "Singapore", "Brunei", "Indonesia"],
            virtues: [
                { a: "bird", y: 1883, w: "told", tr: true, q: "الرأي فيهم هنا أنهم أعفّة رقيقون أمناء مضيافون.",
                  orig: "the verdict on them here is that they are chaste, gentle, honest and hospitable", src: pg(3412, "The Golden Chersonese (1883)") }
            ],
            vices: [
                { a: "bird", y: 1883, w: "told", tr: true, q: "لكنهم يكذبون، وفيهم حساسية على الشرف لا يغسل بعض إهاناتها إلا الدم.",
                  orig: "that they tell lies, and that their \"honor\" is so sensitive that blood alone can wipe out some insults to it", src: pg(3412, "The Golden Chersonese (1883)"),
                  ctx: "نقلته عن ضابط بريطاني يحكم المنطقة، وهو محب لهم." }
            ],
            notes: [
                { a: "wallace", y: 1869, w: "seen", tr: true, q: "الملايوي حييّ بارد لا يبدي مشاعره، هادئ.", orig: "The Malay is bashful, cold, undemonstrative, and quiet",
                  src: pg(2539, WALLACE), ctx: "من مقارنة بينه وبين أهل بابوا، ووصفهم بالجرأة والصخب وكثرة الضحك." }
            ]
        },
        {
            id: "javanese", ar: "أهل جاوة وسومطرة", en: "Javanese & Sumatrans",
            old: ["أهل الجاوة"],
            countries: ["Indonesia"],
            virtues: [
                { a: "ibnbattuta", w: "seen", lead: "عن أهل سومطرة", q: "وأهل بلاده شافعية محبون في الجهاد، يخرجون معه تطوعا", src: sh("battuta", 935, "ج4 ص114"), ctx: "يعني سلطانها الملك الظاهر، وذكر تواضعه ومجالسته الفقهاء." },
                { a: "wallace", y: 1869, w: "told", tr: true, lead: "عن أهل جاوة، نقلًا عن كروفورد", q: "قوم مسالمون، ليّنو الانقياد، معتدلون، بسطاء، مجدّون.",
                  orig: "a peaceable, docile, sober, simple, and industrious people", src: pg(2539, WALLACE) }
            ],
            vices: [
                { a: "barbosa", y: 1516, w: "seen", tr: true, lead: "عن أهل جاوة في ملقا", q: "قوم شديدو البراعة، دقيقون في معاملاتهم كلها، خبثاء، مخادعون، قلّما يصدقون.",
                  orig: "They are a people of great ingenuity, very subtle in all their dealings; very malicious, great deceivers, seldom speaking the truth",
                  src: pg(2539, WALLACE), ctx: "تاجر برتغالي كتب عنهم وقومه ينازعونهم تجارة ملقا، ونقله والاس ليقابله بمدح كروفورد." }
            ]
        },
        {
            id: "filipinos", ar: "الفلبينيون", en: "Filipinos",
            countries: ["Philippines"],
            virtues: [
                { a: "comyn", y: 1820, w: "seen", tr: true, q: "أهل الجزر الفلبينية معتدلون بطبعهم، حتى إن رؤية سكران في الشوارع أمر نادر.",
                  orig: "is, by nature, so sober, that the spectacle of a drunken man is seldom noticed in the streets", src: pg(10770, FORMERPH) },
                { a: "wilkes", y: 1845, w: "seen", tr: true, q: "أهل الفلبين مجدّون، يصنعون من البضائع ما يكفي حاجتهم.",
                  orig: "The natives of the Philippines are industrious. They manufacture an amount of goods sufficient to supply their own wants", src: pg(10770, FORMERPH) }
            ],
            vices: [
                { a: "rizal", y: 1890, w: "seen", tr: true, lead: "عن تهمة الكسل", q: "كان الفلبينيون أقل كسلًا بكثير قبل أن تدخل كلمة المعجزة لغتهم.",
                  orig: "the Filipinos were much less lazy before the word miracle was introduced into their language", src: pg(6885, "The Indolence of the Filipino (1890)"),
                  ctx: "ناقد من أهل البلد يحمّل الحكم الإسباني والرهبان تبعة ما صار إليه قومه." }
            ]
        },
        {
            id: "aboriginals", ar: "سكان أستراليا الأصليون", en: "Aboriginal Australians",
            countries: ["Australia"],
            virtues: [
                { a: "cook", y: 1770, w: "seen", tr: true, q: "هم في الحقيقة أسعد منا معشر الأوروبيين بكثير … يعيشون في طمأنينة لا يكدرها تفاوت الأحوال.",
                  orig: "in reality they are far more happier than we Europeans … They live in a Tranquility which is not disturbed by the Inequality of Condition", src: pg(8106, COOK) }
            ],
            notes: [
                { a: "cook", y: 1770, w: "seen", s: "قال إن بعض الناس قد يظنونهم أشقى أهل الأرض، ثم خالفهم، وعلّل سعادتهم بأنهم لا يعرفون الكماليات فلا يطلبونها.",
                  orig: "they may appear to some to be the most wretched People upon Earth", src: pg(8106, COOK) }
            ]
        },
        {
            id: "australians", ar: "الأستراليون", en: "Australians",
            countries: ["Australia"],
            virtues: [
                { a: "twain", y: 1897, w: "seen", tr: true, q: "للناس هنا آداب سهلة ودودة من أول لقاء … هي مودة الإنجليز بلا خجلهم وتحفظهم.",
                  orig: "The people have easy and cordial manners from the beginning … it is English friendliness with the English shyness and self-consciousness left out", src: pg(2895, "Following the Equator (1897)") }
            ]
        },
        {
            id: "maori", ar: "الماوري", en: "Māori",
            countries: ["New Zealand"],
            virtues: [
                { a: "twain", y: 1897, w: "told", tr: true, lead: "عن رأي أوائل المستوطنين فيهم", q: "كان لخيار البيض الذين عاشوا بين الماوري في أول العهد رأي عالٍ فيهم ومحبة قوية لهم.",
                  orig: "The highest class white men who lived among the Maoris in the earliest time had a high opinion of them and a strong affection for them", src: pg(2895, "Following the Equator (1897)") }
            ],
            vices: [
                { a: "cook", y: 1770, w: "told", tr: true, q: "وهم يؤكدون عادة أكل أعدائهم.", orig: "they confirm the Custom of Eating their Enemies", src: pg(8106, COOK), ctx: "سمعه منهم في الحرب بين قبائلهم، وقد تركوا ذلك من زمن بعيد." }
            ],
            notes: [
                { a: "twain", y: 1897, w: "seen", s: "رأى نصبًا إنجليزيًا يصف الماوري بالهمجية، فقال إن في ذلك ظلمًا لقوم قاتلوا بشجاعة عن بيوتهم وبلادهم، وسمّاهم «وطنيي الماوري».",
                  orig: "They fought for their homes, they fought for their country; they bravely fought and bravely fell", src: pg(2895, "Following the Equator (1897)") }
            ]
        },
        {
            id: "fijians", ar: "الفيجيون", en: "Fijians",
            countries: ["Fiji"],
            virtues: [
                { a: "thomson", y: 1908, w: "told", tr: true, lead: "عن استقبالهم أول سفينة أوروبية أقامت عندهم", q: "يبدو أن الأهالي عاملوا زوارهم الغرباء بمودة وكرم.", orig: "the natives appear to have treated their strange visitors with friendliness and hospitality", src: pg(38432, THOMSON) }
            ],
            vices: [
                { a: "thomson", y: 1908, w: "seen", tr: true, q: "الخوف … هو مفتاح الخُلق الفيجي.", orig: "Timidity … is the key to the Fijian character", src: pg(38432, THOMSON),
                  ctx: "موظف بريطاني في الجزيرة، وعلّل الخوف بسطوة الزعماء والعقوبات الدينية." },
                { a: "thomson", y: 1908, w: "seen", tr: true, q: "فتور الفيجيين وكسلهم ناشئان عن مناخهم وطعامهم ونظامهم الجماعي.",
                  orig: "The apathy and indolence of the Fijians arise from their climate, their diet and their communal institutions", src: pg(38432, THOMSON) }
            ]
        },

        /* ======================== أوروبا ======================== */
        {
            id: "rum", ar: "الروم", en: "Rum (Byzantines & Greeks)",
            old: ["بنو الأصفر", "الأروام"],
            countries: ["Greece", "Cyprus", "Turkey"],
            note: "المقصود في أكثر النصوص القديمة أهل الدولة البيزنطية وعاصمتها القسطنطينية. وفي النصوص الحديثة «الأروام» هم اليونان. أما «بلاد الروم» عند ابن بطوطة فهي الأناضول وأهلها يومئذ ترك، فنصوصها في بطاقة الترك.",
            virtues: [
                { a: "amr", w: "seen",
                  q: "إن فيهم لخصالا أربعا: إنهم لأحلم الناس عند فتنة، وأسرعهم إفاقة بعد مصيبة، وأوشكهم كرة بعد فرة وخيرهم لمسكين ويتيم وضعيف، وخامسة حسنة وجميلة: وأمنعهم من ظلم الملوك",
                  src: sh("muslim", 7213, "ج4 ص2222، رقم 2898"),
                  ctx: "قاله وهو خصمهم الذي قاتلهم في الشام ومصر، فهي شهادة عدو." },
                { a: "harun", w: "seen", lead: "عن مائدة الملك للأسرى المسلمين يوم الميلاد",
                  q: "ثم ينادى منادى الملك فيقول وحيوة رأس الملك ما فى هذه الاطعمة شىء من لحم خنزير",
                  src: { ...RUSTA, ref: "ص123" }, ctx: "كان أسيرًا عندهم في القسطنطينية." },
                { a: "ibnfaqih", w: "told",
                  q: "وهم أهل صناعات وحكم وطب، وهم أحذق الأمة بالتصاوير، يصور مصورهم الإنسان حتى لا يغادر منه شيئا … ثم يفصل بين ضحك الشامت وضحك الخجل",
                  src: sh("buldan", 171, "ص183") },
                { a: "tawhidi", w: "view", q: "وللروم العلم والحكمة", src: sh("imta", 68, "ج1 ص72"), ctx: CTX.tawhidi },
                { a: "blunt", y: 1878, w: "seen", tr: true, lead: "عن يونان الدولة العثمانية",
                  q: "لليونان فضائل ومواهب لا تُنكر، وإذا شُجّعت ووُجّهت كانت لهم مادة شعب قوي ناهض.",
                  orig: "the Greeks possess undeniable virtues and talents, which, properly encouraged and guided, have in them the making of a strong progressive people",
                  src: pg(67626, BLUNT) },
                { a: "elias", y: 1910, w: "seen",
                  q: "لا بد لي أن أذكر الحماسة الوطنية المشهورة عن الأروام، وسعيهم وراء ترقية وطنهم وحبهم الشديد له",
                  src: hw("elias", 24, "بلاد اليونان"), ctx: "استدل بأن مباني أثينا العامة شُيّدت من تبرعات الأهالي." }
            ],
            vices: [
                { a: "muqaffa", w: "view", attr: true,
                  q: "لهم أبدان وثيقة وهم أصحاب بناء وهندسة، لا يعرفون سواهما، ولا يحسنون غيرهما",
                  src: sh("imta", 66, "ج1 ص70"), ctx: CTX.muqaffa },
                { a: "jahiz", w: "view",
                  q: "ولو علمت العوام أن النصارى والروم ليست لهم حكمة ولا بيان، ولا بعد روية، إلا حكمة الكف، من الخرط والنجر والتصوير",
                  src: sh("rasail", 1040, "ج3 ص314"),
                  ctx: "من رسالة جدلية في الرد على النصارى، والحرب قائمة مع بيزنطة. وغرضه أن الفلسفة لليونان القدماء لا للروم." },
                { a: "lecky", y: 1869, w: "told", tr: true, lead: "عن الدولة البيزنطية",
                  q: "تكاد تكون، بلا استثناء، أحطّ صورة وأخسّها اتخذتها حضارة حتى اليوم.",
                  orig: "with scarcely an exception, the most thoroughly base and despicable form that civilisation has yet assumed",
                  src: pg(39535, "History of European Morals, Vol. II (1869)"),
                  ctx: "حكم مؤرخ كتب بعد سقوط القسطنطينية بأربعة قرون، على دولة لم يعاصرها." },
                { a: "blunt", y: 1878, w: "seen", tr: true,
                  q: "أكثر ما يُرمى به اليونان قلة الأمانة في معاملة الغرباء.",
                  orig: "The charges raised most frequently against the Greeks are their want of honesty in their dealings with strangers",
                  src: pg(67626, BLUNT),
                  ctx: "رأت في التهمة كثيرًا من الصحة، وردّتها إلى وضعهم رعيةً تحت حكم يكرهونه." },
                { a: "blunt", y: 1878, w: "seen", tr: true,
                  q: "وجدت فيهم قدرًا كبيرًا من الخيلاء والتبجح والعُجب.",
                  orig: "a good deal of vanity, bravado, and overweening conceit", src: pg(67626, BLUNT) }
            ],
            saidOf: [
                { p: "الروم إذا لم تغز غزت", a: "maydani", from: "مثل عربي",
                  mean: "العدو إذا لم يُقهر طلب أن يَقهر. وفيه حثّ على مبادرته.",
                  src: sh("maydani", 1669, "ج1 ص305، رقم 1632") },
                { p: "جزاء سنمار", a: "maydani", from: "مثل عربي، من الحيرة",
                  mean: "لمن يجزي بالإحسان إساءة.",
                  story: "سنمار بنّاء رومي بنى قصر الخورنق بظاهر الكوفة للنعمان بن امرئ القيس، فلما فرغ ألقاه من أعلاه لئلا يبني مثله لغيره.",
                  src: sh("maydani", 845, "ج1 ص159، رقم 828") },
                { p: "أحول من أبي قلمون", a: "maydani", from: "مثل عربي",
                  mean: "لكثير التقلب. وأبو قلمون ضرب من ثياب الروم يتلون ألوانًا للعيون.",
                  src: sh("maydani", 1237, "ج1 ص228، رقم 1215") }
            ],
            saidBy: [
                { p: "أنا على رد ما لم أقل أقدر مني على رد ما قلت", a: "abshihi", from: "بلاد الروم، منسوب إلى قيصر",
                  mean: "الكلمة إذا خرجت لم تُستردّ.",
                  story: "من خبر أربعة ملوك اجتمعوا فتكلم كل منهم بحكمة في الصمت.",
                  src: sh("mustatraf", 89, "ص94") }
            ],
            poems: [
                { a: "adi", type: "مدح ورثاء",
                  lines: [["وبنو الأصفر الكرام ملوك الر", "وم لم يبق منهم مذكور"]],
                  on: "من قصيدة يتعظ فيها بزوال الملوك.",
                  words: [["بنو الأصفر", "الروم"]], src: sh("iqd", 874, "ج3 ص141") },
                { a: "ibnrumi", type: "فخر",
                  lines: [["ونحن بنو اليونان قوم لنا حجى", "ومجد وعيدان صلاب المعاجم"]],
                  on: "يفخر بأصله الرومي، وقد ولد ببغداد.",
                  words: [["حِجى", "عقل"], ["المعاجم", "جمع مَعجَم، وهو موضع العض من العود، كناية عن الصلابة"]],
                  src: hw("aqqad", 3, "حياة ابن الرومي") },
                { a: "mutanabbi", type: "وصف",
                  lines: [["أتوك يجرون الحديد كأنهم", "سروا بجياد ما لهن قوائم"], ["تجمع فيه كل لسن وأمة", "فما تفهم الحداث إلا التراجم"]],
                  on: "بيتان من قصيدته لسيف الدولة في وقعة الحدث سنة 343هـ، يصف جيش الروم وكثرة سلاحه وأجناسه.",
                  words: [["سروا", "ساروا ليلًا"], ["ما لهن قوائم", "غطّى الحديد قوائم الخيل فلا تُرى"], ["اللِّسن", "اللغة"], ["الحُدّاث", "المتحدثون"], ["التراجم", "المترجمون"]],
                  src: hw("mutanabbi", 21, "قافية الميم") },
                { a: "abufiras", type: "هجاء",
                  lines: [["أتزعم يا ضخم اللغاديد أننا", "ونحن أسود الحرب لا نعرف الحربا"], ["فويلك من للحرب إن لم نكن لها", "ومن ذا الذي يضحي ويمسي لها تربا"]],
                  on: "قالها وهو أسير، ردًا على الدمستق قائد الروم حين قال له: إنما أنتم كتّاب ولا تعرفون الحرب.",
                  words: [["اللغاديد", "لحم الحلق"], ["تِربا", "قرينًا ملازمًا"]],
                  src: sh("yatima", 83, "ج1 ص106") }
            ],
            notes: [
                { a: "harun", w: "seen",
                  s: "وصف موكب الملك إلى الكنيسة العظمى: يُفرش الطريق بالحصر والرياحين وتزيَّن الجدران بالديباج، ثم يتقدمه عشرة آلاف شيخ عليهم ديباج أحمر، وعشرة آلاف شاب بديباج أبيض، وعشرة آلاف غلام بديباج أخضر.",
                  src: { ...RUSTA, ref: "ص124" }, ctx: "كان أسيرًا عندهم في القسطنطينية." },
                { a: "ibnbattuta", w: "seen", lead: "عن أهل القسطنطينية",
                  q: "وأكثر أهل هذه المدينة رهبان ومتعبدون وقسيسون … وأهل المدينة من جندي وغيره صغير وكبير يجعلون على رؤوسهم المظلات الكبار شتاء وصيفا والنساء لهن عمائم كبار",
                  src: sh("battuta", 641, "ج2 ص257") }
            ]
        },
        {
            id: "french", ar: "الإفرنج والفرنسيون", en: "Franks & French",
            old: ["الغال", "الإفرنجة", "الفرنجة", "الفرنسيس"],
            countries: ["France", "Belgium", "Luxembourg", "Switzerland", "Andorra"],
            note: "«الإفرنج» عند القدماء أهل غرب أوروبا عمومًا، ومنهم الصليبيون في الشام، ثم خُصّ اللفظ بالفرنسيين.",
            virtues: [
                { a: "usama", w: "seen", q: "ورأى بهائم فيهم فضيلة الشجاعة والقتال ولا غير", src: sh("itibar", 133, "ص132"), ctx: "كتبه أمير قاتلهم في الحروب الصليبية، فأثبت لهم الشجاعة ونفى ما سواها." },
                { a: "qazwini", w: "told", lead: "عن جندهم", q: "وعساكره ذوو بأس شديد لا يرون الفرار أصلا عند اللقاء، ويرون الموت دون ذلك", src: sh("athar", 496, "ص498") },
                { a: "shidyaq", y: 1855, w: "seen", lead: "عن نسائهم، مقارنًا بالإنجليزيات", q: "والظاهر من نساء الفرنسيس اللين والبشاشة", src: sh("saq", 265, "ص265") }
            ],
            vices: [
                { a: "caesar", w: "seen", tr: true, lead: "عن الغال", q: "أمة الغال كلها شديدة التعلق بالخرافات.", orig: "The nation of all the Gauls is extremely devoted to superstitious rites",
                  src: pg(10657, CAESAR, "الكتاب 6، الفصل 16"), ctx: "كتبه القائد الذي كان يغزو بلادهم." },
                { a: "usama", w: "seen", lead: "عمّن وصل منهم حديثًا إلى الشام", q: "فكل من هو قريب العهد بالبلاد الإفرنج اجفى أخلاقا من الذين قد تبلدوا وعاشروا المسلمين", src: sh("itibar", 135, "ص134"), ctx: "وفيه إقرار بأن من عاشر المسلمين منهم حسنت أخلاقه." },
                { a: "qazwini", w: "told", q: "لا يتنظفون ولا يغتسلون في العام إلا مرة أو مرتين بالماء البارد", src: sh("athar", 496, "ص498"), ctx: "كُتب في زمن الحروب الصليبية." },
                { a: "smollett", y: 1766, w: "seen", tr: true, q: "الغرور هو بلا شك الشهوة الغالبة على هذا الشعب المتقلب.",
                  orig: "vanity, which is undoubtedly the ruling passion of this volatile people", src: pg(2311, "Travels Through France and Italy (1766)"), ctx: "كاتب بريطاني عُرف بسوء مزاجه في السفر، وبلاده خارجة من حرب مع فرنسا." }
            ],
            saidOf: [
                { p: "لو خرج الشيطان من جهنم ليقاتل لتقدّم فرنسي في الحال يقبل التحدي.", orig: "Si le diable sortait de l’enfer pour combattre, il se présenterait aussitôt un Français pour accepter le défi.",
                  a: "bohn", y: 1857, from: "مثل فرنسي", mean: "يفخرون بإقدامهم الذي يبلغ التهور.", src: pg(51090, BOHN) },
                { p: "إذا نام الفرنسي هزّ الشيطان مهده.", orig: "Quand le Français dort le diable le berce.", a: "bohn", y: 1857, from: "مثل فرنسي", mean: "لا يسكنون عن الفتنة إلا وهم نيام.", src: pg(51090, BOHN) },
                { p: "الفرنسي يحسن الغناء إذا ابتلّ حلقه.", orig: "Bem canta o Francez, papo molhado.", a: "bohn", y: 1857, from: "مثل برتغالي", mean: "غمز بحب الشراب.", src: pg(51090, BOHN) },
                { p: "الإيطالي عاقل قبل الفعل، والألماني عنده، والفرنسي بعده.", orig: "Gl’Italiani saggi innanzi il fatto, i Tedeschi nel fatto, i Francesi dopo il fatto.", a: "bohn", y: 1857, from: "مثل إيطالي", mean: "يرمون الفرنسي بالعجلة، ويمدحون أنفسهم بالتدبير.", src: pg(51090, BOHN) }
            ],
            saidBy: [
                { p: "شيئًا فشيئًا يبني الطائر عشه.", orig: "Petit à petit l’oiseau fait son nid.", a: "bohn", y: 1857, from: "مثل فرنسي", mean: "الصبر والتدرج يبلغان الغاية.", src: pg(51090, BOHN) },
                { p: "كل طائر يرى عشه جميلًا.", orig: "A tout oiseau son nid est beau.", a: "bohn", y: 1857, from: "مثل فرنسي", mean: "حب المرء لبيته ووطنه.", src: pg(51090, BOHN) }
            ],
            notes: [
                { a: "usama", w: "seen", s: "كان فرسان الداوية أصدقاءه، فإذا زار القدس أخلوا له مسجدًا صغيرًا يصلي فيه. وهجم عليه إفرنجي حديث الوصول يريد أن يصرف وجهه إلى الشرق، فأخرجوه واعتذروا بأنه غريب.", src: sh("itibar", 135, "ص134") },
                { a: "qazwini", w: "told", lead: "سُئل أحدهم عن حلق اللحى فقال", q: "الشعر فضلة أنتم تزيلونها عن سوءاتكم فكيف نتركها نحن على وجوهنا", src: sh("athar", 496, "ص498") }
            ]
        },
        {
            id: "english", ar: "الإنجليز", en: "English",
            old: ["الإنكليز", "الأنكتار"],
            countries: ["United Kingdom"],
            virtues: [
                { a: "voltaire", y: 1733, w: "seen", tr: true, q: "الإنجليز هم الشعب الوحيد على الأرض الذي استطاع أن يضع حدًا لسلطان الملوك بمقاومتهم.",
                  orig: "The English are the only people upon earth who have been able to prescribe limits to the power of kings by resisting them", src: pg(2445, "Letters on England (1733)"), ctx: "كتبه منفي فرنسي يعرّض باستبداد ملوك بلاده." },
                { a: "emerson", y: 1856, w: "seen", tr: true, q: "أرى الإنجليزي أثبت الناس وقوفًا على قدميه.", orig: "I find the Englishman to be him of all men who stands firmest in his shoes", src: pg(39862, "English Traits (1856)") }
            ],
            vices: [
                { a: "shidyaq", y: 1855, w: "seen", lead: "عن نسائهم", q: "فالظاهر من نساء الإنكليز في الغالب الكبر والأنفة والصلف", src: sh("saq", 265, "ص265") },
                { a: "young", y: 1780, w: "seen", tr: true, lead: "إنجليزي يذم قومه مقارنًا بالإيرلنديين", q: "تلك الفظاظة في الصمت العابس الذي يلتفّ به كثير من الإنجليز.",
                  orig: "that incivility of sullen silence with which so many Englishmen seem to wrap themselves up", src: pg(22387, "A Tour in Ireland (1780)") }
            ],
            saidOf: [
                { p: "الحرب مع العالم كله، والسلم مع إنجلترا.", orig: "Con todo el mondo guerra, y paz con Inglaterra.", a: "bohn", y: 1857, from: "مثل إسباني", mean: "تعظيم لقوة إنجلترا وبحريتها.", src: pg(51090, BOHN) },
                { p: "إنجلترا جنة النساء، ومطهر الجيوب، وجحيم الخيل.", orig: "Inghilterra paradiso di donne, purgatorio di borse, e inferno di cavalli.", a: "kelly", y: 1859, from: "مثل إيطالي", mean: "النساء فيها مكرّمات، والعيش غالٍ، والخيل مرهقة.", src: pg(63190, KELLY) },
                { p: "الإنجليزي المتطلين شيطان متجسد.", orig: "L’Inglese italianizzato, un diavolo incarnato.", a: "bohn", y: 1857, from: "مثل إيطالي", mean: "إذا أخذ الإنجليزي طباع غيره أخذ أسوأها.", src: pg(51090, BOHN) },
                { p: "الإنجليزي يبكي، والإيرلندي ينام، والاسكتلندي يمشي حتى يجده.", orig: "The Englishman greets, the Irishman sleeps, but the Scotchman gangs till he gets it.", a: "folk", y: 1862, from: "مثل اسكتلندي", mean: "يعني حالهم إذا طلبوا الطعام، ويمدحون به سعيهم.", src: pg(26150, HISLOP) }
            ],
            notes: [
                { a: "shidyaq", y: 1855, w: "seen", lead: "عن فقر الفلاحين", q: "قد كنت احسب ونحن في الجزيرة أن الإنكليز احسن الناس حالا. وانعم بالا. فلما قدمنا بلادهم وعاشرناهم إذا فلاحوهم أشقى خلق الله", src: sh("saq", 246, "ص246"), ctx: "يعني بالجزيرة مالطة، وكان يعمل فيها لدى الإنجليز." }
            ]
        },
        {
            id: "scots", ar: "الاسكتلنديون", en: "Scots",
            countries: ["United Kingdom"],
            saidOf: [
                { p: "الاسكتلندي وحجر المسنّ من نيوكاسل يجوبان الدنيا.", orig: "A Scotsman and a Newcastle grindstane travel a' the world ower.", a: "folk", y: 1862, from: "مثل اسكتلندي", mean: "يصفون كثرة أسفارهم.", src: pg(26150, HISLOP) },
                { p: "الاسكتلندي عاقل بعد فوات الأوان.", orig: "A Scotsman is aye wise ahint the hand.", a: "folk", y: 1862, from: "مثل اسكتلندي", mean: "ينتقدون أنفسهم بأن الرأي يأتيهم متأخرًا.", src: pg(26150, HISLOP) }
            ],
            saidBy: [
                { p: "الوقت والتفكير يروّضان أشد الحزن.", orig: "Time and thinking tame the strongest grief.", a: "folk", y: 1862, from: "مثل اسكتلندي", mean: "الحزن يخف مع الأيام.", src: pg(26150, HISLOP) }
            ]
        },
        {
            id: "irish", ar: "الإيرلنديون", en: "Irish",
            countries: ["Ireland", "United Kingdom"],
            virtues: [
                { a: "young", y: 1780, w: "seen", tr: true, q: "ضيافتهم لكل قادم، مهما اشتد فقرهم، أفضل من أن تُنسى.", orig: "their hospitality to all comers, be their own poverty ever so pinching, has too much merit to be forgotten", src: pg(22387, "A Tour in Ireland (1780)") },
                { a: "thackeray", y: 1843, w: "seen", tr: true, q: "لا شعب أحرص على التعلم ولا أسرع إليه ولا أشكر للمعروف من الإيرلنديين.",
                  orig: "no people are more eager for learning, more apt to receive it, or more grateful for kindness than the Irish", src: pg(42890, "The Irish Sketch Book (1843)") }
            ],
            vices: [
                { a: "young", y: 1780, w: "seen", tr: true, q: "كسالى في العمل إلى حد الإفراط … مدمنون للشراب كثيرو الشجار، كذابون كبار، لكنهم مهذبون مطيعون.",
                  orig: "Lazy to an excess at work … Hard drinkers and quarrelsome; great liars, but civil, submissive, and obedient", src: pg(22387, "A Tour in Ireland (1780)"), ctx: "إنجليزي في بلد يحكمه قومه، وكان يلوم ملاك الأرض على ظلم الفلاحين." }
            ],
            saidOf: [
                { p: "الإنجليزي يبكي، والإيرلندي ينام، والاسكتلندي يمشي حتى يجده.", orig: "The Englishman greets, the Irishman sleeps, but the Scotchman gangs till he gets it.", a: "folk", y: 1862, from: "مثل اسكتلندي", mean: "غمز بترك السعي إذا جاعوا.", src: pg(26150, HISLOP) }
            ],
            notes: [
                { a: "tynan", y: 1909, w: "seen", tr: true, lead: "إيرلندية تقارن قومها بالإنجليز", q: "تقليل الضيافة آخر ما يقتصد فيه الإيرلندي.", orig: "to curtail his hospitalities would be the last form of retrenchment to an Irishman", src: pg(43623, "Peeps at Many Lands: Ireland (1909)") }
            ]
        },
        {
            id: "germans", ar: "الألمان", en: "Germans",
            old: ["الجرمان", "الألمانية"],
            countries: ["Germany", "Austria", "Switzerland", "Liechtenstein", "Luxembourg"],
            virtues: [
                { a: "tacitus", w: "told", tr: true, q: "في الولائم والضيافة لم تكن أمة على الأرض أسخى منهم.", orig: "In social feasts, and deeds of hospitality, no nation upon earth was ever more liberal and abounding",
                  src: pg(2995, "Tacitus on Germany", "الفصل 21"), ctx: "مدح الجرمان وفي نفسه أن يعيب فساد الرومان." },
                { a: "elias", y: 1910, w: "told", q: "وأشهر ما يذكر عن ألمانيا أن أقوامها عرفوا بالبطش والبسالة في أيام الرومانيين", src: hw("elias", 2, "فصل ألمانيا") },
                { a: "twain", y: 1880, w: "seen", tr: true, q: "هم حارّو القلوب، عاطفيون، مندفعون، متحمسون.", orig: "They are warm-hearted, emotional, impulsive, enthusiastic", src: pg(119, "A Tramp Abroad (1880)"), ctx: "ردّ به على من يصفهم بالبرود." }
            ],
            vices: [
                { a: "tacitus", w: "told", tr: true, q: "الشرب ليلًا ونهارًا بلا انقطاع ليس عيبًا على أحد.", orig: "To continue drinking night and day without intermission, is a reproach to no man", src: pg(2995, "Tacitus on Germany", "الفصل 22") }
            ],
            saidOf: [
                { p: "الألمان عقولهم في أصابعهم.", orig: "Les Allemands ont l’esprit aux doigts.", a: "bohn", y: 1857, from: "مثل فرنسي", mean: "يمدح مهارة أيديهم في الصنعة.", src: pg(51090, BOHN) },
                { p: "يُعرف الإيطالي بغنائه، والفرنسي برقصه، والإسباني بتبختره، والألماني بشربه.", orig: "L'Italiano al cantare, i Francesi al ballare, i Spagnuoli al bravare, i Tedeschi allo sbevacchiare, si conoscono.", a: "kelly", y: 1859, from: "مثل إيطالي", mean: "لكل قوم ما اشتهروا به.", src: pg(63190, KELLY) }
            ],
            saidBy: [
                { p: "ساعة الصباح في فمها ذهب.", orig: "Morgenstunde hat Gold im Munde.", a: "bohn", y: 1857, from: "مثل ألماني", mean: "البركة في البكور.", src: pg(51090, BOHN) },
                { p: "التدريب يصنع الماهر.", orig: "Uebung macht den Meister.", a: "bohn", y: 1857, from: "مثل ألماني", mean: "الإتقان بكثرة المران.", src: pg(51090, BOHN) }
            ]
        },
        {
            id: "swiss", ar: "السويسريون", en: "Swiss",
            countries: ["Switzerland", "Liechtenstein"],
            virtues: [
                { a: "elias", y: 1910, w: "seen", q: "والمعاملة مع السويسريين ليس فيها شيء من التعقيد ولا خوف على السائح من الغبن وسوء المعاملة", src: hw("elias", 8, "فصل سويسرا") },
                { a: "elias", y: 1910, w: "seen", q: "ولا عجب أن يكون أهل سويسرا أصحاب ذكاء متوقد ومناظر حسنة ما دامت بلادهم هذه حالها", src: hw("elias", 8, "فصل سويسرا") }
            ],
            saidOf: [
                { p: "لا مال، لا سويسري.", orig: "Point d’argent, point de Suisse.", a: "bohn", y: 1857, from: "مثل فرنسي", mean: "لا أحد يعمل بلا أجر.", story: "كان الجنود السويسريون يُستأجرون في جيوش أوروبا، ومنها فرنسا، فإذا انقطعت أجورهم انصرفوا.", src: pg(51090, BOHN) }
            ]
        },
        {
            id: "dutch", ar: "الهولنديون", en: "Dutch",
            old: ["الفلمنك"],
            countries: ["Netherlands"],
            virtues: [
                { a: "hough", y: 1901, w: "seen", tr: true, q: "لا يتهرب أبدًا من واجباته المدنية والاجتماعية، لكن حب البيت عنده يأتي بعد شغفه بالحرية والاستقلال مباشرة.",
                  orig: "he never shrinks from civic duties and social intercourse; but his love of home life takes the first place after his passion for liberty and independence", src: pg(8823, "Dutch Life in Town and Country (1901)") }
            ],
            notes: [
                { a: "hough", y: 1901, w: "seen", tr: true, q: "كادت النظافة في هولندا أن تصير مرضًا، والفرك والضرب مستمران من الصباح إلى الليل خارج البيت وداخله.",
                  orig: "cleanliness in Holland has become almost a disease, and scrubbing and banging go on from morning until night both outside and inside a house", src: pg(8823, "Dutch Life in Town and Country (1901)") }
            ],
            saidBy: [
                { p: "الاتحاد يصنع القوة.", orig: "Eendragt maakt magt.", a: "bohn", y: 1857, from: "مثل هولندي", mean: "قوة الضعفاء في اجتماعهم.", src: pg(51090, BOHN) },
                { p: "فقر مع شرف خير من غنى مع عار.", orig: "Beter arm met eere, dan rijk met schande.", a: "bohn", y: 1857, from: "مثل هولندي", mean: "الكرامة قبل المال.", src: pg(51090, BOHN) },
                { p: "كل المناصب فيها دهن.", orig: "Alle ampten zijn smeerig.", a: "bohn", y: 1857, from: "مثل هولندي", mean: "غمز بالرشوة، وكانوا يسمونها «مال التشحيم».", src: pg(51090, BOHN) }
            ]
        },
        {
            id: "belgians", ar: "البلجيكيون", en: "Belgians",
            old: ["البلجيك", "الفلمنك والوالون"],
            countries: ["Belgium", "Luxembourg"],
            virtues: [
                { a: "caesar", w: "seen", tr: true, lead: "عن البلج مقارنة بسائر الغال", q: "أشجع هؤلاء جميعًا البلج.", orig: "Of all these, the Belgae are the bravest", src: pg(10657, CAESAR, "الكتاب 1، الفصل 1"), ctx: "علّله ببعدهم عن الترف وقربهم من الجرمان." },
                { a: "elias", y: 1910, w: "seen", q: "ولهم شهرة واسعة في المصانع الحديدية، وفي الهمة والإقدام على الأمور العظيمة", src: hw("elias", 10, "فصل البلجيك") }
            ],
            notes: [
                { a: "omond", y: 1908, w: "seen", tr: true, q: "البلجيكيون مولعون بالمواكب والمهرجانات.", orig: "The Belgians are very fond of pageants and processions", src: pg(19692, "Peeps at Many Lands: Belgium (1908)") }
            ]
        },
        {
            id: "italians", ar: "الإيطاليون", en: "Italians",
            old: ["الطليان", "أهل رومية", "البنادقة", "الجنوية"],
            countries: ["Italy", "Switzerland", "Malta"],
            virtues: [
                { a: "dickens", y: 1846, w: "seen", tr: true, q: "شعب طيب الطبع بفطرته، صبور، حلو المزاج.", orig: "a people, naturally well-disposed, and patient, and sweet-tempered", src: pg(650, "Pictures from Italy (1846)"), ctx: "وحمّل سوء الحكم وتفرّق الأمراء ما أفسد من طباعهم." },
                { a: "howells", y: 1867, w: "seen", tr: true, q: "اللطف يجري في دم الإيطالي.", orig: "Courtesy is the blood in an Italian's veins", src: pg(14276, "Italian Journeys (1867)") }
            ],
            vices: [
                { a: "howells", y: 1867, w: "seen", tr: true, q: "عيب الكذب الذي ثبّتته في الإيطاليين أجيال طويلة من العبودية يكاد لا يُقتلع.", orig: "the servile defect of falsehood fixed by long generations of slavery in the Italians, is almost ineradicable", src: pg(14276, "Italian Journeys (1867)"), ctx: "كاتب أمريكي كان قنصلًا في البندقية، ويردّ العيب إلى حكم الأجانب." }
            ],
            saidOf: [
                { p: "الإيطاليون يبكون، والألمان يصيحون، والفرنسيون يغنون.", orig: "Les Italiens pleurent, les Allemands crient, et les Français chantent.", a: "bohn", y: 1857, from: "مثل فرنسي", mean: "مقارنة بين غناء الأمم، قالها الفرنسيون فمدحوا أنفسهم.", src: pg(51090, BOHN) },
                { p: "إيطاليا: رؤوس وأعياد وعواصف.", orig: "Italia, teste, feste, e tempeste.", a: "kelly", y: 1859, from: "مثل إيطالي", mean: "كثرة الزعماء والأعياد والفتن، وفي الأصل جناس.", src: pg(63190, KELLY) }
            ],
            saidBy: [
                { p: "من سار على مهل سار بسلام، ومن سار بسلام بلغ بعيدًا.", orig: "Chi va piano, va sano, e chi va sano, va lontano.", a: "bohn", y: 1857, from: "مثل إيطالي", mean: "في التأني السلامة.", src: pg(51090, BOHN) },
                { p: "المترجم خائن.", orig: "Traduttori, traditori.", a: "bohn", y: 1857, from: "مثل إيطالي", mean: "لا تنقل الترجمة كل ما في الأصل، وفيه جناس بين اللفظين.", src: pg(51090, BOHN) }
            ],
            notes: [
                { a: "ibnjubayr", w: "seen", lead: "عن غليام ملك صقلية", q: "وهو كثير الثقة بالمسلمين وساكن اليهم في احواله والمهم من أشغاله، حتى ان الناظر في مطبخته رجل من المسلمين", src: sh("jubayr", 264, "ص267") }
            ]
        },
        {
            id: "spaniards", ar: "الإسبان", en: "Spaniards",
            old: ["الجلالقة", "القشتاليون", "الأصبان"],
            countries: ["Spain", "Andorra"],
            virtues: [
                { a: "yaqub", w: "seen", lead: "عن الجلالقة", q: "ولهم بأس وشدة لا يرون الفرار عند اللقاء", src: sh("bakri", 891, "ج2 ص913"), ctx: "نقله البكري، وأهل الأندلس يومئذ في حرب معهم." },
                { a: "borrow", y: 1843, w: "seen", tr: true, q: "ليس في العالم شعب أصدق شعورًا في معاشرته بما يليق بكرامة الإنسان.", orig: "in their social intercourse no people in the world exhibit a juster feeling of what is due to the dignity of human nature", src: pg(415, "The Bible in Spain (1843)"), ctx: "بروتستانتي أبغض تعصبهم وسُجن عندهم، ثم أنصفهم في هذه." }
            ],
            vices: [
                { a: "yaqub", w: "seen", lead: "عن الجلالقة", q: "وأهله أهل غدر ودناءة أخلاق لا يتنظفون ولا يغتسلون في العام إلا مرة أو مرتين بالماء البارد", src: sh("bakri", 891, "ج2 ص913"), ctx: "وصفُ أهل الأندلس لعدوهم في الشمال." }
            ],
            saidOf: [
                { p: "إذا غنّى الإسباني فإما غاضب وإما مفلس.", orig: "Quando el Español canta, ó rabia, ó no tiene blanca.", a: "bohn", y: 1857, from: "مثل إسباني", mean: "يغنون ليستروا الضيق.", src: pg(51090, BOHN) },
                { p: "نجدة إسبانيا: إما متأخرة وإما لا تأتي.", orig: "Socorros de España, ó tarde, ó nunca.", a: "kelly", y: 1859, from: "مثل إسباني", mean: "ينتقدون بطء دولتهم.", src: pg(63190, KELLY) }
            ],
            saidBy: [
                { p: "الفم المغلق لا يدخله ذباب.", orig: "En boca cerrada no entra mosca.", a: "bohn", y: 1857, from: "مثل إسباني", mean: "السلامة في الصمت.", src: pg(51090, BOHN) },
                { p: "قل لي من تصاحب أقل لك من أنت.", orig: "Dime con quien andas, diréte quien eres.", a: "bohn", y: 1857, from: "مثل إسباني", mean: "المرء على دين خليله.", src: pg(51090, BOHN) },
                { p: "لا تتكلم بالعربية في بيت المغربي.", orig: "En casa del moro no hables algarabía.", a: "bohn", y: 1857, from: "مثل إسباني", mean: "لا تتعالم أمام أهل الشأن. وهو من آثار عهد المسلمين عندهم.", src: pg(51090, BOHN) }
            ]
        },
        {
            id: "andalusians", ar: "أهل الأندلس", en: "Andalusi Muslims",
            old: ["الأندلسيون"],
            countries: ["Spain", "Portugal", "Morocco"],
            virtues: [
                { a: "maqqari", w: "told", q: "وأهل الأندلس أشد خلق الله اعتناء بنظافة ما يلبسون وما يفرشون", src: sh("nafh", 242, "ج1 ص223"), ctx: "نقله المقري عن ابن سعيد، وهو أندلسي يمدح قومه." }
            ],
            vices: [
                { a: "maqqari", w: "told", q: "وهم أهل احتياط وتدبير في المعاش وحفظ لما في أيديهم خوف ذل السؤال، فلذلك قد ينسبون للبخل", src: sh("nafh", 242, "ج1 ص223"), ctx: "ذكر التهمة ثم ردّها بقصة شيخ فقير أكرمه في ليلة باردة." }
            ],
            notes: [
                { a: "maqqari", w: "told", q: "وفيهم من لا يكون عنده إلا ما يقوته يومه، فيطويه صائما ويبتاع صابونا يغسل به ثيابه", src: sh("nafh", 242, "ج1 ص223") }
            ]
        },
        {
            id: "portuguese", ar: "البرتغاليون", en: "Portuguese",
            old: ["البرتقال"],
            countries: ["Portugal"],
            virtues: [
                { a: "beckford", y: 1787, w: "seen", tr: true, q: "تلك اللباقة في الضيافة التي امتاز بها البرتغاليون امتيازًا بينًا.", orig: "all that hospitable courtesy for which the Portuguese are so remarkably distinguished", src: pg(41150, "Italy; with Sketches of Spain and Portugal") }
            ],
            vices: [
                { a: "beckford", y: 1787, w: "seen", tr: true, q: "في التبجح بالوطن وزخرف القول لا تفوق البرتغاليين أمة.", orig: "For patriotic rodomontades and flourishes, no nation excels the Portuguese", src: pg(41150, "Italy; with Sketches of Spain and Portugal") }
            ],
            saidOf: [
                { p: "انزع من الإسباني كل محاسنه يبقَ برتغالي.", orig: "Abstract from Spaniard all his good qualities, and there remains a Portuguese.", a: "kelly", y: 1859, from: "مثل إسباني", mean: "هجاء جار لجاره، وقد حكمت إسبانيا البرتغال ستين سنة.", src: pg(63190, KELLY) },
                { p: "صبيّ خياط برتغالي، لا يعرف الخياطة ويريد أن يقصّ.", orig: "Aprendiz de Portugal, no sabe cozer y quiere cortar.", a: "bohn", y: 1857, from: "مثل إسباني", mean: "يُضرب لمن يتقدم إلى ما لا يحسنه.", src: pg(51090, BOHN) }
            ],
            saidBy: [
                { p: "الماء اللين على الحجر الصلب يضرب حتى يثقبه.", orig: "Agoa molle em pedra dura, tanto dá, até que fura.", a: "bohn", y: 1857, from: "مثل برتغالي", mean: "المداومة تغلب الصعب.", src: pg(51090, BOHN) }
            ]
        },
        {
            id: "maltese", ar: "المالطيون", en: "Maltese",
            countries: ["Malta"],
            virtues: [
                { a: "ballou", y: 1893, w: "seen", tr: true, q: "اعتدال المالطيين في الشراب واضح جدًا.", orig: "That the Maltese are a temperate people is very plain", src: pg(34036, "The Story of Malta (1893)") }
            ],
            notes: [
                { a: "ballou", y: 1893, w: "seen", tr: true, q: "يسمون جزيرتهم زهرة الدنيا.", orig: "proudly call this shadeless island in the middle of the sea, _Fior del Mondo_", src: pg(34036, "The Story of Malta (1893)") }
            ]
        },
        {
            id: "danes", ar: "الدنماركيون", en: "Danes",
            old: ["أهل شلشويق", "النورمان"],
            countries: ["Denmark"],
            virtues: [
                { a: "thomson2", y: 1921, w: "seen", tr: true, lead: "عن صيادي السمك", q: "أكثر الناس مدحًا عند قومهم وعند الأمم صيادو الدنمارك الشجعان الأشداء.", orig: "The class of people most lauded by their own and other nations is that of the brave and hardy fishermen of Denmark", src: pg(20107, "Denmark (Peeps at Many Lands)"), ctx: "لمخاطرتهم بأنفسهم في قوارب النجاة." }
            ],
            vices: [
                { a: "yaqub", w: "seen", lead: "عن غناء أهل شلشويق", q: "لم أسمع غناء أقبح من غناء أهل شلشويق. وهي دندنة تخرج من حلوقهم كنباح الكلاب وأوحش منه", src: sh("athar", 600, "ص602"), ctx: "رآهم في القرن الرابع الهجري، ونقله القزويني." }
            ],
            saidBy: [
                { p: "السواقي الصغيرة الكثيرة تصنع نهرًا كبيرًا.", orig: "Mange Bække smaae, giöre en stor Aa.", a: "bohn", y: 1857, from: "مثل دنماركي", mean: "القليل إلى القليل كثير.", src: pg(51090, BOHN) },
                { p: "الهدايا تديم الصداقة.", orig: "Mude volder at Venskab holder.", a: "bohn", y: 1857, from: "مثل دنماركي", mean: "تهادوا تحابوا.", src: pg(51090, BOHN) }
            ],
            notes: [
                { a: "yaqub", w: "seen", lead: "عن أهل شلشويق", q: "أن الطلاق عندهم إلى النساء، والمرأة تطلق نفسها متى شاءت", src: sh("athar", 599, "ص601") },
                { a: "thomson2", y: 1921, w: "seen", tr: true, q: "الدنماركيون لا يستعجلون أبدًا.", orig: "the Danes never hurry themselves", src: pg(20107, "Denmark (Peeps at Many Lands)") }
            ]
        },
        {
            id: "norwegians", ar: "النرويجيون", en: "Norwegians",
            old: ["النورمان", "أهل نروج"],
            countries: ["Norway"],
            virtues: [
                { a: "elias", y: 1910, w: "seen", q: "وأهل البلاد - بوجه الإجمال - معروفون بالنشاط والصدق والأمانة", src: hw("elias", 4, "فصل أسوج ونروج") },
                { a: "wollstonecraft", y: 1796, w: "seen", tr: true, lead: "عن الفلاحين", q: "في طباعهم صراحة خشنة، وأكثرهم مستقلون.", orig: "The Norwegian peasantry, mostly independent, have a rough kind of frankness in their manner", src: pg(3529, WOLL) }
            ],
            saidOf: [
                { p: "يحمل خشب الصنوبر إلى النرويج.", orig: "Spaanderen naar Noorwegen brengen.", a: "bohn", y: 1857, from: "مثل هولندي", mean: "كمستبضع التمر إلى هجر، لكثرة الصنوبر في بلادهم.", src: pg(51090, BOHN) }
            ]
        },
        {
            id: "swedes", ar: "السويديون", en: "Swedes",
            old: ["أهل أسوج"],
            countries: ["Sweden"],
            virtues: [
                { a: "taylor", y: 1858, w: "seen", tr: true, q: "كلما زدت معرفة بالسويديين زدت يقينًا بأنه ليس في الدنيا أطيب منهم ولا أبسط ولا أصدق.",
                  orig: "The more I see of the Swedes, the more I am convinced that there is no kinder, simpler, and honester people in the world", src: pg(25371, "Northern Travel (1858)") },
                { a: "elias", y: 1910, w: "seen", lead: "عن أهل ستوكهولم في متنزههم", q: "وقد ظهرت على الجميع علامات التأدب والتهذيب وراحة البال من عناء المشاكل الداخلية والخارجية", src: hw("elias", 4, "فصل أسوج ونروج") }
            ],
            vices: [
                { a: "wollstonecraft", y: 1796, w: "seen", tr: true, lead: "عن الفلاحين", q: "أذلّهم البؤس فصار في كلامهم تهذيب قد يقارب عدم الإخلاص.", orig: "rendered more abject by misery, have a degree of politeness in their address which, though it may sometimes border on insincerity", src: pg(3529, WOLL) }
            ],
            saidBy: [
                { p: "السكوت خير من كلام السوء.", orig: "Better silence than ill speech", a: "kelly", y: 1859, from: "مثل سويدي", mean: "قل خيرًا أو اصمت.", src: pg(63190, KELLY) }
            ]
        },
        {
            id: "finns", ar: "الفنلنديون", en: "Finns",
            countries: ["Finland"],
            virtues: [
                { a: "tweedie", y: 1897, w: "seen", tr: true, q: "أهلها في غاية الطيبة والكرم.", orig: "its people are most kind and hospitable", src: pg(27743, TWEEDIE) }
            ],
            vices: [
                { a: "tweedie", y: 1897, w: "seen", tr: true, q: "الطبع الفنلندي بطيء لا يبادر إلى الكلام.", orig: "The Finnish character is slow and does not rush into speech", src: pg(27743, TWEEDIE) }
            ],
            saidBy: [
                { p: "بلادي فراولة، وبلاد غيري توت بري.", orig: "Oma maa mansikka muu maa mustikka", a: "tweedie", y: 1897, from: "مثل فنلندي", mean: "الوطن أحلى من كل بلد.", src: pg(27743, TWEEDIE) },
                { p: "لم يخلق الله العجلة.", orig: "God did not create hurry", a: "tweedie", y: 1897, from: "مثل فنلندي", mean: "مدح التمهل.", src: pg(27743, TWEEDIE) }
            ]
        },
        {
            id: "icelanders", ar: "الآيسلنديون", en: "Icelanders",
            countries: ["Iceland"],
            virtues: [
                { a: "dufferin", y: 1856, w: "seen", tr: true, q: "بلغ من نبل الضيافة الآيسلندية أني أعتقد حقًا أنه لم يكن على بعد خمسين ميلًا شيء لا نناله لو طلبناه.",
                  orig: "so noble is Icelandic hospitality, that I really believe there was nothing within fifty miles round we might not have obtained for the asking", src: pg(3701, "Letters from High Latitudes (1856)") }
            ],
            vices: [
                { a: "burton", y: 1875, w: "seen", tr: true, q: "الآيسلندي بارز في دهاء يعدل دهاء اليانكي واسكتلنديي السهول والمالطيين، إن لم يزد عليه.", orig: "the islander is pre-eminent for a “canniness” which equals, if it does not exceed, that of the Yankee, the lowland Scotch, and the Maltese", src: pg(59584, "Ultima Thule; or, A Summer in Iceland (1875)") }
            ],
            saidBy: [
                { p: "لم يقتل داود جالوت بالكلام.", orig: "David did not slay Goliath with words", a: "kelly", y: 1859, from: "مثل آيسلندي", mean: "العبرة بالفعل لا بالتهديد.", src: pg(63190, KELLY) }
            ]
        },
        {
            id: "slavs", ar: "الصقالبة (السلاف)", en: "Slavs",
            old: ["الصقالبة", "السقالبة"],
            countries: ["Poland", "Czech Republic", "Slovakia", "Slovenia", "Croatia", "Belarus", "Russia", "Serbia", "Bulgaria", "North Macedonia"],
            also: "وأوكرانيا",
            note: "اسم جامع عند العرب لشعوب شرق أوروبا ووسطها، وقد يُطلق على غيرهم من شقر الشمال.",
            virtues: [
                { a: "yaqub", w: "seen", q: "فإن الصقالبة ذوو صولة وبطش، ولولا اختلافهم بكثرة تفرع أعراقهم وتفرق أفخاذهم ما قامت لهم في الشدة أمة من الأمم", src: sh("bakri", 323, "ج1 ص336") },
                { a: "yaqub", w: "seen", q: "وهم يجتهدون في الفلاحة وطلب الأرزاق ويفوقون في ذلك جميع أمم الجوف", src: sh("bakri", 323, "ج1 ص336"), ctx: "«الجوف» عند الأندلسيين جهة الشمال." }
            ],
            notes: [
                { a: "yaqub", w: "seen", lead: "عن خوفهم من الحر", q: "وهم لا يقدمون على السفر إلى بلاد لنقبردية لحرها لأن الحر يطغى عندهم فيهلكون", src: sh("bakri", 324, "ج1 ص337"), ctx: "«لنقبردية» لومبارديا في شمال إيطاليا." }
            ]
        },
        {
            id: "russians", ar: "الروس", en: "Russians",
            old: ["الروسية", "المسكوب"],
            countries: ["Russia", "Belarus"],
            also: "وأوكرانيا",
            note: "«الروسية» الذين وصفهم ابن فضلان تجار ومحاربون على نهر الفولغا، ويرى كثير من المؤرخين أن أصلهم من الشمال الإسكندنافي.",
            virtues: [
                { a: "ibnfadlan", w: "seen", q: "فلم أر أتم أبدانا منهم كأنهم النخل", src: sh("fadlan", 91, "ص101") },
                { a: "dmwallace", y: 1877, w: "seen", tr: true, q: "في الروس كلهم طيبة هادئة تجعلهم شديدي الإحسان إلى جيرانهم.", orig: "all classes of the Russian people have a certain kindly, apathetic good-nature which makes them very charitable towards their neighbours", src: pg(1349, "Russia (1877)") },
                { a: "dmwallace", y: 1877, w: "seen", tr: true, q: "هم أفرادًا وأمةً خالون من الحقد وروح الانتقام خلوًا نادرًا.", orig: "they are, individually and as a nation, singularly free from rancour and the spirit of revenge", src: pg(1349, "Russia (1877)") }
            ],
            vices: [
                { a: "ibnfadlan", w: "seen", q: "وهم أقذر خلق الله", src: sh("fadlan", 93, "ص103"), ctx: "قاله في ترك الاستنجاء والغسل، وهو ينظر إليهم بعين الفقيه." },
                { a: "dmwallace", y: 1877, w: "seen", tr: true, lead: "عن التجار", q: "العيبان الكبيران في طبع التجار الروس، على الرأي الشائع، الجهل وعدم الأمانة.", orig: "The two great blemishes on the character of the Russian merchants as a class are, according to general opinion, their ignorance and their dishonesty", src: pg(1349, "Russia (1877)") }
            ],
            saidBy: [
                { p: "السماء عالية، والقيصر بعيد.", orig: "Heaven is high, and the Tsar is far off.", a: "dmwallace", y: 1877, from: "مثل روسي", mean: "المظلوم لا يجد من يصل إليه.", src: pg(1349, "Russia (1877)") },
                { p: "الصباح أحكم من المساء.", orig: "The morning is wiser than the evening", a: "kelly", y: 1859, from: "مثل روسي", mean: "بيّت الرأي ولا تعجل به.", src: pg(63190, KELLY) },
                { p: "ما فيه عافية الروسي فيه موت الألماني.", orig: "what is health to the Russian is death to the German", a: "dmwallace", y: 1877, from: "مثل روسي", mean: "ساقه عند ذكر الفلاحين يخرجون من الحمام الحار إلى الثلج.", src: pg(1349, "Russia (1877)") }
            ]
        },
        {
            id: "poles", ar: "البولنديون", en: "Poles",
            old: ["البولونيون", "اللاه"],
            countries: ["Poland", "Lithuania"],
            virtues: [
                { a: "stephens", y: 1838, w: "view", tr: true, q: "البولنديون الشجعان الوطنيون … أمة من الجنود.", orig: "the brave and patriotic Poles … a nation of soldiers", src: pg(37947, "Incidents of Travel in Greece, Turkey, Russia, and Poland (1838)"), ctx: "كتبه أمريكي بعد سنوات من قمع روسيا لثورتهم." }
            ],
            vices: [
                { a: "mickiewicz", y: 1834, w: "seen", tr: true, lead: "عن نبلاء قومه", q: "النبلاء البولنديون، مع شجارهم المفرط وولعهم بالقتال، ليسوا أهل حقد.", orig: "the Polish gentry, though beyond measure quarrelsome and eager for fighting, are nevertheless not vindictive", src: pg(28240, "Pan Tadeusz (1834)") }
            ],
            saidOf: [
                { p: "بولندا جحيم الفلاحين، ومطهر أهل المدن، وجنة النبلاء، ومنجم ذهب للأجانب.", orig: "Polen ist der Bauern Hölle … der Bürger Fegefeuer, der Edelleute Himmel, und der Fremden Goldgrube.", a: "kelly", y: 1859, from: "مثل ألماني", mean: "وصف لتفاوت الطبقات فيها قبل تقسيمها.", src: pg(63190, KELLY) }
            ],
            saidBy: [
                { p: "كل امرئ يداه ملتفتتان إلى نفسه.", orig: "Every one has his hands turned towards himself", a: "kelly", y: 1859, from: "مثل بولندي", mean: "كلٌّ يجرّ النار إلى قرصه.", src: pg(63190, KELLY) }
            ]
        },
        {
            id: "lithuanians", ar: "الليتوانيون", en: "Lithuanians",
            countries: ["Lithuania"],
            virtues: [
                { a: "saurus", y: 1922, w: "told", tr: true, lead: "نقلًا عن البعثة البريطانية في كاوناس", q: "الليتوانيون جنود في غاية الشجاعة.", orig: "the Lithuanians are very brave soldiers", src: pg(39888, "Thirty Days in Lithuania in 1919"), ctx: "كاتبه من أصل ليتواني، وبلاده يومئذ تحارب لاستقلالها." }
            ]
        },
        {
            id: "livonians", ar: "أهل ليفونيا (لاتفيا وإستونيا)", en: "Livonians (Latvia & Estonia)",
            countries: ["Latvia", "Estonia"],
            note: "«ليفونيا» اسم قديم للبلاد التي هي اليوم لاتفيا وإستونيا.",
            saidBy: [
                { p: "لعنة القط أخفّ على الفئران من عضته.", orig: "The cat's curse hurts the mice less than her bite", a: "kelly", y: 1859, from: "مثل ليفوني", mean: "الوعيد أهون من الفعل.", src: pg(63190, KELLY) },
                { p: "لا يُذكر الشَّعر في بيت الأقرع.", orig: "Hair is not to be mentioned in a bald man's house", a: "kelly", y: 1859, from: "مثل ليفوني", mean: "راعِ ما يؤذي جليسك.", src: pg(63190, KELLY) },
                { p: "إذا حوِل ولدنا ففي عيني ولد الجار بياض.", orig: "If our child squints, our neighbour's child has a cast in both eyes", a: "kelly", y: 1859, from: "مثل ليفوني", mean: "المرء يهوّن عيب ولده بعيب ولد غيره.", src: pg(63190, KELLY) }
            ]
        },
        {
            id: "czechs", ar: "التشيك", en: "Czechs (Bohemians)",
            old: ["أهل بويمة", "البوهيميون"],
            countries: ["Czech Republic", "Slovakia"],
            virtues: [
                { a: "gleig", y: 1839, w: "seen", tr: true, q: "لم أزر في حياتي شعبًا أطيب ولا أخدم للناس ولا أبعد عن الطمع منهم.", orig: "a kinder, more obliging, and less mercenary people, it has never been my fortune to visit", src: pg(24419, "Germany, Bohemia, and Hungary (1839)") },
                { a: "gbaker", y: 1923, w: "seen", tr: true, q: "التشيكي بطبعه مرح بشوش.", orig: "the Czech is by nature gay and cheerful", src: pg(22776, "From a Terrace in Prague") }
            ]
        },
        {
            id: "hungarians", ar: "المجريون", en: "Hungarians (Magyars)",
            old: ["المجغرية", "المجر", "الهنكر"],
            countries: ["Hungary", "Romania", "Slovakia"],
            virtues: [
                { a: "gerard", y: 1888, w: "seen", tr: true, q: "طبع المجري بسيط صريح إلى حد نادر … لا يُتّهم بالخداع أبدًا.", orig: "The Hungarian’s character is a singularly simple and open one … deceit can never be laid to his charge", src: pg(57168, GERARD) },
                { a: "elias", y: 1910, w: "seen", q: "قلنا إن المجريين اشتهروا بالموسيقى المعروفة عنهم، والحق يقال إنهم اشتهروا أيضا بالرسم والنقش والتصوير والشعر فهم أهل ذوق لطيف", src: hw("elias", 1, "فصل النمسا والمجر") }
            ],
            vices: [
                { a: "gerard", y: 1888, w: "seen", tr: true, q: "قد يُتهم أحيانًا بالقسوة.", orig: "he may sometimes be accused of brutality", src: pg(57168, GERARD) }
            ],
            saidOf: [
                { p: "دون من إسبانيا، وكونت من ألمانيا، ومركيز من فرنسا، وأسقف من إيطاليا، وفارس من نابولي، وهيدالغو من البرتغال، ونبيل من المجر: صحبة لا بأس بها.",
                  orig: "Un don di Spagna, conte d'Allemagna, marchese di Francia, vescovo d'Italia, cavaglier di Napoli, idalgo di Portugullo, nobile d'Ungheria fanno una tal qual compagnia.",
                  a: "kelly", y: 1859, from: "مثل إيطالي", mean: "سخرية من كثرة الألقاب عند هذه الأمم.", src: pg(63190, KELLY) }
            ],
            notes: [
                { a: "ibnrusta", w: "told", lead: "عن المجغرية قبل استقرارهم في أوروبا", q: "ولهم قباب يسيرون مع الكلأ والخصب", src: { ...RUSTA, ref: "ص142" } }
            ]
        },
        {
            id: "romanians", ar: "الرومانيون", en: "Romanians & Moldovans",
            old: ["الأفلاق", "البغدان"],
            countries: ["Romania", "Moldova"],
            virtues: [
                { a: "samuelson", y: 1882, w: "seen", tr: true, lead: "عن الفلاح", q: "فيه صلابة واحتمال كبيران.", orig: "He possesses great hardihood and endurance", src: pg(18240, "Roumania Past and Present (1882)") }
            ],
            vices: [
                { a: "samuelson", y: 1882, w: "seen", tr: true, lead: "عن الفلاح", q: "الفلاح الروماني متمسك بالقديم بطيء الحركة، لكن له صفات ممتازة أيضًا.", orig: "the Roumanian peasant is old-fashioned and slow to move, but he has also excellent qualities", src: pg(18240, "Roumania Past and Present (1882)") },
                { a: "gerard", y: 1888, w: "seen", tr: true, q: "الروماني شديد العناد، لا يسهل إقناعه.", orig: "The Roumanian is very obstinate in character, and does not let himself be easily persuaded", src: pg(57168, GERARD) }
            ]
        },
        {
            id: "bulgarians", ar: "البلغار", en: "Bulgarians",
            old: ["البرغر", "البلقارين"],
            countries: ["Bulgaria", "North Macedonia"],
            virtues: [
                { a: "bakri", w: "told", q: "وهم أمة شداد لا تطاق، والفارس منهم يقاتل أمة من الروم ولا يمتنعون منهم إلا بالجدران", src: sh("bakri", 250, "ج1 ص263") },
                { a: "fox", y: 1915, w: "seen", tr: true, q: "ظهر لي الخُلق البلغاري طيبًا أمينًا صبورًا شجاعًا.", orig: "showed me the Bulgarian national character as kind, honest, patient, courageous", src: pg(22257, "Bulgaria (1915)"), ctx: "مراسل حربي رافق جيشهم في حرب البلقان، وكان يردّ على من يتهمهم بالتوحش." }
            ],
            vices: [
                { a: "blunt", y: 1878, w: "seen", tr: true, lead: "عن الفلاحين", q: "بطء الفهم البيّن في طبع الفلاحين البلغار، ورضاهم بأن يفكر غيرهم عنهم في كبار الأمور.", orig: "The marked slowness of perception in the character of the Bulgarian peasants, and their willingness to allow others to think and act for them in great matters", src: pg(67626, BLUNT) }
            ]
        },
        {
            id: "serbs", ar: "الصرب", en: "Serbs",
            old: ["السرب"],
            countries: ["Serbia", "Bosnia", "Montenegro"],
            virtues: [
                { a: "paton", y: 1845, w: "seen", tr: true, q: "هو شجاع في القتال، مضياف جدًا، يطرب للموسيقى والشعر البسيط الحزين.", orig: "He is brave in battle, highly hospitable; delights in simple and plaintive music and poetry", src: pg(16999, "Servia, Youngest Member of the European Family (1845)") }
            ],
            vices: [
                { a: "paton", y: 1845, w: "seen", tr: true, q: "وهو، خلافًا للبلغاري، كسول جدًا في الزراعة.", orig: "unlike the Bulgarian, he is very lazy in agricultural operations", src: pg(16999, "Servia, Youngest Member of the European Family (1845)"), ctx: "وشبّهه في هذا كله بأهل جبال اسكتلندا." }
            ],
            saidBy: [
                { p: "القلب الفرح يغزل القنّب.", orig: "A joyous heart spins the hemp", a: "kelly", y: 1859, from: "مثل صربي", mean: "النشاط في العمل من طيب النفس.", src: pg(63190, KELLY) },
                { p: "لا يحس المرء بثلاثمئة ضربة على ظهر غيره.", orig: "One does not feel three hundred blows on another's back", a: "kelly", y: 1859, from: "مثل صربي", mean: "ألم الناس هيّن على من لم يذقه.", src: pg(63190, KELLY) }
            ]
        },
        {
            id: "bosnians", ar: "أهل البوسنة والهرسك", en: "Bosnians & Herzegovinians",
            old: ["البشناق"],
            countries: ["Bosnia"],
            virtues: [
                { a: "whitwell", y: 1909, w: "seen", s: "ضاعت مظلتها الثمينة وهي ترسم في سراييفو، فقيل لها: لا بأس، ستعود. فساقت القصة شاهدًا على أمانة الناس.", orig: "one is on the honesty of the people", src: pg(45338, "Through Bosnia and Herzegovina with a Paint Brush (1909)") }
            ]
        },
        {
            id: "montenegrins", ar: "أهل الجبل الأسود", en: "Montenegrins",
            countries: ["Montenegro"],
            virtues: [
                { a: "wyon", y: 1903, w: "seen", tr: true, q: "لا يرى المسافر أهل الجبل الأسود على حقيقتهم، كرماء مهذبين، حتى يبتعد عن الطرق المطروقة.", orig: "It is not till he gets well off the beaten track that he sees the hospitable and courteous Montenegrin as he really is", src: pg(17613, "The Land of the Black Mountain (1903)") }
            ],
            vices: [
                { a: "wyon", y: 1903, w: "seen", tr: true, q: "يحب المال، وهي لعنته … لكنه يحب أيضًا أن يتظاهر بالسيد الذي يأنف من المال.", orig: "The Montenegrin loves money--it is his curse … but he also loves to play the gentleman, who hates sordid money transactions", src: pg(17613, "The Land of the Black Mountain (1903)") }
            ],
            saidBy: [
                { p: "رجل بلا سلاح رجل بلا حرية.", orig: "A man without arms is a man without freedom", a: "wyon", y: 1903, from: "مثل من الجبل الأسود", mean: "تعظيم السلاح عند قوم طالت حروبهم مع جيرانهم.", src: pg(17613, "The Land of the Black Mountain (1903)") }
            ]
        },
        {
            id: "albanians", ar: "الألبان", en: "Albanians",
            old: ["الأرناؤوط"],
            countries: ["Albania", "North Macedonia", "Montenegro"],
            also: "وكوسوفو",
            virtues: [
                { a: "durham", y: 1920, w: "seen", tr: true, q: "الألباني المقدام المجدّ يساوي اثني عشر من أهل الجبل الأسود المغرورين الكسالى.", orig: "The enterprising and industrious Albanian was worth a dozen of the conceited idle Montenegrins", src: pg(19669, "Twenty Years of Balkan Tangle (1920)"), ctx: "كانت تدافع عن قضية الألبان، وحوّلت ودّها عن أهل الجبل الأسود إليهم." }
            ],
            vices: [
                { a: "blunt", y: 1878, w: "seen", tr: true, q: "فيهم الرذائل الخشنة، وفيهم أيضًا الفضائل العفوية لأقوام نصف بدائية.", orig: "they have the rough vices but also the unthinking virtues of semi-savage races", src: pg(67626, BLUNT), ctx: "زوجة قنصل بريطاني تنظر من علٍ، ثم أثنت على شرفهم وفروسيتهم." }
            ]
        },

        /* ======================== أفريقيا ======================== */
        {
            id: "egyptians", ar: "المصريون", en: "Egyptians",
            old: ["القبط", "أهل مصر"],
            countries: ["Egypt"],
            note: "«القبط» في النصوص الأولى هم أهل مصر عند الفتح، ثم صار اللفظ خاصًا بنصاراها.",
            virtues: [
                { a: "herodotus", w: "seen", tr: true, q: "هم أشد الناس تدينًا، يفوقون في ذلك سائر البشر.",
                  orig: "They are religious excessively beyond all other men",
                  src: pg(2707, HERODOTUS, "الكتاب 2، الفقرة 37") },
                { a: "ibnamr", w: "seen", attr: true,
                  q: "قبط مصر أكرم الأعاجم كلها، وأسمحهم يدا، وأفضلهم عنصرا، وأقربهم رحما بالعرب عامة، وبقريش خاصة",
                  src: sh("husn", 23, "ج1 ص18") },
                { a: "maqdisi", w: "seen", lead: "عن جامع الفسطاط بين المغرب والعشاء",
                  q: "جامعهم مغتص بحلق الفقهاء وائمة القراء وأهل الأدب والحكمة",
                  src: sh("ahsan", 206, "ص205"), ctx: "قال إنه عدّ فيه مئة وعشرة مجالس." },
                { a: "abusalt", w: "seen", lead: "عن قدماء المصريين",
                  q: "كان فيهم طائفة من ذوي المعارف والعلوم، وخصوصا علم الهندسة والنجوم",
                  src: sh("khitat", 219, "ج1 ص222") },
                { a: "baghdadi", w: "seen",
                  q: "وأما أبنيتهم ففيها هندسة بارعة وترتيب في الغاية، حتى أنهم قلما يتركون مكانا غفلا خاليا عن مصلحة",
                  src: sh("ifada", 33, "ص38") },
                { a: "ibnkhaldun", w: "seen", lead: "عن القاهرة حين دخلها",
                  q: "فرأيت حاضرة الدنيا وبستان العالم، ومحشر الأمم، ومدرج الذر من البشر، وإيوان الإسلام وكرسي الملك",
                  src: sh("khaldun7", 4665, "ج7 ص649") },
                { a: "lane", y: 1836, w: "seen", tr: true,
                  q: "الإحسان إلى الفقراء والصدقة عليهم فضيلتان يتحلى بهما المصريون بدرجة بارزة.",
                  orig: "Benevolence and charity to the poor are virtues which the Egyptians possess in an eminent degree",
                  src: pg(70796, LANE) },
                { a: "ahmadamin", y: 1953, w: "seen", q: "وقد اشتهر المصريون من قديم بالميل إلى الضحك وحب الهزل",
                  src: hw("amin", 1, "حرف الألف"), ctx: "مصري يصف قومه، وردّ حب النكتة إلى بشاشتهم." }
            ],
            vices: [
                { a: "qirriyya", w: "view", attr: true, q: "وأهل مصر عبيد لمن غلب، أكيس الناس صغارا، وأجهلهم كبارا",
                  src: sh("husn", 950, "ج2 ص337"), ctx: "من جواب طويل للحجاج عن طبائع أهل البلدان، لم يسلم فيه بلد من الذم." },
                { a: "maqdisi", w: "seen", q: "ومن عيوبهم ضعف قلوبهم وقلة ثمارهم", src: sh("ahsan", 206, "ص205") },
                { a: "abusalt", w: "seen",
                  q: "وأما أخلاقهم فالغالب عليها اتباع الشهوات والانهماك في اللذات والاشتغال بالترهات والتصديق بالمحالات وضعف المرائر والعزمات",
                  src: sh("khitat", 88, "ج1 ص91"),
                  ctx: "كتبه بعد أن حُبس في الإسكندرية، كما في عيون الأنباء لابن أبي أصيبعة (ص501)." },
                { a: "ibnkhaldun", w: "seen",
                  q: "كيف غلب الفرح عليهم والخفة والغفلة عن العواقب حتى أنهم لا يدخرون أقوات سنتهم ولا شهرهم وعامة مأكلهم من أسواقهم",
                  src: sh("khaldun", 107, "ج1 ص109"), ctx: "يعلّله بحرارة الهواء، ضمن نظريته في أثر الإقليم في الطباع." },
                { a: "ibnkhaldun", w: "seen", q: "أهل مصر كأنما فرغوا من الحساب",
                  src: sh("khitat", 90, "ج1 ص93"), ctx: "سمعه منه تلميذه المقريزي، وهو مصري. ومراده أنهم لا يبالون كمن أمِن الحساب." },
                { a: "lane", y: 1836, w: "seen", tr: true,
                  q: "الكسل عام في طبقات المصريين كلها، إلا من يضطر إلى كسب عيشه بعمل يدوي شاق.",
                  orig: "Indolence pervades all classes of the Egyptians, excepting those who are obliged to earn their livelihood by severe manual labour",
                  src: pg(70796, LANE), ctx: "علّله بالمناخ وخصب الأرض." },
                { a: "lane", y: 1836, w: "seen", tr: true, q: "والمصريون أيضًا شديدو العناد.",
                  orig: "The Egyptians are also excessively obstinate",
                  src: pg(70796, LANE), ctx: "مثّل له بصبر الفلاحين على الضرب قبل أن يدفعوا الضرائب." }
            ],
            saidOf: [
                { p: "نيلها عجب، وأرضها ذهب، وخيرها جلب، وملكها سلب، ومالها رغب، وفي أهلها صخب، وطاعتهم رهب، وسلامهم شعب، وحربهم حرب، وهي لمن غلب",
                  a: "maqrizi", from: "قول سائر، لم يُسمَّ قائله",
                  mean: "وصف مسجوع يجمع خيرات مصر وتقلب أمرها. وقوله «وهي لمن غلب» أي تدين للأقوى.",
                  src: sh("khitat", 47, "ج1 ص50") },
                { p: "إيش جمع الشامي على المصري؟", a: "taymur", from: "مصر",
                  mean: "في اجتماع المتباينين.", src: hw("taymur", 1, "حرف الألف") }
            ],
            saidBy: [
                { p: "امشي دغري يحتار عدوك فيك", a: "taymur", from: "مصر",
                  mean: "الزم الاستقامة يعجز عدوك عن الطعن فيك. و«دغري» كلمة من التركية.", src: hw("taymur", 1, "حرف الألف") },
                { p: "إردب ما هو لك ما تحضر كيله؛ تتغبر دقنك وتتعب في شيله", a: "taymur", from: "مصر",
                  mean: "لا تتعرض لما لا يعنيك. والإردب مكيال مصري.", src: hw("taymur", 1, "حرف الألف") },
                { p: "الجديد الأبيض ينفع في النهار الإسود", a: "taymur", from: "مصر",
                  mean: "في الحث على الادخار لوقت الشدة. والجديد نقد فضي قديم، ويقال اليوم: القرش الأبيض.", src: hw("taymur", 4, "حرف الجيم") }
            ],
            poems: [
                { a: "abunuwas", type: "هجاء",
                  lines: [["محضتكم يا أهل مصر نصيحتي", "ألا فخذوا من ناصح بنصيب"], ["رماكم أمير المؤمنين بحية", "أكول لحيات البلاد شروب"], ["فإن يك باق أفك فرعون فيكم", "فإن عصا موسى بكف خصيب"]],
                  on: "ارتجلها في الجامع حين مازحه أمير مصر الخصيب بأنه شاعر لا خطيب، كما في وفيات الأعيان (ج2 ص97).",
                  words: [["محضتكم", "أخلصت لكم"], ["الحية", "أراد بها الخصيب والي مصر للرشيد"]],
                  src: sh("khitat", 88, "ج1 ص91") },
                { a: "mutanabbi", type: "هجاء",
                  lines: [["وماذا بمصر من المضحكات", "ولكنه ضحك كالبكا"]],
                  on: "من هجائه كافورًا الإخشيدي بعد هربه من مصر، غاضبًا لأنه لم يولّه ولاية.",
                  src: hw("mutanabbi", 4, "قافية الهمزة") },
                { a: "mutanabbi", type: "هجاء",
                  lines: [["نامت نواطير مصر عن ثعالبها", "فقد بشمن وما تفنى العناقيد"]],
                  on: "من هجائه كافورًا ليلة رحيله عن مصر. يلوم سادتها على غفلتهم.",
                  words: [["النواطير", "حراس الكروم، وأراد بهم السادة"], ["الثعالب", "أراد بها الأراذل الناهبين"], ["بشمن", "أتخمن من كثرة الأكل"], ["العناقيد", "الأموال"]],
                  src: hw("mutanabbi", 9, "قافية الدال") },
                { a: "shawqi", y: 1894, type: "فخر",
                  lines: [["وبنينا فلم نخل لبان", "وعلونا فلم يجزنا علاء"], ["وملكنا فالمالكون عبيد", "والبرايا بأسرهم أسراء"], ["قل لبان بنى فشاد فغالى", "لم يجز مصر في الزمان بناء"]],
                  on: "من «كبار الحوادث في وادي النيل»، ألقاها في مؤتمر المستشرقين بجنيف سنة 1894.",
                  words: [["لم يجزنا", "لم يتجاوزنا"], ["البرايا", "الخلق"]],
                  src: hw("shawqi", 1, "كبار الحوادث في وادي النيل") }
            ],
            notes: [
                { a: "herodotus", w: "seen",
                  s: "رأى عاداتهم معكوسة عن سائر الناس: النساء في السوق يتاجرن والرجال في البيوت ينسجون، والرجال يحملون على رؤوسهم والنساء على أكتافهن، ويأكلون في الطريق لا في البيت.",
                  orig: "manners and customs in a way opposite to other men in almost all matters",
                  src: pg(2707, HERODOTUS, "الكتاب 2، الفقرة 35") },
                { a: "maqdisi", w: "told", lead: "عن سخرية أهل الشام منهم",
                  q: "يقولون مطر أهل مصر الندى، وطيرهم الحدا",
                  src: sh("ahsan", 206, "ص205"), ctx: "الراوي نفسه من بيت المقدس، وصدّر النقل بقوله: «وأهل الشام ابدا يعيبونهم ويسخرون منهم»." },
                { a: "baghdadi", w: "seen", lead: "عن معامل التفريخ",
                  q: "من ذلك حضانة الفراريج بالزبل، فإنه قلما ترى بمصر فراريج عن حضان الدجاجة",
                  src: sh("ifada", 12, "ص17"), ctx: "وصف بيوتًا يسع الواحد منها ألفي بيضة." },
                { a: "baghdadi", w: "seen", lead: "عن الطعام",
                  q: "وأما المحليات فغريبة وذلك أنهم يتخذون الدجاج بأصناف من الحلويات",
                  src: sh("ifada", 37, "ص42") },
                { a: "ibnbattuta", w: "seen",
                  q: "وأهل مصر ذوو طرب وسرور ولهو، شاهدت بها مرة فرجة بسبب برء الملك الناصر من كسر أصاب يده",
                  src: sh("battuta", 180, "ج1 ص203"), ctx: "زيّن أهل الأسواق حوانيتهم بالحلل والحلي أيامًا." },
                { a: "lane", y: 1836, w: "seen",
                  s: "يجلّون الخبز إجلالًا شديدًا. رأى مرارًا من يلتقط كسرة من الطريق فيضعها على شفتيه وجبهته ثلاثًا، ثم ينحّيها جانبًا لتأكلها الكلاب ولا تُداس.",
                  orig: "They show a great respect for bread, as the staff of life",
                  src: pg(70796, LANE) }
            ]
        },
        {
            id: "maghrebis", ar: "أهل المغرب", en: "Moors of the Maghreb",
            old: ["المغاربة", "أهل العُدوة"],
            countries: ["Morocco", "Tunisia", "Algeria"],
            virtues: [
                { a: "meakin", y: 1905, w: "seen", tr: true,
                  q: "المغربي في الغالب ودود مضياف، لا ينسى المعروف، وهو رجل يستحق الاحترام.",
                  orig: "the average Moor is genial and hospitable, does not forget a kindness, and is a man whom one can respect",
                  src: pg(18764, "Life in Morocco (1905)") }
            ],
            vices: [
                { a: "maqdisi", w: "seen", q: "واجفاها وأثقلها واغشها قوما وأكثرها مدنا وأوسعها أرضا المغرب",
                  src: sh("ahsan", 34, "ص33"), ctx: "من مفاضلة بين الأقاليم كتبها مشرقي." },
                { a: "richardson", y: 1845, w: "seen", tr: true, q: "المغاربة قوم فيهم حذر وارتياب بلا شك.",
                  orig: "The Moors are certainly a timid and suspicious race",
                  src: pg(10355, "Travels in Morocco, Vol. 1"), ctx: "كتبه بعد أن مُنع من مقابلة السلطان في مسعاه لإلغاء الرق." }
            ],
            notes: [
                { a: "meakin", y: 1905, w: "seen", s: "تقديم الشاي ثلاثة أكواب، وصاحب البيت المغربي سريع الفطنة إلى ضيفه إن اكتفى، فيمهّد له الاعتذار بلطف.",
                  orig: "Three cups of their most fragrant tea is the orthodox allowance", src: pg(18764, "Life in Morocco (1905)") }
            ]
        },
        {
            id: "berbers", ar: "البربر (الأمازيغ)", en: "Berbers (Amazigh)",
            old: ["المغاربة", "صنهاجة", "زناتة", "مسوفة"],
            countries: ["Morocco", "Algeria", "Tunisia", "Mauritania", "Niger"],
            also: "وليبيا ومالي",
            virtues: [
                { a: "ibnkhaldun", w: "seen",
                  q: "من عز الجوار وحماية النزيل، ورعي الأذمة والوسائل والوفاء بالقول والعهد والصبر على المكارم والثبات في الشدائد",
                  src: sh("khaldun7", 3553, "ج6 ص136"), ctx: "من فصل في تاريخه عدّد فيه فضائلهم، وقد عاش بينهم وعمل لدولهم." },
                { a: "meakin", y: 1905, w: "seen", tr: true, lead: "عن أهل السوس",
                  q: "لأهل السوس أعلى سمعة في الأمانة.",
                  orig: "the Susis have the highest reputation for honesty", src: pg(18764, "Life in Morocco (1905)") }
            ],
            vices: [
                { a: "qazwini", w: "told", q: "وهم أحفى خلق الله وأكثرهم بطشا، وأسرعهم إلى الفتنة وأطوعهم لداعية الضلالة",
                  src: sh("athar", 161, "ص163"), ctx: "كتبه مشرقي لم يرهم، وساق بعده أحاديث في ذمهم لا تصح، فتركتها." }
            ],
            notes: [
                { a: "ibnbattuta", w: "seen", lead: "عن مسّوفة في إيوالاتن",
                  q: "ولا ينتسب أحدهم إلى أبيه بل ينتسب لخاله، ولا يرث الرجل إلا ابناء أخته دون بنيه",
                  src: sh("battuta", 1055, "ج4 ص245"), ctx: "تعجّب من ذلك مع محافظتهم على الصلوات وتعلم الفقه وحفظ القرآن." }
            ]
        },
        {
            id: "west-sudanese", ar: "أهل السودان الغربي", en: "Peoples of Mali, Ghana & Takrur",
            old: ["السودان", "التكرور", "أهل مالي", "أهل غانة"],
            countries: ["Senegal", "The Gambia", "Guinea", "Guinea-Bissau", "Mauritania", "Burkina Faso", "Niger", "Cote d'Ivoire", "Sierra Leone"],
            also: "ومالي",
            note: "«بلاد السودان» عند القدماء ما وراء الصحراء من غرب أفريقيا، لا دولة السودان اليوم.",
            virtues: [
                { a: "ibnbattuta", w: "seen", lead: "عن أهل مالي",
                  q: "فمن أفعالهم الحسنة قلة الظلم، فهم أبعد الناس عنه وسلطانهم لا يسامح أحدا في شيء منه، ومنها شمول الأمن في بلادهم فلا يخاف المسافر فيها ولا المقيم من سارق ولا غاصب",
                  src: sh("battuta", 1075, "ج4 ص265") },
                { a: "ibnbattuta", w: "seen", lead: "عن أهل مالي", q: "ومنها عنايتهم بحفظ القرآن العظيم وهم يجعلون لأولادهم القيود إذا ظهر في حقهم التقصير في حفظه، فلا تفك عنهم حتى يحفظوه",
                  src: sh("battuta", 1075, "ج4 ص265") },
                { a: "park", y: 1799, w: "seen", tr: true, lead: "عن الماندنغو",
                  q: "الماندنغو خاصةً قوم شديدو الرقة، فيهم بشاشة وفضول وسذاجة وحب للإطراء.",
                  orig: "The Mandingoes, in particular, are a very gentle race, cheerful in their dispositions, inquisitive, credulous, simple, and fond of flattery",
                  src: pg(5305, "Travels in the Interior of Africa, Vol. 2 (1799)") }
            ],
            vices: [
                { a: "ibnkhaldun", w: "told", q: "قد رأينا من خلق السودان على العموم الخفة والطيش وكثرة الطرب فتجدهم مولعين بالرقص على كل توقيع",
                  src: sh("khaldun", 106, "ج1 ص108"), ctx: "ردّ به على من جعل سببه ضعف العقل، وعلّله بحرارة الهواء، وقال مثله في أهل مصر." },
                { a: "ibnbattuta", w: "seen", lead: "عن أهل مالي", q: "ومن مساوىء أفعالهم كون الخدم والجواري والبنات الصغار يظهرن للناس عرايا",
                  src: sh("battuta", 1075, "ج4 ص265"), ctx: "عدّ المحاسن والمساوئ معًا في فصل واحد، وبدأ بالمحاسن." }
            ],
            notes: [
                { a: "ibnbattuta", w: "seen", lead: "عن يوم الجمعة في مالي", q: "ولو لم يكن لأحدهم إلا قميص خلق غسله ونظفه وشهد به الجمعة",
                  src: sh("battuta", 1075, "ج4 ص265"), ctx: "وذكر أن من لم يبكّر إلى المسجد لم يجد موضعًا للصلاة من الزحام." },
                { a: "park", y: 1799, w: "seen", s: "نقل أن البيض على الساحل يرمون الماندنغو بالكسل، ثم ردّ التهمة وقال إن قلة من الناس يعملون أشد منهم إذا دعت الحاجة.",
                  orig: "are considered by the whites on the coast as an indolent and inactive people—I think without reason",
                  src: pg(5305, "Travels in the Interior of Africa, Vol. 2 (1799)") }
            ]
        },
        {
            id: "hausa-yoruba", ar: "الهوسا واليوروبا", en: "Hausa & Yoruba",
            old: ["أهل كانم وبرنو", "اليوربّا"],
            countries: ["Nigeria", "Niger", "Benin"],
            virtues: [
                { a: "huish", y: 1836, w: "told", tr: true, lead: "عن الهوسا",
                  q: "يقال إن أهلها أجمل أهل تلك الناحية من أفريقيا وأكثرهم عملًا وذكاءً.",
                  orig: "the people of which are said to be the handsomest, most industrious, and most intelligent in that part of Africa",
                  src: pg(12667, LANDER) },
                { a: "huish", y: 1836, w: "told", tr: true, lead: "عن اليوروبا", q: "يبدون قومًا رفيقين طيبين، محبين لنسائهم وأولادهم ولبعضهم بعضًا.",
                  orig: "the Youribanies appeared to be a gentle and a kind people, affectionate to their wives and children, and to one another",
                  src: pg(12667, LANDER) }
            ]
        },
        {
            id: "fante", ar: "الفانتي والأشانتي", en: "Fante & Ashanti",
            old: ["أهل ساحل الذهب"],
            countries: ["Ghana"],
            virtues: [
                { a: "kingsley", y: 1899, w: "told", tr: true, lead: "عن الفانتي", q: "أكثر الأهالي من قبيلة الفانتي، وما أحسنهم من قوم وأذكاهم.",
                  orig: "The people are chiefly of the Fantee tribe, and a fine and intelligent race they are",
                  src: pg(38870, "West African Studies (1899)") },
                { a: "kingsley", y: 1899, w: "told", tr: true, lead: "عن أهل أكرا", q: "أهل أكرا قوم حسان جدًا، نظيفون.",
                  orig: "These Accra people are a very fine race, clean", src: pg(38870, "West African Studies (1899)") }
            ]
        },
        {
            id: "kanuri", ar: "أهل برنو وكانم", en: "Kanuri of Bornu & Kanem",
            old: ["برنو", "كانم"],
            countries: ["Chad", "Nigeria", "Niger", "Cameroon"],
            virtues: [
                { a: "huish", y: 1836, w: "told", tr: true, q: "هم بسطاء طيبو الطبع، لكنهم محرومون من كل ثقافة عقلية.", orig: "simple, and good natured, but destitute of all intellectual culture", src: pg(12667, LANDER), ctx: "حكم رحالة لم يعرفوا لغتهم. وكانت برنو دولة إسلامية قديمة فيها العلماء." }
            ],
            notes: [
                { a: "ibnbattuta", w: "told", q: "وأهلها مسلمون لهم ملك اسمه ادريس لا يظهر للناس ولا يكلمهم الا من وراء حجاب", src: sh("battuta", 1085, "ج4 ص275") }
            ]
        },
        {
            id: "congo-peoples", ar: "شعوب الغابون والكونغو وأنغولا", en: "Peoples of Gabon, Congo & Angola",
            old: ["الفانغ", "المبونغوي", "أهل الكونغو"],
            countries: ["Gabon", "Cameroon", "Congo", "Central Africa", "Angola"],
            virtues: [
                { a: "burton", y: 1876, w: "seen", tr: true, lead: "عن الفانغ في الغابون",
                  q: "من عاملهم فضّلهم على أهل الساحل في الأمانة والرجولة.",
                  orig: "Those who have dealings with the Fán universally prefer them in point of honesty and manliness to the Mpongwe and Coast races",
                  src: pg(5760, "Two Trips to Gorilla Land, Vol. 1 (1876)") },
                { a: "huish", y: 1836, w: "told", tr: true, lead: "عن أهل نهر الكونغو",
                  q: "كانوا مرحين كسالى، لطاف المعشر، مضيافين كرماء.",
                  orig: "The people were merry, idle, good-humoured, hospitable, and liberal",
                  src: pg(12667, LANDER) },
                { a: "kingsley", y: 1897, w: "seen", tr: true, lead: "عن الأفريقي عمومًا",
                  q: "أعترف أني أحب الأفريقي في الجملة، وهو ما لم أتوقعه حين جئت الساحل وأنا أظنه همجيًا قاسيًا، وذلك خطأ يسير تتخلص منه متى عرفته.",
                  orig: "that is a trifling error you soon get rid of when you know him",
                  src: pg(5891, "Travels in West Africa (1897)") }
            ],
            vices: [
                { a: "monteiro", y: 1875, w: "seen", tr: true, lead: "عن أهل أنغولا",
                  q: "الزنجي ليس ميالًا إلى القسوة … لكن ليس عنده أدنى فكرة عن الرحمة أو الشفقة بالمتألم.",
                  orig: "The negro is not cruelly inclined … but at the same time he has not the slightest idea of mercy, pity, or compassion for suffering",
                  src: pg(68110, "Angola and the River Congo (1875)"), ctx: "كاتب استعماري كان يستغل المناجم ويستخدم العمال الأهالي، وعمّم حكمه عليهم." }
            ],
            notes: [
                { a: "monteiro", y: 1875, w: "seen", s: "استحسن من عاداتهم أنهم يديرون وجوههم إذا بصقوا، ثم يغطون البصاق بالتراب بأقدامهم، وقال إن على بلاد أكثر تمدنًا أن تقتدي بهم.",
                  orig: "might be imitated with advantage by more civilized countries", src: pg(68110, "Angola and the River Congo (1875)") }
            ]
        },
        {
            id: "abyssinians", ar: "الأحباش", en: "Abyssinians (Ethiopians)",
            old: ["الحبشة", "الحبش", "أكسوم"],
            countries: ["Ethiopia", "Djibouti"],
            virtues: [
                { a: "nabi", w: "told", attr: true, lead: "عن أرض الحبشة وملكها", q: "فإن بها ملكا لا يظلم أحد عنده، وهي أرض صدق",
                  src: sh("tabari", 955, "ج2 ص330"), ctx: "قاله لأصحابه حين أشار عليهم بالهجرة إليها، وهو في كتب السيرة والتاريخ. ورواه البيهقي عن أم سلمة بلفظ «إن بأرض الحبشة ملكًا لا يُظلم أحد عنده»، وأورده الألباني في السلسلة الصحيحة." },
                { a: "lobo", y: 1660, w: "seen", tr: true, lead: "عن أهل أمهرة", q: "أهل مملكة أمهرة أكثرهم تمدنًا وأدبًا.",
                  orig: "The inhabitants of the kingdom of Amhara are the most civilised and polite",
                  src: pg(1436, "A Voyage to Abyssinia") }
            ],
            vices: [
                { a: "lobo", y: 1660, w: "seen", tr: true, lead: "عن نصرانيتهم", q: "نصرانية الأحباش أفسدتها الخرافات والأخطاء والبدع.",
                  orig: "The Christianity professed by the Abyssins is so corrupted with superstitions, errors, and heresies",
                  src: pg(1436, "A Voyage to Abyssinia"), ctx: "مبشر كاثوليكي في بلد أرثوذكسي طرد المبشرين." },
                { a: "harris", y: 1844, w: "seen", tr: true, q: "ليست الأمانة بارزة بين فضائل الأحباش.",
                  orig: "Honesty is not prominent among the Abyssinian virtues", src: pg(35369, "The Highlands of Ethiopia (1844)"), ctx: "قاله في الخدم الذين استأجرهم." }
            ]
        },
        {
            id: "somalis", ar: "الصوماليون", en: "Somalis",
            old: ["بربرة", "أهل مقدشو", "أهل زيلع"],
            countries: ["Djibouti", "Ethiopia", "Kenya"],
            also: "والصومال",
            virtues: [
                { a: "burton", y: 1856, w: "seen", tr: true, lead: "عن قبيلة العيسى",
                  q: "ليسوا معروفين بالكذب، وقلّما يحلفون زورًا، وهم كرماء مضيافون إذا قيسوا بسائر الصومال.",
                  orig: "they are not noted liars, and will rarely perjure themselves … they are generous and hospitable compared with the other Somal",
                  src: pg(6886, "First Footsteps in East Africa (1856)"), ctx: "ذكره بعد ذمّ طويل لاستحلالهم الدماء." }
            ],
            vices: [
                { a: "burton", y: 1856, w: "seen", tr: true, lead: "عن أهل المدن منهم", q: "أهل المدن من الصومال، كأهل الحضر من العرب، أسوأ نماذج جنسهم.",
                  orig: "are, like the settled Arabs, the worst specimens of their race", src: pg(6886, "First Footsteps in East Africa (1856)"),
                  ctx: "دخل بلادهم متنكرًا في زي تاجر مسلم، وكان يحتقر أهل المدن ويعجب بالبدو." }
            ],
            notes: [
                { a: "ibnbattuta", w: "seen", q: "والواحد من أهل مقدشو يأكل قدر ما تاكله الجماعة منا، عادة لهم وهم في نهاية من ضخامة الجسوم وسمنها",
                  src: sh("battuta", 505, "ج2 ص117") }
            ]
        },
        {
            id: "swahili", ar: "الزنج والسواحليون", en: "Zanj & Swahili",
            old: ["الزنج", "أهل كلوة", "أهل منبسى", "أهل سفالة"],
            countries: ["Kenya", "Tanzania", "Mozambique", "Comoros"],
            note: "«الزنج» عند القدماء أهل الساحل الشرقي لأفريقيا جنوب الصومال.",
            virtues: [
                { a: "jahiz", w: "seen", q: "والناس مجمعون على أنه ليس في الأرض أمة السخاء فيها أعم، وعليها أغلب من الزنج",
                  src: sh("rasail", 183, "ج1 ص195"), ctx: "من رسالة «فخر السودان على البيضان»، يسوق فيها حجج السودان في مفاخرهم." },
                { a: "jahiz", w: "seen", q: "والزنجي مع حسن الخلق وقلة الأذى، لا تراه أبدا إلا طيب النفس، ضحوك السن، حسن الظن",
                  src: sh("rasail", 184, "ج1 ص196") },
                { a: "masudi", w: "seen", q: "والزنج أولو فصاحة في ألسنتهم، وفيهم خطباء بلغتهم",
                  src: MURUJ("ج1 ص174") },
                { a: "ibnbattuta", w: "seen", lead: "عن أهل منبسى (ممباسا)", q: "وهم شافعية المذهب أهل دين وعفاف وصلاح، ومساجدهم من الخشب محكمة الإتقان",
                  src: sh("battuta", 508, "ج2 ص120") }
            ],
            vices: [
                { a: "speke", y: 1863, w: "seen", tr: true, q: "ما في الدنيا قوم أشد كبرًا وعنادًا من الزنوج.",
                  orig: "No people in the world are so proud and headstrong as the negroes",
                  src: pg(3284, "The Discovery of the Source of the Nile (1863)"), ctx: "حكم على أهل أفريقيا السود كلهم من طريق واحد سلكه، بلغة زمانه الاستعمارية." }
            ],
            saidOf: [
                { p: "طرب الزنج", a: "thaalibi", from: "مثل عربي",
                  mean: "يُضرب في شدة الطرب. قال الثعالبي إنهم مخصوصون من بين الأمم بشدة الطرب وحب الأغاني.", src: sh("thimar", 552, "ص546") }
            ],
            notes: [
                { a: "jahiz", w: "told", q: "والرجل منهم يخطب عند الملك بالزنج من لدن طلوع الشمس إلى غروبها، فلا يستعين بالتفاتة ولا بسكتة حتى يفرغ من كلامه",
                  src: sh("rasail", 183, "ج1 ص195") },
                { a: "ibnbattuta", w: "seen", lead: "عن أهل منبسى", q: "فمن أراد دخول المسجد غسل رجليه، ودخل، ويكون على بابه قطعة حصير غليظ يمسح بها رجليه",
                  src: sh("battuta", 508, "ج2 ص120") }
            ]
        },
        {
            id: "baganda", ar: "الباغندا", en: "Baganda",
            countries: ["Uganda"],
            vices: [
                { a: "speke", y: 1863, w: "seen", tr: true, q: "الباغندا شديدو الغيرة بعضهم من بعض.", orig: "the Waganda are very jealous of one another", src: pg(3284, "The Discovery of the Source of the Nile (1863)") }
            ],
            notes: [
                { a: "speke", y: 1863, w: "seen", tr: true, q: "الباغندا كلهم مولعون بالكلام المجازي.", orig: "Waganda are all fond of figurative language", src: pg(3284, "The Discovery of the Source of the Nile (1863)"), ctx: "ولذلك سمّى هديته إلى الملكة «شيئًا يسيرًا لخدمها» ليجاري أسلوبهم." }
            ]
        },
        {
            id: "zambezi", ar: "شعوب الزمبيزي", en: "Peoples of the Zambezi (Makololo, Tswana, Batoka)",
            old: ["الماكولولو", "البتشوانا", "الباتوكا"],
            countries: ["Zambia", "Zimbabwe", "Botswana", "Mozambique", "Namibia"],
            virtues: [
                { a: "livingstone", y: 1857, w: "seen", tr: true, lead: "عن الأفارقة عمومًا",
                  q: "ينبغي ترك الفكرة الشائعة عن كسل الأفارقة الفطري.",
                  orig: "The prevalent idea of the inherent laziness of the Africans must be abandoned",
                  src: pg(1039, "Missionary Travels and Researches in South Africa (1857)") }
            ],
            vices: [
                { a: "livingstone", y: 1865, w: "seen", tr: true, lead: "عن المانغانجا", q: "المانغانجا أشد ارتيابًا وأقل ضيافة من قبائل الزمبيزي.",
                  orig: "The Manganja were more suspicious and less hospitable than the tribes on the Zambesi",
                  src: pg(2519, "Expedition to the Zambesi and Its Tributaries (1865)"), ctx: "كانت بلادهم يومئذ مرتعًا لتجار الرقيق." }
            ],
            notes: [
                { a: "livingstone", y: 1857, w: "seen", tr: true, lead: "عن الماكولولو", q: "الماكولولو جبناء أمام الحيوان، شجعان أمام الرجال.",
                  orig: "The Makololo are cowardly in respect to animals, but brave against men",
                  src: pg(1039, "Missionary Travels and Researches in South Africa (1857)") }
            ]
        },
        {
            id: "zulu", ar: "الزولو", en: "Zulu",
            countries: ["South Africa"],
            virtues: [
                { a: "haggard", y: 1882, w: "seen", tr: true, lead: "عن ملك الزولو",
                  q: "مظهره وقور، وطباعه، كما هو الشائع في علية الزولو، طباع رجل مهذب.",
                  orig: "his appearance is dignified, and his manners, as is common among Zulus of high rank, are those of a gentleman",
                  src: pg(8667, "Cetywayo and His White Neighbours (1882)"), ctx: "كتبه بعد ثلاث سنين من حرب الإنجليز والزولو." }
            ]
        },
        {
            id: "boers", ar: "البوير", en: "Boers (Afrikaners)",
            old: ["الهولنديون في الرأس"],
            countries: ["South Africa", "Namibia"],
            virtues: [
                { a: "livingstone", y: 1857, w: "seen", tr: true, q: "هم فلاحون معتدلون مجدّون، من أكرم الناس ضيافة.",
                  orig: "they are a sober, industrious, and most hospitable body of peasantry",
                  src: pg(1039, "Missionary Travels and Researches in South Africa (1857)"), ctx: "استثنى منهم من هاجر شمالًا هربًا من القانون الإنجليزي واستعبد الأهالي." }
            ],
            vices: [
                { a: "livingstone", y: 1857, w: "seen", tr: true, lead: "عن البوير البعيدين عن الحكم الإنجليزي", q: "على كدّ الأهالي يتقلب البوير الأبعدون في وفرة الكسالى، ويمضون في صيد الرقيق ونهب المواشي.",
                  orig: "the more distant Boers revel in slothful abundance, and follow their slave-hunting and cattle-stealing propensities",
                  src: pg(1039, "Missionary Travels and Researches in South Africa (1857)"), ctx: "كانوا قد نهبوا بيته وهجموا على القبيلة التي يعمل فيها." }
            ]
        },
        {
            id: "malagasy", ar: "الملغاش", en: "Malagasy",
            old: ["أهل جزيرة القُمر", "الهوفا"],
            countries: ["Madagascar"],
            virtues: [
                { a: "matthews", y: 1904, w: "seen", tr: true, lead: "عن الهوفا", q: "الهوفا قوم مهذبون جدًا، لا يتجاوزونك في طريق ريفي حتى يستأذنوك.",
                  orig: "The Hovas were a very polite people; they would not pass you on a country road without asking your permission to do so",
                  src: pg(70113, "Thirty Years in Madagascar (1904)") }
            ],
            vices: [
                { a: "pfeiffer", y: 1857, w: "seen", tr: true, q: "لم يكن ذلك في الجنود وحدهم، فالأهالي عمومًا، رجالًا ونساءً وأطفالًا، كسالى سواء.",
                  orig: "the natives generally--men, women, and children--were all alike lazy",
                  src: pg(60474, "The Last Travels of Ida Pfeiffer"), ctx: "زارتها في عهد الملكة رانافالونا، وطُردت منها مع الأوروبيين متهمة بمؤامرة." }
            ]
        },
        {
            id: "mauritians", ar: "أهل موريشيوس", en: "Mauritians",
            countries: ["Mauritius"],
            saidBy: [
                { p: "المشورة من غير من يدفع الثمن.", orig: "Conseillére napas payére.", a: "hearn", y: 1885, from: "مثل كريولي من موريشيوس", mean: "من ينصح لا يخسر شيئًا إن أخطأ.", src: pg(44866, GOMBO) },
                { p: "من يمسك المقلاة يعرف ثمن السمن.", orig: "Ça qui tine poélon qui cone so prix lagresse.", a: "hearn", y: 1885, from: "مثل كريولي من موريشيوس", mean: "لا يعرف الكلفة إلا من يتحملها.", src: pg(44866, GOMBO) }
            ],
            notes: [
                { a: "twain", y: 1897, w: "told", tr: true, lead: "عن اعتزازهم بجزيرتهم، نقلًا عن أحدهم",
                  q: "يُفهم من كلامهم أن موريشيوس خُلقت أولًا ثم الجنة، وأن الجنة نُسخت عنها.",
                  orig: "made first, and then heaven; and that heaven was copied after Mauritius", src: pg(2895, "Following the Equator (1897)") }
            ]
        },

        /* ======================== الأمريكتان ======================== */
        {
            id: "americans", ar: "الأمريكيون", en: "Americans",
            old: ["الأميركان"],
            countries: ["United States"],
            virtues: [
                { a: "dickens", y: 1842, w: "seen", tr: true, q: "هم بطبيعتهم صرحاء شجعان ودودون مضيافون عطوفون.", orig: "They are, by nature, frank, brave, cordial, hospitable, and affectionate", src: pg(675, "American Notes (1842)"), ctx: "ختم به كتابًا أكثر فيه من نقدهم، ومنه نقده للرق." },
                { a: "elias", y: 1910, w: "seen", q: "وقد اشتهر الأميركان بالكرم وحب الغريب إذا كان من بلاد بعيدة مثل مصر", src: hw("elias", 18, "فصل الولايات المتحدة") }
            ],
            vices: [
                { a: "tocqueville", y: 1840, w: "seen", tr: true, q: "الأمريكيون في معاملتهم للغرباء يضيقون بأدنى نقد ولا يشبعون من المديح.", orig: "The Americans in their intercourse with strangers appear impatient of the smallest censure and insatiable of praise", src: pg(816, TOCQ2) },
                { a: "ftrollope", y: 1832, w: "seen", tr: true, q: "مهما كان للطبع الأمريكي من مزايا فهو غير لطيف.", orig: "however meritorious the American character may be, it is not amiable", src: pg(10345, "Domestic Manners of the Americans (1832)"), ctx: "إنجليزية خسرت تجارتها في أمريكا، وأغضب كتابها الأمريكيين." }
            ],
            notes: [
                { a: "tocqueville", y: 1840, w: "seen", tr: true, q: "لا تكاد تلقى أمريكيًا إلا وهو يدّعي صلة نسب بعيدة بأول مؤسسي المستعمرات.", orig: "There is hardly an American to be met with who does not claim some remote kindred with the first founders of the colonies", src: pg(816, TOCQ2) }
            ]
        },
        {
            id: "native-americans", ar: "سكان أمريكا الشمالية الأصليون", en: "Native North Americans",
            old: ["الهنود الحمر"],
            countries: ["United States", "Canada"],
            virtues: [
                { a: "cherokee", y: 1829, w: "told", tr: true, lead: "عن استقبالهم أول المهاجرين", q: "كان الرجل الأحمر قويًا، ومع جهله وبداوته استقبلهم بلطف، وأعطاهم أرضًا يابسة يريحون فيها أقدامهم المتعبة.",
                  orig: "they found the red man strong: though he was ignorant and savage, yet he received them kindly, and gave them dry land to rest their weary feet", src: pg(815, TOCQ1), ctx: "من عريضة رفعوها إلى الكونغرس يستعطفونه ألا يُخرجوا من أرضهم، نقلها توكفيل. وقد أُخرجوا منها بعد ذلك." }
            ],
            notes: [
                { a: "tocqueville", y: 1835, w: "seen", tr: true, q: "الهنود، على جهلهم وفقرهم، متساوون أحرار.", orig: "the Indians, although they are ignorant and poor, are equal and free", src: pg(815, TOCQ1) }
            ]
        },
        {
            id: "canadians", ar: "الكنديون", en: "Canadians",
            countries: ["Canada"],
            virtues: [
                { a: "canniff", y: 1885, w: "seen", tr: true, lead: "كندي عن قومه", q: "لا أصدّق إلا أن الكنديين أوفياء لبلادهم كأي شعب تحت الشمس.", orig: "I cannot believe but that Canadians are as loyal to their country as any other people under the sun", src: pg(6663, "Country Life in Canada Fifty Years Ago (1885)"), ctx: "يردّ على من زعم أن حب الوطن ليس من صفاتهم لحداثة بلادهم." },
                { a: "brooke", y: 1913, w: "seen", tr: true, lead: "عن أهل كيبك الفرنسيين", q: "تلك البشاشة التي لا تُفهم علتها، وبها تعرف الأجنبي.", orig: "the inexplicable cheerfulness, which mark a foreigner", src: pg(6445, "Letters from America"), ctx: "الأجنبي في نظر الشاعر الإنجليزي من ليس إنجليزيًا." }
            ]
        },
        {
            id: "mexicans", ar: "المكسيكيون", en: "Mexicans",
            countries: ["Mexico"],
            virtues: [
                { a: "calderon", y: 1843, w: "seen", tr: true, q: "رُحّب بي بضيافة مكسيكية حقة.", orig: "I was welcomed with true Mexican hospitality", src: pg(9364, "Life in Mexico (1843)") }
            ],
            vices: [
                { a: "calderon", y: 1843, w: "seen", tr: true, lead: "عن القمار", q: "ذلك الحب للقمار الذي امتزج بلا ريب بطبع المكسيكي رجلًا وامرأة وطفلًا.", orig: "that love of gambling … which is certainly impregnated with the Mexican constitution, in man, woman, and child", src: pg(9364, "Life in Mexico (1843)") }
            ]
        },
        {
            id: "guatemalans", ar: "الغواتيماليون", en: "Guatemalans",
            old: ["المايا"],
            countries: ["Guatemala"],
            virtues: [
                { a: "maudslay", y: 1899, w: "seen", tr: true, lead: "عن العمال الهنود", q: "وجدتهم بشوشين طيبين أمناء.", orig: "I found them to be cheerful, kindly, and honest", src: pg(47693, "A Glimpse at Guatemala (1899)") },
                { a: "franck", y: 1916, w: "seen", tr: true, q: "أهلها أخدم للناس بكثير من عامة أهل المكسيك.", orig: "Its people are far more obliging than the average of Mexico", src: pg(7072, FRANCK) }
            ],
            vices: [
                { a: "maudslay", y: 1899, w: "seen", tr: true, q: "وهم بلا شك جهلة كسالى قذرون مدمنون.", orig: "Ignorant, lazy, dirty, and drunken as these people undoubtedly are", src: pg(47693, "A Glimpse at Guatemala (1899)"), ctx: "من الجملة نفسها التي مدحتهم فيها بالأمانة، وهم عمال أجراء عند زوجها عالم الآثار." }
            ]
        },
        {
            id: "hondurans", ar: "الهندوراسيون", en: "Hondurans",
            countries: ["Honduras"],
            virtues: [
                { a: "franck", y: 1916, w: "seen", tr: true, q: "كل من لقيته في هندوراس، سوى جنودها، كان لطيفًا مهذبًا، وإن كان قذرًا.", orig: "every person I had met in Honduras had been kindly and courteous--if dirty", src: pg(7072, FRANCK) }
            ],
            vices: [
                { a: "franck", y: 1916, w: "seen", tr: true, lead: "عن أهل القرى النائية", q: "هم أكسل من أن يتعلموا طبخ ما عندهم.", orig: "they are too indolent to learn to cook what they have", src: pg(7072, FRANCK) }
            ]
        },
        {
            id: "nicaraguans", ar: "أهل نيكاراغوا", en: "Nicaraguans",
            countries: ["Nicaragua"],
            virtues: [
                { a: "belt", y: 1874, w: "seen", tr: true, lead: "عن الهنود", q: "نساء الهنود بارعات جدًا في تأنيس الطيور، ولعل ذلك لدوام رفقهن بها.", orig: "the Indian women are very clever in taming birds, probably by their constant kindness and gentleness to them", src: pg(6321, "The Naturalist in Nicaragua (1874)") }
            ],
            vices: [
                { a: "belt", y: 1874, w: "seen", tr: true, lead: "عن الهنود", q: "أكثرهم يتعمد أن يسكر في أيام الأعياد، وهم فيما سواها قوم معتدلون.", orig: "most of the Indians make it a point to get drunk on their feast-days, but at other times are a sober race", src: pg(6321, "The Naturalist in Nicaragua (1874)") }
            ]
        },
        {
            id: "costaricans", ar: "أهل كوستاريكا", en: "Costa Ricans",
            countries: ["Costa Rica"],
            virtues: [
                { a: "saillard", y: 1907, w: "seen", tr: true, lead: "حين استكبر سجونهم على حاجتهم", q: "بلد أهله هادئون جدًا، مسالمون.", orig: "een land, waarvan de bevolking zeer rustig en vreedzaam is gezind", src: pg(19835, "Een Reisje door de Republiek Costa Rica (1907)") }
            ]
        },
        {
            id: "panamanians", ar: "أهل بنما", en: "Panamanians",
            countries: ["Panama"],
            notes: [
                { a: "franck", y: 1913, w: "seen", tr: true, q: "ليس في قلب البنمي كبير حب للولايات المتحدة ولا لأهلها.", orig: "the Panamanian has little love for the United States or its people", src: pg(4786, "Zone Policeman 88 (1913)"), ctx: "شرطي أمريكي في منطقة القناة، يرى قومه أصحاب فضل على أهل البلد فيستغرب نفورهم." }
            ]
        },
        {
            id: "taino", ar: "التاينو (أول من لقي كولومبوس)", en: "Taíno & Lucayans",
            old: ["هنود الجزائر"],
            countries: ["The Bahamas", "Cuba", "Dominican Republic", "Haiti"],
            virtues: [
                { a: "columbus", y: 1492, w: "seen", tr: true, lead: "عن أهل جزر الباهاما", q: "سيكونون خدمًا حسنين، وطباعهم حسنة، فإني أراهم يعيدون بسرعة كل ما يقال لهم.", orig: "They would be good servants, and of good disposition, for I see that they repeat very quickly everything which is said to them", src: pg(1492, "The Life of Christopher Columbus, E. E. Hale"), ctx: "كتبه في يومياته الأولى، والمدح نفسه يكشف عن نية استرقاقهم." },
                { a: "lascasas", y: 1552, w: "seen", tr: true, lead: "عن هنود أمريكا عمومًا", q: "خلقهم الله بسطاء أبرياء، خالين من كل مكر وخبث.", orig: "are by the Creation of God innocently simple, altogether void of and averse to all manner of Craft, Subtlety and Malice", src: pg(20321, LASCASAS), ctx: "راهب إسباني كتبه للملك يشكو قتل الإسبان لهم، فبالغ في وصف براءتهم." }
            ]
        },
        {
            id: "cubans", ar: "الكوبيون", en: "Cubans",
            countries: ["Cuba"],
            virtues: [
                { a: "robinson", y: 1915, w: "seen", tr: true, q: "من يقصد كوبا وفي ظنه أن الكوبيين كسالى يحسن به أن يراجع ظنه.", orig: "Those who start for Cuba with a notion that the Cubans are an idle and lazy people, will do well to revise that notion", src: pg(11464, "Cuba, Old and New (1915)"), ctx: "احتجّ بحجم ما تنتجه الجزيرة." }
            ]
        },
        {
            id: "haitians", ar: "الهايتيون", en: "Haitians",
            countries: ["Haiti"],
            saidBy: [
                { p: "الجذام يقول إنه يحبك وهو يأكل أصابعك.", orig: "Lepé dit aimé ous pendant li ronge doighte ous.", a: "hearn", y: 1885, from: "مثل هايتي", mean: "احذر من يظهر الود وهو يؤذيك.", src: pg(44866, GOMBO) },
                { p: "إذا غضبت من الطريق فمن أين تمشي؟", orig: "Ou faché avec gan chemin, que côté ou va passé?", a: "hearn", y: 1885, from: "مثل هايتي", mean: "لا تعادِ من لا غنى لك عنه.", src: pg(44866, GOMBO) },
                { p: "الشمس تغيب، والمصيبة لا تغيب.", orig: "Soleil couché; malbèr pas jamain couché.", a: "hearn", y: 1885, from: "مثل هايتي", mean: "الهموم لا تنقطع.", src: pg(44866, GOMBO) }
            ]
        },
        {
            id: "dominicans", ar: "الدومينيكانيون", en: "Dominicans",
            countries: ["Dominican Republic"],
            vices: [
                { a: "schoenrich", y: 1918, w: "seen", tr: true, lead: "عن العامة", q: "هم في الخرافات عميان.", orig: "are blindly superstitious", src: pg(9813, "Santo Domingo (1918)"), ctx: "قانوني أمريكي عمل في شؤون البلاد مع بعثة لحكومته." }
            ],
            notes: [
                { a: "schoenrich", y: 1918, w: "seen", s: "قال متظرفًا إنه إن كان مقدار الصابون الذي يستهلكه الشعب مقياسًا لتحضره فالدومينيكان متقدمون كثيرًا، لأن استهلاكهم منه كبير.", orig: "If the amount of soap used by a people is really an index of its degree of civilization, then the Dominicans can claim to be far advanced", src: pg(9813, "Santo Domingo (1918)") }
            ]
        },
        {
            id: "west-indians", ar: "أهل جامايكا وبربادوس", en: "Jamaicans & Barbadians",
            countries: ["Jamaica", "Barbados"],
            virtues: [
                { a: "franck", y: 1913, w: "seen", tr: true, lead: "عن عمال القناة القادمين منهما", q: "تهذيب أهل الهند الغربية البريطانية، حتى فيما بينهم، يستحق الذكر.", orig: "the courtesy of British West Indians, even among themselves, was noteworthy", src: pg(4786, "Zone Policeman 88 (1913)") }
            ],
            notes: [
                { a: "rodway", y: 1899, w: "seen", tr: true, q: "أهل بربادوس فخورون بدستورهم، يغارون عليه من أدنى مساس.", orig: "Barbadians are proud of their constitution, and jealous of its infringement in the slightest degree", src: pg(32809, "The West Indies and the Spanish Main (1899)") },
                { a: "franck", y: 1913, w: "seen", tr: true, q: "بدا أهل بربادوس أحسن أدبًا من أهل جامايكا، أم كان ذلك نفاقًا أدقّ؟", orig: "Barbadians seemed more well-mannered than Jamaicans--or was it merely more subtle hypocrisy?", src: pg(4786, "Zone Policeman 88 (1913)") }
            ]
        },
        {
            id: "guianese", ar: "أهل غيانا", en: "Guianese",
            countries: ["Guyana"],
            saidBy: [
                { p: "الماعز الذي يصعد الصخرة لا بد أن ينزل.", orig: "Cabritt li ka monté roche, li descende.", a: "hearn", y: 1885, from: "مثل كريولي من غيانا", mean: "لكل صعود هبوط.", src: pg(44866, GOMBO) },
                { p: "إن أرادت الحية أن تعيش فلا تتنزه في الطريق العام.", orig: "Si coulev oûlé viv, li pas prouminée grand-chimin.", a: "hearn", y: 1885, from: "مثل كريولي من غيانا", mean: "من طلب السلامة تجنّب مواطن الخطر.", src: pg(44866, GOMBO) }
            ]
        },
        {
            id: "maroons", ar: "المارون في سورينام", en: "Maroons of Suriname",
            old: ["الأوكا", "السراماكا"],
            countries: ["Suriname"],
            note: "المارون أحفاد أرقّاء أفارقة فرّوا من المزارع إلى الغابات وأقاموا فيها مجتمعات مستقلة.",
            virtues: [
                { a: "stedman", y: 1796, w: "seen", tr: true, q: "نال الفريقان كلاهما حريتهما على هذا النحو بشجاعتهما.", orig: "beiden hebben op deeze wyze door hunne dapperheid hunne vryheid verkregen", src: pg(8096, "Reize naar Surinamen (الترجمة الهولندية)"), ctx: "ضابط أُرسل ليقاتلهم، ثم أنصفهم وفضح قسوة أصحاب المزارع." }
            ]
        },
        {
            id: "venezuelans", ar: "أهل فنزويلا والأورينوكو", en: "Peoples of Venezuela & the Orinoco",
            countries: ["Venezuela", "Colombia"],
            virtues: [
                { a: "humboldt", y: 1800, w: "seen", tr: true, lead: "عن هنود الأورينوكو", q: "أقول هنا إنصافًا لأهل الأورينوكو إنهم ليسوا أهل سرقة.", orig: "to the honor of the natives of the Orinoco, that they are not addicted to stealing", src: pg(7014, HUMBOLDT + ", Vol. 2") },
                { a: "humboldt", y: 1800, w: "seen", tr: true, lead: "عن أهل مايبوريس على حدود كولومبيا", q: "قوم لطاف معتدلون، امتازوا بنظافة كبيرة.", orig: "The inhabitants of Maypures are a mild, temperate people, and distinguished by great cleanliness", src: pg(7014, HUMBOLDT + ", Vol. 2") }
            ]
        },
        {
            id: "ecuadorians", ar: "الإكوادوريون", en: "Ecuadorians",
            old: ["أهل كيتو"],
            countries: ["Ecuador"],
            virtues: [
                { a: "orton", y: 1870, w: "seen", tr: true, lead: "عن أهل كيتو", q: "أخجلنا أهل كيتو بلطفهم ومودتهم وطيبتهم التي لا نظير لها.", orig: "Quitonians put us to shame by their unequaled courtesy, cordiality, and good-nature", src: pg(19209, ORTON) }
            ],
            vices: [
                { a: "orton", y: 1870, w: "seen", tr: true, lead: "عن الكيتشوا", q: "أذلاء خائفون، متطيرون كسالى.", orig: "Servile and timid, superstitious and indolent", src: pg(19209, ORTON), ctx: "وصف قوم مضى عليهم أكثر من ثلاثة قرون من السخرة." }
            ]
        },
        {
            id: "peruvians", ar: "أهل بيرو والإنكا", en: "Peruvians & Inca",
            old: ["الإنكا", "الكيتشوا", "الأيمارا"],
            countries: ["Peru", "Bolivia"],
            virtues: [
                { a: "prescott", y: 1847, w: "told", tr: true, lead: "عن أهل دولة الإنكا", q: "كان لين طباع البيروفيين وسهولة انقيادهم يهيئانهم لقبول النصرانية.", orig: "the mild and docile character of the Peruvians would have well fitted them to receive the teachings of Christianity", src: pg(1209, "History of the Conquest of Peru (1847)"), ctx: "ولام الإسبان لأن الذهب شغلهم عن الدعوة." },
                { a: "bingham", y: 1922, w: "seen", tr: true, lead: "عن الأيمارا اليوم", q: "يبدو أنهم مجدّون، وفيهم بشاشة لا بأس بها.", orig: "seem to be hard-working and fairly cheerful", src: pg(10772, "Inca Land (1922)"), ctx: "يخالف من وصفهم قبله بالكآبة." }
            ]
        },
        {
            id: "bolivians", ar: "أهل بوليفيا", en: "Peoples of Bolivia",
            countries: ["Bolivia"],
            virtues: [
                { a: "post", y: 1912, w: "seen", tr: true, lead: "عن قبيلة الليكو", q: "الليكو هؤلاء من أحسن من لقيت من الهنود.", orig: "These Leccos are among the finest Indians, or semi-civilized savages, I have met", src: pg(48613, "Across the Andes (1912)") }
            ],
            vices: [
                { a: "post", y: 1912, w: "seen", tr: true, q: "السكر على الحدود البوليفية يُعدّ تسلية مشروعة تمامًا.", orig: "on the Bolivian frontier getting drunk is recognized as a perfectly legitimate pastime", src: pg(48613, "Across the Andes (1912)") }
            ]
        },
        {
            id: "brazilians", ar: "البرازيليون", en: "Brazilians",
            countries: ["Brazil"],
            virtues: [
                { a: "orton", y: 1870, w: "seen", tr: true, q: "البرازيليون متصلبون رسميون، لكنهم مهذبون نشيطون، يحبون الحديث والضيافة، حسنو التربية أذكياء.", orig: "Brazilians are stiff and formal, yet courteous and lively, communicative and hospitable, well-bred and intelligent", src: pg(19209, ORTON) },
                { a: "roosevelt", y: 1914, w: "seen", tr: true, lead: "عن هنود الباريسي", q: "بدوا قومًا غير عاديين في بشاشتهم وظرفهم ولطف طباعهم.", orig: "They were to all appearance an unusually cheerful, good-humored, pleasant-natured people", src: pg(11746, "Through the Brazilian Wilderness (1914)") }
            ],
            vices: [
                { a: "orton", y: 1870, w: "seen", tr: true, q: "ليسوا طموحين، ويكفيهم أن يعيشوا ويستمتعوا بما تجود به الطبيعة.", orig: "They are not ambitious, but content to live and enjoy what nature spontaneously offers", src: pg(19209, ORTON) }
            ]
        },
        {
            id: "paraguayans", ar: "أهل باراغواي", en: "Paraguayans (Guaraní)",
            old: ["الغواراني"],
            countries: ["Paraguay"],
            virtues: [
                { a: "cgraham", y: 1901, w: "seen", tr: true, q: "الهنود الباراغوايانيون الصلاب، أجداد المشاة الذين ماتوا بشجاعة بالغة تحت نار المدافع البرازيلية.", orig: "The dogged Paraguayan Indians, ancestors of the infantry which … died so bravely under the fire of the Brazilian guns", src: pg(1479, "A Vanished Arcadia (1901)"), ctx: "يعني حرب باراغواي مع البرازيل والأرجنتين والأوروغواي (1864-1870م)." }
            ]
        },
        {
            id: "gauchos", ar: "الغاوتشو (الأرجنتين والأوروغواي)", en: "Gauchos of Argentina & Uruguay",
            countries: ["Argentina", "Uruguay"],
            virtues: [
                { a: "darwin", y: 1833, w: "seen", tr: true, q: "الغاوتشو دائمًا في غاية الخدمة والأدب والضيافة، لم ألق منهم جفوة ولا قلة إكرام مرة واحدة.", orig: "The Gaucho is invariably most obliging, polite, and hospitable: I did not meet with even one instance of rudeness or inhospitality", src: pg(944, BEAGLE) }
            ],
            vices: [
                { a: "darwin", y: 1833, w: "seen", tr: true, lead: "عن أهل المدن المتعلمين", q: "الشهوات، والسخرية من كل دين، وأفحش الفساد، ليست نادرة فيهم.", orig: "Sensuality, mockery of all religion, and the grossest corruption, are far from uncommon", src: pg(944, BEAGLE) }
            ],
            notes: [
                { a: "darwin", y: 1833, w: "seen", tr: true, q: "الغاوتشو مختلفون في لحم اليغور: أطيّب هو؟ لكنهم مجمعون على أن لحم القط ممتاز.", orig: "The Gauchos differ in their opinion, whether the Jaguar is good eating, but are unanimous in saying that cat is excellent", src: pg(944, BEAGLE) }
            ]
        },
        {
            id: "chileans", ar: "التشيليون", en: "Chileans",
            countries: ["Chile"],
            virtues: [
                { a: "darwin", y: 1835, w: "seen", tr: true, q: "لا بد أن أبدي إعجابي بالأدب الفطري عند كل تشيلي تقريبًا.", orig: "I must express my admiration at the natural politeness of almost every Chileno", src: pg(944, BEAGLE) }
            ],
            vices: [
                { a: "darwin", y: 1835, w: "seen", tr: true, lead: "مقارنًا الغاوتشو بفلاح تشيلي", q: "الغاوتشو، وإن كان سفاحًا، سيّد مهذب، والفلاح التشيلي خير منه في أشياء قليلة، لكنه سوقيّ عاديّ.", orig: "The Gaucho, although he may be a cutthroat, is a gentleman; the Guaso is in few respects better, but at the same time a vulgar, ordinary fellow", src: pg(944, BEAGLE) }
            ]
        }
    ];

    /* ===================== أدوات مشتركة بين الصفحات ===================== */

    // "United Kingdom" -> "united-kingdom"
    const slug = (name) => String(name || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

    // تكتمل البطاقة متى وُجد تعريف الشعب ودولته ونص واحد موثّق على الأقل
    const SECTIONS = ['virtues', 'vices', 'saidOf', 'saidBy', 'poems', 'notes'];
    const isComplete = (p) => !!(p && p.id && p.ar && p.en && p.countries && p.countries.length
        && SECTIONS.some(k => (p[k] || []).some(x => x.src && x.src.url)));

    const bySlug = (id) => PEOPLES.find(p => p.id === id) || null;

    // شعوب الدولة: قد تكون أكثر من شعب، ويتقدم الشعب الذي تأتي الدولة أولًا في قائمته
    const ofCountry = (name) => {
        const at = (p) => p.countries.findIndex(c => slug(c) === slug(name));
        return PEOPLES.filter(p => isComplete(p) && at(p) >= 0).sort((a, b) => at(a) - at(b));
    };

    window.PEOPLES = {
        continents: CONTINENTS,
        countries: COUNTRIES,
        authors: AUTHORS,
        peoples: PEOPLES,
        sections: SECTIONS,
        epigraph: { a: "tawhidi", q: "فلكل أمة فضائل ورذائل ولكل قوم محاسن ومساو", src: sh("imta", 68, "ج1 ص71-72") },
        slug, isComplete, bySlug, ofCountry,
        // تستعملها travel.html: هل للدولة شعب واحد جاهز على الأقل؟
        isReady: (name) => ofCountry(name).length > 0,
        link: (name) => 'peoples.html?country=' + slug(name)
    };
})();
