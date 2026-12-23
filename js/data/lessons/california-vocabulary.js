/**
 * Unit 3 · Week 2 · Vocabulary — "Words for your trip".
 * The teacher's worksheets, page for page ("Instructions Unit 3/
 * Woche2_Vocabulary_LE|GKurs|EKurs.pdf"; texts and tasks as printed there):
 *
 *   Message  the Beckers at the signpost: "Where should we go next?"
 *   Example  slides 1 and 2, started: what yours will look like
 *   Step 1   worksheet 1: a word under each picture (nature + city, trip +
 *            safety: two cards, so the pictures stay big), which word is it?
 *   Step 2   worksheet 2: Bruno's travel tips (two cards of five places),
 *            which place is good for the Beckers?
 *   Step 3   worksheet 3: my travel agency, three places, five facts;
 *            worksheet 4: my route — then the route map sheet, drawn on
 *   Done     Done when (three ticks about slides 1 and 2), the PDF
 *
 * The result of the week: slide 1 (a photo of the route map with the
 * agency's name) and slide 2 (five useful facts).
 */

import { PLACES, MAP_SHEET, UNIT3_PLAN } from "./california-shared.js";

const IMG = "assets/images/unit3/week2/";
const img = (name, alt) => ({ src: `${IMG}${name}.jpg`, alt });

/* ---------- shared: the words, the pictures, the tips ---------- */

// The word box of worksheet 1 (LE has twelve of them: no ferry, rental car, waterfall, wild animal)
const WORDS = [
  ["coast", "Küste"], ["desert", "Wüste"], ["entrance fee", "Eintrittspreis"], ["ferry", "Fähre"],
  ["fog", "Nebel"], ["forest", "Wald"], ["hill", "Hügel"], ["lifeguard", "Rettungsschwimmer/in"],
  ["luggage", "Gepäck"], ["rental car", "Mietwagen"], ["route", "Strecke"], ["street art", "Straßenkunst"],
  ["sun cream", "Sonnencreme"], ["view", "Aussicht"], ["waterfall", "Wasserfall"], ["wild animal", "wildes Tier"],
];
const ALL = WORDS.map(([w]) => w);
const LE_ONLY_NOT = ["ferry", "rental car", "waterfall", "wild animal"];

// What each picture shows (without the word: it is also the PDF's label)
const PIC = {
  desert: "Bruno lies in hot sand next to a cactus",
  coast: "A man takes a photo of the sea and the rocks",
  forest: "A boy among very tall trees",
  waterfall: "A woman in front of water that falls from high rocks",
  hill: "The Beckers walk up a steep street",
  view: "Two girls look out over the city",
  "street art": "A girl in front of a big whale painted on a wall",
  ferry: "A boy waves from a big white boat",
  luggage: "A man carries a lot of bags and suitcases",
  route: "A finger on a map with a red line",
  "entrance fee": "A woman pays at the zoo, a giraffe looks over the fence",
  "rental car": "A man gets car keys at a desk",
  fog: "The Golden Gate Bridge in a grey cloud, a boy waves",
  "sun cream": "A mum puts cream on her son’s face at the beach",
  lifeguard: "A man on a tall chair watches the swimmers",
  "wild animal": "A bear walks past a car",
};
const GROUPS = [
  { name: "Nature", de: "Natur", words: ["desert", "coast", "forest", "waterfall"] },
  { name: "City", de: "Stadt", words: ["hill", "view", "street art", "ferry"] },
  { name: "Trip", de: "Reise", words: ["luggage", "route", "entrance fee", "rental car"] },
  { name: "Safety", de: "Sicherheit", words: ["fog", "sun cream", "lifeguard", "wild animal"] },
];
const ALTS = { "sun cream": ["sunscreen"], luggage: ["baggage"] };

/** One card of worksheet 1: two groups of pictures, the box of their words. */
function pictures(id, title, groups, words, extra) {
  const gs = groups.map((g) => {
    const G = GROUPS.find((x) => x.name === g);
    return {
      name: G.name, de: G.de,
      items: G.words.filter((w) => words.includes(w)).map((w) => ({ ...img(`word-${w.replace(/ /g, "-")}`, PIC[w]), word: w, alts: ALTS[w] })),
    };
  });
  const mine = gs.flatMap((g) => g.items.map((i) => i.word));
  return {
    id, type: "pictures", title,
    groups: gs,
    box: WORDS.filter(([w]) => mine.includes(w)).map(([w, de]) => ({ w, de })),
    ...extra,
  };
}

