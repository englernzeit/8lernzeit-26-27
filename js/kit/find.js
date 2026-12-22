/**
 * find — find the words in the text: for each row, copy the words that
 * answer it (where a place is: "two hours south of San Francisco").
 * One row is the example, already filled in.
 *
 * task.rows = [{ label, keys: ["bay", "coast"] } | { label, given: "…" }]
 * A row is right when the answer has one of its key words (any case,
 * spaces and hyphens left out): the words differ, the place they point to
 * does not.
 *
 * Also "Which word is it?" (week 2): the label is the definition, the key
 * the word. task.ask = the input's name for screen readers ("the word").
 * Five rows or fewer stand in one column.
 */

import { el, checkRow, showScore, mark } from "./util.js";

export function createFind(task, ctx) {
  const state = ctx.state ?? { a: {}, checked: false };
  const wrap = el(`div.kit-find${task.rows.length <= 5 ? ".kit-find--one" : ""}`);
  const list = el("div.kit-find__rows");
  const rows = [];

  task.rows.forEach((r, i) => {
    const row = el("label.kit-find__row", {}, el("span.kit-find__label", { text: r.label }));
    if (r.given) {
      row.classList.add("is-given");
      row.append(el("span.kit-find__given", { text: r.given }));
    } else {
      const input = el("input.kit-find__input.lwell", {
        type: "text", value: state.a[i] ?? "", autocapitalize: "off", spellcheck: "true",
        placeholder: task.placeholder ?? "", "aria-label": `${r.label}: ${task.ask ?? "where is it?"}`,
      });
      input.addEventListener("input", () => {
        state.a[i] = input.value;
        mark(row, null);
        push();
      });
      row.append(input);
      rows.push({ i, row });
    }
    list.append(row);
  });
  wrap.append(list);

  const squash = (t) => (t ?? "").toLowerCase().replace(/[\s-]+/g, "");
  const okAt = (i) => {
    const a = squash(state.a[i]);
    return task.rows[i].keys.some((k) => a.includes(squash(k)));
  };
  const score = () => rows.filter(({ i }) => okAt(i)).length;
  const evaluate = () => {
    rows.forEach(({ i, row }) => mark(row, okAt(i)));
    return { score: score(), total: rows.length };
  };
  const { row: check, msg } = checkRow(() => {
    state.checked = true;
    const r = evaluate();
    push();
    return r;
  });
  wrap.append(check);

  function push() {
    ctx.update(state, {
      done: state.checked,
      checked: state.checked,
      score: score(),
      total: rows.length,
      items: rows.map(({ i }) => ({ label: task.rows[i].label, answer: (state.a[i] ?? "").trim(), ok: state.checked ? okAt(i) : undefined })),
    });
  }

  if (state.checked) {
    const r = evaluate();
    showScore(msg, r.score, r.total);
  }
  return wrap;
}
