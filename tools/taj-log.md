# سجل عمل «تاج الرسائل»

اقرأه قبل البحث، وحدّث قسم رفك بعد كل دفعة. وهو يوفر على من بعدك إعادة البحث.
وطريقة إضافة رسالة أو رف في CLAUDE.md، وحقول الرسالة في أول taj-data.js.

**شرط الدخول:** جمال، أو غرابة، أو أثر، أو كشف لحياة زمنها. والرسالة العادية لا تدخل ولو اشتهر كاتبها.
**النص:** العربي القديم بلفظ كتابه. وغير العربي ترجمتنا عن الأصل أو عن ترجمة حرة الحقوق. ومن مات قبل أقل من سبعين سنة فمعنى رسالته بعبارتنا وجملة قصيرة منها.

## الإضافة العربية الكبرى: المجموعات
خذ أول مجموعة غير محجوزة، واكتب عندها «قيد العمل»، وارفع السجل فورًا. فإذا أتممتها فاكتب «تمت» وخذ التي بعدها.
- **المجموعة (أ):** صدر الإسلام والأمويون، والعباسيون — **تمت** (1 يناير 2027)
- **ما بعدها من القائمة:** المجموعتان (ب) و(ج) حلّت محلهما القائمة `tools/taj-candidates.tsv`: فيها كل رسالة مرشحة وحالها، وما اكتمل جرده من المصادر. فاكتب منها، ولا تُعد البحث.
- **رُفع الحجز (1 يناير 2027):** كُتب كل ما في القائمة من buyid وwomen وulama وandalus وmamluk وabbasid وearly-islam. وبقي في القائمة مرشحون قليلون. فمن أراد أن يكمل فليبدأ بالمصادر المكتوب عندها «لم يبدأ» و«لم يكتمل» في أول القائمة.
- **تمت لمحادثة ثانية (1 يناير 2027):** رف modern-arab كله، وملف `taj-buyid-2.js`، وما **ليس في القائمة** من andalus وmamluk: ريحانة الكتاب، والتعريف بابن خلدون، والقلائد، والحلة السيراء، وإعتاب الكتاب، والسلوك، ومفرج الكروب، واتعاظ الحنفا، ونهاية الأرب.
- **رف جديد:** jahiliyya (الجاهلية وملوك العرب) — **تمت** الدفعة الأولى.
- **البرديات العربية:** لم تُكتب. نصوصها في أطروحة خالد يونس (ليدن 2013م، 43 رسالة) وفي مقالات سيبستاين، ولم تُفتح ملفاتها. فإن أرفق صاحب الموقع الملف كُتبت منه.

## مصادر كاملة النص تُفتح من GitHub دون إذن
- OpenITI (مستودعات 0025AH إلى 1450AH): كتب التراث العربي بأرقام المجلد والصفحة. نافعة لكل الرفوف العربية
- **ونصوص غير العرب من GITenberg تُنزَّل هكذا:** ابحث في api.github.com عن العنوان مع `org:GITenberg`، ثم `git clone --depth 1 --filter=blob:none --no-checkout`، ثم `git show HEAD:<الرقم>.txt`.
- GITenberg: كتب غوتنبرغ، ومنها مراسلات نابليون وموزارت وبيتهوفن وسيفينييه وآدامز وتشيخوف وداروين وكيتس
- papyri/idp.data: برديات اليونان والرومان ومصر الإسلامية بنصها الأصلي
- princetongenizalab/pgp-text: أوراق الجنيزة
- PerseusDL: النصوص اليونانية واللاتينية
- نصوص نوفغورود في restoring-ancient-russian-texts، ونصوص الصين في daizhigev20 وchinesenotes.com، واليابان في aozorabunko_text
- bvirrion/one-world-history-book: وثائق مترجمة حرة الحقوق من كل القارات

