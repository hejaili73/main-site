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
        japan:       { en: "Japan",       ar: "اليابان",  iso: "jp", country: "Japan" },
        russia:      { en: "Russia",      ar: "روسيا",    iso: "ru", country: "Russia" },
        usa:         { en: "United States", ar: "الولايات المتحدة", iso: "us", country: "United States" },
        germany:     { en: "Germany",     ar: "ألمانيا",  iso: "de", country: "Germany" },
        italy:       { en: "Italy",       ar: "إيطاليا",  iso: "it", country: "Italy" },
        greece:      { en: "Greece",      ar: "اليونان",  iso: "gr", country: "Greece" }
    };

    // مصادر تتكرر في أكثر من بطاقة
    const W = 'https://en.wikipedia.org/wiki/';
    const src = (title, url) => ({ title, url });
    const SRC = {
        indochina:   src("Wikipedia — French Indochina", W + "French_Indochina"),
        philippines: src("Wikipedia — History of the Philippines", W + "History_of_the_Philippines"),
        malaysia:    src("Wikipedia — History of Malaysia", W + "History_of_Malaysia"),
        imperialism: src("Wikipedia — Western imperialism in Asia", W + "Western_imperialism_in_Asia"),
        timeline:    src("Wikipedia — Timeline of national independence", W + "Timeline_of_national_independence"),
        ukList:      src("Wikipedia — Countries that gained independence from the UK", W + "List_of_countries_that_have_gained_independence_from_the_United_Kingdom"),
        hansard:     src("UK Parliament (Hansard 1976) — Former British Colonies", "https://api.parliament.uk/historic-hansard/written-answers/1976/may/10/former-british-colonies"),
        holidays:    src("Office Holidays — Independence Days worldwide", "https://www.officeholidays.com/national-days/independence"),
        seaArch:     src("Wikipedia — Colonial architecture of Southeast Asia", W + "Colonial_architecture_of_Southeast_Asia"),
        fortsBlog:   src("CKM Travel — حصون الحقبة الاستعمارية في آسيا", "https://ckm-travel.blogspot.com/2017/01/blog-post.html"),
        whMelaka:    src("World Heritage Site — Melaka and George Town", "https://www.worldheritagesite.org/list/id/1223"),
        asiaDecol:   src("Wikipedia — Decolonisation of Asia", W + "Decolonisation_of_Asia"),
        asiaDecol2:  src("Wikiwand — Decolonisation of Asia", "https://wikiwand.com/en/Decolonisation_of_Asia"),
        siamWest:    src("Encyclopedia.com — Siam and the West", "https://www.encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/siam-and-west-kingdom"),
        korea:       src("Wikipedia — Korea under Japanese rule", W + "Korea_under_Japanese_rule"),
        japanEmpire: src("Wikipedia — Japanese colonial empire", W + "Japanese_colonial_empire"),
        japanList:   src("Wikipedia — Territories acquired by the Empire of Japan", W + "List_of_territories_acquired_by_the_Empire_of_Japan"),
        wsJapan:     src("World Statesmen — Japan", "https://worldstatesmen.org/Japan.htm"),
        empirePortal:src("Wikipedia — Portal: British Empire", W + "Portal:British_Empire"),
        iwm:         src("Imperial War Museums — Britain's war in the Far East", "https://www.iwm.org.uk/history/second-world-war/war-against-japan/britains-war-in-the-far-east"),
        fodors:      src("Fodor's — Asia's citadels", "https://www.fodors.com/news/photos/pirates-murderers-ghosts-asias-10-most-incredible-citadels-house-strange-pasts"),
        scmpMacau:   src("SCMP — Asia's overlooked Unesco wonders", "https://www.scmp.com/postmag/travel/article/3341012/5-asias-overlooked-unesco-wonders-macau-bali-south-korea-india-and-japan"),
        nepal1923:   src("Wikipedia — Nepal–Britain Treaty of 1923", W + "Nepal%E2%80%93Britain_Treaty_of_1923"),
        sugauli:     src("GKToday — Treaty of Sugauli", "https://www.gktoday.in/treaty-of-sugauli-and-british-nepal-relations/"),
        punakha:     src("Wikipedia — Treaty of Punakha", W + "Treaty_of_Punakha"),
        punakhaCambridge: src("Cambridge (Itinerario) — Bhutan, Britain, and the 1910 Treaty", "https://www.cambridge.org/core/journals/itinerario/article/friendship-and-international-relations-in-the-himalayas-bhutan-britain-and-the-1910-treaty-of-punakha/84B58A6909F14A5B6D609B825777A0D1"),
        bhutanGK:    src("GKToday — Anglo-Bhutanese Relations", "https://www.gktoday.in/anglo-bhutanese-relations-under-british-rule/"),
        protectorates: src("Wikipedia — British protectorate", W + "British_protectorate"),
        galle:       src("UBC — Portuguese and Dutch Interventions at Galle Fort", "https://blogs.ubc.ca/buildingempire/2021/02/page/5/"),
        ausTimeline: src("Wikipedia — Timeline of Australian history", W + "Timeline_of_Australian_history"),
        ausSites:    src("National Geographic — Australian Convict Sites", "https://www.nationalgeographic.com/travel/article/australian-convict-sites-unesco-world-heritage"),
        ausHistory:  src("Tourism Australia — History of Australia", "https://www.australia.com/en/facts-and-planning/history-of-australia.html"),
        teAra:       src("Te Ara — History of New Zealand", "https://www.teara.govt.nz/en/history/print"),
        nzHistory:   src("Wikipedia — History of New Zealand", W + "History_of_New_Zealand"),
        fiji:        src("LACMA — Fiji timeline", "https://www.lacma.org/node/39207"),
        centralAsia: src("Wikipedia — Russian conquest of Central Asia", W + "Russian_conquest_of_Central_Asia"),
        sovietReps:  src("24/7 Wall St. — The former Soviet republics", "https://247wallst.com/special-report/2022/05/09/all-of-the-former-soviet-republics-and-what-theyre-called-today/2"),
        uzbekSSR:    src("Wikipedia — Uzbek Soviet Socialist Republic", W + "Uzbek_Soviet_Socialist_Republic"),
        caucasus:    src("Wikipedia — Russian conquest of the Caucasus", W + "Russian_conquest_of_the_Caucasus"),
        azSSR:       src("Wikipedia — Azerbaijan Soviet Socialist Republic", W + "Azerbaijan_Soviet_Socialist_Republic"),
        geSSR:       src("Wikipedia — Georgian Soviet Socialist Republic", W + "Georgian_Soviet_Socialist_Republic"),
        amSSR:       src("Wikipedia — Armenian Soviet Socialist Republic", W + "Armenian_Soviet_Socialist_Republic"),
        gulfResidency: src("Wikipedia — Persian Gulf Residency", W + "Persian_Gulf_Residency"),
        jalali:      src("Wikipedia — Al Jalali Fort", W + "Al_Jalali_Fort"),
        archnet:     src("Archnet — Fort al-Jalali", "https://next.archnet.org/sites/22191"),
        bahrainFort: src("EGIC — Fortresses in the Gulf", "https://egic.info/analyse/fortresses-in-the-gulf/"),
        portForts:   src("Colonial Voyage — Portuguese forts in Arabia and the Gulf", "https://www.colonialvoyage.com/arabia-persian-gulf-list-portuguese-colonial-forts-possessions/"),
        darin:       src("Wikipedia — Treaty of Darin", W + "Treaty_of_Darin"),
        jeddah:      src("Wikipedia — Treaty of Jeddah (1927)", W + "Treaty_of_Jeddah_(1927)"),
        jeddahText:  src("UK Treaty Series — نص معاهدة جدة 1927 (PDF)", "https://treaties.fcdo.gov.uk/data/Library2/pdf/1927-TS0025.pdf"),
        wsSaudi:     src("World Statesmen — Saudi Arabia", "https://www.worldstatesmen.org/Saudi_Arabia.htm"),
        snlSaudi:    src("Store norske leksikon — Saudi-Arabias historie", "https://snl.no/Saudi-Arabia/historie"),
        partition:   src("Wikipedia — Partition of the Ottoman Empire", W + "Partition_of_the_Ottoman_Empire"),
        mandateSyria:src("Wikipedia — Mandate for Syria and the Lebanon", W + "Mandate_for_Syria_and_the_Lebanon"),
        iranDurham:  src("Durham University — Unequal Treaties and Sovereignty in Iran (PDF)", "https://www.durham.ac.uk/media/durham-university/departments-/school-of-government-amp-int-affairs/DMEP106---Unequal-Treaties-and-the-Question-of-Sovereignty.pdf"),
        wsIran:      src("World Statesmen — Iran", "https://worldstatesmen.org/Iran.htm"),
        iranPBS:     src("PBS — History of Iran", "https://www.pbs.org/newshour/classroom/classroom-voices/educator-voices/2026/04/backgrounder-history-of-iran-late-19th-century-to-present"),
        iranRFERL:   src("RFE/RL — الغزو البريطاني السوفيتي 1941", "https://www.rferl.org/amp/1058759.html"),
        iranica:     src("Encyclopaedia Iranica — Great Britain", "https://www.iranicaonline.org/articles/great-britain/great-britain-i/"),
        aden:        src("Wikipedia — Aden Protectorate", W + "Aden_Protectorate")
    };
    const SOVIET = "العهد السوفيتي: يعده كثير من المؤرخين امتدادًا للسيطرة الروسية، ويرى آخرون أنه نظام اتحادي مختلف عن الاستعمار التقليدي.";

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

        {
            name: "Vietnam", ar: "فيتنام", iso: "vn", continent: "Asia & Oceania",
            colonizers: [
                { power: "france", period: "1859 – 1954", type: "مستعمرة ومحميات", note: "الجنوب (كوشينشينا) مستعمرة، والوسط (أنام) والشمال (تونكين) محميتان بعد الحرب الصينية الفرنسية 1884 – 1885" },
                { power: "japan", period: "1940 – 1945", type: "احتلال", note: "أبقى الإدارة الفرنسية حتى انقلاب 9 مارس 1945" }
            ],
            period: "1859 – 1954", control: "مستعمرة ومحميات",
            independence: "2 سبتمبر 1945 (إعلان)، و21 يوليو 1954 (اتفاقيات جنيف)",
            summary: "استولت فرنسا على سايغون في 17 فبراير 1859، وانتزعت أقاليم في الجنوب بمعاهدة 5 يونيو 1862. ثم سيطرت على الوسط والشمال بعد حربها مع الصين، وضمّت الجميع إلى الاتحاد الهندي الصيني في 17 أكتوبر 1887. دخلت القوات اليابانية عام 1940. وأُعلن الاستقلال في هانوي في 2 سبتمبر 1945، لكن فرنسا عادت بالقوة، فاندلعت حرب انتهت باتفاقيات جنيف وتقسيم البلاد حتى توحيدها عام 1976.",
            legacy: ["عمارة فرنسية في هانوي ومدينة هو تشي منه.", "أثر في المطبخ، كالقهوة وخبز الباغيت.", "الكتابة الفيتنامية بالحرف اللاتيني، وقد عممتها الإدارة الاستعمارية."],
            places: [
                { name: "Hoa Lo Prison", city: "هانوي", note: "سجن من العهد الفرنسي للمعارضين، وهو اليوم متحف" },
                { name: "Hanoi Opera House", city: "هانوي", note: "من أبرز مباني الحقبة الفرنسية" },
                { name: "Saigon Central Post Office", city: "هو تشي منه", note: "مبنى البريد من الحقبة الفرنسية" }
            ],
            disputes: ["تاريخ الاستقلال: تعتمد فيتنام 2 سبتمبر 1945، وتعد مصادر أخرى 1954 نهاية الحكم الفرنسي. ويُذكر أيضًا 2 يوليو 1976 تاريخًا للتوحيد لا للاستقلال."],
            sources: [SRC.indochina, SRC.timeline, SRC.seaArch]
        },
        {
            name: "Philippines", ar: "الفلبين", iso: "ph", continent: "Asia & Oceania",
            colonizers: [
                { power: "spain", period: "1565 – 1898", type: "مستعمرة", note: "مانيلا عاصمة جزر الهند الشرقية الإسبانية منذ 1571" },
                { power: "usa", period: "1898 – 1946", type: "مستعمرة ثم حكم ذاتي", note: "كومنولث الفلبين منذ 1935 تمهيدًا للاستقلال" },
                { power: "japan", period: "1942 – 1945", type: "احتلال", note: "خلال الحرب العالمية الثانية" }
            ],
            period: "1565 – 1946", control: "مستعمرة، واحتلال", independence: "4 يوليو 1946",
            summary: "وصل ماجلان إلى الجزر في 16 مارس 1521 وقُتل في معركة ماكتان. وأسس ليغاسبي أول مستوطنة إسبانية دائمة في سيبو عام 1565، ثم استولى الإسبان على مانيلا عام 1571. انتهى حكمهم عام 1898 بهزيمتهم أمام الولايات المتحدة، فانتقلت البلاد إلى الحكم الأمريكي. احتلتها اليابان عام 1942، ثم استعادتها القوات الأمريكية عام 1945، ونالت استقلالها في 4 يوليو 1946.",
            legacy: ["الكاثوليكية ديانة الأغلبية منذ العهد الإسباني.", "الإنجليزية لغة رسمية وتعليمية من العهد الأمريكي.", "أسماء عائلات ومدن إسبانية كثيرة.", "ذاكرة مقاومة مسلمي الجنوب للحكمين الإسباني والأمريكي."],
            places: [
                { name: "Intramuros", city: "مانيلا", note: "المدينة الإسبانية المسوّرة" },
                { name: "Fort Santiago", city: "مانيلا", note: "الحصن الإسباني داخل إنتراموروس" }
            ],
            sources: [SRC.philippines, SRC.timeline, SRC.fortsBlog]
        },
        {
            name: "Malaysia", ar: "ماليزيا", iso: "my", continent: "Asia & Oceania",
            colonizers: [
                { power: "portugal", period: "1511 – 1641", type: "مستعمرة", note: "ملقا" },
                { power: "netherlands", period: "1641 – 1825", type: "مستعمرة", note: "ملقا، مع سيطرة بريطانية عليها منذ 1795" },
                { power: "britain", period: "1786 – 1957", type: "مستعمرة ومحميات", note: "بدءًا ببينانغ، ثم مستعمرات المضيق والولايات الملاوية. وبقيت صباح وساراواك حتى 1963" },
                { power: "japan", period: "1941 – 1945", type: "احتلال", note: "بدأ الغزو في 8 ديسمبر 1941" }
            ],
            period: "1511 – 1957", control: "مستعمرة ومحميات", independence: "31 أغسطس 1957",
            summary: "استولى البرتغاليون بقيادة ألبوكيرك على سلطنة ملقا عام 1511، ثم انتزعها الهولنديون عام 1641. دخلت بريطانيا باستئجار بينانغ عام 1786، وقسمت معاهدة 1824 الأرخبيل بينها وبين هولندا. وتوسع نفوذها في الولايات الملاوية بمعاهدة بانكور عام 1874. احتلت اليابان البلاد في الحرب العالمية الثانية، ثم استقلت الملايو في 31 أغسطس 1957، وقام اتحاد ماليزيا في 16 سبتمبر 1963.",
            legacy: ["ملقا وجورج تاون موقع تراث عالمي مشترك منذ 2008.", "الإنجليزية واسعة الاستعمال، والنظام القانوني متأثر بالبريطاني.", "تنوع سكاني تعزز بهجرة العمال الصينيين والهنود في العهد البريطاني."],
            places: [
                { name: "A Famosa", city: "ملقا", note: "بوابة باقية من الحصن البرتغالي" },
                { name: "Stadthuys", city: "ملقا", note: "دار البلدية الهولندية، وفيها متحف" },
                { name: "Fort Cornwallis", city: "جورج تاون، بينانغ", note: "حصن شركة الهند الشرقية البريطانية" }
            ],
            disputes: ["نهاية الحكم الهولندي لملقا: سيطر البريطانيون عليها عام 1795، ولم تُنقل نهائيًا إلا بعد معاهدة 1824."],
            sources: [SRC.malaysia, SRC.ukList, SRC.whMelaka, SRC.asiaDecol]
        },
        {
            name: "Laos", ar: "لاوس", iso: "la", continent: "Asia & Oceania",
            colonizers: [
                { power: "france", period: "1893 – 1953", type: "محمية", note: "ضُمّت إلى الاتحاد الهندي الصيني في 19 أبريل 1899" },
                { power: "japan", period: "1945", type: "احتلال", note: "بعد انقلاب 9 مارس 1945 على الإدارة الفرنسية في الهند الصينية" }
            ],
            period: "1893 – 1953", control: "محمية", independence: "22 أكتوبر 1953",
            summary: "انتزعت فرنسا الضفة اليسرى لنهر الميكونغ من سيام بعد أزمة 1893، وأقرّت سيام بذلك في اتفاق 3 أكتوبر من العام نفسه. وانضمت لاوس إلى الاتحاد الهندي الصيني عام 1899. أبقى الفرنسيون ملك لوانغ برابانغ تحت حمايتهم، وظل حضورهم أقل كثافة منه في فيتنام. أطاحت اليابان بالإدارة الفرنسية في مارس 1945، ثم عادت فرنسا بعد الحرب، ونالت لاوس استقلالها في 22 أكتوبر 1953.",
            legacy: ["الحدود الحالية على طول الميكونغ من نتائج تسويات تلك الفترة.", "مبانٍ فرنسية في لوانغ برابانغ وفيينتيان.", "بقاء الفرنسية في بعض اللافتات والمعاملات الرسمية."],
            places: [
                { name: "Royal Palace Museum", city: "لوانغ برابانغ", note: "قصر بناه الفرنسيون للملك سيسافانغ فونغ، ويؤرَّخ له بعام 1914" },
                { name: "Luang Prabang Old Town", city: "لوانغ برابانغ", note: "بيوت من الحقبة الفرنسية بين المعابد" }
            ],
            sources: [SRC.indochina, SRC.timeline, SRC.siamWest]
        },
        {
            name: "Cambodia", ar: "كمبوديا", iso: "kh", continent: "Asia & Oceania",
            colonizers: [
                { power: "france", period: "1863 – 1953", type: "محمية", note: "أقرّت سيام بالحماية الفرنسية عام 1867" },
                { power: "japan", period: "1941 – 1945", type: "احتلال", note: "مع بقاء الإدارة الفرنسية حتى مارس 1945" }
            ],
            period: "1863 – 1953", control: "محمية", independence: "9 نوفمبر 1953",
            summary: "طلبت كمبوديا الحماية الفرنسية عام 1863 وسط تنازع سيام وفيتنام عليها. وأقرّت سيام بالحماية عام 1867، ثم صارت كمبوديا جزءًا من الاتحاد الهندي الصيني عام 1887. وعام 1907 تنازلت سيام عن باتامبانغ وسيام ريب، حيث معابد أنغكور، فضُمّت إلى كمبوديا. احتلت القوات اليابانية البلاد أثناء الحرب العالمية الثانية، ثم نالت استقلالها عن فرنسا في 9 نوفمبر 1953.",
            legacy: ["9 نوفمبر عيد الاستقلال الوطني.", "تخطيط فرنسي لوسط بنوم بنه وباتامبانغ.", "دور الباحثين الفرنسيين في ترميم أنغكور ودراستها."],
            places: [
                { name: "Independence Monument", city: "بنوم بنه", note: "نصب الاستقلال عن فرنسا" },
                { name: "Phnom Penh Post Office", city: "بنوم بنه", note: "في ساحة من الحي الفرنسي القديم" },
                { name: "Battambang Old Town", city: "باتامبانغ", note: "شوارع من الحقبة الفرنسية" }
            ],
            sources: [SRC.indochina, SRC.timeline, SRC.siamWest]
        },
        {
            name: "Brunei", ar: "بروناي", iso: "bn", continent: "Asia & Oceania",
            colonizers: [{ power: "britain", period: "1888 – 1984", type: "محمية", note: "بقي السلطان حاكمًا، وتولت بريطانيا الشؤون الخارجية والدفاع" }],
            period: "1888 – 1984", control: "محمية", independence: "1 يناير 1984",
            summary: "كانت سلطنة بروناي قوة بحرية إقليمية. هاجمها الإسبان عام 1578 وانسحبوا في العام التالي. وتقلصت أراضيها في القرن التاسع عشر مع توسع حكم عائلة بروك في ساراواك منذ 1841، وشركة شمال بورنيو البريطانية منذ 1881. أصبحت محمية بريطانية عام 1888، ولم تنضم إلى ماليزيا عند قيامها عام 1963، ثم استعادت استقلالها الكامل في 1 يناير 1984.",
            legacy: ["استمرار السلطنة والأسرة الحاكمة طوال الحماية.", "الحدود الحالية المقسمة إلى جزأين يفصل بينهما إقليم ساراواك.", "حضور الإنجليزية في التعليم والقضاء."],
            places: [{ name: "Bubungan Dua Belas", city: "بندر سري بكاوان", note: "المقر السابق للمقيم البريطاني" }],
            disputes: ["يُحتفل باليوم الوطني في 23 فبراير، مع أن الاستقلال كان في 1 يناير 1984."],
            sources: [SRC.imperialism, SRC.malaysia, SRC.ukList, SRC.holidays]
        },
        {
            name: "Singapore", ar: "سنغافورة", iso: "sg", continent: "Asia & Oceania",
            colonizers: [
                { power: "britain", period: "1819 – 1963", type: "مستعمرة", note: "ضمن مستعمرات المضيق مدة طويلة، ثم حكم ذاتي منذ 1959" },
                { power: "japan", period: "1942 – 1945", type: "احتلال", note: "سقطت في فبراير 1942" }
            ],
            period: "1819 – 1963", control: "مستعمرة", independence: "9 أغسطس 1965 (الانفصال عن ماليزيا)",
            summary: "حصل ستامفورد رافلز على موطئ قدم في الجزيرة من سلطان جوهور عام 1819، فأقام فيها محطة تجارية لشركة الهند الشرقية. ثم أصبحت مع بينانغ وملقا من مستعمرات المضيق، وانتقلت إدارتها إلى وزارة المستعمرات عام 1867. سقطت في يد اليابان في فبراير 1942 وعادت إلى بريطانيا بعد الحرب. نالت الحكم الذاتي عام 1959، وانضمت إلى ماليزيا في 16 سبتمبر 1963، ثم انفصلت عنها في 9 أغسطس 1965.",
            legacy: ["الإنجليزية لغة الإدارة والتعليم.", "الميناء الذي أسسته بريطانيا أساس اقتصاد المدينة.", "مبانٍ بريطانية محفوظة في الحي المدني.", "ما زال تقييم دور رافلز موضع نقاش عام."],
            places: [
                { name: "Fort Canning Park", city: "سنغافورة", note: "موقع عسكري بريطاني، وفيه غرف القيادة تحت الأرض" },
                { name: "Raffles' Landing Site", city: "سنغافورة", note: "الموقع المنسوب إلى نزول رافلز" },
                { name: "National Museum of Singapore", city: "سنغافورة", note: "يعرض الحقبتين البريطانية واليابانية" }
            ],
            sources: [SRC.malaysia, SRC.ukList, SRC.timeline]
        },
        {
            name: "South Korea", ar: "كوريا الجنوبية", iso: "kr", continent: "Asia & Oceania",
            colonizers: [{ power: "japan", period: "1905 – 1945", type: "محمية ثم ضم", note: "محمية منذ 17 نوفمبر 1905، ثم ضم سرى في 29 أغسطس 1910" }],
            pressures: [{ power: "usa", period: "1945 – 1948", type: "إدارة عسكرية", note: "جنوب خط العرض 38 بعد هزيمة اليابان، حتى قيام جمهورية كوريا" }],
            period: "1905 – 1945", control: "محمية ثم ضم", independence: "15 أغسطس 1945",
            summary: "فرضت اليابان الحماية على كوريا عام 1905، ثم ضمّتها بمعاهدة وُقعت في 22 أغسطس 1910. وفي 1 مارس 1919 خرجت حركة استقلال واسعة قُمعت بعنف. وجُنّد ملايين الكوريين للعمل في سنوات الحرب، ومنهم مئات الآلاف نُقلوا إلى اليابان. انتهى الحكم الياباني باستسلام طوكيو في 15 أغسطس 1945، وقُسمت شبه الجزيرة عند خط العرض 38، ثم قامت جمهورية كوريا في الجنوب عام 1948.",
            legacy: ["15 أغسطس عيد التحرير.", "قضيتا العمل القسري و«نساء المتعة» ما زالتا تؤثران في العلاقات مع اليابان.", "انقسام شبه الجزيرة منذ نهاية الحرب.", "ترميم القصور الملكية التي هُدم جزء كبير منها في العهد الياباني."],
            places: [
                { name: "Seodaemun Prison History Hall", city: "سيول", note: "سجن من العهد الياباني، وهو اليوم متحف" },
                { name: "Gyeongbokgung Palace", city: "سيول", note: "هُدمت أجزاء منه لبناء مقر الحكومة العامة اليابانية، ثم رُممت" },
                { name: "Independence Hall of Korea", city: "تشونان", note: "متحف حركة الاستقلال" }
            ],
            disputes: ["قانونية الضم: أعلنت معاهدة 1965 بين البلدين أن معاهدتي 1905 و1910 «لاغيتان بالفعل»، ويختلف الطرفان في تفسير ذلك: هل كانتا باطلتين منذ البداية أم لا.", "أعداد المجندين والضحايا تتفاوت بين المصادر الكورية واليابانية."],
            sources: [SRC.korea, SRC.timeline, SRC.imperialism]
        },
        {
            name: "Japan", ar: "اليابان", iso: "jp", continent: "Asia & Oceania",
            never: "بقيت اليابان دولة مستقلة. حصرت التجارة الأوروبية في محطة هولندية بناغازاكي منذ 1641، ثم قبلت معاهدات غير متكافئة منذ 1854، فردّت بتحديث سريع بعد إصلاح ميجي عام 1868، وتحولت هي نفسها إلى قوة استعمارية.",
            pressures: [
                { power: "usa", period: "1854 – 1899", type: "معاهدات غير متكافئة", note: "بدأت باتفاقية كاناغاوا في 31 مارس 1854، ثم معاهدات مماثلة مع بريطانيا وهولندا وروسيا وفرنسا" },
                { power: "usa", period: "1945 – 1952", type: "احتلال", note: "احتلال الحلفاء بقيادة أمريكية، من 2 سبتمبر 1945 إلى 28 أبريل 1952" }
            ],
            period: "1895 – 1945 (بوصفها قوة استعمارية)", control: "دولة مستعمِرة", independence: "لا ينطبق",
            summary: "وصل الأسطول الأمريكي بقيادة بيري في 8 يوليو 1853 وفرض فتح الموانئ. وبعد التحديث انتصرت اليابان على الصين فأخذت تايوان عام 1895، ثم على روسيا فأخذت جنوب سخالين عام 1905، وضمّت كوريا عام 1910. وتوسعت في منشوريا والصين منذ 1931، ثم في جنوب شرق آسيا منذ نهاية 1941. خسرت كل ذلك بهزيمتها عام 1945، وخضعت لاحتلال الحلفاء حتى 1952.",
            legacy: ["دستور 1947 الذي صدر في عهد الاحتلال وما زال ساريًا.", "خلافات الذاكرة مع كوريا الجنوبية والصين.", "نزاعات على جزر مع روسيا والصين وكوريا الجنوبية."],
            places: [
                { name: "Dejima", city: "ناغازاكي", note: "المحطة الهولندية، وكانت نافذة اليابان الوحيدة على أوروبا زمنًا طويلًا" },
                { name: "Yokohama Archives of History", city: "يوكوهاما", note: "عن فتح الموانئ واتفاقية كاناغاوا" }
            ],
            coloniesNote: "التواريخ هي فترة السيطرة اليابانية. ويُضاف إليها احتلال معظم جنوب شرق آسيا بين 1941 و1945، وتفصيله في بطاقات تلك الدول.",
            colonies: [{ region: "المستعمرات والأقاليم", items: [
                { ar: "تايوان", end: "1895 – 1945", note: "تنازلت عنها الصين" },
                { ar: "جنوب سخالين", end: "1905 – 1945", note: "كارافوتو" },
                { ar: "كوانتونغ", end: "1905 – 1945", note: "إقليم مستأجر في الصين" },
                { ar: "كوريا", end: "1910 – 1945", note: "محمية منذ 1905", name: "South Korea" },
                { ar: "تشينغداو", end: "1914 – 1922", note: "كانت بيد ألمانيا" },
                { ar: "جزر المحيط الهادئ", end: "1919 – 1945", note: "انتداب، وبدأ الاحتلال عام 1914" },
                { ar: "منشوريا", end: "1931 – 1945", note: "دولة مانشوكو التابعة" }
            ] }],
            disputes: ["نهاية التوسع: تعدّ معظم المصادر 1945 نهاية الإمبراطورية، ويؤرَّخ لها قانونيًا بسريان معاهدة السلام في 28 أبريل 1952."],
            sources: [SRC.imperialism, SRC.japanEmpire, SRC.japanList, SRC.wsJapan]
        },
        {
            name: "China", ar: "الصين", iso: "cn", continent: "Asia & Oceania",
            never: "لم تُستعمر الصين بوصفها دولة، وبقيت لها حكومتها. لكنها فقدت أراضي وموانئ ومنحت امتيازات واسعة لقوى أجنبية، ولذلك توصف تلك المرحلة كثيرًا بأنها «شبه استعمارية».",
            pressures: [
                { power: "britain", period: "1842 – 1997", type: "مستعمرة وامتيازات", note: "هونغ كونغ، وموانئ المعاهدات بعد حرب الأفيون الأولى" },
                { power: "portugal", period: "1557 – 1999", type: "إقليم خاضع لإدارة أجنبية", note: "ماكاو" },
                { power: "germany", period: "حتى 1914", type: "إقليم مستأجر", note: "تشينغداو، ثم أخذتها اليابان وأعيدت إلى الصين عام 1922" },
                { power: "russia", period: "1900", type: "احتلال منشوريا", note: "أثناء انتفاضة الملاكمين" },
                { power: "japan", period: "1931 – 1945", type: "احتلال", note: "منشوريا ثم أجزاء واسعة من شرق الصين" }
            ],
            period: "1842 – 1945 (الامتيازات والاحتلالات)", control: "لم تخضع لاستعمار رسمي", independence: "لا ينطبق",
            summary: "انتهت حرب الأفيون الأولى بمعاهدة نانجينغ عام 1842، فتنازلت الصين عن هونغ كونغ وفتحت موانئها للتجارة الأجنبية. وبعد حرب ثانية بين 1856 و1860 توسعت الامتيازات، ثم تسابقت القوى على مناطق النفوذ أواخر القرن. وخسرت تايوان لصالح اليابان عام 1895. واجتاح تحالف أجنبي بكين أثناء انتفاضة الملاكمين عام 1900. ثم احتلت اليابان منشوريا عام 1931 وتوسعت حتى هزيمتها عام 1945.",
            legacy: ["مفهوم «قرن الإذلال» في الخطاب الوطني الصيني.", "الوضع الخاص لهونغ كونغ وماكاو بعد عودتهما.", "أحياء أوروبية في شنغهاي وتشينغداو وتيانجين."],
            places: [
                { name: "The Bund", city: "شنغهاي", note: "واجهة مباني البنوك والشركات الأجنبية" },
                { name: "Old Summer Palace (Yuanmingyuan)", city: "بكين", note: "أطلال القصر الذي أحرقته القوات البريطانية والفرنسية في حرب الأفيون الثانية" },
                { name: "Badaguan & German Old Town", city: "تشينغداو", note: "أحياء من عهد الامتياز الألماني وما بعده" }
            ],
            disputes: ["وصف «شبه الاستعمار» شائع في الأدبيات الصينية، ويرى باحثون آخرون أنه لا يصف استمرار سيادة الدولة وصفًا دقيقًا."],
            sources: [SRC.imperialism, SRC.japanList]
        },
        {
            name: "Hong Kong", ar: "هونغ كونغ", iso: "hk", continent: "Asia & Oceania",
            colonizers: [
                { power: "britain", period: "1842 – 1997", type: "مستعمرة", note: "وأضيفت أراضٍ مستأجرة باتفاقية عام 1898" },
                { power: "japan", period: "1941 – 1945", type: "احتلال", note: "بدأ الهجوم في ديسمبر 1941" }
            ],
            period: "1842 – 1997", control: "مستعمرة", independence: "لا ينطبق، عادت إلى الصين في 1 يوليو 1997",
            summary: "تنازلت الصين عن جزيرة هونغ كونغ لبريطانيا في معاهدة نانجينغ عام 1842 بعد حرب الأفيون الأولى. وتوسعت المستعمرة لاحقًا، وكان أكبر توسعاتها استئجار أراضٍ إضافية باتفاقية 1898. احتلتها اليابان أثناء الحرب العالمية الثانية، ثم أصبحت بعدها مركزًا ماليًا وصناعيًا. واتفقت بريطانيا والصين في الإعلان المشترك عام 1984 على إعادتها، فانتقلت السيادة إلى الصين في 1 يوليو 1997 منطقة إدارية خاصة.",
            legacy: ["نظام قانوني على الطراز الإنجليزي.", "الإنجليزية لغة رسمية إلى جانب الصينية.", "صيغة «بلد واحد ونظامان»، وما زال تطبيقها موضع خلاف سياسي."],
            places: [
                { name: "Tai Kwun", city: "سنترال", note: "مجمع الشرطة والسجن الاستعماري، وهو اليوم مركز ثقافي" },
                { name: "Hong Kong Museum of Coastal Defence", city: "شاو كي وان", note: "في حصن بريطاني قديم" },
                { name: "Hong Kong Museum of History", city: "كولون", note: "يعرض تاريخ المدينة ومنه الحقبة البريطانية" }
            ],
            sources: [SRC.imperialism, SRC.ukList, SRC.empirePortal, SRC.iwm]
        },
        {
            name: "Macau", ar: "ماكاو", iso: "mo", continent: "Asia & Oceania",
            colonizers: [{ power: "portugal", period: "1557 – 1999", type: "إقليم مستأجر ثم إدارة استعمارية", note: "أول مستوطنة أوروبية في الصين" }],
            period: "1557 – 1999", control: "إدارة برتغالية", independence: "لا ينطبق، عادت إلى الصين عام 1999",
            summary: "استقر البرتغاليون في ماكاو منذ 1557 مقابل إيجار يدفعونه للصين، فأصبحت محطتهم الرئيسة للتجارة مع الصين واليابان ومركزًا للبعثات الكاثوليكية. وبُني حصن المونتي بين 1617 و1626 لحمايتها. تراجعت أهميتها التجارية بعد قيام هونغ كونغ البريطانية القريبة منها. ثم انتقلت إلى السيادة الصينية عام 1999، بعد هونغ كونغ بعامين، وهي اليوم منطقة إدارية خاصة.",
            legacy: ["البرتغالية لغة رسمية إلى جانب الصينية.", "مركز تاريخي مدرج في التراث العالمي.", "مطبخ ماكاوي يمزج البرتغالي بالصيني."],
            places: [
                { name: "Ruins of St. Paul's", city: "ماكاو", note: "واجهة كنيسة من القرن السابع عشر" },
                { name: "Monte Fort & Macau Museum", city: "ماكاو", note: "حصن برتغالي فيه متحف تاريخ المدينة" },
                { name: "Senado Square", city: "ماكاو", note: "ساحة ذات طابع برتغالي" }
            ],
            disputes: ["طبيعة الوضع القانوني: بدأ الوجود البرتغالي بإيجار تحت السيادة الصينية، وتختلف المصادر في تحديد متى صار استعمارًا كاملًا."],
            sources: [SRC.imperialism, SRC.fodors, SRC.scmpMacau, SRC.fortsBlog]
        },
        {
            name: "Nepal", ar: "نيبال", iso: "np", continent: "Asia & Oceania",
            never: "بقيت نيبال مستقلة بعد حربها مع شركة الهند الشرقية، إذ تنازلت عن أراضٍ وقبلت مقيمًا بريطانيًا في كاتماندو، ولم تُضم إلى الهند البريطانية. واعترفت بريطانيا بسيادتها صراحةً في معاهدة 1923.",
            pressures: [{ power: "britain", period: "1816 – 1923", type: "تنازل عن أراضٍ ونفوذ", note: "معاهدة سوغولي بعد حرب 1814 – 1816" }],
            period: "لا ينطبق", control: "لم تخضع لاستعمار رسمي", independence: "لا ينطبق، والتوحيد عام 1768",
            summary: "وحّد بريثفي نارايان شاه نيبال عام 1768. وأدى توسعها إلى حرب مع شركة الهند الشرقية بين 1814 و1816، انتهت بمعاهدة سوغولي التي وُقعت في 2 ديسمبر 1815 وصُدّقت في 4 مارس 1816. خسرت نيبال أراضي واسعة لكنها احتفظت بحكمها. واستعانت بريطانيا بعدها بجنود الغوركا في جيشها. وفي 21 ديسمبر 1923 وُقعت معاهدة صداقة أكدت استقلال نيبال.",
            legacy: ["جنود الغوركا ما زالوا يخدمون في الجيش البريطاني.", "حدود نيبال الحالية من نتائج معاهدة سوغولي.", "خلاف حدودي مع الهند يستند إلى تفسير المعاهدة نفسها."],
            places: [
                { name: "Gurkha Memorial Museum", city: "بوخارا", note: "تاريخ جنود الغوركا" },
                { name: "Singha Durbar", city: "كاتماندو", note: "القصر الذي وُقعت فيه معاهدة 1923، وهو اليوم مقر حكومي يُشاهد من الخارج" }
            ],
            disputes: ["تصنف بعض المصادر نيبال بين 1816 و1923 ضمن المحميات البريطانية، وترى مصادر أخرى أنها لم تكن محمية رسمية رغم النفوذ البريطاني على سياستها الخارجية."],
            sources: [SRC.nepal1923, SRC.sugauli, SRC.imperialism, SRC.timeline]
        },
        {
            name: "Bhutan", ar: "بوتان", iso: "bt", continent: "Asia & Oceania",
            never: "لم تُحكم بوتان حكمًا استعماريًا. تعهدت بريطانيا في معاهدة بوناخا بعدم التدخل في شؤونها الداخلية، مقابل أن تسترشد بوتان بها في علاقاتها الخارجية.",
            pressures: [{ power: "britain", period: "1865 – 1947", type: "تنازل عن أراضٍ وإشراف خارجي", note: "معاهدة سينتشولا 1865، ثم معاهدة بوناخا 1910" }],
            period: "لا ينطبق", control: "لم تخضع لاستعمار رسمي", independence: "لا ينطبق، والتوحيد في 17 ديسمبر 1907",
            summary: "خاضت بوتان حرب الدوار ضد الهند البريطانية بين 1864 و1865، وانتهت بمعاهدة سينتشولا في 11 نوفمبر 1865 التي تنازلت فيها عن أراضٍ في السهول الجنوبية. وقامت الملكية الحالية عام 1907 بقيادة أوغين وانغتشوك. وفي 8 يناير 1910 عدّلت معاهدة بوناخا الاتفاق السابق، فتولت بريطانيا توجيه العلاقات الخارجية دون الشؤون الداخلية. وانتهى العمل بها عام 1947 مع استقلال الهند.",
            legacy: ["17 ديسمبر هو اليوم الوطني.", "الحدود الجنوبية الحالية من نتائج معاهدة 1865.", "علاقة خاصة مع الهند ورثت جانبًا من الترتيب السابق."],
            places: [{ name: "Punakha Dzong", city: "بوناخا", note: "الحصن الذي وُقعت فيه معاهدة 1910" }],
            disputes: ["تصنف بعض المصادر بوتان محمية بريطانية بين 1910 و1947، وتكتفي أخرى بوصفها دولة مستقلة ذات علاقة تعاهدية."],
            sources: [SRC.punakha, SRC.punakhaCambridge, SRC.bhutanGK, SRC.timeline]
        },
        {
            name: "Maldives", ar: "المالديف", iso: "mv", continent: "Asia & Oceania",
            colonizers: [{ power: "britain", period: "1887 – 1965", type: "محمية", note: "بقيت السلطنة تدير الشؤون الداخلية" }],
            period: "1887 – 1965", control: "محمية", independence: "26 يوليو 1965",
            summary: "كانت المالديف سلطنة مسلمة تعتمد على التجارة البحرية في المحيط الهندي. ودخلت تحت الحماية البريطانية عام 1887، فتولت بريطانيا الدفاع والعلاقات الخارجية وبقي السلطان يدير الداخل. واتخذت بريطانيا في أقصى الجنوب، بجزيرة غان في أتول أدو، قاعدة عسكرية. ونالت المالديف استقلالها الكامل في 26 يوليو 1965.",
            legacy: ["26 يوليو عيد الاستقلال.", "منشآت القاعدة البريطانية السابقة في غان، وقد تحول جزء منها إلى منتجع.", "حضور الإنجليزية في التعليم."],
            places: [
                { name: "Gan Island", city: "أتول أدو", note: "موقع القاعدة البريطانية السابقة" },
                { name: "National Museum", city: "ماليه", note: "مقتنيات عهد السلطنة" }
            ],
            sources: [SRC.protectorates, SRC.ukList, SRC.hansard]
        },
        {
            name: "Sri Lanka", ar: "سريلانكا", iso: "lk", continent: "Asia & Oceania",
            colonizers: [
                { power: "portugal", period: "1505 – 1658", type: "مستعمرة ساحلية", note: "حصن كولومبو منذ 1517" },
                { power: "netherlands", period: "1656 – 1796", type: "مستعمرة ساحلية", note: "حكم شركة الهند الشرقية الهولندية" },
                { power: "britain", period: "1796 – 1948", type: "مستعمرة", note: "وشمل حكمها الجزيرة كلها بعد سقوط مملكة كاندي عام 1815" }
            ],
            period: "1505 – 1948", control: "مستعمرة", independence: "4 فبراير 1948",
            summary: "وصل البرتغاليون عام 1505 وسيطروا على السواحل، بينما قاومتهم مملكة كاندي في الداخل. ثم أخرجهم الهولنديون نهائيًا عام 1658 وورثوا مواقعهم. وانتقلت السواحل إلى بريطانيا عام 1796، ثم أخضعت كاندي عام 1815 فصارت الجزيرة كلها مستعمرة باسم سيلان، واشتهرت بمزارع الشاي. نالت استقلالها في 4 فبراير 1948، وغيّرت اسمها إلى سريلانكا عام 1972.",
            legacy: ["صناعة الشاي التي أنشأها البريطانيون.", "كلمات وأسماء عائلات برتغالية، ومبادئ قانونية هولندية.", "أثر سياسات تلك الحقبة في العلاقة بين السنهاليين والتاميل موضع نقاش مستمر."],
            places: [
                { name: "Galle Fort", city: "غالي", note: "حصن برتغالي الأصل وسّعه الهولنديون، ومن التراث العالمي منذ 1988" },
                { name: "Dutch Museum", city: "كولومبو", note: "عن الحقبة الهولندية" },
                { name: "Ceylon Tea Museum", city: "كاندي", note: "تاريخ مزارع الشاي" }
            ],
            sources: [SRC.imperialism, SRC.ukList, SRC.galle, SRC.hansard]
        },
        {
            name: "Australia", ar: "أستراليا", iso: "au", continent: "Asia & Oceania",
            colonizers: [{ power: "britain", period: "1788 – 1901", type: "مستعمرات استيطانية", note: "ست مستعمرات اتحدت عام 1901" }],
            period: "1788 – 1901", control: "مستعمرات استيطانية", independence: "1 يناير 1901 (الاتحاد)",
            summary: "سكن الأبوريجينيون أستراليا قبل الأوروبيين بعشرات آلاف السنين. ورآها الهولنديون عام 1606 دون أن يستوطنوها. ووصل الأسطول البريطاني الأول إلى سيدني في 26 يناير 1788 لإقامة مستعمرة للمحكومين، ونُقل إليها أكثر من 160 ألف محكوم خلال ثمانين عامًا. توسع الاستيطان على حساب السكان الأصليين، ثم اتحدت المستعمرات دومينيونًا في 1 يناير 1901، وانتهت آخر الصلاحيات البريطانية عام 1986.",
            legacy: ["ملك بريطانيا ما زال رأس الدولة.", "نقاش سنوي حول 26 يناير، الذي يسميه بعضهم «يوم الغزو».", "حقوق السكان الأصليين في الأرض والاعتراف بهم قضية قائمة."],
            places: [
                { name: "Hyde Park Barracks", city: "سيدني", note: "ثكنات المحكومين، سكنها نحو 50 ألفًا بين 1819 و1848، وهي اليوم متحف" },
                { name: "Port Arthur Historic Site", city: "تسمانيا", note: "سجن من التراث العالمي" },
                { name: "Cockatoo Island", city: "سيدني", note: "من مواقع المحكومين الأحد عشر المدرجة في التراث العالمي" }
            ],
            disputes: ["الاستقلال جاء تدريجيًا: 1901 (الاتحاد)، و1942 (اعتماد قانون وستمنستر)، و1986 (قانون أستراليا)."],
            sources: [SRC.ausTimeline, SRC.ausSites, SRC.ausHistory, SRC.ukList]
        },
        {
            name: "New Zealand", ar: "نيوزيلندا", iso: "nz", continent: "Asia & Oceania",
            colonizers: [{ power: "britain", period: "1840 – 1907", type: "مستعمرة استيطانية", note: "مستعمرة مستقلة عن نيو ساوث ويلز منذ 1841" }],
            period: "1840 – 1907", control: "مستعمرة استيطانية", independence: "26 سبتمبر 1907 (دومينيون)",
            summary: "سبق الماوري الأوروبيين إلى الجزر، وبدأت البعثات التبشيرية عام 1814. وفي 6 فبراير 1840 وقّع ممثل بريطانيا ويليام هوبسون معاهدة وايتانغي مع عدد من زعماء الماوري، فأعلنت بريطانيا سيادتها. وأدى توسع الاستيطان والنزاع على الأراضي إلى حروب مع قبائل من الماوري. صارت دومينيونًا في 26 سبتمبر 1907، واكتمل استقلالها التشريعي على مراحل حتى 1986.",
            legacy: ["معاهدة وايتانغي أساس علاقة الدولة بالماوري وتسويات الأراضي.", "لغة الماوري لغة رسمية إلى جانب الإنجليزية.", "ملك بريطانيا ما زال رأس الدولة."],
            places: [
                { name: "Waitangi Treaty Grounds", city: "خليج الجزر", note: "موقع توقيع المعاهدة، وفيه متحف" },
                { name: "Te Papa Museum", city: "ولنغتون", note: "المتحف الوطني، وفيه عرض عن المعاهدة" }
            ],
            disputes: ["نص المعاهدة: تختلف النسختان الإنجليزية والماورية في معنى التنازل عن السيادة، وهو خلاف قائم إلى اليوم.", "الاستقلال التشريعي اكتمل على مراحل: 1907 و1947 و1986."],
            sources: [SRC.teAra, SRC.nzHistory, SRC.ukList]
        },
        {
            name: "Fiji", ar: "فيجي", iso: "fj", continent: "Asia & Oceania",
            colonizers: [{ power: "britain", period: "1874 – 1970", type: "مستعمرة", note: "بوثيقة تنازل وقّعها زعماء محليون" }],
            period: "1874 – 1970", control: "مستعمرة", independence: "10 أكتوبر 1970",
            summary: "اجتذبت تجارة خشب الصندل التجار الأوروبيين إلى فيجي مطلع القرن التاسع عشر، ثم جاء المبشرون عام 1835. وحاول الزعيم ساكوباو توحيد الجزر في حكومة واحدة بين 1871 و1874، قبل أن تُوقَّع وثيقة التنازل لبريطانيا عام 1874 وتصبح ليفوكا أول عاصمة للمستعمرة. وفي 1875 قضى وباء الحصبة على نحو ثلث السكان. واستقدمت بريطانيا عمالًا هنودًا لمزارع السكر، ثم استقلت فيجي في 10 أكتوبر 1970.",
            legacy: ["جالية كبيرة من أصل هندي، وأثر ذلك في السياسة المحلية.", "الإنجليزية لغة رسمية.", "بقاء معظم الأراضي في ملكية جماعية للفيجيين الأصليين، وهي سياسة من العهد البريطاني."],
            places: [
                { name: "Levuka", city: "جزيرة أوفالاو", note: "أول عاصمة للمستعمرة" },
                { name: "Fiji Museum", city: "سوفا", note: "تاريخ الجزر وعمال السكر الهنود" }
            ],
            sources: [SRC.fiji, SRC.ukList, SRC.hansard]
        },
        {
            name: "Kazakhstan", ar: "كازاخستان", iso: "kz", continent: "Asia & Oceania",
            colonizers: [{ power: "russia", period: "1731 – 1991", type: "ضم إمبراطوري ثم حكم سوفيتي", note: "الإمبراطورية الروسية، ثم الاتحاد السوفيتي (جمهورية اتحادية منذ 1936)" }],
            period: "1731 – 1991", control: "ضم إمبراطوري، ثم جمهورية سوفيتية", independence: "16 ديسمبر 1991",
            summary: "بدأ النفوذ الروسي بقبول الجوز الأصغر، أحد اتحادات القبائل الكازاخية، التبعية للقيصر في 10 أكتوبر 1731. ثم امتد جنوبًا بسلسلة حصون حتى اكتمل إخضاع الجوز الأكبر عام 1846. وقاد كنيساري تمردًا واسعًا منذ 1837 حتى مقتله عام 1847. وأقام الروس حصن فيرني، وهو ألماتي اليوم، عام 1854. وبعد العهد السوفيتي كانت كازاخستان آخر جمهورية تعلن استقلالها، في 16 ديسمبر 1991.",
            legacy: ["الروسية واسعة الاستعمال إلى جانب الكازاخية.", "أقلية روسية كبيرة في الشمال.", "ذاكرة مجاعة الثلاثينيات والتجارب النووية السوفيتية في سيميبالاتينسك."],
            places: [
                { name: "Ascension (Zenkov) Cathedral", city: "ألماتي", note: "كاتدرائية خشبية من العهد القيصري" },
                { name: "Central State Museum", city: "ألماتي", note: "يعرض تاريخ الكازاخ والعهدين الروسي والسوفيتي" }
            ],
            disputes: [SOVIET, "طبيعة ولاء 1731: يعده مؤرخون روس انضمامًا طوعيًا، ويراه مؤرخون آخرون تحالفًا مؤقتًا تحوّل إلى سيطرة."],
            sources: [SRC.centralAsia, SRC.timeline, SRC.sovietReps]
        },
        {
            name: "Uzbekistan", ar: "أوزبكستان", iso: "uz", continent: "Asia & Oceania",
            colonizers: [{ power: "russia", period: "1865 – 1991", type: "ضم ومحميات ثم حكم سوفيتي", note: "طشقند وسمرقند ضُمّتا، وبخارى وخيوة محميتان، ثم جمهورية سوفيتية منذ 1924" }],
            period: "1865 – 1991", control: "ضم ومحميات، ثم جمهورية سوفيتية", independence: "31 أغسطس 1991",
            summary: "كانت البلاد مقسمة بين إمارة بخارى وخانيتي خيوة وخوقند. اقتحم الروس طشقند في 27 يونيو 1865 وجعلوها مركز إدارتهم لتركستان عام 1867. وأخذوا سمرقند في مايو 1868، فصارت بخارى محمية بمعاهدة 5 يوليو من العام نفسه، ثم لحقتها خيوة عام 1873، وأُلغيت خوقند عام 1876. وبعد الثورة الروسية قامت جمهورية أوزبكستان السوفيتية عام 1924، وأُعلن الاستقلال في 31 أغسطس 1991.",
            legacy: ["الحدود الحالية رُسمت في العهد السوفيتي.", "زراعة القطن الواسعة وصلتها بجفاف بحر آرال.", "أحياء روسية الطراز في طشقند وسمرقند.", "الروسية حاضرة في المدن والأعمال."],
            places: [
                { name: "Museum of Applied Arts", city: "طشقند", note: "في بيت دبلوماسي روسي من العهد القيصري" },
                { name: "Ark of Bukhara", city: "بخارى", note: "قلعة أمراء بخارى، وفيها متحف" },
                { name: "Memorial to the Victims of Repression", city: "طشقند", note: "عن ضحايا العهدين القيصري والسوفيتي" }
            ],
            disputes: ["يوم الاستقلال: أُعلن في 31 أغسطس 1991، ويُحتفل به في 1 سبتمبر.", SOVIET],
            sources: [SRC.centralAsia, SRC.uzbekSSR, SRC.timeline, SRC.sovietReps]
        },
        {
            name: "Kyrgyzstan", ar: "قيرغيزستان", iso: "kg", continent: "Asia & Oceania",
            colonizers: [{ power: "russia", period: "1862 – 1991", type: "ضم إمبراطوري ثم حكم سوفيتي", note: "جمهورية اتحادية سوفيتية منذ 1936" }],
            period: "1862 – 1991", control: "ضم إمبراطوري، ثم جمهورية سوفيتية", independence: "31 أغسطس 1991",
            summary: "كانت القبائل القيرغيزية خاضعة لنفوذ خانية خوقند حين تقدم الروس من الشمال. استولوا على توكموك وبيشبيك، وهي بيشكيك اليوم، عام 1862، وانضم إليهم بعض زعماء القبائل. ثم دخل الجنوب تحت حكمهم بإلغاء خانية خوقند عام 1876. وشهد عام 1916 انتفاضة قُمعت بعنف. وفي العهد السوفيتي صارت جمهورية اتحادية عام 1936، وأعلنت استقلالها في 31 أغسطس 1991.",
            legacy: ["الروسية لغة رسمية إلى جانب القيرغيزية.", "حدود متداخلة مع أوزبكستان وطاجيكستان من العهد السوفيتي.", "ذكرى انتفاضة 1916 وضحاياها."],
            places: [
                { name: "Ata-Beyit Memorial", city: "قرب بيشكيك", note: "نصب لضحايا القمع في العهدين القيصري والسوفيتي" },
                { name: "Karakol", city: "إيسيك كول", note: "بلدة نشأت مركزًا عسكريًا روسيًا، وفيها كاتدرائية خشبية" }
            ],
            disputes: [SOVIET],
            sources: [SRC.centralAsia, SRC.timeline, SRC.sovietReps]
        },
        {
            name: "Tajikistan", ar: "طاجيكستان", iso: "tj", continent: "Asia & Oceania",
            colonizers: [{ power: "russia", period: "1866 – 1991", type: "ضم ومحمية ثم حكم سوفيتي", note: "الشمال ضُم، وبقية البلاد ضمن إمارة بخارى المحمية، ثم جمهورية اتحادية منذ 1929" }],
            period: "1866 – 1991", control: "ضم ومحمية، ثم جمهورية سوفيتية", independence: "9 سبتمبر 1991",
            summary: "استولى الروس على خوجند في الشمال عام 1866. وكانت معظم أراضي طاجيكستان الحالية تابعة لإمارة بخارى التي أصبحت محمية روسية عام 1868. ثم تقدمت القوات الروسية إلى جبال البامير في التسعينيات من القرن التاسع عشر، ونقلت قاعدتها إلى خوروغ عام 1895 في إطار التنافس مع بريطانيا. وفي 1929 انفصلت طاجيكستان عن أوزبكستان السوفيتية جمهوريةً اتحادية، واستقلت في 9 سبتمبر 1991.",
            legacy: ["ممر واخان الذي يفصلها عن باكستان من نتائج التنافس الروسي البريطاني.", "الكتابة بالحرف السيريلي منذ العهد السوفيتي.", "الروسية لغة تواصل، وروسيا وجهة رئيسة للعمالة."],
            places: [
                { name: "Khujand Fortress & Sughd Museum", city: "خوجند", note: "قلعة المدينة التي أخذها الروس عام 1866، وفيها متحف" },
                { name: "National Museum of Tajikistan", city: "دوشنبه", note: "تاريخ البلاد حتى الاستقلال" }
            ],
            disputes: [SOVIET],
            sources: [SRC.centralAsia, SRC.timeline, SRC.sovietReps]
        },
        {
            name: "Azerbaijan", ar: "أذربيجان", iso: "az", continent: "Asia & Oceania",
            colonizers: [{ power: "russia", period: "1806 – 1991", type: "ضم إمبراطوري ثم حكم سوفيتي", note: "انقطع باستقلال قصير بين 1918 و1920" }],
            period: "1806 – 1918، و1920 – 1991", control: "ضم إمبراطوري، ثم جمهورية سوفيتية", independence: "18 أكتوبر 1991",
            summary: "كانت البلاد خانيات تحت النفوذ الفارسي حين تقدمت روسيا في القوقاز. استسلمت باكو عام 1806، وأقرت فارس في معاهدة كلستان عام 1813 بسيطرة روسيا على الخانيات الشمالية. وجعل النفط باكو من أهم مدن الإمبراطورية. قامت جمهورية أذربيجان الديمقراطية عام 1918، ثم أسقطها الجيش الأحمر في 28 أبريل 1920. واستعادت البلاد استقلالها في 18 أكتوبر 1991.",
            legacy: ["انقسام الأذربيجانيين بين الجمهورية وشمال إيران.", "عمارة عهد النفط في باكو.", "ذكرى «يناير الأسود» 1990 حين دخلت القوات السوفيتية باكو.", "نزاع قره باغ الذي تفاقم أواخر العهد السوفيتي."],
            places: [
                { name: "Icherisheher", city: "باكو", note: "المدينة القديمة المسوّرة التي سلمت للروس" },
                { name: "National Museum of History", city: "باكو", note: "في قصر أحد أثرياء النفط من العهد القيصري" },
                { name: "Alley of Martyrs", city: "باكو", note: "يضم ضحايا يناير 1990" }
            ],
            disputes: ["أُعلنت استعادة الاستقلال في 30 أغسطس 1991، وأُقر القانون الدستوري في 18 أكتوبر، وهو التاريخ المعتمد في معظم المصادر.", SOVIET],
            sources: [SRC.caucasus, SRC.azSSR, SRC.timeline]
        },
        {
            name: "Georgia", ar: "جورجيا", iso: "ge", continent: "Asia & Oceania",
            colonizers: [{ power: "russia", period: "1801 – 1991", type: "ضم إمبراطوري ثم حكم سوفيتي", note: "انقطع باستقلال قصير بين 1918 و1921" }],
            period: "1801 – 1918، و1921 – 1991", control: "ضم إمبراطوري، ثم جمهورية سوفيتية", independence: "9 أبريل 1991",
            summary: "طلبت مملكة شرق جورجيا حماية روسيا من فارس بمعاهدة غيورغييفسك في يوليو 1783. لكن القيصر بول الأول ضمّ المملكة في نهاية 1800، ثم توسع الحكم الروسي في بقية الأقاليم. قامت جمهورية جورجيا الديمقراطية عام 1918، ثم اجتاحها الجيش الأحمر وأُعلنت جمهورية سوفيتية في 25 فبراير 1921. وأعلنت جورجيا استقلالها في 9 أبريل 1991، قبل انهيار الاتحاد السوفيتي.",
            legacy: ["توتر مستمر مع روسيا حول أبخازيا وأوسيتيا الجنوبية.", "شارع روستافيلي ومبانيه من العهد القيصري.", "25 فبراير يوم ذكرى الاحتلال السوفيتي."],
            places: [
                { name: "Georgian National Museum", city: "تبليسي", note: "فيه قاعة عن الاحتلال السوفيتي" },
                { name: "Rustaveli Avenue", city: "تبليسي", note: "الشارع الرئيس من العهد القيصري" },
                { name: "Joseph Stalin Museum", city: "غوري", note: "متحف في مسقط رأس ستالين" }
            ],
            disputes: ["تاريخ الضم: 18 ديسمبر 1800 في بعض المصادر، و1801 في غيرها.", SOVIET],
            sources: [SRC.caucasus, SRC.geSSR, SRC.timeline]
        },
        {
            name: "Armenia", ar: "أرمينيا", iso: "am", continent: "Asia & Oceania",
            colonizers: [{ power: "russia", period: "1828 – 1991", type: "ضم إمبراطوري ثم حكم سوفيتي", note: "انقطع باستقلال قصير بين 1918 و1920" }],
            period: "1828 – 1918، و1920 – 1991", control: "ضم إمبراطوري، ثم جمهورية سوفيتية", independence: "21 سبتمبر 1991",
            summary: "كانت أرمينيا الشرقية خانية يريفان التابعة لفارس، وكانت أرمينيا الغربية ضمن الدولة العثمانية. استولى الجنرال الروسي باسكيفيتش على يريفان عام 1827، وانتقلت المنطقة من فارس إلى روسيا عام 1828. قامت جمهورية أرمينيا الأولى عام 1918، ثم صارت جمهورية سوفيتية في 2 ديسمبر 1920. وأيد الأرمن الاستقلال في استفتاء 21 سبتمبر 1991.",
            legacy: ["جالية أرمنية واسعة في روسيا، وروابط أمنية واقتصادية معها.", "عمارة وسط يريفان من العهد السوفيتي.", "الروسية لغة ثانية شائعة."],
            places: [
                { name: "Black Fortress (Sev Berd)", city: "غيومري", note: "حصن روسي من القرن التاسع عشر" },
                { name: "History Museum of Armenia", city: "يريفان", note: "من العصور القديمة إلى الاستقلال" }
            ],
            disputes: ["الحكم العثماني لأرمينيا الغربية يقع خارج حدود الدولة الحالية، ولم يُدرج في الفترة هنا.", SOVIET],
            sources: [SRC.caucasus, SRC.amSSR, SRC.timeline]
        },
        {
            name: "Kuwait", ar: "الكويت", iso: "kw", continent: "Asia & Oceania",
            colonizers: [{ power: "britain", period: "1899 – 1961", type: "محمية", note: "باتفاقية 1899، واكتملت في 3 نوفمبر 1914" }],
            period: "1899 – 1961", control: "محمية", independence: "19 يونيو 1961",
            summary: "حكمت أسرة الصباح الكويت إمارةً تجارية بحرية. ووقّعت مع بريطانيا اتفاقية عام 1899 جعلت شؤونها الخارجية بيد بريطانيا، ثم صارت محمية معترفًا بها عام 1914 مع بداية الحرب العالمية الأولى. وبقي الحكم الداخلي للأمير. وتخلت بريطانيا عن ولايتها القضائية في 4 مايو 1961، ثم أُلغيت اتفاقية الحماية ونالت الكويت استقلالها في 19 يونيو من العام نفسه.",
            legacy: ["الحدود مع العراق والسعودية من ترتيبات الحقبة البريطانية.", "وجود بريطانيا في صناعة النفط منذ نشأتها.", "علاقات دفاعية مستمرة مع بريطانيا."],
            places: [
                { name: "Dickson House Cultural Centre", city: "مدينة الكويت", note: "بيت الوكيل السياسي البريطاني" },
                { name: "Kuwait National Museum", city: "مدينة الكويت", note: "تاريخ الإمارة وتراثها البحري" }
            ],
            disputes: ["علاقة الكويت بالدولة العثمانية قبل 1914 موضع خلاف: تعدها مصادر تبعية اسمية، وتؤكد أخرى استقلالها الفعلي."],
            sources: [SRC.gulfResidency, SRC.timeline, SRC.ukList]
        },
        {
            name: "Oman", ar: "عُمان", iso: "om", continent: "Asia & Oceania",
            colonizers: [{ power: "portugal", period: "1507 – 1650", type: "احتلال ساحلي", note: "مسقط ومدن الساحل دون الداخل" }],
            pressures: [{ power: "britain", period: "1892 – 1971", type: "حماية غير رسمية", note: "بدأت العلاقة باتفاق 1798، ثم اتفاقية 1892. وكانت السلطنة ذات سيادة اسميًا" }],
            period: "1507 – 1650", control: "احتلال ساحلي", independence: "1650 (طرد البرتغاليين)",
            summary: "هاجم ألبوكيرك مسقط عام 1507، وبقي البرتغاليون في الساحل قرابة قرن ونصف، وبنوا فيها حصني الجلالي والميراني. ثم طردتهم الدولة اليعربية بفتح مسقط عام 1650. وتوسعت عُمان بعدها قوةً بحرية امتد نفوذها إلى شرق أفريقيا، ومنه زنجبار. ومنذ القرن التاسع عشر قوي النفوذ البريطاني على السلطنة، دون أن تصبح مستعمرة رسمية.",
            legacy: ["حصون برتغالية تشكل واجهة مسقط القديمة.", "إرث عُماني في زنجبار وشرق أفريقيا.", "علاقات عسكرية وثيقة مع بريطانيا."],
            places: [
                { name: "Al Jalali Fort", city: "مسقط القديمة", note: "حصن برتغالي من ثمانينيات القرن السادس عشر" },
                { name: "Al Mirani Fort", city: "مسقط القديمة", note: "الحصن المقابل للجلالي، ويُشاهد من الخارج" },
                { name: "National Museum", city: "مسقط", note: "تاريخ عُمان البحري" }
            ],
            disputes: ["الوضع أمام بريطانيا: تصنفها مصادر محمية بين 1892 و1971، وتصفها أخرى بحماية غير رسمية لدولة ذات سيادة. وتختلف تواريخ نهايتها بين 1962 و1970 و1971.", "سقوط مسقط: يرد 1649 في بعض المصادر، و1650 في معظمها.", "دخول حصن الجلالي: تذكر مصادر أنه متحف، وأخرى أنه مغلق، فتحقق قبل الزيارة."],
            sources: [SRC.imperialism, SRC.gulfResidency, SRC.jalali, SRC.archnet, SRC.asiaDecol2]
        },
        {
            name: "Bahrain", ar: "البحرين", iso: "bh", continent: "Asia & Oceania",
            colonizers: [
                { power: "portugal", period: "1521 – 1602", type: "احتلال", note: "بصورة متقطعة، ثم أخرجهم الصفويون" },
                { power: "britain", period: "1861 – 1971", type: "محمية", note: "سبقتها المعاهدة البحرية العامة 1820، وأكملتها معاهدتا 1880 و1892" }
            ],
            period: "1521 – 1602، و1861 – 1971", control: "احتلال، ثم محمية", independence: "15 أغسطس 1971",
            summary: "دخل البرتغاليون البحرين عام 1521 طمعًا في اللؤلؤ وموقعها، وطوروا قلعتها. ثم أخرجهم الشاه عباس الصفوي عام 1602. وفي 1820 انضم حكام البحرين من آل خليفة إلى المعاهدة البحرية العامة مع بريطانيا، ثم وقّعوا معاهدة حماية عام 1861. وصارت المنامة من أهم مراكز الإدارة البريطانية في الخليج. ونالت البحرين استقلالها في 15 أغسطس 1971.",
            legacy: ["قلعة البحرين من التراث العالمي منذ 2005.", "وجود بحري بريطاني وأمريكي في الجفير وميناء سلمان.", "الإنجليزية لغة أعمال واسعة الانتشار."],
            places: [
                { name: "قلعة البحرين", city: "قرب المنامة", note: "موقع دلموني فيه حصن طوره البرتغاليون، ومتحف" },
                { name: "باب البحرين", city: "المنامة", note: "بوابة من عهد الإدارة البريطانية" }
            ],
            disputes: ["يُحتفل باليوم الوطني في 16 ديسمبر، بينما وقع الاستقلال في 15 أغسطس 1971."],
            sources: [SRC.gulfResidency, SRC.bahrainFort, SRC.portForts, SRC.timeline]
        },
        {
            name: "Qatar", ar: "قطر", iso: "qa", continent: "Asia & Oceania",
            colonizers: [{ power: "britain", period: "1916 – 1971", type: "محمية", note: "بمعاهدة 3 نوفمبر 1916" }],
            period: "1916 – 1971", control: "محمية", independence: "3 سبتمبر 1971",
            summary: "كان في الدوحة وجود عثماني منذ أواخر القرن التاسع عشر، مع بقاء الحكم المحلي لآل ثاني. وبعد انسحاب العثمانيين وقّع الشيخ عبدالله بن جاسم معاهدة مع بريطانيا في 3 نوفمبر 1916، فتولت الدفاع والعلاقات الخارجية. وبقيت الإدارة الداخلية للحاكم. وحين قررت بريطانيا الانسحاب من الخليج اختارت قطر البقاء خارج اتحاد الإمارات، وأعلنت استقلالها في 3 سبتمبر 1971.",
            legacy: ["حدود رُسمت في ترتيبات الحقبة البريطانية.", "بداية امتيازات النفط في عهد الحماية.", "اليوم الوطني في 18 ديسمبر يخلد تأسيس الدولة لا الاستقلال."],
            places: [
                { name: "National Museum of Qatar", city: "الدوحة", note: "تاريخ قطر ومنه العهدان العثماني والبريطاني" },
                { name: "Al Koot Fort", city: "الدوحة", note: "حصن من أواخر القرن التاسع عشر قرب سوق واقف" }
            ],
            sources: [SRC.gulfResidency, SRC.timeline, SRC.ukList]
        },
        {
            name: "United Arab Emirates", ar: "الإمارات", iso: "ae", continent: "Asia & Oceania",
            colonizers: [{ power: "britain", period: "1820 – 1971", type: "محميات بمعاهدات", note: "المعاهدة العامة 1820، ثم الهدنة الدائمة 1853، ثم الاتفاقية المانعة 1892" }],
            period: "1820 – 1971", control: "محميات بمعاهدات", independence: "2 ديسمبر 1971",
            summary: "بعد حملات بحرية بريطانية على ساحل رأس الخيمة وقّع الحكام المعاهدة البحرية العامة عام 1820، ثم الهدنة الدائمة عام 1853، فعُرفت المنطقة بالإمارات المتصالحة. وفي مارس 1892 منحت الاتفاقية المانعة بريطانيا السيطرة على العلاقات الخارجية. وبعد قرار بريطانيا الانسحاب من الخليج قامت دولة الإمارات في 2 ديسمبر 1971، وانضمت رأس الخيمة عام 1972.",
            legacy: ["اسم «الساحل المتصالح» في خرائط تلك الحقبة.", "الحدود بين الإمارات رُسمت بوساطة بريطانية.", "خلاف حول وصف البريطانيين سكان الساحل بالقرصنة."],
            places: [
                { name: "Etihad Museum", city: "دبي", note: "في موقع توقيع اتفاق الاتحاد" },
                { name: "Al Mahatta Museum", city: "الشارقة", note: "أول مطار في المنطقة، من العهد البريطاني" },
                { name: "Al Shindagha Museum", city: "دبي", note: "تاريخ خور دبي وتجارته" }
            ],
            disputes: ["بداية الحماية: تؤرخ لها مصادر بمعاهدة 1820، وأخرى باتفاقية 1892.", "كان للبرتغاليين حصون على الساحل في القرنين السادس عشر والسابع عشر، ولم تُدرج فترتها لأن تواريخها متفرقة."],
            sources: [SRC.gulfResidency, SRC.timeline, SRC.ukList, SRC.portForts]
        },
        {
            name: "Saudi Arabia", ar: "السعودية", iso: "sa", continent: "Asia & Oceania",
            never: "لم تخضع نجد ولا الدولة السعودية لحكم قوة أوروبية. واقتصرت العلاقة مع بريطانيا على معاهدات، آخرها معاهدة جدة عام 1927 التي اعترفت باستقلال الملك عبدالعزيز الكامل.",
            pressures: [{ power: "britain", period: "1915 – 1927", type: "معاهدة علاقات", note: "معاهدة دارين في 26 ديسمبر 1915، ثم ألغتها معاهدة جدة في 20 مايو 1927" }],
            period: "لا ينطبق", control: "لم تخضع لاستعمار رسمي", independence: "لا ينطبق، والتوحيد في 23 سبتمبر 1932",
            summary: "استعاد الملك عبدالعزيز الرياض عام 1902 وبدأ توحيد البلاد. ووقّع مع بريطانيا معاهدة دارين في 26 ديسمبر 1915، واعترفت فيها بحكمه نجدًا وتوابعها. وبعد ضم الحجاز في مطلع 1926 حلّت محلها معاهدة جدة في 20 مايو 1927، وفيها اعتراف بالاستقلال التام دون قيود الحماية. ثم أُعلن توحيد المملكة العربية السعودية في سبتمبر 1932.",
            legacy: ["بقاء نجد والحجاز خارج الحكم الأوروبي جزء من السردية الوطنية.", "الحدود مع الكويت والعراق والأردن من مفاوضات العشرينيات مع بريطانيا."],
            places: [
                { name: "دارين", city: "جزيرة تاروت، القطيف", note: "موقع توقيع معاهدة 1915" },
                { name: "جدة التاريخية", city: "جدة", note: "المدينة التي وُقعت فيها معاهدة 1927، وكان فيها مقر القناصل الأجانب" },
                { name: "المتحف الوطني", city: "الرياض", note: "قاعات عن الدولة السعودية وتوحيد المملكة" }
            ],
            disputes: ["الحكم العثماني: خضع الحجاز للدولة العثمانية منذ 1517 مع حكم محلي للأشراف، وخضعت الأحساء لها في فترات. ولم يُدرج هنا ضمن الاستعمار الأوروبي الحديث.", "معاهدة دارين: يعدها بعض الباحثين صورة من الحماية البريطانية، ويراها آخرون اتفاقًا مؤقتًا بين طرفين.", "يوم إعلان التوحيد: 23 سبتمبر 1932 هو المعتمد، ويرد 22 سبتمبر في مصدر آخر."],
            sources: [SRC.darin, SRC.jeddahText, SRC.jeddah, SRC.wsSaudi, SRC.snlSaudi]
        },
        {
            name: "Jordan", ar: "الأردن", iso: "jo", continent: "Asia & Oceania",
            colonizers: [{ power: "britain", period: "1921 – 1946", type: "انتداب", note: "إمارة شرق الأردن بقيادة الأمير عبدالله، ضمن الانتداب البريطاني" }],
            period: "1921 – 1946", control: "انتداب", independence: "25 مايو 1946",
            summary: "انتهى الحكم العثماني في المنطقة بنهاية الحرب العالمية الأولى. ومنح مؤتمر سان ريمو بريطانيا الانتداب على فلسطين عام 1920، وشمل شرق الأردن. وقامت إمارة شرق الأردن عام 1921 بقيادة الأمير عبدالله بن الحسين تحت الإشراف البريطاني. وأسهمت بريطانيا في إنشاء الجيش العربي وتمويله. واستقلت المملكة عام 1946، وتحتفل بذلك في 25 مايو.",
            legacy: ["الأسرة الهاشمية ما زالت تحكم المملكة.", "الحدود رُسمت في عهد الانتداب.", "تقاليد الجيش العربي من فترة تأسيسه."],
            places: [
                { name: "The Jordan Museum", city: "عمّان", note: "تاريخ الأردن حتى الدولة الحديثة" },
                { name: "Duke's Diwan", city: "وسط عمّان", note: "بيت من عهد الإمارة مفتوح للزوار" }
            ],
            disputes: ["يوم الاستقلال: 25 مايو 1946 هو المعتمد رسميًا، ويرد 17 يونيو 1946 في بعض القوائم."],
            sources: [SRC.partition, SRC.ukList, SRC.timeline]
        },
        {
            name: "Lebanon", ar: "لبنان", iso: "lb", continent: "Asia & Oceania",
            colonizers: [{ power: "france", period: "1920 – 1943", type: "انتداب", note: "نزلت القوات الفرنسية في بيروت في 8 أكتوبر 1918، وغادرت عام 1946" }],
            period: "1920 – 1943", control: "انتداب", independence: "1943",
            summary: "دخلت القوات الفرنسية بيروت في 8 أكتوبر 1918 بعد انسحاب العثمانيين. ومُنحت فرنسا الانتداب على سوريا ولبنان في 25 أبريل 1920. وأعلن الجنرال غورو دولة لبنان الكبير من بيروت في 1 سبتمبر 1920 بعد توسيع حدود جبل لبنان. وثبّتت عصبة الأمم الانتداب عام 1923. أعلن لبنان استقلاله خلال الحرب العالمية الثانية عام 1943، وغادرت آخر القوات الفرنسية عام 1946.",
            legacy: ["حدود لبنان الحالية هي حدود لبنان الكبير.", "الفرنسية واسعة الاستعمال في التعليم.", "توزيع المناصب بين الطوائف ترسخ في تلك الفترة."],
            places: [
                { name: "Nejmeh Square (Place de l'Étoile)", city: "بيروت", note: "ساحة خُططت في عهد الانتداب" },
                { name: "Rashaya Citadel", city: "راشيا", note: "القلعة التي احتجز فيها الفرنسيون قادة الاستقلال" },
                { name: "National Museum of Beirut", city: "بيروت", note: "المتحف الوطني، ونشأ في عهد الانتداب" }
            ],
            sources: [SRC.mandateSyria, SRC.timeline]
        },
        {
            name: "Syria", ar: "سوريا", iso: "sy", continent: "Asia & Oceania",
            colonizers: [{ power: "france", period: "1920 – 1946", type: "انتداب", note: "قُسمت البلاد في بدايته إلى عدة كيانات" }],
            period: "1920 – 1946", control: "انتداب", independence: "1946 (جلاء القوات الفرنسية)",
            summary: "قامت في دمشق حكومة عربية بعد انسحاب العثمانيين، لكن فرنسا مُنحت الانتداب في 25 أبريل 1920. ووجّه الجنرال غورو إنذارًا في 14 يوليو، ثم هُزمت القوات العربية في ميسلون ودخل الفرنسيون دمشق في 24 يوليو 1920. وشهدت البلاد ثورات في جبل الدروز وحلب ومناطق العلويين. وأُلحق لواء الإسكندرون بتركيا عام 1939. وأُعلن الاستقلال خلال الحرب العالمية الثانية، وغادرت القوات الفرنسية عام 1946.",
            legacy: ["عيد الجلاء هو اليوم الوطني.", "حدود رُسمت في تسويات ما بعد الحرب العالمية الأولى.", "قضية لواء الإسكندرون في الذاكرة السورية."],
            places: [
                { name: "ميسلون", city: "غرب دمشق", note: "موقع المعركة وضريح يوسف العظمة. تحقق من الوضع الأمني قبل الزيارة" },
                { name: "محطة الحجاز", city: "دمشق", note: "محطة سكة الحجاز من أواخر العهد العثماني، وبقيت معلمًا في عهد الانتداب" }
            ],
            disputes: ["تاريخ الاستقلال: يرد 1943 تاريخًا لإعلانه، ولم تعترف به فرنسا إلا عام 1946.", "بداية الانتداب: مُنح عام 1920، وصدّقته عصبة الأمم في 29 سبتمبر 1923.", "ضم الإسكندرون: تعدّه تركيا نتيجة استفتاء، وتعدّه سوريا انتزاعًا لأرضها."],
            sources: [SRC.mandateSyria, SRC.timeline]
        },
        {
            name: "Turkey", ar: "تركيا", iso: "tr", continent: "Asia & Oceania",
            never: "لم تُستعمر تركيا. تعرضت أجزاء منها لاحتلال مؤقت بعد الحرب العالمية الأولى، ثم أنهته حرب الاستقلال ومعاهدة لوزان عام 1923.",
            pressures: [
                { power: "britain", period: "1918 – 1923", type: "احتلال", note: "إسطنبول منذ 13 نوفمبر 1918، مع قوات فرنسية وإيطالية" },
                { power: "france", period: "1919 – 1921", type: "احتلال", note: "أجزاء من جنوب الأناضول" },
                { power: "greece", period: "1919 – 1922", type: "احتلال", note: "إزمير وغرب الأناضول" },
                { power: "italy", period: "1918 – 1923", type: "مشاركة في الاحتلال", note: "ضمن قوات الحلفاء في إسطنبول" }
            ],
            period: "لا ينطبق", control: "لم تخضع لاستعمار رسمي", independence: "لا ينطبق، وإعلان الجمهورية في 29 أكتوبر 1923",
            summary: "خرجت الدولة العثمانية مهزومة من الحرب العالمية الأولى، ودخلت قوات الحلفاء إسطنبول في 13 نوفمبر 1918. وأقرت معاهدة سيفر عام 1920 تقسيم أراضيها، ونزلت القوات اليونانية في إزمير منذ 1919. رفض مصطفى كمال والحركة الوطنية المعاهدة وخاضوا حرب الاستقلال. وانتهت بمعاهدة لوزان عام 1923 وانسحاب الحلفاء، ثم أُعلنت الجمهورية في 29 أكتوبر.",
            legacy: ["معاهدة لوزان أساس حدود تركيا الحالية.", "ذكرى معاهدة سيفر حاضرة في الخطاب السياسي.", "تبادل السكان مع اليونان غيّر تركيبة البلدين."],
            places: [
                { name: "Museum of the War of Independence", city: "أنقرة", note: "في مبنى البرلمان الأول" },
                { name: "Istanbul Military Museum", city: "إسطنبول", note: "التاريخ العسكري العثماني والتركي" }
            ],
            disputes: ["الدولة العثمانية: حكمت أراضي واسعة في البلقان والمشرق وشمال أفريقيا قرونًا. ويختلف المؤرخون في وصف ذلك بالاستعمار، ولهذا لم تُدرج هنا قائمة أقاليمها ضمن المستعمرات.", "نهاية احتلال إسطنبول: يرد 23 سبتمبر 1923 في مصدر، ويرد مطلع أكتوبر في غيره."],
            sources: [SRC.partition, SRC.timeline]
        },
        {
            name: "Iraq", ar: "العراق", iso: "iq", continent: "Asia & Oceania",
            colonizers: [
                { power: "britain", period: "1920 – 1932", type: "انتداب", note: "بعد احتلال عسكري خلال الحرب العالمية الأولى" },
                { power: "usa", period: "2003 – 2004", type: "احتلال", note: "سلطة الائتلاف المؤقتة مع بريطانيا، حتى نقل السيادة في 28 يونيو 2004. وبقيت القوات الأجنبية بعدها" }
            ],
            period: "1920 – 1932، و2003 – 2004", control: "انتداب، واحتلال", independence: "3 أكتوبر 1932",
            summary: "احتلت بريطانيا ولايات بغداد والبصرة والموصل العثمانية خلال الحرب العالمية الأولى وبعدها، وتولت الانتداب على العراق عام 1920. واندلعت في العام نفسه ثورة واسعة ضد البريطانيين، فأقاموا حكمًا ملكيًا بقيادة فيصل بن الحسين. واستقل العراق ودخل عصبة الأمم في 3 أكتوبر 1932. وعادت القوات الأجنبية بالغزو الذي قادته الولايات المتحدة عام 2003.",
            legacy: ["حدود جمعت ثلاث ولايات عثمانية في دولة واحدة.", "دور الشركات البريطانية في نشأة صناعة النفط.", "3 أكتوبر هو اليوم الوطني."],
            places: [
                { name: "القشلة وشارع المتنبي", city: "بغداد", note: "مبنى حكومي عثماني تُوّج فيه الملك فيصل" },
                { name: "Baghdad (North Gate) War Cemetery", city: "بغداد", note: "مقبرة قتلى القوات البريطانية. تحقق من الوضع الأمني قبل الزيارة" }
            ],
            disputes: ["يعد مؤرخون استقلال 1932 منقوصًا، لأن بريطانيا احتفظت بقواعد ونفوذ بعده.", "الوجود الأجنبي بعد 28 يونيو 2004: تصفه مصادر باستمرار للاحتلال، وأخرى بوجود قوات متعددة الجنسيات بموافقة الحكومة."],
            sources: [SRC.partition, SRC.ukList, SRC.timeline]
        },
        {
            name: "Iran", ar: "إيران", iso: "ir", continent: "Asia & Oceania",
            never: "لم تُستعمر إيران مباشرة. أبقاها التنافس بين روسيا وبريطانيا دولة عازلة، لكن سيادتها انتُقصت بمعاهدات غير متكافئة وامتيازات واحتلال مؤقت.",
            pressures: [
                { power: "portugal", period: "1515 – 1622", type: "احتلال جزيرة هرمز", note: "بعد احتلال أول قصير بين 1507 و1508، وأُخرجوا بمساعدة إنجليزية" },
                { power: "russia", period: "1813 – 1946", type: "ضم أراضٍ ونفوذ واحتلال", note: "خسارة القوقاز، ثم منطقة نفوذ في الشمال 1907، ثم احتلال سوفيتي 1941 – 1946" },
                { power: "britain", period: "1907 – 1946", type: "نفوذ واحتلال", note: "منطقة نفوذ في الجنوب، وامتيازات نفطية منذ اكتشاف 1908، ثم احتلال في 1941" }
            ],
            period: "لا ينطبق", control: "لم تخضع لاستعمار رسمي", independence: "لا ينطبق",
            summary: "احتل البرتغاليون جزيرة هرمز حتى أخرجتهم قوات الشاه عباس في 3 مايو 1622. وفي القرن التاسع عشر خسرت إيران أراضيها في القوقاز لصالح روسيا، ومنها بمعاهدة كلستان عام 1813. ثم قسمتها روسيا وبريطانيا عام 1907 إلى مناطق نفوذ. وفي 25 أغسطس 1941 دخلتها القوات البريطانية والسوفيتية، فتنازل رضا شاه عن العرش. وتأخر الانسحاب السوفيتي عن موعده في 2 مارس 1946.",
            legacy: ["حساسية وطنية قوية تجاه التدخل الأجنبي.", "ملف النفط وتأميمه مطلع الخمسينيات.", "حدود إيران الشمالية من نتائج حروبها مع روسيا."],
            places: [
                { name: "Portuguese Castle", city: "جزيرة هرمز", note: "بقايا الحصن البرتغالي" },
                { name: "Bushehr Old Town", city: "بوشهر", note: "كانت مقر المقيم البريطاني في الخليج حتى 1946" }
            ],
            sources: [SRC.iranDurham, SRC.wsIran, SRC.iranPBS, SRC.iranRFERL, SRC.iranica]
        },
        {
            name: "Yemen", ar: "اليمن", iso: "ye", continent: "Asia & Oceania",
            colonizers: [{ power: "britain", period: "1839 – 1967", type: "مستعمرة ومحميات", note: "عدن مستعمرة، وحولها محميات بأكثر من ثلاثين معاهدة. الجنوب فقط" }],
            period: "1839 – 1967 (الجنوب)", control: "مستعمرة ومحميات", independence: "30 نوفمبر 1967 (الجنوب)",
            summary: "استولت بريطانيا على عدن في يناير 1839 لتأمين طريق الهند، ثم عقدت معاهدات حماية مع السلطنات المجاورة منذ 1886. وصارت عدن مستعمرة قائمة بذاتها عام 1937. وفي 18 يناير 1963 ضُمت إلى اتحاد الجنوب العربي، وتصاعدت الثورة المسلحة حتى خرج البريطانيون في نوفمبر 1967. أما الشمال فخضع للعثمانيين واستقل عام 1918 تحت حكم الأئمة، ثم توحد الشطران في 22 مايو 1990.",
            legacy: ["الانقسام بين الشمال والجنوب له جذور في تلك الحقبة.", "ميناء عدن ومصفاته من العهد البريطاني.", "30 نوفمبر عيد الاستقلال في الجنوب."],
            places: [
                { name: "كريتر والتواهي", city: "عدن", note: "أحياء الحقبة البريطانية ومبانيها. تحقق من الوضع الأمني قبل الزيارة" },
                { name: "صهاريج عدن", city: "عدن", note: "خزانات قديمة أعاد البريطانيون كشفها وترميمها" }
            ],
            disputes: ["العهد العثماني في الشمال لم يُدرج ضمن الاستعمار الأوروبي الحديث.", "كان استقلال الجنوب في 30 نوفمبر 1967، وتكتفي مصادر بذكر أواخر نوفمبر."],
            sources: [SRC.aden, SRC.ukList, SRC.partition, SRC.timeline]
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
            coloniesNote: "التاريخ هو نهاية الحكم أو الحماية البريطانية. لا تشمل القائمة عُمان، لأن المصادر تختلف في وصف علاقتها ببريطانيا، وتفصيل ذلك في بطاقتها. وقد خضعت بعض هذه الدول لقوى أخرى أيضًا.",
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
