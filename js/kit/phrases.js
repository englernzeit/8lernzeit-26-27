/**
 * phrases — the sheet "Help for writers" (week 7): sentence starts, linking
 * words and better words than "nice", to read beside the text.
 *
 * task.parts = [{ title, de?, rows: [[left, de?, right]] }]
 */

import { el } from "./util.js";

export function createPhrases(task) {
  return el("div.kit-phr", {}, task.parts.map((p) => el("section.kit-phr__part", {},
    el("h3", {}, p.title, p.de ? el("span", { lang: "de", text: p.de }) : null),
    el("dl", {}, p.rows.map(([a, de, b]) => el("div.kit-phr__row", {},
      el("dt", {}, a, de ? el("span", { lang: "de", text: de }) : null), el("dd", { text: b })))))));
}
