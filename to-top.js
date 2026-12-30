/* =====================================================================
   سهم الصعود إلى أعلى الصفحة  ·  hejaili.com
   ---------------------------------------------------------------------
   كيف يعمل في قسم جديد؟

     • القسم الذي يستعمل auth-guard.js: لا يحتاج إلى شيء، فالحارس يستدعي هذا الملف.

     • القسم الذي لا يستعمله: أضف في صفحته سطرًا واحدًا قبل </body> :
           <script type="module" src="to-top.js"></script>

     • فإن كان يعمل دون إنترنت: أضف 'to-top.js' إلى FILES في ملف sw.js الخاص به وغيّر رقم VERSION.

   وإذا عُدّل هذا الملف فغيّر رقم VERSION في كل ملفات sw.js التي تذكره، ليصل التعديل إلى التطبيقات.

   ما الذي يفعله؟
     • يظهر بعد النزول شاشتين، والضغط عليه يصعد فورًا، ثم ينقلب إلى «عد إلى موضعك» نصف دقيقة.
     • يرتفع وحده فوق الشريط السفلي وفوق كل زر صغير يقع تحته، ويختفي عند فتح نافذة وعند الطباعة.
     • لا يعمل في صفحة فيها زر صعود خاص بها (id="backToTop").

   للصفحة التي تحفظ موضع القراءة:
     window.hejailiTop()        يصعد كما يصعد السهم
     حدث totop:rise             قبل الصعود، فتحفظ الصفحة الموضع ثم تتوقف عن حفظه
     حدث totop:back             عند العودة إلى الموضع
   ===================================================================== */

const SHOW = 2, KEEP = 1;               // يظهر بعد شاشتين، ويبقى حتى الشاشة الأولى
const EDGE = 16, GAP = 10, STAY = 30000, OFF_TOP = 100;
const CONTROL = 'button,[role=button],[role=tab],a,input,select,summary,label';
const WINDOW = 'dialog,[role=dialog],[aria-modal=true]';

const page = () => document.scrollingElement || document.documentElement;
const shown = (e) => e.isConnected && e.getClientRects().length > 0;
const css = (e) => getComputedStyle(e);
const covers = (r) => r.width >= innerWidth * .95 && r.height >= innerHeight * .95;
const pinned = (e) => /^(fixed|sticky)$/.test(css(e).position);

/* ------------------------------ ما الذي يتحرك؟ ------------------------------ */

// الصفحة نفسها، أو شاشة ثابتة تملأ الصفحة ولها تمريرها (كالمصحف في «ساعة مع الرحمن»)
let inner = null;
const screenOf = (e) => { for (let p = e; p && p !== document.body; p = p.parentElement) if (css(p).position === 'fixed') return covers(p.getBoundingClientRect()) ? p : null; return null; };
const isScreen = (e) => e.nodeType === 1 && e !== page() && e !== document.body && e.clientHeight > innerHeight * .5 && e.clientWidth > innerWidth * .9 && !e.closest(WINDOW) && !!screenOf(e);
const scroller = () => { if (inner && !shown(inner)) inner = null; return inner || page(); };
const tall = (s) => s === page() ? innerHeight : s.clientHeight;
const go = (s, y) => s.scrollTo({ top: y, behavior: 'instant' });

/* ------------------------------ الواجهة ------------------------------ */

const ARROW = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const FACE = { up: ['أعلى الصفحة', ARROW('M12 19V5M5.500 11.500 12 5l6.500 6.500')], down: ['عد إلى موضعك', ARROW('M12 5v14M5.500 12.500 12 19l6.500-6.500')] };
let host = null, btn = null, live = null, mode = '', lift = -1;
const build = () => {
    if (host) return;
    host = document.createElement('div'); host.id = 'to-top'; host.lang = 'ar'; host.dir = 'rtl';
    host.style.cssText = 'position:fixed;inset:auto 0 0 auto;width:0;height:0;z-index:39;margin:0;padding:0;border:0;background:none;visibility:visible;overflow:visible';
    const ui = host.attachShadow({ mode: 'open' });
    // المقاسات بوحدة em لتكبر في صفحة يعرضها الجوال مصغّرة
    ui.innerHTML = `<style>
        *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
        button{position:fixed;right:calc(${EDGE}px + env(safe-area-inset-right));bottom:${EDGE}px;display:flex;align-items:center;justify-content:center;gap:.5em;min-width:3em;height:3em;margin:0;padding:0;border:1px solid #d8cfbe;border-radius:1.5em;background:#fbf7ee;color:#6b5b48;box-shadow:0 .25em .9em -.3em rgba(60,45,25,.45);font:inherit;cursor:pointer;touch-action:manipulation;user-select:none;-webkit-user-select:none;opacity:0;visibility:hidden;transition:opacity .18s,visibility .18s,bottom .18s}
        button.on{opacity:1;visibility:visible}
        button:hover{background:#f3ead8;color:#3b2a1c}
        button:focus-visible{outline:3px solid #8a5a12;outline-offset:2px}
        button.down{padding:0 1.1em}
        svg{width:1.4em;height:1.4em;flex:none}
        b{font:700 1em/1 'Tajawal','Cairo',system-ui,sans-serif;white-space:nowrap}
        p{position:absolute;width:1px;height:1px;margin:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
        @media print{:host{display:none!important}}
        @media (prefers-reduced-motion:reduce){button{transition:none}}
    </style><button type="button"></button><p role="status"></p>`;
    btn = ui.querySelector('button'); live = ui.querySelector('p');
    // النقر والمفاتيح لا تصل إلى الصفحة، فلا تنتقل ولا تعدّ ولا تغلق شيئًا
    ['click', 'keydown', 'keyup'].forEach(t => host.addEventListener(t, e => e.stopPropagation()));
    btn.addEventListener('click', () => mode === 'down' ? comeBack() : rise());
    document.documentElement.append(host);
};

