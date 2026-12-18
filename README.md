# Hilton Garden Inn Montevideo · Estancias — web editorial cinematográfica

Landing de una sola página para **Hilton Garden Inn Montevideo** (Av. Dr. Luis Bonavita 1315, Buceo, Montevideo) que recrea el lenguaje visual y de animación del reel de Instagram **[Db6j45bSgQr](https://www.instagram.com/reels/Db6j45bSgQr/)** —el sitio inmobiliario *Hierarchy Estates* mostrado en pantalla—: escenario oscuro full-bleed con título serif gigante, una **lente circular** que revela otra foto del hotel, órbita con texto giratorio, botón circular azul cielo, colección en overlay con tarjetas altas y capítulos editoriales con tipografía micro.

**Ver online:** [matt31101.github.io/hilton-garden-inn-montevideo](https://matt31101.github.io/hilton-garden-inn-montevideo/) · **Repositorio:** [github.com/Matt31101/hilton-garden-inn-montevideo](https://github.com/Matt31101/hilton-garden-inn-montevideo)

> **Rebrand completo.** El proyecto anterior (Sofitel) fue reemplazado por Hilton Garden Inn Montevideo: nueva marca, textos, fotos, video, estilos, scripts y documentación. No queda ninguna referencia a la marca anterior en el sitio.
>
> **Demo no oficial.** La marca, las fotografías, el video y los datos pertenecen a sus titulares y se usan con fines de prototipo. El reel de Instagram se tomó solo como referencia de animación y estructura; no se copiaron su marca, textos ni imágenes. Antes de publicar: pedir autorización al hotel y validar tarifas, condiciones y textos.

---

## Cómo verlo

- **Publicado en GitHub Pages:** https://matt31101.github.io/hilton-garden-inn-montevideo/ (rama `main`, carpeta raíz, sin build; el archivo `.nojekyll` evita el procesamiento de Jekyll).
- **En local:**

```bash
# Desde esta carpeta
python -m http.server 4173 --bind 127.0.0.1
```

Abrir **http://localhost:4173/**. No hay build ni dependencias: HTML + CSS + JavaScript vanilla y fuentes locales. También funciona abriendo `index.html` directamente (para el video del modal conviene el servidor local o un hosting estático).

- Página: `index.html`
- Estilos: `assets/css/styles.css?v=20261218f`
- Lógica: `assets/js/app.js?v=20261218f`
- Fondo interactivo: `assets/js/bg.js?v=20261218f`
- Efectos visuales (React Bits): `assets/js/effects.js?v=20261218f`
- Inventario de fotos, video, fuentes, fuentes de datos y notas legales: [`assets-manifest.json`](./assets-manifest.json)
- Brief maestro y prompts para regenerar/ampliar el sitio: [`PROMPT.md`](./PROMPT.md)

---

## Qué incluye la página

| Bloque | Contenido | Animación / interacción |
|---|---|---|
| Cortina de entrada + entrada del hero | Marca `HILTON GARDEN INN / Montevideo` con aro pulsante, rombo azul cielo y texto escalonado sobre un velo tinta | El velo se expande y desvanece con `scale` + `opacity` (compuesto por GPU, sin `clip-path`), un aro fino se abre como iris y la marca se eleva; al revelarse, el hero entra escalonado con WAAPI (header, órbita/lente, título, tagline, specs, detalle y pie, sólo `transform`/`opacity`), se cancela con clic/teclado/scroll/touch y queda oculto con `prefers-reduced-motion` |
| Header fijo (`#chrome`) | Botón Colección (ícono de dos líneas), wordmark centrado `HILTON GARDEN INN · MONTEVIDEO · URUGUAY` y botón Reservar | Transparente sobre el escenario; al scrollear pasa a barra translúcida con blur y barra de progreso de 1,5 px; el botón Reservar es píldora con hover azul cielo |
| Fondo interactivo (global) | Canvas 2D fijo detrás de todas las secciones y el footer: ondas topográficas en azul cielo y marfil, polvo suspendido con parallax y resplandor que acompaña al puntero; dos glows estáticos (azul cielo arriba-izquierda, ámbar abajo-derecha) | El resplandor y las ondas siguen al puntero con suavizado; al hacer clic o tap se dispara un pulso circular; en reposo el foco deriva lentamente; el campo se mece con el scroll; se pausa con la pestaña oculta, usa menos líneas y DPR reducido en mobile y dibuja un cuadro estático con `prefers-reduced-motion` |
| Efectos visuales interactivos (React Bits) | Inspirados en componentes de [reactbits.dev](https://reactbits.dev/get-started/index) y portados a vanilla: anillo especular que apunta al cursor, barrido de brillo y arco de luz giratorio en botones primarios (`SpecularButton`, `StarBorder`), atracción magnética con resorte (`Magnet`), luz y borde iluminado en tarjetas (`SpotlightCard`), destello diagonal al entrar (`GlareHover`), chispas al hacer clic (`ClickSpark`) y métricas que cuentan desde 0 (`CountUp`) | El anillo especular sigue el ángulo del puntero; los CTA primarios tienen un arco de luz que sólo gira cuando están visibles; el magnet usa física de resorte y `translate`; spotlight y magnet comparten un único loop rAF con lectura/escritura separadas; el destello cruza en 760 ms; las chispas usan un canvas superpuesto que sólo se anima mientras hay pulsos; todo se desactiva con `prefers-reduced-motion` |
| Escenario / hero (`#stage`, 100svh) | **4 escenas**: Montevideo (fachada al atardecer + lente fachada de día), Sudestada (brunch + lente torre de té), Estancia (habitación + lente living de suite), Piscina (piscina cubierta + lente mesa de café). Título Bodoni Moda gigante, tagline, especificaciones, "Ver detalle", órbita SVG con texto giratorio y marcas, lente circular, leyenda de lente, indicadores de líneas (sin numeración), "Deslizá para explorar" y "Siguiente estancia" con círculo azul cielo | Transición entre escenas con **revelado circular** (`clip-path: circle()`) que nace en la lente o en la tarjeta elegida; la lente hace crossfade; el texto sale/entra con blur, desplazamiento y tracking; Ken Burns lento en el fondo; la lente sigue el puntero con suavizado (o deriva idle); arrastre/swipe horizontal, flechas ←/→ del teclado, botones e indicadores; `aria-live` anuncia cada escena |
| Colección (overlay `#collection`) | Overlay oscuro a pantalla completa con botón cerrar, marca, título "Elegí tu estancia" y **4 tarjetas altas** (Montevideo · Sudestada · Estancia · Piscina), cada una con foto, pill de categoría, nombre serif, subtítulo, dato y círculo ↗; enlaces rápidos a Promociones, Eventos, Ubicación, Contacto y WhatsApp | Se abre desde el botón Colección (header) o "Ver la colección" (footer); bloqueo de scroll; trampa de foco y `Esc`; tarjetas con entrada escalonada, hover con elevación/zoom y botón; al elegir una tarjeta se cierra el overlay y la escena se revela con un círculo que nace desde la tarjeta; en mobile las tarjetas son un carrusel horizontal con snap |
| 01 · El hotel (`#hotel`) | "Somos Hilton, somos hospitalidad."; 4 métricas (172 habitaciones, 200 m de la Rambla, 05 salones, terraza P16); chips de servicios; composición de fotos con badge de ubicación, inset circular del cartel y aro decorativo; **reseñas** con puntaje 4,4/5 y tres citas de huéspedes | Reveals con `IntersectionObserver`, zoom suave de imágenes y botones píldora; enlace "Ver en el mapa" a Google Maps |
| 02 · Sudestada (`#sudestada`) | "Aromas y sabores de acá y de allá."; **bento mosaico de 6 fotos + tarjeta editorial** ("Del primer café a la última copa"); horarios de desayuno, almuerzo, té y cena; tarjeta destacada de Servicio de té (US$ 22) | Hover con zoom en el bento; reveals escalonados; CTA "Reservar una mesa" y "Reservar mi té" con mensaje precargado a WhatsApp |
| 03 · Estancia (`#estancia`) | "Descansar bien es parte del viaje."; 157 Deluxe de 33 m² y 15 suites de 65 m²; grilla de amenities; **galería interactiva de 4 slides** (Deluxe King, Deluxe Doble, Suite, Accesible) con miniaturas, flechas, pill y nota descriptiva | Pestañas con `role="tab"` y navegación por flechas/Home/End; crossfade de imágenes y de textos; botones prev/next; CTA "Consultar disponibilidad" que preselecciona el interés en el formulario |
| 04 · Bienestar (`#bienestar`) | "Bajar el ritmo, sin salir del hotel."; banner de piscina cubierta climatizada; lista de 3 beneficios; **tarjeta Day use** (US$ 50: 2 h de piscina + servicio de té, sin habitación) | Reveals, hover y CTA "Consultar Day Use" a WhatsApp con mensaje precargado |
| 05 · Eventos (`#eventos`) | "Momentos que se celebran acá."; 5 salones con luz natural; enfoque carbono neutral; **selector de salones** (Orquídea A & B, Jazmín, Fresia, Alelí) con foto, medidas, descripción y capacidades | Pestañas accesibles (`role="tab"`) con cambio de imagen en fundido, capacidades dinámicas y teclado; CTA "Pedir presupuesto" que preselecciona "Eventos y celebraciones" en el formulario |
| 06 · Promociones (`#promociones`) | "Una buena excusa para quedarte."; **grilla de 10 promociones de alojamiento** (Escapada para dos, Family Plan, Cine & Estadía, Pijamada, Ladies Night, Paquete Bodas + 4 extra: Quinceañera, Cine + Cena + Estadía, SHOP & STAY, Ladies Night + Cine) con botón "Ver las 10 promociones"; **panel Fiestas de Fin de Año** (4 eventos, precios y beneficios); **tira de gastronomía & day use** (5 opciones con precio) | Cada tarjeta abre un `<dialog>` nativo con foto, categoría, precio, descripción, lista "Incluye", condiciones y CTA a WhatsApp/email con el mensaje redactado; botón para expandir/contraer las 4 promociones extra; panel de Fiestas con botones "Reservar" por WhatsApp |
| 07 · La película (`#pelicula`) | Banner con poster, título "Montevideo, en movimiento." y botón circular azul cielo "Ver película" | Abre un `<dialog>` con el video institucional de 40 s (`hgi-pelicula.mp4`, 1280×720, H.264, sin audio); reproduce con controles nativos, pausa y reinicia al cerrar; cierre por botón, backdrop o `Esc` |
| 08 · Ubicación (`#ubicacion`) | "Entre el río y la ciudad."; dirección; distancias (Rambla 200 m, WTC enfrente, Montevideo Shopping conectado, Sudestada 2º piso); botones a Google Maps y WhatsApp; redes; collage con foto de la Rambla e inset del ingreso | Reveals y hovers; enlaces externos con `rel="noopener"` |
| 09 · Reservar (`#reservar`) | "¿Nos vemos en Montevideo?"; **formulario de consulta** (nombre, email, llegada, salida, huéspedes, interés, teléfono, mensaje) con honeypot; tarjeta de contacto directo (email, teléfono, WhatsApp, dirección, check in/out) y figura con cita "Somos Hilton, somos hospitalidad." | Validación inline accesible (`aria-invalid`, `aria-describedby`, foco en el primer error, errores por campo); al enviar redacta la consulta y abre WhatsApp en pestaña nueva; panel de éxito con "Abrir WhatsApp", "Enviar por email" (`mailto:`) y "Hacer otra consulta"; los CTA `[data-interest]` preseleccionan el interés |
| Footer (`#pie`) | Wordmark, dirección, redes, navegación completa, contacto, horarios de Sudestada y nota legal; marca de agua gigante "Montevideo" | Enlaces a secciones; botón "Ver la colección" reabre el overlay |
| Barra de WhatsApp | Todos los botones/anchors `[data-wa]` | `app.js` arma `https://wa.me/59826238000?text=…` con el mensaje correspondiente (reservas, té, day use, eventos, fiestas, cómo llegar, promociones) |

**Detalles técnicos**

- HTML semántico + CSS moderno + JavaScript vanilla (sin frameworks, sin build, sin dependencias externas en runtime).
- Fuentes locales en `assets/fonts/`: **Bodoni Moda** (variable, normal e itálica) para títulos display y números; **Cormorant Garamond** (variable, normal e itálica) para itálicas editoriales y citas; **Manrope** (variable) para UI, microetiquetas y cuerpo. Preload de las fuentes críticas.
- Tokens en `assets/css/styles.css`: tinta `#0b0d10`, marfil `#f2eee5`, azul cielo `#b9d4ee` (botones y acentos), ámbar `#d8a76b` (panel de Fiestas), bordes hairline, radios 20–26 px en tarjetas e imágenes, grano sutil en escenario y colección.
- **Motor de escenas** en `assets/js/app.js`: `SCENES` (título, tagline, specs, destino del detalle, fondo, lente, leyenda, anuncio), dos capas de fondo con `clip-path`, lente con dos capas en crossfade, Ken Burns con Web Animations API, texto con secuencia salida→reemplazo→entrada, cola de una transición pendiente, precarga diferida de imágenes de escenas.
- **Lente**: `requestAnimationFrame` con interpolación (lerp) que sigue el puntero (solo mouse/pen; hasta ±38/±26 px) y deriva en reposo o en touch; se pausa cuando el escenario sale del viewport (`IntersectionObserver`); se desactiva con movimiento reducido.
- **Fondo interactivo (`assets/js/bg.js`)**: canvas 2D fijo (`position: fixed; z-index: 0; pointer-events: none`, `aria-hidden="true"`) detrás de `main` y del footer, que son transparentes para dejarlo ver (el escenario, el overlay y los diálogos siguen siendo opacos). Dibuja ~38 líneas topográficas (22 en mobile) con dos senos por punto y una ondulación de deriva; el puntero (radio ~235 px) levanta ondas concéntricas y un resplandor radial, y cada clic/tap agrega un pulso expansivo de ~1,15 s. Suma polvo suspendido (24 motas, 14 en mobile) con parallax de scroll; tras 2,6 s sin movimiento el foco sigue una trayectoria idle. El lienzo se limita a 2560×1600 px (DPR ≤ 1,75 en escritorio y 1,5 en mobile), se pausa con `visibilitychange`, se reconstruye con `resize` (debounce 160 ms) y con movimiento reducido dibuja un único cuadro estático.
- **Colección**: overlay `role="dialog"` con `aria-modal`, bloqueo de scroll con `scrollbar-gutter: stable` (sin salto de layout), trampa de foco, cierre con `Esc`, retorno de foco y revelado circular desde la tarjeta elegida.
- **Diálogos**: `<dialog>` nativo con `showModal()`, cierre por botón/backdrop/`Esc`, bloqueo de scroll y foco devuelto al disparador; el video se pausa y reinicia al cerrar.
- **Formulario sin backend**: valida en el navegador y prepara el texto para WhatsApp (`wa.me`) o `mailto:`. No se envía nada a un servidor. Honeypot `website`.
- **Efectos React Bits (`assets/js/effects.js`)**: port vanilla de `SpecularButton`, `StarBorder`, `Magnet`, `SpotlightCard`, `GlareHover`, `ClickSpark` y `CountUp` (referencias del registro público de React Bits, MIT + Commons Clause, David Haz; no se incluye React ni `motion`). Botones/pills/círculos (`.btn`, `.chrome__cta`, `.round`, `.stage__next-circle`, `.film__play .circle`) reciben anillo especular cónico (`--ang`/`--spec`), barrido de brillo (`fx-sheen`, 760 ms) y, los primarios, un arco de luz giratorio (`fx-star`, pausado fuera de pantalla con `IntersectionObserver`). `Magnet` y `SpotlightCard` comparten un único loop `requestAnimationFrame` con fase de lectura de rects y fase de escritura (sin layout thrashing), duermen cuando todo está en reposo y mueven capas estáticas con `transform` en lugar de repintar gradientes. `GlareHover` cruza un destello diagonal de 760 ms al entrar; `ClickSpark` dibuja 8 chispas durante 500 ms en un canvas fijo (sólo visible mientras hay pulsos); `CountUp` anima las cifras 172 / 200 / 05 al entrar en pantalla. Con `prefers-reduced-motion` no se inicializa ningún efecto.
- **Accesibilidad**: skip link, foco visible, `aria-expanded` en el botón de promociones, `role="tablist"`/`tab` en galería y salones, `aria-live` para cambios de escena y errores, etiquetas asociadas, `alt` descriptivos, contraste cuidado. **axe-core 4.10 (WCAG 2.1 A/AA + best-practice): 0 violaciones** en carga inicial, colección abierta, diálogo de promoción, diálogo de película y página completa.
- **Movimiento reducido**: sin cortina, Ken Burns, órbita, lente, reveals ni transiciones; cambio de escena instantáneo; reveals visibles; sin animaciones de tarjetas ni diálogos.
- **Rendimiento**: 37 fotos en **WebP** (4,05 MB totales; calidad 76, fachadas del hero 80) en lugar de JPEG (7,9 MB); `og-hgi-montevideo.jpg` (1200×630, 154 KB) sólo para redes; hero con `preload` y `fetchpriority="high"`; el resto con `loading="lazy"` y `decoding="async"`; las escenas restantes se precargan en tiempo ocioso (`requestIdleCallback`); el video usa `preload="none"` y el póster se asigna recién al abrir el modal (0 bytes de video en la carga inicial). El fondo interactivo (`bg.js`) usa un div compuesto por GPU para el resplandor del puntero y un canvas sólo para líneas y polvo, dibuja a ~36 fps, limita DPR/tamaño a 1920×1200 y se pausa cuando la pestaña está oculta, hay un overlay/diálogo abierto o el hero tapa el fondo; la órbita gira como transform del SVG completo (compuesto) y se pausa fuera de pantalla junto con Ken Burns y la lente. `backdrop-filter` reducido a 10–12 px y desactivado en mobile; sin `mix-blend-mode` ni blur en los efectos; un solo loop rAF para magnet + spotlight. **Medición local (Playwright + Edge headless, 1440×900):** LCP 1,3 s (antes 2,0 s), CLS 0, carga 0,5 s (antes 2,1 s), transferencia inicial 2,4 MB (antes 4,3 MB), 21 recursos. En móvil no hay blur de `backdrop-filter` y el canvas usa menos líneas y DPR reducido.
- **QA realizado con Playwright + Edge**: 28/28 pruebas funcionales aprobadas (arrastre, teclado, colección, foco, galería, salones, promociones, diálogos, video, formulario, reset, preselección de interés, cero errores de consola) y capturas revisadas en 360, 390, 768, 1024, 1280, 1366, 1440 y 1920 px. Sin scroll horizontal en ningún ancho. Escritorio, tablet y mobile; también verificado con JavaScript desactivado (el contenido y el hero siguen siendo legibles).

---

## Datos del hotel relevados (diciembre 2026)

Fuentes principales: sitio de promociones del hotel (`hiltongardeninnmontevideo-promos.com`: home, habitaciones, gastronomía, eventos, sostenibilidad, preguntas frecuentes, fiestas y tienda online `/category/Alojamiento` y `/category/Gastronomia`), sitio oficial de Hilton (`hiltongardeninn3.hilton.com/…/MVDMVGI`) y resultados de búsqueda/imágenes (Google/Bing, TripAdvisor, sitios de arquitectura). El detalle de cada URL está en `assets-manifest.json`.

- **Nombre:** Hilton Garden Inn Montevideo · **Dirección:** Av. Dr. Luis Bonavita 1315, Montevideo 11300, Uruguay (Buceo) · **Teléfono:** +598 2 623 8000 · **Email:** reservas.hgimvd@hilton.com · **Instagram:** [@hgi_montevideo](https://www.instagram.com/hgi_montevideo/) · **Facebook:** [/HGIMontevideo](https://www.facebook.com/HGIMontevideo/).
- **Entorno:** a 200 m de la Rambla, frente al World Trade Center y conectado con el Montevideo Shopping.
- **Habitaciones:** 172 en total — 157 Deluxe de 33 m² (cama King o 2 camas dobles, capacidad 2–4 personas) y 15 suites de 65 m² en dos ambientes (cama King + sofá cama, balcón, 2 TV LCD de 40", baño auxiliar, capacidad 3). Habitaciones accesibles (King o doble doble, baño adaptado, ducha de mano, escritorio, silla ergonómica, TV 40", mini nevera, Wi-Fi). Amenities: Wi-Fi sin cargo, TV LCD, mini nevera, plancha y tabla, secador, servicio de habitaciones, piscina cubierta climatizada, fitness center, centro de negocios, estacionamiento, pet-friendly, room service.
- **Sudestada Restaurante & Bar (2º piso):** desayuno buffet (lun–vie 07:00–10:30; sáb–dom 07:00–11:00), almuerzo (12:30–15:30), servicio de té (16:00–19:00) y cena (19:30–22:30); cocina local e internacional; snack bar y room service.
- **Bienestar:** piscina interior climatizada con deck de madera, fitness center, vestuarios/duchas/toallas en el área de piscina; **Day use** (2 h de piscina + servicio de té, US$ 50 por adulto, sin habitación).
- **Eventos:** 5 salones con luz natural — Orquídea A y B (130/133 m², foyer 100 m²; banquete 96, auditorio 130, cóctel 150, escuela 70, U 50, O 60), Jazmín (60 m², foyer 60 m²; mesas redondas 36, auditorio 32, escuela 50, U 27, O 30, cóctel 24), Fresia (60 m²; U 15, O 20) y Alelí (60 m², foyer 60 m²; U 12, O 14). Todos los eventos se desarrollan bajo un enfoque carbono neutral (política de sostenibilidad del hotel).
- **Promociones de alojamiento (tienda online):** SHOP & STAY US$ 149 (válida 11–24 dic 2026), Ladies Night US$ 385, Escapada para dos US$ 264, Family Plan US$ 231, Cine & Estadía para 2 US$ 176, Cine + Cena + Estadía para 2 US$ 270, Experiencia Pijamada US$ 440, Paquete Bodas US$ 275, Paquete Quinceañera US$ 209, Ladies Night + Cine US$ 476. Cada una tiene su detalle "Incluye" y condiciones en el diálogo de la tarjeta (objeto `PROMOS` en `app.js`).
- **Gastronomía & day use:** Servicio de Té US$ 22, Desayuno Buffet US$ 27, Almuerzo Buffet US$ 39, Day use (Piscina + Té) US$ 50, Cena & Cine para 2 US$ 97.
- **Fiestas de Fin de Año 2026:** Cena Noche Buena (24 dic, 20:30 h) USD 160; Brunch de Navidad (25 dic, 13:00 h) USD 70; Cena Fin de Año (31 dic, 20:30 h) USD 190; Brunch Año Nuevo (1 ene, 13:00 h) USD 85; 50% OFF menores de 12, sin cargo menores de 3 y 10% OFF para huéspedes.
- **Puntuación y reseñas:** 4,4/5 publicada por el hotel, con citas de huéspedes (mayo 2026, septiembre 2025, agosto 2024) reproducidas en la sección 01.

> Los precios, horarios y condiciones son los publicados por el hotel al 18/12/2026 y pueden variar. La promo SHOP & STAY tiene vigencia acotada (11 al 24 de diciembre de 2026): si se publica el sitio fuera de esas fechas, actualizarla o retirarla junto con el texto "desde US$ 149" del hero.

---

## Fotos y video

- **37 fotos optimizadas** en `assets/img/` (**4,05 MB** en total, **WebP** calidad 76 — fachadas del hero calidad 80 —, 20–311 KB cada una) + `og-hgi-montevideo.jpg` (JPEG 1200×630, 154 KB) para Open Graph provenientes del sitio de promociones del hotel (CDN Wix), de TripAdvisor, del estudio de arquitectura Hofstadter-Fregosi (`richof.com`), de `besthotelsmontevideo` y de un post de LinkedIn del Estudio Gómez Platero. Cada archivo, su rol en la página, sus dimensiones y su URL de origen están en [`assets-manifest.json`](./assets-manifest.json).
- **Video `assets/video/hgi-pelicula.mp4`:** video institucional de la home del sitio del hotel (original 1920×1080, 25 fps, 40,6 s, ~17 MB, sin audio). Se re-encodeó con ffmpeg a **1280×720, H.264 Main CRF 26, 25 fps, AAC 96 kb/s, `+faststart`**, resultando en **7,0 MB**, sin cortes ni textos añadidos. Poster: `assets/video/hgi-pelicula-poster.jpg` (cuadro en 00:01,6, 1280×720). El video original no tiene sonido (su pista de audio es silencio), por lo que la película se reproduce en silencio.
- **Fuentes:** Bodoni Moda, Cormorant Garamond y Manrope (SIL OFL 1.1), descargadas de Google Fonts y servidas localmente en `assets/fonts/` (5 archivos `.woff2`, 0,19 MB).

---

## Estructura del proyecto

```text
Hotel/
├─ index.html                     Página completa (fondo interactivo + hero + 9 capítulos + overlay + 2 diálogos)
├─ README.md                      Este documento
├─ PROMPT.md                      Brief maestro y prompts para regenerar/ampliar el sitio
├─ assets-manifest.json           Inventario de fotos, video, fuentes, datos y notas legales
└─ assets/
   ├─ css/styles.css              Sistema visual completo (tokens, escenario, overlay, secciones, responsive, reduced motion)
   ├─ js/app.js                   Motor de escenas, lente, colección, galerías, promociones, película y formulario
   ├─ js/bg.js                    Fondo interactivo (ondas topográficas, polvo y resplandor del puntero)
   ├─ js/effects.js               Efectos React Bits portados a vanilla (specular, magnet, spotlight, glare, chispas, count-up)
   ├─ fonts/                      Bodoni Moda, Cormorant Garamond y Manrope (woff2)
   ├─ img/                        37 fotos WebP optimizadas + og-hgi-montevideo.jpg (redes)
   └─ video/                      hgi-pelicula.mp4 + hgi-pelicula-poster.jpg
```

---

## Cómo personalizar

- **Escenas del hero:** editar `SCENES` en `assets/js/app.js` (título, tagline, specs, `#detalle`, fondo, lente, leyenda y texto de anuncio). Las imágenes viven en `assets/img/escena-*.webp`; conviene mantener 1920 px de ancho para fondos y ~1200–1400 px para lentes.
- **Colección:** las 4 tarjetas están en `index.html` dentro de `#collection` (`button.col-card[data-scene="0..3"]`); sus imágenes son `card-*.webp`.
- **Promociones:** el objeto `PROMOS` en `app.js` alimenta los diálogos; las tarjetas visibles y la grilla están en `index.html` (`article.promo[data-promo]`, las 4 extra llevan `data-extra hidden`). Para agregar una promoción: duplicar una tarjeta, cambiar `data-promo`, `aria-label`, textos, precio e imagen, y sumar la entrada correspondiente en `PROMOS` y en `promoInc`.
- **Habitaciones y salones:** `ROOMS` y `VENUES` en `app.js`; las imágenes y miniaturas están en `index.html` (galería `#roomGallery`) y se precargan al iniciar.
- **Formulario y WhatsApp:** número en `WA_NUMBER` y email en `EMAIL` (inicio de `app.js`); el mensaje se arma en `buildMessage`. Para cambiar el número, actualizar también los `href="https://wa.me/59826238000"` de `index.html` y los enlaces del footer/contacto.
- **Colores y tipografías:** tokens al inicio de `assets/css/styles.css` (`:root`), fuentes en `@font-face`.
- **Efectos visuales:** `assets/js/effects.js` aplica los efectos por selector (`.btn, .chrome__cta, .round, .stage__next-circle, .film__play .circle` para specular/brillo; `.promo, .col-card, .sudes__tea, .dayuse, .film, .contact-card` para spotlight; `.promo, .col-card, .bento, .hotel__fig--main, .well__banner, .ubi__fig--main, .resv__fig` para glare; `.stat__digits[data-count]` para CountUp). Los parámetros de magnet (padding, strength, maxOffset, resorte) y del fondo (líneas, fps, DPR) están al inicio de cada módulo. Para desactivar todo el movimiento, alcanza con `prefers-reduced-motion`; para quitar sólo los efectos, no cargar `effects.js`.
- **Fondo interactivo:** en `assets/js/bg.js` se ajustan la cantidad de líneas (`count` y `mCount`), la amplitud (`amp1`/`amp2`), la opacidad (`alpha`), el radio de influencia (`R`), la densidad de polvo y los colores (`SKY`, `IVORY`). Los glows estáticos de esquina viven en `.bg-canvas` (CSS). Para desactivarlo, alcanza con quitar el `<canvas id="bgCanvas">` y la etiqueta `<script>` de `bg.js`.
- **Caché:** al modificar CSS o JS, subir el `?v=` de `index.html` (actualmente `20261218f`).

---

## Pendientes antes de publicar

1. **Derechos de marca, fotos y video:** confirmar autorización de Hilton / propietarios del hotel para usar nombre, imágenes y video. Algunas fotos provienen de sitios de terceros (TripAdvisor, estudios de arquitectura, LinkedIn, portales de viajes) y las fotos de promociones/banco del sitio del hotel pueden tener licencias de stock: reemplazarlas por material propio autorizado para uso comercial. Mientras tanto, mantener la leyenda de "Sitio de demostración no oficial" del footer.
2. **Tarifas, vigencias y condiciones:** validar precios de promociones, condiciones de la tienda online, horarios de Sudestada y datos de Fiestas 2026 con el hotel. La promo SHOP & STAY (US$ 149) y el texto "desde US$ 149" del hero rigen solo del 11 al 24 de diciembre de 2026; actualizarlos si el sitio se publica después.
3. **WhatsApp:** el sitio usa `https://wa.me/59826238000` (formato internacional con dígitos, sin `+` ni guiones) a partir del teléfono publicado por el hotel. Confirmar que esa línea tenga WhatsApp Business activo antes de promocionar los botones; si no, reemplazar por el número correcto o derivar a un formulario/email.
4. **Reseñas y puntaje:** las citas y el 4,4/5 provienen del sitio del hotel (sección de opiniones). Validar su uso y vigencia; idealmente conectar un widget oficial de reseñas.
5. **Formulario:** hoy redacta y abre WhatsApp o `mailto:`; si se quiere recibir consultas en un panel, conectar Supabase (tabla de leads + política RLS + aviso al equipo) o un servicio de formularios.
6. **Video:** el MP4 pesa 7 MB y se sirve completo en el modal (el servidor local de Python no siempre soporta peticiones parciales `Range`; en Vercel/Netlify/Cloudflare funciona bien). Si se consigue material filmado con música licenciada, reemplazar `hgi-pelicula.mp4` manteniendo 16:9.
7. **Producción:** publicar como sitio estático (Vercel, Netlify, Cloudflare Pages o GitHub Pages). Actualizar `og:image` a una URL absoluta del dominio final y revisar indexación/analytics si corresponde.
