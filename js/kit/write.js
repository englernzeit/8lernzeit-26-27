/**
 * write — a writing task on lined notebook paper with a live word counter.
 * Done once the text reaches `task.min` words (DESIGN-SYSTEM.md §17).
 *
 * task.min       = 20 | 50 | 70
 * task.frames    = ["I think … , because …"]   Start: sentence frames to copy and finish
 * task.starters  = ["In my opinion, …"]        G-Kurs: tap to add a sentence starter
 * task.box       = ["quiet", "break"]          optional word box (tap to add)
 * task.counted   = false for the optional Challenge
 * task.questions = [{ q, hint? }]             answers in full sentences: one
 *                  box per question, done when each has `task.minEach`
 *                  words (default 4); the hint is the box's placeholder
 */

import { el, countWords } from "./util.js";

export function createWrite(task, ctx) {
  if (task.questions) return createAnswers(task, ctx);
  const state = ctx.state ?? { text: "" };
  const wrap = el("div.kit-write");

  const area = el("textarea.kit-write__area", {
    rows: "6", spellcheck: "true", autocapitalize: "sentences",
    placeholder: task.placeholder ?? "Write here …", "aria-label": task.title ?? "your text",
  });
  area.value = state.text;

  const aids = el("div.kit-write__aids");
  const insert = (snippet) => {
    const t = area.value.replace(/\s+$/, "");
    const clean = snippet.replace(/\s*…\s*$/, " ").replace(/…/g, "");
    area.value = (t ? `${t} ` : "") + clean;
    area.focus();
    area.setSelectionRange(area.value.length, area.value.length);
    changed();
  };
  if (task.frames) {
    aids.append(el("div.kit-write__frames", {}, task.frames.map((f) =>
      el("button.kit-frame", { type: "button", onclick: () => insert(f) }, f))));
  }
  if (task.starters) {
    aids.append(el("div.kit-write__starters", {}, task.starters.map((s) =>
      el("button.kit-chip.kit-chip--starter", { type: "button", text: s, onclick: () => insert(s) }))));
  }
  if (task.box) {
    aids.append(el("div.kit-write__box", {}, task.box.map((w) =>
      el("button.kit-chip", { type: "button", text: w, onclick: () => insert(w) }))));
  }
  if (aids.childElementCount) wrap.append(aids);

  const fill = el("span.kit-count__fill");
  const label = el("span.kit-count__label", { "aria-live": "polite" });
  const counter = el("div.kit-count", {}, el("span.kit-count__bar", {}, fill), label);
  wrap.append(el("div.kit-write__paper", {}, area), counter);

  area.addEventListener("input", changed);

  function paintCount() {
    const n = countWords(area.value);
    const min = task.min ?? 0;
    fill.style.transform = `scaleX(${min ? Math.min(1, n / min) : 1})`;
    const reached = n >= min;
    label.textContent = min && !reached ? `${n} of ${min} words` : `${n} words`;
    counter.classList.toggle("is-reached", reached);
    counter.classList.toggle("is-free", !min); // no goal: no bar to fill
    return n;
  }

  function changed() {
    state.text = area.value;
    const n = paintCount();
    ctx.update(state, {
      done: n >= (task.min ?? 0) && n > 0,
      words: n,
      items: [{ label: "", answer: area.value.trim(), own: true }],
    });
  }

  paintCount();
  return wrap;
}

/** Questions, each with its own box: "Answer in full sentences." */
function createAnswers(task, ctx) {
  const state = ctx.state ?? { a: [] };
  const minEach = task.minEach ?? 4;
  const wrap = el("div.kit-write.kit-answers");
  const label = el("span.kit-count__label", { "aria-live": "polite" });
  const counter = el("div.kit-count.is-free", {}, label);

  const areas = task.questions.map((item, i) => {
    const area = el("textarea.kit-write__area.kit-answers__area", {
      rows: "2", spellcheck: "true", autocapitalize: "sentences",
      placeholder: item.hint ?? "Write a full sentence …", "aria-label": item.q,
    });
    area.value = state.a[i] ?? "";
    area.addEventListener("input", () => {
      state.a[i] = area.value;
      push();
    });
    wrap.append(el("label.kit-answers__item", {}, el("span.kit-answers__q", { text: item.q }), el("span.kit-write__paper", {}, area)));
    return area;
  });
  wrap.append(counter);

  function changed() {
    const counts = areas.map((a) => countWords(a.value));
    const n = counts.reduce((x, y) => x + y, 0);
    label.textContent = `${n} words`;
    counter.classList.toggle("is-reached", counts.every((c) => c >= minEach));
    return { counts, n };
  }

  function push() {
    const { counts, n } = changed();
    ctx.update(state, {
      done: counts.every((c) => c >= minEach),
      words: n,
      items: task.questions.map((item, i) => ({ label: item.q, answer: (state.a[i] ?? "").trim(), own: true })),
    });
  }
  changed();
  return wrap;
}
