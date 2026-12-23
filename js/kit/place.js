/**
 * place — "My second place" (week 5), "My third place" (week 6): choose a
 * place of your route, then the task from its place card.
 *
 * task.cards  = the level's nine place cards (california-places.js)
 * task.stop   = 0 | 1 | 2   which stop of the week 2 route this week takes
 *               (San Francisco is place 1, so stop 0 = "my second place")
 * task.route  = { section, id, places }   where week 2 saved the route; the
 *               place of the route comes in chosen (ctx.week)
 * task.taken  = [{ section, id, label }]  places used in earlier weeks get
 *               a small label ("slide 4")
 * task.ask    = "fact"  the card's Passive fact(s), as the level's gaps
 *               "drive" "From San Francisco: about {2} hours."
 *               "plan"  notes for the text (week 7): task.boxes = [{ q, de? }],
 *               one box each; no Check, done when every box has words
 *
 * The gaps are built for the chosen place and checked by this widget's own
 * Check row; each place keeps its own answers.
 */

import { el, checkRow, showScore } from "./util.js";
import { createGaps } from "./gaps.js";

/** Week 7: the plan's notes, shown over the text that is written from them. */
export function planStrip(boxes, from, ctx) {
  const wrap = el("div.kit-plan.kit-plan--shown");
  const paint = () => {
    const s = ctx.peek?.(from);
    const notes = s?.sub?.[s.place]?.notes ?? [];
    wrap.replaceChildren(...boxes.map((b, i) => el("div.kit-plan__box", {},
      el("span.kit-plan__q", { text: b.q }), el("p", { text: notes[i]?.trim() || "…" }))));
  };
  paint();
  return { node: wrap, paint };
}

export function createPlace(task, ctx) {
  const live = typeof ctx.update === "function";
  const byId = new Map(task.cards.map((c) => [c.id, c]));
  let state = ctx.state;
  if (!state) {
    const R = task.route;
    const route = R ? ctx.week?.(R.section, R.id)?.stops ?? [] : [];
    const chosen = R?.places ? ctx.week?.(R.places.section, R.places.id)?.p ?? [] : [];
    const pre = [route[task.stop], chosen[task.stop]].find((id) => byId.has(id)) ?? null;
    state = { place: pre, sub: {} };
  }
  const taken = new Map();
  for (const t of task.taken ?? []) {
    const id = ctx.week?.(t.section, t.id)?.place;
    if (id) taken.set(id, t.label);
  }

  const wrap = el("div.kit-place");
  const picker = el("div.kit-place__picker", { role: "group", "aria-label": "Choose your place" });
  const keys = task.cards.map((c) => {
    const b = el("button.kit-place__key", { type: "button", "aria-pressed": "false" },
      el("img.kit-place__thumb", { src: c.src, alt: "", decoding: "async" }),
      el("span.kit-place__name", { text: c.name.replace(" National Park", "") }),
      taken.has(c.id) ? el("span.kit-place__taken", { text: taken.get(c.id) }) : null);
    b.addEventListener("click", () => {
      if (!live || state.place === c.id) return;
      state.place = c.id;
      draw();
      push();
    });
    picker.append(b);
    return { id: c.id, b };
  });
  const slot = el("div.kit-place__task");
  wrap.append(picker, slot);

  let sub = null; // the gaps of the chosen place
  let result = null;
  const { row: check, msg } = checkRow(() => {
    if (!sub?.check) return { score: 0, total: 1 };
    const r = sub.check();
    return r;
  });
  if (live && task.ask !== "plan") wrap.append(check);

  /** The plan: a box of notes for each question. */
  function planFor(c) {
    const own = (state.sub[c.id] ??= { notes: [] });
    const report = () => (result = {
      done: task.boxes.every((_, i) => (own.notes[i] ?? "").trim().length > 1),
      items: task.boxes.map((b, i) => ({ label: b.q, answer: (own.notes[i] ?? "").trim() })),
    });
    report();
    return el("div.kit-plan", {}, task.boxes.map((b, i) => {
      const area = el("textarea.kit-plan__in.lwell", { rows: "2", spellcheck: "true", autocapitalize: "off" });
      area.value = own.notes[i] ?? "";
      area.addEventListener("input", () => {
        own.notes[i] = area.value;
        report();
        push();
      });
      return el("label.kit-plan__box", {}, el("span.kit-plan__q", { text: b.q }), b.de ? el("span.kit-plan__de", { lang: "de", text: b.de }) : null, area);
    }));
  }

  function gapsFor(c) {
    if (task.ask === "drive") return `From San Francisco: about {${c.hours.join("|")}} hours.`;
    // the fact: Start fills its gap (the 3rd form is given), G gets the notes
    // and two gaps, E writes the whole sentence for each note
    return c.facts.map((f) => {
      if (/\(\w+\)$/.test(f.line)) return `${f.text} ${f.line.match(/\(\w+\)$/)[0]}`;
      return `~ ${f.line}\n${f.text}`;
    }).join("\n");
  }

  function draw() {
    for (const k of keys) k.b.setAttribute("aria-pressed", String(k.id === state.place));
    wrap.classList.toggle("has-place", !!state.place);
    const c = byId.get(state.place);
    result = null;
    check.classList.remove("is-checked");
    msg.textContent = "";
    check.querySelector(".kit-check__btn").textContent = "Check";
    if (!c) {
      sub = null;
      slot.replaceChildren(el("p.kit-place__empty", { text: task.empty ?? "Tap your place." }));
      return;
    }
    if (task.ask === "plan") {
      sub = null;
      slot.replaceChildren(el("p.kit-place__title", {}, el("strong", { text: c.name })), planFor(c));
      return;
    }
    sub = createGaps({ text: gapsFor(c), noCheck: true }, {
      state: state.sub[c.id] ?? null,
      update(s, r) {
        state.sub[c.id] = s;
        result = r;
        push();
      },
    });
    slot.replaceChildren(el("p.kit-place__title", {}, el("strong", { text: c.name })), sub);
    if (state.sub[c.id]?.checked) {
      const r = sub.check();
      showScore(msg, r.score, r.total);
    }
  }

  function push() {
    if (!live) return;
    const c = byId.get(state.place);
    const r = result ?? { done: false, checked: false, score: 0, total: 1, items: [] };
    ctx.update(state, {
      ...r,
      done: !!c && !!r.done,
      items: [{ label: task.label ?? "My place", answer: c?.name ?? "" }, ...(c ? r.items : [])],
    });
  }

  draw();
  return wrap;
}