// Bruno's travel tips (worksheet 2): picture, place, drive time from San Francisco, the tip per level
const TIPS = [
  {
    id: "sf", place: "San Francisco", time: "start", ...img("tip-sf", "Bruno on the seat of a cable car"),
    start: "Every street goes up a {hill|lifeguard}.",
    g: "Every street goes up a {hill}! You can take a {ferry} to the old prison on Alcatraz.",
    e: "Every street goes up a steep {hill}. My favourite trip is the {ferry} to the old prison on Alcatraz.",
  },
  {
    id: "mo", place: "Monterey", time: "2 hours", ...img("tip-mo", "Bruno in front of an aquarium with sharks"),
    start: "This town is on the {coast|sun cream}. You can see sea otters.",
    g: "This town is on the {coast}. You can see sea otters. An otter is a {wild animal}, so don’t touch it.",
    e: "This town is right on the {coast}. Sea otters live in the bay. They look cute, but every otter is a {wild animal}, so don’t touch them.",
  },
  {
    id: "sb", place: "Santa Barbara", time: "5 hours", ...img("tip-sb", "Bruno with an ice cream on a wall by the sea"),
    start: "Go up the old tower. The {view|luggage} is great!",
    g: "Go up the old tower. It is free, and you have a great {view} over the red roofs.",
    e: "Go up the tower of the old courthouse. It is free, and the {view} over the red roofs is great.",
  },
  {
    id: "la", place: "Los Angeles", time: "6 hours", ...img("tip-la", "Bruno on a film set"),
    start: "There is a lot of {street art|fog} on the walls.",
    g: "At Venice Beach there is a lot of colourful {street art} on the walls.",
    e: "Go to Venice Beach. There are skaters, musicians and lots of colourful {street art|graffiti} on the walls.",
  },
  {
    id: "sd", place: "San Diego", time: "8 hours", ...img("tip-sd", "A pelican flies away with Bruno"),
    start: "The {entrance fee|coast} at the zoo is $78.",
    g: "The zoo is great. The {entrance fee} is $78. At the beach, swim near a {lifeguard}.",
    e: "The zoo is fantastic, but the {entrance fee} is $78 per person. At the beach, only swim near a {lifeguard}.",
  },
  {
    id: "jt", place: "Joshua Tree", time: "8 hours", ...img("tip-jt", "Bruno on a rock under the stars"),
    start: "This park is in the {desert|ocean}. It is hot and dry.",
    g: "This park is in the {desert}. It is very sunny, so you need {sun cream}.",
    e: "Welcome to the {desert}! There are funny trees, but there is almost no shade, so put on lots of {sun cream|sunscreen}.",
  },
  {
    id: "dv", place: "Death Valley", time: "8 hours", ...img("tip-dv", "Bruno in a hot car in the desert"),
    start: "It is very hot and sunny. You need {sun cream|street art}.",
    g: "It is very hot here. Take a lot of water in your {rental car}.",
    e: "This is one of the hottest places in the world. Fill up your {rental car|hire car} first and take a lot of water.",
  },
  {
    id: "yo", place: "Yosemite", time: "4 hours", ...img("tip-yo", "Bruno by a big waterfall"),
    // the LE sheet has a bear here: its tip is about the forest
    startPic: img("tip-yo-bear", "A bear with a sandwich next to a car, Bruno on the seat"),
    start: "Bears live here in the {forest|luggage}.",
    g: "Yosemite Falls is a {waterfall}. It is 739 metres high!",
    e: "You can hear Yosemite Falls before you see it. This {waterfall} is 739 metres high!",
  },
  {
    id: "lt", place: "Lake Tahoe", time: "3 ½ hours", ...img("tip-lt", "Bruno falls out of a red kayak"),
    start: "The {route|lifeguard} around the lake is 116 kilometres long.",
    g: "The {route} around the lake is 116 kilometres long. In winter you can ski. Skis are heavy {luggage}!",
    e: "The {route} around the lake is 116 kilometres long. You can swim in summer and ski in winter. Skis are heavy {luggage|baggage}!",
  },
  {
    id: "rw", place: "Redwood National Park", time: "6 hours", ...img("tip-rw", "Bruno, very small, under a giant tree"),
    start: "The trees are very tall. In the morning there is often {fog|desert}.",
    g: "This {forest} has the tallest trees in the world. In summer there is often {fog}.",
    e: "In this {forest} you can see the tallest trees in the world. In summer, cold {fog|mist} often comes in from the ocean.",
  },
];
// The drive times as numbers, for the route
const HOURS = { mo: 2, sb: 5, la: 6, sd: 8, jt: 8, dv: 8, yo: 4, lt: 3.5, rw: 6 };

