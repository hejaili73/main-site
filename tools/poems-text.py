# -*- coding: utf-8 -*-
"""أداة نصوص «القصائد والشعراء»  ·  hejaili.com
تستخرج القصيدة من كتابها بلفظه وصفحته، وتلبسها تشكيلًا، وتزن كل شطر على بحره، ثم تكتب بطاقتها في ملف رفها. فلا يُكتب بيت من الذاكرة.

    python3 tools/poems-text.py setup                 مرة واحدة: تنزيل الكتب وبناء القاعدتين (نحو عشر دقائق)
    python3 tools/poems-text.py pull  معرّف [معرّف …]     أبيات القصيدة مرقمة مشكولة. والمعرّف من tools/poems-candidates.tsv
    python3 tools/poems-text.py add   ملف.js           يضيف بطاقاته إلى رفها (اسم الملف: الرف-أي شيء.js)، ويغيّر حالها في القائمة
    python3 tools/poems-text.py show  "أول المطلع" [الكتاب] [عدد]
    python3 tools/poems-text.py where "أول المطلع"        كل كتاب ورد فيه، وعدد أبياتها فيه
    python3 tools/poems-text.py inv   ملف              الجرد: سطور «رف|شاعر|مطلع|غرض|درجة|معرّف[|الكتاب]»

صيغة pull:  المعرّف[:1-9,14][=مطلع آخر][@اسم الكتاب]
    muallaqat-labid:1-20      shawqi-nil@H:Shawqiyyat.Hindawi      naji-awda=هذه الكعبة كنا طائفيها@H:Naji.Shicr
    و@H: لكتب هنداوي: كل شطر فيها فقرة وحدها.

صيغة add:  module.exports = [ { id, po, y, date, era, pu, why, story, g, gw, T: {…}, sec, gl, bt, pk, fam, fx, cr, see } ]
    T: { r: '1-5,9', n: عددها كلها, w: { 6: 'في ماذا الأبيات المتروكة بعد 5' }, set: { 2: ['الصدر مشكولًا', 'العجز'] }, fix: { 3: 'خطأ>صواب' },
         drop: [أرقام ما ليس منها], q: 'مطلع آخر', f: 'اسم الكتاب', pre: عدد ما قبلها }      وغير العربية: v و orig و by و src كما في poems-data.js
    وset يُقابل بلفظ الكتاب، فإن خالفه طُبع «يخالف المصدر» لتراجعه: أهو تصحيح تصحيف أم سهو؟ وgl يكفي فيها لفظ الكلمة ورقم بيتها في المعروض.
    والشاعر الجديد يُضاف قبلها في poems-poets.js. ثم node tools/search-index.js.

من أين تأتي؟ اللفظ من OpenITI (الدواوين والمختارات وكتب الأدب، بلا تشكيل). والحركات من مدونة الشعر المشكول APCD على GitHub: يُؤخذ منها تشكيل البيت نفسه، أو تشكيل كلماته.
العلامات:  ~1 أو ~2 رُدّت حركة في الشطر الأول أو الثاني بالوزن، فتُقرأ بعين.   ✗1 أو ✗2 لم يستقم، فيُكتب تشكيله باليد في set.   ؟كلمة: لا تشكيل لها.
والوزن لا يكشف كل خطأ في الإعراب (مرفوع مكان منصوب)، فاقرأ القصيدة كلها قبل إضافتها.
المجلد: متغير البيئة POEMS_WORK، وأصله /home/claude/poems-work خارج الموقع.
"""
import re,os,sqlite3,sys,json,glob,subprocess
WORK=os.environ.get('POEMS_WORK','/home/claude/poems-work'); SRC=WORK+'/t'; DB=WORK+'/v.db'; VOC=WORK+'/voc.db'; SITE=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
import collections
MARK=re.compile('[\u0610-\u061a\u064b-\u065f\u0670\u0640]')
def fold(s):
    s=MARK.sub('',s)
    s=re.sub('[ٱأإآ]','ا',s); s=re.sub('[ىئي]','ي',s); s=s.replace('ؤ','و').replace('ة','ه').replace('ء','')
    s=re.sub(r'[^\u0621-\u064a ]+',' ',s); return re.sub(' +',' ',s).strip()
def key(s): return fold(s).replace(' ','')
CLEAN=re.compile(r'\(¬?\d*\)|¬\d*|ms\d+|\[\d+\]|\d+|PageV\d+P\d+|~~|[‏‎]')
def clean(s):
    s=CLEAN.sub(' ',s); s=re.sub(r'[%~#()*{}\[\]«»"]',' ',s); s=re.sub(r'\s+([،؛؟!.:])',r'\1',s); s=re.sub(r'\s+',' ',s).strip(' -–.،؛:*')
    return s
def parse(path):
    f=os.path.basename(path); t=open(path,encoding='utf8',errors='replace').read(); i=t.find('Header#End'); t=t[i+10:]
    out=[]; page=lambda pos: None
    pages=[(m.start(),m.group(1)+':'+m.group(2)) for m in re.finditer(r'PageV(\d+)P(\d+)',t)]
    import bisect
    P=[p[0] for p in pages]
    def pg(pos):
        k=bisect.bisect_left(P,pos)
        if not pages: return ''
        v,p=pages[min(k,len(pages)-1)][1].split(':'); return f'{int(v)}/{int(p)}'
    SEC=[m.start() for m in re.finditer(r'^###|البحر|^# (?:وقال|قال|وقالت|قالت|ولل|وله|وقوله|وأنشد)[^\n]{0,60}(?::|-)?\s*$',t,re.M)]
    def add(a,b,pos):
        a,b=clean(a),clean(b)
        if a and b and len(a)<90 and len(b)<90: out.append((pg(pos),pos,a,b,bisect.bisect_right(SEC,pos)))
    if 'Hindawi' in f:
        L=[(m.start(),m.group(1)) for m in re.finditer(r'^# (.+(?:\n~~.*)?)$',t,re.M)]
        L=[(p,re.sub(r'~~•••|\n~~',' ',x)) for p,x in L]
        k=0
        while k<len(L)-1:
            a,b=L[k][1],L[k+1][1]
            if 8<len(a)<70 and 8<len(b)<70 and not re.search('[.:»]$',a): add(a,b,L[k][0]); k+=2
            else: k+=1
        return out
    if 'Shawqi' in f:
        u=t.replace('\n~~',' ')
        for m in re.finditer(r'[(]([^()*]{8,120})\*\*([^()*]{6,120}?)[)]',u): add(m.group(1),m.group(2),t.find(m.group(1)[:12],0) if 0 else m.start())
        return out
    pos=0; buf=''; bp=0
    lines=[]
    for ln in t.split('\n'):
        if ln.startswith('~~') and lines: lines[-1][1]+=' '+ln[2:]
        else: lines.append([pos,ln])
        pos+=len(ln)+1
    for p,ln in lines:
        if 'JK' in f and ln.count('%')>=3:
            x=re.sub(r'^#','',ln); x=[y.strip() for y in x.split('%')]; x=[y for y in x if y and not re.fullmatch(r'[\d\s.]*(PageV\d+P\d+)?[\d\s]*',y)]
            if len(x)>=2: add(x[0],x[1],p); continue
        for sep in ('%~%','...','***','=','*'):
            if sep in ln:
                x=ln.split(sep)
                if len(x)==2: add(x[0].lstrip('#'),x[1],p)
                break
    return out
