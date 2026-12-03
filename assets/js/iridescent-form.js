/* ==========================================================================
   IRIDESCENT FORM — geometry module for Featured Experiment 001.
   Two intertwined continuous surfaces, built as parametric swept solids
   (pure math + THREE.BufferGeometry, no imported assets, no GLB):

   (1) BAND — a twisted Möbius ribbon. Its centreline is a gently waving
       circle; the cross-section is a rounded rectangle (superellipse
       n = 4) swept along it while the frame twists 3 half-turns over one
       loop. Odd half-twists make it a true Möbius: one continuous edge,
       one continuous face. The rounded-rectangle profile is symmetric
       under a 180° rotation, so the solid closes seamlessly across the
       twist flip.
   (2) WRAP — an irregular coil wound around the band itself, like a
       vine around a branch: its centreline is the band centreline plus
       an offset that circles it in the band's own frame, 2.5 turns per
       loop. The offset radius always exceeds the band's half-width +
       the tube radius, so the two surfaces can never touch — clearance
       by construction. Every time the offset points inward, the coil
       threads the central hole.

   Both solids are centred on the scene origin (bounding-box centre
   ≈ 0,0,0 — verified numerically, see /tmp/check-form.js). Everything
   is parametric: twist count, band width, thickness, radii, wave
   amplitudes all live in PARAMS below.

   Method: parallel-transport frames along each closed centreline
   (holonomy corrected so the frame closes exactly), progressive twist
   for the Möbius, superellipse profile sweep, analytic normals from
   central finite differences on the position grid (seam-aware, so the
   seam has no crease). The grid is emitted as raw arrays
   ({positions, normals, uvs, indices}) so the same builder runs in
   Node for verification; toGeometry() wraps it in a BufferGeometry.
   ========================================================================== */
