# Recibos

Una fila por tarea cerrada. Sin evidencia no hay recibo.

| Tarea | Specs | Rojo observado | Verde final | Riesgo | Quién |
|---|---|---|---|---|---|
| T1 · copiar la base | S1–S12 | no aplica (copia sin cambios) | 202/202 | bajo | Opus |
| T2 · metodología, agentes y specs | — | no aplica (documentos) | — | bajo | Opus |
| T3 · contenido de la logia | S1.b, S7.a–c, S13 | 21 fallos: secciones ausentes y Lorem ipsum en el pie | 242/242 | bajo | Sonnet |
| T4 · oda al universo | S14 | 8 fallos: S14.a, S14.b y S14.f (6 tamaños), sin motivos. S14.c–e ya pasaban | 268/268; 70 KB publicados | bajo, capturas revisadas | Opus (`estilo`) |
| T5 · masonería, símbolos, vida pública y Pueyrredón | S13 | 13 fallos: secciones y textos ausentes | 250/250 | bajo; textos propios por revisar | Sonnet |
| T6 · la inmensidad (reemplaza T4) | S7.a, S8.b, S12.b, S14 | 14 fallos en S14 contra la versión anterior: no existían el mar ni las travesías | 288/288 (140 + 4 por sitio); 41 KB de HTML y CSS, 15 KB de mar | medio (build, dependencia `terser`, script de la página); diff y capturas revisados. Sin probar en Firefox, Safari ni un celular real | Opus (`estilo`) y Opus (integración) |
| T7 · solo los textos de la página original (deshace los propios de T5) | S13.a, S13.b, S13.h, S13.i | 12 fallos: textos de más y faltantes; S13.h detecta 52 renglones ajenos en la versión anterior | 288/288; 0 renglones ajenos | bajo; capturas revisadas | Opus |
| T8 · publicar en GitHub Pages y reemplazar la página anterior | S11, S12.b | el primer intento falló en GitHub: `ubuntu-latest` pasó a 26.04 y Playwright 1.56 no lo admite; se fijó `ubuntu-24.04` | tests y publicación en verde sobre `97be832`; 7 archivos en línea idénticos a los probados; sin errores a 1440 y 390 px. Backup restaurado y vuelta atrás ensayada antes de subir | alto; agente `revisor` (1 hallazgo que bloqueaba, corregido) y OK del usuario | Opus |
| T9 · lámina propia para Yrurtia y canales de contacto sin datos | S13.b, S13.g, S13.i, S12.b | 3 fallos esperados (canales, tercera lámina, lacre en Yrurtia); después S12.b detectó que el build no copiaba la lámina nueva | 280 de la suite y 8 del mar en verde: 277 en la corrida completa, los 3 fallos corregidos y repetidos con S12 y S13 | bajo; capturas revisadas a 1440 y 390 px. Publicado en T11 | Opus |
| T10 · la lámina de Yrurtia, sin figuras | S13.i | sin test nuevo: es el dibujo de la lámina, se juzga mirando | 288/288 (140 + 140 + 8 del mar) | bajo; capturas revisadas a 1440 y 390 px. Publicado en T11 | Opus |
| T11 · publicar Yrurtia y contacto | S11, S12.b | no aplica: solo publicación | tests y publicación en verde en GitHub sobre `213a7db`; 8 archivos en línea idénticos a los probados; sin errores a 1440 y 390 px. Versión anterior: `60e66c0` | alto; mismo camino que revisó `revisor` en T8, OK del usuario | Opus |
| T12 · «Fuentes» y el pie en el color de las secciones sólidas | S7.f | esperaba `rgb(27, 3, 3)`, recibió `rgb(138, 11, 18)` | 288/288 (140 + 140 + 8 del mar); contraste del texto del pie 16,68:1 | bajo; capturas revisadas a 1440 y 390 px. Publicado en T13 | Opus |
| T13 · publicar el nuevo color de «Fuentes» y el pie | S11, S12.b | primer intento con los tests en verde, pero `deploy-pages` no encontró el paquete, que sí existía: fallo de GitHub | reintento en verde sobre `21c6fbc`; 8 archivos en línea idénticos a los probados; sin errores a 1440 y 390 px. Versión anterior: `96ded90` | alto; mismo camino que revisó `revisor` en T8, OK del usuario | Opus |
