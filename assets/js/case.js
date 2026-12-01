/* =========================================================
   Case renderer v3 — 数据驱动 + 双语 + 动效 reel + 界面放大弹窗
   语言状态与首页共享 localStorage('yk.lang')
   ========================================================= */
(function () {
  'use strict';

  var doc = document;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };

  var lang = (window.YK_LANG === 'zh') ? 'zh' : 'en';

  var list = window.PROJECTS || [];
  if (!list.length) return;
  var EN = window.PROJECTS_EN || {};

  var slug = new URLSearchParams(location.search).get('p');
  var idx = 0;
  for (var k = 0; k < list.length; k++) { if (list[k].slug === slug) { idx = k; break; } }
  var P0 = list[idx];
  var NEXT0 = list[(idx + 1) % list.length];

  var root = $('[data-case-root]');
  if (!root) return;
  root.setAttribute('data-theme', P0.theme || 'culinary');

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ---------------- UI 词条 ---------------- */
  var UI = {
    zh: {
      navAll: '全部作品', navAbout: '关于', navContact: '联系', back: '← 全部作品',
      counter: '项目 ', statementTag: '设计陈述 / Design statement',
      reelLive: '动效演示', reelHint: '界面动效 · 自动播放',
      next: '下一个项目 / Next', top: '顶部',
      footerBuilt: '手写 HTML / CSS / JS · 无框架',
      mapPlace: '武汉', mapLabel: '我在这里',
      drag: '左右拖动查看全部', close: '关闭'
    },
    en: {
      navAll: 'All work', navAbout: 'About', navContact: 'Contact', back: '← All work',
      counter: 'Project ', statementTag: 'Design statement',
      reelLive: 'Motion', reelHint: 'Interface motion · autoplay',
      next: 'Next project', top: 'Top',
      footerBuilt: 'Hand-written HTML / CSS / JS · no framework',
      mapPlace: 'Wuhan', mapLabel: 'I\u2019m here',
      drag: 'Drag to see all', close: 'Close'
    }
  };
  var T = UI[lang];

  /* ---------------- 界面稿功能说明（弹窗用） ---------------- */
  var SCREEN_META = {
    'hk-home': {
      zh: '首页 · 三类入口', en: 'Home · three entries',
      zhD: '按用餐时段把入口重排成早餐、主食、饮品三块。游客进门三秒内就能决定往哪走，不用先读懂整本菜单。',
      enD: 'The three entries are re-ordered by time of day: breakfast, mains, drinks. A visitor decides where to go within three seconds, without reading the whole menu first.',
      tags: ['信息架构', '首屏', '分区']
    },
    'hk-welcome': {
      zh: '手绘欢迎页', en: 'Hand-drawn welcome',
      zhD: '四张手绘线稿交代这家店的四个入口：堂食、外卖、等位、看菜单。用插画降低第一次进店的紧张感。',
      enD: 'Four line drawings introduce the four ways in: dine in, takeaway, queue, menu. Illustration lowers the tension of walking in for the first time.',
      tags: ['插画', '引导', '情绪']
    },
    'hk-character': {
      zh: '角色选择', en: 'Role select',
      zhD: '把点单变成一局：你是厨师、顾客还是侍应。选不同角色，看到的界面和任务完全不同。',
      enD: 'Ordering becomes a round: chef, customer, or waiter. Each role opens a different interface and a different task.',
      tags: ['游戏化', '角色', '任务']
    },
    'hk-role': {
      zh: '角色说明', en: 'Role brief',
      zhD: '一屏交代「这一局你要做什么」，用一句话和一个目标，不写规则说明。',
      enD: 'One screen states what you are doing this round — one sentence, one goal. No rulebook.',
      tags: ['目标', '一句话', '轻量']
    },
    'hk-translate': {
      zh: '菜单翻译', en: 'Menu translation',
      zhD: '把「走冰、少甜、飞沙走奶」译成一句白话英文，而不是逐字直译。确认后生成可举给侍应看的点单卡。',
      enD: 'Turns Cantonese shorthand into one plain English sentence instead of a literal translation. Confirmed, it becomes a card you can hold up.',
      tags: ['规则表', '转译', '核心']
    },
    'hk-word': {
      zh: '粤语词卡', en: 'Cantonese word card',
      zhD: '每天一个词，配粤语读音与一句场景用法。等位、坐车、排队时都能刷一张。',
      enD: 'One word a day, with Cantonese pronunciation and one real usage. Readable while queueing or riding.',
      tags: ['学习', '每日', '读音']
    },
    'hk-cafe': {
      zh: '店铺详情', en: 'Shop detail',
      zhD: '交通、排队时长、能不能打车、招牌菜——把「要不要去这家」的判断压进一屏。',
      enD: 'Transport, queue time, taxi access, signature dishes — the whole "should I go" decision on one screen.',
      tags: ['决策', '信息密度', '地图']
    },
    'hk-food': {
      zh: '菜品详情', en: 'Dish detail',
      zhD: '用料、过敏原、做法，以及它在粤语里叫什么。点之前先看懂，点之后不意外。',
      enD: 'Ingredients, allergens, method, and what it is called in Cantonese. Understand before ordering; no surprises after.',
      tags: ['过敏原', '用料', '信任']
    },
    'sl-intro': {
      zh: '引导页', en: 'Onboarding',
      zhD: '躺下即开始监测，不需要按任何按钮。整页只有一个动作暗示。',
      enD: 'Monitoring starts when you lie down. No button. The page carries a single implied action.',
      tags: ['零操作', '引导', '夜间']
    },
    'sl-recovery': {
      zh: '皮肤修复度', en: 'Skin recovery',
      zhD: '用一个数字说清一夜：修复度、压痕深度、深睡时长。数字下面是三条原因，不铺图表。',
      enD: 'One number for one night: recovery, crease depth, deep sleep. Three causes underneath, no chart wall.',
      tags: ['一个数字', '归因', '核心']
    },
    'sl-analytics': {
      zh: '睡眠分期', en: 'Sleep stages',
      zhD: '深睡、浅睡、REM 三段色带，横轴是一夜。手指按住可以看任意时刻的体动与心率。',
      enD: 'Deep, light and REM as three bands across the night. Press and hold to inspect movement and heart rate at any moment.',
      tags: ['时间轴', '分期', '交互']
    },
    'sl-device': {
      zh: '设备控制', en: 'Device control',
      zhD: '按摩、喷雾、香薰、温度，四个开关。睡前用的界面，控件要大、要能盲操。',
      enD: 'Massage, mist, aroma, temperature — four switches. A bedtime interface: large targets, operable without looking.',
      tags: ['控件', '睡前', '盲操']
    },
    'sl-recovery-dark': {
      zh: '深色主题 · 修复度', en: 'Dark theme · recovery',
      zhD: '夜间低亮度版本：底色压到近黑，强调色只留一个数字，避免刺眼。',
      enD: 'Night version: ground pushed to near-black, accent reserved for a single number, so it never glares.',
      tags: ['深色', '低亮度', '夜览']
    },
    'sl-device-dark': {
      zh: '深色主题 · 设备', en: 'Dark theme · device',
      zhD: '同样的四个开关，深色下把描边提亮、填充压暗，睡前操作不刺眼。',
      enD: 'The same four switches: brighter outlines, darker fills. Gentle to operate before sleep.',
      tags: ['深色', '对比', '睡前']
    },
    'sl-analytics-dark': {
      zh: '深色主题 · 分期', en: 'Dark theme · stages',
      zhD: '色带在深色底上重新调过明度，三种睡眠阶段仍能一眼区分。',
      enD: 'The bands are re-tuned for a dark ground; the three stages stay distinguishable at a glance.',
      tags: ['深色', '色带', '可读性']
    }
  };
  function metaOf(src) {
    var base = String(src).split('/').pop().replace(/\.\w+$/, '');
    return SCREEN_META[base] || null;
  }

  /* ---------------- 合并中英 ---------------- */
  function secMerge(a, b) {
    if (!b) return a;
    var o = {}, k;
    for (k in a) o[k] = a[k];
    for (k in b) {
      if (b[k] == null) continue;
      if (k === 'items' && a.items) {
        o.items = a.items.map(function (it, n) {
          var e = (b.items || [])[n] || {}, m = {}, q;
          for (q in it) m[q] = it[q];
          for (q in e) if (e[q] != null) m[q] = e[q];
          return m;
        });
        continue;
      }
      if (k === 'segments' && a.segments) {
        o.segments = a.segments.map(function (s, n) {
          var e = (b.segments || [])[n] || {};
          return { v: s.v, color: s.color, label: e.label || s.label };
        });
        continue;
      }
      if (k === 'colors' && a.colors) {
        o.colors = a.colors.map(function (c, n) {
          var e = (b.colors || [])[n] || {};
          return { hex: c.hex, name: e.name || c.name };
        });
        continue;
      }
      if (k === 'rows' && a.rows) {
        o.rows = a.rows.map(function (r, n) {
          var e = (b.rows || [])[n] || {}, m = {}, q;
          for (q in r) m[q] = r[q];
          if (e.label) m.label = e.label;
          return m;
        });
        continue;
      }
      if (k === 'left' || k === 'right') {
        o[k] = {
          h: (b[k] && b[k].h) || (a[k] && a[k].h),
          items: (b[k] && b[k].items) || (a[k] && a[k].items)
        };
        continue;
      }
      o[k] = b[k];
    }
    return o;
  }

  function proj() {
    if (lang !== 'en' || !EN[P0.slug]) return P0;
    var e = EN[P0.slug], o = {}, k;
    for (k in P0) o[k] = P0[k];
    ['kicker', 'cat', 'intro', 'statementEn', 'statementZh', 'facts'].forEach(function (f) {
      if (e[f] != null) o[f] = e[f];
    });
    o.sections = (P0.sections || []).map(function (s, n) {
      return secMerge(s, (e.sections || [])[n]);
    });
    return o;
  }

  /* ---------------- 小工具 ---------------- */
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function countUp(el, to, dec) {
    if (!el) return;
    if (reduced) { el.textContent = (dec ? to.toFixed(1) : String(Math.round(to))); return; }
    var t0 = 0, dur = 900;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      var v = to * e;
      el.textContent = dec ? v.toFixed(1) : String(Math.round(v));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function splitNum(str) {
    var m = String(str).match(/^([\d.]+)(.*)$/);
    return m ? { n: parseFloat(m[1]), dec: /\./.test(m[1]), suf: m[2] } : null;
  }

  /* ---------------- 章节渲染器 ---------------- */
  function rail(no, label) {
    if (!no && !label) return '<div class="pf-rail" aria-hidden="true"></div>';
    return '<div class="pf-rail">' +
      (no ? '<span class="pf-rail__no">' + esc(no) + '</span>' : '') +
      (label ? '<span class="pf-rail__h">' + esc(label) + '</span>' : '') +
      '</div>';
  }
  function head(s) {
    return (s.title ? '<h2 class="pf-h">' + esc(s.title) + '</h2>' : '') +
           (s.note ? '<p class="pf-note">' + esc(s.note) + '</p>' : '');
  }

  /* 调研洞察便签：3D 翻转，一次只翻一张（与首页实践卡同语言） */
  function insightCards(s) {
    if (!s.insights || !s.insights.length) return '';
    var cards = s.insights.map(function (it, n) {
      return '<article class="pf-note3d" data-note3d tabindex="0" role="button" aria-pressed="false" style="--d:' + (n * 80) + 'ms">' +
        '<div class="pf-note3d__in">' +
          '<div class="pf-note3d__face pf-note3d__face--front">' +
            '<span class="pf-note3d__k">' + esc(it.k) + '</span>' +
            '<span class="pf-note3d__t">' + esc(it.t) + '</span>' +
            '<span class="pf-note3d__cue" aria-hidden="true">+</span>' +
          '</div>' +
          '<div class="pf-note3d__face pf-note3d__face--back">' +
            '<span class="pf-note3d__bk">' + esc(it.k) + ' · ' + esc(it.t) + '</span>' +
            '<p>' + esc(it.d) + '</p>' +
            '<span class="pf-note3d__cue" aria-hidden="true">×</span>' +
          '</div>' +
        '</div></article>';
    }).join('');
    return '<div class="pf-notes">' +
      '<span class="micro pf-notes__tag">' + (lang === 'en' ? 'Read the data → tap to unfold' : '读数据 → 点开看结论') + '</span>' +
      '<div class="pf-notes__grid">' + cards + '</div></div>';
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

  /* 环形图：SVG 描边 + hover 联动 */
  R.donut = function (s) {
    var segs = s.segments || [];
    var total = segs.reduce(function (a, b) { return a + b.v; }, 0) || 1;
    var RR = 78, C = 2 * Math.PI * RR;
    var acc = 0;
    var arcs = segs.map(function (g, n) {
      var frac = g.v / total;
      var dash = Math.max(0, frac * C - 2.2);
      var off = -(acc / total) * C;
      acc += g.v;
      return '<circle class="pf-ring__seg" data-seg="' + n + '" cx="100" cy="100" r="' + RR +
        '" fill="none" stroke="' + g.color + '" stroke-width="15" stroke-linecap="butt"' +
        ' stroke-dasharray="' + dash.toFixed(2) + ' ' + (C - dash).toFixed(2) + '"' +
        ' stroke-dashoffset="' + off.toFixed(2) + '" style="--d:' + (n * 90) + 'ms"></circle>';
    }).join('');
    var topN = 0;
    segs.forEach(function (g, n) { if (g.v > segs[topN].v) topN = n; });
    var legend = segs.map(function (g, n) {
      return '<li data-leg="' + n + '"><i style="background:' + g.color + '"></i>' +
        '<span>' + esc(g.label) + '</span><b>' + g.v + '%</b></li>';
    }).join('');
    return '<section class="pf-sec" data-reveal>' + rail(s.no, s.label) +
      '<div><div class="pf-sh">' + head(s) + '</div>' +
      '<div class="pf-donut" data-donut>' +
        '<div class="pf-donut__wrap">' +
          '<svg class="pf-ring" viewBox="0 0 200 200" aria-hidden="true">' +
            '<circle cx="100" cy="100" r="' + RR + '" fill="none" stroke="var(--rule-soft)" stroke-width="15"></circle>' +
            arcs + '</svg>' +
          '<div class="pf-donut__mid">' +
            '<b data-donut-v">' + segs[topN].v + '%</b>' +
            '<span data-donut-l>' + esc(segs[topN].label) + '</span>' +
          '</div>' +
        '</div>' +
        '<ul class="pf-legend">' + legend + '</ul>' +
      '</div>' + insightCards(s) + '</div></section>';
  };

  /* 条形图：生长动画 + 数值滚动 */
  R.bars = function (s) {
    var cols = ['var(--pf)', 'var(--pf-2)', 'var(--rule)'];
    var max = 70;
    var groups = (s.rows || []).map(function (r) {
      var lines = r.vals.map(function (v, n) {
        return '<div class="pf-bar-line">' +
          '<span class="pf-bar-line__name">' + esc((s.legend || [])[n] || '') + '</span>' +
          '<span class="pf-bar-line__track">' +
            '<i class="pf-bar-line__fill" style="--w:' + (v / max * 100).toFixed(1) + '%;--c:' + cols[n % 3] + '"></i>' +
          '</span>' +
          '<span class="pf-bar-line__v"><b data-cnt="' + v + '">0</b>%</span>' +
        '</div>';
      }).join('');
      return '<div class="pf-bar-group">' +
        '<div class="pf-bar-group__head"><span>' + esc(r.label) + '</span>' +
        (r.hi ? '<b>' + (lang === 'en' ? 'largest gap' : '差异最大') + '</b>' : '') + '</div>' +
        lines + '</div>';
    }).join('');
    return '<section class="pf-sec" data-reveal>' + rail(s.no, s.label) +
      '<div><div class="pf-sh">' + head(s) + '</div>' +
      '<div class="pf-bars">' + groups + '</div></div></section>';
  };

  /* 数字组：进入视口滚动计数 */
  R.nums = function (s) {
    var items = (s.items || []).map(function (it) {
      var p = splitNum(it.v);
      var val = p
        ? '<span data-num="' + p.n + '" data-dec="' + (p.dec ? 1 : 0) + '">0</span><em>' + esc(p.suf) + '</em>'
        : esc(it.v);
      return '<div class="pf-num"><div class="pf-num__v">' + val + '</div>' +
        '<div class="pf-num__l">' + esc(it.l) + '</div>' +
        (it.note ? '<div class="pf-num__n">' + esc(it.note) + '</div>' : '') + '</div>';
    }).join('');
    return '<section class="pf-sec" data-reveal>' + rail(s.no, s.label) +
      '<div><div class="pf-sh">' + head(s) + '</div><div class="pf-nums">' + items + '</div>' + insightCards(s) + '</div></section>';
  };

  /* 界面墙：点击旋转弹出放大 */
  R.screens = function (s) {
    var grid = s.layout === 'grid';
    var items = (s.items || []).map(function (it, n) {
      var m = metaOf(it.src);
      var hasMeta = !!m;
      return '<figure class="pf-screen' + (hasMeta ? ' is-live' : '') + '" data-screen="' + n + '"' +
        (hasMeta ? ' tabindex="0" role="button" aria-label="' + esc((m[lang] || m.zh)) + '"' : '') + '>' +
        '<div class="pf-phone">' +
          '<img src="' + it.src + '" alt="' + esc(P0.name + ' · ' + it.cap) + '" loading="lazy" decoding="async" width="804" height="1748">' +
          (hasMeta ? '<span class="pf-phone__zoom" aria-hidden="true">' +
            '<svg viewBox="0 0 14 14" width="13" height="13" fill="none"><path d="M5.5 1.5h-4v4M8.5 1.5h4v4M5.5 12.5h-4v-4M8.5 12.5h4v-4" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>' +
          '</span>' : '') +
        '</div>' +
        '<figcaption class="pf-screen__cap">' + esc(it.cap) + '</figcaption></figure>';
    }).join('');
    return '<section class="pf-sec" data-reveal>' + rail(s.no, s.label) +
      '<div><div class="pf-sh">' + head(s) + '</div>' +
      '<div class="pf-screens' + (grid ? ' pf-screens--grid' : '') + '">' +
        '<div class="pf-screens__track">' + items + '</div>' +
      '</div>' +
      (grid ? '' : '<p class="pf-screens__hint">' + esc(T.drag) + ' · ' + (s.items || []).length + ' ' + (lang === 'en' ? 'screens' : '屏') + '</p>') +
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

  R.steps = function (s) {
    var items = (s.items || []).map(function (it, n) {
      return '<div class="pf-step"><span class="pf-step__no">' + esc(it.no || ('0' + (n + 1)).slice(-2)) + '</span>' +
        '<span class="pf-step__label">' + esc(it.label) + '</span>' +
        '<span class="pf-step__desc">' + esc(it.desc) + '</span></div>';
    }).join('');
    return '<section class="pf-sec" data-reveal>' + rail(s.no, s.label) +
      '<div><div class="pf-sh">' + head(s) + '</div><div class="pf-steps">' + items + '</div></div></section>';
  };

  R.palette = function (s) {
    var items = (s.colors || []).map(function (c) {
      return '<div class="pf-swatch" style="--c:' + c.hex + '">' +
        '<div class="pf-swatch__chip"></div>' +
        '<span class="pf-swatch__hex">' + esc(c.hex) + '</span>' +
        '<span class="pf-swatch__name">' + esc(c.name) + '</span></div>';
    }).join('');
    return '<section class="pf-sec" data-reveal>' + rail(s.no, s.label) +
      '<div><div class="pf-sh">' + head(s) + '</div><div class="pf-palette">' + items + '</div></div></section>';
  };

  R.avatars = function (s) {
    var items = (s.items || []).map(function (it) {
      return '<figure class="pf-avatar"><img src="' + it.src + '" alt="' + esc(it.cap) + '" loading="lazy" decoding="async" width="800" height="1122">' +
        '<figcaption>' + esc(it.cap) + '</figcaption></figure>';
    }).join('');
    return '<section class="pf-sec" data-reveal>' + rail(s.no, s.label) +
      '<div><div class="pf-sh">' + head(s) + '</div><div class="pf-avatars">' + items + '</div></div></section>';
  };

  R.columns = function (s) {
    var L = s.left || {}, Rr = s.right || {};
    var li = function (arr) {
      return (arr || []).map(function (t) { return '<li><span>' + esc(t) + '</span></li>'; }).join('');
    };
    return '<section class="pf-sec" data-reveal>' + rail(s.no, s.label) +
      '<div><div class="pf-sh">' + head(s) + '</div>' +
      '<div class="pf-columns">' +
        '<div class="pf-col"><h4>' + esc(L.h) + '</h4><ul>' + li(L.items) + '</ul></div>' +
        '<div class="pf-col"><h4>' + esc(Rr.h) + '</h4><ul>' + li(Rr.items) + '</ul></div>' +
        (s.note2 ? '<p class="pf-columns__note">' + esc(s.note2) + '</p>' : '') +
      '</div></div></section>';
  };

  /* ---------------- KASPER 全幅出血 + 窄栏叙事 ---------------- */
  function kpBleed() {
    var host = $('[data-c="kpBleed"]');
    if (!host) return;
    var obs = (window.CONTENT && window.CONTENT[lang] && window.CONTENT[lang].workObs || {})[P0.slug] || '';
    var note = (EN[P0.slug] && EN[P0.slug].statementEn) ? EN[P0.slug].statementEn.split('.')[0] + '.' : '';
    host.innerHTML =
      '<figure class="kp-bleed">' +
        '<img class="kp-bleed__img" src="' + esc(P0.cover) + '" alt="' + esc(P0.coverAlt || '') + '" width="1536" height="957">' +
        '<span class="kp-bleed__veil" aria-hidden="true"></span>' +
        '<span class="kp-bleed__tag">' + esc(P0.en) + ' · ' + esc(P0.year) + '</span>' +
      '</figure>' +
      '<div class="kp-narrow">' +
        '<span class="kp-narrow__no">' + (lang === 'en' ? 'FIELD NOTE — ONE OBSERVATION' : '现场笔记 — 一句具体观察') + '</span>' +
        '<p class="kp-narrow__obs">' + esc(obs) + '</p>' +
        '<p class="kp-narrow__body">' + esc(note) + '</p>' +
        '<hr class="kp-narrow__rule">' +
      '</div>';
  }

  /* ---------------- 渲染整页 ---------------- */
  var current = null;   /* 当前渲染的 screens 集合，供弹窗使用 */

  function render() {
    var P = proj();
    T = UI[lang];
    root.setAttribute('data-theme', P.theme || 'culinary');

    /* 文档 */
    document.title = (lang === 'en' ? P.en + ' — KASPER® / DIGITAL STUDIO' : P.name + ' · ' + P.en + ' — KASPER® / DIGITAL STUDIO');
    var desc = $('meta[name="description"]');
    if (desc) desc.setAttribute('content', P.intro);
    var ogt = $('meta[property="og:title"]');
    if (ogt) ogt.setAttribute('content', (lang === 'en' ? P.en : P.name) + ' — KASPER® / DIGITAL STUDIO');
    var ogd = $('meta[property="og:description"]');
    if (ogd) ogd.setAttribute('content', P.intro);
    var ogi = $('meta[property="og:image"]');
    if (ogi) ogi.setAttribute('content', 'https://kasperkuai.github.io/' + P.cover);

    /* 头部 */
    var set = function (sel, v) { var el = $(sel); if (el) el.textContent = v || ''; };
    set('[data-c="counter"]', T.counter + P.index + ' / 0' + list.length);
    set('[data-c="kicker"]', P.kicker);
    set('[data-c="name"]', lang === 'en' ? (P.en || P.name) : P.name);
    set('[data-c="nameEn"]', lang === 'en' ? P.name : P.en);
    set('[data-c="intro"]', P.intro);
    set('[data-c="cat"]', (lang === 'en' ? (P.enCat || P.cat) : P.cat) + ' · ' + P.year);
    var ST = EN[P0.slug] || {};
    set('[data-c="statementEn"]', ST.statementEn || '');
    set('[data-c="statementZh"]', ST.statementZh || '');

    var facts = $('[data-c="facts"]');
    if (facts) {
      facts.innerHTML = (P.facts || []).map(function (r) {
        return '<div class="pf-facts__row"><dt class="micro">' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>';
      }).join('');
    }

    /* 正文章节 */
    var host = $('[data-c="sections"]');
    if (host) {
      host.innerHTML = (P.sections || []).map(function (s) {
        var fn = R[s.type];
        return fn ? fn(s) : '';
      }).join('');
    }

    /* 动效 reel */
    buildReel(P);

    /* 下一项 */
    var nextLink = $('[data-c="next"]');
    if (nextLink) nextLink.setAttribute('href', (window.BASE_PATH || '') + 'case.html?p=' + NEXT0.slug);
    var nextName = lang === 'en' && EN[NEXT0.slug] ? NEXT0.en : NEXT0.name;
    set('[data-c="next-name"]', nextName);
    var nc = $('[data-c="next-cover"]');
    if (nc) { nc.src = NEXT0.cover; nc.alt = NEXT0.coverAlt || ''; }

    /* UI 文案 */
    $$('[data-i]').forEach(function (el) {
      var key = el.getAttribute('data-i').replace(/^case\./, '');
      if (T[key] != null) el.textContent = T[key];
    });

    /* 语言按钮 */
    var on = $('.lang__on'), off = $('.lang__off');
    if (on) on.textContent = lang === 'zh' ? '中' : 'EN';
    if (off) off.textContent = lang === 'zh' ? 'EN' : '中';

    buildRail(P);
    bindScreens(P);
    bindDonut();
    bindNotes();
    bindCounters();
    bindBarFills();
    curIdx = -1;
    measure();
  }

  /* ---------------- 动效 reel ---------------- */
  var reel = {
    frames: [], i: 0, playing: true, timer: 0, inView: false
  };

  function buildReel(P) {
    var frames = [];
    /* 场景图打头 */
    frames.push({ src: P.cover, cap: (lang === 'en' ? 'Overview' : '项目概览') + ' · ' + P.en });
    (P.sections || []).forEach(function (s) {
      if (s.type === 'screens') {
        (s.items || []).forEach(function (it) {
          var m = metaOf(it.src);
          frames.push({ src: it.src, cap: (m ? (m[lang] || m.zh) : it.cap) });
        });
      }
    });
    (P.sections || []).forEach(function (s) {
      if (s.type === 'mock') frames.push({ src: s.src, cap: s.cap });
    });
    frames = frames.slice(0, 9);

    var host = $('[data-c="reelFrames"]');
    if (!host) return;
    host.innerHTML = frames.map(function (f, n) {
      var portrait = /\/screens\//.test(f.src);
      var imgs = '<img class="reel__bg" src="' + f.src + '" alt="" aria-hidden="true" ' + (n === 0 ? 'fetchpriority="high"' : 'loading="lazy"') + ' decoding="async">' +
        (portrait
          ? '<div class="reel__device"><img class="reel__fg" src="' + f.src + '" alt="' + esc(f.cap) + '" loading="lazy" decoding="async"></div>'
          : '<img class="reel__fg" src="' + f.src + '" alt="' + esc(f.cap) + '" ' + (n === 0 ? 'fetchpriority="high"' : 'loading="lazy"') + ' decoding="async">');
      return '<figure class="reel__frame' + (n === 0 ? ' is-on' : '') + (portrait ? ' is-portrait' : '') + '" data-rf="' + n + '">' + imgs + '</figure>';
    }).join('');

    var prog = $('[data-reel-prog]');
    if (prog) {
      prog.innerHTML = frames.map(function (_, n) {
        return '<i data-rp="' + n + '"><span></span></i>';
      }).join('');
    }
    var nEl = $('[data-reel-n]');
    if (nEl) nEl.textContent = ('0' + frames.length).slice(-2);

    reel.frames = frames;
    reel.i = 0;
    paintReel();
  }

  function paintReel() {
    var frames = $$('.reel__frame');
    frames.forEach(function (f, n) { f.classList.toggle('is-on', n === reel.i); });
    var cap = $('[data-reel-cap]');
    if (cap) cap.textContent = (reel.frames[reel.i] || {}).cap || '';
    var iEl = $('[data-reel-i]');
    if (iEl) iEl.textContent = ('0' + (reel.i + 1)).slice(-2);
    $$('[data-rp]').forEach(function (p, n) {
      p.classList.toggle('is-on', n === reel.i);
      p.classList.toggle('is-done', n < reel.i);
      var sp = p.querySelector('span');
      if (sp) sp.style.animationDuration = (reel.playing ? 3000 : 0) + 'ms';
    });
    var btn = $('[data-reel-toggle]');
    if (btn) btn.classList.toggle('is-paused', !reel.playing);
    var stage = $('[data-reel-stage]');
    if (stage) stage.classList.toggle('is-paused', !reel.playing);
  }

  function reelNext() {
    if (!reel.frames.length) return;
    reel.i = (reel.i + 1) % reel.frames.length;
    paintReel();
  }

  function reelStart() {
    if (reel.timer) clearInterval(reel.timer);
    if (!reel.playing || reduced) return;
    reel.timer = setInterval(reelNext, 3000);
  }

  function bindReel() {
    var btn = $('[data-reel-toggle]');
    if (btn) {
      btn.addEventListener('click', function () {
        reel.playing = !reel.playing;
        if (reel.playing) reelStart(); else if (reel.timer) { clearInterval(reel.timer); reel.timer = 0; }
        paintReel();
      });
    }
    var stage = $('[data-reel-stage]');
    if (stage) {
      stage.addEventListener('mouseenter', function () { if (reel.timer) { clearInterval(reel.timer); reel.timer = 0; } });
      stage.addEventListener('mouseleave', function () { if (reel.playing) reelStart(); });
    }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (en) {
        en.forEach(function (e) {
          reel.inView = e.isIntersecting;
          if (e.isIntersecting) { if (reel.playing) reelStart(); }
          else if (reel.timer) { clearInterval(reel.timer); reel.timer = 0; }
        });
      }, { threshold: 0.15 });
      var s = $('[data-reel-stage]');
      if (s) io.observe(s);
    } else {
      reelStart();
    }
  }

  /* ---------------- 界面放大弹窗 ---------------- */
  var lb = {
    items: [], i: 0, open: false, lastFocus: null
  };

  function collectScreens(P) {
    var out = [];
    (P.sections || []).forEach(function (s) {
      if (s.type === 'screens') {
        (s.items || []).forEach(function (it) {
          var m = metaOf(it.src);
          if (m) out.push({ src: it.src, cap: it.cap, meta: m });
        });
      }
    });
    return out;
  }

  function bindScreens(P) {
    lb.items = collectScreens(P);
    lb.i = 0;
    var figs = $$('.pf-screen.is-live');
    figs.forEach(function (fig) {
      var n = parseInt(fig.getAttribute('data-screen'), 10);
      /* 用 src 在 lb.items 中定位，避免章节索引错位 */
      var src = fig.querySelector('img') ? fig.querySelector('img').getAttribute('src') : '';
      var at = -1;
      for (var q = 0; q < lb.items.length; q++) if (lb.items[q].src === src) { at = q; break; }
      if (at < 0) at = n;
      fig.addEventListener('click', function () { openLb(at); });
      fig.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLb(at); }
      });
    });
  }

  function openLb(at) {
    if (!lb.items.length) return;
    lb.i = (at + lb.items.length) % lb.items.length;
    lb.open = true;
    lb.lastFocus = doc.activeElement;
    paintLb();
    var el = $('[data-lb]');
    if (el) { el.classList.add('is-open'); el.setAttribute('aria-hidden', 'false'); }
    doc.documentElement.style.overflow = 'hidden';
    var close = $('.lb__close');
    if (close) close.focus({ preventScroll: true });
  }

  function closeLb() {
    lb.open = false;
    var el = $('[data-lb]');
    if (el) { el.classList.remove('is-open'); el.setAttribute('aria-hidden', 'true'); }
    doc.documentElement.style.overflow = '';
    if (lb.lastFocus && lb.lastFocus.focus) lb.lastFocus.focus({ preventScroll: true });
  }

  function paintLb() {
    var it = lb.items[lb.i];
    if (!it) return;
    var m = it.meta;
    var img = $('[data-lb-img]');
    if (img) { img.src = it.src; img.alt = m[lang] || m.zh; }
    var ti = $('[data-lb-title]');
    if (ti) ti.textContent = m[lang] || m.zh;
    var de = $('[data-lb-desc]');
    if (de) de.textContent = (lang === 'en' ? m.enD : m.zhD) || '';
    var ix = $('[data-lb-idx]');
    if (ix) ix.textContent = (lang === 'en' ? 'Screen ' : '界面 ') + ('0' + (lb.i + 1)).slice(-2);
    var ct = $('[data-lb-count]');
    if (ct) ct.textContent = (lb.i + 1) + ' / ' + lb.items.length;
    var tags = $('[data-lb-tags]');
    if (tags) {
      var tt = (lang === 'en' && m.tagsEn ? m.tagsEn : m.tags) || [];
      tags.innerHTML = tt.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    }
    /* 弹窗里重挂一次入场动画 */
    var fig = $('.lb__fig');
    if (fig) { fig.classList.remove('is-in'); void fig.offsetWidth; fig.classList.add('is-in'); }
  }

  function bindLb() {
    $$('[data-lb-close]').forEach(function (b) { b.addEventListener('click', closeLb); });
    var prev = $('[data-lb-prev]'), next = $('[data-lb-next]');
    if (prev) prev.addEventListener('click', function () { if (lb.open) { lb.i = (lb.i - 1 + lb.items.length) % lb.items.length; paintLb(); } });
    if (next) next.addEventListener('click', function () { if (lb.open) { lb.i = (lb.i + 1) % lb.items.length; paintLb(); } });
    doc.addEventListener('keydown', function (e) {
      if (!lb.open) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowLeft') { lb.i = (lb.i - 1 + lb.items.length) % lb.items.length; paintLb(); }
      if (e.key === 'ArrowRight') { lb.i = (lb.i + 1) % lb.items.length; paintLb(); }
    });
  }

  /* ---------------- 环形图联动 ---------------- */
  function bindDonut() {
    $$('[data-donut]').forEach(function (box) {
      var segs = $$('.pf-ring__seg', box);
      var legs = $$('.pf-legend li', box);
      var vEl = $('[data-donut-v]', box);
      var lEl = $('[data-donut-l]', box);
      if (!segs.length) return;
      function hi(n) {
        segs.forEach(function (s, q) { s.classList.toggle('is-hi', q === n); });
        legs.forEach(function (l, q) { l.classList.toggle('is-hi', q === n); });
        var leg = legs[n];
        if (!leg) return;
        var val = leg.querySelector('b');
        var lab = leg.querySelector('span');
        if (vEl) vEl.textContent = val ? val.textContent : '';
        if (lEl) lEl.textContent = lab ? lab.textContent : '';
      }
      legs.forEach(function (l, n) {
        l.addEventListener('mouseenter', function () { hi(n); });
        l.addEventListener('focus', function () { hi(n); });
      });
      box.addEventListener('mouseleave', function () {
        var top = 0;
        legs.forEach(function (l, n) {
          var b = l.querySelector('b');
          var v = b ? parseFloat(b.textContent) : 0;
          var bt = legs[top] && legs[top].querySelector('b');
          if (v > (bt ? parseFloat(bt.textContent) : 0)) top = n;
        });
        hi(top);
      });
    });
  }

  /* ---------------- 洞察便签翻转 ---------------- */
  function bindNotes() {
    var cards = $$('[data-note3d]');
    function flip(card) {
      var on = !card.classList.contains('is-flip');
      if (on) {
        cards.forEach(function (o) {
          if (o !== card) { o.classList.remove('is-flip'); o.setAttribute('aria-pressed', 'false'); }
        });
      }
      card.classList.toggle('is-flip', on);
      card.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    cards.forEach(function (c) {
      c.addEventListener('click', function () { flip(c); });
      c.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(c); }
      });
    });
  }

  /* ---------------- 数字滚动 / 条形生长 ---------------- */
  function bindCounters() {
    if (!('IntersectionObserver' in window)) {
      $$('[data-num]').forEach(function (el) { countUp(el, parseFloat(el.getAttribute('data-num')), el.getAttribute('data-dec') === '1'); });
      $$('[data-cnt]').forEach(function (el) { el.textContent = el.getAttribute('data-cnt'); });
      return;
    }
    var io = new IntersectionObserver(function (ens) {
      ens.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        if (el.hasAttribute('data-num')) {
          countUp(el, parseFloat(el.getAttribute('data-num')), el.getAttribute('data-dec') === '1');
        } else if (el.hasAttribute('data-cnt')) {
          countUp(el, parseFloat(el.getAttribute('data-cnt')), false);
        }
        io.unobserve(el);
      });
    }, { threshold: 0.5 });
    $$('[data-num], [data-cnt]').forEach(function (el) { io.observe(el); });
  }

  function bindBarFills() {
    if (!('IntersectionObserver' in window)) {
      $$('.pf-bars').forEach(function (b) { b.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (ens) {
      ens.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.25 });
    $$('.pf-bars').forEach(function (b) { io.observe(b); });
  }

  /* ---------------- 左侧刻度 + 状态栏 ---------------- */
  var RAIL = [];

  function buildRail(P) {
    var items = [{ id: 'sec-overview', no: '00', name: lang === 'en' ? 'Overview' : '概览' },
                 { id: 'sec-reel', no: '01', name: lang === 'en' ? 'Motion' : '动效' }];
    (P.sections || []).forEach(function (s, n) {
      if (!s.title) return;
      items.push({
        id: 'sec-' + n,
        no: ('0' + (n + 2)).slice(-2),
        name: s.title.length > 14 ? s.title.slice(0, 13) + '…' : s.title
      });
    });
    RAIL = items;
    var railEl = $('[data-rail]');
    if (railEl) {
      railEl.innerHTML = items.map(function (it) {
        return '<a class="rail__i" href="#' + it.id + '" data-rail-link="' + it.id + '" aria-label="' + esc(it.name) + '">' +
          '<i></i><span>' + esc(it.no) + '</span></a>';
      }).join('');
    }
    /* 给章节补 id */
    $$('[data-c="sections"] > section').forEach(function (sec, n) {
      if (!sec.id) sec.id = 'sec-' + n;
    });
  }

  var curIdx = -1;
  function measure() {
    if (!RAIL.length) return;
    var probe = window.innerHeight * 0.38;
    var at = 0;
    for (var n = 0; n < RAIL.length; n++) {
      var el = doc.getElementById(RAIL[n].id);
      if (!el) continue;
      if (el.getBoundingClientRect().top <= probe) at = n;
      else break;
    }
    if (at === curIdx) return;
    curIdx = at;
    var noEl = $('[data-now-no]'), nameEl = $('[data-now-name]');
    if (noEl) noEl.textContent = RAIL[at].no;
    if (nameEl) nameEl.textContent = RAIL[at].name;
    $$('[data-rail-link]').forEach(function (a) {
      a.classList.toggle('is-on', a.getAttribute('data-rail-link') === RAIL[at].id);
    });
  }

  /* ---------------- 滚动 / 语言 ---------------- */
  var tick = false;
  window.addEventListener('scroll', function () {
    if (tick) return;
    tick = true;
    requestAnimationFrame(function () { tick = false; measure(); });
  }, { passive: true });

  window.addEventListener('resize', function () { measure(); });

  /* ---------------- 启动 ---------------- */
  doc.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
  doc.documentElement.classList.toggle('lang-en', lang === 'en');
  doc.documentElement.setAttribute('data-lang', lang);

  bindLb();
  kpBleed();
  bindReel();
  render();
})();
