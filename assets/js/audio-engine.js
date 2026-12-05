/* KasperAudio — the site's music-only audio system (v8).
   Howler.js (UMD, jsdelivr howler@2.2.4) manages fades and overlaps.
   ONE shared background track across the whole site — Scott Buckley's
   "Tears in Rain" (CC-BY 4.0, scottbuckley.com.au), dark, vast and
   precise, ambient synths and beats with piano and strings — the
   Blade Runner mood of the black hole. The bed is a 90-second excerpt
   (150-240 s of the track: drive tail → valley → bigger drive), plain
   loop, seam verified (first 3 s −15.0 dB, last 3 s −13.4 dB); it never
   switches pieces between sections — only its level breathes a little
   per section. No Hans Zimmer / Interstellar OST anywhere: the actual
   score is copyrighted.
   MUSIC ONLY — the user rejected all interaction sounds 2026-12-04
   ("我不要交互音，很违和，只要我音乐"): there are NO UI-triggered
   sounds in this engine at all — no hover blips, no click ticks, no
   loader ticks, no page turns, no morse bleeps, no lab stream bursts,
   and no listeners that would fire them. And 2026-12-04 he corrected
   the boundary again ("坠落不要这种音效"): the fall and the reverse
   climb make NO sound at all — no wind sweep, no drop, no silence
   cut, no chime. The bed simply keeps playing, uninterrupted, through
   the fall and the climb back out; setFall / onFallComplete /
   onReverseStart are no-ops kept only so hero-blackhole.js can keep
   calling them. The only sound besides the bed is the boot arrival
   chord at loader 100% — it is not part of the fall; if the user
   wants that gone too, say so.
   v8 (2026-12-04, "section change plays a HUGE loud sound first"):
   the chord was the burst — it played at gain 0.70 (bed: 0.10–0.15,
   ~5x louder) AND re-fired on every page, because each page load is
   a fresh JS context and airlockDone reset while the audio context
   was already running. Now it plays at most ONCE per browser session
   (sessionStorage flag), at bed-matched 0.18, faded in over 1.2 s
   from silence — and it never fires on a section change, only at
   loader 100% on the first page of the session (or deferred to the
   first gesture on that first page).
   DEFAULT ON (2026-12-04, "默认网站音乐打开"): the music starts ON
   unless the user previously switched it off — a stored localStorage
   '0' is respected. Honest constraint: browsers block audible
   autoplay before any user gesture, so the bed starts silently under
   the loader and becomes audible on the first gesture (pointerdown /
   keydown / touchstart anywhere on the page) via an explicit unlock
   that resumes the audio context; Howler's own auto-unlock covers
   click/touchend as well. The toggle is ALWAYS visible (fixed
   bottom-right pill on every page) so the music can be switched at
   any time: OFF stops the bed immediately, ON resumes it.
   SCROLL-ADAPTIVE ("要契合适配界面滑动"): the section observer drives
   the bed level smoothly as the user scrolls — hero 0.15 / works 0.12
   / lab 0.12 / about 0.10, crossfaded over 1.5 s on section change,
   plus the slow ±15% swell LFO. The bed continues through the
   black-hole fall unchanged (no fall effects); the music follows the
   scrolling, it does not sit on top of it.
   Beds: 0.10-0.15. Breathing room, never a wall.
   Architecture rules, preserved from v7.1:
   - NO GSAP ScrollTrigger pin/scrub anywhere near the fall.
   - The bed swells on a slow LFO (never a flat line); its level
     breathes a little per section — same music, never a switch.
   If Howler fails to load, the API below is a no-op stub and the toggle
   reads AUDIO UNAVAILABLE — the site never crashes for missing audio. */
