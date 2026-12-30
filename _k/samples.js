(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const sec = $('.s9'), table = $('.c9 table'), co = $('#co'), row = $('.s9m'), at = $('.ct9'), nm = $('.nm9'), wh = $('.s9w'), pv = $('.s9n .pv'), nx = $('.s9n .nx');
const q = new URLSearchParams(location.search), still = matchMedia('(prefers-reduced-motion:reduce)'), KEY = 'bigc-co', DEF = '○○인테리어';
const SITE = { home: '34평 아파트', food: '곰탕집', shop: '미용실', mill: '섬유 공장' }, WHERE = { 4: wh.textContent, 1: $('[data-s=home][data-w]').dataset.w, 5: '안방 한 곳 견본' };
const T0 = ['표지', '현장과 요청', '핵심 제안', '평면도', '입면과 단면', 'A안과 B안', '자재', '낮과 저녁', '예산과 다음 순서'], TH = {};
$$('.s9p[data-t="2"] .s9g').forEach((g) => { TH[g.dataset.n] = g.dataset.name; });
let t = sec.dataset.t, s = 'home', p = 0, aim = 0, raf = 0;

const old = window.kName;   // the 50-pyeong cover has its own place for a name: one line, set right
window.kName = (el, name, W) => { if (el.dataset.c !== 'big') return old(el, name, W); const z = Math.min(2.6, 21.6 / window.kFit.em(name)); el.textContent = name; el.style.fontSize = W ? (z * W / 100).toFixed(2) + 'px' : z.toFixed(3) + 'cqw'; };
const own = () => co.value.trim() || DEF;
const names = () => $$('.s9g .co').forEach((b) => { if (b.parentNode.offsetParent) window.kName(b, own()); });

const pan = () => $(`.s9p[data-t="${t}"]`), pages = (e = pan()) => $$('.s9g', e), stops = (e = pan()) => [...e.children];   // stops = the pages and the closing note
const view = (g) => { const l = pages(); window.kView(l.map((x) => { const c = $('.co', x); return [x.dataset.src, x.dataset.name, c ? own() : '', c ? c.dataset.c : '']; }), l.indexOf(g)); };
const pad = (e) => parseFloat(getComputedStyle(e).paddingLeft);
const go = (i, now) => { const e = pan(), l = stops(); p = Math.max(0, Math.min(l.length - 1, i)); aim = now ? 0 : performance.now() + 900; e.scrollTo({ left: l[p].offsetLeft - pad(e), behavior: now || still.matches ? 'instant' : 'smooth' }); mark(); };
const mark = () => {
const l = pages(), g = l[p], n = stops().length; nm.textContent = g ? g.dataset.name : $('b', stops()[p]).textContent; wh.textContent = (g && g.dataset.w) || (t === '2' || t === '3' ? $(`.s9k [data-s=${s}]`).dataset.w : WHERE[t]); const k = (g || l[l.length - 1]).dataset.k, same = l.filter((x) => x.dataset.k === k); at.textContent = `${{ x: '같이 받는 파일 ', b: '제안서 ', a: t === '1' ? '견본 ' : '제안서 ', r: '견본 ' }[k]}${g ? same.indexOf(g) + 1 : same.length} / ${t === '4' && k === 'b' ? 19 : same.length}`; pv.disabled = !p; nx.disabled = p === n - 1;
$$('button', row).forEach((b, i) => { b.classList.toggle('on', i === p); if (i === p && row.offsetParent) row.scrollTo({ left: b.offsetLeft - row.clientWidth / 2 + b.offsetWidth / 2, behavior: 'instant' }); });
};
const small = (g) => $('img', g).getAttribute('src').replace(/_(900|s)\.webp/, '_240.webp');
const thumbs = () => { if (!row.offsetParent) { row.textContent = ''; return; } row.replaceChildren(...pages().map((g, i) => { const b = document.createElement('button'), m = new Image(); b.type = 'button'; b.tabIndex = -1; m.alt = ''; m.width = 240; m.height = Math.round(240 * $('img', g).height / $('img', g).width) || 180; m.loading = 'lazy'; m.src = small(g); b.append(m); b.addEventListener('click', () => go(i)); return b; })); };
const plan = (n) => {
t = String(n); sec.dataset.t = t; table.dataset.t = t;
$$('.s9b button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.t === t)));
p = 0; pan().scrollTo({ left: 0, behavior: 'instant' }); thumbs(); names(); mark();
};
const site = (k) => {   // another trade: the same nine pages of that book, in the 390,000 and 690,000 plans
s = k; $$('.s9k [data-s]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.s === s)));
$$('.s9p[data-t="2"] .s9g, .s9p[data-t="3"] .s9g').forEach((g) => { const n = g.dataset.n; if (!n) return; const w = n === '1' ? 1440 : 1600, a = `/_k/img/s_${s}${n}_900.webp`, b = `/_k/img/s_${s}${n}_${w}.webp`, m = $('img', g), c = $('.co', g); m.src = a; m.srcset = `${a} 900w, ${b} ${w}w`; g.dataset.src = b; g.dataset.name = m.alt = s === 'home' ? TH[n] : T0[n - 1]; g.setAttribute('aria-label', g.dataset.name + ' 크게 보기'); if (c) c.dataset.c = s; });
};
const url = () => { const u = new URL(location.href); u.searchParams.set('t', t); u.hash = ''; history.replaceState(null, '', u); };

$$('.s9b button').forEach((b) => b.addEventListener('click', () => { plan(b.dataset.t); url(); }));
$$('[data-go]').forEach((b) => b.addEventListener('click', () => { plan(b.dataset.go); url(); scrollTo({ top: 0, behavior: still.matches ? 'auto' : 'smooth' }); }));
$$('.s9k [data-s]').forEach((b) => b.addEventListener('click', () => { site(b.dataset.s); plan(t); if (t === '3') go(4); }));
pv.addEventListener('click', () => go(p - 1)); nx.addEventListener('click', () => go(p + 1));
$$('.s9p').forEach((e) => {
const near = () => { const l = stops(e), x = e.scrollLeft + pad(e), end = e.scrollLeft + e.clientWidth >= e.scrollWidth - 2; return end && innerWidth > 1000 ? l.length - 1 : l.reduce((a, g, i) => (Math.abs(g.offsetLeft - x) < Math.abs(l[a].offsetLeft - x) ? i : a), 0); };
e.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (performance.now() < aim) return; const i = near(); if (i !== p) { p = i; mark(); } }); }, { passive: true });
['pointerdown', 'wheel', 'touchstart'].forEach((k) => e.addEventListener(k, () => { aim = 0; }, { passive: true }));
e.addEventListener('keydown', (k) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[k.key]; if (d) { k.preventDefault(); go(p + d); (pages()[p] || $('button', stops()[p]) || pv).focus({ preventScroll: true }); } });
$$('.s9g', e).forEach((g) => g.addEventListener('click', () => { const r = g.getBoundingClientRect(), f = e.getBoundingClientRect(); if (r.right > f.right + 60) go(pages(e).indexOf(g)); else view(g); }));   // a page that only peeks in comes forward first
});

