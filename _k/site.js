(() => {
const root = document.documentElement, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const KAKAO = 'https://open.kakao.com/o/sb4IQUYi', LIVE = 'https://bigclab.com';
const q = new URLSearchParams(location.search);

const set = (t) => { root.dataset.theme = t; $$('.th').forEach((b) => b.setAttribute('aria-label', t === 'dark' ? '밝은 화면으로 바꾸기' : '어두운 화면으로 바꾸기')); };
const saved = () => { try { return localStorage.getItem('bigc-theme'); } catch (e) { return null; } };
set(root.dataset.theme || 'light');
$$('.th').forEach((b) => b.addEventListener('click', () => { const t = root.dataset.theme === 'dark' ? 'light' : 'dark'; set(t); try { localStorage.setItem('bigc-theme', t); } catch (e) {} }));
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', (e) => { if (!saved()) set(e.matches ? 'dark' : 'light'); });

let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {}
if (!(/^ko/i.test(navigator.language) && tz === 'Asia/Seoul')) $$('[data-en]').forEach((a) => { a.hidden = false; });

const hd = $('.hd0'), pan = $('#menu'), bg = $('.bg'), trig = $$('.hd0 nav a[data-g]'), dim = $('.dim');
let last = null;
const phone = () => getComputedStyle(bg).display !== 'none';
function open(t) {
last = t; hd.classList.add('open'); dim.classList.add('on');
trig.forEach((a) => a.setAttribute('aria-expanded', String(a === t)));
bg.setAttribute('aria-expanded', String(t === bg)); bg.setAttribute('aria-label', t === bg ? '메뉴 닫기' : '메뉴 열기');
$$('.pan .col').forEach((c) => c.classList.toggle('on', c.dataset.g === t.dataset.g));
if (phone()) document.body.classList.add('lock');
}
function close(back) {
if (!hd.classList.contains('open')) return;
hd.classList.remove('open'); dim.classList.remove('on'); document.body.classList.remove('lock');
trig.concat(bg).forEach((a) => a.setAttribute('aria-expanded', 'false')); bg.setAttribute('aria-label', '메뉴 열기');
if (back && last) last.focus();
}
const toggle = (t) => (t.getAttribute('aria-expanded') === 'true' ? close() : open(t));
trig.forEach((a, i) => {
a.setAttribute('role', 'button'); a.setAttribute('aria-expanded', 'false'); a.setAttribute('aria-controls', 'menu');
a.addEventListener('click', (e) => { e.preventDefault(); toggle(a); });
a.addEventListener('keydown', (e) => {
if (e.key === ' ') { e.preventDefault(); toggle(a); }
if (e.key === 'ArrowDown') { e.preventDefault(); open(a); $(`.pan [data-g="${a.dataset.g}"] a`).focus(); }
if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const n = trig[(i + (e.key === 'ArrowRight' ? 1 : trig.length - 1)) % trig.length]; n.focus(); if (hd.classList.contains('open')) open(n); }
});
});
pan.addEventListener('keydown', (e) => {
if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
const l = $$('a', pan).filter((x) => x.offsetParent), i = l.indexOf(document.activeElement); if (i < 0) return;
e.preventDefault(); l[(i + (e.key === 'ArrowDown' ? 1 : l.length - 1)) % l.length].focus();
});
bg.addEventListener('click', () => toggle(bg));
dim.addEventListener('click', () => close());
pan.addEventListener('click', (e) => { if (e.target.closest('a')) close(); });
hd.addEventListener('focusout', (e) => { if (e.relatedTarget && !hd.contains(e.relatedTarget)) close(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(true); });
let vw = innerWidth; addEventListener('resize', () => { if (innerWidth !== vw) { vw = innerWidth; close(); } });   // a phone's address bar changes the height only: the menu stays open

if ('IntersectionObserver' in window) {
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('.up').forEach((x) => io.observe(x));
} else $$('.up').forEach((x) => x.classList.add('in'));

const PH = matchMedia('(max-width:760px)'), RM = matchMedia('(prefers-reduced-motion:reduce)'), KEY = 'bigc-co', DEF = '○○인테리어', mc = document.createElement('canvas').getContext('2d');
const em = (s) => { mc.font = "500 100px 'bigC Serif KR','bigC Name KR','bigC Serif F1','bigC Serif F2','bigC Serif F3',sans-serif"; return Math.max(.5, mc.measureText(s).width / 100 - .02 * [...s].length); };
window.kMax = (W) => Math.max(2.8, 1800 / W);
window.kFit = (name, W, max = window.kMax(W), room = 28.2, max2 = max, low = W < 300 ? 900 : 1600) => {
const c = [...name], n = c.length, one = Math.min(max, room / em(name));
if (n < 5 || one * W >= low) return { t: name, s: one };
let cut = Math.ceil(n / 2), d = 99; c.forEach((x, i) => { if (x === ' ' && Math.abs(i - n / 2) < d) { d = Math.abs(i - n / 2); cut = i; } });
const a = c.slice(0, cut).join('').trim(), b = c.slice(cut).join('').trim();
return { t: a + '\n' + b, s: Math.min(max2, room / Math.max(em(a), em(b))), two: 1 };
};
window.kFit.em = em;
window.kName = (el, name, W) => { const w = W || el.parentNode.clientWidth, max = window.kMax(w), r = window.kFit(name, w, max, w >= 300 && w < 450 ? 32 : 28.2, el.dataset.c && el.dataset.c !== 'home' ? Math.min(max, 4) : max); el.textContent = r.t; el.classList.toggle('n2', !!r.two); el.style.fontSize = W ? (r.s * W / 100).toFixed(2) + 'px' : r.s.toFixed(3) + 'cqw'; };
window.kNames = (v) => $$('[data-nm]').forEach((x) => window.kName(x, v || DEF));
window.kFace = () => { if (!$('#knf')) { const l = document.createElement('link'); l.id = 'knf'; l.rel = 'stylesheet'; l.href = '/_k/fonts/nb.css'; document.head.append(l); } };
let typed = null;   // the name written on this page: it stands even where sessionStorage is closed
const coName = () => { if (typed !== null) return typed; try { return (sessionStorage.getItem(KEY) || '').slice(0, 14).trim(); } catch (e) { return ''; } };
if (!$('#nm') && $('[data-nm]')) { const go = () => window.kNames(coName()); if (coName()) window.kFace(); go(); addEventListener('resize', go); if (document.fonts) document.fonts.addEventListener('loadingdone', go); }

window.kStrip = (el, skip, tap) => {
const it = [...el.children], base = (x) => { const c = getComputedStyle(el); return c.scrollPaddingLeft === 'auto' ? (el.clientWidth - x.offsetWidth) / 2 : parseFloat(c.paddingLeft); }, mid = (x) => x.offsetLeft - el.scrollLeft - base(x);   // a row with scroll-padding-left lines its pages up at that edge (its padding has the same width, and only the padding is reported in px), any other in the middle
const to = (x, now) => el.scrollTo({ left: x.offsetLeft - base(x), behavior: now || RM.matches ? 'instant' : 'smooth' });
const near = () => it.filter((x) => !x.hidden).reduce((a, b) => (Math.abs(mid(b)) < Math.abs(mid(a)) ? b : a));
it.forEach((x) => x.addEventListener('click', () => { if (el.dataset.drag) return; if (x !== near()) to(x); else if (tap) tap(x); }));
let d = null;
el.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && !e.button && !(skip && skip(e)) && el.scrollWidth > el.clientWidth) d = { x: e.clientX, l: el.scrollLeft, m: 0 }; });
addEventListener('pointermove', (e) => {
if (!d) return; const dx = e.clientX - d.x; if (!d.m && Math.abs(dx) < 5) return;
if (!d.m) { d.m = 1; el.dataset.drag = 1; el.style.scrollSnapType = 'none'; el.style.cursor = 'grabbing'; }
el.scrollLeft = d.l - dx;
});
addEventListener('pointerup', () => { if (!d) return; const m = d.m; d = null; if (!m) return; to(near()); el.style.cursor = ''; setTimeout(() => { el.style.scrollSnapType = ''; delete el.dataset.drag; }, 500); });
return { it, to, near };
};

