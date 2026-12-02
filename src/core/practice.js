// Spaced repetition (Leitner boxes) for words a child got wrong.
// A missed word goes back to box 0 and comes back tomorrow; each later right answer
// moves it up a box and spaces the next review further apart. Box 5 = learned.

import { addDays, ymd, shuffle } from "./utils.js";
import { worldById } from "./content.js";

export const REVIEW_ID = "review";
export const INTERVALS = [1, 2, 4, 7, 14, 30]; // days until next review, per box
export const LEARNED_BOX = 3;

export const wordKey = (worldId, word) => `${worldId}|${word}`;

/** Find the word object for a stored key, or null if the content changed. */
export function lookup(key) {
  const [worldId, word] = key.split("|");
  const w = worldById(worldId);
  const found = w && w.words.find((x) => x.word === word);
  return found ? { ...found, src: worldId, srcWorld: w } : null;
}

/** Record one answer about a word. */
export function noteAnswer(p, worldId, word, ok, today = ymd()) {
  p.words = p.words || {};
  const key = wordKey(worldId, word);
  const e = (p.words[key] = p.words[key] || { box: 0, due: "", wrong: 0, right: 0, last: "" });
  const day = new Date(today + "T12:00");
  if (ok) {
    e.right++;
    if (e.wrong > 0) {
      e.box = Math.min(INTERVALS.length - 1, e.box + 1);
      e.due = addDays(INTERVALS[e.box], day);
    }
  } else {
    e.wrong++;
    e.box = 0;
    e.due = addDays(INTERVALS[0], day);
  }
  e.last = today;
}

/** Words the child has missed and that are due for review today. */
export function dueWords(p, today = ymd()) {
  return Object.entries(p.words || {})
    .filter(([, e]) => e.wrong > 0 && e.box < INTERVALS.length - 1 && e.due && e.due <= today)
    .sort(([, a], [, b]) => a.box - b.box || a.due.localeCompare(b.due))
    .map(([k]) => lookup(k))
    .filter(Boolean);
}

/** Most-missed words (for the family report). */
export function hardestWords(p, n = 8) {
  return Object.entries(p.words || {})
    .filter(([, e]) => e.wrong > 0)
    .sort(([, a], [, b]) => b.wrong - b.right / 2 - (a.wrong - a.right / 2))
    .slice(0, n)
    .map(([k, e]) => ({ ...lookup(k), ...e }))
    .filter((x) => x.word);
}

export const learnedCount = (p) =>
  Object.values(p.words || {}).filter((e) => e.wrong > 0 && e.box >= LEARNED_BOX).length;

/**
 * A temporary world made of the child's due words, so every game can be used to review.
 * Padded with other words from the same worlds so the games have enough options.
 */
export function makeReviewWorld(p, today = ymd()) {
  const due = dueWords(p, today).slice(0, 12);
  if (!due.length) return null;
  const sources = [...new Map(due.map((d) => [d.src, d.srcWorld])).values()];
  const pool = shuffle(sources.flatMap((w) => w.words.map((x) => ({ ...x, src: w.id }))));
  const words = due.map(({ srcWorld: _s, ...rest }) => rest);
  for (const x of pool) {
    if (words.length >= 12) break;
    if (!words.some((y) => y.word === x.word)) words.push(x);
  }
  return {
    id: REVIEW_ID,
    title: "Review",
    description: "Words you found difficult. Practise them again!",
    icon: "🔁",
    color: "#3d5a80",
    cefr: "",
    wordsOnly: words.some((x) => !x.picture),
    words,
    grammar: sources.flatMap((w) => w.grammar),
    sentences: sources.flatMap((w) => w.sentences),
    dueCount: due.length,
  };
}
