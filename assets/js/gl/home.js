/* KASPER® — home scene
   A continuously rendered liquid-metal sculpture. Deformation runs on the GPU
   (vertex shader injected into MeshPhysicalMaterial), so reflections stay PBR
   while the surface moves. Scroll drives a camera dolly plus a particle
   dissolve in the second scene band; pointer drives a local ripple. */
import { hasWebGL, loadThree, boot, studioEnvironment, pickTier, TIER } from './engine.js';

var canvas = document.querySelector('[data-gl-home]');
if (canvas && hasWebGL()) {
  try { main(); } catch (e) { document.body.classList.add('no-gl'); }
}

function main() {
  loadThree().then(function (THREE) {
    if (!THREE) { document.body.classList.add('no-gl'); return; }

    var tierName = pickTier();
    var tier = TIER[tierName];
    var stage = canvas.parentNode;
    var eng = boot(THREE, canvas, { tier: tierName, fov: 42, exposure: 1.06 });
    if (!eng) { document.body.classList.add('no-gl'); return; }

    var scene = eng.scene, camera = eng.camera, pointer = eng.pointer;

    /* ---------------- environment ---------------- */
    var envRT = softStudio(THREE, eng.renderer, 0xc7ff4d);
    scene.environment = envRT.texture;
    eng.track(envRT);

    /* ---------------- liquid metal ---------------- */
    var NOISE = [
      'vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}',
      'vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}',
      'vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}',
      'vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}',
      'float snoise(vec3 v){',
      '  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);',
      '  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);',
      '  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g;',
      '  vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);',
      '  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;',
      '  i=mod289(i);',
      '  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));',
      '  float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;',
      '  vec4 j=p-49.0*floor(p*ns.z*ns.z);',
      '  vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);',
      '  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);',
      '  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);',
      '  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));',
      '  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;',
      '  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y);',
      '  vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);',
      '  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));',
      '  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;',
      '  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;',
      '  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));',
      '}'
    ].join('\n');

    var U = {
      uTime: { value: 0 },
      uAmp: { value: 0.115 },       /* base surface breathing */
      uFlow: { value: 0 },          /* 0..1 scroll-driven flow */
      uHover: { value: 0 },
      uPulse: { value: 0 },         /* 1 -> 0 after a click */
      uPointer: { value: new THREE.Vector3(0, 0, 0) },
      uPointerAmt: { value: 0 }
    };

    var DISPLACE = [
      'uniform float uTime; uniform float uAmp; uniform float uFlow;',
      'uniform float uHover; uniform float uPulse; uniform vec3 uPointer; uniform float uPointerAmt;',
      'float ampAt(vec3 p){',
      '  float n = snoise(p*0.62 + vec3(0.0, uTime*0.18, uTime*0.12));',
      '  float n2 = snoise(p*1.55 - vec3(uTime*0.26));',
      '  return n*0.82 + n2*0.18;',
      '}',
      'float dispAmount(vec3 p, vec3 n){',
      '  float base = ampAt(p) * (uAmp + uFlow*0.13 + uHover*0.035);',
      /* local ripple around the pointer, in object space */
      '  float d = length(p - uPointer);',
      '  float ripple = sin(d*7.0 - uTime*3.4) * exp(-d*1.35) * uPointerAmt;',
      /* expanding shockwave after a click */
      '  float wave = sin(d*9.0 - (1.0-uPulse)*7.0) * exp(-d*1.1) * uPulse;',
      '  return base + ripple*0.085 + wave*0.12;',
      '}'
    ].join('\n');

    var chrome = new THREE.MeshPhysicalMaterial({
      color: 0xf4f3ef,
      metalness: 1,
      roughness: 0.1,
      clearcoat: 0.7,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.45,
      iridescence: 0.22,
      iridescenceIOR: 1.28,
      iridescenceThicknessRange: [160, 520]
    });
    var chromeBase = { color: new THREE.Color(0xf4f3ef), env: 1.45 };

    chrome.onBeforeCompile = function (shader) {
      shader.uniforms.uTime = U.uTime;
      shader.uniforms.uAmp = U.uAmp;
      shader.uniforms.uFlow = U.uFlow;
      shader.uniforms.uHover = U.uHover;
      shader.uniforms.uPulse = U.uPulse;
      shader.uniforms.uPointer = U.uPointer;
      shader.uniforms.uPointerAmt = U.uPointerAmt;

      shader.vertexShader = NOISE + '\n' + DISPLACE + '\n' + shader.vertexShader;

      shader.vertexShader = shader.vertexShader.replace('#include <beginnormal_vertex>', [
        '#include <beginnormal_vertex>',
        'vec3 nrm0 = normalize(objectNormal);',
        'vec3 tng = normalize(abs(nrm0.y) < 0.985 ? cross(vec3(0.0,1.0,0.0), nrm0) : cross(vec3(1.0,0.0,0.0), nrm0));',
        'vec3 btg = cross(nrm0, tng);',
        'float eps = 0.014;',
        'vec3 q0 = position + nrm0 * dispAmount(position, nrm0);',
        'vec3 q1 = (position + tng*eps) + nrm0 * dispAmount(position + tng*eps, nrm0);',
        'vec3 q2 = (position + btg*eps) + nrm0 * dispAmount(position + btg*eps, nrm0);',
        'objectNormal = normalize(cross(q1 - q0, q2 - q0));'
      ].join('\n'));

      if (location.search.indexOf('debugsh') > -1) window.__vsh = shader.vertexShader;
      shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', [
        '#include <begin_vertex>',
        'transformed += normalize(normal) * dispAmount(position, normalize(normal));'
      ].join('\n'));
    };
    /* same shader source for every instance, but uniforms differ per material */
    chrome.customProgramCacheKey = function () { return 'kasper-liquid'; };

    /* A swept tube on a trefoil path rather than a torus knot: round section,
       continuous curvature, no flat facets for the env map to stripe. */
    var segs = tierName === 'low' ? 200 : tierName === 'mid' ? 300 : 420;
    var geo = loopGeometry(THREE, segs, tierName === 'low' ? 12 : 22);
    var knot = new THREE.Mesh(geo, chrome);
    knot.rotation.set(0.42, 0.18, -0.12);

    var rig = new THREE.Group();
    rig.add(knot);
    scene.add(rig);

    /* thin acid orbit ring */
    var ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.06, 0.004, 6, tier.knot[0]),
      new THREE.MeshStandardMaterial({
        color: 0xc7ff4d, emissive: 0x334d08, roughness: 0.5, metalness: 0.2,
        transparent: true, opacity: 0.12
      })
    );
    ring.rotation.set(1.34, 0.1, 0.36);
    rig.add(ring);


    /* ---------------- particles ---------------- */
    var N = tier.particles;
    var pos = new Float32Array(N * 3);
    var cloud = new Float32Array(N * 3);
    var seed = new Float32Array(N);
    for (var i = 0; i < N; i++) {
      /* shell hugging the sculpture */
      var r = 1.6 + Math.pow(Math.random(), 0.6) * 1.5;
      var th = Math.random() * Math.PI * 2;
      var ph = Math.acos(2 * Math.random() - 1);
      var sx = r * Math.sin(ph) * Math.cos(th) * 1.12;
      var sy = r * Math.cos(ph) * 0.78;
      var sz = r * Math.sin(ph) * Math.sin(th) * 0.72;
      pos[i * 3] = sx; pos[i * 3 + 1] = sy; pos[i * 3 + 2] = sz;
      /* wide constellation, used in the second band */
      var R = 3.4 + Math.random() * 5.2;
      var t2 = Math.random() * Math.PI * 2;
      var p2 = Math.acos(2 * Math.random() - 1);
      cloud[i * 3] = R * Math.sin(p2) * Math.cos(t2) * 1.5;
      cloud[i * 3 + 1] = R * Math.cos(p2) * 0.62;
      cloud[i * 3 + 2] = R * Math.sin(p2) * Math.sin(t2) - 2.4;
      seed[i] = Math.random();
    }
    var pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    pg.setAttribute('aCloud', new THREE.BufferAttribute(cloud, 3));
    pg.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));

    var pointsU = {
      uTime: { value: 0 },
      uMorph: { value: 0 },
      uPointer: { value: new THREE.Vector3(0, 0, 0) },
      uRepel: { value: 0 },
      uSize: { value: tierName === 'low' ? 9 : 6.5 },
      uPixelRatio: { value: 1 }
    };

    var dust = new THREE.Points(pg, new THREE.ShaderMaterial({
      uniforms: pointsU,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute vec3 aCloud;
        attribute float aSeed;
        uniform float uTime;
        uniform float uMorph;
        uniform vec3 uPointer;
        uniform float uRepel;
        uniform float uSize;
        uniform float uPixelRatio;
        varying float vAlpha;
        varying float vSeed;

        vec3 curl(vec3 p) {
          float t = uTime * 0.22;
          return vec3(
            sin(p.y * 1.1 + t) * cos(p.z * 0.9 - t * 0.7),
            sin(p.z * 1.3 - t * 0.8) * cos(p.x * 1.0 + t * 0.5),
            sin(p.x * 0.9 + t * 0.6) * cos(p.y * 1.2 - t)
          );
        }

        void main() {
          vSeed = aSeed;
          float m = smoothstep(0.0, 1.0, uMorph);
          vec3 p = mix(position, aCloud, m);
          p += curl(p * 0.8 + aSeed * 6.28) * (0.05 + m * 0.42);

          vec3 toP = p - uPointer;
          float d = length(toP);
          float push = smoothstep(1.6, 0.0, d) * uRepel;
          p += normalize(toP + 0.0001) * push * 0.85;

          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          float size = uSize * (0.45 + aSeed * 0.85) * (1.0 + m * 0.25);
          gl_PointSize = size * uPixelRatio * (1.0 / max(0.6, -mv.z));
          vAlpha = (0.18 + 0.55 * aSeed) * (1.0 - m * 0.25);
        }
      `,
      fragmentShader: `
        varying float vAlpha;
        varying float vSeed;
        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv);
          if (d > 0.5) discard;
          float a = smoothstep(0.5, 0.05, d) * vAlpha;
          vec3 col = mix(vec3(0.85, 0.86, 0.87), vec3(0.78, 1.0, 0.30), step(0.86, vSeed));
          gl_FragColor = vec4(col, a);
        }
      `
    }));
    eng.track(pg);
    eng.track(dust.material);
    scene.add(dust);

    /* ---------------- lights ---------------- */
    var key = new THREE.DirectionalLight(0xffffff, 0.85);
    key.position.set(4, 5, 6); scene.add(key);
    var fill = new THREE.DirectionalLight(0xdfe6ff, 0.22);
    fill.position.set(-5, 1, 4); scene.add(fill);
    var rim = new THREE.PointLight(0xffffff, 2.2, 14);
    rim.position.set(-3.2, -2.2, 2.6); scene.add(rim);
    var acid = new THREE.PointLight(0xc7ff4d, 1.4, 10);
    acid.position.set(-2.6, -1.2, 1.8); scene.add(acid);

    /* ---------------- layout / composition ---------------- */
    function layout(w, h) {
      var wide = w >= 1025;
      var narrow = w < 700;
      rig.position.set(wide ? 1.86 : 0, wide ? 0.04 : (narrow ? 1.22 : 0.66), 0);
      rig.scale.setScalar(narrow ? 0.6 : wide ? 1.2 : 0.96);
      camera.position.z = narrow ? 8.6 : wide ? 7.6 : 8.4;
      pointsU.uPixelRatio.value = eng.renderer.getPixelRatio();
    }
    layout(eng.size.w, eng.size.h);
    eng.onResize(layout);

    /* ---------------- scroll bands ---------------- */
    var band = document.querySelector('[data-gl-band]');
    var bandTop = 0, bandH = 1;
    function measure() {
      if (!band) return;
      var r = band.getBoundingClientRect();
      bandTop = r.top + window.scrollY;
      bandH = Math.max(1, r.height);
    }
    measure();
    eng.onResize(function () { measure(); });
    setTimeout(measure, 600);

    /* ---------------- interaction ---------------- */
    var ray = new THREE.Raycaster();
    var hoverTarget = 0, pulseT = 1, pulseOrigin = new THREE.Vector3();
    var localPointer = new THREE.Vector3();
    var probe = new THREE.Vector3();

    /* project pointer onto the object space of the knot to drive the ripple */
    function projectPointer() {
      probe.set(pointer.x, pointer.y, 0.5).unproject(camera);
      var dir = probe.sub(camera.position).normalize();
      var dist = camera.position.distanceTo(rig.position);
      probe.copy(camera.position).add(dir.multiplyScalar(dist));
      rig.worldToLocal(probe);
      localPointer.copy(probe);
      U.uPointer.value.lerp(localPointer, 0.18);
    }

    function pick() {
      ray.setFromCamera(pointer.ndc, camera);
      var hit = ray.intersectObject(knot, false);
      return hit.length ? hit[0] : null;
    }

    var hovered = false;
    window.addEventListener('pointerdown', function (e) {
      var t = e.target;
      if (t && t.closest && (t.closest('a') || t.closest('button'))) return;
      var h = pick();
      if (!h) return;
      pulseT = 0;
      pulseOrigin.copy(h.point);
      rig.worldToLocal(pulseOrigin);
      U.uPointer.value.copy(pulseOrigin);
    }, { passive: true });

    window.addEventListener('pointermove', function () {
      if (!eng.reduced) hovered = !!pick();
    }, { passive: true });

    /* ---------------- frame ---------------- */
    var scrollN = 0, morphN = 0, autoRot = 0;

    eng.onFrame(function (dt, t) {
      var vh = window.innerHeight;

      /* stage 0: hero. 0 -> 1 while the hero scrolls out */
      var heroP = Math.min(1, Math.max(0, window.scrollY / (vh * 0.92)));

      /* stage 1: the particle band. -1 before, 0 centred, 1 after */
      var bandP = 0;
      if (band) {
        var rel = (window.scrollY + vh * 0.5 - bandTop) / bandH;
        bandP = Math.min(1, Math.max(0, rel * 2 - 0.0));
      }

      scrollN += (heroP - scrollN) * Math.min(1, dt * 5.5);
      morphN += (bandP - morphN) * Math.min(1, dt * 3.4);

      U.uTime.value = t;
      U.uFlow.value = scrollN;
      pointsU.uTime.value = t;
      pointsU.uMorph.value = morphN;
      pointsU.uRepel.value = pointer.inside ? (0.35 + (pointer.down ? 0.65 : 0)) : 0;

      /* click wave decays over ~1.1s */
      pulseT = Math.min(1, pulseT + dt / 1.1);
      U.uPulse.value = 1 - pulseT;
      U.uPointer.value.lerp(pulseOrigin, 0.25);

      hoverTarget += ((hovered ? 1 : 0) - hoverTarget) * Math.min(1, dt * 8);
      U.uHover.value = hoverTarget;
      U.uPointerAmt.value = pointer.inside ? 1 : 0;

      projectPointer();

      /* chrome dims as the sculpture deconstructs, so particles take over */
      chrome.color.copy(chromeBase.color).lerp(new THREE.Color(0x101214), morphN * 0.72);
      chrome.envMapIntensity = chromeBase.env * (1 - morphN * 0.55);
      chrome.roughness = 0.1 + morphN * 0.2 - hoverTarget * 0.03;

      if (!eng.reduced) autoRot += dt * (0.085 + hoverTarget * 0.12);

      /* camera: dolly in on scroll, then pull back for the band */
      var camZ = (eng.size.w < 700 ? 8.6 : eng.size.w >= 1025 ? 7.6 : 8.4);
      var targetZ = camZ - scrollN * 2.1 + morphN * 4.6;
      camera.position.z += (targetZ - camera.position.z) * Math.min(1, dt * 3.2);
      camera.position.x += (pointer.sx * 0.42 - camera.position.x) * Math.min(1, dt * 2.4);
      camera.position.y += (-pointer.sy * 0.3 - camera.position.y) * Math.min(1, dt * 2.4);

      rig.rotation.y = autoRot + pointer.sx * 0.34 + scrollN * 0.5;
      rig.rotation.x = -0.1 + pointer.sy * -0.2 + scrollN * 0.16;
      rig.position.y += ((eng.size.w < 700 ? 1.22 : eng.size.w >= 1025 ? 0.02 : 0.66) - scrollN * 0.35 + morphN * 0.5 - rig.position.y) * Math.min(1, dt * 3);

      ring.rotation.z = autoRot * 0.7;
      ring.scale.setScalar(1 + scrollN * 0.22 + morphN * 0.5);

      dust.rotation.y = -autoRot * 0.25 + pointer.sx * 0.12;
      dust.rotation.x = pointer.sy * 0.06;

      camera.lookAt(rig.position.x * 0.5, rig.position.y * 0.7, 0);
    });

    eng.start();
    document.body.classList.add('has-gl');

    /* live readout in the system band — real numbers, not decoration */
    var readNodes = {
      particles: document.querySelector('[data-stat="particles"]'),
      fps: document.querySelector('[data-stat="fps"]'),
      dpr: document.querySelector('[data-stat="dpr"]')
    };
    var lastRead = -1;
    eng.onFrame(function (dt, t) {
      if (t - lastRead < 0.5) return;
      lastRead = t;
      if (readNodes.particles) readNodes.particles.textContent = String(N).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      if (readNodes.fps) readNodes.fps.textContent = eng.stats.fps + ' FPS';
      if (readNodes.dpr) readNodes.dpr.textContent = eng.stats.dpr.toFixed(2) + '×';
    });

    /* validation hook — read by the QA scripts, harmless in production */
    window.__kasper3d = {
      engine: eng, uniforms: U, points: pointsU,
      scene: 'home', tier: tierName,
      info: function () {
        return {
          tier: tierName, fps: eng.stats.fps, dpr: eng.stats.dpr,
          particles: N, scroll: scrollN, morph: morphN,
          uTime: U.uTime.value, pulse: U.uPulse.value,
          pointer: [pointer.sx, pointer.sy],
          drawCalls: eng.renderer.info.render.calls,
          triangles: eng.renderer.info.render.triangles
        };
      }
    };

    window.addEventListener('pagehide', function () { eng.dispose(); });
  });
}

/* ---------------------------------------------------------------------------
   Loop geometry
   A round tube swept along a trefoil path with a slowly breathing radius.
   Written by hand instead of using TubeGeometry because the radius has to
   vary along the curve — a constant-radius tube reads as a pipe, not a pour.
   ------------------------------------------------------------------------- */
function loopGeometry(THREE, U, V) {
  var pos = new Float32Array((U + 1) * V * 3);
  var idx = [];
  var C = new THREE.Vector3(), Ca = new THREE.Vector3(), Cb = new THREE.Vector3();
  var T = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3();
  var UP = new THREE.Vector3(0, 1, 0);
  var p = 0;

  function curve(u, out) {
    var t = u * Math.PI * 2;
    out.set(
      (Math.sin(t) + 2 * Math.sin(2 * t)) / 2.55,
      (Math.cos(t) - 2 * Math.cos(2 * t)) / 2.55,
      (-Math.sin(3 * t)) / 2.55
    );
    return out;
  }

  for (var i = 0; i <= U; i++) {
    var u = i / U;
    curve(u, C); curve(u + 0.002, Ca); curve(u - 0.002, Cb);
    T.subVectors(Ca, Cb).normalize();
    N.crossVectors(T, UP);
    if (N.lengthSq() < 1e-5) N.set(1, 0, 0);
    N.normalize();
    B.crossVectors(T, N).normalize();

    var rad = 0.168 + 0.032 * Math.sin(u * Math.PI * 2 * 3 + 0.7);

    for (var j = 0; j < V; j++) {
      var a = j / V * Math.PI * 2;
      var ca = Math.cos(a) * rad, sa = Math.sin(a) * rad;
      pos[p++] = C.x + N.x * ca + B.x * sa;
      pos[p++] = C.y + N.y * ca + B.y * sa;
      pos[p++] = C.z + N.z * ca + B.z * sa;
    }
  }

  for (var ii = 0; ii < U; ii++) {
    for (var jj = 0; jj < V; jj++) {
      var j2 = (jj + 1) % V;
      var a0 = ii * V + jj, a1 = ii * V + j2, b0 = (ii + 1) * V + jj, b1 = (ii + 1) * V + j2;
      idx.push(a0, b0, a1, a1, b0, b1);
    }
  }

  var g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/* ---------------------------------------------------------------------------
   Soft studio
   A gradient dome plus three broad sources. PMREM blurs them into the long,
   quiet highlights that read as polished metal; small hard panels are what
   produce the striped look this replaces.
   ------------------------------------------------------------------------- */
function softStudio(THREE, renderer, tint) {
  var es = new THREE.Scene();
  var dome = new THREE.Mesh(
    new THREE.SphereGeometry(24, 24, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: {
        uTop: { value: new THREE.Color(0x3b434c) },
        uBot: { value: new THREE.Color(0x0b0d11) }
      },
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 uTop; uniform vec3 uBot; varying vec3 vP; void main(){ float h = clamp(vP.y/24.0*0.5+0.5, 0.0, 1.0); gl_FragColor = vec4(mix(uBot, uTop, pow(h,1.35)), 1.0); }'
    })
  );
  es.add(dome);

  var plane = new THREE.PlaneGeometry(1, 1);
  var panels = [
    { p: [0, 6.4, 1.2], s: [11, 5.4], c: 0xffffff, i: 2.1 },
    { p: [-6.2, 1.0, 1.6], s: [2.2, 9.5], c: 0xf2f6ff, i: 1.9 },
    { p: [5.4, 0.6, -2.2], s: [1.4, 7.5], c: tint || 0xc7ff4d, i: 0.9 },
    { p: [0, -5.4, 2.4], s: [10, 3.4], c: 0x9aa2ad, i: 0.34 }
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
  var rt = pmrem.fromScene(es, 0.02);
  pmrem.dispose();
  es.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
  return rt;
}
