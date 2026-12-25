# Specs de la landing

Criterios vigentes. `L#` remite a `specs/historial/landing-odd.md` (buscar con grep, no leer entero).

### S1 — Formato Tamburins
> "Quiero que copies el formato de la página https://www.tamburins.com/en/."

Se replica el *patrón de layout* (no marca, textos, código ni assets de Tamburins):
- Hero a sangre completa que ocupa exactamente el alto del viewport (`100svh`).
- Sin header ni microtexto de fecha o ciudad (L9: "Saca la fecha y la ciudad"); el único texto sobre el hero es el título pequeño arriba (S4), en la posición del logotipo de Tamburins.
- Mucho aire; sin bordes ni sombras pesadas; sin enlaces ni iconos.

Criterios:
- S1.a — `.hero` mide el alto del viewport (±1 px) a 1440×900 y a 390×844.
- S1.b — No hay elemento `header`, y el texto del `.hero` no contiene `Buenos Aires`, `1777` ni `1850` (tampoco la `meta description`). Las secciones de S13 sí pueden nombrarlos.
- S1.c — Sin scroll horizontal a 390 px (`scrollWidth <= clientWidth`).

### S2 — Imagen de fondo, con la cabeza entera
> "la imagen de fondo que te adjunto."
>
> "Que la cabeza no aparezca cortada" (L10)
>
> "Ahí va la foto de gemini" (L18)

- Fuente: `assets/img/pueyrredon.jpg` (retrato original, 1181×1424) y `assets/src/pueyrredon-gemini.jpg` (extensión lateral con nubes hecha por el usuario con Gemini, 1456×720, 2,02:1).
- **Panorama:** `assets/img/pueyrredon-panorama.jpg`, generado por `scripts/build_panorama.py` (reproducible): la extensión de Gemini ampliada a la escala del original, con el color ajustado al original, y el **original pegado píxel a píxel en el centro** con un fundido horizontal de ≤ 48 px en sus bordes. La cara y la figura son las del original, no las de Gemini.
- El hero muestra el panorama con `<img class="hero__retrato">` a sangre completa (`object-fit: cover`). Hasta 2:1 se ve el alto completo y solo se recortan nubes a los lados; en pantallas más anchas se recorta un poco abajo, nunca la cabeza. Desaparecen el fondo desenfocado y el fundido lateral de L10.
- Caja de la cabeza: x 270–760, y 150–710 en px del original, trasladada al panorama con el desplazamiento del pegado que reporta el script.

Criterios:
- S2.a — Existe un único `img.hero__retrato` dentro de `.hero`, cuyo `src` termina en `assets/img/pueyrredon-panorama.jpg`, con `alt` no vacío; la imagen cargó, con `naturalWidth` ≥ 2400 y proporción entre 1,9 y 2,1.
- S2.b — `GET /assets/img/pueyrredon-panorama.jpg` responde 200 con `content-type` `image/jpeg` y pesa ≤ 700 KB.
- S2.c — Sangre completa sin desenfoque: `object-fit` del `img` es `cover`, su caja coincide con la del hero (±1 px) en los 6 viewports de S2.d, y ni `.hero` ni sus pseudo-elementos tienen `filter` con `blur`.
- S2.d — Cabeza sin cortar: la caja de la cabeza, proyectada con la geometría de `object-fit: cover` + `object-position`, queda entera dentro del viewport con ≥ 8 px de margen y empieza ≥ 4 px por debajo del borde inferior del `hgroup.titulo` completo (L24), a 1440×900, 1920×950, 1366×650, 2560×1080, 390×844 y 360×740.
- S2.f — Uniones invisibles (L27): fuera de las franjas de fundido, en cada bloque de 32 filas, la diferencia de color medio (distancia euclídea RGB) entre las franjas de 24 px a cada lado de cada unión queda por debajo del umbral que fija y verifica `scripts/build_panorama.py`. El umbral se calibra para que la unión derecha actual (x ≈ 1085–1105 a 1440×900, filas superiores) falle y la corregida pase.
- S2.e — Autenticidad: el script verifica que la región central del panorama coincide con el original (error absoluto medio < 3 sobre 255 fuera de la franja de fundido) e imprime el desplazamiento y la caja de la cabeza.

### S3 — Sin menú lateral
> "sin menú en el lateral"
>
> "Mira una foto de la página de tamburnis, el botón de menú no va" (L11)

Criterios:
- S3.a — No existen `aside`, `nav`, ni elementos cuyo `class`/`id`/`aria-label` contenga `menu`, `drawer`, `sidebar` u `hamburger` (sin distinguir mayúsculas).
- S3.b — La página no contiene `button` ni elementos con `role="button"`.

