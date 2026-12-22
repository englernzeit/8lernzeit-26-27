/**
 * blog — a German travel blog (Unit 3, week 3): tap the sentences the
 * Beckers don't need to cross them out; G and E first mark the useful tips.
 *
 * task.pictures = [{ src, alt }]   the blog's photos, in a row above it
 * task.blog = { title, sentences: [{ t, tip?, out? }] }
 *   tip   a useful tip for the Beckers: to mark
 *   out   a sentence they don't need: to cross out
 *   (neither: it counts either way)
 * task.mark = true   two pens, "Useful" and "Not needed"; without it,
 *                    every tap crosses out
 * task.outs = 2      how many to cross out; a third is not taken
 *
 * Without ctx.update (the text beside another card, "Show the text") the
 * blog is only shown, with the student's marks.
 */

import { el, checkRow, showScore, mark } from "./util.js";

export function createBlog(task, ctx = {}) {
  const S = task.blog.sentences;
  const state = ctx.state ?? { s: {}, pen: task.mark ? "tip" : "out", checked: false };
  const shown = !ctx.update; // read only
  const outs = task.outs ?? 2;
  const wrap = el(`div.kit-blog${shown ? ".kit-blog--shown" : ""}`);

  const pics = task.pictures?.length
    ? el("div.kit-blog__pics", {}, task.pictures.map((p) => el("img.kit-blog__pic", { src: p.src, alt: p.alt, decoding: "async" })))
    : null;

  // the two pens (G, E): what a tap does
  const pens = [];
  if (task.mark && !shown) {
    for (const [id, text] of [["tip", task.pens?.[0] ?? "Useful"], ["out", task.pens?.[1] ?? "Not needed"]]) {
      const b = el(`button.kit-opt.kit-blog__pen.kit-blog__pen--${id}`, { type: "button", "aria-pressed": String(state.pen === id) },
        el("span.kit-blog__swatch", { "aria-hidden": "true" }), el("span", { text }));
      b.addEventListener("click", () => {
        state.pen = id;
        pens.forEach((p) => p.b.setAttribute("aria-pressed", String(p.id === id)));
      });
      pens.push({ id, b });
    }
  }
  if (pics || pens.length) {
    wrap.append(el("div.kit-blog__top", {}, pics, pens.length ? el("div.kit-blog__pens", { role: "group", "aria-label": "pens" }, pens.map((p) => p.b)) : null));
  }

  const spans = S.map((x, i) => {
    const s = el("span.kit-blog__s", { text: x.t });
    if (!shown) {
      s.setAttribute("role", "button");
      s.setAttribute("tabindex", "0");
      s.addEventListener("click", () => tap(i));
      s.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          tap(i);
        }
      });
    }
    return s;
  });
  const text = el("p.kit-blog__text", { lang: "de" });
  spans.forEach((s, i) => text.append(s, i < spans.length - 1 ? " " : ""));
  wrap.append(el("article.kit-blog__post", {}, el("h3.kit-blog__title", { lang: "de", text: task.blog.title }), text));

  function paint() {
    spans.forEach((s, i) => {
      s.classList.toggle("is-tip", state.s[i] === "tip");
      s.classList.toggle("is-out", state.s[i] === "out");
      if (!shown) s.setAttribute("aria-pressed", String(!!state.s[i]));
    });
  }

  function tap(i) {
    const pen = state.pen;
    if (state.s[i] === pen) {
      delete state.s[i];
    } else {
      const crossed = Object.values(state.s).filter((v) => v === "out").length;
      if (pen === "out" && crossed >= outs) {
        spans[i].animate([{ transform: "translateX(-3px)" }, { transform: "translateX(3px)" }, { transform: "none" }], 180);
        return;
      }
      state.s[i] = pen;
    }
    spans.forEach((s) => mark(s, null));
    paint();
    push();
  }

  paint();
  if (shown) return wrap;

  // right: the sentences to cross out crossed out, the tips marked
  const goals = S.map((x, i) => (x.out ? i : -1)).filter((i) => i >= 0)
    .concat(task.mark ? S.map((x, i) => (x.tip ? i : -1)).filter((i) => i >= 0) : []);
  const okAt = (i) => (S[i].out ? state.s[i] === "out" : state.s[i] === "tip");
  const score = () => goals.filter(okAt).length;
  const evaluate = () => {
    spans.forEach((s, i) => {
      const v = state.s[i];
      // a mark where none belongs is wrong; a right one gets the ring
      if (v === "out") mark(s, !!S[i].out);
      else if (v === "tip") mark(s, task.mark ? !!S[i].tip && !S[i].out : null);
      else mark(s, null);
    });
    return { score: score(), total: goals.length };
  };
  const { row: check, msg } = checkRow(() => {
    state.checked = true;
    const r = evaluate();
    push();
    return r;
  });
  wrap.append(check);

  function push() {
    const pick = (v) => S.filter((_, i) => state.s[i] === v).map((x) => x.t).join(" / ");
    ctx.update(state, {
      done: state.checked,
      checked: state.checked,
      score: score(),
      total: goals.length,
      items: [
        ...(task.mark ? [{ label: "Useful", answer: pick("tip") }] : []),
        { label: "Not needed", answer: pick("out"), ok: state.checked ? S.every((x, i) => !!x.out === (state.s[i] === "out")) : undefined },
      ],
    });
  }

  if (state.checked) {
    const r = evaluate();
    showScore(msg, r.score, r.total);
  }
  return wrap;
}
