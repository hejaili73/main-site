/* =====================================================================
   بيانات «كرة القدم»: الأندية والبطولات  ·  football.html  ·  hejaili.com
   ---------------------------------------------------------------------
   الملفات:
     football-numbers.js      كل رقم يتغير كل موسم. وفي أوله خطوات التحديث الصيفي
     football-data.js         هذا الملف: تعريف الأندية وأسماء البطولات، وحساب السجلات
     football-clubs-<..>.js   قصة كل نادٍ. تُحمّل عند فتح بطاقته
     football-comps.js        البطولات · football-teams.js المنتخبات · football-saudi.js الدوري السعودي · football-stories.js القصص

   نادٍ جديد: سطر في CLUBS هنا، وكائن في ملف قصص منطقته (حقوله مشروحة أول football-clubs-sa.js)، وملعبه وبطولاته في football-numbers.js.
     [ المعرّف, الاسم القصير, الاسم الكامل, الاسم بالإنجليزية, الدولة من NATIONS, المدينة, سنة التأسيس, ملعبه من STADIUMS أو [عرض، طول], القميص, موقعه الرسمي ]
     القميص: [ النقش, اللون الأول, اللون الثاني, لون السروال ].  النقوش: solid سادة · stripes أقلام · hoops أشرطة عرضية · halves نصفان · sash وشاح مائل · band شريط على الصدر · sleeves أكمام بلون آخر
     والقميص رسم مبسط من عندنا، بلا شعار ولا راعٍ: الشعارات علامات محمية والمستودع عام. والشعار يوصف بالكلمات.
   ===================================================================== */
