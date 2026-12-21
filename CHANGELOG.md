# Changelog

## 1.9.1 — 2026-12-21 (estilo de letra del nombre y más colores)

- Cada jugador puede elegir cómo se ven las letras de su apodo: Classic, Bubbly, Fancy, Marker, Block o Pixel. Las fuentes van dentro de la app (sin internet) y tienen licencia libre (OFL).
- 16 combinaciones de colores para la app (nuevas: Sky, Mint, Candy, Gold, Grape, Galaxy, Reef, Jungle, Cherry y Storm), con una prueba que comprueba que todas se leen bien.
- 8 colores claros (Peach, Lilac, Pistachio, Lemon, Cloud, Blossom, Pearl y Sand): cabecera pálida con texto oscuro, también en modo oscuro.

## 1.9.0 — 2026-12-21 (personalización)

- **Imagen propia** como avatar: se recorta a 160×160 y se guarda solo eso (sin el archivo original ni sus datos, como la ubicación). Nunca va en los códigos de familia. Aviso para usar un dibujo y no una foto de la cara.
- **Colores de la app** por jugador: Sea, Forest, Sunset, Berry, Night y Lava (cabecera, acentos y detalles; contraste comprobado).
- **Letra más grande** opcional.
- La pantalla de elegir jugador usa siempre los colores por defecto.

## 1.8.0 — 2026-12-21 (perfil y Story time por niveles)

- **Editar el jugador:** botón ✏️ junto al nombre y en Settings. Se puede cambiar el dibujo (ahora 24), el color de fondo, el apodo y el nivel sin perder puntos ni racha.
- **Story time sube de dificultad con el nivel:** A2 con historias más largas (≈110 palabras), 5 preguntas con las respuestas dichas de otra forma y una de "mejor título"; nuevas historias B1 (≈150 palabras, 4 opciones, hay que entender, no copiar).
- Las pantallas de inicio y de edición empiezan siempre arriba.

## 1.7.1 — 2026-12-19 (sonido)

- El sonido se activa con el primer toque y, en iPhone (Safari 17+), suena aunque el interruptor de silencio esté puesto.
- Ajustes: control de **volumen** y botón **Test sound**, que dice qué voz funciona (Claude, la del dispositivo o ninguna).
- Auditoría de ejercicios frente a los exámenes Cambridge en `docs/AUDIT.md`.

## 1.7.0 — 2026-12-18 (juegos nuevos y más contenido)

- **Story time:** leer o escuchar una historia corta y contestar preguntas. 19 historias en los mundos A1–A2.
- **Word guess:** adivinar la palabra en seis intentos (tipo Wordle) con una pista en inglés y teclado en pantalla.
- **Crossword:** crucigrama con las definiciones como pistas. Sustituye a Pairs desde B1.
- **Spelling:** las tres últimas palabras son un dictado.
- **A1:** mundos nuevos Animals, Clothes, My body y My family.
- **A2:** Last weekend (past simple), Animal records (comparativos y superlativos) y Holiday plans (going to / will).
- Cada mundo ofrece los juegos que encajan con su nivel; estrellas, misiones e informe para familias se adaptan.

## 1.6.0 — 2026-12-18 (sentimientos y seguridad)

- **Sentimientos:** las caras ya no van solas; siempre aparecen con su situación (_You feel like this before a difficult exam_) y se elige la palabra. En Maze, Pairs y Speed run.
- Spelling muestra los signos (_Hurry up!_) en vez de huecos.
- Corregidos tres distractores inventados en A1–A2.
- Seguridad: permisos mínimos en CI, Dependabot, más cabeceras en Vercel, `SECURITY.md`.
- Auditoría de juegos, niveles y seguridad en `docs/AUDIT.md`.

## 1.5.0 — 2026-12-18 (móvil)

