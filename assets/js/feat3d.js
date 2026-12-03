/* ==========================================================================
   FEAT 3D — IRIDESCENT FORM: geometry + materials + living animation.
   The geometry (assets/js/iridescent-form.js) is two intertwined swept
   solids: a twisted Möbius band and a coil wound around it.

   MATERIALS
   BAND  — LIQUID CHROME. MeshPhysicalMaterial, metalness 1, roughness
           0.06, clearcoat 1. Its black/white flowing reflections come
           from the environment: the studio env below is painted with
           large white softboxes against large dark voids.
   WRAP  — TRANSPARENT IRIDESCENT GLASS. MeshPhysicalMaterial with real
           transmission (thickness 0.45, ior 1.5), full iridescence
           (pale blue / silver / violet), and a procedural roughness+bump
           map: fine grain, soft frosted patches, tiny bubble rings.

   ENVIRONMENT — a painted studio "HDRI": a 2048x1024 equirect canvas,
   PMREM-filtered. No external HDR file is fetched, so the page has no
   extra network weight.

   ANIMATION — a living sculpture, not a turntable. Everything is driven
   by accumulated time t (seconds, summed from delta time) so the speed
   is identical at any frame rate, and every motion is slow, sine-based
   and restrained:
     1. turntable: slow Y rotation, speed breathing gently (not constant
        — constant speed reads mechanical), eased in over ~2.5 s.
     2. float: two slow harmonics, total travel ~6 cm.
     3. glass breathing: the coil's vertices are displaced along their
        normals by two travelling waves (max ~0.018 world units — well
        inside the 0.083 self-clearance and 0.128 band clearance, so it
        can never intersect). Pure sine waves with integer cycles along
        the coil, so the seam stays closed.
     4. flowing light on the chrome: the key light sweeps slowly around
        its home direction, the rim light drifts on a small Lissajous,
        the violet accent breathes, and the chrome's env intensity
        shimmers — highlights travel across the metal.
     5. iridescence: the thin-film colours already shift with viewing
        angle as the form turns (that is physical, in the material);
        iridescenceIOR breathes slowly on top, so the hues drift.
     6. layering: the coil sways a few degrees relative to the band, so
        the two surfaces never read as one solid; the glass also
        refracts the chrome behind it, which is real depth.
   requestAnimationFrame, delta time throughout, infinite loop, nothing
   pre-rendered — no video, no GIF, no frame sequence.

   INTERACTION — Pointer Events on the stage, one raycast per frame
   against an invisible proxy sphere to tell "on the sculpture" from
   "on the empty stage". Mouse hover leans the model toward the cursor
   (clamped), the wheel dollies the camera a little only while the
   pointer is on the sculpture (else the page scrolls as normal), touch
   drags rotate the view while vertical swipes still scroll (the stage
   has touch-action: pan-y). Everything damps smoothly and eases back
   to default; the auto-rotation never stops. The old CSS tilt on the
   stage (interact.js) was removed for this section so the two tilts
   never stack.

   INTEGRATION — the scene lives only in the Featured Experiment
   section of the homepage: it touches nothing else, and the still
   image underneath is the fallback when WebGL is unavailable. The
   framing adapts to the screen (computeFit): desktop keeps the
   sculpture right of centre, narrow screens back the camera out and
   recentre it so the form is never cropped. WebGL resources are
   released on a real pagehide (not a bfcache park), and rendering
   pauses off-screen.

   OPTIMIZATION (2026-12-03 audit) — geometry is already light
   (~25k verts, ~49k tris; built once, never rebuilt per frame, no
   per-frame allocations). Fill rate is the cost — transmission
   renders the scene a second time — so quality adapts through DPR:
   start at 1.5 on touch devices or few-core machines, step down
   2 → 1.5 → 1.25 → 1 if sustained FPS drops below 40, never back up.
   The CSS Ken Burns drift and the flat light sweep are switched off
   while the 3D is live (they were drawn for the static photo; over
   live chrome they are redundant motion and a compositing cost every
   frame) — the photograph keeps them, and losing the GL context
   brings them back. A lost WebGL context degrades to the photo.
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
      renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (e) { return; /* keep the photograph */ }
    /* adaptive quality: the sculpture is ~25k verts, so the cost is
       fill rate — the transmission pass renders the scene a second
       time. DPR is the lever: start at 1.5 on touch devices or
       few-core machines, and step down if the frame rate sags. The
       governor only ever steps down, so it cannot oscillate. */
    var dprSteps = [2, 1.5, 1.25, 1];
    var dprIndex = 0;
    var coarsePointer = win.matchMedia('(pointer: coarse)').matches;
    var fewCores = (navigator.hardwareConcurrency || 8) <= 4;
    if (coarsePointer || fewCores) dprIndex = 1;
    renderer.setPixelRatio(Math.min(win.devicePixelRatio || 1, dprSteps[dprIndex]));
    /* a lost WebGL context degrades to the photograph instead of a
       frozen black canvas; three.js restores GPU resources itself,
       so on restore we just render again and resume. */
    var contextLost = false;
    canvas.addEventListener('webglcontextlost', function (e) {
      e.preventDefault();
      contextLost = true;
      if (raf !== null) { win.cancelAnimationFrame(raf); raf = null; }
      stage.classList.remove('is-gl');
    });
    canvas.addEventListener('webglcontextrestored', function () {
      contextLost = false;
      renderer.render(scene, camera);
      stage.classList.add('is-gl');
      if (visible && !reduced && raf === null) raf = win.requestAnimationFrame(frame);
    });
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
    var bandMesh = new THREE.Mesh(win.IridescentForm.toGeometry(THREE, form.band), chromeMat);
    var coilMesh = new THREE.Mesh(win.IridescentForm.toGeometry(THREE, form.wrap), glassMat);
    group.add(bandMesh);
    group.add(coilMesh);
    group.position.set(0.85, 0, 0);
    scene.add(group);

    /* ---- glass breathing: per-vertex state for the coil ------------- */
    var coilGeo = coilMesh.geometry;
    var coilBase = new Float32Array(coilGeo.attributes.position.array);
    var coilNormal = new Float32Array(coilGeo.attributes.normal.array);
    var coilU = new Float32Array(coilGeo.attributes.position.count);
    var uvAttr = coilGeo.attributes.uv;
    for (var vi = 0; vi < coilU.length; vi++) coilU[vi] = uvAttr.getX(vi);
    coilGeo.computeBoundingSphere();
    if (coilGeo.boundingSphere) coilGeo.boundingSphere.radius += 0.05;

    function deformCoil(time) {
      var pos = coilGeo.attributes.position;
      var arr = pos.array;
      var n = pos.count;
      for (var i = 0; i < n; i++) {
        var u = coilU[i];
        /* two travelling waves, integer cycles along the coil so the
           seam stays closed; max |d| = 0.018, far inside clearance */
        var d = 0.012 * Math.sin(u * 4 * Math.PI - time * 0.9)
              + 0.006 * Math.sin(u * 6 * Math.PI + time * 0.55);
        var i3 = i * 3;
        arr[i3]     = coilBase[i3]     + coilNormal[i3]     * d;
        arr[i3 + 1] = coilBase[i3 + 1] + coilNormal[i3 + 1] * d;
        arr[i3 + 2] = coilBase[i3 + 2] + coilNormal[i3 + 2] * d;
      }
      pos.needsUpdate = true;
    }

    /* ---- interaction: the model answers the pointer ------------------
       Pointer Events on the stage; the frame loop does the work
       (one raycast per frame, damped targets), handlers only record
       input. Nothing here touches the DOM layout — every response is
       a rotation inside the canvas or a camera dolly — so the page
       never jitters.
       - mouse hover on the sculpture: the model leans toward the
         cursor (X/Y tilt, clamped ±0.15 / ±0.22 rad) and yaws with it.
       - mouse leaves: everything eases back to default, slowly.
       - wheel: ONLY while the pointer is on the sculpture itself, the
         wheel dollies the camera a little (z 6.2–8.8) and the event is
         consumed; anywhere else it scrolls the page as normal, so
         scrolling is never trapped.
       - touch: horizontal drag rotates the view (clamped ±0.35 /
         ±0.2 rad) and eases back on release; vertical swipes still
         scroll the page (touch-action: pan-y on the stage).
       - auto-rotation never stops: pointer input only adds offsets. */
    var pointer = { x: 0, y: 0, inside: false, hovering: false, down: false, type: 'mouse', lastX: 0, lastY: 0 };
    var tilt = { x: 0, y: 0 };
    var tiltTarget = { x: 0, y: 0 };
    var drag = { yaw: 0, pitch: 0 };
    var dragTarget = { yaw: 0, pitch: 0 };
    var zoom = { z: 7.4, target: 7.4 };
    var hoverSlow = 1;
    var raycaster = new THREE.Raycaster();
    var pointerNDC = new THREE.Vector2();
    /* hover proxy: a sphere around the form, kept OUT of the scene so
       it never renders. Radius 1.85 covers the form (max extent
       ~1.75) with a little finger room. */
    var proxy = new THREE.Mesh(new THREE.SphereGeometry(1.85, 16, 12), new THREE.MeshBasicMaterial());
    function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
    function setPointer(e) {
      var r = stage.getBoundingClientRect();
      pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      pointer.y = ((e.clientY - r.top) / r.height) * 2 - 1;
      pointerNDC.set(pointer.x, -pointer.y);
      pointer.inside = true;
      pointer.type = e.pointerType || 'mouse';
    }
    stage.addEventListener('pointermove', function (e) {
      setPointer(e);
      if (pointer.down && pointer.type !== 'mouse') {
        var dx = e.clientX - pointer.lastX;
        var dy = e.clientY - pointer.lastY;
        dragTarget.yaw = clamp(dragTarget.yaw - dx * 0.004, -0.35, 0.35);
        dragTarget.pitch = clamp(dragTarget.pitch - dy * 0.003, -0.2, 0.2);
      }
      pointer.lastX = e.clientX;
      pointer.lastY = e.clientY;
    });
    stage.addEventListener('pointerdown', function (e) {
      setPointer(e);
      pointer.down = true;
      pointer.lastX = e.clientX;
      pointer.lastY = e.clientY;
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
    });
    function endPointer() {
      pointer.down = false;
      dragTarget.yaw = 0;
      dragTarget.pitch = 0;
      /* touch and pen leave the screen on release; the mouse may
         still be hovering, so only non-mouse pointers clear "inside" —
         otherwise the hover state (and the slowed turntable) would
         stick after the finger lifts. */
      if (pointer.type !== 'mouse') pointer.inside = false;
    }
    stage.addEventListener('pointerup', endPointer);
    stage.addEventListener('pointercancel', endPointer);
    stage.addEventListener('pointerleave', function () {
      pointer.inside = false;
      pointer.down = false;
      tiltTarget.x = 0;
      tiltTarget.y = 0;
    });
    stage.addEventListener('wheel', function (e) {
      if (!pointer.hovering) return; /* off the sculpture: page scrolls */
      e.preventDefault();
      e.stopPropagation(); /* keep it from Lenis: this wheel is a zoom */
      zoom.target = clamp(zoom.target + e.deltaY * 0.0012, fit.z - 1.2, fit.z + 1.4);
    }, { passive: false });

    /* ---- the living part: all motion from accumulated time ---------- */
    var t = 0;    /* animation time, seconds, summed from delta time */
    var spin = 0; /* accumulated turntable angle, radians */
    function animate(dt) {
      t += dt;
      /* interaction: hover test once per frame. The raycast against
         the proxy sphere is the source of truth for "on the sculpture";
         the pointer's screen position alone would also fire over the
         empty stage. (The Ken Burns drift on the stage wrapper is
         switched off while the 3D is live, so the mapping is exact.) */
      if (pointer.inside) {
        proxy.position.copy(group.position);
        proxy.updateMatrixWorld();
        raycaster.setFromCamera(pointerNDC, camera);
        pointer.hovering = raycaster.intersectObject(proxy, false).length > 0;
      } else {
        pointer.hovering = false;
      }
      if (pointer.down && pointer.type !== 'mouse') {
        /* touch drag owns the rotation while the finger is down; the
           hover tilt would otherwise stack on top of the drag. */
        tiltTarget.x = 0;
        tiltTarget.y = 0;
      } else if (pointer.hovering && !pointer.down) {
        /* mouse over the model: lean toward the cursor. Left and right
           give opposite yaw; the lights and the iridescence follow on
           their own, because the model turns against fixed lights. */
        tiltTarget.x = clamp(pointer.y * 0.15, -0.15, 0.15);
        tiltTarget.y = clamp(-pointer.x * 0.22, -0.22, 0.22);
      } else if (!pointer.down) {
        tiltTarget.x = 0;
        tiltTarget.y = 0;
      }
      /* follow fast, return slow — the model eases back to default
         instead of snapping. All damping is exponential in dt, so it
         feels the same at any frame rate. */
      var lam = pointer.hovering ? 4 : 1.4;
      tilt.x = THREE.MathUtils.damp(tilt.x, tiltTarget.x, lam, dt);
      tilt.y = THREE.MathUtils.damp(tilt.y, tiltTarget.y, lam, dt);
      drag.yaw = THREE.MathUtils.damp(drag.yaw, dragTarget.yaw, pointer.down ? 6 : 1.4, dt);
      drag.pitch = THREE.MathUtils.damp(drag.pitch, dragTarget.pitch, pointer.down ? 6 : 1.4, dt);
      /* resting on the model slows the turntable to 60% so it can be
         inspected; it never stops. */
      hoverSlow = THREE.MathUtils.damp(hoverSlow, pointer.hovering ? 0.6 : 1, 2, dt);
      zoom.z = THREE.MathUtils.damp(zoom.z, zoom.target, 5, dt);
      camera.position.z = zoom.z;
      /* 1. turntable: slow Y rotation, right-to-left. Speed breathes
         gently (0.19–0.31 rad/s) instead of running constant, and
         eases in over the first ~2.5 s so it never starts abruptly. */
      var ease = Math.min(1, t / 2.5);
      ease = ease * ease * (3 - 2 * ease);
      spin += dt * 0.25 * (1 + 0.25 * Math.sin(t * 0.08)) * ease * hoverSlow;
      group.rotation.y = -spin + tilt.y + drag.yaw;
      group.rotation.x = tilt.x + drag.pitch;
      /* 2. float: two slow harmonics, ~6 cm total travel */
      group.position.y = 0.05 * Math.sin(t * 0.5) + 0.015 * Math.sin(t * 0.83 + 1.3);
      /* framing: the sculpture's horizontal home eases with the screen */
      group.position.x = THREE.MathUtils.damp(group.position.x, fit.x, 3, dt);
      /* 3. glass breathing */
      deformCoil(t);
      /* 4. flowing light on the chrome: the key light sweeps slowly
         around its home direction (-4, 5, 6); the rim light drifts on
         a small Lissajous; the violet accent and the chrome's env
         intensity breathe. Highlights travel across the metal. */
      var a = -0.588 + 0.35 * Math.sin(t * 0.1);
      key.position.set(7.2 * Math.sin(a), 5 + 0.8 * Math.sin(t * 0.13), 7.2 * Math.cos(a));
      rim.position.set(-3.4 + 0.8 * Math.sin(t * 0.09),
                      -2.2 + 0.5 * Math.sin(t * 0.07 + 2),
                      2.4 + 0.6 * Math.sin(t * 0.12));
      violet.intensity = 6 + 1.5 * Math.sin(t * 0.7);
      chromeMat.envMapIntensity = 1.45 + 0.08 * Math.sin(t * 0.5);
      /* 5. iridescence drifts: thin-film colour already shifts with
         viewing angle as the form turns; the IOR breathes slowly on top */
      glassMat.iridescenceIOR = 1.3 + 0.06 * Math.sin(t * 0.42);
      /* 6. layering: the coil sways a few degrees relative to the band */
      coilMesh.rotation.y = 0.06 * Math.sin(t * 0.12);
    }

    /* framing that adapts to the screen: the desktop composition keeps
       the sculpture right of centre (x 0.85, camera z 7.4). On narrow
       screens the same framing would crop the form — the camera's
       half-width is tan(17°) * z * aspect, and the form spans ~1.75
       world units from the origin — so the camera backs out and the
       sculpture recentres as the stage narrows. The wheel-zoom range
       rides on the same base, so zooming never fights the fit. */
    var fit = { x: 0.85, z: 7.4 };
    function computeFit() {
      var a = camera.aspect;
      if (a >= 1.2) { fit.x = 0.85; fit.z = 7.4; }
      else if (a >= 0.85) { fit.x = 0.4; fit.z = 8.6; }
      else { fit.x = 0.1; fit.z = 9.8; }
      zoom.target = clamp(zoom.target, fit.z - 1.2, fit.z + 1.4);
      zoom.z = clamp(zoom.z, fit.z - 1.2, fit.z + 1.4);
    }
    function resize() {
      var w = stage.clientWidth, h = stage.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      computeFit();
    }
    resize();
    var ro = null;
    if ('ResizeObserver' in win) { ro = new ResizeObserver(resize); ro.observe(stage); }
    win.addEventListener('resize', resize);

    var clock = new THREE.Clock();
    var shown = false;
    var visible = true;
    var raf = null;

    var govFrames = 0, govTime = 0;
    function govern(dt) {
      /* adaptive quality: average the frame rate over 90 frames; if
         it sags below 40 fps, step the pixel ratio down one notch and
         re-measure. One-way only — stepping back up would oscillate. */
      govTime += dt; govFrames++;
      if (govFrames < 90) return;
      var avgFps = govFrames / govTime;
      govFrames = 0; govTime = 0;
      if (avgFps < 40 && dprIndex < dprSteps.length - 1) {
        dprIndex++;
        renderer.setPixelRatio(Math.min(win.devicePixelRatio || 1, dprSteps[dprIndex]));
        resize();
      }
    }

    function frame() {
      raf = null;
      var dt = Math.min(clock.getDelta(), 0.05);
      animate(dt);
      renderer.render(scene, camera);
      govern(dt);
      if (!shown) { shown = true; stage.classList.add('is-gl'); }
      if (visible && !reduced) raf = win.requestAnimationFrame(frame);
    }

    /* release WebGL resources when the page is really gone — not when
       it is only parked in the back-forward cache (a persisted
       pagehide means the page may come back, so the context stays).
       Registered before the reduced-motion early return so it applies
       in both paths. */
    win.addEventListener('pagehide', function (e) {
      if (e.persisted) return;
      dispose();
    });
    function dispose() {
      if (raf !== null) { win.cancelAnimationFrame(raf); raf = null; }
      if (io) { io.disconnect(); io = null; }
      if (ro) { ro.disconnect(); ro = null; }
      scene.traverse(function (o) {
        if (o.geometry) o.geometry.dispose();
        var mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
        mats.forEach(function (m) {
          for (var k in m) {
            var v = m[k];
            if (v && v.isTexture) v.dispose();
          }
          m.dispose();
        });
      });
      if (scene.environment) scene.environment.dispose();
      pmrem.dispose();
      renderer.dispose();
    }

    if (reduced) {
      /* one still frame: the model is present, it just does not move */
      renderer.render(scene, camera);
      stage.classList.add('is-gl');
      return;
    }

    var io = null;
    if ('IntersectionObserver' in win) {
      io = new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible && raf === null) {
          clock.getDelta();
          raf = win.requestAnimationFrame(frame);
        }
      }, { threshold: 0.05 });
      io.observe(stage);
    }
    raf = win.requestAnimationFrame(frame);
  }

  boot();
})();
