// Spelling: see the picture and the clue, listen, and write the word.
// The last three words are a dictation (when the device can speak): you only hear the word.
// The first Hint then shows the clue and picture; more hints show letters.

import { $, esc, norm, pick } from "../core/utils.js";
import { gameById } from "../core/catalog.js";
import { sfx } from "../services/audio.js";
import { say, canSay } from "../services/speech.js";
import { confetti, shake } from "../services/fx.js";
import { SPEAKER_ICON } from "../ui/components.js";
import { finish } from "../ui/screens/result.js";
import { gameShell } from "./shell.js";
import { createTracker } from "./tracker.js";
import { emo } from "../ui/icons.js";

export function playSpelling(world) {
  const list = pick(world.words, Math.min(8, world.words.length));
  const tracker = createTracker(world);
  let i = 0;
  let ok = 0;
  let score = 0;
  gameShell(world, gameById("spell"), `<div class="panel" id="pn"></div>`);

  const next = () => {
    i++;
    if (i < list.length) show();
    else
      finish(world, {
        game: "spell",
        pct: (100 * ok) / list.length,
        score,
        ok,
        total: list.length,
        title: "Great spelling!",
        ...tracker.result(),
        again: () => playSpelling(world),
      });
  };

  function show() {
    const w = list[i];
    let tries = 0;
    let hints = 0;
    const dictation = canSay() && list.length >= 6 && i >= list.length - 3;
    let clueShown = !dictation;
    let cluePenalty = 0;
    $("#info").textContent = `${i + 1} of ${list.length} · ${score} points`;
    $("#pn").innerHTML =
      `${dictation ? `<p class="tag dict">Dictation: listen and write the word you hear</p>` : ""}
      <div class="row" style="justify-content:space-between"><span class="pic" id="pc"${clueShown ? "" : " hidden"}>${emo(w.picture || world.icon)}</span>${canSay() ? `<button class="speak" id="sp">${SPEAKER_ICON}Listen</button>` : ""}</div>
      <p style="margin:4px 0" id="cl"${clueShown ? "" : " hidden"}><b>Clue:</b> ${esc(w.clue)}</p><div class="blanks" id="bl"></div>
      <form id="f" class="row"><input class="txt" id="in" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Write the word in English"><button class="btn tom">Check</button><button type="button" class="btn ghost" id="hint">Hint</button></form>
      <p class="msg" id="m"></p>`;
    const blanks = () => {
      $("#bl").textContent = [...w.word]
        .map((ch, k) => (ch === " " ? "  " : k < hints || !/\p{L}/u.test(ch) ? ch : "_"))
        .join(" ");
    };
    blanks();
    if ($("#sp")) $("#sp").onclick = () => say(w.word);
    if (dictation) setTimeout(() => say(w.word), 400);
    $("#in").focus();
    $("#hint").onclick = () => {
      if (!clueShown) {
        clueShown = true;
        $("#pc").hidden = false;
        $("#cl").hidden = false;
        cluePenalty = 2; // showing the clue costs as much as one letter
        return;
      }
      if (hints < w.word.length) {
        hints++;
        if (w.word[hints - 1] === " ") hints++;
        blanks();
      }
    };
    $("#f").onsubmit = (e) => {
      e.preventDefault();
      const v = norm($("#in").value);
      if (!v) return;
      const m = $("#m");
      if (v === norm(w.word)) {
        sfx("ok");
        confetti(30);
        const pts = Math.max(
          2,
          (tries ? 5 : 10) - hints * 2 - cluePenalty + (dictation && !cluePenalty ? 5 : 0),
        );
        score += pts;
        if (!tries && !hints && !cluePenalty) ok++;
        tracker.answer(w, !tries && !hints && !cluePenalty);
        say(w.word);
        m.textContent = `Perfect! +${pts}`;
        m.className = "msg ok";
        setTimeout(next, 1000);
      } else if (!tries) {
        tries++;
        sfx("bad");
        shake($("#pn"));
        m.textContent = "Almost! Check the letters and try again.";
        m.className = "msg bad";
        $("#in").select();
      } else {
        tracker.answer(w, false);
        m.textContent = "It's spelled: " + w.word;
        m.className = "msg bad";
        say(w.word);
        setTimeout(next, 2200);
      }
    };
  }
  show();
}
