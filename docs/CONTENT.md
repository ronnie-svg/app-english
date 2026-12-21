# Guía de contenido

Todo el vocabulario está en `src/content/` en ficheros JSON. No hace falta tocar código para añadir palabras o mundos. Al terminar, ejecuta `npm test`: los tests comprueban que no falta nada.

## Dónde está cada cosa

| Fichero                             | Qué contiene                                                  |
| ----------------------------------- | ------------------------------------------------------------- |
| `levels/a1.json` … `levels/c2.json` | Pestaña **School**: un fichero por nivel MCER, con sus mundos |
| `tracks/everyday.json`              | Pestaña **Everyday English**                                  |
| `tracks/deep.json`                  | Pestaña **Deep words**                                        |

## Forma de un mundo

```json
{
  "id": "p5food",
  "title": "Food",
  "description": "Food, some / any, how many / how much",
  "icon": "🍎",
  "color": "#2bb673",
  "cefr": "A1",
  "wordsOnly": false,
  "words": [{ "word": "apple", "clue": "A round red or green fruit.", "picture": "🍎" }],
  "grammar": [
    {
      "sentence": "There is ___ milk in the fridge.",
      "answer": "some",
      "distractors": ["any", "a"],
      "tip": "Positive sentence: some."
    }
  ],
  "sentences": ["There is some milk in the fridge."]
}
```

Reglas (los tests las comprueban):

- `id` único y que **no cambie nunca** (el progreso guardado lo usa).
- Mínimo **8 palabras**, sin repetir. Cada una con `clue` (definición sencilla, en inglés).
- `picture` (un emoji) obligatorio salvo si `wordsOnly` es `true`. Se dibuja con Twemoji: si usas un emoji nuevo, ejecuta `npm run icons`. Usa `wordsOnly` para palabras sin dibujo claro (idioms, phrasal verbs…): los juegos pasan a usar la definición.
- Mínimo **3 preguntas de gramática**: la frase lleva `___`, `answer` es la correcta y `distractors` las incorrectas (mínimo 2).
- Mínimo **3 frases** para el juego Sentences.
- `cefr` es opcional en los mundos de School (heredan el del nivel).

## Pestaña "My class" (libro del colegio)

"My class" es el apartado del curso de cada niño (internamente, el _track_ `school`). Ahora muestra los temas típicos de su nivel MCER (`levels/*.json`). Para meter su libro:

1. Crea `src/content/class/<libro>.json` (por ejemplo `open-up-5.json`) con la forma de un nivel: una lista `worlds`, un mundo por unidad del libro.
2. En `src/core/content.js`, impórtalo y haz que `trackWorlds(profile, "school")` devuelva los mundos del libro del niño (guarda en el perfil qué libro usa) y, si no tiene libro, los del nivel.
3. `npm run icons`, `npm test` y `npm run dev` para comprobarlo.

## Pestaña "Deep words": temas

Cada mundo de `tracks/deep.json` lleva un `topic`, y la lista `topics` fija el orden de los grupos en pantalla (People, Sport & free time, Our world, Animals & the farm). Para un tema nuevo, añádelo a `topics`.

## Cómo decidir el nivel (MCER) de un mundo

El nivel de un mundo es el de sus palabras **más difíciles**, no el de la media. Criterio orientativo (basado en el English Vocabulary Profile):

- **A1**: objetos y acciones de cada día, cosas que se pueden dibujar (_apple, bed, park_).
- **A2**: rutinas, lugares, profesiones, deportes, phrasal verbs muy comunes (_get up, put on_), expresiones de cortesía (_Excuse me, Good luck_).
- **B1**: emociones matizadas (_frustrated, relieved_), salud, cocina, naturaleza, phrasal verbs menos obvios.
- **B2**: idioms y expresiones hechas (_over the moon, raining cats and dogs, hold your horses_), vocabulario especializado (_udder, gaggle, spanner_).
- **C1–C2**: registro formal, conectores avanzados, idioms poco transparentes.

No metas idioms en mundos A1–A2. Las misiones nunca mandan a un niño a un mundo por encima de su nivel; esos mundos se ven en las pestañas con la etiqueta _challenge_.

## Historias (Story time)

Un mundo tiene el juego Story time si tiene `story`:

```json
"story": {
  "title": "A day at the zoo",
  "text": "Today Ana goes to the zoo with her class. …",
  "questions": [
    { "q": "Who does Ana go to the zoo with?", "answer": "her class", "options": ["her class", "her family", "her cat"] }
  ]
}
```

- Las preguntas se contestan **leyendo** el texto, no con conocimientos de fuera. La respuesta debe estar en `options` (el juego las mezcla).
- La dificultad sube con el nivel (lo comprueba `tests/newgames.test.js`):

| Nivel | Palabras | Preguntas                   | Opciones | Respuestas copiadas del texto            | Como en                         |
| ----- | -------- | --------------------------- | -------- | ---------------------------------------- | ------------------------------- |
| A1    | 50–90    | 3–4                         | 3        | se permite                               | Movers, lectura parte 5         |
| A2    | 95–145   | 5 (la última: "best title") | 3        | máximo 3; el resto con otras palabras    | Flyers parte 3 y 5, Key parte 3 |
| B1    | 140–230  | 5                           | 4        | máximo 1: hay que entender, no localizar | B1 Preliminary, lectura parte 5 |

- Si hay pregunta de título, el juego oculta el título de la historia.

## Qué juegos tiene cada mundo

Lo decide `gamesFor()` en `src/core/content.js`:

- Maze, Spelling, Sentences y Speed run: siempre.
- Story time: si el mundo tiene `story`.
- Word guess: si hay al menos 4 palabras sueltas de 3–8 letras (sin espacios ni signos).
- Crossword: desde B1, si hay al menos 6 palabras sueltas. Sustituye a Pairs.
- Pairs: hasta A2, o si no se puede hacer crucigrama.
- `withClue: true` (sentimientos, pasados, adjetivos): la imagen siempre va con su pista, porque sola sería ambigua.
