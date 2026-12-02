# Changelog

## 1.1.0 — 2026-12-02 (Fase 1 de la auditoría)

### Seguridad y robustez

- Los perfiles importados y los datos guardados se validan y limpian (`core/schema.js`). Corrige una inyección de código mediante códigos de perfil manipulados.
- Datos antiguos o dañados se reparan en lugar de romper la app. Versión de esquema 3.
- Pantalla de error amable en lugar de pantalla en blanco.
- Cabeceras de seguridad para Vercel (CSP, X-Frame-Options, Referrer-Policy, Permissions-Policy).

### Privacidad

- Fuentes incluidas en la app: ya no se contacta con Google Fonts.
- Nueva pantalla "For families" con la información de privacidad.

### Accesibilidad

- Contraste AA en todos los mundos, juegos y botones; script `check:contrast` en CI.
- Estructura de página (`<main>`, `<h1>`), títulos en orden y ARIA corregido. axe-core: 0 errores.

### Juegos y contenido

- Speed run: el reloj se para mientras se leen las instrucciones. Solo se abre una ventana de instrucciones a la vez; el laberinto se reanuda solo al cerrarla.
- Misiones y sugerencias adaptadas al nivel; etiquetas _challenge_ y _review_ en los mundos extra.
- 14 pistas que revelaban la respuesta, reescritas.

### Calidad

- 224 tests (antes 187): esquema y ataques, códigos de perfil, misiones por nivel, pistas.

## 1.0.0 — 2026-12-02

- Proyecto modular con Vite a partir de la versión de un solo archivo.
