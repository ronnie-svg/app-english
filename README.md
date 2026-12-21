# Txinparta English 🔥

Juegos para aprender inglés (niveles **A1 → C2** del MCER), pensados para niños y niñas de 10-12 años y más. Todo en inglés, con racha diaria, misiones, estrellas y medallas.

**Juegos:** Maze (comecocos), Pairs (A1–A2), Spelling (con dictado), Sentences, Speed run, Story time (leer o escuchar una historia y contestar), Word guess (tipo Wordle) y Crossword (B1 en adelante). Cada mundo ofrece los juegos que encajan con su nivel y su contenido (`gamesFor()` en `src/core/content.js`).
**Contenido:** mundos de _School_ por nivel, _Everyday English_, _Deep words_ y, próximamente, _My class_ (el libro de clase de cada niño).

## Empezar

Necesitas Node.js 20 o superior.

```bash
npm install        # instala dependencias
npm run dev        # abre la app en http://localhost:5173 con recarga automática
```

## Scripts

| Comando                           | Qué hace                                                                                          |
| --------------------------------- | ------------------------------------------------------------------------------------------------- |
| `npm run dev`                     | Servidor de desarrollo                                                                            |
| `npm run build`                   | Versión web en `dist/` (para Vercel, Netlify…)                                                    |
| `npm run build:artifact`          | Un solo `index.html` autocontenido en `dist-artifact/` (para publicarlo como artefacto de Claude) |
| `npm run preview`                 | Sirve `dist/` para probar la versión final                                                        |
| `npm test`                        | Tests (lógica de racha, misiones, estrellas y validación de todo el contenido)                    |
| `npm run lint` / `npm run format` | ESLint / Prettier                                                                                 |
| `npm run check`                   | lint + tests + build (lo mismo que la integración continua)                                       |

## Estructura

```
src/
  main.js                 Arranque de la app
  content/                CONTENIDO (JSON): niveles A1–C2 y pistas Everyday / Deep
  core/                   Lógica pura, sin interfaz (testeable)
    content.js            Carga y consulta del contenido
    catalog.js            Definición de los 5 juegos, avatares, velocidades
    progress.js           Racha, escudos, estrellas, misiones, medallas, rangos
    practice.js           Repaso de palabras falladas (repetición espaciada)
    schema.js             Validación y limpieza de todos los datos guardados o importados
    store.js              Datos guardados (localStorage + copia remota opcional)
    profileCode.js        Código para llevar un perfil a otro dispositivo
    utils.js              Utilidades
  services/               Audio, voz, efectos visuales y plataforma (Claude)
  ui/                     Componentes y pantallas (who, create, home, world, result)
  games/                  Un módulo por juego (+ maze/ con mapa, preguntas y dibujo)
  styles/                 CSS en orden de carga
tests/                    Vitest (unitarios) y tests/e2e (Playwright)
public/icons/             Iconos de la app instalable (PWA)
docs/                     Arquitectura y guía de contenido
.github/workflows/ci.yml  Integración continua (lint + tests + build)
```

Más detalle en [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Para añadir palabras o mundos: [docs/CONTENT.md](docs/CONTENT.md).

## Créditos

- Dibujos (avatares, mundos, palabras, medallas): [Twemoji](https://github.com/jdecked/twemoji) © Twitter, Inc. y colaboradores, licencia CC BY 4.0. Se copian a `src/assets/emoji` con `npm run icons`.
- Iconos de interfaz: [Phosphor Icons](https://phosphoricons.com), licencia MIT (`src/assets/ui`).
- Fuentes: Baloo 2, Nunito, Fredoka, Pacifico, Permanent Marker, Bungee y Press Start 2P (SIL Open Font License), vía Fontsource.

## Privacidad

Solo se guarda un **apodo**, un **dibujo** y el **progreso del juego**. No hay nombres reales, edades, correos ni cuentas. Los datos viven en el navegador (localStorage). Ver la sección de privacidad en la documentación de arquitectura antes de añadir cuentas o un servidor.