### S4 — Título centrado, pequeño y arriba
> "que de título diga Juan Martín De Pueyrredón centrado."
>
> "Pone el título pequeño arriba" (L9)
>
> "El título "respetable logia Juan Martin de Pueyrredón" tiene que recorrer la imagen cuando scrolleo para abajo tanto ennpc como en celular, solo en la imagen, observa el título en la página de tamburnis." (L34)
>
> "Agrégale a título respetable logia Juan Martin de Pueyrredón N°251 y pásalo por el agente visual para ver qué tal queda" (L43)
>
> "Arriba, en el título poné "Respetable Logia" más chico centrado sobre "Juan Martin De Pueyrredón" más grande, en una relación que comprenda matemáticamente la proporción aurea." (L24)

Bloque de título (L24): `hgroup.titulo` con `p.titulo__antetitulo` (`Respetable Logia`) arriba y el `h1` (`Juan Martín De Pueyrredón`, se mantiene el acento de S4.a) debajo, ambos en mayúsculas por CSS y centrados. Relaciones áureas (φ = 1,6180339…):
- tamaño: `font-size(h1) = φ × font-size(antetítulo)`;
- separación: el espacio entre la caja del antetítulo y la del `h1` = `font-size(antetítulo) / φ`;
- tracking: `letter-spacing(antetítulo) = φ × letter-spacing(h1)`, medido en px (L26: en em la razón daría φ², porque el antetítulo mide h1/φ).

Criterios:
- S4.a — Existe exactamente un `h1` y su texto (trim) es exactamente `Juan Martín De Pueyrredón Nº 251` (U+00BA, U+00A0; L44).
- S4.b — El centro horizontal de la caja del `h1` está a ±2 px del centro del viewport, y `text-align` es `center` (1440×900 y 390×844).
- S4.c — El bloque de título está arriba, con el estilo de logotipo de la referencia (L11): antetítulo y `h1` en mayúsculas por CSS (el texto del DOM no cambia, S4.a), borde superior del `hgroup` entre 12 y 48 px del hero y `font-size` del nombre entre 16 y 26 px. El antetítulo cabe en un renglón. Desde 580 px de ancho, nombre y número comparten renglón; hasta 579 px el número va en un segundo renglón centrado (±2 px). Nombre y número no se parten y cada renglón tiene ≥ 16 px de margen lateral, en los 6 viewports de S2.d (L44).
- S4.d — `<title>` del documento es `Respetable Logia Juan Martín De Pueyrredón Nº 251` (L24); `<html lang="es">`.
- S4.f — Colocación áurea (L27, opción B, sin mover la imagen; L44: el alto del bloque incluye el renglón del número donde lo hay): en la franja libre entre el borde superior del hero y el borde superior de la cabeza (caja de S2.d), `margen superior del hgroup : aire entre el hgroup y la cabeza` = 1 : φ (±2 %), en los 6 viewports de S2.d. Cada renglón del bloque mide su altura de mayúsculas (`line-height` ≈ 0,66 em), así la separación áurea de S4.e es la que se ve entre la tinta de los dos renglones.
- S4.g — Título que acompaña la imagen (L34), a 1440×900 y 390×844: al scrollear, el `hgroup.titulo` queda a la misma distancia del borde superior del viewport (su `top` áureo, ±1 px) mientras el hero esté a la vista. Al terminar el hero se va con su borde inferior: nunca se superpone al `footer` (borde inferior del `hgroup` ≤ borde inferior del hero). Se mide con el hero scrolleado 0, 25, 50 y 75 % de su alto y al pasar al pie. A esos mismos niveles de scroll, el contraste del título y del antetítulo (método de S8.d) es ≥ 4.5:1; si hace falta, se agrega una sombra suave que acompaña al título. Implementación: `position: sticky` dentro del hero, con `overflow: clip` en el hero en lugar de `hidden`.
- S4.h — Sin recorte de letras (L38): mientras el título se va con el hero, la tinta real de cada renglón (línea base + descendente medido con la fuente computada) queda por encima del borde inferior del hero (+0,5 px), que la recorta con `overflow: clip`. Se mide con la pila de fuentes real y con una serif de J descendente (DejaVu Serif, como Noto Serif en Android) a 1440×900, 390×844 y 844×390 (celular apaisado). Solución: `margin-bottom` del `hgroup` = 0,25 × tamaño del nombre, que sticky respeta.
- S4.e — (L44: el número tiene el tamaño y el tracking del nombre; `letter-spacing(h1) / letter-spacing(N de «Nº»)` = φ² (±1 %); donde baja a su renglón, la separación nombre–número = `font-size(antetítulo)/φ` (±1 px).) Proporción áurea (L24), a 1440×900, 1366×650 y 390×844: `font-size(h1) / font-size(antetítulo)` = φ (±0,5 %); la separación vertical entre las cajas = `font-size(antetítulo) / φ` (±1 px); `letter-spacing(antetítulo) / letter-spacing(h1)` = φ (±1 %); el antetítulo está arriba del `h1`, dentro del mismo `hgroup.titulo`, y su texto es exactamente `Respetable Logia`.

