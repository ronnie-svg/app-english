// Game rules for progress: streaks, stars, daily missions, badges and player levels.
// Pure logic (no DOM) so it can be unit-tested. Functions mutate the profile they get;
// the caller decides when to save().

import { ymd, addDays } from "./utils.js";
import { allWorlds, gamesFor, levelOf, playableWorlds } from "./content.js";

export const MISSIONS_VERSION = 3; // 3: new games (Story time, Word guess, Crossword)

/** A new, empty profile. */
export const newProfile = ({ id, nick, ava, level }) => ({
  id,
  nick,
  ava,
  level,
  xp: 0,
  streak: 0,
  best: 0,
  last: "",
  days: [],
  done: {},
  words: {},
  time: {},
  shields: 0,
  frozen: [],
});

export const MAX_SHIELDS = 2;

const dayBefore = (today, n) => addDays(-n, new Date(today + "T12:00"));

/**
 * Streak shown today: it survives if the child played today or yesterday,
 * or missed just one day and has a streak shield to use.
 */
export const liveStreak = (p, today = ymd()) =>
  p.last === today || p.last === dayBefore(today, 1) || (p.last === dayBefore(today, 2) && p.shields > 0)
    ? p.streak
    : 0;

/** Per world × game statistics (created on first access). */
export function stat(p, worldId, gameId) {
  p.stats = p.stats || {};
  p.stats[worldId] = p.stats[worldId] || {};
  p.stats[worldId][gameId] = p.stats[worldId][gameId] || { plays: 0, stars: 0, last: "" };
  return p.stats[worldId][gameId];
}

export const worldStars = (p, world) =>
  gamesFor(world).reduce((sum, g) => sum + stat(p, world.id, g.id).stars, 0);

/** Stars for a result given as a percentage (0–100). */
export const starsFor = (pct) => (pct >= 90 ? 3 : pct >= 65 ? 2 : pct >= 35 ? 1 : 0);

/**
 * Three missions per day, pointing at the world × game combinations the child has
 * played least (never the same game or world twice when possible).
 */
export function missions(p, today = ymd()) {
  if (p.mis && p.mis.day === today && p.mis.level === p.level && p.mis.v === MISSIONS_VERSION)
    return p.mis.list;
  const combos = [];
  playableWorlds(p).forEach((w) =>
    gamesFor(w).forEach((g) => {
      const s = stat(p, w.id, g.id);
      combos.push({ u: w.id, g: g.id, plays: s.plays, stars: s.stars, r: Math.random() });
    }),
  );
  combos.sort((a, b) => a.plays - b.plays || a.stars - b.stars || a.r - b.r);
  const list = [];
  const usedGames = new Set();
  const usedWorlds = new Set();
  for (const c of combos) {
    if (list.length === 3) break;
    if (usedGames.has(c.g) || usedWorlds.has(c.u)) continue;
    list.push({ u: c.u, g: c.g, done: false });
    usedGames.add(c.g);
    usedWorlds.add(c.u);
  }
  for (const c of combos) {
    if (list.length === 3) break;
    if (!list.some((x) => x.u === c.u && x.g === c.g)) list.push({ u: c.u, g: c.g, done: false });
  }
  p.mis = { day: today, level: p.level, list, bonus: false, v: MISSIONS_VERSION };
  return list;
}

/** What to play next: the first open mission, otherwise the weakest world × game. */
export function nextUp(p, today = ymd()) {
  const m = missions(p, today).find((x) => !x.done);
  if (m) return { ...m, mission: true };
  let best = null;
  playableWorlds(p).forEach((w) =>
    gamesFor(w).forEach((g) => {
      const s = stat(p, w.id, g.id);
      if (s.stars < 3 && (!best || s.stars < best.s)) best = { u: w.id, g: g.id, s: s.stars };
    }),
  );
  return best;
}

