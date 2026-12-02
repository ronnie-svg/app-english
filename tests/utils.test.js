import { describe, it, expect } from "vitest";
import { norm, cleanNick, esc, shuffle, addDays } from "../src/core/utils.js";

describe("utils", () => {
  it("normalises answers", () => {
    expect(norm("  I’m   OK! ")).toBe("i'm ok");
  });

  it("cleans nicknames", () => {
    expect(cleanNick("<b>Rayo!!</b> 123456789")).toBe("bRayob 12345");
  });

  it("escapes HTML", () => {
    expect(esc(`<a href="x">'&'</a>`)).toBe("&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;");
  });

  it("shuffles without losing items", () => {
    expect(shuffle([1, 2, 3, 4]).sort()).toEqual([1, 2, 3, 4]);
  });

  it("adds days across months", () => {
    expect(addDays(1, new Date("2026-11-30T12:00"))).toBe("2026-12-01");
  });
});