(function (root) {
  'use strict';

  var TAU = Math.PI * 2;

  /* ---------------- small vec3 helpers (plain arrays) ---------------- */
  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function scale(a, s) { return [a[0] * s, a[1] * s, a[2] * s]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  }
  function len(a) { return Math.sqrt(dot(a, a)); }
  function norm(a) { var l = len(a); return l > 1e-12 ? scale(a, 1 / l) : [1, 0, 0]; }
  /* Rodrigues: rotate v around unit axis k by angle t */
  function rotAxis(v, k, t) {
    var c = Math.cos(t), s = Math.sin(t);
    var kv = cross(k, v), kd = dot(k, v);
    return [
      v[0] * c + kv[0] * s + k[0] * kd * (1 - c),
      v[1] * c + kv[1] * s + k[1] * kd * (1 - c),
      v[2] * c + kv[2] * s + k[2] * kd * (1 - c)
    ];
  }

  /* ---------------- tunable parameters ---------------- */
  var PARAMS = {
    band: {
      radius: 1.0,          /* centreline radius */
      radiusWobble: 0.06, radiusWobbleFreq: 3,
      waveAmp: 0.16, waveFreq: 2,          /* centreline rises/falls */
      width: 0.62,          /* ribbon width (full) */
      widthVary: 0.12, widthVaryFreq: 3, widthVaryPhase: 1.1,
      thickness: 0.10,      /* ribbon thickness (full) */
      twists: 3,            /* half-twists over one loop; odd = Möbius */
      profileExp: 4,        /* superellipse: 4 = rounded rectangle */
      nu: 360, nv: 48       /* segments: along length, around profile */
    },
    wrap: {
      /* A coil wound around the band itself, like a vine around a branch:
         its centreline is the band centreline plus an offset that circles
         it in the band's own (N, B) frame. Because the offset radius is
         always larger than the band's half-width + the tube radius, the
         wrap can never touch the band — clearance by construction.
         It threads the central hole every time the offset points inward. */
      coilTurns: 2.5,       /* revolutions around the band per loop;
                               2.5 (not 3) so the coil closes across the
                               Möbius frame flip (odd half-twists) */
      coilPhaseWobble: 0.3, coilPhaseWobbleFreq: 2,
      orbitR: 0.60,         /* offset radius from the band centreline */
      orbitRVary: 0.10, orbitRVaryFreq: 5, orbitRVaryPhase: 0.7,
      tubeA: 0.10, tubeB: 0.085,           /* elliptical tube section */
      tubeVary: 0.12, tubeVaryFreq: 4, tubeVaryPhase: 0.5,
      twists: 0,
      profileExp: 2,        /* ellipse */
      nu: 300, nv: 24
    }
  };

  /* ---------------- centre curves ---------------- */
  function bandCenter(u, P) {
    var r = P.radius + P.radiusWobble * Math.sin(P.radiusWobbleFreq * u);
    return [r * Math.cos(u), r * Math.sin(u), P.waveAmp * Math.sin(P.waveFreq * u)];
  }
  /* The band's own frames, cached per parameter set: the wrap coil is
     defined in this frame, so both surfaces share one frame field. */
  var _frameCache = { key: null, frames: null };
  function bandFrames(P) {
    var key = JSON.stringify(P);
    if (_frameCache.key !== key) {
      _frameCache = {
        key: key,
        frames: computeFrames(function (u) { return bandCenter(u, P); }, P.nu, P.twists)
      };
    }
    return _frameCache.frames;
  }
  /* frame at arbitrary u: linear interpolation between grid rings.
     The frame arrays carry nu+1 entries (the closing ring at u = 2π),
     so interpolation never wraps across the seam — the Möbius flip is
     a real ring in the table, not a jump. */
  function frameAt(frames, nu, u) {
    var f = Math.max(0, Math.min(nu, u / TAU * nu));
    /* t is measured from i0, not from floor(f): at f = nu exactly,
       i0 clamps to nu-1 and t must be 1 so the closing ring is returned. */
    var i0 = Math.min(Math.floor(f), nu - 1), i1 = i0 + 1, t = f - i0;
    function mix(a, b) {
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    }
    var C = mix(frames.C[i0], frames.C[i1]);
    var N = norm(mix(frames.N[i0], frames.N[i1]));
    var B = norm(mix(frames.B[i0], frames.B[i1]));
    return { C: C, N: N, B: B };
  }
  /* Wrap centreline: band centreline + a circling offset in the band's
     own frame. phase advances coilTurns revolutions per loop, with a
     slow wobble so the coil is irregular, not a perfect helix. */
  function wrapCenter(u, P, bandP) {
    var fr = frameAt(bandFrames(bandP || PARAMS.band), (bandP || PARAMS.band).nu, u);
    var ph = P.coilTurns * u + P.coilPhaseWobble * Math.sin(P.coilPhaseWobbleFreq * u);
    var r = P.orbitR * (1 + P.orbitRVary * Math.sin(P.orbitRVaryFreq * u + P.orbitRVaryPhase));
    var off = add(scale(fr.N, Math.cos(ph) * r), scale(fr.B, Math.sin(ph) * r));
    return add(fr.C, off);
  }

  /* ---------------- frames ----------------
     Parallel transport along the closed centreline, then a holonomy
     correction (the transported frame never quite closes on a non-planar
     curve — the residual angle is spread evenly over the loop), then
     the intentional progressive twist for the Möbius. */
  function computeFrames(center, nu, twistHalfTurns) {
    var C = [], T = [], N = [], B = [], i;
    for (i = 0; i < nu; i++) C.push(center(TAU * i / nu));
    for (i = 0; i < nu; i++) {
      T.push(norm(sub(C[(i + 1) % nu], C[(i - 1 + nu) % nu])));
    }
    var up = Math.abs(T[0][2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
    N.push(norm(cross(T[0], up)));
    for (i = 0; i < nu - 1; i++) {
      var axis = cross(T[i], T[i + 1]);
      var al = len(axis);
      if (al < 1e-9) { N.push(N[i].slice()); continue; }
      var ang = Math.acos(Math.max(-1, Math.min(1, dot(T[i], T[i + 1]))));
      N.push(rotAxis(N[i], scale(axis, 1 / al), ang));
    }
    /* holonomy: transport one more step (last ring -> first ring) and
       measure how far the frame drifted from where it started. */
    var axisE = cross(T[nu - 1], T[0]);
    var alE = len(axisE);
    var nEnd = N[nu - 1].slice();
    if (alE >= 1e-9) {
      var angE = Math.acos(Math.max(-1, Math.min(1, dot(T[nu - 1], T[0]))));
      nEnd = rotAxis(nEnd, scale(axisE, 1 / alE), angE);
    }
    var drift = Math.atan2(dot(cross(N[0], nEnd), T[0]), dot(N[0], nEnd));
    /* spread the correction evenly, then add the intentional twist. */
    for (i = 0; i < nu; i++) {
      var corr = -drift * (i / nu);
      var tw = twistHalfTurns * Math.PI * (i / nu);
      N[i] = rotAxis(rotAxis(N[i], T[i], corr), T[i], tw);
      B.push(cross(T[i], N[i]));
    }
    /* The closing ring (u = 2π) is returned as well, so callers that
       interpolate frames never have to wrap across the seam: the frame
       here is the transported frame plus the FULL twist, i.e. flipped
       for odd half-twists. nEnd is recomputed from the corrected last
       ring so the holonomy correction is included. */
    var axisC = cross(T[nu - 1], T[0]);
    var alC = len(axisC);
    var nClose = N[nu - 1].slice();
    if (alC >= 1e-9) {
      var angC = Math.acos(Math.max(-1, Math.min(1, dot(T[nu - 1], T[0]))));
      nClose = rotAxis(nClose, scale(axisC, 1 / alC), angC);
    }
    /* top up the holonomy correction to the full -drift (ring nu-1 only
       carries -(nu-1)/nu of it), then the REMAINING 1/nu of the twist:
       ring nu-1 already carries (nu-1)/nu of the twist, so adding the
       full twist here would flip the frame twice. */
    nClose = rotAxis(nClose, T[0], -drift / nu);
    nClose = rotAxis(nClose, T[0], twistHalfTurns * Math.PI / nu);
    return { C: C.concat([C[0]]), T: T.concat([T[0]]), N: N.concat([nClose]), B: B.concat([cross(T[0], nClose)]) };
  }

  /* superellipse profile: |x/a|^n + |y/b|^n = 1, n = exp.
     exp 2 = ellipse, exp 4 = rounded rectangle. */
  function profilePoint(a, b, exp, psi) {
    var c = Math.cos(psi), s = Math.sin(psi), p = 2 / exp;
    function sp(v) { return (v < 0 ? -1 : 1) * Math.pow(Math.abs(v), p); }
    return [a * sp(c), b * sp(s)];
  }

  /* ---------------- sweep builder (pure arrays, no THREE) ---------------- */
  function buildSweep(center, opts) {
    var nu = opts.nu, nv = opts.nv;
    var twists = opts.twists || 0;
    /* With odd half-twists the frame flips after one loop; the profile
       is 180°-symmetric, so the closing ring is ring 0 shifted by half
       the perimeter. nv must be even. */
    var shift = (twists % 2 !== 0) ? nv / 2 : 0;
    var frames = computeFrames(center, nu, twists);
    var ring = [], i, j;
    for (i = 0; i < nu; i++) {
      var u = TAU * i / nu;
      var a = opts.aAt(u), b = opts.bAt(u);
      var pts = [];
      for (j = 0; j < nv; j++) {
        var pr = profilePoint(a, b, opts.exp, TAU * j / nv);
        pts.push(add(add(frames.C[i], scale(frames.N[i], pr[0])), scale(frames.B[i], pr[1])));
      }
      ring.push(pts);
    }
    /* seam-aware position lookup: crossing the seam shifts j by `shift` */
    function gridPos(i, j) {
      var ii, jj = j;
      if (i < 0) { ii = nu - 1; jj = j - shift; }
      else if (i >= nu) { ii = 0; jj = j + shift; }
      else ii = i;
      jj = ((jj % nv) + nv) % nv;
      return ring[ii][jj];
    }
    var positions = [], normals = [], uvs = [];
    for (i = 0; i < nu; i++) {
      for (j = 0; j < nv; j++) {
        var p = ring[i][j];
        positions.push(p[0], p[1], p[2]);
        var du = sub(gridPos(i + 1, j), gridPos(i - 1, j));
        var dv = sub(gridPos(i, j + 1), gridPos(i, j - 1));
        var n = norm(cross(dv, du)); /* outward: (dP/dψ) × (dP/du) */
        normals.push(n[0], n[1], n[2]);
        uvs.push(i / nu, j / nv);
      }
    }
    function idx(i, j) {
      var ii, jj = j;
      if (i >= nu) { ii = 0; jj = j + shift; } else ii = i;
      jj = ((jj % nv) + nv) % nv;
      return ii * nv + jj;
    }
    var indices = [];
    for (i = 0; i < nu; i++) {
      for (j = 0; j < nv; j++) {
        var a0 = idx(i, j), b0 = idx(i + 1, j),
            c0 = idx(i + 1, j + 1), d0 = idx(i, j + 1);
        indices.push(a0, d0, b0, b0, d0, c0);
      }
    }
    return { positions: positions, normals: normals, uvs: uvs, indices: indices, nu: nu, nv: nv };
  }

  /* ---------------- the form: band + wrap ---------------- */
  function buildForm(params) {
    var P = params || PARAMS;
    var band = buildSweep(function (u) { return bandCenter(u, P.band); }, {
      nu: P.band.nu, nv: P.band.nv, twists: P.band.twists, exp: P.band.profileExp,
      aAt: function (u) {
        return (P.band.width * (1 + P.band.widthVary * Math.sin(P.band.widthVaryFreq * u + P.band.widthVaryPhase))) / 2;
      },
      bAt: function () { return P.band.thickness / 2; }
    });
    var wrap = buildSweep(function (u) { return wrapCenter(u, P.wrap, P.band); }, {
      nu: P.wrap.nu, nv: P.wrap.nv, twists: P.wrap.twists, exp: P.wrap.profileExp,
      aAt: function (u) { return P.wrap.tubeA * (1 + P.wrap.tubeVary * Math.sin(P.wrap.tubeVaryFreq * u + P.wrap.tubeVaryPhase)); },
      bAt: function (u) { return P.wrap.tubeB * (1 + P.wrap.tubeVary * Math.sin(P.wrap.tubeVaryFreq * u + P.wrap.tubeVaryPhase)); }
    });
    /* Centre the whole form on the origin: the coil's 2.5-turn winding
       makes the raw bounding box sit off-centre, so translate both
       solids by the combined bbox centre. Normals are unaffected. */
    var mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    [band, wrap].forEach(function (d) {
      for (var i = 0; i < d.positions.length; i += 3)
        for (var k = 0; k < 3; k++) {
          mn[k] = Math.min(mn[k], d.positions[i + k]);
          mx[k] = Math.max(mx[k], d.positions[i + k]);
        }
    });
    var c = [(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2];
    [band, wrap].forEach(function (d) {
      for (var i = 0; i < d.positions.length; i += 3) {
        d.positions[i] -= c[0]; d.positions[i + 1] -= c[1]; d.positions[i + 2] -= c[2];
      }
    });
    return { band: band, wrap: wrap, center: c };
  }

  /* ---------------- THREE wrapper ---------------- */
  function toGeometry(THREE, data) {
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(data.positions, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(data.normals, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(data.uvs, 2));
    g.setIndex(data.indices);
    return g;
  }

  var api = {
    PARAMS: PARAMS,
    bandCenter: bandCenter,
    wrapCenter: wrapCenter,
    buildSweep: buildSweep,
    buildForm: buildForm,
    toGeometry: toGeometry
  };
  root.IridescentForm = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
