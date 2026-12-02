// Pure timing rules for Speed run (no DOM, so they can be unit-tested).

export const speedLevel = (combo) => (combo >= 15 ? 4 : combo >= 10 ? 3 : combo >= 5 ? 2 : 1);
/** Player setting → how much time they get (slow = more time). */
const PACE = { slow: 1.4, normal: 1, fast: 0.8 };

/**
 * Seconds to answer: enough to read the word (and the meaning in words-only worlds),
 * a little less at higher speed levels, never under 70% of the reading time.
 */
export function questionSeconds({ word, clue, textMode, combo, pace = "normal" }) {
  const chars = word.length + (textMode ? clue.length : 0);
  const reading = 3.5 + chars * 0.08; // ≈ 12 characters per second for a 10-12 year old
  const speedUp = 1 - (speedLevel(combo) - 1) * 0.1; // 100%, 90%, 80%, 70%
  return Math.max(reading * 0.7, reading * speedUp) * (PACE[pace] || 1);
}
