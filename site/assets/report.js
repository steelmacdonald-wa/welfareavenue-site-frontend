/* Welfare Avenue website (16/12/26): the impact report on the home page. A row of page pictures that scrolls sideways
   (swipe or scroll works without this script); this adds the previous and next buttons, the page count and the arrow keys.
   Each page links to the full PDF at that page. No inline scripts or styles: the Content-Security-Policy allows neither. */
(function () {
  'use strict';
  var box = document.querySelector('[data-report]');
  if (!box) return;
  var track = box.querySelector('.rp-track'), pages = track.children, n = pages.length;
  var bar = box.querySelector('.rp-bar'), prev = box.querySelector('.rp-prev'), next = box.querySelector('.rp-next'), count = box.querySelector('.rp-count b');
  if (!n || !bar) return;
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cur = 0, ticking = false;

  function at() {
    var x = track.scrollLeft, best = 0, d = Infinity;
    for (var i = 0; i < n; i++) { var e = Math.abs(pages[i].offsetLeft - x); if (e < d) { d = e; best = i; } }
    return best;
  }
  function show(i) {
    cur = i;
    count.textContent = String(i + 1);
    prev.disabled = i === 0;
    next.disabled = i === n - 1;
  }
  function go(i) {
    i = Math.max(0, Math.min(n - 1, i));
    track.scrollTo({ left: pages[i].offsetLeft, behavior: calm ? 'auto' : 'smooth' });
    show(i);
  }
  track.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () { ticking = false; var i = at(); if (i !== cur) show(i); });
  }, { passive: true });
  prev.addEventListener('click', function () { go(cur - 1); });
  next.addEventListener('click', function () { go(cur + 1); });
  track.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); }
    else if (e.key === 'Home') { e.preventDefault(); go(0); }
    else if (e.key === 'End') { e.preventDefault(); go(n - 1); }
  });
  bar.hidden = false;
  show(0);
})();
