# Cambios

Lo más nuevo arriba. Cada tarea cerrada suma su línea.

## 25/12/2026

### El círculo y el triángulo
- «Principios» muestra un círculo entero con el triángulo equilátero adentro, en línea continua. Antes el círculo eran unos arcos de puntos que en el celular no se veían.
- Libertad, Igualdad y Fraternidad vuelven a estar en los vértices en toda pantalla más ancha que alta. Con el último cambio habían quedado en fila con el celular de costado, y en algunas computadoras el texto rozaba el triángulo.
- Un punto lleno marca cada vértice, como los ∴ de «R∴ L∴». Lo propuso el agente `simbolismo`, para que la figura no se confunda con el emblema de Alcohólicos Anónimos.
- El mar en movimiento aparece de a poco sobre la imagen fija. Antes aclaraba un 30 % en un segundo y medio, y a veces de golpe.

## 23/12/2026

### Se adapta a cualquier pantalla
- Celular de costado: el título queda a la izquierda y el texto a la derecha, el templo comparte pantalla con su lema y el retrato grabado entra al lado del texto. Antes el retrato ocupaba casi tres pantallas, a «Canto al trabajo» le faltaban las cabezas y del templo no se veía el arco.
- Las tres láminas muestran su motivo entero en 18 tamaños, del celular más angosto a un monitor de 2560 px. En vertical ya no se cortan el arco ni las columnas del templo en los celulares altos.
- Tabletas grandes en vertical y celulares con «versión de escritorio»: una sola columna y letra más grande.
- En los celulares con muesca, de costado, el retrato y el mar llegan hasta los bordes y el texto no queda tapado.
- Celulares con navegador viejo: el archivo publicado usaba una sintaxis que no entienden y perdían todas las adaptaciones. Corregido en el build.

### Símbolos revisados
- La intro deja el rojo original: fondo borravino oscuro y la escuadra y el compás grabados a buril, más grandes y con una sola vuelta lenta. No se nota cuál está encima.
- El templo pasa a tener dos columnas a los lados de la puerta, bajo un arco, como en la ilustración de la página base. Se quitó la figura humana.
- «Rogelio Yrurtia» muestra «Canto al trabajo», grabado desde una foto de los años 30 en dominio público. Reemplaza a la piedra sola; a Ariel no le gustó la versión con la escuadra y el compás tallados.
- El cielo de «Acercarse» conserva la Cruz del Sur sin las líneas de puntos, entre estrellas apenas visibles.
- Nuevo agente `simbolismo`: revisa que las imágenes sean correctas para la masonería.

### El cierre de la página
- «Fuentes» y el pie dejan el rojo y pasan al borravino oscuro de las otras secciones sólidas. Los filetes del pie siguen en rojo.

### Yrurtia y contacto
- «Rogelio Yrurtia» deja el fondo rojo plano y el rectángulo áureo. Tiene su propia lámina a buril: una piedra colosal, sola frente a la luz. La primera versión tenía figuras diminutas que la arrastraban; se quitaron porque a Ariel no le gustaron.
- «Contacto» muestra «Contactar por WhatsApp» y «Contactar por email», como en la página de Ariel. Son texto, sin enlace, hasta tener los datos.

### Publicación
- Esta versión reemplaza a la anterior en https://arivillani.github.io/rljmdp/. El historial del repositorio original se conserva completo.
- Backup previo del repositorio y de la página en línea, con restauración probada.
- Los tests en GitHub corren sobre Ubuntu 24.04, la última versión que admite nuestro Playwright.

### Solo los textos de la página de Ariel
- Se quitaron todos los textos redactados por nosotros: «Qué es la masonería», «Esoterismo y símbolo», «Masonería y vida pública», el lema, la virtud y el deber, la cronología de Pueyrredón y cuatro fuentes.
- Se sumaron textos de su página que faltaban: «El progreso comienza en uno mismo», los dos lemas y el nombre completo del taller y de la Gran Logia.
- Un test nuevo compara cada renglón con el texto original y falla si aparece algo que no está ahí.
- Quedan todas las imágenes. El templo acompaña ahora a «El progreso comienza en uno mismo».

### La inmensidad (reemplaza a la oda al universo)
- Se quitaron las estrellas y los planetas. Queda una sola constelación, la Cruz del Sur, muy tenue.
- Un mar de tormenta en vivo, a ras del agua, detrás de toda la página. Al bajar, la tormenta amaina y se acercan dos columnas; en «Contacto» el mar está quieto y el texto queda entre ellas.
- Seis tramos de mar vacío, sin texto, entre secciones.
- Dos láminas a buril hechas por código: Pueyrredón, a partir del retrato original, y un templo inmenso con una figura mínima en la puerta. No se descargó ninguna imagen.
- Si la persona pidió reducir animaciones, no tiene JavaScript o el equipo no alcanza, se ve una imagen fija del mismo mar.
- Correcciones al integrar: la espuma cercana parecía una red y el templo tenía retazos de piso sueltos.
- Diseño en `specs/inmensidad.md`; el anterior quedó en `specs/historial/universo.md`.

### Más contenido: masonería y Pueyrredón
- Secciones nuevas: qué es la masonería, esoterismo y símbolo, vida pública, y Pueyrredón con su cronología. «Principios» suma el lema, la virtud y el deber.
- Son textos propios escritos a partir de fuentes citadas: la logia tiene que revisarlos.

### Oda al universo
- Un motivo astronómico por sección, en blanco hueso sobre lacre y borravino. Diseño en `specs/universo.md`.
- Movimiento muy lento, que se apaga si la persona pidió reducir animaciones.
- Tests nuevos: colores, contraste mínimo de 7:1, peso y ausencia de scroll horizontal.

### Contenido de la logia
- Nueve secciones nuevas después del retrato: presentación, el taller, principios, historia, Yrurtia, acercarse, preguntas, contacto y fuentes.
- El pie deja el Lorem ipsum y pasa a Libertad, Igualdad, Fraternidad.
- No se copió la foto de «Canto al trabajo»: es de otro sitio. Quedó el enlace a la fuente oficial.
- Los botones de WhatsApp y email de la página original no tenían datos. Se muestra el aviso «Datos de contacto disponibles próximamente».

### Metodología y specs
- Metodología propia SDD + TDD + RDD en `CLAUDE.md`.
- Seis perfiles de agentes en `.claude/agents/`: `explorador`, `mecanico` y `verificador` (Haiku), `implementador` (Sonnet), `estilo` y `revisor` (Opus).
- Specs vigentes separadas del registro histórico, para que los agentes lean menos.
- Textos de la logia en `specs/contenido.md`, tomados de la página que pasó Ariel.
- Specs nuevas: S13 (contenido) y S14 (oda al universo).
- `docs/despliegue.md`: el backup se pregunta antes de cada despliegue y lo hace el agente.

### Base
- Landing copiada desde `arivillani/rljmdp`, sin el flujo ODD ni sus agentes. El registro anterior queda en `specs/historial/`.
