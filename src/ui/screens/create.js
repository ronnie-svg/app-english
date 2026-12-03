// Screen: create a player (avatar + nickname + CEFR level). No personal data.

import { $, $$, cleanNick, newId } from "../../core/utils.js";
import { store, save } from "../../core/store.js";
import { LEVELS, DEFAULT_LEVEL } from "../../core/content.js";
import { AVATARS } from "../../core/catalog.js";
import { newProfile } from "../../core/progress.js";
import { band } from "../components.js";
import { renderHome } from "./home.js";
import { renderWho } from "./who.js";
import { emo } from "../icons.js";

export function renderCreate() {
  let ava = AVATARS[Math.floor(Math.random() * AVATARS.length)];
  let level = DEFAULT_LEVEL;
  $("#app").innerHTML =
    band(
      `<h1 style="margin-top:18px">Create your player</h1><p>Choose a picture and a nickname. That's all!</p>`,
      "Back",
    ) +
    `<div class="wrap">
    <h2 class="h3" style="margin-top:22px">1. Your picture</h2>
    <div class="avas">${AVATARS.map((a) => `<button data-a="${a}" class="${a === ava ? "sel" : ""}" aria-label="Avatar ${a}">${emo(a)}</button>`).join("")}</div>
    <h2 class="h3">2. Your nickname</h2><p class="note">Make up a nickname. Don't use your real name.</p>
    <input class="txt" id="nick" maxlength="12" placeholder="For example: Thunder" autocomplete="off">
    <h2 class="h3" style="margin-top:22px">3. Choose your level</h2>
    <p class="note">Levels follow the CEFR (Common European Framework): A1 = beginner → C2 = near-native. Not sure? Start with the level of your school year. You can change it later.</p>
    <div class="grid">${Object.values(LEVELS)
      .map(
        (l) => `<button class="card lvlcard${l.id === level ? " sel" : ""}" data-l="${l.id}">
        <span class="row" style="justify-content:space-between"><span class="big" style="font-size:24px">${l.label.split(" · ")[0]}</span><span class="cefr big">${l.cefr}</span></span>
        <span style="font-weight:700">${l.canDo}</span>
        <span class="note">Usually: ${l.course} · ${l.cambridge}</span>
        <span class="note">Books like: ${l.books}</span></button>`,
      )
      .join("")}</div>
    <p class="row"><button class="btn tom" id="go" disabled>Let's play!</button><span class="msg bad" id="err"></span></p></div>`;

  $("#back").onclick = renderWho;
  $$("[data-a]").forEach((b) => {
    b.onclick = () => {
      ava = b.dataset.a;
      $$("[data-a]").forEach((x) => x.classList.toggle("sel", x === b));
    };
  });
  $$("[data-l]").forEach((b) => {
    b.onclick = () => {
      level = b.dataset.l;
      $$("[data-l]").forEach((x) => x.classList.toggle("sel", x === b));
    };
  });
  $("#nick").oninput = (e) => {
    $("#go").disabled = !cleanNick(e.target.value);
  };
  $("#go").onclick = () => {
    const nick = cleanNick($("#nick").value);
    if (!nick) return;
    if (Object.values(store.data.profiles).some((p) => p.nick.toLowerCase() === nick.toLowerCase())) {
      $("#err").textContent = "That nickname is already on this device.";
      return;
    }
    const id = newId();
    store.data.profiles[id] = newProfile({ id, nick, ava, level });
    save();
    store.currentId = id;
    renderHome();
  };
}
