// Per-game tracker: time played and which words the child got wrong.
// Each answer also updates the child's spaced-repetition record (core/practice.js).

import { me } from "../core/store.js";
import { noteAnswer } from "../core/practice.js";

export function createTracker(world) {
  const started = Date.now();
  const missed = new Map();
  return {
    /** @param {{word:string, src?:string}} w  @param {boolean} ok */
    answer(w, ok) {
      if (!w || !w.word) return;
      noteAnswer(me(), w.src || world.id, w.word, ok);
      if (!ok) missed.set(w.word, w);
    },
    result() {
      return { seconds: (Date.now() - started) / 1000, missed: [...missed.values()] };
    },
  };
}
