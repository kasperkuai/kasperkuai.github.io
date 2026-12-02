/* ==========================================================================
   ATELIER — kinetic type, flowing light, richer pointer
   One file, no dependencies. Everything degrades to static under
   prefers-reduced-motion.
   ========================================================================== */
(function () {
  'use strict';
  var doc = document, body = doc.body;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  var lang = function () { return doc.documentElement.getAttribute('lang') === 'zh-CN' ? 'zh' : 'en'; };

  /* ---------------- 1. Flowing light ----------------
     Three slowly drifting radial masses, additively blended on a black
     canvas. Cheap: 30fps, DPR capped at 1.5, and the gradients are drawn at
     quarter scale then scaled up by the compositor. */
  function light() {
    if (reduced) return;
    var c = doc.createElement('canvas');
    c.id = 'flow';
    c.setAttribute('aria-hidden', 'true');
    body.insertBefore(c, body.firstChild);
    var g = c.getContext('2d');
    var w = 0, h = 0, dpr = 1;
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = c.clientWidth; h = c.clientHeight;
      c.width = Math.round(w * dpr / 2);
      c.height = Math.round(h * dpr / 2);
    }
    size();
    window.addEventListener('resize', size);

    var cols = [
      ['rgba(255,196,120,.20)', 'rgba(255,120,60,0)'],
      ['rgba(120,220,235,.16)', 'rgba(60,120,180,0)'],
      ['rgba(200,170,255,.13)', 'rgba(120,60,180,0)']
    ];
    var blobs = cols.map(function (pair, i) {
      return {
        c: pair, r: 0.32 + i * 0.09,
        x: 0.28 + i * 0.26, y: 0.24 + (i % 2) * 0.42,
        ax: 0.10 + i * 0.03, ay: 0.07 + i * 0.02,
        sx: 0.00013 + i * 0.00005, sy: 0.00017 + i * 0.00004,
        p: i * 2.1
      };
    });

    var last = 0;
    function frame(t) {
      requestAnimationFrame(frame);
      if (t - last < 33) return;          /* ~30fps */
      last = t;
      var W = c.width, H = c.height;
      g.clearRect(0, 0, W, H);
      g.globalCompositeOperation = 'lighter';
      for (var i = 0; i < blobs.length; i++) {
        var b = blobs[i];
        var x = (b.x + Math.sin(t * b.sx + b.p) * b.ax) * W;
        var y = (b.y + Math.cos(t * b.sy + b.p) * b.ay) * H;
        var r = b.r * Math.max(W, H) * (0.9 + Math.sin(t * 0.00021 + b.p) * 0.12);
        var grd = g.createRadialGradient(x, y, 0, x, y, r);
        grd.addColorStop(0, b.c[0]);
        grd.addColorStop(1, b.c[1]);
        g.fillStyle = grd;
        g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
      }
      g.globalCompositeOperation = 'source-over';
    }
    requestAnimationFrame(frame);
  }

  /* ---------------- 2. Kinetic type ----------------
     Split text nodes into per-glyph spans. The data-t node itself is never
     replaced, so the bilingual layer still owns the string; when a language
     switch rewrites its textContent the spans disappear and splitAll() runs
     again on the fresh text. */
  var TARGETS = '.hero__title, .shead__title, .cs-hero__title, .feat__t, .feat__title, h1.disp, h2.disp, .menu__a span:last-child';
  var KEEP = /^(svg|br|span\.k)$/i;

  function splitNode(el) {
    if (!el || el.dataset.kinDone === '1') return;
    var nodes = [];
    (function walk(n) {
      for (var i = 0; i < n.childNodes.length; i++) {
        var ch = n.childNodes[i];
        if (ch.nodeType === 3) nodes.push(ch);
        else if (ch.nodeType === 1) {
          if (ch.classList && (ch.classList.contains('k') || ch.classList.contains('x'))) continue;
          if (ch.tagName === 'EM' || ch.tagName === 'SPAN' || ch.tagName === 'SUP' || ch.tagName === 'B') walk(ch);
        }
      }
    })(el);
    var idx = 0;
    nodes.forEach(function (tn) {
      var text = tn.nodeValue;
      if (!text || !text.trim()) return;
      var frag = doc.createDocumentFragment();
      for (var i = 0; i < text.length; i++) {
        var ch = text.charAt(i);
        if (ch === ' ' || ch === '\n') {
          frag.appendChild(doc.createTextNode(ch === '\n' ? ' ' : ' '));
          continue;
        }
        var s = doc.createElement('span');
        s.className = 'k';
        s.style.setProperty('--i', String(idx++ % 46));
        s.textContent = ch;
        frag.appendChild(s);
      }
      tn.parentNode.replaceChild(frag, tn);
    });
    el.dataset.kinDone = '1';
    el.classList.add('kin');
  }

  function splitAll() {
    if (reduced) return;
    Array.prototype.forEach.call(doc.querySelectorAll(TARGETS), function (el) {
      /* a language switch wipes the spans; reset and rebuild from new text */
      if (el.dataset.kinDone === '1' && !el.querySelector('.k')) delete el.dataset.kinDone;
      splitNode(el);
    });
    watch();
  }

  /* ---------------- 2b. Glyph shatter ----------------
     A heading is a grid of glyph rects. On hover a glyph bursts into a spray
     of motes and reassembles; a language switch shatters every visible glyph
     at once. One shared canvas, capped particle count, no DOM churn. */
  function shatter() {
    if (coarse || reduced) return;
    var c = doc.createElement('canvas');
    c.className = 'kin-fx';
    c.setAttribute('aria-hidden', 'true');
    body.appendChild(c);
    var g = c.getContext('2d'), w = 0, h = 0, dpr = 1;
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      c.width = w * dpr; c.height = h * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size();
    window.addEventListener('resize', size);

    var ps = [], running = false;
    var COL = ['#F6EFE3', '#FFE9C9', '#9FE8E0', '#C6F24B'];

    function emit(glyph, power) {
      var r = glyph.getBoundingClientRect();
      if (!r.width || r.bottom < 0 || r.top > h) return;
      var n = power > 1 ? 16 : 9;
      for (var i = 0; i < n; i++) {
        var a = Math.random() * Math.PI * 2;
        var sp = (0.5 + Math.random() * 2.2) * power;
        ps.push({
          x: r.left + Math.random() * r.width,
          y: r.top + Math.random() * r.height,
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.5,
          r: 0.5 + Math.random() * 1.6,
          life: 1, dec: 0.016 + Math.random() * 0.016,
          col: COL[(Math.random() * COL.length) | 0]
        });
      }
      if (ps.length > 900) ps.splice(0, ps.length - 900);
      if (!running) { running = true; requestAnimationFrame(step); }
    }

    function step() {
      g.clearRect(0, 0, w, h);
      for (var i = ps.length - 1; i >= 0; i--) {
        var p = ps[i];
        p.x += p.vx; p.y += p.vy;
        p.vx *= 0.965; p.vy = p.vy * 0.965 + 0.028;
        p.life -= p.dec;
        if (p.life <= 0) { ps.splice(i, 1); continue; }
        g.globalAlpha = p.life * 0.85;
        g.fillStyle = p.col;
        g.beginPath(); g.arc(p.x, p.y, p.r * (0.35 + p.life * 0.65), 0, Math.PI * 2); g.fill();
      }
      g.globalAlpha = 1;
      if (ps.length) requestAnimationFrame(step);
      else { running = false; g.clearRect(0, 0, w, h); }
    }

    doc.addEventListener('pointerover', function (e) {
      var k = e.target && e.target.classList && e.target.classList.contains('k') ? e.target : null;
      if (!k || k.classList.contains('is-shatter')) return;
      /* the hero wordmark is the one piece of type that must stay intact —
         shattering it read as a rendering fault rather than as an effect */
      if (k.closest('[data-hglass]')) return;
      /* sample the glyph as a small cloud of motes, then let CSS hide the
         letter itself; it drifts back in when the class is removed */
      var r = k.getBoundingClientRect();
      emit(k, 1);
      k.style.setProperty('--sx', ((Math.random() - 0.5) * 26).toFixed(1) + 'px');
      k.style.setProperty('--sy', (-10 - Math.random() * 24).toFixed(1) + 'px');
      k.style.setProperty('--sr', ((Math.random() - 0.5) * 34).toFixed(1) + 'deg');
      k.classList.add('is-shatter');
      setTimeout(function () { k.classList.remove('is-shatter'); }, 430);
      void r;
    }, { passive: true });

    /* language switch = the whole visible heading dissolves */
    doc.addEventListener('kasper:lang', function () {
      var ks = doc.querySelectorAll('.kin.is-in .k');
      for (var i = 0; i < ks.length; i += 2) emit(ks[i], 1.5);
    });

    /* rotating the display cut per heading so no two sections look alike */
    var cuts = ['1', '2', '3', '4'];
    Array.prototype.forEach.call(doc.querySelectorAll('.shead__title, .feat__t, .phead__t, .cs-hero__title'), function (el, i) {
      if (!el.dataset.font) el.dataset.font = cuts[i % cuts.length];
    });
  }

  /* ---------------- 3. Reveal ----------------
     One observer for every split heading plus any [data-rv]; the class is what
     CSS keys the rise off. */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        en.target.classList.add('is-in');
        io.unobserve(en.target);
      }
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 }) : null;

  function watch() {
    if (!io) { Array.prototype.forEach.call(doc.querySelectorAll('.kin'), function (e) { e.classList.add('is-in'); }); return; }
    Array.prototype.forEach.call(doc.querySelectorAll('.kin:not(.is-in)'), function (el) { io.observe(el); });
  }

  /* ---------------- 4. Pointer ----------------
     a) specular follows the pointer across cards
     b) buttons lean toward it a few pixels
     c) a dust trail, emitted at most every 34ms */
  function pointer() {
    if (coarse) return;
    doc.addEventListener('pointermove', function (e) {
      var card = e.target.closest ? e.target.closest('.pcard__media, .exp__fig, .csx-ex') : null;
      if (card) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
        card.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
      }
      var mag = e.target.closest ? e.target.closest('.btn, .nav__cta') : null;
      Array.prototype.forEach.call(doc.querySelectorAll('.btn.is-mag'), function (b) {
        if (b !== mag) { b.style.transform = ''; b.classList.remove('is-mag'); }
      });
      if (mag) {
        var br = mag.getBoundingClientRect();
        var dx = (e.clientX - (br.left + br.width / 2)) / br.width;
        var dy = (e.clientY - (br.top + br.height / 2)) / br.height;
        mag.style.transform = 'translate(' + (dx * 5).toFixed(1) + 'px,' + (dy * 4).toFixed(1) + 'px)';
        mag.classList.add('is-mag');
      }
    }, { passive: true });
  }

  /* dust: tiny warm specks that fall away from the pointer */
  function trail() {
    if (coarse || reduced) return;
    var c = doc.createElement('canvas');
    c.className = 'cur-trail';
    c.setAttribute('aria-hidden', 'true');
    body.appendChild(c);
    var g = c.getContext('2d');
    var w, h, dpr;
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      c.width = w * dpr; c.height = h * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size();
    window.addEventListener('resize', size);

    var ps = [], last = 0, running = false;
    doc.addEventListener('pointermove', function (e) {
      var now = performance.now();
      if (now - last < 32) return;
      last = now;
      for (var i = 0; i < 2; i++) {
        ps.push({
          x: e.clientX + (Math.random() - .5) * 10,
          y: e.clientY + (Math.random() - .5) * 10,
          vx: (Math.random() - .5) * .55,
          vy: (Math.random() - .5) * .55 + .18,
          r: .5 + Math.random() * 1.4,
          life: 1
        });
      }
      if (!running) { running = true; requestAnimationFrame(step); }
    }, { passive: true });

    function step() {
      g.clearRect(0, 0, w, h);
      for (var i = ps.length - 1; i >= 0; i--) {
        var p = ps[i];
        p.x += p.vx; p.y += p.vy; p.vy += .004; p.life -= .026;
        if (p.life <= 0) { ps.splice(i, 1); continue; }
        g.globalAlpha = p.life * .5;
        g.fillStyle = i % 7 === 0 ? '#9FE8E0' : '#F6EFE3';
        g.beginPath(); g.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2); g.fill();
      }
      g.globalAlpha = 1;
      if (ps.length) requestAnimationFrame(step);
      else { running = false; g.clearRect(0, 0, w, h); }
    }
  }

  /* ---------------- 4c. Click burst ----------------
     Every press anywhere on the site throws a ring of motes plus one shockwave.
     One shared canvas, no DOM nodes, no listeners on the targets themselves, so
     it adds particle weight to plain links and buttons without touching them. */
  function pops() {
    if (coarse || reduced) return;
    var c = doc.createElement('canvas');
    c.className = 'cur-pop';
    c.setAttribute('aria-hidden', 'true');
    body.appendChild(c);
    var g = c.getContext('2d'), w = 0, h = 0, dpr = 1;
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      c.width = w * dpr; c.height = h * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size();
    window.addEventListener('resize', size);

    var ps = [], rings = [], running = false;
    doc.addEventListener('pointerdown', function (e) {
      var n = e.pointerType === 'touch' ? 9 : 18;
      for (var i = 0; i < n; i++) {
        var a = Math.random() * Math.PI * 2, sp = .7 + Math.random() * 2.7;
        ps.push({
          x: e.clientX, y: e.clientY,
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - .3,
          r: .5 + Math.random() * 1.7,
          life: 1, acid: i % 4 === 0
        });
      }
      rings.push({ x: e.clientX, y: e.clientY, r: 5, life: 1 });
      if (!running) { running = true; requestAnimationFrame(step); }
    }, { passive: true });

    function step() {
      g.clearRect(0, 0, w, h);
      var i, p;
      for (i = ps.length - 1; i >= 0; i--) {
        p = ps[i];
        p.x += p.vx; p.y += p.vy;
        p.vx *= .955; p.vy = p.vy * .955 + .035;
        p.life -= .021;
        if (p.life <= 0) { ps.splice(i, 1); continue; }
        g.globalAlpha = p.life * .78;
        g.fillStyle = p.acid ? '#C6F24B' : '#F6EFE3';
        g.beginPath(); g.arc(p.x, p.y, p.r * (.4 + p.life * .6), 0, Math.PI * 2); g.fill();
      }
      for (i = rings.length - 1; i >= 0; i--) {
        p = rings[i];
        p.r += 2.6; p.life -= .035;
        if (p.life <= 0) { rings.splice(i, 1); continue; }
        g.globalAlpha = p.life * .3;
        g.strokeStyle = '#9FE8E0';
        g.lineWidth = 1;
        g.beginPath(); g.arc(p.x, p.y, p.r, 0, Math.PI * 2); g.stroke();
      }
      g.globalAlpha = 1;
      if (ps.length || rings.length) requestAnimationFrame(step);
      else { running = false; g.clearRect(0, 0, w, h); }
    }
  }

  /* lens state: over photography the ring becomes a viewfinder */
  function lens() {
    if (coarse) return;
    var cur = doc.querySelector('[data-cur]');
    if (!cur) return;
    doc.addEventListener('pointerover', function (e) {
      var hit = e.target.closest ? e.target.closest('.pcard__media, figure img, .gal__item, .csx-ex__stage') : null;
      cur.classList.toggle('is-lens', !!hit);
    }, { passive: true });
  }

  /* ---------------- 4a2. Cursor dynamics ----------------
     Keep the site.js spring intact; add speed-based stretch, a rotating
     tick ring and magnetic attraction to actionable elements. */
  function curDynamics() {
    if (coarse || reduced) return;
    var cur = doc.querySelector('[data-cur]');
    if (!cur) return;
    var lx = window.innerWidth / 2, ly = window.innerHeight / 2, last = 0, spd = 0;
    doc.addEventListener('pointermove', function (e) {
      var dx = e.clientX - lx, dy = e.clientY - ly;
      lx = e.clientX; ly = e.clientY;
      var v = Math.min(1, Math.hypot(dx, dy) / 46);
      spd += (v - spd) * 0.35;
      var ang = Math.atan2(dy, dx) * 180 / Math.PI;
      cur.style.setProperty('--spd', spd.toFixed(3));
      cur.style.setProperty('--ang', ang.toFixed(1) + 'deg');
      cur.style.rotate = ang.toFixed(1) + 'deg';
      cur.style.scale = (1 - spd * 0.18).toFixed(3) + ' ' + (1 + spd * 0.34).toFixed(3);
      cur.dataset.fast = spd > 0.55 ? '1' : '0';
      last = performance.now();
    }, { passive: true });
    /* decay when the pointer stops */
    (function decay() {
      requestAnimationFrame(decay);
      if (performance.now() - last > 60 && spd > 0.002) {
        spd *= 0.9;
        cur.style.setProperty('--spd', spd.toFixed(3));
        cur.style.scale = (1 - spd * 0.18).toFixed(3) + ' ' + (1 + spd * 0.34).toFixed(3);
      }
    })();
    /* magnetic pull: the ring eases toward the centre of a hovered control */
    doc.addEventListener('pointerover', function (e) {
      var t = e.target.closest ? e.target.closest('a.btn, button.btn, .pcard, [data-cursor]') : null;
      cur.classList.toggle('is-magnet', !!t);
    }, { passive: true });
  }

  /* ---------------- 4b. Hero dust ----------------
     Motes suspended in front of the hero render. They lean against the
     pointer, which is enough to make a flat image feel like a volume. */
  function heroDust() {
    var c = doc.querySelector('[data-hero-dust]');
    if (!c || reduced) return;
    var g = c.getContext('2d');
    var w = 0, h = 0, dpr = 1, mx = 0, my = 0, tx = 0, ty = 0;
    function size() {
      var r = c.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      c.width = w * dpr; c.height = h * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size();
    window.addEventListener('resize', size);
    doc.addEventListener('pointermove', function (e) {
      tx = (e.clientX / window.innerWidth - .5) * 26;
      ty = (e.clientY / window.innerHeight - .5) * 18;
    }, { passive: true });

    var ps = [];
    var N = window.innerWidth < 720 ? 46 : 96;
    for (var i = 0; i < N; i++) {
      ps.push({
        x: Math.random(), y: Math.random(),
        r: .6 + Math.random() * 1.7,
        s: .00004 + Math.random() * .00012,
        o: .18 + Math.random() * .5,
        ph: Math.random() * Math.PI * 2,
        warm: Math.random() > .72
      });
    }
    var t0 = performance.now();
    (function frame(now) {
      requestAnimationFrame(frame);
      var t = (now || performance.now()) - t0;
      if (c.offsetParent === null) return;
      mx += (tx - mx) * .04; my += (ty - my) * .04;
      g.clearRect(0, 0, w, h);
      for (var i = 0; i < ps.length; i++) {
        var p = ps[i];
        var y = (p.y - t * p.s) % 1; if (y < 0) y += 1;
        var x = p.x + Math.sin(t * .00018 + p.ph) * .012;
        g.globalAlpha = p.o * (.55 + Math.sin(t * .0009 + p.ph) * .45);
        g.fillStyle = p.warm ? '#FFE2B8' : '#CFE9E6';
        g.beginPath();
        g.arc(x * w + mx * (p.r / 2), y * h + my * (p.r / 2), p.r, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1;
    })();
  }

  /* ---------------- 5. Boot ---------------- */
  function start() {
    light();
    heroDust();
    splitAll();
    shatter();
    pointer();
    trail();
    pops();
    curDynamics();
    lens();
    doc.addEventListener('kasper:lang', function () { setTimeout(splitAll, 80); });
    /* the loader hides the page until ready: re-observe once it lifts */
    window.addEventListener('load', function () { setTimeout(function () { splitAll(); watch(); }, 400); });
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start);
  else start();
})();
