/* KASPER® — DIGITAL ARTIFACTS
   UIMOMENTS — a wall of thirty-six micro-interactions that actually run.

   Ported from the UiMoments studio (kasper-ui-studio): four series, one motion
   language, no video and no screenshots. Each card is a real control — press the
   heart, drag the slider, swipe the row — and the toolbar switches are honest:
   they turn the wall's glow, dust and motion on and off for real. */
(function () {
  'use strict';

  var wall = document.querySelector('[data-moments]');
  if (!wall) return;

  var doc = document;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lang = function () {
    return doc.documentElement.getAttribute('lang') === 'zh-CN' ? 'zh' : 'en';
  };

  var SER = {
    all:     { zh: '全部', en: 'ALL' },
    breath:  { zh: '呼吸与反馈', en: 'BREATH & FEEDBACK' },
    control: { zh: '控件与状态', en: 'CONTROLS' },
    media:   { zh: '卡片与媒体', en: 'CARDS & MEDIA' },
    state:   { zh: '界面与状态', en: 'UI STATES' }
  };

  var ICON = {
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.2S4.4 15.4 4.4 10.4A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.6 2.8c0 5-7.6 9.8-7.6 9.8z"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.6 10.2 17 18 8"/></svg>',
    star:  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 4 2.4 5 5.6.8-4 3.9 1 5.5-5-2.6-5 2.6 1-5.5-4-3.9 5.6-.8z"/></svg>',
    play:  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5h3v14H8zM13 5h3v14h-3z"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
    vol:   '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 6v12L7.5 14.5H4z"/><path class="slash" d="M16 9l5 6M21 9l-5 6"/></svg>',
    search:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4 4"/></svg>',
    box:   '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.5 12 4l8 4.5v7L12 20l-8-4.5z"/><path d="M4 8.5 12 13l8-4.5M12 13v7"/></svg>'
  };

  /* ------------------------------------------------------------------ specs
     h    = markup. Kept as strings so a card can be rebuilt on language change.
     hint = the interaction spec shown when 交互标注 is on. */
  var M = [
    { n: 1, s: 'breath', zh: '呼吸同心环', en: 'BREATHING RINGS', spec: '4.2s · LOOP',
      h: '<div class="mx-rings"><span></span><span></span><span></span><i></i></div>' },
    { n: 2, s: 'breath', zh: '心形点赞', en: 'HEART LIKE', spec: 'CLICK · SPRING 380',
      h: '<button class="mx-like" data-act="like" aria-label="Like">' + ICON.heart + '<b>1</b></button>' },
    { n: 3, s: 'control', zh: '分段控制器', en: 'SEGMENTED', spec: 'SLIDE 380ms',
      h: '<div class="mx-seg" data-seg><span class="mx-seg__pill"></span><button class="is-on">DAY</button><button>WEEK</button><button>MONTH</button></div>' },
    { n: 4, s: 'control', zh: '主题开关', en: 'THEME SWITCH', spec: 'CLICK · 400ms',
      h: '<button class="mx-switch" data-act="switch" aria-label="Theme"><i></i></button>' },
    { n: 5, s: 'breath', zh: '悬浮导航坞', en: 'MAGNETIC DOCK', spec: 'HOVER · SCALE 1.7',
      h: '<div class="mx-dock"><span></span><span></span><span></span><span></span><span></span></div>' },
    { n: 6, s: 'breath', zh: '弧光呼吸', en: 'ARC GLOW', spec: '4s · ALTERNATE',
      h: '<svg class="mx-arc" viewBox="0 0 62 62"><circle class="track" cx="31" cy="31" r="24"/><circle class="bar" cx="31" cy="31" r="24" stroke-dasharray="150" transform="rotate(-90 31 31)"/></svg>' },
    { n: 7, s: 'breath', zh: '上传完成', en: 'UPLOAD DONE', spec: 'CLICK · DRAW 600ms',
      h: '<button class="mx-done" data-act="draw" aria-label="Done">' + ICON.check + '</button>' },
    { n: 8, s: 'breath', zh: '星级评分', en: 'STAR RATING', spec: 'CLICK · 0–5',
      h: '<div><div class="mx-stars" data-stars>' +
        '<button type="button" aria-label="1 star">' + ICON.star + '</button>' +
        '<button type="button" aria-label="2 stars">' + ICON.star + '</button>' +
        '<button type="button" aria-label="3 stars">' + ICON.star + '</button>' +
        '<button type="button" aria-label="4 stars">' + ICON.star + '</button>' +
        '<button type="button" aria-label="5 stars">' + ICON.star + '</button>' +
        '</div><p class="mx-stars__v"><b data-star-v>0.0</b> / 5</p></div>' },
    { n: 9, s: 'breath', zh: '雷达扫描', en: 'RADAR SWEEP', spec: '2.6s · LINEAR',
      h: '<div class="mx-radar"></div>' },
    { n: 10, s: 'control', zh: '迷你播放器', en: 'MINI PLAYER', spec: 'CLICK · TOGGLE',
      h: '<div class="mx-player" data-act="play"><button aria-label="Play">' + ICON.play + '</button><div class="mx-player__bars"><i></i><i></i><i></i><i></i><i></i></div></div>' },
    { n: 11, s: 'media', zh: '封面轮播流', en: 'COVER FLOW', spec: '6s · 3 LAYERS',
      h: '<div class="mx-flow"><div></div><div></div><div></div></div>' },
    { n: 12, s: 'media', zh: '3D 视差卡片', en: '3D TILT CARD', spec: 'POINTER · ±12°',
      h: '<div class="mx-tilt" data-tilt><span></span></div>' },
    { n: 13, s: 'state', zh: '保存提示', en: 'TOAST', spec: 'CLICK · 1.6s',
      h: '<div class="mx-toast" data-toast><button class="mx-toast__btn" data-act="toast">SAVE</button><span class="mx-toast__msg">已保存 · SAVED</span></div>' },
    { n: 14, s: 'state', zh: '底部抽屉', en: 'BOTTOM SHEET', spec: 'CLICK · 450ms',
      h: '<div class="mx-sheet" data-act="sheet"><button class="mx-sheet__btn">OPEN</button><div class="mx-sheet__panel"></div></div>' },
    { n: 15, s: 'control', zh: '滑杆填充', en: 'SLIDER FILL', spec: 'DRAG · LIVE',
      h: '<div class="mx-range"><input type="range" min="0" max="100" value="62" aria-label="Value"><p class="mx-range__v" data-range-v>62</p></div>' },
    { n: 16, s: 'media', zh: '音频波形', en: 'WAVEFORM', spec: 'CLICK · 1.1s',
      h: '<div class="mx-wave" data-act="wave"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>' },
    { n: 17, s: 'control', zh: '标签筛选', en: 'FILTER CHIPS', spec: 'CLICK · MULTI',
      h: '<div class="mx-chips"><button class="is-on">ALL</button><button>UI</button><button>AI</button><button>GAME</button></div>' },
    { n: 18, s: 'state', zh: '回到顶部', en: 'BACK TO TOP', spec: 'HOVER · SWEEP',
      h: '<button class="mx-top" aria-label="Top">' + ICON.arrow + '</button>' },
    { n: 19, s: 'control', zh: '分段步进', en: 'STEPPER', spec: 'CLICK · ±1',
      h: '<div class="mx-step"><button data-act="dec" aria-label="Minus">−</button><b data-step-v>2</b><button data-act="inc" aria-label="Plus">+</button></div>' },
    { n: 20, s: 'control', zh: '复选脉冲', en: 'CHECKBOX', spec: 'CLICK · CHECK',
      h: '<div class="mx-check"><label><input type="checkbox" checked><i></i><span>REMEMBER</span></label></div>' },
    { n: 21, s: 'state', zh: '折叠面板', en: 'ACCORDION', spec: 'CLICK · 350ms',
      h: '<div class="mx-acc" data-acc><button class="mx-acc__h">DETAILS<i></i></button><div class="mx-acc__b"><p>Height is measured, then animated — no max-height guessing.</p></div></div>' },
    { n: 22, s: 'state', zh: '数字滚轮', en: 'COUNT UP', spec: 'CLICK · +1',
      h: '<div class="mx-tick" data-act="tick"><b data-tick-v>128</b><small>SAVES</small></div>' },
    { n: 23, s: 'control', zh: '复制反馈', en: 'COPY STATE', spec: 'CLICK · MORPH',
      h: '<div class="mx-copy" data-act="copy"><button><span class="mx-copy__txt"><span>COPY</span><span>COPIED</span></span></button></div>' },
    { n: 24, s: 'control', zh: '开关矩阵', en: 'TOGGLE MATRIX', spec: 'CLICK · 9 CELLS',
      h: '<div class="mx-matrix">' + '<button></button>'.repeat(9) + '</div>' },
    { n: 25, s: 'control', zh: '滑动删除', en: 'SWIPE TO DELETE', spec: 'CLICK · −34px',
      h: '<div class="mx-swipe" data-act="swipe"><div class="mx-swipe__row">DRAFT 04</div><div class="mx-swipe__del">DEL</div></div>' },
    { n: 26, s: 'control', zh: '拖拽排序', en: 'DRAG SORT', spec: 'DRAG · REORDER',
      h: '<div class="mx-sort" data-sort><div draggable="true"></div><div draggable="true"></div><div draggable="true"></div><div draggable="true"></div></div>' },
    { n: 27, s: 'control', zh: '搜索聚焦', en: 'SEARCH FOCUS', spec: 'FOCUS · RING',
      h: '<div class="mx-search">' + ICON.search + '<input type="text" placeholder="搜索…" aria-label="Search"></div>' },
    { n: 28, s: 'media', zh: '图片渐显', en: 'IMAGE REVEAL', spec: 'CLICK · 800ms',
      h: '<div class="mx-reveal" data-act="reveal"><i></i></div>' },
    { n: 29, s: 'media', zh: '静音切换', en: 'MUTE TOGGLE', spec: 'CLICK · SLASH',
      h: '<button class="mx-mute" data-act="mute" aria-label="Mute">' + ICON.vol + '</button>' },
    { n: 30, s: 'media', zh: '卡片堆叠', en: 'CARD STACK', spec: 'HOVER · FAN 11°',
      h: '<div class="mx-stack"><i></i><i></i><i></i></div>' },
    { n: 31, s: 'media', zh: '视差分层', en: 'PARALLAX LAYERS', spec: 'POINTER · 3 DEPTHS',
      h: '<div class="mx-par" data-par><i></i><i></i><i></i></div>' },
    { n: 32, s: 'media', zh: '灯箱缩放', en: 'LIGHTBOX ZOOM', spec: 'CLICK · SCALE 1.5',
      h: '<div class="mx-zoom" data-act="zoom"><div class="mx-zoom__th"></div></div>' },
    { n: 33, s: 'media', zh: '头像堆叠', en: 'AVATAR STACK', spec: 'HOVER · SPREAD',
      h: '<div class="mx-av"><span></span><span></span><span></span><span></span></div>' },
    { n: 34, s: 'state', zh: '骨架屏', en: 'SKELETON', spec: '1.5s · SHIMMER',
      h: '<div class="mx-sk"><i></i><i></i><i></i><i></i></div>' },
    { n: 35, s: 'state', zh: '空状态', en: 'EMPTY STATE', spec: '3s · FLOAT',
      h: '<div class="mx-empty">' + ICON.box + '<small>NOTHING HERE</small></div>' },
    { n: 36, s: 'state', zh: '进度环', en: 'PROGRESS RING', spec: 'CLICK · 600ms',
      h: '<div class="mx-prog" data-act="prog"><svg width="46" height="46" viewBox="0 0 46 46"><circle class="tr" cx="23" cy="23" r="18"/><circle class="fg" cx="23" cy="23" r="18"/></svg><b data-prog-v>0%</b></div>' }
  ];

  /* ------------------------------------------------------------------ build */
  var state = { s: 'all', q: '', on: { spec: false, glow: true, dust: false, motion: true } };

  var bar = doc.createElement('div');
  bar.className = 'moments__bar';

  var chips = doc.createElement('div');
  chips.className = 'moments__chips';
  Object.keys(SER).forEach(function (k) {
    var b = doc.createElement('button');
    b.className = 'moments__chip';
    b.type = 'button';
    b.setAttribute('data-s', k);
    b.setAttribute('aria-pressed', k === 'all' ? 'true' : 'false');
    var count = k === 'all' ? M.length : M.filter(function (m) { return m.s === k; }).length;
    b.innerHTML = '<span data-sname="' + k + '"></span><b>' + count + '</b>';
    chips.appendChild(b);
  });

  var search = doc.createElement('div');
  search.className = 'moments__search';
  search.innerHTML = ICON.search + '<input type="search" data-msearch aria-label="Search moments" placeholder="搜索动效…">';

  var toggles = doc.createElement('div');
  toggles.className = 'moments__toggles';
  [['spec', '交互标注', 'SPEC'], ['glow', '光效', 'GLOW'], ['dust', '粒子', 'DUST'], ['motion', '动效', 'MOTION']]
    .forEach(function (t) {
      var b = doc.createElement('button');
      b.type = 'button';
      b.className = 'moments__tg';
      b.setAttribute('data-tg', t[0]);
      b.setAttribute('aria-pressed', String(!!state.on[t[0]]));
      b.innerHTML = '<i></i><span data-tname="' + t[0] + '"></span>';
      toggles.appendChild(b);
    });

  var count = doc.createElement('span');
  count.className = 'moments__count';
  count.setAttribute('data-mcount', '');

  bar.appendChild(chips);
  bar.appendChild(search);
  bar.appendChild(toggles);
  bar.appendChild(count);

  var grid = doc.createElement('div');
  grid.className = 'moments__grid';

  M.forEach(function (m) {
    var c = doc.createElement('article');
    c.className = 'mom';
    c.setAttribute('data-m', m.n);
    c.setAttribute('data-series', m.s);
    c.innerHTML =
      '<span class="mom__n">' + String(m.n).padStart(2, '0') + '</span>' +
      '<span class="mom__spec">' + m.spec + '</span>' +
      '<div class="mom__stage">' + m.h + '</div>' +
      '<div class="mom__label"><b data-mname="' + m.n + '"></b><i data-sseries="' + m.n + '"></i></div>';
    grid.appendChild(c);
  });

  wall.appendChild(bar);
  wall.appendChild(grid);

  /* ------------------------------------------------------------------ copy */
  function paintText() {
    var L = lang();
    wall.querySelectorAll('[data-sname]').forEach(function (el) {
      el.textContent = SER[el.getAttribute('data-sname')][L];
    });
    var TG = { spec: { zh: '交互标注', en: 'SPEC' }, glow: { zh: '光效', en: 'GLOW' }, dust: { zh: '粒子', en: 'DUST' }, motion: { zh: '动效', en: 'MOTION' } };
    wall.querySelectorAll('[data-tname]').forEach(function (el) {
      el.textContent = TG[el.getAttribute('data-tname')][L];
    });
    var ph = wall.querySelector('[data-msearch]');
    if (ph) ph.setAttribute('placeholder', L === 'zh' ? '搜索动效…' : 'Search moments…');
    M.forEach(function (m) {
      var nm = wall.querySelector('[data-mname="' + m.n + '"]');
      var ss = wall.querySelector('[data-sseries="' + m.n + '"]');
      if (nm) nm.textContent = L === 'zh' ? m.zh : m.en;
      if (ss) ss.textContent = (L === 'zh' ? SER[m.s].zh : SER[m.s].en).replace(/&/g, '&');
    });
    // accordion body + toast copy
    var acc = wall.querySelector('.mx-acc__b p');
    if (acc) acc.textContent = L === 'zh' ? '高度先测量，再动画——不靠猜 max-height。' : 'Height is measured, then animated — no max-height guessing.';
    var msg = wall.querySelector('.mx-toast__msg');
    if (msg) msg.textContent = L === 'zh' ? '已保存 · SAVED' : 'SAVED';
    var cp = wall.querySelectorAll('.mx-copy__txt span');
    if (cp.length) { cp[0].textContent = L === 'zh' ? '复制' : 'COPY'; cp[1].textContent = L === 'zh' ? '已复制' : 'COPIED'; }
    var em = wall.querySelector('.mx-empty small');
    if (em) em.textContent = L === 'zh' ? '这里什么都没有' : 'NOTHING HERE';
    var sk = wall.querySelector('.mx-switch');
    if (sk) sk.setAttribute('aria-label', L === 'zh' ? '切换主题' : 'Theme');
  }

  /* ------------------------------------------------------------------ filter */
  function apply() {
    var q = state.q.trim().toLowerCase();
    var shown = 0;
    M.forEach(function (m) {
      var el = wall.querySelector('[data-m="' + m.n + '"]');
      var hitS = state.s === 'all' || m.s === state.s;
      var hitQ = !q || (m.zh + ' ' + m.en + ' ' + m.s).toLowerCase().indexOf(q) > -1;
      var on = hitS && hitQ;
      if (el) el.hidden = !on;
      if (on) shown++;
    });
    count.textContent = shown + ' / ' + M.length;
  }

  chips.addEventListener('click', function (e) {
    var b = e.target.closest('[data-s]');
    if (!b) return;
    state.s = b.getAttribute('data-s');
    chips.querySelectorAll('[data-s]').forEach(function (x) {
      x.setAttribute('aria-pressed', String(x === b));
    });
    apply();
  });

  search.addEventListener('input', function (e) {
    state.q = e.target.value;
    apply();
  });

  toggles.addEventListener('click', function (e) {
    var b = e.target.closest('[data-tg]');
    if (!b) return;
    var k = b.getAttribute('data-tg');
    state.on[k] = !state.on[k];
    b.setAttribute('aria-pressed', String(state.on[k]));
    if (k === 'spec') wall.classList.toggle('is-spec', state.on.spec);
    if (k === 'glow') wall.classList.toggle('is-noglow', !state.on.glow);
    if (k === 'dust') wall.classList.toggle('is-particles', state.on.dust);
    if (k === 'motion') wall.classList.toggle('is-off', !state.on.motion);
  });

  /* ------------------------------------------------------------------ seg pill */
  function placePill(seg) {
    var on = seg.querySelector('button.is-on') || seg.querySelector('button');
    var pill = seg.querySelector('.mx-seg__pill');
    if (!on || !pill) return;
    pill.style.width = on.offsetWidth + 'px';
    pill.style.transform = 'translateX(' + on.offsetLeft + 'px)';
  }
  function placeAll() { wall.querySelectorAll('[data-seg]').forEach(placePill); }

  /* ------------------------------------------------------------------ tilt */
  function tilt(el) {
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
      el.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
      el.style.transform = 'perspective(320px) rotateY(' + ((x - .5) * 22).toFixed(1) + 'deg) rotateX(' + ((.5 - y) * 18).toFixed(1) + 'deg)';
    });
    el.addEventListener('pointerleave', function () {
      el.style.transform = 'perspective(320px) rotateY(0) rotateX(0)';
    });
  }

  function par(el) {
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      var layers = el.querySelectorAll('i');
      for (var i = 0; i < layers.length; i++) {
        var k = (i + 1) * 6;
        layers[i].style.transform = 'translate3d(' + (x * k).toFixed(1) + 'px,' + (y * k).toFixed(1) + 'px,0)';
      }
    });
    el.addEventListener('pointerleave', function () {
      el.querySelectorAll('i').forEach(function (l) { l.style.transform = ''; });
    });
  }

  /* ------------------------------------------------------------------ sort */
  function sort(el) {
    var dragging = null;
    el.addEventListener('dragstart', function (e) {
      dragging = e.target.closest('div');
      if (dragging) { dragging.classList.add('is-drag'); e.dataTransfer.effectAllowed = 'move'; }
    });
    el.addEventListener('dragend', function () {
      if (dragging) dragging.classList.remove('is-drag');
      dragging = null;
    });
    el.addEventListener('dragover', function (e) {
      e.preventDefault();
      var over = e.target.closest('div');
      if (!over || !dragging || over === dragging) return;
      var r = over.getBoundingClientRect();
      var after = (e.clientY - r.top) > r.height / 2;
      el.insertBefore(dragging, after ? over.nextSibling : over);
    });
  }

  function swipe(el) {
    var x0 = null, moved = false;
    el.addEventListener('pointerdown', function (e) { x0 = e.clientX; moved = false; });
    el.addEventListener('pointermove', function (e) {
      if (x0 === null) return;
      var dx = e.clientX - x0;
      if (Math.abs(dx) > 6) moved = true;
      el.querySelector('.mx-swipe__row').style.transform = 'translateX(' + Math.max(-34, Math.min(0, dx - (el.classList.contains('is-on') ? 34 : 0))).toFixed(0) + 'px)';
    });
    el.addEventListener('pointerup', function (e) {
      if (x0 === null) return;
      var dx = e.clientX - x0;
      el.querySelector('.mx-swipe__row').style.transform = '';
      if (Math.abs(dx) > 24) el.classList.toggle('is-on');
      x0 = null;
    });
  }

  /* ------------------------------------------------------------------ actions */
  wall.addEventListener('click', function (e) {
    var t = e.target;

    if (t.closest('[data-seg] button')) {
      var seg = t.closest('[data-seg]');
      seg.querySelectorAll('button').forEach(function (b) { b.classList.toggle('is-on', b === t); });
      placePill(seg);
      return;
    }
    if (t.closest('[data-stars] button')) {
      var box = t.closest('[data-stars]');
      var idx = Array.prototype.slice.call(box.querySelectorAll('button')).indexOf(t.closest('button')) + 1;
      box.querySelectorAll('button').forEach(function (b, i) { b.classList.toggle('is-on', i < idx); });
      var v = wall.querySelector('[data-star-v]');
      if (v) v.textContent = idx.toFixed(1);
      return;
    }
    if (t.closest('.mx-chips button')) {
      var cb = t.closest('button');
      if (cb.textContent === 'ALL') {
        cb.parentNode.querySelectorAll('button').forEach(function (b) { b.classList.toggle('is-on', b === cb); });
      } else {
        cb.classList.toggle('is-on');
      }
      return;
    }
    if (t.closest('.mx-matrix button')) { t.closest('button').classList.toggle('is-on'); return; }
    if (t.closest('[data-acc] .mx-acc__h')) {
      var acc = t.closest('[data-acc]');
      var body = acc.querySelector('.mx-acc__b');
      var open = acc.classList.toggle('is-on');
      body.style.height = open ? body.scrollHeight + 'px' : '0px';
      return;
    }

    var act = t.closest('[data-act]');
    if (!act) {
      var z = wall.querySelector('.mx-zoom.is-on');
      if (z) z.classList.remove('is-on');
      return;
    }
    var a = act.getAttribute('data-act');
    switch (a) {
      case 'like':
        act.classList.toggle('is-on'); break;
      case 'switch':
        act.classList.toggle('is-on'); break;
      case 'draw':
        act.classList.remove('is-on');
        void act.offsetWidth;
        act.classList.add('is-on'); break;
      case 'play':
        act.classList.toggle('is-on');
        act.querySelector('button').innerHTML = act.classList.contains('is-on') ? ICON.pause : ICON.play;
        break;
      case 'wave':
        act.classList.toggle('is-on'); break;
      case 'toast':
        act.parentNode.classList.add('is-on');
        clearTimeout(act.__t);
        act.__t = setTimeout(function () { act.parentNode.classList.remove('is-on'); }, 1700);
        break;
      case 'sheet':
        act.classList.toggle('is-on'); break;
      case 'inc':
      case 'dec': {
        var v2 = act.parentNode.querySelector('[data-step-v]');
        var n = Math.max(0, Math.min(9, (parseInt(v2.textContent, 10) || 0) + (a === 'inc' ? 1 : -1)));
        v2.textContent = n;
        v2.style.transform = 'translateY(-2px)';
        setTimeout(function () { v2.style.transform = ''; }, 140);
        break;
      }
      case 'tick': {
        var tv = act.querySelector('[data-tick-v]');
        tv.textContent = (parseInt(tv.textContent, 10) || 0) + 1;
        act.classList.add('is-pop');
        setTimeout(function () { act.classList.remove('is-pop'); }, 320);
        break;
      }
      case 'copy':
        act.classList.toggle('is-on');
        try { navigator.clipboard.writeText('kasper5201314@gmail.com'); } catch (err) {}
        setTimeout(function () { act.classList.remove('is-on'); }, 1500);
        break;
      case 'swipe':
        if (!e.target.closest('.mx-swipe__row') || e.detail === 0) act.classList.toggle('is-on');
        break;
      case 'reveal':
        act.classList.toggle('is-on'); break;
      case 'mute':
        act.classList.toggle('is-on'); break;
      case 'zoom':
        act.classList.toggle('is-on'); break;
      case 'prog': {
        var on2 = act.classList.toggle('is-on');
        act.querySelector('[data-prog-v]').textContent = on2 ? '75%' : '0%';
        break;
      }
    }
  });

  wall.addEventListener('input', function (e) {
    if (e.target.type !== 'range') return;
    var v = +e.target.value;
    e.target.style.setProperty('--p', v + '%');
    var lab = e.target.parentNode.querySelector('[data-range-v]');
    if (lab) lab.textContent = v;
  });

  /* ---------------------------------------------------------------- mount */
  wall.querySelectorAll('[data-tilt]').forEach(tilt);
  wall.querySelectorAll('[data-par]').forEach(par);
  wall.querySelectorAll('[data-sort]').forEach(sort);
  wall.querySelectorAll('[data-swipe], .mx-swipe').forEach(swipe);

  paintText();
  apply();
  placeAll();
  setTimeout(placeAll, 400);
  window.addEventListener('resize', placeAll);
  doc.addEventListener('kasper:lang', function () { setTimeout(function () { paintText(); placeAll(); }, 60); });

  if (reduced) {
    state.on.motion = false;
    wall.classList.add('is-off');
    var mb = wall.querySelector('[data-tg="motion"]');
    if (mb) mb.setAttribute('aria-pressed', 'false');
  }

  doc.dispatchEvent(new CustomEvent('kasper:moments', { detail: { count: M.length } }));
})();
