/* 소개판 반응 단추 · 방문 세기 (WO-672). 업체마다 다른 주소(?f=번호)로 들어온 사람에게만 단추와 안내가 보인다.
   보내는 것: 업체 번호 · 종류 · 출처 · 글 링크의 SHA-256. 링크 · 제목 · 이름은 보내지 않고 쿠키도 쓰지 않는다. 날짜는 DB가 적는다.
   네이버 화면에는 넣지 않는다(naver/는 이 파일을 싣지 않고, 첫 화면의 #v-naver에도 붙이지 않는다). */
(() => {
  // 배포 뒤 두 줄을 채운다(a9_events.sql 실행 뒤). 비어 있으면 아무것도 보이지 않고 보내지 않는다.
  const API = 'https://nggjewqhgfczyakquomb.supabase.co';
  const KEY = 'sb_publishable_3u0YbISuAxkHYAOwqlCR8A__Hv9cj6U'; // 공개 열쇠. service_role 열쇠는 절대 넣지 않는다
  if (!API || !globalThis.crypto?.subtle) return; // subtle은 https에만 있다

  const SHOP = 'bigc-board-f', DONE = 'bigc-board-rx', SEEN = 'bigc-board-seen';
  const read = (s, k) => { try { return window[s].getItem(k); } catch { return null; } };
  const write = (s, k, v) => { try { window[s].setItem(k, v); } catch { /* private window */ } };
  const valid = (v) => /^[1-9]\d{0,3}$/.test(v || '');
  // 주소의 번호가 먼저, 없으면 이 기기에 남은 번호 (고른 값을 바꾸면 주소의 ?f가 지워지고, 입찰 화면으로 넘어갈 때도 빠진다)
  const given = new URLSearchParams(location.search).get('f');
  if (given === '0') { write('localStorage', SHOP, ''); write('sessionStorage', SHOP, ''); return; } // 확인하러 연 기기에서 번호 지우기
  if (valid(given)) { write('localStorage', SHOP, given); write('sessionStorage', SHOP, given); }
  const shop = valid(given) ? given : read('localStorage', SHOP) || read('sessionStorage', SHOP); // 뒤의 것은 localStorage가 막힌 기기용
  if (!valid(shop)) return;

  // board.js가 고른 값을 바꿀 때 주소의 ?f까지 지운다 — 즐겨찾기 · 다른 브라우저로 열 때 번호가 빠지지 않게 다시 붙인다
  const keep = () => {
    const u = new URL(location.href);
    if (u.searchParams.get('f') === shop) return;
    u.searchParams.set('f', shop); history.replaceState(history.state, '', u);
  };
  keep(); document.addEventListener('board:change', keep);

  const post = async (row) => {
    const res = await fetch(`${API}/rest/v1/a9_events`, {
      method: 'POST', keepalive: true, credentials: 'omit', signal: AbortSignal.timeout?.(10000), // 옛 브라우저(iOS 15)에는 없다
      headers: { apikey: KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ shop: Number(shop), ...row }),
    });
    if (!res.ok) throw new Error(res.status);
  };

  // 방문: 한 탭에서 하루 한 번 (첫 화면 ↔ 입찰 화면을 오가도 한 번). 폰은 탭을 며칠 열어 두므로 다시 보일 때도 잰다
  let sent = ''; // 저장소가 막힌 기기에서 화면을 바꿀 때마다 다시 보내지 않게 메모리에도 둔다
  const visit = () => {
    const today = `${shop}|${new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10)}`;
    if (document.visibilityState === 'hidden' || sent === today || read('sessionStorage', SEEN) === today) return;
    sent = today; write('sessionStorage', SEEN, today);
    post({ kind: 'visit' }).catch(() => { sent = ''; write('sessionStorage', SEEN, ''); });
  };
  visit();
  document.addEventListener('visibilitychange', visit);
  document.addEventListener('board:view', visit);

  const KINDS = [['contact', '연락했어요'], ['ad', '광고예요'], ['nointerest', '관심 없어요']];
  let done = {}; // 글 해시 -> 마지막으로 누른 것
  // 다른 화면에서 저장한 것을 덮어쓰지 않게 쓰기 전 · 뒤로 돌아온 때마다 다시 읽어 합친다
  const reload = () => { try { done = { ...done, ...JSON.parse(read('localStorage', DONE)) }; } catch { /* broken */ } };
  reload();
  // 전송 중에 목록이 새로 그려질 수 있어, 표시 · 안내는 지금 화면에 있는 같은 글의 단추 줄을 찾아 바꾼다
  const busy = new Set();
  const boxes = (key) => [...document.querySelectorAll('.rx[data-key]')].filter((box) => !key || box.dataset.key === key);
  const paint = (key) => boxes(key).forEach((box) => box.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(done[box.dataset.key] === b.dataset.rx))));
  addEventListener('pageshow', () => { visit(); reload(); paint(); });
  const hash = async (s) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, '0')).join('');

  const style = document.createElement('style');
  style.textContent = '.rx{display:flex;flex-wrap:wrap;gap:6px;padding:0 16px 14px}.rx button{flex:1 0 auto;min-height:44px;padding:0 4px;border-radius:10px;background:var(--fill);color:var(--ink2);font-size:14px;font-weight:500;white-space:nowrap;border:1.5px solid transparent}.rx button[aria-pressed=true]{background:var(--pn);border-color:var(--ink);color:var(--ink);font-weight:600}.rx button[aria-pressed=true]::before{content:"";display:inline-block;width:9px;height:5px;margin:0 4px 3px 0;border:solid;border-width:0 0 2px 2px;transform:rotate(-45deg)}.rx button:disabled{cursor:default}.rx p{flex-basis:100%;color:var(--warn);font-size:14px}.rx-note{margin-top:16px}';
  document.head.append(style);

  function bar(li, src) {
    const a = li.querySelector('a.r');
    if (!a) return; // 링크 없는 줄(예시 글)
    // 어떤 공고는 주소가 목록 첫 화면이라 여러 공고가 같다 — 그때는 제목을 붙여 가른다
    const id = /bidList\.do$|nuri\.g2b\.go\.kr\/?$/.test(a.href) ? `${a.href} ${a.querySelector('b')?.textContent || ''} ${a.querySelector('p')?.textContent || ''}` : a.href; // 둘째 줄 = 발주처 · 현장
    const box = document.createElement('div'); box.className = 'rx'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', '이 글은 어땠나요');
    li.append(box);
    hash(id).then((link) => {
      const key = `${shop}|${src}|${link}`;
      box.dataset.key = key;
      for (const [kind, label] of KINDS) {
        const b = document.createElement('button'); b.type = 'button'; b.dataset.rx = kind; b.textContent = label;
        b.addEventListener('click', async () => {
          if (done[key] === kind || busy.has(key)) return;
          busy.add(key); boxes(key).forEach((x) => x.querySelector('p')?.remove());
          try {
            await post({ kind, src, link });
            reload(); done[key] = kind;
            write('localStorage', DONE, JSON.stringify(Object.fromEntries(Object.entries(done).slice(-500))));
          } catch {
            const p = document.createElement('p'); p.setAttribute('role', 'alert'); p.textContent = '저장하지 못했어요. 잠시 뒤 다시 눌러\u00a0주세요.'; boxes(key).forEach((x) => x.append(p));
          }
          busy.delete(key); paint(key);
        });
        box.append(b);
      }
      paint(key);
    });
  }

  for (const [sel, src] of [['#bids', 'bid'], ['#daum', 'daum']]) {
    const list = document.querySelector(sel);
    if (!list) continue;
    // 목록은 고를 때마다 새로 그려지므로, 새로 생긴 줄에 다시 붙인다
    const add = () => list.querySelectorAll('.rows li').forEach((li) => { if (!li.querySelector(':scope > .rx')) bar(li, src); });
    new MutationObserver(add).observe(list, { childList: true, subtree: true });
    add();
  }

  for (const main of document.querySelectorAll('#home, #v-bid, #v-daum')) {
    const p = document.createElement('p'); p.className = 'mu rx-note';
    p.textContent = '받으신 주소 번호별로 방문 수와 누른 단추를 기록해요. 이름 · 전화는 받지 않고 쿠키도 쓰지\u00a0않아요.';
    main.append(p);
  }
})();