### S5 — Paleta roja con blanco hueso
> "que tenga la paleta de colores de la foto adjunta"
>
> "Pedile al agente de estilo que cambie la paleta por otra de rojo pero que el rosado de las letras sea blanco y el rojo se mantenga similar o más oscuro, que quede estéticamente adecuado" (L29)
>
> "Que no sea un blanco chillón que sea un blanco apagado, elegante" (L29)

Paleta propuesta por `odd-style` (L29). Reemplaza los 12 tonos muestreados de la lámina original (L2); se conservan los rojos y el texto pasa a blanco hueso. Los tokens se declaran en `:root` con estos valores exactos:

| Token | Hex | Uso | Contraste |
|---|---|---|---|
| `--blanco` | `#f0ebe3` | Todo el texto, isologotipo, «P» del favicon, contorno de foco, fondo de la selección | 16,68:1 sobre `--rojo-950` |
| `--rojo-950` | `#1b0303` | Fondo del documento, de la intro, de `progreso`, `yrurtia`, `fuentes` y del pie, `theme-color`, banda superior del velo, sombra del título | 16,68:1 con `--blanco` |
| `--rojo-800` | `#8a0b12` | Lacre: tinte del velo inferior, texto de la selección, fondo del favicon | — |
| `--rojo-600` | `#b0262c` | Filetes de 1 px del pie | 1,48:1 contra el pie (decorativo) |

Blanco hueso: sin componente rosada y apenas cálido, para acompañar los ocres del cuadro. Se lee como blanco, no como crema, y no encandila como `#ffffff`.

Criterios:
- S5.a — Los 4 tokens existen en `:root` con esos valores exactos.
- S5.b — Colores computados (sin alfa) de: `body` background, `h1` color, `footer` background y color de `footer p` pertenecen al conjunto de tokens.

### S6 — Tipografía
> "letra times new Roman o similar"

- `font-family: "Times New Roman", Times, "Liberation Serif", Tinos, serif;` — sin fuentes web externas.

Criterios:
- S6.a — El `font-family` computado de `body`, `h1` y `footer p` empieza por `"Times New Roman"`.
- S6.b — La página no hace ninguna petición de red fuera de su propio origen.

### S7 — Pie con el formato de Tamburins, en la paleta
> "le vamos a agregar la información de la pagina que te voy a pasar" (23/12/2026; reemplaza el Lorem ipsum)
>
> "Y está es la parte de abajo que va en la paleta de colores que te pedi" (L12)
>
> "Elegí un tono más rojo para el fondo de la parte de abajo." (L15)
>
> "Y en la sección donde está el "Ut enmi ad minim" pone "Bajo los auspicios de la" Y este isologotipo de la gran logia argentina." (L24)
>
> "Que sea un link a la página https://www.masoneria-argentina.org.ar/" (L25)

Se replica la *estructura* del pie de la referencia (L12) con texto propio:
bloques de ancho completo separados por filetes finos, todo alineado a la izquierda:
1. `ul.pie__secciones` con tres renglones cortos (≈ 18–20 px), con mucho aire vertical: `Libertad`, `Igualdad`, `Fraternidad`.
2. `p` chico (≈ 13–14 px, interlineado ≈ 1,7): `Respetable Logia · Valle de Vicente López. Ciencia, Justicia y Trabajo.`
3. `p.pie__auspicio` (L24): el texto `Bajo los auspicios de la` en mayúsculas espaciadas (L27: 12 px, `letter-spacing` 0,2 em, rima con el antetítulo) y, debajo, el isologotipo de la Gran Logia Argentina (260 px de ancho, ≈ medida de los párrafos ÷ φ) como `img` en línea (`alt="Gran Logia Argentina de Libres y Aceptados Masones"`), de modo que la oración se lee completa con lector de pantalla. El logo es un PNG con transparencia en `--blanco` (L29) (`assets/img/gran-logia-argentina.png`), generado desde el original blanco sobre negro (`assets/src/gran-logia-argentina-original.png`).
4. `p.pie__copy` chico: `© 2026 Respetable Logia Juan Martín De Pueyrredón Nº 251. Todos los derechos reservados.` (L42)

