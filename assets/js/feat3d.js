/* ==========================================================================
   FEAT 3D — the Featured Experiment is a real-time 3D chrome knot, not a
   photograph. A torus knot (the same topology as the sculpture in the old
   still) rendered with Three.js. It turns right-to-left: rotation.y
   decreases, so the front of the knot travels toward the left, with a
   slow helical bob for the spiral read.

   MATERIAL — three materials, strictly following the reference still:
   (1) liquid chrome knot — metalness 1, roughness 0.045, clearcoat,
       a touch of iridescence for the faint rainbow the reference has;
   (2) frosted-glass hoop — transparent, iridescent, the rainbow ribbon;
   (3) thin ivory ring — matte ceramic, the milky core of the reference.
   The chrome only looks like chrome because of what it reflects, so the
   environment is a hand-painted high-contrast studio: near-black room,
   sharp white window strips, one warm floor bounce, one acid edge.
   Sharp strips in the env = sharp streaks on the metal. A flat grey
   env is what made the first version look cheap.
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

  /* ---- the studio the chrome reflects, painted on a canvas -------------
     Dark room, hard-edged bright windows. Soft, even light makes chrome
     look like grey plastic; hard strips make it look like liquid metal. */
  function makeEnvTexture(THREE) {
    var c = doc.createElement('canvas');
    c.width = 1024; c.height = 512;
    var g = c.getContext('2d');
    g.fillStyle = '#141416';
    g.fillRect(0, 0, 1024, 512);
    /* bright ceiling — the big soft white area that makes chrome silver
       instead of black; the hard strips below still give the streaks */
    var ceil = g.createLinearGradient(0, 0, 0, 220);
    ceil.addColorStop(0, 'rgba(255,255,255,0.55)');
    ceil.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = ceil;
    g.fillRect(0, 0, 1024, 220);
    /* a very faint rainbow wash across the middle — the source of the
       iridescent tints on the glass and the chrome's edge colours */
    var rain = g.createLinearGradient(0, 180, 1024, 330);
    rain.addColorStop(0, 'rgba(90,160,255,0.28)');
    rain.addColorStop(0.35, 'rgba(120,255,200,0.22)');
    rain.addColorStop(0.6, 'rgba(255,210,120,0.22)');
    rain.addColorStop(0.85, 'rgba(255,120,190,0.20)');
    rain.addColorStop(1, 'rgba(140,170,255,0.25)');
    g.fillStyle = rain;
    g.fillRect(0, 180, 1024, 150);
    /* hard window strips */
    function strip(x, y, w, h, color, alpha) {
      g.globalAlpha = alpha;
      g.fillStyle = color;
      g.fillRect(x, y, w, h);
    }
    strip(90, 40, 260, 90, '#ffffff', 1);      /* key window, top-left */
    strip(700, 60, 200, 70, '#e8f0ff', 0.95);  /* cool window, right */
    strip(330, 380, 360, 60, '#ffe9c4', 0.8);  /* warm floor bounce */
    strip(60, 200, 14, 130, '#c7ff4d', 0.9);   /* acid edge, brand green */
    strip(950, 180, 12, 110, '#ffffff', 0.85); /* rim slit */
    g.globalAlpha = 1;
    var tex = new THREE.CanvasTexture(c);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function init() {
    var THREE = win.THREE;
    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
    } catch (e) { return; /* keep the photograph */ }
    renderer.setPixelRatio(Math.min(win.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.outputEncoding = THREE.sRGBEncoding;

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0.1, 7.4);

    var pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromEquirectangular(makeEnvTexture(THREE)).texture;

    var key = new THREE.DirectionalLight(0xffffff, 1.1);
    key.position.set(-4, 5, 6);
    scene.add(key);
    var rim = new THREE.PointLight(0xc7ff4d, 9, 14);
    rim.position.set(-3.4, -2.2, 2.4);
    scene.add(rim);
    scene.add(new THREE.AmbientLight(0xffffff, 0.12));

    /* ---- (1) liquid chrome knot --------------------------------------- */
    var knot = new THREE.Mesh(
      new THREE.TorusKnotGeometry(1.02, 0.33, 340, 48, 2, 3),
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        metalness: 1,
        roughness: 0.045,
        clearcoat: 1,
        clearcoatRoughness: 0.06,
        iridescence: 0.7,
        iridescenceIOR: 1.3,
        envMapIntensity: 1.5
      })
    );
    knot.position.set(0.85, 0, 0);
    knot.rotation.x = 0.35;
    scene.add(knot);

    /* ---- (2) frosted-glass hoop, the rainbow ribbon ------------------- */
    var hoop = new THREE.Mesh(
      new THREE.TorusGeometry(1.95, 0.09, 24, 160),
      new THREE.MeshPhysicalMaterial({
        color: 0xdfeef2,
        metalness: 0,
        roughness: 0.06,
        transparent: true,
        opacity: 0.38,
        side: THREE.DoubleSide,
        depthWrite: false,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        iridescence: 1,
        iridescenceIOR: 1.3,
        envMapIntensity: 3.0
      })
    );
    hoop.position.set(0.85, 0, -0.4);
    hoop.rotation.set(1.15, 0.2, 0);
    scene.add(hoop);

    /* ---- (3) thin ivory ring, the milky core -------------------------- */
    var ivory = new THREE.Mesh(
      new THREE.TorusGeometry(2.35, 0.03, 12, 180),
      new THREE.MeshStandardMaterial({
        color: 0xf4efe6, metalness: 0, roughness: 0.38, envMapIntensity: 0.7
      })
    );
    ivory.position.set(0.85, 0, -0.7);
    ivory.rotation.set(1.25, -0.15, 0);
    scene.add(ivory);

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
      ivory.rotation.y -= dt * 0.1;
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
