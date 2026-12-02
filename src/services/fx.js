// Visual feedback: confetti and shake. Both respect "reduce motion".

import { calm } from "../core/utils.js";

const COLORS = ["#ff5a36", "#ffcf33", "#2a9d8f", "#3a86ff", "#e8467c", "#2bb673"];

export function confetti(count = 90) {
  if (calm()) return;
  const c = document.createElement("canvas");
  c.className = "confetti";
  document.body.appendChild(c);
  const W = (c.width = innerWidth);
  const H = (c.height = innerHeight);
  const x = c.getContext("2d");
  const pieces = Array.from({ length: count }, () => ({
    x: W / 2 + (Math.random() - 0.5) * W * 0.3,
    y: H * 0.35,
    vx: (Math.random() - 0.5) * 12,
    vy: -Math.random() * 12 - 4,
    r: Math.random() * 6 + 4,
    c: COLORS[Math.floor(Math.random() * COLORS.length)],
    a: Math.random() * 6,
  }));
  const t0 = performance.now();
  const frame = (ts) => {
    const k = (ts - t0) / 1000;
    x.clearRect(0, 0, W, H);
    pieces.forEach((q) => {
      q.vy += 0.35;
      q.x += q.vx;
      q.y += q.vy;
      q.a += 0.2;
      x.save();
      x.translate(q.x, q.y);
      x.rotate(q.a);
      x.fillStyle = q.c;
      x.fillRect(-q.r / 2, -q.r / 4, q.r, q.r / 2);
      x.restore();
    });
    if (k < 1.8) requestAnimationFrame(frame);
    else c.remove();
  };
  requestAnimationFrame(frame);
}

export function shake(el) {
  if (!el || calm()) return;
  el.classList.remove("shake");
  void el.offsetWidth; // restart the CSS animation
  el.classList.add("shake");
}
