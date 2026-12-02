/* KASPER® — case study interactive diagrams
   Three runtime-built, runtime-animated diagrams used inside the case pages:
     1. data flow   — VirtuWear: 13 retained landmarks + the 7-stage UDP chain
     2. states      — ECOREA: one geography across three timelines
     3. workflow    — AI research assistant: the automation boundary
   No images, no video: every mark here is generated in the browser and the
   landscape is interpolated per frame. Numeric readouts that are not measured
   are labelled SIM / BUDGET so the page never passes a diagram off as evidence. */
(function () {
  'use strict';

  var doc = document;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function lang() { return doc.documentElement.lang === 'zh-CN' ? 'zh' : 'en'; }
  function tx(en, zh) { return lang() === 'zh' ? zh : en; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  /* ---------- shared loop / visibility ----------
     Unused by the two diagrams that ship today, kept because the archived
     ECOREA landscape (_build/archive/states.js) needs both to animate. */
  var kills = [];
  function killAll() {
    for (var i = 0; i < kills.length; i++) { try { kills[i](); } catch (e) {} }
    kills.length = 0;
  }

  function watch(el) {
    var st = { on: true };
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (en) {
        st.on = en[0].isIntersecting;
      }, { rootMargin: '120px' });
      io.observe(el);
      kills.push(function () { io.disconnect(); });
    }
    return st;
  }

  function loop(fn) {
    var raf = 0, last = performance.now(), dead = false;
    function step(now) {
      if (dead) return;
      raf = requestAnimationFrame(step);
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (doc.hidden) return;
      fn(dt, now / 1000);
    }
    raf = requestAnimationFrame(step);
    kills.push(function () { dead = true; cancelAnimationFrame(raf); });
  }

  /* ======================================================================
     1. VirtuWear — landmarks + packet chain
     ====================================================================== */
  var LM = [
    { i: 0, x: 120, y: 58, en: 'nose', zh: '鼻尖' },
    { i: 1, x: 92, y: 112, en: 'L shoulder', zh: '左肩' },
    { i: 2, x: 148, y: 112, en: 'R shoulder', zh: '右肩' },
    { i: 3, x: 74, y: 170, en: 'L elbow', zh: '左肘' },
    { i: 4, x: 166, y: 170, en: 'R elbow', zh: '右肘' },
    { i: 5, x: 66, y: 228, en: 'L wrist', zh: '左腕' },
    { i: 6, x: 174, y: 228, en: 'R wrist', zh: '右腕' },
    { i: 7, x: 100, y: 236, en: 'L hip', zh: '左髋' },
    { i: 8, x: 140, y: 236, en: 'R hip', zh: '右髋' },
    { i: 9, x: 96, y: 308, en: 'L knee', zh: '左膝' },
    { i: 10, x: 144, y: 308, en: 'R knee', zh: '右膝' },
    { i: 11, x: 92, y: 380, en: 'L ankle', zh: '左踝' },
    { i: 12, x: 148, y: 380, en: 'R ankle', zh: '右踝' }
  ];
  var BONES = [[0, 1], [0, 2], [1, 2], [1, 3], [3, 5], [2, 4], [4, 6], [1, 7], [2, 8], [7, 8], [7, 9], [9, 11], [8, 10], [10, 12]];

  var CHAIN = [
    {
      id: 'CAPTURE', en: 'Camera capture', zh: '摄像头采集', spec: '30 fps · 720p', cost: 16,
      i: ['USB webcam frame', 'USB 摄像头帧'], o: ['RGB bitmap, 16 ms exposure', 'RGB 位图，16ms 曝光'],
      n: ['Frame time sets the floor: everything downstream inherits it.', '帧时间是地板：下游全部继承它。']
    },
    {
      id: 'POSE', en: 'Landmark estimation', zh: '关键点估计', spec: 'MediaPipe 0.10.35', cost: 18,
      i: ['RGB bitmap', 'RGB 位图'], o: ['33 raw landmarks → 13 kept', '33 个原始点 → 保留 13 个'],
      n: ['Torso and arms stay stable; occluded limbs drop points.', '躯干与手臂稳定；被遮挡的肢体丢点。']
    },
    {
      id: 'SERIALISE', en: 'Serialise', zh: '序列化', spec: '312 B / frame', cost: 2,
      i: ['13 × (x, y, z, vis)', '13 × (x, y, z, 可见度)'], o: ['Fixed 312-byte payload', '固定 312 字节负载'],
      n: ['Normalised to screen space, packed as little-endian floats.', '归一化到屏幕空间，按小端浮点打包。']
    },
    {
      id: 'UDP', en: 'Transport', zh: '传输', spec: '127.0.0.1:7700', cost: 4,
      i: ['312-byte payload', '312 字节负载'], o: ['Datagram, no handshake', '数据报，无握手'],
      n: ['One hop on localhost. Dropped packets are simply skipped — state is disposable.', '本机单跳。丢包直接跳过——状态是可丢弃的。']
    },
    {
      id: 'RIG', en: 'Control rig', zh: 'Control Rig', spec: 'UE 5.8', cost: 6,
      i: ['Landmarks in screen space', '屏幕空间关键点'], o: ['Skeleton pose, 14 bones', '骨架姿态，14 骨骼'],
      n: ['Missing points fall back to the last confident pose, then decay.', '缺失点回退到上一个可信姿态，然后衰减。']
    },
    {
      id: 'CLOTH', en: 'Cloth solve', zh: '布料解算', spec: 'decoupled · 15 Hz', cost: 34,
      i: ['Skeleton pose', '骨架姿态'], o: ['Garment mesh, solved', '已解算的服装网格'],
      n: ['The most expensive stage, so it runs at half the pose rate.', '最贵的一段，所以跑姿态速率的一半。']
    },
    {
      id: 'PRESENT', en: 'Present', zh: '呈现', spec: '30 fps out', cost: 40,
      i: ['Posed garment', '已驱动的服装'], o: ['Composited frame', '合成帧'],
      n: ['Total budget lands at 120 ms — the number the project was built around.', '预算合计 120ms——整个项目围绕这个数字搭建。']
    }
  ];

  function buildFlow(stage) {
    var sizes = { w: 240, h: 420 };
    var body = BONES.map(function (b) {
      var a = LM[b[0]], c = LM[b[1]];
      return '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + c.x + '" y2="' + c.y + '"/>';
    }).join('');

    var joints = LM.map(function (p) {
      return '<g class="csx-j" data-j="' + p.i + '" tabindex="0" role="button" aria-label="' + esc(p.en) + '">' +
        '<circle class="csx-j__hit" cx="' + p.x + '" cy="' + p.y + '" r="13"/>' +
        '<circle class="csx-j__dot" cx="' + p.x + '" cy="' + p.y + '" r="4"/>' +
        '</g>';
    }).join('');

    var rows = CHAIN.map(function (c, k) {
      return '<li class="csx-chain__row" data-n="' + k + '">' +
        '<button type="button" class="csx-chain__b" data-n="' + k + '">' +
          '<span class="csx-chain__i">' + pad(k + 1) + '</span>' +
          '<span class="csx-chain__m">' +
            '<b>' + esc(c.id) + '</b>' +
            '<em>' + esc(tx(c.en, c.zh)) + '</em>' +
          '</span>' +
          '<span class="csx-chain__s mono">' + esc(c.spec) + '</span>' +
          '<span class="csx-chain__c mono">' + c.cost + '</span>' +
        '</button></li>';
    }).join('');

    stage.innerHTML =
      '<div class="csx-flow">' +
        '<div class="csx-flow__fig">' +
          '<svg viewBox="0 0 ' + sizes.w + ' ' + sizes.h + '" class="csx-fig" aria-label="13 retained body landmarks">' +
            '<circle class="csx-fig__head" cx="120" cy="60" r="24"/>' +
            '<g class="csx-fig__bones">' + body + '</g>' +
            '<g class="csx-fig__joints">' + joints + '</g>' +
          '</svg>' +
          '<div class="csx-read" data-read>' +
            '<span class="csx-read__sim">' + tx('SIM', '模拟') + '</span>' +
            '<b data-r-id>#05</b> <span data-r-name>L wrist</span>' +
            '<em data-r-xyz>x 0.275 · y 0.543 · z −0.041</em>' +
          '</div>' +
          '<p class="csx-fig__cap mono">' + tx('13 OF 33 LANDMARKS KEPT', '保留 33 个关键点中的 13 个') + '</p>' +
        '</div>' +
        '<div class="csx-flow__chain">' +
          '<div class="csx-chain__head mono">' +
            '<span>' + tx('STAGE', '阶段') + '</span>' +
            '<span>' + tx('BUDGET MS', '预算 MS') + '</span>' +
          '</div>' +
          '<ol class="csx-chain">' +
            '<i class="csx-chain__rail"></i>' +
            '<i class="csx-chain__packet" data-packet></i>' +
            rows +
          '</ol>' +
          '<div class="csx-detail" data-detail></div>' +
          '<p class="csx-flow__note">' + tx(
            'Latency split is a design budget booked before implementation, not a live measurement. Landmark coordinates are illustrative.',
            '时延拆分为实现前写下的设计预算，不是实时测量值。关键点坐标为示意。') + '</p>' +
        '</div>' +
      '</div>';

    var read = stage.querySelector('[data-read]');
    var detail = stage.querySelector('[data-detail]');
    var packet = stage.querySelector('[data-packet]');
    var chainEl = stage.querySelector('.csx-chain');
    var rowsEl = stage.querySelectorAll('.csx-chain__row');

    function showJoint(i) {
      var p = LM[i];
      var nx = (p.x / sizes.w).toFixed(3);
      var ny = (p.y / sizes.h).toFixed(3);
      var nz = (-0.05 + (i % 5) * 0.026).toFixed(3);
      read.querySelector('[data-r-id]').textContent = '#' + pad(i);
      read.querySelector('[data-r-name]').textContent = tx(p.en, p.zh);
      read.querySelector('[data-r-xyz]').textContent = 'x ' + nx + ' · y ' + ny + ' · z ' + nz.replace('-', '−');
      stage.querySelectorAll('.csx-j').forEach(function (g) {
        g.classList.toggle('is-on', +g.getAttribute('data-j') === i);
      });
    }

    function pick(k) {
      var c = CHAIN[k];
      rowsEl.forEach(function (r) { r.classList.toggle('is-on', +r.getAttribute('data-n') === k); });
      var total = 0;
      for (var j = 0; j <= k; j++) total += CHAIN[j].cost;
      detail.innerHTML =
        '<div class="csx-detail__top mono"><span>STAGE ' + pad(k + 1) + ' / ' + pad(CHAIN.length) + ' · ' + esc(c.id) + '</span>' +
        '<span class="csx-detail__sum">' + total + ' ms ' + tx('CUMULATIVE', '累计') + '</span></div>' +
        '<dl class="csx-detail__dl">' +
          '<div><dt>' + tx('IN', '输入') + '</dt><dd>' + esc(tx(c.i[0], c.i[1])) + '</dd></div>' +
          '<div><dt>' + tx('OUT', '输出') + '</dt><dd>' + esc(tx(c.o[0], c.o[1])) + '</dd></div>' +
          '<div><dt>' + tx('COST', '耗时') + '</dt><dd>' + c.cost + ' ms</dd></div>' +
        '</dl>' +
        '<p class="csx-detail__n">' + esc(tx(c.n[0], c.n[1])) + '</p>';

      var row = rowsEl[k];
      if (packet && row) {
        packet.style.transform = 'translateY(' + (row.offsetTop + row.offsetHeight / 2) + 'px)';
        packet.classList.remove('is-go');
        void packet.offsetWidth;
        packet.classList.add('is-go');
      }
    }

    stage.querySelectorAll('.csx-j').forEach(function (g) {
      var i = +g.getAttribute('data-j');
      g.addEventListener('pointerenter', function () { showJoint(i); });
      g.addEventListener('focus', function () { showJoint(i); });
      g.addEventListener('click', function () { showJoint(i); });
    });
    stage.querySelectorAll('.csx-chain__b').forEach(function (b) {
      b.addEventListener('click', function () { pick(+b.getAttribute('data-n')); });
    });

    showJoint(5);
    pick(0);
    /* re-measure once fonts settle, otherwise the packet lands a few px off */
    setTimeout(function () { if (chainEl.offsetHeight) pick(0); }, 120);
  }

  /* ======================================================================
     2. ECOREA — one geography, three states
     ====================================================================== */
  function seeded(seed) {
    var s = seed >>> 0;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }


  /* ======================================================================
     3. Research — automation boundary
     ====================================================================== */
  var WF = [
    {
      id: 'UPLOAD', en: 'Upload', zh: '导入', who: 'human', auto: 15,
      i: ['Bulk PDFs, page-level anchors', '批量 PDF，页级锚点'],
      o: ['Document store + anchor index', '文档库 + 锚点索引'],
      b: ['Human decides what enters the corpus.', '由人决定哪些进入语料库。']
    },
    {
      id: 'EXTRACT', en: 'Extract', zh: '抽取', who: 'model', auto: 88,
      i: ['Page-anchored text', '带页锚的文本'],
      o: ['Claims · definitions · figures', '论断 · 定义 · 数据'],
      b: ['Model proposes; every cell keeps its page anchor.', '模型提出；每一格都保留页锚。']
    },
    {
      id: 'COMPARE', en: 'Compare', zh: '比读', who: 'mixed', auto: 62,
      i: ['Structured claim tables', '结构化论断表'],
      o: ['Alignment + disagreement pairs', '对齐结果 + 分歧对'],
      b: ['Model aligns; the human marks which disagreement matters.', '模型对齐；人标记哪个分歧重要。']
    },
    {
      id: 'ANSWER', en: 'Answer', zh: '回答', who: 'mixed', auto: 45,
      i: ['Alignment graph', '对齐图'],
      o: ['Cited sentences or flagged inference', '带引用或标记为推断的句子'],
      b: ['Anything without a citation is labelled inference in the UI — not hidden.', '无引用的内容在界面里标记为推断，而不是藏起来。']
    },
    {
      id: 'REPORT', en: 'Report', zh: '成稿', who: 'human', auto: 10,
      i: ['Draft with linked sources', '带来源链接的草稿'],
      o: ['Argument the reader owns', '读者自己拥有的论证'],
      b: ['The claim is the human\'s. The tool only keeps receipts.', '主张属于人。工具只负责留凭证。']
    }
  ];

  function buildWorkflow(stage) {
    stage.innerHTML =
      '<div class="csx-wf">' +
        '<div class="csx-wf__rail"><i class="csx-wf__chip"></i></div>' +
        '<ol class="csx-wf__nodes">' +
          WF.map(function (n, i) {
            return '<li><button type="button" class="csx-wf__node' + (i === 0 ? ' is-on' : '') + '" data-n="' + i + '" data-who="' + n.who + '">' +
              '<span class="csx-wf__no mono">' + pad(i + 1) + '</span>' +
              '<b>' + esc(tx(n.en, n.zh)) + '</b>' +
              '<span class="csx-wf__who mono">' + esc(n.who === 'model' ? tx('MODEL', '模型') : n.who === 'human' ? tx('HUMAN', '人') : tx('MIXED', '混合')) + '</span>' +
              '</button></li>';
          }).join('') +
        '</ol>' +
        '<div class="csx-wf__card">' +
          '<div class="csx-wf__cardtop mono"><span data-w-id></span><span data-w-auto></span></div>' +
          '<dl class="csx-detail__dl" data-w-dl></dl>' +
          '<div class="csx-wf__meter"><i data-w-bar></i></div>' +
          '<p class="csx-wf__note" data-w-note></p>' +
        '</div>' +
        '<p class="csx-wf__legend mono">' +
          '<span class="lg lg--model">' + tx('MODEL WRITES', '模型产出') + '</span>' +
          '<span class="lg lg--human">' + tx('HUMAN JUDGES', '人做判断') + '</span>' +
          '<span class="lg__note">' + tx('BARS SHOW THE AUTOMATION BOUNDARY, NOT ACCURACY', '进度条表示自动化边界，不代表准确率') + '</span>' +
        '</p>' +
      '</div>';

    var nodes = stage.querySelectorAll('.csx-wf__node');
    var chip = stage.querySelector('.csx-wf__chip');
    var rail = stage.querySelector('.csx-wf__rail');
    var bar = stage.querySelector('[data-w-bar]');
    var dl = stage.querySelector('[data-w-dl]');
    var note = stage.querySelector('[data-w-note]');
    var wid = stage.querySelector('[data-w-id]');
    var wauto = stage.querySelector('[data-w-auto]');

    function place(i) {
      var n = nodes[i];
      var r = rail.getBoundingClientRect();
      var b = n.getBoundingClientRect();
      chip.style.transform = 'translateX(' + (b.left - r.left + b.width / 2) + 'px)';
    }

    function pick(i) {
      var n = WF[i];
      nodes.forEach(function (b, k) { b.classList.toggle('is-on', k === i); });
      wid.textContent = lang() === 'zh'
        ? '第 ' + pad(i + 1) + ' / 05 步 · ' + n.zh
        : 'STEP ' + pad(i + 1) + ' / 05 · ' + n.id;
      wauto.textContent = n.auto + '% ' + tx('AUTOMATED', '自动化');
      dl.innerHTML =
        '<div><dt>' + tx('IN', '输入') + '</dt><dd>' + esc(tx(n.i[0], n.i[1])) + '</dd></div>' +
        '<div><dt>' + tx('OUT', '输出') + '</dt><dd>' + esc(tx(n.o[0], n.o[1])) + '</dd></div>' +
        '<div><dt>' + tx('BOUNDARY', '边界') + '</dt><dd>' + esc(tx(n.b[0], n.b[1])) + '</dd></div>';
      note.textContent = '';
      bar.className = 'bar--' + n.who;
      bar.style.width = n.auto + '%';
      stage.querySelector('.csx-wf__card').setAttribute('data-who', n.who);
      place(i);
    }

    nodes.forEach(function (b, i) {
      b.addEventListener('click', function () { pick(i); });
    });
    window.addEventListener('resize', function () { place(+stage.querySelector('.csx-wf__node.is-on').getAttribute('data-n')); });
    pick(0);
    setTimeout(function () { place(0); }, 120);
  }

  /* ======================================================================
     mount
     ====================================================================== */
  var BUILD = { flow: buildFlow, workflow: buildWorkflow };

  function init() {
    var blocks = doc.querySelectorAll('[data-csx]');
    if (!blocks.length) return;
    killAll();
    for (var i = 0; i < blocks.length; i++) {
      var el = blocks[i];
      var stage = el.querySelector('[data-csx-stage]');
      var fn = BUILD[el.getAttribute('data-csx')];
      if (!stage || !fn) continue;
      stage.innerHTML = '';
      try { fn(stage); } catch (e) {
        stage.innerHTML = '<p class="csx__note">' + esc(String(e && e.message || e)) + '</p>';
      }
    }
  }

  doc.addEventListener('kasper:case', init);
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})();