## الشرق القديم ومصر (ancient)
- **الحال:** 10 رسالة
- **المكتوب:** pepi-harkhuf، nanni-ea-nasir، iddin-sin-mother، burnaburiash-akhenaten، abdi-heba، ankhesenamun-hittite، hattusili-iron، letter-dead-wife، lachish، elephantine
- **ما بُحث:** رسائل العمارنة (ترجمة غوتنبرغ 26145)، ولخيش، وإلفنتين، والرسائل إلى الموتى، ومختارات بابلية قديمة
- **واعدة لم تُكتب:** رسائل ماري (زمري ليم وزوجته شيبتو)، ومراسلات تجار كانيش الآشوريين ونسائهم، ورسائل دير المدينة، ورسالة رمسيس الثاني إلى خاتوشيلي، ورسائل علماء آشور إلى أسرحدون
- **رُفضت:** رسالة تارام كوبي إلى زوجها: لم نصل إلى نص موثق كامل لها

## اليونان والرومان (classical)
- **الحال:** 12 رسالة
- **المكتوب:** philip-sparta، epicurus-last، cicero-terentia، sulpicius-cicero، hilarion-alis، seneca-time، severa-birthday، pliny-vesuvius، pliny-trajan، apion-father، irene-consolation، theon-father
- **ما بُحث:** شيشرون إلى أهله، وبلينيوس الكتاب 10 و6، وسينيكا، وفيندولاندا 291، ومختارات البردي
- **واعدة لم تُكتب:** شيشرون إلى أتيكوس (وفاة توليا)، وبلينيوس عن الأشباح وعن دلفين هيبو، وفرونتو وماركوس أوريليوس، ورسائل زينون من مصر البطلمية، وديونيسيوس الجندي الهارب من ديونه
- **رُفضت:** رسائل أفلاطون عدا السابعة: مشكوك فيها ولا جمال يشفع لها

## بيزنطة وأوروبا الوسيطة (medieval)
- **الحال:** 8 رسالة
- **المكتوب:** novgorod-752، heloise-abelard، prester-john، geniza-david، student-money، dante-refusal، joan-english، margery-valentine
- **ما بُحث:** نوفغورود 752، وهيلويز وأبيلار، وداود بن ميمون، ورسائل الطلاب، ودانتي، وجان دارك، وآل باستون، رسائل كاترين السيينية (غوتنبرغ 7403): رسالتها إلى أمها قبل عودتها من أفينيون تصلح
- **واعدة لم تُكتب:** كاترين السيينية إلى غريغوريوس الحادي عشر (نصها في غوتنبرغ 7403)، وبترارك إلى شيشرون، ولوبوس الفريري في طلب الكتب، وأونفيم الطفل من نوفغورود، وستيفن بلوا إلى أديل من أنطاكية

