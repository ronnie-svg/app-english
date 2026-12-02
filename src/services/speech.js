// Text-to-speech for English words and sentences.
// Uses the Claude voice when running as a Claude artifact, otherwise the browser's voice.

let claudeVoice = null;
export const setClaudeVoice = (tts) => {
  claudeVoice = tts;
};

export function say(text) {
  if (claudeVoice) {
    claudeVoice.speak(text, { language: "en", rate: 0.9 }).catch(() => {});
    return;
  }
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-GB";
    u.rate = 0.9;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  } catch {}
}

export const canSay = () => !!claudeVoice || (typeof window !== "undefined" && "speechSynthesis" in window);
