/* Particle collisions drawn the way an event display shows them: jets of
   charged tracks that bend in the magnet, a few soft ones that curl up near
   the middle, dashed neutral ones that fly straight.
   Home: nothing until the first message is sent; then one event, different
   every time, draws itself out once behind the conversation. 404 page (data-game): a click collides at that point and a counter
   is kept. It is not announced: the + cursor is the only hint.
   Nothing runs while the page is idle. No library. */
(function () {
  var canvas = document.getElementById('collision');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var game = canvas.hasAttribute('data-game');
  var counter = document.getElementById('collision-count');
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var events = [], raf = 0, w = 0, h = 0, count = 0, DRAW_MS = 900;

  function rngFrom(seed) { // mulberry32: an event redraws the same after a resize
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  /* One track: step along a circle of the given radius until it leaves the
     page, has turned as far as allowed, or is as long as allowed. radius 0
     means a straight line. */
  function track(ev, a, radius, maxTurn, kind, rng, maxLen) {
    var q = rng() < 0.5 ? -1 : 1, pts = [], x = 0, y = 0, turned = 0, ds = 5, n = 0;
    var steps = maxLen ? maxLen / ds : 1200;
    while (n++ < steps && turned < maxTurn &&
           ev.x + x > -20 && ev.x + x < w + 20 && ev.y + y > -20 && ev.y + y < h + 20) {
      pts.push(x, y);
      x += Math.cos(a) * ds; y += Math.sin(a) * ds;
      if (radius) { a += q * ds / radius; turned += ds / radius; if (kind === 'soft') radius *= 0.994; } // soft ones lose energy and spiral in
    }
    ev.tracks.push({ pts: pts, kind: kind });
  }

  /* Each colour is one kind of particle:
       lime        charged hadrons, the curved tracks of the jets
       blue        electrons: curved and short, they stop in the calorimeter
       orange      photons: neutral, so straight and dashed
       strawberry  muons: nearly straight, all the way out
       grape       missing energy: computed, the imbalance of everything else
     Soft particles that curl up near the collision stay grey.
     There are fewer hadrons than in a real event, so every kind shows. */
  var LOOK = {
    hadron: { c: '128,196,16', a: 0.5, w: 1.4 },
    electron: { c: '43,92,214', a: 0.55, w: 1.6 },
    photon: { c: '255,128,18', a: 0.6, w: 1.4, dash: [2, 7] },
    muon: { c: '214,28,84', a: 0.55, w: 2 },
    missing: { c: '111,63,176', a: 0.6, w: 2, dash: [10, 8] },
    soft: { c: '128,128,134', a: 0.28, w: 1 }
  };

  /* Momentum is conserved in the plane of the page, as it is across the beam
     in a real collision. Every particle gets a transverse momentum (in GeV);
     the first jet, the leptons and sometimes an unseen particle are thrown at
     random, and the second jet is whatever recoils against all of them, so
     the whole event sums to zero. The dashed grape line is then not thrown
     at all: it is minus the sum of what can be seen, and it is only drawn
     when that sum is clearly not zero. */
  var BEND = 0.07;      // radius of a track, in screen sizes per GeV: stiffer when faster
  var MET_MIN = 15;     // GeV of imbalance before missing energy is drawn
  var MET_LEN = 0.004;  // its length, in screen sizes per GeV

  function build(ev) {
    var rng = rngFrom(ev.seed), size = Math.max(w, h), i;
    ev.tracks = [];
    var gauss = function () { return rng() + rng() + rng() - 1.5; };
    var any = function () { return rng() * Math.PI * 2; };
    var seen = [], sx = 0, sy = 0; // sx, sy: the momentum thrown so far
    var add = function (kind, a, pt) {
      seen.push({ kind: kind, a: a, pt: pt });
      sx += Math.cos(a) * pt; sy += Math.sin(a) * pt;
    };

    /* The first jet: a few hadrons and a photon or two around one direction. */
    var first = any();
    var n = 3 + Math.floor(rng() * 2), g = 1 + Math.floor(rng() * 2);
    for (i = 0; i < n; i++) add('hadron', first + gauss() * 0.16, 8 + rng() * 32);
    for (i = 0; i < g; i++) add('photon', first + gauss() * 0.22, 5 + rng() * 20);
    var e = 1 + Math.floor(rng() * 2);
    for (i = 0; i < e; i++) add('electron', any(), 15 + rng() * 25);
    var mu = 1 + Math.floor(rng() * 2);
    for (i = 0; i < mu; i++) add('muon', any(), 15 + rng() * 30);
    var soft = 2 + Math.floor(rng() * 3);
    for (i = 0; i < soft; i++) add('soft', any(), 0.3 + rng() * 0.7);
    /* Sometimes something leaves unseen (a neutrino, say). It carries
       momentum like the rest but is never drawn. */
    if (rng() < 0.6) { var ia = any(), ip = 30 + rng() * 60; sx += Math.cos(ia) * ip; sy += Math.sin(ia) * ip; }

    /* The second jet recoils against everything above: its pieces are spread
       around one direction, then turned and scaled together so the event's
       total is exactly zero. */
    var recoil = [], rx = 0, ry = 0;
    n = 3 + Math.floor(rng() * 2); g = 1 + Math.floor(rng() * 2);
    for (i = 0; i < n + g; i++) {
      var piece = { kind: i < n ? 'hadron' : 'photon', a: gauss() * (i < n ? 0.16 : 0.22), pt: i < n ? 8 + rng() * 32 : 5 + rng() * 20 };
      recoil.push(piece); rx += Math.cos(piece.a) * piece.pt; ry += Math.sin(piece.a) * piece.pt;
    }
    var turn = Math.atan2(-sy, -sx) - Math.atan2(ry, rx), scale = Math.sqrt((sx * sx + sy * sy) / (rx * rx + ry * ry));
    for (i = 0; i < recoil.length; i++) seen.push({ kind: recoil[i].kind, a: recoil[i].a + turn, pt: recoil[i].pt * scale });

    /* Draw what can be seen, and add it up. */
    var vx = 0, vy = 0;
    for (i = 0; i < seen.length; i++) {
      var p = seen[i], r = size * BEND * p.pt;
      vx += Math.cos(p.a) * p.pt; vy += Math.sin(p.a) * p.pt;
      if (p.kind === 'hadron') track(ev, p.a, r, Math.PI * 0.9, 'hadron', rng);
      else if (p.kind === 'photon') track(ev, p.a, 0, 1, 'photon', rng);
      else if (p.kind === 'electron') track(ev, p.a, r, Math.PI, 'electron', rng, size * (0.2 + rng() * 0.08));
      else if (p.kind === 'muon') track(ev, p.a, r, 1, 'muon', rng);
      else track(ev, p.a, r, Math.PI * (2 + rng() * 4), 'soft', rng);
    }
    /* Missing energy: what it takes to balance the visible tracks. */
    var met = Math.sqrt(vx * vx + vy * vy);
    ev.seen = seen; ev.met = met;
    if (met > MET_MIN) track(ev, Math.atan2(-vy, -vx), 0, 1, 'missing', rng, size * MET_LEN * met);
  }

  function drawEvent(ev, f) {
    for (var i = 0; i < ev.tracks.length; i++) {
      var t = ev.tracks[i], look = LOOK[t.kind], n = Math.floor(t.pts.length / 2 * f) * 2;
      if (n < 4) continue;
      ctx.beginPath();
      ctx.moveTo(ev.x + t.pts[0], ev.y + t.pts[1]);
      for (var k = 2; k < n; k += 2) ctx.lineTo(ev.x + t.pts[k], ev.y + t.pts[k + 1]);
      ctx.setLineDash(look.dash || []);
      ctx.lineWidth = look.w;
      ctx.strokeStyle = 'rgba(' + look.c + ',' + look.a + ')';
      ctx.stroke();
    }
  }

  function frame(now) {
    var busy = false;
    ctx.clearRect(0, 0, w, h);
    for (var i = 0; i < events.length; i++) {
      var p = still ? 1 : Math.min(1, (now - events[i].start) / DRAW_MS);
      if (p < 1) busy = true;
      drawEvent(events[i], 1 - Math.pow(1 - p, 3));
    }
    raf = busy ? requestAnimationFrame(frame) : 0; // stops itself: no idle loop
  }
  function redraw() { if (!raf) raf = requestAnimationFrame(frame); }

  /* The canvas is as tall as the window has ever been at this width. On a
     phone the window shrinks while the keyboard is open; the drawing must
     not shrink or move with it. */
  function size() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w1 = window.innerWidth, h1 = Math.max(w1 === w ? h : 0, window.innerHeight); // a new width starts over
    if (w1 === w && h1 === h) return; // nothing to do, and resizing would wipe the drawing
    w = w1; h = h1;
    canvas.style.height = h + 'px';
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function collide(x, y) {
    var ev = { x: x, y: y, seed: Math.floor(Math.random() * 2147483647), start: performance.now() };
    build(ev);
    events.push(ev);
    if (events.length > 1) events.shift(); // one collision on screen at a time
    redraw();
  }

  /* Home: the collision happens in the middle of the window, a little above
     centre, on any screen. */
  function home() { return [w / 2, h * 0.43]; }

  size();
  if (game) {
    document.addEventListener('pointerdown', function (e) {
      if (e.target.closest && e.target.closest('a,button')) return;
      collide(e.clientX, e.clientY);
      count++;
      if (counter) counter.textContent = count + (count === 1 ? ' collision' : ' collisions') + '. New supersymmetric particles found: 0.';
    });
  } else {
    // The landing page stays clean. chat.js calls this on every message; the
    // first one collides.
    var fired = false;
    window.fireCollision = function () {
      if (fired) return;
      fired = true;
      size(); // the keyboard may be open: keep the full height
      var at = home();
      collide(at[0], at[1]);
    };
  }

  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      var w0 = w, h0 = h;
      size();
      if (w === w0 && h === h0) return; // only the keyboard opened or closed
      if (!game && events[0]) { var at = home(); events[0].x = at[0]; events[0].y = at[1]; }
      for (var i = 0; i < events.length; i++) build(events[i]);
      redraw();
    }, 120);
  });
})();
