// Short sound effects generated with the Web Audio API (no audio files needed).

import { soundOn, volume } from "../core/store.js";

const SOUNDS = {
  ok: [
    [660, 0, 0.09],
    [990, 0.08, 0.14],
  ],
  bad: [
    [220, 0, 0.18, "sawtooth"],
    [180, 0.1, 0.2, "sawtooth"],
  ],
  eat: [[520, 0, 0.06]],
  win: [
    [523, 0, 0.1],
    [659, 0.1, 0.1],
    [784, 0.2, 0.1],
    [1047, 0.3, 0.25],
  ],
  hurt: [
    [300, 0, 0.12, "square"],
    [200, 0.1, 0.18, "square"],
  ],
  tap: [[880, 0, 0.04]],
  flip: [[440, 0, 0.05]],
};

let ctx = null;

/**
 * Phones only play sound after a touch, and iPhones mute web sound with the silent switch.
 * On the first touch we create/resume the audio and ask for "playback" audio (Safari 17+),
 * which plays like a video: with the switch on silent too, and at full media volume.
 */
export function unlockAudio() {
  try {
    if (navigator.audioSession) navigator.audioSession.type = "playback";
  } catch {}
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state !== "running") ctx.resume();
  } catch {}
}
if (typeof window !== "undefined") {
  const once = () => {
    unlockAudio();
    window.removeEventListener("pointerdown", once, true);
    window.removeEventListener("keydown", once, true);
  };
  window.addEventListener("pointerdown", once, true);
  window.addEventListener("keydown", once, true);
}

/** Play a named effect: ok, bad, eat, win, hurt, tap, flip. */
export function sfx(kind) {
  if (!soundOn()) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state !== "running") ctx.resume();
    const t = ctx.currentTime;
    const peak = Math.max(0.0002, 0.25 * volume());
    (SOUNDS[kind] || []).forEach(([freq, delay, length, wave]) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = wave || "triangle";
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t + delay);
      g.gain.exponentialRampToValueAtTime(peak, t + delay + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + delay + length);
      o.connect(g).connect(ctx.destination);
      o.start(t + delay);
      o.stop(t + delay + length + 0.02);
    });
  } catch {}
}
