/* 질문 봇 화면 (WO-904). 쪽을 미리 만들 때(Node)와 손님 휴대폰에서 같은 파일을 쓴다. 상태 s = { v 화면, n 회신, i 되묻기, text 적은 말, sel {회신: [고른 것, 고른 것]}, tab, top 가까운 셋, bar 막대 값 } */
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
  const home = (s) => { const o = [], jobs = new Set(); for (const n of s.seen || []) if (D().JOB[n] && ((s.sel[n] || []).some((k) => k != null) || s.put?.[n])) jobs.add(D().JOB[n]); for (const n of s.seen || []) (s.sel[n] || []).forEach((k, i) => { const q = Q(n).q[i]; if (k == null || k < 0 || !q || /모르겠|몰라요/.test(q.o[k][0])) return; const key = D().KEY[q.q] ?? q.q; if (!key) return; if (key === '공사') return jobs.add(q.o[k][0]); const e = o.find((x) => x[0] === key); const v = q.o[k][0].replace(/이에요$/, ''); if (e) e[1] = v; else o.push([key, v]); }); if (jobs.size) o.unshift(['공사', [...jobs].join(', ')]); if ((s.seen || []).includes(2) && s.bar?.[2]) o.push(['가게 넓이', `${s.bar[2]}평`]); return o; };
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
  const calc = (s, n) => {
    const c = Q(n).c; if (!c) return '';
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
    reply: (s) => { const x = Q(s.n), m = x.h && (x.h[(s.sel[s.n] || [])[0]] || x.h[x.h.length - 1]), [h, ...r] = m ? [s.n === 2 && s.bar[2] && s.bar[2] !== 10 ? `${s.bar[2]}평 가게는 마감만 ${BAR.shop.out(s.bar[2])[0][1]}쯤이에요` : m[0], m[1], x.l] : say(x.l); return `<article class="ct an">${form(s, true)}${said(s)}<h1>${nb(h.replace(/\.$/, ''))}</h1>${r.length ? `<p class="ld">${nb(r.join(' '))}</p>` : ''}${stops(s, s.n)}${qa(s, s.n, s.all)}<section class="bd">${x.b.map(para).join('')}</section>${s.n === 22 ? letterBox(s) : ''}${pics(s.n)}${calc(s, s.n)}${lists(s.n)}${docs(s.n)}${source(s.n)}${next(s, s.n)}<section class="nq"><h2>같이 많이 묻는 질문</h2>${rows(x.r)}</section></article>`; },
    near: (s) => `<div class="ct an">${said(s)}<h1>${nb('어떤 질문에 가까우세요?')}</h1><p class="ld">${nb('하나를 고르면 바로 보여드릴게요.')}</p>${stopOnly(s)}${rows(s.top)}<div class="ac">${kakao('l')}${btn('다시 적기', 'data-go="first"', 'l')}</div></div>`,
    none: (s) => `<div class="ct an">${said(s)}<h1>${nb('꼭 맞는 글이 아직 없어요')}</h1><p class="ld">${nb('비슷한 질문을 먼저 보여드릴게요.')}</p>${stopOnly(s)}${rows(s.top)}<div class="ac">${kakao()}${btn('다시 적기', 'data-go="first"', 'l')}</div></div>`,
    off: (s) => `<div class="ct an">${said(s)}<h1>${nb('인테리어 질문을 적어주세요')}</h1><p class="ld">${nb('집이나 가게를 고칠 때 궁금한 것을 적으면 돼요.')}</p>${form({ text: '' })}<p class="sg">많이 묻는 질문</p>${rows([1, 22, 16])}</div>`,
    req: (s) => `<div class="ct rq"><h1>${nb(home(s).length ? `견적 요청서에 ${home(s).length}가지를 적었어요` : '견적 요청서를 만들어 보세요')}</h1><p class="ld">${nb('나머지를 채우고 저장해서 업체 두세 곳에 똑같이 보내세요.')}</p>${home(s).length ? homeList(s) : ''}<div class="ac"><a class="bt" href="${A}go/request/" data-send>이어서 적기</a>${home(s).length ? btn(`${ic('copy')}<span>고른 내용 복사하기</span>`, 'data-copy="req"', 'l') : ''}${btn('다른 질문 하기', 'data-go="first"', 'l')}</div><p class="dy">${nb('고른 내용은 이 기기에만 저장돼요.')}</p></div>`,
  };
  const said = (s) => { const t = s.text || (s.n ? Q(s.n).t : ''); return t ? `<p class="cr">${esc(t)}</p>` : ''; };
  const stopOnly = (s) => s.stop?.length ? `<div class="wn">${s.stop.map((x) => para(x.t)).join('')}</div>` : '';
  const page = (s) => `${head(s)}<div class="sc"><main>${V[s.v](s)}</main>${s.v === 'req' ? '' : side(s)}</div><p class="ts" role="status"></p>`;
  root.View = { page, home, letter, letterReq, barRows, BAR, A, url, ic, state: () => ({ v: 'first', n: 0, i: 0, text: '', sel: {}, seen: [], tab: 'cost', top: [], stop: [], bar: {} }) };
})(typeof window === 'undefined' ? globalThis : window);
