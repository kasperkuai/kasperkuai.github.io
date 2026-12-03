/* HOME — index.html only.
   (1) Drives the loader's ring + phase text off the same 000→100 counter that
       site.js already owns.
   (2) Draws a 3D point-cloud sculpture BEHIND the frosted sheet. Scrolling
       morphs sphere → ribbon → grid; the pointer rotates, pushes and parallaxes
       the field. Nothing here is a video or a pre-rendered frame.
   No framework, no dependencies, DPR-capped, reduced-motion aware. */
(function () {
  'use strict';

  var doc = document;
  var win = window;
  var reduced = win.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = win.matchMedia('(hover: none), (pointer: coarse)').matches;
  var clamp = function (v, a, b) { return v < a ? a : (v > b ? b : v); };

  /* ------------------------------------------------------------------ *
   * 2. THE FIELD — a point cloud with three morph targets
   * ------------------------------------------------------------------ */
  var cv = doc.querySelector('[data-hx]');
  var hero = doc.querySelector('[data-hero]');
  var mote = doc.querySelector('[data-hero-mote]');
  var glass = doc.querySelector('[data-hglass]');
  var title = doc.querySelector('.hglass .hero__title');
  var track = doc.querySelector('[data-morph-bar]');
  var stageLabel = doc.querySelector('[data-morph-stage]');
  if (!cv || !hero) return;

  var g = cv.getContext('2d');
  var W = 0, H = 0, dpr = 1;
  var N = win.innerWidth < 720 ? 520 : 1280;
  var S = [], B = [], G = [], P = [];
  var COL = ['#F6EFE3', '#FFE9C9', '#9FE8E0', '#C6F24B'];

  function build() {
    var cols = Math.ceil(Math.sqrt(N));
    for (var i = 0; i < N; i++) {
      /* fibonacci sphere — an even shell, no clumping at the poles */
      var y = 1 - (i / (N - 1)) * 2;
      var r = Math.sqrt(Math.max(0, 1 - y * y));
      var th = i * 2.399963229728653;
      S.push([Math.cos(th) * r, y, Math.sin(th) * r]);

      /* a three-turn ribbon with a slow wobble */
      var a = (i / N) * Math.PI * 6;
      B.push([
        Math.cos(a) * (0.66 + 0.19 * Math.sin(i * 0.037)),
        Math.sin(a) * 0.52,
        Math.sin(a * 2 + i * 0.002) * 0.38
      ]);

      /* a flat lattice that the field resolves into at the bottom of the hero */
      var gx = (i % cols) / (cols - 1) * 1.8 - 0.9;
      var gy = Math.floor(i / cols) / (cols - 1) * 1.6 - 0.8;
      G.push([gx, gy, Math.sin(gx * 3.1) * Math.cos(gy * 2.4) * 0.18]);

      P.push({
        px: 0, py: 0,
        col: i % 23 === 0 ? COL[3] : (i % 9 === 0 ? COL[2] : (i % 3 === 0 ? COL[1] : COL[0])),
        sz: 0.8 + Math.random() * 1.7,
        ph: Math.random() * Math.PI * 2
      });
    }
  }
  build();

  function size() {
    var r = (mote || hero).getBoundingClientRect();
    dpr = Math.min(win.devicePixelRatio || 1, 2);
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  size();
  win.addEventListener('resize', size, { passive: true });

  /* ------------------------------------------------------------------ *
   * 2b. FOREGROUND SPRAY — sharp motes above the glass. The blurred cloud
   *     behind the sheet gives depth; these keep the particle feel crisp.
   * ------------------------------------------------------------------ */
  var fcv = doc.querySelector('[data-hx-front]');
  var fg = fcv ? fcv.getContext('2d') : null;
  var FP = [], FN = win.innerWidth < 720 ? 60 : 130;
  (function buildFront() {
    for (var i = 0; i < FN; i++) {
      FP.push({
        x: Math.random(), y: Math.random(),
        vx: (Math.random() - .5) * .0016, vy: -.0007 - Math.random() * .0015,
        r: .6 + Math.random() * 1.7,
        ph: Math.random() * 6.283,
        col: COL[i % 4]
      });
    }
  })();
  function sizeFront() {
    if (!fcv) return;
    fcv.width = Math.round(W * dpr); fcv.height = Math.round(H * dpr);
    if (fg) fg.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  sizeFront();
  var origSize = size;
  size = function () { origSize(); sizeFront(); };
  win.addEventListener('resize', sizeFront, { passive: true });

  /* pointer state — normalised to the hero box, plus a smoothed follow.
     The cursor pushes the point cloud and attracts the wordmark; no ribbon
     or trail is drawn anywhere in the hero. */
  var mx = -9999, my = -9999, gx = 0, gy = 0, sx = 0, sy = 0;
  var px = -9999, py = -9999;   /* viewport-space pointer, for the name */
  var nx = 0, ny = 0;           /* eased pointer for the name's 3D tilt */
  hero.addEventListener('pointermove', function (e) {
    var r = (mote || hero).getBoundingClientRect();
    mx = e.clientX - r.left; my = e.clientY - r.top;
    px = e.clientX; py = e.clientY;
    gx = clamp((mx / r.width - 0.5) * 2, -1, 1);
    gy = clamp((my / r.height - 0.5) * 2, -1, 1);
  }, { passive: true });
  hero.addEventListener('pointerleave', function () {
    mx = -9999; my = -9999; px = -9999; py = -9999; gx = 0; gy = 0;
  }, { passive: true });

  /* ------------------------------------------------------------------ *
   * 2a. THE NAME — the only cursor-driven effect in the hero.
   *     Each glyph leans toward the pointer and brightens; the whole
   *     wordmark tilts in 3D. Independent translate/scale properties are
   *     used so kdrift's transform animation keeps running underneath.
   * ------------------------------------------------------------------ */
  var letters = [];
  function cacheLetters() {
    letters = [];
    if (!title) return;
    var els = title.querySelectorAll('.k');
    for (var i = 0; i < els.length; i++) {
      letters.push({
        el: els[i],
        ox: els[i].offsetLeft + els[i].offsetWidth / 2,
        oy: els[i].offsetTop + els[i].offsetHeight / 2,
        e: 0, kx: 0, ky: 0
      });
    }
  }
  function syncLetters() {
    var els = title ? title.querySelectorAll('.k') : null;
    if (!els || !els.length) return;
    if (!letters.length || letters[0].el !== els[0]) cacheLetters();
  }
  syncLetters();
  win.addEventListener('load', function () { setTimeout(syncLetters, 500); }, { once: true });
  doc.addEventListener('kasper:lang', function () { setTimeout(syncLetters, 140); });

  /* scroll progress across the first viewport */
  var p = 0, pTarget = 0, visible = true;
  function onScroll() {
    pTarget = clamp(win.scrollY / (win.innerHeight * 0.92), 0, 1);
  }
  win.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if ('IntersectionObserver' in win) {
    new win.IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0 }).observe(hero);
  }

  var t0 = performance.now();
  var MORPH = ['SPHERE / 00', 'RIBBON / 01', 'LATTICE / 02'];
  var lastLabel = '';

  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible) return;
    var t = (now || performance.now()) - t0;
    p += (pTarget - p) * 0.075;

    /* the sheet, the wordmark and the readout all answer to the same progress.
       No backdrop blur: the cover has no glass panel any more. */
    if (glass) {
      glass.style.transform = 'translate3d(0,' + (p * 26).toFixed(1) + 'px,0) scale(' + (1 - p * 0.045).toFixed(4) + ')';
      glass.style.opacity = (1 - p * 0.5).toFixed(3);
    }
    if (title) {
      /* the title's tracking widens as you scroll away. The base differs by
         language: Latin -.03em, Chinese +.04em (CJK squares crowd at -.03em). */
      var zh = doc.documentElement.lang === 'zh-CN';
      title.style.letterSpacing = ((zh ? 0.04 : -0.03) + p * 0.16).toFixed(4) + 'em';
      title.style.opacity = (1 - p * 0.58).toFixed(3);
      nx += (gx - nx) * 0.085;
      ny += (gy - ny) * 0.085;
      if (reduced) {
        title.style.transform = 'scale(' + (1 + p * 0.11).toFixed(4) + ')';
      } else {
        title.style.transform =
          'perspective(1100px) translate3d(' + (nx * 10).toFixed(1) + 'px,' + (ny * 7).toFixed(1) + 'px,0) ' +
          'rotateX(' + (-ny * 5.4).toFixed(2) + 'deg) rotateY(' + (nx * 8.2).toFixed(2) + 'deg) ' +
          'scale(' + (1 + p * 0.11).toFixed(4) + ')';
        title.style.setProperty('--sheen', (50 + nx * 44).toFixed(1) + '%');

        syncLetters();
        if (letters.length) {
          var tr = title.getBoundingClientRect();
          var tcx = tr.left + tr.width / 2, tcy = tr.top + tr.height / 2;
          var ow = title.offsetWidth || tr.width, oh = title.offsetHeight || tr.height;
          var fadeName = 1 - p * 0.8;
          for (var li = 0; li < letters.length; li++) {
            var L = letters[li];
            var lx = tcx + (L.ox - ow / 2), ly = tcy + (L.oy - oh / 2);
            var target = 0, ddx = 0, ddy = 0;
            if (px > -9000) {
              ddx = px - lx; ddy = py - ly;
              var dist = Math.sqrt(ddx * ddx + ddy * ddy);
              var f = clamp(1 - dist / 300, 0, 1);
              target = f * f * (3 - 2 * f) * fadeName;
            }
            var ease = Math.max(0.07, 0.16 - li * 0.014);
            L.e += (target - L.e) * ease;
            L.kx += (ddx * 0.09 * L.e - L.kx) * 0.18;
            L.ky += (ddy * 0.09 * L.e - L.ky) * 0.18;
            L.el.style.setProperty('--kx', L.kx.toFixed(2) + 'px');
            L.el.style.setProperty('--ky', L.ky.toFixed(2) + 'px');
            L.el.style.setProperty('--ks', (1 + L.e * 0.17).toFixed(3));
            L.el.style.setProperty('--kg', L.e.toFixed(3));
          }
        }
      }
    }
    if (track) track.style.width = (p * 100).toFixed(1) + '%';
    if (stageLabel) {
      var lab = MORPH[p < 0.5 ? 0 : (p < 0.86 ? 1 : 2)];
      if (lab !== lastLabel) { lastLabel = lab; stageLabel.textContent = lab; }
    }

    /* ---------- draw the field ---------- */
    g.clearRect(0, 0, W, H);
    g.globalCompositeOperation = 'lighter';

    sx += (gx - sx) * 0.045;
    sy += (gy - sy) * 0.045;
    var rotY = t * 0.00013 + sx * 0.68;
    var rotX = -0.16 + sy * 0.42;
    var cy = Math.cos(rotY), sY = Math.sin(rotY);
    var cx = Math.cos(rotX), sX = Math.sin(rotX);
    var R = Math.min(W, H) * (0.315 + p * 0.16);
    var ox = W * 0.5 + sx * 26, oy = H * 0.48 + sy * 18;
    var s = p * 2;                       /* 0→1 sphere→ribbon, 1→2 ribbon→grid */
    var k1 = clamp(s, 0, 1), k2 = clamp(s - 1, 0, 1);
    var fade = 1 - p * 0.38;
    var breathe = 1 + Math.sin(t * 0.00042) * 0.018;

    var i, A, Bt, C, x, y, z, xr, yr, zr, persp, px2, py2, dx, dy, d2, f, pinfo;
    var lineFrom = null;

    for (i = 0; i < N; i++) {
      A = S[i]; Bt = B[i]; C = G[i];
      x = (A[0] + (Bt[0] - A[0]) * k1);
      y = (A[1] + (Bt[1] - A[1]) * k1);
      z = (A[2] + (Bt[2] - A[2]) * k1);
      x += (C[0] - x) * k2; y += (C[1] - y) * k2; z += (C[2] - z) * k2;

      /* a slow per-particle shimmer keeps the cloud alive when still */
      var wob = Math.sin(t * 0.0009 + P[i].ph) * 0.022 * (1 + p);
      x += wob; y += Math.cos(t * 0.0011 + P[i].ph) * 0.018;

      /* rotate Y then X */
      xr = x * cy + z * sY;
      zr = -x * sY + z * cy;
      yr = y * cx - zr * sX;
      zr = y * sX + zr * cx;

      persp = 2.7 / (2.7 + zr * 0.9);
      px2 = ox + xr * R * persp * breathe;
      py2 = oy + yr * R * persp * breathe;

      /* the cursor pushes nearby motes aside */
      if (mx > -9000) {
        dx = px2 - mx; dy = py2 - my; d2 = dx * dx + dy * dy;
        if (d2 < 158 * 158) {
          f = (1 - Math.sqrt(d2) / 158) * 26;
          var inv = 1 / Math.sqrt(d2 + 1);
          px2 += dx * inv * f; py2 += dy * inv * f;
        }
      }

      pinfo = P[i];
      var depth = clamp((zr + 1) / 2, 0, 1);
      g.globalAlpha = (0.30 + depth * 0.70) * fade;
      g.fillStyle = pinfo.col;
      var rad = pinfo.sz * (0.6 + persp * 0.9) * (1 + p * 0.3);
      /* a soft halo on a subset of motes makes the cloud read as light,
         not as dust — cheap because it is one extra arc per seventh mote */
      if (i % 7 === 0) {
        g.globalAlpha = 0.06 * fade;
        g.beginPath(); g.arc(px2, py2, rad * 4.4, 0, Math.PI * 2); g.fill();
        g.globalAlpha = (0.30 + depth * 0.70) * fade;
      }
      g.beginPath(); g.arc(px2, py2, rad, 0, Math.PI * 2); g.fill();

      /* a short motion streak instead of a trail buffer — cheap and fluid */
      if (i % 5 === 0 && pinfo.px) {
        g.globalAlpha = 0.10 * fade;
        g.strokeStyle = pinfo.col; g.lineWidth = 0.6;
        g.beginPath(); g.moveTo(pinfo.px, pinfo.py); g.lineTo(px2, py2); g.stroke();
      }
      pinfo.px = px2; pinfo.py = py2;

      /* sparse filaments give the ribbon its woven quality */
      if (i % 11 === 0) {
        if (lineFrom) {
          g.globalAlpha = 0.055 * fade;
          g.strokeStyle = '#9FE8E0'; g.lineWidth = 0.5;
          g.beginPath(); g.moveTo(lineFrom[0], lineFrom[1]); g.lineTo(px2, py2); g.stroke();
          lineFrom = null;
        } else lineFrom = [px2, py2];
      }
    }

    /* a bright nucleus that swells as the field resolves into the lattice */
    var nr = (10 + p * 70) * (1 + Math.sin(t * 0.0016) * 0.08);
    var ng = g.createRadialGradient(ox, oy, 0, ox, oy, nr);
    ng.addColorStop(0, 'rgba(255,233,201,' + (0.10 * fade).toFixed(3) + ')');
    ng.addColorStop(1, 'rgba(255,233,201,0)');
    g.fillStyle = ng;
    g.beginPath(); g.arc(ox, oy, nr, 0, Math.PI * 2); g.fill();

    g.globalCompositeOperation = 'source-over';

    if (fg) {
      fg.clearRect(0, 0, W, H);
      fg.globalCompositeOperation = 'lighter';
      for (var q = 0; q < FP.length; q++) {
        var fp = FP[q];
        fp.x += fp.vx; fp.y += fp.vy;
        if (fp.y < -.02) { fp.y = 1.02; fp.x = Math.random(); }
        if (fp.x < -.02) fp.x = 1.02; else if (fp.x > 1.02) fp.x = -.02;
        var fx = fp.x * W + sx * 38, fy = fp.y * H + sy * 24;
        if (mx > -9000) {
          var ddx = fx - mx, ddy = fy - my, dd = Math.sqrt(ddx * ddx + ddy * ddy);
          if (dd < 125) { var push = (1 - dd / 125) * 24; fx += ddx / (dd + 1) * push; fy += ddy / (dd + 1) * push; }
        }
        /* keep the wordmark readable: motes dim over the central type */
        var central = Math.abs(fp.x - .5) < .23 && Math.abs(fp.y - .5) < .2;
        var fa = (central ? .16 : .78) * (1 - p * .55) * (.58 + .42 * Math.sin(t * .002 + fp.ph));
        var fr = fp.r * (1 + .3 * Math.sin(t * .003 + fp.ph));
        fg.globalAlpha = fa;
        fg.fillStyle = fp.col;
        fg.beginPath(); fg.arc(fx, fy, fr, 0, 6.2832); fg.fill();
        fg.globalAlpha = fa * .22;
        fg.strokeStyle = fp.col; fg.lineWidth = .6;
        fg.beginPath(); fg.moveTo(fx, fy + fr * 2.5); fg.lineTo(fx, fy + fr * 9); fg.stroke();
      }
      fg.globalAlpha = 1; fg.globalCompositeOperation = 'source-over';
    }

    if (reduced) { /* still draw one frame, then let the loop idle cheaply */ }
  }
  requestAnimationFrame(frame);

  /* ------------------------------------------------------------------ *
   * 3. A little extra: press anywhere in the hero = a visible pulse in
   *    the field (the shared click-burst layer already handles the motes).
   * ------------------------------------------------------------------ */
  if (!coarse) {
    hero.addEventListener('pointerdown', function () {
      if (!glass) return;
      glass.animate(
        [{ filter: 'brightness(1.5)' }, { filter: 'brightness(1)' }],
        { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }
      );
    }, { passive: true });
  }
})();
