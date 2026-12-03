import { describe, it, expect } from "vitest";
import {
  newProfile,
  liveStreak,
  recordResult,
  missions,
  starsFor,
  rankOf,
  nextUp,
} from "../src/core/progress.js";
import { LEVELS, worldById, playableWorlds, cefrOf } from "../src/core/content.js";

const player = () => newProfile({ id: "x", nick: "Rayo", ava: "🦊", level: "p5" });
const world = LEVELS.p5.worlds[0];

describe("streak", () => {
  it("starts at 1 and grows on consecutive days", () => {
    const p = player();
    recordResult(p, world, { game: "maze", pct: 100, score: 10 }, "2026-12-01");
    expect(p.streak).toBe(1);
    recordResult(p, world, { game: "mem", pct: 100, score: 10 }, "2026-12-02");
    expect(p.streak).toBe(2);
  });

  it("does not grow twice on the same day", () => {
    const p = player();
    recordResult(p, world, { game: "maze", pct: 100, score: 10 }, "2026-12-01");
    const r = recordResult(p, world, { game: "mem", pct: 100, score: 10 }, "2026-12-01");
    expect(p.streak).toBe(1);
    expect(r.streakUp).toBe(false);
  });

  it("resets after a missed day", () => {
    const p = player();
    recordResult(p, world, { game: "maze", pct: 100, score: 10 }, "2026-12-01");
    recordResult(p, world, { game: "maze", pct: 100, score: 10 }, "2026-12-03");
    expect(p.streak).toBe(1);
    expect(p.best).toBe(1);
  });

  it("shows 0 when the child did not play yesterday or today", () => {
    const p = { ...player(), last: "2026-11-01", streak: 5 };
    expect(liveStreak(p, "2026-12-02")).toBe(0);
  });
});

describe("stars and points", () => {
  it("maps percentages to stars", () => {
    expect([0, 35, 65, 90, 100].map(starsFor)).toEqual([0, 1, 2, 3, 3]);
  });

  it("keeps the best stars and counts plays", () => {
    const p = player();
    recordResult(p, world, { game: "maze", pct: 100, score: 10 }, "2026-12-01");
    recordResult(p, world, { game: "maze", pct: 10, score: 1 }, "2026-12-01");
    expect(p.stats[world.id].maze).toMatchObject({ plays: 2, stars: 3 });
  });

  it("adds a daily bonus the first game of the day", () => {
    const p = player();
    const r = recordResult(p, world, { game: "maze", pct: 0, score: 5 }, "2026-12-01");
    expect(r.points).toBeGreaterThanOrEqual(25);
  });
});

describe("missions", () => {
  it("gives three missions with different games", () => {
    const p = player();
    const list = missions(p, "2026-12-01");
    expect(list).toHaveLength(3);
    expect(new Set(list.map((m) => m.g)).size).toBe(3);
  });

  it("keeps the same missions during the day", () => {
    const p = player();
    expect(missions(p, "2026-12-01")).toBe(missions(p, "2026-12-01"));
  });

  it("awards the all-missions bonus once", () => {
    const p = player();
    const list = missions(p, "2026-12-01");
    let last;
    for (const m of list) {
      last = recordResult(p, worldById(m.u), { game: m.g, pct: 50, score: 0 }, "2026-12-01");
    }
    expect(last.missionLine).toContain("All missions");
    expect(p.misHero).toBe(true);
    expect(nextUp(p, "2026-12-01").mission).toBeUndefined();
  });
});

describe("player rank", () => {
  it("starts as Tiny Spark and levels up with XP", () => {
    expect(rankOf(0)).toMatchObject({ n: 1, rank: "Tiny Spark" });
    expect(rankOf(50).n).toBe(2);
  });
});

describe("level-appropriate missions", () => {
  it("never sends a player to extra worlds above their level", () => {
    const order = ["A1", "A2", "B1", "B2", "C1", "C2"];
    for (const level of Object.keys(LEVELS)) {
      const p = { ...player(), level };
      const mine = order.indexOf(LEVELS[level].cefr);
      expect(playableWorlds(p).every((w) => order.indexOf(cefrOf(w)) <= mine)).toBe(true);
    }
  });

  it("gives a C2 player only their own school worlds plus fitting extras", () => {
    const p = { ...player(), level: "c2" };
    expect(
      playableWorlds(p).every((w) => ["B2", "C1", "C2"].includes(cefrOf(w)) || LEVELS.c2.worlds.includes(w)),
    ).toBe(true);
    expect(missions(p, "2026-12-01")).toHaveLength(3);
  });
});
