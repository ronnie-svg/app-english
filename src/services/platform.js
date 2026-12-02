// Optional platform features when the app runs as a Claude artifact:
// - a Claude voice for reading English aloud
// - saving progress in the owner's account (so it follows them across devices)
// Outside Claude (e.g. on Vercel) `window.claude` does not exist and the app
// simply uses the browser voice and localStorage.

import { store, save, setRemote, replaceData } from "../core/store.js";
import { setClaudeVoice } from "./speech.js";

const REMOTE_DOC = "progress2";

export async function initPlatform({ onRemoteData }) {
  const claude = typeof window !== "undefined" ? window.claude : undefined;
  if (!claude || typeof claude.use !== "function") return;

  try {
    setClaudeVoice(await claude.use("tts"));
  } catch {}

  try {
    const db = await claude.use("db");
    const user = db && (await claude.use("user"));
    if (!db || !user) return;
    const id = await user.id();
    const ref = db.collection("data/users/" + id).doc(REMOTE_DOC);
    setRemote(ref);
    const r = await ref.get();
    const d = r && (typeof r.data === "function" ? r.data() : r);
    if (d && d.profiles && (d.updated || 0) > (store.data.updated || 0)) {
      replaceData(d);
      onRemoteData();
    } else if (store.data.updated) save();
  } catch {
    setRemote(null);
  }
}
