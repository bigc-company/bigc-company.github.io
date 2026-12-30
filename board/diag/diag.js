/* 네이버 · 구글 노출 진단 (WO-689). 상호 · 결과는 이 화면의 메모리에만 두고 어디에도 저장하지 않는다(주소 줄 · localStorage 포함).
   결과 화면(#r)에는 상품 단추를 두지 않는다 — API HUB 이용약관 7.3 ④ · 검색 특약 2.1
   제목 · 첫째 할 일 · 요약 줄은 지금 탭의 것만 말한다(9차). 구글에서 받은 것은 「Google Maps」 로고가 있는 카드나 줄 안에만 두고 네이버 것과 섞지 않는다. 다른 업체 이름과 자리는 받지도 보이지도 않는다 (오너 1682b). 받은 순서를 바꾸지 않는다 — Places API 정책 · Google Maps Platform 약관 3.2.3 */
(() => {
  const $ = (s) => document.querySelector(s), box = $('#dg'), BASE = new URL('../', document.currentScript.src).href;
  const API = $('meta[name=diag-api]').content;
  const WORDS = { 도배: ['도배', '벽지', '도배 시공', '인테리어'], 장판: ['장판', '바닥재', '데코타일', '인테리어'], 타일: ['타일', '욕실 타일', '줄눈', '인테리어'], '인테리어 필름': ['인테리어 필름', '시트지', '필름 시공', '인테리어'], '욕실 리모델링': ['욕실 리모델링', '화장실 리모델링', '욕실 공사', '인테리어'], '주방 리모델링': ['주방 리모델링', '싱크대 교체', '주방 공사', '인테리어'], 샷시: ['샷시', '샤시', '창호 교체', '인테리어'], '페인트 시공': ['페인트 시공', '외벽 도장', '인테리어', '리모델링'], 방수: ['방수', '누수 공사', '옥상 방수', '인테리어'], '전기 공사': ['전기 공사', '조명 교체', '콘센트 증설', '인테리어'], '설비 공사': ['설비 공사', '배관 교체', '보일러 교체', '인테리어'], '상가 인테리어': ['상가 인테리어', '매장 인테리어', '식당 인테리어', '인테리어'], '사무실 인테리어': ['사무실 인테리어', '사무실 리모델링', '인테리어', '리모델링'], '아파트 리모델링': ['아파트 리모델링', '아파트 인테리어', '올수리', '인테리어'] };
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
  const nb = (s) => esc(s).replace(/ /g, '\u00a0');
  const NUM = ' 한 두 세 네 다섯 여섯 일곱 여덟 아홉 열 열한 열두 열세 열네 열다섯 열여섯 열일곱 열여덟 열아홉 스무'.split(' ');
  const last = (s) => { const c = s.charCodeAt(s.length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 > 0; };
  const I = (p) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  const GO = I('<path d="m9 6 6 6-6 6"/>'), BACK = I('<path d="m15 6-6 6 6 6"/>'), OUT = I('<path d="M9 6h9v9M18 6 7 17"/>'), PIN = I('<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.4"/>');
  const back = (to, t) => `<a class="back" href="#${to}">${BACK}${t}</a>`;
  const url = (s) => (/^https?:\/\//i.test(s || '') ? esc(s) : '');

  let T = null, D = null, C = null, pick = '', tab = 'n', bad = '', busy = null, err = {}, trail = [''], done = new Set(), N = null;
  // C = 고를 가게(이름 · 업종 · 주소만). 고르면 그 가게로 다시 부른다
  // N = 시군구마다 지난 1년 아파트 매매 건수(deals.json, 국토교통부 실거래가). 네이버 · 구글에서 받은 것이 아니다 (WO-771)
  const F = { name: '', text: '', region: null, trade: null }; // 넣은 값. 화면을 닫으면 사라진다
  const label = (r) => (r.a === r.n ? r.n : `${r.a} ${r.n}`);

  // ── 순위 줄: 검색어 하나에 한 줄. 우리 가게 순위만 둔다 ──
  const ranks = (words, at, link) => `<ul class="rk">${words.map((w, k) => `<li>${link ? `<a class="kw" href="${link(w)}" target="_blank" rel="noopener noreferrer"><b>${esc(w)}</b><small>검색 결과 열기${OUT}</small></a>${at(k)}` : `<b>${esc(w)}</b><i aria-hidden="true"></i>`}</li>`).join('')}</ul>`;
  const no = (t, mu) => `<strong class="${mu ? 'mu' : 'out'}">${t}</strong>`;
  // 구글 표시: 공식 로고 그대로(높이 18, 어두운 바탕은 흰 로고). 이름은 번역하지 않는다
  const GM = '<span class="gm" translate="no"><span class="sr">Google Maps</span></span>';
  const TERMS = '<div class="mu tm"><p>이 화면에는 <span translate="no">Google\u00a0Maps</span>의 기능과 콘텐츠가 들어 있어, 쓰실 때 아래 두\u00a0가지가&nbsp;적용돼요.</p><a class="lnk" href="https://maps.google.com/help/terms_maps/" target="_blank" rel="noopener noreferrer" translate="no">Google\u00a0Maps 추가 서비스\u00a0약관</a><a class="lnk" href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" translate="no">Google 개인정보처리방침</a></div>';
  const words = () => { const r = F.region ? F.region.q : '우리 동네'; return WORDS[F.trade ? F.trade.q : '욕실 리모델링'].map((w) => `${r} ${w}`); };

  // ── 입력 ──
  const find = () => { const q = F.text.replace(/\s/g, ''); return q && T ? T.regions.filter((r) => (r.a + r.n).includes(q) || [...(r.gus || []), ...(r.old || [])].some((g) => g.replace(/\s/g, '').includes(q))) : []; };
  function hits() {
    const h = $('#hits'), show = F.text.trim() && !F.region && T; h.hidden = !show; if (!show) return;
    const m = find().slice(0, 12);
    h.innerHTML = m.length ? m.map((r) => `<button type="button" class="c" data-q="${esc(r.q)}">${esc(label(r))}</button>`).join('') : '<p>맞는 시군구가 없어요. 구나 시 이름으로 찾아&nbsp;주세요.</p>';
  }
  // WO-896: 지도 자리의 시도(소개판과 같은 자리). 누르면 그 시도의 시군구가 아래에 나온다
  const POS = ['인천', '서울', '경기', '강원', '충남', '세종', '충북', '경북', '전북', '대전', '대구', '울산', '광주', '전남', '경남', '부산', '제주'], WIDE = ['상가', '사무실', '집 전체'];
  let area = '';
  function map() {
    const at = F.region ? F.region.a : area, s = $('#sg');
    $('#mp').innerHTML = POS.map((n) => `<button type="button" class="ar" data-m="${n}" aria-pressed="${at === n}">${n}</button>`).join('');
    s.hidden = !area || !!F.region; s.innerHTML = s.hidden ? '' : T.regions.filter((r) => r.a === area).map((r) => `<button type="button" class="c" data-q="${esc(r.q)}">${esc(r.n)}</button>`).join('');
  }
  const preview = () => { const p = $('#pv'); if (p) p.innerHTML = ranks(words()); };
  const chips = () => { const first = (t) => WIDE.includes(t.n); $('#tr').innerHTML = [...T.trades.filter(first), ...T.trades.filter((t) => !first(t))].map((t) => `<button type="button" class="c" data-t="${esc(t.n)}" aria-pressed="${F.trade === t}">${nb(t.n)}</button>`).join(''); };
  const er = (k) => `<p class="er" id="e-${k}"${err[k] ? '' : ' hidden'}>${err[k] || ''}</p>`;
  function input() {
    box.className = 'w dg inp';
    box.innerHTML = `<div class="in"><h1 tabindex="-1">네이버와 구글에서 우리\u00a0가게가 보일까요?</h1><p class="ld">지역과 공종을 붙인 검색어 네\u00a0가지로 5위 안에 있는지 한\u00a0화면에서&nbsp;봐요.</p>
<form class="card fm" novalidate><div class="fd1"><label for="nm">상호</label><input class="tx1" id="nm" maxlength="30" autocomplete="off" enterkeyhint="next" placeholder="네이버에 등록된 이름" value="${esc(F.name)}" aria-describedby="e-name">${er('name')}</div>
<div class="fd1"><label for="rg">지역</label><input class="tx1" id="rg" type="search" autocomplete="off" enterkeyhint="done" placeholder="시군구 찾기 (예: 마포)" value="${esc(F.text)}" aria-describedby="e-region"><div class="hits" id="hits" hidden></div><div class="map nm" id="mp"></div><div class="hits sg" id="sg" hidden></div>${er('region')}</div>
<fieldset class="fd1"><legend>공종</legend><div class="grid k" id="tr"></div>${er('trade')}</fieldset>
<button class="b k big">우리 가게 순위 확인하기</button></form><p class="mu">가입과 연락처 없이 바로 볼 수 있어요. 상호는 네이버와 구글에 검색어로만 보내고, 결과는 저장하지&nbsp;않아요.</p>${TERMS}</div><aside class="card pv"><h2>네이버와 구글에서 이 순위를 봐요</h2><div id="pv"></div></aside>`;
    if (T) { chips(); map(); } preview(); hits();
  }
  function check() {
    err = {};
    if (!F.region && find().length === 1) { F.region = find()[0]; F.text = label(F.region); }
    if (F.name.replace(/<\/?b>/gi, '').replace(/&(lt|gt|quot|#39|#x27|apos|amp);/g, ' ').normalize('NFKC').replace(/\(주\)|\(유\)|주식회사|유한회사/g, '').replace(/[^0-9A-Za-z가-힣]/g, '').length < 2) err.name = '상호를 두 글자 이상 넣어&nbsp;주세요.';
    if (!F.region) err.region = F.text ? '아래에서 시군구를 골라&nbsp;주세요.' : '지역을 넣어&nbsp;주세요.';
    if (!F.trade) err.trade = '공종을 하나 골라&nbsp;주세요.';
    for (const k of ['name', 'region', 'trade']) { const e = $('#e-' + k); e.hidden = !err[k]; e.innerHTML = err[k] || ''; }
    $('#nm').setAttribute('aria-invalid', !!err.name); $('#rg').setAttribute('aria-invalid', !!err.region); $('#rg').value = F.text; hits(); if (T) map();
    const f = err.name ? $('#nm') : err.region ? $('#rg') : err.trade ? $('#tr button') : null;
    if (f) { f.focus(); $('#say').textContent = Object.values(err)[0].replace('&nbsp;', ' '); }
    return !f;
  }

  // ── 부르기 ──
  async function run(id = '') {
    busy?.abort(); const me = busy = new AbortController(); let late = false; D = null; pick = id; if (!id) C = null; tab = 'n'; bad = ''; done.clear();
    go('w');
    const slow = setTimeout(() => { const e = $('#slow'); if (e) e.textContent = '네이버가 평소보다 늦어요. 조금만 더 기다려\u00a0주세요.'; }, 5000), stop = setTimeout(() => { late = true; me.abort(); }, 20000);
    try {
      if (!API) throw new Error('no address');
      const res = await fetch(API, { method: 'POST', body: JSON.stringify({ name: F.name, region: F.region.q, trade: F.trade.q, pick }), signal: me.signal, cache: 'no-store', credentials: 'omit', referrerPolicy: 'origin' });
      if (!res.ok) { bad = res.status === 429 ? 'many' : res.status === 400 || res.status === 413 ? 'input' : 'down'; } else {
        const j = await res.json();
        if (Array.isArray(j.choose) && j.choose.length) C = j.choose; else if ([j.shops, j.counts, j.words].every(Array.isArray) && j.date && j.region) { D = j; D.common = !!D.blog?.skip; if (D.common) D.blog = null; } else bad = 'down';
      }
    } catch { if (me.signal.aborted && !late) return; bad = navigator.onLine === false ? 'off' : 'down'; } finally { clearTimeout(slow); clearTimeout(stop); }
    if (busy !== me) return; busy = null;
    go(bad ? 'e' : !D ? 'p' : D.shops.length ? 'r' : 'z', true);
  }

  // ── 결과에서 셈하기 (받은 것만) ──
  const mine = () => D.shops[0];
  const day = (s) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8)) / 864e5;
  const ago = (s) => day(D.date) - day(s);
  const md = (s) => (s.slice(0, 4) === D.date.slice(0, 4) ? `${+s.slice(5, 7)}월\u00a0${+s.slice(8)}일` : `${+s.slice(0, 4)}년\u00a0${+s.slice(5, 7)}월`); // 지난해 글은 달까지만
  const agoT = (n) => (n <= 0 ? '오늘' : n < 365 ? `${n}일\u00a0전` : `${Math.floor(n / 365)}년\u00a0넘음`);
  const general = (w) => ['인테리어', '리모델링'].includes(w.slice(D.region.length + 1));
  // 빠진 검색어: 결과가 있는데 우리가 없는 것만, 공종에 맞는 말 먼저, 그 안에서 많이 찾는 말 먼저
  const out = (k) => { const n = D.counts[k]; return !n ? '결과\u00a0없음' : n < 5 ? `나온\u00a0${n}곳에\u00a0없음` : '5위\u00a0밖'; };
  const missing = () => D.words.map((w, k) => ({ w, k, term: w.slice(D.region.length + 1), tag: out(k) })).filter(({ k }) => !mine().ranks[k] && D.counts[k]).sort((a, b) => general(a.w) - general(b.w) || (D.demand ? (D.demand[b.k] ?? 0) - (D.demand[a.k] ?? 0) : 0));
  // 구글 탭: 구글에서 받은 자리로만 고른다. 네이버 검색어 비율은 섞지 않는다
  const top5 = (n) => n > 0 && n < 6;
  const gMissing = () => D.words.map((w, k) => ({ w, k, term: w.slice(D.region.length + 1) })).filter(({ k }) => !top5(mine().google.ranks[k]) && D.google.counts[k]).sort((a, b) => general(a.w) - general(b.w));
  const gAim = () => { const g = D.google && mine().google; return !g ? 'down' : !g.ranks ? (g.found ? 'two' : 'none') : gMissing().length ? 'word' : 'keep'; };
  // 순서 설명: 두 갈래가 섞였을 때와 한 갈래일 때가 다르다. 많이 찾는 말은 지역을 뺀 전국 비율이고 횟수가 아니다
  const order = (ms, demand) => {
    const gen = ms.filter((x) => general(x.w)).length, own = ms.length - gen, many = demand && Math.max(gen, own) > 1, by = '지역\u00a0이름을 빼고, 이\u00a0넷\u00a0중 최근\u00a01년 전국에서 많이\u00a0찾는\u00a0말';
    if (gen && own) return `먼저 챙길 것은 공종에 맞는 검색어부터 골랐어요. ${many ? `그\u00a0안에서는 ${by}이 먼저예요. ` : ''}`;
    return many ? `먼저 챙길 것은 ${by}부터 골랐어요. ` : '';
  };
  const old = () => D.blog && (!D.blog.last || (D.blog.sure && ago(D.blog.last.date) > 60)); // 두 달 넘게 글이 없거나 찾지 못함. 더 최근 글이 있을 수 있으면 넣지 않는다
  const aim = () => (missing().length ? 'word' : old() ? 'blog' : 'keep');
  const work = () => (F.trade.n === '집 전체' ? '리모델링' : F.trade.n);
  // 지역 한 줄: 자료에 있는 건수만 그대로. 없거나 0이면 줄을 두지 않고, 집 공사가 아닌 상가 · 사무실에도 두지 않는다
  const town = () => { const v = ['상가', '사무실'].includes(F.trade.n) ? 0 : N?.d?.[`${F.region.a} ${F.region.n}`]; return v > 0 ? `<p class="fst tw"><span>지난\u00a01년 ${nb(F.region.q.includes(' ') ? label(F.region) : F.region.n)} 아파트\u00a0매매</span> <b>${v.toLocaleString('ko')}건</b><small>국토교통부 실거래가\u00a0신고\u00a0기준, ${nb(N.from)}\u2060~\u2060${nb(N.to)}, 취소된\u00a0계약\u00a0제외</small></p>` : ''; };
  const who = () => `<div class="who"><b>${esc(D && D.shops.length ? mine().name : F.name)}</b><span>${nb(label(F.region))}</span><span>${nb(F.trade.n)}</span></div>`;

  const V = {};
  V.r = () => {
    const m = mine(), all = D.counts.reduce((n, c) => n + c, 0), us = m.ranks.filter(Boolean).length, a = aim(), miss = missing(), gt = tab === 'g';
    // 한 검색어에 우리 순위는 하나뿐이라 검색어 네 가지로 말한다
    const our = '우리\u00a0가게가 5위', say = (t, n) => (n === 4 ? `${t} 네\u00a0검색어 모두 ${our}\u00a0안이에요` : n ? `${t} 네\u00a0검색어 중 ${NUM[n]}\u00a0개에서 ${our}\u00a0안이에요` : `${t} 네\u00a0검색어 모두 ${our}\u00a0밖이에요`);
    // 점수를 지어내지 않고 센 값만: 5위 안 검색어 · 블로그 글 · 가장 최근 글
    const g = D.blog, none = '<span aria-hidden="true">–</span><span class="sr">확인하지 못했어요</span>';
    // 등급 낱말은 5위 안 검색어 수로만 정한다. 규칙은 화면 맨 아래에 적는다
    const word = (n) => (n === 4 ? '잘 보여요' : n > 1 ? '절반쯤 보여요' : '잘 안 보여요'), tone = (n) => (n === 4 ? '' : n > 1 ? ' class="mid"' : ' class="low"');
    const spot = (n) => ['5위 안 검색어', `${n}<small> / 4</small><span class="gb" aria-hidden="true">${[0, 1, 2, 3].map((i) => `<i${i < n ? ' class="on"' : ''}></i>`).join('')}</span>`, `<b${tone(n)}>${nb(word(n))}</b>`, tone(n)];
    const row = (cs) => `<dl class="fx">${cs.map(([t, v, d, c]) => `<div${c || ''}><dt>${nb(t)}</dt><dd>${v}</dd>${d ? `<dd class="d">${d}</dd>` : ''}</div>`).join('')}</dl>`;
    const nav = row([all ? spot(us) : ['5위 안 검색어', none, '지역 결과\u00a0없음'],
      ['블로그 글', g ? `${g.near}개${g.more && g.near ? '<small>\u00a0넘음</small>' : ''}` : none, g ? '상호, 지역 적힌\u00a0글' : D.common ? '상호가 흔한\u00a0말' : '불러오지 못함'],
      [g?.last && !g.sure ? '찾은 글 중 최근' : '가장 최근 글', g && !g.near ? '없음' : g?.last ? agoT(ago(g.last.date)).replace(/\u00a0넘음$/, '<small>$&</small>') : none, g?.near && g.last ? (url(g.last.link) ? `<a class="pl" href="${url(g.last.link)}" target="_blank" rel="noopener noreferrer">${md(g.last.date)}\u00a0글${OUT}</a>` : `${md(g.last.date)}\u00a0글`) : '']]);
    // 구글: 우리 가게를 찾았을 때만 숫자를 둔다. 순위 · 별점 · 리뷰 수는 받은 값 그대로
    const G = D.google && m.google, hit = G?.ranks ? G : null, gus = hit ? hit.ranks.filter(top5).length : 0, gAll = D.google?.counts?.some(Boolean), map = url(hit?.link);
    const lost = !G ? '잠시 뒤 다시 확인해&nbsp;주세요.' : G.found ? '어느 곳이 우리 가게인지 가리지&nbsp;못했어요.' : '간판 이름과 구글에 등록된 이름이 다르면 나오지&nbsp;않아요.';
    // 구글이 함께 보이라고 준 제3자 표시: 구글 칸마다
    const by = (D.google?.credits || []).map((c) => (url(c.link) ? `<a href="${url(c.link)}" target="_blank" rel="noopener noreferrer">${esc(c.name)}</a>` : esc(c.name))).join(', '), credit = by && `<p class="mu cr">자료 제공: ${by}</p>`;
    const naver = `${ranks(D.words, (k) => (m.ranks[k] ? `<strong>${m.ranks[k]}<small>위</small></strong>` : no(out(k), !D.counts[k])), (w) => 'https://search.naver.com/search.naver?' + esc(new URLSearchParams({ query: w })))}${nav}${all ? '<p class="mu">네이버 지역 검색은 5곳까지만 보여\u00a0줘요.</p>' : ''}`;
    // 구글: 5위까지는 순위, 그 뒤는 몇 곳 중 몇 번째인지
    const gn = (k) => D.google.counts[k], gAt = (k) => { const n = hit.ranks[k]; return !n ? no(gn(k) ? `${gn(k)}곳\u00a0안에\u00a0없음` : '결과\u00a0없음', !gn(k)) : n < 6 ? `<strong>${n}<small>위</small></strong>` : `<strong><small>${gn(k)}곳\u00a0중\u00a0</small>${n}<small>번째</small></strong>`; };
    const goo = `${G ? `<div class="rh">${GM}${map ? `<a class="ul" href="${map}" target="_blank" rel="noopener noreferrer">지도에서 보기</a>` : ''}</div>` : ''}${hit ? `${hit.sure ? '' : '<p class="mu">상호로 찾은 곳이에요. 우리 가게가 맞는지 지도에서 확인해&nbsp;주세요.</p>'}${ranks(D.words, gAt, (w) => 'https://www.google.com/maps/search/?' + esc(new URLSearchParams({ api: 1, query: w })))}${row([gAll ? spot(gus) : ['5위 안 검색어', none, '결과\u00a0없음'], ['별점', hit.rating ? `${hit.rating.toFixed(1)}<small> / 5</small>` : '없음', hit.rating ? '리뷰 평균' : ''], ['리뷰', `${hit.reviews.toLocaleString('ko')}개`, '구글 지도']])}` : `<p>${lost}</p>`}${credit}`;
    // 급한 정도 묶음: 검색어 넷 + 블로그 글 = 다섯. 결과가 없거나 가장 최근 글인지 모르면 어느 쪽에도 넣지 않고 따로 적는다
    const todo = miss.length + (old() ? 1 : 0), good = us + (g?.last && g.sure && !old() ? 1 : 0), dim = 5 - todo - good;
    const count = (t, n, d, off) => `<p class="sum">${t}<b>${n}</b></span><span>이미 괜찮은 것 <b>${d}</b></span>${off ? `<span>확인하지 못한 것 <b>${off}</b></span>` : ''}`;
    // 구글 탭은 검색어 넷만 나눈다. 카드 밖이라 구글 로고를 한 번 더 둔다
    const ga = gAim(), gm = ga === 'word' ? gMissing() : [], logo = `<span class="gl">${GM}</span>`;
    const sum = !gt ? `${count('<span>네이버에서 먼저 챙길 것 ', todo, good, dim)}<span>이 진단이 보지 않는 것 <b>사진, 네이버\u00a0리뷰, 소개\u00a0글</b></span></p>` : !G ? '' : `${hit ? count(`${logo}<span>먼저 챙길 것 `, gm.length, gus, 4 - gm.length - gus) : '<p class="sum">'}<span>이 진단이 보지 않는 것 <b>사진, 리뷰\u00a0내용, 소개\u00a0글</b></span></p>`;
    const h1 = !gt ? (all ? say('네이버', us) : '네이버에는 네\u00a0검색어 모두 지역 결과가&nbsp;없어요') : !G ? '구글 결과를 지금 불러오지&nbsp;못했어요' : !hit ? (G.found ? `구글에 비슷한 이름이 ${G.found}곳&nbsp;있어요` : '구글에서 이\u00a0지역의 같은\u00a0상호를 찾지&nbsp;못했어요') : gAll ? say('구글', gus) : '구글에는 네\u00a0검색어 모두 결과가&nbsp;없어요';
    const rule = '5위 안 검색어가 네\u00a0개면 「잘\u00a0보여요」, 두세\u00a0개면 「절반쯤\u00a0보여요」, 한\u00a0개나 0개면 「잘\u00a0안\u00a0보여요」로 적어요. ';
    const how = !gt ? `네이버 검색 API로 확인했어요. ${all ? rule : ''}${a === 'word' ? order(miss, D.demand) : ''}네이버 앱에서는 순서가 다를 수 있어요. 블로그 글은 제목과 요약에 상호와 지역이 함께 적힌 것만 봐요. 다른 분이 쓴 글도 들어&nbsp;있어요.` : `구글 Places API로 확인했어요. ${gAll && hit ? rule : ''}${order(gm)}구글은 받은 순서 그대로, 많으면 20곳까지 봤어요. 볼 때마다 순서가 달라질 수&nbsp;있어요.`;
    const board = `<div class="bo"><div class="tb" role="group" aria-label="순위를 볼 곳">${[['n', '네이버'], ['g', '구글']].map(([k, t]) => `<button type="button" data-g="${k}" aria-pressed="${tab === k}">${t}</button>`).join('')}</div>
<div class="pa" id="tn"${tab === 'n' ? '' : ' hidden'}>${naver}</div><div class="pa" id="tg"${tab === 'g' ? '' : ' hidden'}>${goo}</div></div>`;
    const first = gt ? { word: gm[0] && nb(gm[0].w), none: '구글\u00a0지도에 우리\u00a0가게\u00a0올리기', two: '구글\u00a0지도에서 우리\u00a0가게\u00a0확인하기', keep: '공사 전후 사진\u00a0올리기' }[ga] : a === 'word' ? nb(miss[0].w) : `${esc(work())} 현장 글 한&nbsp;편${a === 'keep' ? '&nbsp;더' : ''}`;
    box.className = 'w dg res';
    // 틀은 Semrush 예시 결과: 큰 제목, 카드 하나(상호 + 우리 순위 + 세 칸), 검은 단추 하나 (오너 1675b · 1682b)
    box.innerHTML = `${back('', '다시 넣기')}<section class="hero"><p class="at">${D.date.split('-').map(Number).join('. ')}. ${esc(D.at)} ${!gt ? '네이버에서 가져옴' : G ? '구글에서 가져옴' : '확인함'}</p><h1 tabindex="-1">${h1}</h1>
<div class="shop">${PIN}<b title="${esc(m.name)}">${esc(m.name)}</b><p>${[m.category?.split('>').at(-1), m.address].filter(Boolean).map(esc).join('\u00a0· ')}</p><a class="ul" href="#${C ? 'p' : 'z'}">다른 가게예요</a>${board}</div>
${gt && !G ? '<button type="button" class="b k big" id="re">다시 확인하기</button>' : `<p class="fst"><span>${(gt ? ga : a) === 'keep' ? '이어서 할 일' : `${gt ? '구글' : '네이버'}에서 먼저 챙길 것`}</span> <b>${first}</b></p><a class="b k big" href="#f">할 일 보기</a>${town()}`}</section>${sum}${gt && !G ? '' : `<details class="src"><summary>어떻게 확인했나요</summary><p class="mu">${how}</p>${gt && hit ? '<p class="mu">별점과 리뷰는 구글이 사실인지 확인한 내용이 아니고, 가짜로 밝혀진 리뷰는 구글이&nbsp;지워요.</p>' : ''}</details>`}${TERMS}`;
  };
  // 상품 단추가 있는 화면 — 네이버에서 받은 순위 · 개수 · 날짜 · 목록을 두지 않는다
  V.f = () => {
    const gt = tab === 'g' && gAim() !== 'down', a = aim(), k = work(), ws = a === 'word' ? missing() : [{ w: D.words[0], term: D.words[0].slice(D.region.length + 1) }], q = (t) => `「${nb(t)}」`;
    const post = [`${esc(k)} 현장 글 ${ws.length > 1 ? '검색어마다 한&nbsp;편씩' : '한&nbsp;편'} 올리기`, `제목에 ${ws.length > 1 ? '검색어와' : q(ws[0].w) + (last(ws[0].w) ? '과' : '와')} 상호를 같이 적고, 공사\u00a0전과\u00a0뒤\u00a0사진을 나란히 넣어요.${ws.length > 1 ? ' 검색어마다 다른 현장으로 쓰면&nbsp;좋아요.' : ''}`, ws.map((x, i) => `<div class="cp"><p><span>바로 쓰는 제목${ws.length > 1 ? ` ${i + 1}` : ''}</span><q>${esc(x.w)}${general(x.w) && !x.w.includes(work()) ? ` ${esc(work())}` : ''} 전후 사진, ${esc(mine().name)}</q></p><button type="button" data-cp>복사</button></div>`).join('')];
    const place = [`스마트플레이스 소개 글에 ${ws.length > 1 ? '검색어' : q(ws[0].w)} 넣기`, `${ws.map((x) => q(x.w)).join(', ')}\u2060${last(ws.at(-1).w) ? '이' : '가'} 소개 글에 있는지 보고, 없으면 적어 넣어요. 업종이 맞게 골라져 있는지도 함께&nbsp;봐요.`, ''];
    const ask = ['공사 마친 고객님께 후기 부탁하기', '준공 날 사진 한&nbsp;장과 한&nbsp;줄 후기를 부탁해&nbsp;보세요.', ''];
    // 구글에서 상호를 찾지 못했을 때만 한 줄 더
    const reg = D.google && mine().google?.found === 0 ? [['구글 지도에도 우리 가게 올리기', '간판 이름으로 찾아보고, 없으면 구글 비즈니스 프로필에 올려요. 무료로 올릴 수&nbsp;있어요.', '']] : [];
    let [h, l] = a === 'word' ? [`${q(ws[0].w)} 검색어를 먼저&nbsp;챙겨요`, '이 검색어가 우리 가게 소개 글과 블로그 글 제목에 들어 있는지부터&nbsp;봐요.'] : a === 'blog' ? [`${esc(k)} 현장 글 한&nbsp;편이 먼저예요`, '상호를 찾아본 손님에게 요즘 끝낸 현장부터 보여&nbsp;주세요.'] : [`${esc(k)} 현장 글을 이어서 올려요`, '새로 찾는 손님에게 요즘 끝낸 현장을 보여&nbsp;주세요.'];
    let list = [...(a === 'word' ? [place, post, ask] : [post, place, ask]), ...reg];
    // 구글 할 일: 구글이 지역 순위 안내에 적은 것(정보 채우기 · 사진 · 리뷰)만. 대가를 건 리뷰는 구글이 금지
    if (gt) {
      const ga = gAim(), gw = ga === 'word' ? gMissing() : [{ w: D.words[0], term: D.words[0].slice(D.region.length + 1) }];
      const svc = ['구글 비즈니스 프로필 업종과 서비스 채우기', `업종이 맞게 골라져 있는지 봐요. 서비스\u00a0칸이 있으면 ${gw.map((x) => q(x.term)).join(', ')}\u2060${last(gw.at(-1).term) ? '을' : '를'} 적어요. 주소와 영업시간도 함께&nbsp;봐요.`, ''];
      const pic = ['공사 전후 사진 올리기', '요즘 끝낸 현장의 공사\u00a0전과\u00a0뒤\u00a0사진을 구글 프로필에&nbsp;올려요.', ''];
      const rev = ['공사 마친 고객님께 구글 리뷰 부탁하기', '프로필의 리뷰 링크를 준공 날 보내 보세요. 할인이나 선물은 구글 규정에 걸리니 말로만 부탁해&nbsp;주세요.', ''];
      [h, l, list] = {
        word: () => [`${q(gw[0].w)} 검색어를 먼저&nbsp;챙겨요`, '이 일이 우리 구글 프로필에 적혀 있는지부터&nbsp;봐요.', [svc, pic, rev]],
        none: () => ['구글 지도에 우리 가게부터&nbsp;올려요', '간판 이름으로 먼저 찾아보고, 없으면 새로&nbsp;올려요.', [['구글 비즈니스 프로필 만들기', '무료로 올릴 수 있어요. 상호, 주소, 전화번호, 영업시간을&nbsp;적어요.', ''], svc, pic, rev]],
        two: () => ['구글 지도에서 우리 가게부터&nbsp;확인해요', '비슷한 이름 가운데 어느 곳이 우리 가게인지&nbsp;봐요.', [['주소와 전화번호 맞추기', '지도에서 우리 가게를 열어 지금 쓰는 주소와 전화번호가 적혀 있는지&nbsp;봐요.', ''], svc, pic, rev]],
        keep: () => ['공사 사진을 이어서 올려요', '새로 찾는 손님에게 요즘 끝낸 현장을 보여&nbsp;주세요.', [pic, rev, svc]],
      }[ga]();
    }
    box.className = 'w dg fix';
    box.innerHTML = `${back('r', '결과로')}${who()}<h1 tabindex="-1">${h}</h1><p class="ld">${l}</p><ol class="card do">${list.map(([t, p, x], i) => `<li><u>${i + 1}</u><div><b>${t}</b><p>${p}</p>${x}<button type="button" class="c dn" data-dn="${(gt ? 'g' : 'n') + i}" aria-pressed="${done.has((gt ? 'g' : 'n') + i)}" aria-label="${i + 1}번 했어요">했어요</button></div></li>`).join('')}</ol><p class="mu">${gt ? '고친' : '글을 올린'} 뒤 다시 확인하면 순위가 바뀌었는지 볼 수 있어요. 「했어요」 표시는 이 화면을 닫으면&nbsp;지워져요.</p>
<section class="buy"><h2>전후 사진을 모았다면</h2><div class="bg"><a class="p" href="../?${esc(new URLSearchParams({ r: label(F.region), k: F.trade.n }))}"><b>${esc(F.region.n)} 입찰과 문의&nbsp;글</b><span>우리 지역에 올라온 일감을 소개판에서 골라&nbsp;봐요.</span><em>보기${GO}</em></a>
<a class="p" href="../../#ask"><b>업체 홈페이지</b><span>모은 현장 사진과 연락처를 한&nbsp;주소에 담아 손님에게 보여&nbsp;줘요.</span><em>문의하기${GO}</em></a></div></section>`;
  };
  V.p = () => {
    box.className = 'w dg nar';
    box.innerHTML = `${back('', '다시 넣기')}<h1 tabindex="-1">${C.length > 1 ? '어느 가게인가요?' : '이 가게가 맞나요?'}</h1><p class="ld">${nb(label(F.region))}에 같거나 비슷한 이름이 ${NUM[C.length]}&nbsp;곳 있어요. ${C.length > 1 ? '고르면' : '맞으면 눌러&nbsp;주세요.'} 순위를 확인해&nbsp;드려요.</p><ul class="rows">${C.map((s, i) => `<li><button type="button" class="r" data-s="${i}"><b>${esc(s.name)}</b>${s.category ? `<p>${esc(s.category.split('>').at(-1))}</p>` : ''}<p>${esc(s.address)}</p></button></li>`).join('')}</ul><a class="lnk" href="#z">여기에 없어요${GO}</a>`;
  };
  V.z = () => {
    box.className = 'w dg nar';
    const none = !!D && !D.shops.length && !C;
    box.innerHTML = `${back('', '다시 넣기')}<h1 tabindex="-1">${none ? '지역 검색에서 상호를 찾지&nbsp;못했어요' : '네이버에 적힌 이름으로 다시 찾아&nbsp;볼까요?'}</h1><p class="ld">네이버에 등록된 이름이나 지역이 다르면 나오지 않아요. 두&nbsp;가지를 확인해&nbsp;주세요.</p><ol class="card do"><li><u>1</u><div><b>네이버에 적힌 이름 그대로 넣기</b><p>간판 이름과 네이버에 적힌 이름이 다를 수&nbsp;있어요.</p></div></li><li><u>2</u><div><b>등록 전이면 스마트플레이스에 올리기</b><p>무료로 올릴 수 있어요. 올리고 나서 다시 확인해&nbsp;보세요.</p></div></li></ol><a class="b k big" href="#">이름 고쳐서 다시 확인하기</a>`;
  };
  V.w = () => {
    box.className = 'w dg res wt';
    box.innerHTML = `${back('', '다시 넣기')}${who()}<h1 tabindex="-1">네이버와 구글에서 순위를 확인하고&nbsp;있어요</h1><p class="ld" id="slow">검색어 네&nbsp;가지와 블로그 글을 함께&nbsp;봐요.</p><section class="card">${ranks(words())}</section>`;
  };
  V.e = () => {
    const [h, l] = bad === 'many' ? ['지금은 볼 수 있는 횟수가 찼어요', '짧은 사이에 여러 번 확인했거나 오늘 몫이 다 찼어요. 1분\u00a0뒤에 다시 눌러 주세요. 그래도 같으면 내일 다시 열려요.'] : bad === 'off' ? ['인터넷 연결이 끊겨 있어요', '연결을 확인하고 다시 눌러 주세요. 넣은 내용은 그대로 있어요.'] : bad === 'input' ? ['상호를 다시 확인해 주세요', '네이버에 등록된 이름 그대로, 두 글자부터 서른 글자까지 넣어 주세요.'] : ['결과를 받지 못했어요', '잠시 뒤 다시 눌러 주세요. 넣은 내용은 그대로 있어요.'];
    box.className = 'w dg nar';
    box.innerHTML = `${back('', '다시 넣기')}${who()}<h1 tabindex="-1">${h}</h1><p class="ld">${l.replace(/ (\S+)$/, '\u00a0$1')}</p>${bad === 'input' ? '<a class="b k big" href="#">상호 고치기</a>' : '<button type="button" class="b k big" id="re">다시 확인하기</button>'}`;
  };

  // ── 화면 바꾸기: 주소 줄에는 화면 이름만 남는다 ──
  function go(h, replace) { if (replace) { history.replaceState(null, '', '#' + h); trail[trail.length - 1] = h; view(); } else if (location.hash.slice(1) === h) view(); else location.hash = h; }
  const titled = (h = 'r') => { document.title = `${h ? $('#dg h1').textContent.replace(/\u00a0/g, ' ') : '내 가게 네이버, 구글 노출 진단'} · 빅씨랩`; };
  function view(ev) {
    let h = location.hash.slice(1);
    if (ev) { if (trail.at(-2) === h) trail.pop(); else if (trail.at(-1) !== h) trail.push(h); }
    if (h !== 'w' && busy) { busy.abort(); busy = null; }
    const need = h === 'w' ? busy : h === 'e' ? bad && F.region : h === '' ? true : h === 'p' ? C : h === 'z' ? D || C : D && V[h] && D.shops.length;
    if (!need) { h = ''; history.replaceState(null, '', location.pathname + location.search); trail = ['']; }
    if (!h) input(); else V[h]();
    titled(h);
    if (ev || h) { scrollTo(0, 0); $('#dg h1').focus({ preventScroll: true }); }
  }
  addEventListener('hashchange', view);
  box.addEventListener('submit', (e) => { e.preventDefault(); if (check()) run(); });
  box.addEventListener('input', (e) => { if (e.target.id === 'nm' || e.target.id === 'rg') D = C = null; if (e.target.id === 'nm') F.name = e.target.value.trim(); if (e.target.id === 'rg') { F.text = e.target.value; F.region = null; area = ''; if (T) map(); hits(); preview(); } });
  document.addEventListener('click', async (e) => {
    const l = e.target.closest('#dg a.back, #dg .shop>a.ul'); // 바로 앞 화면이면 폰의 뒤로 단추와 같은 길로
    if (l && !e.ctrlKey && !e.metaKey && trail.at(-2) === l.getAttribute('href').slice(1)) { e.preventDefault(); history.back(); return; }
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'thm') { const d = document.documentElement, k = d.dataset.theme ? d.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches; d.dataset.theme = k ? 'light' : 'dark'; try { localStorage.setItem('int-theme', d.dataset.theme); } catch { /* private window */ } return; }
    if (b.dataset.q || b.dataset.t || b.dataset.m) D = C = null; // 넣은 값을 바꾸면 앞 결과로 돌아가지 않는다
    if (b.dataset.m) { const n = b.dataset.m, rs = T.regions.filter((r) => r.a === n); area = area === n && !F.region ? '' : n; F.region = rs.length === 1 && area ? rs[0] : null; F.text = $('#rg').value = F.region ? label(F.region) : ''; if (F.region) { $('#e-region').hidden = true; $('#rg').removeAttribute('aria-invalid'); } hits(); map(); preview(); $(`[data-m="${n}"]`).focus({ preventScroll: true }); if (!$('#sg').hidden) $('#sg').scrollIntoView({ block: 'nearest' }); return; }
    if (b.dataset.q) { F.region = T.regions.find((r) => r.q === b.dataset.q); F.text = $('#rg').value = label(F.region); area = ''; hits(); map(); preview(); $('#e-region').hidden = true; $('#rg').removeAttribute('aria-invalid'); $('#rg').focus({ preventScroll: true }); } else if (b.dataset.t) { F.trade = T.trades.find((t) => t.n === b.dataset.t); chips(); preview(); $('#e-trade').hidden = true; $(`[data-t="${F.trade.n}"]`).focus({ preventScroll: true }); } else if (b.dataset.s) { const id = C[+b.dataset.s].id; if (D && pick === id) go('r'); else run(id); } else if (b.id === 're') { const k = tab; run(pick); tab = k; }
    else if (b.dataset.g) { if (tab === b.dataset.g) return; tab = b.dataset.g; const y = b.getBoundingClientRect().top, o = $('.src')?.open; V.r(); titled(); const n = $(`[data-g=${tab}]`); if (o && $('.src')) $('.src').open = true; scrollBy(0, n.getBoundingClientRect().top - y); n.focus({ preventScroll: true }); $('#say').textContent = $('#dg h1').textContent; }
    else if (b.dataset.dn) { const n = b.dataset.dn; done.has(n) ? done.delete(n) : done.add(n); b.setAttribute('aria-pressed', done.has(n)); }
    else if (b.dataset.cp !== undefined) { const tt = b.parentElement.querySelector('q'); let ok = true; try { await navigator.clipboard.writeText(tt.textContent); } catch { ok = false; const r = document.createRange(); r.selectNodeContents(tt); getSelection().removeAllRanges(); getSelection().addRange(r); } b.textContent = ok ? '복사했어요' : '길게 눌러 복사'; $('#say').textContent = b.textContent; }
  });

  view();
  fetch(BASE + 'deals.json').then((r) => (r.ok ? r.json() : null)).then((j) => { N = j; }).catch(() => { /* 없으면 그 한 줄만 빠진다 */ });
  fetch(BASE + 'areas.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((j) => {
    T = j;
    // 소개판에서 고른 지역 · 공종이 하나씩이면 채워 둔다 (읽기만)
    try { const p = JSON.parse(localStorage.getItem('bigc-board')) || {}; if (p.r?.length === 1) { const r = T.regions.find((x) => [label(x), `${x.a} ${x.n}`].includes(p.r[0])); if (r) { F.region = r; F.text = label(r); } } if (p.k?.length === 1) F.trade = T.trades.find((t) => t.n === p.k[0]) || null; } catch { /* nothing saved */ }
    if (!location.hash.slice(1)) { const a = document.activeElement?.id; input(); if (a === 'nm' || a === 'rg') $('#' + a).focus(); }
  }).catch(() => { const e = $('#e-region'); if (e) { e.hidden = false; e.textContent = '지역을 불러오지 못했어요. 화면을 새로 고쳐\u00a0주세요.'; } });
})();
