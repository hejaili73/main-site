# -*- coding: utf-8 -*-
"""أداة نصوص «الخطب والوصايا»  ·  hejaili.com
تنقل نص الخطبة من كتابه بلفظه وصفحته، فلا يُكتب سطر من الذاكرة. وتكتب بطاقتها في ملف رفها، وتغيّر حالها في القائمة.

    python3 tools/speeches-text.py setup                  مرة واحدة: تنزيل الكتب من OpenITI وكتب الحديث (دقيقتان)
    python3 tools/speeches-text.py show "أول كلماتها" [كتاب] [عدد الحروف]     النص حيث ورد، ومعه ما قبله
    python3 tools/speeches-text.py where "كلمات منها"       كل كتاب وردت فيه، وصفحتها
    python3 tools/speeches-text.py hadith bukhari 1741      حديث برقمه
    python3 tools/speeches-text.py add ملف.js              يضيف بطاقاته. واسم الملف يبدأ بالرف: umawi-x.js
    python3 tools/speeches-text.py check                   يقابل كل نص في الموقع بكتابه من جديد

صيغة add:  module.exports = [ { …حقول البطاقة كما في أول speeches-data.js، ومكان t وsrc وmins: T } ]
    T: { b: 'iqd', from: 'أول كلمات', to: 'آخر كلمات', at: رقم الموضع إن تكررت (من 1), cut: [ ['أول المحذوف','آخره'] ], br: ['أول كلمة في كل فقرة'],
         ed: [ ['لفظ الملف','الصواب','السبب'] ], hk: ['كَلِمَة أو عبارة مَشْكُولة'], q: [ ['أول الآية كما في الملف','آخرها','السورة', '24-26'] ] }
    أو T: [ … ] لقطع من أكثر من موضع، وlb عنوان القطعة.       أو للحديث: { h: 'bukhari:1741', from, to }
    وb وfrom يؤخذان من القائمة إن لم يُكتبا. وhk لا يغيّر حرفًا: الأداة لا تضعه إلا حيث يوافق رسم الكلمة. وما سقط بـcut يظهر […].
    وأجمل عبارة pk تُكتب مشكولة، فتُقابل بالنص ثم يُضبط بها موضعها فيه.
    وغير العربية: t تُكتب مترجمة، ومعها src وby، ولا T لها.
المجلد: متغير البيئة SPEECHES_WORK، وأصله /home/claude/sp خارج الموقع. والكتب بلا تشكيل في أصلها، فيُضبط منها المشكل والغريب، والآيات من المصحف، والأحاديث من نسخة مشكولة.
"""
import re,os,sys,json,subprocess,pickle,bisect,hashlib
WORK=os.environ.get('SPEECHES_WORK','/home/claude/sp'); SITE=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# الرمز: [المستودع, اسم الملف, الاسم كما يُكتب, 1 إن كان مجلدات]
BOOKS={
 'bayan':['0275AH','0255Jahiz.BayanWaTabyin.Shamela0010614','البيان والتبيين، الجاحظ',1],'muammarun':['0275AH','0255AbuHatimSijistani.Mucammarun.JK010671','المعمرون والوصايا، أبو حاتم السجستاني',0],
 'uyun':['0300AH','0276IbnQutaybaDinawari.CuyunAkhbar.Shamela0023790','عيون الأخبار، ابن قتيبة',1],'kamil':['0300AH','0285IbnYazidMubarrad.KamilFiLugha.Shamela0008505','الكامل في اللغة والأدب، المبرد',1],
 'tabari':['0325AH','0310Tabari.Tarikh.Shamela0009783BK1','تاريخ الطبري',1],'iqd':['0350AH','0328IbnCabdRabbih.CiqdFarid.Shamela0023789','العقد الفريد، ابن عبد ربه',1],
 'amali':['0375AH','0356AbuCaliQali.AmaliFiLugha.Shamela0009160','الأمالي، أبو علي القالي',1],'wasaya':['0400AH','0379IbnZabrRabci.WasayaCulama.JK000830','وصايا العلماء عند حضور الموت، ابن زبر الربعي',0],
 'nathr':['0425AH','0421AbuSacdAbi.NathrDurr.Shamela0007853','نثر الدر، الآبي',1],'subh':['0825AH','0821Qalqashandi.SubhAcsha.Shamela0009429','صبح الأعشى، القلقشندي',1],
 'sira':['0225AH','0213IbnHisham.SiraNabawiyya.Shamela0023833','السيرة النبوية، ابن هشام',1],'taazi':['0250AH','0228IbnMuhammadMadaini.Tacazi.Shamela0026863','التعازي، المدائني',0],
 'muhtadarin':['0300AH','0281IbnAbiDunya.Muhtadarin.JK','المحتضرين، ابن أبي الدنيا',0],'mub-taazi':['0300AH','0285IbnYazidMubarrad.Tacazi.JK','التعازي والمراثي، المبرد',0],
 'futuhmisr':['0275AH','0257IbnCabdHakam.FutuhMisr.Shamela','فتوح مصر والمغرب، ابن عبد الحكم',0],'muwaffaqiyyat':['0275AH','0256ZubayrIbnBakkar.AkhbarMuwaffaqiyyat','الأخبار الموفقيات، الزبير بن بكار',0],
 'wasayamuluk':['0250AH','0246DicbilKhuzaci.WasayaMuluk.JK','وصايا الملوك، المنسوب إلى دعبل',0],'zahr':['0425AH','0413AbuIshaqHusri.ZahrAdab.Shamela','زهر الآداب، الحصري',1],
 'hilya':['0450AH','0430AbuNucaymIsbahani.HilyatAwliya.Shamela','حلية الأولياء، أبو نعيم',1],'hamduniyya':['0575AH','0562IbnHamdun.TadhkiraHamduniyya.Shamela','التذكرة الحمدونية، ابن حمدون',1],
 'wafayat':['0700AH','0681IbnKhallikan.WafayatAcyan.Shamela','وفيات الأعيان، ابن خلكان',1],'rawdatayn':['0675AH','0665AbuShama.Rawdatayn.Shamela','الروضتين في أخبار الدولتين، أبو شامة',1],
 'nafh':['1050AH','1041Maqqari.NafhTib.Shamela','نفح الطيب، المقري',1],'smusa':['1400AH','1377SalamaMusa.AshharKhutab','أشهر الخطب ومشاهير الخطباء، سلامة موسى، فصل عيون الخطب العربية',2],'fayad':['1400AH','1377NiqulaFayad.Khitaba.','الخطابة، نقولا فياض، فصل خطب العرب',2],'jawahir':['1375AH','1362AhmadHashimi.JawahirAdab','جواهر الأدب، أحمد الهاشمي',1],
 'safwa':['0600AH','0597IbnJawzi.SifatSafwa.Shamela','صفة الصفوة، ابن الجوزي',1],'mudhish':['0600AH','0597IbnJawzi.Mudhish.JK','المدهش، ابن الجوزي',0],
 'ibnabihadid':['0675AH','0656IbnAbiHadid.SharhNahj.*JK','شرح نهج البلاغة، ابن أبي الحديد',1],'ibnsad':['0250AH','0230IbnSacd.TabaqatKubra.Shamela0001686','الطبقات الكبرى، ابن سعد',1],
 'baladhuri':['0300AH','0279Baladhuri.AnsabAshraf.Shamela','أنساب الأشراف، البلاذري',1],'waqidi':['0225AH','0207Waqidi.Maghazi.Shamela','المغازي، الواقدي',1],
 'baqillani':['0425AH','0403AbuBakrBaqillani.IcjazQuran.JK','إعجاز القرآن، الباقلاني',0],'imama':['0300AH','0276IbnQutaybaDinawari.ImamaWaSiyasa.JK','الإمامة والسياسة، المنسوب إلى ابن قتيبة',1],
 'ahmad':['0250AH','0241IbnHanbal.Musnad.Shamela','مسند أحمد',1],'isaba':['0875AH','0852IbnHajarCasqalani.Isaba.*Shamela','الإصابة في تمييز الصحابة، ابن حجر',1],'siyar':['0750AH','0748Dhahabi.SiyarAclamNubala.Shamela0010906','سير أعلام النبلاء، الذهبي',1],'istiab':['0475AH','0463IbnCabdBarr.Istic.*Shamela','الاستيعاب في معرفة الأصحاب، ابن عبد البر',1],
 'nawadir':['0650AH','0632BahaDinIbnShaddad.NawadirSultaniyya.Shamela','النوادر السلطانية، ابن شداد',0],'balaghat':['0300AH','0280IbnTayfur.BallaghatNisa.Shamela','بلاغات النساء، ابن طيفور',0],'bayanmughrib':['0725AH','0725IbnCidhariMarrakushi.BayanMughrib.Shamela','البيان المغرب، ابن عذاري',1],
 'najd':['1375AH','1359AminRihani.TarikhNajdHadith','تاريخ نجد الحديث، أمين الريحاني',0],'ashhar':['1400AH','1377SalamaMusa.AshharKhutabWaMashahirKhutaba','أشهر الخطب ومشاهير الخطباء، سلامة موسى',0],'fayad':['1400AH','1377NiqulaFayad.Khitaba','الخطابة، نقولا فياض',0],
}
HAD={'bukhari':'صحيح البخاري','muslim':'صحيح مسلم','abudawud':'سنن أبي داود','tirmidhi':'جامع الترمذي','nasai':'سنن النسائي','ibnmajah':'سنن ابن ماجه','malik':'موطأ مالك'}
MARK=re.compile('[\u0610-\u061a\u064b-\u065f\u0670\u0640\u06d6-\u06ed\u08d3-\u08ff]')
def fch(c):
    if c in 'ٱأإآ': return 'ا'
    if c in 'ىئ': return 'ي'
    if c=='ؤ': return 'و'
    if c=='ة': return 'ه'
    if c in 'ء\u0640': return ''
    return c if '\u0621'<=c<='\u064a' or c.isdigit() else ''
