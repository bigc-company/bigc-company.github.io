/* WO-834: draws the request as pictures, 1080 px wide (390 on a phone). Page 1 is the sheet, page 2 what to ask of the contractor.
   Two short pictures instead of one long one: a chat app shrinks a long picture until its words blur. */
window.Sheet = (() => {
  const W = 390, K = 1080 / W, TX = '#191f28', T2 = '#4e5968', MU = '#5f6a78', LN = '#e5e8eb', BG = '#f2f4f6';
  const font = (s, w = 400) => `${w} ${s}px Pretendard,"Apple SD Gothic Neo","Malgun Gothic",sans-serif`;
  const load = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  /** a pen that can also only measure: the same steps run twice, first to learn the height */
  function pen(g, real) {
    const P = { y: 0,
      lines(t, size, w, max) {
        g.font = font(size, w); g.letterSpacing = `${-.025 * size}px`; const out = [];
        for (const para of String(t).split('\n')) { let l = ''; const from = out.length;
          for (let x of para.split(' ')) {
            if (l && g.measureText(l + ' ' + x).width > max) { out.push(l); l = ''; }
            while (g.measureText(x).width > max) { let n = x.length; while (n > 1 && g.measureText(x.slice(0, n)).width > max) n--; if (l) { out.push(l); l = ''; } out.push(x.slice(0, n)); x = x.slice(n); }
            l = l ? l + ' ' + x : x;
          } const up = out.at(-1)?.split(' '); if (out.length > from && l && !l.includes(' ') && up?.length > 2 && g.measureText(up.at(-1) + ' ' + l).width <= max) { l = up.pop() + ' ' + l; out[out.length - 1] = up.join(' '); } out.push(l); } // no last line of one word
        return out; },
      text(t, x, y, { size = 16, w = 400, c = TX, max = 330, lh = size * 1.45, al = 'left' } = {}) {
        const L = P.lines(t, size, w, max); if (real) { g.fillStyle = c; g.textAlign = al; g.textBaseline = 'middle'; L.forEach((l, i) => g.fillText(l, x, y + lh * (i + .5) + size * .04)); } return L.length * lh; },
      box(x, y, w, h, c, r = 20, line) { if (!real) return; g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = c; g.fill(); if (line) { g.strokeStyle = line; g.lineWidth = 1; g.stroke(); } },
      rule(x, y, w, c = LN) { if (real) { g.fillStyle = c; g.fillRect(x, y, w, 1); } },
      img(im, x, y, w, h, r = 10) { if (!real) return; g.save(); g.beginPath(); g.roundRect(x, y, w, h, r); g.clip(); if (im) { const k = Math.max(w / im.width, h / im.height), a = w / k, b = h / k; g.drawImage(im, (im.width - a) / 2, (im.height - b) / 2, a, b, x, y, w, h); } else { g.fillStyle = '#eceff2'; g.fillRect(x, y, w, h); } g.restore(); } };
    return P;
  }
  function page(body) {
    const c = document.createElement('canvas'), g = c.getContext('2d');
    const m = pen(g, false); const h = Math.ceil(body(m));
    c.width = 1080; c.height = Math.round(h * K); g.fillStyle = BG; g.fillRect(0, 0, c.width, c.height); g.scale(K, K);
    body(pen(g, true)); return new Promise((ok, no) => c.toBlob((b) => b ? ok(b) : no(new Error('empty')), 'image/jpeg', .92));
  }
  async function draw(f) {
    await Promise.all([document.fonts.load('400 16px Pretendard', '가'), document.fonts.load('500 16px Pretendard', '가')]);
    const lock = await load('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(DRAW.lock)), pics = new Map();
    await Promise.all(f.rows.flatMap((r) => r.pics).map(async (p) => pics.set(p.src, await load(p.src))));
    const top = (p) => { if (lock) { const h = 32; p.img(lock, 12, 12, h * lock.width / lock.height, h, 0); } return 52; };
    const site = (p, y) => f.shop ? y + p.text('bigclab.com/go/sheet', 22, y, { size: 14, w: 500, c: T2, lh: 22 }) : y; // the contractor's copy only. /go/sheet/ counts how many contractors came (WO-843)
    const one = page((p) => {
      let y = top(p); y += p.text(f.title, 20, y, { size: 24, w: 500, max: 350, lh: 33 }) + 12;
      const y0 = y; let H = 0;
      const run = (q) => { let v = y0 + 10; q.text('견적 요청서', 32, v, { size: 18, w: 500 }); q.text(f.date, 358, v + 2, { size: 14, c: MU, al: 'right' }); v += 34;
        f.rows.forEach((r, i) => { if (i) q.rule(32, v, 326);
          if (r.pics.length > 1 || (r.pics.length && !r.pics[0].t)) { q.text(r.k, 32, v + 7, { size: 15, c: MU }); v += 34; const n = r.pics.length === 3 ? 3 : 4, w = (326 - 7 * (n - 1)) / n;
            const cap = Math.max(...r.pics.map((x) => x.t ? q.lines(x.t, 12.5, 400, w).length : 1)) * 17 + 8; // a long name takes two lines
            r.pics.forEach((x, j) => { const a = 32 + (j % n) * (w + 7), b = v + Math.floor(j / n) * (w * .9 + cap); q.img(pics.get(x.src), a, b, w, w * .9); if (x.t) q.text(x.t, a + w / 2, b + w * .9 + 2, { size: 12.5, c: T2, al: 'center', max: w, lh: 17 }); });
            v += Math.ceil(r.pics.length / n) * (w * .9 + cap) + 3;
          } else if (r.pics.length) { q.text(r.k, 32, v + 25, { size: 15, c: MU }); q.img(pics.get(r.pics[0].src), 138, v + 7, 84, 58); q.text(r.pics[0].t, 234, v + 25, { w: 500, max: 124 }); v += 72;
          } else { const h = q.text(r.v, 138, v + 9, { w: 500, c: r.off ? '#a14a00' : TX, max: 220 }); q.text(r.k, 32, v + 9 + (h - 21.75) / 2, { size: 15, c: MU, lh: 21.75 }); v += h + 18; } });
        return v + 6; };
      const dry = pen(document.createElement('canvas').getContext('2d'), false); H = run(dry) - y0;
      p.box(16, y0, 358, H, '#fff', 20, LN); return site(p, run(p) + 8) + 10; });
    const list = (p, y, L, o) => { for (const [a, b] of L) { p.rule(34, y, 322, o.rule); const w = p.lines(a, 16, 500, 200); const h = Math.max(w.length * 23, 23); p.text(a, 34, y + 9, { w: 500, c: o.a, max: 200, lh: 23 }); p.text(b, 356, y + 9 + (h - 23) / 2, { size: 15, c: o.b, al: 'right', max: 180, lh: 23 }); y += h + 18; } return y; };
    const card = (p, y, c, line, run) => { const dry = pen(document.createElement('canvas').getContext('2d'), false), h = run(dry, y) - y; p.box(16, y, 358, h, c, 20, line); return run(p, y); };
    const two = page((p) => {
      let y = top(p) + 4;
      if (f.checks) y = card(p, y, '#fff', LN, (q, v) => { v += 14; v += q.text('오셔서 확인 부탁드려요', 34, v, { size: 18, w: 500 }); v += q.text('제가 잘 몰라서요. ' + (f.photos ? '찍어둔 사진은 같이 보냈어요.' : '사진은 나중에 보내드릴게요.'), 34, v, { size: 15, c: T2, max: 322 }) + 8; return list(q, v, f.checks, { a: TX, b: T2, rule: LN }) + 4; }) + 12;
      y = card(p, y, TX, null, (q, v) => { v += 16; v += q.text(f.shop ? '견적서에 이 네 가지도 함께 적어주세요' : f.see.h.replace(/&nbsp;/g, ' '), 34, v, { size: 18, w: 500, c: '#fff', max: 322 }); v += q.text(f.shop ? '포함인지 별도인지 알려주세요. 부가세도요.' : f.see.p.replace(/&nbsp;/g, ' '), 34, v, { size: 15, c: '#c3cad2', max: 322 }) + 8;
        v = list(q, v, f.ask, { a: '#fff', b: f.shop ? '#c3cad2' : '#ffc98a', rule: '#38414c' }); if (f.own) { q.rule(34, v, 322, '#38414c'); v += 10; v += q.text(f.own, 34, v, { size: 15, c: '#c3cad2', max: 322 }); } return v + 10; }) + 12;
      if (f.shop) y += p.text('빅씨랩은 인테리어 도면이랑 3D 이미지를 만드는 곳이에요.\n손님이 빅씨랩에서 직접 작성하신 요청서예요.\n궁금하신 건 이 요청서 보낸 분께 물어봐 주세요.', 22, y, { size: 14, c: MU, max: 346, lh: 21 }) + 2;
      return site(p, y) + 12; });
    return Promise.all([one, two]);
  }
  return { draw };
})();
