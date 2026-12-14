/* Welfare Avenue website: the Holiday Gift Basket Drive story (the top of /gift-basket-drive/ and /fr/paniers-cadeaux/).
   Needs assets/scrollcraft.js (the scroll-craft engine) loaded first. Three parts:
   1. The drive's numbers and the switch to the thank-you version after the last run (DRIVE, below).
   2. The run, drawn: a doodle scene beside the three acts that plays by scroll and lights each stop in the list.
   3. The wrapping-hall clip, scrubbed by scroll. */
'use strict';
/* ------------------------------------------------------------------
     THE ONLY NUMBERS TO EDIT. Write them exactly as they should appear.
     GIFTS_SO_FAR: this year's delivered count, shown before the last run.
     FINAL_GIFTS:  the final 2026 total, once the last run is done. Until it
                   is set, the thank-you version keeps showing GIFTS_SO_FAR.
     After the last run the page turns into a thank-you on its own.
     Preview it any time with ?state=after.
     ------------------------------------------------------------------ */
  const DRIVE = {
    GIFTS_2024: '1,500', GIFTS_2025: '3,000',
    GIFTS_SO_FAR: '3,100', FINAL_GIFTS: null,
    LAST_RUN_ENDS: '2026-12-21T00:00:00-05:00',
  };
  (() => {
    const q = new URLSearchParams(location.search).get('state');
    const after = q === 'after' || (q !== 'before' && new Date() >= new Date(DRIVE.LAST_RUN_ENDS));
    if (after) document.documentElement.dataset.state = 'after';
    const now = (after && DRIVE.FINAL_GIFTS) || DRIVE.GIFTS_SO_FAR;
    const n = (v) => parseFloat(String(v).replace(/,/g, ''));
    const vals = [DRIVE.GIFTS_2024, DRIVE.GIFTS_2025, now], max = Math.max(...vals.map(n));
    const FR = (document.body.getAttribute('data-lang') || 'en') === 'fr';
    document.querySelectorAll('.gs-peak .gs-year').forEach((row, i) => {
      row.style.setProperty('--w', (n(vals[i]) / max * 100).toFixed(1) + '%');
      const c = row.querySelector('[data-sc-count]');
      if (c) c.setAttribute('data-sc-count', '0 ' + (FR ? String(vals[i]).replace(/,/g, '') : vals[i]));
    });
  })();
  /* Motion off: no long pinned stretches, just the still composition. */
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelector('.gs-hero').dataset.scSpan = '1.25';
    document.querySelector('.gs-peak').dataset.scSpan = '1.4';
  }
  /* Phone: the scene band sits over the top of the screen, so the act 4 lines
     hand over to it, fading out before they slide underneath. */
  if (matchMedia('(max-width:760px)').matches) {
    const cues = ['0.04 0.3', '0.07 0.34', '0.1 0.4'];
    document.querySelectorAll('.gs-stop--arrives [data-sc-cue]').forEach((e, i) => cues[i] && e.setAttribute('data-sc-cue', cues[i]));
  }
  ScrollCraft.mount(document.body);

  /* Signature move: the run, drawn. A doodle scene holds still beside acts 2 to 4
     and plays under the reader's hand: four things land on a table and become one
     gift, the pile grows, a pickup backs in, volunteers pass the gifts into the bed,
     and the truck drives the stops while each one lights up in the list. Bespoke
     page code; the engine is untouched. */
  (() => {
    const run = document.querySelector('.gs-run');
    if (!run) return;
    const NS = 'http://www.w3.org/2000/svg';
    const svg = run.querySelector('svg');
    const q = (s) => svg.querySelector(s);
    const mk = (tag, a, parent) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (parent) parent.appendChild(e); return e; };
    const css = getComputedStyle(document.documentElement), v = (n) => css.getPropertyValue(n).trim();
    const C = { cream: v('--cream'), green: v('--green'), gold: v('--gold'), purple: v('--purple'), ground: v('--ink') };
    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const seg = (t, a, b) => clamp((t - a) / (b - a));
    const out = (x) => 1 - Math.pow(1 - x, 3);
    const io = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    const back = (x) => { const c = 1.9; return x <= 0 ? 0 : 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
    const lerp = (a, b, x) => a + (b - a) * x;
    const set = (e, tr, op) => { e.setAttribute('transform', tr); if (op !== undefined) e.style.opacity = op; };
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const D = 1270;                      // how far the truck drives: it stops with the last stop at its nose

    // ---- the city behind, drawn once
    const city = q('.gs-run__city');
    let x = -10, k = 0;
    const hs = [70, 104, 58, 132, 86, 64, 118, 76, 96, 60, 140, 82, 70, 110, 90];
    while (x < 1240) {
      const w = 46 + (k * 37) % 40, h = hs[k % hs.length];
      mk('rect', { x, y: 300 - h, width: w, height: h, fill: C.cream, 'fill-opacity': .035, stroke: C.cream, 'stroke-opacity': .2, 'stroke-width': 2 }, city);
      for (let wy = 300 - h + 12; wy < 290; wy += 16) for (let wx = x + 9; wx < x + w - 8; wx += 14)
        if ((wx * 7 + wy * 3 + k) % 5) mk('rect', { x: wx, y: wy, width: 4, height: 5, fill: C.cream, 'fill-opacity': .16 }, city);
      x += w + 6 + (k * 13) % 18; k++;
    }

    // ---- gift boxes: the pile in the world, and their twins in the truck bed
    const PAL = [[C.gold, C.cream], [C.purple, C.gold], [C.cream, C.purple], [C.gold, C.purple], [C.purple, C.cream], [C.cream, C.gold]];
    const box = (parent, [fill, rib]) => {
      const g = mk('g', {}, parent);
      mk('rect', { x: 0, y: 0, width: 48, height: 38, rx: 3, fill, stroke: C.green, 'stroke-width': 2.5 }, g);
      mk('path', { d: 'M24 1.5 V36.5 M1.5 19 H46.5', fill: 'none', stroke: rib, 'stroke-width': 3.2, 'stroke-linecap': 'round' }, g);
      mk('path', { d: 'M24 0 C18 -11 9 -8 13 -2 C15 1 21 1 24 0 Z M24 0 C30 -11 39 -8 35 -2 C33 1 27 1 24 0 Z', fill: 'none', stroke: rib === C.purple ? C.purple : rib, 'stroke-width': 2.6, 'stroke-linejoin': 'round' }, g);
      return g;
    };
    const PILE = [[34, 262], [88, 262], [142, 262], [61, 224], [115, 224], [88, 186]];
    const BED = [[310, 224], [362, 224], [414, 224], [310, 186], [362, 186], [414, 186]];
    const ORDER = [5, 4, 3, 2, 1, 0];     // top of the pile goes first
    const pile = PILE.map((_, i) => box(q('.gs-run__pile'), PAL[i]));
    const bed = BED.map((_, j) => box(q('.gs-run__bed'), PAL[ORDER[j]]));

    // ---- volunteers
    const VX = [210, 246, 282];
    const VC = [[C.purple, C.gold], [C.gold, C.purple], [C.cream, C.gold]];
    const vols = VX.map((vx, i) => {
      const g = mk('g', {}, q('.gs-run__vols'));
      const legL = mk('path', { d: 'M-5 0 L-4 -24', stroke: C.cream, 'stroke-width': 3.6, 'stroke-linecap': 'round', fill: 'none' }, g);
      const legR = mk('path', { d: 'M5 0 L4 -24', stroke: C.cream, 'stroke-width': 3.6, 'stroke-linecap': 'round', fill: 'none' }, g);
      mk('path', { d: 'M-12 -21 C-13 -40 -10 -50 0 -50 C10 -50 13 -40 12 -21 Z', fill: VC[i][0], stroke: C.green, 'stroke-width': 2 }, g);
      const armL = mk('path', { d: 'M0 0 L0 20', stroke: C.cream, 'stroke-width': 3.6, 'stroke-linecap': 'round' }, g);
      const armR = mk('path', { d: 'M0 0 L0 20', stroke: C.cream, 'stroke-width': 3.6, 'stroke-linecap': 'round' }, g);
      mk('circle', { cx: 0, cy: -60, r: 10, fill: C.cream, stroke: C.green, 'stroke-width': 2 }, g);
      mk('circle', { cx: -3.6, cy: -60.5, r: 1.4, fill: C.green }, g);
      mk('circle', { cx: 3.6, cy: -60.5, r: 1.4, fill: C.green }, g);
      mk('path', { d: 'M-4 -55.5 Q0 -52.5 4 -55.5', stroke: C.green, 'stroke-width': 1.5, fill: 'none', 'stroke-linecap': 'round' }, g);
      mk('path', { d: 'M-11 -63 C-11 -78 11 -78 11 -63 Z', fill: VC[i][1], stroke: C.green, 'stroke-width': 2 }, g);
      mk('circle', { cx: 0, cy: -77, r: 4, fill: C.cream, stroke: C.green, 'stroke-width': 1.5 }, g);
      return { g, legL, legR, armL, armR, x: vx };
    });

    // ---- the stops: four shelters, then three hospitals
    const signs = [];
    for (let i = 0; i < 7; i++) {
      const sx = 760 + i * 200, hosp = i > 3;
      const g = mk('g', { transform: `translate(${sx} 0)` }, q('.gs-run__signs'));
      mk('path', { d: 'M0 300 L0 230', stroke: C.cream, 'stroke-width': 3.4, 'stroke-linecap': 'round' }, g);
      const plate = mk('rect', { x: -30, y: 188, width: 60, height: 42, rx: 6, fill: C.cream, stroke: C.green, 'stroke-width': 2.5 }, g);
      if (hosp) mk('path', { d: 'M-9 198 V220 M9 198 V220 M-9 209 H9', stroke: C.green, 'stroke-width': 3.6, 'stroke-linecap': 'round', fill: 'none' }, g);
      else mk('path', { d: 'M-13 210 L0 198 L13 210 M-9 207 V221 H9 V207 M-3 221 V213 H3 V221', stroke: C.green, 'stroke-width': 2.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' }, g);
      const heart = mk('path', { d: 'M0 6 C-12 -3 -9 -14 -2 -11 C-1 -10.5 -.4 -9.6 0 -8.6 C.4 -9.6 1 -10.5 2 -11 C9 -14 12 -3 0 6 Z', fill: C.purple, stroke: C.cream, 'stroke-width': 1.6 }, g);
      signs.push({ x: sx, plate, heart });
    }
    const tiles = [...document.querySelectorAll('.gs-where__list [data-stop]')];

    const items = [...svg.querySelectorAll('.gs-run__items .gs-it')].map((g) => ({ g, x: +g.dataset.x }));
    const table = q('.gs-run__table'), world = q('.gs-run__world'), truck = q('.gs-run__truck');
    const wheels = [...svg.querySelectorAll('.gs-run__wheel')].map((g) => ({ g, cx: +g.dataset.cx }));
    const cityLayer = city;
    // the phone band crops the sky; the desktop column keeps it
    const phone = matchMedia('(max-width:760px)');
    const frame = () => svg.setAttribute('viewBox', phone.matches ? '0 128 720 222' : '0 40 720 310');
    frame(); phone.addEventListener('change', frame);

    function draw(t) {
      // A · packed and wrapped (act 2)
      set(table, 'translate(0 0)', seg(t, 0, .06) * (1 - seg(t, .56, .64)));
      const conv = out(seg(t, .28, .4));
      items.forEach((it, i) => {
        const a = .04 + i * .038, d = out(seg(t, a, a + .09));
        const ix = lerp(it.x, 360, conv), sc = 1 - conv * .75;
        set(it.g, `translate(${ix} ${230 - (1 - d) * 130}) scale(${sc * 1.25})`, seg(t, a, a + .025) * (1 - seg(t, .34, .41)));
      });
      // box 0 builds on the table, then hops onto the pile
      const g0 = seg(t, .32, .44), hop = io(seg(t, .48, .58));
      if (hop <= 0) {
        set(pile[0], `translate(336 230) scale(${clamp(back(g0), 0, 1.2)} ${back(g0)}) translate(0 -38)`, g0 > 0 ? 1 : 0);
      } else {
        const [x0, y0, x1, y1, cx, cy] = [336, 192, PILE[0][0], PILE[0][1], 185, 70];
        const u = 1 - hop;
        set(pile[0], `translate(${u * u * x0 + 2 * u * hop * cx + hop * hop * x1} ${u * u * y0 + 2 * u * hop * cy + hop * hop * y1}) rotate(${Math.sin(hop * Math.PI) * -14} 24 19)`, 1);
      }
      for (let i = 1; i < 6; i++) {
        const a = .58 + (i - 1) * .08, d = out(seg(t, a, a + .09));
        set(pile[i], `translate(${PILE[i][0]} ${lerp(-70, PILE[i][1], d)})`, seg(t, a, a + .02));
      }

      // B · the truck backs in, volunteers pass the gifts into the bed (act 3)
      const tx = (1 - out(seg(t, 1, 1.32))) * 470;
      const walk = out(seg(t, 1.08, 1.36));
      const flights = [];
      ORDER.forEach((pi, j) => {
        const a = 1.38 + j * .085, f = io(seg(t, a, a + .13));
        if (f <= 0) return;
        const [x0, y0] = PILE[pi], [x1, y1] = BED[j];
        const cx = (x0 + x1) / 2, cy = (196 - .25 * (y0 + y1)) / .5, u = 1 - f;
        const px = u * u * x0 + 2 * u * f * cx + f * f * x1, py = u * u * y0 + 2 * u * f * cy + f * f * y1;
        if (f >= 1) { pile[pi].style.opacity = 0; return; }
        set(pile[pi], `translate(${px} ${py}) rotate(${Math.sin(f * Math.PI) * 9} 24 19)`, 1);
        flights.push(px + 24);
      });
      BED.forEach((b, j) => {
        const a = 1.38 + j * .085;
        set(bed[j], `translate(${b[0]} ${b[1]})`, t >= a + .13 ? 1 : 0);
      });

      // C · the drive (act 4)
      const off = io(seg(t, 2, 3)) * D;
      set(world, `translate(${-off} 0)`);
      set(cityLayer, `translate(${-off * .3} 0)`);
      const bob = off > 0 && off < D ? Math.sin(off / 9) * .9 : 0;
      set(truck, `translate(${tx} ${bob})`, t > .98 ? 1 : 0);
      const spin = ((-tx + off) / 22) * 57.3;
      wheels.forEach((w) => w.g.setAttribute('transform', `translate(${w.cx} 278) rotate(${spin})`));

      vols.forEach((v, i) => {
        const vx = v.x - (1 - walk) * 300;
        set(v.g, `translate(${vx} 300)`, t > 1.08 ? 1 : 0);
        const ph = (1 - walk) * 300 / 8, sw = walk < 1 ? Math.sin(ph) * 22 : 0;
        v.legL.setAttribute('transform', `rotate(${sw} 0 -24)`);
        v.legR.setAttribute('transform', `rotate(${-sw} 0 -24)`);
        let raise = 0;
        flights.forEach((fx) => { raise = Math.max(raise, 1 - Math.abs(fx - v.x) / 46); });
        raise = clamp(raise);
        const wave = seg(t, 2, 2.08) * (1 - seg(t, 2.3, 2.38));
        const r = lerp(lerp(-14, -168, raise), -140 + Math.sin(t * 90 + i) * 26, wave);
        v.armL.setAttribute('transform', `translate(-9 -44) rotate(${lerp(14, 168, raise)})`);
        v.armR.setAttribute('transform', `translate(9 -44) rotate(${r})`);
      });

      signs.forEach((s, i) => {
        const at = s.x - 700, lit = off >= at;
        s.plate.setAttribute('fill', lit ? C.gold : C.cream);
        const pop = back(seg(off, at, at + 50));
        s.heart.setAttribute('transform', `translate(0 ${176 - pop * 8}) scale(${pop})`);
        s.heart.style.opacity = pop > 0 ? 1 : 0;
        if (tiles[i]) tiles[i].classList.toggle('gs-is-lit', lit || reduce);
      });
    }

    // progress through the three acts: 0 to 3, each act scrubs one chapter
    const acts = [...document.querySelectorAll('.gs-journey__acts > .gs-stop')];
    const target = () => {
      const ref = innerHeight * .62;
      return acts.reduce((s, a) => { const r = a.getBoundingClientRect(); return s + clamp((ref - r.top) / r.height); }, 0);
    };
    if (reduce) { document.documentElement.classList.add('gs-run-live'); draw(1.97); tiles.forEach((t) => t.classList.add('gs-is-lit')); return; }
    document.documentElement.classList.add('gs-run-live');
    let cur = target(), raf = 0;
    const tick = () => {
      raf = 0;
      const tg = target();
      cur += (tg - cur) * .2;
      if (Math.abs(tg - cur) < .0008) cur = tg;
      draw(cur);
      if (cur !== tg) raf = requestAnimationFrame(tick);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
    addEventListener('scroll', kick, { passive: true });
    addEventListener('resize', kick);
    draw(cur);
  })();

  /* The wrapping hall plays under the reader's hand: scroll scrubs the clip from the tables to the stacks of
     finished gifts. Loaded only when it comes near, never with motion off; the poster stays up until it can seek. */
  (() => {
    const frame = document.querySelector('[data-hall]');
    if (!frame || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const v = frame.querySelector('video');
    let ready = false, cur = 0, target = 0, raf = 0;
    const load = () => {
      v.src = matchMedia('(max-width:760px)').matches ? v.dataset.srcMobile : v.dataset.src;
      v.addEventListener('loadeddata', () => { ready = true; v.currentTime = 0.001; kick(); }, { once: true });
      v.addEventListener('seeked', () => frame.classList.add('gs-is-live'), { once: true });
      v.load();
    };
    new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { io.disconnect(); load(); } }, { rootMargin: '120% 0px' }).observe(frame);
    const tick = () => {
      raf = 0;
      if (!ready || !v.duration) return;
      const r = frame.getBoundingClientRect(), vh = innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.9 - r.top) / (vh * 0.9 - vh * 0.15 + r.height * 0.6)));
      target = p * (v.duration - 0.05);
      cur += (target - cur) * 0.2;
      if (Math.abs(target - cur) < 0.01) cur = target;
      if (!v.seeking && Math.abs(v.currentTime - cur) > 0.015) v.currentTime = cur;
      if (Math.abs(target - cur) > 0.005) raf = requestAnimationFrame(tick);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
    addEventListener('scroll', kick, { passive: true });
  })();
