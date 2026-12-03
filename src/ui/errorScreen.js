// Friendly screen for unexpected errors, so a child never sees a blank page.
// Only real errors from the app trigger it: harmless browser notices (like
// "ResizeObserver loop…", common when the page is embedded and resized while
// scrolling) and errors coming from other scripts are ignored.

import { emo } from "./icons.js";

let shown = false;

const HARMLESS = [/ResizeObserver loop/i, /^Script error\.?$/i, /Non-Error promise rejection/i];

/** Decide if an error/rejection event is a real app error worth interrupting the child. */
export function isAppError({ message = "", error, filename = "", origin = "" } = {}) {
  const text = String(message || (error && error.message) || "");
  if (HARMLESS.some((re) => re.test(text))) return false;
  if (!(error instanceof Error)) return false; // no real Error object: host/browser notice
  if (filename && origin && !filename.startsWith(origin) && !filename.startsWith("blob:")) return false; // another script
  return true;
}

export function showError(err, goHome) {
  console.error(err);
  if (shown) return;
  shown = true;
  const d = document.createElement("div");
  d.className = "modal";
  d.innerHTML = `<div class="sheet" role="alertdialog" aria-modal="true" aria-labelledby="eh" style="--c:#ff5a36">
    <span class="medal2">${emo("🙈")}</span>
    <h2 id="eh" style="margin:6px 0 10px!important">Oops! Something went wrong</h2>
    <p>Don't worry, your points and your streak are safe.</p>
    <p class="row" style="justify-content:center"><button class="btn tom big" id="errHome">Back to start</button><button class="btn ghost" id="errReload">Reload</button></p></div>`;
  document.body.appendChild(d);
  const close = () => {
    d.remove();
    shown = false;
  };
  d.querySelector("#errHome").onclick = () => {
    close();
    try {
      goHome();
    } catch {
      location.reload();
    }
  };
  d.querySelector("#errReload").onclick = () => location.reload();
  d.querySelector("#errHome").focus();
}
