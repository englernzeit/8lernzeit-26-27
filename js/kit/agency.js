/**
 * agency — the student's own travel agency: a name (and a slogan), seen at
 * once on its sign, lit like a shop sign at night (Unit 3, week 2).
 *
 * task.fields = [{ id: "name" | "slogan", label, hint? }]
 * task.ideas  = [["Golden", "Happy", "Sunny"], ["Bear", "Shark", "Beach"], ["Travel"]]
 *               Start: one word from each row makes a name; typing your own
 *               name is just as good.
 * Done when every field has something in it (there is no right answer).
 */

import { el } from "./util.js";

export function createAgency(task, ctx) {
  const state = ctx.state ?? { v: {}, pick: [] };
  const wrap = el("div.kit-agency");
  const signName = el("span.kit-agency__name");
  const signSlogan = el("span.kit-agency__slogan");
  const sign = el("div.kit-agency__sign", { "aria-hidden": "true" }, signName, signSlogan);
  const inputs = {};

  const form = el("div.kit-agency__form");
  for (const f of task.fields) {
    const input = el("input.kit-agency__input.lwell", {
      type: "text", value: state.v[f.id] ?? "", autocapitalize: "words", spellcheck: "true",
      placeholder: f.hint ?? "", "aria-label": f.label,
    });
    input.addEventListener("input", () => {
      state.v[f.id] = input.value;
      if (f.id === "name" && state.pick.length) {
        state.pick = [];
        paintIdeas();
      }
      changed();
    });
    inputs[f.id] = input;
    form.append(el("label.kit-agency__field", {}, el("span.kit-agency__label", { text: f.label }), input));
  }

  // Start: the ideas from the sheet, one key per word; a row = one part of the name
  const ideaRows = (task.ideas ?? []).map((words, r) => {
    const keys = words.map((w) => {
      const b = el("button.kit-opt.kit-agency__idea", { type: "button", text: w, "aria-pressed": "false" });
      b.addEventListener("click", () => {
        state.pick[r] = state.pick[r] === w ? undefined : w;
        state.v.name = state.pick.filter(Boolean).join(" ");
        inputs.name.value = state.v.name;
        paintIdeas();
        changed();
      });
      return b;
    });
    return { words, keys, row: el("div.kit-agency__ideas-row", {}, keys) };
  });
  function paintIdeas() {
    ideaRows.forEach(({ keys }, r) => keys.forEach((k) => k.setAttribute("aria-pressed", String(state.pick[r] === k.textContent))));
  }
  if (ideaRows.length) {
    form.append(el("div.kit-agency__ideas", { role: "group", "aria-label": "ideas for a name" },
      el("span.kit-agency__label", { text: task.ideasLabel ?? "Ideas" }), ideaRows.map((x) => x.row)));
  }

  wrap.append(sign, form);

  function paintSign() {
    const name = (state.v.name ?? "").trim();
    signName.textContent = name || (task.fields[0].hint ?? "Your travel agency");
    sign.classList.toggle("is-empty", !name);
    const slogan = (state.v.slogan ?? "").trim();
    signSlogan.textContent = slogan || task.fields.find((f) => f.id === "slogan")?.hint || "";
    signSlogan.hidden = !task.fields.some((f) => f.id === "slogan");
    signSlogan.classList.toggle("is-empty", !slogan);
  }

  function changed() {
    paintSign();
    ctx.update(state, {
      done: task.fields.every((f) => (state.v[f.id] ?? "").trim().length >= 2),
      items: task.fields.map((f) => ({ label: f.label, answer: (state.v[f.id] ?? "").trim(), own: true })),
    });
  }

  paintIdeas();
  paintSign();
  return wrap;
}
