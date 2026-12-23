/**
 * turn — "Your turn at the Travel Fair" (week 9): what happens on the day.
 *
 * task.pic   = { src, alt, w, h }
 * task.parts = [{ title, text, de?, say?: ["…"] }]
 */

import { el } from "./util.js";

export function createTurn(task) {
  return el("div.kit-turn", {},
    el("img.kit-turn__pic", { src: task.pic.src, alt: task.pic.alt, decoding: "async", style: `aspect-ratio:${task.pic.w}/${task.pic.h}` }),
    el("div.kit-turn__parts", {}, task.parts.map((p) => el("section", {},
      el("h3", { text: p.title }), el("p", { text: p.text }),
      p.say ? el("p.kit-turn__say", { text: p.say.join(" ") }) : null,
      p.de ? el("p.kit-turn__de", { lang: "de", text: p.de }) : null))));
}
