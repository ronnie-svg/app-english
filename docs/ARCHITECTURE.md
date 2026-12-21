# Arquitectura

## 1. Auditoría de la versión anterior

La primera versión era **un único `index.html` de 815 líneas** (≈120 KB) publicado como artefacto de Claude.

| Problema                                                                         | Riesgo                                                              |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Contenido, lógica, pantallas, juegos y estilos mezclados en un archivo           | Cualquier cambio podía romper otra parte; imposible revisar cambios |
| Estado global compartido (`S`, `cur`, `G`, `T`) modificado desde cualquier sitio | Errores difíciles de seguir                                         |
| Vocabulario escrito como arrays sin nombre (`w[0]`, `w[1]`, `g[1][0]`)           | Fácil equivocarse al editar contenido                               |
| Lógica de racha/misiones mezclada con el HTML de resultados                      | No se podía testear                                                 |
| CSS acumulado en 7 capas sucesivas                                               | Reglas que se pisan entre sí                                        |
| Sin tests, sin linter, sin control de versiones                                  | Regresiones invisibles                                              |
| Dependencia de `window.claude` (voz y base de datos) sin aislar                  | La app solo funcionaba bien dentro de Claude                        |

## 2. Arquitectura actual (esta versión)

**Stack:** HTML + CSS + JavaScript (módulos ES), empaquetado con **Vite**. Sin framework: la app es pequeña y así es fácil de entender y aprender.

```
             ┌──────────────── ui/screens ────────────────┐
             │ who · create · home · world · result        │
             └───────┬──────────────────────┬─────────────┘
                     │                      │
               games/registry ──► games/{maze,pairs,spelling,sentences,speedrun}
                     │                      │
        ┌────────────┴──────────┐   ┌───────┴────────┐
        │ core (lógica pura)    │   │ services        │
        │ content · progress ·  │   │ audio · speech ·│
        │ catalog · store       │   │ fx · platform   │
        └────────────┬──────────┘   └───────┬────────┘
                     │                      │
             content/*.json          localStorage / Claude (opcional)
```

Reglas de dependencias:

- `core/` no toca el DOM → se testea con Vitest.
- `content/` es solo datos (JSON) → lo puede editar alguien que no programa.
- `services/platform.js` es el **único** sitio que conoce Claude. Fuera de Claude la app usa la voz del navegador y localStorage.
- Los ids de juegos (`maze`, `mem`, `spell`, `sent`, `rush`) y de mundos están guardados en el progreso: no se renombran.

**Dos salidas desde el mismo código:**

- `npm run build` → web normal (`dist/`) para Vercel/Netlify/GitHub Pages.
- `npm run build:artifact` → un único HTML (`dist-artifact/`) para seguir publicándolo como artefacto de Claude.

**Calidad:** ESLint + Prettier, 187 tests (racha, misiones, estrellas, rangos, preguntas del laberinto y validación de todos los mundos), y CI en GitHub Actions (lint + tests + build en cada push).

### Datos del jugador

Todo pasa por `core/schema.js` (versión 3): los datos guardados, la copia remota y los códigos importados se limpian campo a campo. Por cada palabra respondida se guarda una caja de Leitner (`core/practice.js`); los juegos lo registran con `games/tracker.js`, que también mide el tiempo jugado.

### Iconos y tema

`src/ui/icons.js` dibuja los emoji del contenido con Twemoji (`emo()`) y los iconos de interfaz con Phosphor (`ui()`). Los SVG se copian a `src/assets` con `npm run icons` y un test comprueba que no falte ninguno. El tema de color activo es _Itsasoa_ (`styles/08-itsasoa.css`).

### PWA

La versión web incluye manifest y service worker (`vite-plugin-pwa`): se puede instalar y funciona sin conexión. La versión artefacto no lo necesita.

### Dependencias

`npm audit` avisa de vulnerabilidades moderadas en dependencias de desarrollo (cadena de `workbox-build`). Solo se usan al construir la app y no llegan al navegador. Revisar al actualizar `vite-plugin-pwa`.

### Deuda técnica conocida

- CSS en capas (`styles/00-…` a `06-…`): conviene fusionarlo por componente.
- Las pantallas generan HTML con plantillas de texto. Si la app crece mucho, migrar a un framework ligero (Preact/Svelte) o a Web Components.
- Textos de la interfaz en el código: si algún día se quiere la interfaz en euskera/castellano, extraerlos a un fichero de traducciones.

## 3. Decisiones pendientes: despliegue y datos

### Opción A — Web estática (recomendada para empezar)

**GitHub** (código) + **Vercel** (o Netlify / GitHub Pages) para publicar.

- Cada push a `main` → CI pasa → Vercel publica automáticamente. Cada pull request tiene su URL de prueba.
- Coste 0 €. Dominio propio opcional (p. ej. `txinparta.eus` o `english.txinparta.com`).
- Los datos siguen en el navegador de cada dispositivo. Para cambiar de dispositivo se usa el **código de perfil** (ya existe).
- Se puede hacer **PWA** (instalable en la tablet, funciona sin internet) añadiendo un manifest y un service worker.

### Opción B — Web + backend para guardar progreso en la nube

Necesario si se quiere que el progreso siga al niño entre dispositivos sin copiar códigos, o un panel para padres/profesores.

- **Supabase** (Postgres + autenticación) o **Firebase**. Ambos con plan gratuito.
- Modelo recomendado: **la cuenta es del adulto** (padre/madre/profesor), y dentro hay perfiles de niños con apodo. El niño entra con un código o PIN de familia, sin email.
- Solo cambia `core/store.js` y `services/platform.js`: el resto de la app no se toca.

### Privacidad (menores)

En España, por debajo de **14 años** el tratamiento de datos personales necesita el consentimiento de madre/padre/tutor (LOPDGDD, art. 7, y RGPD art. 8). Por eso:

- Seguir **sin datos personales**: apodo inventado, avatar, progreso.
- Si se añade backend: cuenta del adulto, consentimiento explícito, política de privacidad, servidores en la UE, opción de borrar todo, y nada de analítica de terceros ni publicidad.

### Recomendación

1. Ahora: **GitHub + Vercel** (Opción A), con PWA.
2. Cuando haya más familias o una clase: **Supabase** con cuentas de adultos (Opción B).

## Personalización del jugador

- `profile.photo` (opcional): imagen propia, convertida en `ui/skin.js#pictureFromFile` a un JPEG de 160×160. El saneador (`core/schema.js#isPhoto`) solo acepta `data:image/(jpeg|png|webp);base64,…` de menos de 80 KB. No se incluye en los códigos TX1.
- `profile.skin` (uno de `SKINS` en `core/catalog.js`) y `profile.bigText`: `ui/skin.js#applySkin` los aplica con variables CSS (`--band`, `--tom`, `--sand`) y `data-text="big"` en `<html>`.
