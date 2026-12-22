/**
 * Unit 3 (California): what every week shares — the ten places, the
 * teacher's map sheet, the Lernzeitplan.
 */

// Lit dots on the map, at their real position. `side` = where the name sits.
export const PLACES = [
  { id: "rw", name: "Redwood National Park", lon: -124.0, lat: 41.3, side: "r" },
  { id: "lt", name: "Lake Tahoe", lon: -120.07, lat: 39.05, side: "r" },
  { id: "sf", name: "San Francisco", lon: -122.42, lat: 37.77, side: "t" },
  { id: "yo", name: "Yosemite", lon: -119.59, lat: 37.75, side: "r" },
  { id: "mo", name: "Monterey", lon: -121.89, lat: 36.6, side: "r" },
  { id: "dv", name: "Death Valley", lon: -116.87, lat: 36.46, side: "r" },
  { id: "sb", name: "Santa Barbara", lon: -119.7, lat: 34.42, side: "l" },
  { id: "la", name: "Los Angeles", lon: -118.24, lat: 34.05, side: "b" },
  { id: "jt", name: "Joshua Tree", lon: -115.9, lat: 33.87, side: "r" },
  { id: "sd", name: "San Diego", lon: -117.16, lat: 32.72, side: "r" },
];

// As on the teacher's map sheet: the ocean and the three neighbour states
// get a name, MEXICO is printed, N/E/S/W in a corner (map units).
export const MAP_SHEET = {
  places: PLACES,
  areas: [
    { id: "or", name: "Oregon", kind: "state", x: 150, y: -12 },
    { id: "nv", name: "Nevada", kind: "state", x: 380, y: 140 },
    { id: "az", name: "Arizona", kind: "state", x: 584, y: 468 },
    { id: "pac", name: "Pacific Ocean", kind: "ocean", x: 88, y: 430 },
  ],
  fixed: [{ text: "MEXICO", x: 470, y: 626 }],
  compass: { x: 600, y: 60 },
  frame: [-10, -44, 670, 684],
};

/** The Lernzeitplan of Unit 3 (Instructions Unit 3.md); dates still open. */
export function UNIT3_PLAN() {
  return {
    title: "Unit 3 · A travel guide for the Beckers",
    rows: [
      { competence: "Reading", dates: "Woche 1", section: "reading", task: "Karte: 10 Orte, Ozean und 3 Nachbarstaaten beschriftet, gefärbt (Vorlage für Folie 1)" },
      { competence: "Vocabulary", dates: "Woche 2", section: "vocabulary", task: "Folie 1: Karte, Route, Name der Agentur · Folie 2: 5 nützliche Fakten" },
      { competence: "Mediation", dates: "Woche 3", section: "mediation", task: "Folie 3: San Francisco" },
      { competence: "Charts", dates: "Woche 4", section: "charts", task: "Folie 7: das Budget von $6,000 als Diagramm mit Beschreibung" },
      { competence: "Grammar", dates: "Woche 5", section: "grammar", task: "Folie 4: Ort 2 mit einem Fakt im Passiv" },
      { competence: "Listening", dates: "Woche 6", section: "listening", task: "Folie 5: Ort 3" },
      { competence: "Writing", dates: "Woche 7", section: "writing", task: "Folie 6: Ort 4" },
      { competence: "Speaking", dates: "Woche 8", section: "speaking", task: "Vom Folien-Satz zum Vortrag: Karteikarten, Antworten, Probe mit Timer" },
      { competence: "Presentation", dates: "Woche 9", section: "presentation", task: "Unerwartete Fragen, Koffer packen = Folie 8, Probe mit Timer" },
    ],
  };
}
