/**
 * Unit 3 · Week 1 · Reading — "The shark who saw California".
 * The teacher's worksheets, page for page ("Instructions Unit 3/
 * Woche1_Reading_LE|GKurs|EKurs.pdf"; texts and tasks as printed there):
 *
 *   Message  worksheet 1: the comic, the four Beckers, your job
 *   Example  a map that is started: what yours will look like
 *   Step 1   worksheet 2: the story of Bruno + worksheet 3, task 1
 *   Step 2   worksheet 3, tasks 2–4
 *   Step 3   worksheet 4: my map of California (names, ocean, states),
 *            then the student's own map sheet: write the names, colour it
 *   Done     Done when (three ticks), what is still open, the PDF
 *
 * The result of the week is the student's own map: the teacher's map page
 * for the level (assets/pdf/unit3/week1-map-*.pdf), the template for slide 1.
 */

const IMG = "assets/images/unit3/week1/";
const img = (name, alt) => ({ src: `${IMG}${name}.jpg`, alt });

/* ---------- shared: the pictures, the places, the map ---------- */

// The six panels of the comic; the bubbles (in the pictures) differ per level
const COMIC_SCENES = [
  "At home in Germany, Lena on the sofa, Ben with burgers",
  "Thomas at the laptop, Anna with the money book",
  "The four Beckers cheer",
  "The Beckers in San Francisco with a map",
  "The Beckers walk to the California Travel Agency",
  "The Beckers at the travel agency",
];
const BUBBLES = {
  start: [
    "I want sun! — I want burgers!",
    "Kalifornien! — We have $6,000.",
    "California! — Let’s go!",
    "It is so big! — Where do we go?",
    "Look! A travel agency!",
    "Hello! Can you help us? — We need a travel guide!",
  ],
  g: [
    "Rain again! I want sun and a big city. — And I want bears and burgers!",
    "Kalifornien! Fantastisch! — We have $6,000 for 14 days.",
    "Let’s go to California! — OK, let’s go!",
    "California is so big! Where do we start? — I don’t like long drives!",
    "Look! A travel agency!",
    "Hello! We are the Beckers. Can you help us? — Please make a travel guide for us!",
  ],
  e: [
    "Rain again! I need sun, music and a really big city. — And I need sharks, bears and burgers!",
    "Kalifornien! Fantastisch! — We have $6,000 for 14 days. Is that enough for four people?",
    "Who wants to go to California? — All right, let’s do it!",
    "California is bigger than Germany! Where should we start? — I’m not going to sit in a car all day!",
    "Look over there! They can plan our trip!",
    "Hello, we are the Beckers. We don’t know California at all. Can you help us? — Please make a travel guide for us. And don’t forget the food!",
  ],
};
const comic = (level, extra) => ({
  title: "Meet the Beckers",
  panels: COMIC_SCENES.map((scene, i) => img(`comic-${level}-${i + 1}`, `${scene}: “${BUBBLES[level][i]}”`)),
  ...extra,
});

const PORTRAIT = { Anna: img("anna", ""), Thomas: img("thomas", ""), Lena: img("lena", ""), Ben: img("ben", "") };
const becker = (name, age, role, says) => ({ name, age, role, says, img: PORTRAIT[name].src });

const job = (extra) => ({
  title: "Your job",
  agent: img("agent", "A travel agent at his desk in San Francisco, with a globe, maps and photos"),
  note: img("job", "Your job: You are a travel agent in San Francisco. Make a travel guide for the Beckers!"),
  phrase: "You make a travel guide for the Beckers. In week 9, you present it to them.",
  ...extra,
});

