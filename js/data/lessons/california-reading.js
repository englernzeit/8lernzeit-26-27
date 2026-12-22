/**
 * Unit 3 · Week 1 · Reading — "Ten places, one map".
 * The first week of the Beckers' travel guide (docs/units/california/story.md).
 *
 *   Message  the Beckers write to your new travel agency; meet the family
 *   Example  a map that is started: what yours will look like
 *   Step 1   read about the ten places (+ one reading task per level)
 *   Step 2   put the ten places on the map
 *   Step 3   sort the places into the four zones, then colour your map
 *   Done     Done when (three ticks), what is still open, the PDF
 *   Can do   plan a first road trip (extra, not counted)
 *
 * The result of the week is the student's own PDF map (Example card →
 * "Download the empty map"): the template for slide 1.
 * Every level labels all ten places — the map is the same for everyone.
 */

/* ---------- shared: the family, the places, the zones ---------- */

// The four Beckers (story.md). `q` is the question they will ask in week 9.
const FAMILY = {
  start: [
    { name: "Anna", age: 43, who: "Mum. She plans the money.", whoDe: "Mama. Sie plant das Geld.", q: "How much does it cost? Is it safe there?" },
    { name: "Thomas", age: 45, who: "Dad. He loves nature and photos. He speaks very little English.", whoDe: "Papa. Er liebt Natur und Fotos. Er spricht kaum Englisch.", q: "Where can I take good photos?" },
    { name: "Lena", age: 15, who: "She loves big cities, street art and music. She hates long car trips.", whoDe: "Sie liebt Großstädte, Street-Art und Musik. Lange Autofahrten mag sie nicht.", q: "How long are we in the car?" },
    { name: "Ben", age: 12, who: "He loves animals, films and adventures. He is always hungry.", whoDe: "Er liebt Tiere, Filme und Abenteuer. Er hat immer Hunger.", q: "What can we eat there?" },
  ],
  g: [
    { name: "Anna", age: 43, who: "Mum. She looks after the money and wants everyone to be safe.", q: "How much does it cost? Is it safe there?" },
    { name: "Thomas", age: 45, who: "Dad. He loves nature and taking photos, but he speaks very little English.", q: "Where can I take good photos?" },
    { name: "Lena", age: 15, who: "Big cities, street art, good food and music. Long car trips? No, thanks.", q: "How long are we in the car?" },
    { name: "Ben", age: 12, who: "Animals, films and adventures, and he is always hungry.", q: "What can we eat there?" },
  ],
  e: [
    { name: "Anna", age: 43, who: "Mum, in charge of the budget and of everyone's safety.", q: "How much does it cost? Is it safe there?" },
    { name: "Thomas", age: 45, who: "Dad, a keen nature photographer who hardly speaks any English.", q: "Where can I take good photos?" },
    { name: "Lena", age: 15, who: "Into big cities, street art, food and music; bored after an hour in the car.", q: "How long are we in the car?" },
    { name: "Ben", age: 12, who: "Mad about animals, films and adventure, and permanently hungry.", q: "What can we eat there?" },
  ],
};

// Lit dots on the map, at their real position. `side` = where the name sits.
const PLACES = [
  { id: "rw", name: "Redwood National Park", lon: -124.0, lat: 41.3, side: "r" },
  { id: "lt", name: "Lake Tahoe", lon: -120.07, lat: 39.05, side: "r" },
  { id: "sf", name: "San Francisco", lon: -122.42, lat: 37.77, side: "t" },
  { id: "yo", name: "Yosemite", lon: -119.59, lat: 37.75, side: "r" },
  { id: "mo", name: "Monterey", lon: -121.89, lat: 36.6, side: "r" },
  { id: "dv", name: "Death Valley", lon: -116.87, lat: 36.46, side: "r" },
  { id: "sb", name: "Santa Barbara", lon: -119.7, lat: 34.42, side: "l" },
  { id: "la", name: "Los Angeles", lon: -118.24, lat: 34.05, side: "b" },
  { id: "jt", name: "Joshua Tree", lon: -115.9, lat: 33.87, side: "b" },
  { id: "sd", name: "San Diego", lon: -117.16, lat: 32.72, side: "r" },
];

