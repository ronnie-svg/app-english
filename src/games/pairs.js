// Pairs (memory): match a picture — or a meaning in words-only worlds — with its English word.

import { $, $$, esc, pick, shuffle } from "../core/utils.js";
import { gameById } from "../core/catalog.js";
import { sfx } from "../services/audio.js";
import { say } from "../services/speech.js";
import { confetti } from "../services/fx.js";
import { finish } from "../ui/screens/result.js";
import { gameShell } from "./shell.js";
import { createTracker } from "./tracker.js";
import { emo } from "../ui/icons.js";

export function playPairs(world) {
  const tracker = createTracker(world);
  // Faces are hard to read on their own (worried? nervous?), so "withClue" worlds show the face and its situation.
  const textMode = world.wordsOnly || world.withClue;
  const words = pick(world.words, textMode ? 5 : 6);
  const cards = shuffle(
    words.flatMap((w, i) => [
      {
        i,
        face: textMode
          ? `${world.withClue ? `<span class="e mini">${emo(w.picture)}</span>` : ""}<span class="d">${esc(w.clue)}</span>`
          : `<span class="e">${emo(w.picture, { label: w.word })}</span>`,
      },
      { i, face: esc(w.word) },
    ]),
  );
  let open = [];
  let found = 0;
  let moves = 0;
  let lock = false;
  const t0 = Date.now();

  gameShell(
    world,
    gameById("mem"),
    `<p class="note">${textMode ? "Turn over two cards. Find each word and its meaning!" : "Turn over two cards. If the picture and the word go together, it's a pair!"}</p>
    <div class="mem${textMode ? " txt" : ""}">${cards.map((_, k) => `<button class="mc" data-k="${k}" aria-label="Card ${k + 1}">?</button>`).join("")}</div>
    <p class="msg" id="m"></p>`,
  );
  const info = () => ($("#info").textContent = moves + (moves === 1 ? " try" : " tries"));
  info();

  $$("[data-k]").forEach((b) => {
    b.onclick = () => {
      const k = +b.dataset.k;
      const c = cards[k];
      if (lock || c.done || open.includes(k)) return;
      b.classList.add("up");
      b.innerHTML = c.face;
      open.push(k);
      sfx("flip");
      if (open.length < 2) return;

      moves++;
      info();
      const [a, z] = open.map((x) => cards[x]);
      if (a.i === z.i) {
        a.done = z.done = true;
        sfx("ok");
        confetti(30);
        open.forEach((x) => $$("[data-k]")[x].classList.add("done"));
        say(words[a.i].word);
        $("#m").textContent = "It's a pair! " + words[a.i].word;
        $("#m").className = "msg ok";
        open = [];
        found++;
        if (found === words.length)
          setTimeout(
            () =>
              finish(world, {
                game: "mem",
                pct: 100 - (moves - (textMode ? 7 : 8)) * 12,
                score: Math.max(20, 100 - (moves - 6) * 6),
                ok: found,
                total: words.length,
                title: "All pairs found!",
                line: `${moves} ${moves === 1 ? "try" : "tries"} in ${Math.round((Date.now() - t0) / 1000)} seconds`,
                ...tracker.result(),
                again: () => playPairs(world),
              }),
            900,
          );
      } else {
        lock = true;
        sfx("bad");
        setTimeout(() => {
          open.forEach((x) => {
            const el = $$("[data-k]")[x];
            el.classList.remove("up");
            el.textContent = "?";
          });
          open = [];
          lock = false;
        }, 900);
      }
    };
  });
}
