// Screen: create or edit a player (picture or own image, colour, app colours, nickname, level).
// No personal data: the own image is shrunk to 160×160 and stays with the player on this device.

import { $, $$, cleanNick, esc, newId } from "../../core/utils.js";
import { store, save } from "../../core/store.js";
import { LEVELS, DEFAULT_LEVEL } from "../../core/content.js";
import { AVATARS, AVATAR_COLORS, NAME_FONTS, SKINS } from "../../core/catalog.js";
import { applySkin, pictureFromFile } from "../skin.js";
import { newProfile } from "../../core/progress.js";
import { band } from "../components.js";
import { renderHome } from "./home.js";
import { renderWho } from "./who.js";
import { emo } from "../icons.js";

/** The avatar circle, with the player's colour. */
export const avatar = (p, size = "") =>
  `<span class="avac${size ? " " + size : ""}" style="background:${p.color || "#fff"}">${
    p.photo ? `<img src="${p.photo}" alt="">` : emo(p.ava)
  }</span>`;

/** The nickname in the player's chosen letter style. */
export const nickHtml = (p) => {
  const f = NAME_FONTS.find((x) => x.id === p.nameFont);
  return f && f.id !== "classic" ? `<span class="nick nf-${f.id}">${esc(p.nick)}</span>` : esc(p.nick);
};