window.FB = {
    NATIONS: {
        sa: ['السعودية', 'sa'], es: ['إسبانيا', 'eu'], en: ['إنجلترا', 'eu'], it: ['إيطاليا', 'eu'], de: ['ألمانيا', 'eu'], fr: ['فرنسا', 'eu'], nl: ['هولندا', 'eu'], pt: ['البرتغال', 'eu'], sco: ['اسكتلندا', 'eu'], tr: ['تركيا', 'eu'],
        eg: ['مصر', 'ar'], tn: ['تونس', 'ar'], ma: ['المغرب', 'ar'], ae: ['الإمارات', 'ar'], qa: ['قطر', 'ar'], kw: ['الكويت', 'ar'], arg: ['الأرجنتين', 'am'], br: ['البرازيل', 'am'], uy: ['أوروغواي', 'am']
    },
    REGIONS: { sa: 'السعودية', eu: 'أوروبا', ar: 'العرب', am: 'أمريكا الجنوبية' },
    FILE: { sa: 'football-clubs-sa.js', es: 'football-clubs-es.js', en: 'football-clubs-en.js', it: 'football-clubs-itdefr.js', de: 'football-clubs-itdefr.js', fr: 'football-clubs-itdefr.js', nl: 'football-clubs-europe.js', pt: 'football-clubs-europe.js', sco: 'football-clubs-europe.js', tr: 'football-clubs-europe.js', eg: 'football-clubs-arab.js', tn: 'football-clubs-arab.js', ma: 'football-clubs-arab.js', ae: 'football-clubs-arab.js', qa: 'football-clubs-arab.js', kw: 'football-clubs-arab.js', arg: 'football-clubs-america.js', br: 'football-clubs-america.js', uy: 'football-clubs-america.js' },

    CLUBS: [
        ['hilal', 'الهلال', 'نادي الهلال السعودي', 'Al-Hilal', 'sa', 'الرياض', 1957, 'kingdom-arena', ['solid', '#1c4fa1', '#ffffff', '#1c4fa1'], 'https://www.alhilal.com'],
        ['nassr', 'النصر', 'نادي النصر السعودي', 'Al-Nassr', 'sa', 'الرياض', 1955, 'awwal', ['solid', '#f7d417', '#1b3f8f', '#1b3f8f'], 'https://www.alnassr.sa'],
        ['ahli', 'الأهلي', 'النادي الأهلي السعودي', 'Al-Ahli', 'sa', 'جدة', 1937, 'alinma', ['sleeves', '#0b7a43', '#ffffff', '#ffffff'], 'https://www.alahlisaudifc.com'],
        ['ittihad', 'الاتحاد', 'نادي الاتحاد العربي السعودي', 'Al-Ittihad', 'sa', 'جدة', 1927, 'alinma', ['stripes', '#f6c915', '#17171a', '#17171a'], 'https://www.ittihadclub.sa'],
        ['qadsiah', 'القادسية', 'نادي القادسية السعودي', 'Al-Qadsiah', 'sa', 'الخبر', 1967, [26.283, 50.2], ['halves', '#d0202e', '#f4c20d', '#d0202e'], ''],
        ['taawoun', 'التعاون', 'نادي التعاون السعودي', 'Al-Taawoun', 'sa', 'بريدة', 1956, 'abdullah-buraidah', ['solid', '#f5c400', '#1d3c8a', '#1d3c8a'], ''],
        ['neom', 'نيوم', 'نادي نيوم الرياضي', 'NEOM SC', 'sa', 'تبوك', 1965, [28.383, 36.566], null, ''],
        ['ettifaq', 'الاتفاق', 'نادي الاتفاق السعودي', 'Al-Ettifaq', 'sa', 'الدمام', 1945, [26.43, 50.1], ['sleeves', '#0a7d3c', '#c8202f', '#ffffff'], ''],
        ['hazem', 'الحزم', 'نادي الحزم السعودي', 'Al-Hazem', 'sa', 'الرس', 1957, [25.87, 43.5], ['sleeves', '#c8202f', '#f4c20d', '#1d3c8a'], ''],
        ['fayha', 'الفيحاء', 'نادي الفيحاء السعودي', 'Al-Fayha', 'sa', 'المجمعة', 1954, [25.9, 45.36], ['sleeves', '#f28a1c', '#1d4fa3', '#1d4fa3'], ''],
        ['fateh', 'الفتح', 'نادي الفتح السعودي', 'Al-Fateh', 'sa', 'المبرز بالأحساء', 1958, [25.42, 49.59], ['halves', '#0d8a4a', '#1f5fb5', '#ffffff'], ''],
        ['khaleej', 'الخليج', 'نادي الخليج السعودي', 'Al-Khaleej', 'sa', 'سيهات', 1945, [26.48, 50.04], ['sleeves', '#f5c400', '#0b7a43', '#0b7a43'], ''],
        ['shabab', 'الشباب', 'نادي الشباب السعودي', 'Al-Shabab', 'sa', 'الرياض', 1947, [24.76, 46.63], ['sleeves', '#ffffff', '#17171a', '#17171a'], ''],
        ['kholood', 'الخلود', 'نادي الخلود السعودي', 'Al-Kholood', 'sa', 'الرس', 1970, [25.86, 43.49], null, ''],
        ['riyadh', 'الرياض', 'نادي الرياض السعودي', 'Al-Riyadh', 'sa', 'الرياض', 1954, [24.62, 46.7], ['stripes', '#c8202f', '#17171a', '#17171a'], ''],
        ['abha', 'أبها', 'نادي أبها السعودي', 'Abha', 'sa', 'أبها', 1966, 'sultan-abha', ['sleeves', '#2f76c9', '#ffffff', '#ffffff'], ''],
        ['faisaly', 'الفيصلي', 'نادي الفيصلي السعودي', 'Al-Faisaly', 'sa', 'حرمة', 1954, [25.93, 45.34], ['solid', '#7c1f35', '#ffffff', '#ffffff'], ''],
        ['diriyah', 'الدرعية', 'نادي الدرعية السعودي', 'Al-Diriyah', 'sa', 'الدرعية', 1976, 'awwal', null, ''],
        ['wehda', 'الوحدة', 'نادي الوحدة السعودي', 'Al-Wehda', 'sa', 'مكة المكرمة', 1945, [21.39, 39.77], ['stripes', '#c8202f', '#ffffff', '#ffffff'], ''],

        ['real-madrid', 'ريال مدريد', 'ريال مدريد', 'Real Madrid CF', 'es', 'مدريد', 1902, 'bernabeu', ['solid', '#ffffff', '#d4b04c', '#ffffff'], 'https://www.realmadrid.com'],
        ['barcelona', 'برشلونة', 'نادي برشلونة', 'FC Barcelona', 'es', 'برشلونة', 1899, 'camp-nou', ['stripes', '#a5123b', '#1b3f8f', '#1b3f8f'], 'https://www.fcbarcelona.com'],
        ['atletico', 'أتلتيكو مدريد', 'أتلتيكو مدريد', 'Atlético de Madrid', 'es', 'مدريد', 1903, 'metropolitano', ['stripes', '#cc1f2f', '#ffffff', '#24418e'], 'https://www.atleticodemadrid.com'],
        ['athletic', 'أتلتيك بلباو', 'نادي أتلتيك', 'Athletic Club', 'es', 'بلباو', 1898, 'san-mames', ['stripes', '#d61f2c', '#ffffff', '#17171a'], 'https://www.athletic-club.eus'],
        ['sevilla', 'إشبيلية', 'نادي إشبيلية', 'Sevilla FC', 'es', 'إشبيلية', 1890, 'pizjuan', ['solid', '#ffffff', '#cc1f2f', '#ffffff'], 'https://www.sevillafc.es'],
        ['valencia', 'فالنسيا', 'نادي فالنسيا', 'Valencia CF', 'es', 'فالنسيا', 1919, 'mestalla', ['solid', '#ffffff', '#17171a', '#17171a'], 'https://www.valenciacf.com'],
        ['sociedad', 'ريال سوسيداد', 'ريال سوسيداد', 'Real Sociedad', 'es', 'سان سيباستيان', 1909, 'anoeta', ['stripes', '#1f62b8', '#ffffff', '#ffffff'], 'https://www.realsociedad.eus'],
        ['betis', 'ريال بيتيس', 'ريال بيتيس بالومبيه', 'Real Betis', 'es', 'إشبيلية', 1907, 'villamarin', ['stripes', '#0d9350', '#ffffff', '#ffffff'], 'https://www.realbetisbalompie.es'],

        ['man-united', 'مانشستر يونايتد', 'مانشستر يونايتد', 'Manchester United', 'en', 'مانشستر', 1878, 'old-trafford', ['solid', '#d3182b', '#17171a', '#ffffff'], 'https://www.manutd.com'],
        ['liverpool', 'ليفربول', 'ليفربول', 'Liverpool FC', 'en', 'ليفربول', 1892, 'anfield', ['solid', '#c8102e', '#ffffff', '#c8102e'], 'https://www.liverpoolfc.com'],
        ['arsenal', 'أرسنال', 'أرسنال', 'Arsenal FC', 'en', 'لندن', 1886, 'emirates', ['sleeves', '#db1427', '#ffffff', '#ffffff'], 'https://www.arsenal.com'],
        ['chelsea', 'تشيلسي', 'تشيلسي', 'Chelsea FC', 'en', 'لندن', 1905, 'stamford', ['solid', '#1a4aa5', '#ffffff', '#1a4aa5'], 'https://www.chelseafc.com'],
        ['man-city', 'مانشستر سيتي', 'مانشستر سيتي', 'Manchester City', 'en', 'مانشستر', 1880, 'etihad', ['solid', '#83bde8', '#ffffff', '#ffffff'], 'https://www.mancity.com'],
        ['tottenham', 'توتنهام', 'توتنهام هوتسبير', 'Tottenham Hotspur', 'en', 'لندن', 1882, 'spurs-stadium', ['solid', '#ffffff', '#14204a', '#14204a'], 'https://www.tottenhamhotspur.com'],
        ['newcastle', 'نيوكاسل', 'نيوكاسل يونايتد', 'Newcastle United', 'en', 'نيوكاسل', 1892, 'st-james', ['stripes', '#17171a', '#ffffff', '#17171a'], 'https://www.newcastleunited.com'],
        ['villa', 'أستون فيلا', 'أستون فيلا', 'Aston Villa', 'en', 'برمنغهام', 1874, 'villa-park', ['sleeves', '#7a1433', '#94c8ea', '#ffffff'], 'https://www.avfc.co.uk'],
        ['everton', 'إيفرتون', 'إيفرتون', 'Everton FC', 'en', 'ليفربول', 1878, 'hill-dickinson', ['solid', '#1f3f9b', '#ffffff', '#ffffff'], 'https://www.evertonfc.com'],
        ['forest', 'نوتنغهام فورست', 'نوتنغهام فورست', 'Nottingham Forest', 'en', 'نوتنغهام', 1865, 'city-ground', ['solid', '#d4182c', '#ffffff', '#ffffff'], 'https://www.nottinghamforest.co.uk'],

        ['juventus', 'يوفنتوس', 'يوفنتوس', 'Juventus', 'it', 'تورينو', 1897, 'allianz-turin', ['stripes', '#17171a', '#ffffff', '#ffffff'], 'https://www.juventus.com'],
        ['milan', 'ميلان', 'إيه سي ميلان', 'AC Milan', 'it', 'ميلانو', 1899, 'san-siro', ['stripes', '#c4152b', '#17171a', '#ffffff'], 'https://www.acmilan.com'],
        ['inter', 'إنتر', 'إنترناسيونالي ميلانو', 'Inter Milan', 'it', 'ميلانو', 1908, 'san-siro', ['stripes', '#1550a8', '#17171a', '#17171a'], 'https://www.inter.it'],
        ['roma', 'روما', 'روما', 'AS Roma', 'it', 'روما', 1927, 'olimpico-roma', ['solid', '#8c1d2f', '#f0a51e', '#ffffff'], 'https://www.asroma.com'],
        ['napoli', 'نابولي', 'نابولي', 'SSC Napoli', 'it', 'نابولي', 1926, 'maradona', ['solid', '#1fa0dc', '#ffffff', '#ffffff'], 'https://www.sscnapoli.it'],
        ['lazio', 'لاتسيو', 'لاتسيو', 'SS Lazio', 'it', 'روما', 1900, 'olimpico-roma', ['solid', '#9fd3f0', '#ffffff', '#ffffff'], 'https://www.sslazio.it'],
        ['bayern', 'بايرن ميونخ', 'بايرن ميونخ', 'FC Bayern München', 'de', 'ميونخ', 1900, 'allianz-munich', ['solid', '#d51330', '#ffffff', '#d51330'], 'https://fcbayern.com'],
        ['dortmund', 'بوروسيا دورتموند', 'بوروسيا دورتموند', 'Borussia Dortmund', 'de', 'دورتموند', 1909, 'westfalen', ['sleeves', '#fbe122', '#17171a', '#17171a'], 'https://www.bvb.de'],
        ['leverkusen', 'باير ليفركوزن', 'باير 04 ليفركوزن', 'Bayer 04 Leverkusen', 'de', 'ليفركوزن', 1904, 'bayarena', ['stripes', '#d8202c', '#17171a', '#17171a'], 'https://www.bayer04.de'],
        ['psg', 'باريس سان جيرمان', 'باريس سان جيرمان', 'Paris Saint-Germain', 'fr', 'باريس', 1970, 'parc', ['band', '#15305f', '#d8202c', '#15305f'], 'https://www.psg.fr'],
        ['marseille', 'مرسيليا', 'أولمبيك مرسيليا', 'Olympique de Marseille', 'fr', 'مرسيليا', 1899, 'velodrome', ['solid', '#ffffff', '#33a3dc', '#ffffff'], 'https://www.om.fr'],
        ['lyon', 'ليون', 'أولمبيك ليون', 'Olympique Lyonnais', 'fr', 'ليون', 1950, 'groupama-lyon', ['solid', '#ffffff', '#1c3f94', '#ffffff'], 'https://www.ol.fr'],

        ['ajax', 'أياكس', 'أياكس أمستردام', 'AFC Ajax', 'nl', 'أمستردام', 1900, 'arena', ['centre', '#ffffff', '#d2122e', '#ffffff'], 'https://www.ajax.nl'],
        ['porto', 'بورتو', 'نادي بورتو', 'FC Porto', 'pt', 'بورتو', 1893, 'dragao', ['stripes', '#1d4fa3', '#ffffff', '#1d4fa3'], 'https://www.fcporto.pt'],
        ['benfica', 'بنفيكا', 'سبورت لشبونة وبنفيكا', 'SL Benfica', 'pt', 'لشبونة', 1904, 'luz', ['solid', '#dd1c2e', '#ffffff', '#ffffff'], 'https://www.slbenfica.pt'],
        ['sporting', 'سبورتنغ', 'سبورتنغ كلوبي دي برتغال', 'Sporting CP', 'pt', 'لشبونة', 1906, 'alvalade', ['hoops', '#0b7a47', '#ffffff', '#17171a'], 'https://www.sporting.pt'],
        ['celtic', 'سلتيك', 'سلتيك', 'Celtic FC', 'sco', 'غلاسكو', 1887, 'celtic-park', ['hoops', '#12904a', '#ffffff', '#ffffff'], 'https://www.celticfc.com'],
        ['rangers', 'رينجرز', 'رينجرز', 'Rangers FC', 'sco', 'غلاسكو', 1872, 'ibrox', ['solid', '#1c4fa8', '#ffffff', '#ffffff'], 'https://www.rangers.co.uk'],
        ['galatasaray', 'غلطة سراي', 'غلطة سراي', 'Galatasaray', 'tr', 'إسطنبول', 1905, 'rams', ['halves', '#a5192e', '#f7a81b', '#a5192e'], 'https://www.galatasaray.org'],
        ['fenerbahce', 'فنربخشة', 'فنربخشة', 'Fenerbahçe', 'tr', 'إسطنبول', 1907, 'saracoglu', ['stripes', '#17275c', '#f9e01f', '#ffffff'], 'https://www.fenerbahce.org'],

        ['ahly', 'الأهلي المصري', 'النادي الأهلي للرياضة البدنية', 'Al Ahly', 'eg', 'القاهرة', 1907, 'cairo-stadium', ['solid', '#d3152c', '#ffffff', '#ffffff'], 'https://www.alahlyegypt.com'],
        ['zamalek', 'الزمالك', 'نادي الزمالك للألعاب الرياضية', 'Zamalek', 'eg', 'الجيزة', 1911, 'cairo-stadium', ['band2', '#ffffff', '#d3152c', '#ffffff'], 'https://www.zamalek.sc'],
        ['esperance', 'الترجي', 'الترجي الرياضي التونسي', 'Espérance de Tunis', 'tn', 'تونس', 1919, 'rades', ['stripes', '#d8202c', '#f7c81c', '#d8202c'], ''],
        ['raja', 'الرجاء', 'نادي الرجاء الرياضي', 'Raja CA', 'ma', 'الدار البيضاء', 1949, 'mohammed-v', ['solid', '#0d8f47', '#ffffff', '#0d8f47'], ''],
        ['wydad', 'الوداد', 'نادي الوداد الرياضي', 'Wydad AC', 'ma', 'الدار البيضاء', 1937, 'mohammed-v', ['band2', '#d3152c', '#ffffff', '#d3152c'], ''],
        ['al-ain', 'العين', 'نادي العين الرياضي الثقافي', 'Al Ain', 'ae', 'العين', 1968, 'hazza', ['solid', '#5b2a86', '#ffffff', '#5b2a86'], 'https://www.alainclub.ae'],
        ['al-sadd', 'السد', 'نادي السد الرياضي', 'Al Sadd', 'qa', 'الدوحة', 1969, 'jassim-sadd', ['solid', '#ffffff', '#17171a', '#17171a'], 'https://www.al-saddclub.com'],
        ['arabi-kw', 'العربي الكويتي', 'النادي العربي الرياضي', 'Al-Arabi SC', 'kw', 'المنصورية', 1960, 'sabah-salem', ['solid', '#0d8f47', '#ffffff', '#ffffff'], ''],
        ['qadsia-kw', 'القادسية الكويتي', 'نادي القادسية الرياضي', 'Qadsia SC', 'kw', 'حولي', 1960, 'hamad-qadsia', ['solid', '#f7d417', '#17171a', '#f7d417'], ''],

        ['boca', 'بوكا جونيورز', 'أتلتيكو بوكا جونيورز', 'Boca Juniors', 'arg', 'بوينس آيرس', 1905, 'bombonera', ['band', '#14316f', '#f5c518', '#14316f'], 'https://www.bocajuniors.com.ar'],
        ['river', 'ريفر بليت', 'أتلتيكو ريفر بليت', 'River Plate', 'arg', 'بوينس آيرس', 1901, 'monumental', ['sash', '#ffffff', '#d8202c', '#17171a'], 'https://www.cariverplate.com.ar'],
        ['independiente', 'إندبندينتي', 'أتلتيكو إندبندينتي', 'Independiente', 'arg', 'أفيجانيدا', 1905, 'avellaneda', ['solid', '#d8202c', '#ffffff', '#1c3f94'], 'https://www.clubaindependiente.com.ar'],
        ['santos', 'سانتوس', 'سانتوس', 'Santos FC', 'br', 'سانتوس', 1912, 'belmiro', ['solid', '#ffffff', '#17171a', '#ffffff'], 'https://www.santosfc.com.br'],
        ['flamengo', 'فلامنغو', 'ريغاتاس دو فلامنغو', 'CR Flamengo', 'br', 'ريو دي جانيرو', 1895, 'maracana', ['hoops', '#c8142b', '#17171a', '#ffffff'], 'https://www.flamengo.com.br'],
        ['sao-paulo', 'ساو باولو', 'ساو باولو', 'São Paulo FC', 'br', 'ساو باولو', 1930, 'morumbi', ['band3', '#ffffff', '#d8202c', '#ffffff'], 'https://www.saopaulofc.net'],
        ['palmeiras', 'بالميراس', 'سوسيداد إسبورتيفا بالميراس', 'SE Palmeiras', 'br', 'ساو باولو', 1914, 'allianz-parque', ['solid', '#0a6b41', '#ffffff', '#ffffff'], 'https://www.palmeiras.com.br'],
        ['penarol', 'بينيارول', 'أتلتيكو بينيارول', 'Peñarol', 'uy', 'مونتيفيديو', 1891, 'campeon-siglo', ['stripes', '#f4c20d', '#17171a', '#17171a'], 'https://www.penarol.org']
    ].map(c => ({ id: c[0], ar: c[1], full: c[2], en: c[3], na: c[4], city: c[5], y: c[6], st: typeof c[7] === 'string' ? c[7] : '', at: Array.isArray(c[7]) ? c[7] : null, kit: c[8], site: c[9] })),

    // أسماء البطولات في جدول النادي، وترتيبها. [الاسم, النوع]  cont قارية وعالمية، lg دوري، cup كأس، sup سوبر، reg إقليمية
    HON: {
        ucl: ['دوري أبطال أوروبا وكأس أوروبا للأندية', 'cont'], uel: ['الدوري الأوروبي وكأس الاتحاد الأوروبي', 'cont'], cwcup: ['كأس الكؤوس الأوروبية', 'cont'], uecl: ['دوري المؤتمر الأوروبي', 'cont'], usc: ['السوبر الأوروبي', 'cont'], fairs: ['كأس المعارض', 'cont'],
        acl: ['دوري أبطال آسيا وكأس آسيا للأندية الأبطال', 'cont'], acwc: ['كأس الكؤوس الآسيوية', 'cont'], asc: ['السوبر الآسيوي', 'cont'], afc_cup: ['كأس الاتحاد الآسيوي', 'cont'], arabcl: ['بطولة الأندية العربية', 'cont'], gulfcl: ['بطولة الأندية الخليجية', 'cont'], caf: ['دوري أبطال أفريقيا', 'cont'], caf_conf: ['كأس الكونفدرالية الأفريقية', 'cont'], caf_cwc: ['كأس الكؤوس الأفريقية', 'cont'], caf_cup: ['كأس الاتحاد الأفريقي', 'cont'], caf_super: ['السوبر الأفريقي', 'cont'], lib: ['كأس ليبرتادوريس', 'cont'], sudam: ['كأس سودأمريكانا', 'cont'],
        cwc: ['كأس العالم للأندية', 'cont'], ficup: ['كأس الإنتركونتيننتال (منذ 2024م)', 'cont'], icup: ['كأس الإنتركونتيننتال القديمة (1960–2004م)', 'cont'],
        spl: ['الدوري السعودي', 'lg'], king: ['كأس الملك', 'cup'], cpc: ['كأس ولي العهد', 'cup'], ssc: ['السوبر السعودي', 'sup'],
        esp: ['الدوري الإسباني', 'lg'], copa_rey: ['كأس ملك إسبانيا', 'cup'], supercopa: ['السوبر الإسباني', 'sup'], liga_cup: ['كأس الدوري الإسباني', 'cup'],
        eng: ['الدوري الإنجليزي', 'lg'], fa: ['كأس الاتحاد الإنجليزي', 'cup'], efl: ['كأس الرابطة الإنجليزية', 'cup'], shield: ['الدرع الخيرية', 'sup'],
        ita: ['الدوري الإيطالي', 'lg'], coppa: ['كأس إيطاليا', 'cup'], supercoppa: ['السوبر الإيطالي', 'sup'],
        ger: ['بطولة ألمانيا', 'lg'], pokal: ['كأس ألمانيا', 'cup'], dfl_super: ['السوبر الألماني', 'sup'], ligapokal: ['كأس الرابطة الألمانية', 'cup'],
        fra: ['الدوري الفرنسي', 'lg'], cdf: ['كأس فرنسا', 'cup'], cdl: ['كأس الرابطة الفرنسية', 'cup'], tdc: ['كأس الأبطال الفرنسية', 'sup'],
        ned: ['الدوري الهولندي', 'lg'], knvb: ['كأس هولندا', 'cup'], ned_super: ['السوبر الهولندي', 'sup'], por: ['الدوري البرتغالي', 'lg'], taca: ['كأس البرتغال', 'cup'], por_super: ['السوبر البرتغالي', 'sup'], taca_liga: ['كأس الرابطة البرتغالية', 'cup'],
        sco: ['الدوري الاسكتلندي', 'lg'], sco_cup: ['كأس اسكتلندا', 'cup'], sco_league_cup: ['كأس الرابطة الاسكتلندية', 'cup'], tur: ['الدوري التركي', 'lg'], tur_cup: ['كأس تركيا', 'cup'], tur_super: ['السوبر التركي', 'sup'],
        egy: ['الدوري المصري', 'lg'], egy_cup: ['كأس مصر', 'cup'], egy_super: ['السوبر المصري', 'sup'], tun: ['الدوري التونسي', 'lg'], tun_cup: ['كأس تونس', 'cup'], mar: ['البطولة المغربية', 'lg'], mar_cup: ['كأس العرش', 'cup'], uae: ['الدوري الإماراتي', 'lg'], uae_cup: ['كأس رئيس الدولة', 'cup'], qat: ['الدوري القطري', 'lg'], kuw: ['الدوري الكويتي', 'lg'],
        arg: ['الدوري الأرجنتيني', 'lg'], bra: ['الدوري البرازيلي', 'lg'], bra_cup: ['كأس البرازيل', 'cup'], paulista: ['بطولة ولاية ساو باولو', 'reg']
    }
};

