/* Particle collisions drawn the way an event display shows them, looking
   along the beam: jets of charged tracks that bend in the magnet, slow ones
   that go round near the middle, dashed neutral ones that fly straight.
   Each one is a real kind of event (jets, a W, a Z, a top pair, now and then
   a Higgs) with momentum conserved across the beam.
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

  /* The page is CMS seen along the beam, 15 m across the longer side. Inside
     the solenoid (3 m) the field is 3.8 T and a charged track is an arc of
     radius pT / (0.3 B): about 0.88 m per GeV, so only slow particles visibly
     curl. Outside it nothing bends, except muons: in the iron of the return
     yoke (out to 7.5 m) the field points the other way at about half the
     strength, so a muon bends back. That is the S of a CMS muon. */
  var METRE = 1 / 15;                  // in screen sizes
  var SOLENOID = 3 * METRE, YOKE = 7.5 * METRE;
  var BEND = METRE / (0.3 * 3.8);      // track radius per GeV, in screen sizes
  var SLOW = 4;                        // GeV: below this a hadron has turned so far that it would cross the page backwards

  /* One track from the collision point. p: { a: direction, pt: GeV, q: charge
     (0 for neutral), kind, len: longest it may be }. */
  function track(ev, p) {
    var size = Math.max(w, h), rs = SOLENOID * size, ry = YOKE * size;
    var r = p.q ? BEND * size * p.pt : 0, loops = r && 2 * r < rs; // too slow to leave the magnet: it goes round
    var pts = [], x = 0, y = 0, a = p.a, turned = 0, ds = 4, n = 0;
    var steps = p.len ? p.len / ds : 1500;
    while (n++ < steps && ev.x + x > -20 && ev.x + x < w + 20 && ev.y + y > -20 && ev.y + y < h + 20) {
      pts.push(x, y);
      x += Math.cos(a) * ds; y += Math.sin(a) * ds;
      if (!r) continue;
      var d = Math.sqrt(x * x + y * y), k = 0;
      if (d < rs) k = p.q / r;
      else if (p.kind === 'muon' && d < ry) k = -p.q / (2 * r);
      if (d >= rs && p.kind === 'hadron' && p.pt < SLOW) break; // a slow hadron ends in the calorimeter
      a += k * ds; turned += Math.abs(k) * ds;
      if (loops && turned >= Math.PI * 2) { pts.push(0, 0); break; }
    }
    ev.tracks.push({ pts: pts, kind: p.kind === 'hadron' && loops ? 'soft' : p.kind });
  }

  /* Each colour is one kind of particle:
       lime        charged hadrons, the tracks of the jets
       blue        electrons: short, they stop in the calorimeter
       orange      photons: neutral, so straight and dashed
       strawberry  muons: all the way out, bending back outside the magnet
       grape       missing energy: computed, the imbalance of everything else
     Slow particles that go round near the collision stay grey.
     There are fewer hadrons than in a real jet, so the page stays clean. */
  var LOOK = {
    hadron: { c: '128,196,16', a: 0.5, w: 1.4 },
    electron: { c: '43,92,214', a: 0.55, w: 1.6 },
    photon: { c: '255,128,18', a: 0.6, w: 1.4, dash: [2, 7] },
    muon: { c: '214,28,84', a: 0.55, w: 2 },
    missing: { c: '111,63,176', a: 0.6, w: 2, dash: [10, 8] },
    soft: { c: '128,128,134', a: 0.28, w: 1 }
  };

  /* Four-vectors [px, py, pz, E] in GeV, and a two-body decay: isotropic in
     the parent's rest frame, then boosted to where the parent was going. */
  function decay(parent, M, m1, m2, rng) {
    var ps = Math.sqrt(Math.max(0, (M * M - (m1 + m2) * (m1 + m2)) * (M * M - (m1 - m2) * (m1 - m2)))) / (2 * M);
    var c = 2 * rng() - 1, sn = Math.sqrt(1 - c * c), phi = rng() * Math.PI * 2;
    var u = [ps * sn * Math.cos(phi), ps * sn * Math.sin(phi), ps * c];
    var out = [[u[0], u[1], u[2], Math.sqrt(ps * ps + m1 * m1)], [-u[0], -u[1], -u[2], Math.sqrt(ps * ps + m2 * m2)]];
    var bx = parent[0] / parent[3], by = parent[1] / parent[3], bz = parent[2] / parent[3], b2 = bx * bx + by * by + bz * bz;
    if (b2 > 0) {
      var g = 1 / Math.sqrt(1 - b2);
      for (var i = 0; i < 2; i++) {
        var d = out[i], bp = bx * d[0] + by * d[1] + bz * d[2], f = (g - 1) * bp / b2 + g * d[3];
        out[i] = [d[0] + bx * f, d[1] + by * f, d[2] + bz * f, g * (d[3] + bp)];
      }
    }
    return out;
  }
  /* A particle of mass M moving across the beam with momentum pt. */
  function across(M, pt, phi) { return [pt * Math.cos(phi), pt * Math.sin(phi), 0, Math.sqrt(M * M + pt * pt)]; }

  var MW = 80.4, MZ = 91.2, MT = 172.5, MH = 125;
  var MET_MIN = 15;     // GeV of imbalance before missing energy is drawn
  var MET_LEN = 0.004;  // its length, in screen sizes per GeV

  /* One collision. First the hard process, as a short list of what came out:
     quarks and gluons (which become jets), leptons, photons and neutrinos.
     Every process starts with no momentum across the beam and every decay
     conserves it, so the list sums to zero. The kinds, and how often:
       two jets, sometimes a third        42%
       W to a lepton and a neutrino       22%
       Z to two leptons                   14%
       a top-quark pair                   20.6%
       Higgs to two photons                0.8%
       Higgs to four muons                 0.6%
       supersymmetry                       0%, as observed
     In the real machine jets outnumber the rest by many orders of magnitude;
     this is closer to what a trigger keeps, so that every kind shows. */
  function hard(rng) {
    var out = [], any = function () { return rng() * Math.PI * 2; };
    var sign = function () { return rng() < 0.5 ? -1 : 1; };
    var put = function (kind, v, q) { out.push({ kind: kind, x: v[0], y: v[1], q: q || 0 }); };
    var lepton = function () { return rng() < 0.5 ? 'muon' : 'electron'; };
    /* A heavy particle rarely comes out at rest: it recoils against a jet. */
    var boson = function (M) {
      var qt = Math.min(80, -12 * Math.log(1 - rng())), phi = any();
      if (qt < 8) qt = 0; else put('parton', [-qt * Math.cos(phi), -qt * Math.sin(phi)]);
      return across(M, qt, phi);
    };
    var wToLeptons = function (W) { var d = decay(W, MW, 0, 0, rng); put(lepton(), d[0], sign()); put('neutrino', d[1]); };
    var zToLeptons = function (Z, M, kind) { var d = decay(Z, M, 0, 0, rng); put(kind, d[0], 1); put(kind, d[1], -1); };
    var u = rng(), d, name;

    if (u < 0.006) {
      name = 'H to 4 muons';
      var m2 = 12 + rng() * 20; // the second Z is off its mass
      d = decay(boson(MH), MH, MZ, m2, rng);
      zToLeptons(d[0], MZ, 'muon'); zToLeptons(d[1], m2, 'muon');
    } else if (u < 0.014) {
      name = 'H to 2 photons';
      d = decay(boson(MH), MH, 0, 0, rng); put('photon', d[0]); put('photon', d[1]);
    } else if (u < 0.22) {
      name = 'top pair';
      var pt = Math.min(250, 30 - 60 * Math.log(1 - rng())), phi = any(), both = rng() < 0.3;
      for (var i = 0; i < 2; i++) {
        d = decay(across(MT, pt, phi + i * Math.PI), MT, 0, MW, rng); // top to a b quark and a W
        put('parton', d[0]);
        if (i === 0 || both) wToLeptons(d[1]);
        else { d = decay(d[1], MW, 0, 0, rng); put('parton', d[0]); put('parton', d[1]); }
      }
    } else if (u < 0.36) {
      name = 'Z'; zToLeptons(boson(MZ), MZ, lepton());
    } else if (u < 0.58) {
      name = 'W'; wToLeptons(boson(MW));
    } else {
      name = 'jets';
      /* Jet momenta fall off steeply: most are near the threshold. */
      var pj = Math.min(300, 30 * Math.pow(1 - rng(), -0.3)), a1 = any();
      var j1 = [pj * Math.cos(a1), pj * Math.sin(a1)], j3 = [0, 0];
      if (rng() < 0.25) { var p3 = pj * (0.15 + rng() * 0.25), a3 = any(); j3 = [p3 * Math.cos(a3), p3 * Math.sin(a3)]; put('parton', j3); }
      put('parton', j1); put('parton', [-j1[0] - j3[0], -j1[1] - j3[1]]);
    }
    return { name: name, out: out };
  }

  /* A quark or gluon becomes a jet: one leading particle and a tail of softer
     ones, more of them the harder the jet, the soft ones at wider angles. A
     photon or two stand in for the neutral pions. The pieces are turned and
     scaled together so they add up to exactly the parton's momentum. */
  function jet(px, py, most, rng, seen) {
    var P = Math.sqrt(px * px + py * py), gauss = function () { return rng() + rng() + rng() - 1.5; };
    var charged = Math.max(2, Math.min(most, Math.round(1.5 + Math.log(Math.max(P, 5) / 5))));
    var n = P < 6 ? 1 : charged + (P > 15 ? 1 : 0) + (P > 60 ? 1 : 0);
    var pieces = [], left = 1, sx = 0, sy = 0, q = rng() < 0.5 ? -1 : 1, i;
    for (i = 0; i < n; i++) {
      var z = i === n - 1 ? left : left * (0.35 + rng() * 0.3); left -= z;
      var neutral = n > charged && (i === 1 || (i === 3 && n - charged > 1));
      var a = n === 1 ? 0 : gauss() * Math.min(0.35, 0.05 + 0.5 / (z * P));
      pieces.push({ kind: neutral ? 'photon' : 'hadron', a: a, pt: z, q: neutral ? 0 : (q = -q) });
      sx += Math.cos(a) * z; sy += Math.sin(a) * z;
    }
    var turn = Math.atan2(py, px) - Math.atan2(sy, sx), scale = P / Math.sqrt(sx * sx + sy * sy);
    for (i = 0; i < n; i++) { pieces[i].a += turn; pieces[i].pt *= scale; seen.push(pieces[i]); }
  }

  function build(ev) {
    var rng = rngFrom(ev.seed), size = Math.max(w, h), i;
    ev.tracks = [];
    var h0 = hard(rng), seen = [], partons = 0, ux = 0, uy = 0;
    for (i = 0; i < h0.out.length; i++) if (h0.out[i].kind === 'parton') partons++;
    for (i = 0; i < h0.out.length; i++) {
      var o = h0.out[i];
      if (o.kind === 'parton') jet(o.x, o.y, Math.max(2, Math.round(8 / partons)), rng, seen);
      else if (o.kind === 'neutrino') { ux += o.x; uy += o.y; } // leaves unseen
      else seen.push({ kind: o.kind, a: Math.atan2(o.y, o.x), pt: Math.sqrt(o.x * o.x + o.y * o.y), q: o.q });
    }
    /* The rest of the two protons: slow pairs of opposite charge that go
       round in the magnet. Each pair's momenta cancel. */
    var pairs = 1 + Math.floor(rng() * 2);
    for (i = 0; i < pairs; i++) {
      var sa = rng() * Math.PI * 2, sp = 0.3 + rng() * 0.6;
      seen.push({ kind: 'soft', a: sa, pt: sp, q: 1 }, { kind: 'soft', a: sa + Math.PI, pt: sp, q: -1 });
    }

    /* And a few faster ones thrown out of the same debris, again in pairs
       that cancel, so that even a lone W is not alone on the page. */
    pairs = 2 + Math.floor(rng() * 2);
    for (i = 0; i < pairs; i++) {
      var ha = rng() * Math.PI * 2, hp = 4 + rng() * 5;
      seen.push({ kind: 'hadron', a: ha, pt: hp, q: 1 }, { kind: 'hadron', a: ha + Math.PI, pt: hp, q: -1 });
    }

    /* Draw what can be seen, and add it up. */
    var vx = 0, vy = 0;
    for (i = 0; i < seen.length; i++) {
      var p = seen[i];
      vx += Math.cos(p.a) * p.pt; vy += Math.sin(p.a) * p.pt;
      if (p.kind === 'electron') p.len = size * (0.2 + rng() * 0.08); // stops in the calorimeter
      track(ev, p);
    }
    /* Missing energy is not thrown: it is what it takes to balance the
       visible tracks, drawn only when they clearly do not balance. */
    var met = Math.sqrt(vx * vx + vy * vy);
    ev.process = h0.name; ev.seen = seen; ev.unseen = [ux, uy]; ev.met = met;
    if (met > MET_MIN) track(ev, { kind: 'missing', a: Math.atan2(-vy, -vx), pt: met, q: 0, len: size * MET_LEN * met });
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