## صدر الإسلام والأمويون (early-islam)
- **الحال:** 66 رسالة
- **المكتوب:** prophet-heraclius، musaylima، khalid-persia، umar-abu-musa، umar-amr-famine، umar-nile، muawiya-rum، abdulmalik-hajjaj، hasan-dunya، umar2-adi، nasr-marwan، abdulhamid-family، kaab-ghassan، uqaysh-adim، prophet-negus، prophet-khosrow، abubakr-khalid، abubakr-ahd، khalid-iyad، umar-taun، umar-utba، muadh-umar، umar-amr-wealth، umar-sharib، umar-abu-jandal، abu-mukhtar، salman-abu-darda، aisha-muawiya، ali-ibn-abbas، ali-hasan-wasiyya، ali-ibn-hunayf، najda-ibn-abbas، ibn-umar-bay-a، hanafiyya-husayn، kufa-husayn، hajjaj-qatari، muhallab-hajjaj، muhallab-fath، hajjaj-walid-sira، abdulaziz-abdulmalik، sulayman-walid، qutayba-three، yazid-hisham، fartuna، umar2-captives، umar2-candles، umar2-jabi، hasan-umar2-short، hasan-umar2-just، shurayh-taun، ghaylan-ibn، ibn-muawiya-itab، ibn-muawiya-habs، abu-muslim-saif، umar2-shat، walid-rum، shurayh-muallim، abu-aswad-juraz، najda-nafi، bakr-dua، umar-ibnuhu، ali-husayn-zawaj، hind-umar2، umar-hisham، abutalib-negus، kaab-bujayr
- **ما بُحث:** الصحيحان والسنن، والطبري، وابن سعد، والبلاذري، وفتوح مصر، والعقد الفريد، وعيون الأخبار، والبيان والتبيين، والكامل للمبرد والتعازي له، وحلية الأولياء، ونهج البلاغة بمقابلة ما قبله، والأموال لأبي عبيد، والتذكرة الحمدونية، ونثر الدر
- **واعدة لم تُكتب:** برديات قرة بن شريك (نصها يحتاج إلى نشرة موثوقة)، وعثمان إلى الأمصار في جمع المصاحف (الخبر في البخاري بلا نص الكتاب)، والحجاج إلى الوليد في جواب التعزية (المدائني 50)، وعبد الملك وأخوه محمد في فتح مصر
- **رُفضت:** مراسلات علي ومعاوية المطولة في صفين: أكثرها من طريق أبي مخنف ونصر بن مزاحم، وهما متروكان، وفيها ما لا يثبت عن الصحابة. ورسائل بين عمر وهرقل من الكتب المتأخرة: لا سند لها. وكتاب المقوقس: نسخه المتداولة متأخرة

## العباسيون (abbasid)
- **الحال:** 63 رسالة
- **المكتوب:** mansur-nafs-zakiyya، aslami-mahdi، dead-to-dead، rashid-nikephoros، tahir-victory، zubayda-mamun، tahir-son، abu-muslim-mansur، mansur-salm، awzai-lubnan، ibn-mubarak-fudayl، ibn-mubarak-ulayya، khalil-sulayman، musa-rashid، yahya-rashid، abdulmalik-fakiha، kisai-raqashi، khatam-fadl، ibrahim-mamun، amr-jund، amr-shafaa، attabi-ana، ahmad-yusuf-gift، suli-zayyat، suli-anat، hasan-matar، rawda-jawab، ayyam-hajr، said-nawruz، jahiz-zaman، abu-ayna-donkey، abu-ayna-zar، ibn-muqaffa-bint، atahiya-habs، ibn-muqla-habs، jahiz-zayyat، sahl-bukhl، abu-yusuf-rashid، umm-tazawwajat، dabba-taziya، sufyan-rashid-fake، sufyan-abbad، tulun-abbas، ikhshid-romanos، mamun-theophilos، fadl-said، tuffaha، ibn-sammak-rashid، ibn-mutazz-muaddib، ibn-mukram-tanassul، majnun-majnun، hait-waqa، marid-ab، yahya-shair-marid، mutasim-tahir، ishaq-mawsili، hakim-hajr، kullaka، maazul، ibn-azhar-aqlam، hasan-sahl-marid، imraa-abiha، baqqal-shafii
- **ما بُحث:** الطبري، والعقد الفريد (فصول المودة والعتاب والتنصل والشكر والزيارة، ج4)، وعيون الأخبار، وزهر الآداب، وصبح الأعشى ج7، والبصائر، ونثر الدر، والتذكرة الحمدونية، والموشى، ورسائل الجاحظ والبخلاء، ورسائل البلغاء لكرد علي، والفرج بعد الشدة، ومعجم الأدباء، وحلية الأولياء، وكتاب الخراج
- **واعدة لم تُكتب:** رسالة ابن المقفع في الصحابة (سياسية طويلة)، وتهاني الولاية والحج والفطام (عيون الأخبار 3: 80–83)، وابن المدبر في جواب العتاب (العقد 4: 313)، وابن المقفع في تعزية بنت (رسائل البلغاء)، ورسائل برثا ملكة الإفرنج إلى المكتفي (لم نجد نصها في الكتب التي عندنا)، ورسالة الشافعي وابن مهدي (لم نجد نص كتاب بينهما)، والمعتصم وتوفيل
- **رُفضت:** رسالة سفيان إلى الرشيد: مصنوعة، وكُتبت مع بيان ذلك.

