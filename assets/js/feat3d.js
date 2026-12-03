/* ==========================================================================
   FEAT 3D — the Featured Experiment is a real-time 3D chrome knot, not a
   photograph. A torus knot (the same topology as the sculpture in the old
   still) rendered with Three.js, metalness 1, lit by a procedural studio
   environment so the chrome has something to reflect. It turns
   right-to-left: rotation.y decreases, so the front of the knot travels
   toward the left, with a slow helical bob for the spiral read.
   The still image stays underneath as the fallback: it is only hidden
   after the first WebGL frame renders. No WebGL / no CDN / reduced
   motion -> the photograph stays and nothing breaks.
   ========================================================================== */
(function () {
  'use strict';
  var doc = document, win = window;

  var stage = doc.querySelector('[data-feat-stage]');
  var canvas = doc.querySelector('[data-feat-gl]');
  if (!stage || !canvas) return;

  var reduced = win.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var tries = 0;
  function boot() {
    if (win.THREE) { init(); return; }
    tries++;
    if (tries < 8) setTimeout(boot, 400); /* ~3.2s max; then the photo stays */
  }

  function init() {
    var THREE = win.THREE;
    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
    } catch (e) { return; /* keep the photograph */ }
    renderer.setPixelRatio(Math.min(win.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.outputEncoding = THREE.sRGBEncoding;

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0.1, 7.4);

    /* ---- the studio the chrome reflects: dark room, bright softboxes -- */
    var pmrem = new THREE.PMREMGenerator(renderer);
    var studio = new THREE.Scene();
    studio.background = new THREE.Color(0x050506);
    function softbox(w, h, x, y, z, color, intensity) {
      var m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity) })
      );
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      studio.add(m);
    }
    softbox(6, 2.2, -4, 3.5, 2, 0xffffff, 9);    /* key, top-left */
    softbox(5, 1.6, 4.5, 2.5, 1.5, 0xdfe8ff, 7); /* cool fill, right */
    softbox(7, 1.2, 0, -3.5, 2.5, 0xfff2dd, 4);  /* warm floor bounce */
    softbox(0.5, 4, -4.5, 0, 1, 0xc7ff4d, 5);    /* acid edge, brand green */
    softbox(3, 3, 0, 0, -4, 0xffffff, 2.5);      /* back wall glow */
    scene.environment = pmrem.fromScene(studio, 0.04).texture;

    var key = new THREE.DirectionalLight(0xffffff, 1.1);
    key.position.set(-4, 5, 6);
    scene.add(key);
    var rim = new THREE.PointLight(0xc7ff4d, 9, 14);
    rim.position.set(-3.4, -2.2, 2.4);
    scene.add(rim);
    scene.add(new THREE.AmbientLight(0xffffff, 0.12));

    /* ---- the knot: chrome ribbon, same topology as the sculpture ------ */
    var knot = new THREE.Mesh(
      new THREE.TorusKnotGeometry(1.02, 0.33, 340, 48, 2, 3),
      new THREE.MeshPhysicalMaterial({
        color: 0xf2f2f2,
        metalness: 1,
        roughness: 0.09,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        envMapIntensity: 1.25
      })
    );
    knot.position.set(0.85, 0, 0);
    knot.rotation.x = 0.35;
    scene.add(knot);

    /* a thin solid chrome hoop, tilted, counter-rotating — the spiral's
       second voice. It is geometry in the scene, not a DOM decoration. */
    var hoop = new THREE.Mesh(
      new THREE.TorusGeometry(1.95, 0.022, 16, 160),
      new THREE.MeshStandardMaterial({
        color: 0x9aa0a8, metalness: 1, roughness: 0.22, envMapIntensity: 1
      })
    );
    hoop.position.set(0.85, 0, -0.4);
    hoop.rotation.set(1.15, 0.2, 0);
    scene.add(hoop);

    function resize() {
      var w = stage.clientWidth, h = stage.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    if ('ResizeObserver' in win) new ResizeObserver(resize).observe(stage);
    win.addEventListener('resize', resize);

    var clock = new THREE.Clock();
    var shown = false;
    var visible = true;
    var raf = null;

    function frame() {
      raf = null;
      var dt = Math.min(clock.getDelta(), 0.05);
      var t = clock.elapsedTime;
      /* right-to-left: rotation.y decreasing moves the front toward -x */
      knot.rotation.y -= dt * 0.32;
      knot.rotation.x = 0.35 + Math.sin(t * 0.3) * 0.08;
      knot.position.y = Math.sin(t * 0.5) * 0.06;
      hoop.rotation.y += dt * 0.14;
      hoop.rotation.x = 1.15 + Math.sin(t * 0.22) * 0.05;
      renderer.render(scene, camera);
      if (!shown) { shown = true; stage.classList.add('is-gl'); }
      if (visible && !reduced) raf = win.requestAnimationFrame(frame);
    }

    if (reduced) {
      /* one still frame: the model is present, it just does not turn */
      renderer.render(scene, camera);
      stage.classList.add('is-gl');
      return;
    }

    if ('IntersectionObserver' in win) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible && raf === null) {
          clock.getDelta();
          raf = win.requestAnimationFrame(frame);
        }
      }, { threshold: 0.05 }).observe(stage);
    }
    raf = win.requestAnimationFrame(frame);
  }

  boot();
})();
