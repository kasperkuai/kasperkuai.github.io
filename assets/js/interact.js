/* ==========================================================================
   INTERACT — second motion pass: magnetic controls + card tilt.
   Event-driven transforms with CSS transitions (no rAF loop of its own —
   the glow loop in atmosphere.js and the cursor spring in site.js already
   run; this file adds no new loop). Desktop fine-pointer only; reduced
   motion and touch get native behaviour. It never touches Lenis, the
   loader, the kinetic headlines or the language switch.
   ========================================================================== */
(function () {
  'use strict';
  var doc = document, win = window;
  var reduced = win.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = win.matchMedia('(hover: none), (pointer: coarse)').matches;
  if (reduced || coarse) return;

  var clamp = function (v, a, b) { return v < a ? a : (v > b ? b : v); };

  /* ---- magnetic: nav links, brand, CTAs drift toward the pointer ------- */
  var MAG_SEL = '.nav__link, .brand, .nav__cta, .btn';
  Array.prototype.forEach.call(doc.querySelectorAll(MAG_SEL), function (el) {
    el.classList.add('mag');
    el.addEventListener('mousemove', function (e) {
      var r = el.getBoundingClientRect();
      var dx = (e.clientX - (r.left + r.width / 2)) / r.width;
      var dy = (e.clientY - (r.top + r.height / 2)) / r.height;
      var x = clamp(dx * 12, -6, 6).toFixed(2);
      var y = clamp(dy * 12, -6, 6).toFixed(2);
      el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
    });
    el.addEventListener('mouseleave', function () { el.style.transform = ''; });
  });

  /* ---- card tilt: rotate the INNER face/media, never the outer card -----
     .album owns a hover lift and .pcard a hover translateY; setting
     transform on the card itself would destroy both, so the tilt goes on
     .album__face and .pcard__media. Max ~4deg each axis. */
  function bindTilt(card, inner, keepZ) {
    card.addEventListener('mousemove', function (e) {
      var r = card.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      var ry = clamp(px * 8, -4, 4).toFixed(2);
      var rx = clamp(-py * 8, -4, 4).toFixed(2);
      inner.style.transform = (keepZ ? 'translateZ(7px) ' : '') +
        'rotateX(' + rx + 'deg) rotateY(' + ry + 'deg)';
    });
    card.addEventListener('mouseleave', function () { inner.style.transform = ''; });
    card.addEventListener('pointerdown', function () { inner.style.transform = ''; });
  }
  Array.prototype.forEach.call(doc.querySelectorAll('.album'), function (card) {
    var face = card.querySelector('.album__face');
    if (face) bindTilt(card, face, true);
  });
  Array.prototype.forEach.call(doc.querySelectorAll('.pcard'), function (card) {
    var media = card.querySelector('.pcard__media');
    if (media) bindTilt(card, media, false);
  });

  /* ---- feat stage: no CSS tilt here anymore. The sculpture answers
     the pointer inside the canvas (feat3d.js: the model itself leans
     and yaws, the lights follow). A CSS tilt on the stage would stack
     on top of it and double the motion. Album and card tilts above
     are untouched. -------- */
})();
