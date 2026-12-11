/* Particle collisions drawn the way an event display shows them: jets of
   charged tracks that bend in the magnet, a few soft ones that curl up near
   the middle, dashed neutral ones that fly straight.
   Home: nothing until the first message is sent; then one event, different
   every time, draws itself out once behind the conversation. 404 page (data-game): a click collides at that point and a counter
   appears. It is not announced: the page just says nothing lives there.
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
       grape       missing energy: where something left unseen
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

  function build(ev) {
    var rng = rngFrom(ev.seed), size = Math.max(w, h), i, j;
    ev.tracks = [];
    var gauss = function () { return rng() + rng() + rng() - 1.5; };
    var any = function () { return rng() * Math.PI * 2; };
    /* Two jets roughly back to back: a few hadrons and a photon or two each. */
    var first = any();
    var jets = [first, first + Math.PI + gauss() * 0.5];
    for (j = 0; j < 2; j++) {
      var n = 3 + Math.floor(rng() * 2);
      for (i = 0; i < n; i++) track(ev, jets[j] + gauss() * 0.16, size * (0.5 + rng() * 3), Math.PI * 0.9, 'hadron', rng);
      var g = 1 + Math.floor(rng() * 2);
      for (i = 0; i < g; i++) track(ev, jets[j] + gauss() * 0.22, 0, 1, 'photon', rng);
    }
    var e = 1 + Math.floor(rng() * 2);
    for (i = 0; i < e; i++) track(ev, any(), size * (0.4 + rng()), Math.PI, 'electron', rng, size * (0.2 + rng() * 0.08));
    var mu = 1 + Math.floor(rng() * 2);
    for (i = 0; i < mu; i++) track(ev, any(), size * 8, 1, 'muon', rng);
    if (rng() < 0.6) track(ev, any(), 0, 1, 'missing', rng, size * (0.25 + rng() * 0.2));
    var soft = 2 + Math.floor(rng() * 3);
    for (i = 0; i < soft; i++) track(ev, any(), size * (0.02 + rng() * 0.05), Math.PI * (2 + rng() * 4), 'soft', rng);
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

  function size() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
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

  /* Home: where the collision happens. */
  function home() {
    var title = document.querySelector('.hero-title');
    if (title && title.offsetParent) {
      // In the gap between the headline and the line under it.
      var r = title.getBoundingClientRect(), sub = document.querySelector('.hero-sub');
      var below = sub ? sub.getBoundingClientRect().top : r.bottom;
      return [r.left + r.width / 2, (r.bottom + below) / 2];
    }
    return [w / 2, h * 0.42];
  }

  size();
  if (game) {
    document.addEventListener('pointerdown', function (e) {
      if (e.target.closest && e.target.closest('a,button')) return;
      collide(e.clientX, e.clientY);
      count++;
      if (counter) counter.textContent = count + (count === 1 ? ' collision' : ' collisions') + '. New supersymmetric particles: 0.';
    });
  } else {
    // The landing page stays clean. chat.js calls this on every message; the
    // first one collides, at the point between the greeting and the line
    // under it (measured now, while they are still on the page).
    var at = home(), fired = false;
    window.fireCollision = function () {
      if (fired) return;
      fired = true;
      collide(at[0], at[1]);
    };
  }

  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      var w0 = w, h0 = h;
      size();
      if (!game) { var title = document.querySelector('.hero-title'); if (title && title.offsetParent) at = home(); else at = [at[0] / w0 * w, at[1] / h0 * h]; if (events[0]) { events[0].x = at[0]; events[0].y = at[1]; } }
      for (var i = 0; i < events.length; i++) build(events[i]);
      redraw();
    }, 120);
  });
})();