/** One card of Bruno's tips: five places, the tips of this level. */
function tips(id, level, from, to, extra) {
  const rows = TIPS.slice(from, to).map((t) => {
    const pic = level === "start" && t.startPic ? t.startPic : t;
    // the sheet: "Die Zeit zeigt: So lange fährst du von San Francisco"
    const time = t.time === "start" ? "start" : `${t.time} from San Francisco`;
    return { src: pic.src, alt: pic.alt, place: t.place, time, text: t[level] };
  });
  return {
    id, type: "gaps", rows,
    title: `Bruno’s tips: ${rows[0].place} to ${rows[rows.length - 1].place.replace(" National Park", "")}`,
    ...extra,
  };
}

const NOT_SF = PLACES.filter((p) => p.id !== "sf").map(({ id, name }) => ({ id, name }));

const agency = (extra) => ({ id: "s3-agency", type: "agency", open: true, title: "My travel agency", ...extra });

const threePlaces = (extra) => ({
  id: "s3-places", type: "places", title: "Three places for the Beckers",
  places: NOT_SF, numbered: true, distinct: true, words: ALL,
  ...extra,
});

// The route: all ten names on the map, the neighbours and the ocean printed as on the sheet
const routeTask = (extra) => ({
  id: "s3-route", type: "map-pins", title: "My route",
  places: PLACES,
  fixed: [
    { text: "Oregon", x: 150, y: -12 }, { text: "Nevada", x: 380, y: 140 }, { text: "Arizona", x: 584, y: 468 },
    { text: "Pacific Ocean", x: 88, y: 430 }, ...MAP_SHEET.fixed,
  ],
  compass: MAP_SHEET.compass,
  frame: MAP_SHEET.frame,
  route: { start: "sf", stops: 3, hours: HOURS, from: "s3-places", agency: "s3-agency" },
  sheet: "Download your route map",
  ...extra,
});

const ROAD = { ...img("road", "The Beckers by their red car at a signpost. Anna asks: “Where should we go next?”"), w: 1600, h: 660 };
const BRUNO = { ...img("bruno-luggage", "Bruno sits on an old suitcase with a map: he knows California"), w: 480, h: 456 };
// The guide as eight started slides (PowerPoint), one file per level
const template = (intro) => ({
  intro, label: "Download the template",
  file: {
    sheets: {
      start: "assets/pptx/unit3/travel-guide-start.pptx",
      g: "assets/pptx/unit3/travel-guide-g.pptx",
      e: "assets/pptx/unit3/travel-guide-e.pptx",
    },
    file: "My_travel_guide.pptx", icon: "paper",
  },
});
const ROUTE_PHOTO = img("route-example", "A photo of the route map: San Francisco and Monterey circled in red, a red line from San Francisco to Monterey");

/* ======================= START (the LE sheets) ======================= */

const LE_WORDS = ALL.filter((w) => !LE_ONLY_NOT.includes(w));

