(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const PH = matchMedia('(max-width:760px)'), hd = $('.hd0'), html = document.documentElement;
const later = (fn) => { const go = () => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 1200 }) : setTimeout(fn, 120)); if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true }); };

const nm = $('#nm'), KEY = 'bigc-co', z = $('#z-track');
if (nm) {
const DEF = nm.placeholder, box = nm.parentNode, two = $('.kn2', box), cv = nm.closest('.kcv');
const fit = () => {
const W = cv.clientWidth, max = kMax(W), room = PH.matches ? 35 : 31, r = kFit(nm.value.trim() || DEF, W, max, room, max, 1600), s = Math.min(1, Math.max(room / kFit.em(nm.value || DEF) / max, 1600 / W / max));
nm.style.transform = s < 1 ? `scale(${s.toFixed(4)})` : ''; nm.style.width = s < 1 ? (100 / s).toFixed(2) + '%' : '';
box.classList.toggle('k2', !!r.two); two.textContent = r.two ? r.t : ''; two.style.fontSize = r.s.toFixed(3) + 'cqw';
};
const show = () => { kNames(nm.value.trim()); fit(); };
let v0 = ''; try { v0 = sessionStorage.getItem(KEY) || ''; } catch (e) {}
if (v0) { nm.value = v0.slice(0, 14); kFace(); }
show();
nm.addEventListener('input', () => { show(); try { const v = nm.value.trim(); if (v) sessionStorage.setItem(KEY, v); else sessionStorage.removeItem(KEY); } catch (e) {} });
nm.addEventListener('focus', kFace, { once: true });
nm.addEventListener('keydown', (e) => { if (e.key === 'Enter') nm.blur(); });
const mid = () => { const k = cv.parentNode; return k.scrollWidth <= k.clientWidth || Math.abs(cv.offsetLeft - k.scrollLeft - (k.clientWidth - cv.offsetWidth) / 2) < 8; };   // a cover at the side comes to the middle first (kStrip), without opening the field
cv.addEventListener('click', (e) => { if (e.target !== nm && !cv.parentNode.dataset.drag && mid()) nm.focus(); });
addEventListener('resize', show); if (document.fonts) document.fonts.addEventListener('loadingdone', show);
if (z) z.addEventListener('zpages', show);   // the cover of the last scene has arrived
}

const kv = $('.kv'); if (kv) kStrip(kv, (e) => e.target === nm);

const k1 = $('.k1'), kval = $('.kval'); let tone = null, raf = 0;
const head = () => {
raf = 0; const hh = hd.offsetHeight, y = hh / 2, under = (el) => { const r = el.getBoundingClientRect(); return r.top <= y && r.bottom > y; };
let k = 'kso';
if (k1 && k1.getBoundingClientRect().bottom > hh) k = '';
else if (z && kval.getBoundingClientRect().top > y) {
const still = html.classList.contains('zstill'), f = still ? $$('.zsh').find(under) : under(z) && z, light = f && f.dataset.tone === 'light';
if (f && !(light && (still || z.getBoundingClientRect().bottom < innerHeight - 1))) k = 'kov ' + (light ? 'klt' : 'kdk');
}
if (k !== tone) { tone = k; hd.classList.remove('kso', 'kov', 'kdk', 'klt'); if (k) hd.classList.add(...k.split(' ')); }
};
const ask = () => { if (!raf) raf = requestAnimationFrame(head); };
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
if (z) new MutationObserver(head).observe(z, { attributes: true, attributeFilter: ['data-tone'] });
head();

