/* ==========================================================================
   ATMOSPHERE — site-wide depth + scroll feel. Additive, no dependencies.
   (1) Builds a fixed, layered ground (washes + grid + light beam) that drifts
       with scroll and changes colour per visible zone.
   (2) Smooth wheel scrolling via Lenis (loaded from CDN, native scroll as
       fallback): a light, silky glide with no drag. The old hand-rolled
       spring scroll is gone — its STIFF .12 / DAMP .74 damping lagged every
       wheel tick, and every per-frame scrollTo() fought the CSS
       `scroll-behavior: smooth` on <html>, which is why scrolling felt
       like dragging through mud. Touch devices and reduced-motion keep
       their native scroll.
   It never touches the bilingual layer, the page-transition overlays or the
   live canvases.
   ========================================================================== */
(function () {
  'use strict';
  var doc = document, win = window, root = doc.documentElement, body = doc.body;
  if (!body) return;
  var reduced = win.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = win.matchMedia('(hover: none), (pointer: coarse)').matches;
  var clamp = function (v, a, b) { return v < a ? a : (v > b ? b : v); };

  /* ---------------- 1. the atmosphere sheet ----------------------------- */
  var layer = doc.createElement('div');
  layer.className = 'atmos';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML =
    '<div class="atmos__bg"></div>' +
    '<div class="atmos__bg2"></div>' +
    '<div class="atmos__bg-shade"></div>' +
    '<div class="atmos__wash"></div>' +
    '<div class="atmos__grid"></div>' +
    '<div class="atmos__beam"></div>' +
    '<div class="atmos__horizon"></div>' +
    '<div class="atmos__glow"></div>' +
    '<div class="atmos__grain"></div>';
  body.insertBefore(layer, body.firstChild);
  var bg = layer.querySelector('.atmos__bg');
  var wash = layer.querySelector('.atmos__wash');
  var grid = layer.querySelector('.atmos__grid');
  var beam = layer.querySelector('.atmos__beam');
  var glow = layer.querySelector('.atmos__glow');

  /* ---- scroll progress: a 2px acid bar, fixed to the viewport top -------
     Created here (not in any page's HTML) so every page gets it. Updated
     inside paint(), which already runs on every scroll event and every
     Lenis tick — no new loop. z-index sits above the nav, below the loader
     and the custom cursor. */
  var prog = doc.createElement('div');
  prog.className = 'scrollprog';
  prog.setAttribute('aria-hidden', 'true');
  body.appendChild(prog);
  function updateProg(y) {
    var max = doc.documentElement.scrollHeight - win.innerHeight;
    var f = max > 0 ? clamp(y / max, 0, 1) : 0;
    prog.style.transform = 'scaleX(' + f.toFixed(3) + ')';
  }

  /* ---- background image parallax: pointer + scroll, one composition -----
     gx/gy live here (not inside the glow block) so paint() can use them
     even on touch, where the glow never runs. bgTransform() is the only
     place that writes the bg transform; paint() feeds it the scroll drift
     and the glow loop feeds it the pointer drift. */
  var gx = win.innerWidth / 2, gy = win.innerHeight * 0.4;
  var bgScroll = 0;
  /* scroll-speed reactive flow: paint() measures how fast the page is
     moving and feeds it here. Fast scrolling speeds the wave animations
     up and widens the drift; when scrolling stops everything eases back
     to the calm 12s/14s base within ~1s (see the reset timer in paint). */
  var scrollVel = 0, lastScrollY = 0, lastScrollT = 0, flowReset = 0;
  var bg2 = layer.querySelector('.atmos__bg2');
  function bgTransform() {
    if (!bg || reduced) return;
    /* slow autonomous drift on top of pointer/scroll parallax, so the
       waves keep flowing even when the pointer is still: a horizontal
       sine (±26px, ~31s period) the inset slack absorbs without an edge.
       Amplitude grows with scroll speed (up to ~2x while flicking). */
    var t = Date.now() / 1000;
    var amp = 1 + Math.min(scrollVel, 4) * 0.25;
    var dx = Math.sin(t / 5) * 26 * amp, dy = Math.cos(t / 7) * 12 * amp;
    var px = (((gx - win.innerWidth / 2) * 0.012) + dx).toFixed(2);
    var py = (((gy - win.innerHeight / 2) * 0.012 + bgScroll * -0.02) + dy).toFixed(1);
    bg.style.transform = 'translate3d(' + px + 'px,' + py + 'px,0)';
  }

  /* ---- per-zone colour: watch top-level blocks crossing the viewport ---- */
  var ZONES = [
    ['glband', 'system'],
    ['works', 'work'],
    ['mapstage', 'work'],
    ['mods', 'explore'],
    ['exps', 'lab'],
    ['aiw', 'lab'],
    ['foot', 'foot']
  ];
  function zoneOf(el) {
    if (!el || !el.querySelectorAll) return 'intro';
    for (var i = 0; i < ZONES.length; i++) {
      if (el.matches && el.matches('.' + ZONES[i][0])) return ZONES[i][1];
      if (el.querySelector('.' + ZONES[i][0])) return ZONES[i][1];
    }
    return 'intro';
  }
  /* Real section blocks only. The fixed chrome (nav, menu, veil, cursor)
     always fills the viewport, so an element-ratio contest would let it win
     every frame and pin the palette to the intro tone. */
  var blocks = Array.prototype.slice.call(
    doc.querySelectorAll('main > section, main > header, footer, .glband, .works')
  ).filter(function (el) {
    var cs = win.getComputedStyle(el);
    return cs.position !== 'fixed' && cs.position !== 'sticky' && el.offsetHeight > 0;
  });
  var currentZone = 'intro';
  function setZone(z) {
    if (z && z !== currentZone) { currentZone = z; body.setAttribute('data-atm-zone', z); }
  }
  /* pick the block with the most pixels on screen — steady while scrolling */
  var lastZoneAt = 0;
  function updateZone(force) {
    var now = performance.now();
    if (!force && now - lastZoneAt < 90) return;
    lastZoneAt = now;
    var best = null, bestH = 0;
    for (var i = 0; i < blocks.length; i++) {
      var r = blocks[i].getBoundingClientRect();
      var h = Math.min(win.innerHeight, r.bottom) - Math.max(0, r.top);
      if (h > bestH) { bestH = h; best = blocks[i]; }
    }
    if (best) setZone(zoneOf(best));
  }
  updateZone(true);

  /* ---- scroll-driven parallax on the sheet ----------------------------- */
  var band = 0, bandTarget = 0;
  function paint(y) {
    updateProg(y);
    bgScroll = y;
    /* measure scroll speed (px/ms, smoothed) and let the waves answer it:
       fast flick -> animations run up to ~2.5x faster; calm -> back to base. */
    var now = Date.now();
    if (lastScrollT) {
      var dt = Math.max(now - lastScrollT, 1);
      var v = Math.abs(y - lastScrollY) / dt;
      scrollVel = scrollVel * 0.8 + v * 0.2;
      var dur1 = Math.max(12 / (1 + scrollVel * 0.9), 5).toFixed(1);
      var dur2 = Math.max(14 / (1 + scrollVel * 0.9), 6).toFixed(1);
      if (bg) bg.style.animationDuration = dur1 + 's';
      if (bg2) bg2.style.animationDuration = dur2 + 's';
      clearTimeout(flowReset);
      flowReset = setTimeout(function () {
        scrollVel = 0;
        if (bg) bg.style.animationDuration = '12s';
        if (bg2) bg2.style.animationDuration = '14s';
      }, 900);
    }
    lastScrollY = y; lastScrollT = now;
    bgTransform();
    if (reduced) return;
    wash.style.transform = 'translate3d(0,' + (-y * .10 + band).toFixed(1) + 'px,0)';
    grid.style.transform = 'translate3d(0,' + (-y * .04).toFixed(1) + 'px,0)';
    if (beam) beam.style.transform = 'translate3d(0,' + (-y * .07).toFixed(1) + 'px,0) rotate(18deg)';
  }

  /* ---------------- 1b. cursor glow (desktop fine pointer only) --------- */
  /* Immersive Garden-style: a large soft light that follows the pointer and
     tints the background as it moves. One rAF loop, transform-only, so it
     costs a single composited layer. The glow's colours come from CSS
     variables, which the per-zone rules in atmosphere.css re-tint as the
     visible section changes. Never intercepts input (pointer-events: none
     in CSS); touch and reduced-motion never start the loop. */
  var finePointer = !reduced && !coarse;
  if (finePointer && glow) {
    var tx = gx, ty = gy, glowOn = false, glowRunning = false;
    doc.addEventListener('pointermove', function (e) {
      tx = e.clientX; ty = e.clientY;
      if (!glowOn) {
        glowOn = true;
        gx = tx; gy = ty;
        glow.classList.add('is-on');
      }
      if (!glowRunning) { glowRunning = true; requestAnimationFrame(glowTick); }
    }, { passive: true });
    doc.addEventListener('pointerleave', function () {
      glowOn = false;
      glow.classList.remove('is-on');
    });
    function glowTick() {
      if (!glowRunning) return;
      if (!doc.hidden && glowOn) {
        gx += (tx - gx) * 0.08;                 /* slow lerp: light lags the hand */
        gy += (ty - gy) * 0.08;
        glow.style.transform = 'translate3d(' + (gx - 320).toFixed(1) + 'px,' + (gy - 320).toFixed(1) + 'px,0)';
        bgTransform();                          /* same loop, same lerp — no second rAF */
      }
      if (glowOn) requestAnimationFrame(glowTick);
      else glowRunning = false;
    }
  }

  /* ---------------- 2. smooth scroll (Lenis, desktop wheel only) -------- */
  /* Lenis owns the glide; the browser's native scroll is the fallback if
     the CDN is unreachable. Native touch scrolling is untouched
     (smoothTouch stays off), and reduced-motion gets no smoothing at all. */
  var lenis = null;
  win.__lenis = null; /* exposed for the hero module: it needs stop()/scrollTo()
     to freeze a mid-flight glide and to jump under the reverse veil */
  function syncLenisLock() {
    if (!lenis) return;
    if (body.classList.contains('is-lock') || body.classList.contains('hero-lock')) lenis.stop();
    else lenis.start();
  }
  function initLenis() {
    if (reduced || coarse || !win.Lenis) return;
    try {
      lenis = new win.Lenis({
        duration: 1.15,          /* glide length: silky, not draggy */
        easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
        smoothWheel: true,
        touch: false,
        syncTouch: false
      });
      win.__lenis = lenis;
      /* keep GSAP ScrollTrigger in step with the smoothed scroll */
      if (win.gsap && win.ScrollTrigger) lenis.on('scroll', win.ScrollTrigger.update);
      lenis.on('scroll', function (e) { paint(e.scroll); updateZone(); });
      (function raf(time) { lenis.raf(time); requestAnimationFrame(raf); })();
      syncLenisLock();
      /* loader / menu lock the page by adding .is-lock to <body> — pause
         the glide while locked so the page cannot scroll under an overlay */
      new MutationObserver(syncLenisLock).observe(body, { attributes: true, attributeFilter: ['class'] });
      doc.addEventListener('kasper:ready', syncLenisLock);
      doc.addEventListener('kasper:loader-done', syncLenisLock);
    } catch (err) { lenis = null; }
  }
  if (win.Lenis) initLenis();
  else {
    var s = doc.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/lenis@1.1.18/dist/lenis.min.js';
    s.defer = true;
    s.onload = initLenis;
    s.onerror = function () { lenis = null; };   /* stay on native scroll */
    doc.head.appendChild(s);
  }

  win.addEventListener('scroll', function () {
    var y = win.scrollY;
    paint(y);
    updateZone();
  }, { passive: true });

  /* ---- in-page anchors ride the same glide ----------------------------- */
  doc.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    var href = a.getAttribute('href');
    if (!href || href === '#') return;
    var dest = null;
    try { dest = doc.querySelector(href); } catch (err) {}
    if (!dest) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(dest, { offset: -8, duration: 1.2 });
    else dest.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  });

  paint(win.scrollY);
})();
