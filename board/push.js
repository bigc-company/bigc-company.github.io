/* 소개판 웹 알림 (WO-675). 고른 지역 · 공종의 새 글을 30분마다 모아 08~21시에 알려 주는 카드.
   보내는 것: 브라우저가 준 알림 주소와 고른 조건뿐. board.js보다 먼저 싣는다(홈 화면으로 연 아이폰의 고른 값을 옮기려고). */
(() => {
  // 배포 뒤 PUBLIC에 알림 공개 열쇠를 넣으면 카드가 보인다(서버/push/README.md). 비밀 열쇠는 여기 넣지 않는다
  const API = 'https://nggjewqhgfczyakquomb.supabase.co/functions/v1/board-push';
  const PUBLIC = 'BJ4MtLohWSmenRG4Klb4TVGRGsVqMktNKPXw6iv42J0KhyH-152srF50uNsU7juu-U2m7JV4nI3O1NVeqbyplhc';
  if (!PUBLIC) return;

  const PICK = 'bigc-board', MINE = 'bigc-board-push', LEFT = 'bigc-board-push-off', MAX = 6;
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const write = (k, v) => { try { v ? localStorage.setItem(k, JSON.stringify(v)) : localStorage.removeItem(k); } catch { /* private window */ } };
  const setUrl = (u) => history.replaceState(history.state, '', u);

  // 아이폰 홈 화면 앱은 사파리와 저장소가 달라, 고른 값을 주소(h=1)에 실어 보낸다. 앱에서 한 번 옮긴 뒤에는 앱에 저장된 값이 먼저다
  const first = new URL(location.href);
  // WO-907: 지역을 골라 주는 주소(?r=)나 「새 공고 알림 받기」(?from=al-…)로 온 사람. 켜는 단추가 첫 화면에 보이게 차례를 바꾼다
  const PLACED = first.searchParams.has('r'), home = document.querySelector('#home');
  const DOOR = !!home && !location.hash && (PLACED || /^al-/.test(first.searchParams.get('from') || ''));
  if (DOOR) {
    home.classList.add('al-on'); home.querySelector('.intro h1').textContent = '새 공고 알림';
    home.querySelectorAll('.intro p').forEach((p, i) => { if (i) p.remove(); else p.textContent = '새 공고가 올라오면 알려 드려요.'; });
    if (PLACED) home.querySelector('#areas').closest('section').before(home.querySelector('#trades').closest('section'));
  }
  if (first.searchParams.get('h') === '1') {
    const list = (k) => (first.searchParams.get(k) || '').split(',').filter(Boolean);
    if (!read(PICK)) write(PICK, { r: list('r'), k: list('k') });
    if (read(PICK)) { for (const k of ['r', 'k', 'h']) first.searchParams.delete(k); setUrl(first); }
  }

  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const app = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  const kakao = /KAKAOTALK/i.test(ua), inside = kakao || /NAVER\(inapp|Instagram|FBAN|FBAV|Line\/|DaumApps/i.test(ua);
  const can = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const button = (text, cls, on) => { const e = el('button', cls, text); e.type = 'button'; e.disabled = busy; e.addEventListener('click', on); return e; };
  const same = (a, b) => a && b && ['r', 'k'].every((x) => [...a[x]].sort().join() === [...b[x]].sort().join());
  const names = (p, one) => (one ? p[one].map((x) => x.replace(' ', '\u00a0')).join(', ') : `${names(p, 'r')}\u00a0· ${names(p, 'k')}`);
  const bytes = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  const text64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

  let B, card, body, sub = null, mine = null, busy = false, note = '', help = false;

  async function post(row) {
    const res = await fetch(API, { method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(row), signal: AbortSignal.timeout?.(15000) });
    if (!res.ok) throw Object.assign(new Error('push'), { status: res.status });
  }
  async function save(p) {
    await post({ endpoint: sub.endpoint, p256dh: text64(sub.getKey('p256dh')), auth: text64(sub.getKey('auth')), r: p.r, k: p.k });
    mine = { r: p.r, k: p.k, at: Date.now() }; write(MINE, mine);
    if (read(LEFT) === sub.endpoint) write(LEFT, null); // 같은 주소로 다시 켰으면 지우지 않는다
  }
  /** 누르는 동안 단추를 잠그고, 실패하면 한 줄로 알린다 */
  const doing = (work) => async () => {
    if (busy) return;
    busy = true; note = ''; draw();
    try { await work(); } catch (e) { note = e.say || (e.status === 429 ? '지금은 요청이 많아요. 1분 뒤에 다시 눌러\u00a0주세요.' : '저장하지 못했어요. 잠시 뒤 다시 눌러\u00a0주세요.'); }
    busy = false; draw();
  };
  const turnOn = doing(async () => {
    const p = B.get();
    if (await Notification.requestPermission() !== 'granted') { if (Notification.permission === 'denied') return; throw { say: '알림을 받으려면 브라우저가 묻는 창에서 「허용」을 눌러\u00a0주세요.' }; }
    await navigator.serviceWorker.register(B.base + 'sw.js');
    // ready는 실패해도 끝나지 않으므로 15초만 기다린다
    const reg = await Promise.race([navigator.serviceWorker.ready, new Promise((_, no) => setTimeout(no, 15000, {}))]);
    sub = await reg.pushManager.getSubscription();
    // 알림 열쇠를 바꾼 뒤라면 옛 신청으로는 받을 수 없다
    if (sub && text64(sub.options.applicationServerKey || new ArrayBuffer(0)) !== PUBLIC) { await sub.unsubscribe(); sub = null; }
    try {
      sub ||= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(PUBLIC) });
    } catch { throw { say: '이 브라우저에서는 알림을 켜지 못했어요. 크롬에서 다시 열어\u00a0주세요.' }; }
    try { await save(p); } catch (e) { await sub.unsubscribe().catch(() => {}); sub = null; throw e; }
  });
  const change = doing(() => save(B.get()));
  const turnOff = doing(async () => {
    const { endpoint } = sub;
    await sub.unsubscribe(); // 이 기기에서 먼저 끊는다. 서버에 못 닿아도 더는 오지 않는다
    sub = null; mine = null; write(MINE, null);
    write(LEFT, endpoint); note = '알림을 껐어요.';
    await forget().catch(() => { note = '이 기기의 알림은 껐어요. 저장된 조건은 다음에 이 화면을 열 때\u00a0지워요.'; });
  });

  /** 끌 때 서버에 못 닿았으면 다음에 열 때 다시 지운다 */
  async function forget() { const endpoint = read(LEFT); if (endpoint) { await post({ off: true, endpoint }); write(LEFT, null); } }

  const here = (extra) => { const u = new URL(location.pathname + B.query(), location.origin), f = new URLSearchParams(location.search).get('f'); if (f) u.searchParams.set('f', f); if (extra) u.searchParams.set('h', '1'); return u; };
  const steps = (xs) => { const ol = el('ol'); xs.forEach((x) => ol.append(el('li', '', x))); return ol; };

  function draw() {
    if (!card) return;
    const p = B.get(), n = p.r.length * p.k.length, out = [], say = (t, cls = 'mu') => out.push(el('p', cls, t));
    if (DOOR) home.querySelector('.intro p').textContent = `${p.r.length ? names(p, 'r') : '우리 지역'}에 ${p.k.length ? names(p, 'k') + ' ' : '새 '}공고가 올라오면 알려 드려요. 가입 없이 무료로 받을 수\u00a0있어요.${p.r.length && p.k.length ? '' : p.r.length ? ' 공종을 골라\u00a0주세요.' : ' 지역과 공종을 골라\u00a0주세요.'}`;
    if (sub && mine) {
      say(`알림을 받고 있어요: ${names(mine)}`, '');
      say('아침 8시부터 밤 9시까지 30분마다 모아서 보내요. 새것이 없으면 보내지\u00a0않아요.');
      if (!same(p, mine) && n) n > MAX ? say(tooMany(n)) : out.push(button('지금 고른 조건으로 바꾸기', 'b k', change));
      out.push(button('알림 끄기', 'b', turnOff));
      say('상담 중인 손님이 있으면 평면도를 보내 주세요. 거실이나 가게 투시도 한\u00a0장을 무료로 그려\u00a0드려요.', '');
      const fv = el('a', 'b', '투시도 무료 신청'); fv.href = '/go/fv-board/'; out.push(fv); // WO-936
    } else {
      say((DOOR ? '고른 지역과 공종에 새 입찰 공고나 인테리어 문의 글이 올라오면 지금 쓰는' : '고른 지역과 공종에 새 글이나 입찰이 올라오면 지금 쓰는') + '\u00a0기기로 알려 드려요. 아침 8시부터 밤 9시까지 30분마다 모아서\u00a0보내요.', '');
      if (inside) {
        say(`${kakao ? '카카오톡' : '이 앱'} 안에서는 알림을 켤 수 없어요. ${ios ? '사파리' : '크롬'}에서 열어\u00a0주세요.`);
        if (kakao) { const a = el('a', 'b k', '브라우저에서 열기'); a.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(here()); out.push(a); }
      } else if (ios && !app) {
        if (!help) out.push(button('아이폰에서 알림 받는 법', 'b k', () => { help = true; draw(); if (DOOR) body.querySelector('ol')?.scrollIntoView({ block: 'center', behavior: 'smooth' }); }));
        else {
          say('아이폰은 홈 화면에 추가한 뒤에 알림을 켤 수\u00a0있어요.');
          out.push(steps([/CriOS|GSA|FxiOS|EdgiOS/.test(ua) ? '사파리에서 이 화면을 열고 공유 단추를 눌러요.' : '사파리의 공유 단추를 눌러요.', '「홈 화면에 추가」를 눌러요.', '홈 화면에 생긴 빅씨랩 「소개판」을 열어요.', '열린 화면에서 「알림 받기」를 눌러요.']));
        }
        if (help) { const u = new URL(location.href), h = here(true); if (u.href !== h.href) setUrl(h.href + location.hash); }
      } else if (!can) say(ios ? '아이폰 iOS 16.4부터 알림을 받을 수 있어요. 설정에서 업데이트해\u00a0주세요.' : '이 브라우저는 알림을 받을 수 없어요. 크롬에서 열어\u00a0주세요.');
      else if (Notification.permission === 'denied') say('이 브라우저에서 알림이 막혀 있어요. 브라우저 설정의 알림에서 bigclab.com을 허용한 뒤 다시 열어\u00a0주세요.');
      else if (!p.r.length || !p.k.length) say(DOOR && p.r.length ? '「모두」 대신 공종을 하나 이상 고르면 알림을 켤 수\u00a0있어요.' : '위에서 지역과 공종을 하나 이상 고르면 켤 수\u00a0있어요.');
      else if (n > MAX) say(tooMany(n));
      else out.push(button('알림 받기', 'b k', turnOn));
      if (sub) out.push(button('알림 끄기', 'b', turnOff)); // 저장값만 지워진 기기
      say('알림을 보낼 기기 주소와 고른 조건만 저장해요. 이름과 전화번호는 받지 않고, 알림을 끄면 바로\u00a0지워요.');
    }
    if (note) { const e = el('p', 'pu-note', note); e.setAttribute('role', 'status'); out.push(e); }
    if (DOOR && !(sub && mine)) { out.splice(-1, 0, out.shift()); out.sort((a, b) => b.matches('.b.k') - a.matches('.b.k')); } // 켜는 단추나 아이폰 차례를 설명보다 위에
    const held = card.contains(document.activeElement);
    body.replaceChildren(...out);
    if (held && !busy) body.querySelector('button, a')?.focus({ preventScroll: true });
  }
  const tooMany = (n) => `알림은 지역과 공종을 묶어 ${MAX}가지까지 받을 수 있어요. 지금은 ${n}가지를 골랐어요.`;

  addEventListener('DOMContentLoaded', async () => {
    B = window.BOARD;
    const after = document.querySelector('#trades')?.closest('section');
    if (!B || !after) return;
    try { await B.ready; } catch { return; }
    const style = el('style');
    style.textContent = '.pu .b{width:100%}.pu .b:disabled{opacity:.5;cursor:default}.pu ol{margin:0;padding-left:20px;display:grid;gap:4px}.pu-in{display:grid;gap:10px}.pu-note{color:var(--warn);font-size:14px}@media(max-width:899px){.al-on{padding-top:14px}.al-on .intro{padding-bottom:0}}.al-on~.go .b.k{background:var(--fill);color:var(--ink)}';
    card = el('section', 'card pu'); card.setAttribute('aria-labelledby', 'h-p');
    const head = el('div', 'ch'), h = el('h2', '', DOOR ? '알림 설정' : '새 글 알림'); h.id = 'h-p'; head.append(h);
    body = el('div', 'pu-in'); card.append(head, body);
    if (can) {
      try { sub = (await (await navigator.serviceWorker.getRegistration(B.base))?.pushManager.getSubscription()) || null; } catch { /* 막힌 기기 */ }
      mine = read(MINE);
      if (Notification.permission !== 'granted' || (sub && text64(sub.options.applicationServerKey || new ArrayBuffer(0)) !== PUBLIC)) sub = null; // 막혔거나 옛 열쇠면 꺼진 것
      if (!sub || !Array.isArray(mine?.r) || !Array.isArray(mine?.k)) mine = null;
    }
    document.head.append(style);
    if (DOOR && PLACED && B.get().k.length && B.get().r.length) after.before(card); else after.after(card); // 공종까지 골라져 있으면 맨 위
    draw();
    let full = B.get().r.length * B.get().k.length;
    document.addEventListener('board:change', () => {
      note = ''; draw();
      const was = full; full = B.get().r.length * B.get().k.length;
      if (DOOR && !was && full && !sub) body.querySelector('.b.k')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); // 둘 다 고른 때 한 번, 단추가 보이는 데까지만
    });
    forget().catch(() => {});
    // 서버에서 지워졌거나 브라우저가 주소를 바꿨을 때를 위해 하루 한 번 다시 적는다
    if (mine && Date.now() - (mine.at || 0) > 20 * 36e5) save(mine).catch(() => {});
  });
})();
