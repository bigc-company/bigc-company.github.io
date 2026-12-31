/* WO-834: walks through questions.js one screen at a time. 
   WO-839: floor plan first, then the 3D pictures. Only the order screen sends anything, and only when the guest taps 보내기. */
(async () => {
const { Q, FLOWS, WORDS, GUIDE } = BOT, C = window.PRICE, D = window.DRAW, $ = (s, e = document) => e.querySelector(s), app = $('#app'), dlg = $('#dlg');
/** WO-847: false = the demo. No way to the order screen, nothing is sent; everything the order needs stays in this file */
const OPEN = C.주문받기 === true, DEMO = OPEN ? '' : `<p class="dmo"><b>시연 중</b><span>${C.시연}</span></p>`;
const S = await Store.open();
let MT = null, matJob; // WO-851: mat/ is fetched only when a sheet is done, so the first screen stays as light as before
const mats = () => matJob ||= C.자재고르기 !== true ? Promise.resolve() : Promise.all(['mat/choose.css', 'mat/amounts.js', 'mat/choose.js'].map((f) => new Promise((ok) => { const css = f.endsWith('css'), e = document.createElement(css ? 'link' : 'script'); if (css) { e.rel = 'stylesheet'; e.href = f; } else { e.src = f; e.async = false; } e.onload = e.onerror = ok; document.head.append(e); }))).then(() => { MT = window.MAT || null; MT?.init({ S, A, D, flowId, head, head1, st, ask, no, go, draw, changed }); });
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const plain = (s) => String(s).replace(/<br>/g, ' ').replace(/&nbsp;/g, ' ');
const won = (n) => typeof n === 'number' ? n.toLocaleString('ko') + '원' : n;
const val = (x, a) => typeof x === 'function' ? x(a) : x;

/* ---------------------------------------------------------------- picks */
const A = {
  is: (q, v) => !!S.a[q]?.v?.includes(v), dk: (q) => !!S.a[q]?.dk, text: (q) => S.a[q]?.w?.trim() || '',
  num: (q) => +(A.text(q).match(/\d+(\.\d+)?/) || [0])[0],
  f: (q, k) => S.a[q]?.f?.[k] || '', n: (q) => shots(q).length,
  on: (q) => !S.a[q]?.off, // a switch that starts switched on
  picked: (q) => !!S.a[q]?.v?.length,
  any: (q) => !!(S.a[q]?.v?.length || A.text(q)),
};
/** which plan came in: 'seum' (the official one, half price), 'other', or none */
const one = () => A.is('q0', 'one'), planId = () => one() ? '' : A.is('q0', 'shop') ? 'g1' : 'p1', planKind = () => !A.n(planId()) ? '' : A.is(planId(), 'seum') ? 'seum' : 'other';
const half = () => C.그림 * (100 - C.세움터할인) / 100, price = () => planKind() === 'seum' ? half() : C.그림;
const slotsOf = (q) => val(Q[q].slots, A), sells = () => C.그림팔기 !== false && !!FLOWS[flowId()].paid; // WO-911: a flow with no 3D picture of its own shows no price
const nth = (q, k) => slotsOf(q)?.findIndex((s) => s.v === k.split(':')[1]) ?? 0; // the order on the screen
const shots = (q) => Object.keys(Store.photos).filter((k) => k.startsWith(q + ':')).sort((a, b) => nth(q, a) - nth(q, b)).flatMap((k) => Store.photos[k].map((b, i) => ({ key: k, slot: k.split(':')[1], i, b })));
const word = () => WORDS.find((w) => w[0].test(S.x.x_more || ''));
/** the question with everything that depends on earlier picks filled in */
function get(id) {
  const q = Q[id]; if (!q) return null;
  const o = { ...q, id, h: val(q.h, A), note: val(q.note, A), link: val(q.link, A), p: val(q.p, A), unit: val(q.unit, A), opts: val(q.opts, A) || [], fields: val(q.fields, A), slots: slotsOf(id) };
  if (q.words) {
    const w = word(); if (!w) return null;
    o.h = `<span class="st">${w[1]} 좋다고 하셨죠?</span> <span class="st">이 중에 어떤 게 마음에&nbsp;드세요?</span>`; o.p = [`${w[2]} 사람마다 생각이&nbsp;달라서요.`];
    o.opts = w[3].filter((x) => !(x[2] && S.a[x[2]])).map(([img, t]) => ({ v: img, t, img }));
  }
  return o;
}
const flowId = () => BOT.place(A) || 'home';
const asked = (id) => { const q = Q[id]; if (q.words) return !!word(); return !q.when || q.when(A); };
function path() { const o = []; for (const id of FLOWS[flowId()].steps) if (asked(id)) o.push(id); return o; }
const typedOk = (id) => !!A.text(id) && !(Q[id].number && !A.num(id)); // 0평 is not an answer
function answered(id) {
  const q = get(id), a = S.a[id]; if (!q) return false;
  if (q.plan) return !!a?.dk || shots(id).length > 0; if (q.hearts) return !!a; if (q.size) return !!a && (a.dk || !!a.f || shots(id).length > 0);
  if (q.slots) return !!a?.dk || !!a?.ok; if (q.fields) return !!a && (a.dk || q.fields.some((f) => a.f?.[f.v]));
  return !!a && (a.dk || typedOk(id) || (a.v || []).some((v) => q.opts.some((o) => o.v === v)) || (a.ok && (shots(id).length > 0 || (!!q.toggle && !a.off))));
}
const chosen = (id) => { const q = get(id); return q ? q.opts.filter((o) => A.is(id, o.v)) : []; };
const day = (d) => { const [y, m, n] = d.split('-').map(Number); return `${y}년 ${m}월 ${n}일`; };
/** what the sheet says for one question. '' = nothing to say, null = not decided */
function say(id) {
  if (!answered(id)) return null;
  const q = get(id), a = S.a[id], w = q.said ? q.said(A) : A.text(id); let o = [];
  if (q.plan) return !a.dk ? `${a.v?.includes('seum') ? '건축물현황도 ' : ''}${count(shots(id).length)} 장` : '';
  if (q.size) return q.fields.map((f) => a.f?.[f.v] && `${f.t} ${a.f[f.v]}`).filter(Boolean).join(', ');
  if (a.dk && q.dkOut) return q.dkOut;
  if (q.fields) return q.fields.map((f) => f.opts || f.sel ? ((o) => o?.out ?? o?.t)((f.opts || f.sel).find((o) => o.v === a.f?.[f.v])) : a.f?.[f.v] && (f.out ? f.out(a.f[f.v]) : a.f[f.v])).filter(Boolean).join(q.sep || '\n') || (a.dk ? null : '');
  if (q.base) o = [...q.base(A)];
  for (const c of chosen(id)) o.push(c.date ? (a.date ? day(a.date) + (c.tail ? ' ' + c.tail : '') : plain(c.t) + '\n날짜는 나중에 알려드릴게요') : c.out ?? plain(c.t));
  o = o.filter(Boolean);
  if (q.number && A.num(id)) return `${A.num(id)}${q.number}`;
  let t = o.join(', ');
  if (q.join) t = q.askFirst ? [w, t, !w && chosen(id).some((c) => c.ask) && q.later].filter(Boolean).join('\n') : [t, w].filter(Boolean).join('\n');
  else if (w) t = q.base || q.lines ? [t, w].filter(Boolean).join('\n') : [t, w].filter(Boolean).join(', ');
  if (q.tail && t && !chosen(id).some((c) => c.only)) t += '\n' + q.tail;
  return t || (a.dk ? null : '');
}
/** WO-911: came from the question bot. What was picked there is not asked again; a question with a line still empty is shown, filled in as far as it goes */
const whole = (id) => { const f = get(id).fields; return answered(id) && !get(id).askFirst && !(get(id).join && !A.text(id)) && (!f || S.a[id].dk || f.every((x) => S.a[id].f?.[x.v])); };
const ahead = (p, i) => { while (p[i] && S.got?.includes(p[i]) && whole(p[i])) i++; return p[i]; };
/** the rows of the sheet, for the screen and for the picture */
function rows() {
  const p = path(), live = (id) => p.includes(id) || (Q[id].extra && (!Q[id].when || Q[id].when(A)));
  return FLOWS[flowId()].rows.flatMap((r) => {
    const o = { ...r, ids: r.photos ? [r.photos] : (r.from || []).filter(live) };
    if (r.text) return { ...o, v: val(r.text, A) };
    if (r.each && o.ids[0] && answered(o.ids[0]) && !A.dk(o.ids[0])) return get(o.ids[0]).fields.map((f) => { const x = A.f(o.ids[0], f.v), c = f.sel?.find((y) => y.v === x); return (x || f.sel) && { ...o, k: f.k, of: r.k, v: c ? c.out ?? c.t : x || '잘 모르겠어요' }; }).filter(Boolean);
    if (r.calc) { const v = r.calc(A); return v ? { ...o, v } : null; }
    if (r.plan && !A.n(planId())) return null;
    if (r.photos) { if (!live(r.photos)) return null; o.shots = site(); if (!o.shots.length && !r.plus) return null; return o; }
    if (!o.ids.length) return r.none ? { ...o, v: r.none } : null;
    const s = o.ids.map(say); if (s.every((x) => x === '')) return null; o.v = s.filter(Boolean).join('\n') || (o.ids.some((i) => A.dk(i)) && r.none) || null;
    if (r.pics) {
      const got = r.pics.map((g) => [].concat(g).find((i) => live(i) && chosen(i).length)).filter(Boolean);
      o.pic = got.flatMap((i) => chosen(i).map((c) => ({ img: c.simg || c.img, t: c.tag || c.out || plain(c.t), q: i })));
      if (!o.pic.length) o.v = null;
    }
    return o;
  }).filter(Boolean).flatMap((r) => MT && r.k === '예산' ? [...MT.row(), r] : [r]);
}
const extras = () => (FLOWS[flowId()].last || []).filter((x) => !(x.q && Q[x.q].when && !Q[x.q].when(A)) && !(x.photos && !Q[x.photos].when(A))).map((x) => ({ ...x, val: x.photos ? '' : x.q ? (Q[x.q].fields && say(x.q)) || '' : S.x[x.v] || '' })).filter((x) => !(x.q && chosen(x.q).length) && !(x.photos && site().length));

/* ---------------------------------------------------------------- moving */
const VIEWS = ['out', 'cover', 'plan', 'again', 'paid', 'order', 'sent'];
const full = () => path().every(answered);
const known = (id) => !OPEN && ['order', 'sent'].includes(id) ? false : id.startsWith('mat:') ? full() && !!MT?.known(id) : VIEWS.includes(id) ? (id === 'sent' ? !!S.sent : !['paid', 'order'].includes(id) || full() && sells()) : id === 'done' || id.startsWith('send:') || (Q[id]?.extra && !!get(id)) || path().includes(id);
function fix(id) { if (!OPEN && ['order', 'sent'].includes(id) && full() && sells()) return 'paid'; if (known(id) && (VIEWS.includes(id) || full() || !(id === 'done' || id.startsWith('send:')))) return id; const p = path(); return p.find((x) => !answered(x)) || 'done'; }
function go(id, { replace = false, edit = S.edit } = {}) {
  if (id === 'done' && S.ret) { if (known(S.ret)) id = S.ret; delete S.ret; } // back to the order it was changed from
  if (!OPEN && ['order', 'sent'].includes(id)) id = fix(id);
  S.at = id; S.edit = !!edit && id !== 'done' && !VIEWS.includes(id); Store.save();
  const n = (history.state?.n || 0) + (replace ? 0 : 1);
  history[replace ? 'replaceState' : 'pushState']({ at: id, n, edit: S.edit }, '', location.pathname + location.search);
  draw(); scrollTo(0, 0);
}
function next(id) {
  const p = path();
  if (Q[id].extra) return go('done');
  if (S.edit) { const sub = p[p.indexOf(id) + 1]; return go(sub && Q[sub].sub ? sub : p.find((x) => !answered(x)) || 'done'); } // the follow-up is asked again with its parent
  go(ahead(p, p.indexOf(id) + 1) || (full() ? 'done' : p.find((x) => !answered(x))));
}
function back() {
  if (history.state?.n > 0) return history.back();
  if (S.at.startsWith('mat:')) return go('done', { replace: true });
  if (VIEWS.includes(S.at)) return go({ order: 'paid', paid: 'done', sent: 'done', plan: full() ? 'done' : planId() }[S.at] || 'cover', { replace: true });
  const p = path(), i = S.at === 'done' ? p.length : p.indexOf(S.at); if (!i && !(S.edit && full())) return go('cover', { replace: true });
  go(full() && (S.edit || S.at.startsWith('send:') || Q[S.at]?.extra) ? 'done' : p[Math.max(0, i - 1)], { replace: true });
}
addEventListener('popstate', (e) => { if (dlg.open) dlg.close(); if (!e.state) return; delete S.ret; S.at = fix(e.state.at); S.edit = !!e.state.edit && S.at !== 'done'; Store.save(); draw(); scrollTo(0, 0); });

/* ---------------------------------------------------------------- parts, the same markup as the third draft */
const I = (n) => `img/${n}.webp`, U = `<u>${D.check}</u>`, st = (a) => (a || []).map((x) => `<span class="st">${x}</span>`).join(' ');
const lab = (o) => `<b class="l">${o.t}${o.s ? `<small>${o.s}</small>` : ''}</b>`;
const pic = (n) => { const [k, x] = n.split('*'); return D[k].repeat(+x || 1); };
function button(q, o, i) {
  const on = A.is(q.id, o.v), at = `data-v="${o.v}" aria-pressed="${on}"`, c = on ? ' on' : '', u = on ? U : '';
  if (o.house) { const h = (a) => `<span class="hf">${a.map((p) => `<img src="${I(p)}" alt="">`).join('')}</span>`; return `<button class="o ho${c}" ${at}>${h(o.house[0])}${h(o.house[1])}<i class="cut"></i><em class="c0">고치기 전</em><em class="c1">고친 뒤</em>${lab(o)}${u}</button>`; }
  if (o.parts) return `<button class="o few${c}" ${at}>${q.parts.map((p, n) => `<span${o.parts.includes(n) ? '' : ' class="off"'}><img src="${I(p)}" alt=""></span>`).join('')}${lab(o)}${u}</button>`;
  if (o.ba) return `<button class="o${c}" ${at}><img src="${I(o.ba[0])}" alt="고치기 전"><img class="b" src="${I(o.ba[1])}" alt="고친 뒤"><i class="cut"></i>${lab(o)}${u}</button>`;
  if (o.img) return `<button class="o${c}" ${at}><img src="${I(o.img)}" alt="" style="object-position:${o.pos || '50% 50%'}">${lab(o)}${u}</button>`;
  if (o.draw) return `<button class="sp${c}" ${at}>${D[o.draw]}<b>${o.t}</b>${u}</button>`;
  if (!o.row) return `<button class="r tx${c}" ${at}><b>${o.t}</b>${u}</button>`; // WO-911: no picture that fits, so words only
  const big = q.body.includes('pc4') || /^bath/.test(o.row), s = o.date && on && S.a[q.id].date ? day(S.a[q.id].date) : o.s;
  return `<button class="r ${big ? 'pl' : /^(cal|box|signed|unsigned|looking|trading|empty|athome|two_baths|one_bath)/.test(o.row) ? 'cl' : ''}${c}" ${at}><b>${o.t}${s ? `<small>${s}</small>` : ''}</b><span>${pic(o.row)}</span></button>`;
}
const PDF = '<svg class="pdf" viewBox="0 0 60 60" role="img" aria-label="PDF 파일"><path d="M15 6h21l11 11v37H15z" fill="#fff" stroke="#8a95a1" stroke-width="1.600"/><path d="M36 6v11h11" fill="none" stroke="#8a95a1" stroke-width="1.600"/><rect x="10" y="28" width="32" height="15" rx="3" fill="#d13438"/><text x="26" y="39.500" font-size="11" font-weight="500" fill="#fff" text-anchor="middle" font-family="Pretendard">PDF</text></svg>';
const thumb = (b) => b.type === 'application/pdf' ? PDF : `<img src="${url(b)}" alt="">`;
const urls = new Map(); const url = (b) => { if (!urls.has(b)) urls.set(b, URL.createObjectURL(b)); return urls.get(b); };
function slot(q, s) {
  const b = Store.photos[`${q.id}:${s.v}`];
  return b ? `<button class="sp ad on" data-slot="${s.v}"><img src="${url(b[0])}" alt=""><b>${s.t}<small>${b.length > 1 ? `${b.length}장 ` : ''}올렸어요</small></b>${U}</button>` : `<button class="sp ad" data-slot="${s.v}">${D[s.draw]}<b>${s.t}<small>${s.s}</small></b></button>`;
}
/** a line to fill in: words, a phone number, or two or three small choices */
function field(q, f) {
  const v = S.a[q.id]?.f?.[f.v] || '';
  if (f.sel) return `<label class="fd se${v ? ' on' : ''}"><span>${f.t}</span><select data-field="${f.v}"><option value="">골라주세요</option>${f.sel.map((o) => `<option value="${o.v}"${o.v === v ? ' selected' : ''}>${o.t}</option>`).join('')}</select></label>`;
  return f.opts ? `<div class="fd"><span>${f.t}</span><p>${f.opts.map((o) => `<button class="ch${o.v === v ? ' on' : ''}" data-f="${f.v}|${o.v}">${o.t}</button>`).join('')}</p></div>` : `<label class="fd"><span>${f.t}</span><input data-field="${f.v}" type="${f.type || 'text'}" maxlength="60" autocomplete="off" placeholder="${f.ph || ''}" value="${esc(v)}"></label>`;
}
const head = (bk, tag) => `<header class="top">${bk ? `<button class="bk" aria-label="이전" data-do="back">${D.back}</button>` : ''}<span class="lk">${D.lock}</span>${tag ? `<span class="ai">${tag}</span>` : ''}</header>`;
const head1 = (h, p) => `<div class="q"><h1 tabindex="-1">${h}</h1><p>${st(p)}</p></div>`;
function strip(id) {
  const all = path(), main = all.filter((x) => !Q[x].sub), own = Q[id].sub ? all.slice(0, all.indexOf(id)).filter((x) => !Q[x].sub).at(-1) : id, at = Q[id].extra ? main.length : main.indexOf(own);
  if (at < 0) return ''; const q0 = Q[own] || Q[id];
  const cell = (x, i) => {
    if (i === at) return '<i class="cur"></i>'; if (i > at || !answered(x)) return '<i></i>';
    if (Q[x].plan && A.n(x)) return `<i class="on">${D.i_plan}</i>`; const c = chosen(x)[0], q = Q[x], im = c && (c.img || c.house?.[1][0] || c.ba?.[1] || (c.parts && q.parts[0]));
    return q.icon && !A.dk(x) ? `<i class="on">${D['i_' + q.icon]}</i>` : im ? `<i class="on"><img src="${I(im)}" alt=""></i>` : '<i class="un"></i>';
  };
  return { html: `<div class="tab"><p><span>${q0.stage || '견적 요청서'}</span><span class="n">${Math.min(at + 1, total())}&nbsp;/&nbsp;${total()}</span></p><div class="sl">${main.map(cell).join('')}</div></div>`, at: Math.min(at + 1, total()) };
}
const total = () => path().filter((x) => !Q[x].sub).length;
const goods = () => `${FLOWS[flowId()].paid?.we || (A.is('q0', 'shop') ? '우리 가게' : '우리 집')} 3D 그림 두&nbsp;장, 자재표, 번호 붙인 도면, 업체에 보낼 한&nbsp;장`;
const fp = () => `<dl class="fp"><div><dt>무료</dt><dd>견적 요청서, ${A.is('q0', 'shop') ? '비슷한 가게' : '비슷한 집'} 예시 그림</dd></div>${C.그림팔기 === false ? '' : `<div><dt class="n">${won(C.그림)}</dt><dd>${goods()}<em>${OPEN ? `세움터나 구청에서 받은 도면을 올리시면 ${C.세움터할인}% 할인해서 ${won(half())}이에요` : '정식 오픈 때 가격이에요'}</em></dd></div>`}</dl>`;
function side(id, n) {
  const r = FLOWS[flowId()].rows.filter((x) => !x.text && !x.photos && (x.calc || x.plan || x.none || x.from.some((i) => path().includes(i) && !Q[i].sub))), got = rows();
  const li = r.map((x) => {
    if (x.calc) return ''; const ids = [...x.from, ...(x.pics || []).flat()], cur = ids.includes(id), g = got.find((y) => y.k === x.k) || (x.each && { v: say(ids[0]) }), done = ids.some((i) => S.a[i] && path().includes(i));
    const v = cur ? '지금 고르는 중이에요' : !done ? '' : g?.pic?.length ? g.pic.slice(0, 4).map((p) => `<img src="${I(p.img)}" alt="${esc(p.t)}">`).join('') : esc(g?.v || '아직 안 정했어요');
    return `<li class="${cur ? 'cur' : done ? 'on' : ''}"><span>${x.k}</span><b>${v}</b></li>`;
  }).join('');
  return `<aside class="side"><h2>고르신 내용<span class="n">${n}&nbsp;/&nbsp;${total()}</span></h2><ul>${li}</ul>${sells() ? fp() : ''}</aside>`;
}
const count = (n) => ['', '한', '두', '세', '네', '다섯'][n];

function screen(id) {
  if (VIEW[id]) return VIEW[id]();
  if (id.startsWith('mat:')) return MT.view(id);
  const q = get(id);
  const s = strip(id) || { html: '', at: total() }, up = q.photos && !q.hearts && shots(id);
  const mine = up?.length ? `<div class="mine">${up.map((x) => `<button data-shot="${x.key}|${x.i}" aria-label="올린 사진 보기">${thumb(x.b)}</button>`).join('')}</div>` : '';
  const body = (q.unit ? `<p class="unit">${D.cash1}${q.unit}</p>` : '') + (q.plan ? planBody(q) : q.view ? viewBody(q) : q.hearts ? heartBody(q) : q.tell ? tell(q.tell) : q.size ? q.slots.map((x) => slot(q, x)).join('') + `<div class="fd3">${q.fields.map((f) => field(q, f)).join('')}</div>` : q.fields ? q.fields.map((f) => field(q, f)).join('') : q.slots ? q.slots.map((x) => slot(q, x)).join('') : q.opts.map((o, i) => button(q, o, i)).join('') + (q.toggle ? switchRow(q) : ''));
  return `<section class="scr now" id="s-${id}">${head(true)}${s.html}<div class="main">${head1(q.h, q.p)}<div class="body ${q.body}${q.askFirst && chosen(id).some((o) => o.ask) ? ' low' : ''}">${body}</div><div class="foot">${mine}${foot(q)}</div></div>${side(id, s.at)}</section>`;
}
/** the lower edge: a field, and one button that is 「모르겠어요」 until something is picked */
function foot(q) {
  if (q.plan) return `${A.n(q.id) ? `<p>${NOTE[planKind()]} ${count(A.n(q.id))} 장 올리셨어요.${OPEN ? ` 3D 그림은 ${won(price())}이에요.` : ''}</p><div class="f1"><button class="btn" data-do="next">다음</button></div>` : `<p>도면이 없으면 ${q.shop ? '가게' : '방'} 사진이랑 크기만 알려주셔도 돼요.</p><div class="f1"><button class="btn dk" data-do="noplan">도면이 없어요</button></div>`}`;
  if (q.hearts) return `<p>${st(q.note)}</p><div class="f1"><button class="btn" data-do="next">다음</button></div>`;
  if (q.tell) return `<div class="f2 eq">${q.opts.map((o, i) => `<button class="btn${i ? '' : ' dk'}" data-v="${o.v}">${o.t}</button>`).join('')}</div>`;
  const id = q.id, a = S.a[id] || {}, n = chosen(id).length + (q.toggle && A.on(id, q.toggle.v) ? 1 : 0), w = typedOk(id), up = shots(id).length, ask = chosen(id).some((o) => o.ask);
  const ready = q.size ? up || !!a.f : q.fields ? !!a.f || q.extra : q.slots ? up : (q.multi && n) || w || (q.photos && up) || ask, note = (q.slots ? up : ask || (q.multi && n)) && q.noteOn ? q.noteOn : q.note;
  const field = q.write && !(q.tally && n) && !(q.askFirst && !ask) ? `<label class="btn w inp${ask ? ' big' : ''}">${D.pen}<input type="text" maxlength="60" enterkeyhint="done" autocomplete="off" ${q.number ? 'inputmode="decimal"' : ''} aria-label="${q.write}" placeholder="${q.write}" value="${esc(a.w || '')}"></label>` : '';
  const b = [];
  if (q.view && A.n(q.view)) b.push('<button class="btn dk" data-do="replan">도면 바꾸기</button>');
  if (field) b.push(field);
  if (q.tally && n) b.push(`<span class="cnt">${count(n)} 군데 고르셨어요</span>`);
  if (ready) b.push('<button class="btn" data-do="next">' + (q.next || '다음') + '</button>'); else if (q.dk) b.push(`<button class="btn dk" data-do="dk">${q.dk}</button>`);
  const all = q.slots && q.slots.every((x) => Store.photos[`${id}:${x.v}`]);
  return `${q.link ? `<button class="why" data-do="why">${q.link.t}</button>` : ''}${note?.length && !all ? `<p>${st(note)}</p>` : ''}${b.length ? `<div class="f${b.length}${b.length === 2 && !q.view && (ask || A.text(id).length > 10) ? ' one1' : ''}">${b.join('')}</div>` : ''}`;
}
const kept = () => Object.keys(S.a).length || Object.keys(S.x).length || Object.keys(Store.photos).length;

/* ---------------------------------------------------------------- WO-839: the plan, what 29,000 won buys, the order */
const waiting = () => !one() && !A.n(planId()) && (!!S.wait || !!S.a[planId() === 'g1' ? 'gx' : 'px']?.dk), touchy = matchMedia('(pointer:coarse)').matches;
const mini = () => A.is('q0', 'shop') ? D.d_bare : D.h_bare, cap = () => A.is('q0', 'shop') ? D.d_cap : D.h_cap;
const seumSay = () => OPEN ? `<small>3D 그림 <s>${won(C.그림)}</s> <strong>${won(half())}</strong></small></b><em>${C.세움터할인}% 할인</em>` : '<small>업체에 요청서랑 같이 보내시면 돼요</small></b>';
function planBody() {
  return `<div class="seum"><button class="w2" data-up="seum"><span class="th ph2">${mini()}</span><b>세움터나 구청 도면 올리기${seumSay()}</button><button class="hw" data-do="guide">세움터에서 무료로 받기${D.back}</button><p>${st(['구청이나 주민센터에서 종이로 받으셨으면 찍어서 올려주세요.', ...(OPEN ? [`건축물현황도${A.is('q0', 'shop') ? '' : '나 단위세대평면도'}라고 적혀 있으면 담당자가 확인하고 할인해요.`] : [])])}</p></div>
<button class="w2" data-up="other"><span class="th ph1">${cap()}</span><b>다른 도면 올리기<small>${A.is('q0', 'shop') ? '캡처나 PDF도 돼요' : '캡처, PDF, 분양 책자도 돼요'}</small></b></button>${touchy ? `<button class="w2" data-up="cam"><span class="th ph2 cm">${D.cam}</span><b>카메라로 찍기<small>${A.is('q0', 'shop') ? '전에 쓰던 종이 도면이면' : '분양 책자 같은 종이 도면이면'}</small></b></button>` : ''}`;
}
function viewBody(q) {
  const up = shots(q.view);
  return `${up.length ? `<div class="rd pv n${up.length}">${up.map((x) => `<button data-shot="${x.key}|${x.i}" aria-label="올린 도면 크게 보기">${thumb(x.b)}${x.b.type === 'application/pdf' ? '<small>PDF는 여기서 안 보여도 잘 올라갔어요</small>' : ''}</button>`).join('')}</div>` : ''}<div class="ck3">${q.fields.map((f) => field(q, f)).join('')}</div>`;
}
function heartBody(q) {
  const up = shots(q.id);
  return up.map((x) => `<button class="sp ad on" data-shot="${x.key}|${x.i}" aria-label="올린 사진 보기"><img src="${url(x.b)}" alt=""><b><small>올렸어요</small></b>${U}</button>`).join('') + (up.length < q.photos.max ? `<button class="sp add" data-do="up">${D.up}<b>${up.length ? '사진 더 올리기' : '사진 올리기'}</b></button>` : '');
}
const tell = (l) => `<ul class="ag">${l.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ul>`;
const switchRow = (q) => `<button class="swr" role="switch" aria-checked="${A.on(q.id, q.toggle.v)}" data-do="toggle"><b>${q.toggle.t}<small>${q.toggle.s}</small></b><i></i></button>`;
const num = (n, t) => `<h2><i>${n}</i>${t}</h2>`;
const steps = (from = 0) => `<section class="pr stp"><h2>${from ? '이제 ' : OPEN ? '' : '주문을 받기 시작하면 '}이렇게 진행돼요</h2><ol>${[['빅씨랩에 보내기', A.n(planId()) ? '도면도 함께 보내요' : '고르신 내용도 함께 보내요'], ['결제하기', C.결제], ['도면 확인하기', '새로 그린 도면이 맞는지 봐주세요'], ['그림 받기', C.고침]].slice(from).map(([a, b], i) => `<li><i>${i + 1}</i><b>${a}</b><span>${b}</span></li>`).join('')}</ol><p class="src">${st(['도면은 현장을 아는 담당자가 직접 확인해요.', C.파일 + '.'])}</p></section>`;
const GOT = '앞에서 고르신 내용은 넣어뒀어요.', KINDS = (now) => `<div class="hs">${[['home', '집'], ['shop', '가게'], ['one', '한 가지만']].map(([v, t]) => `<button data-kind="${v}" class="${v === now ? 'on' : ''}" aria-pressed="${v === now}">${t}</button>`).join('')}</div>`;
/** WO-911: the first screen for one kind of work. No plan and no 3D picture, so it shows the five questions instead */
const coverOne = () => `<section class="scr now full cvr" id="s-cover">${head(false).replace('</header>', KINDS('one') + '</header>')}<div class="main">${head1('업체에 보낼 견적 요청서, 무료로 만들어보세요', ['도배, 간판, 누수처럼 한 가지만 하실 때 쓰세요.', S.got && GOT].filter(Boolean))}<div class="body one0"><section class="pr stp how3"><h2>다섯 가지만 여쭤볼게요</h2><ol>${[['어떤 공사인지', '도배, 바닥, 간판, 누수, 필름, 샷시, 전기, 철거'], ['어디인지', '동네랑 층까지만'], ['얼마나 하는지', '모르시는 건 비워두셔도 돼요'], ['사진', '나중에 올리셔도 돼요'], ['언제 하는지', '대충 고르셔도 돼요']].map(([a, b], i) => `<li><i>${i + 1}</i><b>${a}</b><span>${b}</span></li>`).join('')}</ol></section></div><div class="foot"><div class="f1"><button class="btn" data-do="go">${path().some(answered) ? '이어서 하기' : '시작하기'}</button></div><p class="who">${st(['빅씨랩은 인테리어 도면이랑 3D 이미지를 만드는 곳이에요.', '공사할 업체는 직접 고르시면 돼요.'])} <a class="pvy" href="${BOT.privacy}" target="_blank" rel="noopener noreferrer">개인정보 안내</a></p>${kept() > 1 ? '<button class="wipe" data-do="wipe">모두 지우기</button>' : ''}</div></div></section>`;
const VIEW = {
  /** KakaoTalk opened the page and cannot hand pictures to a chat: the same address is opened in the phone's own browser before anything is picked (WO-842) */
  out() {
    return `<section class="scr now full cvr" id="s-out">${head(false)}<div class="main">${head1('다른 브라우저로 열어드릴게요', ['그래야 다 만든 요청서를 업체 카톡방에 바로 보내실 수&nbsp;있어요.'])}<div class="body cvb"><div class="cv"><img src="${I('p_opt_b')}" alt=""><em>주방 벽을 없앤 예시예요. AI로 만들었어요.</em></div></div><div class="foot"><p>자동으로 안 열리면 아래 버튼을 눌러주세요.</p><div class="f2 rv"><button class="btn dk" data-do="stay">여기서 계속할게요</button><button class="btn" data-do="out">다른 브라우저로 열기</button></div></div></div></section>`;
  },
  cover() {
    if (one()) return coverOne(); const shop = A.is('q0', 'shop'), n = A.n(planId());
    const [h, p] = OPEN ? [`공사 끝나면 어떤 ${shop ? '가게가' : '집이'} 될지 3D&nbsp;그림으로 먼저 보세요`, shop ? '도면이랑 좋아하는 스타일만 알려주세요.' : '욕실 하나만 고치셔도 돼요.'] : ['업체에 보낼 견적 요청서, 무료로 만들어보세요', shop ? '카페, 미용실, 사무실, 학원도 만들 수&nbsp;있어요.' : '욕실이나 주방만 고치셔도 돼요.'], say = [p, C.공지, S.got && GOT].filter(Boolean);
    return `${DEMO}<section class="scr now full cvr" id="s-cover">${head(false).replace('</header>', `${KINDS(shop ? 'shop' : 'home')}</header>`)}<div class="main">${head1(h, say)}<div class="body cvb"><div class="cv"><img src="${I(shop ? 'p_rest_a' : 'p_opt_b')}" alt=""><em>주방 벽을 없앤 예시예요. AI로 만들었어요.</em><span class="pc">${cap()}</span></div>${fp()}</div><div class="foot"><div class="${n ? 'f1' : 'f2 rv'}">${n ? '<button class="btn" data-do="go">이어서 하기</button>' : `<button class="btn dk" data-do="noplan">도면이 없어요</button><button class="btn" data-do="go">${D.up}도면 올리기</button>`}</div><p class="who">${st(['빅씨랩은 인테리어 도면이랑 3D 이미지를 만드는 곳이에요.', '공사할 업체는 직접 고르시면 돼요.'])}${OPEN ? '' : ` <a class="pvy" href="${BOT.privacy}" target="_blank" rel="noopener noreferrer">개인정보 안내</a>`}</p>${kept() ? '<button class="wipe" data-do="wipe">모두 지우기</button>' : ''}</div></div></section>`;
  },
  again() {
    const l = rows().filter((r) => !r.photos && !r.text && r.v != null).slice(0, 4);
    return `<section class="scr now full" id="s-again">${head(false)}<div class="main">${head1('도면 받으셨어요?', [l.length ? '고르셨던 내용은 그대로 남아 있어요.' : '받으신 도면을 여기에 올려주세요.'])}<div class="body one0">${l.length ? `<ul class="ck3 kp">${l.map((r) => `<li><span>${r.k}</span><b>${r.pic?.length ? r.pic.map((p) => p.t).join(', ') : esc(r.v)}</b></li>`).join('')}</ul>` : ''}<div class="seum"><button class="w2" data-up="seum"><span class="th ph2">${mini()}</span><b>세움터나 구청 도면 올리고 이어서${seumSay()}</button><button class="hw" data-do="guide">세움터에서 받는 법 다시 보기${D.back}</button></div><button class="w2" data-up="other"><span class="th ph1">${cap()}</span><b>다른 도면 올리고 이어서<small>캡처, PDF, 분양 책자도 돼요</small></b></button></div><div class="foot"><div class="f2 eq"><button class="btn dk" data-do="noplan">도면 없이 하기</button><button class="btn dk" data-do="later">나중에 올릴게요</button></div></div></div></section>`;
  },
  plan() {
    const shop = A.is('q0', 'shop'), who = S.who || 'own', [t, p] = GUIDE.need[shop && who === 'rent' ? 'rents' : who];
    return `<section class="scr rs now gdv" id="s-plan">${head(true)}${head1('세움터에서 도면 무료로 받기', [OPEN ? `이 도면을 올리시면 3D 그림이 ${won(C.그림)}에서 ${won(half())}이 돼요.` : '받은 도면은 견적 요청서랑 같이 업체에 보내시면&nbsp;돼요.'])}<div class="res"><div class="c1"><section class="pr wh3"><h2>도면 받으실 ${shop ? '가게는' : '집은'}</h2><div class="seg">${GUIDE.who[shop ? 'shop' : 'home'].map(([v, x]) => `<button data-who="${v}" class="${v === who ? 'on' : ''}" aria-pressed="${v === who}">${x}</button>`).join('')}</div><div class="nd"><b>${t}</b><p>${p}</p></div><dl><dt>드는 돈</dt><dd>0원</dd></dl></section>
<section class="pr stp how3"><ol>${GUIDE.steps.map(([a, b, c], i) => `<li><i>${i + 1}</i><b>${a}</b><span>${shop && c || b}</span></li>`).join('')}</ol></section></div><div class="c2"><section class="pr oth"><h2>다른 방법도 있어요</h2><p class="note">${st(OPEN ? [`구청이나 주민센터에서 받으신 도면도 ${C.세움터할인}%&nbsp;할인돼요.`, '다른 도면이나 사진으로 맡기시면 할인은 없지만 받으시는 건 똑같아요.'] : ['다른 도면이나 사진으로도 요청서를 만드실 수&nbsp;있어요.'])}</p><ul>${GUIDE.other[shop ? 'shop' : 'home'].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ul><button class="btn w" data-do="noplan">도면 없이 하기</button></section><div class="bar"><a class="btn w" data-seum href="${BOT.seum}" target="_blank" rel="noopener noreferrer">세움터 열기</a><button class="btn" data-up="seum">받은 도면 올리기</button></div></div></div></section>`;
  },
  paid() {
    const c = FLOWS[flowId()].paid, seum = planKind() === 'seum', cut = (im, t, s) => `<figure><img src="${I(im)}" alt=""><figcaption><b>${t}</b><span>${s}</span></figcaption></figure>`;
    return `${DEMO}<section class="scr rs now pdv" id="s-paid">${head(true)}${!OPEN ? head1(`정식 오픈하면 네&nbsp;가지가 <span class="wn">${won(price())}</span>이에요`, [seum ? `올리신 도면이 세움터나 구청 도면이라 ${won(C.그림)}에서 ${C.세움터할인}%&nbsp;할인한 값이에요.` : `그때 세움터나 구청 도면을 올리시면 ${won(half())}이에요.`]) : head1(`<span class="wn">${won(price())}</span>으로 받으시는 네&nbsp;가지예요`, seum ? [`세움터나 구청 도면이라 ${won(C.그림)}에서 ${C.세움터할인}%&nbsp;할인한 금액이에요.`, `담당자가 확인했을 때 건축물현황도가 아니면 ${won(C.그림)}이에요.`] : ['공사 업체랑 이야기하실 때 보여주세요.', `결제하시기 전에 세움터나 구청 도면으로 바꾸시면 ${won(half())}이에요.`])}<div class="res"><div class="c1">
<section class="lsw num"><div class="lsh">${num(1, `${c.we} 3D 그림 두&nbsp;장`)}</div><div class="cuts">${cut(c.a, '1안, 예산에 맞춘 그림', c.ca)}${cut(c.b, '2안, 원하시는 대로', c.cb)}</div><p class="cn">${st([`두&nbsp;장 다 같은 데서 본 모습이라 비교하기 쉬워요.`, `이 그림은 ${c.eg} 예시고 AI로 만들었어요.`])}</p></section>
<section class="pr mt num">${num(2, '자재표')}<table><tr><th></th><th>1안</th><th>2안</th></tr>${c.mat.map(([a, x, y]) => `<tr><th>${a}</th><td>${x}</td><td>${y}</td></tr>`).join('')}</table>${c.matn ? `<p class="src">${c.matn}</p>` : ''}</section></div><div class="c2">
<section class="pr gd num">${num(3, '확인할 곳을 표시한 도면')}<p class="note">${st(['예시 도면이에요. 파란 카메라가 있는 데서 본 모습을 그려요.', '빨간 번호는 업체랑 같이 확인하세요.'])}</p>${D[c.plan]}<ol>${c.pins.map(([a, x], i) => `<li><i>${i + 1}</i><b>${a}</b><span>${x}</span></li>`).join('')}</ol><p class="src">실제 크기랑 벽 구조는 공사 전에 현장에서 꼭 확인해야 해요.</p></section>
<section class="pk op num"><div class="bl pg"><img src="${I(c.b)}" alt="">${D[c.mini]}<i></i><i></i><i></i></div><div>${num(4, '업체에 보낼 한 장')}<p class="note">${st(['그림이랑 도면, 자재표가 한&nbsp;장에 있어요.', '1안, 2안이라고만 적어서 예산은 안&nbsp;보여요.'])}</p></div></section>
${steps()}<section class="pr ld"><h2>${OPEN ? '나중에 추가로 맡기시면' : '그림을 받으신 다음에 추가로 맡기시면'} 내신 ${won(price())}을 빼고 계산해요</h2><ul>${c.more.map(([a, x, k]) => [a, x || C.방구성, k]).map(([a, b, k]) => `<li><span>${a}${b ? `<small>${b}</small>` : ''}</span><b class="n">${won({ room: C.방, home: C.집30평대, shop: C.가게 }[k])}</b></li>`).join('')}</ul>${c.more.some((x) => x[2] === 'room') ? `<p class="note">${C.방차이.replace('90,000원', won(C.방))}</p>` : ''}</section>
<div class="bar bb1">${OPEN ? '<p>담당자가 확인한 뒤 카톡이나 전화로 연락드릴게요.</p><button class="btn" data-do="order">빅씨랩에 맡기기</button>' : `<p>시연 중이라 아직 주문을 받지 않아요.</p><a class="btn" href="${BOT.askDemo}" target="_blank" rel="noopener noreferrer">카톡으로 물어보기</a>`}</div></div></div></section>`;
  },
  order() {
    const c = FLOWS[flowId()].paid, o = S.o || {}, r = rows(), style = r.find((x) => x.k === '원하는 스타일'), cash = r.find((x) => x.secret), up = shots(planId()), rm = room(), love = shots(heartId());
    const li = (im, t, v, b = '') => `<li><span class="t1${/^<svg viewBox="0 0 26/.test(im) ? ' ic1' : ''}">${im}</span><p><b>${t}</b>${v}</p>${b}</li>`;
    const plan = up.length ? li(thumb(up[0].b), planKind() === 'seum' ? '건축물현황도' : '도면', `${count(up.length)} 장`, '<button class="fx" data-do="replan">바꾸기</button>') : rm.length || say(sizeId()) ? li(rm.length ? thumb(rm[0].b) : D.i_plan, '도면 대신', [rm.length && `사진 ${count(rm.length) || rm.length} 장`, esc(say(sizeId()) || '')].filter(Boolean).join(', '), '<button class="fx" data-do="replan">도면 올리기</button>') : li(D.i_plan, '도면', '<span class="wn">아직 안 올리셨어요</span>', '<button class="fx" data-do="replan">올리기</button>');
    return `<section class="scr now ord" id="s-order">${head(true)}<div class="main">${head1('빅씨랩에 이렇게 보낼게요', ['3D 그림을 그릴 때 필요한 것만 모았어요.'])}<div class="body one0"><section class="lsw sd"><ul>${plan}${li(style?.pic?.length ? `<img src="${I(style.pic[0].img)}" alt="">` : D.i_ok, '고르신 스타일', style?.pic?.length ? style.pic.map((p) => p.t).join(', ') : '아직 안 정했어요')}${love.length ? li(thumb(love[0].b), '마음에 든 사진', `${count(love.length)} 장`) : ''}${li(D.i_cash, '예산', esc(cash?.v || '아직 안 정했어요'))}</ul></section>
<section class="pr frm"><label class="fd"><span>그림으로 볼 곳, 바꾸셔도 돼요</span><input data-order="view" maxlength="60" autocomplete="off" value="${esc(o.view ?? val(c.view, A))}"></label><label class="fd"><span>연락받으실 카톡 ID나 전화번호</span><input data-order="reply" maxlength="60" autocomplete="off" placeholder="010-0000-0000" value="${esc(o.reply || '')}"></label><p class="er" role="alert" hidden></p></section>
<section class="pr snd"><p><b class="n">${won(price())}</b>${planKind() === 'seum' ? `<span>세움터나 구청 도면 ${C.세움터할인}% 할인</span>` : ''}</p><p>${st([...(planKind() === 'seum' ? [`할인은 담당자가 도면을 확인하면 적용돼요. 건축물현황도가 아니면 ${won(C.그림)}이에요.`] : [`결제하시기 전에 세움터나 구청 도면으로 바꾸시면 ${won(half())}이에요.`]), '위에 적힌 것과 연락처, 고르신 내용을 보내요.', '결제는 카톡으로 안내받으신 다음에 하시면&nbsp;돼요.'])}</p><ul class="cst">${[[`${A.is('q0', 'shop') ? '가게' : '집'} 주소`, `안 보내요.${up.length ? ' 도면에 적혀 있으면 가리고 올리셔도&nbsp;돼요.' : ''}`], ['쓰는 곳', '3D 그림이랑 업체에 보낼 자료를 만들 때만&nbsp;써요.'], ['지우는 날', '그림을 보내드리고 30일이 지나면 지워요. 결제를 안 하시면 접수하고 30일이 지나면&nbsp;지워요.'], ['맡기는 회사', `접수를 받고 ${up.length ? '도면을' : '사진을'} 볼 때 미국 AI 회사 같은 외국 회사 서비스를&nbsp;써요.`], ['동의 안 하시면', '3D 그림은 못 맡기시지만 견적 요청서는 무료로 쓰실 수&nbsp;있어요.']].map(([k, x]) => `<li><b>${k}</b><span>${x}</span></li>`).join('')}</ul><p><a href="${BOT.privacy}" target="_blank" rel="noopener noreferrer">개인정보 안내</a></p><label class="agr"><input type="checkbox" id="agree"><span>보내는 데 동의해요 (필수)</span></label></section></div>
<div class="foot">${S.sent ? `<p>${S.sent.at}에 한 번 보내셨어요.</p>` : ''}<div class="f2 rv"><button class="btn dk" data-do="edit">수정하기</button><button class="btn" data-do="sendorder">보내기</button></div><p class="tk"><a href="${BOT.ask}" target="_blank" rel="noopener noreferrer">빅씨랩에 카톡으로 물어보기</a></p></div></div></section>`;
  },
  sent() {
    const x = S.sent;
    return `<section class="scr now full snt" id="s-sent">${head(true)}<div class="main">${head1(x.file === 'failed' ? '고르신 내용만 받았어요' : '잘 받았어요', [x.file === 'failed' ? '도면이랑 사진은 카톡으로 다시 보내주세요.' : '담당자가 확인한 뒤 카톡이나 전화로 연락드릴게요.'])}<div class="body one0">${x.file === 'failed' ? '<section class="pr"><h2>카톡에 접수 번호를 같이 적어주세요</h2><p class="note">담당자가 확인한 뒤 연락드릴게요.</p></section>' : ''}<ul class="ck3"><li><span>금액</span><b class="n">${won(x.price)}</b></li><li><span>연락처</span><b>${esc(x.reply)}</b></li><li><span>접수 번호</span><b class="n">${esc(x.id)}</b></li></ul>${steps(1)}${x.price !== C.그림 ? `<p class="note">담당자가 확인했을 때 건축물현황도가 아니면 ${won(C.그림)}이에요. 결제하시기 전에 먼저 말씀드릴게요.</p>` : `<p class="note">결제하시기 전에 세움터나 구청 도면을 카톡으로 보내주시면 ${won(half())}이에요.</p>`}</div><div class="foot">${x.file === 'failed' ? `<div class="f2 rv"><button class="btn dk" data-do="sheet">견적 요청서 보기</button><a class="btn" href="${BOT.ask}" target="_blank" rel="noopener noreferrer">카톡으로 보내기</a></div>` : `<div class="f2 rv"><a class="btn dk" href="${BOT.ask}" target="_blank" rel="noopener noreferrer">카톡 문의</a><button class="btn" data-do="sheet">견적 요청서 보기</button></div>`}</div></div></section>`;
  },
};
const heartId = () => planId() === 'g1' ? 'ch' : 'sh', sizeId = () => planId() === 'g1' ? 'gx' : 'px', room = () => A.dk(planId()) ? shots(sizeId()) : [];
/** where an order goes. Only the real site talks to the real intake; a test page talks to 127.0.0.1; a preview sends nothing */
const DEST = !OPEN ? '' : /(^|\.)bigclab\.com$/.test(location.hostname) ? BOT.send : location.hostname === '127.0.0.1' ? 'http://127.0.0.1:8731/request' : '';
const NOTE = { seum: '건축물현황도', other: '다른 도면', '': '도면 없음' };
/** the words that go with an order: everything picked, never the address or the phone number for contractors */
function orderText() {
  const o = S.o || {}, L = [`맡긴 것: ${won(C.그림)} 3D 그림 두 장`, `도면: ${NOTE[planKind()]}${A.n(planId()) ? ` ${count(A.n(planId()))} 장` : ''}`, `화면에 보인 금액: ${won(price())}${planKind() === 'seum' ? ` (세움터나 구청 도면 ${C.세움터할인}% 할인, 건축물현황도인지 확인 필요)` : ''}`, `그림으로 볼 곳: ${o.view || val(FLOWS[flowId()].paid.view, A)}`];
  if (S.go) L.push(`꼬리표: ${S.go}`); // the intake names only the tags it knows
  for (const r of rows()) if (!r.text && !r.plan && !r.photos && !r.addr) L.push(`${r.k}: ${(r.pic?.length ? r.pic.map((p) => p.t).join(', ') : r.v ?? '아직 안 정함').replace(/\n/g, ', ')}`);
  if (S.x.x_more) L.push(`더 하실 말: ${S.x.x_more.replace(/\n/g, ' ')}`);
  return L.join('\n').slice(0, 1990);
}
let busy = false;
async function sendOrder() {
  if (!OPEN) return;
  const er = $('.er'), bad = (t, el) => { er.textContent = t; er.hidden = false; el?.focus(); er.scrollIntoView({ block: 'center' }); };
  const reply = (S.o?.reply || '').trim(), files = [];
  if (!A.n(planId()) && !room().length && !say(sizeId())) return ask(`<h2>도면이나 사진이 있어야 그릴 수 있어요</h2><p>도면이 없으시면 방 사진이랑 크기만 알려주셔도 돼요.</p>${two(no(), '<button class="btn" data-r="ok">올리러 가기</button>')}`).then(([r]) => { if (r === 'ok') { S.ret = 'order'; go(planId(), { edit: true }); } });
  if (reply.replace(/[\s-]/g, '').length < 3) return bad('카톡 ID나 전화번호를 적어주세요.', $('[data-order=reply]'));
  if (!$('#agree').checked) return bad('아래 「보내는 데 동의해요」를 눌러주세요.', $('#agree'));
  if (busy) return;
  for (const [name, l] of [['도면', shots(planId())], ['방사진', room()], ['마음에든사진', shots(heartId())]]) l.forEach((x, i) => files.push(new File([x.b], `${name}_${i + 1}.${x.b.type === 'application/pdf' ? 'pdf' : 'jpg'}`, { type: x.b.type })));
  if (files.reduce((a, f) => a + f.size, 0) > 19.5 * 1048576) return fail('파일이 너무 커요', '도면을 한 장만 남기고 다시 보내주세요. 카톡으로 보내셔도 돼요.');
  if (!DEST) return fail('여기는 미리보기 화면이에요', '실제로 보내지는 않았어요.');
  const fd = new FormData(), r = rows(), pickRow = (k) => (r.find((x) => k.includes(x.k))?.v || '').replace(/\n/g, ', ').slice(0, 40), cost = price();
  fd.append('kind', '3D 렌더'); fd.append('kind', '도면'); fd.set('space', pickRow(['공사할 곳', '업종'])); fd.set('area', pickRow(['집 구조', '가게 구조'])); fd.set('reply', reply); fd.set('text', orderText()); fd.set('page', location.pathname.slice(0, 100)); if (S.go) fd.set('go', S.go); files.slice(0, 10).forEach((f) => fd.append('file', f));
  busy = true; const btn = $('[data-do=sendorder]'); btn.disabled = true; btn.textContent = '보내는 중이에요';
  try {
    const q = await fetch(DEST, { method: 'POST', body: fd, signal: AbortSignal.timeout(90000) }), j = await q.json();
    if (!j.ok) throw new Error(j.error); S.sent = { id: j.id, file: j.file, price: cost, reply, at: today().replace(' 작성', '') }; go('sent', { replace: true });
  } catch { if (S.at === 'order') { btn.disabled = false; btn.textContent = '보내기'; } fail('지금은 안 보내져요', '잠시 뒤에 다시 눌러주세요. 급하시면 카톡으로 보내셔도 돼요.'); } finally { busy = false; }
}
const fail = (h, p) => ask(`<h2>${h}</h2><p>${p}</p><div class="two">${no()}<a class="btn" href="${BOT.ask}" target="_blank" rel="noopener noreferrer">카톡으로 보내기</a></div>`);

/* ---------------------------------------------------------------- the result */
let fixing = false;
function result() {
  const f = FLOWS[flowId()], ed = (ids) => fixing && ids?.length ? `<span class="ed"><button class="fx" data-edit="${ids.join(',')}">고치기</button></span>` : '';
  const li = rows().map((r) => {
    if (r.photos && r.shots.length) {
      const slots = slotsOf(r.photos), cells = !room().length ? slots.flatMap((s) => { const b = Store.photos[`${r.photos}:${s.v}`]; return b ? b.map((x, i) => `<i><button data-shot="${r.photos}:${s.v}|${i}" aria-label="${s.t} 사진 보기"><img src="${url(x)}" alt=""></button><small>${s.t}</small></i>`) : [`<i><button data-add="${r.photos}:${s.v}" aria-label="${s.t} 사진 올리기">${D[s.draw].replace('</svg>', PLUS)}</button><small>${s.t}</small></i>`]; }) : r.shots.map((x) => `<i><button data-shot="${x.key}|${x.i}" aria-label="올린 사진 보기"><img src="${url(x.b)}" alt=""></button></i>`);
      return `<li class="t"><span class="k">${r.k}</span><span class="tst">${cells.join('')}</span>${ed(r.ids)}</li>`;
    }
    if (r.photos) return '';
    if (r.pic?.length > 1) return `<li class="t${r.pic.length === 3 ? ' t3' : ''}"><span class="k">${r.k}</span><span class="tst">${r.pic.map((p) => `<i><img src="${I(p.img)}" alt=""><small>${p.t}</small></i>`).join('')}</span>${ed(r.ids)}</li>`;
    if (r.pic?.length) return `<li class="tone"><span class="k">${r.k}</span><span class="one"><img src="${I(r.pic[0].img)}" alt=""><b>${r.pic[0].t}</b></span>${ed(r.ids)}</li>`;
    if (r.v == null) return `<li class="no"><span class="k">${r.k}</span><span class="v">아직 안 정했어요</span>${ed(r.ids)}</li>`;
    return `<li><span class="k">${r.k}</span><span class="v">${esc(r.v)}</span>${fixing && r.ids.length ? ed(r.ids) : r.secret ? '<em>업체에는 안 보여요</em>' : ''}</li>`;
  }).join('') + extras().filter((x) => x.val).map((x) => `<li><span class="k">${x.k}</span><span class="v">${esc(x.val)}</span>${fixing ? `<span class="ed"><button class="fx" data-${x.q ? 'extra' : 'write'}="${x.q || x.v}">고치기</button></span>` : ''}</li>`).join('') + (left().length ? `<li class="no"><span class="k">더 적을 것</span><span class="v">${left().map((x) => x.t || x.k).join(', ')}</span><button class="fx" data-do="more">적기</button></li>` : '');
  const hero = f.hero(A), cash = f.rows.some((r) => r.secret);
  const sure = f.heroBy.some((i) => path().includes(i) && chosen(i).length), n = f.avg && +A.f(f.avg.q, 'py');
  const avg = f.avg ? `<section class="pr av"><h2>${f.avg.h}</h2><p class="note">${st([...(n ? [`${n}평이면 ${Math.round(f.avg.per * n).toLocaleString('ko')}만&nbsp;원쯤이에요.`] : []), f.avg.rest])}</p><ul>${f.avg.list.map(([a, b]) => `<li><span>${a}</span><b class="n">${b}만</b></li>`).join('')}</ul><p class="src">${st(f.avg.src)}</p></section>` : '';
  const rate = val(f.price, A) ? `<section class="pr"><h2>도배 금액은 이렇게 비교해보세요</h2><p class="note">${st(['1㎡(약&nbsp;0.3평)당 금액이에요.', '낮은 금액은 재료값이랑 인건비만, 높은 금액은 업체 이윤이랑 관리비까지 넣은 거예요.', '부가세는 빠져&nbsp;있어요.'])}</p><ul><li><span>벽 도배</span><b class="n">10,500~20,800원</b></li><li><span>천장 도배</span><b class="n">12,500~25,200원</b></li><li><span>헌 벽지 뜯기</span><b class="n">2,400~5,300원</b></li></ul><p class="ex">견적서에 벽 도배 150㎡라고 적혀 있으면 약&nbsp;158만~312만&nbsp;원이에요.</p><p class="src">${st(['나라에서 쓰는 공사비 기준으로 계산했어요.', '2026년 표준품셈, 하반기 인건비, 조달청 자재값이에요.', '벽지는 비닐벽지 값이라 합지 견적에는 안&nbsp;맞아요.'])}</p></section>` : '';
  return `<section class="scr rs now" id="s-done">${head(true)}${head1('견적 요청서 다 만들었어요', ['업체 두세 군데에 같은 요청서를 보내고 견적&nbsp;받아보세요.'])}<div class="res"><div class="c1">
${hero ? `<section class="lsw hr"><div class="hero"><img src="${I(hero)}" alt=""><p><b>${sure ? val(f.hint, A) || '고르신 거랑 제일 비슷한 사진이에요' : '예시 사진이에요'}</b><span>AI로 만들었어요</span></p></div>${sells() ? `<div class="nx"><p><b>이 스타일로 ${A.is('q0', 'shop') ? '우리 가게를' : flowId() === 'bath' ? '우리 집 욕실을' : '우리 집을'} ${OPEN ? '그려드릴까요?' : '그린 3D 그림도 준비&nbsp;중이에요'}</b>${st([OPEN ? '예산에 맞춘 그림 한&nbsp;장, 원하시는 걸 다 넣은 그림 한&nbsp;장이에요.' : '주문은 아직 안&nbsp;받아요.'])}</p><button class="btn w" data-do="paid">${OPEN ? `<span class="n">${won(price())}</span>에 뭐가 들어 있는지 보기` : '어떤 그림인지 보기'}</button></div>` : ''}</section>` : ''}<section class="lsw"><div class="lsh"><h2>견적 요청서</h2><button class="fx" data-do="fix">${fixing ? '다 고쳤어요' : '수정하기'}</button></div><ul class="ls">${li}</ul></section></div><div class="c2">
<section class="ms"><h2>${f.see.h}</h2><p>${f.see.p}</p><ul>${val(f.miss, A).map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ul></section>
${rate}${avg}<section class="sv"><p class="note">${st(['고르신 내용이랑 사진은 지금 쓰시는 기기에만 저장돼요.', OPEN ? '빅씨랩에 맡기실 때만 저희에게 보내요.' : '빅씨랩으로는 전송되지 않아요.'])}</p><button class="wipe" data-do="wipe">모두 지우기</button></section>
<div class="bar${cash ? '' : ' bb1'}"><p>${st(['업체에는 카톡으로 직접 보내시면&nbsp;돼요.', cash ? '여기까지 무료예요. 업체용에는 예산이 빠져&nbsp;있어요.' : '여기까지 무료예요.'])}</p>${cash ? `<button class="btn w" data-do="family">${A.is('q0', 'shop') ? '나에게' : '가족에게'} 보내기</button>` : ''}<button class="btn" data-do="shop">업체에 보내기</button></div></div></div></section>`;
}
const left = () => extras().filter((x) => !x.val);
const PLUS = '<g><circle cx="80" cy="75" r="27" fill="#3182f6" stroke="#fff" stroke-width="5"/><path d="M80 63v24M68 75h24" stroke="#fff" stroke-width="5"/></g></svg>';

/* ---------------------------------------------------------------- pictures to send. Drawn ahead of the tap: a share sheet only opens right after one */
let made = {}, madeFor = 0;
const today = () => { const d = new Date(); return `${d.getMonth() + 1}월 ${d.getDate()}일 작성`; };
/** the photos of the place, only while their question is still asked */
const site = () => { const id = FLOWS[flowId()].rows.find((r) => r.site)?.photos; return id && Q[id].when(A) ? [...room(), ...shots(id)] : []; };
function facts(kind) {
  const f = FLOWS[flowId()], shop = kind === 'shop', all = site();
  const away = BOT.hunting(A), miss = val(f.miss, A); // no place yet: nobody can come and look
  const r = rows().filter((x) => !(shop && (x.secret || x.mine))).map((x) => ({ k: x.k, v: x.plan ? `${count(A.n(planId()))} 장${shop ? ', 같이 보내요' : ''}` : x.photos && !x.shots.length ? (shop ? x.noneShop : x.none) : x.v ?? '아직 안 정했어요', off: x.v == null && !x.photos, pics: x.photos ? x.shots.map((s) => ({ src: url(s.b), t: slotsOf(s.key.split(':')[0])?.find((y) => y.v === s.slot)?.t || '' })) : (x.pic || []).map((p) => ({ src: I(p.img), t: p.t })) }));
  for (const x of extras()) if (x.photos) continue; else if (x.q && Q[x.q].fields) for (const y of Q[x.q].fields) { const v = S.a[x.q]?.f?.[y.v] || '', l = y.opts || y.sel, t = v && l ? ((z) => z.out || z.t)(l.find((o) => o.v === v)) : v || (shop && y.later) || ''; if (t && !(away && (y.site || y.type))) r.push({ k: y.k || y.t, v: t, pics: [] }); } else if (x.val) r.push({ k: shop && x.shop || x.k, v: x.val, pics: [] });
  return { shop, title: shop ? val(f.title, A) : '우리가 고른 견적 요청서', date: today(), rows: r, photos: all.length,
    checks: shop && f.checks && !away ? val(f.checks, A).map(([k, s, yes, no]) => [k, s && all.some((x) => x.slot === s) ? yes : no || '아직 확인 못 했어요']) : null,
    ask: shop ? val(f.ask, A) : miss, own: shop ? val(f.own, A) : '', see: shop ? null : f.see };
}
function make(kind) {
  if (!made[kind]) {
    const mine = madeFor, stamp = new Date().toISOString().slice(5, 10).replace('-', '');
    const job = Sheet.draw(facts(kind)).then((bl) => [...bl.map((b, i) => new File([b], `${kind === 'shop' ? '견적요청서' : '가족용_예산있음'}_${stamp}_${i + 1}.jpg`, { type: 'image/jpeg' })), ...(kind === 'shop' ? shots(planId()).map((s, i) => new File([s.b], `도면_${i + 1}.${s.b.type === 'application/pdf' ? 'pdf' : 'jpg'}`, { type: s.b.type })) : []), ...(kind === 'shop' ? site().map((s, i) => new File([s.b], `현장사진_${i + 1}.jpg`, { type: 'image/jpeg' })) : [])]);
    made[kind] = { job }; job.then((fs) => { if (mine === madeFor) made[kind].files = fs; }, () => { if (mine === madeFor) delete made[kind]; });
  }
  return made[kind].job;
}
const phone = matchMedia('(pointer:coarse)').matches || /Android|iPhone|iPad/i.test(navigator.userAgent);
const canShare = (fs) => { try { return phone && !!navigator.canShare?.({ files: fs }); } catch { return false; } };
async function send(kind) {
  let files; try { files = made[kind]?.files || await make(kind); } catch { return go('send:' + kind); }
  if (!canShare(files)) return go('send:' + kind);
  try { await navigator.share({ files }); } catch (e) { if (e.name !== 'AbortError') go('send:' + kind); }
}
const inApp = /KAKAOTALK|NAVER|Instagram|FBAN|FBAV/i.test(navigator.userAgent); // no download and no print there: a long press on the picture is the way
const dataUrl = (b) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
/** only KakaoTalk has this address for 「다른 브라우저로 열기」. What was typed or uploaded cannot go along, so it is used on the first screen only */
const stuck = /KAKAOTALK/i.test(navigator.userAgent) && !canShare([new File(['x'], 'x.jpg', { type: 'image/jpeg' })]);
function leave() { location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(location.href); }
let view = 0;
/** the long way inside a chat app: only the two drawn pictures need saving, the rest is on the phone already */
function byHand(kind, files) {
  const more = files.length > 2 ? (site().length ? '도면이랑 사진은' : '도면은') : '';
  return `<section class="pr stp how3 hand"><ol>${[['아래 요청서 두&nbsp;장을 길게 눌러서 저장하세요', more && `${more} 휴대폰에 있는 걸 보내셔도 돼요`], [`${kind === 'shop' ? '업체' : A.is('q0', 'shop') ? '나와의' : '가족'} 카톡방을 여세요`, ''], ['저장한 요청서를 앨범에서 골라 보내세요', '']].map(([a, b], i) => `<li><i>${i + 1}</i><b>${a}</b>${b ? `<span>${b}</span>` : ''}</li>`).join('')}</ol></section>`;
}
async function sendView(kind) {
  const shop = kind === 'shop', me = ++view, gone = () => me !== view || S.at !== 'send:' + kind;
  app.innerHTML = `<section class="scr now gone" id="s-send">${head(true)}${head1(shop ? '업체에 보낼 요청서예요' : A.is('q0', 'shop') ? '예산까지 넣은 요청서예요' : '가족에게 보낼 요청서예요', shop ? [...(FLOWS[flowId()].rows.some((r) => r.secret) ? ['예산은 빼고 넣었어요.'] : []), '저장해서 업체에 직접 보내주세요.'] : ['예산까지 다 들어 있어요.', '업체에는 이 그림을 보내지 마세요.'])}<div class="shots"><p>그림을 만들고 있어요</p></div></section>`;
  let files, src; try { files = await make(kind); src = await Promise.all(files.map(dataUrl)); } catch { if (!gone()) { $('.shots').innerHTML = '<p>그림을 못 만들었어요.</p>'; $('#s-send').insertAdjacentHTML('beforeend', '<div class="sendbar f1"><button class="btn" data-do="again">다시 만들기</button></div>'); } return; }
  if (gone()) return;
  $('.shots').innerHTML = (inApp ? byHand(kind, files) : '') + files.map((f, i) => f.type === 'application/pdf' ? `<div class="pdfc">${PDF}<span>${f.name}</span></div>` : `<img src="${src[i]}" alt="${f.name}">`).join('') + (phone && !inApp ? '<p>저장이 안 되면 그림을 길게 눌러주세요.</p>' : '');
  if (!inApp) $('#s-send').insertAdjacentHTML('beforeend', `<div class="sendbar f2"><button class="btn w" data-do="pdf">PDF로 저장하기</button><button class="btn" data-do="save">그림 저장하기</button></div>`);
  $('#paper').innerHTML = files.filter((f) => f.type !== 'application/pdf').map((f) => `<img src="${url(f)}" alt="">`).join('');
}

/* ---------------------------------------------------------------- small windows */
function ask(html) { dlg.innerHTML = html; dlg.showModal(); return new Promise((ok) => { dlg.onclick = (e) => { const b = e.target.closest('[data-r]'); const q = dlg.getBoundingClientRect(), out = e.target === dlg && (e.clientX < q.left || e.clientX > q.right || e.clientY < q.top || e.clientY > q.bottom); if (b || out) { const v = b?.dataset.r || ''; const i = $('.in', dlg)?.value; dlg.close(); ok([v, i]); } }; dlg.oncancel = () => ok(['', '']); dlg.onclose = () => { if (!dlg.open) ok(['', '']); }; }); } // the close of the window before this one arrives late
const two = (a, b) => `<div class="two">${a}${b}</div>`, no = (t = '닫기') => `<button class="btn w" data-r="">${t}</button>`;
let picking = null;
/** kind: which plan button was tapped. A plan of the other kind takes the place of the one before */
const pickFile = (key, max, at = -1, kind = '') => { const plan = Q[key.split(':')[0]].plan, i = $('#pick'); picking = { key, max, at, kind, plan }; i.accept = plan && kind !== 'cam' ? 'image/*,application/pdf' : 'image/*'; if (kind === 'cam') i.setAttribute('capture', 'environment'); else i.removeAttribute('capture'); i.multiple = max > 1 && at < 0 && kind !== 'cam'; i.value = ''; i.click(); };
$('#pick').addEventListener('change', async (e) => {
  const { key, max, at, kind, plan } = picking, fs = [...e.target.files]; if (!fs.length) return;
  const id = key.split(':')[0], first = !shots(id).length, list = kind ? [] : [...(Store.photos[key] || [])]; let bad = 0, big = 0, over = 0;
  for (const f of fs) try { if (at < 0 && list.length >= max) { over++; continue; } const b = await Store.shrink(f, plan ? 3000 : 1600); if (at >= 0) list[at] = b; else list.push(b); } catch (x) { if (x.message === 'big') big++; else bad++; }
  if (list.length) {
    await Store.setPhotos(key, list); const a = S.a[id] = { ...S.a[id], ok: 1 }; delete a.dk; if (kind) a.v = [kind === 'seum' ? 'seum' : 'other'];
    if (plan) { const see = id === 'g1' ? 'g2' : 'p2'; if (first && S.a[see]?.dk) delete S.a[see]; /* there is something to read the size from now */ delete S.wait; delete S.a[id === 'g1' ? 'gx' : 'px']; }
    changed(); if (kind) { const mid = S.at === 'again' || S.edit || (S.at === 'plan' && path().slice(1).some((x) => !Q[x].size && answered(x))); S.edit = mid; if (S.ret || mid) go(path().find((x) => !answered(x)) || 'done', { edit: mid }); else go(ahead(path(), path().indexOf(id === 'g1' ? 'c1' : 'p2')) || 'done'); } else draw();
  }
  if (big) ask(`<h2>파일이 너무 커요</h2><p>PDF는 15MB까지 올리실 수 있어요. 도면이 있는 쪽만 캡처해서 올려주세요.</p><div class="one1">${no()}</div>`);
  else if (bad) ask(`<h2>${plan ? '파일을' : '사진을'} 못 열었어요</h2><p>${plan ? '사진이나 PDF를 올려주세요. 아이폰 사진(HEIC)은 화면에 띄우고 캡처하시면 돼요.' : '그 사진을 화면에 띄우고 캡처해서 올려주세요.'}</p><div class="one1">${no()}</div>`);
  else if (over) ask(`<h2>${max}장까지 올리실 수 있어요</h2><p>앞에서부터 ${max}장만 올렸어요.</p><div class="one1">${no()}</div>`);
});
async function look(key, i) {
  const plan = Q[key.split(':')[0]].plan, max = slotsOf(key.split(':')[0])?.find((s) => s.v === key.split(':')[1])?.max || Q[key.split(':')[0]].photos?.max || 4, b = Store.photos[key], more = b.length < max;
  const [r] = await ask(`<h2>올리신 ${plan ? '도면' : '사진'}이에요</h2>${b[i].type === 'application/pdf' ? `<div class="big pdfb">${PDF}</div>` : `<img class="big" src="${url(b[i])}" alt="">`}${two(`<button class="btn w" data-r="del">${plan ? '도면' : '사진'} 지우기</button>`, plan ? '<button class="btn w" data-r="replan">다른 도면으로</button>' : '<button class="btn w" data-r="swap">다른 사진으로</button>')}<div class="one1">${more && max > 1 ? '<button class="btn w" data-r="more">한 장 더 올리기</button>' : ''}<button class="btn" data-r="">닫기</button></div>`);
  if (r === 'replan') return go(planId(), { edit: full() });
  if (r === 'swap') pickFile(key, max, i); if (r === 'more') pickFile(key, max);
  if (r === 'del') { const id = key.split(':')[0]; await Store.setPhotos(key, b.filter((_, n) => n !== i)); if (!shots(id).length && S.a[id]) { delete S.a[id].ok; if (Q[id].slots && !Q[id].size) S.a[id].dk = 1; if (plan) delete S.a[id]; } changed(); if (plan && !A.n(id)) return go(id, { edit: full() }); draw(); }
}

/* ---------------------------------------------------------------- taps */
const changed = () => { made = {}; madeFor++; Store.save(); };
function tidy(a) { if (!a.v?.length) delete a.v; if (!a.w) delete a.w; return a; }
async function choose(id, v) {
  const q = get(id), o = q.opts.find((x) => x.v === v), a = S.a[id] = { ...S.a[id] }; delete a.dk;
  if (o.date) {
    const [r, d] = await ask(`<h2>${o.date}</h2><input class="in" type="date" min="${new Date().toISOString().slice(0, 10)}" value="${a.date || ''}">${two(no(), '<button class="btn" data-r="ok">다음</button>')}`);
    if (r !== 'ok') { if (!answered(id)) delete S.a[id]; return; }
    if (d) a.date = d; else delete a.date;
  } else delete a.date;
  if (q.multi) {
    const was = a.v || [], only = q.opts.filter((x) => x.only).map((x) => x.v);
    if (o.only && was.includes(v)) return next(id);
    a.v = was.includes(v) ? was.filter((x) => x !== v) : o.only ? [v] : [...was.filter((x) => !only.includes(x)), v];
    a.v = q.opts.map((x) => x.v).filter((x) => a.v.includes(x)); tidy(a); if (!Object.keys(a).length) delete S.a[id];
    changed(); if (o.only && a.v?.length) return next(id); return draw(true);
  }
  if (q.set && v === q.set[1]) { delete S.a[id]; S.a[q.set[0]] = { v: [v] }; changed(); return next(q.set[0]); }
  a.v = [v]; if (q.write && !q.join || (q.askFirst && !o.ask)) delete a.w;
  changed(); if (o.ask) { draw(true); return; } next(id);
}
app.addEventListener('click', async (e) => {
  if (e.target.closest('[data-seum]')) { S.wait = 1; Store.save(true); }
  const b = e.target.closest('button'); if (!b) return; const id = S.at, d = b.dataset;
  if (d.v) return choose(id, d.v);
  if (d.up) { if (one()) delete S.a.q0; const p = planId(); return pickFile(`${p}:my`, Q[p].photos.max, -1, d.up); }
  if (d.kind) { S.a.q0 = { v: [d.kind] }; if (d.kind === 'home') delete S.a.q0; changed(); return draw(true); }
  if (d.who) { S.who = d.who; Store.save(); const y = scrollY; draw(true); return scrollTo(0, y); }
  if (d.slot) { const key = `${id}:${d.slot}`; return Store.photos[key] ? look(key, 0) : pickFile(key, slotsOf(id).find((s) => s.v === d.slot).max); }
  if (d.add) { const [i, v] = d.add.split(':'); return pickFile(d.add, slotsOf(i).find((s) => s.v === v).max); }
  if (d.f) { const [k, v] = d.f.split('|'); S.a[id] = { f: { ...S.a[id]?.f, [k]: v } }; changed(); return draw(true); }
  if (d.shot) { const [k, i] = d.shot.split('|'); return look(k, +i); }
  if (d.edit) { const ids = d.edit.split(','); return go(ids.length > 1 ? await which(ids) || 'done' : ids[0], { edit: true }); }
  if (d.extra) return go(d.extra, { edit: true });
  if (d.write) return words(d.write);
  const act = { back,
    next: () => { if (Q[id].plan) return next(id); if (Q[id].fields) { if (!S.a[id]) S.a[id] = { dk: 1 }; return next(id); }
      if (id === 'q1' && !A.picked('q1') && BOT.shopWord(A)) { S.a.q0 = { v: ['shop'] }; delete S.a.q1; changed(); return go(path().find((x) => !answered(x)) || 'done'); }
      if (id === 'q1' && !A.picked('q1') && BOT.oneWord(A)) { S.a.o1 = { v: [BOT.oneWord(A)] }; S.a.q0 = { v: ['one'] }; delete S.a.q1; changed(); return go(path().find((x) => !answered(x)) || 'done'); } S.a[id] = { ...S.a[id] }; delete S.a[id].dk; if (shots(id).length || Q[id].toggle || Q[id].hearts) S.a[id].ok = 1; changed(); next(id); },
    dk: () => { S.a[id] = { dk: 1, ...(S.a[id]?.off && { off: 1 }) }; changed(); next(id); },
    toggle: () => { const a = S.a[id] = { ...S.a[id] }; delete a.dk; if (a.off) delete a.off; else a.off = 1; if (!Object.keys(a).length) delete S.a[id]; changed(); draw(true); },
    go: () => go(one() && S.got ? ahead(path(), 0) || 'done' : one() || A.n(planId()) ? path().find((x) => !answered(x)) || 'done' : planId()), guide: () => go('plan'), order: () => go('order'), paid: () => go('paid'), sheet: () => go('done'), sendorder: sendOrder,
    noplan: async () => { if (one()) delete S.a.q0; const p = planId(), at = S.edit || full(); // a plan that is there is never thrown away without asking
      if (A.n(p)) { const [r] = await ask(`<h2>올리신 도면을 지울까요?</h2><p>${OPEN ? '도면 없이 하시면' : '지우시면'} ${A.is('q0', 'shop') ? '가게' : '방'} 사진이랑 크기${OPEN ? '로 그려요' : '만 요청서에 들어가요'}.</p>${two(no('그대로 둘게요'), '<button class="btn" data-r="ok">도면 지우기</button>')}`); if (r !== 'ok') return; }
      S.a[p] = { dk: 1 }; Store.setPhotos(`${p}:my`, []); changed(); go(sizeId(), { edit: at }); },
    later: () => { const p = planId(); if (!S.a[p]) { S.a[p] = { dk: 1 }; S.a[sizeId()] = { dk: 1 }; } changed(); go(path().find((x) => !answered(x)) || 'done'); },
    replan: () => { const was = S.at === 'order'; if (was) S.ret = 'order'; go(planId(), { edit: was || S.edit }); }, edit: () => { fixing = true; go('done'); },
    why: () => { const l = get(id).link; ask(`<h2>${l.h}</h2>${tell(l.list)}<div class="one1">${no()}</div>`); }, more,
    up: () => pickFile(`${id}:my`, Q[id].photos.max),
    fix: () => { fixing = !fixing; draw(true); },
    wipe: async () => { const [r] = await ask(`<h2>모두 지울까요?</h2><p>고르신 내용이랑 올리신 사진이 다 지워져요.</p>${two(no('그대로 둘게요'), '<button class="btn" data-r="ok">모두 지우기</button>')}`); if (r === 'ok') { await Store.wipe(); tagIn(); urls.forEach((u) => URL.revokeObjectURL(u)); urls.clear(); made = {}; madeFor++; fixing = false; $('#paper').innerHTML = ''; history.replaceState({ at: 'cover', n: 0 }, ''); draw(); scrollTo(0, 0); } },
    out: leave, stay: () => go(location.hash === '#plan' ? 'plan' : 'cover', { replace: true }),
    shop: () => send('shop'), family: () => send('family'),
    pdf: () => print(), again: () => draw(),
    save: async () => { for (const f of await make(S.at.split(':')[1])) { const a = document.createElement('a'); a.href = url(f); a.download = f.name; a.click(); await new Promise((r) => setTimeout(r, 250)); } } }[d.do];
  if (act) act();
});
/** everything that can be added to a finished sheet, in one small window */
async function more() {
  const l = left(), [r] = await ask(`<h2>뭘 더 적으실래요?</h2><div class="one1">${l.map((x, i) => `<button class="btn w" data-r="${i}">${x.t || x.k}</button>`).join('')}${no()}</div>`), x = l[r]; if (!r || !x) return;
  if (x.v) return words(x.v); go(x.q || x.photos, { edit: true });
}
async function words(v) {
  const x = extras().find((y) => y.v === v), [r, t] = await ask(`<h2>${x.k}</h2><textarea class="in" rows="3" maxlength="200" aria-label="${x.k}" placeholder="${x.ph}">${esc(x.val)}</textarea>${two(no(), '<button class="btn" data-r="ok">적었어요</button>')}`); if (r !== 'ok') return;
  if (t.trim()) S.x[v] = t.trim(); else delete S.x[v]; changed(); const w = FLOWS[flowId()].words; if (t.trim() !== x.val && w && word()) return go(w, { edit: true }); draw(true);
}
/** 「원하는 스타일」 and the like come from several questions: ask which one */
async function which(ids) {
  const on = ids.filter((i) => (path().includes(i) && !Q[i].sub) || (Q[i].extra && chosen(i).length)); if (on.length < 2) return on[0] || ids[0];
  const [r] = await ask(`<h2>어떤 걸 고치실래요?</h2><div class="one1">${on.map((i) => `<button class="btn w" data-r="${i}">${Q[i].name || plain(Q[i].h)}</button>`).join('')}${no()}</div>`); return r;
}
app.addEventListener('input', (e) => {
  if (e.target.dataset.order) { S.o = { ...S.o, [e.target.dataset.order]: e.target.value }; $('.er').hidden = true; return Store.save(); }
  const fl = e.target.dataset.field;
  if (fl) { const f = { ...S.a[S.at]?.f, [fl]: e.target.value.trim() }; if (!f[fl]) delete f[fl]; const a = { ...S.a[S.at], f }; delete a.dk; if (!Object.keys(f).length) delete a.f; if (Object.keys(a).length) S.a[S.at] = a; else delete S.a[S.at]; e.target.closest('.se')?.classList.toggle('on', !!f[fl]); changed(); return refoot(S.at); }
  if (!e.target.closest('.inp')) return; const id = S.at, a = S.a[id] = { ...S.a[id] }, q = Q[id]; delete a.dk;
  a.w = e.target.value; if (a.w && !q.multi && !q.join) delete a.v; tidy(a); if (!Object.keys(a).length) delete S.a[id]; changed();
  if (!q.multi && !q.join) app.querySelectorAll('.body .on').forEach((x) => { x.classList.remove('on'); $('u', x)?.remove(); });
  refoot(id);
});
/** swaps only the last button while typing, so the field keeps the keyboard */
function refoot(id) {
  $('.foot .f2')?.classList.toggle('one1', A.text(id).length > 10 || chosen(id).some((o) => o.ask));
  const btn = $('.foot .f1>button, .foot .f2>button:last-child, .foot .f3>button:last-child'), t = document.createElement('div'); t.innerHTML = foot(get(id)); const n = [...t.querySelectorAll('[data-do=next],[data-do=dk]')].at(-1); if (btn && n && btn.dataset.do !== n.dataset.do) btn.replaceWith(n);
}
app.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing && e.target.closest('.inp') && A.text(S.at)) { e.preventDefault(); $('.foot [data-do=next]')?.click(); } });

