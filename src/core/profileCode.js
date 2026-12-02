// "Copy my code": move a profile to another device without accounts or emails.
// The code is the profile JSON in base64 with a TX1- prefix.
// Imported codes are untrusted: they always go through sanitizeProfile().

import { sanitizeProfile } from "./schema.js";

export const exportCode = (profile) =>
  "TX1-" + btoa(unescape(encodeURIComponent(JSON.stringify(sanitizeProfile(profile)))));

/** Returns a clean profile, or throws if the code is not valid. */
export function importCode(code) {
  const raw = String(code).trim().replace(/^TX1-/, "");
  return sanitizeProfile(JSON.parse(decodeURIComponent(escape(atob(raw)))));
}
