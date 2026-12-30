/* =====================================================================
   أداة فهرس البحث لقسم In Depth  ·  hejaili.com
   ---------------------------------------------------------------------
   تقرأ in-depth-topics.js وملفات المواضيع، وتكتب in-depth-index.js:
   رقم كل موضوع، وعناوين أقسامه. وتُشغّل قبل الرفع بعد كل إضافة أو تعديل في العناوين:

       node tools/in-depth-index.js            تكتب الفهرس
       node tools/in-depth-index.js --check    تتحقق وحده، ولا تكتب

   وتتوقف بلا كتابة إذا وجدت خطأ في الأرقام أو في الملفات، وتذكره.
   ===================================================================== */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');

const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'in-depth-index.js');
const box = vm.createContext({});
box.window = box;
const run = (file) => vm.runInContext(fs.readFileSync(path.join(ROOT, file), 'utf8'), box, { filename: file });

run('in-depth-topics.js');
const { topics, gone, loaded } = box.IN_DEPTH;
const wrong = [], ids = new Set(), numbers = new Map();

for (const t of topics) {
    if (ids.has(t.id)) wrong.push(`المعرّف ${t.id} مكرر`);
    ids.add(t.id);
    if (!Number.isInteger(t.no) || t.no < 1) wrong.push(`${t.id}: بلا رقم صحيح في no`);
    else if (numbers.has(t.no)) wrong.push(`الرقم ${t.no} مكرر: ${numbers.get(t.no)} و${t.id}`);
    else if (gone.includes(t.no)) wrong.push(`${t.id}: الرقم ${t.no} لموضوع محذوف، ولا يُعاد استعماله`);
    else numbers.set(t.no, t.id);
    try {
        run(t.file);
        if (!loaded[t.id]) wrong.push(`${t.file}: لا يضيف موضوعًا بالمعرّف ${t.id}`);
    } catch (e) { wrong.push(`${t.file}: ${e.message}`); }
}

// الفهرس السابق يحفظ الأرقام التي أُعطيت، فيُعرف به ما تغيّر
const old = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
if (old) {
    vm.runInContext(old, box, { filename: 'in-depth-index.js' });
    for (const [id, was] of Object.entries(box.IN_DEPTH_INDEX)) {
        const t = topics.find(x => x.id === id);
        if (t && t.no !== was.no) wrong.push(`${id}: رقمه ${was.no} وتغيّر إلى ${t.no}، والرقم لا يتغير`);
        if (!t && !gone.includes(was.no)) wrong.push(`${id}: حُذف سطره، فاكتب رقمه ${was.no} في GONE`);
    }
}

if (wrong.length) {
    console.error('لم يُكتب الفهرس:\n  ' + wrong.join('\n  '));
    process.exit(1);
}

const rows = [...topics].sort((a, b) => a.no - b.no).map(t => `    ${JSON.stringify(t.id)}: ${JSON.stringify({ no: t.no, heads: (loaded[t.id].sections || []).map(s => [s.id, s.ar]) })}`);
const text = `/* فهرس البحث الفوري في In Depth: رقم كل موضوع وعناوين أقسامه.
   لا يُعدّل باليد. يُنشأ من ملفات المواضيع بالأمر:  node tools/in-depth-index.js */
window.IN_DEPTH_INDEX = {
${rows.join(',\n')}
};
`;
const next = Math.max(0, ...numbers.keys(), ...gone) + 1, fresh = text === old;
if (process.argv.includes('--check')) {
    console.log(fresh ? `الفهرس محدّث: ${topics.length} موضوعًا. الرقم التالي: ${next}` : 'الفهرس قديم. حدّثه بالأمر: node tools/in-depth-index.js');
    process.exit(fresh ? 0 : 1);
}
if (!fresh) fs.writeFileSync(OUT, text);
console.log(`${fresh ? 'لا تغيير في الفهرس' : 'كُتب الفهرس'}: ${topics.length} موضوعًا، ${Math.round(Buffer.byteLength(text) / 1024)} كيلوبايت. الرقم التالي: ${next}`);
