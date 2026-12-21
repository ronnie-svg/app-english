// Shape of the saved data, and how to clean it.
// Everything that comes from outside the code (localStorage, the remote copy,
// an imported profile code) goes through here before the app uses it.
// Unknown fields are dropped and every value is forced to the expected type,
// so nothing unexpected can end up in the HTML.

import { AVATARS, AVATAR_COLORS, GAMES, NAME_FONTS, SKINS } from "./catalog.js";

/** A player's own picture: a small JPEG/PNG/WebP made by the app (max ~60 KB), nothing else. */
export const isPhoto = (v) =>
  typeof v === "string" &&
  v.length < 80000 &&
  /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(v);
import { LEVELS, DEFAULT_LEVEL, worldById } from "./content.js";
import { cleanNick, newId } from "./utils.js";
import { REVIEW_ID, lookup } from "./practice.js";

const knownWorld = (id) => id === REVIEW_ID || !!worldById(id);

export const SCHEMA_VERSION = 3;

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const ID = /^[a-z0-9]{1,24}$/i;
const GAME_IDS = new Set(GAMES.map((g) => g.id));
const TRACK_IDS = new Set(["school", "every", "deep", "class"]);
const SPEEDS = new Set(["slow", "normal", "fast"]);

const int = (v, max = 1e9) => {
  const n = Math.floor(Number(v));
  return Number.isFinite(n) && n >= 0 ? Math.min(n, max) : 0;
};
const date = (v) => (typeof v === "string" && DATE.test(v) ? v : "");

function cleanStats(stats) {
  const out = {};
  if (!stats || typeof stats !== "object") return out;
  for (const [worldId, games] of Object.entries(stats)) {
    if (!knownWorld(worldId) || !games || typeof games !== "object") continue;
    for (const [gameId, s] of Object.entries(games)) {
      if (!GAME_IDS.has(gameId) || !s) continue;
      out[worldId] = out[worldId] || {};
      out[worldId][gameId] = { plays: int(s.plays), stars: int(s.stars, 3), last: date(s.last) };
    }
  }
  return out;
}

function cleanMissions(mis) {
  if (!mis || typeof mis !== "object" || !Array.isArray(mis.list)) return undefined;
  const list = mis.list
    .filter((m) => m && worldById(m.u) && GAME_IDS.has(m.g))
    .slice(0, 3)
    .map((m) => ({ u: m.u, g: m.g, done: !!m.done }));
  return {
    day: date(mis.day),
    level: LEVELS[mis.level] ? mis.level : DEFAULT_LEVEL,
    list,
    bonus: !!mis.bonus,
    v: int(mis.v),
  };
}

const cleanCounts = (obj, max = 1e6) =>
  Object.fromEntries(
    Object.entries(obj && typeof obj === "object" ? obj : {})
      .filter(([k]) => knownWorld(k))
      .map(([k, v]) => [k, int(v, max)]),
  );

function cleanWords(words) {
  const out = {};
  if (!words || typeof words !== "object") return out;
  for (const [key, e] of Object.entries(words)) {
    if (!e || typeof e !== "object" || !lookup(key)) continue;
    out[key] = {
      box: int(e.box, 5),
      due: date(e.due),
      wrong: int(e.wrong),
      right: int(e.right),
      last: date(e.last),
    };
  }
  return out;
}

function cleanTime(time) {
  const entries = Object.entries(time && typeof time === "object" ? time : {})
    .filter(([d]) => DATE.test(d))
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-60);
  return Object.fromEntries(entries.map(([d, s]) => [d, int(s, 86400)]));
}

/** Return a safe, complete profile built only from known fields. */
export function sanitizeProfile(raw, fallbackId) {
  if (!raw || typeof raw !== "object") throw new Error("Not a profile");
  const nick = cleanNick(raw.nick);
  if (!nick) throw new Error("Profile without nickname");
  const id = typeof raw.id === "string" && ID.test(raw.id) ? raw.id : fallbackId || newId();
  const seen = {};
  if (raw.seen && typeof raw.seen === "object") for (const g of GAME_IDS) if (raw.seen[g]) seen[g] = true;
  return {
    id,
    nick,
    ava: AVATARS.includes(raw.ava) ? raw.ava : AVATARS[0],
    ...(AVATAR_COLORS.includes(raw.color) ? { color: raw.color } : {}),
    ...(isPhoto(raw.photo) ? { photo: raw.photo } : {}),
    ...(SKINS.some((s) => s.id === raw.skin) ? { skin: raw.skin } : {}),
    ...(raw.bigText === true ? { bigText: true } : {}),
    ...(NAME_FONTS.some((f) => f.id === raw.nameFont && f.id !== "classic")
      ? { nameFont: raw.nameFont }
      : {}),
    level: LEVELS[raw.level] ? raw.level : DEFAULT_LEVEL,
    xp: int(raw.xp),
    streak: int(raw.streak, 10000),
    best: int(raw.best, 10000),
    last: date(raw.last),
    days: (Array.isArray(raw.days) ? raw.days : []).map(date).filter(Boolean).slice(-60),
    done: cleanCounts(raw.done),
    stats: cleanStats(raw.stats),
    rush: cleanCounts(raw.rush, 10000),
    mis: cleanMissions(raw.mis),
    misHero: !!raw.misHero,
    words: cleanWords(raw.words),
    time: cleanTime(raw.time),
    shields: int(raw.shields, 2),
    frozen: (Array.isArray(raw.frozen) ? raw.frozen : []).map(date).filter(Boolean).slice(-30),
    seen,
    track: TRACK_IDS.has(raw.track) && raw.track !== "class" ? raw.track : "school", // "class" was merged into "school"
    speed: SPEEDS.has(raw.speed) ? raw.speed : "normal",
  };
}

/** Clean a whole saved data object (any older version). Bad profiles are dropped, not fatal. */
export function sanitizeData(raw) {
  const out = { v: SCHEMA_VERSION, updated: 0, sound: true, profiles: {} };
  if (!raw || typeof raw !== "object") return out;
  out.updated = int(raw.updated, 1e15);
  out.sound = raw.sound !== false;
  if (typeof raw.volume === "number" && raw.volume >= 0 && raw.volume <= 1) out.volume = raw.volume;
  const profiles = raw.profiles && typeof raw.profiles === "object" ? raw.profiles : {};
  for (const [key, p] of Object.entries(profiles)) {
    try {
      const clean = sanitizeProfile(p, ID.test(key) ? key : undefined);
      out.profiles[clean.id] = clean;
    } catch {}
  }
  return out;
}
