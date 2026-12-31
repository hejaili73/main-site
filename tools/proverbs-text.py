#!/usr/bin/env python3
# =====================================================================
#   نصوص كتب الأمثال من OpenITI  ·  hejaili.com
# ---------------------------------------------------------------------
#   python3 tools/proverbs-text.py setup                 ينزّل الكتب مرة واحدة (خارج المستودع: ~/.proverbs-texts)
#   python3 tools/proverbs-text.py show "تحت الرغوة"     كل موضع في كل كتاب: الكتاب والجزء والصفحة والنص كاملًا
#   python3 tools/proverbs-text.py show "..." maydani    في كتاب واحد      (و-n 5 لعدد المواضع، و-c 900 لعدد الحروف)
#   python3 tools/proverbs-text.py count                 يعدّ أمثال «مجمع الأمثال» من نصه
#   البحث لا يفرق بين الهمزات ولا التشكيل. والصفحة هي صفحة المطبوع كما في النسخة، و0 لما لا صفحة له.
# =====================================================================
import os, re, subprocess, sys
HOME = os.path.expanduser('~/.proverbs-texts')
B = {  # الرمز: (المجلد, الملف, الاسم)
 'maydani': ('0525AH','0518IbnMuhammadMaydaniNaysaburi/0518IbnMuhammadMaydaniNaysaburi.MajmacAmthal/0518IbnMuhammadMaydaniNaysaburi.MajmacAmthal.Shamela0012929-ara1','مجمع الأمثال، الميداني'),
 'askari': ('0400AH','0395AbuHilalCaskari/0395AbuHilalCaskari.JamharatAmthal/0395AbuHilalCaskari.JamharatAmthal.Shamela0006897-ara1.completed','جمهرة الأمثال، أبو هلال العسكري'),
 'mustaqsa': ('0550AH','0538JarAllahZamakhshari/0538JarAllahZamakhshari.MustaqsaFiAmthal/0538JarAllahZamakhshari.MustaqsaFiAmthal.Shamela0006895-ara1','المستقصى في أمثال العرب، الزمخشري'),
 'rabi': ('0550AH','0538JarAllahZamakhshari/0538JarAllahZamakhshari.RabicAbrar/0538JarAllahZamakhshari.RabicAbrar.Shamela0010668-ara1','ربيع الأبرار، الزمخشري'),
 'dabbi': ('0175AH','0168MufaddalDabbi/0168MufaddalDabbi.AmthalCarab/0168MufaddalDabbi.AmthalCarab.Shamela0009081-ara2','أمثال العرب، المفضل الضبي'),
 'abuubayd': ('0225AH','0224QasimIbnSallam/0224QasimIbnSallam.Amthal/0224QasimIbnSallam.Amthal.Shamela0000135-ara1','الأمثال، أبو عبيد القاسم بن سلام'),
 'tamthil': ('0450AH','0429AbuMansurThacalibi/0429AbuMansurThacalibi.Tamthil/0429AbuMansurThacalibi.Tamthil.Shamela0005683-ara1.completed','التمثيل والمحاضرة، الثعالبي'),
 'thimar': ('0450AH','0429AbuMansurThacalibi/0429AbuMansurThacalibi.ThimarQulub/0429AbuMansurThacalibi.ThimarQulub.Shamela0006896-ara1.mARkdown','ثمار القلوب، الثعالبي'),
 'ijaz': ('0450AH','0429AbuMansurThacalibi/0429AbuMansurThacalibi.IcjazWaIjaz/0429AbuMansurThacalibi.IcjazWaIjaz.Shamela0023741-ara1.completed','الإعجاز والإيجاز، الثعالبي'),
 'mawardi': ('0450AH','0450AbuHasanMawardi/0450AbuHasanMawardi.AmthalWaHikam/0450AbuHasanMawardi.AmthalWaHikam.Sham19Y0016759-ara1','الأمثال والحكم، الماوردي'),
 'miskawayh': ('0425AH','0421Miskawayh/0421Miskawayh.HikmaKhalida/0421Miskawayh.HikmaKhalida.Kraken220603212436-ara1','الحكمة الخالدة، مسكويه'),
 'iqd': ('0350AH','0328IbnCabdRabbih/0328IbnCabdRabbih.CiqdFarid/0328IbnCabdRabbih.CiqdFarid.Shamela0023789-ara1.completed','العقد الفريد، ابن عبد ربه'),
 'zahr': ('1125AH','1102NurDinYusi/1102NurDinYusi.ZahrAkam/1102NurDinYusi.ZahrAkam.Shamela0007414-ara1','زهر الأكم في الأمثال والحكم، اليوسي'),
 'taymur': ('1350AH','1348AhmadTaymurBasha/1348AhmadTaymurBasha.AmthalCammiyya/1348AhmadTaymurBasha.AmthalCammiyya.Hindawi075241938-ara1','الأمثال العامية، أحمد تيمور باشا'),
 'khwarizmi': ('0400AH','0383IbnCabbasKhwarizmi/0383IbnCabbasKhwarizmi.Amthal/0383IbnCabbasKhwarizmi.Amthal.Shamela0010497-ara1.completed','الأمثال المولدة، أبو بكر الخوارزمي'),
}
M = re.compile('[\u064b-\u0652\u0670\u0640]')
def fold(s):
    s = M.sub('', s); s = re.sub('[أإآٱ]', 'ا', s); s = s.replace('ى','ي').replace('ئ','ي').replace('ؤ','و').replace('ة','ه')
    return re.sub(r'\s+', ' ', re.sub(r'[^\w\s]|_', ' ', s)).strip()
