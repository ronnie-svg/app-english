// Sentences: put the words in order, or write the missing word.

import { $, esc, norm, shuffle } from "../core/utils.js";
import { gameById } from "../core/catalog.js";
import { sfx } from "../services/audio.js";
import { say, canSay } from "../services/speech.js";
import { confetti, shake } from "../services/fx.js";
import { SPEAKER_ICON } from "../ui/components.js";
import { finish } from "../ui/screens/result.js";
import { gameShell } from "./shell.js";
import { createTracker } from "./tracker.js";
import { mountDragOrder } from "./dragOrder.js";

export function playSentences(world) {
  const tracker = createTracker(world);
  // 6 different sentences per game: 4 to put in order and 2 with a missing word.
  const list = shuffle(world.sentences || [])
    .slice(0, 6)
    .map((s, k) => ({ s, mode: k % 3 === 2 ? "gap" : "order" }));
  let i = 0;
  let ok = 0;
  let score = 0;
  gameShell(world, gameById("sent"), `<div class="panel" id="pn"></div>`);

  function show() {
    const it = list[i];
    const words = it.s.split(" ");
    $("#info").textContent = `${i + 1} of ${list.length} · ${score} points`;

    const done = (right) => {
      const m = $("#m");
      sfx(right ? "ok" : "bad");
      if (right) {
        confetti(30);
        ok++;
        score += 10;
        m.textContent = "Well done!";
        m.className = "msg ok";
      } else {
        shake($("#pn"));
        m.textContent = "The answer is: " + it.s;
        m.className = "msg bad";
      }
      say(it.s);
      setTimeout(
        () => {
          i++;
          if (i < list.length) show();
          else
            finish(world, {
              game: "sent",
              pct: (100 * ok) / list.length,
              score,
              ok,
              total: list.length,
              title: "Sentences complete!",
              ...tracker.result(),
              again: () => playSentences(world),
            });
        },
        right ? 1100 : 2400,
      );
    };

    if (it.mode === "order") {
      $("#pn").innerHTML =
        `<div class="row" style="justify-content:space-between"><span class="kind note"><b>Put the words in order</b></span>${canSay() ? `<button class="speak" id="sp">${SPEAKER_ICON}Hint: listen</button>` : ""}</div>
        <p class="note" style="margin:6px 0 0">Tap a word to add it. <b>Drag</b> words to change the order. Tap a word in your sentence to send it back.</p>
        <div class="built" id="bt" role="group" aria-label="Your sentence"></div>
        <div class="tiles" id="pool">${shuffle(words.map((w, k) => ({ w, k })))
          .map((t) => `<button class="tile" data-t="${t.k}">${esc(t.w)}</button>`)
          .join("")}</div>
        <p class="row" style="margin-top:14px"><button class="btn tom" id="chk" disabled>Check</button><button class="btn ghost" id="undo" disabled>↶ Undo</button><button class="btn ghost" id="clr" disabled>Clear</button></p>
        <p class="msg" id="m"></p>`;
      const dnd = mountDragOrder(words, (order) => {
        $("#chk").disabled = order.length !== words.length;
        $("#undo").disabled = $("#clr").disabled = !order.length;
      });
      $("#undo").onclick = dnd.undo;
      $("#clr").onclick = dnd.clear;
      $("#chk").onclick = () => {
        $("#chk").disabled = true;
        $("#undo").disabled = $("#clr").disabled = true;
        dnd.lock();
        done(norm(dnd.order.map((k) => words[k]).join(" ")) === norm(it.s));
      };
    } else {
      const candidates = words.map((_, k) => k).filter((k) => norm(words[k]).length > 2);
      const gap = candidates[Math.floor(Math.random() * candidates.length)];
      const shown = words
        .map((w, k) => (k === gap ? "_____" + (w.match(/[.,!?]$/) || [""])[0] : w))
        .join(" ");
      $("#pn").innerHTML =
        `<div class="row" style="justify-content:space-between"><span class="note"><b>Write the missing word</b></span>${canSay() ? `<button class="speak" id="sp">${SPEAKER_ICON}Listen</button>` : ""}</div>
        <p class="prompt" style="font:800 clamp(22px,5vw,30px)/1.2 'Baloo 2',Nunito,sans-serif;margin:10px 0">${esc(shown)}</p>
        <form id="f" class="row"><input class="txt" id="in" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Missing word"><button class="btn tom">Check</button></form>
        <p class="msg" id="m"></p>`;
      $("#in").focus();
      $("#f").onsubmit = (e) => {
        e.preventDefault();
        if (!$("#in").value.trim()) return;
        $("#f")
          .querySelectorAll("input,button")
          .forEach((x) => (x.disabled = true));
        done(norm($("#in").value) === norm(words[gap]));
      };
    }
    if ($("#sp")) $("#sp").onclick = () => say(it.s);
  }
  show();
}
