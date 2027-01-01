/* =====================================================================
   المذاهب الأربعة: البنية وشرحها  ·  hejaili.com
   ---------------------------------------------------------------------
   تقرأ هذه الملفات: madhahib.html، والبحث الشامل (search-sources.js). والطبقة على الخارطة في atlas-madhahib.js.
     madhahib-data.js     هذا الملف: المذاهب، والكتب، والتبويبات
     madhahib-origins.js  النشأة
     madhahib-imams.js    الأئمة الأربعة والخط الزمني
     madhahib-usul.js     أصول المذاهب وكتبها ومصطلحاتها
     madhahib-masail.js   أسباب الاختلاف والمسائل
     madhahib-spread.js   الانتشار، والبلاد اليوم
     madhahib-follow.js   اتباع المذهب
     madhahib-sayings.js  ما قيل، وما لا يصح

   القاعدة: المصدر يظهر تحت كل حكم وقول. وقول المذهب من كتاب معتمد فيه بلفظه وجزئه وصفحته، لا من كتاب مخالفيه.
   ولا ترجيح بين المذاهب، ولا عبارة تنتقص إمامًا.

   الأقسام المكتوبة (M.origins وM.usul وغيرها): [ { id رابطه #التبويب/id ، ar, icon, b: [قطع] } ]
   والقطعة واحدة مما يلي:
     'نص'                       فقرة
     { p: 'نص', s: [مراجع] }     فقرة وتحتها مصدرها
     ['q', 'لفظ الكتاب', 'الرمز:الجزء/الصفحة', 'القائل']     قول بلفظه
     { t: 'عنوان' }              عنوان فرعي
     { ul: [..], s }  { ol: [..], s }                          قائمة
     { tb: { h: [عناوين], r: [[خلايا]] }, s }                   جدول. والخلية نص، أو ['نص', 'مرجع']
     { h: 'لفظ الحديث', src, gr, n, p, w }                      حديث: من أخرجه، وحكمه إن لم يكن في الصحيحين، وراويه، وتمهيد، ووجه الدلالة
     { card: 'اسم', sub, b: [قطع], id }                         بطاقة تُفتح بالضغط
     { no: 'القول', v: 'الحكم', x: 'البيان', q: ['لفظ', 'مرجع'], dis: 1 }   مما لا يصح. وdis لما فيه خلاف
     { l: [[رابط, نص]] }         روابط
     { note: 'نص' }              تنبيه
   والمرجع: 'الرمز:الجزء/الصفحة' والرموز في BOOKS أدناه، أو '=نص' لمصدر آخر يُكتب كما هو.
   والآية: {{2:43}} أو {{2:43~جزء منها}} ثم تملؤها node tools/atlas-verses.js . والرابط داخل النص: [[#imams/malik|مالك]].

   المسألة (M.masail):  { id رابطها #masail/id ، bab الباب، ar السؤال، aka كلمات للبحث،
       say: { h, m, s, b: { r القول في سطر، q: ['نص كتاب المذهب', مرجع]، e دليله، x قول آخر في المذهب: 'نص' أو ['نص', مرجع، 'تقديم'] } },
       d: [أحاديث وآيات الباب]، why: { t, q: ['نص', مرجع] } سبب الاختلاف، agree: { t, q } ما اتفقوا عليه، fat: [[الجهة, 'نص الفتوى', مرجع]] }

   بعد كل تعديل:
     node tools/atlas-verses.js            الآيات
     node tools/madhahib-check.js          يرفض مسألة ينقصها قول مذهب أو مصدره. ومع --texts <مجلد> يقابل النصوص بكتبها، والشرح في أوله
     node tools/search-index.js            البحث
   ===================================================================== */