def setup():
    os.makedirs(HOME, exist_ok=True)
    for k,(r,f,_) in B.items():
        out = f'{HOME}/{k}.txt'
        if os.path.exists(out) and os.path.getsize(out): continue
        d = f'{HOME}/{r}'
        if not os.path.isdir(d): subprocess.run(['git','clone','-q','--depth','1','--filter=blob:none','--no-checkout',f'https://github.com/OpenITI/{r}.git',d],check=True)
        with open(out,'wb') as h: subprocess.run(['git','-C',d,'show',f'HEAD:data/{f}'],stdout=h,check=True)
        print(k, os.path.getsize(out))
def clean(t):
    t = re.sub(r'\n~~', ' ', t); t = re.sub(r'\bms\d+\b', ' ', t)
    t = re.sub(r'\n?### \| \[ص: \d+\]\n?', '\n', t); return t
PG = re.compile(r'PageV(\d+)P(\d+)')
def entries(k):
    """[(رأس, نص, جزء, صفحة)]"""
    t = clean(open(f'{HOME}/{k}.txt', encoding='utf8').read()); t = t[t.find('#META#Header#End#')+17:] if '#META#Header#End#' in t else t
    if k == 'maydani':   parts = re.split(r'\n(?=### [\|$]+ ?\d+ ?-)', t)
    elif k == 'askari':  parts = re.split(r'\n(?=### \|+ (?:\d+ - )?)', t)
    elif k == 'mustaqsa':parts = re.split(r'\n(?=### \|+ ?\d+)', t)
    elif k == 'dabbi':   parts = re.split(r'\n(?=### [\|$]+ ?\d+ ?-)', t)
    elif k == 'thimar':  parts = re.split(r'\n(?=### )', t)
    elif k == 'taymur':  t = re.sub(r'(\S) («)', r'\1 \2', t); parts = re.split(r'\n(?=~~«|# «|«)|\n(?=~~?«)', re.sub(r'\n# \d+\n', '\n', t.replace(' «', ' «')))
    else:                parts = re.split(r'\n(?=#)', t)
    out, pos, V, P = [], 0, 0, 0
    pages = [(m.start(), int(m[1]), int(m[2])) for m in PG.finditer(t)]; j = 0; at = 0
    for p in parts:
        while j < len(pages) and pages[j][0] < at: j += 1
        v, g = (pages[j][1], pages[j][2]) if j < len(pages) else (0, 0)
        at += len(p) + 1
        x = PG.sub('', p); x = re.sub(r'(?m)^(### [\|$]+|#|~~)\s*', '', x).strip(); x = re.sub(r'\n{2,}', '\n', x)
        if x: out.append((x.split('\n')[0], x, v, g))
    return out
def show(q, only=None, n=3, c=1400):
    f = fold(q)
    for k in ([only] if only else B):
        if not os.path.exists(f'{HOME}/{k}.txt'): continue
        E = entries(k); hits = [(0 if f in fold(e[1][:90]) else 1, i) for i, e in enumerate(E) if f in fold(e[1])]; hits.sort()
        for _, i in hits[:n]:
            h, x, v, g = E[i]
            if len(x) > c:
                a = max(0, fold(x).find(f) - 150) if f not in fold(x[:c]) else 0; x = ('…' if a else '') + x[a:a+c] + '…'
            print(f'[{k} {v}/{g}] {x}\n')
def count():
    E = entries('maydani'); t = clean(open(f'{HOME}/maydani.txt', encoding='utf8').read())
    nums = [int(re.match(r'\D*(\d+)', e[0])[1]) for e in E if re.match(r'\D*\d+ ?-', e[0])]
    af = t.count('ما جاء على ما أفعل') ; print('آخر رقم:', max(nums), 'والمرقم في النص:', len(nums), 'والمتميز:', len(set(nums)))
    print('أبواب المولدين:', len(re.findall('المولدون', t)))
if __name__ == '__main__':
    a = sys.argv[1:]
    if not a: print(open(__file__, encoding='utf8').read().split('import os')[0])
    elif a[0] == 'setup': setup()
    elif a[0] == 'count': count()
    else:
        o = {'n': 3, 'c': 1400}; r = []
        it = iter(a[1:])
        for x in it:
            if x in ('-n','-c'): o[x[1]] = int(next(it))
            else: r.append(x)
        show(r[0], r[1] if len(r) > 1 else None, **o)
