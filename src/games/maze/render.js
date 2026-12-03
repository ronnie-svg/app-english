// Canvas drawing for the maze (walls, answers, clouds, Txinpi, effects, overlays).

import { MAP, COLS, ROWS, DIRS, LETTERS, LETTER_COLORS } from "./map.js";
import { emojiImage } from "../../ui/icons.js";

export const position = (m) => [m.c + (m.tc - m.c) * Math.min(m.t, 1), m.r + (m.tr - m.r) * Math.min(m.t, 1)];

const isDark = () => {
  const theme = document.documentElement.dataset.theme;
  return theme === "dark" || (theme !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
};

function roundRect(x, a, b, w, h, r) {
  x.beginPath();
  x.moveTo(a + r, b);
  x.arcTo(a + w, b, a + w, b + h, r);
  x.arcTo(a + w, b + h, a, b + h, r);
  x.arcTo(a, b + h, a, b, r);
  x.arcTo(a, b, a + w, b, r);
  x.closePath();
}

function drawSpark(x, cx, cy, s, dir, G) {
  const r = s * 0.42;
  const g = 1 + G.eatT;
  x.save();
  x.translate(cx, cy);
  x.scale(g, g);
  x.beginPath();
  x.moveTo(0, -r * 1.15);
  x.bezierCurveTo(r * 0.5, -r * 0.6, r, -r * 0.1, r, r * 0.25);
  x.arc(0, r * 0.25, r, 0, Math.PI);
  x.bezierCurveTo(-r, -r * 0.2, -r * 0.5, -r * 0.5, -r * 0.2, -r * 0.75);
  x.closePath();
  x.fillStyle = "#ff5a36";
  x.fill();
  x.beginPath();
  x.arc(0, r * 0.35, r * 0.6, 0, 7);
  x.fillStyle = "#ffcf33";
  x.fill();
  const [dx, dy] = dir ? DIRS[dir] : [0, 0];
  const o = r * 0.12;
  for (const ex of [-0.32, 0.32]) {
    x.beginPath();
    x.arc(r * ex, r * 0.1, r * 0.2, 0, 7);
    x.fillStyle = "#fff";
    x.fill();
    x.beginPath();
    x.arc(r * ex + dx * o, r * 0.1 + dy * o, r * 0.1, 0, 7);
    x.fillStyle = "#1b1a33";
    x.fill();
  }
  const m = Math.abs(Math.sin(G.mouth)) * 0.22 + 0.04;
  x.beginPath();
  x.ellipse(dx * o, r * 0.55, r * 0.24, r * m, 0, 0, 7);
  x.fillStyle = "#1b1a33";
  x.fill();
  x.restore();
}

function drawCloud(x, cx, cy, s) {
  const r = s * 0.2;
  x.fillStyle = "#7d8799";
  for (const [a, b, k] of [
    [-1.1, 0.2, 1],
    [0, -0.4, 1.3],
    [1.1, 0.2, 1],
    [0, 0.35, 1.1],
  ]) {
    x.beginPath();
    x.arc(cx + a * r, cy + b * r, r * k, 0, 7);
    x.fill();
  }
  x.strokeStyle = "#3a6df0";
  x.lineWidth = s * 0.05;
  x.lineCap = "round";
  for (const a of [-0.9, 0, 0.9]) {
    x.beginPath();
    x.moveTo(cx + a * r, cy + r * 1.4);
    x.lineTo(cx + a * r - r * 0.25, cy + r * 2);
  }
  x.stroke();
  x.fillStyle = "#1b1a33";
  for (const a of [-0.45, 0.45]) {
    x.beginPath();
    x.arc(cx + a * r, cy, r * 0.18, 0, 7);
    x.fill();
  }
}

/** Draw one frame of the game state G on canvas cv. */
export function drawMaze(cv, G) {
  const x = cv.getContext("2d");
  const W = cv.width;
  const H = cv.height;
  const s = W / COLS;
  x.clearRect(0, 0, W, H);
  x.fillStyle = isDark() ? "#132a40" : "#e6eef5";
  x.fillRect(0, 0, W, H);

  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++)
      if (MAP[r][c] === "#") {
        x.fillStyle = G.world.color;
        roundRect(x, c * s + 1, r * s + 1, s - 2, s - 2, s * 0.25);
        x.fill();
        x.fillStyle = "rgba(255,255,255,.28)";
        roundRect(x, c * s + 3, r * s + 2, s - 6, s * 0.3, s * 0.15);
        x.fill();
      }

  for (const it of G.items) {
    if (it.gone) continue;
    const cx = (it.c + 0.5) * s;
    const cy = (it.r + 0.5) * s;
    const bob = 1 + Math.sin(G.mouth * 0.4 + it.i) * 0.05;
    x.beginPath();
    x.arc(cx, cy, s * 0.46 * bob, 0, 7);
    x.fillStyle = it.o.pic ? "#ffffff" : LETTER_COLORS[it.i];
    x.fill();
    x.lineWidth = s * 0.06;
    x.strokeStyle = it.o.pic ? LETTER_COLORS[it.i] : "#ffffff";
    x.stroke();
    x.textAlign = "center";
    x.textBaseline = "middle";
    if (it.o.pic) {
      const img = emojiImage(it.o.pic);
      const k = s * 0.62;
      if (img && img.complete && img.naturalWidth) x.drawImage(img, cx - k / 2, cy - k / 2, k, k);
      else {
        x.font = `${s * 0.58}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
        x.fillText(it.o.pic, cx, cy + s * 0.03);
      }
    } else {
      x.fillStyle = "#fff";
      x.font = `800 ${s * 0.5}px "Baloo 2",sans-serif`;
      x.fillText(LETTERS[it.i], cx, cy + s * 0.04);
    }
  }

  for (const e of G.enemies) {
    const [ex, ey] = position(e);
    drawCloud(x, (ex + 0.5) * s, (ey + 0.5) * s, s);
  }

  const [px, py] = position(G.player);
  const blinking = G.inv > 0 && Math.floor(G.inv * 8) % 2;
  if (!blinking) drawSpark(x, (px + 0.5) * s, (py + 0.5) * s, s, G.player.dir, G);

  for (const f of G.fx) {
    x.globalAlpha = 1 - f.t;
    x.fillStyle = f.col;
    x.font = `800 ${s * 0.7}px "Baloo 2",Nunito,sans-serif`;
    x.textAlign = "center";
    x.lineWidth = s * 0.12;
    x.strokeStyle = "#fff";
    const fy = (f.r + 0.2 - f.t * 1.2) * s;
    x.strokeText(f.txt, (f.c + 0.5) * s, fy);
    x.fillText(f.txt, (f.c + 0.5) * s, fy);
    x.globalAlpha = 1;
  }

  if (G.state === "count" || G.state === "hold") {
    x.fillStyle = "rgba(27,26,51,.55)";
    x.fillRect(0, 0, W, H);
    x.fillStyle = "#fff";
    x.textAlign = "center";
    x.textBaseline = "middle";
    const big = G.state === "hold" ? "Paused" : G.cd > 0.25 ? String(Math.ceil(G.cd - 0.2)) : "Go!";
    x.font = `800 ${s * (G.state === "hold" ? 1.6 : 3)}px "Baloo 2",Nunito,sans-serif`;
    x.fillText(big, W / 2, H / 2);
    x.font = `700 ${s * 0.45}px Nunito,sans-serif`;
    x.fillText(G.state === "hold" ? "Press ▶ or Space to continue" : "Get ready…", W / 2, H / 2 + s * 1.6);
  }
}
