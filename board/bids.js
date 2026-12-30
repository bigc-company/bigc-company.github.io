/* 소개판 입찰 (WO-662): reads the app's public notice file (the cloud job refreshes it) and keeps what fits the choice */
(() => {
  const B = window.BOARD, $ = (s) => document.querySelector(s), { esc } = B;
  const day = (t) => Math.floor((t + 9 * 36e5) / 864e5), p2 = (n) => String(n).padStart(2, '0');
  const when = (iso) => { const d = new Date(Date.parse(iso) + 9 * 36e5); return `${d.getUTCMonth() + 1}.${d.getUTCDate()}(${'일월화수목금토'[d.getUTCDay()]}) ${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}`; };
  const won = (n) => { const m = [n.basePrice, n.estPrice].find((x) => x >= 1e6); if (!m) return '금액은 원문 확인'; const man = Math.round(m / 1e4), e = Math.floor(man / 1e4), r = man % 1e4; return `${e ? e + '억' : ''}${e && r ? ' ' : ''}${r ? r.toLocaleString('ko-KR') + '만' : ''} 원`; };
  const STEP = 30;
  let T, feed, wide = false, nFit = STEP, nRest = STEP;

  const good = (x) => (Number.isFinite(Date.parse(x)) ? x : ''), dueIso = (n) => good(n.closeAt) || good(n.openAt);

  /** '전남광주통합특별시 동구' -> [{a:'광주',s:'동구'}]; a 시도 alone may stand for two areas */
  function places(txt) {
    let [sido, sgg = ''] = String(txt || '').trim().split(/\s+/);
    const o = T.old[`${sido} ${sgg}`] || T.old[sido]; if (o) { const w = o.split(' '); sido = w[0]; sgg = w[1] || sgg; }
    const as = T.areas.filter((x) => x.sido === sido).map((x) => x.n);
    if (!sgg) return as.map((a) => ({ a, s: '' }));
    const hit = as.filter((a) => T.regions.some((r) => r.a === a && r.n === sgg));
    return (hit.length ? hit : as).map((a) => ({ a, s: hit.length ? sgg : '' }));
  }
  /** who may bid (참가 가능 지역); without it, where the work is */
  const fitsPlace = (n, r) => !r.length || (n.regions?.length ? n.regions : [n.site]).flatMap(places).some((p) => r.some((x) => { const [a, s] = x.split(' '); return a === p.a && (!s || !p.s || s === p.s); }));
  /** work inside a picked 시군구 comes first */
  const isNear = (n, r) => places(n.site).some((p) => p.s && r.includes(`${p.a} ${p.s}`));
  const tradesOf = (n) => T.trades.filter((t) => t.bid.some((w) => n.title.includes(w))).map((t) => t.n);
  /** WO-896: open notices of each area, and of all under '' (the same rule as the list) */
  const perArea = () => { const now = Date.now(), live = feed.notices.filter((n) => (Date.parse(dueIso(n)) || Infinity) > now); return Object.fromEntries(['', ...T.areas.map((x) => x.n)].map((a) => [a, live.filter((n) => fitsPlace(n, a ? [a] : [])).length])); };
  function split() {
    const { r, k } = B.get(), now = Date.now(), end = (n) => Date.parse(dueIso(n)) || Infinity;
    const near = feed.notices.filter((n) => end(n) > now && fitsPlace(n, r)).sort((x, y) => isNear(y, r) - isNear(x, r) || end(x) - end(y));
    if (!k.length) return { fit: near, rest: [] };
    return { fit: near.filter((n) => tradesOf(n).some((t) => k.includes(t))), rest: near.filter((n) => !tradesOf(n).length) };
  }
  function row(n) {
    const iso = dueIso(n), d = iso ? day(Date.parse(iso)) - day(Date.now()) : null, ok = /^https?:\/\//i.test(n.url || '');
    const due = iso ? `<span class="${d <= 3 ? 'soon' : ''}">${good(n.closeAt) ? '마감' : '개찰'} ${when(iso)}${d === 0 ? ' 오늘' : ` D-${d}`}</span>` : '<span>마감은 원문 확인</span>';
    // some feeds only give the address of the whole list, not of the notice
    const all = /bidList\.do$|nuri\.g2b\.go\.kr\/?$/.test(n.url || '') ? `<p class="fd">${esc(n.src)}에서 공고명으로 찾아&nbsp;주세요.</p>` : '';
    const t = `<b>${esc(n.title)}</b><p>${esc(n.org)}\u00a0· ${esc(n.site || '현장은 원문 확인')}</p><p class="m">${due}<span>${won(n)}</span></p>${all}`;
    return `<li>${ok ? `<a class="r" href="${esc(n.url)}" target="_blank" rel="noopener noreferrer">${t}</a>` : `<div class="r">${t}</div>`}</li>`;
  }
  function draw() {
    if (!T || !feed) return;
    const { fit, rest } = split();
    if ($('#n-bid')) $('#n-bid').textContent = `${fit.length || rest.length}건`;
    if (!fit.length && rest.length && $('.gosum')) $('.gosum').textContent = `공종이 제목에 없는 공고 ${rest.length}건이\u00a0있어요`;
    const box = $('#bids'); if (!box) return;
    const at = good(feed.meta?.checkedAt) || good(feed.meta?.made); $('#checked').textContent = at ? `${good(feed.meta.checkedAt) ? '마지막 확인' : '공고 받은 때'} ${when(at)}` : '';
    const { r, k } = B.get(), gu = r.some((x) => x.includes(' '));
    $('#who').hidden = !gu; const all = wide || !fit.length;
    const more = (id, left) => (left > 0 ? `<button type="button" class="more" id="${id}">더 보기 (${left}건 남음)</button>` : '');
    const ul = (xs) => `<ul class="rows">${xs.map(row).join('')}</ul>`;
    const none = k.length ? `제목에 ${k.join(', ')} 공사라고 적힌 공고가 지금은&nbsp;없어요.${rest.length ? ' 공종이 제목에 없는 공고를 보여&nbsp;드려요.' : ''}` : '고른 지역의 공고가 지금은&nbsp;없어요.';
    box.innerHTML = (fit.length ? ul(fit.slice(0, nFit)) + more('more-fit', fit.length - nFit) : `<p class="empty">${none}</p>`)
      + (!rest.length ? '' : all ? `<h2 class="h">공종이 제목에 없는 공고 ${rest.length}건</h2>${ul(rest.slice(0, nRest))}${more('more-rest', rest.length - nRest)}` : `<button type="button" class="more" id="wide">공종이 제목에 없는 공고 ${rest.length}건 보기</button>`);
  }
  document.addEventListener('click', ({ target: { id } }) => { if (id === 'wide') wide = true; else if (id === 'more-fit') nFit += STEP; else if (id === 'more-rest') nRest += STEP; else return; draw(); });
  document.addEventListener('board:change', draw);
  Promise.all([B.ready, fetch(B.base + '../interior/app/bids/latest.json', { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })])
    .then(([t, f]) => { T = t; feed = { ...f, notices: Array.isArray(f.notices) ? f.notices : [] }; B.counts?.(perArea()); draw(); })
    .catch(() => { if ($('#bids')) $('#bids').innerHTML = '<p class="empty">공고를 불러오지 못했어요. 잠시 뒤 다시 열어&nbsp;주세요.</p>'; });
})();
