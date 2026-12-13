/* =====================================================================
   js/gallery.js — trips gallery with a fullscreen photo viewer
   Next / previous (buttons, arrow keys, swipe), captions, counter.
   ===================================================================== */
window.FD = window.FD || {};
(function () {
  'use strict';
  const grid = document.getElementById('gallery'), dlg = document.getElementById('lightbox'); if (!grid || !dlg) return;
  const figs = [].slice.call(grid.querySelectorAll('.ph'));
  const img = document.getElementById('lb-img'), loc = document.getElementById('lb-loc'), desc = document.getElementById('lb-desc'), count = document.getElementById('lb-count');
  let i = 0;

  function show(n, dir) {
    i = (n + figs.length) % figs.length;
    const f = figs[i], src = f.querySelector('img');
    loc.textContent = f.querySelector('figcaption b').textContent;
    desc.textContent = f.querySelector('p[hidden]').textContent;
    img.alt = desc.textContent;
    img.src = src.currentSrc || src.src;
    count.textContent = FD.t('lb.count', { n: i + 1, t: figs.length });
    img.classList.remove('go-next', 'go-prev');
    if (dir && !FD.reduced()) { void img.offsetWidth; img.classList.add(dir > 0 ? 'go-next' : 'go-prev'); }
    dlg._opener = f.querySelector('.ph-btn');              /* focus returns to the photo you ended on */
    [i + 1, i - 1].forEach((k) => { const s = figs[(k + figs.length) % figs.length].querySelector('img'); new Image().src = s.currentSrc || s.src; });
  }
  const step = (d) => show(i + d, d);

  figs.forEach((f, k) => f.querySelector('.ph-btn').addEventListener('click', (e) => { show(k); FD.openDialog(dlg, e.currentTarget); }));
  document.getElementById('lb-prev').addEventListener('click', () => step(-1));
  document.getElementById('lb-next').addEventListener('click', () => step(1));

  dlg.addEventListener('keydown', (e) => {
    const rtl = document.documentElement.dir === 'rtl';
    if (e.key === 'ArrowRight') { e.preventDefault(); step(rtl ? -1 : 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); step(rtl ? 1 : -1); }
    else if (e.key === 'Home') { e.preventDefault(); show(0, -1); }
    else if (e.key === 'End') { e.preventDefault(); show(figs.length - 1, 1); }
  });

  /* swipe on touch screens */
  let x0 = null, y0 = 0;
  dlg.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  dlg.addEventListener('touchend', (e) => {
    if (x0 == null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) { const rtl = document.documentElement.dir === 'rtl'; step((dx < 0) !== rtl ? 1 : -1); }
  }, { passive: true });

  /* keep caption/counter in the current language */
  document.addEventListener('fd:lang', () => { if (dlg.open) show(i); });
})();
