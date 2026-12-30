/**
 * Unit / section configuration — single source of truth for navigation.
 *
 * The four units are the four lit regions of the night island on the
 * homepage map plate (assets/map/map-plate.png):
 *
 *   1  In New York City            — neon skyline, north-west headland
 *   2  The best days of your life  — school village, north-east ridge
 *   3  On the road to California   — coastal highway, west shore
 *   4  Stories from the Deep South — bayou, south-east swamp
 *
 * `pinPos` is where the glowing map pin's stem tip sits (% of the stage);
 * `cardPos` is the top-left of its glass info card. Both are authored
 * against the plate art — move them together or the pin/card pair drifts
 * off its region. Two standing rules when re-positioning: a card must
 * never cover its own pin, and unit 2's card sits to the *right* of
 * pin 2. Re-check any change at 1440×960.
 *
 * All four units are working shells (spec: build-in-stages rule).
 * `sections` are the 7 competence pages of a unit; they render the
 * shared "coming soon" template until content is supplied.
 */

/**
 * The 7 competence pages a unit gets. Pass ids in `first` to pull those
 * competences to the front (e.g. the one that has content ready); the
 * rest keep their default order.
 */
const COMPETENCES = [
  { id: "reading", label: "Reading" },
  { id: "listening", label: "Listening" },
  { id: "grammar", label: "Grammar" },
  { id: "writing", label: "Writing" },
  { id: "vocabulary", label: "Vocabulary" },
  { id: "speaking", label: "Speaking" },
  { id: "revision", label: "Revision" },
];

/**
 * Competences that only some units have. Mediation is a full competence in
 * Unit 2 (its own worksheet per level); Unit 1 folded its mediation tasks into
 * Vocabulary instead, so it is not part of the shared seven.
 */
const MEDIATION = { id: "mediation", label: "Mediation" };

/**
 * Unit 3 is a nine-week project (Instructions Unit 3.md): two weeks have
 * no competence page of the old seven — reading charts, and the
 * presentation at the Travel Fair.
 */
const CHARTS = { id: "charts", label: "Charts" };
const PRESENTATION = { id: "presentation", label: "Presentation" };

const competenceSections = (...first) => [
  ...first.map((id) => COMPETENCES.find((c) => c.id === id)),
  ...COMPETENCES.filter((c) => !first.includes(c.id)),
];

/**
 * The sections of a unit in exactly the order given — for a unit that
 * follows a Lernzeitplan, where the order of the competences *is* the
 * teaching order: one competence per week, week 1 first. An id that is
 * not a competence throws while the module loads, so a typo here shows
 * up as a blank page rather than a silently missing card.
 */
const plannedSections = (...ids) =>
  ids.map((id) => {
    const found = [...COMPETENCES, MEDIATION, CHARTS, PRESENTATION].find((c) => c.id === id);
    if (!found) throw new Error(`units.js: unknown competence id "${id}"`);
    return found;
  });

export const UNITS = [
  {
    id: "new-york-city",
    number: 1,
    label: "In New York City",
    tagline: "Skyscrapers, subways and neon avenues",
    desc: "Cross skyscrapers, subway sounds, and neon-lit avenues.",
    icon: "assets/svg/ico-002-skyline.svg",
    pin: "assets/svg/pin-01.svg",
    pinPos: { x: 29.5, y: 33 },
    cardPos: { x: 37.0, y: 8.0 },
    // Grammar (tense revision) has content ready, so it leads.
    sections: competenceSections("grammar"),
    // Finished with the class: closed for students, open in the teacher's preview.
    locked: true,
    preview: true,
    badge: "Closed",
  },
  {
    id: "best-days",
    number: 2,
    label: "The best days of your life",
    tagline: "School halls, friendships, first plans",
    desc: "School halls, friendships, and unforgettable moments.",
    icon: "assets/svg/ico-003-school.svg",
    pin: "assets/svg/pin-02.svg",
    pinPos: { x: 70, y: 23 },
    cardPos: { x: 73.5, y: 19.0 },
    // The order of the Lernzeitplan (Klasse 8, Unit 2 — one competence per
    // week, 02.11. to 25.12.): Vocabulary opens the unit, Revision closes it
    // before the class test. Mediation is an extra competence in this unit —
    // it has its own worksheet per level.
    sections: plannedSections(
      "vocabulary",
      "reading",
      "grammar",
      "mediation",
      "listening",
      "writing",
      "speaking",
      "revision",
    ),
    // Finished with the class: closed for students, open in the teacher's preview.
    locked: true,
    preview: true,
    badge: "Closed",
  },
  {
    id: "california",
    number: 3,
    label: "On the road to California",
    tagline: "Open highways and golden sunsets",
    desc: "Pacific ocean views, open highways, and golden sunsets.",
    icon: "assets/svg/ico-004-palm-waves.svg",
    pin: "assets/svg/pin-03.svg",
    pinPos: { x: 38, y: 70 },
    cardPos: { x: 42.0, y: 35.4 },
    // The new system (Klasse 9's Part B, in this project's look): one week
    // per page, the Beckers' travel guide. The order is the teacher's
    // (22 Dec 2026): one competence per week, week 1 first.
    system: 2,
    sections: plannedSections(
      "reading",
      "vocabulary",
      "mediation",
      "charts",
      "grammar",
      "listening",
      "writing",
      "speaking",
      "presentation",
    ),
  },
  {
    id: "deep-south",
    number: 4,
    label: "Stories from the Deep South",
    tagline: "Bayou nights and river tales",
    desc: "Mossy oak trees, jazz rhythms, and rich river tales.",
    icon: "assets/svg/ico-005-oak.svg",
    pin: "assets/svg/pin-04.svg",
    pinPos: { x: 63, y: 76 },
    cardPos: { x: 68.7, y: 49.0 },
    sections: competenceSections(),
    locked: true,
  },
];

/**
 * Teacher preview. A unit marked `preview` stays locked for students (its card
 * says "Coming soon", or the unit's own `badge`: "Closed"), but opens on a
 * device where the teacher has visited #/preview (#/preview/off closes it
 * again). The switch lives in this device's localStorage only, so the
 * students' iPads never see it.
 */
export const PREVIEW_KEY = "explorer:preview";

export function previewOn() {
  try {
    return localStorage.getItem(PREVIEW_KEY) === "on";
  } catch {
    return false;
  }
}

if (previewOn()) {
  for (const unit of UNITS) if (unit.preview) unit.locked = false;
}

/** @param {string} id */
export function getUnit(id) {
  return UNITS.find((unit) => unit.id === id) ?? null;
}

/**
 * @param {string} unitId
 * @param {string} sectionId
 */
export function getSection(unitId, sectionId) {
  const unit = getUnit(unitId);
  return unit?.sections.find((section) => section.id === sectionId) ?? null;
}
