import { describe, it, expect } from "vitest";
import { usedEmoji, UI_ICONS } from "../scripts/build-icons.mjs";
import { hasEmoji, ui } from "../src/ui/icons.js";
import { GAMES } from "../src/core/catalog.js";
import { TRACKS } from "../src/core/content.js";

describe("icons", () => {
  it("ships a Twemoji picture for every emoji used in the app (run `npm run icons` if this fails)", () => {
    const missing = usedEmoji().filter((e) => !hasEmoji(e));
    expect(missing).toEqual([]);
  });

  it("ships the interface icon of every game and tab", () => {
    for (const name of [...GAMES.map((g) => g.icon), ...TRACKS.map((t) => t.icon)]) {
      expect(UI_ICONS).toContain(name);
      expect(ui(name)).toContain("<svg");
    }
  });
});
