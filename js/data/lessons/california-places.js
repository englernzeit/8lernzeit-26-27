/**
 * Unit 3 (California): the teacher's place cards, "Nine places in
 * California" (Woche5_Passive_*.pdf, pages 4 and 5; "Keep them until week
 * 7"). Weeks 5, 6 and 7 each take one place of the learner's route.
 *
 * Per level, as printed:
 *   Start: tips as short sentences, one safety tip, the fact with its gap
 *          ("… was ____ in 1984. (opened)")
 *   G:     tips as notes with a word help line, two safety tips, the fact
 *          as notes ("The Monterey Bay Aquarium / open / in 1984")
 *   E:     the same tips, no word help, two facts as notes
 *
 * fact.text is the task built from the card: {gaps} as in the gaps widget.
 */

const IMG = "assets/images/unit3/week5/";

// Drive time from San Francisco, and how it may be typed (3 ½ = 3.5 = 3,5)
const HOURS = {
  mo: ["2"], sb: ["5"], la: ["6"], sd: ["8"], jt: ["8"], dv: ["8"], yo: ["4"],
  lt: ["3 ½", "3½", "3.5", "3,5", "3 1/2", "three and a half"], rw: ["6"],
};

const BASE = [
  { id: "mo", name: "Monterey" },
  { id: "sb", name: "Santa Barbara" },
  { id: "la", name: "Los Angeles" },
  { id: "sd", name: "San Diego" },
  { id: "jt", name: "Joshua Tree" },
  { id: "dv", name: "Death Valley" },
  { id: "yo", name: "Yosemite" },
  { id: "lt", name: "Lake Tahoe" },
  { id: "rw", name: "Redwood National Park" },
].map((p) => ({ ...p, src: `${IMG}place-${p.id}.jpg`, hours: HOURS[p.id] }));

const ALT = {
  mo: "Bruno at the big window of an aquarium, sharks behind the glass",
  sb: "Bruno with an ice cream on a wall, red roofs and the sea behind him",
  la: "Bruno in a box at a film studio, a camera next to him",
  sd: "A pelican flies away with Bruno over a harbour",
  jt: "Bruno in the desert at night, a Joshua tree and stars",
  dv: "Bruno on the dashboard of a car, the desert outside",
  yo: "Bruno in front of a big waterfall",
  lt: "A girl in a red kayak finds Bruno in a lake",
  rw: "Bruno sits in the hollow of a giant tree",
};

/* ---------------- Start (the LE cards) ---------------- */
const START = {
  mo: {
    tips: ["Walk along the coast. Free!", "Take photos of sea otters.", "Go to the shops on Cannery Row.", "Visit the aquarium."],
    safe: ["Don’t climb on wet rocks."],
    fact: { line: "The Monterey Bay Aquarium was ____ in 1984. (opened)", text: "The Monterey Bay Aquarium was {opened} in 1984." },
  },
  sb: {
    tips: ["Visit the Old Mission.", "Take photos of the red roofs.", "Go to a café in the Funk Zone.", "Eat ice cream on the pier."],
    safe: ["Use sun cream."],
    fact: { line: "The Old Mission was ____ in 1786. (started)", text: "The Old Mission was {started} in 1786." },
  },
  la: {
    tips: ["See the city from Griffith Observatory. Free!", "Take photos of the Hollywood Sign.", "See street art at Venice Beach.", "Eat tacos. Visit a film studio."],
    safe: ["Swim near a lifeguard."],
    fact: { line: "The Hollywood Sign was ____ in 1923. (built)", text: "The Hollywood Sign was {built} in 1923." },
  },
  sd: {
    tips: ["Walk in Balboa Park. Free!", "Take photos of seals.", "See wall paintings in Chicano Park.", "Visit the zoo. Eat fish tacos."],
    safe: ["Swim near a lifeguard."],
    fact: { line: "The San Diego Zoo was ____ in 1916. (started)", text: "The San Diego Zoo was {started} in 1916." },
  },
  jt: {
    tips: ["Go for a short walk.", "Take photos of the stars.", "See art in the small town.", "Climb on the rocks. Have a picnic."],
    safe: ["Take a lot of water."],
    fact: { line: "Joshua Tree was ____ a national park in 1994. (made)", text: "Joshua Tree was {made} a national park in 1994." },
  },
  dv: {
    tips: ["One ticket for the car is good for 7 days.", "Take photos in the morning.", "Look at the stars.", "See places from Star Wars."],
    safe: ["Take a lot of water."],
    fact: { line: "Death Valley was ____ a national park in 1994. (made)", text: "Death Valley was {made} a national park in 1994." },
  },
  yo: {
    tips: ["Take the free bus.", "Take photos at Tunnel View.", "Ride a bike to the waterfalls.", "Look for bears. Eat pizza."],
    safe: ["Don’t leave food in the car."],
    fact: { line: "Yosemite was ____ a national park in 1890. (made)", text: "Yosemite was {made} a national park in 1890." },
  },
  lt: {
    tips: ["Go to a quiet beach.", "Take photos of Emerald Bay.", "Listen to music in a café.", "Go on a kayak tour."],
    safe: ["Wear a life jacket."],
    fact: { line: "The Winter Olympics were ____ near Lake Tahoe in 1960. (held)", text: "The Winter Olympics were {held} near Lake Tahoe in 1960." },
  },
  rw: {
    tips: ["Go into the park. Free!", "Take photos of the tall trees.", "Take funny pictures with a tree.", "Look for elk (Hirsche)."],
    safe: ["Stay on the paths."],
    fact: { line: "Redwood National Park was ____ in 1968. (created)", text: "Redwood National Park was {created} in 1968." },
  },
};