A='\u064e\u064f\u0650\u064b\u064c\u064d'; SUN='تثدذرزسشصضطظلن'
def norm(t):
    """توحيد التشكيل: الشدة قبل الحركة، ولا كسرة على همزة الوصل، وشدة الحرف الشمسي، والسكون على ما خلا"""
    t=t.replace('\u0640','').replace('ٱ','ا')
    t=re.sub('([\u064b-\u0650\u0652])\u0651','\u0651\\1',t)
    t=re.sub('ا\u064b','\u064bا',t); t=re.sub('ى\u064b','\u064bى',t); t=re.sub('\u064b+','\u064b',t)
    t=re.sub('([\u064b-\u0650\u0652])[\u064b-\u0650\u0652]+','\\1',t)
    t=re.sub(r'(^|[ ])([وفبكل][\u064e\u0650]?)?ا[\u064e\u064f\u0650](?=[\u0621-\u064a])',lambda m:(m.group(1)+(m.group(2) or '')+'ا'),t)
    t=re.sub('([^ا ])([\u064e]?)ا\u064e',r'\1\2ا',t)
    t=re.sub('(ال|لل)\u0652?(['+SUN+'])(?!\u0651)',lambda m: m.group(1)+m.group(2)+'\u0651' if True else '',t) if 0 else re.sub(r'(^|[ ]|[ ][وفبك][\u064e\u0650])(ال|ل\u0650ل)(['+SUN+'])(?!\u0651)',r'\1\2\3\u0651'.replace('\\u0651','\u0651'),t)
    t=re.sub('(ال)\u0652(?=['+SUN+'])',r'\1',t); t=re.sub(r'(^|[ ]|[ ][وفبك][\u064e\u0650])(ال|ل\u0650ل)(['+SUN+'])(?!\u0651)',lambda m:m.group(0)+'\u0651',t)
    # حرف بلا حركة قبل مدّ: حركته من جنس المد
    V={'ا':'\u064e','ى':'\u064e','و':'\u064f','ي':'\u0650'}
    out=[]
    for w in t.split(' '):
        L=split(w)
        for i in range(len(L)-1):
            c,m=L[i]; d,dm=L[i+1]
            if '\u0621'<=c<='\u064a' and c not in 'اىآ' and not re.search('[\u064b-\u0650\u0652]',m) and d in V and not re.search('[\u064b-\u0652]',dm):
                if c=='و' and d=='ا' and i==len(L)-2 and i>1: continue      # واو الجماعة
                if d in 'وي' and i+2<len(L) and L[i+2][0] in 'اى' and not re.search('[\u064b-\u0652]',L[i+2][1]) and not (d=='و' and L[i+2][0]=='ا' and i+3==len(L)) : continue
                if c in 'وي' and d in 'وي' : 
                    if i and not re.search('[\u064b-\u0652]',L[i-1][1]) : continue
                if i==0 and c in 'و' and d=='ا' and len(L)>2 and not re.search('[\u064b-\u0650]',L[2][1]) and L[2][0]=='ل': m+=V[d]; L[i][1]=m; continue
                L[i][1]=m+V[d]
        out.append(''.join(a+b for a,b in L))
    t=' '.join(out)
    return t
def split(w):
    L=[]
    for ch in w:
        if '\u064b'<=ch<='\u0652' or ch=='\u0670':
            if L: L[-1][1]+=ch
        else: L.append([ch,''])
    return L
def sukun(t):
    """سكون ظاهر على كل صحيح خلا من الحركة"""
    o=[];W=t.split(' ')
    for w in W:
        if w.startswith('؟'): o.append(w); continue
        r='';n=len(w);i=0
        L=[]  # letters with marks
        for ch in w:
            if '\u064b'<=ch<='\u0652' or ch=='\u0670': 
                if L: L[-1][1]+=ch
            else: L.append([ch,''])
        for i,(c,m) in enumerate(L):
            pv=L[i-1][1] if i else ''
            nx=L[i+1] if i+1<len(L) else None
            if not m and '\u0621'<=c<='\u064a' and c not in 'اىآ' :
                if c in 'وي':
                    if i and ((c=='و' and '\u064f' in pv) or (c=='ي' and '\u0650' in pv) or not pv): pass
                    elif i and '\u064e' in pv: m='\u0652'
                elif c=='ل' and nx and '\u0651' in nx[1] and nx[0] in SUN and i and L[i-1][0] in 'ال': pass
                elif c=='ة': m='\u0652' if i<len(L)-1 else ''
                else: m='\u0652'
            r+=c+m
        o.append(r)
    return ' '.join(o).replace('الل\u0651\u064e\u0647','اللَّه')
def check(rows):
    p=subprocess.run(['node',SITE+'/tools/poems-wazn.js','-'],input=json.dumps(rows),capture_output=True,text=True)
    if p.returncode: print(p.stderr[:800]); return []
    return json.loads(p.stdout)
