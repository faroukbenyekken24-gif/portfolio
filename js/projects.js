/* =====================================================================
   js/projects.js — project detail view (opens in a dialog, deep-linkable)
   Links look like  index.html#project-calculator
   Content comes from the <template id="tpl-…"> blocks in index.html.
   ===================================================================== */
window.FD = window.FD || {};
(function () {
  'use strict';
  const dlg = document.getElementById('project-dialog'); if (!dlg) return;
  const order = ['calculator', 'website', 'nfa', 'lex', 'ipc', 'uml', 'magic-board'];
  const titleKey = { 'magic-board': 'proj.m.t', calculator: 'proj.c.t', website: 'proj.w.t', nfa: 'proj.nfa.t', lex: 'proj.lex.t', ipc: 'proj.ipc.t', uml: 'proj.uml.t' };
  const body = document.getElementById('pd-body'), kick = document.getElementById('pd-cat');
  const prev = document.getElementById('pd-prev'), next = document.getElementById('pd-next');
  let current = null;

  function render(id) {
    const tpl = document.getElementById('tpl-' + id); if (!tpl) return false;
    const frag = tpl.content.cloneNode(true), art = frag.querySelector('article');
    const cat = art.getAttribute('data-cat'), st = art.getAttribute('data-status');
    kick.innerHTML = '<span class="tag ' + st + '" data-i18n="proj.' + st + '"></span><span data-i18n="' + cat + '"></span>';
    body.replaceChildren(frag);
    FD.i18n.apply(dlg);
    const i = order.indexOf(id), p = order[(i + order.length - 1) % order.length], n = order[(i + 1) % order.length];
    prev.dataset.id = p; next.dataset.id = n;
    document.getElementById('pd-prev-t').textContent = FD.t(titleKey[p]);
    document.getElementById('pd-next-t').textContent = FD.t(titleKey[n]);
    dlg.setAttribute('aria-label', FD.t(titleKey[id]));
    body.parentNode.scrollTop = 0;
    current = id;
    try { history.replaceState(null, '', '#project-' + id); } catch (e) {}
    return true;
  }

  FD.projects = {
    order: order, titleKey: titleKey,
    open: function (id, opener) { if (render(id)) FD.openDialog(dlg, opener); }
  };

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-project]'); if (!a) return;
    e.preventDefault(); FD.projects.open(a.getAttribute('data-project'), a);
  });
  [prev, next].forEach((b) => b.addEventListener('click', () => render(b.dataset.id)));
  dlg.addEventListener('close', () => {
    current = null;
    if (/^#project-/.test(location.hash)) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
  });
  document.addEventListener('fd:lang', () => { if (dlg.open && current) render(current); });

  function fromHash() {
    const m = /^#project-([\w-]+)$/.exec(location.hash);
    if (m && order.indexOf(m[1]) > -1 && !(dlg.open && current === m[1])) FD.projects.open(m[1]);
  }
  addEventListener('hashchange', fromHash);
  document.addEventListener('DOMContentLoaded', fromHash);
})();
