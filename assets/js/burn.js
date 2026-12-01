/* =========================================================
   纸张燃烧入场
   · 画布低分辨率渲染后放大：像素量受控，焦边放大后反而更像烧痕
   · 每帧只做一次"阈值比较"，阈值（距离 + 噪声）预先算好
   · 火焰/火星用预渲染的 sprite 叠加，避免逐帧建渐变
   ========================================================= */
(function () {
  'use strict';

  var KEY = 'linyuan.burn.2026';
  var root = document.documentElement;
  var overlay = document.querySelector('[data-burn]');
  if (!overlay) return;

  var cvs = overlay.querySelector('[data-burn-canvas]');
  var match = overlay.querySelector('[data-burn-match]');
  var ctx = cvs && cvs.getContext ? cvs.getContext('2d') : null;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var force = /[?&]burn=1/.test(location.search);

  /* 告诉页面里的兜底看门狗：这个模块跑起来了 */
  root.classList.add('burn-live');

  function seen() {
    try { return sessionStorage.getItem(KEY) === '1'; } catch (e) { return false; }
  }
  function remember() {
    try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
  }
  function reveal() {
    document.dispatchEvent(new CustomEvent('burn:reveal'));
  }
  function drop() {
    if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
    root.classList.remove('burn-on', 'burn-pending');
    reveal();
  }

  /* 不需要播放：直接交还页面 */
  if (!root.classList.contains('burn-pending') || (seen() && !force) || reduced || !ctx) { drop(); return; }

  root.classList.add('burn-on');

  /* ---------------------------------------------------------
     1. 缓冲区：纸张 / 阈值场 / 色表
     --------------------------------------------------------- */
  var W = 0, H = 0, N = 0, CX = 0, CY = 0, MAXR = 1, K = 1;
  var img = null, buf = null, paper = null, thr = null, LUT = null, sprites = [], ember = null, hot = null;
  var order = null, bStart = null;
  var BAND = 0.042;          // 焦痕带宽度（归一化距离）

  function sizeNow() {
    var vw = window.innerWidth, vh = window.innerHeight;
    K = Math.min(1, 700 / Math.max(vw, vh));
    W = Math.max(16, Math.round(vw * K));
    H = Math.max(16, Math.round(vh * K));
    cvs.width = W;
    cvs.height = H;
    N = W * H;
    CX = W / 2;
    CY = H / 2;
    MAXR = Math.sqrt(CX * CX + CY * CY);
    img = ctx.createImageData(W, H);
    buf = new Uint32Array(img.data.buffer);
  }

  function marginX() {
    var m = document.querySelector('.sheet__margin');
    if (m) {
      var r = m.getBoundingClientRect();
      if (r.left > 0 && r.width < 60) return r.left + r.width / 2;
    }
    return Math.max(22, window.innerWidth * .062);
  }

  function grainTile() {
    var c = document.createElement('canvas');
    c.width = c.height = 128;
    var g = c.getContext('2d');
    var d = g.createImageData(128, 128);
    var p = d.data;
    for (var i = 0; i < p.length; i += 4) {
      var v = 128 + (Math.random() * 2 - 1) * 46;
      p[i] = p[i + 1] = p[i + 2] = v;
      p[i + 3] = 255;
    }
    g.putImageData(d, 0, 0);
    return c;
  }

  function buildPaper() {
    var c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    var g = c.getContext('2d');

    g.fillStyle = '#f2ece1';
    g.fillRect(0, 0, W, H);

    /* 横格 —— 与首屏那张信纸同一套格线 */
    var gap = Math.max(5, Math.round(30 * K));
    g.fillStyle = 'rgba(23,20,15,.05)';
    for (var y = gap; y < H; y += gap) g.fillRect(0, y, W, 1);

    /* 红色边距线，对齐首屏 .sheet__margin */
    var mx = marginX() * K;
    if (mx > 1 && mx < W - 1) {
      g.fillStyle = 'rgba(210,69,28,.3)';
      g.fillRect(Math.round(mx), 0, 1, H);
    }

    /* 纸纤维颗粒 */
    g.globalAlpha = .9;
    g.globalCompositeOperation = 'overlay';
    g.fillStyle = g.createPattern(grainTile(), 'repeat');
    g.fillRect(0, 0, W, H);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';

    /* 纤维：几十根极淡的横向短丝，近看才有的纸感 */
    g.globalCompositeOperation = 'source-over';
    for (var f = 0; f < 90; f++) {
      var fy = Math.random() * H;
      var fx = Math.random() * W;
      var fl = (12 + Math.random() * 90) * K;
      g.strokeStyle = 'rgba(23,20,15,' + (0.012 + Math.random() * 0.03).toFixed(3) + ')';
      g.lineWidth = Math.random() < .7 ? .7 : 1.3;
      g.beginPath();
      g.moveTo(fx, fy);
      g.lineTo(fx + fl, fy + (Math.random() - .5) * 2.2);
      g.stroke();
    }

    /* 四边压暗，纸才有厚度 */
    var rg = g.createRadialGradient(CX, CY * .92, Math.min(W, H) * .2, CX, CY, Math.max(W, H) * .74);
    rg.addColorStop(0, 'rgba(23,20,15,0)');
    rg.addColorStop(1, 'rgba(23,20,15,.18)');
    g.fillStyle = rg;
    g.fillRect(0, 0, W, H);

    var d = g.getImageData(0, 0, W, H);
    paper = new Uint32Array(d.data.buffer);
  }

  function noise2d(gw, gh, seed) {
    var g = new Float32Array((gw + 2) * (gh + 2));
    var s = seed >>> 0 || 1;
    for (var i = 0; i < g.length; i++) {
      s = (s * 1664525 + 1013904223) >>> 0;
      g[i] = s / 4294967296;
    }
    return function (u, v) {
      var x = u * gw, y = v * gh;
      var x0 = x | 0, y0 = y | 0;
      if (x0 < 0) x0 = 0; if (x0 > gw - 1) x0 = gw - 1;
      if (y0 < 0) y0 = 0; if (y0 > gh - 1) y0 = gh - 1;
      var fx = x - x0, fy = y - y0;
      fx = fx * fx * (3 - 2 * fx);
      fy = fy * fy * (3 - 2 * fy);
      var row = gw + 2;
      var a = g[y0 * row + x0], b = g[y0 * row + x0 + 1];
      var c = g[(y0 + 1) * row + x0], d = g[(y0 + 1) * row + x0 + 1];
      return (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy;
    };
  }

  function buildField() {
    thr = new Float32Array(N);
    var lo = noise2d(7, 6, 911);
    var md = noise2d(23, 18, 77);
    var hi = noise2d(74, 58, 31);
    var i = 0;
    for (var y = 0; y < H; y++) {
      var dy = y - CY;
      var v = y / H;
      for (var x = 0; x < W; x++, i++) {
        var dx = x - CX;
        var t = Math.sqrt(dx * dx + dy * dy) / MAXR
              + (lo(x / W, v) - .5) * .060
              + (md(x / W, v) - .5) * .034
              + (hi(x / W, v) - .5) * .022;
        thr[i] = t > .004 ? t : .004;
      }
    }
  }

  /* 按阈值分桶排序：每帧只需重算燃烧带内的像素 */
  function buildOrder() {
    var B = 1024;
    var cnt = new Uint32Array(B + 1);
    var i, b;
    for (i = 0; i < N; i++) {
      b = (thr[i] * 1024) | 0;
      if (b < 0) b = 0; else if (b > B - 1) b = B - 1;
      cnt[b + 1]++;
    }
    for (i = 0; i < B; i++) cnt[i + 1] += cnt[i];
    var pos = cnt.slice(0, B);
    order = new Uint32Array(N);
    for (i = 0; i < N; i++) {
      b = (thr[i] * 1024) | 0;
      if (b < 0) b = 0; else if (b > B - 1) b = B - 1;
      order[pos[b]++] = i;
    }
    bStart = cnt;
  }

  function buildLUT() {
    var stops = [
      [0.00, 238, 226, 206],
      [0.14, 214, 188, 156],
      [0.30, 176, 138,  98],
      [0.46, 126,  86,  56],
      [0.62,  70,  44,  28],
      [0.78,  32,  20,  14],
      [0.88,  23,  14,  10],
      [0.94,  66,  24,  12],
      [0.98, 138,  50,  20],
      [1.00, 196,  90,  38]
    ];
    LUT = new Uint32Array(64);
    for (var k = 0; k < 64; k++) {
      var t = k / 63, j = 0;
      while (j < stops.length - 2 && t > stops[j + 1][0]) j++;
      var a = stops[j], b = stops[j + 1];
      var f = (t - a[0]) / (b[0] - a[0]);
      f = f < 0 ? 0 : f > 1 ? 1 : f;
      var r = Math.round(a[1] + (b[1] - a[1]) * f);
      var gg = Math.round(a[2] + (b[2] - a[2]) * f);
      var bl = Math.round(a[3] + (b[3] - a[3]) * f);
      LUT[k] = ((255 << 24) | (bl << 16) | (gg << 8) | r) >>> 0;
    }
  }

  /* 火苗的高度场：一圈约 30 条火舌，高低由低频"团簇"决定，
     每一条再各自抖动 —— 这是"有高有低、连成一片"的来源。
     低角度分成 r 值由 sin 决定，所以火苗一律向上窜，不随纸边转向。 */
  /* 火高 = 一条连续起伏的火线 + 几处窜高的火舌 + 细碎抖动。
     纯 cos^ 尖峰排一圈会变成"梳子"，所以主体用宽峰，只在几处拔高。 */
  function fireH(a, now, seed) {
    var hot = heatAt(a, now);
    if (hot <= .001) return 0;
    var up = (1 - Math.sin(a)) * .5;                 // 顶端 1，底端 0
    var dir = .16 + .84 * Math.pow(up, .95);         // 两侧也带火，底部只阴燃
    var ph = seed * .55;
    var line = .5 + .5 * Math.sin(a * 17 + ph + now * .0016);
    var hump = Math.pow(line, 1.25);
    var tall = Math.pow(.5 + .5 * Math.sin(a * 6.1 - ph * 2.2 + now * .0013), 2.2);
    var beat = .62 + .38 * (.5 + .5 * Math.sin(a * 11.7 + ph * 3.1 - now * .0019));
    var flick = .78 + .22 * Math.sin(now * .0125 + a * 13.7 + ph * 1.3);
    return hot * dir * (hump * .78 + tall * .34) * beat * flick;
  }

  /* 火星 / 余烬用的暖点 */
  function emberDot() {
    var c = document.createElement('canvas');
    c.width = c.height = 32;
    var g = c.getContext('2d');
    var rg = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    rg.addColorStop(0, 'rgba(255,244,214,1)');
    rg.addColorStop(.26, 'rgba(255,182,74,.88)');
    rg.addColorStop(.58, 'rgba(228,90,22,.34)');
    rg.addColorStop(1, 'rgba(178,38,8,0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, 32, 32);
    return c;
  }

  function hotDot() {
    var c = document.createElement('canvas');
    c.width = c.height = 48;
    var g = c.getContext('2d');
    var rg = g.createRadialGradient(24, 24, 0, 24, 24, 24);
    rg.addColorStop(0, 'rgba(255,253,244,1)');
    rg.addColorStop(.26, 'rgba(255,236,172,.92)');
    rg.addColorStop(.6, 'rgba(255,176,66,.36)');
    rg.addColorStop(1, 'rgba(255,140,44,0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, 48, 48);
    return c;
  }

  function buildSprites() {
    sprites = [];
    ember = emberDot();
    hot = hotDot();
  }

  function rebuild() {
    sizeNow();
    buildPaper();
    buildField();
    buildOrder();
  }

  /* 整幅重绘（点火前 / 尺寸变化后） */
  function paintAll(f) {
    var inv = 1 / BAND;
    for (var i = 0; i < N; i++) {
      var d = f - thr[i];
      if (d <= 0) buf[i] = paper[i];
      else if (d >= BAND) buf[i] = 0;
      else buf[i] = LUT[(d * inv * 63.9) | 0];
    }
    ctx.putImageData(img, 0, 0);
    overlay.classList.add('is-painted');
  }

  /* ---------------------------------------------------------
     2. 燃烧
     --------------------------------------------------------- */
  var DUR = 4200;
  var front = -0.02;
  var holeFront = -1;        // 已经完全烧穿到的位置（掉帧时用它补齐缺口）
  var sparks = [];
  var t0 = 0, lastT = 0, raf = 0, lit = false, revealed = false, freed = false, opened = false;

  function ignite() {
    if (lit) return;
    lit = true;
    overlay.classList.add('is-lit');
    if (match) match.classList.add('is-lit');
    t0 = performance.now();
    lastT = t0;
    if (!revealed) { revealed = true; reveal(); }
    /* 火苗已经落到纸上，火柴让位 */
    window.setTimeout(function () {
      if (match) match.classList.add('is-gone');
    }, 620);
    raf = requestAnimationFrame(loop);
  }

  /* 火焰沿火线分布：热的地方起大团，冷的地方只阴燃。
     所有火苗都朝上 —— 浮力方向不随纸边角度变化，这是"像火"的关键。 */
  function heatAt(a, now) {
    var h = .52
          + .30 * Math.sin(a * 3.1 + now * .0019)
          + .22 * Math.sin(a * 6.7 - now * .0031)
          + .13 * Math.sin(a * 11.3 + now * .0047);
    if (h < 0) h = 0; else if (h > 1.05) h = 1.05;
    /* 最冷的一段也留一点火：火线是连着的，只有高低，没有断口 */
    return .22 + .78 * (h / 1.05);
  }

  /* 一条沿纸缘起伏的火带：外轮廓是火舌尖端，内轮廓贴着炭边。
     分层叠色（暗红烟舌 → 橙 → 亮黄 → 白热）得到明暗，
     而不是沿圆周摆一圈 sprite —— 那只会得到等距的三角尖刺。 */
  function ribbon(rb, amp, seed, now, col, alpha) {
    var STEPS = 240, TAU = Math.PI * 2;
    ctx.beginPath();
    for (var i = 0; i <= STEPS; i++) {
      var a = (i / STEPS) * TAU;
      var h = fireH(a, now, seed) * amp;
      var bx = CX + Math.cos(a) * rb;
      var by = CY + Math.sin(a) * rb;
      var lean = Math.sin(a * 3.3 + now * .0023 + seed * 2.1) * h * .30;
      var px = bx + lean, py = by - h;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    for (var k = STEPS; k >= 0; k--) {
      var a2 = (k / STEPS) * TAU;
      ctx.lineTo(CX + Math.cos(a2) * rb, CY + Math.sin(a2) * rb);
    }
    ctx.closePath();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = col;
    ctx.fill();
  }

  /* 单支火舌：尖端细、腰部略收、底部圆。三层叠色代替渐变，
     硬边不会露出来，因为每一层都比外层小一圈。 */
  function tongue(cx, cy, h, w, now, k) {
    var sway = Math.sin(now * .0057) * w * .18;
    function shape(sh, sw) {
      var b = cy;
      ctx.beginPath();
      ctx.moveTo(cx + sway * (sh / h), b - sh);
      ctx.bezierCurveTo(cx + sw * .74, b - sh * .56, cx + sw * .60, b - sh * .12, cx + sw * .19, b);
      ctx.bezierCurveTo(cx + sw * .07, b + sh * .05, cx - sw * .07, b + sh * .05, cx - sw * .19, b);
      ctx.bezierCurveTo(cx - sw * .60, b - sh * .12, cx - sw * .74, b - sh * .56, cx + sway * (sh / h), b - sh);
      ctx.closePath();
    }
    /* 外圈光晕：没有硬边，火才不贴纸 */
    var gl = ctx.createRadialGradient(cx, cy - h * .34, 1, cx, cy - h * .34, h * 1.5);
    gl.addColorStop(0, 'rgba(255,150,50,' + (.18 * k).toFixed(3) + ')');
    gl.addColorStop(.5, 'rgba(246,110,32,' + (.09 * k).toFixed(3) + ')');
    gl.addColorStop(1, 'rgba(220,80,20,0)');
    ctx.globalAlpha = 1;
    ctx.fillStyle = gl;
    ctx.beginPath();
    ctx.arc(cx, cy - h * .34, h * 1.5, 0, Math.PI * 2);
    ctx.fill();

    /* 每一层错开一点点，轮廓才不会套成同心描边 */
    var layers = [
      [1.00, .96, 0, 'rgb(186,52,13)', .50],
      [.80, .84, 1.1, 'rgb(234,98,22)', .74],
      [.56, .64, -.8, 'rgb(255,164,58)', .84],
      [.32, .42, .5, 'rgb(255,224,156)', .80]
    ];
    for (var i = 0; i < layers.length; i++) {
      var L = layers[i];
      ctx.save();
      ctx.translate(L[2], 0);
      shape(h * L[0], w * L[1]);
      ctx.globalAlpha = L[4] * k;
      ctx.fillStyle = L[3];
      ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  function drawFire(now, dt, r) {
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    var TAU = Math.PI * 2;
    var rRim = r - BAND * MAXR;

    if (rRim < 8) {
      /* 引燃：纸还没破，一簇火苗先立在火源上 */
      var ig = Math.min(1, (now - t0) / 520);
      ig = ig * ig * (3 - 2 * ig);
      tongue(CX, CY + 4, 24 + ig * 36, 14 + ig * 10, now, .3 + .7 * ig);
      ctx.globalAlpha = 1;
    } else {
      var rb = rRim + BAND * MAXR * .34;          // 火根压在炭边上，不悬空
      /* 火随着洞一起长大：小洞小火，大洞火也高，不然末段只剩一圈橙边 */
      var ampMax = Math.min(MAXR * .2, MAXR * .132 * (.72 + .58 * (rRim / MAXR)));

      /* 洞缘一层薄薄的余烬光 —— 只贴边，不往洞里铺 */
      var ew = Math.max(3, BAND * MAXR * .5);
      var rg = ctx.createRadialGradient(CX, CY, Math.max(0, rRim - ew), CX, CY, rRim + ew);
      rg.addColorStop(0, 'rgba(255,120,30,0)');
      rg.addColorStop(.46, 'rgba(255,128,36,.10)');
      rg.addColorStop(.74, 'rgba(255,170,72,.2)');
      rg.addColorStop(1, 'rgba(255,186,96,0)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(CX, CY, rRim + ew + 1, 0, TAU);
      ctx.fill();

      /* 六层火带：由外到内一路变亮，最外一层是带烟的红。
         亮层压得高一些，火才有体积；只留薄薄一圈亮边就成了描边。 */
      ribbon(rb, ampMax * 1.00, 0, now, 'rgb(158,40,10)', .42);
      ribbon(rb, ampMax * .93, .15, now, 'rgb(196,58,14)', .54);
      ribbon(rb, ampMax * .80, .3, now, 'rgb(232,92,22)', .64);
      ribbon(rb, ampMax * .64, .45, now, 'rgb(250,142,42)', .70);
      ribbon(rb, ampMax * .46, .6, now, 'rgb(255,188,86)', .66);
      ribbon(rb, ampMax * .28, .75, now, 'rgb(255,226,162)', .52);

      /* 焰脚的一层暖光：source-over 叠出来的火不发光，这一层补上亮度 */
      var lg = ctx.createRadialGradient(CX, CY, Math.max(0, rb - MAXR * .1), CX, CY, rb + 4);
      lg.addColorStop(0, 'rgba(255,110,20,0)');
      lg.addColorStop(.70, 'rgba(255,132,36,.10)');
      lg.addColorStop(1, 'rgba(255,178,86,.20)');
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 1;
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(CX, CY, rb + 4, 0, TAU);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';

      /* 白热：只在最高的几条火舌根部点几颗，铺满就成了白珠子 */
      for (var q = 0; q < 26; q++) {
        var aq = (q / 26) * TAU + .17;
        var hq = fireH(aq, now, 0);
        if (hq < .6) continue;
        var xq = CX + Math.cos(aq) * (rb + 1.5);
        var yq = CY + Math.sin(aq) * (rb + 1.5);
        var sq = 5 + 6 * hq;
        ctx.globalAlpha = (.1 + .14 * hq) * (.7 + .3 * Math.sin(now * .03 + q));
        ctx.drawImage(hot, xq - sq * .5, yq - sq * .62, sq, sq * 1.2);
      }

      /* 余烬线：炭边那一圈暗红，火没到的地方只有它在亮 */
      var N3 = 46;
      for (var e = 0; e < N3; e++) {
        var a3 = (e / N3) * TAU + .03;
        var h3 = heatAt(a3 + .09, now);
        var rr3 = rRim + 1.4 + Math.sin(a3 * 11 + now * .012) * 1.3;
        var x3 = CX + Math.cos(a3) * rr3;
        var y3 = CY + Math.sin(a3) * rr3;
        if (x3 < -20 || x3 > W + 20 || y3 < -20 || y3 > H + 20) continue;
        var se = 2.4 + 3.4 * h3;
        ctx.globalAlpha = (.08 + .3 * h3);
        ctx.drawImage(ember, x3 - se * .5, y3 - se * .5, se, se);
      }

      if (sparks.length < 80) {
        for (var n = 0; n < 2; n++) {
          var aa = Math.random() * TAU;
          if (fireH(aa, now, 0) < .5) continue;
          sparks.push({
            x: CX + Math.cos(aa) * (rRim + 4),
            y: CY + Math.sin(aa) * (rRim + 4),
            vx: Math.cos(aa) * (.1 + Math.random() * .3),
            vy: -(.4 + Math.random() * .8),
            t: 0,
            life: 700 + Math.random() * 900,
            s: 1.1 + Math.random() * 2
          });
        }
      }
    }

    /* 火星：带一段渐隐的拖尾 */
    var f16 = dt / 16;
    for (var i = sparks.length - 1; i >= 0; i--) {
      var sp = sparks[i];
      sp.t += dt;
      if (sp.t > sp.life) { sparks.splice(i, 1); continue; }
      sp.x += sp.vx * f16;
      sp.y += sp.vy * f16;
      sp.vy += .0042 * f16;
      sp.vx *= 1 - .006 * f16;
      var kk = 1 - sp.t / sp.life;
      var s2 = sp.s * (.55 + kk * .9);
      ctx.globalAlpha = kk * kk * .2;
      ctx.drawImage(ember, sp.x - sp.vx * 13 - s2, sp.y - sp.vy * 13 - s2, s2 * 2, s2 * 2);
      ctx.globalAlpha = kk * kk * .9;
      ctx.drawImage(ember, sp.x - s2, sp.y - s2, s2 * 2, s2 * 2);
    }

    ctx.restore();
  }

  /* 前 9%：火苗贴住纸，中心先烤出焦圈；之后才向外蔓延 */
  function frontAt(t) {
    if (t < .09) return -0.02 + (t / .09) * .05;
    var q = (t - .09) / .91;
    return .03 + q * q * (3 - 2 * q) * 1.11;
  }

  function renderFrame(now, dt) {
    var t = (now - t0) / DUR;
    var p = t < 0 ? 0 : t > 1 ? 1 : t;
    front = frontAt(t);

    /* 逐像素：只处理燃烧带（阈值已按大小排好序） */
    var d32 = buf, p32 = paper, th = thr, lut = LUT, od = order;
    var inv = 1 / BAND;
    var f = front;
    /* 从"上次已烧穿的位置"一直算到当前火线：
       即使中间掉了几帧，缺口也会在这一帧补齐，不会留下死掉的焦圈 */
    var b1 = (holeFront * 1024) | 0;
    var b2 = (f * 1024 + 1) | 0;
    if (b1 < 0) b1 = 0;
    if (b2 > 1023) b2 = 1023;
    for (var k = bStart[b1], ke = bStart[b2 + 1]; k < ke; k++) {
      var ii = od[k];
      var d = f - th[ii];
      if (d <= 0) d32[ii] = p32[ii];
      else if (d >= BAND) d32[ii] = 0;
      else d32[ii] = lut[(d * inv * 63.9) | 0];
    }
    holeFront = f - BAND;
    ctx.putImageData(img, 0, 0);
    drawFire(now, dt, front * MAXR);

    /* 进度上的几个节点 */
    if (!revealed && p > .12) { revealed = true; reveal(); }
    if (!opened && p > .62) { opened = true; overlay.style.pointerEvents = 'none'; }
    if (p > .86 && match) match.classList.remove('is-on');
    return p;
  }

  function loop(now) {
    var dt = Math.min(64, now - lastT);
    lastT = now;
    if (renderFrame(now, dt) >= 1) finish();
    else raf = requestAnimationFrame(loop);
  }

  function finish() {
    if (freed) return;
    freed = true;
    if (raf) cancelAnimationFrame(raf);
    if (match) match.classList.remove('is-on');
    remember();
    if (!revealed) { revealed = true; reveal(); }
    root.classList.remove('burn-on');
    overlay.classList.add('is-done');
    overlay.style.pointerEvents = 'none';
    window.setTimeout(function () {
      root.classList.remove('burn-pending');
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('pointermove', onTouchMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('wheel', blockScroll);
      window.removeEventListener('touchmove', blockScroll);
      if (mRaf) { cancelAnimationFrame(mRaf); mRaf = 0; }
      if (rubRaf) { cancelAnimationFrame(rubRaf); rubRaf = 0; }
      window.clearTimeout(shakeT);
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
    }, 520);
  }

  /* ---------------------------------------------------------
     3. 火柴指针
     --------------------------------------------------------- */
  var mx = 0, my = 0, tx = 0, ty = 0, mOn = false, mRaf = 0;
  var cue = overlay.querySelector('[data-burn-cue]');
  var cueText = '';

  function matchStep() {
    tx += (mx - tx) * .34;
    ty += (my - ty) * .34;
    match.style.transform = 'translate3d(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px,0)';
    if (Math.abs(mx - tx) > .5 || Math.abs(my - ty) > .5) {
      mRaf = requestAnimationFrame(matchStep);
    } else {
      mRaf = 0;
      tx = mx; ty = my;
    }
  }

  function showMatch(x, y) {
    if (!match || caught || lit) return;
    if (!mOn) {
      tx = x; ty = y; mOn = true;
      match.classList.add('is-on');
      if (!mRaf) mRaf = requestAnimationFrame(matchStep);
      return;
    }
    mx = x; my = y;
    if (!mRaf) mRaf = requestAnimationFrame(matchStep);
  }

  function tiltMatch(dx) {
    if (!match) return;
    var tilt = -24 + Math.max(-11, Math.min(11, -dx * .55));
    match.style.setProperty('--tilt', tilt.toFixed(1) + 'deg');
  }

  /* ---------------------------------------------------------
     4. 摩擦起火
     --------------------------------------------------------- */
  var pressing = false, lastPt = null, rubAcc = 0, caught = false;
  var RUB_NEED = Math.max(200, Math.min(360, window.innerWidth * .24));
  var lastRubT = 0, shakeT = 0, rubRaf = 0, sparkN = 0;

  function setRub(v) {
    if (v < 0) v = 0; else if (v > 1) v = 1;
    overlay.style.setProperty('--rub', v.toFixed(3));
    if (!cue) return;
    var t = v >= .82 ? '快着了 —— 再划两下'
          : v >= .4 ? '磷面开始发热，别停'
          : '按住火柴，在纸上划一下';
    if (t !== cueText) { cueText = t; cue.textContent = t; }
  }

  /* 摩擦会把纸面磨出焦痕 —— 直接写进纸的像素缓冲，
     所以这段痕迹到后面会跟着纸一起被烧掉。 */
  function mixPixel(i, tr, tg, tb, a) {
    var c = paper[i];
    var r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    r += (tr - r) * a; g += (tg - g) * a; b += (tb - b) * a;
    var v = (255 << 24) | ((b | 0) << 16) | ((g | 0) << 8) | (r | 0);
    paper[i] = v; buf[i] = v;
  }

  var dirty = null;
  function markDirty(x0, y0, x1, y1) {
    if (!dirty) { dirty = { x0: x0, y0: y0, x1: x1, y1: y1 }; return; }
    if (x0 < dirty.x0) dirty.x0 = x0;
    if (y0 < dirty.y0) dirty.y0 = y0;
    if (x1 > dirty.x1) dirty.x1 = x1;
    if (y1 > dirty.y1) dirty.y1 = y1;
  }

  function flushScorch() {
    if (!dirty) return;
    var x0 = Math.max(0, dirty.x0 | 0), y0 = Math.max(0, dirty.y0 | 0);
    var x1 = Math.min(W, (dirty.x1 | 0) + 1), y1 = Math.min(H, (dirty.y1 | 0) + 1);
    dirty = null;
    if (x1 > x0 && y1 > y0) ctx.putImageData(img, 0, 0, x0, y0, x1 - x0, y1 - y0);
  }

  function scorch(cx, cy, dx, dy, dist) {
    var px = cx * K, py = cy * K;
    var len = Math.min(11, 3 + dist * .22);
    var steps = Math.max(2, Math.round(len));
    var minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
    for (var s = 0; s < steps; s++) {
      var t = s / (steps - 1) - .5;
      var hx = px + dx * t * len + (Math.random() - .5) * 1.6;
      var hy = py + dy * t * len + (Math.random() - .5) * 1.6;
      var R = .9 + Math.random() * 1.1;
      var ix = hx | 0, iy = hy | 0;
      for (var yy = -2; yy <= 2; yy++) {
        for (var xx = -2; xx <= 2; xx++) {
          var d2 = xx * xx + yy * yy;
          if (d2 > R * R + 2) continue;
          var X = ix + xx, Y = iy + yy;
          if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
          mixPixel(Y * W + X, 118, 78, 48, .085 * (1 - d2 / (R * R + 2.5)));
          if (X < minX) minX = X;
          if (X > maxX) maxX = X;
          if (Y < minY) minY = Y;
          if (Y > maxY) maxY = Y;
        }
      }
    }
    if (maxX >= minX) markDirty(minX - 1, minY - 1, maxX + 1, maxY + 1);
  }

  function fricSpark(x, y, dx, dy) {
    if (sparkN > 22) return;
    sparkN++;
    var el = document.createElement('i');
    el.className = 'burn__spark';
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.style.setProperty('--sx', (-dx * (10 + Math.random() * 20)).toFixed(0) + 'px');
    el.style.setProperty('--sy', (-6 - Math.random() * 18).toFixed(0) + 'px');
    overlay.appendChild(el);
    window.setTimeout(function () {
      sparkN--;
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 600);
  }

  /* 停止划动后热度回落一点，但不会归零 —— 给几次尝试的机会 */
  function rubLoop() {
    rubRaf = 0;
    if (caught || lit) return;
    var now = performance.now();
    if (now - lastRubT > 420 && rubAcc > 0) {
      rubAcc = Math.max(0, rubAcc - RUB_NEED * .006);
      setRub(rubAcc / RUB_NEED);
    }
    if (rubAcc > 0 && !caught) rubRaf = requestAnimationFrame(rubLoop);
  }

  function rubAt(x, y) {
    if (lit || caught) return;
    if (!lastPt) { lastPt = { x: x, y: y }; return; }
    var dx = x - lastPt.x, dy = y - lastPt.y;
    var d = Math.sqrt(dx * dx + dy * dy);
    if (d < .6) return;
    lastPt.x = x; lastPt.y = y;
    if (d > 120) return;              // 触控跳点 / 换指针，不算摩擦

    var nx = dx / d, ny = dy / d;
    rubAcc += d;
    lastRubT = performance.now();
    scorch(x, y, nx, ny, d);
    flushScorch();
    if (d > 12 && Math.random() < .55) fricSpark(x, y, nx, ny);

    if (match) {
      if (!match.classList.contains('is-rubbing')) match.classList.add('is-rubbing');
      window.clearTimeout(shakeT);
      shakeT = window.setTimeout(function () { match.classList.remove('is-rubbing'); }, 110);
    }

    setRub(rubAcc / RUB_NEED);
    if (!rubRaf) rubRaf = requestAnimationFrame(rubLoop);
    if (rubAcc >= RUB_NEED) catchFire();
  }

  function catchFire() {
    if (caught || lit) return;
    caught = true;
    pressing = false;
    lastPt = null;
    overlay.classList.remove('is-press');
    overlay.classList.add('is-caught');
    if (match) {
      match.classList.remove('is-rubbing');
      match.classList.add('is-lit');
    }
    setRub(1);
    if (cue) { cueText = '着了 —— 火苗落到纸上'; cue.textContent = cueText; }
    /* 火柴滑到纸中央：火要从它头上落到纸上，不能凭空在别处冒出来 */
    mx = window.innerWidth / 2;
    my = window.innerHeight / 2;
    if (!mRaf) mRaf = requestAnimationFrame(matchStep);
    window.setTimeout(ignite, 700);
  }

  /* ---------------------------------------------------------
     5. 事件
     --------------------------------------------------------- */
  function onMouseMove(e) {
    if (caught || lit) return;               // 着了以后火柴自己往中间滑，不再跟手
    var dx = e.clientX - mx;
    mx = e.clientX;
    my = e.clientY;
    showMatch(mx, my);
    tiltMatch(dx);
    if (pressing) rubAt(e.clientX, e.clientY);
  }
  function onTouchMove(e) {
    if (e.pointerType === 'touch' && pressing) rubAt(e.clientX, e.clientY);
  }
  document.addEventListener('mousemove', onMouseMove, { passive: true });
  document.addEventListener('pointermove', onTouchMove, { passive: true });

  function onDown(e) {
    if (lit || caught) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    pressing = true;
    lastPt = { x: e.clientX, y: e.clientY };
    lastRubT = performance.now();
    overlay.classList.add('is-press');
    /* 轻点留下一个指压印 —— 让人知道"得划一下" */
    scorch(e.clientX, e.clientY, 0, 0, 4);
    flushScorch();
    if (e.pointerType !== 'touch') { mx = e.clientX; my = e.clientY; showMatch(mx, my); }
  }

  function onUp() {
    if (!pressing) return;
    pressing = false;
    lastPt = null;
    overlay.classList.remove('is-press');
    if (match) match.classList.remove('is-rubbing');
  }

  overlay.addEventListener('pointerdown', onDown, { passive: true });
  window.addEventListener('pointerup', onUp, { passive: true });
  window.addEventListener('pointercancel', onUp, { passive: true });

  /* 键盘：Enter / 空格直接划着，不必真的拖动 */
  function onKey(e) {
    if (lit || caught) return;
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
      e.preventDefault();
      rubAcc = RUB_NEED;
      catchFire();
    }
  }
  document.addEventListener('keydown', onKey);

  /* 燃烧期间锁滚动，但不改 overflow（避免滚动条消失造成内容位移） */
  function blockScroll(e) { e.preventDefault(); }
  window.addEventListener('wheel', blockScroll, { passive: false });
  window.addEventListener('touchmove', blockScroll, { passive: false });

  var rzTimer = 0;
  function onResize() {
    if (freed) return;
    window.clearTimeout(rzTimer);
    rzTimer = window.setTimeout(function () {
      sparks.length = 0;
      rebuild();
      holeFront = front - BAND;
      paintAll(front);
    }, 180);
  }
  window.addEventListener('resize', onResize);

  /* ---------------------------------------------------------
     6. 起步
     --------------------------------------------------------- */
  buildLUT();
  buildSprites();
  rebuild();
  holeFront = -1;
  paintAll(-1);
  setRub(0);

})();
