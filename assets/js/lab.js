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
    return function (t, pt) {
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
      var mpx = pt ? pt.x : .5, mpy = pt ? pt.y : .5;
      var press = pt && pt.down ? 1 : 0;
      var bias = press * 0.14;
      for (var y = 0; y < lh; y++) {
        for (var x = 0; x < lw; x++) {
          var u = x / lw, w = y / lh;
          /* the band of light is anchored to the cursor, not to the box */
          var nx = (u - mpx) * 3.4 + Math.sin(t * 0.21) * 0.12;
          var ny = (w - mpy) * 2.6 + Math.cos(t * 0.17) * 0.1;
          var r = Math.sqrt(nx * nx + ny * ny);
          var ang = Math.atan2(ny, nx);
          var v = 0.42 + 0.58 * Math.sin(r * 7.0 - t * 1.1 + Math.sin(ang * 3 + t * 0.6) * 1.4);
          v *= 0.38 + 0.62 * (1 - Math.min(1, r * 0.85));
          /* a hot core right under the pointer, tighter while pressed */
          var core = Math.max(0, 1 - r * (press ? 1.45 : 2.35));
          v = v * 0.86 + core * core * 0.55;
          var th = (BAYER[(x % 4) + (y % 4) * 4] + 0.5) / 16 - bias;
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
      void W;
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
      /* press = a brush of live cells under the pointer */
      if (pt && pt.down) {
        var bc = Math.floor(pt.x * cols), br = Math.floor(pt.y * rows);
        for (var sy = -2; sy <= 2; sy++) {
          for (var sx = -2; sx <= 2; sx++) {
            if (sx * sx + sy * sy > 5) continue;
            var px2 = ((bc + sx) % cols + cols) % cols, py2 = ((br + sy) % rows + rows) % rows;
            grid[py2 * cols + px2] = 1;
          }
        }
      }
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
    var phase = 0, bend = 0, damp2 = 0;
    return function (t, pt) {
      var c = ctxOf(cv);
      var W = cv.clientWidth, H = cv.clientHeight;
      c.fillStyle = 'rgba(9,10,11,.075)';
      c.fillRect(0, 0, W, H);
      var px = pt ? pt.x : .5, py = pt ? pt.y : .5;
      bend += ((px - .5) * 1.7 - bend) * .05;
      damp2 += ((py - .5) * .045 - damp2) * .05;
      phase += 0.006 + (pt && pt.down ? 0.032 : 0) + Math.abs(bend) * 0.004;
      var k2 = 2 + bend;
      var cx = W / 2, cy = H / 2, R = Math.min(W, H) * 0.41;
      c.lineWidth = 0.9;
      c.strokeStyle = pt && pt.down ? 'rgba(201,242,63,.7)' : 'rgba(242,241,237,.55)';
      c.beginPath();
      var N = 900;
      for (var i = 0; i < N; i++) {
        var u = i / N * Math.PI * 2 * 1.5;
        var damp = Math.exp(-u * (0.055 + damp2));
        var x = cx + R * damp * (Math.sin(u * 3 + phase) + Math.sin(u * k2 + phase * 1.3) * 0.7);
        var y = cy + R * damp * (Math.cos(u * k2 - phase * 0.8) + Math.cos(u * 3 + phase) * 0.5);
        if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
      }
      c.stroke();
      /* the pen itself */
      var u2 = (t * 0.55) % (Math.PI * 3);
      var d2 = Math.exp(-u2 * (0.055 + damp2));
      var ox = cx + R * d2 * (Math.sin(u2 * 3 + phase) + Math.sin(u2 * k2 + phase * 1.3) * 0.7);
      var oy = cy + R * d2 * (Math.cos(u2 * k2 - phase * 0.8) + Math.cos(u2 * 3 + phase) * 0.5);
      c.fillStyle = ACID;
      c.beginPath(); c.arc(ox, oy, pt && pt.down ? 4 : 2.4, 0, Math.PI * 2); c.fill();
    };
  };

  /* EX-06 · ascii bloom ----------------------------------------------------- */
  SPECS.bloom = function (cv) {
    var ramp = ' .,:;i1tfLCG08@';
    var burst = 0;
    return function (t, pt) {
      var c = ctxOf(cv);
      var W = cv.clientWidth, H = cv.clientHeight;
      c.fillStyle = '#0B0C0D';
      c.fillRect(0, 0, W, H);
      c.font = '10px ui-monospace, monospace';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      var cell = 11;
      burst *= 0.93;
      if (pt && pt.down) burst = Math.min(1.5, burst + 0.1);
      var cx = W * (0.32 + pt.x * 0.36), cy = H * (0.5 + Math.sin(t * 0.4) * 0.06);
      c.globalAlpha = 1;
      for (var y = 0; y < H; y += cell) {
        for (var x = 0; x < W; x += cell) {
          var dx = (x - cx) / (W * 0.55), dy = (y - cy) / (H * 0.5);
          var r = Math.sqrt(dx * dx + dy * dy);
          var a = Math.atan2(dy, dx);
          var v = Math.abs(Math.sin(r * (9 + burst * 5) - t * 1.8 + a * 2)) * Math.exp(-r * (1.25 - burst * 0.4));
          v = Math.min(1, v * (1 + burst * 0.5));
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

  /* EX-01 · letter key -----------------------------------------------------
     One key, all 26 letters. A tap is a dot, a hold is a dash; the sequence
     settles after a short silence and resolves to A–Z. No target word, no
     score — the visitor decides what to spell. */
  SPECS.morse = function (host) {
    var CODE = {
      A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....',
      I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.',
      Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-',
      Y: '-.--', Z: '--..'
    };
    var REVERSE = {}, PREFIX = {};
    Object.keys(CODE).forEach(function (ch) {
      REVERSE[CODE[ch]] = ch;
      for (var i = 1; i <= CODE[ch].length; i++) PREFIX[CODE[ch].slice(0, i)] = true;
    });

    var buf = '', out = '', settle = null, wordGap = null, bad = false;
    var tone = null, ctx = null, down = 0, holding = false, ticking = false, longNow = false;

    var root = doc.createElement('div'); root.className = 'mo mo--tape';
    var top = doc.createElement('div'); top.className = 'mo__top';
    var tape = doc.createElement('div'); tape.className = 'mo__tape';
    var rewindBtn = doc.createElement('button'); rewindBtn.type = 'button'; rewindBtn.className = 'mo__rewind';
    rewindBtn.setAttribute('aria-label', tx('Rewind the tape', '倒回纸带'));
    rewindBtn.innerHTML = '<span class="mo__reel"></span>';
    var outEl = doc.createElement('div'); outEl.className = 'mo__tape-run';
    var status = doc.createElement('p'); status.className = 'mo__score mono';
    tape.appendChild(rewindBtn); tape.appendChild(outEl);
    top.appendChild(tape); top.appendChild(status);

    var stage = doc.createElement('div'); stage.className = 'mo__stage';
    var left = doc.createElement('div'); left.className = 'mo__left';
    var codeEl = doc.createElement('div'); codeEl.className = 'mo__code';
    var key = doc.createElement('button'); key.type = 'button'; key.className = 'mo__key';
    key.setAttribute('aria-label', tx('Telegraph key', '电报电键'));
    key.innerHTML =
      '<span class="mo__base"></span><span class="mo__post"></span>' +
      '<span class="mo__lever"><i class="mo__knob"></i></span>' +
      '<span class="mo__keylabel mono">KEY</span>';

    var map = doc.createElement('div'); map.className = 'mo__map';
    map.innerHTML = Object.keys(CODE).map(function (ch) {
      return '<span class="mo__cell" data-ch="' + ch + '"><b>' + ch + '</b><i>' +
        CODE[ch].replace(/\./g, '·').replace(/-/g, '—') + '</i></span>';
    }).join('');
    var hint = doc.createElement('p'); hint.className = 'mo__hint mono';

    left.appendChild(codeEl); left.appendChild(key);
    stage.appendChild(left); stage.appendChild(map);
    root.appendChild(top); root.appendChild(stage); root.appendChild(hint);
    host.appendChild(root);

    var langHandler = paint;
    function codeMarks(ch) {
      return CODE[ch] ? CODE[ch].replace(/\./g, '·').replace(/-/g, '—') : '';
    }
    function paint() {
      outEl.innerHTML = out
        ? out.split('').map(function (ch, i) {
            if (ch === ' ') return '<i class="mo__sp">␣</i>';
            return '<span class="mo__stamp" data-i="' + i + '" role="button" tabindex="0" ' +
              'aria-label="' + tx('Erase this letter', '擦掉这个字母') + '">' +
              '<b>' + ch + '</b><i>' + codeMarks(ch) + '</i></span>';
          }).join('') + '<b class="mo__caret"></b>'
        : '<span class="mo__empty">' + tx('KEY THE TAPE…', '在纸带上敲字…') + '</span>';
      status.textContent = buf
        ? tx('COMPOSING · PAUSE TO SET', '正在拼写 · 停顿成字')
        : tx('26 LETTERS · A–Z', '26 个字母 · A–Z');
      codeEl.textContent = buf
        ? buf.replace(/\./g, '·').replace(/-/g, '—')
        : tx('TAP · HOLD', '轻点 · 长按');
      codeEl.classList.toggle('is-bad', bad);
      hint.textContent = tx(
        'TAP = DOT · HOLD = DASH · TWO SHORT GAPS = LETTER · LONG GAP = WORD · TAP A LETTER TO ERASE',
        '轻点＝点 · 长按＝划 · 短停顿＝成字 · 长停顿＝空格 · 点纸带上的字母可擦除');
      Array.prototype.forEach.call(map.querySelectorAll('.mo__cell'), function (cell) {
        var ch = cell.getAttribute('data-ch');
        cell.classList.toggle('is-live', !!buf && CODE[ch] === buf);
        cell.classList.toggle('is-prefix', !!buf && buf.length < CODE[ch].length && CODE[ch].slice(0, buf.length) === buf);
        cell.classList.toggle('is-done', out.charAt(out.length - 1) === ch);
      });
    }

    function audio() {
      if (ctx) return ctx;
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; }
      return ctx;
    }
    function beep(on, long) {
      var a = audio(); if (!a) return;
      if (on) {
        if (tone) return;
        tone = a.createOscillator(); var g = a.createGain();
        tone.frequency.value = long ? 480 : 760; tone.type = 'sine';
        g.gain.value = 0.0001;
        g.gain.exponentialRampToValueAtTime(0.07, a.currentTime + 0.01);
        tone.connect(g); g.connect(a.destination); tone.start();
        tone._g = g;
      } else if (tone) {
        var t = tone; tone = null;
        try { t._g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.03); } catch (e) {}
        setTimeout(function () { try { t.stop(); } catch (e) {} }, 60);
      }
    }

    function clearBad() {
      if (!bad) return;
      bad = false; buf = ''; paint();
    }
    function addSignal(sym) {
      clearTimeout(settle); clearTimeout(wordGap); clearBad();
      buf += sym;
      if (buf.length > 4 || !PREFIX[buf]) {
        bad = true; paint();
        setTimeout(function () { buf = ''; bad = false; paint(); }, 420);
        return;
      }
      paint();
      settle = setTimeout(commit, 430);
    }
    function commit() {
      if (!buf || bad) return;
      var letter = REVERSE[buf];
      if (!letter) { bad = true; paint(); return; }
      out += letter; buf = ''; paint();
      var cell = map.querySelector('[data-ch="' + letter + '"]');
      if (cell) {
        cell.classList.remove('is-hit');
        void cell.offsetWidth;
        cell.classList.add('is-hit');
        setTimeout(function () { cell.classList.remove('is-hit'); }, 620);
      }
      armWordGap();
    }
    function armWordGap() {
      /* a longer silence is the word gap — no SPACE button needed */
      clearTimeout(wordGap);
      wordGap = setTimeout(function () {
        if (!buf && out && out.charAt(out.length - 1) !== ' ') { out += ' '; paint(); }
      }, 1500);
    }
    function backspace(at) {
      clearTimeout(settle); clearTimeout(wordGap);
      if (bad) { bad = false; buf = ''; paint(); return; }
      if (buf) { buf = buf.slice(0, -1); paint(); return; }
      if (typeof at === 'number' && at >= 0) {
        out = out.slice(0, at) + out.slice(at + 1);   /* tap a stamp to erase it */
      } else if (out) {
        out = out.slice(0, -1);
      }
      paint();
      if (out) armWordGap();
    }
    function rewind() {
      clearTimeout(settle); clearTimeout(wordGap);
      buf = ''; out = ''; bad = false; paint();
    }

    function startHold(e) {
      if (e.button !== undefined && e.button !== 0) return;
      e.preventDefault();
      holding = true; longNow = false; down = performance.now();
      key.classList.add('is-down'); beep(true, false);
      if (!ticking) { ticking = true; requestAnimationFrame(tick); }
    }
    function endHold() {
      if (!holding) return;
      holding = false; beep(false);
      key.classList.remove('is-down', 'is-long');
      key.style.setProperty('--hold', '0');
      addSignal(performance.now() - down > 260 ? '-' : '.');
    }
    function tick() {
      if (!holding) { ticking = false; return; }
      var d = performance.now() - down;
      var long = d > 260;
      if (long !== longNow) { longNow = long; beep(false); beep(true, long); }
      key.classList.toggle('is-long', long);
      key.style.setProperty('--hold', Math.min(1, d / 320).toFixed(2));
      requestAnimationFrame(tick);
    }

    key.addEventListener('pointerdown', startHold);
    key.addEventListener('pointerup', endHold);
    key.addEventListener('pointerleave', endHold);
    key.addEventListener('pointercancel', endHold);
    key.addEventListener('dblclick', function (e) { e.preventDefault(); backspace(); });
    key.addEventListener('contextmenu', function (e) { e.preventDefault(); backspace(); });
    outEl.addEventListener('click', function (e) {
      var stamp = e.target.closest ? e.target.closest('.mo__stamp') : null;
      if (stamp) backspace(parseInt(stamp.getAttribute('data-i'), 10));
    });
    outEl.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var stamp = e.target.closest ? e.target.closest('.mo__stamp') : null;
      if (stamp) { e.preventDefault(); backspace(parseInt(stamp.getAttribute('data-i'), 10)); }
    });
    rewindBtn.addEventListener('click', rewind);
    doc.addEventListener('kasper:lang', langHandler);

    paint();
    /* DOM-only specimen: must not return a cleanup function — the shared rAF
       would call it every frame and clear the settle timer. */
  };

  /* EX-07 · wave type ------------------------------------------------------- */
  SPECS.wave = function (host) {
    var spans = [], wrap = doc.createElement('div');
    wrap.className = 'wv';
    var txt = '';
    function build() {
      wrap.innerHTML = ''; spans = [];
      txt = tx('MATERIAL IS A DECISION', '材料也是一种决策');
      for (var i = 0; i < txt.length; i++) {
        var s = doc.createElement('span');
        s.textContent = txt.charAt(i) === ' ' ? '\u00A0' : txt.charAt(i);
        s.style.animationDelay = (-i * 0.11).toFixed(2) + 's';
        wrap.appendChild(s); spans.push(s);
      }
    }
    build();
    host.appendChild(wrap);
    doc.addEventListener('kasper:lang', build);

    /* the pointer adds a second, local wave on top of the idle one */
    var mx = -999, my = -999;
    host.addEventListener('pointermove', function (e) {
      var r = host.getBoundingClientRect();
      mx = e.clientX - r.left; my = e.clientY - r.top;
    });
    host.addEventListener('pointerleave', function () { mx = my = -999; });

    return function () {
      if (mx < 0) return;
      for (var i = 0; i < spans.length; i++) {
        var r = spans[i].getBoundingClientRect();
        var hr = host.getBoundingClientRect();
        var d = Math.hypot((r.left - hr.left + r.width / 2) - mx, (r.top - hr.top + r.height / 2) - my);
        var k = Math.max(0, 1 - d / 130);
        spans[i].style.setProperty('--w', k.toFixed(3));
        spans[i].style.transform = 'translateY(' + (-k * 9).toFixed(1) + 'px) scale(' + (1 + k * .08).toFixed(3) + ')';
        spans[i].style.color = k > .35 ? 'var(--glow)' : '';
      }
    };
  };

  /* EX-08 · pointer mask ---------------------------------------------------- */
  SPECS.mask = function (host) {
    var root = doc.createElement('div'); root.className = 'mk';
    var txt = tx('NO VIDEO · NO SPRITES · NO GIF', '没有视频 · 没有雪碧图 · 没有 GIF');
    var base = doc.createElement('p'); base.className = 'mk__txt';
    var lit = doc.createElement('p'); lit.className = 'mk__txt mk__lit';
    function paint() { base.textContent = txt; lit.textContent = txt; }
    paint();
    root.appendChild(base); root.appendChild(lit);
    host.appendChild(root);
    doc.addEventListener('kasper:lang', paint);

    var cx = .5, cy = .5, gx = .5, gy = .5, idle = true;
    host.addEventListener('pointermove', function (e) {
      var r = host.getBoundingClientRect();
      gx = (e.clientX - r.left) / r.width; gy = (e.clientY - r.top) / r.height;
      idle = false;
    });
    host.addEventListener('pointerleave', function () { idle = true; });

    return function (t) {
      if (idle) {
        gx = .5 + Math.sin(t * .7) * .26;
        gy = .5 + Math.cos(t * .52) * .22;
      }
      cx += (gx - cx) * .12; cy += (gy - cy) * .12;
      root.style.setProperty('--x', (cx * 100).toFixed(2) + '%');
      root.style.setProperty('--y', (cy * 100).toFixed(2) + '%');
    };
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
      el.addEventListener('pointerleave', function () { entry.pt.x = 0.5; entry.pt.y = 0.5; entry.pt.down = false; });
      el.addEventListener('pointerdown', function () { entry.pt.down = true; });
      addEventListener('pointerup', function () { entry.pt.down = false; });
      addEventListener('pointercancel', function () { entry.pt.down = false; });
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
