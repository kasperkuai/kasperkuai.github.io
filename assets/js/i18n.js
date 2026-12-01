/* =========================================================
   内容渲染 + 中英切换
   - CONTENT[lang] 是唯一数据源，两棵树同构
   - data-i="path"        → 写入 textContent
   - data-render="name"   → 调用对应渲染器
   每次渲染后派发 yk:render，供交互层重新绑定
   ========================================================= */
(function () {
  'use strict';

  var C = window.CONTENT;
  if (!C) return;

  var KEY = 'yk.lang';
  var root = document.documentElement;
  var lang = 'zh';
  try {
    var saved = localStorage.getItem(KEY);
    if (saved === 'en' || saved === 'zh') lang = saved;
  } catch (e) {}

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function pick(obj, path) {
    var parts = String(path).split('.'), cur = obj;
    for (var i = 0; i < parts.length; i++) {
      if (cur == null) return '';
      cur = cur[parts[i]];
    }
    return cur == null ? '' : cur;
  }

  /* ---------------- 章节索引（顶部状态栏 / 左侧进度 / 页脚计数） ---------------- */
  var SECTIONS = [
    { id: 'hero',       no: '00' },
    { id: 'work',       no: '01' },
    { id: 'practice',   no: '02' },
    { id: 'experience', no: '03' },
    { id: 'research',   no: '04' },
    { id: 'timeline',   no: '05' },
    { id: 'honors',     no: '06' },
    { id: 'about',      no: '07' },
    { id: 'contact',    no: '08' }
  ];
  window.YK_SECTIONS = SECTIONS;

  function secLabel(id, d) {
    if (id === 'hero') return d.hero.eyebrow.split('/')[0].trim();
    var s = d.sections[id];
    return s ? s.label : '';
  }

  /* ---------------- 渲染器 ---------------- */
  var R = {};

  R.nav = function (d) {
    return d.nav.map(function (n) {
      return '<a href="#' + n.id + '" data-anchor>' + esc(n.label) + '</a>';
    }).join('');
  };

  R.menu = function (d) {
    return d.nav.map(function (n, i) {
      return '<a class="menu__link" href="#' + n.id + '" data-anchor>' + esc(n.label) +
        '<span>0' + (i + 1) + ' / ' + esc(n.short) + '</span></a>';
    }).join('') +
      '<a class="menu__link" href="mailto:' + esc(C.meta.email) + '">' + esc(C.meta.email) +
      '<span>@</span></a>';
  };

  R.facts = function (d) {
    return d.hero.facts.map(function (f, i) {
      var num = /^\d+$/.test(f.v) ? '<span data-count="' + parseInt(f.v, 10) + '" data-pad="' + (f.v.length > 1 ? 2 : 0) + '">' + esc(f.v) + '</span>' : esc(f.v);
      return '<div class="fact" data-reveal style="--d:' + (i * 70) + 'ms">' +
        '<dt class="fact__num">' + num + '</dt>' +
        '<dd class="fact__label micro">' + esc(f.l) + '</dd></div>';
    }).join('');
  };

  R.work = function (d) {
    return d.work.map(function (w, i) {
      var ph = (w.phones || []).map(function (src) {
        return '<img src="' + esc(src) + '" alt="" width="804" height="1748" loading="lazy" decoding="async">';
      }).join('');
      return '<a class="wcard" href="case.html?p=' + esc(w.slug) + '" data-cursor="view" data-theme="' + esc(w.theme) + '" data-reveal="img" style="--d:' + (i * 90) + 'ms">' +
        '<div class="wcard__media">' +
          '<img class="wcard__scene" src="' + esc(w.cover) + '" alt="' + esc(w.alt) + '" width="1536" height="957" loading="lazy" decoding="async">' +
          '<span class="wcard__tag">' + esc(w.tag) + '</span>' +
          '<span class="wcard__idx">' + esc(w.year) + '</span>' +
          '<span class="wcard__motion"><i aria-hidden="true"></i>' +
            (lang === 'en' ? 'Motion reel' : '动效演示') + '</span>' +
          (ph ? '<span class="wcard__phones">' + ph + '</span>' : '') +
        '</div>' +
        '<div class="wcard__cap">' +
          '<div class="wcard__row"><span class="wcard__name">' + esc(w.name) + '</span>' +
          '<span class="wcard__go"><svg width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M3 11L11 3M5 3h6v6" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div>' +
          '<span class="wcard__en">' + esc(w.en) + '</span>' +
          '<span class="wcard__meta">' + esc(w.meta) + '</span>' +
        '</div></a>';
    }).join('');
  };

  R.practice = function (d) {
    return d.practice.map(function (p, i) {
      var pts = p.points.map(function (t) { return '<li><span>' + esc(t) + '</span></li>'; }).join('');
      return '<article class="prac__card" data-flip data-reveal style="--d:' + (i * 80) + 'ms">' +
        '<div class="prac__inner">' +
          '<div class="prac__face prac__face--front">' +
            '<span class="prac__no">' + esc(p.no) + '</span>' +
            '<span class="prac__tag">' + esc(p.tag) + '</span>' +
            '<span class="prac__pat" aria-hidden="true"></span>' +
            '<div class="prac__mid">' +
              '<h3 class="prac__title">' + esc(p.title) + '</h3>' +
              '<span class="prac__en">' + esc(p.en) + '</span>' +
              '<p class="prac__desc">' + esc(p.desc) + '</p>' +
            '</div>' +
            '<span class="prac__cue" aria-hidden="true">' +
              '<svg width="13" height="13" viewBox="0 0 14 14" fill="none"><path d="M2 7a5 5 0 1 1 1.6 3.7M2 11V7h4" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
            '</span>' +
          '</div>' +
          '<div class="prac__face prac__face--back">' +
            '<span class="prac__no">' + esc(p.no) + '</span>' +
            '<p class="prac__back">' + esc(p.back) + '</p>' +
            '<ul class="prac__points">' + pts + '</ul>' +
            '<span class="prac__cue" aria-hidden="true">×</span>' +
          '</div>' +
        '</div></article>';
    }).join('');
  };

  R.experience = function (d) {
    return d.experience.map(function (e, i) {
      var tags = e.tags.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
      var link = e.href
        ? '<a class="exp__go" href="' + esc(e.href) + '" aria-label="' + esc(e.title) + '"><svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M3 11L11 3M5 3h6v6" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg></a>'
        : '<span class="exp__go exp__go--off" aria-hidden="true"></span>';
      return '<article class="exp__row" data-reveal style="--d:' + (i * 60) + 'ms">' +
        '<span class="exp__year">' + esc(e.year) + '</span>' +
        '<div class="exp__body">' +
          '<div class="exp__head"><h3 class="exp__title">' + esc(e.title) + '</h3>' +
          '<span class="exp__kind">' + esc(e.kind) + '</span></div>' +
          '<span class="exp__role">' + esc(e.role) + '</span>' +
          '<p class="exp__desc">' + esc(e.desc) + '</p>' +
          '<ul class="exp__tags">' + tags + '</ul>' +
        '</div>' + link + '</article>';
    }).join('');
  };

  R.research = function (d) {
    return d.research.map(function (r, i) {
      var m = r.metrics.map(function (x) {
        return '<div><dt>' + esc(x.k) + '</dt><dd class="micro">' + esc(x.v) + '</dd></div>';
      }).join('');
      return '<article class="res__item" data-reveal style="--d:' + (i * 110) + 'ms">' +
        '<div class="res__top"><span class="res__period">' + esc(r.period) + '</span>' +
        '<span class="res__status"><i></i>' + esc(r.status) + '</span></div>' +
        '<span class="res__type">' + esc(r.type) + '</span>' +
        '<h3 class="res__title">' + esc(r.title) + '</h3>' +
        '<p class="res__desc">' + esc(r.desc) + '</p>' +
        '<dl class="res__metrics">' + m + '</dl>' +
        '<span class="res__role micro">' + esc(r.role) + '</span>' +
        '</article>';
    }).join('');
  };

  R.timeline = function (d) {
    var n = d.timeline.length;
    return d.timeline.map(function (t, i) {
      return '<article class="tl__frame" data-idx="' + i + '">' +
        '<div class="tl__frame-in">' +
          '<span class="tl__frame-no">' + (i + 1 < 10 ? '0' : '') + (i + 1) + ' / ' + (n < 10 ? '0' : '') + n + '</span>' +
          '<span class="tl__frame-date">' + esc(t.date) + '</span>' +
          '<h3 class="tl__frame-title">' + esc(t.title) + '</h3>' +
          '<p class="tl__frame-desc">' + esc(t.desc) + '</p>' +
          '<span class="tl__frame-tag">' + esc(t.tag) + '</span>' +
        '</div></article>';
    }).join('');
  };

  var MARKS = {
    circle: '<circle cx="10" cy="10" r="7"/><path d="M10 3v14"/>',
    square: '<rect x="4" y="4" width="12" height="12"/><rect x="8" y="8" width="4" height="4"/>',
    arc: '<path d="M3 15c0-6 5-11 14-12"/><path d="M3 15h14"/>',
    tri: '<path d="M10 3l7 14H3z"/>',
    lines: '<path d="M3 6h14M3 10h9M3 14h14"/>',
    hex: '<path d="M10 2l7 4v8l-7 4-7-4V6z"/>',
    plus: '<circle cx="10" cy="10" r="7"/><path d="M10 6v8M6 10h8"/>',
    diamond: '<path d="M10 3l7 7-7 7-7-7z"/><path d="M10 7l3 3-3 3-3-3z"/>'
  };

  R.honors = function (d) {
    function row(h, hid) {
      return '<span class="client"' + (hid ? ' aria-hidden="true"' : '') + '>' +
        '<svg class="client__mark" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">' +
        (MARKS[h.mark] || MARKS.circle) + '</svg>' +
        '<span class="client__name">' + esc(h.name) + '</span>' +
        '<span class="client__kind">' + esc(h.kind) + '</span></span>';
    }
    var once = d.honors.map(function (h) { return row(h, false); }).join('');
    var twice = d.honors.map(function (h) { return row(h, true); }).join('');
    return once + twice;
  };

  R.caps = function (d) {
    return d.about.caps.map(function (c, i) {
      return '<div class="cap" data-reveal style="--d:' + (i * 70) + 'ms">' +
        '<span class="cap__idx">' + esc(c.no) + '</span>' +
        '<span class="cap__name">' + esc(c.name) + '</span>' +
        '<span class="cap__desc">' + esc(c.desc) + '</span>' +
        '<span class="cap__tag">' + esc(c.tag) + '</span></div>';
    }).join('');
  };

  R.contactCols = function (d) {
    return d.contact.cols.map(function (col, i) {
      var body;
      if (col.links) {
        body = col.links.map(function (l) {
          return '<a class="link" href="#">' + esc(l) + '</a>';
        }).join('');
      } else {
        body = '<span class="contact__val">' + esc(col.v) + '</span>' +
               '<span class="micro">' + esc(col.sub) + '</span>';
      }
      return '<div class="contact__col" data-reveal style="--d:' + (i * 60) + 'ms">' +
        '<span class="micro">' + esc(col.h) + '</span>' + body + '</div>';
    }).join('') +
      '<div class="contact__col" data-reveal style="--d:180ms">' +
        '<span class="micro">' + (lang === 'zh' ? '本地时间' : 'Local time') + '</span>' +
        '<span class="micro contact__val contact__val--mono" data-clock>--:--</span>' +
        '<a class="link" href="#top" data-anchor>' + (lang === 'zh' ? '回到顶部 ↑' : 'Back to top ↑') + '</a>' +
      '</div>';
  };

  /* ---------------- 左侧进度刻度 ---------------- */
  function renderRail(d) {
    var rail = $('[data-rail]');
    if (!rail) return;
    rail.innerHTML = SECTIONS.map(function (s) {
      return '<a class="rail__i" href="#' + s.id + '" data-rail-link="' + s.id + '" aria-label="' + esc(secLabel(s.id, d)) + '">' +
        '<i></i><span>' + esc(s.no) + '</span></a>';
    }).join('');
  }

  /* ---------------- 应用一门语言 ---------------- */
  function apply(next) {
    lang = next;
    var d = C[lang];
    root.lang = lang === 'en' ? 'en' : 'zh-CN';
    root.classList.toggle('lang-en', lang === 'en');
    root.setAttribute('data-lang', lang);
    try { localStorage.setItem(KEY, lang); } catch (e) {}

    /* 纯文本 */
    $$('[data-i]').forEach(function (el) {
      var v = pick(d, el.getAttribute('data-i'));
      if (typeof v === 'string' && v) el.textContent = v;
    });

    /* 结构化区块 */
    $$('[data-render]').forEach(function (host) {
      var fn = R[host.getAttribute('data-render')];
      if (fn) host.innerHTML = fn(d);
    });

    renderRail(d);

    /* 标题 / 描述 / 语言按钮 */
    document.title = lang === 'zh'
      ? '蒯义泉 · 产品与交互设计 — 作品集'
      : 'Yiquan Kuai · Product & Interaction Design';
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', lang === 'zh'
      ? '蒯义泉，产品与交互设计。服装设计出身，做数字产品。三个完整项目的调研、取舍与结果。'
      : 'Yiquan Kuai — product and interaction designer. Trained in fashion, building digital products. Three projects, two independent studies, one timeline.');

    var btn = $('[data-lang-btn]');
    if (btn) {
      btn.setAttribute('aria-label', d.ui.langTitle);
      btn.setAttribute('title', d.ui.langTitle);
    }
    var lbl = $('.lang__on');
    if (lbl) lbl.textContent = lang === 'zh' ? '中' : 'EN';
    var lbl2 = $('.lang__off');
    if (lbl2) lbl2.textContent = lang === 'zh' ? 'EN' : '中';

    /* 换语言后不要让内容停在未入场状态 */
    $$('[data-reveal]').forEach(function (el) { el.classList.add('is-in'); });

    document.dispatchEvent(new CustomEvent('yk:render', { detail: { lang: lang } }));
  }

  window.YK = { apply: apply, get lang() { return lang; } };

  /* ---------------- 语言按钮 ---------------- */
  document.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('[data-lang-btn]') : null;
    if (!btn) return;
    apply(lang === 'zh' ? 'en' : 'zh');
  });

  apply(lang);
})();
