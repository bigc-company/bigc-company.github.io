/* bigC company showroom shell (173)(174)(182): one inquiry sheet on every page + brand link to the hub.
   (182) H3: no floating 「문의하기」 button any more — each page opens the sheet from its own header / phone bar / step buttons.
   Injected by build_site.py as  <script src="/_s/config.js"></script><script src="/_s/shell.js" data-trade="…" data-region="ph|vn" data-page="hub|golf|…" defer></script>
   - Shadow DOM: the approved drafts' CSS and ours never touch each other.
   - Every copy the page makes (its own 「문의 글 복사」, the bot's summary, MES 「글 복사」) opens this sheet with that text,
     so the customer only has to pick where to send it.  window.bigcAsk.open({...}) opens it from the hub.
   (WO-001) window.BIGC.intake = the intake Worker address -> a 「바로 보내기」 block on top of the sheet (owner's Telegram).
   Empty -> not one character of the sheet changes.
   (WO-499 · 1020b) with the intake set: a floating 「문의하기」 button bottom-right on every page (not /v/ drafts) and the
   sheet becomes three questions, one at a time (업종 -> 하고 싶은 것 -> 연락처) -> 「접수했어요」. The header button opens the
   same sheet. It reads as a pill at the top, folds to a round button once the page scrolls, steps aside while the page
   scrolls down and whenever it would sit on a link, a button, a table cell or a line of text (checked at its own spot).
   The first ?from=<tag> of the visit (/go/<tag>/ adds it) is kept in sessionStorage and sent as "go" with every inquiry. */
