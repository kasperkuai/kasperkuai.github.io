/* KASPER® — Smart Beauty Pillow / EXPLODED STRUCTURE
   A real WebGL scene. The geometry is authored in Blender (_src/blender) and
   shipped as one GLB with a per-part manifest; this file only moves those parts
   along the vectors the 3D file declares. Orbit-draggable, click to isolate a
   part, hover near the assembly to open it, callout leaders projected from each
   part's 3D anchor to a fixed caption column.

   Honesty note: the geometry is a reconstruction from the paper's structural
   description and the design board — a diagram of the concept, not production
   CAD. Performance figures that appear in the captions come from the published
   paper; dimensions are schematic. The page says both things. */

import { boot, pickTier, loadThree } from './engine.js';

var KIND = 'explode';

function lang() { return document.documentElement.lang === 'zh-CN' ? 'zh' : 'en'; }
function tx(en, zh) { return lang() === 'zh' ? zh : en; }

/* ---------------------------------------------------------------------------
   The assembly. Ten real parts, authored in Blender (see _src/blender), exported
   as one GLB plus a manifest that carries each part's assembled anchor and its
   explode offset. The web side never invents geometry: it only moves the parts
   along the vectors the 3D file declares. */

var MODULES = [
  {
    id: 'HOOD', code: '01',
    en: 'Neck curve adaptive hood', zh: '颈弧自适应头罩',
    mat: 'Soft-touch PC + fabric wrap', spec: 'R 500 mm',
    en2: 'The shell the cheek rests on. Its crown carries the engraved smile and the three contact pips; the curve underneath sets the cervical angle the pillow holds.',
    zh2: '脸颊真正接触的那层壳。正面是刻出的笑弧与三颗触点，背面的曲率决定了枕头维持的颈角。',
    side: 'right'
  },
  {
    id: 'RING', code: '02',
    en: 'Skin contact layer', zh: '亲肤接触层',
    mat: 'Knitted fabric, 2 mm', spec: '⌀ 604 mm',
    en2: 'A soft ring between hood and shell. It takes the pressure the rigid shell would otherwise put on the jaw.',
    zh2: '头罩与主体之间的一圈软层。它替硬壳接住本该压在颌骨上的力。',
    side: 'left'
  },
  {
    id: 'POD_L', code: '03',
    en: 'Acoustic pod, left', zh: '左侧声学舱',
    mat: 'Aluminium grille + copper ring', spec: '⌀ 304 mm',
    en2: 'One of two speaker pods. The concentric grille is a stiffening structure as much as an acoustic one.',
    zh2: '两个声学舱之一。同心格栅既是声学结构，也是加强筋。',
    side: 'left'
  },
  {
    id: 'POD_R', code: '04',
    en: 'Acoustic pod, right', zh: '右侧声学舱',
    mat: 'Aluminium grille + copper ring', spec: '⌀ 304 mm',
    en2: 'Mirror pod. Together they carry low-frequency masking, which is the part of the product you feel rather than hear.',
    zh2: '镜像的另一只。两者一起承担低频遮蔽——那是产品的「体感」部分，不是听到的部分。',
    side: 'right'
  },
  {
    id: 'ROLL', code: '05',
    en: 'Front bolster roll', zh: '前滚枕',
    mat: 'Memory foam + copper caps', spec: 'L 1200 mm',
    en2: 'The roll under the chin. It is the only part that moves with the sleeper, so it is deliberately the softest.',
    zh2: '下巴下面那根滚枕。它是唯一会跟着睡姿走的部件，所以刻意做得最软。',
    side: 'right'
  },
  {
    id: 'SHELL', code: '06',
    en: 'Main shell', zh: '主体外壳',
    mat: 'PC/ABS, soft-touch', spec: '920 × 640 mm',
    en2: 'The saddle that ties the pods, the roll and the hood together, and the part every other module bolts to.',
    zh2: '把声学舱、滚枕与头罩连成一件的马鞍形主体，也是其他模块的安装基准。',
    side: 'left'
  },
  {
    id: 'LIGHT', code: '07',
    en: 'Status light bar', zh: '状态光带',
    mat: 'Smoked glass + LED', spec: '30 × 185 mm',
    en2: 'The only light on the product, and the only control surface: it dims with the room instead of glowing at you at 3 a.m.',
    zh2: '产品上唯一的光，也是唯一的控制面：它随房间变暗，而不是在凌晨三点亮着你。',
    side: 'left'
  },
  {
    id: 'TUBES', code: '08',
    en: 'PE hollow-tube array', zh: 'PE 空心管阵列',
    mat: 'Polyethylene, 30 mm', spec: '36 units',
    en2: 'Thirty-six hollow tubes under the shell. They spread point load across the whole contact face instead of one spot.',
    zh2: '壳体下方三十六根空心管。把点载荷摊到整个接触面，而不是一个点上。',
    side: 'right'
  },
  {
    id: 'PCB', code: '09',
    en: 'Main control board', zh: '主控板',
    mat: 'FR-4, 4-layer', spec: '620 × 420 mm',
    en2: 'Sensing, radio and pump drive on one board. Placed low and forward so the antenna is not shadowed by the battery.',
    zh2: '传感、无线与泵驱动集中在一块板上。位置压低靠前，避免天线被电池遮挡。',
    side: 'left'
  },
  {
    id: 'BATTERY', code: '10',
    en: 'Li-ion pack', zh: '锂电池组',
    mat: 'Li-ion, 5000 mAh', spec: '340 × 220 mm',
    en2: 'A single pack in the base. It is the heaviest module, which is why it sits at the bottom and never moves.',
    zh2: '底座里的一整块电池。它是最重的模块，所以放在最底部，也从不移动。',
    side: 'right'
  },
  {
    id: 'FRAME', code: '11',
    en: 'Support frame', zh: '支撑底架',
    mat: 'Glass-filled nylon', spec: '840 × 600 mm',
    en2: 'The tray everything bolts to. Its rim is the only rigid line in a product that is otherwise all soft surfaces.',
    zh2: '所有部件的安装托盘。它的一圈边框，是这个全是软面的产品里唯一的硬线。',
    side: 'left'
  }
];

