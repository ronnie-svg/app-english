// Small, dependency-free helpers shared by the whole app.

export const $ = (sel) => document.querySelector(sel);
export const $$ = (sel) => [...document.querySelectorAll(sel)];

/** Escape text before it goes into an HTML string. */
export const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );

/** Local date as YYYY-MM-DD (used for streaks and daily missions). */
export const ymd = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Local date n days from today, as YYYY-MM-DD. */
export const addDays = (n, from = new Date()) => {
  const d = new Date(from);
  d.setDate(d.getDate() + n);
  return ymd(d);
};

export const shuffle = (arr) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export const pick = (arr, n) => shuffle(arr).slice(0, n);

/** Normalise an answer for comparison: lower case, no punctuation, single spaces. */
export const norm = (s) =>
  String(s)
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/[.,!?]/g, "")
    .replace(/\s+/g, " ")
    .trim();

export const newId = () => Math.random().toString(36).slice(2, 10);

/** Nicknames: letters, numbers, spaces, _ and - only; max 12 characters. */
export const cleanNick = (s) =>
  String(s || "")
    .replace(/[^\p{L}\p{N} _-]/gu, "")
    .trim()
    .slice(0, 12);

/** True when the user prefers reduced motion. */
export const calm = () =>
  typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
