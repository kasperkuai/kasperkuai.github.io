/* HERO v7 — Event Horizon black hole.
   Ported from the approved preview (artifact hei-dong-yu-lan, build
   ef20e62a) and re-anchored to the live site. The preview is a ray-marched
   shader page, NOT the particle-disk draft quoted in the original proposal:
   porting the draft would regress the hole to particles, restore dead
   Pixabay audio and reintroduce Lenis/GSAP pinning.
   - three@0.160.0 through the site importmap (three/addons for the composer
     passes). No second Three.js copy; the feat section's 0.149 UMD is untouched.
   - The black hole is a full-screen ray-marched fragment shader (170-step
     Schwarzschild-approximation march, RIN 2.72 / ROUT 9.2, capture r<1.0,
     photon ring at minR 1.5, colour ramp hot-white -> amber -> brown,
     Doppler beam clamped 0.55-1.50, UnrealBloom 0.38/0.3/0.52), rendered to
     a low-resolution offscreen target (0.55x GPU, 0.32x software GL) and
     composited over a 1400-point starfield. All shader constants are
     preserved verbatim from the preview; only the fall driver changed.
   - NO scroll track, NO waterfall, NO camera fly-through driven by page
     scroll: the hero is a single viewport (100svh). A scroll-down gesture
     (wheel / touch swipe / ArrowDown / PageDown / Space / clicking the
     prompt) FALLS INTO the hole — the virtual camera dives from uCamZ 15.2
     to 2.8, the disk spins faster, the wordmark/HUD dissolve in sync, the
     frame fades to black past the horizon (uFade 0.78-1.0) — over 1.2s
     easeInOutCubic, then the page glides to #works, which emerges with a
     gentle fade + rise + scale. The wordmark, badge, slogan and HUD dissolve
     in sync with the fall, never in one frame.
   - The gesture is intercepted in the CAPTURE phase, so Lenis never sees
     the triggering wheel event and the page holds still while the fall
     plays. The settle glide reuses the site's own anchor path
     (atmosphere.js rides a #works click through Lenis, or native smooth
     scroll); a smooth-scroll fallback covers the case where that handler
     is absent. Upward input is never blocked — the page moves and the
     hole closes as the hero returns.
   - v7.1 scroll gating: while the hero is in view the page is LOCKED
     (body.hero-lock: overflow hidden + Lenis stopped, a separate class
     from the loader/menu .is-lock) — wheel, trackpad, touch, scrollbar
     drag and keyboard alike cannot scroll past the hero, so the fall is
     the ONLY way down. A scroll-position guard is the backstop: if the
     page ever leaves the hero zone without the fall having played, the
     fall is driven (down) or the lock re-engages (up). Touch decides on
     the first few px of movement (iOS starts native scrolling before a
     24px threshold), and the prompt sits in the wordmark flow so it can
     never cover the slogan.
   - The return from #works is the visible mirror of the fall, never a
     hard cut or a waterfall scroll: an up-gesture at the works boundary
     blacks the screen out under a veil, jumps to the top invisibly,
     then climbs out of the hole (fall 1 -> 0, ~1.0s easeInOutCubic) as
     the veil lifts in step — the hole visibly shrinks from full-screen
     black, the disk arcs reappear, the wordmark stretches back in with
     the blur lifting. Mid-fall up-gestures retarget the tween; up-
     gestures mid-glide cancel the glide and play the same reverse.
   - Scrolling back up climbs back out of the hole symmetrically (same
     easing, same duration family) as the hero returns; a fall in progress
     retargets instead of snapping, so the gesture can be reversed mid-flight.
   - Transition quality is the priority: every motion uses easeInOutCubic
     (never linear) — the fall is 1.2s, the climb back 1.0s, the glide 1.2s,
     the works emerge 1.2s. If in doubt, slower and smoother wins.
   - Audio is fully synthesized Web Audio (no files): a deep-space drone
     (55 / 82.41 / 110 / 164.81 Hz + brown noise, 0.07 Hz LFO) whose volume
     rises 0.3 -> 0.7 with the fall, plus a one-shot gravity sweep past
     50% of the fall. The toggle starts OFF — audio cannot autoplay.
   - The loader is the site's own loader (its 22% phase now reads
     INITIALIZING EVENT HORIZON); there is no second loader. The hero
     intro (2s easeOutCubic) starts when the loader lifts.
   - Smoothness fixes, preserved as a set: DPR cap 1.5 (1.25 under 768px),
     half-resolution bloom, low-res offscreen render, DOM writes only when
     a value actually changes, blur quantised to 0.5px.
   Reduced motion: one still frame, no loop, no interception — the works
   section stays reachable by a plain scroll (the prompt click jumps
   straight there). If WebGL fails, the module exits silently and the DOM
   wordmark + HUD stay readable on the dark hero field; scrolling is
   untouched. */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

