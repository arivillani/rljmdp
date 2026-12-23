# Respetable Logia Juan Martín De Pueyrredón Nº 251

Landing con el retrato a pantalla completa y once secciones sobre la logia, con un mar de tormenta detrás que se calma al bajar. Sigue el formato minimalista de tamburins.com (solo el patrón de layout; sin marca, textos ni código de Tamburins).

## Qué hay

- Panorama a sangre completa (`object-fit: cover`): el retrato original pegado píxel a píxel entre dos costados de nubes; sin fondo desenfocado y con la cabeza entera en los viewports probados (S2.d).
- Título pequeño arriba, centrado, en mayúsculas: "Respetable Logia" sobre el nombre, en proporción áurea (tamaño ×φ, separación ÷φ, tracking ×φ), con renglones a la altura de mayúsculas y el bloque colocado entre el borde del hero y la cabeza en 1 : φ; sin menú.
- Título que acompaña la imagen (S4.g): el bloque es `position: sticky` dentro del hero (que usa `overflow: clip`, porque `hidden` anularía el sticky); al scrollear conserva su distancia áurea al borde superior del viewport mientras se ve el retrato y se va con el borde inferior del hero, sin pisar el pie. Una sombra radial suave (`.titulo::before`) viaja con él: contraste ≥ 4,5:1 con el hero scrolleado 0, 25, 50 y 75 %.
- Paleta roja con blanco hueso: 4 tokens declarados en `:root`. Todo el texto y el isologotipo van en un blanco apagado, sin tinte rosado, y el pie en el mismo borravino oscuro que las secciones sólidas (contraste del texto del pie 16,68:1).

| Token | Hex | Uso |
|---|---|---|
| `--blanco` | `#f0ebe3` | todo el texto, isologotipo, «P» del favicon, foco y fondo de la selección |
| `--rojo-950` | `#1b0303` | fondo del documento, de la intro, de las secciones sólidas y del pie, `theme-color`, banda superior del velo |
| `--rojo-800` | `#8a0b12` | tinte del velo inferior, favicon, texto de la selección |
| `--rojo-600` | `#b0262c` | filetes de 1 px del pie |

- Intro animada (S10, solo CSS): pantalla a sangre completa en `--rojo-950` con un emblema propio de escuadra y compás, tallado a buril como las láminas (`scripts/laminas/emblema.cjs`), que da una vuelta lenta sobre su eje vertical, con perspectiva. Todos los tiempos son 3 s/φⁿ y el retrato queda a la vista a los 3 s exactos (L37). Decorativa (`aria-hidden`), no recibe clics al terminar y no se muestra con `prefers-reduced-motion: reduce`.
- Times New Roman (con respaldos), sin fuentes web.
- Once secciones (S13) con los textos de `specs/contenido.md`, copiados de la página que pasó Ariel. Un test falla si aparece un texto que no está en `specs/origen/pagina-original.txt`.
- La inmensidad (S14): un mar de tormenta en WebGL (`js/mar.js`, propio, sin dependencias) fijo detrás de las secciones, con dos columnas en el horizonte. Entre secciones hay tramos de mar sin texto. Con `prefers-reduced-motion`, sin JavaScript o sin placa de video queda una imagen fija. Diseño en `specs/inmensidad.md`.
- Pie: Libertad, Igualdad, Fraternidad; un renglón de la logia; "BAJO LOS AUSPICIOS DE LA" con el isologotipo de la Gran Logia Argentina, que enlaza a https://www.masoneria-argentina.org.ar/ en una pestaña nueva; y los derechos reservados.

## Estructura

```text
.
├── index.html                       página (intro + hero + once secciones + pie)
├── css/styles.css                   tokens, intro, layout y pie (abre con el aviso /*! … */ de derechos)
├── js/mar.js                        el mar de tormenta (S14)
├── LICENSE                          todos los derechos reservados (S12.a)
├── assets/img/pueyrredon.jpg        retrato optimizado
├── assets/img/pueyrredon-panorama.jpg  panorama del hero (generado, ≤ 700 KB)
├── assets/img/gran-logia-argentina.png isologotipo de la Gran Logia (PNG transparente en --blanco)
├── assets/img/mar.webp, mar-vertical.webp  el mar en imagen fija (generadas)
├── assets/img/*-buril.webp          láminas de Pueyrredón, del templo y de «Canto al trabajo» (generadas)
├── assets/src/pueyrredon-gemini.jpg extensión lateral hecha con Gemini (fuente)
├── assets/src/gran-logia-argentina-original.png  isologotipo original, blanco sobre negro (fuente)
├── scripts/build_panorama.py        genera el panorama (Python 3 + Pillow + numpy)
├── scripts/build_logo.py            genera el isologotipo en --blanco desde el original
├── scripts/laminas/                 generan las imágenes del mar, las láminas y el emblema (Node + Playwright)
├── scripts/laminas/fuentes/         foto de «Canto al trabajo», años 30, dominio público (Museo Yrurtia, vía Wikimedia Commons)
├── scripts/build-site.mjs           `npm run build`: arma _site/ minificado (HTML con html-minifier-terser, CSS con Lightning CSS, js/mar.js con Terser)
├── _site/                           generado por el build y publicado en Pages (ignorado por git)
├── tests/                           Playwright: landing (S1–S12), contenido (S13), inmensidad y mar (S14), pantallas (S15)
├── playwright.config.js             Chromium 1440×900, reducedMotion reduce; proyectos `fuente` (4173) y `sitio-publicado` (4174)
├── .github/workflows/pages.yml      tests en cada PR; en main, build y despliegue a GitHub Pages
├── specs/                           criterios, contenido, diseño, recibos e historial
├── docs/despliegue.md               publicación y backup
├── CHANGELOG.md                     registro de cambios
├── CLAUDE.md                        metodología y agentes
└── .claude/agents/                  perfiles de agentes
```

