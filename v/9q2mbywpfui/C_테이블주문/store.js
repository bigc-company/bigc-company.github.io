/* WO-380 table QR ordering — sample store shared by order.html (guest phone) and staff.html (staff / owner).
   No server: table state lives in localStorage on this one device. A real build keeps it on a server. */
var TDB = (function () {
  var KEY = 'tdb-tableorder-v2', N = 12, H3 = 3 * 3600e3, CLEAR_SHOW = 10 * 60e3;
  // menu: same items, prices and photos as the home page sample (A_홈페이지). Bulgogi pasta is real; the rest are samples.
  var MENU = [
    { id: 'pasta', n: { en: 'Pasta', fil: 'Pasta', ko: '파스타' }, items: [
      { id: 'bp', real: 1, img: 'pasta_cream', p: 249, n: { en: 'Bulgogi Pasta', ko: '불고기 파스타' },
        d: { en: 'Creamy, rich sauce with bulgogi beef. A big serving, even for one.', fil: 'Creamy at malasa, may bulgogi beef. Malaki ang serving kahit pang-isa.', ko: '진한 크림소스에 불고기를 올렸어요. 1인분도 양이 넉넉해요.' },
        o: [{ id: 'xb', p: 60, n: { en: 'Extra bulgogi', fil: 'Dagdag na bulgogi', ko: '불고기 추가' } }] },
      { id: 'kc', hot: 1, p: 229, n: { en: 'Kimchi Cream Pasta', ko: '김치 크림 파스타' },
        d: { en: 'Cream sauce with a little kimchi heat.', fil: 'Cream sauce na may konting anghang ng kimchi.', ko: '크림소스에 김치를 넣어 살짝 매콤해요.' }, lv: 1 }] },
    { id: 'beef', n: { en: 'Beef', fil: 'Baka', ko: '소고기' }, items: [
      { id: 'bb', img: 'beef_sizzle', p: 279, n: { en: 'Beef Bulgogi Plate', ko: '소불고기 정식' },
        d: { en: 'Soy-marinated beef with rice and banchan.', fil: 'Beef na may toyo-marinade, kanin at banchan.', ko: '간장 양념 소고기에 밥과 밑반찬이 나와요.' },
        o: [{ id: 'xr', p: 25, n: { en: 'Extra rice', fil: 'Dagdag na kanin', ko: '밥 추가' } }] },
      { id: 'sb', hot: 1, img: 'beef_spicy2', p: 269, n: { en: 'Spicy Beef Stir-fry', ko: '매운 소고기 볶음' },
        d: { en: 'Beef and onions in gochujang sauce, with rice.', fil: 'Beef at sibuyas sa gochujang sauce, may kanin.', ko: '소고기와 양파를 고추장 양념에 볶았어요. 밥이 함께 나와요.' }, lv: 1,
        o: [{ id: 'xr', p: 25, n: { en: 'Extra rice', fil: 'Dagdag na kanin', ko: '밥 추가' } }] },
      { id: 'bs', share: 1, img: 'table_set', p: 649, n: { en: 'Beef Bulgogi Sharing Plate', ko: '소불고기 나눠 먹기' },
        d: { en: 'A big plate for three or four, rice on the side.', fil: 'Malaking plato para sa tatlo o apat, may kanin.', ko: '서너 명이 나눠 먹는 큰 접시예요. 밥이 함께 나와요.' },
        o: [{ id: 'xr', p: 25, n: { en: 'Extra rice', fil: 'Dagdag na kanin', ko: '밥 추가' } }] }] },
    { id: 'drinks', n: { en: 'Mocktails', fil: 'Mocktails', ko: '음료' }, items: [
      { id: 'yz', p: 129, n: { en: 'Yuzu Mocktail', ko: '유자 에이드' }, d: { en: 'Citrus and soda, no alcohol.', fil: 'Citrus at soda, walang alak.', ko: '유자청에 탄산수를 섞었어요.' }, ice: 1 },
      { id: 'sm', p: 139, n: { en: 'Strawberry Milk Mocktail', ko: '딸기 우유' }, d: { en: 'Strawberry and milk, no alcohol.', fil: 'Strawberry at gatas, walang alak.', ko: '딸기와 우유를 섞었어요.' }, ice: 1 },
      { id: 'gg', p: 119, n: { en: 'Green Grape Ade', ko: '청포도 에이드' }, d: { en: 'Green grape and soda, no alcohol.', fil: 'Green grape at soda, walang alak.', ko: '청포도청에 탄산수를 섞었어요.' }, ice: 1 }] }
  ];
  var BYID = {}; MENU.forEach(function (c) { c.items.forEach(function (it) { BYID[it.id] = it; }); });
  function pick(o, l) { return o[l] || o.en; }

  var bc = null; try { bc = new BroadcastChannel('tdb-tableorder'); } catch (e) {}
  var subs = [];
  function uid(p) { return p + Math.random().toString(36).slice(2, 8); }
  function raw() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }
  function now(s) { return Date.now() + ((s || raw() || {}).skew || 0); }

  // sample tables so the board looks like a lunch rush
  function seed() {
    var t0 = Date.now(), m = 60e3, s = { v: 2, mode: 'seat', skew: 0, tables: {}, orders: [], reqs: [], phones: {}, out: { gg: 1 } };
    for (var i = 1; i <= N; i++) s.tables[i] = { st: 'empty' };
    function open(t, ago) { var sid = uid('S'); s.tables[t] = { st: 'open', sid: sid, at: t0 - ago * m, last: t0 - ago * m }; s.phones[sid] = 1 + (t % 3); return sid; }
    function ord(t, sid, ago, st, lines) { s.orders.push({ id: uid('O'), t: t, sid: sid, at: t0 - ago * m, st: st, lines: lines.map(function (l) { return { k: l[0], q: l[1], x: l[2] || [], lv: l[3] || '' }; }), note: '' }); s.tables[t].last = t0 - ago * m; }
    var a = open(1, 38); ord(1, a, 34, 'served', [['bp', 2], ['yz', 2]]); ord(1, a, 6, 'cooking', [['bb', 1, ['xr']]]);
    var b = open(3, 62); ord(3, b, 58, 'served', [['bs', 1, ['xr']], ['gg', 3], ['sm', 1]]);
    s.tables[3].st = 'bill'; s.tables[3].pay = 'counter'; s.reqs.push({ id: uid('R'), t: 3, sid: b, type: 'bill', at: t0 - 2 * m });
    s.tables[4] = { st: 'pending', why: 'seat', at: t0 - 1 * m };
    s.tables[6] = { st: 'cleared', closedAt: t0 - 3 * m };
    var c = open(7, 21); ord(7, c, 17, 'served', [['sb', 2, ['xr'], 'reg'], ['yz', 1]]); s.reqs.push({ id: uid('R'), t: 7, sid: c, type: 'banchan', at: t0 - 1 * m });
    var d = open(9, 9); ord(9, d, 4, 'new', [['kc', 1, [], 'mild'], ['bp', 1, ['xb']], ['sm', 2]]); s.reqs.push({ id: uid('R'), t: 9, sid: d, type: 'water', at: t0 - 0.5 * m });
    return s;
  }
  function load() { var s = raw(); if (!s || s.v !== 2) { s = seed(); write(s); } return sweep(s); }
  function write(s) { localStorage.setItem(KEY, JSON.stringify(s)); }
  function save(s) { write(s); if (bc) bc.postMessage(1); subs.forEach(function (f) { f(); }); }
  // safety net: a table with no order for 3 hours closes by itself; a cleared table shows as cleared for 10 minutes
  function sweep(s) {
    var n = now(s), ch = false;
    for (var t in s.tables) { var tb = s.tables[t];
      if ((tb.st === 'open' || tb.st === 'bill') && n - (tb.last || tb.at) > H3) { s.tables[t] = { st: 'cleared', closedAt: n, auto: 1 }; ch = true; }
      else if (tb.st === 'pending' && n - tb.at > H3) { s.tables[t] = { st: 'empty' }; ch = true; }
      else if (tb.st === 'cleared' && n - tb.closedAt > CLEAR_SHOW) { s.tables[t] = { st: 'empty' }; ch = true; } }
    if (ch) { s.reqs = s.reqs.filter(function (r) { var tb = s.tables[r.t]; return tb.sid === r.sid; }); write(s); }
    return s;
  }
  function lineTotal(l) { var it = BYID[l.k], p = it.p; (l.x || []).forEach(function (x) { (it.o || []).forEach(function (o) { if (o.id === x) p += o.p; }); }); return p * l.q; }
  function orderTotal(o) { return o.lines.reduce(function (a, l) { return a + lineTotal(l); }, 0); }
  function sessionOrders(s, t) { var sid = s.tables[t].sid; return sid ? s.orders.filter(function (o) { return o.t == t && o.sid === sid; }) : []; }
  function sessionTotal(s, t) { return sessionOrders(s, t).reduce(function (a, o) { return a + orderTotal(o); }, 0); }

  var api = {
    N: N, MENU: MENU, BYID: BYID, pick: pick, load: load, now: function () { return now(); }, lineTotal: lineTotal, orderTotal: orderTotal,
    sessionOrders: sessionOrders, sessionTotal: sessionTotal,
    // staff: seat a table (opens ordering) — also clears a pending seat request
    seat: function (t) { var s = load(), tb = s.tables[t];
      if (tb.st === 'pending') return api.confirm(t);
      var sid = uid('S'); s.tables[t] = { st: 'open', sid: sid, at: now(s), last: now(s) }; s.phones[sid] = 0; save(s); return sid; },
    // staff: confirm a pending table; a held first order goes to the kitchen
    confirm: function (t) { var s = load(), tb = s.tables[t]; if (tb.st !== 'pending') return;
      var sid = tb.sid || uid('S'); s.tables[t] = { st: 'open', sid: sid, at: now(s), last: now(s) }; s.phones[sid] = s.phones[sid] || 0;
      s.orders.forEach(function (o) { if (o.t == t && o.sid === sid && o.st === 'held') o.st = 'new'; }); save(s); },
    // staff: payment done -> session ends; phones in it can no longer order
    close: function (t) { var s = load(); var sid = s.tables[t].sid; s.tables[t] = { st: 'cleared', closedAt: now(s) };
      s.reqs = s.reqs.filter(function (r) { return !(r.t == t && r.sid === sid); }); save(s); },
    reject: function (t) { var s = load(); s.orders = s.orders.filter(function (o) { return !(o.t == t && o.st === 'held'); }); s.tables[t] = { st: 'empty' }; save(s); },
    // guest: join the open session on scan (the phone keeps the session id)
    join: function (t, sid) { var s = load(); s.phones[sid] = (s.phones[sid] || 0) + 1; write(s); },
    // guest: send an order. open -> kitchen. empty + 'confirm' mode -> held until staff confirms.
    order: function (t, sid, lines, note) { var s = load(), tb = s.tables[t], n = now(s);
      if (tb.st === 'open' || tb.st === 'bill') { if (tb.sid !== sid) return { err: 'closed' };
        s.orders.push({ id: uid('O'), t: t, sid: sid, at: n, st: 'new', lines: lines, note: note || '' }); tb.last = n; if (tb.st === 'bill') { tb.st = 'open'; s.reqs = s.reqs.filter(function (r) { return !(r.t == t && r.type === 'bill'); }); } save(s); return { ok: 1, sid: sid }; }
      if ((tb.st === 'empty' || tb.st === 'cleared') && s.mode === 'confirm') { var nsid = uid('S');
        s.tables[t] = { st: 'pending', why: 'order', sid: nsid, at: n }; s.phones[nsid] = 1;
        s.orders.push({ id: uid('O'), t: t, sid: nsid, at: n, st: 'held', lines: lines, note: note || '' }); save(s); return { held: 1, sid: nsid }; }
      return { err: 'closed' }; },
    // guest: ask staff to seat (seat mode, table not open yet)
    askSeat: function (t) { var s = load(), tb = s.tables[t]; if (tb.st === 'empty' || tb.st === 'cleared') { s.tables[t] = { st: 'pending', why: 'seat', at: now(s) }; save(s); } },
    request: function (t, sid, type, pay) { var s = load(), tb = s.tables[t]; if (tb.sid !== sid) return false;
      if (s.reqs.some(function (r) { return r.t == t && r.sid === sid && r.type === type; })) return true;
      s.reqs.push({ id: uid('R'), t: t, sid: sid, type: type, at: now(s) }); if (type === 'bill') { tb.st = 'bill'; tb.pay = pay || 'counter'; } save(s); return true; },
    doneReq: function (id) { var s = load(); s.reqs = s.reqs.filter(function (r) { return r.id !== id; }); save(s); },
    setOrder: function (id, st) { var s = load(); s.orders.forEach(function (o) { if (o.id === id) o.st = st; }); save(s); },
    claim: function (id, who) { var s = load(); s.reqs.forEach(function (r) { if (r.id === id) r.by = who; }); save(s); },
    soldOut: function (k) { var s = load(); s.out = s.out || {}; if (s.out[k]) delete s.out[k]; else s.out[k] = 1; save(s); },
    setMode: function (m) { var s = load(); s.mode = m; save(s); },
    later: function (h) { var s = load(); s.skew = (s.skew || 0) + h * 3600e3; save(s); },
    reset: function () { localStorage.removeItem(KEY); save(load()); },
    on: function (f) { subs.push(f); if (bc) bc.onmessage = function () { subs.forEach(function (g) { g(); }); };
      addEventListener('storage', function (e) { if (e.key === KEY) f(); }); setInterval(f, 1500); },
    ago: function (ms, l) { var m = Math.max(0, Math.round(ms / 60e3));
      if (l === 'ko') return m < 1 ? '방금' : m < 60 ? m + '분 전' : Math.floor(m / 60) + '시간 ' + (m % 60) + '분 전';
      if (l === 'fil') return m < 1 ? 'ngayon lang' : m < 60 ? m + ' min na' : Math.floor(m / 60) + ' h ' + (m % 60) + ' min na';
      return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : Math.floor(m / 60) + ' h ' + (m % 60) + ' min ago'; },
    peso: function (n) { return '₱' + n.toLocaleString('en-PH'); }
  };
  return api;
})();
