// Maze game: Txinpi moves through the maze and must eat the right answer.
// State machine: count → play ⇄ hold (paused) → pause (between questions) → off.

import { $, $$, esc, shuffle } from "../../core/utils.js";
import { me } from "../../core/store.js";
import { MAZE_SPEEDS } from "../../core/catalog.js";
import { sfx } from "../../services/audio.js";
import { say, canSay } from "../../services/speech.js";
import { confetti, shake } from "../../services/fx.js";
import { SPEAKER_ICON } from "../../ui/components.js";
import { howTo } from "../../ui/howTo.js";
import { finish } from "../../ui/screens/result.js";
import { renderWorld } from "../../ui/screens/world.js";
import {
  COLS,
  START,
  ENEMY_STARTS,
  LETTERS,
  LETTER_COLORS,
  DIRS,
  OPPOSITE,
  isOpen,
  OPEN_CELLS,
} from "./map.js";
import { makeQuestions } from "./questions.js";
import { drawMaze, position } from "./render.js";
import { createTracker } from "../tracker.js";
import { emo, ui } from "../../ui/icons.js";

/** Current game state (null when no maze is running). */
let G = null;

const speed = () => MAZE_SPEEDS[(me() || {}).speed || "normal"];
const mover = (c, r, sp) => ({ c, r, tc: c, tr: r, t: 1, dir: null, next: null, sp });

export function startMaze(world) {
  G = {
    tracker: createTracker(world),
    world,
    qs: makeQuestions(world, canSay()),
    i: 0,
    ok: 0,
    hearts: 3,
    score: 0,
    state: "count",
    cd: 3.2,
    inv: 0,
    raf: 0,
    last: 0,
    eatT: 0,
    mouth: 0,
    fx: [],
    player: null,
    enemies: null,
    items: [],
    msg: "",
    msgOk: null,
  };
  window.scrollTo(0, 0); // games start at the top, with Exit and Pause in view
  $("#app").innerHTML =
    `<div class="wrap game" style="--c:${world.color}"><h1 class="sr-only">Maze · ${esc(world.title)}</h1>
    <div class="hud"><button class="back" id="quit">← Exit</button><span class="pill" id="prog"></span><span class="pill" id="pts"></span><span class="hearts" id="hearts" aria-label="Lives"></span>
      <span class="row" style="gap:6px"><button class="iconb" id="pz" aria-label="Pause">${ui("pause")}</button><button class="iconb" id="hp" aria-label="How to play">${ui("question")}</button></span></div>
    <div class="q" id="q" aria-live="polite"></div>
    <div class="board" id="board"><canvas id="cv" aria-label="Maze. Use the arrow keys to move Txinpi."></canvas></div>
    <div class="pad" id="pad"><button class="u" data-d="u" aria-label="Up">▲</button><button class="l" data-d="l" aria-label="Left">◀</button><button class="d" data-d="d" aria-label="Down">▼</button><button class="r" data-d="r" aria-label="Right">▶</button></div>
    <p class="note mz-help">Move with the arrow keys (or W A S D) or click in the maze where you want to go. Avoid the rain clouds!</p>
    <p class="note mz-help-touch">Swipe on the maze or slide your thumb on the arrows. Avoid the rain clouds!</p></div>`;

  $("#quit").onclick = () => {
    stop();
    renderWorld(world);
  };
  $("#pz").onclick = togglePause;
  $("#hp").onclick = () => {
    if (document.querySelector(".modal")) return;
    const wasRunning = G.state === "play" || G.state === "count";
    if (wasRunning) togglePause();
    howTo("maze", () => wasRunning && G.state === "hold" && togglePause(), true);
  };
  bindPointerControls();
  sizeCanvas();
  G.ro = new ResizeObserver(sizeCanvas);
  G.ro.observe($("#board"));
  newRound();
  G.raf = requestAnimationFrame(loop);
}

