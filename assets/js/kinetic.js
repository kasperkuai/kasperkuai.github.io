/* ==========================================================================
   KINETIC — kinetic headlines + large-image narrative (index.html first).
   Borrows the *idea* of Mat Voyce's kinetic type and big-image storytelling
   — words rising out of masks, full-bleed images that settle as you scroll —
   rebuilt here in this site's own type and palette. No assets or code taken
   from the reference.

   Bilingual safety: site.js caches the original innerHTML of every [data-t]
   element in dataset.en BEFORE this file runs (deferred scripts execute in
   document order, and kinetic.js is linked after site.js). Splitting only
   rewrites the inside of [data-t] units; on a language switch site.js
   restores the plain text first, then the kasper:lang event tells this file
   to split again. Reduced-motion / coarse pointers: no splitting at all.
   ========================================================================== */
(function () {
  'use strict';
  var doc = document, win = window;
  var reduced = win.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = win.matchMedia('(hover: none), (pointer: coarse)').matches;
  if (reduced || coarse) return;

  var HEAD_SEL = '.shead__title, .glband__t, .feat__t, .foot__t';
  var DRIFT_SEL = '.shead__title, .glband__t';
  var triggers = [];

  function killTriggers() {
    triggers.forEach(function (t) { try { t.kill(); } catch (e) {} });
    triggers = [];
  }

  /* ---- split one [data-t] unit into masked words ----------------------- */
  function splitUnit(unit) {
    var nodes = Array.prototype.slice.call(unit.childNodes);
    unit.innerHTML = '';
    nodes.forEach(function (node) {
      if (node.nodeType === 3) {                       /* text node */
        node.textContent.split(/\s+/).forEach(function (w, i, arr) {
          if (!w) return;
          var mask = doc.createElement('span');
          mask.className = 'kwm';
          var word = doc.createElement('span');
          word.className = 'kw';
          word.textContent = w;
          mask.appendChild(word);
          unit.appendChild(mask);
          if (i < arr.length - 1 || node.nextSibling) unit.appendChild(doc.createTextNode(' '));
        });
      } else if (node.nodeType === 1 && node.tagName === 'BR') {
        unit.appendChild(node);
      } else if (node.nodeType === 1) {
        unit.appendChild(node);                        /* unknown element: keep as-is */
      }
    });
  }

  function splitHeading(el) {
    var units = [];
    if (el.hasAttribute('data-t')) units.push(el);
    Array.prototype.forEach.call(el.querySelectorAll('[data-t]'), function (u) {
      if (units.indexOf(u) === -1) units.push(u);
    });
    /* headings with no [data-t] at all (none on this site today) */
    if (!units.length) units.push(el);
    units.forEach(splitUnit);
    return el.querySelectorAll('.kw');
  }

  /* ---- build the animations -------------------------------------------- */
  function animate() {
    if (!win.gsap || !win.ScrollTrigger) return false;
    win.gsap.registerPlugin(win.ScrollTrigger);
    killTriggers();

    Array.prototype.forEach.call(doc.querySelectorAll(HEAD_SEL), function (el) {
      var words = splitHeading(el);
      if (!words.length) return;
      var tw = win.gsap.from(words, {
        yPercent: 115,
        rotate: 4,
        duration: 0.9,
        ease: 'expo.out',
        stagger: 0.055,
        clearProps: 'transform',
        scrollTrigger: { trigger: el, start: 'top 86%', once: true }
      });
      if (tw.scrollTrigger) triggers.push(tw.scrollTrigger);

      if (el.matches(DRIFT_SEL)) {
        var dr = win.gsap.fromTo(el, { x: -18 }, {
          x: 18, ease: 'none',
          scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.5 }
        });
        if (dr.scrollTrigger) triggers.push(dr.scrollTrigger);
      }
    });

    /* large-image narrative: clip reveal + 1.12 -> 1 settle + parallax */
    [['.feat__img', '.feat'], ['.split__fig img', '.split__fig']].forEach(function (pair) {
      var img = doc.querySelector(pair[0]);
      if (!img) return;
      img.classList.add('kn-img');
      var im = win.gsap.fromTo(img,
        { clipPath: 'inset(14% 8% 14% 8% round 4px)', scale: 1.12, yPercent: 5 },
        {
          clipPath: 'inset(0% 0% 0% 0% round 0px)', scale: 1, yPercent: -5,
          ease: 'none',
          scrollTrigger: { trigger: pair[1], start: 'top bottom', end: 'bottom top', scrub: 0.5 }
        });
      if (im.scrollTrigger) triggers.push(im.scrollTrigger);
    });
    return true;
  }

  /* ---- boot: GSAP loads async, so retry briefly if it is not here yet --- */
  var tries = 0;
  function boot() {
    if (animate()) return;
    tries++;
    if (tries < 6) setTimeout(boot, 400);   /* ~2.4s max; after that, plain text */
  }
  boot();
  win.addEventListener('load', function () { setTimeout(boot, 100); });

  /* ---- language switch: site.js restores plain text, then we re-split --- */
  doc.addEventListener('kasper:lang', function () {
    setTimeout(function () {
      killTriggers();
      /* words from the previous language are gone with the innerHTML swap;
         re-split the fresh text and re-animate from the top state */
      Array.prototype.forEach.call(doc.querySelectorAll(HEAD_SEL), function (el) {
        el.querySelectorAll('.kwm').forEach(function (m) { m.replaceWith(doc.createTextNode(m.textContent + ' ')); });
      });
      boot();
    }, 60);
  });
})();
