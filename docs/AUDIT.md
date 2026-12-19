# Auditoría 3 — 18 de diciembre de 2026 (v1.5)

Revisión del proyecto completo tras probarlo en el móvil: estructura, contenido, calidad, dependencias y publicación.

## Resumen

El proyecto está bien organizado para su tamaño (unas 3.300 líneas de código, 38 mundos, 474 palabras, 383 preguntas de gramática y 306 frases). La lógica está separada de la interfaz, todo el contenido está en JSON, hay 321 pruebas unitarias, 7 pruebas de navegador con accesibilidad (axe) y CI en GitHub Actions. Lo que más pesa ahora no es el código sino **dónde vive la app** (hoy solo en un enlace de Claude que únicamente abre la cuenta de la madre) y **que una persona revise el contenido**.

## 1. Arreglado en esta versión

| #   | Problema                                                                                                                                                                                 | Solución                                                                                                                                                                                                                                                                          |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M1  | **Maze difícil de manejar en el móvil.** Un toque en el laberinto movía a Txinpi y peleaba con el deslizamiento; la cruceta quedaba debajo de la pantalla y la barra ocupaba dos líneas. | Cruceta grande justo debajo del laberinto en la que se puede **deslizar el pulgar** de una flecha a otra; deslizar sobre el laberinto con un gesto corto; los toques ya no mueven; todo cabe sin hacer scroll (probado a 360×640 y 390×664); vibración corta al girar en Android. |
| M2  | **"Listen" sin sonido en el móvil.** Si la voz de Claude fallaba o no arrancaba, el error se ignoraba en silencio.                                                                       | Si la voz de Claude falla o no empieza en 2,5 s, habla la voz del propio dispositivo (eligiendo una voz en inglés). Si tampoco suena, aparece un aviso: "No sound? Turn the volume up and check the silent switch". 5 pruebas nuevas.                                             |
| M3  | Los juegos podían abrirse con la página desplazada (sin ver Exit ni Pause).                                                                                                              | Cada juego empieza arriba.                                                                                                                                                                                                                                                        |
| O1  | Dos scripts de un solo uso (`content-additions.mjs`, `deep-worlds.mjs`) duplicaban contenido que ya está en los JSON.                                                                    | Borrados (quedan en el historial de git). La única fuente del contenido son los JSON.                                                                                                                                                                                             |
| O2  | El archivo de estilos del tema mezclaba tema, temas de Deep words, controles táctiles y avisos.                                                                                          | Lo táctil y el aviso pasan a `styles/09-touch.css`.                                                                                                                                                                                                                               |
| O3  | CI con Node 20, que dejó de tener soporte en abril de 2026.                                                                                                                              | Node 22 en CI y en `engines`.                                                                                                                                                                                                                                                     |
| O4  | Al publicar en la web, los buscadores podrían indexar la app.                                                                                                                            | Cabecera `X-Robots-Tag: noindex` en `vercel.json`.                                                                                                                                                                                                                                |

## 2. De dónde sale el contenido

- **No hay una base de datos externa.** Todo el contenido son ficheros JSON dentro del proyecto (`src/content/levels/a1…c2.json`, `tracks/everyday.json`, `tracks/deep.json`), escritos para la app por Claude.
- Los niveles se basan en el **Marco Común Europeo (MCER)**, el **English Vocabulary Profile** como referencia de qué palabras son de cada nivel, y los temas habituales de los libros de texto de cada curso (Open Up, Active Minds, etc.). Deep words parte de las fichas _On the Farm_ y _At Home_.
- Dibujos: **Twemoji** (CC BY 4.0). Iconos: **Phosphor** (MIT). Fuentes: Baloo 2 y Nunito (OFL). Todo va dentro de la app; no se descarga nada de fuera.
- **El progreso de los niños** (apodo, avatar, puntos, racha) se guarda en el propio dispositivo (`localStorage`). Dentro de Claude, además, en la cuenta de la madre. No hay servidor propio ni se envía nada a terceros.

## 3. Pendiente