/* ------------------------------ أين يقف؟ ------------------------------ */

const note = () => document.getElementById('notebook-clip')?.shadowRoot;
const blocked = () => {
    if (document.fullscreenElement || document.querySelector('dialog[open]') || css(document.body).visibility === 'hidden') return true;
    if (note()?.querySelector('#card:not([hidden]) form')) return true;
    // نافذة تملأ الشاشة فوق ما يُقرأ
    for (const [x, y] of [[innerWidth / 2, innerHeight / 2], [innerWidth - EDGE - 20, innerHeight - EDGE - 20]]) {
        const e = document.elementsFromPoint(x, y).find(e => e !== host), w = e && screenOf(e);
        if (w && Number(css(w).zIndex) >= 0 && !(inner && w.contains(inner))) return true;
    }
    return false;
};
// أعلى ما يقع تحت السهم من شريط سفلي أو زر. والقوائم والبطاقات العريضة لا تُعد، فطرفها لا يمنع الضغط عليها
const under = (box, bars, pad) => {
    let top = Infinity; const done = new Set(), take = (r) => { if (r.top < top) top = r.top; };
    const look = (e) => {
        for (let p = e; p && p !== document.body && p !== document.documentElement && !done.has(p); p = p.parentElement) {
            done.add(p); const small = p.matches(CONTROL) && !(p instanceof SVGElement);
            if (!small && !pinned(p)) continue;
            const r = p.getBoundingClientRect(); if (!r.height) continue;
            if (pinned(p) && r.width > innerWidth * .5 && r.height < innerHeight * .35 && r.bottom > innerHeight - 90) take(r);
            else if (small && r.width <= 200 && r.height <= 80 && css(p).display !== 'inline' && (bars ? pinnedUp(p) : true)) take(r);
        }
    };
    const xs = steps(box.left - pad, Math.min(box.right + pad, innerWidth - 1)), ys = steps(box.top - pad, Math.min(box.bottom + pad, innerHeight - 1));
    for (const x of xs) for (const y of ys) for (const e of document.elementsFromPoint(x, y)) {
        if (e === host) continue;
        look(e); if (css(e).position === 'fixed' && covers(e.getBoundingClientRect()) && Number(css(e).zIndex) >= 0) break;
    }
    note()?.querySelectorAll('#chip:not([hidden]),#card:not([hidden])').forEach(e => {
        const r = e.getBoundingClientRect(); if (r.width && r.right > box.left - pad && r.left < box.right + pad && r.bottom > box.top - pad && r.top < box.bottom + pad) take(r);
    });
    return top;
};
const pinnedUp = (e) => { for (let p = e; p && p !== document.body; p = p.parentElement) if (pinned(p)) return true; return false; };
const steps = (a, b) => { const n = Math.max(1, Math.ceil((b - a) / 16)); return Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n); };
const place = () => {
    // الجوال يصغّر الصفحة التي لم تُهيأ له، فيكبر السهم بقدر التصغير
    const k = matchMedia('(pointer:coarse)').matches ? Math.max(1, Math.min(4, innerWidth / Math.min(screen.width, innerWidth))) : 1;
    host.style.font = `500 ${16 * k}px/1 sans-serif`;
    const w = btn.offsetWidth, h = btn.offsetHeight, r = btn.getBoundingClientRect();
    const climb = (bars, pad = 6, gap = GAP) => {
        let y = EDGE;
        for (let i = 0; i < 8; i++) {
            const bottom = innerHeight - y, top = under({ left: r.right - w, right: r.right, top: bottom - h, bottom }, bars, pad);
            if (top === Infinity) return y; y = Math.max(y + 1, innerHeight - top + gap);
            if (y + h > innerHeight * .62) return -1;
        }
        return -1;
    };
    // إن ضاق ما بين الأزرار وقف فيه بلا مسافة، وإن ازدحم المكان بها كفاه أن يعلو الثابت منها
    let y = climb(false); if (y < 0) y = climb(false, -4, 2); if (y < 0) y = climb(true); if (y < 0) y = EDGE;
    if (y !== lift) { lift = y; btn.style.bottom = y === EDGE ? `max(${EDGE}px, env(safe-area-inset-bottom))` : y + 'px'; }
};