// The four zones the students colour. Shapes are drawn generously and
// clipped to California, so only the inner edges need to be right.
const ZONES = {
  coast: [[-125.5, 39.2], [-123.2, 39.2], [-122, 38.2], [-121.2, 36.8], [-120, 35], [-118.9, 34.6], [-117.9, 34.2], [-116.9, 33.2], [-116.9, 32.3], [-118, 31.5], [-125.5, 31.5]],
  mountains: [[-121.4, 40.4], [-119.6, 40.6], [-119, 38.8], [-118.2, 37.8], [-118, 36.3], [-118.4, 35.2], [-118.9, 35.3], [-119.3, 36.4], [-120.1, 37.6], [-120.9, 38.9]],
  desert: [[-118.2, 38.5], [-112, 38.5], [-112, 31.5], [-116.2, 31.5], [-116.2, 32.6], [-116.6, 33.8], [-117.6, 34.4], [-118.4, 35], [-118, 36.3]],
  forest: [[-125.5, 42.6], [-123, 42.6], [-123, 40.6], [-123.6, 39.6], [-125.5, 39.4]],
};

const ZONE_OF = { sf: 0, mo: 0, sb: 0, la: 0, sd: 0, yo: 1, lt: 1, dv: 2, jt: 2, rw: 3 };
const ZONE_NAMES = ["the coast", "the mountains", "the desert", "the forest"];
const sortItems = () => PLACES.map((p) => ({ t: p.name, g: ZONE_OF[p.id] }));

const mapTask = (extra) => ({
  id: "s2-map", type: "map-pins", title: "Put the places on the map",
  places: PLACES,
  ...extra,
});

const example = (extra) => ({
  type: "map-pins", example: true,
  places: PLACES,
  given: ["sf", "la"],
  zones: [{ name: "the coast", shape: ZONES.coast, tone: 0 }],
  ...extra,
});

const PAPER = { masthead: "West Coast Traveller", date: "Travel guide, part 1" };

/* ======================= START ======================= */