const ba = $('.ba');
if (ba) {
const r = $('input', ba), bf = $('.bf', ba), af = $('.af', ba);
r.addEventListener('input', () => { ba.classList.add('mv'); ba.style.setProperty('--x', r.value + '%'); });
const pic = (img, n) => ({ img, ph: `/_k/img/st_${n}_ph.webp`, pc: `/_k/img/st_${n}_1440.webp 1440w, /_k/img/st_${n}_2400.webp 2400w` });
const got = (p) => { const i = new Image(); if (PH.matches) i.src = p.ph; else { i.sizes = '100vw'; i.srcset = p.pc; } return i.decode().catch(() => 0); };
let sp = 'A', st = 'A-2', job = 0;
const load = () => { const j = ++job, l = [pic(bf, sp + '-0'), pic(af, st)]; Promise.all(l.map(got)).then(() => { if (j === job) l.forEach((p) => { p.img.previousElementSibling.srcset = p.ph; p.img.srcset = p.pc; }); }); };
const go = () => ba.classList.add('go'); Promise.all([bf, af].map((i) => i.decode().catch(() => 0))).then(go); setTimeout(go, 4000);
$$('[data-sp]').forEach((b) => b.addEventListener('click', () => {
sp = b.dataset.sp; st = sp === 'A' ? 'A-2' : sp + '-1'; load(); $('.sty').hidden = sp !== 'A';
$$('[data-sp]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); mark();
}));
const mark = () => $$('[data-st]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.st === st)));
$$('[data-st]').forEach((b) => b.addEventListener('click', () => { st = b.dataset.st; load(); mark(); }));
}

const tabs = $$('.walk [role=tab]');
const pick = (i, f) => { tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; $('#' + t.getAttribute('aria-controls')).hidden = k !== i; }); if (f) tabs[i].focus(); };
tabs.forEach((t, i) => {
t.addEventListener('click', () => pick(i));
t.addEventListener('keydown', (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); pick((i + d + tabs.length) % tabs.length, true); } });
});