Colores: fondo `--rojo-950` (`#1b0303`), el mismo de las secciones sólidas; todo el texto `--blanco` (contraste 16,68:1); filetes 1 px `--rojo-600`.
Sin botones; el único contenido real es el bloque de auspicio (L24), y el único enlace es el isologotipo hacia `https://www.masoneria-argentina.org.ar/` (L25).

Criterios:
- S7.a — Los hijos de `body` son solo `div.intro` (S10, decorativo), `main`, `footer` y, al final, el `script` de la guarda (S12.c); `main` contiene `div.mar` (S14, decorativo), la sección `.hero` y después las secciones de S13.a.
- S7.b — Estructura: el `footer` tiene exactamente 4 hijos directos con clase `pie__bloque`, en este orden: un `ul.pie__secciones` con exactamente 3 `li`; un `p`; un `p.pie__auspicio`; un `p.pie__copy` cuyo texto empieza por `©`.
- S7.c — Los bloques 1 y 2 tienen exactamente los textos de arriba, y en la página no queda `Lorem ipsum`.
- S7.i — Derechos reservados visibles (L42): el texto de `p.pie__copy` es exactamente `© 2026 Respetable Logia Juan Martín De Pueyrredón Nº 251. Todos los derechos reservados.`, igual que el `<meta name="copyright">` y el `LICENSE` (S12.a).
- S7.h — Enlace (L25): el isologotipo está envuelto en un único `a` con `href` exactamente `https://www.masoneria-argentina.org.ar/`, `target="_blank"` y `rel` con `noopener`; su nombre accesible es `Gran Logia Argentina de Libres y Aceptados Masones (se abre en una pestaña nueva)`; con foco de teclado muestra un contorno visible en `--blanco`. La carga de la página sigue sin pedir nada fuera del propio origen (S6.b).
- S7.g — Auspicio (L24): el texto de `p.pie__auspicio` (trim) es exactamente `Bajo los auspicios de la`; contiene un único `img` con `src` terminado en `assets/img/gran-logia-argentina.png`, `alt` `Gran Logia Argentina de Libres y Aceptados Masones`, que cargó (`naturalWidth` > 0), con píxel de esquina transparente (alfa 0) y renderizado debajo del texto, con ancho entre 200 y 320 px a 1440×900 y ≤ el ancho disponible a 360 px.
- S7.d — El `footer` no contiene `button`, `form`, `svg` ni `h1`–`h6`; su único `img` es el isologotipo de S7.g y su único `a` es el enlace de S7.h.
- S7.e — Formato: `text-align` de los bloques es `left` o `start`; los bloques 2, 3 y 4 tienen `border-top` de 1 px y el bloque 1 no; el color de esos filetes, el fondo del `footer` y el color del texto de cada bloque pertenecen a los tokens de S5.
- S7.f — El `background-color` del `footer` y de `fuentes` es `--rojo-950` (`#1b0303`), el mismo de `progreso` y `yrurtia` (pedido de Ariel: «el color sólido de las otras secciones»), los filetes son `--rojo-600`, y el color de texto de cada bloque da contraste WCAG ≥ 7:1 contra ese fondo.

### S8 — Calidad base
Criterios:
- S8.a — `<meta name="viewport">` presente con `width=device-width, initial-scale=1, viewport-fit=cover` (se compara sin espacios, porque el HTML publicado los elimina, L41). `viewport-fit=cover` es por S15.d.
- S8.b — Dos scripts y ninguno más: la guarda de atajos de S12.c, en línea y como último hijo de `body`, y `js/mar.js` (S14), propio, con `defer` y del mismo origen. La página se lee completa sin JavaScript.
- S8.c — Sin errores de consola al cargar.
- S8.d — Legibilidad (añadido en R1, ver L7; ajustado en L9): con el texto oculto (`visibility: hidden`), el color promedio del fondo detrás de la caja del `h1` y de la del antetítulo (L24) da un contraste WCAG ≥ 4.5:1 contra `--blanco` (L29), a 1440×900 y a 390×844. Los ojos, nariz y boca del retrato siguen visibles y sin texto encima.

### S9 — Refinamiento visual (revisión de estilo, L21)
> "Hace que el front lo revise algún agente de estilo e identidad visual así queda lindo y elegante" (L17)