var BASE_PITCH = 0.26;
var LABEL_GAP = 30;      /* minimum px between two callouts in one column */

/* ---------------------------------------------------------------------------
   Small geometry helpers
   ------------------------------------------------------------------------- */

function roundRect(THREE, w, d, r) {
  var s = new THREE.Shape();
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

function slab(THREE, w, d, h, r, bevel) {
  var shape = roundRect(THREE, w, d, Math.min(r, Math.min(w, d) / 2 - 0.01));
  var geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.02, h - (bevel || 0) * 2),
    bevelEnabled: bevel > 0,
    bevelThickness: bevel || 0,
    bevelSize: (bevel || 0) * 0.9,
    bevelSegments: 2,
    curveSegments: 10
  });
  geo.rotateX(-Math.PI / 2);
  geo.center();
  return geo;
}

function frameShape(THREE, w, d, r, thickness) {
  var outer = roundRect(THREE, w, d, r);
  var inner = new THREE.Path();
  var iw = w - thickness * 2, id = d - thickness * 2, ir = Math.max(0.02, r - thickness);
  var x = -iw / 2, y = -id / 2;
  inner.moveTo(x + ir, y);
  inner.lineTo(x + iw - ir, y);
  inner.quadraticCurveTo(x + iw, y, x + iw, y + ir);
  inner.lineTo(x + iw, y + id - ir);
  inner.quadraticCurveTo(x + iw, y + id, x + iw - ir, y + id);
  inner.lineTo(x + ir, y + id);
  inner.quadraticCurveTo(x, y + id, x, y + id - ir);
  inner.lineTo(x, y + ir);
  inner.quadraticCurveTo(x, y, x + ir, y);
  outer.holes.push(inner);
  var geo = new THREE.ExtrudeGeometry(outer, {
    depth: 0.34, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03,
    bevelSegments: 2, curveSegments: 10
  });
  geo.rotateX(-Math.PI / 2);
  geo.center();
  return geo;
}

/* ---------------------------------------------------------------------------
   Materials
   ------------------------------------------------------------------------- */

