import { describe, it, expect } from "vitest";
import { isAppError } from "../src/ui/errorScreen.js";

const origin = "https://app.example";

describe("error screen filter", () => {
  it("ignores the harmless ResizeObserver notice that appears when scrolling an embedded page", () => {
    expect(
      isAppError({
        message: "ResizeObserver loop completed with undelivered notifications.",
        error: null,
        origin,
      }),
    ).toBe(false);
  });

  it("ignores cross-origin 'Script error.' events", () => {
    expect(isAppError({ message: "Script error.", error: null, origin })).toBe(false);
  });

  it("ignores errors from other scripts", () => {
    expect(
      isAppError({ message: "x", error: new Error("x"), filename: "https://other.site/host.js", origin }),
    ).toBe(false);
  });

  it("ignores non-Error rejections", () => {
    expect(isAppError({ error: "cancelled" })).toBe(false);
  });

  it("reports real errors from the app", () => {
    expect(
      isAppError({
        message: "boom",
        error: new TypeError("boom"),
        filename: origin + "/assets/index.js",
        origin,
      }),
    ).toBe(true);
    expect(isAppError({ error: new Error("boom") })).toBe(true);
  });
});
