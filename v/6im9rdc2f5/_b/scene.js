/* WO-436 첫 화면 장면. 시간 t(ms) 하나로 화면 상태를 정한다 → 멈춤 · 단계 건너뛰기 · 다시 돌기가 같은 함수로 된다. */
(function () {
  var root = document.getElementById('ais');
  if (!root) return;
  // 요일마다 영업시간이 다른 가게: 마닐라 오늘 요일의 줄로 바꾼다(0 = 일요일)
  var dow = new Date(Date.now() + 8 * 3600e3).getUTCDay();
  // 별점 줄: 「★ 4.9 (2,193) · 업종」이 한 줄에 안 들어가면 업종을 「·」 없이 둘째 줄로(가운뎃점 · 업종 가운데서 꺾이지 않게)
  function fitRt() {
    [].forEach.call(root.querySelectorAll('.pc-rt'), function (el) {
      var c = el.querySelector('.rt-c'); if (!c) return;
      el.classList.remove('two');
      if (el.scrollWidth > el.clientWidth + 1 || c.getBoundingClientRect().top - el.getBoundingClientRect().top > 4) el.classList.add('two');
    });
  }
  fitRt(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitRt);
  [].forEach.call(root.querySelectorAll('[data-wk]'), function (el) { try { el.textContent = JSON.parse(el.getAttribute('data-wk'))[dow]; } catch (e) {} });
  var ph = root.querySelector('.ph');
  var scr = ph.querySelector('.ph-scr');
  var typed = ph.querySelector('.ch-typed');
  var Q = typed.getAttribute('data-q');
  var tap = ph.querySelector('.tap');
  var bars = root.querySelectorAll('.ais-prog b');
  var steps = root.querySelectorAll('.ais-steps li');
  var cap = root.querySelector('.ais-cap');
  var caps = JSON.parse(root.getAttribute('data-caps'));
  var pp = root.querySelector('.ais-pp');
  var ppLabel = JSON.parse(pp.getAttribute('data-labels'));

  // 시각표(ms). 한 바퀴 15초.
  var T = { type0: 300, cps: 80, sent: 1750, think: 1950, ans: 2750, tap1: 5650, web: 6000, fil: 7250, ko: 8400, tap2: 9300, map: 9650, pin: 9950, sheet: 10150, rv: 10900, out: 14500, end: 15000 };
  var STEP = [0, T.sent, T.web, T.map];
  var STILL = 4600; // 움직임 줄이기 · 멈춘 그림: 답이 나온 장면
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var t = reduce ? STILL : 0, last = 0, playing = !reduce, visible = true, raf = 0, prev = {};

  function stepOf(x) { return x < T.sent ? 0 : x < T.web ? 1 : x < T.map ? 2 : 3; }

  function place(el) {
    if (!el) return;
    var a = el.getBoundingClientRect(), b = scr.getBoundingClientRect();
    tap.style.left = (a.left - b.left + a.width / 2) + 'px';
    tap.style.top = (a.top - b.top + a.height / 2) + 'px';
  }

  var body = ph.querySelector('.ch-body'), us = ph.querySelector('.pc-us'), inp = ph.querySelector('.ch-in');
  var ghost = ph.querySelector('.pc-us ~ .pc-ghost'), q = ph.querySelector('.ch-q');
  function chatShift() { // 입력창이 내려간 뒤 다른 가게 칸 윗부분까지 보이게, 질문 말풍선은 가리지 않게
    var vis = scr.clientHeight - (ph.offsetHeight > 500 ? 12 : 44);
    var d = body.offsetTop + ghost.offsetTop + 30 - vis;
    var cap = q.offsetTop - 4;
    var s = d > 0 ? Math.min(d, cap) : 0;
    // WO-438: 결과 칸이 길어도 「가게 홈페이지 ›」 링크(다음에 누를 곳)는 늘 보이게 — 모자라면 질문 말풍선을 올려 보낸다
    var src = us.querySelector('.pc-src');
    var need = body.offsetTop + (src.getBoundingClientRect().bottom - body.getBoundingClientRect().top) + 8 - vis;
    if (need > s) s = need;
    return s > 0 ? -s : 0;
  }
  function render(x) {
    var n = x < T.type0 ? 0 : Math.min(Q.length, Math.floor((x - T.type0) / T.cps) + 1);
    var st = {
      typing: x >= T.type0 && x < T.sent,
      full: n === Q.length && x < T.sent,
      sent: x >= T.sent,
      think: x >= T.think && x < T.ans,
      ans: x >= T.ans,
      web: x >= T.web,
      map: x >= T.map,
      pin: x >= T.pin,
      sheet: x >= T.sheet,
      rv: x >= T.rv,
      out: x >= T.out,
      tap: (x >= T.tap1 && x < T.web) || (x >= T.tap2 && x < T.map)
    };
    var lang = x < T.fil ? 'en' : x < T.ko ? 'fil' : 'ko';
    var txt = x < T.sent ? Q.slice(0, n) : '';
    if (txt !== prev.txt) { typed.textContent = txt; prev.txt = txt; }
    for (var k in st) if (st[k] !== prev[k]) { ph.classList.toggle('s-' + k, st[k]); prev[k] = st[k]; }
    if (st.ans !== prev.ansShift) { body.style.transform = st.ans ? 'translateY(' + chatShift() + 'px)' : ''; prev.ansShift = st.ans; }
    if (lang !== prev.lang) { ph.classList.remove('l-' + prev.lang); ph.classList.add('l-' + lang); prev.lang = lang; }
    if (st.tap && !prev.tapPlaced) { place(ph.querySelector(x < T.web ? '.pc-src' : '.wb-cta .dir')); }
    prev.tapPlaced = st.tap;
    var s = stepOf(x);
    if (s !== prev.step) {
      for (var i = 0; i < steps.length; i++) steps[i].classList.toggle('cur', i === s);
      cap.innerHTML = '<i>' + (s + 1) + '</i>' + caps[s];
      prev.step = s;
    }
    // 순서 막대: 지난 칸은 가득, 지금 칸은 흐른 만큼
    for (var j = 0; j < 4; j++) {
      var a = STEP[j], b = j < 3 ? STEP[j + 1] : T.end;
      var f = x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a);
      if (reduce || !playing) f = j < s ? 1 : j === s ? (reduce ? 1 : f) : 0;
      bars[j].style.transform = 'scaleX(' + f.toFixed(3) + ')';
    }
  }

  function frame(now) {
    raf = 0;
    if (!playing || !visible) return;
    var dt = last ? Math.min(now - last, 100) : 16;
    last = now;
    t += dt; window.__aisT = t;
    if (t >= T.end) { // 처음으로: 움직임 없이 되돌린 뒤 다시 켠다
      t = 0; ph.classList.add('noanim'); render(0); void ph.offsetWidth; ph.classList.remove('noanim');
    } else render(t);
    raf = requestAnimationFrame(frame);
  }
  function run() { if (!raf && playing && visible) { last = 0; raf = requestAnimationFrame(frame); } }

  function jump(s) {
    t = s === 0 ? 0 : s === 1 ? STILL : s === 2 ? T.web + 400 : T.rv + 500;
    render(t);
    if (!reduce) { playing = true; setPP(); }
    run();
  }
  function setPP() {
    pp.setAttribute('aria-label', playing ? ppLabel[0] : ppLabel[1]);
    pp.setAttribute('aria-pressed', playing ? 'false' : 'true');
    pp.querySelector('.i-pause').style.display = playing ? '' : 'none';
    pp.querySelector('.i-play').style.display = playing ? 'none' : '';
  }

  pp.addEventListener('click', function () { playing = !playing; setPP(); render(t); run(); });
  for (var i = 0; i < steps.length; i++) (function (k) {
    steps[k].querySelector('button').addEventListener('click', function () { jump(k); });
  })(i);

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; run(); }, { threshold: 0.15 }).observe(ph);
  }
  document.addEventListener('visibilitychange', function () { visible = !document.hidden; run(); });

  // 시험용: ?t=4000 이면 그 순간에 멈춘다(캡처)
  var m = /[?&]t=(\d+)/.exec(location.search);
  if (m) { t = +m[1]; playing = false; ph.classList.add('noanim'); render(t); void ph.offsetWidth; ph.classList.remove('noanim'); setPP(); return; }

  ph.classList.add('noanim'); render(t); void ph.offsetWidth; ph.classList.remove('noanim');
  setPP();
  // 사진을 미리 풀어 둔다(처음 넘어갈 때 끊기지 않게)
  [].forEach.call(ph.querySelectorAll('img'), function (im) { if (im.decode) im.decode().catch(function () {}); });
  run();
})();
