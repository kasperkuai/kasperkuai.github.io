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

    /* The button shows the language you are in, never the other one — a
       "中文" chip sitting in an English page is exactly the kind of residue
       this pass is meant to remove. CSS does the swap off data-lang-cur. */
    $$('.langbtn[data-lang]').forEach(function (b) {
      b.setAttribute('aria-label', next === 'zh' ? 'Switch to English' : '切换到中文');
      b.setAttribute('title', next === 'zh' ? 'Switch to English' : '切换到中文');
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

  /* ---------------- 2. Loader ----------------
     Four things happen at once: the wordmark letters rise one by one, a
     counter runs to 100, a hairline fills, and the whole sheet wipes upward
     to reveal the page. Everything is CSS-driven; JS only feeds the numbers
     so a slow font or a slow first frame cannot desync the two. */
  var loader = $('[data-loader]');
  var lbar = $('[data-lbar]');
  var lpct = $('[data-loader-pct]');
  var lnote = $('[data-loader-note]');
  var started = Date.now();
  var progress = 0;
  var real = 0;
  /* arriving from a designed next-project hand-off? then there is nothing to
     measure — skip the numeric loader so the progress count never replays */
  var skipLoader = false;
  var pnextReleased = false;
  try {
    skipLoader = root.dataset.pnextHandoff === '1';
    if (skipLoader) delete root.dataset.pnextHandoff;
  } catch (e) {}

  /* The destination keeps the hand-off frame alive until the new case is
     actually rendered, then lets it dissolve instead of cutting to content. */
  function finishPnextArrival() {
    if (pnextReleased) return;
    var st = $('[data-pnext-stage]');
    if (!st || !st.classList.contains('is-arrive')) return;
    pnextReleased = true;
    requestAnimationFrame(function () {
      st.classList.remove('is-arrive');
      st.classList.add('is-leaving');
      root.classList.remove('pnext-arriving');
      setTimeout(function () {
        st.classList.remove('is-on', 'is-leaving');
        st.setAttribute('aria-hidden', 'true');
      }, 1000);
    });
  }
  doc.addEventListener('kasper:case-ready', function () {
    if (skipLoader) setTimeout(finishPnextArrival, 420);
  });

  if (loader && !skipLoader) {
    var letters = $$('.ld__l', loader);
    letters.forEach(function (el, i) { el.style.transitionDelay = (i * 46 + 120) + 'ms'; });
    requestAnimationFrame(function () { loader.classList.add('is-in'); });
  }

  var NOTES = ['DIGITAL ARTIFACTS', 'WEBGL / THREE.JS', 'BUILDING THE SCENE'];
  var NOTES_ZH = ['数字造物', 'WEBGL / THREE.JS', '正在构建场景'];
  function notes() { return lang === 'zh' ? NOTES_ZH : NOTES; }
  var noteI = 0;
  var noteTimer = setInterval(function () {
    if (!lnote) return;
    var list = notes();
    noteI = (noteI + 1) % list.length;
    lnote.style.opacity = '0';
    setTimeout(function () { lnote.textContent = notes()[noteI]; lnote.style.opacity = '1'; }, 160);
  }, 620);

  /* `real` tracks how much of the document has actually arrived; the shown
     number never outruns it by more than a few points, so the bar cannot sit
     at 99% while the page is still blank. */
  function loadFraction() {
    var nav = performance.getEntriesByType ? performance.getEntriesByType('navigation')[0] : null;
    if (doc.readyState === 'complete') return 1;
    if (nav && nav.responseEnd && nav.duration) return Math.min(0.86, 0.2 + nav.responseEnd / 900);
    return doc.readyState === 'interactive' ? 0.7 : 0.35;
  }

  var tick = setInterval(function () {
    real = Math.max(real, loadFraction());
    progress = Math.min(1, progress + (real - progress) * 0.22 + 0.012);
    if (loader && loader.dataset.pre === '1') return;   /* inline preloader owns the count */
    if (skipLoader) return;
    if (lbar) lbar.style.transform = 'scaleX(' + progress.toFixed(3) + ')';
    if (lpct) lpct.textContent = String(Math.round(progress * 100)).padStart(3, '0');
  }, 48);

  var finished = false;
  function afterLift() {
    body.classList.remove('is-lock');
    revealNow();
    doc.dispatchEvent(new CustomEvent('kasper:ready'));
    if (skipLoader) setTimeout(finishPnextArrival, 420);
  }
  function done() {
    if (finished) return;
    finished = true;
    clearInterval(tick);
    clearInterval(noteTimer);
    if (skipLoader && loader) {
      loader.setAttribute('hidden', '');
      afterLift();
      return;
    }
    /* On pages carrying the inline preloader (the home page) that script owns
       the count, the ring and the lift. Hand over and wait for its event —
       otherwise `load` can fire early and cut the sequence at ~75%. */
    if (loader && loader.dataset.pre === '1') {
      if (loader.hasAttribute('hidden') || loader.classList.contains('is-done')) { afterLift(); return; }
      doc.addEventListener('kasper:loader-done', afterLift, { once: true });
      return;
    }
    if (lbar) lbar.style.transform = 'scaleX(1)';
    if (lpct) lpct.textContent = '100';
    var wait = Math.max(0, 900 - (Date.now() - started));
    setTimeout(function () {
      if (loader) {
        loader.classList.add('is-done');
        setTimeout(function () { loader.setAttribute('hidden', ''); }, 700);
      }
      body.classList.remove('is-lock');
      revealNow();
      doc.dispatchEvent(new CustomEvent('kasper:ready'));
    }, wait);
  }
  body.classList.add('is-lock');
  if (skipLoader && loader) {
    /* a designed hand-off just played — reveal at once, never wait on load */
    loader.setAttribute('hidden', '');
    body.classList.remove('is-lock');
  }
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
          scrollTrigger: { trigger: it.el, start: 'top bottom', end: 'bottom top', scrub: 0.5 }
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

  /* ---------------- 6. Cursor ----------------
     A ring that lags behind the true pointer plus a hard dot that does not.
     The gap between the two is the whole effect: it reads as weight. Hovering
     a link or a 3D stage swaps the ring's state; clicking emits a short-lived
     particle burst on a dedicated canvas, so no DOM nodes are created. */
  var fine = !coarse && !reduced;
  if (fine) {
    body.classList.add('has-cur');
    var cur = $('[data-cur]'), dot = $('[data-curdot]');
    if (cur && dot) {
      var mx = window.innerWidth / 2, my = window.innerHeight / 2;
      var cx = mx, cy = my, vx = 0, vy = 0;

      doc.addEventListener('mousemove', function (e) {
        mx = e.clientX; my = e.clientY;
        dot.style.transform = 'translate(' + mx + 'px,' + my + 'px) translate(-50%,-50%)';
      }, { passive: true });

      /* spring rather than a plain lerp: the ring overshoots a little on fast
         flicks, which is what makes it feel attached to the pointer. */
      (function loop() {
        vx = vx * 0.72 + (mx - cx) * 0.22;
        vy = vy * 0.72 + (my - cy) * 0.22;
        cx += vx; cy += vy;
        cur.style.transform = 'translate(' + cx.toFixed(2) + 'px,' + cy.toFixed(2) + 'px) translate(-50%,-50%)';
        requestAnimationFrame(loop);
      })();

      var STATE = { view: 'view', drag: 'drag', link: 'link' };
      doc.addEventListener('mouseover', function (e) {
        var t = e.target.closest ? e.target.closest('[data-cursor], a, button, input, label') : null;
        var mode = '';
        if (t) {
          var attr = t.getAttribute('data-cursor');
          if (attr === 'view') mode = 'view';
          else if (attr === 'drag') mode = 'drag';
          else if (t.matches('a, button, input[type="range"], label')) mode = 'link';
        }
        cur.className = 'cur' + (mode ? ' is-' + mode : '');
        var lab = $('[data-curlab]');
        if (lab) lab.textContent = mode === 'view' ? (lang === 'zh' ? '查看' : 'VIEW')
          : mode === 'drag' ? (lang === 'zh' ? '拖动' : 'DRAG') : '';
      });
      doc.addEventListener('mousedown', function () { cur.classList.add('is-down'); });
      doc.addEventListener('mouseup', function () { cur.classList.remove('is-down'); });

      /* ---- click burst ---- */
      var fx = doc.createElement('canvas');
      fx.className = 'curfx';
      fx.setAttribute('aria-hidden', 'true');
      doc.body.appendChild(fx);
      var fxc = fx.getContext('2d');
      var fw = 0, fh = 0, fdp = 1;
      function sizeFx() {
        fdp = Math.min(window.devicePixelRatio || 1, 2);
        fw = window.innerWidth; fh = window.innerHeight;
        fx.width = Math.round(fw * fdp); fx.height = Math.round(fh * fdp);
        fxc.setTransform(fdp, 0, 0, fdp, 0, 0);
      }
      sizeFx();
      window.addEventListener('resize', sizeFx);

      var parts = [], running = false;
      function burst(x, y) {
        for (var i = 0; i < 14; i++) {
          var a = (i / 14) * Math.PI * 2 + Math.random() * 0.5;
          var sp = 1.4 + Math.random() * 3.4;
          parts.push({
            x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.6,
            r: 0.7 + Math.random() * 1.9, life: 1,
            acid: Math.random() > 0.55
          });
        }
        if (!running) { running = true; requestAnimationFrame(stepFx); }
      }
      function stepFx() {
        fxc.clearRect(0, 0, fw, fh);
        for (var i = parts.length - 1; i >= 0; i--) {
          var p = parts[i];
          p.vx *= 0.955; p.vy = p.vy * 0.955 + 0.045;
          p.x += p.vx; p.y += p.vy; p.life -= 0.022;
          if (p.life <= 0) { parts.splice(i, 1); continue; }
          fxc.globalAlpha = Math.max(0, p.life) * 0.9;
          fxc.fillStyle = p.acid ? '#C7FF4D' : '#F2F1ED';
          fxc.beginPath();
          fxc.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
          fxc.fill();
        }
        fxc.globalAlpha = 1;
        if (parts.length) requestAnimationFrame(stepFx);
        else { running = false; fxc.clearRect(0, 0, fw, fh); }
      }
      doc.addEventListener('pointerdown', function (e) {
        burst(e.clientX, e.clientY);
        if (cur) {
          cur.classList.add('is-ring');
          setTimeout(function () { cur.classList.remove('is-ring'); }, 420);
        }
      });
    }
  }

  /* ---------------- 7. Page transitions ---------------- */
  var veil = $('[data-veil]');
  var pstage = $('[data-pnext-stage]');
  var pBusy = false;

  /* ---- section folder hand-off ------------------------------------------ */
  var FOLDERS = {
    work: { no: '01', en: 'WORK', zh: '作品' },
    'ai-lab': { no: '02', en: 'AI LAB', zh: 'AI 实验室' },
    experiments: { no: '03', en: 'EXPERIMENTS', zh: '实验' },
    research: { no: '04', en: 'RESEARCH', zh: '研究' },
    about: { no: '05', en: 'ABOUT', zh: '关于' }
  };
  var folderNode = null, folderReleased = false;

  function folder() {
    if (folderNode) return folderNode;
    folderNode = doc.createElement('div');
    folderNode.className = 'xfolder';
    folderNode.setAttribute('aria-hidden', 'true');
    folderNode.innerHTML =
      '<div class="xfolder__stage">' +
        '<div class="xfolder__sheet xfolder__sheet--back"></div>' +
        '<div class="xfolder__sheet xfolder__sheet--mid"></div>' +
        '<div class="xfolder__sheet xfolder__sheet--front">' +
          '<span class="xfolder__tab mono" data-f-tab>FOLDER</span>' +
          '<span class="xfolder__line"></span>' +
          '<h2 class="xfolder__name" data-f-name></h2>' +
          '<p class="xfolder__meta mono" data-f-meta></p>' +
        '</div>' +
      '</div>';
    body.appendChild(folderNode);
    return folderNode;
  }
  function fillFolder(f) {
    var n = folder(), name = lang === 'zh' ? f.zh : f.en;
    n.querySelector('[data-f-tab]').textContent = (lang === 'zh' ? '文件夹 / ' : 'FOLDER / ') + f.no;
    n.querySelector('[data-f-name]').textContent = name;
    n.querySelector('[data-f-meta]').textContent = (lang === 'zh' ? '正在打开 ' : 'OPENING ') +
      name + '  ·  ' + f.no + ' / 05';
  }
  function releaseFolder() {
    if (folderReleased || !folderNode || !folderNode.classList.contains('is-arrive')) return;
    folderReleased = true;
    requestAnimationFrame(function () {
      folderNode.classList.remove('is-arrive');
      folderNode.classList.add('is-leaving');
      root.classList.remove('folder-arriving');
      setTimeout(function () {
        folderNode.classList.remove('is-on', 'is-leaving');
        folderNode.setAttribute('aria-hidden', 'true');
      }, 900);
    });
  }

  /* destination: restore the held folder frame from the synchronous head script */
  (function () {
    var key = '';
    try { key = root.dataset.folderKey || ''; } catch (e) {}
    var f = FOLDERS[key];
    if (!f) return;
    fillFolder(f);
    var n = folder();
    n.classList.add('is-on', 'is-arrive');
    root.classList.add('folder-arriving');
    root.classList.remove('folder-pending');
    try {
      delete root.dataset.folderKey; delete root.dataset.folderNo; delete root.dataset.folderLabel;
    } catch (e) {}
    if (loader && !loader.hasAttribute('hidden')) loader.setAttribute('hidden', '');
    /* release on a short fixed beat — the CDN can hold `load` for seconds,
       but the section itself is already rendered by this point */
    setTimeout(releaseFolder, 520);
  })();

  function folderHandoff(a, href) {
    var key = a.getAttribute('data-nav-item');
    var f = FOLDERS[key];
    if (!f) return false;
    fillFolder(f);
    var n = folder();
    n.classList.add('is-on');
    if (loader && !loader.hasAttribute('hidden')) loader.setAttribute('hidden', '');
    try { sessionStorage.setItem('kasper:folder', JSON.stringify({ key: key, no: f.no })); } catch (e) {}
    setTimeout(function () { location.href = href; }, 1050);
    return true;
  }
  /* Next-project links get a designed hand-off instead of the plain veil:
     a rule opens, the title rises, then we travel. No progress readout. */
  function projectHandoff(a, href) {
    if (!pstage || pBusy) return false;
    pBusy = true;
    var set = function (sel, v) { var el = pstage.querySelector(sel); if (el) el.textContent = v || ''; };
    set('[data-pnext-name]', a.getAttribute('data-pnext-title'));
    set('[data-pnext-num]', a.getAttribute('data-pnext-no'));
    set('[data-pnext-cat]', a.getAttribute('data-pnext-cat'));
    set('[data-pnext-lab]', lang === 'zh' ? '下一个项目' : 'NEXT PROJECT');
    /* make sure a finishing loader cannot intercept the hand-off */
    if (loader && !loader.hasAttribute('hidden')) loader.setAttribute('hidden', '');
    pstage.classList.add('is-on');
    /* Hand the exact frame to the destination: it restores this overlay at
       first paint and dissolves it, so navigation never reads as a flash cut. */
    var frame = {
      title: a.getAttribute('data-pnext-title') || '',
      no: a.getAttribute('data-pnext-no') || '',
      cat: a.getAttribute('data-pnext-cat') || '',
      lab: lang === 'zh' ? '下一个项目' : 'NEXT PROJECT'
    };
    try { sessionStorage.setItem('kasper:pnext', JSON.stringify(frame)); } catch (e) {}
    setTimeout(function () { location.href = href; }, 1750);
    return true;
  }
  doc.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (!href || href.charAt(0) === '#' || a.target === '_blank' || a.hasAttribute('download')) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (!/\.html/.test(href)) return;
    if (href.indexOf('#') > -1) return;
    if (reduced || pBusy) return;
    if (a.hasAttribute('data-nav-item')) {
      try {
        var u = new URL(href, location.href);
        if (u.pathname === location.pathname && u.search === location.search) { e.preventDefault(); return; }
      } catch (err) {}
    }
    e.preventDefault();
    if (a.hasAttribute('data-pnext') && projectHandoff(a, href)) return;
    if (a.hasAttribute('data-nav-item') && folderHandoff(a, href)) return;
    if (!veil) { location.href = href; return; }
    veil.classList.add('is-out');
    setTimeout(function () { location.href = href; }, 380);
  });
  window.addEventListener('pageshow', function () {
    if (veil) veil.classList.remove('is-out');
    /* an arriving hand-off is still on screen — never strip it here */
    if (pstage && !pstage.classList.contains('is-arrive') && !pstage.classList.contains('is-leaving')) {
      pstage.classList.remove('is-on');
    }
    if (folderNode && !folderNode.classList.contains('is-arrive')) {
      folderNode.classList.remove('is-on', 'is-leaving');
    }
    pBusy = false;
  });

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