## الفاطميون وبنو بويه والحمدانيون (buyid)
- **الحال:** 25 رسالة
- **المكتوب:** sabi-thawr، ibn-nasr-anz، sabi-zawaj-umm، sabi-tifl، sabi-kabsh، badi-mikali-bahr، badi-shamata، badi-mikali-dayf، badi-ghadab-ashiq، badi-taziya-ab، ibn-amid-ramadan، ibn-amid-dahr، ibn-amid-arwah، abu-nafis-abbadani، maarri-ahl-maarra، maarri-khaluh-umm، kushajim-tabbakh، firas-umm، firas-sayf، sayf-nasir، tamthil-aziz، adid-nuraddin، badawiyya-mayyah، ghufran، hakim-qadi
- **ما بُحث:** يتيمة الدهر، وزهر الآداب، والتذكرة الحمدونية، ومعجم الأدباء، ووفيات الأعيان، ونثر الدر، والصداقة والصديق، وديوان أبي فراس، والكامل، واتعاظ الحنفا، والمقفى، ونفح الطيب، ورسالة الغفران
- **واعدة لم تُكتب:** رسائل المعري المطبوعة، ورسائل الصاحب، وسجلات المستنصر إلى اليمن، والسيدة أروى، والظاهر بخطه إلى بدر (اتعاظ 2: 130)، وطلائع بن رزيك وأسامة بن منقذ (الروضتين 1: 363 و389)، وأبو فراس إلى غلاميه (اليتيمة 1: 90)
- **رُفضت:** بديع الزمان في وال معزول: فحش. وقصيدة نقفور إلى المطيع وجوابها: طويلة، وأكثرها سباب ديني

## الأندلس والمغرب (andalus)
- **الحال:** 30 رسالة
- **المكتوب:** wallada-ibn-zaydun، ibn-zaydun-prison، alfonso-fan، yusuf-alfonso، almohad-alfonso، boabdil-fez، moriscos-bayezid، musa-hashr، hassana-hakam، mushafi-mansur، shuhayd-hazm، hazliyya، ammar-mutamid، mutawakkil-kurunb، qabturnuh-baz، buthayna-mutamid، mutamid-labbana، shilbiyya-mansur، hafsa-khatt، ibn-said-wasiyya، abbar-siniyya، khatib-khaldun، mutamid-rashid-zallaqa، hakam-abu-ibrahim، fath-ibn-tashfin، ibn-rabib-iara، ibn-malik-fath، marwani-aziz، khadduj-akh، tarif-taziya
- **ما بُحث:** نفح الطيب، والذخيرة، والحلة السيراء، والقلائد، والإحاطة، وريحانة الكتاب، والتعريف بابن خلدون، وأزهار الرياض، وفتوح مصر
- **واعدة لم تُكتب:** أبو الحسن المريني إلى الملك الصالح في المصحف (نفح 4: 386، طويلة)، وابن القبطورنة يطلب كحلًا (الذخيرة ق2 ص772)، وابن الخطيب إلى السلطان عند فراره، ورسالة ابن تومرت إلى المرابطين، وما بقي في القائمة
- **رُفضت:** نزهون والكتندي: فيها فحش. وحفصة إلى أبي جعفر «أزورك أم تزور»: غزل مكشوف

