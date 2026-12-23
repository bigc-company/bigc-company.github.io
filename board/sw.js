/* 소개판 알림 받기 (WO-675). 알림을 띄우고, 누르면 그 목록을 연다. 화면을 저장하거나 가로채지 않는다 */
addEventListener('install', () => skipWaiting());
addEventListener('activate', (e) => e.waitUntil(clients.claim()));

addEventListener('push', (e) => e.waitUntil((async () => {
  let m = null;
  try { m = e.data.json(); } catch { /* 아래 기본 글 */ }
  const bid = m?.kind === 'bid', tag = bid ? 'board-bid' : 'board-daum', what = bid ? '새 입찰' : '새 글';
  if (!m?.n) return registration.showNotification('새 글이 올라왔어요', { tag, body: '누르면 목록이 열려요.', icon: '../_s/apple-touch-icon-180.png', data: { url: '/board/' }, lang: 'ko' });
  // 같은 조건의 아직 안 본 알림이 있으면 건수를 더해 하나로 둔다
  const [old] = await registration.getNotifications({ tag });
  if (old?.data?.n && old.data.url === m.url) m = { ...m, n: m.n + old.data.n, more: m.more || old.data.more, at: [...new Set([...old.data.at, ...m.at])] };
  const count = `${what} ${m.n}건${m.more ? ' 이상' : ''}`;
  await registration.showNotification(m.at.length === 1 ? `${m.at[0]} ${count}` : count, {
    tag, renotify: true, lang: 'ko', icon: '../_s/apple-touch-icon-180.png', data: m,
    body: m.at.length === 1 ? '누르면 목록이 열려요.' : m.at.join(', '),
  });
})()));

addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil((async () => {
    let to = new URL(e.notification.data?.url || '/board/', location.origin);
    if (to.origin !== location.origin) to = new URL('/board/', location.origin);
    to.searchParams.set('t', Date.now()); // 같은 주소가 열려 있어도 새로 읽게
    const open = (await clients.matchAll({ type: 'window' })).find((c) => /^\/board\/(?:bids\/)?(?:index\.html)?$/.test(new URL(c.url).pathname)); // 고르기 · 목록 화면만
    if (open) {
      try { await open.focus(); if (await open.navigate(to.href)) return; } catch { /* 새 창으로 */ }
    }
    await clients.openWindow(to.href);
  })());
});
