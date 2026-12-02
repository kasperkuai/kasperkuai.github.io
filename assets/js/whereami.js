/* ==========================================================================
   WHEREAMI — schematic coordinate locator.

   Compliance note: no third-party map tiles, no boundary polygons, no API key.
   Everything below is generated locally: a graticule, an abstract dot-matrix
   landmass (a schematic impression, NOT a national or administrative border),
   real city coordinates in an equirectangular projection, and two-way great
   circle-ish flight paths with aircraft. Hong Kong is labelled as part of China.
   ========================================================================== */
(function () {
  'use strict';
  var doc = document;
  var host = doc.querySelector('[data-where]');
  if (!host) return;
  var c = host.querySelector('canvas');
  var readout = host.querySelector('[data-where-time]');
  if (!c) return;
  var g = c.getContext('2d');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var zh = function () { return doc.documentElement.getAttribute('lang') === 'zh-CN'; };

  /* Equirectangular window over China. Coordinates are real (lon, lat). */
  var LON0 = 96, LON1 = 128, LAT0 = 17, LAT1 = 45;
  function proj(lon, lat) {
    return {
      x: (lon - LON0) / (LON1 - LON0),
      y: (LAT1 - lat) / (LAT1 - LAT0)
    };
  }

  var HERO = { n: 'WUHAN', nz: '武汉', lon: 114.31, lat: 30.59 };
  HERO.p = proj(HERO.lon, HERO.lat);

  var CITIES = [
    { n: 'BEIJING', nz: '北京', lon: 116.41, lat: 39.90 },
    { n: 'SHANGHAI', nz: '上海', lon: 121.47, lat: 31.23 },
    { n: 'CHENGDU', nz: '成都', lon: 104.07, lat: 30.67 },
    { n: 'SHENZHEN', nz: '深圳', lon: 114.06, lat: 22.54 },
    { n: 'HONG KONG, CHINA', nz: '中国香港', lon: 114.17, lat: 22.32 }
  ];
  CITIES.forEach(function (o) { o.p = proj(o.lon, o.lat); });

  /* An abstract dot-matrix landmass. This is a schematic cluster of points,
     not a traced outline: no border line is drawn at any point. */
  /* An abstract dot-matrix landmass. Compliance: NO boundary polygon, NO
     national border line, NO third-party tiles. This is a soft density field
     of overlapping gaussians — a schematic impression of where the land is,
     generated locally from coordinates, not a traced or imported outline. */
  var DOTS = [], SPARKS = [];
  (function buildDots() {
    var B = [
      [0.50, 0.50, 0.255, 0.235, 1.00],
      [0.31, 0.39, 0.150, 0.170, 0.72],
      [0.70, 0.62, 0.135, 0.135, 0.62],
      [0.60, 0.30, 0.170, 0.115, 0.58],
      [0.40, 0.70, 0.135, 0.120, 0.45],
      [0.20, 0.55, 0.090, 0.150, 0.34],
      [0.78, 0.38, 0.080, 0.100, 0.30]
    ];
    var step = 0.0105;
    for (var y = 0.08; y < 0.95; y += step) {
      for (var x = 0.03; x < 0.98; x += step) {
        var d = 0;
        for (var i = 0; i < B.length; i++) {
          d += Math.exp(-Math.pow((x - B[i][0]) / B[i][2], 2)
                        - Math.pow((y - B[i][1]) / B[i][3], 2)) * B[i][4];
        }
        /* jittered threshold gives an organic, non-gridded edge */
        var jitter = (Math.sin(x * 173.3 + y * 91.7) + Math.cos(x * 63.1 - y * 141.9)) * 0.042;
        if (d + jitter > 0.50) {
          var a = Math.min(1, (d + jitter - 0.50) * 1.35);
          DOTS.push({ x: x, y: y, a: a });
          if (Math.random() < 0.055) SPARKS.push({ x: x, y: y, ph: Math.random() * 6.283 });
        }
      }
    }
  })();

  var w = 0, h = 0, dpr = 1, mx = 0, my = 0, px = 0, py = 0;
  function size() {
    var r = host.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = r.width; h = r.height;
    c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  size();
  window.addEventListener('resize', size);
  host.addEventListener('pointermove', function (e) {
    var r = host.getBoundingClientRect();
    mx = (e.clientX - r.left) / r.width - .5;
    my = (e.clientY - r.top) / r.height - .5;
  }, { passive: true });
  host.addEventListener('pointerleave', function () { mx = 0; my = 0; });

  function pt(o) { return { x: o.p.x * w, y: o.p.y * h }; }

  /* quadratic arc control point, lifted above the straight line */
  function ctrl(a, b) {
    var dx = b.x - a.x, dy = b.y - a.y;
    var len = Math.sqrt(dx * dx + dy * dy);
    var lift = Math.min(74, len * 0.34);
    return { x: (a.x + b.x) / 2 - dy / (len || 1) * lift,
             y: (a.y + b.y) / 2 + dx / (len || 1) * lift };
  }
  function q(a, cp, b, k) {
    var u = 1 - k;
    return { x: u * u * a.x + 2 * u * k * cp.x + k * k * b.x,
             y: u * u * a.y + 2 * u * k * cp.y + k * k * b.y };
  }
  function qtan(a, cp, b, k) {
    return { x: 2 * (1 - k) * (cp.x - a.x) + 2 * k * (b.x - cp.x),
             y: 2 * (1 - k) * (cp.y - a.y) + 2 * k * (b.y - cp.y) };
  }

  function plane(x, y, ang, alpha, acid) {
    g.save();
    g.translate(x, y);
    g.rotate(ang);
    g.globalAlpha = alpha;
    g.fillStyle = acid ? '#C6F24B' : '#F6EFE3';
    /* a small swept-wing silhouette: nose, wings, tail */
    g.beginPath();
    g.moveTo(8.6, 0);
    g.lineTo(-2.8, 2.3);
    g.lineTo(-6.4, 2.0);
    g.lineTo(-4.2, 0.6);
    g.lineTo(-6.4, -2.0);
    g.lineTo(-2.8, -2.3);
    g.closePath();
    g.fill();
    g.restore();
    g.globalAlpha = 1;
  }

  function route(a, b, t, idx, alpha) {
    var A = pt(a), B = pt(b), CP = ctrl(A, B);
    /* soft glow under the corridor */
    g.beginPath();
    g.moveTo(A.x, A.y);
    g.quadraticCurveTo(CP.x, CP.y, B.x, B.y);
    g.strokeStyle = 'rgba(159,232,224,' + (alpha * 0.10).toFixed(3) + ')';
    g.lineWidth = 5.5; g.stroke();
    /* dashed flight path */
    g.beginPath();
    g.moveTo(A.x, A.y);
    g.quadraticCurveTo(CP.x, CP.y, B.x, B.y);
    g.setLineDash([2, 7]);
    g.lineDashOffset = -t * 0.014 - idx * 9;
    g.strokeStyle = 'rgba(159,232,224,' + (alpha * 0.78).toFixed(3) + ')';
    g.lineWidth = 1.05;
    g.stroke();
    g.setLineDash([]);
    /* route label at the apex of the arc */
    var mid = q(A, CP, B, 0.5);
    g.font = '500 7.5px ui-monospace, monospace';
    g.fillStyle = 'rgba(159,232,224,.44)';
    var tag = (zh() ? '武汉' : 'WUH') + ' ⇄ ' + (zh() ? b.nz : b.n.split(',')[0]);
    g.fillText(tag, mid.x + 5, mid.y - 6);

    /* two aircraft on each route, flying in opposite directions */
    var speed = 0.000075 + idx * 0.000009;
    var k1 = (t * speed + idx * 0.19) % 1;
    var k2 = (1 - k1 + 0.5) % 1;
    [k1, k2].forEach(function (k, j) {
      var P = q(A, CP, B, k), T = qtan(A, CP, B, k);
      var ang = Math.atan2(T.y, T.x);
      /* contrail: a short tail behind the aircraft */
      g.beginPath();
      for (var s = 0; s <= 7; s++) {
        var kk = Math.max(0, k - s * 0.012);
        var Q = q(A, CP, B, kk);
        if (s === 0) g.moveTo(Q.x, Q.y); else g.lineTo(Q.x, Q.y);
      }
      g.strokeStyle = 'rgba(255,233,201,' + (0.20 * (1 - j * 0.35)).toFixed(3) + ')';
      g.lineWidth = 1.1;
      g.stroke();
      plane(P.x, P.y, ang, 0.92, j === 0 && idx % 2 === 0);
    });
  }

  function frame(t) {
    requestAnimationFrame(frame);
    if (!w || c.offsetParent === null) return;
    px += (mx * 9 - px) * 0.045;
    py += (my * 7 - py) * 0.045;
    g.clearRect(0, 0, w, h);

    /* --- graticule --- */
    g.save();
    g.translate(px, py);
    g.lineWidth = 1;
    g.strokeStyle = 'rgba(246,239,227,.055)';
    for (var lon = LON0; lon <= LON1; lon += 4) {
      var X = proj(lon, 0).x * w;
      g.beginPath(); g.moveTo(X, 0); g.lineTo(X, h); g.stroke();
    }
    for (var lat = LAT0; lat <= LAT1; lat += 4) {
      var Y = proj(0, lat).y * h;
      g.beginPath(); g.moveTo(0, Y); g.lineTo(w, Y); g.stroke();
    }
    /* equator-ish reference axis through Wuhan */
    g.strokeStyle = 'rgba(198,242,75,.14)';
    g.beginPath(); g.moveTo(0, HERO.p.y * h); g.lineTo(w, HERO.p.y * h); g.stroke();
    g.beginPath(); g.moveTo(HERO.p.x * w, 0); g.lineTo(HERO.p.x * w, h); g.stroke();

    /* --- abstract landmass dots: two-tone, brighter core --- */
    for (var i = 0; i < DOTS.length; i++) {
      var D = DOTS[i];
      var flick = 0.76 + Math.sin(t * 0.0011 + D.x * 31 + D.y * 17) * 0.24;
      g.globalAlpha = D.a * 0.46 * flick;
      g.fillStyle = D.a > 0.72 ? '#FFE9C9' : '#9FE8E0';
      g.beginPath(); g.arc(D.x * w, D.y * h, D.a > 0.72 ? 1.05 : 0.85, 0, Math.PI * 2); g.fill();
    }
    /* a handful of slow-blinking survey sparks keep the plate alive */
    for (var si = 0; si < SPARKS.length; si++) {
      var S = SPARKS[si];
      var sa = 0.18 + 0.42 * Math.max(0, Math.sin(t * 0.0016 + S.ph));
      g.globalAlpha = sa;
      g.fillStyle = '#F6EFE3';
      g.beginPath(); g.arc(S.x * w, S.y * h, 1.25, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1;

    /* --- lon/lat tick labels --- */
    g.font = '500 8px ui-monospace, monospace';
    g.fillStyle = 'rgba(246,239,227,.30)';
    g.fillText('100°E', proj(100, 0).x * w + 3, h - 8);
    g.fillText('110°E', proj(110, 0).x * w + 3, h - 8);
    g.fillText('120°E', proj(120, 0).x * w + 3, h - 8);
    g.fillText('40°N', 5, proj(0, 40).y * h - 4);
    g.fillText('30°N', 5, proj(0, 30).y * h - 4);
    g.fillText('20°N', 5, proj(0, 20).y * h - 4);
    g.restore();

    /* --- routes --- */
    for (var i2 = 0; i2 < CITIES.length; i2++) route(HERO, CITIES[i2], t, i2, 1);

    /* --- city nodes --- */
    for (var j = 0; j < CITIES.length; j++) {
      var ci = CITIES[j], P = pt(ci);
      g.beginPath(); g.arc(P.x, P.y, 2.1, 0, Math.PI * 2);
      g.fillStyle = 'rgba(246,239,227,.7)'; g.fill();
      g.beginPath(); g.arc(P.x, P.y, 6.5, 0, Math.PI * 2);
      g.strokeStyle = 'rgba(246,239,227,.28)'; g.lineWidth = 0.8; g.stroke();
      var cph = ((t * 0.00035) + j * 0.2) % 1;
      g.beginPath(); g.arc(P.x, P.y, 3 + cph * 15, 0, Math.PI * 2);
      g.strokeStyle = 'rgba(159,232,224,' + (0.24 * (1 - cph)).toFixed(3) + ')';
      g.lineWidth = 0.8; g.stroke();
      g.font = '500 8.5px ui-monospace, monospace';
      g.fillStyle = 'rgba(246,239,227,.62)';
      var label = zh() ? ci.nz : ci.n;
      var tw = g.measureText(label).width;
      g.fillText(label, Math.min(w - tw - 4, P.x + 9), P.y + 3);
    }

    /* --- Wuhan marker --- */
    var H = pt(HERO), hx = H.x, hy = H.y;
    for (var k = 0; k < 3; k++) {
      var ph = ((t * 0.00042) + k / 3) % 1;
      g.beginPath(); g.arc(hx, hy, 7 + ph * 52, 0, Math.PI * 2);
      g.strokeStyle = 'rgba(255,226,184,' + (0.38 * (1 - ph)).toFixed(3) + ')';
      g.lineWidth = 1; g.stroke();
    }
    /* rotating radar sweep */
    var ang = (t * 0.00038) % (Math.PI * 2);
    var grad = g.createLinearGradient(hx, hy, hx + Math.cos(ang) * 140, hy + Math.sin(ang) * 140);
    grad.addColorStop(0, 'rgba(198,242,75,.20)');
    grad.addColorStop(1, 'rgba(198,242,75,0)');
    g.beginPath(); g.moveTo(hx, hy);
    g.arc(hx, hy, 140, ang - 0.22, ang);
    g.closePath(); g.fillStyle = grad; g.fill();
    g.beginPath(); g.arc(hx, hy, 12, 0, Math.PI * 2);
    g.strokeStyle = 'rgba(255,226,184,.7)'; g.lineWidth = 1; g.stroke();
    g.beginPath(); g.arc(hx, hy, 3.6, 0, Math.PI * 2);
    g.fillStyle = '#FFE9C9'; g.fill();
    g.font = '600 9px ui-monospace, monospace';
    g.fillStyle = 'rgba(255,233,201,.9)';
    g.fillText(zh() ? '武汉 · 中国' : 'WUHAN · CHINA', hx + 16, hy - 12);

    if (readout) {
      var now = new Date(Date.now() + (8 * 60 + new Date().getTimezoneOffset()) * 60000);
      var hh = String(now.getHours()).padStart(2, '0');
      var mm = String(now.getMinutes()).padStart(2, '0');
      var ss = String(now.getSeconds()).padStart(2, '0');
      readout.textContent = hh + ':' + mm + ':' + ss + ' UTC+8';
    }
  }
  if (reduced) frame(0);
  else requestAnimationFrame(frame);
})();
