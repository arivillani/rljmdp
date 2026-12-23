# Landing R∴ L∴ Juan Martín de Pueyrredón Nº 251

Sitio estático de una página (HTML + CSS, sin framework). Idioma de trabajo: español rioplatense.

## Metodología: SDD + TDD + RDD

1. **Spec (SDD).** Todo cambio de comportamiento o contenido empieza en `specs/`. Cada criterio tiene un ID estable (`S7.b`) y se puede comprobar. Si cambia un requisito, se reescribe su criterio; no se acumulan versiones.
2. **Test (TDD).** Un test por criterio, visto en rojo por el motivo esperado antes de implementar. Después verde y refactor. Si no hay test útil posible, se dice por qué en el recibo.
3. **Recibo (RDD).** Una tarea se cierra con una fila en `specs/recibos.md`: qué specs cubre, rojo observado, verde final y riesgo. Sin evidencia no hay recibo, y sin recibo la tarea sigue abierta. El commit va junto.

| Riesgo | Ejemplos | Revisión |
|---|---|---|
| Bajo | textos, CSS, tests, documentos | suite en verde y mirar capturas |
| Medio | build, dependencias, script de la página | además, releer el diff completo |
| Alto | despliegue, credenciales, datos personales, borrado | además, agente `revisor` y OK del usuario |

### Dónde está cada cosa

- `specs/landing.md`: criterios vigentes. Es la fuente de verdad.
- `specs/contenido.md`: textos publicados, literales, copiados de `specs/origen/pagina-original.txt`. Los tests comparan la página contra este archivo. No se redactan textos propios sin que Ariel lo pida.
- `specs/recibos.md`: una fila por tarea cerrada.
- `specs/historial/landing-odd.md`: registro del proyecto anterior. **No leerlo entero** (60 KB): buscar con grep la referencia `L#` que aparezca en un comentario.
- `docs/despliegue.md`: publicación y backup.

## Agentes: el modelo más barato que lo haga bien

| Agente | Modelo | Para qué |
|---|---|---|
| `explorador` | haiku | buscar en el código o en la web y devolver solo la conclusión |
| `mecanico` | haiku | cambios ya definidos: renombrar, copiar, actualizar README |
| `verificador` | haiku | correr la suite y reportar solo los fallos |
| `implementador` | sonnet | una tarea con specs escritas, test primero |
| `estilo` | opus | juzgar capturas contra la identidad visual |
| `simbolismo` | opus | comprobar que las imágenes sean correctas para la masonería |
| `revisor` | opus | solo cambios de riesgo alto |

- Primero la spec, después delegar. El agente recibe la ruta y los IDs, no una paráfrasis.
- Lo que se resuelve en pocas llamadas se hace directo: arrancar un agente cuesta más que la tarea.
- Dos agentes no escriben a la vez los mismos archivos.
- Si un agente barato falla dos veces en lo mismo, se sube de modelo.

## Autonomía

Trabajar sin consultar hasta el MVP. Agrupar las dudas y seguir con lo que no dependa de ellas.

- **Sin preguntar:** archivos del proyecto, dependencias de desarrollo, tests, build, commits locales, agentes.
- **Preguntar en el momento, una vez y con recomendación:** desplegar (y si se quiere backup), guardar una credencial, subir a un repositorio nuevo.
- **Nunca:** credenciales en el repositorio, en commits o en el chat; inventar datos de la logia (fechas, nombres, contactos).

## Comandos

```bash
npm start       # http://127.0.0.1:4173
npm run build   # arma _site/
npm test        # build + suite contra la fuente y contra _site/
npx playwright test --project=fuente -g "S7"   # ciclo rápido
```
