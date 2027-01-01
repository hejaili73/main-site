#!/usr/bin/env python3
# =====================================================================
#   نصوص كتب «النوادر والمناظرات» من OpenITI  ·  hejaili.com
# ---------------------------------------------------------------------
#   python3 tools/wit-text.py setup                  ينزّل الكتب مرة واحدة (خارج المستودع: ~/.wit-texts)
#   python3 tools/wit-text.py show "أشعب طماع"       كل موضع في كل كتاب: الكتاب والجزء والصفحة والنص
#   python3 tools/wit-text.py show "..." nth         في كتاب واحد أو كتب (nth,adk)   (و-n 5 لعدد المواضع، و-c 900 لعدد الحروف)
#   python3 tools/wit-text.py page adk 1 126 128     نص صفحات متتالية: الكتاب، الجزء، من، إلى
#   python3 tools/wit-text.py who "حمار جحا"         أين ورد؟ سطر لكل كتاب مرتبة بالأقدم (لمعرفة أقدم موضع)
#   python3 tools/wit-text.py add FILE.js            يضيف بطاقات من ملف خارج الموقع، وينقل نصوصها من كتبها (الصيغة آخر شرح wit-data.js)
#   python3 tools/wit-text.py check                  يقابل نصوص البطاقات العربية (q:1) بكتبها، ويذكر ما خالف
#   python3 tools/wit-text.py ayah 2:258 20:49-55     الآية بكلماتها مرقمة. وفي ملف الإضافة {{2:258}} أو {{2:258#3-9}} لنقلها من المصحف
#   البحث لا يفرق بين الهمزات ولا التشكيل. والصفحة صفحة المطبوع كما في النسخة.
# =====================================================================
import os, re, subprocess, sys, json
HOME = os.path.expanduser('~/.wit-texts')
B = {  # الرمز: (سنة الوفاة, المجلد, الملف, الاسم). والرموز نفسها في BOOKS في wit-data.js
 'hyd': (240,'0250AH','0240IbnYahyaKinani.Hida.Shamela0007610-ara1','الحيدة، المنسوب إلى عبد العزيز الكناني'),
 'sir': (213,'0225AH','0213IbnHisham.SiraNabawiyya.Shamela0023833-ara1.completed','السيرة النبوية، ابن هشام'),
 'ahm': (241,'0250AH','0241IbnHanbal.Musnad.Shamela0025794-ara1.mARkdown','المسند، أحمد بن حنبل'),
 'bkh': (256,'0275AH','0256Bukhari.Sahih.Shamela0001681-ara1','صحيح البخاري'),
 'adm': (256,'0275AH','0256Bukhari.AdabMufrad.Shamela0012991-ara1','الأدب المفرد، البخاري'),
 'slm': (261,'0275AH','0261Muslim.Sahih.Shamela0001727-ara1.mARkdown','صحيح مسلم'),
 'shm': (279,'0300AH','0279Tirmidhi.ShamailMuhammadiyya.Shamela0013037-ara1','الشمائل المحمدية، الترمذي'),
 'nsk': (303,'0325AH','0303Nasai.SunanKubra.Shamela0008361-ara2','السنن الكبرى، النسائي'),
 'byn': (255,'0275AH','0255Jahiz.BayanWaTabyin.Shamela0010614-ara1.completed','البيان والتبيين، الجاحظ'),
 'jbk': (255,'0275AH','0255Jahiz.Bukhala.Shamela0010501-ara1.mARkdown','البخلاء، الجاحظ'),
 'hyw': (255,'0275AH','0255Jahiz.Hayawan.Shamela0023775-ara1.completed','الحيوان، الجاحظ'),
 'uyn': (276,'0300AH','0276IbnQutaybaDinawari.CuyunAkhbar.Shamela0023790-ara1.completed','عيون الأخبار، ابن قتيبة'),
 'kml': (285,'0300AH','0285IbnYazidMubarrad.KamilFiLugha.Shamela0008505-ara1.mARkdown','الكامل، المبرد'),
 'qdt': (306,'0325AH','0306Wakic.AkhbarQudat.Shamela0000150-ara1','أخبار القضاة، وكيع'),
 'ads': (327,'0350AH','0327IbnAbiHatimRazi.AdabShafici.Shamela0001485-ara1','آداب الشافعي ومناقبه، ابن أبي حاتم'),
 'iqd': (328,'0350AH','0328IbnCabdRabbih.CiqdFarid.Shamela0023789-ara1.completed','العقد الفريد، ابن عبد ربه'),
 'mjz': (337,'0350AH','0337IbnIshaqZajjaji.MajalisCulama.Shamela0026676-ara1','مجالس العلماء، الزجاجي'),
 'agh': (356,'0375AH','0356AbuFarajIsbahani.Aghani.JK000927-ara1.completed','الأغاني، أبو الفرج الأصفهاني'),
 'frj': (384,'0400AH','0384MuhassinTanukhi.FarajBacdaShidda.Shamela0012828-ara1.completed','الفرج بعد الشدة، التنوخي'),
 'nsh': (384,'0400AH','0384MuhassinTanukhi.NishwarMuhadara.Shamela0010275BK1-ara1.completed','نشوار المحاضرة، التنوخي'),
 'jls': (390,'0400AH','0390IbnZakariyaNahrawani.JalisSalih.Shamela0007301-ara1','الجليس الصالح الكافي، المعافى بن زكريا'),
 'uqm': (406,'0425AH','0406IbnHabibNaysaburi.CuqalaMajanin.Shamela0001593-ara1','عقلاء المجانين، ابن حبيب النيسابوري'),
 'jjw': (413,'0425AH','0413AbuIshaqHusri.JamcJawahir.Shamela0000621-ara1','جمع الجواهر في الملح والنوادر، الحصري'),
 'zhr': (413,'0425AH','0413AbuIshaqHusri.ZahrAdab.Shamela0010768-ara1','زهر الآداب، الحصري'),
 'imt': (414,'0425AH','0414AbuHayyanTawhidi.Imtac.Shamela0010521-ara1.mARkdown','الإمتاع والمؤانسة، أبو حيان التوحيدي'),
 'bas': (414,'0425AH','0414AbuHayyanTawhidi.Basair.Shamela0026423-ara1','البصائر والذخائر، أبو حيان التوحيدي'),
 'nth': (421,'0425AH','0421AbuSacdAbi.NathrDurr.Shamela0007853-ara1.completed','نثر الدر، الآبي'),
 'thq': (429,'0450AH','0429AbuMansurThacalibi.ThimarQulub.Shamela0006896-ara1.mARkdown','ثمار القلوب، الثعالبي'),
 'hly': (430,'0450AH','0430AbuNucaymIsbahani.HilyatAwliya.Shamela0010495-ara1','حلية الأولياء، أبو نعيم'),
 'ttf': (463,'0475AH','0463KhatibBaghdadi.Tatfil.Shamela0005428-ara1','التطفيل، الخطيب البغدادي'),
 'bkb': (463,'0475AH','0463KhatibBaghdadi.Bukhala.Shamela0021475-ara1','البخلاء، الخطيب البغدادي'),
 'khb': (463,'0475AH','0463KhatibBaghdadi.TarikhBaghdad.Shamela0000736-ara2.mARkdown','تاريخ بغداد، الخطيب البغدادي'),
 'bhj': (463,'0475AH','0463IbnCabdBarr.BahjatMajalis.Shamela0000558-ara1','بهجة المجالس، ابن عبد البر'),
 'muh': (502,'0525AH','0502RaghibIsbahani.MuhadaratUdaba.Shamela0009078-ara1','محاضرات الأدباء، الراغب الأصفهاني'),
 'fqh': (463,'0475AH','0463KhatibBaghdadi.FaqihWaMutafaqqih.Shamela0013048-ara1','الفقيه والمتفقه، الخطيب البغدادي'),
 'ihy': (505,'0525AH','0505Ghazali.IhyaCulumDin.Shamela0009472-ara1.completed','إحياء علوم الدين، الغزالي'),
 'trm': (279,'0300AH','0279Tirmidhi.Sunan.Shamela0001435-ara1','سنن الترمذي'),
 'dwd': (275,'0275AH','0275AbuDawudSijistani.Sunan.Shamela0001726-ara1','سنن أبي داود'),
 'rba': (538,'0550AH','0538JarAllahZamakhshari.RabicAbrar.Shamela0010668-ara1','ربيع الأبرار، الزمخشري'),
 'mdr': (544,'0550AH','0544QadiCiyad.TartibMadarik.Shamela0031215-ara1.mARkdown','ترتيب المدارك، القاضي عياض'),
 'tbk': (571,'0575AH','0571IbnCasakir.TabyinKadhib.Shamela0006549-ara1.completed','تبيين كذب المفتري، ابن عساكر'),
 'adk': (597,'0600AH','0597IbnJawzi.Adhkiya.Shamela0006938-ara1','الأذكياء، ابن الجوزي'),
 'ham': (597,'0600AH','0597IbnJawzi.AkhbarHamqaWaMughaffalin.Shamela0011068-ara1','أخبار الحمقى والمغفلين، ابن الجوزي'),
 'zir': (597,'0600AH','0597IbnJawzi.ZirafWaMutamajinin.Shamela0006952-ara1','أخبار الظراف والمتماجنين، ابن الجوزي'),
 'ydb': (626,'0650AH','0626YaqutHamawi.MucjamUdaba.Shamela0009788-ara1.mARkdown','معجم الأدباء، ياقوت الحموي'),
 'inb': (646,'0650AH','0646IbnQifti.InbahRuwat.Shamela0010525-ara1.completed','إنباه الرواة، القفطي'),
 'waf': (681,'0700AH','0681IbnKhallikan.WafayatAcyan.Shamela0001000-ara1.mARkdown','وفيات الأعيان، ابن خلكان'),
 'umn': (717,'0725AH','0717AbuCaliSakuni.UyunMunazarat.Kraken220413030832-ara1','عيون المناظرات، السكوني'),
 'ghr': (718,'0725AH','0718AbuIshaqWatwat.GhurarKhasais.Shamela0001349-ara1.mARkdown','غرر الخصائص الواضحة، الوطواط'),
 'nbl': (748,'0750AH','0748Dhahabi.SiyarAclamNubala.Shamela0010906-ara1.mARkdown','سير أعلام النبلاء، الذهبي'),
 'tbs': (771,'0775AH','0771TajDinSubki.TabaqatShaficiyyaKubra.Shamela0006739-ara1.mARkdown','طبقات الشافعية الكبرى، السبكي'),
 'kth': (774,'0775AH','0774IbnKathir.TafsirQuran.Shamela0008473-ara1.mARkdown','تفسير القرآن العظيم، ابن كثير'),
 'had': (829,'0850AH','0829IbnCasimGharnati.HadaiqAzahir.Shamela0005406-ara1','حدائق الأزاهر، ابن عاصم الغرناطي'),
 'thm': (837,'0850AH','0837IbnHijjaHamawi.ThamaratAwraq.Shamela0011056BK1-ara1','ثمرات الأوراق، ابن حجة الحموي'),
 'mst': (850,'0850AH','0850ShihabDinIbshihi.Mustatraf.Shamela0023802-ara1','المستطرف، الأبشيهي'),
 'qls': (821,'0825AH','0821Qalqashandi.SubhAcsha.Shamela0009429-ara1.mARkdown','صبح الأعشى، القلقشندي'),
 'mtq': (1308,'1325AH','1308IbnKhalilHindiCuthmani.MunazaraTaqririyya.Shamela0006546-ara1','المناظرة التقريرية، رحمة الله الهندي'),
 'izh': (1308,'1325AH','1308IbnKhalilHindiCuthmani.IzharHaqq.Shamela0022721-ara1','إظهار الحق، رحمة الله الهندي'),
}
M = re.compile('[\u064b-\u0652\u0670\u0640]')
def fold(s):
    s = M.sub('', s); s = re.sub('[أإآٱ]', 'ا', s); s = s.replace('ى','ي').replace('ئ','ي').replace('ؤ','و').replace('ة','ه')
    return re.sub(r'\s+', ' ', re.sub(r'[^\w\s]|_', ' ', s)).strip()
