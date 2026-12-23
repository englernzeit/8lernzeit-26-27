/**
 * placecards — the teacher's place cards, "Nine places in California"
 * (Unit 3, weeks 5 to 7), one card at a time: Bruno's picture, the drive
 * from San Francisco, a tip for each Becker, the word help (G), how to
 * stay safe and the fact for the Passive. Nothing to press but the places.
 *
 * task.cards = the level's nine cards (california-places.js)
 * task.faces = { Anna: src, Thomas: src, Lena: src, Ben: src }
 * task.from  = the id of the place task: beside it (the pane, ctx.peek) the
 *              card of the place the learner chose opens first
 * Wide: picture | tips | safety and fact; narrow (beside a task): one column.
 */

import { el } from "./util.js";

const WHO = ["Anna", "Thomas", "Lena", "Ben"];

export function createPlaceCards(task, ctx = {}) {
  const chosen = task.from ? ctx.peek?.(task.from)?.place : null;
  let at = task.cards.findIndex((c) => c.id === chosen);
  if (at < 0) at = 0;

  const wrap = el("div.kit-pcards");
  const tabs = el("div.kit-pcards__tabs", { role: "tablist", "aria-label": "Nine places" });
  const sheet = el("div.kit-pcards__sheet", { role: "tabpanel" });
  const keys = task.cards.map((c, i) => {
    const b = el("button.kit-pcards__tab", { type: "button", role: "tab", "aria-label": c.name, title: c.name },
      el("img", { src: c.src, alt: "", decoding: "async" }),
      el("span.kit-pcards__tabname", { text: c.name.replace(" National Park", "") }));
    b.addEventListener("click", () => {
      at = i;
      draw();
    });
    tabs.append(b);
    return b;
  });
  wrap.append(tabs, sheet);

  function draw() {
    const c = task.cards[at];
    keys.forEach((b, i) => b.setAttribute("aria-selected", String(i === at)));
    const hours = c.hours[0];
    sheet.replaceChildren(
      el("div.kit-pcard__place", {},
        el("img.kit-pcard__pic", { src: c.src, alt: c.alt ?? "", decoding: "async" }),
        el("div", {},
          el("h3.kit-pcard__name", { text: c.name }),
          el("p.kit-pcard__drive", { text: `from San Francisco: about ${hours} hour${hours === "1" ? "" : "s"}` }))),
      el("div.kit-pcard__tips", {},
        el("ul.kit-pcard__list", {}, c.tips.map((t, k) => el("li", {},
          task.faces?.[WHO[k]] ? el("img.kit-pcard__face", { src: task.faces[WHO[k]], alt: "" }) : null,
          el("span", {}, el("strong", { text: `${WHO[k]}: ` }), t)))),
        c.words ? el("p.kit-pcard__words", { lang: "de", text: c.words }) : null),
      el("div.kit-pcard__side", {},
        el("section.kit-pcard__box.kit-pcard__box--safe", {},
          el("h4", { text: "Stay safe" }),
          el("ul", {}, c.safe.map((t) => el("li", { text: t })))),
        el("section.kit-pcard__box.kit-pcard__box--fact", {},
          el("h4", { text: c.facts.length > 1 ? "Facts" : "Fact" }),
          el("ul", {}, c.facts.map((f) => el("li", { text: f.line }))))));
  }

  draw();
  return wrap;
}
