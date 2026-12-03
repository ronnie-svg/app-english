// Static description of the five games (no behaviour here — see src/games).
// Game ids are stored in saved progress, so do not rename them.

export const GAMES = [
  {
    id: "maze",
    color: "#c0394b",
    icon: "path",
    title: "Maze",
    description: "Guide Txinpi and eat the right answer.",
    difficulty: "Classic",
  },
  {
    id: "mem",
    color: "#3a6ea5",
    icon: "cards",
    title: "Pairs",
    description: "Match each picture with its English word.",
    difficulty: "Easy",
  },
  {
    id: "spell",
    color: "#1f7a8c",
    icon: "pencil-simple-line",
    title: "Spelling",
    description: "Look, listen and write the word.",
    difficulty: "Hard",
  },
  {
    id: "sent",
    color: "#8a4f7d",
    icon: "puzzle-piece",
    title: "Sentences",
    description: "Put words in order and write the missing word.",
    difficulty: "Hard",
  },
  {
    id: "rush",
    color: "#a65e1a",
    icon: "timer",
    title: "Speed run",
    description: "60 seconds: do the picture and the word match?",
    difficulty: "Challenge",
  },
];

export const gameById = (id) => GAMES.find((g) => g.id === id);

/** "How to play" steps shown the first time a child opens each game. */
export const HOW_TO = {
  maze: [
    "Read or listen to the question at the top.",
    "Move Txinpi with the arrow keys, a click or a swipe.",
    "Eat the right answer. Watch out for the rain clouds!",
  ],
  mem: ["Turn over two cards.", "Find a picture and its English word.", "Fewer tries = more stars!"],
  spell: [
    "Look at the picture and read the clue.",
    "Press Listen if you need help.",
    "Write the word. Hint shows one letter (fewer points).",
  ],
  sent: [
    "Tap the words in the right order.",
    "Sometimes you write the missing word.",
    "Press Listen if you need help.",
  ],
  rush: [
    "Look at the picture and the word. Do they match?",
    "Press Yes or No (or the → and ← keys) before the small bar runs out.",
    "Green ✓ = right. Red ✗ = wrong (−2 seconds). Answer fast for more points. Too fast or too slow? Change the game speed in Settings.",
  ],
};

export const AVATARS = ["🦊", "🐼", "🐸", "🐙", "🦉", "🐯", "🐨", "🦄", "🐧", "🐲", "🦁", "🐝"];

export const MAZE_SPEEDS = { slow: 3.6, normal: 5, fast: 6.4 };
