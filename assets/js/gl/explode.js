/* KASPER® — Smart Beauty Pillow / exploded structure view
   A real WebGL scene, not a flattened render: five structural layers built from
   extruded footprints, exploded along the layer normal, orbit-draggable, and
   selectable by raycast. Labels are projected from 3D each frame.

   Honesty note: the geometry is a reconstruction from the written structure —
   it is a diagram of the concept, not production CAD. The page says so. */

import { boot, pickTier, loadThree, studioEnvironment } from './engine.js';

var KIND = 'explode';

function lang() { return document.documentElement.lang === 'zh-CN' ? 'zh' : 'en'; }
function tx(en, zh) { return lang() === 'zh' ? zh : en; }

var LAYERS = [
  {
    id: 'COVER', en: 'Knit cover', zh: '针织外套', mat: 'TENCEL · 18% elastane', thick: 0.9,
    w: 3.52, d: 5.14, h: 0.09, r: 0.26, color: 0xe9e6dc, op: 0.42, rough: 0.62, metal: 0.0, emis: 0x24241f,
    en2: 'Removable, machine washable. The only layer the user ever touches.',
    zh2: '可拆洗。用户唯一会接触到的一层。'
  },
  {
    id: 'FOAM', en: 'Memory foam', zh: '记忆泡棉', mat: 'Open-cell PU · 45D', thick: 4.2,
    w: 3.42, d: 5.02, h: 0.42, r: 0.22, color: 0xd6d3c9, op: 1, rough: 0.94, metal: 0.0,
    hole: { cx: 0, cy: -0.18, rx: 0.66, ry: 1.02 },
    en2: 'Cut away over the cheekbone so the face hangs in a shallow cavity instead of resting on foam.',
    zh2: '在颧骨上方挖空，让面部悬在一个浅腔里，而不是压在泡棉上。'
  },
  {
    id: 'CELLS', en: 'Lateral air cells', zh: '侧向气囊 ×2', mat: 'TPU bladder', thick: 6.8,
    w: 0, d: 0, h: 0, r: 0, color: 0x9ba1a7, op: 1, rough: 0.3, metal: 0.22,
    en2: 'Two independently tunable cells. Moving them 10 mm outward changed cheek pressure more than any foam density change.',
    zh2: '两个可独立调节的气囊。向外移 10mm 对颧骨压力的影响，大于任何泡棉密度调整。'
  },
  {
    id: 'CORE', en: 'Contoured core', zh: '主体曲面泡棉', mat: 'HR foam · 55D', thick: 7.2,
    w: 3.34, d: 4.9, h: 0.72, r: 0.24, color: 0xc9c6bc, op: 1, rough: 0.9, metal: 0.0,
    en2: 'Carries the shoulder-to-head height difference that the interviews surfaced.',
    zh2: '承担访谈里发现的肩—头高度差。'
  },
  {
    id: 'BASE', en: 'Base shell', zh: '底壳', mat: 'PP · non-slip', thick: 1.4,
    w: 3.2, d: 4.76, h: 0.14, r: 0.2, color: 0x4d5358, op: 1, rough: 0.46, metal: 0.5,
    en2: 'Keeps the assembly from walking off the mattress overnight.',
    zh2: '防止整只枕在整夜里从床垫上滑走。'
  }
];

/* exploded offsets, bottom to top, in scene units */
var BASE_PITCH = -0.42;
/* both arrays follow the LAYERS order: index 0 is the cover, at the TOP */
var STACK = [1.94, 1.62, 1.12, 0.52, 0.08];
var BLOWN = [5.15, 3.80, 2.45, 1.10, 0.15];
var MID_STACK = 0.86, MID_BLOWN = 2.65;
var LABEL_X = 2.82;

function roundShape(w, d, r) {
  var s = new THREE_SHAPE();
  var x = -w / 2, y = -d / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + d - r);
  s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  s.lineTo(x + r, y + d);
  s.quadraticCurveTo(x, y + d, x, y + d - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/* THREE is injected after the lazy import; this indirection keeps the shape
   helper usable from anywhere in the module. */
var THREE_SHAPE = null;

function extrude(THREE, spec, withHole) {
  var shape = roundShape(spec.w, spec.d, spec.r);
  if (withHole && spec.hole) {
    var h = new THREE.Path();
    h.absellipse(spec.hole.cx, spec.hole.cy, spec.hole.rx, spec.hole.ry, 0, Math.PI * 2, true);
    shape.holes.push(h);
  }
  var geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.01, spec.h - spec.r * 0.5),
    bevelEnabled: !withHole,
    bevelThickness: spec.r * 0.25,
    bevelSize: spec.r * 0.25,
    bevelSegments: 2,
    curveSegments: withHole ? 24 : 6
  });
  geo.rotateX(-Math.PI / 2);
  geo.center();
  return geo;
}

