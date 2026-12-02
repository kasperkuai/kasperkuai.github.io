/* KASPER® — DIGITAL ARTIFACTS
   The home "system" band: a real-time particle field, not a render.

   Why this file exists: the band makes a factual claim ("nothing here is a
   video; the numbers below are read from the running renderer"). When the hero
   moved to a still poster the WebGL scene went away and those readouts were
   left pointing at nothing. This rebuilds the claim honestly in 2D canvas —
   ~1400 motes integrated per frame, a live fps counter, the real pixel ratio —
   so every number on screen is measured rather than written. */
(function () {
  'use strict';

  var doc = document;
  var section = doc.querySelector('[data-gl-band]');
  if (!section) return;

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var out = {
    engine: section.querySelector('[data-stat="engine"]'),
    particles: section.querySelector('[data-stat="particles"]'),
    fps: section.querySelector('[data-stat="fps"]'),
    dpr: section.querySelector('[data-stat="dpr"]')
  };

  var cv = doc.createElement('canvas');
  cv.className = 'glband__cv';
  cv.setAttribute('aria-hidden', 'true');
  section.insertBefore(cv, section.firstChild);
  var g = cv.getContext('2d');

  var W = 0, H = 0, dpr = 1, area = 0;
  var ps = [], glows = [];
  var mx = .5, my = .5, tmx = .5, tmy = .5, hasPointer = false;

  var ACC = ['#F6EFE3', '#FFE2B8', '#9FE8E0', '#C6F24B'];

  function size() {
    var r = section.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, r.width);
    H = Math.max(1, r.height);
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (out.dpr) out.dpr.textContent = dpr.toFixed(2);
    build();
  }

  function build() {
    var target = W < 760 ? 420 : Math.min(1500, Math.round(W * H / 1250));
    if (out.particles) out.particles.textContent = String(target);
    area = W * H;
    ps = [];
    for (var i = 0; i < target; i++) {
      var z = .28 + Math.random() * .72;
      ps.push({
        x: Math.random() * W,
        y: Math.random() * H,
        z: z,
        vx: (Math.random() - .5) * .12,
        vy: -(.04 + Math.random() * .22) * z,
        r: .35 + z * 2.1,
        o: .12 + z * .5,
        c: ACC[Math.random() < .68 ? 0 : (Math.random() < .5 ? 1 : (Math.random() < .6 ? 2 : 3))],
        ph: Math.random() * Math.PI * 2,
        sp: .4 + Math.random() * 1.2
      });
    }
    glows = [];
    var n = W < 760 ? 3 : 5;
    for (var k = 0; k < n; k++) {
      glows.push({
        x: Math.random(), y: .18 + Math.random() * .64,
        r: .22 + Math.random() * .3,
        ax: .06 + Math.random() * .1, ay: .05 + Math.random() * .09,
        sx: .00013 + Math.random() * .00022, sy: .00009 + Math.random() * .0002,
        ph: Math.random() * Math.PI * 2,
        warm: k % 2 === 0
      });
    }
  }

  size();
  var rt = null;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(size, 180);
  });

  section.addEventListener('pointermove', function (e) {
    var r = section.getBoundingClientRect();
    tmx = (e.clientX - r.left) / r.width;
    tmy = (e.clientY - r.top) / r.height;
    hasPointer = true;
  }, { passive: true });
  section.addEventListener('pointerleave', function () { hasPointer = false; }, { passive: true });

  /* one frame */
  function draw(t, dt) {
    mx += (tmx - mx) * .05;
    my += (tmy - my) * .05;

    g.clearRect(0, 0, W, H);

    /* drifting volumes — cheap atmosphere under the motes */
    g.globalCompositeOperation = 'lighter';
    for (var k = 0; k < glows.length; k++) {
      var gl = glows[k];
      var gx = (gl.x + Math.sin(t * gl.sx + gl.ph) * gl.ax) * W;
      var gy = (gl.y + Math.cos(t * gl.sy + gl.ph) * gl.ay) * H;
      var gr = gl.r * Math.min(W, H) * (1 + Math.sin(t * .0004 + gl.ph) * .12);
      var rad = g.createRadialGradient(gx, gy, 0, gx, gy, gr);
      rad.addColorStop(0, gl.warm ? 'rgba(255,226,184,.10)' : 'rgba(159,232,224,.085)');
      rad.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = rad;
      g.beginPath(); g.arc(gx, gy, gr, 0, Math.PI * 2); g.fill();
    }
    g.globalCompositeOperation = 'source-over';

    var px = mx * W, py = my * H;
    var k2 = Math.min(1, dt / 16.7);

    for (var i = 0; i < ps.length; i++) {
      var p = ps[i];

      /* flow: a slow sine field, weighted by depth */
      var f = t * .00018 * p.sp + p.ph;
      p.vx += Math.sin(p.y * .006 + f) * .006 * p.z;
      p.vy += Math.cos(p.x * .005 - f) * .004 * p.z;

      /* pointer pushes the near layer aside */
      if (hasPointer) {
        var dx = p.x - px, dy = p.y - py;
        var d2 = dx * dx + dy * dy;
        var reach = 21000 * p.z;
        if (d2 < reach) {
          var d = Math.sqrt(d2) || 1;
          var force = (1 - d2 / reach) * .55 * p.z;
          p.vx += (dx / d) * force;
          p.vy += (dy / d) * force;
        }
      }

      p.vx *= .982; p.vy *= .982;
      p.vy -= .0016 * p.z;                 /* faint ascent */
      p.x += p.vx * k2;
      p.y += p.vy * k2;

      if (p.y < -6) { p.y = H + 6; p.x = Math.random() * W; p.vx = 0; p.vy = 0; }
      if (p.x < -6) p.x = W + 6; else if (p.x > W + 6) p.x = -6;
      if (p.y > H + 6) p.y = -6;

      var o = p.o * (.55 + Math.sin(t * .0011 * p.sp + p.ph) * .45);
      g.globalAlpha = Math.max(0, o);
      g.fillStyle = p.c;
      g.beginPath(); g.arc(p.x, p.y, p.r, 0, Math.PI * 2); g.fill();

      /* the brightest few get a halo, which reads as depth of field */
      if (p.z > .86) {
        g.globalAlpha = o * .18;
        g.beginPath(); g.arc(p.x, p.y, p.r * 3.6, 0, Math.PI * 2); g.fill();
      }
    }
    g.globalAlpha = 1;
  }

  /* fps readout, measured over a rolling window */
  var last = 0, acc = 0, frames = 0;

  function loop(now) {
    requestAnimationFrame(loop);
    if (!running) { last = now; return; }
    var dt = last ? Math.min(64, now - last) : 16.7;
    last = now;
    draw(now, dt);
    frames++; acc += dt;
    if (acc > 520) {
      if (out.fps) out.fps.textContent = Math.round(1000 / (acc / frames)) + '';
      acc = 0; frames = 0;
    }
  }

  var running = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      running = en[0].isIntersecting;
    }, { rootMargin: '160px 0px' }).observe(section);
  }

  if (reduced) {
    running = false;
    draw(1200, 16.7);
    if (out.fps) out.fps.textContent = 'static';
    if (out.engine) out.engine.textContent = 'CANVAS 2D';
    return;
  }

  if (out.engine) out.engine.textContent = 'CANVAS 2D';
  requestAnimationFrame(loop);
})();