/* ---------------- G and E (the same tips; G has word help, E two facts) ---------------- */
const TIPS = {
  mo: ["a quiet walk along the coast: free", "photos of sea otters in the bay", "shops and cafés on Cannery Row", "the aquarium, soup in a bowl made of bread"],
  sb: ["the Old Mission, a church from Spanish times", "photos of the red roofs from the courthouse tower", "art and cafés in the Funk Zone", "ice cream on the old pier, Stearns Wharf"],
  la: ["Griffith Observatory: free, with a great view", "photos of the Hollywood Sign", "street art, music and skaters at Venice Beach", "Universal Studios, tacos from a food truck"],
  sd: ["the gardens of Balboa Park: free to walk around", "photos of seals and rocks in La Jolla", "the big wall paintings in Chicano Park", "San Diego Zoo, fish tacos"],
  jt: ["short, easy walks", "photos of the Milky Way", "art, music and cafés in the small town near the park", "climbing around Skull Rock, a picnic"],
  dv: ["one ticket for the whole car, good for 7 days", "sunrise photos at Zabriskie Point", "thousands of stars and her music at night", "places from the first Star Wars film"],
  yo: ["free buses in the valley, easy walks", "the famous photo at Tunnel View", "a bike ride to the waterfalls, great pictures for her friends", "maybe a bear, pizza in Curry Village"],
  lt: ["quiet beaches and clean air", "photos of Emerald Bay", "cafés and music in South Lake Tahoe", "a kayak tour, a big burger after it"],
  rw: ["no ticket for the national park", "photos of giant trees in the fog", "funny pictures: how small are you next to a tree?", "wild elk, Fern Canyon from the film The Lost World: Jurassic Park"],
};
const WORDS = {
  mo: "bay = Bucht · whale = Wal · wave = Welle",
  sb: "roof = Dach · courthouse = Gerichtsgebäude · church = Kirche",
  la: "huge = riesig · view = Aussicht · lifeguard = Rettungsschwimmer/in",
  sd: "current = Strömung · seal = Robbe · wall painting = Wandbild",
  jt: "strange = seltsam · rock = Felsen · sky = Himmel",
  dv: "desert = Wüste · sunrise = Sonnenaufgang · to hike = wandern",
  yo: "valley = Tal · from abroad = aus dem Ausland · locker = Schließfach",
  lt: "lake = See · life jacket = Schwimmweste · to paddle = paddeln",
  rw: "forest = Wald · elk = Wapitihirsch · path = Weg",
};
const SAFE = {
  mo: ["Stay about 45 metres away from seals and sea lions.", "Never turn your back on the ocean. Big waves come fast."],
  sb: ["Swim near a lifeguard.", "Use sun cream and wear a hat."],
  la: ["Swim near a lifeguard.", "Leave nothing in the car."],
  sd: ["Swim near a lifeguard.", "Strong current? Stay calm and swim parallel to the beach."],
  jt: ["Take at least 4 litres of water per person and day.", "There is almost no phone signal. Download a map first."],
  dv: ["Summer days can reach 54 °C. Go in winter or spring.", "Drink at least 4 litres of water a day."],
  yo: ["No food in the car at night. Put it in a metal food locker.", "Stay at least 45 metres away from bears."],
  lt: ["The water is very cold, in summer too.", "Always wear a life jacket on the water."],
  rw: ["Stay at least 23 metres away from elk.", "Never turn your back on the ocean. Big waves come fast."],
};
// G: one fact; the task gives was/were and the 3rd form a gap each
const G_FACT = {
  mo: ["The Monterey Bay Aquarium / open / in 1984", "The Monterey Bay Aquarium {was} {opened} in 1984."],
  sb: ["The Old Mission / start / in 1786", "The Old Mission {was} {started} in 1786."],
  la: ["The Hollywood Sign / build / in 1923", "The Hollywood Sign {was} {built} in 1923."],
  sd: ["The San Diego Zoo / start / in 1916", "The San Diego Zoo {was} {started} in 1916."],
  jt: ["Joshua Tree / make / a national park in 1994", "Joshua Tree {was} {made} a national park in 1994."],
  dv: ["Death Valley / make / a national park in 1994", "Death Valley {was} {made} a national park in 1994."],
  yo: ["Yosemite / make / a national park in 1890", "Yosemite {was} {made} a national park in 1890."],
  lt: ["The Winter Olympics / hold / near Lake Tahoe in 1960", "The Winter Olympics {were} {held} near Lake Tahoe in 1960."],
  rw: ["Redwood National Park / create / in 1968", "Redwood National Park {was} {created} in 1968."],
};
// E: two facts; the whole sentence is typed
const E_FACTS = {
  mo: [["The Monterey Bay Aquarium / open / in 1984", "The Monterey Bay Aquarium was opened in 1984."],
    ["Fish / put / into cans here until 1973", "Fish were put into cans here until 1973."]],
  sb: [["The Old Mission / start / in 1786", "The Old Mission was started in 1786."],
    ["Many houses / destroy / by an earthquake in 1925", "Many houses were destroyed by an earthquake in 1925."]],
  la: [["The Hollywood Sign / build / in 1923", "The Hollywood Sign was built in 1923."],
    ["The last four letters of “Hollywoodland” / remove / in 1949", "The last four letters of Hollywoodland were removed in 1949."]],
  sd: [["The San Diego Zoo / start / in 1916", "The San Diego Zoo was started in 1916."],
    ["The Coronado Bridge / open / in 1969", "The Coronado Bridge was opened in 1969."]],
  jt: [["Joshua Tree / make / a national park in 1994", "Joshua Tree was made a national park in 1994."],
    ["The desert / protect / in 1936", "The desert was protected in 1936."]],
  dv: [["Death Valley / make / a national park in 1994", "Death Valley was made a national park in 1994."],
    ["Scenes from Star Wars / film / in Death Valley", "Scenes from Star Wars were filmed in Death Valley."]],
  yo: [["Yosemite / make / a national park in 1890", "Yosemite was made a national park in 1890."],
    ["Yosemite Valley / protect / in 1864", "Yosemite Valley was protected in 1864."]],
  lt: [["The Winter Olympics / hold / near Lake Tahoe in 1960", "The Winter Olympics were held near Lake Tahoe in 1960."],
    ["Vikingsholm, a castle by the lake, / build / in 1929", "Vikingsholm, a castle by the lake, was built in 1929.|Vikingsholm was built in 1929."]],
  rw: [["Redwood National Park / create / in 1968", "Redwood National Park was created in 1968."],
    ["Scenes from a Jurassic Park film / film / at Fern Canyon", "Scenes from a Jurassic Park film were filmed at Fern Canyon."]],
};

