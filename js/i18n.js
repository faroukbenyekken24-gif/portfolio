/* =====================================================================
   js/i18n.js — language system (English · Français · العربية)
   - English text is read from the page itself (data-i18n / data-i18n-attr).
   - French and Arabic dictionaries are hand-written in js/lang/*.js.
   - No machine translation at runtime. Arabic switches dir="rtl".
   ===================================================================== */
window.FD = window.FD || {};
(function () {
  'use strict';
  const D = { en: {}, fr: {}, ar: {} }, orig = new WeakMap(), origA = new WeakMap();
  let lang = document.documentElement.lang || 'en';
  FD.dict = D;
  FD.lang = () => lang;
  FD.addLang = (l, o) => Object.assign(D[l], o);

  /* English strings that are not in the HTML (messages, terminal, palette…) */
  Object.assign(D.en, {
    'ui.menuclose': 'Close menu',
    'ct.err.name': 'Please enter your name.',
    'ct.err.email': 'Please enter a valid email address.',
    'ct.err.msg': 'Please write a message.',
    'ct.err.fix': 'Please check the highlighted fields.',
    'ct.sending': 'Sending…',
    'ct.ok': 'Thank you, {name}! Your message was sent.',
    'ct.fail': 'Sorry, the message could not be sent. Please email me directly at faroukbenyekken24@gmail.com.',
    'pal.g.nav': 'Go to', 'pal.g.proj': 'Projects', 'pal.g.act': 'Actions', 'pal.g.links': 'Links',
    'pal.cv': 'Open my CV', 'pal.term': 'Open the terminal',
    'pal.theme.light': 'Switch to light theme', 'pal.theme.dark': 'Switch to dark theme',
    'pal.lang': 'Language: {l}', 'pal.email': 'Copy my email address',
    'pal.copied': 'Email address copied.', 'pal.copyfail': 'Could not copy. My email is faroukbenyekken24@gmail.com',
    'pal.gh': 'Open GitHub profile', 'pal.li': 'Open LinkedIn profile',
    'toast.theme.light': 'Light theme on.', 'toast.theme.dark': 'Dark theme on.', 'toast.lang': 'Language: English',
    'lb.count': '{n} of {t}',
    'term.welcome': 'Welcome to farouk.dev. Type "help" to see the available commands.',
    'term.help.h': 'Available commands:',
    'term.help.help': 'show this list', 'term.help.about': 'who I am', 'term.help.skills': 'my developer toolkit',
    'term.help.projects': 'my projects', 'term.help.contact': 'how to reach me', 'term.help.cv': 'link to my CV',
    'term.help.clear': 'clear the screen', 'term.help.exit': 'close the terminal',
    'term.nf': 'command not found: {c}. Type "help" to see the commands.',
    'term.contact.h': 'Contact', 'term.cv': 'My CV', 'term.levels': 'Levels are my own self-assessment.'
  });

  FD.t = function (k, v) {
    let s = D[lang] && D[lang][k];
    if (s == null) s = D.en[k];
    if (s == null) return k;
    return v ? s.replace(/\{(\w+)\}/g, (m, n) => (v[n] != null ? v[n] : m)) : s;
  };

  const norm = (s) => s.replace(/\s+/g, ' ').trim();
  const attrPairs = (el) => el.getAttribute('data-i18n-attr').split(';').map((p) => { const i = p.indexOf(':'); return [p.slice(0, i), p.slice(i + 1)]; });

  /* remember the original (English) text so we can always switch back */
  function capture(root) {
    root.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n'), v = norm(el.textContent);
      orig.set(el, v); if (!(k in D.en)) D.en[k] = v;
    });
    root.querySelectorAll('[data-i18n-attr]').forEach((el) => {
      const o = {};
      attrPairs(el).forEach(([a, k]) => { const v = el.getAttribute(a); o[a] = v; if (!(k in D.en)) D.en[k] = v; });
      origA.set(el, o);
    });
  }

  function apply(root) {
    root.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n'), fb = orig.has(el) ? orig.get(el) : D.en[k];
      const s = lang === 'en' ? fb : (D[lang][k] != null ? D[lang][k] : fb);
      if (s != null && el.textContent !== s) el.textContent = s;
    });
    root.querySelectorAll('[data-i18n-attr]').forEach((el) => {
      const o = origA.get(el) || {};
      attrPairs(el).forEach(([a, k]) => {
        const fb = o[a] != null ? o[a] : D.en[k];
        const s = lang === 'en' ? fb : (D[lang][k] != null ? D[lang][k] : fb);
        if (s != null) el.setAttribute(a, s);
      });
    });
  }

  FD.setLang = function (l, silent) {
    if (!D[l]) l = 'en';
    lang = l;
    const h = document.documentElement; h.lang = l; h.dir = l === 'ar' ? 'rtl' : 'ltr';
    try { localStorage.setItem('lang', l); } catch (e) {}
    const sel = document.getElementById('lang'); if (sel) sel.value = l;
    apply(document);
    if (!silent) document.dispatchEvent(new CustomEvent('fd:lang', { detail: l }));
  };
  FD.i18n = {
    apply: apply,
    /* developer helper: keys that exist in English but are missing in a language */
    missing: (l) => Object.keys(D.en).filter((k) => !(k in D[l]))
  };

  document.addEventListener('DOMContentLoaded', () => {
    capture(document);
    document.querySelectorAll('template').forEach((t) => capture(t.content));
    if (lang !== 'en') FD.setLang(lang, true); else { const s = document.getElementById('lang'); if (s) s.value = 'en'; }
    const sel = document.getElementById('lang');
    if (sel) sel.addEventListener('change', () => { FD.setLang(sel.value); FD.toast && FD.toast(FD.t('toast.lang')); });
  });
})();
