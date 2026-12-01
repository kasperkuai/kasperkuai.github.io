/* =========================================================================
   林沅 · Portfolio — Components interactions
   依赖 main.css / components.css，独立于 site.js，不共享状态。
   全部动效尊重 prefers-reduced-motion。
   ========================================================================= */
(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var noHover = window.matchMedia('(hover: none)').matches;
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  /* ------------------------------------------------------------- 问答手风琴 */
  (function faq() {
    var items = $$('.faq__item');
    if (!items.length) return;

    items.forEach(function (item) {
      var btn = item.querySelector('.faq__q');
      if (!btn) return;
      btn.addEventListener('click', function () {
        var open = item.classList.contains('is-open');
        items.forEach(function (other) {
          other.classList.remove('is-open');
          var b = other.querySelector('.faq__q');
          if (b) b.setAttribute('aria-expanded', 'false');
        });
        if (!open) {
          item.classList.add('is-open');
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    });
  })();

  /* --------------------------------------------------------- 卡片鼠标倾斜 */
  (function tilt() {
    var cards = $$('[data-tilt]');
    if (!cards.length || reduced || noHover) return;

    var MAX = 5;

    cards.forEach(function (card) {
      var raf = 0, tx = 0, ty = 0, cx = 0, cy = 0, hovering = false;

      var paint = function () {
        card.style.setProperty('--rx', cx.toFixed(2) + 'deg');
        card.style.setProperty('--ry', cy.toFixed(2) + 'deg');
      };

      var step = function () {
        cx += (tx - cx) * 0.18;
        cy += (ty - cy) * 0.18;
        paint();
        if (Math.abs(tx - cx) > 0.02 || Math.abs(ty - cy) > 0.02) raf = requestAnimationFrame(step);
        else { raf = 0; paint(); }
      };

      card.addEventListener('pointerenter', function () {
        if (card.contentEditable === 'true') return;
        hovering = true;
        card.style.transition = 'transform .16s linear';
      });

      card.addEventListener('pointermove', function (e) {
        if (!hovering) return;
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        tx = clamp(-py * MAX * 2, -MAX, MAX);
        ty = clamp(px * MAX * 2, -MAX, MAX);
        if (!raf) raf = requestAnimationFrame(step);
      });

      card.addEventListener('pointerleave', function () {
        hovering = false;
        card.style.transition = '';
        tx = 0; ty = 0;
        if (!raf) raf = requestAnimationFrame(step);
      });
    });
  })();

  /* ----------------------------------------------------------- 磁性元素 */
  (function magnetic() {
    if (reduced || noHover) return;
    var els = $$('.btn, .hero__scroll, .brand');
    if (!els.length) return;

    els.forEach(function (el) {
      var target = el;
      el.addEventListener('pointermove', function (e) {
        var r = target.getBoundingClientRect();
        var dx = clamp((e.clientX - (r.left + r.width / 2)) * 0.18, -9, 9);
        var dy = clamp((e.clientY - (r.top + r.height / 2)) * 0.18, -9, 9);
        target.style.transform = 'translate3d(' + dx.toFixed(2) + 'px,' + dy.toFixed(2) + 'px,0)';
      });
      el.addEventListener('pointerleave', function () {
        target.style.transform = '';
      });
    });
  })();

  /* --------------------------------------------------- 水印数字滚动位移 */
  (function numerals() {
    var nums = $$('[data-num]');
    if (!nums.length || reduced) return;

    var raf = 0;
    var paint = function () {
      raf = 0;
      var vh = window.innerHeight;
      nums.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var p = clamp((r.top + r.height / 2 - vh / 2) / vh, -1, 1);
        el.style.transform = 'translate3d(0,' + (p * -42).toFixed(1) + 'px,0)';
      });
    };

    window.addEventListener('scroll', function () {
      if (!raf) raf = requestAnimationFrame(paint);
    }, { passive: true });
    paint();
  })();

  /* ------------------------------------------------------- 手绘箭头描线 */
  (function draw() {
    var el = document.querySelector('[data-draw]');
    if (!el) return;
    if (reduced || !('IntersectionObserver' in window)) { el.classList.add('is-in'); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          el.classList.add('is-in');
          io.unobserve(el);
        }
      });
    }, { rootMargin: '-12% 0px -12% 0px' });
    io.observe(el);
  })();
})();
