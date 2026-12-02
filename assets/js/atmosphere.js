/* ==========================================================================
   ATMOSPHERE — site-wide depth + scroll feel. Additive, no dependencies.
   (1) Builds a fixed, layered ground (washes + grid + light beam) that drifts
       with scroll and changes colour per visible zone.
   (2) Replaces the browser's linear wheel scroll with a damped spring so the
       long waterfall pages feel light and settle with a small elastic rebound.
       Touch devices and reduced-motion keep their native scroll.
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
    '<div class="atmos__wash"></div>' +
    '<div class="atmos__grid"></div>' +
    '<div class="atmos__beam"></div>' +
    '<div class="atmos__horizon"></div>';
  body.insertBefore(layer, body.firstChild);
  var wash = layer.querySelector('.atmos__wash');
  var grid = layer.querySelector('.atmos__grid');
  var beam = layer.querySelector('.atmos__beam');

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
    if (reduced) return;
    wash.style.transform = 'translate3d(0,' + (-y * .10 + band).toFixed(1) + 'px,0)';
    grid.style.transform = 'translate3d(0,' + (-y * .04).toFixed(1) + 'px,0)';
    if (beam) beam.style.transform = 'translate3d(0,' + (-y * .07).toFixed(1) + 'px,0) rotate(18deg)';
  }

  /* ---------------- 2. spring scroll (desktop wheel only) ---------------- */
  var STIFF = .12, DAMP = .74;
  var target = win.scrollY || 0, current = target, velocity = 0, looping = false;
  function maxY() { return Math.max(0, root.scrollHeight - win.innerHeight); }

  function blocked(e) {
    if (reduced || coarse) return true;
    if (body.classList.contains('is-lock')) return true;
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return true;
    var t = e.target;
    while (t && t !== body && t.nodeType === 1) {
      var oy;
      try { oy = win.getComputedStyle(t).overflowY; } catch (err) { break; }
      if ((oy === 'auto' || oy === 'scroll') && t.scrollHeight > t.clientHeight + 2) return true;
      t = t.parentNode;
    }
    return false;
  }
  function onWheel(e) {
    if (blocked(e)) return;
    var d = e.deltaY;
    if (e.deltaMode === 1) d *= 16;
    else if (e.deltaMode === 2) d *= win.innerHeight;
    if (!d) return;
    e.preventDefault();
    var m = maxY(), before = target;
    target = clamp(target + d, 0, m);
    if (before === target) bandTarget = clamp(d * .045, -24, 24);  /* edge rubber band */
    ensureLoop();
  }
  function ensureLoop() { if (!looping) { looping = true; win.requestAnimationFrame(tick); } }
  function tick() {
    var m = maxY();
    var f = (target - current) * STIFF;
    velocity = (velocity + f) * DAMP;
    current += velocity;
    if (current < 0) { current = 0; velocity *= -.3; }
    if (current > m) { current = m; velocity *= -.3; }
    win.scrollTo(0, current);
    bandTarget *= .86;
    band += (bandTarget - band) * .18;
    paint(win.scrollY);
    var moving = Math.abs(target - current) > .35 || Math.abs(velocity) > .35 || Math.abs(bandTarget) > .3;
    if (moving) win.requestAnimationFrame(tick);
    else { looping = false; current = target = win.scrollY; velocity = 0; band = bandTarget = 0; }
  }

  win.addEventListener('wheel', onWheel, { passive: false });
  win.addEventListener('scroll', function () {
    var y = win.scrollY;
    if (Math.abs(y - current) > 3) { current = target = y; velocity = 0; }  /* keyboard / scrollbar / touch */
    paint(y);
    updateZone();
  }, { passive: true });

  /* ---- in-page anchors ride the same spring ---------------------------- */
  doc.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    var href = a.getAttribute('href');
    if (!href || href === '#') return;
    var dest = null;
    try { dest = doc.querySelector(href); } catch (err) {}
    if (!dest) return;
    e.preventDefault();
    target = clamp(dest.getBoundingClientRect().top + win.scrollY - 8, 0, maxY());
    ensureLoop();
  });

  paint(win.scrollY);
})();
