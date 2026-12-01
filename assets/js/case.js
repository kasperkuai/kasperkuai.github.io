/* =========================================================
   Case study renderer — reads ?p=slug from projects.js
   ========================================================= */
(function () {
  'use strict';

  var list = window.PROJECTS || [];
  if (!list.length) return;

  var params = new URLSearchParams(window.location.search);
  var slug = params.get('p');
  var i = 0;
  for (var k = 0; k < list.length; k++) { if (list[k].slug === slug) { i = k; break; } }
  var p = list[i];
  var next = list[(i + 1) % list.length];

  var root = document.querySelector('[data-case-root]');
  if (!root) return;

  function q(sel) { return root.querySelector(sel) || document.querySelector(sel); }
  function set(sel, value) { var el = q(sel); if (el) el.textContent = value; }

  document.title = p.name + ' ' + p.en + ' — 林沅 作品集';
  var desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute('content', p.intro);

  set('[data-c="counter"]', '项目 ' + p.index + ' / 03');
  set('[data-c="name"]', p.name);
  set('[data-c="intro"]', p.intro);
  set('[data-c="summary"]', p.summary);

  var cover = q('[data-c="cover"]');
  if (cover) {
    cover.src = p.cover;
    cover.alt = p.name + ' · 项目封面';
  }

  var metaEl = q('[data-c="meta"]');
  if (metaEl) {
    metaEl.innerHTML = p.meta.map(function (row) {
      return '<div class="case-meta__item"><dt class="micro">' + row[0] + '</dt><dd>' + row[1] + '</dd></div>';
    }).join('');
  }

  var blocksEl = q('[data-c="blocks"]');
  if (blocksEl) {
    blocksEl.innerHTML = p.blocks.map(function (b, n) {
      var specs = (b.specs || []).map(function (s) {
        return '<li><span>' + s[0] + '</span><span>' + s[1] + '</span></li>';
      }).join('');
      return '' +
        '<div class="case-block" data-reveal>' +
          '<span class="case-block__no">' + b.no + ' / Section</span>' +
          '<div class="case-block__body">' +
            '<h2>' + b.title + '</h2>' +
            b.body.map(function (t) { return '<p>' + t + '</p>'; }).join('') +
          '</div>' +
          '<aside class="case-block__aside"><ul>' + specs + '</ul></aside>' +
        '</div>';
    }).join('');
  }

  var galEl = q('[data-c="gallery"]');
  if (galEl) {
    galEl.innerHTML = p.gallery.map(function (g, n) {
      return '' +
        '<figure class="g' + (n + 1) + '" data-reveal="img" style="--d:' + (n * 90) + 'ms">' +
          '<div class="media" style="aspect-ratio:' + (g.ratio || '16 / 10') + '">' +
            '<img src="' + g.src + '" alt="' + p.name + ' · ' + g.cap + '" loading="lazy" decoding="async" width="1400" height="1000">' +
          '</div>' +
          '<figcaption class="micro">图 ' + (n + 1) + ' — ' + g.cap + '</figcaption>' +
        '</figure>';
    }).join('');
  }

  var nextLink = q('[data-c="next"]');
  if (nextLink) nextLink.setAttribute('href', 'case.html?p=' + next.slug);
  set('[data-c="next-name"]', next.name);
  var nextCover = q('[data-c="next-cover"]');
  if (nextCover) { nextCover.src = next.cover; nextCover.alt = next.name + ' 封面'; }
})();
