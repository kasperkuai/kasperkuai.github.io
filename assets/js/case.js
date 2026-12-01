/* =========================================================
   Case renderer — 按 ?p= 渲染三个作品详情页
   支持章节类型：quote / text / donut / bars / nums /
                screens / scene / steps / palette / avatars / columns
   ========================================================= */
(function () {
  'use strict';

  var list = window.PROJECTS || [];
  if (!list.length) return;

  var slug = new URLSearchParams(window.location.search).get('p');
  var i = 0;
  for (var k = 0; k < list.length; k++) { if (list[k].slug === slug) { i = k; break; } }
  var p = list[i];
  var next = list[(i + 1) % list.length];

  var root = document.querySelector('[data-case-root]');
  if (!root) return;
  root.setAttribute('data-theme', p.theme || 'culinary');

  var $ = function (s) { return root.querySelector(s) || document.querySelector(s); };
  var set = function (s, v) { var el = $(s); if (el) el.textContent = v; };

  var esc = function (s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  };

  /* ---------- 文档头 ---------- */
  document.title = p.name + ' · ' + p.en + ' — 蒯义泉 作品集';
  var desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute('content', p.intro);
  var tm = document.querySelector('meta[name="theme-color"]');
  if (tm) tm.setAttribute('content', '#f2ece1');

  set('[data-c="counter"]', '项目 ' + p.index + ' / 0' + list.length);
  set('[data-c="kicker"]', p.kicker);
  set('[data-c="name"]', p.name);
  set('[data-c="intro"]', p.intro);
  set('[data-c="cat"]', p.cat + ' · ' + p.year);

  /* ---------- 事实表 ---------- */
  var facts = $('[data-c="facts"]');
  if (facts) {
    facts.innerHTML = p.facts.map(function (r) {
      return '<div class="pf-facts__row"><dt class="micro">' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>';
    }).join('');
  }

  /* ---------- 场景图 ---------- */
  var sceneImg = $('[data-c="scene"]');
  if (sceneImg) {
    sceneImg.src = p.cover;
    sceneImg.alt = p.coverAlt || p.name;
  }
  set('[data-c="sceneCap"]', p.en + ' — ' + p.cat);

  /* ---------- 章节渲染 ---------- */
  function rail(no, label) {
    return '<div class="pf-rail">' +
      (no ? '<span class="pf-rail__no">' + esc(no) + '</span>' : '') +
      (label ? '<span class="pf-rail__h">' + esc(label) + '</span>' : '') +
      '</div>';
  }

  function head(s) {
    return (s.title ? '<h2 class="pf-h">' + esc(s.title) + '</h2>' : '') +
           (s.note ? '<p class="pf-note">' + esc(s.note) + '</p>' : '');
  }

  var R = {};

  R.quote = function (s) {
    return '<section class="pf-sec pf-sec--plain" data-reveal>' +
      '<blockquote class="pf-quote"><p>\u201C' + esc(s.text) + '\u201D</p>' +
      (s.by ? '<cite>' + esc(s.by) + '</cite>' : '') + '</blockquote></section>';
  };

  R.text = function (s) {
    var specs = (s.specs || []).map(function (x) {
      return '<li><span>' + esc(x[0]) + '</span><span>' + esc(x[1]) + '</span></li>';
    }).join('');
    return '<section class="pf-sec" data-reveal>' + rail(s.no, s.label) +
      '<div class="pf-text"><div>' + head(s) +
        '<div class="pf-copy">' + (s.body || []).map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') + '</div>' +
      '</div>' +
      (specs ? '<aside class="pf-specs"><ul>' + specs + '</ul></aside>' : '') +
      '</div></section>';
  };

  R.donut = function (s) {
    var segs = s.segments || [];
    var total = segs.reduce(function (a, b) { return a + b.v; }, 0) || 1;
    var acc = 0;
    var stops = segs.map(function (g) {
      var from = acc / total * 100;
      acc += g.v;
      var to = acc / total * 100;
      return g.color + ' ' + from.toFixed(2) + '% ' + to.toFixed(2) + '%';
    }).join(', ');
    var top = segs.slice().sort(function (a, b) { return b.v - a.v; })[0] || { v: 0, label: '' };
    var legend = segs.map(function (g) {
      return '<li><i style="background:' + g.color + '"></i><span>' + esc(g.label) + '</span><b>' + g.v + '%</b></li>';
    }).join('');
    return '<section class="pf-sec" data-reveal>' + rail(s.no, s.label) +
      '<div><div style="margin-bottom:1.8rem">' + head(s) + '</div>' +
      '<div class="pf-donut">' +
        '<div class="pf-donut__wrap"><div class="pf-donut__ring" style="--g:' + stops + '"></div>' +
          '<div class="pf-donut__mid"><b>' + top.v + '%</b><span>' + esc(top.label) + '</span></div></div>' +
        '<ul class="pf-legend">' + legend + '</ul>' +
      '</div></div></section>';
  };

  R.bars = function (s) {
    var cols = ['var(--pf)', 'var(--pf-2)', 'var(--rule)'];
    var max = 70;
    var groups = (s.rows || []).map(function (r, ri) {
      var lines = r.vals.map(function (v, n) {
        return '<div class="pf-bar-line">' +
          '<span class="pf-bar-line__name">' + esc((s.legend || [])[n] || '') + '</span>' +
          '<span class="pf-bar-line__track">' +
            '<i class="pf-bar-line__fill" style="--w:' + (v / max * 100).toFixed(1) + '%;--c:' + cols[n % 3] +
            ';--d:' + (ri * 100 + n * 70) + 'ms"></i>' +
          '</span>' +
          '<span class="pf-bar-line__v">' + v + '%</span>' +
        '</div>';
      }).join('');
      return '<div class="pf-bar-group">' +
        '<div class="pf-bar-group__head"><span>' + esc(r.label) + '</span>' +
        (r.hi ? '<b>差异最大</b>' : '') + '</div>' +
        lines + '</div>';
    }).join('');
    return '<section class="pf-sec" data-reveal>' + rail(s.no, s.label) +
      '<div><div style="margin-bottom:1.8rem">' + head(s) + '</div>' +
      '<div class="pf-bars">' + groups + '</div></div></section>';
  };

  R.nums = function (s) {
    var items = (s.items || []).map(function (it) {
      return '<div class="pf-num"><div class="pf-num__v">' + esc(it.v) + '</div>' +
        '<div class="pf-num__l">' + esc(it.l) + '</div>' +
        (it.note ? '<div class="pf-num__n">' + esc(it.note) + '</div>' : '') + '</div>';
    }).join('');
    return '<section class="pf-sec" data-reveal>' + rail(s.no, s.label) +
      '<div><div style="margin-bottom:1.8rem">' + head(s) + '</div><div class="pf-nums">' + items + '</div></div></section>';
  };

  R.screens = function (s) {
    var grid = s.layout === 'grid';
    var items = (s.items || []).map(function (it) {
      return '<figure class="pf-screen"><div class="pf-phone">' +
        '<img src="' + it.src + '" alt="' + esc(p.name + ' · ' + it.cap) + '" loading="lazy" decoding="async" width="804" height="1748">' +
        '</div><figcaption class="pf-screen__cap">' + esc(it.cap) + '</figcaption></figure>';
    }).join('');
    return '<section class="pf-sec" data-reveal>' + rail(s.no, s.label) +
      '<div><div style="margin-bottom:1.6rem">' + head(s) + '</div>' +
      '<div class="pf-screens' + (grid ? ' pf-screens--grid' : '') + '">' +
        '<div class="pf-screens__track">' + items + '</div>' +
      '</div>' +
      (grid ? '' : '<p class="pf-screens__hint">左右拖动查看全部 ' + (s.items || []).length + ' 屏</p>') +
      '</div></section>';
  };

  R.mock = function (s) {
    var ph = (s.phones || []).map(function (src) {
      return '<img src="' + src + '" alt="" loading="lazy" decoding="async">';
    }).join('');
    return '<section class="pf-sec pf-sec--plain" data-reveal>' +
      '<div class="pf-mock">' +
        '<div class="pf-mock__frame"><img src="' + s.src + '" alt="' + esc(s.cap) + '" loading="lazy" decoding="async"></div>' +
        (ph ? '<div class="pf-mock__phones">' + ph + '</div>' : '') +
      '</div>' +
      '<div class="pf-mock__foot"><span class="micro">' + esc(s.cap) + '</span>' +
      '<span class="micro">' + esc(s.note || 'In context') + '</span></div>' +
      '</section>';
  };

  R.scene = function (s) {
    return '<section class="pf-scene pf-scene--bleed" data-reveal="fade" data-para="0.045">' +
      '<img src="' + s.src + '" alt="' + esc(s.cap) + '" loading="lazy" decoding="async">' +
      '<figcaption class="pf-scene__cap"><span class="micro">' + esc(s.cap) + '</span>' +
      '<span class="micro">' + esc(p.en) + '</span></figcaption></section>';
  };

  R.steps = function (s) {
    var items = (s.items || []).map(function (it) {
      return '<div class="pf-step"><span class="pf-step__no">' + esc(it.no) + '</span>' +
        '<span class="pf-step__label">' + esc(it.label) + '</span>' +
        '<span class="pf-step__desc">' + esc(it.desc) + '</span></div>';
    }).join('');
    return '<section class="pf-sec" data-reveal>' + rail(s.no, s.label) +
      '<div><div style="margin-bottom:1.4rem">' + head(s) + '</div><div class="pf-steps">' + items + '</div></div></section>';
  };

  R.palette = function (s) {
    var items = (s.colors || []).map(function (c) {
      return '<div class="pf-swatch" style="--c:' + c.hex + '">' +
        '<div class="pf-swatch__chip"></div>' +
        '<span class="pf-swatch__hex">' + esc(c.hex) + '</span>' +
        '<span class="pf-swatch__name">' + esc(c.name) + '</span></div>';
    }).join('');
    return '<section class="pf-sec" data-reveal>' + rail(s.no, s.label) +
      '<div><div style="margin-bottom:1.6rem">' + head(s) + '</div><div class="pf-palette">' + items + '</div></div></section>';
  };

  R.avatars = function (s) {
    var items = (s.items || []).map(function (it) {
      return '<figure class="pf-avatar"><img src="' + it.src + '" alt="' + esc(it.cap) + '" loading="lazy" decoding="async" width="483" height="562">' +
        '<figcaption>' + esc(it.cap) + '</figcaption></figure>';
    }).join('');
    return '<section class="pf-sec" data-reveal>' + rail(s.no, s.label) +
      '<div><div style="margin-bottom:1.6rem">' + head(s) + '</div><div class="pf-avatars">' + items + '</div></div></section>';
  };

  R.columns = function (s) {
    var L = s.left || {}, Rr = s.right || {};
    var li = function (arr) {
      return (arr || []).map(function (t) { return '<li><span>' + esc(t) + '</span></li>'; }).join('');
    };
    return '<section class="pf-sec" data-reveal>' + rail(s.no, s.label) +
      '<div><div style="margin-bottom:1.8rem">' + head(s) + '</div>' +
      '<div class="pf-columns">' +
        '<div class="pf-col"><h4>' + esc(L.h) + '</h4><ul>' + li(L.items) + '</ul></div>' +
        '<div class="pf-col"><h4>' + esc(Rr.h) + '</h4><ul>' + li(Rr.items) + '</ul></div>' +
        (s.note2 ? '<p class="pf-columns__note">' + esc(s.note2) + '</p>' : '') +
      '</div></div></section>';
  };

  var host = $('[data-c="sections"]');
  if (host) {
    host.innerHTML = (p.sections || []).map(function (s) {
      var fn = R[s.type];
      if (!fn) return '';
      /* 引言与场景不需要外层 wrap */
      return fn(s);
    }).join('');
  }

  /* ---------- 下一项 ---------- */
  var nextLink = $('[data-c="next"]');
  if (nextLink) nextLink.setAttribute('href', 'case.html?p=' + next.slug);
  set('[data-c="next-name"]', next.name);
  var nc = $('[data-c="next-cover"]');
  if (nc) { nc.src = next.cover; nc.alt = next.coverAlt || next.name; }

  /* ---------- 界面墙：提示随滚动位置淡出 ---------- */
  var track = root.querySelector('.pf-screens__track');
  var hint = root.querySelector('.pf-screens__hint');
  if (track && hint) {
    track.addEventListener('scroll', function () {
      var atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 8;
      hint.style.opacity = atEnd ? '.28' : '1';
    }, { passive: true });
  }
})();
