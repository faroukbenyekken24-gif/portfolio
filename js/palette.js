/* =====================================================================
   js/palette.js — command palette (Ctrl/⌘ + K)
   Combobox + listbox pattern: type to filter, ↑ ↓ to move,
   Enter to run, Esc to close. Labels follow the current language.
   ===================================================================== */
window.FD = window.FD || {};
(function () {
  'use strict';
  const dlg = document.getElementById('palette'), input = document.getElementById('pal-input'),
        list = document.getElementById('pal-list'), empty = document.getElementById('pal-empty');
  if (!dlg) return;
  const EMAIL = 'faroukbenyekken24@gmail.com';
  let cmds = [], shown = [], active = 0;

  const go = (id) => () => { const el = document.getElementById(id); if (el) { el.scrollIntoView({ behavior: FD.reduced() ? 'auto' : 'smooth' }); try { history.replaceState(null, '', '#' + id); } catch (e) {} } };
  const hrefOf = (sel) => { const a = document.querySelector(sel); return a ? a.href : ''; };

  function build() {
    const T = FD.t, c = [];
    const nav = [['home', 'nav.home', 'i-home', 'top start'], ['about', 'nav.about', 'i-user', 'me study'], ['toolkit', 'nav.toolkit', 'i-cog', 'skills technologies stack'], ['projects', 'nav.projects', 'i-layers', 'work portfolio'], ['journey', 'nav.journey', 'i-flag', 'timeline education'], ['blog', 'nav.blog', 'i-book', 'notes articles'], ['trips', 'nav.trips', 'i-photo', 'photos travel gallery'], ['contact', 'nav.contact', 'i-send', 'email message form']];
    nav.forEach((n) => c.push({ g: 'pal.g.nav', label: T(n[1]), icon: n[2], kw: n[3] + ' ' + n[0], run: go(n[0]) }));
    FD.projects.order.forEach((id) => c.push({ g: 'pal.g.proj', label: T(FD.projects.titleKey[id]), icon: 'i-layers', kw: 'project detail ' + id, run: () => FD.projects.open(id) }));
    const light = FD.theme() === 'light';
    c.push({ g: 'pal.g.act', label: T('pal.cv'), icon: 'i-file', kw: 'resume curriculum pdf print cv', run: () => { location.href = 'cv.html'; } });
    c.push({ g: 'pal.g.act', label: T(light ? 'pal.theme.dark' : 'pal.theme.light'), icon: light ? 'i-moon' : 'i-sun', kw: 'theme dark light mode appearance', run: () => { FD.toggleTheme(); FD.toast(T(FD.theme() === 'light' ? 'toast.theme.light' : 'toast.theme.dark')); } });
    [['en', 'English'], ['fr', 'Français'], ['ar', 'العربية']].filter((l) => l[0] !== FD.lang()).forEach((l) => c.push({ g: 'pal.g.act', label: T('pal.lang', { l: l[1] }), icon: 'i-search', kw: 'language langue لغة english french arabic ' + l[0], run: () => { FD.setLang(l[0]); FD.toast(FD.t('toast.lang')); } }));
    c.push({ g: 'pal.g.act', label: T('pal.term'), icon: 'i-term', kw: 'terminal console shell command', run: () => FD.openers.terminal() });
    c.push({ g: 'pal.g.act', label: T('pal.email'), icon: 'i-mail', kw: 'copy email address contact', run: () => {
      (navigator.clipboard ? navigator.clipboard.writeText(EMAIL) : Promise.reject()).then(() => FD.toast(T('pal.copied')), () => FD.toast(T('pal.copyfail'), 'bad')); } });
    c.push({ g: 'pal.g.links', label: T('pal.gh'), icon: 'i-gh', kw: 'github code repositories', run: () => window.open(hrefOf('.socials a[href*="github.com"]'), '_blank', 'noopener') });
    c.push({ g: 'pal.g.links', label: T('pal.li'), icon: 'i-in', kw: 'linkedin profile network', run: () => window.open(hrefOf('.socials a[href*="linkedin.com"]'), '_blank', 'noopener') });
    cmds = c;
  }

  function render(q) {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    shown = cmds.filter((c) => { const h = (c.label + ' ' + c.kw).toLowerCase(); return words.every((w) => h.indexOf(w) > -1); });
    list.textContent = ''; let lastG = null, n = 0;
    shown.forEach((c, i) => {
      if (c.g !== lastG) { lastG = c.g; const g = document.createElement('li'); g.className = 'pal-g'; g.setAttribute('role', 'presentation'); g.textContent = FD.t(c.g); list.appendChild(g); }
      const li = document.createElement('li'); li.className = 'pal-o'; li.id = 'pal-o-' + i; li.setAttribute('role', 'option'); li.setAttribute('aria-selected', 'false'); li.dataset.i = i;
      li.innerHTML = '<svg class="i" aria-hidden="true"' + (c.icon === 'i-gh' || c.icon === 'i-in' || c.icon === 'i-mail' ? ' style="fill:currentColor;stroke:none"' : '') + '><use href="#' + c.icon + '"/></svg><span></span>';
      li.lastChild.textContent = c.label; list.appendChild(li); n++;
    });
    empty.hidden = n > 0; setActive(0);
  }

  function setActive(i) {
    if (!shown.length) { input.removeAttribute('aria-activedescendant'); return; }
    active = (i + shown.length) % shown.length;
    list.querySelectorAll('[aria-selected=true]').forEach((o) => o.setAttribute('aria-selected', 'false'));
    const o = document.getElementById('pal-o-' + active); o.setAttribute('aria-selected', 'true');
    input.setAttribute('aria-activedescendant', o.id);
    o.scrollIntoView({ block: 'nearest' });
  }

  function run(i) {
    const c = shown[i]; if (!c) return;
    dlg._opener = null; dlg.close();                          /* don't pull focus back to the button */
    setTimeout(() => c.run(), 30);
  }

  input.addEventListener('input', () => render(input.value));
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
    else if (e.key === 'Enter') { e.preventDefault(); run(active); }
  });
  list.addEventListener('click', (e) => { const o = e.target.closest('.pal-o'); if (o) run(+o.dataset.i); });
  list.addEventListener('mousemove', (e) => { const o = e.target.closest('.pal-o'); if (o && +o.dataset.i !== active) setActive(+o.dataset.i); });

  function open(opener) {
    document.querySelectorAll('dialog[open]').forEach((d) => { if (d !== dlg) d.close(); });
    build(); input.value = ''; render('');
    FD.openDialog(dlg, opener); input.focus();
  }
  FD.openers.palette = open;

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      dlg.open ? dlg.close() : open(document.activeElement);
    }
  });
})();
