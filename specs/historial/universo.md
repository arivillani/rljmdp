# Oda al universo: diseño

Detalle visual de S14. Los criterios comprobables están en `specs/landing.md`.

## Idea rectora

Una noche mirada desde Olivos (34,5° S), grabada en blanco hueso sobre lacre y borravino. Los motivos son astronomía real del cielo austral, y cada uno dice lo mismo que el texto de su sección. Un motivo por sección, línea fina y mucho aire. Nada se dibuja solo para decorar.

## Sección → motivo → por qué

| Sección (fondo) | Motivo | Relación con el contenido | Composición |
|---|---|---|---|
| `presentacion` (800) | Carta celeste austral: estrellas reales, Vía Láctea y nubes de Magallanes | El cielo de Vicente López, para orientarse antes de caminar | Texto a la izquierda; carta que sale por la derecha |
| `taller` (950) | Órbitas alrededor de un centro | Cuerpos distintos reunidos por un mismo centro | Motivo a lo ancho; debajo, dos columnas áureas |
| `principios` (800) | Las Tres Marías, con sus separaciones reales | Tres ideales, una sola figura | Cada columna cuelga de su estrella |
| `historia` (950) | 29 fases de la Luna, vistas desde el sur | El tiempo; la luz es lo documentado | Friso, título fijo al costado y línea de tiempo |
| `yrurtia` (800) | Espiral áurea con una galaxia de dos brazos | La proporción, oficio del escultor | Motivo a la izquierda, a sangre |
| `acercarse` (950) | La Cruz del Sur prolongada 4,5 veces hasta el polo y una plomada al horizonte | Así se encuentra el sur: un camino por pasos | Texto a la izquierda; camino vertical a la derecha |
| `preguntas` (950) | Eclipse total con corona | Lo oculto deja ver la luz | Eje central, con el título dentro del disco |
| `contacto` (800) | Alfa Centauri A y B, el sistema estelar más cercano | Dos astros que giran en torno a un punto común: una conversación | Título, órbitas y datos |
| `fuentes` (800) | Limbo graduado | El borde de medir: precisión | Regla a todo el ancho |

En la línea de tiempo, la luna de cada hito indica su documentación: nueva (pendiente), cuarto creciente (referencia atribuida), menguante (fechas por confirmar) y llena (registro oficial). En los desplegables, nueva es cerrado y llena es abierto. Si se documenta un hito, se cambia su luna.

## Tipografía y espacios

- Times, peso 400. Escala 17 × φⁿ: leyenda 12 (mayúsculas, 0,2 em), texto 17/1,7, `h3` 22, `h2` 30–44, apertura 38–72. Las preguntas van a 19.
- Medida del texto: 56ch, con 73 caracteres como máximo.
- Espacios: 27, 44, 56, 72 y 89 px. Entre secciones, 96–178 px. Margen lateral igual al del pie, 24–64 px.
- Un solo corte de composición, a 900 px.

## Trazo y contraste

- Línea de 0,8, en blanco hueso, con opacidades 0,62 · 0,45 · 0,3 · 0,16. Filetes al 24 %.
- El texto va siempre opaco: 8,28:1 sobre `--rojo-800` y 16,68:1 sobre `--rojo-950`. Ningún trazo cruza un texto.

## Movimiento

- La carta gira en 610 s y la corona en 987 s, en sentido horario. Los planetas tardan entre 60 y 665 s.
- Alfa Centauri sigue la ecuación de Kepler (e = 0,52): sus 80 años duran 80 s.
- Algunas estrellas laten en 8 s. Con `prefers-reduced-motion: reduce` todo queda quieto.

## Marcado

- En `principios`, cada `h3` con su párrafo va en un `article.hito` sin leyenda. La nota y la fuente quedan fuera, como hijos directos de `.bloque__cuerpo`.
- Los enlaces van en `p.accion > a.enlace`, o en `ul.lista-enlaces > li > a.enlace` si son varios dentro de un pliegue.
- El orden de los `article.hito` de `historia` define sus lunas.
