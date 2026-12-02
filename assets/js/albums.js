/* ==========================================================================
   ALBUMS — opens a sleeve from the shelf into the turntable view.
   The copy is read from the sleeve itself (the bilingual spans already in the
   DOM), so the language switch keeps working without a second dictionary.
   ========================================================================== */
(function () {
  'use strict';
  var doc = document, win = window;
  var root = doc.querySelector('[data-albums]');
  if (!root) return;
  var rail = root.querySelector('[data-albums-rail]');
  var deck = root.querySelector('[data-albums-deck]');
  var cards = Array.prototype.slice.call(root.querySelectorAll('[data-album]'));
  if (!deck || !cards.length) return;

  var elImg = root.querySelector('[data-adeck-img]');
  var elBg = root.querySelector('[data-adeck-bg]');
  var elNo = root.querySelector('[data-adeck-no]');
  var elTitle = root.querySelector('[data-adeck-title]');
  var elCat = root.querySelector('[data-adeck-cat]');
  var elDesc = root.querySelector('[data-adeck-desc]');
  var elLink = root.querySelector('[data-adeck-link]');
  var elLabel = root.querySelector('[data-adeck-label]');
  var closeBtn = root.querySelector('[data-adeck-close]');
  var prevBtn = root.querySelector('[data-adeck-prev]');
  var nextBtn = root.querySelector('[data-adeck-next]');

  var current = 0, isOpen = false;

  function text(node) { return node ? (node.textContent || '').trim() : ''; }

  function hexToRgb(h) {
    var m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(h || '');
    if (!m) return '120,120,130';
    return [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)].join(',');
  }

  /* Pull the sleeve's own colour out of the artwork: sample a 24×24 copy,
     skip near-black and near-white pixels, then lift the saturation so the
     room behind the record reads as that album's tone. */
  var toneCache = {};
  function toneOf(url, cb) {
    if (toneCache[url]) return cb(toneCache[url]);
    var im = new Image();
    im.onload = function () {
      var tone = '120,120,130';
      try {
        var cv = document.createElement('canvas');
        cv.width = cv.height = 24;
        var g2 = cv.getContext('2d');
        g2.drawImage(im, 0, 0, 24, 24);
        var d = g2.getImageData(0, 0, 24, 24).data;
        /* Collect every usable pixel, score it by vividness, then average the
           most vivid fifth. Averaging the whole frame turns a green forest
           grey; the saturated core keeps the sleeve's identity. */
        var px = [], i;
        for (i = 0; i < d.length; i += 4) {
          var r0 = d[i], g0 = d[i + 1], b0 = d[i + 2];
          var lum = r0 * .299 + g0 * .587 + b0 * .114;
          if (lum < 22 || lum > 238) continue;
          var mx0 = Math.max(r0, g0, b0), mn0 = Math.min(r0, g0, b0);
          var sat = mx0 <= 0 ? 0 : (mx0 - mn0) / mx0;
          px.push({ r: r0, g: g0, b: b0, w: sat * sat * (.4 + lum / 255) + .0001 });
        }
        if (px.length) {
          px.sort(function (a, b) { return b.w - a.w; });
          var take = Math.max(1, Math.round(px.length * .22));
          var r = 0, gg = 0, b = 0, k;
          for (k = 0; k < take; k++) { r += px[k].r; gg += px[k].g; b += px[k].b; }
          r /= take; gg /= take; b /= take;
          var mid = (Math.max(r, gg, b) + Math.min(r, gg, b)) / 2;
          var boost = 1.55;
          r = Math.min(255, Math.max(0, (r - mid) * boost + mid));
          gg = Math.min(255, Math.max(0, (gg - mid) * boost + mid));
          b = Math.min(255, Math.max(0, (b - mid) * boost + mid));
          /* a very dark sleeve would paint a black room — lift it */
          var mx = Math.max(r, gg, b);
          if (mx < 104) {
            var kk = 104 / Math.max(1, mx);
            r = Math.min(255, r * kk); gg = Math.min(255, gg * kk); b = Math.min(255, b * kk);
          }
          tone = [Math.round(r), Math.round(gg), Math.round(b)].join(',');
        }
      } catch (e) {}
      toneCache[url] = tone;
      cb(tone);
    };
    im.onerror = function () { cb('120,120,130'); };
    im.src = url;
  }

  function applyTone(tone) { root.style.setProperty('--tone', tone); }

  function fill(i) {
    var card = cards[i];
    var img = card.querySelector('img');
    var src = img ? (img.getAttribute('src') || '') : '';
    var plate = card.getAttribute('data-plate') || '';
    var sleeve = root.querySelector('.adeck__sleeve');

    if (elImg) {
      if (src) {
        elImg.style.display = '';
        if (elImg.getAttribute('src') !== src) {
          elImg.classList.remove('is-loaded');
          elImg.onload = function () { elImg.classList.add('is-loaded'); };
          elImg.setAttribute('src', src);
        }
        elImg.setAttribute('alt', img.getAttribute('alt') || '');
        elImg.setAttribute('width', img.getAttribute('width') || '1600');
        elImg.setAttribute('height', img.getAttribute('height') || '900');
      } else {
        elImg.removeAttribute('src');
        elImg.style.display = 'none';
      }
    }
    /* a project without a photograph opens as a printed sleeve instead */
    if (sleeve) {
      sleeve.classList.toggle('is-plate', !src);
      sleeve.style.setProperty('--plate', plate || '#101112');
    }
    if (elBg) {
      if (src) {
        elBg.style.backgroundImage = 'url("' + src + '")';
        elBg.style.backgroundColor = '';
      } else {
        elBg.style.backgroundImage = 'none';
        elBg.style.backgroundColor = plate || '#101112';
      }
    }
    /* Every sleeve owns a distinct room. A printed tone wins (no grey flash);
       sleeves added later fall back to sampling their own artwork. */
    var preset = card.getAttribute('data-tone') || '';
    if (preset) {
      applyTone(preset);
    } else if (src) {
      applyTone(hexToRgb('#808080'));
      toneOf(src, function (tone) { if (cards[current] === card) applyTone(tone); });
    } else {
      applyTone(hexToRgb(plate || '#6F5BD6'));
    }
    var no = text(card.querySelector('.album__no')) || String(i + 1).padStart(2, '0');
    if (elNo) elNo.textContent = no;
    if (elLabel) elLabel.textContent = no;
    if (elTitle) {
      var fullName = card.querySelector('.album__full');
      elTitle.textContent = text(fullName || card.querySelector('.album__cap'));
    }
    if (elCat) elCat.textContent = text(card.querySelector('.album__cat'));
    if (elDesc) elDesc.textContent = text(card.querySelector('.album__desc'));
    if (elLink) elLink.setAttribute('href', card.getAttribute('data-href') || 'work.html');
  }

  function open(i) {
    current = i;
    fill(i);
    isOpen = true;
    root.classList.add('is-open');
    deck.setAttribute('aria-hidden', 'false');
    if (rail) rail.setAttribute('inert', '');
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }

  function close() {
    isOpen = false;
    root.classList.remove('is-open');
    deck.setAttribute('aria-hidden', 'true');
    if (rail) rail.removeAttribute('inert');
    if (cards[current]) cards[current].focus({ preventScroll: true });
  }

  function step(d) {
    current = (current + d + cards.length) % cards.length;
    /* the room dims for a beat while the next sleeve takes the stage */
    if (elBg) {
      elBg.style.opacity = '0';
      setTimeout(function () { fill(current); elBg.style.opacity = ''; }, 170);
    } else {
      fill(current);
    }
  }

  /* every sleeve learns its own colour, for the hover glow and the deck */
  cards.forEach(function (card) {
    var img = card.querySelector('img');
    var plate = card.getAttribute('data-plate');
    var src = img ? img.getAttribute('src') : '';
    var preset = card.getAttribute('data-tone') || '';
    if (preset) {
      card.style.setProperty('--tone', preset);
    } else if (src) {
      toneOf(src, function (t) { card.style.setProperty('--tone', t); });
    } else if (plate) {
      card.style.setProperty('--tone', hexToRgb(plate));
    }
  });

  /* A sleeve is only so tall: fit each name to the board it is printed on,
     so nothing is ever cut off mid-word. */
  function fitCaps() {
    cards.forEach(function (card) {
      var cap = card.querySelector('.album__cap');
      if (!cap) return;
      var face = cap.parentElement;
      var h = face.clientHeight * .86;
      var len = text(cap).length || 1;
      if (!h) return;
      var size = Math.max(9, Math.min(14.5, h / (len * 1.22)));
      cap.style.fontSize = size.toFixed(2) + 'px';
    });
  }
  win.requestAnimationFrame(function () { win.requestAnimationFrame(fitCaps); });

  cards.forEach(function (card, i) {
    card.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      open(i);
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', close);
  if (prevBtn) prevBtn.addEventListener('click', function () { step(-1); });
  if (nextBtn) nextBtn.addEventListener('click', function () { step(1); });

  doc.addEventListener('keydown', function (e) {
    if (!isOpen) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
  });

  /* the labels are swapped by site.js on language change — re-read them */
  doc.addEventListener('kasper:lang', function () {
    if (isOpen) fill(current);
  });
})();
