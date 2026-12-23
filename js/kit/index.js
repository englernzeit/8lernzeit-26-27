/**
 * The widget kit — the same widgets as Klasse 9's new system (its
 * DESIGN-SYSTEM.md §18), plus what the Unit 3 project weeks need:
 * map-pins (California map), done-when (the week's three ticks), family,
 * comic, story (pictures + numbered messages) and find (words in the text);
 * week 2: pictures (a word under each picture), places (a place in each
 * row), agency (name + slogan on a sign), slides (the Example's slides);
 * week 3: say (pass on what is said: mediation), blog (cross out, mark),
 * info (a place's info card);
 * week 4: bars (a bar chart: read one, draw your own), budget (the plan for
 * $6,000), prices (the price list: circle your places);
 * week 5: place (choose your place of the route, then its task),
 * placecards (the nine place cards), grammar (the grammar booklet);
 * week 6: audio (the player, built into a task card by task.audio).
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
import { createPictures } from "./pictures.js";
import { createPlaces } from "./places.js";
import { createAgency } from "./agency.js";
import { createSlides } from "./slides.js";
import { createSay } from "./say.js";
import { createBlog } from "./blog.js";
import { createInfo } from "./info.js";
import { createBars } from "./bars.js";
import { createBudget } from "./budget.js";
import { createPrices } from "./prices.js";
import { createPlace } from "./place.js";
import { createPlaceCards } from "./placecards.js";
import { createGrammar } from "./grammar.js";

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
  pictures: createPictures,
  places: createPlaces,
  agency: createAgency,
  slides: createSlides,
  say: createSay,
  blog: createBlog,
  info: createInfo,
  bars: createBars,
  budget: createBudget,
  prices: createPrices,
  place: createPlace,
  placecards: createPlaceCards,
  grammar: createGrammar,
};

/** Widgets that only show something; they are never counted as tasks. */
export const SHOW_ONLY = new Set(["text", "words", "family", "comic", "story", "slides", "info", "placecards", "grammar"]);