## الأيوبيون والمماليك (mamluk)
- **الحال:** 23 رسالة
- **المكتوب:** richard-saladin، fadil-condolence، hulagu-qutuz، baybars-bohemond، ibn-taymiyya-mother، salih-turanshah، louis-salih، turanshah-ghifara، mustasim-rajul، acre-last، matruh-mashaqqa، ansari-bab، habasha-baybars، ghazan-nasir، barquq-timur، fadil-nil، fadil-hajj، fadil-hattin، fadil-hashishi، fadil-khatib-aydhab، fadil-ayyub-taziya، fadil-mashtub، imad-mishmish
- **ما بُحث:** السلوك، ونهاية الأرب، والنوادر السلطانية، ومفرج الكروب، وصبح الأعشى ج7 و8، وثمرات الأوراق
- **واعدة لم تُكتب:** قلاوون إلى أحمد تكودار (صبح 7: 257)، وابن حجة في وفاء النيل (ثمرات 1: 278)، وفردريك والكامل: وصلت أخبارها ومسائلها ولم نجد نص رسالة، وما بقي في القائمة
- **رُفضت:** 

## العلماء والزهاد (ulama)
- **الحال:** 0 رسالة
- **المكتوب:** 
- **ما بُحث:** حلية الأولياء (الصيغ الصريحة)، والعقد، والحمدونية، والبصائر، وسير أعلام النبلاء
- **واعدة لم تُكتب:** رسالة الشافعي إلى ابن مهدي، والغزالي إلى سلاطين زمانه، ومالك وابن وهب

## نساء العرب (women)
- **الحال:** 0 رسالة
- **المكتوب:** 
- **ما بُحث:** نثر الدر ج4، ووفيات الأعيان، والوزراء للجهشياري
- **واعدة لم تُكتب:** زبيدة في الأمين (في العباسيين)، وأروى الصليحية، وولادة (في الأندلس)، وضيفة خاتون

## العثمانيون والترك (ottoman)
- **الحال:** 1 رسالة
- **المكتوب:** suleiman-francis
- **واعدة لم تُكتب:** بايزيد وتيمور، وسليم وإسماعيل الصفوي، وليدي مونتاغيو
- **رُفضت:** رسالة القوزاق إلى السلطان مصنوعة، وفيها فحش، فلا تدخل إلا بتعريف بلا نص

## فارس وآسيا الوسطى (persia)
- **الحال:** 2 رسالة
- **المكتوب:** ardawan-ardashir، sogdian-miwnay
- **ما بُحث:** تاريخ الطبري في الأكاسرة، والرسائل الصغدية
- **واعدة لم تُكتب:** الرسالة الصغدية الثانية عن سقوط لويانغ، والغزالي إلى سنجر، ورشيد الدين إلى أبنائه، وناصر الدين شاه، وجمال الدين الأفغاني إلى الشيرازي في التنباك

## المغول (mongol)
- **الحال:** 1 رسالة
- **المكتوب:** guyuk-innocent
- **واعدة لم تُكتب:** أرغون إلى فيليب 1289م، وأولجايتو إلى فيليب، وهولاكو إلى لويس التاسع، وتيمور إلى شارل السادس
- **رُفضت:** رسالة تيمور إلى شارل السادس: لم يُفتح نصها الفارسي، وهو في ويكي مصدر الفارسية

## الهند (india)
- **الحال:** 3 رسالة
- **المكتوب:** calicut-manuel، aurangzeb-azam، gandhi-hitler
- **واعدة لم تُكتب:** أكبر إلى فيليب الثاني، وأورنغزيب إلى معلمه، وغالب إلى أصحابه، وطاغور إلى نائب الملك، وراني جهانسي

## الصين (china)
- **الحال:** 8 رسالة
- **المكتوب:** heifu-jing، sima-qian، zhuge-son، li-mi، qianlong-george، lin-zexu-victoria، zeng-family، lin-juemin
- **ما بُحث:** «ونشوان» و«كتاب جين» و«كتاب سُوِي» ورسائل تسنغ غوفان وألواح شويهودي
- **واعدة لم تُكتب:** لي سي في طرد الغرباء، وتساو بي إلى وو جي، وكتاب شي كانغ في قطع الصداقة، وتساو شيويه، ولين جوه مين إلى زوجته 1911م
- **رُفضت:** النص الصيني لرسالة تشيان لونغ لم نقف عليه، فتُرك سطره الأصلي

