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
 *                  words (default 4); the hint is the box's placeholder;
 *                  q may be "" (five facts: the boxes are the lines)
 *   task.short   = true   one line per box (five facts); a box grows when
 *                         the sentence needs a second line
 *   task.track   = { words: [...], min: 5 }   the new words: they light up
 *                  when the text uses them; done needs `min` of them
 *   task.phrase  = { text: "so you should", min: 2 }   a phrase to use
 *                  `min` times (in different boxes)
 *   task.maxEach = 5      key words: not more than five in a box
 *   item.src     = a face beside the question (who asks: the Beckers)
 *   item.pic     = a small picture beside it, with its letter item.tag
 *                  (week 6: Walt's tips A to E)
 * task.lang      = "de" when the answer is German (Thomas can't read English)
 */

import { el, countWords, wordsIn } from "./util.js";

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
  const wrap = el(`div.kit-write.kit-answers${task.short ? ".kit-answers--short" : task.questions.length > 3 ? ".kit-answers--four" : ""}`);
  const label = el("span.kit-count__label", { "aria-live": "polite" });
  const counter = el("div.kit-count.is-free", {}, label);

  // the new words, lit when used (not keys: nothing to press)
  const track = task.track
    ? task.track.words.map((w) => ({ w, node: el("span.kit-track__w", { text: w }) }))
    : [];
  if (track.length) wrap.append(el("p.kit-track", { "aria-hidden": "true" }, track.map((t) => t.node)));

  const areas = task.questions.map((item, i) => {
    const area = el("textarea.kit-write__area.kit-answers__area", {
      rows: task.short ? "1" : "2", spellcheck: "true", autocapitalize: "sentences", lang: task.lang ?? null,
      placeholder: item.hint ?? "Write a full sentence …", "aria-label": item.q || item.hint || `line ${i + 1}`,
    });
    area.value = state.a[i] ?? "";
    area.addEventListener("input", () => {
      state.a[i] = area.value;
      fit(area);
      push();
    });
    const q = item.q ? el("span.kit-answers__q", { text: item.q }) : null;
    const paper = el("span.kit-write__paper", {}, area);
    if (item.pic) {
      wrap.append(el("label.kit-answers__item.kit-answers__item--pic", {},
        el("span.kit-answers__pic", {}, el("img", { src: item.pic, alt: item.alt ?? "", decoding: "async" }),
          item.tag ? el("span.kit-answers__tag", { text: item.tag }) : null),
        el("span.kit-answers__main", {}, q, paper)));
      return area;
    }
    wrap.append(item.src
      ? el(`label.kit-answers__item.kit-answers__item--face${q ? "" : ".kit-answers__item--noq"}`, {}, el("img.kit-answers__face", { src: item.src, alt: "", decoding: "async" }), el("span.kit-answers__main", {}, q, paper))
      : el("label.kit-answers__item", {}, q, paper));
    return area;
  });
  wrap.append(counter);

  // one line, and a second when the sentence needs it (also when the text pane
  // opens beside the task and the box gets narrower)
  function fit(area) {
    if (!task.short) return;
    area.style.height = "auto";
    area.style.height = `${Math.max(48, area.scrollHeight)}px`;
  }
  if (task.short && typeof ResizeObserver === "function") {
    let w = 0;
    new ResizeObserver(([e]) => {
      if (Math.round(e.contentRect.width) === w) return;
      w = Math.round(e.contentRect.width);
      areas.forEach(fit);
    }).observe(wrap);
  }

  function changed() {
    const counts = areas.map((a) => countWords(a.value));
    const n = counts.reduce((x, y) => x + y, 0);
    const all = areas.map((a) => a.value).join("\n");
    const parts = [`${n} words`];
    let goals = counts.every((c) => c >= minEach && c <= (task.maxEach ?? Infinity));
    if (task.maxEach && counts.some((c) => c > task.maxEach)) parts.push(`only ${task.maxEach} words on a card`);
    if (task.track) {
      const used = new Set(wordsIn(all, task.track.words));
      track.forEach((t) => t.node.classList.toggle("is-used", used.has(t.w)));
      parts.push(`${Math.min(used.size, task.track.min)} of ${task.track.min} new words`);
      goals &&= used.size >= task.track.min;
    }
    if (task.phrase) {
      const p = task.phrase.text.toLowerCase();
      const times = areas.filter((a) => a.value.toLowerCase().replace(/\s+/g, " ").includes(p)).length;
      parts.push(`${Math.min(times, task.phrase.min)} of ${task.phrase.min} “${task.phrase.text} …”`);
      goals &&= times >= task.phrase.min;
    }
    label.textContent = parts.join(" · ");
    counter.classList.toggle("is-reached", goals);
    return { n, goals };
  }

  function push() {
    const { n, goals } = changed();
    ctx.update(state, {
      done: goals,
      words: n,
      items: task.questions.map((item, i) => ({ label: item.q || item.tag || "", answer: (state.a[i] ?? "").trim(), own: true })),
    });
  }
  changed();
  return wrap;
}
