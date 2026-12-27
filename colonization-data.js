/* =====================================================================
   بيانات قسم Colonization  ·  hejaili.com
   ---------------------------------------------------------------------
   يقرأ هذا الملفَ كلٌّ من:
     • colonization.html  لعرض البطاقات
     • travel.html        لتفعيل مربع Colonization في صفحة الدولة

   لإضافة دولة: أضف عنصرًا جديدًا في COUNTRIES بالبنية نفسها.
     • name يجب أن يطابق اسم الدولة في travel.html حرفيًا (مثل "South Korea").
     • رابط البطاقة يُشتق من الاسم تلقائيًا: colonization.html#south-korea
     • يتفعّل المربع في travel.html متى اكتملت الحقول الأساسية (انظر isComplete).

   الحقول:
     name, ar, iso, continent      تعريف الدولة (continent كما في travel.html)
     colonizers  [{ power, period, type, note }]   المستعمِرون (power مفتاح من POWERS)
     never       سبب عدم خضوعها لاستعمار رسمي (بدل colonizers)
     pressures   [{ power, period, type, note }]   ضغوط أجنبية لا تُعد استعمارًا (اختياري)
     period      الفترة إجمالًا
     control     نوع السيطرة إجمالًا
     independence تاريخ الاستقلال
     summary     نبذة من 3 إلى 5 أسطر
     legacy      [ ... ]           الأثر الباقي اليوم
     places      [{ name, city, note }]
     disputes    [ ... ]           نقاط اختلفت فيها المصادر (اختياري)
     colonies    [{ region, items: [{ ar, end, note, name }] }]  للدول المستعمِرة (اختياري)
                 name هنا اسم الدولة في travel.html، فيصبح الاسم رابطًا عند اكتمال بطاقتها
     coloniesNote                  ملاحظة أعلى قائمة المستعمرات (اختياري)
     sources     [{ title, url }]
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

    // القوى المستعمِرة: country هو اسم الدولة في travel.html لربطها ببطاقتها
    const POWERS = {
        britain:     { en: "Britain",     ar: "بريطانيا", iso: "gb", country: "United Kingdom" },
        france:      { en: "France",      ar: "فرنسا",    iso: "fr", country: "France" },
        spain:       { en: "Spain",       ar: "إسبانيا",  iso: "es", country: "Spain" },
        portugal:    { en: "Portugal",    ar: "البرتغال", iso: "pt", country: "Portugal" },
        netherlands: { en: "Netherlands", ar: "هولندا",   iso: "nl", country: "Netherlands" },
        denmark:     { en: "Denmark",     ar: "الدنمارك", iso: "dk", country: "Denmark" },
        japan:       { en: "Japan",       ar: "اليابان",  iso: "jp", country: "Japan" }
    };

    const COUNTRIES = [

        /* ------------------------- Asia & Oceania ------------------------- */
        {
            name: "India", ar: "الهند", iso: "in", continent: "Asia & Oceania",
            colonizers: [
                { power: "britain", period: "1757 – 1947", type: "حكم شركة ثم مستعمرة تابعة للتاج", note: "حكم شركة الهند الشرقية حتى 1858، ثم حكم التاج المباشر (الراج البريطاني)، مع بقاء إمارات محلية تحت السيادة البريطانية" },
                { power: "portugal", period: "1505 – 1961", type: "مستعمرة", note: "غوا منذ 1510، ثم دامان وديو" },
                { power: "france", period: "1674 – 1954", type: "مستعمرة (جيوب ساحلية)", note: "بونديشيري وكاريكال وماهي ويانام، وشاندرناغور حتى 1950" },
                { power: "netherlands", period: "1605 – 1825", type: "مراكز تجارية ساحلية", note: "" },
                { power: "denmark", period: "1620 – 1869", type: "مراكز تجارية ساحلية", note: "أبرزها ترانكبار" }
            ],
            period: "1505 – 1961",
            control: "مستعمرة",
            independence: "15 أغسطس 1947",
            summary: "بدأ الوجود الأوروبي بوصول فاسكو دا غاما عام 1498، ثم سيطر البرتغاليون على غوا عام 1510. وتأسست شركة الهند الشرقية الإنجليزية عام 1600، وتحولت من التجارة إلى الحكم بعد انتصارها في معركة بلاسي في 23 يونيو 1757. وبعد ثورة 1857 انتقل الحكم إلى التاج البريطاني عام 1858. نالت الهند استقلالها في 15 أغسطس 1947 مع تقسيم شبه القارة وقيام باكستان. وبقيت الجيوب الفرنسية حتى 1954، وغوا البرتغالية حتى ضمّتها الهند عسكريًا في ديسمبر 1961.",
            legacy: [
                "الإنجليزية لغة أساسية في الإدارة والقضاء والتعليم العالي.",
                "تقسيم 1947 وما تبعه من حدود ونزاع مع باكستان.",
                "طابع برتغالي في غوا وفرنسي في بونديشيري، في العمارة والمطبخ.",
                "مبانٍ حكومية ومحطات ونُصب من العهد البريطاني في كلكتا ومومباي."
            ],
            places: [
                { name: "Victoria Memorial", city: "كلكتا", note: "بُني بين 1906 و1921 تخليدًا للملكة فيكتوريا، وهو اليوم متحف" },
                { name: "Gateway of India", city: "مومباي", note: "اكتمل عام 1924، وكان مدخلًا احتفاليًا للحكام البريطانيين" },
                { name: "Jallianwala Bagh", city: "أمريتسار", note: "نصب ضحايا إطلاق القوات البريطانية النار على تجمع سلمي في 13 أبريل 1919" },
                { name: "Cellular Jail", city: "بورت بلير، جزر أندامان", note: "سجن نُفي إليه المعارضون السياسيون، وهو اليوم نصب وطني" },
                { name: "Basilica of Bom Jesus", city: "غوا القديمة", note: "من أبرز مباني الحقبة البرتغالية" },
                { name: "Puducherry", city: "بونديشيري", note: "المدينة الفرنسية السابقة وواجهتها البحرية" }
            ],
            disputes: [
                "بداية الحكم البريطاني: يؤرَّخ لها بتأسيس الشركة عام 1600، أو بمعركة بلاسي 1757، أو ببدء حكم التاج 1858. اعتُمد هنا 1757 لأنه بداية السيطرة السياسية.",
                "غوا: تصف الهند أحداث 1961 بالتحرير، وتستعمل مصادر أخرى لفظ الضم. ولم تعترف البرتغال بالسيادة الهندية إلا عام 1974.",
                "بونديشيري: كان النقل الفعلي في 1 نوفمبر 1954، أما النقل القانوني فاكتمل في 16 أغسطس 1962.",
                "فترة الوجود الهولندي: تذكر مصادر 1605 – 1825، وأخرى 1616 – 1795."
            ],
            sources: [
                { title: "Wikipedia — Colonial India", url: "https://en.wikipedia.org/wiki/Colonial_India" },
                { title: "PBS — The Story of India", url: "https://www.pbs.org/thestoryofindia/gallery/photos/21.html" },
                { title: "World History Encyclopedia — Portuguese Goa", url: "https://www.worldhistory.org/Portuguese_Goa/" },
                { title: "OpenEdition (IFP) — تسلسل زمني للجيوب الفرنسية", url: "https://books.openedition.org/ifp/3438?lang=en" },
                { title: "Refworld — Citizenship (Pondicherry) Order 1962", url: "https://www.refworld.org/legal/legislation/natlegbod/1962/en/37545" },
                { title: "Wikipedia — India–Portugal relations", url: "https://en.wikipedia.org/wiki/India%E2%80%93Portugal_relations" },
                { title: "UK Parliament (Hansard 1976) — تواريخ استقلال المستعمرات", url: "https://api.parliament.uk/historic-hansard/written-answers/1976/may/10/former-british-colonies" }
            ]
        },
        {
            name: "Indonesia", ar: "إندونيسيا", iso: "id", continent: "Asia & Oceania",
            colonizers: [
                { power: "netherlands", period: "1602 – 1949", type: "حكم شركة ثم مستعمرة", note: "شركة الهند الشرقية الهولندية حتى نهاية 1799، ثم حكم الدولة المباشر. انقطع بين 1811 و1816 وبين 1942 و1945" },
                { power: "portugal", period: "1512 – 1605", type: "حصون ومراكز تجارية", note: "في جزر الملوك: ترناتي حتى 1575 ثم أمبون، وبقي لها وجود أضيق في فلوريس وسولور" },
                { power: "britain", period: "1811 – 1816", type: "احتلال", note: "جاوة وتوابعها، ثم أعيدت إلى هولندا" },
                { power: "japan", period: "1942 – 1945", type: "احتلال", note: "استسلمت القوات الهولندية في 9 مارس 1942" }
            ],
            period: "1512 – 1949",
            control: "مستعمرة، واحتلال",
            independence: "17 أغسطس 1945 (إعلان)، و27 ديسمبر 1949 (نقل السيادة)",
            summary: "جذبت توابل جزر الملوك البرتغاليين منذ 1512، ثم أزاحهم الهولنديون عن أمبون عام 1605. وجعلت شركة الهند الشرقية الهولندية باتافيا (جاكرتا اليوم) مركزًا لها عام 1619، ثم تولّت الدولة الهولندية الحكم بعد حل الشركة. احتلت اليابان الأرخبيل عام 1942، وبعد يومين من استسلامها أعلن سوكارنو وحتّا الاستقلال في 17 أغسطس 1945. حاولت هولندا استعادة حكمها بالقوة، وانتهت الحرب بنقل السيادة في 27 ديسمبر 1949.",
            legacy: [
                "قامت الدولة الإندونيسية في معظمها على حدود الهند الشرقية الهولندية.",
                "أحياء ومبانٍ هولندية باقية في جاكرتا وسمارانغ وماكاسار.",
                "اعتذرت هولندا عام 2022 عن العنف المفرط في حرب 1945 – 1949.",
                "ما زالت بابوا الغربية، التي انتقلت إدارتها إلى إندونيسيا في 1 مايو 1963، موضع مطالبات سياسية."
            ],
            places: [
                { name: "Jakarta History Museum (Fatahillah)", city: "جاكرتا، كوتا توا", note: "مبنى بلدية باتافيا من عام 1710 في قلب المدينة الهولندية القديمة" },
                { name: "Fort Rotterdam", city: "ماكاسار", note: "حصن لمملكة غوا أعاد الهولنديون بناءه في القرن السابع عشر، وفيه متحف" },
                { name: "Lawang Sewu", city: "سمارانغ", note: "المقر السابق لشركة السكك الحديدية الهولندية، من مطلع القرن العشرين" }
            ],
            disputes: [
                "تاريخ الاستقلال: تعتمد إندونيسيا 17 أغسطس 1945، بينما اعتمدت هولندا طويلًا 27 ديسمبر 1949. وفي 14 يونيو 2023 أقرّ رئيس الوزراء الهولندي بتاريخ 1945 «دون تحفظ»، مع توضيح حكومي بأن ذلك لا يغيّر الوضع القانوني.",
                "بداية الحكم الهولندي: يؤرَّخ لها بتأسيس الشركة عام 1602، أو بالحكم المباشر للدولة في مطلع 1800.",
                "غرب غينيا الجديدة: استُثني من نقل السيادة عام 1949، وبقي تحت الإدارة الهولندية حتى 1962."
            ],
            sources: [
                { title: "Wikipedia — Dutch East Indies", url: "https://en.wikipedia.org/wiki/Dutch_East_Indies" },
                { title: "Canon van Nederland — Indonesia", url: "https://canonvannederland.nl/en/indonesie" },
                { title: "World Statesmen — Indonesia", url: "https://www.worldstatesmen.org/Indonesia.htm" },
                { title: "Encyclopedia.com — Moluccas", url: "https://www.encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/moluccas" },
                { title: "Wikipedia — Japanese occupation of the Dutch East Indies", url: "https://en.wikipedia.org/wiki/Japanese_occupation_of_the_Dutch_East_Indies" },
                { title: "NL Times — الاعتراف الهولندي بتاريخ 1945", url: "https://nltimes.nl/2023/06/15/dutch-pm-angers-maluku-people-acknowledging-1945-indonesia-independence-date" },
                { title: "Wikipedia — West New Guinea dispute", url: "https://en.wikipedia.org/wiki/West_New_Guinea_dispute" }
            ]
        },
        {
            name: "Thailand", ar: "تايلاند", iso: "th", continent: "Asia & Oceania",
            never: "حافظت سيام على استقلالها لأن بريطانيا (في بورما والملايو) وفرنسا (في الهند الصينية) اتفقتا منذ 1896 على إبقائها منطقة عازلة بينهما، ولأن ملوكها قبلوا معاهدات غير متكافئة وتنازلوا عن أراضٍ مقابل بقاء الدولة، وحدّثوا الإدارة والتعليم.",
            pressures: [
                { power: "britain", period: "1855 – 1909", type: "معاهدات غير متكافئة وتنازل عن أراضٍ", note: "معاهدة بورنغ 1855، ثم التنازل عن قدح وبرليس وكلنتن وترغكانو بمعاهدة 10 مارس 1909" },
                { power: "france", period: "1893 – 1907", type: "ضغط عسكري وتنازل عن أراضٍ", note: "الضفة اليسرى لنهر الميكونغ 1893، ثم باتامبانغ وسيام ريب 1907، مع احتلال مؤقت لتشانتابوري ثم ترات" },
                { power: "japan", period: "1941 – 1945", type: "غزو ثم تحالف", note: "دخلت القوات اليابانية في 8 ديسمبر 1941، ووُقّع التحالف في 21 ديسمبر مع بقاء الحكومة التايلاندية" }
            ],
            period: "لا ينطبق",
            control: "لم تخضع لاستعمار رسمي",
            independence: "لا ينطبق، إذ لم تفقد استقلالها الرسمي",
            summary: "كانت سيام المملكة الوحيدة في جنوب شرق آسيا التي لم تُستعمر رسميًا. فتحت معاهدة بورنغ مع بريطانيا عام 1855 أسواقها، ومنحت الرعايا البريطانيين حق التقاضي أمام قنصلهم. وفي 13 يوليو 1893 اقتحمت سفن حربية فرنسية مصب نهر تشاو فرايا حتى بانكوك، فتنازلت سيام عن الضفة اليسرى للميكونغ. ثم تنازلت لفرنسا عن أراضٍ كمبودية عام 1907، ولبريطانيا عن أربع ولايات ملاوية عام 1909.",
            legacy: [
                "رُسمت حدودها مع لاوس وكمبوديا وماليزيا في معاهدات تلك الفترة.",
                "لم تُفرض عليها لغة أوروبية رسمية، بخلاف جيرانها.",
                "عدم الاستعمار جزء بارز من الهوية الوطنية التايلاندية.",
                "طابع معماري فرنسي في الحي القديم بتشانتابوري."
            ],
            places: [
                { name: "Phra Chulachomklao Fort", city: "ساموت براكان", note: "الحصن الذي واجه السفن الفرنسية عام 1893، وهو اليوم متحف مفتوح" },
                { name: "Khuk Khi Kai", city: "تشانتابوري", note: "سجن صغير بناه الفرنسيون أثناء احتلالهم المدينة، قرب شاطئ لايم سينغ" },
                { name: "Chanthaboon Old Town", city: "تشانتابوري", note: "الحي القديم بشرفاته ونوافذه ذات الطابع الفرنسي" },
                { name: "Trat Museum", city: "ترات", note: "يعرض قصة الاحتلال الفرنسي للمقاطعة" },
                { name: "Death Railway & Kwai Bridge", city: "كانشانابوري", note: "سكة بناها الأسرى والعمال قسرًا تحت القوات اليابانية" }
            ],
            disputes: [
                "الوجود الياباني 1941 – 1945: تصفه مصادر بالاحتلال، وتصفه أخرى بالتحالف لأن الحكومة التايلاندية بقيت قائمة وأعلنت الحرب على الحلفاء.",
                "مدة الاحتلال الفرنسي لتشانتابوري: تذكر هيئة السياحة التايلاندية نحو 14 عامًا للمنطقة، بينما تذكر صحيفة بانكوك بوست نحو عقد في تشانتابوري ثم ثلاث سنوات في ترات.",
                "يرى بعض الباحثين أن المعاهدات غير المتكافئة جعلت سيام في وضع «شبه استعماري» رغم استقلالها الرسمي."
            ],
            sources: [
                { title: "Encyclopedia.com — Siam and the West", url: "https://www.encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/siam-and-west-kingdom" },
                { title: "وزارة الخارجية التايلاندية — The Anglo-Siamese Negotiations 1900–1909 (PDF)", url: "https://image.mfa.go.th/mfa/0/4OJCTby7gE/The_Anglo-Siamese_Negotiations_1900-1909.pdf" },
                { title: "Wikipedia — Bowring Treaty", url: "https://en.wikipedia.org/wiki/Bowring_Treaty" },
                { title: "Wikipedia — Paknam incident", url: "https://en.wikipedia.org/wiki/Paknam_incident" },
                { title: "TAT News — الأثر الفرنسي على خليج تايلاند", url: "https://www.tatnews.org/2018/08/european-architectural-influence-and-french-flair-on-the-gulf-of-thailand/" },
                { title: "Bangkok Post — A forgotten heritage", url: "https://bangkokpost.com/life/travel/2622717/a-forgotten-heritage" },
                { title: "Wikipedia — Thailand in World War II", url: "https://en.wikipedia.org/wiki/Thailand_in_World_War_II" }
            ]
        },

        /* ------------------------------ Europe ----------------------------- */
        {
            name: "United Kingdom", ar: "بريطانيا", iso: "gb", continent: "Europe",
            never: "لم تخضع بريطانيا في العصر الحديث لحكم قوة خارجية، بل كانت هي نفسها من أكبر القوى الاستعمارية.",
            period: "1607 – 1997 (بوصفها قوة استعمارية)",
            control: "دولة مستعمِرة",
            independence: "لا ينطبق",
            summary: "بدأ الاستيطان الإنجليزي الدائم فيما وراء البحار بمستعمرة جيمستاون في فرجينيا عام 1607. خسرت بريطانيا مستعمراتها الأمريكية الثلاث عشرة باستقلال الولايات المتحدة، ثم توسعت في آسيا وأفريقيا والمحيط الهادئ. وبلغت الإمبراطورية ذروتها بعد الحرب العالمية الأولى، فغطّت قرابة ربع مساحة اليابسة. وتسارع تفككها بعد استقلال الهند عام 1947، ويُعد تسليم هونغ كونغ إلى الصين في 1 يوليو 1997 نهايتها الرمزية.",
            legacy: [
                "انتشار الإنجليزية والنظامين القانوني والبرلماني في كثير من المستعمرات السابقة.",
                "رابطة الكومنولث التي تضم معظم المستعمرات السابقة.",
                "14 إقليمًا ما وراء البحار ما زالت تحت السيادة البريطانية.",
                "نقاش مستمر حول تجارة الرقيق والتعويضات والمقتنيات المنقولة من المستعمرات."
            ],
            places: [
                { name: "London Museum Docklands", city: "لندن", note: "معرض دائم عن السكر والرق، في مستودع من موانئ جزر الهند الغربية" },
                { name: "National Maritime Museum", city: "غرينتش، لندن", note: "تاريخ التوسع البحري البريطاني" },
                { name: "Wilberforce House Museum", city: "هَل", note: "بيت ويليام ويلبرفورس، أحد أبرز دعاة إلغاء تجارة الرقيق" },
                { name: "International Slavery Museum", city: "ليفربول", note: "كان مقررًا إغلاقه للتطوير منذ مطلع 2025، فتحقق من افتتاحه قبل الزيارة" }
            ],
            disputes: [
                "حجم الإمبراطورية: تذكر مصادر 412 مليون نسمة عام 1913، وأخرى 458 مليونًا عام 1922. وتتراوح تقديرات مساحتها القصوى بين 33.7 و35.5 مليون كم².",
                "أرخبيل تشاغوس: وقّعت بريطانيا وموريشيوس معاهدة نقل السيادة في 22 مايو 2025، لكنها لم تدخل حيز التنفيذ حتى ديسمبر 2026.",
                "جزر فوكلاند: تديرها بريطانيا، وتطالب بها الأرجنتين باسم مالفيناس."
            ],
            coloniesNote: "التاريخ هو نهاية الحكم أو الحماية البريطانية. لا تشمل القائمة عُمان، لأن المصادر تختلف في وصف علاقتها ببريطانيا، وستُبحث في بطاقتها. وقد خضعت بعض هذه الدول لقوى أخرى أيضًا.",
            colonies: [
                {
                    region: "الشرق الأوسط",
                    items: [
                        { ar: "العراق", end: "3 أكتوبر 1932", note: "انتداب", name: "Iraq" },
                        { ar: "الأردن", end: "25 مايو 1946", note: "إمارة شرق الأردن، انتداب", name: "Jordan" },
                        { ar: "فلسطين", end: "14 مايو 1948", note: "انتداب، انتهى مع إعلان قيام إسرائيل" },
                        { ar: "الكويت", end: "19 يونيو 1961", note: "حماية", name: "Kuwait" },
                        { ar: "جنوب اليمن", end: "30 نوفمبر 1967", note: "عدن ومحمياتها", name: "Yemen" },
                        { ar: "البحرين", end: "15 أغسطس 1971", note: "حماية", name: "Bahrain" },
                        { ar: "قطر", end: "3 سبتمبر 1971", note: "حماية", name: "Qatar" },
                        { ar: "الإمارات", end: "2 ديسمبر 1971", note: "الإمارات المتصالحة", name: "United Arab Emirates" }
                    ]
                },
                {
                    region: "آسيا",
                    items: [
                        { ar: "أفغانستان", end: "19 أغسطس 1919", note: "سيطرة على الشؤون الخارجية فقط" },
                        { ar: "باكستان", end: "14 أغسطس 1947", note: "مع بنغلاديش، التي كانت باكستان الشرقية" },
                        { ar: "الهند", end: "15 أغسطس 1947", note: "", name: "India" },
                        { ar: "ميانمار", end: "4 يناير 1948", note: "بورما" },
                        { ar: "سريلانكا", end: "4 فبراير 1948", note: "سيلان", name: "Sri Lanka" },
                        { ar: "ماليزيا", end: "31 أغسطس 1957", note: "الملايو، ثم صباح وساراواك 1963", name: "Malaysia" },
                        { ar: "سنغافورة", end: "16 سبتمبر 1963", note: "انضمت إلى ماليزيا، واستقلت عنها 9 أغسطس 1965", name: "Singapore" },
                        { ar: "المالديف", end: "26 يوليو 1965", note: "حماية", name: "Maldives" },
                        { ar: "بروناي", end: "1 يناير 1984", note: "حماية", name: "Brunei" },
                        { ar: "هونغ كونغ", end: "1 يوليو 1997", note: "سُلّمت إلى الصين", name: "Hong Kong" }
                    ]
                },
                {
                    region: "أفريقيا",
                    items: [
                        { ar: "جنوب أفريقيا", end: "31 مايو 1910", note: "دومينيون", name: "South Africa" },
                        { ar: "مصر", end: "28 فبراير 1922", note: "بقيت القوات البريطانية في القناة حتى 1956", name: "Egypt" },
                        { ar: "ليبيا", end: "24 ديسمبر 1951", note: "إدارة عسكرية بريطانية وفرنسية منذ 1943" },
                        { ar: "السودان", end: "1 يناير 1956", note: "حكم ثنائي مع مصر" },
                        { ar: "غانا", end: "6 مارس 1957", note: "ساحل الذهب", name: "Ghana" },
                        { ar: "أرض الصومال", end: "26 يونيو 1960", note: "اتحدت مع الصومال في 1 يوليو 1960" },
                        { ar: "نيجيريا", end: "1 أكتوبر 1960", note: "", name: "Nigeria" },
                        { ar: "سيراليون", end: "27 أبريل 1961", note: "", name: "Sierra Leone" },
                        { ar: "جنوب الكاميرون", end: "1 أكتوبر 1961", note: "انضم إلى الكاميرون باستفتاء", name: "Cameroon" },
                        { ar: "تنزانيا", end: "9 ديسمبر 1961", note: "تنجانيقا، ثم زنجبار 10 ديسمبر 1963", name: "Tanzania" },
                        { ar: "أوغندا", end: "9 أكتوبر 1962", note: "محمية", name: "Uganda" },
                        { ar: "كينيا", end: "12 ديسمبر 1963", note: "", name: "Kenya" },
                        { ar: "مالاوي", end: "6 يوليو 1964", note: "نياسالاند" },
                        { ar: "زامبيا", end: "24 أكتوبر 1964", note: "روديسيا الشمالية", name: "Zambia" },
                        { ar: "غامبيا", end: "18 فبراير 1965", note: "", name: "The Gambia" },
                        { ar: "بوتسوانا", end: "30 سبتمبر 1966", note: "محمية بتشوانالاند", name: "Botswana" },
                        { ar: "ليسوتو", end: "4 أكتوبر 1966", note: "باسوتولاند" },
                        { ar: "موريشيوس", end: "12 مارس 1968", note: "", name: "Mauritius" },
                        { ar: "إسواتيني", end: "6 سبتمبر 1968", note: "سوازيلاند" },
                        { ar: "سيشل", end: "29 يونيو 1976", note: "", name: "Seychelles" },
                        { ar: "زيمبابوي", end: "18 أبريل 1980", note: "روديسيا الجنوبية", name: "Zimbabwe" }
                    ]
                },
                {
                    region: "الأمريكتان والكاريبي",
                    items: [
                        { ar: "الولايات المتحدة", end: "4 يوليو 1776", note: "إعلان الاستقلال، واعترفت به بريطانيا عام 1783", name: "United States" },
                        { ar: "كندا", end: "1 يوليو 1867", note: "دومينيون، وآخر الصلاحيات انتقلت عام 1982", name: "Canada" },
                        { ar: "جامايكا", end: "6 أغسطس 1962", note: "", name: "Jamaica" },
                        { ar: "ترينيداد وتوباغو", end: "31 أغسطس 1962", note: "" },
                        { ar: "غيانا", end: "26 مايو 1966", note: "غيانا البريطانية", name: "Guyana" },
                        { ar: "باربادوس", end: "30 نوفمبر 1966", note: "", name: "Barbados" },
                        { ar: "الباهاما", end: "10 يوليو 1973", note: "", name: "The Bahamas" },
                        { ar: "غرينادا", end: "7 فبراير 1974", note: "" },
                        { ar: "دومينيكا", end: "3 نوفمبر 1978", note: "" },
                        { ar: "سانت لوسيا", end: "22 فبراير 1979", note: "" },
                        { ar: "سانت فنسنت والغرينادين", end: "27 أكتوبر 1979", note: "" },
                        { ar: "بليز", end: "21 سبتمبر 1981", note: "هندوراس البريطانية", name: "Belize" },
                        { ar: "أنتيغوا وباربودا", end: "1 نوفمبر 1981", note: "" },
                        { ar: "سانت كيتس ونيفيس", end: "19 سبتمبر 1983", note: "" }
                    ]
                },
                {
                    region: "أوقيانوسيا",
                    items: [
                        { ar: "أستراليا", end: "1 يناير 1901", note: "دومينيون، وآخر الصلاحيات انتقلت عام 1986", name: "Australia" },
                        { ar: "نيوزيلندا", end: "26 سبتمبر 1907", note: "دومينيون، وآخر الصلاحيات انتقلت عام 1986", name: "New Zealand" },
                        { ar: "ناورو", end: "31 يناير 1968", note: "وصاية مشتركة مع أستراليا ونيوزيلندا" },
                        { ar: "تونغا", end: "4 يونيو 1970", note: "حماية" },
                        { ar: "فيجي", end: "10 أكتوبر 1970", note: "", name: "Fiji" },
                        { ar: "جزر سليمان", end: "7 يوليو 1978", note: "" },
                        { ar: "توفالو", end: "1 أكتوبر 1978", note: "" },
                        { ar: "كيريباتي", end: "12 يوليو 1979", note: "" },
                        { ar: "فانواتو", end: "30 يوليو 1980", note: "حكم مشترك مع فرنسا" }
                    ]
                },
                {
                    region: "أوروبا",
                    items: [
                        { ar: "أيرلندا", end: "6 ديسمبر 1922", note: "قيام الدولة الأيرلندية الحرة، ووُقّعت معاهدتها في 6 ديسمبر 1921", name: "Ireland" },
                        { ar: "قبرص", end: "16 أغسطس 1960", note: "", name: "Cyprus" },
                        { ar: "مالطا", end: "21 سبتمبر 1964", note: "", name: "Malta" }
                    ]
                },
                {
                    region: "أقاليم ما زالت تحت السيادة البريطانية (14)",
                    items: [
                        { ar: "أنغويلا", end: "", note: "" },
                        { ar: "برمودا", end: "", note: "" },
                        { ar: "جزر العذراء البريطانية", end: "", note: "" },
                        { ar: "جزر كايمان", end: "", note: "" },
                        { ar: "مونتسرات", end: "", note: "" },
                        { ar: "جزر تركس وكايكوس", end: "", note: "" },
                        { ar: "جزر فوكلاند", end: "", note: "تطالب بها الأرجنتين" },
                        { ar: "جورجيا الجنوبية وجزر ساندويتش الجنوبية", end: "", note: "" },
                        { ar: "سانت هيلينا وأسينشن وتريستان دا كونا", end: "", note: "" },
                        { ar: "جزر بيتكيرن", end: "", note: "" },
                        { ar: "جبل طارق", end: "", note: "" },
                        { ar: "أكروتيري وديكيليا", end: "", note: "قاعدتان في قبرص" },
                        { ar: "إقليم المحيط الهندي البريطاني (تشاغوس)", end: "", note: "معاهدة نقل السيادة إلى موريشيوس لم تنفذ بعد" },
                        { ar: "إقليم أنتاركتيكا البريطاني", end: "", note: "" }
                    ]
                }
            ],
            sources: [
                { title: "Wikipedia — List of countries that have gained independence from the UK", url: "https://en.wikipedia.org/wiki/List_of_countries_that_have_gained_independence_from_the_United_Kingdom" },
                { title: "UK Parliament (Hansard 1976) — Former British Colonies", url: "https://api.parliament.uk/historic-hansard/written-answers/1976/may/10/former-british-colonies" },
                { title: "Encyclopedia.com — Empire, British", url: "https://www.encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/empire-british" },
                { title: "Wikipedia — British Empire", url: "https://en.wikipedia.org/wiki/British_Empire" },
                { title: "House of Commons Library — Chagos Archipelago", url: "https://commonslibrary.parliament.uk/research-briefings/cbp-10512/" },
                { title: "National Museums Liverpool — History of slavery", url: "https://www.liverpoolmuseums.org.uk/history-of-slavery" }
            ]
        },

        /* ------------------------------ Africa ----------------------------- */
        {
            name: "Algeria", ar: "الجزائر", iso: "dz", continent: "Africa",
            colonizers: [
                { power: "france", period: "1830 – 1962", type: "مستعمرة ثم ضم إداري", note: "مستعمرة حتى 1848، ثم عُدّت مقاطعات من فرنسا نفسها" },
                { power: "spain", period: "1505 – 1792", type: "احتلال جيوب ساحلية", note: "المرسى الكبير 1505، ووهران 1509 – 1708 ثم 1732 – 1792، وبجاية 1510 – 1555" }
            ],
            period: "1505 – 1792 (جيوب إسبانية)، و1830 – 1962 (فرنسا)",
            control: "مستعمرة، ثم ضم إداري إلى فرنسا",
            independence: "5 يوليو 1962",
            summary: "نزلت القوات الفرنسية في سيدي فرج في 14 يونيو 1830، واستسلم الداي حسين في 5 يوليو. قاد الأمير عبد القادر المقاومة منذ 1832، وامتد إخضاع البلاد عقودًا. وفي 1848 أُعلنت الجزائر جزءًا من فرنسا. اندلعت حرب التحرير عام 1954، وانتهت باتفاقيات إيفيان في 18 مارس 1962. وصوّت الجزائريون للاستقلال في استفتاء 1 يوليو، وأُعلن الاستقلال في 5 يوليو 1962 بعد 132 عامًا من الحكم الفرنسي.",
            legacy: [
                "ما زالت الفرنسية حاضرة في التعليم العالي والإعلام والأعمال.",
                "أحياء أوروبية الطراز في الجزائر العاصمة ووهران.",
                "5 يوليو عيد وطني يجمع ذكرى الاحتلال والاستقلال.",
                "ملف الذاكرة ما زال مؤثرًا في العلاقات الجزائرية الفرنسية."
            ],
            places: [
                { name: "مقام الشهيد", city: "الجزائر العاصمة", note: "نصب شهداء حرب التحرير، شُيّد عام 1982" },
                { name: "قصبة الجزائر", city: "الجزائر العاصمة", note: "المدينة العتيقة السابقة للاحتلال، ومن مواقع التراث العالمي" },
                { name: "البريد المركزي (Grande Poste)", city: "الجزائر العاصمة", note: "مبنى فرنسي بطراز مغاربي من عام 1910، أُغلق في 2015 لتحويله إلى متحف، فتحقق من افتتاحه" },
                { name: "كنيسة السيدة الأفريقية", city: "الجزائر العاصمة", note: "بازيليك من الحقبة الفرنسية تعود إلى 1872" },
                { name: "حصن سانتا كروز", city: "وهران", note: "حصن من الحقبة الإسبانية يطل على المدينة" }
            ],
            disputes: [
                "يوم الاستقلال: اعترفت فرنسا به في 3 يوليو 1962، واعتمدت الجزائر 5 يوليو لأنه يوافق ذكرى استسلام العاصمة عام 1830.",
                "ضحايا حرب التحرير: نحو 400 ألف بحسب مؤرخين فرنسيين، و1.5 مليون بحسب السلطات الجزائرية.",
                "اكتمال الغزو الفرنسي: تقدّره مصادر بنحو أربعين عامًا، وتمده أخرى إلى 1903 بضم الصحراء.",
                "العهد العثماني (1516 – 1830): كانت إيالة الجزائر تابعة للدولة العثمانية مع استقلال واسع، ولم يُدرج هنا ضمن الاستعمار الأوروبي الحديث."
            ],
            sources: [
                { title: "Swarthmore College — Colonization of Algeria (timeline)", url: "https://ds-exhibits.swarthmore.edu/holidays-in-the-empire/colonization-timeline" },
                { title: "EBSCO — Algeria Gains Independence from France", url: "https://www.ebsco.com/research-starters/history/algeria-gains-independence-france" },
                { title: "OUP Blog — 5 July 1962: Algerian Independence", url: "https://blog.oup.com/2012/07/5-july-1962-algerian-independence/" },
                { title: "CVCE — The Algerian War", url: "https://www.cvce.eu/en/education/unit-content/-/unit/dd10d6bf-e14d-40b5-9ee6-37f978c87a01/3c3e6d27-44ed-4c50-9be5-88bb8f0eb9ca/Resources" },
                { title: "Expatica (AFP) — Algerian independence: a timeline", url: "https://www.expatica.com/fr/general/algerian-independence-a-timeline-87053" },
                { title: "Wikipedia — French Algeria", url: "https://en.wikipedia.org/wiki/French_Algeria" },
                { title: "Wikipedia — European enclaves in North Africa before 1830", url: "https://en.wikipedia.org/wiki/European_enclaves_in_North_Africa_before_1830" }
            ]
        }

        /* ----------------------------- Americas ---------------------------- */
    ];

    /* ===================== أدوات مشتركة بين الصفحات ===================== */

    // "United Kingdom" -> "united-kingdom"
    const slug = (name) => String(name || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

    // البطاقة مكتملة متى وُجدت حقولها الأساسية كلها
    const isComplete = (c) => !!(c && c.name && c.summary && c.independence && c.period && c.control
        && (c.never || (c.colonizers && c.colonizers.length))
        && c.legacy && c.legacy.length && c.places && c.places.length && c.sources && c.sources.length);

    const bySlug = (id) => COUNTRIES.find(c => slug(c.name) === id) || null;

    window.COLONIZATION = {
        continents: CONTINENTS,
        powers: POWERS,
        countries: COUNTRIES,
        slug, isComplete, bySlug,
        // تستعملها travel.html: هل بطاقة هذه الدولة جاهزة؟
        isReady: (name) => isComplete(bySlug(slug(name))),
        link: (name) => 'colonization.html#' + slug(name)
    };
})();