## اليابان وكوريا وجنوب شرق آسيا (east-asia)
- **الحال:** 3 رسالة
- **المكتوب:** shotoku-sui، won-mother، kartini-stella
- **واعدة لم تُكتب:** موراساكي ومعاصروها، ونوبوناغا إلى زوجة هيديوشي، وهيديوشي إلى أمه وابنه، ورسائل جيونغ ياك يونغ إلى ابنيه من المنفى
- **رُفضت:** رسالة نوبوناغا إلى نيني: لم نصل إلى نصها، وهي واعدة جدًا

## إيطاليا وإسبانيا والبرتغال (south-europe)
- **الحال:** 4 رسالة
- **المكتوب:** portuguese-nun، machiavelli-vettori، columbus-santangel، leonardo-sforza
- **واعدة لم تُكتب:** ميكيلانجيلو إلى أهله، وغاليليو إلى كاستيلي، وفيسبوتشي، ولوبي دي أغيري
- **رُفضت:** رسائل فيسبوتشي: فيها مصنوع كثير

## فرنسا (france)
- **الحال:** 5 رسالة
- **المكتوب:** sevigne-lauzun، fenelon-louis، napoleon-josephine، hugo-butler، zola-accuse
- **ما بُحث:** سيفينييه ونابليون وهوغو وزولا وفينيلون من غوتنبرغ
- **واعدة لم تُكتب:** فولتير وروسو، وماري أنطوانيت الأخيرة، وديدرو إلى صوفي فولان، ومدام رولان، وبودلير إلى أمه، وفلوبير إلى لويز كوليه

## بريطانيا وأيرلندا (britain)
- **الحال:** 3 رسالة
- **المكتوب:** montagu-smallpox، johnson-chesterfield، keats-fanny
- **واعدة لم تُكتب:** إليزابيث وماري، ورالي إلى زوجته، ونلسون، وكولينغوود، وأوسكار وايلد، وروبرت براونينغ وإليزابيث باريت
- **رُفضت:** إليزابيث إلى ماري ملكة اسكتلندا، ورسالة ماري الأخيرة: لم نصل إلى نص موثق في هذه الدفعة

## ألمانيا والنمسا وهولندا (german)
- **الحال:** 7 رسالة
- **المكتوب:** luther-hans، junius-veronica، maria-theresa، mozart-bullinger، beethoven-immortal، van-gogh-theo، kafka-father
- **واعدة لم تُكتب:** ليوبولد موزارت، وغوته، وريلكه

## روسيا وشرق أوروبا (russia)
- **الحال:** 3 رسالة
- **المكتوب:** dostoevsky-brother، chekhov-nikolai، tolstoy-gandhi
- **واعدة لم تُكتب:** إيفان الرهيب وكوربسكي، وبوشكين، وتشايكوفسكي وفون مك

## أفريقيا (africa)
- **الحال:** 5 رسالة
- **المكتوب:** bello-george، mahdi-gordon، afonso-joao، tewodros-rassam، lobengula-victoria
- **واعدة لم تُكتب:** رسائل كيلوة العربية، وخيليف التمبكتي، وعثمان دان فوديو، والأمهرية والسواحلية، ومراسلات سامورائي وفرنسا، ورسائل الجنود الأفارقة

## أمريكا الشمالية (north-america)
- **الحال:** 8 رسالة
- **المكتوب:** franklin-strahan، abigail-john، bedell-lincoln، ballou-sarah، lincoln-bixby، jourdon-anderson، lincoln-minor، chief-seattle
- **واعدة لم تُكتب:** بانكر وجيفرسون وجوابه، وإميلي ديكنسون إلى هيغنسون، وسبوتسوود رايس، وهيلين كيلر

