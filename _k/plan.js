(() => {
const $$ = (s, r = document) => [...r.querySelectorAll(s)], sec = document.querySelector('.pln'), gs = sec.querySelector('.qgs'), bar = sec.querySelector('.qbar');
const still = matchMedia('(prefers-reduced-motion:reduce)');
const pick = (p) => {
$$('.qseg button', sec).forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.p === p)));
$$('.qfx', sec).forEach((f) => { f.hidden = +f.dataset.p !== p; });
gs.classList.toggle('is-nine', p > 1); gs.classList.toggle('is-paid', p > 0); gs.classList.toggle('is-big', p === 4);
$$('.qgp', gs).forEach((g) => { const n = +g.dataset.p, swap = p === 4 && (n === 1 || n === 2); g.hidden = swap; g.classList.toggle('is-out', n > p || swap); g.classList.toggle('is-edge', n === p + 1); });
};
$$('.qseg button', sec).forEach((b) => b.addEventListener('click', () => {
pick(+b.dataset.p);
const d = bar.getBoundingClientRect().top - document.querySelector('.hd0').offsetHeight;
if (d > (innerWidth < 761 ? 3 : 110)) scrollBy({ top: d, behavior: still.matches ? 'auto' : 'smooth' });
}));
const t = new URLSearchParams(location.search).get('t'); pick(/^[0-4]$/.test(t || '') ? +t : 2);
const kind = (x) => (x.dataset.k === 'x_req' ? 'f' : x.dataset.k[0]), all = $$('[data-k]', gs), num = (x) => +x.dataset.k.slice(1);
$$('button[data-k]', gs).forEach((b) => b.addEventListener('click', () => {
if (kind(b) === 'b') { window.kBook(0); return; }
const l = all.filter((x) => kind(x) === kind(b)); if ('ab'.includes(kind(b))) l.sort((x, y) => num(x) - num(y));
window.kView(l.map((x) => [x.dataset.src, x.dataset.name, x.dataset.k === 'a1' ? window.kCo() : '', 'home', '']), l.indexOf(b), 'ab'.includes(kind(b)));
}));
})();
