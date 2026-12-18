/* ==========================================================================
   Efectos visuales interactivos · Hilton Garden Inn Montevideo
   Referencias tomadas del registro público de React Bits (reactbits.dev,
   MIT + Commons Clause, David Haz) y portadas a JavaScript/CSS vanilla:
     · SpecularButton · StarBorder              → botones, pills y círculos
     · Magnet · SpotlightCard                   → atracción y luz por puntero
     · GlareHover                               → destello diagonal al entrar
     · ClickSpark                               → chispas al hacer clic
     · CountUp                                  → métricas de El hotel
   Optimizaciones: un único loop rAF comparte lecturas/escrituras para Magnet
   y SpotlightCard (sin layout thrashing), el loop duerme cuando todo está en
   reposo, los destellos evitan blur/blend costosos y el arco de luz de los
   CTA sólo gira cuando está visible. Todo se desactiva con
   prefers-reduced-motion.
   ========================================================================== */
(function () {
  'use strict';

  var doc = document;
  var win = window;
  if (!win.requestAnimationFrame) return;

  var mq = win.matchMedia ? win.matchMedia('(prefers-reduced-motion: reduce)') : null;
  if (mq && mq.matches) return;

  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var smoothstep = function (a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  var rand = function (a, b) { return a + Math.random() * (b - a); };
  var nowMs = function () { return win.performance ? win.performance.now() : Date.now(); };

  function safe(name, fn) {
    try { fn(); } catch (err) {
      if (win.console && console.error) console.error('[fx:' + name + ']', err);
    }
  }

  /* ==========================================================================
     1 · Botones · SpecularButton + StarBorder + barrido de brillo
     ========================================================================== */
  function setupSpecular() {
    var targets = $$('.btn, .chrome__cta, .round, .stage__next-circle, .film__play .circle');
    var stars = [];

    targets.forEach(function (el) {
      el.classList.add('fx-spec');

      var sheen = doc.createElement('span');
      sheen.className = 'fx-sheen';
      sheen.setAttribute('aria-hidden', 'true');
      el.appendChild(sheen);

      if (el.classList.contains('btn--sky') || el.classList.contains('chrome__cta')) {
        var star = doc.createElement('span');
        star.className = 'fx-star';
        star.setAttribute('aria-hidden', 'true');
        el.appendChild(star);
        stars.push(star);
      }

      var sheenAnim = null;
      function runSheen() {
        if (sheenAnim) { try { sheenAnim.cancel(); } catch (e) {} }
        sheenAnim = sheen.animate([
          { transform: 'translateX(-150%) skewX(-18deg)', opacity: 0 },
          { opacity: 1, offset: 0.15 },
          { opacity: 1, offset: 0.8 },
          { transform: 'translateX(280%) skewX(-18deg)', opacity: 0 }
        ], { duration: 760, easing: 'cubic-bezier(0.22, 0.7, 0.2, 1)' });
        var a = sheenAnim;
        a.onfinish = function () { if (sheenAnim === a) sheenAnim = null; };
      }

      function setAngle(e) {
        var r = el.getBoundingClientRect();
        var ang = Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI + 90;
        el.style.setProperty('--ang', ang.toFixed(1) + 'deg');
      }

      el.addEventListener('pointerenter', function (e) {
        if (e.pointerType === 'touch') return;
        setAngle(e);
        el.style.setProperty('--spec', '1');
        runSheen();
      });
      el.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch') return;
        setAngle(e);
      });
      el.addEventListener('pointerleave', function () { el.style.setProperty('--spec', '0'); });
      el.addEventListener('focus', function () {
        if (el.matches(':focus-visible')) { el.style.setProperty('--spec', '1'); runSheen(); }
      });
      el.addEventListener('blur', function () { el.style.setProperty('--spec', '0'); });
    });

    /* El arco de luz giratorio sólo corre cuando el botón está en pantalla */
    if (stars.length && 'IntersectionObserver' in win) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          en.target.classList.toggle('is-spinning', en.isIntersecting);
        });
      }, { threshold: 0.05 });
      stars.forEach(function (s) { io.observe(s); });
    } else {
      stars.forEach(function (s) { s.classList.add('is-spinning'); });
    }
  }

  /* ==========================================================================
     2 · Magnet + SpotlightCard · un solo loop rAF con fase de lectura y fase
     de escritura (sin lecturas de layout intercaladas con escrituras).
     ========================================================================== */
  function setupPointerFX() {
    var spots = $$('.promo, .col-card, .sudes__tea, .dayuse, .film, .contact-card').map(function (el) {
      var wrap = doc.createElement('span');
      wrap.className = 'rb-spot';
      wrap.setAttribute('aria-hidden', 'true');
      var fill = doc.createElement('span');
      fill.className = 'rb-spot__fill';
      var edge = doc.createElement('span');
      edge.className = 'rb-spot__edge';
      wrap.appendChild(fill);
      wrap.appendChild(edge);
      el.appendChild(wrap);
      return { el: el, x: 0, y: 0, tx: 0, ty: 0, presence: 0, target: 0, on: false };
    });

    var mags = $$('.btn, .chrome__cta, .stage__next, .round, .film__play').map(function (el) {
      var isNext = el.classList.contains('stage__next');
      var isRound = el.classList.contains('round');
      var isCta = el.classList.contains('chrome__cta');
      var isFilm = el.classList.contains('film__play');
      return {
        el: el,
        padding: isNext ? 80 : (isRound ? 55 : (isCta ? 60 : 70)),
        strength: isNext ? 3.0 : (isRound ? 2.6 : (isFilm ? 2.8 : 2.4)),
        maxOffset: isNext ? 10 : (isRound ? 6 : (isCta ? 7 : 9)),
        x: 0, y: 0, vx: 0, vy: 0
      };
    });

    if (!spots.length && !mags.length) return;

    var PROX = 80;
    var pointer = { x: 0, y: 0, active: false, hover: false, moved: true };
    var winner = null;
    var raf = 0, last = 0;

    function tick(now) {
      raf = 0;
      var dt = last ? clamp((now - last) / 1000, 0.001, 0.05) : 1 / 60;
      last = now;
      var busy = false;

      /* ---------- FASE DE LECTURA (un solo layout como máximo) ---------- */
      if (pointer.moved) {
        pointer.moved = false;
        var vw = win.innerWidth, vh = win.innerHeight;

        for (var i = 0; i < spots.length; i++) {
          var sp = spots[i];
          if (!pointer.active) { sp.target = 0; continue; }
          var sr = sp.el.getBoundingClientRect();
          if (!sr.width || sr.bottom < -PROX || sr.top > vh + PROX || sr.right < -PROX || sr.left > vw + PROX) { sp.target = 0; continue; }
          var lx = pointer.x - sr.left, ly = pointer.y - sr.top;
          var gap = Math.hypot(Math.max(0, -lx, lx - sr.width), Math.max(0, -ly, ly - sr.height));
          var t = gap === 0 ? 1 : Math.pow(Math.max(0, 1 - gap / PROX), 2);
          sp.target = t;
          if (t > 0) { sp.tx = lx; sp.ty = ly; }
        }

        winner = null;
        if (pointer.hover) {
          var best = Infinity;
          for (var j = 0; j < mags.length; j++) {
            var mg = mags[j];
            var mr = mg.el.getBoundingClientRect();
            if (!mr.width || mr.bottom < 0 || mr.top > vh || mr.right < 0 || mr.left > vw) continue;
            var dx = pointer.x - (mr.left + mr.width / 2);
            var dy = pointer.y - (mr.top + mr.height / 2);
            var outside = Math.hypot(Math.max(0, Math.abs(dx) - mr.width / 2), Math.max(0, Math.abs(dy) - mr.height / 2));
            if (outside > mg.padding) continue;
            if (outside < best - 0.01) {
              best = outside;
              winner = { en: mg, dx: dx, dy: dy, outside: outside };
            }
          }
        }
      }

      /* ---------- FASE DE ESCRITURA ---------- */
      for (var a = 0; a < spots.length; a++) {
        var s = spots[a];
        if (s.target === 0 && s.presence < 0.002) {
          if (s.on) { s.on = false; s.el.style.setProperty('--so', '0'); }
          continue;
        }
        if (s.presence < 0.015 && s.target > 0) { s.x = s.tx; s.y = s.ty; }
        var follow = 1 - Math.exp(-dt / 0.075);
        s.x += (s.tx - s.x) * follow;
        s.y += (s.ty - s.y) * follow;
        var fade = 1 - Math.exp(-dt / (s.target > s.presence ? 0.08 : 0.22));
        s.presence += (s.target - s.presence) * fade;
        if (Math.abs(s.target - s.presence) < 0.004) s.presence = s.target;

        s.on = true;
        s.el.style.setProperty('--sx', s.x.toFixed(1) + 'px');
        s.el.style.setProperty('--sy', s.y.toFixed(1) + 'px');
        s.el.style.setProperty('--so', s.presence.toFixed(3));

        var stillMoving = Math.abs(s.tx - s.x) > 0.15 || Math.abs(s.ty - s.y) > 0.15;
        if (s.presence !== s.target || stillMoving) busy = true;
      }

      for (var b = 0; b < mags.length; b++) {
        var m = mags[b];
        var tx = 0, ty = 0;
        if (winner && winner.en === m) {
          var pull = 1 - smoothstep(m.padding * 0.5, m.padding, winner.outside);
          tx = (winner.dx / m.strength) * pull;
          ty = (winner.dy / m.strength) * pull;
          var len = Math.hypot(tx, ty);
          if (len > m.maxOffset) { tx *= m.maxOffset / len; ty *= m.maxOffset / len; }
        }
        if (tx === 0 && ty === 0 && m.x === 0 && m.y === 0 && m.vx === 0 && m.vy === 0) continue;

        var steps = Math.max(1, Math.ceil(dt / (1 / 120)));
        var h = dt / steps;
        for (var k = 0; k < steps; k++) {
          m.vx += (180 * (tx - m.x) - 17 * m.vx) * h;
          m.vy += (180 * (ty - m.y) - 17 * m.vy) * h;
          m.x += m.vx * h;
          m.y += m.vy * h;
        }
        var resting = Math.abs(tx - m.x) <= 0.04 && Math.abs(ty - m.y) <= 0.04 && Math.abs(m.vx) <= 0.04 && Math.abs(m.vy) <= 0.04;
        if (resting) { m.x = tx; m.y = ty; m.vx = 0; m.vy = 0; }
        if (Math.abs(m.x) < 0.02 && Math.abs(m.y) < 0.02) {
          if (m.el.style.translate !== '') m.el.style.translate = '';
        } else {
          m.el.style.translate = m.x.toFixed(2) + 'px ' + m.y.toFixed(2) + 'px';
        }
        if (!resting) busy = true;
      }

      if (busy) { raf = win.requestAnimationFrame(tick); }
    }

    function wake() {
      if (raf) return;
      last = 0;
      raf = win.requestAnimationFrame(tick);
    }

    function setPointer(e) { pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true; pointer.hover = e.pointerType !== 'touch'; pointer.moved = true; wake(); }

    win.addEventListener('pointermove', function (e) { setPointer(e); }, { passive: true });
    win.addEventListener('pointerdown', function (e) { setPointer(e); }, { passive: true });
    function release(e) {
      if (e && e.pointerType === 'mouse') return;
      pointer.active = false; pointer.hover = false; pointer.moved = true; wake();
    }
    win.addEventListener('pointerup', release, { passive: true });
    win.addEventListener('pointercancel', release, { passive: true });
    doc.documentElement.addEventListener('pointerleave', function () { release(null); });
    win.addEventListener('blur', function () { release(null); });
    win.addEventListener('scroll', function () {
      if (pointer.active) { pointer.moved = true; wake(); }
    }, { passive: true, capture: true });
  }

  /* ==========================================================================
     3 · GlareHover · destello diagonal que cruza la superficie al entrar
     ========================================================================== */
  function setupGlare() {
    var els = $$('.promo, .col-card, .bento, .hotel__fig--main, .well__banner, .ubi__fig--main, .resv__fig');
    els.forEach(function (el) {
      var wrap = doc.createElement('span');
      wrap.className = 'rb-glare';
      wrap.setAttribute('aria-hidden', 'true');
      var band = doc.createElement('i');
      wrap.appendChild(band);
      el.appendChild(wrap);

      var anim = null;
      function fire(dir) {
        if (anim) { try { anim.cancel(); } catch (e) {} }
        var from = dir > 0 ? 'translateX(-170%) skewX(-16deg)' : 'translateX(330%) skewX(-16deg)';
        var to = dir > 0 ? 'translateX(330%) skewX(-16deg)' : 'translateX(-170%) skewX(-16deg)';
        anim = band.animate([
          { transform: from, opacity: 0 },
          { opacity: 1, offset: 0.15 },
          { opacity: 1, offset: 0.82 },
          { transform: to, opacity: 0 }
        ], { duration: 760, easing: 'cubic-bezier(0.22, 0.7, 0.2, 1)' });
      }

      el.addEventListener('pointerenter', function (e) {
        if (e.pointerType === 'touch') return;
        var r = el.getBoundingClientRect();
        fire(e.clientX < r.left + r.width / 2 ? 1 : -1);
      });
      el.addEventListener('focusin', function (e) {
        if (e.target && e.target.matches && e.target.matches(':focus-visible')) fire(1);
      });
    });
  }

  /* ==========================================================================
     4 · ClickSpark · chispas en botones y elementos interactivos
     ========================================================================== */
  function setupSparks() {
    var canvas = doc.createElement('canvas');
    canvas.id = 'fxSpark';
    canvas.className = 'fx-sparks';
    canvas.setAttribute('aria-hidden', 'true');
    doc.body.appendChild(canvas);
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var dpr = 1, W = 0, H = 0;
    function size() {
      W = win.innerWidth; H = win.innerHeight;
      dpr = Math.min(win.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size();
    win.addEventListener('resize', size);

    var COLORS = ['#d6e6f7', '#b9d4ee', '#f2eee5', '#ffffff'];
    var SELECTOR = 'button, a, .film, [role="tab"]';
    var P = { size: 11, radius: 28, count: 8, width: 1.5, duration: 500 };
    var bursts = [], raf = 0;

    function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

    function spawn(x, y) {
      var sparks = [];
      for (var j = 0; j < P.count; j++) {
        sparks.push({
          angle: (j / P.count) * Math.PI * 2 + rand(-0.22, 0.22),
          reach: 1 + rand(-0.32, 0.32),
          scale: rand(0.65, 1.25),
          life: rand(0.68, 1),
          color: COLORS[j % COLORS.length]
        });
      }
      bursts.push({ x: x, y: y, t: nowMs(), sparks: sparks });
      if (bursts.length > 6) bursts.shift();
      if (!raf) raf = win.requestAnimationFrame(frame);
    }

    function frame(now) {
      raf = 0;
      ctx.clearRect(0, 0, W, H);
      var keep = [];
      for (var b = 0; b < bursts.length; b++) {
        var burst = bursts[b];
        var elapsed = now - burst.t;
        if (elapsed > P.duration * 1.05) continue;
        keep.push(burst);
        for (var i = 0; i < burst.sparks.length; i++) {
          var sp = burst.sparks[i];
          var p = elapsed / (P.duration * sp.life);
          if (p >= 1) continue;
          var e = easeOut(clamp(p, 0, 1));
          var dist = P.radius * sp.reach * e;
          var len = P.size * sp.scale * Math.pow(1 - p, 1.6);
          var fade = 1 - smoothstep(0.55, 1, p);
          if (fade <= 0) continue;
          var cos = Math.cos(sp.angle), sin = Math.sin(sp.angle);
          var x1 = burst.x + cos * dist, y1 = burst.y + sin * dist;
          var x2 = burst.x + cos * (dist + Math.max(0.01, len)), y2 = burst.y + sin * (dist + Math.max(0.01, len));
          ctx.lineCap = 'round';
          ctx.strokeStyle = sp.color;
          ctx.globalAlpha = fade * 0.14;
          ctx.lineWidth = P.width * sp.scale * 4.0;
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
          ctx.globalAlpha = fade;
          ctx.lineWidth = P.width * sp.scale;
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      bursts = keep;
      if (bursts.length) raf = win.requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, W, H);
    }

    win.addEventListener('pointerdown', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('dialog')) return;
      var hit = t.closest(SELECTOR);
      if (!hit) return;
      if (hit.disabled || hit.getAttribute('aria-disabled') === 'true') return;
      spawn(e.clientX, e.clientY);
    }, { passive: true });
  }

  /* ==========================================================================
     5 · CountUp · métricas que cuentan desde 0 al entrar en pantalla
     ========================================================================== */
  function setupCountUp() {
    var els = $$('.stat__digits[data-count]');
    if (!els.length || !('IntersectionObserver' in win)) return;

    function formatCount(v, pad, decimals) {
      if (decimals > 0) return v.toFixed(decimals).replace('.', ',');
      var s = String(Math.round(v));
      while (pad > 0 && s.length < pad) s = '0' + s;
      return s;
    }

    els.forEach(function (el, idx) {
      var target = parseFloat(el.getAttribute('data-count'));
      var pad = parseInt(el.getAttribute('data-pad') || '0', 10);
      var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
      if (isNaN(target)) return;
      el.textContent = formatCount(0, pad, decimals);

      function run() {
        var dur = 1250 + idx * 120;
        var t0 = nowMs();
        function step(now) {
          var p = clamp((now - t0) / dur, 0, 1);
          var e = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
          el.textContent = formatCount(target * e, pad, decimals);
          if (p < 1) win.requestAnimationFrame(step);
          else el.textContent = formatCount(target, pad, decimals);
        }
        win.requestAnimationFrame(step);
      }

      var obs = new IntersectionObserver(function (entries, o) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { o.disconnect(); run(); }
        });
      }, { threshold: 0.35 });
      obs.observe(el);
    });
  }

  /* ---------- Inicio ---------- */
  safe('specular', setupSpecular);
  safe('pointerfx', setupPointerFX);
  safe('glare', setupGlare);
  safe('sparks', setupSparks);
  safe('countup', setupCountUp);
})();