Propuestas de `odd-style` aceptadas (ver L21). Velo inferior: el usuario eligió "Sombra + corte" (L22).
- Pie: columna de texto de 60ch en los párrafos (L22) (los filetes siguen a ancho completo), `text-wrap: pretty`, margen lateral `clamp(24px, 4.5vw, 64px)` común a todos los bloques y escala de espaciado de 8 px.
- Título como logotipo: `letter-spacing: .14em` con compensación óptica (`padding-left` igual al tracking). Tamaño desde L24/L27: `clamp(16px, min(4.2vw, 3vh), 24px)`.
- Suavizado tipográfico, selección de texto con la paleta, `theme-color` y `color-scheme`, favicon SVG propio.
- Velo inferior (L22): `.hero::after` en `mix-blend-mode: multiply` con degradé `rgb(27 3 3 / .55) 0` → `rgb(27 3 3 / 0) 14%` → `rgb(138 11 18 / 0) 68%` → `rgb(138 11 18 / .7) 100%` (L29: el tinte es `--rojo-800`). La base del cuadro se hunde en una sombra borravino casi negra y pasa al rojo del pie con un corte limpio, sin el tono lila.

Criterios:
- S9.a — Ningún renglón de los párrafos del pie supera 75 caracteres, a 1440×900 y a 1920×950; a 390×844 los bloques empiezan a ≥ 24 px del borde izquierdo y todos comparten el mismo borde izquierdo de texto (±1 px).
- S9.b — `::selection` usa `--blanco` de fondo y `--rojo-800` de texto.
- S9.c — `<meta name="theme-color" content="#1b0303">` y `<meta name="color-scheme" content="dark">` presentes.
- S9.d — `<link rel="icon">` apunta a `assets/favicon.svg`, que responde 200 con `image/svg+xml`; ninguna petición al cargar la página termina en 404.
- S9.e — El `letter-spacing` computado del `h1` es ≥ 0,12 em y su `padding-left` es igual a su `letter-spacing` (±0,5 px).
- S9.f — Sombra + corte (L22): el `mix-blend-mode` de `.hero::after` es `multiply`, y el color promedio de los últimos 22 px del hero tiene luminancia relativa ≤ 0,012 a 1440×900 y a 390×844 (antes: ≈ 0,025, lila).

### S10 — Intro animada (L31)
> "Cuando inicie la página que aparezca este gif https://share.google/MZreJenolwImfEO0n pero en blanco y el fondo en rojo. Cómo en el inicio de esta página https://nexus-solutions.co/ Qué aparece este gif de la imagen"
>
> "Es el compas de arriba y la escuadra girando" · "No lo puedo bajar, es el que está sin la G"
>
> "Pásalo por el agente de identidad visual, que la imagen aparezca un poco más lento, hasta llegar a los 3 segundos que todo tenga el número aureo" · "El resto está todo bien, que mantenga número aureo y elegancia" (L37)

- Pantalla de entrada a sangre completa (`div.intro`, primer hijo de `body`, fija) con fondo `--rojo-950`, el de las secciones sólidas (pedido de Ariel), y, en el centro, un emblema de escuadra y compás sin la G, en `--blanco`.
- El emblema es un dibujo propio (`svg` en línea), a buril como las láminas (pedido de Ariel: «No sé si tiene la misma estética que el resto de la página»): cortes que cruzan cada pieza, gruesos hacia la luz y finos en la sombra. Escuadra y compás se cruzan sin corte ni máscara: no se lee cuál va encima (pedido de Ariel). Sale de `scripts/laminas/emblema.cjs`.
- Gira sobre su eje vertical (`rotateY`, con perspectiva proporcional al tamaño), como el GIF. Tiempos áureos (L37): todo se revela a los T = 3 s y cada tramo dura T/φⁿ (φ = 1,618), anidados como secciones áureas. Un solo giro lento, de T/φ = 1,854 s (`cubic-bezier(0.382, 0, 0.236, 1)`: arranca quieto, acelera y se asienta de frente). Pausa de frente de T/φ⁶ = 0,167 s. El emblema se apaga en T/φ⁴ = 0,438 s desde 2,021 s. En su punto áureo (2,292 s = T − T/φ³) el fondo empieza a desvanecerse en T/φ³ = 0,708 s, hasta los 3 s. Los dos desvanecidos usan la misma curva `cubic-bezier(0.382, 0, 0.618, 1)`. El emblema ya no está cuando el fondo lleva 1/φ³ de su recorrido, así que no queda fantasma sobre la cara.
- Tamaño: `clamp(190px, 38.2vmin, 420px)`, 1/φ² del lado menor. Centrado horizontal exacto y subida óptica de 2 vh.
- Solo CSS, sin JavaScript (S8.b) y sin pedidos externos (S6.b).
- Decorativa: `aria-hidden="true"`; al terminar no tapa ni recibe clics. Con `prefers-reduced-motion: reduce` no se muestra.

