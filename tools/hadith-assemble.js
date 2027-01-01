/* يجمع سجلات الكتب الستة من المصدرين: كل حديث بنصه المشكول ورقمه، ومعه موضع العلامة من نسخة JK. يستعمله hadith-build.js. */
'use strict';
const R = require('./hadith-read.js'), fs = require('fs');
const sh = (f, G = 4) => { const s = new Set(); for (let i = 0; i + G <= f.length; i++) s.add(f.slice(i, i + G).join(' ')); return s; };

// موضع بداية السجل r داخل نص أطول
const startIn = (r, f) => { const A = R.align(r, f).map; for (let i = 0; i + 3 < A.length && i < 40; i++) if (A[i] >= 0 && A[i + 1] === A[i] + 1 && A[i + 2] === A[i] + 2) return Math.max(0, A[i] - i); return -1; };
// نص JK بلا تشكيل: «بن عمر» في أول الاسم تُكتب «ابن عمر»
const bare = (w) => { const o = w.o.slice(); for (let i = 0; i < o.length; i++) if (o[i] === 'بن' && (i === 0 || /^(و?عن|و?أن|و?إن|سمعت|سمع|حدثنا|حدثني|أخبرنا|أخبرني|أنبأنا|وحدثنا|ثنا|قال|فقال|أخبره|حدثه|يا|إلى|من|هو|وهو|يعني|و)$/.test(o[i - 1]))) o[i] = 'ابن'; else if (/^(و|ف|ل|ب|ك)بن$/.test(o[i])) o[i] = o[i][0] === 'ل' ? 'لابن' : o[i][0] + 'ابن'; return { o, f: w.f.slice() }; };

