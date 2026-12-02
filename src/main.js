// App entry point.

import "./styles/fonts.js";
import "./styles/index.css";
import { store, loadLocal } from "./core/store.js";
import { initPlatform } from "./services/platform.js";
import { renderWho } from "./ui/screens/who.js";
import { renderHome } from "./ui/screens/home.js";
import { showError } from "./ui/errorScreen.js";

const goHome = () => {
  document.querySelectorAll(".modal").forEach((m) => m.remove());
  if (store.currentId && store.data.profiles[store.currentId]) renderHome();
  else renderWho();
};

window.addEventListener("error", (e) => showError(e.error || e.message, goHome));
window.addEventListener("unhandledrejection", (e) => showError(e.reason, goHome));

try {
  loadLocal();
  renderWho();
} catch (err) {
  showError(err, goHome);
}

// When running as a Claude artifact, use the Claude voice and sync progress.
initPlatform({
  onRemoteData: () => {
    if (document.querySelector("#cv")) return; // don't interrupt a running maze
    goHome();
  },
});
