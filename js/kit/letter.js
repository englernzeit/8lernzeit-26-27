/**
 * letter — a longer text with goals that light up while you write (week 7,
 * G and E): Thomas's new postcard, the text to the Beckers.
 *
 * task.goals = { min?, max?, sentences?, links?: { words: [...], min }, avoid?: "nice" }
 * task.look  = "postcard" (with stamp) or "letter"; task.dear, task.sign
 * Done when every goal is reached (more than `max` words is only said).
 */

import { el, countWords, RING } from "./util.js";
import { postcardShell } from "./postcard.js";

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "\\s+");
const times = (text, w) => (text.match(new RegExp(`(?<![\\p{L}’'])${esc(w)}(?![\\p{L}])`, "giu")) ?? []).length;

export function createLetter(task, ctx) {
  const state = ctx.state ?? { text: "" };
  const G = task.goals;
  const area = el("textarea.kit-letter__area", {
    spellcheck: "true", autocapitalize: "sentences", placeholder: task.placeholder ?? "", "aria-label": task.title ?? "your text",
  });
  area.value = state.text;
  const body = [el("p.kit-fr__dear", { text: task.dear }), area, task.sign ? el("p.kit-fr__dear", { text: task.sign }) : null].filter(Boolean);
  const wrap = el(`div.kit-letter${task.look === "postcard" ? ".kit-letter--post" : ""}`, {},
    task.look === "postcard" ? postcardShell(body, task) : el("div.kit-letterpaper.kit-letter__paper", {}, body));

  const goals = [];
  const goal = (test) => {
    const label = el("span");
    const node = el("li.kit-goal", {}, el("span.kit-goal__ring", { html: RING, "aria-hidden": "true" }), label);
    goals.push({ node, label, test });
    return node;
  };
  const row = el("ul.kit-goals", { "aria-live": "polite" });
  if (G.min) row.append(goal((t) => {
    const n = countWords(t);
    const aim = G.max ? `${G.min} to ${G.max}` : `${G.min}`;
    return [n >= G.min, n > (G.max ?? Infinity) ? `${n} words: a little shorter is fine too` : `${n} of ${aim} words`];
  }));
  if (G.sentences) row.append(goal((t) => {
    const n = (t.match(/[.!?]+(?=\s|$)/g) ?? []).length;
    return [n >= G.sentences, `${Math.min(n, G.sentences)} of ${G.sentences} sentences`];
  }));
  if (G.links) row.append(goal((t) => {
    const n = G.links.words.reduce((s, w) => s + times(t, w), 0);
    return [n >= G.links.min, `${Math.min(n, G.links.min)} of ${G.links.min} linking words`];
  }));
  if (G.avoid) row.append(goal((t) => {
    const n = times(t, G.avoid);
    return [!n && !!t.trim(), n ? `“${G.avoid}” is still there` : `no “${G.avoid}”`, n > 0];
  }));
  const track = G.links ? G.links.words.map((w) => ({ w, node: el("span.kit-track__w", { text: w }) })) : [];
  if (track.length) wrap.append(el("p.kit-track", { "aria-hidden": "true" }, track.map((t) => t.node)));
  wrap.append(row);

  function paint() {
    track.forEach((t) => t.node.classList.toggle("is-used", times(area.value, t.w) > 0));
    return goals.map((g) => {
      const [ok, text, bad] = g.test(area.value);
      g.node.classList.toggle("is-reached", ok);
      g.node.classList.toggle("is-off", !!bad);
      if (g.label.textContent !== text) g.label.textContent = text;
      return ok;
    }).every(Boolean);
  }
  area.addEventListener("input", () => {
    state.text = area.value;
    const done = paint();
    ctx.update(state, { done, words: countWords(area.value), items: [{ label: "", answer: area.value.trim(), own: true }] });
  });
  paint();
  return wrap;
}
