/**
 * say — mediation: someone says something, you pass it on (Unit 3, week 3:
 * Thomas hardly speaks English, and you are his travel agent).
 *
 * task.rows = [{ src?, alt?, place?, quote, options?, hint?, keys? }]
 *   src, alt  the picture of the moment (cable car, car park …)
 *   place     where it happens ("On the cable car")
 *   quote     what is said there
 *   options   ["right", "wrong"]: tap the right sentence (the first in
 *             the data is right; the learner sees them shuffled)
 *   otherwise a box to write in; hint = its placeholder
 *   keys      [["how much", "cost"], ["ride"]]: a written answer is right
 *             when it has one of the words of every group (loose: case,
 *             spaces); without keys a written answer is not checked
 * task.from    = "en" | "de"   the language of the quotes
 * task.lang    = "de" | "en"   the language of the answers (spellcheck)
 * task.minEach = words in every written answer (default 3)
 *
 * Nothing to check (no options, no keys): done when every box has
 * minEach words, like a writing task.
 */

import { el, shuffled, checkRow, showScore, mark, countWords } from "./util.js";

const loose = (s) => (s ?? "").toLowerCase().replace(/[’`]/g, "'").replace(/\s+/g, " ");

export function createSay(task, ctx) {
  const state = ctx.state ?? { p: {}, a: {}, checked: false };
  const minEach = task.minEach ?? 3;
  const pics = task.rows.some((r) => r.src);
  const wrap = el(`div.kit-say${pics ? "" : ".kit-say--plain"}`);
  const checkable = task.rows.map((r, i) => (r.options || r.keys ? i : -1)).filter((i) => i >= 0);
  const written = task.rows.map((r, i) => (r.options ? -1 : i)).filter((i) => i >= 0);
  const rows = [];
  // what a change does: set below (open: the counter; checked: the marks)
  let changed = () => {};

  task.rows.forEach((r, i) => {
    const body = el("div.kit-say__body", {},
      r.place ? el("p.kit-say__place", { text: r.place }) : null,
      el("p.kit-say__quote", { lang: task.from ?? null, text: r.quote }));
    if (r.options) {
      const keys = shuffled(r.options).map((o) =>
        el("button.kit-opt.kit-say__opt", { type: "button", text: o, lang: task.lang ?? null, "aria-pressed": String(state.p[i] === o) }));
      keys.forEach((k) => k.addEventListener("click", () => {
        state.p[i] = k.textContent;
        keys.forEach((x) => x.setAttribute("aria-pressed", String(x === k)));
        changed(i);
      }));
      body.append(el("div.kit-say__opts", { role: "group", "aria-label": r.place ?? r.quote }, keys));
    } else {
      const area = el("textarea.kit-write__area.kit-say__area", {
        rows: task.short ? "1" : "2", lang: task.lang ?? null, spellcheck: "true", autocapitalize: "sentences",
        placeholder: r.hint ?? (task.lang === "de" ? "Auf Deutsch …" : "In English …"),
        "aria-label": r.place ?? r.quote,
      });
      area.value = state.a[i] ?? "";
      area.addEventListener("input", () => {
        state.a[i] = area.value;
        changed(i);
      });
      body.append(el("span.kit-write__paper", {}, area));
    }
    const row = el("div.kit-say__row", {},
      r.src ? el("img.kit-say__img", { src: r.src, alt: r.alt ?? "", decoding: "async" }) : null,
      body);
    rows.push(row);
    wrap.append(row);
  });

  const okAt = (i) => {
    const r = task.rows[i];
    if (r.options) return state.p[i] === r.options[0];
    const t = loose(state.a[i]);
    return r.keys.every((group) => group.some((k) => t.includes(loose(k))));
  };
  const words = () => written.reduce((n, i) => n + countWords(state.a[i] ?? ""), 0);
  const longEnough = () => written.every((i) => task.rows[i].keys || countWords(state.a[i] ?? "") >= minEach);
  const score = () => checkable.filter(okAt).length;

  const items = () => task.rows.map((r, i) => ({
    label: r.place ? `${r.place}: ${r.quote}` : r.quote,
    answer: (r.options ? state.p[i] : state.a[i])?.trim() ?? "",
    ok: state.checked && checkable.includes(i) ? okAt(i) : undefined,
    own: !checkable.includes(i) || undefined,
  }));

  // Nothing to check: a word counter, as in a writing task
  if (!checkable.length) {
    const label = el("span.kit-count__label", { "aria-live": "polite" });
    const counter = el("div.kit-count.is-free", {}, label);
    wrap.append(counter);
    const paint = () => {
      label.textContent = `${words()} words`;
      counter.classList.toggle("is-reached", longEnough());
    };
    changed = () => {
      paint();
      ctx.update(state, { done: longEnough(), words: words(), items: items() });
    };
    paint();
    return wrap;
  }

  const evaluate = () => {
    checkable.forEach((i) => mark(rows[i], okAt(i)));
    return { score: score(), total: checkable.length };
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
      done: state.checked && longEnough(),
      checked: state.checked,
      score: score(),
      total: checkable.length,
      items: items(),
    });
  }
  // a change takes the old mark away until the next Check
  changed = (i) => {
    mark(rows[i], null);
    push();
  };

  if (state.checked) {
    const r = evaluate();
    showScore(msg, r.score, r.total);
  }
  return wrap;
}