N={'SharhDiwanHamasa':'شرح ديوان الحماسة، المرزوقي','0468IbnAhmadWahidi':'شرح ديوان المتنبي، الواحدي','Mufaddaliyyat':'المفضليات، المفضل الضبي','MuntahaTalab':'منتهى الطلب من أشعار العرب، ابن ميمون','1363CabdRahmanBarquqi':'شرح ديوان المتنبي، البرقوقي','NafhTib':'نفح الطيب، المقري','0659SadrDinBasri':'الحماسة البصرية، صدر الدين البصري','JamharatAshcarCarab':'جمهرة أشعار العرب، أبو زيد القرشي','AshcarShucara':'أشعار الشعراء الستة الجاهليين، الأعلم الشنتمري','ShucaraNasraniyya':'شعراء النصرانية، لويس شيخو','1093CabdQadir':'خزانة الأدب، عبد القادر البغدادي','SharhMucallaqat':'شرح المعلقات السبع، الزوزني','JawahirAdab':'جواهر الأدب، أحمد الهاشمي','AmaliFiLugha':'الأمالي، أبو علي القالي','Asmaciyyat':'الأصمعيات، الأصمعي','ShucaraWataniyya':'شعراء الوطنية، عبد الرحمن الرافعي','FawatWafayat':'فوات الوفيات، ابن شاكر الكتبي','WafayatAcyan':'وفيات الأعيان، ابن خلكان','MukhtaratShucara':'مختارات شعراء العرب، ابن الشجري','0609AbuCabbas':'الحماسة المغربية، الجراوي','0542IbnBassam':'الذخيرة في محاسن أهل الجزيرة، ابن بسام','ZahrAdab':'زهر الآداب، الحصري','0213IbnHisham':'السيرة النبوية، ابن هشام','MadamicCushshaq':'مدامع العشاق، زكي مبارك','Shawqiyyat':'الشوقيات، أحمد شوقي','MajaniAdab':'مجاني الأدب، لويس شيخو','Mustatraf':'المستطرف، الأبشيهي','NihayatArab':'نهاية الأرب، النويري','CiqdFarid':'العقد الفريد، ابن عبد ربه','MucjamUdaba':'معجم الأدباء، ياقوت الحموي','ShicrWaShucara':'الشعر والشعراء، ابن قتيبة','ZuhrIslam':'ظهر الإسلام، أحمد أمين','DuhaIslam':'ضحى الإسلام، أحمد أمين','MadaihNabawiyya':'المدائح النبوية، زكي مبارك','0837IbnHijja':'خزانة الأدب، ابن حجة الحموي','DiwanHudhaliyyin':'ديوان الهذليين','0616MuhibbDin':'شرح ديوان المتنبي، العكبري','CumdaFiMahasin':'العمدة، ابن رشيق','YatimatDahr':'يتيمة الدهر، الثعالبي','DiwanMacani':'ديوان المعاني، أبو هلال العسكري','MucjamShucara':'معجم الشعراء، المرزباني','AshbahWaNazair':'الأشباه والنظائر، الخالديان','KamilFiLugha':'الكامل، المبرد','DarTiraz':'دار الطراز، ابن سناء الملك','MutribMin':'المطرب من أشعار أهل المغرب، ابن دحية','QalaidCiqyan':'قلائد العقيان، الفتح بن خاقان','0647CabdWahid':'المعجب، عبد الواحد المراكشي','MasaricCushshaq':'مصارع العشاق، السراج','DhammHawa':'ذم الهوى، ابن الجوزي','RawdatMuhibbin':'روضة المحبين، ابن القيم','0502IbnCali':'شرح ديوان الحماسة، التبريزي','0297IbnDawud':'الزهرة، ابن داود الأصبهاني','0284Buhturi.Hamasa':'الحماسة، البحتري','CuyunAkhbar':'عيون الأخبار، ابن قتيبة','TabaqatFuhul':'طبقات فحول الشعراء، ابن سلام','1299IbnMuham':'الحماسة، النجفي القرشي','FiAdabHadith':'في الأدب الحديث، عمر الدسوقي','WahyQalam':'وحي القلم، الرافعي','TarikhAdabCarab.':'تاريخ آداب العرب، الرافعي','ShicrIrahimNaji':'ديوان إبراهيم ناجي','KafiyaShafiya':'الكافية الشافية، ابن القيم','BayanWaTabyin':'البيان والتبيين، الجاحظ','0808IbnKhaldun':'مقدمة ابن خلدون','QasidaMunfarija':'القصيدة المنفرجة (نسخة مخطوطة)','Muqaddima':'المقدمة','0356AbuFaraj':'الأغاني، أبو الفرج الأصفهاني','Tasawwuf':'التصوف الإسلامي، زكي مبارك','FaydKhatir':'فيض الخاطر، أحمد أمين','0751IbnQayyimJawziyya.K':'الكافية الشافية، ابن القيم','QasidatCunwan':'قصيدة عنوان الحكم، البستي','MuwashshahX':''}
P={'ImruQays':'امرئ القيس','NabighaDh':'النابغة الذبياني','0656Baha':'البهاء زهير','Zuhayr':'زهير بن أبي سلمى','Tarafa':'طرفة بن العبد','Cantara':'عنترة','Muhalhil':'المهلهل','Labid':'لبيد','HatimTai':'حاتم الطائي','CurwaIbnWard':'عروة بن الورد','Taabbata':'تأبط شرًا','Acsha':'الأعشى','CamirIbnTufayl':'عامر بن الطفيل','Khansa':'الخنساء','KacbIbnZ':'كعب بن زهير','CurwaIbnHizam':'عروة بن حزام','CaliIbnAbi':'المنسوب إلى علي بن أبي طالب','Hutaya':'الحطيئة','HassanIbn':'حسان بن ثابت','IbnDharih':'قيس بن ذريح','Majnun':'مجنون ليلى','LaylaAkh':'ليلى الأخيلية','Jamil':'جميل بثينة','RaciNum':'الراعي النميري','Waddah':'وضاح اليمن','IbnAbiRabica':'عمر بن أبي ربيعة','CadiIbnRiq':'عدي بن الرقاع','Kuthayyir':'كثير عزة','Jarir':'جرير','Farazdaq':'الفرزدق','DhuRumma':'ذي الرمة','Udhayna':'عروة بن أذينة','Bashshar':'بشار بن برد','IbnMubarak.':'عبد الله بن المبارك','Marwan':'مروان بن أبي حفصة','IbnAhnaf':'العباس بن الأحنف','Nuwas':'أبي نواس','Shafici':'المنسوب إلى الشافعي','Culayya':'علية بنت المهدي','AbuCatahiya':'أبي العتاهية','AbuTamam':'أبي تمام','Dicbil':'دعبل','IbnRumi':'ابن الرومي','0284Buhturi.D':'البحتري','IbnMuctazz':'ابن المعتز','0354Mut':'المتنبي','AbuFirasH':'أبي فراس الحمداني','IbnHani':'ابن هانئ','Sari':'السري الرفاء','WaWa':'الوأواء الدمشقي','SharifRadi':'الشريف الرضي','Tihami':'التهامي','IbnShuhayd':'ابن شهيد','Mihyar':'مهيار الديلمي','Macarri':'أبي العلاء المعري (سقط الزند واللزوميات)','Ilbiri':'أبي إسحاق الإلبيري','0463IbnRashiq':'ابن رشيق','IbnZaydun':'ابن زيدون','Abiwardi':'الأبيوردي','IbnHamdis':'ابن حمديس','Khafaja':'ابن خفاجة','0548IbnQays':'ابن القيسراني','Rusafi':'الرصافي','IbnFarid':'ابن الفارض','IbnSahl':'ابن سهل','BahaDinZ':'البهاء زهير','ShabZ':'الشاب الظريف','Busiri':'البوصيري','Hilli':'صفي الدين الحلي','IbnNubata':'ابن نباتة المصري','LisanDin':'لسان الدين بن الخطيب','IbnZumruq':'ابن زمرك','Mushrif':'ابن مشرف','AbuHuda':'أبي الهدى الصيادي','Yaziji':'إبراهيم اليازجي','Barudi':'البارودي','Sabri':'إسماعيل صبري','ShawqiX':'','1351AhmadShawqi.Diwan':'أحمد شوقي (الشوقيات)','CaliJarim':'علي الجارم','Tuqan':'إبراهيم طوقان (الأعمال الكاملة)','CaliMahmud':'علي محمود طه','Sukkari':'أبي الأسود الدؤلي','Buraci':'البرعي','Bahlani':'أبي مسلم البهلاني','AwsIbnHajar':'أوس بن حجر','Calqama':'علقمة الفحل','Samawal':'السموأل','Shanfara':'الشنفرى','Tirimmah':'الطرماح','Akhtal':'الأخطل','QaysIbnKh':'قيس بن الخطيم','AbuTalib':'أبي طالب','CamrZ':'عمرو بن معدي كرب','Muslim':'مسلم'}
def name(f):
    for k,v in N.items():
        if k in f: return v
    for k,v in P.items():
        if k in f: return 'ديوان '+v
    return f.split('.')[1]
