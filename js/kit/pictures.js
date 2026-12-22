/**
 * pictures — "Write the right word under each picture" (Unit 3, week 2).
 * The pictures sit in their groups (Nature, City …) as on the sheet; a
 * well under each one. The word box above is for reading, not tapping.
 *
 * task.groups = [{ name, de?, items: [{ src, alt, word, alts?: [] }] }]
 * task.box    = [{ w, de? }]   the words to choose from
 * task.glosses = true          show the German next to each word in the box
 * task.first  = true           the first letter as a hint in the well (Start)
 *
 * Right = the word, in any case, with or without spaces and hyphens
 * ("sun cream", "suncream", "Sun-cream").
 */

import { el, checkRow, showScore, mark } from "./util.js";

export const loose = (s) => (s ?? "").toLowerCase().replace(/[^a-z]/g, "");

export function createPictures(task, ctx) {
  const state = ctx.state ?? { a: {}, checked: false };
  const wrap = el("div.kit-pics");
  const all = task.groups.flatMap((g) => g.items);

  if (task.box) {
    wrap.append(el("p.kit-pics__box", { "aria-label": "word box" },
      task.box.flatMap((b, i) => [
        i ? el("span.kit-pics__dot", { text: " · ", "aria-hidden": "true" }) : null,
        el("span.kit-pics__w", { text: b.w }),
        task.glosses && b.de ? el("span.kit-pics__de", { lang: "de", text: ` (${b.de})` }) : null,
      ])));
  }

  const cells = [];
  let n = 0;
  const groups = el("div.kit-pics__groups", { style: `--cols:${Math.max(...task.groups.map((g) => g.items.length))}` });
  for (const g of task.groups) {
    // one group without a name (week 4: the three charts)
    const row = el(`div.kit-pics__group${g.name ? "" : ".kit-pics__group--bare"}`, {},
      g.name ? el("p.kit-pics__name", {}, g.name, g.de && task.glosses ? el("span.kit-pics__name-de", { lang: "de", text: g.de }) : null) : null);
    for (const item of g.items) {
      const i = n++;
      const input = el("input.kit-pics__input.lwell", {
        type: "text", value: state.a[i] ?? "", autocapitalize: "off", autocomplete: "off", spellcheck: "false",
        placeholder: task.first ? `${item.word[0]} …` : "", "aria-label": `Picture ${i + 1}: ${item.alt}`,
      });
      const cell = el("label.kit-pics__cell", {},
        el("img.kit-pics__img", { src: item.src, alt: item.alt, decoding: "async" }),
        input);
      input.addEventListener("input", () => {
        state.a[i] = input.value;
        mark(cell, null);
        push();
      });
      cells.push(cell);
      row.append(cell);
    }
    groups.append(row);
  }
  wrap.append(groups);

  // the word or one of its alternatives, also with a plural -s ("hills")
  const okAt = (i) => [all[i].word, ...(all[i].alts ?? [])].some((w) => [loose(w), `${loose(w)}s`].includes(loose(state.a[i])));
  const score = () => all.filter((_, i) => okAt(i)).length;
  const evaluate = () => {
    cells.forEach((c, i) => mark(c, okAt(i)));
    return { score: score(), total: all.length };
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
      total: all.length,
      items: all.map((it, i) => ({ label: it.alt, answer: (state.a[i] ?? "").trim(), ok: state.checked ? okAt(i) : undefined })),
    });
  }

  if (state.checked) {
    const r = evaluate();
    showScore(msg, r.score, r.total);
  }
  return wrap;
}
