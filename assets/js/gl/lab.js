/* KASPER® — AI Lab: real-time body landmark scene.
   Renders the 13 tracked points used in the VirtuWear pipeline. The motion is a
   procedural stand-in for a camera feed: it is simulated, and the page says so.
   Nothing here claims to be live inference. */
import { hasWebGL, loadThree, boot, pickTier } from './engine.js';

/* 13 landmarks: the subset the prototype actually interpolated garments against.
   Coordinates are normalised (x right, y up, z toward camera). */
var P = {
  nose:      [0.00,  0.86,  0.10],
  lShoulder: [-0.34, 0.62, 0.02],
  rShoulder: [0.34,  0.62, 0.02],
  lElbow:    [-0.46, 0.20, 0.06],
  rElbow:    [0.46,  0.20, 0.06],
  lWrist:    [-0.40, -0.22, 0.14],
  rWrist:    [0.40, -0.22, 0.14],
  lHip:      [-0.20, -0.24, 0.00],
  rHip:      [0.20, -0.24, 0.00],
  lKnee:     [-0.22, -0.68, 0.04],
  rKnee:     [0.22, -0.68, 0.04],
  lAnkle:    [-0.20, -1.10, 0.02],
  rAnkle:    [0.20, -1.10, 0.02]
};
var ORDER = ['nose', 'lShoulder', 'rShoulder', 'lElbow', 'rElbow', 'lWrist', 'rWrist',
  'lHip', 'rHip', 'lKnee', 'rKnee', 'lAnkle', 'rAnkle'];
var ORDER_ZH = ['鼻', '左肩', '右肩', '左肘', '右肘', '左腕', '右腕',
  '左髋', '右髋', '左膝', '右膝', '左踝', '右踝'];
function isZh() { return document.documentElement.lang === 'zh-CN'; }
var BONES = [
  ['nose', 'lShoulder'], ['nose', 'rShoulder'],
  ['lShoulder', 'rShoulder'],
  ['lShoulder', 'lElbow'], ['lElbow', 'lWrist'],
  ['rShoulder', 'rElbow'], ['rElbow', 'rWrist'],
  ['lShoulder', 'lHip'], ['rShoulder', 'rHip'],
  ['lHip', 'rHip'],
  ['lHip', 'lKnee'], ['lKnee', 'lAnkle'],
  ['rHip', 'rKnee'], ['rKnee', 'rAnkle']
];

var canvas = document.querySelector('[data-gl-lab]');
if (canvas && hasWebGL()) {
  try { main(); } catch (e) { document.body.classList.add('no-lab'); }
}