def setup():
    os.makedirs(HOME, exist_ok=True)
    for k,(_,r,f,_n) in B.items():
        out = f'{HOME}/{k}.txt'
        if os.path.exists(out) and os.path.getsize(out): continue
        d = f'{HOME}/{r}'
        if not os.path.isdir(d): subprocess.run(['git','clone','-q','--depth','1','--filter=blob:none','--no-checkout',f'https://github.com/OpenITI/{r}.git',d],check=True)
        a, b = f.split('.')[:2]
        with open(out,'wb') as h: x = subprocess.run(['git','-C',d,'show',f'HEAD:data/{a}/{a}.{b}/{f}'],stdout=h)
        print(k, os.path.getsize(out), '' if not x.returncode else 'لم يوجد', flush=True)
PG = re.compile(r'PageV(\d+)P(\d+)'); MEM = {}
def text(k):
    if k not in MEM:
        t = open(f'{HOME}/{k}.txt', encoding='utf8', errors='replace').read(); i = t.find('#META#Header#End#'); t = t[i+17:] if i >= 0 else t
        t = re.sub(r'\n~~', ' ', t); t = re.sub(r'\bms\d+\b|%~%|~@~', ' ', t); MEM[k] = t
    return MEM[k]
def entries(k):
    """[(نص, جزء, صفحة)] فقرة فقرة. والصفحة هي التي تنتهي بعد أول الفقرة"""
    t = text(k); pages = [(m.start(), int(m[1]), int(m[2])) for m in PG.finditer(t)]; j = 0; at = 0; out = []
    for p in t.split('\n'):
        while j < len(pages) and pages[j][0] < at: j += 1
        v, g = pages[j][1:] if j < len(pages) else pages[-1][1:] if pages else (0, 0); at += len(p) + 1
        x = re.sub(r'\s+', ' ', PG.sub('', re.sub(r'^(### [\|$]*|#|~~)\s*', '', p))).strip()
        if x: out.append((x, v, g))
    return out