def key(s): return ''.join(map(fch,MARK.sub('',s)))
def keymap(s):
    k=[];m=[]
    for i,c in enumerate(s):
        x=fch(c)
        if x: k.append(x); m.append(i)
    return ''.join(k),m
def run(c): return subprocess.run(c,shell=True,capture_output=True,text=True)
def setup():
    os.makedirs(WORK+'/t',exist_ok=True); os.makedirs(WORK+'/git',exist_ok=True)
    for b,(r,f,n,v) in BOOKS.items():
        o=f'{WORK}/t/{b}'; g=f'{WORK}/git/{r}'
        if os.path.exists(o) and os.path.getsize(o): continue
        if not os.path.exists(g): run(f'git clone -q --depth 1 --filter=blob:none --no-checkout https://github.com/OpenITI/{r}.git {g}')
        L=[x for x in run(f'git -C {g} ls-tree -r HEAD --name-only').stdout.split('\n') if re.search(f,x) and not x.endswith(('yml','md')) or re.search(f+r'.*mARkdown$',x)]
        if L: run(f"git -C {g} show 'HEAD:{L[0]}' > {o}"); print(b,os.path.getsize(o))
        else: print('لم يوجد',b)
    h=WORK+'/had'
    if not os.path.exists(h): run(f'git clone -q --depth 1 --filter=blob:none --no-checkout https://github.com/fawazahmed0/hadith-api.git {h}')
    for k in HAD: run(f"git -C {h} show HEAD:editions/ara-{k}.min.json > {WORK}/t/h-{k}.json")
