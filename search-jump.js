/* =====================================================================
   الوصول إلى موضع نتيجة البحث داخل صفحتها، وإبراز الكلمة  ·  hejaili.com
   ---------------------------------------------------------------------
   تستدعيه search-button.js حين يُفتح رابط من search.html ، ولا يُحمّل في غير ذلك.
   { u: الرابط, t: نص الموضع, w: [ كلمات البحث ] }
   ===================================================================== */

const fold = (s) => s.normalize('NFKD').replace(/[\u0300-\u036f\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u08d3-\u08ff\u0640ء]/g, '').toLowerCase()
    .replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632).replace(/[ٱأإآ]/g, 'ا').replace(/ؤ/g, 'و').replace(/[ىیئ]/g, 'ي').replace(/ة/g, 'ه').replace(/ک/g, 'ك').replace(/[^\p{L}\p{N}]+/gu, '');
const NOT = 'script,style,noscript,template,svg,input,textarea,select,[aria-hidden=true],[inert],nav,footer,#notebook-clip';
const seen = (e) => e.checkVisibility ? e.checkVisibility({ visibilityProperty: true }) : e.getClientRects().length > 0;

// نص الصفحة موحدًا بلا مسافات، ومع كل حرف موضعه
const read = () => {
    let s = ''; const at = [], w = document.createTreeWalker(document.body, 5, { acceptNode: (n) => n.nodeType === 1 ? (n.matches(NOT) ? 2 : 3) : 1 });
    for (let n = w.nextNode(); n; n = w.nextNode()) for (let i = 0; i < n.data.length; i++) for (const c of fold(n.data[i])) { s += c; at.push([n, i]); }
    return { s, at };
};
const rangeOf = (at, a, b) => { const r = document.createRange(); r.setStart(at[a][0], at[a][1]); r.setEnd(at[b][0], at[b][1] + 1); return r; };
const locate = (needles) => {
    const { s, at } = read();
    for (const n of needles) {
        let first = null;
        for (let i = s.indexOf(n); i >= 0; i = s.indexOf(n, i + 1)) {
            const r = rangeOf(at, i, i + n.length - 1), e = r.startContainer.parentElement;
            if (seen(e)) return r;
            if (!first && e.closest('details:not([open])')) first = r;
        }
        if (first) return first;
    }
    return null;
};

const paint = (range, words) => {
    if (!window.Highlight || !CSS.highlights) return;
    const box = range.startContainer.parentElement.closest('p,li,td,tr,dd,article,blockquote,h1,h2,h3,h4,section,div') || document.body, marks = [];
    const at = [], w = document.createTreeWalker(box, 4); let s = '';
    for (let n = w.nextNode(); n; n = w.nextNode()) for (let i = 0; i < n.data.length; i++) for (const c of fold(n.data[i])) { s += c; at.push([n, i]); }
    words.forEach(q => { for (let i = s.indexOf(q); i >= 0; i = s.indexOf(q, i + 1)) marks.push(rangeOf(at, i, i + q.length - 1)); });
    const css = document.createElement('style'); css.textContent = '::highlight(site-search){background-color:#f7d774;color:#2c2017}'; document.head.append(css);
    CSS.highlights.set('site-search', new Highlight(...(marks.length ? marks : [range])));
    setTimeout(() => addEventListener('pointerdown', () => { CSS.highlights.delete('site-search'); css.remove(); }, { once: true, capture: true }), 1500);
};

const reveal = (range, words) => {
    for (let d = range.startContainer.parentElement.closest('details'); d; d = d.parentElement && d.parentElement.closest('details')) d.open = true;
    const el = range.startContainer.parentElement, go = () => {
        if (!el.isConnected) return;
        let r = range.getBoundingClientRect(); if (r.top > innerHeight * .15 && r.top < innerHeight * .7 && r.right > 0 && r.left < innerWidth) return;
        el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }); r = range.getBoundingClientRect();
        if (r.top < innerHeight * .15 || r.top > innerHeight * .7) scrollBy({ top: r.top - innerHeight * .4, behavior: 'instant' });
    };
    // بعض الصفحات تضبط موضعها بعد اكتمال الخطوط، فيُثبّت الموضع حتى يلمسها القارئ
    let held = true; const keep = () => { if (held) go(); }, free = () => { held = false; removeEventListener('scroll', keep); };
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(e => addEventListener(e, free, { passive: true, once: true, capture: true }));
    go(); [120, 350, 700, 1100, 1700, 2600].forEach(ms => setTimeout(keep, ms)); addEventListener('scroll', keep, { passive: true }); setTimeout(free, 3500);
    paint(range, words);
};

export const jump = async ({ t, w = [] }) => {
    const words = w.map(fold).filter(x => x.length > 1), text = fold(t || '');
    if (!text) return;
    // نص الموضع كاملًا، ثم ما حول الكلمة منه، ثم أوله
    const hit = Math.max(0, Math.min(...words.map(x => text.indexOf(x)).filter(i => i >= 0), text.length)), mid = hit === text.length ? 0 : hit;
    const needles = [...new Set([text.slice(0, 160), text.slice(Math.max(0, mid - 25), mid + 35), text.slice(mid, mid + 25), text.slice(0, 40)])].filter(n => n.length > 2);
    for (let i = 0; i < 45; i++) {
        if (getComputedStyle(document.body).visibility !== 'hidden') { const r = locate(needles.slice(0, i > 6 ? 4 : 2)); if (r) return reveal(r, words); }
        await new Promise(ok => setTimeout(ok, 180));
    }
};
