/* =====================================================================
   أداة آيات القرآن لقسم In Depth  ·  hejaili.com
   ---------------------------------------------------------------------
   نص المصحف كاملًا في saah.html، في العنصر quran-data. وهذه الأداة تقرأ منه:

       node tools/ayat.js find متقين متقون     الآيات التي فيها إحدى الكلمات، بسوابقها ولواحقها. ثم تُراجع القائمة
       node tools/ayat.js show 2:197 65:2       نص الآيات، وكلماتها مرقمة كما تُكتب في mark وcut
       node tools/ayat.js check                 تقابل كل آية بالرسم العثماني في ملفات المواضيع، وكل موضع في places، بنص المصحف

   البحث بحروف المصحف بلا تشكيل ولا ألفات: «الصلوة» و«كتب» لا «الصلاة» و«كتاب». فتُجرَّب الكلمة بأكثر من صورة.
   وfind يبحث بالحروف ولا يعرف الجذر ولا المعنى: «وقي» تأتي بـ«وقيل»، و«واق» بـ«واقع». فالقائمة تُراجع بالعين، ويُستبعد ما جاء بمعنى آخر.
   ===================================================================== */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');

const ROOT = path.join(__dirname, '..'), page = fs.readFileSync(path.join(ROOT, 'saah.html'), 'utf8');
const Q = JSON.parse(page.match(/<script type="application\/json" id="quran-data">([\s\S]*?)<\/script>/)[1]);
if (Q.length !== 114 || Q.reduce((n, s) => n + s.length, 0) !== 6236) throw new Error('نص المصحف في saah.html ناقص');

const MARKS = /[\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF\u0640\u200A\u2060]/g;
const bones = (s) => s.replace(MARKS, '').replace(/[ٱأإآا]/g, '').replace(/ی/g, 'ي').replace(/ى/g, 'ي').replace(/ک/g, 'ك').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ة/g, 'ه').replace(/ء/g, '');
const ayah = (ref) => { const [s, a] = ref.split(':').map(Number); return (Q[s - 1] || [])[a - 1]; };

const [cmd, ...args] = process.argv.slice(2);

if (cmd === 'find' && args.length) {
    const want = args.map(bones).filter(Boolean); let n = 0;
    Q.forEach((s, i) => s.forEach((t, j) => {
        const words = t.split(' '), hits = words.map((w, k) => want.some(x => bones(w).includes(x)) ? k : -1).filter(k => k >= 0);
        if (hits.length) { n += hits.length; console.log(`${i + 1}:${j + 1}\t[${hits.join(', ')}]\t${hits.map(k => words[k]).join(' ')}`); }
    }));
    console.log(`${n} كلمة`);
} else if (cmd === 'show' && args.length) {
    args.forEach(ref => { const t = ayah(ref); console.log(t ? `${ref}  ${t}\n  ${t.split(' ').map((w, i) => i + ' ' + w).join('  ')}` : `${ref}: لا توجد`); });
} else if (cmd === 'check') {
    const wrong = [], whole = Q.map(s => s.join(' ')), clean = (s) => s.replace(/[ۖۗۘۚۛۜ۞۩]/g, '').replace(/\s*۝\s*/g, ' ').replace(/ +/g, ' ').trim(), text = whole.map(clean);
    let quotes = 0, places = 0;
    const box = vm.createContext({}); box.window = box;
    const run = (f) => vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), box, { filename: f });
    run('in-depth-topics.js');
    for (const t of box.IN_DEPTH.topics) {
        const src = fs.readFileSync(path.join(ROOT, t.file), 'utf8');
        // ما بعد الآية من اسم السورة ورقمها يُراجع أيضًا، إذا كُتب هكذا: ﴿...﴾ (البقرة: 197)
        for (const [, q] of src.matchAll(/﴿([^﴾]*[\u0671\u06E1\u08F0-\u08F3][^﴾]*)﴾/g)) {
            quotes++;
            q.split('…').map(clean).filter(Boolean).forEach(part => { if (!text.some(s => (' ' + s + ' ').includes(' ' + part + ' '))) wrong.push(`${t.file}: ليس في المصحف بهذا النص: ${part}`); });
        }
        run(t.file); const P = box.IN_DEPTH.loaded[t.id].places; if (!P) continue;
        const seen = new Set();
        P.items.forEach(x => {
            places++; const at = `${t.file} ${x.at}`, n = x.t.split(' ').length;
            if (seen.has(x.at)) wrong.push(`${at}: مكرر`); seen.add(x.at);
            if (ayah(x.at) !== x.t) wrong.push(`${at}: يخالف نص المصحف`);
            if (!x.mark.length || x.mark.some(i => i < 0 || i >= n)) wrong.push(`${at}: mark خارج الآية`);
            if (x.cut && (x.cut[0] > x.cut[1] || x.cut[1] >= n || !x.mark.some(i => i >= x.cut[0] && i <= x.cut[1]))) wrong.push(`${at}: cut لا يشمل الكلمة`);
            Object.keys(P.by).forEach(k => [].concat(x[k] || []).forEach(v => { if (!P.by[k].of[v]) wrong.push(`${at}: لا صنف باسم ${v}`); }));
            if (!x.mean || !x.plain) wrong.push(`${at}: بلا معنى أو بلا نص للبحث`);
        });
    }
    if (wrong.length) { console.error(wrong.join('\n')); process.exit(1); }
    console.log(`مطابق للمصحف: ${places} موضعًا في المعاجم، و${quotes} آية أو جزءًا منها داخل النصوص`);
} else console.log(fs.readFileSync(__filename, 'utf8').split('*/')[0]);