later(async () => {
const $ = id => document.getElementById(id), html = document.documentElement;
const tall = matchMedia('(max-aspect-ratio: 1/1)'), calm = matchMedia('(prefers-reduced-motion: reduce)');
const base = $('z-track').dataset.base || '';      // 바깥 쪽에 끼울 때 그림 폴더 앞머리(예: /_k/scene34/)
const grab = async (u, left = 2) => { try { const r = await fetch(u); if (!r.ok) throw 0; return await r.json(); } catch (e) { if (!left) return null; await new Promise(r => setTimeout(r, 600)); return grab(u, left - 1); } };
const M = await grab(base + 'seq/meta.json'); if (!M) { $('z-track').hidden = true; return; }      // 자료를 끝내 못 받으면 빈 화면 대신 장면을 접는다
const T = M.T, Z = M.last, born = () => $('z-track').dispatchEvent(new CustomEvent('zpages'));      // 구간 · 자리는 모두 meta.json에 있다. zpages = 표지 쪽이 생겼으니 회사 이름([data-nm])을 채우라는 알림
const lin = (p, a, b) => Math.min(Math.max((p - a) / (b - a), 0), 1), ease = t => t * t * (3 - 2 * t), seg = (p, a, b) => ease(lin(p, a, b)), mix = (a, b, t) => a + (b - a) * t;
const stage = $('z-win').parentNode, cv = $('z-cv'), cx = cv.getContext('2d', { alpha: false });
const now = /[?&]now/.test(location.search);      // 점검용: 스크롤을 부드럽게 따라가지 않고 바로 그린다
let k, n, img = [], ok = [], pics = [], shown = -1, pos = 0, spot = 0, span = 0, raf = 0, ticket = 0, L = null;

const paper = (s, src = 'src') => `<h2 class="zcap zd">제안서가 됩니다</h2>
<figure class="zpg" data-p="cover"><img ${src}="${base + Z[s].cover}" alt="34평 아파트 디자인 제안서 표지"><b data-nm>○○인테리어</b></figure>
<figure class="zpg" data-p="plan"><img ${src}="${base + Z[s].plan}" alt="제안서 4쪽 평면도"></figure>
<figure class="zpg" data-p="main"><img ${src}="${base + Z[s].main}" alt="제안서 8쪽, 저녁에 불을 켠 거실과 식탁"></figure>`;
function lay(W, H, m) {
const cs = getComputedStyle($('z-b')), fs = parseFloat(cs.fontSize), top = parseFloat(cs.top), low = top + fs * 1.15 + fs * (m ? 1.05 : .95), R = Z.page[1] / Z.page[0];   // low = the line where the picture starts, right under the title
if (m) {
const g = 14, w = Math.min(W - 24, (H - low) * .55 / R), y = low + w * R + g, rem = H - y, two = (W - 24 - g) / 2, side = rem - two * R < 100, s = side ? Math.min(two, (rem - 24) / R) : Math.min(W * .78, (rem - 24) / (1.5 * R)), h = s * R, x = side ? (W - 2 * s - g) / 2 : 12;
return { fs, top, low, main: [(W - w) / 2, low, w], cover: [x, y, s], plan: [W - x - s, y + (side ? 0 : Math.max(Math.min(rem - h - 40, h + 10), h * .5)), s] };
}
const w = Math.min(W * .62, (H * .93 - low) / R), s = w * .6, x = (W - w) / 2, y = low + Math.max(H * .9 - low - w * R, 0) * .4, sy = y + (w - s) * R / 2, sx = Math.max(x - s * .8, Math.min(W * .02, x - s * .4)); return { fs, top, low, main: [x, y, w], cover: [sx, sy, s], plan: [W - sx - s, sy, s] };
}
const put = (el, x, y, s) => { el.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${s.toFixed(5)})`; };
function dress(root, l) { const t = root.querySelector('.zcap'); t.style.fontSize = l.fs + 'px'; t.style.top = l.top + 'px'; root.querySelectorAll('.zpg').forEach(e => { const q = l[e.dataset.p]; e.style.width = q[2] + 'px'; put(e, q[0], q[1], 1); }); born(); }
const SHOT = { d: [[0, .27, 0, .5], [.43, .27, 0, .5], [.486, .329, 0, .5], [.545, .329, 0, .5], [.64, .385, -.671, .53], [.7, .385, -.671, .53]],
m: [[0, .231, 0, .5], [.2, .227, 0, .5], [.225, .208, 1.1, .5], [.262, .172, 1.2, .5], [.282, .212, 1.18, .5], [.3, .258, 1.18, .5], [.328, .328, 1.26, .5], [.349, .379, 1.78, .52], [.364, .406, 2.24, .5], [.39, .392, 1.78, .48], [.41, .382, 1.76, .5], [.431, .377, 1.57, .5], [.451, .379, 1.42, .5], [.472, .36, 1.25, .5], [.5, .345, 0, .5], [.52, .362, 1.28, .5], [.555, .39, 1.36, .5], [.7, .412, 2.25, .5]] };
const frame = (W, H, m) => { const bw = m ? Math.max(W, H * 9 / 16) : Math.max(W, H * 16 / 9); return { W, H, m, bw, bh: m ? bw * 16 / 9 : bw * 9 / 16 }; };
const cam = (p, G) => {
const K = SHOT[G.m ? 'm' : 'd'], v = [0, 0, 0], z = r => r[2] > 0 ? r[2] : r[2] ? Math.max(G.W / (-r[2] * G.bw) * G.bh, (G.H - G.low) * .985 / .451) / G.H : (G.H - G.low) / (G.H * (1 - r[1]));   // below 0 = this share of the picture spans the window, and the house, had it no edges, would take .985 of the height under the title
for (let j = -3; j <= 3; j++) { const q = p + j * .004; let i = 0; while (i < K.length - 2 && q > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], t = lin(q, a[0], b[0]); v[0] += mix(z(a), z(b), t) / 7; v[1] += mix(a[1], b[1], t) / 7; v[2] += mix(a[3], b[3], t) / 7; }
const s = Math.max(1, v[0] * G.H / G.bh), lim = (x, m) => Math.min(Math.max(x, -m), m);
return { s, x: lim((.5 - v[2]) * G.bw * s, (G.bw * s - G.W) / 2), y: lim(G.low - G.H / 2 - (v[1] - .5) * G.bh * s, (G.bh * s - G.H) / 2) };
};
const aim = (el, c) => { el.style.transform = `translate(calc(-50% + ${c.x.toFixed(2)}px),calc(-50% + ${c.y.toFixed(2)}px)) scale(${c.s.toFixed(5)})`; };
const boxes = [...stage.querySelectorAll('.zbox')];
function geo() {   // 화면 크기가 바뀔 때만 다시 잰다. U = 3840 그림의 1화소가 화면에서 차지하는 크기
const W = stage.clientWidth, H = stage.clientHeight, m = k === 'm', G = frame(W, H, m), { bw, bh } = G, U = bh / 2160, l = lay(W, H, m), q = l.main[2] / Z.page[0], S = Z.slot, C = Z.crop;
const slot = { x: l.main[0] + S[0] * q, y: l.main[1] + S[1] * q, w: (S[2] - S[0]) * q, h: (S[3] - S[1]) * q }, x0 = (W - bw) / 2 - (m ? (788 + M.m.pan * 1.125) * U : 0), y0 = (H - bh) / 2; G.low = l.low; const c = cam(1, G);
L = { W, H, G, l, q, slot, end: slot.w / ((C[2] - C[0]) * U * c.s), from: [W / 2 + c.x + (x0 + (C[0] + C[2]) / 2 * U - W / 2) * c.s, H / 2 + c.y + (y0 + (C[1] + C[3]) / 2 * U - H / 2) * c.s], to: [slot.x + slot.w / 2, slot.y + slot.h / 2] };
if ($('z-paper').firstChild) dress($('z-paper'), l);
}
function fly(p) {   // 창이 작아져 자리에 앉는다: 창 · 그림 · 쪽 세 장이 한 카메라처럼 함께 움직인다
const t = lin(p, ...T.fly), e = ease(t), w = $('z-win'), c = $('z-cam'), pp = $('z-paper'), on = t > 0; pp.style.visibility = on ? '' : 'hidden'; const mi = pp.querySelector('[data-p=main] img'), gone = mi.complete && mi.naturalWidth ? seg(p, ...T.page) : 0;      // 8쪽 그림이 오기 전에는 단면을 지우지 않는다
w.style.opacity = 1 - gone; w.style.visibility = gone >= 1 ? 'hidden' : '';
L.top = 0; if (!on) { w.style.clipPath = ''; c.style.transform = ''; return; }
const { W, H, l, slot, end, from, to } = L, ww = W * Math.pow(slot.w / W, e), hh = H * Math.pow(slot.h / H, e), a = (ww - slot.w) / (W - slot.w), mx = mix(to[0], W / 2, a), my = mix(to[1], H / 2, a), x = mx - ww / 2, y = L.top = my - hh / 2;
w.style.clipPath = `inset(${y.toFixed(2)}px ${(W - x - ww).toFixed(2)}px ${(H - y - hh).toFixed(2)}px ${x.toFixed(2)}px)`;
const s = Math.pow(end, e), b = 1 - e; c.style.transform = `translate(${(mix(to[0], from[0], b) - from[0] * s).toFixed(2)}px,${(mix(to[1], from[1], b) - from[1] * s).toFixed(2)}px) scale(${s.toFixed(5)})`;
const z = ww / slot.w, M0 = l.main, px = x - (slot.x - M0[0]) * z, py = my - (slot.y + slot.h / 2 - M0[1]) * z, out = seg(t, .5, 1); put(pp.querySelector('[data-p=main]'), px, py, z);
for (const n of ['cover', 'plan']) { const q = l[n], hx = (M0[2] - q[2]) / 2, hy = q[1] - M0[1] > M0[2] * .6 ? M0[2] * .35 : q[1] - M0[1]; put(pp.querySelector(`[data-p=${n}]`), px + mix(hx, q[0] - M0[0], out) * z, py + mix(hy, q[1] - M0[1], out) * z, z); }
const d = seg(p, ...T.title4), h = pp.querySelector('.zcap'); h.style.opacity = d; h.style.transform = `translateY(${((1 - d) * 2.4).toFixed(2)}vh)`;
}

function stills() {
const s = tall.matches ? 'm' : 'd', q = M[s], box = $('z-stills'); if (box.dataset.k !== s) { box.dataset.k = s; box.innerHTML = `<figure class="zsh" data-tone="light"><div class="zbox"><img src="${base + q.plan}" alt="34평 아파트 평면도"></div><h2 class="zcap">도면 한 장에서</h2></figure>
<figure class="zsh" data-tone="dark"><div class="zbox"><img src="${base}seq/${s}/${String(q.wall).padStart(3, '0')}.webp" alt="도면 위에 벽이 선 모습"></div><div class="zveil"></div><h2 class="zcap">벽이 서고</h2></figure>
<figure class="zsh" data-tone="dark"><div class="zbox"><div class="zpan"${s === 'm' ? ` style="transform:translateX(${(-q.pan * .78 / q.panWidth * 100).toFixed(2)}%)"` : ''}><img src="${base + q.lights.files.at(-1)}" alt="${s === 'm' ? '식탁과 주방에' : '거실과 식탁, 주방에'} 불이 켜진 단면"></div></div><h2 class="zcap">불이 켜지고</h2></figure>
<figure class="zsh" data-tone="light"><div class="zpaper">${paper(s)}</div></figure>`; }
const e = box.querySelector('.zpaper'); const l = lay(e.clientWidth, e.clientHeight, s === 'm'), G = { ...frame(e.clientWidth, e.clientHeight, s === 'm'), low: l.low }; box.querySelectorAll('.zbox').forEach((b, i) => aim(b, cam([0, .27, 1][i], G))); dress(e, l);
}

const load = (im, src, done, fail) => { let left = 2; im.onload = done; im.onerror = () => left-- > 0 ? setTimeout(() => { im.src = src; }, 600) : fail(); im.src = src; };   // 못 받은 그림은 두 번 더 받는다
function setup() {
html.classList.toggle('zstill', calm.matches); if (calm.matches) { ticket++; k = ''; cancelAnimationFrame(raf); raf = 0; img = []; ok = []; return stills(); }
const s = tall.matches ? 'm' : 'd'; if (s === k) { geo(); return tick(); }
k = s; n = M[k].count; img = []; ok = []; pics = []; shown = -1; [cv.width, cv.height] = M[k].size; cx.fillStyle = '#0a1d3f'; cx.fillRect(0, 0, cv.width, cv.height);
$('z-plan').src = base + M[k].plan; $('z-pan').innerHTML = ''; $('z-paper').innerHTML = ''; $('z-win').style.cssText = ''; $('z-cam').style.transform = ''; geo();
const my = ++ticket, order = [0, n - 1], thin = k === 'd' && Math.min(screen.width, screen.height) < 500 ? 2 : 1;      // 눕힌 휴대폰은 한 장 건너 받는다(받는 양 · 메모리)
for (let g = 16; g >= thin; g >>= 1) for (let i = 0; i < n; i += g) order.push(i);
const todo = [...new Set(order)], early = pos > .45 ? 0 : 10; let at = 0;
const next = () => {   // 띄엄띄엄 먼저, 사이는 나중에. 못 받은 장은 가장 가까운 장으로 그린다
if (my !== ticket || at >= todo.length) return; if (at === early) lamps(my);
const i = todo[at++], im = new Image(); load(im, `${base}seq/${k}/${String(i).padStart(3, '0')}.webp`, async () => { if (!await seen(im)) return next(); if (my !== ticket) return; img[i] = im; ok[i] = 1; tick(); next(); }, next);
};
for (let i = 0; i < 6; i++) next(); tick();
}
const seen = async e => { for (let i = 0; i < 3; i++) { try { await e.decode(); return true; } catch (x) { await new Promise(r => setTimeout(r, 300)); } } return false; };
function lamps(my) {   // 불 그림: 꺼짐 · 다 켬을 먼저 받고, 그 둘이 오면 쪽 그림도 받기 시작한다. 사이 그림은 네 장씩 채운다
const F = M[k].lights.files; pics = F.map(() => { const e = new Image(); e.className = 'zon'; e.alt = ''; e.decoding = 'async'; $('z-pan').append(e); return e; }); const o = [0, F.length - 1, ...F.keys()].filter((v, i, a) => a.indexOf(v) === i); let at = 0, came = 0;
const next = () => { if (my !== ticket || at >= o.length) return; const e = pics[o[at]], src = base + F[o[at++]]; load(e, src, async () => { if (await seen(e) && my === ticket) { e.dataset.ok = 1; tick(); } end(); }, end); };
const end = () => { if (my === ticket && ++came === 2) sheets(); next(); };
for (let i = 0; i < 4; i++) next();
}
function sheets() { const pp = $('z-paper'); pp.innerHTML = paper(k, 'data-src'); pp.querySelectorAll('img').forEach(e => load(e, e.dataset.src, tick, tick)); geo(); tick(); }

function paint(p) {
const at = cam(p, L.G); boxes.forEach(e => aim(e, at));
const wl = (p - T.sweep[0]) / (T.sweep[1] - T.sweep[0]), y = 1 - Math.min(Math.max(wl, 0), 1);
$('z-white').style.clipPath = `inset(0 0 ${((1 - y) * 100).toFixed(3)}% 0)`; $('z-white').style.visibility = y <= 0 ? 'hidden' : ''; $('z-beam').style.transform = `translateY(${(y * stage.clientHeight).toFixed(1)}px)`; $('z-beam').style.opacity = wl > 0 && wl < 1 ? 1 : 0;
const want = Math.round(lin(p, ...T.seq) * (n - 1)); let best = -1;
for (let d = 0; d < n && best < 0; d++) best = ok[want - d] ? want - d : ok[want + d] ? want + d : -1;
if (best >= 0 && best !== shown) { cx.drawImage(img[best], 0, 0, cv.width, cv.height); shown = best; }
const a = 1 - seg(p, ...T.title1), b1 = seg(p, T.title2[0], T.title2[1]), b = b1 * (1 - seg(p, T.title2[2], T.title2[3])), c1 = seg(p, T.title3[0], T.title3[1]), c = c1 * (1 - seg(p, T.title3[2], T.title3[3]));
for (const [id, o, up] of [['z-a2', a, a - 1], ['z-b', b, 1 - b1], ['z-c', c, 1 - c1]]) { $(id).style.opacity = o; $(id).style.transform = `translateY(${(up * 2.4).toFixed(2)}vh)`; } $('z-veil').style.opacity = b;
const on = M[k].lights.on, o = pics.map((e, i) => e.dataset.ok ? (i ? lin(p, ...on[i]) : seg(p, ...on[0])) : 0), full = o.lastIndexOf(1);      // 다 덮인 아래 그림은 그리지 않는다
pics.forEach((e, i) => { const v = o[i] > 0 && i >= full; e.style.visibility = v ? 'visible' : 'hidden'; if (v) e.style.opacity = o[i]; });
$('z-pan').style.transform = k === 'm' ? `translate3d(${(-seg(p, ...T.pan) * M.m.pan / M.m.panWidth * 100).toFixed(3)}%,0,0)` : '';
const ready = $('z-paper').firstChild; if (ready) fly(p); else $('z-paper').style.visibility = 'hidden';
const tone = y * L.H > 34 || L.top > 34 ? 'light' : 'dark'; if (tone !== $('z-track').dataset.tone) $('z-track').dataset.tone = tone;      // 머리줄(가운데가 위에서 34px쯤) 밑이 밝은지 어두운지: 머리줄 글자색을 정할 때 읽는다
window.__state = { p, want, shown, n, loaded: ok.filter(Boolean).length, lamps: pics.filter(e => e.dataset.ok).length, L: M[k].lights.files.length, pages: [...$('z-paper').querySelectorAll('img')].filter(e => e.complete && e.naturalWidth).length, light: +o.reduce((s, v, i) => s + (i ? v : 0), 0).toFixed(3) };
}
const goal = () => { const r = $('z-track').getBoundingClientRect(); span = r.height - stage.clientHeight; spot = span > 0 ? -r.top / span : 0; return Math.min(Math.max(spot, 0), 1); };
function step() { raf = 0; const g = goal(), d = g - pos; pos = Math.abs(d) < .0003 || Math.abs(d) > .3 || now ? g : pos + d * .2; paint(pos); if (pos !== g) tick(); }
function tick() { if (!html.classList.contains('zstill') && !raf) raf = requestAnimationFrame(step); }
$('z-track').style.height = M.length + 100 + 'vh';
function keep() {   // 회전 · 창 크기가 바뀌어 내리는 거리가 달라지면 보던 자리로 되돌린다(주소창이 접히는 것처럼 거리가 그대로면 건드리지 않는다)
const p = spot, was = span; setup(); const t = $('z-track'), d = t.offsetHeight - stage.clientHeight;
if (was > 0 && Math.abs(d - was) > 2 && p > 0 && p < 1 + 100 / M.length && !calm.matches) scrollTo({ top: t.getBoundingClientRect().top + scrollY + Math.min(p, 1) * d, behavior: 'instant' });
}
addEventListener('scroll', tick, { passive: true }); addEventListener('resize', keep); tall.addEventListener('change', keep); calm.addEventListener('change', () => { k = ''; setup(); }); addEventListener('pageshow', e => { if (e.persisted) keep(); });
pos = goal(); setup();
});
})();
