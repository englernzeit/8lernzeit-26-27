/**
 * done-when — the week's three ticks (the teacher's "Done when").
 * The student looks at their own work (the map, the slide) and ticks
 * what is true. Done when every line is ticked.
 *
 * task.items   = ["All ten places have a dot and a name.", …]
 * task.itemsDe = German under each line (Start only)
 */

import { el, RING } from "./util.js";

const BOX = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';

export function createDoneWhen(task, ctx) {
  const state = ctx.state ?? { v: {} };
  const list = el("div.kit-ticks");

  task.items.forEach((line, i) => {
    const mark = el("span.kit-tick__mark", { "aria-hidden": "true" });
    const text = el("span.kit-tick__text", {}, el("span", { text: line }),
      task.itemsDe?.[i] ? el("span.kit-tick__de", { lang: "de", text: task.itemsDe[i] }) : null);
    const b = el("button.kit-tick", { type: "button", role: "checkbox", "aria-checked": String(!!state.v[i]) }, mark, text);
    const paint = () => {
      b.setAttribute("aria-checked", String(!!state.v[i]));
      mark.innerHTML = state.v[i] ? RING : BOX;
    };
    b.addEventListener("click", () => {
      state.v[i] = !state.v[i];
      paint();
      push();
    });
    paint();
    list.append(b);
  });

  function push() {
    ctx.update(state, {
      done: task.items.every((_, i) => state.v[i]),
      items: task.items.map((l, i) => ({ label: l, answer: state.v[i] ? "yes" : "" })),
    });
  }
  return list;
}