| #   | Hallazgo                                                                                                                                                                                                                                                                                                                                                                           | Prioridad |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| D1  | **La app solo se abre con la cuenta de Claude de la madre.** Para que los niños jueguen en su móvil o tablet hay que publicarla en la web (Vercel). Ver sección 4.                                                                                                                                                                                                                 | **P0**    |
| D2  | Las confirmaciones (commits) llevan un autor genérico. Antes de subir a GitHub hay que poner el usuario y correo de GitHub de la dueña.                                                                                                                                                                                                                                            | P1        |
| C1  | **Nadie ha revisado el contenido a mano.** Las pruebas comprueban la forma (que no se repitan respuestas, que las pistas no den la solución…), no que todo sea correcto y natural. Algún distractor es una forma inventada (p. ej. _dos_ en lugar de _does_), lo que es aceptable como error típico pero conviene revisar. Recomendado: que una profesora o la madre repase A1–B1. | P1        |
| C2  | "My class" muestra los temas típicos del curso; falta meter las unidades del libro real de cada niño (con fotos del índice del libro).                                                                                                                                                                                                                                             | P1        |
| T1  | Fuera de Claude, el progreso vive solo en ese dispositivo: si un niño cambia de tablet, hay que pasar el código de familia (ya existe). Una sincronización real necesitaría un servidor con cuentas, que **no recomendamos** con menores por privacidad.                                                                                                                           | P2        |
| T2  | Vite 6 → 8 disponible. Sin vulnerabilidades en las dependencias de la app (`npm audit` = 0). Actualizar cuando haya tiempo, no es urgente.                                                                                                                                                                                                                                         | P2        |
| T3  | La voz del dispositivo depende de que el móvil tenga una voz en inglés instalada (casi todos la tienen). En el iPhone, el interruptor de silencio puede silenciar la voz.                                                                                                                                                                                                          | P2        |

## 3b. Juegos, niveles y contenido

**Contenido:** 38 mundos · 474 palabras · 383 preguntas de gramática · 306 frases. Revisadas a mano las de A1 y A2: correctas y adecuadas al nivel. Corregidos tres distractores que eran palabras inventadas (_dos_, _haves_, _reals_).

| #   | Hallazgo                                                                                                                                                                                                                                                                                                                                             | Prioridad |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| N1  | ~~**Pocos mundos para A1.**~~ **Hecho en 1.7:** Animals, Clothes, My body y My family. "My class" A1 tiene 4 mundos (My day, My town, Food, Christmas) y solo hay 1 mundo extra A1 (Weather). La niña tiene 5 mundos en sus misiones. Faltan temas típicos de 5º Primaria: animales, ropa, cuerpo, familia, casa, deportes.                          | **P1**    |
| N2  | ~~**A2 sin pasado.**~~ **Hecho en 1.7:** Last weekend (past simple), Animal records (comparativos) y Holiday plans (going to / will). Los 3 mundos A2 practican presente, _have got_ y adjetivos. Falta lo central de 1º–2º ESO: **past simple** (_was/were_, verbos regulares e irregulares), **comparativos y superlativos**, **going to / will**. | **P1**    |
| N3  | "Christmas" es de temporada: bien en diciembre, raro en mayo. Podría mostrarse solo de noviembre a enero.                                                                                                                                                                                                                                            | P2        |
| N4  | Los mundos de sentimientos usaban caras sueltas: _worried_, _nervous_ o _confused_ eran casi imposibles de distinguir. **Arreglado:** la cara siempre va con su situación y se elige la palabra, no la cara.                                                                                                                                         | hecho     |
| N5  | En Spelling, los signos (_Hurry up!_) salían como huecos. **Arreglado.**                                                                                                                                                                                                                                                                             | hecho     |

**Juegos:** cinco (Maze, Pairs, Spelling, Sentences, Speed run). Cubren vocabulario (reconocer, recordar, escribir) y gramática en frases. **No hay nada de comprensión de un texto** (leer o escuchar algo más largo que una frase), que es justo lo que piden los exámenes Cambridge A2/B1. Pairs es el que menos inglés enseña en niveles altos (es sobre todo memoria). **Hecho en 1.7:** _Story time_ (19 historias en los mundos A1–A2), _Word guess_ y _Crossword_ (sustituye a Pairs desde B1), y dictado en Spelling.

## 3c. Seguridad

Revisado: secretos en el código (ninguno), HTML sin escapar (todo dato de fuera pasa por `esc()` o el saneador), `eval` (no hay), recursos externos (ninguno: fuentes, dibujos e iconos van dentro), ataque con código de familia manipulado (bloqueado), dependencias (`npm audit --omit=dev` = 0; 4 avisos moderados solo en herramientas de build, no llegan a la app).

Añadido en esta versión: permisos mínimos para GitHub Actions (`contents: read`), Dependabot mensual, cabeceras `Strict-Transport-Security` y `Cross-Origin-Opener-Policy`, enlaces externos con `noreferrer`, y `SECURITY.md`. Repositorio en GitHub **privado**.

