/**
 * true-false — decide true or false; with `task.withLine`, also give the
 * line that proves it (the class-test format for G-Kurs and E-Kurs).
 *
 * task.items = [{ s, answer: true|false, lines?: [7] or [7, 8] }]
 * Any of the given lines counts as proof.
 *
 * task.notInText = true    a third key, "not in the text" (answer: "nit")
 * task.withMessage = true  the proof is the number of a message, not a line
 *                          (item.msg: [3]; no `msg` = any number, or none)
 */

import { el, checkRow, showScore, mark } from "./util.js";

export function createTrueFalse(task, ctx) {
  const state = ctx.state ?? { tf: {}, line: {}, checked: false };
  const wrap = el("div.kit-tf");
  const rows = [];
  const proof = task.withLine ? "line" : task.withMessage ? "message" : null;
  const keys = [["true", true], ["false", false]];
  if (task.notInText) keys.push(["not in the text", "nit"]);

  task.items.forEach((item, i) => {
    const row = el("div.kit-tf__item");
    const pick = el("div.kit-tf__pick", { role: "group", "aria-label": task.notInText ? "true, false or not in the text" : "true or false" });
    for (const [label, val] of keys) {
      const b = el(`button.kit-stamp.kit-stamp--${val === "nit" ? "nit" : label}`, { type: "button", text: label, "aria-pressed": String(state.tf[i] === val) });
      b.addEventListener("click", () => {
        state.tf[i] = val;
        pick.querySelectorAll(".kit-stamp").forEach((s) => s.setAttribute("aria-pressed", String(s === b)));
        unmark(row);
        push();
      });
      pick.append(b);
    }
    row.append(el("p.kit-tf__s", { text: item.s }), pick);
    if (proof) {
      const input = el("input.kit-tf__line", {
        type: "text", inputmode: "numeric", maxlength: "3", value: state.line[i] ?? "",
        "aria-label": proof,
      });
      input.addEventListener("input", () => {
        state.line[i] = input.value.replace(/\D/g, "");
        input.value = state.line[i];
        unmark(row);
        push();
      });
      row.append(el("label.kit-tf__linewrap", {}, el("span", { text: proof }), input));
    }
    rows.push(row);
    wrap.append(row);
  });

  // Only the part that is wrong turns red: the true/false choice or the line
  const tfOk = (i) => state.tf[i] === task.items[i].answer;
  const lineOk = (i) => {
    const it = task.items[i];
    if (!proof) return true;
    if (proof === "line") return (it.lines ?? []).includes(Number(state.line[i]));
    // a message number: not needed for "not in the text", any one if none is given
    if (it.answer === "nit" || !it.msg) return true;
    return it.msg.includes(Number(state.line[i]));
  };
  const okAt = (i) => tfOk(i) && lineOk(i);
  const unmark = (row) => {
    mark(row, null);
    row.classList.remove("is-tf-wrong", "is-line-wrong");
  };
  const evaluate = () => {
    rows.forEach((row, i) => {
      mark(row, okAt(i));
      row.classList.toggle("is-tf-wrong", !tfOk(i));
      row.classList.toggle("is-line-wrong", !lineOk(i));
    });
    return { score: task.items.filter((_, i) => okAt(i)).length, total: task.items.length };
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
      score: task.items.filter((_, i) => okAt(i)).length,
      total: task.items.length,
      items: task.items.map((it, i) => ({
        label: it.s,
        answer: state.tf[i] == null ? "" : `${(keys.find(([, v]) => v === state.tf[i]) ?? [""])[0]}${proof && state.line[i] ? ` (${proof} ${state.line[i]})` : ""}`,
        ok: state.checked ? okAt(i) : undefined,
      })),
    });
  }

  if (state.checked) {
    const r = evaluate();
    showScore(msg, r.score, r.total);
  }
  return wrap;
}
