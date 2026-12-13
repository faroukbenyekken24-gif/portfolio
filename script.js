/* =====================================================================
   script.js — core behaviour (theme, menu, scroll effects, toasts, form)
   Other modules live in js/ and share the global FD object.
   Plain scripts (no ES modules) so the site also works from file://.
   ===================================================================== */
window.FD = window.FD || {};
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const T = (k, v) => (FD.t ? FD.t(k, v) : k);
  FD.reduced = () => reduce.matches;

  /* ---------- Toasts (إشعارات) ---------- */
  FD.toast = function (msg, type) {
    const box = $('toasts'); if (!box) return;
    const el = document.createElement('div');
    el.className = 'toast' + (type === 'bad' ? ' bad' : '');
    el.innerHTML = '<svg class="i" aria-hidden="true"><use href="#' + (type === 'bad' ? 'i-info' : 'i-check') + '"/></svg><span></span>';
    el.lastChild.textContent = msg;
    box.appendChild(el);
    while (box.children.length > 3) box.firstChild.remove();
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, 4200);
  };

  /* ---------- Theme: dark / light (saved in localStorage) ---------- */
  const root = document.documentElement, tb = $('theme');
  FD.theme = () => root.getAttribute('data-theme');
  FD.setTheme = function (x, silent) {
    root.setAttribute('data-theme', x);
    try { localStorage.setItem('t2', x); } catch (e) {}
    if (tb) tb.setAttribute('aria-pressed', x === 'light');
    if (!silent) document.dispatchEvent(new CustomEvent('fd:theme', { detail: x }));
  };
  FD.toggleTheme = () => FD.setTheme(FD.theme() === 'dark' ? 'light' : 'dark');
  if (tb) { FD.setTheme(FD.theme() || 'dark', true); tb.addEventListener('click', FD.toggleTheme); }

  /* ---------- Keyboard hint (Ctrl vs ⌘) ---------- */
  if (/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) {
    document.querySelectorAll('.kbd-mod').forEach((k) => (k.textContent = '⌘'));
    const h = $('kbd-hint'); if (h) h.textContent = '⌘ K';
  }

  /* ---------- Mobile navigation ---------- */
  const nav = $('mainnav'), menu = $('menu');
  if (nav && menu) {
    const setOpen = (o, focusBtn) => {
      nav.classList.toggle('open', o);
      menu.setAttribute('aria-expanded', o);
      menu.setAttribute('aria-label', T(o ? 'ui.menuclose' : 'ui.menu'));
      menu.querySelector('use').setAttribute('href', o ? '#i-close' : '#i-menu');
      if (!o && focusBtn) menu.focus();
    };
    menu.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) setOpen(false, true); });
    document.addEventListener('click', (e) => { if (nav.classList.contains('open') && !e.target.closest('header')) setOpen(false); });
    matchMedia('(min-width:1021px)').addEventListener('change', (m) => { if (m.matches) setOpen(false); });
    document.addEventListener('fd:lang', () => setOpen(nav.classList.contains('open')));
  }

  /* ---------- Active section indicator ---------- */
  if (nav && 'IntersectionObserver' in window) {
    const links = [].slice.call(nav.querySelectorAll('a[href^="#"]'));
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => { const on = a.getAttribute('href') === '#' + e.target.id; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
    }), { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach((s) => io.observe(s));
  }

  /* ---------- Scroll progress bar + back-to-top ring ---------- */
  const bar = $('bar'), top = $('to-top'), ring = top && top.querySelector('.ring');
  let tick = false;
  function onScroll() {
    tick = false;
    const h = document.documentElement.scrollHeight - innerHeight, p = h > 0 ? Math.min(1, scrollY / h) : 0;
    if (bar) bar.style.transform = 'scaleX(' + p + ')';
    if (top) { top.classList.toggle('show', scrollY > 700); top.style.setProperty('--sp', (p * 100).toFixed(1)); }
  }
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll); onScroll();
  if (top) top.addEventListener('click', () => {
    scrollTo({ top: 0, behavior: FD.reduced() ? 'auto' : 'smooth' });
    const m = $('main'); if (m) setTimeout(() => m.focus({ preventScroll: true }), FD.reduced() ? 0 : 450);
  });

  /* ---------- Soft spotlight on toolkit cards ---------- */
  document.querySelectorAll('.tk').forEach((c) => c.addEventListener('pointermove', (e) => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px');
  }));

  /* ---------- Contact form (Web3Forms) with inline feedback ---------- */
  const f = $('f');
  if (f) {
    const note = $('note'), btn = f.querySelector('button[type=submit]'), lbl = btn.querySelector('span');
    const F = { n: $('f-n'), e: $('f-e'), m: $('f-m') };
    const rules = {
      n: (v) => (v.trim() ? '' : T('ct.err.name')),
      e: (v) => (/^\S+@\S+\.\S+$/.test(v.trim()) ? '' : T('ct.err.email')),
      m: (v) => (v.trim() ? '' : T('ct.err.msg'))
    };
    function check(k) {
      const msg = rules[k](F[k].value), er = $('err-' + k);
      er.textContent = msg; er.hidden = !msg;
      msg ? F[k].setAttribute('aria-invalid', 'true') : F[k].removeAttribute('aria-invalid');
      return !msg;
    }
    Object.keys(F).forEach((k) => {
      F[k].addEventListener('blur', () => { if (F[k].value) check(k); });
      F[k].addEventListener('input', () => { if (F[k].getAttribute('aria-invalid')) check(k); });
    });
    const say = (t, bad) => { note.textContent = t; note.classList.toggle('bad', !!bad); };
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const ok = Object.keys(F).map(check).every(Boolean);
      if (!ok) {
        say(T('ct.err.fix'), true);
        FD.toast(T('ct.err.fix'), 'bad');
        const first = Object.keys(F).find((k) => F[k].getAttribute('aria-invalid')); F[first].focus();
        return;
      }
      const d = new FormData(f);
      if (d.get('botcheck')) return;
      btn.disabled = true; f.setAttribute('aria-busy', 'true'); lbl.textContent = T('ct.sending'); say('');
      fetch('https://api.web3forms.com/submit', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: '00f40e7a-4ddd-4d38-878b-6cd6cd58d9ac', subject: 'New message from ' + d.get('n') + ' (portfolio)', from_name: 'Portfolio website', name: d.get('n'), email: d.get('e'), message: d.get('m'), botcheck: '' })
      }).then((r) => r.json()).then((j) => {
        if (!j.success) throw new Error(j.message || 'error');
        const m = T('ct.ok', { name: d.get('n') }); say(m); FD.toast(m); f.reset();
      }).catch(() => { const m = T('ct.fail'); say(m, true); FD.toast(m, 'bad'); })
        .then(() => { btn.disabled = false; f.removeAttribute('aria-busy'); lbl.textContent = T('ct.send'); });
    });
  }
})();
