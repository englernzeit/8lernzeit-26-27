/**
 * listen — "I listen to the talks" (week 9, at the Travel Fair): a few
 * words for each talk and one to five stars.
 *
 * task.rows  = 5
 * task.heads = [{ t: "Travel agent", de? }, …]   three to write, then the stars
 * Done with the first talk.
 */

import { el } from "./util.js";

const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';

export function createListen(task, ctx) {
  const state = ctx.state ?? { r: Array.from({ length: task.rows }, () => ({ w: [], stars: 0 })) };
  const wrap = el("div.kit-listen", {},
    el("div.kit-listen__row.kit-listen__row--head", {}, el("span"),
      task.heads.map((h) => el("span", {}, h.t, h.de ? el("span.kit-listen__de", { lang: "de", text: h.de }) : null))));
  state.r.forEach((r, i) => {
    const wells = task.heads.slice(0, 3).map((h, k) => {
      const a = el("textarea.kit-listen__in.lwell", { rows: "2", spellcheck: "true", "aria-label": `Talk ${i + 1}: ${h.t}` });
      a.value = r.w[k] ?? "";
      a.addEventListener("input", () => {
        r.w[k] = a.value;
        push();
      });
      return a;
    });
    const stars = Array.from({ length: 5 }, (_, k) => {
      const b = el("button.kit-listen__star", { type: "button", html: STAR, "aria-label": `${k + 1} star${k ? "s" : ""}` });
      b.addEventListener("click", () => {
        r.stars = r.stars === k + 1 ? 0 : k + 1;
        light();
        push();
      });
      return b;
    });
    const light = () => stars.forEach((b, k) => b.classList.toggle("is-on", k < r.stars));
    light();
    wrap.append(el("div.kit-listen__row", {}, el("span.kit-tcard__no", { text: String(i + 1) }), wells, el("div.kit-listen__stars", { role: "group", "aria-label": `Talk ${i + 1}: stars` }, stars)));
  });
  function push() {
    ctx.update(state, {
      done: state.r.some((r) => (r.w[0] ?? "").trim() && (r.w[1] ?? "").trim()),
      items: state.r.map((r, i) => ({ label: `Talk ${i + 1}`, answer: [...r.w.map((x) => (x ?? "").trim()), r.stars ? `${r.stars}/5` : ""].filter(Boolean).join(" · ") })),
    });
  }
  return wrap;
}
