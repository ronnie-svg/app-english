// Screen shown after every game: streak, stars, points, mission and what to play next.

import { $, esc } from "../../core/utils.js";
import { me, save } from "../../core/store.js";
import { worldById } from "../../core/content.js";
import { gameById } from "../../core/catalog.js";
import { nextUp, recordResult } from "../../core/progress.js";
import { sfx } from "../../services/audio.js";
import { confetti } from "../../services/fx.js";
import { flame } from "../components.js";
import { play } from "../../games/registry.js";
import { renderHome } from "./home.js";

/**
 * @param {object} world
 * @param {{game:string,pct:number,score:number,ok:number,total:number,title:string,line?:string,again:Function}} r
 */
export function finish(world, r) {
  const p = me();
  const res = recordResult(p, world, r);
  save();
  const nx = nextUp(p);
  const heading = res.streakUp
    ? res.was > 0
      ? `${p.streak}-day streak!`
      : "Your spark is on!"
    : esc(r.title);
  const summary = r.line ? `${esc(r.line)} · ` : `${r.ok} of ${r.total} right first time · `;
  const starLine = res.newStars
    ? `+${res.newStars} new ${res.newStars > 1 ? "stars" : "star"}!`
    : res.stars < 3
      ? "Get 3 stars to master this game."
      : "Best result!";

  $("#app").innerHTML = `<div class="wrap result"><div class="pop">${flame(p.streak, true)}</div>
    <h1>${heading}</h1>
    ${res.streakUp ? `<p style="font-size:19px;margin-bottom:0"><b>${esc(r.title)}</b></p>` : ""}
    <p style="font-size:19px">${summary}+${res.points} points${res.streakUp ? " (with a 20-point daily bonus)" : ""}</p>
    <p class="bigstars" aria-label="${res.stars} of 3 stars">${[0, 1, 2].map((i) => `<span class="${i < res.stars ? "on" : ""}" style="animation-delay:${0.3 + i * 0.25}s">★</span>`).join("")}</p>
    <p class="note" style="margin-top:2px">${starLine}</p>
    ${res.missionLine ? `<p class="msg ok">${res.missionLine}</p>` : ""}
    <p class="note">${res.streakUp ? "Today counts for your streak. Come back tomorrow!" : "Today already counts for your streak. Playing more gives you more points!"}</p>
    ${nx ? `<p class="note" style="margin-bottom:6px">Next: ${gameById(nx.g).icon} ${gameById(nx.g).title} in ${worldById(nx.u).icon} ${esc(worldById(nx.u).title)}</p>` : ""}
    <p class="row" style="justify-content:center">
      ${nx ? `<button class="btn tom big" id="nxt">${nx.mission ? "Next mission ▶" : "Next challenge ▶"}</button>` : ""}
      <button class="btn ${nx ? "ghost" : "tom"}" id="again">Play again</button>
      <button class="btn ghost" id="home2">Home</button></p></div>`;

  sfx(res.stars >= 2 || res.streakUp ? "win" : "ok");
  confetti(res.stars >= 2 ? 140 : 70);
  $("#again").onclick = r.again;
  $("#home2").onclick = renderHome;
  if ($("#nxt")) {
    $("#nxt").onclick = () => play(nx.g, worldById(nx.u));
    $("#nxt").focus();
  } else $("#again").focus();
}
