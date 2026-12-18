// Screen: one world — choose one of the five games.

import { $, $$, esc } from "../../core/utils.js";
import { me } from "../../core/store.js";
import { cefrOf, gamesFor } from "../../core/content.js";
import { missions, stat, worldStars } from "../../core/progress.js";
import { sfx } from "../../services/audio.js";
import { band, starsOf } from "../components.js";
import { play } from "../../games/registry.js";
import { renderHome } from "./home.js";
import { emo, ui } from "../icons.js";

export function renderWorld(world) {
  const p = me();
  p.rush = p.rush || {};
  const todays = missions(p);
  $("#app").innerHTML =
    band(
      `<h1>${esc(world.title)}</h1><p class="lead">${esc(world.description)}</p>
      <p class="row" style="margin-top:12px"><span class="cefr big">${cefrOf(world)}</span><span class="pill">${worldStars(p, world)} / ${gamesFor(world).length * 3} stars</span></p>`,
      "Back to worlds",
      `<span class="worldem" style="--c:${world.color}">${emo(world.icon)}</span>`,
    ) +
    `<div class="wrap"><h2 style="margin-top:22px">Choose a game</h2><div class="games">${gamesFor(world)
      .map((g) => {
        const s = stat(p, world.id, g.id);
        const isMission = todays.some((x) => x.u === world.id && x.g === g.id && !x.done);
        const record = g.id === "rush" && p.rush[world.id] ? ` Your record: ${p.rush[world.id]}.` : "";
        return `<button class="gcard" data-g="${g.id}" style="--c:${g.color}">
        <span class="row" style="justify-content:space-between"><span class="em">${ui(g.icon)}</span>${starsOf(s.stars)}</span>
        ${isMission ? `<span class="tag">Today's mission</span>` : ""}
        <span class="lvl">${g.difficulty} · played ${s.plays}×</span><h3>${g.title}</h3>
        <span class="note">${g.description}${record}</span></button>`;
      })
      .join("")}</div>
    <p class="note">Finish any game to keep your daily streak.</p></div>`;

  $("#back").onclick = renderHome;
  $$("[data-g]").forEach((b) => {
    b.onclick = () => {
      sfx("tap");
      play(b.dataset.g, world);
    };
  });
}