function lightStudio(THREE, renderer) {
  var es = new THREE.Scene();
  var dome = new THREE.Mesh(
    new THREE.SphereGeometry(22, 24, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: {
        uTop: { value: new THREE.Color(0xf4f2fb) },
        uBot: { value: new THREE.Color(0xb9b6cc) }
      },
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 uTop; uniform vec3 uBot; varying vec3 vP; void main(){ float h = clamp(vP.y/22.0*0.5+0.5, 0.0, 1.0); gl_FragColor = vec4(mix(uBot, uTop, pow(h,0.9)), 1.0); }'
    })
  );
  es.add(dome);
  var plane = new THREE.PlaneGeometry(1, 1);
  [
    { p: [1.5, 7.0, 2.0], s: [9, 5], c: 0xffffff, i: 2.6 },
    { p: [-6.0, 2.0, 1.0], s: [2.5, 9], c: 0xffffff, i: 1.7 },
    { p: [6.0, -1.0, 0.0], s: [2.0, 7], c: 0xe8e6ff, i: 1.2 }
  ].forEach(function (o) {
    var m = new THREE.Mesh(plane, new THREE.MeshBasicMaterial({
      color: new THREE.Color(o.c).multiplyScalar(o.i), side: THREE.DoubleSide
    }));
    m.position.set(o.p[0], o.p[1], o.p[2]);
    m.scale.set(o.s[0], o.s[1], 1);
    m.lookAt(0, 0, 0);
    es.add(m);
  });
  var pmrem = new THREE.PMREMGenerator(renderer);
  var rt = pmrem.fromScene(es, 0.02);
  pmrem.dispose();
  es.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
  return rt;
}

function materials(THREE) {
  var M = {};
  function p(opts) { return new THREE.MeshPhysicalMaterial(opts); }
  M.shell = p({ color: 0xf0ece2, roughness: 0.48, metalness: 0.02, clearcoat: 0.35, clearcoatRoughness: 0.4, envMapIntensity: 0.75 });
  M.shellIn = p({ color: 0xdcd6c8, roughness: 0.62, metalness: 0.02, clearcoat: 0.2, envMapIntensity: 0.6 });
  M.shellDark = p({ color: 0x2a2c31, roughness: 0.42, metalness: 0.1, clearcoat: 0.4, envMapIntensity: 0.7 });
  M.metal = p({ color: 0xcfd3d8, roughness: 0.26, metalness: 1, envMapIntensity: 1.0 });
  M.chrome = p({ color: 0xe6e8ec, roughness: 0.14, metalness: 1, envMapIntensity: 1.15 });
  M.copper = p({ color: 0xb87a4b, roughness: 0.32, metalness: 0.95, envMapIntensity: 0.95 });
  M.pcb = p({ color: 0x2f6b52, roughness: 0.62, metalness: 0.08, envMapIntensity: 0.5 });
  M.chip = p({ color: 0x23262a, roughness: 0.55, metalness: 0.2, envMapIntensity: 0.5 });
  M.glass = p({ color: 0x11141a, roughness: 0.08, metalness: 0.3, clearcoat: 1, envMapIntensity: 1.1 });
  M.battery = p({ color: 0x35383e, roughness: 0.5, metalness: 0.35, envMapIntensity: 0.7 });
  M.soft = p({ color: 0xe4dfd2, roughness: 0.72, metalness: 0.0, transparent: true, opacity: 0.92, envMapIntensity: 0.6 });
  M.honey = p({ color: 0xcfc7b2, roughness: 0.55, metalness: 0.0, transparent: true, opacity: 0.92, envMapIntensity: 0.6 });
  M.tube = p({ color: 0xc4cad2, roughness: 0.34, metalness: 0.35, side: THREE.DoubleSide, envMapIntensity: 0.9 });
  M.silicone = p({ color: 0xb9c2c4, roughness: 0.8, metalness: 0.0, envMapIntensity: 0.5 });
  M.accent = p({ color: 0xc7ff4d, roughness: 0.4, metalness: 0.1, emissive: 0x2a3a08, emissiveIntensity: 1, envMapIntensity: 0.6 });
  return M;
}

/* ---------------------------------------------------------------------------
   Module builders. Each returns a Group centred on its own origin; the mount
   code moves the group along Y.
   ------------------------------------------------------------------------- */

/* ---------------------------------------------------------------------------
   Assembly loader. The GLB from Blender is the only source of geometry; each
   exported node is reparented into the empty group that owns its anchor. */

var ASSEMBLY_URL = 'assets/models/pillow-assembly.glb';
var MANIFEST_URL = 'assets/models/pillow-parts.json';