/* ------------------------------ الحال ------------------------------ */

let back = null, clock = 0, beat = 0;
const forget = () => { back = null; clearTimeout(clock); };
const head = () => [...document.querySelectorAll('h1')].find(shown)?.textContent;
// هل انتقلت الصفحة إلى موضوع آخر؟ يُعرف برابطها وعنوانها، وببقاء ما كان يُقرأ فيها
const moved = () => {
    if (back.s !== scroller() || back.href !== location.href || back.title !== document.title || back.head !== head()) return true;
    if (!back.el || shown(back.el)) return false;
    const same = !back.el.isConnected && Math.abs(back.s.scrollHeight - back.h) < 40; back.el = null;   // أُعيد رسم الموضوع نفسه
    return !same;
};
const paint = () => {
    const s = scroller(), y = s.scrollTop;
    if (back && (y > OFF_TOP || moved())) forget();
    const next = back ? 'down' : y > tall(s) * (mode === 'up' ? KEEP : SHOW) ? 'up' : '';
    if (next && !host) build();
    if (next !== mode) {
        mode = next; clearInterval(beat);
        if (mode) {
            const [name, icon] = FACE[mode]; btn.innerHTML = icon + (mode === 'down' ? `<b>${name}</b>` : ''); btn.className = mode;
            btn.setAttribute('aria-label', name); btn.title = name;
            beat = setInterval(() => { if (!document.hidden) paint(); }, 400);
        }
    }
    if (!host) return;
    const on = !!mode && !blocked();
    if (on) place();
    btn.classList.toggle('on', on);
};
let late = 0;
const soon = () => { clearTimeout(late); late = setTimeout(paint, 90); };

// ما يقرؤه الآن: عند العودة يُردّ العنصر نفسه إلى مكانه، ولو تغيّر ارتفاع ما فوقه
const reading = (s) => {
    let el = null, least = Infinity;    // أصغر ما في وسط الشاشة، لا الوعاء الذي يبقى إذا تبدّل ما فيه
    for (const y of [.35, .5, .65]) for (const x of [.5, .3, .7]) {
        const e = document.elementsFromPoint(innerWidth * x, innerHeight * y).find(e => e !== host); if (!e || e === s || e === document.body || !s.contains(e) || pinnedUpTo(e, s)) continue;
        const r = e.getBoundingClientRect(), size = r.width * r.height; if (size && size < least) { least = size; el = e; }
    }
    return el ? { el, dy: el.getBoundingClientRect().top } : {};
};
const pinnedUpTo = (e, s) => { for (let p = e; p && p !== s; p = p.parentElement) if (pinned(p)) return true; return false; };
const rise = () => {
    const s = scroller(), y = s.scrollTop;
    dispatchEvent(new CustomEvent('totop:rise'));
    if (y > tall(s) * KEEP) {
        forget();
        back = { s, y, href: location.href, title: document.title, head: head(), h: s.scrollHeight, ...reading(s) };
        clock = setTimeout(() => { forget(); paint(); }, STAY);
    }
    go(s, 0); requestAnimationFrame(() => { if (back && s.scrollTop) go(s, 0); paint(); });
    paint(); if (live && back) live.textContent = 'أعلى الصفحة. وللرجوع: عد إلى موضعك';
};
const comeBack = () => {
    const b = back; if (!b) return; forget();
    dispatchEvent(new CustomEvent('totop:back'));
    const put = () => go(b.s, b.el && shown(b.el) ? b.s.scrollTop + b.el.getBoundingClientRect().top - b.dy : b.y);
    go(b.s, b.y); put(); requestAnimationFrame(() => { put(); paint(); });
    live.textContent = 'عدت إلى موضعك';
};

if (!document.getElementById('backToTop')) {
    window.hejailiTop = rise;
    let tick = false;
    addEventListener('scroll', (e) => {
        const t = e.target; if (t !== document && isScreen(t)) inner = t; else if (t !== document) return;
        soon(); if (tick) return; tick = true;
        requestAnimationFrame(() => {
            tick = false;
            // أثناء الحركة: يظهر ويختفي فقط، ويُختار مكانه بعد أن تقف الصفحة
            const s = scroller(), y = s.scrollTop, want = back ? 'down' : y > tall(s) * (mode === 'up' ? KEEP : SHOW) ? 'up' : '';
            if (want !== mode || (back && y > OFF_TOP)) paint();
        });
    }, { capture: true, passive: true });
    addEventListener('resize', soon);
    ['click', 'keyup', 'pointerup'].forEach(t => addEventListener(t, () => { if (mode) { soon(); setTimeout(paint, 320); } }, { capture: true, passive: true }));
    ['hashchange', 'popstate'].forEach(t => addEventListener(t, soon));
    document.addEventListener('selectionchange', () => { if (mode) soon(); });
    paint();
}
