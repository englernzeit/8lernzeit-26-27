/**
 * asked — "Now they ask you!" (week 8): the Beckers ask their four
 * questions one after the other, aloud, with ten seconds after each one to
 * answer. The first round shows the learner's own answers, the second
 * keeps them hidden (task.rounds).
 *
 * task.questions = [{ who, q, src }]
 * task.rounds    = [{ name, line, notes?: true }]
 * task.answers   = the id of the task with the answers (one text per
 *                  question; read when the round starts)
 * task.seconds   = 10
 * Done when every round has been played to its end. A round stops when its
 * card is left.
 */

import { el, say, RING } from "./util.js";

const ASK_MS = 2600; // the question itself, before the ten seconds start

export function createAsked(task, ctx) {
  const state = ctx.state ?? { r: {} };
  const wait = (task.seconds ?? 10) * 1000;
  const wrap = el("div.kit-asked");
  const faces = task.questions.map((x) => el("div.kit-asked__who", {},
    el("img", { src: x.src, alt: x.who, decoding: "async" }), el("span", { text: x.who })));
  const q = el("p.kit-asked__q", { "aria-live": "polite" });
  const notes = el("p.kit-asked__notes");
  const fill = el("span.kit-asked__fill");
  const secs = el("span.kit-asked__secs");
  const bar = el("div.kit-asked__time", {}, el("span.kit-asked__bar", {}, fill), secs);
  wrap.append(el("div.kit-asked__stage", {}, el("div.kit-asked__faces", {}, faces), q, notes, bar));

  let run = null; // { round, at, t0, timer }
  const rounds = task.rounds.map((r, i) => {
    const btn = el("button.key.kit-asked__start", { type: "button", text: "Start" });
    const node = el("div.kit-asked__round", {}, el("span.kit-asked__ring", { html: RING, "aria-hidden": "true" }),
      el("p", {}, el("strong", { text: r.name }), ` ${r.line}`), btn);
    btn.addEventListener("click", () => (run?.round === i ? stop() : start(i)));
    wrap.append(node);
    return { node, btn };
  });

  function answer(i) {
    const a = ctx.peek?.(task.answers);
    return (a?.said ?? a?.a ?? [])[i]?.trim() ?? "";
  }
  function start(i) {
    stop();
    run = { round: i, at: -1, t0: 0, timer: setInterval(tick, 100) };
    next();
    paint();
  }
  function next() {
    run.at += 1;
    if (run.at >= task.questions.length) {
      state.r[run.round] = true;
      stop();
      push();
      return;
    }
    run.t0 = Date.now();
    say(task.questions[run.at].q);
    paint();
  }
  function stop() {
    if (!run) return;
    clearInterval(run.timer);
    run = null;
    window.speechSynthesis?.cancel();
    paint();
  }
  function tick() {
    if (!wrap.closest(".lcard")?.classList.contains("is-current")) return stop();
    const left = wait + ASK_MS - (Date.now() - run.t0);
    if (left <= 0) return next();
    const part = Math.min(1, left / wait);
    fill.style.transform = `scaleX(${part})`;
    secs.textContent = left > wait ? "Listen" : `${Math.ceil(left / 1000)} s`;
  }
  function paint() {
    const at = run ? run.at : -1;
    faces.forEach((f, i) => f.classList.toggle("is-asking", i === at));
    wrap.classList.toggle("is-running", !!run);
    if (run) {
      q.textContent = `“${task.questions[at].q}”`;
      const own = task.rounds[run.round].notes ? answer(at) : "";
      notes.textContent = own || (task.rounds[run.round].notes ? "" : "Answer without your notes.");
    } else {
      const all = task.rounds.every((_, i) => state.r[i]);
      q.textContent = all ? task.finished ?? "You are ready for the Beckers." : task.ready ?? "Tap Start. The Beckers ask, you answer aloud.";
      notes.textContent = "";
      fill.style.transform = "scaleX(1)";
      secs.textContent = "";
    }
    rounds.forEach((r, i) => {
      r.node.classList.toggle("is-done", !!state.r[i]);
      r.btn.textContent = run?.round === i ? "Stop" : state.r[i] ? "Again" : "Start";
    });
  }
  function push() {
    ctx.update(state, {
      done: task.rounds.every((_, i) => state.r[i]),
      items: task.rounds.map((r, i) => ({ label: `${r.name} ${r.line}`, answer: state.r[i] ? "yes" : "" })),
    });
  }
  paint();
  return wrap;
}