try { co.value = (sessionStorage.getItem(KEY) || '').slice(0, 14).trim(); } catch (e) {}
if (co.value) window.kFace();
co.addEventListener('focus', window.kFace, { once: true });
co.addEventListener('input', () => { const v = co.value.trim(); try { if (v) sessionStorage.setItem(KEY, v); else sessionStorage.removeItem(KEY); } catch (e) {} const i = pages().findIndex((g) => g.dataset.n === '1'); if (i >= 0 && p !== i) go(i, true); names(); });
co.addEventListener('focus', () => { if (innerWidth <= 1000) { const i = pages().findIndex((g) => g.dataset.n === '1'); if (i >= 0) go(i, true); } });
co.addEventListener('keydown', (e) => { if (e.key === 'Enter') co.blur(); });
co.addEventListener('change', () => setTimeout(() => { if (innerWidth <= 1000 && sec.getBoundingClientRect().bottom > 200) scrollTo({ top: 0, behavior: still.matches ? 'auto' : 'smooth' }); }, 200));   // a phone shows the cover with the name on it

const BIG = $$('#book50 li:has(button)').map((x, i) => ({ n: i + 1, in: x.classList.contains('in'), name: $('button', x).lastChild.textContent, d: $('p', x).textContent }));   // the whole 29-page book
const bigs = (l) => l.map((b) => [`/_k/img/s_big${b.n}_${b.n === 1 ? 1440 : 1600}.webp`, `50평 아파트 제안서 ${b.n}쪽 ${b.name}`, b.n === 1 ? own() : '', 'big', '', b]);
window.kBook = (i) => window.kView(bigs(BIG), i, true);
$$('[data-book]').forEach((b) => b.addEventListener('click', () => window.kBook(+b.dataset.book)));
$('[data-out]').addEventListener('click', () => window.kView(bigs(BIG.filter((b) => !b.in)), 0));

const read = () => { const l = pages($('.s9p[data-t="2"]')).sort((a, b) => a.dataset.n - b.dataset.n); window.kView(l.map((g) => [g.dataset.src, `${SITE[s]} 제안서 ${g.dataset.n}쪽 ${g.dataset.name}`, g.dataset.n === '1' ? own() : '', s]), 0, true); };
const from = (h, first) => {   // old addresses: #home #food #shop #mill #big, ?p=, ?read=1
const k = h.slice(1); if (SITE[k]) { site(k); plan(first && /^[23]$/.test(q.get('t') || '') ? q.get('t') : 2); } else if (k === 'big') plan(4); else if (first) plan(t); else return;
if (first && q.get('p')) { const i = pages().findIndex((g) => g.dataset.n === q.get('p')); if (i >= 0) go(i, true); }
if (first && q.get('read')) { if (k === 'big') window.kBook(0); else read(); }
if (!first) scrollTo(0, 0);
};
from(location.hash, true);
addEventListener('hashchange', () => from(location.hash));
let w0 = innerWidth; addEventListener('resize', () => { if (innerWidth === w0) return; w0 = innerWidth; thumbs(); names(); go(p, true); });
if (document.fonts) document.fonts.addEventListener('loadingdone', names);
})();
