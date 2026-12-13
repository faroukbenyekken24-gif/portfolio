/* =====================================================================
   js/terminal.js — small interactive terminal
   Commands: help, about, skills, projects, contact, cv, clear, exit.
   It only prints information that is already on this website and never
   runs user code. Output has a typing effect (skipped with reduced motion,
   or press Enter / click to skip).
   ===================================================================== */
window.FD = window.FD || {};
(function () {
  'use strict';
  const dlg = document.getElementById('terminal'), out = document.getElementById('term-out'),
        form = document.getElementById('term-form'), input = document.getElementById('term-input');
  if (!dlg) return;
  const names = ['help', 'about', 'skills', 'projects', 'contact', 'cv', 'clear', 'exit'];
  const hist = []; let hi = 0, busy = false, skip = false, greeted = false;
  const text = (sel, root) => { const e = (root || document).querySelector(sel); return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; };

  /* ---- printing with a typing effect ---- */
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  async function type(el, s) {
    if (FD.reduced() || skip) { el.append(s); return; }
    const chunk = s.length > 160 ? 5 : 2;
    for (let i = 0; i < s.length; i += chunk) {
      if (skip) { el.append(s.slice(i)); return; }
      el.append(s.slice(i, i + chunk)); out.scrollTop = out.scrollHeight; await wait(9);
    }
  }
  async function print(lines) {
    busy = true; skip = false; out.setAttribute('aria-busy', 'true'); input.readOnly = true;
    for (const l of lines) {
      const d = document.createElement('div'); d.className = 't-line' + (l.c ? ' ' + l.c : '');
      const host = document.createElement(l.href ? 'a' : 'span');
      if (l.href) { host.href = l.href; if (/^https?:/.test(l.href)) { host.target = '_blank'; host.rel = 'noopener'; } }
      d.append(host); out.append(d);
      const caret = document.createElement('span'); caret.className = 'caret'; d.append(caret);
      await type(host, l.t);
      caret.remove(); out.scrollTop = out.scrollHeight;
      if (!skip && !FD.reduced()) await wait(40);
    }
    busy = false; out.removeAttribute('aria-busy'); input.readOnly = false; input.focus();
  }
  const echo = (cmd) => { const d = document.createElement('div'); d.className = 't-line'; d.innerHTML = '<span class="t-ok">$</span> <span class="t-cmd"></span>'; d.lastChild.textContent = cmd; out.append(d); };

  /* ---- content, read from the page so it is always in the current language ---- */
  const T = (k, v) => FD.t(k, v);
  const commands = {
    help: () => [{ t: T('term.help.h'), c: 't-h' }].concat(names.map((n) => ({ t: '  ' + n.padEnd(10) + T('term.help.' + n), c: '' }))),
    about: () => [{ t: 'Farouk Ben Yekken', c: 't-h' }, { t: text('.hero-copy h1'), c: 't-ok' }, { t: text('.about-txt p:nth-child(1)') }, { t: text('.about-txt p:nth-child(2)') }]
      .concat([].map.call(document.querySelectorAll('.stat'), (s) => ({ t: '  ' + text('dt', s) + '  ' + text('dd', s), c: 't-mute' }))),
    skills: () => {
      const r = [];
      document.querySelectorAll('.tk-group').forEach((g) => {
        r.push({ t: text('h3', g), c: 't-h' });
        g.querySelectorAll('.tk').forEach((t) => { const lv = text('.lvl', t); r.push({ t: '  - ' + text('b', t) + (lv ? ' (' + lv + ')' : '') }); });
      });
      r.push({ t: T('term.levels'), c: 't-mute' }); return r;
    },
    projects: () => {
      const r = [];
      document.querySelectorAll('.proj').forEach((p, i) => {
        r.push({ t: (i + 1) + '. ' + text('h3', p) + '  [' + text('.tag', p) + ']', c: 't-h' });
        r.push({ t: '   ' + text('p', p) });
        r.push({ t: '   ' + [].map.call(p.querySelectorAll('.chips span'), (s) => s.textContent).join(', '), c: 't-mute' });
      });
      return r;
    },
    contact: () => {
      const r = [{ t: T('term.contact.h'), c: 't-h' }];
      r.push({ t: '  Email     faroukbenyekken24@gmail.com', href: 'mailto:faroukbenyekken24@gmail.com' });
      document.querySelectorAll('.socials a').forEach((a) => {
        const b = text('b', a); if (b === 'Email') return;
        r.push({ t: '  ' + b.padEnd(9) + ' ' + text('small', a), href: a.href });
      });
      return r;
    },
    cv: () => [{ t: T('term.cv') + ' → cv.html', href: 'cv.html' }],
    clear: () => { out.textContent = ''; return []; },
    exit: () => { setTimeout(() => dlg.close(), 150); return []; }
  };

  async function run(raw) {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    hist.push(cmd); hi = hist.length;
    if (cmd !== 'clear') echo(raw.trim());
    const f = commands[cmd];
    await print(f ? f() : [{ t: T('term.nf', { c: raw.trim().slice(0, 40) }), c: 't-err' }]);
  }

  form.addEventListener('submit', (e) => { e.preventDefault(); if (busy) { skip = true; return; } const v = input.value; input.value = ''; run(v); });
  input.addEventListener('keydown', (e) => {
    if (busy) { if (e.key === 'Enter') skip = true; return; }
    if (e.key === 'ArrowUp') { e.preventDefault(); if (hi > 0) input.value = hist[--hi]; }
    else if (e.key === 'ArrowDown') { e.preventDefault(); input.value = hi < hist.length - 1 ? hist[++hi] : (hi = hist.length, ''); }
    else if (e.key === 'Tab') { e.preventDefault(); const m = names.filter((n) => n.indexOf(input.value.trim().toLowerCase()) === 0); if (m.length === 1) input.value = m[0]; }
    else if (e.key.toLowerCase() === 'l' && e.ctrlKey) { e.preventDefault(); commands.clear(); }
  });
  out.addEventListener('click', (e) => { if (busy) skip = true; else if (!window.getSelection().toString() && !e.target.closest('a')) input.focus(); });

  function open(opener) {
    document.querySelectorAll('dialog[open]').forEach((d) => { if (d !== dlg) d.close(); });
    FD.openDialog(dlg, opener); input.focus();
    if (!greeted) { greeted = true; print([{ t: T('term.welcome'), c: 't-mute' }]); }
  }
  FD.openers.terminal = open;
})();
