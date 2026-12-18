// Crossword layout (pure, tested): places words on a grid so they cross each other.
//
// Classic greedy method: put the longest word across, then place every other word where it
// crosses a letter already on the grid, never touching other words side by side. We try a few
// random orders and keep the layout with the most words (then the most compact one).

const key = (x, y) => `${x},${y}`;

function tryPlace(grid, word, x, y, dir) {
  const dx = dir === "across" ? 1 : 0;
  const dy = dir === "across" ? 0 : 1;
  // The squares just before and after the word must be empty.
  if (grid.has(key(x - dx, y - dy)) || grid.has(key(x + dx * word.length, y + dy * word.length))) return -1;
  let crossings = 0;
  for (let i = 0; i < word.length; i++) {
    const cx = x + dx * i;
    const cy = y + dy * i;
    const cell = grid.get(key(cx, cy));
    if (cell) {
      if (cell.ch !== word[i] || cell[dir]) return -1; // different letter, or same direction overlap
      crossings++;
    } else {
      // A new letter must not touch a neighbour on its sides (that would make a fake word).
      if (grid.has(key(cx + dy, cy + dx)) || grid.has(key(cx - dy, cy - dx))) return -1;
    }
  }
  return crossings;
}

function put(grid, placed, entry) {
  const { word, x, y, dir } = entry;
  for (let i = 0; i < word.length; i++) {
    const k = key(x + (dir === "across" ? i : 0), y + (dir === "down" ? i : 0));
    const cell = grid.get(k) || { ch: word[i] };
    cell[dir] = true;
    grid.set(k, cell);
  }
  placed.push(entry);
}

function attempt(words, random) {
  const grid = new Map();
  const placed = [];
  const order = [words[0], ...words.slice(1).sort(() => random() - 0.5)];
  put(grid, placed, { ...order[0], x: 0, y: 0, dir: "across" });
  for (const w of order.slice(1)) {
    let best = null;
    for (const p of placed)
      for (let i = 0; i < p.word.length; i++)
        for (let j = 0; j < w.word.length; j++) {
          if (p.word[i] !== w.word[j]) continue;
          const dir = p.dir === "across" ? "down" : "across";
          const x = p.dir === "across" ? p.x + i : p.x - j;
          const y = p.dir === "across" ? p.y - j : p.y + i;
          const c = tryPlace(grid, w.word, x, y, dir);
          if (c > 0 && (!best || c > best.c || (c === best.c && random() < 0.3))) best = { x, y, dir, c };
        }
    if (best) put(grid, placed, { ...w, x: best.x, y: best.y, dir: best.dir });
  }
  return placed;
}

/**
 * @param {{word:string, clue:string}[]} entries  words (letters only)
 * @param {{tries?:number, random?:() => number, max?:number}} [opts]
 * @returns {{width:number, height:number, words:{word:string, clue:string, x:number, y:number, dir:"across"|"down", n:number}[]}}
 */
export function buildCrossword(entries, { tries = 30, random = Math.random, max = 8 } = {}) {
  const words = entries
    .map((e) => ({ ...e, orig: e.word, word: e.word.toLowerCase() }))
    .sort((a, b) => b.word.length - a.word.length)
    .slice(0, 12);
  let best = null;
  for (let t = 0; t < tries; t++) {
    const placed = attempt(words, random).slice(0, max);
    const xs = placed.flatMap((p) => [p.x, p.x + (p.dir === "across" ? p.word.length - 1 : 0)]);
    const ys = placed.flatMap((p) => [p.y, p.y + (p.dir === "down" ? p.word.length - 1 : 0)]);
    const width = Math.max(...xs) - Math.min(...xs) + 1;
    const height = Math.max(...ys) - Math.min(...ys) + 1;
    const scoreOf = placed.length * 1000 - width * height;
    if (!best || scoreOf > best.scoreOf)
      best = { placed, minX: Math.min(...xs), minY: Math.min(...ys), width, height, scoreOf };
  }
  // Move to (0,0) and number the starts, reading order (top to bottom, left to right).
  const list = best.placed.map((p) => ({ ...p, x: p.x - best.minX, y: p.y - best.minY }));
  const starts = [...new Set(list.map((p) => key(p.x, p.y)))].sort((a, b) => {
    const [ax, ay] = a.split(",").map(Number);
    const [bx, by] = b.split(",").map(Number);
    return ay - by || ax - bx;
  });
  list.forEach((p) => (p.n = starts.indexOf(key(p.x, p.y)) + 1));
  list.sort((a, b) => a.n - b.n || (a.dir === "across" ? -1 : 1));
  return { width: best.width, height: best.height, words: list };
}

/** Letter at each square: Map "x,y" → letter. */
export function cellsOf(layout) {
  const cells = new Map();
  for (const p of layout.words)
    for (let i = 0; i < p.word.length; i++)
      cells.set(key(p.x + (p.dir === "across" ? i : 0), p.y + (p.dir === "down" ? i : 0)), p.word[i]);
  return cells;
}
