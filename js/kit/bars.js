/**
 * bars — a bar chart lying down, as on the teacher's sheets (Unit 3,
 * week 4: charts): the parts on the left, the money along the bottom.
 *
 * Shown (beside a task, on a slide): barChart(chart)
 *   chart = { title, cur: "€", max: 2000, tick: 500, minor?: 100,
 *             bars: [{ label, value? }], values?: true, colours?: true }
 *   values  = the money at the end of each bar (the Italy chart)
 *   colours = a colour for each bar (the student's own chart)
 *
 * Drawn by the learner (createBars):
 *   task.chartTitle, task.cur ("$"), task.max (3000), task.tick (500),
 *   task.minor (100: one small box), task.snap (50: half a box)
 *   task.parts  = [{ key, label }]
 *   task.values = { key: number }   the plan to draw (Start: the sheet's)
 *   task.from   = "s2-plan"          or the learner's own plan (its values)
 * Tap or drag along a row to draw its bar; the arrow keys move it by half
 * a box. A bar is right when it ends within half a box of the plan.
 * Without ctx.update (beside a later task) it only shows the bars.
 */

import { el, checkRow, showScore, mark } from "./util.js";

export const money = (cur, n) => `${cur}${Math.round(n).toLocaleString("en-US")}`;

/** The frame: title, a row per bar, the grid, the money along the bottom. */
function frame({ title, cur, max, tick, minor }, rows, mod = "") {
  const plot = el("div.kit-bars__plot", { style: `--rows:${rows.length};--minor:${(minor ?? tick) / max};--major:${tick / max}` });
  plot.append(el("div.kit-bars__grid", { "aria-hidden": "true" }));
  rows.forEach((r, i) => {
    plot.append(el("span.kit-bars__label", { text: r.label, style: `grid-row:${i + 1}` }));
    r.track.style.gridRow = String(i + 1);
    plot.append(r.track);
  });
  const axis = el("div.kit-bars__axis", { "aria-hidden": "true", style: `grid-row:${rows.length + 1}` });
  for (let v = 0; v <= max; v += tick) {
    axis.append(el("span.kit-bars__tick", { text: money(cur, v), style: `--at:${v / max}` }));
  }
  plot.append(axis);
  return el(`figure.kit-bars${mod}`, {}, title ? el("figcaption.kit-bars__title", { text: title }) : null, plot);
}

function barRow(value, max, { colour, label } = {}) {
  const bar = el(`span.kit-bars__bar${colour ? `.kit-bars__bar--c${colour}` : ""}`, { style: `--w:${Math.min(value ?? 0, max) / max}` });
  if (label) bar.append(el("span.kit-bars__val", { text: label }));
  return el("div.kit-bars__track", {}, bar);
}

/** A chart to read: the Italy holiday, a slide, the student's chart in a pane. */
export function barChart(chart) {
  const rows = chart.bars.map((b, i) => ({
    label: b.label,
    track: barRow(b.value, chart.max, {
      colour: chart.colours ? i + 1 : 0,
      label: chart.values && b.value != null ? money(chart.cur, b.value) : "",
    }),
  }));
  return frame(chart, rows, chart.values ? ".kit-bars--values" : "");
}

export function createBars(task, ctx) {
  const max = task.max ?? 3000;
  const snap = task.snap ?? 50;
  const cur = task.cur ?? "$";
  const shape = { title: task.chartTitle, cur, max, tick: task.tick ?? 500, minor: task.minor ?? 100 };
  const state = ctx.state ?? { v: {}, checked: false };
  const live = typeof ctx.update === "function";

  // only show (the pane beside a later task)
  if (!live) {
    return barChart({ ...shape, colours: true, bars: task.parts.map((p) => ({ label: p.label, value: state.v[p.key] ?? 0 })) });
  }

  const wrap = el("div.kit-bars-task");
  const need = el("p.kit-bars__need", { hidden: true, text: "Make your plan first: Step 2, “A plan for $6,000”." });
  const rows = task.parts.map((p, i) => {
    const track = barRow(state.v[p.key] ?? 0, max, { colour: i + 1 });
    track.classList.add("is-live");
    Object.assign(track, { tabIndex: 0 });
    track.setAttribute("role", "slider");
    track.setAttribute("aria-label", p.label);
    track.setAttribute("aria-valuemin", "0");
    track.setAttribute("aria-valuemax", String(max));
    const set = (v) => {
      const val = Math.max(0, Math.min(max, Math.round(v / snap) * snap));
      if (val === state.v[p.key]) return;
      state.v[p.key] = val;
      paint(i);
      mark(track, null);
      push();
    };
    const fromX = (e) => {
      const r = track.getBoundingClientRect();
      return ((e.clientX - r.left) / r.width) * max;
    };
    track.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      track.setPointerCapture?.(e.pointerId);
      track.focus({ preventScroll: true });
      set(fromX(e));
    });
    track.addEventListener("pointermove", (e) => {
      if (track.hasPointerCapture?.(e.pointerId)) set(fromX(e));
    });
    track.addEventListener("keydown", (e) => {
      const v = state.v[p.key] ?? 0;
      const step = { ArrowRight: snap, ArrowUp: snap, ArrowLeft: -snap, ArrowDown: -snap }[e.key];
      if (step) {
        e.preventDefault();
        set(v + step);
      } else if (e.key === "Home") set(0);
      else if (e.key === "End") set(max);
    });
    return { label: p.label, track };
  });
  function paint(i) {
    const p = task.parts[i];
    const v = state.v[p.key] ?? 0;
    rows[i].track.firstElementChild.style.setProperty("--w", String(v / max));
    rows[i].track.setAttribute("aria-valuenow", String(v));
    rows[i].track.setAttribute("aria-valuetext", money(cur, v));
  }
  rows.forEach((_, i) => paint(i));
  wrap.append(frame(shape, rows, ".kit-bars--draw"), need);

  // the plan to draw: the sheet's (Start) or the learner's own (G, E)
  const plan = () => task.values ?? ctx.peek(task.from)?.values ?? {};
  const target = (k) => {
    const t = plan()[k];
    return typeof t === "number" && !Number.isNaN(t) ? t : null;
  };
  const okAt = (i) => {
    const k = task.parts[i].key;
    const t = target(k);
    return t != null && state.v[k] != null && Math.abs(state.v[k] - t) <= snap;
  };
  const score = () => task.parts.filter((_, i) => okAt(i)).length;
  const evaluate = () => {
    rows.forEach((r, i) => mark(r.track, okAt(i)));
    return { score: score(), total: task.parts.length };
  };
  const showNeed = () => {
    need.hidden = !task.from || task.parts.every((p) => target(p.key) != null);
  };
  const { row: check, msg } = checkRow(() => {
    state.checked = true;
    const r = evaluate();
    push();
    return r;
  });
  wrap.append(check);

  function push() {
    ctx.update(state, {
      done: state.checked,
      checked: state.checked,
      score: score(),
      total: task.parts.length,
      items: task.parts.map((p, i) => {
        const t = target(p.key);
        return {
          label: p.label,
          answer: `${money(cur, state.v[p.key] ?? 0)}${t != null ? ` (plan: ${money(cur, t)})` : ""}`,
          ok: state.checked ? okAt(i) : undefined,
        };
      }),
    });
  }

  // the plan may have changed since: look again when the card opens
  ctx.onEnter?.(() => {
    showNeed();
    if (state.checked) {
      const r = evaluate();
      showScore(msg, r.score, r.total);
      push();
    }
  });
  showNeed();
  if (state.checked) {
    const r = evaluate();
    showScore(msg, r.score, r.total);
  }
  return wrap;
}
