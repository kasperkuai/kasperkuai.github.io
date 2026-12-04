/* ==========================================================================
   VINYL WORKS — Selected Works as a vinyl album shelf + turntable deck.
   Transplanted from the works-vinyl-preview Space, adapted to the portfolio.
   - Shelf: Cover Flow (QQ Music spec). Deck: vinyl mode, slow gradient
     switching, fixed per-album spine colours, "打开作品 OPEN WORK".
   - Transition: SILENT multi-layer parallax dive (Three.js, dynamic import)
     into the work's case page (case.html?p=<slug>). NO audio anywhere here:
     no click, no noise, no WebAudio, no sound toggle — the site is music-only.
   - Parallax layers (far -> near): background plane + dust / platter +
     vignette / record body + grooves / groove highlight + rotating light
     band / centre label + warm-white ring / tonearm + needle light point.
     Near layers move faster; far layers lag. Idle + settled states keep a
     restrained mouse micro-parallax. Return (deck -> shelf) is a quick
     reverse, ~0.7-0.9s.
   ========================================================================== */
(function () {
  'use strict';
  var doc = document, win = window;
  var root = doc.querySelector('[data-vinyl]');
  if (!root) return;

  /* ---------- helpers ---------- */
  function $(s, c) { return (c || doc).querySelector(s); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
  function easeDive(t) { /* cubic-bezier(.22,1,.36,1) approx */
    var p = 1 - t;
    return 1 - (p * p * p * (1 + 3 * t) + 3 * p * p * t * 0.22 + 3 * p * t * t * 0.36);
  }
  function text(n) { return n ? (n.textContent || '').trim() : ''; }
  var reduceMotion = win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isMobile = win.matchMedia && win.matchMedia('(max-width: 860px)').matches;

  /* ---------- data (read from the DOM so the bilingual switch keeps working) ---------- */
  var shelf = $('.vw-shelf', root);
  var stage = $('.vw-stage', root);
  var albumsEl = $('.vw-albums', root);
  var shelfTitle = $('.vw-title', root);
  var shelfTitleT = $('.vw-title__t', root);
  var shelfTitleC = $('.vw-title__c', root);
  var deck = $('.vw-deck', root);
  var deckBg = $('.vw-deck-bg', root);
  var deckInner = $('.vw-deck-inner', root);
  var discEl = $('.vw-disc', root);
  var sheenEl = $('.vw-sheen', root);
  var labelEl = $('.vw-disc-label', root);
  var labelImg = $('.vw-disc-label img', root);
  var labelName = $('.vw-disc-name', root);
  var sleeveEl = $('.vw-sleeve', root);
  var sleeveImg = $('.vw-sleeve img', root);
  var tonearmEl = $('.vw-tonearm', root);
  var sparkEl = $('.vw-spark', root);
  var dustEl = $('.vw-dust', root);
  var deckNo = $('.vw-deck-no', root);
  var deckTitle = $('.vw-deck-title', root);
  var deckCat = $('.vw-deck-cat', root);
  var deckDesc = $('.vw-deck-desc', root);
  var openWork = $('.vw-open', root);
  var portal = $('#vw-portal');
  var glCanvas = $('#vw-gl');
  var portalGrid = $('#vw-portal-grid');
  var portalTonearm = $('.vw-portal-tonearm', portal);
  var ripplesEl = $('#vw-ripples');

  var albumNodes = Array.prototype.slice.call(root.querySelectorAll('[data-vw-album]'));
  if (!albumNodes.length || !shelf || !deck) return;

  var PROJECTS = albumNodes.map(function (node, i) {
    var img = node.querySelector('.vw-face img');
    /* the side strips inherit this: each album gets its own spine colour,
       matched to its cover — blue wireframe / violet research / rose pillow /
       green forest / orange cha chaan teng / acid UI studio. Without this
       the strips fall back to the grey 120,120,130 default, so they all
       looked the same. */
    var spine = node.getAttribute('data-spine') || '120,120,130';
    node.style.setProperty('--sp', spine);
    return {
      node: node,
      slug: node.getAttribute('data-slug') || '',
      href: node.getAttribute('data-href') || 'work.html',
      cover: img ? (img.getAttribute('src') || '') : '',
      alt: img ? (img.getAttribute('alt') || '') : '',
      tone: node.getAttribute('data-tone') || '130,130,140',
      spine: spine,
      cap: text(node.querySelector('.vw-cap')) || ('0' + (i + 1)),
      no: text(node.querySelector('.vw-no')) || String(i + 1).padStart(2, '0'),
      titleEl: node.querySelector('.vw-full'),
      catEl: node.querySelector('.vw-cat'),
      descEl: node.querySelector('.vw-desc')
    };
  });
  var N = PROJECTS.length;
  var CENTER = 2; /* shelf opens centred on Pillow (pos 2), as settled */

  /* ---------- shelf (Cover Flow) ---------- */
  var pos = CENTER, targetPos = CENTER, shelfAnim = null, settledPos = CENTER;
  var albumW = 0;

  function measure() {
    var r = albumNodes[0].getBoundingClientRect();
    albumW = r.width || Math.min(win.innerWidth * 0.38, win.innerHeight * 0.8, 640);
  }
  function layoutAlbum(i, p) {
    var d = i - p;
    var ad = Math.abs(d);
    /* Fig.2 (QQ Music aespa shelf): albums stand apart with clear black gaps,
       side albums at ~50deg (capped 60deg), spacing 0.85x album width.
       Transform order follows the prototype: translateX, then translateZ,
       then rotateY in place. The old order (rotateY BEFORE translateZ)
       shifted every album sideways by z*sin(angle) — up to ~600px — which on
       narrow screens overwhelmed the 0.58x spacing and flipped the whole
       shelf left-to-right (and piled the albums on top of each other).
       Angle sign also follows the prototype: left albums +deg, right -deg. */
    var angle = Math.min(60, ad * 50) * (d < 0 ? 1 : -1);
    var x = d * albumW * 0.85;
    var z = -210 * Math.min(ad, 3);
    var node = PROJECTS[i].node;
    node.style.transform =
      'translate(-50%,-50%) translateX(' + x.toFixed(1) + 'px)' +
      ' translateZ(' + z.toFixed(1) + 'px)' +
      ' rotateY(' + angle.toFixed(1) + 'deg)';
    node.style.zIndex = String(100 - Math.round(ad) * 10);
    node.style.opacity = '1';
    node.setAttribute('aria-hidden', ad > 3 ? 'true' : 'false');
  }
  function renderShelf(p) {
    for (var i = 0; i < N; i++) layoutAlbum(i, p);
  }
  function updateShelfTitle(i) {
    var pr = PROJECTS[i];
    if (shelfTitleT) shelfTitleT.textContent = text(pr.titleEl) || pr.cap;
    if (shelfTitleC) shelfTitleC.textContent = text(pr.catEl) || '';
    root.style.setProperty('--vw-tone', pr.tone);
  }
  function onSettled() {
    settledPos = Math.round(targetPos);
    updateShelfTitle(settledPos);
  }
  function animateShelfTo(target, dur, done) {
    if (shelfAnim) cancelAnimationFrame(shelfAnim);
    var from = pos, start = performance.now();
    function frame(now) {
      var t = clamp((now - start) / dur, 0, 1);
      pos = lerp(from, target, easeOutCubic(t));
      renderShelf(pos);
      if (t < 1) { shelfAnim = requestAnimationFrame(frame); }
      else { shelfAnim = null; pos = target; renderShelf(pos); onSettled(); if (done) done(); }
    }
    shelfAnim = requestAnimationFrame(frame);
  }
  function goShelf(d) {
    targetPos = clamp(Math.round(targetPos) + d, 0, N - 1);
    animateShelfTo(targetPos, 820);
  }
  function snapShelf() {
    targetPos = clamp(Math.round(pos), 0, N - 1);
    animateShelfTo(targetPos, 650);
  }

  /* drag: pointer drag with rubber-band past the ends.
     Prototype design (works-vinyl-preview): NO pointer capture — the
     pointermove / pointerup listeners live on the window, and a click
     that follows a drag is suppressed for 60ms. The previous version
     captured the pointer on the stage here, which retargeted the click
     to the stage, so the album's click handler never fired and the
     centre album could not be opened by click / tap (only Enter worked). */
  var drag = null, dragMoved = 0, suppressClick = false;
  stage.addEventListener('pointerdown', function (e) {
    if (e.button !== undefined && e.button !== 0) return;
    drag = { x0: e.clientX, pos0: pos, pid: e.pointerId };
    dragMoved = 0;
  });
  win.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.pid) return;
    var dx = e.clientX - drag.x0;
    dragMoved = Math.max(dragMoved, Math.abs(dx));
    var p = drag.pos0 - dx / (albumW * 0.85); /* one spacing per album, as laid out */
    /* rubber-band past the ends */
    if (p < 0) p = p * 0.35;
    if (p > N - 1) p = (N - 1) + (p - (N - 1)) * 0.35;
    if (shelfAnim) { cancelAnimationFrame(shelfAnim); shelfAnim = null; }
    pos = p; targetPos = p;
    renderShelf(pos);
  });
  function endDrag(e) {
    if (!drag || (e && e.pointerId !== drag.pid)) return;
    var wasDrag = dragMoved > 8;
    drag = null;
    suppressClick = wasDrag;
    if (suppressClick) setTimeout(function () { suppressClick = false; }, 60);
    if (wasDrag) snapShelf();
  }
  win.addEventListener('pointerup', endDrag);
  win.addEventListener('pointercancel', endDrag);

  /* wheel on the shelf: switch albums, but only while the shelf fills the
     viewport — otherwise the wheel scrolls the page. At either end the wheel
     passes through so the visitor can scroll past the section. */
  var shelfWheelLock = 0;
  stage.addEventListener('wheel', function (e) {
    var r = shelf.getBoundingClientRect();
    var vis = Math.min(r.bottom, win.innerHeight) - Math.max(r.top, 0);
    if (vis < win.innerHeight * 0.8) return; /* not the focus: scroll the page */
    var d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY);
    if (!d) return;
    var dir = d > 0 ? 1 : -1;
    var atEnd = (dir > 0 && Math.round(targetPos) >= N - 1) ||
                (dir < 0 && Math.round(targetPos) <= 0);
    if (atEnd) return; /* pass through: let the page scroll */
    e.preventDefault();
    var now = performance.now();
    if (now - shelfWheelLock < 650) return;
    shelfWheelLock = now;
    goShelf(dir);
  }, { passive: false });

  stage.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); goShelf(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); goShelf(1); }
    else if (e.key === 'Enter') { e.preventDefault(); openDeck(settledPos); }
  });

  albumNodes.forEach(function (node, i) {
    node.addEventListener('click', function () {
      if (suppressClick) return; /* a drag just ended: not a tap */
      if (Math.round(pos) === i) openDeck(i);
      else { targetPos = i; animateShelfTo(i, 820); }
    });
  });

  /* ---------- deck (vinyl mode) ---------- */
  var current = CENTER, isOpen = false, deckBusy = false, transitioning = false;

  function fillDeck(i) {
    var pr = PROJECTS[i];
    var img = pr.node.querySelector('.vw-face img');
    if (sleeveImg) {
      sleeveImg.setAttribute('src', pr.cover);
      sleeveImg.setAttribute('alt', pr.alt);
    }
    if (labelImg) {
      labelImg.setAttribute('src', pr.cover);
      labelImg.setAttribute('alt', pr.alt);
    }
    if (labelName) labelName.textContent = 'SIDE A / ' + pr.cap + ' / 33\u2153 · STEREO';
    if (deckNo) deckNo.textContent = pr.no;
    if (deckTitle) deckTitle.textContent = text(pr.titleEl) || pr.cap;
    if (deckCat) deckCat.textContent = text(pr.catEl) || '';
    if (deckDesc) deckDesc.textContent = text(pr.descEl) || '';
    if (openWork) openWork.setAttribute('href', pr.href);
    root.style.setProperty('--vw-tone', pr.tone);
    if (deckBg) deckBg.style.setProperty('--vw-tone', pr.tone);
  }
  function openDeck(i) {
    if (isOpen || transitioning) return;
    current = i;
    fillDeck(i);
    isOpen = true;
    deck.classList.add('is-open');
    deck.setAttribute('aria-hidden', 'false');
    doc.body.classList.add('is-lock');
    if (discEl) discEl.classList.add('is-spinning');
    if (openWork) openWork.focus({ preventScroll: true });
  }
  function closeDeck() {
    if (!isOpen || transitioning) return;
    isOpen = false;
    deck.classList.remove('is-open');
    deck.setAttribute('aria-hidden', 'true');
    doc.body.classList.remove('is-lock');
    if (discEl) discEl.classList.remove('is-spinning', 'is-spin-fast');
    /* return is a quick reverse (~0.7-0.9s): the record settles back */
    targetPos = current;
    animateShelfTo(current, 750);
    var card = PROJECTS[current] && PROJECTS[current].node;
    if (card) card.focus({ preventScroll: true });
  }
  function goDeck(d) {
    if (!isOpen || deckBusy || transitioning) return;
    deckBusy = true;
    var next = (current + d + N) % N;
    if (deckInner) deckInner.classList.add('is-fading');
    if (deckBg) deckBg.classList.add('is-fading');
    setTimeout(function () {
      current = next;
      fillDeck(current);
      if (deckInner) deckInner.classList.remove('is-fading');
      if (deckBg) deckBg.classList.remove('is-fading');
      setTimeout(function () { deckBusy = false; }, 620);
    }, 610);
  }

  if (sleeveEl) {
    sleeveEl.addEventListener('click', function () { closeDeck(); });
    sleeveEl.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); closeDeck(); }
    });
  }
  doc.addEventListener('keydown', function (e) {
    if (!isOpen || transitioning) return;
    if (e.key === 'Escape') { e.preventDefault(); closeDeck(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); goDeck(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); goDeck(1); }
  });

  /* deck wheel / trackpad: accumulate, one album per gesture, inertia-proof */
  var deckWheelAcc = 0, deckWheelLock = 0, deckWheelIdle = 0;
  deck.addEventListener('wheel', function (e) {
    if (!isOpen || transitioning) return;
    e.preventDefault();
    var now = performance.now();
    if (now - deckWheelIdle > 180) deckWheelAcc = 0;
    deckWheelIdle = now;
    deckWheelAcc += (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY);
    if (Math.abs(deckWheelAcc) < 42) return;
    if (now - deckWheelLock < 1250) return;
    deckWheelLock = now;
    var dir = deckWheelAcc > 0 ? 1 : -1;
    deckWheelAcc = 0;
    goDeck(dir);
  }, { passive: false });

  /* deck swipe */
  var swipe = null;
  deck.addEventListener('pointerdown', function (e) {
    if (e.target.closest('a, button')) return;
    swipe = { x0: e.clientX, y0: e.clientY };
  });
  deck.addEventListener('pointerup', function (e) {
    if (!swipe) return;
    var dx = e.clientX - swipe.x0, dy = e.clientY - swipe.y0;
    swipe = null;
    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.4) goDeck(dx < 0 ? 1 : -1);
  });

  /* ---------- idle micro-parallax (deck) ----------
     Dust almost still, platter slight, groove highlight in reverse,
     centre label a bit more than the record body, tonearm an independent
     slight sway. Small and restrained — the record has thickness. */
  var mx = 0, my = 0, tx = 0, ty = 0, rafPar = null;
  function parLoop() {
    rafPar = null;
    mx = lerp(mx, tx, 0.08);
    my = lerp(my, ty, 0.08);
    if (Math.abs(mx - tx) < 0.001 && Math.abs(my - ty) < 0.001) return;
    if (dustEl) dustEl.style.translate = (mx * 1).toFixed(2) + 'px ' + (my * 1).toFixed(2) + 'px';
    if (discEl) discEl.style.transform = 'rotateX(38deg) translate3d(' + (mx * 3).toFixed(2) + 'px,' + (my * 3).toFixed(2) + 'px,0)';
    if (sheenEl) sheenEl.style.translate = (-mx * 4).toFixed(2) + 'px ' + (-my * 4).toFixed(2) + 'px';
    if (labelEl) labelEl.style.translate = (mx * 5).toFixed(2) + 'px ' + (my * 5).toFixed(2) + 'px';
    if (tonearmEl) tonearmEl.style.translate = (mx * 2).toFixed(2) + 'px ' + (my * 1).toFixed(2) + 'px';
    rafPar = requestAnimationFrame(parLoop);
  }
  function parKick() { if (!rafPar) rafPar = requestAnimationFrame(parLoop); }
  deck.addEventListener('pointermove', function (e) {
    if (!isOpen) return;
    var r = deck.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    parKick();
  });
  deck.addEventListener('pointerleave', function () { tx = 0; ty = 0; parKick(); });

  /* ---------- transition: needle drop -> parallax dive -> case page ----------
     Completely silent. No click, no noise, no WebAudio, no sound control. */
  var THREE_P = null; /* cached dynamic import promise */
  function loadThree() {
    if (THREE_P) return THREE_P;
    THREE_P = import('three').then(function (m) { return m; }).catch(function () { return null; });
    return THREE_P;
  }

  function openDetail() {
    if (!isOpen || transitioning) return;
    transitioning = true;
    var pr = PROJECTS[current];
    /* remember the arrival so the case page can play its settle entrance */
    try { win.sessionStorage.setItem('vw-arrive', pr.slug); } catch (err) {}

    if (reduceMotion) { goToCase(pr); return; }

    /* needle: lift, hold one beat, drop; spark at contact (~800ms) */
    if (tonearmEl) {
      tonearmEl.classList.add('is-lifted');
      setTimeout(function () {
        tonearmEl.classList.remove('is-lifted');
        tonearmEl.classList.add('is-dropped');
      }, 150);
    }
    if (discEl) discEl.classList.add('is-spin-fast');
    setTimeout(function () {
      if (sparkEl && tonearmEl) {
        var tr = tonearmEl.getBoundingClientRect();
        var dr = deck.getBoundingClientRect();
        sparkEl.style.left = (tr.left - dr.left + tr.width * 0.42) + 'px';
        sparkEl.style.top = (tr.top - dr.top + tr.height * 0.62) + 'px';
        sparkEl.classList.remove('is-pop');
        void sparkEl.offsetWidth;
        sparkEl.classList.add('is-pop');
      }
    }, 800);
    setTimeout(function () { runDive(pr); }, 920);
    /* safety: if navigation is refused, restore the deck */
    setTimeout(function () {
      if (transitioning) {
        transitioning = false;
        if (portal) portal.classList.remove('is-on');
        if (ripplesEl) ripplesEl.classList.remove('is-on');
        if (discEl) discEl.classList.remove('is-spin-fast');
        if (tonearmEl) tonearmEl.classList.remove('is-dropped');
      }
    }, 4000 + 2200 + 950 + 900);
  }

  function goToCase(pr) {
    transitioning = false;
    win.location.href = pr.href;
  }

  function fallbackDive(pr) {
    /* WebGL / CDN unavailable: plain fade, then the same jump */
    if (portal) {
      portal.classList.add('is-on');
      portal.style.transition = 'opacity 1.2s ease';
      portal.style.opacity = '0';
      requestAnimationFrame(function () { portal.style.opacity = '1'; });
    }
    setTimeout(function () { goToCase(pr); }, 1200);
  }

  /* ---------- Three.js parallax dive ---------- */
  var gl = null; /* cached scene, rebuilt per record for the label texture */
  function runDive(pr) {
    loadThree().then(function (THREE) {
      if (!THREE || !glCanvas) { fallbackDive(pr); return; }
      try { diveWithThree(THREE, pr); }
      catch (err) { fallbackDive(pr); }
    });
  }

  function diveWithThree(THREE, pr) {
    var vw = win.innerWidth, vh = win.innerHeight;
    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, alpha: false });
    } catch (err) { fallbackDive(pr); return; }
    renderer.setPixelRatio(Math.min(win.devicePixelRatio || 1, 2));
    renderer.setSize(vw, vh, false);
    var scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);
    var camera = new THREE.PerspectiveCamera(38, vw / vh, 0.1, 100);
    camera.position.set(0, 0, 3.2);
    camera.lookAt(0, 0, 0);

    /* texture: the complete record, inscribed whole, never cropped */
    var texLoader = new THREE.TextureLoader();
    texLoader.setCrossOrigin('anonymous');
    var recordTex = texLoader.load('assets/img/vinyl-record-full.jpg');
    if ('colorSpace' in recordTex && THREE.SRGBColorSpace) recordTex.colorSpace = THREE.SRGBColorSpace;
    else if ('encoding' in recordTex && THREE.sRGBEncoding) recordTex.encoding = THREE.sRGBEncoding;
    var coverTex = texLoader.load(pr.cover);
    if ('colorSpace' in coverTex && THREE.SRGBColorSpace) coverTex.colorSpace = THREE.SRGBColorSpace;
    else if ('encoding' in coverTex && THREE.sRGBEncoding) coverTex.encoding = THREE.sRGBEncoding;

    /* shaders */
    var DISC_VS = [
      'varying vec2 vUv;',
      'void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }'
    ].join('\n');
    var DISC_FS = [
      'uniform sampler2D uMap;',
      'uniform float uSpin;',
      'uniform float uBright;',
      'uniform float uDeform;',
      'uniform float uRadial;',
      'varying vec2 vUv;',
      'vec2 rot(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(c*p.x - s*p.y, s*p.x + c*p.y); }',
      'void main(){',
      '  vec2 c = vUv - 0.5;',
      '  float r = length(c);',
      '  if (r > 0.5) discard;',
      '  float ang = atan(c.y, c.x);',
      '  float wob = sin(ang * 7.0 + r * 40.0) * 0.012 * uDeform;',
      '  vec2 dc = c * (1.0 + wob) + vec2(cos(ang * 3.0) * 0.008 * uDeform, sin(ang * 5.0) * 0.008 * uDeform);',
      '  vec2 ruv = rot(dc, uSpin) + 0.5;',
      '  vec3 col = vec3(0.0); float wsum = 0.0;',
      '  for (int i = -2; i <= 2; i++) {',
      '    float fi = float(i);',
      '    float wgt = 1.0 - abs(fi) / 3.0;',
      '    vec2 off = normalize(c + vec2(1e-6)) * fi * 0.006 * uRadial;',
      '    col += texture2D(uMap, ruv + off).rgb * wgt;',
      '    wsum += wgt;',
      '  }',
      '  col /= wsum;',
      '  float sheen = 0.5 + 0.5 * cos(ang - 2.35);',
      '  vec3 warm = vec3(1.0, 0.88, 0.68);',
      '  col = col * uBright + warm * sheen * 0.10 * uBright;',
      '  gl_FragColor = vec4(col, 1.0);',
      '}'
    ].join('\n');
    var HIGH_FS = [
      'uniform float uSpinH;',
      'uniform float uBright;',
      'varying vec2 vUv;',
      'void main(){',
      '  vec2 c = vUv - 0.5;',
      '  float r = length(c);',
      '  if (r > 0.5) discard;',
      '  float ang = atan(c.y, c.x);',
      '  float band = 0.5 + 0.5 * cos(ang * 2.0 - uSpinH * 2.0);',
      '  band = pow(band, 6.0);',
      '  float mask = smoothstep(0.18, 0.30, r) * (1.0 - smoothstep(0.46, 0.50, r));',
      '  vec3 warm = vec3(1.0, 0.88, 0.68);',
      '  float a = band * mask * 0.32 * uBright;',
      '  gl_FragColor = vec4(warm * a, a);',
      '}'
    ].join('\n');

    /* ---- parallax layers (far -> near), each with its own dive speed ---- */
    var group = new THREE.Group();
    scene.add(group);

    /* (1) background plane + distant dust */
    var bgGeo = new THREE.CircleGeometry(6, 48);
    var bgMat = new THREE.MeshBasicMaterial({ color: 0x050506 });
    var bgMesh = new THREE.Mesh(bgGeo, bgMat);
    bgMesh.position.z = -1.2;
    group.add(bgMesh);
    var dustGeo = new THREE.BufferGeometry();
    var dustN = 90, dustPos = new Float32Array(dustN * 3);
    for (var di = 0; di < dustN; di++) {
      var a = Math.random() * Math.PI * 2, rr = 0.4 + Math.random() * 2.2;
      dustPos[di * 3] = Math.cos(a) * rr;
      dustPos[di * 3 + 1] = Math.sin(a) * rr;
      dustPos[di * 3 + 2] = -1.4 + Math.random() * 0.2;
    }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    var dustMat = new THREE.PointsMaterial({ color: 0xfff4e0, size: 0.012, transparent: true, opacity: 0.45, sizeAttenuation: true });
    var dustPts = new THREE.Points(dustGeo, dustMat);
    group.add(dustPts);

    /* (2) platter / chassis + outer vignette */
    var platterGeo = new THREE.CircleGeometry(1.14, 96);
    var platterMat = new THREE.MeshBasicMaterial({ color: 0x0b0b0d });
    var platter = new THREE.Mesh(platterGeo, platterMat);
    platter.position.z = -0.30;
    group.add(platter);

    /* (3) record body + concentric grooves */
    var grooveUniforms = {
      uMap: { value: recordTex },
      uSpin: { value: 0 },
      uBright: { value: 1 },
      uDeform: { value: 0 },
      uRadial: { value: 0 }
    };
    var grooveMat = new THREE.ShaderMaterial({
      uniforms: grooveUniforms,
      vertexShader: DISC_VS,
      fragmentShader: DISC_FS
    });
    var grooveMesh = new THREE.Mesh(new THREE.CircleGeometry(1, 96), grooveMat);
    grooveMesh.position.z = 0;
    group.add(grooveMesh);

    /* (4) groove highlight layer + rotating light band (slightly faster) */
    var highUniforms = { uSpinH: { value: 0 }, uBright: { value: 1 } };
    var highMat = new THREE.ShaderMaterial({
      uniforms: highUniforms,
      vertexShader: DISC_VS,
      fragmentShader: HIGH_FS,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    var highMesh = new THREE.Mesh(new THREE.CircleGeometry(1, 96), highMat);
    highMesh.position.z = 0.05;
    group.add(highMesh);

    /* (5) centre label (the seed) + warm-white ring + spindle hole */
    var labelGroup = new THREE.Group();
    labelGroup.position.z = 0.12;
    var labelMesh = new THREE.Mesh(
      new THREE.CircleGeometry(0.172, 64),
      new THREE.MeshBasicMaterial({ map: coverTex })
    );
    labelGroup.add(labelMesh);
    var ringMesh = new THREE.Mesh(
      new THREE.RingGeometry(0.172, 0.1785, 96),
      new THREE.MeshBasicMaterial({ color: 0xfff4e0, transparent: true, opacity: 0.95, side: THREE.DoubleSide })
    );
    ringMesh.position.z = 0.001;
    labelGroup.add(ringMesh);
    var holeMesh = new THREE.Mesh(
      new THREE.CircleGeometry(0.012, 32),
      new THREE.MeshBasicMaterial({ color: 0x000000 })
    );
    holeMesh.position.z = 0.002;
    labelGroup.add(holeMesh);
    group.add(labelGroup);

    /* (6) tonearm: kept as a DOM layer above the canvas (fastest parallax).
       The portal carries its own tonearm copy, positioned like the deck's. */
    if (portalTonearm) portalTonearm.classList.add('is-dropped');

    /* dive state */
    /* scale so the disc fills the screen at the end of the dive:
       discWidthPx = the disc's on-screen width (px) at scale 1 */
    var dist = camera.position.z;
    var halfH = Math.tan(THREE.MathUtils.degToRad(33 / 2)) * dist; /* half visible height, world units */
    var discWidthPx = vw / (halfH * camera.aspect);
    var Kmax = (Math.max(vw, vh) * 2.35) / Math.max(1, discWidthPx);
    if (vw < 700) Kmax *= 0.8;

    var layers = [
      { obj: bgMesh, z0: -1.2, speed: 0.10 },
      { obj: dustPts, z0: -1.4, speed: 0.10 },
      { obj: platter, z0: -0.30, speed: 0.25 },
      { obj: grooveMesh, z0: 0, speed: 0.50 },
      { obj: highMesh, z0: 0.05, speed: 0.70 },
      { obj: labelGroup, z0: 0.12, speed: 0.95 }
    ];
    var ZMAX = 0.8;

    portal.classList.add('is-on');
    portal.style.opacity = '0';
    portal.style.transition = 'opacity .25s ease';
    requestAnimationFrame(function () { portal.style.opacity = '1'; });

    var start = performance.now();
    var DIVE = 2200;
    var spin = 0;
    var done = false;

    function frame(now) {
      if (done) return;
      var t = clamp((now - start) / DIVE, 0, 1);
      var e = easeDive(t);
      /* tilt: oblique top-down -> near top-down */
      group.rotation.x = -0.66 * (1 - e);
      /* scale: the dive */
      var s = 1 + (Kmax - 1) * e;
      group.scale.set(s, s, s);
      /* camera: FOV narrows slightly as we push in */
      camera.fov = 38 - 5 * e;
      camera.updateProjectionMatrix();
      /* per-layer parallax: near layers advance faster, far layers lag */
      for (var li = 0; li < layers.length; li++) {
        var L = layers[li];
        L.obj.position.z = L.z0 + L.speed * ZMAX * e;
      }
      /* spin: accelerates */
      spin += (1.1 + 8.5 * e * e) * 0.016;
      grooveUniforms.uSpin.value = spin;
      highUniforms.uSpinH.value = spin * 1.15 + e * 0.6;
      grooveUniforms.uBright.value = 1 + 0.14 * Math.sin(e * Math.PI) * 0.9 + 0.03 * e;
      highUniforms.uBright.value = 1 + 0.14 * Math.sin(e * Math.PI);
      /* groove deformation mid-dive: stretch / break / recombine */
      grooveUniforms.uDeform.value = smoothstep(0.45, 0.85, e);
      /* radial blur toward the centre, peaking mid-dive; near layers blur more */
      grooveUniforms.uRadial.value = Math.sin(e * Math.PI) * (isMobile ? 0.6 : 1.0);
      /* canvas Gaussian blur, slight, mid-dive */
      var cb = Math.sin(e * Math.PI) * (isMobile ? 3 : 5);
      glCanvas.style.filter = cb > 0.05 ? 'blur(' + cb.toFixed(1) + 'px)' : '';
      /* grooves -> grid lines */
      if (portalGrid) portalGrid.style.opacity = (e >= 0.8 ? 0.5 : 0).toFixed(2);
      /* dust drifts almost still */
      dustPts.rotation.z = e * 0.05;
      /* tonearm (DOM, fastest layer): rushes toward the camera and out */
      if (portalTonearm) {
        var ts = 1 + e * 1.6;
        portalTonearm.style.transform = 'rotate(13deg) scale(' + ts.toFixed(2) + ') translate(' + (e * 60).toFixed(0) + 'px,' + (-e * 40).toFixed(0) + 'px)';
        portalTonearm.style.opacity = String(Math.max(0, 1 - Math.max(0, (e - 0.55) / 0.45)));
      }
      renderer.render(scene, camera);
      if (t < 1) { requestAnimationFrame(frame); }
      else { finishDive(pr); }
    }
    function smoothstep(a, b, x) {
      var u = clamp((x - a) / (b - a), 0, 1);
      return u * u * (3 - 2 * u);
    }
    requestAnimationFrame(frame);

    function finishDive(pr2) {
      done = true;
      /* ripples: the mask edge, half a beat ahead of the content */
      if (ripplesEl) {
        ripplesEl.classList.add('is-on');
        var rip = ripplesEl.querySelectorAll('.vw-ripple');
        for (var ri = 0; ri < rip.length; ri++) {
          (function (el, idx) {
            setTimeout(function () { el.classList.add('is-go'); }, idx * 200);
          })(rip[ri], ri);
        }
      }
      if (portal) {
        portal.style.transition = 'opacity .95s ease';
        portal.style.opacity = '0';
      }
      setTimeout(function () { goToCase(pr2); }, 900);
    }
    gl = { renderer: renderer, scene: scene, camera: camera };
  }

  /* open the transition from the disc or the OPEN WORK button */
  if (discEl) discEl.addEventListener('click', function () { openDetail(); });
  if (openWork) openWork.addEventListener('click', function (e) {
    e.preventDefault();
    openDetail();
  });

  /* the labels are swapped by site.js on language change — re-read them */
  doc.addEventListener('kasper:lang', function () {
    if (isOpen) fillDeck(current);
    else updateShelfTitle(settledPos);
  });

  /* ---------- init ---------- */
  function init() {
    measure();
    pos = CENTER; targetPos = CENTER; settledPos = CENTER;
    renderShelf(pos);
    updateShelfTitle(CENTER);
    fillDeck(CENTER);
    if (win.ResizeObserver) {
      var ro = new ResizeObserver(function () { measure(); renderShelf(pos); });
      ro.observe(shelf);
    } else {
      win.addEventListener('resize', function () { measure(); renderShelf(pos); });
    }
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})();
