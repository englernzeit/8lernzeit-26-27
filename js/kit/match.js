/**
 * match — pair each item on the left with one on the right
 * (word ↔ meaning, or "which line says the same?").
 *
 * task.pairs = [[left, right], …]   (the right column is shuffled)
 * task.heads = ["In the text", "Means"]   optional column heads
 * A left item may be a picture: { src, alt, tag: "A" } (week 5: which
 * picture is it?); the pictures stand in a grid, in their order.
 * Tap a left card, then its partner. Tap a paired card to undo the pair.
 */

import { el, shuffled, checkRow, showScore, mark } from "./util.js";

const COLOURS = 6; // pair colours in the CSS (kit-pair--0 … 5)

export function createMatch(task, ctx) {
  const state = ctx.state ?? { pairs: {}, checked: false };
  const pics = task.pairs.some(([l]) => typeof l === "object");
  const wrap = el(`div.kit-match${pics ? ".kit-match--pics" : ""}`);
  const nameOf = (l) => (typeof l === "object" ? l.tag : l);
  let selected = null;

  const leftCol = el("div.kit-match__col");
  const rightCol = el("div.kit-match__col");
  if (task.heads) {
    leftCol.append(el("p.kit-match__head", { text: task.heads[0] }));
    rightCol.append(el("p.kit-match__head", { text: task.heads[1] }));
  }

  const lefts = task.pairs.map(([l], i) => {
    const b = typeof l === "object"
      ? el("button.kit-mcard.kit-mcard--pic", { type: "button", "aria-label": `${l.tag}: ${l.alt ?? ""}` },
        el("img", { src: l.src, alt: "", decoding: "async" }), el("span.kit-mcard__tag", { text: l.tag }))
      : el("button.kit-mcard", { type: "button", text: l });
    b.addEventListener("click", () => {
      if (state.pairs[i] != null) {
        delete state.pairs[i];
        selected = null;
        changed();
        return;
      }
      selected = selected === i ? null : i;
      paint();
    });
    leftCol.append(b);
    return b;
  });
  const rightTexts = shuffled(task.pairs.map((p) => p[1]));
  const rights = rightTexts.map((r) => {
    const b = el("button.kit-mcard.kit-mcard--right", { type: "button", text: r });
    b.addEventListener("click", () => {
      const owner = Object.keys(state.pairs).find((k) => state.pairs[k] === r);
      if (owner != null) {
        delete state.pairs[owner];
        changed();
        return;
      }
      if (selected == null) {
        b.animate([{ transform: "translateX(-3px)" }, { transform: "translateX(3px)" }, { transform: "none" }], 180);
        return;
      }
      state.pairs[selected] = r;
      selected = null;
      changed();
    });
    rightCol.append(b);
    return b;
  });
  wrap.append(el("div.kit-match__cols", {}, leftCol, rightCol));

  // Pair colours follow the left card's position, so they stay stable
  function paint() {
    lefts.forEach((b, i) => {
      b.className = `kit-mcard${pics ? " kit-mcard--pic" : ""}`;
      if (state.pairs[i] != null) b.classList.add("is-paired", `kit-pair--${i % COLOURS}`);
      if (selected === i) b.classList.add("is-selected");
    });
    rights.forEach((b, j) => {
      b.className = "kit-mcard kit-mcard--right";
      const owner = Object.keys(state.pairs).find((k) => state.pairs[k] === rightTexts[j]);
      if (owner != null) b.classList.add("is-paired", `kit-pair--${owner % COLOURS}`);
      if (selected != null) b.classList.add("is-target");
    });
  }

  function changed() {
    lefts.forEach((b) => mark(b, null));
    paint();
    push();
  }

  const okAt = (i) => state.pairs[i] === task.pairs[i][1];
  const evaluate = () => {
    paint();
    lefts.forEach((b, i) => mark(b, state.pairs[i] == null ? false : okAt(i)));
    return { score: task.pairs.filter((_, i) => okAt(i)).length, total: task.pairs.length };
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
      score: task.pairs.filter((_, i) => okAt(i)).length,
      total: task.pairs.length,
      items: task.pairs.map(([l], i) => ({ label: nameOf(l), answer: state.pairs[i] ?? "", ok: state.checked ? okAt(i) : undefined })),
    });
  }

  paint();
  if (state.checked) {
    const r = evaluate();
    showScore(msg, r.score, r.total);
  }
  return wrap;
}
