/* 令牌试样页：只做三件事 —— 遍历轴、量动画行程、探测可变字体是否可用 */
(() => {
  var root = document.documentElement;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };

  /* ---------------------------------------------------------- 字重轴遍历 */
  var axis = document.querySelector('[data-axis]');
  var word = document.querySelector('[data-axis-word]');
  var readW = document.querySelector('[data-read-wght]');
  var readT = document.querySelector('[data-read-trk]');

  if (axis && word) {
    var raf = 0, tx = 0.5, cur = 0.5;

    var paint = function () {
      var wght = Math.round(lerp(160, 900, cur));
      var trk = lerp(-0.06, 0.02, cur).toFixed(4);
      root.style.setProperty('--wght-live', wght);
      root.style.setProperty('--trk-live', trk + 'em');
      if (readW) readW.textContent = String(wght).padStart(3, '0');
      if (readT) readT.textContent = trk + 'em';
    };

    var step = function () {
      cur += (tx - cur) * 0.16;
      paint();
      if (Math.abs(tx - cur) > 0.001) raf = requestAnimationFrame(step);
      else { raf = 0; paint(); }
    };

    axis.addEventListener('pointermove', function (e) {
      var r = axis.getBoundingClientRect();
      tx = clamp((e.clientX - r.left) / r.width, 0, 1);
      root.style.setProperty('--ptr-nx', (tx * 2 - 1).toFixed(3));
      if (!raf) raf = requestAnimationFrame(step);
    }, { passive: true });

    paint();
  }

  /* -------------------------------------------------------- 动画行程测量 */
  var measure = function () {
    document.querySelectorAll('.mt__stage').forEach(function (stage) {
      var w = stage.clientWidth - 22 - 20;
      stage.style.setProperty('--mt-travel', Math.max(0, w) + 'px');
    });
  };
  measure();
  window.addEventListener('resize', measure, { passive: true });

  /* --------------------------------------------------- 可变字体可用性探测 */
  var badge = document.querySelector('[data-probe]');
  var probe = function () {
    var s = document.createElement('span');
    s.textContent = 'Handgloves';
    s.style.cssText = 'position:absolute;top:-999px;left:0;visibility:hidden;white-space:nowrap;' +
      'font-size:40px;font-family:"Inter Variable",sans-serif';
    document.body.appendChild(s);
    s.style.fontVariationSettings = '"wght" 160';
    var a = s.getBoundingClientRect().width;
    s.style.fontVariationSettings = '"wght" 900';
    var b = s.getBoundingClientRect().width;
    document.body.removeChild(s);
    return { supported: CSS.supports('font-variation-settings', '"wght" 400'), delta: +(a - b).toFixed(2) };
  };

  if (badge) {
    var settle = function () {
      var res = probe();
      var ok = res.supported && Math.abs(res.delta) > 0.4;
      badge.textContent = ok ? '可变字体 · 已命中' : '可变字体 · 未命中（回退静态字重）';
      badge.setAttribute('data-ok', ok ? '1' : '0');
      if (!ok) root.style.setProperty('--wght-live', 400);
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(settle);
    else settle();
  }
})();