function main() {
  loadThree().then(function (THREE) {
    if (!THREE) { document.body.classList.add('no-lab'); return; }
    var tierName = pickTier();
    var eng = boot(THREE, canvas, { tier: tierName, exposure: 1.0, fov: 38 });
    if (!eng) { document.body.classList.add('no-lab'); return; }

    var scene = eng.scene, camera = eng.camera, pointer = eng.pointer;
    scene.background = null;

    var N = ORDER.length;

    /* ---------------- points ---------------- */
    var pos = new Float32Array(N * 3);
    var base = new Float32Array(N * 3);
    ORDER.forEach(function (k, i) {
      base[i * 3] = P[k][0]; base[i * 3 + 1] = P[k][1]; base[i * 3 + 2] = P[k][2];
    });
    pos.set(base);

    var pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    pg.setAttribute('aIndex', new THREE.BufferAttribute(new Float32Array(ORDER.map(function (_, i) { return i; })), 1));

    var pU = {
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uHover: { value: -1 },
      uSize: { value: tierName === 'low' ? 15 : 11 }
    };

    var points = new THREE.Points(pg, new THREE.ShaderMaterial({
      uniforms: pU,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute float aIndex;
        uniform float uTime;
        uniform float uPixelRatio;
        uniform float uHover;
        uniform float uSize;
        varying float vOn;
        varying float vPulse;
        void main() {
          vec3 p = position;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          float on = step(abs(aIndex - uHover), 0.5);
          vOn = on;
          vPulse = 0.5 + 0.5 * sin(uTime * 2.2 + aIndex * 0.7);
          gl_PointSize = uSize * uPixelRatio * (1.0 + on * 1.6) * (5.2 / max(1.2, -mv.z));
        }
      `,
      fragmentShader: `
        varying float vOn;
        varying float vPulse;
        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv);
          if (d > 0.5) discard;
          float core = smoothstep(0.5, 0.06, d);
          vec3 base = mix(vec3(0.82, 0.85, 0.86), vec3(0.78, 1.0, 0.30), vOn);
          gl_FragColor = vec4(base, core * (0.55 + vPulse * 0.45));
        }
      `
    }));
    scene.add(points);

    /* ---------------- bones ---------------- */
    var bonePos = new Float32Array(BONES.length * 2 * 3);
    var bg = new THREE.BufferGeometry();
    bg.setAttribute('position', new THREE.BufferAttribute(bonePos, 3));
    var bones = new THREE.LineSegments(bg, new THREE.LineBasicMaterial({
      color: 0xd8d9d8, transparent: true, opacity: 0.55
    }));
    scene.add(bones);

    /* ---------------- floor grid + scan plane, for spatial reference ------- */
    var gridGeo = new THREE.BufferGeometry();
    var gl = [];
    for (var i = -6; i <= 6; i++) {
      gl.push(i * 0.34, -1.22, -0.9, i * 0.34, -1.22, 0.9);
      gl.push(-2.04, -1.22, i * 0.15, 2.04, -1.22, i * 0.15);
    }
    gridGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(gl), 3));
    var grid = new THREE.LineSegments(gridGeo, new THREE.LineBasicMaterial({
      color: 0x777d83, transparent: true, opacity: 0.16
    }));
    scene.add(grid);

    /* ---------------- pose simulation ---------------- */
    function poseAt(t) {
      var s = Math.sin(t * 0.9), c = Math.cos(t * 0.62), s2 = Math.sin(t * 1.7);
      var out = new Float32Array(N * 3);
      ORDER.forEach(function (k, i) {
        var x = base[i * 3], y = base[i * 3 + 1], z = base[i * 3 + 2];
        /* breathing + weight shift, then per-limb sway so it never looks frozen */
        y += Math.sin(t * 1.1) * 0.012;
        var sway = Math.sin(t * 0.8 + y * 1.4) * 0.02;
        x += sway;
        if (/Shoulder|Hip/.test(k)) { x += s * 0.012; }
        if (/Elbow|Wrist/.test(k)) { x += s * 0.05 * (x > 0 ? 1 : -1) * 0.6; y += c * 0.05; }
        if (/Knee|Ankle/.test(k)) { x += s * 0.02 * (x > 0 ? 1 : -1); }
        if (k === 'nose') { x += s2 * 0.03; z += s2 * 0.02; }
        out[i * 3] = x; out[i * 3 + 1] = y; out[i * 3 + 2] = z;
      });
      return out;
    }

    function camera_fit(w, h) {
      camera.position.z = w < 700 ? 6.0 : 4.55;
      camera.position.y = 0.05;
    }
    camera_fit(eng.size.w, eng.size.h);
    eng.onResize(camera_fit);

    /* ---------------- hover: nearest joint to the cursor ---------------- */
    var hover = -1;
    var label = document.querySelector('[data-lab-label]');
    var ray = new THREE.Raycaster();
    var proj = new THREE.Vector3();

    function pick() {
      var best = -1, bestD = 0.16;
      for (var i = 0; i < N; i++) {
        proj.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]).project(camera);
        var dx = proj.x - pointer.x, dy = proj.y - pointer.y;
        var d = Math.sqrt(dx * dx + dy * dy);
        if (d < bestD) { bestD = d; best = i; }
      }
      return best;
    }

    var drag = { on: false, x: 0, y: 0, rx: 0, ry: 0, trx: 0, try_: 0 };
    canvas.parentNode.addEventListener('pointerdown', function (e) {
      drag.on = true; drag.x = e.clientX; drag.y = e.clientY;
    });
    window.addEventListener('pointerup', function () { drag.on = false; });
    window.addEventListener('pointermove', function (e) {
      if (!drag.on) return;
      drag.trx += (e.clientY - drag.y) * 0.006;
      drag.try_ += (e.clientX - drag.x) * 0.006;
      drag.trx = Math.max(-0.5, Math.min(0.5, drag.trx));
      drag.x = e.clientX; drag.y = e.clientY;
    }, { passive: true });

    var lastHover = -1;
    eng.onFrame(function (dt, t) {
      pU.uTime.value = t;
      pU.uPixelRatio.value = eng.renderer.getPixelRatio();

      var cur = poseAt(t);
      var attr = pg.getAttribute('position');
      for (var i = 0; i < cur.length; i++) pos[i] = cur[i];
      attr.needsUpdate = true;

      var ba = bg.getAttribute('position');
      for (var b = 0; b < BONES.length; b++) {
        var a = ORDER.indexOf(BONES[b][0]), c2 = ORDER.indexOf(BONES[b][1]);
        ba.array[b * 6 + 0] = pos[a * 3]; ba.array[b * 6 + 1] = pos[a * 3 + 1]; ba.array[b * 6 + 2] = pos[a * 3 + 2];
        ba.array[b * 6 + 3] = pos[c2 * 3]; ba.array[b * 6 + 4] = pos[c2 * 3 + 1]; ba.array[b * 6 + 5] = pos[c2 * 3 + 2];
      }
      ba.needsUpdate = true;

      points.rotation.y = 0;
      drag.rx += (drag.trx - drag.rx) * Math.min(1, dt * 6);
      drag.ry += (drag.try_ - drag.ry) * Math.min(1, dt * 6);
      var auto = pointer.inside ? 0 : Math.sin(t * 0.25) * 0.18;
      points.rotation.y = bones.rotation.y = grid.rotation.y = drag.ry + auto;
      points.rotation.x = bones.rotation.x = drag.rx + pointer.sy * 0.06;
      grid.rotation.x = drag.rx * 0.4;

      if (pointer.inside && !drag.on) hover = pick();
      else if (!pointer.inside) hover = -1;
      pU.uHover.value = hover;
      if (hover !== lastHover) {
        lastHover = hover;
        if (label) {
          label.textContent = hover > -1
            ? (isZh()
              ? ORDER_ZH[hover] + '  ·  点 ' + String(hover + 1).padStart(2, '0')
              : ORDER[hover].replace(/([A-Z])/g, ' $1').toUpperCase() + '  ·  PT ' + String(hover + 1).padStart(2, '0'))
            : (isZh() ? '悬停关节' : 'HOVER A JOINT');
        }
      }
    });

    points.frustumCulled = false;
    bones.frustumCulled = false;

    eng.start();
    document.body.classList.add('has-lab');

    window.__kasperLab = {
      engine: eng, points: points, bones: bones, uniforms: pU,
      scene: 'lab', count: N,
      info: function () {
        return {
          landmarks: N, bones: BONES.length, fps: eng.stats.fps, dpr: eng.stats.dpr,
          hover: hover, rotation: points.rotation.y, uTime: pU.uTime.value,
          drawCalls: eng.renderer.info.render.calls, tier: tierName
        };
      }
    };

    window.addEventListener('pagehide', function () { eng.dispose(); });
  });
}
