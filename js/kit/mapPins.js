/**
 * map-pins — put the names on the lit dots of the California map.
 *
 * task.places = [{ id, name, lon, lat, side }]   side: where the name sits
 *               ("r" right, "l" left, "t" above, "b" below the dot)
 * Tap a name, then tap its dot. Tap a name on the map to pick it up again.
 *
 * Also (the teacher's map sheet, Unit 3 week 1):
 *   task.given   = ids of places already named: not to place, not counted
 *   task.areas   = [{ id, name, x, y, kind: "state" | "ocean" }]  slots for
 *                  the neighbour states and the ocean, in map units
 *   task.fixed   = [{ text, x, y }]  names printed on the map (MEXICO)
 *   task.compass = { x, y }
 *   task.frame   = [x, y, w, h]  the part of the map shown (default: California)
 *
 * task.example = true turns it into a model to look at (the Example card):
 *   task.given = ids of the places shown with their names
 *   task.named = ids of the areas shown with their names
 *   task.zones = [{ name, shape: [[lon, lat], …], tone: 0–3 }]  coloured areas
 *   task.key   = [{ name, tone }]  the colour key (default: the zones)
 *
 * task.route = { start, stops, hours, from?, agency? } turns it into "My
 * route" (Unit 3, week 2): every place has its name; tap the places in
 * the order of the trip (tap again to take one out), the line runs from
 * the start. Beside the map the sheet's table: each stop with the hours
 * from the start, as Bruno's tips give them (hours: { id: 3.5 }).
 *   from   = id of the card with the three places: its places come in
 *            when this card opens and the route is still empty
 *   agency = id of the card with the agency's name: shown above the table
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
  c: { dx: 0, dy: 6, anchor: "middle" }, // an area: the name in its slot
};

const SLOT_W = 150;
const SLOT_H = 36;

/** N, E, S, W: the words the text uses ("north of Yosemite"). */
function compass({ x, y }) {
  const r = 26;
  const g = svg("g", { class: "kit-map__compass", transform: `translate(${x} ${y})`, "aria-hidden": "true" },
    svg("path", { d: `M0 ${-r}V${r}M${-r} 0H${r}` }));
  for (const [t, dx, dy, a] of [["N", 0, -r - 8, "middle"], ["S", 0, r + 20, "middle"], ["E", r + 8, 6, "start"], ["W", -r - 8, 6, "end"]]) {
    g.append(svg("text", { x: dx, y: dy, "text-anchor": a }, t));
  }
  return g;
}

