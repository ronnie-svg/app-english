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