Criterios:
- S10.a — Al cargar (sin reducción de movimiento), a 1440×900 y 390×844: `div.intro` es el primer hijo de `body`, tiene `position: fixed` y cubre todo el viewport, su fondo es rgb(27, 3, 3) y tiene `aria-hidden="true"`; el elemento en el centro de la pantalla está dentro de `.intro`.
- S10.b — `.intro` contiene un único `svg` en línea. Todas sus formas visibles, fuera de `<defs>`/`<mask>`, rellenan o trazan en `#f0ebe3`; el emblema tiene al menos 100 cortes de buril y mide 38,2 % del lado menor de la pantalla, entre 190 y 420 px. Su elemento animado tiene una animación de giro de 1 iteración de T/φ ≈ 1,854 s (±0,01 s), cuyos keyframes van de `rotateY(0deg)` a `rotateY(360deg)` (una vuelta). Cada animación de la intro dura 3 s/φⁿ (n ≥ 1, ±0,01 s) y la última termina a los 3 s (±0,01 s) (L37).
- S10.c — A los 3,2 s de arrancar la intro (0,2 s después de su final, L37), `.intro` tiene `opacity` 0 y `visibility: hidden`, y el elemento en el centro de la pantalla ya no está dentro de `.intro`.
- S10.d — Con `reducedMotion: 'reduce'`, el `display` computado de `.intro` es `none` desde el inicio.

### S11 — Publicación en GitHub Pages (L39)
> "Excelente, me gustaría subirla a un pages de Github y que si alguien quiere ver el código le derive un about blank"

- Workflow `.github/workflows/pages.yml`: corre `npm test` en cada pull request y en cada push a `main`; con los tests en verde y solo en `main`, publica en GitHub Pages un sitio armado únicamente con los archivos públicos (`index.html`, `css/styles.css`, `assets/favicon.svg`, `assets/img/pueyrredon-panorama.jpg`, `assets/img/gran-logia-argentina.png`, `.nojekyll`). Tests, scripts, fuentes de los assets y documentos de trabajo no se publican.
- Paso manual del usuario, por única vez: Settings → Pages → Source: **GitHub Actions**. Pages gratuito requiere repositorio público.
- La parte "about blank" se resolvió en S12 (L40).

Criterios:
- S11.a — El YAML del workflow es válido y tiene un job `test` (sin condiciones) y un job `deploy` que depende de `test` y solo corre en `main` fuera de pull requests.
- S11.b — La carpeta `_site` que arma el workflow sirve la página completa: todas las imágenes cargan, se aplica el CSS y ningún pedido devuelve 4xx. Verificado localmente con un servidor estático.

### S12 — Protección del estilo (L40)
> "El tema es que no quiero que alguien copie el estilo de la pagina" · elegidas: "Derechos reservados", "Minificar lo publicado", "Bloquear atajos igual"

Nada técnico impide copiar una página que el navegador tiene que descargar. Estas medidas suman protección legal y disuasión:
- **Derechos reservados:** `LICENSE` con «© 2026 Respetable Logia Juan Martín De Pueyrredón Nº 251. Todos los derechos reservados.» El diseño, el código y el emblema de la intro quedan bajo esos derechos. Se excluyen el isologotipo de la Gran Logia Argentina y el retrato al óleo, que pertenecen a sus titulares. Al principio de `css/styles.css` va un comentario preservable (`/*! … */`) y en el `<head>` un `<meta name="copyright">`.
- **Publicado comprimido:** `npm run build` arma `_site/` con el HTML y el CSS minificados (sin comentarios salvo el aviso `/*!`) y los mismos assets. El workflow de Pages publica ese `_site/`, y la suite completa corre también contra el build.
- **Atajos:** un `<script>` en línea manda a `about:blank` (con `location.replace`) ante los atajos de ver código o herramientas de desarrollo: Ctrl+U, F12, Ctrl+Shift+I/J/C, y en Mac ⌘⌥U/I/J/C. Usa `event.code`, porque en Mac ⌥ cambia `event.key`. No bloquea el clic derecho, la selección ni otros atajos. Es disuasión: `view-source:` y el repo público siguen mostrando el código.

Criterios:
- S12.a — Existe `LICENSE` con «Todos los derechos reservados» y las exclusiones; `<meta name="copyright">` presente; el CSS publicado conserva el aviso `/*! … */`.
- S12.b — `npm run build` genera `_site/` con `index.html`, `css/styles.css`, `js/mar.js`, `assets/favicon.svg`, las imágenes que usa la página y `.nojekyll`. El HTML y el CSS publicados son más chicos que los fuentes y no tienen comentarios, salvo el aviso. La suite completa (proyecto Playwright `sitio-publicado`, servido desde `_site/`) pasa igual que contra la fuente.
- S12.c — Con la página cargada, cada uno de Control+U, F12, Control+Shift+I, Control+Shift+J, Control+Shift+C, Meta+Alt+U y Meta+Alt+I lleva a `about:blank`. Control+C, Control+A, Tab, una letra suelta y el clic derecho no cambian la URL, y el `contextmenu` no se cancela.

