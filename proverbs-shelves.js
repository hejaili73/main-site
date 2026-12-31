/* =====================================================================
   رفوف «الحكم والأمثال»  ·  hejaili.com
   ---------------------------------------------------------------------
     id     معرّف الرف، ومنه اسم ملفاته: proverbs-<id>-1.js ثم 2
     ar     اسمه         d   سطر عنه         na  أمته من NATIONS (وتُخالف في البطاقة إن لزم)
     w      1 لرفوف الحكمة، فتظهر في Wisdom
     files  ملفاته بالترتيب. ولا يزيد الملف على 400 كيلوبايت
   لإضافة ملف: أنشئه، وأضف اسمه هنا، ثم شغّل:  node tools/search-index.js
   والرف الذي لا بطاقة فيه بعد لا يظهر في الصفحة. وحقول البطاقة في أول proverbs-data.js.
   ===================================================================== */
window.PROVERBS_SHELVES = [
    { id: 'qisas', ar: 'أمثال العرب بقصصها', d: 'رجل وامرأة وكلمة قيلت مرة، ثم لم تمت', na: 'arab', files: ['proverbs-qisas-1.js'] },
    { id: 'qasir', ar: 'أمثال العرب القصيرة والمولدة', d: 'ما سار بلا قصة، ومنه ما وُلد في أسواق بغداد', na: 'arab', files: ['proverbs-qasir-1.js'] },
    { id: 'wahy', ar: 'أمثال القرآن والسنة', d: 'آيات وأحاديث صارت أمثالًا على الألسنة', na: 'arab', files: ['proverbs-wahy-1.js'] },
    { id: 'shir', ar: 'أمثال الشعر السائرة', d: 'أشطار وأبيات يقولها من لا يحفظ القصيدة', na: 'arab', files: ['proverbs-shir-1.js'] },
    { id: 'jahili', ar: 'الحكم الجاهلية', d: 'أكثم بن صيفي وعامر بن الظرب ومن قبل الإسلام', na: 'arab', w: 1, files: ['proverbs-jahili-1.js'] },
    { id: 'sahaba', ar: 'حكم الصحابة والتابعين', d: 'كلمات قليلة من رجال رأوا الأمر كله', na: 'arab', w: 1, files: ['proverbs-sahaba-1.js'] },
    { id: 'udaba', ar: 'حكم الأدباء والملوك', d: 'ما قاله من جرّب السلطان أو القلم', na: 'arab', w: 1, files: ['proverbs-udaba-1.js'] },
    { id: 'najd', ar: 'نجد والحجاز', d: 'كلام المجالس والأسواق في المملكة', na: 'saudi', files: ['proverbs-najd-1.js'] },
    { id: 'khalij', ar: 'الخليج واليمن', d: 'من البحر والجبل', na: 'gulf', files: ['proverbs-khalij-1.js'] },
    { id: 'masr', ar: 'مصر', d: 'أكثرها من مجموعة أحمد تيمور باشا', na: 'egypt', files: ['proverbs-masr-1.js'] },
    { id: 'sham', ar: 'الشام', d: 'فلسطين ولبنان وسوريا والأردن', na: 'levant', files: ['proverbs-sham-1.js'] },
    { id: 'iraq', ar: 'العراق', d: 'أمثال بغداد وأهل النهرين', na: 'iraq', files: ['proverbs-iraq-1.js'] },
    { id: 'maghreb', ar: 'المغرب', d: 'أمثال فاس وأهل الدارجة', na: 'maghreb', files: ['proverbs-maghreb-1.js'] },
    { id: 'faris', ar: 'فارس', d: 'سعدي وأهل السوق', na: 'persian', files: ['proverbs-faris-1.js'] },
    { id: 'turk', ar: 'الترك', d: 'atasözü: كلام الآباء', na: 'turk', files: ['proverbs-turk-1.js'] },
    { id: 'hind', ar: 'الهند', d: 'من السنسكريتية إلى كهاوت دلهي', na: 'indian', files: ['proverbs-hind-1.js'] },
    { id: 'sin', ar: 'الصين', d: 'أربعة أحرف، ووراءها حكاية من كتاب', na: 'chinese', files: ['proverbs-sin-1.js'] },
    { id: 'yaban', ar: 'اليابان وكوريا', d: 'القط والقرد والبوصة التي تحتها ظلام', na: 'japanese', files: ['proverbs-yaban-1.js'] },
    { id: 'afriqya', ar: 'أفريقيا', d: 'السواحلية واليوروبا والإيغبو والأشانتي، كل مثل باسم قومه', na: 'swahili', files: ['proverbs-afriqya-1.js'] },
    { id: 'yunan', ar: 'اليونان والرومان', d: 'سيروس وهوراس، وما نقله عنهم الناس', na: 'roman', files: ['proverbs-yunan-1.js'] },
    { id: 'uruba', ar: 'أوروبا', d: 'الإنجليز والفرنسيون والألمان والإسبان وجيرانهم', na: 'english', files: ['proverbs-uruba-1.js'] },
    { id: 'rus', ar: 'روسيا', d: 'العمل والبرد والذئب', na: 'russian', files: ['proverbs-rus-1.js'] },
    { id: 'amrika', ar: 'الأمريكتان', d: 'السكان الأصليون وأهل الكاريبي', na: 'nahua', files: ['proverbs-amrika-1.js'] },
    { id: 'sumer', ar: 'سومر وبابل ومصر القديمة', d: 'أقدم أمثال كُتبت، منذ أربعة آلاف سنة', na: 'sumer', files: ['proverbs-sumer-1.js'] }
];
