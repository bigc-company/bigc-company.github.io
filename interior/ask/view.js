/* 질문 봇 화면 (WO-904). 쪽을 미리 만들 때(Node)와 손님 휴대폰에서 같은 파일을 쓴다. 상태 s = { v 화면, n 회신, i 되묻기, text 적은 말, sel {회신: [고른 것, 고른 것]}, tab, top 가까운 셋, bar 막대 값, cv 계산 칸 값 {회신: {칸: 값}} } */
(function (root) {
  const A = '/interior/ask/', KAKAO = 'https://open.kakao.com/o/sb4IQUYi';
  const P = { back: 'M15 5l-7 7 7 7', up: 'M12 19V6M6 11l6-6 6 6', next: 'M9 5l7 7-7 7', copy: 'M9 9h10v11H9zM5 15V4h10', ok: 'M5 12.5l4.5 4.5L19 7.5' };
  const ic = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
  const esc = (t) => String(t).replace(/[<>&"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
  /* 줄 끝에 한 어절만 남지 않게: 끝 두 어절, 숫자와 단위, 한 글자 낱말을 붙임 */
  const nb = (t) => esc(t).replace(/법률 제/g, '법률\u00a0제').replace(/령 제(?=\d)/g, '령\u00a0제').replace(/칙 제(?=\d)/g, '칙\u00a0제').replace(/만 원/g, '만\u00a0원').replace(/(\d만?)~(?=\d)/g, '$1\u2060~\u2060').replace(/(\d[\d,.]*[^\s\d]{0,2}~\u2060?\d[\d,.]*만\u00a0원)([가-힣]+)/g, '$1\u2060$2').replace(/(\d) (개|장|명|곳|평|원|시간|일|번)/g, '$1\u00a0$2').replace(/(^| )(한|두|세|네|몇|여러|약|최대|최소|그|이|새|안|못|꼭|더|또|수|것|때|뒤|전|둘|다) (?=\S)/g, '$1$2\u00a0').replace(/ (수|것|때|뒤|줄|쪽|데|적) ?(있|없|이|에|마)/g, (m, a, b) => `\u00a0${a}${/^ \S+ /.test(m) ? '\u00a0' : ''}${b}`).replace(/ (\S{1,9})$/, '\u00a0$1');
  const say = (t) => t.split(/(?<=[.?!]」?) +(?!(?:하고|라고) )/).map((x) => x.trim()).filter(Boolean);
  const para = (t) => `<p>${nb(t)}</p>`;
  const D = () => root.ASK, Q = (n) => D().Q[n], url = (n) => `${A}${Q(n).s}/`;

  const thumb = (n) => Q(n).th ? `<img src="${A}img/t/${n}.webp" alt="" width="56" height="44" loading="lazy">` : '';
  /* 작은 사진은 셋 다 있고 서로 다를 때만: 한 줄에만 있거나 같은 사진이 되풀이되면 뺌 */
  const pic = (ns) => ns.every((n) => Q(n).th) && new Set(ns.map((n) => Q(n).th)).size === ns.length;
  const rows = (ns) => `<ul class="ls">${ns.map((n) => `<li><a href="${url(n)}" data-n="${n}"><span>${nb(Q(n).t)}</span>${pic(ns) ? thumb(n) : ''}</a></li>`).join('')}</ul>`;
  /* name을 달지 않음: 스크립트가 붙기 전에 보내도 적은 글이 주소에 실리지 않게 (WO-905) */
  const form = (s, small) => `<form class="as${small ? ' sm' : ''}" data-ask action="${A}"><input id="t" type="text" maxlength="200" value="${small ? '' : esc(s.text || '')}" placeholder="${small ? '다른 질문 적기' : '예) 천장에서 물이 떨어져요'}" aria-label="질문 적기" autocomplete="off" enterkeyhint="search"><button aria-label="물어보기">${ic('up')}</button></form>`;
  const btn = (t, a, c = '') => `<button type="button" class="bt ${c}" ${a}>${t}</button>`;
  const kakao = (c = '') => `<a class="bt ${c}" href="${KAKAO}" target="_blank" rel="noopener">카톡으로 물어보기</a>`;
  const src = (n) => `${/^(living_tile|ceil_cove|part_window)$/.test(n) ? '/interior/request/img/' : A + 'img/'}${n}.webp`;

  /* ---------- 내 요청서: 고른 버튼에서만 모임. 적은 말은 넣지 않음 */
  const home = (s) => { const o = [], jobs = new Set(); for (const n of s.seen || []) if (D().JOB[n] && ((s.sel[n] || []).some((k) => k != null) || s.put?.[n])) jobs.add(D().JOB[n]); for (const n of s.seen || []) (s.sel[n] || []).forEach((k, i) => { const q = Q(n).q[i]; if (k == null || k < 0 || !q || /모르겠|몰라요/.test(q.o[k][0])) return; const key = D().KEY[q.q] ?? q.q; if (!key) return; if (key === '공사') return jobs.add(q.o[k][0]); const e = o.find((x) => x[0] === key); const v = q.o[k][0].replace(/이에요$/, ''); if (e) e[1] = v; else o.push([key, v]); }); if (jobs.size) o.unshift(['공사', [...jobs].join(', ')]); if ((s.seen || []).includes(2) && s.bar?.[2]) o.push(['가게 넓이', `${s.bar[2]}평`]); for (const n of s.seen || []) { const c = Q(n).c?.f; if (c && F[c].q && s.cv?.[n]) o.push(F[c].q(vals(c, s.cv[n]))); } return o; };
  const homeList = (s) => `<dl class="hm">${home(s).map(([k, v]) => `<div><dt>${nb(k)}</dt><dd>${nb(v)}</dd></div>`).join('')}</dl>`;
  const letterReq = (s) => ['견적 요청드립니다.', ...(s.seen || []).map((n) => `궁금한 것: ${Q(n).t}`).slice(-2), ...home(s).map(([k, v]) => `${k.replace(/\?$/, '')}: ${v}`)].join('\n');

  const head = (s) => `<header class="hd">${s.v !== 'first' ? `<a class="bk" href="${A}" data-back aria-label="뒤로">${ic('back')}</a>` : ''}<a class="lg" href="/interior/" aria-label="빅씨랩 인테리어"></a><span class="dm">시연 중</span>${home(s).length && s.v !== 'req' ? `<button type="button" class="my" data-go="req">요청서 <b>${home(s).length}</b></button>` : ''}</header>`;
  const side = (s) => `<aside class="sd"><h2>견적 요청서</h2>${home(s).length ? homeList(s) + btn('견적 요청서 보기', 'data-go="req"') : `<p>${nb('질문하면서 고르신 내용이 여기에 모여요. 업체에 보낼 견적 요청서에 그대로 들어가요.')}</p>`}</aside>`;

  /* ---------- 회신 조각 */
  const stops = (s, n) => { const x = Q(n), L = []; if (x.no) L.push(x.no); for (const t of s.stop || []) if (!L.some((l) => t.k === 'elec' && /전기/.test(l) || t.k === 'gas' && /가스/.test(l) || t.k === 'wall' && /벽 철거/.test(l) || t.k === 'asb' && /석면/.test(l) || t.k === 'suit' && /소송|상담/.test(l))) L.push(t.t); return L.length ? `<div class="wn">${L.map(para).join('')}</div>` : ''; };
  const qa = (s, n, all) => Q(n).q.map((q, i) => {
    const k = (s.sel[n] || [])[i];
    if (all) return `<section class="qa"><h2>${nb(q.q)}</h2><dl>${q.o.map(([a, b]) => `<div><dt>${nb(a)}</dt><dd>${nb(b)}</dd></div>`).join('')}</dl></section>`;
    return `<section class="qa"><h2>${nb(q.q)}</h2>${n === 22 && i === 1 ? house(k) : ''}<div class="ch" role="group">${q.o.map(([a], j) => `<button type="button" data-pick="${i}:${j}" aria-pressed="${k === j}">${a}</button>`).join('')}</div>${k != null && k >= 0 ? `<div class="an2" role="status">${say(q.o[k][1]).length > 2 ? q.o[k][1].split(/(?<=[.?!]) (?=\S)/).map(para).join('') : para(q.o[k][1])}</div>` : ''}</section>`;
  }).join('');
  /* 누수: 집 그림에서 자리를 짚음. 핀 = 두 번째 되묻기의 버튼 */
  const PIN = [[0, 41.7, 28.4], [1, 71.5, 56.1], [2, 87.3, 26.7]];
  const house = (k) => `<div class="hs"><img src="${A}img/tall_all.webp" alt="위에서 본 33평 아파트" width="1030" height="1100" loading="lazy">${PIN.map(([j, x, y]) => `<button type="button" class="pn" data-pick="1:${j}" aria-pressed="${k === j}" style="left:${x}%;top:${y}%"><i>${['욕실', '거실', '창가'][j]}</i></button>`).join('')}</div>`;
  const pics = (n) => { const L = Q(n).p || []; return L.length ? `<div class="ps${L.length > 1 ? ' two' : ''}">${L.map(([f, t]) => `<figure><img src="${src(f)}" alt="${t}" loading="lazy"><figcaption>${nb(t)}</figcaption></figure>`).join('')}<p class="eg">예시 그림이에요</p></div>` : ''; };
  const won = (n) => Math.round(n).toLocaleString('ko-KR');
  const BAR = {
    shop: { l: '가게 넓이', u: '평', min: 5, max: 60, v: 10, out: (x) => [[`${x}평`, `${won(x * 42.9)}만~${won(x * 105)}만 원`]], p: '10평 가게로 계산한 금액(429만~1,050만 원)을 넓이에 맞춰 늘리고 줄인 대략 금액이에요. 바닥, 벽, 천장 마감과 칸막이만 들어 있어요. 철거, 전기, 주방 설비, 간판, 폐기물 처리, 부가세는 별도예요.' },
    curtain: { l: '레일 길이', u: 'm', min: 1, max: 6, step: .1, v: 3, out: (x) => [['홑주름', `${(x * 1.5).toFixed(1)}~${(x * 2).toFixed(1)}m`], ['겹주름', `${(x * 2).toFixed(1)}~${(x * 2.5).toFixed(1)}m`]], p: '주름을 잡은 커튼에 드는 천의 폭이에요.' },
    deposit: { l: '총공사비', u: '만 원', min: 100, max: 10000, step: 100, v: 2000, out: (x) => [['10%', `${won(x * .1)}만 원`], ['30%', `${won(x * .3)}만 원`], ['절반', `${won(x * .5)}만 원`]], p: '10%는 정부의 분쟁 해결 기준에서 공사 전에 손님이 그만둘 때 내는 위약금의 한도예요.' },
    light: { l: '방 넓이', u: '㎡', min: 6, max: 40, v: 24, out: (x) => [['필요한 밝기', `${won(x * 150)}lm`], ['500lm 조명이면', `${Math.ceil(x * 150 / 500)}개`], ['800lm 조명이면', `${Math.ceil(x * 150 / 800)}개`]], p: '넓이 × 150룩스로 계산한 값이에요. 벽 색과 천장 높이에 따라 더 필요할 수 있어요.' },
  };
  const barRows = (k, x) => BAR[k].out(x).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  /* ---------- 칸이 여럿인 계산 (WO-910). f = 칸: s 끄는 칸(L이 있으면 그 값들만), o 고르는 칸(m이면 여러 개). out = [[이름, 값, 굵게]], 아래 글 */
  const R2 = (x) => Math.round(x * 100) / 100, WALL = 2.3;
  /* 금액: 견적확인/계산.mjs의 범위와 같은 식. D().U = 단가표에서 옮긴 [재료, 노무, 경비, 하루량, 품셈 표]. 같은 표를 쓰는 줄은 날수를 더해 작은 공사 배수를 정함 */
  const hi = (m, l, e) => { const n = l * 1.175, g = e + (m + n) * .05 + n * .0457 + l * .03595 * 1.1314 + l * .0475 + (m + l) * .0311, a = (m + n + g) * .08; return m + n + g + a + (n + g + a) * .15; };
  const cost = (rows) => {
    const U = D().U, day = {}, lo = [], up = []; rows = rows.map(([n, L]) => [n, L.map(([c, q]) => [c, R2(q)]).filter((x) => x[1] > 0)]).filter((x) => x[1].length);
    for (const [, L] of rows) for (const [c, q] of L) day[U[c][4]] = (day[U[c][4]] || 0) + (U[c][3] ? q / U[c][3] : 0);
    for (const [, L] of rows) { let a = 0, b = 0; for (const [c, q] of L) { const [m, l, e, , k] = U[c], d = day[k], s = d > 0 && d < 1 ? Math.min(2, 1 / d) : 1; a += Math.round(Math.round((m + l + e) * .875) * q); b += Math.round(Math.round(hi(m, l * s, e * s) * 1.125) * q); } lo.push(a); up.push(b); }
    const sum = (L) => L.reduce((a, b) => a + b, 0), A = Math.floor(sum(lo) / 1e4), B = Math.ceil(sum(up) / 1e4);
    /* 줄을 더하면 합계와 꼭 맞게: 만 원 아래가 큰 줄부터 하나씩 올림 */
    const part = (L, T) => { const o = L.map((x) => Math.floor(x / 1e4)); let k = T - sum(o); const by = L.map((x, i) => [x / 1e4 % 1, i]).sort((x, y) => y[0] - x[0]); for (let j = 0; k > 0; j++, k--) o[by[j % by.length][1]]++; return o; };
    const a = part(lo, A), b = part(up, B); return { A, B, r: rows.map(([n], i) => [n, `${won(a[i])}만~${won(b[i])}만 원`]) };
  };
  const money = (rows, none) => { const c = cost(rows); return c.r.length ? [...c.r, ...(c.r.length > 1 ? [['모두 더하면', `${won(c.A)}만~${won(c.B)}만 원`, 1]] : [])] : [[none, '0원', 1]]; };
  /* 벽을 옆에서 자른 그림: 석고보드는 뒤가 비어서 앵커가 판 뒤에서 벌어지고, 콘크리트는 속까지 꽉 차 있음 */
  const WALLS = `<svg class="wl" viewBox="0 0 350 168" role="img" aria-label="석고보드 벽은 판 뒤가 비어 있고, 콘크리트 벽은 속까지 차 있어요"><g class="wa"><rect x="52" y="8" width="14" height="112"/><path d="M118 8v112" class="ln"/><rect x="196" y="8" width="108" height="112"/></g><g class="wb"><path d="M52 58h14l20-13v7l-13 9 13 9v7L66 64H52z"/><path d="M196 56h46l5 5-5 5h-46z"/></g><path d="M22 61h52M166 61h70" class="sc"/><path d="M22 53v16M166 53v16" class="sc"/><text x="69" y="143" text-anchor="middle">석고보드</text><text x="69" y="161" text-anchor="middle">판 뒤가 비어 있어요</text><text x="250" y="143" text-anchor="middle">콘크리트</text><text x="250" y="161" text-anchor="middle">속까지 차 있어요</text></svg>`;
  /* 제조사 상품 쪽에 적힌 소비전력(근거표 W줄). 제품마다 다름 */
  const WATT = [['드라이어', 1800], ['전기주전자', 2400], ['전자레인지', 1570], ['전기히터', 2000], ['인덕션 1구', 2000], ['다리미', 2200], ['밥솥', 1455], ['식기세척기', 1600], ['세탁기', 2100]], AMP = [15, 20, 30];
  const F = {
    bath: { f: [{ k: 'w', l: '욕실 가로', u: 'm', min: 1.2, max: 3.5, step: .1, v: 2.4 }, { k: 'd', l: '욕실 세로', u: 'm', min: 1, max: 3, step: .1, v: 1.6 }, { k: 'j', l: '할 공사', m: 1, o: ['타일 뜯기', '방수', '벽 타일', '바닥 타일'], v: [0, 1, 2, 3] }],
      out: (v) => { const p = 2 * (v.w + v.d), wall = R2(p * WALL - 1.68), fl = R2(v.w * v.d), on = (i) => v.j.includes(i); return { r: money([on(0) && ['타일 뜯기', [['X-08', wall + fl]]], on(1) && ['바닥과 벽 1.2m 방수', [['WP-04', fl], ['WP-04V', p * 1.2]]], on(2) && ['벽 타일과 줄눈', [['T-02', wall], ['T-06', wall]]], on(3) && ['바닥 타일과 줄눈', [['T-03', fl], ['T-07', fl]]]].filter(Boolean), '할 공사를 골라주세요') }; },
      p: ['변기, 세면대, 수전, 욕조, 천장, 환풍기, 조명, 문은 제품마다 금액이 달라서 넣지 않았어요. 폐기물 처리, 보양(덮어서 보호하기), 자재 운반, 부가세도 별도예요.', '높이 2.3m에 문 하나를 뺀 넓이로 계산했어요.'], q: (v) => ['욕실 크기', `${v.w}×${v.d}m`] },
    veranda: { f: [{ k: 'w', l: '베란다 길이', u: 'm', min: 2, max: 8, step: .1, v: 4 }, { k: 'd', l: '베란다 폭', u: 'm', min: .8, max: 2, step: .1, v: 1.3 }],
      out: (v) => { const fl = R2(v.w * v.d), wall = R2(2 * v.d * WALL + v.w * .9); return { r: money([['벽 단열재와 석고보드', [['W-06', wall], ['W-02', wall]]], ['천장 석고보드', [['C-02', fl]]], ['벽과 천장 도배', [['B-01', wall], ['B-02', fl]]], ['강마루', [['F-05', fl]]]]) }; },
      p: ['샷시, 난방 배관, 벽과 창 철거, 방화판, 벽틀, 천장 단열, 폐기물 처리, 보양, 자재 운반, 부가세는 별도예요. 이 공사들은 집마다 달라서 견적을 받아야 해요.', '양옆 벽(높이 2.3m)과 창 아래 벽(높이 0.9m)에 단열재를 넣는 것으로 계산했어요. 벽을 없애기 전에 구청과 관리사무소에 허가나 동의가 필요한지 먼저 물어보세요.'], q: (v) => ['베란다 크기', `${v.w}×${v.d}m`] },
    paper: { f: [{ k: 'c', l: '젖은 천장', u: '㎡', min: 0, max: 30, step: .5, v: 8 }, { k: 'w', l: '젖은 벽', u: '㎡', min: 0, max: 50, step: .5, v: 0 }, { k: 'b', l: '석고보드', o: ['그대로 둬요', '젖어서 바꿔요'], v: 0 }],
      out: (v) => ({ r: money([['벽지 뜯고 새 도배', [['X-06C', v.c], ['B-02', v.c], ['X-06', v.w], ['B-01', v.w]]], ...(v.b ? [['석고보드 뜯고 새로', [['X-02', v.c], ['C-02', v.c], ['X-01', v.w], ['W-02', v.w]]]] : [])], '젖은 넓이를 넣어주세요') }),
      p: ['누수 고치기, 벽 바탕 고르기, 곰팡이 없애기, 폐기물 처리, 보양, 자재 운반, 부가세는 별도예요. 작은 자리만 해도 하루치 인건비가 들 수 있어서 높은 쪽 금액이 커요.', '원인을 고치고 다 마른 뒤에 도배하세요. 벽지 무늬를 맞추려고 방 전체를 하면 그 넓이로 넣어보세요.'] },
    sign: { f: [{ k: 't', l: '간판 종류', o: ['벽에 붙이는 간판', '옆으로 튀어나온 간판'], v: 0 }, { k: 'w', l: '가로', u: 'm', min: .3, max: 15, step: .1, v: 4 }, { k: 'h', l: '세로', u: 'm', min: .3, max: 12, step: .1, v: .8 }, { k: 'y', l: '다는 층', o: ['1~3층', '4층 이상'], v: 0, if: (v) => !v.t }, { k: 'z', l: '간판 맨 위 높이', u: 'm', min: 2, max: 20, step: .1, v: 4, if: (v) => v.t }, { k: 'e', l: '네온이나 LED 불빛', o: ['없거나 덮여 있어요', '그대로 드러나요'], v: 0 }],
      out: (v) => { const a = R2(v.w * v.h), why = v.e ? '불빛이 드러나는 간판' : v.t ? (v.z >= 5 && a >= 1 ? '맨 위 5m 이상, 한 면 1㎡ 이상' : 0) : v.w >= 10 || v.h >= 10 ? '한 변 10m 이상' : 0, rep = why ? 0 : v.t ? (v.z < 5 ? '맨 위 높이 5m 미만' : '한 면 1㎡ 미만') : v.y ? '4층 이상' : a >= 5 ? '넓이 5㎡ 이상' : 0;
        return { r: [['간판 넓이', `${a}㎡`], ['해당하는 것', why || rep || '5㎡ 미만, 3층 이하'], ['구청에 할 일', why ? '허가받기' : rep ? '신고하기' : '조례 확인하기', 1]], a: why || rep ? '구청 광고물 담당에 이 크기를 말하고 필요한 서류를 물어보세요.' : '시행령에서 정한 신고 대상보다 작아요. 지역마다 기준이 더 엄격할 수 있으니 달기 전에 구청 광고물 담당에 물어보세요.' }; },
      p: ['옥외광고물법 시행령의 허가와 신고 기준으로 나눈 결과예요. 금액은 간판 업체에서 견적을 받아야 알 수 있어요.'], q: (v) => ['간판 크기', `${v.w}×${v.h}m`] },
    leak: { i: '수도꼭지와 세탁기, 정수기를 모두 잠그고 계량기 숫자를 적어두세요. 조금 있다 다시 보고 늘어난 만큼 넣으면 돼요.', f: [{ k: 'm', l: '지켜본 시간', u: '분', L: [5, 10, 15, 20, 30, 45, 60, 90, 120, 180, 240, 360, 480], v: 30 }, { k: 'l', l: '그동안 늘어난 양', u: 'L', L: [0, .1, .2, .3, .5, .7, 1, 1.5, 2, 3, 4, 5, 7, 10, 15, 20, 30, 50, 70, 100], v: 1 }],
      out: (v) => { const d = v.l * 1440 / v.m, m = d * 30 / 1000, n1 = (x) => x.toLocaleString('ko-KR', { maximumFractionDigits: 1 }); return v.l ? { r: [['하루에 빠지는 물', `${n1(d)}L`], ['한 달(30일)이면', `${n1(m)}㎥`], ['서울 요금으로 한 달', `${won(m * 1310)}원`, 1]], a: '모두 잠갔는데 늘었다면 이 숫자를 수도사업소(서울은 120)나 누수 업체에 말하고 봐 달라고 하세요.' } : { r: [[`${v.m}분 동안`, '늘지 않음', 1]], a: '아주 조금씩 빠지면 짧은 시간에는 안 보여요. 더 오래 지켜보고, 천장이나 벽이 젖어 있으면 그대로 관리사무소나 누수 업체에 물어보세요.' }; },
      p: ['계량기 숫자의 단위는 ㎥예요. 소수점 아래 셋째 자리(0.001㎥)가 1L예요.', '요금은 서울 가정용 2027년 단가(1㎥에 1,310원)로 계산했어요.'] },
    rail: { f: [{ k: 'w', l: '창 너비', u: 'm', min: .6, max: 6, step: .1, v: 2.4 }, { k: 's', l: '양옆으로 더 빼는 길이', u: 'cm', min: 0, max: 30, step: 5, v: 15 }, { k: 'g', l: '커튼과 레일 무게', u: 'kg', min: 1, max: 30, step: .5, v: 6 }, { k: 't', l: '벽', o: ['석고보드', '콘크리트', '모르겠어요'], v: 2 }],
      out: (v) => { const L = R2(v.w + v.s * 2 / 100), n = Math.max(2, Math.ceil(R2(L / 1.35)) + 1), g = v.g / n; return { r: [['레일 길이', `${L}m`], ['고정할 자리', `${n}곳`, 1], ['한 곳에 걸리는 무게', `${g.toFixed(1)}kg`]], a: [v.g * 1.4 / L > 5 ? '이케아 비드가 레일은 140cm에 5kg까지라 이 무게에는 못 써요. 더 튼튼한 레일을 골라 업체에 맡기세요.' : '커튼을 한쪽으로 몰면 그쪽에 무게가 몰려요. 레일과 앵커 포장에 적힌 무게보다 훨씬 가벼워야 해요.', '석고보드는 겉만 뚫으면 빠질 수 있어요. 석고보드용 앵커를 쓰고, 무거우면 업체에 맡기세요.', '콘크리트는 해머드릴로 뚫어요. 스위치와 콘센트 둘레는 피하세요.', '벽 종류를 모르면 뚫지 말고 철물점이나 업체에 벽 사진을 보여 주세요.'].filter((_, i) => !i || i === v.t + 1).join(' ') }; },
      p: ['고정할 자리는 이케아 비드가 레일의 벽 브래킷 간격(최대 135cm)으로 계산했어요. 다른 레일은 설명서의 간격을 따르세요.', '폭 145cm, 길이 250cm 암막커튼 두 장이 2.1kg인 제품도 있어요. 우리 집 커튼은 안고 체중계에 올라가서 몸무게를 빼면 돼요.'], q: (v) => ['창 너비', `${v.w}m`], g: WALLS },
    breaker: { f: [{ k: 'w', l: '내려갈 때 켜져 있던 기기', m: 1, o: WATT.map((x) => x[0]), v: [0, 1, 2] }, { k: 'a', l: '차단기에 적힌 숫자', o: AMP.map((x) => `${x}A`), v: 1 }],
      out: (v) => { const w = v.w.reduce((a, i) => a + WATT[i][1], 0), m = 220 * AMP[v.a]; return { r: [['켠 기기의 소비전력', `${won(w)}W`], [`${AMP[v.a]}A 차단기의 한도`, `${won(m)}W`], [w > m ? '한도보다' : '한도까지', w > m ? `${won(w - m)}W 넘음` : `${won(m - w)}W 남음`, 1]], a: `${w > m ? '같이 켜면 전기를 너무 많이 써서 내려갈 수 있어요. 나눠 켜고, 콘센트를 늘리려면 전기공사업체에 물어보세요.' : w > m * .8 ? '한도에 가까워요. 차단기 제조사는 한도의 80% 안에서 쓰라고 해요. 나눠 켜도 내려가면 전기공사업체를 부르세요.' : '이만큼 켰는데도 내려가면 누전이나 기기 고장일 수 있어요. 올리지 말고 전기공사업체를 부르세요.'} 전기안전 콜센터 1588-7500에도 물어볼 수 있어요.` }; },
      p: ['소비전력은 제조사가 적어 둔 제품 하나씩의 값이에요. 우리 집 기기는 뒷면이나 바닥에 적힌 W를 보세요.', '한도는 220V에 차단기의 암페어(A)를 곱한 값이에요. 차단기 하나에 다른 방의 콘센트도 물려 있을 수 있으니 켜진 기기를 모두 고르세요.'] },
  };
  const val = (f, x) => { if (f.o) return f.m ? (Array.isArray(x) ? x.filter((i) => f.o[i]) : f.v) : f.o[x] ? +x : f.v; x = x === '' || x == null ? NaN : +x; if (!Number.isFinite(x)) x = f.v; if (f.L) return f.L.reduce((a, b) => Math.abs(b - x) < Math.abs(a - x) ? b : a); return R2(Math.min(f.max, Math.max(f.min, x))); };
  const vals = (k, o = {}) => Object.fromEntries(F[k].f.map((f) => [f.k, val(f, o[f.k])]));
  const show = (f, x) => `${won1(x)}${f.u}`, won1 = (x) => x >= 1000 ? won(x) : x;
  const res = (k, v) => { const o = F[k].out(v); return `<dl class="pl">${o.r.map(([a, b, t]) => `<div${t ? ' class="t"' : ''}><dt>${nb(a)}</dt><dd>${b}</dd></div>`).join('')}</dl>${o.a ? `<p class="ax">${nb(o.a)}</p>` : ''}`; };
  const many = (s, n, c) => { const k = c.f, v = vals(k, s.cv?.[n]); return `<section class="ca mf"><h2>${nb(c.h)}</h2>${F[k].i ? `<p class="ex">${nb(F[k].i)}</p>` : ''}${F[k].f.map((f) => f.if && !f.if(v) ? '' : f.o ? `<div class="fl"><span id="f-${f.k}">${f.l}</span><div class="ch" role="group" aria-labelledby="f-${f.k}">${f.o.map((o, i) => `<button type="button" data-cv="${n}:${f.k}:${i}" aria-pressed="${f.m ? v[f.k].includes(i) : v[f.k] === i}">${nb(o)}</button>`).join('')}</div></div>` : `<div class="rg"><label><span>${f.l}</span><output>${show(f, v[f.k])}</output></label><input type="range" ${f.L ? `min="0" max="${f.L.length - 1}" step="1" value="${f.L.indexOf(v[f.k])}"` : `min="${f.min}" max="${f.max}" step="${f.step}" value="${v[f.k]}"`} data-cr="${n}:${f.k}" aria-label="${f.l}" aria-valuetext="${show(f, v[f.k])}"></div>`).join('')}<div class="co" aria-live="polite">${res(k, v)}</div>${F[k].g || ''}${F[k].p.map((t) => `<p class="ex">${nb(t)}</p>`).join('')}</section>`; };
  const calc = (s, n) => {
    const c = Q(n).c; if (!c) return '';
    if (c.f) return many(s, n, c);
    if (c.bar) { const b = BAR[c.bar], x = s.bar?.[n] ?? b.v; return `<section class="ca"><h2>${nb(c.h)}</h2><div class="rg"><label><span>${b.l}</span><output>${x >= 1000 ? won(x) : x}${b.u}</output></label><input type="range" min="${b.min}" max="${b.max}" step="${b.step || 1}" value="${x}" data-bar="${n}" aria-label="${b.l}"></div><dl class="pl">${barRows(c.bar, x)}</dl><p class="ex">${nb(b.p)}</p></section>`; }
    return `<section class="ca"><h2>${nb(c.h)}</h2>${c.two ? `<table class="cm"><tr><th></th>${c.two.map((t) => `<th>${nb(t)}</th>`).join('')}</tr>${c.r.map((r) => `<tr><th>${r[0]}</th>${r.slice(1).map((v) => `<td>${v}</td>`).join('')}</tr>`).join('')}</table>` : `<dl class="pl">${c.r.map(([a, b]) => `<div><dt>${nb(a)}</dt><dd>${b}</dd></div>`).join('')}</dl>`}${c.p ? `<p class="ex">${nb(c.p)}</p>` : ''}${c.m ? '<p class="ex">1평은 3.3㎡쯤이에요.</p>' : ''}</section>`;
  };
  const lists = (n) => (Q(n).l2 || []).map(([h, items]) => `<section class="li"><h2>${nb(h)}</h2><ul${items.every(([a, b]) => !b && a.length < 15) ? ' class="s2"' : ''}>${items.map(([a, b]) => `<li>${b ? `<b>${nb(a)}</b> <span>${nb(b)}</span>` : nb(a)}</li>`).join('')}</ul></section>`).join('');
  const docs = (n) => Q(n).f?.length ? `<section class="li"><h2>${Q(n).f.every((x) => /조회/.test(x[0])) ? '바로 확인하기' : '바로 쓰는 양식'}</h2><ul class="fo">${Q(n).f.map(([t, u]) => `<li><a href="${u}">${nb(t)}${ic('next')}</a></li>`).join('')}</ul></section>` : '';
  const WHEN = [' 하루 종일 젖어 있습니다.', ' 비가 올 때 젖습니다.', ' 윗집에서 물을 쓸 때 젖는 것 같습니다.'], WHERE = ['욕실 천장', '방이나 거실 천장', '창가 천장'];
  const letter = (s) => { const [a, b] = s.sel[22] || []; return `안녕하세요. ○동 ○호입니다.\n${WHERE[b] || '천장'}에 물 자국이 있습니다.${WHEN[a] || ''}\n윗집과 공용 배관을 확인해 주시기 바랍니다. 사진도 같이 보냅니다.`; };
  const letterBox = (s) => `<section class="lt"><h2>관리사무소에 보낼 글</h2><p>${letter(s).split('\n').map(nb).join('<br>')}</p>${btn(`${ic('copy')}<span>복사하기</span>`, 'data-copy="letter"', 'l')}</section>`;
  const source = (n) => { const x = Q(n); return `<details class="sr"><summary><span>근거</span><b>${nb(x.g.length ? `${D().S[x.g[0]][0]}${x.g.length > 1 ? ` 외 ${x.g.length - 1}건` : ''}` : '')}</b><i>${ic('next')}</i></summary><ul>${x.g.map((i) => { const [t, w, u] = D().S[i]; return `<li><a href="${u}" target="_blank" rel="noopener nofollow">${nb(t)}</a><small>${esc(w)}</small></li>`; }).join('')}</ul></details><p class="dy" data-end>확인한 날 ${D().DAY}</p>`; };
  const next = (s, n) => { const put = home(s).length ? '견적 요청서 보기' : '견적 요청서에 넣기', x = Q(n).x, own = x && !/request/.test(x[1]); return `<div class="ac">${own ? `<a class="bt" href="${x[2] ? url(x[2]) : x[1]}" ${x[2] ? `data-n="${x[2]}"` : ''}>${x[0]}</a>${btn(put, 'data-go="req"', 'l')}` : btn(put, 'data-go="req"')}</div>`; };

  const V = {
    first: (s) => `<div class="ct a1"><h1>인테리어, <br>무엇이 궁금하세요?</h1>${form(s)}<a class="go" href="${A}go/request/" data-send><span>견적 요청서 바로 만들기</span>${ic('next')}</a><div class="tb" role="tablist" aria-label="질문 갈래">${D().TAB.map(([k, t]) => `<button type="button" role="tab" data-tab="${k}" aria-selected="${s.tab === k}">${t}</button>`).join('')}</div>${rows(D().TAB.find((x) => x[0] === s.tab)[2])}<details class="al"><summary>질문 ${Object.keys(D().Q).length}개 모두 보기${ic('next')}</summary>${D().ALL.map(([t, ns]) => `<h2>${t}</h2><ul>${ns.map((n) => `<li><a href="${url(n)}" data-n="${n}">${nb(Q(n).t)}</a></li>`).join('')}</ul>`).join('')}</details><p class="dy">${nb('적은 질문은 저장하거나 보내지 않아요.')}</p></div>`,
    ask: (s) => { const q = Q(s.n).q[s.i], has = q.o.some((o) => /모르겠|몰라요/.test(o[0])); return `<div class="ct a2">${said(s)}<h1>${nb(q.q)}</h1><div class="op">${q.o.map(([a], j) => `<button type="button" data-a="${j}" aria-pressed="${(s.sel[s.n] || [])[s.i] === j}">${nb(a)}</button>`).join('')}${has ? '' : `<button type="button" data-a="-1">${nb('잘 모르겠어요')}</button>`}</div></div>`; },
    reply: (s) => { const x = Q(s.n), m = x.h && (x.h[(s.sel[s.n] || [])[0]] || x.h[x.h.length - 1]), [h, ...r] = m ? [s.n === 2 && s.bar[2] && s.bar[2] !== 10 ? `${s.bar[2]}평 가게는 마감만 ${BAR.shop.out(s.bar[2])[0][1]}쯤이에요` : m[0], m[1], x.l] : say(x.l); return `<article class="ct an">${form(s, true)}${said(s)}<h1>${nb(h.replace(/\.$/, ''))}</h1>${r.length ? `<p class="ld">${nb(r.join(' '))}</p>` : ''}${stops(s, s.n)}${x.c?.f ? calc(s, s.n) : ''}${qa(s, s.n, s.all)}<section class="bd">${x.b.map(para).join('')}</section>${s.n === 22 ? letterBox(s) : ''}${pics(s.n)}${x.c?.f ? '' : calc(s, s.n)}${lists(s.n)}${docs(s.n)}${source(s.n)}${next(s, s.n)}<section class="nq"><h2>같이 많이 묻는 질문</h2>${rows(x.r)}</section></article>`; },
    near: (s) => `<div class="ct an">${said(s)}<h1>${nb('어떤 질문에 가까우세요?')}</h1><p class="ld">${nb('하나를 고르면 바로 보여드릴게요.')}</p>${stopOnly(s)}${rows(s.top)}<div class="ac">${kakao('l')}${btn('다시 적기', 'data-go="first"', 'l')}</div></div>`,
    none: (s) => `<div class="ct an">${said(s)}<h1>${nb('꼭 맞는 글이 아직 없어요')}</h1><p class="ld">${nb('비슷한 질문을 먼저 보여드릴게요.')}</p>${stopOnly(s)}${rows(s.top)}<div class="ac">${kakao()}${btn('다시 적기', 'data-go="first"', 'l')}</div></div>`,
    off: (s) => `<div class="ct an">${said(s)}<h1>${nb('인테리어 질문을 적어주세요')}</h1><p class="ld">${nb('집이나 가게를 고칠 때 궁금한 것을 적으면 돼요.')}</p>${form({ text: '' })}<p class="sg">많이 묻는 질문</p>${rows([1, 22, 16])}</div>`,
    req: (s) => `<div class="ct rq"><h1>${nb(home(s).length ? `견적 요청서에 ${home(s).length}가지를 적었어요` : '견적 요청서를 만들어 보세요')}</h1><p class="ld">${nb('나머지를 채우고 저장해서 업체 두세 곳에 똑같이 보내세요.')}</p>${home(s).length ? homeList(s) : ''}<div class="ac"><a class="bt" href="${A}go/request/" data-send>이어서 적기</a>${home(s).length ? btn(`${ic('copy')}<span>고른 내용 복사하기</span>`, 'data-copy="req"', 'l') : ''}${btn('다른 질문 하기', 'data-go="first"', 'l')}</div><p class="dy">${nb('고른 내용은 이 기기에만 저장돼요.')}</p></div>`,
  };
  const said = (s) => { const t = s.text || (s.n ? Q(s.n).t : ''); return t ? `<p class="cr">${esc(t)}</p>` : ''; };
  const stopOnly = (s) => s.stop?.length ? `<div class="wn">${s.stop.map((x) => para(x.t)).join('')}</div>` : '';
  const page = (s) => `${head(s)}<div class="sc"><main>${V[s.v](s)}</main>${s.v === 'req' ? '' : side(s)}</div><p class="ts" role="status"></p>`;
  root.View = { page, home, letter, letterReq, barRows, BAR, F, vals, val, res, show, cost, A, url, ic, state: () => ({ v: 'first', n: 0, i: 0, text: '', sel: {}, seen: [], tab: 'cost', top: [], stop: [], bar: {}, cv: {} }) };
})(typeof window === 'undefined' ? globalThis : window);
