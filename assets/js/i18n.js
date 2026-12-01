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

  var root = document.documentElement;
  /* Static dual-path: language is decided by the HTML path, not by JS state.
     /        → window.YK_LANG = 'en'  (default)
     /zh/     → window.YK_LANG = 'zh'
     localStorage is still written so a future redirector can honour it. */
  var lang = (window.YK_LANG === 'zh') ? 'zh' : 'en';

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
    { id: 'hero',        no: '00' },
    { id: 'work',        no: '01' },
    { id: 'philosophy',  no: '02' },
    { id: 'practice',    no: '03' },
    { id: 'process',     no: '04' },
    { id: 'research',    no: '05' },
    { id: 'timeline',    no: '06' },
    { id: 'honors',      no: '07' },
    { id: 'experiments', no: '08' },
    { id: 'about',       no: '09' },
    { id: 'contact',     no: '10' }
  ];
  window.YK_SECTIONS = SECTIONS;

  function secLabel(id, d) {
    if (id === 'hero') return d.hero.eyebrow.split('/')[0].trim();
    if (id === 'philosophy') return 'Philosophy';
    if (id === 'process') return 'Process';
    if (id === 'experiments') return 'Experiments';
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
      var obs = (d.workObs || {})[w.slug] || '';
      var ph = (w.phones || []).map(function (src) {
        return '<img src="' + esc(src) + '" alt="" width="804" height="1748" loading="lazy" decoding="async">';
      }).join('');
      var base = window.BASE_PATH || '';
      return '<a class="kpw kp-stitch" href="' + base + 'case.html?p=' + esc(w.slug) + '" data-cursor="view" data-theme="' + esc(w.theme) + '" data-reveal="img" style="--d:' + (i * 90) + 'ms">' +
        '<div class="kpw__media">' +
          '<img src="' + esc(w.cover) + '" alt="' + esc(w.alt) + '" width="1536" height="957" loading="lazy" decoding="async">' +
          '<span class="kpw__no">0' + (i + 1) + ' / ' + esc(w.year) + '</span>' +
          '<span class="kpw__creed">' + esc(obs) + '</span>' +
          '<span class="kp-notches" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' +
          (ph ? '<span class="wcard__phones">' + ph + '</span>' : '') +
        '</div>' +
        '<div class="kpw__cap">' +
          '<span class="kp-tag">' + esc(w.tag) + '</span>' +
          '<span class="kpw__name">' + esc(w.name) + '</span>' +
          '<span class="kpw__go">' + (lang === 'en' ? 'VIEW PROJECT' : '查看项目') +
            ' <svg width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M3 11L11 3M5 3h6v6" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' +
          '<span class="kpw__meta"><span>' + esc(w.en) + '</span><span>' + esc(w.meta) + '</span></span>' +
        '</div></a>';
    }).join('');
  };

  /* KASPER® brand additions */
  var SKETCH = [
    '<path d="M4 92h112M18 78c0-26 10-48 26-62M96 16c16 14 26 36 26 62"/>',
    '<path d="M4 92h112M14 26h36v56H14zM74 26h32v22H74zM74 60h32v22H74z"/>',
    '<path d="M4 92h112M20 78V34l22-14 22 14v44M78 78V46h22v32"/>',
    '<path d="M4 92h112M16 30h88v48H16zM16 46h88M42 30v48M76 30v48"/>'
  ];
  R.process = function (d) {
    return (d.process || []).map(function (p, i) {
      return '<article class="kp-belt__card" data-reveal style="--d:' + (i * 90) + 'ms">' +
        '<svg class="kp-belt__sketch" viewBox="0 0 120 100" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true">' + (SKETCH[i] || SKETCH[0]) + '</svg>' +
        '<span class="kp-belt__no">' + esc(p.no) + ' / ' + esc(p.en) + '</span>' +
        '<h3>' + esc(p.title) + '</h3><p>' + esc(p.desc) + '</p>' +
        '<span class="kp-belt__creed">' + esc(p.note) + '</span></article>';
    }).join('');
  };

  R.exps = function (d) {
    return (d.exps || []).map(function (x, i) {
      return '<article class="kp-exp" data-reveal style="--d:' + (i * 80) + 'ms">' +
        '<div class="kp-exp__media"><img src="' + esc(x.img) + '" alt="" width="1536" height="957" loading="lazy" decoding="async"></div>' +
        '<span class="micro"><i class="kp-exp__mark" aria-hidden="true"></i>' + esc(x.k) + '</span>' +
        '<h3>' + esc(x.d) + '</h3></article>';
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
          var href = col.href || '#';
          return '<a class="link" href="' + esc(href) + '"' + (col.href ? ' download' : '') +
            (col.href && /^https?:/.test(col.href) ? ' rel="noopener noreferrer"' : '') + '>' + esc(l) + '</a>';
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
      ? 'KASPER® / DIGITAL STUDIO — 设计可见之外'
      : 'KASPER® / DIGITAL STUDIO — Designing Beyond the Visible';
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', lang === 'zh'
      ? '以设计为起点，以技术为媒介，探索人与数字世界之间的新型体验。'
      : 'An interdisciplinary creative practice exploring the intersection of design, technology and human experience.');

    var link = $('[data-lang-link]');
    if (link) {
      link.href = window.YK_LANG === 'zh' ? window.YK_OTHER : window.YK_OTHER;
      link.setAttribute('aria-label', d.ui.langTitle);
      link.setAttribute('title', d.ui.langTitle);
      link.textContent = lang === 'zh' ? 'EN' : '中文';
    }

    /* 换语言后不要让内容停在未入场状态 */
    $$('[data-reveal]').forEach(function (el) { el.classList.add('is-in'); });

    document.dispatchEvent(new CustomEvent('yk:render', { detail: { lang: lang } }));
  }

  window.YK = { apply: apply, get lang() { return lang; } };

  /* Static paths: no JS toggling. The <a data-lang-link> navigates to /zh/ or /. */
  apply(lang);
})();