(function () {
  'use strict';
  var doc = document, win = window;

  var canvas = doc.querySelector('[data-hero-blackhole]');
  var hero = doc.querySelector('[data-hero]');
  var pin = doc.querySelector('[data-hero-pin]');
  var word = doc.querySelector('[data-hero-word]');
  var hud = doc.querySelector('[data-hero-hud]');
  var hudTop = doc.querySelector('[data-hero-hudtop]');
  var scrollPrompt = doc.querySelector('[data-hero-scroll]');
  var gotoLink = doc.querySelector('[data-hero-goto]');
  var clockEl = doc.querySelector('[data-hero-clock]');
  var audioBtn = doc.querySelector('[data-hero-audio]');
  var audioLabel = doc.querySelector('[data-hero-audio-label]');
  var works = doc.getElementById('works');
  var veil = doc.querySelector('[data-hero-veil]');
  if (!canvas || !hero || !pin || !works) return;

  var reduced = win.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = win.matchMedia('(pointer: fine)').matches;
  var clamp = function (v, a, b) { return v < a ? a : (v > b ? b : v); };
  var clamp01 = function (v) { return clamp(v, 0, 1); };
  var smoothstep = function (a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  var easeInOutCubic = function (p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
  var easeOutCubic = function (p) { return 1 - Math.pow(1 - p, 3); };

  /* ---- loader gate: the fall only arms once the site loader lifts ---- */
  var loaderSheet = doc.querySelector('[data-loader]');
  var loaderDone = !loaderSheet || loaderSheet.classList.contains('is-done') || loaderSheet.hasAttribute('hidden');
  doc.addEventListener('kasper:loader-done', function () {
    loaderDone = true;
    startIntro();
  }, { once: true });
  /* safety: if the loader event never arrives, do not trap the hero forever */
  win.setTimeout(function () { if (!loaderDone) { loaderDone = true; startIntro(); } }, 9000);

  /* ---- renderer / scenes / cameras ---- */
  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  } catch (e) { return; }
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.setClearColor(0x000000, 1);

  /* software-GL degradation, same rule as the preview: SwiftShader /
     llvmpipe / ANGLE-Google renderers get the low-quality path */
  var gl = renderer.getContext();
  var software = false;
  try {
    var dbg = gl.getExtension('WEBGL_debug_renderer_info');
    var rend = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : '';
    software = /swiftshader|llvmpipe|angle\s*\(google/i.test(String(rend || ''));
  } catch (e) { software = false; }
  var BH_SCALE = software ? 0.32 : 0.55;
  var STEP_MUL = software ? 1.6 : 1.0;
  var STEP_LIMIT = software ? 100 : 170;

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(60, 1, 0.1, 500);
  camera.position.set(0, 0, 16.5);
  camera.lookAt(0, 0, 0);

  /* ---- radial soft-particle texture (64px, shared by the starfield) ---- */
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

  /* ---- the black hole: full-screen ray-marched shader quad ----
     Constants preserved verbatim from the preview (RIN 2.72, ROUT 9.2,
     capture r<1.0, photon ring minR 1.5, colour ramp, Doppler clamps,
     fbm parameters, bloom 0.38/0.3/0.52). The march is a
     Schwarzschild-inspired approximation, not a full GR integrator. */
  var bhUniforms = {
    uTime: { value: 0 },
    uCamZ: { value: 15.2 },
    uFade: { value: 0 },
    uCenter: { value: new THREE.Vector2(0, 0.23) },
    uPar: { value: new THREE.Vector2(0, 0) },
    uAspect: { value: 1 },
    uTanHalf: { value: Math.tan(27.5 * Math.PI / 180) },
    uStepMul: { value: STEP_MUL },
    uStepLimit: { value: STEP_LIMIT }
  };
  var bhVert = [
    'varying vec2 vUv;',
    'void main() {',
    '  vUv = uv;',
    '  gl_Position = vec4(position.xy, 0.0, 1.0);',
    '}'
  ].join('\n');
  var bhFrag = [
    'varying vec2 vUv;',
    'uniform float uTime;',
    'uniform float uCamZ;',
    'uniform float uFade;',
    'uniform vec2 uCenter;',
    'uniform vec2 uPar;',
    'uniform float uAspect;',
    'uniform float uTanHalf;',
    'uniform float uStepMul;',
    'uniform int uStepLimit;',
    'const float RIN = 2.72;',
    'const float ROUT = 9.2;',
    '',
    'float hash12(vec2 p) {',
    '  vec3 p3 = fract(vec3(p.xyx) * 0.1031);',
    '  p3 += dot(p3, p3.yzx + 33.33);',
    '  return fract((p3.x + p3.y) * p3.z);',
    '}',
    'float vnoise(vec2 p) {',
    '  vec2 i = floor(p);',
    '  vec2 f = fract(p);',
    '  vec2 u = f * f * (3.0 - 2.0 * f);',
    '  float a = hash12(i);',
    '  float b = hash12(i + vec2(1.0, 0.0));',
    '  float c = hash12(i + vec2(0.0, 1.0));',
    '  float d = hash12(i + vec2(1.0, 1.0));',
    '  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);',
    '}',
    'float fbm(vec2 p) {',
    '  float v = 0.0;',
    '  float amp = 0.55;',
    '  float f = 1.0;',
    '  for (int i = 0; i < 4; i++) {',
    '    v += amp * vnoise(p * f);',
    '    f *= 2.13;',
    '    amp *= 0.5;',
    '  }',
    '  return v;',
    '}',
    '',
    '/* The disk colour + alpha at a point q on the disk plane. rd is the',
    '   ray direction at the crossing (for Doppler beaming). */',
    'vec3 diskShade(vec3 q, vec3 rd, out float alpha) {',
    '  float r = length(q.xz);',
    '  float t = clamp((r - RIN) / (ROUT - RIN), 0.0, 1.0);',
    '  float ang = atan(q.z, q.x) - uTime * 2.4 * pow(RIN / r, 1.5);',
    '  vec2 sp = vec2(ang * (3.1 + r * 0.85), r * 3.4);',
    '  float n = fbm(sp + vec2(19.7, 7.3));',
    '  float n2 = fbm(sp * 1.7 + vec2(7.3, 19.7));',
    '  float edgeIn = smoothstep(RIN, RIN + 0.8, r);',
    '  float edgeOut = 1.0 - smoothstep(ROUT - 2.0, ROUT, r);',
    '  float dens = smoothstep(0.28, 0.88, n * 0.70 + n2 * 0.55);',
    '  alpha = dens * edgeIn * edgeOut * 0.97;',
    '  vec3 c = mix(vec3(1.18, 1.10, 0.98), vec3(0.92, 0.55, 0.24), smoothstep(0.02, 0.35, t));',
    '  c = mix(c, vec3(0.32, 0.19, 0.11), smoothstep(0.32, 0.95, t) * (0.45 + 0.65 * n2));',
    '  float bright = (0.30 + 1.25 * pow(RIN / r, 1.8)) * (0.35 + 0.65 * edgeIn) * (0.55 + 0.75 * n) * (0.78 + 0.45 * n2);',
    '  vec3 tang = vec3(-q.z, 0.0, q.x) / max(r, 0.001);',
    '  float dop = dot(tang, -rd);',
    '  float beam = clamp(1.0 + dop * 0.55, 0.55, 1.50);',
    '  c = mix(c, vec3(0.85, 0.94, 1.22), 0.35 * clamp(dop, 0.0, 1.0));',
    '  c = mix(c, vec3(1.22, 0.86, 0.64), 0.32 * clamp(-dop, 0.0, 1.0));',
    '  return c * bright * beam;',
    '}',
    '',
    'void main() {',
    '  vec2 ndc = vUv * 2.0 - 1.0;',
    '  vec2 uv = (ndc - uCenter) * vec2(uAspect, 1.0);',
    '  vec3 rd = normalize(vec3(uv.x * uTanHalf, uv.y * uTanHalf, -1.0));',
    '  vec3 ro = vec3(uPar.x, 1.15 + uPar.y, uCamZ);',
    '  /* Rz(0.05) * Rx(0.10) — the preview’s slight camera tilt */',
    '  float cx = cos(0.10), sx = sin(0.10);',
    '  ro = vec3(ro.x, ro.y * cx - ro.z * sx, ro.y * sx + ro.z * cx);',
    '  float cz = cos(0.05), sz = sin(0.05);',
    '  ro = vec3(ro.x * cz - ro.y * sz, ro.x * sz + ro.y * cz, ro.z);',
    '',
    '  vec3 h = cross(ro, rd);',
    '  float h2 = dot(h, h);',
    '  vec3 p = ro;',
    '  vec3 v = rd;',
    '  vec3 col = vec3(0.0);',
    '  vec3 front = vec3(0.0);',
    '  float glowA = 0.0;',
    '  float trans = 1.0;',
    '  float minR = 1e5;',
    '  bool captured = false;',
    '',
    '  for (int i = 0; i < 200; i++) {',
    '    if (i >= uStepLimit) break;',
    '    float r2 = dot(p, p);',
    '    float r = sqrt(r2);',
    '    minR = min(minR, r);',
    '    if (r < 1.0) { captured = true; break; }',
    '    if (r > 42.0 && i > 2) break;',
    '    float dt = max(clamp((r - 1.0) * 0.24, 0.015, 1.5) * uStepMul, 0.012);',
    '    vec3 acc = -1.5 * h2 * p / (r2 * r2 * r);',
    '    vec3 pNext = p + v * dt + acc * dt * dt * 0.5;',
    '    vec3 vNext = v + acc * dt;',
    '    /* disk-plane crossing between p and pNext */',
    '    if (p.y * pNext.y < 0.0) {',
    '      float tt = p.y / (p.y - pNext.y);',
    '      vec3 q = mix(p, pNext, tt);',
    '      float rq = length(q.xz);',
    '      if (rq > RIN && rq < ROUT) {',
    '        float a;',
    '        vec3 dc = diskShade(q, normalize(vNext), a);',
    '        col += trans * dc * a;',
    '        if (q.z > -1.5) front += trans * dc * a;',
    '        trans *= (1.0 - a);',
    '      }',
    '    }',
    '    /* volumetric glow near the disk plane */',
    '    if (abs(p.y) < 0.42 && r > RIN && r < ROUT) {',
    '      float yy = p.y / 0.17;',
    '      float g = exp(-yy * yy) * min(dt, 0.5) * 0.13;',
    '      float ga;',
    '      vec3 gc = diskShade(p, normalize(v), ga);',
    '      col += trans * gc * g;',
    '      glowA += trans * g * 0.5;',
    '      if (p.z > -1.5) front += trans * gc * g;',
    '    }',
    '    p = pNext;',
    '    v = vNext;',
    '  }',
    '',
    '  /* photon ring + halo — light that looped the 1.5 photon sphere */',
    '  float ring = exp(-abs(minR - 1.5) * 16.0);',
    '  float halo = exp(-abs(minR - 1.5) * 3.0);',
    '  col += vec3(1.10, 1.04, 0.94) * (ring * 0.38 + halo * 0.035) * trans;',
    '  float alpha = max(1.0 - trans, clamp(ring * 0.85 + halo * 0.08, 0.0, 1.0) * trans);',
    '  alpha = max(alpha, clamp(glowA, 0.0, 1.0));',
    '',
    '  /* captured rays keep only the disk in front of the hole: the shadow',
    '     is pure black except for the band crossing it */',
    '  if (captured) { col = front; alpha = 1.0; }',
    '',
    '  /* the fall’s blackout: past the horizon the frame goes pure black */',
    '  col = mix(col, vec3(0.0), uFade);',
    '  alpha = mix(alpha, 1.0, uFade);',
    '',
    '  gl_FragColor = vec4(col, alpha);',
    '}'
  ].join('\n');
  var bhScene = new THREE.Scene();
  var bhCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  var bhMat = new THREE.ShaderMaterial({
    uniforms: bhUniforms,
    vertexShader: bhVert,
    fragmentShader: bhFrag,
    depthTest: false,
    depthWrite: false
  });
  bhScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bhMat));
  var bhTarget = new THREE.WebGLRenderTarget(2, 2, {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    format: THREE.RGBAFormat,
    depthBuffer: false,
    stencilBuffer: false
  });

  /* ---- composite: the black-hole texture over the starfield ----
     Same blend as the preview (One / OneMinusSrcAlpha): the shader's
     colour is already transmittance-weighted, so it composites exactly. */
  var compMat = new THREE.ShaderMaterial({
    uniforms: { tBH: { value: bhTarget.texture } },
    vertexShader: [
      'varying vec2 vUv;',
      'void main() {',
      '  vUv = uv;',
      '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
      '}'
    ].join('\n'),
    fragmentShader: [
      'varying vec2 vUv;',
      'uniform sampler2D tBH;',
      'void main() {',
      '  gl_FragColor = texture2D(tBH, vUv);',
      '}'
    ].join('\n'),
    transparent: true,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    depthTest: false,
    depthWrite: false
  });
  var compQuad = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), compMat);
  compQuad.renderOrder = 10;
  scene.add(compQuad);

  /* ---- starfield: 1400 points, radius 60–200, z − 40 (preview) ---- */
  var STAR_N = 1400;
  var starPos = new Float32Array(STAR_N * 3);
  var sv = new THREE.Vector3();
  var sth, sphi, srad;
  for (var si2 = 0; si2 < STAR_N; si2++) {
    sphi = Math.acos(1 - 2 * (si2 + 0.5) / STAR_N);
    sth = Math.PI * (1 + Math.sqrt(5)) * si2;
    srad = 60 + Math.random() * 140;
    sv.setFromSphericalCoords(srad, sphi, sth);
    starPos[si2 * 3] = sv.x;
    starPos[si2 * 3 + 1] = sv.y;
    starPos[si2 * 3 + 2] = sv.z - 40;
  }
  var starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  var starMat = new THREE.PointsMaterial({
    size: 0.55, map: tex, color: 0x9db4c8, transparent: true, opacity: 0.55,
    depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
  });
  scene.add(new THREE.Points(starGeo, starMat));

  /* ---- composer: half-resolution bloom (preview constants) ---- */
  var composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  var bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.38, 0.3, 0.52);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  /* ---- sizing ---- */
  var worksTop = 0;
  function measureWorks() {
    var rect = works.getBoundingClientRect();
    worksTop = rect.top + (win.scrollY || 0);
  }
  function size() {
    var w = pin.clientWidth || win.innerWidth, h = pin.clientHeight || win.innerHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(win.devicePixelRatio || 1, w < 768 ? 1.25 : 1.5));
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    bloom.setSize(Math.ceil(w / 2), Math.ceil(h / 2));
    bhTarget.setSize(Math.max(2, Math.floor(w * BH_SCALE)), Math.max(2, Math.floor(h * BH_SCALE)));
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    /* composite quad fills the frustum exactly at z = 0 */
    var frustumH = 2 * 16.5 * Math.tan(THREE.MathUtils.degToRad(30));
    compQuad.scale.set(frustumH * camera.aspect, frustumH, 1);
    bhUniforms.uAspect.value = w / h;
    bhUniforms.uCenter.value.set(0, w < 640 ? 0.30 : 0.23);
    measureWorks();
  }

  /* ---- audio: fully synthesized Web Audio, no files (preview graph) ----
     Drone: 55 / 82.41 / 110 / 164.81 Hz + brown noise through a 320 Hz
     lowpass, LFO 0.07 Hz ±130 Hz on the filter. Volume 0.3 -> 0.7 with
     the fall. Gravity sweep (sawtooth 26 -> 96 Hz + noise wash) fires
     once past 50% of the fall. Toggle starts OFF; audio cannot autoplay. */
  var audioCtx = null, masterGain = null, bgGain = null, whiteBuf = null;
  var audioOn = false, sweepDone = false;
  function makeBrownBuffer(ctx) {
    var len = ctx.sampleRate * 2;
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = buf.getChannelData(0), last = 0;
    for (var i = 0; i < len; i++) {
      var w = Math.random() * 2 - 1;
      last = (last + 0.02 * w) / 1.02;
      d[i] = last * 3.2;
    }
    return buf;
  }
  function makeWhiteBuffer(ctx, seconds) {
    var len = Math.floor(ctx.sampleRate * seconds);
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }
  function buildAudio() {
    var AC = win.AudioContext || win.webkitAudioContext;
    if (!AC) return false;
    audioCtx = new AC();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.9;
    masterGain.connect(audioCtx.destination);
    var filt = audioCtx.createBiquadFilter();
    filt.type = 'lowpass'; filt.frequency.value = 320; filt.Q.value = 0.6;
    bgGain = audioCtx.createGain();
    bgGain.gain.value = 0;
    filt.connect(bgGain);
    bgGain.connect(masterGain);
    var defs = [
      [55, 'sine', 0.55, 0],
      [82.41, 'sine', 0.32, 0],
      [110, 'triangle', 0.12, 5],
      [164.81, 'sine', 0.05, -6]
    ];
    defs.forEach(function (d) {
      var o = audioCtx.createOscillator();
      o.type = d[1]; o.frequency.value = d[0];
      if (d[3]) o.detune.value = d[3];
      var g = audioCtx.createGain(); g.gain.value = d[2];
      o.connect(g); g.connect(filt); o.start();
    });
    var nsrc = audioCtx.createBufferSource();
    nsrc.buffer = makeBrownBuffer(audioCtx); nsrc.loop = true;
    var nf = audioCtx.createBiquadFilter();
    nf.type = 'lowpass'; nf.frequency.value = 240;
    var ng = audioCtx.createGain(); ng.gain.value = 0.5;
    nsrc.connect(nf); nf.connect(ng); ng.connect(bgGain); nsrc.start();
    var lfo = audioCtx.createOscillator();
    lfo.type = 'sine'; lfo.frequency.value = 0.07;
    var lg = audioCtx.createGain(); lg.gain.value = 130;
    lfo.connect(lg); lg.connect(filt.frequency); lfo.start();
    whiteBuf = makeWhiteBuffer(audioCtx, 3);
    return true;
  }
  function triggerSweep() {
    if (!audioCtx || !audioOn || !whiteBuf) return;
    var t = audioCtx.currentTime;
    var osc = audioCtx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(26, t);
    osc.frequency.exponentialRampToValueAtTime(96, t + 2.2);
    var flt = audioCtx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(120, t);
    flt.frequency.linearRampToValueAtTime(720, t + 2.2);
    var g = audioCtx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.85, t + 0.9);
    g.gain.exponentialRampToValueAtTime(0.001, t + 2.8);
    osc.connect(flt); flt.connect(g); g.connect(masterGain);
    osc.start(t); osc.stop(t + 3);
    var src = audioCtx.createBufferSource();
    src.buffer = whiteBuf;
    var bp = audioCtx.createBiquadFilter();
    bp.type = 'bandpass'; bp.Q.value = 0.8;
    bp.frequency.setValueAtTime(90, t);
    bp.frequency.linearRampToValueAtTime(880, t + 3);
    var ng2 = audioCtx.createGain(); ng2.gain.value = 0.5;
    src.connect(bp); bp.connect(ng2); ng2.connect(masterGain);
    src.start(t); src.stop(t + 3);
  }
  function updateAudioLabel() {
    if (audioLabel) audioLabel.textContent = audioOn ? 'AUDIO ON' : 'AUDIO OFF';
    if (audioBtn) {
      audioBtn.classList.toggle('is-on', audioOn);
      audioBtn.setAttribute('aria-pressed', audioOn ? 'true' : 'false');
    }
  }
  function updateAudio(dt, fallNow) {
    if (!audioCtx || !bgGain) return;
    var target = audioOn ? 0.3 + fallNow * 0.4 : 0;
    bgGain.gain.value += (target - bgGain.gain.value) * (1 - Math.exp(-dt * 5));
    if (audioOn && !sweepDone && fallNow > 0.5) { triggerSweep(); sweepDone = true; }
    if (fallNow < 0.3) sweepDone = false;
  }
  function fadeAudioOut() {
    if (audioCtx && bgGain) {
      try { bgGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.2); } catch (e) {}
    }
  }
  if (audioBtn) {
    audioBtn.addEventListener('click', function () {
      if (!audioCtx) {
        var ok = false;
        try { ok = buildAudio(); } catch (e) { ok = false; }
        if (!ok) {
          if (audioLabel) audioLabel.textContent = 'AUDIO UNAVAILABLE';
          audioBtn.disabled = true;
          return;
        }
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      audioOn = !audioOn;
      updateAudioLabel();
      /* reduced motion has no frame loop, so fade the drone directly */
      if (reduced && bgGain) {
        try { bgGain.gain.setTargetAtTime(audioOn ? 0.3 : 0, audioCtx.currentTime, 0.2); } catch (e) {}
      }
    });
  }
  doc.addEventListener('visibilitychange', function () {
    if (doc.hidden) fadeAudioOut();
  });

  /* ---- pointer parallax: a gentle drift of the hole toward the cursor.
     Fine pointers only, damped, and eased to zero as the fall deepens. ---- */
  var parTarget = new THREE.Vector2(0, 0), parCur = new THREE.Vector2(0, 0);
  var parActive = false;
  if (finePointer) {
    pin.addEventListener('pointermove', function (e) {
      var nx = (e.clientX / win.innerWidth) * 2 - 1;
      var ny = (e.clientY / win.innerHeight) * 2 - 1;
      parTarget.set(-nx * 0.3, ny * 0.25);
      parActive = true;
    }, { passive: true });
    pin.addEventListener('pointerleave', function () { parActive = false; }, { passive: true });
  }

  /* ---- intro: 2s easeOutCubic once the site loader lifts ---- */
  var introE = 0, introStart = 0, introActive = false;
  function startIntro() {
    if (reduced) { introE = 1; applyVisual(); return; }
    introStart = performance.now();
    introActive = true;
  }
  if (loaderDone) startIntro();

  /* ---- fall state machine ----
     fall 0 = hovering at the event horizon, 1 = through it. A tween
     retargets it with an easeInOutCubic curve (never linear); retargeting
     mid-flight is allowed, so reversing the gesture never snaps. */
  var fall = 0, fallFrom = 0, fallTo = 0, fallStart = 0, fallDur = 1200, tweening = false;
  var settling = false, settleTimer = 0;
  var lastY = win.scrollY || 0;
  var lastFall = -1, lastIntro = -1, lastClock = '';
  var OPEN_MS = 1200, CLOSE_MS = 1000;
  var bhTime = 0;

  /* ---- hero scroll lock + reverse veil ----
     hero-lock (own class, NOT the loader/menu .is-lock — those toggle it
     themselves) freezes the page by CSS overflow hidden and stops Lenis
     (directly via window.__lenis and via atmosphere.js's MutationObserver
     backstop). While it is on, no input can scroll the page at all, so
     the fall is the only way down from the hero. The veil is the
     blackout the return hides under: works -> black -> (invisible jump
     to the top) -> climb out of the hole as the veil lifts in step. */
  var reverseActive = false, reverseTimer = 0, veilValue = 0;
  var VEIL_IN_MS = 300, VEIL_JUMP_DELAY = 330;
  function lenis() { return win.__lenis || null; }
  function heroLockOn() {
    doc.body.classList.add('hero-lock');
    var L = lenis();
    if (L && L.stop) { try { L.stop(); } catch (e) {} }
  }
  function heroLockOff() {
    doc.body.classList.remove('hero-lock');
    var L = lenis();
    if (L && L.start && !doc.body.classList.contains('is-lock')) { try { L.start(); } catch (e) {} }
  }
  function setVeil(v, ms, ease) {
    if (!veil) return;
    veil.style.transition = 'opacity ' + (ms || 300) + 'ms ' + (ease || 'ease');
    veil.style.opacity = String(clamp01(v));
    veilValue = clamp01(v);
  }
  /* jump to the top under the veil. The lock comes off for one synchronous
     block so the jump can move, then goes straight back on; Lenis's own
     immediate scrollTo keeps it in sync (plain scrollTo if Lenis is absent). */
  function jumpToTop() {
    var L = lenis();
    heroLockOff();
    try {
      if (L && L.scrollTo) L.scrollTo(0, { immediate: true, force: true });
      else win.scrollTo(0, 0);
    } catch (e) { win.scrollTo(0, 0); }
    lastY = 0;
    heroLockOn();
  }
  /* the reverse: works -> black (veil) -> jump to the top (invisible) ->
     climb out of the hole as the veil lifts in step with the fall.
     Mid-fall up-gestures retarget the tween instead (no veil, no jump —
     the hero is already on screen). Returns false when there is nothing
     to reverse (already at the hero, or one already running). */
  function startReverse() {
    if (reduced || reverseActive) return false;
    if (tweening && fallTo === 1) { cancelSettle(); startFall(0, CLOSE_MS); return true; }
    if (fall < 0.001 && !settling) return false;
    if (!veil) { cancelSettle(); startFall(0, CLOSE_MS); return true; } /* degraded: no veil, climb only */
    cancelSettle();
    reverseActive = true;
    heroLockOn();
    start(); /* the loop may be paused (hero offscreen) — it drives the climb */
    setVeil(1, VEIL_IN_MS);
    reverseTimer = win.setTimeout(function () {
      reverseTimer = 0;
      jumpToTop();
      setVeil(0, CLOSE_MS, 'cubic-bezier(.65, 0, .35, 1)'); /* lifts in step with the climb */
      startFall(0, CLOSE_MS);
    }, VEIL_JUMP_DELAY);
    return true;
  }
  function abortReverse() {
    if (!reverseActive) return;
    if (reverseTimer) { win.clearTimeout(reverseTimer); reverseTimer = 0; }
    reverseActive = false;
    setVeil(0, 300);
    heroLockOff(); /* back at works, free to scroll */
  }
  function tryReverse() {
    if (settling || reduced || !loaderDone || reverseActive) return false;
    if (fall < 0.999 || fallTo !== 1) return false; /* the fall never played — nothing to climb out of */
    if ((win.scrollY || 0) > worksTop + 4) return false; /* deeper in the page — scroll up normally first */
    return startReverse();
  }

  function startFall(to, ms) {
    fallFrom = fall; fallTo = to; fallStart = performance.now(); fallDur = ms; tweening = true;
    if (to === 1) heroLockOn(); /* the page holds still while the fall plays */
    if (scrollPrompt) {
      if (to === 1) scrollPrompt.classList.add('is-gone');
      else scrollPrompt.classList.remove('is-gone');
    }
    start(); /* the loop may be paused (hero offscreen) — make sure the tween advances */
  }
  function onFallDone() {
    /* the fall is complete — glide to #works. The site's own anchor path
       (atmosphere.js rides a #works click through Lenis, or native smooth
       scroll) does the glide; the smooth-scroll fallback covers the case
       where that handler is absent. The works section emerges with a
       gentle fade + rise + scale over the same 1.2s. */
    settling = true;
    measureWorks();
    works.classList.remove('split-in'); void works.offsetWidth; works.classList.add('split-in');
    if (reverseActive) { setVeil(0, 500); reverseActive = false; } /* a reverse climb retargeted back into a fall — clear its veil over the glide */
    heroLockOff(); /* release the page so the glide can scroll */
    if (gotoLink) gotoLink.click();
    win.setTimeout(function () {
      if ((win.scrollY || 0) < 4) works.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 120);
    settleTimer = win.setTimeout(function () { settling = false; }, 2000);
  }
  function cancelSettle() {
    if (!settling) return;
    settling = false;
    if (settleTimer) { win.clearTimeout(settleTimer); settleTimer = 0; }
  }

  /* ---- the fall, written to the DOM (only when it actually changes) ----
     The wordmark dissolves early and gently (small scale + soft blur, never
     a one-frame vanish); the HUD lingers a little longer, then fades. */
  function applyVisual() {
    var f = fall;
    var wFade = introE * (1 - smoothstep(0.05, 0.55, f));
    if (word) {
      word.style.opacity = wFade.toFixed(3);
      word.style.transform = 'scale(' + ((1.07 - 0.07 * introE) * (1 + f * 0.06)).toFixed(3) + ')';
      var bl = Math.round(((1 - introE) * 10 + smoothstep(0.05, 0.5, f) * 10) * 2) / 2;
      word.style.filter = 'blur(' + bl.toFixed(1) + 'px)';
    }
    var hudFade = introE * (1 - smoothstep(0.35, 0.85, f));
    if (hud) hud.style.opacity = hudFade.toFixed(3);
    if (hudTop) hudTop.style.opacity = hudFade.toFixed(3);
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

  /* ---- gestures ----
     The fall is triggered by a scroll-down intent while the hero is in
     view. Wheel / touch / keys are intercepted in the CAPTURE phase, so
     Lenis never sees the triggering event and the page holds still while
     the fall plays. Upward input is never blocked — the page moves and
     the scroll handler climbs the hole back out. */
  function nearTop() { return (win.scrollY || 0) < win.innerHeight * 0.6; }
  function pageLocked() { return doc.body.classList.contains('is-lock'); }
  function tryFall() {
    if (settling || reduced || !loaderDone || pageLocked()) return false;
    if (!nearTop() || fallTo === 1 || fall >= 0.999) return false;
    startFall(1, OPEN_MS);
    return true;
  }
  function onWheel(e) {
    if (reduced) return;
    var dy = e.deltaY || 0;
    if (!dy) return;
    if (reverseActive) { /* a reverse is playing — down aborts it mid-veil, or retargets the climb back into a fall */
      if (dy > 0) {
        if (reverseTimer) { e.preventDefault(); e.stopPropagation(); abortReverse(); }
        else if (tryFall()) { e.preventDefault(); e.stopPropagation(); }
      }
      return;
    }
    if (settling) {
      if (dy < 0) { e.preventDefault(); e.stopPropagation(); cancelSettle(); startReverse(); }
      return; /* dy > 0 mid-glide: let Lenis carry on down */
    }
    if (dy > 0) {
      if (tryFall()) { e.preventDefault(); e.stopPropagation(); }
      else if (tweening && fallTo === 1) { e.preventDefault(); e.stopPropagation(); }
    } else {
      if (tweening && fallTo === 1) { startFall(0, CLOSE_MS); } /* changed mind mid-fall — climb back out */
      else if (tryReverse()) { e.preventDefault(); e.stopPropagation(); }
    }
  }
  win.addEventListener('wheel', onWheel, { capture: true, passive: false });

  var touchStartY = 0, touchActive = false, touchDecided = false;
  function onTouchStart(e) {
    if (reduced) return;
    var t = e.touches && e.touches[0];
    if (t) { touchStartY = t.clientY; touchActive = true; touchDecided = false; }
  }
  function onTouchMove(e) {
    if (reduced || !touchActive) return;
    var t = e.touches && e.touches[0];
    if (!t) return;
    /* Decide on the first few px of movement: iOS starts native scrolling
       well before a 24px threshold, so waiting that long lets the page
       waterfall before the handler can intervene. */
    var dy = t.clientY - touchStartY; /* > 0 = finger moved down = scroll-up intent */
    if (tweening && fallTo === 1) { e.preventDefault(); e.stopPropagation(); return; } /* hold the page while the fall plays */
    if (reverseActive) {
      if (dy < -5) {
        if (reverseTimer) { e.preventDefault(); e.stopPropagation(); abortReverse(); touchActive = false; }
        else if (tryFall()) { e.preventDefault(); e.stopPropagation(); touchActive = false; }
      }
      return;
    }
    if (settling) {
      if (!touchDecided && Math.abs(dy) >= 5) {
        touchDecided = true;
        if (dy > 0) { e.preventDefault(); e.stopPropagation(); cancelSettle(); startReverse(); touchActive = false; }
      }
      return;
    }
    if (!touchDecided && Math.abs(dy) >= 5) {
      touchDecided = true;
      if (dy < 0) { /* swipe up = scroll down */
        if (tryFall()) { e.preventDefault(); e.stopPropagation(); touchActive = false; }
      } else { /* swipe down = scroll up */
        if (tryReverse()) { e.preventDefault(); e.stopPropagation(); touchActive = false; }
      }
    } else if (touchDecided && (tweening || reverseActive)) {
      e.preventDefault(); e.stopPropagation();
    }
  }
  function onTouchEnd() { touchActive = false; }
  win.addEventListener('touchstart', onTouchStart, { capture: true, passive: true });
  win.addEventListener('touchmove', onTouchMove, { capture: true, passive: false });
  win.addEventListener('touchend', onTouchEnd, { capture: true, passive: true });
  win.addEventListener('touchcancel', onTouchEnd, { capture: true, passive: true });

  function onKey(e) {
    if (reduced) return;
    var k = e.key;
    var down = (k === 'ArrowDown' || k === 'PageDown' || k === ' ' || k === 'Spacebar');
    var up = (k === 'ArrowUp' || k === 'PageUp' || k === 'Home');
    if (!down && !up) return;
    var tgt = e.target;
    if (tgt && tgt !== doc.body) {
      if (tgt === scrollPrompt) return; /* the prompt has its own key handler */
      if (!hero.contains(tgt)) return; /* a focused control outside the hero keeps its keys */
      if (tgt.closest && tgt.closest('button, a, input, select, textarea')) return; /* a focused control inside the hero (e.g. the audio toggle) keeps its keys */
    }
    if (reverseActive) {
      if (down) {
        if (reverseTimer) { e.preventDefault(); e.stopPropagation(); abortReverse(); }
        else if (tryFall()) { e.preventDefault(); e.stopPropagation(); }
      }
      return;
    }
    if (settling) {
      if (up) { e.preventDefault(); e.stopPropagation(); cancelSettle(); startReverse(); }
      return;
    }
    if (down) {
      if (tryFall()) { e.preventDefault(); e.stopPropagation(); }
      else if (tweening && fallTo === 1) { e.preventDefault(); e.stopPropagation(); }
    } else if (up) {
      if (tweening && fallTo === 1) { startFall(0, CLOSE_MS); } /* changed mind mid-fall */
      else if (tryReverse()) { e.preventDefault(); e.stopPropagation(); }
    }
  }
  win.addEventListener('keydown', onKey, { capture: true });

  if (scrollPrompt) {
    scrollPrompt.addEventListener('click', function () {
      if (settling) return;
      if (reduced) { if (gotoLink) gotoLink.click(); return; }
      tryFall();
    });
    scrollPrompt.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      if (settling) return;
      e.preventDefault();
      if (reduced) { if (gotoLink) gotoLink.click(); return; }
      tryFall();
    });
  }

  /* nav anchors while locked: #works plays the fall (the only way down);
     any other in-page anchor is a deliberate jump — unlock and let the
     site's own anchor glide run. (The hidden goto anchor's own
     programmatic click is excluded: settling is true while it fires.) */
  doc.addEventListener('click', function (e) {
    if (reduced || settling || reverseActive || tweening) return;
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a || a === gotoLink) return;
    var href = a.getAttribute('href');
    if (!href || href === '#') return;
    if (href === '#top') { /* returning home from below: climb out of the hole, never a plain jump */
      if (fall > 0.999) { e.preventDefault(); e.stopPropagation(); startReverse(); }
      return; /* the fall never played — plain jump; the guard re-locks at the top */
    }
    if (fall > 0.001 || (win.scrollY || 0) > 2) return; /* not at the hero — normal navigation */
    if (href === '#works') {
      e.preventDefault(); e.stopPropagation();
      tryFall();
    } else {
      heroLockOff(); /* deliberate jump elsewhere — release the lock and let it glide */
    }
  }, { capture: true });

  /* ---- scroll: direction, arrival, the symmetric climb back, and the
     position guard ----
     The guard is the backstop behind the lock: the page must never rest
     between the hero and works, and must never leave the hero without
     the fall having played. Scrollbar drags and keys the capture
     handlers cannot see are the only way in — the guard catches them. */
  function onScroll() {
    var y = win.scrollY || 0;
    var dir = y > lastY + 0.5 ? 1 : (y < lastY - 0.5 ? -1 : 0);
    lastY = y;
    if (reduced) return;
    if (settling) {
      if (dir < 0) { cancelSettle(); startReverse(); }
      else if (y >= worksTop - 24) {
        settling = false;
        if (settleTimer) { win.clearTimeout(settleTimer); settleTimer = 0; }
      }
      return;
    }
    if (tweening || reverseActive) return; /* an animation owns the scroll position right now */
    if (fall < 0.001) {
      if (y > 2 && y < worksTop - 2) {
        if (dir > 0 && loaderDone && !pageLocked()) { heroLockOn(); startFall(1, OPEN_MS); } /* slipped past the hero without falling — drive the fall */
        /* dir < 0: heading back up to the hero — let it pass; the lock re-engages at the top */
      } else if (y <= 2) { heroLockOn(); } /* back at the top — re-engage the lock */
      return;
    }
    if (fall > 0.999 && dir < 0 && y <= worksTop + 2) {
      startReverse(); /* scrolling up past the works boundary — climb out of the hole */
    }
  }
  win.addEventListener('scroll', onScroll, { passive: true });
  win.addEventListener('resize', function () { size(); }, { passive: true });
  win.addEventListener('load', measureWorks);

  /* ---- frame loop ---- */
  var clock = new THREE.Clock();
  var running = false, raf = 0, visible = true;
  function frame() {
    raf = requestAnimationFrame(frame);
    var dt = Math.min(clock.getDelta(), 0.05);
    if (introActive) {
      introE = easeOutCubic(clamp((performance.now() - introStart) / 2000, 0, 1));
      if (introE >= 1) { introE = 1; introActive = false; }
    }
    if (tweening) {
      var p = clamp((performance.now() - fallStart) / fallDur, 0, 1);
      fall = fallFrom + (fallTo - fallFrom) * easeInOutCubic(p);
      if (p >= 1) {
        tweening = false; fall = fallTo;
        if (fallTo === 1) onFallDone();
        else if (reverseActive) reverseActive = false; /* a reverse climb finished — the hero is locked again */
      }
    }
    if (Math.abs(fall - lastFall) >= 0.0005 || Math.abs(introE - lastIntro) >= 0.001) {
      lastFall = fall; lastIntro = introE; applyVisual();
    }
    /* pointer parallax, damped, eased out as the fall deepens */
    if (finePointer && !reduced) {
      var pk = 1 - Math.exp(-dt * 3);
      var tx = parActive ? parTarget.x : 0, ty = parActive ? parTarget.y : 0;
      parCur.x += (tx - parCur.x) * pk;
      parCur.y += (ty - parCur.y) * pk;
      var pw = 1 - fall;
      bhUniforms.uPar.value.set(parCur.x * pw, parCur.y * pw);
      camera.position.x = parCur.x * 0.5 * pw;
      camera.position.y = parCur.y * 0.5 * pw;
      camera.lookAt(0, 0, 0);
    }
    /* the disk spins faster as the fall deepens (preview mapping) */
    bhTime += dt * (0.55 + fall * 2.6);
    bhUniforms.uTime.value = bhTime;
    bhUniforms.uCamZ.value = 15.2 - fall * 12.4;
    bhUniforms.uFade.value = clamp01((fall - 0.78) / 0.22);
    updateAudio(dt, fall);
    updateClock();
    renderer.setRenderTarget(bhTarget);
    renderer.render(bhScene, bhCamera);
    renderer.setRenderTarget(null);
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
  measureWorks();
  /* the hero owns the scroll while it is in view: lock it until the fall
     plays (unless the page loaded below the hero, or reduced motion /
     WebGL failure left scrolling plain — those paths never lock). The
     guard in onScroll re-engages the lock if the user returns to the top. */
  if (!reduced && nearTop()) heroLockOn();
  if (reduced) {
    introE = 1;
    applyVisual(); updateClock();
    bhUniforms.uTime.value = 0;
    renderer.setRenderTarget(bhTarget);
    renderer.render(bhScene, bhCamera);
    renderer.setRenderTarget(null);
    composer.render();   /* one still frame, no loop */
  } else if ('IntersectionObserver' in win) {
    new win.IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) start();
      else { stop(); fadeAudioOut(); }
    }, { threshold: 0 }).observe(hero);
  } else {
    start();
  }
  canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); stop(); }, false);
  canvas.addEventListener('webglcontextrestored', function () { size(); if (!reduced && visible) start(); }, false);
})();