def cite(f,p1,p2=''):
    p=p1 if p1 and p1 not in('0/0',) else ''
    s=name(f)
    if p:
        v,q=p.split('/'); q2=p2.split('/')[1] if p2 and p2.split('/')[0]==v and p2!=p1 else ''
        s+='، '+(f'{v}: ' if v not in('1',) or multi(f) else 'ص ')+q+(f'–{q2}' if q2 else '')
    return s
MULTI=('Nafh','Khizanat','Hamasa.','Dhakhira','Yatima','Wafayat','Fawat','Udaba','Ciqd','Kamil','Amali','SiraNab','Aghani','Nihayat','Marzuqi','Cuyun','JawahirAdab','Hudhal','ShicrWaS')
def multi(f): return any(x in f for x in MULTI)
def rhyme(b):
    x=re.sub('[^\u0621-\u064a]','',MARK.sub('',b)); 
    if re.search('اءه?ا?$|ائ(ي|ه|ها|هم|ك)$',x): return 'ء'
    x=re.sub('[ٱأإآؤئ]',lambda m:'ء' if m.group(0) in 'ؤئ' else 'ا',x)
    x=re.sub('(ا|و|ي|ى|وا)$','',x) or x
    if x[-1:] in 'هة' and len(x)>2: return re.sub('[اويى]$','',x[:-1])[-1:]+'ه'
    return x[-1:]
PRI=['Shawqiyyat','Mufaddaliyyat.Sham','Asmaciyyat.Sham','SharhMucallaqat','DiwanHudhaliyyin','MukhtaratShucara','AshcarShucara','JamharatAshcarCarab.Sham','SharhDiwanHamasa.Sham','MuntahaTalab.Sham','SharhDiwanMutanabbi.JK010754','IlbiriX','Diwan.Shamela','Diwan.JK','Diwan.ShamAY','Diwan','AcmalShi','ShicrI','Hamasa.Sham','AmaliFi','Aghani','NafhTib','Dhakhira','YatimatDahr','WafayatAcyan','FawatW','MucjamUdaba','CiqdFarid','ZahrAdab','KamilFi','ShicrWa','Zahra','ShucaraNas','KhizanatAdab.Shamela0012732']
SKIP=['0808','HamasaMagh.JK']
def pri(f):
    for i,p in enumerate(PRI):
        if p in f: return i
    return len(PRI)
def runlen(f,vid,a,b):
    """أبيات متتابعة على قافية واحدة من هذا البيت"""
    c=D.execute('select id,pg,pos,a,b,ka,kb,sec from v where f=? and id>=? order by id limit 400',(f,vid)).fetchall()
    r=rhyme(c[0][4]); big=any(x in f for x in('Sharh','Hudhal','Aghani','Mukhtarat','Ashcar','Khizanat')); gap=6000 if big else 1500
    out=[c[0]]; miss=0; last=c[0][2]
    for v in c[1:]:
        if v[2]-last>gap: break
        if v[7]!=c[0][7] and not any(x in f for x in('SharhMucal',)): break
        if rhyme(v[4])==r:
            if 'Sharh' in f and v[5]==out[-1][5]: continue
            out.append(v); miss=0; last=v[2]
        else:
            miss+=1
            if miss>(12 if big else 0): break
    return out
def find(frag,want=''):
    k=key(frag); res=[]
    for i,f,pg,a,b in D.execute('select id,f,pg,a,b from v where ka>=? and ka<?',(k,k+'\uffff')).fetchall():
        if any(s in f for s in SKIP) or (want and not re.search(want,f)): continue
        res.append((f,i,pg,a,b))
    if not res:
        for i,f,pg,a,b in D.execute("select id,f,pg,a,b from v where ka like ? limit 40",('%'+k+'%',)).fetchall(): res.append((f,i,pg,a,b))
    return res
def best(frag,want=''):
    R=find(frag,want); L=[]
    for f,i,pg,a,b in R[:40]: L.append((len(runlen(f,i,a,b)),f,i,pg,a,b))
    if not L: return None,[]
    m=max(x[0] for x in L); good=[x for x in L if x[0]>=0.6*m]; good.sort(key=lambda x:(pri(x[1]),-x[0])); return good[0],L
# ---------- التشكيل ----------
def lookup(ka,kb):
    r=W.execute('select t,m,d from w where k=? order by d desc limit 4',(ka+kb,)).fetchall()
    if r: return r
    p=(ka+kb)[:9]; best=[]
    import difflib
    for q in (ka[:7],):
        for k,t,m,d in W.execute('select k,t,m,d from w where k>=? and k<? limit 400',(q,q+'\uffff')).fetchall():
            s=difflib.SequenceMatcher(None,k,ka+kb).ratio()
            if s>0.8: best.append((s,t,m,d))
    best.sort(key=lambda x:(-round(x[0],2),-x[3])); return [(t,m,d) for s,t,m,d in best[:3]]
def dress(src,t):
    """يلبس كلمات المصدر حركات المدونة. وما لم يُعرف يعود بلا حركة مع علامة"""
    import difflib
    A=src.split(' '); B=norm(t).split(' ') if t else []
    ka=[key(x) or x for x in A]; kb=[key(x) or x for x in B]; out=[None]*len(A)
    for tag,i1,i2,j1,j2 in difflib.SequenceMatcher(None,ka,kb,autojunk=False).get_opcodes():
        if tag=='equal':
            for i,j in zip(range(i1,i2),range(j1,j2)): out[i]=B[j] if full(B[j]) else None
        elif ''.join(ka[i1:i2])==''.join(kb[j1:j2]):      # فصل ووصل
            out[i1]=' '.join(B[j1:j2]); 
            for i in range(i1+1,i2): out[i]=''
    return ' '.join(x if x is not None else '؟'+a for x,a in zip(out,A) if x!='')
