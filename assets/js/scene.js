/* KASPER® — hero scene
   Procedural chrome sculpture in Three.js. The rendered still underneath is the
   fallback: if the module or CDN is unavailable, nothing breaks. */
(async function () {
  'use strict';
  var canvas = document.querySelector('[data-scene]');
  if (!canvas) return;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;
  if (!('WebGLRenderingContext' in window)) return;
  // Below 768px we deliberately serve the still render instead of running WebGL:
  // reading comfort and battery take priority on phones.
  if (window.innerWidth < 768) return;

  var THREE, RoomEnvironment;
  try {
    THREE = await import('three');
    var env = await import('three/addons/environments/RoomEnvironment.js');
    RoomEnvironment = env.RoomEnvironment;
  } catch (e) {
    document.body.classList.add('no-3d');
    return;
  }

  var host = canvas.parentNode;
  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { return; }

  var DPR = Math.min(window.devicePixelRatio || 1, 1.6);
  renderer.setPixelRatio(DPR);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.28;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0, 7.6);

  // Custom studio environment: a dark room with a few bright panels. This is what
  // gives chrome its characteristic hard streaks instead of a flat grey sheen.
  function studioEnv() {
    var es = new THREE.Scene();
    es.background = new THREE.Color(0x15171a);
    var plane = new THREE.PlaneGeometry(1, 1);
    var panels = [
      { p: [0.4, 3.4, -3.2], s: [7.5, 3.2], c: 0xffffff, i: 7.0 },
      { p: [-3.6, 1.2, 1.6], s: [3.6, 6.0], c: 0xf4f6ff, i: 4.2 },
      { p: [3.8, 0.4, -0.6], s: [2.4, 5.0], c: 0xc7ff4d, i: 2.6 },
      { p: [0.0, -3.0, 1.2], s: [8.0, 2.4], c: 0xbfc4c9, i: 1.5 },
      { p: [-1.2, 2.4, 3.0], s: [2.0, 2.0], c: 0xffffff, i: 5.0 },
      { p: [2.2, -1.6, 2.4], s: [1.6, 3.2], c: 0xffffff, i: 3.4 },
      { p: [-2.6, -0.6, -2.4], s: [3.0, 1.4], c: 0xdfe6ff, i: 2.2 }
    ];
    panels.forEach(function (o) {
      var m = new THREE.Mesh(plane, new THREE.MeshBasicMaterial({ color: new THREE.Color(o.c).multiplyScalar(o.i), side: THREE.DoubleSide }));
      m.position.set(o.p[0], o.p[1], o.p[2]);
      m.scale.set(o.s[0], o.s[1], 1);
      m.lookAt(0, 0, 0);
      es.add(m);
    });
    return es;
  }

  var pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  var envRT = pmrem.fromScene(studioEnv(), 0.006);
  scene.environment = envRT.texture;

  var group = new THREE.Group();
  group.position.set(1.15, 0.05, 0);
  scene.add(group);

  var chrome = new THREE.MeshPhysicalMaterial({
    color: 0xf2f1ed,
    metalness: 1,
    roughness: 0.028,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.35,
  });

  var knot = new THREE.Mesh(new THREE.TorusKnotGeometry(1.02, 0.32, 180, 32, 2, 3), chrome);
  knot.rotation.set(0.5, 0.35, -0.16);
  knot.scale.setScalar(0.92);
  group.add(knot);

  var ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.78, 0.007, 10, 220),
    new THREE.MeshStandardMaterial({ color: 0xc7ff4d, emissive: 0x4a6a12, roughness: 0.35, metalness: 0.3, transparent: true, opacity: 0.6 })
  );
  ring.rotation.set(1.32, 0.12, 0.35);
  group.add(ring);

  var bead = new THREE.Mesh(new THREE.SphereGeometry(0.17, 48, 48), chrome);
  bead.position.set(1.72, -0.86, 0.42);
  group.add(bead);

  // particles
  var N = 420;
  var pos = new Float32Array(N * 3);
  for (var i = 0; i < N; i++) {
    var r = 2.2 + Math.random() * 2.6;
    var th = Math.random() * Math.PI * 2;
    var ph = Math.acos(2 * Math.random() - 1);
    pos[i * 3] = r * Math.sin(ph) * Math.cos(th) * 1.35;
    pos[i * 3 + 1] = r * Math.cos(ph) * 0.62;
    pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th) * 0.6 - 1.2;
  }
  var pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  var dust = new THREE.Points(pg, new THREE.PointsMaterial({
    color: 0xd8d9d8, size: 0.014, transparent: true, opacity: 0.5, sizeAttenuation: true, depthWrite: false
  }));
  scene.add(dust);

  var key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(4, 5, 6);
  scene.add(key);
  var fill = new THREE.DirectionalLight(0xdfe6ff, 0.7);
  fill.position.set(-5, 1, 4);
  scene.add(fill);
  var rim = new THREE.PointLight(0xffffff, 12, 14);
  rim.position.set(-3.2, -2.2, 2.6);
  scene.add(rim);
  var acid = new THREE.PointLight(0xc7ff4d, 9, 10);
  acid.position.set(-2.6, -1.2, 1.8);
  scene.add(acid);

  var mx = 0, my = 0, tx = 0, ty = 0, scrollN = 0;
  document.addEventListener('mousemove', function (e) {
    mx = (e.clientX / window.innerWidth) * 2 - 1;
    my = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  function resize() {
    var w = host.clientWidth || window.innerWidth;
    var h = host.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    group.position.x = w < 820 ? 0 : 1.15;
    group.position.y = w < 820 ? 0.85 : 0.05;
    camera.position.z = w < 820 ? 9.4 : 7.6;
  }
  resize();
  window.addEventListener('resize', resize);

  var visible = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(canvas);
  }

  var t0 = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible || document.hidden) return;
    var t = (now - t0) / 1000;

    tx += (mx - tx) * 0.045;
    ty += (my - ty) * 0.045;
    scrollN += (Math.min(1, window.scrollY / window.innerHeight) - scrollN) * 0.08;

    group.rotation.y = t * 0.11 + tx * 0.32;
    group.rotation.x = -0.12 + ty * 0.18 + scrollN * 0.3;
    var baseY = window.innerWidth < 820 ? 0.85 : 0.05;
    group.position.y = baseY + Math.sin(t * 0.5) * 0.045 - scrollN * 0.55;
    camera.position.z = (window.innerWidth < 820 ? 9.4 : 7.6) + scrollN * 1.6;
    camera.lookAt(0, 0, 0);

    dust.rotation.y = -t * 0.03 + tx * 0.08;
    dust.rotation.x = ty * 0.04;
    ring.rotation.z = 0.4 + t * 0.06;

    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
  document.body.classList.add('has-3d');

  window.addEventListener('pagehide', function () {
    renderer.dispose();
    pmrem.dispose();
  });
})();
