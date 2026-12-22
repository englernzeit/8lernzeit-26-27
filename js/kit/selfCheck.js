/**
 * self-check — "Ich kann …" lines, each with four hand-drawn faces
 * (as on the paper Lernzeitplan). Done when every line has a face.
 *
 * task.lines = ["Ich kann …", …]
 */

import { el } from "./util.js";

// From "I can do it well" to "not yet": two smiles, smile, frown, two frowns
const FACES = [
  { label: "sehr gut", mouth: "M8 14.5c2.4 3 5.6 3 8 0", eyes: true, double: true },
  { label: "gut", mouth: "M8.5 15c2 1.8 5 1.8 7 0", eyes: true },
  { label: "noch nicht so gut", mouth: "M8.5 16.5c2-1.6 5-1.6 7 0", eyes: true },
  { label: "noch nicht", mouth: "M8 17c2.4-2.6 5.6-2.6 8 0", eyes: true, double: true },
];

const face = (f) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2c4.9-.1 8.7 3.8 8.8 8.6.1 4.9-3.8 8.9-8.7 9-4.9.1-8.9-3.8-9-8.7C3 7.3 7 3.3 12 3.2Z" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="9" cy="10" r="1.1" fill="currentColor"/><circle cx="15" cy="10" r="1.1" fill="currentColor"/><path d="${f.mouth}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`;

export function createSelfCheck(task, ctx) {
  const state = ctx.state ?? { v: {} };
  const list = el("div.kit-self");

  task.lines.forEach((line, i) => {
    const faces = el("div.kit-self__faces", { role: "radiogroup", "aria-label": line });
    FACES.forEach((f, k) => {
      const b = el(`button.kit-face.kit-face--${k}`, {
        type: "button", role: "radio", "aria-label": f.label, "aria-checked": String(state.v[i] === k),
        html: f.double ? face(f) + face(f) : face(f),
      });
      b.addEventListener("click", () => {
        state.v[i] = k;
        faces.querySelectorAll(".kit-face").forEach((x) => x.setAttribute("aria-checked", String(x === b)));
        push();
      });
      faces.append(b);
    });
    list.append(el("div.kit-self__row", {}, el("p.kit-self__line", { text: line }), faces));
  });

  function push() {
    ctx.update(state, {
      done: task.lines.every((_, i) => state.v[i] != null),
      items: task.lines.map((l, i) => ({ label: l, answer: state.v[i] == null ? "" : FACES[state.v[i]].label })),
    });
  }
  return list;
}
