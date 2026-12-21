// Static description of the games (no behaviour here — see src/games).
// Which games a world offers depends on its level and content: see gamesFor() in content.js.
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
  {
    id: "story",
    color: "#2e7d6b",
    icon: "book-bookmark",
    title: "Story time",
    description: "Read or listen to a short story and answer.",
    difficulty: "Reading",
  },
  {
    id: "guess",
    color: "#33608c",
    icon: "lightbulb",
    title: "Word guess",
    description: "Guess the word in six tries, with a clue.",
    difficulty: "Puzzle",
  },
  {
    id: "cross",
    color: "#7a5c3e",
    icon: "grid-nine",
    title: "Crossword",
    description: "Fill the crossword with the meanings as clues.",
    difficulty: "Puzzle",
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
    "The last three words are a dictation: listen and write!",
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
  story: [
    "Read the story. Press Listen to hear it.",
    "Answer the questions. You can read the story again any time.",
    "Every right answer = 10 points.",
  ],
  guess: [
    "Read the clue and write a word with the right number of letters.",
    "Green = right letter, right place. Yellow = in the word, wrong place. Grey = not in the word.",
    "You have six tries. Fewer tries = more points!",
  ],
  cross: [
    "Tap a clue or a square and write the word.",
    "Across words go → and down words go ↓. Tap the square again to change direction.",
    "Press Check to see your mistakes. Finish when you are ready.",
  ],
};

export const AVATARS = [
  "🦊",
  "🐼",
  "🐸",
  "🐙",
  "🦉",
  "🐯",
  "🐨",
  "🦄",
  "🐧",
  "🐲",
  "🦁",
  "🐝",
  "🐶",
  "🐱",
  "🐰",
  "🐻",
  "🐵",
  "🦖",
  "🐢",
  "🦋",
  "🐬",
  "🦈",
  "🐺",
  "🦝",
];
/** Letter styles for a player's nickname (fonts are inside the app, no internet needed). */
export const NAME_FONTS = [
  { id: "classic", title: "Classic", family: "'Baloo 2', sans-serif" },
  { id: "round", title: "Bubbly", family: "'Fredoka', sans-serif" },
  { id: "script", title: "Fancy", family: "'Pacifico', cursive" },
  { id: "marker", title: "Marker", family: "'Permanent Marker', cursive" },
  { id: "block", title: "Block", family: "'Bungee', sans-serif" },
  { id: "pixel", title: "Pixel", family: "'Press Start 2P', monospace" },
];

/** App colours a player can choose (header, accents, highlights). Checked for contrast. */
export const SKINS = [
  { id: "sea", title: "Sea", band: "#12355b", accent: "#ff6b4a", glow: "#ffd166" },
  { id: "forest", title: "Forest", band: "#1f4d3a", accent: "#e76f51", glow: "#f4d35e" },
  { id: "sunset", title: "Sunset", band: "#6b2d5c", accent: "#ff7b3a", glow: "#ffd166" },
  { id: "berry", title: "Berry", band: "#4a2c7a", accent: "#ff5d8f", glow: "#ffe066" },
  { id: "night", title: "Night", band: "#1b1f3b", accent: "#3fb6dc", glow: "#c3f584" },
  { id: "lava", title: "Lava", band: "#5a1f1f", accent: "#ff9f1c", glow: "#ffe8a3" },
  { id: "sky", title: "Sky", band: "#1e4f8a", accent: "#ff8a3d", glow: "#ffe066" },
  { id: "mint", title: "Mint", band: "#0b4a45", accent: "#ff7fa0", glow: "#b8f2e6" },
  { id: "candy", title: "Candy", band: "#7a2852", accent: "#ffb3c6", glow: "#ffe066" },
  { id: "gold", title: "Gold", band: "#4a3500", accent: "#ffbe0b", glow: "#fff3b0" },
  { id: "grape", title: "Grape", band: "#3c1f5c", accent: "#c77dff", glow: "#ffd166" },
  { id: "galaxy", title: "Galaxy", band: "#0d0b26", accent: "#f72585", glow: "#4cc9f0" },
  { id: "reef", title: "Reef", band: "#164e63", accent: "#ff7f50", glow: "#ffd6a5" },
  { id: "jungle", title: "Jungle", band: "#234d20", accent: "#ffb703", glow: "#c5f277" },
  { id: "cherry", title: "Cherry", band: "#6a0f2a", accent: "#ff99ac", glow: "#ffe5ec" },
  { id: "storm", title: "Storm", band: "#2b2d42", accent: "#ef233c", glow: "#edf2f4" },
  // Light ones: pale header with dark text (tone: "light").
  { id: "peach", title: "Peach", tone: "light", band: "#ffe1d6", accent: "#d1495b", glow: "#9a3412" },
  { id: "lilac", title: "Lilac", tone: "light", band: "#ece4ff", accent: "#7b2cbf", glow: "#5a189a" },
  { id: "pistachio", title: "Pistachio", tone: "light", band: "#dcf5ec", accent: "#0f7b6c", glow: "#14532d" },
  { id: "lemon", title: "Lemon", tone: "light", band: "#fff4c2", accent: "#c2410c", glow: "#7c4a03" },
  { id: "cloud", title: "Cloud", tone: "light", band: "#dbeefe", accent: "#1d4ed8", glow: "#1e3a8a" },
  { id: "blossom", title: "Blossom", tone: "light", band: "#ffe0ec", accent: "#c2185b", glow: "#880e4f" },
  { id: "pearl", title: "Pearl", tone: "light", band: "#eef1f5", accent: "#3a6ea5", glow: "#12355b" },
  { id: "sand", title: "Sand", tone: "light", band: "#f6ead7", accent: "#a65e1a", glow: "#6b3d0e" },
];

/** Background colours for the avatar circle (all pass contrast checks with the emoji). */
export const AVATAR_COLORS = [
  "#ffd166",
  "#bfe3ef",
  "#f6c3cb",
  "#cfe8c9",
  "#e3d4f2",
  "#ffe0bd",
  "#d8dee6",
  "#b8e0d2",
];

export const MAZE_SPEEDS = { slow: 3.6, normal: 5, fast: 6.4 };
