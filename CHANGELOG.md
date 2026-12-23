# Cambios

Lo más nuevo arriba. Cada tarea cerrada suma su línea.

## 23/12/2026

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