const v = $('dialog.v');
if (v) {
let list = [], cur = 0, book = false; const box = $('.im', v), zm = $('.zm', v), im = $('.im img', v), co = $('.im .co', v), dl = $('.pdf', v), f1 = $('.from1', v), end = $('.ask1', v), ds = $('.ds1', v);
const fit = () => { if (v.open && list[cur] && list[cur][2]) window.kName(co, list[cur][2], im.clientWidth); };
const zoom = (on) => { box.classList.toggle('z', on); zm.setAttribute('aria-pressed', String(on)); zm.textContent = on ? '작게' : '더 크게'; fit(); };
zm.addEventListener('click', () => zoom(!box.classList.contains('z'))); im.addEventListener('click', () => zoom(!box.classList.contains('z')));
const show = (i) => { zoom(false); box.scrollTo(0, 0); cur = (i + list.length) % list.length; const [src, name, , c, f, wd] = list[cur]; if (ds) { ds.hidden = !wd; if (wd) { const z = cur === list.length - 1; window.kSay(ds, z ? { in: wd.in, d: '견적 수량표 두 번째 쪽과 원본 PDF는 문의하시면 보내\u00a0드립니다.' } : wd); $('a', ds).hidden = !z; } } if (f1) f1.hidden = !book || !cur; if (end) { end.hidden = !book || !!wd; end.style.visibility = cur === list.length - 1 ? '' : 'hidden'; } if ((!f && document.activeElement === dl) || (!cur && document.activeElement === f1)) $('.x', v).focus(); dl.hidden = !f; if (f) dl.href = f; else dl.removeAttribute('href'); co.textContent = ''; co.dataset.c = c || 'home'; im.src = src; im.alt = name; $('header b', v).textContent = name; $('.ct0', v).textContent = `${cur + 1} / ${list.length}`; $('.nv', v).style.visibility = list.length > 1 ? '' : 'hidden'; if (im.complete && im.naturalWidth) fit(); };
im.addEventListener('load', fit); addEventListener('resize', fit);
window.kView = (l, i, isBook) => { list = l; book = !!isBook; v.showModal(); show(i); };
if (f1) f1.addEventListener('click', () => show(0)); if (end) [end, ds].forEach((x) => $('a', x).addEventListener('click', () => v.close()));
$('.pv', v).addEventListener('click', () => show(cur - 1)); $('.nx', v).addEventListener('click', () => show(cur + 1));
$('.x', v).addEventListener('click', () => v.close()); v.addEventListener('click', (e) => { if (e.target === v) v.close(); });
let x0 = 0, y0 = 0; box.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
box.addEventListener('touchend', (e) => { const x = e.changedTouches[0].clientX - x0, y = e.changedTouches[0].clientY - y0; if (list.length > 1 && !box.classList.contains('z') && !(window.visualViewport && visualViewport.scale > 1.05) && Math.abs(x) > 50 && Math.abs(x) > Math.abs(y) * 1.5) show(cur + (x < 0 ? 1 : -1)); }, { passive: true });
v.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });
$$('[data-v]').forEach((b) => b.addEventListener('click', () => { const l = $$(`[data-v="${b.dataset.v}"]`); window.kView(l.map((x) => [x.dataset.src, x.dataset.name, '', '', x.dataset.pdf]), l.indexOf(b)); }));
}