const START = {
  message: {
    title: "A message from Germany",
    note: [
      "Hello from Germany!",
      "We are the Beckers. Next summer we want to see California. We have 14 days and $6,000. The flights are already paid.",
      "Can you make a travel guide for us? Please show it to us in week 9.",
    ],
    noteDe: "Hallo aus Deutschland! Wir sind die Beckers. Nächsten Sommer wollen wir Kalifornien sehen: 14 Tage, 6.000 Dollar, die Flüge sind schon bezahlt. Kannst du einen Reiseführer für uns machen? Zeig ihn uns bitte in Woche 9.",
    sign: "Anna, Thomas, Lena and Ben",
    phrase: "You make a travel guide for the Beckers. In week 9, you present it to them.",
    phraseDe: "Du machst einen Reiseführer für die Beckers. In Woche 9 stellst du ihn ihnen vor.",
  },
  family: {
    title: "Meet the Beckers",
    intro: "Tap a person to hear their question.",
    introDe: "Tippe auf eine Person und hör dir ihre Frage an.",
    people: FAMILY.start,
  },
  example: example({
    title: "What your map looks like",
    intro: "This map is started. Your map gets all ten places and four colours.",
    introDe: "Diese Karte ist angefangen. Deine Karte bekommt alle zehn Orte und vier Farben.",
    notes: ["A dot and a name for every place", "One colour for every zone", "A key: what each colour means"],
    notesDe: ["Ein Punkt und ein Name für jeden Ort", "Eine Farbe für jede Zone", "Eine Legende: was jede Farbe bedeutet"],
  }),
  steps: [
    [
      {
        type: "text", title: "Ten places in California",
        intro: "Read about the ten places. Tap a dotted word for help.",
        introDe: "Lies über die zehn Orte. Tippe auf ein gepunktetes Wort, wenn du Hilfe brauchst.",
        text: {
          ...PAPER,
          headline: "Ten places in California",
          lines: [
            "California is on the west coast of the USA.",
            "It has the sea, mountains, forests and [deserts|Wüsten].",
            "",
            "San Francisco is in the north. It has a big red",
            "bridge: the Golden Gate Bridge. Monterey is south of",
            "San Francisco. It has a big [aquarium|Aquarium].",
            "",
            "Santa Barbara is a small city by the sea. It has",
            "white houses and long beaches. Los Angeles is the",
            "biggest city. Here you can see Hollywood.",
            "San Diego is near Mexico. It has a famous zoo.",
            "",
            "Yosemite is a [national park|Nationalpark] in the mountains.",
            "It has [waterfalls|Wasserfälle] and bears. Lake Tahoe is a",
            "big blue lake in the mountains.",
            "",
            "Death Valley is a desert. It is very, very hot.",
            "Joshua Tree is a desert too. It has funny trees",
            "and big rocks.",
            "",
            "Redwood National Park is in the far north. It has",
            "the [tallest|höchsten] trees in the world.",
          ],
        },
      },
      {
        id: "s1-read", type: "choice", title: "What is there?",
        intro: "Read again. Tap the right answer.",
        introDe: "Lies noch einmal. Tippe die richtige Antwort an.",
        showText: true,
        help: [
          "Look for the name of the place in the text.",
          "The answer is in the same sentence or in the next one.",
          "San Francisco … It has a big red bridge. → a big red bridge",
        ],
        items: [
          { q: "San Francisco has …", options: ["a big red bridge", "a famous zoo", "a hot desert"] },
          { q: "San Diego has …", options: ["a famous zoo", "the tallest trees", "a blue lake"] },
          { q: "Death Valley is …", options: ["very hot", "very cold", "a big city"] },
          { q: "Lake Tahoe is …", options: ["in the mountains", "near Mexico", "in the desert"] },
        ],
      },
    ],
    [
      mapTask({
        intro: "Tap a name, then tap its dot on the map.",
        introDe: "Tippe einen Namen an, dann seinen Punkt auf der Karte.",
        help: [
          "The cities are all by the sea. The parks are not.",
          "North: Redwood. South, near Mexico: San Diego.",
          "San Francisco is the dot at the big bay in the north.",
        ],
      }),
    ],
    [
      {
        id: "s3-zones", type: "sort", title: "Find the zones",
        intro: "Where is each place? Tap a place, then tap its zone.",
        introDe: "Wo liegt jeder Ort? Tippe einen Ort an, dann seine Zone.",
        groups: ZONE_NAMES,
        items: sortItems(),
        help: [
          "Four zones: the coast, the mountains, the desert, the forest.",
          "Hot and dry: Death Valley and Joshua Tree.",
          "San Diego is by the sea → the coast.",
        ],
        after: "Now colour the four zones on your map. Draw a key.",
        afterDe: "Male jetzt die vier Zonen auf deiner Karte an. Zeichne eine Legende.",
      },
    ],
  ],
  doneWhen: {
    title: "Done when",
    intro: "Look at your map. Tick what is true.",
    introDe: "Schau dir deine Karte an. Hake ab, was stimmt.",
    items: [
      "All ten places have a dot and a name.",
      "The four zones have colours.",
      "My key shows what each colour means.",
    ],
    itemsDe: [
      "Alle zehn Orte haben einen Punkt und einen Namen.",
      "Die vier Zonen haben Farben.",
      "Meine Legende zeigt, was jede Farbe bedeutet.",
    ],
  },
  canDo: {
    id: "c-trip", type: "write", min: 0, counted: false, title: "Your first road trip",
    intro: "Draw a road on your map: San Francisco and three places. Write about one place.",
    introDe: "Zeichne eine Straße auf deine Karte: San Francisco und drei Orte. Schreib über einen Ort.",
    frames: ["My road goes from San Francisco to …", "In … you can …", "Ben/Lena will like it, because …"],
  },
};

