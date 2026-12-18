// Copies the icons the app uses into src/assets so they ship with the app (no internet needed).
// - Emoji pictures → Twemoji SVGs (graphics: CC BY 4.0, © Twitter, Inc. and other contributors)
// - Interface icons → Phosphor duotone SVGs (MIT)
// Run after adding words or icons:  npm run icons
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const SRC = path.join(ROOT, "src");
const OUT_EMOJI = path.join(SRC, "assets/emoji");
const OUT_UI = path.join(SRC, "assets/ui");
const TWEMOJI = path.join(ROOT, "node_modules/@twemoji/svg");
const PHOSPHOR = path.join(ROOT, "node_modules/@phosphor-icons/core/assets/duotone");

export const UI_ICONS = [
  "path",
  "cards",
  "book-bookmark",
  "lightbulb",
  "grid-nine",
  "pencil-simple-line",
  "puzzle-piece",
  "timer",
  "backpack",
  "chats-circle",
  "magnifying-glass",
  "book-open-text",
  "fire",
  "shield-check",
  "arrows-clockwise",
  "speaker-high",
  "question",
  "pause",
  "play",
  "arrow-left",
  "trophy",
  "star",
  "users-three",
];

export const codepoints = (e) =>
  [...e]
    .filter((c) => c !== "️")
    .map((c) => c.codePointAt(0).toString(16))
    .join("-");

const EMOJI_RE = /\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic})*/gu;

function filesIn(dir) {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((d) =>
      d.isDirectory()
        ? d.name === "assets"
          ? []
          : filesIn(path.join(dir, d.name))
        : [path.join(dir, d.name)],
    );
}

export function usedEmoji() {
  const set = new Set();
  for (const f of filesIn(SRC).filter((f) => /\.(js|json)$/.test(f)))
    for (const m of fs.readFileSync(f, "utf8").match(EMOJI_RE) || []) {
      // Skip text symbols like © ® ™ that are not drawn as pictures.
      if (m.length === 1 && m.codePointAt(0) < 0x2000) continue;
      set.add(m);
    }
  return [...set];
}

if (process.argv[1] === import.meta.filename) {
  fs.rmSync(OUT_EMOJI, { recursive: true, force: true });
  fs.rmSync(OUT_UI, { recursive: true, force: true });
  fs.mkdirSync(OUT_EMOJI, { recursive: true });
  fs.mkdirSync(OUT_UI, { recursive: true });
  const missing = [];
  for (const e of usedEmoji()) {
    // Twemoji keeps the FE0F selector in some file names (e.g. 1f468-200d-2695-fe0f); we store without it.
    const candidates = [codepoints(e), codepoints(e) + "-fe0f"];
    const found = candidates.map((c) => path.join(TWEMOJI, c + ".svg")).find((f) => fs.existsSync(f));
    if (found) fs.copyFileSync(found, path.join(OUT_EMOJI, codepoints(e) + ".svg"));
    else missing.push(e);
  }
  for (const name of UI_ICONS) {
    const svg = fs.readFileSync(path.join(PHOSPHOR, `${name}-duotone.svg`), "utf8");
    fs.writeFileSync(path.join(OUT_UI, name + ".svg"), svg);
  }
  console.log(
    `emoji: ${fs.readdirSync(OUT_EMOJI).length} · ui: ${UI_ICONS.length}${missing.length ? " · not in Twemoji: " + missing.join(" ") : ""}`,
  );
}
