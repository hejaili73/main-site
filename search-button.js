/* =====================================================================
   أيقونة البحث الشامل  ·  hejaili.com
   ---------------------------------------------------------------------
   يستدعيها auth-guard.js، فتظهر تلقائيًا في كل صفحة محمية وفي كل قسم جديد.
   والصفحة التي لا تستعمل الحارس يُضاف لها قبل </body> :
       <script type="module" src="search-button.js"></script>

   موضعها داخل الشريط العلوي نفسه، في فراغ منه، فلا تغطي زرًا ولا نصًا. وإن خلت الصفحة من شريط ظهرت في زاوية خالية.
   ومفتاح / يفتح البحث على الحاسوب، ما لم يكن القارئ يكتب.
   ===================================================================== */

const PAGE = 'search.html', here = location.pathname.split('/').pop() || 'index.html';
const ICON = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/></svg>';

// الصفحة الرئيسية فيها مربع البحث نفسه
const place = () => {
    if (here === PAGE || here === 'index.html' || document.getElementById('site-search')) return;
    const a = document.createElement('a');
    a.id = 'site-search'; a.href = PAGE; a.title = 'بحث في الموقع كله'; a.setAttribute('aria-label', a.title); a.innerHTML = ICON;
    // الهامش السالب يبقي ارتفاع الشريط كما هو، مع مساحة لمس كافية
    a.style.cssText = 'flex:none;display:inline-grid;place-items:center;width:44px;height:44px;margin:-12px -10px -12px 0;border-radius:12px;color:inherit;text-decoration:none;-webkit-tap-highlight-color:transparent';
    const path = document.getElementById('breadcrumb'), bar = path ? path.parentElement : document.querySelector('nav > div, header > div');
    const style = bar && getComputedStyle(bar), inBar = bar && bar.getClientRects().length && style.display === 'flex';
    // شريط فيه مسار: آخر الشريط، ويبقى ما فيه في مكانه
    if (inBar && (path || style.position === 'static')) {
        if (path) a.style.color = getComputedStyle(path).color;
        if (style.justifyContent === 'space-between' && bar.firstElementChild) bar.firstElementChild.style.marginInlineEnd = 'auto'; else a.style.marginInlineStart = 'auto';
        bar.append(a); return;
    }
    // شريط بعنوان في وسطه وأزرار في جانبيه: أقرب فراغ إلى طرفه. ويُعاد حسابه إذا تبدلت أزراره
    if (inBar) {
        const title = bar.querySelector('h1'); if (title) a.style.color = getComputedStyle(title).color;
        a.style.position = 'absolute'; a.style.margin = '0'; a.style.top = 'calc(50% - 22px)'; bar.append(a);
        const slot = () => {
            const box = bar.getBoundingClientRect(), pad = parseFloat(getComputedStyle(bar).paddingLeft) || 0, end = box.width - pad;
            const taken = [...bar.querySelectorAll('a,button,h1,span')].filter(e => e !== a && !a.contains(e)).map(e => e.getBoundingClientRect()).filter(r => r.width && r.height).map(r => [r.left - box.left - 2, r.right - box.left + 2]).sort((x, y) => x[0] - y[0]);
            const gaps = []; let from = pad; [...taken, [end, end]].forEach(([l, r]) => { if (l - from >= 44) gaps.push(from < pad + 1 ? [from, from] : l > end - 3 ? [end - 44, box.width - end] : [l - from < 64 ? from + (l - from - 44) / 2 : from < box.width - l ? from + 8 : l - 52, Math.min(from, box.width - l)]); from = Math.max(from, r); });
            const best = gaps.sort((x, y) => x[1] - y[1])[0]; a.style.visibility = best ? '' : 'hidden'; if (best) a.style.left = best[0] + 'px';
        };
        slot(); addEventListener('resize', slot); ['click', 'hashchange'].forEach(n => addEventListener(n, () => setTimeout(slot, 60))); if (document.fonts) document.fonts.ready.then(slot);
        return;
    }
    a.style.cssText += ';position:fixed;margin:0;z-index:60;background:#fdfbf6;border:1px solid #d8cfbe;color:#6e4608;box-shadow:0 4px 14px -6px rgba(0,0,0,.4)';
    document.body.append(a);
    const free = () => [['bottom', 'left'], ['bottom', 'right'], ['top', 'right'], ['top', 'left']].find(([v, h]) => {
        a.style.inset = 'auto'; a.style[v] = a.style[h] = '14px'; a.style.visibility = 'hidden';
        const r = a.getBoundingClientRect(), hit = [[.1, .1], [.9, .1], [.5, .5], [.1, .9], [.9, .9]].some(([x, y]) => { const e = document.elementFromPoint(r.left + r.width * x, r.top + r.height * y); return e && e.closest('a,button,input,select,textarea,[role=button],[onclick]'); });
        a.style.visibility = ''; return !hit;
    });
    if (!free()) { a.style.inset = 'auto auto 14px 14px'; }
};

const typing = (e) => { const t = e.composedPath()[0]; return !!(t && t.closest && t.closest('input,textarea,select,[contenteditable]:not([contenteditable=false])')); };
addEventListener('keydown', (e) => {
    // المفتاح نفسه يعطي ظ في اللوحة العربية
    if (!(e.key === '/' || (e.code === 'Slash' && !e.shiftKey)) || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.repeat || typing(e) || document.querySelector('dialog[open]')) return;
    e.preventDefault();
    const box = document.getElementById('site-find');
    if (box) { box.focus(); box.select(); } else location.href = PAGE;
});

place();

// جاء القارئ من نتيجة بحث: يُعرض له موضع الكلمة نفسه
try {
    const g = JSON.parse(localStorage.getItem('search_goto'));
    if (g) {
        const page = g.u.split(/[?#]/)[0], fresh = Date.now() - g.at < 60000;
        if (!fresh) localStorage.removeItem('search_goto');
        else if (page === here || (page === 'travel-open.html' && here === 'travel.html')) { localStorage.removeItem('search_goto'); import('./search-jump.js').then(m => m.jump(g)).catch(() => { }); }
    }
} catch (e) { }