/* ======================= G-KURS ======================= */

const G = {
  message: {
    title: "A message from Germany",
    note: [
      "Hello from Germany!",
      "We are the Beckers, and next summer we want to see California. We have 14 days and $6,000 – the flights are already paid. But where should we go?",
      "We need a travel guide, and you are our travel agent. In week 9 we come to your agency in San Francisco, and you show us your guide.",
    ],
    sign: "Anna, Thomas, Lena and Ben",
    phrase: "You make a travel guide for the Beckers. In week 9, you present it to them.",
  },
  family: {
    title: "Meet the Beckers",
    intro: "Four people, four wishes. Tap a person to hear their question.",
    people: FAMILY.g,
  },
  example: example({
    title: "What your map looks like",
    intro: "This map is started. Yours shows all ten places and all four zones.",
    notes: ["A dot and a name for every place", "One colour for each zone", "A key that explains the colours"],
  }),
  steps: [
    [
      {
        type: "text", title: "California in ten places",
        intro: "Read the article. Tap a dotted word if you need help.",
        introDe: "Lies den Artikel. Tippe auf ein gepunktetes Wort, wenn du Hilfe brauchst.",
        text: {
          ...PAPER,
          headline: "California in ten places",
          lines: [
            "California is a big state on the west coast of the USA.",
            "It has beaches, high mountains, forests and deserts.",
            "Here are ten places that every visitor should know.",
            "",
            "Let's start in San Francisco in the north. It is famous",
            "for the Golden Gate Bridge, its [steep|steil] hills and the",
            "old cable cars. About two hours south by car, on the",
            "coast, you find Monterey. Its aquarium is great, and you",
            "can often see sea [otters|Otter] in the bay.",
            "",
            "Further south is Santa Barbara, a small city with white",
            "houses, red roofs and long beaches. Two hours later you",
            "are in Los Angeles, the biggest city in California. Here",
            "you can visit the film studios of Hollywood. San Diego",
            "is the last big city before Mexico. It has a famous zoo",
            "and it is warm and sunny all year.",
            "",
            "Not everything is by the sea. In the Sierra Nevada",
            "mountains you find Yosemite National Park, with huge",
            "rock walls, waterfalls and bears. North of it, on the",
            "[border|Grenze] with Nevada, lies Lake Tahoe, a deep blue",
            "lake. People ski there in winter and swim in summer.",
            "",
            "In the south-east there is desert. Death Valley is one of",
            "the hottest places on Earth: in summer it can be over",
            "50 °C. Joshua Tree National Park has strange trees, big",
            "rocks for climbing and a sky full of stars at night.",
            "",
            "And in the far north, close to Oregon, Redwood National",
            "Park has the tallest trees in the world. Some of them",
            "are more than 110 metres high.",
          ],
        },
      },
      {
        id: "s1-read", type: "match", title: "What can you find there?",
        intro: "Match each place to what you can find there.",
        introDe: "Ordne jedem Ort zu, was man dort findet.",
        heads: ["Place", "What you find there"],
        showText: true,
        help: [
          "Find the name of the place in the text. The answer is close to it.",
          "Look for words like “famous for”, “has” or “you can”.",
          "San Francisco is famous for the Golden Gate Bridge … → the Golden Gate Bridge and cable cars",
        ],
        pairs: [
          ["San Francisco", "the Golden Gate Bridge and cable cars"],
          ["Monterey", "an aquarium and sea otters"],
          ["Los Angeles", "the film studios of Hollywood"],
          ["Yosemite", "rock walls, waterfalls and bears"],
          ["Death Valley", "one of the hottest places on Earth"],
          ["Redwood National Park", "the tallest trees in the world"],
        ],
      },
    ],
    [
      mapTask({
        intro: "Tap a name, then tap its dot on the map. Check when all ten are on it.",
        introDe: "Tippe einen Namen an, dann seinen Punkt auf der Karte.",
        help: [
          "All the cities are on the coast. The parks are inland.",
          "Go from north to south: Redwood first, San Diego last.",
          "San Francisco is the dot at the big bay in the north.",
        ],
      }),
    ],
    [
      {
        id: "s3-zones", type: "sort", title: "Find the zones",
        intro: "Which zone is each place in? Tap a place, then tap its zone.",
        introDe: "In welcher Zone liegt jeder Ort? Tippe einen Ort an, dann seine Zone.",
        groups: ZONE_NAMES,
        items: sortItems(),
        help: [
          "The text has a part for each zone: the sea, the mountains, the desert, the far north.",
          "Yosemite and Lake Tahoe are in the Sierra Nevada.",
          "Monterey is on the coast → the coast.",
        ],
        after: "Now colour the four zones on your map and add a key.",
      },
    ],
  ],
  doneWhen: {
    title: "Done when",
    intro: "Check your map. Tick what is true.",
    introDe: "Prüf deine Karte. Hake ab, was stimmt.",
    items: [
      "All ten places have a dot and a name.",
      "Every zone has its own colour.",
      "My key explains the colours, and every name is spelt right.",
    ],
  },
  canDo: {
    id: "c-trip", type: "write", min: 0, counted: false, title: "Your first road trip",
    intro: "Draw a route on your map from San Francisco to three places. Write why the Beckers will like them.",
    introDe: "Zeichne eine Route von San Francisco zu drei Orten. Schreib, warum sie den Beckers gefallen.",
    starters: ["First, we drive to …", "Lena will love … , because …", "Ben can …"],
  },
};

