/**
 * bag — pack the Beckers' bag (week 9): tap a thing and it goes into the
 * bag, then say why.
 *
 * task.ideas   = [{ w: "a warm jacket", de }]
 * task.count   = 5 | 6 | 8       how many things go in
 * task.reasons = 3 | 5           the first ones get "because …" to write (G, E)
 *              | [{ because: "it is cold in San Francisco", ok: ["a warm jacket"] }]
 *                                the reasons are given, the thing must fit
 *                                (Start): with a Check
 * The things without a reason stand in "Don't forget … and …".
 */

import { el, checkRow, showScore, mark, countWords } from "./util.js";

export function createBag(task, ctx) {
  const given = Array.isArray(task.reasons) ? task.reasons : null;
  const n = given ? given.length : task.reasons;
  const state = ctx.state ?? { in: [], why: [], checked: false };
  const wrap = el("div.kit-bag");
  const keys = task.ideas.map((x) => {
    const b = el("button.kit-chip.kit-bag__key", { type: "button" }, el("span", { text: x.w }), x.de ? el("span.kit-bag__de", { lang: "de", text: x.de }) : null);
    b.addEventListener("click", () => {
      const used = state.in.indexOf(x.w);
      if (used >= 0) return take(used);
      const free = Array.from({ length: task.count }, (_, i) => i).find((i) => !state.in[i]);
      if (free == null) return;
      state.in[free] = x.w;
      changed();
    });
    return { x, b };
  });
  wrap.append(el("div.kit-bag__ideas", { role: "group", "aria-label": "things to pack" }, keys.map((k) => k.b)));

  function take(i) {
    state.in[i] = null;
    changed();
  }
  const slot = (i) => {
    const b = el("button.kit-bag__slot", { type: "button", "aria-label": `thing ${i + 1}` });
    b.addEventListener("click", () => state.in[i] && take(i));
    return b;
  };
  // a reason grows when it needs a second line, also when a sheet opens beside it
  const fit = (a) => {
    a.style.height = "auto";
    a.style.height = `${Math.max(38, a.scrollHeight)}px`;
  };
  if (!given && typeof ResizeObserver === "function") {
    let w = 0;
    new ResizeObserver(([e]) => {
      if (Math.round(e.contentRect.width) === w) return;
      w = Math.round(e.contentRect.width);
      wrap.querySelectorAll("textarea").forEach(fit);
    }).observe(wrap);
  }
  const slots = Array.from({ length: task.count }, (_, i) => slot(i));
  const rows = slots.slice(0, n).map((s, i) => {
    let why;
    if (given) why = el("span", { text: `because ${given[i].because}.` });
    else {
      why = el("textarea.kit-fr__in.lwell", { rows: "1", spellcheck: "true", autocapitalize: "off", placeholder: "because …", "aria-label": `why? (${i + 1})` });
      why.value = state.why[i] ?? "";
      why.addEventListener("keydown", (e) => e.key === "Enter" && e.preventDefault());
      why.addEventListener("input", () => {
        state.why[i] = why.value;
        fit(why);
        push();
      });
    }
    return el("div.kit-bag__row", {}, el("span.kit-bag__no", { text: `${i + 1}` }), el("span", { text: "Take" }), s, why);
  });
  const rest = slots.slice(n);
  wrap.append(el("div.kit-bag__list", {}, rows,
    el("div.kit-bag__row.kit-bag__row--rest", {}, el("span", { text: "Don’t forget" }),
      rest.flatMap((s, k) => [k && k === rest.length - 1 ? el("span", { text: "and" }) : null, s]))));

  const okAt = (i) => given[i].ok.includes(state.in[i]);
  const evaluate = () => {
    rows.forEach((r, i) => mark(r, okAt(i)));
    return { score: given.filter((_, i) => okAt(i)).length, total: n };
  };
  const { row: check, msg } = checkRow(() => {
    state.checked = true;
    const r = evaluate();
    push();
    return r;
  });
  if (given) wrap.append(check);

  function paint() {
    slots.forEach((s, i) => {
      s.textContent = state.in[i] ?? "";
      s.classList.toggle("is-full", !!state.in[i]);
    });
    keys.forEach(({ x, b }) => b.classList.toggle("is-in", state.in.includes(x.w)));
  }
  function changed() {
    paint();
    rows.forEach((r) => mark(r, null));
    push();
  }
  const reason = (i) => (state.why[i] ?? "").trim().replace(/^because\s*/i, "");
  function push() {
    const full = slots.every((_, i) => state.in[i]);
    const items = rows.map((_, i) => ({
      label: "", own: !given,
      answer: `Take ${state.in[i] ?? "…"} because ${given ? given[i].because : reason(i) || "…"}`,
      ok: given && state.checked ? okAt(i) : undefined,
    }));
    items.push({ label: "", own: !given, answer: `Don’t forget ${rest.map((_, k) => state.in[n + k] ?? "…").join(", ")}` });
    ctx.update(state, given
      ? { done: state.checked && full, checked: state.checked, score: given.filter((_, i) => okAt(i)).length, total: n, items }
      : { done: full && rows.every((_, i) => countWords(reason(i)) >= 2), words: countWords(items.map((x) => x.answer).join(" ")), items });
  }

  paint();
  if (given && state.checked) {
    const r = evaluate();
    showScore(msg, r.score, r.total);
  }
  return wrap;
}
