/**
 * family — the Beckers, the people the whole unit works for. Tap a person
 * to hear the question they will ask in week 9. Not counted.
 *
 * task.people = [{ name, age, who, whoDe?, q }]
 */

import { el, say } from "./util.js";

export function createFamily(task) {
  const row = el("div.kit-family");
  for (const p of task.people) {
    const q = el("span.kit-person__q", { text: `“${p.q}”` });
    const b = el("button.kit-person", { type: "button", "aria-label": `${p.name}, ${p.age}: ${p.q}` },
      el("span.kit-person__mono", { text: p.name[0], "aria-hidden": "true" }),
      el("span.kit-person__name", {}, p.name, el("span.kit-person__age", { text: ` ${p.age}` })),
      el("span.kit-person__who", { text: p.who }),
      p.whoDe ? el("span.kit-person__de", { lang: "de", text: p.whoDe }) : null,
      q);
    b.addEventListener("click", () => {
      row.querySelectorAll(".kit-person").forEach((x) => x.classList.toggle("is-open", x === b));
      say(p.q, 0.85);
    });
    row.append(b);
  }
  return row;
}
