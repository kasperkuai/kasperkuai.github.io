/* KASPER® — WebGL engine
   Shared runtime for every real-time scene on the site: one renderer, one rAF
   loop, pointer smoothing, adaptive pixel ratio, visibility pausing and a
   disposal registry so repeated navigation does not leak GPU memory. */

export var THREE_URL = 'three';

export function hasWebGL() {
  try {
    var c = document.createElement('canvas');
    var gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return false;
    var lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
    return true;
  } catch (e) { return false; }
}

export var TIER = {
  high: { dpr: 1.7, particles: 9000, knot: [220, 40], label: 'high' },
  mid: { dpr: 1.45, particles: 4200, knot: [160, 30], label: 'mid' },
  low: { dpr: 1.15, particles: 1600, knot: [110, 22], label: 'low' }
};

export function pickTier() {
  var w = window.innerWidth;
  var cores = navigator.hardwareConcurrency || 4;
  var coarse = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  if (w < 700 || cores <= 2) return 'low';
  if (coarse || cores <= 4 || w < 1200) return 'mid';
  return 'high';
}

/* Loads three lazily. Returns null instead of throwing when the CDN is blocked,
   so callers can fall back to the static poster. */
export async function loadThree() {
  try {
    var m = await import(/* @vite-ignore */ THREE_URL);
    return m;
  } catch (e) { return null; }
}

export function boot(THREE, canvas, opts) {
  opts = opts || {};
  var tierName = opts.tier || pickTier();
  var tier = TIER[tierName] || TIER.mid;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: tierName !== 'low',
      alpha: true,
      powerPreference: 'high-performance',
      stencil: false,
      depth: true
    });
  } catch (e) { return null; }
  if (!renderer.getContext()) return null;

  var capDpr = Math.min(window.devicePixelRatio || 1, tier.dpr);
  var dpr = capDpr;
  renderer.setPixelRatio(dpr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = opts.exposure == null ? 1.15 : opts.exposure;

  var host = canvas.parentNode || canvas;
  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(opts.fov || 42, 1, 0.1, 200);
  camera.position.set(0, 0, 7.6);

  var clock = new THREE.Clock();
  var view = camera;
  var frames = [];        /* callbacks: (dt, elapsed) => void */
  var disposables = [];   /* three objects or custom { dispose } */
  var listeners = [];

  /* ---------- pointer ---------- */
  var pointer = {
    /* normalized device coords, -1..1 */
    x: 0, y: 0,
    /* smoothed */
    sx: 0, sy: 0,
    /* per-frame delta of the smoothed value */
    dx: 0, dy: 0,
    /* pointer in css pixels over the canvas */
    cx: 0, cy: 0,
    down: false,
    inside: false,
    /* raycast helper */
    ndc: new THREE.Vector2(0, 0)
  };

  function setPointer(clientX, clientY) {
    var r = canvas.getBoundingClientRect();
    pointer.cx = clientX - r.left;
    pointer.cy = clientY - r.top;
    pointer.x = (pointer.cx / Math.max(1, r.width)) * 2 - 1;
    pointer.y = -((pointer.cy / Math.max(1, r.height)) * 2 - 1);
    pointer.ndc.set(pointer.x, pointer.y);
    pointer.inside = pointer.cx >= 0 && pointer.cy >= 0 && pointer.cx <= r.width && pointer.cy <= r.height;
  }

  function onMove(e) { setPointer(e.clientX, e.clientY); }
  function onDown(e) { pointer.down = true; setPointer(e.clientX, e.clientY); }
  function onUp() { pointer.down = false; }
  function onLeave() { pointer.inside = false; }

  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerdown', onDown, { passive: true });
  window.addEventListener('pointerup', onUp, { passive: true });
  window.addEventListener('pointercancel', onUp, { passive: true });
  document.addEventListener('pointerleave', onLeave, { passive: true });
  listeners.push(['pointermove', onMove], ['pointerdown', onDown], ['pointerup', onUp]);

  /* ---------- size ---------- */
  var size = { w: 1, h: 1 };
  function resize() {
    var w = host.clientWidth || window.innerWidth;
    var h = host.clientHeight || window.innerHeight;
    if (!w || !h) return;
    size.w = w; size.h = h;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    resizeHandlers.forEach(function (fn) { fn(w, h); });
  }
  var resizeHandlers = [];
  resize();

  var ro = null;
  if ('ResizeObserver' in window) {
    ro = new ResizeObserver(function () { resize(); });
    ro.observe(host);
  }
  var onWinResize = function () { resize(); };
  window.addEventListener('resize', onWinResize, { passive: true });

  /* ---------- visibility ---------- */
  var inView = true;
  var io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(function (en) {
      for (var i = 0; i < en.length; i++) if (en[i].target === canvas) inView = en[i].isIntersecting;
    }, { rootMargin: '80px' });
    io.observe(canvas);
  }

  /* ---------- adaptive resolution ---------- */
  var ema = 16, good = 0, bad = 0, lastAdjust = 0, fCount = 0;
  var stats = { fps: 60, frames: 0, tier: tierName, dpr: dpr, scaled: 0 };

  function adapt(dt) {
    var ms = dt * 1000;
    ema = ema * 0.92 + ms * 0.08;
    fCount++;
    if (fCount < 30) return;
    if (ema > 26 && dpr > 0.8) {
      bad++; good = 0;
      if (bad > 45 && fCount - lastAdjust > 60) {
        dpr = Math.max(0.8, dpr * 0.82); bad = 0; lastAdjust = fCount; stats.scaled--;
        renderer.setPixelRatio(dpr); renderer.setSize(size.w, size.h, false);
      }
    } else if (ema < 13 && dpr < capDpr) {
      good++; bad = 0;
      if (good > 150 && fCount - lastAdjust > 180) {
        dpr = Math.min(capDpr, dpr * 1.1); good = 0; lastAdjust = fCount; stats.scaled++;
        renderer.setPixelRatio(dpr); renderer.setSize(size.w, size.h, false);
      }
    } else { bad = 0; good = 0; }
    stats.dpr = dpr;
  }

  /* ---------- loop ---------- */
  var running = true;
  var raf = 0;
  var fpsAcc = 0, fpsN = 0;

  function tick() {
    raf = requestAnimationFrame(tick);
    if (!running) return;
    if (document.hidden || !inView) { clock.getDelta(); return; }

    var dt = Math.min(clock.getDelta(), 0.064);
    var t = clock.elapsedTime;

    var k = 1 - Math.pow(0.0015, dt);
    var px = pointer.sx, py = pointer.sy;
    pointer.sx += (pointer.x - pointer.sx) * k;
    pointer.sy += (pointer.y - pointer.sy) * k;
    pointer.dx = pointer.sx - px;
    pointer.dy = pointer.sy - py;

    for (var i = 0; i < frames.length; i++) frames[i](dt, t);
    renderer.render(scene, view);

    adapt(dt);
    fpsAcc += dt; fpsN++;
    if (fpsAcc >= 0.5) { stats.fps = Math.round(fpsN / fpsAcc); stats.frames = fCount; fpsAcc = 0; fpsN = 0; }
  }

  var api = {
    THREE: THREE, renderer: renderer, scene: scene, camera: camera,
    pointer: pointer, size: size, stats: stats, tier: tier, tierName: tierName,
    reduced: reduced,
    onFrame: function (fn) { frames.push(fn); return api; },
    setCamera: function (c) { view = c; return api; },
    onResize: function (fn) { resizeHandlers.push(fn); return api; },
    track: function (obj) { if (obj) disposables.push(obj); return obj; },
    start: function () {
      if (reduced) { resize(); renderer.render(scene, view); return api; }
      if (!raf) { clock.start(); raf = requestAnimationFrame(tick); }
      return api;
    },
    pause: function (v) { running = !v; return api; },
    dispose: function () {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      if (ro) ro.disconnect();
      if (io) io.disconnect();
      window.removeEventListener('resize', onWinResize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      document.removeEventListener('pointerleave', onLeave);
      scene.traverse(function (o) {
        if (o.geometry) o.geometry.dispose();
        var m = o.material;
        if (!m) return;
        var list = Array.isArray(m) ? m : [m];
        list.forEach(function (mm) {
          Object.keys(mm).forEach(function (key) {
            var v = mm[key];
            if (v && v.isTexture) v.dispose();
          });
          if (mm.uniforms) {
            Object.keys(mm.uniforms).forEach(function (key) {
              var u = mm.uniforms[key] && mm.uniforms[key].value;
              if (u && u.isTexture) u.dispose();
            });
          }
          mm.dispose();
        });
      });
      disposables.forEach(function (d) { if (d && d.dispose) d.dispose(); });
      disposables.length = 0;
      frames.length = 0;
      renderer.dispose();
      renderer.forceContextLoss && renderer.forceContextLoss();
    }
  };

  return api;
}

