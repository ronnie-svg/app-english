// Crossword: the world's words with their English meanings as clues.
// Tap a clue or a square, type; the cursor moves along the word. Tap the same square again to
// switch between across and down. Check marks mistakes; Finish ends the game.

import { $, $$, esc, pick } from "../../core/utils.js";
import { gameById } from "../../core/catalog.js";
import { singleWords } from "../../core/content.js";
import { sfx } from "../../services/audio.js";
import { confetti } from "../../services/fx.js";
import { finish } from "../../ui/screens/result.js";
import { gameShell } from "../shell.js";
import { createTracker } from "../tracker.js";
import { buildCrossword, cellsOf } from "./layout.js";

const k = (x, y) => `${x},${y}`;

export function playCrossword(world) {
  const pool = pick(singleWords(world), 12);
  const layout = buildCrossword(pool);
  const solution = cellsOf(layout);
  const tracker = createTracker(world);
  const t0 = Date.now();
  let dir = "across";
  let active = layout.words[0];
  let checks = 0;

  const numberAt = new Map(layout.words.map((w) => [k(w.x, w.y), w.n]));
  const clueList = (d) =>
    layout.words
      .filter((w) => w.dir === d)
      .map(
        (w) =>
          `<li><button class="clue" data-n="${w.n}" data-d="${d}"><b>${w.n}</b> ${esc(w.clue)} <small>(${w.word.length})</small></button></li>`,
      )
      .join("");

  let grid = "";
  for (let y = 0; y < layout.height; y++)
    for (let x = 0; x < layout.width; x++) {
      if (!solution.has(k(x, y))) {
        grid += `<span class="xblank"></span>`;
        continue;
      }
      const n = numberAt.get(k(x, y));
      grid += `<label class="xcell">${n ? `<span class="xn">${n}</span>` : ""}<input data-x="${x}" data-y="${y}" maxlength="1" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Square ${x + 1}, ${y + 1}"></label>`;
    }

  gameShell(
    world,
    gameById("cross"),
    `<div class="xwrap"><div class="xgrid" style="--w:${layout.width}">${grid}</div>
      <div class="xclues"><p class="xnow" id="now" aria-live="polite"></p>
        <h3>Across →</h3><ol>${clueList("across")}</ol><h3>Down ↓</h3><ol>${clueList("down")}</ol></div></div>
      <p class="msg" id="m" aria-live="polite"></p>
      <div class="row" style="justify-content:center"><button class="btn ghost" id="chk">Check</button><button class="btn tom" id="fin">Finish</button></div>`,
  );
  $("#info").textContent = `${layout.words.length} words`;

  const input = (x, y) => $(`.xgrid input[data-x="${x}"][data-y="${y}"]`);
  const squares = (w) =>
    [...w.word].map((_, i) => input(w.x + (w.dir === "across" ? i : 0), w.y + (w.dir === "down" ? i : 0)));
  const wordAt = (x, y, d) =>
    layout.words.find(
      (w) =>
        w.dir === d &&
        (d === "across"
          ? w.y === y && x >= w.x && x < w.x + w.word.length
          : w.x === x && y >= w.y && y < w.y + w.word.length),
    );

  const highlight = () => {
    $$(".xgrid input").forEach((i) => i.classList.remove("on"));
    squares(active).forEach((i) => i.classList.add("on"));
    $$(".clue").forEach((c) =>
      c.classList.toggle("on", +c.dataset.n === active.n && c.dataset.d === active.dir),
    );
    $("#now").innerHTML = `<b>${active.n} ${active.dir === "across" ? "→" : "↓"}</b> ${esc(active.clue)}`;
  };
  const select = (w, focusFirstEmpty = true) => {
    active = w;
    dir = w.dir;
    highlight();
    if (focusFirstEmpty) (squares(w).find((i) => !i.value) || squares(w)[0]).focus();
  };

  $$(".xgrid input").forEach((el) => {
    const x = +el.dataset.x;
    const y = +el.dataset.y;
    el.onfocus = () => {
      const w = wordAt(x, y, dir) || wordAt(x, y, dir === "across" ? "down" : "across");
      if (w) {
        active = w;
        dir = w.dir;
        highlight();
      }
    };
    el.onclick = () => {
      // Second tap on a crossing square: change direction.
      const other = wordAt(x, y, dir === "across" ? "down" : "across");
      if (document.activeElement === el && other && el.dataset.tapped) select(other, false);
      el.dataset.tapped = "1";
    };
    el.onblur = () => delete el.dataset.tapped;
    el.oninput = () => {
      el.value = el.value
        .replace(/[^a-z]/gi, "")
        .slice(-1)
        .toUpperCase();
      el.classList.remove("bad", "good");
      if (!el.value) return;
      const list = squares(active);
      const at = list.indexOf(el);
      if (at >= 0 && at < list.length - 1) list[at + 1].focus();
      if ([...solution].every(([key, ch]) => (input(...key.split(",")).value || "").toLowerCase() === ch))
        done();
    };
    el.onkeydown = (e) => {
      const list = squares(active);
      const at = list.indexOf(el);
      if (e.key === "Backspace" && !el.value && at > 0) {
        list[at - 1].value = "";
        list[at - 1].focus();
        e.preventDefault();
      } else if (e.key.startsWith("Arrow")) {
        const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        dir = d[0] ? "across" : "down";
        const n = input(x + d[0], y + d[1]);
        if (n) n.focus();
        e.preventDefault();
      }
    };
  });
  $$(".clue").forEach(
    (c) =>
      (c.onclick = () => select(layout.words.find((w) => w.n === +c.dataset.n && w.dir === c.dataset.d))),
  );

  const wordRight = (w) => squares(w).every((i, n) => i.value.toLowerCase() === w.word[n]);
  $("#chk").onclick = () => {
    checks++;
    let wrong = 0;
    for (const [key, ch] of solution) {
      const el = input(...key.split(","));
      if (!el.value) continue;
      const right = el.value.toLowerCase() === ch;
      el.classList.toggle("good", right);
      el.classList.toggle("bad", !right);
      if (!right) wrong++;
    }
    const m = $("#m");
    m.textContent = wrong
      ? `${wrong} ${wrong === 1 ? "letter is" : "letters are"} wrong (in red).`
      : "No mistakes so far!";
    m.className = wrong ? "msg bad" : "msg ok";
    sfx(wrong ? "bad" : "ok");
  };

  let finished = false;
  function done() {
    if (finished) return;
    finished = true;
    const right = layout.words.filter(wordRight);
    layout.words.forEach((w) => tracker.answer({ ...w, word: w.orig }, wordRight(w) && checks === 0));
    const all = right.length === layout.words.length;
    if (all) {
      sfx("win");
      confetti(60);
    }
    // Show the solution in the grid before the results.
    for (const [key, ch] of solution) {
      const el = input(...key.split(","));
      const ok = el.value.toLowerCase() === ch;
      el.value = ch.toUpperCase();
      el.classList.add(ok ? "good" : "bad");
      el.disabled = true;
    }
    setTimeout(
      () =>
        finish(world, {
          game: "cross",
          pct: (100 * right.length) / layout.words.length - checks * 5,
          score: right.length * 10 + (all && !checks ? 20 : 0),
          ok: right.length,
          total: layout.words.length,
          title: all ? "Crossword master!" : "Good try!",
          ...tracker.result(),
          seconds: (Date.now() - t0) / 1000,
          again: () => playCrossword(world),
        }),
      all ? 1400 : 2600,
    );
  }
  $("#fin").onclick = done;
  select(layout.words[0]);
}
