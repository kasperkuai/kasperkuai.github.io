/* KASPER® — shader playground
   Seven fragment shaders, one plane, all computed per pixel per frame.
   No video, no sprite sheets, no pre-baked frames. */
import { hasWebGL, loadThree, boot, pickTier } from './engine.js';

var canvas = document.querySelector('[data-gl-play]');
if (canvas && hasWebGL()) {
  try { main(); } catch (e) { document.body.classList.add('no-gl'); }
}

var TAB_LABELS = [
  'LIQUID METAL',
  'NOISE DISPLACEMENT',
  'RIPPLE INTERACTION',
  'CHROMATIC REFRACTION',
  'PARTICLE FLOW FIELD',
  'SURFACE DEFORMATION',
  'DYNAMIC LIGHT RESPONSE'
];
var TAB_ZH = [
  '液态金属',
  '噪声位移',
  '涟漪交互',
  '色散折射',
  '粒子流场',
  '表面形变',
  '动态光照'
];
function isZh() { return document.documentElement.lang === 'zh-CN'; }
function tabLabels() { return isZh() ? TAB_ZH : TAB_LABELS; }

function main() {
  loadThree().then(function (THREE) {
    if (!THREE) { document.body.classList.add('no-gl'); return; }
    var stage = canvas.parentNode;
    var tierName = pickTier();
    var eng = boot(THREE, canvas, { tier: tierName, exposure: 1.0 });
    if (!eng) { document.body.classList.add('no-gl'); return; }

    var U = {
      uTime: { value: 0 },
      uRes: { value: new THREE.Vector2(1, 1) },
      uPointer: { value: new THREE.Vector2(0.5, 0.5) },
      uDown: { value: 0 },
      uDrag: { value: new THREE.Vector2(0, 0) },
      uHit: { value: new THREE.Vector2(0.5, 0.5) },
      uHitAge: { value: 99 }
    };

    var HEAD = `
precision highp float;
uniform float uTime;
uniform vec2  uRes;
uniform vec2  uPointer;
uniform float uDown;
uniform vec2  uDrag;
uniform vec2  uHit;
uniform float uHitAge;
varying vec2 vUv;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.02 + 11.3; a *= 0.5; }
  return v;
}
vec2 curl(vec2 p){
  float e = 0.06;
  float n1 = fbm(p + vec2(0.0, e));
  float n2 = fbm(p - vec2(0.0, e));
  float n3 = fbm(p + vec2(e, 0.0));
  float n4 = fbm(p - vec2(e, 0.0));
  return vec2(n1 - n2, n4 - n3) / (2.0 * e);
}
float sdTorus(vec3 p, vec2 t){ vec2 q = vec2(length(p.xz) - t.x, p.y); return length(q) - t.y; }
mat3 rotX(float a){ float s = sin(a), c = cos(a); return mat3(1,0,0, 0,c,-s, 0,s,c); }
mat3 rotY(float a){ float s = sin(a), c = cos(a); return mat3(c,0,s, 0,1,0, -s,0,c); }
float band(float x, float w){ return smoothstep(w, 0.0, abs(x)); }
/* cheap studio: three hard strips + a floor bounce, used for chrome */
vec3 studio(vec3 d){
  vec3 c = vec3(0.02, 0.022, 0.026);
  c += vec3(1.0) * band(d.y - 0.42, 0.10) * 0.95;
  c += vec3(0.92, 0.95, 1.0) * band(d.x + 0.55, 0.09) * 0.8;
  c += vec3(0.78, 1.0, 0.30) * band(d.x - 0.62, 0.05) * 0.32;
  c += vec3(0.7) * smoothstep(0.15, -0.2, d.y) * 0.28;
  return c;
}
`;

    /* ---------------- 0. LIQUID METAL (raymarched blob) ---------------- */
    var METAL = HEAD + `
vec3 lobes(vec3 n, vec3 v){
  /* three strip lights + a cool sky, evaluated as reflection lobes: reads as
     polished steel without needing an env map texture */
  vec3 c = vec3(0.012, 0.014, 0.017);
  vec3 L;
  L = normalize(vec3(-0.65, 0.72, 0.42));
  c += vec3(1.0) * pow(max(dot(reflect(-L, n), v), 0.0), 42.0) * 1.9;
  L = normalize(vec3(0.78, 0.18, 0.55));
  c += vec3(0.92, 0.95, 1.0) * pow(max(dot(reflect(-L, n), v), 0.0), 22.0) * 1.1;
  L = normalize(vec3(0.05, -0.72, 0.68));
  c += vec3(0.62, 0.66, 0.72) * pow(max(dot(reflect(-L, n), v), 0.0), 12.0) * 0.55;
  L = normalize(vec3(0.55, 0.42, -0.72));
  c += vec3(0.78, 1.0, 0.30) * pow(max(dot(reflect(-L, n), v), 0.0), 120.0) * 0.55;
  return c;
}
float sdf(vec3 p){
  float n = fbm(p.xy * 1.05 + p.z * 0.65 + vec2(uTime * 0.14, -uTime * 0.1));
  float pull = exp(-3.0 * length(p.xy - uPointer * 0.8)) * 0.07;
  return length(p) - 0.86 + 0.22 * (n - 0.5) * 2.0 + pull;
}
void main(){
  vec2 uv = (vUv - 0.5) * vec2(uRes.x / uRes.y, 1.0);
  vec3 ro = vec3(0.0, 0.0, 5.4);
  vec3 rd = normalize(vec3(uv, -2.55));
  float t = 0.0, glow = 0.0, hitT = -1.0;
  for (int i = 0; i < 88; i++) {
    vec3 p = ro + rd * t;
    float d = sdf(p);
    if (d < 0.002) { hitT = t; break; }
    glow += exp(-11.0 * max(d, 0.0)) * 0.010;
    t += max(d * 0.6, 0.006);
    if (t > 9.0) break;
  }
  vec3 col = vec3(0.012, 0.014, 0.017);
  if (hitT > 0.0) {
    vec3 p = ro + rd * hitT;
    vec2 e = vec2(0.0022, 0.0);
    vec3 n = normalize(vec3(
      sdf(p + e.xyy) - sdf(p - e.xyy),
      sdf(p + e.yxy) - sdf(p - e.yxy),
      sdf(p + e.yyx) - sdf(p - e.yyx)));
    vec3 v = -rd;
    float fres = pow(1.0 - max(dot(n, v), 0.0), 4.5);
    col = lobes(n, v) + vec3(0.62, 0.66, 0.72) * fres * 0.28;
    /* soft contact shadow so the blob sits in space */
    col *= 0.72 + 0.28 * smoothstep(-0.95, 0.35, n.y);
  } else {
    col += vec3(0.42, 0.72, 0.16) * glow * 0.22;
  }
  gl_FragColor = vec4(pow(max(col, 0.0), vec3(0.95)), 1.0);
}`;

    /* ---------------- 1. NOISE DISPLACEMENT ---------------- */
    var DISPLACE = HEAD + `
float height(vec2 p){
  float h = fbm(p * 2.1 + vec2(uTime * 0.09, -uTime * 0.06));
  h += 0.42 * fbm(p * 5.3 - vec2(uTime * 0.14));
  float bump = exp(-9.0 * length(p * 0.7 - (uPointer - 0.5) * 1.6)) * (0.35 + uDown * 0.5);
  return h * 0.72 + bump;
}
void main(){
  vec2 uv = (vUv - 0.5) * vec2(uRes.x / uRes.y, 1.0);
  vec2 p = uv * 0.9 + uDrag * 0.15;
  float e = 0.006;
  float h = height(p);
  float hx = height(p + vec2(e, 0.0));
  float hy = height(p + vec2(0.0, e));
  vec3 n = normalize(vec3(-(hx - h) / e * 0.14, -(hy - h) / e * 0.14, 1.0));
  vec3 l = normalize(vec3(-0.45 + (uPointer.x - 0.5) * 1.2, 0.5 + (uPointer.y - 0.5) * 1.0, 0.85));
  float diff = max(dot(n, l), 0.0);
  float spec = pow(max(dot(reflect(-l, n), vec3(0.0, 0.0, 1.0)), 0.0), 34.0);
  float shade = smoothstep(-0.25, 1.0, diff);
  vec3 col = mix(vec3(0.020, 0.023, 0.027), vec3(0.66, 0.68, 0.68), shade * shade * 0.92);
  col += vec3(1.0) * pow(spec, 1.4) * 0.55;
  /* one contour every third of the height: readable, not camouflage */
  float c = abs(fract(h * 3.5) - 0.5);
  col *= 0.72 + 0.28 * smoothstep(0.02, 0.18, c);
  col += vec3(0.5, 0.85, 0.2) * smoothstep(0.045, 0.0, c) * 0.10;
  gl_FragColor = vec4(col, 1.0);
}`;

    /* ---------------- 2. RIPPLE INTERACTION ---------------- */
    var RIPPLE = HEAD + `
void main(){
  vec2 uv = (vUv - 0.5) * vec2(uRes.x / uRes.y, 1.0);
  vec2 a = (uPointer - 0.5) * vec2(uRes.x / uRes.y, 1.0);
  vec2 b = (uHit - 0.5) * vec2(uRes.x / uRes.y, 1.0);
  float da = length(uv - a);
  float db = length(uv - b);
  /* two sources: the cursor (always live) and the last click (decaying) */
  float w1 = sin(da * 26.0 - uTime * 4.2) * exp(-da * 3.1);
  float w2 = sin(db * 34.0 - uHitAge * 9.0) * exp(-db * 2.2) * exp(-uHitAge * 0.9);
  float w = w1 * (0.55 + uDown * 0.45) + w2 * 0.9;
  vec3 col = vec3(0.03, 0.032, 0.036);
  col += vec3(0.78, 1.0, 0.30) * smoothstep(0.0, 0.55, w) * 0.85;
  col += vec3(0.55, 0.58, 0.62) * smoothstep(0.0, -0.45, w) * 0.30;
  /* thin rings for the wave crests */
  float ring = smoothstep(0.06, 0.0, abs(fract(da * 5.0 - uTime * 1.1) - 0.5));
  col += vec3(0.9) * ring * exp(-da * 3.4) * 0.35;
  col *= 1.0 - 0.35 * smoothstep(0.9, 0.0, da);
  gl_FragColor = vec4(col, 1.0);
}`;

    /* ---------------- 3. CHROMATIC REFRACTION ---------------- */
    var CHROMA = HEAD + `
float pattern(vec2 p){
  vec2 g = abs(fract(p) - 0.5);
  float grid = smoothstep(0.482, 0.5, max(g.x, g.y));
  float dots = smoothstep(0.115, 0.075, length(fract(p) - 0.5));
  return max(grid * 0.30, dots * 0.9);
}
void main(){
  vec2 uv = (vUv - 0.5) * vec2(uRes.x / uRes.y, 1.0);
  vec2 m = (uPointer - 0.5) * vec2(uRes.x / uRes.y, 1.0);
  float d = length(uv - m);
  /* a lens: displacement falls off with distance, so the cursor bends the field */
  float lens = exp(-d * 3.4);
  vec2 dir = normalize(uv - m + 0.0001);
  vec2 warp = dir * lens * 0.34;
  float t = uTime * 0.16;
  vec2 base = uv * 3.0 + vec2(t, t * 0.7) + uDrag * 0.4;
  float r = pattern(base + warp * 1.06);
  float g = pattern(base + warp * 1.00);
  float b = pattern(base + warp * 0.94);
  vec3 col = vec3(r, g, b);
  col = mix(vec3(0.028, 0.03, 0.034), col, 0.9);
  col += vec3(0.78, 1.0, 0.30) * pow(lens, 2.0) * 0.22;
  col *= 1.0 - 0.25 * smoothstep(1.2, 0.0, length(uv));
  gl_FragColor = vec4(col, 1.0);
}`;

    /* ---------------- 4. PARTICLE FLOW FIELD ---------------- */
    var FLOW = HEAD + `
void main(){
  vec2 uv = (vUv - 0.5) * vec2(uRes.x / uRes.y, 1.0);
  vec2 p = uv * 1.4;
  /* advect a periodic point field along the curl of the noise field */
  for (int i = 0; i < 4; i++) {
    p += curl(p * 1.1 + uTime * 0.05) * 0.055;
  }
  vec2 gp = p * 9.0 + vec2(0.0, uTime * 0.35);
  vec2 cell = fract(gp) - 0.5;
  float seed = hash(floor(gp));
  float dot0 = smoothstep(0.30, 0.06, length(cell));
  dot0 *= step(0.35, seed);
  vec3 col = vec3(0.026, 0.028, 0.032);
  col += mix(vec3(0.86), vec3(0.78, 1.0, 0.30), step(0.93, seed)) * dot0 * (0.55 + 0.45 * seed);
  /* faint trails so the field reads as motion, not a static grid */
  float trail = smoothstep(0.9, 0.0, length(cell)) * 0.10;
  col += vec3(0.6, 0.64, 0.68) * trail;
  /* cursor acts as a repeller */
  float rp = exp(-length(uv - (uPointer - 0.5) * vec2(uRes.x / uRes.y, 1.0)) * 4.0);
  col *= 1.0 - rp * 0.55;
  gl_FragColor = vec4(col, 1.0);
}`;

    /* ---------------- 5. SURFACE DEFORMATION ---------------- */
    var DEFORM = HEAD + `
void main(){
  vec2 uv = (vUv - 0.5) * vec2(uRes.x / uRes.y, 1.0);
  float rot = uDrag.x * 1.6;
  vec2 p = mat2(cos(rot), -sin(rot), sin(rot), cos(rot)) * uv;
  vec2 m = (uPointer - 0.5) * vec2(uRes.x / uRes.y, 1.0);
  float d = length(p - m);
  float z = sin(p.x * 6.0 + uTime * 1.1) * cos(p.y * 5.0 - uTime * 0.9) * 0.5;
  z += sin(d * 9.0 - uTime * 3.0) * exp(-d * 2.4) * 0.75;
  /* grid */
  vec2 g = p * 4.4 + z * 0.16;
  vec2 gg = abs(fract(g) - 0.5) / max(fwidth(g), vec2(0.0001));
  float lines = 1.0 - min(min(gg.x, gg.y), 1.0);
  float lit = 0.18 + 0.9 * smoothstep(-0.8, 1.0, z);
  vec3 col = vec3(0.022, 0.024, 0.028);
  col += vec3(0.80, 0.82, 0.81) * lines * lit * 0.52;
  col += vec3(0.78, 1.0, 0.30) * smoothstep(0.55, 0.0, abs(z - 0.55)) * 0.16;
  gl_FragColor = vec4(col, 1.0);
}`;

    /* ---------------- 6. DYNAMIC LIGHT RESPONSE ---------------- */
    var LIGHT = HEAD + `
void main(){
  vec2 uv = (vUv - 0.5) * vec2(uRes.x / uRes.y, 1.0);
  vec3 ro = vec3(0.0, 0.0, 4.1);
  vec3 rd = normalize(vec3(uv, -2.05));
  float t = 0.0, hitT = -1.0;
  mat3 R = rotX(0.85 + uDrag.y * 1.2) * rotY(uTime * 0.32 + uDrag.x * 1.4);
  for (int i = 0; i < 80; i++) {
    vec3 p = R * (ro + rd * t);
    float d = sdTorus(p, vec2(0.86, 0.30));
    if (d < 0.0015) { hitT = t; break; }
    t += max(d * 0.72, 0.008);
    if (t > 9.0) break;
  }
  vec3 col = vec3(0.014, 0.016, 0.019);
  if (hitT > 0.0) {
    vec3 p = R * (ro + rd * hitT);
    vec2 e = vec2(0.002, 0.0);
    vec3 n = normalize(vec3(
      sdTorus(p + e.xyy, vec2(0.86, 0.30)) - sdTorus(p - e.xyy, vec2(0.86, 0.30)),
      sdTorus(p + e.yxy, vec2(0.86, 0.30)) - sdTorus(p - e.yxy, vec2(0.86, 0.30)),
      sdTorus(p + e.yyx, vec2(0.86, 0.30)) - sdTorus(p - e.yyx, vec2(0.86, 0.30))));
    n = normalize(transpose(R) * n);
    vec3 lp = vec3((uPointer.x - 0.5) * 4.2, (uPointer.y - 0.5) * 3.0, 2.4);
    vec3 l = normalize(lp - (ro + rd * hitT));
    vec3 v = -rd;
    vec3 h = normalize(l + v);
    float spec = pow(max(dot(normalize(transpose(R) * n), h), 0.0), 96.0);
    float key = max(dot(n, l), 0.0);
    vec3 reflection = studio(reflect(rd, n));
    col = reflection * 0.55;
    col += vec3(0.96, 0.97, 1.0) * spec * 1.7;
    col += vec3(0.78, 1.0, 0.30) * key * 0.06;
  }
  gl_FragColor = vec4(col, 1.0);
}`;

    var FRAGS = [METAL, DISPLACE, RIPPLE, CHROMA, FLOW, DEFORM, LIGHT];

    var plane = new THREE.PlaneGeometry(2, 2);
    var mat = new THREE.ShaderMaterial({
      uniforms: U,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: FRAGS[0],
      depthTest: false,
      depthWrite: false
    });
    var mesh = new THREE.Mesh(plane, mat);
    mesh.frustumCulled = false;
    scene_add(mesh);

    var ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    eng.setCamera(ortho);

    function scene_add(o) {
      eng.scene.add(o);
      eng.scene.background = new THREE.Color(0x090a0b);
    }

    function resize() {
      U.uRes.value.set(eng.size.w, eng.size.h);
    }
    resize();
    eng.onResize(resize);

    /* ---------------- mode switching ---------------- */
    var mode = 0;
    var tabWrap = document.querySelector('[data-play-tabs]');
    var modeLabel = document.querySelector('[data-play-mode]');
    var fpsLabel = document.querySelector('[data-play-fps]');

    function paintTabs() {
      if (!tabWrap) return;
      var names = Array.prototype.slice.call(tabWrap.querySelectorAll('[data-shader-name]'));
      names.forEach(function (el, i) { el.textContent = tabLabels()[i]; });
      if (modeLabel) modeLabel.textContent = String(mode + 1).padStart(2, '0') + ' / ' + tabLabels()[mode];
    }
    paintTabs();
    document.addEventListener('kasper:lang', paintTabs);

    function setMode(i) {
      if (i === mode && i !== 0) return;
      mode = i;
      mat.fragmentShader = FRAGS[i];
      mat.needsUpdate = true;
      if (tabWrap) {
        Array.prototype.forEach.call(tabWrap.querySelectorAll('[data-shader]'), function (b) {
          var on = Number(b.getAttribute('data-shader')) === i;
          b.setAttribute('aria-selected', on ? 'true' : 'false');
          b.classList.toggle('is-on', on);
        });
      }
      if (modeLabel) modeLabel.textContent = String(i + 1).padStart(2, '0') + ' / ' + tabLabels()[i];
      paintTabs();
    }

    if (tabWrap) {
      tabWrap.addEventListener('click', function (e) {
        var b = e.target.closest('[data-shader]');
        if (b) setMode(Number(b.getAttribute('data-shader')));
      });
    }
    setMode(0);

    /* ---------------- interaction ---------------- */
    var dragActive = false, lastX = 0, lastY = 0;
    canvas.parentNode.addEventListener('pointerdown', function (e) {
      if (e.target.closest && e.target.closest('[data-shader]')) return;
      dragActive = true; lastX = e.clientX; lastY = e.clientY;
      U.uDown.value = 1;
      U.uHit.value.set(e.clientX / window.innerWidth, 1 - e.clientY / window.innerHeight);
      U.uHitAge.value = 0;
    });
    window.addEventListener('pointerup', function () { dragActive = false; U.uDown.value = 0; });
    window.addEventListener('pointermove', function (e) {
      var r = canvas.getBoundingClientRect();
      U.uPointer.value.set((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height);
      if (dragActive) {
        U.uDrag.value.x += (e.clientX - lastX) * 0.004;
        U.uDrag.value.y += (e.clientY - lastY) * 0.004;
        lastX = e.clientX; lastY = e.clientY;
      }
    }, { passive: true });

    var last = -1;
    eng.onFrame(function (dt, t) {
      U.uTime.value = t;
      U.uHitAge.value = Math.min(9, U.uHitAge.value + dt);
      if (t - last > 0.5) {
        last = t;
        if (fpsLabel) fpsLabel.textContent = eng.stats.fps + ' FPS · ' + (eng.size.w | 0) + '×' + (eng.size.h | 0);
      }
    });

    eng.start();
    document.body.classList.add('has-play');

    window.__kasperPlay = {
      engine: eng, uniforms: U, setMode: setMode,
      scene: 'playground', mode: function () { return mode; },
      info: function () {
        return {
          mode: mode, label: TAB_LABELS[mode], fps: eng.stats.fps, dpr: eng.stats.dpr,
          uTime: U.uTime.value, pointer: [U.uPointer.value.x, U.uPointer.value.y],
          hitAge: U.uHitAge.value, drawCalls: eng.renderer.info.render.calls
        };
      }
    };

    window.addEventListener('pagehide', function () { eng.dispose(); });
  });
}