function draw(stay) {
  const id = S.at; if (!(stay && id === 'done') && id !== 'done') fixing = fixing && S.edit;
  if (id.startsWith('send:')) sendView(id.slice(5)); else app.innerHTML = id === 'done' ? result() : screen(id);
  if (id === 'done') { if (MT) MT.card(); else mats().then(() => { if (MT && S.at === 'done') { if (S.m) { changed(); draw(true); } else MT.card(); } }); }
  if (!stay) $('h1')?.focus({ preventScroll: true });
  if (id === 'done') setTimeout(() => { if (S.at === 'done') Promise.allSettled([make('shop'), ...(FLOWS[flowId()].rows.some((r) => r.secret) ? [make('family')] : [])]); }, 60);
}
/** the tag in the address, in the same form as the showroom's inquiry. Kept with the picks, so it is still there some days later */
function tagIn() { const t = (new URLSearchParams(location.search).get('from') || '').toLowerCase(); if (/^[a-z0-9-]{2,30}$/.test(t)) S.go = t; }
tagIn();
if (S.bot || (S.go === 'ask-bot' && !history.state?.at && /[?&]from=ask-bot/.test(location.search))) { S.got = Object.keys(S.a).filter((k) => Q[k]); if (!S.got.length) delete S.got; delete S.bot; if (S.at !== 'done' || !full()) S.at = 'cover'; Store.save(); } // WO-911
const first = stuck && !history.state?.at && !kept() && !S.wait && !S.sent;
const here = first ? 'out' : location.hash === '#plan' ? 'plan' : history.state?.at || (waiting() && Object.keys(S.a).length + (S.wait || 0) ? 'again' : S.at || 'cover'); // back after some days: the plan is what was missing
if (S.m || /^(done|mat:|send:)/.test(here)) await mats();
S.at = fix(here); if (S.at === 'done' || VIEWS.includes(S.at)) S.edit = false;
history.replaceState({ at: S.at, n: history.state?.n || 0, edit: S.edit }, ''); draw(); if (first) leave();
addEventListener('hashchange', () => { if (location.hash === '#plan') go('plan', { replace: true }); });
window.BOTAPP = { A, rows, path, facts, make, S, get, price, orderText, DEST }; // read by the test
})();
