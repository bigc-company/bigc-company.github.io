/* 소개판 다음 글 (WO-669). Calls daum-search (WO-661) for each picked 지역 × 공종, 카페 and 블로그, and shows newest first.
   Only title, time, source and link are drawn. Nothing is stored on the device. */
(() => {
  // 배포 뒤 이 한 줄에 함수 주소를 넣으면 진짜 글이 나온다. 비어 있으면 fake.json 예시 글.
  const API = 'https://nggjewqhgfczyakquomb.supabase.co/functions/v1/daum-search';
  // 거르는 낱말 (WO-697). off가 제목에 있으면 빼고, on이 제목 · 출처 어디에도 없으면 뺀다
  const WORDS = {
    on: '인테리어 리모델링 리폼 공사 시공 수리 교체 철거 도배 벽지 장판 마루 바닥 타일 줄눈 필름 시트지 실크지 합지 탄성코트 새시 섀시 씽크 변기 수전 세면대 아트월 욕실 화장실 주방 싱크 샷시 샤시 창호 중문 도장 페인트 방수 누수 전기 조명 설비 배관 보일러 천장 몰딩 단열 결로 곰팡이 방음 확장 붙박이 견적'.split(' '),
    off: ['블로그 마케팅', '온라인 마케팅', '마케팅 대행', '마케팅 체크', '마케팅 전략', '블로그 홍보', '홍보 대행', '홍보 방법', '부업', '재택 알바', '상위노출', '애드센스'],
  };
  // 지역 이름 가운데 보통 낱말과 같은 것은 「시 · 군 · 구」가 붙어야 지역으로 본다 (「수성 페인트」 「강화마루」)
  const PLAIN = new Set('음성 상주 고성 공주 거창 광명 무안 사천 양산 진주 동작 수영 연수 남동 사상 사하 기장 수성 달성 광산 유성 영주 예산 부여 장수 영광 진도 인제 동해 고령 성주 남해 구리 오산 영동 영양 장성 보은 강화 서해'.split(' '));
  const SHORT_GU = ['분당', '일산', '동탄', '영통', '기흥', '덕양', '처인'];
  const AREA_NOT = { 경기: '(?!\\s*(?:침체|불황|회복|둔화|가 ))', 부산: '(?!물)', 대전: '(?!환)', 고양: '(?!이)', 이천: '(?![만원백])', 안성: '(?!맞춤)', 서구: '(?!식)', 중구: '(?!난방)', 일산: '(?!화)', 무주: '(?!택)' };
  const CHARS = { quot: '"', apos: "'", amp: '&', lt: '<', gt: '>', nbsp: '\u00a0', middot: '·', hellip: '…', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', ndash: '–', mdash: '—', times: '×' };
  const BATCH = 6, STEP = 30, FRESH = 5 * 60 * 1000; // 6 조합 = 12번 부름 (함수는 접속 주소당 1분 30번)
  const box = document.querySelector('#daum');
  let B; // board.js runs after this file, so that its first 'board:view' is not missed
  if (!box) return;
  const memo = new Map(); // 조합 하나의 응답을 5분만 다시 씀 (화면을 닫으면 사라짐)
  let T, st, wide = false;

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const whole = (text) => { const e = el('span', '', text); e.style.whiteSpace = 'nowrap'; return e; };
  const button = (text, cls, on) => { const e = el('button', cls, text); e.type = 'button'; e.addEventListener('click', on); return e; };
  const ago = (iso) => {
    const m = Math.floor((Date.now() - Date.parse(iso)) / 60000);
    if (!Number.isFinite(m)) return '';
    if (m < 1) return '방금';
    if (m < 60) return `${m}분\u00a0전`;
    if (m < 1440) return `${Math.floor(m / 60)}시간\u00a0전`;
    if (m < 43200) return `${Math.floor(m / 1440)}일\u00a0전`;
    return new Date(iso).toLocaleDateString('ko-KR', { timeZone: 'Asia/Seoul' });
  };
  const clock = (iso) => new Date(iso).toLocaleTimeString('ko-KR', { timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

  /** 「&#34;」 「&quot;」 같은 표기를 원래 글자로. 화면에는 textContent로만 넣는다 */
  const plain = (s) => String(s || '').replace(/&(#\d{1,7}|#[xX][0-9a-fA-F]{1,6}|[a-z]+);/g, (m, c) => {
    if (c[0] !== '#') return Object.hasOwn(CHARS, c) ? CHARS[c] : m;
    const n = /x/i.test(c[1]) ? parseInt(c.slice(2), 16) : Number(c.slice(1));
    return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : m;
  });

  /** 고른 곳의 이름(own)과 그 밖의 지역 이름(other)을 찾는 식 두 개 */
  function places(r) {
    const dong = new Map(DONG.split('|').map((x) => x.split(':')).map(([k, v]) => [k, v.split(' ').map((n) => n + '동')]));
    const forms = (x) => {
      const stem = x.n.slice(0, -1);
      const out = [x.n, ...(stem.length > 1 && !PLAIN.has(stem) ? [stem] : []), ...(x.gus || []), ...(x.old || []), ...(dong.get(`${x.a} ${x.n}`) || [])];
      for (const g of SHORT_GU) if ((x.gus || []).some((v) => v.startsWith(g))) out.push(g);
      return out;
    };
    const own = new Set(), areas = new Set(r.map((v) => v.split(' ')[0])), other = new Set();
    for (const x of T.regions) {
      const mine = r.includes(x.a) || r.includes(`${x.a} ${x.n}`);
      for (const n of forms(x)) (mine ? own : other).add(n);
    }
    for (const { n } of T.areas) { if (r.includes(n)) own.add(n); else if (!areas.has(n)) other.add(n); }
    for (const n of own) other.delete(n);
    const head = T.areas.map((x) => x.n).join('|'); // 「서울마포구」처럼 붙여 쓴 것
    const find = (set) => set.size ? new RegExp(`(?<![가-힣])(?:${head})?(?:${[...set].sort((a, b) => b.length - a.length).map((n) => n + (AREA_NOT[n] || '')).join('|')})`) : /(?!)/;
    // 「부산 중구」처럼 다른 시도 이름이 앞에 붙은 구 · 군은, 이름이 같아도 고른 곳으로 치지 않는다
    const gu = [...new Set(T.regions.map((x) => x.n).filter((n) => /[구군]$/.test(n)))].join('|');
    const out = T.areas.map((x) => x.n).filter((n) => !areas.has(n)).join('|');
    const foreign = out ? new RegExp(`(?<![가-힣])(?:${out})(?:(?:광역시|특별시)(?:\\s*(?:${gu}))?|(?:특별자치도|도|시)?\\s*(?:${gu}))`, 'g') : /(?!)/g;
    return { own: find(own), other: find(other), foreign };
  }

  /** '' = 보여 줌, 'far' = 다른 지역 글, 'off' = 공사와 관계없는 글 */
  function why(x, at) {
    if (!API) return '';
    const rest = x.title.replace(at.foreign, ' ');
    if (!at.own.test(rest) && (rest !== x.title || at.other.test(x.title))) return 'far';
    const both = `${x.title} ${String(x.source || '').replace(/^다음 (?:카페|블로그)/, '')}`;
    return WORDS.off.some((w) => x.title.includes(w)) || !WORDS.on.some((w) => both.includes(w)) ? 'off' : '';
  }

  function ask(region, trade, source) {
    const key = [region, trade, source].join('|'), hit = memo.get(key);
    if (hit && Date.now() - hit.at < FRESH) return hit.value; // an answer, or the call still on its way
    const value = (async () => {
      const res = await fetch(`${API}?${new URLSearchParams({ region, trade, source })}`, { cache: 'no-store', signal: AbortSignal.timeout(20000) });
      if (!res.ok) throw Object.assign(new Error('daum'), { status: res.status });
      return res.json();
    })();
    memo.set(key, { at: Date.now(), value });
    value.catch(() => memo.delete(key));
    return value;
  }
  async function example() {
    const res = await fetch(B.base + 'fake.json');
    if (!res.ok) throw new Error(res.status);
    const { items } = await res.json();
    return { items: items.map((x) => ({ title: x.title, source: x.src, time: new Date(Date.now() - x.min * 60000).toISOString() })) };
  }

  /** what is picked, as the words the function knows */
  function chosen() {
    const { r, k } = B.get();
    const areas = [...new Set(r.map((v) => v.split(' ')[0]))];
    const regions = (wide ? areas : r).map((v) => T.regions.find((x) => `${x.a} ${x.n}` === v)?.q || T.areas.find((x) => x.n === v)?.q).filter(Boolean);
    const trades = [...new Set(k.map((v) => T.trades.find((t) => t.n === v)?.q).filter(Boolean))];
    const sgg = r.filter((v) => v.includes(' '));
    return { r, k, areas, sgg, combos: [...new Set(regions)].flatMap((a) => trades.map((t) => [a, t])) };
  }

  async function load() {
    const run = st, part = run.combos.slice(run.done, run.done + BATCH);
    run.busy = true; run.error = 0; run.failed = 0; run.from = run.done; draw();
    const jobs = API ? part.flatMap(([a, t]) => ['cafe', 'blog'].map((s) => ask(a, t, s))) : [example()];
    const out = await Promise.allSettled(jobs);
    if (run !== st) return; // the choice changed while waiting
    const ok = out.filter((o) => o.status === 'fulfilled').map((o) => o.value), bad = out.filter((o) => o.status === 'rejected');
    for (const v of ok) {
      for (const x of v.items || []) {
        const y = { ...x, title: plain(x.title), source: plain(x.source) };
        const key = x.link || x.title, drop = why(y, run.near);
        if (drop) run.dropped[drop].add(key); else run.items.set(key, y);
      }
      if (v.fetchedAt && (!run.at || v.fetchedAt < run.at)) run.at = v.fetchedAt; // the oldest one is the honest one
    }
    run.failed = bad.length;
    if (bad.some((o) => o.reason?.status === 429)) { run.error = 429; run.wait = Date.now() + 60000; setTimeout(() => run === st && draw(), 60100); }
    // nothing came back: the same combos can be asked again
    if (ok.length) run.done += API ? part.length : run.combos.length; else run.error ||= 500;
    run.busy = false; draw();
  }

  function row(x) {
    const li = el('li'), link = /^https?:\/\//i.test(x.link || '') ? x.link : '';
    const a = el(link ? 'a' : 'div', 'r');
    if (link) { a.href = link; a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    a.append(el('b', '', x.title), el('p', '', [ago(x.time), String(x.source || '').replace(/^(다음 (?:카페|블로그)) /, '$1\u00a0· ')].filter(Boolean).join('\u00a0· ')));
    li.append(a);
    return li;
  }

  function draw() {
    const { combos, r, k, areas, sgg } = st, out = [];
    if (!r.length || !k.length) {
      const p = el('p', 'empty', `${!r.length && !k.length ? '지역과 공종을' : !r.length ? '지역을' : '공종을'} 하나 이상 고르면 최근 글을 보여\u00a0드려요. 위의 `);
      p.append(whole('「고르기로」를'), ' 눌러\u00a0주세요.'); out.push(p);
      return box.replaceChildren(...out);
    }
    if (!API && st.items.size) out.push(el('p', 'empty', '화면을 보여 드리는 예시 글이에요. 실제 다음 글은 준비\u00a0중이에요.'));
    if (wide) out.push(el('p', 'mu', `${areas.map((a) => `${a} 전체`).join(', ')}로 넓혀 ${st.busy ? '찾고 있어요' : '찾았어요'}.`));
    if (st.at) out.push(el('p', 'mu', `마지막 확인 ${clock(st.at)}`));
    const { far, off } = st.dropped, cut = [far.size && `다른 지역 글 ${far.size}개`, off.size && `공사와 관계없는 글 ${off.size}개`].filter(Boolean);
    if (cut.length) out.push(el('p', 'mu', `${cut.join(', ')}는 뺐어요.`));
    const items = [...st.items.values()].sort((x, y) => (Date.parse(y.time) || 0) - (Date.parse(x.time) || 0));
    if (items.length) {
      const ul = el('ul', 'rows'); ul.append(...items.slice(0, st.shown).map(row)); out.push(ul);
      if (items.length > st.shown) out.push(button(`더 보기 (${items.length - st.shown}건 남음)`, 'more', () => { st.shown += STEP; draw(); }));
    }
    if (st.busy) out.push(el('p', 'empty', '글을 찾고 있어요.'));
    else {
      const left = combos.length - st.done;
      if (st.error || st.failed) {
        out.push(el('p', 'empty', st.error === 429 ? '지금은 찾는 사람이 많아요. 잠시 뒤에 다시 눌러\u00a0주세요.' : st.error ? '글을 불러오지 못했어요. 잠시 뒤 다시 눌러\u00a0주세요.' : '일부 글은 불러오지 못했어요.'),
          button('다시 찾기', 'more', () => { st.done = st.from; load(); }));
        if (st.wait > Date.now()) { const e = out.at(-1); e.disabled = true; e.textContent = '1분 뒤에 다시 찾기'; e.style.opacity = '.5'; } // pressing now only adds to the count
      } else if (!items.length) {
        const narrow = !wide && sgg.length;
        if (left) out.push(el('p', 'empty', '지금까지 찾은 조합에는 최근 글이 없어요.'));
        else if (narrow) out.push(el('p', 'empty', '이 지역엔 최근 글이 없어요. 넓은 지역으로 볼까요?'), button(`${areas.map((a) => `${a} 전체`).join(', ')} 보기`, 'more', () => { wide = true; start(); }));
        else { const p = el('p', 'empty', '최근 글이 없어요. '); p.append(whole('「고르기로」에서'), ' 다른 지역이나 공종을 골라\u00a0보세요.'); out.push(p); }
      }
      if (left && !st.error && !st.failed) out.push(button(`다른 조합 ${Math.min(left, BATCH)}개 더 찾기`, 'more', load));
    }
    box.replaceChildren(...out);
  }

  function start() {
    st = { ...chosen(), items: new Map(), dropped: { far: new Set(), off: new Set() }, done: 0, from: 0, failed: 0, error: 0, busy: false, shown: STEP, at: '', made: Date.now() };
    st.key = JSON.stringify([st.r, st.k]);
    st.near = places(wide ? st.areas : st.r);
    if (st.combos.length) load(); else draw();
  }

  // 시군구별 법정동 (「동」은 뺀 이름). 운영/보고/WO-697/gen_dong.py가 만듦 — 손으로 고치지 않는다
  const DONG = '서울 종로구:가회 견지 경운 계 공평 관수 관철 관훈 교남 교북 구기 궁정 권농 낙원 내수 내자 누상 누하 당주 도렴 돈의 동숭 명륜 묘 무악 봉익 부암 사간 사직 삼청 서린 소격 송월 송현 수송 숭인 신교 신영 안국 연건 연지 예지 옥인 와룡 운니 원남 원서 이화 익선 인사 인의 장사 재 적선 중학 창성 창신 청운 청진 체부 충신 통의 통인 팔판 평 평창 필운 행촌 혜화 홍지 홍파 효자 효제 훈정|서울 중구:광희 남산 남창 남학 다 만리 명 무교 무학 묵정 방산 봉래 북창 산림 삼각 서소문 소공 수표 수하 순화 신당 쌍림 예관 예장 오장 인현 입정 장교 장충 저 주교 주자 중림 초 필 황학 회현 흥인|서울 용산구:갈월 남영 도원 동빙고 동자 문배 보광 산천 서계 서빙고 신계 신창 용문 용산 이촌 이태원 주성 청암 청파 한남 효창 후암|서울 성동구:금호 도선 마장 사근 상왕십리 성수 송정 옥수 용답 응봉 하왕십리 행당 홍익|서울 광진구:광장 구의 군자 능 자양 중곡 화양|서울 동대문구:답십리 신설 용두 이문 장안 전농 제기 청량리 회기 휘경|서울 중랑구:망우 면목 묵 상봉 신내 중화|서울 성북구:길음 돈암 동선 동소문 보문 삼선 상월곡 석관 성북 안암 장위 정릉 종암 하월곡|서울 강북구:미아 번 수유 우이|서울 도봉구:도봉 방학 쌍문 창|서울 노원구:공릉 상계 월계 중계 하계|서울 은평구:갈현 구산 녹번 대조 불광 수색 신사 역촌 응암 증산 진관|서울 서대문구:남가좌 냉천 대신 대현 미근 봉원 북가좌 북아현 신촌 연희 영천 옥천 창천 천연 현저 홍은 홍제|서울 마포구:공덕 구수 노고산 당인 대흥 도화 동교 마포 망원 상수 상암 서교 성산 신공덕 신수 신정 아현 연남 염리 용강 창전 토정 하중 합정 현석|서울 양천구:목 신월 신정|서울 강서구:가양 개화 공항 과해 내발산 등촌 마곡 방화 염창 오곡 오쇠 외발산 화곡|서울 구로구:가리봉 개봉 고척 구로 궁 신도림 오류 온수 천왕 항|서울 금천구:가산 독산 시흥|서울 영등포구:당산 대림 도림 문래 신길 양평 양화 여의도 영등포|서울 동작구:노량진 대방 동작 사당 상도 신대방 흑석|서울 관악구:남현 봉천 신림|서울 서초구:내곡 반포 방배 서초 신원 양재 염곡 우면 원지 잠원|서울 강남구:개포 논현 대치 도곡 삼성 세곡 수서 신사 압구정 역삼 율현 일원 자곡 청담|서울 송파구:가락 거여 마천 문정 방이 삼전 석촌 송파 신천 오금 잠실 장지 풍납|서울 강동구:강일 고덕 길 둔촌 명일 상일 성내 암사 천호|부산 중구:광복 남포 대창 대청 동광 보수 부평 신창 영주 중앙 창선|부산 서구:남부민 동대신 부민 부용 서대신 아미 암남 초장 충무 토성|부산 동구:범일 수정 좌천 초량|부산 영도구:남항 대교 대평 동삼 봉래 신선 영선 청학|부산 부산진구:가야 개금 당감 범전 범천 부암 부전 양정 연지 전포 초읍|부산 동래구:낙민 명륜 명장 복천 사직 수안 안락 온천 칠산|부산 남구:감만 대연 문현 용당 용호 우암|부산 북구:구포 금곡 덕천 만덕 화명|부산 해운대구:반송 반여 석대 송정 재송 좌|부산 사하구:감천 괴정 구평 다대 당리 신평 장림 하단|부산 금정구:구서 금사 금성 남산 노포 두구 부곡 선 오륜 장전 청룡 회동|부산 강서구:강동 구랑 녹산 눌차 대항 동선 명지 미음 범방 봉림 생곡 성북 송정 식만 신호 죽동 죽림 지사 천성 화전|부산 연제구:거제 연산|부산 수영구:광안 남천 망미 민락 수영|부산 사상구:감전 괘법 덕포 모라 삼락 엄궁 주례 학장|대구 중구:계산 공평 교 남산 남일 달성 대봉 대신 대안 덕산 도원 동문 동산 동인 동일 문화 봉산 북내 사일 삼덕 상덕 상서 서내 서야 수창 완전 용덕 인교 장관 포정 하서 향촌 화전|대구 동구:각산 검사 괴전 금강 내곡 능성 대림 덕곡 도 도학 동내 동호 둔산 매여 미곡 미대 방촌 백안 봉무 불로 사복 상매 서호 송정 숙천 신기 신무 신서 신암 신용 신천 신평 용계 용수 율암 율하 입석 중대 지묘 지저 진인 평광 효목|대구 서구:내당 비산 상리 원대 이현 중리 평리|대구 남구:대명 봉덕 이천|대구 북구:검단 고성 관음 구암 국우 금호 노곡 노원 대현 도남 동변 동천 동호 매천 복현 사수 산격 서변 연경 읍내 조야 칠성 침산 태전 팔달 학정|대구 수성구:가천 고모 노변 대흥 두산 만촌 매호 범물 범어 사월 삼덕 수성 시지 신매 연호 욱수 이천 지산 파 황금|대구 달서구:갈산 감삼 대곡 대천 도원 두류 본리 상인 성당 송현 신당 용산 월성 월암 유천 이곡 장기 죽전 진천 파호 호림 호산|인천 제물포구:경 관 금곡 답 도원 만석 북성 사 선린 선화 송림 송월 송학 송현 신생 신포 신흥 용 유 율목 인현 중앙 창영 항 해안 화수 화평|인천 영종구:남북 덕교 무의 운남 운북 운서 을왕 중산|인천 미추홀구:관교 도화 문학 숭의 용현 주안 학익|인천 연수구:동춘 선학 송도 연수 옥련 청학|인천 남동구:간석 고잔 구월 남촌 논현 도림 만수 서창 수산 운연 장수|인천 부평구:갈산 구산 부개 부평 산곡 삼산 십정 일신 청천|인천 계양구:갈현 계산 귤현 노오지 다남 동양 둑실 목상 박촌 방축 병방 상야 서운 선주지 오류 용종 이화 임학 작전 장기 평 하야 효성|인천 서해구:가정 가좌 검암 경서 공촌 석남 신현 심곡 연희 원창 청라|인천 검단구:금곡 당하 대곡 마전 백석 불로 시천 오류 왕길 원당|광주 동구:계림 광산 궁 내남 대의 대인 동명 불로 산수 서석 선교 소태 수기 용산 용연 운림 월남 지산 학 호남 황금|광주 서구:광천 금호 내방 농성 덕흥 동천 마륵 매월 벽진 서창 세하 쌍촌 양 용두 유촌 치평 풍암 화정|광주 남구:구소 노대 대지 덕남 도금 방림 백운 봉선 사 석정 송하 승촌 신장 압촌 양과 양림 양촌 원산 월산 월성 이장 임암 주월 지석 진월 칠석 행암 화장|광주 북구:각화 금곡 누문 대촌 덕의 동림 두암 망월 매곡 문흥 본촌 삼각 생용 수곡 신안 신용 양산 연제 오룡 오치 용강 용두 용봉 용전 우산 운암 운정 월출 유 일곡 임 장등 중흥 지야 청풍 충효 태령 풍향 화암 효령|광주 광산구:고룡 광산 남산 내산 대산 덕림 도덕 도산 도천 도호 동림 동산 동호 두정 등임 명도 명화 박호 복룡 본덕 북산 비아 사호 산막 산수 산월 산정 삼거 삼도 서봉 선 선암 소촌 송대 송산 송정 송촌 송치 송학 수완 신가 신룡 신창 신촌 쌍암 안청 양 양산 연산 오산 오선 오운 옥 왕 요기 용 용곡 용봉 우산 운남 운수 월계 월곡 월전 유계 임곡 장덕 장록 장수 지산 지정 지죽 지평 진곡 하남 하산 황룡 흑석|전남 목포시:경 광 금화 남교 달 대성 대안 대양 대의 동명 만호 명륜 무안 보광 복만 북교 산정 상락 서산 석현 수강 양 연산 영해 옥암 온금 용당 용해 유 유달 율도 죽 죽교 중앙 창평 축복 측후 항 해안 행복 호남|전남 여수시:경호 고소 공화 관문 광무 교 국 군자 낙포 남산 덕충 동산 둔덕 만흥 묘도 문수 미평 봉강 봉계 봉산 상암 서교 선원 소호 수정 시전 신기 신덕 신월 안산 여서 여천 연등 오림 오천 웅천 월내 월하 적량 종화 주삼 중앙 중흥 충무 평여 학 학용 해산 호명 화장 화치|전남 순천시:가곡 교량 금곡 남내 남정 대대 대룡 덕암 덕월 동외 매곡 삼거 생목 석현 안풍 야흥 연향 오천 옥천 와룡 왕지 용당 인월 인제 장천 저전 조곡 조례 중앙 풍덕 홍내|전남 나주시:경현 과원 관정 교 금계 금성 남내 남외 대기 대호 동수 보산 부덕 빛가람 산정 삼도 삼영 서내 석현 성북 송월 송촌 안창 영산 오량 용산 운곡 이창 죽림 중앙 진포 토계 평산|전남 광양시:광영 금호 도이 마 성황 중군 태인 황금 황길|대전 동구:가양 가오 구도 낭월 내탑 대별 대성 마산 비룡 사성 삼괴 삼성 삼정 상소 성남 세천 소제 소호 신상 신안 신촌 신하 신흥 오 용계 용운 용전 이사 자양 장척 주산 주촌 직 천 추 판암 하소 홍도 효 효평|대전 중구:구완 대사 대흥 목 목달 무수 문창 문화 부사 사정 산성 석교 선화 안영 어남 오류 옥계 용두 유천 은행 정생 중촌 침산 태평 호|대전 서구:가수원 가장 갈마 관저 괴곡 괴정 도마 도안 둔산 만년 매노 복수 봉곡 산직 오 용문 용촌 우명 원정 월평 장안 정림 탄방 평촌 흑석|대전 유성구:가정 갑 계산 관평 교촌 구룡 구성 구암 궁 금고 금탄 노은 대정 덕명 덕진 도룡 둔곡 문지 반석 방현 복용 봉명 봉산 상대 성북 세 송강 송정 수남 신봉 신성 안산 어은 외삼 용계 용산 원내 원신흥 원촌 자운 장대 전민 죽 지족 추목 탑립 하기 학하 화암|대전 대덕구:갈전 대화 덕암 목상 문평 미호 법 부수 비래 삼정 상서 석봉 송촌 신대 신일 신탄진 연축 오정 와 용호 읍내 이현 중리 평촌 황호|울산 중구:교 남외 다운 반구 복산 북정 성남 성안 약사 옥교 우정 유곡 장현 태화 학산 학성|울산 남구:고사 남화 달 두왕 매암 무거 부곡 삼산 상개 선암 성암 신정 야음 여천 옥 용연 용잠 장생포 황성|울산 동구:동부 미포 방어 서부 일산 전하 주전 화정|울산 북구:가대 구유 달천 당사 대안 매곡 명촌 무룡 산하 상안 송정 시례 신명 신천 신현 양정 어물 연암 염포 정자 중산 진장 창평 천곡 호계 화봉 효문|세종 세종시:가람 고운 나성 누리 다솜 다정 대평 도담 반곡 보람 산울 새롬 세종 소담 아름 어진 용호 종촌 집현 한별 한솔 합강 해밀|경기 수원시:고등 고색 곡반정 교 구운 구천 권선 금곡 남수 남창 당수 대황교 망포 매교 매탄 매향 북수 상광교 서둔 세류 송죽 신풍 연무 영통 영화 오목천 우만 원천 율전 이목 이의 인계 입북 장안 장지 정자 조원 지 천천 탑 파장 평 평리 하광교 호매실 화서|경기 성남시:갈현 고등 구미 궁내 금곡 금광 금토 단대 대장 도촌 동원 둔전 백현 복정 분당 사송 산성 삼평 상대원 상적 서현 석운 성남 수내 수진 시흥 신촌 신흥 심곡 야탑 양지 여수 오야 운중 율 은행 이매 정자 중앙 창곡 태평 판교 하대원 하산운|경기 의정부시:가능 고산 금오 낙양 녹양 민락 산곡 신곡 용현 의정부 자일 장암 호원|경기 안양시:관양 박달 비산 석수 안양 평촌 호계|경기 부천시:계수 고강 괴안 대장 도당 범박 삼정 소사 소사본 송내 심곡 심곡본 약대 여월 역곡 오정 옥길 원미 원종 춘의|경기 광명시:가학 광명 노온사 소하 옥길 일직 철산 하안|경기 평택시:가재 고덕 군문 도일 독곡 동삭 모곡 비전 서정 세교 소사 신대 신장 용이 월곡 유천 이충 장당 장안 죽백 지산 지제 청룡 칠괴 칠원 통복 평택 합정|경기 동두천시:걸산 광암 동두천 보산 상봉암 상패 생연 송내 안흥 지행 탑동 하봉암|경기 안산시:건건 고잔 대부남 대부동 대부북 목내 본오 부곡 사 사사 선감 선부 성곡 성포 수암 신길 양상 와 원곡 원시 월피 일 장상 장하 초지 팔곡이 팔곡일 풍도 화정|경기 고양시:가좌 강매 고양 관산 구산 내곡 내유 대자 대장 대화 덕은 덕이 도내 동산 마두 문봉 백석 법곳 벽제 북한 사리현 산황 삼송 선유 설문 성사 성석 식사 신원 신평 오금 용두 원당 원흥 일산 장항 정발산 주교 주엽 중산 지영 지축 탄현 토당 풍 행신 행주내 행주외 향동 현천 화전 화정 효자|경기 과천시:갈현 과천 관문 막계 문원 별양 부림 원문 주암 중앙|경기 구리시:갈매 교문 사노 수택 아천 인창 토평|경기 남양주시:금곡 다산 도농 별내 삼패 수석 이패 일패 지금 평내 호평|경기 오산시:가수 가장 갈곶 고현 궐 금암 내삼미 누읍 두곡 벌음 부산 서랑 세교 수청 양산 오산 외삼미 은계 지곶 청학 청호 탑|경기 시흥시:거모 계수 과림 광석 군자 금이 논곡 능곡 대야 도창 매화 목감 무지내 물왕 미산 방산 배곧 산현 신천 안현 월곶 은행 장곡 장현 정왕 조남 죽율 포 하상 하중 화정|경기 군포시:금정 당 당정 대야미 도마교 둔대 부곡 산본 속달|경기 의왕시:고천 내손 삼 오전 왕곡 월암 청계 초평 포일 학의|경기 하남시:감북 감이 감일 광암 교산 당정 덕풍 망월 미사 배알미 상사창 상산곡 선 신장 창우 천현 초이 초일 춘궁 풍산 하사창 하산곡 학암 항|경기 용인시:고기 고림 고매 공세 구갈 김량장 농서 동백 동천 마북 마평 보라 보정 삼가 상갈 상하 상현 서천 성복 신갈 신봉 언남 역북 영덕 운학 유방 죽전 지곡 청덕 풍덕천 하갈 해곡 호|경기 파주시:검산 교하 금릉 금촌 다율 당하 동패 맥금 목동 문발 산남 상지석 서패 송촌 신촌 아동 야당 야동 연다산 오도 와동 하지석|경기 이천시:갈산 고담 관고 단월 대포 사음 송정 안흥 율현 장록 중리 증일 증포 진리 창전|경기 안성시:가사 가현 계 구포 금산 금석 낙원 당왕 대천 도기 동본 명륜 발화 봉남 봉산 사곡 서인 석정 성남 숭인 신건지 신모산 신소현 신흥 아양 연지 옥산 옥천 인지 중리 창전 현수|경기 김포시:감정 걸포 구래 마산 북변 사우 운양 장기 풍무|경기 화성시:금곡 기산 기안 능 목 반송 반월 반정 방교 배양 병점 산척 새솔 석우 송 송산 안녕 여울 영천 장지 진안 청계 황계|경기 광주시:경안 고산 능평 매산 목 목현 문형 삼 송정 신현 쌍령 양벌 역 장지 중대 직 추자 탄벌 태전 회덕|경기 양주시:고암 고읍 광사 남방 덕계 덕정 마전 만송 봉양 산북 삼숭 어둔 옥정 유양 율정 회암 회정|경기 포천시:동교 선단 설운 신읍 어룡 자작|경기 여주시:가업 교 능현 단현 매룡 멱곡 삼교 상거 신진 연라 연양 오금 오학 우만 월송 점봉 창 천송 하거 현암 홍문|강원 춘천시:교 근화 낙원 봉의 사농 삼천 석사 송암 약사 옥천 온의 요선 우두 운교 조양 죽림 중도 칠전 퇴계 효자 후평|강원 원주시:가현 개운 관설 단계 단구 명륜 무실 반곡 봉산 우산 일산 중앙 태장 평원 학성 행구|강원 강릉시:강문 견소 교 금학 난곡 남문 남항진 내곡 노암 담산 대전 두산 명주 박월 병산 성남 성내 송정 신석 안현 옥천 용강 운산 운정 월호평 유산 유천 임당 입암 장현 저 죽헌 지변 청량 초당 포남 학 홍제 회산|강원 동해시:괴란 구미 구호 귀운 나안 단봉 달방 대구 대진 동회 만우 망상 묵호진 발한 부곡 북평 비천 삼화 송정 쇄운 신흥 심곡 어달 용정 이기 이도 이로 지가 지흥 천곡 초구 추암 평릉 호현 효가|강원 태백시:금천 동점 문곡 백산 상사미 소도 장성 적각 조탄 창죽 철암 통 하사미 혈 화전 황지|강원 속초시:교 금호 노학 대포 도문 동명 설악 영랑 장사 조양 중앙 청학 청호|강원 삼척시:갈천 건지 교 근산 남양 당저 도경 등봉 마달 마평 사직 성남 성내 성북 오분 오사 우지 원당 읍상 읍중 자원 적노 정상 정하 조비 증산 평전|충북 청주시:가경 강서 개신 금천 남주 남촌 내곡 내덕 대성 동막 명암 모충 문암 문화 미평 방서 복대 봉명 분평 비하 사직 사창 사천 산남 산성 상신 서문 서운 서촌 석곡 석교 석소 성화 송절 송정 수곡 수의 신대 신봉 신성 신전 신촌 영운 오동 외남 외북 외평 외하 용담 용암 용정 우암 운동 운천 원평 월오 율량 장성 장암 정봉 정북 정상 정하 주성 주중 죽림 지동 지북 탑 평 평촌 향정 현암 화계 휴암|충북 충주시:가주 교현 금릉 단월 달천 목벌 목행 문화 봉방 성남 성내 성서 안림 연수 용관 용두 용산 용탄 종민 지현 직 충의 충인 칠금 풍 호암|충북 제천시:강제 고명 고암 교 남천 대랑 동현 두학 명 명지 모산 산곡 서부 신백 신월 영천 왕암 의림 자작 장락 천남 청전 하소 화산 흑석|충남 천안시:구룡 구성 다가 대흥 두정 문화 백석 봉명 부대 불당 사직 삼룡 성성 성정 성황 신당 신방 신부 쌍용 안서 업성 영성 오룡 와촌 용곡 원성 유량 차암 청당 청수|충남 공주시:검상 교 금성 금학 금흥 동현 무릉 반죽 봉정 봉황 산성 상왕 석장리 소학 송선 신관 신기 쌍신 오곡 옥룡 웅진 월미 월송 주미 중학 태봉|충남 보령시:궁촌 남곡 내항 대천 동대 명천 신흑 요암 죽정 화산|충남 아산시:권곡 기산 득산 모종 방축 배미 법곡 신인 실옥 온천 용화 읍내 장존 점양 좌부 초사 풍기|충남 서산시:갈산 덕지천 동문 석남 석림 수석 양대 예천 오남 온석 읍내 잠홍 죽성|충남 논산시:강산 관촉 대교 덕지 등화 반월 부창 지산 취암 화지|충남 계룡시:금암|충남 당진시:구룡 대덕 사기소 수청 시곡 용연 우두 원당 읍내 채운 행정|전북 전주시:강흥 경원 고랑 고사 교 금상 금암 남노송 남정 다가 대성 덕진 도덕 도도 동서학 동완산 만성 반월 산정 삼천 상림 색장 서노송 서서학 서신 서완산 석구 성덕 송천 여의 용복 용정 우아 원당 인후 전미 중노송 중앙 중인 중화산 진북 태평 팔복 평화 풍남 호성 화전 효자|전북 군산시:개복 개사 개정 경암 경장 구암 금광 금암 나운 내초 내흥 대명 동흥남 둔율 명산 문화 미룡 미원 미장 비응도 사정 산북 삼학 서흥남 선양 소룡 송창 송풍 수송 신관 신영 신창 신풍 신흥 영화 오룡 오식도 월명 장미 장재 조촌 죽성 지곡 창성 평화 해망|전북 익산시:갈산 금강 남중 덕기 동산 마 만석 모현 목천 부송 석암 석왕 석탄 송학 신용 신흥 어양 영등 용제 월성 은기 인화 임상 정족 주현 중앙 창인 팔봉 평화 현영|전북 정읍시:공평 과교 교암 구룡 금붕 내장 농소 망제 부전 삼산 상평 송산 수성 시기 신월 신정 쌍암 연지 영파 용계 용산 장명 진산 하모 하북 흑암|전북 남원시:갈치 고죽 광치 내척 노암 도통 동충 산곡 식정 신정 신촌 쌍교 어현 왕정 용정 월락 조산 죽항 천거 하정 향교 화정|전북 김제시:갈공 검산 교 난봉 도장 명덕 백학 복죽 상동 서암 서정 순 신곡 신덕 신월 신풍 양전 연정 오정 옥산 요촌 용 월봉 월성 입석 장화 제월 황산 흥사|경북 포항시:괴동 남빈 대도 대신 대잠 대흥 덕산 덕수 동빈 동촌 두호 득량 상도 상원 송내 송도 송정 신흥 양덕 여남 여천 용흥 우현 인덕 일월 장성 장흥 죽도 중앙 지곡 창포 청림 학산 학잠 항구 해도 호 환호 효자|경북 경주시:광명 교 구정 구황 남산 노동 노서 덕 도지 동방 동부 동천 마 배 배반 보문 북군 북부 사정 서부 서악 석장 성건 성동 손곡 시래 신평 암곡 용강 율 인왕 조양 진현 천군 충효 탑 평 황남 황성 황오 황용 효현|경북 김천시:감호 교 남산 다수 대광 덕곡 모암 문당 백옥 부곡 삼락 성내 신음 양천 용두 율곡 응명 지좌 평화 황금|경북 안동시:광석 금곡 남문 남부 노하 당북 대석 동문 동부 명륜 목성 법상 법흥 북문 삼산 상아 서부 석동 성곡 송천 송현 수상 수하 신세 신안 안기 안막 안흥 옥 옥야 옥정 용상 운안 운흥 율세 이천 정상 정하 천리 태화 평화 화성|경북 구미시:거의 공단 광평 구평 구포 금전 남통 도량 봉곡 부곡 비산 사곡 상모 선기 송정 수점 시미 신평 양호 오태 옥계 원평 인의 임수 임은 지산 진평 형곡 황상|경북 영주시:가흥 고현 문정 상망 상줄 아지 영주 적서 조암 조와 창진 하망 휴천|경북 영천시:과전 괴연 교촌 금노 녹전 대전 도 도남 도림 망정 매산 문내 문외 범어 본촌 봉 서산 성내 신기 쌍계 야사 언하 오미 오수 완산 작산 조교 창구 채신 화룡|경북 상주시:가장 개운 거동 계산 낙상 낙양 남성 남장 남적 냉림 도남 만산 무양 병성 복룡 부원 서곡 서문 서성 성동 성하 신봉 양촌 연원 오대 외답 인봉 인평 죽전 중덕 지천 초산 헌신 화개 화산 흥각|경북 문경시:공평 모전 불정 신기 영신 우지 유곡 윤직 점촌 창 흥덕|경북 경산시:갑제 계양 남방 대정 대평 백천 사 사정 삼남 삼북 삼풍 상방 서상 신교 신천 여천 옥곡 옥산 유곡 임당 점촌 정평 조영 중방 중산 평산|경남 창원시:가음 가음정 가주 가포 경화 광화 교방 교원 구암 귀곡 귀산 귀현 근화 남문 남빈 남산 남성 남양 남지 내리 대내 대방 대성 대영 대외 대원 대장 대죽 대창 대천 대흥 덕동 덕산 덕정 도계 도만 도천 동상 동성 동정 두 두대 두월 두척 마천 명 명곡 명서 무송 문화 반계 반림 반송 반월 반지 봉곡 봉림 봉암 부림 부흥 북부 불모산 비봉 사림 사파 사파정 사화 산호 삼동 삼정자 상남 상복 서곡 서상 서성 서중 석 석전 성내 성산 성주 성호 소계 소답 소사 속천 송죽 송학 수도 수성 수송 숭인 신월 신창 신촌 신포 신흥 안곡 안골 안민 앵곡 양곡 양덕 여좌 연도 예곡 오동 완암 완월 용 용원 용지 용호 우산 웅남 원포 월남 월림 월영 월포 유록 익선 인사 인의 자산 자은 장군 장천 적현 제덕 제황산 죽곡 중성 중앙 중평 지귀 차용 창 창곡 창선 창포 천선 청계 청안 추산 충무 충의 태백 태평 토월 통신 퇴촌 팔용 평안 평화 풍호 합성 해운 행암 현 홍문 화영 화천 회성 회원 회현|경남 진주시:가좌 강남 계 귀곡 남성 대안 동성 망경 본성 봉곡 봉래 상대 상봉 상평 수정 신안 옥봉 유곡 이현 인사 장대 장재 주약 중안 초전 충무공 칠암 판문 평거 평안 하대 하촌 호탄|경남 통영시:당 도남 도천 동호 명정 무전 문화 미수 봉평 북신 서호 인평 정량 중앙 태평 평림 항남|경남 사천시:궁지 노룡 늑도 대방 대포 동금 동림 마도 백천 벌리 봉남 사등 서금 선구 송포 신벽 신수 실안 와룡 용강 이금 이홀 좌룡 죽림 향촌|경남 김해시:관동 구산 내덕 대성 대청 동상 명법 무계 봉황 부곡 부원 불암 삼계 삼문 삼방 삼정 서상 수가 신문 어방 유하 율하 응달 장유 전하 지내 풍유 화목 흥|경남 밀양시:가곡 교 남포 내이 내일 삼문 용평 활성|경남 거제시:고현 능포 덕포 두모 문동 삼거 상동 수월 아양 아주 양정 옥포 장승포 장평|경남 양산시:교 남부 다방 덕계 매곡 명 명곡 북부 북정 산막 삼호 소주 신기 어곡 용당 유산 주남 주진 중부 평산 호계|제주 제주시:건입 내도 노형 도남 도두이 도두일 도련이 도련일 도평 봉개 삼도이 삼도일 삼양삼 삼양이 삼양일 아라이 아라일 영평 오등 오라삼 오라이 오라일 외도이 외도일 용강 용담삼 용담이 용담일 월평 이도이 이도일 이호이 이호일 일도이 일도일 해안 화북이 화북일 회천|제주 서귀포시:강정 대포 도순 동홍 법환 보목 상예 상효 색달 서귀 서호 서홍 신효 영남 월평 중문 토평 하예 하원 하효 호근 회수';

  // board.js shows fake.json only when the box is still empty, so fill it before anything waits
  document.addEventListener('board:view', (e) => {
    if (e.detail !== 'daum') return;
    B = window.BOARD;
    if (!box.childElementCount) box.replaceChildren(el('p', 'empty', '글을 찾고 있어요.'));
    B.ready.then((t) => {
      if (document.querySelector('#v-daum').hidden) return; // already on another screen
      T = t;
      const key = JSON.stringify([B.get().r, B.get().k]);
      if (st?.key === key && Date.now() - st.made < FRESH) return draw();
      wide = false; start();
    }, () => box.replaceChildren(el('p', 'empty', '지역 목록을 불러오지 못했어요. 화면을 새로 고쳐\u00a0주세요.')));
  });
})();
