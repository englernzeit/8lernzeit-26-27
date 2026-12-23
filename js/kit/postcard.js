/**
 * postcard — the Beckers' postcards from Santa Cruz (Unit 3, week 7), to
 * read: the text in handwriting, the address, a stamp and its postmark.
 *
 * task.cards = [{ dear, text: ["…"], numbers?: true, sign, stamp, alt? }]
 *              numbers = the four parts of Lena's card get 1 to 4
 * task.words = the word help line
 *
 * postcardShell(content, { stamp }) is the empty card: `mark`, `frames` and
 * `letter` put their own text on it (task.look = "postcard").
 */

import { el } from "./util.js";

const TO = ["Julia Becker", "Blumenweg 7", "40000 Neustadt", "GERMANY"];

export function postcardShell(content, { stamp } = {}) {
  return el("div.kit-post", {},
    el("div.kit-post__text", {}, content),
    el("div.kit-post__side", { "aria-hidden": "true" },
      el("div.kit-post__stamps", {},
        el("span.kit-post__mark", { html: '<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="37" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="40" cy="40" r="22" fill="none" stroke="currentColor" stroke-width="1.4"/><path id="post-arc" d="M40 40m-27 0a27 27 0 1 1 54 0a27 27 0 1 1 -54 0" fill="none"/><text font-size="10" letter-spacing="1.6" fill="currentColor"><textPath href="#post-arc" startOffset="4">SANTA CRUZ</textPath></text><text x="40" y="44" font-size="11" text-anchor="middle" fill="currentColor">CA</text></svg>' }),
        stamp ? el("img.kit-post__stamp", { src: stamp, alt: "", decoding: "async" }) : null),
      el("div.kit-post__to", {}, TO.map((t) => el("span", { text: t })))));
}

export function createPostcard(task) {
  return el(`div.kit-posts${task.cards.length === 1 ? ".kit-posts--one" : task.cards.some((c) => c.text.join("").length > 300) ? ".kit-posts--long" : ""}`, {},
    task.cards.map((c) => postcardShell([
      el("p", { text: c.dear }),
      ...c.text.map((t, i) => (c.numbers
        ? el("p.kit-post__part", {}, el("span.kit-post__no", { text: String(i + 1) }), el("span", { text: t }))
        : el("p", { text: t }))),
      el("p", { text: c.sign }),
    ], c)),
    task.words ? el("p.kit-posts__words", { lang: "de", text: task.words }) : null);
}
