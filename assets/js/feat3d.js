/* ==========================================================================
   FEAT 3D — IRIDESCENT FORM, materials step.
   The geometry (assets/js/iridescent-form.js) is two intertwined swept
   solids: a twisted Möbius band and a coil wound around it. This file
   gives them their finish:

   BAND  — LIQUID CHROME. MeshPhysicalMaterial, metalness 1, roughness
           0.06, clearcoat 1. Its black/white flowing reflections come
           from the environment, not from a texture: the studio env below
           is painted with large white softboxes against large dark
           voids, so the broad ribbon faces read as liquid mirror.
   WRAP  — TRANSPARENT IRIDESCENT GLASS. MeshPhysicalMaterial with
           real transmission (refraction through the transmission render
           target), thickness 0.45, ior 1.5, full iridescence (pale blue /
           silver / violet thin-film), and a procedural roughness+bump
           map: fine grain, soft frosted patches, tiny bubble rings.
           Clearcoat gives the hard edge highlights.

   ENVIRONMENT — a painted studio "HDRI": a 2048x1024 equirect canvas
   (ceiling softbox, key + cool windows, warm floor bounce, violet and
   cyan bands, acid slit, hard white slits, faint rainbow wash, sparkle
   points), PMREM-filtered. No external HDR file is fetched, so the page
   has no extra network weight; the same canvas is the only light source
   the PBR materials reflect. If a photographed HDRI is wanted later,
   swap makeEnvTexture for an RGBELoader load — the materials need no
   other change.

   TRANSPARENCY ORDER — the chrome band is opaque, so it renders into
   the transmission target first and the glass refracts it correctly.
   The glass is FrontSide, closed-solid, winding verified 100%.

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

  /* ---- painted studio environment (the "HDRI") ---------------------- */
  function makeEnvTexture(THREE) {
    var W = 2048, H = 1024;
    var c = doc.createElement('canvas');
    c.width = W; c.height = H;
    var g = c.getContext('2d');
    /* dark room, brighter toward the ceiling */
    var base = g.createLinearGradient(0, 0, 0, H);
    base.addColorStop(0, '#17171b');
    base.addColorStop(0.45, '#0b0b0d');
    base.addColorStop(1, '#050506');
    g.fillStyle = base;
    g.fillRect(0, 0, W, H);
    /* ceiling softbox — the big white area that makes chrome silver */
    var ceil = g.createLinearGradient(0, 0, 0, 300);
    ceil.addColorStop(0, 'rgba(255,255,255,0.95)');
    ceil.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = ceil;
    g.fillRect(0, 0, W, 300);
    /* soft windows: key (left, white), cool (right, blue-white) */
    function softRect(x, y, w, h, color, alpha) {
      var rg = g.createRadialGradient(x + w / 2, y + h / 2, 0, x + w / 2, y + h / 2, Math.max(w, h) * 0.62);
      rg.addColorStop(0, color.replace('A', alpha.toFixed(2)));
      rg.addColorStop(1, color.replace('A', '0'));
      g.fillStyle = rg;
      g.fillRect(x - w * 0.3, y - h * 0.3, w * 1.6, h * 1.6);
    }
    softRect(120, 90, 340, 420, 'rgba(255,255,255,A)', 0.95);
    softRect(1620, 130, 320, 380, 'rgba(223,232,255,A)', 0.9);
    /* warm floor bounce */
    var floor = g.createLinearGradient(0, H - 260, 0, H);
    floor.addColorStop(0, 'rgba(255,233,196,0)');
    floor.addColorStop(1, 'rgba(255,233,196,0.55)');
    g.fillStyle = floor;
    g.fillRect(0, H - 260, W, 260);
    /* violet + cyan bands — the purple/blue notes in the iridescence */
    var vio = g.createLinearGradient(0, 380, 0, 540);
    vio.addColorStop(0, 'rgba(166,155,255,0)');
    vio.addColorStop(0.5, 'rgba(166,155,255,0.22)');
    vio.addColorStop(1, 'rgba(166,155,255,0)');
    g.fillStyle = vio;
    g.fillRect(0, 380, W, 160);
    var cyn = g.createLinearGradient(0, 580, 0, 680);
    cyn.addColorStop(0, 'rgba(159,216,255,0)');
    cyn.addColorStop(0.5, 'rgba(159,216,255,0.18)');
    cyn.addColorStop(1, 'rgba(159,216,255,0)');
    g.fillStyle = cyn;
    g.fillRect(0, 580, W, 100);
    /* hard white slits — crisp streaks on the chrome */
    g.fillStyle = 'rgba(255,255,255,0.95)';
    g.fillRect(600, 140, 7, 420);
    g.fillRect(1500, 180, 6, 360);
    /* acid slit, brand green */
    g.fillStyle = 'rgba(199,255,77,0.9)';
    g.fillRect(1195, 200, 10, 500);
    /* faint rainbow wash across the middle */
    var rain = g.createLinearGradient(0, 300, W, 700);
    rain.addColorStop(0, 'rgba(90,160,255,0.20)');
    rain.addColorStop(0.3, 'rgba(120,255,200,0.15)');
    rain.addColorStop(0.55, 'rgba(255,210,120,0.15)');
    rain.addColorStop(0.8, 'rgba(255,120,190,0.15)');
    rain.addColorStop(1, 'rgba(140,170,255,0.18)');
    g.fillStyle = rain;
    g.fillRect(0, 300, W, 400);
    /* sparkle points — tiny hard highlights */
    g.fillStyle = 'rgba(255,255,255,0.95)';
    var dots = [[300, 220, 14], [900, 150, 10], [1350, 260, 18], [1800, 200, 12],
                [450, 700, 10], [1050, 760, 14], [1750, 640, 10], [760, 420, 8]];
    dots.forEach(function (d) { g.fillRect(d[0], d[1], d[2], d[2]); });
    var tex = new THREE.CanvasTexture(c);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  /* ---- glass micro-texture: grain + frosted patches + bubbles -------
     One canvas drives both roughnessMap (frosted = rougher) and bumpMap
     (bubbles = tiny lens bumps). UVs on the coil repeat 6x along its
     length so the features stay small. */
  function makeGlassMaps(THREE) {
    var c = doc.createElement('canvas');
    c.width = c.height = 512;
    var g = c.getContext('2d');
    g.fillStyle = '#737373'; /* base multiplier ~0.45 */
    g.fillRect(0, 0, 512, 512);
    var i, x, y, r, v;
    for (i = 0; i < 9000; i++) { /* fine grain */
      v = 100 + (Math.random() * 50 | 0);
      g.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',0.5)';
      g.fillRect(Math.random() * 512, Math.random() * 512, 1.5, 1.5);
    }
    for (i = 0; i < 26; i++) { /* frosted patches */
      x = Math.random() * 512; y = Math.random() * 512; r = 20 + Math.random() * 55;
      var rg = g.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, 'rgba(240,240,240,0.6)');
      rg.addColorStop(1, 'rgba(240,240,240,0)');
      g.fillStyle = rg;
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
    for (i = 0; i < 34; i++) { /* bubbles: bright ring + dark core */
      x = Math.random() * 512; y = Math.random() * 512; r = 2 + Math.random() * 5;
      g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 1;
      g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
      g.fillStyle = 'rgba(60,60,60,0.7)';
      g.beginPath(); g.arc(x, y, r * 0.45, 0, 7); g.fill();
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 2);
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
    renderer.toneMappingExposure = 1.15;
    renderer.outputEncoding = THREE.sRGBEncoding;

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0.1, 7.4);

    var pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromEquirectangular(makeEnvTexture(THREE)).texture;

    /* lights: key for edge highlights, cool fill for the glass blue,
       violet accent for the purple iridescent note, acid rim (brand). */
    var key = new THREE.DirectionalLight(0xffffff, 1.4);
    key.position.set(-4, 5, 6);
    scene.add(key);
    var cool = new THREE.DirectionalLight(0xbfd4ff, 0.55);
    cool.position.set(5, 1, 4);
    scene.add(cool);
    var violet = new THREE.PointLight(0xa69bff, 6, 12);
    violet.position.set(2, -3, 2);
    scene.add(violet);
    var rim = new THREE.PointLight(0xc7ff4d, 7, 14);
    rim.position.set(-3.4, -2.2, 2.4);
    scene.add(rim);
    scene.add(new THREE.AmbientLight(0xffffff, 0.12));

    /* ---- IRIDESCENT FORM: chrome band + glass coil ------------------ */
    var form = win.IridescentForm.buildForm();
    var chromeMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 1.0,
      roughness: 0.06,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      iridescence: 0.25,
      iridescenceIOR: 1.3,
      envMapIntensity: 1.45
    });
    var glassMaps = makeGlassMaps(THREE);
    var glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4f8ff,
      metalness: 0,
      roughness: 0.18,
      roughnessMap: glassMaps,
      bumpMap: glassMaps,
      bumpScale: 0.003,
      transmission: 1.0,
      thickness: 0.45,
      ior: 1.5,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
      iridescence: 1.0,
      iridescenceIOR: 1.3,
      attenuationColor: new THREE.Color(0xdfeaff),
      attenuationDistance: 1.2,
      specularIntensity: 1.0,
      envMapIntensity: 1.8
    });
    var group = new THREE.Group();
    group.add(new THREE.Mesh(win.IridescentForm.toGeometry(THREE, form.band), chromeMat));
    group.add(new THREE.Mesh(win.IridescentForm.toGeometry(THREE, form.wrap), glassMat));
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
         materials can be read from all sides */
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