window.kSay = (e, w) => { e.classList.toggle('in', w.in); $('b', e).textContent = w.in ? '이 쪽은 99만\u00a0원 플랜 제안서에\u00a0포함됩니다' : '이 쪽은 99만\u00a0원 플랜 제안서에 포함되지 않습니다'; $('span', e).textContent = w.d; };

const sv = $('.sv');
if (sv) {
const N = { food: '곰탕집 14.9평', shop: '미용실 14평', mill: '섬유 공장 상담 공간 17.6평', home: '34평 아파트 거실, 주방, 안방 15.8평', big: '50평 아파트 가운데 29.5평 공사' };
const T0 = ['표지', '현장과 요청', '핵심 제안', '평면도', '입면과 단면', 'A안과 B안', '자재', '낮과 저녁', '예산과 다음 순서'], TN = JSON.parse(sv.dataset.names), tt = () => TN[s] || T0;   // page names of the two apartment books: plan.py
const sh = $('.sh'), co = $('#co'), cn = $('.co', sv), at = $('.sna span', sh), pv = $('.sna .pv', sh), nx = $('.sna .nx', sh), key = (h) => (N[h.slice(1)] ? h.slice(1) : ''), clamp = (i) => Math.min(tt().length - 1, Math.max(0, i));
let s = 'home', p = 0, raf = 0, aim = 0;   // aim: until then the scroll does not set the page number back, so quick clicks on "next" keep counting
const src = (i, w) => `/_k/img/s_${s}${i + 1}_${w || (i ? 1600 : 1440)}.webp`, name = (i) => `${N[s]} 제안서 ${i + 1}쪽 ${tt()[i]}`;
const words = $$('#book50 li:has(button)').map((x) => ({ in: x.classList.contains('in'), d: $('p', x).textContent })), stg = $('.stg', sh);
const own = () => window.kName(cn, co.value.trim() || DEF);
const read = (i) => window.kView(tt().map((x, i) => [src(i), name(i), i || s === 'big' ? '' : window.kCo(), s, '', s === 'big' ? words[i] : null]), i, true);
const st = window.kStrip(sv, null, (el) => read(st.it.indexOf(el)));
window.kCo = () => co.value.trim() || DEF;
const mark = () => {   // the page in the middle; the ones beside it are fetched ahead
at.textContent = `${p + 1} / ${tt().length} · ${tt()[p]}`.replace(' ·', '\u00a0·'); pv.disabled = !p; nx.disabled = p === tt().length - 1; stg.hidden = s !== 'big'; if (s === 'big') window.kSay(stg, words[p]);
st.it.forEach((x, i) => { x.tabIndex = i === p ? 0 : -1; if (Math.abs(i - p) < 3) $('img', x).loading = 'eager'; });
};
const go = (i, now) => { p = clamp(i); aim = now ? 0 : performance.now() + 1500; st.to(st.it[p], now); mark(); };
const draw = () => {
sh.dataset.s = s; cn.dataset.c = s; own();
sv.setAttribute('aria-label', `제안서 견본 ${tt().length}쪽. 옆으로 넘겨 보실 수 있습니다`); cn.hidden = s === 'big';
st.it.forEach((x, i) => { x.hidden = i >= tt().length; if (x.hidden) return; const g = $('img', x), u = `${src(i, 900)} 900w, ${src(i)} ${i ? 1600 : 1440}w`; if (g.getAttribute('srcset') !== u) { g.srcset = u; g.src = src(i, 900); } g.alt = name(i); });
$$('button[data-s]', sh).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.s === s))); $('#capn').textContent = `샘플 현장 · ${N[s]}`.replace(' ·', '\u00a0·');
};
const site = (k, i) => { s = k; draw(); go(i, true); };   // go() clamps to the pages of that book
co.value = coName(); if (co.value) window.kFace();
co.addEventListener('focus', window.kFace, { once: true });
co.addEventListener('input', () => { typed = co.value.trim(); own(); try { const v = co.value.trim(); if (v) sessionStorage.setItem(KEY, v); else sessionStorage.removeItem(KEY); } catch (e) {} if (s === 'big') site('home', 0); else if (p) go(0); });
co.addEventListener('keydown', (e) => { if (e.key === 'Enter') co.blur(); });
$$('button[data-s]', sh).forEach((b) => b.addEventListener('click', () => site(b.dataset.s, 0)));
pv.addEventListener('click', () => go(p - 1)); nx.addEventListener('click', () => go(p + 1));
sv.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); go(p + d); st.it[p].focus({ preventScroll: true }); } });
sv.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; const i = st.it.indexOf(st.near()); if (i === p) aim = 0; else if (performance.now() > aim) { p = i; mark(); } }); }, { passive: true });
['pointerdown', 'wheel', 'touchstart'].forEach((t) => sv.addEventListener(t, () => { aim = 0; }, { passive: true }));
addEventListener('hashchange', () => { const k = key(location.hash); if (k) { site(k, 0); scrollTo(0, 0); } });
addEventListener('resize', () => { own(); st.to(st.it[p], true); });
site(key(location.hash) || 'home', (+q.get('p') || 1) - 1);
$('#pdf').addEventListener('click', () => read(0));
window.kBook = (i) => { site('big', i); read(i); }; $$('[data-book]').forEach((b) => b.addEventListener('click', () => window.kBook(+b.dataset.book)));
if (q.get('read')) read(0);   // the old file links (/go/pdf-*) land here with the book open
}