const START = {
  message: [
    {
      type: "scene", title: "Where should we go next?",
      intro: "California is very big. The Beckers can’t see everything. You choose the places for them.",
      introDe: "Kalifornien ist sehr groß. Die Beckers können nicht alles sehen. Du wählst die Orte für sie aus.",
      pictures: [ROAD, BRUNO],
      phrase: "This week: your route and your travel agency.",
      phraseDe: "Diese Woche: deine Route und dein Reisebüro.",
      result: ["Slide 1: your map with the route and your agency’s name", "Slide 2: five facts about California"],
      resultDe: ["Folie 1: deine Karte mit der Route und dem Namen deines Reisebüros", "Folie 2: fünf Fakten über Kalifornien"],
    },
  ],
  example: {
    type: "slides", title: "What your slides look like",
    intro: "These slides are started. Yours get your route, your agency and five facts.",
    introDe: "Diese Folien sind angefangen. Deine bekommen deine Route, dein Reisebüro und fünf Fakten.",
    slides: [
      { kind: "map", agency: "Golden Bear Travel", photo: ROUTE_PHOTO },
      { kind: "facts", title: "Five facts about California", facts: ["Every street in San Francisco goes up a hill.", "At the beach, swim near a lifeguard."], empty: 3 },
    ],
    notes: ["Slide 1: a photo of your map", "San Francisco and three places, with the route", "Slide 2: five facts"],
    notesDe: ["Folie 1: ein Foto deiner Karte", "San Francisco und drei Orte, mit der Route", "Folie 2: fünf Fakten"],
    sheetIntro: "Your route map: / Deine Routenkarte:",
    sheet: "Download your route map",
    template: template("Your eight slides: / Deine acht Folien:"),
  },
  steps: [
    [
      pictures("s1-words-a", "Words: nature and city", ["Nature", "City"], LE_WORDS, {
        intro: "Look at the pictures. Write the right word under each picture.",
        introDe: "Schau dir die Bilder an. Schreibe das richtige Wort unter jedes Bild.",
        glosses: true, first: true,
        help: [
          "The words are in the box. The first letter of the word is under the picture.",
          "Nature: desert, coast, forest. City: hill, view, street art.",
          "Bruno in hot sand with a cactus → desert",
        ],
      }),
      pictures("s1-words-b", "Words: trip and safety", ["Trip", "Safety"], LE_WORDS, {
        intro: "Look at the pictures. Write the right word under each picture.",
        introDe: "Schau dir die Bilder an. Schreibe das richtige Wort unter jedes Bild.",
        glosses: true, first: true,
        help: [
          "The words are in the box. The first letter of the word is under the picture.",
          "Trip: luggage, route, entrance fee. Safety: fog, sun cream, lifeguard.",
          "A man with a lot of bags → luggage",
        ],
      }),
      {
        id: "s1-tick", type: "choice", title: "Which word is it?",
        intro: "Tap the right word.",
        introDe: "Tippe das richtige Wort an.",
        cols: 5,
        help: [
          "Read the sentence. Think of the pictures.",
          "Hot and dry: is that a desert or a forest?",
          "This person helps swimmers. → lifeguard",
        ],
        items: [
          { q: "It is very hot and dry here.", options: ["desert", "forest"] },
          { q: "You pay this at the zoo.", options: ["entrance fee", "view"] },
          { q: "This person helps swimmers.", options: ["lifeguard", "hill"] },
          { q: "These are your bags.", options: ["luggage", "coast"] },
          { q: "You need it in the sun.", options: ["sun cream", "fog"] },
        ],
      },
    ],
    [
      tips("s2-tips-a", "start", 0, 5, {
        intro: "Bruno knows California. Tap the right word.",
        introDe: "Bruno kennt Kalifornien. Tippe das richtige Wort an. Die Zeit zeigt: So lange fährst du von San Francisco.",
        pick: true,
        help: [
          "Read the whole sentence. Which word makes sense?",
          "Think of the pictures in Step 1.",
          "Every street goes up a hill. (A lifeguard is a person.)",
        ],
      }),
      tips("s2-tips-b", "start", 5, 10, {
        intro: "Bruno knows California. Tap the right word.",
        introDe: "Bruno kennt Kalifornien. Tippe das richtige Wort an. Die Zeit zeigt: So lange fährst du von San Francisco.",
        pick: true,
        help: [
          "Read the whole sentence. Which word makes sense?",
          "Think of the pictures in Step 1.",
          "This park is in the desert. It is hot and dry.",
        ],
      }),
      {
        id: "s2-good", type: "places", open: true, title: "Good for the Beckers",
        intro: "Which place is good for them? Choose a place.",
        introDe: "Welcher Ort passt? Wähle einen Ort.",
        places: PLACES.map(({ id, name }) => ({ id, name })),
        rows: [{ label: "Ben likes animals." }, { label: "Lena likes big cities." }, { label: "Thomas likes nature." }, { label: "Anna likes free things." }],
        help: [
          "Read Bruno’s tips again. Where are animals, big cities, nature?",
          "Animals: sea otters, a zoo, bears. Big cities: San Francisco, Los Angeles, San Diego.",
          "Ben likes animals: San Diego (the zoo).",
        ],
      },
    ],
    [
      agency({
        intro: "Give your travel agency a name. Tap the ideas or write your own name.",
        introDe: "Gib deinem Reisebüro einen Namen. Tippe die Ideen an oder schreib einen eigenen Namen.",
        fields: [{ id: "name", label: "Name", hint: "Golden Bear Travel" }],
        ideas: [["Golden", "Happy", "Sunny"], ["Bear", "Shark", "Beach"], ["Travel"]],
        ideasLabel: "Ideas / Ideen",
        after: "Draw a logo for it. Name and logo go on slide 1.",
        afterDe: "Zeichne ein Logo dazu. Name und Logo kommen auf Folie 1.",
      }),
      threePlaces({
        intro: "Choose three places for the Beckers. Write one new word for each place.",
        introDe: "Wähle drei Orte für die Beckers. Schreibe zu jedem Ort ein neues Wort.",
        head: ["Place", "New word"], input: "word",
        rows: [{ given: { place: "San Francisco", text: "hill" } }, {}, {}, {}],
        help: [
          "Look at Bruno’s tips: what is at each place?",
          "The new words are under the pictures in Step 1.",
          "Monterey: coast",
        ],
      }),
      {
        id: "s3-facts", type: "gaps", box: true, title: "Five facts about California",
        intro: "Complete the facts about California.",
        introDe: "Ergänze die Fakten über Kalifornien.",
        text: "California is {bigger} than Germany.\nSan Francisco is on the {coast}.\nDeath Valley is a hot {desert}.\nThe trees in the {forest} are very tall.\nIn summer you need {sun cream}.",
        after: "These five facts go on slide 2.",
        afterDe: "Diese fünf Fakten kommen auf Folie 2.",
        help: [
          "Tap a gap, then a word from the box.",
          "Bigger or smaller? California is very big!",
          "San Francisco is on the coast.",
        ],
      },
      routeTask({
        intro: "Tap your three places in order. Write the hours from San Francisco.",
        introDe: "Tippe deine drei Orte der Reihe nach an. Schreib die Stunden dazu.",
        // the route map says itself what to do on it (circle, draw, name)
        after: "Now draw your route on the route map. A photo of it goes on slide 1.",
        afterDe: "Jetzt zeichnest du die Route auf die Routenkarte. Ein Foto davon kommt auf Folie 1.",
        help: [
          "The hours are in Bruno’s tips, under each place.",
          "Tap a place again to take it out of your route.",
          "Monterey: 2 hours",
        ],
      }),
    ],
  ],
  doneWhen: {
    title: "Done when",
    intro: "Look at your slides. Tick what is true.",
    introDe: "Schau dir deine Folien an. Hake ab, was stimmt.",
    items: [
      "Slide 1: a photo of my map with San Francisco, three places and the route.",
      "Slide 1: the name of my travel agency and my logo.",
      "Slide 2: my five facts about California.",
    ],
    itemsDe: [
      "Folie 1: ein Foto meiner Karte mit San Francisco, drei Orten und der Route.",
      "Folie 1: der Name meines Reisebüros und mein Logo.",
      "Folie 2: meine fünf Fakten über Kalifornien.",
    ],
  },
};

