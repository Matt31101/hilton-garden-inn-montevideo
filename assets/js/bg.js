/* ==========================================================================
   Fondo interactivo · Hilton Garden Inn Montevideo
   Ondas topográficas en azul cielo + polvo suspendido + resplandor que sigue
   al puntero. Canvas 2D fijo detrás del contenido (pointer-events: none).
   Se pausa con la pestaña oculta y dibuja un cuadro estático con
   prefers-reduced-motion.
   ========================================================================== */
(function () {
  'use strict';

  var canvas = document.getElementById('bgCanvas');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  var TAU = Math.PI * 2;
  var SKY = '185,212,238';
  var IVORY = '242,238,229';
  var IDLE_AFTER = 2600;

  var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var prefersReduced = function () { return mqReduce.matches; };

  var W = 0, H = 0, dpr = 1, step = 30;
  var lines = [], motes = [];
  var pointer = { x: 0, y: 0, tx: 0, ty: 0, hasPointer: false, lastMove: -1e9 };
  var ripples = [];
  var scrollTarget = 0, scrollSmooth = 0;
  var running = false, rafId = 0, startTime = 0, built = false;

  function rand(a, b) { return a + Math.random() * (b - a); }
  function mod(n, m) { return ((n % m) + m) % m; }

  /* ---------- Construcción de la escena según el viewport ---------- */
  function build() {
    var w = Math.max(320, window.innerWidth || 1280);
    var h = Math.max(320, window.innerHeight || 720);
    dpr = Math.min(window.devicePixelRatio || 1, w < 720 ? 1.5 : 1.75, 2560 / w, 1600 / h);
    dpr = Math.max(0.7, dpr);
    W = w; H = h;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (!pointer.hasPointer && !built) {
      pointer.x = pointer.tx = w * 0.6;
      pointer.y = pointer.ty = h * 0.42;
    }

    var compact = w < 640;
    var count = compact ? 22 : (w < 1100 ? 30 : 38);
    var spacing = (h + 140) / count;
    lines = [];
    for (var i = 0; i < count; i++) {
      var accent = (i % 6 === 0);
      lines.push({
        base: -70 + (i + 0.5) * spacing + rand(-4, 4),
        amp1: rand(13, 30) * (compact ? 0.82 : 1) * (0.72 + h / 1800),
        amp2: rand(5, 13) * (compact ? 0.85 : 1),
        f1: rand(0.0022, 0.0044) / (compact ? 1.25 : 1),
        f2: rand(0.0056, 0.0092) / (compact ? 1.2 : 1),
        s1: rand(0.16, 0.32) * (Math.random() < 0.5 ? -1 : 1),
        s2: rand(0.22, 0.44),
        ph1: rand(0, TAU),
        ph2: rand(0, TAU),
        drift: rand(0, TAU),
        alpha: accent ? rand(0.085, 0.13) : rand(0.032, 0.075),
        tint: (i % 9 === 4) ? IVORY : SKY,
        lw: accent ? 1.25 : 0.95
      });
    }

    var mCount = compact ? 14 : 24;
    motes = [];
    for (var m = 0; m < mCount; m++) {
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
    step = compact ? 46 : 30;
    built = true;
  }

  /* ---------- Dibujo de las ondas ---------- */
  function strokeField(t, now, px, py, animated) {
    var timePhase = prefersReduced() ? 8.0 : t + scrollSmooth * 0.00024;
    var compact = W < 640;
    var R = compact ? 150 : 235;
    var R2 = R * R * 0.9;
    var reach = R * 1.92;
    var reach2 = reach * reach;

    /* Resplandor suave que acompaña al puntero */
    var g = ctx.createRadialGradient(px, py, 0, px, py, Math.max(W, H) * 0.36);
    g.addColorStop(0, 'rgba(' + SKY + ',0.10)');
    g.addColorStop(0.38, 'rgba(' + SKY + ',0.04)');
    g.addColorStop(1, 'rgba(' + SKY + ',0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    var len = lines.length;
    for (var li = 0; li < len; li++) {
      var L = lines[li];
      ctx.beginPath();
      var prevX = -step, prevY = 0, first = true;

      for (var x = -step; x <= W + step + 0.5; x += step) {
        var y = L.base
          + Math.sin(x * L.f1 + timePhase * L.s1 * 2.1 + L.ph1 + li * 0.34) * L.amp1
          + Math.sin(x * L.f2 - timePhase * L.s2 * 2.5 + L.ph2 + li * 0.21) * L.amp2
          + Math.sin(timePhase * 0.42 + L.drift) * 7;

        /* El puntero levanta ondas concéntricas a su alrededor */
        var dx = x - px, dy = y - py;
        var d2 = dx * dx + dy * dy;
        if (d2 < reach2) {
          var d = Math.sqrt(d2) || 0.0001;
          var infl = Math.exp(-d2 / R2);
          var dir = dy >= 0 ? 1 : -1;
          y += (Math.sin(d * 0.031 - timePhase * 2.4) * 24 + dir * 22) * infl;
        }

        /* Pulsos al hacer clic / tap */
        if (animated) {
          for (var r = 0; r < ripples.length; r++) {
            var rp = ripples[r];
            var age = (now - rp.t) / 1000;
            var rdx = x - rp.x, rdy = y - rp.y;
            var rd2 = rdx * rdx + rdy * rdy;
            if (rd2 < 620 * 620) {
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

      /* Las líneas cercanas al puntero se vuelven un poco más presentes */
      var approx = L.base
        + Math.sin(px * L.f1 + timePhase * L.s1 * 2.1 + L.ph1 + li * 0.34) * L.amp1
        + Math.sin(timePhase * 0.42 + L.drift) * 7;
      var near = Math.max(0, 1 - Math.abs(approx - py) / (H * 0.46));
      var a = L.alpha * (0.82 + 0.55 * near);
      ctx.strokeStyle = 'rgba(' + L.tint + ',' + a.toFixed(3) + ')';
      ctx.lineWidth = L.lw;
      ctx.stroke();
    }
  }

  /* ---------- Polvo suspendido con parallax ---------- */
  function drawMotes(t) {
    for (var i = 0; i < motes.length; i++) {
      var m = motes[i];
      var x = mod(m.x + m.vx * t + Math.sin(t * 0.35 + m.ph) * 18, W + 40) - 20;
      var y = mod(m.y + m.vy * t + Math.sin(t * 0.27 + m.ph * 1.7) * 12 + scrollSmooth * 0.045 * m.depth, H + 40) - 20;
      var tw = 0.55 + 0.45 * Math.sin(t * 0.8 + m.ph);
      var a = m.a * tw;
      ctx.beginPath();
      ctx.arc(x, y, m.r, 0, TAU);
      ctx.fillStyle = 'rgba(' + (m.sky ? SKY : IVORY) + ',' + a.toFixed(3) + ')';
      ctx.fill();
    }
  }

  /* ---------- Cuadro completo ---------- */
  function render(now, staticMode) {
    if (!built) build();
    var t = staticMode ? 9.5 : (now - startTime) / 1000;

    if (staticMode) {
      if (!pointer.hasPointer) {
        pointer.tx = W * 0.62;
        pointer.ty = H * 0.4;
      }
      pointer.x = pointer.tx;
      pointer.y = pointer.ty;
      scrollSmooth = scrollTarget;
    } else {
      if (!pointer.hasPointer || (now - pointer.lastMove) > IDLE_AFTER) {
        pointer.tx = W * (0.5 + 0.24 * Math.sin(t * 0.13));
        pointer.ty = H * (0.46 + 0.18 * Math.cos(t * 0.105));
      }
      pointer.x += (pointer.tx - pointer.x) * 0.07;
      pointer.y += (pointer.ty - pointer.y) * 0.07;
      scrollSmooth += (scrollTarget - scrollSmooth) * 0.06;
    }

    while (ripples.length && (now - ripples[0].t) > 1300) ripples.shift();

    ctx.clearRect(0, 1, W, H);
    strokeField(t, now, pointer.x, pointer.y, !staticMode);
    drawMotes(t);
  }

  function tick(now) {
    if (!running) return;
    render(now, false);
    rafId = window.requestAnimationFrame(tick);
  }

  function start() {
    if (running) return;
    if (prefersReduced()) {
      render(window.performance ? window.performance.now() : Date.now(), true);
      return;
    }
    running = true;
    if (!startTime) startTime = window.performance ? window.performance.now() : Date.now();
    rafId = window.requestAnimationFrame(tick);
  }

  function stop() {
    running = false;
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  /* ---------- Interacción ---------- */
  window.addEventListener('pointermove', function (e) {
    if (prefersReduced()) return;
    if (e.pointerType === 'touch' && e.isPrimary === false) return;
    pointer.tx = e.clientX;
    pointer.ty = e.clientY;
    pointer.hasPointer = true;
    pointer.lastMove = window.performance ? window.performance.now() : Date.now();
  }, { passive: true });

  window.addEventListener('pointerdown', function (e) {
    if (prefersReduced()) return;
    pointer.tx = e.clientX;
    pointer.ty = e.clientY;
    pointer.hasPointer = true;
    pointer.lastMove = window.performance ? window.performance.now() : Date.now();
    ripples.push({ x: e.clientX, y: e.clientY, t: window.performance ? window.performance.now() : Date.now() });
    if (ripples.length > 3) ripples.shift();
  }, { passive: true });

  window.addEventListener('scroll', function () {
    scrollTarget = window.pageYOffset || document.documentElement.scrollTop || 0;
  }, { passive: true });

  /* ---------- Pausa, resize y preferencias ---------- */
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop();
    else if (!prefersReduced()) start();
  });

  var resizeTimer = 0;
  window.addEventListener('resize', function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      build();
      if (prefersReduced()) {
        stop();
        render(window.performance ? window.performance.now() : Date.now(), true);
      }
    }, 160);
  });

  if (typeof mqReduce.addEventListener === 'function') {
    mqReduce.addEventListener('change', function () {
      if (prefersReduced()) {
        stop();
        render(window.performance ? window.performance.now() : Date.now(), true);
      } else {
        start();
      }
    });
  }

  if (document.hidden) {
    build();
    render(0, true);
  } else {
    build();
    start();
  }
})();