// Touch controls, designed for phones:
// - a big D-pad under the maze: press a button, or slide your thumb across the pad;
// - swipe anywhere on the maze (a short flick is enough);
// - with a mouse, clicking in the maze moves Txinpi towards that point.
// A tap on the maze does nothing on touch screens, so it never fights a swipe.
const dirOf = (dx, dy) => (Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "r" : "l") : dy > 0 ? "d" : "u");

function turn(k) {
  if (!G || !G.player || G.player.next === k) return;
  setDir(k);
  if (navigator.vibrate) navigator.vibrate(6);
}

function bindPointerControls() {
  const board = $("#board");
  const pad = $("#pad");

  const padDir = (e) => {
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const b = el && el.closest("[data-d]");
    $$("#pad [data-d]").forEach((x) => x.classList.toggle("on", x === b));
    if (b) turn(b.dataset.d);
  };
  pad.onpointerdown = (e) => {
    e.preventDefault();
    pad.setPointerCapture(e.pointerId);
    padDir(e);
  };
  pad.onpointermove = (e) => {
    if (pad.hasPointerCapture(e.pointerId)) padDir(e);
  };
  pad.onpointerup = pad.onpointercancel = () => $$("#pad [data-d]").forEach((x) => x.classList.remove("on"));
  pad.oncontextmenu = (e) => e.preventDefault();

  let start = null;
  let lastTouch = 0;
  board.onpointerdown = (e) => {
    if (e.pointerType === "mouse") return;
    lastTouch = Date.now();
    e.preventDefault();
    board.setPointerCapture(e.pointerId);
    start = { x: e.clientX, y: e.clientY };
  };
  board.onpointermove = (e) => {
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) > 14) {
      turn(dirOf(dx, dy));
      start = { x: e.clientX, y: e.clientY };
    }
  };
  board.onpointerup = board.onpointercancel = () => {
    start = null;
  };
  board.onclick = (e) => {
    if (Date.now() - lastTouch < 800) return; // a tap on a touch screen is not a move
    const R = board.getBoundingClientRect();
    const s = R.width / COLS;
    const [px, py] = position(G.player);
    const dx = (e.clientX - R.left) / s - (px + 0.5);
    const dy = (e.clientY - R.top) / s - (py + 0.5);
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
    setDir(dirOf(dx, dy));
  };
}

document.addEventListener("keydown", (e) => {
  if (!G || G.state === "off") return;
  const typing = e.target.tagName === "INPUT";
  if ((e.key === " " || e.key === "p") && !typing && $("#pz")) {
    e.preventDefault();
    togglePause();
    return;
  }
  if (G.state === "hold") return;
  const k = { ArrowUp: "u", ArrowDown: "d", ArrowLeft: "l", ArrowRight: "r", w: "u", s: "d", a: "l", d: "r" }[
    e.key
  ];
  if (k && !typing) {
    e.preventDefault();
    setDir(k);
  }
});

function stop() {
  if (!G) return;
  cancelAnimationFrame(G.raf);
  G.ro?.disconnect();
  G.state = "off";
}

function sizeCanvas() {
  const cv = $("#cv");
  if (!cv) return;
  const r = window.devicePixelRatio || 1;
  cv.width = cv.clientWidth * r;
  cv.height = cv.clientHeight * r;
}

/** Place the answers of the current question far from the player and from each other. */
function newRound() {
  const q = G.qs[G.i];
  G.player = G.player || mover(...START, speed());
  const far = shuffle(
    OPEN_CELLS.filter(
      ([c, r]) =>
        Math.abs(c - G.player.c) + Math.abs(r - G.player.r) > 5 &&
        !ENEMY_STARTS.some(([ec, er]) => ec === c && er === r),
    ),
  );
  const cells = [];
  for (const cell of far) {
    if (cells.length === q.opts.length) break;
    if (cells.every((u) => Math.abs(u[0] - cell[0]) + Math.abs(u[1] - cell[1]) > 3)) cells.push(cell);
  }
  for (const cell of far) {
    if (cells.length >= q.opts.length) break;
    if (!cells.includes(cell)) cells.push(cell);
  }
  G.items = q.opts.map((o, i) => ({ o, i, c: cells[i][0], r: cells[i][1], gone: false }));
  G.enemies = G.enemies || ENEMY_STARTS.map(([c, r]) => mover(c, r, speed() * 0.48));
  G.msg = "";
  G.msgOk = null;
  drawQuestion();
  if (q.listen) setTimeout(() => say(q.say), 300);
}