_B={}
def book(b):
    """نص الكتاب نظيفًا، وموضع كل صفحة فيه"""
    if b in _B: return _B[b]
    p=f'{WORK}/t/{b}'; c=p+'.pkl'
    if os.path.exists(c) and os.path.getmtime(c)>os.path.getmtime(p): _B[b]=pickle.load(open(c,'rb')); return _B[b]
    t=open(p,encoding='utf8',errors='replace').read(); t=t[t.find('Header#End')+10:]
    t=t.replace('\n~~',' ').replace('\nPageV',' PageV'); t=re.sub(r'\n# (?=PageV\d+P\d+\s*\n)',' ',t)
    t=re.sub(r'ms\d+|</?span>|«\d+»|\(¬?\d+\)|¬\d*|\[\d+\]|%~%|\(\d+/ ?\d+\)',' ',t)
    out=[];pages=[];n=0
    for ln in t.split('\n'):
        ln=re.sub(r'^#+ ?\|*','\u00b6' if ln.startswith('###') else '',ln); last=0; buf=''
        for x in re.split(r'(PageV\d+P\d+)',ln):
            m=re.match(r'PageV(\d+)P(\d+)',x)
            if m: pages.append((n+len(buf),int(m.group(1)),int(m.group(2))))
            else: buf+=re.sub(r'\s+',' ',x)
        out.append(buf); n+=len(buf)+1
    s='\n'.join(out); k,m=keymap(s); _B[b]=(s,pages,k,m); pickle.dump(_B[b],open(c,'wb')); return _B[b]