export function badges(p) {
  const all = allWorlds();
  let totalStars = 0;
  const gamesPlayed = new Set();
  const worldsPlayed = new Set();
  all.forEach((w) =>
    gamesFor(w).forEach((g) => {
      const s = stat(p, w.id, g.id);
      totalStars += s.stars;
      if (s.plays) {
        gamesPlayed.add(g.id);
        worldsPlayed.add(w.id);
      }
    }),
  );
  return [
    { icon: "🧭", title: "Explorer", description: "Play 6 different games", on: gamesPlayed.size >= 6 },
    {
      icon: "🌍",
      title: "Traveller",
      description: "Play in every world of your level",
      on: levelOf(p).worlds.every((w) => worldsPlayed.has(w.id)),
    },
    { icon: "⭐", title: "Star collector", description: "Win 20 stars", on: totalStars >= 20 },
    {
      icon: "👑",
      title: "World master",
      description: "Get 3 stars in every game of one world",
      on: all.some((w) => gamesFor(w).every((g) => stat(p, w.id, g.id).stars === 3)),
    },
    { icon: "🔥", title: "On fire", description: "7-day streak", on: p.best >= 7 },
    { icon: "🎯", title: "Mission hero", description: "Finish all daily missions", on: !!p.misHero },
    {
      icon: "🧠",
      title: "Word wizard",
      description: "Learn 10 words you once got wrong",
      on: Object.values(p.words || {}).filter((e) => e.wrong > 0 && e.box >= 3).length >= 10,
    },
    {
      icon: "⚡",
      title: "Speedy",
      description: "25 points in Speed run",
      on: Object.values(p.rush || {}).some((x) => x >= 25),
    },
  ];
}

/* ---------- player rank (XP levels) ---------- */
export const RANKS = [
  "Tiny Spark",
  "Little Flame",
  "Campfire",
  "Torch",
  "Bonfire",
  "Firework",
  "Shooting Star",
  "Comet",
  "Supernova",
  "Sun",
];
const xpNeeded = (n) => 25 * n * (n + 1);

export function rankOf(xp) {
  let n = 0;
  while (xp >= xpNeeded(n + 1)) n++;
  return {
    n: n + 1,
    rank: RANKS[Math.min(n, RANKS.length - 1)],
    from: xpNeeded(n),
    to: xpNeeded(n + 1),
    pct: Math.round((100 * (xp - xpNeeded(n))) / (xpNeeded(n + 1) - xpNeeded(n))),
  };
}

/**
 * Apply a finished game to the profile: streak, stars, missions and points.
 * @param {object} p profile
 * @param {object} world
 * @param {{game:string, pct:number, score:number}} r
 */
export function recordResult(p, world, r, today = ymd()) {
  const was = liveStreak(p, today);
  let streakUp = false;
  let shieldUsed = false;
  if (p.last !== today) {
    if (p.last === dayBefore(today, 1)) p.streak += 1;
    else if (p.last === dayBefore(today, 2) && p.shields > 0) {
      // One missed day, protected by a shield: the streak continues.
      p.shields -= 1;
      p.frozen = [...(p.frozen || []), dayBefore(today, 1)].slice(-30);
      p.streak += 1;
      shieldUsed = true;
    } else p.streak = 1;
    p.last = today;
    streakUp = true;
    if (!p.days.includes(today)) p.days.push(today);
    p.days = p.days.slice(-60);
  }
  p.best = Math.max(p.best, p.streak);
  p.done[world.id] = (p.done[world.id] || 0) + 1;

  const s = stat(p, world.id, r.game);
  const pct = Math.max(0, Math.min(100, r.pct || 0));
  const stars = starsFor(pct);
  const newStars = Math.max(0, stars - s.stars);
  s.plays++;
  s.stars = Math.max(s.stars, stars);
  s.last = today;

  const ms = missions(p, today);
  const m = ms.find((x) => x.u === world.id && x.g === r.game && !x.done);
  let missionPoints = 0;
  let missionLine = "";
  if (m) {
    m.done = true;
    missionPoints += 15;
    missionLine = "Mission complete! +15";
    if (ms.every((x) => x.done) && !p.mis.bonus) {
      p.mis.bonus = true;
      p.misHero = true;
      missionPoints += 30;
      missionLine = "All missions complete! +45";
      if ((p.shields || 0) < MAX_SHIELDS) {
        p.shields = (p.shields || 0) + 1;
        missionLine += " and a streak shield 🛡️";
      }
    }
  }
  const points = r.score + (streakUp ? 20 : 0) + missionPoints;
  p.xp += points;
  if (r.seconds > 0) {
    p.time = p.time || {};
    p.time[today] = (p.time[today] || 0) + Math.min(Math.round(r.seconds), 1800);
  }
  return { was, streakUp, stars, newStars, missionLine, points, shieldUsed };
}