/** The map itself: land, coast light, optional zones, one dot per place, the slots. */
function drawMap(task) {
  const id = `kmap${++uid}`;
  const [fx, fy, fw, fh] = task.frame ?? [0, 0, MAP_W, MAP_H];
  const root = svg("svg", { class: "kit-map__svg", viewBox: `${fx} ${fy} ${fw} ${fh}`, role: "img", "aria-label": "Map of California" });
  root.append(
    svg("defs", {},
      svg("clipPath", { id: `${id}-land` }, svg("path", { d: CALIFORNIA })),
      svg("filter", { id: `${id}-glow`, x: "-50%", y: "-50%", width: "200%", height: "200%" },
        svg("feGaussianBlur", { stdDeviation: "6" }))),
    svg("path", { class: "kit-map__near", d: NEIGHBOURS }),
    svg("path", { class: "kit-map__coastglow", d: CALIFORNIA, filter: `url(#${id}-glow)` }),
    svg("path", { class: "kit-map__land", d: CALIFORNIA }),
  );
  if (task.zones?.length) {
    const g = svg("g", { "clip-path": `url(#${id}-land)` });
    for (const z of task.zones) {
      const pts = z.shape.map(([lon, lat]) => project(lon, lat).map((v) => v.toFixed(1)).join(" "));
      g.append(svg("polygon", { class: `kit-map__zone kit-map__zone--${z.tone}`, points: pts.join(" ") }));
    }
    root.append(g);
  }
  root.append(svg("path", { class: "kit-map__coast", d: CALIFORNIA }));
  for (const f of task.fixed ?? []) {
    root.append(svg("text", { class: "kit-map__fixed", x: f.x, y: f.y, "text-anchor": "middle" }, f.text));
  }
  if (task.compass) root.append(compass(task.compass));

  // targets: the dots, then the slots of the areas
  const spots = new Map();
  for (const p of task.places) {
    const [x, y] = project(p.lon, p.lat);
    const node = svg("g", { class: "kit-map__dot", "data-place": p.id, transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` },
      svg("circle", { class: "kit-map__hit", r: "30" }), // 44 px to tap at the map's smallest size
      svg("circle", { class: "kit-map__halo", r: "11" }),
      svg("circle", { class: "kit-map__core", r: "5.5" }));
    root.append(node);
    spots.set(p.id, { node, x, y, side: LABEL[p.side] ?? LABEL.r, name: p.name });
  }
  for (const a of task.areas ?? []) {
    const node = svg("g", { class: `kit-map__area kit-map__area--${a.kind}`, "data-place": a.id, transform: `translate(${a.x} ${a.y})` },
      svg("rect", { class: "kit-map__hit", x: -SLOT_W / 2 - 6, y: -SLOT_H / 2 - 8, width: SLOT_W + 12, height: SLOT_H + 16 }),
      svg("rect", { class: "kit-map__slot", x: -SLOT_W / 2, y: -SLOT_H / 2, width: SLOT_W, height: SLOT_H, rx: 8 }),
      svg("text", { class: "kit-map__slot-hint", y: 6, "text-anchor": "middle" }, a.kind));
    root.append(node);
    spots.set(a.id, { node, x: a.x, y: a.y, side: LABEL.c, name: a.name, kind: a.kind });
  }
  const labels = svg("g", { class: "kit-map__labels" });
  root.append(labels);
  return { root, spots, labels };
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
  if (task.route) return routeMap(task, ctx);
  return task.example ? exampleMap(task) : pinMap(task, ctx);
}

/* --- the model on the Example card ------------------------------------- */

function exampleMap(task) {
  const map = drawMap(task);
  for (const sid of [...(task.given ?? []), ...(task.named ?? [])]) {
    const spot = map.spots.get(sid);
    spot.node.classList.add("is-set");
    map.labels.append(labelAt(spot, spot.name));
  }
  const key = el("div.kit-map__key", {},
    el("p.kit-map__key-h", { text: "Key" }),
    ...(task.key ?? task.zones ?? []).map((z) =>
      el("p.kit-map__key-row", {}, el(`span.kit-map__swatch.kit-map__swatch--${z.tone}`), z.name)));
  // the key sits beside the map, so it never covers a slot
  return el("div.kit-map.kit-map--example", {}, el("div.kit-map__frame", {}, map.root), key);
}

/* --- the task: names onto dots (and into the slots) -------------------- */

function pinMap(task, ctx) {
  const state = ctx.state ?? { at: {}, checked: false };
  let selected = null;
  let marks = false; // right/wrong shown until the next change
  const map = drawMap(task);
  const given = new Set(task.given ?? []);
  // what the learner places: the places not given, then the ocean and the states
  const names = [...task.places.filter((p) => !given.has(p.id)), ...(task.areas ?? [])];
  const byId = Object.fromEntries(names.map((p) => [p.id, p]));

  const chips = shuffled(names).map((p) => {
    const b = el("button.kit-chip.kit-map__name", { type: "button", text: p.name, "data-place": p.id });
    b.addEventListener("click", () => {
      selected = selected === p.id ? null : p.id;
      draw();
    });
    return { p, b };
  });

  // Which name sits on this spot (spot ids are the ids of the real places)
  const onSpot = (spotId) => Object.keys(state.at).find((pid) => state.at[pid] === spotId);

  for (const [spotId, spot] of map.spots) {
    if (given.has(spotId)) {
      spot.node.classList.add("is-set", "is-given");
      continue;
    }
    spot.node.setAttribute("tabindex", "0");
    spot.node.setAttribute("role", "button");
    spot.node.setAttribute("aria-label", spot.kind ? `a ${spot.kind} on the map` : "a place on the map");
    const hit = () => {
      const here = onSpot(spotId);
      if (selected) {
        if (here && here !== selected) delete state.at[here];
        state.at[selected] = spotId;
        selected = null;
      } else if (here) {
        // pick the name up again: it goes back to the list, ready to move
        delete state.at[here];
        selected = here;
      }
      changed();
    };
    spot.node.addEventListener("click", hit);
    spot.node.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        hit();
      }
    });
  }

  const okOf = (pid) => state.at[pid] === pid;

  function draw() {
    map.labels.replaceChildren();
    for (const [spotId, spot] of map.spots) {
      if (given.has(spotId)) {
        map.labels.append(labelAt(spot, spot.name));
        continue;
      }
      const pid = onSpot(spotId);
      spot.node.classList.toggle("is-set", !!pid);
      if (!pid) continue;
      const t = labelAt(spot, byId[pid].name);
      if (marks) t.classList.add(okOf(pid) ? "is-right" : "is-wrong");
      t.addEventListener("click", () => spot.node.dispatchEvent(new Event("click")));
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

  const score = () => names.filter((p) => okOf(p.id)).length;
  const evaluate = () => {
    marks = true;
    chips.forEach(({ p, b }) => mark(b, state.at[p.id] == null ? null : okOf(p.id)));
    draw();
    return { score: score(), total: names.length };
  };
  const { row: check, msg } = checkRow(() => {
    state.checked = true;
    const r = evaluate();
    push();
    return r;
  });

  const list = el("div.kit-map__names", { "aria-label": "names to put on the map" }, chips.map((c) => c.b));
  const wrap = el("div.kit-map", {}, el("div.kit-map__frame", {}, map.root), list, check);

  const placeOf = (sid) => map.spots.get(sid)?.name;
  function push() {
    ctx.update(state, {
      done: state.checked,
      checked: state.checked,
      score: score(),
      total: names.length,
      items: names.map((p) => ({
        label: p.name,
        answer: state.at[p.id] == null ? "" : okOf(p.id) ? "in its place" : `on the place of ${placeOf(state.at[p.id])}`,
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

/* --- the route: San Francisco and three places, in order --------------- */

// where the number sits: away from the name
const BADGE = { r: [-22, -14], l: [22, -14], t: [0, 26], b: [0, -24], c: [0, -24] };

/** "3 ½", "3,5", "3.5 hours" → 3.5 */
function hoursOf(s) {
  const t = (s ?? "").toLowerCase()
    .replace(/hours?|stunden?|std\.?|\bh\b/g, "")
    .replace(/½/g, ".5").replace(/\s*1\/2/g, ".5").replace(/,/g, ".").replace(/\s+/g, "");
  const v = parseFloat(t);
  return Number.isFinite(v) ? v : null;
}

function routeMap(task, ctx) {
  const R = task.route;
  const state = ctx.state ?? { stops: [], h: {}, checked: false };
  let marks = false;
  const map = drawMap(task);
  const nameOf = (id) => map.spots.get(id)?.name ?? "";
  const line = svg("path", { class: "kit-map__route", d: "" });
  map.root.insertBefore(line, map.labels);
  const badges = svg("g", { class: "kit-map__badges" });
  map.root.append(badges);

  for (const [id, spot] of map.spots) {
    map.labels.append(labelAt(spot, spot.name));
    if (id === R.start) {
      spot.node.classList.add("is-set", "is-start");
      continue;
    }
    spot.node.setAttribute("tabindex", "0");
    spot.node.setAttribute("role", "button");
    spot.node.setAttribute("aria-label", spot.name);
    const hit = () => {
      const k = state.stops.indexOf(id);
      if (k >= 0) {
        state.stops.splice(k, 1);
      } else if (state.stops.length < R.stops) {
        state.stops.push(id);
      } else {
        return;
      }
      changed();
    };
    spot.node.addEventListener("click", hit);
    spot.node.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        hit();
      }
    });
  }

  // the sheet's table: 1 San Francisco · start, then a row for each stop
  const agencyLine = el("p.kit-route__agency", { hidden: true });
  const rows = [];
  const table = el("div.kit-route__table", { role: "table", "aria-label": "My route" },
    el("div.kit-route__row.is-start", { role: "row" },
      el("span.kit-route__no", { text: "1" }),
      el("span.kit-route__place", { text: nameOf(R.start) }),
      el("span.kit-route__h", { text: "start" })));
  for (let k = 0; k < R.stops; k++) {
    const input = el("input.kit-route__input.lwell", {
      type: "text", inputmode: "decimal", autocomplete: "off", "aria-label": `stop ${k + 2}: hours from ${nameOf(R.start)}`,
    });
    input.addEventListener("input", () => {
      const id = state.stops[k];
      if (!id) return;
      state.h[id] = input.value;
      marks = false;
      mark(row, null);
      push();
    });
    const place = el("span.kit-route__place");
    const row = el("div.kit-route__row", { role: "row" },
      el("span.kit-route__no", { text: String(k + 2) }), place,
      el("label.kit-route__h", {}, input, el("span", { text: "hours" })));
    rows.push({ row, place, input });
    table.append(row);
  }
  const again = el("button.lbtn.lbtn--quiet.kit-route__again", { type: "button", text: "Start again" });
  again.addEventListener("click", () => {
    state.stops = [];
    changed();
  });

  function draw() {
    const pts = [R.start, ...state.stops].map((id) => map.spots.get(id));
    line.setAttribute("d", pts.length > 1 ? pts.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("") : "");
    badges.replaceChildren();
    pts.forEach((p, i) => {
      const at = Object.keys(LABEL).find((k) => LABEL[k] === p.side) ?? "r";
      const [dx, dy] = BADGE[at];
      badges.append(svg("g", { class: "kit-map__badge", transform: `translate(${(p.x + dx).toFixed(1)} ${(p.y + dy).toFixed(1)})` },
        svg("circle", { r: "12" }), svg("text", { y: "5", "text-anchor": "middle" }, String(i + 1))));
    });
    for (const [id, spot] of map.spots) {
      if (id !== R.start) spot.node.classList.toggle("is-stop", state.stops.includes(id));
    }
    wrap.classList.toggle("is-full", state.stops.length >= R.stops);
    rows.forEach(({ row, place, input }, k) => {
      const id = state.stops[k];
      place.textContent = id ? nameOf(id) : "tap a place";
      place.classList.toggle("is-empty", !id);
      input.disabled = !id;
      input.value = id ? state.h[id] ?? "" : "";
      if (!marks) mark(row, null);
    });
    again.hidden = !state.stops.length;
  }

  const okAt = (k) => {
    const id = state.stops[k];
    return !!id && hoursOf(state.h[id]) === R.hours[id];
  };
  const score = () => rows.filter((_, k) => okAt(k)).length;
  const evaluate = () => {
    marks = true;
    rows.forEach(({ row }, k) => mark(row, okAt(k)));
    return { score: score(), total: R.stops };
  };
  const { row: check, msg } = checkRow(() => {
    state.checked = true;
    const r = evaluate();
    push();
    return r;
  });
  // "Start again" sits in the bottom bar with Check, so the column beside
  // the map keeps its room for the table and the note under it
  check.prepend(again);

  function changed() {
    marks = false;
    draw();
    push();
  }

  function push() {
    ctx.update(state, {
      done: state.checked,
      checked: state.checked,
      score: score(),
      total: R.stops,
      items: [
        { label: "My route", answer: [R.start, ...state.stops].map(nameOf).join(" → ") },
        ...rows.map((_, k) => {
          const id = state.stops[k];
          const h = (id && state.h[id] ? state.h[id] : "").trim();
          return { label: `${k + 2} · ${id ? nameOf(id) : "…"}`, answer: h && !/hour|std/i.test(h) ? `${h} hours` : h, ok: state.checked ? okAt(k) : undefined };
        }),
      ],
    });
  }

  // When the card opens: the three places from the table (if the route is
  // still empty), and the agency's name above the table
  ctx.onEnter?.(() => {
    const chosen = (ctx.peek?.(R.from)?.p ?? []).filter((id) => id && map.spots.has(id) && id !== R.start);
    if (R.from && !state.stops.length && chosen.length) {
      state.stops = [...new Set(chosen)].slice(0, R.stops);
      changed();
    }
    const name = (ctx.peek?.(R.agency)?.v?.name ?? "").trim();
    agencyLine.hidden = !name;
    agencyLine.textContent = name;
  });

  // the agency's name above the table, as on the sheet
  const side = el("div.kit-route", {}, agencyLine, table);
  const wrap = el("div.kit-map.kit-map--route", {}, el("div.kit-map__frame", {}, map.root), side, check);
  draw();
  if (state.checked) {
    const r = evaluate();
    showScore(msg, r.score, r.total);
  }
  return wrap;
}
