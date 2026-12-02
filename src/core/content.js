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

/** School levels keyed by id (p5, e1, b1…), in CEFR order. */
export const LEVELS = Object.fromEntries(
  [a1, a2, b1, b2, c1, c2].sort((x, y) => x.order - y.order).map((l) => [l.id, l]),
);
export const DEFAULT_LEVEL = a1.id;

export const EVERYDAY = everyday.worlds;
export const DEEP = deep.worlds;

/** Tabs on the home screen. "class" is reserved for the child's own school book. */
export const TRACKS = [
  { id: "school", title: "School", icon: "🎒" },
  { id: "every", title: everyday.title, icon: everyday.icon },
  { id: "deep", title: deep.title, icon: deep.icon },
  { id: "class", title: "My class", icon: "📚" },
];

export const TRACK_INTRO = {
  every: "Real English for real life: home, feelings, weather and phrases people use every day.",
  deep: "Go deeper: less common words, animal families, phrasal verbs and idioms.",
};

const ALL_WORLDS = [...Object.values(LEVELS).flatMap((l) => l.worlds), ...EVERYDAY, ...DEEP];

export const levelOf = (profile) => LEVELS[profile.level] || LEVELS[DEFAULT_LEVEL];

/** Worlds shown in a tab for this player. */
export function trackWorlds(profile, trackId) {
  if (trackId === "every") return EVERYDAY;
  if (trackId === "deep") return DEEP;
  if (trackId === "class") return [];
  return levelOf(profile).worlds;
}

/** Every world this player can play (their school level + extra tracks). */
export const playableWorlds = (profile) => [...levelOf(profile).worlds, ...EVERYDAY, ...DEEP];

export const worldById = (id) => ALL_WORLDS.find((w) => w.id === id);
export const allWorlds = () => ALL_WORLDS;

/** CEFR level of a world: its own tag, or the level it belongs to. */
export const cefrOf = (world) =>
  world.cefr || (Object.values(LEVELS).find((l) => l.worlds.includes(world)) || {}).cefr || "";

/** Options for a grammar question; the first option is the right one. */
export const grammarOptions = (g) => [g.answer, ...g.distractors];
