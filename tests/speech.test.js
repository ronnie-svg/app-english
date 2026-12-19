import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// A fake device voice (speechSynthesis) that records what it was asked to say.
function fakeDevice({ starts = true } = {}) {
  const said = [];
  const synth = {
    speaking: false,
    pending: false,
    getVoices: () => [{ lang: "es-ES" }, { lang: "en-GB", name: "Daniel" }],
    addEventListener() {},
    cancel() {},
    resume() {},
    speak(u) {
      said.push(u);
      if (starts) u.onstart?.();
    },
  };
  globalThis.window = { speechSynthesis: synth };
  globalThis.SpeechSynthesisUtterance = function (text) {
    this.text = text;
  };
  return said;
}

const load = async () => {
  vi.resetModules();
  return import("../src/services/speech.js");
};

describe("speech", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    delete globalThis.window;
    delete globalThis.SpeechSynthesisUtterance;
  });

  it("uses an English device voice when there is no Claude voice", async () => {
    const said = fakeDevice();
    const s = await load();
    s.say("apple");
    expect(said[0].text).toBe("apple");
    expect(said[0].lang).toBe("en-GB");
    expect(s.canSay()).toBe(true);
  });

  it("falls back to the device voice when the Claude voice fails", async () => {
    const said = fakeDevice();
    const s = await load();
    s.setClaudeVoice({ speak: () => Promise.reject({ code: "unavailable" }), stop() {} });
    s.say("tiger");
    await vi.runAllTimersAsync();
    expect(said.map((u) => u.text)).toEqual(["tiger"]);
  });

  it("falls back when the Claude voice stays silent", async () => {
    const said = fakeDevice();
    const s = await load();
    s.setClaudeVoice({ speak: () => new Promise(() => {}), stop() {}, onState() {} });
    s.say("river");
    await vi.advanceTimersByTimeAsync(3000);
    expect(said.map((u) => u.text)).toEqual(["river"]);
  });

  it("does not fall back when a newer word replaces the old one", async () => {
    const said = fakeDevice();
    const s = await load();
    s.setClaudeVoice({ speak: () => Promise.reject({ code: "interrupted" }), stop() {} });
    s.say("one");
    s.say("two");
    await vi.runAllTimersAsync();
    expect(said.map((u) => u.text)).toEqual(["two"]);
  });

  it("shows one tip when nothing can be heard", async () => {
    fakeDevice({ starts: false });
    const s = await load();
    const tip = vi.fn();
    s.onSpeechProblem(tip);
    s.say("cat");
    s.say("dog");
    await vi.advanceTimersByTimeAsync(5000);
    expect(tip).toHaveBeenCalledTimes(1);
  });
});

describe("which voice was heard", () => {
  afterEach(() => {
    delete globalThis.window;
    delete globalThis.SpeechSynthesisUtterance;
  });
  it("reports the device voice after it speaks", async () => {
    fakeDevice();
    const s = await load();
    s.say("hello");
    expect(s.lastVoice()).toBe("device");
  });
});
