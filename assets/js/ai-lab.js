/* ==========================================================================
   AI LAB widgets — confidence-to-interface, frame budget
   Both are pure DOM: no canvas, no library, nothing to load.
   ========================================================================== */
(function () {
  'use strict';
  var doc = document;
  var zh = function () { return doc.documentElement.getAttribute('lang') === 'zh-CN'; };

  /* ---------------- 1. Confidence → interface ---------------- */
  var conf = doc.querySelector('[data-confidence]');
  if (conf) {
    var range = conf.querySelector('[data-c-range]');
    var valEl = conf.querySelector('[data-c-val]');
    var actEl = conf.querySelector('[data-c-act]');
    var whyEl = conf.querySelector('[data-c-why]');
    var mock = conf.querySelector('[data-c-mock]');

    function paint(v) {
      valEl.textContent = v + '%';
      range.value = v;
      var mode, act, why;
      if (v >= 94) {
        mode = 'auto';
        act = zh() ? '自动写入，不再打断' : 'Applied without asking';
        why = zh() ? '高置信度：该数字只出现一次，且币种符号匹配。' : 'High confidence: the figure appears once, with a matching currency token.';
      } else if (v >= 60) {
        mode = 'suggest';
        act = zh() ? '建议 + 一次确认' : 'Suggested, one confirmation';
        why = zh() ? '中等置信度：来源可定位，但表格里有第二个相似数字。' : 'Medium: the source is traceable, but the table holds a second, similar figure.';
      } else if (v >= 30) {
        mode = 'ask';
        act = zh() ? '追问，并给出两个候选' : 'Ask, with two alternatives';
        why = zh() ? '低置信度：页锚点漂移了一页，模型在读邻近文本。' : 'Low: the page anchor drifted by one page; the model is reading adjacent text.';
      } else {
        mode = 'block';
        act = zh() ? '拒绝写入，交回人工' : 'Refused. Handed back to a person';
        why = zh() ? '极低置信度：扫描页无 OCR 层，模型没有可引用的证据。' : 'Very low: the scan has no OCR layer, so there is no citable evidence.';
      }
      mock.className = 'aiw__mock is-' + mode;
      actEl.textContent = act;
      whyEl.textContent = why;
      Array.prototype.forEach.call(conf.querySelectorAll('[data-c-set]'), function (b) {
        b.classList.toggle('is-on', Math.abs(+b.getAttribute('data-c-set') - v) < 3);
      });
    }
    range.addEventListener('input', function () { paint(+range.value); });
    Array.prototype.forEach.call(conf.querySelectorAll('[data-c-set]'), function (b) {
      b.addEventListener('click', function () { paint(+b.getAttribute('data-c-set')); });
    });
    paint(+range.value);
    doc.addEventListener('kasper:lang', function () { paint(+range.value); });
  }

  /* ---------------- 2. Frame budget ---------------- */
  var bud = doc.querySelector('[data-budget]');
  if (bud) {
    var STAGES = [
      { id: 'capture', ms: 8.2, en: 'Capture · MediaPipe', zh: '采集 · MediaPipe' },
      { id: 'infer', ms: 9.4, en: 'Inference · pose', zh: '推理 · 姿态' },
      { id: 'serial', ms: 0.8, en: 'Serialise · 312 B', zh: '序列化 · 312 字节' },
      { id: 'net', ms: 0.4, en: 'Transport · UDP', zh: '传输 · UDP' },
      { id: 'solve', ms: 8.1, en: 'Cloth solve', zh: '布料解算' },
      { id: 'render', ms: 4.6, en: 'Render · Unreal', zh: '渲染 · Unreal' }
    ];
    var fps = 30;
    var bar = bud.querySelector('[data-b-bar]');
    var tip = bud.querySelector('[data-b-tip]');
    var total = bud.querySelector('[data-b-total]');

    function draw(keep) {
      var budget = 1000 / fps;
      var sum = STAGES.reduce(function (a, s) { return a + s.ms; }, 0);
      var scale = budget / 33.3;
      var used = 0;
      bar.innerHTML = '';
      STAGES.forEach(function (s, i) {
        var ms = s.ms * (fps === 30 ? 1 : scale);
        var w = (ms / budget) * 100;
        var d = doc.createElement('button');
        d.type = 'button';
        d.className = 'aiw__seg';
        d.style.flex = '0 0 ' + w.toFixed(2) + '%';
        d.style.setProperty('--i', i);
        if (w > 9) d.innerHTML = '<span>' + (zh() ? s.zh.split(' · ')[0] : s.en.split(' · ')[0]) + '</span>';
        d.addEventListener('pointerenter', function () {
          if (tip) tip.textContent = (zh() ? s.zh : s.en) + ' · ' + ms.toFixed(1) + ' ms · ' +
            ((ms / budget) * 100).toFixed(0) + '%';
          d.classList.add('is-hot');
        });
        d.addEventListener('pointerleave', function () { d.classList.remove('is-hot'); });
        bar.appendChild(d);
        used += ms;
      });
      var slack = Math.max(0, budget - used);
      var d = doc.createElement('span');
      d.className = 'aiw__seg aiw__seg--slack';
      d.style.flex = '1 1 auto';
      bar.appendChild(d);
      total.textContent = budget.toFixed(1) + ' ms · ' +
        (slack > 0.4 ? (zh() ? '余 ' : 'SLACK ') + slack.toFixed(1) : (zh() ? '超预算' : 'OVER'));
      if (keep !== false) {
        Array.prototype.forEach.call(bud.querySelectorAll('[data-b-fps]'), function (b) {
          b.classList.toggle('is-on', +b.getAttribute('data-b-fps') === fps);
        });
      }
    }
    Array.prototype.forEach.call(bud.querySelectorAll('[data-b-fps]'), function (b) {
      b.addEventListener('click', function () { fps = +b.getAttribute('data-b-fps'); draw(); });
    });
    draw();
    doc.addEventListener('kasper:lang', function () { draw(); });
  }
})();