/* Builds the studio environment used for chrome: a dark room with a handful of
   hard light panels. This is what produces the streaks in the reflections —
   an equirect HDR gives a much softer, more "product render" look. */
export function studioEnvironment(THREE, renderer, tint) {
  var es = new THREE.Scene();
  es.background = new THREE.Color(0x15171a);
  var plane = new THREE.PlaneGeometry(1, 1);
  var panels = [
    { p: [0.4, 3.4, -3.2], s: [7.5, 3.2], c: 0xffffff, i: 7.0 },
    { p: [-3.6, 1.2, 1.6], s: [3.6, 6.0], c: 0xf4f6ff, i: 4.2 },
    { p: [3.8, 0.4, -0.6], s: [2.4, 5.0], c: tint || 0xc7ff4d, i: 2.6 },
    { p: [0.0, -3.0, 1.2], s: [8.0, 2.4], c: 0xbfc4c9, i: 1.5 },
    { p: [-1.2, 2.4, 3.0], s: [2.0, 2.0], c: 0xffffff, i: 5.0 },
    { p: [2.2, -1.6, 2.4], s: [1.6, 3.2], c: 0xffffff, i: 3.4 },
    { p: [-2.6, -0.6, -2.4], s: [3.0, 1.4], c: 0xdfe6ff, i: 2.2 }
  ];
  panels.forEach(function (o) {
    var m = new THREE.Mesh(plane, new THREE.MeshBasicMaterial({
      color: new THREE.Color(o.c).multiplyScalar(o.i), side: THREE.DoubleSide
    }));
    m.position.set(o.p[0], o.p[1], o.p[2]);
    m.scale.set(o.s[0], o.s[1], 1);
    m.lookAt(0, 0, 0);
    es.add(m);
  });
  var pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  var rt = pmrem.fromScene(es, 0.006);
  pmrem.dispose();
  es.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
  return rt;
}