(() => {
    'use strict';
    const M = window.MADHAHIB = window.MADHAHIB || {};

    M.verse = '{{9:122|فَلَوۡلَا نَفَرَ مِن كُلِّ فِرۡقَةࣲ مِّنۡهُمۡ طَاۤىِٕفَةࣱ لِّیَتَفَقَّهُوا۟ فِی ٱلدِّینِ}}';
    M.notice = 'المذاهب الأربعة مذاهب في الفقه، أي الأحكام العملية، وليست فرقًا في العقيدة. والمصدر تحت كل قول، بلا ترجيح بين المذاهب. [[#origins/tanbih|تفصيل ذلك]]';

    M.atlas = 1;   // في الأطلس طبقة لها

    M.schools = [
        { id: 'h', ar: 'الحنفي', pl: 'الحنفية', en: 'Hanafi', imam: 'abu-hanifa', c: '#1F6B57' },
        { id: 'm', ar: 'المالكي', pl: 'المالكية', en: 'Maliki', imam: 'malik', c: '#9A5B13' },
        { id: 's', ar: 'الشافعي', pl: 'الشافعية', en: 'Shafi\'i', imam: 'shafii', c: '#2B5C94' },
        { id: 'b', ar: 'الحنبلي', pl: 'الحنابلة', en: 'Hanbali', imam: 'ahmad', c: '#7A3E6B' }
    ];

    M.tabs = [
        { id: 'origins', en: 'Origins', ar: 'النشأة', icon: 'fa-seedling', sum: 'من فقه الصحابة إلى المذاهب الأربعة، ولماذا بقيت وحدها' },
        { id: 'imams', en: 'Imams', ar: 'الأئمة', icon: 'fa-user-graduate', sum: 'سيرة كل إمام ورحلاته ومحنته وأقواله الثابتة' },
        { id: 'usul', en: 'Principles', ar: 'الأصول', icon: 'fa-sitemap', sum: 'أصول كل مذهب وكتبه ومصطلحاته' },
        { id: 'masail', en: 'Differences', ar: 'الاختلاف', icon: 'fa-code-compare', sum: 'لماذا اختلفوا؟ ومقارنة في المسائل التي يكثر السؤال عنها' },
        { id: 'spread', en: 'Spread', ar: 'الانتشار', icon: 'fa-earth-africa', sum: 'كيف انتشر كل مذهب، ومذهب كل بلد اليوم' },
        { id: 'follow', en: 'Following', ar: 'اتباع المذهب', icon: 'fa-signs-post', sum: 'التقليد والتلفيق والتعصب، وما الذي يفعله العامي' },
        { id: 'sayings', en: 'Sayings', ar: 'ما قيل', icon: 'fa-quote-right', sum: 'في الفقه والاختلاف، وما لا يصح' }
    ];

    // الرمز: [الاسم كما يُكتب، 1 إن كان مجلدًا واحدًا، الطبعة التي رُقمت بها صفحاته، موضعه في OpenITI]
    M.BOOKS = {
        intiqa: ["الانتقاء، ابن عبد البر", 1, "دار الكتب العلمية", "0475AH/0463IbnCabdBarr.IntiqaFiFadail.Shamela0006733"],
        mshafi: ["مناقب الشافعي، البيهقي", 0, "دار التراث، القاهرة", "0475AH/0458Bayhaqi.ManaqibShafici.Sham19Y0022797"],
        saymari: ["أخبار أبي حنيفة وأصحابه، الصيمري", 1, "عالم الكتب", "0450AH/0436HusaynSaymari.AkhbarAbiHanifa.Shamela0006651"],
        dhhanifa: ["مناقب الإمام أبي حنيفة وصاحبيه، الذهبي", 1, "لجنة إحياء المعارف النعمانية", "0750AH/0748Dhahabi.ManaqibAbiHanifa.Shamela0010461BK1"],
        madarik: ["ترتيب المدارك، القاضي عياض", 0, "مطبعة فضالة، المحمدية", "0550AH/0544QadiCiyad.TartibMadarik.Shamela0031215"],
        hanabila: ["طبقات الحنابلة، ابن أبي يعلى", 0, "", "0550AH/0526IbnAbiYacla.TabaqatHanabila.Shamela0009543"],
        tabfuq: ["طبقات الفقهاء، أبو إسحاق الشيرازي", 1, "", "0500AH/0476AbuIshaqShirazi.TabaqatFuqaha.Shamela0001031"],
        siyar: ["سير أعلام النبلاء، الذهبي", 0, "مؤسسة الرسالة", "0750AH/0748Dhahabi.SiyarAclamNubala.Shamela0010906"],
        tbaghdad: ["تاريخ بغداد، الخطيب البغدادي", 0, "", "0475AH/0463KhatibBaghdadi.TarikhBaghdad.Shamela0023764BK1"],
        mahmad: ["مناقب الإمام أحمد، ابن الجوزي", 1, "دار هجر", "0600AH/0597IbnJawzi.ManaqibImamAhmad.Sham19Y0013250"],
        jawahir: ["الجواهر المضية، القرشي", 0, "", "0775AH/0775IbnAbiWafa.JawahirMudiya.Shamela0006725BK1"],
        subki: ["طبقات الشافعية الكبرى، السبكي", 0, "", "0775AH/0771TajDinSubki.TabaqatShaficiyyaKubra.Shamela0006739"],
        tarikhislam: ["تاريخ الإسلام، الذهبي", 0, "", "0750AH/0748Dhahabi.TarikhIslam.Shamela0035100"],
        tahdhib: ["تذكرة الحفاظ، الذهبي", 0, "", "0750AH/0748Dhahabi.TadhkiratHuffaz.Shamela"],
        jamicbayan: ["جامع بيان العلم وفضله، ابن عبد البر", 0, "", "0475AH/0463IbnCabdBarr.JamicBayan.Shamela0022367"],
        faqih: ["الفقيه والمتفقه، الخطيب البغدادي", 0, "", "0475AH/0463KhatibBaghdadi.FaqihWaMutafaqqih.Shamela"],
        bidaya: ["بداية المجتهد، ابن رشد", 0, "دار الحديث، القاهرة", "0600AH/0595IbnRushdHafid.BidayatMujtahid.Shamela0021739"],
        mughni: ["المغني، ابن قدامة", 0, "مكتبة القاهرة", "0625AH/0620IbnQudamaMaqdisi.Mughni.Shamela0008463"],
        rafc: ["رفع الملام عن الأئمة الأعلام، ابن تيمية", 1, "", "0750AH/0728IbnTaymiyya.RafcMalam.Shamela0004118"],
        majmuc: ["المجموع شرح المهذب، النووي", 0, "", "0700AH/0676Nawawi.Majmuc.Shamela0002186"],
        istidhkar: ["الاستذكار، ابن عبد البر", 0, "", "0475AH/0463IbnCabdBarr.IstidhkarJamic.Shamela0001722"],
        hidaya: ["الهداية، المرغيناني", 0, "دار إحياء التراث العربي", "0600AH/0593BurhanDinFarghaniMarghinani.HidayaFiSharhBidaya.Shamela0011820"],
        radd: ["الدر المختار وحاشية ابن عابدين", 0, "دار الفكر، بيروت", "1275AH/1252IbnCabidinDimashqi.RaddMukhtar.Shamela0021613"],
        badaic: ["بدائع الصنائع، الكاساني", 0, "", "0600AH/0587IbnMascudCalaDinKasani.BadaicSanaic.Shamela0008183"],
        mabsut: ["المبسوط، السرخسي", 0, "", "0500AH/0483IbnAhmadSarakhsi.Mabsut.Shamela0005423"],
        usulsar: ["أصول السرخسي", 0, "", "0500AH/0483IbnAhmadSarakhsi.Usul.Shamela0006301"],
        khalil: ["مختصر خليل", 1, "دار الحديث، القاهرة", "0775AH/0767KhalilIbnIshaq.MukhtasarKhalil.Shamela0011355"],
        dusuqi: ["الشرح الكبير للدردير مع حاشية الدسوقي", 0, "دار الفكر", "1250AH/1230IbnAhmadDasuqi.HashiyatCalaSharhKabir.Shamela0021604"],
        kharshi: ["شرح مختصر خليل، الخرشي", 0, "", "1125AH/1101IbnCabdAllahKharshi.SharhMukhtasarSayyidiKhalil.Shamela0000091"],
        tanqih: ["شرح تنقيح الفصول، القرافي", 1, "", "0700AH/0684ShihabDinQarafi.SharhTanqih.Shamela0021813"],
        furuq: ["الفروق، القرافي", 0, "", "0700AH/0684ShihabDinQarafi.Furuq.Shamela0002215BK1"],
        dhakhira: ["الذخيرة، القرافي", 0, "", "0700AH/0684ShihabDinQarafi.Dhakhira.Shamela0001717"],
        taqrib: ["تقريب الوصول، ابن جزي", 1, "", "0750AH/0741IbnAhmadGharnatiKalbi.TaqribWusul.Sham19Y0017874"],
        muwafaqat: ["الموافقات، الشاطبي", 0, "", "0800AH/0790IbnMusaGharnatiShatibi.Muwafaqat.Shamela0011435"],
        ihkamq: ["الإحكام في تمييز الفتاوى عن الأحكام، القرافي", 1, "", "0700AH/0684ShihabDinQarafi.IhkamFiTamyizFatawa.Sham19Y0014218"],
        minhaj: ["منهاج الطالبين، النووي", 1, "دار الفكر", "0700AH/0676Nawawi.MinhajTalibin.Shamela0012096"],
        mughnim: ["مغني المحتاج، الخطيب الشربيني", 0, "دار الكتب العلمية", "1000AH/0977KhatibShirbini.MughniMuhtaj.Shamela0011444BK2"],
        tuhfa: ["تحفة المحتاج، ابن حجر الهيتمي", 0, "", "0975AH/0974IbnHajarHaytami.TuhfatMuhtaj.Shamela0009059BK1"],
        rawda: ["روضة الطالبين، النووي", 0, "", "0700AH/0676Nawawi.RawdatTalibin.Shamela0000499"],
        iqnac: ["الإقناع، الحجاوي", 0, "دار المعرفة، بيروت", "0975AH/0968IbnAhmadAbuNajaHajjawi.Iqnac.Shamela0007360"],
        kashshaf: ["كشاف القناع، البهوتي", 0, "دار الكتب العلمية", "1075AH/1051IbnYunusBuhutiHanbali.KashshafQinac.Shamela0021642"],
        muntaha: ["شرح منتهى الإرادات، البهوتي", 0, "عالم الكتب", "1075AH/1051IbnYunusBuhutiHanbali.SharhMuntahaIradat.Shamela0021693"],
        kawkab: ["شرح الكوكب المنير، ابن النجار", 0, "", "0975AH/0972IbnAhmadIbnNajjarHanbali.SharhKawkabMunir.Shamela0012019"],
        rawdat: ["روضة الناظر، ابن قدامة", 0, "", "0625AH/0620IbnQudamaMaqdisi.RawdatNazir.Shamela0012010"],
        taymur: ["نظرة تاريخية في حدوث المذاهب الفقهية الأربعة، أحمد تيمور باشا", 1, "دار القادري، بيروت", "1350AH/1348AhmadTaymurBasha.NazraTarikhiyya.Sham19Y0096605"],
        khaldun: ["تاريخ ابن خلدون", 0, "", "0825AH/0808IbnKhaldun.Tarikh.Shamela0012320"],
        ahsan: ["أحسن التقاسيم، المقدسي", 1, "", "0400AH/0390Muqaddasi.AhsanTaqasim.Shamela0023696"],
        khitat: ["المواعظ والاعتبار (الخطط)، المقريزي", 0, "", "0850AH/0845Maqrizi.Mawaciz.Shamela0011566"],
        hajwi: ["الفكر السامي، الحجوي", 0, "", "1400AH/1376MuhammadHajwiThacalibi.FikrSami.Shamela0010013"],
        fatawait: ["مجموع الفتاوى، ابن تيمية", 0, "", "0750AH/0728IbnTaymiyya.MajmucFatawa.Shamela0007289"],
        iclam: ["إعلام الموقعين، ابن القيم", 0, "", "0775AH/0751IbnQayyimJawziyya.AclamMuwaqqicin.Shamela0011496"],
        umm: ["الأم، الشافعي", 0, "", "0225AH/0204Shafici.Umm.Shamela0001655"],
        risala: ["الرسالة، الشافعي", 1, "", "0225AH/0204Shafici.Risala.Shamela0008180"],
        dibaj: ["الديباج المذهب، ابن فرحون", 0, "", "0800AH/0799IbnFarhun.DibajMudhahhab.Shamela"],
        lajna: ["فتاوى اللجنة الدائمة", 0, "المجموعة الأولى", "1450AH/1450LajnaDaima.Fatawa.Shamela0008381"],
        baz: ["مجموع فتاوى ابن باز", 0, "", "1425AH/1420IbnBaz.MajmucFatawa.Shamela0021537"],
        bazdarb: ["فتاوى نور على الدرب، ابن باز", 1, "", "1425AH/1420IbnBaz.FatawaNurCalaDarb.Shamela0008380"],
        uth: ["مجموع فتاوى ورسائل ابن عثيمين", 0, "دار الوطن ودار الثريا", "1425AH/1421MuhammadCuthaymin.MajmucFatawa.Shamela0012293"],
        uthdarb: ["فتاوى نور على الدرب، ابن عثيمين", 0, "", "1425AH/1421MuhammadCuthaymin.FatawaNurCalaDarb.Shamela0002300"],
        arkan: ["فتاوى أركان الإسلام، ابن عثيمين", 1, "", "1425AH/1421MuhammadCuthaymin.FatawaArkanIslam.Shamela0009924"],
        maqasid: ["المقاصد الحسنة، السخاوي", 0, "", "0925AH/0902Sakhawi.MaqasidHasana.Shamela0023177"]
    };
})();
