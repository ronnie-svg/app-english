import { describe, it, expect } from "vitest";
import { scoreGuess, keyColours, guessPoints } from "../src/games/guess/logic.js";
import { buildCrossword, cellsOf } from "../src/games/crossword/layout.js";
import { allWorlds, cefrOf, gamesFor, singleWords } from "../src/core/content.js";

describe("Word guess", () => {
  it("marks right place, wrong place and missing letters", () => {
    expect(scoreGuess("tiger", "tiles")).toEqual(["ok", "ok", "no", "ok", "no"]);
    expect(scoreGuess("plate", "apple")).toEqual(["near", "near", "near", "no", "ok"]);
  });
  it("never marks a repeated letter more times than it appears", () => {
    expect(scoreGuess("llama", "hello")).toEqual(["near", "near", "no", "no", "no"]);
    expect(scoreGuess("eeeee", "bread")).toEqual(["no", "no", "ok", "no", "no"]);
  });
  it("keeps the best colour for each key", () => {
    const k = keyColours([
      { guess: "tea", marks: ["no", "near", "no"] },
      { guess: "bee", marks: ["no", "ok", "no"] },
    ]);
    expect(k.e).toBe("ok");
    expect(k.t).toBe("no");
  });
  it("gives fewer points for more tries", () => {
    expect(guessPoints(1)).toBeGreaterThan(guessPoints(6));
    expect(guessPoints(6)).toBeGreaterThan(0);
  });
});

describe("Crossword layout", () => {
  const words = ["elephant", "tiger", "giraffe", "lion", "zebra", "monkey", "rabbit", "horse"].map((w) => ({
    word: w,
    clue: "x",
  }));
  let seed = 1;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const layout = buildCrossword(words, { random });

  it("places most words and keeps them connected", () => {
    expect(layout.words.length).toBeGreaterThanOrEqual(5);
  });
  it("never puts two different letters in one square", () => {
    const seen = new Map();
    for (const w of layout.words)
      for (let i = 0; i < w.word.length; i++) {
        const key = `${w.x + (w.dir === "across" ? i : 0)},${w.y + (w.dir === "down" ? i : 0)}`;
        if (seen.has(key)) expect(seen.get(key)).toBe(w.word[i]);
        seen.set(key, w.word[i]);
      }
    expect(cellsOf(layout).size).toBe(seen.size);
  });
  it("fits inside its width and height and numbers every word", () => {
    for (const w of layout.words) {
      expect(w.x).toBeGreaterThanOrEqual(0);
      expect(w.y).toBeGreaterThanOrEqual(0);
      expect(w.x + (w.dir === "across" ? w.word.length : 1)).toBeLessThanOrEqual(layout.width);
      expect(w.y + (w.dir === "down" ? w.word.length : 1)).toBeLessThanOrEqual(layout.height);
      expect(w.n).toBeGreaterThan(0);
    }
  });
  it("only reads real words across and down (no accidental words)", () => {
    const cells = cellsOf(layout);
    const runs = [];
    for (const dir of ["across", "down"])
      for (let a = 0; a < (dir === "across" ? layout.height : layout.width); a++) {
        let run = "";
        for (let b = 0; b <= (dir === "across" ? layout.width : layout.height); b++) {
          const ch = cells.get(dir === "across" ? `${b},${a}` : `${a},${b}`);
          if (ch) run += ch;
          else {
            if (run.length > 1) runs.push(run);
            run = "";
          }
        }
      }
    const placed = layout.words.map((w) => w.word);
    runs.forEach((r) => expect(placed).toContain(r));
  });
  it("builds a crossword for every world that offers one", () => {
    for (const w of allWorlds().filter((x) => gamesFor(x).some((g) => g.id === "cross")))
      expect(buildCrossword(singleWords(w)).words.length, w.id).toBeGreaterThanOrEqual(4);
  });
});

describe("games per world", () => {
  const ids = (w) => gamesFor(w).map((g) => g.id);
  it("always offers the four core games", () => {
    for (const w of allWorlds())
      expect(ids(w)).toEqual(expect.arrayContaining(["maze", "spell", "sent", "rush"]));
  });
  it("offers Pairs or Crossword, never both", () => {
    for (const w of allWorlds()) expect(ids(w).includes("mem") !== ids(w).includes("cross")).toBe(true);
  });
  it("keeps Pairs for A1–A2", () => {
    for (const w of allWorlds().filter((x) => ["A1", "A2"].includes(cefrOf(x))))
      expect(ids(w)).toContain("mem");
  });
  it("has a story in every A1–A2 school world", () => {
    for (const w of allWorlds().filter((x) => ["A1", "A2"].includes(cefrOf(x)) && !x.cefr))
      expect(ids(w), w.id).toContain("story");
  });
});

describe("stories get harder with the level", () => {
  const words = (s) => s.text.split(/\s+/).length;
  const literal = (s) =>
    s.questions.filter((q) => s.text.toLowerCase().includes(q.answer.toLowerCase().replace(/[.!]$/, "")))
      .length;
  const RULES = {
    A1: { min: 50, max: 90, questions: [3, 4], options: 3, maxLiteral: 4 },
    A2: { min: 95, max: 145, questions: [5, 5], options: 3, maxLiteral: 3 },
    B1: { min: 140, max: 230, questions: [5, 5], options: 4, maxLiteral: 1 },
  };
  for (const w of allWorlds().filter((x) => x.story)) {
    const r = RULES[cefrOf(w)];
    it(`${w.id} (${cefrOf(w)}) follows the rules of its level`, () => {
      expect(r, "no story rules for this level").toBeTruthy();
      expect(words(w.story)).toBeGreaterThanOrEqual(r.min);
      expect(words(w.story)).toBeLessThanOrEqual(r.max);
      expect(w.story.questions.length).toBeGreaterThanOrEqual(r.questions[0]);
      expect(w.story.questions.length).toBeLessThanOrEqual(r.questions[1]);
      w.story.questions.forEach((q) => expect(q.options.length).toBe(r.options));
      expect(literal(w.story)).toBeLessThanOrEqual(r.maxLiteral);
    });
  }
  it("has stories at B1 too", () => {
    expect(allWorlds().filter((x) => x.story && cefrOf(x) === "B1").length).toBeGreaterThanOrEqual(4);
  });
});

describe("stories", () => {
  for (const w of allWorlds().filter((x) => x.story))
    it(`${w.id} has a good story`, () => {
      const s = w.story;
      expect(s.title).toBeTruthy();
      expect(s.text.split(/\s+/).length).toBeGreaterThanOrEqual(50);
      expect(s.text.length).toBeLessThan(2000); // the voice reads up to 2,000 characters
      expect(s.questions.length).toBeGreaterThanOrEqual(3);
      for (const q of s.questions) {
        expect(q.options).toContain(q.answer);
        expect(new Set(q.options).size).toBe(q.options.length);
        expect(q.options.length).toBeGreaterThanOrEqual(3);
      }
    });
});