## Uso

```bash
npm install   # dependencias de desarrollo (Playwright, http-server, html-minifier-terser, lightningcss, terser)
npm start     # sirve el sitio en http://127.0.0.1:4173
npm run build # arma _site/ (HTML, CSS y JS minificados + assets), lo que publica GitHub Pages
npm test      # arma _site/ y corre la suite en Chromium contra la fuente y contra _site/: 144 tests por proyecto, 288 en total
python3 -I scripts/build_panorama.py   # regenera assets/img/pueyrredon-panorama.jpg y verifica S2.e y S2.f (requiere Pillow y numpy)
```

- Requiere Node 18 o superior.
- En una máquina nueva, instalar Chromium para Playwright con `npx playwright install chromium`.
- Los tests cubren los criterios S1.a–S14.i, salvo S2.f, que verifica `scripts/build_panorama.py` al generar el panorama.
- `tests/mar.spec.js` mira el mar en movimiento y necesita placa de video; sin ella, dos de sus tests se saltean y lo avisan.
- Si cambia `js/mar.js`, regenerar las imágenes fijas con `node scripts/laminas/mar-fijo.cjs` (en Windows, con placa de video).
- Dos proyectos de Playwright comparten los mismos tests: `fuente` (la raíz del repo, puerto 4173) y `sitio-publicado` (`_site/`, puerto 4174). `npm test` ejecuta antes `npm run build` (`pretest`); con `npx playwright test` suelto hay que correr `npm run build` primero.
- La suite corre por defecto con `reducedMotion: 'reduce'` (vía `contextOptions` en `playwright.config.js`), que oculta la intro (S10.d); los tests de S10.a–S10.c piden `no-preference` y S10.b y S10.c miden la animación en tiempo real (hasta ≈ 3,2 s).

## Protección del estilo (S12)

Nada técnico impide copiar una página que el navegador tiene que descargar: el HTML, el CSS y las imágenes llegan completos a cualquier visitante. Estas tres medidas suman protección legal y disuasión, no seguridad.

| Medida | Qué hace | Qué no hace |
|---|---|---|
| Derechos reservados | `LICENSE` («© 2026 Respetable Logia Juan Martín De Pueyrredón. Todos los derechos reservados.»), un `<meta name="copyright">` y un comentario `/*! … */` al inicio del CSS, que sobrevive a la minificación. Respalda un reclamo legal. | No impide copiar. Excluye el isologotipo de la Gran Logia Argentina y el retrato al óleo, que pertenecen a sus titulares. |
| Publicado minificado | `npm run build` arma `_site/` con el HTML (incluido el script) y el CSS sin comentarios ni espacios, y los mismos assets. Es lo que sirve GitHub Pages. | No oculta nada: cualquier formateador lo deja legible otra vez. La fuente sigue en el repositorio. |
| Guarda de atajos | Un `<script>` en línea al final del `body` manda a `about:blank` (`location.replace`) ante Ctrl+U, F12, Ctrl+Shift+I/J/C y, en Mac, ⌘⌥U/I/J/C. Usa `event.code`, porque en Mac ⌥ cambia `event.key`. No toca el clic derecho, la selección ni otros atajos. | Es disuasión: `view-source:` en la barra de direcciones, el menú del navegador, `curl` y el repositorio público siguen mostrando el código. |

El build usa Lightning CSS con `targets` de 2021, para no reescribir los `@media` ni borrar los respaldos en `vh` que necesitan los celulares viejos (S15.e), y `html-minifier-terser` con Terser para el script. Cambios que introduce el build: en el CSS, los colores con alfa pasan a hexadecimal de 8 dígitos y `--phi` se acorta de `1.6180339887` a `1.61803` (diferencia relativa de 2·10⁻⁶); en el HTML, el meta viewport pierde el espacio tras la coma. La página se ve igual: capturas idénticas píxel a píxel en 6 viewports.

## Cómo se desarrolla

SDD + TDD + RDD: spec, test en rojo, implementación y recibo. El detalle y los agentes están en `CLAUDE.md`.