(() => {
  const me = document.currentScript || document.querySelector('script[src*="_s/shell.js"]');
  const C = Object.assign({ contacts: {}, preview: true }, window.BIGC || {});
  C.hub = (me && me.dataset.root) || './';  // relative, so the same files work on github.io, a custom domain, an artifact and file://
  const PAGE = (me && me.dataset.page) || '';
  const TRADE = (me && me.dataset.trade) || '';
  const REGION = (me && me.dataset.region) || 'ph';
  const touch = matchMedia('(pointer:coarse)').matches;
  const digits = (s) => String(s || '').replace(/[^\d]/g, '');
  const IN = String(C.intake || '').trim();  // (WO-001) self intake; empty = the copy-and-paste sheet exactly as before
  // (WO-499) where the visit came from: the first ?from= of this tab's visit, kept while the visitor moves between pages
  const GO = (() => {
    const m = location.search.match(/[?&]from=([a-z0-9-]{2,30})(?:[&#]|$)/i), now = m ? m[1].toLowerCase() : '';
    try { const was = sessionStorage.getItem('bigc-go'); if (was) return was; if (now) sessionStorage.setItem('bigc-go', now); } catch (_) {}
    return now;
  })();
  const DRAFT = /^\/v\//.test(location.pathname) || PAGE === 'v';  // custom drafts sent to one customer stay as they were: no floating button

  // ---------- routes (174): one place for every way in. Empty ones are hidden (or shown as 「주소 대기」 in preview).
  const R = {
    kakao: { n: 'KakaoTalk', b: 'K', c: '#FEE500', f: '#191600', v: (x) => x.url, href: (x) => x.url, copy: true },
    telegram: { n: 'Telegram', b: 'T', c: '#2AABEE', v: (x) => x.id, href: (x) => 'https://t.me/' + x.id.replace(/^@/, ''), copy: true },
    viber: { n: 'Viber', b: 'V', c: '#7360F2', v: (x) => x.phone, href: (x) => 'viber://chat?number=%2B' + digits(x.phone), copy: true },
    messenger: { n: 'Messenger', b: 'M', c: '#0866FF', v: (x) => x.page, href: (x, t) => 'https://m.me/' + x.page + '?text=' + encodeURIComponent(t), copy: true },
    whatsapp: { n: 'WhatsApp', b: 'W', c: '#25D366', v: (x) => x.phone, href: (x, t) => 'https://wa.me/' + digits(x.phone) + '?text=' + encodeURIComponent(t), fill: true },
    zalo: { n: 'Zalo', b: 'Z', c: '#0068FF', v: (x) => x.phone, href: (x) => 'https://zalo.me/' + digits(x.phone), copy: true },
    sms: { n: 'SMS', i: 'sms', v: (x) => (touch ? x.phone : ''), href: (x, t) => 'sms:+' + digits(x.phone) + '?&body=' + encodeURIComponent(t), fill: true },
    tel: { n: 'Call', i: 'tel', v: (x) => x.phone, href: (x) => 'tel:+' + digits(x.phone), call: true },
    email: { n: 'Email', i: 'mail', v: (x) => x.addr, href: (x, t) => 'mailto:' + x.addr + '?subject=' + encodeURIComponent('[bigC company inquiry] ' + (st.trade || 'program')) + '&body=' + encodeURIComponent(t), fill: true },
  };
  const ORDER = REGION === 'vn'
    ? ['kakao', 'zalo', 'email', 'telegram', 'whatsapp', 'viber', 'tel', 'sms', 'messenger']
    : ['kakao', 'telegram', 'viber', 'messenger', 'whatsapp', 'sms', 'tel', 'email', 'zalo'];
  const TRADES = ['Golf travel agency', 'Mart · delivery', 'Restaurant', 'Real estate · visa office', 'Factory production control (MES)', 'Community · search visibility', 'Interior · facility works', 'Website', 'Other work'];  // (177) no 「한인」
  const WANTS = ['Steps and price', 'Custom draft design', 'On-site visit'];

  const st = { trade: TRADE, want: '', stage: '', price: '', text: '', from: '' };
  const ICON = {
    tel: '<path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"/>',
    sms: '<path d="M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H8l-4 3.5V5a1 1 0 0 1 1-1z"/>',
    mail: '<path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm1 2.2V17h16V7.2l-8 5.3z"/>',
    chat: '<path d="M12 3c5 0 9 3.4 9 7.6S17 18.2 12 18.2c-.8 0-1.6-.1-2.4-.3L5 20.5l1.1-3.9C4.2 15.2 3 13 3 10.6 3 6.4 7 3 12 3z"/>',
  };
  const svg = (k, s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ICON[k]}</svg>`;

  // (WO-017) phone bottom sheet: handle + swipe down to close, header shadow once the body scrolls, the action button fixed at
  // the bottom (never scrolls away, rides above the keyboard via visualViewport), 1-2-3 steps that tick as they happen.
  const CSS = `
:host{all:initial;--bg:#FBFAF7;--fg:#1D1B18;--mu:#625C53;--ln:#E3DDD3;--cd:#fff;--ac:#0F6B5E;--acf:#fff;--sh:0 24px 64px rgba(20,16,10,.22);--hl:rgba(15,107,94,.16);
  font:15px/1.6 "IBM Plex Sans KR",system-ui,-apple-system,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;color:var(--fg);word-break:keep-all}
@media (prefers-color-scheme:dark){:host{--bg:#1A1917;--fg:#EEEAE3;--mu:#A69F95;--ln:#36332F;--cd:#23211F;--ac:#5CC2B0;--acf:#0B1F1C;--sh:0 24px 64px rgba(0,0,0,.6);--hl:rgba(92,194,176,.2)}}
*{box-sizing:border-box}button,textarea,a{font:inherit;color:inherit}[hidden]{display:none!important}
.scrim{position:fixed;inset:0;z-index:2147483001;background:rgba(15,12,8,.42);opacity:0;pointer-events:none;transition:opacity .25s}
.sheet{position:fixed;z-index:2147483002;background:var(--bg);color:var(--fg);display:flex;flex-direction:column;box-shadow:var(--sh);visibility:hidden;
  right:0;top:0;bottom:0;width:min(440px,100%);transform:translateX(104%);transition:transform .32s cubic-bezier(.2,.8,.2,1),visibility 0s linear .32s}
@media (max-width:640px){.sheet{left:0;right:0;top:auto;width:auto;max-height:92dvh;border-radius:20px 20px 0 0;transform:translateY(104%)}}
:host([open]) .scrim{opacity:1;pointer-events:auto}:host([open]) .sheet{transform:none;visibility:visible;transition:transform .32s cubic-bezier(.2,.8,.2,1)}
.grab{flex:none;position:relative;z-index:1;background:var(--bg);border-radius:inherit;transition:box-shadow .2s}
.grab.sh{box-shadow:0 1px 0 var(--ln),0 8px 14px -10px rgba(0,0,0,.28)}
.hdl{display:none}
@media (max-width:640px){.grab{touch-action:none;cursor:grab}.hdl{display:block;width:40px;height:5px;margin:8px auto 0;border-radius:3px;background:var(--ln)}}
.hd{display:flex;align-items:center;justify-content:space-between;padding:10px 12px 8px 20px}
@media (min-width:641px){.hd{padding-top:16px}}
.hd h2{margin:0;font-size:20px;letter-spacing:-.01em;outline:none}
.x{width:44px;height:44px;border:0;border-radius:12px;background:transparent;font-size:26px;line-height:1;cursor:pointer;color:var(--mu)}
.x:hover{background:var(--ln)}.x:focus-visible{outline:3px solid var(--ac);outline-offset:-3px}
.bd{flex:1 1 auto;min-height:0;padding:4px 20px 24px;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
.lead{margin:0 0 6px;color:var(--mu)}
.lb{display:flex;justify-content:space-between;align-items:baseline;margin:14px 0 8px;font-weight:600;font-size:14px}
.lb small{font-weight:400;color:var(--mu);font-size:13px}
.pick>.lb:first-child{margin-top:6px}
.chips{display:flex;flex-wrap:wrap;gap:8px}
.chips button{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 13px;border:1px solid var(--ln);border-radius:999px;background:var(--cd);font-size:14px;cursor:pointer;
  transition:border-color .15s,background .15s,color .15s,transform .12s;-webkit-tap-highlight-color:transparent}
.chips button:hover{border-color:var(--mu)}.chips button:active{transform:scale(.97)}
.chips button:focus-visible{outline:3px solid var(--ac);outline-offset:2px}
.chips button[aria-pressed="true"]{background:var(--fg);color:var(--bg);border-color:var(--fg)}
.chips button[aria-pressed="true"]:before{content:"✓";font-weight:700}
.got{display:flex;gap:10px;align-items:center;padding:12px 14px;border-radius:12px;background:var(--cd);border:1px solid var(--ln);font-size:14px}
.got b{font-weight:600}.got i{font-style:normal;color:var(--ac);font-weight:700}
textarea{display:block;width:100%;min-height:120px;resize:none;overflow:hidden;padding:12px 14px;border:1px solid var(--ln);border-radius:12px;background:var(--cd);font-size:16px;line-height:1.6;
  transition:box-shadow .35s,border-color .35s}
textarea:focus{outline:2px solid var(--ac);outline-offset:1px}
textarea.flash{border-color:var(--ac);box-shadow:0 0 0 4px var(--hl)}
textarea.copyme{border-color:var(--ac);box-shadow:0 0 0 4px var(--hl)}
.routes{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px}
.rt{display:flex;align-items:center;gap:10px;min-height:52px;padding:8px 12px;border:1px solid var(--ln);border-radius:14px;background:var(--cd);
  text-decoration:none;font-size:14px;font-weight:600;cursor:pointer;transition:transform .15s,border-color .15s;-webkit-tap-highlight-color:transparent}
.rt:hover{border-color:var(--mu)}.rt:active{transform:scale(.98)}.rt:focus-visible{outline:3px solid var(--ac);outline-offset:2px}
.rt .bg{flex:none;display:grid;place-items:center;width:30px;height:30px;border-radius:9px;font-weight:700;font-size:14px}
.rt .tx{display:flex;flex-direction:column;line-height:1.3;min-width:0}
.rt small{font-weight:400;font-size:13px;color:var(--mu)}
.rt[aria-disabled="true"]{opacity:.55;cursor:default}.rt[aria-disabled="true"]:hover{border-color:var(--ln)}
details{margin-top:8px}summary{display:flex;align-items:center;min-height:44px;cursor:pointer;color:var(--mu);font-size:14px;list-style:none}summary::-webkit-details-marker{display:none}
summary:before{content:"+";display:inline-block;width:1.2em;font-weight:700}details[open] summary:before{content:"−"}
details .routes{margin-top:4px}
.alt{display:block;margin-top:20px;padding:14px 16px;border-radius:12px;background:var(--cd);border:1px dashed var(--ln);text-decoration:none;font-size:14px}
.alt b{color:var(--ac)}
.fine{margin:16px 0 0;color:var(--mu);font-size:13px}
.ft{flex:none;position:relative;z-index:1;padding:12px 20px calc(14px + env(safe-area-inset-bottom,0px));background:var(--bg);transition:box-shadow .2s}
.ft.sh{box-shadow:0 -1px 0 var(--ln),0 -8px 14px -10px rgba(0,0,0,.28)}
.how{display:flex;align-items:center;gap:6px;margin:0 0 10px;padding:0;list-style:none;font-size:13px;line-height:1.3;color:var(--mu);white-space:nowrap}
.how li{display:flex;align-items:center;gap:6px;flex:none;transition:color .2s}
.how i{flex:1 1 0;min-width:4px;height:1px;background:var(--ln)}
.how .s{display:none}@media (max-width:374px){.how .l{display:none}.how .s{display:inline}}
.how b{display:grid;place-items:center;width:20px;height:20px;border-radius:50%;border:1.5px solid var(--ln);font-size:13px;font-weight:700;line-height:1;transition:background .2s,border-color .2s,color .2s}
.how li.on{color:var(--fg);font-weight:600}.how li.on b{border-color:var(--ac);color:var(--ac);animation:pulse 1.1s ease-in-out infinite}
.how li.ok{color:var(--fg)}.how li.ok b{background:var(--ac);border-color:var(--ac);color:var(--acf)}
@keyframes pulse{50%{box-shadow:0 0 0 5px var(--hl)}}
.cta{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:56px;padding:0 16px;border:0;border-radius:14px;text-decoration:none;
  font-size:17px;font-weight:700;line-height:1.3;cursor:pointer;transition:transform .12s,filter .15s;-webkit-tap-highlight-color:transparent;white-space:nowrap}
.cta:hover{filter:brightness(.97)}.cta:active{transform:scale(.98)}.cta:focus-visible{outline:3px solid var(--ac);outline-offset:3px}
.cta .ic{flex:none;display:grid;place-items:center;width:26px;height:26px}
.cta .ct{overflow:hidden;text-overflow:ellipsis}
.cta.done{filter:none}
.say{margin:8px 0 0;font-size:13px;line-height:1.45;color:var(--mu);text-align:center}.say:empty{display:none}.say.warn{color:var(--fg);text-align:left}
.toast{position:fixed;left:50%;top:calc(16px + env(safe-area-inset-top,0px));z-index:2147483003;transform:translate(-50%,-16px);opacity:0;pointer-events:none;
  max-width:min(92vw,420px);padding:12px 16px;border-radius:12px;background:var(--fg);color:var(--bg);font-size:14px;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,.2);transition:.25s}
.toast.on{opacity:1;transform:translate(-50%,0)}
@media (prefers-reduced-motion:reduce){.sheet,:host([open]) .sheet,.scrim,.toast,.rt,.cta,.chips button,textarea,.grab,.ft{transition:none}.how li.on b{animation:none}}
`;
  // (WO-001 -> WO-499) only added when the intake address is set: three questions, one at a time, + the floating button
  const CSS_IN = `
:host{--er:#B3261E}@media (prefers-color-scheme:dark){:host{--er:#F2B8B5}}
.hd .bk{flex:none;width:44px;height:44px;margin-left:-12px;border:0;border-radius:12px;background:transparent;font-size:28px;line-height:1;color:var(--mu);cursor:pointer}
.hd .bk:hover{background:var(--ln)}.hd .bk:focus-visible{outline:3px solid var(--ac);outline-offset:-3px}
.hd .tt{display:flex;align-items:baseline;gap:10px;flex:1 1 auto;min-width:0}
.hd .no{font-size:13px;font-weight:600;color:var(--mu);font-variant-numeric:tabular-nums}
.bar{height:3px;margin:0 20px;border-radius:2px;background:var(--ln);overflow:hidden}.bar i{display:block;height:100%;width:33.4%;background:var(--ac);transition:width .3s}
.q .ask{margin:14px 0 4px;font-size:19px;font-weight:700;line-height:1.4;letter-spacing:-.01em;outline:none}
.q .sub{margin:0 0 14px;font-size:14px;color:var(--mu)}
.q .lb{margin-top:18px}
.q textarea{min-height:96px}
.q .chips button{font-size:15px}
.got2{margin:0 0 12px;padding:10px 12px;border-radius:12px;background:var(--cd);border:1px solid var(--ln);font-size:14px;white-space:pre-line;max-height:9.5em;overflow:auto}
.got2 b{display:block;font-weight:600;margin-bottom:2px}
.q input:not(.hp){display:block;width:100%;height:52px;padding:0 14px;border:1px solid var(--ln);border-radius:12px;background:var(--cd);font:inherit;font-size:16px;color:inherit}
.q input:focus{outline:2px solid var(--ac);outline-offset:1px}.q [aria-invalid="true"]{border-color:var(--er)}
.q .hint{margin:8px 0 0;font-size:13px;color:var(--mu)}
.q.ok{text-align:center;padding-top:18px}.q.ok .mk{display:grid;place-items:center;width:56px;height:56px;margin:0 auto;border-radius:50%;background:var(--ac);color:var(--acf);font-size:28px;font-weight:700}
.q.ok .ask{margin-top:14px;font-size:22px}.q.ok .nx{margin:0 auto 18px;max-width:22em;color:var(--fg);text-wrap:balance}
.sum{margin:0;padding:12px 14px;border-radius:12px;background:var(--cd);border:1px solid var(--ln);text-align:left;font-size:14px}
.sum div{display:flex;gap:12px;padding:4px 0}.sum dt{flex:none;width:6.5em;color:var(--mu)}.sum dd{margin:0;min-width:0;overflow-wrap:anywhere}
.cp[hidden]{display:none!important}.cp .lead{margin-top:16px;color:var(--fg);font-weight:600}
.go.sec{background:var(--cd);color:var(--fg);border:1px solid var(--ln)}.go{display:block;width:100%;min-height:56px;border:0;border-radius:14px;background:var(--ac);color:var(--acf);font-weight:700;font-size:17px;cursor:pointer;transition:filter .15s,transform .12s}
.go:hover{filter:brightness(1.08)}.go:active{transform:scale(.98)}.go:disabled{opacity:.7;cursor:progress}.go:focus-visible{outline:3px solid var(--ac);outline-offset:3px}
.fin{display:block;width:100%;min-height:56px;border:1px solid var(--ln);border-radius:14px;background:var(--cd);font-weight:700;font-size:17px;cursor:pointer}
.say.err{color:var(--er);text-align:left;font-size:14px}
.hp{position:absolute;top:0;left:0;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);opacity:0;pointer-events:none}
.fab{position:fixed;z-index:2147483000;right:max(16px,env(safe-area-inset-right,0px));bottom:calc(18px + env(safe-area-inset-bottom,0px) + var(--lift,0px) + var(--up,0px));
  display:flex;align-items:center;justify-content:center;gap:8px;height:56px;padding:0 20px 0 16px;border:0;border-radius:28px;background:var(--fb,var(--ac));color:var(--fbf,var(--acf));
  font-size:16px;font-weight:700;line-height:1;white-space:nowrap;cursor:pointer;box-shadow:0 10px 28px rgba(15,20,22,.22),0 2px 6px rgba(15,20,22,.12);
  transition:opacity .2s,transform .2s cubic-bezier(.2,.8,.2,1),padding .25s,gap .25s;-webkit-tap-highlight-color:transparent}
.fab svg{flex:none}.fab .fl{display:inline-block;max-width:8em;overflow:hidden;transition:max-width .25s,opacity .2s}
.fab.mini{width:56px;padding:0;gap:0}.fab.mini .fl{max-width:0;opacity:0}
.fab:hover{filter:brightness(1.07)}.fab:active{transform:scale(.96)}.fab:focus-visible{outline:3px solid var(--fbf,var(--acf));outline-offset:-6px;box-shadow:0 0 0 3px var(--fb,var(--ac))}
.fab.off{opacity:0;transform:translateY(14px) scale(.92);pointer-events:none}
.fab.gone{visibility:hidden}
@media (max-width:640px){.fab{height:52px;border-radius:26px;right:max(16px,env(safe-area-inset-right,0px));bottom:calc(16px + env(safe-area-inset-bottom,0px) + var(--lift,0px) + var(--up,0px));padding:0 18px 0 14px;font-size:15px}.fab.mini{width:52px;padding:0}}
:host([open]) .fab{opacity:0;pointer-events:none}
@media print{:host{display:none!important}}
@media (prefers-reduced-motion:reduce){.fab,.fab .fl,.bar i{transition:none}}
`;
  // (WO-499) answer routes for question 3 — label, keyboard and the example in the field
  const VIA = [
    { k: 'KakaoTalk', lab: 'KakaoTalk ID or phone number', ph: 'e.g. bigc123', type: 'text', im: 'text' },
    { k: 'Viber', lab: 'Viber number', ph: 'e.g. 0917 123 4567', type: 'tel', im: 'tel' },
    { k: 'Telegram', lab: 'Telegram username or phone number', ph: 'e.g. @bigc', type: 'text', im: 'text' },
    { k: 'Email', lab: 'Email address', ph: 'e.g. name@example.com', type: 'email', im: 'email' },
    { k: 'Call', lab: 'Phone number', ph: 'e.g. 0917 123 4567', type: 'tel', im: 'tel' },
  ];
  const WANTS3 = ['Price and steps', 'Custom draft design', 'Turn spreadsheets into a program', 'On-site visit', 'Something else'];
  const IN_HTML = `
    <section class="q" data-n="1" aria-labelledby="bc-q1"> <p class="ask" id="bc-q1" tabindex="-1">What kind of business do you run?</p> <p class="sub">Pick one and we’ll go to the next question.</p> <div class="chips" data-q="trade"></div> </section> <section class="q" data-n="2" aria-labelledby="bc-q2" hidden> <p class="ask" id="bc-q2" tabindex="-1">What would you like to do?</p> <p class="sub">Pick one, or write a line. Either works.</p> <div class="got2" hidden></div> <div class="chips" data-q="want"></div> <label class="lb" for="bc-w">Anything else? <small>optional</small></label> <textarea id="bc-w" maxlength="1500" rows="3" placeholder="e.g. We take orders on Messenger and lose track by closing time"></textarea> </section> <section class="q" data-n="3" aria-labelledby="bc-q3" hidden> <p class="ask" id="bc-q3" tabindex="-1">Where should we reply?</p> <p class="sub">We only contact you there.</p> <div class="chips" data-q="via"></div> <div class="fld" hidden> <label class="lb" for="bc-r"></label> <input id="bc-r" type="text" maxlength="120" aria-required="true" autocomplete="off"> </div> <input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"> </section> <section class="q ok" data-n="4" aria-labelledby="bc-q4" hidden> <div class="mk" aria-hidden="true">✓</div> <p class="ask" id="bc-q4" tabindex="-1">Got it</p> <p class="nx"></p> <dl class="sum"></dl> </section>`;

  const host = document.createElement('bigc-ask');
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>${CSS}${IN ? CSS_IN : ''}</style> <div class="scrim" part="scrim"></div> <aside class="sheet" role="dialog" aria-modal="true" aria-labelledby="bc-t" aria-hidden="true" inert> <div class="grab"><div class="hdl" aria-hidden="true"></div> <div class="hd">${IN ? '<button class="bk" type="button" aria-label="Previous question" hidden>‹</button><span class="tt"><h2 id="bc-t" tabindex="-1">Contact us</h2><span class="no" aria-hidden="true"></span></span>' : '<h2 id="bc-t" tabindex="-1">Contact us</h2>'}<button class="x" type="button" aria-label="Close">×</button></div>${IN ? '<div class="bar" aria-hidden="true"><i></i></div>' : ''}</div> <div class="bd">${IN ? IN_HTML + '<div class="cp" hidden>' : ''} <p class="lead">${IN ? 'It didn’t go through. Tap a messenger below and the same message is copied.' : 'Tap the app you use. The message below is copied too. Paste it and send.'}</p> <div class="got" hidden></div> <div class="pick"> <p class="lb">Business type</p><div class="chips" data-k="trade"></div> <p class="lb">What you want first</p><div class="chips" data-k="want"></div> </div> <label class="lb" for="bc-m">Message <small>${IN ? 'you can edit it' : 'you can edit it'}</small></label> <textarea id="bc-m" spellcheck="false" rows="5"></textarea> <div class="others" hidden><p class="lb"></p><div class="routes big"></div> <details class="more" hidden><summary></summary><div class="routes sm"></div></details></div> <a class="alt" href="${C.hub === './' ? '' : C.hub}bot/">Not sure where to start · <b>See the price first with 1-minute questions →</b></a> ${IN ? '</div><p class="fine">Only our team reads your message.</p>' : '<p class="fine">Only our team reads your message. Screens and amounts are examples. We set the price with you in the consultation.</p>'} </div> <div class="ft">${IN ? '<button class="go" type="button">Next</button><button class="fin" type="button" hidden>Close</button>' : ` <ol class="how" id="bc-how" aria-label="What happens when you tap"><li data-s="1"><b>1</b>Copy text</li><i></i><li data-s="2"><b>2</b><span class="n2"></span></li><i></i><li data-s="3"><b>3</b><span class="l">Paste and send</span><span class="s">Paste</span></li></ol> <a class="rt cta" role="button" aria-describedby="bc-how"></a>`} <p class="say" role="status" aria-live="polite"></p> </div> </aside> <div class="toast" role="status" aria-live="polite"></div>${IN && !DRAFT ? ` <button class="fab off gone" type="button" aria-haspopup="dialog" aria-label="Contact us">${svg('chat', 22)}<span class="fl" aria-hidden="true">Contact us</span></button>` : ''}`;
  const $ = (s) => root.querySelector(s);
  const sheet = $('.sheet'), ta = $('#bc-m'), toastEl = $('.toast'), bd = $('.bd'), ft = $('.ft'), say = $('.say');
  if (PAGE === 'bot' || PAGE === 'mes') $('.alt').hidden = true;  // WO-247 (318): a factory visitor gets no way out to the other trades

  // text box: as tall as its text (no inner scroll, no drag corner)
  const fit = () => { ta.style.height = 'auto'; ta.style.height = (ta.scrollHeight + 2) + 'px'; };
  let dirty = false;  // the customer typed in the box -> a chip only swaps its own line, never the whole text
  ta.addEventListener('input', () => { dirty = true; fit(); });
  const flash = () => { ta.classList.add('flash'); clearTimeout(flash.t); flash.t = setTimeout(() => ta.classList.remove('flash'), 700); };
  const LINE = { trade: 'Business type: ', want: 'What I want: ' };
  const setLine = (k) => {
    if (!dirty) { ta.value = compose(); fit(); flash(); return; }
    const ls = ta.value.split('\n'), lab = LINE[k], v = st[k], i = ls.findIndex((l) => l.startsWith(lab));
    if (i >= 0) { if (v) ls[i] = lab + v; else ls.splice(i, 1); }
    else if (v) {
      const after = k === 'trade' ? ['What I want:', 'Business name:', 'Best time to reach me:'] : ['Business name:', 'Best time to reach me:'];
      let j = ls.findIndex((l) => after.some((a) => l.startsWith(a))); if (j < 0) j = ls.length;
      ls.splice(j, 0, lab + v);
    }
    ta.value = ls.join('\n'); fit(); flash();
  };

  // chips
  const chipBox = (k, list) => {
    const box = $(`.chips[data-k="${k}"]`);
    box.innerHTML = list.map((t) => `<button type="button" aria-pressed="false">${t}</button>`).join('');
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      const on = b.getAttribute('aria-pressed') !== 'true';
      box.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', 'false'));
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      st[k] = on ? b.textContent : '';
      if (!st.text) setLine(k);
    });
  };
  chipBox('trade', TRADES); chipBox('want', WANTS);
  const syncChips = () => root.querySelectorAll('.chips[data-k]').forEach((box) => box.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.textContent === st[box.dataset.k] ? 'true' : 'false')));

  const compose = () => [
    'Hello. I saw the bigC company showroom and have a question.',
    st.trade && 'Business type: ' + st.trade,
    st.stage && 'Step I looked at: ' + st.stage + (st.price ? ' (' + st.price + ')' : ''),
    st.want && 'What I want: ' + st.want,
    'Business name: ',
    'Best time to reach me: ',
  ].filter(Boolean).join('\n');

  // routes
  const live = ORDER.filter((k) => C.contacts[k] && R[k].v(C.contacts[k]));
  const shown = C.preview ? ORDER.filter((k) => !(k === 'sms' && !touch)) : live;
  const hrefOf = (k) => {  // (WO-002) a live web route carries its real address in href (long-press / copy link work); the click still copies the text first
    const u = live.includes(k) ? String(R[k].href(C.contacts[k] || {}, '')) : '';
    return /^https:\/\//.test(u) ? u.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;') : '#';
  };
  const badge = (r) => r.b ? `<span class="bg" style="background:${r.c};color:${r.f || '#fff'}">${r.b}</span>` : `<span class="bg" style="background:var(--ln)">${svg(r.i, 18)}</span>`;
  const btn = (k) => {
    const r = R[k], x = C.contacts[k] || {}, ok = live.includes(k);
    const sub = !ok ? 'Link not ready' : r.call && !touch ? x.phone : r.fill ? 'Opens with the text filled in' : 'Opens after copying the text';
    return `<a class="rt" data-k="${k}" href="${hrefOf(k)}" role="button" ${ok ? '' : 'aria-disabled="true"'}>${badge(r)}<span class="tx"><span>${r.n}</span><small>${sub}</small></span></a>`;
  };
  // (WO-017) one main way out = one full-width button fixed at the bottom; any other ways go in a short list in the body
  const josa = (w) => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return c >= 0 && c <= 11171 && c % 28 && c % 28 !== 8 ? '' : ''; };
  const MAIN = IN ? '' : (live.find((k) => !R[k].call) || live[0] || '');
  const others = shown.filter((k) => k !== MAIN);
  const cta = $('.cta');
  let ctaIdle = '';
  if (cta) {
    if (!MAIN) ft.hidden = true;
    else {
      const r = R[MAIN];
      cta.dataset.k = MAIN; cta.setAttribute('href', hrefOf(MAIN).replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<'));
      cta.style.background = r.c || 'var(--ac)'; cta.style.color = r.b ? (r.f || '#fff') : 'var(--acf)';
      ctaIdle = `Send via ${r.n}${josa(r.n)}`;
      cta.innerHTML = `<span class="ic">${svg(MAIN === 'kakao' || r.b ? 'chat' : r.i, 24)}</span><span class="ct">${ctaIdle}</span>`;
      $('.n2').textContent = `${r.n} opened`;
      if (!r.copy) $('.how').hidden = true;  // fill / call routes: nothing to paste
    }
  }
  if (others.length) {
    $('.others').hidden = false;
    $('.others .lb').textContent = IN ? 'You can also send by messenger' : MAIN ? 'Send another way' : 'Send to';
    const TOP = others.length > 3 ? 2 : 3;
    $('.big').innerHTML = others.slice(0, TOP).map(btn).join('');
    const rest = others.slice(TOP);
    if (rest.length) { $('.more').hidden = false; $('.sm').innerHTML = rest.map(btn).join(''); $('summary').textContent = `${rest.length} other ways (${rest.map((k) => R[k].n).join(' · ')})`; }
  }
  if (others.length <= 0 && !IN) $('.lead').hidden = true;  // one way only: the 1-2-3 steps over the button say it

  let selfCopy = false;
  const copy = async (t) => {
    selfCopy = true;
    try { await navigator.clipboard.writeText(t); return true; }
    catch (_) { const ro = ta.readOnly; ta.readOnly = true; ta.select(); try { return document.execCommand('copy'); } catch (__) { return false; } finally { ta.readOnly = ro; } }
    finally { setTimeout(() => (selfCopy = false), 50); }
  };
  const toast = (m) => { toastEl.textContent = m; toastEl.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => toastEl.classList.remove('on'), 3600); };
  const go = (url) => { if (/^https?:/.test(url)) { const w = window.open(url, '_blank', 'noopener'); if (w === null) location.href = url; } else location.href = url; };

  // the main button's states: idle -> 「복사됨 ✓ … 여는 중」 -> 「… 다시 열기」 (back from the app) | copy blocked -> select the text, ask for a long press
  let phase = 'idle', phaseT = 0;
  const steps = (a, b, c) => root.querySelectorAll('.how li').forEach((li, i) => { li.className = [a, b, c][i] || ''; });
  const setPhase = (p) => {
    phase = p; clearTimeout(phaseT); if (!cta || !MAIN) return;
    const r = R[MAIN], ct = cta.querySelector('.ct');
    cta.classList.toggle('done', p !== 'idle'); say.classList.remove('warn'); ta.classList.remove('copyme');
    if (p === 'idle') { ct.textContent = ctaIdle; steps(); say.textContent = ''; }
    else if (p === 'opening') {
      ct.textContent = `Copied ✓ Opening ${r.n}…`; steps('ok', 'on'); say.textContent = '';
      phaseT = setTimeout(() => setPhase('back'), 2400);
    } else if (p === 'back') { ct.textContent = `Open ${r.n} again`; steps('ok', 'ok', 'on'); say.textContent = IN ? `Paste it into ${r.n} and send.` : `Paste it in the ${r.n} chat and send.`; }
    else if (p === 'manual') {
      ct.textContent = `Open ${r.n}`; steps('on'); say.classList.add('warn'); ta.classList.add('copyme');
      say.textContent = IN ? 'Copying is blocked here. Press and hold the text above, tap Copy, then tap the button below.' : 'Auto copy is blocked. Press and hold the text above, tap 「Copy」, then tap the button below.';
    }
  };
  addEventListener('visibilitychange', () => { if (!document.hidden && phase === 'opening') setPhase('back'); });

  root.addEventListener('keydown', (e) => { if (e.key === ' ' && e.target.matches && e.target.matches('a[role="button"]')) { e.preventDefault(); e.target.click(); } });
  root.addEventListener('click', async (e) => {
    const a = e.target.closest('.rt'); if (!a) return;
    e.preventDefault();
    const k = a.dataset.k, r = R[k], x = C.contacts[k];
    if (a.getAttribute('aria-disabled') === 'true') { toast(IN ? `${r.n} isn’t set up yet. Please pick another app.` : `The ${r.n} link is not ready yet. Please pick another way.`); return; }
    const t = ta.value.trim();
    if (r.call && !touch) { await copy(x.phone); toast((IN ? 'Phone number copied: ' : 'Phone number copied: ') + x.phone); return; }
    const url = r.href(x, t);
    if (a === cta && r.copy) {
      if (phase === 'manual') { copy(t); setPhase('back'); go(url); return; }  // the customer copied by hand
      const done = await copy(t);
      if (!done) {  // nothing copied: do not leave the page empty-handed — show the text selected (no keyboard) and wait for the next press
        setPhase('manual');
        ta.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
        ta.readOnly = true; ta.focus({ preventScroll: true }); ta.select();
        ta.addEventListener('blur', () => { ta.readOnly = false; }, { once: true });
        return;
      }
      setPhase('opening'); go(url); return;
    }
    const done = await copy(t);
    if (r.fill) toast(IN ? 'The app opens with your message filled in.' : 'The app opens with your message filled in.');
    else if (!r.call) toast(IN ? (done ? `Message copied. Paste it into ${r.n} and send.` : `Paste the message below into ${r.n}.`) : (done ? `Message copied. Paste it in the ${r.n} chat and send.` : `Paste the text below in the ${r.n} chat.`));
    go(url);
  });

  // ---------- (WO-001) 「바로 보내기」 -> intake Worker -> owner's Telegram. Any failure falls back to the copy routes below.
  // (WO-499) the same intake, asked as three questions one at a time. A failed send shows the copy routes (.cp) with the same text.
  let resetIn = () => {}, hold = () => {};
  if (IN) {
    const go = $('.go'), fin = $('.fin'), bk = $('.bk'), no = $('.hd .no'), barI = $('.bar i'), rIn = $('#bc-r'), hp = $('.hp'), w = $('#bc-w'), cp = $('.cp');
    const Q = [...root.querySelectorAll('.q')];
    const F = { n: 1, trade: '', want: '', note: '', via: '', reply: '' };
    const sayIn = (m, err) => { say.textContent = m; say.classList.toggle('err', !!err); };
    const pressed = (box, v) => box.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.textContent === v ? 'true' : 'false'));
    const chipsQ = (k, list, after) => {
      const box = $(`.chips[data-q="${k}"]`);
      box.innerHTML = list.map((t) => `<button type="button" aria-pressed="false">${t}</button>`).join('');
      box.addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b) return;
        F[k] = b.textContent; pressed(box, F[k]); sayIn(''); box.querySelectorAll('[aria-invalid]').forEach((x) => x.removeAttribute('aria-invalid')); after && after();
      });
      return box;
    };
    const viaOf = () => VIA.find((v) => v.k === F.via);
    const field = () => {  // question 3: the field follows the chosen route (label, keyboard, example)
      const v = viaOf(); $('.fld').hidden = !v; if (!v) return;
      $('.fld .lb').textContent = v.lab; rIn.type = v.type; rIn.inputMode = v.im; rIn.placeholder = v.ph;
      rIn.autocomplete = v.type === 'email' ? 'email' : v.type === 'tel' ? 'tel' : 'off';
    };
    const tB = chipsQ('trade', TRADES, () => setTimeout(() => F.n === 1 && step(2), 220));
    const wB = chipsQ('want', WANTS3);
    const vB = chipsQ('via', VIA.map((v) => v.k), () => { field(); rIn.removeAttribute('aria-invalid'); setTimeout(() => rIn.focus(), 30); });
    const josaIn = (x) => { const c = x.charCodeAt(x.length - 1) - 0xAC00; return c >= 0 && c <= 11171 && c % 28 && c % 28 !== 8 ? '' : ''; };
    const text = () => [  // what the owner reads under the card's first line (the Worker puts trade · want on top)
      'Hello. I saw the bigC company showroom and have a question.',
      F.trade && 'Business type: ' + F.trade,
      F.want && 'What I want: ' + F.want,
      F.note.trim() && 'Note: ' + F.note.trim(),
      st.text && 'Picked in the showroom:\n' + st.text.replace(/^(?:안녕하십니까|Hello)\.[^\n]*\n?/, '').trim(),
    ].filter(Boolean).join('\n');
    let tallest = 0;
    hold = () => {  // phones: the sheet never gets shorter between questions — up to its own cap (92dvh, or above the keyboard)
      if (!tallest || !matchMedia('(max-width:640px)').matches) { sheet.style.minHeight = ''; return; }
      const cap = parseFloat(getComputedStyle(sheet).maxHeight) || innerHeight;
      sheet.style.minHeight = Math.round(Math.min(tallest, cap)) + 'px';
    };
    const step = (n) => {
      go.classList.remove('sec');
      F.n = n; sayIn('');
      Q.forEach((q) => { q.hidden = +q.dataset.n !== n; });
      bk.hidden = n < 2 || n > 3; no.textContent = n <= 3 ? `${n} / 3` : '';
      barI.style.width = (Math.min(n, 3) / 3 * 100) + '%';
      go.hidden = n > 3; fin.hidden = n <= 3; go.disabled = false;
      go.textContent = n === 3 ? 'Send' : 'Next';
      bd.scrollTop = 0; edges();
      // the sheet keeps the height of its tallest question so far: its top edge does not jump between questions
      requestAnimationFrame(() => { const h = sheet.offsetHeight; if (h > tallest) tallest = h; hold(); });
      const h = root.querySelector(`.q[data-n="${n}"] .ask`);
      if (host.hasAttribute('open')) setTimeout(() => h.focus({ preventScroll: true }), 40);
    };
    const need = (m, el) => { sayIn(m, true); if (el) { el.setAttribute('aria-invalid', 'true'); el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'center' }); } };
    const check = () => {
      const r = rIn.value.trim(), d = digits(r);
      if (!F.via) return need('Pick where we should reply.', vB.querySelector('button')), false;
      if (!r) return need(`Please fill in: ${viaOf().lab}.`, rIn), false;
      if (F.via === 'Email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(r)) return need('Please check the email address. e.g. name@example.com', rIn), false;
      if ((F.via === 'Viber' || F.via === 'Call') && (d.length < 7 || d.length > 15)) return need('Please check the phone number. e.g. 0917 123 4567', rIn), false;
      if (r.length < 3) return need(`Please check: ${viaOf().lab}.`, rIn), false;
      rIn.setAttribute('aria-invalid', 'false'); F.reply = r; return true;
    };
    const send = async () => {
      if (go.disabled) return;
      const t = text();
      go.disabled = true; go.textContent = 'Sending…'; sayIn('');
      let ok = false;
      try {
        const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 15000);
        const r = await fetch(IN, { method: 'POST', headers: { 'content-type': 'application/json' }, signal: ctl.signal,
          body: JSON.stringify({ text: t, reply: `${F.via}: ${F.reply}`, from: st.from, trade: F.trade, stage: st.stage, price: st.price,
            want: F.want || (F.note.trim() ? '' : st.from), page: location.pathname, go: GO, website: hp.value }) });
        clearTimeout(tm);
        ok = r.ok && (await r.json().catch(() => ({}))).ok === true;
      } catch (_) {}
      go.disabled = false;
      if (ok) {
        $('.nx').textContent = `We read every message and will contact you at the details below.`;
        const row = (k, v) => (v ? `<div><dt>${k}</dt><dd></dd></div>` : '');
        const sum = $('.sum'); const rows = [['Business type', F.trade], ['What you want', F.want || F.note.trim() || st.from], ['Contact', `${F.via} · ${F.reply}`]].filter((x) => x[1]);
        sum.innerHTML = rows.map((x) => row(x[0], x[1])).join('');
        sum.querySelectorAll('dd').forEach((dd, i) => { dd.textContent = rows[i][1]; });
        cp.hidden = true; step(4); toastEl.classList.remove('on');
      } else {
        go.textContent = 'Send again'; go.classList.add('sec');
        Q.forEach((q) => { q.hidden = true; }); sayIn('');
        ta.value = t + '\nContact: ' + F.via + ' ' + F.reply; dirty = true; fit();
        $('.pick').hidden = true; $('.got').hidden = true; $('.alt').hidden = true; cp.hidden = false;
        requestAnimationFrame(() => { fit(); bd.scrollTop = 0; edges(); const h = sheet.offsetHeight; if (h > tallest) tallest = h; hold(); });  // the failure screen counts as a question: going back from it does not shrink the sheet
      }
    };
    go.addEventListener('click', () => {
      if (F.n === 1) { if (!F.trade) return need('Pick your business type.', tB.querySelector('button')); step(2); }
      else if (F.n === 2) { F.note = w.value; if (!F.want && !F.note.trim() && !st.text) return need('Pick one, or write a line.', wB.querySelector('button')); step(3); if (F.via) field(); }
      else if (F.n === 3) { if (check()) send(); }
    });
    bk.addEventListener('click', () => { if (F.n === 2) F.note = w.value; if (F.n > 1 && F.n <= 3) { cp.hidden = true; step(F.n - 1); } });
    w.addEventListener('input', () => { F.note = w.value; sayIn(''); });
    rIn.addEventListener('input', () => { rIn.removeAttribute('aria-invalid'); sayIn(''); });
    rIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); go.click(); } });
    fin.addEventListener('click', () => close());
    resetIn = () => {  // every open starts at question 1; what the page knows (trade, the copied text) is already filled in
      F.trade = TRADES.includes(st.trade) ? st.trade : ''; F.want = ''; F.note = ''; w.value = '';
      pressed(tB, F.trade); pressed(wB, ''); pressed(vB, F.via); field();
      const g = $('.got2'); g.hidden = !st.text;
      if (st.text) { g.innerHTML = '<b></b><span></span>'; g.firstChild.textContent = (st.from || 'What you picked in the showroom') + ' — goes with your message'; g.lastChild.textContent = st.text.replace(/^(?:안녕하십니까|Hello)\.[^\n]*\n?/, '').trim(); }
      cp.hidden = true; tallest = 0; sheet.style.minHeight = ''; step(1);
    };
  }

  // (WO-085) phone in 「PC 화면」 (devview: html.dv-pc + viewport width=1280): open the sheet at the phone's own width,
  // then put the 1280 viewport and the scroll position back on close.
  let pcWas = null;
  const vpMeta = () => document.querySelector('meta[name=viewport]');
  const pcOff = () => {
    const h = document.documentElement, m = vpMeta();
    if (pcWas || !m || !h.classList.contains('dv-pc')) return;
    pcWas = { vp: m.getAttribute('content'), y: scrollY, x: scrollX };
    h.classList.remove('dv-pc');
    m.setAttribute('content', 'width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover');
  };
  const pcOn = () => {
    if (!pcWas) return;
    const w = pcWas; pcWas = null;
    document.documentElement.classList.add('dv-pc');
    const m = vpMeta(); if (m) m.setAttribute('content', w.vp);
    const back = () => scrollTo(w.x, w.y);
    back(); requestAnimationFrame(() => requestAnimationFrame(back)); setTimeout(back, 350);
  };

  // open / close
  let last = null;
  const open = (o = {}) => {
    Object.assign(st, { stage: '', price: '', text: '', from: '' }, o);
    if (o.trade) st.trade = o.trade;
    resetIn();
    const got = $('.got'), pick = $('.pick');
    if (st.text) {
      ta.value = st.text; pick.hidden = true; got.hidden = false;
      got.innerHTML = IN ? `<i>✓</i><span><b>${st.from || 'Your choices'}</b> added to the message.</span>` : `<i>✓</i><span><b>${st.from || 'Your choices'}</b> added to the message.</span>`;
    } else { pick.hidden = false; got.hidden = true; syncChips(); ta.value = compose(); }
    dirty = false; ta.readOnly = false; setPhase('idle'); bd.scrollTop = 0;
    last = document.activeElement === host ? root.activeElement : document.activeElement;  // our own button lives in the shadow: keep it, not the host
    sheet.removeAttribute('inert');
    pcOff();
    host.setAttribute('open', ''); sheet.setAttribute('aria-hidden', 'false');
    document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(() => { fit(); edges(); kb(); });
    setTimeout(() => $('#bc-t').focus({ preventScroll: true }), 60);  // the title, not the × (no ring on a phone tap); Tab goes on to ×
  };
  const close = () => {
    host.removeAttribute('open'); sheet.setAttribute('aria-hidden', 'true'); sheet.setAttribute('inert', '');
    sheet.style.transform = ''; sheet.style.transition = ''; $('.scrim').style.opacity = '';
    document.documentElement.style.overflow = '';
    const wasPc = !!pcWas; pcOn();
    if (last && last.classList && last.classList.contains('fab')) last.classList.remove('off', 'gone');  // back to the button that opened it, seen and focusable
    if (last && last.focus) { if (wasPc) last.focus({ preventScroll: true }); else last.focus(); }
  };
  $('.x').addEventListener('click', close);
  $('.scrim').addEventListener('click', close);

  // (WO-017) header / footer shadows show where the body is cut off
  const edges = () => {
    $('.grab').classList.toggle('sh', bd.scrollTop > 2);
    ft.classList.toggle('sh', bd.scrollHeight - bd.clientHeight - bd.scrollTop > 2);
  };
  bd.addEventListener('scroll', edges, { passive: true });
  addEventListener('resize', () => { if (host.hasAttribute('open')) { fit(); edges(); } });

  // (WO-017) phone keyboard: keep the sheet (and its bottom button) above it
  const phone = matchMedia('(max-width:640px)');
  const vv = window.visualViewport;
  const kb = () => {
    if (!vv || !phone.matches || !host.hasAttribute('open')) { sheet.style.bottom = ''; sheet.style.maxHeight = ''; hold(); return; }
    const k = Math.max(0, Math.round(innerHeight - vv.height - vv.offsetTop));
    sheet.style.bottom = k > 40 ? k + 'px' : '';
    sheet.style.maxHeight = k > 40 ? Math.round(vv.height - 8) + 'px' : '';
    $('.how') && ($('.how').style.display = k > 40 ? 'none' : '');  // room for the text while typing
    hold();
    const f = root.activeElement;  // keep the field being typed in on screen
    if (k > 40 && f && f.matches('textarea,input') && bd.contains(f)) requestAnimationFrame(() => f.scrollIntoView({ block: 'nearest' }));
    edges();
  };
  if (vv) { vv.addEventListener('resize', kb); vv.addEventListener('scroll', kb); }

  // (WO-017) phone: drag the handle / header down to close
  const grab = $('.grab');
  let drag = null;
  grab.addEventListener('pointerdown', (e) => {
    if (!phone.matches || e.button > 0 || e.target.closest('.x')) return;
    drag = { y: e.clientY, t: e.timeStamp, dy: 0, id: e.pointerId };
    try { grab.setPointerCapture(e.pointerId); } catch (_) {}
    sheet.style.transition = 'none';
  });
  grab.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    drag.dy = Math.max(0, e.clientY - drag.y);
    sheet.style.transform = drag.dy ? `translateY(${drag.dy}px)` : '';
    $('.scrim').style.opacity = String(Math.max(0, 1 - drag.dy / (sheet.offsetHeight || 1)));
  });
  const drop = (e) => {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    const { dy, t } = drag, v = dy / Math.max(1, (e ? e.timeStamp : t) - t); drag = null;
    sheet.style.transition = ''; $('.scrim').style.opacity = '';
    if (dy > 110 || (dy > 40 && v > 0.6)) close(); else sheet.style.transform = '';
  };
  grab.addEventListener('pointerup', drop); grab.addEventListener('pointercancel', drop);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && host.hasAttribute('open')) close(); });
  sheet.addEventListener('keydown', (e) => { // keep Tab inside the sheet
    if (e.key !== 'Tab') return;
    const f = [...sheet.querySelectorAll('button,a,textarea,summary,input:not(.hp)')].filter((n) => !n.closest('[hidden]') && n.offsetParent !== null);
    if (!f.length) return;
    const i = f.indexOf(root.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  });

  // ---------- catch the page's own copy (approved drafts, bot, MES) and continue into the sheet
  const FROM = { bot: '1-minute question result', mes: 'Your check-up choices' };
  // only right after the customer presses the page's own copy button — never for text they select and copy themselves
  let copyBtnAt = 0;
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('#copy,#f-copy,[data-copy],button');
    if (b && (b.matches('#copy,#f-copy,[data-copy]') || /복사|문의하기/.test(b.textContent || ''))) copyBtnAt = Date.now();
  }, true);
  const caught = (t) => {
    if (selfCopy || !t || t.trim().length < 12 || Date.now() - copyBtnAt > 2000) return;
    setTimeout(() => open({ text: t.trim(), from: FROM[PAGE] || 'Your steps and preferences' }), 700);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    const orig = navigator.clipboard.writeText.bind(navigator.clipboard);
    try { navigator.clipboard.writeText = (t) => { caught(t); return orig(t); }; } catch (_) {}
  }
  document.addEventListener('copy', () => { if (!selfCopy) caught(String(getSelection() || '')); });

  // ---------- the drafts' 「bigC company」 brand text becomes a way back to the hub
  // (keep the element as it is — swapping it for <a> changed the drafts' header layout)
  if (PAGE !== 'hub') document.querySelectorAll('.brand').forEach((b) => {
    if (b.closest('a')) return;
    const go = () => { location.href = C.hub; };
    b.setAttribute('role', 'link'); b.tabIndex = 0; b.title = 'All business types'; b.style.cursor = 'pointer';
    b.addEventListener('click', go);
    b.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
  });

  // ---------- (WO-499) the floating button: pill at the top, round once scrolled, out of the way of anything it would cover
  const fab = $('.fab');
  if (IN) {
    // the header 「문의하기」 (and the phone menu's) open this same sheet — some pages sent it to the first page's #ask section,
    // so a visitor met two different ways to ask. Links the page wires itself (data-ask · data-k) are left to the page.
    document.addEventListener('click', (e) => {
      const a = e.target.closest && e.target.closest('a[href$="#ask"]');
      if (!a || a.hasAttribute('data-ask') || a.hasAttribute('data-k') || !a.closest('header, nav') || e.defaultPrevented) return;
      if (e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;  // open in a new tab as asked
      e.preventDefault(); open({ trade: TRADE });
    });
  }
  if (fab) {
    fab.addEventListener('click', () => open({ trade: TRADE }));
    // the page's own accent (the header 「문의하기」 button), so the page keeps one accent colour; ours when it reads poorly
    const lum = (c) => { const m = String(c).match(/[\d.]+/g); if (!m || m.length < 3 || (m[3] !== undefined && +m[3] < 0.9)) return -1;
      const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(+m[0]) + 0.7152 * f(+m[1]) + 0.0722 * f(+m[2]); };
    const paint = () => {
      for (const k of ['--fb', '--fbf', '--ac', '--acf']) host.style.removeProperty(k);
      for (const sel of ['header .hbtn', 'header a.cta', 'a.btn.fill', 'header a[href$="#ask"]']) {  // the first filled one wins
        const b = document.querySelector(sel); if (!b) continue;
        const cs = getComputedStyle(b), bg = lum(cs.backgroundColor), fg = lum(cs.color);
        if (bg < 0) continue;
        const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        // keep the page's accent; when its own label colour reads poorly on it (a light blue with white), use near-black or white instead
        let ink = cs.color;
        if (fg < 0 || ratio(bg, fg) < 4.5) { const dk = ratio(bg, lum('rgb(16,18,22)')), lt = ratio(bg, 1); if (Math.max(dk, lt) < 4.5) continue; ink = dk >= lt ? 'rgb(16,18,22)' : '#fff'; }
        // the sheet takes the same accent, so the page, the button and the sheet show one accent colour
        host.style.setProperty('--fb', cs.backgroundColor); host.style.setProperty('--fbf', ink);
        host.style.setProperty('--ac', cs.backgroundColor); host.style.setProperty('--acf', ink);
        return;
      }
    };
    // what it must never sit on: links, buttons, fields, table cells, media, and the glyphs of any line of text
    const HIT = 'a,button,input,select,textarea,label,summary,[role=button],[role=link],td,th,video,iframe,canvas';
    const caret = (x, y) => {
      if (document.caretRangeFromPoint) { const r = document.caretRangeFromPoint(x, y); return r && { n: r.startContainer, o: r.startOffset }; }
      if (document.caretPositionFromPoint) { const p = document.caretPositionFromPoint(x, y); return p && { n: p.offsetNode, o: p.offset }; }
      return null;
    };
    const onText = (x, y) => {
      const c = caret(x, y); if (!c || !c.n || c.n.nodeType !== 3) return false;
      const s = c.n.data, rg = document.createRange();
      for (const o of [c.o - 1, c.o]) {
        if (o < 0 || o >= s.length || /\s/.test(s[o])) continue;
        rg.setStart(c.n, o); rg.setEnd(c.n, o + 1);
        for (const q of rg.getClientRects()) if (x >= q.left - 3 && x <= q.right + 3 && y >= q.top - 2 && y <= q.bottom + 2) return true;
      }
      return false;
    };
    // a dense grid (every 7px across, every 6px down, 4px margin) finds what is under the button; containers it lands on
    // (a row of chips, a card) are then searched for any link, button or line of text whose box reaches into ours
    const covers = (L, T, W, H) => {
      const bx = { l: L - 4, t: T - 4, r: L + W + 4, b: T + H + 4 };
      const into = (q) => q.width > 0 && q.height > 0 && q.right > bx.l && q.left < bx.r && q.bottom > bx.t && q.top < bx.b;
      const seen = (el) => { const c = getComputedStyle(el); return c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > 0.05; };
      const boxes = new Set();
      for (let x = bx.l; x <= bx.r; x += 7) for (let y = bx.t; y <= bx.b; y += 6) {
        if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue;
        const el = document.elementFromPoint(x, y);
        if (!el || el === host || el === document.documentElement || el === document.body) continue;
        if (el.closest(HIT)) return true;
        if (onText(x, y)) return true;
        boxes.add(el);
      }
      const rg = document.createRange();
      for (const c of boxes) {
        if (c.getElementsByTagName('*').length > 300) continue;  // a whole section: the grid already looked at it point by point
        for (const d of c.querySelectorAll(HIT)) if (into(d.getBoundingClientRect()) && seen(d)) return true;
        const w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.data.trim() ? 1 : 2) });
        for (let n; (n = w.nextNode());) {
          if (!n.parentElement || !seen(n.parentElement)) continue;
          rg.selectNodeContents(n);
          for (const q of rg.getClientRects()) if (into(q)) {
            // a line box can be wider than its glyphs: look at the glyphs themselves
            for (let i = 0; i < n.data.length; i++) { if (/\s/.test(n.data[i])) continue; rg.setStart(n, i); rg.setEnd(n, i + 1); if (into(rg.getBoundingClientRect())) return true; }
            break;
          }
        }
      }
      return false;
    };
    // bottom bars the page fixes to the screen (a phone action bar): sit above them instead of on them
    let bars = [];
    const findBars = () => { bars = [...document.querySelectorAll('body *')].filter((e) => { if (e === host) return false; const p = getComputedStyle(e).position; return p === 'fixed' || p === 'sticky'; }); };
    const lift = () => {
      let h = 0;
      for (const e of bars) {
        const cs = getComputedStyle(e);
        if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity < 0.05) continue;
        const r = e.getBoundingClientRect();
        if (r.height > 4 && r.height < innerHeight * 0.4 && r.bottom >= innerHeight - 2 && r.top < innerHeight && r.width >= innerWidth * 0.5) h = Math.max(h, innerHeight - r.top);
      }
      host.style.setProperty('--lift', h ? Math.round(h + 4) + 'px' : '0px');
    };
    let lastY = scrollY, idle = 0, moving = false, shown = false;
    const place = () => {
      if (host.hasAttribute('open')) return;
      if (root.activeElement === fab && !moving && !fab.classList.contains('off')) return;  // a keyboard user is on it (e.g. back from the sheet): it stays put
      lift();
      const cs = getComputedStyle(fab), tall = parseFloat(cs.height) || 52, right = parseFloat(cs.right) || 16;
      const bottom = innerHeight - (parseFloat(cs.bottom) || 16) + (parseFloat(host.style.getPropertyValue('--up')) || 0);  // its lower edge at no raise, transform aside
      const pillW = 22 + 8 + fab.querySelector('.fl').scrollWidth + (innerWidth <= 640 ? 32 : 36), miniW = tall;
      fab.style.pointerEvents = 'none';
      const top = scrollY < innerHeight * 0.6;
      // phones: when its corner is taken, try 56px higher, up to 336px, before hiding (PC keeps its corner)
      const ups = innerWidth <= 640 ? [0, 56, 112, 168, 224, 280, 336] : [0];
      let mode = 'off', up = 0;
      if (!moving) {
        for (const u of top ? ups.slice(0, 2) : []) if (!covers(innerWidth - right - pillW, bottom - tall - u, pillW, tall)) { mode = 'pill'; up = u; break; }
        if (mode === 'off') for (const u of ups) if (!covers(innerWidth - right - miniW, bottom - tall - u, miniW, tall)) { mode = 'mini'; up = u; break; }
      }
      host.style.setProperty('--up', up + 'px');
      fab.style.pointerEvents = '';
      fab.classList.toggle('mini', mode === 'mini');
      fab.classList.toggle('off', mode === 'off');
      if (mode !== 'off') { fab.classList.remove('gone'); shown = true; }
      fab.dataset.mode = mode;  // read by the WO-499 checks
    };
    // text that fades or slides in when it comes into view is not hit-testable yet at the first look: look again shortly after
    let again = [];
    const later = () => { again.forEach(clearTimeout); again = []; };
    // after a scroll stops: first look at 450ms (it stays hidden until the page's own reveal animations are done), again at 900ms
    // while the page's own reveal animations run (text sliding or fading in), the spot is not known yet: a hidden button
    // waits for them (up to ~2s) and then appears once, already in its final spot — it never shows over text and then moves
    const busy = () => { try { return document.getAnimations().some((a) => { const t = a.effect && a.effect.target; if (!t || t === host || (t.getRootNode && t.getRootNode() === root)) return false;
      const c = a.effect.getComputedTiming(); return a.playState === 'running' && isFinite(c.endTime) && c.endTime < 4000 && (c.progress === null || c.progress < 1); }); } catch (_) { return false; } };
    const settle = (now) => {
      later();
      let waited = 0;
      const look = () => {
        moving = false;
        if (fab.classList.contains('off') && busy() && waited < 2000) { waited += 250; again.push(setTimeout(look, 250)); return; }
        place();
      };
      if (now === true) look();
      again = [now === true ? null : 450, 900].filter((ms) => ms !== null).map((ms) => setTimeout(look, ms));
    };
    addEventListener('scroll', () => {
      const y = scrollY, down = y > lastY + 2; lastY = y;
      if (down && shown) { moving = true; fab.classList.add('off'); fab.dataset.mode = 'off'; }
      later(); clearTimeout(idle); idle = setTimeout(settle, 180);
    }, { passive: true });
    addEventListener('resize', () => { clearTimeout(idle); idle = setTimeout(() => { findBars(); settle(); }, 200); });
    fab.addEventListener('transitionend', () => { if (fab.classList.contains('off')) fab.classList.add('gone'); else fab.classList.remove('gone'); });
    // content that animates or loads in after the button settled (cards sliding in, lazy pictures) is caught by a light re-check
    const recheck = () => { if (!document.hidden && !moving && shown && !host.hasAttribute('open') && !(fab.classList.contains('off') && busy())) place(); };
    setInterval(recheck, 1500);
    // demos on the page that change by themselves (auto-playing cards, tabs) move things under the button: look again on change
    let mo = 0;
    try { new MutationObserver((list) => { if (mo || list.every((m) => m.target === host)) return; mo = setTimeout(() => { mo = 0; recheck(); }, 250); })
      .observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class', 'style', 'hidden', 'open'] }); } catch (_) {}
    const start = () => { paint(); findBars(); settle(true); };
    // the page's own light / dark switch changes the accent: follow it
    try { new MutationObserver(() => setTimeout(paint, 60)).observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme', 'style'] }); } catch (_) {}
    if (document.readyState === 'complete') setTimeout(start, 300); else addEventListener('load', () => setTimeout(start, 300));
    window.bigcFab = { place: settle, bars: findBars };
  }

  window.bigcAsk = { open, close };
  // the sheet speaks in the page's own typeface (the page's @font-face reaches inside; ours stays as the fallback)
  const mount = () => { document.body.appendChild(host); try { const ff = getComputedStyle(document.body).fontFamily; if (ff) host.style.fontFamily = ff; } catch (_) {} };
  document.body ? mount() : addEventListener('DOMContentLoaded', mount);
})();
