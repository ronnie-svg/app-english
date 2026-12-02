// Drag-and-drop word ordering used by the Sentences game.
// Works with mouse, touch and keyboard (←/→ on a placed word moves it).

import { $, $$, esc } from "../core/utils.js";
import { sfx } from "../services/audio.js";

/**
 * @param {string[]} words the words of the sentence (in the right order)
 * @param {(order:number[])=>void} onChange called after every change with indexes into `words`
 * @returns {{order:number[], undo:Function, clear:Function, lock:Function}}
 */
export function mountDragOrder(words, onChange) {
  const order = [];
  const box = $("#bt");
  const tilesIn = (skip) => [...box.querySelectorAll("[data-b]")].filter((e) => +e.dataset.b !== skip);
  const insideBox = (x, y) => {
    const r = box.getBoundingClientRect();
    return y > r.top - 36 && y < r.bottom + 36 && x > r.left - 20 && x < r.right + 20;
  };
  const indexAt = (x, y, skip) => {
    let i = 0;
    for (const e of tilesIn(skip)) {
      const r = e.getBoundingClientRect();
      if (y < r.top - 6) break;
      if (y <= r.bottom + 6 && x < r.left + r.width / 2) break;
      i++;
    }
    return i;
  };
  const unmark = () => {
    box.classList.remove("insEnd");
    box.querySelectorAll(".ins").forEach((e) => e.classList.remove("ins"));
  };
  const mark = (x, y, skip) => {
    unmark();
    if (!insideBox(x, y)) return;
    const tiles = tilesIn(skip);
    const i = indexAt(x, y, skip);
    if (tiles[i]) tiles[i].classList.add("ins");
    else box.classList.add("insEnd");
  };

  /** Tap = onTap; drag more than 8px = onDrop(x, y). */
  const dragify = (el, skip, onTap, onDrop) => {
    el.onpointerdown = (e) => {
      if (el.disabled) return;
      e.preventDefault();
      const sx = e.clientX;
      const sy = e.clientY;
      let moved = false;
      try {
        el.setPointerCapture(e.pointerId);
      } catch {}
      el.onpointermove = (ev) => {
        const dx = ev.clientX - sx;
        const dy = ev.clientY - sy;
        if (!moved && Math.hypot(dx, dy) > 8) {
          moved = true;
          el.classList.add("drag");
        }
        if (moved) {
          el.style.transform = `translate(${dx}px,${dy}px) rotate(-3deg)`;
          mark(ev.clientX, ev.clientY, skip);
        }
      };
      const end = (ev) => {
        el.onpointermove = el.onpointerup = el.onpointercancel = null;
        el.style.transform = "";
        el.classList.remove("drag");
        unmark();
        if (ev.type === "pointercancel") return;
        if (moved) onDrop(ev.clientX, ev.clientY);
        else onTap();
      };
      el.onpointerup = end;
      el.onpointercancel = end;
    };
    el.onclick = (e) => {
      if (e.detail === 0) onTap(); // keyboard activation
    };
  };

  const draw = () => {
    box.innerHTML = order
      .map(
        (k, j) =>
          `<button class="tile placed" data-b="${j}" aria-label="${esc(words[k])}, position ${j + 1}. Use left and right arrows to move it.">${esc(words[k])}</button>`,
      )
      .join("");
    $$("[data-t]").forEach((t) => t.classList.toggle("used", order.includes(+t.dataset.t)));
    box.querySelectorAll("[data-b]").forEach((x) => {
      const j = +x.dataset.b;
      dragify(
        x,
        j,
        () => {
          order.splice(j, 1);
          sfx("flip");
          draw();
        },
        (cx, cy) => {
          const k = order.splice(j, 1)[0];
          if (insideBox(cx, cy)) order.splice(indexAt(cx, cy, j), 0, k);
          sfx("tap");
          draw();
        },
      );
      x.onkeydown = (e) => {
        const swap = (to) => {
          [order[to], order[j]] = [order[j], order[to]];
          draw();
          box.querySelectorAll("[data-b]")[to].focus();
        };
        if (e.key === "ArrowLeft" && j > 0) swap(j - 1);
        if (e.key === "ArrowRight" && j < order.length - 1) swap(j + 1);
      };
    });
    onChange(order);
  };

  $$("[data-t]").forEach((t) => {
    const k = +t.dataset.t;
    dragify(
      t,
      -1,
      () => {
        if (!order.includes(k)) {
          order.push(k);
          sfx("tap");
          draw();
        }
      },
      (cx, cy) => {
        if (order.includes(k)) return;
        if (insideBox(cx, cy)) order.splice(indexAt(cx, cy, -1), 0, k);
        else order.push(k);
        sfx("tap");
        draw();
      },
    );
  });

  return {
    order,
    undo: () => {
      order.pop();
      draw();
    },
    clear: () => {
      order.length = 0;
      draw();
    },
    lock: () => $$(".tile").forEach((x) => (x.disabled = true)),
  };
}
