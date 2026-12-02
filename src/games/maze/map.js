// Maze layout and grid helpers. "#" = wall, "." = path.

export const MAP = [
  "###############",
  "#.....#.#.....#",
  "#.###.#.#.###.#",
  "#.#.........#.#",
  "#.#.##.#.##.#.#",
  "#......#......#",
  "#.##.#####.##.#",
  "#....#...#....#",
  "#.##...#...##.#",
  "#....#...#....#",
  "###############",
];

export const COLS = MAP[0].length;
export const ROWS = MAP.length;
export const START = [7, 7];
export const ENEMY_STARTS = [
  [1, 1],
  [13, 1],
];
export const LETTERS = ["A", "B", "C", "D"];
export const LETTER_COLORS = ["#ff5a36", "#0aa1a1", "#e0a400", "#3a6df0"];
export const DIRS = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };
export const OPPOSITE = { u: "d", d: "u", l: "r", r: "l" };

export const isOpen = (c, r) => r >= 0 && r < ROWS && c >= 0 && c < COLS && MAP[r][c] !== "#";

export const OPEN_CELLS = MAP.flatMap((row, r) =>
  [...row].map((ch, c) => (ch !== "#" ? [c, r] : null)).filter(Boolean),
);
