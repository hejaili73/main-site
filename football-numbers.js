/* =====================================================================
   أرقام كرة القدم التي تتغير  ·  football.html  ·  hejaili.com
   ---------------------------------------------------------------------
   كل رقم يتغير كل موسم مكانه هنا وحده: الأبطال، وعدد البطولات، وأندية الدوري السعودي، وسعة الملاعب، والملاك.
   ولا يُكتب رقم متغير داخل نصوص البطاقات. والمجاميع والقوائم تحسبها الصفحة من هذا الملف.

   التحديث الصيفي (يونيو إلى أغسطس):
     1. updated و season أدناه.
     2. CHAMPS: أضف سطر البطل الجديد إلى آخر كل بطولة. فيزيد عدد النادي وسنة آخر لقب له وحدهما.
     3. HONOURS: البطولات التي ليست في CHAMPS (الكؤوس المحلية ودوريات بلا سجل كامل): [العدد، سنة آخر لقب].
     4. SPL: الأندية الثمانية عشر للموسم الجديد. وللنادي الصاعد الجديد بطاقة في football-clubs-sa.js وسطر في football-data.js.
     5. SAUDI_AFTER: ما زاد على أرقام مشروع التوثيق. و SPL_SCORERS: هداف الموسم.
     6. STADIUMS و OWNERS و TEAM_STATS إن تغير شيء.
     7. node tools/search-index.js   (وفيه فحص هذا الملف)

   سطر CHAMPS:   سنة|البطل|الوصيف|النتيجة|المكان|ملاحظة      والدوريات: سنة نهاية الموسم ثم البطل
   والبطل معرّف النادي في football-data.js، أو مفتاح في NAMES، أو اسم المنتخب في TEAMS.
   ===================================================================== */
