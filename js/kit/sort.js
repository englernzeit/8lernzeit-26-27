/**
 * sort — put every card into one of two or three groups.
 *
 * task.groups = ["Good about the week", "Hard about the week"]
 * task.items  = [{ t: "Students talked more.", g: 0 }, …]
 * Tap a card, then tap a group. Tap a sorted card to pick it up again.
 */

import { el, shuffled, checkRow, showScore, mark } from "./util.js";

export function createSort(task, ctx) {
  const state = ctx.state ?? { at: {}, checked: false };
  const wrap = el("div.kit-sort");
  let selected = null;

  const pool = el("div.kit-sort__pool", { "aria-label": "cards to sort" });
  const zones = task.groups.map((g, gi) => {
    const list = el("div.kit-sort__list");
    const zone = el(`div.kit-sort__zone.kit-sort__zone--${gi}`, {},
      el("button.kit-sort__head", { type: "button", text: g, onclick: () => drop(gi) }),
      list);
    zone.addEventListener("click", (e) => {
      if (e.target === zone || e.target === list) drop(gi);
    });
    return { zone, list };
  });

  const cards = shuffled(task.items).map((it) => {
    const b = el("button.kit-scard", { type: "button", text: it.t });
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      selected = selected === it.t ? null : it.t;
      if (state.at[it.t] != null && selected === it.t) {
        // picked up from a group: back into the pool until it is placed again
        delete state.at[it.t];
      }
      changed();
    });
    return { it, b };
  });
  pool.addEventListener("click", () => {
    if (selected) {
      delete state.at[selected];
      selected = null;
      changed();
    }
  });

  function drop(gi) {
    if (!selected) return;
    state.at[selected] = gi;
    selected = null;
    changed();
  }

  function place() {
    for (const { it, b } of cards) {
      const gi = state.at[it.t];
      (gi == null ? pool : zones[gi].list).append(b);
      b.classList.toggle("is-selected", selected === it.t);
    }
    pool.classList.toggle("is-empty", cards.every(({ it }) => state.at[it.t] != null));
    wrap.classList.toggle("is-picking", !!selected);
  }

  function changed() {
    cards.forEach(({ b }) => mark(b, null));
    place();
    push();
  }

  const okOf = (it) => state.at[it.t] === it.g;
  const evaluate = () => {
    cards.forEach(({ it, b }) => mark(b, state.at[it.t] == null ? null : okOf(it)));
    return { score: task.items.filter(okOf).length, total: task.items.length };
  };
  const { row: check, msg } = checkRow(() => {
    state.checked = true;
    const r = evaluate();
    push();
    return r;
  });

  wrap.append(pool, el("div.kit-sort__zones", { style: `--groups:${task.groups.length}` }, zones.map((z) => z.zone)), check);

  function push() {
    ctx.update(state, {
      done: state.checked,
      checked: state.checked,
      score: task.items.filter(okOf).length,
      total: task.items.length,
      items: task.items.map((it) => ({
        label: it.t,
        answer: state.at[it.t] == null ? "" : task.groups[state.at[it.t]],
        ok: state.checked ? okOf(it) : undefined,
      })),
    });
  }

  place();
  if (state.checked) {
    const r = evaluate();
    showScore(msg, r.score, r.total);
  }
  return wrap;
}
