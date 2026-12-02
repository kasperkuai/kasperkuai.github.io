/* ==========================================================================
   WUHAN PLATE — drawn entirely on one canvas.

   No tiles, no map SDK, no key and no third-party request: the water, the
   ring roads, the rail lines and the markers are all computed here from real
   GCJ-02 coordinates, so the plate looks the same on any host and can never
   fail into an empty frame. The street grain is procedural, the camera does
   one opening move — oblique and far, settling into a plan view.
   ========================================================================== */
(function () {
  'use strict';
  var doc = document, win = window;
  var canvas = doc.querySelector('[data-map-plate]');
  if (!canvas) return;
  var intro = doc.querySelector('[data-map-intro]');
  var g = canvas.getContext('2d');
  var reduced = win.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var C = { lat: 30.5928, lng: 114.3055 };          /* Wuhan city centre */
  var COS = Math.cos(C.lat * Math.PI / 180);        /* east-west squeeze */
  var SPAN_LAT = 0.225;                             /* degrees north-south */

  /* ---- real places ------------------------------------------------------ */
  var PLACES = [
    { lat: 30.5495, lng: 114.3024 },  /* Yellow Crane Tower */
    { lat: 30.5520, lng: 114.3010 },  /* Yangtze River Bridge */
    { lat: 30.5830, lng: 114.2850 },  /* Jianghan Road */
    { lat: 30.5380, lng: 114.3650 },  /* Wuhan University */
    { lat: 30.5470, lng: 114.4000 },  /* East Lake */
    { lat: 30.5540, lng: 114.3920 },  /* Hubei Museum */
    { lat: 30.5900, lng: 114.2940 },  /* Hankou riverfront */
    { lat: 30.5080, lng: 114.4080 },  /* Optical Valley */
    { lat: 30.6110, lng: 114.4390 },  /* Wuhan Railway Station */
    { lat: 30.6220, lng: 114.2570 },  /* Hankou Railway Station */
    { lat: 30.5290, lng: 114.3300 },  /* Wuchang Railway Station */
    { lat: 30.5530, lng: 114.2740 }   /* Guiyuan Temple */
  ];

  /* ---- the Yangtze, the Han and the big lakes --------------------------- */
  var RIVERS = {
    yangtze: [[30.470, 114.262], [30.505, 114.278], [30.532, 114.288],
              [30.552, 114.298], [30.568, 114.312], [30.582, 114.330],
              [30.598, 114.352], [30.618, 114.382], [30.645, 114.418],
              [30.672, 114.452]],
    han:     [[30.672, 114.148], [30.650, 114.186], [30.628, 114.220],
              [30.604, 114.252], [30.585, 114.278], [30.575, 114.294]],
    lakes: [
      [[30.545, 114.358], [30.566, 114.382], [30.572, 114.414], [30.552, 114.432],
       [30.526, 114.418], [30.514, 114.388], [30.527, 114.360]],
      [[30.552, 114.238], [30.562, 114.252], [30.556, 114.268], [30.541, 114.262],
       [30.538, 114.244]],
      [[30.500, 114.330], [30.512, 114.348], [30.502, 114.366], [30.486, 114.352],
       [30.486, 114.332]]
    ]
  };

  /* ---- the roads that define the city ---------------------------------- */
  var ARTERIAL = [
    [[30.578, 114.240], [30.586, 114.276], [30.590, 114.305], [30.596, 114.334], [30.604, 114.362]],
    [[30.545, 114.286], [30.540, 114.312], [30.532, 114.340], [30.522, 114.368]],
    [[30.586, 114.266], [30.588, 114.292], [30.592, 114.316], [30.598, 114.340]],
    [[30.552, 114.296], [30.549, 114.288], [30.546, 114.278]],
    [[30.600, 114.318], [30.606, 114.333]],
    [[30.626, 114.270], [30.610, 114.296], [30.592, 114.318], [30.574, 114.342]],
    [[30.648, 114.236], [30.632, 114.286], [30.612, 114.330], [30.588, 114.372], [30.556, 114.408], [30.520, 114.428]],
    [[30.534, 114.268], [30.540, 114.300], [30.546, 114.336], [30.548, 114.372], [30.542, 114.404]]
  ];

  var RAIL = [
    [[30.622, 114.257], [30.596, 114.290], [30.572, 114.318], [30.552, 114.336], [30.529, 114.330]],
    [[30.529, 114.330], [30.518, 114.356], [30.512, 114.392], [30.508, 114.408]],
    [[30.611, 114.439], [30.588, 114.404], [30.566, 114.372], [30.552, 114.336]],
    [[30.596, 114.290], [30.600, 114.318], [30.606, 114.360]]
  ];

  /* ---- deterministic street grain -------------------------------------- */
  function seeded(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  var rnd = seeded(2026);
  var GRAIN = [];
  (function () {
    var step = 0.028, i, j, x, y;
    for (i = -3; i <= 38; i++) {
      for (j = -3; j <= 38; j++) {
        x = i * step; y = j * step;
        if (rnd() < .30) continue;
        /* horizontal block */
        GRAIN.push([x, y, x + step * (.5 + rnd() * .45), y + (rnd() - .5) * .004]);
        /* and a vertical one, so it reads as streets not stripes */
        if (rnd() > .45) GRAIN.push([x, y, x + (rnd() - .5) * .004, y + step * (.5 + rnd() * .4)]);
      }
    }
  })();

  /* ---- geometry --------------------------------------------------------- */
  var W = 0, H = 0, dpr = 1, K = 1;
  function size() {
    var r = canvas.getBoundingClientRect();
    dpr = Math.min(win.devicePixelRatio || 1, 2);
    W = Math.max(320, r.width);
    H = Math.max(280, r.height);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    K = Math.min(W / (SPAN_LAT * COS * 1.24), H / SPAN_LAT);
  }
  function px(p) {
    return {
      x: (p[1] - C.lng) * K * COS + W / 2,
      y: (C.lat - p[0]) * K + H / 2
    };
  }
  function path(points, close) {
    g.beginPath();
    for (var i = 0; i < points.length; i++) {
      var q = px(points[i]);
      if (i) g.lineTo(q.x, q.y); else g.moveTo(q.x, q.y);
    }
    if (close) g.closePath();
  }
  /* a smooth curve through the points, so roads read as routes not sticks */
  function smooth(points) {
    var pts = points.map(px);
    g.beginPath();
    g.moveTo(pts[0].x, pts[0].y);
    for (var i = 1; i < pts.length - 1; i++) {
      var mx = (pts[i].x + pts[i + 1].x) / 2;
      var my = (pts[i].y + pts[i + 1].y) / 2;
      g.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
    }
    var last = pts[pts.length - 1];
    g.lineTo(last.x, last.y);
  }

  function smoothClosed(points) {
    var pts = points.map(px), n = pts.length;
    g.beginPath();
    g.moveTo((pts[n - 1].x + pts[0].x) / 2, (pts[n - 1].y + pts[0].y) / 2);
    for (var i = 0; i < n; i++) {
      var p = pts[i], q = pts[(i + 1) % n];
      g.quadraticCurveTo(p.x, p.y, (p.x + q.x) / 2, (p.y + q.y) / 2);
    }
    g.closePath();
  }

  /* ---- camera: oblique and far → plan view and close -------------------- */
  var cam = { zoom: reduced ? 1 : .8, tilt: reduced ? 1 : .56, rot: reduced ? 0 : -.05 };
  var camTo = { zoom: 1.12, tilt: 1, rot: 0 };

  function draw(t) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);

    var bg = g.createRadialGradient(W * .46, H * .44, 0, W * .46, H * .44, Math.max(W, H) * .78);
    bg.addColorStop(0, '#0E1114');
    bg.addColorStop(.55, '#0A0C0F');
    bg.addColorStop(1, '#050607');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    g.save();
    g.translate(W / 2, H * .52);
    g.rotate(cam.rot);
    g.scale(cam.zoom, cam.zoom * cam.tilt);
    g.translate(-W / 2, -H * .52);

    var lw = 1 / cam.zoom;

    /* street grain */
    var grain = new Path2D(), minor = new Path2D();
    for (var gi = 0; gi < GRAIN.length; gi++) {
      var sg = GRAIN[gi];
      var target = (gi % 7 === 0) ? minor : grain;
      target.moveTo(sg[0] * W, sg[1] * H);
      target.lineTo(sg[2] * W, sg[3] * H);
    }
    g.strokeStyle = 'rgba(246,239,227,.075)';
    g.lineWidth = .8 * lw;
    g.stroke(grain);
    g.strokeStyle = 'rgba(246,239,227,.16)';
    g.lineWidth = 1.15 * lw;
    g.stroke(minor);

    /* water: fill, then a brighter edge */
    g.fillStyle = 'rgba(18,34,52,.92)';
    RIVERS.lakes.forEach(function (lake) { smoothClosed(lake); g.fill(); });
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = 'rgba(18,34,52,.95)';
    g.lineWidth = 26; path(RIVERS.yangtze); g.stroke();
    g.lineWidth = 12; path(RIVERS.han); g.stroke();

    g.strokeStyle = 'rgba(255,233,201,.45)';
    g.lineWidth = 1.5 * lw;
    path(RIVERS.yangtze); g.stroke();
    path(RIVERS.han); g.stroke();
    g.strokeStyle = 'rgba(159,232,224,.26)';
    g.lineWidth = 1 * lw;
    RIVERS.lakes.forEach(function (lake) { smoothClosed(lake); g.stroke(); });

    /* rail: fine dashes under the roads */
    g.setLineDash([3 * lw, 6 * lw]);
    g.strokeStyle = 'rgba(159,232,224,.5)';
    g.lineWidth = 1.1 * lw;
    RAIL.forEach(function (line) { smooth(line); g.stroke(); });
    g.setLineDash([]);

    /* arterials: a soft glow, then the bright thread */
    g.strokeStyle = 'rgba(198,242,75,.16)';
    g.lineWidth = 7 * lw;
    ARTERIAL.forEach(function (line) { smooth(line); g.stroke(); });
    g.strokeStyle = '#C7FF4D';
    g.lineWidth = 1.5 * lw;
    ARTERIAL.forEach(function (line) { smooth(line); g.stroke(); });

    /* motes drifting along the arterials */
    if (!reduced) {
      g.fillStyle = '#F6EFE3';
      ARTERIAL.forEach(function (line, i) {
        var a = px(line[0]), b = px(line[line.length - 1]);
        var k = ((t * .00013) + i * .17) % 1;
        g.globalAlpha = .75;
        g.beginPath();
        g.arc(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, 1.7 * lw, 0, 6.2832);
        g.fill();
      });
      g.globalAlpha = 1;
    }

    /* the twelve real places */
    PLACES.forEach(function (p, i) {
      var q = px([p.lat, p.lng]);
      var pulse = reduced ? 0 : (Math.sin(t * .0011 + i) * .5 + .5);
      g.globalAlpha = .14 + pulse * .13;
      g.fillStyle = '#C7FF4D';
      g.beginPath(); g.arc(q.x, q.y, 8 * lw, 0, 6.2832); g.fill();
      g.globalAlpha = 1;
      g.fillStyle = '#F6EFE3';
      g.beginPath(); g.arc(q.x, q.y, 2.1 * lw, 0, 6.2832); g.fill();
    });

    g.restore();

    /* vignette so the plate sits inside the page */
    var vig = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .3, W / 2, H / 2, Math.max(W, H) * .72);
    vig.addColorStop(0, 'rgba(5,6,7,0)');
    vig.addColorStop(1, 'rgba(5,6,7,.82)');
    g.fillStyle = vig;
    g.fillRect(0, 0, W, H);
  }

  /* ---- run -------------------------------------------------------------- */
  var running = false, t0 = 0, visible = true, settle = reduced ? 1 : 0;
  function frame(now) {
    if (!running) return;
    if (!t0) t0 = now;
    if (settle < 1) {
      settle = Math.min(1, (now - t0) / 2600);
      var e = 1 - Math.pow(1 - settle, 3);
      cam.zoom += (camTo.zoom - cam.zoom) * (e * .14 + .02);
      cam.tilt += (camTo.tilt - cam.tilt) * (e * .14 + .02);
      cam.rot += (camTo.rot - cam.rot) * (e * .14 + .02);
      if (settle >= 1) { cam.zoom = camTo.zoom; cam.tilt = camTo.tilt; cam.rot = camTo.rot; }
    }
    draw(now);
    win.requestAnimationFrame(frame);
  }
  function start() { if (!running && visible) { running = true; t0 = 0; win.requestAnimationFrame(frame); } }
  function stop() { running = false; }

  size();
  draw(0);
  win.addEventListener('resize', function () { size(); draw(performance.now()); }, { passive: true });

  setTimeout(function () { if (intro) intro.classList.add('is-done'); }, reduced ? 60 : 520);

  if ('IntersectionObserver' in win) {
    new win.IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      if (visible) start(); else stop();
    }, { threshold: .05 }).observe(canvas);
  } else {
    start();
  }
})();