function drawQuestion() {
  const q = G.qs[G.i];
  const n = Math.min(G.i + 1, G.qs.length);
  $("#prog").innerHTML =
    `<span class="long">Question </span>${n}<span class="long"> of</span><span class="short">/</span>${G.qs.length}`;
  $("#pts").innerHTML = `${G.score}<span class="long"> points</span><span class="short"> pts</span>`;
  $("#hearts").textContent = "♥".repeat(G.hearts) + "♡".repeat(3 - G.hearts);
  const letters = !q.opts[0].pic;
  $("#q").innerHTML =
    `<div class="row" style="justify-content:space-between"><span class="kind">${esc(q.kind)}</span>${canSay() ? `<button class="speak" id="sp">${SPEAKER_ICON}Listen</button>` : ""}</div>
    ${q.pic ? `<div class="row"><span class="pic">${emo(q.pic)}</span><span style="font-weight:700">${esc(q.sub)}</span></div>` : ""}
    ${q.show ? `<div class="prompt">${esc(q.show)}</div>` : ""}
    ${letters ? `<div class="legend">${G.items.map((it) => `<span class="chip${it.gone ? " gone" : ""}"><b style="background:${LETTER_COLORS[it.i]}">${LETTERS[it.i]}</b>${esc(it.o.txt)}</span>`).join("")}</div>` : ""}
    <p class="msg ${G.msgOk === true ? "ok" : G.msgOk === false ? "bad" : ""}">${esc(G.msg)}</p>`;
  if ($("#sp")) $("#sp").onclick = () => say(q.say);
}

/** Queue a direction; reversing takes effect immediately. */
function setDir(k) {
  if (!G || !G.player) return;
  const m = G.player;
  m.next = k;
  if (k === OPPOSITE[m.dir] && (m.tc !== m.c || m.tr !== m.r)) {
    [m.c, m.tc] = [m.tc, m.c];
    [m.r, m.tr] = [m.tr, m.r];
    m.t = 1 - m.t;
    m.dir = k;
  }
}

function step(m, dt, isPlayer) {
  m.t += dt * m.sp;
  while (m.t >= 1) {
    if (m.tc !== m.c || m.tr !== m.r) {
      m.c = m.tc;
      m.r = m.tr;
      if (isPlayer) arrive();
    }
    if (G.state !== "play") return;
    let d = null;
    if (isPlayer) {
      if (m.next && isOpen(m.c + DIRS[m.next][0], m.r + DIRS[m.next][1])) m.dir = m.next;
      if (m.dir && isOpen(m.c + DIRS[m.dir][0], m.r + DIRS[m.dir][1])) d = m.dir;
    } else {
      // Clouds wander, and sometimes move towards the player.
      let choices = Object.keys(DIRS).filter(
        (k) => isOpen(m.c + DIRS[k][0], m.r + DIRS[k][1]) && k !== OPPOSITE[m.dir],
      );
      if (!choices.length) choices = [OPPOSITE[m.dir]];
      const p = G.player;
      const dist = (k) => Math.abs(m.c + DIRS[k][0] - p.c) + Math.abs(m.r + DIRS[k][1] - p.r);
      d =
        Math.random() < 0.35
          ? choices.sort((a, b) => dist(a) - dist(b))[0]
          : choices[Math.floor(Math.random() * choices.length)];
      m.dir = d;
    }
    if (!d) {
      m.t = 1;
      return;
    }
    m.tc = m.c + DIRS[d][0];
    m.tr = m.r + DIRS[d][1];
    m.t -= 1;
  }
}

