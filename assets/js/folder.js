/* KASPER® — folder hand-off, first-frame half.
   Loaded synchronously in <head>. When a section-to-section navigation lands,
   this paints the cover before the body is parsed so the browser never shows
   a bare frame. site.js picks up the dataset and dissolves the folder. */
(function () {
  var raw;
  try { raw = sessionStorage.getItem('kasper:folder'); } catch (e) {}
  if (!raw) return;
  var d = {};
  try { d = JSON.parse(raw) || {}; } catch (e) {}
  var r = document.documentElement;
  r.classList.add('folder-pending');
  r.dataset.folderKey = d.key || '';
  r.dataset.folderNo = d.no || '';
  r.dataset.folderLabel = d.label || '';
  try { sessionStorage.removeItem('kasper:folder'); } catch (e) {}
})();
