/**
 * talkcards — "My talk cards" (weeks 8 and 9): eight cards, each with the
 * sentence to start with and room for a few key words.
 *
 * task.heads = [{ no, title, start }]   the sheet's eight cards
 * task.guide = where the guide's places are saved (kit/guide.js)
 * task.min, task.max = key words on a card (Start 3 to 5, else up to 5)
 * task.later = 8      this card waits for next week
 * task.only  = 8      only this one is written now (week 9); the others are
 *                     shown as they were written: task.before = { section, id }
 */

import { el, countWords } from "./util.js";
import { talkHeads } from "./guide.js";

export function createTalkCards(task, ctx) {
  const state = ctx.state ?? { c: {} };
  const old = task.before ? ctx.week?.(task.before.section, task.before.id)?.c ?? {} : {};
  const min = task.min ?? 1;
  const wrap = el(`div.kit-tcards${task.only ? ".kit-tcards--only" : ""}`);
  const own = task.heads.filter((h) => (task.only ? h.no === task.only : h.no !== task.later)).map((h) => h.no);
  const fits = (no) => {
    const n = countWords(state.c[no] ?? "");
    return n >= min && n <= task.max;
  };

  const counts = {};
  for (const h of talkHeads(task, ctx)) {
    const mine = own.includes(h.no);
    const card = el(`article.kit-tcard${mine ? "" : ".kit-tcard--quiet"}`, {},
      el("header.kit-tcard__head", {}, el("span.kit-tcard__no", { text: String(h.no) }), el("h3", { text: h.title })),
      el("p.kit-tcard__start", { text: h.start }));
    if (mine) {
      const area = el("textarea.kit-tcard__in", { rows: "3", spellcheck: "true", autocapitalize: "off", "aria-label": `Key words for card ${h.no}: ${h.title}` });
      area.value = state.c[h.no] ?? "";
      area.addEventListener("input", () => {
        state.c[h.no] = area.value;
        paint();
        push();
      });
      counts[h.no] = el("span.kit-tcard__n");
      card.append(area);
      card.firstElementChild.append(counts[h.no]);
    } else {
      card.append(el("p.kit-tcard__old", { text: h.no === task.later ? "next week" : old[h.no]?.trim() || "—" }));
    }
    wrap.append(card);
  }

  function paint() {
    for (const no of own) {
      const n = countWords(state.c[no] ?? "");
      counts[no].textContent = `${n}/${task.max}`;
      counts[no].title = `${n} of ${task.max} words`;
      counts[no].classList.toggle("is-ok", fits(no));
      counts[no].classList.toggle("is-over", n > task.max);
    }
  }
  function push() {
    ctx.update(state, {
      done: own.every(fits),
      words: own.reduce((s, no) => s + countWords(state.c[no] ?? ""), 0),
      items: talkHeads(task, ctx).filter((h) => own.includes(h.no)).map((h) => ({ label: `${h.no} ${h.title}`, answer: (state.c[h.no] ?? "").trim().replace(/\n+/g, " – "), own: true })),
    });
  }
  paint();
  return wrap;
}
