/* =========================================================
   武汉 · 地图动效
   点阵地球（正交投影，以中国为中心）+ 三条连线 + 呼吸脉冲
   不用任何地理数据文件：经纬网点阵在运行时算出来。
   ========================================================= */
(function () {
  'use strict';

  var box = document.querySelector('[data-map]');
  if (!box) return;

  var cv = box.querySelector('[data-map-canvas]');
  var pin = box.querySelector('.map__pin');
  if (!cv || !cv.getContext) return;

  var ctx = cv.getContext('2d');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 中心：中国中部；视野内可看到东亚与东南亚 */
  var LON0 = 106, LAT0 = 24;
  var HOME = { lat: 30.59, lon: 114.31, name: 'Wuhan' };
  var LINKS = [
    { lat: 22.32, lon: 114.17 },  /* 香港 */
    { lat: 22.20, lon: 113.54 },  /* 澳门 */
    { lat: 31.23, lon: 121.47 }   /* 上海 */
  ];

  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  var W = 0, H = 0, R = 0, CX = 0, CY = 0;
  var dots = [];
  var running = false, visible = false, t0 = 0;

  function rad(d) { return d * Math.PI / 180; }

  function project(lat, lon, spin) {
    var p = rad(lat), l = rad(lon - LON0 - spin), p0 = rad(LAT0);
    var cp = Math.cos(p), sp = Math.sin(p);
    var x = cp * Math.sin(l);
    var y = Math.cos(p0) * sp - Math.sin(p0) * cp * Math.cos(l);
    var z = Math.sin(p0) * sp + Math.cos(p0) * cp * Math.cos(l);
    return { x: CX + x * R, y: CY - y * R, z: z };
  }

  function buildDots() {
    dots = [];
    var stepLat = 3.2;
    var stepLon = 3.2;
    for (var lat = -78; lat <= 78; lat += stepLat) {
      var circ = Math.cos(rad(lat));
      var n = Math.max(8, Math.round(360 / stepLon * circ));
      for (var i = 0; i < n; i++) {
        dots.push({ lat: lat, lon: -180 + i * (360 / n) });
      }
    }
  }

  function resize() {
    var w = cv.clientWidth || 1;
    var h = cv.clientHeight || 1;
    W = w; H = h;
    cv.width = Math.round(w * DPR);
    cv.height = Math.round(h * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    R = Math.min(w, h) * 0.44;
    CX = w / 2;
    CY = h / 2;
    placePin();
  }

  function placePin(spin) {
    var s = typeof spin === 'number' ? spin : currentSpin();
    var p = project(HOME.lat, HOME.lon, s);
    if (pin) {
      pin.style.left = (p.x / (W || 1) * 100).toFixed(2) + '%';
      pin.style.top = (p.y / (H || 1) * 100).toFixed(2) + '%';
      pin.style.opacity = p.z > 0 ? '1' : '0';
    }
    var lbl = box.querySelector('.map__label');
    if (lbl) {
      lbl.style.left = (p.x / (W || 1) * 100).toFixed(2) + '%';
      lbl.style.top = (p.y / (H || 1) * 100).toFixed(2) + '%';
      lbl.style.opacity = p.z > 0 ? '1' : '0';
    }
  }

  function currentSpin() {
    if (reduced) return 0;
    var t = (performance.now() - t0) / 1000;
    /* 小幅来回摆动：既像在转，又不会把武汉转到背面 */
    return Math.sin(t * 0.18) * 13;
  }

  function drawGlobe(spin, alpha) {
    ctx.clearRect(0, 0, W, H);

    /* 底圆 */
    ctx.beginPath();
    ctx.arc(CX, CY, R, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,.024)';
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(255,255,255,.10)';
    ctx.stroke();

    /* 纬线 */
    ctx.setLineDash([1, 5]);
    for (var la = -60; la <= 60; la += 30) {
      ctx.beginPath();
      var started = false;
      for (var lo = -180; lo <= 180; lo += 3) {
        var p = project(la, lo, spin);
        if (p.z <= 0.02) { started = false; continue; }
        if (!started) { ctx.moveTo(p.x, p.y); started = true; }
        else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = 'rgba(255,255,255,.055)';
      ctx.stroke();
    }
    ctx.setLineDash([]);

    /* 点阵 */
    var home = project(HOME.lat, HOME.lon, spin);
    for (var i = 0; i < dots.length; i++) {
      var d = dots[i];
      var q = project(d.lat, d.lon, spin);
      if (q.z <= 0) continue;
      var depth = Math.pow(q.z, 0.55);
      var dist = Math.hypot(q.x - home.x, q.y - home.y);
      var near = Math.max(0, 1 - dist / (R * 0.95));
      var r = (0.55 + depth * 1.05) * (1 + near * 0.55);
      ctx.beginPath();
      ctx.arc(q.x, q.y, r, 0, Math.PI * 2);
      if (near > 0.55) ctx.fillStyle = 'rgba(214,72,40,' + (0.20 + near * 0.55) * alpha + ')';
      else ctx.fillStyle = 'rgba(242,236,225,' + (0.06 + depth * 0.26) * alpha + ')';
      ctx.fill();
    }

    /* 连线：从武汉到香港 / 澳门 / 上海 */
    var t = (performance.now() - t0) / 1000;
    LINKS.forEach(function (L, idx) {
      var pts = [];
      for (var k = 0; k <= 32; k++) {
        var f = k / 32;
        var lat = HOME.lat + (L.lat - HOME.lat) * f;
        var lon = HOME.lon + (L.lon - HOME.lon) * f;
        var lift = Math.sin(Math.PI * f) * 7;
        var p = project(lat + lift * 0.55, lon, spin);
        if (p.z > 0) pts.push(p);
      }
      if (pts.length < 2) return;
      ctx.beginPath();
      pts.forEach(function (p, i2) { i2 ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); });
      ctx.strokeStyle = 'rgba(214,72,40,' + (0.20 + Math.sin(t * 0.9 + idx) * 0.06) * alpha + ')';
      ctx.lineWidth = 0.9;
      ctx.setLineDash([2, 4]);
      ctx.lineDashOffset = reduced ? 0 : -t * (12 + idx * 4);
      ctx.stroke();
      ctx.setLineDash([]);

      /* 端点 */
      var end = pts[pts.length - 1];
      ctx.beginPath();
      ctx.arc(end.x, end.y, 1.8, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(214,72,40,' + 0.7 * alpha + ')';
      ctx.fill();
    });

    /* 武汉：呼吸环 */
    if (home.z > 0) {
      var ph = reduced ? 0.5 : (Math.sin(t * 1.7) + 1) / 2;
      for (var ring = 0; ring < 3; ring++) {
        var rp = ((ph + ring / 3) % 1);
        ctx.beginPath();
        ctx.arc(home.x, home.y, 3 + rp * 34, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(214,72,40,' + (0.34 * (1 - rp)) * alpha + ')';
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(home.x, home.y, 3.4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(230,86,50,' + alpha + ')';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(home.x, home.y, 1.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,240,230,' + alpha + ')';
      ctx.fill();
    }
  }

  function frame() {
    if (!running) return;
    var spin = currentSpin();
    drawGlobe(spin, 1);
    placePin(spin);
    requestAnimationFrame(frame);
  }

  function start() {
    if (running) return;
    running = true;
    if (!t0) t0 = performance.now();
    requestAnimationFrame(frame);
  }
  function stop() {
    running = false;
  }

  buildDots();
  resize();

  if ('ResizeObserver' in window) {
    new ResizeObserver(function () { resize(); if (!running) drawGlobe(currentSpin(), 1); }).observe(cv);
  } else {
    window.addEventListener('resize', resize);
  }

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        visible = e.isIntersecting;
        if (visible) { start(); } else { stop(); }
      });
    }, { rootMargin: '120px 0px' });
    io.observe(cv);
  } else {
    start();
  }

  /* 首帧先静态画一次，避免空白 */
  t0 = performance.now();
  drawGlobe(0, 0.9);
  placePin(0);
})();
