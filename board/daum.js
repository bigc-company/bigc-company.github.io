/* 소개판 다음 글 (WO-669). Calls daum-search (WO-661) for each picked 지역 × 공종, 카페 and 블로그, and shows newest first.
   Only title, time, source and link are drawn. Nothing is stored on the device. */
(() => {
  // 배포 뒤 이 한 줄에 함수 주소를 넣으면 진짜 글이 나온다. 비어 있으면 fake.json 예시 글.
  const API = 'https://nggjewqhgfczyakquomb.supabase.co/functions/v1/daum-search';
  const BATCH = 6, STEP = 30, FRESH = 5 * 60 * 1000; // 6 조합 = 12번 부름 (함수는 접속 주소당 1분 30번)
  const box = document.querySelector('#daum');
  let B; // board.js runs after this file, so that its first 'board:view' is not missed
  if (!box) return;
  const memo = new Map(); // 조합 하나의 응답을 5분만 다시 씀 (화면을 닫으면 사라짐)
  let T, st, wide = false;

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const whole = (text) => { const e = el('span', '', text); e.style.whiteSpace = 'nowrap'; return e; };
  const button = (text, cls, on) => { const e = el('button', cls, text); e.type = 'button'; e.addEventListener('click', on); return e; };
  const ago = (iso) => {
    const m = Math.floor((Date.now() - Date.parse(iso)) / 60000);
    if (!Number.isFinite(m)) return '';
    if (m < 1) return '방금';
    if (m < 60) return `${m}분\u00a0전`;
    if (m < 1440) return `${Math.floor(m / 60)}시간\u00a0전`;
    if (m < 43200) return `${Math.floor(m / 1440)}일\u00a0전`;
    return new Date(iso).toLocaleDateString('ko-KR', { timeZone: 'Asia/Seoul' });
  };
  const clock = (iso) => new Date(iso).toLocaleTimeString('ko-KR', { timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

  function ask(region, trade, source) {
    const key = [region, trade, source].join('|'), hit = memo.get(key);
    if (hit && Date.now() - hit.at < FRESH) return hit.value; // an answer, or the call still on its way
    const value = (async () => {
      const res = await fetch(`${API}?${new URLSearchParams({ region, trade, source })}`, { cache: 'no-store', signal: AbortSignal.timeout(20000) });
      if (!res.ok) throw Object.assign(new Error('daum'), { status: res.status });
      return res.json();
    })();
    memo.set(key, { at: Date.now(), value });
    value.catch(() => memo.delete(key));
    return value;
  }
  async function example() {
    const res = await fetch(B.base + 'fake.json');
    if (!res.ok) throw new Error(res.status);
    const { items } = await res.json();
    return { items: items.map((x) => ({ title: x.title, source: x.src, time: new Date(Date.now() - x.min * 60000).toISOString() })) };
  }

  /** what is picked, as the words the function knows */
  function chosen() {
    const { r, k } = B.get();
    const areas = [...new Set(r.map((v) => v.split(' ')[0]))];
    const regions = (wide ? areas : r).map((v) => T.regions.find((x) => `${x.a} ${x.n}` === v)?.q || T.areas.find((x) => x.n === v)?.q).filter(Boolean);
    const trades = [...new Set(k.map((v) => T.trades.find((t) => t.n === v)?.q).filter(Boolean))];
    const sgg = r.filter((v) => v.includes(' '));
    return { r, k, areas, sgg, combos: [...new Set(regions)].flatMap((a) => trades.map((t) => [a, t])) };
  }

  async function load() {
    const run = st, part = run.combos.slice(run.done, run.done + BATCH);
    run.busy = true; run.error = 0; run.failed = 0; run.from = run.done; draw();
    const jobs = API ? part.flatMap(([a, t]) => ['cafe', 'blog'].map((s) => ask(a, t, s))) : [example()];
    const out = await Promise.allSettled(jobs);
    if (run !== st) return; // the choice changed while waiting
    const ok = out.filter((o) => o.status === 'fulfilled').map((o) => o.value), bad = out.filter((o) => o.status === 'rejected');
    for (const v of ok) {
      for (const x of v.items || []) run.items.set(x.link || x.title, x);
      if (v.fetchedAt && (!run.at || v.fetchedAt < run.at)) run.at = v.fetchedAt; // the oldest one is the honest one
    }
    run.failed = bad.length;
    if (bad.some((o) => o.reason?.status === 429)) { run.error = 429; run.wait = Date.now() + 60000; setTimeout(() => run === st && draw(), 60100); }
    // nothing came back: the same combos can be asked again
    if (ok.length) run.done += API ? part.length : run.combos.length; else run.error ||= 500;
    run.busy = false; draw();
  }

  function row(x) {
    const li = el('li'), link = /^https?:\/\//i.test(x.link || '') ? x.link : '';
    const a = el(link ? 'a' : 'div', 'r');
    if (link) { a.href = link; a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    a.append(el('b', '', x.title), el('p', '', [ago(x.time), String(x.source || '').replace(/^(다음 (?:카페|블로그)) /, '$1\u00a0· ')].filter(Boolean).join('\u00a0· ')));
    li.append(a);
    return li;
  }

  function draw() {
    const { combos, r, k, areas, sgg } = st, out = [];
    if (!r.length || !k.length) {
      const p = el('p', 'empty', `${!r.length && !k.length ? '지역과 공종을' : !r.length ? '지역을' : '공종을'} 하나 이상 고르면 최근 글을 보여\u00a0드려요. 위의 `);
      p.append(whole('「고르기로」를'), ' 눌러\u00a0주세요.'); out.push(p);
      return box.replaceChildren(...out);
    }
    if (!API && st.items.size) out.push(el('p', 'empty', '화면을 보여 드리는 예시 글이에요. 실제 다음 글은 준비\u00a0중이에요.'));
    if (wide) out.push(el('p', 'mu', `${areas.map((a) => `${a} 전체`).join(', ')}로 넓혀 ${st.busy ? '찾고 있어요' : '찾았어요'}.`));
    if (st.at) out.push(el('p', 'mu', `마지막 확인 ${clock(st.at)}`));
    const items = [...st.items.values()].sort((x, y) => (Date.parse(y.time) || 0) - (Date.parse(x.time) || 0));
    if (items.length) {
      const ul = el('ul', 'rows'); ul.append(...items.slice(0, st.shown).map(row)); out.push(ul);
      if (items.length > st.shown) out.push(button(`더 보기 (${items.length - st.shown}건 남음)`, 'more', () => { st.shown += STEP; draw(); }));
    }
    if (st.busy) out.push(el('p', 'empty', '글을 찾고 있어요.'));
    else {
      const left = combos.length - st.done;
      if (st.error || st.failed) {
        out.push(el('p', 'empty', st.error === 429 ? '지금은 찾는 사람이 많아요. 잠시 뒤에 다시 눌러\u00a0주세요.' : st.error ? '글을 불러오지 못했어요. 잠시 뒤 다시 눌러\u00a0주세요.' : '일부 글은 불러오지 못했어요.'),
          button('다시 찾기', 'more', () => { st.done = st.from; load(); }));
        if (st.wait > Date.now()) { const e = out.at(-1); e.disabled = true; e.textContent = '1분 뒤에 다시 찾기'; e.style.opacity = '.5'; } // pressing now only adds to the count
      } else if (!items.length) {
        const narrow = !wide && sgg.length;
        if (left) out.push(el('p', 'empty', '지금까지 찾은 조합에는 최근 글이 없어요.'));
        else if (narrow) out.push(el('p', 'empty', '이 지역엔 최근 글이 없어요. 넓은 지역으로 볼까요?'), button(`${areas.map((a) => `${a} 전체`).join(', ')} 보기`, 'more', () => { wide = true; start(); }));
        else { const p = el('p', 'empty', '최근 글이 없어요. '); p.append(whole('「고르기로」에서'), ' 다른 지역이나 공종을 골라\u00a0보세요.'); out.push(p); }
      }
      if (left && !st.error && !st.failed) out.push(button(`다른 조합 ${Math.min(left, BATCH)}개 더 찾기`, 'more', load));
    }
    box.replaceChildren(...out);
  }

  function start() {
    st = { ...chosen(), items: new Map(), done: 0, from: 0, failed: 0, error: 0, busy: false, shown: STEP, at: '', made: Date.now() };
    st.key = JSON.stringify([st.r, st.k]);
    if (st.combos.length) load(); else draw();
  }

  // board.js shows fake.json only when the box is still empty, so fill it before anything waits
  document.addEventListener('board:view', (e) => {
    if (e.detail !== 'daum') return;
    B = window.BOARD;
    if (!box.childElementCount) box.replaceChildren(el('p', 'empty', '글을 찾고 있어요.'));
    B.ready.then((t) => {
      if (document.querySelector('#v-daum').hidden) return; // already on another screen
      T = t;
      const key = JSON.stringify([B.get().r, B.get().k]);
      if (st?.key === key && Date.now() - st.made < FRESH) return draw();
      wide = false; start();
    }, () => box.replaceChildren(el('p', 'empty', '지역 목록을 불러오지 못했어요. 화면을 새로 고쳐\u00a0주세요.')));
  });
})();