const bids = $('.bids');
if (bids) {
const p2 = (n) => String(n).padStart(2, '0'), esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const when = (t) => { const d = new Date(t + 9 * 36e5); return `${d.getUTCMonth() + 1}.${d.getUTCDate()}(${'일월화수목금토'[d.getUTCDay()]}) ${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}`; };
const won = (n) => { const x = [n.basePrice, n.estPrice].find((y) => y >= 1e6), man = Math.round(x / 1e4), e = Math.floor(man / 1e4), r = man % 1e4; return `${e ? e + '억' : ''}${e && r ? '\u00a0' : ''}${r ? r.toLocaleString('ko-KR') + '만' : ''}\u00a0원`; };
const base = (/(^|\.)bigclab\.com$/.test(location.hostname) ? '' : LIVE) + '/interior/app/bids/';
const get = (n) => fetch(base + n).then((r) => (r.ok ? r.json() : Promise.reject())).then((d) => {
const now = Date.now(), l = d.notices.map((n) => ({ n, t: Date.parse(n.closeAt) })).filter((o) => o.t > now + 36e5 && /^https:\/\//.test(o.n.url || '') && [o.n.basePrice, o.n.estPrice].some((y) => y >= 1e7)).sort((a, b) => a.t - b.t).slice(0, matchMedia('(min-width:1001px)').matches ? 6 : 4);   // as many as stand beside the papers
if (!l.length) throw 0;
bids.innerHTML = l.map(({ n, t }) => `<li><a href="${esc(n.url)}" target="_blank" rel="noopener noreferrer"><span><b>${esc(n.title)}</b><span class="mut s"><span>${esc(String(n.site || n.org).split(' ').slice(0, 2).join(' '))}</span><span>마감 ${when(t).replace(' ', '\u00a0')}</span></span></span><span class="num">${won(n)}</span></a></li>`).join('');
});
const go = () => get('home.json').catch(() => get('latest.json')).catch(() => { bids.innerHTML = '<li class="em">지금 올라온 공고는 입찰 공고 쪽에서 지역별로 보실 수 있습니다.</li>'; });
if ('IntersectionObserver' in window) { const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { io.disconnect(); go(); } }, { rootMargin: '900px' }); io.observe(bids); } else go();
}

