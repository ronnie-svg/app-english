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
