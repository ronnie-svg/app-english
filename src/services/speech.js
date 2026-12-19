// Text-to-speech for English words and sentences.
//
// Order of preference:
// 1. the Claude voice, when the app runs as a Claude artifact;
// 2. the device's own voice (speechSynthesis), with an English voice if the device has one.
// If the Claude voice fails or stays silent, we fall back to the device voice. If nothing
// can be heard, the player gets one friendly tip (volume / silent switch) instead of silence.

const CLAUDE_TIMEOUT = 2500; // ms without the Claude voice starting → use the device voice
const DEVICE_TIMEOUT = 2000; // ms without the device voice starting → show the tip

let claudeVoice = null;
let claudeSpeaking = false;
let claudeFailures = 0;
let onProblem = () => {};
let warned = false;
let turn = 0; // the newest say() call; older ones never trigger a fallback
let engine = "none"; // which voice was last heard: "claude", "device" or "none"

/** Which voice spoke last ("claude", "device" or "none"), for the sound test in Settings. */
export const lastVoice = () => engine;

export const setClaudeVoice = (tts) => {
  claudeVoice = tts;
  if (tts && typeof tts.onState === "function") {
    tts.onState(({ state }) => {
      claudeSpeaking = state === "speaking";
      if (claudeSpeaking) engine = "claude";
    });
  }
};

/** Called once when the app cannot make any sound, so the UI can show a tip. */
export const onSpeechProblem = (fn) => {
  onProblem = fn;
};

const problem = () => {
  engine = "none";
  if (warned) return;
  warned = true;
  onProblem();
};

const synth = () =>
  typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis : null;

function englishVoice() {
  const s = synth();
  const voices = s ? s.getVoices() : [];
  return (
    voices.find((v) => /^en[-_]GB/i.test(v.lang)) ||
    voices.find((v) => /^en[-_](US|IE|AU)/i.test(v.lang)) ||
    voices.find((v) => /^en/i.test(v.lang)) ||
    null
  );
}

// Voices load asynchronously on most phones: ask early so they are ready on the first tap.
if (synth()) {
  synth().getVoices();
  synth().addEventListener?.("voiceschanged", () => synth().getVoices());
}

function sayWithDevice(text) {
  const s = synth();
  if (!s || typeof SpeechSynthesisUtterance === "undefined") return problem();
  try {
    const u = new SpeechSynthesisUtterance(text);
    const v = englishVoice();
    if (v) u.voice = v;
    u.lang = v ? v.lang : "en-GB";
    u.rate = 0.9;
    let started = false;
    u.volume = 1;
    u.onstart = () => {
      started = true;
      engine = "device";
    };
    u.onerror = (e) => {
      if (e.error !== "interrupted" && e.error !== "canceled") problem();
    };
    if (s.speaking || s.pending) s.cancel();
    s.resume(); // Chrome on Android sometimes stays paused
    s.speak(u);
    setTimeout(() => {
      if (!started && !s.speaking) problem();
    }, DEVICE_TIMEOUT);
  } catch {
    problem();
  }
}

export function say(text) {
  if (!claudeVoice || claudeFailures >= 2) return sayWithDevice(text);
  let done = false;
  const mine = ++turn;
  const fallback = () => {
    if (done || mine !== turn) return;
    done = true;
    claudeFailures++;
    try {
      claudeVoice.stop?.();
    } catch {}
    sayWithDevice(text);
  };
  claudeSpeaking = false;
  const timer = setTimeout(() => !claudeSpeaking && fallback(), CLAUDE_TIMEOUT);
  claudeVoice
    .speak(text, { language: "en", rate: 0.9 })
    .then(() => {
      done = true;
      claudeFailures = 0;
      engine = "claude";
      clearTimeout(timer);
    })
    .catch((err) => {
      clearTimeout(timer);
      const code = err && err.code;
      if (code === "busy" || code === "viewer_stopped") return; // a newer word replaced it
      if (code === "not_granted") claudeFailures = 2; // the viewer turned the Claude voice off
      fallback();
    });
}

/** True if the app can try to speak. Listening questions are only used when it can. */
export const canSay = () => !!claudeVoice || !!synth();
