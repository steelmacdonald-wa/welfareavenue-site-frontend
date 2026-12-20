/* Welfare Avenue website: the year-end giving page (/year-end/ and /fr/fin-d-annee/).
   Needs assets/scrollcraft.js (the scroll-craft engine) loaded first. Two parts:
   1. Starts the engine on the page.
   2. The table that gets set: beside the story, a grid of plates for the gift the reader picks ($75, $250 or $1,000).
      As the story scrolls past, the plates are bought, cooked, carried and served. The numbers of plates are the ones
      on the donate page (a dish for 30 to 35 people, about 50 plates a Sunday). Picking an amount also sets which
      "Give" button shows at the end of the page. Bespoke page code; the engine is untouched.
   No inline scripts or styles: the Content-Security-Policy allows neither. */
'use strict';
(() => {
  const root = document.querySelector('.ye');
  if (!root) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Motion off: no long pinned stretch on the hero, just the still photo and the words. */
  if (reduce) {
    const hero = root.querySelector('.ye-hero');
    if (hero) hero.dataset.scSpan = '1.2';
  }
  if (window.ScrollCraft) window.ScrollCraft.mount(document.body);

  const table = root.querySelector('[data-ye-table]');
  if (!table) return;
  const plates = table.querySelector('.ye-plates');
  const chips = Array.prototype.slice.call(table.querySelectorAll('[data-ye-amt]'));
  const phone = matchMedia('(max-width:760px)');

  /* How each gift is laid out: plates, columns, and how wide the grid may grow. */
  const LAYOUT = {
    30: { cols: 6, w: '300px', wPhone: '170px' },
    50: { cols: 10, w: '460px', wPhone: '260px' },
    200: { cols: 20, w: '100%', wPhone: '100%' },
  };

  function lay(n) {
    const L = LAYOUT[n] || LAYOUT[50];
    plates.style.setProperty('--ye-cols', String(L.cols));
    plates.style.setProperty('--ye-w', phone.matches ? L.wPhone : L.w);
    plates.style.setProperty('--ye-gap', n > 100 ? (phone.matches ? '3px' : '6px') : (phone.matches ? '4px' : '8px'));
    const step = Math.min(18, 700 / n);
    const frag = document.createDocumentFragment();
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i');
      p.className = 'ye-plate';
      if (!reduce) p.style.setProperty('--ye-d', Math.round(i * step) + 'ms');
      p.appendChild(document.createElement('b'));
      frag.appendChild(p);
    }
    plates.replaceChildren(frag);
  }

  function pick(chip) {
    const amt = chip.getAttribute('data-ye-amt');
    const n = parseInt(chip.getAttribute('data-ye-n'), 10) || 50;
    chips.forEach((c) => c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'));
    table.setAttribute('data-amt', amt);
    root.setAttribute('data-amt', amt);
    /* Lay the new plates out empty for one frame, so they arrive in order instead of appearing at once. */
    const stage = table.getAttribute('data-stage') || '1';
    table.setAttribute('data-stage', '0');
    lay(n);
    requestAnimationFrame(() => requestAnimationFrame(() => table.setAttribute('data-stage', stage)));
  }

  chips.forEach((c) => c.addEventListener('click', () => pick(c)));
  table.setAttribute('data-stage', '1');
  pick(chips.filter((c) => c.getAttribute('aria-pressed') === 'true')[0] || chips[0]);
  phone.addEventListener('change', () => {
    const on = chips.filter((c) => c.getAttribute('aria-pressed') === 'true')[0];
    if (on) pick(on);
  });

  /* The story sets the stage: whichever part of it is crossing the middle of the screen. */
  const stops = Array.prototype.slice.call(root.querySelectorAll('[data-ye-stop]'));
  if (!('IntersectionObserver' in window) || !stops.length) { table.setAttribute('data-stage', '4'); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) table.setAttribute('data-stage', e.target.getAttribute('data-ye-stop'));
    });
  }, { rootMargin: '-50% 0px -50% 0px', threshold: 0 });
  stops.forEach((s) => io.observe(s));
})();
