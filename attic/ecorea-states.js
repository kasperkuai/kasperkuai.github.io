/* ARCHIVED — ECOREA three-state landscape.
   Not mounted: the ECOREA case study currently ships without this section.
   To restore: paste this block into assets/js/case-viz.js above the workflow
   section, re-add `states: buildStates` to BUILD there, append
   attic/ecorea-states.css to assets/css/artifacts.css, and put the section
   object in attic/ecorea-states.data.txt back into assets/js/data.js under
   the ecorea project's `sections` array.
*/
  var STATES = [
    {
      year: '1898', en: 'RIVER AS ROAD', zh: '河道要道',
      cap: ['The river is the address system. Thirty reed beds line the south bank; goods move at the speed of a pole.', '河就是地址系统。南岸三十丛芦苇，货物以撑杆的速度移动。'],
      kpi: [['1', 'ROUTE', '主航道'], ['7', 'SHRINES', '座祠'], ['0', 'HARD ROADS', '条硬路']]
    },
    {
      year: '2024', en: 'DRAINED DISTRICT', zh: '抽干城区',
      cap: ['The river is culverted. Concrete takes the water\'s footprint, and the district floods twice a year because of it.', '河被盖板埋掉，混凝土占走了水的footprint——也因此每年内涝两次。'],
      kpi: [['9%', 'WATER', '水面占比'], ['31', 'BLOCKS', '栋楼'], ['2×', 'FLOODS / YR', '年內涝']]
    },
    {
      year: '2080', en: 'REBUILT PARK', zh: '重建公园',
      cap: ['The culvert is reopened along its old course. Two of the concrete blocks stay — as flood walls, not housing.', '旧暗渠沿原河道重新打开。两栋混凝土留了下来——作为防洪墙，而不是住宅。'],
      kpi: [['34%', 'WATER', '水面占比'], ['2', 'KEPT BLOCKS', '栋保留'], ['18', 'GROVES', '片林']]
    }
  ];

  function buildStates(stage) {
    var W = 800, H = 420, HZ = 148, WATER_TOP = 208, WATER_BOT = 344;
    var R = seeded(20260214);

    /* One geography, three states. Every state keeps the same four bands —
       sky, far bank, river, near bank — so the eye reads the differences as
       change rather than as three unrelated pictures. */
    function band(topY, botY, amp) {
      var d = '';
      for (var x = 0; x <= W; x += 40) {
        d += (x ? ' L' : 'M') + x + ' ' +
          (topY + Math.sin(x / 92) * amp + Math.sin(x / 33) * amp * 0.35).toFixed(1);
      }
      return d + ' L' + W + ' ' + botY + ' L0 ' + botY + ' Z';
    }

    /* ---------- 1898 · the river is the road ---------- */
    var aReeds = '', aHuts = '', aBoats = '', aBank = '';
    for (var r1 = 0; r1 < 52; r1++) {
      var rx = (r1 / 52) * W + R() * 16, rh = 8 + R() * 18;
      aReeds += '<line x1="' + rx.toFixed(1) + '" y1="' + (WATER_TOP + 6) + '" x2="' +
        (rx + (R() - 0.5) * 7).toFixed(1) + '" y2="' + (WATER_TOP + 6 - rh).toFixed(1) + '"/>';
    }
    for (var h1 = 0; h1 < 9; h1++) {
      var hx = 22 + h1 * 86 + R() * 24, hw = 26 + R() * 16, hh = 12 + R() * 9;
      aHuts += '<path class="st-a__hut" d="M' + hx.toFixed(1) + ' ' + (WATER_TOP + 2) +
        ' l' + (hw / 2).toFixed(1) + ' -' + hh.toFixed(1) +
        ' l' + (hw / 2).toFixed(1) + ' ' + hh.toFixed(1) + ' Z"/>';
    }
    [[176, 252], [364, 300], [572, 240]].forEach(function (b, i) {
      aBoats += '<g class="st-a__boat">' +
        '<path d="M' + (b[0] - 20) + ' ' + b[1] + ' h40 l-8 11 h-24 Z"/>' +
        '<path d="M' + b[0] + ' ' + b[1] + ' v-27 l14 27 Z"/>' +
        '</g>';
    });
    /* jetty + stalls on the near bank */
    aBank = '<path class="st-a__wood" d="M636 ' + (WATER_BOT - 26) + ' h18 v26 h-18 Z"/>' +
      '<path class="st-a__wood" d="M624 ' + (WATER_BOT - 30) + ' h44 v6 h-44 Z"/>';
    for (var s1 = 0; s1 < 6; s1++) {
      var sx = 60 + s1 * 118 + R() * 30, sw = 26 + R() * 10;
      aBank += '<path class="st-a__stall" d="M' + sx.toFixed(1) + ' ' + (H - 24) +
        ' v-' + (10 + R() * 8).toFixed(0) + ' h' + sw.toFixed(0) + ' v' + (10 + R() * 8).toFixed(0) + ' Z"/>';
    }

    var A = '<g class="st-a">' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#skyA)"/>' +
      '<path d="' + band(HZ, WATER_TOP + 4, 3) + '" fill="#1e2a25"/>' +
      '<g class="st-a__reeds">' + aReeds + '</g>' + aHuts +
      '<path d="' + band(WATER_TOP, WATER_BOT + 4, 5) + '" fill="#17343b"/>' +
      '<g class="st-a__water">' +
        '<line x1="0" y1="' + (WATER_TOP + 40) + '" x2="' + W + '" y2="' + (WATER_TOP + 40) + '"/>' +
        '<line x1="0" y1="' + (WATER_TOP + 78) + '" x2="' + W + '" y2="' + (WATER_TOP + 78) + '"/>' +
        '<line x1="0" y1="' + (WATER_TOP + 112) + '" x2="' + W + '" y2="' + (WATER_TOP + 112) + '"/>' +
      '</g>' + aBoats +
      '<path d="' + band(WATER_BOT, H, 2) + '" fill="#1b2620"/>' + aBank +
      '</g>';

    /* ---------- 2024 · drained district ---------- */
    var bBlocks = '', bNear = '', bCracks = '', bDust = '', bPipes = '';
    for (var k1 = 0; k1 < 14; k1++) {
      var bx = 6 + k1 * 57 + R() * 10, bw = 26 + R() * 20, bh = 44 + R() * 68;
      bBlocks += '<g class="st-b__blk"><rect x="' + bx.toFixed(1) + '" y="' + (258 - bh).toFixed(1) +
        '" width="' + bw.toFixed(1) + '" height="' + bh.toFixed(1) + '"/>' +
        '<line class="st-b__fl" x1="' + (bx + 4).toFixed(1) + '" y1="' + (258 - bh + 12).toFixed(1) +
        '" x2="' + (bx + bw - 4).toFixed(1) + '" y2="' + (258 - bh + 12).toFixed(1) + '"/></g>';
    }
    for (var k2 = 0; k2 < 11; k2++) {
      var nx = -10 + k2 * 76 + R() * 26, nw = 34 + R() * 26, nh = 30 + R() * 62, nbase = 350 + R() * 48;
      bNear += '<g class="st-b__blk"><rect x="' + nx.toFixed(1) + '" y="' + (nbase - nh).toFixed(1) +
        '" width="' + nw.toFixed(1) + '" height="' + nh.toFixed(1) + '"/></g>';
    }
    for (var c1 = 0; c1 < 10; c1++) {
      var cx = 20 + c1 * 80 + R() * 20;
      bCracks += '<path class="st-b__crack" d="M' + cx.toFixed(1) + ' ' + (306 + R() * 20).toFixed(0) +
        ' l9 14 l-5 12 l11 16"/>';
    }
    bPipes = '<path class="st-b__pipe" d="M0 286 H' + W + '"/>' +
      '<path class="st-b__pipe" d="M148 286 V238 H244"/>' +
      '<path class="st-b__pipe" d="M596 286 V250 H690"/>';
    for (var d1 = 0; d1 < 12; d1++) {
      var dy = (214 + R() * 150).toFixed(1);
      bDust += '<circle cx="' + (R() * W).toFixed(1) + '" cy="' + dy + '" data-y="' + dy +
        '" r="' + (1 + R() * 1.7).toFixed(1) + '"/>';
    }

    var B = '<g class="st-b">' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#skyB)"/>' +
      '<path d="' + band(HZ, 258, 2) + '" fill="#26282b"/>' +
      '<g class="st-b__blocks">' + bBlocks + '</g>' +
      '<path d="' + band(258, 300, 2) + '" fill="#1a2226"/>' +
      bPipes +
      '<path d="' + band(300, H, 2) + '" fill="#22252a"/>' +
      '<g class="st-b__blocks">' + bNear + '</g>' +
      '<g class="st-b__cracks">' + bCracks + '</g>' +
      '<g class="st-b__dust">' + bDust + '</g>' +
      '</g>';

    /* ---------- 2080 · rebuilt park ---------- */
    var cFar = '', cNear = '', cKeep = '', cPath = '';
    for (var t1 = 0; t1 < 13; t1++) {
      var ftx = 16 + t1 * 61 + R() * 20, fty = 172 + R() * 24, trr = 9 + R() * 7;
      cFar += '<g class="st-c__tree"><line x1="' + ftx.toFixed(1) + '" y1="' + (fty + trr * 1.7).toFixed(1) +
        '" x2="' + ftx.toFixed(1) + '" y2="' + fty.toFixed(1) + '"/>' +
        '<circle cx="' + ftx.toFixed(1) + '" cy="' + fty.toFixed(1) + '" r="' + trr.toFixed(1) + '"/></g>';
    }
    for (var t2 = 0; t2 < 14; t2++) {
      var nx2 = 14 + R() * (W - 28), ny2 = 356 + R() * 44, nr2 = 11 + R() * 10;
      cNear += '<g class="st-c__tree"><line x1="' + nx2.toFixed(1) + '" y1="' + (ny2 + nr2 * 1.7).toFixed(1) +
        '" x2="' + nx2.toFixed(1) + '" y2="' + ny2.toFixed(1) + '"/>' +
        '<circle cx="' + nx2.toFixed(1) + '" cy="' + ny2.toFixed(1) + '" r="' + nr2.toFixed(1) + '"/></g>';
    }
    [[118, 348, 44, 50], [612, 344, 52, 62]].forEach(function (b) {
      cKeep += '<rect class="st-c__keep" x="' + b[0] + '" y="' + (b[1] - b[3]) + '" width="' + b[2] + '" height="' + b[3] + '"/>';
    });
    cPath = '<path class="st-c__path" d="M-10 392 C 160 372, 300 404, 470 384 S 700 362, 810 380"/>';

    var C = '<g class="st-c">' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#skyC)"/>' +
      '<path d="' + band(HZ, WATER_TOP + 4, 3) + '" fill="#1a2b22"/>' +
      '<g class="st-c__trees">' + cFar + '</g>' + cKeep +
      '<path d="' + band(WATER_TOP, WATER_BOT + 4, 6) + '" fill="#1d4a44"/>' +
      '<g class="st-c__rip">' +
        '<path d="M96 ' + (WATER_TOP + 44) + ' q40 -8 80 0 t80 0"/>' +
        '<path d="M336 ' + (WATER_TOP + 76) + ' q40 -8 80 0 t80 0"/>' +
        '<path d="M556 ' + (WATER_TOP + 34) + ' q40 -8 80 0 t80 0"/>' +
      '</g>' +
      '<path d="' + band(WATER_BOT - 6, H, 2) + '" fill="#152319"/>' + cPath +
      '<g class="st-c__trees">' + cNear + '</g>' +
      '<g class="st-c__birds">' +
        '<path data-bird="0" d="M0 0 l8 -6 l8 6"/><path data-bird="1" d="M0 0 l7 -5 l7 5"/>' +
      '</g>' +
      '</g>';

    var defs = '<defs>' +
      '<linearGradient id="skyA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#332a24"/><stop offset="1" stop-color="#141210"/></linearGradient>' +
      '<linearGradient id="skyB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d3032"/><stop offset="1" stop-color="#101213"/></linearGradient>' +
      '<linearGradient id="skyC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#26302a"/><stop offset="1" stop-color="#0c1210"/></linearGradient>' +
      '</defs>';

    stage.innerHTML =
      '<div class="csx-states">' +
        '<div class="csx-states__stage">' +
          '<svg viewBox="0 0 ' + W + ' ' + H + '" class="csx-land" preserveAspectRatio="xMidYMid slice">' +
            defs +
            '<g data-g="0">' + A + '</g>' +
            '<g data-g="1">' + B + '</g>' +
            '<g data-g="2">' + C + '</g>' +
          '</svg>' +
          '<div class="csx-states__hud">' +
            '<span class="mono" data-yr>1898</span>' +
            '<span class="mono" data-st>RIVER AS ROAD</span>' +
          '</div>' +
          '<div class="csx-states__sim mono">' + tx('ILLUSTRATIVE — NOT IN-GAME FOOTAGE', '示意 — 非游戏内实机画面') + '</div>' +
        '</div>' +
        '<div class="csx-states__ui">' +
          '<input class="csx-states__range" type="range" min="0" max="1000" value="0" step="1" aria-label="' + tx('Timeline', '时间线') + '">' +
          '<div class="csx-states__ticks">' +
            STATES.map(function (s, i) {
              return '<button type="button" class="csx-states__tick' + (i === 0 ? ' is-on' : '') + '" data-t="' + i + '">' +
                '<b class="mono">' + s.year + '</b><span>' + esc(tx(s.en, s.zh)) + '</span></button>';
            }).join('') +
          '</div>' +
          '<p class="csx-states__cap" data-cap></p>' +
          '<dl class="csx-states__kpi" data-kpi></dl>' +
        '</div>' +
      '</div>';

    var groups = stage.querySelectorAll('[data-g]');
    var range = stage.querySelector('.csx-states__range');
    var ticks = stage.querySelectorAll('.csx-states__tick');
    var capEl = stage.querySelector('[data-cap]');
    var kpiEl = stage.querySelector('[data-kpi]');
    var yrEl = stage.querySelector('[data-yr]');
    var stEl = stage.querySelector('[data-st]');
    var visible = watch(stage);

    var k = 0, target = 0;

    function paint() {
      var w = [Math.max(0, 1 - Math.abs(k)), Math.max(0, 1 - Math.abs(k - 1)), Math.max(0, 1 - Math.abs(k - 2))];
      groups.forEach(function (g, i) {
        g.style.opacity = (0.0001 + w[i]).toFixed(4);
        g.style.visibility = w[i] < 0.002 ? 'hidden' : 'visible';
      });
      var near = k < 0.5 ? 0 : (k < 1.5 ? 1 : 2);
      var year = Math.round(
        near === 0 ? 1898 + (2024 - 1898) * k :
        near === 1 ? 2024 + (2080 - 2024) * (k - 1) :
        2080
      );
      yrEl.textContent = String(year);
      stEl.textContent = tx(STATES[near].en, STATES[near].zh);
      ticks.forEach(function (t, i) { t.classList.toggle('is-on', i === near); });
      capEl.textContent = tx(STATES[near].cap[0], STATES[near].cap[1]);
      kpiEl.innerHTML = STATES[near].kpi.map(function (p) {
        return '<div><dt class="mono">' + esc(tx(p[1], p[2])) + '</dt><dd>' + esc(p[0]) + '</dd></div>';
      }).join('');
    }

    range.addEventListener('input', function () {
      target = +range.value / 500;
      if (reduce) { k = target; paint(); }
    });
    ticks.forEach(function (t) {
      t.addEventListener('click', function () {
        target = +t.getAttribute('data-t');
        range.value = String(target * 500);
        if (reduce) { k = target; paint(); }
      });
    });

    paint();

    /* per-state life: only the visible group animates, so cost stays flat */
    loop(function (dt, t) {
      if (!visible.on) return;
      if (Math.abs(target - k) > 0.0008) {
        k += (target - k) * (1 - Math.pow(0.001, dt));
        paint();
      }
      var gA = groups[0], gB = groups[1], gC = groups[2];
      if (+gA.style.opacity > 0.01) {
        gA.querySelectorAll('.st-a__water line').forEach(function (l, i) {
          l.setAttribute('stroke-dasharray', (14 + i * 6) + ' 26');
          l.setAttribute('stroke-dashoffset', String(-t * (12 + i * 7)));
        });
        gA.querySelectorAll('.st-a__boat').forEach(function (bt, i) {
          bt.setAttribute('transform', 'translate(0 ' + (Math.sin(t * 1.1 + i) * 1.8).toFixed(2) + ')');
        });
      }
      if (+gB.style.opacity > 0.01) {
        gB.querySelectorAll('.st-b__dust circle').forEach(function (c3, i) {
          c3.setAttribute('cy', String(+c3.getAttribute('data-y') || (148 + 20 + i * 17) + Math.sin(t * 0.6 + i) * 6));
          c3.setAttribute('opacity', (0.18 + 0.12 * Math.sin(t * 0.9 + i)).toFixed(3));
        });
      }
      if (+gC.style.opacity > 0.01) {
        gC.querySelectorAll('.st-c__tree').forEach(function (tr, i) {
          tr.setAttribute('transform', 'rotate(' + (Math.sin(t * 0.8 + i * 0.7) * 0.7).toFixed(2) + ' ' + tr.querySelector('circle').getAttribute('cx') + ' ' + tr.querySelector('circle').getAttribute('cy') + ')');
        });
        gC.querySelectorAll('[data-bird]').forEach(function (bd, i) {
          var x = ((t * (26 + i * 9) + i * 300) % 900) - 60;
          bd.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + (60 + i * 26 + Math.sin(t * 1.6 + i) * 5).toFixed(1) + ')');
        });
      }
    });
  }