/* ======================= G-KURS ======================= */

const G = {
  message: [
    {
      type: "scene", title: "Where should we go next?",
      intro: "California is bigger than Germany. In 14 days the Beckers can’t see it all, so you choose the places.",
      introDe: "Kalifornien ist größer als Deutschland. In 14 Tagen sehen die Beckers nicht alles, also wählst du die Orte aus.",
      pictures: [ROAD, BRUNO],
      phrase: "This week: your route and your travel agency.",
      result: ["Slide 1: your map with San Francisco, three places, the route and your agency’s name", "Slide 2: five useful facts about California"],
    },
  ],
  example: {
    type: "slides", title: "What your slides look like",
    intro: "These slides are started. Yours get your route, your agency and five useful facts.",
    slides: [
      { kind: "map", agency: "Golden Bear Travel", slogan: "We find your best view!", photo: ROUTE_PHOTO },
      { kind: "facts", title: "Five useful facts about California", facts: ["Every street in San Francisco goes up a hill.", "At the beach, swim near a lifeguard."], empty: 3 },
    ],
    notes: ["Slide 1: a photo of your map with San Francisco, three places and the route", "Your agency’s name, slogan and logo", "Slide 2: five useful facts with new words"],
    sheetIntro: "Your route map:",
    sheet: "Download your route map",
    template: template("Your eight slides:"),
  },
  steps: [
    [
      pictures("s1-words-a", "Words: nature and city", ["Nature", "City"], ALL, {
        intro: "Look at the pictures. Write the right word under each picture.",
        introDe: "Schau dir die Bilder an. Schreibe das richtige Wort unter jedes Bild.",
        glosses: true,
        help: [
          "All the words are in the box above the pictures.",
          "Each group has its own words: nature words, city words.",
          "Bruno in hot sand with a cactus → desert",
        ],
      }),
      pictures("s1-words-b", "Words: trip and safety", ["Trip", "Safety"], ALL, {
        intro: "Look at the pictures. Write the right word under each picture.",
        introDe: "Schau dir die Bilder an. Schreibe das richtige Wort unter jedes Bild.",
        glosses: true,
        help: [
          "All the words are in the box above the pictures.",
          "Trip words help you travel, safety words keep you safe.",
          "A man with a lot of bags → luggage",
        ],
      }),
      {
        id: "s1-which", type: "find", title: "Which word is it?",
        intro: "Write the word.",
        introDe: "Welches Wort ist gemeint? Schreib es hin.",
        ask: "the word",
        help: [
          "All the answers are words from the pictures.",
          "Read the sentence and think of the pictures: hot and dry → which picture?",
          "It is very hot and dry here. → desert",
        ],
        rows: [
          { label: "It is very hot and dry here.", keys: ["desert"] },
          { label: "You pay this at the zoo.", keys: ["entrance fee"] },
          { label: "This person helps swimmers.", keys: ["lifeguard"] },
          { label: "These are your bags and suitcases.", keys: ["luggage", "baggage"] },
          { label: "It is grey, and you can’t see far.", keys: ["fog", "mist"] },
        ],
      },
    ],
    [
      tips("s2-tips-a", "g", 0, 5, {
        intro: "Bruno knows California. Complete his tips. Use each word once.",
        introDe: "Bruno kennt Kalifornien. Ergänze seine Tipps. Benutze jedes Wort einmal. Die Zeit zeigt: So lange fährst du von San Francisco.",
        box: true,
        help: [
          "Tap a gap, then a word. Tap a full gap to take the word out again.",
          "Every word fits only one gap. Start with the words you are sure of.",
          "Every street goes up a hill!",
        ],
      }),
      tips("s2-tips-b", "g", 5, 10, {
        intro: "Bruno knows California. Complete his tips. Use each word once.",
        introDe: "Bruno kennt Kalifornien. Ergänze seine Tipps. Benutze jedes Wort einmal. Die Zeit zeigt: So lange fährst du von San Francisco.",
        box: true,
        help: [
          "Tap a gap, then a word. Tap a full gap to take the word out again.",
          "Every word fits only one gap. Start with the words you are sure of.",
          "This park is in the desert.",
        ],
      }),
      {
        id: "s2-good", type: "write", title: "Good for the Beckers",
        intro: "Which place is good for two of the Beckers? Write two sentences.",
        introDe: "Welcher Ort passt zu zwei der Beckers? Schreibe zwei Sätze.",
        minEach: 6,
        questions: [{ q: "", hint: "… is good for Ben because …" }, { q: "", hint: "… is good for … because …" }],
        help: [
          "Anna: a safe trip, not much money. Thomas: nature, photos. Lena: big cities, street art, music. Ben: animals, films, food.",
          "Find a tip for them in Bruno’s tips.",
          "Monterey is good for Ben because he can see sea otters.",
        ],
      },
    ],
    [
      agency({
        intro: "Give your travel agency a name and a slogan.",
        introDe: "Gib deinem Reisebüro einen Namen und einen Slogan.",
        fields: [{ id: "name", label: "Name", hint: "Golden Bear Travel" }, { id: "slogan", label: "Slogan", hint: "We find your best view!" }],
        after: "Draw a logo for it. Name, slogan and logo go on slide 1.",
      }),
      threePlaces({
        intro: "Choose three places for the Beckers. Why? Use new words.",
        introDe: "Wähle drei Orte für die Beckers. Warum? Benutze neue Wörter.",
        head: ["Place", "Why?"], input: "why",
        rows: [{ given: { place: "San Francisco", text: "the view and the hills" } }, {}, {}, {}],
        help: [
          "Who is it for? Think of Ben, Lena, Thomas and Anna.",
          "Every reason needs a new word: coast, view, forest, waterfall …",
          "Monterey: the coast and the sea otters",
        ],
      }),
      {
        id: "s3-facts", type: "write", title: "Five useful facts",
        intro: "Write five useful facts about California. Use at least five new words.",
        introDe: "Schreibe fünf nützliche Fakten über Kalifornien. Benutze mindestens fünf neue Wörter.",
        short: true, minEach: 4,
        track: { words: ALL, min: 5 },
        questions: [
          { q: "", hint: "California has …" },
          { q: "", hint: "In the desert it is …" },
          { q: "", hint: "You can see …" },
          { q: "", hint: "You need …" },
          { q: "", hint: "There is often …" },
        ],
        after: "These five facts go on slide 2.",
        help: [
          "Bruno’s tips are full of facts.",
          "The new words light up when you use them.",
          "In the desert it is very hot, so you need sun cream.",
        ],
      },
      routeTask({
        intro: "Tap your three places in the order of your trip. Write the hours from San Francisco.",
        introDe: "Tippe deine drei Orte in der Reihenfolge deiner Reise an. Schreib die Stunden ab San Francisco dazu.",
        after: "Now your route map: circle the places, draw the route, write your agency’s name. A photo of it goes on slide 1.",
        help: [
          "The hours are in Bruno’s tips, under each place.",
          "Tap a place again to take it out of your route.",
          "Lake Tahoe: 3 ½ hours",
        ],
      }),
    ],
  ],
  doneWhen: {
    title: "Done when",
    intro: "Check your slides. Tick what is true.",
    introDe: "Prüf deine Folien. Hake ab, was stimmt.",
    items: [
      "Slide 1: a photo of my map with San Francisco, three places and the route.",
      "Slide 1: my agency’s name, slogan and logo.",
      "Slide 2: five useful facts with at least five new words.",
    ],
  },
};