// The story: three pictures before the messages, one for each message, the parcel at the end
const PICTURES = [
  img("story-1", "Ben gives Bruno to his aunt Julia"),
  img("story-2", "Julia on a cable car in San Francisco; Bruno is left on the seat"),
  img("story-3", "Ben sits on his bed, sad"),
];
const MSG_PICS = [
  img("msg-1", "Bruno in front of a big aquarium with sharks"),
  img("msg-2", "Bruno on a film set"),
  img("msg-3", "A pelican flies away with Bruno"),
  img("msg-4", "Bruno on a rock under the stars in the desert"),
  img("msg-5", "Bruno in a hot car in the desert"),
  img("msg-6", "A black bear with a sandwich next to a car, Bruno on the seat"),
  img("msg-7", "Bruno falls out of a red kayak on a lake"),
  img("msg-8", "Bruno very small under a giant tree"),
];
const PARCEL = img("parcel", "Ben opens the front door and finds a parcel");
const messages = (texts) => texts.map((text, i) => ({ ...MSG_PICS[i], text }));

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
  { id: "jt", name: "Joshua Tree", lon: -115.9, lat: 33.87, side: "r" },
  { id: "sd", name: "San Diego", lon: -117.16, lat: 32.72, side: "r" },
];

// As on the teacher's map sheet: the ocean and the three neighbour states
// get a name, MEXICO is printed, N/E/S/W in a corner (map units).
const MAP_SHEET = {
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

// The colours of the sheet: coast blue, mountains brown, desert yellow, forest green.
// Shapes are drawn generously and clipped to California.
const ZONES = {
  coast: [[-125.5, 39.2], [-123.2, 39.2], [-122, 38.2], [-121.2, 36.8], [-120, 35], [-118.9, 34.6], [-117.9, 34.2], [-116.9, 33.2], [-116.9, 32.3], [-118, 31.5], [-125.5, 31.5]],
  forest: [[-125.5, 42.6], [-123, 42.6], [-123, 40.6], [-123.6, 39.6], [-125.5, 39.4]],
};
const KEY = [
  { name: "coast", tone: 0 },
  { name: "forest", tone: 3 },
  { name: "mountains", tone: 1 },
  { name: "desert", tone: 2 },
];

const mapTask = (extra) => ({
  id: "s3-map", type: "map-pins", title: "My map of California",
  ...MAP_SHEET,
  sheet: "Download your map",
  ...extra,
});

const example = (extra) => ({
  type: "map-pins", example: true,
  ...MAP_SHEET,
  given: ["sf", "la"],
  named: ["pac"],
  zones: [{ name: "coast", shape: ZONES.coast, tone: 0 }, { name: "forest", shape: ZONES.forest, tone: 3 }],
  key: KEY,
  ...extra,
});

/* ======================= START (the LE sheets) ======================= */

const START = {
  message: {
    comic: comic("start", {
      intro: "Read the comic. Tap a picture to see it large.",
      introDe: "Lies den Comic. Tippe auf ein Bild, dann wird es groß.",
    }),
    family: {
      title: "The four Beckers",
      intro: "Read what the four Beckers want.",
      introDe: "Lies, was sich die vier Beckers wünschen.",
      people: [
        becker("Anna", 43, "mum", "I want a safe trip."),
        becker("Thomas", 45, "dad", "Natur und Fotos!"),
        becker("Lena", 15, "", "I want music and a big city."),
        becker("Ben", 12, "", "I want animals and burgers!"),
      ],
    },
    job: job({
      intro: "You are a travel agent in San Francisco. Make a travel guide for the Beckers!",
      introDe: "Du arbeitest in einem Reisebüro in San Francisco. Mach einen Reiseführer für die Beckers!",
      phraseDe: "Du machst einen Reiseführer für die Beckers. In Woche 9 stellst du ihn ihnen vor.",
    }),
  },
  example: example({
    title: "What your map looks like",
    intro: "This map is started. Your map gets all ten places, the ocean, three states and four colours.",
    introDe: "Diese Karte ist angefangen. Deine Karte bekommt alle zehn Orte, den Ozean, drei Staaten und vier Farben.",
    notes: ["A name at every dot", "The ocean and the three states", "Four colours: blue, green, brown, yellow"],
    notesDe: ["Ein Name an jedem Punkt", "Der Ozean und die drei Staaten", "Vier Farben: blau, grün, braun, gelb"],
  }),
  steps: [
    [
      {
        type: "story", title: "The shark who saw California",
        intro: "Read the story. Tap a dotted word for help.",
        introDe: "Lies die Geschichte. Tippe auf ein gepunktetes Wort, wenn du Hilfe brauchst.",
        story: {
          title: "The shark who saw California",
          intro: [
            "Ben has a small [toy shark|Spielzeughai]. His name is Bruno. Last summer, Ben’s aunt Julia was in **San Francisco**, a city on the coast. Bruno was in her bag. She took a cable car. Then Bruno was [gone|weg]! But there was a phone number on Bruno. Soon Ben got messages.",
          ],
          pictures: PICTURES,
          messages: messages([
            "Hi Ben! I have your shark. We are in **Monterey**. It is south of San Francisco, on the Pacific Ocean. Bruno likes the aquarium!",
            "Bruno had ice cream in **Santa Barbara**, a small town on the coast. Now we are in **Los Angeles**. It is a very big city. Bruno is in a film!",
            "Hello from the zoo in **San Diego**, near Mexico! A big [bird|Vogel] took Bruno. Now he smells!",
            "I’m Rosa from Arizona, the state next to California. We are in **Joshua Tree**. It is in the desert, east of Los Angeles. We look at the stars.",
            "We are in **Death Valley** now. It is near Nevada. It is very hot: 49 degrees! Bruno’s nose is [soft|weich].",
            "Bruno is in **Yosemite**, in the mountains. A bear took my sandwich! It did not take Bruno.",
            "We are at **Lake Tahoe**. It is north of Yosemite, near Nevada. Bruno [fell|fiel] into the cold water!",
            "Now we are in **Redwood National Park**. It is in the far north, near Oregon. The trees are very tall. Bruno is very small.",
          ]),
          end: [
            "One month later, Ben opened the door. There was a [parcel|Paket]! It was from a travel agency in San Francisco. Bruno was in it! There was a card, too: “When are you coming?” Ben ran into the kitchen. “Mum! Dad! Lena! Let’s go to California!”",
          ],
          endPicture: PARCEL,
          wordHelp: [["toy shark", "Spielzeughai"], ["gone", "weg"], ["bird", "Vogel"], ["soft", "weich"], ["to fall, fell", "fallen"], ["parcel", "Paket"]],
        },
      },
      {
        id: "s1-tick", type: "choice", title: "What happened to Bruno?",
        intro: "Tap the right answer.",
        introDe: "Tippe die richtige Antwort an.",
        showText: true, cols: 3,
        help: [
          "Find the word in the story first: cable car, San Diego, Death Valley …",
          "The answer is in the same message.",
          "“Hello from the zoo in San Diego” → In San Diego, Bruno was at the zoo.",
        ],
        items: [
          { q: "Bruno is a …", options: ["toy shark", "dog", "bear"] },
          { q: "Aunt Julia was on a …", options: ["cable car", "ship", "bus"] },
          { q: "In San Diego, Bruno was at the …", options: ["zoo", "beach", "hotel"] },
          { q: "In Death Valley it was very …", options: ["hot", "cold", "dark"] },
          { q: "The bear took a …", options: ["sandwich", "shark", "bag"] },
          { q: "The parcel was from a …", options: ["travel agency", "school", "zoo"] },
        ],
      },
    ],
    [
      {
        id: "s2-found", type: "match", title: "What did Bruno find there?",
        intro: "What did Bruno see or find there? Tap a place, then the right thing.",
        introDe: "Was gab es dort? Tippe einen Ort an, dann das Passende.",
        heads: ["Place", "Bruno saw or found …"],
        showText: true,
        help: [
          "Find the place in the story. Read the message about it.",
          "Message 1 is Monterey, message 4 is Joshua Tree, message 8 is Redwood.",
          "“We are in Joshua Tree … We look at the stars.” → Joshua Tree: a lot of stars",
        ],
        pairs: [
          ["Monterey", "a big aquarium"],
          ["Los Angeles", "a film"],
          ["Joshua Tree", "a lot of stars"],
          ["Lake Tahoe", "cold water"],
          ["Redwood National Park", "very tall trees"],
          ["Yosemite", "a bear"],
        ],
      },
      {
        id: "s2-where", type: "choice", title: "Where is it?",
        intro: "Tap the right answer. It helps you with your map.",
        introDe: "Tippe die richtige Antwort an. Das hilft dir bei der Karte.",
        showText: true, cols: 5,
        help: [
          "Find the place in the story. The words after it say where it is.",
          "Look for: on the coast, in the mountains, north of, south of, near …",
          "“We are at Lake Tahoe. It is north of Yosemite.” → north of Yosemite",
        ],
        items: [
          { q: "San Francisco", options: ["on the coast", "in the mountains"] },
          { q: "Monterey", options: ["south of San Francisco", "north of San Francisco"] },
          { q: "Santa Barbara", options: ["on the coast", "in the desert"] },
          { q: "Los Angeles", options: ["a very big city", "a small town"] },
          { q: "San Diego", options: ["near Mexico", "near Oregon"] },
          { q: "Joshua Tree", options: ["east of Los Angeles", "on the coast"] },
          { q: "Death Valley", options: ["near Nevada", "near Mexico"] },
          { q: "Yosemite", options: ["in the mountains", "on the coast"] },
          { q: "Lake Tahoe", options: ["north of Yosemite", "south of Yosemite"] },
          { q: "Redwood National Park", options: ["in the far north", "in the far south"] },
        ],
      },
      {
        id: "s2-best", type: "choice", open: true, title: "Your favourite message",
        intro: "Which message do you like best? Why?",
        introDe: "Welche Nachricht gefällt dir am besten? Warum?",
        cols: 1,
        items: [
          { q: "My favourite message is number …", options: ["1", "2", "3", "4", "5", "6", "7", "8"] },
          { q: "… because it is", options: ["funny", "exciting", "sad"] },
        ],
      },
    ],
    [
      mapTask({
        given: ["sf", "la"],
        intro: "Tap a name, then tap its place on the map: the places, the ocean and the states.",
        introDe: "Tippe einen Namen an, dann seinen Platz auf der Karte: die Orte, den Ozean und die Staaten.",
        help: [
          "Use your answers from “Where is it?”.",
          "North is at the top. Oregon is north of California, Nevada and Arizona are east. The ocean is west.",
          "Redwood National Park is in the far north, near Oregon → the dot at the top.",
        ],
        after: "Now your own map: write the names and colour it. The colours are on the sheet.",
        afterDe: "Jetzt deine eigene Karte: Schreib die Namen hin und male sie an. Die Farben stehen auf dem Blatt.",
      }),
    ],
  ],
  doneWhen: {
    title: "Done when",
    intro: "Look at your own map. Tick what is true.",
    introDe: "Schau dir deine eigene Karte an. Hake ab, was stimmt.",
    items: [
      "All ten places have a name on my map.",
      "I wrote the ocean and the three states.",
      "My map has four colours: coast blue, forest green, mountains brown, desert yellow.",
    ],
    itemsDe: [
      "Alle zehn Orte haben einen Namen auf meiner Karte.",
      "Ich habe den Ozean und die drei Staaten geschrieben.",
      "Meine Karte hat vier Farben: Küste blau, Wald grün, Berge braun, Wüste gelb.",
    ],
  },
};

/* ======================= G-KURS ======================= */

const G = {
  message: {
    comic: comic("g", {
      intro: "Read the comic. Tap a picture to see it large.",
      introDe: "Lies den Comic. Tippe auf ein Bild, dann wird es groß.",
    }),
    family: {
      title: "The four Beckers",
      intro: "Read what the four Beckers want.",
      introDe: "Lies, was sich die vier Beckers wünschen.",
      people: [
        becker("Anna", 43, "mum", "I want a safe trip. We have $6,000."),
        becker("Thomas", 45, "dad", "Natur und Fotos, bitte! My English is … not so good."),
        becker("Lena", 15, "", "I want music, street art and no long drives."),
        becker("Ben", 12, "", "I want animals and films. And I’m hungry!"),
      ],
    },
    job: job({
      intro: "You are a travel agent in San Francisco. Make a travel guide for the Beckers!",
      introDe: "Du arbeitest in einem Reisebüro in San Francisco. Mach einen Reiseführer für die Beckers!",
    }),
  },
  example: example({
    title: "What your map looks like",
    intro: "This map is started. Yours shows all ten places, the ocean, the three neighbour states and four colours.",
    notes: ["A name at every dot", "The ocean and the three neighbour states", "Coast blue, forest green, mountains brown, desert yellow"],
  }),
  steps: [
    [
      {
        type: "story", title: "The shark who saw California",
        intro: "Read the story. Tap a dotted word if you need help.",
        introDe: "Lies die Geschichte. Tippe auf ein gepunktetes Wort, wenn du Hilfe brauchst.",
        story: {
          title: "The shark who saw California",
          intro: [
            "Ben Becker has a small toy shark. His name is Bruno. Last summer, Ben’s aunt Julia flew to **San Francisco**, a city on a big bay on the coast. Ben gave her Bruno for [good luck|Glück]. On her last day she took a cable car. Then her bag was open and Bruno was gone!",
            "Ben was very sad. But Bruno had a [label|Schild] with a phone number. Three days later, the first message arrived.",
          ],
          pictures: PICTURES,
          messages: messages([
            "Hi Ben! I’m Kim. I found your shark on a cable car. Now he is with me in **Monterey**, two hours south of San Francisco, on the Pacific Ocean. Today I showed him the big aquarium. The real sharks were not interested!",
            "I’m Leo, Kim’s friend. We had ice cream in **Santa Barbara**, a town on the coast, north-west of Los Angeles. Now we are in **Los Angeles**, the biggest city in California. Bruno was in a film for three seconds. He played a dead fish!",
            "Hello from the zoo in **San Diego**, the last big city before Mexico! This morning a pelican [stole|stahl] Bruno. We got him back, but now he smells a bit.",
            "I’m Rosa from Arizona. That is the state in the south-east, next to California. I’m in **Joshua Tree**, a desert park east of Los Angeles. Last night Bruno and I counted stars.",
            "Rosa again! We drove north to **Death Valley**, close to Nevada. It is 49 degrees here. Bruno was in the hot car, and now his nose is [soft|weich]. Sorry!",
            "I’m Maya, a park ranger in **Yosemite**, in the mountains east of San Francisco. Last night a black bear opened a car. It took a sandwich, but it did not take Bruno. Smart bear!",
            "Bruno is with us at **Lake Tahoe**, north of Yosemite. One side of the lake is in Nevada. Today Bruno fell out of our kayak. He can’t swim! My daughter [saved|rettete] him.",
            "Greetings from **Redwood National Park** in the far north, near Oregon! The trees are 110 metres tall. Bruno is 11 centimetres tall. Now we are driving back to San Francisco.",
          ]),
          end: [
            "Then there were no more messages. Ben waited for a month. But one rainy morning, he opened the front door and found a [parcel|Paket]. It was from a small travel agency in San Francisco. Bruno was in it! There was also a card: “This shark knows California. When are you coming?” Ben hung Bruno on his backpack and ran into the kitchen. “Mum! Dad! Lena! I know where we’re going next summer!”",
          ],
          endPicture: PARCEL,
          wordHelp: [["good luck", "Glück"], ["label", "Schild"], ["to steal, stole", "stehlen"], ["soft", "weich"], ["to save", "retten"], ["parcel", "Paket"]],
        },
      },
      {
        id: "s1-tf", type: "true-false", notInText: true, withMessage: true,
        title: "True, false or not in the text?",
        intro: "Tap true, false or not in the text. Write the number of the message.",
        introDe: "Richtig, falsch oder nicht im Text? Tippe an und schreib die Nummer der Nachricht dazu.",
        help: [
          "Find the message about it first. Its number goes in the box.",
          "Not in the text: the story does not say it, yes or no. Before message 1 there is no number: leave the box empty.",
          "“It took a sandwich, but it did not take Bruno.” (message 6) → The bear took Bruno: false, 6.",
        ],
        items: [
          { s: "Ben lost Bruno on a cable car.", answer: false },
          { s: "Bruno was in a film.", answer: true, msg: [2] },
          { s: "The pelican was from the zoo.", answer: "nit" },
          { s: "It was very hot in Death Valley.", answer: true, msg: [5] },
          { s: "The bear took Bruno.", answer: false, msg: [6] },
          { s: "Bruno can swim well.", answer: false, msg: [7] },
        ],
      },
    ],
    [
      {
        id: "s2-order", type: "order", title: "What happened first?",
        intro: "Tap the events in the order they happened.",
        introDe: "Was passierte zuerst? Tippe die Ereignisse der Reihe nach an.",
        showText: true,
        help: [
          "The messages are in order: message 1 came first.",
          "Find each event in a message and look at its number.",
          "Bruno was in an aquarium: message 1 → first.",
        ],
        items: [
          "Bruno was in an aquarium.",
          "A bird took Bruno.",
          "Bruno’s nose got soft.",
          "A bear opened a car.",
          "Bruno fell into the water.",
          "A parcel arrived in Germany.",
        ],
      },
      {
        id: "s2-find", type: "find", title: "Where are the ten places?",
        intro: "Find the words in the text that say where each place is. You need them for your map.",
        introDe: "Wo liegen die zehn Orte? Suche die Wörter im Text. Du brauchst sie für deine Karte.",
        showText: true,
        help: [
          "Find the place in the bold words. The words after it say where it is.",
          "Look for: on the coast, north-west of …, near …, in the mountains, in the far north.",
          "“Lake Tahoe, north of Yosemite” → Lake Tahoe: north of Yosemite, one side is in Nevada",
        ],
        rows: [
          { label: "San Francisco", keys: ["bay", "coast"] },
          { label: "Monterey", given: "two hours south of San Francisco, on the Pacific Ocean" },
          { label: "Santa Barbara", keys: ["coast", "north-west", "northwest", "north west"] },
          { label: "Los Angeles", keys: ["biggest"] },
          { label: "San Diego", keys: ["mexico"] },
          { label: "Joshua Tree", keys: ["desert", "east of"] },
          { label: "Death Valley", keys: ["nevada"] },
          { label: "Yosemite", keys: ["mountain", "east of san francisco"] },
          { label: "Lake Tahoe", keys: ["north of yosemite", "nevada"] },
          { label: "Redwood National Park", keys: ["north", "oregon"] },
        ],
      },
      {
        id: "s2-answers", type: "write", title: "Answer in full sentences",
        intro: "Answer the two questions in full sentences.",
        introDe: "Antworte in ganzen Sätzen.",
        showText: true,
        questions: [
          { q: "Who sent the parcel to Ben?", hint: "The parcel was from …" },
          { q: "Why was Ben happy at the end?", hint: "Ben was happy because …" },
        ],
      },
    ],
    [
      mapTask({
        given: ["sf"],
        intro: "Tap a name, then its place: the ten places, the ocean and the three neighbour states.",
        introDe: "Tippe einen Namen an, dann seinen Platz: die zehn Orte, den Ozean und die drei Nachbarstaaten.",
        help: [
          "Use the words you found in “Where are the ten places?”.",
          "North is at the top. Oregon is north, Nevada east, Arizona south-east. The ocean is west.",
          "Lake Tahoe is north of Yosemite, near Nevada → the dot on the border.",
        ],
        after: "Now your own map: write the names and colour it. The colours are on the sheet.",
      }),
    ],
  ],
  doneWhen: {
    title: "Done when",
    intro: "Check your own map. Tick what is true.",
    introDe: "Prüf deine eigene Karte. Hake ab, was stimmt.",
    items: [
      "Every dot on my map has its name.",
      "The ocean and the three neighbour states have their names.",
      "My map has its colours: coast blue, forest green, mountains brown, desert yellow.",
    ],
  },
};

/* ======================= E-KURS ======================= */

const E = {
  message: {
    comic: comic("e", {
      intro: "Read the comic. Tap a picture to see it large.",
    }),
    family: {
      title: "The four Beckers",
      intro: "Read what the four Beckers want.",
      people: [
        becker("Anna", 43, "mum", "I want a safe trip, and we only have $6,000."),
        becker("Thomas", 45, "dad", "Ich möchte Natur und gute Fotos! My English is … not so good."),
        becker("Lena", 15, "", "I want street art, music and good food, but no long drives."),
        becker("Ben", 12, "", "I want animals, films and adventures. And I’m hungry."),
      ],
    },
    job: job({
      intro: "You are a travel agent in San Francisco. Make a travel guide for the Beckers!",
    }),
  },
  example: example({
    title: "What your map looks like",
    intro: "Here is a map that has been started. Yours will show all ten places, the ocean, the three neighbour states and four colours.",
    notes: ["Every dot: its name", "The ocean and the three neighbour states", "Coast blue, forest green, mountains brown, desert yellow"],
  }),
  steps: [
    [
      {
        type: "story", title: "The shark who saw California",
        intro: "Read the story of Bruno’s trip.",
        story: {
          title: "The shark who saw California",
          intro: [
            "Ben Becker has a small toy shark called Bruno. Last summer, Ben’s aunt Julia flew to **San Francisco**, a city on a big bay on the coast. Ben gave her Bruno for [good luck|Glück]. On her last day she took a cable car. When she got off, her bag was open and Bruno was gone.",
            "Ben was very sad. But there was a [label|Schild] around Bruno’s neck with a phone number and the words “I belong to Ben”. Three days later, the first message arrived.",
          ],
          pictures: PICTURES,
          messages: messages([
            "Hi Ben! I’m Kim, and I found your shark on a cable car. I took him home to **Monterey**, two hours south of San Francisco, on the Pacific Ocean. Today I showed him the big aquarium. The real sharks were not interested. My friend Leo is driving south tomorrow. Can Bruno go with him?",
            "Leo here! First we had ice cream in **Santa Barbara**, a town with red roofs on the coast, north-west of Los Angeles. Now we are in **Los Angeles**, the biggest city in California. I work for a film studio, and Bruno was in a film for three seconds! He played a dead fish.",
            "Hello from the zoo in **San Diego**, the last big city before Mexico! I’m a zookeeper, and Leo is my brother. This morning a pelican stole Bruno. We got him back, but now he smells a bit.",
            "Hi, I’m Rosa from Arizona, California’s neighbour in the south-east. I’m climbing in **Joshua Tree**, a desert park east of Los Angeles. Bruno sat on a rock with me, and we counted stars until three o’clock in the morning.",
            "Rosa again! We drove north to **Death Valley**, close to Nevada. It is 49 degrees here. I left Bruno in the car for ten minutes, and his nose [melted|schmolz] a little. Sorry!",
            "This is Maya. I’m a park ranger in **Yosemite**, in the mountains east of San Francisco. Last night a black bear opened a car because there was a sandwich in it. Bruno was next to the sandwich. The bear took the sandwich and left the shark. Smart bear!",
            "Hi Ben, Bruno is on holiday with us at **Lake Tahoe**, north of Yosemite. One side of the lake is in Nevada. Bruno fell out of our kayak today. All sharks can swim, right? Well, not this one. My daughter jumped into the [freezing|eiskalt] water and saved him.",
            "Greetings from **Redwood National Park** in the far north, near Oregon! The trees here are 110 metres tall. Bruno is 11 centimetres tall. We are driving back to San Francisco now.",
          ]),
          end: [
            "Then there were no more messages. One week, two weeks, a month. Ben thought that Bruno was lost for ever. But one rainy morning, he opened the front door and found a [parcel|Paket]. It was from a small travel agency in San Francisco. Bruno was in it, with a soft nose and a card: “This shark has seen more of California than most Californians. When are you coming?” Ben hung Bruno on his backpack and ran into the kitchen. “Mum! Dad! Lena! I know where we’re going next summer!”",
          ],
          endPicture: PARCEL,
          wordHelp: [["good luck", "Glück"], ["label", "Schild"], ["to melt", "schmelzen"], ["freezing", "eiskalt"], ["parcel", "Paket"]],
        },
      },
      {
        id: "s1-tf", type: "true-false", notInText: true, withMessage: true,
        title: "True, false or not in the text?",
        intro: "Decide, and give the number of the message that proves it.",
        help: [
          "Find the message the sentence is about; its number goes in the box.",
          "“Not in the text” means the story does not say it either way. The part before message 1 has no number: leave the box empty.",
          "“we counted stars until three o’clock in the morning” (message 4) → they went to bed early: false, 4.",
        ],
        items: [
          { s: "Aunt Julia lost Bruno on her first day in San Francisco.", answer: false },
          { s: "Kim lives near the ocean.", answer: true, msg: [1] },
          { s: "Bruno had an important role in a film.", answer: false, msg: [2] },
          { s: "The pelican was from the zoo.", answer: "nit" },
          { s: "Rosa and Bruno went to bed early in Joshua Tree.", answer: false, msg: [4] },
          { s: "It was a bad idea to leave food in the car in Yosemite.", answer: true, msg: [6] },
          { s: "Bruno is a good swimmer.", answer: false, msg: [7] },
        ],
      },
    ],
    [
      {
        id: "s2-order", type: "order", title: "What happened first?",
        intro: "Put the events in the order they happened.",
        showText: true,
        help: [
          "The messages are numbered in the order they arrived.",
          "Match each event to its message, then follow the numbers.",
          "“Today I showed him the big aquarium” is message 1 → the real sharks come first.",
        ],
        items: [
          "Somebody showed Bruno some real sharks.",
          "A bird took Bruno.",
          "Bruno’s nose melted.",
          "Bruno was next to a sandwich.",
          "A girl jumped into cold water.",
          "A parcel arrived in Germany.",
        ],
      },
      {
        id: "s2-find", type: "find", title: "Where are the ten places?",
        intro: "Find the words in the text that say where each place is. You need them for your map.",
        showText: true,
        help: [
          "The place names are in bold; the words around them say where they are.",
          "Look for directions (north-west of …, east of …) and neighbours (near Oregon, close to Nevada).",
          "“Joshua Tree, a desert park east of Los Angeles” → Joshua Tree: a desert park east of Los Angeles",
        ],
        rows: [
          { label: "San Francisco", keys: ["bay", "coast"] },
          { label: "Monterey", given: "two hours south of San Francisco, on the Pacific Ocean" },
          { label: "Santa Barbara", keys: ["coast", "north-west", "northwest", "north west"] },
          { label: "Los Angeles", keys: ["biggest"] },
          { label: "San Diego", keys: ["mexico"] },
          { label: "Joshua Tree", keys: ["desert", "east of"] },
          { label: "Death Valley", keys: ["nevada"] },
          { label: "Yosemite", keys: ["mountain", "east of san francisco"] },
          { label: "Lake Tahoe", keys: ["north of yosemite", "nevada"] },
          { label: "Redwood National Park", keys: ["north", "oregon"] },
        ],
      },
      {
        id: "s2-answers", type: "write", title: "Answer in full sentences",
        intro: "Answer the three questions in full sentences.",
        showText: true, minEach: 5,
        questions: [
          { q: "How did the finders know who Bruno belonged to?" },
          { q: "Why does Maya say “Smart bear!”?" },
          { q: "Which message is your favourite? Give a reason." },
        ],
      },
    ],
    [
      mapTask({
        given: [],
        intro: "Put every name in its place: the ten places, the ocean and the three neighbour states.",
        help: [
          "Use the words you found in “Where are the ten places?”.",
          "North is at the top: Oregon lies north of California, Nevada east, Arizona south-east; the ocean is west.",
          "Santa Barbara is “on the coast, north-west of Los Angeles” → the coast dot just left of Los Angeles.",
        ],
        after: "Now your own map: write the names and colour it. The colours are on the sheet.",
      }),
    ],
  ],
  doneWhen: {
    title: "Done when",
    intro: "Check your own map against these three points.",
    items: [
      "All ten places are on my map, each name next to its dot.",
      "The ocean and the three neighbour states are named, and every name is spelt correctly.",
      "The coast is blue, the forest green, the mountains brown and the desert yellow.",
    ],
  },
};

export default {
  unit: "california",
  id: "reading",
  week: 1,
  competence: "Reading",
  title: "The shark who saw California",
  // Arc text of the stamp that lands on a finished task
  stamp: "CALIFORNIA · WEEK 1",
  levels: { start: START, g: G, e: E },
  // The student's own map: the teacher's map page for each level
  map: {
    sheets: {
      start: "assets/pdf/unit3/week1-map-start.pdf",
      g: "assets/pdf/unit3/week1-map-g.pdf",
      e: "assets/pdf/unit3/week1-map-e.pdf",
    },
    file: "My_map_of_California.pdf",
  },
  plan: UNIT3_PLAN(),
};

/** The Lernzeitplan of Unit 3 (Instructions Unit 3.md); dates still open. */
function UNIT3_PLAN() {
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