## 3d. Ejercicios frente a los exámenes Cambridge (dic 2026)

Exámenes que encajan: **A1 Movers** (niña, A1), **A2 Flyers** o **A2 Key for Schools** (niño, A2). Fuente: formatos oficiales en cambridgeenglish.org.

| Tarea del examen                                     | Dónde sale                         | En la app                                                                                                |
| ---------------------------------------------------- | ---------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Definición → palabra                                 | Movers R1, Flyers R1               | ✅ Maze, Spelling, Word guess, Crossword, Speed run                                                      |
| Elegir la respuesta en un diálogo                    | Movers R2, Flyers R2               | ❌ Falta (solo frases sueltas en Everyday phrases)                                                       |
| Huecos en un texto (caja de palabras o 3 opciones)   | Movers R3–R4, Flyers R3–R4, Key R4 | 🟡 Solo huecos en frases sueltas (Sentences)                                                             |
| Leer una historia y contestar                        | Movers R5, Flyers R5, Key R3       | 🟡 Story time, pero con opciones; el examen pide **escribir** 1–4 palabras                               |
| Hueco sin opciones (open cloze)                      | Flyers R6, Key R5                  | ❌ Falta                                                                                                 |
| Escribir una historia con 3 dibujos / un email corto | Flyers R7, Key W6–W7               | ❌ Falta                                                                                                 |
| Escuchar y elegir dibujo o respuesta                 | Movers/Flyers L4, Key L1, L3, L4   | 🟡 Solo palabras sueltas; Story time se puede leer, no es solo escucha                                   |
| Escuchar y escribir nombres deletreados y números    | Movers/Flyers L2, Key L2           | ❌ Falta                                                                                                 |
| Hablar (preguntas personales, describir dibujos)     | Speaking                           | ❌ Fuera a propósito (privacidad del micrófono); se puede preparar con tarjetas para hacer con un adulto |

Propuestas por prioridad: (1) Story time en modo **solo escucha** (dos veces, como en el examen); (2) juego de **diálogos** (elegir la respuesta); (3) **texto con huecos** usando las historias; (4) **open cloze** en Sentences desde A2; (5) dictado de **nombres deletreados y números**; (6) **escritura guiada** con contador de palabras y lista de comprobación para revisar con un adulto.

## 4. Publicación recomendada

**Vercel, plan gratuito (Hobby)**, que es para uso personal y no comercial, como este. La app es estática (no tiene servidor), así que encaja perfectamente.

- **Por qué:** los niños abren un enlace normal en su móvil o tablet, sin cuenta de Claude; se puede **instalar como app** en la pantalla de inicio y funciona sin internet.
- **Cómo, de forma profesional:** repositorio **privado** en GitHub → Vercel conectado al repositorio → cada cambio se publica solo, tras pasar las pruebas de CI.
- **Qué se necesita:** usuario de GitHub y correo para los commits, y una cuenta de Vercel (se puede crear con el mismo GitHub).
- **Privacidad:** la app no recoge datos; el enlace será público pero no aparecerá en buscadores (noindex). Una protección con contraseña en Vercel requiere el plan de pago.
- El enlace de Claude puede seguir existiendo como versión con la voz de Claude.

---

# Auditoría 2 — 2 de diciembre de 2026

Revisión completa de Txinparta English v1.0 (proyecto modular). Se ha combinado revisión manual del código con pruebas automáticas: **axe-core** (accesibilidad, 16 pantallas en modo claro y oscuro), un **intento de ataque** con un código de perfil manipulado, **contraste de color** de los 28 mundos, **análisis del contenido** (333 palabras, 143 preguntas de gramática, 112 frases) y tamaño del bundle.

Prioridades: **P0** = arreglar ya (seguridad o la app se rompe) · **P1** = importante · **P2** = mejora.

---

## 1. Seguridad y robustez

