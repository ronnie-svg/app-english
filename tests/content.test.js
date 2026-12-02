// Guards for the learning content: catches broken JSON edits before they reach the kids.
import { describe, it, expect } from "vitest";
import { LEVELS, EVERYDAY, DEEP, allWorlds } from "../src/core/content.js";

const worlds = allWorlds();

describe("content", () => {
  it("has the six CEFR levels in order", () => {
    expect(Object.values(LEVELS).map((l) => l.cefr)).toEqual(["A1", "A2", "B1", "B2", "C1", "C2"]);
  });

  it("uses unique world ids", () => {
    const ids = worlds.map((w) => w.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("has everyday and deep tracks", () => {
    expect(EVERYDAY.length).toBeGreaterThan(0);
    expect(DEEP.length).toBeGreaterThan(0);
  });

  describe.each(worlds.map((w) => [w.id, w]))("world %s", (_id, w) => {
    it("has the basic fields", () => {
      expect(w.title).toBeTruthy();
      expect(w.description).toBeTruthy();
      expect(w.icon).toBeTruthy();
      expect(w.color).toMatch(/^#[0-9a-f]{6}$/i);
    });

    it("has enough words for every game (maze needs 8)", () => {
      expect(w.words.length).toBeGreaterThanOrEqual(8);
      const unique = new Set(w.words.map((x) => x.word.toLowerCase()));
      expect(unique.size).toBe(w.words.length);
      w.words.forEach((x) => expect(x.clue, x.word).toBeTruthy());
    });

    it("has clues that do not give the answer away", () => {
      const STOP = new Set(["have", "from", "don't", "while", "your", "with", "that", "this", "make"]);
      const stem = (t) => t.replace(/(ing|es|s|ed)$/, "");
      w.words.forEach((x) => {
        const answer = x.word
          .toLowerCase()
          .replace(/[^a-z' ]/g, "")
          .split(" ")
          .filter((t) => t.length >= 4 && !STOP.has(t))
          .map(stem);
        const clue = x.clue
          .toLowerCase()
          .replace(/[^a-z' ]/g, " ")
          .split(/\s+/);
        const leaks = answer.filter((t) => clue.some((c) => c.startsWith(t)));
        expect(leaks, `${x.word} → ${x.clue}`).toEqual([]);
      });
    });

    it("has a picture for every word unless it is words-only", () => {
      if (!w.wordsOnly) w.words.forEach((x) => expect(x.picture, x.word).toBeTruthy());
    });

    it("has valid grammar questions", () => {
      expect(w.grammar.length).toBeGreaterThanOrEqual(3);
      w.grammar.forEach((g) => {
        expect(g.sentence).toContain("___");
        expect(g.answer).toBeTruthy();
        expect(g.distractors.length).toBeGreaterThanOrEqual(2);
        expect(g.distractors).not.toContain(g.answer);
        expect(g.tip).toBeTruthy();
      });
    });

    it("has sentences for the Sentences game", () => {
      expect(w.sentences.length).toBeGreaterThanOrEqual(3);
    });
  });
});
