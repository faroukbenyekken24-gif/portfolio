/* =====================================================================
   js/dialogs.js — shared helpers for the native <dialog> windows
   (command palette, terminal, project details, photo viewer).
   Native modal dialogs give us focus trapping and Escape for free;
   this file adds scroll lock, backdrop click and focus restoring.
   ===================================================================== */
window.FD = window.FD || {};
(function () {
  'use strict';
  const html = document.documentElement;
  FD.openers = {};

  FD.openDialog = function (dlg, opener) {
    if (!dlg || dlg.open) return;
    dlg._opener = opener || document.activeElement;
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    html.classList.add('lock');
  };
  FD.closeDialog = (dlg) => { if (dlg && dlg.open) dlg.close(); };
  FD.anyDialogOpen = () => !!document.querySelector('dialog[open]');

  document.querySelectorAll('dialog.dlg').forEach((dlg) => {
    dlg.addEventListener('close', () => {
      if (!FD.anyDialogOpen()) html.classList.remove('lock');
      const o = dlg._opener; dlg._opener = null;
      if (o && document.contains(o) && typeof o.focus === 'function') o.focus({ preventScroll: true });
    });
    /* click on the dimmed backdrop closes the window */
    dlg.addEventListener('mousedown', (e) => { dlg._down = e.target === dlg; });
    dlg.addEventListener('click', (e) => { if (e.target === dlg && dlg._down) dlg.close(); });
    dlg.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => dlg.close()));
  });

  /* any [data-open="palette|terminal"] button */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-open]'); if (!b) return;
    const fn = FD.openers[b.getAttribute('data-open')];
    if (fn) fn(b);
  });
  const pb = document.getElementById('palette-open');
  if (pb) pb.addEventListener('click', () => FD.openers.palette && FD.openers.palette(pb));
})();