| #   | Hallazgo                                                                                                                                                                                                                                                                                                                                                                       | Prioridad |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------- |
| S1  | **Inyección de código (XSS) al importar un perfil.** Un código de perfil manipulado con `xp: "<img onerror=…>"` ejecuta JavaScript en la app (probado: cambia el título de la página). `importCode` solo limpia `nick`, `ava` y `level`; el resto de campos (`xp`, `best`, `stats`, `days`…) se pintan sin escapar. Un niño podría pegar un "código" recibido de otra persona. | **P0**    |
| S2  | **La app se rompe con datos antiguos o corruptos.** Un perfil sin `days` o con un nivel que ya no existe lanza un error y deja la pantalla en blanco. No hay versión del esquema de datos ni migraciones.                                                                                                                                                                      | **P0**    |
| S3  | **Sin pantalla de error.** Cualquier excepción deja la app en blanco, sin mensaje ni forma de recuperarse.                                                                                                                                                                                                                                                                     | P1        |
| S4  | Sincronización remota (Claude) "el último que escribe gana" sobre todo el documento: dos dispositivos a la vez se pisan el progreso.                                                                                                                                                                                                                                           | P2        |
| S5  | Al publicar en Vercel faltan cabeceras de seguridad (Content-Security-Policy, X-Frame-Options, Referrer-Policy).                                                                                                                                                                                                                                                               | P1        |

## 2. Privacidad (menores)

| #   | Hallazgo                                                                                                                                                                                                                                                                            | Prioridad |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| P1  | **Google Fonts se carga desde los servidores de Google**: cada visita envía la IP del niño a Google. En la UE hay sentencias que lo consideran una cesión de datos sin base legal. Solución: alojar las fuentes en el propio proyecto. Además evita que la app dependa de internet. | **P1**    |
| P2  | Correcto: no se guardan nombres, edades ni correos; no hay analítica ni publicidad. Mantenerlo así.                                                                                                                                                                                 | —         |
| P3  | Falta una página breve de privacidad / "para familias" antes de publicar la web.                                                                                                                                                                                                    | P1        |

## 3. Accesibilidad (axe-core)

| #   | Hallazgo                                                                                                                                                                                                                                                                                            | Prioridad |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| A1  | **Contraste insuficiente**: 16 de 28 mundos llevan texto blanco sobre colores claros (p. ej. _Free time_ #f08c00 → 2,5:1; mínimo recomendado 4,5:1). También los textos de color de los juegos y los marcadores (naranja sobre gris, 2,3–3,2:1). Afecta a niños con baja visión y a tablets al sol. | **P1**    |
| A2  | Sin estructura de página (`<main>`, `<header>`, un `<h1>` por pantalla en los juegos): 94 avisos "region" y 11 "landmark-one-main". Los lectores de pantalla no pueden navegar.                                                                                                                     | P1        |
| A3  | Al cambiar de pantalla el foco del teclado se pierde y no se anuncia el cambio.                                                                                                                                                                                                                     | P2        |
| A4  | `aria-label` no permitido en la caja de la frase (Sentences): necesita `role="group"`. Orden de títulos incorrecto en "Create your player".                                                                                                                                                         | P2        |
| A5  | El laberinto es un `<canvas>`: sin alternativa para lectores de pantalla (aceptable en un juego, pero las preguntas sí deben ser accesibles, y lo son).                                                                                                                                             | P2        |

## 4. Errores de funcionamiento

| #   | Hallazgo                                                                                                                                                                  | Prioridad               |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| B1  | **Speed run: el reloj sigue corriendo con las instrucciones abiertas** (botón "?"). El niño pierde tiempo y preguntas sin poder contestar.                                | **P0**                  |
| B2  | Pulsar "?" varias veces abre varias ventanas de instrucciones una encima de otra.                                                                                         | P2                      |
| B3  | Las **misiones** pueden mandar a un niño de A1 a mundos B1 (idioms, phrasal verbs) porque Everyday y Deep no se filtran por nivel. Lo mismo al revés: un C2 ve mundos A1. | **P1**                  |
| B4  | El primer commit de git tiene un autor provisional (`izaskun@users.noreply.github.com`); hay que poner tu identidad real de GitHub antes de subirlo.                      | **P0 (antes de subir)** |

## 5. Contenido y pedagogía