def pageof(b,pos):
    P=book(b)[1]; i=bisect.bisect_left([p[0] for p in P],pos)
    return P[min(i,len(P)-1)][1:] if P else (0,0)
def cite(b,a,z=None):
    n=BOOKS[b][2]
    if BOOKS[b][3]==2: return n      # نسخة رقمية بلا أرقام صفحات
    v,p=pageof(b,a)
    if b=='ahmad': return f"{n}، رقم {[x for x in re.finditer(r'\u00b6 ?(\d+) ?-',book(b)[0][:a])][-1].group(1)}"
    if not p:
        if b=='taazi':
            m=[x for x in re.finditer(r'\u00b6 ?(\d+)-',book(b)[0][:a])]; return f'{n}، رقم {m[-1].group(1)}' if m else n
        return n
    v2,p2=pageof(b,z) if z else (v,p); e=f'–{p2}' if (v2,p2)!=(v,p) and v2==v else ''
    return f'{n}، {v}: {p}{e}' if BOOKS[b][3] else f'{n}، ص {p}{e}'
def finds(b,frag):
    s,P,k,m=book(b); q=key(frag); i=k.find(q); r=[]
    while i>=0 and q: r.append(i); i=k.find(q,i+1)
    return r
SURA='الفاتحة البقرة آل_عمران النساء المائدة الأنعام الأعراف الأنفال التوبة يونس هود يوسف الرعد إبراهيم الحجر النحل الإسراء الكهف مريم طه الأنبياء الحج المؤمنون النور الفرقان الشعراء النمل القصص العنكبوت الروم لقمان السجدة الأحزاب سبأ فاطر يس الصافات ص الزمر غافر فصلت الشورى الزخرف الدخان الجاثية الأحقاف محمد الفتح الحجرات ق الذاريات الطور النجم القمر الرحمن الواقعة الحديد المجادلة الحشر الممتحنة الصف الجمعة المنافقون التغابن الطلاق التحريم الملك القلم الحاقة المعارج نوح الجن المزمل المدثر القيامة الإنسان المرسلات النبأ النازعات عبس التكوير الانفطار المطففين الانشقاق البروج الطارق الأعلى الغاشية الفجر البلد الشمس الليل الضحى الشرح التين العلق القدر البينة الزلزلة العاديات القارعة التكاثر العصر الهمزة الفيل قريش الماعون الكوثر الكافرون النصر المسد الإخلاص الفلق الناس'.split(' ')
SURA=[x.replace('_',' ') for x in SURA]; _Q=[]
def bones(s): return re.sub('[اويء]','',key(s.replace('ٰ','').replace('ی','ي').replace('ک','ك')))
def quran(sura,n,a,z):
    """لفظ الآية من المصحف، من أول كلمات a إلى آخر z"""
    if not _Q: _Q.append(json.loads(re.search(r'id="quran-data">([\s\S]*?)</script>',open(SITE+'/saah.html',encoding='utf8').read()).group(1)))
    lo,_,hi=str(n).partition('-'); V=_Q[0][SURA.index(sura)][int(lo)-1:int(hi or lo)]; W=[]
    for i,v in enumerate(V):
        if i: W.append('۝')
        W+=v.split()
    B=[bones(w) for w in W]; st=[0]
    for x in B: st.append(st[-1]+len(x))
    J=''.join(B); S=set(st); cand=lambda q,f: [m for m in range(f,len(J)) if J.startswith(q,m)]
    i=next((m for m in cand(bones(a),0) if m in S),-1); j=next((m+len(bones(z)) for m in cand(bones(z),max(i,0)) if m+len(bones(z)) in S and m in S),-1)
    if i<0 or j<0: raise SystemExit(f'ليست في {sura} {n}: {a} … {z}')
    w0=max(x for x in range(len(W)) if st[x]<=i and (B[x] or st[x]==i)); w1=min(x for x in range(len(W)) if st[x+1]>=j)
    while w0 and st[w0]>i: w0-=1
    return '﴿'+' '.join(W[w0:w1+1]).replace(' ۝ ',' ۝ ')+f'﴾ ({sura} {n})'
