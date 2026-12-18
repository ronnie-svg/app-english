import { describe, it, expect } from "vitest";
import { makeQuestions } from "../src/games/maze/questions.js";
import { allWorlds } from "../src/core/content.js";

describe("maze questions", () => {
  it.each(allWorlds().map((w) => [w.id, w]))("builds 10 valid questions for %s", (_id, w) => {
    const qs = makeQuestions(w, true);
    expect(qs).toHaveLength(10);
    qs.forEach((q) => {
      expect(q.opts.filter((o) => o.ok)).toHaveLength(1);
      expect(q.opts.length).toBeGreaterThanOrEqual(3);
    });
  });
});

describe("feelings worlds (withClue)", () => {
  const feelings = allWorlds().filter((w) => w.withClue);
  it("exist", () => expect(feelings.length).toBeGreaterThanOrEqual(2));
  it.each(feelings.map((w) => [w.id, w]))("never ask to pick a face alone in %s", (_id, w) => {
    for (const q of makeQuestions(w, true)) {
      expect(q.opts.every((o) => !o.pic)).toBe(true); // answers are words, not faces
      if (q.pic) expect(q.sub).toBeTruthy(); // a face always comes with its situation
    }
  });
});
