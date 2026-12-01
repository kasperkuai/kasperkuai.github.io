/* =========================================================
   KASPER® front-end behaviour
   - Hero parallax (transform only, lerp 0.17)
   - Philosophy line reveal
   - In-page anchor smooth scroll (static dual-path safe)
   - Ink-section bar state
   All effects disabled under reduced-motion / touch.
   ========================================================= */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Hero parallax ---------- */
  function initParallax() {
    if (reduce || !fine) return;
    var geo = $('.kp-geo');
    if (!geo) return;
    var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    function loop() {
      cx += (tx - cx) * 0.17;
      cy += (ty - cy) * 0.17;
      geo.style.setProperty('--mx', cx.toFixed(2) + 'px');
      geo.style.setProperty('--my', cy.toFixed(2) + 'px');
      geo.style.setProperty('--rot', (cx * 0.006).toFixed(3) + 'deg');
      if (Math.abs(tx - cx) > 0.1 || Math.abs(ty - cy) > 0.1) raf = requestAnimationFrame(loop);
      else raf = 0;
    }
    window.addEventListener('pointermove', function (e) {
      tx = Math.max(-12, Math.min(12, (e.clientX / window.innerWidth - .5) * 24));
      ty = Math.max(-12, Math.min(12, (e.clientY / window.innerHeight - .5) * 24));
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
  }

  /* ---------- Philosophy reveal ---------- */
  function initReveal() {
    var targets = $$('.kp-philosophy, [data-kp-reveal]');
    if (!('IntersectionObserver' in window)) {
      targets.forEach(function (t) { t.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: .2 });
    targets.forEach(function (t) { io.observe(t); });
  }

  /* ---------- Anchors (stay on current path) ---------- */
  function initAnchors() {
    document.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!a) return;
      var id = a.getAttribute('href').slice(1);
      if (!id) return;
      var el = document.getElementById(id);
      if (!el) return;
      e.preventDefault();
      el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      history.replaceState(null, '', '#' + id);
    });
  }

  /* ---------- Bar state over ink sections ---------- */
  function initBarState() {
    var bar = $('[data-bar]');
    if (!bar) return;
    var inks = $$('[data-ink]');
    if (!inks.length) return;
    var ticking = false;
    function check() {
      var y = window.scrollY + 30;
      var on = inks.some(function (el) {
        var r = el.getBoundingClientRect();
        var top = r.top + window.scrollY, bot = top + r.height;
        return y >= top && y < bot;
      });
      bar.classList.toggle('is-on-ink', on);
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(check); }
    }, { passive: true });
    check();
  }

  function boot() {
    initParallax();
    initReveal();
    initAnchors();
    initBarState();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
