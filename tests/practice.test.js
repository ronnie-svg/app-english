import { describe, it, expect } from "vitest";
import {
  noteAnswer,
  dueWords,
  makeReviewWorld,
  hardestWords,
  learnedCount,
  INTERVALS,
} from "../src/core/practice.js";
import { newProfile, recordResult, liveStreak, missions } from "../src/core/progress.js";
import { sanitizeProfile } from "../src/core/schema.js";
import { LEVELS, worldById } from "../src/core/content.js";

const player = () => newProfile({ id: "x", nick: "Rayo", ava: "🦊", level: "p5" });
const world = LEVELS.p5.worlds[2]; // Food
const apple = world.words.find((w) => w.word === "apple");

describe("spaced repetition", () => {
  it("brings a missed word back tomorrow, not today", () => {
    const p = player();
    noteAnswer(p, world.id, "apple", false, "2026-12-01");
    expect(dueWords(p, "2026-12-01")).toHaveLength(0);
    expect(dueWords(p, "2026-12-02").map((w) => w.word)).toEqual(["apple"]);
  });

  it("spaces reviews further apart after each right answer", () => {
    const p = player();
    noteAnswer(p, world.id, "apple", false, "2026-12-01");
    noteAnswer(p, world.id, "apple", true, "2026-12-02");
    const e = p.words[`${world.id}|apple`];
    expect(e.box).toBe(1);
    expect(e.due).toBe("2026-12-04"); // +INTERVALS[1] days
    expect(INTERVALS[1]).toBe(2);
  });

  it("ignores words that were never wrong", () => {
    const p = player();
    noteAnswer(p, world.id, "apple", true, "2026-12-01");
    expect(dueWords(p, "2026-12-30")).toHaveLength(0);
  });

  it("counts learned words and lists the hardest ones", () => {
    const p = player();
    noteAnswer(p, world.id, "apple", false, "2026-12-01");
    noteAnswer(p, world.id, "milk", false, "2026-12-01");
    noteAnswer(p, world.id, "milk", false, "2026-12-02");
    expect(hardestWords(p)[0].word).toBe("milk");
    for (const d of ["2026-12-03", "2026-12-05", "2026-12-09"]) noteAnswer(p, world.id, "apple", true, d);
    expect(learnedCount(p)).toBe(1);
  });

  it("builds a review world with enough words for every game", () => {
    const p = player();
    noteAnswer(p, world.id, "apple", false, "2026-12-01");
    const rw = makeReviewWorld(p, "2026-12-02");
    expect(rw.dueCount).toBe(1);
    expect(rw.words.length).toBeGreaterThanOrEqual(12);
    expect(rw.words[0]).toMatchObject({ word: "apple", picture: apple.picture, src: world.id });
    expect(rw.sentences.length).toBeGreaterThanOrEqual(8);
  });

  it("returns no review world when nothing is due", () => {
    expect(makeReviewWorld(player(), "2026-12-02")).toBeNull();
  });

  it("keeps practice data through the sanitizer, and drops unknown words", () => {
    const p = player();
    noteAnswer(p, world.id, "apple", false, "2026-12-01");
    p.words["p5food|<script>"] = { box: 1, wrong: 1 };
    const clean = sanitizeProfile(p);
    expect(Object.keys(clean.words)).toEqual([`${world.id}|apple`]);
  });
});

describe("streak shields", () => {
  it("are earned by finishing all daily missions", () => {
    const p = player();
    for (const m of missions(p, "2026-12-01"))
      recordResult(p, worldById(m.u), { game: m.g, pct: 50, score: 0 }, "2026-12-01");
    expect(p.shields).toBe(1);
  });

  it("save the streak after one missed day", () => {
    const p = { ...player(), streak: 5, best: 5, last: "2026-12-01", shields: 1 };
    expect(liveStreak(p, "2026-12-03")).toBe(5);
    const r = recordResult(p, world, { game: "maze", pct: 50, score: 0 }, "2026-12-03");
    expect(r.shieldUsed).toBe(true);
    expect(p.streak).toBe(6);
    expect(p.shields).toBe(0);
    expect(p.frozen).toEqual(["2026-12-02"]);
  });

  it("do not save a streak after two missed days", () => {
    const p = { ...player(), streak: 5, last: "2026-12-01", shields: 2 };
    recordResult(p, world, { game: "maze", pct: 50, score: 0 }, "2026-12-04");
    expect(p.streak).toBe(1);
    expect(p.shields).toBe(2);
  });

  it("never go above two", () => {
    const p = { ...player(), shields: 2 };
    for (const m of missions(p, "2026-12-01"))
      recordResult(p, worldById(m.u), { game: m.g, pct: 50, score: 0 }, "2026-12-01");
    expect(p.shields).toBe(2);
  });
});

describe("time played", () => {
  it("adds up minutes per day, capped per game", () => {
    const p = player();
    recordResult(p, world, { game: "maze", pct: 50, score: 0, seconds: 120 }, "2026-12-01");
    recordResult(p, world, { game: "mem", pct: 50, score: 0, seconds: 99999 }, "2026-12-01");
    expect(p.time["2026-12-01"]).toBe(120 + 1800);
  });
});
