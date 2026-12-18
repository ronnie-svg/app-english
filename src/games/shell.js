// Common frame for the text games: top bar with Exit, title, info and help.

import { $, esc } from "../core/utils.js";
import { howTo } from "../ui/howTo.js";
import { renderWorld } from "../ui/screens/world.js";
import { emo, ui } from "../ui/icons.js";

/**
 * @param {object} world
 * @param {{id:string,title:string}} game
 * @param {string} body HTML for the game area
 * @param {{onQuit?:Function, onHelpOpen?:Function, onHelpClose?:Function}} [opts]
 */
export function gameShell(world, game, body, opts = {}) {
  window.scrollTo(0, 0); // games start at the top, with Exit and Pause in view
  $("#app").innerHTML =
    `<div class="wrap game" style="--c:${world.color}"><h1 class="sr-only">${esc(game.title)} · ${esc(world.title)}</h1>
    <div class="hud"><button class="back" id="quit">← Exit</button>
      <span class="pill strong">${emo(world.icon)} ${esc(game.title)}</span><span class="pill" id="info"></span>
      <button class="iconb" id="hp" aria-label="How to play">${ui("question")}</button></div>${body}</div>`;
  $("#quit").onclick = () => {
    opts.onQuit?.();
    renderWorld(world);
  };
  $("#hp").onclick = () => {
    if (document.querySelector(".modal")) return;
    opts.onHelpOpen?.();
    howTo(game.id, () => opts.onHelpClose?.(), true);
  };
}