### S13 — Contenido
> "le vamos a agregar la información de la pagina que te voy a pasar ahora"
>
> "lo que queria era que copie las cosas de la pagina que te pase [...] las imagenes me encantaron todas"

Los textos son los de la página que pasó Ariel, copiados en `specs/contenido.md`. No se redacta nada propio. Estructura fija de cada sección:
`section.bloque#id > div.bloque__cabeza (p.leyenda + h2) + div.bloque__cuerpo (resto)`.
Los grupos `~` + `###` + párrafos son `article.hito`. Los `###` sueltos con su párrafo (`principios`) también, sin leyenda; el de `contacto` no.
Los `?` son `details.pliegue > summary`, y su contenido sigue hasta el próximo `?`, `~` o sección.

Criterios:
- S13.a — `main` contiene, en este orden, `.hero` y las secciones `presentacion`, `progreso`, `taller`, `principios`, `pueyrredon`, `historia`, `yrurtia`, `acercarse`, `preguntas`, `contacto` y `fuentes`, todas con clase `bloque` y nombre accesible. Antes del hero va `div.mar` (S14.a), que es fijo, y entre las secciones puede haber `div.travesia` (S14.b).
- S13.b — Cada sección contiene todos los renglones de su apartado en `specs/contenido.md`, literales, en orden y con el elemento que indica su formato; no tiene otros textos.
- S13.c — Los enlaces externos llevan `target="_blank"`, `rel` con `noopener` y un `aria-label` igual a su texto más ` (se abre en una pestaña nueva)`. Todo enlace interno apunta a un `id` que existe.
- S13.d — Un solo `h1`; un `h2` por sección, salvo `fuentes`, que no lleva; los `h3` siempre dentro de una sección con `h2`.
- S13.e — Los `details` arrancan cerrados y se abren con teclado (Enter). El `summary` muestra foco visible en `--blanco`. No hay `button` (S3.b).
- S13.f — Ningún renglón de párrafo supera 75 caracteres a 1440×900 y 1920×950. A 390×844 y 360×740 no hay scroll horizontal, y el texto queda a ≥ 24 px de los dos bordes.
- S13.g — `contacto` muestra los dos canales de la página original, «Contactar por WhatsApp» y «Contactar por email», y debajo el aviso de que los datos llegan pronto. Mientras no haya datos reales son texto: sin enlaces `mailto:`, `tel:` ni a WhatsApp, sin subrayado ni cursor de enlace.
- S13.h — Todo renglón de `specs/contenido.md` está en `specs/origen/pagina-original.txt`, el texto de la página que pasó Ariel. Lo que no está ahí no se publica.
- S13.i — Hay tres láminas: en `progreso`, la entrada de un templo con dos columnas (pedido de Ariel: «2 columnas nada más»); en `pueyrredon`, Pueyrredón; en `yrurtia`, «Canto al trabajo», la escultura que nombra el texto (pedido de Ariel: «buscar en internet una imagen de lo mismo que está en la publicación y hacerlo de ilustración»). `yrurtia` no lleva lacre pleno ni trazado geométrico (pedido de Ariel: «En rojo plano y con el Fibonacci no me gusta como quedó»).

### S14 — La inmensidad
> "yo queria que me haga sentir la inmensidad del universo o la sensacion de estar en un barco en el medio del oceano pero lo que hizo fue poner mucas cosas de estrellas y planetas"
>
> "sustituí estrellas y planetas (un poco de constelacion sutil podes dejar) por inmensidad arquitectónica, historia argentina de J.M Pueyrredon y náutica: mucho espacio negativo, horizonte lejano, bruma oscura, grabados históricos, geometría sagrada sutil y sobria, sobre todo sutil"
>
> "me referia a la inmensidad de estar en una tormenta en el oceano como sensacion"

No se ilustra un tema: se provoca una sensación. Detrás de las secciones hay un solo mar de tormenta, vivo, en la paleta de S5. Arranca bravo después del retrato y se calma al avanzar, hasta un horizonte quieto en `contacto`. Lejos, en la bruma, dos columnas colosales. El hero, el título, la intro y el pie no cambian. El detalle está en `specs/inmensidad.md`.

