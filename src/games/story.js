// Story time: read (or listen to) a short story, then answer questions about it.
// The story stays on screen, so children can look back for the answer — that is reading, not memory.
// Difficulty grows with the level (see docs/CONTENT.md): A1 short and literal; A2 longer, answers
// in other words and a "best title" question (so the title is hidden); B1 longer, four options.

import { $, $$, esc, shuffle } from "../core/utils.js";
import { gameById } from "../core/catalog.js";
import { sfx } from "../services/audio.js";
import { say, canSay } from "../services/speech.js";
import { confetti, shake } from "../services/fx.js";
import { SPEAKER_ICON } from "../ui/components.js";
import { finish } from "../ui/screens/result.js";
import { gameShell } from "./shell.js";
import { createTracker } from "./tracker.js";

export function playStory(world) {
  const { title, text, questions } = world.story;
  const askTitle = questions.some((q) => /best title/i.test(q.q));
  const tracker = createTracker(world);
  let i = 0;
  let ok = 0;
  let score = 0;

  gameShell(
    world,
    gameById("story"),
    `<article class="panel story"><div class="row" style="justify-content:space-between"><h2>${askTitle ? "Read the story" : esc(title)}</h2>
      ${canSay() ? `<button class="speak" id="sp">${SPEAKER_ICON}Listen</button>` : ""}</div>
      <p class="storytext">${esc(text)}</p></article>
     <div class="panel" id="qa" aria-live="polite"></div>`,
  );
  if ($("#sp")) $("#sp").onclick = () => say(text);

  const next = () => {
    i++;
    if (i < questions.length) show();
    else
      finish(world, {
        game: "story",
        pct: (100 * ok) / questions.length,
        score,
        ok,
        total: questions.length,
        title: "Great reading!",
        ...tracker.result(),
        again: () => playStory(world),
      });
  };

  function show() {
    const q = questions[i];
    $("#info").textContent = `Question ${i + 1} of ${questions.length} · ${score} points`;
    $("#qa").innerHTML = `<p class="qtext"><b>${esc(q.q)}</b></p>
      <div class="opts">${shuffle(q.options)
        .map((o) => `<button class="opt" data-o="${esc(o)}">${esc(o)}</button>`)
        .join("")}</div><p class="msg" id="m"></p>`;
    $$("#qa .opt").forEach((b) => {
      b.onclick = () => {
        $$("#qa .opt").forEach((x) => (x.disabled = true));
        const right = b.dataset.o === q.answer;
        const m = $("#m");
        if (right) {
          ok++;
          score += 10;
          sfx("ok");
          confetti(20);
          b.classList.add("good");
          m.textContent = "Right! +10";
          m.className = "msg ok";
        } else {
          sfx("bad");
          shake($("#qa"));
          b.classList.add("wrong");
          $$("#qa .opt").forEach((x) => x.dataset.o === q.answer && x.classList.add("good"));
          m.textContent = `The answer is: ${q.answer}`;
          m.className = "msg bad";
        }
        setTimeout(next, right ? 1100 : 2400);
      };
    });
  }
  show();
}
