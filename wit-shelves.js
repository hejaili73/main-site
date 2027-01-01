/* =====================================================================
   رفوف «النوادر والمناظرات»  ·  hejaili.com
   ---------------------------------------------------------------------
     id     معرّف الرف، ومنه اسم ملفاته: wit-<id>-1.js ثم 2
     k      n نوادر (Anecdotes)، أو r أجوبة مسكتة (Retorts)، أو d مناظرات (Debates)
     ar     اسمه         d   سطر عنه         na  أمته من NATIONS (وتُخالف في البطاقة إن لزم)
     files  ملفاته بالترتيب. ولا يزيد الملف على 400 كيلوبايت
   لإضافة ملف: أنشئه، وأضف اسمه هنا، ثم شغّل:  node tools/search-index.js
   والرف الذي لا بطاقة فيه بعد لا يظهر في الصفحة. وحقول البطاقة في أول wit-data.js.
   ===================================================================== */
window.WIT_SHELVES = [
    // ——— النوادر ———
    { id: 'sunna', k: 'n', ar: 'مزاح النبي ﷺ وآداب المزاح', d: 'كان يمزح ولا يقول إلا حقًا. من الصحيح والحسن وحدهما', na: 'arab', files: ['wit-sunna-1.js'] },
    { id: 'qudat', k: 'n', ar: 'القضاة والفراسة', d: 'نظرة أو سؤال واحد، فيظهر الحق', na: 'arab', files: ['wit-qudat-1.js'] },
    { id: 'adhkiya', k: 'n', ar: 'الأذكياء', d: 'خرجوا من الضيق بكلمة أو حيلة', na: 'arab', files: ['wit-adhkiya-1.js'] },
    { id: 'hamqa', k: 'n', ar: 'الحمقى والمغفلون', d: 'الغفلة صفة أفراد، وفيها عبرة للأذكياء', na: 'arab', files: ['wit-hamqa-1.js'] },
    { id: 'bukhala', k: 'n', ar: 'البخلاء', d: 'حسابات دقيقة لأجل رغيف', na: 'arab', files: ['wit-bukhala-1.js'] },
    { id: 'tufayl', k: 'n', ar: 'الطفيليون', d: 'يصلون قبل الدعوة، ومعهم حجتهم', na: 'arab', files: ['wit-tufayl-1.js'] },
    { id: 'majanin', k: 'n', ar: 'عقلاء المجانين', d: 'يقولون ما لا يجرؤ عليه العقلاء', na: 'arab', files: ['wit-majanin-1.js'] },
    { id: 'arab', k: 'n', ar: 'الأعراب', d: 'جواب البادية: قصير وفصيح', na: 'arab', files: ['wit-arab-1.js'] },
    { id: 'khulafa', k: 'n', ar: 'الخلفاء والولاة', d: 'ما جرى في المجالس التي يُخاف فيها الكلام', na: 'arab', files: ['wit-khulafa-1.js'] },
    { id: 'ulama', k: 'n', ar: 'العلماء والمحدثون', d: 'للأعمش والشعبي وأقرانهم وجه ضاحك', na: 'arab', files: ['wit-ulama-1.js'] },
    { id: 'nuha', k: 'n', ar: 'النحاة', d: 'الإعراب قبل النجاة', na: 'arab', files: ['wit-nuha-1.js'] },
    { id: 'shuara', k: 'n', ar: 'الشعراء', d: 'بيت ينجي، وبيت يوقع', na: 'arab', files: ['wit-shuara-1.js'] },
    { id: 'atibba', k: 'n', ar: 'الأطباء', d: 'وصفات لا توجد في الصيدليات', na: 'arab', files: ['wit-atibba-1.js'] },
    { id: 'muallimun', k: 'n', ar: 'المعلمون', d: 'من كتاتيب البصرة والكوفة', na: 'arab', files: ['wit-muallimun-1.js'] },
    { id: 'nisa', k: 'n', ar: 'النساء', d: 'فصيحات وفطنات، والكلمة الأخيرة لهن', na: 'arab', files: ['wit-nisa-1.js'] },
    { id: 'sibyan', k: 'n', ar: 'الصبيان', d: 'صغار أسكتوا الكبار', na: 'arab', files: ['wit-sibyan-1.js'] },
    { id: 'lusus', k: 'n', ar: 'اللصوص والحيل', d: 'عقول حادة في غير موضعها', na: 'arab', files: ['wit-lusus-1.js'] },
    { id: 'mutanabbi', k: 'n', ar: 'المتنبئون الكذبة', d: 'ادعوا عظيمًا، ففضحهم سؤال صغير', na: 'arab', files: ['wit-mutanabbi-1.js'] },
    { id: 'turk', k: 'n', ar: 'الترك والفرس', d: 'الخوجة نصر الدين وسعدي وعبيد زاكاني', na: 'turk', files: ['wit-turk-1.js'] },
    { id: 'hind', k: 'n', ar: 'الهند', d: 'بيربل وتينالي رامان ومجالس الملوك', na: 'indian', files: ['wit-hind-1.js'] },
    { id: 'sin', k: 'n', ar: 'الصين', d: 'من «غابة الضحك» في القرن الثالث إلى كتب المينغ', na: 'chinese', files: ['wit-sin-1.js'] },
    { id: 'yaban', k: 'n', ar: 'اليابان', d: 'من رهبان المعابد إلى حكواتية إيدو', na: 'japanese', files: ['wit-yaban-1.js'] },
    { id: 'yunan', k: 'n', ar: 'اليونان والرومان', d: 'ديوجانس وأصحابه، وأقدم كتاب نكت باقٍ', na: 'greek', files: ['wit-yunan-1.js'] },
    { id: 'uruba', k: 'n', ar: 'أوروبا', d: 'أويلن شبيغل وجو ميلر وصالونات باريس', na: 'english', files: ['wit-uruba-1.js'] },
    { id: 'afriqya', k: 'n', ar: 'أفريقيا', d: 'حكايات الدهاة على ألسنة الحيوان', na: 'african', files: ['wit-afriqya-1.js'] },
    { id: 'amrika', k: 'n', ar: 'أمريكا', d: 'فرانكلين ولينكولن ومارك توين', na: 'american', files: ['wit-amrika-1.js'] },
    { id: 'asr', k: 'n', ar: 'العصر الحديث', d: 'من حافظ والبشري إلى معامل الفيزياء', na: 'arab', files: ['wit-asr-1.js'] },
    // ——— الأجوبة المسكتة ———
    { id: 'rsultan', k: 'r', ar: 'بين يدي السلطان', d: 'كلمة قيلت والسيف حاضر', na: 'arab', files: ['wit-rsultan-1.js'] },
    { id: 'rulama', k: 'r', ar: 'ردود العلماء والزهاد', d: 'سؤال للتعجيز، وجواب للتعليم', na: 'arab', files: ['wit-rulama-1.js'] },
    { id: 'rnas', k: 'r', ar: 'ردود الأعراب والأدباء', d: 'سطر بسطر', na: 'arab', files: ['wit-rnas-1.js'] },
    { id: 'rnisa', k: 'r', ar: 'ردود النساء والصبيان', d: 'من ظن أنه يسكتهم سكت', na: 'arab', files: ['wit-rnisa-1.js'] },
    { id: 'ryunan', k: 'r', ar: 'ردود اليونان والرومان', d: 'الإسبرطيون يجيبون بكلمة', na: 'greek', files: ['wit-ryunan-1.js'] },
    { id: 'rumam', k: 'r', ar: 'ردود الأمم', d: 'الصين والهند وأوروبا وأمريكا', na: 'world', files: ['wit-rumam-1.js'] },
    // ——— المناظرات ———
    { id: 'dquran', k: 'd', ar: 'في القرآن', d: 'حجج الأنبياء عليهم السلام، بلفظ القرآن', na: 'arab', files: ['wit-dquran-1.js'] },
    { id: 'dsira', k: 'd', ar: 'في السيرة والصدر الأول', d: 'نجران والنجاشي والسقيفة والخوارج', na: 'arab', files: ['wit-dsira-1.js'] },
    { id: 'daqida', k: 'd', ar: 'العقيدة والفرق', d: 'حين كانت الكلمة تكلّف السجن', na: 'arab', files: ['wit-daqida-1.js'] },
    { id: 'dfiqh', k: 'd', ar: 'الفقه', d: 'الشافعي ومن ناظره، ومجالس المذاهب', na: 'arab', files: ['wit-dfiqh-1.js'] },
    { id: 'dlugha', k: 'd', ar: 'اللغة والأدب', d: 'الزنبورية، والنحو والمنطق، والهمذاني والخوارزمي', na: 'arab', files: ['wit-dlugha-1.js'] },
    { id: 'dfalsafa', k: 'd', ar: 'الفلسفة', d: 'سقراط ومحاوروه، والتهافت وتهافت التهافت', na: 'greek', files: ['wit-dfalsafa-1.js'] },
    { id: 'dadyan', k: 'd', ar: 'بين الأديان', d: 'بغداد وبرشلونة وأغرا، وبلد الوليد', na: 'world', files: ['wit-dadyan-1.js'] },
    { id: 'dumam', k: 'd', ar: 'الأمم', d: 'الملك ميلندا، والملح والحديد، والحصان الأبيض', na: 'chinese', files: ['wit-dumam-1.js'] },
    { id: 'dilm', k: 'd', ar: 'العلم', d: 'أكسفورد 1860م، وأينشتاين وبور', na: 'english', files: ['wit-dilm-1.js'] },
    { id: 'dsiyasa', k: 'd', ar: 'السياسة', d: 'لينكولن ودوغلاس، وكينيدي ونيكسون', na: 'american', files: ['wit-dsiyasa-1.js'] },
    { id: 'dkhayal', k: 'd', ar: 'المناظرات المتخيلة', d: 'السيف والقلم، والليل والنهار. أدب لا خبر', na: 'arab', files: ['wit-dkhayal-1.js'] }
];
