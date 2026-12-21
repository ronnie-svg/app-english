import { describe, it, expect } from "vitest";
import { SKINS } from "../src/core/catalog.js";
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

describe("personal look", () => {
  const base = { id: "abcdef12", nick: "Rayo", ava: "🦊", level: "p5" };
  const pic = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ==";
  it("keeps a small own picture, a known skin and bigger text", () => {
    const p = sanitizeProfile({ ...base, photo: pic, skin: "forest", bigText: true });
    expect([p.photo, p.skin, p.bigText]).toEqual([pic, "forest", true]);
  });
  it("drops anything that is not a safe small picture", () => {
    for (const photo of [
      "javascript:alert(1)",
      "data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=",
      'data:image/png;base64,AAA" onerror="alert(1)',
      "data:image/png;base64," + "A".repeat(90000),
    ])
      expect(sanitizeProfile({ ...base, photo }).photo).toBeUndefined();
    expect(sanitizeProfile({ ...base, skin: "<b>" }).skin).toBeUndefined();
  });
  it("never puts the own picture in a family code", () => {
    const code = exportCode({ ...base, photo: pic, xp: 5 });
    expect(importCode(code).photo).toBeUndefined();
    expect(importCode(code).xp).toBe(5);
  });
});

describe("name letter style", () => {
  const base = { id: "abcdef12", nick: "Rayo", ava: "🦊", level: "p5" };
  it("keeps a known style and drops unknown ones", () => {
    expect(sanitizeProfile({ ...base, nameFont: "pixel" }).nameFont).toBe("pixel");
    expect(sanitizeProfile({ ...base, nameFont: "comic<script>" }).nameFont).toBeUndefined();
    expect(sanitizeProfile({ ...base, nameFont: "classic" }).nameFont).toBeUndefined();
  });
});

describe("app colours are readable", () => {
  const lum = (h) => {
    const c = [1, 3, 5]
      .map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
      .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const ratio = (a, b) => {
    const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
    return (x + 0.05) / (y + 0.05);
  };
  it.each(SKINS.map((s) => [s.id, s]))(
    "%s: white text, highlights and accents stand out on the header",
    (_id, s) => {
      expect(ratio(s.tone === "light" ? "#10243a" : "#ffffff", s.band)).toBeGreaterThanOrEqual(7);
      expect(ratio(s.glow, s.band)).toBeGreaterThanOrEqual(4.5);
      expect(ratio(s.accent, s.band)).toBeGreaterThanOrEqual(3);
    },
  );
  it("has light colours too", () =>
    expect(SKINS.filter((s) => s.tone === "light").length).toBeGreaterThanOrEqual(6));
  it("has unique ids", () => expect(new Set(SKINS.map((s) => s.id)).size).toBe(SKINS.length));
});
