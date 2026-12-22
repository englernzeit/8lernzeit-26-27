/**
 * order — put events in the right order by tapping them one after
 * the other (each tap gives the next number; tap again to take it back).
 *
 * task.items = ["first event", "second event", …]   (shown shuffled)
 */

import { el, shuffled, checkRow, showScore, mark } from "./util.js";

export function createOrder(task, ctx) {
  const state = ctx.state ?? { seq: [], checked: false };
  const wrap = el("div.kit-order");
  const list = el("div.kit-order__list");

  const rows = shuffled(task.items).map((t) => {
    const no = el("span.kit-order__no", { "aria-hidden": "true" });
    const b = el("button.kit-order__item", { type: "button" }, no, el("span.kit-order__t", { text: t }));
    b.addEventListener("click", () => {
      const k = state.seq.indexOf(t);
      if (k >= 0) state.seq.splice(k, 1);
      else state.seq.push(t);
      rows.forEach((r) => mark(r.b, null));
      paint();
      push();
    });
    list.append(b);
    return { t, b, no };
  });

  function paint() {
    for (const { t, b, no } of rows) {
      const k = state.seq.indexOf(t);
      no.textContent = k >= 0 ? String(k + 1) : "";
      b.classList.toggle("is-set", k >= 0);
      b.setAttribute("aria-label", k >= 0 ? `${k + 1}: ${t}` : t);
    }
  }

  const okAt = (t) => state.seq.indexOf(t) === task.items.indexOf(t);
  const evaluate = () => {
    rows.forEach(({ t, b }) => mark(b, okAt(t)));
    return { score: task.items.filter(okAt).length, total: task.items.length };
  };
  const { row: check, msg } = checkRow(() => {
    state.checked = true;
    const r = evaluate();
    push();
    return r;
  });
  wrap.append(list, check);

  function push() {
    ctx.update(state, {
      done: state.checked,
      checked: state.checked,
      score: task.items.filter(okAt).length,
      total: task.items.length,
      items: state.seq.length
        ? state.seq.map((t, k) => ({ label: "", answer: `${k + 1}. ${t}`, ok: state.checked ? okAt(t) : undefined }))
        : [{ label: "", answer: "" }],
    });
  }

  paint();
  if (state.checked) {
    const r = evaluate();
    showScore(msg, r.score, r.total);
  }
  return wrap;
}
