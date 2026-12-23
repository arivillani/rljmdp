# Cambios

Lo más nuevo arriba. Cada tarea cerrada suma su línea.

## 23/12/2026

### Metodología y specs
- Metodología propia SDD + TDD + RDD en `CLAUDE.md`.
- Seis perfiles de agentes en `.claude/agents/`: `explorador`, `mecanico` y `verificador` (Haiku), `implementador` (Sonnet), `estilo` y `revisor` (Opus).
- Specs vigentes separadas del registro histórico, para que los agentes lean menos.
- Textos de la logia en `specs/contenido.md`, tomados de la página que pasó Ariel.
- Specs nuevas: S13 (contenido) y S14 (oda al universo).
- `docs/despliegue.md`: el backup se pregunta antes de cada despliegue y lo hace el agente.

### Base
- Landing copiada desde `arivillani/rljmdp`, sin el flujo ODD ni sus agentes. El registro anterior queda en `specs/historial/`.
