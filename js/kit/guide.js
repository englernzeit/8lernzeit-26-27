/**
 * What the learner's guide knows from the weeks before: the places on
 * slides 4, 5 and 6, and the key words on the talk cards.
 */

/** [{ slide: 4, id, name, hours }, …] — a place that is not chosen yet has no id */
export function guidePlaces(guide, ctx) {
  const stops = ctx.week?.(guide.route.section, guide.route.id)?.stops ?? [];
  return guide.slides.map((s, i) => {
    const id = ctx.week?.(s.section, s.id)?.place ?? stops[i];
    const c = guide.cards.find((x) => x.id === id);
    return { slide: s.slide, id: c?.id ?? null, name: (c?.name ?? "").replace(" National Park", ""), hours: c?.hours[0] ?? "" };
  });
}

/** The heads of the eight talk cards: { no, title, start } with the place names in. */
export function talkHeads(task, ctx) {
  const places = guidePlaces(task.guide, ctx);
  return task.heads.map((h) => {
    const p = places.find((x) => x.slide === h.no);
    return { ...h, title: p?.name ? `${h.title}: ${p.name}` : h.title };
  });
}
