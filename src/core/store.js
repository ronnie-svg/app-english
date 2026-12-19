// Single source of truth for saved data.
// Everything a player owns lives in `store.data.profiles[id]`.
// Only a nickname, an avatar and game progress are stored (no personal data).
// Data read from outside (localStorage, remote copy) is always cleaned by schema.js.

import { sanitizeData, SCHEMA_VERSION } from "./schema.js";

const STORAGE_KEY = "txinparta-v2";

export const store = {
  /** @type {{updated:number, sound?:boolean, profiles:Record<string, any>}} */
  data: { v: SCHEMA_VERSION, updated: 0, sound: true, profiles: {} },
  /** id of the player who is currently playing */
  currentId: null,
};

/** Optional remote copy (e.g. Claude artifact database). Set by services/platform.js. */
let remote = null;
export const setRemote = (r) => {
  remote = r;
};

export function loadLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) store.data = sanitizeData(JSON.parse(raw));
  } catch {}
}

export function save() {
  store.data.updated = Date.now();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store.data));
  } catch {}
  if (remote) remote.set(JSON.parse(JSON.stringify(store.data))).catch(() => {});
}

/** Replace all data with a newer copy (from the remote store). */
export function replaceData(d) {
  store.data = sanitizeData(d);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store.data));
  } catch {}
}

/** The current player's profile, or undefined. */
export const me = () => store.data.profiles[store.currentId];

export const soundOn = () => store.data.sound !== false;
/** Effects and device-voice volume, 0–1 (default 0.8). */
export const volume = () =>
  typeof store.data.volume === "number" ? Math.min(1, Math.max(0, store.data.volume)) : 0.8;