| #   | Hallazgo                                                                                                                                                                                                                                                         | Prioridad                   |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| C1  | **Poco contenido por mundo**: 5 preguntas de gramática y 4 frases en cada uno. En Sentences cada frase sale dos veces por partida; en pocos días los niños se aprenden las respuestas de memoria. Objetivo: ≥10 preguntas y ≥8 frases por mundo, y ≥12 palabras. | **P1**                      |
| C2  | Niveles altos con pocos mundos (C1 y C2 tienen 2; A1 tiene 4).                                                                                                                                                                                                   | P1                          |
| C3  | **Pistas que regalan la respuesta** (~10): _brush my teeth_ → "I clean my **teeth**…", _Christmas tree_ → "A green **tree**…", _chick_ → "A baby **chicken**", _fake news_ → "…real **news**".                                                                   | P1                          |
| C4  | Palabras repetidas en dos mundos (_worried_, _litter_, _ladder_): no es un error, pero conviene que sea intencionado.                                                                                                                                            | P2                          |
| C5  | **No se recuerda qué palabras falla cada niño.** Falta un repaso inteligente (repetición espaciada): volver a preguntar mañana lo que hoy se falló. Es lo que más mejora el aprendizaje real.                                                                    | **P1**                      |
| C6  | Al terminar una partida no se muestran "palabras para repasar".                                                                                                                                                                                                  | P1                          |
| C7  | No se practica **hablar** (el navegador y Claude permiten reconocimiento de voz) ni **leer/escuchar textos** más largos (historias cortas con preguntas).                                                                                                        | P2                          |
| C8  | La dificultad no se adapta: un niño que acierta todo sigue con lo mismo.                                                                                                                                                                                         | P2                          |
| C9  | "My class" sigue vacío: necesita el material real del colegio.                                                                                                                                                                                                   | P1 (bloqueado por material) |

## 6. Motivación (gamificación)

| #   | Hallazgo                                                                                                                                   | Prioridad |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------ | --------- |
| G1  | Perder la racha por un día malo desmotiva mucho a esta edad: añadir un **"protector de racha"** (1 por semana, ganado con puntos).         | P1        |
| G2  | Nada que desbloquear con los puntos: avatares, colores del laberinto, sombreros para Txinpi… A los 10-12 años personalizar engancha mucho. | P2        |
| G3  | Solo 7 medallas, y algunas muy lejanas. Faltan metas semanales ("5 días esta semana").                                                     | P2        |
| G4  | El reparto de puntos está desequilibrado: Speed run puede dar mucho más que los otros juegos.                                              | P2        |

## 7. Familias

| #   | Hallazgo                                                                                                                                          | Prioridad |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| F1  | El informe para padres solo muestra estrellas y partidas: falta **tiempo jugado**, **palabras falladas** y evolución semanal.                     | P1        |
| F2  | Cada dispositivo tiene sus propios perfiles; pasar de uno a otro requiere copiar un código largo. Se resolverá con backend (ver ARCHITECTURE.md). | P2        |

## 8. Código y calidad

| #   | Hallazgo                                                                                                                                                    | Prioridad |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| Q1  | Sin tests end-to-end en CI (los recorridos de navegador se han hecho a mano). Añadir `@playwright/test` con 4-5 recorridos clave.                           | P1        |
| Q2  | CSS en 7 capas que se pisan; fusionar por componente y definir los colores en variables con contraste ya comprobado.                                        | P1        |
| Q3  | Pantallas como plantillas de texto con estilos en línea; difícil de mantener si crece. Valorar Preact/Svelte cuando haya backend.                           | P2        |
| Q4  | Sin tipos: añadir JSDoc con `// @ts-check` (o TypeScript) para detectar errores al editar. Al menos un esquema JSON para validar el contenido en el editor. | P2        |
| Q5  | Sin PWA: no se instala en la tablet ni funciona sin conexión.                                                                                               | P1        |
| Q6  | Rendimiento correcto: 37 KB comprimidos de JS. El contenido va dentro del JS; si crece mucho, cargar cada nivel solo cuando se usa.                         | P2        |
| Q7  | Faltan CHANGELOG, versión visible en la app y guía para contribuir.                                                                                         | P2        |

---

## Estado

**Fase 1 y Fase 2 completadas** el 2 de diciembre de 2026 (salvo B4: falta tu identidad de GitHub). Verificado con 253 tests unitarios, 7 pruebas end-to-end, axe-core (0 errores en 16 pantallas, claro y oscuro), el ataque de S1 repetido (ya no se ejecuta) y recorridos completos en navegador de la versión web y la versión artefacto.

## Plan propuesto

**Fase 1 — antes de publicar (1 sesión):** S1, S2, B1, B4, S3, A1, P1 (fuentes locales), S5 (cabeceras), P3 (página de privacidad), B3 (misiones según nivel), C3 (pistas).

**Fase 2 — que aprendan más (2-3 sesiones):** C1/C2 (doblar el contenido), C5/C6 (repaso de palabras falladas), F1 (informe para familias), G1 (protector de racha), Q5 (PWA), Q1 (tests e2e), A2.

**Fase 3 — crecer:** "My class" con su libro, hablar y escuchar historias (C7), dificultad adaptativa, desbloqueables, backend con cuentas de adulto.
