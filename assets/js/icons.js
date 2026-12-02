/* ==========================================================================
   ICON LAB — kasper-ui-studio, rendered live
   Reads assets/data/icons.json (36 icons, 24×24, exported from the repo) and
   builds a filterable matrix plus a specimen stage. No framework, no build.
   ========================================================================== */
(function () {
  'use strict';
  var doc = document;
  var host = null;

  var SERIES = {
    moments: { en: 'Moments', zh: '瞬间' },
    navigation: { en: 'Navigation', zh: '导航' },
    tokens: { en: 'Tokens', zh: ' tokens' },
    workflow: { en: 'Workflow', zh: '流程' }
  };
  var MOTION = {
    wave: 'wave', pop: 'pop', slide: 'slide', morph: 'morph',
    ripple: 'ripple', rotate: 'rotate', pulse: 'pulse', spring: 'spring'
  };

  var state = { all: [], filter: 'all', active: null };
  var isZh = function () { return doc.documentElement.getAttribute('lang') === 'zh-CN'; };

  function el(tag, cls, html) {
    var e = doc.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  function svgFor(icon, size) {
    return '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" fill="none" ' +
      'stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" ' +
      'aria-hidden="true">' + icon.svg + '</svg>';
  }

  function build() {
    host.innerHTML = '';
    var head = el('div', 'ilab__head');
    head.appendChild(el('p', 'ilab__k mono', 'KASPER-UI-STUDIO · 36 ICONS · 24 × 24'));
    head.appendChild(el('h3', 'ilab__t', isZh() ? '一套可交互的图标语法' : 'An icon grammar you can touch'));
    var filters = el('div', 'ilab__filters');
    var chips = [['all', isZh() ? '全部' : 'All']].concat(Object.keys(SERIES).map(function (k) {
      return [k, isZh() ? SERIES[k].zh : SERIES[k].en];
    }));
    chips.forEach(function (c) {
      var b = el('button', 'ilab__chip' + (state.filter === c[0] ? ' is-on' : ''), c[1]);
      b.type = 'button';
      b.addEventListener('click', function () {
        state.filter = c[0];
        Array.prototype.forEach.call(filters.children, function (x) { x.classList.remove('is-on'); });
        b.classList.add('is-on');
        renderGrid();
      });
      filters.appendChild(b);
    });
    head.appendChild(filters);
    host.appendChild(head);

    var body = el('div', 'ilab__body');
    var grid = el('div', 'ilab__grid');
    grid.setAttribute('data-icon-grid', '');
    var stage = el('aside', 'ilab__stage');
    stage.setAttribute('data-icon-stage', '');
    body.appendChild(grid);
    body.appendChild(stage);
    host.appendChild(body);

    renderGrid();
    select(state.all[0]);
  }

  function renderGrid() {
    var grid = host.querySelector('[data-icon-grid]');
    grid.innerHTML = '';
    state.all.forEach(function (ic, i) {
      if (state.filter !== 'all' && ic.series !== state.filter) return;
      var cell = el('button', 'ic');
      cell.type = 'button';
      cell.setAttribute('data-motion', MOTION[ic.motion_type] || 'wave');
      cell.setAttribute('aria-label', ic.name);
      cell.innerHTML = '<span class="ic__glyph">' + svgFor(ic, 26) + '</span>' +
        '<span class="ic__meta"><b>' + (isZh() ? ic.name_zh : ic.name) + '</b>' +
        '<i>' + ic.id + '</i></span>';
      cell.addEventListener('click', function () { select(ic); });
      cell.addEventListener('pointerenter', function () { cell.classList.add('is-hover'); });
      cell.addEventListener('pointerleave', function () { cell.classList.remove('is-hover'); });
      grid.appendChild(cell);
    });
  }

  function select(ic) {
    if (!ic) return;
    state.active = ic;
    var stage = host.querySelector('[data-icon-stage]');
    stage.innerHTML = '';
    var big = el('div', 'ilab__big');
    big.innerHTML = svgFor(ic, 116);
    big.setAttribute('data-motion', MOTION[ic.motion_type] || 'wave');
    stage.appendChild(big);
    stage.appendChild(el('p', 'ilab__name', isZh() ? ic.name_zh : ic.name));
    stage.appendChild(el('p', 'ilab__id mono', ic.id));

    var dl = el('dl', 'ilab__spec');
    var rows = [
      ['SERIES', ic.series],
      ['MOTION', ic.motion_type],
      ['GRID', '24 × 24 · 1.6 stroke'],
      ['FORMAT', 'SVG · currentColor']
    ];
    rows.forEach(function (r) {
      dl.appendChild(el('div', '', '<dt>' + r[0] + '</dt><dd>' + r[1] + '</dd>'));
    });
    stage.appendChild(dl);

    var copy = el('button', 'ilab__copy', isZh() ? '复制 SVG' : 'Copy SVG');
    copy.type = 'button';
    copy.addEventListener('click', function () {
      var code = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + ic.svg + '</svg>';
      var done = function () {
        copy.textContent = isZh() ? '已复制 ✓' : 'Copied ✓';
        copy.classList.add('is-done');
        setTimeout(function () { copy.textContent = isZh() ? '复制 SVG' : 'Copy SVG'; copy.classList.remove('is-done'); }, 1600);
      };
      if (navigator.clipboard) navigator.clipboard.writeText(code).then(done, done);
      else done();
    });
    stage.appendChild(copy);
    stage.appendChild(el('p', 'ilab__hint mono', isZh()
      ? '点击左侧任一图标切换；悬停可看动效'
      : 'Click any icon to inspect · hover for motion'));
  }

  var cache = null, pending = null;
  function load() {
    if (cache) return Promise.resolve(cache);
    if (!pending) {
      pending = fetch('assets/data/icons.json').then(function (r) { return r.json(); }).then(function (d) {
        cache = d.icons || [];
        return cache;
      });
    }
    return pending;
  }

  function mount(node) {
    if (!node || node.dataset.mounted === '1') return;
    node.dataset.mounted = '1';
    host = node;
    load().then(function (icons) {
      state.all = icons;
      build();
    }).catch(function () {
      node.innerHTML = '<p class="ilab__err mono">ICON SET UNAVAILABLE</p>';
    });
  }

  function mountAll() {
    Array.prototype.forEach.call(doc.querySelectorAll('[data-icon-lab]'), mount);
  }

  mountAll();
  doc.addEventListener('kasper:case', function () { setTimeout(mountAll, 30); });
  doc.addEventListener('kasper:lang', function () { if (host) build(); });
})();