def wear(a,b):
    # يبقي علامات الترقيم والهمزات الأصح
    p=re.match(r'^([^\u0621-\u064a]*)(.*?)([^\u0621-\u0652]*)$',a); 
    return b
def voc(rows,meter=None):
    """rows: [(ka,kb,a,b)] -> [(a,b,ok,flags)]"""
    C=[]; ms=collections.Counter()
    for a,b,ka,kb in rows:
        L=lookup(ka,kb); C.append(L); 
        for t,m,d in L[:1]: ms[m]+=1
    if not meter: meter=(ms.most_common(1) or [('?',0)])[0][0]
    if meter in('?','نثر') and rows:      # لا بيت منها في المدونة: يُعرف البحر بالتجربة
        a,b=[' '.join('؟'+w for w in re.sub(r'[^\u0621-\u0652 ]',' ',x).split()) for x in rows[0][:2]]
        for m in ('الطويل','الوافر','الكامل','البسيط','الخفيف','المتقارب','الرمل','السريع','الرجز','المنسرح','المجتث','المديد','الهزج','المتدارك'):
            if repair(a,m) and repair(b,m): meter=m; break
    out=[];Q=[];own=[]
    for n,((a,b,ka,kb),L) in enumerate(zip(rows,C)):
        for t,m,d in (L or [('',0,0)]):
            x=dress(re.sub(r'[^\u0621-\u0652 ]','',a)+' | '+re.sub(r'[^\u0621-\u0652 ]','',b),' '.join([t])) if 0 else None
            sa=re.sub(' +',' ',re.sub(r'[^\u0621-\u0652 ]',' ',a)).strip(); sb=re.sub(' +',' ',re.sub(r'[^\u0621-\u0652 ]',' ',b)).strip()
            full=dress(sa+' '+sb,t); 
            # أعد القسمة إلى شطرين
            w=full.split(' '); acc='';i=0
            while i<len(w) and len(acc)<len(key(sa)): acc+=key(w[i].replace('؟','')); i+=1
            Q.append([meter,sukun(' '.join(w[:i])),sukun(' '.join(w[i:]))]); own.append(n)
    R=check(Q); best={}
    for q,r,n in zip(Q,R,own):
        un=(q[1]+q[2]).count('؟'); sc=(bool(r[0]),-un)
        if n not in best or sc>best[n][0]: best[n]=(sc,q,r)
    fin=collections.Counter()
    for n in best:
        sc,q,r=best[n]
        if r[0] and '؟' not in q[2]: fin[q[2][-1:]]+=1
    fin=(fin.most_common(1) or [('',0)])[0][0]
    for n in range(len(rows)):
        sc,q,r=best[n]; f=''
        if '؟' in q[1]+q[2] or not r[0]:
            h=[q[1],q[2]]; ok=[bool(r[1]) and '؟' not in h[0], bool(r[2]) and '؟' not in h[1]]
            for z in (0,1):
                if ok[z] and not ok[1-z] or not ok[z]:
                    if ok[z]: continue
                    g=repair(h[z],meter,fin if z else '')
                    if g: h[z]=g; f+='~%d'%(z+1); ok[z]=True
                    else: f+='✗%d'%(z+1)
            q=[meter,h[0],h[1]]
        out.append((q[1],q[2],f))
    return meter,out
def full(x):
    L=split(sukun(x)); 
    if not L: return False
    if L[0][0]!='ا' and L[0][0]!='آ' and not re.search('[\u064b-\u0650]',L[0][1]): return False
    for (a,m),(b,k) in zip(L,L[1:]):
        if m=='\u0652' and k=='\u0652' : return False
    return True
def forms(w,n=5):
    r=W.execute('select t from lex where k=? order by n desc limit 60',(key(w),)).fetchall(); return [x[0] for x in r if full(x[0])][:n]
def swaps(w):
    L=split(w); o=[]
    for i in range(len(L)-1):
        a,b=L[i][1],L[i+1][1]
        if re.search('[\u064e-\u0650]',a) and b in ('\u0652',''): 
            M=[x[:] for x in L]; v=re.search('[\u064e-\u0650]',a).group(0); M[i][1]=a.replace(v,'')or'\u0652'; M[i+1][1]=v; o.append(''.join(x+y for x,y in M))
        if re.search('[\u064e-\u0650]',b) and a in ('\u0652',''): 
            M=[x[:] for x in L]; v=re.search('[\u064e-\u0650]',b).group(0); M[i+1][1]=b.replace(v,'')or'\u0652'; M[i][1]=v; o.append(''.join(x+y for x,y in M))
    return o
def repair(h,meter,fin=''):
    ws=h.split(' '); opts=[]
    for w in ws:
        if w.startswith('؟'): opts.append(forms(w[1:],7) or [w[1:]])
        else: opts.append([w])
    import itertools
    unk=[i for i,w in enumerate(ws) if w.startswith('؟')]
    def tryall(O,cap=600):
        T=[' '.join(x) for x in itertools.islice(itertools.product(*O),cap)]
        R=check([[meter,x,''] for x in T])
        ok=[x for x,r in zip(T,R) if r[1]]
        if ok: return next((x for x in ok if not fin or x[-1:]==fin),None if fin and fin in '\u064e\u064f\u0650' and not last[0] else ok[0])
    last=[0]
    if fin and fin in '\u064e\u064f\u0650' and ws: opts[-1]=[x for x in forms(ws[-1].lstrip('؟'),12) if x[-1:]==fin][:5] or opts[-1]
    for last[0] in (0,1):
      g=tryall(opts)
      if g: return g
      for i,w in enumerate(ws):      # حركة واحدة في غير موضعها، أو كلمة أخطأ ناقلها
          O=[o[:1] if len(unk)>2 else o[:3] for o in opts]; z=swaps(w.lstrip('؟')); fr={x:k for k,x in enumerate(forms(w,40))}; z=sorted([x for x in z if x in fr],key=lambda x:fr[x])+[x for x in fr if x!=w][:6]+[x for x in z if x not in fr]; O[i]=list(dict.fromkeys(z)) or [w]
          g=tryall(O,200)
          if g: return g
def show(frag,want='',n=0,upto=''):
    g,L=best(frag,want)
    if not g: print('لا يوجد',frag); return
    rows=runlen(g[1],g[2],0,0)
    if n: rows=rows[:n]
    m,v=voc([(r[3],r[4],r[5],r[6]) for r in rows]); print(f'== {g[1]} ص {rows[0][1]}–{rows[-1][1]} · {m} · {len(rows)}')
    for i,((a,b,f),r) in enumerate(zip(v,rows)): print(f'{i+1}. {a} | {b} {f}')
