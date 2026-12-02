/* KASPER® — live specimens
   The Experiments grid is not a gallery of screenshots. Every card here paints
   itself, per frame, in this tab: canvas 2D, DOM transforms and one CSS-only
   marquee. Nothing is a video, an image or a GIF.

   Mounting is lazy (IntersectionObserver) and paused when off-screen, so seven
   running specimens cost nothing while the reader is up in the playground. */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var INK = '#F2F1ED';
  var ACID = '#C7FF4D';
  var DIM = 'rgba(242,241,237,.22)';
  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function lang() { return root.lang === 'zh-CN' ? 'zh' : 'en'; }
  function tx(en, zh) { return lang() === 'zh' ? zh : en; }

  /* deterministic pseudo-random so the layout of a specimen is stable */
  function rnd(seed) {
    var s = seed;
    return function () { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
  }

  function ctxOf(cv) {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var w = Math.max(1, Math.round(cv.clientWidth * dpr));
    var h = Math.max(1, Math.round(cv.clientHeight * dpr));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    var c = cv.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    return c;
  }

  /* --------------------------------------------------------------- specimens */
  var SPECS = {};

  /* EX-02 · glyph displacement field -------------------------------------- */
  SPECS.glyph = function (cv) {
    var ramp = '.:-=+*#%@';
    return function (t, pt) {
      var c = ctxOf(cv);
      var W = cv.clientWidth, H = cv.clientHeight;
      c.clearRect(0, 0, W, H);
      c.font = '11px ui-monospace, monospace';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      var cell = 15;
      var cols = Math.ceil(W / cell), rows = Math.ceil(H / cell);
      var px = pt.x * W, py = pt.y * H;
      for (var y = 0; y < rows; y++) {
        for (var x = 0; x < cols; x++) {
          var gx = x * cell + cell / 2, gy = y * cell + cell / 2;
          var dx = gx - px, dy = gy - py;
          var d = Math.sqrt(dx * dx + dy * dy);
          var force = Math.max(0, 1 - d / 190);
          var wave = Math.sin((x * 0.34) + (y * 0.21) + t * 1.6) * 0.5 + 0.5;
          var pick = Math.min(ramp.length - 1, Math.floor((wave * 0.65 + force * 0.9) * ramp.length));
          var ch = ramp.charAt(pick);
          if (ch === '.') continue;
          c.globalAlpha = 0.16 + force * 0.84;
          c.fillStyle = force > 0.55 ? ACID : INK;
          var push = force * 9;
          c.fillText(ch, gx + (dx / (d || 1)) * push, gy + (dy / (d || 1)) * push);
        }
      }
      c.globalAlpha = 1;
    };
  };

  /* EX-03 · ordered dither, 4x4 -------------------------------------------- */
  SPECS.dither = function (cv) {
    var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    var off = null, offW = 0, offH = 0, img = null;
    var BLOCK = 5;
    return function (t) {
      var c = ctxOf(cv);
      var W = cv.clientWidth, H = cv.clientHeight;
      var lw = Math.max(1, Math.ceil(W / BLOCK));
      var lh = Math.max(1, Math.ceil(H / BLOCK));
      if (!off) { off = doc.createElement('canvas'); }
      if (offW !== lw || offH !== lh) {
        off.width = lw; off.height = lh; offW = lw; offH = lh;
        img = off.getContext('2d').createImageData(lw, lh);
      }
      var data = img.data;
      var scale = 0.055;
      for (var y = 0; y < lh; y++) {
        for (var x = 0; x < lw; x++) {
          /* a slow rotating band of light crossed with a fine interlace */
          var nx = (x / lw - 0.5) * 3.1, ny = (y / lh - 0.5) * 2.3;
          var r = Math.sqrt(nx * nx + ny * ny);
          var ang = Math.atan2(ny, nx);
          var v = 0.5 + 0.5 * Math.sin(r * 7.0 - t * 1.1 + Math.sin(ang * 3 + t * 0.6) * 1.4);
          v *= 0.55 + 0.45 * Math.sin(x * 0.09 + t * 0.5);
          var th = (BAYER[(x % 4) + (y % 4) * 4] + 0.5) / 16;
          var on = v > th ? 1 : 0;
          var i = (y * lw + x) * 4;
          var k = on ? 242 : 14;
          data[i] = k; data[i + 1] = k; data[i + 2] = on ? 238 : 18;
          data[i + 3] = 255;
        }
      }
      off.getContext('2d').putImageData(img, 0, 0);
      c.imageSmoothingEnabled = false;
      c.clearRect(0, 0, W, H);
      c.drawImage(off, 0, 0, W, H);
      void scale;
    };
  };

  /* EX-04 · conway, one bit ------------------------------------------------- */
  SPECS.life = function (cv) {
    var cols = 0, rows = 0, grid = null, next = null, acc = 0, step = 0;
    var seed = 7;
    function init(col, row) {
      cols = col; rows = row;
      grid = new Uint8Array(cols * rows);
      next = new Uint8Array(cols * rows);
      var r = rnd(seed);
      for (var i = 0; i < grid.length; i++) grid[i] = r() > 0.72 ? 1 : 0;
      /* a glider gun-ish cluster so the frame is never empty */
      for (var k = 0; k < 14; k++) {
        var cx = 2 + Math.floor(r() * (cols - 4)), cy = 2 + Math.floor(r() * (rows - 4));
        grid[cy * cols + cx] = 1;
        grid[cy * cols + cx + 1] = 1;
        grid[(cy + 1) * cols + cx] = 1;
      }
    }
    function tick() {
      for (var y = 0; y < rows; y++) {
        for (var x = 0; x < cols; x++) {
          var n = 0;
          for (var oy = -1; oy <= 1; oy++) {
            for (var ox = -1; ox <= 1; ox++) {
              if (ox === 0 && oy === 0) continue;
              var px = (x + ox + cols) % cols, py = (y + oy + rows) % rows;
              n += grid[py * cols + px];
            }
          }
          var i = y * cols + x, alive = grid[i];
          next[i] = alive ? (n === 2 || n === 3 ? 1 : 0) : (n === 3 ? 1 : 0);
        }
      }
      var tmp = grid; grid = next; next = tmp;
      step++;
    }
    return function (t, pt, dt) {
      var c = ctxOf(cv);
      var W = cv.clientWidth, H = cv.clientHeight;
      var cell = 7;
      var cc = Math.floor(W / cell), rc = Math.floor(H / cell);
      if (cc !== cols || rc !== rows) { init(cc, rc); }
      acc += dt;
      while (acc > 90) { tick(); acc -= 90; }
      if (cols !== cc || rows !== rc) return;
      c.fillStyle = '#0D0F10';
      c.fillRect(0, 0, W, H);
      var px = pt.x * W, py = pt.y * H;
      for (var y = 0; y < rows; y++) {
        for (var x = 0; x < cols; x++) {
          if (!grid[y * cols + x]) continue;
          var gx = x * cell, gy = y * cell;
          var d = Math.hypot(gx - px, gy - py);
          c.fillStyle = d < 90 ? ACID : (step % 2 ? INK : 'rgba(242,241,237,.82)');
          c.fillRect(gx, gy, cell - 1, cell - 1);
        }
      }
    };
  };

  /* EX-05 · harmonograph, 3:2 ------------------------------------------------ */
  SPECS.harmono = function (cv) {
    var phase = 0;
    return function (t) {
      var c = ctxOf(cv);
      var W = cv.clientWidth, H = cv.clientHeight;
      c.fillStyle = 'rgba(9,10,11,.075)';
      c.fillRect(0, 0, W, H);
      phase += 0.006 + (t % 3) * 0.00002;
      var cx = W / 2, cy = H / 2, R = Math.min(W, H) * 0.41;
      c.lineWidth = 0.9;
      c.strokeStyle = 'rgba(242,241,237,.55)';
      c.beginPath();
      var N = 900;
      for (var i = 0; i < N; i++) {
        var u = i / N * Math.PI * 2 * 1.5;
        var damp = Math.exp(-u * 0.055);
        var x = cx + R * damp * (Math.sin(u * 3 + phase) + Math.sin(u * 2 + phase * 1.3) * 0.7);
        var y = cy + R * damp * (Math.cos(u * 2 - phase * 0.8) + Math.cos(u * 3 + phase) * 0.5);
        if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
      }
      c.stroke();
      /* the pen itself */
      var u2 = (t * 0.55) % (Math.PI * 3);
      var d2 = Math.exp(-u2 * 0.055);
      var ox = cx + R * d2 * (Math.sin(u2 * 3 + phase) + Math.sin(u2 * 2 + phase * 1.3) * 0.7);
      var oy = cy + R * d2 * (Math.cos(u2 * 2 - phase * 0.8) + Math.cos(u2 * 3 + phase) * 0.5);
      c.fillStyle = ACID;
      c.beginPath(); c.arc(ox, oy, 2.4, 0, Math.PI * 2); c.fill();
    };
  };

  /* EX-06 · ascii bloom ----------------------------------------------------- */
  SPECS.bloom = function (cv) {
    var ramp = ' .,:;i1tfLCG08@';
    return function (t, pt) {
      var c = ctxOf(cv);
      var W = cv.clientWidth, H = cv.clientHeight;
      c.fillStyle = '#0B0C0D';
      c.fillRect(0, 0, W, H);
      c.font = '10px ui-monospace, monospace';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      var cell = 11;
      var cx = W * (0.32 + pt.x * 0.36), cy = H * (0.5 + Math.sin(t * 0.4) * 0.06);
      for (var y = 0; y < H; y += cell) {
        for (var x = 0; x < W; x += cell) {
          var dx = (x - cx) / (W * 0.55), dy = (y - cy) / (H * 0.5);
          var r = Math.sqrt(dx * dx + dy * dy);
          var a = Math.atan2(dy, dx);
          var v = Math.abs(Math.sin(r * 9 - t * 1.8 + a * 2)) * Math.exp(-r * 1.25);
          var idx = Math.min(ramp.length - 1, Math.floor(v * ramp.length * 1.6));
          var ch = ramp.charAt(idx);
          if (!ch || ch === ' ') continue;
          c.globalAlpha = 0.2 + v * 0.8;
          c.fillStyle = v > 0.62 ? ACID : INK;
          c.fillText(ch, x + cell / 2, y + cell / 2);
        }
      }
      c.globalAlpha = 1;
    };
  };

  /* EX-01 · typewriter, DOM ------------------------------------------------- */
  SPECS.type = function (host) {
    var out = doc.createElement('div');
    out.className = 'ty';
    var l1 = doc.createElement('p'); l1.className = 'ty__l';
    var l2 = doc.createElement('p'); l2.className = 'ty__l ty__l--2';
    var caret = doc.createElement('i'); caret.className = 'ty__caret';
    l2.appendChild(caret);
    out.appendChild(l1); out.appendChild(l2);
    host.appendChild(out);

    var A = '', B = '', stage = 0, n = 0, clock = 0;
    function script() {
      A = tx('THE FIRST VERSION WAS LOUDER.', '第一版声音更大。');
      B = tx('THIS ONE IS HONEST.', '这一版更诚实。');
      l1.textContent = ''; l2.textContent = '';
      l2.appendChild(caret);
      l1.classList.remove('is-struck');
      stage = 0; n = 0; clock = 0;
    }
    script();
    doc.addEventListener('kasper:lang', script);

    return function (t, pt, dt) {
      clock += dt;
      var cps = 58; /* ms per character */
      if (stage === 0) {
        n += dt / cps;
        if (n >= A.length) { n = A.length; stage = 1; clock = 0; }
        l1.textContent = A.slice(0, Math.floor(n));
      } else if (stage === 1 && clock > 900) {
        stage = 2; l1.classList.add('is-struck');
      } else if (stage === 2 && clock > 1700) {
        stage = 3; n = 0;
      } else if (stage === 3) {
        n += dt / cps;
        if (n >= B.length) { n = B.length; stage = 4; clock = 0; }
        l2.textContent = B.slice(0, Math.floor(n));
        l2.appendChild(caret);
      } else if (stage === 4 && clock > 3600) {
        script();
      }
      caret.classList.toggle('is-blink', stage === 4 || stage === 1 || stage === 2 || Math.floor(t / 520) % 2 === 0);
    };
  };

  /* EX-07 · wave type ------------------------------------------------------- */
  SPECS.wave = function (host) {
    var word = 'KASPER', spans = [];
    var wrap = doc.createElement('div');
    wrap.className = 'wv';
    function build() {
      wrap.innerHTML = '';
      spans = [];
      var txt = tx('MATERIAL IS A DECISION', '材料也是一种决策');
      for (var i = 0; i < txt.length; i++) {
        var s = doc.createElement('span');
        s.textContent = txt.charAt(i) === ' ' ? '\u00A0' : txt.charAt(i);
        s.style.animationDelay = (-i * 0.11).toFixed(2) + 's';
        wrap.appendChild(s);
        spans.push(s);
      }
    }
    build();
    host.appendChild(wrap);
    doc.addEventListener('kasper:lang', build);
    return null; /* CSS keyframes do the rest */
  };

  /* ------------------------------------------------------------------ mount */
  var mounted = [];

  function boot(el) {
    var id = el.getAttribute('data-lab');
    var cv = el.querySelector('canvas');
    var host = el.querySelector('[data-lab-host]') || el;
    var spec = SPECS[id];
    if (!spec) return;
    var draw = cv ? spec(cv) : spec(host);
    if (!draw) { el.classList.add('is-live'); return; }
    var entry = { el: el, cv: cv, draw: draw, pt: { x: 0.5, y: 0.5 }, on: true };

    if (cv) {
      el.addEventListener('pointermove', function (e) {
        var r = cv.getBoundingClientRect();
        entry.pt.x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
        entry.pt.y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
      });
      el.addEventListener('pointerleave', function () { entry.pt.x = 0.5; entry.pt.y = 0.5; });
    }
    mounted.push(entry);
    el.classList.add('is-live');
  }

  /* one shared rAF for the whole grid */
  var last = 0;
  function loop(now) {
    var dt = last ? Math.min(64, now - last) : 16;
    last = now;
    var t = now / 1000;
    for (var i = 0; i < mounted.length; i++) {
      var m = mounted[i];
      if (!m.on) continue;
      try { m.draw(t, m.pt, dt); } catch (e) { m.on = false; }
    }
    requestAnimationFrame(loop);
  }

  var nodes = doc.querySelectorAll('[data-lab]');
  if (!nodes.length) return;

  if (!('IntersectionObserver' in window)) {
    for (var i = 0; i < nodes.length; i++) boot(nodes[i]);
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          if (!en.target.__lab) { boot(en.target); en.target.__lab = true; }
          for (var j = 0; j < mounted.length; j++) {
            if (mounted[j].el === en.target) mounted[j].on = true;
          }
        } else {
          for (var k = 0; k < mounted.length; k++) {
            if (mounted[k].el === en.target) mounted[k].on = false;
          }
        }
      });
    }, { rootMargin: '120px 0px' });
    for (var n = 0; n < nodes.length; n++) io.observe(nodes[n]);
  }

  if (REDUCED) {
    /* draw one frame each and stop — the specimens stay as still evidence */
    for (var r = 0; r < mounted.length; r++) {
      try { mounted[r].draw(1.2, mounted[r].pt, 16); } catch (e) {}
      mounted[r].on = false;
    }
    return;
  }
  requestAnimationFrame(loop);
})();