function loadAssembly(THREE, onReady, onFail) {
  import('three/addons/loaders/GLTFLoader.js').then(function (mod) {
    Promise.all([
      new Promise(function (res, rej) {
        new mod.GLTFLoader().load(ASSEMBLY_URL, res, undefined, rej);
      }),
      fetch(MANIFEST_URL).then(function (r) { return r.json(); }).catch(function () { return null; })
    ]).then(function (out) {
      onReady(out[0], out[1]);
    }).catch(onFail);
  }).catch(onFail);
}

/* ---------------------------------------------------------------------------
   Mount
   ------------------------------------------------------------------------- */

function build(stage) {
  stage.innerHTML =
    '<div class="csx-ex is-light">' +
      '<div class="csx-ex__stage">' +
        '<canvas class="csx-ex__canvas" data-ex-canvas role="img" aria-label="' +
          tx('Interactive exploded view of the pillow assembly', '枕头总成的可交互爆炸视图') + '"></canvas>' +
        '<svg class="csx-ex__lead" data-ex-lead aria-hidden="true"></svg>' +
        '<div class="csx-ex__labs" data-ex-labs></div>' +
        '<div class="csx-ex__hud mono"><span data-ex-hud></span><span class="csx-ex__sim">' +
          tx('SCHEMATIC · NOT PRODUCTION CAD', '结构示意 · 非生产图纸') + '</span></div>' +
        '<p class="csx-ex__nogl" data-ex-nogl hidden>' +
          tx('WebGL is unavailable here, so the 3D layer is skipped. The module list stays readable.',
             '此环境不支持 WebGL，3D 层已跳过。模组列表仍然可读。') + '</p>' +
      '</div>' +
      '<div class="csx-ex__panel">' +
        '<div class="csx-ex__ctl">' +
          '<label class="mono" for="ex-range">' + tx('EXPLODE', '爆炸') + '</label>' +
          '<input id="ex-range" type="range" min="0" max="100" value="0" data-ex-range>' +
          '<output class="mono" data-ex-out>0%</output>' +
        '</div>' +
        '<ol class="csx-ex__list" data-ex-list>' +
          MODULES.map(function (m, i) {
            return '<li><button type="button" class="csx-ex__row" data-ex-row="' + i + '">' +
              '<span class="csx-ex__no mono">' + m.code.slice(1) + '</span>' +
              '<span class="csx-ex__rowm"><b>' + m.id + '</b><em>' + tx(m.en, m.zh) + '</em></span>' +
              '<span class="csx-ex__spec mono">' + tx(m.spec, m.spec) + '</span>' +
              '</button></li>';
          }).join('') +
        '</ol>' +
        '<div class="csx-ex__info" data-ex-info></div>' +
        '<p class="csx-ex__hint mono">' + tx('DRAG TO ORBIT · CLICK A MODULE TO ISOLATE', '拖拽旋转 · 点击模组单独查看') + '</p>' +
      '</div>' +
    '</div>';

  var canvas = stage.querySelector('[data-ex-canvas]');
  var labs = stage.querySelector('[data-ex-labs]');
  var lead = stage.querySelector('[data-ex-lead]');
  var hud = stage.querySelector('[data-ex-hud]');
  var info = stage.querySelector('[data-ex-info]');
  var range = stage.querySelector('[data-ex-range]');
  var out = stage.querySelector('[data-ex-out]');
  var rows = Array.prototype.slice.call(stage.querySelectorAll('[data-ex-row]'));
  var nogl = stage.querySelector('[data-ex-nogl]');

  labs.innerHTML = MODULES.map(function (m, i) {
    return '<button class="csx-ex__lab is-' + m.side + '" type="button" data-lab="' + i + '">' +
      '<b class="mono">' + m.code + '</b>' +
      '<span>' + tx(m.en, m.zh) + '</span></button>';
  }).join('');

  var SVGC = 'http://www.w3.org/2000/svg';
  var lines = MODULES.map(function (m) {
    var poly = document.createElementNS(SVGC, 'polyline');
    poly.setAttribute('class', 'csx-ex__ln is-' + m.side);
    lead.appendChild(poly);
    var dot = document.createElementNS(SVGC, 'circle');
    dot.setAttribute('r', '2.6');
    dot.setAttribute('class', 'csx-ex__dot is-' + m.side);
    lead.appendChild(dot);
    return { poly: poly, dot: dot };
  });

  var active = -1;
  var e = 0, target = 0, locked = false;

  function describe(i) {
    var m = MODULES[i];
    info.innerHTML =
      '<p class="csx-ex__iname"><b>' + m.id + '</b> <span>' + tx(m.en, m.zh) + '</span></p>' +
      '<dl><div><dt>' + tx('MATERIAL', '材料') + '</dt><dd>' + m.mat + '</dd></div>' +
      '<div><dt>' + tx('KEY SPEC', '关键规格') + '</dt><dd>' + m.spec + '</dd></div></dl>' +
      '<p class="csx-ex__inote">' + tx(m.en2, m.zh2) + '</p>';
    hud.textContent = m.code + ' / ' + MODULES.length + ' · ' + m.id;
    rows.forEach(function (r, k) { r.classList.toggle('is-on', k === i); });
    labEls.forEach(function (l, k) { l.classList.toggle('is-on', k === i); });
    if (groups[i]) groups[i].position.z = 0;
  }

  function showAll() {
    hud.textContent = tx('ASSEMBLY · ' + MODULES.length + ' PARTS', '总成 · ' + MODULES.length + ' 个部件');
    info.innerHTML =
      '<p class="csx-ex__iname"><b>' + tx('STACK', '总成') + '</b> <span>' +
        tx('eleven parts, frame to hood', '十一个部件，从底架到头罩') + '</span></p>' +
      '<p class="csx-ex__inote">' + tx(
        'Select a module to read its material and spec, or drag the slider to open the stack.',
        '选择一个模组查看材料与规格，或拖动滑块把结构拆开。') + '</p>';
    rows.forEach(function (r) { r.classList.remove('is-on'); });
    labEls.forEach(function (l) { l.classList.remove('is-on'); });
  }

  var labEls = Array.prototype.slice.call(labs.children);

  function setActive(i) {
    active = i;
    if (i >= 0) describe(i); else showAll();
    if (!api) return;
    for (var k = 0; k < groups.length; k++) {
      var on = i < 0 || k === i;
      groups[k].traverse(function (o) {
        if (!o.material || !o.material.__base) return;
        o.material.opacity = on ? o.material.__base.op : 0.07;
        o.material.transparent = !on || o.material.__base.op < 1;
        o.material.depthWrite = on && o.material.__base.op > 0.6;
        o.material.needsUpdate = false;
      });
    }
    draw();
  }

  rows.forEach(function (r, i) {
    r.addEventListener('click', function () { setActive(active === i ? -1 : i); });
    r.addEventListener('mouseenter', function () { if (api && !api.reduced) hover = i; });
    r.addEventListener('mouseleave', function () { hover = -1; });
  });
  labEls.forEach(function (l, i) {
    l.addEventListener('click', function () { setActive(active === i ? -1 : i); });
    l.addEventListener('mouseenter', function () { if (api && !api.reduced) hover = i; });
    l.addEventListener('mouseleave', function () { hover = -1; });
  });

  range.addEventListener('input', function () {
    locked = true;
    target = +range.value / 100;
    out.textContent = Math.round(target * 100) + '%';
    if (!api || api.reduced) { e = target; apply(); layoutLabels(); draw(); }
  });

  var api = null, pivot = null, groups = [], meshes = [], envRT = null;
  var raycaster = null, projected = null, meshLib = null;
  var yaw = -0.34, pitch = 0, yawT = -0.34, pitchT = 0, touched = false;
  var drag = null, hover = -1;
  var camZ = 18.2;

  var PART_STATE = [];   /* {anchor:Vector3, off:Vector3, delay} once the manifest lands */

  function ease(x) { return x < 0 ? 0 : (x > 1 ? 1 : x * x * (3 - 2 * x)); }

  function apply() {
    for (var i = 0; i < groups.length; i++) {
      var st = PART_STATE[i];
      if (!st) continue;
      var k = ease((e - st.delay) / Math.max(0.001, 1 - st.delay));
      groups[i].position.set(
        st.anchor.x + st.off.x * k,
        st.anchor.y + st.off.y * k,
        st.anchor.z + st.off.z * k
      );
    }
    if (api) camZ = 14.0 + e * 9.2;
  }

  /* ---- framing -------------------------------------------------------------
     The shell is now a scanned body rather than a thin slab, so the assembly is
     taller than the old hand-tuned framing assumed. Measure the twelve module
     boxes once, then derive the camera distance and the vertical offset from the
     live extent: the stack stays centred and fully in frame at any explode value,
     and the camera dollies out instead of cropping the top. */
  var boxCache = [], boxesReady = false;

  function measure() {
    if (!meshLib) return;
    boxCache.length = 0;
    var inv = new meshLib.Matrix4();
    var tmp = new meshLib.Box3();
    for (var i = 0; i < groups.length; i++) {
      var g = groups[i];
      g.updateMatrixWorld(true);
      /* world-space bbox folded back into the group's own frame, so fitView can
         simply add the group's position instead of mixing coordinate spaces */
      inv.copy(g.matrixWorld).invert();
      var box = new meshLib.Box3();
      var any = false;
      g.traverse(function (o) {
        if (!o.isMesh || !o.geometry) return;
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        tmp.copy(o.geometry.boundingBox);
        tmp.applyMatrix4(o.matrixWorld);
        tmp.applyMatrix4(inv);
        box.union(tmp);
        any = true;
      });
      if (!any) box.makeEmpty();
      boxCache.push(box);
    }
    boxesReady = true;
  }

  function fitView() {
    /* The assembly is authored, not generated, so its extent is known: 1.52 m
       tall when closed, about 3.9 m once the eleven parts are spread. Framing
       is a straight interpolation of those two numbers — predictable, and it
       cannot drift when a part's bounding box comes back empty. */
    var cy = 0.64 + e * 1.26;
    camZ = 5.95 + e * 4.05;
    return cy;
  }

  function draw() {
    if (!api) return;
    api.renderer.render(api.scene, api.camera);
  }

  /* Callouts: project each module's anchor, then push the captions apart so
     two of them never sit on top of the other. Left and right columns resolve
     independently. */
  var anchors = [];
  function layoutLabels() {
    if (!api) return;
    var r = api.size;
    var cols = { left: [], right: [] };

    for (var i = 0; i < groups.length; i++) {
      var g = groups[i];
      projected.set(0, 0, 0);
      projected.applyMatrix4(g.matrixWorld);
      projected.project(api.camera);
      var sx = (projected.x * 0.5 + 0.5) * r.w;
      var sy = (-projected.y * 0.5 + 0.5) * r.h;
      anchors[i] = { x: sx, y: sy };
      cols[MODULES[i].side].push(i);
    }

    ['left', 'right'].forEach(function (side) {
      var list = cols[side];
      list.sort(function (a, b) { return anchors[a].y - anchors[b].y; });
      var ys = list.map(function (i) { return anchors[i].y; });
      for (var k = 0; k < ys.length; k++) {
        if (k > 0) ys[k] = Math.max(ys[k], ys[k - 1] + LABEL_GAP);
      }
      var overflow = ys.length ? ys[ys.length - 1] - (r.h - 26) : 0;
      if (overflow > 0) for (var k2 = 0; k2 < ys.length; k2++) ys[k2] -= overflow;
      list.forEach(function (i, k) { anchors[i].ly = ys[k]; });
    });

    for (var j = 0; j < groups.length; j++) {
      var a = anchors[j];
      var el = labEls[j];
      var left = MODULES[j].side === 'left';
      var colX = left ? 22 : r.w - 22;
      var elbow = left ? Math.min(a.x - 26, colX + 150) : Math.max(a.x + 26, colX - 150);
      el.style.transform = 'translate(' + colX.toFixed(1) + 'px,' + a.ly.toFixed(1) + 'px) translate(' +
        (left ? '0' : '-100%') + ',-50%)';
      el.classList.toggle('is-offscreen', a.ly < 10 || a.ly > r.h - 10);
      var p = lines[j];
      p.dot.setAttribute('cx', a.x.toFixed(1));
      p.dot.setAttribute('cy', a.y.toFixed(1));
      p.poly.setAttribute('points',
        a.x.toFixed(1) + ',' + a.y.toFixed(1) + ' ' +
        elbow.toFixed(1) + ',' + a.ly.toFixed(1) + ' ' +
        (left ? colX + 128 : colX - 128).toFixed(1) + ',' + a.ly.toFixed(1));
      var dim = active >= 0 && active !== j;
      p.poly.style.opacity = dim ? '.18' : (hover === j ? '.95' : '.55');
      p.dot.style.opacity = dim ? '.15' : (hover === j ? '1' : '.6');
      el.style.opacity = dim ? '.3' : '1';
    }
  }

  var mounted = null;

  loadThree().then(function (THREE) {
    if (!THREE) { nogl.hidden = false; canvas.style.display = 'none'; return; }
    meshLib = THREE;

    api = boot(THREE, canvas, { tier: pickTier(), fov: 30, exposure: 0.94 });
    if (!api) { nogl.hidden = false; canvas.style.display = 'none'; return; }

    var scene = api.scene;
    scene.background = null;
    pivot = new THREE.Group();
    pivot.rotation.x = BASE_PITCH;
    scene.add(pivot);

    envRT = lightStudio(THREE, api.renderer);
    scene.environment = envRT.texture;

    var M = materials(THREE);

    var hemi = new THREE.HemisphereLight(0xfff8ee, 0xa79d8b, 0.66);
    scene.add(hemi);
    var key = new THREE.DirectionalLight(0xfff2df, 3.15);
    key.position.set(3.4, 5.2, 3.4);
    scene.add(key);
    var rim = new THREE.DirectionalLight(0xffffff, 1.05);
    rim.position.set(-3.4, 1.2, -4.6);
    scene.add(rim);
    var fill = new THREE.DirectionalLight(0xe7e3ff, 0.55);
    fill.position.set(-4.2, 1.6, 2.0);
    scene.add(fill);
    var under = new THREE.DirectionalLight(0xbfc4d6, 0.35);
    under.position.set(0, -5, 1.5);
    scene.add(under);

    /* remember the authored opacity so isolation can restore it */
    Object.keys(M).forEach(function (k) {
      var mm = M[k];
      mm.__base = { op: mm.opacity };
      mm.userData = mm.userData || {};
    });

    MODULES.forEach(function (m, i) {
      var g = new THREE.Group();
      g.name = m.id;
      pivot.add(g);
      groups.push(g);
      api.track(g);
    });

    /* geometry arrives asynchronously; until it does the stage shows a quiet
       skeleton rather than a broken stack */
    loadAssembly(THREE, function (gltf, manifest) {
      var byId = {};
      (manifest && manifest.parts ? manifest.parts : []).forEach(function (p) {
        byId[p.id] = p;
      });
      var nodes = [];
      gltf.scene.traverse(function (o) { if (o.isMesh) nodes.push(o); });
      nodes.forEach(function (mesh) {
        var name = (mesh.parent && mesh.parent.name) || mesh.name || '';
        var idx = -1;
        for (var i = 0; i < MODULES.length; i++) {
          if (MODULES[i].id === name || MODULES[i].id === mesh.name) { idx = i; break; }
          /* Blender may suffix duplicates: POD_L.001 */
          if (name.indexOf(MODULES[i].id) === 0) { idx = i; break; }
        }
        if (idx < 0) return;
        var g = groups[idx];
        var fallback = byId[MODULES[idx].id];
        if (!PART_STATE[idx]) {
          PART_STATE[idx] = {
            anchor: g.position.clone(),
            off: new THREE.Vector3(),
            delay: 0
          };
        }
        if (fallback && fallback.anchor) {
          PART_STATE[idx].anchor.set(fallback.anchor[0], fallback.anchor[1], fallback.anchor[2]);
          PART_STATE[idx].off.set(fallback.offset[0], fallback.offset[1], fallback.offset[2]);
          PART_STATE[idx].delay = fallback.delay || 0;
        }
        var mat = mesh.material;
        if (mat) {
          mat.envMapIntensity = 0.55;
          mat.needsUpdate = true;
        }
        mesh.position.set(0, 0, 0);
        mesh.rotation.set(0, 0, 0);
        mesh.userData.module = idx;
        g.add(mesh);
        meshes.push(mesh);
      });
      groups.forEach(function (g, i) {
        if (!PART_STATE[i]) {
          PART_STATE[i] = { anchor: g.position.clone(), off: new THREE.Vector3(), delay: 0 };
        }
      });
      measure();
      apply();
      stage.classList.remove('is-loading');
    }, function () {
      stage.classList.add('is-empty');
      nogl.hidden = false;
    });

    /* a painted contact shadow keeps the parts from floating on a pale stage */
    var scv = document.createElement('canvas');
    scv.width = scv.height = 128;
    var sctx = scv.getContext('2d');
    var grd = sctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    grd.addColorStop(0, 'rgba(84,72,52,.46)');
    grd.addColorStop(0.45, 'rgba(84,72,52,.20)');
    grd.addColorStop(1, 'rgba(84,72,52,0)');
    sctx.fillStyle = grd;
    sctx.fillRect(0, 0, 128, 128);
    var shadowTex = new THREE.CanvasTexture(scv);
    var shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(7.4, 7.4),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -2.35;
    shadow.renderOrder = -1;
    pivot.add(shadow);

    raycaster = new THREE.Raycaster();
    projected = new THREE.Vector3();

    apply();
    showAll();
    api.camera.position.set(0, 0, fitView());
    api.camera.lookAt(0, 0, 0);

    api.onFrame(function (dt, t) {
      if (!api.reduced && !touched) yawT = -0.34 + Math.sin(t * 0.28) * 0.1;
      if (Math.abs(target - e) > 0.0004) {
        e += (target - e) * (1 - Math.pow(0.0015, dt));
        apply();
      }
      yaw += (yawT - yaw) * (1 - Math.pow(0.0025, dt));
      pitch += (pitchT - pitch) * (1 - Math.pow(0.0025, dt));
      pivot.rotation.y = yaw;
      pivot.rotation.x = BASE_PITCH + pitch;
      pivot.updateMatrixWorld(true);
      /* gentle breathing so the assembly never looks like a still */
      pivot.position.y = -(fitView()) + Math.sin(t * 0.5) * 0.02;
      api.camera.position.z += (camZ - api.camera.position.z) * Math.min(1, dt * 4.0);
      api.camera.lookAt(0, 0, 0);
      layoutLabels();
    });

    api.start();
    layoutLabels();
    draw();

    window.__kasperEx = {
      camera: api.camera, scene: scene, explode: function (v) { target = v; range.value = String(v * 100); },
      info: function () {
        return {
          modules: groups.length,
          meshes: meshes.length,
          explode: e,
          triangles: api.renderer.info.render.triangles,
          drawCalls: api.renderer.info.render.calls,
          labels: labEls.length,
          active: active
        };
      }
    };

    /* ---------- pointer ---------- */
    canvas.style.cursor = 'grab';
    canvas.addEventListener('pointerdown', function (ev) {
      drag = { x: ev.clientX, y: ev.clientY, yaw: yawT, pitch: pitchT, moved: 0 };
      canvas.setPointerCapture && canvas.setPointerCapture(ev.pointerId);
      canvas.style.cursor = 'grabbing';
      touched = true;
    });
    /* proximity: cursor inside the model's projected hull reaches for the
       parts before the user commits to a click */
    function proximity(ev) {
      if (locked || !groups.length) return;
      var r = canvas.getBoundingClientRect();
      var px = ev.clientX - r.left, py = ev.clientY - r.top;
      var best = 1e9;
      for (var i = 0; i < groups.length; i++) {
        var a = anchors[i];
        if (!a) continue;
        var d = Math.hypot(a.x - px, a.y - py);
        if (d < best) best = d;
      }
      target = best < 132 ? 1 : 0;
      range.value = String(Math.round(target * 100));
    }
    canvas.addEventListener('pointermove', function (ev) {
      proximity(ev);
      if (!drag) return;
      var dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
      drag.moved = Math.max(drag.moved, Math.abs(dx) + Math.abs(dy));
      yawT = drag.yaw + dx * 0.005;
      pitchT = Math.max(-0.34, Math.min(0.34, drag.pitch + dy * 0.003));
      if (api.reduced) {
        yaw = yawT; pitch = pitchT;
        pivot.rotation.y = yaw; pivot.rotation.x = BASE_PITCH + pitch;
        pivot.updateMatrixWorld(true);
        layoutLabels(); draw();
      }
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
      var hit = raycaster.intersectObjects(meshes, false);
      if (!hit.length) {
        /* empty space: unlock and let the assembly close again */
        locked = false;
        target = 0;
        range.value = '0';
        setActive(-1);
        return;
      }
      var idx = hit[0].object.userData.module;
      var same = hit[0].object.userData.module === active;
      setActive(same ? -1 : idx);
      if (!locked) {
        locked = true;
        target = 1;
        range.value = '100';
      }
    }
    canvas.addEventListener('pointerleave', function () {
      if (locked) return;
      target = 0;
      range.value = '0';
    });
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', function () { drag = null; canvas.style.cursor = 'grab'; });
  });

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
