// Loads the learning content (JSON) and answers questions about it.
// To add or change words, edit the JSON files in src/content — see docs/CONTENT.md.

import a1 from "../content/levels/a1.json";
import a2 from "../content/levels/a2.json";
import b1 from "../content/levels/b1.json";
import b2 from "../content/levels/b2.json";
import c1 from "../content/levels/c1.json";
import c2 from "../content/levels/c2.json";
import everyday from "../content/tracks/everyday.json";
import deep from "../content/tracks/deep.json";
import { GAMES } from "./catalog.js";

/** School levels keyed by id (p5, e1, b1…), in CEFR order. */
export const LEVELS = Object.fromEntries(
  [a1, a2, b1, b2, c1, c2].sort((x, y) => x.order - y.order).map((l) => [l.id, l]),
);
export const DEFAULT_LEVEL = a1.id;

export const EVERYDAY = everyday.worlds;
export const DEEP = deep.worlds;

/** Tabs on the home screen. "class" is reserved for the child's own school book. */
// "school" is the "My class" tab: the child's school year. Today it shows the topics usually
// taught at their CEFR level; when we add their English book, its units go here (docs/CONTENT.md).
export const TRACKS = [
  { id: "school", title: "My class", icon: "book-open-text" },
  { id: "every", title: everyday.title, icon: "chats-circle" },
  { id: "deep", title: deep.title, icon: "magnifying-glass" },
];
export const DEEP_TOPICS = deep.topics || [];

export const TRACK_INTRO = {
  every: "Real English for real life: home, feelings, weather and phrases people use every day.",
  deep: "Go deeper: feelings, health, jobs, sport, cooking, the arts, nature, space and the farm.",
};

const ALL_WORLDS = [...Object.values(LEVELS).flatMap((l) => l.worlds), ...EVERYDAY, ...DEEP];

export const levelOf = (profile) => LEVELS[profile.level] || LEVELS[DEFAULT_LEVEL];

/** Worlds shown in a tab for this player. */
export function trackWorlds(profile, trackId) {
  if (trackId === "every") return EVERYDAY;
  if (trackId === "deep") return DEEP;
  return levelOf(profile).worlds;
}

const CEFR_ORDER = ["A1", "A2", "B1", "B2", "C1", "C2"];
const rankOf = (cefr) => CEFR_ORDER.indexOf(cefr);

/** How many CEFR levels a world is above (+) or below (−) the player. */
export const levelGap = (profile, world) => rankOf(cefrOf(world)) - rankOf(levelOf(profile).cefr);

/**
 * True if an extra world fits the player: never above their level, and not far below.
 * Harder worlds are still visible in the tabs (tagged "challenge"), but missions and
 * suggestions only use worlds at the child's level.
 */
export const fitsLevel = (profile, world) => {
  const mine = rankOf(levelOf(profile).cefr);
  const its = rankOf(world.cefr);
  return its <= mine && its >= mine - 2;
};

/** Worlds used for missions and suggestions: their school level + extra worlds that fit them. */
export const playableWorlds = (profile) => [
  ...levelOf(profile).worlds,
  ...[...EVERYDAY, ...DEEP].filter((w) => fitsLevel(profile, w)),
];

export const worldById = (id) => ALL_WORLDS.find((w) => w.id === id);
export const allWorlds = () => ALL_WORLDS;

/** CEFR level of a world: its own tag, or the level it belongs to. */
/** Single words (letters only) of a world, for Word guess and Crossword. */
export const singleWords = (world, min = 3, max = 10) =>
  world.words.filter((w) => new RegExp(`^[A-Za-z]{${min},${max}}$`).test(w.word));

/**
 * The games a world offers:
 * - Maze, Spelling, Sentences and Speed run everywhere;
 * - Story time where the world has a story;
 * - Word guess where there are at least 4 single words of 3–8 letters;
 * - Crossword from B1 (it replaces Pairs, which is mostly memory); Pairs up to A2,
 *   or when a world has too few single words for a crossword.
 */
export function gamesFor(world) {
  const advanced = ["B1", "B2", "C1", "C2"].includes(cefrOf(world));
  const cross = advanced && singleWords(world).length >= 6;
  return GAMES.filter((g) => {
    if (g.id === "mem") return !cross;
    if (g.id === "cross") return cross;
    if (g.id === "story") return !!world.story;
    if (g.id === "guess") return singleWords(world, 3, 8).length >= 4;
    return true;
  });
}

export const cefrOf = (world) =>
  world.cefr || (Object.values(LEVELS).find((l) => l.worlds.includes(world)) || {}).cefr || "";

/** Options for a grammar question; the first option is the right one. */
export const grammarOptions = (g) => [g.answer, ...g.distractors];
