/**
 * family — the Beckers, the people the whole unit works for: a portrait,
 * who they are and what they want (their words differ per level, as on
 * the teacher's worksheet). Only to read: not a key, not counted.
 *
 * task.people = [{ name, age, role?, img, says }]
 */

import { el } from "./util.js";

export function createFamily(task) {
  const row = el("div.kit-family");
  for (const p of task.people) {
    row.append(el("figure.kit-person", {},
      el("img.kit-person__img", { src: p.img, alt: "", decoding: "async" }),
      el("figcaption.kit-person__cap", {},
        el("span.kit-person__name", {}, p.name, el("span.kit-person__age", { text: `, ${p.age}${p.role ? `, ${p.role}` : ""}` })),
        el("span.kit-person__q", { text: `“${p.says}”` }))));
  }
  return row;
}
