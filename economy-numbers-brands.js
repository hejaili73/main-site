/* =====================================================================
   أرقام «العلامات التجارية» التي تتغير  ·  brands.html  ·  hejaili.com
   ---------------------------------------------------------------------
   كل رقم متغير هنا وحده: التصنيفات، والإيرادات. والبطاقات والتبويبات تقرؤه ولا تكتبه.
   والمعرّفات هي معرّفات tools/brands-candidates.tsv ، والأداة تقف عند معرّف غير معروف.

   التحديث السنوي:
     1. يناير: Brand Finance Global 500. غيّر BF كله (الرتبة|المعرّف|القيمة بمليارات الدولارات) وسنته في SETS.
     2. أبريل: Brand Finance Saudi Arabia 100. غيّر BFSA.
     3. مايو أو يونيو: Kantar BrandZ Global. غيّر KT، وأضف سطرًا في LEAD. ثم Kantar للسعودية والإمارات في سبتمبر: KTSA.
     4. أواخر أكتوبر: Interbrand Best Global Brands. غيّر IB (ورابع خانة: التغير عن السنة السابقة %).
     5. الإيرادات REV: بعد نتائج السنة (مارس وأبريل للسعودية، ويونيو لقائمة فوربس).
     6. غيّر updated، ثم:  node tools/search-index.js
   ===================================================================== */
