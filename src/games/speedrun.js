// Speed run: 60 seconds deciding if word and picture (or meaning) match.
// Time per question depends on how much there is to read, gets a little shorter with
// long streaks of right answers (never below a comfortable minimum), and follows the
// player's speed setting. Mistakes cost 2 seconds.

import { $, esc, pick } from "../core/utils.js";
import { me } from "../core/store.js";
import { gameById } from "../core/catalog.js";
import { sfx } from "../services/audio.js";
import { shake } from "../services/fx.js";
import { finish } from "../ui/screens/result.js";
import { gameShell } from "./shell.js";
import { createTracker } from "./tracker.js";
import { questionSeconds, speedLevel } from "./speedrunTiming.js";
import { emo } from "../ui/icons.js";

const GAME_MS = 60000;
const PENALTY_MS = 2000;
const BONUS_MS = 3000;
/** Current run (null when no speed run is active). Read by the keyboard handler. */
let run = null;

document.addEventListener("keydown", (e) => {
  if (!run) return;
  if (e.key === "ArrowRight") {
    e.preventDefault();
    run.answer(true);
  }
  if (e.key === "ArrowLeft") {
    e.preventDefault();
    run.answer(false);
  }
});

export function playSpeedRun(world) {
  const p = me();
  p.rush = p.rush || {};
  const textMode = world.wordsOnly || world.withClue;
  const tracker = createTracker(world);
  const T = (run = {
    world,
    score: 0,
    ok: 0,
    total: 0,
    bad: 0,
    combo: 0,
    maxCombo: 0,
    end: Date.now() + GAME_MS,
    cur: null,
    lock: false,
    qEnd: 0,
    qDur: 4,
  });

  gameShell(
    world,
    gameById("rush"),
    `<div class="rtop"><span class="clock" id="clk">60</span><div class="timer"><b id="tb" style="width:100%"></b></div></div>
    <div class="rstats"><span class="rs ok">✓ <b id="cOk">0</b></span><span class="rs bad">✗ <b id="cBad">0</b></span><span class="combo" id="cmb">Combo x0</span><span class="rs" id="lvl">Speed 1</span></div>
    <div class="rpanel" id="rp"><div class="qbar"><b id="qb"></b></div><div class="pic" id="pic"></div><p class="rword" id="wd"></p><div class="stamp" id="stamp" aria-hidden="true"></div><p class="rfb" id="m" aria-live="assertive"></p></div>
    <div class="tf"><button id="no" style="background:var(--bad)">✘ No <small>←</small></button><button id="yes" style="background:var(--ok)">✔ Yes <small>→</small></button></div>
    <p class="note" style="text-align:center">Be fast! Each answer gives more points the quicker you are. The more you get right in a row, the faster it goes. A mistake costs 2 seconds.</p>`,
    {
      onQuit: () => (run = null),
      onHelpOpen: () => {
        T.pausedAt = Date.now();
      },
      onHelpClose: () => {
        const d = Date.now() - T.pausedAt;
        T.end += d;
        T.qEnd += d;
        T.pausedAt = 0;
      },
    },
  );

  const nextQuestion = () => {
    const w = world.words[Math.floor(Math.random() * world.words.length)];
    const match = Math.random() < 0.5;
    const shown = match
      ? w
      : pick(
          world.words.filter((x) => x !== w),
          1,
        )[0];
    T.cur = { match, w, shown };
    T.qDur = questionSeconds({ word: shown.word, clue: w.clue, textMode, combo: T.combo, pace: p.speed });
    T.qEnd = Date.now() + T.qDur * 1000;
    T.lock = false;
    if (textMode)
      $("#pic").innerHTML =
        `${world.withClue ? `<span class="e mini">${emo(w.picture)}</span>` : ""}<span class="deftext">${esc(w.clue)}</span>`;
    else $("#pic").innerHTML = emo(w.picture, { label: "picture" });
    $("#wd").textContent = shown.word;
    $("#rp").className = "rpanel";
    $("#stamp").textContent = "";
    $("#m").textContent = textMode ? "Does the word match the meaning?" : "Does the word match the picture?";
    $("#m").className = "rfb";
  };

  const updateHud = () => {
    $("#cOk").textContent = T.ok;
    $("#cBad").textContent = T.bad;
    $("#info").textContent = T.score + " points";
    const c = $("#cmb");
    c.textContent = "Combo x" + T.combo;
    c.className = "combo" + (T.combo >= 4 ? " hot" : "") + (T.combo >= 8 ? " fire" : "");
    $("#lvl").textContent = "Speed " + speedLevel(T.combo);
  };

  /** @param {boolean|null} yes null = time ran out */
  const answer = (yes) => {
    if (run !== T || !T.cur || T.lock || T.pausedAt) return;
    T.lock = true;
    T.total++;
    const right = yes === T.cur.match;
    tracker.answer(T.cur.w, right);
    const panel = $("#rp");
    const m = $("#m");
    if (right) {
      const fast = Math.max(0, (T.qEnd - Date.now()) / 1000) / T.qDur;
      T.ok++;
      T.combo++;
      T.maxCombo = Math.max(T.maxCombo, T.combo);
      const pts = (fast > 0.6 ? 3 : fast > 0.3 ? 2 : 1) * (T.combo >= 8 ? 3 : T.combo >= 4 ? 2 : 1);
      T.score += pts;
      panel.className = "rpanel good";
      $("#stamp").textContent = "✓";
      m.textContent =
        (fast > 0.6 ? "Super fast! " : fast > 0.3 ? "Correct! " : "Correct, but hurry! ") + "+" + pts;
      m.className = "rfb ok";
      sfx("eat");
      if (speedLevel(T.combo) > speedLevel(T.combo - 1)) {
        m.textContent += ` · Speed ${speedLevel(T.combo)}! Faster now!`;
        sfx("win");
      }
      if (T.combo % 5 === 0) {
        T.end += BONUS_MS;
        m.textContent += " · +3 s";
      }
      updateHud();
      setTimeout(() => run === T && nextQuestion(), 650);
    } else {
      T.bad++;
      T.combo = 0;
      T.end -= PENALTY_MS;
      panel.className = "rpanel wrong";
      $("#stamp").textContent = "✗";
      sfx("bad");
      shake(panel);
      const { w, shown, match } = T.cur;
      const explain = textMode
        ? match
          ? `Yes! That is "${w.word}".`
          : `No, that is "${w.word}", not "${shown.word}".`
        : match
          ? `Yes, this picture is "${w.word}".`
          : `No, this picture is "${w.word}", not "${shown.word}".`;
      m.textContent = (yes === null ? "Too slow! " : "Wrong! ") + explain + " −2 s";
      m.className = "rfb bad";
      updateHud();
      setTimeout(() => run === T && nextQuestion(), 2200);
    }
  };
  T.answer = answer;
  $("#yes").onclick = () => answer(true);
  $("#no").onclick = () => answer(false);
  updateHud();
  nextQuestion();

  const tick = () => {
    if (run !== T) return;
    if (T.pausedAt) return requestAnimationFrame(tick); // instructions open: time stops
    const now = Date.now();
    const left = T.end - now;
    if (left <= 0) {
      const record = p.rush[world.id] || 0;
      const isRecord = T.score > record;
      if (isRecord) p.rush[world.id] = T.score;
      run = null;
      finish(world, {
        game: "rush",
        // Stars reward accuracy, as long as the child answered a fair number of questions.
        pct: T.total ? ((100 * T.ok) / T.total) * Math.min(1, T.total / 12) : 0,
        score: T.score * 2,
        ok: T.ok,
        total: T.total,
        title: isRecord ? `New record: ${T.score}!` : "Time's up!",
        line: `${T.ok} right, ${T.bad} wrong, best combo x${T.maxCombo}. Your record: ${Math.max(record, T.score)}`,
        ...tracker.result(),
        again: () => playSpeedRun(world),
      });
      return;
    }
    $("#tb").style.width = Math.min(100, left / (GAME_MS / 100)) + "%";
    $("#clk").textContent = Math.ceil(left / 1000);
    $("#clk").className = "clock" + (left < 10000 ? " low" : "");
    if (!T.lock) {
      const ql = Math.max(0, T.qEnd - now) / (T.qDur * 1000);
      $("#qb").style.width = ql * 100 + "%";
      $("#qb").className = ql < 0.3 ? "low" : "";
      if (ql <= 0) answer(null);
    }
    requestAnimationFrame(tick);
  };
  tick();
}
