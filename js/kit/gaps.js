/**
 * gaps — fill the gaps by typing, or from a word box (`task.box`).
 *
 * task.text  = "Hillside tried a week without {phones}. … {handed in|gave in} …"
 *              ({right|also right}); "\n" starts a new sentence line
 * task.box   = true → the right words (+ task.extra distractors) as chips:
 *              tap a chip to fill the gap you are on (or the next empty one),
 *              tap a filled gap to empty it. No keyboard needed.
 */

import { el, shuffled, checkRow, showScore, mark } from "./util.js";

const GAP = /\{([^}]+)\}/g;

export function createGaps(task, ctx) {
  const state = ctx.state ?? { g: {}, checked: false };
  const wrap = el("div.kit-gaps");
  const answers = [...task.text.matchAll(GAP)].map((m) => m[1].split("|"));
  const inputs = [];
  let current = 0;

  const para = el("div.kit-gaps__text");
  for (const sentence of task.text.split("\n")) {
    const p = el("p.kit-gaps__line");
    let last = 0;
    for (const m of sentence.matchAll(GAP)) {
      p.append(sentence.slice(last, m.index));
      const i = inputs.length;
      const longest = Math.max(...m[1].split("|").map((s) => s.length));
      const input = el("input.kit-gap", {
        type: "text", value: state.g[i] ?? "", placeholder: " ", autocapitalize: "off", autocomplete: "off", spellcheck: "false",
        readonly: task.box ? true : null, "aria-label": `gap ${i + 1}`,
        style: `--len:${Math.max(longest, 5) + 1}ch`,
      });
      input.addEventListener("focus", () => (current = i));
      input.addEventListener("input", () => set(i, input.value));
      if (task.box) input.addEventListener("click", () => {
        if (input.value) set(i, "");
        current = i;
      });
      const wrapGap = el("span.kit-gapwrap", {}, input);
      inputs.push({ input, wrapGap });
      p.append(wrapGap);
      last = m.index + m[0].length;
    }
    p.append(sentence.slice(last));
    para.append(p);
  }

  let chips = [];
  if (task.box) {
    const box = el("div.kit-box", { "aria-label": "word box" });
    for (const word of shuffled([...answers.map((a) => a[0]), ...(task.extra ?? [])])) {
      const chip = el("button.kit-chip", { type: "button", text: word });
      chip.addEventListener("click", () => {
        if (chip.classList.contains("is-used")) return;
        let target = inputs[current]?.input.value ? inputs.findIndex((x) => !x.input.value) : current;
        if (target < 0) target = current;
        set(target, word);
        const next = inputs.findIndex((x) => !x.input.value);
        if (next >= 0) current = next;
      });
      chips.push(chip);
      box.append(chip);
    }
    wrap.append(box);
  }
  wrap.append(para);

  function set(i, value) {
    state.g[i] = value;
    inputs[i].input.value = value;
    mark(inputs[i].wrapGap, null);
    syncChips();
    push();
  }
  function syncChips() {
    const used = Object.values(state.g).filter(Boolean);
    for (const c of chips) {
      const k = used.indexOf(c.textContent);
      c.classList.toggle("is-used", k >= 0);
      if (k >= 0) used.splice(k, 1);
    }
  }

  const norm = (s) => (s ?? "").trim().toLowerCase().replace(/[’`]/g, "'").replace(/\s+/g, " ");
  const okAt = (i) => answers[i].some((a) => norm(a) === norm(state.g[i]));
  const evaluate = () => {
    inputs.forEach((x, i) => mark(x.wrapGap, okAt(i)));
    return { score: answers.filter((_, i) => okAt(i)).length, total: answers.length };
  };
  const { row: check, msg } = checkRow(() => {
    state.checked = true;
    const r = evaluate();
    push();
    return r;
  });
  wrap.append(check);

  function push() {
    const sentences = task.text.split("\n");
    let k = 0;
    ctx.update(state, {
      done: state.checked,
      checked: state.checked,
      score: answers.filter((_, i) => okAt(i)).length,
      total: answers.length,
      // One PDF line per sentence, with the learner's words in the gaps
      items: sentences.map((s) => {
        const start = k;
        const filled = s.replace(GAP, () => `[${state.g[k++] || "…"}]`);
        const own = answers.slice(start, k);
        const ok = state.checked && own.length ? own.every((_, j) => okAt(start + j)) : undefined;
        return { label: "", answer: filled, ok };
      }),
    });
  }

  syncChips();
  if (state.checked) {
    const r = evaluate();
    showScore(msg, r.score, r.total);
  }
  return wrap;
}
