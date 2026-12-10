/* WO-405 영업 중 가게 판 — 아래 창 · 영상 · 넘기기 · 누른 카드 주소. 자료는 #data(JSON). */
(function () {
  var D = JSON.parse(document.getElementById('data').textContent), L = D.t, root = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // 아래 창이 주소를 c/<카드>/로 바꾸므로 링크 · 영상 주소를 먼저 절대 주소로
  var here = location.href, base = new URL(D.base, here).href, cbase = new URL(D.cb, here).href;
  function abs(u) { return new URL(u, base).href; }
  document.querySelectorAll('a[href]').forEach(function (a) { var h = a.getAttribute('href'); if (!/^(https?:|#|mailto:)/.test(h)) a.href = new URL(h, here).href; });
  document.querySelectorAll('video[data-src]').forEach(function (v) { v.dataset.src = new URL(v.dataset.src, here).href; v.poster = new URL(v.getAttribute('poster'), here).href; });

  // 밝게 / 어둡게
  var tb = document.querySelector('[data-theme-btn]');
  if (tb) tb.onclick = function () { var dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; root.dataset.theme = dark ? 'light' : 'dark'; try { localStorage.setItem('bigc-theme', root.dataset.theme); } catch (e) {} };

  // 카드 영상: 보일 때만 재생
  var vids = [].slice.call(document.querySelectorAll('.card video'));
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { var v = e.target; if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); }); }, { threshold: .5 });
    vids.forEach(function (v) { io.observe(v); });
  }

  // 아래 창
  var byId = {}; D.cards.forEach(function (c) { byId[c.id] = c; });
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  var FINGER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10"/><path d="M12 10V9a1.5 1.5 0 0 1 3 0v2"/><path d="M15 11a1.5 1.5 0 0 1 3 0v3.5a6 6 0 0 1-6 6h-.6a5 5 0 0 1-3.9-1.9L4.8 15a1.5 1.5 0 0 1 2.3-1.9L9 15"/></svg>';
  var X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  function extra(c) {
    var h = '';
    if (c.check) {
      h += '<table class="chk"><thead><tr><th>' + esc(L.chkWhat) + '</th><th style="text-align:right">' + esc(L.chkOurs) + '</th><th style="text-align:right">' + esc(L.chkAvg) + '</th></tr></thead><tbody>';
      c.check.forEach(function (r) { h += '<tr' + (r.bad ? ' class="bad"' : '') + '><td>' + esc(r.k) + '</td><td class="n">' + esc(r.v) + '</td><td class="n avg">' + esc(r.a) + '</td></tr>'; });
      h += '</tbody></table><p class="note">' + esc(L.chkNote) + '</p>';
    }
    if (c.reviews) c.reviews.forEach(function (r, i) {
      h += '<div class="rv" data-i="' + i + '"><div class="who"><span><span class="stars" aria-label="' + r.별 + '/5">' + '★★★★★'.slice(0, r.별) + '<span style="color:var(--line2)">' + '★★★★★'.slice(r.별) + '</span></span> · ' + esc(r.이름) + '</span><span>' + esc(r.언제) + '</span></div><q>' + esc(r.글) + '</q>' +
        '<div class="tabs" role="group" aria-label="' + esc(L.draftLang) + '"><button type="button" data-l="en" aria-pressed="true">English</button><button type="button" data-l="fil" aria-pressed="false">Filipino</button></div>' +
        '<p class="draft">' + esc(r.초안.en) + '</p><button type="button" class="copy">' + esc(L.copy) + '</button></div>';
    });
    if (c.reviews) h += '<p class="note">' + esc(L.draftNote) + '</p>';
    if (c.sample) h += '<div class="sv"><video controls playsinline preload="none" poster="' + esc(abs(c.sample.jpg)) + '" src="' + esc(abs(c.sample.webm)) + '"></video></div><p class="note">' + esc(c.sampleNote) + '</p>';
    if (c.note) h += '<p class="note">' + esc(c.note) + '</p>';
    if (c.ai) { // WO-425: AI 검색 점검표 · 방문 경로 표(숫자 비움) · 단서 · 구글 원문
      var A = c.ai;
      h += '<p class="ai-line">' + esc(A.line) + '</p><table class="chk aiq"><thead><tr>' + A.qHead.map(function (x, i) { return '<th' + (i ? ' class="c"' : '') + '>' + esc(x) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        A.q.map(function (q, i) { return '<tr><td><span class="qn">' + (i + 1) + '</span>' + esc(q) + '</td><td class="c">–</td><td class="c">–</td><td class="c">–</td></tr>'; }).join('') + '</tbody></table><p class="note">' + esc(A.qNote) + '</p>';
      h += '<table class="chk ait"><thead><tr><th>' + esc(A.tHead[0]) + '</th><th style="text-align:right">' + esc(A.tHead[1]) + '</th></tr></thead><tbody>' + A.t.map(function (r, i) { return '<tr' + (i === 2 ? ' class="hl"' : '') + '><td>' + esc(r) + '</td><td class="n avg">–</td></tr>'; }).join('') + '</tbody></table><p class="note">' + esc(A.tNote) + '</p>';
      h += '<div class="cav">' + (A.cav ? '<p class="cav-t">' + esc(A.cav) + '</p>' : '') + '<p class="cav-h">' + esc(A.srcH) + '</p>' + A.quotes.map(function (x) { return '<blockquote lang="en">' + esc(x.en) + '</blockquote>' + (L.lang === 'ko' ? '<p class="cav-ko">' + esc(x.ko) + '</p>' : ''); }).join('') + '</div>';
    }
    return h;
  }
  function body(c) {
    var v = c.v ? '<div class="sh-v"><video muted loop playsinline ' + (reduce ? 'controls ' : 'autoplay ') + 'poster="' + esc(abs(c.v.jpg)) + '" src="' + esc(abs(c.v.webm)) + '"></video></div>' : '';
    var t = c.try ? '<a class="try" href="' + esc(abs(c.try.href)) + '" target="_blank" rel="noopener">' + esc(L.tryIt) + '</a><p class="hint">' + FINGER + '<span>' + esc(c.try.hint) + '</span></p>' : '';
    var more = '<details class="more-d"><summary>' + esc(L.more) + '</summary><ol>' + c.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>' + (c.src ? '<p class="src">' + esc(c.src) + '</p>' : '') + '</details>';
    return '<div class="grabber"></div><div class="sh-head"><div style="flex:1"><h2 id="sh-t">' + esc(c.title) + '</h2>' + (c.id === 'check' ? '' : '<span class="sh-st' + (c.cond ? '' : ' ok') + '">' + esc(c.cond || L.ok) + '</span>') + '</div><button type="button" class="x" aria-label="' + esc(L.close) + '">' + X + '</button></div>' +
      v + '<dl class="ba"><div><dt>' + esc(L.now) + '</dt><dd>' + esc(c.now) + '</dd></div><div><dt>' + esc(L.after) + '</dt><dd>' + esc(c.after) + '</dd></div></dl>' + extra(c) + t + more;
  }
  function wire(sh) {
    sh.querySelectorAll('.rv').forEach(function (box) {
      var r = byId.reply.reviews[+box.dataset.i], d = box.querySelector('.draft'), lang = 'en';
      box.querySelectorAll('[data-l]').forEach(function (b) { b.onclick = function () { lang = b.dataset.l; d.textContent = r.초안[lang]; box.querySelectorAll('[data-l]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); }; });
      box.querySelector('.copy').onclick = function (e) { var b = e.currentTarget; (navigator.clipboard ? navigator.clipboard.writeText(r.초안[lang]) : Promise.reject()).then(function () { b.textContent = L.copied; }, function () { b.textContent = L.copyFail; }); };
    });
  }
  if (D.single) { var s = document.querySelector('.sheet'); s.innerHTML = body(byId[D.single]); wire(s); return; }

  var scrim = document.createElement('div'), sheet = document.createElement('div'), last = null, openId = null;
  scrim.className = 'scrim'; sheet.className = 'sheet'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-labelledby', 'sh-t'); sheet.tabIndex = -1;
  scrim.hidden = sheet.hidden = true; document.body.append(scrim, sheet);
  function open(id, push) {
    var c = byId[id]; if (!c) return; last = document.activeElement; openId = id;
    sheet.innerHTML = body(c); wire(sheet); scrim.hidden = sheet.hidden = false; sheet.scrollTop = 0; // WO-425: 앞 카드에서 내린 자리를 이어받지 않게 document.body.style.overflow = 'hidden';
    requestAnimationFrame(function () { requestAnimationFrame(function () { scrim.classList.add('on'); sheet.classList.add('on'); sheet.focus({ preventScroll: true }); }); });
    sheet.querySelector('.x').onclick = function () { close(true); };
    vids.forEach(function (v) { v.pause(); });
    if (push !== false) try { history.pushState({ c: id }, '', cbase + 'c/' + id + '/'); } catch (e) {}
  }
  function close(back) {
    if (!openId) return; openId = null; scrim.classList.remove('on'); sheet.classList.remove('on'); document.body.style.overflow = '';
    var v = sheet.querySelector('video'); if (v) v.pause();
    setTimeout(function () { if (!openId) { scrim.hidden = sheet.hidden = true; sheet.innerHTML = ''; } }, 320);
    if (last) last.focus({ preventScroll: true });
    if (back && history.state && history.state.c) history.back();
  }
  scrim.onclick = function () { close(true); };
  addEventListener('keydown', function (e) { if (e.key === 'Escape') close(true); });
  addEventListener('popstate', function () { if (openId) close(false); else if (history.state && history.state.c) open(history.state.c, false); });
  document.querySelectorAll('[data-open]').forEach(function (b) { b.addEventListener('click', function () { open(b.dataset.open); }); });
  var q = new URLSearchParams(location.search).get('c'); if (q && byId[q]) open(q, false);

  // WO-412 시안 2: 지금 ↔ 고친 뒤 한 장에서 바꾸기 (1.8초 뒤 한 번만 「고친 뒤」로 넘어가고 멈춤, 단추로 되돌려 봄)
  var fl = document.querySelector('[data-flip]');
  if (fl) {
    var fb = [].slice.call(document.querySelectorAll('.flip-seg [data-f]')), ft = null;
    function show(i) { fl.classList.toggle('on', i === 1); fb.forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.f === i); }); }
    fb.forEach(function (b) { b.onclick = function () { clearTimeout(ft); show(+b.dataset.f); }; });
    if (!reduce) ft = setTimeout(function () { show(1); }, 1800);
  }

  // 넘기는 카드: 몇 번째 · 점 · 화살표
  var sw = document.querySelector('.swipe');
  if (sw) {
    var cards = [].slice.call(sw.children), dots = document.querySelector('.dots'), cnt = document.querySelector('.count'), pv = document.querySelector('[data-prev]'), nx = document.querySelector('[data-next]');
    dots.innerHTML = cards.map(function () { return '<i></i>'; }).join('');
    function cur() { var w = cards[0].getBoundingClientRect().width + 12; return Math.min(cards.length - 1, Math.round(sw.scrollLeft / w)); }
    function upd() { var i = cur(); cnt.textContent = (i + 1) + ' / ' + cards.length; [].forEach.call(dots.children, function (d, k) { d.classList.toggle('on', k === i); }); pv.disabled = i === 0; nx.disabled = sw.scrollLeft + sw.clientWidth >= sw.scrollWidth - 4; }
    function go(d) { var w = cards[0].getBoundingClientRect().width + 12; sw.scrollBy({ left: d * w, behavior: reduce ? 'auto' : 'smooth' }); }
    pv.onclick = function () { go(-1); }; nx.onclick = function () { go(1); };
    sw.addEventListener('scroll', function () { requestAnimationFrame(upd); }, { passive: true }); upd();
  }
})();
