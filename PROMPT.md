# PROMPT maestro · Hilton Garden Inn Montevideo «Estancias»

Este documento reúne el brief de diseño, los datos relevados, la especificación de animación e interacción y los prompts listos para copiar si se quiere regenerar, ampliar o migrar el sitio con un asistente de IA o un desarrollador. El resultado implementado está en `index.html`, `assets/css/styles.css`, `assets/js/app.js` y `assets-manifest.json`.

---

## 1. Contexto y objetivo

- **Qué construir:** una experiencia web editorial de una sola página para **Hilton Garden Inn Montevideo** (Av. Dr. Luis Bonavita 1315, Buceo, Montevideo, Uruguay), con estética cinematográfica oscura y animaciones propias de un sitio de colección.
- **Referencia visual y de animación:** reel de Instagram [`https://www.instagram.com/reels/Db6j45bSgQr/`](https://www.instagram.com/reels/Db6j45bSgQr/) (cuenta de Roger Regueira), donde se muestra en pantalla un sitio inmobiliario llamado *Hierarchy Estates*. Se toma **solo** el lenguaje visual, la estructura y las animaciones; no se copian marca, textos ni fotos.
- **Rebrand:** reemplazar por completo el proyecto anterior (Sofitel Montevideo) por Hilton Garden Inn Montevideo. Ninguna referencia a la marca anterior debe quedar en el sitio.
- **Idioma:** español rioplatense (Uruguay), con voseo natural en llamados ("Elegí", "Deslizá", "Contanos", "Reservá"), sin exageraciones ni promesas no verificadas.
- **Entrega:** HTML + CSS + JavaScript vanilla, sin build ni dependencias externas en runtime, fuentes locales, assets locales, listo para servir con `python -m http.server 4173 --bind 127.0.0.1`. Debe verse y funcionar en escritorio, tablet y mobile.

---

## 2. Análisis del reel de referencia (qué se replica)

El reel (23,7 s, 720×1280) muestra una notebook/tablet con un sitio oscuro de propiedades de lujo. Elementos observados y su traducción al hotel:

| En el reel (*Hierarchy Estates*) | En Hilton Garden Inn Montevideo |
|---|---|
| Fondo full-bleed de una propiedad a la hora azul, con zoom lento | Escenario de 100svh con fotos reales del hotel: fachada al atardecer, brunch, habitación, piscina |
| Wordmark micro centrado arriba (`HIERARCHY ESTATES`) con líneas y rombo | `HILTON GARDEN INN` con líneas que terminan en rombos azul cielo y bajada `MONTEVIDEO · URUGUAY` |
| Menú hamburguesa minimal arriba a la izquierda (dos/tres líneas) y link micro a la derecha (`PRIVATE LISTINGS`) | Botón circular con dos líneas + "COLECCIÓN" (abre el overlay) y píldora "RESERVAR" |
| Título serif display gigante en mayúsculas, con mucho tracking, centrado (`CANYON`, `NOMAD`, `MIRAGE`) | Títulos **Bodoni Moda** en mayúsculas: `MONTEVIDEO`, `SUDESTADA`, `ESTANCIA`, `PISCINA` |
| Línea micro debajo del título (ciudad/estado) + línea de datos (precio, camas, baños, m²) + "VIEW PROPERTY DETAILS" subrayado | Tagline (`EL HOTEL · BUCEO, URUGUAY`), specs (`172 HABITACIONES & SUITES · A 200 M DE LA RAMBLA · DESDE US$ 149`) y "VER DETALLE" con subrayado fino |
| Un **aro circular fino** alrededor del centro, con marcas pequeñas; dentro, una **lente circular** que muestra otra foto de la misma propiedad y se desplaza con el puntero | Órbita SVG con aro exterior, aro punteado interior, texto giratorio lento (`HILTON GARDEN INN · MONTEVIDEO · ESTANCIAS · MMXXVI ·`), 4 marcas en cruz y lente circular con crossfade entre escenas; la lente sigue el puntero con suavizado y deriva lentamente en reposo/touch |
| Cambios de escena con **revelado circular** y transición de título | `clip-path: circle()` desde la lente o desde la tarjeta elegida, crossfade de lente, salida/entrada de textos con blur y tracking, Ken Burns del fondo |
| Botón circular **azul cielo** abajo a la derecha con flecha y micro etiqueta (`NEXT RESIDENCE`) | Círculo azul cielo `#b9d4ee` con flecha → y etiqueta `SIGUIENTE ESTANCIA`; a la izquierda, indicadores de líneas (sin numeración); al centro, "Deslizá para explorar" con línea animada |
| Pantalla de colección: overlay gris oscuro, botón cerrar circular arriba a la izquierda, wordmark centrado, título grande a la derecha ("Select a residence"), 3 tarjetas altas redondeadas con foto, pill, nombre serif, datos, precio y círculo azul con flecha | Overlay `Elegí tu estancia`: 4 tarjetas altas redondeadas (`Montevideo`, `Sudestada`, `Estancia`, `Piscina`) con pill de categoría, subtítulo micro, nombre serif, regla, dato y círculo ↗; enlaces rápidos al pie |
| Paleta: carbón casi negro, marfil, azul cielo; tipografía serif de alto contraste + microetiquetas en sans geométrica con tracking amplio; grano sutil | Tinta `#0b0d10`, marfil `#f2eee5`, azul cielo `#b9d4ee`, ámbar `#d8a76b` solo en el panel de Fiestas; Bodoni Moda + Cormorant Garamond (itálicas) + Manrope; grano SVG sutil |

**Qué se agrega para convertirlo en una web de hotel útil:** capítulos editoriales debajo del hero (hotel y reseñas, gastronomía, habitaciones, bienestar, eventos, promociones, película, ubicación y contacto), overlay de colección con navegación rápida, diálogos de detalle de promociones, película en `<dialog>`, formulario que redacta la consulta para WhatsApp/email, CTA de reserva siempre visible y un fondo interactivo de ondas topográficas, polvo y resplandor del puntero que recorre todas las secciones.

---

## 3. Datos del hotel (relevados el 18/12/2026)

Fuentes: sitio de promociones del hotel (`https://www.hiltongardeninnmontevideo-promos.com/`), sitio oficial Hilton (`hiltongardeninn3.hilton.com/…/MVDMVGI`), resultados de búsqueda e imágenes. Detalle de URLs en `assets-manifest.json`.

- **Nombre:** Hilton Garden Inn Montevideo
- **Dirección:** Av. Dr. Luis Bonavita 1315, Montevideo 11300, Uruguay — barrio Buceo
- **Teléfono:** +598 2 623 8000 · **Email:** reservas.hgimvd@hilton.com
- **Instagram:** https://www.instagram.com/hgi_montevideo/ · **Facebook:** https://www.facebook.com/HGIMontevideo/
- **Mapa:** https://www.google.com/maps/search/?api=1&query=Hilton+Garden+Inn+Montevideo+Av.+Dr.+Luis+Bonavita+1315
- **WhatsApp (usado en el sitio):** `https://wa.me/59826238000` (a confirmar con el hotel)
- **Ubicación:** a 200 m de la Rambla, frente al World Trade Center, conectado con el Montevideo Shopping. Terraza del piso 16 con vista al río.
- **Habitaciones:** 172 en total — **157 Deluxe de 33 m²** (cama King o 2 camas dobles; hasta 2 o 4 personas; mini nevera, TV LCD, plancha y tabla, secador de pelo, ducha de mano) y **15 suites de 65 m²** en dos ambientes (cama King + sofá cama, balcón, 2 TV LCD de 40", baño auxiliar, capacidad 3 personas). Habitaciones accesibles (2 camas dobles o King, baño adaptado, ducha de mano, TV 40", escritorio, silla ergonómica, mini nevera, Wi-Fi de cortesía). Amenities: Wi-Fi sin cargo, TV LCD, mini nevera, plancha y tabla, secador, servicio de habitaciones/room service, piscina cubierta climatizada, fitness center, centro de negocios, estacionamiento gratuito, pet-friendly, sector no fumador.
- **Sudestada Restaurante & Bar (2º piso):** cocina local e internacional; desayuno buffet (lun–vie 07:00–10:30, sáb–dom 07:00–11:00), almuerzo (12:30–15:30), servicio de té (16:00–19:00), cena (19:30–22:30); snack bar y room service. El servicio de té incluye jugo de naranja, infusión a elección, bocados dulces (cookie de sésamo, profiterol de martín fierro, alfajor de maní, mini budín de limón, mini cake de dulce de leche, mini croissant bicolor) y salados (sándwiches de miga, mini scon de quesos, jesuita de bondiola y queso, roll de hojaldre), con reserva previa de 24 h.
- **Bienestar:** piscina interior climatizada con deck de madera, fitness center, vestuarios/duchas/toallas en el área de piscina. **Day use (Piscina + Té) US$ 50 por adulto:** 2 h de piscina + servicio de té en Sudestada; no incluye habitación.
- **Eventos:** 5 salones con luz natural, modernos y adaptables; todos los eventos bajo enfoque carbono neutral.
  - **Orquídea A y B:** 130/133 m², foyer 100 m²; banquete 96, auditorio 130, cóctel 150, escuela 70, U 50, O 60.
  - **Jazmín:** 60 m², foyer 60 m²; mesas redondas 36, auditorio 32, escuela 50, U 27, O 30, cóctel 24.
  - **Fresia:** 60 m²; U 15, O 20.
  - **Alelí:** 60 m², foyer 60 m²; U 12, O 14.
- **Tienda online — Alojamiento:** SHOP & STAY **US$ 149** (promo válida 11 al 24 de diciembre de 2026: Deluxe 2 personas, desayuno, parking, regalo Montevideo Shopping, late check out 17 h, piscina y fitness), Ladies Night **US$ 385**, Escapada para dos **US$ 264**, Family Plan **US$ 231**, Cine & Estadía para 2 **US$ 176**, Cine + Cena + Estadía para 2 **US$ 270**, Experiencia Pijamada **US$ 440**, Paquete Bodas **US$ 275**, Paquete Quinceañera **US$ 209**, Ladies Night + Cine **US$ 476**.
- **Gastronomía / day use:** Servicio de Té US$ 22, Desayuno Buffet US$ 27, Almuerzo Buffet US$ 39, Day use US$ 50, Cena & Cine para 2 US$ 97.
- **Fiestas de Fin de Año 2026:** Cena Noche Buena (24 dic, 20:30 h) USD 160; Brunch de Navidad (25 dic, 13:00 h) USD 70; Cena Fin de Año (31 dic, 20:30 h) USD 190; Brunch Año Nuevo (1 ene, 13:00 h) USD 85; 50% OFF menores de 12, sin cargo menores de 3, 10% OFF huéspedes. Cenas con estaciones frías/calientes, pastas en vivo, mesa de dulces, brindis con espumante en la terraza del piso 16, open bar de vinos Bodega Pizzorno y whisky Johnnie Walker Black Label (brunches sin whisky).
- **Puntuación:** 4,4/5 publicada por el hotel, con reseñas de huéspedes (Juliana J. — mayo 2026; María Laura S. — septiembre 2025; Marcelo — agosto 2024).

> Todo precio o condición que no esté en esta lista **no debe inventarse**. El objeto `PROMOS` de `assets/js/app.js` contiene el "Incluye" y las condiciones de cada promoción; el `README.md` y `assets-manifest.json` documentan las fuentes.

---

## 4. Arquitectura de información

```text
Cortina de entrada (iris circular)
Header fijo (chrome): Colección · wordmark · Reservar   [barra translúcida + progreso al scrollear]
#stage   Escenario 100svh con 4 escenas y lente
#hotel   01 · El hotel + reseñas
#sudestada 02 · Gastronomía (bento + horarios + té)
#estancia  03 · Habitaciones & suites (galería)
#bienestar 04 · Piscina & fitness (+ Day use)
#eventos   05 · Salones & celebraciones (selector)
#promociones 06 · 10 promociones + Fiestas de Fin de Año + gastronomía/day use
#pelicula  07 · La película (video institucional en <dialog>)
#ubicacion 08 · Ubicación y contacto
#reservar  09 · Formulario + contacto directo
#pie       Footer con mega marca de agua "Montevideo"
#collection  Overlay de colección (role=dialog, aria-modal)
#promoDialog / #filmDialog  Diálogos nativos
```

**Escenas (`SCENES` en `app.js`):**

| # | id | Título | Tagline | Specs | Fondo | Lente | Leyenda de lente |
|---|---|---|---|---|---|---|---|
| 1 | `montevideo` | MONTEVIDEO | El hotel · Buceo, Uruguay | 172 habitaciones & suites · a 200 m de la Rambla · desde US$ 149 | `escena-montevideo-bg.webp` (fachada al atardecer) | `escena-montevideo-lens.webp` (fachada de día) | Fachada · mediodía |
| 2 | `sudestada` | SUDESTADA | Restaurante & bar · 2º piso | Cocina uruguaya e internacional · desayuno, almuerzo, té y cena · room service | `escena-sudestada-bg.webp` (brunch cenital) | `escena-sudestada-lens.webp` (torre de té) | Servicio de té · 16 a 19 h |
| 3 | `estancia` | ESTANCIA | Habitaciones & suites | 33 y 65 m² · cama King o dos camas dobles · vista abierta · Wi-Fi sin cargo | `escena-estancia-bg.webp` (habitación) | `escena-estancia-lens.webp` (living de suite) | Suite · living con vista |
| 4 | `piscina` | PISCINA | Bienestar · piscina cubierta & gimnasio | Piscina interior climatizada · fitness center · day use con té · deck de madera | `escena-piscina-bg.webp` (piscina) | `escena-piscina-lens.webp` (café y frutas) | Después del agua · el té |

**Tarjetas de colección:** 01 El hotel / `card-montevideo.webp`; 02 Gastronomía / `card-sudestada.webp`; 03 Habitaciones / `card-estancia.webp`; 04 Bienestar / `card-piscina.webp`. En el reel los títulos de tarjeta van en caja de título ("Canyon", "NoMad", "Mirage") y en el escenario en mayúsculas: replicar ese contraste.

---

## 5. Sistema visual

- **Paleta**
  - Tinta `#0b0d10` (fondo global), `#0f1217` / `#13171d` (paneles), `#07090b` (footer).
  - Marfil `#f2eee5`; marfil 74 % `rgba(242,238,229,.74)` (cuerpo), 54 % `rgba(242,238,229,.54)` (micro), líneas `rgba(242,238,229,.16 / .09 / .30)`.
  - Azul cielo `#b9d4ee` (acento principal: círculos, botones primarios, itálicas de títulos, pills), `#d6e6f7` (hover), texto sobre cielo `#0a1118`.
  - Ámbar `#d8a76b` (solo panel de Fiestas y su foto de espumante).
  - Error de formulario `#f5b7af`.
- **Tipografías locales**
  - **Bodoni Moda** (variable 400–900, normal e itálica; 45/52 KB woff2): títulos del escenario, títulos de sección, nombres de tarjetas/habitaciones/salones, precios y números grandes. Mayúsculas con `letter-spacing` 0.105em en el escenario (7–8.4em de relación con el diámetro del aro).
  - **Cormorant Garamond** (variable 300–700, normal e itálica): itálicas editoriales dentro de títulos y citas de reseñas. En títulos de sección: `em { font-family: Cormorant; font-style: italic; color: sky; font-size: 1.045em }`.
  - **Manrope** (variable 200–800): UI, microetiquetas, párrafos, botones, formularios. Microetiquetas: 600, mayúsculas, `letter-spacing` 0.16–0.34em, tamaño `clamp(0.6rem, 0.56rem + 0.12vw, 0.68rem)`.
- **Retícula y espaciado:** contenedor `min(100% - 2 * clamp(20px, 4.6vw, 64px), 1320px)`. Secciones (`act`) con padding bloque `clamp(58px, 7vw, 104px)`; cabecera de capítulo con borde superior hairline, meta a la izquierda (rombo azul cielo + etiqueta, sin numeración) y lugar a la derecha. Ritmo editorial amplio; títulos `clamp(2.35rem, 4.9vw, 4.65rem)`, `line-height: 1`, `letter-spacing: -0.014em`.
- **Radios:** 20–26 px en imágenes, tarjetas y paneles; pills 999px; botones circulares 36–56 px. El escenario y el overlay son full-bleed sin radio.
- **Botones:** primario `.btn--sky` (fondo cielo, texto tinta, sombra suave), secundario `.btn--ghost` (borde hairline, hover borde/texto cielo), `.linkline` (subrayado fino, hover cielo). Todos con icono de flecha que se desplaza 3 px al hover y elevación de 2 px.
- **Tarjetas glass:** gradiente blanco 7,5 %→2,5 %, borde marfil 14 %, `backdrop-filter: blur(18px) saturate(1.15)` y sombra; fallback opaco vía `@supports not`.
- **Grano:** SVG `feTurbulence` en data URI, opacidad 7,5 % con `mix-blend-mode: overlay`, solo en escenario y colección.
- **Favicon:** SVG inline con rect redondeado tinta, aro cielo y "H" serif marfil.
- **Iconografía:** sin librerías; SVG inline para flechas, play, check y cerrar; íconos de menú con dos líneas CSS.

---

## 6. Especificación de animación e interacción

1. **Cortina de entrada + entrada del hero:** la cortina es un overlay fijo (`#intro`, `pointer-events: none`) con un velo `::before` (gradiente tinta) que al agregarse `body.is-loaded` se expande y desvanece sólo con `transform: scale(1 → 1.75)` y `opacity` (1,2 s / 0,95 s, curvas suaves, compuesto por GPU, sin `clip-path` animado), un aro `::after` que se abre como iris (`introIris`, 1,25 s) y una marca centrada cuyos hijos entran escalonados (`introMarkIn` 0,6 s) mientras el contenedor se eleva y desvanece (0,38 s / 55 s). El script inline del `<head>` dispara `is-loaded` + el evento `hgi:reveal` a los 600 ms de `DOMContentLoaded`, a los 180 ms de `load` (respaldo 1,5 s) o al primer clic/tecla/touch/scroll; `app.js` oculta la cortina a los 1,7 s y ejecuta `runHeroIntro()`: animaciones WAAPI escalonadas con `fill: backwards` y curva `cubic-bezier(0.16, 0.84, 0.24, 1)` para header (60–160 ms), órbita + lente (`translate(-50%,-50%) scale(0.9 → 1)`, 1,4 s, 120 ms), título (200 ms), tagline (330 ms), specs (410 ms), detalle (490 ms) y pie (560–700 ms), todo sólo con `opacity`/`transform`. `cancelHeroIntro()` cancela esas animaciones si el usuario cambia de escena antes de que terminen. Con `prefers-reduced-motion` no se ejecutan y la cortina se oculta por CSS; sin JS la cortina no existe (`html:not(.js) .intro{display:none}`).
2. **Header:** `position: fixed; z-index: 70`. Estado inicial transparente. A `scrollY > 48` agrega `.is-scrolled`: fondo `rgba(10,12,16,.74)`, blur 18 px, borde inferior hairline, padding vertical 10 px y barra de progreso `scaleX` (variable `--sp` calculada con `scrollY / (scrollHeight - innerHeight)`). El botón de menú es un círculo de 42 px con dos líneas que se expanden al hover; foco visible con anillo circular.
3. **Escenario:**
   - Variables CSS: `--ring: clamp(420px, min(64vw, 74svh), 760px)` en escritorio; en `≤720px`: `clamp(300px, min(86vw, 56svh), 500px)`; en `≤560px`: `clamp(292px, min(86vw, 54svh), 420px)`; en escritorio con poca altura (`≤700px`): `clamp(380px, min(58vw, 70svh), 620px)`.
   - Título: `font-size: calc(var(--ring) / 7.5)` (escritorio), `/ 8.4` en `≤720px`; `letter-spacing: .105em` (`.07em` mobile); `text-shadow` doble para legibilidad; `white-space: nowrap`.
   - Contenido centrado en columna con padding asimétrico (`clamp(96px, 15.5svh, 150px)` arriba, `clamp(60px, 6.6svh, 64px)` abajo) para que el título cruce el centro de la lente.
   - Fondo: dos capas `.stage__layer` con `inset: -2%`, `background-size: cover`, `background-position: center`, `will-change: transform, clip-path`. La capa `.is-base` corre una animación Ken Burns de 16 s (`scale(1.105) → scale(1.018)`, easing `cubic-bezier(.16,.6,.2,1)`, `fill: forwards`) con Web Animations API.
   - Velo: `.stage__veil` con gradientes radiales/lineales para legibilidad; variantes por escena vía `body[data-scene="sudestada|estancia|piscina"]` (más oscuro al centro en Sudestada y Estancia, más claro en Piscina).
   - Órbita: contenedor cuadrado del tamaño de `--ring`, centrado al 50 %/50 %. Dentro, SVG `viewBox 0 0 200 200` con círculo exterior `r=97.4` (trazo marfil 40 %, grosor .22), círculo punteado interior `r=83` (trazo 20 %, dasharray `.3 2.7`), texto en `textPath` sobre radio 94.5 (`font-size 2.1px`, `letter-spacing 2.15px`, relleno marfil 64 %, repetido 3 veces para cubrir la circunferencia) dentro de un `<g>` que rota 360° en 110 s lineales (`transform-origin: 100px 100px; transform-box: view-box`). Cuatro marcas en cruz (11 px) al norte, este, sur y oeste del aro (`::before`/`::after`).
   - Lente: `.stage__lens` centrada, `width: 45.5%` del aro, `aspect-ratio: 1`, `border-radius: 50%`, `overflow: hidden`, sombra profunda + `inset 0 0 0 1px rgba(243,239,230,.26)`. Imagen con `filter: brightness(.84) saturate(1.04) contrast(1.02)` para que el texto blanco lea sobre ella. Dos capas `.lens__img` con `background-size: cover`, crossfade de opacidad 0,9 s y `transform: scale(1.07 → 1)` 1,5 s. Gloss con brillo radial superior izquierdo, gradiente diagonal, tinte oscuro radial y `inset` sombra + hairline. Transform: `translate3d(calc(-50% + var(--lx)), calc(-50% + var(--ly)), 0)`.
   - Parallax de lente: rAF continuo mientras el escenario está visible (`IntersectionObserver` al 4 %). En `pointermove` (mouse/pen, no touch) se calcula el vector normalizado desde el centro del escenario (±1). En reposo o touch se usa una deriva senoidal lenta (amplitud 0,5 / 0,36). Interpolación lerp 0,075 hacia el objetivo. Amplitud: `min(38px, 2.8 % ancho)` en X y `min(26px, 3 % alto)` en Y.
   - **Cambio de escena (`setScene`)**: bloqueo con cola de un pendiente. Origen = centro de la lente por defecto o coordenadas del clic (tarjeta de colección) convertidas al espacio del escenario y limitadas a su rectángulo. Al iniciar: actualiza `body[data-scene]`, hace crossfade de la lente (con leyenda que se desvanece y reaparece a los 430 ms), actualiza indicadores y anuncio `aria-live`; el texto entra en `.is-swapping` (opacidad 0, `translateY(-18px)`, blur 8 px, tracking .15em) durante 310 ms, se reemplaza el contenido, se pasa por `.is-entering` sin transición (opacidad 0, `translateY(24px)`, blur 8 px, tracking .055em) y se quita para animar la entrada con retardos escalonados (tagline .2 s, specs .27 s, detalle .36 s). La capa `.stage__layer--in` recibe la imagen nueva con `clip-path: circle(0px at ox oy)` y anima a `circle(radio at ox oy)` con radio = mayor distancia a las esquinas + 70 px, 1050 ms, `cubic-bezier(.76,0,.24,1)`, `fill: forwards`. Al terminar (`onfinish` o timeout de respaldo 1300 ms): el fondo nuevo pasa a `.is-base`, se reinicia Ken Burns, se oculta la capa entrante y se procesa la cola.
   - Entradas: botón siguiente, indicadores (clic), arrastre horizontal (pointer events, umbral 64 px, `|dx| > 1.25|dy|`, duración < 1200 ms, `touch-action: pan-y`, se ignora si empieza en `button`/`a`; un `click` posterior se cancela con captura), teclado `←`/`→` solo cuando el overlay/diálogos están cerrados, no hay foco en campos y el usuario está en el escenario (`scrollY ≤ max(40, 0.5 * alto)`).
   - Pie: `display: grid` 3 columnas (1fr auto 1fr), padding inferior `clamp(16px, 2.6svh, 28px)`. Izquierda: 4 botones `.stage__dot` sin numeración, con una línea (18 px inactiva; 46 px azul cielo activa; 14/36 px en mobile) y `aria-current="true"`. Centro: enlace "Deslizá para explorar" con línea vertical de 30 px y punto cielo animado (`scrollDot`, 2,3 s). Derecha: botón "Siguiente estancia" + círculo cielo `clamp(46px, 4vw, 56px)` con flecha SVG. En `≤720px`: grid `1fr auto`, se oculta la pista central y la etiqueta cambia a "Siguiente" (`.short`).
   - Cursor `grab` / `grabbing`; `user-select: none`; `isolation: isolate`; `min-height: 580px` (540px en mobile).
4. **Overlay de colección:** `position: fixed; inset: 0; z-index: 100; overflow-y: auto; overscroll-behavior: contain;` fondo radial `#181c24 → #101318 → #0a0c10` + grano. Transición de opacidad 0,5 s con `visibility` y atributo `hidden`. Al abrir: se quita `hidden`, se fuerza reflow, se agrega `.is-open` (dispara la animación de entrada de tarjetas `colCardIn` 0,85 s con retardo `0.12s + i * 0.07s`, desde opacidad 0, `translateY(46px)`, `scale(.97)`) y se bloquea el scroll (`html.lock`). Cabecera en grid 3 columnas (cerrar 46 px / marca centrada con rombo / título alineado a la derecha con "Cuatro experiencias · MMXXVI" y "Elegí tu estancia" con *estancia* en Cormorant itálica cielo). Tarjetas en grid de 4 columnas con `height: clamp(360px, 58svh, 600px)`, radio 24 px, borde marfil 14 %; la imagen escala 1,02 → 1,09 al hover y la tarjeta se eleva 6 px (propiedad `translate` para no chocar con la animación de entrada), borde cielo 55 % y sombra. Al hacer clic en una tarjeta: se captura su centro, se cierra el overlay, se sube el scroll al inicio si hace falta y a los 150 ms se llama `setScene(idx, {origin})` para que el círculo nazca desde donde estaba la tarjeta; el foco pasa al botón siguiente. En `≤900px`: tarjetas en carrusel horizontal con `scroll-snap-type: x mandatory`, ancho `min(78vw, 320px)`, padding del carril con sangría negativa, sin barra de scroll; cabecera en 2 filas (cerrar + marca / título a la izquierda).
5. **Reveals al scroll:** todos los `[data-reveal]` nacen con opacidad 0 y `translateY(26px)`; `IntersectionObserver` (`rootMargin: 0 0 -7% 0`, `threshold: .06`) agrega `.in` y deja de observar. Retardos con `--d` inline. Las imágenes dentro de figuras `[data-reveal]` y de tarjetas de promoción arrancan con `scale: 1.06` y pasan a `1` en 1,6 s; las tarjetas `promo` y las figuras `bento`/`film` escalan levemente al hover con especificidad cuidada (`.promo.in:hover …`). Con `prefers-reduced-motion` o sin JS todo es visible.
6. **Galería de habitaciones:** `role="tablist"` con 4 botones `role="tab"` (`aria-selected`, `tabindex` roving, `aria-controls="roomSlides"`), panel de imágenes apiladas con opacidad y `scale(1.05 → 1)` en 0,85 s / 1,6 s. Teclado: flechas, Home/End. Al cambiar, la galería entra en `.is-swapping` 200 ms (pill, caption y nota se desvanecen 7 px) y se actualizan tag, nombre, specs y nota; un temporizador cancela swaps previos. Flechas anterior/siguiente circulares glass de 42 px.
7. **Salones:** `role="tablist"` con 4 pestañas pills; panel `role="tabpanel"` con `aria-labelledby` dinámico. Cambio de imagen con `.is-fading` (opacidad 0, `scale 1.06`) 230 ms y actualización de meta, nombre, descripción y lista de capacidades; imágenes precargadas al iniciar. Teclado igual que la galería.
8. **Promociones:** 10 tarjetas `article.promo` con botón de superposición `.promo__hit` (cubre toda la tarjeta, `z-index: 4`, `aria-haspopup="dialog"`, `aria-label` descriptivo). Las 4 extra llevan `data-extra hidden`. El botón `#promosToggle` alterna `hidden`, `aria-expanded`, texto ("Ver las 10 promociones" ↔ "Ver menos promociones") e icono (↓ ↔ ↑); al mostrar agrega `.in` a las extra en el siguiente frame. Click delegado en `[data-promo]` (excepto dentro de diálogos) abre `#promoDialog` con `showModal()`.
9. **Diálogo de promoción:** panel grid 2 columnas (media 86 % / cuerpo 114 %), radio 26 px, `#11151b`, borde hairline. La media muestra imagen cover + pill de categoría; el cuerpo: tag micro cielo, título Bodoni, precio (`Desde`/`Precio` + monto), descripción, bloque "Incluye" conlista de rombos cielo, condiciones en texto pequeño con borde izquierdo, y botones "Consultar por WhatsApp" (cielo) y "Consultar por email" (ghost). Se rellenan desde `PROMOS[key]`; se construyen `wa.me/59826238000?text=…` y `mailto:reservas.hgimvd@hilton.com?subject=…&body=…`. Cierre: botón X (46 px glass), clic en el backdrop (el `<dialog>` ocupa todo el viewport con grid centrado y el panel es hijo; `e.target === dialog`), `Esc`. Al cerrar se desbloquea el scroll y el foco vuelve al disparador.
10. **Diálogo de película:** panel `min(100%, 1060px)` con cabecera (micro "La película · 00:40 · HD", título y botón cerrar), `<video controls playsinline preload="none" width=1280 height=720> (el póster se asigna por JS al abrir el modal)` y pie micro. Se abre desde el botón `.film__play` o haciendo clic en cualquier punto de `#filmFigure`; `showModal()`, bloqueo de scroll y `play()` con captura de error. Al cerrar (botón, backdrop, `Esc`) se pausa y se reinicia a 0; en `cancel` se pausa.
11. **Formulario:** validación propia al enviar (`novalidate`): nombre ≥ 2, email con regex simple, salida ≥ llegada si ambas existen; errores por campo en `<p class="field__err" aria-live="polite">`, `aria-invalid="true"`, mensaje general en `#errForm` (`role="alert"`) y foco en el primer campo inválido. Los errores se limpian al escribir/cambiar. Honeypot `website` fuera de pantalla; si tiene valor, no se envía. Mensaje armado por `buildMessage`: saludo, interés, llegada/salida/huéspedes en una línea, teléfono, mensaje y email. Al enviar: `waAgain` y `mailAgain` actualizados, `window.open(url, '_blank', 'noopener')`, se oculta el formulario, se muestra `#formSuccess` (foco programático, `tabindex="-1"`) con mensaje personalizado con el primer nombre. "Hacer otra consulta" resetea todo y enfoca el nombre. Enlaces `[data-interest]` preseleccionan la opción del select (`Habitaciones → Habitaciones y suites`, `Eventos → Eventos y celebraciones`, `Day use → Day use (piscina + té)`, `Fiestas → Fiestas de fin de año`, `Promoción → Una promoción`).
12. **WhatsApp centralizado:** todos los `[data-wa]` se procesan al iniciar: si son `<a>` se les asigna `href` y `target="_blank"`/`rel="noopener"`; si son `<button>` abren `window.open(waUrl(texto), '_blank', 'noopener')`. Textos precargados para mesa en Sudestada, servicio de té, Day use, eventos, cómo llegar, cada fiesta y cada promoción.
13. **Fondo interactivo (`assets/js/bg.js`):** canvas 2D fijo (`#bgCanvas.bg-canvas`) detrás de `main` y `.footer` (`z-index: 0`, `pointer-events: none`, `aria-hidden="true"`); `body` en tinta y secciones/footer sin fondo opaco (solo `.stage`, el overlay y los diálogos son opacos). Dibuja ~38 líneas topográficas (22 en mobile) con dos senos por punto más una ondulación de deriva, en un lienzo limitado a 2560×1600 px (DPR ≤ 1,75 escritorio / 1,5 mobile); el puntero (radio ~235 px) desplaza las líneas con ondas concéntricas y un resplandor radial (`rgba(185,212,238,.10)`), y cada clic/tap agrega un pulso expansivo de 1,15 s. Suma 24 motas de polvo (14 en mobile) con deriva y parallax de scroll; tras 2,6 s sin movimiento el foco sigue una trayectoria idle. El campo se mece lentamente con el scroll suavizado. Se pausa con `visibilitychange`, se reconstruye con `resize` debounced y, con `prefers-reduced-motion`, dibuja un único cuadro estático. Los glows estáticos de esquina (azul cielo arriba-izquierda, ámbar abajo-derecha) viven en el fondo CSS de `.bg-canvas`. El resto de la numeración decorativa se eliminó: metas de capítulo con rombo + etiqueta, indicadores del escenario solo con líneas y tarjetas de colección solo con pill.
14. **Movimiento reducido (`prefers-reduced-motion: reduce`):** se anula la cortina, todas las animaciones y transiciones (duración .001 ms), la órbita queda estática, los reveals son visibles, las tarjetas de colección y diálogos no animan, el zoom hover de imágenes se desactiva, el motor de escenas no usa Ken Burns ni círculo (cambio instantáneo, sin clases de swap), la lente no hace parallax (variables en 0), la galería y los salones cambian sin fundido, y el cierre de colección usa un temporizador corto (40 ms). Si la preferencia cambia en caliente, se cancelan Ken Burns y el parallax o se reanudan.

15. **Efectos visuales interactivos (React Bits, `assets/js/effects.js`):** componentes tomados como referencia del registro público de [React Bits](https://reactbits.dev/get-started/index) (MIT + Commons Clause, David Haz) y portados a vanilla, sin React ni `motion`:
    - **SpecularButton + StarBorder (botones):** los objetivos `.btn, .chrome__cta, .round, .stage__next-circle, .film__play .circle` reciben `.fx-spec`; un `::before` cónico enmascarado a 1,2 px dibuja dos lóbulos (principal + reflejo posterior) orientados por `--ang = atan2(dy, dx) + 90°`, con opacidad `--spec` en 0,28 s. Los CTA primarios (`.btn--sky`, `.chrome__cta`) suman `.fx-star` (arco de luz que recorre el borde con `@property --rb-spin`, 6,2 s, pausado salvo `.is-spinning` cuando el `IntersectionObserver` los ve) y todos inyectan `.fx-sheen` (barrido de brillo de 760 ms con WAAPI al entrar o recibir foco visible). `:active` escala 0,97.
    - **Magnet (botones):** atracción al cursor con resorte (k=180, c=17, m=1, subpasos 1/120 s), `pull = 1 - smoothstep(padding/2, padding, outside)`, tope `maxOffset` (6–10 px), aplicada con la propiedad `translate` para no chocar con los `transform` de hover. Sólo el elemento más cercano dentro de su `padding` (55–80 px) resulta atraído (exclusivo).
    - **SpotlightCard (tarjetas y paneles):** `.promo, .col-card, .sudes__tea, .dayuse, .film, .contact-card` reciben `.rb-spot` con dos capas estáticas (gradiente radial de 620 px para la luz y de 420 px detrás de una máscara `content-box` para el borde) desplazadas con `translate3d(var(--sx), var(--sy), 0)`: no se repinta ningún gradiente por frame. Presencia 1 dentro, con caída por proximidad (`PROX = 80`, cuadrática) y suavizado exponencial (τ = 75 ms de seguimiento, 80 ms de entrada, 220 ms de salida).
    - **Loop compartido:** Magnet y Spotlight comparten un único `requestAnimationFrame` con fase de lectura de `getBoundingClientRect` y fase de escritura (vars/translate); sólo lee cuando el puntero se movió o hubo scroll, y se detiene cuando todo queda en reposo.
    - **GlareHover:** `.promo, .col-card, .bento, .hotel__fig--main, .well__banner, .ubi__fig--main, .resv__fig` reciben `.rb-glare > i`; al entrar (o foco visible) una banda diagonal estática cruza de izquierda a derecha o al revés según el lado de entrada (760 ms, WAAPI, sin blur ni blend).
    - **ClickSpark:** canvas fijo `#fxSpark` (z-index 150, DPR ≤ 2) sobre botones, enlaces, `.film` y tabs (fuera de diálogos): 8 chispas radiales por clic con easing cúbico, 500 ms, longitud decreciente `(1-p)^1.6`, 2 pasadas (halo + trazo), hasta 6 pulsos; el loop sólo corre mientras hay chispas y limpia el canvas al terminar.
    - **CountUp:** `.stat__digits[data-count]` (172, 200, 05 con `data-pad="2"`) cuentan de 0 al valor con easing exponencial en 1250 ms + 120 ms por índice al entrar en viewport (`IntersectionObserver`, umbral 0,35); `font-variant-numeric: tabular-nums` evita saltos; sin JS o con movimiento reducido se muestran los valores finales.
    - **Movimiento reducido:** `effects.js` no se inicializa (no se agregan clases, spans, canvas ni listeners) y el CSS oculta `.fx-sheen`, `.fx-star`, `.rb-spot`, `.rb-glare`, `.fx-sparks` y `.fx-spec::before`.

16. **Rendimiento y fluidez (decisiones aplicadas):**
    - **Imágenes WebP** (37 fotos, ~4,05 MB; antes 7,9 MB en JPEG) + `og-hgi-montevideo.jpg` sólo para redes; hero con `preload` y `fetchpriority="high"`; `loading="lazy"` + `decoding="async"` en el resto; escenas restantes en `requestIdleCallback` (timeout 2800 ms).
    - **Video:** `preload="none"` y póster asignado por JS al abrir el modal → 0 bytes de video/póster en la carga inicial; el MP4 (7 MB) recién se descarga al pulsar "Ver película".
    - **Fondo (`bg.js`):** el resplandor del puntero es un `div.bg-pointer` compuesto por GPU (`translate3d`, sin gradientes por frame en canvas); el canvas sólo dibuja líneas y polvo (32/26/18 líneas según ancho, paso 36–50 px, DPR y tamaño limitados a 1920×1200, ~36 fps con `FRAME_MS = 28`), se pausa con `visibilitychange`, con `html.lock` (overlay/diálogo) o cuando `scrollY < 2` (hero tapando el fondo) y acumula su reloj para no saltar al reanudar; el seguimiento del puntero usa suavizado exponencial independiente de los fps; `prefers-reduced-motion` dibuja un único cuadro estático.
    - **Escenario:** la órbita rota como `transform` del SVG completo (compuesto por GPU) en vez de repintar un `<g>`; se pausa fuera de pantalla (`.stage.is-offscreen`), junto con Ken Burns (WAAPI `pause()/play()`) y el loop de la lente (`IntersectionObserver`). Los textos del escenario animan sólo `transform` y `opacity` (se quitaron `filter: blur()` y la animación de `letter-spacing` para evitar repintados costosos). El círculo de escena dura 950 ms con `cubic-bezier(0.68, 0, 0.2, 1)`, el swap de texto 250 ms y Ken Burns 20 s (escala 1,095 → 1,025). La lente sigue al puntero con lerp 0,09 y amplitudes máximas 34/23 px.
    - **Efectos:** sin `mix-blend-mode` ni blur en capas animadas; spotlight y glare mueven capas estáticas con `transform`; el arco giratorio de los CTA primarios corre sólo cuando el botón está visible; magnet + spotlight comparten un único loop que duerme en reposo; reveals de 0,8–0,85 s con `translateY(22px)` y zoom de imagen 1,055 → 1 en 1,35 s.
    - **Cristal:** `backdrop-filter` reducido a 10 px en `.glass` (12 px en el header con scroll) y **desactivado en `≤720px`** con fondos translúcidos equivalentes para un scroll móvil más fluido.
    - **Resultados medidos en local (Playwright + Edge headless, 1440×900):** LCP 1,3 s (antes 2,0 s), CLS 0, carga 0,5 s (antes 2,1 s), transferencia inicial 2,4 MB (antes 4,3 MB), 21 recursos; ~100 fps promedio de rAF durante un scroll programático de 1600 ms (antes ~76). Cero errores de consola.

---

## 7. Requisitos técnicos y de calidad

- **Stack:** HTML5 semántico, CSS3 moderno (custom properties, grid, `clamp()`, `aspect-ratio`, `backdrop-filter` con fallback), JavaScript ES5-moderno sin módulos ni bundler, IIFE con `'use strict'`.
- **Sin dependencias externas:** fuentes, imágenes, video y datos viven en el repo. No usar CDN de fuentes, GSAP ni librerías de íconos.
- **Imágenes:** **WebP** (calidad 76; fachadas del hero 80), 37 fotos (~4,05 MB totales vs. 7,9 MB en JPEG), ancho máximo 1920–2200 px para fondos y 1000–1600 px para cards (se conservan las dimensiones originales de cada foto), `width`/`height` explícitos, `alt` descriptivo en español, `loading="lazy"` + `decoding="async"` salvo hero; `<link rel="preload" as="image" fetchpriority="high">` para el fondo inicial (`escena-montevideo-bg.webp`); las escenas restantes se precargan en tiempo ocioso con `requestIdleCallback` (timeout 2800 ms) y `og-hgi-montevideo.jpg` (1200×630) se usa sólo para Open Graph.
- **Video:** H.264 Main + AAC, `+faststart`, 1280×720, CRF 26, sin audio (el original es silencio). `preload="none"` y póster local asignado al abrir el modal (0 bytes de video en la carga inicial). El modal pesa ~7 MB.
- **SEO y metadatos:** `<title>` conciso, `meta description`, `theme-color`, `color-scheme: dark`, Open Graph/Twitter (`og:locale es_UY`), favicon SVG inline, JSON-LD `Hotel` con nombre, dirección, teléfono, email, check in/out (15:00/12:00), número de habitaciones (172), rango de precios, amenities, `hasMap` y `sameAs` (Instagram/Facebook), `lang="es-UY"`.
- **Accesibilidad:** un solo `<h1>` (título de escena), jerarquía h2/h3 coherente, skip link, `:focus-visible` en todos los controles, `aria-haspopup="dialog"`/`aria-controls` en disparadores, colección con `role="dialog" aria-modal="true"`, `aria-labelledby`, descripción `sr-only` y trampa de foco, diálogos nativos con foco restaurado, pestañas ARIA con teclado, `aria-live` para escenas y errores, contraste AA en todos los textos (axe 0 violaciones), `alt` en imágenes de contenido y `alt=""` en miniaturas duplicadas, `aria-hidden` en elementos decorativos, `prefers-reduced-motion`, contenido legible sin JS.
- **Responsive:** probar 360, 390, 414, 640, 720, 768, 900, 1024, 1180, 1280, 1366, 1440 y 1920 px. Cero scroll horizontal. Breakpoints clave: 1180 (tickets), 1040 (grillas de secciones a 1 columna, reseñas, aside de reservar 2 cols, footer 2 cols), 1000 (bento a 2 cols, intros a 1 col), 900 (colección horizontal, footer, aside de reservar 1 col, film 2:1), 760 (form 2 cols, tickets 2 cols, ocultar caption de foto del hotel), 720 (escenario y pie mobile, galería, film 4/4.7, modal promo 1 col), 620 (stats 2×2, promos 1 col, fiestas en columna, form 1 col, footer), 560 (bento 2 cols compacto, banner 4:3), 400 (ajustes finos de chrome, dots, thumbs).
- **Rendimiento:** sin librerías; un solo listener de scroll con rAF para header/progreso; observers para reveals y pausa de lente; `will-change` solo en capas animadas; animaciones con `transform`, `opacity`, `clip-path`; el canvas del fondo tiene DPR y tamaño limitados, se pausa con la pestaña oculta y no intercepta eventos del puntero.
- **Pruebas mínimas antes de entregar:** consola sin errores; 28 pruebas funcionales (arrastre, teclado, detalle, colección y foco, tarjeta→escena, quick link, galería, salones, toggle de promos, diálogo promo y backdrop, ticket gastro, Esc, película y video listo, cierre y pausa, validaciones del formulario, URL de WhatsApp con texto correcto, reset, preselección de interés); axe 0 violaciones en hero, colección, promo, película y página completa; overflow horizontal 0; capturas revisadas en desktop/tablet/mobile; prueba con movimiento reducido y sin JS.

---

## 8. Prompts listos para copiar

### 8.1 Prompt maestro (para un asistente de código o builder web)

```text
Construí una experiencia web de una sola página para Hilton Garden Inn Montevideo (Av. Dr. Luis Bonavita 1315, Buceo, Montevideo, Uruguay; +598 2 623 8000; reservas.hgimvd@hilton.com) en HTML, CSS y JavaScript vanilla, sin build ni dependencias externas, con fuentes locales (Bodoni Moda, Cormorant Garamond, Manrope) y fotos locales del hotel.

TOMÁ COMO REFERENCIA VISUAL Y DE ANIMACIÓN el reel de Instagram https://www.instagram.com/reels/Db6j45bSgQr/ (sitio inmobiliario oscuro mostrado en pantalla): escenario full-bleed con título serif gigante en mayúsculas y tracking amplio, wordmark micro centrado con líneas y rombo, botón de menú circular con dos líneas a la izquierda, link micro a la derecha, aro circular fino alrededor del centro con marcas, lente circular que revela otra foto y sigue al puntero, botón circular azul cielo abajo a la derecha con flecha, cambio de escena con revelado circular, y overlay de colección con tarjetas altas redondeadas (foto, pill, nombre serif, dato y círculo con flecha). No copies marca, textos ni imágenes del reel.

CONTENIDO Y SECCIONES:
1) Escenario 100svh con 4 escenas: MONTEVIDEO (fachada al atardecer + lente fachada de día), SUDESTADA (brunch + lente torre de té), ESTANCIA (habitación + lente living de suite), PISCINA (piscina cubierta + lente café/frutas). Cada una con tagline, specs, "Ver detalle" y leyenda de lente. Transición con clip-path circle desde la lente, Ken Burns del fondo, lente con parallax suavizado + deriva idle, texto que sale/entra con blur y tracking, indicadores de líneas (sin numeración), "Deslizá para explorar" y "Siguiente estancia". Arrastre/swipe horizontal y flechas del teclado.
2) Header fijo: botón Colección (abre overlay), wordmark HILTON GARDEN INN / MONTEVIDEO · URUGUAY, botón Reservar; al scrollear pasa a barra translúcida con blur y barra de progreso.
3) Overlay de colección "Elegí tu estancia": 4 tarjetas (Montevideo/El hotel, Sudestada/Gastronomía, Estancia/Habitaciones, Piscina/Bienestar) con animación de entrada escalonada, foco atrapado, Esc, bloqueo de scroll; en mobile carrusel horizontal con snap. Al elegir una tarjeta, el overlay se cierra y la escena se revela con un círculo que nace desde la tarjeta. Enlaces rápidos a Promociones, Eventos, Ubicación, Contacto y WhatsApp.
4) Secciones editoriales: 01 El hotel (somos Hilton, somos hospitalidad; 172 habitaciones, 200 m de la Rambla, 05 salones, terraza P16; chips de servicios; collage con inset circular; reseñas 4,4/5 y tres citas), 02 Sudestada (bento de 6 fotos + nota editorial; horarios desayuno/almuerzo/té/cena; tarjeta Servicio de Té US$ 22), 03 Estancia (157 Deluxe 33 m² y 15 suites 65 m²; amenities; galería interactiva con pestañas: Deluxe King, Deluxe Doble, Suite, Accesible, con flechas y teclado), 04 Bienestar (banner de piscina + lista de beneficios + tarjeta Day use US$ 50), 05 Eventos (5 salones con luz natural y enfoque carbono neutral; selector de salones Orquídea A y B, Jazmín, Fresia, Alelí con foto, medidas, descripción y capacidades), 06 Promociones (grilla de 10 promociones de alojamiento con botón "Ver las 10 promociones"; cada tarjeta abre un diálogo nativo con foto, precio, descripción, "Incluye", condiciones y CTA a WhatsApp/email; panel Fiestas de Fin de Año 2026 con 4 eventos y precios; tira de 5 opciones de gastronomía/day use), 07 La película (banner con botón play que abre un diálogo con el video institucional local hgi-pelicula.mp4, 40 s, 1280×720, sin audio), 08 Ubicación (dirección, distancias, botones a Google Maps y WhatsApp, redes, collage con la Rambla e ingreso), 09 Reservar (formulario de consulta con validación accesible que redacta el mensaje y abre WhatsApp o email; tarjeta de contacto directo; figura con cita), footer con navegación, horarios, nota legal de demo no oficial y marca de agua "Montevideo".
5) Diálogos nativos <dialog> para promoción y película con cierre por botón, backdrop y Esc, bloqueo de scroll y foco restaurado.
6) Fondo interactivo global: canvas 2D fijo detrás de las secciones y el footer (transparentes) con ondas topográficas azul cielo/marfil, polvo suspendido y resplandor que sigue al puntero; ondas concéntricas y pulso al hacer clic/tap; deriva idle; pausa con pestaña oculta; cuadro estático con prefers-reduced-motion. Sin numeración decorativa en las metas de capítulo, los indicadores del escenario ni las tarjetas de colección.
7) Efectos visuales en botones y cosas interactivas, tomados como referencia de React Bits (https://reactbits.dev/get-started/index) y portados a vanilla: anillo especular cónico que apunta al cursor + barrido de brillo + arco de luz giratorio en botones primarios (SpecularButton, StarBorder), atracción magnética con resorte (Magnet), luz y borde iluminado que siguen al puntero en tarjetas (SpotlightCard), destello diagonal al entrar (GlareHover), chispas al hacer clic (ClickSpark) y métricas que cuentan desde 0 al entrar en pantalla (CountUp). Todo desactivado con prefers-reduced-motion.

ESTILO: tinta #0b0d10, marfil #f2eee5, azul cielo #b9d4ee, ámbar #d8a76b solo en Fiestas; Bodoni Moda para títulos/números, Cormorant Garamond itálica para acentos y citas, Manrope para UI y microetiquetas con tracking amplio; radios 20–26 px; glass con backdrop-filter; grano SVG sutil en escenario y colección; botones píldora y círculos azul cielo; gran atención al detalle editorial y al espaciado.

RENDIMIENTO Y FLUIDEZ: animaciones sólo con transform/opacity (sin blur ni letter-spacing animado en textos grandes), imágenes en WebP con lazy loading y precarga idle, video con preload="none" y póster diferido, fondo en canvas a ~36 fps con resplandor en div compuesto y pausa fuera de pantalla/durante overlays, un único loop rAF para magnet+spotlight que duerme en reposo, capas de luz estáticas movidas con transform, backdrop-filter desactivado en mobile, órbita rotando como SVG compuesto y pausada fuera de pantalla. Objetivo: LCP ≈1,3 s, CLS 0, transferencia inicial ≈2,4 MB y scroll fluido a 60 fps.

CALIDAD: español rioplatense; sin inventar datos ni precios; accesibilidad AA (axe 0 violaciones), foco visible, pestañas ARIA con teclado, aria-live para escenas y errores, prefers-reduced-motion completo, sin scroll horizontal entre 360 y 1920 px, imágenes optimizadas con width/height/lazy/alt, SEO con Open Graph y JSON-LD Hotel. Todo el contenido debe ser local y funcionar con python -m http.server.
```

### 8.2 Prompt para extraer datos y fotos del hotel

```text
Relevá información pública de Hilton Garden Inn Montevideo (Av. Dr. Luis Bonavita 1315, Montevideo, Uruguay) para una web:
- Sitio de promociones https://www.hiltongardeninnmontevideo-promos.com/ (home, /habitaciones, /gastronomia, /promociones, /eventos, /promos-fiestas, /faq, /contacto, /sostenibilidad-, /category/Alojamiento, /category/Gastronomia) y sus páginas /product/… (abrelas con Playwright porque el sitio es una tienda Wix y el HTML inicial repite el primer producto).
- Sitio oficial Hilton (hiltongardeninn3.hilton.com/en/hotels/uruguay/hilton-garden-inn-montevideo-MVDMVGI/...): servicios, habitaciones, contacto.
- Búsqueda de imágenes (Bing/Google) y sitios de viajes/arquitectura para fotos exteriores adicionales.
Extraé: dirección, teléfono, email, redes, barrio y entorno, cantidad y tipos de habitaciones con m², amenities, restaurante y horarios, salones con medidas y capacidades, política de sostenibilidad, listado de promociones con precio, descripción, "incluye" y condiciones, gastronomía/day use y fiestas de fin de año. Descargá las imágenes en alta resolución, descartá logos e íconos, agrupá variantes de tamaño por nombre base y guardá un índice JSON con archivo, dimensiones, rol y URL de origen. Documentá todo en un manifiesto y no inventes ningún dato faltante.
```

### 8.3 Prompt para imágenes adicionales (si se genera con IA)

```text
Generá fotografías fotorrealistas con estética editorial de hotel urbano contemporáneo en Montevideo, hora azul o luz cálida de tarde, cámara full frame, lente 24–35 mm, sin texto, sin marcas visibles, sin personas identificables, para usar como fondos 16:9 y lentes circulares:
1) Fachada de hotel moderno de 16 pisos con ventanales y cartel sobre una avenida arbolada, cielo azul profundo con sol bajo, edificios de oficinas alrededor.
2) Mesa de restaurante junto a ventanales con mantelería oscura, copas y luz natural.
3) Habitación de hotel luminosa con pared acento naranja, cama King blanca, lámpara de pie y ventanal con vista a la ciudad.
4) Piscina interior climatizada con deck de madera, salvavidas rojos, ventanales y luz de tarde.
Estilo: cinematográfico, contraste suave, colores cálidos y azules, grano fino, sin HDR excesivo. Relación de aspecto 16:9 (fondo) y 1:1 (lente).
```

---

## 9. Checklist de aceptación

- [ ] `index.html` no contiene ninguna referencia a Sofitel ni a la marca anterior.
- [ ] El escenario muestra 4 escenas con lente, órbita y transición circular; funcionan botón siguiente, indicadores, arrastre y flechas.
- [ ] El overlay de colección abre/cierra con foco atrapado, `Esc`, bloqueo de scroll, y las tarjetas revelan la escena desde su posición.
- [ ] Las metas de capítulo, los indicadores del escenario y las tarjetas de colección no muestran numeración decorativa (rombo + etiqueta, líneas y pills).
- [ ] El fondo interactivo (ondas + polvo + resplandor) se ve detrás de secciones y footer, sigue al puntero, pulsa al hacer clic/tap y queda estático con `prefers-reduced-motion`.
- [ ] Los botones tienen anillo especular que sigue al puntero, brillo y arco giratorio en CTA primarios, atracción magnética y chispas al hacer clic; las tarjetas tienen spotlight y destello diagonal; las métricas cuentan de 0 a 172 / 200 / 05.
- [ ] Las 37 fotos son WebP (~4 MB), el video no se descarga hasta abrir el modal, el fondo y la órbita se pausan fuera de pantalla y no hay blur de `backdrop-filter` en mobile; LCP y transferencia inicial mejoran respecto de la versión JPEG.
- [ ] Las 10 promociones (4 extra con toggle) abren su diálogo con datos completos y CTA a WhatsApp/email; los 5 tickets de gastronomía también.
- [ ] Fiestas de Fin de Año muestra los 4 eventos con precios y botones de reserva por WhatsApp.
- [ ] Galería de habitaciones y selector de salones funcionan con mouse y teclado.
- [ ] La película abre en `<dialog>`, reproduce el MP4 local, pausa y reinicia al cerrar.
- [ ] El formulario valida, arma el mensaje correcto, abre WhatsApp, muestra éxito con enlaces alternativos y se puede reiniciar; los CTA `[data-interest]` preseleccionan el interés.
- [ ] axe-core: 0 violaciones en hero, colección abierta, diálogo promo, diálogo película y página completa.
- [ ] Sin scroll horizontal en 360, 390, 414, 768, 1024, 1280, 1440 y 1920 px; sin errores de consola.
- [ ] `prefers-reduced-motion` y modo sin JavaScript verificados.
- [ ] `README.md`, `PROMPT.md` y `assets-manifest.json` actualizados; assets huérfanos eliminados.