const f = $('form.ask');
if (f) {
const MAX = 20 * 1048576, API = 'https://bigc-intake.bigc-intake.workers.dev/request', err = $('.err', f), send = $('[type=submit]', f), fi = f.elements.file, nm = $('.file span', f), nm0 = nm.innerHTML, pk = $('.file b', f), pk0 = pk.textContent, clr = $('.clr', f), SEND = send.textContent;
const KIND = { free: ['견적 요청서(무료)', ['도면']], p19: ['상담용 19만 원 플랜', ['도면', '3D 렌더']], p39: ['수주용 39만 원 플랜', ['도면', '3D 렌더']], p69: ['착공용 69만 원 플랜', ['도면', '3D 렌더', '물량산출']], p99: ['19쪽 제안서 99만 원 플랜', ['도면', '3D 렌더', '물량산출']], private: ['내역서', ['물량산출']], quantity: ['물량 산출서', ['물량산출']], app: ['인테리어 프로그램', ['물량산출']], ask: ['상담 뒤 정함', ['도면']] };   // the Worker takes four kinds of work only
const er = $('.er', f);   // the line under the contact field
const fail = (m, chat, fld) => { if (fld) { er.textContent = m; er.hidden = false; fld.setAttribute('aria-invalid', 'true'); fld.focus(); return; } err.hidden = false; $('p', err).textContent = m; $('a', err).hidden = !chat; err.focus(); };
const ok = () => { err.hidden = er.hidden = true; $$('[aria-invalid]', f).forEach((x) => x.removeAttribute('aria-invalid')); };
const o = q.get('order') || (q.get('from') === 'interior' ? 'app' : ''), notice =(q.get('notice') || '').slice(0, 200);
if (o) $$('[name=want]', f).forEach((c) => { c.checked = c.value === (o === 'public' ? 'private' : o); });
if (o === 'public') f.elements.text.value = '관공서용 내역서가 준비되면 알려 주십시오.' + (notice ? '\n공고: ' + notice : '') + '\n'; else if (notice) f.elements.text.value = '공고: ' + notice + '\n';
if (notice) $$('.pub a').forEach((a) => { a.href = `?order=public&notice=${encodeURIComponent(notice)}#접수`; });
$$('[data-want]').forEach((a) => a.addEventListener('click', () => { $$('[name=want]', f).forEach((c) => { c.checked = c.value === a.dataset.want; }); only(); }));
const box = f.closest('.ct'), only = () => box.classList.toggle('app', $$('[name=want]:checked', f).map((c) => c.value).join() === 'app');
const PLAN = ['free', 'p19', 'p39', 'p69', 'p99'];   // one plan at a time; the other kinds of work can stand beside it
$$('[name=want]', f).forEach((c) => c.addEventListener('change', () => { if (c.checked && PLAN.includes(c.value)) $$('[name=want]', f).forEach((x) => { if (x !== c && PLAN.includes(x.value)) x.checked = false; }); if (c.checked && c.value !== 'ask') f.querySelector('[value=ask]').checked = false; only(); })); only();
let many = 0, picked = [];
const mb = (n) => (n / 1048576).toFixed(1) + 'MB', size = (l) => l.reduce((a, x) => a + x.size, 0);
const list = () => {
if (!picked.length) nm.innerHTML = nm0; else nm.textContent = picked.length === 1 ? `${picked[0].name} (${mb(picked[0].size)})` : `파일 ${picked.length}개 (합계 ${mb(size(picked))})`;
pk.textContent = many && picked.length ? '더 고르기' : pk0; clr.hidden = !picked.length;
};
fetch(API, { method: 'OPTIONS' }).then((r) => { const n = +r.headers.get('x-request-files'); if (n > 1) { many = n; fi.multiple = true; $('small', fi.closest('.fl')).textContent = '여러 개, 합쳐서 20MB\u00a0이하'; list(); } }).catch(() => {});
fi.addEventListener('change', () => {
ok(); const add = [...fi.files]; fi.value = ''; if (!add.length) return;
const next = many ? picked.concat(add.filter((x) => !picked.some((y) => y.name === x.name && y.size === x.size && y.lastModified === x.lastModified))) : add.slice(0, 1);
if (many && next.length > many) return fail(`한 번에 ${many}개까지 보낼 수 있습니다. 더 많으면 오픈채팅으로 보내 주십시오.`, true);
if (size(next) > MAX) return fail(many ? '합쳐서 20MB까지 보낼 수 있습니다. 더 큰 파일은 오픈채팅으로 보내 주십시오.' : '20MB 이하 파일만 보낼 수 있습니다. 더 큰 파일은 오픈채팅으로 보내 주십시오.', true);
picked = next; list();
});
clr.addEventListener('click', () => { picked = []; list(); ok(); });
f.addEventListener('submit', (e) => {
e.preventDefault(); ok();
const w = $$('[name=want]:checked', f).map((c) => KIND[c.value]);
if (!w.length) return fail('필요하신 것을 하나 이상 골라 주십시오.', false);
if (!f.elements.reply.value.trim()) return fail('연락처를 적어 주십시오. 카카오톡 ID, 전화, 메일 가운데 하나면 됩니다.', false, f.elements.reply);
const fd = new FormData();
new Set(w.flatMap((x) => x[1])).forEach((k) => fd.append('kind', k));
['space', 'area', 'reply', 'website'].forEach((k) => fd.set(k, box.classList.contains('app') && (k === 'space' || k === 'area') ? '' : f.elements[k].value)); picked.forEach((x) => fd.append('file', x));
fd.set('text', `맡기실 것: ${w.map((x) => x[0]).join(', ')}\n${f.elements.text.value.trim()}${f.elements.ad.checked ? '\n광고 받기: 동의' : ''}`.trim());
fd.set('page', location.pathname); if (q.get('from')) fd.set('go', q.get('from'));
send.disabled = true; send.textContent = '보내는 중';
const c = new AbortController(), to = setTimeout(() => c.abort(), 90000), again = (m, chat) => { send.disabled = false; send.textContent = SEND; fail(m, chat); };
fetch(API, { method: 'POST', body: fd, signal: c.signal }).then((r) => r.json().catch(() => ({})).then((j) => ({ ok: r.ok && j.ok, j }))).then(({ ok: y, j }) => {
clearTimeout(to);
if (!y) return again({ too_big: '파일이 20MB를 넘습니다. 오픈채팅으로 보내 주십시오.', bad_type: 'PDF, DWG, 사진, 엑셀, 압축 파일로 보내 주십시오.', too_many_files: '파일을 나누어 보내시거나 오픈채팅으로 보내 주십시오.', too_many: '잠시 뒤에 다시 보내 주십시오.' }[j.error] || '전송이 되지 않았습니다. 오픈채팅으로 보내 주시면 바로 확인합니다.', j.error !== 'too_many');
f.innerHTML = `<div class="done" tabindex="-1" role="status"><h3>받았습니다</h3><p class="mut">담당자가 남겨 주신 연락처로 답변드립니다.</p>${j.file === 'failed' ? `<p>글은 받았고 파일은 오픈채팅으로 한 번 더 보내 주십시오.</p><a class="btn l" href="${KAKAO}" target="_blank" rel="noopener">오픈채팅 열기</a>` : ''}</div>`; $('.done', f).focus();
}).catch(() => { clearTimeout(to); again('전송이 되지 않았습니다. 오픈채팅으로 보내 주시면 바로 확인합니다.', true); });
});
}
})();