def fetch():
    """ينزّل كتب الشعر والأدب من OpenITI إلى WORK/t ، والمدونة المشكولة إلى WORK"""
    import subprocess
    os.makedirs(SRC,exist_ok=True); os.makedirs(WORK+'/git',exist_ok=True); run=lambda c: subprocess.run(c,shell=True,capture_output=True,text=True).stdout
    PAT=re.compile(r'\.(Diwan|AcmalShicriyyaKamila|ShicrIrahimNaji|DiwanCali\w*|Mucallaqa|Shawqiyyat|SharhDiwan\w*|DiwanHudhaliyyin|DiwanAbiAswadDuali|Mufaddaliyyat|Asmaciyyat|JamharatAshcarCarab|SharhMucallaqat|AshcarShucara|MukhtaratShucara|MuntahaTalab|Hamasa|HamasaMaghribiyya|SharhHamasa|AshbahWaNazair|ShicrWaShucara|TabaqatFuhulShucara|Aghani|AmaliFiLugha|KamilFiLugha|CiqdFarid|CuyunAkhbar|BayanWaTabyin|ZahrAdab|YatimatDahr|Dhakhira|NafhTib|WafayatAcyan|FawatWafayat|MucjamUdaba|MucjamShucara|NihayatArab|KhizanatAdab|QalaidCiqyan|MutribMinAshcar|Mucjib|DarTiraz|Zahra|MasaricCushshaq|DhammHawa|RawdatMuhibbin|SiraNabawiyya|CumdaFiMahasinShicr|DiwanMacani|ShucaraNasraniyya|MajaniAdab|JawahirAdab|ShucaraWataniyya|MadaihNabawiyya|MadamicCushshaq|FiAdabHadith|KafiyaShafiya|Tarikh|Mustatraf|\w*Shicriyya\w*|ShicrIrahimNaji|Diwan(?:Cali|Mazini|Fawzi)\w*)\.(?:JK|Sham|Hindawi)')
    for y in [*range(25,875,25),900,1050,1100,1200,1250,1300,1325,1350,1375,1400]:
        r='%04dAH'%y; g=WORK+'/git/'+r
        if not os.path.exists(g): run(f'git clone -q --depth 1 --filter=blob:none --no-checkout https://github.com/OpenITI/{r}.git {g}')
        for f in run(f'git -C {g} ls-tree -r HEAD --name-only').split('\n'):
            o=SRC+'/'+os.path.basename(f)
            if PAT.search(os.path.basename(f)) and not f.endswith('yml') and not os.path.exists(o) and not ('.Tarikh.' in f and '0808IbnKh' not in f): run(f"git -C {g} show 'HEAD:{f}' > '{o}'")
    if not os.path.exists(WORK+'/APCD_plus_porse_all.csv'): run(f'git clone -q --depth 1 https://github.com/Gheith-Abandah/classify-arabic-poetry.git {WORK}/apcd && cd {WORK} && unzip -oq apcd/APCD_plus_porse_all.zip')

def build_verses():
    if os.path.exists(DB): os.remove(DB)
    c=sqlite3.connect(DB); c.execute('create table v(id integer primary key,f text,pg text,pos int,a text,b text,ka text,kb text,sec int)')
    n=0
    for f in sorted(os.listdir(SRC)):
        if 'META' in f: continue
        r=parse(SRC+'/'+f)
        c.executemany('insert into v(f,pg,pos,a,b,ka,kb,sec) values(?,?,?,?,?,?,?,?)',[(f,p,o,a,b,key(a),key(b),z) for p,o,a,b,z in r]); n+=len(r)
        if len(r)<30: print(len(r),f)
    c.execute('create index ka on v(ka)'); c.execute('create index kb on v(kb)'); c.execute('create index ff on v(f,pos)'); c.commit(); print(n)

def build_voc():
    import collections
    if os.path.exists(VOC): os.remove(VOC)
    c=sqlite3.connect(VOC); c.execute('create table w(k text, t text, m text, d real)')
    rows=[]
    H=re.compile('[\u064b-\u0652]')
    for ln in open(''+WORK+'/APCD_plus_porse_all.csv',encoding='utf8'):
        ln=ln.rstrip('\n'); i=ln.rfind(','); t,m=ln[:i],ln[i+1:]
        L=len(re.findall('[\u0621-\u064a]',t))
        if not L: continue
        d=len(H.findall(t))/L
        if d>0.2: rows.append((key(t),t,m,round(d,2)))
    c.executemany('insert into w values(?,?,?,?)',rows); c.execute('create index kk on w(k)'); c.commit(); print(len(rows)); print(collections.Counter(r[2] for r in rows).most_common(20))

def build_lex():
    import collections
    c=sqlite3.connect(VOC); C=collections.Counter()
    for (t,) in c.execute("select t from w where d>0.45 and m!='نثر'"):
        for x in sukun(norm(t)).split(' '):
            if '\u0621'<=x[0:1]<='\u064a': C[x]+=1
    c.execute('drop table if exists lex'); c.execute('create table lex(k text,t text,n int)')
    c.executemany('insert into lex values(?,?,?)',[(key(k),k,n) for k,n in C.items() if n>1 or len(k)>6]); c.execute('create index lk on lex(k)'); c.commit(); print(len(C))

def where(frag):
    for f,i,pg,a,b in find(frag): print(len(runlen(f,i,a,b)),cite(f,pg),'·',f)
def inventory(path):
    for ln in open(path,encoding='utf8'):
        x=ln.strip().split('|')
        if len(x)<6: continue
        g,L=best(x[2],x[6] if len(x)>6 else '')
        print('\t'.join([x[5],x[0],x[1],g[4]+' / '+g[5],str(g[0]),x[3],cite(g[1],g[3])+' · '+'.'.join(g[1].split('.')[:3]),x[4],'مرشحة']) if g else 'لم يوجد: '+ln.strip())
def hin(rx,q,n=200,skip=0):
    fs=[p for p in glob.glob(SRC+'/*') if re.search(rx,p)]
    for p in fs:
        L=open(p,encoding='utf8').read().split('\n')
        hits=[i for i,l in enumerate(L) if l.startswith('# ') and key(q) in key(l)]
        if not hits: continue
        i=hits[-1] if skip==0 else hits[skip-1]; o=[]; num=False
        while i<len(L) and len(o)<2*n:
            l=L[i]; i+=1
            if not l.strip(): continue
            if l.startswith('# |') or l.startswith('###'): break
            if l.startswith('~~'):
                if len(l)>50 or not (L[i-2].startswith('# ') and len(L[i-2])<50): continue
                l='# '+l[2:]; num=len(re.sub(r'[^\u0621-\u064A]','',l+L[i-2]))<=25
            t=l.lstrip('# ').strip().replace('«','').replace('»','')
            if re.fullmatch(r'[\d٠-٩ ()\[\]]+',t): num=True; continue
            if len(t)>70 or not re.search('[\u0621-\u064A]',t): continue
            if num and o and len(re.sub(r'[^\u0621-\u064A]','',t))+len(re.sub(r'[^\u0621-\u064A]','',o[-1]))<=23: o[-1]+=' '+t
            else: o.append(t)
            num=False
        return p,[(o[k],o[k+1]) for k in range(0,len(o)-1,2)]
    return None
