/* KASPER® — case study renderer
   Reads ?p=slug, renders hero + narrative sections from window.K.projects. */
(function () {
  'use strict';
  var doc = document;
  var heroHost = doc.querySelector('[data-case-hero]');
  var bodyHost = doc.querySelector('[data-case-body]');
  if (!heroHost || !bodyHost || !window.K) return;

  var params = new URLSearchParams(location.search);
  var slug = params.get('p') || 'virtuwear';
  var P = window.K.bySlug(slug);
  // 未知 / 旧 slug：落到首个项目，并把地址栏纠正成真实 slug，避免分享出去的链接指向错内容
  if (P && P.slug !== slug) {
    try {
      var u0 = new URL(location.href);
      u0.searchParams.set('p', P.slug);
      history.replaceState(null, '', u0.toString());
    } catch (e) {}
  }
  var lang = doc.documentElement.lang === 'zh-CN' ? 'zh' : 'en';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function L(o, en, zh) { return lang === 'zh' ? (o[zh] || o[en] || '') : (o[en] || ''); }
  function paras(arr) {
    return (arr || []).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
  }

  var STATUS = {
    live: { en: 'COMPLETE CASE STUDY', zh: '完整案例研究' },
    concept: { en: 'CONCEPT DESIGN', zh: '概念设计' },
    progress: { en: 'WORK IN PROGRESS', zh: '进行中' },
    study: { en: 'MATERIAL STUDY', zh: '材料研究' }
  };

  /* ---------------- hero ---------------- */
  function renderHero() {
    var st = STATUS[P.status] || STATUS.live;
    var cover = P.cover
      ? '<img class="cs__cover" src="' + esc(P.cover) + '" alt="' + esc(P.coverAlt || '') + '" width="1536" height="957" fetchpriority="high" decoding="async">'
      : '';
    heroHost.innerHTML =
      '<section class="cs__hero' + (P.cover ? '' : ' cs__hero--plate') + '" data-slug="' + esc(P.slug) + '">' + cover +
        '<div class="wrap">' +
          '<p class="cs__kicker">' + esc(P.no) + ' — ' + esc(L(P, 'cat', 'catZh')) + ' · ' + esc(st[lang]) + '</p>' +
          '<h1 class="cs__t">' + esc(L(P, 'title', 'titleZh')) + '</h1>' +
          '<p class="cs__sub">' + esc(L(P, 'summary', 'summaryZh')) + '</p>' +
          '<dl class="cs__metas">' +
            '<div class="cs__meta"><dt>' + (lang === 'zh' ? '年份' : 'Year') + '</dt><dd>' + esc(P.year) + '</dd></div>' +
            '<div class="cs__meta"><dt>' + (lang === 'zh' ? '角色' : 'Role') + '</dt><dd>' + esc(L(P, 'role', 'roleZh')) + '</dd></div>' +
            '<div class="cs__meta"><dt>' + (lang === 'zh' ? '类型' : 'Type') + '</dt><dd>' + esc(L(P, 'type', 'typeZh')) + '</dd></div>' +
            '<div class="cs__meta"><dt>' + (lang === 'zh' ? '工具' : 'Tools') + '</dt><dd>' + esc(P.tools) + '</dd></div>' +
          '</dl>' +
        '</div>' +
      '</section>';
  }

  /* ---------------- sections ---------------- */
  function head(s) {
    return '<div class="cs-sec__head"><span class="cs-sec__no">' + esc(s.tag || s.k) + '</span>' +
      '<h2 class="cs-sec__t">' + esc(L(s, 't', 'tz')) + '</h2></div>';
  }

  function secText(s) {
    return '<section class="cs-sec wrap">' + head(s) +
      '<div class="cs-body"><div></div><div class="cs-body__in">' + paras(L(s, 'en', 'zh')) + '</div></div></section>';
  }

  function secSteps(s) {
    var items = (s.items || []).map(function (it) {
      return '<div class="step"><b>' + esc(it.n) + '</b><span class="mono">' + esc(L(it, 't', 'tz')) + '</span><span>' + esc(L(it, 'd', 'dz')) + '</span></div>';
    }).join('');
    return '<section class="cs-sec wrap">' + head(s) +
      '<div class="cs-body"><div></div><div class="cs-body__in"><p>' + esc(L(s, 'en', 'zh').join(' ')) + '</p></div></div>' +
      '<div class="steps" style="margin-top:1.6rem">' + items + '</div></section>';
  }

  function secStats(s) {
    var items = (s.items || []).map(function (it) {
      return '<div class="stat"><b>' + esc(it.v) + '</b><span>' + esc(L(it, 'l', 'lz')) + '</span></div>';
    }).join('');
    return '<section class="cs-sec wrap">' + head(s) +
      '<div class="cs-body"><div></div><div class="cs-body__in"><p>' + esc(L(s, 'en', 'zh').join(' ')) + '</p></div></div>' +
      '<div class="stats" style="margin-top:2rem">' + items + '</div></section>';
  }

  function secGallery(s) {
    var items = (s.items || []).map(function (it) {
      return '<figure><img src="' + esc(it.src) + '" alt="' + esc(L(it, 'cap', 'capZh')) + '" loading="lazy" decoding="async">' +
        '<figcaption class="mono">' + esc(L(it, 'cap', 'capZh')) + '</figcaption></figure>';
    }).join('');
    return '<section class="cs-sec wrap">' + head(s) +
      '<div class="cs-body"><div></div><div class="cs-body__in"><p>' + esc(L(s, 'en', 'zh').join(' ')) + '</p></div></div>' +
      '<div class="gal" style="margin-top:2rem" data-lb-src>' + items + '</div></section>';
  }

  /* a wall of phone screens: portrait frames, capped height, captioned */
  function secScreens(s) {
    var items = (s.items || []).map(function (it) {
      return '<figure><span class="scr"><img src="' + esc(it.src) + '" alt="' + esc(L(it, 'cap', 'capZh')) + '" loading="lazy" decoding="async"></span>' +
        '<figcaption class="mono">' + esc(L(it, 'cap', 'capZh')) + '</figcaption></figure>';
    }).join('');
    return '<section class="cs-sec wrap">' + head(s) +
      '<div class="cs-body"><div></div><div class="cs-body__in"><p>' + esc(L(s, 'en', 'zh').join(' ')) + '</p></div></div>' +
      '<div class="scrgrid" data-lb-src>' + items + '</div></section>';
  }

  function secWide(s) {
    return '<section class="cs-sec" style="padding-top:0;border-top:0"><div class="cs-wide" data-lb-src>' +
      '<img src="' + esc(s.src) + '" alt="' + esc(L(s, 'cap', 'capZh')) + '" loading="lazy" decoding="async" data-plx="0.4">' +
      '<figcaption class="mono wrap" style="margin-top:.7rem">' + esc(L(s, 'cap', 'capZh')) + '</figcaption></div></section>';
  }

  /* Interactive section: case.js only emits the shell (heading, prose, an empty
     stage). The stage is filled by case-viz.js (SVG diagrams) or gl/explode.js
     (WebGL), both of which re-mount when this markup is rebuilt. */
  function secViz(s) {
    return '<section class="cs-sec wrap csx" data-csx="' + esc(s.viz) + '">' + head(s) +
      (L(s, 'en', 'zh').length
        ? '<div class="cs-body"><div></div><div class="cs-body__in">' + paras(L(s, 'en', 'zh')) + '</div></div>'
        : '') +
      '<div class="csx__frame" data-csx-stage></div>' +
      (s.note
        ? '<p class="csx__note"><span class="mono">' + (lang === 'zh' ? '说明' : 'NOTE') + '</span> ' +
          esc(L(s, 'note', 'noteZh')) + '</p>'
        : '') +
      '</section>';
  }

  /* Demo strip: a recorded run of the real build, opened on YouTube. Kept as a
     link rather than an iframe so the page ships no third-party script. */
  function secDemo(s) {
    var label = lang === 'zh' ? '实机演示' : 'LIVE DEMO';
    return '<section class="cs-sec wrap">' + head(s) +
      '<div class="cs-body"><div></div><div class="cs-body__in">' + paras(L(s, 'en', 'zh')) + '</div></div>' +
      '<a class="cs-demo" style="margin-top:2rem" href="' + esc(s.href) + '" target="_blank" rel="noopener" data-cursor="view">' +
        '<div>' +
          '<p class="cs-demo__k">' + esc(label) + ' · ' + esc(s.meta || '') + '</p>' +
          '<p class="cs-demo__t">' + esc(L(s, 'title', 'titleZh')) + '</p>' +
          '<p class="cs-demo__s">' + esc(L(s, 'sub', 'subZh')) + '</p>' +
          '<div class="cs-demo__tl"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>' +
            '<span class="cs-demo__dur">' + esc(s.dur || '') + '</span></div>' +
        '</div>' +
        '<span class="cs-demo__play" aria-hidden="true"><svg viewBox="0 0 12 14" fill="currentColor"><path d="M0 0l12 7-12 7z"/></svg></span>' +
      '</a></section>';
  }

  function secIcons(s) {
    return '<section class="cs-sec wrap">' + head(s) +
      '<div class="cs-body"><div></div><div class="cs-body__in">' + paras(L(s, 'en', 'zh')) + '</div></div>' +
      '<div data-icon-lab></div></section>';
  }

  /* a live wall of micro-interactions; the markup is built by moments.js */
  function secMoments(s) {
    return '<section class="cs-sec wrap">' + head(s) +
      '<div class="cs-body"><div></div><div class="cs-body__in">' + paras(L(s, 'en', 'zh')) + '</div></div>' +
      '<div class="moments" data-moments></div></section>';
  }

  /* the real KasperUI build, embedded unmodified. Own scroll, own fonts,
     own React runtime — nothing in this page re-implements it. */
  function secStudio(s) {
    var open = lang === 'zh' ? '在新标签页打开完整应用 ↗' : 'OPEN FULL APP ↗';
    var note = lang === 'zh' ? '原版构建 · 36 个可交互组件 · 可筛选 / 可导出'
                            : 'ORIGINAL BUILD · 36 LIVE COMPONENTS · FILTER / EXPORT';
    return '<section class="cs-sec wrap">' + head(s) +
      '<div class="cs-body"><div></div><div class="cs-body__in">' + paras(L(s, 'en', 'zh')) + '</div></div>' +
      '<div class="studio-embed">' +
        '<div class="studio-embed__bar"><span class="mono">' + esc(note) + '</span>' +
        '<a href="studio/index.html" target="_blank" rel="noopener" data-cursor="view">' + esc(open) + '</a></div>' +
        '<iframe src="studio/index.html" title="KasperUI Studio — interactive icon & micro-interaction system" ' +
        'allow="clipboard-write" referrerpolicy="no-referrer"></iframe>' +
      '</div></section>';
  }

  var R = { studio: secStudio, screens: secScreens, icons: secIcons, moments: secMoments, text: secText, steps: secSteps, stats: secStats, gallery: secGallery, wide: secWide, viz: secViz, demo: secDemo };

  function renderBody() {
    var html = (P.sections || []).map(function (s) { return (R[s.type] || secText)(s); }).join('');

    var N = window.K.bySlug(P.next || 'virtuwear');
    var NT = L(N, 'title', 'titleZh'), NN = N.no || '';
    html += '<section class="cs-next wrap"><a class="cs-next__a" href="case.html?p=' + esc(N.slug) + '" data-cursor="view"' +
      ' data-pnext="1" data-pnext-title="' + esc(NT) + '" data-pnext-no="' + esc(NN) + '"' +
      ' data-pnext-cat="' + esc(L(N, 'cat', 'catZh')) + '">' +
      '<span class="mono">' + (lang === 'zh' ? '下一个项目' : 'Next project') + '</span>' +
      '<span class="cs-next__t">' + esc(NT) + '</span>' +
      '<svg width="26" height="26" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M2 7h10M8 3l4 4-4 4" stroke="currentColor" stroke-width="1.2"/></svg>' +
      '</a></section>';

    bodyHost.innerHTML = html;
    doc.dispatchEvent(new CustomEvent('kasper:case', { detail: { slug: P.slug } }));
  }

  /* ---------------- lightbox ---------------- */
  var lb = doc.createElement('div');
  lb.className = 'lb';
  lb.innerHTML = '<button class="lb__x" type="button" aria-label="Close">✕</button><img alt="">';
  doc.body.appendChild(lb);
  var lbImg = lb.querySelector('img');

  function closeLb() {
    lb.classList.remove('is-on');
    doc.body.classList.remove('is-lock');
  }
  doc.addEventListener('click', function (e) {
    var img = e.target.closest ? e.target.closest('[data-lb-src] img') : null;
    if (img) {
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt || '';
      lb.classList.add('is-on');
      doc.body.classList.add('is-lock');
      return;
    }
    if (e.target.closest && e.target.closest('.lb')) closeLb();
  });
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLb(); });

  /* ---------------- meta ---------------- */
  function setMeta() {
    var name = L(P, 'title', 'titleZh');
    doc.title = name + ' — KASPER® Digital Artifacts';
    var d = doc.querySelector('meta[name="description"]');
    if (d) d.setAttribute('content', L(P, 'summary', 'summaryZh'));
    var og = doc.querySelector('meta[property="og:title"]');
    if (og) og.setAttribute('content', name + ' — KASPER® Digital Artifacts');
  }

  function render() {
    renderHero();
    renderBody();
    setMeta();
    Array.prototype.forEach.call(doc.querySelectorAll('[data-rv], .shead, .cs__t'), function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight * 1.1) el.classList.add('is-in');
    });
  }

  /* ---------------- vinyl arrival: settle entrance + micro-parallax ----
     Arriving from the vinyl dive (sessionStorage vw-arrive) only: the main
     visual, title and metadata settle in with a stagger, then keep a
     restrained mouse micro-parallax and a warm light remnant upper-left,
     echoing the side light the record started under. Normal arrivals are
     untouched. Completely silent. */
  var vwArrive = false;
  try { vwArrive = window.sessionStorage.getItem('vw-arrive') === slug; } catch (e) {}
  if (vwArrive) {
    try { window.sessionStorage.removeItem('vw-arrive'); } catch (e) {}
    doc.documentElement.classList.add('vw-arrive');
    var vwStyle = doc.createElement('style');
    vwStyle.textContent =
      '.vw-arrive .cs__cover,.vw-arrive .cs__t,.vw-arrive .cs__metas{opacity:0;' +
      'transition:opacity .6s ease,transform .6s cubic-bezier(.22,1,.36,1);will-change:opacity,transform}' +
      '.vw-arrive .cs__cover{transform:translateY(12px)}' +
      '.vw-arrive .cs__t{transform:translateY(18px)}' +
      '.vw-arrive .cs__metas{transform:translateY(24px)}' +
      '.vw-arrive.vw-settled .cs__cover,.vw-arrive.vw-settled .cs__t,.vw-arrive.vw-settled .cs__metas{opacity:1;transform:translateY(0)}' +
      '.vw-arrive.vw-settled .cs__cover{transition-delay:0ms}' +
      '.vw-arrive.vw-settled .cs__t{transition-delay:30ms}' +
      '.vw-arrive.vw-settled .cs__metas{transition-delay:60ms}' +
      '.vw-warm{position:fixed;left:-12vw;top:-14vh;width:52vw;height:52vh;pointer-events:none;z-index:1;' +
      'background:radial-gradient(closest-side,rgba(255,196,107,.14),rgba(255,196,107,.05) 55%,transparent 75%);' +
      'will-change:transform}';
    doc.head.appendChild(vwStyle);
    var vwWarm = doc.createElement('div');
    vwWarm.className = 'vw-warm';
    vwWarm.setAttribute('aria-hidden', 'true');
    doc.body.appendChild(vwWarm);
  }

  render();
  if (vwArrive) {
    /* settle: visual / title / metadata, 20-40ms apart, 12-24px, 0->1 */
    requestAnimationFrame(function () {
      setTimeout(function () { doc.documentElement.classList.add('vw-settled'); }, 60);
    });
    /* restrained mouse micro-parallax: visual least, title more, metadata
       more, background glow in reverse. A few px to a dozen px, never dizzying. */
    var vwCover = null, vwTitle = null, vwMetas = null, vwMX = 0, vwMY = 0, vwTX = 0, vwTY = 0, vwRaf = null;
    function vwParLoop() {
      vwRaf = null;
      vwMX += (vwTX - vwMX) * 0.08;
      vwMY += (vwTY - vwMY) * 0.08;
      if (Math.abs(vwMX - vwTX) < 0.001 && Math.abs(vwMY - vwTY) < 0.001) return;
      if (vwCover) vwCover.style.translate = (vwMX * 3).toFixed(2) + 'px ' + (vwMY * 3).toFixed(2) + 'px';
      if (vwTitle) vwTitle.style.translate = (vwMX * 6).toFixed(2) + 'px ' + (vwMY * 6).toFixed(2) + 'px';
      if (vwMetas) vwMetas.style.translate = (vwMX * 9).toFixed(2) + 'px ' + (vwMY * 9).toFixed(2) + 'px';
      if (vwWarm) vwWarm.style.translate = (-vwMX * 5).toFixed(2) + 'px ' + (-vwMY * 5).toFixed(2) + 'px';
      vwRaf = requestAnimationFrame(vwParLoop);
    }
    doc.addEventListener('pointermove', function (e) {
      vwCover = vwCover || doc.querySelector('.cs__cover');
      vwTitle = vwTitle || doc.querySelector('.cs__t');
      vwMetas = vwMetas || doc.querySelector('.cs__metas');
      vwTX = (e.clientX / window.innerWidth - 0.5) * 2;
      vwTY = (e.clientY / window.innerHeight - 0.5) * 2;
      if (!vwRaf) vwRaf = requestAnimationFrame(vwParLoop);
    });
  }
  doc.dispatchEvent(new CustomEvent('kasper:case-ready'));
  doc.addEventListener('kasper:lang', function (e) {
    lang = e.detail.lang;
    render();
    window.scrollTo({ top: 0, behavior: 'auto' });
  });
})();
