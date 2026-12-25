# La inmensidad

Diseño de S13 y S14. Contenido: `contenido.md`. Límites medibles: `landing.md`.

## Idea

Estar solo, a ras del agua, en medio de una tormenta en el océano. A lo lejos, dos columnas inmensas: el umbral.
Al bajar por la página uno navega hacia ellas y la tormenta amaina. En `contacto` está entre las columnas, con el mar quieto.
Vértigo y silencio, no espectáculo. Ante la duda, más vacío y menos luz.

## Recorrido

| Tramo | Fondo | Qué se ve |
| --- | --- | --- |
| travesía (140vh) | mar | Corte limpio después del hero: la tormenta, sin texto |
| `presentacion` | mar | Título grande a la izquierda, columnas remotas a la derecha |
| `progreso` | borravino pleno | Lámina del templo a pantalla completa y, debajo, el lema |
| travesía + `taller` | mar | Texto a la izquierda, columnas remotas |
| `principios` | mar | La ola más alta; los tres ideales en los vértices de un triángulo |
| travesía + `pueyrredon` | mar con bruma | El retrato a buril llega solo y queda fijo a la derecha mientras entra el texto |
| travesía + `historia` | bruma | Título fijo a la izquierda, hitos a la derecha |
| `yrurtia` | borravino pleno | Lámina de «Canto al trabajo» a pantalla completa y, debajo, el texto |
| travesía + `acercarse` | mar | Texto entre las columnas, el cielo con la Cruz del Sur arriba |
| `preguntas` | bruma | Título a la izquierda, pliegues a la derecha |
| travesía + `contacto` | mar quieto | Texto centrado en el umbral, sobre la línea de luz. WhatsApp y email, como texto hasta tener los datos |
| `fuentes` | borravino pleno | Se une con el pie, del mismo color |

## Mar (`js/mar.js`)

- WebGL2 propio, sin dependencias. Malla en abanico de 220 × 460 con 32 olas de Gerstner, de 300 a 5 m, lentas para que pesen.
- El ojo flota: altura, cabeceo y rolido salen de la ola que tiene debajo.
- `--tormenta` va de 1 a 0,1 según el avance entre `presentacion` y `contacto`; gobierna olas, espuma, lluvia y bruma.
- La espuma es deshilachada, sin celdas parejas, y se apaga cerca del ojo: no compite con el texto.
- Tope de luminancia en el sombreador (0,064 medido) y exposición que se adapta como el ojo: nada destella. El mar entra sobre la imagen fija en 4,5 s, porque es más claro.
- Lienzo de hasta 1152 px y 30 cuadros por segundo. Si el equipo no llega, baja la resolución y, al final, queda la imagen fija.
- Se compila sin trabar la página, después de la intro o al primer scroll. Se detiene si no se ve.
- `mar.webp` y `mar-vertical.webp` salen del mismo sombreador (`mar-fijo.cjs`, en `scripts/laminas/`, como todos los que siguen). Si cambia el mar, se regeneran.

## Láminas y trazados

- `pueyrredon-buril.webp`: grabado hecho por código a partir de `pueyrredon.jpg` (`retrato.cjs`).
- `templo-buril.webp`: obra propia, dibujada por código (`templo.cjs`). Retoma la ilustración de la página base: arco, dos columnas exentas y piso en perspectiva. Sin letras en las columnas, delta ni globos: dependen del rito, que la logia no confirmó.
- `canto-buril.webp`: «Canto al trabajo», de Yrurtia, grabado por código (`canto.cjs`) desde una foto de los años 30 en dominio público (`fuentes/canto-al-trabajo.jpg`, Museo Yrurtia, autor desconocido, vía [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Foto_antigua_Monumento_al_Trabajo_de_Buenos_Aires.jpg)). La plaza y las personas se quitan; el cielo y el piso son dibujo propio.
- `piedra.cjs` genera la lámina anterior de Yrurtia, la piedra sola. No se publica.
- Dos trazados SVG, de línea de un píxel:
  - `principios`: un círculo entero con el triángulo equilátero inscripto, líneas al 36 % y un punto lleno en cada vértice, como los ∴ del texto. El triángulo acompaña a la tríada; el círculo es geometría. Los puntos lo separan del emblema de Alcohólicos Anónimos, que es la misma figura con tres palabras. El centro queda vacío: con una triple tau sería la insignia del Real Arco, y un círculo inscripto en el triángulo recuerda a las Reliquias de la Muerte.
  - `acercarse`: un cielo con la Cruz del Sur (posiciones reales) entre estrellas apenas visibles, sin líneas. Opacidad ≤ 0,34.

## Tipografía y espacios

- Times en 12 · 17 · 24 · 44 · 64 px. Texto de 54ch como máximo. Los hitos se separan con aire, no con líneas ni tarjetas.
- Columnas 0,382 / 0,618. Margen izquierdo igual al del pie. Aire de sección: `clamp(120px, 24vh, 260px)`.

## Pantallas (S15)

| Pantalla | Diseño |
| --- | --- |
| Más ancha que alta, desde 560 px | El del recorrido: láminas a pantalla completa, columnas 0,382 / 0,618 |
| Celular de costado (hasta 500 px de alto) | Título a la izquierda y texto a la derecha en cada sección; el lema al lado del templo; el título de `principios` al lado de «Igualdad»; aire de `clamp(56px, 22vh, 110px)` |
| Más alta que ancha, o de menos de 560 px | Una columna. Desde 900 px (tableta grande, «versión de escritorio» en el celular), con letra de 21 px |

- La caja de cada lámina sale del ancho y del alto a la vez, para que su motivo nunca se corte. En vertical, por debajo de 600 px, «Canto al trabajo» muestra solo el grupo.
- En toda pantalla apaisada, la grilla de `principios` sale del diámetro del círculo (`--diametro`): las palabras quedan siempre en sus vértices.
- El fondo llega hasta el borde en los celulares con muesca y el texto la esquiva (`--margen-izq`, `--margen-der`).

## Movimiento

- Se mueve el mar. Láminas y trazados solo aparecen con el scroll (`animation-timeline: view()`). El texto nunca se anima.
- Con `reduce`: imagen fija y ninguna animación.

## Marcado que se suma a S13

- `div.mar`, primer hijo de `main`. `div.travesia` antes de `presentacion`, `taller`, `pueyrredon`, `historia`, `acercarse` y `contacto`.
- Primer hijo de su sección: `img.lamina` (`alt=""`) en `progreso`, `pueyrredon` y `yrurtia`; `svg.trazado` en `principios` y `acercarse`.