def tidy(s):
    s=re.sub(r'(?<=[\u0621-\u064a]) ص(?=[\s،.:\]]|$)',' ﷺ',s); s=re.sub(r'\[رضي الله عنه\]','',s)
    s=re.sub(r'[\[\]{}|*%#"”“\u00b6]','',s); s=re.sub(r'\(\s*\)','',s); s=re.sub(r'\s+([،؛؟!.:»)])',r'\1',s); s=re.sub(r'([«(])\s+',r'\1',s); s=re.sub(r'([،؛.:])(?=[\u0621-\u064a])',r'\1 ',s); s=re.sub(r'رض[ىي] الله عنهما','رضي الله عنهما',s); s=re.sub(r'رض[ىي] الله عنه(?=[\s،.ا])','رضي الله عنه',s); s=s.replace('‎','').replace('‏',''); s=re.sub(r'صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ|صل[ىي] الله عليه وآله وسلم|صل[ىي] الله عليه وسلم|صل[ىي] الله عليه وآله|صل[ىي] الله عليه','ﷺ',s); s=s.replace(',','،').replace(';','؛').replace('?','؟')
    s=re.sub(r'(?<![\u0621-\u0652])([فو])ان(?![\u0621-\u0652])',r'\1إن',s); s=re.sub(r'(?<![\u0621-\u0652])([فو]?)ا(نه|نها|نهم|نكم|نك|ني|ذا)(?![\u0621-\u0652])',lambda m:m.group(1)+'إ'+m.group(2),s); s=s.replace('الاسلام','الإسلام'); s=re.sub(r'(?<![\u0621-\u0652])([فو]?)فى(?![\u0621-\u0652])',r'\1في',s); s=re.sub(r' - | – |- (?=[\u0621-\u064a])| -(?=[\u0621-\u064a])','، ',s); s=re.sub(r'،\s*،','،',s); return re.sub(r'\s+',' ',s).strip(' -،')
def pair(s):
    """علامات التنصيص التي قُطع أحد طرفيها تُحذف"""
    o=[];op=[]
    for i,c in enumerate(s):
        if c=='«': op.append(len(o)); o.append(c)
        elif c=='»':
            if op: op.pop(); o.append(c)
        else: o.append(c)
    for i in op: o[i]=''
    return re.sub(r'\s+([،؛؟!.:])',r'\1',''.join(o)).replace('\u0003','[…]').strip(' ،')
