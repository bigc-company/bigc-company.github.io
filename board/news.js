/* WO-896: /board/news/ only. The page holds every link as plain lists (news.py writes them, robots and no-script readers use them);
   here the same <a> elements are moved under a map: 시도 -> 시군구 -> 공종. Nothing is fetched and no address is changed. */
(() => { const run = () => {
  const POS = ['인천', '서울', '경기', '강원', '충남', '세종', '충북', '경북', '전북', '대전', '대구', '울산', '광주', '전남', '경남', '부산', '제주'];
  const main = document.getElementById('main'), root = document.documentElement, by = {};
  try {
    for (const ul of main.querySelectorAll(':scope>ul.links')) {
      const [a, ...s] = decodeURIComponent(ul.querySelector('a').getAttribute('href')).split('/')[3].split('-');
      if (!POS.includes(a)) throw new Error(a);
      (by[a] ??= []).push({ n: s.join('-'), ul });
    }
  } catch (e) { console.warn('news map', e); root.classList.remove('nx'); return; } // the plain lists stay
  const lists = Object.values(by).flat(); if (!lists.length) { root.classList.remove('nx'); return; }
  const top = Math.max(...Object.values(by).map((x) => x.length)), links = lists.reduce((n, x) => n + x.ul.children.length, 0);
  const box = document.createElement('div'); box.className = 'nw';
  box.innerHTML = `<section class="card" aria-labelledby="nw-h"><div class="ch"><h2 id="nw-h">지역</h2><small class="lg">숫자는 시군구 수, 많을수록 진해요</small></div><div class="map">${POS.map((n) => { const c = by[n]?.length;
    return c ? `<button type="button" class="ar" data-a="${n}" aria-pressed="false" style="--h:${Math.round(6 + 34 * Math.sqrt(c / top))}%">${n}<small>${c}곳</small></button>` : `<span class="ar no">${n}<small>자료 없음</small></span>`; }).join('')}<span class="ar wide no">모두 ${lists.length}곳<small>자료 ${links}개</small></span></div></section><section class="card" id="nw-l" aria-live="polite"><p class="mu">지역을 누르면 시군구가 나와요.</p></section>`;
  const out = box.querySelector('#nw-l');
  for (const { ul } of lists) {
    const n = ul.children.length; ul.previousElementSibling.remove(); ul.remove(); ul.className = n === 2 || n === 4 ? 'nt w2' : 'nt';
    for (const l of ul.querySelectorAll('a')) { l.setAttribute('aria-label', l.textContent); l.textContent = l.textContent.replace(/^아파트 | (입찰|인허가)$/g, ''); }
  }
  function show(a, s) {
    for (const b of box.querySelectorAll('[data-a]')) b.setAttribute('aria-pressed', b.dataset.a === a);
    out.innerHTML = `<div class="ch"><h2>${a}</h2><small class="lg">${by[a].length}곳</small></div><div></div>`;
    for (const x of by[a]) {
      const d = document.createElement('div'), on = x.n === s; d.className = 'nl';
      d.innerHTML = `<h3><button type="button" data-s="${x.n}" aria-expanded="${on}">${x.n}<small>자료 ${x.ul.children.length}개</small><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button></h3>`;
      x.ul.hidden = !on; d.append(x.ul); out.lastElementChild.append(d);
    }
  }
  const keep = (v) => history.replaceState(null, '', '#' + v); // 「뒤로」 comes back to the same place
  box.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.a) { show(b.dataset.a); keep(b.dataset.a); return; }
    const o = b.getAttribute('aria-expanded') !== 'true', a = box.querySelector('[data-a][aria-pressed=true]').dataset.a;
    b.setAttribute('aria-expanded', o); b.parentElement.nextElementSibling.hidden = !o; keep(o ? `${a}-${b.dataset.s}` : a);
  });
  main.insertBefore(box, main.querySelector('.foot'));
  let at = ''; try { at = decodeURIComponent(location.hash.slice(1)); } catch { /* not ours */ }
  const [a, ...s] = at.split('-'); if (by[a]) show(a, s.join('-'));
};
  // added from the head without waiting, so it may arrive before or after the page is read
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', run); else run();
})();
