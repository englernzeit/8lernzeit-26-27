/**
 * places — choose a place in each row (from the ten on the map), and
 * write a word or a reason next to it (Unit 3, week 2).
 *
 * task.places   = [{ id, name }]          what the picker offers
 * task.rows     = [{ label? } | { given: { place, text } }]
 *                 label: what the row asks ("Ben likes animals.");
 *                 given: the example row, already filled in (San Francisco)
 * task.numbered = true      the rows carry the numbers of the sheet's table
 * task.distinct = true      a place only once (the three places of the trip)
 * task.input    = "word" | "why"   a box beside the place:
 *                 "word": one new word · "why": a reason with a new word
 * task.head     = ["Place", "Why?"]  the column names
 * task.words    = the new words: the Check looks for one in every box
 * task.open     = true      no Check: done when every row has its place
 *
 * The saved state: { p: [placeId…], a: [text…] } — the route card reads
 * `p` to put the same three places on its map.
 */

import { el, checkRow, showScore, mark, wordsIn } from "./util.js";
import { loose } from "./pictures.js";

export function createPlaces(task, ctx) {
  const state = ctx.state ?? { p: [], a: [], checked: false };
  const wrap = el(`div.kit-places${task.input ? "" : ".kit-places--pick"}`);
  const rows = [];
  const free = task.rows.map((r, i) => (r.given ? null : i)).filter((i) => i != null);

  if (task.head) {
    wrap.append(el("div.kit-places__row.kit-places__row--head", { "aria-hidden": "true" },
      task.numbered ? el("span.kit-places__no") : null,
      ...task.head.map((h) => el("span.kit-places__h", { text: h }))));
  }

  task.rows.forEach((r, i) => {
    const row = el("div.kit-places__row");
    if (task.numbered) row.append(el("span.kit-places__no", { text: String(i + 1) }));
    if (r.label) row.append(el("span.kit-places__label", { text: r.label }));
    if (r.given) {
      row.classList.add("is-given");
      row.append(el("span.kit-places__given", { text: r.given.place }), el("span.kit-places__given", { text: r.given.text }));
      wrap.append(row);
      return;
    }
    // required: still "Choose a place" is :invalid, so only that is marked after Check
    const sel = el("select.kit-places__sel.lwell", { required: true, "aria-label": r.label ? `${r.label} Choose a place` : `Place ${i + 1}` },
      el("option", { value: "", text: "Choose a place", disabled: true }),
      ...task.places.map((p) => el("option", { value: p.id, text: p.name })));
    sel.value = state.p[i] ?? "";
    sel.addEventListener("change", () => {
      state.p[i] = sel.value;
      mark(row, null);
      sync();
      push();
    });
    row.append(sel);
    let input = null;
    if (task.input) {
      input = el("input.kit-places__input.lwell", {
        type: "text", value: state.a[i] ?? "", autocapitalize: "off", spellcheck: "true",
        placeholder: task.input === "word" ? "a new word" : "", "aria-label": task.input === "word" ? "a new word for this place" : "why?",
      });
      input.addEventListener("input", () => {
        state.a[i] = input.value;
        mark(row, null);
        push();
      });
      row.append(input);
    }
    rows.push({ i, row, sel });
    wrap.append(row);
  });

  // a place chosen in one row is greyed out in the others
  function sync() {
    if (!task.distinct) return;
    for (const { i, sel } of rows) {
      for (const o of sel.options) {
        if (o.value) o.disabled = rows.some((r) => r.i !== i && state.p[r.i] === o.value);
      }
    }
  }

  const nameOf = (id) => task.places.find((p) => p.id === id)?.name ?? "";
  const hasPlace = (i) => !!state.p[i];
  const okAt = (i) => {
    if (!hasPlace(i)) return false;
    if (!task.input) return true;
    const a = (state.a[i] ?? "").trim();
    if (task.input === "word") return task.words.some((w) => [loose(w), `${loose(w)}s`].includes(loose(a)));
    return wordsIn(a, task.words).length > 0;
  };

  const items = (withOk) => task.rows.map((r, i) => {
    if (r.given) return { label: r.given.place, answer: r.given.text };
    const place = nameOf(state.p[i]);
    if (r.label) return { label: r.label, answer: place, ok: withOk ? okAt(i) : undefined };
    return { label: place || "(no place)", answer: (state.a[i] ?? "").trim(), ok: withOk ? okAt(i) : undefined };
  });

  sync();
  // no right answer (who likes what): no Check, done when every row has a place
  const { row: check, msg } = task.open ? {} : checkRow(() => {
    state.checked = true;
    const r = evaluate();
    push();
    return r;
  });
  if (check) wrap.append(check);

  const score = () => free.filter(okAt).length;
  function evaluate() {
    rows.forEach(({ i, row }) => mark(row, okAt(i)));
    return { score: score(), total: free.length };
  }

  function push() {
    if (task.open) {
      ctx.update(state, { done: free.every(hasPlace), items: items(false) });
      return;
    }
    ctx.update(state, {
      done: state.checked,
      checked: state.checked,
      score: score(),
      total: free.length,
      items: items(state.checked),
    });
  }

  if (state.checked && !task.open) {
    const r = evaluate();
    showScore(msg, r.score, r.total);
  }
  return wrap;
}
