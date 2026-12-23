/**
 * talk — give the talk with a timer (weeks 8 and 9): the talk cards one by
 * one, the clock, and a line for each try.
 *
 * task.heads, task.guide      as in talkcards
 * task.from    = [{ section?, id }]   where the key words are saved
 * task.goal    = [120, 180]   seconds: from, to (or one number)
 * task.tries   = [{ name, think?, de? }]
 * task.ticks   = ["I looked up.", …]   to tick after a try (week 8);
 *                without them a try is done with its time
 */

import { el, RING } from "./util.js";
import { talkHeads } from "./guide.js";

const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export function createTalk(task, ctx) {
  const state = ctx.state ?? { t: task.tries.map(() => ({ s: null, v: {} })) };
  const [lo, hi] = Array.isArray(task.goal) ? task.goal : [task.goal, task.goal];
  let at = 0; // the card on top
  let run = null; // { i, t0, timer }

  const deck = el("div.kit-talk__card");
  const prev = el("button.key.kit-talk__step", { type: "button", text: "Last card" });
  const next = el("button.key.kit-talk__step", { type: "button", text: "Next card" });
  prev.addEventListener("click", () => show(at - 1));
  next.addEventListener("click", () => show(at + 1));

  const time = el("span.kit-talk__time", { role: "timer", text: "0:00" });
  const fill = el("span.kit-talk__fill");
  const goal = el("span.kit-talk__goal", { text: lo === hi ? `Goal: ${lo / 60} minutes` : `Goal: ${lo / 60} to ${hi / 60} minutes` });
  const go = el("button.key.kit-talk__go", { type: "button", text: "Start" });
  go.addEventListener("click", () => (run ? stop(true) : start()));

  const rows = task.tries.map((t, i) => {
    const s = el("span.kit-talk__s");
    const ticks = (task.ticks ?? []).map((label, k) => {
      const b = el("button.kit-opt.kit-talk__tick", { type: "button", text: label, "aria-pressed": String(!!state.t[i].v[k]) });
      b.addEventListener("click", () => {
        state.t[i].v[k] = !state.t[i].v[k];
        b.setAttribute("aria-pressed", String(!!state.t[i].v[k]));
        push();
      });
      return b;
    });
    const again = el("button.kit-talk__again", { type: "button", text: "again" });
    again.addEventListener("click", () => {
      if (run) return;
      state.t[i].s = null;
      paint();
      push();
    });
    const node = el("div.kit-talk__try", {},
      el("span.kit-talk__ring", { html: RING, "aria-hidden": "true" }),
      el("p.kit-talk__name", {}, el("strong", { text: t.name }), t.think ? el("span", { text: t.think }) : null, t.de ? el("span.kit-talk__de", { lang: "de", text: t.de }) : null),
      s, again,
      ticks.length ? el("div.kit-talk__ticks", {}, ticks) : null);
    return { node, s, again };
  });

  const wrap = el("div.kit-talk", {},
    el("div.kit-talk__deck", {}, deck, el("div.kit-talk__steps", {}, prev, next)),
    el("div.kit-talk__side", {},
      el("div.kit-talk__clock", {}, time, el("div.kit-talk__mid", {}, el("span.kit-talk__bar", {}, fill), goal), go),
      rows.map((r) => r.node)));

  function words(no) {
    for (const f of task.from) {
      const s = f.section ? ctx.week?.(f.section, f.id) : ctx.peek?.(f.id);
      if (s?.c?.[no]?.trim()) return s.c[no].trim();
    }
    return "";
  }
  function show(i) {
    const heads = talkHeads(task, ctx);
    at = Math.max(0, Math.min(heads.length - 1, i));
    const h = heads[at];
    const own = words(h.no).split(/\n+|\s+[–—-]\s+|\s*[,;·]\s*/).filter(Boolean);
    deck.replaceChildren(
      el("header.kit-tcard__head", {}, el("span.kit-tcard__no", { text: String(h.no) }), el("h3", { text: h.title })),
      el("p.kit-tcard__start", { text: h.start }),
      own.length ? el("ul.kit-talk__words", {}, own.map((w) => el("li", { text: w }))) : el("p.kit-talk__none", { text: "No key words on this card yet." }));
    prev.disabled = at === 0;
    next.disabled = at === heads.length - 1;
  }

  const current = () => state.t.findIndex((t) => t.s == null);
  function start() {
    const i = current();
    if (i < 0) return;
    show(0);
    run = { i, t0: Date.now(), timer: setInterval(tick, 200) };
    paint();
  }
  function stop(keep) {
    if (!run) return;
    const s = Math.round((Date.now() - run.t0) / 1000);
    clearInterval(run.timer);
    if (keep && s >= 5) state.t[run.i].s = s;
    run = null;
    paint();
    if (keep) push();
  }
  function tick() {
    if (!wrap.closest(".lcard")?.classList.contains("is-current")) return stop(false);
    face((Date.now() - run.t0) / 1000);
  }
  function face(s) {
    time.textContent = clock(s);
    fill.style.transform = `scaleX(${Math.min(1, s / hi)})`;
    fill.classList.toggle("is-in", s >= lo);
  }
  function paint() {
    const i = current();
    go.textContent = run ? "Stop" : "Start";
    go.disabled = !run && i < 0;
    wrap.classList.toggle("is-running", !!run);
    if (!run) face(0);
    rows.forEach((r, k) => {
      const { s } = state.t[k];
      r.node.classList.toggle("is-done", s != null);
      r.node.classList.toggle("is-now", k === (run ? run.i : i));
      r.s.textContent = s == null ? "–:––" : `${clock(s)} min`;
      r.again.hidden = s == null;
    });
  }
  function push() {
    ctx.update(state, {
      done: state.t.every((t) => t.s != null),
      items: task.tries.map((t, i) => {
        const x = state.t[i];
        const ticked = (task.ticks ?? []).filter((_, k) => x.v[k]);
        return { label: t.think ? `${t.name}: ${t.think}` : t.name, answer: x.s == null ? "" : [`${clock(x.s)} min`, ...ticked].join(" · ") };
      }),
    });
  }

  show(0);
  paint();
  ctx.onEnter?.(() => !run && show(at));
  return wrap;
}
