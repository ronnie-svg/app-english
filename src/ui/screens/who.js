// Screen: "Who is playing today?" — pick a profile, create one or import one.

import { $, $$ } from "../../core/utils.js";
import { store, save } from "../../core/store.js";
import { LEVELS, DEFAULT_LEVEL } from "../../core/content.js";
import { liveStreak } from "../../core/progress.js";
import { importCode } from "../../core/profileCode.js";
import { band, flame } from "../components.js";
import { renderHome } from "./home.js";
import { renderFamilies } from "./families.js";
import { avatar, nickHtml, renderCreate } from "./create.js";
import { applySkin } from "../skin.js";

export function renderWho() {
  applySkin(null);
  const profiles = Object.entries(store.data.profiles);
  $("#app").innerHTML =
    band(
      `<h1>Who is playing today?</h1><p class="lead">Play games, learn English and keep your spark alive every day!</p>`,
      null,
      flame(3, true),
    ) +
    `<div class="wrap"><div class="grid">${profiles
      .map(
        ([id, p]) => `<button class="card" data-p="${id}">${avatar(p)}
        <span class="big" style="font-size:26px">${nickHtml(p)}</span>
        <span class="row" style="gap:8px"><span class="pill">${(LEVELS[p.level] || LEVELS[DEFAULT_LEVEL]).short}</span><span class="pill fire">${liveStreak(p)}-day streak</span></span></button>`,
      )
      .join("")}
    <button class="card newp" id="new"><span class="avac plus">+</span><span class="big" style="font-size:24px">New player</span></button></div>
    <details><summary>Do you have a profile on another device?</summary>
      <p class="note">Paste your profile code here. You can find it in "Settings" on the other device.</p>
      <textarea id="code" aria-label="Profile code"></textarea>
      <p class="row"><button class="btn" id="imp">Bring my profile</button><span class="msg" id="impMsg"></span></p></details>
    <p class="note">We only save a nickname, a picture and your points. No real names, ages or emails. <button class="link" id="fam">For families (privacy)</button></p></div>`;

  $$("[data-p]").forEach((b) => {
    b.onclick = () => {
      store.currentId = b.dataset.p;
      renderHome();
    };
  });
  $("#new").onclick = () => renderCreate();
  $("#fam").onclick = () => renderFamilies(renderWho);
  $("#imp").onclick = () => {
    try {
      const p = importCode($("#code").value);
      store.data.profiles[p.id] = p;
      save();
      store.currentId = p.id;
      renderHome();
    } catch {
      const m = $("#impMsg");
      m.textContent = "That code doesn't work. Copy all of it and try again.";
      m.className = "msg bad";
    }
  };
}
