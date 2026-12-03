/* HERO v6 — WebGL bloom galaxy.
   Ported from the approved preview (artifact webgl-fan-guang-xing-xi-yu-lan),
   re-anchored to the live site:
   - three@0.160.0 through the site importmap (three/addons for the composer
     passes). No second Three.js copy; the feat section's 0.149 UMD is untouched.
   - The warp is driven by the existing Lenis scroll: this module only READS
     window.scrollY (dirty-flag pattern). It never drives lenis.raf and never
     adds a second scroll system.
   - Hero-scoped: a 240vh sticky track. The canvas lives inside the pin and
     can never cover the works section; the tide veil (inside the pin) and the
     55vh band above #works hand the galaxy over to the .atmos water.
   - Smoothness fixes from the preview, preserved as a set: DPR cap 1.5,
     half-resolution bloom, distance-squared repulsion pre-check, 1024-entry
     sine table, frame-time exponential damping (warp 5.4 / seam 4.6 / mix 6.2),
     DOM writes only when a value actually changes, blur quantised to 0.5px.
   Reduced motion: one still frame, no loop; CSS collapses the track to 100svh.
   If WebGL fails, the module exits silently and the DOM wordmark + HUD stay
   readable on the dark hero field. */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

(function () {
  'use strict';
  var doc = document, win = window;

  var canvas = doc.querySelector('[data-hero-galaxy]');
  var hero = doc.querySelector('[data-hero]');
  var pin = doc.querySelector('[data-hero-pin]');
  var word = doc.querySelector('[data-hero-word]');
  var tide = doc.querySelector('[data-hero-tide]');
  var scrollPrompt = doc.querySelector('[data-hero-scroll]');
  var clockEl = doc.querySelector('[data-hero-clock]');
  var depthEl = doc.querySelector('[data-hero-depth]');
  if (!canvas || !hero || !pin) return;

  var reduced = win.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (v, a, b) { return v < a ? a : (v > b ? b : v); };
  var smoothstep = function (a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  /* ---- 1024-entry sine table (preview smoothness fix) ---- */
  var SIN_N = 1024, SIN = new Float32Array(SIN_N), si;
  for (si = 0; si < SIN_N; si++) SIN[si] = Math.sin((si / SIN_N) * Math.PI * 2);
  function fastSin(x) { var i = ((((x / (Math.PI * 2)) % 1) + 1) % 1) * SIN_N | 0; return SIN[i]; }
  function fastCos(x) { return fastSin(x + Math.PI / 2); }

  /* ---- renderer / scene / camera ---- */
  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  } catch (e) { return; }
  renderer.setPixelRatio(Math.min(win.devicePixelRatio || 1, 1.5));
  renderer.setClearColor(0x030303, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.set(0, 0, 15);

  /* ---- radial soft-particle texture (64px, preview) ---- */
  function makeTexture() {
    var c = doc.createElement('canvas'); c.width = 64; c.height = 64;
    var g = c.getContext('2d');
    var grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.35, 'rgba(255,255,255,0.6)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }
  var tex = makeTexture();

  /* ---- dual-layer particle galaxy (preview constants) ---- */
  var INNER_N = 4000, OUTER_N = 1500;
  var galaxy = new THREE.Group();
  scene.add(galaxy);

  var innerBase = new Float32Array(INNER_N * 3);
  var innerPhase = new Float32Array(INNER_N);
  var innerPos = new Float32Array(INNER_N * 3);
  var innerCol = new Float32Array(INNER_N * 3);
  var white = new THREE.Color(0xE8EAED), acid = new THREE.Color(0xC7FF4D), grey = new THREE.Color(0x555555);
  var v = new THREE.Vector3(), col = new THREE.Color();
  var i, phi, theta, r, roll;
  for (i = 0; i < INNER_N; i++) {
    /* fibonacci sphere for even coverage, radius 4–4.5 */
    phi = Math.acos(1 - 2 * (i + 0.5) / INNER_N);
    theta = Math.PI * (1 + Math.sqrt(5)) * i;
    r = 4 + Math.random() * 0.5;
    v.setFromSphericalCoords(r, phi, theta);
    innerBase[i * 3] = v.x; innerBase[i * 3 + 1] = v.y; innerBase[i * 3 + 2] = v.z;
    innerPhase[i] = Math.random() * Math.PI * 2;
    /* colour roll: 70% grey, 25% white, 5% acid */
    roll = Math.random();
    col.copy(roll > 0.95 ? acid : (roll > 0.7 ? white : grey));
    innerCol[i * 3] = col.r; innerCol[i * 3 + 1] = col.g; innerCol[i * 3 + 2] = col.b;
  }
  var innerGeo = new THREE.BufferGeometry();
  innerGeo.setAttribute('position', new THREE.BufferAttribute(innerPos, 3));
  innerGeo.setAttribute('color', new THREE.BufferAttribute(innerCol, 3));
  var innerMat = new THREE.PointsMaterial({
    size: 0.09, map: tex, vertexColors: true, transparent: true, opacity: 1,
    depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
  });
  var inner = new THREE.Points(innerGeo, innerMat);
  galaxy.add(inner);

  var outerPos = new Float32Array(OUTER_N * 3);
  var j, ophi, otheta, orad;
  for (j = 0; j < OUTER_N; j++) {
    ophi = Math.acos(1 - 2 * (j + 0.5) / OUTER_N);
    otheta = Math.PI * (1 + Math.sqrt(5)) * j;
    orad = 6 + Math.random() * 4;
    v.setFromSphericalCoords(orad, ophi, otheta);
    outerPos[j * 3] = v.x; outerPos[j * 3 + 1] = v.y; outerPos[j * 3 + 2] = v.z;
  }
  var outerGeo = new THREE.BufferGeometry();
  outerGeo.setAttribute('position', new THREE.BufferAttribute(outerPos, 3));
  var outerMat = new THREE.PointsMaterial({
    size: 0.05, map: tex, color: 0x444444, transparent: true, opacity: 0.5,
    depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
  });
  var outer = new THREE.Points(outerGeo, outerMat);
  outer.rotation.order = 'YXZ';   /* spin (Y) then tilt (X), matching the inner layer */
  outer.rotation.x = 0.35;
  galaxy.add(outer);

  /* ---- composer: half-resolution bloom (preview constants) ---- */
  var composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  var bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 1.2, 0.5, 0.2);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  /* ---- track measurement: the 240vh sticky hero ---- */
  var trackTop = 0, trackSpan = 1;
  function measureTrack() {
    var rect = hero.getBoundingClientRect();
    trackTop = rect.top + (win.scrollY || 0);
    trackSpan = Math.max(1, hero.offsetHeight - win.innerHeight);
  }
  function size() {
    var w = pin.clientWidth || win.innerWidth, h = pin.clientHeight || win.innerHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    bloom.setSize(Math.ceil(w / 2), Math.ceil(h / 2));
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    measureTrack();
  }

  /* ---- scroll: dirty-flag reads only (Lenis owns the scroll) ---- */
  var scrollDirty = true, raw = 0;
  function readScroll() {
    if (reduced) { raw = 0; return; }   /* track is collapsed to 100svh; no warp */
    raw = clamp(((win.scrollY || 0) - trackTop) / trackSpan, 0, 1);
  }
  win.addEventListener('scroll', function () { scrollDirty = true; }, { passive: true });
  win.addEventListener('resize', function () { size(); scrollDirty = true; }, { passive: true });

  /* ---- pointer: unproject to the z=0 plane for the repulsion field ---- */
  var mouse = new THREE.Vector3(9999, 9999, 0), mouseActive = false;
  var rayVec = new THREE.Vector3();
  function setMouse(clientX, clientY) {
    var ndcX = (clientX / win.innerWidth) * 2 - 1;
    var ndcY = -(clientY / win.innerHeight) * 2 + 1;
    rayVec.set(ndcX, ndcY, 0.5).unproject(camera);
    var dir = rayVec.sub(camera.position).normalize();
    if (!dir.z) { mouseActive = false; return; }
    var t = -camera.position.z / dir.z;
    if (!isFinite(t) || t < 0) { mouseActive = false; return; }
    mouse.copy(camera.position).addScaledVector(dir, t);
    mouseActive = true;
  }
  pin.addEventListener('pointermove', function (e) { setMouse(e.clientX, e.clientY); }, { passive: true });
  pin.addEventListener('pointerleave', function () { mouseActive = false; }, { passive: true });

  /* ---- warp / seam state (damped per frame; preview coefficients) ---- */
  var warp = 0, seam = 0, mix = 0;
  var lastWarp = -1, lastSeam = -1, lastTideQ = -1, lastDepth = '', lastClock = '';
  var spin = 0, SPIN_RATE = 0.025, TILT = 0.35;
  var cosT = Math.cos(TILT), sinT = Math.sin(TILT);
  var mouseLocal = new THREE.Vector3();

  function applyWarp() {
    /* camera flies through the sphere: z 15 → -2 */
    camera.position.z = 15 - 17 * warp * warp;
    galaxy.rotation.z = Math.PI * warp;
    galaxy.scale.setScalar(1 + warp);
    if (word) {
      word.style.transform = 'scale(' + (1 + 2.2 * warp).toFixed(3) + ')';
      word.style.filter = 'blur(' + (Math.round(20 * warp * 2) / 2).toFixed(1) + 'px)';
      word.style.opacity = (1 - smoothstep(0.55, 0.95, warp)).toFixed(3);
    }
    if (scrollPrompt) scrollPrompt.style.opacity = (1 - clamp(warp * 3, 0, 1)).toFixed(3);
    var d = (warp * 100).toFixed(2) + '%';
    if (depthEl && d !== lastDepth) { lastDepth = d; depthEl.textContent = d; }
  }
  function applySeam() {
    /* the galaxy settles as the junction deepens: dimmer, weaker bloom,
       slower spin, lifted — the tide veil (driven by `mix`) finishes it */
    innerMat.opacity = 1 - seam * 0.85;
    outerMat.opacity = 0.5 * (1 - seam * 0.85);
    bloom.strength = 1.2 - seam * 0.95;
    galaxy.position.y = seam * 1.5;
  }
  function updateClock() {
    if (!clockEl) return;
    var d = new Date();
    var utc = d.getTime() + d.getTimezoneOffset() * 60000;
    var t8 = new Date(utc + 8 * 3600000);
    var s = String(t8.getHours()).padStart(2, '0') + ':' +
            String(t8.getMinutes()).padStart(2, '0') + ':' +
            String(t8.getSeconds()).padStart(2, '0');
    if (s !== lastClock) { lastClock = s; clockEl.textContent = s; }
  }

  function updateParticles(t, dt, seamNow) {
    spin += dt * SPIN_RATE * (1 - seamNow * 0.8);
    var cosA = fastCos(spin), sinA = fastSin(spin);
    var hasMouse = false;
    if (mouseActive) {
      galaxy.updateMatrixWorld();
      mouseLocal.copy(mouse);
      galaxy.worldToLocal(mouseLocal);
      hasMouse = true;
    }
    var arr = innerGeo.attributes.position.array;
    var k, bx, by, bz, x1, y1, z1, z2, ph, dx, dy, dz, d2, d, f;
    for (k = 0; k < INNER_N; k++) {
      bx = innerBase[k * 3]; by = innerBase[k * 3 + 1]; bz = innerBase[k * 3 + 2];
      /* spin around Y, then the fixed X tilt */
      x1 = bx * cosA + bz * sinA;
      z1 = -bx * sinA + bz * cosA;
      y1 = by * cosT - z1 * sinT;
      z2 = by * sinT + z1 * cosT;
      /* shimmer via the sine table */
      ph = innerPhase[k];
      x1 += fastSin(t * 0.9 + ph) * 0.03;
      y1 += fastSin(t * 1.1 + ph * 1.7) * 0.03;
      /* mouse repulsion: distance-squared pre-check, sqrt only when close */
      if (hasMouse) {
        dx = x1 - mouseLocal.x; dy = y1 - mouseLocal.y; dz = z2 - mouseLocal.z;
        d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < 6.25 && d2 > 1e-6) {
          d = Math.sqrt(d2);
          f = (1 - d / 2.5) * 1.2 / d;
          x1 += dx * f; y1 += dy * f; z2 += dz * f;
        }
      }
      arr[k * 3] = x1; arr[k * 3 + 1] = y1; arr[k * 3 + 2] = z2;
    }
    innerGeo.attributes.position.needsUpdate = true;
    outer.rotation.y = spin;
  }

  /* ---- frame loop ---- */
  var clock = new THREE.Clock();
  var running = false, raf = 0, visible = true;
  function frame() {
    raf = requestAnimationFrame(frame);
    var dt = Math.min(clock.getDelta(), 0.05);
    var t = clock.elapsedTime;
    if (scrollDirty) { scrollDirty = false; readScroll(); }
    var kWarp = 1 - Math.exp(-5.4 * dt);
    var kSeam = 1 - Math.exp(-4.6 * dt);
    var kMix = 1 - Math.exp(-6.2 * dt);
    warp += (raw - warp) * kWarp;
    if (Math.abs(raw - warp) < 0.0005) warp = raw;   /* snap: DEPTH must reach 100.00% */
    var seamTarget = smoothstep(0.6, 1, raw);
    seam += (seamTarget - seam) * kSeam;
    if (Math.abs(seamTarget - seam) < 0.0005) seam = seamTarget;
    mix += (seam - mix) * kMix;
    if (Math.abs(seam - mix) < 0.0005) mix = seam;
    if (Math.abs(warp - lastWarp) >= 0.0004) { lastWarp = warp; applyWarp(); }
    if (Math.abs(seam - lastSeam) >= 0.0015) { lastSeam = seam; applySeam(); }
    /* decelerating drift (from `mix`) kills the warp's abrupt stop */
    camera.position.x = mix * 0.6;
    camera.position.y = mix * 0.35;
    camera.lookAt(0, 0, 0);
    if (tide) {
      var tq = Math.round(mix * 200) / 200;
      if (tq !== lastTideQ) { lastTideQ = tq; tide.style.opacity = tq.toFixed(3); }
    }
    updateParticles(t, dt, seam);
    updateClock();
    composer.render();
  }
  function start() {
    if (running || reduced) return;
    running = true;
    clock.start();
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    if (!running) return;
    running = false;
    cancelAnimationFrame(raf);
  }

  size();
  readScroll();
  if (reduced) {
    applyWarp(); applySeam(); updateClock();
    updateParticles(0, 0, 0);
    composer.render();   /* one still frame, no loop */
  } else if ('IntersectionObserver' in win) {
    new win.IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) start(); else stop();
    }, { threshold: 0 }).observe(hero);
  } else {
    start();
  }
  canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); stop(); }, false);
  canvas.addEventListener('webglcontextrestored', function () { size(); if (!reduced && visible) start(); }, false);
})();
