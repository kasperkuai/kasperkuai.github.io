/* KASPER® — hero point-cloud dome.
   Keita-style background: thousands of tiny particles forming a slowly
   turning sphere/dome behind the cover. Restrained by design — no mouse
   interaction, no parallax; the cloud turns on its own time. If Three.js
   fails to load, the hero simply keeps its 2D mote. */
(function () {
  'use strict';
  var doc = document, win = window;

  function ready(fn) {
    if (doc.readyState !== 'loading') fn();
    else doc.addEventListener('DOMContentLoaded', fn);
  }

  ready(function () {
    var canvas = doc.querySelector('[data-hero-sphere]');
    if (!canvas) return;
    if (!win.THREE) return; // three.min.js is deferred before this script
    var THREE = win.THREE;
    var hero = canvas.closest('.hero') || canvas.parentElement;
    var reduced = win.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch (e) { return; }
    renderer.setPixelRatio(Math.min(win.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x000000, 0);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.set(0, 0.4, 6.2);

    // --- the cloud: ~4200 points on a jittered shell, slightly flattened
    var N = 4200, pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
    var white = new THREE.Color(0xd8dde2), acid = new THREE.Color(0xc7ff4d), c = new THREE.Color();
    var i, r, theta, phi, v = new THREE.Vector3(), shade;
    for (i = 0; i < N; i++) {
      // fibonacci sphere for even coverage, then radial jitter
      phi = Math.acos(1 - 2 * (i + 0.5) / N);
      theta = Math.PI * (1 + Math.sqrt(5)) * i;
      r = 2.6 + (Math.random() - 0.5) * 0.7;
      v.setFromSphericalCoords(r, phi, theta);
      v.y *= 0.72; // dome, not a ball
      pos[i * 3] = v.x; pos[i * 3 + 1] = v.y; pos[i * 3 + 2] = v.z;
      c.copy(Math.random() < 0.12 ? acid : white);
      shade = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(phi * 2 + theta));
      col[i * 3] = c.r * shade; col[i * 3 + 1] = c.g * shade; col[i * 3 + 2] = c.b * shade;
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    var mat = new THREE.PointsMaterial({
      size: 0.035, sizeAttenuation: true, vertexColors: true,
      transparent: true, opacity: 0.6, depthWrite: false
    });
    var cloud = new THREE.Points(geo, mat);
    cloud.rotation.x = 0.35;
    cloud.position.x = 1.3; // densest part sits right, behind the mote
    scene.add(cloud);

    function size() {
      var w = hero.clientWidth, h = hero.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    size();
    if (win.ResizeObserver) new win.ResizeObserver(size).observe(hero);
    else win.addEventListener('resize', size);

    var clock = new THREE.Clock();
    var running = false, raf = 0;
    function frame() {
      raf = requestAnimationFrame(frame);
      var dt = Math.min(clock.getDelta(), 0.05);
      var t = clock.elapsedTime;
      cloud.rotation.y += dt * 0.03;
      cloud.rotation.x = 0.35 + Math.sin(t * 0.05) * 0.05;
      renderer.render(scene, camera);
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
    canvas.classList.add('is-ready');
    if (reduced) {
      renderer.render(scene, camera); // one still frame, no loop
    } else if ('IntersectionObserver' in win) {
      new win.IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) start(); else stop();
      }, { threshold: 0 }).observe(hero);
    } else {
      start();
    }
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); stop(); }, false);
    canvas.addEventListener('webglcontextrestored', function () { size(); if (!reduced) start(); }, false);
  });
})();
