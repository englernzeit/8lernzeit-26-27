/**
 * choice — one right answer from three (Start) or four options.
 *
 * task.items = [{ q, options: [right, wrong, wrong, …] }]
 * The first option in the data is the right one; the learner sees the
 * options shuffled.
 *
 * task.cols = 3        questions side by side (default: up to four)
 * task.open = true     no right answer (your favourite …): the options stay
 *                      in their order, there is no Check, done when every
 *                      question has an answer
 */

import { el, shuffled, checkRow, showScore, mark } from "./util.js";

export function createChoice(task, ctx) {
  const state = ctx.state ?? { picked: {}, checked: false };
  // Questions sit side by side (up to four), each with its options below
  const wrap = el(`div.kit-choice${task.open ? ".kit-choice--open" : ""}`, { style: `--cols:${task.cols ?? Math.min(4, task.items.length)}` });
  const rows = [];
  let push; // saves the answers: set below, once we know if there is a Check

  task.items.forEach((item, i) => {
    const row = el("div.kit-choice__item");
    const opts = el("div.kit-choice__opts");
    for (const opt of task.open ? item.options : shuffled(item.options)) {
      const b = el("button.kit-opt", { type: "button", text: opt, "aria-pressed": String(state.picked[i] === opt) });
      b.addEventListener("click", () => {
        state.picked[i] = opt;
        opts.querySelectorAll(".kit-opt").forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
        mark(row, null);
        push();
      });
      opts.append(b);
    }
    row.append(el("p.kit-choice__q", { text: item.q }), opts);
    rows.push(row);
    wrap.append(row);
  });

  const answers = (ok) => task.items.map((it, i) => ({ label: it.q, answer: state.picked[i] ?? "", ok: ok?.(i) }));

  // No right answer: done when every question has one
  if (task.open) {
    push = () => ctx.update(state, { done: task.items.every((_, i) => state.picked[i] != null), items: answers() });
    return wrap;
  }

  const okAt = (i) => state.picked[i] === task.items[i].options[0];
  const evaluate = () => {
    rows.forEach((row, i) => mark(row, okAt(i)));
    return { score: task.items.filter((_, i) => okAt(i)).length, total: task.items.length };
  };
  const { row: check, msg } = checkRow(() => {
    state.checked = true;
    const r = evaluate();
    push();
    return r;
  });
  wrap.append(check);

  push = () => ctx.update(state, {
    done: state.checked,
    checked: state.checked,
    score: task.items.filter((_, i) => okAt(i)).length,
    total: task.items.length,
    items: answers(state.checked ? okAt : null),
  });

  if (state.checked) {
    const r = evaluate();
    showScore(msg, r.score, r.total);
  }
  return wrap;
}
