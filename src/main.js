// App entry point.

import "./styles/index.css";
import { store, loadLocal } from "./core/store.js";
import { initPlatform } from "./services/platform.js";
import { renderWho } from "./ui/screens/who.js";
import { renderHome } from "./ui/screens/home.js";

loadLocal();
renderWho();

// When running as a Claude artifact, use the Claude voice and sync progress.
initPlatform({
  onRemoteData: () => {
    if (document.querySelector("#cv")) return; // don't interrupt a running maze
    if (store.currentId && store.data.profiles[store.currentId]) renderHome();
    else renderWho();
  },
});
