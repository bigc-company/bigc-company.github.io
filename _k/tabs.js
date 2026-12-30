/* WO-895: the example cards slide by hand and the tab follows; a sliding bar brings the chosen tab into view. Phones only */
(() => {
const m = matchMedia('(max-width:760px)'), calm = matchMedia('(prefers-reduced-motion:reduce)'), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const to = (e, left, now) => e.scrollTo({ left, behavior: now || calm.matches ? 'instant' : 'smooth' });
$$('.tb-r').forEach((r) => {
const fin = () => r.classList.toggle('fin', r.scrollLeft + r.clientWidth >= r.scrollWidth - 8), see = (now) => { const b = r.querySelector('[aria-pressed=true]'); if (b) to(r, b.offsetLeft - (r.clientWidth - b.offsetWidth) / 2, now); fin(); };
r.addEventListener('scroll', fin, { passive: true }); new MutationObserver(() => see()).observe(r, { attributes: true, attributeFilter: ['aria-pressed'], subtree: true }); see(true);
});
const hv = document.querySelector('[data-hv]'), seg = document.querySelector('[data-k=work].tb'); if (!hv || !seg || document.body.classList.contains('t7s')) return;   // t7s shows the card inside a photographed phone
const hc = [...hv.children].filter((e) => e.classList.contains('hc')), bs = $$('button', seg); if (!hc.length || hc.length !== bs.length) return;
const pan = document.createElement('div'); pan.className = 'tbp'; hc[0].before(pan); pan.append(...hc);
const at = () => bs.findIndex((b) => b.getAttribute('aria-pressed') === 'true'), x = (i) => hc[i].offsetLeft - hc[0].offsetLeft;
let hand = false, t = 0;
const go = (now) => { const i = at(); if (m.matches && i >= 0) to(pan, x(i), now); };
pan.addEventListener('touchstart', () => { hand = true; }, { passive: true });
pan.addEventListener('scroll', () => { if (!hand || !m.matches) return; clearTimeout(t); t = setTimeout(() => { const i = hc.reduce((a, e, k) => (Math.abs(x(k) - pan.scrollLeft) < Math.abs(x(a) - pan.scrollLeft) ? k : a), 0); if (i !== at()) bs[i].click(); }, 90); }, { passive: true });
new MutationObserver(() => { const i = at(); if (i >= 0 && Math.abs(x(i) - pan.scrollLeft) > 4) { hand = false; go(); } }).observe(seg, { attributes: true, attributeFilter: ['aria-pressed'], subtree: true });
m.addEventListener('change', () => go(true)); go(true);
})();
