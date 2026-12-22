/**
 * map-pins — put the names on the lit dots of the California map.
 *
 * task.places = [{ id, name, lon, lat, side }]   side: where the name sits
 *               ("r" right, "l" left, "t" above, "b" below the dot)
 * Tap a name, then tap its dot. Tap a name on the map to pick it up again.
 *
 * task.example = true turns it into a model to look at (the Example card):
 *   task.given = ids of the places shown with their names
 *   task.zones = [{ name, shape: [[lon, lat], …], tone: 0–3 }]  coloured areas + key
 */

import { el, shuffled, checkRow, showScore, mark } from "./util.js";
import { MAP_W, MAP_H, project, CALIFORNIA, NEIGHBOURS } from "./californiaMap.js";

const NS = "http://www.w3.org/2000/svg";
let uid = 0;

function svg(tag, attrs = {}, ...kids) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  n.append(...kids);
  return n;
}

const LABEL = {
  r: { dx: 14, dy: 6, anchor: "start" },
  l: { dx: -14, dy: 6, anchor: "end" },
  t: { dx: 0, dy: -14, anchor: "middle" },
  b: { dx: 0, dy: 28, anchor: "middle" },
};

/** The map itself: land, coast light, optional zones, one dot per place. */
function drawMap(places, zones = []) {
  const id = `kmap${++uid}`;
  const root = svg("svg", { class: "kit-map__svg", viewBox: `0 0 ${MAP_W} ${MAP_H}`, role: "img", "aria-label": "Map of California" });
  root.append(
    svg("defs", {},
      svg("clipPath", { id: `${id}-land` }, svg("path", { d: CALIFORNIA })),
      svg("filter", { id: `${id}-glow`, x: "-50%", y: "-50%", width: "200%", height: "200%" },
        svg("feGaussianBlur", { stdDeviation: "6" }))),
    svg("path", { class: "kit-map__near", d: NEIGHBOURS }),
    svg("path", { class: "kit-map__coastglow", d: CALIFORNIA, filter: `url(#${id}-glow)` }),
    svg("path", { class: "kit-map__land", d: CALIFORNIA }),
  );
  if (zones.length) {
    const g = svg("g", { "clip-path": `url(#${id}-land)` });
    for (const z of zones) {
      const pts = z.shape.map(([lon, lat]) => project(lon, lat).map((v) => v.toFixed(1)).join(" "));
      g.append(svg("polygon", { class: `kit-map__zone kit-map__zone--${z.tone}`, points: pts.join(" ") }));
    }
    root.append(g);
  }
  root.append(svg("path", { class: "kit-map__coast", d: CALIFORNIA }));

  const dots = new Map();
  const labels = svg("g", { class: "kit-map__labels" });
  for (const p of places) {
    const [x, y] = project(p.lon, p.lat);
    const dot = svg("g", { class: "kit-map__dot", "data-place": p.id, transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` },
      svg("circle", { class: "kit-map__hit", r: "30" }), // 44 px to tap at the map's smallest size
      svg("circle", { class: "kit-map__halo", r: "11" }),
      svg("circle", { class: "kit-map__core", r: "5.5" }));
    root.append(dot);
    dots.set(p.id, { dot, x, y, side: LABEL[p.side] ?? LABEL.r });
  }
  root.append(labels);
  return { root, dots, labels };
}

function labelAt(spot, text) {
  return svg("text", {
    class: "kit-map__label",
    x: (spot.x + spot.side.dx).toFixed(1),
    y: (spot.y + spot.side.dy).toFixed(1),
    "text-anchor": spot.side.anchor,
  }, text);
}

export function createMapPins(task, ctx) {
  return task.example ? exampleMap(task) : pinMap(task, ctx);
}

/* --- the model on the Example card ------------------------------------- */

function exampleMap(task) {
  const map = drawMap(task.places, task.zones ?? []);
  for (const pid of task.given ?? []) {
    const p = task.places.find((x) => x.id === pid);
    const spot = map.dots.get(pid);
    spot.dot.classList.add("is-set");
    map.labels.append(labelAt(spot, p.name));
  }
  const key = el("div.kit-map__key", {},
    el("p.kit-map__key-h", { text: "Key" }),
    ...(task.zones ?? []).map((z) =>
      el("p.kit-map__key-row", {}, el(`span.kit-map__swatch.kit-map__swatch--${z.tone}`), z.name)));
  return el("div.kit-map.kit-map--example", {}, el("div.kit-map__frame", {}, map.root, key));
}

/* --- the task: names onto dots ---------------------------------------- */

function pinMap(task, ctx) {
  const state = ctx.state ?? { at: {}, checked: false };
  let selected = null;
  let marks = false; // right/wrong shown until the next change
  const map = drawMap(task.places);
  const byId = Object.fromEntries(task.places.map((p) => [p.id, p]));

  const chips = shuffled(task.places).map((p) => {
    const b = el("button.kit-chip.kit-map__name", { type: "button", text: p.name, "data-place": p.id });
    b.addEventListener("click", () => {
      selected = selected === p.id ? null : p.id;
      draw();
    });
    return { p, b };
  });

  // Which place's name sits on this dot (dot ids are the ids of the real places)
  const onDot = (dotId) => Object.keys(state.at).find((pid) => state.at[pid] === dotId);

  for (const [dotId, spot] of map.dots) {
    spot.dot.setAttribute("tabindex", "0");
    spot.dot.setAttribute("role", "button");
    spot.dot.setAttribute("aria-label", "a place on the map");
    const hit = () => {
      const here = onDot(dotId);
      if (selected) {
        if (here && here !== selected) delete state.at[here];
        state.at[selected] = dotId;
        selected = null;
      } else if (here) {
        // pick the name up again: it goes back to the list, ready to move
        delete state.at[here];
        selected = here;
      }
      changed();
    };
    spot.dot.addEventListener("click", hit);
    spot.dot.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        hit();
      }
    });
  }

  const okOf = (pid) => state.at[pid] === pid;

  function draw() {
    map.labels.replaceChildren();
    for (const [dotId, spot] of map.dots) {
      const pid = onDot(dotId);
      spot.dot.classList.toggle("is-set", !!pid);
      if (!pid) continue;
      const t = labelAt(spot, byId[pid].name);
      if (marks) t.classList.add(okOf(pid) ? "is-right" : "is-wrong");
      t.addEventListener("click", () => spot.dot.dispatchEvent(new Event("click")));
      map.labels.append(t);
    }
    for (const { p, b } of chips) {
      b.classList.toggle("is-selected", selected === p.id);
      b.classList.toggle("is-set", state.at[p.id] != null && selected !== p.id);
    }
    wrap.classList.toggle("is-picking", !!selected);
  }

  function changed() {
    marks = false;
    chips.forEach(({ b }) => mark(b, null));
    draw();
    push();
  }

  const evaluate = () => {
    marks = true;
    chips.forEach(({ p, b }) => mark(b, state.at[p.id] == null ? null : okOf(p.id)));
    draw();
    return { score: task.places.filter((p) => okOf(p.id)).length, total: task.places.length };
  };
  const { row: check, msg } = checkRow(() => {
    state.checked = true;
    const r = evaluate();
    push();
    return r;
  });

  const list = el("div.kit-map__names", { "aria-label": "names to put on the map" }, chips.map((c) => c.b));
  const wrap = el("div.kit-map", {}, el("div.kit-map__frame", {}, map.root), list, check);

  function push() {
    ctx.update(state, {
      done: state.checked,
      checked: state.checked,
      score: task.places.filter((p) => okOf(p.id)).length,
      total: task.places.length,
      items: task.places.map((p) => ({
        label: p.name,
        answer: state.at[p.id] == null ? "" : okOf(p.id) ? "on its dot" : `on the dot of ${byId[state.at[p.id]].name}`,
        ok: state.checked ? okOf(p.id) : undefined,
      })),
    });
  }

  draw();
  if (state.checked) {
    const r = evaluate();
    showScore(msg, r.score, r.total);
  }
  return wrap;
}
