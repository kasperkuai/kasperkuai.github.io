/* ==========================================================================
   WHEREAMI — a coordinate locator, not a boundary map.
   No geographic polygons are drawn: a graticule, a pulse at 30.59°N 114.31°E,
   and animated great-circle arcs to three cities. Everything is generated.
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

  var CITIES = [
    { n: 'SHANGHAI', nz: '上海', x: .78, y: .42, d: 690 },
    { n: 'BEIJING', nz: '北京', x: .70, y: .18, d: 1050 },
    { n: 'SHENZHEN', nz: '深圳', x: .70, y: .82, d: 920 },
    { n: 'CHENGDU', nz: '成都', x: .34, y: .52, d: 980 }
  ];
  var hero = { x: .50, y: .56 };

  var w = 0, h = 0, dpr = 1, mx = 0, my = 0, px = 0, py = 0;
  function size() {
    var r = host.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = r.width; h = r.height;
    c.width = w * dpr; c.height = h * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  size();
  window.addEventListener('resize', size);
  host.addEventListener('pointermove', function (e) {
    var r = host.getBoundingClientRect();
    mx = (e.clientX - r.left) / r.width - .5;
    my = (e.clientY - r.top) / r.height - .5;
  }, { passive: true });

  function arc(a, b, t, alpha) {
    var cx = (a.x + b.x) / 2, cy = Math.min(a.y, b.y) - .18;
    g.beginPath();
    g.moveTo(a.x * w, a.y * h);
    g.quadraticCurveTo(cx * w, cy * h, b.x * w, b.y * h);
    g.strokeStyle = 'rgba(159,232,224,' + alpha + ')';
    g.lineWidth = .9;
    g.setLineDash([2, 6]);
    g.lineDashOffset = -t * 0.02;
    g.stroke();
    g.setLineDash([]);
    /* a packet travelling the arc */
    var k = ((t * .00012) % 1);
    var ix = (1 - k) * (1 - k) * a.x * w + 2 * (1 - k) * k * cx * w + k * k * b.x * w;
    var iy = (1 - k) * (1 - k) * a.y * h + 2 * (1 - k) * k * cy * h + k * k * b.y * h;
    g.beginPath(); g.arc(ix, iy, 1.6, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255,232,201,.9)'; g.fill();
  }

  function frame(t) {
    requestAnimationFrame(frame);
    if (!w || c.offsetParent === null) return;
    px += (mx * 10 - px) * .05;
    py += (my * 8 - py) * .05;
    g.clearRect(0, 0, w, h);

    /* graticule */
    g.save();
    g.translate(px, py);
    g.strokeStyle = 'rgba(246,239,227,.07)';
    g.lineWidth = 1;
    var step = 46;
    for (var x = -step; x < w + step; x += step) {
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke();
    }
    for (var y = -step; y < h + step; y += step) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
    }
    /* the two axis lines that matter */
    g.strokeStyle = 'rgba(199,255,77,.16)';
    g.beginPath(); g.moveTo(0, hero.y * h); g.lineTo(w, hero.y * h); g.stroke();
    g.beginPath(); g.moveTo(hero.x * w, 0); g.lineTo(hero.x * w, h); g.stroke();
    g.restore();

    /* arcs */
    for (var i = 0; i < CITIES.length; i++) arc(hero, CITIES[i], t + i * 900, .30);

    /* cities */
    for (var j = 0; j < CITIES.length; j++) {
      var ci = CITIES[j];
      g.beginPath(); g.arc(ci.x * w, ci.y * h, 2.4, 0, Math.PI * 2);
      g.fillStyle = 'rgba(246,239,227,.55)'; g.fill();
      g.font = '500 9px ui-monospace, monospace';
      g.fillStyle = 'rgba(246,239,227,.42)';
      g.fillText(zh() ? ci.nz : ci.n, ci.x * w + 8, ci.y * h + 3);
    }

    /* the marker */
    var hx = hero.x * w, hy = hero.y * h;
    for (var k = 0; k < 3; k++) {
      var ph = ((t * .0004) + k / 3) % 1;
      g.beginPath();
      g.arc(hx, hy, 6 + ph * 46, 0, Math.PI * 2);
      g.strokeStyle = 'rgba(255,226,184,' + (0.34 * (1 - ph)).toFixed(3) + ')';
      g.lineWidth = 1;
      g.stroke();
    }
    g.beginPath(); g.arc(hx, hy, 3.4, 0, Math.PI * 2);
    g.fillStyle = '#FFE9C9'; g.fill();
    g.beginPath(); g.arc(hx, hy, 11, 0, Math.PI * 2);
    g.strokeStyle = 'rgba(255,226,184,.6)'; g.stroke();

    /* sweep */
    var ang = (t * .00035) % (Math.PI * 2);
    var grad = g.createLinearGradient(hx, hy, hx + Math.cos(ang) * 130, hy + Math.sin(ang) * 130);
    grad.addColorStop(0, 'rgba(199,255,77,.22)');
    grad.addColorStop(1, 'rgba(199,255,77,0)');
    g.beginPath(); g.moveTo(hx, hy);
    g.arc(hx, hy, 130, ang - .18, ang);
    g.closePath(); g.fillStyle = grad; g.fill();

    /* corner ticks */
    g.font = '500 9px ui-monospace, monospace';
    g.fillStyle = 'rgba(246,239,227,.34)';
    g.fillText('30.59°N', 14, h - 16);
    g.fillText('114.31°E', 14, h - 32);

    if (readout) {
      var now = new Date(Date.now() + (8 * 60 + new Date().getTimezoneOffset()) * 60000);
      var hh = String(now.getHours()).padStart(2, '0');
      var mm = String(now.getMinutes()).padStart(2, '0');
      var ss = String(now.getSeconds()).padStart(2, '0');
      readout.textContent = hh + ':' + mm + ':' + ss + ' UTC+8';
    }
  }
  if (reduced) {
    /* one static frame: same layout, no motion */
    w = w || 1; h = h || 1;
    frame(0);
  } else {
    requestAnimationFrame(frame);
  }
})();
