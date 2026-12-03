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

## Añadir el mundo "My class" (libro del colegio)

1. Crea `src/content/tracks/class.json` con la misma forma que `everyday.json` y una unidad por tema del libro.
2. En `src/core/content.js`, impórtalo y haz que `trackWorlds(profile, "class")` devuelva sus mundos (ahora devuelve `[]` y la app muestra "coming soon").
3. `npm test` y `npm run dev` para comprobarlo.

Si cada niño usa un libro distinto, lo natural es un fichero por libro (`class-open-up-5.json`, `class-active-minds-1.json`) y guardar en el perfil qué libro usa.
