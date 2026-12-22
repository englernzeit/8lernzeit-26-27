/**
 * budget — "A plan for $6,000" (Unit 3, week 4), a row for each part as on
 * the teacher's sheet: its picture, what it is, the money.
 *
 * task.total = 6000
 * task.parts = [
 *   { key, name, src, note, amount }                   given (Start; G: car, tickets)
 *   { key, name, src, options: [{ label, amount }] }   G: tick one, write its money
 *   { key, name, src, times, per: "nights", prices: [150, 200] }
 *                                                      E: 13 nights × $… = $…
 *   { key, name, src, tickets: { first: { id: "sf", name: "San Francisco", price: 192 }, more: 3 } }
 *                                                      E: San Francisco + my three places
 *   { key, name, src, note, rest: true, min: 100 }     the rest of the money
 * ]
 * task.sum    = true         Start: add up ("Together $ …") and "Is it $6,000?"
 * task.table  = [{ id, place, what, price, min, max }]   the ticket prices
 * task.prices = "s2-prices"  the price list card: its circled places name
 *                            the three ticket boxes (E)
 *
 * The learner's numbers are kept in state.values: the bar chart reads them.
 * Typed money counts with or without "$", commas or dots ("1,950", "1950").
 */

import { el, checkRow, showScore, mark } from "./util.js";
import { money } from "./bars.js";

const num = (s) => {
  const d = String(s ?? "").replace(/[^\d]/g, "");
  return d ? Number(d) : null;
};

