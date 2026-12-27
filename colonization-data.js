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
        greece:      { en: "Greece",      ar: "اليونان",  iso: "gr", country: "Greece" },
        belgium:     { en: "Belgium",     ar: "بلجيكا",   iso: "be", country: "Belgium" },
        sweden:      { en: "Sweden",      ar: "السويد",   iso: "se", country: "Sweden" },
        austria:     { en: "Austria-Hungary", ar: "النمسا (هابسبورغ)", iso: "at", country: "Austria" },
        ottoman:     { en: "Ottoman Empire", ar: "الدولة العثمانية", iso: "tr", country: "Turkey" },
        southafrica: { en: "South Africa", ar: "جنوب أفريقيا", iso: "za", country: "South Africa" }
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
        africa:      src("Wikipedia — Decolonisation of Africa", W + "Decolonisation_of_Africa"),
        scramble:    src("Wikipedia — Scramble for Africa", W + "Scramble_for_Africa"),
        frenchWA:    src("Wikipedia — French West Africa", W + "French_West_Africa"),
        frenchEA:    src("Wikipedia — French Equatorial Africa", W + "French_Equatorial_Africa"),
        frenchList:  src("Wikipedia — List of French possessions and colonies", W + "List_of_French_possessions_and_colonies"),
        britEvo:     src("Wikipedia — Territorial evolution of the British Empire", W + "Territorial_evolution_of_the_British_Empire"),
        portEvo:     src("Wikipedia — Evolution of the Portuguese Empire", W + "Evolution_of_the_Portuguese_Empire"),
        germanEmp:   src("Wikipedia — German colonial empire", W + "German_colonial_empire"),
        italianEmp:  src("Wikipedia — Italian colonial empire", W + "Italian_colonial_empire"),
        belgianEmp:  src("Wikipedia — Belgian colonial empire", W + "Belgian_colonial_empire"),
        dutchEmp:    src("Wikipedia — Dutch colonial empire", W + "Dutch_colonial_empire"),
        indiesW:     src("Wikipedia — Dutch East Indies", W + "Dutch_East_Indies"),
        danish:      src("Wikipedia — Danish overseas colonies", W + "Danish_overseas_colonies"),
        swedish:     src("Wikipedia — Swedish overseas colonies", W + "Swedish_overseas_colonies"),
        swedishTC:   src("TheCollector — Swedish Colonialism", "https://www.thecollector.com/what-is-the-history-of-swedish-colonialism"),
        russiaEvo:   src("Wikipedia — Territorial evolution of Russia", W + "Territorial_evolution_of_Russia"),
        berlin:      src("Wikipedia — Treaty of Berlin (1878)", W + "Treaty_of_Berlin_(1878)"),
        baltic:      src("Wikipedia — Occupation of the Baltic states", W + "Occupation_of_the_Baltic_states"),
        balticBg:    src("Wikipedia — Background of the occupation of the Baltic states", W + "Background_of_the_occupation_of_the_Baltic_states"),
        enclaves:    src("Wikipedia — European enclaves in North Africa before 1830", W + "European_enclaves_in_North_Africa_before_1830"),
        spanishAm:   src("Wikipedia — Spanish colonization of the Americas", W + "Spanish_colonization_of_the_Americas"),
        americas:    src("Wikipedia — Decolonization of the Americas", W + "Decolonization_of_the_Americas"),
        europeAm:    src("Wikipedia — European colonization of the Americas", W + "European_colonization_of_the_Americas"),
        brooklyn:    src("Brooklyn Museum — Africa timeline of independence", "https://brooklynmuseum.org/features/africa_timeline"),
        wheCuba:     src("World History Encyclopedia — Spanish Empire timeline", "https://www.worldhistory.org/timeline/Spanish_Empire/"),
        wheConq:     src("World History Encyclopedia — Conquistador timeline", "https://www.worldhistory.org/timeline/Conquistador"),
        wheMain:     src("World History Encyclopedia — Spanish Main timeline", "https://www.worldhistory.org/timeline/Spanish_Main"),
        honduras:    src("Wikipedia — Spanish conquest of Honduras", W + "Spanish_conquest_of_Honduras"),
        aden:        src("Wikipedia — Aden Protectorate", W + "Aden_Protectorate")
    };
    const SOVIET = "العهد السوفيتي: يعده كثير من المؤرخين امتدادًا للسيطرة الروسية، ويرى آخرون أنه نظام اتحادي مختلف عن الاستعمار التقليدي.";

    const EMPIRE = "التصنيف: يفرّق هذا القسم بين الاستعمار وراء البحار والحكم الإمبراطوري داخل القارة. ويرى بعض الباحثين أن الثاني حمل سمات استعمارية أيضًا.";
    const BALTIC = "ضم 1940: تعدّه إستونيا ولاتفيا وليتوانيا ومعظم الدول الغربية احتلالًا غير قانوني، وتقول الرواية الرسمية الروسية إن الانضمام كان طوعيًا.";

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

        {
            name: "Spain", ar: "إسبانيا", iso: "es", continent: "Europe",
            never: "لم تخضع إسبانيا في العصر الحديث لحكم استعماري، بل أسست واحدة من أوسع الإمبراطوريات وأقدمها.",
            period: "1493 – 1976 (بوصفها قوة استعمارية)", control: "دولة مستعمِرة", independence: "لا ينطبق",
            summary: "بدأ الاستيطان الإسباني في جزيرة هيسبانيولا عام 1493 بعد رحلة كولومبوس الأولى. وأسقط الإسبان إمبراطورية الأزتك بين 1519 و1521، ثم إمبراطورية الإنكا منذ 1532. وأداروا القارة عبر نيابات ملكية أولاها إسبانيا الجديدة عام 1535. استقلت معظم المستعمرات الأمريكية مطلع القرن التاسع عشر، وانتهى الحكم في البر بمعركة أياكوتشو في 9 ديسمبر 1824. وخسرت إسبانيا كوبا والفلبين عام 1898، ثم خرجت من الصحراء الغربية عام 1976.",
            legacy: ["الإسبانية لغة رسمية في معظم أمريكا اللاتينية.", "سبتة ومليلية تحت الإدارة الإسبانية، ويطالب بهما المغرب.", "نقاش مستمر حول إرث الفتح وتماثيل كولومبوس."],
            places: [{ name: "Archivo General de Indias", city: "إشبيلية", note: "أرشيف الإمبراطورية الإسبانية" }, { name: "Museo de América", city: "مدريد", note: "مقتنيات من الأمريكتين" }],
            coloniesNote: "التاريخ هو نهاية الحكم الإسباني.",
            colonies: [
                { region: "الأمريكتان", items: [
                    { ar: "باراغواي", end: "1811", note: "", name: "Paraguay" }, { ar: "الأرجنتين", end: "9 يوليو 1816", note: "", name: "Argentina" }, { ar: "تشيلي", end: "12 فبراير 1818", note: "", name: "Chile" },
                    { ar: "كولومبيا", end: "7 أغسطس 1819", note: "", name: "Colombia" }, { ar: "المكسيك", end: "27 سبتمبر 1821", note: "", name: "Mexico" }, { ar: "غواتيمالا", end: "15 سبتمبر 1821", note: "", name: "Guatemala" },
                    { ar: "هندوراس", end: "15 سبتمبر 1821", note: "", name: "Honduras" }, { ar: "السلفادور", end: "15 سبتمبر 1821", note: "", name: "El Salvador" }, { ar: "نيكاراغوا", end: "15 سبتمبر 1821", note: "", name: "Nicaragua" },
                    { ar: "كوستاريكا", end: "15 سبتمبر 1821", note: "", name: "Costa Rica" }, { ar: "بنما", end: "28 نوفمبر 1821", note: "", name: "Panama" }, { ar: "فنزويلا", end: "24 يونيو 1821", note: "", name: "Venezuela" },
                    { ar: "الإكوادور", end: "24 مايو 1822", note: "", name: "Ecuador" }, { ar: "بيرو", end: "9 ديسمبر 1824", note: "", name: "Peru" }, { ar: "بوليفيا", end: "6 أغسطس 1825", note: "", name: "Bolivia" },
                    { ar: "الدومينيكان", end: "1865", note: "بعد عودة قصيرة للحكم الإسباني", name: "Dominican Republic" }, { ar: "كوبا", end: "10 ديسمبر 1898", note: "", name: "Cuba" }, { ar: "بورتوريكو", end: "1898", note: "انتقلت إلى الولايات المتحدة" },
                    { ar: "جامايكا", end: "1655", note: "أخذتها إنجلترا", name: "Jamaica" }, { ar: "فلوريدا", end: "1819", note: "انتقلت إلى الولايات المتحدة", name: "United States" }] },
                { region: "أفريقيا وآسيا", items: [
                    { ar: "الفلبين", end: "1898", note: "", name: "Philippines" }, { ar: "شمال المغرب", end: "1956", note: "محمية", name: "Morocco" }, { ar: "غينيا الاستوائية", end: "12 أكتوبر 1968", note: "" },
                    { ar: "الصحراء الغربية", end: "1976", note: "وضعها النهائي متنازع عليه" }, { ar: "وهران", end: "1792", note: "", name: "Algeria" }] }
            ],
            sources: [SRC.spanishAm, SRC.americas, SRC.africa, SRC.enclaves]
        },
        {
            name: "Ireland", ar: "أيرلندا", iso: "ie", continent: "Europe",
            colonizers: [{ power: "britain", period: "1541 – 1922", type: "مملكة تابعة ثم اتحاد", note: "سيادة إنجليزية منذ 1172، ومملكة تحت التاج منذ 1541، ثم ضُمت إلى المملكة المتحدة عام 1801" }],
            period: "1541 – 1922", control: "تبعية ثم ضم", independence: "6 ديسمبر 1922",
            summary: "بدأت السيادة الإنجليزية على أجزاء من أيرلندا عام 1172، وأُعلنت مملكة تحت التاج الإنجليزي عام 1541. ووُطّن فيها مستوطنون بروتستانت من بريطانيا وصودرت أراضٍ واسعة من الكاثوليك. وضُمت إلى المملكة المتحدة عام 1801، ثم عانت مجاعة كبرى في منتصف القرن التاسع عشر. وبعد حرب الاستقلال وُقعت معاهدة في 6 ديسمبر 1921، وقامت الدولة الأيرلندية الحرة بعد عام، ثم صارت جمهورية عام 1949.",
            legacy: ["بقاء أيرلندا الشمالية ضمن المملكة المتحدة.", "غلبة الإنجليزية على الأيرلندية في الحياة اليومية.", "شتات أيرلندي واسع منذ المجاعة."],
            places: [{ name: "Kilmainham Gaol", city: "دبلن", note: "سجن قادة الثورات الأيرلندية، وهو متحف" }, { name: "Dublin Castle", city: "دبلن", note: "مقر الحكم البريطاني قرونًا" }, { name: "EPIC The Irish Emigration Museum", city: "دبلن", note: "عن الهجرة الأيرلندية" }],
            disputes: ["وصف أيرلندا بالمستعمرة موضع نقاش: يستدل مؤيدوه بالاستيطان ومصادرة الأراضي، ويستدل معارضوه بتمثيلها في البرلمان بعد 1801."],
            sources: [SRC.britEvo, SRC.timeline, SRC.hansard]
        },
        {
            name: "France", ar: "فرنسا", iso: "fr", continent: "Europe",
            never: "لم تخضع فرنسا لاستعمار، وكانت ثاني أكبر قوة استعمارية في القرنين التاسع عشر والعشرين بعد بريطانيا.",
            pressures: [{ power: "germany", period: "الحرب العالمية الثانية", type: "احتلال", note: "احتلال عسكري لا حكم استعماري" }],
            period: "1534 – 1977 (بوصفها قوة استعمارية)", control: "دولة مستعمِرة", independence: "لا ينطبق",
            summary: "بدأت الإمبراطورية الفرنسية الأولى في أمريكا الشمالية عام 1534 وفي جزر الكاريبي، وخسرت معظمها بحلول 1763، ثم خسرت هايتي عام 1804. وبدأت الإمبراطورية الثانية باحتلال الجزائر عام 1830، وامتدت إلى غرب أفريقيا ووسطها والهند الصينية ومدغشقر. خاضت فرنسا حربين طويلتين في فيتنام والجزائر قبل خروجها، واستقلت معظم مستعمراتها الأفريقية عام 1960، وكانت جيبوتي آخرها عام 1977.",
            legacy: ["أقاليم ما وراء البحار ما زالت فرنسية، مثل غويانا وريونيون وكاليدونيا الجديدة.", "منظمة الفرنكوفونية.", "ملف الذاكرة مع الجزائر، وإعادة المقتنيات الأفريقية."],
            places: [{ name: "Musée du quai Branly", city: "باريس", note: "مقتنيات من أفريقيا وآسيا وأوقيانوسيا" }, { name: "Palais de la Porte Dorée", city: "باريس", note: "بُني للمعرض الاستعماري، وفيه متحف تاريخ الهجرة" }, { name: "Mémorial de l'abolition de l'esclavage", city: "نانت", note: "نصب إلغاء الرق في ميناء تجارته" }],
            coloniesNote: "التواريخ هي فترة الحكم الفرنسي كما وردت في المصدر، وتختلف مصادر أخرى في بعض البدايات.",
            colonies: [
                { region: "أفريقيا والمحيط الهندي", items: [
                    { ar: "الجزائر", end: "1830 – 1962", note: "", name: "Algeria" }, { ar: "تونس", end: "1881 – 1956", note: "محمية", name: "Tunisia" }, { ar: "المغرب", end: "1912 – 1956", note: "محمية", name: "Morocco" },
                    { ar: "موريتانيا", end: "1902 – 1960", note: "", name: "Mauritania" }, { ar: "السنغال", end: "1677 – 1960", note: "", name: "Senegal" }, { ar: "غينيا", end: "1847 – 1958", note: "", name: "Guinea" },
                    { ar: "ساحل العاج", end: "1843 – 1960", note: "", name: "Cote d'Ivoire" }, { ar: "بنين", end: "1883 – 1960", note: "داهومي", name: "Benin" }, { ar: "بوركينا فاسو", end: "1896 – 1960", note: "فولتا العليا", name: "Burkina Faso" },
                    { ar: "النيجر", end: "1890 – 1960", note: "", name: "Niger" }, { ar: "الغابون", end: "1839 – 1960", note: "", name: "Gabon" }, { ar: "الكونغو", end: "1875 – 1960", note: "", name: "Congo" },
                    { ar: "أفريقيا الوسطى", end: "1905 – 1960", note: "أوبانغي شاري", name: "Central Africa" }, { ar: "تشاد", end: "1900 – 1960", note: "", name: "Chad" }, { ar: "الكاميرون", end: "1918 – 1960", note: "انتداب", name: "Cameroon" },
                    { ar: "مدغشقر", end: "1896 – 1960", note: "", name: "Madagascar" }, { ar: "جزر القمر", end: "1866 – 1975", note: "", name: "Comoros" }, { ar: "جيبوتي", end: "1862 – 1977", note: "", name: "Djibouti" },
                    { ar: "موريشيوس", end: "1715 – 1810", note: "", name: "Mauritius" }, { ar: "سيشل", end: "1756 – 1810", note: "", name: "Seychelles" }] },
                { region: "آسيا", items: [
                    { ar: "فيتنام", end: "1859 – 1954", note: "", name: "Vietnam" }, { ar: "كمبوديا", end: "1863 – 1953", note: "", name: "Cambodia" }, { ar: "لاوس", end: "1893 – 1953", note: "", name: "Laos" },
                    { ar: "بونديشيري", end: "1674 – 1954", note: "", name: "India" }, { ar: "سوريا", end: "1920 – 1946", note: "انتداب", name: "Syria" }, { ar: "لبنان", end: "1920 – 1943", note: "انتداب", name: "Lebanon" }] },
                { region: "الأمريكتان", items: [
                    { ar: "كندا", end: "1534 – 1763", note: "فرنسا الجديدة", name: "Canada" }, { ar: "لويزيانا", end: "1672 – 1764", note: "ثم 1801 – 1803", name: "United States" }, { ar: "هايتي", end: "1659 – 1804", note: "سان دومينغ", name: "Haiti" }] },
                { region: "أقاليم ما زالت فرنسية", items: [
                    { ar: "غوادلوب ومارتينيك", end: "", note: "" }, { ar: "غويانا الفرنسية", end: "", note: "" }, { ar: "ريونيون", end: "", note: "" }, { ar: "مايوت", end: "", note: "تطالب بها جزر القمر" },
                    { ar: "كاليدونيا الجديدة", end: "", note: "فيها حركة استقلال" }, { ar: "بولينيزيا الفرنسية", end: "", note: "" }, { ar: "واليس وفوتونا", end: "", note: "" }, { ar: "سان مارتان وسان بارتيلمي", end: "", note: "" }, { ar: "سان بيير وميكلون", end: "", note: "" }] }
            ],
            sources: [SRC.frenchList, SRC.africa, SRC.frenchWA, SRC.indochina]
        },
        {
            name: "Germany", ar: "ألمانيا", iso: "de", continent: "Europe",
            never: "لم تخضع ألمانيا لاستعمار. واحتلها الحلفاء بعد الحرب العالمية الثانية وقُسمت، وكان ذلك احتلالًا عسكريًا مؤقتًا.",
            period: "1884 – 1920 (بوصفها قوة استعمارية)", control: "دولة مستعمِرة", independence: "لا ينطبق",
            summary: "دخلت ألمانيا السباق الاستعماري متأخرة عام 1884، واستضافت في برلين مؤتمرًا بين 1884 و1885 نظّم تقاسم أفريقيا. وسيطرت على أراضٍ في أفريقيا والمحيط الهادئ والصين. وقمعت ثورة الهيريرو والناما في ناميبيا منذ 1904 بما يُعد أول إبادة جماعية في القرن العشرين، كما قمعت ثورة ماجي ماجي في تنزانيا بين 1905 و1907. وخسرت مستعمراتها كلها بمعاهدة فرساي عام 1919.",
            legacy: ["الاعتراف بإبادة الهيريرو والناما والتفاوض مع ناميبيا.", "إعادة منحوتات بنين البرونزية إلى نيجيريا.", "أسماء شوارع استعمارية تُراجع في برلين."],
            places: [{ name: "Humboldt Forum", city: "برلين", note: "مجموعات من المستعمرات السابقة ونقاش حول إعادتها" }, { name: "Deutsches Historisches Museum", city: "برلين", note: "التاريخ الألماني. تحقق من أقسامه المفتوحة" }],
            coloniesNote: "انتهت كلها بالحرب العالمية الأولى، ووُزعت انتدابات على الحلفاء.",
            colonies: [{ region: "المستعمرات", items: [
                { ar: "ناميبيا", end: "منذ 1884", note: "جنوب غرب أفريقيا الألمانية", name: "Namibia" }, { ar: "الكاميرون", end: "1884 – 1916", note: "", name: "Cameroon" }, { ar: "توغو", end: "1884 – 1914", note: "" },
                { ar: "تنزانيا", end: "منذ 1885", note: "شرق أفريقيا الألمانية", name: "Tanzania" }, { ar: "رواندا", end: "منذ 1899", note: "", name: "Rwanda" }, { ar: "بوروندي", end: "منذ 1899", note: "" },
                { ar: "غينيا الجديدة الألمانية", end: "منذ 1884", note: "" }, { ar: "ساموا", end: "1899 – 1914", note: "" }, { ar: "ناورو", end: "1888 – 1914", note: "" }, { ar: "جزر المحيط الهادئ", end: "منذ 1885", note: "مارشال وكارولين وماريانا" },
                { ar: "تشينغداو", end: "1897 – 1914", note: "", name: "China" }] }],
            sources: [SRC.germanEmp, SRC.scramble]
        },
        {
            name: "Italy", ar: "إيطاليا", iso: "it", continent: "Europe",
            never: "لم تخضع إيطاليا بعد وحدتها لاستعمار. وقبل الوحدة حكمت قوى أوروبية كإسبانيا والنمسا أجزاء منها، وكان ذلك ضمن صراعات القارة.",
            period: "1882 – 1960 (بوصفها قوة استعمارية)", control: "دولة مستعمِرة", independence: "لا ينطبق",
            summary: "توسعت إيطاليا في القرن الأفريقي منذ 1882، وهُزمت في إثيوبيا في الحرب التي بدأت عام 1895. ثم غزت ليبيا عام 1911 وواجهت فيها مقاومة طويلة. واحتلت إثيوبيا عام 1936 في عهد موسوليني، ثم ألبانيا عام 1939. وخسرت مستعمراتها أثناء الحرب العالمية الثانية، وتنازلت عنها رسميًا عام 1947. وبقيت لها وصاية أممية على الصومال حتى استقلاله في 1 يوليو 1960.",
            legacy: ["عمارة إيطالية في أسمرة وطرابلس.", "ذكرى عمر المختار ومعسكرات الاعتقال في برقة.", "إعادة مسلة أكسوم إلى إثيوبيا."],
            places: [{ name: "Museo delle Civiltà", city: "روما", note: "يضم مقتنيات المتحف الاستعماري السابق" }, { name: "EUR District", city: "روما", note: "حي من عهد موسوليني" }],
            colonies: [{ region: "المستعمرات والاحتلالات", items: [
                { ar: "إريتريا", end: "1882 – 1941", note: "" }, { ar: "الصومال", end: "1889 – 1941", note: "ثم وصاية 1950 – 1960" }, { ar: "ليبيا", end: "1911 – 1943", note: "" }, { ar: "إثيوبيا", end: "1936 – 1941", note: "احتلال", name: "Ethiopia" },
                { ar: "جزر الدوديكانيز", end: "1912 – 1945", note: "", name: "Greece" }, { ar: "ألبانيا", end: "1939 – 1943", note: "احتلال", name: "Albania" }, { ar: "امتياز تيانجين", end: "1901 – 1947", note: "", name: "China" }] }],
            sources: [SRC.italianEmp, SRC.scramble]
        },
        {
            name: "Greece", ar: "اليونان", iso: "gr", continent: "Europe",
            never: "لم تخضع اليونان لاستعمار وراء البحار. حكمتها الدولة العثمانية قرونًا حتى ثورة الاستقلال، وخضعت بعض جزرها لبريطانيا وإيطاليا.",
            pressures: [{ power: "ottoman", period: "حتى 1830", type: "حكم إمبراطوري", note: "وبقيت أقاليم الشمال والجزر بعد ذلك مدة" }, { power: "britain", period: "حتى 28 مايو 1864", type: "حماية", note: "الجزر الأيونية" }, { power: "italy", period: "1912 – 1945", type: "احتلال", note: "جزر الدوديكانيز ومنها رودس" }],
            period: "لا ينطبق", control: "حكم إمبراطوري قاري", independence: "4 يناير 1822 (إعلان)، و1830 (اعتراف دولي)",
            summary: "دخلت معظم أراضي اليونان تحت الحكم العثماني بعد سقوط الدولة البيزنطية. واندلعت ثورة الاستقلال في عشرينيات القرن التاسع عشر، وأُعلن الاستقلال مطلع 1822، ثم اعترفت به القوى الكبرى عام 1830. وتوسعت الدولة تدريجيًا، فتسلمت الجزر الأيونية من بريطانيا عام 1864. وحكمت إيطاليا جزر الدوديكانيز منذ 1912 حتى الحرب العالمية الثانية، ثم انضمت إلى اليونان.",
            legacy: ["مبانٍ عثمانية وإيطالية في رودس.", "أثر بريطاني في كورفو.", "حساسية تاريخية في العلاقة مع تركيا."],
            places: [{ name: "Old Fortress & Spianada", city: "كورفو", note: "معالم العهدين البندقي والبريطاني" }, { name: "Mandraki Harbour", city: "رودس", note: "مبانٍ من العهد الإيطالي" }],
            disputes: [EMPIRE], sources: [SRC.timeline, SRC.italianEmp, SRC.ukList]
        },
        {
            name: "Netherlands", ar: "هولندا", iso: "nl", continent: "Europe",
            never: "لم تخضع هولندا لاستعمار. ثارت على حكم إسبانيا واستقلت عنه، ثم ضمّتها فرنسا مدة قصيرة في عهد نابليون.",
            pressures: [{ power: "spain", period: "حتى 1579", type: "حكم سلالي", note: "انتهى بثورة الأقاليم الشمالية" }, { power: "france", period: "حتى 1813", type: "ضم", note: "في العهد النابليوني" }],
            period: "1602 – 1975 (بوصفها قوة استعمارية)", control: "دولة مستعمِرة", independence: "لا ينطبق، واستعادت سيادتها في 20 نوفمبر 1813",
            summary: "أسست هولندا شركة الهند الشرقية عام 1602، فأصبحت من أكبر القوى التجارية في العالم. وسيطرت على جزر إندونيسيا وسيلان والكاب، وعلى سورينام وجزر في الكاريبي، وشاركت في تجارة الرقيق. ثم خسرت سيلان والكاب لصالح بريطانيا. وانتهى حكمها في إندونيسيا عام 1949 بعد حرب، وفي غرب غينيا الجديدة عام 1962، واستقلت سورينام في 25 نوفمبر 1975.",
            legacy: ["ست جزر كاريبية ما زالت ضمن المملكة، ومنها أروبا وكوراساو.", "اعتذارات رسمية عن الرق وعن عنف حرب إندونيسيا.", "جاليات سورينامية وإندونيسية كبيرة."],
            places: [{ name: "Wereldmuseum (Tropenmuseum)", city: "أمستردام", note: "المتحف الاستعماري السابق" }, { name: "Het Scheepvaartmuseum", city: "أمستردام", note: "المتحف البحري، وفيه نسخة من سفن الشركة" }, { name: "Rijksmuseum", city: "أمستردام", note: "أقسام عن التجارة والاستعمار" }],
            coloniesNote: "التواريخ هي فترة الحكم الهولندي.",
            colonies: [{ region: "المستعمرات", items: [
                { ar: "إندونيسيا", end: "1602 – 1949", note: "", name: "Indonesia" }, { ar: "غرب غينيا الجديدة", end: "حتى 1962", note: "" }, { ar: "ملقا", end: "1641 – 1825", note: "", name: "Malaysia" }, { ar: "سيلان", end: "1656 – 1796", note: "", name: "Sri Lanka" },
                { ar: "تايوان", end: "1624 – 1662", note: "" }, { ar: "الكاب", end: "1652 – 1806", note: "", name: "South Africa" }, { ar: "سورينام", end: "1667 – 1975", note: "", name: "Suriname" }, { ar: "غيانا", end: "1616 – 1814", note: "", name: "Guyana" },
                { ar: "نيو أمستردام", end: "منذ 1624", note: "نيويورك اليوم", name: "United States" }] },
                { region: "ضمن المملكة إلى اليوم", items: [{ ar: "أروبا", end: "", note: "", name: "Aruba" }, { ar: "كوراساو وسينت مارتن", end: "", note: "" }, { ar: "بونير وسابا وسينت أوستاتيوس", end: "", note: "" }] }],
            sources: [SRC.dutchEmp, SRC.indiesW, SRC.europeAm, SRC.americas, SRC.timeline]
        },
        {
            name: "Belgium", ar: "بلجيكا", iso: "be", continent: "Europe",
            never: "لم تخضع بلجيكا لاستعمار وراء البحار. تعاقب على أراضيها حكام أوروبيون، آخرهم هولندا قبل الاستقلال.",
            pressures: [{ power: "netherlands", period: "حتى ثلاثينيات القرن التاسع عشر", type: "اتحاد سياسي", note: "انتهى بالثورة البلجيكية، واعترفت هولندا بالاستقلال عام 1839" }],
            period: "1908 – 1962 (بوصفها قوة استعمارية)", control: "دولة مستعمِرة", independence: "لا ينطبق، والاعتراف الهولندي عام 1839",
            summary: "بدأ الاستعمار البلجيكي بملكية شخصية: حكم الملك ليوبولد الثاني دولة الكونغو الحرة منذ 1885، وارتُكبت فيها فظائع واسعة في جمع المطاط بالإكراه. وتحت الضغط الدولي انتقلت إلى الدولة عام 1908 باسم الكونغو البلجيكي. ثم أخذت بلجيكا رواندا وبوروندي من ألمانيا في الحرب العالمية الأولى. واستقل الكونغو في 30 يونيو 1960، ورواندا وبوروندي في 1 يوليو 1962.",
            legacy: ["نقاش حول تماثيل ليوبولد الثاني.", "أثر السياسات البلجيكية في التقسيم بين الهوتو والتوتسي.", "إعادة مقتنيات ورفات إلى الكونغو."],
            places: [{ name: "AfricaMuseum", city: "تيرفورن، قرب بروكسل", note: "المتحف الاستعماري السابق بعد إعادة صياغة عرضه" }, { name: "Parc du Cinquantenaire", city: "بروكسل", note: "معالم من عهد ليوبولد الثاني" }],
            colonies: [{ region: "المستعمرات", items: [{ ar: "جمهورية الكونغو الديمقراطية", end: "1908 – 1960", note: "ملكية شخصية لليوبولد 1885 – 1908" }, { ar: "رواندا", end: "1916 – 1962", note: "انتداب ثم وصاية", name: "Rwanda" }, { ar: "بوروندي", end: "1916 – 1962", note: "انتداب ثم وصاية" }] }],
            sources: [SRC.belgianEmp, SRC.africa, SRC.timeline]
        },
        {
            name: "Denmark", ar: "الدنمارك", iso: "dk", continent: "Europe",
            never: "لم تخضع الدنمارك لاستعمار، وكانت لها مع النرويج مستعمرات في آسيا وأفريقيا والكاريبي وشمال الأطلسي.",
            period: "1620 – 1953 (بوصفها قوة استعمارية)", control: "دولة مستعمِرة", independence: "لا ينطبق",
            summary: "أقامت الدنمارك والنرويج أولى مستعمراتهما في ترانكبار بالهند عام 1620، ثم حصونًا في ساحل الذهب منذ 1657، وجزر العذراء في الكاريبي منذ 1671 حيث قامت مزارع السكر على الرق. وباعت مواقعها الهندية لبريطانيا عام 1845، وحصونها الأفريقية عام 1850، وجزرها الكاريبية للولايات المتحدة عام 1917. ونالت آيسلندا سيادتها عام 1918، وتغيّر وضع غرينلاند من مستعمرة إلى جزء من المملكة عام 1953.",
            legacy: ["غرينلاند وجزر فارو إقليمان يتمتعان بحكم ذاتي.", "حق غرينلاند في تقرير المصير معترف به منذ 2009.", "نقاش حول دور الدنمارك في تجارة الرقيق."],
            places: [{ name: "National Museum of Denmark", city: "كوبنهاغن", note: "أقسام عن غرينلاند والمستعمرات" }, { name: "I Am Queen Mary", city: "كوبنهاغن", note: "تمثال عن مقاومة الرق. تحقق من موقعه الحالي" }],
            colonies: [{ region: "المستعمرات والأقاليم", items: [
                { ar: "ترانكبار", end: "1620 – 1845", note: "", name: "India" }, { ar: "سيرامبور", end: "1755 – 1845", note: "", name: "India" }, { ar: "ساحل الذهب الدنماركي", end: "1657 – 1850", note: "", name: "Ghana" }, { ar: "جزر العذراء", end: "1671 – 1917", note: "بيعت للولايات المتحدة" },
                { ar: "آيسلندا", end: "حتى 1918", note: "ثم جمهورية 1944", name: "Iceland" }, { ar: "النرويج", end: "حتى 1814", note: "اتحاد", name: "Norway" }, { ar: "غرينلاند", end: "", note: "حكم ذاتي منذ 1979" }, { ar: "جزر فارو", end: "", note: "حكم ذاتي منذ 1948" }] }],
            sources: [SRC.danish]
        },
        {
            name: "Norway", ar: "النرويج", iso: "no", continent: "Europe",
            never: "لم تكن النرويج مستعمرة، بل دخلت في اتحاد مع الدنمارك ثم مع السويد. وشاركت ضمن مملكة الدنمارك والنرويج في مشاريع استعمارية.",
            pressures: [{ power: "denmark", period: "حتى 1814", type: "اتحاد غير متكافئ", note: "" }, { power: "sweden", period: "1814 – 1905", type: "اتحاد تحت ملك واحد", note: "" }],
            period: "لا ينطبق", control: "اتحادات سياسية", independence: "7 يونيو 1905",
            summary: "كانت النرويج مملكة قائمة منذ العصور الوسطى، ثم دخلت في اتحاد مع الدنمارك غلب عليه حكم كوبنهاغن. وفي معاهدة كيل عام 1814 انتقلت إلى اتحاد مع السويد، مع بقاء الجزر النرويجية القديمة للدنمارك. وأعلن البرلمان النرويجي حل الاتحاد مع السويد في 7 يونيو 1905، فاستعادت البلاد استقلالها الكامل سلميًا.",
            legacy: ["الكتابة النرويجية «بوكمول» متأثرة بالدنماركية.", "سياسات إدماج شعب السامي موضع مراجعة واعتذار.", "17 مايو العيد الوطني، ويخلد دستور 1814."],
            places: [{ name: "Eidsvollsbygningen", city: "إيدسفول", note: "المبنى الذي كُتب فيه دستور 1814" }, { name: "Akershus Fortress", city: "أوسلو", note: "قلعة العهد الدنماركي، وفيها متحف المقاومة" }],
            sources: [SRC.timeline, SRC.danish]
        },
        {
            name: "Finland", ar: "فنلندا", iso: "fi", continent: "Europe",
            never: "لم تكن فنلندا مستعمرة وراء البحار. كانت جزءًا من مملكة السويد، ثم دوقية كبرى ذات حكم ذاتي ضمن الإمبراطورية الروسية.",
            pressures: [{ power: "sweden", period: "حتى 1809", type: "جزء من المملكة", note: "" }, { power: "russia", period: "1809 – 1917", type: "دوقية كبرى ذات حكم ذاتي", note: "" }],
            period: "لا ينطبق", control: "حكم إمبراطوري قاري", independence: "6 ديسمبر 1917",
            summary: "بقيت فنلندا جزءًا من السويد قرونًا، حتى انتزعتها روسيا عام 1809 في الحرب الفنلندية. وصارت دوقية كبرى لها قوانينها ومؤسساتها، ثم ضيّقت سياسة الترويس على حكمها الذاتي أواخر القرن. وأعلنت استقلالها في 6 ديسمبر 1917 بعد الثورة الروسية. وحافظت عليه في حربين مع الاتحاد السوفيتي أثناء الحرب العالمية الثانية، مقابل خسارة أراضٍ.",
            legacy: ["السويدية لغة رسمية ثانية.", "وسط هلسنكي من العهد الروسي.", "سياسة أمنية شكلها الجوار الروسي."],
            places: [{ name: "Suomenlinna", city: "هلسنكي", note: "حصن سويدي ثم روسي، من التراث العالمي" }, { name: "Senate Square", city: "هلسنكي", note: "ساحة من عهد الدوقية الكبرى" }],
            disputes: [EMPIRE], sources: [SRC.russiaEvo, SRC.timeline]
        },
        {
            name: "Sweden", ar: "السويد", iso: "se", continent: "Europe",
            never: "لم تخضع السويد لاستعمار. خرجت من اتحاد كالمار الذي قادته الدنمارك في 6 يونيو 1523، ثم أصبحت هي قوة إقليمية لها مستعمرات قليلة.",
            period: "1638 – 1878 (بوصفها قوة استعمارية)", control: "دولة مستعمِرة", independence: "لا ينطبق، والخروج من اتحاد كالمار في 6 يونيو 1523",
            summary: "أسست السويد «السويد الجديدة» على نهر ديلاوير عام 1638، ثم خسرتها لصالح الهولنديين عام 1655. وأقامت مركزًا لتجارة الرقيق في ساحل الذهب بين 1649 و1663. وحصلت من فرنسا على جزيرة سان بارتيلمي عام 1784 وجعلتها ميناءً حرًا، ثم أعادتها إليها عام 1878. أما توسعها الأهم فكان حول بحر البلطيق في القرن السابع عشر، ومنه إستونيا وليفونيا.",
            legacy: ["اسم غوستافيا، عاصمة سان بارتيلمي.", "نقاش حول معاملة شعب السامي في الشمال.", "كنائس سويدية قديمة في ديلاوير."],
            places: [{ name: "Vasa Museum", city: "ستوكهولم", note: "سفينة من عهد القوة السويدية" }, { name: "Etnografiska museet", city: "ستوكهولم", note: "مقتنيات من خارج أوروبا" }],
            colonies: [{ region: "المستعمرات والأقاليم", items: [{ ar: "السويد الجديدة", end: "1638 – 1655", note: "ديلاوير", name: "United States" }, { ar: "ساحل الذهب السويدي", end: "1649 – 1663", note: "", name: "Ghana" }, { ar: "سان بارتيلمي", end: "1784 – 1878", note: "" }, { ar: "إستونيا وليفونيا", end: "حتى 1721", note: "أقاليم بلطيقية", name: "Estonia" }, { ar: "فنلندا", end: "حتى 1809", note: "", name: "Finland" }] }],
            sources: [SRC.swedish, SRC.swedishTC, SRC.russiaEvo, SRC.timeline]
        },
        {
            name: "Portugal", ar: "البرتغال", iso: "pt", continent: "Europe",
            never: "لم تخضع البرتغال لاستعمار. اتحدت مع التاج الإسباني مدة، واستعادت استقلالها في 1 ديسمبر 1640.",
            pressures: [{ power: "spain", period: "حتى 1640", type: "اتحاد سلالي", note: "الاتحاد الأيبيري" }],
            period: "1415 – 1999 (بوصفها قوة استعمارية)", control: "دولة مستعمِرة", independence: "لا ينطبق، واستعادة الاستقلال في 1 ديسمبر 1640",
            summary: "تُعد إمبراطورية البرتغال أول الإمبراطوريات الاستعمارية الأوروبية الحديثة وأطولها عمرًا. بدأت باحتلال سبتة عام 1415، ثم أقامت سلسلة حصون على سواحل أفريقيا والهند والخليج حتى ماكاو، واستعمرت البرازيل منذ 1500. وكانت من أكبر ناقلي الرقيق عبر الأطلسي. وتمسكت بمستعمراتها الأفريقية في حروب طويلة حتى ثورة القرنفل عام 1974، ثم سلّمت ماكاو إلى الصين عام 1999.",
            legacy: ["البرتغالية لغة رسمية في البرازيل ودول أفريقية.", "مجموعة الدول الناطقة بالبرتغالية.", "جاليات من المستعمرات السابقة في لشبونة."],
            places: [{ name: "Torre de Belém & Padrão dos Descobrimentos", city: "لشبونة", note: "معالم عصر الرحلات البحرية" }, { name: "Mosteiro dos Jerónimos", city: "لشبونة", note: "دير من عصر التوسع" }, { name: "Mercado de Escravos", city: "لاغوش", note: "متحف في موقع سوق رقيق قديم" }],
            coloniesNote: "التواريخ هي فترة الوجود أو الحكم البرتغالي.",
            colonies: [{ region: "أفريقيا", items: [{ ar: "سبتة", end: "1415 – 1640", note: "" }, { ar: "أنغولا", end: "1575 – 1975", note: "", name: "Angola" }, { ar: "موزمبيق", end: "1505 – 1975", note: "", name: "Mozambique" }, { ar: "غينيا بيساو", end: "1879 – 1974", note: "ووجود أقدم على الساحل", name: "Guinea-Bissau" }, { ar: "الرأس الأخضر", end: "1462 – 1975", note: "" }, { ar: "ساو تومي وبرينسيب", end: "حتى 1975", note: "" }, { ar: "ممباسا", end: "1593 – 1698", note: "ثم 1728 – 1729", name: "Kenya" }] },
                { region: "آسيا والخليج", items: [{ ar: "غوا", end: "1510 – 1961", note: "", name: "India" }, { ar: "ملقا", end: "1511 – 1641", note: "", name: "Malaysia" }, { ar: "سيلان", end: "1505 – 1658", note: "", name: "Sri Lanka" }, { ar: "مسقط", end: "1507 – 1650", note: "", name: "Oman" }, { ar: "البحرين", end: "1521 – 1602", note: "", name: "Bahrain" }, { ar: "هرمز", end: "1515 – 1622", note: "", name: "Iran" }, { ar: "تيمور الشرقية", end: "حتى 1975", note: "" }, { ar: "ماكاو", end: "1557 – 1999", note: "", name: "Macau" }] },
                { region: "الأمريكتان", items: [{ ar: "البرازيل", end: "1500 – 1822", note: "", name: "Brazil" }] }],
            sources: [SRC.portEvo, SRC.africa, SRC.timeline]
        },
        {
            name: "Austria", ar: "النمسا", iso: "at", continent: "Europe",
            never: "كانت النمسا مركز إمبراطورية هابسبورغ لا مستعمرة. واحتلها الحلفاء بعد الحرب العالمية الثانية حتى 1955.",
            period: "لا ينطبق", control: "مركز إمبراطورية قارية", independence: "27 يوليو 1955 (انتهاء احتلال الحلفاء)",
            summary: "حكمت أسرة هابسبورغ من فيينا إمبراطورية واسعة في وسط أوروبا والبلقان. ولم تنجح محاولاتها المحدودة لإقامة مستعمرات بعيدة. واحتلت البوسنة عام 1878 ثم ضمتها عام 1908، ويصف بعض الباحثين إدارتها هناك بأنها ذات طابع استعماري. وتفككت الإمبراطورية عام 1918. وبعد الحرب العالمية الثانية تقاسم الحلفاء الأربعة احتلال البلاد حتى استعادت سيادتها عام 1955.",
            legacy: ["دول وسط أوروبا التي نشأت عن تفكك الإمبراطورية.", "مقتنيات من رحلات بحرية نمساوية في المتاحف.", "الحياد الدستوري منذ 1955."],
            places: [{ name: "Weltmuseum Wien", city: "فيينا", note: "مقتنيات من خارج أوروبا ونقاش حول أصولها" }, { name: "Hofburg", city: "فيينا", note: "مقر إمبراطورية هابسبورغ" }],
            disputes: [EMPIRE], sources: [SRC.timeline, SRC.berlin]
        },
        {
            name: "Slovakia", ar: "سلوفاكيا", iso: "sk", continent: "Europe",
            never: "لم تكن سلوفاكيا مستعمرة، بل جزءًا من مملكة المجر ضمن إمبراطورية هابسبورغ.",
            pressures: [{ power: "austria", period: "حتى 1918", type: "حكم إمبراطوري", note: "ضمن الشطر المجري من الإمبراطورية" }],
            period: "لا ينطبق", control: "حكم إمبراطوري قاري", independence: "1 يناير 1993",
            summary: "بقيت أراضي سلوفاكيا جزءًا من مملكة المجر قرونًا، وكانت براتيسلافا مدينة تتويج ملوكها مدة طويلة. وضيّقت سياسة التمجير على اللغة السلوفاكية في القرن التاسع عشر. ومع سقوط النمسا والمجر عام 1918 اتحد السلوفاك والتشيك في تشيكوسلوفاكيا. وبعد انتهاء الحكم الشيوعي انفصل البلدان سلميًا، فقامت سلوفاكيا المستقلة في 1 يناير 1993.",
            legacy: ["أقلية مجرية في الجنوب.", "علاقات وثيقة مع التشيك."],
            places: [{ name: "Bratislava Castle", city: "براتيسلافا", note: "قلعة العهد المجري، وفيها متحف التاريخ" }, { name: "St. Martin's Cathedral", city: "براتيسلافا", note: "كنيسة تتويج ملوك المجر" }],
            disputes: [EMPIRE], sources: [SRC.timeline]
        },
        {
            name: "Slovenia", ar: "سلوفينيا", iso: "si", continent: "Europe",
            never: "لم تكن سلوفينيا مستعمرة، بل أقاليم ضمن إمبراطورية هابسبورغ، ثم جزءًا من يوغوسلافيا.",
            pressures: [{ power: "austria", period: "حتى 1918", type: "حكم إمبراطوري", note: "" }],
            period: "لا ينطبق", control: "حكم إمبراطوري قاري", independence: "25 يونيو 1991",
            summary: "خضعت الأراضي السلوفينية لأسرة هابسبورغ قرونًا، مع مدة فرنسية قصيرة في عهد نابليون كانت ليوبليانا فيها عاصمة الأقاليم الإيليرية. ونمت الهوية القومية في القرن التاسع عشر عبر اللغة والأدب. وانضمت بعد 1918 إلى الدولة التي صارت يوغوسلافيا. وأعلنت استقلالها في 25 يونيو 1991، وثبّتته بعد حرب استمرت عشرة أيام.",
            legacy: ["طابع معماري نمساوي في ليوبليانا.", "أقلية سلوفينية في النمسا وإيطاليا."],
            places: [{ name: "Ljubljana Castle", city: "ليوبليانا", note: "فيه معرض عن التاريخ السلوفيني" }, { name: "French Revolution Square", city: "ليوبليانا", note: "فيها نصب الأقاليم الإيليرية" }],
            disputes: [EMPIRE], sources: [SRC.timeline]
        },
        {
            name: "Czech Republic", ar: "التشيك", iso: "cz", continent: "Europe",
            never: "لم تكن التشيك مستعمرة، بل مملكة بوهيميا التي حكمتها أسرة هابسبورغ من فيينا.",
            pressures: [{ power: "austria", period: "حتى 1918", type: "حكم إمبراطوري", note: "" }, { power: "germany", period: "الحرب العالمية الثانية", type: "احتلال", note: "محمية بوهيميا ومورافيا" }],
            period: "لا ينطبق", control: "حكم إمبراطوري قاري", independence: "1 يناير 1993",
            summary: "كانت بوهيميا مملكة قوية في العصور الوسطى، ثم صارت تحت حكم هابسبورغ وفقدت كثيرًا من استقلالها في القرن السابع عشر. وشهد القرن التاسع عشر نهضة لغوية وقومية. وقامت تشيكوسلوفاكيا عام 1918 بعد سقوط الإمبراطورية، ثم احتلتها ألمانيا النازية، وخضعت بعد الحرب للنفوذ السوفيتي. وانفصلت عنها سلوفاكيا سلميًا، فقامت جمهورية التشيك في 1 يناير 1993.",
            legacy: ["عمارة الباروك من عهد هابسبورغ في براغ.", "ذكرى الاجتياح السوفيتي لبراغ."],
            places: [{ name: "Prague Castle", city: "براغ", note: "مقر ملوك بوهيميا وأباطرة هابسبورغ" }, { name: "National Museum", city: "براغ", note: "من رموز النهضة القومية" }],
            disputes: [EMPIRE], sources: [SRC.timeline]
        },
        {
            name: "Hungary", ar: "المجر", iso: "hu", continent: "Europe",
            never: "لم تكن المجر مستعمرة. حكم العثمانيون وسطها مدة، ثم خضعت لهابسبورغ، ثم صارت شريكًا في إمبراطورية النمسا والمجر.",
            pressures: [{ power: "ottoman", period: "القرنان 16 و17", type: "حكم إمبراطوري", note: "وسط البلاد ومنه بودا" }, { power: "austria", period: "حتى 1918", type: "حكم إمبراطوري ثم شراكة", note: "" }],
            period: "لا ينطبق", control: "حكم إمبراطوري قاري", independence: "31 أكتوبر 1918",
            summary: "انقسمت المجر في القرن السادس عشر بين العثمانيين وأسرة هابسبورغ وإمارة ترانسيلفانيا، وبقيت بودا بيد العثمانيين أكثر من قرن. ثم سيطرت فيينا على البلاد كلها، وقمعت ثورة 1848. وأنشأت تسوية لاحقة ملكية مزدوجة حكم فيها المجريون شعوبًا أخرى. واستقلت المجر في 31 أكتوبر 1918، وخسرت بعدها معظم أراضيها، ثم دخلت في النفوذ السوفيتي بعد الحرب العالمية الثانية.",
            legacy: ["حمامات عثمانية ما زالت تعمل في بودابست.", "أقليات مجرية في الدول المجاورة.", "ذكرى ثورة 1956 على السوفييت."],
            places: [{ name: "Rudas Baths", city: "بودابست", note: "حمام من العهد العثماني" }, { name: "Tomb of Gül Baba", city: "بودابست", note: "ضريح عثماني" }, { name: "House of Terror", city: "بودابست", note: "عن الاحتلالين النازي والسوفيتي" }],
            disputes: [EMPIRE], sources: [SRC.timeline]
        },
        {
            name: "Serbia", ar: "صربيا", iso: "rs", continent: "Europe",
            never: "لم تكن صربيا مستعمرة وراء البحار، بل خضعت للحكم العثماني قرونًا ثم نالت الحكم الذاتي فالاستقلال.",
            pressures: [{ power: "ottoman", period: "حتى 1878", type: "حكم إمبراطوري", note: "مع حكم ذاتي في القرن التاسع عشر" }],
            period: "لا ينطبق", control: "حكم إمبراطوري قاري", independence: "13 يوليو 1878 (معاهدة برلين)",
            summary: "دخلت صربيا تحت الحكم العثماني في القرن الخامس عشر. واندلعت فيها ثورتان مطلع القرن التاسع عشر أفضتا إلى حكم ذاتي. واعترفت معاهدة برلين باستقلالها في 13 يوليو 1878، وصارت مملكة عام 1882. ثم كانت نواة الدولة التي عُرفت بيوغوسلافيا بعد الحرب العالمية الأولى. وبعد تفككها بقيت في اتحاد مع الجبل الأسود حتى 2006.",
            legacy: ["آثار عثمانية في بلغراد ونوفي بازار.", "كلمات تركية كثيرة في اللغة.", "قضية كوسوفو، التي أعلنت استقلالها ولا تعترف به صربيا."],
            places: [{ name: "Belgrade Fortress (Kalemegdan)", city: "بلغراد", note: "قلعة تعاقب عليها العثمانيون والنمساويون" }, { name: "Bajrakli Mosque", city: "بلغراد", note: "مسجد باقٍ من العهد العثماني" }],
            disputes: [EMPIRE], sources: [SRC.berlin, SRC.timeline]
        },
        {
            name: "Croatia", ar: "كرواتيا", iso: "hr", continent: "Europe",
            never: "لم تكن كرواتيا مستعمرة، بل توزعت بين هابسبورغ والبندقية، مع مناطق تحت الحكم العثماني.",
            pressures: [{ power: "austria", period: "حتى 1918", type: "حكم إمبراطوري", note: "" }, { power: "italy", period: "1941 – 1943", type: "احتلال", note: "أجزاء من الساحل" }],
            period: "لا ينطبق", control: "حكم إمبراطوري قاري", independence: "25 يونيو 1991",
            summary: "ارتبطت كرواتيا بمملكة المجر ثم بأسرة هابسبورغ، وحكمت البندقية معظم ساحل دالماسيا قرونًا، وبقيت دوبروفنيك جمهورية مستقلة حتى العهد النابليوني. وكانت مناطقها الداخلية خط حدود مع العثمانيين. وانضمت إلى يوغوسلافيا بعد 1918، ثم أعلنت استقلالها في 25 يونيو 1991، وخاضت بعده حربًا انتهت باستعادة أراضيها.",
            legacy: ["طابع بندقي في مدن الساحل.", "طابع نمساوي مجري في زغرب."],
            places: [{ name: "Dubrovnik Old Town", city: "دوبروفنيك", note: "عاصمة جمهورية راغوزا السابقة" }, { name: "Croatian History Museum", city: "زغرب", note: "تاريخ البلاد. تحقق من افتتاحه" }],
            disputes: [EMPIRE], sources: [SRC.timeline, SRC.italianEmp]
        },
        {
            name: "Albania", ar: "ألبانيا", iso: "al", continent: "Europe",
            never: "لم تكن ألبانيا مستعمرة تقليدية. حكمها العثمانيون قرونًا، ثم احتلتها إيطاليا الفاشية وضمتها إلى تاجها.",
            pressures: [{ power: "ottoman", period: "حتى 1912", type: "حكم إمبراطوري", note: "" }, { power: "italy", period: "1939 – 1943", type: "احتلال وضم", note: "سبقه احتلال ميناء فلوره عام 1914" }],
            period: "لا ينطبق", control: "حكم إمبراطوري، ثم احتلال", independence: "28 نوفمبر 1912",
            summary: "قاوم إسكندر بك العثمانيين في القرن الخامس عشر، ثم دخلت ألبانيا تحت حكمهم أكثر من أربعة قرون، واعتنق معظم أهلها الإسلام، وتولى ألبان مناصب عليا في الدولة. وأعلن إسماعيل كمالي الاستقلال في فلوره في 28 نوفمبر 1912. ثم غزتها إيطاليا عام 1939 وضمتها إلى تاجها حتى 1943، وتلا ذلك احتلال ألماني ثم حكم شيوعي منعزل.",
            legacy: ["الإسلام ديانة الأغلبية.", "عمارة إيطالية في وسط تيرانا.", "عمارة عثمانية في بيرات وجيروكاسترا."],
            places: [{ name: "Gjirokastër & Berat", city: "جنوب ووسط ألبانيا", note: "مدينتان عثمانيتان من التراث العالمي" }, { name: "Skanderbeg Square", city: "تيرانا", note: "محاطة بمبانٍ من العهد الإيطالي" }, { name: "Independence Museum", city: "فلوره", note: "مقر أول حكومة مستقلة" }],
            disputes: [EMPIRE], sources: [SRC.italianEmp, SRC.timeline]
        },
        {
            name: "Bosnia", ar: "البوسنة والهرسك", iso: "ba", continent: "Europe",
            never: "لم تُصنف البوسنة مستعمرة رسميًا. حكمها العثمانيون ثم النمسا والمجر، ويصف بعض الباحثين الإدارة النمساوية المجرية بأنها شبه استعمارية.",
            pressures: [{ power: "ottoman", period: "حتى 1878", type: "حكم إمبراطوري", note: "" }, { power: "austria", period: "1878 – 1918", type: "احتلال ثم ضم", note: "الضم عام 1908" }],
            period: "لا ينطبق", control: "حكم إمبراطوري قاري", independence: "مارس 1992",
            summary: "حكم العثمانيون البوسنة منذ القرن الخامس عشر، وانتشر الإسلام بين كثير من أهلها. ووضعها مؤتمر برلين عام 1878 تحت احتلال النمسا والمجر، التي ضمتها عام 1908 فأثارت أزمة دولية. واغتيل ولي العهد النمساوي في سراييفو عام 1914 فاندلعت الحرب العالمية الأولى. وبعد عهد يوغوسلافيا أعلنت استقلالها في مارس 1992، وتلته حرب شهدت إبادة سربرنيتسا.",
            legacy: ["تجاور العمارة العثمانية والنمساوية في سراييفو.", "البوشناق المسلمون من أكبر مكونات البلاد.", "نظام سياسي قائم على ثلاثة شعوب مؤسسة."],
            places: [{ name: "Baščaršija", city: "سراييفو", note: "السوق العثماني القديم" }, { name: "Vijećnica", city: "سراييفو", note: "دار البلدية من العهد النمساوي المجري" }, { name: "Museum of Sarajevo 1878–1918", city: "سراييفو", note: "عند موقع اغتيال ولي العهد" }],
            disputes: ["يوم الاستقلال: 6 مارس 1992 في مصدر، و1 مارس (الاستفتاء) في مصادر أخرى.", EMPIRE], sources: [SRC.berlin, SRC.timeline]
        },
        {
            name: "Bulgaria", ar: "بلغاريا", iso: "bg", continent: "Europe",
            never: "لم تكن بلغاريا مستعمرة وراء البحار، بل جزءًا من الدولة العثمانية قرونًا، ثم إمارة تابعة لها فدولة مستقلة.",
            pressures: [{ power: "ottoman", period: "حتى 1908", type: "حكم إمبراطوري", note: "حكم ذاتي منذ 1878" }],
            period: "لا ينطبق", control: "حكم إمبراطوري قاري", independence: "1878 (حكم ذاتي)، و1908 (استقلال كامل)",
            summary: "أنهى العثمانيون الدولة البلغارية في أواخر القرن الرابع عشر وحكموها قرابة خمسة قرون. وأدت انتفاضة قُمعت بعنف وحرب روسية عثمانية إلى قيام إمارة ذات حكم ذاتي بموجب معاهدة برلين عام 1878. واتحدت مع الروملي الشرقية عام 1885، ثم أعلنت استقلالها الكامل عام 1908. وبعد الحرب العالمية الثانية دخلت في الكتلة السوفيتية.",
            legacy: ["أقلية تركية ومسلمة كبيرة.", "3 مارس العيد الوطني، ويخلد التحرر من الحكم العثماني.", "نصب شكر للجنود الروس في صوفيا."],
            places: [{ name: "Banya Bashi Mosque", city: "صوفيا", note: "مسجد عثماني من القرن السادس عشر" }, { name: "Shipka Memorial", city: "ممر شيبكا", note: "نصب الحرب الروسية العثمانية" }, { name: "Plovdiv Old Town", city: "بلوفديف", note: "بيوت من عهد النهضة القومية" }],
            disputes: [EMPIRE], sources: [SRC.berlin, SRC.timeline]
        },
        {
            name: "North Macedonia", ar: "مقدونيا الشمالية", iso: "mk", continent: "Europe",
            never: "لم تكن مستعمرة، بل ولاية عثمانية أُعيدت إلى الدولة العثمانية في مؤتمر برلين، ثم ضُمت إلى صربيا فيوغوسلافيا.",
            pressures: [{ power: "ottoman", period: "حتى حروب البلقان 1912 – 1913", type: "حكم إمبراطوري", note: "" }],
            period: "لا ينطبق", control: "حكم إمبراطوري قاري", independence: "سبتمبر 1991",
            summary: "بقيت مقدونيا من آخر الأراضي العثمانية في البلقان. أعادها مؤتمر برلين عام 1878 إلى الإدارة العثمانية بعد أن كادت تُضم إلى بلغاريا، فتنازعتها صربيا وبلغاريا واليونان. وتقاسمتها هذه الدول بعد حروب البلقان. وصار الجزء الحالي جمهورية ضمن يوغوسلافيا، ثم استقل في سبتمبر 1991. وغيّرت الدولة اسمها إلى مقدونيا الشمالية عام 2019 بعد تسوية مع اليونان.",
            legacy: ["السوق العثماني في سكوبيه من أكبر أسواق البلقان القديمة.", "أقلية ألبانية كبيرة.", "خلافات تاريخية مع بلغاريا."],
            places: [{ name: "Old Bazaar & Stone Bridge", city: "سكوبيه", note: "معالم عثمانية" }, { name: "Officers' Hall", city: "بيتولا", note: "المدينة التي درس فيها أتاتورك العلوم العسكرية" }],
            disputes: ["يوم الاستقلال: 17 سبتمبر 1991 في مصدر، و8 سبتمبر (الاستفتاء) في مصادر أخرى.", EMPIRE], sources: [SRC.berlin, SRC.timeline]
        },
        {
            name: "Poland", ar: "بولندا", iso: "pl", continent: "Europe",
            never: "لم تكن بولندا مستعمرة وراء البحار، بل دولة قُسمت بين ثلاث إمبراطوريات مجاورة ومُحيت من الخريطة أكثر من قرن.",
            pressures: [{ power: "russia", period: "1772 – 1918", type: "تقسيم وضم", note: "ومملكة بولندا التابعة منذ 1815" }, { power: "germany", period: "1772 – 1918", type: "تقسيم وضم", note: "بروسيا ثم ألمانيا، ثم احتلال نازي في الحرب العالمية الثانية" }, { power: "austria", period: "1772 – 1918", type: "تقسيم وضم", note: "غاليسيا" }],
            period: "لا ينطبق", control: "تقسيم وضم إمبراطوري", independence: "11 نوفمبر 1918",
            summary: "كانت بولندا وليتوانيا من أكبر دول أوروبا، حتى اقتسمتها روسيا وبروسيا والنمسا في ثلاث مراحل: 1772 و1793 و1795. وقمعت روسيا انتفاضات متكررة وفرضت سياسة الترويس، واتبعت بروسيا سياسة الألمنة. واستعادت بولندا استقلالها في خريف 1918 مع انهيار الإمبراطوريات الثلاث. ثم غزتها ألمانيا والاتحاد السوفيتي عام 1939، ودخلت بعد الحرب في النفوذ السوفيتي.",
            legacy: ["11 نوفمبر عيد الاستقلال.", "حدود أُزيحت غربًا بعد 1945.", "اختلاف عمراني بين مناطق التقسيم الثلاث."],
            places: [{ name: "Warsaw Citadel & Museum of Polish History", city: "وارسو", note: "قلعة روسية فيها متاحف وطنية" }, { name: "Warsaw Rising Museum", city: "وارسو", note: "عن الانتفاضة على الاحتلال النازي" }],
            disputes: ["يوم الاستقلال: 11 نوفمبر هو المعتمد، ويرد 7 أكتوبر 1918 تاريخًا لإعلانه.", EMPIRE], sources: [SRC.russiaEvo, SRC.timeline]
        },
        {
            name: "Moldova", ar: "مولدوفا", iso: "md", continent: "Europe",
            never: "لم تُحكم مولدوفا بوصفها مستعمرة وراء البحار، بل ضمّتها روسيا ثم الاتحاد السوفيتي، وكانت قبل ذلك وبين العهدين ضمن محيطها الروماني.",
            pressures: [{ power: "ottoman", period: "حتى 1812", type: "تبعية", note: "ضمن إمارة مولدافيا" }, { power: "russia", period: "1812 – 1991", type: "ضم إمبراطوري ثم حكم سوفيتي", note: "انقطع بين الحربين حين كانت مع رومانيا، وعاد عام 1940" }],
            period: "لا ينطبق", control: "حكم إمبراطوري قاري", independence: "27 أغسطس 1991",
            summary: "كانت البلاد الشطر الشرقي من إمارة مولدافيا التابعة للعثمانيين، ثم أخذته روسيا عام 1812 وسُمي بيسارابيا. واتحدت مع رومانيا بعد الثورة الروسية، ثم انتزعها الاتحاد السوفيتي عام 1940 وأعادها بعد الحرب جمهورية سوفيتية. وأعلنت استقلالها في 27 أغسطس 1991. ولا يزال إقليم ترانسنيستريا خارج سيطرتها، وفيه قوات روسية.",
            legacy: ["نزاع ترانسنيستريا.", "الروسية واسعة الانتشار إلى جانب الرومانية.", "نقاش حول الهوية بين رومانيا وروسيا."],
            places: [{ name: "National Museum of History of Moldova", city: "كيشيناو", note: "العهود الروسية والرومانية والسوفيتية" }, { name: "Soroca Fortress", city: "سوروكا", note: "قلعة إمارة مولدافيا" }],
            disputes: [SOVIET, EMPIRE], sources: [SRC.russiaEvo, SRC.timeline]
        },
        {
            name: "Luxembourg", ar: "لوكسمبورغ", iso: "lu", continent: "Europe",
            never: "لم تُستعمر لوكسمبورغ، بل تعاقبت عليها أسر حاكمة أوروبية، ثم أقرت معاهدة لندن استقلالها.",
            pressures: [{ power: "netherlands", period: "حتى 1890", type: "اتحاد تحت ملك واحد", note: "" }],
            period: "لا ينطبق", control: "اتحاد سلالي", independence: "1839 (معاهدة لندن)",
            summary: "كانت لوكسمبورغ حصنًا تنازعته إسبانيا وفرنسا والنمسا وبروسيا لموقعه. وصارت دوقية كبرى يحكمها ملك هولندا في القرن التاسع عشر، ثم خسرت قسمها الغربي لبلجيكا في معاهدة لندن عام 1839 التي تُعد أساس استقلالها. وانتهى الاتحاد مع التاج الهولندي عام 1890. واحتلتها ألمانيا في الحربين العالميتين.",
            legacy: ["تحصينات المدينة من التراث العالمي.", "ثلاث لغات رسمية: اللوكسمبورغية والفرنسية والألمانية."],
            places: [{ name: "Casemates du Bock", city: "لوكسمبورغ", note: "أنفاق الحصن الذي تعاقبت عليه القوى" }],
            sources: [SRC.timeline]
        },
        {
            name: "Lithuania", ar: "ليتوانيا", iso: "lt", continent: "Europe",
            never: "لم تكن ليتوانيا مستعمرة وراء البحار. ضمّتها الإمبراطورية الروسية في التقسيم الثالث لبولندا، ثم احتلها الاتحاد السوفيتي وضمّها.",
            pressures: [{ power: "russia", period: "1795 – 1918", type: "ضم إمبراطوري", note: "" }, { power: "russia", period: "1940 – 1991", type: "احتلال وضم سوفيتي", note: "قطعه احتلال ألماني بين 1941 و1944" }],
            period: "لا ينطبق", control: "ضم إمبراطوري، ثم احتلال سوفيتي", independence: "1918، واستُعيد في 11 مارس 1990",
            summary: "كانت دوقية ليتوانيا الكبرى دولة واسعة اتحدت مع بولندا، ثم صار معظمها لروسيا عام 1795. ومنعت روسيا الطباعة بالحرف اللاتيني مدة. واستقلت عام 1918، ثم احتلها الاتحاد السوفيتي في يونيو 1940 وضمّها في 3 أغسطس. ورُحّل عشرات الآلاف من أهلها. وكانت أول جمهورية سوفيتية تعلن استعادة استقلالها، في 11 مارس 1990.",
            legacy: ["مبدأ استمرار الدولة وعدم الاعتراف بالضم.", "سياسة خارجية حذرة من روسيا."],
            places: [{ name: "Museum of Occupations and Freedom Fights", city: "فيلنيوس", note: "في مبنى جهاز الأمن السوفيتي السابق" }, { name: "Trakai Castle", city: "تراكاي", note: "قلعة الدوقية الكبرى" }],
            disputes: [BALTIC], sources: [SRC.baltic, SRC.balticBg, SRC.russiaEvo, SRC.timeline]
        },
        {
            name: "Liechtenstein", ar: "ليختنشتاين", iso: "li", continent: "Europe",
            never: "إمارة أوروبية صغيرة ذات سيادة، لم تخضع لاستعمار ولم تكن لها مستعمرات.",
            period: "لا ينطبق", control: "لم تخضع لاستعمار رسمي", independence: "لا ينطبق، والسيادة منذ 1813",
            summary: "نشأت الإمارة من ضم مقاطعتين اشترتهما أسرة ليختنشتاين ضمن الإمبراطورية الرومانية المقدسة. ودخلت اتحاد الراين الذي أقامه نابليون، ثم صارت دولة ذات سيادة بعد حله في 4 نوفمبر 1813. وارتبطت اقتصاديًا بالنمسا، ثم بسويسرا بعد الحرب العالمية الأولى. وحافظت على حيادها في الحربين العالميتين دون احتلال.",
            legacy: ["اتحاد جمركي ونقدي مع سويسرا.", "أسرة حاكمة ما زالت لها صلاحيات واسعة."],
            places: [{ name: "Liechtenstein National Museum", city: "فادوز", note: "تاريخ الإمارة" }, { name: "Gutenberg Castle", city: "بالزرس", note: "قلعة من العصور الوسطى" }],
            sources: [SRC.timeline]
        },
        {
            name: "Latvia", ar: "لاتفيا", iso: "lv", continent: "Europe",
            never: "لم تكن لاتفيا مستعمرة وراء البحار. تعاقب عليها الألمان والبولنديون والسويديون والروس، ثم احتلها الاتحاد السوفيتي وضمّها.",
            pressures: [{ power: "sweden", period: "حتى 1721", type: "حكم إقليمي", note: "ليفونيا" }, { power: "russia", period: "1721 – 1918", type: "ضم إمبراطوري", note: "وضُمت كورلاند عام 1795" }, { power: "russia", period: "1940 – 1991", type: "احتلال وضم سوفيتي", note: "قطعه احتلال ألماني بين 1941 و1944" }],
            period: "لا ينطبق", control: "ضم إمبراطوري، ثم احتلال سوفيتي", independence: "1918، واستُعيد إعلانًا في 4 مايو 1990",
            summary: "حكمت نخبة ألمانية البلاد منذ العصور الوسطى. وكانت دوقية كورلاند الصغيرة، في غرب لاتفيا الحالية، صاحبة محاولات استعمارية في توباغو وغامبيا في القرن السابع عشر. وأخذت روسيا ليفونيا من السويد عام 1721 وكورلاند عام 1795. واستقلت لاتفيا عام 1918، ثم احتلها السوفييت في يونيو 1940 وضمّوها في 5 أغسطس، وأعلنت استعادة استقلالها في 4 مايو 1990.",
            legacy: ["أقلية روسية كبيرة، وقضية من لا جنسية لهم.", "سياسات تعزيز اللغة اللاتفية."],
            places: [{ name: "Museum of the Occupation of Latvia", city: "ريغا", note: "عن الاحتلالين السوفيتي والنازي" }, { name: "Corner House", city: "ريغا", note: "مقر جهاز الأمن السوفيتي السابق" }],
            disputes: [BALTIC], sources: [SRC.baltic, SRC.balticBg, SRC.russiaEvo, SRC.timeline]
        },
        {
            name: "Iceland", ar: "آيسلندا", iso: "is", continent: "Europe",
            colonizers: [{ power: "denmark", period: "حتى 1918", type: "إقليم تابع", note: "حكم ذاتي منذ 1874 وتوسع عام 1904، ثم مملكة ذات سيادة تحت التاج الدنماركي" }],
            period: "حتى 1918", control: "إقليم تابع", independence: "1 ديسمبر 1918 (سيادة)، و17 يونيو 1944 (جمهورية)",
            summary: "استوطن النورديون آيسلندا وأسسوا فيها برلمانًا من أقدم برلمانات العالم. ثم خضعت لملك النرويج، وانتقلت معه إلى التاج الدنماركي، وبقيت للدنمارك بعد معاهدة كيل عام 1814. وعانت من احتكار تجاري فرضته كوبنهاغن. ونالت حكمًا ذاتيًا عام 1874، ثم صارت مملكة ذات سيادة عام 1918، وأُعلنت الجمهورية بعد استفتاء في 17 يونيو 1944 أثناء احتلال ألمانيا للدنمارك.",
            legacy: ["17 يونيو العيد الوطني.", "الدنماركية مادة تُدرس في المدارس.", "استعادة المخطوطات القديمة من كوبنهاغن."],
            places: [{ name: "Þingvellir", city: "جنوب غرب آيسلندا", note: "موقع البرلمان القديم وإعلان الجمهورية" }, { name: "National Museum of Iceland", city: "ريكيافيك", note: "تاريخ البلاد ومنه العهد الدنماركي" }],
            disputes: ["وصف آيسلندا بالمستعمرة موضع خلاف: تدرجها بعض القوائم ضمن المستعمرات الدنماركية، وتعدها أخرى إقليمًا تابعًا داخل المملكة."],
            sources: [SRC.danish, SRC.timeline]
        },
        {
            name: "Montenegro", ar: "الجبل الأسود", iso: "me", continent: "Europe",
            never: "لم يكن مستعمرة. احتفظت مناطقه الجبلية باستقلال فعلي أمام العثمانيين، وحكمت البندقية أجزاء من ساحله.",
            pressures: [{ power: "ottoman", period: "حتى 1878", type: "سيادة اسمية وحكم جزئي", note: "" }, { power: "italy", period: "1941 – 1943", type: "احتلال", note: "" }],
            period: "لا ينطبق", control: "سيادة إمبراطورية جزئية", independence: "13 يوليو 1878 (معاهدة برلين)، و3 يونيو 2006",
            summary: "قاوم الجبل الأسود الحكم العثماني من معاقله الجبلية حول تسيتينيه بقيادة أساقفته الأمراء. واعترفت معاهدة برلين باستقلاله في 13 يوليو 1878، وصار مملكة عام 1910. وانضم بعد الحرب العالمية الأولى إلى الدولة التي صارت يوغوسلافيا. واحتلته إيطاليا بين 1941 و1943. وبقي في اتحاد مع صربيا حتى استعاد استقلاله في 3 يونيو 2006.",
            legacy: ["13 يوليو العيد الوطني.", "طابع بندقي في كوتور وساحلها.", "أقلية مسلمة في الشمال."],
            places: [{ name: "Cetinje", city: "تسيتينيه", note: "العاصمة الملكية القديمة ومتاحفها" }, { name: "Kotor Old Town", city: "كوتور", note: "مدينة من العهد البندقي" }],
            disputes: [EMPIRE], sources: [SRC.berlin, SRC.italianEmp, SRC.timeline]
        },
        {
            name: "Malta", ar: "مالطا", iso: "mt", continent: "Europe",
            colonizers: [{ power: "france", period: "1798 – 1800", type: "احتلال", note: "استولى عليها نابليون من فرسان القديس يوحنا" }, { power: "britain", period: "1800 – 1964", type: "محمية ثم مستعمرة", note: "مستعمرة تابعة للتاج منذ 1813" }],
            period: "1798 – 1964", control: "مستعمرة", independence: "21 سبتمبر 1964",
            summary: "حكم فرسان القديس يوحنا مالطا منذ القرن السادس عشر وصدّوا الحصار العثماني الكبير. ثم أخذها نابليون عام 1798، فثار المالطيون واستعانوا ببريطانيا التي سيطرت على الجزيرة عام 1800 وجعلتها قاعدة بحرية رئيسة في المتوسط. وتعرضت لقصف شديد في الحرب العالمية الثانية. ونالت استقلالها في 21 سبتمبر 1964، ثم صارت جمهورية عام 1974.",
            legacy: ["الإنجليزية لغة رسمية إلى جانب المالطية، ذات الأصل العربي.", "القيادة على اليسار.", "أحواض وحصون بريطانية في الميناء الكبير."],
            places: [{ name: "Fort St Elmo & National War Museum", city: "فاليتا", note: "من عهد الفرسان إلى الحرب العالمية الثانية" }, { name: "Lascaris War Rooms", city: "فاليتا", note: "غرف القيادة البريطانية تحت الأرض" }],
            sources: [SRC.britEvo, SRC.frenchList, SRC.ukList, SRC.timeline]
        },
        {
            name: "Andorra", ar: "أندورا", iso: "ad", continent: "Europe",
            never: "إمارة صغيرة لها أميران مشتركان منذ العصور الوسطى: أسقف أورخيل في إسبانيا، والحاكم الفرنسي. ولم تخضع لاستعمار.",
            pressures: [{ power: "france", period: "حتى 1814", type: "ضم مؤقت", note: "في العهد النابليوني" }],
            period: "لا ينطبق", control: "لم تخضع لاستعمار رسمي", independence: "لا ينطبق، واستعادة وضعها في 1814",
            summary: "نظّمت اتفاقية من العصور الوسطى حكم أندورا بالاشتراك بين أسقف أورخيل وكونت فوا الفرنسي، ثم انتقل حق الكونت إلى ملوك فرنسا فرؤسائها. وضمّتها فرنسا مدة قصيرة في عهد نابليون انتهت عام 1814. وبقيت على حيادها في الحربين العالميتين. وفي أواخر القرن العشرين أقرت دستورًا جعلها إمارة برلمانية ذات سيادة.",
            legacy: ["رئيس فرنسا ما زال أميرًا مشتركًا.", "الكاتالانية هي اللغة الرسمية."],
            places: [{ name: "Casa de la Vall", city: "أندورا لا فيلا", note: "مقر البرلمان التاريخي" }],
            sources: [SRC.timeline]
        },
        {
            name: "Belarus", ar: "بيلاروسيا", iso: "by", continent: "Europe",
            never: "لم تكن بيلاروسيا مستعمرة وراء البحار، بل ضمّتها الإمبراطورية الروسية مع تقسيم بولندا، ثم صارت جمهورية سوفيتية.",
            pressures: [{ power: "russia", period: "1772 – 1991", type: "ضم إمبراطوري ثم حكم سوفيتي", note: "اكتمل الضم عام 1795" }, { power: "germany", period: "الحرب العالمية الثانية", type: "احتلال", note: "" }],
            period: "لا ينطبق", control: "حكم إمبراطوري قاري", independence: "25 أغسطس 1991",
            summary: "كانت أراضي بيلاروسيا جزءًا من دوقية ليتوانيا الكبرى ثم من الاتحاد البولندي الليتواني. وأخذتها روسيا على ثلاث مراحل بين 1772 و1795. وقامت جمهورية سوفيتية بعد الثورة، وضُم إليها الغرب من بولندا عام 1939. وخسرت نسبة كبيرة من سكانها تحت الاحتلال النازي. وأعلنت استقلالها في 25 أغسطس 1991، وبقيت وثيقة الصلة بروسيا.",
            legacy: ["الروسية لغة رسمية وأكثر استعمالًا من البيلاروسية.", "اتحاد سياسي وأمني مع روسيا."],
            places: [{ name: "Great Patriotic War Museum", city: "مينسك", note: "عن الاحتلال النازي" }, { name: "Mir Castle & Nesvizh", city: "غرب البلاد", note: "قصور عهد الاتحاد البولندي الليتواني" }],
            disputes: [SOVIET, EMPIRE], sources: [SRC.russiaEvo, SRC.timeline]
        },
        {
            name: "Russia", ar: "روسيا", iso: "ru", continent: "Europe",
            never: "لم تخضع روسيا في العصر الحديث لاستعمار، بل توسعت برًا في سيبيريا وآسيا الوسطى والقوقاز حتى صارت من أكبر الإمبراطوريات.",
            period: "1582 – 1991 (بوصفها قوة توسعية)", control: "دولة مستعمِرة (توسع بري)", independence: "لا ينطبق، والاتحاد الروسي منذ ديسمبر 1991",
            summary: "بدأ التوسع الروسي في سيبيريا عام 1582 وبلغ المحيط الهادئ خلال عقود، ووصل إلى ألاسكا التي بيعت للولايات المتحدة عام 1867. وضمّت روسيا في القرنين الثامن عشر والتاسع عشر أراضي البلطيق وبولندا وفنلندا والقوقاز وآسيا الوسطى. وأعاد الاتحاد السوفيتي معظم هذه الأراضي بعد الثورة، ثم تفكك في ديسمبر 1991 إلى خمس عشرة دولة.",
            legacy: ["الروسية لغة تواصل في الجمهوريات السابقة.", "شعوب أصلية وقوميات كثيرة داخل الاتحاد الروسي.", "نزاعات مع دول الجوار مرتبطة بإرث الإمبراطورية."],
            places: [{ name: "Russian Ethnographic Museum", city: "سانت بطرسبرغ", note: "شعوب الإمبراطورية" }, { name: "Kunstkamera", city: "سانت بطرسبرغ", note: "مقتنيات من البعثات الروسية" }],
            coloniesNote: "التواريخ هي فترة الضم أو الحماية. وانقطعت في بعضها باستقلال قصير بعد 1918.",
            colonies: [{ region: "آسيا الوسطى والقوقاز", items: [{ ar: "كازاخستان", end: "1731 – 1991", note: "", name: "Kazakhstan" }, { ar: "أوزبكستان", end: "1865 – 1991", note: "", name: "Uzbekistan" }, { ar: "قيرغيزستان", end: "1862 – 1991", note: "", name: "Kyrgyzstan" }, { ar: "طاجيكستان", end: "1866 – 1991", note: "", name: "Tajikistan" }, { ar: "تركمانستان", end: "حتى 1991", note: "" }, { ar: "جورجيا", end: "1801 – 1991", note: "", name: "Georgia" }, { ar: "أذربيجان", end: "1806 – 1991", note: "", name: "Azerbaijan" }, { ar: "أرمينيا", end: "1828 – 1991", note: "", name: "Armenia" }] },
                { region: "أوروبا", items: [{ ar: "إستونيا", end: "1721 – 1918", note: "ثم 1940 – 1991", name: "Estonia" }, { ar: "لاتفيا", end: "1721 – 1918", note: "ثم 1940 – 1991", name: "Latvia" }, { ar: "ليتوانيا", end: "1795 – 1918", note: "ثم 1940 – 1991", name: "Lithuania" }, { ar: "بيلاروسيا", end: "1772 – 1991", note: "", name: "Belarus" }, { ar: "مولدوفا", end: "1812 – 1991", note: "", name: "Moldova" }, { ar: "فنلندا", end: "1809 – 1917", note: "", name: "Finland" }, { ar: "بولندا", end: "1772 – 1918", note: "", name: "Poland" }, { ar: "أوكرانيا", end: "حتى 1991", note: "" }] },
                { region: "أمريكا الشمالية", items: [{ ar: "ألاسكا", end: "1799 – 1867", note: "", name: "United States" }] }],
            disputes: [EMPIRE, SOVIET, "القرم والأقاليم الأوكرانية: ضمّت روسيا القرم عام 2014 وأعلنت ضم أربع مقاطعات عام 2022. وتعدّ روسيا ذلك قانونيًا، ولا تعترف به أوكرانيا ومعظم الدول."],
            sources: [SRC.russiaEvo, SRC.centralAsia, SRC.caucasus, SRC.timeline]
        },
        {
            name: "Romania", ar: "رومانيا", iso: "ro", continent: "Europe",
            never: "لم تكن رومانيا مستعمرة. كانت إمارتا الأفلاق ومولدافيا تابعتين للعثمانيين مع حكم محلي، وكانت ترانسيلفانيا ضمن هابسبورغ.",
            pressures: [{ power: "ottoman", period: "حتى 1877", type: "تبعية", note: "الأفلاق ومولدافيا" }, { power: "austria", period: "حتى 1918", type: "حكم إمبراطوري", note: "ترانسيلفانيا" }],
            period: "لا ينطبق", control: "تبعية إمبراطورية", independence: "1877 (إعلان)، و13 يوليو 1878 (اعتراف)",
            summary: "دفعت إمارتا الأفلاق ومولدافيا الجزية للعثمانيين قرونًا مع بقاء أمراء مسيحيين على حكمهما، وتدخلت روسيا في شؤونهما كثيرًا. واتحدت الإمارتان في 24 يناير 1859. وانتهت التبعية عام 1877، ثم اعترفت معاهدة برلين بالاستقلال عام 1878، وقامت المملكة عام 1881. وانضمت ترانسيلفانيا بعد الحرب العالمية الأولى، ثم دخلت البلاد في النفوذ السوفيتي بعد الثانية.",
            legacy: ["أقلية مجرية في ترانسيلفانيا.", "كلمات تركية ويونانية في اللغة.", "علاقة خاصة مع مولدوفا."],
            places: [{ name: "National Museum of Romanian History", city: "بوخارست", note: "من الإمارات إلى الدولة الحديثة" }, { name: "Bran Castle", city: "براشوف", note: "قلعة حدودية بين ترانسيلفانيا والأفلاق" }],
            disputes: [EMPIRE], sources: [SRC.berlin, SRC.timeline]
        },
        {
            name: "Estonia", ar: "إستونيا", iso: "ee", continent: "Europe",
            never: "لم تكن إستونيا مستعمرة وراء البحار. تعاقب عليها الدنماركيون والألمان والسويديون ثم الروس، ثم احتلها الاتحاد السوفيتي وضمّها.",
            pressures: [{ power: "sweden", period: "حتى 1721", type: "حكم إقليمي", note: "" }, { power: "russia", period: "1721 – 1918", type: "ضم إمبراطوري", note: "بمعاهدة نيستاد" }, { power: "russia", period: "1940 – 1991", type: "احتلال وضم سوفيتي", note: "قطعه احتلال ألماني بين 1941 و1944" }],
            period: "لا ينطبق", control: "ضم إمبراطوري، ثم احتلال سوفيتي", independence: "1918، واستُعيد عام 1991",
            summary: "سيطرت طبقة ملاك ألمانية على البلاد منذ العصور الوسطى، تحت سيادة قوى متعاقبة. وأخذتها روسيا من السويد عام 1721 بعد حرب الشمال الكبرى. واستقلت عام 1918 وثبّتت استقلالها بحرب. ثم احتلها السوفييت في يونيو 1940 وضمّوها في 6 أغسطس، ورحّلوا آلافًا من أهلها. وساهمت «الثورة الغنائية» السلمية في استعادة الاستقلال عام 1991.",
            legacy: ["أقلية روسية كبيرة، خاصة في الشمال الشرقي.", "مبدأ استمرار الدولة قانونيًا منذ 1918."],
            places: [{ name: "Vabamu Museum of Occupations and Freedom", city: "تالين", note: "عن الاحتلالات واستعادة الحرية" }, { name: "Seaplane Harbour", city: "تالين", note: "ميناء من العهد القيصري، وهو متحف بحري" }],
            disputes: [BALTIC], sources: [SRC.baltic, SRC.balticBg, SRC.russiaEvo, SRC.timeline]
        },
        {
            name: "Cyprus", ar: "قبرص", iso: "cy", continent: "Europe",
            colonizers: [{ power: "britain", period: "1878 – 1960", type: "إدارة ثم مستعمرة", note: "ضم عام 1914، ومستعمرة تابعة للتاج منذ 1925" }],
            period: "1878 – 1960", control: "مستعمرة", independence: "16 أغسطس 1960",
            summary: "تولت بريطانيا إدارة قبرص عام 1878 مع بقاء السيادة الاسمية للعثمانيين، ثم ضمتها عام 1914 عند دخولهم الحرب ضدها، وجعلتها مستعمرة عام 1925. وقاد القبارصة اليونانيون كفاحًا مسلحًا في الخمسينيات مطالبين بالاتحاد مع اليونان. واستقلت في 16 أغسطس 1960 بضمانة بريطانيا واليونان وتركيا، مع احتفاظ بريطانيا بقاعدتين ذواتي سيادة.",
            legacy: ["قاعدتا أكروتيري وديكيليا البريطانيتان.", "القيادة على اليسار وانتشار الإنجليزية.", "انقسام الجزيرة منذ 1974."],
            places: [{ name: "Imprisoned Graves", city: "نيقوسيا", note: "قبور من أعدمهم البريطانيون في الخمسينيات" }, { name: "National Struggle Museum", city: "نيقوسيا", note: "عن الكفاح ضد الحكم البريطاني" }, { name: "Büyük Han", city: "شمال نيقوسيا", note: "خان عثماني من القرن السادس عشر" }],
            disputes: ["العهد العثماني السابق (حتى 1878) لم يُدرج ضمن الاستعمار الأوروبي الحديث.", "أحداث 1974: تصفها جمهورية قبرص بالغزو، وتصفها تركيا بعملية سلام. ولا يعترف بجمهورية شمال قبرص سوى تركيا."],
            sources: [SRC.britEvo, SRC.ukList, SRC.timeline]
        },
        {
            name: "Switzerland", ar: "سويسرا", iso: "ch", continent: "Europe",
            never: "اتحاد مستقل منذ قرون، لم يُستعمر ولم تكن له مستعمرات رسمية، وإن شارك سويسريون في تجارة الرقيق والاستعمار أفرادًا وشركات.",
            pressures: [{ power: "france", period: "مطلع القرن التاسع عشر", type: "نفوذ واحتلال", note: "في العهد النابليوني" }],
            period: "لا ينطبق", control: "لم تخضع لاستعمار رسمي", independence: "لا ينطبق، والاعتراف بسيادتها في صلح وستفاليا",
            summary: "نشأ الاتحاد السويسري من تحالف كانتونات في العصور الوسطى، وأُقر خروجه من الإمبراطورية الرومانية المقدسة في صلح وستفاليا منتصف القرن السابع عشر. واحتلته فرنسا مدة في عهد نابليون، ثم اعترفت القوى الأوروبية بحياده الدائم. ولم تملك سويسرا مستعمرات، لكن أبحاثًا حديثة كشفت دور تجار وعلماء ومرتزقة سويسريين في الاقتصاد الاستعماري.",
            legacy: ["الحياد الدائم.", "مراجعة المتاحف السويسرية أصول مقتنياتها."],
            places: [{ name: "Landesmuseum", city: "زيورخ", note: "المتحف الوطني، وقد عرض دور سويسرا في الاستعمار" }, { name: "Museum Rietberg", city: "زيورخ", note: "فنون من آسيا وأفريقيا وبحث في مصادرها" }],
            sources: [SRC.timeline]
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
