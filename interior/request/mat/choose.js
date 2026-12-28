/* WO-851: 자재 두 가지 고르기. 요청서를 다 만든 뒤에만 app.js가 불러옴. 금액과 자재 이름은 amounts.js(_도구/자재값/만들기.mjs가 만듦)에만 있음
   고른 것은 S.m = { py 고친 평수, by 그때의 평수 답, p: { 자재: 'a' 더 좋은 것 | 'b' 비슷한 것 | 'n' 업체랑 정함 } }. 화면에 보일 자재는 늘 앞의 답으로 다시 정함 */
window.MAT = (() => {
const M = window.MATS, L = M.list, app = document.querySelector('#app'), nb = '&nbsp;';
let c, S, A; // app.js가 넘겨주는 것
const last = (w) => { const x = w.charCodeAt(w.length - 1) - 44032; return x < 0 || x > 11171 ? 0 : x % 28; };
const ro = (w) => w + (last(w) && last(w) !== 8 ? '으로' : '로'), eul = (w) => w + (last(w) ? '을' : '를'), rang = (w) => w + (last(w) ? '이랑' : '랑');
const tie = (s) => s.replace(/ (\S+)$/, nb + '$1'), man = (n) => `<span class="mtn">약${nb}${n.toLocaleString('ko')}만${nb}원</span>`;
const img = (k, s) => `<img src="mat/${k}_${s}.webp" alt="">`;

/* ---- 어떤 자재를 보일지: 새로 하기로 했고 종류를 고른 것만 */
const kind = () => c.flowId(), py0 = () => A.f(kind() === 'rest' ? 'g2' : 'p2', 'py');
const py = () => S.m?.py && S.m.by === py0() ? S.m.py : kind() === 'rest' ? +py0() : { 1: 18, 2: 24, 3: 34, 4: 42, 5: 50 }[py0()] || 0;
/** 「그대로 쓸 것」에 직접 적은 글을 마디로 나눠, 그 자재를 그대로 쓴다는 말이 있는지 봄. 「주방 창문」처럼 다른 것을 적은 마디는 넘어감 */
const bathW = (t) => /욕실|화장실/.test(t), bathAll = (t) => bathW(t) && !/창|문|등|거울|변기|세면|타일|벽|바닥|샤워|수전|천장/.test(t), KEEP = {
  sink: (t) => /싱크|(주방|부엌)(?! ?(창|문|등|조명|타일|벽|바닥|후드))/.test(t), floor: (t) => !bathW(t) && /바닥|마루/.test(t), gtile: (t) => !bathW(t) && (/바닥/.test(t) || /타일/.test(t) && !/벽|주방|욕/.test(t)), paper: (t) => !bathW(t) && !/타일/.test(t) && /벽지|도배|벽(?!장|등|걸이|난로|돌|에)/.test(t),
  toilet: (t) => bathAll(t) || /변기/.test(t), wtile: (t) => bathAll(t) || bathW(t) && /벽/.test(t) || /타일/.test(t) && !/바닥|주방|거실|현관/.test(t), ftile: (t) => bathAll(t) || bathW(t) && /바닥/.test(t) || /타일/.test(t) && !/벽|주방|거실|현관/.test(t), bowl: (t) => /싱크|개수대/.test(t) };
function want() {
  const w = want0(), said = A.text(kind() === 'rest' ? 'c4' : 's6').replace(/[^,.\n\/]*(빼고|말고)/g, '').split(/[,.\n\/]|고 |지만 |는데 /).filter((t) => /그대로/.test(t) || !/바꿀|바꾸|바꿔|교체|새로/.test(t)), b = S.m?.bn && S.m.bb === w.n ? S.m.bn : w.n;
  return { n: b, n0: w.n, k: w.k.filter((k) => !said.some((t) => KEEP[k]?.(t))) };
}
/** 버튼으로 답한 것만 보고 정한 목록. n 새로 하는 욕실 수, sure 손님이 그 개수를 답함(요청서에도 적혀 있어서 여기서 안 고침) */
function want0() {
  const f = kind();
  if (f === 'bath') return { sure: A.f('p2', 'bath') === '1' || A.any('b3'), n: A.is('b3', '2') ? 2 : 1, k: A.is('b6', 'full') ? ['toilet', 'wtile', 'ftile', ...(A.is('b8', 'shower') ? ['shower'] : [])] : A.is('b6', 'over') ? ['wtile', 'ftile'] : A.is('b6', 'fix') ? ['toilet'] : [] };
  if (f === 'rest') return { n: 1, k: A.dk('c4') ? [] : ['gtile', 'bowl', A.f('g2', 'wc') === 'in' && 'toilet'].filter(Boolean) };
  if (f !== 'home') return { n: 1, k: [] };
  const part = A.any('q1') && !A.is('q1', 'all') || A.dk('q1') && A.is('q1b', 'living'), rooms = !part || A.is('q1', 'living') || A.is('q1b', 'living'), whole = !part && !BOT.hunting(A) && A.any('s6');
  const bath = whole ? !A.is('s6', 'bath') : part && A.is('q1', 'bath');
  return { sure: A.f('p2', 'bath') === '1' || whole && A.any('s6b'), n: A.f('p2', 'bath') === '1' || !whole ? 1 : A.is('s6b', '2') ? 2 : A.is('s6b', 'all') ? 3 : 1,
    k: [whole && !A.is('s6', 'sink') && 'sink', rooms && (A.is('s7', 'wood') ? 'floor' : A.is('s7', 'tile') && 'gtile'), rooms && 'paper', ...(bath ? ['toilet', 'wtile', 'ftile'] : [])].filter(Boolean) };
}
const BYSIZE = ['sink', 'floor', 'gtile', 'paper'];
/** 차례는 보통 크기(집 34평, 가게 15평)에서 큰 금액부터. 평수를 고쳐도 차례가 바뀌지 않음 */
const rank = (k) => kind() === 'rest' ? M.rest[15][k] || M.one[k] : M.home[34][k] || M.bath[1][k];
/** 큰 금액부터. 10만 원 넘게 줄지 않는 자재는 amounts.js에 없어서 빠짐 */
function items(p = py()) {
  const w = want(), f = kind(), at = f === 'rest' ? (k) => BYSIZE.includes(k) ? M.rest[p]?.[k] : M.one[k] : (k) => BYSIZE.includes(k) ? M.home[p]?.[k] : M.bath[w.n]?.[k];
  return w.k.map((k) => ({ ...L[k], k, n: at(k) || 0, at: f === 'rest' && k === 'gtile' ? '홀 바닥' : L[k].at, baths: w.n })).filter((x) => x.n).sort((x, y) => rank(y.k) - rank(x.k));
}
const some = () => items(py() || (kind() === 'rest' ? 15 : 34)), noSize = () => !py() && some().some((x) => BYSIZE.includes(x.k));
const got = (x) => S.m?.p?.[x.k], saved = (l) => l.filter((x) => got(x) === 'b').reduce((a, x) => a + x.n, 0), sum = (l) => l.reduce((a, x) => a + x.n, 0), named = (l) => l.filter((x) => 'ab'.includes(got(x) || '-'));
const known = (id) => { const k = id.slice(4), l = some(); return !!l.length && (k === 'py' ? l.some((x) => BYSIZE.includes(x.k)) : !noSize() && (k === 'end' || l.some((x) => x.k === k))); };
/** 요청서 한 줄. 금액은 여기에 절대 넣지 않음 */
const row = () => { const l = noSize() ? [] : named(items()); return l.length ? [{ k: '자재', ids: [], mat: true, v: l.map((x) => `${x.at}: ${x[got(x)]}`).join('\n') }] : []; };

/* ---- 화면 */
const long = (x) => x.k === 'sink' && py() > 34; // 34평보다 넓은 집의 싱크대는 근거가 없어 3.6m까지만
const basis = (x) => { const p = py(), size = BYSIZE.includes(x.k), rest = kind() === 'rest', t = long(x) ? `싱크대를 ${M.m[p]}m까지만 잡고 계산했어요` : x.k === 'sink' ? `${p}평이면 싱크대를 ${M.m[p]}m로 잡고 계산했어요` : rest ? `${size ? `${p}평 ${x.at}을` : `${x.at} 1개를`} 새로 할 때 금액이에요` : size ? `${p}평으로 계산했어요` : `욕실 ${x.baths}개로 계산했어요`;
  return `<div class="mtb"><span>${t}</span>${size ? '<button data-mt="size">평수 고치기</button>' : rest || want0().sure ? '' : '<button data-mt="bath">개수 고치기</button>'}</div>`; };
/** 고른 색이 사진과 다를 때 */
const other = (x) => ({ floor: A.is('sm', 'dark'), paper: A.is('sc', 'dark'), wtile: A.is('b7', 'gray'), ftile: A.is('b7', 'beige') })[x.k];
const shell = (id, cls, body, out = '') => `<section class="scr now mtv" id="s-mat-${id}">${c.head(true).replace('</header>', out + '</header>')}<div class="mtw ${cls}">${body}</div></section>`;
const chips = (r) => `<div class="mtc">${Object.keys(kind() === 'rest' ? M.rest : M.home).map((p) => `<button ${r}="${p}" ${+p === py() ? 'class="on" autofocus' : ''}>${p}평</button>`).join('')}</div>`;
const SIZE = () => kind() === 'rest' ? ['계약서에 있는 전용면적을 3.3으로 나누면 실평수예요.'] : ['분양 평수로 골라주세요.', `전용 59㎡는 24평, 84㎡는 34평이에요.`];
function view(id) {
  const k = id.slice(4);
  if (k === 'py') return shell('py', 'm1', `${c.head1(kind() === 'rest' ? '가게가 몇 평이에요?' : '집이 몇 평이에요?', [...SIZE(), '제일 가까운 평수면 돼요.'])}<div class="mtp0">${chips('data-mtpy')}</div>`);
  const l = items(); if (k === 'end') return end(l);
  const i = l.findIndex((x) => x.k === k), x = l[i], g = got(x), s = saved(l), re = S.edit, m = M.m[py()];
  const cell = (y) => `<li class="${y === x ? 'cur' : got(y) ? 'ok' : ''}">${img(y.k, got(y) === 'a' ? 'a' : 'b')}${y !== x && got(y) ? `<i>${got(y) === 'n' ? '업체랑' : c.D.check}</i>` : ''}</li>`;
  const photo = (v, t) => `<button class="mtp${g === v ? ' on' : ''}" data-mt="${v}" aria-pressed="${g === v}"><span class="im">${img(k, v)}${g === v ? `<u>${c.D.check}</u>` : ''}</span><small>${t}</small><b>${tie(x[v])}</b>${v === 'b' ? `<em>${man(x.n)} 덜 들어요</em>` : ''}</button>`;
  const more = k === 'sink' ? [`수도꼭지 값은 빼고 계산했어요.${m < 3 ? ` 싱크대가 3m보다 짧으면 금액이 달라질 수${nb}있어요.` : long(x) ? ` 싱크대가 더 길면 차이도 더${nb}커져요.` : ''}`] : [];
  return shell(k, 's0', `${l.length > 1 ? `<div class="mts"><p><span>자재 ${l.length}가지 중 ${i + 1}번째</span>${s ? `<b>지금까지 ${man(s)} 덜 들어요</b>` : ''}</p><ol>${l.map(cell).join('')}</ol></div>` : ''}${basis(x)}
<div class="q"><h1 tabindex="-1">${ro(x.b)}${nb}하면 <em>${man(x.n)}</em> 덜${nb}들어요</h1><p><span class="st">${rang(x.a)} 자재값만 비교했어요.</span> <span class="st">마음에 드는 사진을 눌러주세요.</span></p></div>
<div class="mtph"><div class="mtpp">${photo('a', '더 좋은 것')}${photo('b', '비슷한 것')}</div><p class="mta">${c.st([`AI로 만든 그림이라 실제 제품이랑 조금 달라요.`, x.pic, other(x) && '색은 고르신 대로 할 수 있어요.'].filter(Boolean))}</p></div>
<dl class="mtd"><div class="d"><dt>달라지는 점</dt><dd>${tie(x.diff)}</dd></div><div><dt>같은 점</dt><dd>${tie(x.same)}</dd></div>${x.fit ? `<div><dt>이런 집이면</dt><dd>${tie(x.fit)}</dd></div>` : ''}${more.map((t) => `<div><dt>금액</dt><dd>${t}</dd></div>`).join('')}</dl>
<div class="bar bb1"><p>금액이랑 예산은 업체에 안${nb}보여요.</p><button class="mtx" data-mt="n">업체랑 정할게요</button></div>`, re ? '' : '<button class="mto" data-mt="out">여기까지만 할게요</button>');
}
function end(l) {
  const s = saved(l), n = named(l).length, rest = l.filter((x) => !got(x));
  const li = l.map((x) => { const g = got(x); return `<li><button data-mtk="${x.k}"><span class="${n && g && g !== 'n' ? '' : 'dim'}">${img(x.k, g === 'a' ? 'a' : 'b')}</span><b>${g === 'a' || g === 'b' ? `${x.at}: ${x[g]}` : x.at}<small class="${g === 'b' ? 'dn' : ''}">${g === 'b' ? `${man(x.n)} 덜 들어요` : g === 'a' ? '더 좋은 것으로 골랐어요' : g ? '업체랑 정할게요' : '아직 안 골랐어요'}</small></b><em>${g ? '다시 고르기' : '고르기'}</em></button></li>`; }).join('');
  return shell('end', 'm1', `<div class="q"><h1 tabindex="-1">${s ? `${rest.length ? '지금까지' : n < l.length ? '고르신 자재로' : `모두 더 좋은 것으로 할${nb}때보다`} <em>${man(s)}</em> 덜${nb}들어요` : n ? '고르신 자재예요' : '자재는 업체랑 정하기로 했어요'}</h1><p>${s && n < l.length ? `<span class="st">더 좋은 것으로 할 때랑 비교했어요.</span> ` : ''}<span class="st">마음이 바뀌면 다시 고르셔도${nb}돼요.</span></p></div>
<ul class="mtl">${li}</ul><div class="mth"><b>금액이랑 예산은 업체에 안${nb}보여요</b><p>${n ? '요청서에는 고르신 자재 이름만 들어가요. ' : ''}자재값은 온라인 판매가로 계산했어요. 업체마다${nb}달라요.</p></div>
<div class="bar${rest.length ? '' : ' bb1'}">${rest.length ? '<button class="btn dk" data-mt="go">이어서 고르기</button>' : ''}<button class="btn" data-do="sheet">${n ? '요청서에 넣기' : '요청서로 가기'}</button></div>`);
}
/** 결과 화면에 들어가는 칸, 「자재」 줄의 고치기 버튼 */
function card() {
  const l = some(), at = app.querySelector('#s-done .c1 .lsw:not(.hr)'); if (!at || !l.length || app.querySelector('.mte')) return;
  const n = noSize() ? 0 : named(l).length, all = !n && l.every(got), x = l[0], show = n ? named(l) : [x];
  const pics = n ? show.slice(0, 2).map((y) => img(y.k, got(y))).join('') : img(x.k, 'a') + img(x.k, 'b');
  at.insertAdjacentHTML('beforebegin', `<button class="mte" data-mt="go"><span>${pics}</span><b>${n ? `고르신 자재 ${n}가지를 요청서에${nb}넣었어요` : all ? `자재는 업체랑 정하기로${nb}했어요` : noSize() ? `비슷한 자재로 하면 얼마나 덜${nb}들까요?` : `비슷한 자재로 하면 ${man(sum(l))}까지 덜${nb}들어요`}<small>${n || all ? '눌러서 다시 고르실 수 있어요' : kind() === 'rest' ? `${eul(l.map((y) => y.at).join(', '))} 새로 하실 때예요. 더 좋은 자재랑 자재값만${nb}비교했어요.` : `전체 공사비 말고, 더 좋은 자재랑 비교한${nb}금액이에요`}</small></b>${c.D.back}</button>`);
  const li = [...at.querySelectorAll('.ls li')].find((y) => y.querySelector('.k')?.textContent === '자재');
  if (li && at.querySelector('.ed')) li.insertAdjacentHTML('beforeend', '<span class="ed"><button class="fx" data-mt="end">고치기</button></span>');
}

/* ---- 누르기 */
const put = (o) => { S.m = { ...S.m, ...o }; c.changed(); }, size = (p) => put({ py: +p, by: py0() });
/** 아직 안 고른 자재로. 다 골랐으면 목록으로 */
function on(from) { if (noSize()) return c.go('mat:py'); const l = items(), i = l.findIndex((x) => x.k === from), t = [...l.slice(i + 1), ...l.slice(0, i + 1)].find((x) => !got(x)); c.go('mat:' + (t ? t.k : 'end')); }
app.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-mt],[data-mtk],[data-mtpy]'); if (!b) return; const d = b.dataset, k = S.at.slice(4);
  if (d.mtpy) { size(d.mtpy); return on(); }
  if (d.mtk) return c.go('mat:' + d.mtk, { edit: true });
  if (d.mt === 'go') return S.at === 'done' && !noSize() && items().some(got) ? c.go('mat:end') : on();
  if (d.mt === 'end') return c.go('mat:end');
  if (d.mt === 'out') return c.go(items().some(got) ? 'mat:end' : 'done');
  if (d.mt === 'size') { const [p] = await c.ask(`<h2>${kind() === 'rest' ? '가게가' : '집이'} 몇 평이에요?</h2><p>${c.st([...SIZE(), '여기서 바꾼 평수는 금액 계산할 때만 써요.'])}</p>${chips('data-r')}<div class="one1">${c.no()}</div>`); if (p) { size(p); c.draw(true); } return; }
  if (d.mt === 'bath') { const w = want(), [n] = await c.ask(`<h2>욕실을 몇 개로 계산할까요?</h2><p>여기서 바꾼 개수는 금액 계산할 때만${nb}써요.</p><div class="mtc">${[1, 2, 3].slice(0, Math.max(w.n0, +A.f('p2', 'bath') || 3)).map((i) => `<button data-r="${i}" ${i === w.n ? 'class="on" autofocus' : ''}>${i}개</button>`).join('')}</div><div class="one1">${c.no()}</div>`); if (n) { put({ bn: +n, bb: w.n0 }); c.draw(true); } return; }
  put({ p: { ...S.m?.p, [k]: d.mt } }); if (S.edit) c.go('mat:end'); else on(k);
});
return { init: (x) => { c = x; S = x.S; A = x.A; }, known, row, view, card, items, py };
})();
