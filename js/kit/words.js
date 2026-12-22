/**
 * words — the key words of the week as small paper cards: tap to hear
 * the word and turn the card to its German meaning. Not counted.
 *
 * task.words = [{ en, de }]
 */

import { el, say } from "./util.js";

const SOUND =
  '<svg class="kit-word__icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>';

export function createWords(task) {
  const grid = el("div.kit-words");
  for (const w of task.words) {
    const card = el("button.kit-word", { type: "button", "aria-label": `${w.en} — ${w.de}` },
      el("span.kit-word__en", { text: w.en }),
      el("span.kit-word__de", { text: w.de, "aria-hidden": "true" }),
    );
    card.insertAdjacentHTML("beforeend", SOUND);
    card.addEventListener("click", () => {
      card.classList.add("is-open");
      say(w.en.replace(/sth\./g, "something"), 0.85);
    });
    grid.append(card);
  }
  return grid;
}
