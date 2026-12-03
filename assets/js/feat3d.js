/* ==========================================================================
   FEAT 3D — the Featured Experiment is a real-time 3D sculpture, not a
   photograph. The model is IRIDESCENT FORM (assets/js/iridescent-form.js):
   two intertwined parametric surfaces — a twisted Möbius ribbon and a
   coil wound around it, threading the central hole. Both are swept
   BufferGeometry solids with analytic normals, centred on the origin.

   GEOMETRY FIRST: the material here is deliberately plain — two flat
   neutral greys, just enough apart to tell the surfaces apart — so the
   form can be judged on its own. No iridescence, no chrome, no
   choreographed animation yet; that is the next step, once the geometry
   is approved. The sculpture turns slowly (right-to-left, as before)
   only so it can be seen from all sides.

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
    if (!win.IridescentForm) return; /* geometry module missing: keep the photo */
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

    /* ---- IRIDESCENT FORM: Möbius band + wrap coil --------------------
       Geometry is origin-centred; the group offset (x = 0.85) is only
       the section's composition (title left, sculpture right). */
    var form = win.IridescentForm.buildForm();
    /* plain neutral materials on purpose — geometry review, not the
       final iridescent finish. Two close greys, just enough apart to
       read the two surfaces. */
    var bandMat = new THREE.MeshStandardMaterial({
      color: 0xe9e7e2, roughness: 0.55, metalness: 0.08,
      side: THREE.DoubleSide, envMapIntensity: 0.35
    });
    var wrapMat = new THREE.MeshStandardMaterial({
      color: 0xdde3e6, roughness: 0.55, metalness: 0.08,
      side: THREE.DoubleSide, envMapIntensity: 0.35
    });
    var group = new THREE.Group();
    group.add(new THREE.Mesh(win.IridescentForm.toGeometry(THREE, form.band), bandMat));
    group.add(new THREE.Mesh(win.IridescentForm.toGeometry(THREE, form.wrap), wrapMat));
    group.position.set(0.85, 0, 0);
    scene.add(group);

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
      /* slow turntable, right-to-left — presentation only, so the
         form can be seen from all sides while the geometry is reviewed */
      group.rotation.y -= dt * 0.25;
      group.position.y = Math.sin(t * 0.5) * 0.05;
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
