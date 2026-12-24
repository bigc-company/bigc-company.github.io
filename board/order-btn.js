/* 소개판 「내역서 맡기기」 (WO-674, C2). 입찰 · 다음 글 목록에 단추를 달아 상품 화면의 맞는 카드로 보내고,
   상품 화면에서는 고른 상품과 공고 이름을 문의 창 주소에 실어 준다. 네이버 화면에는 달지 않는다. */
(() => {
  const BASE = document.currentScript.src.replace(/[^/]*$/, '');
  const MAX = 200; // 공고 이름 길이
  const q = new URLSearchParams(location.search);
  const make = (href, cls, label) => { const a = document.createElement('a'); a.href = href; a.className = cls; a.textContent = label; return a; };
  const style = document.createElement('style');
  style.textContent = '.ob{display:flex;align-items:center;justify-content:center;min-height:44px;margin:0 16px 14px;border:1px solid var(--ln2);border-radius:10px;font-weight:600}'
    + '.ob-top{margin:12px 0 0;background:var(--pn)}.ob-nt{color:var(--ink2);font-size:14px;margin-bottom:8px}';
  document.head.append(style);

  const bids = document.querySelector('#bids');
  if (bids) {
    const add = () => bids.querySelectorAll('.rows li').forEach((li) => {
      if (li.querySelector('.ob')) return;
      const name = (li.querySelector('.r b')?.textContent || '').slice(0, MAX);
      li.append(make(`/interior/samples/?from=board&notice=${encodeURIComponent(name)}#public`, 'ob', '내역서 맡기기'));
    });
    new MutationObserver(add).observe(bids, { childList: true, subtree: true });
    add();
  }

  const daum = document.querySelector('#daum');
  if (daum) daum.before(make('/interior/samples/?from=board#private', 'ob ob-top', '내역서 맡기기'));

  const cards = document.querySelectorAll('a[data-order]');
  if (cards.length) {
    const notice = (q.get('notice') || '').slice(0, MAX);
    cards.forEach((a) => {
      const u = new URL(a.getAttribute('href'), location.href);
      u.searchParams.set('order', a.dataset.order);
      if (notice && a.dataset.order === 'public') u.searchParams.set('notice', notice);
      if (q.get('from')) u.searchParams.set('from', q.get('from'));
      a.href = u.href;
      if (notice && a.dataset.order === 'public') {
        const p = document.createElement('p');
        p.className = 'ob-nt';
        p.textContent = `고른 공고: ${notice}`;
        a.before(p);
      }
    });
  }
})();
