/* 소개판 고르기 (WO-662). Later pieces add their own file and use window.BOARD:
   BOARD.ready (Promise of areas.json) · BOARD.get() -> {r:['서울 마포구','경기'],k:['욕실']} · event 'board:change' on document
   · event 'board:view' {detail:'home'|'daum'|'naver'} · #daum is the box for the 다음 글 list (WO-669 replaces fake.json) */
(() => {
  const $ = (s) => document.querySelector(s), KEY = 'bigc-board', BASE = document.currentScript.src.replace(/[^/]*$/, '');
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
  const strs = (x) => (Array.isArray(x) ? x.filter((v) => typeof v === 'string') : []);
  const list = (s) => (s || '').split(',').map((x) => x.trim()).filter(Boolean);
  // WO-896: the areas as they lie on the map, four to a row (north on top); 전국 fills the row of 제주
  const POS = ['인천', '서울', '경기', '강원', '충남', '세종', '충북', '경북', '전북', '대전', '대구', '울산', '광주', '전남', '경남', '부산', '제주'];
  const WIDE = ['상가', '사무실', '집 전체']; // the first row of trades
  let N = null; // {서울: open notices, ..., '': all} once bids.js has read them
  let T, homeY = 0, inApp = false, pick = { r: [], k: [] }, open = '';
  try { const j = JSON.parse(localStorage.getItem(KEY)) || {}; pick = { r: strs(j.r), k: strs(j.k) }; } catch { /* nothing saved */ }
  // an address with ?r=서울,경기 수원시&k=욕실 shows that choice without touching the saved one
  const url = new URLSearchParams(location.search);
  if (url.has('r') || url.has('k')) pick = { r: list(url.get('r')), k: list(url.get('k')) };

  const has = (k, v) => pick[k].includes(v);
  const names = (a) => (a.length > 2 ? `${a.slice(0, 2).join(', ')} 외 ${a.length - 2}` : a.join(', '));
  const query = () => { const p = []; if (pick.r.length) p.push('r=' + encodeURIComponent(pick.r.join(','))); if (pick.k.length) p.push('k=' + encodeURIComponent(pick.k.join(','))); return p.length ? '?' + p.join('&') : ''; };
  const save = () => { if (location.search) history.replaceState(null, '', location.pathname + location.hash); try { localStorage.setItem(KEY, JSON.stringify(pick)); } catch { /* private window */ } };
  function toggle(k, v) {
    if (has(k, v)) pick[k] = pick[k].filter((x) => x !== v);
    else {
      if (k === 'r') { const a = v.split(' ')[0]; pick.r = pick.r.filter((x) => (v === a ? x.split(' ')[0] !== a : x !== a)); } // 「서울 전체」 and 「서울 마포구」 replace each other
      pick[k] = [...pick[k], v];
    }
    save(); draw();
  }
  const one = (a) => T.regions.filter((x) => x.a === a).length === 1; // 세종: the area is its only 시군구
  const chip = (v, label, k = 'r') => `<button type="button" class="c" data-${k}="${esc(v)}" aria-pressed="${has(k, v)}">${esc(label)}</button>`;

  function draw() {
    document.querySelectorAll('[data-sum]').forEach((e) => { e.textContent = `${names(pick.r) || '전국'} · ${names(pick.k) || '모든 공종'}`.replace(/ · /, '\u00a0· '); });
    const go = $('#go-bid'); if (go) go.href = BASE + 'bids/' + query();
    if ($('#home')) {
      $('#clr-r').hidden = !pick.r.length; $('#clr-k').hidden = !pick.k.length;
      $('#pk-r').innerHTML = pick.r.map((v) => `<button type="button" class="x" data-r="${esc(v)}" aria-label="${esc(v)} 빼기">${esc(v)}<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17"/></svg></button>`).join('');
      map();
      const sub = $('#sgg'); sub.hidden = !open;
      if (open) sub.innerHTML = `<p>${open} 시군구, 여러 곳 고를 수 있어요</p><div>${chip(open, open + ' 전체')}${T.regions.filter((x) => x.a === open).map((x) => chip(`${x.a} ${x.n}`, x.n)).join('')}</div>`;
      const first = (t) => WIDE.includes(t.n);
      $('#trades').innerHTML = [...T.trades.filter(first), ...T.trades.filter((t) => !first(t))].map((t) => chip(t.n, t.n, 'k')).join('') + `<button type="button" class="c" id="all-k" aria-pressed="${!pick.k.length}">모두</button>`;
      hits();
    }
    document.dispatchEvent(new CustomEvent('board:change'));
  }
  function map() {
    const top = N && Math.max(1, ...POS.map((n) => N[n])), num = (v) => (N ? `<small>${v}건</small>` : '');
    $('#lg-r').hidden = !N; $('#sum-r').hidden = !N;
    $('#areas').innerHTML = POS.map((n) => { const c = pick.r.filter((x) => x.split(' ')[0] === n).length;
      return `<button type="button" class="ar${c ? ' has' : N && !N[n] ? ' no' : ''}" data-a="${n}" aria-expanded="${open === n}"${N && N[n] ? ` style="--h:${Math.round(6 + 34 * Math.sqrt(N[n] / top))}%"` : ''}><span>${n}${c && !has('r', n) ? `<em>${c}</em>` : ''}</span>${num(N?.[n])}</button>`; }).join('')
      + `<button type="button" class="ar wide" id="all-r" aria-pressed="${!pick.r.length}"><span>전국</span>${num(N?.[''])}</button>`;
  }
  function hits() {
    const q = $('#q').value.replace(/\s/g, ''), box = $('#hits'); box.hidden = !q; if (!q) return;
    const m = T.regions.map((x) => ({ x, gu: (x.gus || []).concat(x.old || []).find((g) => g.replace(/\s/g, '').includes(q)) })).filter(({ x, gu }) => gu || (x.a + x.n).includes(q)).slice(0, 12);
    box.innerHTML = m.length ? m.map(({ x, gu }) => chip(one(x.a) ? x.a : `${x.a} ${x.n}`, `${x.a} ${x.n}${gu && !x.n.includes(q) ? ` (${gu})` : ''}`)).join('') : '<p>맞는 시군구가 없어요. 아래에서 큰 지역을 눌러&nbsp;보세요.</p>';
  }
  function view(e) {
    const v = { '#daum': 'daum', '#naver': 'naver' }[location.hash] || 'home';
    if (!$('#home')) return;
    if (!$('#home').hidden && v !== 'home') { homeY = lastY; inApp = !!e; } // e: came here from the pick screen, not by address
    $('#home').hidden = v !== 'home'; $('#v-daum').hidden = v !== 'daum'; $('#v-naver').hidden = v !== 'naver';
    for (const n of ['daum', 'naver']) n === v ? $('#go-' + n).setAttribute('aria-current', 'page') : $('#go-' + n).removeAttribute('aria-current');
    scrollTo(0, v === 'home' ? homeY : 0); document.dispatchEvent(new CustomEvent('board:view', { detail: v }));
    if (v === 'daum' && !$('#daum').childElementCount) fetch(BASE + 'fake.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(({ items }) => {
      $('#daum').innerHTML = `<p class="empty">화면을 보여 드리는 예시 글이에요. 실제 다음 글은 준비&nbsp;중이에요.</p><ul class="rows">${items.map((x) => `<li><div class="r"><b>${esc(x.title)}</b><p>${esc(x.src)}\u00a0· ${x.min < 60 ? x.min + '분' : Math.floor(x.min / 60) + '시간'}\u00a0전</p></div></li>`).join('')}</ul>`;
    }).catch(() => { $('#daum').innerHTML = '<p class="empty">글을 불러오지 못했어요. 잠시 뒤 다시 열어&nbsp;주세요.</p>'; });
  }
  // 「고르기로」 goes back in history when the pick screen is the page before, so the phone's back button does not return here
  const flag = (v) => { try { if (v === undefined) return sessionStorage.getItem('board-home') === '1'; sessionStorage.setItem('board-home', v ? '1' : ''); } catch { return false; } };
  let lastY = 0; addEventListener('scroll', () => { if ($('#home') && !$('#home').hidden) lastY = scrollY; }, { passive: true });
  document.addEventListener('click', (e) => {
    const l = e.target.closest('a'), plain = !e.ctrlKey && !e.metaKey && !e.shiftKey;
    if (l && plain && l.matches('.back')) {
      const fromHome = $('#home') ? inApp : flag() && document.referrer.split(/[?#]/)[0] === new URL(l.href).href;
      if (fromHome) { e.preventDefault(); history.back(); return; }
    }
    if (l && plain && l.matches('.go a')) { // from list to list keeps one step in history
      const home = !$('#home').hidden; if (l.id === 'go-bid') flag(home || inApp);
      if (!home) { e.preventDefault(); location.replace(l.href); return; }
    }
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'thm') { const h = document.documentElement, d = h.dataset.theme ? h.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches; h.dataset.theme = d ? 'light' : 'dark'; try { localStorage.setItem('int-theme', h.dataset.theme); } catch { /* private window */ } return; }
    if (!T) return;
    const { r, k, a } = b.dataset, inHits = !!b.closest('#hits');
    if (r) { if (inHits && !has('r', r)) { $('#q').value = ''; } toggle('r', r); }
    else if (k) toggle('k', k);
    else if (a && one(a)) { open = ''; toggle('r', a); }
    else if (a) { open = open === a ? '' : a; draw(); if (open) $('#sgg').scrollIntoView({ block: 'nearest' }); }
    else if (b.id === 'clr-r' || b.id === 'all-r') { pick.r = []; open = ''; save(); draw(); }
    else if (b.id === 'clr-k' || b.id === 'all-k') { pick.k = []; save(); draw(); }
    // the grid is drawn again, so give the keyboard its place back
    const s = r ? `[data-r="${CSS.escape(r)}"]` : k ? `[data-k="${CSS.escape(k)}"]` : a ? `[data-a="${a}"]` : b.id.startsWith('all-') ? '#' + b.id : ''; if (s && !b.isConnected) [...document.querySelectorAll(s)].at(-1)?.focus({ preventScroll: true });
  });
  $('#q')?.addEventListener('input', () => T && hits());
  addEventListener('hashchange', view);

  window.BOARD = { base: BASE, esc, get: () => ({ r: [...pick.r], k: [...pick.k] }), query, counts: (n) => { N = n; if (T && $('#home')) map(); } };
  window.BOARD.ready = fetch(BASE + 'areas.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((j) => {
    T = j; const known = new Set([...j.areas.map((x) => x.n), ...j.regions.map((x) => `${x.a} ${x.n}`)]), ks = new Set(j.trades.map((x) => x.n));
    pick = { r: pick.r.filter((x) => known.has(x)), k: pick.k.filter((x) => ks.has(x)) };
    draw(); view(); return j;
  });
  window.BOARD.ready.catch(() => { if ($('#err')) $('#err').hidden = false; });
})();