## أمريكا اللاتينية والسكان الأصليون (latin-america)
- **الحال:** 3 رسالة
- **المكتوب:** guaman-poma، maya-philip، bolivar-jamaica
- **واعدة لم تُكتب:** كورتيس، وسور خوانا إلى فيلوثيا، ومانويلا ساينز، وبوليفار إلى سانتاندير

## العرب في العصر الحديث والمهجر (modern-arab)
- **الحال:** 12 رسالة
- **المكتوب:** abduh-tolstoy، gibran-may، yafa-1799، barudi-arslan، abduh-rafii، may-bahitha، hafiz-babli، hafiz-walima، shawqi-hafiz، rafii-itr، amin-walad، menou-diwan
- **ما بُحث:** شوقي أو صداقة أربعين سنة، وديوان حافظ، ووحي القلم، وأوراق الورد، وباحثة البادية، وإلى ولدي، وعجائب الآثار للجبرتي، وتراجم مشاهير الشرق، والنظرات
- **واعدة لم تُكتب:** رسائل الرافعي إلى أبي رية (ليست في المصادر المفتوحة)، ورسائل الأمير عبد القادر إلى أسقف الجزائر وإلى الإمام شامل (لم نجد نصها العربي الأصلي، والمتداول ترجمة عن الفرنسية)، ورسائل الأفغاني إلى الشيرازي
- **رُفضت:** رسالة عمر المختار إلى غراتسياني المتداولة: مقال أدبي كتبه غيره على لسانه، ولم نجد وثيقة. ورسالة الشهداء الثلاثة سنة 1930: لم نجد لها أصلًا موثقًا

## الجزيرة العربية (arabia)
- **الحال:** 50 رسالة (31 ديسمبر 2026)
- **المكتوب:** hasan-makka، abu-hazim-zuhri، layth-malik، malik-umari، zahra-socotra، salt-socotra، abu-dawud-makka، mahdi-qarmati، muizz-asam، asma-loaf، queen-arwa، aden-siege، ben-yiju، saladin-makka، qatada-nasir، baybars-abu-numayy، muzaffar-doctor، suleiman-mutahhar، middleton-cask، aurangzeb-riddle، oman-yemen-guns، ibn-abdulwahhab-makka، ibn-abdulwahhab-suwaylim، jurai-najd، abu-nabhan، napoleon-ghalib، ghalib-mansur، napoleon-muscat، turki-justice، said-jackson، ibn-hasan-diriyah، abdullatif-riyadh، dilmun-dates، himyar-mundhir، barquq-anan، bedouin-bombay، mubarak-swapped، bell-hail، ibnsaud-princes، mcmahon-husayn، enver-husayn، fakhri-wingate، ibnsaud-abdullah، duwaysh-salim، jeddah-husayn، ibnsaud-jeddah، ibnsaud-yahya، roosevelt-abdulaziz، aden-husband، aden-shipwreck
- **ما بُحث:** من OpenITI: تحفة الأعيان للسالمي، وتاريخ اليمن لابن الوزير، والبدر الطالع، وسمط النجوم، وإتحاف الورى، والسلوك للجندي، والسجلات المستنصرية، والرسائل الشخصية لابن عبدالوهاب، والدرر السنية (ج5 و9 و14)، وتاريخ نجد للريحاني، ومذكرات الملك عبدالله، والمنار (ج5 و23 و26). ومن غيرها: جنيزة برنستون (رسائل عدن)، ومراسلات نابليون (طبعة 1821م)، ومجموعة كير للرحلات (ج8)، وكتاب روبرتس (1837م)، ووثائق الخارجية الأمريكية 1943 و1945م، وأرشيف جيرترود بل
- **واعدة لم تُكتب:**
  - رسالة ابن ميمون إلى يهود اليمن (نحو 1172م): النص في طبعة هالكن وكوهين 1952م، ولم نقف إلا على مقتطفات
  - سعود بن عبدالعزيز إلى حجاج المغرب (الجبرتي ج3) وجواب السلطان سليمان (الاستقصا ج8)
  - فيصل بن تركي إلى أهل الوادي في الأيتام، وسعود إلى أهل الدرعية (الدرر ج14)
  - بقية رسائل بل من حائل، ولورنس من الحجاز، وبوركهارت، وإميلي روته (السيدة سالمة) من زنجبار
  - رسائل عدن الأخرى في الجنيزة: مضمون بن الحسن، وخلف بن إسحاق (كتاب الهند لغويتاين وفريدمان)، وفيها جديد كثير
  - رسائل تجار العقيلات وتجار نجد في بمباي: لم نجد مجموعة منشورة على الإنترنت
  - أعواد المسند (رسائل اليمن القديم على جريد النخل): لم نجد ترجمة عربية أو إنجليزية كاملة لرسالة منها
  - يصلح لرف أفريقيا: ملك الحبشة إلى بيبرس عن طريق اليمن يطلب مطرانًا (صبح الأعشى ج8 ص123–124)