window.FB_NUM = {
    updated: '2027-01-01',
    season: '2026–2027م',

    // أندية الدوري السعودي للمحترفين هذا الموسم
    SPL: ['hilal', 'nassr', 'ahli', 'ittihad', 'qadsiah', 'taawoun', 'neom', 'ettifaq', 'hazem', 'fayha', 'fateh', 'khaleej', 'shabab', 'kholood', 'riyadh', 'abha', 'faisaly', 'diriyah'],
    SPL_NEW: ['abha', 'faisaly', 'diriyah'],

    // مشروع التوثيق، 31 أغسطس 2025م. ثم ما فاز به كل نادٍ بعده
    SAUDI_BASE: { hilal: 90, ittihad: 59, ahli: 53, nassr: 48, shabab: 43, ettifaq: 42, qadsiah: 14, fateh: 12, taawoun: 11 },
    SAUDI_AFTER: { hilal: [['كأس الملك', 2026]], nassr: [['الدوري', 2026]], ahli: [['دوري أبطال آسيا للنخبة', 2026]] },

    // أسماء الأبطال الذين لا بطاقات لهم
    NAMES: {
        reims: 'ريمس', fiorentina: 'فيورنتينا', eintracht: 'آينتراخت فرانكفورت', partizan: 'بارتيزان', feyenoord: 'فينورد', panathinaikos: 'باناثينايكوس', leeds: 'ليدز يونايتد', 'st-etienne': 'سانت إتيان', gladbach: 'بوروسيا مونشنغلادباخ', brugge: 'كلوب بروج', malmo: 'مالمو', hamburg: 'هامبورغ', steaua: 'ستيوا بوخارست', psv: 'بي إس في آيندهوفن', 'red-star': 'النجم الأحمر', sampdoria: 'سامبدوريا', monaco: 'موناكو',
        wolves: 'وولفرهامبتون', twente: 'تفينتي', bastia: 'باستيا', ipswich: 'إيبسويتش تاون', az: 'ألكمار', goteborg: 'غوتنبرغ', anderlecht: 'أندرلخت', videoton: 'فيديوتون', koln: 'كولن', 'dundee-utd': 'دندي يونايتد', espanyol: 'إسبانيول', stuttgart: 'شتوتغارت', torino: 'تورينو', salzburg: 'سالزبورغ', parma: 'بارما', bordeaux: 'بوردو', schalke: 'شالكه', alaves: 'ألافيس', cska: 'سسكا موسكو', middlesbrough: 'ميدلزبره', zenit: 'زينيت', shakhtar: 'شاختار', bremen: 'فيردر بريمن', fulham: 'فولهام', braga: 'براغا', dnipro: 'دنيبرو', villarreal: 'فياريال', atalanta: 'أتالانتا', freiburg: 'فرايبورغ',
        slovan: 'سلوفان براتيسلافا', westham: 'وست هام', magdeburg: 'ماغديبورغ', kyiv: 'دينامو كييف', tbilisi: 'دينامو تبليسي', aberdeen: 'أبردين', mechelen: 'ميخلن', zaragoza: 'سرقسطة', olympiacos: 'أولمبياكوس', palace: 'كريستال بالاس', rayo: 'رايو فايكانو',
        preston: 'بريستون نورث إند', sunderland: 'سندرلاند', 'sheff-utd': 'شيفيلد يونايتد', 'sheff-wed': 'شيفيلد ونزداي', blackburn: 'بلاكبيرن روفرز', 'west-brom': 'وست بروميتش', burnley: 'بيرنلي', huddersfield: 'هدرسفيلد تاون', portsmouth: 'بورتسموث', derby: 'ديربي كاونتي', leicester: 'ليستر سيتي',
        deportivo: 'ديبورتيفو لاكورونيا', genoa: 'جنوى', 'pro-vercelli': 'برو فيرتشيلي', casale: 'كازالي', novese: 'نوفيزي', bologna: 'بولونيا', cagliari: 'كالياري', verona: 'هيلاس فيرونا',
        'vfb-leipzig': 'لايبزيغ القديم', 'union-92': 'يونيون 92 برلين', 'freiburger-fc': 'فرايبورغر', viktoria: 'فيكتوريا برلين', phonix: 'فينيكس كارلسروه', karlsruher: 'كارلسروهر', kiel: 'هولشتاين كيل', furth: 'غرويتر فورت', nurnberg: 'نورنبرغ', hertha: 'هيرتا برلين', dusseldorf: 'فورتونا دوسلدورف', hannover: 'هانوفر 96', rapid: 'رابيد فيينا', dresdner: 'دريسدنر', mannheim: 'مانهايم', kaiserslautern: 'كايزرسلاوترن', essen: 'روت فايس إيسن', munich1860: 'ميونخ 1860', braunschweig: 'آينتراخت براونشفايغ', wolfsburg: 'فولفسبورغ',
        'ol-lillois': 'أولمبيك ليل القديم', sete: 'سيت', sochaux: 'سوشو', 'rc-paris': 'راسينغ باريس', lille: 'ليل', roubaix: 'روبيه', nice: 'نيس', nantes: 'نانت', strasbourg: 'ستراسبورغ', auxerre: 'أوكسير', lens: 'لانس', montpellier: 'مونبلييه',
        'hapoel-ta': 'هبوعيل تل أبيب', 'maccabi-ta': 'مكابي تل أبيب', taj: 'تاج طهران (الاستقلال)', daewoo: 'دايو رويالز', furukawa: 'فوروكاوا إلكتريك', yomiuri: 'يوميوري', liaoning: 'لياونينغ', pas: 'باس طهران', 'thai-farmers': 'بنك تايلاند للمزارعين', ilhwa: 'إلهوا تشونما (سيونغنام)', pohang: 'بوهانغ ستيلرز', jubilo: 'جوبيلو إيواتا', suwon: 'سوون بلووينغز', jeonbuk: 'جونبوك', urawa: 'أوراوا ريدز', gamba: 'غامبا أوساكا', ulsan: 'أولسان', guangzhou: 'غوانغجو إيفرغراند', wsw: 'ويسترن سيدني', kashima: 'كاشيما أنتلرز', machida: 'ماتشيدا زيلفيا', kawasaki: 'كاواساكي فرونتال',
        corinthians: 'كورينثيانز', vasco: 'فاسكو دا غاما', internacional: 'إنترناسيونال', ldu: 'ليغا دي كيتو', estudiantes: 'إستوديانتس', mazembe: 'مازيمبي', 'san-lorenzo': 'سان لورينزو', gremio: 'غريميو', tigres: 'تيغريس', fluminense: 'فلومينينسي', pachuca: 'باتشوكا', racing: 'راسينغ', nacional: 'ناسيونال', olimpia: 'أولمبيا', velez: 'فيليز سارسفيلد', cruzeiro: 'كروزيرو', argentinos: 'أرجنتينوس جونيورز', 'atl-nacional': 'أتلتيكو ناسيونال', 'colo-colo': 'كولو كولو', 'once-caldas': 'أونسي كالداس', 'atl-mineiro': 'أتلتيكو مينيرو', botafogo: 'بوتافوغو',
        oryx: 'أوريكس دوالا', 'stade-abidjan': 'ستاد أبيدجان', ismaily: 'الإسماعيلي', kotoko: 'أشانتي كوتوكو', canon: 'كانون ياوندي', hafia: 'حافيا كوناكري', vita: 'فيتا كلوب', kara: 'كارا برازافيل', 'mc-alger': 'مولودية الجزائر', 'union-douala': 'يونيون دوالا', jsk: 'شبيبة القبائل', far: 'الجيش الملكي', setif: 'وفاق سطيف', 'club-africain': 'النادي الأفريقي', orlando: 'أورلاندو بايرتس', asec: 'أسيك ميموزا', 'hearts-oak': 'هارتس أوف أوك', enyimba: 'إنيمبا', etoile: 'النجم الساحلي', sundowns: 'ماميلودي صنداونز', pyramids: 'بيراميدز',
        none: 'لم يُمنح'
    },

    CHAMPS: {
        worldcup: `
1930|أوروغواي|الأرجنتين|4–2|أوروغواي
1934|إيطاليا|تشيكوسلوفاكيا|2–1|إيطاليا|بعد وقت إضافي
1938|إيطاليا|المجر|4–2|فرنسا
1950|أوروغواي|البرازيل|2–1|البرازيل|لم يكن فيها نهائي: مجموعة أخيرة من أربعة، وحسمتها هذه المباراة
1954|ألمانيا|المجر|3–2|سويسرا|باسم ألمانيا الغربية
1958|البرازيل|السويد|5–2|السويد
1962|البرازيل|تشيكوسلوفاكيا|3–1|تشيلي
1966|إنجلترا|ألمانيا|4–2|إنجلترا|بعد وقت إضافي
1970|البرازيل|إيطاليا|4–1|المكسيك
1974|ألمانيا|هولندا|2–1|ألمانيا الغربية|باسم ألمانيا الغربية
1978|الأرجنتين|هولندا|3–1|الأرجنتين|بعد وقت إضافي
1982|إيطاليا|ألمانيا|3–1|إسبانيا
1986|الأرجنتين|ألمانيا|3–2|المكسيك
1990|ألمانيا|الأرجنتين|1–0|إيطاليا|باسم ألمانيا الغربية، قبل الوحدة بثلاثة أشهر
1994|البرازيل|إيطاليا|0–0|الولايات المتحدة|بركلات الترجيح 3–2
1998|فرنسا|البرازيل|3–0|فرنسا
2002|البرازيل|ألمانيا|2–0|كوريا الجنوبية واليابان
2006|إيطاليا|فرنسا|1–1|ألمانيا|بركلات الترجيح 5–3
2010|إسبانيا|هولندا|1–0|جنوب أفريقيا|بعد وقت إضافي
2014|ألمانيا|الأرجنتين|1–0|البرازيل|بعد وقت إضافي
2018|فرنسا|كرواتيا|4–2|روسيا
2022|الأرجنتين|فرنسا|3–3|قطر|بركلات الترجيح 4–2
2026|إسبانيا|الأرجنتين|1–0|الولايات المتحدة والمكسيك وكندا|بعد وقت إضافي`,
        ucl: `
1956|real-madrid|reims|4–3|باريس
1957|real-madrid|fiorentina|2–0|مدريد
1958|real-madrid|milan|3–2|بروكسل|بعد وقت إضافي
1959|real-madrid|reims|2–0|شتوتغارت
1960|real-madrid|eintracht|7–3|غلاسكو
1961|benfica|barcelona|3–2|برن
1962|benfica|real-madrid|5–3|أمستردام
1963|milan|benfica|2–1|لندن
1964|inter|real-madrid|3–1|فيينا
1965|inter|benfica|1–0|ميلانو
1966|real-madrid|partizan|2–1|بروكسل
1967|celtic|inter|2–1|لشبونة
1968|man-united|benfica|4–1|لندن|بعد وقت إضافي
1969|milan|ajax|4–1|مدريد
1970|feyenoord|celtic|2–1|ميلانو|بعد وقت إضافي
1971|ajax|panathinaikos|2–0|لندن
1972|ajax|inter|2–0|روتردام
1973|ajax|juventus|1–0|بلغراد
1974|bayern|atletico|4–0|بروكسل|مباراة معادة بعد 1–1
1975|bayern|leeds|2–0|باريس
1976|bayern|st-etienne|1–0|غلاسكو
1977|liverpool|gladbach|3–1|روما
1978|liverpool|brugge|1–0|لندن
1979|forest|malmo|1–0|ميونخ
1980|forest|hamburg|1–0|مدريد
1981|liverpool|real-madrid|1–0|باريس
1982|villa|bayern|1–0|روتردام
1983|hamburg|juventus|1–0|أثينا
1984|liverpool|roma|1–1|روما|بركلات الترجيح 4–2
1985|juventus|liverpool|1–0|بروكسل|في يوم كارثة هيسل
1986|steaua|barcelona|0–0|إشبيلية|بركلات الترجيح 2–0
1987|porto|bayern|2–1|فيينا
1988|psv|benfica|0–0|شتوتغارت|بركلات الترجيح 6–5
1989|milan|steaua|4–0|برشلونة
1990|milan|benfica|1–0|فيينا
1991|red-star|marseille|0–0|باري|بركلات الترجيح 5–3
1992|barcelona|sampdoria|1–0|لندن|بعد وقت إضافي
1993|marseille|milan|1–0|ميونخ
1994|milan|barcelona|4–0|أثينا
1995|ajax|milan|1–0|فيينا
1996|juventus|ajax|1–1|روما|بركلات الترجيح 4–2
1997|dortmund|juventus|3–1|ميونخ
1998|real-madrid|juventus|1–0|أمستردام
1999|man-united|bayern|2–1|برشلونة
2000|real-madrid|valencia|3–0|باريس
2001|bayern|valencia|1–1|ميلانو|بركلات الترجيح 5–4
2002|real-madrid|leverkusen|2–1|غلاسكو
2003|milan|juventus|0–0|مانشستر|بركلات الترجيح 3–2
2004|porto|monaco|3–0|غيلزنكيرشن
2005|liverpool|milan|3–3|إسطنبول|بركلات الترجيح 3–2
2006|barcelona|arsenal|2–1|باريس
2007|milan|liverpool|2–1|أثينا
2008|man-united|chelsea|1–1|موسكو|بركلات الترجيح 6–5
2009|barcelona|man-united|2–0|روما
2010|inter|bayern|2–0|مدريد
2011|barcelona|man-united|3–1|لندن
2012|chelsea|bayern|1–1|ميونخ|بركلات الترجيح 4–3
2013|bayern|dortmund|2–1|لندن
2014|real-madrid|atletico|4–1|لشبونة|بعد وقت إضافي
2015|barcelona|juventus|3–1|برلين
2016|real-madrid|atletico|1–1|ميلانو|بركلات الترجيح 5–3
2017|real-madrid|juventus|4–1|كارديف
2018|real-madrid|liverpool|3–1|كييف
2019|liverpool|tottenham|2–0|مدريد
2020|bayern|psg|1–0|لشبونة
2021|chelsea|man-city|1–0|بورتو
2022|real-madrid|liverpool|1–0|باريس
2023|man-city|inter|1–0|إسطنبول
2024|real-madrid|dortmund|2–0|لندن
2025|psg|inter|5–0|ميونخ
2026|psg|arsenal|1–1|بودابست|بركلات الترجيح 4–3`,
        uel: `
1972|tottenham|wolves|3–2|ذهاب وإياب
1973|liverpool|gladbach|3–2|ذهاب وإياب
1974|feyenoord|tottenham|4–2|ذهاب وإياب
1975|gladbach|twente|5–1|ذهاب وإياب
1976|liverpool|brugge|4–3|ذهاب وإياب
1977|juventus|athletic|2–2|ذهاب وإياب|بهدف خارج الأرض
1978|psv|bastia|3–0|ذهاب وإياب
1979|gladbach|red-star|2–1|ذهاب وإياب
1980|eintracht|gladbach|3–3|ذهاب وإياب|بهدف خارج الأرض
1981|ipswich|az|5–4|ذهاب وإياب
1982|goteborg|hamburg|4–0|ذهاب وإياب
1983|anderlecht|benfica|2–1|ذهاب وإياب
1984|tottenham|anderlecht|2–2|ذهاب وإياب|بركلات الترجيح 4–3
1985|real-madrid|videoton|3–1|ذهاب وإياب
1986|real-madrid|koln|5–3|ذهاب وإياب
1987|goteborg|dundee-utd|2–1|ذهاب وإياب
1988|leverkusen|espanyol|3–3|ذهاب وإياب|بركلات الترجيح 3–2
1989|napoli|stuttgart|5–4|ذهاب وإياب
1990|juventus|fiorentina|3–1|ذهاب وإياب
1991|inter|roma|2–1|ذهاب وإياب
1992|ajax|torino|2–2|ذهاب وإياب|بهدف خارج الأرض
1993|juventus|dortmund|6–1|ذهاب وإياب
1994|inter|salzburg|2–0|ذهاب وإياب
1995|parma|juventus|2–1|ذهاب وإياب
1996|bayern|bordeaux|5–1|ذهاب وإياب
1997|schalke|inter|1–1|ذهاب وإياب|بركلات الترجيح 4–1
1998|inter|lazio|3–0|باريس
1999|parma|marseille|3–0|موسكو
2000|galatasaray|arsenal|0–0|كوبنهاغن|بركلات الترجيح 4–1
2001|liverpool|alaves|5–4|دورتموند|بهدف ذهبي
2002|feyenoord|dortmund|3–2|روتردام
2003|porto|celtic|3–2|إشبيلية|بعد وقت إضافي
2004|valencia|marseille|2–0|غوتنبرغ
2005|cska|sporting|3–1|لشبونة
2006|sevilla|middlesbrough|4–0|آيندهوفن
2007|sevilla|espanyol|2–2|غلاسكو|بركلات الترجيح 3–1
2008|zenit|rangers|2–0|مانشستر
2009|shakhtar|bremen|2–1|إسطنبول|بعد وقت إضافي
2010|atletico|fulham|2–1|هامبورغ|بعد وقت إضافي
2011|porto|braga|1–0|دبلن
2012|atletico|athletic|3–0|بوخارست
2013|chelsea|benfica|2–1|أمستردام
2014|sevilla|benfica|0–0|تورينو|بركلات الترجيح 4–2
2015|sevilla|dnipro|3–2|وارسو
2016|sevilla|liverpool|3–1|بازل
2017|man-united|ajax|2–0|ستوكهولم
2018|atletico|marseille|3–0|ليون
2019|chelsea|arsenal|4–1|باكو
2020|sevilla|inter|3–2|كولن
2021|villarreal|man-united|1–1|غدانسك|بركلات الترجيح 11–10
2022|eintracht|rangers|1–1|إشبيلية|بركلات الترجيح 5–4
2023|sevilla|roma|1–1|بودابست|بركلات الترجيح 4–1
2024|atalanta|leverkusen|3–0|دبلن
2025|tottenham|man-united|1–0|بلباو
2026|villa|freiburg|3–0|إسطنبول`,
        // دوريات: سنة نهاية الموسم ثم البطل
        eng: `1889 preston, 1890 preston, 1891 everton, 1892 sunderland, 1893 sunderland, 1894 villa, 1895 sunderland, 1896 villa, 1897 villa, 1898 sheff-utd, 1899 villa, 1900 villa, 1901 liverpool, 1902 sunderland, 1903 sheff-wed, 1904 sheff-wed, 1905 newcastle, 1906 liverpool, 1907 newcastle, 1908 man-united, 1909 newcastle, 1910 villa, 1911 man-united, 1912 blackburn, 1913 sunderland, 1914 blackburn, 1915 everton, 1920 west-brom, 1921 burnley, 1922 liverpool, 1923 liverpool, 1924 huddersfield, 1925 huddersfield, 1926 huddersfield, 1927 newcastle, 1928 everton, 1929 sheff-wed, 1930 sheff-wed, 1931 arsenal, 1932 everton, 1933 arsenal, 1934 arsenal, 1935 arsenal, 1936 sunderland, 1937 man-city, 1938 arsenal, 1939 everton, 1947 liverpool, 1948 arsenal, 1949 portsmouth, 1950 portsmouth, 1951 tottenham, 1952 man-united, 1953 arsenal, 1954 wolves, 1955 chelsea, 1956 man-united, 1957 man-united, 1958 wolves, 1959 wolves, 1960 burnley, 1961 tottenham, 1962 ipswich, 1963 everton, 1964 liverpool, 1965 man-united, 1966 liverpool, 1967 man-united, 1968 man-city, 1969 leeds, 1970 everton, 1971 arsenal, 1972 derby, 1973 liverpool, 1974 leeds, 1975 derby, 1976 liverpool, 1977 liverpool, 1978 forest, 1979 liverpool, 1980 liverpool, 1981 villa, 1982 liverpool, 1983 liverpool, 1984 liverpool, 1985 everton, 1986 liverpool, 1987 everton, 1988 liverpool, 1989 arsenal, 1990 liverpool, 1991 arsenal, 1992 leeds, 1993 man-united, 1994 man-united, 1995 blackburn, 1996 man-united, 1997 man-united, 1998 arsenal, 1999 man-united, 2000 man-united, 2001 man-united, 2002 arsenal, 2003 man-united, 2004 arsenal, 2005 chelsea, 2006 chelsea, 2007 man-united, 2008 man-united, 2009 man-united, 2010 chelsea, 2011 man-united, 2012 man-city, 2013 man-united, 2014 man-city, 2015 chelsea, 2016 leicester, 2017 chelsea, 2018 man-city, 2019 man-city, 2020 liverpool, 2021 man-city, 2022 man-city, 2023 man-city, 2024 man-city, 2025 liverpool, 2026 arsenal`,
        esp: `1929 barcelona, 1930 athletic, 1931 athletic, 1932 real-madrid, 1933 real-madrid, 1934 athletic, 1935 betis, 1936 athletic, 1940 atletico, 1941 atletico, 1942 valencia, 1943 athletic, 1944 valencia, 1945 barcelona, 1946 sevilla, 1947 valencia, 1948 barcelona, 1949 barcelona, 1950 atletico, 1951 atletico, 1952 barcelona, 1953 barcelona, 1954 real-madrid, 1955 real-madrid, 1956 athletic, 1957 real-madrid, 1958 real-madrid, 1959 barcelona, 1960 barcelona, 1961 real-madrid, 1962 real-madrid, 1963 real-madrid, 1964 real-madrid, 1965 real-madrid, 1966 atletico, 1967 real-madrid, 1968 real-madrid, 1969 real-madrid, 1970 atletico, 1971 valencia, 1972 real-madrid, 1973 atletico, 1974 barcelona, 1975 real-madrid, 1976 real-madrid, 1977 atletico, 1978 real-madrid, 1979 real-madrid, 1980 real-madrid, 1981 sociedad, 1982 sociedad, 1983 athletic, 1984 athletic, 1985 barcelona, 1986 real-madrid, 1987 real-madrid, 1988 real-madrid, 1989 real-madrid, 1990 real-madrid, 1991 barcelona, 1992 barcelona, 1993 barcelona, 1994 barcelona, 1995 real-madrid, 1996 atletico, 1997 real-madrid, 1998 barcelona, 1999 barcelona, 2000 deportivo, 2001 real-madrid, 2002 valencia, 2003 real-madrid, 2004 valencia, 2005 barcelona, 2006 barcelona, 2007 real-madrid, 2008 real-madrid, 2009 barcelona, 2010 barcelona, 2011 barcelona, 2012 real-madrid, 2013 barcelona, 2014 atletico, 2015 barcelona, 2016 barcelona, 2017 real-madrid, 2018 barcelona, 2019 barcelona, 2020 real-madrid, 2021 atletico, 2022 real-madrid, 2023 barcelona, 2024 real-madrid, 2025 barcelona, 2026 barcelona`,
        ita: `1898 genoa, 1899 genoa, 1900 genoa, 1901 milan, 1902 genoa, 1903 genoa, 1904 genoa, 1905 juventus, 1906 milan, 1907 milan, 1908 pro-vercelli, 1909 pro-vercelli, 1910 inter, 1911 pro-vercelli, 1912 pro-vercelli, 1913 pro-vercelli, 1914 casale, 1915 genoa, 1920 inter, 1921 pro-vercelli, 1922 pro-vercelli, 1922 novese, 1923 genoa, 1924 genoa, 1925 bologna, 1926 juventus, 1927 none, 1928 torino, 1929 bologna, 1930 inter, 1931 juventus, 1932 juventus, 1933 juventus, 1934 juventus, 1935 juventus, 1936 bologna, 1937 bologna, 1938 inter, 1939 bologna, 1940 inter, 1941 bologna, 1942 roma, 1943 torino, 1946 torino, 1947 torino, 1948 torino, 1949 torino, 1950 juventus, 1951 milan, 1952 juventus, 1953 inter, 1954 inter, 1955 milan, 1956 fiorentina, 1957 milan, 1958 juventus, 1959 milan, 1960 juventus, 1961 juventus, 1962 milan, 1963 inter, 1964 bologna, 1965 inter, 1966 inter, 1967 juventus, 1968 milan, 1969 fiorentina, 1970 cagliari, 1971 inter, 1972 juventus, 1973 juventus, 1974 lazio, 1975 juventus, 1976 torino, 1977 juventus, 1978 juventus, 1979 milan, 1980 inter, 1981 juventus, 1982 juventus, 1983 roma, 1984 juventus, 1985 verona, 1986 juventus, 1987 napoli, 1988 milan, 1989 inter, 1990 napoli, 1991 sampdoria, 1992 milan, 1993 milan, 1994 milan, 1995 juventus, 1996 milan, 1997 juventus, 1998 juventus, 1999 milan, 2000 lazio, 2001 roma, 2002 juventus, 2003 juventus, 2004 milan, 2005 none, 2006 inter, 2007 inter, 2008 inter, 2009 inter, 2010 inter, 2011 milan, 2012 juventus, 2013 juventus, 2014 juventus, 2015 juventus, 2016 juventus, 2017 juventus, 2018 juventus, 2019 juventus, 2020 juventus, 2021 inter, 2022 milan, 2023 napoli, 2024 inter, 2025 napoli, 2026 inter`,
        ger: `1903 vfb-leipzig, 1905 union-92, 1906 vfb-leipzig, 1907 freiburger-fc, 1908 viktoria, 1909 phonix, 1910 karlsruher, 1911 viktoria, 1912 kiel, 1913 vfb-leipzig, 1914 furth, 1920 nurnberg, 1921 nurnberg, 1922 none, 1923 hamburg, 1924 nurnberg, 1925 nurnberg, 1926 furth, 1927 nurnberg, 1928 hamburg, 1929 furth, 1930 hertha, 1931 hertha, 1932 bayern, 1933 dusseldorf, 1934 schalke, 1935 schalke, 1936 nurnberg, 1937 schalke, 1938 hannover, 1939 schalke, 1940 schalke, 1941 rapid, 1942 schalke, 1943 dresdner, 1944 dresdner, 1948 nurnberg, 1949 mannheim, 1950 stuttgart, 1951 kaiserslautern, 1952 stuttgart, 1953 kaiserslautern, 1954 hannover, 1955 essen, 1956 dortmund, 1957 dortmund, 1958 schalke, 1959 eintracht, 1960 hamburg, 1961 nurnberg, 1962 koln, 1963 dortmund, 1964 koln, 1965 bremen, 1966 munich1860, 1967 braunschweig, 1968 nurnberg, 1969 bayern, 1970 gladbach, 1971 gladbach, 1972 bayern, 1973 bayern, 1974 bayern, 1975 gladbach, 1976 gladbach, 1977 gladbach, 1978 koln, 1979 hamburg, 1980 bayern, 1981 bayern, 1982 hamburg, 1983 hamburg, 1984 stuttgart, 1985 bayern, 1986 bayern, 1987 bayern, 1988 bremen, 1989 bayern, 1990 bayern, 1991 kaiserslautern, 1992 stuttgart, 1993 bremen, 1994 bayern, 1995 dortmund, 1996 dortmund, 1997 bayern, 1998 kaiserslautern, 1999 bayern, 2000 bayern, 2001 bayern, 2002 dortmund, 2003 bayern, 2004 bremen, 2005 bayern, 2006 bayern, 2007 stuttgart, 2008 bayern, 2009 wolfsburg, 2010 bayern, 2011 dortmund, 2012 dortmund, 2013 bayern, 2014 bayern, 2015 bayern, 2016 bayern, 2017 bayern, 2018 bayern, 2019 bayern, 2020 bayern, 2021 bayern, 2022 bayern, 2023 bayern, 2024 leverkusen, 2025 bayern, 2026 bayern`,
        fra: `1933 ol-lillois, 1934 sete, 1935 sochaux, 1936 rc-paris, 1937 marseille, 1938 sochaux, 1939 sete, 1946 lille, 1947 roubaix, 1948 marseille, 1949 reims, 1950 bordeaux, 1951 nice, 1952 nice, 1953 reims, 1954 lille, 1955 reims, 1956 nice, 1957 st-etienne, 1958 reims, 1959 nice, 1960 reims, 1961 monaco, 1962 reims, 1963 monaco, 1964 st-etienne, 1965 nantes, 1966 nantes, 1967 st-etienne, 1968 st-etienne, 1969 st-etienne, 1970 st-etienne, 1971 marseille, 1972 marseille, 1973 nantes, 1974 st-etienne, 1975 st-etienne, 1976 st-etienne, 1977 nantes, 1978 monaco, 1979 strasbourg, 1980 nantes, 1981 st-etienne, 1982 monaco, 1983 nantes, 1984 bordeaux, 1985 bordeaux, 1986 psg, 1987 bordeaux, 1988 monaco, 1989 marseille, 1990 marseille, 1991 marseille, 1992 marseille, 1993 none, 1994 psg, 1995 nantes, 1996 auxerre, 1997 monaco, 1998 lens, 1999 bordeaux, 2000 monaco, 2001 nantes, 2002 lyon, 2003 lyon, 2004 lyon, 2005 lyon, 2006 lyon, 2007 lyon, 2008 lyon, 2009 bordeaux, 2010 marseille, 2011 lille, 2012 montpellier, 2013 psg, 2014 psg, 2015 psg, 2016 psg, 2017 monaco, 2018 psg, 2019 psg, 2020 psg, 2021 lille, 2022 psg, 2023 psg, 2024 psg, 2025 psg, 2026 psg`,
        spl: `1958 wehda, 1959 ittihad, 1960 ittihad, 1961 ittihad, 1962 hilal, 1963 ahli, 1964 ittihad, 1965 hilal, 1966 ahli, 1967 none, 1968 none, 1969 ahli, 1970 none, 1971 ahli, 1972 ahli, 1973 ahli, 1974 nassr, 1975 nassr, 1976 none, 1977 hilal, 1978 ahli, 1979 hilal, 1980 nassr, 1981 nassr, 1982 ittihad, 1983 ettifaq, 1984 ahli, 1985 hilal, 1986 hilal, 1987 ettifaq, 1988 hilal, 1989 nassr, 1990 hilal, 1991 shabab, 1992 shabab, 1993 shabab, 1994 nassr, 1995 nassr, 1996 hilal, 1997 ittihad, 1998 hilal, 1999 ittihad, 2000 ittihad, 2001 ittihad, 2002 hilal, 2003 ittihad, 2004 shabab, 2005 hilal, 2006 shabab, 2007 ittihad, 2008 hilal, 2009 ittihad, 2010 hilal, 2011 hilal, 2012 shabab, 2013 fateh, 2014 nassr, 2015 nassr, 2016 ahli, 2017 hilal, 2018 hilal, 2019 nassr, 2020 hilal, 2021 hilal, 2022 hilal, 2023 ittihad, 2024 hilal, 2025 ittihad, 2026 nassr`,
        // كأس الملك كما حصرها مشروع التوثيق: ما كان بعده دوري احتُسب دوريًا
        king: `1966 wehda, 1967 ittihad, 1968 ettifaq, 1969 ahli, 1976 nassr, 1977 ahli, 1978 ahli, 1979 ahli, 1980 hilal, 1981 nassr, 1982 hilal, 1983 ahli, 1984 hilal, 1985 ettifaq, 1986 nassr, 1987 nassr, 1988 ittihad, 1989 hilal, 1990 nassr, 2008 shabab, 2009 shabab, 2010 ittihad, 2011 ahli, 2012 ahli, 2013 ittihad, 2014 shabab, 2015 hilal, 2016 ahli, 2017 hilal, 2018 ittihad, 2019 taawoun, 2020 hilal, 2021 faisaly, 2022 fayha, 2023 hilal, 2024 hilal, 2025 ittihad, 2026 hilal`,
        cpc: `1957 ahli, 1958 ittihad, 1959 ittihad, 1960 wehda, 1963 ittihad, 1964 hilal, 1965 ettifaq, 1970 ahli, 1973 nassr, 1974 nassr, 1991 ittihad, 1992 qadsiah, 1993 shabab, 1994 riyadh, 1995 hilal, 1996 shabab, 1997 ittihad, 1998 ahli, 1999 shabab, 2000 hilal, 2001 ittihad, 2002 ahli, 2003 hilal, 2004 ittihad, 2005 hilal, 2006 hilal, 2007 ahli, 2008 hilal, 2009 hilal, 2010 hilal, 2011 hilal, 2012 hilal, 2013 hilal, 2014 nassr, 2015 ahli, 2016 hilal, 2017 ittihad`,
        // السنة هي سنة النسخة كما تُسمى
        ssc: `2013 fateh, 2014 shabab, 2015 hilal, 2016 ahli, 2018 hilal, 2019 nassr, 2020 nassr, 2021 hilal, 2022 ittihad, 2023 hilal, 2024 hilal, 2025 ahli`,
        acl: `
1967|hapoel-ta||||
1969|maccabi-ta||||
1970|taj||||
1971|maccabi-ta||||
1986|daewoo|ahli|||موسم 1985–1986
1987|furukawa|hilal||الرياض|موسم 1986–1987، بلا نهائي: انسحب الهلال
1988|yomiuri|hilal|||نسخة 1987، بلا نهائي: انسحب الهلال
1989|al-sadd||||
1990|liaoning||||
1991|taj||||
1992|hilal||||
1993|pas|shabab|||
1994|thai-farmers||||
1995|thai-farmers||||
1996|ilhwa|nassr|||نسخة 1995
1997|pohang||||
1998|pohang||||
1999|jubilo||||
2000|hilal|jubilo|||
2001|suwon||||
2002|suwon||||
2003|al-ain||||
2004|ittihad|ilhwa|6–3|ذهاب وإياب|بعد خسارة الذهاب 1–3
2005|ittihad|al-ain|5–3|ذهاب وإياب
2006|jeonbuk||||
2007|urawa||||
2008|gamba||||
2009|pohang|ittihad|2–1|طوكيو
2010|ilhwa||||
2011|al-sadd|jeonbuk|2–2||بركلات الترجيح 4–2
2012|ulsan|ahli|3–0|أولسان
2013|guangzhou||||
2014|wsw|hilal|1–0|ذهاب وإياب
2015|guangzhou||||
2016|jeonbuk|al-ain|3–2|ذهاب وإياب
2017|urawa|hilal|2–1|ذهاب وإياب
2018|kashima||||
2019|hilal|urawa|3–0|ذهاب وإياب
2020|ulsan||||
2021|hilal|pohang|2–0|الرياض
2022|urawa|hilal|2–1|ذهاب وإياب|لُعب النهائي في 2023م
2024|al-ain||6–3|ذهاب وإياب|موسم 2023–2024، على يوكوهاما مارينوس
2025|ahli|kawasaki|2–0|جدة
2026|ahli|machida|1–0|جدة|بعد وقت إضافي`,
        euro: `
1960|الاتحاد السوفيتي|يوغوسلافيا|2–1|فرنسا|بعد وقت إضافي
1964|إسبانيا|الاتحاد السوفيتي|2–1|إسبانيا
1968|إيطاليا|يوغوسلافيا|2–0|إيطاليا|مباراة معادة بعد 1–1
1972|ألمانيا|الاتحاد السوفيتي|3–0|بلجيكا
1976|تشيكوسلوفاكيا|ألمانيا|2–2|يوغوسلافيا|بركلات الترجيح 5–3، وفيها ركلة بانينكا
1980|ألمانيا|بلجيكا|2–1|إيطاليا
1984|فرنسا|إسبانيا|2–0|فرنسا
1988|هولندا|الاتحاد السوفيتي|2–0|ألمانيا الغربية
1992|الدنمارك|ألمانيا|2–0|السويد
1996|ألمانيا|التشيك|2–1|إنجلترا|بهدف ذهبي
2000|فرنسا|إيطاليا|2–1|بلجيكا وهولندا|بهدف ذهبي
2004|اليونان|البرتغال|1–0|البرتغال
2008|إسبانيا|ألمانيا|1–0|النمسا وسويسرا
2012|إسبانيا|إيطاليا|4–0|بولندا وأوكرانيا
2016|البرتغال|فرنسا|1–0|فرنسا|بعد وقت إضافي
2020|إيطاليا|إنجلترا|1–1|إحدى عشرة مدينة|لُعبت في 2021م، بركلات الترجيح 3–2
2024|إسبانيا|إنجلترا|2–1|ألمانيا`,
        copa: `1916 أوروغواي, 1917 أوروغواي, 1919 البرازيل, 1920 أوروغواي, 1921 الأرجنتين, 1922 البرازيل, 1923 أوروغواي, 1924 أوروغواي, 1925 الأرجنتين, 1926 أوروغواي, 1927 الأرجنتين, 1929 الأرجنتين, 1935 أوروغواي, 1937 الأرجنتين, 1939 بيرو, 1941 الأرجنتين, 1942 أوروغواي, 1945 الأرجنتين, 1946 الأرجنتين, 1947 الأرجنتين, 1949 البرازيل, 1953 باراغواي, 1955 الأرجنتين, 1956 أوروغواي, 1957 الأرجنتين, 1959 الأرجنتين, 1959 أوروغواي, 1963 بوليفيا, 1967 أوروغواي, 1975 بيرو, 1979 باراغواي, 1983 أوروغواي, 1987 أوروغواي, 1989 البرازيل, 1991 الأرجنتين, 1993 الأرجنتين, 1995 أوروغواي, 1997 البرازيل, 1999 البرازيل, 2001 كولومبيا, 2004 البرازيل, 2007 البرازيل, 2011 أوروغواي, 2015 تشيلي, 2016 تشيلي, 2019 البرازيل, 2021 الأرجنتين, 2024 الأرجنتين`,
        asian: `
1956|كوريا الجنوبية|||هونغ كونغ|مجموعة واحدة بلا نهائي
1960|كوريا الجنوبية|||كوريا الجنوبية|مجموعة واحدة بلا نهائي
1964|إسرائيل|||إسرائيل|مجموعة واحدة بلا نهائي
1968|إيران|||إيران|مجموعة واحدة بلا نهائي
1972|إيران|كوريا الجنوبية|2–1|تايلاند|بعد وقت إضافي
1976|إيران|الكويت|1–0|إيران
1980|الكويت|كوريا الجنوبية|3–0|الكويت
1984|السعودية|الصين|2–0|سنغافورة
1988|السعودية|كوريا الجنوبية|0–0|قطر|بركلات الترجيح 4–3
1992|اليابان|السعودية|1–0|اليابان
1996|السعودية|الإمارات|0–0|الإمارات|بركلات الترجيح 4–2
2000|اليابان|السعودية|1–0|لبنان
2004|اليابان|الصين|3–1|الصين
2007|العراق|السعودية|1–0|أربع دول في جنوب شرق آسيا
2011|اليابان|أستراليا|1–0|قطر|بعد وقت إضافي
2015|أستراليا|كوريا الجنوبية|2–1|أستراليا|بعد وقت إضافي
2019|قطر|اليابان|3–1|الإمارات
2023|قطر|الأردن|3–1|قطر|لُعبت في 2024م`,
        gulf: `
1970|الكويت|||البحرين|دوري من دور واحد
1972|الكويت|||السعودية|بفارق الأهداف عن السعودية
1974|الكويت|السعودية|4–0|الكويت
1976|الكويت|العراق|4–2|قطر|مباراة فاصلة
1979|العراق|||العراق|دوري من دور واحد
1982|الكويت|||الإمارات|دوري من دور واحد
1984|العراق|قطر|1–1|عُمان|مباراة فاصلة، بركلات الترجيح
1986|الكويت|||البحرين|دوري من دور واحد
1988|العراق|||السعودية|دوري من دور واحد
1990|الكويت|||الكويت|دوري من دور واحد
1992|قطر|||قطر|دوري من دور واحد
1994|السعودية|||الإمارات|دوري من دور واحد
1996|الكويت|||عُمان|دوري من دور واحد
1998|الكويت|||البحرين|دوري من دور واحد
2002|السعودية|||السعودية|حسمتها مباراة قطر الأخيرة، 3–1
2003|السعودية|||الكويت|امتدت إلى يناير 2004م
2004|قطر|عُمان|1–1|قطر|بركلات الترجيح
2007|الإمارات|عُمان|1–0|الإمارات
2009|عُمان|السعودية|0–0|عُمان|بركلات الترجيح
2010|الكويت|السعودية|1–0|اليمن|بعد وقت إضافي
2013|الإمارات|العراق|2–1|البحرين|بعد وقت إضافي
2014|قطر|السعودية|2–1|السعودية
2017|عُمان|الإمارات|0–0|الكويت|بركلات الترجيح، ونهائيها في 5 يناير 2018م
2019|البحرين|السعودية|1–0|قطر
2023|العراق|عُمان|3–2|العراق|بعد وقت إضافي
2024|البحرين|عُمان|2–1|الكويت|نهائيها في 4 يناير 2025م
2026|السعودية|الإمارات|2–0|السعودية|في جدة، 6 أكتوبر 2026م`,
        // سنة النسخة كما تُسمى
        afcon: `1957 مصر, 1959 مصر, 1962 إثيوبيا, 1963 غانا, 1965 غانا, 1968 الكونغو الديمقراطية, 1970 السودان, 1972 الكونغو, 1974 الكونغو الديمقراطية, 1976 المغرب, 1978 غانا, 1980 نيجيريا, 1982 غانا, 1984 الكاميرون, 1986 مصر, 1988 الكاميرون, 1990 الجزائر, 1992 ساحل العاج, 1994 نيجيريا, 1996 جنوب أفريقيا, 1998 مصر, 2000 الكاميرون, 2002 الكاميرون, 2004 تونس, 2006 مصر, 2008 مصر, 2010 مصر, 2012 زامبيا, 2013 نيجيريا, 2015 ساحل العاج, 2017 الكاميرون, 2019 الجزائر, 2021 السنغال, 2023 ساحل العاج, 2025 المغرب`,
        arabcup: `1963 تونس, 1964 العراق, 1966 العراق, 1985 العراق, 1988 العراق, 1992 مصر, 1998 السعودية, 2002 السعودية, 2012 المغرب, 2021 الجزائر, 2025 المغرب`,
        cwc: `
2000|corinthians|vasco|0–0|البرازيل|بركلات الترجيح 4–3
2005|sao-paulo|liverpool|1–0|اليابان
2006|internacional|barcelona|1–0|اليابان
2007|milan|boca|4–2|اليابان
2008|man-united|ldu|1–0|اليابان
2009|barcelona|estudiantes|2–1|الإمارات|بعد وقت إضافي
2010|inter|mazembe|3–0|الإمارات
2011|barcelona|santos|4–0|اليابان
2012|corinthians|chelsea|1–0|اليابان
2013|bayern|raja|2–0|المغرب
2014|real-madrid|san-lorenzo|2–0|المغرب
2015|barcelona|river|3–0|اليابان
2016|real-madrid|kashima|4–2|اليابان|بعد وقت إضافي
2017|real-madrid|gremio|1–0|الإمارات
2018|real-madrid|al-ain|4–1|الإمارات
2019|liverpool|flamengo|1–0|قطر|بعد وقت إضافي
2020|bayern|tigres|1–0|قطر|لُعبت في فبراير 2021م
2021|chelsea|palmeiras|2–1|الإمارات|بعد وقت إضافي، ولُعبت في فبراير 2022م
2022|real-madrid|hilal|5–3|المغرب|لُعبت في فبراير 2023م
2023|man-city|fluminense|4–0|السعودية
2025|chelsea|psg|3–0|الولايات المتحدة|أول نسخة بـ32 ناديًا`,
        // للعدّ في بطاقات الأندية
        ficup: `2024 real-madrid, 2025 psg, 2026 psg`,
        icup: `1960 real-madrid, 1961 penarol, 1962 santos, 1963 santos, 1964 inter, 1965 inter, 1966 penarol, 1967 racing, 1968 estudiantes, 1969 milan, 1970 feyenoord, 1971 nacional, 1972 ajax, 1973 independiente, 1974 atletico, 1976 bayern, 1977 boca, 1979 olimpia, 1980 nacional, 1981 flamengo, 1982 penarol, 1983 gremio, 1984 independiente, 1985 juventus, 1986 river, 1987 porto, 1988 nacional, 1989 milan, 1990 milan, 1991 red-star, 1992 sao-paulo, 1993 sao-paulo, 1994 velez, 1995 ajax, 1996 juventus, 1997 dortmund, 1998 real-madrid, 1999 man-united, 2000 boca, 2001 bayern, 2002 real-madrid, 2003 boca, 2004 porto`,
        cwcup: `1961 fiorentina, 1962 atletico, 1963 tottenham, 1964 sporting, 1965 westham, 1966 dortmund, 1967 bayern, 1968 milan, 1969 slovan, 1970 man-city, 1971 chelsea, 1972 rangers, 1973 milan, 1974 magdeburg, 1975 kyiv, 1976 anderlecht, 1977 hamburg, 1978 anderlecht, 1979 barcelona, 1980 valencia, 1981 tbilisi, 1982 barcelona, 1983 aberdeen, 1984 juventus, 1985 everton, 1986 kyiv, 1987 ajax, 1988 mechelen, 1989 barcelona, 1990 sampdoria, 1991 man-united, 1992 bremen, 1993 parma, 1994 arsenal, 1995 zaragoza, 1996 psg, 1997 barcelona, 1998 chelsea, 1999 lazio`,
        usc: `1973 ajax, 1975 kyiv, 1976 anderlecht, 1977 liverpool, 1978 anderlecht, 1979 forest, 1980 valencia, 1982 villa, 1983 aberdeen, 1984 juventus, 1986 steaua, 1987 porto, 1988 mechelen, 1989 milan, 1990 milan, 1991 man-united, 1992 barcelona, 1993 parma, 1994 milan, 1995 ajax, 1996 juventus, 1997 barcelona, 1998 chelsea, 1999 lazio, 2000 galatasaray, 2001 liverpool, 2002 real-madrid, 2003 milan, 2004 valencia, 2005 liverpool, 2006 sevilla, 2007 milan, 2008 zenit, 2009 barcelona, 2010 atletico, 2011 barcelona, 2012 atletico, 2013 bayern, 2014 real-madrid, 2015 barcelona, 2016 real-madrid, 2017 real-madrid, 2018 atletico, 2019 liverpool, 2020 bayern, 2021 chelsea, 2022 real-madrid, 2023 man-city, 2024 real-madrid, 2025 psg, 2026 psg`,
        uecl: `2022 roma, 2023 westham, 2024 olympiacos, 2025 chelsea, 2026 palace`,
        lib: `1960 penarol, 1961 penarol, 1962 santos, 1963 santos, 1964 independiente, 1965 independiente, 1966 penarol, 1967 racing, 1968 estudiantes, 1969 estudiantes, 1970 estudiantes, 1971 nacional, 1972 independiente, 1973 independiente, 1974 independiente, 1975 independiente, 1976 cruzeiro, 1977 boca, 1978 boca, 1979 olimpia, 1980 nacional, 1981 flamengo, 1982 penarol, 1983 gremio, 1984 independiente, 1985 argentinos, 1986 river, 1987 penarol, 1988 nacional, 1989 atl-nacional, 1990 olimpia, 1991 colo-colo, 1992 sao-paulo, 1993 sao-paulo, 1994 velez, 1995 gremio, 1996 river, 1997 cruzeiro, 1998 vasco, 1999 palmeiras, 2000 boca, 2001 boca, 2002 olimpia, 2003 boca, 2004 once-caldas, 2005 sao-paulo, 2006 internacional, 2007 boca, 2008 ldu, 2009 estudiantes, 2010 internacional, 2011 santos, 2012 corinthians, 2013 atl-mineiro, 2014 san-lorenzo, 2015 river, 2016 atl-nacional, 2017 gremio, 2018 river, 2019 flamengo, 2020 palmeiras, 2021 palmeiras, 2022 flamengo, 2023 fluminense, 2024 botafogo, 2025 flamengo, 2026 palmeiras`,
        caf: `1965 oryx, 1966 stade-abidjan, 1967 mazembe, 1968 mazembe, 1969 ismaily, 1970 kotoko, 1971 canon, 1972 hafia, 1973 vita, 1974 kara, 1975 hafia, 1976 mc-alger, 1977 hafia, 1978 canon, 1979 union-douala, 1980 canon, 1981 jsk, 1982 ahly, 1983 kotoko, 1984 zamalek, 1985 far, 1986 zamalek, 1987 ahly, 1988 setif, 1989 raja, 1990 jsk, 1991 club-africain, 1992 wydad, 1993 zamalek, 1994 esperance, 1995 orlando, 1996 zamalek, 1997 raja, 1998 asec, 1999 raja, 2000 hearts-oak, 2001 ahly, 2002 zamalek, 2003 enyimba, 2004 enyimba, 2005 ahly, 2006 ahly, 2007 etoile, 2008 ahly, 2009 mazembe, 2010 mazembe, 2011 esperance, 2012 ahly, 2013 ahly, 2014 setif, 2015 mazembe, 2016 sundowns, 2017 wydad, 2018 esperance, 2019 esperance, 2020 ahly, 2021 ahly, 2022 wydad, 2023 ahly, 2024 ahly, 2025 pyramids`
    },

    // بطولات ليست في CHAMPS: { النادي: { البطولة: [العدد, سنة آخر لقب] } }. والأسماء في football-data.js (HON)
    HONOURS: {
        hilal: { acwc: [2, 2002], asc: [2, 2000], arabcl: [2, 1995], gulfcl: [2, 1998] },
        nassr: { acwc: [1, 1998], asc: [1, 1998], arabcl: [1, 2023], gulfcl: [2, 1997] },
        ittihad: { acwc: [1, 1999], arabcl: [1, 2005], gulfcl: [1, 1999] },
        ahli: { arabcl: [1, 2003], gulfcl: [3, 2008] },
        shabab: { acwc: [1, 2001], arabcl: [2, 1999], gulfcl: [2, 1994] },
        ettifaq: { arabcl: [2, 1988], gulfcl: [3, 2006] },
        qadsiah: { acwc: [1, 1994] },
        'real-madrid': { copa_rey: [20, 2023], supercopa: [13, 2024], liga_cup: [1, 1985] },
        barcelona: { copa_rey: [32, 2025], supercopa: [16, 2026], liga_cup: [2, 1986], fairs: [3, 1966] },
        atletico: { copa_rey: [10, 2013], supercopa: [2, 2014] },
        athletic: { copa_rey: [24, 2024], supercopa: [3, 2021] },
        sevilla: { copa_rey: [5, 2010], supercopa: [1, 2007] },
        valencia: { copa_rey: [8, 2019], supercopa: [1, 1999], fairs: [2, 1963] },
        sociedad: { copa_rey: [3, 2026], supercopa: [1, 1982] },
        betis: { copa_rey: [3, 2022] },
        'man-united': { fa: [13, 2024], efl: [6, 2023], shield: [21, 2016] },
        liverpool: { fa: [8, 2022], efl: [10, 2024], shield: [16, 2022] },
        arsenal: { fa: [14, 2020], efl: [2, 1993], shield: [18, 2026], fairs: [1, 1970] },
        chelsea: { fa: [8, 2018], efl: [5, 2015], shield: [4, 2009] },
        'man-city': { fa: [8, 2026], efl: [9, 2026], shield: [7, 2024] },
        tottenham: { fa: [8, 1991], efl: [4, 2008], shield: [7, 1991] },
        newcastle: { fa: [6, 1955], efl: [1, 2025], shield: [1, 1909], fairs: [1, 1969] },
        villa: { fa: [7, 1957], efl: [5, 1996], shield: [1, 1981] },
        everton: { fa: [5, 1995], shield: [9, 1995] },
        forest: { fa: [2, 1959], efl: [4, 1990], shield: [1, 1978] },
        juventus: { coppa: [15, 2024], supercoppa: [9, 2020] },
        milan: { coppa: [5, 2003], supercoppa: [8, 2025] },
        inter: { coppa: [10, 2026], supercoppa: [8, 2024] },
        roma: { coppa: [9, 2008], supercoppa: [2, 2007], fairs: [1, 1961] },
        napoli: { coppa: [6, 2020], supercoppa: [3, 2025] },
        lazio: { coppa: [7, 2019], supercoppa: [5, 2019] },
        bayern: { pokal: [21, 2026], dfl_super: [11, 2025], ligapokal: [6, 2007] },
        dortmund: { pokal: [5, 2021], dfl_super: [6, 2019] },
        leverkusen: { pokal: [2, 2024], dfl_super: [1, 2024] },
        psg: { cdf: [16, 2025], cdl: [9, 2020], tdc: [14, 2026] },
        marseille: { cdf: [10, 1989], cdl: [3, 2012], tdc: [3, 2011] },
        lyon: { cdf: [5, 2012], cdl: [1, 2001], tdc: [8, 2012] },
        ajax: { ned: [36, 2022], knvb: [20, 2021], ned_super: [9, 2019] },
        porto: { por: [31, 2026], taca: [20, 2024], por_super: [24, 2024], taca_liga: [1, 2023] },
        benfica: { por: [38, 2023], taca: [26, 2017], por_super: [10, 2025], taca_liga: [8, 2025] },
        sporting: { por: [21, 2025], taca: [18, 2025], por_super: [9, 2021], taca_liga: [4, 2022] },
        celtic: { sco: [55, 2025], sco_cup: [42, 2024], sco_league_cup: [22, 2024] },
        rangers: { sco: [55, 2021], sco_cup: [34, 2022], sco_league_cup: [28, 2023] },
        galatasaray: { tur: [25, 2025], tur_cup: [19, 2025], tur_super: [17, 2023] },
        fenerbahce: { tur: [19, 2014], tur_cup: [7, 2023] },
        ahly: { egy: [45, 2025], egy_cup: [39, 2023], egy_super: [16, 2025], caf_super: [8, 2021], caf_conf: [1, 2014], caf_cwc: [4, 1993], arabcl: [1, 1996] },
        zamalek: { egy: [15, 2026], egy_cup: [29, 2025], caf_super: [5, 2024], caf_conf: [2, 2024], caf_cwc: [1, 2000], arabcl: [1, 2003] },
        esperance: { tun: [34, 2025], tun_cup: [16, 2025], caf_super: [1, 1995], caf_cwc: [1, 1998], caf_cup: [1, 1997], arabcl: [3, 2017] },
        raja: { mar: [13, 2024], caf_conf: [2, 2021], caf_super: [2, 2019], caf_cup: [1, 2003], arabcl: [2, 2020] },
        wydad: { mar: [22, 2022], mar_cup: [9, 2001], caf_super: [1, 2018], caf_cwc: [1, 2002], arabcl: [1, 1989] },
        'al-ain': { uae: [14, 2022], uae_cup: [7, 2018], gulfcl: [1, 2001] },
        'al-sadd': { qat: [18, 2025], arabcl: [1, 2001], gulfcl: [1, 1991] },
        'arabi-kw': { kuw: [17, 2021], gulfcl: [2, 2003] },
        'qadsia-kw': { kuw: [17, 2016], afc_cup: [1, 2014], gulfcl: [2, 2005] },
        boca: { arg: [35, 2022], sudam: [2, 2005] },
        river: { arg: [38, 2023], sudam: [1, 2014] },
        independiente: { arg: [16, 2002], sudam: [2, 2017] },
        santos: { bra: [8, 2004], bra_cup: [1, 2010], paulista: [22, 2016] },
        flamengo: { bra: [9, 2026], bra_cup: [5, 2024] },
        'sao-paulo': { bra: [6, 2008], bra_cup: [1, 2023], sudam: [1, 2012] },
        palmeiras: { bra: [12, 2023], bra_cup: [4, 2020] },
        penarol: {}
    },

    // أندية روجعت بطولاتها المحلية حتى صيف 2025م وحده. احذف النادي من هنا بعد مراجعته
    CHECKED_2025: ['celtic', 'rangers', 'galatasaray', 'fenerbahce', 'porto', 'benfica', 'sporting', 'ahly', 'esperance', 'raja', 'wydad', 'al-ain', 'al-sadd', 'arabi-kw', 'qadsia-kw', 'boca', 'river', 'independiente'],
    // ملاحظات على العدّ
    HON_NOTES: {
        athletic: 'يعد النادي كأس 1902م لقبًا خامسًا وعشرين، ولا يعدها الاتحاد الإسباني.',
        sociedad: 'ولا تُعد هنا كأس 1909م، وقد فاز بها النادي الذي سبقه.',
        juventus: 'ويعد النادي لقبي 2005 و2006م اللذين سُحبا في قضية كالتشوبولي، والعدد هنا هو الرسمي.',
        marseille: 'ولا يُعد لقب الدوري في 1993م، وقد سُحب في قضية الرشوة، ولم يُسحب لقب أوروبا.',
        fenerbahce: 'ويطالب النادي باحتساب بطولات وطنية قبل 1959م، فيبلغ عدده 28. والعدد هنا هو الرسمي.',
        sporting: 'ويضيف النادي إلى الدوري أربع بطولات لكأس البرتغال القديمة قبل 1938م.',
        flamengo: 'ويعد النادي لقب 1987م كذلك، والاتحاد البرازيلي يعده لسبورت ريسيفي.',
        santos: 'ومنها ستة ألقاب من الستينيات احتسبها الاتحاد البرازيلي دوريًا في 2010م.',
        palmeiras: 'ومنها ألقاب من الستينيات احتسبها الاتحاد البرازيلي دوريًا في 2010م. ويعد النادي كأس ريو 1951م لقبًا عالميًا.',
        boca: 'والدوري الأرجنتيني يُحسب فيه عهد الهواة والبطولتان القصيرتان في السنة.',
        river: 'والدوري الأرجنتيني يُحسب فيه عهد الهواة والبطولتان القصيرتان في السنة، وتختلف المصادر في عدد ألقاب ريفر.',
        penarol: 'ولم يُدرج عدد ألقاب الدوري الأوروغوياني: يختلف باحتساب ألقاب النادي الذي سبقه (CURCC).',
        roma: 'وكأس المعارض سبقت كأس الاتحاد الأوروبي، ولا يعدها الاتحاد الأوروبي من بطولاته.',
        barcelona: 'وكأس المعارض سبقت كأس الاتحاد الأوروبي، ولا يعدها الاتحاد الأوروبي من بطولاته.',
        valencia: 'وكأس المعارض سبقت كأس الاتحاد الأوروبي، ولا يعدها الاتحاد الأوروبي من بطولاته.',
        newcastle: 'وكأس المعارض سبقت كأس الاتحاد الأوروبي، ولا يعدها الاتحاد الأوروبي من بطولاته.',
        arsenal: 'وكأس المعارض سبقت كأس الاتحاد الأوروبي، ولا يعدها الاتحاد الأوروبي من بطولاته.'
    },

    // [الاسم, السعة, سنة الافتتاح, خط العرض, خط الطول, ملاحظة]
    STADIUMS: {
        alinma: ['ملعب مدينة الملك عبدالله الرياضية (الإنماء)', 62345, 2014, 21.763, 39.164],
        'kingdom-arena': ['المملكة أرينا', null, 2024, 24.79, 46.57, 'ملعب مغطى'],
        awwal: ['الأول بارك (ملعب جامعة الملك سعود)', null, 2015, 24.729, 46.626, 'حضر نهائي دوري أبطال آسيا 2 فيه 25,207 في مايو 2026م'],
        'sultan-abha': ['مدينة الأمير سلطان بن عبدالعزيز الرياضية بالمحالة', 20000, null, 18.265, 42.66],
        'abdullah-buraidah': ['مدينة الملك عبدالله الرياضية ببريدة', 25000, null, 26.366, 43.89],
        bernabeu: ['سانتياغو برنابيو', 83186, 1947, 40.453, -3.688],
        'camp-nou': ['كامب نو', 99354, 1957, 41.381, 2.123, 'السعة المسجلة قبل التوسعة. وفي أثنائها في 2026م يُفتح منه نحو 62 ألف مقعد، والهدف نحو 105 آلاف'],
        metropolitano: ['متروبوليتانو', 70813, 2017, 40.436, -3.599, 'في موضع ملعب قديم افتُتح في 1994م وأُعيد بناؤه'],
        'san-mames': ['سان ماميس', 53332, 2013, 43.264, -2.949],
        pizjuan: ['رامون سانشيز بيثخوان', 42714, 1958, 37.384, -5.971],
        mestalla: ['ميستايا', 49430, 1923, 39.475, -0.358, 'ينتقل النادي إلى نو ميستايا، ونحو 70 ألف مقعد فيه، وموعد افتتاحه المعلن 2027م'],
        anoeta: ['أنويتا (ريالي أرينا)', 42247, 1993, 43.301, -1.974],
        villamarin: ['بينيتو فيامارين', 60721, 1929, 37.356, -5.982, 'يُعاد بناؤه، والنادي في لا كارتوخا مؤقتًا'],
        'old-trafford': ['أولد ترافورد', 74244, 1910, 53.463, -2.291],
        anfield: ['أنفيلد', 61276, 1884, 53.431, -2.961],
        emirates: ['ملعب الإمارات', 60704, 2006, 51.555, -0.108],
        stamford: ['ستامفورد بريدج', 40044, 1877, 51.482, -0.191],
        etihad: ['ملعب الاتحاد', 61470, 2002, 53.483, -2.2],
        'spurs-stadium': ['ملعب توتنهام هوتسبير', 62850, 2019, 51.604, -0.066],
        'st-james': ['سانت جيمس بارك', 52719, 1880, 54.976, -1.622],
        'villa-park': ['فيلا بارك', 43205, 1897, 52.509, -1.885],
        'hill-dickinson': ['هيل ديكنسون', 52769, 2025, 53.425, -3.003, 'خلف غوديسون بارك الذي لعب فيه إيفرتون من 1892م'],
        'city-ground': ['سيتي غراوند', 30404, 1898, 52.94, -1.133],
        'allianz-turin': ['أليانز ستاديوم', 41507, 2011, 45.11, 7.641],
        'san-siro': ['سان سيرو (جوزيبي مياتزا)', 75817, 1926, 45.478, 9.124, 'اشتراه الناديان في نوفمبر 2025م، ويخططان لملعب جديد بجواره'],
        'olimpico-roma': ['الملعب الأولمبي', 70634, 1930, 41.934, 12.455],
        maradona: ['دييغو أرماندو مارادونا', 54732, 1959, 40.828, 14.193, 'سان باولو سابقًا'],
        'allianz-munich': ['أليانز أرينا', 75000, 2005, 48.219, 11.625],
        westfalen: ['فستفالن (سيغنال إيدونا بارك)', 81365, 1974, 51.493, 7.452, 'سعته المحلية مع الوقوف. وفي المباريات الأوروبية بالجلوس وحده نحو 66 ألفًا'],
        bayarena: ['باي أرينا', 30210, 1958, 51.038, 7.002],
        parc: ['بارك دي برانس', 48229, 1972, 48.841, 2.253, 'في الموضع ملعب منذ 1897م، والمبنى الحالي من 1972م'],
        velodrome: ['فيلودروم', 67394, 1937, 43.27, 5.396],
        'groupama-lyon': ['ملعب غروباما', 59186, 2016, 45.765, 4.982],
        arena: ['يوهان كرويف أرينا', 55445, 1996, 52.314, 4.942],
        dragao: ['دراغاو', 50033, 2003, 41.162, -8.584],
        luz: ['ملعب النور (دا لوز)', 68100, 2003, 38.753, -9.185],
        alvalade: ['جوزيه ألفالادي', 52095, 2003, 38.761, -9.161],
        'celtic-park': ['سلتيك بارك', 60411, 1892, 55.85, -4.206],
        ibrox: ['آيبروكس', 51700, 1899, 55.853, -4.309],
        rams: ['رامس بارك (علي سامي ين)', null, 2011, 41.103, 28.991],
        saracoglu: ['شكري سراج أوغلو', null, 1908, 40.988, 29.037],
        'cairo-stadium': ['استاد القاهرة الدولي', null, 1960, 30.069, 31.312],
        rades: ['ملعب حمادي العقربي برادس', null, 2001, 36.748, 10.273],
        'mohammed-v': ['مركب محمد الخامس', null, 1955, 33.583, -7.647],
        'hazza': ['استاد هزاع بن زايد', null, 2014, 24.246, 55.716],
        'jassim-sadd': ['استاد جاسم بن حمد', null, 1974, 25.267, 51.484],
        'sabah-salem': ['استاد صباح السالم', null, null, 29.33, 47.99],
        'hamad-qadsia': ['استاد محمد الحمد', null, null, 29.35, 48.02],
        bombonera: ['لا بومبونيرا', null, 1940, -34.636, -58.365],
        monumental: ['مونومنتال', null, 1938, -34.545, -58.45],
        avellaneda: ['ليبرتادوريس دي أمريكا', null, 2009, -34.67, -58.371],
        belmiro: ['فيلا بلميرو', null, 1916, -23.951, -46.339],
        maracana: ['ماراكانا', null, 1950, -22.912, -43.23],
        morumbi: ['مورومبي', null, 1960, -23.6, -46.72],
        'allianz-parque': ['أليانز باركي', null, 2014, -23.527, -46.678],
        'campeon-siglo': ['كامبيون ديل سيغلو', null, 2016, -34.796, -56.067]
    },

    // ملاعب كبيرة أخرى، لقائمة أكبر الملاعب
    BIG: [['ملعب الأول من مايو، بيونغ يانغ', 114000, 'كوريا الشمالية'], ['ويمبلي، لندن', 90000, 'إنجلترا'], ['ستاد دو فرانس، سان دوني', 81338, 'فرنسا'], ['لوجنيكي، موسكو', 81000, 'روسيا'], ['أتاتورك الأولمبي، إسطنبول', 77563, 'تركيا'], ['الأولمبي، برلين', 74475, 'ألمانيا']],

    // من يملك النادي اليوم؟
    OWNERS: {
        hilal: 'في 16 أبريل 2026م وُقّعت اتفاقية تستحوذ بها شركة المملكة القابضة على 70% من شركة النادي، من صندوق الاستثمارات العامة. وكان الصندوق يملك 75% منذ يونيو 2023م',
        nassr: 'صندوق الاستثمارات العامة: 75% منذ يونيو 2023م. وفي 19 أغسطس 2026م بدأ نقل ربع المؤسسة غير الربحية إليه',
        ahli: 'صندوق الاستثمارات العامة: 75% منذ يونيو 2023م. وفي 19 أغسطس 2026م بدأ نقل ربع المؤسسة غير الربحية إليه',
        ittihad: 'صندوق الاستثمارات العامة: 75% منذ يونيو 2023م. وفي 19 أغسطس 2026م بدأ نقل ربع المؤسسة غير الربحية إليه',
        qadsiah: 'شركة أرامكو السعودية، منذ 2023م',
        neom: 'شركة نيوم، منذ 2023م',
        diriyah: 'هيئة تطوير بوابة الدرعية، منذ 2023م',
        kholood: 'مجموعة هاربورغ الأمريكية، وصاحبها بن هاربورغ، منذ 2025م',
        _sa: 'نادٍ تشرف عليه وزارة الرياضة'
    },

    // هدافو الدوري السعودي: [سنة نهاية الموسم, اللاعب, النادي, الأهداف, ملاحظة]
    SPL_SCORERS: [
        [1977, 'ناصر عيد', 'qadsiah', 12], [1978, 'معتمد خوجلي', 'ahli', 14], [1979, 'ماجد عبدالله', 'nassr', 18, 'وفي قوائم أخرى 13'], [1980, 'ماجد عبدالله', 'nassr', 17], [1981, 'ماجد عبدالله', 'nassr', 21], [1982, 'خالد المعجل', 'shabab', 22], [1983, 'ماجد عبدالله', 'nassr', 14], [1984, 'حسام أبو داود', 'ahli', 14], [1985, 'هذال الدوسري', 'hilal', 15], [1986, 'ماجد عبدالله', 'nassr', 15], [1987, 'محمد السويدي', 'ittihad', 17], [1989, 'ماجد عبدالله', 'nassr', 19],
        [1999, 'عبيد الدوسري', 'wehda', 20], [2000, 'حمزة إدريس', 'ittihad', 33], [2014, 'ناصر الشمراني', 'hilal', 21], [2015, 'عمر السومة', 'ahli', 22], [2016, 'عمر السومة', 'ahli', 27], [2017, 'عمر السومة', 'ahli', 24], [2019, 'عبدالرزاق حمدالله', 'nassr', 34], [2020, 'عبدالرزاق حمدالله', 'nassr', 29], [2024, 'كريستيانو رونالدو', 'nassr', 35], [2025, 'كريستيانو رونالدو', 'nassr', 25]
    ],
    SPL_ALLTIME: [['ماجد عبدالله', 189, 'النصر', '1977–1997م'], ['ناصر الشمراني', 166, 'الوحدة والشباب والهلال والاتحاد', '2003–2019م'], ['عبدالرزاق حمدالله', 161, 'النصر والاتحاد والشباب والتعاون', 'منذ 2018م'], ['عمر السومة', 161, 'الأهلي والعروبة والحزم', '2014–2026م'], ['محمد السهلاوي', 111, 'القادسية والنصر والشباب والتعاون', '2005–2021م']],

    // هدافو كأس العالم عبر التاريخ، وهدافو كل نسخة
    WC_ALLTIME: [['كيليان مبابي', 'فرنسا', 22], ['ليونيل ميسي', 'الأرجنتين', 21], ['ميروسلاف كلوزه', 'ألمانيا', 16], ['رونالدو', 'البرازيل', 15], ['غيرد مولر', 'ألمانيا', 14], ['هاري كين', 'إنجلترا', 14], ['جوست فونتين', 'فرنسا', 13], ['ساندور كوتشيش', 'المجر', 11], ['بيليه', 'البرازيل', 11], ['يورغن كلينسمان', 'ألمانيا', 11], ['كريستيانو رونالدو', 'البرتغال', 11]],
    WC_BOOTS: { 1930: ['غييرمو ستابيلي', 8], 1934: ['أولدريخ نييدلي', 5], 1938: ['ليونيداس', 7], 1950: ['أديمير', 9, 'وعند الفيفا 8'], 1954: ['ساندور كوتشيش', 11], 1958: ['جوست فونتين', 13], 1962: ['ستة لاعبين', 4], 1966: ['أوزيبيو', 9], 1970: ['غيرد مولر', 10], 1974: ['غرزيغور لاتو', 7], 1978: ['ماريو كيمبس', 6], 1982: ['باولو روسي', 6], 1986: ['غاري لينيكر', 6], 1990: ['سالفاتوري سكيلاتشي', 6], 1994: ['سالينكو وستويتشكوف', 6], 1998: ['دافور شوكر', 6], 2002: ['رونالدو', 8], 2006: ['ميروسلاف كلوزه', 5], 2010: ['مولر وفورلان وسنايدر وفيا', 5], 2014: ['خاميس رودريغيز', 6], 2018: ['هاري كين', 6], 2022: ['كيليان مبابي', 8], 2026: ['كيليان مبابي', 10] },

    // أرقام قياسية قد يتجاوزها لاعب ما زال يلعب، أو موسم جديد
    RECORDS: {
        worldcup: [['هداف البطولة', 'كيليان مبابي، 22 هدفًا في ثلاث نسخ. ثم ميسي 21'], ['أكثر الأهداف في نسخة للاعب', 'جوست فونتين، 13 في 1958م'], ['أكثر نسخة أهدافًا', '2026م، بعد أن صارت 104 مباريات'], ['أكثر من شارك', 'البرازيل، في النسخ كلها']],
        ucl: [['هداف البطولة', 'كريستيانو رونالدو، 140 هدفًا'], ['أكثر من فاز بها لاعبًا', 'ستة ألقاب: خينتو، وكارفاخال وكروس ومودريتش وناتشو'], ['أكثر من فاز بها مدربًا', 'كارلو أنشيلوتي، خمسة'], ['أكبر فوز في نهائي', 'باريس سان جيرمان 5–0 إنتر، 2025م'], ['أسرع هدف في نهائي', 'باولو مالديني، 50 ثانية، 2005م']],
        uel: [['أكثر المدربين فوزًا', 'أوناي إيمري، خمسة: ثلاثة مع إشبيلية، ثم فياريال، ثم أستون فيلا'], ['أكثر الأهداف في نسخة', 'راداميل فالكاو، 17 في موسم 2010–2011م']],
        eng: [['هداف الدوري الممتاز', 'ألان شيرر، 260 هدفًا منذ 1992م'], ['أكثر الأهداف في موسم من 38 مباراة', 'إرلينغ هالاند، 36 في 2022–2023م'], ['أكثر النقاط', 'مانشستر سيتي، 100 في 2017–2018م'], ['بلا خسارة', 'أرسنال 2003–2004م، وبريستون 1888–1889م']],
        esp: [['الهداف التاريخي', 'ليونيل ميسي، 474 هدفًا'], ['أكثر الأهداف في موسم', 'ميسي، 50 في 2011–2012م'], ['أكثر النقاط', '100: ريال مدريد 2012م، وبرشلونة 2013م'], ['بلا خسارة', 'أتلتيك بلباو 1930م، وريال مدريد 1932م']],
        ita: [['الهداف التاريخي', 'سيلفيو بيولا، 274 هدفًا'], ['أكثر الأهداف في موسم', '36: غونزالو هيغواين 2016م، وتشيرو إيموبيلي 2020م'], ['بلا خسارة', 'ميلان 1992م، ويوفنتوس 2012م'], ['أطول سيطرة', 'يوفنتوس، تسعة ألقاب متتالية 2012–2020م']],
        ger: [['الهداف التاريخي', 'غيرد مولر، 365 هدفًا'], ['أكثر الأهداف في موسم', 'روبرت ليفاندوفسكي، 41 في 2020–2021م'], ['أكثر أهداف فريق في موسم', 'بايرن، 122 في 2025–2026م'], ['بلا خسارة', 'باير ليفركوزن 2023–2024م'], ['أطول سيطرة', 'بايرن، أحد عشر لقبًا متتاليًا 2013–2023م']],
        fra: [['الهداف التاريخي', 'ديليو أونيس، 299 هدفًا'], ['أكثر الأهداف في موسم', 'يوسيب سكوبلار، 44 في 1970–1971م'], ['أكثر النقاط', 'باريس سان جيرمان، 96 في 2015–2016م'], ['أطول سيطرة', 'ليون، سبعة ألقاب متتالية 2002–2008م']],
        euro: [['الهداف التاريخي', 'كريستيانو رونالدو، 14 هدفًا'], ['أكثر الأهداف في نسخة', 'ميشيل بلاتيني، 9 في 1984م'], ['أصغر من سجل', 'لامين يامال، 16 سنة و362 يومًا، 2024م']],
        copa: [['الهداف التاريخي', '17: نوربرتو منديز من الأرجنتين، وزيزينيو من البرازيل'], ['أكثر المشاركات', 'ليونيل ميسي، 39 مباراة']],
        asian: [['الهداف التاريخي', 'علي دائي، 14 هدفًا'], ['أكثر الأهداف في نسخة', 'المعز علي، 9 في 2019م'], ['أكثر النهائيات متتالية', 'السعودية، خمسة من 1984 إلى 2000م']],
        acl: [['أكثر الأندية فوزًا', 'الهلال، أربعة'], ['ألقاب متتالية في عهد دوري الأبطال', 'الاتحاد 2004 و2005م، والأهلي 2025 و2026م']],
        gulf: [['أكثر الأهداف في نسخة', 'حسين سعيد من العراق، 10 في 1979م'], ['الهداف التاريخي', 'جاسم يعقوب من الكويت، 18 هدفًا']],
        cwc: [['الهداف التاريخي', 'كريستيانو رونالدو، 7 أهداف'], ['أكثر الأندية فوزًا', 'ريال مدريد، خمسة']],
        lib: [['الهداف التاريخي', 'ألبرتو سبنسر، 54 هدفًا'], ['أكثر الأندية فوزًا', 'إندبندينتي، سبعة']],
        spl: [['الهداف التاريخي', 'ماجد عبدالله، 189 هدفًا'], ['أكثر الأهداف في موسم', 'كريستيانو رونالدو، 35 في 2023–2024م'], ['بلا خسارة', 'الاتفاق 1983م، والشباب 2012م، والهلال 2024م']]
    },

    // سجل كل منتخب في كأس العالم: [مشاركات, لعب, فاز, تعادل, خسر, له, عليه]. محسوب من نتائج المباريات، وركلات الترجيح تعادل
    TEAM_STATS: {
        saudi: [7, 22, 4, 4, 14, 15, 49], brazil: [23, 119, 79, 20, 20, 247, 112], germany: [21, 116, 70, 22, 24, 243, 135], italy: [18, 83, 45, 21, 17, 128, 77], argentina: [19, 96, 54, 17, 25, 171, 109], france: [17, 81, 45, 14, 22, 156, 95], uruguay: [15, 62, 25, 15, 22, 92, 80], spain: [17, 75, 38, 18, 19, 122, 76], england: [17, 82, 38, 23, 21, 124, 80],
        egypt: [4, 12, 1, 5, 6, 13, 19], morocco: [7, 29, 8, 9, 12, 30, 33], algeria: [5, 17, 4, 4, 9, 18, 28], tunisia: [7, 21, 3, 5, 13, 16, 38], iraq: [2, 6, 0, 0, 6, 2, 16], kuwait: [1, 3, 0, 1, 2, 2, 6], qatar: [2, 6, 0, 1, 5, 3, 17], uae: [1, 3, 0, 0, 3, 2, 11], jordan: [1, 3, 0, 0, 3, 3, 8]
    }
};