module.exports = function assemble(S) {
    const all = [], log = {};
    for (const b of R.BOOKS) {
        const st = log[b.k] = { split: [], added: [], novoc: [], dropped: [], same: 0 };
        const jk = R.readJK(`${S}/jk-${b.src}.txt`), a = R.readAPI(`${S}/ara-${b.src}.json`, jk);
        st.api = a.rows.length; st.empty = a.rows.filter(h => h.w.f.length < 3).length; st.emptyIntro = b.k === 'm' ? a.rows.filter(h => h.w.f.length < 3 && h.hn <= 92).length : 0; st.jk = jk.length; st.jkstar = jk.filter(r => r.star >= 0).length;
        let rows = a.rows.filter(h => h.w.f.length > 2);
        // نص واحد كُرر في سجلين متتاليين: يبقى الأول، ثم يُقسم بحسب JK
        rows = rows.filter((h, i) => { const p = rows[i - 1]; if (p && p.w.f.join(' ') === h.w.f.join(' ')) { st.same++; if (p.an === undefined) p.an = h.an; p.ang = h.an; return false; } return true; });
        R.pair(rows, jk);
        const ab = JSON.parse(fs.readFileSync(`${S}/ab-${b.src}.json`)), abr = ab.hadiths.map((h, i) => ({ i, ch: h.chapterId, en: (h.english.narrator || '').trim(), w: R.words(R.tidy(h.arabic)) }));
        const chap = new Map(ab.chapters.map(c => [c.id, c.arabic])), m = new Map(); abr.forEach((r, i) => m.set(r.w.f.join(' '), i));
        rows.forEach(h => { const i = m.get(h.w.f.join(' ')); if (i !== undefined) { h.en = abr[i].en; h.ch = chap.get(abr[i].ch); abr[i].used = 1; } });
        const usedJ = new Set(rows.map(h => h.jk)), L = jk.map((r, i) => ({ i, w: r.w })).filter(x => !usedJ.has(x.i)), A = abr.filter(r => !r.used && r.w.f.length > 2);
        if (L.length && A.length) R.pair(A, L);
        const fill = new Map(); A.forEach(x => { if (x.jk >= 0 && x.sim > .8) { const c = fill.get(L[x.jk].i); if (!c || c.sim < x.sim) fill.set(L[x.jk].i, x); } });
        const byJ = new Map(); rows.forEach(h => { if (h.jk >= 0 && (!byJ.has(h.jk) || byJ.get(h.jk).sim < h.sim)) byJ.set(h.jk, h); });
        const empt = new Map(a.rows.filter(h => h.w.f.length < 3 && h.an !== undefined).map(h => [Math.floor(h.an), h]));
        for (const { i } of L) {
            const r = jk[i]; let prev = null; for (let d = 1; d < 9 && !prev; d++) prev = byJ.get(i - d);
            const at = prev ? rows.indexOf(prev) : -1, near = [prev, byJ.get(i + 1), ...(at >= 0 ? rows.slice(Math.max(0, at - 1), at + 4) : [])].filter(Boolean), own = sh(r.w.f);
            let best = null; for (const q of new Set(near)) { const t = sh(q.w.f); let n = 0; own.forEach(g => t.has(g) && n++); const c = n / Math.max(1, own.size); if (!best || c > best.c) best = { c, q }; }
            if (best && best.c > .75) {
                // داخل نص مشكول أطول منه: يُقسم النص عند بدايته
                const q = best.q, p = startIn(r.w.f, q.w.f);
                if (p > 8 && q.jk !== i && p < q.w.f.length - 4) {
                    const cut = { ...q, w: { o: q.w.o.slice(p), f: q.w.f.slice(p) }, jk: i, i: q.i + .0005 * (1 + i - q.jk), an: b.k === 'b' ? q.an : undefined, part: 1 };
                    q.w = { o: q.w.o.slice(0, p), f: q.w.f.slice(0, p) }; const z = R.align(jk[q.jk].w.f, q.w.f); q.map = z.map; q.sim = 2 * z.n / (jk[q.jk].w.f.length + q.w.f.length);
                    const y = R.align(r.w.f, cut.w.f); cut.map = y.map; cut.sim = 2 * y.n / (r.w.f.length + cut.w.f.length); rows.splice(rows.indexOf(q) + 1, 0, cut); byJ.set(i, cut); st.split.push(r.no);
                } else st.dropped.push(r.no);
                continue;
            }
            // مفرق في السجلات المجاورة
            const un = new Set(); near.forEach(q => sh(q.w.f).forEach(g => un.add(g))); let n = 0; own.forEach(g => un.has(g) && n++);
            if (n / Math.max(1, own.size) > .75 || /^باب /.test(r.w.o.slice(0, 2).join(' ')) || r.w.f.length < 6) { st.dropped.push(r.no); continue; }
            const f = fill.get(i), e = b.k === 'm' ? null : empt.get(r.no), an = b.k === 'b' ? (prev ? Math.floor(prev.an) : 0) : r.no;
            const h = { i: e ? e.i : prev ? prev.i + .001 * (i - prev.jk) : -1 + i / 1e4, an, jk: i, sim: f ? f.sim : 1, grade: e ? e.grade : '', zub: e ? e.zub : '', bk: e ? e.bk : prev ? prev.bk : 0, w: f ? { o: f.w.o.slice(), f: f.w.f.slice() } : bare(r.w), map: f ? f.map : r.w.f.map((_, k) => k), novoc: !f, after: b.k === 'b' ? 1 : 0, en: f ? f.en : '', ch: f ? chap.get(f.ch) : prev ? prev.ch : '' };
            rows.push(h); byJ.set(i, h); st.added.push(an); if (!f) st.novoc.push(an);
        }
        rows.sort((x, y) => x.i - y.i);
        const has = new Set(jk.map(r => r.no)); let pn = 1;
        rows.forEach((h, q) => {
            const r = h.jk >= 0 && h.sim > .3 ? jk[h.jk] : null; if (r) { h.kitab = r.kitab; h.bab = r.bab; } else { const p = rows[q - 1] || {}; h.kitab = p.kitab || ''; h.bab = p.bab || ''; }
            if (b.k === 'm') {
                const A1 = h.an === undefined ? NaN : Math.floor(h.an); let n = r && h.sim > .6 ? r.no : A1;
                if (r && n !== A1 && !isNaN(A1)) {
                    const nb = rows.slice(Math.max(0, q - 4), q + 5).filter(x => x !== h && x.an !== undefined).map(x => Math.floor(x.an)), near = (x) => nb.some(y => Math.abs(y - x) <= 1);
                    if (!near(n) && near(A1) || n > 3033 || (n === A1 - 1 && !has.has(A1))) n = A1;
                }
                if (isNaN(n) || n > 3033) n = pn; h.num = pn = n;
            } else if (Number.isFinite(h.an)) h.num = h.an; else { const p = Math.floor((rows[q - 1] || {}).num || 1); h.num = rows.some(x => Math.floor(x.an) === p + 1) ? p : p + 1; }   // بلا رقم: الرقم المفقود بعد سابقه، وإلا فرقم سابقه
            h.b = b.k; if (r) { h.jkw = r.w; h.jkstar = r.star; h.jkno = r.no; } else { h.map = null; }
        });
        // ما قُسم وبعده رقم مفقود فهو صاحب ذلك الرقم
        { const got = new Set(rows.map(h => Math.floor(h.num))); rows.forEach(h => { if (h.part && b.k !== 'm') { const n = Math.floor(h.num); let x = n + 1; while (got.has(x) && rows.some(o => o.part && o.num === x)) x++; if (!got.has(x)) { h.num = x; got.add(x); } } }); }
        // المعرّف: رقم الحديث، ثم رقم الرواية إن تكرر. وفي البخاري وغيره 4.2 أي الثاني تحت الرقم 4
        const seen = new Map(); rows.forEach(h => { const n = Math.floor(h.num), c = (seen.get(n) || 0) + 1; seen.set(n, c); h.n = n; h.v = c; h.id = b.k + n + (c > 1 ? '.' + c : ''); });
        // رقم لا سجل له: مدموج في الذي قبله
        const top = { b: 7563, m: 3033, d: 5274, t: 3956, n: 5758, j: 4341 }[b.k]; st.alias = {};
        for (let n = 1; n <= top; n++) if (!seen.has(n)) { let p = n; while (p > 0 && !seen.has(p)) p--; if (p) { st.alias[b.k + n] = b.k + p; } }
        st.total = rows.length; all.push(...rows);
    }
    return { all, log };
};
