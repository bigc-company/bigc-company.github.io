/* 거실이나 가게 투시도 한 장 무료 신청 (WO-936, 가게는 WO-941). 적은 것과 고른 파일은 이 변수 안에만 있다가 「신청 보내기」를 누를 때만 나간다. 기기에 저장하지 않는다 */
(() => {
  const el = document.getElementById('app'), KAKAO = 'https://open.kakao.com/o/sb4IQUYi', HERE = '/interior/free-view/', MB = 1048576, MAX = 20 * MB;
  /* 진짜 사이트만 진짜 접수로. 시험은 이 PC 안의 접수로, 그 밖의 미리보기는 보내지 않음 */
  const API = /(^|\.)bigclab\.com$/.test(location.hostname) ? 'https://bigc-intake.bigc-intake.workers.dev/free' : location.hostname === '127.0.0.1' ? 'http://127.0.0.1:8731/free' : '';
  const TYPES = ['pdf', 'dwg', 'dxf', 'jpg', 'jpeg', 'png', 'webp', 'heic', 'heif', 'gif'];
  const ANY = '평면도를 보고 골라 드림', MOOD = { living: { wood: '밝은 나무', gray: '깔끔한 회색', dark: '짙은 벽', any: ANY }, shop: { light: '밝게', calm: '차분하게', deep: '짙게', any: ANY } };
  const PLACE = { living: '아파트 거실', shop: '가게 홀' }, KIND = { food: '고깃집이나 식당', cafe: '카페', salon: '미용실', other: '그 밖' };
  const VIA = { kakao: ['카톡 ID', '예) hong_interior', 'text', '카톡에서 ID 검색 허용이 켜져 있어야 저희가 찾을 수 있어요.'], phone: ['전화', '010-0000-0000', 'tel', ''], mail: ['메일', 'name@example.com', 'email', ''] };
  const s = { v: 'first', place: '', kind: '', kindText: '', height: '', mood: '', file: null, url: '', company: '', via: 'kakao', contact: { kakao: '', phone: '', mail: '' }, ok: {}, err: '', at: '', fail: null, count: null, done: null, busy: false };
  const from = (new URLSearchParams(location.search).get('from') || '').slice(0, 30);
  const FIRST = el.querySelector('main').innerHTML; // 첫 화면은 쪽에 이미 있는 것을 그대로 씀

  const BACK = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  const esc = (t) => String(t).replace(/[<>&"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
  /* 줄 끝에 한 어절만 남지 않게 (질문 봇 view.js의 규칙에서 이 화면에 쓰는 것만) */
  const nb = (t) => esc(t).replace(/(\d) (개|장|번)/g, '$1\u00a0$2').replace(/(^| )(한|두|세|그|이|더|못|안|꼭) (?=\S)/g, '$1$2\u00a0').replace(/ (수|때|뒤) ?(있|없)/g, '\u00a0$1\u00a0$2').replace(/ (\S{1,9})$/, '\u00a0$1');
  const p = (t, c = '') => `<p${c ? ` class="${c}"` : ''}>${nb(t)}</p>`;
  const btn = (t, d) => `<button type="button" class="bt" ${d}>${t}</button>`;
  const chat = (t, c = '') => `<a class="bt ${c}" href="${KAKAO}" target="_blank" rel="noopener">${t}</a>`;
  const size = (n) => n < MB / 10 ? `${Math.max(1, Math.round(n / 1024))}KB` : `${(n / MB).toFixed(1)}MB`;
  const er = (at) => s.err && s.at === at ? `<p class="er" role="alert" id="er">${nb(s.err)}</p>` : '';
  const inv = (at) => s.at === at ? ' aria-invalid="true" aria-describedby="er"' : '';

  const ASK3 = `<ol><li>${nb('손님 상담에 바로 쓸 수 있었는지')}</li><li>${nb('무엇이 더 있어야 하는지')}</li><li>${nb('한 장에 얼마면 맡기겠는지')}</li></ol>`;
  const shop = () => s.place === 'shop', kind = () => s.kind === 'other' ? s.kindText.trim() : KIND[s.kind];
  const full = () => s.place && (!shop() || kind()) && s.mood && s.file && s.company.trim(); // 확인 화면에서 고치러 온 사람은 바로 확인 화면으로
  const opts = (list, name, on) => `<div class="op">${Object.entries(list).map(([k, t]) => `<button type="button" data-${name}="${k}" aria-pressed="${on === k}">${nb(t)}</button>`).join('')}</div>`;
  const rows = (fix) => [['그릴 곳', PLACE[s.place], 'where'], ...(shop() ? [['업종', kind(), 'kind']] : []), ['느낌', s.place && MOOD[s.place][s.mood], 'mood'], ['평면도', s.file && `${s.file.name} (${size(s.file.size)})`, 'plan'], ...(shop() && s.height.trim() ? [['천장 높이', s.height.trim(), 'plan']] : []), ['업체', s.company.trim(), 'who'], [VIA[s.via][0], s.contact[s.via].trim(), 'who']]
    .filter(([, v]) => v || fix).map(([k, v, g]) => `<div><dt>${k}</dt><dd><span>${esc(v || '')}</span>${fix ? `<button type="button" class="fx" data-go="${g}" aria-label="${k} 고치기">고치기</button>` : ''}</dd></div>`).join('');
  const agree = (k, t, more) => `<li><label><input type="checkbox" data-ok="${k}"${s.ok[k] ? ' checked' : ''}><span>${nb(t)}</span></label>${more}</li>`;

  const V = {
    first: () => FIRST,
    where: () => `<div class="ct"><h1>${nb('어디를 그릴까요?')}</h1>${p('한 업체에 한 장이라 둘 중 하나만 골라 주세요.', 'ld')}${opts(PLACE, 'place', s.place)}</div>`,
    kind: () => `<div class="ct"><h1>${nb('어떤 가게인가요?')}</h1>${opts(KIND, 'kind', s.kind)}${s.kind === 'other' ? `<div class="fi"><label for="kindt">업종</label><input id="kindt" maxlength="30" autocomplete="off" placeholder="예) 옷가게" value="${esc(s.kindText)}"${inv('kind')}>${er('kind')}</div><div class="ac">${btn('다음', 'data-next="kind"')}</div>` : ''}</div>`,
    mood: () => shop() ? `<div class="ct"><h1>${nb('어떤 느낌으로 그릴까요?')}</h1>${p('손님이 말한 것과 가장 비슷한 것을 골라 주세요.', 'ld')}${opts({ light: '밝게, 흰색과 밝은 나무', calm: '차분하게, 베이지와 회색', deep: '짙게, 검정과 짙은 나무', any: '알아서 골라 주세요' }, 'mood', s.mood)}</div>` : `<div class="ct"><h1>${nb('손님이 어떤 거실을 좋아할까요?')}</h1>${p('가장 가까운 느낌 하나를 골라 주세요.', 'ld')}<div class="md">${['wood', 'gray', 'dark'].map((k) => `<button type="button" data-mood="${k}" aria-pressed="${s.mood === k}"><img src="${HERE}img/${k}.webp" alt="" width="900" height="506"><span>${MOOD.living[k]}</span></button>`).join('')}</div><div class="op"><button type="button" data-mood="any" aria-pressed="${s.mood === 'any'}">${nb('알아서 골라 주세요')}</button></div>${p('저희가 만든 견본 그림이에요.', 'dy')}</div>`,
    plan: () => `<div class="ct"><h1>${nb('평면도를 붙여 주세요')}</h1>${p('사진, PDF, DWG, 손그림 모두 괜찮아요. 벽 길이가 보이면 더 좋아요. 끝난 현장 도면도 받아요.', 'ld')}${shop() ? `<div class="wn">${p('손님 가게면 평면도를 보내도 되는지 손님께 먼저 여쭤봐 주세요.')}${p('가게 이름, 주소, 가게 주인 이름은 가리고 보내 주세요. 가리기 어려우시면 저희가 가린 뒤에 그려요.')}</div>` : ''}
<div class="up${s.file ? ' on' : ''}"><div>${s.url ? `<img src="${s.url}" alt="붙인 평면도">` : ''}<b>${s.file ? esc(s.file.name) : '평면도 고르기'}</b><small>${s.file ? `${size(s.file.size)}, 눌러서 바꾸기` : '파일 하나, 20MB까지'}</small></div><input type="file" id="plan" aria-label="평면도 파일 고르기" accept="image/*,.pdf,.dwg,.dxf,.heic,.heif"></div>${er('plan')}${shop() ? `<div class="fi"><label for="height">천장 높이, 아시면 적어 주세요</label><input id="height" maxlength="20" autocomplete="off" placeholder="예) 2.7m" value="${esc(s.height)}"${inv('height')}>${er('height')}</div>` : ''}
${shop() ? '' : `<div class="wn">${p('아파트 이름, 동과 호, 집주인 이름은 가리고 보내 주세요.')}</div>`}<a class="lk" href="/interior/ask/get-floor-plan/" target="_blank" rel="noopener">평면도 구하는 곳 보기</a><div class="ac">${btn('다음', 'data-next="plan"')}</div></div>`,
    who: () => {
      const [k, ph, type, hint] = VIA[s.via];
      return `<div class="ct"><h1>${nb('그림을 어디로 보내 드릴까요?')}</h1><div class="fi"><label for="company">업체 이름</label><input id="company" maxlength="60" autocomplete="organization" value="${esc(s.company)}"${inv('company')}>${er('company')}</div>
<div class="fi"><span class="lb" id="lv">받을 곳, 하나만 골라 주세요</span><div class="ch" role="group" aria-labelledby="lv">${Object.entries(VIA).map(([v, [t]]) => `<button type="button" data-via="${v}" aria-pressed="${s.via === v}">${t}</button>`).join('')}</div><input id="contact" type="${type}" maxlength="120" autocapitalize="off" autocomplete="${{ kakao: 'off', phone: 'tel', mail: 'email' }[s.via]}" aria-label="${k}" placeholder="${ph}" value="${esc(s.contact[s.via])}"${inv('contact')}>${er('contact')}${hint ? `<small>${nb(hint)}</small>` : ''}</div><div class="ac">${btn('다음', 'data-next="who"')}</div></div>`;
    },
    check: () => `<div class="ct"><h1>${nb('보내기 전에 확인해 주세요')}</h1><dl class="hm">${rows(1)}</dl>
<section class="fv"><h2>무료 한 장의 조건</h2><dl class="tm"><div><dt>${nb(shop() ? '가게 홀 한 장, 무료' : '거실 한 장, 무료')}</dt><dd>${nb('보는 방향은 저희가 평면도를 보고 정해요. 수정은 없어요.')}</dd></div><div><dt>${nb('그림을 받으면 의견 세 가지를 부탁드려요')}</dt><dd>${ASK3}</dd></div><div><dt>${nb('그림만 견본으로 공개해요')}</dt><dd>${nb('이름과 주소 없이 빅씨랩 홈페이지, 크몽 상품 화면, SNS에 올려요. 평면도는 공개하지 않아요.')}</dd></div></dl></section>
<section class="fv"><h2>동의와 확인</h2><ul class="ag">${agree('privacy', '개인정보 수집과 이용에 동의해요', `${p(shop() ? '받는 것: 연락처, 업체 이름, 평면도, 업종, 천장 높이(적으신 경우)' : '받는 것: 연락처, 업체 이름, 평면도')}${p('쓰는 곳: 그림 만들기와 보내기, 의견 여쭙기')}${p('지우는 때: 신청하고 60일 뒤')}<p>${nb('동의하지 않으셔도 되지만, 그러면 무료로 그려 드릴 수 없어요.')} <a href="${HERE}privacy/" target="_blank" rel="noopener">자세히 보기</a></p>`)}${agree('public', '이름과 주소 없는 그림을 견본으로 공개하는 데 동의해요', p('무료로 그려 드리는 조건이에요. 연락처와 달리 견본은 60일이 지나도 남아요. 오픈채팅으로 말씀하시면 내려 드려요.'))}${agree('right', '보내도 되는 평면도예요', p(shop() ? '손님 가게면 평면도를 보내도 되는지 손님께 먼저 허락받아 주세요.' : '손님 집이면 손님께 먼저 허락받아 주세요.'))}</ul></section>
<div class="hp" aria-hidden="true"><input id="website" tabindex="-1" autocomplete="off"></div>${er('agree')}${s.fail ? `<div class="wn" role="alert" id="fail">${s.fail.t.map((t) => p(t)).join('')}${s.fail.chat ? chat(s.fail.chat) : ''}</div>` : ''}<div class="ac">${btn(s.busy ? '보내는 중이에요' : '신청 보내기', `data-send${s.busy ? ' disabled' : ''}`)}</div></div>`,
    done: () => {
      const d = s.done, bad = d.file === 'failed';
      return `<div class="ct"><h1>${nb(bad ? '평면도만 다시 보내 주세요' : '신청을 받았어요')}</h1>${bad ? p('신청은 받았는데 평면도 파일이 도착하지 않았어요. 오픈채팅에 신청 번호와 평면도를 보내 주세요.', 'ld') : p(`빅씨랩 담당자가 ${{ kakao: '카톡으로', phone: '전화나 문자로', mail: '메일로' }[s.via]} 연락드려요. 그림도 ${{ kakao: '카톡으로', phone: '문자로', mail: '메일로' }[s.via]} 보내요.`, 'ld')}<dl class="hm"><div><dt>신청 번호</dt><dd>${esc(d.id)}</dd></div>${rows()}</dl><div class="ac">${bad ? chat('오픈채팅으로 평면도 보내기') : chat('오픈채팅으로 물어보기', 'l')}</div></div>`;
    },
  };
  const side = () => `<aside class="sd"><h2>신청 내용</h2>${rows() ? `<dl class="hm">${rows()}</dl>` : `<p>${nb('고른 것과 평면도가 여기에 보여요.')}</p>`}</aside>`;
  const draw = (top) => {
    const y = scrollY, bare = s.v === 'first' || s.v === 'done'; el.className = `ap v-${s.v}`;
    el.innerHTML = `<header class="hd">${bare ? '' : `<a class="bk" href="${HERE}" data-back aria-label="뒤로">${BACK}</a>`}<a class="lg" href="/interior/" aria-label="빅씨랩 인테리어"></a><span class="dm">시연 중</span></header><div class="sc"><main>${V[s.v]()}</main>${bare ? '' : side()}</div>`;
    left(); scrollTo(0, top ? 0 : y);
    if (top && s.v !== 'first') { const h = el.querySelector('h1'); h.tabIndex = -1; h.focus({ preventScroll: true }); }
  };
  const go = (v, how = 'push') => { s.err = s.at = ''; if (v !== 'check') s.fail = null; s.v = v; history[how + 'State']({ v }, '', location.pathname + location.search); draw(true); };
  const bad = (at, t, focus) => { s.at = at; s.err = t; draw(); el.querySelector(focus)?.focus({ preventScroll: true }); el.querySelector('#er')?.scrollIntoView({ block: 'center' }); };

  /* 남은 장수: 접수 프로그램이 알려 준 수만 보임. 못 읽으면 아무 숫자도 쓰지 않고 신청은 그대로 받음 */
  const FULL = { done: '준비한 30장이 모두 찼어요. 투시도가 더 필요하면 오픈채팅으로 물어보세요.', week: '이번 주 신청 10장이 모두 찼어요. 다음 주 월요일부터 다시 신청할 수 있어요.' };
  function left() {
    const c = s.count, q = el.querySelector('[data-left]'), b = el.querySelector('[data-start]'); if (!c || !q) return;
    const open = c.open === 'yes'; b.disabled = !open; b.textContent = open ? '무료로 신청하기' : c.open === 'done' ? '신청이 끝났어요' : '이번 주 신청이 찼어요';
    q.innerHTML = open ? `모두 ${c.total}장 가운데 <b>${c.left}장</b> 남았어요.${c.weekLeft < c.left ? ` 이번 주 신청은 ${c.weekLeft}장\u00a0남았어요.` : ''}` : nb(FULL[c.open]) + (c.open === 'done' ? `<br>${chat('오픈채팅으로 물어보기', 'l')}` : ''); q.hidden = false;
  }
  const read = async () => { if (!API) return; try { const j = await (await fetch(API, { credentials: 'omit', signal: AbortSignal.timeout?.(8000) })).json(); if (j.ok) { s.count = j; left(); } } catch { /* 숫자 없이 신청 받음 */ } };

  const okContact = {
    kakao: (t) => /^[A-Za-z0-9._-]{3,30}$/.test(t) || '카톡 ID를 영문과 숫자로 적어 주세요. ID를 모르시면 전화나 메일을 골라 주세요.',
    phone: (t) => /^\+?[\d\s().-]{9,20}$/.test(t) && t.replace(/\D/g, '').length > 9 || '휴대폰 번호를 끝까지 적어 주세요.',
    mail: (t) => /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(t) || '메일 주소를 끝까지 적어 주세요. 예) name@example.com',
  };
  const NEED = { privacy: '개인정보 수집과 이용에 동의해 주셔야 신청을 받을 수 있어요. 첫째 칸을 눌러 주세요.', public: '견본 공개는 무료로 그려 드리는 조건이에요. 괜찮으시면 둘째 칸을 눌러 주세요.', right: '평면도를 보내도 되는지 확인하고 셋째 칸을 눌러 주세요.' };
  const okHeight = () => !shop() || !s.height.trim() || /^(약 ?)?\d{1,4}([.,]\d{1,2})? ?(m|cm|mm|미터|센티)?$/i.test(s.height.trim());
  const check = {
    kind: () => s.kindText.trim() ? true : bad('kind', '업종을 적어 주세요.', '#kindt'),
    plan: () => !s.file ? bad('plan', '평면도가 있어야 신청할 수 있어요. 휴대폰으로 찍은 사진이나 손그림도 괜찮아요.', '#plan') : okHeight() || bad('height', '천장 높이는 숫자로 적어 주세요. 예) 2.7m. 모르시면 비워 두셔도 돼요.', '#height'),
    who: () => { if (!s.company.trim()) return bad('company', '업체 이름을 적어 주세요.', '#company'); const r = okContact[s.via](s.contact[s.via].trim()); return r === true || bad('contact', r, '#contact'); },
  };
  const take = (f) => {
    if (!f) return;
    if (f.size > MAX) return bad('plan', `고른 파일은 ${size(f.size)}예요. 20MB보다 작은 파일로 골라 주세요. 평면도를 휴대폰으로 찍어 보내셔도 괜찮아요.`, '#plan');
    if (!TYPES.includes((f.name.split('.').pop() || '').toLowerCase())) return bad('plan', '사진, PDF, DWG 파일로 골라 주세요. 화면을 캡처한 사진도 괜찮아요.', '#plan');
    if (!f.size) return bad('plan', '빈 파일이에요. 다른 파일을 골라 주세요.', '#plan');
    if (s.url) URL.revokeObjectURL(s.url); s.file = f; s.url = /^image\/(jpeg|png|webp|gif)$/.test(f.type) ? URL.createObjectURL(f) : ''; s.err = s.at = ''; draw();
  };

  /* 접수가 안 됐을 때: 적은 것은 그대로 두고 다음에 할 일을 말함 */
  const FAIL = {
    already: { t: ['이 연락처로 이미 신청하셨어요. 한 업체에 한 장씩이에요.', '바꿀 것이 있으면 오픈채팅으로 알려 주세요.'], chat: '오픈채팅으로 알리기' },
    full: { t: [FULL.done], chat: '오픈채팅으로 물어보기' }, week_full: { t: [FULL.week, '이 화면을 닫지 않으면 적은 내용은 그대로 있어요.'], chat: '오픈채팅으로 물어보기' },
    too_big: { t: ['평면도가 20MB를 넘어요. 위의 평면도 「고치기」를 눌러 더 작은 파일로 골라 주세요.'] }, bad_type: { t: ['평면도는 사진이나 PDF로 받아요. 위의 평면도 「고치기」를 눌러 다시 골라 주세요.'] },
    missing_plan: { t: ['평면도가 비어 있어요. 위의 평면도 「고치기」를 눌러 다시 골라 주세요.'] }, bad_contact: { t: ['연락처를 확인해 주세요. 위에서 「고치기」를 눌러 다시 적어 주세요.'] }, too_many: { t: ['잠깐 사이에 여러 번 보내셨어요. 1분 뒤에 다시 눌러 주세요.'], chat: '오픈채팅으로 보내기' },
    '': { t: ['지금은 신청이 전달되지 않았어요. 적은 내용은 그대로 있으니 다시 눌러 주세요.', '계속 안 되면 오픈채팅으로 평면도와 고른 느낌을 보내 주세요.'], chat: '오픈채팅으로 보내기' },
  };
  async function send() {
    if (s.busy) return;
    if (!s.place) return go('where'); if (shop() && !kind()) return go('kind');
    if (!s.file || !okHeight()) { go('plan'); return check.plan(); }
    if (!s.company.trim() || okContact[s.via](s.contact[s.via].trim()) !== true) { go('who'); return check.who(); }
    const miss = Object.keys(NEED).find((k) => !s.ok[k]); s.fail = null; if (miss) return bad('agree', NEED[miss], `[data-ok=${miss}]`);
    const f = new FormData(); for (const [k, v] of Object.entries({ place: s.place, ...(shop() ? { kind: s.kind, kind_text: s.kind === 'other' ? s.kindText.trim() : '', height: s.height.trim() } : {}), mood: s.mood || 'any', company: s.company.trim(), via: s.via, contact: s.contact[s.via].trim(), agree_privacy: '1', agree_public: '1', agree_right: '1', page: location.pathname, go: from, website: el.querySelector('#website').value })) f.set(k, v); f.set('file', s.file, s.file.name);
    s.err = s.at = ''; s.busy = true; draw(); let why = '';
    try {
      if (!API) throw new Error('preview'); const j = await (await fetch(API, { method: 'POST', body: f, credentials: 'omit', signal: AbortSignal.timeout?.(90000) })).json();
      if (typeof j.left === 'number') s.count = j; if (j.ok) { s.busy = false; s.done = j; return go('done', 'replace'); } why = j.error || '';
    } catch { /* 아래에서 알림 */ }
    s.busy = false; if (s.v !== 'check') return; s.fail = Object.hasOwn(FAIL, why) ? FAIL[why] : FAIL['']; draw(); el.querySelector('#fail').scrollIntoView({ block: 'center' });
  }

  el.addEventListener('click', (e) => {
    const b = e.target.closest('button,a'); if (!b || s.busy) return; const x = b.dataset;
    if ('back' in x) { e.preventDefault(); history.back(); } else if ('start' in x) go('where'); else if ('send' in x) send(); else if (x.go) go(x.go);
    else if (x.place) { s.place = x.place; if (!MOOD[s.place][s.mood]) s.mood = ''; go(full() ? 'check' : shop() ? 'kind' : 'mood'); }
    else if (x.kind) { s.kind = x.kind; if (x.kind !== 'other') return go(full() ? 'check' : 'mood'); s.err = s.at = ''; draw(); el.querySelector('#kindt').focus(); }
    else if (x.mood) { s.mood = x.mood; go(full() ? 'check' : 'plan'); }
    else if (x.next) { if (check[x.next]() === true) go(x.next !== 'who' && full() ? 'check' : { kind: 'mood', plan: 'who', who: 'check' }[x.next]); }
    else if (x.via) { s.via = x.via; s.err = s.at = ''; draw(); el.querySelector(`[data-via="${x.via}"]`).focus({ preventScroll: true }); }
  });
  el.addEventListener('input', (e) => { const t = e.target; if (t.id === 'company') s.company = t.value; else if (t.id === 'kindt') s.kindText = t.value; else if (t.id === 'height') s.height = t.value; else if (t.id === 'contact') s.contact[s.via] = t.value; });
  el.addEventListener('change', (e) => { const t = e.target; if (t.id === 'plan') take(t.files[0]); else if (t.dataset.ok) s.ok[t.dataset.ok] = t.checked; });
  el.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('#company,#contact,#kindt,#height')) { e.preventDefault(); el.querySelector('[data-next]').click(); } });
  addEventListener('popstate', (e) => { let v = s.done ? 'done' : e.state?.v; if (v === 'kind' && !shop()) v = 'where'; Object.assign(s, { v: V[v] ? v : 'first', err: '', at: '' }); draw(true); });
  history.replaceState({ v: 'first' }, '', location.pathname + location.search); read();
})();