const card = (p, extra) => ({ ...p, alt: ALT[p.id], ...extra });

/** The nine cards of a level: { id, name, src, alt, hours, tips[4], words?, safe[], fact(s) } */
export const PLACE_CARDS = {
  start: BASE.map((p) => card(p, { tips: START[p.id].tips, safe: START[p.id].safe, facts: [START[p.id].fact] })),
  g: BASE.map((p) => card(p, {
    tips: TIPS[p.id], words: WORDS[p.id], safe: SAFE[p.id],
    facts: [{ line: G_FACT[p.id][0], text: G_FACT[p.id][1] }],
  })),
  e: BASE.map((p) => card(p, {
    tips: TIPS[p.id], safe: SAFE[p.id],
    facts: E_FACTS[p.id].map(([line, sentence]) => ({ line, text: `{${sentence}}` })),
  })),
};

/** Where the route of week 2 is saved: the stops in order after San Francisco. */
export const ROUTE = { section: "vocabulary", id: "s3-route", places: { section: "vocabulary", id: "s3-places" } };

// The Beckers' faces, the same as in week 1
export const FACES = Object.fromEntries(["Anna", "Thomas", "Lena", "Ben"].map((n) => [n, `assets/images/unit3/week1/${n.toLowerCase()}.jpg`]));

