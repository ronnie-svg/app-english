// "Copy my code": move a profile to another device without accounts or emails.
// The code is the profile JSON in base64 with a TX1- prefix.

import { AVATARS } from "./catalog.js";
import { LEVELS } from "./content.js";
import { cleanNick, newId } from "./utils.js";

export const exportCode = (profile) => "TX1-" + btoa(unescape(encodeURIComponent(JSON.stringify(profile))));

/** Returns a clean profile, or throws if the code is not valid. */
export function importCode(code) {
  const raw = String(code).trim().replace(/^TX1-/, "");
  const p = JSON.parse(decodeURIComponent(escape(atob(raw))));
  if (!p || !p.nick || !LEVELS[p.level]) throw new Error("Invalid profile code");
  p.nick = cleanNick(p.nick);
  if (!AVATARS.includes(p.ava)) p.ava = AVATARS[0];
  const id = p.id || newId();
  return Object.assign({ xp: 0, streak: 0, best: 0, last: "", days: [], done: {} }, p, { id });
}
