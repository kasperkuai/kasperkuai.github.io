/* KASPER® — DIGITAL ARTIFACTS
   Site behaviour: loader, navigation, bilingual switching, reveal, parallax,
   cursor, page transitions. No framework. */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var body = doc.body;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  /* ---------------- 1. Language ---------------- */
  var LKEY = 'kasper.lang';
  var params = new URLSearchParams(location.search);
  var lang = params.get('lang');
  if (lang !== 'en' && lang !== 'zh') {
    try { lang = localStorage.getItem(LKEY); } catch (e) { lang = null; }
  }
  if (lang !== 'en' && lang !== 'zh') lang = 'en';

  // cache English markup once, before any swap
  $$('[data-t]').forEach(function (el) {
    el.dataset.en = el.innerHTML;
  });

  function applyLang(next, push) {
    lang = next;
    root.lang = next === 'zh' ? 'zh-CN' : 'en';
    // 注意：状态挂在 data-lang-cur，不能叫 data-lang —— <html> 上的 data-lang
    // 会被任意 click 的 closest('[data-lang]') 命中，导致点哪里都切语言
    root.setAttribute('data-lang-cur', next);
    body.classList.toggle('lang-zh', next === 'zh');
    try { localStorage.setItem(LKEY, next); } catch (e) {}

    $$('[data-t]').forEach(function (el) {
      if (next === 'zh' && window.K && window.K.zh) {
        var v = window.K.get(el.getAttribute('data-t'));
        if (v) {
          if (v.indexOf('<') > -1) el.innerHTML = v;
          else el.textContent = v;
          return;
        }
      }
      if (el.dataset.en === undefined) return;
      el.innerHTML = el.dataset.en;
    });

    $$('.langbtn[data-lang]').forEach(function (b) {
      var en = $('b', b), zhEl = $('span:last-child', b);
      if (en) en.style.color = next === 'zh' ? 'var(--grey)' : 'var(--ivory)';
      if (zhEl) zhEl.style.color = next === 'zh' ? 'var(--ivory)' : 'var(--grey)';
      b.setAttribute('aria-label', next === 'zh' ? 'Switch to English' : '切换到中文');
    });

    if (push !== false) {
      var u = new URL(location.href);
      if (next === 'zh') u.searchParams.set('lang', 'zh');
      else u.searchParams.delete('lang');
      try { history.replaceState(null, '', u.toString()); } catch (e) {}
    }
    doc.dispatchEvent(new CustomEvent('kasper:lang', { detail: { lang: next } }));
  }

  doc.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.langbtn[data-lang]') : null;
    if (!b) return;
    e.preventDefault();
    applyLang(lang === 'zh' ? 'en' : 'zh');
  });

  /* ---------------- 2. Loader ---------------- */
  var loader = $('[data-loader]'), lbar = $('[data-lbar]');
  var started = Date.now();
  var p = 0;
  var tick = setInterval(function () {
    p = Math.min(0.92, p + 0.12 + Math.random() * 0.08);
    if (lbar) lbar.style.transform = 'scaleX(' + p + ')';
  }, 110);

  var finished = false;
  function done() {
    if (finished) return;
    finished = true;
    clearInterval(tick);
    if (lbar) lbar.style.transform = 'scaleX(1)';
    setTimeout(function () {
      if (loader) loader.classList.add('is-done');
      body.classList.remove('is-lock');
      revealNow();
    }, Math.max(0, 420 - (Date.now() - started)));
  }
  body.classList.add('is-lock');
  if (doc.readyState === 'complete') done();
  else window.addEventListener('load', done);
  setTimeout(done, 2600);

  /* ---------------- 3. Nav + progress ---------------- */
  var nav = $('[data-nav]');
  function onScroll() {
    var y = window.scrollY;
    if (nav) nav.classList.toggle('is-stuck', y > 24);
    var pr = $('[data-progress]');
    if (pr) {
      var h = doc.documentElement.scrollHeight - window.innerHeight;
      pr.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, y / h) : 0) + ')';
    }
    if (!reduced) parallax(y);
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  var page = body.getAttribute('data-page');
  $$('[data-nav-item]').forEach(function (a) {
    if (a.getAttribute('data-nav-item') === page) {
      a.classList.add('is-active');
      a.setAttribute('aria-current', 'page');
    }
  });

  var burger = $('[data-burger]'), menu = $('[data-menu]');
  function closeMenu() {
    body.classList.remove('menu-open');
    body.classList.remove('is-lock');
    if (burger) burger.setAttribute('aria-expanded', 'false');
    if (menu) menu.setAttribute('aria-hidden', 'true');
  }
  if (burger) {
    burger.addEventListener('click', function () {
      var open = !body.classList.contains('menu-open');
      body.classList.toggle('menu-open', open);
      body.classList.toggle('is-lock', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (menu) menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    });
  }
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  if (menu) $$('a', menu).forEach(function (a) { a.addEventListener('click', closeMenu); });

  /* ---------------- 4. Reveal ---------------- */
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        en.target.classList.add('is-in');
        io.unobserve(en.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 }) : null;

  var REVEAL_SEL = '[data-rv], .shead, .hero__title, .phead__t, .cs__hero .cs__t';
  $$(REVEAL_SEL).forEach(function (el) { if (io) io.observe(el); else el.classList.add('is-in'); });

  function revealNow() {
    $$(REVEAL_SEL).forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight * 1.05) el.classList.add('is-in');
    });
  }
  setTimeout(revealNow, 900);

  /* ---------------- 5. Parallax ---------------- */
  var plxItems = [];
  function measurePlx() {
    plxItems.forEach(function (it) {
      var r = it.el.getBoundingClientRect();
      it.top = r.top + window.scrollY;
      it.h = r.height;
    });
  }
  function parallax(y) {
    if (!plxItems.length) return;
    var vh = window.innerHeight;
    plxItems.forEach(function (it) {
      var d = (y + vh - it.top) / (vh + it.h);
      if (d < -0.25 || d > 1.25) return;
      var off = (d - 0.5) * 2 * 24 * it.speed;
      it.el.style.transform = 'translate3d(0,' + off.toFixed(2) + 'px,0)';
    });
  }
  function initParallax() {
    plxItems = $$('[data-plx]').map(function (el) {
      return { el: el, speed: parseFloat(el.getAttribute('data-plx')) || 1, top: 0, h: 0 };
    });
    if (!plxItems.length) return;
    if (window.gsap && window.ScrollTrigger && !reduced) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      plxItems.forEach(function (it) {
        window.gsap.fromTo(it.el, { y: -18 * it.speed }, {
          y: 18 * it.speed, ease: 'none',
          scrollTrigger: { trigger: it.el, start: 'top bottom', end: 'bottom top', scrub: 1 }
        });
      });
      plxItems = [];
      return;
    }
    measurePlx();
  }
  initParallax();
  window.addEventListener('resize', measurePlx);
  window.addEventListener('load', function () { initParallax(); measurePlx(); });

  /* ---------------- 6. Cursor ---------------- */
  if (!coarse && !reduced) {
    var cur = $('[data-cur]'), dot = $('[data-curdot]');
    if (cur && dot) {
      var mx = window.innerWidth / 2, my = window.innerHeight / 2, cx = mx, cy = my;
      doc.addEventListener('mousemove', function (e) {
        mx = e.clientX; my = e.clientY;
        dot.style.transform = 'translate(' + mx + 'px,' + my + 'px) translate(-50%,-50%)';
      }, { passive: true });
      (function loop() {
        cx += (mx - cx) * 0.16;
        cy += (my - cy) * 0.16;
        cur.style.transform = 'translate(' + cx + 'px,' + cy + 'px) translate(-50%,-50%)';
        requestAnimationFrame(loop);
      })();
      doc.addEventListener('mouseover', function (e) {
        var t = e.target.closest ? e.target.closest('[data-cursor="view"], a.pcard, .exp') : null;
        cur.classList.toggle('is-view', !!t);
      });
      doc.addEventListener('mousedown', function () { cur.style.scale = '0.86'; });
      doc.addEventListener('mouseup', function () { cur.style.scale = '1'; });
    }
  }

  /* ---------------- 7. Page transitions ---------------- */
  var veil = $('[data-veil]');
  doc.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (!href || href.charAt(0) === '#' || a.target === '_blank' || a.hasAttribute('download')) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (!/\.html/.test(href)) return;
    if (href.indexOf('#') > -1) return;
    if (reduced || !veil) return;
    e.preventDefault();
    veil.classList.add('is-out');
    setTimeout(function () { location.href = href; }, 380);
  });
  window.addEventListener('pageshow', function () { if (veil) veil.classList.remove('is-out'); });

  /* ---------------- 8. Copy ---------------- */
  doc.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-copy]') : null;
    if (!b) return;
    var v = b.getAttribute('data-copy');
    var label = b.getAttribute('data-t');
    var ok = function () {
      b.textContent = lang === 'zh' ? '已复制 ✓' : 'Copied ✓';
      b.classList.add('copy-ok');
      setTimeout(function () {
        b.classList.remove('copy-ok');
        if (label && window.K && lang === 'zh') {
          var t = window.K.get(label) || b.dataset.en;
          b.textContent = t;
        } else if (b.dataset.en) {
          b.textContent = b.dataset.en;
        }
      }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(v).then(ok, ok);
    } else {
      var t = doc.createElement('textarea');
      t.value = v; doc.body.appendChild(t); t.select();
      try { doc.execCommand('copy'); } catch (err) {}
      doc.body.removeChild(t); ok();
    }
  });

  /* ---------------- 9. Boot ---------------- */
  applyLang(lang, false);
  onScroll();
})();
