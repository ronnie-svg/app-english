// Maps game ids to their start functions and shows "How to play" first.

import { howTo } from "../ui/howTo.js";
import { startMaze } from "./maze/maze.js";
import { playPairs } from "./pairs.js";
import { playSpelling } from "./spelling.js";
import { playSentences } from "./sentences.js";
import { playSpeedRun } from "./speedrun.js";

const START = {
  maze: startMaze,
  mem: playPairs,
  spell: playSpelling,
  sent: playSentences,
  rush: playSpeedRun,
};

/** Start a game in a world (after the first-time instructions). */
export function play(gameId, world) {
  howTo(gameId, () => START[gameId](world));
}
