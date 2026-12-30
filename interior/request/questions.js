/* 봇 1판의 질문 전부. 갈래, 질문, 버튼, 그림, 요청서 줄이 이 파일 하나에 있습니다 (WO-834, 도면과 3D 그림은 WO-839). 금액은 값.js에만 있습니다.
   화면을 바꿀 때는 이 파일만 고치고, 새 그림 이름을 썼으면 _도구/make.py를 한 번 돌립니다.

   질문  h 제목 · p 아래 줄(문장마다 한 칸) · body 칸 모양(draft.css의 b1~b5, pc2~pc4) · opts 버튼 · note 맨 아래 줄
         multi 여러 개 · dk 「모르겠어요」 버튼 글 · write 적는 칸 · icon 위쪽 칸 그림 · when(A) 이 질문을 낼 조건
         sub: true 이면 횟수에 넣지 않는 되묻기 · extra: true 이면 결과에서 여는 질문(FLOWS의 last에 q로 적음)
         slots 사진 칸(v, t, s, draw, max) · fields 적는 줄 [{ v, t, ph, type: 'tel', out: (x) => 요청서 글, k: 업체 그림의 줄 이름 } 또는 { v, t, opts: [{ v, t, out }] }] · next 「다음」 대신 쓸 버튼 글
         dkOut 모르겠다고 하면 요청서에 적을 글(없으면 「아직 안 정했어요」) · later 적는 칸을 비웠을 때 요청서에 적을 글 · lines: true 이면 적은 글을 다음 줄에 · said(A) 적은 글에서 이 줄에 넣을 것만 · name 「어떤 걸 고치실래요?」에 나올 이름
   버튼  v 저장하는 이름 · t 버튼 글 · s 작은 글 · out 요청서에 적히는 글(없으면 t) · tag 사진 밑 글(없으면 out) · simg 요청서에 넣을 다른 사진
         img 사진 · ba [앞, 뒤] · house · parts [칠할 칸] · row 그림 줄(drawings.js 이름) · draw 그림 칸
         plan 도면 올리는 화면(shop이면 가게) · size 방 사진과 크기 · view 도면을 보면서 고르는 화면 · stage 위쪽 칸의 이름 · hearts 마음에 든 사진 · toggle 켜고 끄는 줄(처음에는 켜져 있음)
         fields의 sel: [{ v, t, out }]은 고르는 목록 · link { t, h, list } 누르면 설명이 뜨는 글
         only 다른 것과 같이 못 고름 · ask 고르면 적는 칸이 나옴(질문에 askFirst: true) · date 날짜 고르는 창의 제목
   한 가지 공사(o1~o5)와 가게 공용 갈래(e4~e10)는 아래 WORK, TYPE 표에서 공사와 업종마다 다른 것만 갈아 끼움 (WO-911). 봇에서 넘어오는 값의 이름은 운영/보고/WO-911/받는모양.md
   A     지금까지 고른 것. A.is('s4', 'light') 골랐나 · A.dk('s4') 모르겠다고 했나 · A.text('q1') 적은 글 · A.num('c9') 적은 숫자 · A.f('p2', 'bath') 적는 줄에서 고른 것 · A.n('p1') 올린 장수 */
