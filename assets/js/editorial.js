/* =========================================================
   编辑式首屏交互：逐字入场、光标响应、点击粒子、数字计数
   ========================================================= */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var noHover = window.matchMedia('(hover: none)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  /* ---------- 0. 信纸层轻微视差 ---------- */
  var sheet = $('.sheet');
  if (sheet && !reduced) {
    var sTick = false;
    var sheetPaint = function () {
      sTick = false;
      var y = window.scrollY || window.pageYOffset || 0;
      sheet.style.setProperty('--sheet-y', (y * 0.14).toFixed(1) + 'px');
    };
    window.addEventListener('scroll', function () {
      if (!sTick) { sTick = true; requestAnimationFrame(sheetPaint); }
    }, { passive: true });
    sheetPaint();
  }

  /* ---------- 1. 逐字拆分 ---------- */
  var h1 = $('[data-split]');

  function split(node, cursor, bd) {
    Array.prototype.slice.call(node.childNodes).forEach(function (k) {
      if (k.nodeType === 3) {
        var frag = document.createDocumentFragment();
        for (var i = 0; i < k.nodeValue.length; i++) {
          var txt = k.nodeValue.charAt(i);
          var sp = document.createElement('span');
          sp.className = 'ch';
          sp.textContent = txt === ' ' ? '\u00A0' : txt;
          sp.style.setProperty('--ci', cursor.v++);
          sp.style.setProperty('--bd', bd + 'ms');
          frag.appendChild(sp);
        }
        node.replaceChild(frag, k);
      } else if (k.nodeType === 1) {
        split(k, cursor, bd);
      }
    });
  }

  if (h1) {
    $$('.line__in', h1).forEach(function (el) {
      if (el.closest('.line--tag')) return;
      var bd = parseInt(el.getAttribute('data-bd') || '0', 10);
      var cursor = { v: 0 };
      split(el, cursor, bd);
      el.classList.add('is-split');
    });

    /* 入场动画播完之后再切到可交互状态，否则会抢 transform 造成跳变 */
    var armLive = function () {
      if (!document.body.classList.contains('is-ready')) {
        window.setTimeout(armLive, 120);
        return;
      }
      window.setTimeout(function () {
        h1.classList.add('is-live');
        cache();
      }, 2050);
    };
    armLive();
  }

  /* ---------- 2. 光标靠近时逐字响应 ---------- */
  var chars = [];
  var ticking = false;
  var mx = -9999, my = -9999;

  function cache() {
    if (!h1 || noHover || reduced) return;
    chars = $$('.ch', h1).map(function (el) {
      var r = el.getBoundingClientRect();
      return { el: el, x: r.left + window.scrollX + r.width / 2, y: r.top + window.scrollY + r.height / 2 };
    });
  }

  function paint() {
    ticking = false;
    var sx = window.scrollX, sy = window.scrollY;
    var px = mx + sx, py = my + sy;
    for (var i = 0; i < chars.length; i++) {
      var c = chars[i];
      var dx = px - c.x, dy = py - c.y;
      var d = Math.sqrt(dx * dx + dy * dy);
      var near = clamp(1 - d / 132, 0, 1);
      near = Math.pow(near, 2.4);
      c.el.style.setProperty('--near', near.toFixed(3));
      c.el.style.setProperty('--ty', (-7 * near).toFixed(2));
    }
  }

  if (h1 && !noHover && !reduced) {
    document.addEventListener('mousemove', function (e) {
      if (!h1.classList.contains('is-live')) return;
      mx = e.clientX; my = e.clientY;
      if (!ticking) { ticking = true; requestAnimationFrame(paint); }
    }, { passive: true });

    window.addEventListener('resize', function () {
      window.clearTimeout(window.__cacheT);
      window.__cacheT = window.setTimeout(cache, 220);
    });
    window.addEventListener('load', cache);
    document.fonts && document.fonts.ready && document.fonts.ready.then(cache);
  }

  /* ---------- 4. 点击反馈 ---------- */
  var layer = null;
  function getLayer() {
    if (!layer) {
      layer = document.createElement('div');
      layer.className = 'fx-layer';
      layer.setAttribute('aria-hidden', 'true');
      document.body.appendChild(layer);
    }
    return layer;
  }

  var SHAPES = ['', 'fx-dot--sq', 'fx-dot--tri', 'fx-dot--cross', 'fx-dot--ring'];

  function burst(x, y, strong) {
    var host = document.createElement('span');
    host.className = 'fx';
    host.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';

    var core = document.createElement('i');
    core.className = 'fx-core';
    host.appendChild(core);

    var ring = document.createElement('i');
    ring.className = 'fx-ring';
    host.appendChild(ring);

    if (strong) {
      var ring2 = document.createElement('i');
      ring2.className = 'fx-ring fx-ring--late';
      host.appendChild(ring2);
    }

    var n = strong ? 10 : 6;
    for (var i = 0; i < n; i++) {
      var d = document.createElement('i');
      d.className = 'fx-dot ' + SHAPES[i % SHAPES.length] + (i % 2 ? ' fx-dot--lg' : '');
      var a = (Math.PI * 2 * i) / n + Math.random() * .7;
      var dist = (strong ? 62 : 40) + Math.random() * 42;
      d.style.setProperty('--dx', (Math.cos(a) * dist).toFixed(1) + 'px');
      d.style.setProperty('--dy', (Math.sin(a) * dist).toFixed(1) + 'px');
      d.style.setProperty('--rot', (Math.random() * 280 - 140).toFixed(0) + 'deg');
      d.style.animationDelay = (i * 9) + 'ms';
      host.appendChild(d);
    }

    getLayer().appendChild(host);
    window.setTimeout(function () { if (host.parentNode) host.parentNode.removeChild(host); }, 1200);
  }

  if (!reduced) {
    document.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      burst(e.clientX, e.clientY, true);
      var cur = $('[data-cursor]');
      if (cur) cur.classList.add('is-press');
    }, { passive: true });

    document.addEventListener('pointerup', function () {
      var cur = $('[data-cursor]');
      if (cur) cur.classList.remove('is-press');
    }, { passive: true });

    /* 键盘操作也给一次反馈，落在焦点元素中心 */
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var t = document.activeElement;
      if (!t || t === document.body) return;
      var r = t.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, false);
    });
  }
})();
