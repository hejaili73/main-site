/* قراءة مصادر الحديث ومقابلتها. يستعمله hadith-build.js. لا يُشغَّل وحده.
   jk: نسخ OpenITI التي فيها « * » بين السند والمتن. api: النص المشكول وأرقامه وأحكامه. */
'use strict';
const fs = require('fs'), path = require('path');

const BOOKS = [
    { k: 'b', src: 'bukhari', ar: 'البخاري' }, { k: 'm', src: 'muslim', ar: 'مسلم' }, { k: 'd', src: 'abudawud', ar: 'أبو داود' },
    { k: 't', src: 'tirmidhi', ar: 'الترمذي' }, { k: 'n', src: 'nasai', ar: 'النسائي' }, { k: 'j', src: 'ibnmajah', ar: 'ابن ماجه' }
];

// توحيد الكلمة للمقابلة بين النسختين
const fold = (s) => s.replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '')
    .replace(/[ٱأإآ]/g, 'ا').replace(/ؤ/g, 'و').replace(/[ىئ]/g, 'ي').replace(/ة/g, 'ه').replace(/ء/g, '').replace(/[^ا-ي0-9]/g, '');
// كلمات النص: o كما هي، وf موحدة. والعلامات وحدها تُضم إلى ما قبلها
const words = (text) => {
    const o = [], f = [];
    for (const w of text.replace(/ﷺ/g, ' صلى الله عليه وسلم ').split(/\s+/)) { if (!w) continue; let x = fold(w); if (x === 'بن') x = 'ابن'; if (x) { o.push(w); f.push(x); } else if (o.length) o[o.length - 1] += ' ' + w; else o.push(w), f.push(''); }
    return { o, f };
};

