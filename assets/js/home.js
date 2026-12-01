/* =========================================================
   首屏主视觉：鼠标视差 + 网点反向套印
   ========================================================= */
(function () {
  'use strict';
  var art = document.querySelector('[data-art]');
  if (!art) return;

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var noHover = window.matchMedia('(hover: none)').matches;
  if (reduced || noHover) return;

  var frame = art.querySelector('.hero__art-frame');
  var dots = art.querySelector('.hero__art-dots');
  if (!frame) return;

  var tx = 0, ty = 0, cx = 0, cy = 0, running = false;

  function step() {
    cx += (tx - cx) * 0.11;
    cy += (ty - cy) * 0.11;
    frame.style.transform = 'translate3d(' + cx.toFixed(2) + 'px,' + cy.toFixed(2) + 'px,0)';
    if (dots) {
      dots.style.transform = 'translate3d(' + (-cx * 1.7).toFixed(2) + 'px,' + (-cy * 1.7).toFixed(2) + 'px,0)';
    }
    if (Math.abs(tx - cx) > 0.06 || Math.abs(ty - cy) > 0.06) {
      requestAnimationFrame(step);
    } else {
      running = false;
    }
  }

  window.addEventListener('mousemove', function (e) {
    var r = art.getBoundingClientRect();
    if (r.bottom < -200 || r.top > window.innerHeight + 200) return;
    var dx = (e.clientX - (r.left + r.width / 2)) / Math.max(1, r.width);
    var dy = (e.clientY - (r.top + r.height / 2)) / Math.max(1, r.height);
    tx = Math.max(-1, Math.min(1, dx)) * 13;
    ty = Math.max(-1, Math.min(1, dy)) * 13;
    if (!running) { running = true; requestAnimationFrame(step); }
  }, { passive: true });
})();
