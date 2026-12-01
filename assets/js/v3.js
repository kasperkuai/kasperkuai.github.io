/* =========================================================
   交互层 v3：顶部状态栏 / 左侧刻度进度 / 翻转卡片 / 胶片时间线
   语言切换后由 yk:render 触发重新绑定，状态不丢。
   ========================================================= */
(function () {
  'use strict';

  var doc = document;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var lerp = function (a, b, n) { return a + (b - a) * n; };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var noHover = window.matchMedia('(hover: none)').matches;

  var SEC = window.YK_SECTIONS || [];
  var lastLang = null;

  function label(id) {
    var C = window.CONTENT, lang = (window.YK && window.YK.lang) || 'zh';
    var d = C[lang];
    if (id === 'hero') return { no: '00', name: d.nav.length ? (lang === 'zh' ? '索引' : 'Index') : 'Index' };
    var s = d.sections[id];
    return { no: (s && s.no) || '', name: (s && s.label) || '' };
  }

  /* ============ 1. 顶部状态栏 + 左侧刻度 ============ */
  var barNo = $('[data-now-no]');
  var barName = $('[data-now-name]');
  var ftrNow = $('[data-ftr-now]');
  var rail = $('[data-rail]');
  var railLinks = [];
  var current = -1;

  function setCurrent(idx) {
    if (idx === current) return;
    current = idx;
    var id = SEC[idx] && SEC[idx].id;
    if (!id) return;
    var l = label(id);
    if (barNo) barNo.textContent = l.no;
    if (barName) barName.textContent = l.name;
    if (ftrNow) ftrNow.textContent = l.no + ' / 0' + (SEC.length - 1);

    railLinks.forEach(function (a) {
      a.classList.toggle('is-on', a.getAttribute('data-rail-link') === id);
    });
    if (rail) rail.setAttribute('data-active', id);

    doc.dispatchEvent(new CustomEvent('yk:section', { detail: { id: id, index: idx } }));
  }

  function measure() {
    var probe = window.innerHeight * 0.42;
    var idx = 0;
    for (var i = 0; i < SEC.length; i++) {
      var el = doc.getElementById(SEC[i].id);
      if (!el) continue;
      var r = el.getBoundingClientRect();
      if (r.top <= probe) idx = i;
      else break;
    }
    setCurrent(idx);
  }

  function bindRail() {
    railLinks = $$('[data-rail-link]');
    railLinks.forEach(function (a) {
      a.addEventListener('click', function () {
        /* 让 anchor 走 site.js 的平滑滚动，这里只负责视觉反馈 */
        a.classList.add('is-hit');
        window.setTimeout(function () { a.classList.remove('is-hit'); }, 460);
      });
    });
  }

  /* ============ 2. 翻转卡片 ============ */
  function bindFlip() {
    var cards = $$('[data-flip]');
    cards.forEach(function (card) {
      card.setAttribute('tabindex', '0');
      card.setAttribute('role', 'button');
      card.setAttribute('aria-pressed', card.classList.contains('is-flip') ? 'true' : 'false');

      function toggle() {
        var on = !card.classList.contains('is-flip');
        /* 一次只翻一张，避免整排都在转 */
        if (on) {
          cards.forEach(function (o) {
            if (o !== card && o.classList.contains('is-flip')) {
              o.classList.remove('is-flip');
              o.setAttribute('aria-pressed', 'false');
            }
          });
        }
        card.classList.toggle('is-flip', on);
        card.setAttribute('aria-pressed', on ? 'true' : 'false');
      }

      card.addEventListener('click', toggle);
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
      });
    });
  }

  /* ============ 3. 胶片时间线 ============ */
  var tlStage = $('[data-tl-stage]');
  var tlFilm = $('[data-tl-film]');
  var tlDate = $('[data-tl-date]');
  var tlCount = $('[data-tl-count]');
  var tlFrames = [];
  var tlState = { p: 0, target: 0, active: false, raf: 0 };

  function tlMeasure() {
    if (!tlStage || !tlFilm) return;
    tlFrames = $$('.tl__frame', tlFilm);
    var n = tlFrames.length || 1;
    var vw = window.innerWidth;
    var frameW = tlFrames[0] ? tlFrames[0].offsetWidth : 400;
    var gap = parseFloat(getComputedStyle(tlFilm).columnGap || getComputedStyle(tlFilm).gap || 24) || 24;
    var total = n * frameW + (n - 1) * gap;
    var travel = Math.max(0, total - vw + vw * 0.16);
    tlState.travel = travel;
    tlState.n = n;

    /* 阶段高度跟着内容走：看得越久，滚得越长 */
    var vh = window.innerHeight;
    tlStage.style.height = (vh + travel * 0.92) + 'px';
  }

  function tlProgress() {
    if (!tlStage) return 0;
    var r = tlStage.getBoundingClientRect();
    var vh = window.innerHeight;
    var span = r.height - vh;
    if (span <= 0) return 0;
    return clamp(-r.top / span, 0, 1);
  }

  function tlPaint() {
    tlState.raf = 0;
    if (!tlFilm) return;
    var p = tlState.p;
    var travel = tlState.travel || 0;
    tlFilm.style.transform = 'translate3d(' + (-p * travel).toFixed(1) + 'px,0,0)';

    var vw = window.innerWidth;
    var mid = vw / 2;
    tlFrames.forEach(function (f) {
      var r = f.getBoundingClientRect();
      var d = (r.left + r.width / 2 - mid) / vw;
      d = clamp(d, -1.4, 1.4);
      f.style.setProperty('--ry', (d * -7).toFixed(2) + 'deg');
      f.style.setProperty('--tz', (-Math.abs(d) * 90).toFixed(1) + 'px');
      f.style.setProperty('--o', (1 - Math.min(0.55, Math.abs(d) * 0.75)).toFixed(3));
      f.classList.toggle('is-center', Math.abs(d) < 0.18);
    });

    var n = tlState.n || 1;
    var idx = Math.round(p * (n - 1));
    var cur = tlFrames[idx];
    if (cur) {
      var dateEl = cur.querySelector('.tl__frame-date');
      if (dateEl && tlDate) tlDate.textContent = dateEl.textContent;
    }
    if (tlCount) tlCount.textContent = ('0' + Math.min(n, idx + 1)).slice(-2) + ' / ' + ('0' + n).slice(-2);
  }

  function tlStep() {
    tlState.p = lerp(tlState.p, tlState.target, reduced ? 1 : 0.16);
    tlPaint();
    if (Math.abs(tlState.target - tlState.p) > 0.0008) {
      tlState.raf = requestAnimationFrame(tlStep);
    } else {
      tlState.p = tlState.target;
      tlPaint();
      tlState.raf = 0;
    }
  }

  function tlWake() {
    tlState.target = tlProgress();
    if (!tlState.raf) tlState.raf = requestAnimationFrame(tlStep);
  }

  /* ============ 4. 首屏名字随滚动轻微后退 ============ */
  var hvName = $('.hv__name');
  var hvLead = $('.hv__lead');

  function heroPaint() {
    if (reduced) return;
    var y = window.scrollY || 0;
    var vh = window.innerHeight || 1;
    var p = clamp(y / (vh * 0.9), 0, 1);
    if (hvName) hvName.style.transform = 'translate3d(0,' + (p * -26).toFixed(1) + 'px,0) scale(' + (1 - p * 0.045).toFixed(4) + ')';
    if (hvLead) hvLead.style.opacity = String(1 - p * 0.75);
  }

  /* ============ 5. 滚动总调度 ============ */
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      measure();
      tlWake();
      heroPaint();
    });
  }

  function bindAll() {
    bindRail();
    bindFlip();
    tlMeasure();
    tlPaint();
    measure();
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () {
    measure();
    tlMeasure();
    tlPaint();
  });

  doc.addEventListener('yk:render', function () {
    if (lastLang !== window.YK.lang) {
      lastLang = window.YK.lang;
      current = -1;
    }
    bindAll();
  });

  /* 首帧 */
  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', bindAll);
  } else {
    bindAll();
  }
  window.addEventListener('load', function () {
    tlMeasure();
    tlPaint();
    measure();
  });
})();