(function () {
  'use strict';
  var doc = document, win = window;
  var S = 'assets/sounds/';

  /* Language-aware toggle label: Chinese when the site is in ZH mode
     (data.js audio.on / audio.off / audio.na), English otherwise.
     Guards for window.K missing (data.js not loaded) — falls back to EN. */
  function audioLab(key, en) {
    if (doc.documentElement && doc.documentElement.lang === 'zh-CN' && win.K && typeof win.K.get === 'function') {
      var zh = win.K.get('audio.' + key);
      if (zh) return zh;
    }
    return en;
  }

  /* ---- no-op stub: the public API, safe to call before/without Howler ---- */
  var api = {
    setFall: function () {},
    onFallComplete: function () {},
    onReverseStart: function () {},
    setSection: function () {},
    setEnabled: function () {},
    isEnabled: function () { return false; },
    playSfx: function () {}
  };
  win.KasperAudio = api;
  if (!win.Howl || !win.Howler) {
    var btn = doc.querySelector('[data-hero-audio-label]');
    if (btn) btn.textContent = audioLab('na', 'AUDIO UNAVAILABLE');
    doc.addEventListener('kasper:lang', function () { if (btn) btn.textContent = audioLab('na', 'AUDIO UNAVAILABLE'); });
    var b2 = doc.querySelector('[data-hero-audio]');
    if (b2) b2.disabled = true;
    return;
  }
  var Howl = win.Howl, Howler = win.Howler;

  /* ---- the library: ONE shared bed (loops) + the boot arrival chord ----
     Nothing here is triggered by a UI gesture or by the fall — see the header. */
  var BEDS = {
    main: { src: [S + 'bed-space.ogg', S + 'bed-space.mp3'], vol: 0.15, loop: true }
  };
  /* the bed's level breathes a little per section — same music, never a switch */
  var SECTION_VOL = { hero: 0.15, works: 0.12, lab: 0.12, about: 0.10 };
  /* only the boot arrival chord remains — the fall arc (wind/drop/chime)
     was removed 2026-12-04 ("坠落不要这种音效") */
  var SFX = {
    airlock: { src: [S + 'sfx-airlock.mp3'], vol: 0.18 }
  };

  var howls = {};
  function buildHowl(def, loop) {
    return new Howl({
      src: def.src, loop: !!loop, preload: true,
      volume: 0, html5: false
    });
  }
  Object.keys(BEDS).forEach(function (k) { howls[k] = buildHowl(BEDS[k], true); });
  Object.keys(SFX).forEach(function (k) { howls[k] = buildHowl(SFX[k], false); });

  /* ---- state ----
     Default ON (2026-12-04): music starts unless the user previously
     switched it off — only an explicit stored '0' turns it off. */
  var enabled = true;
  try {
    var stored = win.localStorage.getItem('kasper-audio-on');
    if (stored !== null) enabled = stored === '1';
  } catch (e) { enabled = true; }
  var section = null;        /* current section: hero|works|lab|about|null */
  var booted = false;        /* false until the loader lifts (or no loader) */
  var pendingSection = null; /* section detected while the loader was up */
  var stopTokens = {};       /* per-bed stop guards so a restart is never cut */
  var unlocked = false;      /* true once the audio context has run audibly */
  var loaderAt100 = false;   /* loader reached 100% (airlock may be pending) */
  var airlockDone = false;   /* chord played on this page (see session flag below) */
  /* v8: the boot chord plays at most ONCE per browser session. The v7
     bug was that every page load is a fresh JS context, so the
     page-local flag reset and the chord re-fired (loud) on every
     section change. sessionStorage survives page changes within the
     session and resets when the tab closes. If sessionStorage is
     unavailable, fall back to the page-local flag (still quiet at
     0.18 with the 1.2 s fade-in, just once per page instead of once
     per session). */
  var AIRLOCK_KEY = 'kasper-airlock-done';
  function airlockPlayedThisSession() {
    try { return win.sessionStorage.getItem(AIRLOCK_KEY) === '1'; } catch (e) { return airlockDone; }
  }
  function markAirlockPlayed() {
    airlockDone = true;
    try { win.sessionStorage.setItem(AIRLOCK_KEY, '1'); } catch (e) {}
  }

  function ctxRunning() {
    try { return Howler.ctx && Howler.ctx.state === 'running'; } catch (e) { return false; }
  }
  function applyMute() {
    try { Howler.mute(!enabled || doc.hidden); } catch (e) {}
  }

  /* ---- the shared bed: fade with a stop guard (disable path only) ---- */
  function fadeBed(name, toVol, ms) {
    var h = howls[name];
    if (!h) return;
    var token = (stopTokens[name] || 0) + 1;
    stopTokens[name] = token;
    if (toVol > 0) {
      if (!h.playing()) h.play();
      h.fade(h.volume(), toVol, ms);
    } else {
      h.fade(h.volume(), 0, ms);
      win.setTimeout(function () {
        if (stopTokens[name] === token) h.stop();
      }, ms + 80);
    }
  }
  /* duck the shared bed without ever stopping it — the music continues
     from where it was, so section changes never restart the track */
  function duckBed(toVol, ms) {
    var h = howls.main;
    if (!h) return;
    if (toVol > 0 && !h.playing()) h.play();
    h.fade(h.volume(), toVol, ms);
  }
  function bedVol() {
    /* section base + slow swell +/-15% over ~26s — the music's own
       dynamics. No fall-linked rise: the bed plays straight through
       the fall and the climb, untouched. */
    var base = SECTION_VOL[section] || 0.15;
    var swell = 1 + 0.15 * Math.sin((Date.now() / 1000) * (Math.PI * 2 / 26));
    return base * swell;
  }
  function approachBedVol() {
    var h = howls.main;
    if (!h || !h.playing()) return;
    var target = enabled ? bedVol() : 0;
    var cur = h.volume();
    h.volume(cur + (target - cur) * 0.12);
  }
  /* the swell LFO: nudges the shared bed toward its (slowly moving) target */
  win.setInterval(function () {
    if (enabled) approachBedVol();
  }, 120);

  /* ---- sections: same bed, only the level breathes ---- */
  function setSection(name, force) {
    if (!enabled) { pendingSection = name; return; }
    if (name === section) return;
    section = name;
    duckBed(SECTION_VOL[name] || 0.12, 1500);
  }

  /* ---- one-shots ---- */
  function playSfx(name, vol, rate) {
    if (!enabled) return;
    var h = howls[name];
    if (!h) return;
    if (vol !== undefined) h.volume(vol);
    var id = h.play();
    if (rate !== undefined) h.rate(rate, id);
  }
  api.playSfx = playSfx;

  /* v8: the boot arrival chord, once per session, bed-matched and
     faded in — never a burst, never on a section change. It only
     fires from the loader-100% / first-gesture paths, and the session
     flag keeps later pages in the same session silent. */
  function playAirlock() {
    if (!enabled || airlockDone || airlockPlayedThisSession()) return;
    var h = howls.airlock;
    if (!h) return;
    markAirlockPlayed();
    h.volume(0);
    var id = h.play();
    h.fade(0, SFX.airlock.vol, 1200, id);
  }

  /* ---- the fall: deliberately silent ----
     hero-blackhole.js still calls setFall every frame, onFallComplete
     when the fall lands and onReverseStart when the climb begins — but
     since 2026-12-04 ("坠落不要这种音效") none of them may make, cut
     or duck any sound. The bed just keeps playing, uninterrupted, and
     the section observer alone drives its level. These stay as no-ops
     so the hero code needs no change. */
  api.setFall = function () {};
  api.onFallComplete = function () {};
  api.onReverseStart = function () {};

  /* ---- first-gesture unlock: browsers block audible autoplay until the
     user interacts. The bed starts silently under the loader (or on
     load); the first pointerdown / keydown / touchstart anywhere
     resumes the audio context and the music fades in. Howler's own
     auto-unlock covers click/touchend as well. ---- */
  function unlockAudio() {
    if (unlocked) return;
    if (!enabled) return;
    try {
      if (Howler.ctx && Howler.ctx.state === 'suspended') {
        var p = Howler.ctx.resume();
        if (p && p.then) p.then(function () { unlocked = true; });
        else unlocked = true;
      } else {
        unlocked = true;
      }
    } catch (e) { unlocked = true; }
    if (unlocked) {
      if (howls.main && !howls.main.playing()) howls.main.play();
      /* the boot chord was deferred while the context was suspended */
      if (loaderAt100 && ctxRunning()) playAirlock();
      var s = section || pendingSection;
      if (booted && s) setSection(s, true);
      else if (booted) duckBed(SECTION_VOL.hero, 1200);
    }
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) {
    doc.addEventListener(ev, unlockAudio, { once: true, capture: true, passive: true });
  });

  /* ---- enable / toggle ---- */
  var toggleBtns = [];
  function updateToggleUI() {
    toggleBtns.forEach(function (b) {
      var lab = b.querySelector('span');
      if (lab) lab.textContent = audioLab(enabled ? 'on' : 'off', enabled ? 'AUDIO ON' : 'AUDIO OFF');
      b.classList.toggle('is-on', enabled);
      b.setAttribute('aria-pressed', enabled ? 'true' : 'false');
    });
  }
  doc.addEventListener('kasper:lang', updateToggleUI);
  api.isEnabled = function () { return enabled; };
  api.setEnabled = function (on) {
    enabled = !!on;
    try { win.localStorage.setItem('kasper-audio-on', enabled ? '1' : '0'); } catch (e) {}
    applyMute();
    updateToggleUI();
    if (enabled) {
      if (Howler.ctx && Howler.ctx.state === 'suspended') Howler.ctx.resume();
      if (booted) {
        if (!howls.main.playing()) howls.main.play();
        var s0 = section || pendingSection;
        if (s0) setSection(s0, true);
        else duckBed(SECTION_VOL.hero, 1200);
      }
    } else {
      if (howls.main) fadeBed('main', 0, 300);
    }
  };
  api.setSection = setSection;

  /* The toggle is ALWAYS visible (2026-12-04, "音效按键一直在随时可以
     开关"): a fixed bottom-right pill is injected on EVERY page. On the
     homepage the hero HUD already carries a toggle, so the pill hides
     while the hero is in view and takes over the moment the hero scrolls
     out (after the fall) — there is always exactly one toggle on screen.
     On pages without a hero toggle the pill is simply always shown. */
  function wireToggle() {
    var heroBtn = doc.querySelector('[data-hero-audio]');
    var fb = doc.createElement('button');
    fb.type = 'button';
    fb.className = 'audio-float';
    fb.setAttribute('aria-pressed', enabled ? 'true' : 'false');
    fb.innerHTML = '<i class="dot" aria-hidden="true"></i><span>' + audioLab(enabled ? 'on' : 'off', enabled ? 'AUDIO ON' : 'AUDIO OFF') + '</span>';
    doc.body.appendChild(fb);
    toggleBtns.push(fb);
    if (heroBtn) {
      toggleBtns.push(heroBtn);
      var hero = doc.querySelector('[data-hero]');
      if (hero && 'IntersectionObserver' in win) {
        /* pill hides while the hero (and its HUD toggle) is on screen */
        new win.IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            fb.classList.toggle('is-hidden', en.isIntersecting);
          });
        }, { threshold: [0, 0.05] }).observe(hero);
      } else {
        fb.classList.add('is-hidden');
      }
    }
    toggleBtns.forEach(function (b) {
      b.addEventListener('click', function () { api.setEnabled(!enabled); });
    });
    updateToggleUI();
  }

  /* ---- section detection (drives the bed level only — no UI sounds) ---- */
  var PAGE_SECTION = {
    work: 'works', research: 'works', case: 'works',
    'ai-lab': 'lab', experiments: 'lab',
    about: 'about'
  };
  function detectSection() {
    var secs = doc.querySelectorAll('[data-audio]');
    var best = null, bestScore = 0;
    var vh = win.innerHeight || 1;
    for (var i = 0; i < secs.length; i++) {
      var r = secs[i].getBoundingClientRect();
      var vis = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
      var score = vis / vh;
      if (score > bestScore) { bestScore = score; best = secs[i]; }
    }
    if (best) return best.getAttribute('data-audio');
    var page = (doc.body && doc.body.getAttribute('data-page')) || '';
    return PAGE_SECTION[page] || null;
  }
  function observeSections() {
    var secs = doc.querySelectorAll('[data-audio]');
    if (!secs.length || !('IntersectionObserver' in win)) return;
    var ratios = {};
    /* one shared observer: the dominant section drives the bed level —
       the music follows the scrolling, crossfaded over 1.5 s */
    var io = new win.IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        ratios[en.target.getAttribute('data-audio')] = en.intersectionRatio;
      });
      var best2 = null, br = 0.12;
      Object.keys(ratios).forEach(function (n) {
        if (ratios[n] > br) { br = ratios[n]; best2 = n; }
      });
      if (best2) setSection(best2);
    }, { threshold: [0, 0.12, 0.3, 0.6] });
    secs.forEach(function (s) { io.observe(s); });
  }

  /* ---- the boot sequence: bed in quiet + arrival chord at 100% ----
     No progress ticks: the loader makes no sound of its own. The chord
     is deferred (not dropped) if the audio context is still suspended
     at 100% — the first gesture plays it. v8: once per session, at
     bed-matched 0.18, faded in over 1.2 s (see playAirlock) — it never
     fires on a section change. */
  var loaderSheet = doc.querySelector('[data-loader]');
  var pctEl = doc.querySelector('[data-loader-pct]');
  if (pctEl && 'MutationObserver' in win) {
    new win.MutationObserver(function () {
      var v = parseInt((pctEl.textContent || '0').replace(/\D/g, ''), 10);
      if (isNaN(v)) return;
      if (v >= 100) {
        loaderAt100 = true;
        if (ctxRunning()) playAirlock();
      }
    }).observe(pctEl, { childList: true, characterData: true, subtree: true });
  }
  function onLoaderDone() {
    if (booted) return;
    booted = true;
    if (enabled) {
      var s = pendingSection || detectSection();
      if (s) setSection(s, true);
    }
  }
  doc.addEventListener('kasper:loader-done', onLoaderDone);
  win.setTimeout(function () { if (!booted) onLoaderDone(); }, 8000);
  if (!loaderSheet) booted = true;
  else if (loaderSheet.classList.contains('is-done') || loaderSheet.hasAttribute('hidden')) booted = true;

  /* ---- visibility: mute while hidden, restore on return ---- */
  doc.addEventListener('visibilitychange', function () { applyMute(); });

  /* ---- boot ---- */
  wireToggle();
  applyMute();
  if (enabled && loaderSheet && !booted) {
    /* the shared bed starts barely there under the loader — silent
       until the first gesture unlocks the audio context */
    if (!howls.main.playing()) howls.main.play();
    duckBed(0.05, 1200);
  }
  if (booted && enabled) {
    var initial = detectSection();
    if (initial) setSection(initial, true);
  } else if (booted) {
    pendingSection = detectSection();
  }
  observeSections();
})();
