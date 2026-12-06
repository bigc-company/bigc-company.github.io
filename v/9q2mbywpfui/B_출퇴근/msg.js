/* WO-382 owner -> staff instructions, shown in each staff member's language.
   Shared by owner.html (Korean) and staff.html (Filipino / English). No server: messages live in localStorage on this one device.
   Saved instructions are translated by a person ahead of time (no cost, no mistakes). Free sentences use a translation service in a real build;
   this sample only knows the three example sentences in FREE. bk = the translation put back into Korean, so the owner can check the meaning. */
var MSG = (function () {
  var KEY = 'ust-msg-v1';
  // same people, roles and rest days as owner.html / staff.html. l = language the person picked on their phone
  var STAFF = [
    { n: 'Ella', r: '서빙', g: 'hall', l: 'fil' }, { n: 'Joy', r: '계산', g: 'hall', l: 'en' }, { n: 'Ramon', r: '주방', g: 'kitchen', l: 'fil' },
    { n: 'Mark', r: '주방', g: 'kitchen', l: 'fil' }, { n: 'Gino', r: '설거지', g: 'kitchen', l: 'fil' }, { n: 'Bea', r: '서빙', g: 'hall', l: 'en', off: 1 },
    { n: 'Paolo', r: '주방 보조', g: 'kitchen', l: 'fil' }, { n: 'Kat', r: '서빙', g: 'hall', l: 'en' }, { n: 'Jun', r: '배달', g: 'rider', l: 'fil' },
    { n: 'Liza', r: '계산 · 마감', g: 'hall', l: 'en' }];
  var BY = {}; STAFF.forEach(function (s) { BY[s.n] = s; });
  var GROUPS = [
    { id: 'all', ko: '전원', en: 'Everyone', fil: 'Lahat' },
    { id: 'hall', ko: '홀', en: 'Floor team', fil: 'Floor team' },
    { id: 'kitchen', ko: '주방', en: 'Kitchen team', fil: 'Kitchen team' },
    { id: 'rider', ko: '배달', en: 'Rider', fil: 'Rider' }];
  function members(g) { return STAFF.filter(function (s) { return g === 'all' || s.g === g; }).map(function (s) { return s.n; }); }

  var CATS = [{ id: 'close', ko: '마감 · 청소' }, { id: 'stock', ko: '재료' }, { id: 'guest', ko: '손님 응대' }, { id: 'shift', ko: '근무 · 교대' }, { id: 'clean', ko: '위생' }];
  // ko = what the owner taps. en / fil = checked by a person. bk = each one put back into Korean
  var PRESETS = [
    { id: 'floor', c: 'close', ko: '마감 전에 주방 바닥 닦고 쓰레기 버려 주세요.',
      en: 'Before closing, please mop the kitchen floor and take out the trash.', fil: 'Bago mag-close, pakilampaso po ang sahig ng kitchen at pakitapon ang basura.',
      bk: { en: '문 닫기 전에 주방 바닥을 닦고 쓰레기를 내다 버려 주세요.', fil: '문 닫기 전에 주방 바닥을 걸레질하고 쓰레기를 버려 주세요.' } },
    { id: 'gas', c: 'close', ko: '가스 밸브 잠갔는지 확인하고 사진 보내 주세요.',
      en: 'Check that the gas valve is closed, then send me a photo.', fil: 'Pakicheck po kung sarado na ang gas valve, tapos pakisend ng picture.',
      bk: { en: '가스 밸브가 잠겼는지 확인하고 사진을 보내 주세요.', fil: '가스 밸브가 잠겼는지 확인하고 사진을 보내 주세요.' } },
    { id: 'cash', c: 'close', ko: '마감 후 현금 확인하고 금액 적어 두세요.',
      en: 'After closing, check the cash and write down the total.', fil: 'Pagka-close, pakicheck po ang cash at isulat ang total.',
      bk: { en: '문 닫은 뒤 현금을 확인하고 합계를 적어 두세요.', fil: '문 닫은 뒤 현금을 확인하고 합계를 적어 주세요.' } },
    { id: 'marinade', c: 'stock', ko: '불고기 양념 남은 양 확인하고 알려 주세요.',
      en: 'Please check how much bulgogi marinade is left and let me know.', fil: 'Pakicheck po kung gaano pa karami ang natitirang bulgogi marinade, tapos sabihan n’yo ako.',
      bk: { en: '불고기 양념이 얼마나 남았는지 확인하고 알려 주세요.', fil: '불고기 양념이 얼마나 남았는지 보고 저한테 말해 주세요.' } },
    { id: 'fridge', c: 'stock', ko: '내일 아침 재료 들어와요. 냉장고 자리 비워 두세요.',
      en: 'Supplies arrive tomorrow morning. Please make space in the fridge.', fil: 'May darating na supplies bukas ng umaga. Pakiluwagan po ang ref.',
      bk: { en: '내일 아침에 재료가 들어와요. 냉장고에 자리를 만들어 두세요.', fil: '내일 아침에 재료가 와요. 냉장고를 좀 비워 주세요.' } },
    { id: 'water', c: 'guest', ko: '손님 앉으면 물 먼저 드리고 밑반찬 설명해 주세요.',
      en: 'When guests sit down, serve water first and explain the side dishes.', fil: 'Pag umupo na ang customer, bigyan muna po ng tubig tapos i-explain ang banchan.',
      bk: { en: '손님이 앉으면 물을 먼저 드리고 밑반찬을 설명해 주세요.', fil: '손님이 앉으면 먼저 물을 드리고 반찬을 설명해 주세요.' } },
    { id: 'refill', c: 'guest', ko: '리필 요청은 바로 가져다 주세요. 기다리게 하지 마세요.',
      en: 'Bring refills right away when guests ask. Don’t keep them waiting.', fil: 'Pag may humingi ng refill, dalhin agad. Huwag po nating paghintayin ang customer.',
      bk: { en: '손님이 리필을 달라고 하면 바로 가져가세요. 기다리게 하지 마세요.', fil: '리필을 달라고 하면 바로 가져가세요. 손님을 기다리게 하지 맙시다.' } },
    { id: 'spice', c: 'guest', ko: '주문 받을 때 맵기와 음료 얼음 여부를 꼭 물어보세요.',
      en: 'When you take an order, always ask about spice level and ice for drinks.', fil: 'Pag nagte-take ng order, laging itanong kung gaano kaanghang at kung gusto nila ng yelo sa drinks.',
      bk: { en: '주문을 받을 때 맵기와 음료 얼음을 꼭 물어보세요.', fil: '주문을 받을 때 얼마나 맵게 할지, 음료에 얼음을 넣을지 늘 물어보세요.' } },
    { id: 'lunch', c: 'shift', ko: '오늘 점심에 손님 많아요. 휴식은 2시 이후에 돌아가며 해 주세요.',
      en: 'Lunch will be busy today. Please take breaks in turns after 2 PM.', fil: 'Maraming customer mamayang lunch. Salitan po tayo sa break pagkatapos ng 2 PM.',
      bk: { en: '오늘 점심은 바쁠 거예요. 휴식은 오후 2시 뒤에 돌아가며 하세요.', fil: '이따 점심에 손님이 많아요. 휴식은 오후 2시 뒤에 번갈아 해요.' } },
    { id: 'handover', c: 'shift', ko: '교대할 때 다음 사람에게 남은 주문 꼭 넘겨 주세요.',
      en: 'At shift change, hand over any open orders to the next person.', fil: 'Pag shift change, i-turnover po ang mga natitirang order sa papalit sa inyo.',
      bk: { en: '교대할 때 남은 주문을 다음 사람에게 넘겨 주세요.', fil: '교대할 때 남은 주문을 다음 사람에게 넘겨 주세요.' } },
    { id: 'dayoff', c: 'shift', ko: '내일 쉬어야 하는 사람은 오늘 안에 알려 주세요.',
      en: 'If you need tomorrow off, tell me before today ends.', fil: 'Kung may kailangang mag-day off bukas, pakisabi po sa akin ngayong araw.',
      bk: { en: '내일 쉬어야 하면 오늘이 끝나기 전에 말해 주세요.', fil: '내일 쉬어야 하는 사람은 오늘 안에 저한테 말해 주세요.' } },
    { id: 'hands', c: 'clean', ko: '주방에 들어오기 전에 손 씻고 모자 써 주세요.',
      en: 'Wash your hands and put on a cap before you enter the kitchen.', fil: 'Bago pumasok sa kitchen, maghugas po ng kamay at magsuot ng cap.',
      bk: { en: '주방에 들어가기 전에 손을 씻고 모자를 쓰세요.', fil: '주방에 들어가기 전에 손을 씻고 모자를 쓰세요.' } },
    { id: 'date', c: 'clean', ko: '냉장고 음식에 날짜 스티커 붙여 주세요.',
      en: 'Put a date sticker on all food in the fridge.', fil: 'Lagyan po ng date sticker ang lahat ng pagkain sa ref.',
      bk: { en: '냉장고 안 음식 모두에 날짜 스티커를 붙이세요.', fil: '냉장고 음식 모두에 날짜 스티커를 붙여 주세요.' } },
    { id: 'spray', c: 'clean', ko: '테이블 닦을 때 소독 스프레이 꼭 쓰세요.',
      en: 'Use the sanitizer spray every time you wipe a table.', fil: 'Gamitin po ang sanitizer spray tuwing magpupunas ng mesa.',
      bk: { en: '테이블을 닦을 때마다 소독 스프레이를 쓰세요.', fil: '테이블을 닦을 때마다 소독 스프레이를 쓰세요.' } }];
  var PBY = {}; PRESETS.forEach(function (p) { PBY[p.id] = p; });

  // free sentences: in a real build a translation service writes en / fil the moment the owner stops typing. This sample knows only these.
  var FREE = [
    { id: 'group', ko: '오늘 6시에 단체 손님 12명 와요. 안쪽 테이블 두 개 붙여 주세요.',
      en: 'A group of 12 is coming at 6 PM today. Please put the two inside tables together.', fil: 'May darating na grupo ng 12 mamayang 6 PM. Pakidikit po ang dalawang mesa sa loob.',
      bk: { en: '오늘 오후 6시에 12명 단체가 와요. 안쪽 테이블 두 개를 붙여 주세요.', fil: '이따 오후 6시에 12명 단체가 와요. 안쪽 테이블 두 개를 붙여 주세요.' } },
    { id: 'salt', ko: '파스타 소스가 짜다는 리뷰가 있었어요. 소금을 조금 줄여 주세요.',
      en: 'A review said the pasta sauce is salty. Please use a little less salt.', fil: 'May review na maalat daw ang pasta sauce. Bawasan po nang kaunti ang asin.',
      bk: { en: '파스타 소스가 짜다는 리뷰가 있었어요. 소금을 조금 덜 넣으세요.', fil: '파스타 소스가 짜다는 리뷰가 있대요. 소금을 조금 줄여 주세요.' } },
    { id: 'yuzu', ko: '유자청 다 떨어지면 메뉴에서 품절 눌러 주세요.',
      en: 'When the yuzu syrup runs out, mark it sold out on the menu.', fil: 'Pag naubos na ang yuzu syrup, i-mark po as sold out sa menu.',
      bk: { en: '유자청이 떨어지면 메뉴에서 품절로 표시하세요.', fil: '유자청이 다 떨어지면 메뉴에서 품절로 표시해 주세요.' } },
    { id: 'by530', ko: '5시 반까지 붙여 주세요.',
      en: 'Please put them together by 5:30.', fil: 'Pakidikit po bago mag-5:30.',
      bk: { en: '5시 반까지 붙여 주세요.', fil: '5시 반 전에 붙여 주세요.' } }];
  var FBY = {}; FREE.forEach(function (f) { FBY[f.id] = f; });
  function norm(t) { return String(t || '').replace(/[\s.,!?·~。]/g, ''); }
  function match(t) { var k = norm(t); if (!k) return null; for (var i = 0; i < FREE.length; i++) if (norm(FREE[i].ko) === k) return FREE[i]; return null; }
  // words that lose their meaning in translation — the owner sees a gentle tip
  var VAGUE = ['알아서', '대충', '적당히', '그거', '거시기', '눈치껏', '얼른얼른'];
  function vague(t) { return VAGUE.filter(function (w) { return String(t || '').indexOf(w) >= 0; }); }

  // quick questions a staff member can send back, already translated into Korean
  var QUICK = [
    { id: 'when', fil: 'Anong oras po ito dapat matapos?', en: 'What time should this be done?', ko: '몇 시까지 끝내면 될까요?' },
    { id: 'who', fil: 'Sino po ang kasama ko rito?', en: 'Who will do this with me?', ko: '누구랑 같이 하면 될까요?' },
    { id: 'short', fil: 'Kulang po tayo sa tao ngayon.', en: 'We’re short on staff right now.', ko: '지금 일손이 모자라요.' },
    { id: 'again', fil: 'Hindi ko po masyadong gets. Pakipaliwanag ulit?', en: 'I don’t quite get it. Can you explain again?', ko: '잘 이해가 안 돼요. 다시 설명해 주실래요?' }];

  var bc = null; try { bc = new BroadcastChannel('ust-msg'); } catch (e) {}
  var subs = [];
  function uid() { return 'm' + Math.random().toString(36).slice(2, 8); }
  function raw() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }
  function text(m, l) { var src = m.p ? PBY[m.p] : m.f ? FBY[m.f] : m; return l === 'ko' ? src.ko : src[l]; }
  function back(m, l) { var src = m.p ? PBY[m.p] : m.f ? FBY[m.f] : null; return src ? src.bk[l] : ''; }

  // sample: yesterday's closing note, this morning's lunch note to everyone, and a free sentence Ella has not opened yet
  function seed() {
    return { v: 1, msgs: [
      { id: 'm1', at: { d: -1, m: 1290 }, p: 'cash', to: 'Liza', rc: ['Liza'], st: { Liza: { read: { d: -1, m: 1291 }, ack: { d: -1, m: 1292 } } } },
      { id: 'm2', at: { d: 0, m: 570 }, p: 'lunch', to: 'all', rc: members('all'), st: {
        Ella: { read: { d: 0, m: 571 }, ack: { d: 0, m: 571 } }, Joy: { read: { d: 0, m: 573 }, ack: { d: 0, m: 573 } }, Kat: { read: { d: 0, m: 587 }, ack: { d: 0, m: 587 } }, Ramon: { read: { d: 0, m: 575 }, ack: { d: 0, m: 575 } },
        Mark: { read: { d: 0, m: 580 }, ack: { d: 0, m: 581 } }, Liza: { read: { d: 0, m: 590 } },
        Paolo: { read: { d: 0, m: 576 }, q: { at: { d: 0, m: 577 }, l: 'fil', t: 'Boss, puwede po ba akong mag-break ng 3 PM? May aasikasuhin lang po ako sa bangko.', ko: '오후 3시에 쉬어도 될까요? 은행에 볼일이 좀 있어요.' } } } },
      { id: 'm3', at: { d: 0, m: 585 }, f: 'group', to: 'hall', rc: members('hall'), st: {
        Kat: { read: { d: 0, m: 588 }, ack: { d: 0, m: 588 } },
        Joy: { read: { d: 0, m: 586 }, q: { at: { d: 0, m: 587 }, l: 'en', t: 'Should we set the two tables now, or after the lunch rush?', ko: '테이블 두 개를 지금 붙여 둘까요, 점심 손님이 빠진 뒤에 할까요?' } } } }] };
  }
  function load() { var s = raw(); if (!s || s.v !== 1) { s = seed(); localStorage.setItem(KEY, JSON.stringify(s)); } return s; }
  function save(s) { localStorage.setItem(KEY, JSON.stringify(s)); if (bc) bc.postMessage(1); subs.forEach(function (f) { f(s); }); }
  function on(f) { subs.push(f); if (bc) bc.onmessage = function () { var s = load(); subs.forEach(function (g) { g(s); }); };
    addEventListener('storage', function (e) { if (e.key === KEY) { var s = load(); subs.forEach(function (g) { g(s); }); } }); }
  function get(s, id) { return s.msgs.filter(function (m) { return m.id === id; })[0]; }
  function stamp() { return { now: Date.now() }; }

  // owner sends: { p: presetId } or { f: freeId } or { ko: text } (unknown free text is not sendable in this sample)
  function send(o, to, rc, replyTo) {
    var s = load(), m = { id: uid(), at: stamp(), to: to, rc: rc, st: {} };
    if (o.p) m.p = o.p; else if (o.f) m.f = o.f; else return null;
    s.msgs.push(m);
    if (replyTo) { var r = get(s, replyTo.id); if (r && r.st[replyTo.n] && r.st[replyTo.n].q) r.st[replyTo.n].q.done = 1; }
    save(s);
    // sample only: a few people on shift open it a moment later, so the owner sees the read list move. Ella is the live phone, so she is left out.
    var sim = rc.filter(function (n) { return n !== 'Ella' && !BY[n].off && n !== 'Jun'; }).slice(0, 3);
    sim.forEach(function (n, i) {
      setTimeout(function () { var s2 = load(), x = get(s2, m.id); if (!x) return; x.st[n] = x.st[n] || {}; x.st[n].read = x.st[n].read || stamp(); if (i < 2) x.st[n].ack = stamp(); save(s2); }, 2500 + i * 1800);
    });
    return m;
  }
  function mark(id, n, k, v) { var s = load(), m = get(s, id); if (!m) return; m.st[n] = m.st[n] || {}; if (!m.st[n].read) m.st[n].read = stamp(); if (k) m.st[n][k] = v || stamp(); save(s); }
  function read(id, n) { mark(id, n); }
  function ack(id, n) { mark(id, n, 'ack'); }
  function ask(id, n, l, q) { // q = QUICK item or { t: own words }
    mark(id, n, 'q', { at: stamp(), l: l, t: q.id ? q[l] : q.t, ko: q.id ? q.ko : '', own: q.id ? 0 : 1 }); }
  function reset() { localStorage.removeItem(KEY); save(load()); }

  // times: sample clock is Sunday Dec 6; new messages show minutes since sent
  function hm12(m, l) { var h = Math.floor(m / 60), mm = m % 60, h12 = (h % 12) || 12, t = h12 + ':' + (mm < 10 ? '0' : '') + mm;
    return l === 'ko' ? (h < 12 ? '오전 ' : '오후 ') + t : t + (h < 12 ? ' AM' : ' PM'); }
  function when(at, l) {
    if (!at) return '';
    if (at.now != null) { var min = Math.floor((Date.now() - at.now) / 60000);
      if (min < 1) return { ko: '방금', en: 'Just now', fil: 'Ngayon lang' }[l];
      return { ko: min + '분 전', en: min + ' min ago', fil: min + ' min ang nakalipas' }[l]; }
    var day = at.d === -1 ? { ko: '어제 ', en: 'Yesterday ', fil: 'Kahapon, ' }[l] : { ko: '오늘 ', en: 'Today ', fil: 'Ngayon, ' }[l];
    return day + hm12(at.m, l);
  }
  function order(at) { return at.now != null ? 1e9 + at.now : at.d * 1440 + at.m; }
  function toLabel(m, l) { var g = GROUPS.filter(function (x) { return x.id === m.to; })[0]; return g ? g[l] : m.to; }
  function stats(m) { var r = 0, a = 0, q = 0, open = 0; m.rc.forEach(function (n) { var x = m.st[n] || {}; if (x.read) r++; if (x.ack) a++; if (x.q) { q++; if (!x.q.done) open++; } });
    return { n: m.rc.length, read: r, ack: a, q: q, open: open }; }

  return { STAFF: STAFF, BY: BY, GROUPS: GROUPS, CATS: CATS, PRESETS: PRESETS, PBY: PBY, FREE: FREE, FBY: FBY, QUICK: QUICK,
    members: members, match: match, vague: vague, load: load, save: save, on: on, send: send, read: read, ack: ack, ask: ask, reset: reset,
    text: text, back: back, when: when, order: order, toLabel: toLabel, stats: stats, get: get };
})();
