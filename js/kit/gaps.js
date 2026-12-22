/**
 * gaps — fill the gaps by typing, from a word box, or by picking one of two.
 *
 * task.text  = "Hillside tried a week without {phones}. … {handed in|gave in} …"
 *              ({right|also right}); "\n" starts a new sentence line
 * task.rows  = [{ src, alt, place, time, text }]   instead of task.text: one
 *              row per place, its picture, name and drive time beside the
 *              sentences (Bruno's travel tips, Unit 3 week 2)
 * task.box   = true → the right words (+ task.extra distractors) as chips:
 *              tap a chip to fill the gap you are on (or the next empty one),
 *              tap a filled gap to empty it. No keyboard needed.
 * task.faces = true → the row pictures are faces (week 3: the Beckers ask)
 * task.pick  = true → each gap shows its words as two small keys, the
 *              first in the data is right ({hill|lifeguard}): "circle the
 *              right word". The keys are shuffled.
 *
 * Typed answers count with or without spaces and hyphens ("sun cream",
 * "suncream"); money with or without "$" and the comma ("$1,410", "1410").
 */

import { el, shuffled, checkRow, showScore, mark } from "./util.js";

const GAP = /\{([^}]+)\}/g;

export function createGaps(task, ctx) {
  const state = ctx.state ?? { g: {}, checked: false };
  const wrap = el(`div.kit-gaps${task.rows ? ".kit-gaps--rows" : ""}${task.pick ? ".kit-gaps--pick" : ""}${task.faces ? ".kit-gaps--faces" : ""}`);
  // one "line" per sentence (text) or per place (rows)
  const lines = task.rows ? task.rows.map((r) => r.text) : task.text.split("\n");
  const source = lines.join("\n");
  const answers = [...source.matchAll(GAP)].map((m) => (task.pick ? [m[1].split("|")[0]] : m[1].split("|")));
  const gaps = []; // { node, set(value) }
  let current = 0;

  const para = el("div.kit-gaps__text");
  lines.forEach((sentence, li) => {
    const p = el("p.kit-gaps__line");
    let last = 0;
    for (const m of sentence.matchAll(GAP)) {
      p.append(sentence.slice(last, m.index));
      const i = gaps.length;
      const node = task.pick ? pickGap(i, m[1].split("|")) : typedGap(i, m[1].split("|"));
      last = m.index + m[0].length;
      // a full stop or "!" right after the gap stays with it (no line break before it)
      const punct = sentence.slice(last).match(/^[.,!?;:]+/)?.[0];
      if (punct) {
        node.append(el("span.kit-gap__punct", { text: punct }));
        last += punct.length;
      }
      p.append(node);
    }
    p.append(sentence.slice(last));
    if (task.rows) {
      const r = task.rows[li];
      para.append(el("div.kit-tip", {},
        r.src ? el("img.kit-tip__img", { src: r.src, alt: r.alt ?? "", decoding: "async" }) : null,
        el("p.kit-tip__place", {}, el("span.kit-tip__name", { text: r.place }), r.time ? el("span.kit-tip__time", { text: r.time }) : null),
        p));
    } else {
      para.append(p);
    }
  });

  function typedGap(i, alts) {
    const longest = Math.max(...alts.map((s) => s.length));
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
    const node = el("span.kit-gapwrap", {}, input);
    gaps.push({ node, show: (v) => (input.value = v), empty: () => !input.value });
    return node;
  }

  /** Two small keys in the sentence: tap the right word ("circle it"). */
  function pickGap(i, words) {
    const keys = shuffled(words).map((w) => el("button.kit-pickopt", { type: "button", text: w, "aria-pressed": String(state.g[i] === w) }));
    keys.forEach((k) => k.addEventListener("click", () => set(i, k.textContent)));
    const node = el("span.kit-gapwrap.kit-pick", { role: "group", "aria-label": `gap ${i + 1}` }, keys[0], el("span.kit-pick__or", { text: "/" }), ...keys.slice(1));
    gaps.push({ node, show: (v) => keys.forEach((k) => k.setAttribute("aria-pressed", String(k.textContent === v))), empty: () => !state.g[i] });
    return node;
  }

  let chips = [];
  if (task.box) {
    const box = el("div.kit-box", { "aria-label": "word box" });
    for (const word of shuffled([...answers.map((a) => a[0]), ...(task.extra ?? [])])) {
      const chip = el("button.kit-chip", { type: "button", text: word });
      chip.addEventListener("click", () => {
        if (chip.classList.contains("is-used")) return;
        let target = gaps[current] && !gaps[current].empty() ? gaps.findIndex((x) => x.empty()) : current;
        if (target < 0) target = current;
        set(target, word);
        const next = gaps.findIndex((x) => x.empty());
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
    gaps[i].show(value);
    mark(gaps[i].node, null);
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

  // money counts with or without "$"/"€" and a thousands comma or dot ("$1,410" = "1410")
  const norm = (s) => (s ?? "").toLowerCase().replace(/[’`]/g, "'").replace(/[\s-]+/g, "").replace(/[$€]/g, "").replace(/(\d)[,.](?=\d{3}(\D|$))/g, "$1");
  const okAt = (i) => answers[i].some((a) => norm(a) === norm(state.g[i]));
  const evaluate = () => {
    gaps.forEach((x, i) => mark(x.node, okAt(i)));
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
    let k = 0;
    ctx.update(state, {
      done: state.checked,
      checked: state.checked,
      score: answers.filter((_, i) => okAt(i)).length,
      total: answers.length,
      // One PDF line per sentence (or place), with the learner's words in the gaps
      items: lines.map((s, li) => {
        const start = k;
        const filled = s.replace(GAP, () => `[${state.g[k++] || "…"}]`);
        const own = answers.slice(start, k);
        const ok = state.checked && own.length ? own.every((_, j) => okAt(start + j)) : undefined;
        return { label: task.rows?.[li].place ?? "", answer: filled, ok };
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
