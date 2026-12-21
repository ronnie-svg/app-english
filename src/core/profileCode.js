// "Copy my code": move a profile to another device without accounts or emails.
// The code is the profile JSON in base64 with a TX1- prefix.
// Imported codes are untrusted: they always go through sanitizeProfile().

import { sanitizeProfile } from "./schema.js";

// The player's own picture is never put in a code: it is big and it stays on this device.
export const exportCode = (profile) => {
  const { photo, ...rest } = sanitizeProfile(profile); // eslint-disable-line no-unused-vars
  return "TX1-" + btoa(unescape(encodeURIComponent(JSON.stringify(rest))));
};

/** Returns a clean profile, or throws if the code is not valid. */
export function importCode(code) {
  const raw = String(code).trim().replace(/^TX1-/, "");
  return sanitizeProfile(JSON.parse(decodeURIComponent(escape(atob(raw)))));
}