function build(stage) {
  stage.innerHTML =
    '<div class="csx-ex">' +
      '<div class="csx-ex__stage"><canvas class="csx-ex__canvas" data-ex-canvas aria-label="' +
        tx('Interactive exploded view of the pillow structure', '枕头结构的可交互爆炸视图') + '"></canvas>' +
        '<div class="csx-ex__labs" data-ex-labs></div>' +
        '<div class="csx-ex__hud mono"><span data-ex-hud></span><span class="csx-ex__sim">' +
          tx('SCHEMATIC · NOT PRODUCTION CAD', '结构示意 · 非生产图纸') + '</span></div>' +
        '<p class="csx-ex__nogl" data-ex-nogl hidden>' +
          tx('WebGL is not available here, so the 3D layer is skipped. The structure list stays readable.',
             '此环境不支持 WebGL，3D 层已跳过。结构列表仍然可读。') + '</p>' +
      '</div>' +
      '<div class="csx-ex__panel">' +
        '<div class="csx-ex__ctl">' +
          '<label class="mono" for="ex-range">' + tx('EXPLODE', '爆炸') + '</label>' +
          '<input id="ex-range" type="range" min="0" max="100" value="0" data-ex-range>' +
          '<output class="mono" data-ex-out>0%</output>' +
        '</div>' +
        '<ol class="csx-ex__list" data-ex-list>' +
          LAYERS.map(function (l, i) {
            return '<li><button type="button" class="csx-ex__row" data-ex-row="' + i + '">' +
              '<span class="csx-ex__no mono">' + (i < 9 ? '0' : '') + (i + 1) + '</span>' +
              '<span class="csx-ex__rowm"><b>' + l.id + '</b><em>' + tx(l.en, l.zh) + '</em></span>' +
              '<span class="csx-ex__spec mono">' + l.thick.toFixed(1) + ' cm</span>' +
              '</button></li>';
          }).join('') +
        '</ol>' +
        '<div class="csx-ex__info" data-ex-info></div>' +
        '<p class="csx-ex__hint mono">' + tx('DRAG TO ORBIT · CLICK A LAYER TO ISOLATE', '拖拽旋转 · 点击图层单独查看') + '</p>' +
      '</div>' +
    '</div>';

  var canvas = stage.querySelector('[data-ex-canvas]');
  var labs = stage.querySelector('[data-ex-labs]');
  var hud = stage.querySelector('[data-ex-hud]');
  var info = stage.querySelector('[data-ex-info]');
  var range = stage.querySelector('[data-ex-range]');
  var out = stage.querySelector('[data-ex-out]');
  var rows = stage.querySelectorAll('[data-ex-row]');
  var nogl = stage.querySelector('[data-ex-nogl]');

  /* label nodes exist before WebGL boots so the panel is useful without it */
  labs.innerHTML = LAYERS.map(function (l, i) {
    return '<div class="csx-ex__lab" data-lab="' + i + '"><i></i><b class="mono">' + (i < 9 ? '0' : '') + (i + 1) + '</b>' +
      '<span>' + tx(l.en, l.zh) + '</span></div>';
  }).join('');

  var active = -1;
  var e = 0.62, target = 0.62;

  range.value = '62';
  out.textContent = '62%';

  function describe(i) {
    var l = LAYERS[i];
    info.innerHTML =
      '<p class="csx-ex__iname"><b>' + l.id + '</b> <span>' + tx(l.en, l.zh) + '</span></p>' +
      '<dl><div><dt>' + tx('MATERIAL', '材料') + '</dt><dd>' + l.mat + '</dd></div>' +
      '<div><dt>' + tx('THICKNESS', '厚度') + '</dt><dd>' + l.thick.toFixed(1) + ' cm</dd></div></dl>' +
      '<p class="csx-ex__inote">' + tx(l.en2, l.zh2) + '</p>';
    hud.textContent = 'LAYER ' + (i < 9 ? '0' : '') + (i + 1) + ' / 05 · ' + l.id;
    rows.forEach(function (r, k) { r.classList.toggle('is-on', k === i); });
  }

  function showAll() {
    hud.textContent = 'ALL 05 LAYERS';
    info.innerHTML =
      '<p class="csx-ex__iname"><b>STACK</b> <span>' + tx('five layers, cover to shell', '五层结构，外套到底壳') + '</span></p>' +
      '<p class="csx-ex__inote">' + tx(
        'Select a layer to isolate it, or drag the explode slider to open the stack.',
        '选择一层单独查看，或拖动爆炸滑块把结构拆开。') + '</p>';
    rows.forEach(function (r) { r.classList.remove('is-on'); });
  }

  function setActive(i) {
    active = i;
    if (i >= 0) describe(i); else showAll();
    if (!api) return;
    for (var k = 0; k < meshes.length; k++) {
      var m = meshes[k];
      var on = i < 0 || k === i;
      var mat = m.userData.mat;
      mat.opacity = on ? LAYERS[k].op : 0.09;
      mat.emissive.setHex(k === i ? 0x141d06 : (m.userData.baseEmis || 0x000000));
      mat.emissiveIntensity = k === i ? 1.6 : 1;
      /* a dimmed layer must not write depth, or it clips the layer behind it */
      mat.depthWrite = on ? LAYERS[k].op > 0.9 : false;
    }
    draw();
  }

  describe(0);
  rows.forEach(function (r, i) {
    r.addEventListener('click', function () { setActive(active === i ? -1 : i); });
  });

  range.addEventListener('input', function () {
    target = +range.value / 100;
    out.textContent = Math.round(target * 100) + '%';
    if (!api || api.reduced) { e = target; apply(); draw(); }
  });

  setActive(-1);

  var api = null, pivot = null, meshes = [], guide = null, envRT = null;
  var raycaster = null, projected = null;
  var yaw = 0, pitch = 0, yawT = 0, pitchT = 0, touched = false;
  var drag = null;

  function apply() {
    var cy = MID_STACK + (MID_BLOWN - MID_STACK) * e;
    for (var i = 0; i < meshes.length; i++) {
      var y = STACK[i] + (BLOWN[i] - STACK[i]) * e;
      meshes[i].position.set(0, y - cy, 0);
      /* the two air cells open sideways as well as upward */
      if (LAYERS[i].id === 'CELLS') {
        var spread = 1 + e * 0.2;
        meshes[i].children.forEach(function (c, ci) {
          c.position.x = (ci === 0 ? -1 : 1) * 1.12 * spread;
        });
      }
    }
    if (guide && meshes.length) {
      var top = -9, bot = 9;
      for (var g = 0; g < meshes.length; g++) {
        top = Math.max(top, meshes[g].position.y);
        bot = Math.min(bot, meshes[g].position.y);
      }
      top += 0.42; bot -= 0.3;
      guide.scale.y = Math.max(0.001, (top - bot) / 2);
      guide.position.set(LABEL_X - 0.1, (top + bot) / 2, 0);
    }
  }

  function draw() {
    if (!api) return;
    api.renderer.render(api.scene, api.camera);
  }

  function updateLabels() {
    if (!api) return;
    var r = api.size;
    for (var i = 0; i < meshes.length; i++) {
      var el = labs.children[i];
      if (!el) continue;
      projected.set(LABEL_X, meshes[i].position.y, 0);
      projected.applyMatrix4(pivot.matrixWorld);
      projected.project(api.camera);
      var x = (projected.x * 0.5 + 0.5) * r.w;
      var y = (-projected.y * 0.5 + 0.5) * r.h;
      el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      el.style.opacity = active < 0 || active === i ? '1' : '.28';
    }
  }

  loadThree().then(function (THREE) {
    if (!THREE) { nogl.hidden = false; canvas.style.display = 'none'; return; }
    THREE_SHAPE = THREE.Shape;

    api = boot(THREE, canvas, { tier: pickTier(), fov: 32, exposure: 1.0 });
    api.camera.position.set(0, 0, 12.8);
    api.camera.lookAt(0, 0, 0);
    if (!api) { nogl.hidden = false; canvas.style.display = 'none'; return; }

    var scene = api.scene;
    pivot = new THREE.Group();
    pivot.rotation.x = BASE_PITCH;
    scene.add(pivot);

    envRT = studioEnvironment(THREE, api.renderer, 0x8d97a0);
    scene.environment = envRT.texture;

    var key = new THREE.DirectionalLight(0xffffff, 2.0);
    key.position.set(2.4, 5.2, 3.6);
    scene.add(key);
    var fill = new THREE.DirectionalLight(0xdfe6ff, 0.7);
    fill.position.set(-3.4, 1.6, -2.2);
    scene.add(fill);

    LAYERS.forEach(function (l, i) {
      var mat = new THREE.MeshPhysicalMaterial({
        color: l.color, metalness: l.metal, roughness: l.rough,
        transparent: true, opacity: l.op, depthWrite: l.op > 0.9,
        clearcoat: l.id === 'CELLS' ? 0.8 : 0.12,
        emissive: new THREE.Color(l.emis || 0x000000),
        emissiveIntensity: 1,
        clearcoatRoughness: 0.35,
        envMapIntensity: 0.85
      });
      var mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat);

      if (l.id === 'CELLS') {
        var cap = new THREE.CapsuleGeometry(0.27, 2.4, 6, 18);
        cap.rotateX(Math.PI / 2);
        for (var c = 0; c < 2; c++) {
          var cell = new THREE.Mesh(cap, mat);
          cell.position.set(c === 0 ? -1.12 : 1.12, 0, 0);
          mesh.add(cell);
        }
      } else {
        mesh.geometry.dispose();
        mesh.geometry = extrude(THREE, l, !!l.hole);
      }
      mesh.userData.mat = mat;
      mesh.userData.baseEmis = l.emis || 0x000000;
      mesh.userData.layer = i;
      pivot.add(mesh);
      meshes.push(mesh);
      api.track(mesh);
    });

    /* dashed axis through the stack, drawn in 2D-safe screen-ish space */
    var gpts = [new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 1, 0)];
    var ggeo = new THREE.BufferGeometry().setFromPoints(gpts);
    guide = new THREE.Line(ggeo, new THREE.LineDashedMaterial({
      color: 0x777d83, dashSize: 0.06, gapSize: 0.07, transparent: true, opacity: 0.38
    }));
    guide.computeLineDistances();
    pivot.add(guide);
    api.track(guide);

    raycaster = new THREE.Raycaster();
    projected = new THREE.Vector3();

    apply();
    setActive(-1);
    draw();

    /* inspection hook — used by the QA script to read draw calls / triangles */
    window.__kasperEx = api;

    api.onFrame(function (dt, t) {
      if (!api.reduced && !touched) yawT = Math.sin(t * 0.16) * 0.26;
      if (Math.abs(target - e) > 0.0006) {
        e += (target - e) * (1 - Math.pow(0.0009, dt));
        apply();
      }
      yaw += (yawT - yaw) * (1 - Math.pow(0.002, dt));
      pitch += (pitchT - pitch) * (1 - Math.pow(0.002, dt));
      pivot.rotation.y = yaw;
      pivot.rotation.x = BASE_PITCH + pitch;
      pivot.updateMatrixWorld(true);
      updateLabels();
    });

    api.start();

    /* ---------- pointer: drag to orbit, click to isolate ---------- */
    canvas.style.cursor = 'grab';
    canvas.addEventListener('pointerdown', function (ev) {
      drag = { x: ev.clientX, y: ev.clientY, yaw: yawT, pitch: pitchT, moved: 0 };
      canvas.setPointerCapture && canvas.setPointerCapture(ev.pointerId);
      canvas.style.cursor = 'grabbing';
      touched = true;
    });
    canvas.addEventListener('pointermove', function (ev) {
      if (!drag) return;
      var dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
      drag.moved = Math.max(drag.moved, Math.abs(dx) + Math.abs(dy));
      yawT = drag.yaw + dx * 0.0075;
      pitchT = Math.max(-0.5, Math.min(0.5, drag.pitch + dy * 0.005));
      if (api.reduced) { yaw = yawT; pitch = pitchT; pivot.rotation.y = yaw; pivot.rotation.x = BASE_PITCH + pitch; draw(); updateLabels(); }
    });
    function endDrag(ev) {
      if (!drag) return;
      var wasClick = drag.moved < 7;
      drag = null;
      canvas.style.cursor = 'grab';
      if (!wasClick || !ev) return;
      var r = canvas.getBoundingClientRect();
      var ndc = new THREE.Vector2(
        ((ev.clientX - r.left) / r.width) * 2 - 1,
        -(((ev.clientY - r.top) / r.height) * 2 - 1)
      );
      raycaster.setFromCamera(ndc, api.camera);
      var hit = raycaster.intersectObjects(meshes, true);
      if (!hit.length) { setActive(-1); return; }
      var obj = hit[0].object;
      while (obj && obj.userData.layer == null) obj = obj.parent;
      if (obj) setActive(active === obj.userData.layer ? -1 : obj.userData.layer);
    }
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', function () { drag = null; canvas.style.cursor = 'grab'; });
  });

  /* rebuild-safe: return a disposer that the mount code can call */
  return function dispose() {
    if (api) { api.dispose(); api = null; }
    if (envRT) { envRT.dispose && envRT.dispose(); envRT = null; }
  };
}

/* ------------------------------------------------------------------ mount */
var mounted = null;

function init() {
  var host = document.querySelector('[data-csx="' + KIND + '"] [data-csx-stage]');
  if (!host) return;
  if (mounted) { try { mounted(); } catch (e) {} mounted = null; }
  mounted = build(host);
}

document.addEventListener('kasper:case', init);
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
