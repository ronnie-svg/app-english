# Seguridad

Txinparta English es una web estática para niños: no tiene servidor, cuentas, base de datos, analítica ni publicidad.

- **Datos:** solo apodo, avatar y progreso, guardados en el dispositivo (`localStorage`). Dentro de Claude, además, en la cuenta de la persona dueña del artefacto. Nunca nombres reales, edades ni correos.
- **Protecciones:** todo texto que viene de fuera (apodo, códigos de familia) se limpia y se escapa (`src/core/schema.js`, `esc()`); cabeceras de seguridad y Content-Security-Policy estricta en `vercel.json`; la web no se indexa en buscadores.
- **Dependencias:** Dependabot revisa cada mes; `npm audit --omit=dev` debe dar 0. Los avisos de `npm audit` en dependencias de desarrollo (herramientas de build) no llegan a la app publicada.
- **Avisar de un problema:** abre una incidencia privada en el repositorio (Security → Report a vulnerability) o escribe a la dueña del repositorio.