/* ======================= E-KURS ======================= */

const E = {
  message: {
    title: "A message from Germany",
    note: [
      "Hello from Germany!",
      "We're the Beckers, and next summer we're finally going to see California: 14 days, a budget of $6,000, and the flights are already booked. The only problem is that we have no idea where to go.",
      "That's where you come in. We'd like you, our travel agent, to put together a guide for us. In week 9 we'll visit your agency in San Francisco, and you can present it.",
    ],
    sign: "Anna, Thomas, Lena and Ben",
    phrase: "You make a travel guide for the Beckers. In week 9, you present it to them.",
  },
  family: {
    title: "Meet the Beckers",
    intro: "Four travellers, four very different wishes. Tap a person to hear their question.",
    people: FAMILY.e,
  },
  example: example({
    title: "What your map looks like",
    intro: "Here is a map that has been started. Yours will show all ten places and all four zones.",
    notes: ["Every place: a dot and its name", "Every zone: its own colour", "A key that explains the colours"],
  }),
  steps: [
    [
      {
        type: "text", title: "From fog to desert",
        intro: "Read the article about the ten places.",
        text: {
          ...PAPER,
          headline: "From fog to desert: California in ten places",
          lines: [
            "California is about 1,200 kilometres long, and few",
            "places on Earth pack so much into one state: foggy",
            "cities, snowy peaks, burning deserts and forests older",
            "than most countries. These ten places give you a first",
            "idea.",
            "",
            "San Francisco, in the north, is built on more than forty",
            "hills. Visitors ride its historic cable cars, walk across",
            "the Golden Gate Bridge and take the boat to Alcatraz, the",
            "island prison. About two hours south by car lies Monterey,",
            "whose aquarium is one of the best in the world; sea otters",
            "often float in the kelp just off the coast.",
            "",
            "Highway 1 then follows the cliffs down to Santa Barbara,",
            "a relaxed town of white walls and red roofs between the",
            "mountains and the sea. Los Angeles, the largest city in",
            "the state, is home to Hollywood's film studios and miles",
            "of beaches. San Diego, close to the Mexican border, is",
            "known for its zoo and for sunshine almost all year.",
            "",
            "Inland, the Sierra Nevada rises to over 4,000 metres. In",
            "Yosemite National Park, granite walls such as El Capitan",
            "tower above waterfalls, meadows and black bears. Further",
            "north, Lake Tahoe sits on the border with Nevada; its",
            "water is so clear that you can see deep below the surface.",
            "",
            "The south-east is desert country. Death Valley holds the",
            "record for the hottest air temperature ever measured,",
            "56.7 °C, and its lowest point lies 86 metres below sea",
            "level. In Joshua Tree National Park, spiky trees and",
            "giant boulders attract climbers, and the night sky is",
            "dark enough to see the Milky Way.",
            "",
            "Finally, in the far north near Oregon, Redwood National",
            "Park protects the tallest trees on the planet: coast",
            "redwoods more than 110 metres high and up to 2,000 years",
            "old.",
          ],
        },
      },
      {
        id: "s1-read", type: "true-false", withLine: true, title: "True or false? Give the line",
        intro: "Decide true or false, then give the line that proves it.",
        help: [
          "Find the place first; the proof is in the sentence about it.",
          "Numbers and names are good clues: hours, metres, Nevada, Oregon.",
          "“about two hours south by car lies Monterey” (line 9) → five hours is false.",
        ],
        items: [
          { s: "San Francisco is built on more than forty hills.", answer: true, lines: [6, 7] },
          { s: "Monterey is about five hours south of San Francisco.", answer: false, lines: [9] },
          { s: "Santa Barbara lies between the mountains and the sea.", answer: true, lines: [13, 14] },
          { s: "Lake Tahoe is on the border with Oregon.", answer: false, lines: [21] },
          { s: "The lowest point of Death Valley is below sea level.", answer: true, lines: [25, 26] },
          { s: "Coast redwoods can live for up to 2,000 years.", answer: true, lines: [31, 32] },
        ],
      },
    ],
    [
      mapTask({
        intro: "Put all ten places on the map: tap a name, then its dot.",
        help: [
          "The cities line the coast; the national parks lie inland.",
          "Work from north to south, from Redwood down to San Diego.",
          "San Francisco is the dot at the large bay in the north.",
        ],
      }),
    ],
    [
      {
        id: "s3-zones", type: "sort", title: "Find the zones",
        intro: "Sort the places into the four zones, then colour the zones on your map.",
        groups: ZONE_NAMES,
        items: sortItems(),
        help: [
          "Each paragraph of the article is about one zone.",
          "The Sierra Nevada paragraph: Yosemite and Lake Tahoe.",
          "Santa Barbara lies “between the mountains and the sea” → the coast.",
        ],
        after: "Now colour the four zones on your map and add a key.",
      },
    ],
  ],
  doneWhen: {
    title: "Done when",
    intro: "Check your map against these three points.",
    items: [
      "All ten places are on my map, each with a dot and a name.",
      "Every zone has its own colour, and the key explains them.",
      "Every name is spelt correctly.",
    ],
  },
  canDo: {
    id: "c-trip", type: "write", min: 0, counted: false, title: "A first road trip",
    intro: "Draw a route from San Francisco to three places and explain which Becker each stop is for.",
  },
};

export default {
  unit: "california",
  id: "reading",
  week: 1,
  competence: "Reading",
  title: "Ten places, one map",
  // Arc text of the stamp that lands on a finished task
  stamp: "CALIFORNIA · WEEK 1",
  levels: { start: START, g: G, e: E },
  // The empty map for the student's own work (Example card)
  map: { places: PLACES, title: "My California map" },
  plan: UNIT3_PLAN(),
};

/** The Lernzeitplan of Unit 3 (Instructions Unit 3.md); dates still open. */
function UNIT3_PLAN() {
  return {
    title: "Unit 3 · A travel guide for the Beckers",
    rows: [
      { competence: "Reading", dates: "Woche 1", section: "reading", task: "Karte: 10 Orte beschriftet, Zonen gefärbt (Vorlage für Folie 1)" },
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
