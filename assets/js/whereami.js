/* ==========================================================================
   WHEREAMI — schematic coordinate locator ("GLOBAL SIGNAL").

   Compliance note: no third-party map tiles, no boundary polygons, no API key.
   Everything below is generated locally: a graticule, an abstract dot-matrix
   landmass (a schematic impression, NOT a national or administrative border),
   real city coordinates in an equirectangular projection, and two-way great
   circle-ish flight paths with aircraft. Hong Kong is labelled as part of China.

   Hierarchy: Wuhan is the hero (breathing halo, expanding rings, radar
   sweep, capsule label); the five city routes are the network (solid
   1.5px arcs, signal dots, aircraft); the dots and graticule are the
   quiet background, brighter only around Wuhan. Meta text is the
   quietest layer. Hover a city (or Wuhan) for a tooltip with real
   coordinates and the real great-circle distance from Wuhan. The loop
   pauses off-screen, and the intro (Wuhan first, then routes west →
   east with one radar sweep) plays once on first entry. Reduced motion
   draws one finished frame, no flow, no parallax.
   ========================================================================== */
(function () {
  'use strict';
  var doc = document;
  var host = doc.querySelector('[data-where]');
  if (!host) return;
  var c = host.querySelector('canvas');
  var readout = host.querySelector('[data-where-time]');
  var tip = host.querySelector('[data-where-tip]');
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
    /* Shenzhen and Hong Kong are 27 km apart and coincide at this scale
       (~6px): Hong Kong is nudged for legibility, so both nodes stay
       separately hoverable. Tooltip distances still use true coords. */
    { n: 'HONG KONG, CHINA', nz: '中国香港', lon: 114.17, lat: 22.32, ox: 18, oy: 12 }
  ];
  CITIES.forEach(function (o) { o.p = proj(o.lon, o.lat); });

  /* great-circle distance from Wuhan, in km — computed from the real
     coordinates above, so the tooltip never shows an invented number. */
  function haversine(a, b) {
    var R = 6371, dLa = (b.lat - a.lat) * Math.PI / 180, dLo = (b.lon - a.lon) * Math.PI / 180;
    var s = Math.sin(dLa / 2) * Math.sin(dLa / 2)
      + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180)
      * Math.sin(dLo / 2) * Math.sin(dLo / 2);
    return 2 * R * Math.asin(Math.sqrt(s));
  }
  CITIES.forEach(function (o) { o.km = Math.round(haversine(HERO, o)); });
  /* west → east, for the intro: routes light up left to right. */
  var ORDER = CITIES.map(function (o, i) { return i; })
    .sort(function (a, b) { return CITIES[a].lon - CITIES[b].lon; });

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

  var w = 0, h = 0, hostH = 0, hostW = 0, dpr = 1, mx = 0, my = 0, pxA = 0, pyA = 0, pxB = 0, pyB = 0, cTop = 0, cLeft = 0;
  var hover = -1;   /* index into CITIES, -2 for Wuhan, -1 for none */
  var mX = 0, mY = 0, mType = 'mouse';
  function size() {
    /* the canvas's own box, not the host's: the head and foot add
       ~80px, and sizing from the host squashed the projection ~15%
       vertically (circles drew as ellipses). */
    var r = c.getBoundingClientRect();
    var hr = host.getBoundingClientRect();
    hostH = hr.height; hostW = hr.width;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = r.width; h = r.height;
    c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    /* canvas offset inside the host, for the tooltip (the hit test now
       reads canvas-relative coords straight from the event). */
    cTop = r.top - hr.top;
    cLeft = r.left - hr.left;
  }
  size();
  window.addEventListener('resize', size);
  host.addEventListener('pointermove', function (e) {
    var r = host.getBoundingClientRect();
    mx = (e.clientX - r.left) / r.width - .5;
    my = (e.clientY - r.top) / r.height - .5;
    /* canvas pixels, for the city hit test: the canvas sits inside the
       host's .9rem padding, so host-relative coords shifted every hit
       zone ~14px left of its node — dead-centre hover scored 207/225,
       and any small offset missed entirely (Beijing kept failing). */
    var cr = c.getBoundingClientRect();
    mX = e.clientX - cr.left;
    mY = e.clientY - cr.top;
    mType = e.pointerType || 'mouse';
  }, { passive: true });
  host.addEventListener('pointerleave', function () { mx = 0; my = 0; hover = -1; });

  function pt(o) { return { x: o.p.x * w + (o.ox || 0), y: o.p.y * h + (o.oy || 0) }; }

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

  /* rounded-rect path (roundRect is not in every browser yet) */
  function capsule(x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.lineTo(x + w - r, y);
    g.arcTo(x + w, y, x + w, y + r, r);
    g.lineTo(x + w, y + h - r);
    g.arcTo(x + w, y + h, x + w - r, y + h, r);
    g.lineTo(x + r, y + h);
    g.arcTo(x, y + h, x, y + h - r, r);
    g.lineTo(x, y + r);
    g.arcTo(x, y, x + r, y, r);
    g.closePath();
  }

  /* the city tooltip: name, real coordinates, real distance from
     Wuhan. No project counts — the map holds no such data, and none
     is invented for the tooltip. */
  function fmtKm(km) { return km.toLocaleString('en-US'); }
  function updateTip() {
    if (!tip) return;
    if (hover === -1) { tip.classList.remove('is-on'); return; }
    var name, coord, dist;
    if (hover === -2) {
      name = zh() ? '武汉 · 中国' : 'WUHAN · CHINA';
      coord = '30.59°N 114.31°E';
      dist = zh() ? '你在这里' : 'YOU ARE HERE';
    } else {
      var cc = CITIES[hover];
      name = zh() ? cc.nz : cc.n;
      coord = cc.lat.toFixed(2) + '°N ' + cc.lon.toFixed(2) + '°E';
      dist = zh() ? ('距武汉 ' + fmtKm(cc.km) + ' 公里') : (fmtKm(cc.km) + ' KM FROM WUHAN');
    }
    tip.innerHTML = '<b>' + name + '</b><span>' + coord + '</span><span>' + dist + '</span>';
    /* near the node, clamped inside the host */
    var P = hover === -2 ? pt(HERO) : pt(CITIES[hover]);
    var tx = cLeft + P.x + pxB + 14, ty = cTop + P.y + pyB - 12;
    tip.style.left = '0px'; tip.style.top = '0px';
    var tw = tip.offsetWidth, th = tip.offsetHeight;
    tx = Math.max(8, Math.min(hostW - tw - 8, tx));
    ty = Math.max(8, Math.min(hostH - th - 8, ty));
    tip.style.left = tx + 'px';
    tip.style.top = ty + 'px';
    tip.classList.add('is-on');
  }

  function route(a, b, t, idx, alpha) {
    var A = pt(a), B = pt(b), CP = ctrl(A, B);
    var hot = hover === idx;
    var lineCol = hot ? '198,242,75' : '159,232,224';
    /* soft glow under the corridor */
    g.beginPath();
    g.moveTo(A.x, A.y);
    g.quadraticCurveTo(CP.x, CP.y, B.x, B.y);
    g.strokeStyle = 'rgba(' + lineCol + ',' + (alpha * 0.10).toFixed(3) + ')';
    g.lineWidth = 5.5; g.stroke();
    /* solid flight path — 1.5px, no longer a thin dash */
    g.beginPath();
    g.moveTo(A.x, A.y);
    g.quadraticCurveTo(CP.x, CP.y, B.x, B.y);
    g.strokeStyle = 'rgba(' + lineCol + ',' + (alpha * (hot ? 0.95 : 0.42)).toFixed(3) + ')';
    g.lineWidth = hot ? 2 : 1.5;
    g.stroke();
    /* route label at the apex of the arc */
    var mid = q(A, CP, B, 0.5);
    g.font = '500 8px "Space Grotesk", ui-monospace, monospace';
    g.fillStyle = 'rgba(159,232,224,' + (alpha * 0.44).toFixed(3) + ')';
    var tag = (zh() ? '武汉' : 'WUH') + ' ⇄ ' + (zh() ? b.nz : b.n.split(',')[0]);
    g.fillText(tag, mid.x + 5, mid.y - 6);

    /* a signal dot with a short tail, Wuhan → city, slow like a
       satellite handover — the data-flow the dashes used to hint at */
    var sk = (t * 0.00007 + idx * 0.23) % 1;
    for (var s2 = 0; s2 < 4; s2++) {
      var kk = sk - s2 * 0.022;
      if (kk < 0) continue;
      var Q = q(A, CP, B, kk);
      g.globalAlpha = alpha * (0.9 - s2 * 0.22);
      g.fillStyle = '#C6F24B';
      g.beginPath(); g.arc(Q.x, Q.y, s2 === 0 ? 2.2 : 1.4, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1;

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
        var kk2 = Math.max(0, k - s * 0.012);
        var Q2 = q(A, CP, B, kk2);
        if (s === 0) g.moveTo(Q2.x, Q2.y); else g.lineTo(Q2.x, Q2.y);
      }
      g.strokeStyle = 'rgba(255,233,201,' + (0.20 * alpha * (1 - j * 0.35)).toFixed(3) + ')';
      g.lineWidth = 1.1;
      g.stroke();
      plane(P.x, P.y, ang, 0.92 * alpha, j === 0 && idx % 2 === 0);
    });
  }

  var visible = true, rafId = null;
  var introDone = false, introStart = -1, introT = 0;
  function frame(t) {
    if (!visible) { rafId = null; return; }
    if (!reduced) rafId = requestAnimationFrame(frame);
    if (!w || c.offsetParent === null) return;
    /* intro: Wuhan lights first, then the routes sweep in west → east
       over ~1.6 s. Reduced motion skips straight to the finished state. */
    if (reduced) { introT = 1; introDone = true; }
    else if (!introDone) {
      if (introStart < 0) introStart = t;
      introT = Math.min(1, (t - introStart) / 1600);
      if (introT >= 1) introDone = true;
    }
    /* parallax in two depths: the background drifts one way, the
       network the other, a few pixels only — depth without detaching
       the routes, which move together with their nodes in the slow layer. */
    pxA += (mx * 12 - pxA) * 0.045;
    pyA += (my * 9 - pyA) * 0.045;
    pxB += (mx * -4 - pxB) * 0.045;
    pyB += (my * -3 - pyB) * 0.045;
    g.clearRect(0, 0, w, h);

    /* --- graticule + dot landmass (far layer) --- */
    g.save();
    g.translate(pxA, pyA);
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
      /* the field around Wuhan burns a little brighter */
      var ddx = D.x * w - HERO.p.x * w, ddy = D.y * h - HERO.p.y * h;
      var near = (ddx * ddx + ddy * ddy) < 110 * 110 ? 1.6 : 1;
      g.globalAlpha = Math.min(1, D.a * 0.46 * flick * near);
      g.fillStyle = (D.a > 0.72 || near > 1) ? '#FFE9C9' : '#9FE8E0';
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
    g.font = '500 8px "Space Grotesk", ui-monospace, monospace';
    g.fillStyle = 'rgba(246,239,227,.30)';
    g.fillText('100°E', proj(100, 0).x * w + 3, h - 8);
    g.fillText('110°E', proj(110, 0).x * w + 3, h - 8);
    g.fillText('120°E', proj(120, 0).x * w + 3, h - 8);
    g.fillText('40°N', 5, proj(0, 40).y * h - 4);
    g.fillText('30°N', 5, proj(0, 30).y * h - 4);
    g.fillText('20°N', 5, proj(0, 20).y * h - 4);
    g.restore();

    /* --- network (near layer): routes, nodes, Wuhan --- */
    g.save();
    g.translate(pxB, pyB);

    /* hover hit test, in this layer's coordinates (mX/mY are already
       canvas-relative, read off the canvas rect per event) */
    var newHover = -1;
    if (mType === 'mouse' || mType === 'pen') {
      var best = 15 * 15;
      for (var hi = 0; hi < CITIES.length; hi++) {
        var HP = pt(CITIES[hi]);
        var hdx = (mX - (HP.x + pxB)), hdy = (mY - (HP.y + pyB));
        var hd = hdx * hdx + hdy * hdy;
        if (hd < best) { best = hd; newHover = hi; }
      }
      var HH = pt(HERO);
      var whx = mX - (HH.x + pxB), why = mY - (HH.y + pyB);
      if (whx * whx + why * why < 18 * 18) newHover = -2;
    }
    if (newHover !== hover) { hover = newHover; updateTip(); }

    /* routes: west → east stagger on entry; a hovered route stays
       full while the others dim, so the eye knows where to look */
    for (var i2 = 0; i2 < CITIES.length; i2++) {
      var order = ORDER.indexOf(i2);
      var rA = reduced ? 1 : Math.min(1, Math.max(0, (introT - order * 0.12) / 0.5));
      if (hover >= 0 && hover !== i2) rA *= 0.5;
      route(HERO, CITIES[i2], t, i2, rA);
    }

    /* --- city nodes: brighter dots, larger labels --- */
    for (var j = 0; j < CITIES.length; j++) {
      var ci = CITIES[j], P = pt(ci);
      var cA = reduced ? 1 : Math.min(1, Math.max(0, (introT - ORDER.indexOf(j) * 0.12) / 0.5));
      var isHot = hover === j;
      g.globalAlpha = cA;
      g.beginPath(); g.arc(P.x, P.y, isHot ? 3.9 : 2.6, 0, Math.PI * 2);
      g.fillStyle = isHot ? '#FFFFFF' : 'rgba(246,239,227,.95)'; g.fill();
      g.beginPath(); g.arc(P.x, P.y, isHot ? 9.5 : 6.5, 0, Math.PI * 2);
      g.strokeStyle = isHot ? 'rgba(198,242,75,.85)' : 'rgba(246,239,227,.4)';
      g.lineWidth = isHot ? 1.2 : 0.8; g.stroke();
      var cph = ((t * 0.00035) + j * 0.2) % 1;
      g.beginPath(); g.arc(P.x, P.y, 3 + cph * 15, 0, Math.PI * 2);
      g.strokeStyle = 'rgba(159,232,224,' + (0.24 * (1 - cph)).toFixed(3) + ')';
      g.lineWidth = 0.8; g.stroke();
      g.font = '500 10px "Space Grotesk", ui-monospace, monospace';
      g.fillStyle = 'rgba(246,239,227,.85)';
      var label = zh() ? ci.nz : ci.n;
      var tw = g.measureText(label).width;
      g.fillText(label, Math.min(w - tw - 4, P.x + 9), P.y + 3);
      g.globalAlpha = 1;
    }

    /* --- Wuhan marker: hero first in the intro --- */
    var wA = reduced ? 1 : Math.min(1, introT / 0.3);
    var H = pt(HERO), hx = H.x, hy = H.y;
    g.globalAlpha = wA;
    /* breathing halo: slow, soft, acid — the field around the hero */
    var breathe = 0.10 + 0.05 * Math.sin(t * 0.0012);
    var halo = g.createRadialGradient(hx, hy, 0, hx, hy, 85);
    halo.addColorStop(0, 'rgba(198,242,75,' + breathe.toFixed(3) + ')');
    halo.addColorStop(1, 'rgba(198,242,75,0)');
    g.fillStyle = halo;
    g.beginPath(); g.arc(hx, hy, 85, 0, Math.PI * 2); g.fill();
    /* entry radar ring: one sweep out from Wuhan as the block arrives */
    if (!introDone && !reduced) {
      g.beginPath(); g.arc(hx, hy, 8 + introT * 220, 0, Math.PI * 2);
      g.strokeStyle = 'rgba(198,242,75,' + (0.5 * (1 - introT)).toFixed(3) + ')';
      g.lineWidth = 1; g.stroke();
    }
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
    /* the core ring breathes 1 → 1.15 */
    var ringR = 12 * (1 + 0.075 * Math.sin(t * 0.0012));
    g.beginPath(); g.arc(hx, hy, ringR, 0, Math.PI * 2);
    g.strokeStyle = 'rgba(255,226,184,.7)'; g.lineWidth = 1; g.stroke();
    g.beginPath(); g.arc(hx, hy, 3.6, 0, Math.PI * 2);
    g.fillStyle = '#FFE9C9'; g.fill();
    /* Wuhan label in an accent-outlined capsule */
    var wLabel = zh() ? '武汉 · 中国' : 'WUHAN · CHINA';
    g.font = '600 11px "Space Grotesk", ui-monospace, monospace';
    var lw = g.measureText(wLabel).width;
    var lx = hx + 20, ly = hy - 12;
    capsule(lx - 7, ly - 14, lw + 14, 20, 10);
    g.fillStyle = 'rgba(9,10,11,.72)'; g.fill();
    g.strokeStyle = 'rgba(198,242,75,.55)'; g.lineWidth = 1; g.stroke();
    g.fillStyle = 'rgba(255,233,201,.95)';
    g.fillText(wLabel, lx, ly);
    g.globalAlpha = 1;
    g.restore();

    if (readout) {
      var now = new Date(Date.now() + (8 * 60 + new Date().getTimezoneOffset()) * 60000);
      var hh = String(now.getHours()).padStart(2, '0');
      var mm = String(now.getMinutes()).padStart(2, '0');
      var ss = String(now.getSeconds()).padStart(2, '0');
      readout.textContent = hh + ':' + mm + ':' + ss + ' UTC+8';
    }
  }
  /* the loop runs only while the block is on screen; the intro plays
     the first time it enters view. */
  function start() {
    if (rafId === null && visible) rafId = requestAnimationFrame(frame);
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      if (visible) start();
    }, { threshold: 0.1 }).observe(host);
  } else {
    visible = true;
    start();
  }
})();