const clean = (s) => s.replace(/ms\d+/g, ' ').replace(/PageV\d+P\d+/g, ' ').replace(/@QB@/g, ' ﴿ ').replace(/@QE@/g, ' ﴾ ').replace(/\\\s*\d*\s*\\?/g, ' ').replace(/\[\d+\]/g, ' ').replace(/\s+/g, ' ').trim();
// سجلات نسخة JK: الرقم، والكتاب، والباب، والنص وفيه *
const readJK = (file) => {
    const out = []; let kitab = '', bab = '', cur = null, head = null, no = null;
    const lines = fs.readFileSync(file, 'utf8').split('\n'); let on = false;
    const endHead = () => {
        if (!head) return; let t = clean(head.t).replace(/^#+\s*\|*\s*/, '').replace(/^\d+\s*\(/, '(').replace(/^\(\s*/, '').replace(/\s*\)\s*\d*$/, '').replace(/^\d+(\s*-\s*\d+)?\s*/, '').trim();
        t = t.replace(/\s\d+$/, '').trim();
        if (head.l === 1 || /^(كتاب|أبواب)\s/.test(t) && head.l < 3) { kitab = t; bab = ''; } else if (t) bab = t;
        head = null;
    };
    for (const line of lines) {
        if (!on) { if (line.includes('#META#Header#End#')) on = true; continue; }
        if (line.startsWith('~~')) { if (head) head.t += ' ' + line.slice(2); else if (cur) cur.t += ' ' + line.slice(2); continue; }
        const plain = line.replace(/ms\d+/g, '').replace(/^#\s+PageV\d+P\d+\s*$/, '');
        let m;
        if (/^###\s*\|\|\|\s*\d+\s*$/.test(plain)) { endHead(); no = +plain.match(/\d+/)[0]; cur = null; continue; }   // ترقيم الترمذي
        if (/^###/.test(plain) || /^#\s*\|\s*\d+/.test(plain) || /^#\s*\(/.test(plain)) {
            endHead(); const bars = (plain.match(/^###\s*(\|+)/) || [, '||'])[1].length; head = { l: /^###/.test(plain) ? bars : 2, t: plain }; cur = null; continue;
        }
        if (/^PageV/.test(line) || !plain.trim() || plain.trim() === '#') { if (cur) cur.t += ' ' + line.replace(/^#/, ''); continue; }
        if (/^#/.test(plain)) {
            endHead(); m = plain.match(/^#\s*(\d+)\s+(.*)$/);
            if (m) { cur = { no: +m[1], t: m[2], kitab, bab }; out.push(cur); }
            else if (no !== null) { cur = { no, t: plain.slice(1), kitab, bab }; out.push(cur); no = null; }
            else if (cur) cur.t += ' ' + plain.slice(1);
            continue;
        }
        if (cur) cur.t += ' ' + plain;
    }
    endHead();
    for (const r of out) { r.t = clean(r.t); const i = r.t.indexOf('*'), a = i < 0 ? '' : r.t.slice(0, i), b = i < 0 ? r.t : r.t.slice(i + 1).replace(/\*/g, ' '); const A = words(a), B = words(b); r.star = i < 0 ? -1 : A.f.length; r.w = { o: [...A.o, ...B.o], f: [...A.f, ...B.f] }; }
    return out;
};

// حروف تلفت في الملف المشكول (�): تُرد من كلمات النسخ المشكولة، والشاهد نص JK بما قبلها وما بعدها. وعلامات دخيلة تُزال
const mended = []; let vocab = null;
const mend = (d, file, jk) => {
    if (!vocab) { vocab = new Map(); for (const f of fs.readdirSync(path.dirname(file)).filter(x => /^ara-/.test(x))) for (const h of JSON.parse(fs.readFileSync(path.join(path.dirname(file), f), 'utf8')).hadiths) for (const w of h.text.match(/[\u0621-\u0652\u0670]+/g) || []) vocab.set(w, (vocab.get(w) || 0) + 1); }
    const J = ' ' + jk.map(r => r.w.f.join(' ')).join(' ') + ' ', seen = (x) => J.split(x).length - 1;
    for (const h of d.hadiths) {
        if (/\ufffd/.test(h.text)) h.text = h.text.replace(/([\u0621-\u0652\u0670]*)((?:\ufffd)+)([\u0621-\u0652\u0670\ufffd]*)/g, (all, a, x, b, at, T) => {
            const re = new RegExp('^' + (a + '\ufffd' + b).replace(/\ufffd+/g, '.') + '$'), prev = T.slice(0, at).split(/\s+/).map(fold).filter(Boolean).pop() || '', next = T.slice(at + all.length).split(/\s+/).map(fold).filter(Boolean)[0] || ''; if (!a && !b) return '';
            const L = [...vocab].filter(([w]) => w.length === a.length + b.length + 1 && re.test(w)).map(([w, n]) => [w, seen(` ${prev} ${fold(w)} ${next} `) * 1e6 + seen(` ${prev} ${fold(w)} `) * 1e3 + n]), ok = L.sort((x, y) => y[1] - x[1])[0]; if (!b && seen(` ${prev} ${fold(a)} `)) { const s = seen(` ${prev} ${fold(a)} ${next} `) * 1e6; if (!ok || s > ok[1]) { mended.push([path.basename(file), h.hadithnumber, all, a]); return a; } }
            mended.push([path.basename(file), h.hadithnumber, all, ok ? ok[0] : '']); return ok ? ok[0] : a + b;
        });
        h.text = h.text.replace(/[\ufffc\\$_]/g, ' ').replace(/(^|[^a-z])v(?=[\u0621-\u064a])/g, '$1').replace(/,/g, '،').replace(/\?/g, '؟').replace(/([.»"\u200f\u0621-\u0652])\s?\d(?=\s|$)/g, '$1');
    }
};
const readAPI = (file, jk) => {
    const d = JSON.parse(fs.readFileSync(file, 'utf8')); if (jk) mend(d, file, jk);
    return { meta: d.metadata, rows: d.hadiths.map((h, i) => ({ i, hn: h.hadithnumber, an: h.arabicnumber, text: h.text, grade: ((h.grades || []).find(g => g.name === 'Al-Albani') || {}).grade || '', zub: ((h.grades || []).find(g => g.name === 'Zubair Ali Zai') || {}).grade || '', bk: h.reference.book, w: words(tidy(h.text)) })) };
};

// رسم النص المشكول: الياء المنقوطة، وعلامتا التنصيص، والآيات، والصلاة على النبي
const H = '\u064b-\u0652\u0670';
function tidy(t) {
    t = t.replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '').replace(/<[^>]+>/g, ' ');
    t = t.replace(new RegExp(`ى(?=[\u064c-\u0652])`, 'g'), 'ي').replace(new RegExp(`(\u0650\u0651?|\u0651\u0650)ى(?![${H}ء-ي])`, 'g'), '$1ي').replace(/(^|[^ء-ي])رضى(?=[^ء-ي]|$)/g, '$1رضي').replace(/(^|[^ء-ي])صلي الله/g, '$1صلى الله');
    t = t.replace(/ـ/g, ' ').replace(/\{/g, ' ﴿').replace(/\}/g, '﴾ ');
    return t.replace(/\s+/g, ' ').trim();
}

// أطول تتابع مشترك بين نسختين: لكل كلمة في a موضعها في b أو -1
const align = (a, b) => {
    const n = a.length, m = b.length, W = m + 1, D = new Uint16Array((n + 1) * W);
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) D[i * W + j] = a[i] === b[j] ? D[(i + 1) * W + j + 1] + 1 : Math.max(D[(i + 1) * W + j], D[i * W + j + 1]);
    const map = new Int32Array(n).fill(-1); let i = 0, j = 0;
    while (i < n && j < m) if (a[i] === b[j] && D[i * W + j] === D[(i + 1) * W + j + 1] + 1) map[i++] = j++; else if (D[(i + 1) * W + j] >= D[i * W + j + 1]) i++; else j++;
    return { map, n: D[0] };
};

// لكل سجل مشكول أقربُ سجل في JK بالنص لا بالرقم
const pair = (api, jk) => {
    const G = 4, idx = new Map();
    jk.forEach((r, q) => { const s = new Set(); for (let i = 0; i + G <= r.w.f.length; i++) s.add(r.w.f.slice(i, i + G).join(' ')); for (const g of s) { const l = idx.get(g); if (l) l.push(q); else idx.set(g, [q]); } });
    const N = jk.length;
    api.forEach((h, pos) => {
        h.jk = -1; h.sim = 0; if (h.w.f.length < 3) return;
        const v = new Map(), s = new Set(); for (let i = 0; i + G <= h.w.f.length; i++) s.add(h.w.f.slice(i, i + G).join(' '));
        for (const g of s) { const l = idx.get(g); if (!l || l.length > 400) continue; const w = Math.log(1 + N / l.length); for (const q of l) v.set(q, (v.get(q) || 0) + w); }
        const exp = pos / api.length * N;
        const top = [...v].map(([q, x]) => [q, x / Math.sqrt(s.size * (jk[q].w.f.length + 1)) - Math.min(1, Math.abs(q - exp) / 400) * .15]).sort((x, y) => y[1] - x[1]).slice(0, 5);
        let best = null;
        for (const [q] of top) { const A = align(jk[q].w.f, h.w.f), sim = 2 * A.n / (jk[q].w.f.length + h.w.f.length), sc = sim - Math.min(1, Math.abs(q - exp) / 400) * .03; if (!best || sc > best.sc) best = { q, sim, sc, map: A.map }; }
        if (best) { h.cand = best; }
    });
    // سجل JK واحد قد يُطلب لأكثر من سجل مشكول (والمشكول قد يقسم الحديث اثنين)، فيبقى لكلٍّ أفضل ما وجد
    api.forEach(h => { const c = h.cand; if (c) { h.jk = c.q; h.sim = c.sim; h.map = c.map; } delete h.cand; });
};

// السلسلتان الصحيحة والضعيفة لهما صيغة أخرى، وقارئهما في ملفه
const series = require('./hadith-series.js').read;
module.exports = { mended, BOOKS, fold, words, readJK, readAPI, tidy, align, pair, clean, series };
