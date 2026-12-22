/**
 * info — the info card of a place (Unit 3, week 3: San Francisco), as on
 * the teacher's extra sheet: the picture, a short text, what is good for
 * each Becker, prices, how to stay safe, word help. Nothing to press; it
 * is a card of its own and opens beside the tasks ("Show the info card").
 *
 * task.info = {
 *   picture: { src, alt },
 *   intro: "San Francisco is a big city …",
 *   good: [{ who: "Anna", src, text }],
 *   prices: { title: "Prices", de?: "Preise", items: ["Cable car: $12 …"] },
 *   safe:   { title: "Stay safe", de?: "Sicherheit", items: ["…"] },
 *   words: "steep = steil · foggy = neblig",
 *   note: "Prices for a trip in 2027 …",
 * }
 * Wide: three columns (the city, the Beckers, prices + safety); narrow
 * (beside a task): one column.
 */

import { el } from "./util.js";

export function createInfo(task) {
  const I = task.info;
  const box = (b, kind) => el(`section.kit-info__box.kit-info__box--${kind}`, {},
    el("h3.kit-info__h", {}, b.title, b.de ? el("span.kit-info__de", { lang: "de", text: ` (${b.de})` }) : null),
    el("ul.kit-info__list", {}, b.items.map((t) => el("li", { text: t }))));
  const city = el("div.kit-info__city", {},
    el("img.kit-info__pic", { src: I.picture.src, alt: I.picture.alt, decoding: "async" }),
    el("p.kit-info__intro", { text: I.intro }));
  const good = el("ul.kit-info__good", {}, I.good.map((g) =>
    el("li.kit-info__who", {},
      el("img.kit-info__face", { src: g.src, alt: "", decoding: "async" }),
      el("p", {}, el("span.kit-info__name", { text: `Good for ${g.who}` }), el("span.kit-info__text", { text: g.text })))));
  const boxes = el("div.kit-info__boxes", {}, box(I.prices, "prices"), box(I.safe, "safe"));
  return el("div.kit-info", {},
    el("div.kit-info__grid", {}, city, good, boxes),
    el("p.kit-info__words", {}, el("span.kit-info__words-h", { text: "Word help: " }), I.words),
    I.note ? el("p.kit-info__note", { text: I.note }) : null);
}
