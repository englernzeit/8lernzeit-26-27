/**
 * The widget kit — the same widgets as Klasse 9's new system (its
 * DESIGN-SYSTEM.md §18), plus what the Unit 3 project weeks need:
 * map-pins (California map), done-when (the week's three ticks), family,
 * comic, story (pictures + numbered messages) and find (words in the text).
 * The look is this project's own (css/components/kit.css).
 */

import { createText } from "./text.js";
import { createWords } from "./words.js";
import { createChoice } from "./choice.js";
import { createTrueFalse } from "./trueFalse.js";
import { createGaps } from "./gaps.js";
import { createMatch } from "./match.js";
import { createSort } from "./sort.js";
import { createOrder } from "./order.js";
import { createWrite } from "./write.js";
import { createSelfCheck } from "./selfCheck.js";
import { createMapPins } from "./mapPins.js";
import { createDoneWhen } from "./doneWhen.js";
import { createFamily } from "./family.js";
import { createComic } from "./comic.js";
import { createStory } from "./story.js";
import { createFind } from "./find.js";

export const KIT = {
  text: createText,
  words: createWords,
  choice: createChoice,
  "true-false": createTrueFalse,
  gaps: createGaps,
  match: createMatch,
  sort: createSort,
  order: createOrder,
  write: createWrite,
  "self-check": createSelfCheck,
  "map-pins": createMapPins,
  "done-when": createDoneWhen,
  family: createFamily,
  comic: createComic,
  story: createStory,
  find: createFind,
};

/** Widgets that only show something; they are never counted as tasks. */
export const SHOW_ONLY = new Set(["text", "words", "family", "comic", "story"]);
