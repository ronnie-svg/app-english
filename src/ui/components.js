// Reusable pieces of markup (strings). Values from users must go through esc().

import { ui } from "./icons.js";

export const SPEAKER_ICON = ui("speaker-high");

const FLAME_PATH =
  "M60 8C70 38 98 50 98 88a38 38 0 0 1-76 0c0-20 10-30 18-40 2 12 8 18 14 20C52 46 50 28 60 8z";
const FLAME_INNER = "M60 58c6 16 22 22 22 40a22 22 0 0 1-44 0c0-12 8-18 12-26 2 8 6 10 10 12 0-10-2-18 0-26z";
const FACE = `<circle cx="50" cy="96" r="5" fill="#1b1a33"/><circle cx="70" cy="96" r="5" fill="#1b1a33"/><path d="M52 110q8 6 16 0" stroke="#1b1a33" stroke-width="4" fill="none" stroke-linecap="round"/>`;

/** Txinpi, the spark mascot. Grows with the streak; grey when the streak is 0. */
export function flame(streak, lit) {
  const s = Math.min(1, 0.55 + streak * 0.05);
  const c1 = lit ? "#ff5a36" : "#b8b5c9";
  const c2 = lit ? "#ffcf33" : "#dddbe8";
  return `<svg class="flame" viewBox="0 0 120 140" aria-hidden="true"><ellipse cx="60" cy="132" rx="38" ry="6" fill="currentColor" opacity=".15"/><g transform="translate(60 128) scale(${s}) translate(-60 -128)"><path d="${FLAME_PATH}" fill="${c1}"/><path d="${FLAME_INNER}" fill="${c2}"/>${FACE}</g></svg>`;
}

export const mascotMini = () =>
  `<svg class="mini" viewBox="0 0 120 140" aria-hidden="true"><path d="${FLAME_PATH}" fill="#ff5a36"/><path d="${FLAME_INNER}" fill="#ffcf33"/>${FACE}</svg>`;

const HILLS = `<svg class="hills" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 70 L120 30 L210 62 L330 12 L470 66 L560 40 L700 78 L820 22 L960 70 L1060 44 L1200 74 V120 H0Z" fill="#1f7a8c"/><path d="M0 92 Q150 60 300 88 T600 86 T900 84 T1200 88 V120 H0Z" fill="#155e6c"/><path d="M0 108 Q300 92 600 106 T1200 104 V120 H0Z" fill="var(--bg)"/></svg>`;

const LOGO = `<span class="brand"><svg viewBox="0 0 40 46" aria-hidden="true"><path d="M20 2C24 12 34 17 34 30a14 14 0 0 1-28 0c0-7 4-11 7-15 1 4 3 6 5 7C17 15 16 9 20 2z" fill="#ff5a36"/><circle cx="20" cy="32" r="7" fill="#ffcf33"/></svg>Txinparta <b>English</b></span>`;

/** Yellow illustrated header used by every screen except the games. */
export const band = (inner, backLabel, side) =>
  `<div class="band"><div class="wrap"><div class="top">${LOGO}${backLabel ? `<button class="back" id="back">← ${backLabel}</button>` : ""}</div><div class="bandgrid"><div>${inner}</div>${side ? `<div class="side">${side}</div>` : ""}</div></div>${HILLS}</div>`;

export const starsOf = (n) =>
  `<span class="stars" aria-label="${n} of 3 stars">${"★".repeat(n)}<i>${"★".repeat(3 - n)}</i></span>`;

/** A short message at the bottom of the screen that goes away by itself. */
export function toast(text, ms = 8000) {
  document.querySelector(".toast")?.remove();
  const t = document.createElement("div");
  t.className = "toast";
  t.setAttribute("role", "status");
  t.textContent = text;
  t.onclick = () => t.remove();
  document.body.append(t);
  setTimeout(() => t.remove(), ms);
}
