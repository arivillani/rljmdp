# Despliegue

Producción prevista: GitHub Pages, con `.github/workflows/pages.yml`. **Todavía no hay repositorio remoto**: nada se publica.

Cuidado: con ese workflow, un push a `main` corre los tests y, si pasan, publica. Por eso un push a `main` cuenta como despliegue.

## Antes de cada despliegue

1. `npm test` en verde y el recibo de la tarea cerrado.
2. Preguntar al usuario, una sola vez y todo junto: ¿desplegamos?, ¿con backup?, ¿hay que guardar alguna credencial?
3. Si quiere backup, lo hace el agente, sin pasos manuales:
   - etiqueta `prod-AAAAMMDD-HHMM` en el commit que se publica;
   - copia comprimida de `_site/` con su SHA-256, fuera del repositorio;
   - comprobar que la copia se puede descomprimir y que coincide.
4. Después de publicar, abrir el sitio y confirmar que es la versión nueva.

## Volver atrás

Publicar otra vez la última etiqueta `prod-*` buena. Si la etiqueta no alcanza, usar la copia comprimida.

## Credenciales

GitHub Pages no necesita ninguna: el workflow usa el permiso temporal de GitHub. Si más adelante hace falta una, va a los
Secrets de GitHub o al administrador de credenciales de Windows, nunca a un archivo del repositorio.

## Después del MVP (DevSecOps)

Sumar de a uno, cuando haya algo publicado: aviso de dependencias vulnerables (Dependabot), búsqueda de secretos en cada
pull request, backup automático dentro del workflow y prueba periódica de restauración.
