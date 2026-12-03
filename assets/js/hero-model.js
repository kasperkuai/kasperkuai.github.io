/* HERO MODEL — a real open-source 3D model in the hero, with motion and
   interaction. The model is the Khronos DamagedHelmet glTF sample (the
   canonical three.js PBR demo model, open-licensed), loaded from a CDN
   with a GitHub-raw fallback. It turns slowly on its own; the pointer
   tilts it. Replaces the static sculpture image: the hero gets its
   motion and interaction back. Frosted glass + flowing water live in the
   CSS (.hglass, .atmos) — this file is only the model. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

(function () {
  var canvas = document.querySelector('[data-hero-model]');
  if (!canvas) return;
  var art = canvas.closest('.hero__art');
  var hero = canvas.closest('.hero');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0.15, 4.2);

  // studio environment so the metal has something to reflect
  var pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  // cool key light + a faint acid rim to tie the model to the palette
  var key = new THREE.DirectionalLight(0xffffff, 1.4);
  key.position.set(2.5, 3, 3);
  scene.add(key);
  var rim = new THREE.DirectionalLight(0xc7ff4d, 0.5);
  rim.position.set(-3, 1, -2);
  scene.add(rim);

  var model = null;
  var loader = new GLTFLoader();
  var URLS = [
    'https://cdn.jsdelivr.net/gh/KhronosGroup/glTF-Sample-Assets@main/Models/DamagedHelmet/glTF-Binary/DamagedHelmet.glb',
    'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/DamagedHelmet/glTF-Binary/DamagedHelmet.glb'
  ];
  function load(i) {
    if (i >= URLS.length) return; // both failed: the art area stays clean water/glass
    loader.load(URLS[i], function (gltf) {
      model = gltf.scene;
      // centre the model and scale it to a ~2.2-unit object
      var box = new THREE.Box3().setFromObject(model);
      var c = box.getCenter(new THREE.Vector3());
      var s = box.getSize(new THREE.Vector3());
      var k = 2.2 / Math.max(s.x, s.y, s.z);
      model.scale.setScalar(k);
      model.position.sub(c.multiplyScalar(k));
      model.position.y -= 0.05;
      scene.add(model);
      if (art) art.classList.add('is-live');
      if (reduced) renderer.render(scene, camera);
      else start();
    }, undefined, function () { load(i + 1); });
  }
  load(0);

  function size() {
    var w = art ? art.clientWidth : 0, h = art ? art.clientHeight : 0;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  size();
  if ('ResizeObserver' in window && art) new ResizeObserver(size).observe(art);
  else window.addEventListener('resize', size);

  // pointer tilt (eased in the loop)
  var tx = 0, ty = 0, cx = 0, cy = 0;
  if (hero && !reduced) {
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    }, { passive: true });
    hero.addEventListener('pointerleave', function () { tx = 0; ty = 0; }, { passive: true });
  }

  var clock = new THREE.Clock();
  var running = false, raf = 0;
  function frame() {
    raf = requestAnimationFrame(frame);
    var dt = Math.min(clock.getDelta(), 0.05);
    cx += (tx - cx) * 0.06;
    cy += (ty - cy) * 0.06;
    if (model) {
      model.rotation.y += dt * 0.25; // slow turntable
      model.rotation.x = cy * 0.18;
      model.rotation.z = cx * 0.06;
      model.position.y = -0.05 + Math.sin(clock.elapsedTime * 0.6) * 0.04;
    }
    renderer.render(scene, camera);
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
  if (!reduced && 'IntersectionObserver' in window && hero) {
    new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) start(); else stop();
    }, { threshold: 0 }).observe(hero);
  }
  canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); stop(); }, false);
  canvas.addEventListener('webglcontextrestored', function () { size(); if (!reduced) start(); }, false);
})();