window.ECO_BR = {
    updated: '2027-01-01',
    // الجهة، وسنة القائمة، وحال الرقم
    SETS: {
        bf: { ar: 'Brand Finance', y: 2026, when: 'يناير 2026م', full: 'Brand Finance Global 500', k: 'تقدير' },
        kt: { ar: 'Kantar', y: 2026, when: 'منتصف 2026م', full: 'Kantar BrandZ', k: 'تقدير' },
        ib: { ar: 'Interbrand', y: 2026, when: 'أكتوبر 2026م', full: 'Interbrand Best Global Brands', k: 'تقدير' },
        ib5: { ar: 'Interbrand', y: 2025, when: 'أكتوبر 2025م', full: 'Interbrand Best Global Brands', k: 'تقدير' },
        bfsa: { ar: 'Brand Finance (السعودية)', y: 2026, when: 'أبريل 2026م', full: 'Brand Finance Saudi Arabia 100', k: 'تقدير' },
        ktsa: { ar: 'Kantar (السعودية)', y: 2026, when: 'سبتمبر 2026م', full: 'Kantar BrandZ Saudi Top 20', k: 'تقدير' }
    },
    BF: `
1|apple|607.642
2|microsoft|565.25
3|google|433.075
4|amazon|369.876
5|nvidia|184.322
6|tiktok|153.544
7|walmart|140.985
8|samsung|119.218
9|facebook|107.061
10|state-grid|102.441
11|t-mobile|96.238
12|icbc|90.876
13|instagram|80.823
14|ccb|77.181
15|home-depot|73.436
16|verizon|72.958
17|boc|70.808
18|oracle|68.035
19|abc|62.792
20|toyota|62.705
21|allianz|60.679
22|moutai|59.633
23|amex|57.271
24|unitedhealthcare|54.68
25|att|53.893
26|costco|53.335
27|tencent|52.102
28|shell|51.79
29|disney|51.4
30|uber|50.014
31|china-mobile|49.413
32|ping-an|48.839
33|wechat|48.106
34|bofa|47.606
35|aramco|47.314
36|mercedes|46.582
37|coca-cola|46.084
38|hyundai|45.875
39|chase|44.809
40|visa|44.002
41|bmw|43.786
42|deloitte|43.474
43|mcdonalds|42.64
44|accenture|42.281
45|ntt|41.876
46|wells-fargo|39.756
47|tsmc|39.408
48|lowes|38.571
49|youtube|38.392
50|sap|37.758
51|starbucks|37.029
52|mitsubishi|36.435
53|jpmorgan|36.311
54|volkswagen|35.787
55|petrochina|35.74
56|citi|35.658
57|porsche|35.17
58|huawei|35.139
59|chanel|34.339
60|hsbc|33.665
61|tata|33.616
62|cisco|32.192
63|mastercard|31.542
64|sumitomo|31.211
65|mitsui|30.509
66|sinopec|30.415
67|catl|30.12
68|ups|29.963
69|ey|29.16
70|louis-vuitton|28.814
71|capital-one|27.99
72|sk|27.938
73|santander|27.9
74|cmb|27.8
75|tesla|27.613
76|netflix|27.6
77|target|27.581
78|honda|27.518
79|pwc|27.417
80|nike|27.314
81|wuliangye|27.298
82|airbus|27.151
83|exxonmobil|25.976
84|ibm|25.678
85|cscec|25.473
86|progressive|25.424
87|siemens|25.388
88|fedex|25.12
89|cvs|25.038
90|xfinity|24.893
91|nestle|24.584
92|ge|24.435
93|boeing|24.374
94|enterprise|23.923
95|dell|23.759
96|td|22.254
97|goldman|21.788
98|ford|21.765
99|hermes|21.171
100|adnoc|21.133`,
    KT: `
1|google|1484.895
2|apple|1380.294
3|microsoft|1111.788
4|amazon|1022.82
5|nvidia|814.906
6|facebook|366.624
7|instagram|286.158
8|tencent|251.551
9|oracle|235.838
10|mcdonalds|235.095
11|visa|228.57
12|mastercard|184.721
13|walmart|176.706
14|youtube|168.547
15|chatgpt|167.765
16|ibm|150.76
17|netflix|139.422
18|t-mobile|124.636
19|alibaba|122.266
20|coca-cola|121.324
21|costco|114.288
22|hermes|113.136
23|tesla|112.097
24|att|107.032
25|tiktok|98.436
26|sap|98.183
27|claude|96.577
28|amd|91.089
29|verizon|90.494
30|cisco|90.483
31|home-depot|87.634
32|louis-vuitton|87.532
33|vmware|84.311
34|aramco|82.917
35|amex|80.316
36|jpmorgan|76.651
37|linkedin|76.485
38|moutai|73.63
39|marlboro|73.336
40|intel|69.108
41|huawei|68.156
42|starbucks|66.21
43|chase|63.078
44|siemens|61.126
45|uber|58.186
46|salesforce|56.11
47|intuit|55.516
48|adp|55.505
49|mercadolibre|54.998
50|texas-instruments|54.924
51|chanel|53.127
52|disney|52.968
53|haier|52.949
54|wells-fargo|52.904
55|rbc|51.48
56|snapdragon|51.053
57|icbc|50.513
58|adobe|50.511
59|china-mobile|50.315
60|servicenow|49.457
61|samsung|48.736
62|airtel|47.628
63|hdfc|47.507
64|accenture|45.24
65|ups|45.234
66|zara|44.088
67|xbox|43.972
68|commbank|43.306
69|nike|41.188
70|stripe|40.187
71|ping-an|37.219
72|dell|37.124
73|loreal|36.854
74|iqos|36.634
75|morgan-stanley|36.509
76|abc|36.332
77|bofa|35.942
78|spotify|34.93
79|spectrum|34.904
80|booking|33.389
81|xiaomi|32.502
82|tcs|32.416
83|kfc|32.18
84|toyota|31.772
85|ccb|30.302
86|lowes|30.094
87|china-life|29.762
88|xfinity|29.58
89|hsbc|29.558
90|sony|28.897
91|exxonmobil|28.097
92|hilton|28.036
93|aldi|27.702
94|uniqlo|27.284
95|td|27.065
96|doordash|26.533
97|unitedhealthcare|26.419
98|schwab|26.083
99|fedex|25.739
100|bca|25.663`,
    // أول خمسين في قائمة 2026م، والرابع: التغير عن 2025م بالمئة
    IB: `
1|apple|514.6|9.3
2|microsoft|443.7|14.2
3|google|389.3|22.8
4|amazon|351.8|10
5|samsung|105.2|16.2
6|nvidia|74|71.5
7|instagram|65.5|14.4
8|coca-cola|60.3|.4
9|toyota|59.5|-19.9
10|youtube|58.9|21.7
11|cisco|57|17
12|mcdonalds|55.5|4.6
13|oracle|45.5|8
14|facebook|45.3|9.8
15|hermes|45.2|10.6
16|louis-vuitton|45.1|-6.9
17|sap|44.6|7.9
18|ibm|43.8|11.1
19|adobe|41.7|1.7
20|mercedes|40.8|-18.6
21|disney|40.4|-2.4
22|bmw|38.4|-17.9
23|netflix|34.1|21.7
24|chanel|32.9|8.1
25|jpmorgan|31.1|6.5
26|allianz|30.7|9
27|booking|26.5|12.7
28|blackrock|25.8|8.8
29|hyundai|25|1.6
30|visa|24.1|5
31|mastercard|22.2|5.4
32|nike|21.7|-35.5
33|zara|21.6|11.2
34|accenture|21.5|2.6
35|sony|21.2|-5
36|qualcomm|21.2|5.3
37|salesforce|20.5|6.8
38|uniqlo|20.5|16.2
39|spotify|20.5|37.8
40|ge-aerospace|20.5|12.4
41|axa|20.1|10
42|pepsi|20.1|-1.1
43|dell|19.9|22.1
44|airbnb|19.6|9.2
45|honda|19.4|-21.8
46|ikea|19.2|-13.5
47|siemens|19.1|8.3
48|lego|18.8|13.7
49|paypal|18.6|-6
50|tesla|18.3|-37.8`,
    // من 51 إلى 100 لم نجد قائمتها لسنة 2026م، فهذه رتب 2025م وقيمها، لمن ليس في الخمسين الأولى
    IB5: `
49|adidas|17.4
52|audi|15.4
53|nintendo|15.4
54|ferrari|15.4
55|goldman|15.3
56|volkswagen|15
57|porsche|15
59|loreal|14.7
60|pampers|13.8
61|ebay|13.7
62|citi|13.1
63|nescafe|12.9
64|uber|12.8
65|schneider|12.7
66|budweiser|12
67|hp|12
68|hm|11.9
69|gucci|11.6
70|monster|11.5
71|intel|11.5
72|hsbc|11.5
73|cartier|11.2
74|philips|10.6
75|linkedin|10.4
76|colgate|10.4
77|santander|10.3
78|gillette|10.2
79|nestle|9.8
80|corona|9.7
81|xiaomi|9.5
82|nissan|9.4
83|dior|9.3
84|caterpillar|9.2
85|nasdaq|9.2
86|prada|9
87|3m|8.9
88|john-deere|8.8
89|kia|8.5
90|byd|8.1
91|danone|8.1
92|fedex|7.8
93|sephora|7.7
94|tiffany|7.6
95|pandora|7.6
96|huawei|7.6
97|range-rover|7.2
98|nespresso|7
99|shopify|6.9
100|dhl|6.9`,
    // الرتبة إن عُلمت|المعرّف|القيمة|التغير %
    BFSA: `
1|aramco|47.3|14
2|stc|17.6|9
3|alrajhi|9.8|30
4|snb|6.2|17
5|sabic|5.2|5
6|almarai|4.1|-12
|mobily|3.5|32
|saudi-energy|2.4|25
|kfshrc|1.7|
|saudia|1.1|34`,
    KTSA: `
1|alrajhi|20.292|21
2|stc|18.404|31
3|snb|11.595|16
4|mobily|4.402|16
5|almarai|2.821|-11
6|bupa-arabia|2.352|9
7|jarir|1.953|20
8|alinma|1.788|-4
9|riyad-bank|1.684|-9
10|tawuniya|1.394|13
11|albilad|1.265|-16
12|sab|1.242|-11
13|nahdi|1.168|-5
14|aldrees|1.09|28
15|dar-alarkan|0.813|6
16|takaful-rajhi|0.799|-7
17|bsf|0.788|15
18|anb|0.691|6
19|saudia-dairy|0.595|-19
20|othaim|0.551|-25`,
    // أول خمس علامات في Kantar كل سنة
    LEAD: {
        2007: 'google ge microsoft coca-cola china-mobile',
        2008: 'google ge microsoft coca-cola china-mobile',
        2009: 'google microsoft coca-cola ibm mcdonalds',
        2010: 'google ibm apple microsoft coca-cola',
        2011: 'apple google ibm mcdonalds microsoft',
        2012: 'apple ibm google mcdonalds microsoft',
        2013: 'apple google ibm mcdonalds coca-cola',
        2014: 'google apple ibm microsoft mcdonalds',
        2015: 'apple google microsoft ibm visa',
        2016: 'google apple microsoft att facebook',
        2017: 'google apple microsoft amazon facebook',
        2018: 'google apple amazon microsoft tencent',
        2019: 'amazon apple google microsoft visa',
        2020: 'amazon apple microsoft google visa',
        2021: 'amazon apple google microsoft tencent',
        2022: 'apple google amazon microsoft tencent',
        2023: 'apple google microsoft amazon mcdonalds',
        2024: 'apple google microsoft amazon mcdonalds',
        2025: 'apple google microsoft amazon nvidia',
        2026: 'google apple microsoft amazon nvidia'
    },
    // أول عشرين عند Interbrand سنة 2000م، بملايين الدولارات
    OLD: { y: 2000, by: 'Interbrand', rows: 'coca-cola 72537,microsoft 70196,ibm 53183,intel 39048,nokia 38528,ge 38127,ford 36368,disney 33553,mcdonalds 27859,att 25548,marlboro 22110,mercedes 21104,hp 20572,cisco 20067,toyota 18823,citi 18809,gillette 17358,sony 16409,amex 16122,honda 15244' },
    // Brand Finance سنة 2016م: الرتبة والقيمة، لمقارنة عشر سنوات
    TEN: { y: 2016, by: 'Brand Finance', rows: '1 apple 145.9,2 google 88.2,3 amazon 69.6,4 microsoft 67.3,5 verizon 63.1,6 att 59.9,7 samsung 58.6,8 walmart 53.7,9 china-mobile 49.8,10 wells-fargo 44.2,11 toyota 43.1,12 mcdonalds 42.9,13 icbc 36.3,14 ccb 35.4,15 bmw 35.0,16 coca-cola 34.2,17 facebook 34.0,18 t-mobile 33.2,19 abc 32.3,20 mercedes 32.0,21 ibm 31.8,22 ntt 31.7,23 shell 31.7,24 disney 31.2,25 chase 30.6' },
    // ثلاثة أرقام يخلط الناس بينها، بمليارات الدولارات: القيمة في السوق والإيراد من فوربس، وقيمة العلامة من BF
    EX: { y: 'ربيع 2025م', by: 'فوربس', rows: 'apple 3144,aramco 1663,coca-cola 309,mcdonalds 226' },
    // الإيراد: المعرّف|القيمة بالمليارات|الجهة|لمن هو إن لم يكن للعلامة نفسها
    REVBY: {
        f: { u: 'مليار دولار', y: 'آخر 12 شهرًا أُعلنت حتى ربيع 2025م', by: 'قائمة فوربس لأكبر 2000 شركة', k: 'فعلي' },
        a: { u: 'مليار ريال', y: 'سنة 2025م', by: 'النتائج السنوية المعلنة في السوق السعودية', k: 'فعلي' },
        stc: { u: 'مليار ريال', y: 'سنة 2025م', by: 'التقرير السنوي', k: 'فعلي' }
    },
    REV: `
apple|395.8|f|
microsoft|261.8|f|
google|359.3|f|ألفابت
youtube|359.3|f|ألفابت المالكة
facebook|164.5|f|ميتا المالكة
instagram|164.5|f|ميتا المالكة
nvidia|130.5|f|
ibm|62.8|f|
intel|53.0|f|
oracle|55.8|f|
samsung|220.6|f|سامسونغ للإلكترونيات
sony|91.1|f|
alibaba|136.4|f|
tencent|91.7|f|
toyota|308.6|f|
mercedes|157.5|f|
bmw|154.0|f|
tesla|95.7|f|
honda|143.6|f|
hyundai|128.4|f|
coca-cola|46.8|f|
pepsi|91.5|f|بيبسيكو المالكة
mcdonalds|25.9|f|
starbucks|36.1|f|
louis-vuitton|91.6|f|مجموعة إل في إم إتش المالكة
hermes|16.4|f|
nike|47.9|f|
adidas|25.6|f|
zara|41.6|f|إنديتكس المالكة
uniqlo|21.6|f|فاست ريتيلنغ المالكة
amazon|638.0|f|
walmart|681.0|f|
airbnb|11.1|f|
visa|36.8|f|
mastercard|28.2|f|
amex|75.3|f|
shell|283.8|f|
disney|92.1|f|
netflix|39.9|f|
aramco|480.1|f|
alrajhi|15.9|f|
snb|16.2|f|
costco|264.1|f|
home-depot|159.5|f|
cisco|54.2|f|
sap|37.7|f|
siemens|83.5|f|
allianz|167.5|f|
riyad-bank|7.8|f|
alinma|5.3|f|
maaden|8.7|f|
uber|44.0|f|
stc|77.8|stc|
mobily|19.6|a|
almarai|22.1|a|
jarir|11.4|a|
othaim|11.1|a|
nahdi|10.2|a|`
};
