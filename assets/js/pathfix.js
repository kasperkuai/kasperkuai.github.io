/* =========================================================
   Static dual-path asset resolver.
   HTML sets window.ROOT = '' (site root) or '../' (/zh/).
   Prefix every content-side asset path before renderers run.
   ========================================================= */
(function () {
  'use strict';
  var root = window.ROOT || '';
  if (!root) return;

  function fixString(s) {
    if (typeof s === 'string' && s.indexOf('assets/') === 0) return root + s;
    return s;
  }
  function walk(o, seen) {
    if (!o || typeof o !== 'object' || seen.indexOf(o) >= 0) return;
    seen.push(o);
    if (Array.isArray(o)) {
      for (var i = 0; i < o.length; i++) {
        if (typeof o[i] === 'string') o[i] = fixString(o[i]);
        else walk(o[i], seen);
      }
      return;
    }
    Object.keys(o).forEach(function (k) {
      if (typeof o[k] === 'string') o[k] = fixString(o[k]);
      else walk(o[k], seen);
    });
  }
  [window.CONTENT, window.PROJECTS, window.PROJECTS_EN].forEach(function (d) { walk(d, []); });
})();