/** @param {object} [editing] the profile to edit; without it, a new player is created. */
export function renderCreate(editing) {
  let ava = editing ? editing.ava : AVATARS[Math.floor(Math.random() * AVATARS.length)];
  let color = editing ? editing.color || "" : AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
  let level = editing ? editing.level : DEFAULT_LEVEL;
  let photo = editing ? editing.photo || "" : "";
  let skin = editing ? editing.skin || SKINS[0].id : SKINS[0].id;
  let bigText = editing ? !!editing.bigText : false;
  let nameFont = editing ? editing.nameFont || "classic" : "classic";

  window.scrollTo(0, 0);
  $("#app").innerHTML =
    band(
      editing
        ? `<h1 style="margin-top:18px">Edit your player</h1><p>Change your picture, colour, nickname or level. Your points and streak stay the same.</p>`
        : `<h1 style="margin-top:18px">Create your player</h1><p>Choose a picture and a nickname. That's all!</p>`,
      "Back",
    ) +
    `<div class="wrap">
    <p class="row" style="margin-top:18px"><span id="preview"></span><span class="note">This is how you look.</span></p>
    <h2 class="h3">1. Your picture</h2>
    <div class="avas">${AVATARS.map((a) => `<button data-a="${a}" class="${a === ava ? "sel" : ""}" aria-label="Avatar ${a}" aria-pressed="${a === ava}">${emo(a)}</button>`).join("")}</div>
    <div class="photo"><label class="btn ghost" for="file">📷 Use my own picture</label>
      <input type="file" id="file" accept="image/*" hidden>
      <button class="btn ghost" id="nophoto"${photo ? "" : " hidden"}>Remove my picture</button></div>
    <p class="note" style="margin-top:-8px">Use a drawing or a picture of something you like, not a photo of your face. It stays on this device.</p>
    <span class="msg bad" id="perr"></span>
    <h2 class="h3">2. Your colour</h2>
    <div class="cols">${AVATAR_COLORS.map((c, i) => `<button data-c="${c}" class="${c === color ? "sel" : ""}" style="background:${c}" aria-label="Colour ${i + 1}" aria-pressed="${c === color}"></button>`).join("")}</div>
    <h2 class="h3">3. Your nickname</h2><p class="note">Make up a nickname. Don't use your real name.</p>
    <input class="txt" id="nick" maxlength="12" placeholder="For example: Thunder" autocomplete="off" value="${editing ? esc(editing.nick) : ""}">
    <p class="note" style="margin:14px 0 0">Choose a letter style for your nickname:</p>
    <div class="fonts" id="fonts"></div>
    <h2 class="h3" style="margin-top:22px">4. App colours</h2>
    <div class="skins">${SKINS.map(
      (s) =>
        `<button data-s="${s.id}" class="${s.id === skin ? "sel" : ""}" aria-pressed="${s.id === skin}"><i style="background:${s.band}"><b style="background:${s.accent}"></b><b style="background:${s.glow}"></b></i><span>${s.title}</span></button>`,
    ).join("")}</div>
    <p class="row"><label class="switch"><input type="checkbox" id="big"${bigText ? " checked" : ""}> Bigger text</label></p>
    <h2 class="h3" style="margin-top:22px">5. ${editing ? "Your level" : "Choose your level"}</h2>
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
    <p class="row"><button class="btn tom" id="go"${editing ? "" : " disabled"}>${editing ? "Save changes" : "Let's play!"}</button><span class="msg bad" id="err"></span></p></div>`;

  const preview = () => ($("#preview").innerHTML = avatar({ ava, color, photo }));
  preview();
  const drawFonts = () => {
    const sample = cleanNick($("#nick").value) || "Your name";
    $("#fonts").innerHTML = NAME_FONTS.map(
      (f) =>
        `<button data-f="${f.id}" class="${f.id === nameFont ? "sel" : ""}" aria-pressed="${f.id === nameFont}"><span class="nf-${f.id}">${esc(sample)}</span><small>${f.title}</small></button>`,
    ).join("");
    $$("[data-f]").forEach((b) => {
      b.onclick = () => {
        nameFont = b.dataset.f;
        drawFonts();
      };
    });
  };
  drawFonts();
  const look = () => applySkin({ skin, bigText });
  look();

  $("#back").onclick = () => {
    applySkin(editing);
    if (editing) renderHome();
    else renderWho();
  };
  $("#file").onchange = async (e) => {
    $("#perr").textContent = "";
    try {
      photo = await pictureFromFile(e.target.files[0]);
      $("#nophoto").hidden = false;
      preview();
    } catch {
      $("#perr").textContent = "That file is not a picture. Try another one.";
    }
    e.target.value = "";
  };
  $("#nophoto").onclick = () => {
    photo = "";
    $("#nophoto").hidden = true;
    preview();
  };
  $$("[data-s]").forEach((b) => {
    b.onclick = () => {
      skin = b.dataset.s;
      $$("[data-s]").forEach((x) => {
        x.classList.toggle("sel", x === b);
        x.setAttribute("aria-pressed", x === b);
      });
      look();
    };
  });
  $("#big").onchange = (e) => {
    bigText = e.target.checked;
    look();
  };
  $$("[data-a]").forEach((b) => {
    b.onclick = () => {
      ava = b.dataset.a;
      photo = "";
      $("#nophoto").hidden = true;
      $$("[data-a]").forEach((x) => {
        x.classList.toggle("sel", x === b);
        x.setAttribute("aria-pressed", x === b);
      });
      preview();
    };
  });
  $$("[data-c]").forEach((b) => {
    b.onclick = () => {
      color = b.dataset.c;
      $$("[data-c]").forEach((x) => {
        x.classList.toggle("sel", x === b);
        x.setAttribute("aria-pressed", x === b);
      });
      preview();
    };
  });
  $$("[data-l]").forEach((b) => {
    b.onclick = () => {
      level = b.dataset.l;
      $$("[data-l]").forEach((x) => x.classList.toggle("sel", x === b));
    };
  });
  $("#nick").oninput = (e) => {
    drawFonts();
    $("#go").disabled = !cleanNick(e.target.value);
    $("#err").textContent = "";
  };
  $("#go").onclick = () => {
    const nick = cleanNick($("#nick").value);
    if (!nick) return;
    const taken = Object.values(store.data.profiles).some(
      (p) => p.nick.toLowerCase() === nick.toLowerCase() && (!editing || p.id !== editing.id),
    );
    if (taken) {
      $("#err").textContent = "That nickname is already on this device.";
      return;
    }
    const style = {
      skin,
      ...(bigText ? { bigText } : {}),
      ...(photo ? { photo } : {}),
      ...(nameFont !== "classic" ? { nameFont } : {}),
    };
    if (editing) {
      Object.assign(editing, { nick, ava, level, skin });
      if (color) editing.color = color;
      if (photo) editing.photo = photo;
      else delete editing.photo;
      if (bigText) editing.bigText = true;
      else delete editing.bigText;
      if (nameFont !== "classic") editing.nameFont = nameFont;
      else delete editing.nameFont;
      save();
      renderHome();
      return;
    }
    const id = newId();
    store.data.profiles[id] = {
      ...newProfile({ id, nick, ava, level }),
      ...(color ? { color } : {}),
      ...style,
    };
    save();
    store.currentId = id;
    renderHome();
  };
}