(() => {
const SHOOT = ['다 안 치우셔도 돼요.', '사진 보고 업체가 확인해요.'], LATER = '나중에 찍을게요', REST = ['나머지는 나중에 올리셔도 돼요.'], ONE = ['둘 중 하나만 골라주세요.'], CEIL = ['천장만 보고 골라주세요.'];
const STAY = [{ v: 'empty', t: '비어 있어요', out: '공사할 때 비어 있어요' }, { v: 'out', t: '짐은 두고 나가 있을게요' }, { v: 'live', t: '살면서 할게요', out: '살면서 공사할게요' }, { v: 'look', t: '아직 집을 구하고 있어요' }];
const visit = [{ v: 't', t: '보러 와도 되는 때', k: '방문 가능 시간', site: true, ph: '평일 2시 넘어서 아무 때나' }, { v: 'p', t: '전화번호', k: '연락처', ph: '010-0000-0000', type: 'tel' }];
const homeVisit = [{ v: 'a', t: '주소', k: '집 주소', site: true, ph: '마포구 예시아파트 101동 12층', later: '나중에 알려드릴게요' }, { v: 'stay', t: '공사할 때 집은', k: '공사할 때', sel: STAY }, ...visit];
const DK = '아직 모르겠어요', NOPE = '딱히 없어요', PEN = '직접 입력하기';
const HIDE = '업체에 보내실 때 이 금액은 안 보여요.';
const MULTI = '여러 개 고르셔도 돼요.';
const like = (x) => `${x} 어느 쪽이 좋으세요?`;
const won = (n) => n < 10 ? `${n}천만 원` : n === 10 ? '1억 원' : `1억 ${n - 10}천만 원`;
// 예산 버튼 넷: [돈 묶음 수, 글]. 마지막은 「넘어도 괜찮아요」
const budget = (a) => [...a.map(([n, t]) => ({ v: t.replace(/\s/g, ''), t: t + '까지', row: 'cash' + n })),
  { v: 'over' + a[a.length - 1][0], t: a[a.length - 1][1] + '<br>넘어도 괜찮아요', out: a[a.length - 1][1] + ' 넘어도 괜찮아요', row: `cash${a[a.length - 1][0]}+` }];
const when = (last, row, tail, ask) => [
  { v: '1', t: '한 달 안에', row: 'cal' }, { v: '3', t: '두세 달 안에', row: 'cal*3' }, { v: '6', t: '반년 안에', row: 'cal*6' },
  { v: 'date', t: last, s: '날짜 고르기', row, date: ask || (tail ? '이사 날짜를 골라주세요' : '오픈 날짜를 골라주세요'), tail }];

const oldest = (A, v) => A.dk('q1') && A.is('q1b', v); // 1번을 모르겠다고 한 동안만 q1b를 봄
// 버튼 대신 글로 적었을 때
const TYPED = { shop: /식당|음식점|가게|상가|매장|카페|미용실|헤어샵|사무실|학원|교습소|공방|병원|의원|고깃집|국밥|술집/, bath: /^(안방 ?|거실 ?)?(욕실|화장실)( ?(전체|공사|수리|리모델링))?$/, kitchen: /^(주방|부엌|싱크대)( ?(전체|공사|수리|교체|리모델링))?$/ };
const HOUSE = /거실|안방|아파트|빌라|우리 ?집/;
const FOOD = /식당|음식|고기|고깃|국밥|국수|냉면|라멘|칼국수|찌개|곰탕|횟집|초밥|밥집|백반|분식|김밥|치킨|피자|한식|중식|중국집|일식|양식|족발|보쌈|곱창|갈비|술집|호프|주점|포차|이자카야/;
const typed = (A, v) => !A.picked('q1') && TYPED[v].test(A.text('q1')) && !(v === 'shop' && HOUSE.test(A.text('q1')));
const place = (A) => { // 어느 갈래로 가나
  const has = (v) => A.is('q1', v) || oldest(A, v) || (TYPED[v] && typed(A, v)), only = !has('all') && !has('living') && (typed(A, 'bath') || typed(A, 'kitchen') || !A.text('q1'));
  if (A.is('q0', 'one')) return 'one'; // 첫 화면 「한 가지만」
  if (A.is('q0', 'shop')) return food(A) ? 'rest' : 'store'; // 첫 화면 「가게」
  if (only && has('kitchen')) return has('bath') ? 'wet' : 'kitchen';
  if (only && has('bath')) return 'bath';
  return A.any('q1') || A.dk('q1') ? 'home' : null;
};
const food = (A) => !A.dk('c1') && (!A.any('c1') || A.is('c1', 'rest') || FOOD.test(A.text('c1')));
const cooks = (A) => !A.is('q1', 'all') && (A.is('q1', 'kitchen') || oldest(A, 'kitchen') || typed(A, 'kitchen')); // 집에서 주방을 고침
const part = (A) => A.any('q1') && !A.is('q1', 'all') || oldest(A, 'living'); // 집 전체가 아님
const hunting = (A) => A.is('q0', 'one') ? false : A.is('q0', 'shop') ? A.is('c2', 'look') : A.f('sv', 'stay') === 'look' || A.f('kv', 'stay') === 'look'; // 아직 집을 구하는 중. 사진과 지금 상태를 묻지 않음
const light = (A) => part(A) || (!hunting(A) && ['window', 'sink', 'bath'].every((v) => A.is('s6', v))); // 큰 공사가 아님
const cove = (A) => A.is('s8', 'cove') && (!light(A) || A.is('s8x', 'yes')); // 간접조명을 달려고 천장을 고침
/** 6번에 적은 글에서 이번에 할 베란다 확장만(now) 또는 그것을 뺀 나머지 */
const widen = (A, now) => A.text('s6').split(/[,.\n]/).map((x) => x.trim()).filter((x) => x && (/확장/.test(x) && /할|하려|하고 싶|이번/.test(x)) === now);
/** 적은 글에서 그대로 쓸 것(1)과 새로 할 것(0). 낱말은 바로 뒤에 오는 말을 따르고, 뒤에 없으면 앞의 말을, 둘 다 없으면 「그대로」로 봄.
   「거실 벽」처럼 한 군데만 말한 것은 집 전체 이야기가 아니라서 넘어감 (WO-911, 시험은 _도구/시험/redo.mjs) */
const SAID = [['skip', '(?:욕실|화장실|주방|부엌|베란다|발코니|현관|다용도실|거실|안방|작은 ?방|방)(?:의| 쪽)? ?(?:벽지|벽|천장|천정|조명|등|바닥|타일|도배)|현관문|중문|벽등|벽걸이|벽난로|벽돌|몰딩|타일|베란다|발코니'], ['window', '창문|창틀|샷시|샤시|새시'], ['closet', '붙박이장?|벽장'], ['door', '방 ?문짝?|문짝|문틀|문(?=[은도이만])'],
  ['paper', '벽지|도배'], ['wall', '벽(?:면|체)?'], ['ceil', '천장|천정'], ['light', '조명|전등|거실등|형광등|등(?=[은도이만])'], ['floor', '바닥|마루|장판'], ['sink', '싱크대?'], ['bath', '욕실|화장실'], ['all', '나머지|전부|모두|다른 ?(?:데|곳|건|거|것)|다(?= ?(?:그대로|새로|바꾸|바꿀|바꿔|교체))'],
  ['but', '빼고|빼곤|말고|제외|외에|이외'], ['head', '(?:새로 ?할|바꿀|교체할|그대로 ?(?:쓸|둘)) ?(?:건|거는|것은|곳은|데는)'], ['cut', '[.\\n]|이고|지만|는데'],
  ['no', '그대로 ?(?:안|못)|그대로 ?(?:쓰|두)지'], ['yes', '그대로|안 ?바[꾸꿀꿔]|바꾸지 ?않|안 ?건드|건드리지|안 ?뜯|새로 ?(?:안|하지 ?않)|교체 ?(?:안|하지 ?않)|유지|놔두|놔둘|냅두|냅둘|남겨|남길|살려|살릴|재사용'], ['no', '새로|바[꾸꿀꿔]|교체|뜯|철거|칠할|다시']];
const SAY = new RegExp(SAID.map(([, r]) => `(${r})`).join('|'), 'g');
function stays(text) {
  const o = {}, set = (l, v) => l.forEach((k) => { o[k] = v; }), t = text.split(/[,.\n]/).filter((x) => !/확장/.test(x)).join(',\n'); let wait = [], but = [], was = null, head = null;
  for (const m of t.matchAll(SAY)) {
    const k = SAID[m.slice(1).findIndex((x) => x != null)][0];
    if (k === 'cut') { if (m[0] !== '\n') head = null; } else if (k === 'head') { head = /그대로/.test(m[0]) ? 1 : 0; was = head; }
    else if (k === 'but') { but.push(...wait); wait = []; if (was != null) { set(but, 1 - was); but = []; } }
    else if (k === 'yes' || k === 'no') { was = k === 'yes' ? 1 : 0; set(wait, was); set(but, 1 - was); wait = []; but = []; head = null; }
    else if (head != null) o[k] = head; else wait.push(k);
  }
  set(wait, was ?? 1); return o;
}
/** 그대로 쓴다고 안 한 것 전부 */
const redo = (A) => {
  if (part(A) || hunting(A) || !A.any('s6')) return '';
  const o = stays(A.text('s6')), keep = (k) => (o[k] ?? o.all) === 1, wall = keep('wall') || (o.wall == null && keep('paper')) ? (o.paper === 0 ? '벽지' : '') : '벽';
  return [...widen(A, true), !A.is('s6', 'window') && !keep('window') && '창문', !A.is('s6', 'sink') && !keep('sink') && '싱크대', !A.is('s6', 'bath') && !(keep('bath') && !A.any('s6b')) && (A.is('s6b', '1') ? '욕실 한 개' : A.is('s6b', '2') ? '욕실 두 개' : A.is('s6b', 'all') ? '욕실 전부' : '욕실'), !light(A) && !keep('door') && '방문짝', !light(A) && !keep('closet') && '붙박이장', wall, !keep('floor') && '바닥', cove(A) && !keep('ceil') && '천장', !keep('light') && '조명'].filter(Boolean).join(', ');
};
const pyeong = (A) => { const n = +A.f('g2', 'py'); return n ? (n <= 10 ? 0 : n <= 20 ? 1 : n <= 30 ? 2 : 3) : 1; };
// 도면 올리기, 도면 없을 때, 도면 보면서 고르기. 집과 가게가 같은 틀을 씀
const TAPE = [{ v: 'w', t: '가로', ph: '예: 4.2m' }, { v: 'd', t: '세로', ph: '예: 3.6m' }, { v: 'h', t: '천장 높이', ph: '몰라도 돼요' }];
const OPEN = window.PRICE.주문받기 === true; // WO-847
const MADE = !OPEN ? [] : ['3D 그림을 맡기시면 도면을 새로 그려서 확인 부탁드릴게요.'];
const cnt = (n, u, last) => Array.from({ length: n }, (_, i) => ({ v: String(i + 1), t: `${i + 1}개${i + 1 === n && last ? ' 이상' : ''}`, out: `${u} ${i + 1}개${i + 1 === n && last ? ' 이상' : ''}` }));
const SPY = [5, 7, 10, 12, 15, 18, 20, 25, 30, 35, 40, 50, 70, 100, 150].map((n) => ({ v: String(n), t: `${n}평쯤`, out: `실평수 ${n}평쯤` }));
const LEAK = [['왜 다 뜯어야 하나요?', '물을 막아주는 방수층이 타일 밑에 있어요. 거기가 깨졌으면 위에 새 타일을 붙여도 누수는 그대로예요.'], ['일부만 고쳐도 되는 집', '방수층은 멀쩡하고 변기나 세면대 배관에서만 새면 거기만 고치기도 해요.'], ['먼저 하실 일', '물이 어디서 나오는지부터 알아야 해요. 업체에 누수 탐지부터 해달라고 하세요.']];

// ---------------------------------------------------------------- WO-911: 고르는 목록을 짧게 적는 법. ['저장 이름', '버튼 글', '요청서 글(없으면 버튼 글)']
const L = (...a) => a.map(([v, t, out]) => ({ v, t, ...(out != null && { out }) })), nums = (from, to, u) => Array.from({ length: to - from + 1 }, (_, i) => ({ v: String(from + i), t: `${from + i}${u}${from + i === to ? ' 이상' : ''}` }));
const F = (v, k, x, t = k) => ({ v, k, t, ...(Array.isArray(x) ? { sel: x } : { ph: x }) }); // 적는 줄 하나. 글자를 주면 적는 칸, 목록을 주면 고르는 칸
const AGE = L(['5', '5년이 안 됐어요', '지은 지 5년 안 됨'], ['10', '10년쯤', '지은 지 10년쯤'], ['20', '20년쯤', '지은 지 20년쯤'], ['30', '30년 넘었어요', '지은 지 30년 넘음']), age = { v: 'age', t: '지은 지', k: '지은 지', sel: AGE.map((o) => ({ ...o, out: o.out.replace('지은 지 ', '') })) };
const LIVE = F('live', '짐', L(['no', '비어 있어요'], ['yes', '짐이 있어요'])), HOURS = F('hour', '공사 시간', L(['day', '평일 낮에 하면 돼요', '평일 낮'], ['night', '밤이나 주말에만 돼요', '밤이나 주말에만'], ['ask', '관리실에 물어봐야 해요', '관리실에 확인해야 함'])), WATER = F('water', '급배수', L(['here', '지금 수도 있는 자리에 쓸게요', '지금 수도 있는 자리 그대로'], ['move', '다른 자리로 옮길 거예요', '수도, 배수 옮겨야 함'], ['none', '수도가 없어요', '수도, 배수 새로 끌어와야 함']), '물 쓰는 자리');
/** 한 가지 공사. t 이름 · f 얼마나 · s 사진 칸 [이름, 찍는 법, 그림] 둘 · m [손님 말, 견적서 말, 업체에 물을 것] 넷 · r 글로 적었을 때 알아볼 말 */
const PY = F('py', '평수', '예: 아파트 24평, 방 3개'), BYE = (x) => [x, '폐기물 처리', '버리는 값까지'], FAR = ['공사할 데 전체', '멀리서 한 장', 'living'];
const WORK = {
  paper: { t: '도배', r: '도배|벽지', f: [F('what', '벽지', L(['silk', '실크 벽지'], ['hapji', '합지 벽지'], ['any', '업체랑 정할게요'])), F('old', '지금 벽지', L(['silk', '실크 벽지'], ['hapji', '합지 벽지'], ['no', '모르겠어요', '잘 모르겠어요'])), F('area', '도배할 데', L(['both', '벽이랑 천장 다'], ['wall', '벽만'], ['ceil', '천장만'])), PY, LIVE], s: [FAR, ['상한 데', '곰팡이, 들뜬 데 보이게', 'spot']],
    m: [['헌 벽지 뜯기', '기존 벽지 제거', '어느 방까지 하는지'], ['울퉁불퉁한 벽 펴기', '퍼티, 초배', '어느 벽까지 하는지'], ['가구 옮기기', '짐 이동', '포함인지 별도인지'], BYE('뜯은 벽지 치우기')] },
  floor: { t: '바닥', w: '바닥 공사', r: '바닥|장판|마루', f: [F('what', '새 바닥', L(['jang', '장판'], ['maru', '마루'], ['deco', '데코타일'], ['tile', '타일'], ['any', '업체랑 정할게요'])), F('old', '지금 바닥', L(['jang', '장판'], ['maru', '마루'], ['tile', '타일'], ['bare', '시멘트 바닥'], ['no', '모르겠어요'])), PY, LIVE], s: [FAR, ['지금 바닥', '이음매가 보이게', 'door']],
    m: [['헌 바닥 뜯기', '기존 바닥 철거', '어디까지 뜯는지'], ['바닥 평평하게 하기', '바닥 평탄화', '포함인지 별도인지'], ['벽 맨 아래 두르는 띠', '걸레받이', '새로 하는지'], BYE('뜯은 바닥 치우기')] },
  sign: { t: '간판', r: '간판', f: [F('what', '간판 종류', L(['front', '건물 앞면에 다는 간판', '전면 간판'], ['side', '옆으로 튀어나온 간판', '돌출 간판'], ['film', '유리창에 붙이는 글씨', '유리창 시트지'], ['any', '업체랑 정할게요'])), F('lit', '간판 불', L(['yes', '불 들어오게 할게요', '조명 있는 간판'], ['no', '불 없이 할게요', '조명 없는 간판'], ['any', '업체랑 정할게요'])), F('size', '크기', '예: 가로 4m, 세로 90cm'), F('text', '간판에 넣을 글', '예: 가게 이름, 전화번호'), F('old', '지금 간판', L(['yes', '떼야 해요', '철거해야 함'], ['re', '틀은 두고 글만 바꿔요', '틀은 두고 글만 교체'], ['no', '없어요', '없음']))], s: [['건물 앞', '길 건너에서 전체', 'trading'], ['간판 달 자리', '가까이에서', 'trading']],
    m: [['헌 간판 떼기', '기존 간판 철거', '버리는 값까지'], ['높은 데 다는 차', '고소작업차', '필요하면 얼마인지'], ['간판 불 켜기', '전기 배선', '포함인지 별도인지'], ['구청에 신고하기', '옥외광고물 신고', '필요한지, 누가 하는지']] },
  leak: { t: '누수', w: '누수 공사', r: '누수|물이? ?[새샌]', f: [F('what', '물이 보이는 데', L(['ceil', '천장'], ['wall', '벽'], ['floor', '바닥'], ['bath', '욕실'], ['down', '아랫집 천장'], ['no', '여러 군데예요', '여러 군데'])), F('when', '언제부터', '예: 지난주부터, 비 올 때만'), F('down', '윗집, 아랫집', L(['up', '윗집에 말해뒀어요', '윗집에 말해둠'], ['yes', '아랫집에도 물이 떨어져요', '아랫집에도 샘'], ['no', '아직 말 안 했어요', '아직 말 안 함'], ['top', '꼭대기 층이에요', '꼭대기 층'])), age], s: [['물 자국', '번진 데까지 다 보이게', 'spot'], ['가까운 물 쓰는 곳', '욕실이나 싱크대', 'bathroom']],
    m: [['누수 자리 찾기', '누수 탐지', '못 찾아도 비용이 있는지'], ['배관 고치기', '배관 수리', '탐지비와 따로인지'], ['뜯은 데 다시 덮기', '타일, 벽지 복구', '포함인지 별도인지'], ['다시 새면 고쳐주기', '하자 보수', '언제까지 해주는지']] },
  film: { t: '필름', w: '필름 시공', r: '필름|시트지', f: [F('what', '붙일 데', L(['door', '방문이랑 문틀'], ['sink', '싱크대 문짝'], ['front', '현관문'], ['win', '창틀'], ['many', '여러 군데예요', '여러 군데'])), F('n', '개수', '예: 방문 3개, 싱크대 문짝 12개'), F('color', '색', '예: 흰색, 밝은 나무색'), LIVE], s: [FAR, ['벗겨진 데', '들뜨거나 파인 데', 'spot']],
    m: [['파인 데 메우기', '퍼티, 샌딩', '포함인지 별도인지'], ['손잡이 떼고 달기', '손잡이 탈부착', '포함인지 별도인지'], ['문틀까지 붙이기', '문틀', '몇 개까지인지'], ['어떤 필름인지', '제조사, 품번', '이름을 적어주세요']] },
  window: { t: '샷시', w: '샷시 교체', r: '샷시|샤시|새시|창호|창문', f: [F('n', '바꿀 창', '예: 거실 1개, 방 2개'), F('size', '제일 큰 창 크기', '예: 가로 3.6m, 세로 2.3m'), F('ext', '베란다', L(['no', '확장 안 했어요', '확장 안 함'], ['yes', '확장했어요', '확장함'], ['will', '이번에 확장할 거예요', '이번에 확장'])), F('car', '사다리차', L(['ok', '댈 자리가 있어요', '댈 자리 있음'], ['no', '댈 자리가 없어요', '댈 자리 없음'], ['ask', '모르겠어요']))], s: [['창문 전체', '커튼 걷고 정면에서', 'living'], ['틈이나 물 자국', '창틀 가까이에서', 'spot']],
    m: [['헌 창 떼기', '기존 창호 철거', '버리는 값까지'], ['창 올리는 차', '사다리차', '필요하면 얼마인지'], ['창틀 둘레 막기', '우레탄폼, 실리콘', '포함인지 별도인지'], ['어떤 유리인지', '유리 사양', '두께, 종류']] },
  elec: { t: '전기', w: '전기 공사', r: '전기|콘센트|조명|차단기', f: [F('what', '할 일', L(['out', '콘센트, 스위치 달기'], ['light', '조명 바꾸기'], ['trip', '차단기가 자꾸 내려가요'], ['up', '전기 용량 늘리기'], ['many', '여러 가지예요', '여러 가지'])), F('n', '개수', '예: 콘센트 3개, 거실등 1개'), F('own', '조명, 콘센트', L(['me', '제가 사둘게요', '직접 구매'], ['you', '업체가 사 와주세요', '업체에서 구매'])), age], s: [['두꺼비집', '문 열고 정면에서', 'panel'], ['고칠 데', '벽이나 천장이 보이게', 'living']],
    m: [['벽 안에 선 넣기', '매립 배선', '벽 마감까지 하는지'], ['조명, 콘센트 사기', '자재비', '설치비와 따로인지'], ['차단기 바꾸기', '차단기, 분전반 교체', '필요하면 얼마인지'], ['와서 봐주기', '출장비', '공사하면 빼주는지']] },
  demo: { t: '철거, 원상복구', w: '철거', r: '철거|원상 ?복구', f: [F('what', '뜯을 데', L(['back', '처음 빌린 상태로', '원상복구(처음 빌린 상태로)'], ['all', '안쪽 전부', '안쪽 전부(바닥, 벽, 천장)'], ['some', '일부만'])), F('some', '남길 것', '예: 에어컨, 화장실'), PY, HOURS], s: [['안쪽 전체', '문 앞에서', 'whole'], ['천장', '천장재, 에어컨 보이게', 'ceiling']],
    m: [BYE('뜯은 것 치우기'), COVER0(), ['전기, 수도 막기', '전기, 설비 마감', '포함인지 별도인지'], ['밤이나 주말에 하기', '야간, 휴일 할증', '있으면 얼마인지']] },
  etc: { t: '공사', w: '공사', f: [F('n', '얼마나', '예: 방 두 개, 문 세 개'), F('size', '크기', '예: 가로 3m, 세로 2m'), LIVE, HOURS], s: [FAR, ['고칠 데', '가까이에서', 'spot']],
    m: [['있던 것 떼기', '철거', '포함인지 별도인지'], BYE('뜯은 것 치우기'), ['재료 사기', '자재비', '인건비와 따로인지'], ['와서 봐주기', '출장비', '공사하면 빼주는지']] } };
function COVER0() { return ['엘리베이터, 복도 덮어두기', '보양', '포함인지 별도인지']; }
/** 적은 글이 한 가지 공사 하나만 가리키면 그 이름 */
const workIn = (t) => { const k = Object.keys(WORK).filter((x) => WORK[x].r && new RegExp(WORK[x].r).test(t)); return k.length === 1 ? k[0] : ''; };
const wk = (A) => Object.keys(WORK).find((k) => A.is('o1', k)) || workIn(A.text('o1')) || 'etc', work = (A) => WORK[wk(A)], workName = (A) => wk(A) === 'etc' && A.text('o1') || work(A).w || work(A).t;
/** 식당이 아닌 가게. n 부르는 말 · keep 그대로 쓸 만한 것 · f 업체가 먼저 묻는 것 · own 따로 살 것 · c 와서 볼 것 */
const ROOMS = (ph) => F('room', '따로 필요한 방', ph), OLD = [['floor', '바닥'], ['ceil', '천장, 조명'], ['ac', '에어컨'], ['wc', '화장실']], SEATS = [10, 20, 30, 40, 60].map((n) => ({ v: String(n), t: `${n}석쯤` }));
const TYPE = {
  cafe: { n: '카페', keep: [...OLD, ['bar', '카운터'], ['sink', '싱크대']], f: [F('seat', '좌석', [{ v: '0', t: '포장만 할 거예요', out: '포장만' }, ...SEATS]), F('bar', '카운터', L(['new', '새로 만들어요', '새로 제작'], ['old', '있는 걸 고쳐 써요', '있는 것 고쳐 쓰기'])), F('gear', '장비', '예: 2구 커피머신, 제빙기, 오븐'), WATER], own: '커피머신이랑 테이블, 의자는', c: ['전기 용량', '물 쓰는 자리', '환기', '건물 용도'] },
  hair: { n: '미용실', keep: [...OLD, ['sham', '샴푸대'], ['boil', '온수기']], f: [F('sham', '샴푸대', nums(1, 5, '대')), F('chair', '경대', nums(1, 10, '대'), '경대(거울 자리)'), F('boil', '온수기', L(['new', '새로 달아야 해요', '새로 설치'], ['old', '있는 걸 쓸게요', '있는 것 사용'], ['ask', '업체랑 정할게요'])), WATER, ROOMS('예: 직원 휴게실, 1인실')], own: '샴푸대랑 경대, 의자는', c: ['전기 용량', '물 쓰는 자리', '온수기 놓을 자리', '환기'] },
  office: { n: '사무실', keep: [...OLD, ['part', '칸막이'], ['desk', '책상, 의자']], f: [F('people', '인원', '예: 12명'), F('meet', '회의실', [{ v: '0', t: '필요 없어요', out: '없음' }, ...nums(1, 4, '개')]), ROOMS('예: 대표실, 탕비실'), F('back', '원상복구', L(['yes', '나갈 때 해야 해요', '나갈 때 원상복구'], ['no', '안 해도 돼요', '안 해도 됨'], ['ask', '계약서를 봐야 해요', '계약서 확인 중'])), HOURS], own: '책상이랑 의자는', c: ['전기, 인터넷 선', '에어컨', '천장 높이', '공사할 수 있는 시간'] },
  academy: { n: '학원', keep: [...OLD, ['part', '칸막이'], ['board', '칠판']], f: [F('class', '교실', nums(1, 10, '개')), F('part', '칸막이', L(['glass', '유리'], ['wall', '막힌 벽'], ['half', '아래는 벽, 위는 유리'], ['any', '업체랑 정할게요'])), F('quiet', '방음', L(['yes', '꼭 필요해요', '필요(악기, 말하기 수업)'], ['some', '옆 교실 소리만 줄이면 돼요', '교실 사이만'], ['no', '없어도 돼요', '없어도 됨'])), ROOMS('예: 상담실, 데스크'), HOURS], own: '책상이랑 의자, 칠판은', c: ['전기 용량', '에어컨', '소방 시설', '건물 용도'] },
  etc: { n: '가게', keep: [...OLD, ['part', '칸막이'], ['sink', '싱크대']], f: [ROOMS('예: 진료실 2개, 대기실'), F('people', '쓰는 인원', '예: 직원 3명, 손님 10명'), WATER, HOURS], own: '가구랑 장비는', c: ['전기 용량', '물 쓰는 자리', '에어컨', '건물 용도'] } };
const ty = (A) => ['cafe', 'hair', 'office', 'academy'].find((k) => A.is('c1', k)) || (/카페|커피/.test(A.text('c1')) ? 'cafe' : /미용실|헤어/.test(A.text('c1')) ? 'hair' : /사무실|오피스/.test(A.text('c1')) ? 'office' : /학원|교습소|공부방/.test(A.text('c1')) ? 'academy' : 'etc'), type = (A) => TYPE[ty(A)];
/** 「가게」 대신 부를 말. 식당, 카페, 미용실은 가게 */
const W = (A) => ['office', 'academy'].includes(ty(A)) ? type(A).n : (A.text('c1').match(/병원|의원|치과|한의원|약국|숙소|펜션|모텔|호텔|공장|창고|교회|헬스장/) || ['가게'])[0];

const Q = {
  // ---------------------------------------------------------------- 1번: 함께 쓰는 질문
  p1: { stage: '도면', plan: true, h: '우리 집 도면을 올려주세요', p: ['가지고 계신 도면이면 돼요.', '이름과 동호수는 가리고 올리셔도 돼요.'], body: 'pup', icon: 'plan', photos: { max: 3 } },
  px: { stage: '도면', sub: true, size: true, when: (A) => A.dk('p1'), h: '방 사진이랑 크기를 알려주세요', p: OPEN ? ['알려주신 크기로 도면부터 그려요.', '그림으로 보고 싶은 방이나 욕실 하나만 찍어주세요.'] : ['도면 대신 요청서에 같이 넣어요.', '고치실 방이나 욕실 하나만 찍어주셔도 돼요.'], body: 'b4 np', dk: '나중에 올릴게요', note: ['줄자로 벽에서 벽까지 재주세요.'],
    slots: [{ v: 'in', t: '안쪽', s: '문 앞에서', draw: 'living', max: 2 }, { v: 'door', t: '문 쪽', s: '안에서 문 보고', draw: 'door', max: 2 }], fields: TAPE },
  p2: { stage: '도면', view: 'p1', h: '우리 집 크기를 골라주세요', p: ['아시는 것만 고르셔도 돼요.'], body: 'cfm', icon: 'ok', dk: DK, sep: ', ', note: (A) => A.n('p1') ? MADE : [],
    fields: [{ v: 'py', t: '평수', sel: ['10평대', '20평대', '30평대', '40평대', '50평 이상'].map((t, i) => ({ v: String(i + 1), t })) }, { v: 'room', t: '방', sel: cnt(5, '방', true) }, { v: 'bath', t: '욕실', sel: cnt(3, '욕실', true) }, { ...age, sel: AGE }] },
  g1: { stage: '도면', plan: true, shop: true, h: (A) => `우리 ${W(A)} 도면을 올려주세요`, p: ['가지고 계신 도면이면 돼요.', '이름과 호수는 가리고 올리셔도 돼요.'], body: 'pup', icon: 'plan', photos: { max: 3 } },
  gx: { stage: '도면', sub: true, size: true, when: (A) => A.dk('g1'), h: '가게 사진이랑 크기를 알려주세요', p: [OPEN ? '알려주신 크기로 도면부터 그려요.' : '도면 대신 요청서에 같이 넣어요.', '짐이 있어도 그냥 찍어주세요.'], body: 'b4 np', dk: '나중에 올릴게요', note: ['줄자로 벽에서 벽까지 재주세요.'],
    slots: [{ v: 'in', t: '가게 전체', s: '문 앞에서 안쪽으로', draw: 'whole', max: 4 }, { v: 'door', t: '주방, 물 쓰는 데', s: '천장까지 보이게', draw: 'ceiling', max: 2 }], fields: [{ v: 'w', t: '가로', ph: '예: 6m' }, { v: 'd', t: '세로', ph: '예: 8.2m' }, { v: 'h', t: '천장 높이', ph: '몰라도 돼요' }] },
  g2: { stage: '도면', view: 'g1', h: (A) => `${W(A)} 크기를 골라주세요`, p: ['계약서에 있는 전용면적을 3.3으로 나누면 실평수예요.', '아시는 것만 고르셔도 돼요.'], body: 'cfm', icon: 'ok', dk: DK, dkOut: '잘 몰라요. 오셔서 재주세요', sep: ', ', note: (A) => A.n('g1') ? MADE : [],
    fields: (A) => [{ v: 'py', t: '실평수', sel: SPY }, ...(food(A) || ty(A) === 'cafe' ? [{ v: 'kit', t: '주방', sel: [{ v: 'wall', t: '벽으로 막혀 있어요', out: '주방은 벽으로 막혀 있어요' }, { v: 'open', t: '트여 있어요', out: '주방이 트여 있어요' }, { v: 'no', t: '아직 없어요', out: '주방은 아직 없어요' }, { v: 'none', t: '필요 없어요', out: '' }] }] : []), { v: 'wc', t: '화장실', sel: [{ v: 'in', t: `${W(A)} 안에 있어요`, out: `화장실은 ${W(A)} 안에 있어요` }, { v: 'out', t: '밖에 있어요', out: '화장실은 밖에 있어요' }] }] },
  sh: { stage: '스타일', hearts: true, h: '마음에 드는 사진이 있으면 올려주세요', p: ['인스타나 유튜브 화면을 캡처하셔도 돼요.', '없으면 그냥 넘어가세요.'], body: 'b4 up3', icon: 'heart', photos: { max: 5 }, note: ['업체에 보내는 요청서에는 안 넣어요.', '3D 그림을 맡기실 때만 빅씨랩에 보내요.'] },
  q1: { stage: '고칠 곳', h: '어디를 고치려고 하세요?', p: ['여러 군데 고르셔도 돼요.'], body: 'b1 b1h', multi: true, write: PEN, dk: DK, tally: true,
    opts: [{ v: 'all', t: '집 전체', house: [['room_0', 'ba_kitchen_0', 'ba_bath_0'], ['room_1', 'ba_kitchen_1', 'ba_bath_1']], only: true },
      { v: 'bath', t: '욕실', ba: ['ba_bath_0', 'ba_bath_1'] }, { v: 'kitchen', t: '주방', ba: ['ba_kitchen_0', 'ba_kitchen_1'] }, { v: 'living', t: '거실, 방', ba: ['room_0', 'room_1'] }] },
  q1b: { sub: true, when: (A) => A.dk('q1'), h: '제일 낡은 곳이 어디예요?', p: ['거기부터 고치는 걸로 적어둘게요.'], body: 'b3 pc3', dk: DK,
    opts: [{ v: 'bath', t: '욕실', img: 'ba_bath_0' }, { v: 'kitchen', t: '주방', img: 'ba_kitchen_0' }, { v: 'living', t: '거실, 방', img: 'room_0' }] },
  // ---------------------------------------------------------------- 주방 (WO-911)
  k1: { stage: '고칠 곳', when: cooks, h: '주방 공사는 어디까지 하실 건가요?', p: ['싱크대만 바꾸셔도 돼요.'], body: 'b2', dk: DK, icon: 'ok',
    opts: L(['part', '문짝이나 상판만'], ['sink', '싱크대만', '싱크대만 교체'], ['tile', '싱크대랑 벽 타일'], ['all', '주방 전체', '주방 전체\n싱크대, 벽 타일, 바닥, 조명까지']) },
  k2: { stage: '고칠 곳', when: cooks, h: '싱크대를 알려주세요', p: ['지금 쓰시는 싱크대를 보고 적어주세요.', '모르시는 건 비워두셔도 돼요.'], body: 'fds', dk: DK, icon: 'ok',
    fields: [F('shape', '싱크대 모양', L(['i', '일자'], ['l', 'ㄱ자'], ['u', 'ㄷ자'], ['two', '두 줄로 마주 봐요', '두 줄(11자)'])), F('len', '싱크대 길이', '예: 2.7m, ㄱ자면 2.4m랑 1.8m'), F('up', '위쪽 장', L(['yes', '달게요', '달기'], ['no', '안 달게요', '안 달기'], ['any', '업체랑 정할게요'])), F('top', '새 상판', L(['stone', '인조대리석'], ['steel', '스테인리스'], ['any', '업체랑 정할게요'])), F('fire', '가스, 인덕션', L(['gas', '가스레인지 쓸게요', '가스레인지'], ['ih', '인덕션 쓰고 있어요', '인덕션(쓰던 것)'], ['new', '인덕션으로 바꿀게요', '가스레인지에서 인덕션으로'])), ] },
  k3: { stage: '고칠 곳', when: cooks, h: '새로 넣거나 옮길 게&nbsp;있어요?', p: [MULTI], body: 'b2 two2c', multi: true, write: PEN, dk: NOPE, dkOut: NOPE, icon: 'ok',
    opts: L(['wash', '식기세척기'], ['tall', '냉장고장, 키 큰 장'], ['island', '아일랜드 식탁'], ['hood', '후드'], ['oven', '오븐, 밥솥 자리'], ['move', '싱크대 자리 옮기기']) },
  kw: { stage: '예산, 시기', when: (A) => !hunting(A), h: '공사할 집이 어디예요?', p: ['주소를 알아야 업체가 보러 갈 수 있어요.', '동네랑 몇 층인지만 적으셔도 돼요.'], body: 'fds', dk: '나중에 알려줄게요', dkOut: '나중에 알려드릴게요', icon: 'pin', fields: [F('a', '집 주소', '예: 마포구 아파트 12층, 엘리베이터 있어요')] },
  kp: { extra: true, when: (A) => !hunting(A), h: '지금 주방 사진을 올려주세요', p: SHOOT, body: 'b4', dk: LATER, noteOn: REST,
    slots: [{ v: 'all', t: '주방 전체', s: '냉장고 자리까지 보이게', draw: 'kitchen', max: 3 }, { v: 'pipe', t: '싱크대 아래', s: '문 열고 배관 보이게', draw: 'kitchen', max: 1 }, { v: 'hood', t: '후드', s: '천장까지 보이게', draw: 'ceiling', max: 1 }, { v: 'panel', t: '두꺼비집', s: '문 열고 정면에서', draw: 'panel', max: 1 }] },
  kv: { extra: true, h: '업체가 언제 보러 가면&nbsp;될까요?', p: ['전화번호는 요청서 받는 분만 볼 수 있어요.'], body: 'fds', next: '요청서에 넣기', fields: homeVisit.slice(1) },
  kb: { stage: '예산, 시기', h: '예산은 어느 정도 생각하세요?', p: ['냉장고, 식기세척기 값은 빼고 골라주세요.'], body: 'b2', dk: DK, icon: 'cash', note: [HIDE], unit: '한 묶음이 백만&nbsp;원이에요',
    opts: budget([[3, '300만 원'], [5, '500만 원'], [10, '1천만 원']]) },

  // ---------------------------------------------------------------- 집 (시안 4판, 질문표.md)
  s4: { extra: true, when: (A) => !hunting(A), h: '지금 집 사진을 올려주세요', p: SHOOT, body: 'b4', dk: LATER, noteOn: REST,
    slots: [{ v: 'living', t: '거실', s: '현관 쪽에서 창문 보고', draw: 'living', max: 4 }, { v: 'kitchen', t: '주방', s: '싱크대 전체 보이게', draw: 'kitchen', max: 1 }, { v: 'bath', t: '욕실', s: '문 밖에서 바닥까지', draw: 'bathroom', max: 1 }, { v: 'spot', t: '제일 낡은 데', s: '곰팡이, 물 자국 보이게', draw: 'spot', max: 1 }] },
  s5: { stage: '고칠 곳', when: (A) => !hunting(A), h: '꼭 고쳐야 하는 데가&nbsp;있어요?', p: [MULTI, '아랫집에 물이 샌 적 있으면 적어주세요.'], body: 'b4', multi: true, lines: true, write: PEN, dk: NOPE, dkOut: NOPE, icon: 'fix', noteOn: ['어느 방인지도 적어주시면 좋아요.'],
    opts: [{ v: 'leak', t: '물 자국이 있어요', img: 'bad_leak' }, { v: 'mould', t: '곰팡이가 펴요', img: 'bad_mould' }, { v: 'cold', t: '겨울에 추워요', img: 'bad_cold' }, { v: 'boxes', t: '짐 둘 데가 없어요', img: 'bad_boxes' }] },
  s6: { stage: '고칠 곳', when: (A) => !hunting(A) && !part(A), h: '지금 있는 것 중에 그대로 쓰실 게&nbsp;있어요?', p: [MULTI, '문짝이나 붙박이장도 그대로 쓰실 거면 적어주세요.'], body: 'b4', multi: true, lines: true, write: PEN, dk: DK, dkOut: '보고 정할게요', said: (A) => widen(A, false).join(', '),
    note: ['베란다를 확장하셨거나 이번에 하실 거면 그것도 적어주세요.'], noteOn: ['안 고르신 데는 다 새로 하는 걸로 적어둘게요.'],
    opts: [{ v: 'window', t: '창문', img: 'part_window', pos: '50% 40%' }, { v: 'sink', t: '싱크대', img: 'ba_kitchen_0' }, { v: 'bath', t: '욕실', img: 'bath_used' }, { v: 'new', t: '다 바꿀 거예요', ba: ['room_0', 'room_1'], only: true }] },
  s6b: { stage: '고칠 곳', sub: true, when: (A) => !hunting(A) && !part(A) && A.any('s6') && !A.is('s6', 'bath') && A.f('p2', 'bath') !== '1', h: (A) => A.f('p2', 'bath') ? '욕실은 몇 개 새로 하세요?' : '집에 욕실이 몇 개예요?', p: (A) => A.f('p2', 'bath') ? ['하나만 새로 하셔도 돼요.'] : ['안방 욕실도 있으면 두&nbsp;개예요.'], body: 'b2', dk: DK,
    opts: (A) => [{ v: '1', t: '한 개', row: 'bath1' }, ...(A.f('p2', 'bath') === '3' ? [{ v: 'all', t: '전부 다', row: 'bath2' }] : [{ v: '2', t: '두 개', row: 'bath2' }])] },
  s7: { stage: '스타일', name: '바닥', h: like('바닥은'), p: ONE, body: 'b3 pc2', dk: DK,
    opts: [{ v: 'wood', t: '마루 바닥', img: 'living_base', pos: '50% 100%' }, { v: 'tile', t: '타일 바닥', img: 'living_tile', pos: '50% 100%' }] },
  sm: { stage: '스타일', name: '나무색', h: like('나무색은'), p: ['식탁이랑 가구 색만 보고 골라주세요.'], body: 'b3 pc2', dk: DK,
    opts: [{ v: 'light', t: '밝은 나무', img: 'p_opt_a', pos: '40% 70%' }, { v: 'dark', t: '짙은 나무', img: 'p_opt_b', pos: '40% 70%' }] },
  s8: { stage: '스타일', name: '조명', h: like('거실 조명은'), p: CEIL, body: 'b3 pc2', dk: DK,
    opts: [{ v: 'cove', t: '간접조명', img: 'ceil_cove', pos: '50% 0%' }, { v: 'lamp', t: '거실등 하나', img: 'ceil_lamp', pos: '50% 0%' }] },
  s8x: { stage: '스타일', sub: true, when: (A) => light(A) && A.is('s8', 'cove'), h: '천장 공사도 같이 하실래요?', p: ['간접조명을 달려면 천장 공사를 해야 해요.'], body: 'b3 pc2', dk: DK,
    opts: [{ v: 'yes', t: '천장 공사도 할게요', out: '천장 공사도 할게요', tag: '간접조명', img: 'ceil_cove', pos: '50% 0%' }, { v: 'lamp', t: '거실등으로 할게요', out: '', tag: '거실등 하나', img: 'ceil_lamp', pos: '50% 0%' }] },
  s9: { name: '몰딩', extra: true, when: (A) => !light(A) || cove(A), h: like('몰딩은'), p: ['벽이랑 천장 사이에 두르는 띠를 몰딩이라고 해요.'], body: 'b3 pc2', dk: DK,
    opts: [{ v: 'no', t: '몰딩 없는 집', tag: '몰딩 없이', img: 'ceil_nomould' }, { v: 'yes', t: '몰딩 있는 집', tag: '몰딩 있게', img: 'ceil_mould' }] },
  s10: { stage: '예산, 시기', h: '예산은 어느 정도 생각하세요?', body: 'b2', dk: DK, icon: 'cash', note: [HIDE],
    p: (A) => light(A) ? ['가구, 가전 살 돈은 빼고 골라주세요.'] : ['가구, 가전 살 돈은 빼고 골라주세요.', '싱크대랑 붙박이장은 넣고요.'],
    unit: (A) => light(A) ? '한 묶음이 오백만&nbsp;원이에요' : '한 묶음이 천만&nbsp;원이에요',
    opts: (A) => budget(light(A) ? [[1, '500만 원'], [2, '1천만 원'], [4, '2천만 원']] : [[3, '3천만 원'], [5, '5천만 원'], [7, '7천만 원']]) },
  s11: { stage: '예산, 시기', h: '공사가 언제까지 끝나야 하세요?', p: ['대충 고르셔도 괜찮아요.', '나중에 바꿀 수 있어요.'], body: 'b2', dk: DK, icon: 'cal', opts: [...when('', 'box').slice(0, 3), { v: 'move', t: '이사 날짜에 맞춰서', s: '날짜 적기', row: 'box' }] },
  s11b: { stage: '예산, 시기', sub: true, when: (A) => A.is('s11', 'move'), h: '이사 날짜가 언제예요?', p: ['아직 안 정해졌으면 대충 적으셔도 돼요.'], body: 'fds', dk: DK, dkOut: '날짜는 나중에 알려드릴게요',
    fields: [{ v: 'from', t: '집이 비는 날', ph: '3월 2일', out: (x) => x.replace(/에$/, '') + '에 비고' }, { v: 'to', t: '들어가는 날', ph: '4월 10일', out: (x) => x.replace(/에$/, '') + '에 들어가요' }] },
  sc: { name: '벽 색', extra: true, h: like('벽 색은'), p: ONE, body: 'b3 pc2', dk: DK,
    opts: [{ v: 'light', t: '밝은 벽지', img: 'living_base', pos: '50% 40%' }, { v: 'dark', t: '어두운 벽지', img: 'living_dark', pos: '50% 40%' }] },
  sw: { name: '더 하실 말의 사진', extra: true, words: true, body: 'b3 pc3', dk: DK }, // 「더 하실 말」에 아래 WORDS의 말이 있으면 사진 셋으로 되물음
  sv: { extra: true, h: '업체가 보러 갈 주소를 적어주세요', p: ['전화번호는 요청서 받는 분만 볼 수 있어요.', '동이랑 층까지만 적으셔도 돼요.'], body: 'fds', next: '요청서에 넣기', fields: homeVisit },

  // ---------------------------------------------------------------- 욕실
  b3: { stage: '고칠 곳', when: (A) => A.f('p2', 'bath') !== '1', h: '욕실을 몇 개 고치세요?', p: ['안방 욕실도 같이 고치실 거면 두&nbsp;개로 골라주세요.'], body: 'b2', dk: DK, icon: 'plan',
    opts: [{ v: '1', t: '한 개', out: '욕실 한 개', row: 'bath1' }, { v: '2', t: '두 개', out: '욕실 두 개', row: 'bath2' }] },
  b4: { extra: true, when: (A) => !hunting(A), h: '지금 욕실 사진을 올려주세요', p: SHOOT, body: 'b4', dk: LATER, note: ['두 개 고치시면 두 번째 욕실 사진도 여기 같이 올려주세요.'], noteOn: REST,
    slots: [{ v: 'all', t: '욕실 전체', s: '문 밖에서 바닥까지', draw: 'bathroom', max: 2 }, { v: 'floor', t: '바닥', s: '배수구, 변기 밑 보이게', draw: 'bfloor', max: 2 }, { v: 'tub', t: '욕조, 샤워기', s: '벽 타일까지 보이게', draw: 'bshower', max: 2 }, { v: 'ceil', t: '천장', s: '환풍기, 조명 보이게', draw: 'bceil', max: 2 }] },
  b5: { stage: '고칠 곳', when: (A) => !hunting(A), h: '꼭 고쳐야 하는 데가&nbsp;있어요?', p: [MULTI], body: 'b4', multi: true, lines: true, write: PEN, dk: NOPE, dkOut: NOPE, icon: 'fix',
    opts: [{ v: 'leak', t: '누수가 있어요', img: 'bad_leak' }, { v: 'mould', t: '곰팡이가 펴요', img: 'bath_mould' }, { v: 'drain', t: '물이 잘 안 빠져요', img: 'bad_drain', pos: '40% 50%' }, { v: 'old', t: '전체가 낡았어요', img: 'bath_old' }] },
  b6: { stage: '고칠 곳', h: '공사는 어디까지 하실 건가요?', p: (A) => !hunting(A) && A.is('b5', 'leak') ? ['바닥에서 물이 새면 다 뜯고 새로 하시는 게&nbsp;좋아요.'] : ['올수리하시면 변기, 세면대, 천장도 새로 해요.'], body: 'b3 pc3', dk: DK,
    link: (A) => !hunting(A) && A.is('b5', 'leak') ? { t: '일부만 고치면 안 되나요?', h: '일부만 고쳐도 되는지는 누수 탐지를 해봐야 알아요', list: LEAK } : null,
    opts: [{ v: 'full', t: '올수리', s: '다 뜯고 새로', out: '올수리(다 뜯고 새로)\n변기, 세면대, 천장까지', ba: ['ba_bath_0', 'ba_bath_1'] }, { v: 'over', t: '지금 타일 위에 덧붙이기', img: 'bath_overlay' }, { v: 'fix', t: '세면대, 변기만', img: 'bath_fixture', pos: '50% 78%' }] },
  b6x: { stage: '고칠 곳', sub: true, when: (A) => !hunting(A) && A.is('b5', 'leak') && (A.is('b6', 'over') || A.is('b6', 'fix')), h: '바닥에서 물이 새면 다 뜯고 새로 하시는 게&nbsp;좋아요', p: ['바닥 말고 다른 곳에서 물이 나오면 그대로 하셔도 돼요.'], body: 'ags', tell: LEAK, set: ['b6', 'full'],
    opts: [{ v: 'keep', t: '처음 고른 대로 할게요', out: '누수 탐지부터 해주세요' }, { v: 'full', t: '다 뜯고 새로 할게요' }] },
  b7: { stage: '스타일', name: '타일 색', when: (A) => !A.is('b6', 'fix'), h: like('타일 색은'), p: ONE, body: 'b3 pc2', dk: DK,
    opts: [{ v: 'beige', t: '베이지색 타일', img: 'bath_1' }, { v: 'gray', t: '회색 타일', img: 'bath_2' }] },
  b8: { stage: '스타일', name: '욕조, 샤워부스', when: (A) => !A.is('b6', 'fix'), h: '욕조랑 샤워부스 중에 뭐가&nbsp;좋으세요?', p: ['지금 욕조가 있어도 샤워부스로 바꾸실 수 있어요.'], body: 'b3 pc2', dk: DK,
    opts: [{ v: 'tub', t: '욕조', img: 'bath_tub', pos: '50% 90%' }, { v: 'shower', t: '샤워부스', img: 'bath_1', simg: 'want_clean', pos: '50% 90%' }] },
  b9: { name: '조명', extra: true, when: (A) => !A.is('b6', 'fix'), h: like('욕실 조명은'), p: CEIL, body: 'b3 pc2', dk: DK,
    opts: [{ v: 'cove', t: '간접조명', img: 'bath_1', simg: 'bath_mirror', pos: '50% 0%' }, { v: 'lamp', t: '천장등 하나', img: 'bath_lamp', pos: '50% 0%' }] },
  b10: { stage: '예산, 시기', h: '예산은 어느 정도 생각하세요?', p: ['변기, 세면대, 수납장 값까지 넣고 골라주세요.'], body: 'b2', dk: DK, icon: 'cash', note: [HIDE], unit: '한 묶음이 백만&nbsp;원이에요',
    opts: budget([[3, '300만 원'], [5, '500만 원'], [7, '700만 원']]) },

  bv: { extra: true, h: '업체가 보러 갈 주소를 적어주세요', p: ['전화번호는 요청서 받는 분만 볼 수 있어요.', '동이랑 층까지만 적으셔도 돼요.'], body: 'fds', next: '요청서에 넣기', fields: homeVisit },

  // ---------------------------------------------------------------- 식당
  c1: { stage: '고칠 곳', h: '어떤 가게인가요?', p: ['병원, 숙소, 공장은 아래에 적어주세요.'], body: 'b4 c1b', write: PEN, dk: DK,
    opts: [{ v: 'rest', t: '식당', img: 'rest_a' }, { v: 'cafe', t: '카페', img: 'ba_shop_1' }, { v: 'hair', t: '미용실', img: 'salon_a' }, { v: 'office', t: '사무실', img: 'ba_office_1' }, { v: 'academy', t: '학원' }] },
  c2: { stage: '고칠 곳', h: (A) => `${W(A)} 자리는 구하셨어요?`, p: ['주소를 알아야 업체가 보러 갈 수 있어요.'], body: 'b2', icon: 'pin', write: '동네, 층, 엘리베이터', join: true, askFirst: true, later: '주소는 나중에 알려드릴게요',
    note: ['고르시면 주소 적는 칸이 나와요.'], noteOn: ['동네랑 몇 층인지만 적으셔도 돼요.'],
    opts: (A) => [{ v: 'yes', t: '계약했어요', row: 'signed', ask: true }, { v: 'soon', t: '계약하려는 데가 있어요', row: 'unsigned', ask: true }, { v: 'look', t: '아직 구하고 있어요', row: 'looking' }, { v: 'open', t: W(A) === '가게' ? '지금 장사하는 가게예요' : '지금 쓰는 곳이에요', row: 'trading', ask: true }] },
  c4: { stage: '고칠 곳', when: (A) => !A.is('c2', 'look'), h: '지금 있는 것 중에 그대로 쓰실 게&nbsp;있어요?', p: [MULTI, '벽 타일이나 바닥도 그대로 쓰실 거면 적어주세요.'], body: 'b4', multi: true, write: PEN, dk: DK, tail: '나머지는 보고 정할게요',
    opts: [{ v: 'hood', t: '후드', img: 'left_hood' }, { v: 'fridge', t: '냉장고, 작업대', img: 'left_fridge', pos: '50% 72%' }, { v: 'gut', t: '다 뜯을 거예요', ba: ['shop_gut_0', 'shop_gut_1'], only: true }, { v: 'empty', t: '텅 비어 있어요', img: 'ba_shop_0', pos: '60% 60%', only: true }] },
  c5: { extra: true, when: (A) => !A.is('c2', 'look'), h: '지금 가게 사진을 올려주세요', p: ['전기나 가스는 모르셔도 돼요.', '사진 보고 업체가 확인해요.'], body: 'b4', dk: LATER, noteOn: REST,
    slots: [{ v: 'all', t: '가게 전체', s: '문 앞에서 안쪽으로', draw: 'whole', max: 4 }, { v: 'ceil', t: '주방 천장', s: '후드, 환기구 보이게', draw: 'ceiling', max: 1 }, { v: 'panel', t: '두꺼비집', s: '문 열고 정면에서', draw: 'panel', max: 1 }, { v: 'gas', t: '가스 계량기', s: '앞면 글씨 보이게', draw: 'gas', max: 1 }] },
  c6: { stage: '스타일', h: '테이블은 몇 개 놓고 싶으세요?', p: ['4인 테이블 기준으로 골라주세요.', '다 들어가는지는 업체가 실측하고 알려줘요.'], body: 'b2', dk: DK, icon: 'tab', write: '바 자리, 룸 적기', join: true,
    opts: (A) => { const a = [[2, 3, 4], [4, 6, 8], [8, 10, 12], [12, 16, 20]][pyeong(A)];
      return [...a.map((n) => ({ v: 'n' + n, t: `${n}개, ${n * 4}명`, out: `4인 테이블 ${n}개, ${n * 4}명`, row: 'tab' + n })), { v: 'max', t: '놓을 수 있는<br>만큼 많이', out: '놓을 수 있는 만큼 많이', row: `tab${a[2]}+` }]; } },
  c7: { stage: '스타일', h: '새로 놓을 장비는 뭐예요?', p: (A) => [A.is('c4', 'fridge') ? '파는 음식이랑 장비 개수도 적어주세요.' : '냉장고는 넣어둘게요. 파는 음식이랑 장비 개수도 적어주세요.'], body: 'b4 tgl', multi: true, write: PEN, dk: DK, icon: 'fire',
    base: (A) => [A.on('c7', 'gas') && '가스레인지', !A.is('c4', 'fridge') && '냉장고'].filter(Boolean), toggle: { v: 'gas', t: '가스레인지', s: '쓰시던 가스레인지가 있으면 꺼주세요' },
    opts: [{ v: 'pot', t: '큰 솥', draw: 'pots' }, { v: 'fry', t: '튀김기', draw: 'fryer' }, { v: 'grill', t: '손님상 불판', draw: 'grill' }, { v: 'wash', t: '식기세척기', draw: 'washer' }] },
  c8: { stage: '스타일', name: '자재 색', h: '어느 쪽이 더 마음에&nbsp;드세요?', p: ['같은 가게에 자재만 바꾼 사진이에요.'], body: 'b3 pc2', dk: DK,
    opts: [{ v: 'wood', t: '나무색, 황동색', img: 'p_rest_a', pos: '50% 60%' }, { v: 'white', t: '흰 타일, 짙은 나무', img: 'p_rest_b', pos: '50% 60%' }] },
  c9: { stage: '예산, 시기', h: '예산은 어느 정도 생각하세요?', p: ['냉장고, 화구, 간판 값은 빼고 골라주세요.', '철거, 에어컨, 후드 공사는 넣고요.'], body: 'b2 low', dk: DK, icon: 'cash', unit: '한 묶음이 천만&nbsp;원이에요',
    note: ['한식 프랜차이즈 가맹점은 평균 평당 207만&nbsp;원 들었어요(공정거래위원회, 2024년).', '고르신 예산은 업체에 안&nbsp;보여요.'],
    opts: (A) => budget([[2, 3, 4], [3, 4, 6], [4, 6, 8], [6, 10, 15]][pyeong(A)].map((n) => [n, won(n)])) },
  c10: { stage: '예산, 시기', h: '오픈은 언제쯤으로 생각하세요?', p: ['대충 고르셔도 괜찮아요.', '나중에 바꿀 수 있어요.'], body: 'b2', dk: DK, icon: 'cal', opts: when('날짜가 정해졌어요', 'calbig', '') },
  cv: { extra: true, h: '업체가 언제 보러 가면&nbsp;될까요?', p: ['전화번호는 요청서 받는 분만 볼 수 있어요.'], body: 'fds', next: '요청서에 넣기',
    fields: [...visit, { v: 'key', t: '가게 열쇠', k: '가게 열쇠', site: true, opts: [{ v: 'y', t: '받았어요', out: '열쇠는 받았어요' }, { v: 'n', t: '아직이에요', out: '열쇠는 아직이에요' }] }] },
  c_light: { name: '조명', extra: true, h: like('조명은'), p: ['천장만 보고 골라주세요.'], body: 'b3 pc2', dk: DK,
    opts: [{ v: 'hang', t: '매단 조명', img: 'rest_hang' }, { v: 'rail', t: '레일 조명', img: 'rest_rail' }] },

  // ---------------------------------------------------------------- 카페, 미용실, 사무실, 학원, 그 밖의 가게 (WO-911). 업종마다 다른 것은 위의 TYPE
  e4: { stage: '고칠 곳', when: (A) => !hunting(A), h: '지금 있는 것 중에 그대로 쓰실 게&nbsp;있어요?', p: [MULTI], body: 'b2 two2c', multi: true, write: PEN, dk: DK, dkOut: '보고 정할게요', icon: 'ok',
    opts: (A) => [...L(...type(A).keep), { v: 'gut', t: '다 뜯을 거예요', only: true }, { v: 'empty', t: '텅 비어 있어요', only: true }] },
  e5: { stage: '고칠 곳', h: '새로 할 공사를 골라주세요', p: [MULTI], body: 'b2 two2c', multi: true, write: PEN, dk: DK, dkOut: '보고 정할게요', icon: 'ok',
    opts: (A) => [{ v: 'all', t: '전부 다', out: ['floor', 'ceil', 'ac', 'wc', 'part', 'sink'].some((v) => A.is('e4', v)) ? '그대로 쓸 것 빼고 전부' : '전부 다', only: true }, ...L(['floor', '바닥'], ['wall', '벽'], ['ceil', '천장, 조명'], ['part', '칸막이'], ['ac', '에어컨'], ['wc', '화장실'], ['sign', '간판']).filter((o) => hunting(A) || !A.is('e4', o.v))] },
  e6: { stage: '고칠 곳', h: (A) => ty(A) === 'etc' ? '필요한 걸 알려주세요' : `${type(A).n}에 필요한 걸 알려주세요`, p: ['업체가 제일 먼저 물어보는 것들이에요.', '모르시는 건 비워두셔도 돼요.'], body: 'fds', dk: DK, dkOut: '만나서 정할게요', icon: 'ok', fields: (A) => type(A).f.map((f) => A.is('e4', 'empty') && ['boil', 'bar'].includes(f.v) ? { ...f, sel: f.sel.filter((o) => o.v !== 'old') } : f) },
  e8: { stage: '스타일', name: '스타일', when: (A) => ty(A) === 'hair', h: '어느 쪽이 더 마음에&nbsp;드세요?', p: ['같은 미용실에 자재만 바꾼 사진이에요.'], body: 'b3 pc2', dk: DK,
    opts: [{ v: 'light', t: '밝은 바닥, 밝은&nbsp;나무', img: 'salon_a', pos: '50% 60%' }, { v: 'dark', t: '어두운 바닥, 짙은&nbsp;나무', img: 'salon_b', pos: '50% 60%' }] },
  e9: { stage: '예산, 시기', h: '예산은 어느 정도 생각하세요?', p: (A) => A.is('e5', 'sign') || A.is('e5', 'all') ? ['가구랑 장비 값은 빼고 골라주세요.', '간판, 철거, 에어컨 공사는 넣고요.'] : ['가구랑 장비, 간판 값은 빼고 골라주세요.', '철거, 에어컨 공사는 넣고요.'], body: 'b2 low', dk: DK, icon: 'cash', unit: '한 묶음이 천만&nbsp;원이에요', note: [HIDE], opts: (A) => Q.c9.opts(A) },
  e10: { stage: '예산, 시기', h: '공사가 언제까지 끝나야 하세요?', p: ['대충 고르셔도 괜찮아요.', '나중에 바꿀 수 있어요.'], body: 'b2', dk: DK, icon: 'cal', opts: when('날짜가 정해졌어요', 'calbig', '', '끝나야 하는 날짜를 골라주세요') },
  ep: { extra: true, when: (A) => !hunting(A), h: '지금 모습을 사진으로 올려주세요', p: SHOOT, body: 'b4', dk: LATER, noteOn: REST,
    slots: [{ v: 'all', t: '안쪽 전체', s: '문 앞에서 안쪽으로', draw: 'door', max: 4 }, { v: 'ceil', t: '천장', s: '조명, 에어컨 보이게', draw: 'bceil', max: 2 }, { v: 'panel', t: '두꺼비집', s: '문 열고 정면에서', draw: 'panel', max: 1 }, { v: 'water', t: '물 쓰는 데', s: '수도, 배수구 보이게', draw: 'kitchen', max: 2 }] },
  ev: { extra: true, h: '업체가 언제 보러 가면&nbsp;될까요?', p: ['전화번호는 요청서 받는 분만 볼 수 있어요.'], body: 'fds', next: '요청서에 넣기',
    fields: [...visit, { v: 'key', t: '열쇠', k: '열쇠', site: true, opts: [{ v: 'y', t: '받았어요', out: '열쇠는 받았어요' }, { v: 'n', t: '아직이에요', out: '열쇠는 아직이에요' }] }] },

  // ---------------------------------------------------------------- 한 가지 공사 (WO-911). 공사마다 다른 것은 위의 WORK
  o1: { stage: '공사', h: '어떤 공사를 하실 건가요?', p: ['하나만 골라주세요.', '없으면 아래에 적어주세요.'], body: 'b2 two2c', write: PEN, dk: DK, icon: 'ok', opts: Object.entries(WORK).filter(([, w]) => w.r).map(([v, w]) => ({ v, t: w.t })) },
  o2: { stage: '공사', h: (A) => wk(A) === 'sign' ? '간판을 어디에 다실 건가요?' : '어디를 공사하실 건가요?', p: ['주소를 알아야 업체가 보러 갈 수 있어요.'], body: 'b2', icon: 'pin', write: '동네, 층, 엘리베이터', join: true, askFirst: true, later: '주소는 나중에 알려드릴게요', note: ['고르시면 주소 적는 칸이 나와요.'], noteOn: ['동네랑 몇 층인지만 적으셔도 돼요.'], dk: DK,
    opts: (A) => [{ v: 'home', t: '집', ask: true }, { v: 'shop', t: '가게', ask: true }, { v: 'office', t: '사무실, 학원', ask: true }, { v: 'bldg', t: '건물', ask: true }].filter((o) => o.v !== 'home' || wk(A) !== 'sign') },
  o3: { stage: '공사', h: (A) => ({ leak: '어디에 물이 보이나요?', sign: '어떤 간판을 다실 건가요?' })[wk(A)] || '얼마나 하실 건가요?', p: ['모르시는 건 비워두셔도 돼요.'], body: 'fds', dk: DK, dkOut: '오셔서 봐주세요', icon: 'ok', fields: (A) => work(A).f },
  o4: { stage: '공사', when: () => true, h: '사진을 올려주세요', p: ['사진이 있으면 업체가 견적 내기 쉬워요.'], body: 'b4 np', dk: LATER, icon: 'ok', noteOn: REST, slots: (A) => work(A).s.map(([t, s, draw], i) => ({ v: i ? 'near' : 'all', t, s, draw, max: 3 })) },
  o5: { stage: '공사', h: '언제쯤 하고 싶으세요?', p: ['대충 고르셔도 괜찮아요.', '나중에 바꿀 수 있어요.'], body: 'b2', dk: DK, icon: 'cal', opts: [{ v: 'now', t: '되도록 빨리', row: 'cal' }, ...when('날짜가 정해졌어요', 'calbig', '', '공사할 날짜를 골라주세요').filter((o) => o.v !== '6')] },
  ov: { extra: true, h: '업체가 언제 보러 가면&nbsp;될까요?', p: ['전화번호는 요청서 받는 분만 볼 수 있어요.'], body: 'fds', next: '요청서에 넣기', fields: visit },
};
Q.ch = { ...Q.sh };

/* 애매한 말 열 개(애매한말.md). [찾는 말, 되묻는 앞말, 아래 줄 앞말, 사진 셋]. 넷째 칸은 앞에서 이미 물은 질문이면 빼는 표시 */
const WORDS = [
  [/깔끔/, '깔끔한 게', '깔끔하다고 해도', [['w01_1', '짐이 안 보이게'], ['mould_no', '몰딩 없이 매끈하게', 's9'], ['room_T1', '벽이랑 바닥 색을 비슷하게']]],
  [/고급/, '고급스러운 게', '고급스럽다고 해도', [['w02_1', '돌무늬 벽으로'], ['w02_2', '벽에 장식 몰딩을'], ['w02_3', '짙은 나무로']]],
  [/따뜻|따듯/, '따뜻한 게', '따뜻하다고 해도', [['w03_1', '불빛이 노랗게'], ['w03_2', '나무가 많이 보이게'], ['w03_3', '겨울에 안 춥게']]],
  [/호텔/, '호텔 같은 게', '호텔 같다고 해도', [['w04_1', '머리맡에 은은한 조명'], ['w04_2', '욕실에 큰 타일과 유리'], ['w04_3', '천장 간접조명', 's8']]],
  [/모던/, '모던한 게', '모던하다고 해도', [['w05_1', '회색으로 맞춰서'], ['w05_2', '어두운 벽으로'], ['w05_3', '장식 없이 하얗게']]],
  [/넓어|넓게|넓은/, '넓어 보이는 게', '넓어 보인다고 해도', [['w06_1', '벽과 천장을 밝은색으로'], ['w06_2', '벽 대신 유리로'], ['w06_3', '가구를 낮게']]],
  [/아늑/, '아늑한 게', '아늑하다고 해도', [['w07_1', '조명을 낮게'], ['w07_2', '커튼이랑 러그로'], ['w07_3', '벽에 붙인 긴 의자']]],
  [/카페/, '카페 같은 게', '카페 같다고 해도', [['w08_1', '천장에 매단 조명'], ['cafe_island', '아일랜드 식탁'], ['w08_3', '벽에 그릇 선반']]],
  [/환하|환한/, '환한 게', '환하다고 해도', [['w09_1', '벽을 하얗게'], ['w09_2', '조명을 여러 개로'], ['w09_3', '창을 안 가리게']]],
  [/유행/, '유행 안 타는 게', '유행 안 탄다고 해도', [['w10_1', '흰 벽에 밝은 나무'], ['w10_2', '짙은 나무색으로'], ['w10_3', '색은 쿠션으로만']]],
];

/* 결과. rows는 요청서 줄: k 이름, from 어느 질문에서 오나(질문.칸 이름으로 다른 글을 가져옴), pics 사진으로 보임, secret 업체 그림에서 뺌, calc(A) 앞의 답으로 적는 줄, each 적는 줄마다 요청서 한 줄, text 늘 같은 줄(mine이면 업체 그림에서 뺌)
   last는 결과의 「더 적기」에 나오는 줄, paid는 29,000원 그림의 예시(값.js의 금액을 씀), miss는 [손님 말, 견적서 말], ask는 업체에 부탁할 줄 */
const TRASH = ['뜯어낸 자재 치우기', '폐기물 처리'], COVER = ['엘리베이터, 복도 덮어두기', '보양'];
const MORE = { v: 'x_more', k: '더 하실 말', shop: '더 드릴 말', ph: '방문은 흰색이면 좋겠어요' };
const VISIT = { q: 'sv', k: '보러 올 때', t: '주소, 보러 올 때' };
const SITE = { k: '현장 사진', site: true, plus: true, none: '사진은 아직 없어요', noneShop: '사진은 나중에 보내드릴게요' };
const SEE = { h: '견적서 받으시면 이 네&nbsp;가지 적혀 있나 꼭&nbsp;보세요' };
/** 주방에 와서 볼 것. 인덕션으로 바꾸면 가스관이랑 전기가 더 붙음 */
const TOIH = (A) => A.f('k2', 'fire') === 'new' ? [['가스관', null, '', '막는 값 따로 적어주세요'], ['인덕션 전기', 'panel', '두꺼비집 사진 있어요']] : [['전기 용량', 'panel', '두꺼비집 사진 있어요']];
const KC = (A) => [['싱크대 길이', 'all', '주방 전체 사진 있어요', A.f('k2', 'len') ? '오셔서 다시 재주세요' : '오셔서 재주세요'], ['배수관, 수도관', 'pipe', '싱크대 아래 사진 있어요'], ['후드, 환기구', 'hood', '후드 사진 있어요'], ...TOIH(A)];
const WC = (A) => [['배수관, 수도관', 'kitchen', '주방 사진 있어요'], ['욕실 방수', 'bath', '욕실 사진 있어요'], ...TOIH(A), ['정확한 크기', null, '', '오셔서 재주세요']];
/** 가게에 와서 볼 것. 공사할 시간은 고르셨으면 뺌 */
const SC = (A) => type(A).c.filter((x) => x !== '공사할 수 있는 시간' || !['day', 'night'].includes(A.f('e6', 'hour')));
const KIT = [{ k: '주방 공사', from: ['k1'] }, { k: '싱크대', from: ['k2'], each: true }, { k: '주방에 넣을 것', from: ['k3'] }];
const FLOWS = {
  home: { steps: ['p1', 'px', 'p2', 'q1', 'q1b', 'k1', 'k2', 'k3', 's5', 's6', 's6b', 's7', 'sm', 's8', 's8x', 'sh', 's10', 's11', 's11b'],
    rows: [{ k: '공사할 곳', from: ['q1', 'q1b'] }, { k: '도면', plan: true, from: ['p1'] }, { k: '집 구조', from: ['p2'] }, { k: '방 크기', from: ['px'] }, { ...SITE, photos: 's4' }, { k: '꼭 고칠 데', from: ['s5'] }, { k: '그대로 쓸 것', from: ['s6'] }, { k: '새로 할 것', calc: redo, from: ['s6b'] }, ...KIT,
      { k: '원하는 스타일', pics: ['s7', 'sm', ['s8x', 's8'], 's9', 'sc', 'sw'], from: ['s7', 'sm', 's8', 's9', 'sc', 'sw'] }, { k: '예산', from: ['s10'], secret: true }, { k: '공사 시기', from: ['s11', 's11b'] }, { k: '와서 확인할 것', text: '벽 단열, 수도관, 보일러 배관, 전기', mine: true }],
    last: [VISIT, { photos: 's4', k: '현장 사진' }, { q: 'sc', k: '벽 색' }, { q: 's9', k: '몰딩' }, MORE], words: 'sw', title: '집 인테리어 견적 받고 싶어요', price: true,
    hero: (A) => A.is('sm', 'dark') && !A.is('s7', 'wood') ? 'p_opt_b' : A.is('sm', 'light') && !A.is('s7', 'tile') ? 'p_opt_a' : A.is('s7', 'tile') ? 'living_tile' : cove(A) ? 'living_cove' : A.is('sc', 'dark') ? 'living_dark' : 'living_base', heroBy: ['s7', 'sm', 's8'],
    hint: '고르신 스타일이랑 비슷한 34평 집이에요',
    paid: { we: '우리 집', a: 'p_opt_a', b: 'p_opt_b', ca: '마루 바닥, 밝은 나무', cb: '타일 바닥, 짙은 나무', eg: '34평 집', plan: 'h_guide', mini: 'h_mini', view: (A) => A.dk('p1') ? (A.n('px') ? '사진 찍은 방' : '거실') : A.is('q1', 'living') || A.is('q1b', 'living') ? '거실 전체' : '거실에서 주방 쪽',
      pins: [['없애고 싶은 벽', '없애도 되는 벽인지'], ['싱크대 옮길 자리', '배수관이 어디 있는지'], ['선반 놓을 벽', '콘센트가 어디 있는지']], mat: [['바닥', '강마루', '포세린 타일'], ['선반, 식탁', '참나무 무늬목', '호두나무 무늬목'], ['조리대', '흰색 인조석', '회갈색 세라믹'], ['벽', '흰색 도장', '회갈색 도장']], matn: '1안에는 더 저렴한 자재가 들어가요.',
      more: [['방이나 욕실 하나', '', 'room'], ['30평대 집 전체', '평면도, 천장도, 3D 그림 네&nbsp;장, 자재 수량표', 'home']] },
    see: { ...SEE, p: '견적서에는 퍼티, 보양 같은 말로 적혀 있을&nbsp;거예요.' }, miss: [['울퉁불퉁한 벽 펴기', '퍼티, 초배'], TRASH, COVER, ['벽 맨 아래 두르는 띠', '걸레받이']],
    ask: [['퍼티, 초배', '어느 벽까지 하는지'], ['폐기물 처리', '뜯어낸 자재 버리는 값'], ['보양', '엘리베이터, 복도'], ['걸레받이', '어떤 재료인지']], own: (A) => light(A) ? '' : '싱크대, 욕실, 붙박이장은 값을 나눠서 적어주세요.',
    checks: [['벽 단열', 'spot', '제일 낡은 데 사진 있어요'], ['수도관, 보일러 배관', null, ''], ['전기', null, ''], ['방마다 정확한 크기', null, '', '오셔서 재주세요']] },
  bath: { steps: ['p1', 'px', 'p2', 'q1', 'q1b', 'b3', 'b5', 'b6', 'b6x', 'b7', 'b8', 'sh', 'b10', 's11', 's11b'],
    rows: [{ k: '공사할 곳', from: ['b3'], none: '욕실' }, { k: '도면', plan: true, from: ['p1'] }, { k: '집 구조', from: ['p2'] }, { k: '욕실 크기', from: ['px'] }, { ...SITE, photos: 'b4' }, { k: '꼭 고칠 데', from: ['b5'] }, { k: '공사 범위', from: ['b6', 'b6x'] }, { k: '원하는 스타일', pics: ['b7', 'b8', 'b9'], from: ['b7', 'b8', 'b9'] }, { k: '예산', from: ['b10'], secret: true }, { k: '공사 시기', from: ['s11', 's11b'] },
      { k: '와서 확인할 것', text: '배수구, 환풍기, 타일을 전에 덧붙였는지', mine: true }],
    last: [{ ...VISIT, q: 'bv' }, { photos: 'b4', k: '현장 사진' }, { q: 'b9', k: '조명' }, MORE], title: '욕실 공사 견적 받고 싶어요',
    hero: (A) => A.is('b7', 'gray') ? 'bath_2' : 'bath_1', heroBy: ['b7'], hint: (A) => A.is('b9', 'cove') ? '고르신 타일이랑 조명을 넣은 예시예요' : '타일 색을 맞춘 예시 사진이에요',
    paid: { we: '우리 집 욕실', a: 'bath_lamp', b: 'bath_1', ca: '천장등, 그냥 거울', cb: '간접조명, 조명 거울', eg: '욕실', plan: 'b_guide', mini: 'b_guide', view: (A) => A.dk('p1') && A.n('px') ? '사진 찍은 욕실' : '욕실 문 앞에서 안쪽',
      pins: [['샤워부스 놓을 자리', '배수구가 어디 있는지'], ['세면대 옮길 자리', '수도관이 어디 있는지'], ['변기 자리', '배수관이 어디 있는지']], mat: [['벽, 바닥', '베이지색 타일', '베이지색 타일'], ['조명', '천장등 하나', '천장 간접조명'], ['거울', '일반 거울', '조명 달린 거울']], matn: '1안에는 더 저렴한 자재가 들어가요.',
      more: [['방이나 욕실 하나', '', 'room'], ['30평대 집 전체', '평면도, 천장도, 3D 그림 네&nbsp;장, 자재 수량표', 'home']] },
    see: { ...SEE, p: '견적서에는 폐기물 처리, 보양 같은 말로 적혀 있을&nbsp;거예요.' }, miss: (A) => A.is('b6', 'fix') ? [['있던 것 떼기', '철거'], ['새것 달기', '설치비'], ['떼어낸 것 치우기', '폐기물 처리'], COVER] : [['바닥에 물 안 새게 하기', '방수'], ['타일 사이 메우기', '줄눈'], TRASH, COVER],
    ask: (A) => A.is('b6', 'fix') ? [['철거', '있던 세면대, 변기'], ['설치비', '제품 값과 따로'], ['폐기물 처리', '떼어낸 것까지'], ['보양', '엘리베이터, 복도']] : [['방수', '몇 번 하는지'], ['줄눈', '어떤 재료인지'], ['폐기물 처리', '뜯어낸 타일까지'], ['보양', '엘리베이터, 복도']], own: '변기, 세면대, 수도꼭지는 제품 이름이랑 값을 같이 적어주세요.',
    checks: [['배수구', 'floor', '바닥 사진 있어요'], ['환풍기', 'ceil', '천장 사진 있어요'], ['타일을 전에 덧붙였는지', null, ''], ['아랫집 누수', null, '']] },
  rest: { steps: ['g1', 'gx', 'c1', 'g2', 'c2', 'c4', 'c6', 'c7', 'c8', 'ch', 'c9', 'c10'],
    rows: [{ k: '업종', from: ['c1'] }, { k: '가게 주소', from: ['c2'], addr: true }, { k: '도면', plan: true, from: ['g1'] }, { k: '가게 구조', from: ['g2'] }, { k: '가게 크기', from: ['gx'] }, { k: '그대로 쓸 것', from: ['c4'] }, { ...SITE, photos: 'c5' }, { k: '테이블', from: ['c6'] }, { k: '새 장비', from: ['c7'] },
      { k: '원하는 스타일', pics: ['c8', 'c_light'], from: ['c8', 'c_light'] }, { k: '예산', from: ['c9'], secret: true }, { k: '오픈 예정일', from: ['c10'] }, { k: '와서 확인할 것', text: '전기 용량, 가스, 환기, 건물 용도(식당을 해도 되는 자리인지)', mine: true }],
    last: [{ q: 'cv', k: '보러 올 때' }, { photos: 'c5', k: '현장 사진' }, { q: 'c_light', k: '조명' }, { ...MORE, ph: '카운터는 문 옆에 두고 싶어요' }],
    title: '식당 인테리어 견적 부탁드려요',
    hero: (A) => A.is('c8', 'white') ? 'p_rest_b' : 'p_rest_a', heroBy: ['c8'], hint: '고르신 스타일이랑 비슷한 15평 식당이에요',
    paid: { we: '우리 가게', a: 'p_rest_b', b: 'p_rest_a', ca: '스테인리스, 흰 타일', cb: '황동색 후드, 나무색', eg: '15평 식당', plan: 'd_guide', mini: 'd_mini', view: (A) => A.dk('g1') && A.n('gx') ? '사진 찍은 데' : '안쪽에서 앞문 쪽',
      pins: [['없애고 싶은 벽', '없애도 되는 벽인지'], ['솥이랑 화구 놓을 자리', '가스 용량, 후드 배관'], ['설거지할 자리', '배수관이 어디 있는지']], mat: [['바닥', '짙은 회색 타일', '베이지색 타일'], ['홀 벽', '흰색 타일', '베이지색 미장'], ['바 상판', '스테인리스', '붉은 갈색 나무'], ['후드', '스테인리스', '황동색 도장'], ['의자', '짙은 갈색 나무', '붉은 갈색 나무']], matn: '',
      more: [['가게 전체', '평면도, 천장도, 3D 그림, 자재 수량표', 'shop']] },
    see: { h: '견적서 받으시면 이 네&nbsp;가지 들어 있는지 물어보세요', p: '견적에 없으면 나중에 따로 내셔야 해요.' },
    miss: [['에어컨 달기', '냉난방기 설치'], ['있던 시설 뜯기', '철거'], ['간판 달기', '간판'], ['전기 용량 늘리기', '전기 증설']],
    ask: [['냉난방기', '기계값, 설치비'], ['철거', '폐기물 처리까지'], ['간판', '만드는 값, 다는 값'], ['전기 증설', '필요하면 얼마인지']], own: '주방 장비랑 테이블, 의자는 제가 따로 살 수도 있어요. 값을 나눠서 적어주세요.',
    checks: [['전기 용량', 'panel', '두꺼비집 사진 있어요'], ['가스', 'gas', '계량기 사진 있어요'], ['환기', 'ceil', '주방 천장 사진 있어요'], ['건물 용도', null, '']],
    avg: { q: 'g2', per: 207, h: '프랜차이즈 한식집은 평당&nbsp;207만&nbsp;원 들었어요', rest: '다른 식당은 이래요.', list: [['일식', 226], ['중식', 200], ['분식', 194], ['서양식', 211]],
      src: ['공정거래위원회 정보공개서에 나온 2024년 가맹점 평균이에요.', '개인 가게는 다를 수 있어요.', '철거비나 냉난방비가 포함된 금액인지는 확인이 안&nbsp;돼요.'] } },
  kitchen: { steps: ['p1', 'px', 'p2', 'q1', 'q1b', 'k1', 'k2', 'k3', 'sh', 'kb', 'kw', 's11', 's11b'],
    rows: [{ k: '공사할 곳', from: ['q1', 'q1b'] }, { k: '도면', plan: true, from: ['p1'] }, { k: '집 구조', from: ['p2'] }, { k: '주방 크기', from: ['px'] }, { ...SITE, photos: 'kp' }, ...KIT, { k: '예산', from: ['kb'], secret: true }, { k: '집 주소', from: ['kw'], addr: true }, { k: '공사 시기', from: ['s11', 's11b'] }, { k: '와서 확인할 것', text: (A) => KC(A).map((x) => x[0]).join(', '), mine: true }],
    last: [{ q: 'kv', k: '보러 올 때' }, { photos: 'kp', k: '현장 사진' }, { ...MORE, ph: '수납장을 많이 넣고 싶어요' }], title: '주방 공사 견적 받고 싶어요', hero: () => 'ba_kitchen_1', heroBy: [], see: { ...SEE, p: '견적서에는 타일, 배관 같은 말로 적혀 있을&nbsp;거예요.' },
    miss: [['헌 싱크대 떼기', '철거'], ['싱크대 뒤 타일', '벽 타일'], ['수도, 가스 옮기기', '배관 이동'], TRASH],
    ask: [['철거', '있던 싱크대, 타일'], ['벽 타일', '어디까지 하는지'], ['배관 이동', '필요하면 얼마인지'], ['폐기물 처리', '뜯어낸 싱크대까지']], own: '싱크볼, 수도꼭지, 후드는 제품 이름이랑 값을 같이 적어주세요.',
    checks: (A) => KC(A) },
  wet: { steps: ['p1', 'px', 'p2', 'q1', 'q1b', 'k1', 'k2', 'k3', 'b3', 'b5', 'b6', 'b6x', 'sh', 's10', 'kw', 's11', 's11b'],
    rows: [{ k: '공사할 곳', from: ['q1'] }, { k: '도면', plan: true, from: ['p1'] }, { k: '집 구조', from: ['p2'] }, { k: '방 크기', from: ['px'] }, { ...SITE, photos: 's4' }, ...KIT, { k: '욕실 수', from: ['b3'] }, { k: '욕실에서 고칠 데', from: ['b5'] }, { k: '욕실 공사', from: ['b6', 'b6x'] }, { k: '예산', from: ['s10'], secret: true }, { k: '집 주소', from: ['kw'], addr: true }, { k: '공사 시기', from: ['s11', 's11b'] }, { k: '와서 확인할 것', text: (A) => WC(A).map((x) => x[0]).join(', '), mine: true }],
    last: [{ q: 'kv', k: '보러 올 때' }, { photos: 's4', k: '현장 사진' }, MORE], title: '주방, 욕실 공사 견적 받고 싶어요', hero: () => 'ba_kitchen_1', heroBy: [], see: { ...SEE, p: '견적서에는 방수, 배관 같은 말로 적혀 있을&nbsp;거예요.' },
    miss: [['욕실 바닥에 물 안 새게 하기', '방수'], ['싱크대 뒤 타일', '벽 타일'], ['수도, 가스 옮기기', '배관 이동'], TRASH],
    ask: [['방수', '몇 번 하는지'], ['벽 타일', '어디까지 하는지'], ['배관 이동', '필요하면 얼마인지'], ['폐기물 처리', '뜯어낸 싱크대, 타일까지']], own: '주방이랑 욕실은 값을 나눠서 적어주세요.',
    checks: (A) => WC(A) },
  store: { steps: ['g1', 'gx', 'c1', 'g2', 'c2', 'e4', 'e6', 'e5', 'e8', 'e9', 'e10'],
    rows: [{ k: '업종', from: ['c1'] }, { k: '주소', from: ['c2'], addr: true }, { k: '도면', plan: true, from: ['g1'] }, { k: '넓이', from: ['g2'] }, { k: '재본 크기', from: ['gx'] }, { k: '그대로 쓸 것', from: ['e4'] }, { k: '새로 할 것', from: ['e5'] }, { k: '필요한 것', from: ['e6'], each: true }, { ...SITE, photos: 'ep' }, { k: '원하는 스타일', pics: ['e8'], from: ['e8'] }, { k: '예산', from: ['e9'], secret: true }, { k: '공사 시기', from: ['e10'] }, { k: '와서 확인할 것', text: (A) => SC(A).join(', '), mine: true }],
    last: [{ q: 'ev', k: '보러 올 때' }, { photos: 'ep', k: '현장 사진' }, { ...MORE, ph: '카운터는 문 옆에 두고 싶어요' }],
    title: (A) => `${A.any('c1') && !A.picked('c1') && ty(A) === 'etc' ? A.text('c1') : type(A).n} 인테리어 견적 부탁드려요`, hero: (A) => ({ hair: A.is('e8', 'dark') ? 'salon_b' : 'salon_a', office: 'ba_office_1', cafe: 'ba_shop_1' })[ty(A)], heroBy: ['e8'],
    ask: (A) => [A.is('e4', 'empty') ? ['폐기물 처리', '자재 버리는 값까지'] : ['철거', '폐기물 처리까지'], A.is('e4', 'ac') ? ['에어컨', '옮기거나 청소하면 얼마인지'] : ['냉난방기', '기계값, 설치비'], ['전기 증설', '필요하면 얼마인지'], { hair: ['급배수, 온수기', '배관까지 하는지'], cafe: ['급배수', '배관까지 하는지'], office: ['인터넷, 전화선', '포함인지 별도인지'], academy: ['소방 시설', '방을 나누면 필요한지'] }[ty(A)] || ['간판', '만드는 값, 다는 값']], own: (A) => `${type(A).own} 제가 따로 살 수도 있어요. 값을 나눠서 적어주세요.`,
    miss: (A) => [A.is('e4', 'empty') ? ['남은 자재 치우기', '폐기물 처리'] : ['있던 시설 뜯기', '철거'], A.is('e4', 'ac') ? ['에어컨 옮기기', '냉난방기 이전'] : ['에어컨 달기', '냉난방기 설치'], ['전기 용량 늘리기', '전기 증설'], { hair: ['물 들어오고 나가는 관', '급배수'], cafe: ['물 들어오고 나가는 관', '급배수'], office: ['인터넷, 전화선 깔기', '통신 배선'], academy: ['방마다 화재 감지기', '소방 시설'] }[ty(A)] || ['간판 달기', '간판']],
    checks: (A) => SC(A).map((x) => ({ '전기 용량': [x, 'panel', '두꺼비집 사진 있어요'], '물 쓰는 자리': [x, 'water', '사진 있어요'], '에어컨': [x, 'ceil', '천장 사진 있어요'], '환기': [x, 'ceil', '천장 사진 있어요'], '천장 높이': [x, null, '', '오셔서 재주세요'] })[x] || [x, null, '']) },
  one: { steps: ['o1', 'o2', 'o3', 'o4', 'o5'],
    rows: [{ k: '공사', from: ['o1'] }, { k: '공사할 곳', from: ['o2'], addr: true }, { k: '얼마나', from: ['o3'], each: true }, { ...SITE, photos: 'o4' }, { k: '공사 시기', from: ['o5'] }],
    last: [{ q: 'ov', k: '보러 올 때' }, { photos: 'o4', k: '현장 사진' }, { ...MORE, ph: '낮에는 전화를 못 받아요' }], title: (A) => `${workName(A)} 견적 부탁드려요`, price: (A) => wk(A) === 'paper', hero: () => '', heroBy: [],
    miss: (A) => work(A).m.map(([a, b]) => [a, b]), ask: (A) => work(A).m.map(([, b, c]) => [b, c]), see: { ...SEE, p: '견적서에는 오른쪽 말로 적혀 있을&nbsp;거예요.' } },
};
FLOWS.store.see = FLOWS.rest.see; for (const k of ['kitchen', 'wet']) FLOWS[k].paid = { ...FLOWS.home.paid, view: (A) => A.dk('p1') && A.n('px') ? '사진 찍은 방' : '주방' };

/* 「도면 받는 법」. 사실은 도면_받는법.md의 근거 칸에 있는 것만 적음 */
const GUIDE = {
  who: { home: [['own', '집주인이에요'], ['fam', '가족 집이에요'], ['rent', '세입자예요']], shop: [['own', '건물주예요'], ['fam', '가족 건물이에요'], ['rent', '세입자예요']] },
  need: { own: ['본인 확인만 하시면 돼요', '따로 준비하실 서류는 없어요.'], fam: ['가족관계를 확인할 서류를 준비해주세요', '배우자, 부모님, 자녀 이름으로 된 집이면 받을 수 있어요. 신청하실 때 서류를 같이 올리세요. 담당 공무원이 서류를 확인하느라 며칠 걸릴 수 있어요.'], rent: ['세입자인지 확인할 서류를 준비해주세요', '임대차계약서나 주민등록등본 같은 서류예요. 집주인 동의서가 없어도 돼요. 신청하실 때 같이 올리세요. 담당 공무원이 서류를 확인하느라 며칠 걸릴 수 있어요. 구청에 따라 다른 서류를 더 요청하기도 해요.'],
    rents: ['세입자인지 확인할 서류를 준비해주세요', '임대차계약서 같은 서류예요. 건물주 동의서가 없어도 돼요. 신청하실 때 같이 올리세요. 담당 공무원이 서류를 확인하느라 며칠 걸릴 수 있어요. 구청에 따라 다른 서류를 더 요청하기도 해요.'] },
  steps: [['세움터 열기', '정부에서 운영하는 건축 민원 사이트예요. 본인 확인만 하면 회원가입 없이도 받을 수 있어요.'], ['건축물현황도 발급받기', '민원서비스, 발급서비스, 건축물현황도 발급 순서로 누르세요. 평면도를 고르시면 돼요. 아파트는 단위세대평면도예요.', '민원서비스, 발급서비스, 건축물현황도 발급 순서로 누르세요. 평면도를 고르시면 돼요.'], ['받은 도면 올리기', '고르신 내용은 그대로 남아 있어요. 며칠 뒤에 다시 오셔도 돼요.']],
  other: { home: [['구청이나 주민센터', '건축물현황도를 떼러 왔다고 하시면 돼요. 한 면에 100원이에요. 신분증을 가져가세요. 가족은 가족관계 서류, 세입자는 임대차계약서도 필요해요. 오래된 건물은 창구에 직접 가셔야 하는 경우도 있어요.'], ['분양 책자', '평면도를 찍어서 올리셔도 돼요. 확장했거나 구조를 고친 집은 책자랑 달라요.'], ['방 사진이랑 크기', '방이나 욕실 하나만 고치실 때 좋아요.']],
    shop: [['구청이나 주민센터', '건축물현황도를 떼러 왔다고 하시면 돼요. 한 면에 100원이에요. 신분증을 가져가세요. 가족은 가족관계 서류, 세입자는 임대차계약서도 필요해요. 오래된 건물은 창구에 직접 가셔야 하는 경우도 있어요.'], ['부동산이나 건물주', '전에 있던 가게 도면이 남아 있는지 물어보세요.'], ['가게 사진이랑 크기', '도면을 못 구하셔도 사진이랑 가로세로 길이로 ' + (OPEN ? '그릴' : '요청서를 만들') + ' 수 있어요.']] },
};
if (!OPEN) for (const f of Object.values(FLOWS)) f.steps = f.steps.filter((x) => !['sh', 'ch'].includes(x)); // liked photos only go with an order, so the demo does not ask for them
Q.g2.all = Q.g2.fields({ is: (q, v) => v === 'rest' || v === 'shop', dk: () => false, text: () => '', f: () => '', n: () => 0, picked: () => true, any: () => true }); // every line of it, in one order, for the reply address
window.BOT = { Q, WORDS, FLOWS, GUIDE, place, shopWord: (A) => typed(A, 'shop'), /** 고칠 곳에 「도배만」처럼 적으면 한 가지 공사 갈래로 */ oneWord: (A) => /^[가-힣, ]{2,8}$/.test(A.text('q1').replace(/ ?(만|공사|교체|시공|수리)+$/, '')) && !HOUSE.test(A.text('q1')) && !/주방|부엌|욕실|화장실|방/.test(A.text('q1')) ? workIn(A.text('q1')) : '', stays, hunting, light, version: 2,
  ask: 'https://open.kakao.com/o/sb4IQUYi', // 문의하기 (홍보/호스팅/contacts.json의 카톡 오픈채팅)
  askDemo: 'https://bigclab.com/go/ask-request/', // 시연판 값 화면의 「카톡으로 물어보기」. 몇 번 눌렀는지 이 주소의 방문 수로 봄 (WO-847)
  seum: 'https://www.eais.go.kr', // 세움터
  send: 'https://bigc-intake.bigc-intake.workers.dev/request', // 쇼룸 문의가 쓰는 접수 프로그램
  privacy: 'privacy/', // 이 봇의 개인정보 안내(privacy/index.html). 업체용 앱의 방침과 다름 (WO-843)
  };
})();
