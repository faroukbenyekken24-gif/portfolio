/* =====================================================================
   js/journey.js — timeline: filter chips + scroll-linked progress line
   ===================================================================== */
(function () {
  'use strict';
  const list = document.getElementById('jr-list'); if (!list) return;
  const items = [].slice.call(list.querySelectorAll('.jr-item')), chips = [].slice.call(document.querySelectorAll('.filters .chip'));
  let tick = false;

  function update() {
    tick = false;
    const mid = innerHeight * 0.6, r = list.getBoundingClientRect(), vis = items.filter((it) => !it.hidden);
    vis.forEach((it) => { const d = it.querySelector('.jr-dot').getBoundingClientRect(); it.classList.toggle('reached', d.top + d.height / 2 < mid); });
    items.filter((it) => it.hidden).forEach((it) => it.classList.remove('reached'));
    const p = Math.max(0, Math.min(1, (mid - (r.top + 22)) / Math.max(1, r.height - 44)));
    list.style.setProperty('--p', p.toFixed(3));
  }
  const req = () => { if (!tick) { tick = true; requestAnimationFrame(update); } };
  addEventListener('scroll', req, { passive: true }); addEventListener('resize', req);

  chips.forEach((c) => c.addEventListener('click', () => {
    const f = c.getAttribute('data-f');
    chips.forEach((x) => x.setAttribute('aria-pressed', x === c));
    items.forEach((it) => { it.hidden = !(f === 'all' || it.getAttribute('data-t') === f); });
    update();
  }));
  update();
})();