Criterios:
- S14.a — `div.mar` queda fijo detrás de las secciones, con `aria-hidden="true"` y `pointer-events: none`. Nunca se ve sobre el hero, la intro ni el pie.
- S14.b — Hay al menos tres `div.travesia`: tramos de mar sin texto, de al menos el 90 % del alto del viewport, con `aria-hidden="true"`.
- S14.c — No hay planetas ni motivos `.cosmos`. En `acercarse` hay un solo cielo (`.constelacion`): la Cruz del Sur, sin líneas que unan sus estrellas, entre 15 y 20 estrellas más chicas que cualquiera de las suyas. Opacidad ≤ 0,35.
- S14.d — El texto conserva contraste WCAG ≥ 7:1 contra el píxel más claro que tiene detrás, con la imagen fija y con el mar en movimiento.
- S14.e — La tormenta baja con el recorrido: `.mar` expone `--tormenta`, que vale 1 al empezar `presentacion`, nunca sube al avanzar y es ≤ 0,15 en `contacto`.
- S14.f — Con `prefers-reduced-motion: reduce`, sin JavaScript o sin WebGL, se ve una imagen fija del mismo mar y no corre ninguna animación en las secciones.
- S14.g — Sin destellos: ningún cambio brusco de luz. El brillo medio del mar varía menos de 10 % por segundo, también cuando la imagen fija da paso al mar en movimiento.
- S14.h — Liviano: el mar se dibuja a 1280 px de ancho como máximo, a 30 cuadros por segundo como máximo, y se detiene con la pestaña oculta o cuando no se ve. Publicados: HTML + CSS ≤ 80 KB, `js/mar.js` ≤ 20 KB, imágenes nuevas ≤ 600 KB en total.
- S14.i — Sin scroll horizontal en ningún viewport de S2.d, y sin pedidos fuera del propio origen (S6.b).

### S15 — Cualquier pantalla
> "No es responsiva"
>
> "Fíjate con el celular de costado tambien"

Las láminas se cortaban cuando la pantalla no tenía la proporción de una computadora o de un celular corto. Cada lámina tiene un **motivo** que nunca se corta, en píxeles de la imagen: el templo (x 640–1320, y 20–1000), la cabeza de Pueyrredón (x 310–755, y 150–700) y el grupo de «Canto al trabajo» (x 50–880, y 300–840). La piedra y la soga pueden salir de cuadro solo en un celular vertical.

Pantallas de prueba: 280×653, 320×568, 360×640, 390×664, 390×844, 412×915, 568×320, 667×331, 844×390, 932×380, 768×1024, 1024×768, 1024×1366, 980×2000 (celular con «versión de escritorio»), 1024×600, 1366×650, 1920×1080 y 2560×1300.

Criterios:
- S15.a — En todas: sin scroll horizontal, ningún texto a menos de 16 px de los bordes laterales y ningún texto pisa a otro.
- S15.b — En todas: el motivo de cada lámina se ve entero a lo ancho, no lo recorta su propia caja y entra en una pantalla de alto.
- S15.c — Con el celular de costado (667×331, 844×390 y 932×380) se usa el ancho: en `presentacion`, `taller`, `historia`, `yrurtia`, `acercarse` y `preguntas` el título queda a la izquierda y el texto a su derecha, a la misma altura, en una columna de al menos el 45 % del ancho. En `progreso`, el lema entra en la misma pantalla que el templo, sin pisarlo. En `contacto`, título y texto quedan centrados en la pantalla (±1 px).
- S15.d — En celulares con muesca, de costado, el hero y el mar llegan a los dos bordes y ningún texto queda debajo de la muesca.
- S15.e — Con un navegador de 2021, que ignora `svh`, `lvh`, `overflow: clip` y los rangos `(width <= …)` en `@media`, la página publicada se adapta igual: se cumplen S15.a y S15.b a 390×844 y 844×390.
- S15.f — En `principios`, el trazado es un círculo entero con un triángulo equilátero (±1 %) adentro, que lo toca con sus tres vértices (±1 px); los dos en línea continua, y se distinguen del fondo en cualquier tamaño (pedido de Ariel: «se daño la geometría del triangulo», «el triángulo y el círculo ya no parecen tal»). Mide al menos 170 px de ancho y está centrado (±1 px). Tres puntos llenos marcan los vértices, como los ∴ de «R∴ L∴»: distinguen la figura del emblema de Alcohólicos Anónimos (revisión de `simbolismo`). El centro queda vacío.
- S15.g — En toda pantalla apaisada, los tres ideales están en los vértices: «Igualdad» centrada sobre el de arriba (±2 px), entre 8 y 100 px por encima; «Libertad» y «Fraternidad» a los lados de los de abajo, con los títulos a la misma altura, el vértice dentro del alto de su texto y al menos 12 px de aire hasta el círculo.