/** The sheet to download: the teacher's place cards for each level (pages 4 and 5). */
export const PLACE_SHEET = {
  sheets: {
    start: "assets/pdf/unit3/week5-places-start.pdf",
    g: "assets/pdf/unit3/week5-places-g.pdf",
    e: "assets/pdf/unit3/week5-places-e.pdf",
  },
  file: "Place_cards_California.pdf",
  icon: "paper",
};

/** The nine place cards as a card of the week; `from` = the week's place task. */
export const placeCards = (level, extra) => ({
  id: "s3-cards", type: "placecards", title: "Nine places in California", toolName: "place card",
  cards: PLACE_CARDS[level], faces: FACES, from: "s3-place",
  ...extra,
});

/**
 * Worksheet 3, task 2 (weeks 5 and 6): one tip for each Becker and a safety
 * tip, from the place card. Start and G get the first words, E reasons.
 */
export function beckerTips(level, extra) {
  const who = Object.keys(FACES);
  const hints = level === "e"
    ? who.map((n) => `${n}, you …`)
    : who.map((n) => `${n}, you can …`);
  const safety = { start: "Safety: You should …", g: "Safety: You should … / You shouldn’t …", e: "Safety: You should … / You shouldn’t …" }[level];
  const help = {
    start: [
      "Look at the place card (“Show the place card”). There is a tip for each Becker.",
      "Put the tip after “you can”: Anna, you can walk … / Safety: You should use …",
      "Monterey: Anna, you can walk along the coast. Ben, you can visit the aquarium. You shouldn’t climb on wet rocks.",
    ],
    g: [
      "Look at the place card (“Show the place card”). The notes are tips for each Becker.",
      "Make sentences from the notes. You need a verb: walk, visit, see, take photos of, eat …",
      "Monterey: Anna, you can go for a quiet walk along the coast. Thomas, you can take photos of sea otters. You should stay away from the seals.",
    ],
    e: [
      "Look at the place card (“Show the place card”). The notes are tips for each Becker.",
      "Make sentences from the notes. Then give a reason for two of them: … because it is free. / … because you love music.",
      "Monterey: Anna, you can go for a walk along the coast because it is free. You should never turn your back on the ocean because big waves come fast.",
    ],
  }[level];
  return {
    id: "s3-tips", type: "write", title: "Tips for the Beckers", showText: "s3-cards",
    short: true, minEach: 5,
    ...(level === "e" ? { phrase: { text: "because", min: 2 } } : {}),
    questions: [
      ...who.map((n, i) => ({ q: "", hint: hints[i], src: FACES[n] })),
      { q: "", hint: safety },
    ],
    help,
    ...extra,
  };
}

/** The guide so far: the places on slides 4, 5 and 6 (weeks 5 to 7), else the route of week 2. */
export const guide = (level) => ({
  cards: PLACE_CARDS[level],
  route: ROUTE,
  slides: [
    { slide: 4, section: "grammar", id: "s3-place" },
    { slide: 5, section: "listening", id: "s3-place" },
    { slide: 6, section: "writing", id: "s3-place" },
  ],
});

/** The eight talk cards (Woche8_Speaking_*.pdf, page 4), with their first sentence. */
export const TALK_HEADS = [
  { no: 1, title: "My route", start: "“Welcome to …! This is your route.”" },
  { no: 2, title: "California facts", start: "“Did you know? California …”" },
  { no: 3, title: "San Francisco", start: "“Our first stop is San Francisco.”" },
  { no: 4, title: "Place 2", start: "“After that, we go to …”" },
  { no: 5, title: "Place 3", start: "“Our next stop is …”" },
  { no: 6, title: "Place 4", start: "“And now my best tip: …”" },
  { no: 7, title: "Budget", start: "“Let’s look at the budget.”" },
  { no: 8, title: "Your bag", start: "“Do you have any questions?”" },
];
