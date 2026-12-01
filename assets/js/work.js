/* KASPER® — work index: category filter + grid/list toggle */
(function () {
  'use strict';
  var grid = document.querySelector('[data-works]');
  if (!grid) return;
  var cards = Array.prototype.slice.call(grid.querySelectorAll('.pcard'));
  var fbtns = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
  var vbtns = Array.prototype.slice.call(document.querySelectorAll('[data-view]'));

  function applyFilter(cat) {
    cards.forEach(function (c) {
      var cats = (c.getAttribute('data-cat') || '').split(/\s+/);
      var show = cat === 'all' || cats.indexOf(cat) > -1;
      c.style.display = show ? '' : 'none';
      if (show) {
        c.classList.remove('is-in');
        void c.offsetWidth;
        requestAnimationFrame(function () { c.classList.add('is-in'); });
      }
    });
    fbtns.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-filter') === cat ? 'true' : 'false');
      b.style.borderColor = b.getAttribute('data-filter') === cat ? 'var(--acid)' : '';
      b.style.color = b.getAttribute('data-filter') === cat ? 'var(--acid)' : '';
    });
  }

  fbtns.forEach(function (b) {
    b.addEventListener('click', function () {
      applyFilter(b.getAttribute('data-filter'));
    });
  });

  vbtns.forEach(function (b) {
    b.addEventListener('click', function () {
      var mode = b.getAttribute('data-view');
      grid.classList.toggle('is-list', mode === 'list');
      vbtns.forEach(function (o) {
        var on = o.getAttribute('data-view') === mode;
        o.setAttribute('aria-pressed', on ? 'true' : 'false');
        o.style.borderColor = on ? 'var(--acid)' : '';
        o.style.color = on ? 'var(--acid)' : '';
      });
    });
  });

  applyFilter('all');
})();