C=json.load(open(WORK+'/texts.json')) if os.path.exists(WORK+'/texts.json') else {}
TS={}
for l in open(SITE+'/tools/poems-candidates.tsv',encoding='utf8'):
    if l[0]!='#': r=l.rstrip('\n').split('\t'); TS[r[0]]=r
def rng(s,n):
    if not s: return list(range(1,n+1))
    o=[]
    for p in s.split(','):
        a,b=(p.split('-')+[p])[:2] if '-' in p else (p,p); o+=range(int(a),(int(b) if b else n)+1)
    return o
def text(i,q='',f='',ids=None):
    k=f'{i}|{q}|{f}'+(str(ids) if ids else '')
    if k in C: return C[k]
    if f.startswith('H:'):
        r=TS.get(i); g=hin(f[2:],q or r[3].split(' / ')[0])
        if not g: return None
        r0=rhyme(g[1][0][1]); z=next((j for j in range(1,len(g[1])) if all(rhyme(y[1])!=r0 for y in g[1][j:j+3])),len(g[1]))      # تقف عند تغير القافية
        rows=[(a,b,key(a),key(b)) for a,b in g[1][:z]]; m,v=voc(rows); C[k]={'f':os.path.basename(g[0]),'m':m,'pg':['']*len(rows),'v':[[a,b,fl] for a,b,fl in v]}; return C[k]
    if ids:
        rows=D.execute('select id,pg,pos,a,b,ka,kb,sec,f from v where id between ? and ?',ids).fetchall(); m,v=voc([(x[3],x[4],x[5],x[6]) for x in rows])
        C[k]={'f':rows[0][8],'m':m,'pg':[x[1] for x in rows],'v':[[a,b,fl] for a,b,fl in v]}; return C[k]
    r=TS.get(i); q=q or r[3].split(' / ')[0]; f=f or (re.escape(r[6].split(' · ')[-1]) if ' · ' in r[6] else '')
    g,L=best(q,f)
    if not g: g,L=best(q,'')
    if not g: return None
    rows=runlen(g[1],g[2],0,0); m,v=voc([(x[3],x[4],x[5],x[6]) for x in rows])
    C[k]={'f':g[1],'m':m.replace('ال','ال'),'pg':[x[1] for x in rows],'v':[[a,b,fl] for a,b,fl in v]}; return C[k]
def pull(args):
    for a in args:
        a,_,f=a.partition('@'); a,_,q=a.partition('='); i,_,r=a.partition(':'); ids=None
        if q and re.fullmatch(r'\d+-\d+',q): ids=[int(x) for x in q.split('-')]; q=''
        t=text(i,q,f,ids)
        if not t: print('✗✗ لا يوجد',i); continue
        N=rng(r,len(t['v'])); print(f"\n== {i} · {TS[i][2] if i in TS else ''} · {cite(t['f'],t['pg'][0],t['pg'][-1])} · {t['m']} · {len(t['v'])}")
        for n in N[:60]:
            if n<=len(t['v']): x=t['v'][n-1]; print(f"{n}. {x[0]} | {x[1]} {x[2]}")
    json.dump(C,open(WORK+'/texts.json','w'),ensure_ascii=False)
def canon(x):
    if isinstance(x,str): return re.sub('([\u064b-\u0650\u0652])\u0651','\u0651\\1',x).replace('ل\u0652ا\u0651\u064e','ل\u0651\u064eا')
    if isinstance(x,list): return [canon(y) for y in x]
    if isinstance(x,dict): return {k:canon(v) for k,v in x.items()}
    return x
def strip(s): return MARK.sub('',s)
def locate(w,line):
    """الكلمة كما هي في البيت، ولو اختلف تشكيلها"""
    W=strip(w).split(); L=line.split(' ')
    for i in range(len(L)-len(W)+1):
        S=[strip(z) for z in L[i:i+len(W)]]
        if S==W or (S[1:]==W[1:] and S[0][:1] in 'وفبكل' and S[0][1:]==W[0]): return ' '.join(L[i:i+len(W)])
def gloss(p):
    V=[x if isinstance(x,list) else [x] for x in p['v'] if not isinstance(x,dict)]; out=[]
    for i,w,m in p.get('gl',[]):
        if m=='x': continue
        hit=None
        for j in [i]+[k for d in range(1,len(V)) for k in(i-d,i+d)]:
            if 1<=j<=len(V):
                for h in V[j-1]:
                    z=locate(w,h)
                    if z: hit=[j,z,m]; break
            if hit: break
        if hit: out.append(hit)
        else: print('! غريب لم يوجد',p['id'],i,w)
    if out: p['gl']=out
def bare(x): return re.sub('[\u064B-\u0652\u0640؟]','',x)
def skel(x):
    x=re.sub('[^\u0621-\u064A]','',bare(x)); x=re.sub('[أإآٱ]','ا',x).replace('ى','ي').replace('ة','ه').replace('ؤ','و').replace('ئ','ي').replace('ء','')
    return x
ORDER=['id','ar','nm','po','y','date','era','mt','fm','pu','na','lang','n','why','story','g','gw','v','sec','gl','bt','pk','fam','orig','by','fx','cr','var','src','wz','see','ls','cp']
def js(x):
    if isinstance(x,str): return "'"+x.replace('\\','\\\\').replace("'","\\'").replace('\n','\\n')+"'"
    if isinstance(x,bool): return '1'
    if isinstance(x,(int,float)): return str(x)
    if isinstance(x,list): return '['+', '.join(js(y) for y in x)+']'
    return '{ '+', '.join((k if re.match(r'^[a-z]\w*$|^\d+$',k) else js(k))+': '+js(v) for k,v in x.items())+' }'
def load(f):
    return json.loads(subprocess.run(['node','-e','const w={};new Function("window",require("fs").readFileSync(process.argv[1],"utf8"))(w);process.stdout.write(JSON.stringify(Object.values(w.POEMS_FILES)[0]))',f],capture_output=True,text=True,check=True).stdout)
