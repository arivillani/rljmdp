# Despliegue

Producción: https://arivillani.github.io/rljmdp/, en GitHub Pages, desde `main` de `arivillani/rljmdp` (repositorio público) con `.github/workflows/pages.yml`.

Cuidado: con ese workflow, un push a `main` corre los tests y, si pasan, publica. Por eso un push a `main` cuenta como despliegue.

## Antes de cada despliegue

1. `npm test` en verde y el recibo de la tarea cerrado.
2. Preguntar al usuario, una sola vez y todo junto: ¿desplegamos?, ¿con backup?, ¿hay que guardar alguna credencial?
3. Si quiere backup, lo hace el agente, sin pasos manuales:
   - carpeta `prod-AAAAMMDD-HHMM` con el commit publicado anotado en `LEEME.txt`;
   - copia del repositorio completo (`git bundle`) y de la página en línea, con su SHA-256, en `../landing RLJMDP - backups/`;
   - comprobar que la copia se puede descomprimir y que coincide.
4. Si falla un test en GitHub, no se publica y queda la versión anterior.
   Si los tests pasan pero falla `deploy-pages` con «No artifacts named "github-pages"» y el paquete figura en la corrida, es un tropiezo de GitHub: se reintenta.
5. Después de publicar, abrir el sitio y confirmar que es la versión nueva.

## Volver atrás

Solo se publica lo que está en `main`. Para volver a una versión buena, sin borrar historia:

```bash
git restore --source=<commit bueno> --staged --worktree :/
git commit -m "revert: volver a <commit bueno>"
git push origin main
```

El commit bueno anterior a esta landing es `49d3be8`. Si GitHub no lo tuviera, está en el backup (`git clone rljmdp.bundle`).

## Credenciales

GitHub Pages no necesita ninguna: el workflow usa el permiso temporal de GitHub. Para subir, el usuario inicia sesión en la ventana
de GitHub que abre git. Los commits llevan el correo privado de GitHub (`…@users.noreply.github.com`), porque el repositorio es público. Si más adelante hace falta una, va a los
Secrets de GitHub o al administrador de credenciales de Windows, nunca a un archivo del repositorio.

## Después del MVP (DevSecOps)

Sumar de a uno, cuando haya algo publicado: aviso de dependencias vulnerables (Dependabot), búsqueda de secretos en cada
pull request, backup automático dentro del workflow y prueba periódica de restauración.