- **مرفوض:** سعود الكبير إلى سليم الثالث (1218هـ): لا يُعرف إلا «معناه» عند الريحاني. وتعزية حسن بن حسين آل الشيخ: أكثرها منقول من ابن القيم. وكتاب الملك عبدالعزيز إلى روزفلت (1943م): نصه في الوثائق ترجمة إنجليزية فقط
- **ملاحظة:** مراسلات الحسين ومكماهون كُتبت هنا (mcmahon-husayn)، فلا تُكرر في رف العرب في العصر الحديث
- **يحتاج محادثة أخرى؟** نعم، لكن بعد الرفوف الأقل: لرسائل عدن في الجنيزة، والنساء، وأعواد المسند

## العلماء والمكتشفون (science)
- **الحال:** 5 رسالة
- **المكتوب:** archimedes-method، darwin-hooker، scott-barrie، ramanujan-hardy، einstein-roosevelt
- **واعدة لم تُكتب:** البيروني وابن سينا، وغاليليو وكبلر، ونيوتن وهوك، وليبنتس ونيوتن، ولاغرانج وجيرمان، وفاراداي، وماري كوري، وأينشتاين إلى روزفلت، وبورن

## الجنود والحروب الحديثة (soldiers)
- **الحال:** 1 رسالة
- **المكتوب:** harich-mother
- **ما بُحث:** كتاب «رسائل حرب من الطلاب الألمان»
- **واعدة لم تُكتب:** ويلفرد أوين إلى أمه، وهدنة عيد الميلاد 1914م، وبقية رسائل جنود الهند في فرنسا

## عامة الناس (people)
- **الحال:** 1 رسالة
- **المكتوب:** captives-algiers
- **واعدة لم تُكتب:** أكثر رسائل العامة موزعة على رفوف أممها (وسمها people). وهنا ما لا رف له: رسائل المهاجرين الأوروبيين إلى أمريكا، وطالبي العمل، ورسائل الأطفال، وتوماس بيتر الفار من العبودية

## الجاهلية وملوك العرب (jahiliyya)
- **الحال:** 7 رسالة
- **المكتوب:** laqit-iyad، adi-numan، adi-ubayy، hind-mutalammis، nashib-anbar، aktham-tayy، aktham-harith
- **ما بُحث:** الشعر والشعراء، ومجمع الأمثال، والمعمرون، والعقد (أيام العرب)، والكامل، والطبري، ونهاية الأرب، والحمدونية
- **واعدة لم تُكتب:** رسائل أكثم الباقية (المعمرون ص5–7)، ورسائل الزبور اليماني على عسب النخيل (لم نجد نصها في مصدر مفتوح)
- **رُفضت:** رسالة المنذر إلى أنوشروان في وصف جارية: وصف جسد. ورسالة زنوبيا إلى أورليان: نصها لاتيني متأخر مشكوك فيه