def put(path,sh,L):
    names={m[0]:m[1] for m in re.findall(r"id: '(\w+)', ar: '([^']+)'",open(SITE+'/poems-shelves.js',encoding='utf8').read())}; f=os.path.basename(path); k=re.search(r'(\d+)\.js',f).group(1)
    o=f"/* القصائد والشعراء · رف «{names[sh]}» ({k})\n   الحقول وطريقة الإضافة في أول poems-data.js. وبعد كل تعديل: node tools/search-index.js */\n(window.POEMS_FILES = window.POEMS_FILES || {{}})['{f}'] = [\n"
    for p in L:
        ks=[k for k in ORDER if k in p]; ex=[k for k in p if k not in ORDER]
        if ex: print('حقل غريب',p['id'],ex)
        o+='    {\n'
        for k in ks:
            v=p[k]
            if k in('v','sec','gl','bt','story','fx','cr','fam') and isinstance(v,list): o+=f"        {k}: [\n"+',\n'.join('            '+js(x) for x in v)+'\n        ],\n'
            else: o+=f'        {k}: {js(v)},\n'
        o=o.rstrip(',\n')+'\n    },\n'
    o=o.rstrip(',\n')+'\n];\n'; open(path,'w',encoding='utf8').write(o)
def add(path):
    """يقرأ ملف البطاقات، ويبني نص كل قصيدة من كتابها، ويكتبها في ملف رفها"""
    specs=json.loads(subprocess.run(['node','-e','const L=require(require("path").resolve(process.argv[1]));process.stdout.write(JSON.stringify(L))',path],capture_output=True,text=True,check=True).stdout)
    specs=[{'file':os.path.basename(path),'p':p} for p in specs]; shelf={}; bad=0
    for s in specs:
        p=canon(s['p']); sh=s['file'].split('-')[0]; T=p.pop('T',None); cs=None
        if T is not None:
            t=text(p['id'],T.get('q',''),T.get('f',''),T.get('ids'))
            if not t: print('لا نص',p['id']); bad+=1; continue
            for h in T.get('flat',[]):   # إدخال شطر فارغ قبل الشطر h لضبط المحاذاة
                F=[x for w in t['v'] for x in w[:2]]; F.insert(h,''); t=dict(t,v=[[F[z],F[z+1],''] for z in range(0,len(F)-1,2)],pg=['']*(len(F)//2))
            N=rng(T.get('r',''),len(t['v'])); fix={int(k):v for k,v in T.get('fix',{}).items()}; st={int(k):v for k,v in T.get('set',{}).items()}; W={int(k):v for k,v in T.get('w',{}).items()}
            dr=set(T.get('drop',[])); pos={}; c=T.get('pre',0)
            for z in range(1,len(t['v'])+1):
                if z not in dr: c+=1; pos[z]=c
            total=T.get('n',c); v=[]; last=0; lz=0
            for n in N:
                if pos[n]>last+1: v.append({'gap':pos[n]-last-1,'w':W.get(lz+1,'') or next((W[z] for z in range(lz+1,n) if z in W),'')})
                a,b,fl=t['v'][n-1]
                if n in st:
                    if skel(' '.join(st[n]))!=skel(a+b): print('~ يخالف المصدر',p['id'],n,'|',bare(a+' / '+b),'|',bare(' / '.join(st[n])))
                    a,b=st[n]
                a,b=canon(a),canon(b)
                for r in filter(None,'' if n in st else fix.get(n,'').split(';')):
                    x,y=[z.strip() for z in r.split('>')]
                    if x==y: pass
                    elif x in a: a=a.replace(x,y,1)
                    elif x in b: b=b.replace(x,y,1)
                    else: print('! لا توجد للتصحيح',p['id'],n,x,'|',a,'|',b); bad+=1
                v.append([a.replace('؟',''),b.replace('؟','')]); last=pos[n]; lz=n
            if last<total: v.append({'gap':total-last,'w':W.get(lz+1,'')})
            for n in T.get('drop',[]): pass
            p['v']=v; p.setdefault('n',total); m='ال'+t['m'].replace('ال','',1) if not t['m'].startswith('ال') else t['m']; p.setdefault('mt',m)
            p.setdefault('src',cite(t['f'],t['pg'][N[0]-1],t['pg'][N[-1]-1])+T.get('src+',''))
        p.setdefault('lang','ar'); p.setdefault('na','arab')
        gloss(p)
        if 'n' not in p: p['n']=len([x for x in p['v'] if not isinstance(x,dict)])
        shelf.setdefault(sh,[]).append(p)
    for sh,N in shelf.items():
        fs=sorted(glob.glob(SITE+f'/poems-{sh}-*.js'),key=lambda f:int(re.search(r'(\d+)\.js',f).group(1))); L=[]; new={p['id']:p for p in N}
        for f in fs:                                  # الموجودة تُستبدل في موضعها، والجديدة في آخر ملف
            cur=[new.pop(p['id']) if p['id'] in new else p for p in load(f)]
            if f==fs[-1]: L=cur
            else: put(f,sh,cur)
        k=len(fs) or 1; last=SITE+f'/poems-{sh}-{k}.js'
        if fs and new and os.path.getsize(last)>400000: put(last,sh,L); L=[]; k+=1; last=SITE+f'/poems-{sh}-{k}.js'
        put(last,sh,L+list(new.values()))
    json.dump(C,open(WORK+'/texts.json','w'),ensure_ascii=False)
    # الحال في القائمة
    tp=SITE+'/tools/poems-candidates.tsv'; done={p['id'] for L in shelf.values() for p in L}; out=[]
    for l in open(tp,encoding='utf8').read().split('\n'):
        r=l.split('\t')
        if len(r)>=9 and r[0] in done: r[8]='مكتوبة'; l='\t'.join(r)
        out.append(l)
    open(tp,'w',encoding='utf8').write('\n'.join(out)); print('كُتبت',len(done),'· أخطاء',bad)

    # الرفوف: ما له ملف وحده
    sp=SITE+'/poems-shelves.js'; x=open(sp,encoding='utf8').read()
    def shelf_files(m):
        fs=sorted((f for f in os.listdir(SITE) if re.fullmatch('poems-'+m.group(1)+r'-\d+\.js',f)),key=lambda f:int(re.search(r'(\d+)\.js',f).group(1)))
        return m.group(0)[:m.group(0).index('files: [')]+'files: ['+', '.join("'"+f+"'" for f in fs)+'] }'
    x=re.sub(r"\{ id: '(\w+)', ar: [^\n]*?files: \[[^\]]*\] \}",shelf_files,x); open(sp,'w',encoding='utf8').write(x)
if __name__=='__main__':
    c=sys.argv[1] if len(sys.argv)>1 else ''; args=sys.argv[2:]
    if c=='setup': fetch(); build_verses(); build_voc(); build_lex()
    elif c in('show','where','inv','pull','add') and args:
        D=sqlite3.connect(DB); W=sqlite3.connect(VOC)
        if c=='show': show(args[0],args[1] if len(args)>1 else '',int(args[2]) if len(args)>2 else 0)
        elif c=='where': where(args[0])
        elif c=='inv': inventory(args[0])
        elif c=='pull': pull(args)
        else: [add(a) for a in args]
    else: print(__doc__)
