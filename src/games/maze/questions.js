// Builds the 10 questions of a maze game from a world's content.
// Picture worlds: eat the right picture. Words-only worlds: read the meaning, eat the word.

import { pick, shuffle } from "../../core/utils.js";
import { grammarOptions } from "../../core/content.js";

const grammarQuestion = (g) => {
  const opts = grammarOptions(g);
  return {
    kind: "Complete the sentence",
    show: g.sentence,
    opts: shuffle(opts.map((t, i) => ({ txt: t, ok: i === 0 }))),
    tip: g.tip,
    say: g.sentence.replace("___", g.answer),
    ans: g.answer,
  };
};

/**
 * @param {object} world
 * @param {boolean} canListen whether audio questions can be used
 */
export function makeQuestions(world, canListen) {
  const q = [];
  const w = shuffle(world.words);
  const others = (x) =>
    pick(
      world.words.filter((y) => y !== x),
      3,
    );
  const options = (x, withPictures) =>
    shuffle([x, ...others(x)]).map((o) => ({
      ...(withPictures ? { pic: o.picture } : {}),
      txt: o.word,
      ok: o === x,
    }));

  if (world.wordsOnly || world.withClue) {
    // withClue worlds (feelings): the face comes with its situation, and you eat the word.
    const meaning = (x) => ({
      kind: world.withClue
        ? "How do you feel? Read and eat the right word!"
        : "Read the meaning. Eat the right word!",
      ...(world.withClue ? { pic: x.picture, sub: x.clue, show: "" } : { show: x.clue }),
      opts: options(x, false),
      say: x.word,
      ans: x.word,
      ref: x,
    });
    for (let i = 0; i < 5; i++) q.push(meaning(w[i]));
    for (let i = 5; i < 7; i++)
      q.push(
        canListen
          ? {
              ...meaning(w[i]),
              kind: "Listen. Eat the words you hear!",
              show: "",
              pic: undefined,
              listen: true,
            }
          : meaning(w[i]),
      );
    pick(world.grammar, 3).forEach((g) => q.push(grammarQuestion(g)));
    return shuffle(q);
  }

  const picture = (x, kind, listen = false) => ({
    kind,
    show: listen ? "" : x.word,
    opts: options(x, true),
    say: x.word,
    listen,
    ans: x.word,
    ref: x,
  });
  for (let i = 0; i < 2; i++) q.push(picture(w[i], "Eat the picture of…"));
  q.push({ ...picture(w[2], "Read the clue and eat the right picture"), show: w[2].clue });
  for (let i = 3; i < 5; i++)
    q.push(
      canListen
        ? picture(w[i], "Listen and eat the right picture", true)
        : picture(w[i], "Eat the picture of…"),
    );
  for (let i = 5; i < 8; i++) {
    const x = w[i % w.length];
    q.push({
      kind: "What is it? Read the clue.",
      pic: x.picture,
      sub: x.clue,
      opts: options(x, false),
      say: x.word,
      ans: x.word,
      ref: x,
    });
  }
  pick(world.grammar, 2).forEach((g) => q.push(grammarQuestion(g)));
  return shuffle(q);
}