/* ------------------------------ الحساب ------------------------------ */
(function (F, N) {
    F.by = Object.fromEntries(F.CLUBS.map(c => [c.id, c]));
    F.name = (id) => F.by[id] ? F.by[id].ar : N.NAMES[id] || id;
    // سجل بطولة: [{ y, w, r, s, at, note }]
    const memo = {};
    F.champs = (k) => memo[k] || (memo[k] = (() => {
        const t = N.CHAMPS[k].trim();
        return t.includes('|') ? t.split('\n').map(l => { const p = l.split('|'); return { y: +p[0], w: p[1], r: p[2] || '', s: p[3] || '', at: p[4] || '', note: p[5] || '' }; })
            : t.split(',').map(x => { const m = x.trim().match(/^(\d{4}) (.+)$/); return { y: +m[1], w: m[2], r: '', s: '', at: '', note: '' }; });
    })());
    F.tally = (k) => { const m = new Map(); F.champs(k).forEach(c => { if (c.w === 'none') return; const e = m.get(c.w) || { w: c.w, ys: [], ru: 0 }; e.ys.push(c.y); m.set(c.w, e); }); F.champs(k).forEach(c => { if (c.r && m.has(c.r)) m.get(c.r).ru++; }); return [...m.values()].sort((a, b) => b.ys.length - a.ys.length || a.ys[a.ys.length - 1] - b.ys[b.ys.length - 1]); };
    // بطولات النادي: [{ k, ar, type, n, last, ys }]
    F.honours = (id) => {
        const own = N.HONOURS[id] || {};
        return Object.keys(F.HON).map(k => {
            const [ar, type] = F.HON[k];
            if (N.CHAMPS[k]) { const ys = F.champs(k).filter(c => c.w === id).map(c => c.y); return ys.length && { k, ar, type, n: ys.length, last: ys[ys.length - 1], ys }; }
            return own[k] && { k, ar, type, n: own[k][0], last: own[k][1], ys: null };
        }).filter(Boolean);
    };
    F.sum = (id, types) => F.honours(id).filter(h => !types || types.includes(h.type)).reduce((n, h) => n + h.n, 0);
    F.stadium = (c) => { const s = N.STADIUMS[c.st]; return s ? { ar: s[0], cap: s[1], y: s[2], lat: s[3], lon: s[4], note: s[5] || '' } : null; };
    F.where = (c) => { const s = F.stadium(c); return s ? [s.lat, s.lon] : c.at; };
    F.saudiTotal = (id) => N.SAUDI_BASE[id] ? N.SAUDI_BASE[id] + (N.SAUDI_AFTER[id] || []).length : 0;
    F.fmt = (n) => n >= 10000 ? n.toLocaleString('en-US') : String(n);
    // فحص: كل معرّف في الأرقام له اسم. يقف عنده فهرس البحث
    F.check = () => {
        const bad = [], teams = new Set(['worldcup', 'euro', 'copa', 'asian', 'gulf', 'afcon', 'arabcup']);
        Object.keys(N.CHAMPS).forEach(k => { let last = 0; F.champs(k).forEach(c => { if (!(c.y >= last)) bad.push(`${k}: السنة ${c.y} في غير ترتيبها`); last = c.y; if (!teams.has(k)) [c.w, c.r].filter(Boolean).forEach(x => { if (!F.by[x] && !N.NAMES[x]) bad.push(`${k} ${c.y}: لا اسم للمعرّف ${x}`); }); }); });
        Object.entries(N.HONOURS).forEach(([id, h]) => { if (!F.by[id]) bad.push('HONOURS: ' + id); Object.keys(h).forEach(k => { if (!F.HON[k] || N.CHAMPS[k]) bad.push(`HONOURS ${id}.${k}`); }); });
        if (N.SPL.length !== 18) bad.push('أندية الدوري السعودي ليست 18');
        N.SPL.forEach(id => F.by[id] || bad.push('SPL: ' + id)); N.SPL_SCORERS.forEach(r => F.by[r[2]] || bad.push('SPL_SCORERS: ' + r[2]));
        F.CLUBS.forEach(c => { if (c.st && !N.STADIUMS[c.st]) bad.push('ملعب ' + c.id); if (!F.FILE[c.na]) bad.push('ملف ' + c.id); });
        if (bad.length) throw new Error('كرة القدم:\n  ' + bad.join('\n  '));
        return true;
    };
})(window.FB, window.FB_NUM);
