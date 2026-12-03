// "How to play" card, shown the first time a child opens a game (or from the ? button).

import { gameById, HOW_TO } from "../core/catalog.js";
import { me, save } from "../core/store.js";
import { sfx } from "../services/audio.js";
import { ui } from "./icons.js";

export function howTo(gameId, onDone, force = false) {
  const p = me();
  p.seen = p.seen || {};
  if (p.seen[gameId] && !force) return onDone();
  if (document.querySelector(".modal")) return; // already open
  const g = gameById(gameId);
  const d = document.createElement("div");
  d.className = "modal";
  d.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="mh" style="--c:${g.color}">
    <span class="medal2">${ui(g.icon)}</span>
    <h2 id="mh" style="margin:6px 0 10px!important">How to play ${g.title}</h2>
    <ol class="steps">${HOW_TO[gameId].map((s) => `<li>${s}</li>`).join("")}</ol>
    <button class="btn tom big" id="gotit">Got it! Let's go</button></div>`;
  document.body.appendChild(d);
  const b = d.querySelector("#gotit");
  b.focus();
  b.onclick = () => {
    sfx("tap");
    d.remove();
    p.seen[gameId] = true;
    save();
    onDone();
  };
}