export function createBudget(task, ctx) {
  const total = task.total ?? 6000;
  const state = ctx.state ?? { pick: {}, unit: {}, t: [], v: {}, together: "", yes: null, checked: false };
  state.pick ??= {};
  state.unit ??= {};
  state.t ??= [];
  state.v ??= {};
  const live = typeof ctx.update === "function";
  const wrap = el(`div.kit-budget${live ? "" : ".kit-budget--shown"}`);
  const marks = {}; // key → the element that gets the ring or the x
  const msg = el("p.kit-budget__msg", { hidden: true, "aria-live": "polite" });

  const input = (value, label, onInput, wide) => {
    const i = el(`input.kit-budget__in.lwell${wide ? ".kit-budget__in--wide" : ""}`, {
      type: "text", inputmode: "numeric", value: value ?? "", autocomplete: "off", "aria-label": label, readonly: live ? null : true,
    });
    if (live) i.addEventListener("input", () => onInput(i.value));
    return i;
  };
  const dollars = (...kids) => el("span.kit-budget__dollars", {}, el("span.kit-budget__cur", { text: "$" }), ...kids);

  // the places circled on the price list (E): their names over the ticket boxes
  const circled = () => {
    const ids = ctx.peek?.(task.prices)?.places ?? [];
    return ids.filter((id) => id !== "sf");
  };
  const nameOf = (id) => task.table?.find((r) => r.id === id)?.place ?? "";

  const rows = el("div.kit-budget__rows");
  let ticketLabels = [];
  for (const p of task.parts) {
    const row = el("div.kit-budget__row");
    row.append(p.src ? el("img.kit-budget__pic", { src: p.src, alt: "", decoding: "async" }) : el("span.kit-budget__pic"));
    row.append(el("p.kit-budget__name", {}, el("strong", { text: p.name }), p.note ? el("span.kit-budget__note", { text: p.note }) : null));
    const mid = el("div.kit-budget__mid");
    let end;
    if (p.amount != null) {
      end = el("span.kit-budget__given", { text: money("$ ", p.amount) });
    } else if (p.options) {
      const keys = p.options.map((o, k) => {
        const b = el("button.kit-opt.kit-budget__opt", { type: "button", "aria-pressed": String(state.pick[p.key] === k), disabled: live ? null : true },
          el("span", { text: o.label }), el("span.kit-budget__opt-m", { text: money("$", o.amount) }));
        if (live) b.addEventListener("click", () => {
          state.pick[p.key] = k;
          keys.forEach((x, j) => x.setAttribute("aria-pressed", String(j === k)));
          changed(p.key);
        });
        return b;
      });
      mid.append(...keys);
      end = dollars(input(state.v[p.key], `${p.name}: money`, (v) => ((state.v[p.key] = v), changed(p.key))));
    } else if (p.times) {
      mid.append(el("span.kit-budget__calc", {}, `${p.times} ${p.per} × `,
        dollars(input(state.unit[p.key], `${p.name}: price for one`, (v) => ((state.unit[p.key] = v), changed(p.key))))));
      end = dollars(input(state.v[p.key], `${p.name}: money`, (v) => ((state.v[p.key] = v), changed(p.key))));
    } else if (p.tickets) {
      const T = p.tickets;
      const boxes = Array.from({ length: T.more }, (_, k) => {
        const lab = el("span.kit-budget__tlabel");
        ticketLabels.push(lab);
        return el("label.kit-budget__tbox", {}, lab,
          dollars(input(state.t[k], `ticket ${k + 2}`, (v) => ((state.t[k] = v), changed(p.key)))));
      });
      mid.append(el("div.kit-budget__tickets", {},
        el("span.kit-budget__tbox", {}, el("span.kit-budget__tlabel", { text: T.first.name }), el("span.kit-budget__tgiven", { text: money("$", T.first.price) })),
        ...boxes.flatMap((b) => [el("span.kit-budget__plus", { text: "+", "aria-hidden": "true" }), b])));
      end = dollars(input(state.v[p.key], `${p.name}: money`, (v) => ((state.v[p.key] = v), changed(p.key))));
    } else if (p.rest) {
      end = dollars(input(state.v[p.key], `${p.name}: money`, (v) => ((state.v[p.key] = v), changed(p.key))));
    }
    row.append(mid);
    const money_ = el("div.kit-budget__money", {}, end);
    row.append(money_);
    if (p.amount == null) marks[p.key] = money_;
    if (!mid.childElementCount) row.classList.add("is-plain");
    rows.append(row);
  }

  // the last row: together
  const tRow = el("div.kit-budget__row.kit-budget__row--total", {},
    el("span.kit-budget__pic"),
    el("p.kit-budget__name", {}, el("strong", { text: "Together" })),
    el("div.kit-budget__mid"));
  const tMoney = el("div.kit-budget__money", {}, task.sum
    ? dollars(input(state.together, "Together", (v) => ((state.together = v), changed("together")), true))
    : el("span.kit-budget__given", { text: money("$ ", total) }));
  tRow.append(tMoney);
  rows.append(tRow);
  wrap.append(rows);
  if (task.sum) marks.together = tMoney;

  // Start: "Is it $6,000?  yes / no"
  let yesKeys = [];
  if (task.sum) {
    const q = el("div.kit-budget__q", {}, el("span", { text: `Is it ${money("$", total)}?` }));
    yesKeys = ["yes", "no"].map((w) => {
      const b = el("button.kit-opt.kit-budget__yn", { type: "button", text: w, "aria-pressed": String(state.yes === w), disabled: live ? null : true });
      if (live) b.addEventListener("click", () => {
        state.yes = w;
        yesKeys.forEach((x) => x.setAttribute("aria-pressed", String(x.textContent === w)));
        changed("yes");
      });
      q.append(b);
      return b;
    });
    marks.yes = q;
    wrap.append(q);
  }
  wrap.append(msg);

  function paintLabels() {
    const c = circled();
    ticketLabels.forEach((lab, k) => (lab.textContent = nameOf(c[k]) || `Place ${k + 2}`));
  }
  paintLabels();

  /* --- the numbers --------------------------------------------------- */
  const valueOf = (p) => (p.amount != null ? p.amount : num(state.v[p.key]));
  function values() {
    return Object.fromEntries(task.parts.map((p) => [p.key, valueOf(p)]));
  }
  const fits = (r, v) => v != null && v >= r.min && v <= r.max;
  function ticketOk(k) {
    const v = num(state.t[k]);
    const id = circled()[k];
    const rowsFor = id ? task.table.filter((r) => r.id === id) : task.table.filter((r) => r.id !== "sf");
    return rowsFor.some((r) => fits(r, v));
  }
  const counted = [
    ...task.parts.filter((p) => p.amount == null).map((p) => p.key),
    ...(task.sum ? ["together", "yes"] : []),
  ];
  function okAt(key) {
    if (key === "together") return num(state.together) === total;
    if (key === "yes") return state.yes === (task.parts.reduce((s, p) => s + (p.amount ?? 0), 0) === total ? "yes" : "no");
    const p = task.parts.find((x) => x.key === key);
    const v = num(state.v[key]);
    if (p.options) {
      const k = state.pick[key];
      return k != null && v === p.options[k].amount;
    }
    if (p.times) {
      const u = num(state.unit[key]);
      return p.prices.includes(u) && v === p.times * u;
    }
    if (p.tickets) {
      const ok = Array.from({ length: p.tickets.more }, (_, k) => ticketOk(k)).every(Boolean);
      const sum = p.tickets.first.price + Array.from({ length: p.tickets.more }, (_, k) => num(state.t[k]) ?? 0).reduce((a, b) => a + b, 0);
      return ok && v === sum;
    }
    if (p.rest) {
      const others = task.parts.filter((x) => x !== p).map(valueOf);
      if (others.some((x) => x == null)) return false;
      return v === total - others.reduce((a, b) => a + b, 0) && (p.min == null || v >= p.min);
    }
    return false;
  }
  const score = () => counted.filter(okAt).length;

  function evaluate() {
    counted.forEach((k) => mark(marks[k], okAt(k)));
    // E: a plan that does not work (too little left)
    const rest = task.parts.find((p) => p.rest && p.min != null);
    const left = rest ? total - task.parts.filter((p) => p !== rest).map(valueOf).reduce((a, b) => a + (b ?? 0), 0) : null;
    msg.hidden = !(rest && left != null && left < rest.min);
    msg.textContent = msg.hidden ? "" : `Only ${money("$", Math.max(left, 0))} is left for extras. Change your plan: the Beckers need ${money("$", rest.min)} or more.`;
    return { score: score(), total: counted.length };
  }

  function changed(key) {
    if (!live) return;
    if (marks[key]) mark(marks[key], null);
    push();
  }

  function itemFor(p) {
    const v = valueOf(p);
    let answer = v != null ? money("$", v) : "…";
    if (p.options && state.pick[p.key] != null) answer = `${p.options[state.pick[p.key]].label}: ${answer}`;
    if (p.times) answer = `${p.times} ${p.per} × ${state.unit[p.key] ? money("$", num(state.unit[p.key]) ?? 0) : "…"} = ${answer}`;
    if (p.tickets) {
      const c = circled();
      const parts = [`${p.tickets.first.name} ${money("$", p.tickets.first.price)}`,
        ...Array.from({ length: p.tickets.more }, (_, k) => `${nameOf(c[k]) || `place ${k + 2}`} ${state.t[k] ? money("$", num(state.t[k]) ?? 0) : "…"}`)];
      answer = `${parts.join(" + ")} = ${answer}`;
    }
    return { label: p.name, answer, ok: state.checked && p.amount == null ? okAt(p.key) : undefined };
  }

  function push() {
    state.values = values();
    ctx.update(state, {
      done: state.checked,
      checked: state.checked,
      score: score(),
      total: counted.length,
      items: [
        ...task.parts.map(itemFor),
        task.sum
          ? { label: "Together", answer: `${state.together ? money("$", num(state.together) ?? 0) : "…"} · Is it ${money("$", total)}? ${state.yes ?? "…"}`, ok: state.checked ? okAt("together") && okAt("yes") : undefined }
          : null,
      ].filter(Boolean),
    });
  }

  if (live) {
    const { row: check, msg: cmsg } = checkRow(() => {
      state.checked = true;
      const r = evaluate();
      push();
      return r;
    });
    wrap.append(check);
    ctx.onEnter?.(() => {
      paintLabels();
      if (state.checked) {
        const r = evaluate();
        showScore(cmsg, r.score, r.total);
      }
    });
    if (state.checked) {
      const r = evaluate();
      showScore(cmsg, r.score, r.total);
    }
  }
  return wrap;
}