def piece(T,who):
    """قطعة واحدة: ترجع نصها ومصدرها"""
    if 'h' in T:
        k,no=T['h'].split(':'); s=hadith(k,no); s=next((quotes(t) for q,t in _H[k].items() if q.startswith(no+'.') and key(T.get('from','')) in key(t) and key(T.get('to','')) in key(t)),s) if k=='muslim' else s; s=next(quotes(h['text']) for h in json.load(open(f'{WORK}/t/h-{k}.json',encoding='utf8'))['hadiths'] if h['hadithnumber']==T['i']) if 'i' in T else s; K,M=keymap(s); src=f'{HAD[k]}، رقم {no.split(".")[0]}'; hits=[K.find(key(T['from']))] if 'from' in T else [0]
        if hits[0]<0: raise SystemExit(f'{who}: «{T["from"]}» ليست في الحديث')
    else: s,P,K,M=book(T['b']); hits=finds(T['b'],T['from']); src=None
    if not hits: raise SystemExit(f'{who}: لم يوجد «{T["from"]}» في {T["b"]}')
    if len(hits)>1 and 'at' not in T: print(f'  {who}: «{T["from"]}» وردت {len(hits)} مرات، أُخذ الأول')
    i=hits[T.get('at',1)-1]; e=key(T['to']) if 'to' in T else ''; j=K.find(e,i) if e else len(K)-len(e)
    if j<0: raise SystemExit(f'{who}: لم يوجد آخرها «{T["to"]}»')
    j+=len(e); a=M[i]; z=M[j-1]+1
    while z<len(s) and (MARK.match(s[z]) or s[z] in '.؟!»ء'): z+=1
    x=s[a:z]; src=src or cite(T['b'],a,z)
    if 'h' not in T: x=re.sub(r'\n\u00b6 \[ص: \d+\]\n',' ',x); x=re.sub(r'\n\u00b6[^\n]*','\n',x)
    def span(f,t,why):
        K2,M2=keymap(x); i=K2.find(key(f)); j=K2.find(key(t),i)
        if i<0 or j<0: raise SystemExit(f'{who}: {why}: «{f} … {t}» لم يوجد')
        e=M2[j+len(key(t))-1]+1
        while e<len(x) and (MARK.match(x[e]) or x[e]=='ء'): e+=1
        return M2[i],e
    for o,n,*r in T.get('ed',[]):
        if o in x: x=x.replace(o,n,1); continue
        u,v=span(o,o,'ed'); x=x[:u]+n+x[v:]
    for f,t in T.get('cut',[]): u,v=span(f,t,'cut'); x=x[:u]+' \u0003 '+x[v:]
    Q=[]
    for f,t,su,n in T.get('q',[]):
        u,v=span(f,t,'q'); Q.append(quran(su,n,f,t)); x=x[:u]+f'\u0001{len(Q)-1}\u0002'+x[v:]
    x=re.sub(r'\n+',' \n ',x); x=re.sub(r' \n ',' ',x) if T.get('br') is not None and not T.get('nl') else x
    for h in T.get('hk',[]):
        K2,M2=keymap(x); q=key(h); i=K2.find(q)
        while i>=0 and not (re.search('(^|[^\u0621-\u0652])[وفبلك]?[\u064b-\u0652]?$',x[max(0,M2[i]-3):M2[i]]) and (M2[i+len(q)-1]+1>=len(x) or not re.match('[\u0621-\u064a]',x[M2[i+len(q)-1]+1].replace('ء',' ')))): i=K2.find(q,i+1)
        if i<0 and 'ﷺ' in h: continue
        if i<0: print(f'  {who}: «{h}» ليست في النص فلم تُشكل'); continue
        e=M2[i+len(q)-1]+1
        while e<len(x) and (MARK.match(x[e]) or x[e]=='ء'): e+=1
        x=x[:M2[i]]+h+x[e:]
    for w in T.get('br',[]): u,v=span(w,w,'br'); x=x[:u]+'\n'+x[u:]
    L=[pair(tidy(y)) for y in x.split('\n')]; L=[re.sub(r'[«{(]*\s*\u0001(\d+)\u0002\s*[»})]*',lambda m:' '+Q[int(m.group(1))]+' ',y).strip() for y in L]; L=[re.sub(r' +([،؛.:])',r'\1',re.sub(' +',' ',y)) for y in L]; L=[re.sub(r'\)(?=[\u0621-\u064a])',') ',y) for y in L if key(y) or '﴿' in y]
    return L,src
_H={}
def quotes(t): return re.sub(r'"\s*([^"]*?)\s*"',r'«\1»',re.sub(r'[\u200c\u200e\u200f]','',t))
def hadith(k,no):
    if k not in _H:      # صحيح مسلم: برقم عبد الباقي، و1218.2 للرواية الثانية منه
        _H[k]={}; c={}
        for h in json.load(open(f'{WORK}/t/h-{k}.json',encoding='utf8'))['hadiths']:
            if k!='muslim': _H[k][str(h['hadithnumber'])]=h['text']; continue
            a=str(h.get('arabicnumber',''))
            if not a or not h['text']: continue
            b=a.split('.')[0]; c[b]=c.get(b,0)+1; _H[k][f'{b}.{c[b]}']=h['text']; _H[k].setdefault(b,h['text'])
    if str(no) not in _H[k]: raise SystemExit(f'لا حديث {no} في {k}')
    return quotes(_H[k][str(no)])
_C={}
def cands():
    if not _C:
        p=SITE+'/tools/speeches-candidates.tsv'
        for r in (open(p,encoding='utf8').read().split('\n') if os.path.exists(p) else []):
            x=r.split('\t')
            if len(x)>6 and re.search(r'\[(.+?)\]',x[3]): _C[x[0]]=(x[2],re.search(r'\[(.+?)\]',x[3]).group(1))
    return _C
