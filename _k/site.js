/* bigC showroom shell (WO-729): theme, menu, rise-in, before/after, tabs, picture viewer, bids, request form. No dependencies. */
(() => {
  const root = document.documentElement, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const KAKAO = 'https://open.kakao.com/o/sb4IQUYi', LIVE = 'https://bigclab.com';
  const q = new URLSearchParams(location.search);

  /* theme: device setting until the visitor picks one */
  const set = (t) => { root.dataset.theme = t; $$('.th').forEach((b) => b.setAttribute('aria-label', t === 'dark' ? '밝은 화면으로 바꾸기' : '어두운 화면으로 바꾸기')); };
  const saved = () => { try { return localStorage.getItem('bigc-theme'); } catch (e) { return null; } };
  set(root.dataset.theme || 'light');
  $$('.th').forEach((b) => b.addEventListener('click', () => { const t = root.dataset.theme === 'dark' ? 'light' : 'dark'; set(t); try { localStorage.setItem('bigc-theme', t); } catch (e) {} }));
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change', (e) => { if (!saved()) set(e.matches ? 'dark' : 'light'); });

  /* English link: hidden only for a Korean browser in the Seoul time zone (369) */
  let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {}
  if (!(/^ko/i.test(navigator.language) && tz === 'Asia/Seoul')) $$('[data-en]').forEach((a) => { a.hidden = false; });

  /* menu: one panel, four groups. Click / Enter opens, arrow down goes in, Esc closes and gives the focus back */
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
  addEventListener('resize', () => close());

  /* rise-in: position only, never faded, so a still is never half-drawn */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.up').forEach((x) => io.observe(x));
  } else $$('.up').forEach((x) => x.classList.add('in'));

  /* before / after */
  const ba = $('.ba');
  if (ba) {
    const r = $('input', ba), bf = $('.bf', ba), af = $('.af', ba), m = matchMedia('(max-width:760px)');
    const move = () => ba.style.setProperty('--x', r.value + '%'); r.addEventListener('input', move); move();
    let sp = 'A', st = 'A-2';
    const url = (n) => `/_k/img/st_${n}${m.matches ? '_m' : ''}.webp`;
    let job = 0;
    const load = () => { const j = ++job, u = [url(sp + '-0'), url(st)]; Promise.all(u.map((x) => { const i = new Image(); i.src = x; return i.decode().catch(() => 0); })).then(() => { if (j === job) { bf.src = u[0]; af.src = u[1]; } }); };
    $$('[data-sp]').forEach((b) => b.addEventListener('click', () => {
      sp = b.dataset.sp; st = sp === 'A' ? 'A-2' : sp + '-1'; load(); $('.sty').hidden = sp !== 'A';
      $$('[data-sp]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); mark();
    }));
    const mark = () => $$('[data-st]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.st === st)));
    $$('[data-st]').forEach((b) => b.addEventListener('click', () => { st = b.dataset.st; load(); mark(); }));
    m.addEventListener('change', load);
  }

  /* tabs (walk through one site) */
  const tabs = $$('.walk [role=tab]');
  const pick = (i, f) => { tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; $('#' + t.getAttribute('aria-controls')).hidden = k !== i; }); if (f) tabs[i].focus(); };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(i));
    t.addEventListener('keydown', (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); pick((i + d + tabs.length) % tabs.length, true); } });
  });
  $$('[data-tab]').forEach((b) => b.addEventListener('click', () => { pick(+b.dataset.tab); $('.walk').scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }));

  /* picture viewer */
  const v = $('dialog.v');
  if (v) {
    let list = [], cur = 0;
    const show = (i) => { cur = (i + list.length) % list.length; const [src, name, own] = list[cur]; const im = $('.im img', v), co = $('.im .co', v); co.textContent = own || ''; im.src = src; im.alt = name; $('header b', v).textContent = name; $('.ct0', v).textContent = `${cur + 1} / ${list.length}`; $('.nv', v).style.visibility = list.length > 1 ? '' : 'hidden'; };
    const fit = () => { const im = $('.im img', v), co = $('.im .co', v); if (co.textContent) co.style.fontSize = im.clientWidth * Math.min(3.4, 27 / co.textContent.length) / 100 + 'px'; };
    $('.im img', v).addEventListener('load', fit); addEventListener('resize', fit);
    window.kView = (l, i, pdf) => { list = l; const a = $('.pdf', v); a.hidden = !pdf; if (pdf) a.href = pdf; show(i); v.showModal(); };
    $('.pv', v).addEventListener('click', () => show(cur - 1)); $('.nx', v).addEventListener('click', () => show(cur + 1));
    $('.x', v).addEventListener('click', () => v.close()); v.addEventListener('click', (e) => { if (e.target === v) v.close(); });
    v.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });
    $$('[data-v]').forEach((b) => b.addEventListener('click', () => { const l = $$(`[data-v="${b.dataset.v}"]`); window.kView(l.map((x) => [x.dataset.src, x.dataset.name]), l.indexOf(b), b.dataset.pdf); }));
  }

  /* sample proposals: pick a site, a page, put the visitor's company name on the cover */
  const big = $('.big');
  if (big) {
    const N = { food: '곰탕집 14.9평', shop: '미용실 14평', mill: '섬유 공장 상담 공간 17.6평', home: '34평 아파트 세 공간 15.8평' };
    let s = N[location.hash.slice(1)] ? location.hash.slice(1) : 'food', p = 1;
    const pdf = () => `/go/pdf-${s}/`, name = (n) => `${N[s]} 제안서 ${n}쪽`;
    const draw = () => {
      const own = p === 1 && !!co.value.trim(); $('img', big).src = `/_k/img/${s}_p${p}${own ? 'n' : ''}.webp`; $('img', big).alt = name(p); big.classList.toggle('named', own);
      $$('.fs button').forEach((b, i) => { $('img', b).src = `/_k/img/${s}_p${i + 1}_s.webp`; b.setAttribute('aria-pressed', String(i + 1 === p)); });
      $$('[data-s]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.s === s))); $('#capn').textContent = `가상 현장 · ${N[s]}`.replace(' ·', '\u00a0·'); $('#pdf').href = pdf();
    };
    const co = $('#co'), cn = $('.co', big);
    co.addEventListener('input', () => { cn.textContent = co.value.trim(); cn.style.fontSize = Math.min(3.4, 27 / Math.max(1, cn.textContent.length)) + 'cqw'; if (p !== 1) p = 1; draw(); });
    $$('[data-s]').forEach((b) => b.addEventListener('click', () => { s = b.dataset.s; p = 1; draw(); }));
    $$('.fs button').forEach((b, i) => b.addEventListener('click', () => { p = i + 1; draw(); }));
    big.addEventListener('click', () => window.kView([1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => { const own = n === 1 ? co.value.trim() : ''; return [`/_k/img/${s}_p${n}${own ? 'n' : ''}.webp`, name(n), own]; }), p - 1, pdf()));
    draw();
    const tt = $('.tt');
    const tier = (i) => { tt.dataset.t = i + 1; $$('.tabs button').forEach((x, k) => x.setAttribute('aria-pressed', String(k === i))); };
    $$('.tabs button').forEach((b, i) => b.addEventListener('click', () => tier(i)));
    if (/^[123]$/.test(q.get('t') || '')) tier(q.get('t') - 1);
  }

  /* public bids closing soon: the file the app reads, refreshed daily by the cloud job */
  const bids = $('.bids');
  if (bids) {
    const p2 = (n) => String(n).padStart(2, '0'), esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const when = (t) => { const d = new Date(t + 9 * 36e5); return `${d.getUTCMonth() + 1}.${d.getUTCDate()}(${'일월화수목금토'[d.getUTCDay()]}) ${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}`; };
    const won = (n) => { const x = [n.basePrice, n.estPrice].find((y) => y >= 1e6), man = Math.round(x / 1e4), e = Math.floor(man / 1e4), r = man % 1e4; return `${e ? e + '억' : ''}${e && r ? '\u00a0' : ''}${r ? r.toLocaleString('ko-KR') + '만' : ''}\u00a0원`; };
    const base = (/(^|\.)bigclab\.com$/.test(location.hostname) ? '' : LIVE) + '/interior/app/bids/';
    const get = (n) => fetch(base + n).then((r) => (r.ok ? r.json() : Promise.reject())).then((d) => {
      const now = Date.now(), l = d.notices.map((n) => ({ n, t: Date.parse(n.closeAt) })).filter((o) => o.t > now + 36e5 && /^https:\/\//.test(o.n.url || '') && [o.n.basePrice, o.n.estPrice].some((y) => y >= 1e7)).sort((a, b) => a.t - b.t).slice(0, 4);
      if (!l.length) throw 0;
      bids.innerHTML = l.map(({ n, t }) => `<li><a href="${esc(n.url)}" target="_blank" rel="noopener noreferrer"><span><b>${esc(n.title)}</b><span class="mut s"><span>${esc(String(n.site || n.org).split(' ').slice(0, 2).join(' '))}</span><span>마감 ${when(t).replace(' ', '\u00a0')}</span></span></span><span class="num">${won(n)}</span></a></li>`).join('');
    });
    /* home.json = the nearest deadlines only; the full list when it is missing or out of date */
    const go = () => get('home.json').catch(() => get('latest.json')).catch(() => { bids.innerHTML = '<li class="em">지금 올라온 공고는 입찰 공고 쪽에서 지역별로 보실 수 있습니다.</li>'; });
    if ('IntersectionObserver' in window) { const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { io.disconnect(); go(); } }, { rootMargin: '900px' }); io.observe(bids); } else go();
  }

  /* request form -> the intake Worker (same fields as the old /interior/cases/ form) */
  const f = $('form.ask');
  if (f) {
    const MAX = 20 * 1048576, API = 'https://bigc-intake.bigc-intake.workers.dev/request', err = $('.err', f), send = $('[type=submit]', f), fi = f.elements.file, nm = $('.file span', f), nm0 = nm.innerHTML, pk = $('.file b', f), pk0 = pk.textContent, clr = $('.clr', f), SEND = send.textContent;
    const KIND = { bundle: ['제안서 묶음', ['도면', '3D 렌더']], private: ['내역서', ['물량산출']], quantity: ['물량표', ['물량산출']], ask: ['상담 뒤 정함', ['도면']] };
    const fail = (m, chat, fld) => { err.hidden = false; $('p', err).textContent = m; $('a', err).hidden = !chat; if (fld) { fld.setAttribute('aria-invalid', 'true'); fld.focus(); } else err.focus(); };
    const ok = () => { err.hidden = true; $$('[aria-invalid]', f).forEach((x) => x.removeAttribute('aria-invalid')); };
    const o = q.get('order'), notice = (q.get('notice') || '').slice(0, 200);
    if (o) $$('[name=want]', f).forEach((c) => { c.checked = c.value === (o === 'public' ? 'private' : o); });
    if (o === 'public') f.elements.text.value = '관공서용 내역서가 준비되면 알려 주십시오.' + (notice ? '\n공고: ' + notice : '') + '\n'; else if (notice) f.elements.text.value = '공고: ' + notice + '\n';
    if (notice) $$('.pub a').forEach((a) => { a.href = `?order=public&notice=${encodeURIComponent(notice)}#접수`; });
    $$('[data-want]').forEach((a) => a.addEventListener('click', () => $$('[name=want]', f).forEach((c) => { c.checked = c.value === a.dataset.want; })));
    /* files (WO-741): one file, or several once the Worker says it takes them (its answer to OPTIONS carries x-request-files; the older Worker
       reads the first file only). The list lives here, not in the input: a phone camera hands over one picture at a time. */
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
      ['space', 'area', 'reply', 'website'].forEach((k) => fd.set(k, f.elements[k].value)); picked.forEach((x) => fd.append('file', x));
      fd.set('text', `맡기실 것: ${w.map((x) => x[0]).join(', ')}\n${f.elements.text.value.trim()}${f.elements.ad.checked ? '\n광고 받기: 동의' : ''}`.trim());
      fd.set('page', location.pathname); if (q.get('from')) fd.set('go', q.get('from'));
      send.disabled = true; send.textContent = '보내는 중';
      const c = new AbortController(), to = setTimeout(() => c.abort(), 90000), again = (m, chat) => { send.disabled = false; send.textContent = SEND; fail(m, chat); };
      fetch(API, { method: 'POST', body: fd, signal: c.signal }).then((r) => r.json().catch(() => ({})).then((j) => ({ ok: r.ok && j.ok, j }))).then(({ ok: y, j }) => {
        clearTimeout(to);
        if (!y) return again({ too_big: '파일이 20MB를 넘습니다. 오픈채팅으로 보내 주십시오.', bad_type: 'PDF, DWG, 사진, 엑셀, 압축 파일로 보내 주십시오.', too_many_files: '파일을 나누어 보내시거나 오픈채팅으로 보내 주십시오.', too_many: '잠시 뒤에 다시 보내 주십시오.' }[j.error] || '전송이 되지 않았습니다. 오픈채팅으로 보내 주시면 바로 확인합니다.', j.error !== 'too_many');
        f.innerHTML = `<div class="done" tabindex="-1" role="status"><h3>받았습니다</h3><p class="mut">담당자가 남겨 주신 연락처로 회신드립니다.</p>${j.file === 'failed' ? `<p>글은 받았고 파일은 오픈채팅으로 한 번 더 보내 주십시오.</p><a class="btn l" href="${KAKAO}" target="_blank" rel="noopener">오픈채팅 열기</a>` : ''}</div>`; $('.done', f).focus();
      }).catch(() => { clearTimeout(to); again('전송이 되지 않았습니다. 오픈채팅으로 보내 주시면 바로 확인합니다.', true); });
    });
  }
})();
