/**
 * tick — tick some of the sentences (week 8: what is wrong with Mr Stone?).
 *
 * task.items = [{ t, ok? }]   ok = one of the right ones; shown shuffled
 * task.pick  = 3              how many to tick; one more is not taken
 * task.open  = true           no right answer: done with one tick or more
 */

import { el, shuffled, checkRow, showScore, mark, RING } from "./util.js";

const BOX = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';

export function createTick(task, ctx) {
  const state = ctx.state ?? { v: {}, checked: false };
  const wrap = el("div.kit-ticks.kit-ticks--pick");
  const chosen = () => task.items.filter((it) => state.v[it.t]);
  const rows = (task.open ? task.items : shuffled(task.items)).map((it) => {
    const box = el("span.kit-tick__mark", { "aria-hidden": "true" });
    const b = el("button.kit-tick", { type: "button", role: "checkbox" }, box, el("span.kit-tick__text", { text: it.t }));
    const paint = () => {
      b.setAttribute("aria-checked", String(!!state.v[it.t]));
      box.innerHTML = state.v[it.t] ? RING : BOX;
    };
    b.addEventListener("click", () => {
      if (!state.v[it.t] && task.pick && chosen().length >= task.pick) {
        b.animate([{ transform: "translateX(-3px)" }, { transform: "translateX(3px)" }, { transform: "none" }], 180);
        return;
      }
      state.v[it.t] = !state.v[it.t];
      paint();
      rows.forEach((r) => mark(r.b, null));
      push();
    });
    paint();
    wrap.append(b);
    return { it, b };
  });

  const total = task.items.filter((it) => it.ok).length;
  const score = () => chosen().filter((it) => it.ok).length;
  const evaluate = () => {
    rows.forEach(({ it, b }) => mark(b, state.v[it.t] ? !!it.ok : null));
    return { score: score(), total };
  };
  const { row: check, msg } = checkRow(() => {
    state.checked = true;
    const r = evaluate();
    push();
    return r;
  });
  if (!task.open) wrap.append(check);

  function push() {
    const items = chosen().map((it) => ({ label: "", answer: it.t, ok: state.checked && !task.open ? !!it.ok : undefined }));
    ctx.update(state, task.open
      ? { done: items.length > 0, items }
      : { done: state.checked, checked: state.checked, score: score(), total, items });
  }
  if (state.checked) {
    const r = evaluate();
    showScore(msg, r.score, r.total);
  }
  return wrap;
}