def body(T,who,pk=None):
    T=T if isinstance(T,list) else [T]; t=[];src=[]
    for p in T:
        if 'b' not in p and 'h' not in p:
            if who not in cands(): raise SystemExit(f'{who}: لا كتاب له في القائمة')
            f,b=cands()[who]; p[('h' if ':' in b else 'b')]=b
            if ':' not in b: p.setdefault('from',f)
        if pk and key(pk) in key(''.join(piece(dict(p,hk=[]),who)[0])): p.setdefault('hk',[]); p['hk']=p['hk']+([pk] if pk not in p['hk'] else [])
        L,s=piece(p,who)
        if p.get('lb'): t.append('# '+p['lb'])
        t+=L
        if s not in src: src.append(s)
    return t,'، ثم '.join(src) if len(src)<3 else '؛ '.join(src)
def fp(t): return hashlib.md5(key(''.join(x for x in t if not x.startswith('# '))).encode()).hexdigest()[:8]
def words(t): return len(re.findall(r'[^\s.،؛:؟!«»()﴿﴾…\[\]]+',' '.join(x for x in t if not x.startswith('# '))))
def js(o): return json.dumps(o,ensure_ascii=False,separators=(', ',': '))
ORDER='id k wk ar by who ty hj dt pl oc occ t gl pk pkv fx why g gw ed src by_tr orig cp mins fp T see ls tl'.split()
def readjs(f): 
    r=subprocess.run(['node','-e','process.stdout.write(JSON.stringify(require(process.argv[1])))',os.path.abspath(f)],capture_output=True,text=True)
    if r.returncode: raise SystemExit(r.stderr[:900])
    return json.loads(r.stdout)
def shelf_file(sh):
    i=1
    while os.path.exists(f'{SITE}/speeches-{sh}-{i+1}.js'): i+=1
    return f'speeches-{sh}-{i}.js'
HEAD=lambda f:f"/* الخطب والوصايا، ملف من رف. حقوله في أول speeches-data.js، والنص تنقله tools/speeches-text.py من كتابه فلا يُعدّل هنا باليد */\n(window.SPEECHES_FILES = window.SPEECHES_FILES || {{}})['{f}'] = [\n"
def load(f):
    p=f'{SITE}/{f}'
    if not os.path.exists(p): return []
    t=open(p,encoding='utf8').read(); return json.loads(t[t.index('] = [')+4:t.rindex(']')+1])
def save(f,L): open(f'{SITE}/{f}','w',encoding='utf8').write(HEAD(f)+',\n'.join(js({k:c[k] for k in sorted(c,key=lambda x:ORDER.index(x) if x in ORDER else 99)}) for c in L)+'\n];\n')
def one(c,L,done):
    who=c['id']
    if 'T' in c: c['t'],s=body(c['T'],who,c.get('pk')); c['src']=s+(('. '+c['src']) if c.get('src') else ''); c['fp']=fp(c['t']); E=[f'«{n}»: في نسخة الكتاب الرقمية «{o}». {r[0]}' for q in (c['T'] if isinstance(c['T'],list) else [c['T']]) for o,n,*r in q.get('ed',[]) if r and r[0]]; c.pop('ed',0); c.update({'ed':E} if E else {})
    K=key(''.join(c['t'])); pv=c.get('pkv') or c.get('pk')
    if c.get('pk') and 'T' in c and key(c['pk']) not in K: raise SystemExit(f'{who}: أجمل عبارة ليست في النص: {c["pk"]}')
    for g in c.get('gl',[]):
        if key(g[0]) not in K: raise SystemExit(f'{who}: «{g[0]}» ليست في النص')
    if words(c['t'])>4000: raise SystemExit(f'{who}: النص {words(c["t"])} كلمة. راجع to')
    c['mins']=max(.25,round(words(c['t'])/110*4)/4) if not c.get('cp') else 0
    L=[x for x in L if x['id']!=who]+[c]; done.append(who)
    print('  ',who,words(c['t']),'كلمة ·',c['src'])
    return L
