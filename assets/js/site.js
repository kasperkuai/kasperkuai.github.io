/* =========================================================
   Site interactions — vanilla, no dependencies
   ========================================================= */
(function () {
  'use strict';

  var body = document.body;
  var root = document.documentElement;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var noHover = window.matchMedia('(hover: none)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var lerp = function (a, b, n) { return a + (b - a) * n; };

  /* ---------- 1. Loader ---------- */
  var loader = $('[data-loader]');
  var barEl = $('[data-loader-bar]');
  var pctEl = $('[data-loader-pct]');

  function ready() {
    body.classList.remove('is-loading');
    body.classList.add('is-ready');
    if (loader) {
      loader.classList.add('is-done');
      window.setTimeout(function () { if (loader && loader.parentNode) loader.parentNode.removeChild(loader); }, 1300);
    }
    if (location.hash) {
      var t = document.querySelector(location.hash);
      if (t) window.setTimeout(function () { t.scrollIntoView({ behavior: 'auto', block: 'start' }); }, 60);
    }
  }

  if (root.classList.contains('burn-pending')) {
    /* 纸张燃烧入场接手加载过渡：
       进度条在纸下面没人看得到，直接撤掉；
       首屏入场动画立刻开始跑（同样被纸盖着），
       这样纸一烧穿，下面的内容已经是完整的，不会露出空白。 */
    if (loader && loader.parentNode) loader.parentNode.removeChild(loader);
    ready();
  } else if (loader && !reduced) {
    var t0 = performance.now();
    var DUR = 950;
    (function step() {
      var p = clamp((performance.now() - t0) / DUR, 0, 1);
      var eased = 1 - Math.pow(1 - p, 2.4);
      var v = Math.round(eased * 100);
      if (barEl) barEl.style.transform = 'scaleX(' + eased.toFixed(3) + ')';
      if (pctEl) pctEl.textContent = (v < 10 ? '0' : '') + v + '%';
      if (p < 1) requestAnimationFrame(step);
      else window.setTimeout(ready, 180);
    })();
  } else {
    ready();
  }

  /* ---------- 2. Clock (Asia/Shanghai) ---------- */
  var clocks = $$('[data-clock]');
  function paintClock() {
    var d = new Date();
    var hh = String(d.getHours()).padStart(2, '0');
    var mm = String(d.getMinutes()).padStart(2, '0');
    var ss = String(d.getSeconds()).padStart(2, '0');
    clocks.forEach(function (el) {
      el.textContent = el.classList.contains('hdr__time')
        ? '杭州 ' + hh + ':' + mm
        : hh + ':' + mm + ':' + ss + ' GMT+8';
    });
  }
  if (clocks.length) { paintClock(); window.setInterval(paintClock, 1000); }

  /* ---------- 3. Reveal on scroll ---------- */
  var revealIO = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        en.target.classList.add('is-in');
        revealIO.unobserve(en.target);
      }
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 }) : null;

  if (revealIO) {
    $$('[data-reveal]').forEach(function (el) { revealIO.observe(el); });
  } else {
    $$('[data-reveal]').forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- 4. Count up ---------- */
  var nums = $$('[data-count]');
  if (nums.length) {
    var countIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        var target = parseFloat(el.getAttribute('data-count')) || 0;
        var suffix = el.getAttribute('data-suffix') || '';
        var pad = parseInt(el.getAttribute('data-pad') || '0', 10);
        var start = performance.now();
        var dur = reduced ? 1 : 1300;
        (function run(now) {
          var p = clamp((now - start) / dur, 0, 1);
          var eased = 1 - Math.pow(1 - p, 3);
          var txt = String(Math.round(target * eased));
          if (pad) txt = txt.padStart(pad, '0');
          el.innerHTML = txt + (p === 1 ? suffix : '');
          if (p < 1) requestAnimationFrame(run);
        })(start);
        countIO.unobserve(el);
      });
    }, { threshold: 0.5 });
    nums.forEach(function (n) { countIO.observe(n); });
  }

  /* ---------- 5. Header state (stuck / invert / hide) ---------- */
  var hdr = $('[data-hdr]');
  var progress = $('[data-progress]');
  var inkSections = $$('[data-theme-watch]');
  var lastY = window.scrollY;
  var ticking = false;

  function onScrollFrame() {
    var y = window.scrollY;
    if (hdr) {
      hdr.classList.toggle('is-stuck', y > 40);
      if (y > 320 && y > lastY + 4) hdr.classList.add('is-hidden');
      else if (y < lastY - 4 || y < 120) hdr.classList.remove('is-hidden');

      var probe = 42;
      var ink = false;
      for (var i = 0; i < inkSections.length; i++) {
        var r = inkSections[i].getBoundingClientRect();
        if (r.top <= probe && r.bottom > probe) { ink = true; break; }
      }
      hdr.classList.toggle('is-invert', ink);
      hdr.style.setProperty('--page-bg', ink ? '#14120d' : '#f2ece1');
    }
    if (progress) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = 'scaleX(' + (max > 0 ? clamp(y / max, 0, 1) : 0) + ')';
    }
    lastY = y;
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScrollFrame); }
  }, { passive: true });
  onScrollFrame();

  /* ---------- 6. Parallax ---------- */
  var paras = $$('[data-para]').map(function (el) {
    return { el: el, k: parseFloat(el.getAttribute('data-para')) || 0.06, y: 0, t: 0, live: false };
  });

  var paraRunning = false;
  function paraStep() {
    var vh = window.innerHeight;
    var any = false;
    paras.forEach(function (p) {
      if (!p.live) return;
      any = true;
      var r = p.el.getBoundingClientRect();
      var centerDelta = (r.top + r.height / 2) - vh / 2;
      p.t = clamp(centerDelta * -p.k, -90, 90);
      p.y = lerp(p.y, p.t, 0.09);
      if (Math.abs(p.y - p.t) < 0.1) p.y = p.t;
      p.el.style.transform = 'translate3d(0,' + p.y.toFixed(2) + 'px,0)';
    });
    if (any) requestAnimationFrame(paraStep);
    else paraRunning = false;
  }
  function startPara() {
    if (paraRunning || !paras.length) return;
    paraRunning = true;
    requestAnimationFrame(paraStep);
  }

  if (paras.length && !reduced) {
    var pIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var item = paras.filter(function (p) { return p.el === en.target; })[0];
        if (item) item.live = en.isIntersecting;
      });
      startPara();
    }, { rootMargin: '15% 0px 15% 0px' });
    paras.forEach(function (p) { pIO.observe(p.el); });
    window.addEventListener('scroll', startPara, { passive: true });
  }

  /* ---------- 7. Custom cursor ---------- */
  var cursor = $('[data-cursor]');
  if (cursor && !noHover && !reduced) {
    var ring = $('.cursor__ring', cursor);
    var mx = window.innerWidth / 2, my = window.innerHeight / 2;
    var rx = mx, ry = my, shown = false, ringOn = false;

    function ringStep() {
      rx = lerp(rx, mx, 0.16);
      ry = lerp(ry, my, 0.16);
      var dx = rx - mx, dy = ry - my;
      ring.style.transform = 'translate3d(' + dx.toFixed(2) + 'px,' + dy.toFixed(2) + 'px,0)';
      if (Math.abs(dx) > 0.2 || Math.abs(dy) > 0.2) {
        requestAnimationFrame(ringStep);
      } else {
        rx = mx; ry = my;
        ring.style.transform = 'translate3d(0,0,0)';
        ringOn = false;
      }
    }

    /* 状态只看指针底下是什么，移动和点击共用一套判断 */
    function syncTarget(x, y) {
      var under = document.elementFromPoint(x, y);
      if (!under || !under.closest) return;
      cursor.classList.toggle('on-ink', !!under.closest('.is-ink'));
      if (under.closest('[data-cursor="view"]')) {
        cursor.classList.add('is-view'); cursor.classList.remove('is-link');
      } else if (under.closest('a, button')) {
        cursor.classList.add('is-link'); cursor.classList.remove('is-view');
      } else {
        cursor.classList.remove('is-link', 'is-view');
      }
    }

    /* 关键：凡是能知道指针位置的事件都算"出现"，不必先滑动鼠标。
       在第一次画出自制光标之前，不隐藏系统光标，避免出现"两个都看不见"。 */
    function place(x, y) {
      mx = x; my = y;
      cursor.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)';
      if (!shown) {
        rx = mx; ry = my;
        cursor.classList.add('is-visible');
        document.documentElement.classList.add('has-cursor');
        shown = true;
      }
      syncTarget(x, y);
      if (!ringOn) { ringOn = true; requestAnimationFrame(ringStep); }
    }

    document.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      place(e.clientX, e.clientY);
    }, { passive: true });

    document.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch') return;
      place(e.clientX, e.clientY);
    }, { passive: true });

    document.addEventListener('mouseenter', function (e) {
      place(e.clientX, e.clientY);
    });

    document.addEventListener('mouseleave', function () {
      cursor.classList.remove('is-visible', 'is-press');
      shown = false;
      document.documentElement.classList.remove('has-cursor');
    });
  }

  /* ---------- 8. Hover preview for list rows ---------- */
  var peek = $('[data-peek]');
  var peekImg = peek ? $('[data-peek-img]', peek) : null;
  if (peek && peekImg && !noHover && !reduced) {
    var px = 0, py = 0, tx = 0, ty = 0, active = false, peekOn = false;
    var rows = $$('[data-peek]');

    function peekStep() {
      px = lerp(px, tx, 0.14);
      py = lerp(py, ty, 0.14);
      peek.style.transform = 'translate3d(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px,0) translate(-4%,-104%) scale(' + (active ? 1 : 0.9) + ')';
      if (active || Math.abs(px - tx) > 0.5 || Math.abs(py - ty) > 0.5) {
        requestAnimationFrame(peekStep);
      } else {
        peekOn = false;
      }
    }
    function wakePeek() {
      if (peekOn) return;
      peekOn = true;
      requestAnimationFrame(peekStep);
    }

    rows.forEach(function (row) {
      row.addEventListener('mouseenter', function () {
        var src = row.getAttribute('data-peek');
        if (src && peekImg.getAttribute('src') !== src) peekImg.src = src;
        active = true;
        peek.classList.add('is-on');
        wakePeek();
      });
      row.addEventListener('mouseleave', function () {
        active = false;
        peek.classList.remove('is-on');
        wakePeek();
      });
      row.addEventListener('mousemove', function (e) {
        tx = e.clientX + 26;
        ty = e.clientY - 6;
        if (!px && !py) { px = tx; py = ty; }
        wakePeek();
      });
    });
  }

  /* ---------- 9. Mobile menu ---------- */
  var menuBtn = $('[data-menu-btn]');
  var menu = $('#menu');

  function closeMenu() {
    if (!body.classList.contains('menu-open')) return;
    body.classList.remove('menu-open');
    if (menuBtn) { menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.setAttribute('aria-label', '打开菜单'); }
    if (menu) menu.setAttribute('aria-hidden', 'true');
  }
  function openMenu() {
    body.classList.add('menu-open');
    if (menuBtn) { menuBtn.setAttribute('aria-expanded', 'true'); menuBtn.setAttribute('aria-label', '关闭菜单'); }
    if (menu) menu.setAttribute('aria-hidden', 'false');
  }
  if (menuBtn) {
    menuBtn.addEventListener('click', function () {
      body.classList.contains('menu-open') ? closeMenu() : openMenu();
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeMenu();
  });

  /* ---------- 10. Anchors ---------- */
  function scrollToEl(el) {
    var top = el.getBoundingClientRect().top + window.scrollY;
    var offset = el.id === 'top' || el === body ? 0 : 12;
    window.scrollTo({ top: Math.max(0, top - offset), behavior: reduced ? 'auto' : 'smooth' });
  }

  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var href = a.getAttribute('href');
      if (!href || href === '#') { e.preventDefault(); return; }
      var el = document.querySelector(href);
      if (!el) return;
      e.preventDefault();
      closeMenu();
      scrollToEl(el);
      if (history.replaceState) history.replaceState(null, '', href);
    });
  });

  /* ---------- 11. Copy to clipboard ---------- */
  $$('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      var done = function () {
        btn.classList.add('is-copied');
        window.setTimeout(function () { btn.classList.remove('is-copied'); }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(done);
      } else {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (err) {}
        document.body.removeChild(ta);
        done();
      }
    });
  });

  /* ---------- 12. Page transition veil ---------- */
  var veil = document.createElement('div');
  veil.className = 'nav-veil';
  veil.setAttribute('aria-hidden', 'true');
  veil.innerHTML = '<span>林沅 · Lin Yuan</span>';
  document.body.appendChild(veil);

  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (!href || href.charAt(0) === '#' || href.indexOf('mailto:') === 0 || href.indexOf('http') === 0) return;
    if (a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (href.indexOf('case.html') === -1 && href.indexOf('index.html') === -1) return;
    if (reduced) return;
    e.preventDefault();
    veil.classList.add('is-on');
    window.setTimeout(function () { window.location.href = href; }, 480);
  });

  window.addEventListener('pageshow', function () {
    veil.classList.remove('is-on');
    closeMenu();
  });

  /* ---------- 13. Smooth anchor into view for section links after load ---------- */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
})();
