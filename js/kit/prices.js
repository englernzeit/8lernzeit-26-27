/**
 * prices — the price list (Unit 3, week 4, the extra sheet): what a night,
 * a day of food and a day with the car cost, then the tickets for the ten
 * places. Tap a place to circle it, as with a pen on the sheet: San
 * Francisco and your three places. The places chosen in week 2 are
 * circled already.
 *
 * task.boxes   = [{ title, sub, src, items: ["motel: $150"] }]
 * task.tickets = { src, title, line, rows: [{ id, place, what, price }] }
 * task.circle  = 4                    how many places (San Francisco is one)
 * task.fromWeek = { section, id }     week 2's three places (state.p = ids)
 * task.footnote = "Ticket prices are from …"   (small, under the boxes)
 *
 * Done when the four places are circled. Without ctx.update (beside the
 * plan) it only shows the list and the circles.
 */

import { el } from "./util.js";

export function createPrices(task, ctx) {
  const live = typeof ctx.update === "function";
  const want = task.circle ?? 4;
  let state = ctx.state;
  let fresh = false;
  if (!state) {
    // San Francisco, and week 2's places if there are any
    const before = task.fromWeek ? ctx.week?.(task.fromWeek.section, task.fromWeek.id)?.p ?? [] : [];
    const known = new Set(task.tickets.rows.map((r) => r.id));
    state = { places: ["sf", ...before.filter((id) => id && id !== "sf" && known.has(id))].slice(0, want) };
    fresh = state.places.length > 1;
  }
  const wrap = el(`div.kit-prices${live ? ".is-live" : ""}`);

  const boxes = el("div.kit-prices__boxes", {}, task.boxes.map((b) =>
    el("section.kit-prices__box", {},
      el("img.kit-prices__pic", { src: b.src, alt: "", decoding: "async" }),
      el("div", {},
        el("h3.kit-prices__h", {}, b.title, b.sub ? el("span.kit-prices__sub", { text: ` (${b.sub})` }) : null),
        el("ul.kit-prices__list", {}, b.items.map((t) => el("li", { text: t })))))));

  const T = task.tickets;
  const table = el("div.kit-prices__table", { role: "table", "aria-label": T.title },
    el("div.kit-prices__tr.kit-prices__tr--head", { role: "row" },
      ...["Place", "What?", "Four Beckers"].map((h) => el("span", { role: "columnheader", text: h }))));
  const placeRows = new Map(); // id → its rows
  T.rows.forEach((r, i) => {
    const first = T.rows[i - 1]?.id !== r.id;
    const name = el("span.kit-prices__place", { role: "cell" }, first ? el("span.kit-prices__ring", { text: r.place }) : null);
    const tr = el(`${live && r.id !== "sf" ? "button" : "div"}.kit-prices__tr`, {
      role: "row", type: live && r.id !== "sf" ? "button" : null,
      "aria-label": live && r.id !== "sf" ? `${r.place}: ${r.what}, ${r.price}` : null,
    }, name, el("span", { role: "cell", text: r.what }), el("span.kit-prices__price", { role: "cell", text: r.price }));
    if (!first) tr.classList.add("is-more");
    if (live && r.id !== "sf") tr.addEventListener("click", () => toggle(r.id));
    if (!placeRows.has(r.id)) placeRows.set(r.id, []);
    placeRows.get(r.id).push(tr);
    table.append(tr);
  });

  const count = el("p.kit-prices__count", { "aria-live": "polite" });
  const tickets = el("section.kit-prices__tickets", {},
    el("div.kit-prices__thead", {},
      T.src ? el("img.kit-prices__tpic", { src: T.src, alt: "", decoding: "async" }) : null,
      el("div", {}, el("h3.kit-prices__h", { text: T.title }), el("p.kit-prices__line", { text: T.line }))),
    table);
  // wide: the boxes, the small print and the count on the left, the tickets on the right
  const foot = el("div.kit-prices__foot", {},
    live ? count : null,
    task.footnote ? el("p.kit-prices__note", { text: task.footnote }) : null);
  wrap.append(el("div.kit-prices__grid", {}, boxes, tickets, foot));

  function toggle(id) {
    const has = state.places.includes(id);
    if (!has && state.places.length >= want) {
      // a fifth place: the list says no
      placeRows.get(id)[0].animate([{ transform: "translateX(-3px)" }, { transform: "translateX(3px)" }, { transform: "none" }], 180);
      return;
    }
    state.places = has ? state.places.filter((x) => x !== id) : [...state.places, id];
    paint();
    push();
  }

  function paint() {
    for (const [id, trs] of placeRows) {
      const on = state.places.includes(id);
      trs.forEach((tr) => {
        tr.classList.toggle("is-circled", on);
        if (tr.tagName === "BUTTON") tr.setAttribute("aria-pressed", String(on));
      });
    }
    const n = state.places.length;
    count.textContent = n >= want ? `Your ${want} places are circled.` : `${n} of ${want} places circled`;
    count.classList.toggle("is-full", n >= want);
  }

  function push() {
    if (!live) return;
    const names = state.places.map((id) => T.rows.find((r) => r.id === id)?.place ?? id);
    ctx.update(state, {
      done: state.places.length >= want,
      items: [{ label: "My places", answer: names.join(", "), own: true }],
    });
  }

  paint();
  // week 2's places came in: keep them once the card is open
  if (live && fresh) ctx.onEnter?.(() => {
    if (fresh) {
      fresh = false;
      push();
    }
  });
  return wrap;
}
