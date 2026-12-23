/**
 * frames — sentences to finish, with the learner's own words (Start in
 * weeks 7 to 9). There is no right answer, so there is no Check.
 *
 * task.rows  = [{ text, q?, src?, pic?, tag? }]
 *              "{}" = a line to write on, "{#}" a short number,
 *              "{@}" = the name of the place chosen in task.place
 *              q = the question over the sentence, src = who asks (a face)
 * task.place = { from: "s3-place", cards }   for "{@}"
 * task.look  = "postcard" (with stamp) or "letter": on paper, with
 *              task.dear and task.sign
 */

import { el, countWords } from "./util.js";
import { postcardShell } from "./postcard.js";

export function createFrames(task, ctx) {
  const state = ctx.state ?? { a: [] };
  const wrap = el(`div.kit-fr${task.look ? ".kit-fr--paper" : ""}${task.look === "letter" ? ".kit-letterpaper" : ""}`);
  const areas = [];
  const places = [];
  const placeName = () => {
    const id = ctx.peek?.(task.place?.from)?.place;
    return task.place?.cards.find((c) => c.id === id)?.name ?? "";
  };

  const rows = task.rows.map((r) => {
    const line = el("p.kit-fr__line");
    r.text.split(/(\{[#@]?\})/).forEach((part) => {
      if (part === "{@}") {
        const s = el("strong.kit-fr__place");
        places.push(s);
        line.append(s);
      } else if (part === "{}" || part === "{#}") {
        const i = areas.length;
        const a = el(`textarea.kit-fr__in.lwell${part === "{#}" ? ".kit-fr__in--n" : ""}`, {
          rows: "1", spellcheck: "true", autocapitalize: "off", "aria-label": `${r.q ?? r.text.replace(/\{[#@]?\}/g, "…")} (${i + 1})`,
        });
        a.value = state.a[i] ?? "";
        a.addEventListener("keydown", (e) => e.key === "Enter" && e.preventDefault());
        a.addEventListener("input", () => {
          state.a[i] = a.value.replace(/\n/g, " ");
          fit(a);
          push();
        });
        areas.push(a);
        line.append(a);
      } else if (part.trim()) line.append(el(`span${/^[.,!?]/.test(part) ? ".kit-fr__punct" : ""}`, { text: part.trim() }));
    });
    const main = el("div.kit-fr__main", {}, r.q ? el("p.kit-fr__q", { text: r.q }) : null, line);
    if (!r.src && !r.pic) return el("div.kit-fr__row", {}, main);
    return el(`div.kit-fr__row.kit-fr__row--${r.src ? "face" : "pic"}`, {}, el("img", { src: r.src ?? r.pic, alt: "", decoding: "async" }), main);
  });
  const body = [task.dear ? el("p.kit-fr__dear", { text: task.dear }) : null, ...rows, task.sign ? el("p.kit-fr__dear", { text: task.sign }) : null];
  if (task.look === "postcard") wrap.append(postcardShell(body, task));
  else wrap.append(...body.filter(Boolean));

  // a line grows when the words need a second one
  function fit(a) {
    a.style.height = "auto";
    a.style.height = `${Math.max(38, a.scrollHeight)}px`;
  }
  if (typeof ResizeObserver === "function") {
    let w = 0;
    new ResizeObserver(([e]) => {
      if (Math.round(e.contentRect.width) === w) return;
      w = Math.round(e.contentRect.width);
      areas.forEach(fit);
    }).observe(wrap);
  }

  const paintPlace = () => places.forEach((s) => (s.textContent = placeName() || "(your place)"));
  paintPlace();
  ctx.onEnter?.(paintPlace);

  function push() {
    let k = 0;
    const items = task.rows.map((r) => ({
      label: r.q ?? "", own: true,
      answer: r.text.replace(/\{[#@]?\}/g, (m) => (m === "{@}" ? placeName() : (state.a[k++] ?? "").trim() || "…")),
    }));
    state.said = items.map((x) => x.answer); // whole sentences, for "Now they ask you!"
    const filled = areas.every((a) => a.value.trim().length >= (a.classList.contains("kit-fr__in--n") ? 1 : 2));
    ctx.update(state, { done: filled, words: countWords(areas.map((a) => a.value).join(" ")), items });
  }
  return wrap;
}
