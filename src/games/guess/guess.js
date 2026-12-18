// Word guess: find the word in six tries, Wordle-style, with an English clue (and picture).
// Three words per game. Works with a real keyboard and with the on-screen one (phones).

import { $, $$, esc, pick } from "../../core/utils.js";
import { gameById } from "../../core/catalog.js";
import { singleWords } from "../../core/content.js";
import { sfx } from "../../services/audio.js";
import { say, canSay } from "../../services/speech.js";
import { confetti, shake } from "../../services/fx.js";
import { SPEAKER_ICON } from "../../ui/components.js";
import { emo } from "../../ui/icons.js";
import { finish } from "../../ui/screens/result.js";
import { gameShell } from "../shell.js";
import { createTracker } from "../tracker.js";
import { MAX_TRIES, guessPoints, keyColours, scoreGuess } from "./logic.js";

const KEYS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
const SAY = { ok: "right place", near: "in the word, wrong place", no: "not in the word" };

export function playGuess(world) {
  const list = pick(singleWords(world, 3, 8), 3);
  const tracker = createTracker(world);
  let i = 0;
  let found = 0;
  let score = 0;
  let onKey = null;

  const keydown = (e) => {
    if (!onKey || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Enter") onKey("enter");
    else if (e.key === "Backspace") onKey("del");
    else if (/^[a-z]$/i.test(e.key)) onKey(e.key.toLowerCase());
    else return;
    e.preventDefault();
  };
  const stop = () => document.removeEventListener("keydown", keydown);
  document.addEventListener("keydown", keydown);

  gameShell(world, gameById("guess"), `<div class="panel guess" id="pn"></div>`, { onQuit: stop });

  const next = () => {
    i++;
    if (i < list.length) show();
    else {
      stop();
      finish(world, {
        game: "guess",
        pct: (100 * found) / list.length,
        score,
        ok: found,
        total: list.length,
        title: "Word detective!",
        ...tracker.result(),
        again: () => playGuess(world),
      });
    }
  };

  function show() {
    const w = list[i];
    const answer = w.word.toLowerCase();
    const rows = [];
    let typed = "";
    let done = false;
    $("#info").textContent = `Word ${i + 1} of ${list.length} · ${score} points`;
    const pic = world.wordsOnly ? "" : `<span class="pic">${emo(w.picture || world.icon)}</span>`;
    $("#pn").innerHTML = `<div class="row" style="justify-content:space-between;flex-wrap:nowrap">${pic}
        <p style="margin:0;flex:1"><b>Clue:</b> ${esc(w.clue)}<br><small>${answer.length} letters</small></p>
        ${canSay() ? `<button class="speak" id="sp" hidden>${SPEAKER_ICON}Listen</button>` : ""}</div>
      <div class="ggrid" id="gg" style="--n:${answer.length}" role="grid" aria-label="Your guesses"></div>
      <p class="msg" id="m" aria-live="polite"></p>
      <div class="kb" id="kb">${KEYS.map(
        (r, k) =>
          `<div class="kbr">${k === 2 ? `<button class="key wide" data-k="enter">Enter</button>` : ""}${[...r]
            .map((c) => `<button class="key" data-k="${c}">${c}</button>`)
            .join(
              "",
            )}${k === 2 ? `<button class="key wide" data-k="del" aria-label="Delete">⌫</button>` : ""}</div>`,
      ).join("")}</div>`;
    if ($("#sp")) $("#sp").onclick = () => say(w.word);

    const draw = () => {
      let html = "";
      for (let r = 0; r < MAX_TRIES; r++) {
        const row = rows[r];
        const letters = row ? row.guess : r === rows.length ? typed : "";
        html += `<div class="grow" role="row">${[...Array(answer.length)]
          .map((_, c) => {
            const ch = letters[c] || "";
            const mark = row ? row.marks[c] : "";
            return `<span class="gcell ${mark}${!row && ch ? " typed" : ""}" role="gridcell" aria-label="${ch ? ch + (mark ? ", " + SAY[mark] : "") : "empty"}">${esc(ch)}</span>`;
          })
          .join("")}</div>`;
      }
      $("#gg").innerHTML = html;
      const keys = keyColours(rows);
      $$("#kb .key").forEach((b) => {
        b.className = `key${b.dataset.k.length > 1 ? " wide" : ""} ${keys[b.dataset.k] || ""}`;
      });
    };

    const end = (won) => {
      done = true;
      const m = $("#m");
      tracker.answer(w, won && rows.length <= 3);
      if (won) {
        const pts = guessPoints(rows.length);
        score += pts;
        found++;
        sfx("win");
        confetti(40);
        m.textContent = `You found it in ${rows.length} ${rows.length === 1 ? "try" : "tries"}! +${pts}`;
        m.className = "msg ok";
      } else {
        sfx("bad");
        m.textContent = `The word was: ${w.word}`;
        m.className = "msg bad";
      }
      say(w.word);
      setTimeout(next, won ? 1600 : 2600);
    };

    onKey = (k) => {
      if (done) return;
      const m = $("#m");
      if (k === "del") typed = typed.slice(0, -1);
      else if (k === "enter") {
        if (typed.length < answer.length) {
          m.textContent = `Write ${answer.length} letters.`;
          m.className = "msg bad";
          shake($("#gg"));
          return;
        }
        const marks = scoreGuess(typed, answer);
        rows.push({ guess: typed, marks });
        typed = "";
        m.textContent = "";
        sfx(marks.every((x) => x === "ok") ? "ok" : "tap");
        draw();
        if (marks.every((x) => x === "ok")) return end(true);
        if (rows.length >= MAX_TRIES) return end(false);
        if (rows.length === 3 && $("#sp")) {
          $("#sp").hidden = false;
          m.textContent = "Need help? Press Listen.";
          m.className = "msg";
        }
        return;
      } else if (typed.length < answer.length) typed += k;
      draw();
    };
    $$("#kb .key").forEach((b) => (b.onclick = () => onKey(b.dataset.k)));
    draw();
  }
  show();
}
