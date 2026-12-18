/* ==========================================================================
   Fondo interactivo · Hilton Garden Inn Montevideo
   Ondas topográficas en azul cielo + polvo suspendido + resplandor que sigue
   al puntero. Versión optimizada:
     · El resplandor es un div compuesto por GPU (.bg-pointer); el canvas sólo
       dibuja líneas y polvo (sin gradientes de pantalla completa por frame).
     · Se dibuja a ~36 fps (suficiente para un fondo lento) con DPR y tamaño
       limitados, y se pausa cuando la pestaña está oculta, cuando hay un
       overlay/diálogo abierto o cuando el hero tapa el fondo.
     · Deriva idle, parallax de scroll, ondas alrededor del puntero y pulsos
       al hacer clic/tap. Con prefers-reduced-motion dibuja un cuadro estático.
   ========================================================================== */
(function () {
  'use strict';

  var canvas = document.getElementById('bgCanvas');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  if (!ctx) return;
  var glowEl = document.getElementById('bgPointer');
  var doc = document, win = window, html = doc.documentElement;

  var TAU = Math.PI * 2;
  var SKY = '185,212,238';
  var IVORY = '242,238,229';
  var IDLE_AFTER = 2600;
  var FRAME_MS = 28; /* ~36 fps */

  var mqReduce = win.matchMedia ? win.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function prefersReduced() { return !!(mqReduce && mqReduce.matches); }
  function nowMs() { return win.performance ? win.performance.now() : Date.now(); }

  var W = 0, H = 0, dpr = 1, step = 36, compact = false;
  var lines = [], motes = [];
  var ring = { x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0 };
  var ripples = [];
  var scrollTarget = 0, scrollSmooth = 0;

  var running = false, rafId = 0, lastDraw = 0, prevNow = 0, clock = 0;
  var built = false;

  function rand(a, b) { return a + Math.random() * (b - a); }
  function mod(n, m) { return ((n % m) + m) % m; }

  /* ---------- Construcción de la escena según el viewport ---------- */
  function build() {
    var w = Math.max(320, win.innerWidth || 1280);
    var h = Math.max(320, win.innerHeight || 720);
    compact = w < 640;
    dpr = Math.min(win.devicePixelRatio || 1, compact ? 1.4 : 1.5, 1920 / w, 1200 / h);
    dpr = Math.max(0.7, dpr);
    W = w; H = h;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (!built) {
      ring.x = ring.tx = w * 0.6;
      ring.y = ring.ty = h * 0.42;
    }

    var count = compact ? 18 : (w < 1100 ? 26 : 32);
    var spacing = (h + 140) / count;
    lines = [];
    for (var i = 0; i < count; i++) {
      var accent = (i % 5 === 0);
      lines.push({
        base: -70 + (i + 0.5) * spacing + rand(-4, 4),
        amp1: rand(14, 32) * (compact ? 0.82 : 1) * (0.72 + h / 1800),
        amp2: rand(5, 14) * (compact ? 0.85 : 1),
        f1: rand(0.0022, 0.0044) / (compact ? 1.25 : 1),
        f2: rand(0.0056, 0.0092) / (compact ? 1.2 : 1),
        s1: rand(0.16, 0.32) * (Math.random() < 0.5 ? -1 : 1),
        s2: rand(0.22, 0.44),
        ph1: rand(0, TAU),
        ph2: rand(0, TAU),
        drift: rand(0, TAU),
        alpha: accent ? rand(0.1, 0.15) : rand(0.038, 0.085),
        tint: (i % 8 === 4) ? IVORY : SKY,
        lw: accent ? 1.3 : 1.0
      });
    }

    var mCount = compact ? 12 : 20;
    motes = [];
    for (var j = 0; j < mCount; j++) {
      motes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: rand(0.55, 1.7),
        vx: rand(-1.4, 1.4),
        vy: rand(-1.1, 0.9),
        a: rand(0.1, 0.3),
        ph: rand(0, TAU),
        depth: rand(0.35, 1.5),
        sky: Math.random() < 0.3
      });
    }
    step = compact ? 50 : 36;
    built = true;
  }

  /* ---------- Dibujo ---------- */
  function drawLines(t, now, px, py, animated) {
    var timePhase = t + scrollSmooth * 0.00024;
    var R = compact ? 145 : 225;
    var R2 = R * R * 0.9;
    var reach = R * 1.92;
    var reach2 = reach * reach;

    for (var li = 0; li < lines.length; li++) {
      var L = lines[li];
      ctx.beginPath();
      var prevX = -step, prevY = 0, first = true;

      for (var x = -step; x <= W + step + 0.5; x += step) {
        var y = L.base
          + Math.sin(x * L.f1 + timePhase * L.s1 * 2.1 + L.ph1 + li * 0.34) * L.amp1
          + Math.sin(x * L.f2 - timePhase * L.s2 * 2.5 + L.ph2 + li * 0.21) * L.amp2
          + Math.sin(timePhase * 0.42 + L.drift) * 7;

        var dx = x - px, dy = y - py;
        var d2 = dx * dx + dy * dy;
        if (d2 < reach2) {
          var d = Math.sqrt(d2) || 0.0001;
          var infl = Math.exp(-d2 / R2);
          var dir = dy >= 0 ? 1 : -1;
          y += (Math.sin(d * 0.031 - timePhase * 2.4) * 24 + dir * 22) * infl;
        }

        if (animated && ripples.length) {
          for (var r = 0; r < ripples.length; r++) {
            var rp = ripples[r];
            var age = (now - rp.t) / 1000;
            var rdx = x - rp.x, rdy = y - rp.y;
            var rd2 = rdx * rdx + rdy * rdy;
            if (rd2 < 384400) { /* 620² */
              var rd = Math.sqrt(rd2) || 0.0001;
              var fade = Math.max(0, 1 - age / 1.15) * Math.exp(-rd / 300);
              y += Math.sin(rd * 0.05 - age * 10) * 34 * fade;
            }
          }
        }

        if (first) {
          ctx.moveTo(x, y);
          prevX = x; prevY = y; first = false;
        } else {
          ctx.quadraticCurveTo(prevX, prevY, (prevX + x) * 0.5, (prevY + y) * 0.5);
          prevX = x; prevY = y;
        }
      }
      ctx.lineTo(prevX, prevY);
      ctx.strokeStyle = 'rgba(' + L.tint + ',' + L.alpha.toFixed(3) + ')';
      ctx.lineWidth = L.lw;
      ctx.stroke();
    }
  }

  function drawMotes(t) {
    for (var i = 0; i < motes.length; i++) {
      var m = motes[i];
      var x = mod(m.x + m.vx * t + Math.sin(t * 0.35 + m.ph) * 18, W + 40) - 20;
      var y = mod(m.y + m.vy * t + Math.sin(t * 0.27 + m.ph * 1.7) * 12 + scrollSmooth * 0.045 * m.depth, H + 40) - 20;
      var tw = 0.55 + 0.45 * Math.sin(t * 0.8 + m.ph);
      ctx.beginPath();
      ctx.arc(x, y, m.r, 0, TAU);
      ctx.fillStyle = 'rgba(' + (m.sky ? SKY : IVORY) + ',' + (m.a * tw).toFixed(3) + ')';
      ctx.fill();
    }
  }

  function setGlow(px, py) {
    if (glowEl) glowEl.style.transform = 'translate3d(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px,0)';
  }

  function drawScene(t, now, dt, animated) {
    /* Objetivo del resplandor: puntero o deriva idle */
    if (!ring.hasPointer || (now - ring.lastMove) > IDLE_AFTER) {
      ring.tx = W * (0.5 + 0.24 * Math.sin(t * 0.13));
      ring.ty = H * (0.46 + 0.18 * Math.cos(t * 0.105));
    }
    var k = animated && dt ? 1 - Math.exp(-dt / 0.26) : 1;
    ring.x += (ring.tx - ring.x) * k;
    ring.y += (ring.ty - ring.y) * k;
    if (animated && dt) scrollSmooth += (scrollTarget - scrollSmooth) * (1 - Math.exp(-dt / 0.18));
    else scrollSmooth = scrollTarget;

    if (animated) {
      while (ripples.length && (now - ripples[0].t) > 1300) ripples.shift();
    }

    setGlow(ring.x, ring.y);
    ctx.clearRect(0, 0, W, H);
    drawLines(t, now, ring.x, ring.y, animated);
    drawMotes(t);
  }

  /* ---------- Loop principal (~36 fps, pausable) ---------- */
  function shouldSkip() {
    return doc.hidden || html.classList.contains('lock') || (win.pageYOffset || 0) < 2;
  }

  function tick(now) {
    if (!running) return;
    rafId = win.requestAnimationFrame(tick);
    if (now - lastDraw < FRAME_MS) return;
    lastDraw = now;
    if (shouldSkip()) { prevNow = 0; return; }
    var dt = prevNow ? Math.min(0.08, (now - prevNow) / 1000) : 0;
    prevNow = now;
    clock += dt;
    drawScene(clock, now, dt, true);
  }

  function start() {
    if (running) return;
    if (prefersReduced()) { drawStatic(); return; }
    if (typeof ring.x !== 'number' || !built) build();
    running = true;
    prevNow = 0;
    lastDraw = 0;
    rafId = win.requestAnimationFrame(tick);
  }

  function stop() {
    running = false;
    if (rafId) { win.cancelAnimationFrame(rafId); rafId = 0; }
  }

  function drawStatic() {
    if (!built) build();
    ring.x = ring.tx;
    ring.y = ring.ty;
    scrollSmooth = scrollTarget;
    setGlow(ring.x, ring.y);
    ctx.clearRect(0, 0, W, H);
    drawLines(9.5, nowMs(), ring.x, ring.y, false);
    drawMotes(9.5);
  }

  /* ---------- Interacción ---------- */
  win.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch' && e.isPrimary === false) return;
    ring.tx = e.clientX; ring.ty = e.clientY;
    ring.hasPointer = true;
    ring.lastMove = nowMs();
    if (prefersReduced()) { /* cuadro estático sigue al puntero sin animar */ ring.x = ring.tx; ring.y = ring.ty; setGlow(ring.x, ring.y); }
  }, { passive: true });

  win.addEventListener('pointerdown', function (e) {
    if (prefersReduced()) return;
    ring.tx = e.clientX; ring.ty = e.clientY;
    ring.hasPointer = true;
    ring.lastMove = nowMs();
    ripples.push({ x: e.clientX, y: e.clientY, t: nowMs() });
    if (ripples.length > 3) ripples.shift();
  }, { passive: true });

  win.addEventListener('scroll', function () {
    scrollTarget = win.pageYOffset || html.scrollTop || 0;
  }, { passive: true });

  /* ---------- Pausa, resize y preferencias ---------- */
  doc.addEventListener('visibilitychange', function () {
    if (doc.hidden) stop();
    else if (!running) start();
  });

  var resizeTimer = 0;
  win.addEventListener('resize', function () {
    win.clearTimeout(resizeTimer);
    resizeTimer = win.setTimeout(function () {
      build();
      if (prefersReduced()) { stop(); drawStatic(); }
    }, 180);
  });

  if (mqReduce && typeof mqReduce.addEventListener === 'function') {
    mqReduce.addEventListener('change', function () {
      if (prefersReduced()) { stop(); drawStatic(); } else { start(); }
    });
  }

  build();
  if (prefersReduced()) drawStatic();
  else start();
})();
