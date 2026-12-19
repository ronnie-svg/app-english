import { describe, it, expect } from "vitest";
import { sanitizeProfile, sanitizeData } from "../src/core/schema.js";
import { importCode, exportCode } from "../src/core/profileCode.js";

const evil = {
  nick: "Hacker<script>",
  ava: "<img src=x onerror=alert(1)>",
  level: "p5",
  xp: '<img src=x onerror="alert(1)">',
  best: "<b>9</b>",
  streak: -5,
  days: ["2026-12-01", "<script>"],
  done: { p5day: "3", "<bad>": 1 },
  stats: { p5day: { maze: { plays: "2", stars: 99 }, hack: {} }, nope: {} },
  track: "javascript:alert(1)",
  extra: "should disappear",
};

describe("schema", () => {
  it("turns every field into a safe value of the right type", () => {
    const p = sanitizeProfile(evil);
    expect(p.nick).toBe("Hackerscript");
    expect(p.ava).toBe("🦊");
    expect(p.xp).toBe(0);
    expect(p.best).toBe(0);
    expect(p.streak).toBe(0);
    expect(p.days).toEqual(["2026-12-01"]);
    expect(p.done).toEqual({ p5day: 3 });
    expect(p.stats).toEqual({ p5day: { maze: { plays: 2, stars: 3, last: "" } } });
    expect(p.track).toBe("school");
    expect(p).not.toHaveProperty("extra");
  });

  it("rejects a profile without a nickname", () => {
    expect(() => sanitizeProfile({ nick: "!!!" })).toThrow();
  });

  it("repairs old or broken saved data instead of crashing", () => {
    const d = sanitizeData({ profiles: { a: { nick: "X", ava: "🦊", level: "zz" }, b: null, c: "oops" } });
    expect(Object.keys(d.profiles)).toEqual(["a"]);
    expect(d.profiles.a.level).toBe("p5");
    expect(d.profiles.a.days).toEqual([]);
  });

  it("survives garbage", () => {
    expect(sanitizeData("nope").profiles).toEqual({});
    expect(sanitizeData(null).profiles).toEqual({});
  });
});

describe("profile codes", () => {
  it("round-trips a profile", () => {
    const p = sanitizeProfile({ id: "abc123", nick: "Rayo", ava: "🐼", level: "e1", xp: 120 });
    expect(importCode(exportCode(p))).toEqual(p);
  });

  it("cleans a malicious code", () => {
    const code = "TX1-" + btoa(unescape(encodeURIComponent(JSON.stringify(evil))));
    expect(importCode(code).xp).toBe(0);
  });

  it("rejects nonsense", () => {
    expect(() => importCode("hello")).toThrow();
  });
});

describe("volume setting", () => {
  it("keeps a valid volume and drops a broken one", () => {
    expect(sanitizeData({ profiles: {}, volume: 0.4 }).volume).toBe(0.4);
    expect(sanitizeData({ profiles: {}, volume: 7 }).volume).toBeUndefined();
    expect(sanitizeData({ profiles: {}, volume: "<b>" }).volume).toBeUndefined();
  });
});
