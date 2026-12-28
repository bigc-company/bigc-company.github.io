/* made by frame.py from site.js: do not edit */
/* Bigclab showroom shell (WO-729): theme, menu, rise-in, before/after, tabs, picture viewer, bids, request form. No dependencies. */
(() => {
  const root = document.documentElement, IN = '.k-sh ', $ = (s, r) => (r ? r.querySelector(s) : document.querySelector(IN + s)), $$ = (s, r) => [...(r ? r.querySelectorAll(s) : document.querySelectorAll(IN + s))];
  const KAKAO = 'https://open.kakao.com/o/sb4IQUYi', LIVE = 'https://bigclab.com';
  const q = new URLSearchParams(location.search);

  /* theme: device setting until the visitor picks one */
  const saved = () => { try { const t = localStorage.getItem('bigc-theme'); return t === 'dark' || t === 'light' ? t : null; } catch (e) { return null; } };
  const EN = document.documentElement.lang === 'en', one = !$('.th');   /* one: a page drawn for light only */
  const set = (t) => { if (one) t = 'light'; root.dataset.theme = t; $$('.th').forEach((b) => b.setAttribute('aria-label', t === 'dark' ? (EN ? 'Switch to light mode' : '밝은 화면으로 바꾸기') : (EN ? 'Switch to dark mode' : '어두운 화면으로 바꾸기'))); };
  set(saved() || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light'));
  $$('.th').forEach((b) => b.addEventListener('click', () => { const t = root.dataset.theme === 'dark' ? 'light' : 'dark'; set(t); try { localStorage.setItem('bigc-theme', t); localStorage.setItem('int-theme', t); } catch (e) {} dispatchEvent(new Event('i-theme')); }));
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change', (e) => { if (!saved()) set(e.matches ? 'dark' : 'light'); });

  /* English link: hidden only for a Korean browser in the Seoul time zone (369) */
  let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {}
  if (!(/^ko/i.test(navigator.language) && tz === 'Asia/Seoul')) $$('[data-en]').forEach((a) => { a.hidden = false; });

  /* menu: one panel, four groups. Click / Enter opens, arrow down goes in, Esc closes and gives the focus back */
  const hd = $('.hd0'), pan = $('#menu'), bg = $('.bg'), trig = $$('.hd0 nav a[data-g]'), dim = $('.dim');
  let last = null;
  const phone = () => getComputedStyle(bg).display !== 'none';
  function open(t) {
    last = t; hd.classList.add('open'); dim.classList.add('on');
    trig.forEach((a) => a.setAttribute('aria-expanded', String(a === t)));
    bg.setAttribute('aria-expanded', String(t === bg)); bg.setAttribute('aria-label', t === bg ? (EN ? 'Close menu' : '메뉴 닫기') : (EN ? 'Open menu' : '메뉴 열기'));
    $$('.pan .col').forEach((c) => c.classList.toggle('on', c.dataset.g === t.dataset.g));
    if (phone()) document.body.classList.add('k-lock');
  }
  function close(back) {
    if (!hd.classList.contains('open')) return;
    hd.classList.remove('open'); dim.classList.remove('on'); document.body.classList.remove('k-lock');
    trig.concat(bg).forEach((a) => a.setAttribute('aria-expanded', 'false')); bg.setAttribute('aria-label', (EN ? 'Open menu' : '메뉴 열기'));
    if (back && last) last.focus();
  }
  const toggle = (t) => (t.getAttribute('aria-expanded') === 'true' ? close() : open(t));
  trig.forEach((a, i) => {
    a.setAttribute('role', 'button'); a.setAttribute('aria-expanded', 'false'); a.setAttribute('aria-controls', 'menu');
    a.addEventListener('click', (e) => { e.preventDefault(); toggle(a); });
    a.addEventListener('keydown', (e) => {
      if (e.key === ' ') { e.preventDefault(); toggle(a); }
      if (e.key === 'ArrowDown') { e.preventDefault(); open(a); $(`.pan [data-g="${a.dataset.g}"] a`).focus(); }
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const n = trig[(i + (e.key === 'ArrowRight' ? 1 : trig.length - 1)) % trig.length]; n.focus(); if (hd.classList.contains('open')) open(n); }
    });
  });
  pan.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const l = $$('a', pan).filter((x) => x.offsetParent), i = l.indexOf(document.activeElement); if (i < 0) return;
    e.preventDefault(); l[(i + (e.key === 'ArrowDown' ? 1 : l.length - 1)) % l.length].focus();
  });
  bg.addEventListener('click', () => toggle(bg));
  dim.addEventListener('click', () => close());
  pan.addEventListener('click', (e) => { if (e.target.closest('a')) close(); });
  hd.addEventListener('focusout', (e) => { if (e.relatedTarget && !hd.contains(e.relatedTarget)) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(true); });
  let vw = innerWidth; addEventListener('resize', () => { if (innerWidth !== vw) { vw = innerWidth; close(); } });   // a phone's address bar changes the height only: the menu stays open

  const quiet = () => { const h = document.querySelector('bigc-ask'), r = h && h.shadowRoot; if (r && !r.getElementById('k735')) { const s = document.createElement('style'); s.id = 'k735'; s.textContent = '.fab{display:none!important}'; r.appendChild(s); } };
  addEventListener('DOMContentLoaded', quiet); addEventListener('load', quiet);
})();