def page(k, v, a, b):
    t = text(k); last = 0
    for m in PG.finditer(t):
        if int(m[1]) == v and a <= int(m[2]) <= b: print(f'[{k} {v}/{int(m[2])}]', re.sub(r'\n(### [\|$]*|#)?\s*', '\n', t[last:m.start()]).strip(), '\n')
        last = m.end()
def show(q, only=None, n=3, c=1400):
    f = fold(q)
    for k in (only.split(',') if only else sorted(B, key=lambda k: B[k][0])):
        if not os.path.exists(f'{HOME}/{k}.txt'): print('نزّله أولًا:', k); continue
        if f not in fold(text(k)[:0] + re.sub(PG, '', text(k)).replace('\n',' ')) : continue
        E = entries(k); hits = [i for i, e in enumerate(E) if f in fold(e[0])]
        if not hits: print(f'[{k}] موجود، وهو مفرق على سطرين. ابحث بكلمة أقل\n')
        for i in hits[:n]:
            x, v, g = E[i]
            if len(x) > c: a = max(0, fold(x).find(f) - c // 3); x = ('…' if a else '') + x[a:a+c] + '…'
            elif len(x) < 160: x = ' / '.join(e[0] for e in E[max(0, i-1):i+4])[:c]
            print(f'[{k} {v}/{g}] {x}\n')
        if len(hits) > n: print(f'   ({k}: ومواضع أخرى {len(hits)-n})\n')
def who(q):
    f = fold(q); R = re.compile(rf'(?<!\w)[وفبلك]{{0,2}}{re.escape(f)}(?!\w)')
    for k in sorted(B, key=lambda k: B[k][0]):
        if not os.path.exists(f'{HOME}/{k}.txt'): continue
        h = [(v, g, fold(x)) for x, v, g in entries(k) if R.search(fold(x))]
        if h: a = R.search(h[0][2]).start(); print(f'{B[k][0]}هـ  {k}  {B[k][3]}: {len(h)} موضع، أولها {h[0][0]}/{h[0][1]}: …{h[0][2][max(0,a-50):a+70]}…')
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
def tidy(x, k=''):
    if k == 'zir': x = re.sub(r'\{([^{}]*)\}(?=\s*\[\s*\d+\s*سورة)', r'«\1»', x); x = re.sub(r'\[\s*\d+\s*سورة[^\]]*\]', '', x); x = re.sub(r'\s*[{}]', '!', x)
    x = re.sub(r'\[ص: ?\d+\]|«\d+»|\(\d+\)|\[\d+\]|\(¬\d+\)|\^\d+|[¬@]', '', PG.sub('', x)); x = x.replace('%', '...').replace('((', '«').replace('))', '»'); x = re.sub(r'(?<!\.)\.\.(?!\.)', '.', x)
    x = x.replace('صلى الله عليه وسلم', 'ﷺ').replace('رضى الله', 'رضي الله'); x = re.sub(r'\s+([،؛:.؟!»])', r'\1', re.sub(r'\s+', ' ', x)); x = re.sub(r'«\s+', '«', x).replace('{', '«').replace('}', '»'); x = re.sub(r'(?<!ا)إعرابي\b|(?<=ال)إعرابي\b', 'أعرابي', x); x = re.sub(r'^\s*(?:\d+\s*[-.ـ–]\s*|[-–•]\s*)', '', x); return re.sub(r':(?=[^\s:])', ': ', x).replace(' ,', '،').replace(',', '،').strip()
SAY = r'(?:و|ف)?(?:قال|قالت|قلت|قيل|قالوا|قلنا|قالا)'
def point(x):
    """ترقيم خفيف لنسخة بلا ترقيم: لا يغير حرفًا، فلا يمنع المقابلة"""
    if len(re.findall(r'[،.:؟؛]', x)) * 14 > len(x.split()): return x
    x = re.sub(rf'(?<!ثم)(?<!الذي)(?<!من)(?<!ما)(?<!أن)(?<!إذا)(?<!كما)(?<!ما)(?<!فلما)(?<!لما) (?={SAY} )', '. ', x); x = re.sub(rf'\b({SAY}(?: (?:له|لها|لهم|لي|لنا|لك|رجل|الرجل|أعرابي|الأعرابي|القوم))?) (?=(?:إن|إني|إنك|إنه|إنا|إنما|أن|أنا|أنت|ما|لا|لم|لمن|لأن|لأني|لأنه|يا|نعم|بلى|بل|هل|كم|كيف|وكيف|من|ومن|أي|وأي|فأي|أين|فأين|ذاك|هذا|هذه|هات|هو|هي|والله|ويحك|ويلك|أما|قد|لو|ولم|وما|بكم|بم|ألم|أليس|أفلا|أتدري|إذا|حين|صدقت|كذبت|أحسنت|على|في|اجلس|أقعد|اذهب|فانطلق|فما|فمن|فإن|وإن|أترى|هكذا|سبحان|الحمد)\b)', r'\1: ', x)
    x = re.sub(r'(?<![.:،؟]) (?=(?:فلما|فقام|فجاء|فدخل|فخرج|فأخذ|فجعل|فمضى|فضحك|فأمر|فجلس|فدعا|ثم|فأتى|فذهب|فرجع|فانصرف|فبلغ) )', '، ', x); x = re.sub(r'([:،])\s*[.،]', r'\1', x); x = re.sub(r'(?<=: )((?:هل|كم|كيف|أين|فأين|بم|أي|فأي|وكيف|أترى|أتدري|ألم|أليس|ولم|ومن|فمن|أفلا)\b[^.:؟]{2,70})\.', r'\1؟', x); return x if x.endswith(('.', '؟', '»', '!', ')')) else x + '.'
def grab(ref, line=True):
    """'adk 1/126|أول|آخر||أول|آخر' -> [فقرات]"""
    place, rest = ref.split('|', 1); m = re.match(r'^([a-z]{3}) (?:(\d+)/)?(\d+)$', place.strip()); num = re.match(r'^([a-z]{3}) #(\d+)$', place.strip()); k, v, g = (m[1], int(m[2] or 0), int(m[3])) if m else (num[1], 0, int(num[2])); tx = text(k); P = [(a.start(), a.end(), int(a[1]), int(a[2])) for a in PG.finditer(tx)]
    if num:
        z = re.search(rf'(?m)^\W*(?:[\|$# ]*){g}\s*-', tx); a = z.end() if z else 0; w = tx[a:a+6000]; out = []
    i = 0 if num else next((i for i, a in enumerate(P) if a[3] == g and (a[2] == v or v == 0)), None)
    if i is None: raise SystemExit(f'لا صفحة: {place}')
    if not num: a = P[i-1][1] if i else 0; b = P[min(i+7, len(P)-1)][0]; w = tx[a:b]; out = []
    # خريطة من النص الموحد إلى مواضع الأصل
    def seek(words, frm):
        ws = [x for x in fold(words).split(' ') if x]; L = [(m.start(), m.end(), fold(m[0])) for m in re.finditer(r'[^\s]+', w) if m.start() >= frm and not PG.fullmatch(m[0])]; L = [(s, e, t) for s, e, t in L if t]
        L = [(s, e, z) for s, e, t in L for z in t.split(' ')]
        for j in range(len(L) - len(ws) + 1):
            if all(L[j+n][2] == ws[n] for n in range(len(ws))): return L[j][0], L[j+len(ws)-1][1]
        raise SystemExit(f'لم أجد «{words}» في {place}')
    at = 0
    for seg in rest.split('||'):
        s, _, e = seg.partition('|'); p = seek(s, at)[0]; q = seek(e, p)[1] if e else None
        if q is None: q = w.find('\n', p) if line else seek(s, at)[1]; q = len(w) if q < 0 else q
        part = [tidy(re.sub(r'^(### [\|$]*|#|~~)\s*', '', x), k) for x in PG.sub('', w[p:q]).split('\n')]; part = [x for x in part if x and x not in '.،']
        part = ['~ ' + re.sub(r'\s*\.\.\.\s*', ' ... ', re.sub(r'^\(|\)$', '', x)) if '...' in x and len(x.split()) < 24 and (x[0] == '(' or not re.search(SAY + '[ :]', x)) else point(x) for x in part]; at = q
        if out and part: part[0] = '… ' + part[0] if not part[0].startswith('~') else part[0]
        out += part
    return out
NAMES = 'الفاتحة البقرة آل_عمران النساء المائدة الأنعام الأعراف الأنفال التوبة يونس هود يوسف الرعد إبراهيم الحجر النحل الإسراء الكهف مريم طه الأنبياء الحج المؤمنون النور الفرقان الشعراء النمل القصص العنكبوت الروم لقمان السجدة الأحزاب سبأ فاطر يس الصافات ص الزمر غافر فصلت الشورى الزخرف الدخان الجاثية الأحقاف محمد الفتح الحجرات ق الذاريات الطور النجم القمر الرحمن الواقعة الحديد المجادلة الحشر الممتحنة الصف الجمعة المنافقون التغابن الطلاق التحريم الملك القلم الحاقة المعارج نوح الجن المزمل المدثر القيامة الإنسان المرسلات النبأ النازعات عبس التكوير الانفطار المطففين الانشقاق البروج الطارق الأعلى الغاشية الفجر البلد الشمس الليل الضحى الشرح التين العلق القدر البينة الزلزلة العاديات القارعة التكاثر العصر الهمزة الفيل قريش الماعون الكوثر الكافرون النصر المسد الإخلاص الفلق الناس'.split(' ')
def quran(s, v):
    if 'q' not in MEM: MEM['q'] = json.loads(re.search(r'id="quran-data">([\s\S]*?)</script>', open(os.path.join(ROOT, 'saah.html'), encoding='utf8').read())[1])
    return re.sub(r'[\s\u200a]+(?=\u0670)', '', MEM['q'][s-1][v-1]).split()
def ayah(m):
    """{{2:258}} الآية كلها، و{{2:258#3-9}} من كلمتها الثالثة إلى التاسعة، و{{2:258#3-9!}} بلا اسم السورة (لا يُستعمل إلا بعد ذكرها)"""
    s, v, a, b = int(m[1]), int(m[2]), int(m[3] or 1), int(m[4] or 999); w = [x for x in quran(s, v)]; return f"﴿{' '.join(w[a-1:b])}﴾ ({NAMES[s-1].replace('_', ' ')}: {v})"
def add(path):
    js = "const fs=require('fs'),vm=require('vm');const o=[];const b=vm.createContext({S:(s,l)=>l.forEach(c=>o.push([s,c]))});b.window=b;vm.runInContext(fs.readFileSync(0,'utf8'),b);console.log(JSON.stringify(o))"
    L = json.loads(subprocess.run(['node','-e',js],input=re.sub(r'\{\{(\d+):(\d+)(?:#(\d+)-(\d+))?\}\}', ayah, open(path, encoding='utf8').read()),capture_output=True,text=True,check=True).stdout); done = []; by = {}
    shelves = json.loads(subprocess.run(['node','-e',"const b={};global.window=b;require(process.argv[1]);console.log(JSON.stringify(b.WIT_SHELVES))",os.path.join(ROOT,'wit-shelves.js')],capture_output=True,text=True,check=True).stdout)
    last = {s['id']: s['files'][-1] for s in shelves}; kind = {s['id']: s['k'] for s in shelves}; order = ['id','ti','x','qn','pl','dt','at','ctx','in','t','a','b','dlg']
    for sh, c in L:
        p = c.pop('pull', None); pb = c.pop('pullb', None); fx = c.get('fx', [])
        def fix(l):
            for a, b in fx:
                if not any(a in x for x in l): raise SystemExit(f"{c['id']}: التصحيح لا موضع له: {a}")
                l = [x.replace(a, b, 1) for x in l]
            return l
        if p:
            t = grab(p, kind[sh] != 'r'); ref = p.split('|')[0].strip(); c['q'] = 1; c.setdefault('src', []); c['src'] = [ref] + [x for x in c['src'] if x != ref]
            if kind[sh] == 'r': j = [' '.join(t).strip(), ' '.join(grab(pb, False)).strip()] if pb else None; j = [re.sub(r'[،؛:]\.?$', '.', x) for x in fix(j)]; c['a'], c['b'] = j
            else: c['t'] = fix(t)
        o = {k: c[k] for k in order if k in c}; o.update({k: v for k, v in c.items() if k not in o and k != 'cand'}); by.setdefault(last[sh], []).append(o); done.append(c['id'])
        body = ' '.join((c.get('t') or []) + [c.get('a') or '', c.get('b') or '']).strip(); print(f"— {c['id']} ({len(body.split())} كلمة): {body if os.environ.get('V') else body[:90]}")
    for f, l in by.items():
        fp = os.path.join(ROOT, f); s = open(fp, encoding='utf8').read().rstrip(); new = {o['id'] for o in l}; s = '\n'.join(r for r in s.split('\n') if not (re.match(r'^    \{id: "([^"]+)"', r) and re.match(r'^    \{id: "([^"]+)"', r)[1] in new)).replace(',\n];', '\n];'); assert s.endswith('];'); s = s[:-2].rstrip(); s += ('' if s.endswith('[') else ',') + '\n' + ',\n'.join('    ' + re.sub(r'"([a-z]+)": ', r'\1: ', json.dumps(o, ensure_ascii=False)) for o in l) + '\n];\n'; open(fp, 'w', encoding='utf8').write(s)
    tsv = os.path.join(ROOT, 'tools/wit-candidates.tsv')
    if os.path.exists(tsv):
        R = open(tsv, encoding='utf8').read().split('\n'); n = 0; G = lambda t: (lambda w: {tuple(w[i:i+3]) for i in range(len(w)-2)})(fold(t).split())
        C = {c['id']: (G(' '.join((c.get('t') or []) + [c.get('ctx') or '', c.get('a') or '', c.get('b') or ''])), [s for s in c.get('src', [])], c.get('cand')) for _, c in L}
        for i, r in enumerate(R):
            x = r.split('\t')
            if r[:1] == '#' or len(x) < 8 or x[7].startswith('مكتوبة') and x[0] not in C: continue
            for id, (g, src, cand) in C.items():
                own = G(x[3]); near = any((a := re.match(r'([a-z]{3}) (\d+)/(\d+)', s)) and re.search(rf'{a[1]} {a[2]}/({int(a[3])-1}|{a[3]}|{int(a[3])+1})\b', x[5]) for s in src)
                if x[0] in (id, cand) or (near and own and len(own & g) >= min(4, .5 * len(own))): x[0] = id; x[7] = 'مكتوبة'; R[i] = '\t'.join(x); n += 1; break
        here = {r.split('\t')[0] for r in R}; K = {'n': 'نادرة', 'r': 'جواب مسكت', 'd': 'مناظرة'}; R = R[:-1] if R and not R[-1] else R
        for sh, c in L:
            if c['id'] not in here: R.append('\t'.join([c['id'], K[kind[sh]], sh, c['ti'], ' | '.join(x[0] for x in c['x']) if 'x' in c else '', '؛ '.join(c['src'])[:120], '1', 'مكتوبة']))
        R.append(''); open(tsv, 'w', encoding='utf8').write('\n'.join(R)); print(f'أضيفت {len(done)}، ومنها في القائمة {n}')
def check():
    root = ROOT
    js = "const fs=require('fs'),vm=require('vm');const b=vm.createContext({});b.window=b;const L=f=>vm.runInContext(fs.readFileSync(f,'utf8'),b);['wit-data.js','wit-shelves.js'].forEach(L);const o=[];b.WIT_SHELVES.forEach(s=>s.files.forEach(f=>{L(f);b.WIT_FILES[f].forEach(c=>{if(c.q)o.push([c.id,[].concat(c.t||[],c.a||[],c.b||[]).join(' … '),c.src,c.fx||[]])})}));console.log(JSON.stringify(o))"
    L = json.loads(subprocess.run(['node','-e',js],cwd=root,capture_output=True,text=True,check=True).stdout); bad = 0; cache = {}
    sq = lambda s: fold(s.replace('ﷺ', '')).replace(' ', '').replace('صلياللهعليهوسلم', '').replace('رضياللهعنه', '')
    for id, t, src, fx in L:
        ks = [(m[1], int(m[2] or 0), int(m[3])) for s in src for m in [re.match(r'^([a-z]{3}) (?:(\d+)/|#)?(\d+)$', s)] if m and m[1] in B]; ok = False; best = ''
        t = re.sub(r'\[\[[^|\]]*\|([^\]]*)\]\]', r'\1', t).replace('**', '').replace('~ ', '')
        for k, v, g in ks:
            if k not in cache:
                tx = text(k); P = [(m.start(), m.end(), int(m[1]), int(m[2])) for m in PG.finditer(tx)]; d = {}; last = 0
                for a, e, vv, gg in P: d[(vv, gg)] = sq(re.sub(r'\[ص: ?\d+\]|«\d+»|\(\d+\)|\[\d+\]|\(¬\d+\)|\^\d+', '', tx[last:a])); last = e
                cache[k] = d
            d = cache[k]; w = ''.join(d.get((vv, g + i), '') for i in range(-1, 6) for vv in {v or 1, v} if (vv, g + i) in d)
            if any(s.startswith(k + ' #') for s in src): w = sq(re.sub(r'\[[^\]]*\]', '', re.sub(PG, '', text(k))))
            for a, b in fx: w = w.replace(sq(a), sq(b))
            miss = [s for s in re.split(r'…', t) for s in [s.strip()] if len(sq(s)) > 3 and sq(s) not in w]
            if not miss: ok = True; break
            best = miss[0][:70]
        if not ok:
            bad += 1; print(f'{id}: يخالف {src[0]}: {best or "لا رمز كتاب في src"}')
    print(f'نصوص بلفظ كتبها: {len(L)}، والمخالف {bad}'); sys.exit(1 if bad else 0)
if __name__ == '__main__':
    a = sys.argv[1:]
    if not a: print(open(__file__, encoding='utf8').read().split('import os')[0])
    elif a[0] == 'setup': setup()
    elif a[0] == 'check': check()
    elif a[0] == 'add': add(a[1])
    elif a[0] == 'ayah':
        for r in a[1:]:
            c, v = r.split(':'); lo, _, hi = v.partition('-')
            for n in range(int(lo), int(hi or lo) + 1): print(f'{c}:{n}', ' '.join(f'{i+1}.{w}' for i, w in enumerate(quran(int(c), n))))
    elif a[0] == 'who': who(a[1])
    elif a[0] == 'page': page(a[1], *map(int, a[2:5]))
    else:
        o = {'n': 3, 'c': 1400}; r = []; it = iter(a[1:])
        for x in it:
            if x in ('-n','-c'): o[x[1]] = int(next(it))
            else: r.append(x)
        show(r[0], r[1] if len(r) > 1 else None, **o)
