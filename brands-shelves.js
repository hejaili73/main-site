/* رفوف «العلامات التجارية»  ·  brands.html  ·  hejaili.com
   رف جديد: سطر هنا، وملفه brands-<الرف>-1.js ، ثم  node tools/search-index.js . والرف الذي لا ملف له بعد لا يظهر.
   وإذا قارب الملف 400 كيلوبايت فابدأ -2 وأضف اسمه في files.
   id المعرّف كما في tools/brands-candidates.tsv ، وar وen اسمه، وx وصفه، وi أيقونته، وfiles ملفاته */
window.BRANDS_SHELVES = [
    { id: 'saudi', ar: 'السعودية', en: 'Saudi', x: 'من بئر الدمام إلى مخزن في شارع المطار', i: 'fa-seedling', files: ['brands-saudi-1.js'] },
    { id: 'tech', ar: 'التقنية', en: 'Technology', x: 'أعلى العلامات قيمة، وأصغرها عمرًا', i: 'fa-microchip', files: ['brands-tech-1.js'] },
    { id: 'cars', ar: 'السيارات', en: 'Cars', x: 'أسماء مؤسسين، ومصانع بدأت بالطائرات والأنوال', i: 'fa-car-side', files: ['brands-cars-1.js'] },
    { id: 'food', ar: 'الطعام والشراب', en: 'Food & Drinks', x: 'وصفات صيادلة صارت مشروبات العالم', i: 'fa-bottle-water', files: ['brands-food-1.js'] },
    { id: 'rest', ar: 'المطاعم', en: 'Restaurants', x: 'الطعم الواحد في كل مدينة', i: 'fa-burger', files: ['brands-rest-1.js'] },
    { id: 'fashion', ar: 'الأزياء والفخامة', en: 'Fashion & Luxury', x: 'من صندوق السفر وسرج الحصان إلى حذاء الملعب', i: 'fa-shirt', files: ['brands-fashion-1.js'] },
    { id: 'watches', ar: 'الساعات والمجوهرات', en: 'Watches & Jewelry', x: 'الوقت زينة', i: 'fa-gem', files: ['brands-watches-1.js'] },
    { id: 'stores', ar: 'المتاجر', en: 'Stores', x: 'من باع أرخص، ومن باع أسرع', i: 'fa-cart-shopping', files: ['brands-stores-1.js'] },
    { id: 'travel', ar: 'الطيران والفنادق', en: 'Travel', x: 'الثقة بغريب ينام في بيتك', i: 'fa-plane', files: ['brands-travel-1.js'] },
    { id: 'banks', ar: 'البنوك والدفع', en: 'Banks & Payments', x: 'علامات على كل بطاقة في جيبك', i: 'fa-credit-card', files: ['brands-banks-1.js'] },
    { id: 'energy', ar: 'الطاقة', en: 'Energy', x: 'الوقود وما وراءه', i: 'fa-gas-pump', files: ['brands-energy-1.js'] },
    { id: 'media', ar: 'الإعلام والترفيه', en: 'Media & Play', x: 'فأر، وقرص بالبريد، وقطعة بلاستيك', i: 'fa-clapperboard', files: ['brands-media-1.js'] },
    { id: 'health', ar: 'الصحة والعناية', en: 'Health & Care', x: 'ما في خزانة الحمام والصيدلية', i: 'fa-heart-pulse', files: ['brands-health-1.js'] },
    { id: 'arab', ar: 'العربية والإسلامية', en: 'Arab & Muslim World', x: 'من الخليج إلى إسطنبول وجاكرتا', i: 'fa-mosque', files: ['brands-arab-1.js'] },
    { id: 'asia', ar: 'الآسيوية', en: 'Asian', x: 'من متجر سمك مجفف إلى أغلى مصانع الشرائح', i: 'fa-torii-gate', files: ['brands-asia-1.js'] }
];