function arrive() {
  const it = G.items.find((x) => !x.gone && x.c === G.player.c && x.r === G.player.r);
  if (!it) return;
  const q = G.qs[G.i];
  it.gone = true;
  G.eatT = 0.35;
  if (q.ref && !q.noted) {
    q.noted = true; // only the first try counts for word practice
    G.tracker.answer(q.ref, it.o.ok);
  }
  if (it.o.ok) {
    G.ok += q.miss ? 0 : 1;
    G.score += q.miss ? 5 : 10;
    G.fx.push({ c: it.c, r: it.r, txt: q.miss ? "+5" : "+10", col: "#1fa463", t: 0 });
    sfx("ok");
    confetti(40);
    G.msg = (q.miss ? "Good! " : "Great! ") + q.ans + (q.tip ? " · " + q.tip : "");
    G.msgOk = true;
    say(q.say);
    G.state = "pause";
    drawQuestion();
    setTimeout(() => {
      if (!G || G.state !== "pause") return;
      G.i++;
      if (G.i >= G.qs.length) return endGame(true);
      G.state = "play";
      newRound();
    }, 1300);
  } else {
    q.miss = true;
    G.fx.push({ c: it.c, r: it.r, txt: "✗", col: "#e0342b", t: 0 });
    sfx("bad");
    shake($("#board"));
    G.msg = `Not that one! That's ${it.o.txt}. Find the right one.`;
    G.msgOk = false;
    loseLife();
  }
}

function loseLife(byCloud = false) {
  if (byCloud) {
    sfx("hurt");
    shake($("#board"));
  }
  G.hearts--;
  G.inv = 1.6;
  drawQuestion();
  if (G.hearts <= 0) {
    G.state = "pause";
    setTimeout(() => endGame(false), 700);
  }
}

function togglePause() {
  if (!G) return;
  if (G.state === "play" || G.state === "count") {
    G.prev = G.state;
    G.state = "hold";
    $("#pz").innerHTML = ui("play");
    $("#pz").setAttribute("aria-label", "Resume");
  } else if (G.state === "hold") {
    G.state = G.prev || "play";
    G.last = 0;
    $("#pz").innerHTML = ui("pause");
    $("#pz").setAttribute("aria-label", "Pause");
  }
}

function loop(ts) {
  if (!G || G.state === "off") return;
  const dt = Math.min(0.05, (ts - (G.last || ts)) / 1000);
  G.last = ts;
  G.mouth += dt * 10;
  if (G.state === "play") {
    step(G.player, dt, true);
    G.enemies.forEach((e) => step(e, dt, false));
    G.inv = Math.max(0, G.inv - dt);
    if (G.inv <= 0) {
      const [px, py] = position(G.player);
      for (const e of G.enemies) {
        const [ex, ey] = position(e);
        if (Math.hypot(px - ex, py - ey) < 0.6) {
          G.msg = "A rain cloud! You lost a life.";
          G.msgOk = false;
          Object.assign(G.player, mover(...START, speed()));
          loseLife(true);
          break;
        }
      }
    }
  }
  if (G.state === "count") {
    G.cd -= dt;
    if (G.cd <= 0) {
      G.state = "play";
      sfx("ok");
    }
  }
  G.fx.forEach((f) => (f.t += dt));
  G.fx = G.fx.filter((f) => f.t < 1);
  G.eatT = Math.max(0, G.eatT - dt);
  const cv = $("#cv");
  if (cv) drawMaze(cv, G);
  G.raf = requestAnimationFrame(loop);
}

function endGame(won) {
  stop();
  const { world, ok, score, qs, tracker } = G;
  const pct = won ? (100 * ok) / qs.length : Math.min(30, (100 * ok) / qs.length);
  finish(world, {
    game: "maze",
    pct,
    score,
    ok,
    total: qs.length,
    title: won ? "Maze complete!" : "The rain got you!",
    ...tracker.result(),
    again: () => startMaze(world),
  });
}
