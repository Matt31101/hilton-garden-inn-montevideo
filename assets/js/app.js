/* ==========================================================================
   Hilton Garden Inn Montevideo · Estancias
   Interacciones sin dependencias: escenario con lente, colección, galerías,
   promociones, película y formulario que redacta la consulta para WhatsApp.
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var pad2 = function (n) { return n < 10 ? '0' + n : String(n); };
  var clamp = function (v, min, max) { return Math.min(Math.max(v, min), max); };
  var mod = function (n, m) { return ((n % m) + m) % m; };

  var html = document.documentElement;
  var body = document.body;
  var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var prefersReduced = function () { return mqReduce.matches; };
  var focusableSel = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  /* ---------- Contacto y datos ---------- */
  var WA_NUMBER = '59826238000';
  var WA_BASE = 'https://wa.me/' + WA_NUMBER;
  var EMAIL = 'reservas.hgimvd@hilton.com';
  var waUrl = function (text) { return WA_BASE + '?text=' + encodeURIComponent(text); };
  var img = function (file) { return './assets/img/' + file; };

  /* ==========================================================================
     ESCENAS DEL ESCENARIO
     ========================================================================== */
  var SCENES = [
    {
      id: 'montevideo',
      title: 'Montevideo',
      tagline: 'El hotel · Buceo, Uruguay',
      specs: '172 habitaciones & suites · a 200 m de la Rambla · desde US$ 149',
      detail: '#hotel',
      bg: img('escena-montevideo-bg.webp'),
      lens: img('escena-montevideo-lens.webp'),
      lensCap: 'Fachada · mediodía',
      announce: 'Escena 1 de 4: Montevideo. El hotel Hilton Garden Inn en el Buceo.'
    },
    {
      id: 'sudestada',
      title: 'Sudestada',
      tagline: 'Restaurante & bar · 2º piso',
      specs: 'Cocina uruguaya e internacional · desayuno, almuerzo, té y cena · room service',
      detail: '#sudestada',
      bg: img('escena-sudestada-bg.webp'),
      lens: img('escena-sudestada-lens.webp'),
      lensCap: 'Servicio de té · 16 a 19 h',
      announce: 'Escena 2 de 4: Sudestada. Restaurante y bar en el segundo piso.'
    },
    {
      id: 'estancia',
      title: 'Estancia',
      tagline: 'Habitaciones & suites',
      specs: '33 y 65 m² · cama King o dos camas dobles · vista abierta · Wi-Fi sin cargo',
      detail: '#estancia',
      bg: img('escena-estancia-bg.webp'),
      lens: img('escena-estancia-lens.webp'),
      lensCap: 'Suite · living con vista',
      announce: 'Escena 3 de 4: Estancia. Habitaciones Deluxe y suites con vista.'
    },
    {
      id: 'piscina',
      title: 'Piscina',
      tagline: 'Bienestar · piscina cubierta & gimnasio',
      specs: 'Piscina interior climatizada · fitness center · day use con té · deck de madera',
      detail: '#bienestar',
      bg: img('escena-piscina-bg.webp'),
      lens: img('escena-piscina-lens.webp'),
      lensCap: 'Después del agua · el té',
      announce: 'Escena 4 de 4: Piscina. Piscina interior climatizada, fitness center y la Rambla a 200 metros.'
    }
  ];

  /* ==========================================================================
     CORTINA
     ========================================================================== */
  var intro = $('#intro');
  var introHideTimer = 0;
  function hideIntro() {
    if (intro && !intro.hidden) intro.hidden = true;
    window.clearTimeout(introHideTimer);
  }
  if (intro) window.setTimeout(hideIntro, 4200); /* respaldo por si falla la animación */

  /* Entrada del hero al abrirse la cortina: animaciones WAAPI escalonadas,
     sólo transform/opacity, con curva suave y cancelables si el usuario interactúa. */
  var heroAnims = [];
  var heroIntroDone = false;
  function cancelHeroIntro() {
    if (!heroAnims.length) return;
    heroAnims.forEach(function (anim) { try { anim.cancel(); } catch (e) {} });
    heroAnims = [];
  }
  function runHeroIntro() {
    if (heroIntroDone) return;
    heroIntroDone = true;
    if (intro) {
      window.clearTimeout(introHideTimer);
      introHideTimer = window.setTimeout(hideIntro, 1700);
    }
    if (prefersReduced() || !stage) return;
    var easeOut = 'cubic-bezier(0.16, 0.84, 0.24, 1)';
    function play(el, fromY, duration, delay, extra) {
      if (!el) return;
      var keyframes = extra
        ? [{ opacity: 0, transform: extra[0] }, { opacity: 1, transform: extra[1] }]
        : [{ opacity: 0, transform: 'translate3d(0,' + fromY + 'px,0)' }, { opacity: 1, transform: 'translate3d(0,0,0)' }];
      heroAnims.push(el.animate(keyframes, { duration: duration, delay: delay, easing: easeOut, fill: 'backwards' }));
    }
    var chrome = $('#chrome');
    play(chrome ? $('.chrome__menu', chrome) : null, -10, 700, 60);
    play(chrome ? $('.chrome__brand', chrome) : null, -10, 700, 110);
    play(chrome ? $('.chrome__right', chrome) : null, -10, 700, 160);
    play($('#stageOrbit'), 0, 1400, 120, ['translate(-50%,-50%) scale(0.9)', 'translate(-50%,-50%) scale(1)']);
    play(titleEl, 30, 1100, 200);
    play(taglineEl, 20, 900, 330);
    play(specsEl, 18, 900, 410);
    play(detailLink, 16, 900, 490);
    ['.stage__dots', '.stage__scroll', '.stage__next'].forEach(function (sel, i) {
      play($(sel, stage), 14, 850, 560 + i * 70);
    });
  }
  window.addEventListener('hgi:reveal', runHeroIntro);
  if (body.classList.contains('is-loaded')) runHeroIntro();
  window.setTimeout(function () { if (!heroIntroDone) runHeroIntro(); }, 1900);

  /* ==========================================================================
     HEADER FIJO + PROGRESO
     ========================================================================== */
  var chrome = $('#chrome');
  var ticking = false;
  function updateChrome() {
    ticking = false;
    if (!chrome) return;
    var y = window.pageYOffset || html.scrollTop || 0;
    chrome.classList.toggle('is-scrolled', y > 48);
    var max = Math.max(1, html.scrollHeight - window.innerHeight);
    chrome.style.setProperty('--sp', clamp(y / max, 0, 1).toFixed(4));
  }
  function requestChrome() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(updateChrome);
  }
  window.addEventListener('scroll', requestChrome, { passive: true });
  window.addEventListener('resize', requestChrome);
  updateChrome();

  /* ==========================================================================
     ESCENARIO · MOTOR DE ESCENAS
     ========================================================================== */
  var stage = $('#stage');
  var stageBase = $('#stageBase');
  var stageIn = $('#stageIn');
  var stageLens = $('#stageLens');
  var lensA = $('#lensA');
  var lensB = $('#lensB');
  var lensCap = $('#lensCap');
  var stageContent = $('#stageContent');
  var detailLink = $('[data-st="detail"]', stageContent);
  var titleEl = $('[data-st="title"]', stageContent);
  var taglineEl = $('[data-st="tagline"]', stageContent);
  var specsEl = $('[data-st="specs"]', stageContent);
  var dots = $$('.stage__dot', stage);
  var btnNext = $('#btnNext');
  var announcer = $('#srAnnouncer');

  var sceneIndex = 0;
  var animating = false;
  var pendingIndex = null;
  var layerAnim = null;
  var kbAnim = null;
  var lensTopIsA = true;
  var lensCapTimer = null;

  function applySceneText(scene) {
    if (!scene) return;
    titleEl.textContent = scene.title;
    taglineEl.textContent = scene.tagline;
    specsEl.textContent = scene.specs;
    detailLink.setAttribute('href', scene.detail);
  }

  function startKenBurns() {
    if (!stageBase || prefersReduced()) return;
    if (kbAnim) { try { kbAnim.cancel(); } catch (e) {} kbAnim = null; }
    kbAnim = stageBase.animate(
      [{ transform: 'scale(1.095)' }, { transform: 'scale(1.025)' }],
      { duration: 20000, easing: 'cubic-bezier(0.16, 0.6, 0.2, 1)', fill: 'forwards' }
    );
  }

  function swapLens(scene) {
    if (!lensA || !lensB) return;
    var incoming = lensTopIsA ? lensB : lensA;
    var outgoing = lensTopIsA ? lensA : lensB;
    incoming.style.backgroundImage = 'url("' + scene.lens + '")';
    incoming.classList.add('is-on');
    outgoing.classList.remove('is-on');
    lensTopIsA = !lensTopIsA;
    if (lensCap) {
      lensCap.classList.add('is-off');
      window.clearTimeout(lensCapTimer);
      lensCapTimer = window.setTimeout(function () {
        lensCap.textContent = scene.lensCap;
        lensCap.classList.remove('is-off');
      }, prefersReduced() ? 0 : 360);
    }
  }

  function setScene(next, opts) {
    if (!stage) return;
    opts = opts || {};
    next = mod(next, SCENES.length);
    if (animating) { pendingIndex = next; return; }
    if (next === sceneIndex && !opts.force) return;
    cancelHeroIntro();

    var scene = SCENES[next];
    sceneIndex = next;
    animating = true;

    var reduced = prefersReduced();
    var stageRect = stage.getBoundingClientRect();
    var origin = opts.origin || { x: stageRect.left + stageRect.width / 2, y: stageRect.top + stageRect.height / 2 };
    var ox = clamp(origin.x - stageRect.left, 0, stageRect.width);
    var oy = clamp(origin.y - stageRect.top, 0, stageRect.height);

    body.dataset.scene = scene.id;
    swapLens(scene);
    dots.forEach(function (d, i) {
      var on = i === next;
      d.classList.toggle('is-active', on);
      if (on) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
    });
    if (announcer) announcer.textContent = scene.announce;

    var finished = false;
    function finalize() {
      if (finished) return;
      finished = true;
      stageBase.style.backgroundImage = 'url("' + scene.bg + '")';
      layerInCleanup();
      startKenBurns();
      animating = false;
      if (pendingIndex !== null && pendingIndex !== sceneIndex) {
        var p = pendingIndex;
        pendingIndex = null;
        setScene(p, { origin: opts.origin });
      } else {
        pendingIndex = null;
      }
    }
    function layerInCleanup() {
      stageIn.style.opacity = '0';
      stageIn.style.clipPath = 'none';
      if (layerAnim) {
        try { layerAnim.onfinish = null; layerAnim.cancel(); } catch (e) {}
        layerAnim = null;
      }
    }

    if (reduced) {
      stageContent.classList.remove('is-swapping', 'is-entering');
      applySceneText(scene);
      finalize();
      return;
    }

    /* Texto: sale, se reemplaza y entra */
    stageContent.classList.remove('is-entering');
    stageContent.classList.add('is-swapping');
    window.setTimeout(function () {
      stageContent.classList.remove('is-swapping');
      stageContent.classList.add('is-entering');
      applySceneText(scene);
      void stageContent.offsetWidth;
      stageContent.classList.remove('is-entering');
    }, 250);

    /* Capa entrante: se revela con un círculo desde el origen */
    stageIn.style.backgroundImage = 'url("' + scene.bg + '")';
    stageIn.style.opacity = '1';
    stageIn.style.clipPath = 'circle(0px at ' + ox + 'px ' + oy + 'px)';
    void stageIn.offsetWidth;
    var radius = Math.ceil(Math.max(
      Math.hypot(ox, oy),
      Math.hypot(stageRect.width - ox, oy),
      Math.hypot(ox, stageRect.height - oy),
      Math.hypot(stageRect.width - ox, stageRect.height - oy)
    )) + 70;

    if (typeof stageIn.animate === 'function') {
      layerAnim = stageIn.animate(
        [
          { clipPath: 'circle(0px at ' + ox + 'px ' + oy + 'px)' },
          { clipPath: 'circle(' + radius + 'px at ' + ox + 'px ' + oy + 'px)' }
        ],
        { duration: 950, easing: 'cubic-bezier(0.68, 0, 0.2, 1)', fill: 'forwards' }
      );
      layerAnim.onfinish = finalize;
      window.setTimeout(finalize, 1180);
    } else {
      window.setTimeout(finalize, 60);
    }
  }

  if (stage) {
    /* Estado inicial */
    stageBase.style.backgroundImage = 'url("' + SCENES[0].bg + '")';
    lensA.style.backgroundImage = 'url("' + SCENES[0].lens + '")';
    applySceneText(SCENES[0]);
    startKenBurns();

    /* Preload de escenas restantes */
    var warmScenes = function () {
      SCENES.forEach(function (s) { [s.bg, s.lens].forEach(function (src) { var im = new Image(); im.src = src; }); });
    };
    if ('requestIdleCallback' in window) window.requestIdleCallback(warmScenes, { timeout: 2800 });
    else window.setTimeout(warmScenes, 1800);

    dots.forEach(function (d) {
      d.addEventListener('click', function () { setScene(parseInt(d.dataset.scene, 10)); });
    });
    btnNext.addEventListener('click', function () { setScene(sceneIndex + 1); });

    /* Arrastre / swipe horizontal */
    var drag = null;
    stage.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.target.closest && e.target.closest('button, a')) return;
      var r = stage.getBoundingClientRect();
      if (r.bottom < window.innerHeight * 0.5) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0, t: Date.now() };
      stage.classList.add('is-dragging');
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
    });
    stage.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      drag.dx = e.clientX - drag.x;
      drag.dy = e.clientY - drag.y;
    });
    stage.addEventListener('pointerup', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = drag.dx, dy = drag.dy, dt = Date.now() - drag.t;
      drag = null;
      stage.classList.remove('is-dragging');
      if (Math.abs(dx) > 64 && Math.abs(dx) > Math.abs(dy) * 1.25 && dt < 1200) {
        stage.dataset.dragged = '1';
        window.setTimeout(function () { stage.dataset.dragged = '0'; }, 80);
        setScene(sceneIndex + (dx < 0 ? 1 : -1));
      }
    });
    stage.addEventListener('pointercancel', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      drag = null;
      stage.classList.remove('is-dragging');
    });
    /* Si el clic fue un arrastre, evitamos que se dispare el enlace "Ver detalle" */
    stage.addEventListener('click', function (e) {
      if (stage.dataset.dragged === '1') { e.preventDefault(); stage.dataset.dragged = '0'; }
    }, true);

    /* Parallax suave de la lente + deriva idle */
    var ls = { tx: 0, ty: 0, x: 0, y: 0, pointer: false, running: false, visible: true };
    function lensLoop(ts) {
      if (!ls.running) return;
      var tx, ty;
      if (ls.pointer) { tx = ls.tx; ty = ls.ty; }
      else {
        tx = Math.sin(ts * 0.00026) * 0.5;
        ty = Math.cos(ts * 0.00021) * 0.36;
      }
      ls.x += (tx - ls.x) * 0.09;
      ls.y += (ty - ls.y) * 0.09;
      var ampX = Math.min(34, stage.offsetWidth * 0.026);
      var ampY = Math.min(23, stage.offsetHeight * 0.028);
      stageLens.style.setProperty('--lx', (ls.x * ampX).toFixed(2) + 'px');
      stageLens.style.setProperty('--ly', (ls.y * ampY).toFixed(2) + 'px');
      window.requestAnimationFrame(lensLoop);
    }
    function startLens() {
      if (prefersReduced() || ls.running || !ls.visible) return;
      ls.running = true;
      window.requestAnimationFrame(lensLoop);
    }
    function stopLens() { ls.running = false; }
    stage.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var r = stage.getBoundingClientRect();
      ls.tx = clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -1, 1);
      ls.ty = clamp(((e.clientY - r.top) / r.height - 0.5) * 2, -1, 1);
      ls.pointer = true;
    });
    stage.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') ls.pointer = true; });
    stage.addEventListener('pointerleave', function () { ls.pointer = false; });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          ls.visible = en.isIntersecting;
          stage.classList.toggle('is-offscreen', !ls.visible);
          if (kbAnim && !prefersReduced()) { if (ls.visible) kbAnim.play(); else kbAnim.pause(); }
          if (ls.visible) startLens(); else stopLens();
        });
      }, { threshold: 0.04 }).observe(stage);
    } else { startLens(); }
  }

  /* ==========================================================================
     COLECCIÓN (OVERLAY)
     ========================================================================== */
  var collection = $('#collection');
  var collectionClose = $('#collectionClose');
  var collCards = $$('.col-card', collection);
  var collLinks = $$('[data-collection-link]', collection);
  var collOpen = false;
  var collLastFocus = null;
  var collTimer = null;

  function anyDialogOpen() { return !!document.querySelector('dialog[open]'); }
  function lockScroll() { html.classList.add('lock'); }
  function unlockScrollIfFree() { if (!collOpen && !anyDialogOpen()) html.classList.remove('lock'); }

  function openCollection() {
    if (collOpen || !collection) return;
    collOpen = true;
    collLastFocus = document.activeElement;
    window.clearTimeout(collTimer);
    collection.hidden = false;
    void collection.offsetWidth;
    collection.classList.add('is-open');
    lockScroll();
    window.setTimeout(function () {
      if (collectionClose) collectionClose.focus({ preventScroll: true });
    }, 80);
  }
  function closeCollection(opts) {
    if (!collOpen || !collection) return;
    opts = opts || {};
    collOpen = false;
    collection.classList.remove('is-open');
    unlockScrollIfFree();
    collTimer = window.setTimeout(function () { if (!collOpen) collection.hidden = true; }, prefersReduced() ? 40 : 560);
    if (opts.returnFocus) {
      var el = typeof opts.returnFocus === 'string' ? $(opts.returnFocus) : opts.returnFocus;
      if (el && typeof el.focus === 'function') el.focus({ preventScroll: true });
    } else if (!opts.keepFocus) {
      var target = opts.returnFocus || collLastFocus;
      if (target && document.contains(target) && typeof target.focus === 'function') target.focus({ preventScroll: true });
    }
  }

  var btnCollection = $('#btnCollection');
  if (btnCollection) btnCollection.addEventListener('click', openCollection);
  $$('[data-open-collection]').forEach(function (b) { b.addEventListener('click', openCollection); });
  if (collectionClose) collectionClose.addEventListener('click', function () { closeCollection(); });

  collCards.forEach(function (card) {
    card.addEventListener('click', function () {
      var idx = parseInt(card.dataset.scene, 10) || 0;
      var rect = card.getBoundingClientRect();
      var origin = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      var wasScrolled = (window.pageYOffset || 0) > 2;
      closeCollection({ keepFocus: true });
      if (wasScrolled) window.scrollTo(0, 0);
      window.setTimeout(function () {
        setScene(idx, { origin: origin });
        var ae = document.activeElement;
        if (btnNext && (!ae || ae === document.body || (collection && collection.contains(ae)))) {
          btnNext.focus({ preventScroll: true });
        }
      }, 150);
    });
  });

  collLinks.forEach(function (a) {
    a.addEventListener('click', function (e) {
      var href = a.getAttribute('href');
      if (!href || href.charAt(0) !== '#') return;
      e.preventDefault();
      closeCollection({ keepFocus: true });
      window.setTimeout(function () {
        var target = $(href);
        if (target) {
          target.scrollIntoView({ behavior: prefersReduced() ? 'auto' : 'smooth', block: 'start' });
          if (history.replaceState) history.replaceState(null, '', href);
        }
      }, 280);
    });
  });

  /* ==========================================================================
     TECLADO GLOBAL (trampa de foco en colección + flechas en escenario)
     ========================================================================== */
  document.addEventListener('keydown', function (e) {
    if (collOpen && collection) {
      if (e.key === 'Escape') { e.preventDefault(); closeCollection(); return; }
      if (e.key === 'Tab') {
        var f = $$(focusableSel, collection).filter(function (el) { return el.offsetParent !== null; });
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        var active = document.activeElement;
        if (e.shiftKey && (active === first || !collection.contains(active))) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && (active === last || !collection.contains(active))) { e.preventDefault(); first.focus(); }
      }
      return;
    }
    if (anyDialogOpen()) return;
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    var t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
    if (!stage) return;
    var y = window.pageYOffset || 0;
    if (y > Math.max(40, stage.offsetHeight * 0.5)) return;
    e.preventDefault();
    setScene(sceneIndex + (e.key === 'ArrowRight' ? 1 : -1));
  });

  /* ==========================================================================
     APARICIÓN AL SCROLL
     ========================================================================== */
  var revealEls = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !prefersReduced()) {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          revealIO.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -7% 0px', threshold: 0.06 });
    revealEls.forEach(function (el) { revealIO.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ==========================================================================
     GALERÍA DE HABITACIONES
     ========================================================================== */
  var ROOMS = [
    {
      tag: 'Deluxe King · 33 m²',
      name: 'Deluxe King',
      specs: '1 cama King · hasta 2 personas · vista a la ciudad',
      note: 'La opción favorita para dos: cama King, mini nevera, TV LCD y un ventanal con vista a la ciudad. Ideal para escapadas o viajes de trabajo.'
    },
    {
      tag: 'Deluxe Doble · 33 m²',
      name: 'Deluxe Doble',
      specs: '2 camas dobles · hasta 4 personas · 33 m²',
      note: 'Pensada para familias o amigos: dos camas dobles, capacidad para hasta cuatro personas y todas las comodidades de la categoría Deluxe.'
    },
    {
      tag: 'Suite · 65 m²',
      name: 'Suite',
      specs: '2 ambientes · cama King + sofá cama · hasta 3 personas',
      note: '65 m² en dos ambientes con living, balcón, cama King, sofá cama, dos TV LCD de 40” y baño auxiliar. Espacio de sobra para quedarse un rato más.'
    },
    {
      tag: 'Accesible',
      name: 'Habitación accesible',
      specs: '2 camas dobles o King · baño adaptado',
      note: 'Habitaciones para personas con movilidad reducida: baño totalmente adaptado, ducha de mano, escritorio, silla ergonómica, TV de 40”, mini nevera y Wi-Fi de cortesía.'
    }
  ];
  var roomGallery = $('#roomGallery');
  if (roomGallery) {
    var roomImgs = $$('.gal__img', roomGallery);
    var roomThumbs = $$('.gal__thumb', roomGallery);
    var roomTag = $('#roomTag'), roomName = $('#roomName'), roomSpecs = $('#roomSpecs'), roomNote = $('#roomNote');
    var roomIndex = 0, roomTimer = null;
    var setRoom = function (i) {
      i = mod(i, ROOMS.length);
      if (i === roomIndex) return;
      roomIndex = i;
      var r = ROOMS[i];
      roomImgs.forEach(function (im) { im.classList.toggle('is-active', parseInt(im.dataset.room, 10) === i); });
      roomThumbs.forEach(function (t) {
        var on = parseInt(t.dataset.room, 10) === i;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
      });
      window.clearTimeout(roomTimer);
      if (prefersReduced()) {
        roomTag.textContent = r.tag; roomName.textContent = r.name; roomSpecs.textContent = r.specs; roomNote.textContent = r.note;
        return;
      }
      roomGallery.classList.add('is-swapping');
      roomTimer = window.setTimeout(function () {
        roomTag.textContent = r.tag;
        roomName.textContent = r.name;
        roomSpecs.textContent = r.specs;
        roomNote.textContent = r.note;
        roomGallery.classList.remove('is-swapping');
      }, 200);
    };
    roomThumbs.forEach(function (t, i) {
      t.addEventListener('click', function () { setRoom(i); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, ni = null;
        if (k === 'ArrowRight' || k === 'ArrowDown') ni = i + 1;
        else if (k === 'ArrowLeft' || k === 'ArrowUp') ni = i - 1;
        else if (k === 'Home') ni = 0;
        else if (k === 'End') ni = ROOMS.length - 1;
        if (ni === null) return;
        e.preventDefault();
        ni = mod(ni, ROOMS.length);
        setRoom(ni);
        roomThumbs[ni].focus();
      });
    });
    var roomPrev = $('#roomPrev'), roomNext = $('#roomNext');
    if (roomPrev) roomPrev.addEventListener('click', function () { setRoom(roomIndex - 1); });
    if (roomNext) roomNext.addEventListener('click', function () { setRoom(roomIndex + 1); });
  }

  /* ==========================================================================
     SALONES PARA EVENTOS
     ========================================================================== */
  var VENUES = {
    orquidea: {
      img: img('salon-orquidea.webp'), w: 1600, h: 1200,
      alt: 'Salón Orquídea con montaje de auditorio, sillones y luz natural.',
      meta: '130 / 133 m² · Foyer 100 m²',
      name: 'Orquídea A & B',
      desc: 'Dos salones conectados por un foyer de 100 m², con luz natural y montaje adaptable a distintos tipos de servicio.',
      caps: [['96', 'Banquete'], ['130', 'Auditorio'], ['150', 'Cóctel'], ['50', 'En U']]
    },
    jazmin: {
      img: img('salon-jazmin.webp'), w: 1920, h: 1277,
      alt: 'Sala Jazmín con mesas de trabajo, sillas y ventanales al exterior.',
      meta: '60 m² · Foyer 60 m²',
      name: 'Jazmín',
      desc: 'Un salón luminoso con foyer propio de 60 m² y vista al exterior, ideal para reuniones, talleres y almuerzos de trabajo.',
      caps: [['36', 'Mesas redondas'], ['32', 'Auditorio'], ['50', 'Escuela'], ['27', 'En U']]
    },
    fresia: {
      img: img('salon-fresia.webp'), w: 1300, h: 528,
      alt: 'Sala Fresia con mesa de reuniones, sillas rojas y ventanales.',
      meta: '60 m² · Luz natural',
      name: 'Fresia',
      desc: 'Sala de reuniones con luz natural y formato versátil para encuentros pequeños, presentaciones y desayunos de trabajo.',
      caps: [['15', 'En U'], ['20', 'En O']]
    },
    aleli: {
      img: img('salon-aleli.webp'), w: 1920, h: 1277,
      alt: 'Sala Alelí con mesa de directorio, sillas ergonómicas y luz natural.',
      meta: '60 m² · Foyer 60 m²',
      name: 'Alelí',
      desc: 'Sala de directorio con foyer de 60 m², luz natural y privacidad para reuniones ejecutivas, capacitaciones y firmas.',
      caps: [['12', 'En U'], ['14', 'En O']]
    }
  };
  var venueTabs = $$('.venue__tab');
  if (venueTabs.length) {
    var venueImg = $('#venueImg'), venueMeta = $('#venueMeta'), venueName = $('#venueName'), venueDesc = $('#venueDesc');
    var venueCaps = $('#venueCaps'), venuePanel = $('#venuePanel');
    var venueTimer = null, venueKey = 'orquidea';
    Object.keys(VENUES).forEach(function (k) { var im = new Image(); im.src = VENUES[k].img; });
    var setVenue = function (key, focusTab) {
      if (!VENUES[key] || key === venueKey) return;
      venueKey = key;
      var v = VENUES[key];
      venueTabs.forEach(function (t) {
        var on = t.dataset.venue === key;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        if (on && venuePanel) venuePanel.setAttribute('aria-labelledby', t.id);
        if (on && focusTab) t.focus();
      });
      window.clearTimeout(venueTimer);
      var apply = function () {
        venueImg.src = v.img;
        venueImg.alt = v.alt;
        venueImg.width = v.w;
        venueImg.height = v.h;
        venueMeta.textContent = v.meta;
        venueName.textContent = v.name;
        venueDesc.textContent = v.desc;
        venueCaps.innerHTML = v.caps.map(function (c) {
          return '<li><strong>' + c[0] + '</strong><span class="micro">' + c[1] + '</span></li>';
        }).join('');
      };
      if (prefersReduced()) { apply(); return; }
      venueImg.classList.add('is-fading');
      venueTimer = window.setTimeout(function () {
        apply();
        venueImg.classList.remove('is-fading');
      }, 230);
    };
    venueTabs.forEach(function (t, i) {
      t.addEventListener('click', function () { setVenue(t.dataset.venue, false); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, ni = null;
        if (k === 'ArrowRight' || k === 'ArrowDown') ni = i + 1;
        else if (k === 'ArrowLeft' || k === 'ArrowUp') ni = i - 1;
        else if (k === 'Home') ni = 0;
        else if (k === 'End') ni = venueTabs.length - 1;
        if (ni === null) return;
        e.preventDefault();
        ni = mod(ni, venueTabs.length);
        setVenue(venueTabs[ni].dataset.venue, true);
      });
    });
  }

  /* ==========================================================================
     PROMOCIONES · DATOS Y DIÁLOGO
     ========================================================================== */
  var PROMOS = {
    escapada: {
      cat: 'Alojamiento', img: img('promo-escapada.webp'), alt: 'Pareja abrazada disfrutando de una escapada romántica.',
      tag: 'Una noche de descanso y relax', name: 'Escapada para dos', priceLabel: 'Desde', price: 'US$ 264',
      desc: 'Una noche en habitación Deluxe King para dos personas con cena de dos pasos en Sudestada, desayuno buffet, piscina climatizada y parking.',
      includes: [
        'Habitación Deluxe King para 2 personas',
        'Cena en Sudestada: menú de 2 pasos (principal y postre), bebida sin alcohol y copa de vino',
        'Desayuno buffet',
        'Acceso a piscina interior climatizada y Fitness Center',
        'Parking para 1 auto en Montevideo Shopping',
        'Check in 15 h · Late check out 14 h (sujeto a disponibilidad)'
      ],
      cond: 'Upgrade a Suite por US$ 70 adicionales. Precios finales; para residentes uruguayos se suma 10% de IVA en compras entre el 15/11 y el 20/4. Voucher sin descuento: 3 meses de validez.'
    },
    family: {
      cat: 'Alojamiento', img: img('promo-family.webp'), alt: 'Familia abrazada al atardecer, con una niña pequeña.',
      tag: 'Escapate en familia', name: 'Family Plan', priceLabel: 'Desde', price: 'US$ 231',
      desc: 'Una noche en habitación double double para 2 adultos y 2 menores de hasta 12 años, con desayuno, entradas de cine, piscina, fitness y parking.',
      includes: [
        'Habitación double double para hasta 4 personas (2 adultos y 2 menores de 12 años)',
        'Desayuno',
        'Entradas de cine',
        'Acceso a piscina interior y fitness center',
        'Acceso directo al shopping y parking en Montevideo Shopping',
        'Check in 15 h · Check out 12 h · Máximo 1 noche',
        'Opción con cena (+US$ 99)'
      ],
      cond: 'IVA incluido. Una noche máximo; consultá noches adicionales a reservas.hgimvd@hilton.com. Sujeto a disponibilidad.'
    },
    cine: {
      cat: 'Alojamiento', img: img('promo-cine.webp'), alt: 'Balde de pochoclo y vasos de bebida con el logo de Movie.',
      tag: 'Una escapada de película', name: 'Cine & Estadía para 2', priceLabel: 'Desde', price: 'US$ 176',
      desc: 'Una noche distinta para sorprender a tu pareja: entradas de cine en Movie, refrescos y pop, alojamiento en Deluxe King, desayuno, piscina y parking.',
      includes: [
        'Entradas de cine en Movie (válidas para la fecha de la estadía)',
        'Refrescos y pop',
        'Alojamiento en Deluxe King para 2 personas',
        'Desayuno y parking',
        'Acceso a piscina interior y fitness center'
      ],
      cond: 'Válido viernes, sábados y domingos; máximo 1 noche. No aplica para la primera semana de estreno indicada por el hotel (16 al 23 de diciembre); sí desde el 24 de diciembre. Voucher sin descuento: 3 meses de validez.'
    },
    pijamada: {
      cat: 'Alojamiento', img: img('promo-pijamada.webp'), alt: 'Madre e hija en pijama sonriendo y abrazadas sobre la cama.',
      tag: 'Una noche de diversión asegurada', name: 'Experiencia Pijamada', priceLabel: 'Desde', price: 'US$ 440',
      desc: 'Habitaciones conectadas para hasta 4 niños (menores de 12 años) y 1 adulto, con cena, desayuno, una hora de piscina y parking.',
      includes: [
        'Habitaciones conectadas para hasta 4 niños (menores de 12 años) y 1 adulto',
        'Cena: menú infantil para los niños; menú bar y refresco para adultos (sin alcohol)',
        'Desayuno',
        'Una hora de piscina interior templada (uso no exclusivo, horario a coordinar)',
        'Parking para un auto',
        'Check in 15 h · Check out 12 h'
      ],
      cond: 'IVA incluido. Huéspedes adicionales desde US$ 49. Todos los menores deben presentar documento de identidad. No cancelable; cambio de fecha avisando 24 h antes.'
    },
    ladies: {
      cat: 'Alojamiento', img: img('promo-ladies.webp'), alt: 'Tres amigas sonriendo en la cama con copas y una tabla de desayuno.',
      tag: 'Pasá una noche de amigas increíble', name: 'Ladies Night', priceLabel: 'Desde', price: 'US$ 385',
      desc: 'Habitación doble para hasta 4 amigas o habitaciones conectadas, tapeo o servicio de té completo, mascarillas Onérique, desayuno, piscina y parking.',
      includes: [
        'Habitación double double (2 camas) para hasta 4 amigas o habitaciones conectadas (+US$ 115)',
        '4 mascarillas faciales de Onérique',
        'Tapeo o servicio de té completo en Sudestada',
        'Desayuno',
        'Acceso a piscina templada y Fitness Center',
        'Parking para un auto',
        'Check in 15 h · Check out 12 h',
        'Beauty Moment by Onérique opcional (+US$ 60)'
      ],
      cond: 'IVA incluido. Huésped extra +US$ 96. Voucher sin descuento: 3 meses de validez. No cancelable; cambio de fecha avisando 24 h antes.'
    },
    bodas: {
      cat: 'Alojamiento', img: img('promo-bodas.webp'), alt: 'Manos de los novios tomadas el día de su boda.',
      tag: 'Hacemos que esa noche sea inolvidable', name: 'Paquete Bodas', priceLabel: 'Desde', price: 'US$ 275',
      desc: 'Habitación Deluxe o Suite con té para dos, chocolates y espumante de cortesía, desayuno y late check out hasta las 14 h.',
      includes: [
        'Habitación categoría Deluxe o Suite (Suite Deluxe +US$ 77)',
        'Té para 2 personas en Sudestada',
        'Cortesía de chocolates y espumante',
        'Desayuno',
        'Late check out 14 h'
      ],
      cond: 'IVA incluido. No reembolsable. No combinable con otras promociones. Sujeto a disponibilidad. No cancelable; cambio de fecha avisando 24 h antes.'
    },
    quince: {
      cat: 'Alojamiento', img: img('promo-quince.webp'), alt: 'Tres quinceañeras sonriendo con lentes de sol de colores.',
      tag: 'La magia de tus 15 comienza en Hilton', name: 'Paquete Quinceañera', priceLabel: 'Desde', price: 'US$ 209',
      desc: 'Habitación Deluxe o Suite, day use, merienda para 5 personas, piscina climatizada y fitness. Y la posibilidad de sacar fotos en las instalaciones del hotel.',
      includes: [
        'Habitación categoría Deluxe o Suite (Suite Deluxe +US$ 50)',
        'Day use en categoría Deluxe o Suite',
        'Merienda para 5 personas',
        'Acceso a piscina interior climatizada y fitness center',
        'Posibilidad de sacar fotos en las instalaciones del hotel'
      ],
      cond: 'IVA incluido. No reembolsable. No combinable con otras promociones. Sujeto a disponibilidad.'
    },
    'cine-cena': {
      cat: 'Alojamiento', img: img('sudestada-mesa.webp'), alt: 'Mesa del restaurante Sudestada junto a los ventanales.',
      tag: 'Una escapada de película completa', name: 'Cine + Cena + Estadía para 2', priceLabel: 'Desde', price: 'US$ 270',
      desc: 'Dos entradas de cine con pop y bebidas, cena de dos pasos en Sudestada, noche en habitación Deluxe para dos, desayuno, piscina y parking.',
      includes: [
        '2 entradas de cine + pop + 2 bebidas (válidas para la fecha de la estadía)',
        'Cena de 2 pasos en Sudestada: principal, postre, 2 copas de vino y 2 bebidas sin alcohol',
        'Habitación Deluxe para 2 personas',
        'Desayuno y parking',
        'Acceso a piscina interior y fitness center'
      ],
      cond: 'Cierre del restaurante: 22:30 h. Máximo 1 noche. No aplica para la primera semana de estreno indicada por el hotel (16 al 23 de diciembre); sí desde el 24 de diciembre. Voucher sin descuento: 3 meses de validez.'
    },
    'shop-stay': {
      cat: 'Alojamiento', img: img('hotel-atardecer.webp'), alt: 'Fachada de Hilton Garden Inn Montevideo iluminada por el sol del atardecer.',
      tag: 'Compras navideñas y una noche de descanso', name: 'SHOP & STAY', priceLabel: 'Desde', price: 'US$ 149',
      desc: 'La combinación perfecta para diciembre: una noche en habitación Deluxe para 2 personas, con desayuno, parking, regalo de Montevideo Shopping y late check out hasta las 17 h.',
      includes: [
        'Habitación Deluxe para 2 personas (huéspedes extra disponibles)',
        'Desayuno y parking',
        'Regalo de Montevideo Shopping (1 por habitación)',
        'Late check out 17 h',
        'Acceso a piscina interior y fitness center'
      ],
      cond: 'IVA incluido. Válido únicamente del 11 al 24 de diciembre de 2026. No cancelable; cambio de fecha avisando 24 h antes. Coordiná tu fecha con reservas.hgimvd@hilton.com.'
    },
    'ladies-cine': {
      cat: 'Alojamiento', img: img('promo-ladies.webp'), alt: 'Amigas brindando en la habitación durante una escapada.',
      tag: 'Ladies Night con función de cine', name: 'Ladies Night + Cine', priceLabel: 'Desde', price: 'US$ 476',
      desc: 'La experiencia Ladies Night completa con una salida de cine: alojamiento para el grupo, tapeo o servicio de té, desayuno, piscina y parking.',
      includes: [
        'Habitación double double para hasta 4 amigas o habitaciones conectadas',
        '4 mascarillas faciales de Onérique',
        'Tapeo o servicio de té completo en Sudestada',
        'Entradas de cine',
        'Desayuno, piscina templada, fitness center y parking'
      ],
      cond: 'Precio publicado por el hotel en su tienda online. IVA incluido. No cancelable; cambio de fecha avisando 24 h antes. Consultá condiciones completas al reservar.'
    },
    dayuse: {
      cat: 'Gastronomía', img: img('card-piscina.webp'), alt: 'Piscina cubierta climatizada con deck de madera y salvavidas rojos.',
      tag: 'Piscina + Té · 2 horas', name: 'Day use (Piscina + Té)', priceLabel: 'Precio', price: 'US$ 50',
      desc: 'Dos horas para disfrutar de la piscina interior climatizada y, después, servicio de té en Sudestada Restaurant. No incluye habitación.',
      includes: [
        '2 h de piscina interior climatizada',
        'Servicio de té en Sudestada Restaurant',
        'Baño, ducha y servicio de toallas en el área de la piscina',
        'No incluye habitación'
      ],
      cond: 'Por adulto. Reserva previa y sujeto a disponibilidad. Los menores de edad deben concurrir con un adulto a cargo.'
    },
    desayuno: {
      cat: 'Gastronomía', img: img('sudestada-desayuno.webp'), alt: 'Mesa de desayuno buffet con croissants, waffles, frutas, café y jugo de naranja.',
      tag: 'Buffet · Cocina en vivo', name: 'Desayuno Buffet', priceLabel: 'Precio', price: 'US$ 27',
      desc: 'Desayuno buffet en Sudestada Restaurant con variedad de panes, patisserie, boulangerie, frutas, yogur, cereales, jugos, frutos secos, quesos, fiambres y opciones calientes con cocina en vivo.',
      includes: [
        'Válido para 1 persona',
        'Lunes a viernes de 7 a 10:30 h · Sábados y domingos de 7 a 11 h',
        'Voucher válido por 3 meses desde la fecha de compra'
      ],
      cond: 'No reembolsable. No acumulable con otras promociones. Menores de 3 años no pagan. Coordiná tu fecha con reservas.hgimvd@hilton.com.'
    },
    almuerzo: {
      cat: 'Gastronomía', img: img('sudestada-plato.webp'), alt: 'Plato de autor con pollo y vegetales frescos junto a una copa de vino blanco.',
      tag: 'Buffet · Todos los días', name: 'Almuerzo Buffet', priceLabel: 'Precio', price: 'US$ 39',
      desc: 'Almuerzo buffet con estación de platos fríos, buffet de platos calientes, mesa de dulces y servicio de cafetería. Incluye bebida sin alcohol, con opción de bebida alcohólica por US$ 4 adicionales.',
      includes: [
        'Bebida sin alcohol (opción con bebida alcohólica +US$ 4)',
        'Estación de platos fríos y buffet de platos calientes',
        'Mesa de dulces y servicio de cafetería',
        'Disponible de lunes a domingos'
      ],
      cond: 'Voucher válido por 3 meses desde la fecha de compra. No reembolsable. No acumulable con otras promociones.'
    },
    te: {
      cat: 'Gastronomía', img: img('escena-sudestada-lens.webp'), alt: 'Torre de tres pisos con bocados dulces y salados para el servicio de té.',
      tag: 'Todos los días · 16 a 19 h', name: 'Servicio de Té', priceLabel: 'Precio', price: 'US$ 22',
      desc: 'Una pausa dulce y salada: jugo de naranja, infusión caliente a elección, cookie de sésamo, profiterol de martín fierro, alfajor de maní, mini budín de limón, mini cake de dulce de leche, mini croissant bicolor, sándwiches de miga, scones y más.',
      includes: [
        'Jugo de naranja e infusión caliente a elección',
        'Bocados dulces: cookie de sésamo, profiterol de martín fierro, alfajor de maní, mini budín de limón, mini cake de dulce de leche, mini croissant bicolor',
        'Bocados salados: sándwiches de miga, mini scon de quesos, jesuita de bondiola y queso, roll de hojaldre',
        'Todos los días de 16 a 19 h'
      ],
      cond: 'Por persona. Reserva previa con 24 h de anticipación. No reembolsable. No acumulable con otras promociones. Sujeto a disponibilidad. Voucher válido por 3 meses.'
    },
    'cena-cine': {
      cat: 'Gastronomía', img: img('promo-cine.webp'), alt: 'Balde de pochoclo y vasos de bebida con el logo de Movie.',
      tag: 'Una noche de película · Para 2', name: 'Cena & Cine para 2', priceLabel: 'Precio', price: 'US$ 97',
      desc: 'Cenás en Sudestada Restaurant y luego vas directo desde el hotel al Movie de Montevideo Shopping a ver la película que elijas.',
      includes: [
        'Cena de 2 pasos (principal y postre) con bebidas sin alcohol y copa de vino',
        'Cena hasta las 22:30 h',
        '2 entradas de cine para Movie (misma fecha de la cena, película y horario a elección)',
        '2 bebidas y un pop'
      ],
      cond: 'Voucher válido hasta 3 meses desde la compra. No acumulable. No aplica para la primera semana de estreno indicada por el hotel (16 al 23 de diciembre); sí desde el 24 de diciembre. No reembolsable; cambios con 24 h de aviso.'
    }
  };

  var promoDialog = $('#promoDialog');
  var promoImg = $('#promoImg'), promoCat = $('#promoCat'), promoTag = $('#promoTag'), promoTitle = $('#promoTitle');
  var promoPriceLabel = $('#promoPriceLabel'), promoPrice = $('#promoPrice'), promoDesc = $('#promoDesc');
  var promoInc = $('#promoInc'), promoCond = $('#promoCond'), promoWa = $('#promoWa'), promoMail = $('#promoMail');
  var promoClose = $('#promoClose');
  var promoLastFocus = null;

  function openPromo(key, trigger) {
    var p = PROMOS[key];
    if (!p || !promoDialog) return;
    promoLastFocus = trigger || document.activeElement;
    promoImg.src = p.img;
    promoImg.alt = p.alt || '';
    promoCat.textContent = p.cat;
    promoTag.textContent = p.tag;
    promoTitle.textContent = p.name;
    promoPriceLabel.textContent = p.priceLabel || 'Desde';
    promoPrice.textContent = p.price;
    promoDesc.textContent = p.desc;
    promoInc.innerHTML = '';
    p.includes.forEach(function (item) {
      var li = document.createElement('li');
      li.textContent = item;
      promoInc.appendChild(li);
    });
    promoCond.textContent = p.cond || '';
    var text = 'Hola, quiero consultar por «' + p.name + '» (' + p.price + ') publicado en la web de Hilton Garden Inn Montevideo. ¿Me pasan disponibilidad y condiciones?';
    promoWa.href = waUrl(text);
    promoMail.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Consulta — ' + p.name) + '&body=' + encodeURIComponent(text);
    if (promoDialog.open) return;
    promoDialog.showModal();
    lockScroll();
  }

  /* Delegación de clics en tarjetas y tickets de promoción */
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-promo]') : null;
    if (!el) return;
    if (el.closest('dialog')) return;
    var key = el.getAttribute('data-promo');
    if (key && PROMOS[key]) openPromo(key, el);
  });

  /* Mostrar / ocultar promociones extra */
  var promosToggle = $('#promosToggle');
  if (promosToggle) {
    var promosToggleTxt = $('#promosToggleTxt');
    var promosIco = $('.btn__ico', promosToggle);
    var extras = $$('.promo[data-extra]');
    promosToggle.addEventListener('click', function () {
      var expanded = promosToggle.getAttribute('aria-expanded') === 'true';
      extras.forEach(function (card) { card.hidden = expanded; });
      promosToggle.setAttribute('aria-expanded', String(!expanded));
      if (promosToggleTxt) promosToggleTxt.textContent = expanded ? 'Ver las 10 promociones' : 'Ver menos promociones';
      if (promosIco) promosIco.textContent = expanded ? '↓' : '↑';
      if (!expanded) {
        window.requestAnimationFrame(function () { extras.forEach(function (card) { card.classList.add('in'); }); });
      }
    });
  }

  /* Diálogos: cierre con botón, backdrop y limpieza */
  function wireDialog(dialog, closeBtn, onClose) {
    if (!dialog) return;
    if (closeBtn) closeBtn.addEventListener('click', function () { dialog.close(); });
    dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener('close', function () {
      unlockScrollIfFree();
      if (onClose) onClose();
    });
  }
  wireDialog(promoDialog, promoClose, function () {
    if (promoLastFocus && document.contains(promoLastFocus) && typeof promoLastFocus.focus === 'function') {
      promoLastFocus.focus({ preventScroll: true });
    }
  });

  /* ==========================================================================
     PELÍCULA
     ========================================================================== */
  var filmDialog = $('#filmDialog');
  var filmVideo = $('#filmVideo');
  var openFilmBtn = $('#openFilm');
  var filmFigure = $('#filmFigure');
  var filmClose = $('#filmClose');
  function openFilm() {
    if (!filmDialog || filmDialog.open) return;
    filmDialog.showModal();
    lockScroll();
    if (filmVideo) {
      if (!filmVideo.getAttribute('poster')) filmVideo.setAttribute('poster', './assets/video/hgi-pelicula-poster.jpg');
      var p = filmVideo.play();
      if (p && typeof p.catch === 'function') p.catch(function () {});
    }
  }
  if (openFilmBtn) openFilmBtn.addEventListener('click', function (e) { e.stopPropagation(); openFilm(); });
  if (filmFigure) filmFigure.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#openFilm')) return; openFilm(); });
  wireDialog(filmDialog, filmClose, function () {
    if (filmVideo) { try { filmVideo.pause(); filmVideo.currentTime = 0; } catch (e) {} }
  });
  if (filmDialog) {
    filmDialog.addEventListener('cancel', function () {
      if (filmVideo) { try { filmVideo.pause(); } catch (e) {} }
    });
  }

  /* ==========================================================================
     ENLACES WHATSAPP CON MENSAJE PRECARGADO
     ========================================================================== */
  $$('[data-wa]').forEach(function (el) {
    var text = el.getAttribute('data-wa') || 'Hola, quiero hacer una consulta a Hilton Garden Inn Montevideo.';
    var url = waUrl(text);
    if (el.tagName === 'A') {
      el.setAttribute('href', url);
      if (!el.getAttribute('target')) { el.setAttribute('target', '_blank'); el.setAttribute('rel', 'noopener'); }
    } else {
      el.addEventListener('click', function () { window.open(url, '_blank', 'noopener'); });
    }
  });

  /* ==========================================================================
     INTERESES DESDE CTA → FORMULARIO
     ========================================================================== */
  var INTEREST_MAP = {
    'Habitaciones': 'Habitaciones y suites',
    'Eventos': 'Eventos y celebraciones',
    'Day use': 'Day use (piscina + té)',
    'Fiestas': 'Fiestas de fin de año',
    'Promoción': 'Una promoción'
  };
  var fInterest = $('#fInterest');
  $$('[data-interest]').forEach(function (el) {
    el.addEventListener('click', function () {
      if (!fInterest) return;
      var val = INTEREST_MAP[el.dataset.interest] || el.dataset.interest;
      var exists = Array.prototype.some.call(fInterest.options, function (o) { return o.value === val; });
      if (exists) fInterest.value = val;
    });
  });

  /* ==========================================================================
     FORMULARIO DE CONSULTA
     ========================================================================== */
  var form = $('#bookingForm');
  if (form) {
    var fName = $('#fName'), fEmail = $('#fEmail'), fIn = $('#fIn'), fOut = $('#fOut'), fGuests = $('#fGuests');
    var fPhone = $('#fPhone'), fMsg = $('#fMsg'), fWeb = $('#fWeb');
    var errName = $('#errName'), errEmail = $('#errEmail'), errDates = $('#errDates'), errForm = $('#errForm');
    var formSuccess = $('#formSuccess'), successMsg = $('#successMsg'), waAgain = $('#waAgain'), mailAgain = $('#mailAgain'), resetForm = $('#resetForm');

    var setError = function (input, errEl, msg) {
      if (errEl) errEl.textContent = msg || '';
      if (input) {
        if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
      }
    };

    var validate = function () {
      var first = null;
      var ok = true;

      var name = fName.value.trim();
      var nameMsg = name.length < 2 ? 'Contanos tu nombre para poder responderte.' : '';
      setError(fName, errName, nameMsg);
      if (nameMsg) { ok = false; first = first || fName; }

      var email = fEmail.value.trim();
      var emailMsg = '';
      if (!email) emailMsg = 'Ingresá tu email para que podamos responderte.';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) emailMsg = 'Revisá el email: parece incompleto.';
      setError(fEmail, errEmail, emailMsg);
      if (emailMsg) { ok = false; first = first || fEmail; }

      var dateMsg = '';
      if (fIn.value && fOut.value && fOut.value < fIn.value) dateMsg = 'La fecha de salida no puede ser anterior a la llegada.';
      if (dateMsg) {
        fIn.setAttribute('aria-invalid', 'true');
        fOut.setAttribute('aria-invalid', 'true');
        ok = false; first = first || fOut;
      } else {
        fIn.removeAttribute('aria-invalid');
        fOut.removeAttribute('aria-invalid');
      }
      if (errDates) errDates.textContent = dateMsg;

      if (errForm) errForm.textContent = ok ? '' : 'Revisá los campos marcados para poder enviar tu consulta.';
      if (first) first.focus();
      return ok;
    };

    var fmtDate = function (v) {
      if (!v) return '';
      var p = v.split('-');
      return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : v;
    };

    var buildMessage = function (d) {
      var lines = ['Hola, soy ' + d.name + '. Quiero hacer una consulta a Hilton Garden Inn Montevideo.'];
      if (d.interest) lines.push('Me interesa: ' + d.interest + '.');
      var stay = [];
      if (d.checkin) stay.push('Llegada: ' + fmtDate(d.checkin));
      if (d.checkout) stay.push('Salida: ' + fmtDate(d.checkout));
      if (d.guests) stay.push('Huéspedes: ' + d.guests);
      if (stay.length) lines.push(stay.join(' · ') + '.');
      if (d.phone) lines.push('Teléfono: ' + d.phone + '.');
      if (d.message) lines.push('Mensaje: ' + d.message);
      lines.push('Email: ' + d.email + '.');
      return lines.join('\n');
    };

    fName.addEventListener('input', function () { setError(fName, errName, ''); });
    fEmail.addEventListener('input', function () { setError(fEmail, errEmail, ''); });
    var clearDates = function () {
      if (errDates) errDates.textContent = '';
      fIn.removeAttribute('aria-invalid');
      fOut.removeAttribute('aria-invalid');
    };
    fIn.addEventListener('change', clearDates);
    fOut.addEventListener('change', clearDates);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (fWeb && fWeb.value) return; /* honeypot */
      if (!validate()) return;

      var data = {
        name: fName.value.trim(),
        email: fEmail.value.trim(),
        checkin: fIn.value,
        checkout: fOut.value,
        guests: fGuests.value,
        interest: fInterest ? fInterest.value : '',
        phone: fPhone.value.trim(),
        message: fMsg.value.trim()
      };
      var text = buildMessage(data);
      var url = waUrl(text);
      var mail = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Consulta web — ' + (data.interest || 'Hilton Garden Inn Montevideo')) + '&body=' + encodeURIComponent(text);

      if (waAgain) waAgain.setAttribute('href', url);
      if (mailAgain) mailAgain.setAttribute('href', mail);
      if (successMsg) {
        var first = data.name.split(/\s+/)[0];
        successMsg.textContent = 'Abrimos WhatsApp en una nueva pestaña con tu consulta' + (first ? ', ' + first : '') + '. Si no se abrió, usá uno de estos botones:';
      }

      window.open(url, '_blank', 'noopener');

      form.hidden = true;
      formSuccess.hidden = false;
      formSuccess.focus({ preventScroll: true });
    });

    if (resetForm) {
      resetForm.addEventListener('click', function () {
        form.reset();
        setError(fName, errName, '');
        setError(fEmail, errEmail, '');
        clearDates();
        if (errForm) errForm.textContent = '';
        formSuccess.hidden = true;
        form.hidden = false;
        fName.focus();
      });
    }
  }

  /* ==========================================================================
     VARIOS
     ========================================================================== */
  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* Cambios de preferencia de movimiento */
  if (typeof mqReduce.addEventListener === 'function') {
    mqReduce.addEventListener('change', function () {
      if (prefersReduced()) {
        if (kbAnim) { try { kbAnim.cancel(); } catch (e) {} kbAnim = null; }
        if (stageLens) { stageLens.style.setProperty('--lx', '0px'); stageLens.style.setProperty('--ly', '0px'); }
      } else if (stage) {
        startKenBurns();
      }
    });
  }
})();