/* ======================= E-KURS ======================= */

const E = {
  message: [
    {
      type: "scene", title: "Where should we go next?",
      intro: "California is bigger than Germany, and the Beckers only have 14 days. Which places should they see? That is your decision.",
      pictures: [ROAD, BRUNO],
      phrase: "This week: your route and your travel agency.",
      result: ["Slide 1: your map with San Francisco, three places, the route and your agency’s name", "Slide 2: five useful facts about California"],
    },
  ],
  example: {
    type: "slides", title: "What your slides look like",
    intro: "Here are two slides that have been started. Yours will show your route, your agency and five useful facts.",
    slides: [
      { kind: "map", agency: "Golden Bear Travel", slogan: "We find your best view!", photo: ROUTE_PHOTO },
      { kind: "facts", title: "Five useful facts about California", facts: ["The desert is very hot in summer, so you should take a lot of water.", "Every street in San Francisco goes up a steep hill."], empty: 3 },
    ],
    notes: ["Slide 1: a photo of your map with San Francisco, three places and the route", "Your agency’s name, slogan and logo", "Slide 2: five useful facts, two of them with “so you should …”"],
    sheetIntro: "Your route map:",
    sheet: "Download your route map",
    template: template("Your eight slides:"),
  },
  steps: [
    [
      pictures("s1-words-a", "Words: nature and city", ["Nature", "City"], ALL, {
        intro: "Look at the pictures. Write the right word under each picture.",
        help: [
          "All the words are in the box above the pictures.",
          "Look at what is in the middle of the picture.",
          "Bruno in hot sand with a cactus → desert",
        ],
      }),
      pictures("s1-words-b", "Words: trip and safety", ["Trip", "Safety"], ALL, {
        intro: "Look at the pictures. Write the right word under each picture.",
        help: [
          "All the words are in the box above the pictures.",
          "Trip words help you travel; safety words keep you safe.",
          "A man with a lot of bags and suitcases → luggage",
        ],
      }),
      {
        id: "s1-which", type: "find", title: "Which word is it?",
        intro: "Write the word.",
        ask: "the word",
        help: [
          "All the answers are words from the pictures.",
          "Find the key idea: “very few plants grow”, “drive it for a few days” …",
          "You pay this before you can go into a zoo. → entrance fee",
        ],
        rows: [
          { label: "It is very hot and dry here, and very few plants grow.", keys: ["desert"] },
          { label: "You pay this before you can go into a zoo or a museum.", keys: ["entrance fee"] },
          { label: "This person watches the swimmers and helps them.", keys: ["lifeguard"] },
          { label: "You pay for it, drive it for a few days and then take it back.", keys: ["rental car", "hire car"] },
          { label: "All the suitcases and bags that you take on a trip.", keys: ["luggage", "baggage"] },
        ],
      },
      {
        id: "s1-explain", type: "write", title: "Your turn: explain a word",
        intro: "Explain one more word in English. Don’t write the word itself.",
        minEach: 6,
        questions: [{ q: "" }],
        help: [
          "Choose a word from the pictures: ferry, fog, view, waterfall …",
          "Say what it is, where you find it or what you do with it.",
          "It is a big boat that takes people and cars across the water. (ferry)",
        ],
      },
    ],
    [
      tips("s2-tips-a", "e", 0, 5, {
        intro: "Complete his tips with words from Step 1. Use each word once.",
        help: [
          "All the words are from the pictures in Step 1.",
          "Read on after the gap: “so don’t touch them” → something that can be dangerous.",
          "Every street goes up a steep hill.",
        ],
      }),
      tips("s2-tips-b", "e", 5, 10, {
        intro: "Complete his tips with words from Step 1. Use each word once.",
        help: [
          "All the words are from the pictures in Step 1.",
          "Read the whole tip: “almost no shade” → what do you need?",
          "Welcome to the desert!",
        ],
      }),
      {
        id: "s2-good", type: "write", title: "The best place for them",
        intro: "Choose two of the Beckers. Which place is best for them? Give a reason.",
        minEach: 10,
        questions: [{ q: "" }, { q: "" }],
        help: [
          "What does each Becker want? Anna: safety and money. Thomas: nature and photos. Lena: city life, street art, music, no long drives. Ben: animals, films, adventures, food.",
          "Use one of Bruno’s tips and say why it fits.",
          "Santa Barbara is best for Anna because the tower is free and the view over the red roofs is great.",
        ],
      },
    ],
    [
      agency({
        intro: "Give your travel agency a name and a slogan.",
        fields: [{ id: "name", label: "Name", hint: "Golden Bear Travel" }, { id: "slogan", label: "Slogan", hint: "We find your best view!" }],
        after: "Draw a logo for it. Name, slogan and logo go on slide 1.",
      }),
      threePlaces({
        intro: "Choose three places for the Beckers. Give a reason for each place. Use a new word in every reason.",
        head: ["Place", "Why?"], input: "why",
        rows: [{ given: { place: "San Francisco", text: "the view of the bridge and the steep hills" } }, {}, {}, {}],
        help: [
          "Choose places that are good for different Beckers.",
          "Every reason needs one of the new words: coast, view, wild animal …",
          "Monterey: the coast is beautiful, and Ben can watch the sea otters",
        ],
      }),
      {
        id: "s3-facts", type: "write", title: "Five useful facts",
        intro: "Write five useful facts about California for the Beckers. Use at least six new words. Add “so you should …” to two facts.",
        short: true, minEach: 5,
        track: { words: ALL, min: 6 },
        phrase: { text: "so you should", min: 2 },
        questions: [{ q: "" }, { q: "" }, { q: "" }, { q: "" }, { q: "" }],
        after: "These five facts go on slide 2.",
        help: [
          "Bruno’s tips are full of facts, but use your own words.",
          "The new words light up when you use them; “so you should …” is counted too.",
          "The desert is very hot in summer, so you should take a lot of water.",
        ],
      },
      routeTask({
        intro: "Tap your three places in the order of your trip and add the driving time from San Francisco.",
        after: "Now your route map: circle the places, draw the route, write your agency’s name. A photo of it goes on slide 1.",
        help: [
          "Bruno’s tips give the driving time from San Francisco for each place.",
          "Tap a place again to take it out; the numbers show the order.",
          "Lake Tahoe: 3 ½ hours (3.5)",
        ],
      }),
    ],
  ],
  doneWhen: {
    title: "Done when",
    intro: "Check your slides against these three points.",
    items: [
      "Slide 1 shows a photo of my map with San Francisco, three places and the route.",
      "Slide 1 has my agency’s name, slogan and logo.",
      "Slide 2 has five useful facts with at least six new words and two “so you should …” tips.",
    ],
  },
};

export default {
  unit: "california",
  id: "vocabulary",
  week: 2,
  competence: "Vocabulary",
  title: "Words for your trip",
  stamp: "CALIFORNIA · WEEK 2",
  levels: { start: START, g: G, e: E },
  // The route map: the teacher's map page for each level (worksheet 4)
  map: {
    sheets: {
      start: "assets/pdf/unit3/week2-route-start.pdf",
      g: "assets/pdf/unit3/week2-route-g.pdf",
      e: "assets/pdf/unit3/week2-route-e.pdf",
    },
    file: "My_route_California.pdf",
  },
  plan: UNIT3_PLAN(),
};
