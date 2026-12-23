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
| `yrurtia` | borravino pleno | Lámina de la piedra a pantalla completa y, debajo, el texto |
| travesía + `acercarse` | mar | Texto entre las columnas, la Cruz del Sur arriba |
| `preguntas` | bruma | Título a la izquierda, pliegues a la derecha |
| travesía + `contacto` | mar quieto | Texto centrado en el umbral, sobre la línea de luz. WhatsApp y email, como texto hasta tener los datos |
| `fuentes` | borravino pleno | Se une con el pie, del mismo color |

## Mar (`js/mar.js`)

- WebGL2 propio, sin dependencias. Malla en abanico de 220 × 460 con 32 olas de Gerstner, de 300 a 5 m, lentas para que pesen.
- El ojo flota: altura, cabeceo y rolido salen de la ola que tiene debajo.
- `--tormenta` va de 1 a 0,1 según el avance entre `presentacion` y `contacto`; gobierna olas, espuma, lluvia y bruma.
- La espuma es deshilachada, sin celdas parejas, y se apaga cerca del ojo: no compite con el texto.
- Tope de luminancia en el sombreador (0,064 medido) y exposición que se adapta como el ojo: nada destella.
- Lienzo de hasta 1152 px y 30 cuadros por segundo. Si el equipo no llega, baja la resolución y, al final, queda la imagen fija.
- Se compila sin trabar la página, después de la intro o al primer scroll. Se detiene si no se ve.
- `mar.webp` y `mar-vertical.webp` salen del mismo sombreador (`mar-fijo.cjs`, en `scripts/laminas/`, como todos los que siguen). Si cambia el mar, se regeneran.

## Láminas y trazados

- `pueyrredon-buril.webp`: grabado hecho por código a partir de `pueyrredon.jpg` (`retrato.cjs`).
- `templo-buril.webp`: obra propia, dibujada por código (`templo.cjs`). La figura humana, mínima, da la escala.
- `piedra-buril.webp`: obra propia (`piedra.cjs`). Una piedra colosal, apenas desbastada, sola frente a la luz. Sin figuras humanas.
- Dos trazados SVG de un píxel: triángulo con arcos de compás y Cruz del Sur (posiciones reales). Opacidad ≤ 0,34.

## Tipografía y espacios

- Times en 12 · 17 · 24 · 44 · 64 px. Texto de 54ch como máximo. Los hitos se separan con aire, no con líneas ni tarjetas.
- Columnas 0,382 / 0,618. Margen izquierdo igual al del pie. Aire de sección: `clamp(120px, 24vh, 260px)`.

## Movimiento

- Se mueve el mar. Láminas y trazados solo aparecen con el scroll (`animation-timeline: view()`). El texto nunca se anima.
- Con `reduce`: imagen fija y ninguna animación.

## Marcado que se suma a S13

- `div.mar`, primer hijo de `main`. `div.travesia` antes de `presentacion`, `taller`, `pueyrredon`, `historia`, `acercarse` y `contacto`.
- Primer hijo de su sección: `img.lamina` (`alt=""`) en `progreso`, `pueyrredon` y `yrurtia`; `svg.trazado` en `principios` y `acercarse`.
