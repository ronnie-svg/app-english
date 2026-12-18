// Word guess rules (pure, tested): colour each letter of a guess like Wordle.
// "ok" = right letter, right place · "near" = in the word, another place · "no" = not in the word.
// Repeated letters are only marked as many times as they appear in the answer.

/** @returns {("ok"|"near"|"no")[]} */
export function scoreGuess(guess, answer) {
  const g = guess.toLowerCase();
  const a = answer.toLowerCase();
  const result = Array(g.length).fill("no");
  const left = {};
  for (let i = 0; i < a.length; i++) {
    if (g[i] === a[i]) result[i] = "ok";
    else left[a[i]] = (left[a[i]] || 0) + 1;
  }
  for (let i = 0; i < g.length; i++) {
    if (result[i] === "ok") continue;
    if (left[g[i]] > 0) {
      result[i] = "near";
      left[g[i]]--;
    }
  }
  return result;
}

/** Best colour seen so far for each letter, for the on-screen keyboard. */
export function keyColours(rows) {
  const rank = { no: 1, near: 2, ok: 3 };
  const keys = {};
  for (const { guess, marks } of rows)
    [...guess.toLowerCase()].forEach((ch, i) => {
      if (!keys[ch] || rank[marks[i]] > rank[keys[ch]]) keys[ch] = marks[i];
    });
  return keys;
}

export const MAX_TRIES = 6;

/** Points for a word found on try n (1–6). */
export const guessPoints = (n) => Math.max(5, 35 - n * 5);
