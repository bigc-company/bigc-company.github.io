/* 질문 봇: 누르기와 이어짐 (WO-904). 적은 글은 이 변수 안에만 있다. 주소, 방문 기록, 저장소에 넣지 않고 어디에도 보내지 않는다 */
(() => {
  const el = document.getElementById('app'), W = window.View, D = window.ASK, s = W.state(); let timer, ready = false, ended = {};
  const byslug = Object.fromEntries(Object.entries(D.Q).map(([n, x]) => [x.s, +n])), here = () => byslug[location.pathname.split('/').filter(Boolean)[2]] || 0;
  /* 세는 자리: 빈 쪽 하나를 여는 것뿐. ?me=1 로 한 번 연 기기와 시험용 브라우저는 빼고, ?me=0 이면 다시 넣음 */
  const me = (() => { try { const m = new URLSearchParams(location.search).get('me'); if (m === '1') localStorage.setItem('bigc-me', '1'); if (m === '0') localStorage.removeItem('bigc-me'); return localStorage.getItem('bigc-me') === '1'; } catch { return false; } })();
  const count = (k) => { (window.askCount ||= []).push(k); if (me || navigator.webdriver) return; const f = document.createElement('iframe'); f.src = `${W.A}go/${k}/`; f.hidden = true; f.title = ''; f.tabIndex = -1; document.body.append(f); setTimeout(() => f.remove(), 8000); };
  const toast = (t) => { const x = el.querySelector('.ts'); x.textContent = t; x.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => x.classList.remove('on'), 2600); };
  const see = new IntersectionObserver((L) => L.forEach((x) => { if (x.isIntersecting && s.v === 'reply' && !ended[s.n]) { ended[s.n] = 1; count('read'); } }));
  const draw = (top) => {
    const y = scrollY; el.className = `ap v-${s.v}`; el.innerHTML = W.page(s); document.title = s.v === 'first' ? D.TITLE : s.v === 'reply' || s.v === 'ask' ? `${D.Q[s.n].y || D.Q[s.n].t} | 빅씨랩` : document.title;
    scrollTo(0, top ? 0 : y); see.disconnect(); const e = el.querySelector('[data-end]'); if (e) see.observe(e);
    if (top && s.v !== 'first') { const h = el.querySelector('h1'); h.tabIndex = -1; h.focus({ preventScroll: true }); }
  };
  const go = (v, o = {}, how = 'push') => { Object.assign(s, { v }, o); if (v === 'first') Object.assign(s, { text: '', stop: [], n: 0 }); if (v === 'reply' && !s.seen.includes(s.n)) s.seen.push(s.n); const u = v === 'reply' ? W.url(s.n) : W.A; if (how) history[how + 'State']({ v, n: s.n, i: s.i }, '', u); draw(true); };
  /* 평수나 가게 종류를 적었으면 다시 묻지 않음 */
  const KIND = [/카페|커피|식당|음식점|밥집|치킨|고깃집|술집|주점|베이커리|빵집/, /미용실|헤어|네일/, /사무실|오피스/, /학원|교습소/];
  const SHOP = (t) => KIND.some((r) => r.test(t)) || /가게|매장|상가|점포|영업장/.test(t);
  /* 적은 말에서 업종, 평수, 지은 지만 골라 둠(말 자체는 남기지 않음). 요청서로 넘길 때 씀 */
  const TYPE = [['cafe', /카페|커피|디저트|베이커리|빵집/], ['rest', /식당|음식점|밥집|치킨|고깃집|술집|주점|분식|호프/], ['hair', /미용실|헤어|네일/], ['office', /사무실|오피스/], ['academy', /학원|교습소/]], G2 = [5, 7, 10, 12, 15, 18, 20, 25, 30, 35, 40, 50, 70, 100, 150];
  const note = (t) => { const k = TYPE.find((x) => x[1].test(t)), p = t.match(/(\d{1,3}) ?평(?!당)/), y = t.match(/(\d{1,2}) ?년 ?(된|넘|쯤|차)/); if (k) s.type = k[0]; if (p) s.py = +p[1]; if (y) s.age = +y[1] < 8 ? '5' : +y[1] < 15 ? '10' : +y[1] < 28 ? '20' : '30'; };
  const known = (n) => { const m = s.text.match(/(\d{1,3}) ?평/); if (m && D.Q[n].c?.bar === 'shop') s.bar[n] = Math.min(60, Math.max(5, +m[1])); D.Q[n].q.forEach((q, i) => { const k = q.q === '몇 평이에요?' && m ? Math.min(3, Math.max(0, Math.floor(+m[1] / 10) - 1)) : q.q === '무슨 가게예요?' ? KIND.findIndex((r) => r.test(s.text)) : -1; if (k >= 0) (s.sel[n] ||= [])[i] = k; }); };
  const words = (t) => (D.WORD.find((x) => new RegExp(x[0]).test(t.toLowerCase().replace(/ /g, ''))) || [])[1];
  const left = (n, from) => D.Q[n].q.findIndex((_, j) => j >= from && (s.sel[n] || [])[j] == null);
  const start = (n) => { const was = s.sel[n]; known(n); const i = left(n, 0); D.NOW.includes(n) || was || i < 0 ? go('reply', { n }) : go('ask', { n, i }); };
  const find = (t) => {
    if (!window.QFind || !ready) { toast('불러오는 중이에요. 잠깐만 기다려주세요'); return; }
    const m = t.match(/^회신 ?(\d{1,2})$/); s.text = t; note(t); s.stop = QFind.stop(t); if (m && D.Q[+m[1]]) return start(+m[1]);
    const r = QFind.ask(t), w = words(t); if (SHOP(t)) s.shop = 1; /* 가게 허가는 집 확장 글 말고 가게 글부터 */ if (r.kind !== 'sure' && SHOP(t) && /허가|신고|용도/.test(t)) { r.kind = 'near'; r.top = [43, 17, 2]; } count('ask'); if (w && (r.kind === 'far' || t.replace(/ /g, '').length < 5)) { r.top = w; if (r.kind === 'sure' || r.kind === 'off') r.kind = 'near'; } s.top = r.top; if (r.kind === 'far' || r.kind === 'off') count('none');
    r.kind === 'sure' ? start(r.top[0]) : go({ near: 'near', far: 'none', off: 'off' }[r.kind]);
  };
  /* 요청서로 넘기기: 받는 쪽(request/store.js)의 모양 그대로. 이미 고른 칸은 덮지 않고, 적은 말은 넣지 않음 */
  const VER = 2; // request/questions.js의 version과 같아야 함. 다르면 요청서가 넘긴 값을 버림
  const send = () => {
    try {
      const K = 'bigc-bot-1'; let m = {}; try { m = JSON.parse(localStorage.getItem(K)) || {}; } catch { /* 처음 */ }
      if (m.ver !== VER) m = { ver: VER, a: {}, x: {}, at: 'cover' }; m.a ||= {}; m.x ||= {};
      const put = (o) => { for (const [k, v] of Object.entries(o || {})) { const a = m.a[k] ||= {}; if (!(a.v && a.v.length) && !a.w) { if (v.v) a.v = v.v; else if (v.w) a.w = v.w; } if (v.f) a.f = { ...v.f, ...a.f }; } };
      /* 집이나 가게 전체를 본 적이 있으면 그쪽, 아니면 마지막에 본 한 가지 공사. 이미 시작한 요청서의 갈래는 바꾸지 않음 */
      const seen = [...s.seen].reverse().filter((n) => D.REQ[n]), big = seen.find((n) => D.REQ[n].m !== 'one'), was = m.a.q0?.v?.[0] || (m.a.q1 ? 'home' : ''), mode = was || (big ? D.REQ[big].m : s.shop && !seen.length ? 'shop' : seen.length ? 'one' : '');
      if (mode === 'home' && s.shop && !was) put({ q0: { v: ['shop'] } });
      const L0 = seen.filter((n) => D.REQ[n].m === mode); if (mode === 'one') L0.length = Math.min(1, L0.length);
      if (mode === 'shop' || s.shop && mode === 'home') { if (s.type) put({ c1: { v: [s.type] } }); if (s.py) put({ g2: { f: { py: String(G2.reduce((a, b) => Math.abs(b - s.py) < Math.abs(a - s.py) ? b : a)) } } }); }
      if (mode === 'home' && !s.shop) put({ p2: { f: { ...(s.py >= 10 ? { py: String(Math.min(5, Math.floor(s.py / 10))) } : {}), ...(s.age ? { age: s.age } : {}) } } });
      if (mode === 'one') { put({ o3: { f: { ...(s.py ? { py: `${s.py}평` } : {}), ...(s.age ? { age: s.age } : {}) } } }); if (s.shop) put({ o2: { v: [s.type === 'office' ? 'office' : 'shop'] } }); }
      if (!(mode === 'home' && s.shop)) for (const n of L0) { const R = D.REQ[n]; (R.q || []).forEach((q, i) => { const k = (s.sel[n] || [])[i]; if (q && k != null && k >= 0) put(q[k]); }); put(R.a); }
      if (mode === 'shop') put({ q0: { v: ['shop'] } });
      for (const k of Object.keys(m.a)) if (m.a[k].f && !Object.keys(m.a[k].f).length) delete m.a[k].f; for (const k of Object.keys(m.a)) if (!Object.keys(m.a[k]).length) delete m.a[k];
      const L = W.home(s).map(([k, v]) => `${k.replace(/\?$/, '')}: ${v}`).join('\n'); if (L && !m.x.x_more) m.x.x_more = L;
      if (Object.keys(m.a).length || Object.keys(m.x).length) m.bot = 1, localStorage.setItem(K, JSON.stringify(m));
    } catch { /* 저장이 막힌 창: 빈 요청서로 열림 */ }
    (window.askCount ||= []).push('request');
  };
  const pick = (n, i, j) => { const L = s.sel[n] ||= []; L[i] = L[i] === j ? null : j; };
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button,a'); if (!b) return; const x = b.dataset, plain = e.metaKey || e.ctrlKey || e.shiftKey;
    if ('back' in x) { e.preventDefault(); if (history.state?.in) history.back(); else if (s.v === 'ask' && s.i) go('ask', { i: 0 }); else if (history.length > 1 && s.moved) history.back(); else go('first'); }
    else if (x.n) { if (plain) return; e.preventDefault(); s.moved = 1; if (!['near', 'none'].includes(s.v)) { s.text = ''; s.stop = []; } start(+x.n); }
    else if ('send' in x) { if (me || navigator.webdriver) { e.preventDefault(); send(); location.href = '/interior/request/?from=ask-bot'; } else send(); }
    else if (x.go) { s.moved = 1; if (x.go === 'req' && s.v === 'reply') (s.put ||= {})[s.n] = 1; go(x.go); }
    else if (x.tab) { s.tab = x.tab; draw(); el.querySelector(`[data-tab="${x.tab}"]`).focus({ preventScroll: true }); }
    else if (x.a) { s.moved = 1; (s.sel[s.n] ||= [])[s.i] = +x.a; const i = left(s.n, s.i + 1); i > 0 ? go('ask', { i }) : go('reply'); }
    else if (x.pick) { const [i, j] = x.pick.split(':').map(Number); if (!s.seen.includes(s.n)) s.seen.push(s.n); pick(s.n, i, j); draw(); el.querySelector(`.ch [data-pick="${x.pick}"]`)?.focus({ preventScroll: true }); }
    else if (x.cv) { const [n, k, i] = x.cv.split(':'), c = D.Q[n].c.f, f = W.F[c].f.find((y) => y.k === k), v = s.cv[n] ||= {}, now = W.vals(c, v)[k]; v[k] = f.m ? (now.includes(+i) ? now.filter((y) => y !== +i) : [...now, +i].sort((a, b) => a - b)) : +i; if (!s.seen.includes(s.n)) s.seen.push(s.n); draw(); el.querySelector(`[data-cv="${x.cv}"]`)?.focus({ preventScroll: true }); }
    else if (x.copy) { const t = x.copy === 'req' ? W.letterReq(s) : W.letter(s); (navigator.clipboard?.writeText(t) || Promise.reject()).then(() => { b.innerHTML = `${W.ic('ok')}<span>복사했어요</span>`; }, () => toast('글을 길게 눌러 복사해주세요')); }
  });
  el.addEventListener('submit', (e) => { e.preventDefault(); const i = e.target.t, t = i.value.trim(); if (!t) return i.focus(); i.blur(); s.moved = 1; find(t); });
  el.addEventListener('input', (e) => { const r = e.target.dataset.cr; if (!r) return; const [n, k] = r.split(':'), c = D.Q[n].c.f, f = W.F[c].f.find((y) => y.k === k), x = f.L ? f.L[+e.target.value] : +e.target.value; (s.cv[n] ||= {})[k] = x; if (!s.seen.includes(s.n)) s.seen.push(s.n); const t = W.show(f, x); e.target.closest('.rg').querySelector('output').textContent = t; e.target.setAttribute('aria-valuetext', t); e.target.closest('.ca').querySelector('.co').innerHTML = W.res(c, W.vals(c, s.cv[n])); });
  el.addEventListener('input', (e) => { const n = e.target.dataset.bar; if (!n) return; const k = D.Q[n].c.bar, v = +e.target.value; s.bar[n] = v; const c = e.target.closest('.ca'); c.querySelector('output').textContent = (v >= 1000 ? v.toLocaleString('ko-KR') : v) + W.BAR[k].u; c.querySelector('.pl').innerHTML = W.barRows(k, v); });
  addEventListener('popstate', (e) => { const h = e.state, n = here(); if (h) { Object.assign(s, { v: h.v, n: h.n || n, i: h.i || 0 }); if (s.v === 'first') { s.text = ''; s.stop = []; } if ((s.v === 'near' || s.v === 'none') && !s.top.length) s.v = 'first'; } else Object.assign(s, n ? { v: 'reply', n } : { v: 'first', n: 0 }); draw(true); });
  const n = here(); if (n) { s.v = 'reply'; s.n = n; } history.replaceState({ v: s.v, n: s.n, i: 0 }, '', location.pathname); draw(); document.documentElement.classList.add('js');
  const wait = setInterval(() => { if (window.QFind && window.QW) { clearInterval(wait); QFind.load(window.QW); ready = true; window.askReady = true; } }, 40);
})();