def add(path):
    sh=os.path.basename(path).split('-')[0].split('.')[0]; f=shelf_file(sh); L=load(f); C=readjs(path); done=[]
    err=0
    for c in C:
        try: L=one(c,L,done)
        except SystemExit as e: err+=1; print('✗',e)
    if err: print(f'لم تُضف {err}')
    save(f,L); p=SITE+'/tools/speeches-candidates.tsv'; R=open(p,encoding='utf8').read().split('\n') if os.path.exists(p) else []; have=set()
    for i,r in enumerate(R):
        x=r.split('\t')
        if x[0] in done: x[-1]='مكتوبة'; R[i]='\t'.join(x); have.add(x[0])
    for c in C:
        if c['id'] in done and c['id'] not in have: R=[x for x in R if x]+['\t'.join([c['id'],c['by'],c['t'][0][:60].replace('\t',' ') if c['t'] else c['ar'],c.get('src',''),sh,'1','مكتوبة'])]
    if R: open(p,'w',encoding='utf8').write('\n'.join(R).rstrip('\n')+'\n')
    print(f'{f}: {len(L)} بطاقة')
def check():
    n=bad=0
    for f in sorted(os.listdir(SITE)):
        if not re.match(r'speeches-[a-z0-9]+-\d+\.js$',f): continue
        for c in load(f):
            if 'T' not in c: continue
            n+=1; t,s=body(c['T'],c['id'],c.get('pk'))
            if t!=c['t']: bad+=1; print('يخالف كتابه:',f,c['id'])
    print(f'قوبل {n} نصًا بكتبها، والمخالف {bad}')
def show(frag,b=None,n=1200,pre=250):
    for x in ([b] if b else BOOKS):
        if not os.path.exists(f'{WORK}/t/{x}'): continue
        s,P,K,M=book(x)
        for h in finds(x,frag)[:3 if b else 1]:
            a=M[h]; print(f'== {cite(x,a)} [{x}]\n{re.sub(chr(10)+"+",chr(10),s[max(0,a-pre):a])}>>>{s[a:a+n]}\n')
def where(frag):
    for x in BOOKS:
        if os.path.exists(f'{WORK}/t/{x}'):
            for h in finds(x,frag)[:2]: print(x,cite(x,book(x)[3][h]))
def inv(path):
    """الجرد: سطور «معرّف|القائل|أول الكلام كما في الكتاب|كتاب|رف|درجة» إلى القائمة. وغير العربية: الكتاب نصًا"""
    p=SITE+'/tools/speeches-candidates.tsv'; R=open(p,encoding='utf8').read().rstrip('\n').split('\n') if os.path.exists(p) else ['# قائمة مرشحي «الخطب والوصايا». الجرد مكتمل فلا يُعاد. مفصولة بعلامة التبويب','# المعرّف | القائل | المطلع | الكتاب والصفحة | الرف | الدرجة (1 لا تفوت، 2 تستحق) | الحال: مرشحة، أو مكتوبة، أو مرفوضة وسببها']
    have={r.split('\t')[0] for r in R}; n=0
    for l in open(path,encoding='utf8'):
        x=l.rstrip('\n').split('|')
        if len(x)<6: continue
        i,by,fr,b,sh,d=x[:6]; st=x[6] if len(x)>6 else 'مرشحة'
        if i in have: print('مكرر',i); continue
        if b in BOOKS:
            h=finds(b,fr)
            if not h: print('لم يوجد:',i,fr,b,'←',' '.join(y for y in BOOKS if os.path.exists(WORK+'/t/'+y) and finds(y,fr))); continue
            b=cite(b,book(b)[3][h[0]])+f' [{b}]'
        elif ':' in b and b.split(':')[0] in HAD: k,no=b.split(':'); hadith(k,no); b=f'{HAD[k]}، رقم {no.split(".")[0]} [{b}]'
        R.append('\t'.join([i,by,fr,b,sh,d,st])); have.add(i); n+=1
    open(p,'w',encoding='utf8').write('\n'.join(R)+'\n'); print('أضيف',n,'والمجموع',len(have)-2)
if __name__=='__main__':
    a=sys.argv[1:]
    if not a: print(__doc__)
    elif a[0]=='setup': setup()
    elif a[0]=='show': show(a[1],a[2] if len(a)>2 else None,int(a[3]) if len(a)>3 else 1200)
    elif a[0]=='where': where(a[1])
    elif a[0]=='hadith': print(hadith(a[1],a[2]))
    elif a[0]=='add': [add(x) for x in a[1:]]
    elif a[0]=='inv': inv(a[1])
    elif a[0]=='check': check()