- **Maze en el móvil:** cruceta grande bajo el laberinto (se puede deslizar el pulgar entre flechas), deslizar sobre el laberinto, los toques ya no mueven por error, todo cabe en la pantalla sin scroll y barra de juego en una línea.
- **Listen en el móvil:** si la voz de Claude falla o no arranca, habla la voz del dispositivo en inglés; si no se oye nada, aviso para subir el volumen o quitar el modo silencio.
- Los juegos empiezan siempre arriba de la pantalla.
- Orden: borrados los scripts de un solo uso, estilos táctiles en `09-touch.css`, Node 22, `noindex` para la web.
- Auditoría 3 en `docs/AUDIT.md`.

## 1.4.0 — 2026-12-03 (temas y niveles)

- **Deep words** con 8 mundos nuevos agrupados por temas: _People_ (feelings, health, jobs), _Sport & free time_ (sport, cooking, music & arts), _Our world_ (nature, space) y _Animals & the farm_.
- **School** y **My class** son ahora una sola pestaña, _My class_: el curso del niño, preparada para meter su libro.
- Revisión de niveles MCER: _Feelings in depth_, _Baby animals_ y _Tools_ pasan a B1; _Animal body_, _Animal groups_ e _Idioms_ a B2; _Around the house_ a A2.
- Fuera los idioms y expresiones B1–B2 de los mundos A1–A2 (_Weather_, _Everyday phrases_, _Music & arts_).
- Las misiones y sugerencias ya no mandan a mundos por encima del nivel del niño; esos se ven con la etiqueta _challenge_.
- Guía para decidir niveles en `docs/CONTENT.md`.

## 1.3.0 — 2026-12-03 (nuevo diseño)

- Paleta **Itsasoa** (mar Cantábrico): cabecera azul marino, montes verde azulado, fondos espuma, acentos coral y arena. Nuevos colores para los 30 mundos y los 5 juegos, todos con contraste AA.
- Dibujos con **Twemoji** (CC BY 4.0): avatares, mundos, palabras y medallas se ven iguales en todos los dispositivos y van incluidos en la app (`npm run icons`).
- Iconos de interfaz **Phosphor** (MIT) para juegos, pestañas, racha, escudo, repaso, audio, pausa y ayuda.
- Créditos en la pantalla _For families_ y en el README.
- Corregido: las pantallas de juego quedaban pegadas al borde en el móvil; "1 try" en singular.

## 1.2.1 — 2026-12-02

- Corregido: al hacer scroll dentro de Claude aparecía la pantalla "Oops!" por un aviso inofensivo del navegador (`ResizeObserver loop…`). Ahora la pantalla de error solo aparece con errores reales de la app.

## 1.2.0 — 2026-12-02 (Fase 2 de la auditoría)

### Aprender más

- Contenido duplicado: 30 mundos, 369 palabras, 303 preguntas de gramática y 238 frases. Mundos nuevos: _Science & the future_ (C1) y _Formal & informal_ (C2).
- Repaso inteligente: cada palabra fallada vuelve a los 1, 2, 4, 7, 14 y 30 días (cajas de Leitner). Tarjeta _Review time!_ en el inicio con los 5 juegos.
- Al terminar cada partida, lista _Words to practise_ con definición y audio.
- Sentences usa 6 frases distintas por partida.

### Speed run

- Tiempo por pregunta según lo que hay que leer (4 s con dibujo, hasta ~9 s con definiciones largas); acelera cada 5 aciertos y nunca por debajo del 70 %. Un fallo resta 2 s. La opción _Game speed_ de Settings también le afecta. Las estrellas premian acertar.

### Motivación y familias

- Escudos de racha 🛡️ (máx. 2), ganados al completar las 3 misiones del día: salvan la racha si se falla un día.
- Medalla nueva _Word wizard_.
- Informe para familias: minutos por día (gráfica de 7 días), días jugados, palabras aprendidas y palabras más difíciles.

### Técnica

- PWA: se instala en la tablet o el móvil y funciona sin conexión.
- Pruebas end-to-end con Playwright y axe-core en GitHub Actions.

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
