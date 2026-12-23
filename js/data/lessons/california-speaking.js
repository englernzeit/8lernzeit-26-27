/**
 * Unit 3 · Week 8 · Speaking — "Now they ask you!".
 * The teacher's worksheets, page for page ("Instructions Unit 3/
 * Woche8_Speaking_LE|GKurs|EKurs.pdf"); texts and tasks as printed there:
 *
 *   Message  the Beckers on your sofa: "We have four questions!"
 *   Example  from a slide to a talk card
 *   Step 1   worksheet 1: Mr Stone, the worst travel agent; better answers
 *            and their three parts
 *   Step 2   worksheet 2: your answers, then the dialogue alone. On paper
 *            the learner records the four questions; here the page asks
 *            them aloud and waits ten seconds (kit: asked)
 *   Step 3   worksheet 3 and the talk cards: check the guide, key words,
 *            cards 1 to 7 (card 8 waits for week 9), the talk with a timer
 */

import { UNIT3_PLAN } from "./california-shared.js";
import { FACES, TALK_HEADS, guide, placeCards } from "./california-places.js";

const IMG = "assets/images/unit3/week8/";
const img = (name, alt) => ({ src: `${IMG}${name}.jpg`, alt });

const QUESTIONS = {
  ...img("questions", "The four Beckers sit on the red sofa in your travel agency. Ben puts his hand up: “We have four questions!”"),
  w: 1600, h: 658,
};
const STONE = {
  ...img("stone", "Comic. Anna: “How much does it cost?” Mr Stone: “A lot.” Thomas: “Where can I take good photos?” “Outside.” Lena: “How long are we in the car?” “Long.” Ben: “What can we eat there?” “Food.”"),
  w: 1200, h: 1200,
};
const WELCOME = {
  ...img("welcome", "Ben gives a talk to Bruno, two seagulls, a squirrel and a cat: “Welcome to California!” An alarm clock stands next to them."),
  w: 1600, h: 658,
};

const ASKS = [
  { who: "Anna", q: "How much does it cost?", src: FACES.Anna },
  { who: "Thomas", q: "Where can I take good photos?", src: FACES.Thomas },
  { who: "Lena", q: "How long are we in the car?", src: FACES.Lena },
  { who: "Ben", q: "What can we eat there?", src: FACES.Ben },
];
const LOOK = ["Look at slides 3 to 7.", "Look at slides 3 to 6.", "Look at slide 1 and slide 5.", "Look at slides 3 to 6."];
const asked = (i) => `“${ASKS[i].q}” ${LOOK[i]}`;

/* ---------- step 1 ---------- */

const ANSWERS = [
  "Good question! The drive from San Francisco takes about an hour and a half. We can stop for ice cream on the way.",
  "That’s easy! Go to the pier in the evening. The light is wonderful then.",
  "Don’t worry! The beach is free. You only pay for the rides.",
  "Oh, I love this question! Try the hot fries at the beach. But watch out for the seagulls!",
];
const who = (extra) => ({
  id: "s1-who", type: "match", title: "Whose question is it?",
  pairs: [[ANSWERS[0], "Lena"], [ANSWERS[1], "Thomas"], [ANSWERS[2], "Anna"], [ANSWERS[3], "Ben"]],
  help: [
    "Think of what the Beckers want: money, photos, a short drive, food.",
    "“an hour and a half” is an answer to “How long …?” Who hates long drives?",
    "A Lena · B Thomas · C Anna · D Ben",
  ],
  ...extra,
});
// friendly start | answer | tip; pens by level
const pieces = (s, a, t) => [
  `{Good question!${s}} {The drive from San Francisco takes about an hour and a half.${a}} {We can stop for ice cream on the way.${t}}`,
  `{That’s easy!${s}} {Go to the pier in the evening.${a}} {The light is wonderful then.${t}}`,
  `{Don’t worry!${s}} {The beach is free.${a}} {You only pay for the rides.${t}}`,
  `{Oh, I love this question!${s}} {Try the hot fries at the beach.${a}} {But watch out for the seagulls!${t}}`,
].map((text, i) => ({ tag: "ABCD"[i], text }));
const RULES = {
  title: "A good answer has three parts",
  items: ["a friendly start", "the answer", "a tip or one more detail"],
  de: "ein freundlicher Anfang → die Antwort → ein Tipp oder ein weiteres Detail",
};
const GREEN = { name: "friendly start", hue: "green" };
const BLUE = { name: "tip or detail", hue: "blue" };
const AMBER = { name: "answer", hue: "amber" };
const partsTask = (extra) => ({
  id: "s1-parts", type: "mark", pieces: true, title: "Three parts of a good answer", rules: RULES,
  ...extra,
});

/* ---------- step 2 ---------- */

const trainer = (extra) => ({
  id: "s2-ask", type: "asked", title: "The Beckers ask", questions: ASKS, answers: "s2-answers", seconds: 10,
  help: [
    "Turn the sound on. Speak aloud, not in your head.",
    "Start with the friendly words. They give you time to think.",
    "“What can we eat there?” Oh, I love this question! In Monterey you can eat soup in bread. It is delicious.",
  ],
  ...extra,
});

/* ---------- step 3 ---------- */

const SLIDES = [
  "Slide 1: map with your route, name of your travel agency",
  "Slide 2: five facts about California",
  "Slide 3: San Francisco: a tip for each Becker, a safety tip, the Golden Gate Bridge fact",
  "Slide 4: place 2: tips and a fact in the Passive",
  "Slide 5: place 3: tips and a tip for the road",
  "Slide 6: place 4: your text and a photo",
  "Slide 7: your chart for $6,000 and your sentences",
];
const SLIDES_DE = [
  "Karte mit Route, Name des Reisebüros", "fünf Fakten", "Tipps, Fakt", "Tipps und ein Fakt im Passive",
  "Tipps und ein Tipp für die Fahrt", "dein Text und ein Foto", "Diagramm und Sätze",
];
const check = (extra) => ({ id: "s3-guide", type: "done-when", title: "Check your guide", items: SLIDES, ...extra });

const talkCards = (level, extra) => ({
  id: "s3-cards", type: "talkcards", title: "My talk cards", heads: TALK_HEADS, guide: guide(level), max: 5, later: 8,
  help: [
    "Look at your slide. Which words do you need to remember? Write only those.",
    "A name, a number, a verb: that is enough. No whole sentences.",
    "San Francisco: cable car – $12 – fog – jacket",
  ],
  ...extra,
});
const talk = (level, extra) => ({
  id: "s3-talk", type: "talk", title: "Give your talk", heads: TALK_HEADS.slice(0, 7), guide: guide(level), from: [{ id: "s3-cards" }],
  tries: [{ name: "First try" }, { name: "Second try" }],
  ticks: ["I looked up.", "I spoke slowly.", "I used my cards."],
  help: [
    "Stand up. Tap Start, speak, and tap Next card when you change the slide.",
    "Say the sentence at the top of the card first. Then use your key words.",
    "“Our first stop is San Francisco. You should take the cable car. It costs $12.”",
  ],
  ...extra,
});

const MESSAGE = {
  type: "scene", title: "Now they ask you!",
  pictures: [QUESTIONS],
  phrase: "Ben: “We have four questions!”",
  result: ["Good answers to the Beckers’ four questions", "Talk cards for slides 1 to 7"],
};
const example = (extra) => ({
  type: "slides", title: "From a slide to a talk card",
  slides: [
    {
      kind: "city", no: 5, title: "Lake Tahoe",
      photo: { src: "assets/images/unit3/week5/place-lt.jpg", alt: "A girl in a red kayak finds Bruno in a lake" },
      tips: ["Anna, you can go to a quiet beach.", "Thomas, you can take photos of Emerald Bay.", "Ben, you can go on a kayak tour."],
      lines: [{ label: "From San Francisco:", text: "about 3 ½ hours" }],
      source: "Picture: place card, week 5",
    },
    { kind: "talk", no: 5, title: "Place 3: Lake Tahoe", start: "“Our next stop is …”", words: ["quiet beach", "photos", "kayak"] },
  ],
  sheet: "Download the talk cards",
  ...extra,
});
const DONE_ITEMS = ["My guide has seven slides.", "Talk cards 1 to 7 have only key words."];

/* ======================= START (the LE sheets) ======================= */

const START = {
  message: [{
    ...MESSAGE,
    intro: "The Beckers are in your travel agency. They want good answers.",
    introDe: "Die Beckers sind in deinem Reisebüro. Sie möchten gute Antworten.",
    phraseDe: "Ben: „Wir haben vier Fragen!“",
    resultDe: ["Gute Antworten auf die vier Fragen der Beckers", "Vortragskarten für die Folien 1 bis 7"],
  }],
  example: example({
    intro: "Your slide has sentences. Your talk card has only key words.",
    introDe: "Auf deiner Folie stehen Sätze. Auf deiner Karte stehen nur Stichwörter.",
    notes: ["Read the slide, find the important words", "Say the sentence at the top first"],
    notesDe: ["Lies die Folie, finde die wichtigen Wörter", "Sage zuerst den Satz oben"],
    sheetIntro: "Cards on paper: / Karten auf Papier:",
  }),
  steps: [
    [
      {
        id: "s1-stone", type: "tick", title: "The worst travel agent", figure: STONE, pick: 3,
        intro: "The Beckers are in the wrong travel agency! What is wrong with Mr Stone? Tick three sentences.",
        introDe: "Die Beckers sind im falschen Reisebüro! Was macht Mr Stone falsch? Kreuze drei Sätze an.",
        items: [{ t: "His answers are too short.", ok: true }, { t: "He speaks too fast." }, { t: "He is not friendly.", ok: true }, { t: "He gives no tips.", ok: true }, { t: "He asks too many questions." }],
        help: [
          "Count the words in his answers.",
          "Does he ask a question? Does he smile?",
          "His answers are too short. He is not friendly. He gives no tips.",
        ],
      },
      who({
        intro: "These answers are better. Who asked the question?",
        introDe: "Diese Antworten sind besser. Wer hat die Frage gestellt? Tippe die Antwort und dann den Namen an.",
      }),
      partsTask({
        intro: "Tap the friendly start of each answer.",
        introDe: "Tippe in jeder Antwort auf den freundlichen Anfang.",
        pens: [GREEN], texts: pieces("#0", "#x", "#x"),
        help: [
          "The friendly start is always the first part.",
          "It has an exclamation mark: “… !”",
          "Good question! · That’s easy! · Don’t worry! · Oh, I love this question!",
        ],
      }),
      {
        id: "s1-starts", type: "write", title: "Two friendly starts",
        intro: "Write two friendly starts. You need them for your own answers.",
        introDe: "Schreibe zwei freundliche Anfänge auf. Du brauchst sie für deine eigenen Antworten.",
        short: true, minEach: 2,
        questions: [{ q: "", hint: "Good …!" }, { q: "", hint: "That’s …!" }],
        help: ["Go back one card. The starts are underlined there.", "They all have an exclamation mark.", "Good question! / Don’t worry!"],
      },
    ],
    [
      {
        id: "s2-answers", type: "frames", title: "Your answers", guideLine: guide("start"), showText: "s3-placecards",
        intro: "Look at your guide and finish the answers.",
        introDe: "Schau in deinen Reiseführer und ergänze die Antworten.",
        rows: [
          { q: asked(0), src: ASKS[0].src, text: "Good question! The {} is free. The {} costs ${#}." },
          { q: asked(1), src: ASKS[1].src, text: "That’s easy! You can take photos of {} in {}." },
          { q: asked(2), src: ASKS[2].src, text: "Don’t worry! The drive from San Francisco to {} is about {#} hours." },
          { q: asked(3), src: ASKS[3].src, text: "I love this question! In {} you can eat {}." },
        ],
        help: [
          "Open your guide. The question says which slides you need.",
          "Prices: the cable car, a hotel, a ticket. Free: a beach, a walk, a park.",
          "Good question! The Golden Gate Bridge is free. The cable car costs $12.",
        ],
      },
      trainer({
        intro: "Take your headphones. The Beckers ask, and you have ten seconds for each answer. Speak aloud.",
        introDe: "Nimm deine Kopfhörer. Die Beckers fragen, und du hast zehn Sekunden für jede Antwort. Sprich laut.",
        rounds: [
          { name: "Round 1:", line: "You can look at your answers.", notes: true },
          { name: "Round 2:", line: "Do it again. Look up when you speak.", notes: true },
        ],
      }),
    ],
    [
      check({
        intro: "Tick what is ready. Finish one slide.",
        introDe: "Hake ab, was fertig ist. Mache eine Folie fertig.",
        itemsDe: SLIDES_DE,
        help: ["Open your presentation next to this page.", "Something is missing? Go back to that week.", "Slide 4 is week 5, slide 5 is week 6, slide 6 is week 7, slide 7 is week 4."],
      }),
      {
        id: "s3-key", type: "choice", title: "Which card is better?", cols: 2, figure: WELCOME,
        intro: "A talk card has only key words. Tap the better card.",
        introDe: "Auf eine Karte kommen nur Stichwörter. Tippe die bessere Karte an.",
        items: [
          { q: "The beach in Santa Cruz", options: ["beach – free – Anna", "You can walk along the beach in Santa Cruz. It is free."] },
          { q: "The sea lions", options: ["sea lions – pier – photos", "You can take photos of the sea lions at the pier."] },
        ],
        help: ["Which card can you read with one look?", "A talk card has no whole sentences.", "beach – free – Anna"],
      },
      talkCards("start", {
        min: 3,
        intro: "Write three to five words on each card. Say the sentence at the top first.",
        introDe: "Schreibe drei bis fünf Wörter auf jede Karte. Sage zuerst den Satz oben. Karte 8 bleibt frei bis nächste Woche.",
      }),
      talk("start", {
        goal: 120,
        intro: "Set the timer and give your talk two times. You can look at your slides.",
        introDe: "Stelle den Timer. Halte deinen Vortrag zweimal. Du darfst auf deine Folien schauen.",
      }),
    ],
  ],
  doneWhen: {
    title: "Done when",
    intro: "Look at your guide and your cards. Tick what is true.",
    introDe: "Schau dir deinen Reiseführer und deine Karten an. Hake ab, was stimmt.",
    items: [...DONE_ITEMS, "I can answer the four questions aloud."],
    itemsDe: ["Mein Reiseführer hat sieben Folien.", "Auf den Karten 1 bis 7 stehen nur Stichwörter.", "Ich kann die vier Fragen laut beantworten."],
  },
};

/* ======================= G-KURS ======================= */

const KEY_NOTE = "“You can walk along the beach in Santa Cruz. It is free.” Your card says: beach – free – Anna";
const G = {
  message: [{
    ...MESSAGE,
    intro: "The Beckers are in your travel agency, and they want good answers.",
    introDe: "Die Beckers sind in deinem Reisebüro und möchten gute Antworten.",
  }],
  example: example({
    intro: "Your slide has sentences. Your talk card has not more than five key words.",
    introDe: "Auf deiner Folie stehen Sätze. Auf deiner Karte stehen höchstens fünf Stichwörter.",
    notes: ["Read the slide, find the important words", "The sentence at the top is your start"],
    sheetIntro: "Cards on paper:",
  }),
  steps: [
    [
      {
        ...START.steps[0][0],
        intro: "The Beckers are in the wrong travel agency! Read the comic. What is wrong with Mr Stone? Tick three sentences.",
        introDe: "Die Beckers sind im falschen Reisebüro! Lies den Comic. Was macht Mr Stone falsch? Kreuze drei Sätze an.",
      },
      who({
        intro: "These answers are better. They are about a trip to Santa Cruz. Whose question is it?",
        introDe: "Diese Antworten sind besser. Wer hat die Frage gestellt?",
      }),
      partsTask({
        intro: "Underline the friendly start in green and the tip in blue.",
        introDe: "Unterstreiche den freundlichen Anfang grün und den Tipp blau.",
        pens: [GREEN, BLUE], texts: pieces("#0", "#x", "#1"),
        help: [
          "Choose a pen, then tap a part of the answer.",
          "First comes the friendly start, then the answer, then the tip.",
          "A: Good question! (green) … We can stop for ice cream on the way. (blue)",
        ],
      }),
      {
        id: "s1-starts", type: "write", title: "Four friendly starts",
        intro: "Write the four friendly starts. You need them for your own answers.",
        introDe: "Schreibe die vier Anfänge auf. Du brauchst sie für deine eigenen Antworten.",
        short: true, minEach: 2,
        questions: ["Good …!", "That’s …!", "Don’t …!", "Oh, …!"].map((hint) => ({ q: "", hint })),
        help: ["Go back one card. The starts are green there.", "They all have an exclamation mark.", "Good question! / Don’t worry!"],
      },
    ],
    [
      {
        id: "s2-answers", type: "write", title: "Your answers", guideLine: guide("g"), showText: "s3-placecards",
        intro: "Look at your guide and write your answers.",
        introDe: "Schau in deinen Reiseführer und schreibe deine Antworten.",
        minEach: 7,
        questions: [
          { q: asked(0), src: ASKS[0].src, hint: "Good question! … costs $…, but … is free." },
          { q: asked(1), src: ASKS[1].src, hint: "That’s easy! You can take great photos of … in …" },
          { q: asked(2), src: ASKS[2].src, hint: "Don’t worry! The longest drive is about … hours." },
          { q: asked(3), src: ASKS[3].src, hint: "Oh, I love this question! In … you can eat …" },
        ],
        help: [
          "Open your guide. The question says which slides you need.",
          "Three parts: a friendly start, the answer, a tip or one more detail.",
          "Good question! The cable car costs $12, but the walk over the Golden Gate Bridge is free.",
        ],
      },
      trainer({
        intro: "Take your headphones. The Beckers ask, and you have ten seconds for each answer. Speak aloud.",
        introDe: "Nimm deine Kopfhörer. Die Beckers fragen, und du hast zehn Sekunden für jede Antwort. Sprich laut.",
        rounds: [
          { name: "Round 1:", line: "You can look at your notes.", notes: true },
          { name: "Round 2:", line: "Answer without your notes." },
        ],
      }),
    ],
    [
      check({
        intro: "Tick what is ready. Add what is missing.",
        introDe: "Prüfe deinen Reiseführer. Hake ab, was fertig ist. Ergänze, was fehlt.",
        help: START.steps[2][0].help,
      }),
      {
        id: "s3-key", type: "write", title: "Sentences to key words", figure: WELCOME, note: KEY_NOTE,
        intro: "A card has only key words, not more than five. Turn the sentences into key words.",
        introDe: "Auf eine Karte kommen höchstens fünf Stichwörter. Mache aus den Sätzen Stichwörter.",
        short: true, minEach: 2, maxEach: 5,
        questions: [
          { q: "You should try the roller coaster. It was built in 1924.", hint: "Your card says …" },
          { q: "In the evening you can take photos of sea lions at the pier.", hint: "Your card says …" },
        ],
        help: ["Which words do you need to remember the sentence?", "Leave out: you, should, can, the, it, was.", "roller coaster – 1924"],
      },
      talkCards("g", {
        intro: "Write not more than five key words on each card. Card 8 waits for next week.",
        introDe: "Schreibe höchstens fünf Stichwörter auf jede Karte. Der Satz oben ist dein Anfang. Karte 8 bleibt frei bis nächste Woche.",
      }),
      talk("g", {
        goal: [120, 180],
        intro: "Set the timer and give your talk two times. Use only your cards.",
        introDe: "Stelle den Timer. Halte deinen Vortrag zweimal, nur mit den Karten.",
      }),
    ],
  ],
  doneWhen: {
    title: "Done when",
    intro: "Look at your guide and your cards. Tick what is true.",
    introDe: "Schau dir deinen Reiseführer und deine Karten an. Hake ab, was stimmt.",
    items: [...DONE_ITEMS, "I can answer the four questions without my notes."],
  },
};

/* ======================= E-KURS ======================= */

const E = {
  message: [{ ...MESSAGE, intro: "The Beckers are in your travel agency, and they want better answers than Mr Stone’s." }],
  example: example({
    intro: "Your slide has sentences. Your talk card has not more than five key words.",
    notes: ["Read the slide, find the important words", "The sentence at the top helps you to start"],
    sheetIntro: "Cards on paper:",
  }),
  steps: [
    [
      {
        id: "s1-stone", type: "write", title: "The worst travel agent", figure: STONE,
        intro: "The Beckers are in the wrong travel agency! What is wrong with Mr Stone’s answers? Write two or three sentences.",
        min: 15, placeholder: "His answers are …",
        help: [
          "Count the words in his answers. Look at his face, too.",
          "What does a good travel agent do? He doesn’t …",
          "His answers are much too short. He is not friendly, and he doesn’t give the Beckers any tips.",
        ],
      },
      who({ intro: "These answers are better. They are about a trip to Santa Cruz. Whose question is it?" }),
      partsTask({
        intro: "Underline the three parts of the answers in three colours.",
        pens: [GREEN, AMBER, BLUE], texts: pieces("#0", "#1", "#2"),
        help: [
          "Choose a pen, then tap a part of the answer.",
          "The parts always come in the same order.",
          "A: Good question! (green) The drive … (yellow) We can stop … (blue)",
        ],
      }),
      {
        id: "s1-lena", type: "write", title: "“Is Santa Cruz boring?”",
        intro: "Write a good answer to Lena’s question. Remember the three parts.",
        minEach: 14,
        questions: [{ q: "Lena: “Is Santa Cruz boring?”", src: FACES.Lena, hint: "A friendly start, the answer, a tip …" }],
        help: [
          "What does Lena like? Big cities, street art, food and music.",
          "You know Santa Cruz from week 7: the roller coaster, the pier, the sea lions.",
          "Oh no, don’t worry! There is an amusement park right by the sea. Try the Giant Dipper in the evening.",
        ],
      },
    ],
    [
      {
        id: "s2-answers", type: "write", title: "Your answers", guideLine: guide("e"), showText: "s3-placecards",
        intro: "Find the answers in your guide and write notes. Remember the three parts.",
        minEach: 4,
        questions: ASKS.map((a, i) => ({ q: asked(i), src: a.src, hint: "friendly start – answer – tip" })),
        help: [
          "Open your guide. The question says which slides you need.",
          "Notes, not sentences: you say the sentences later.",
          "Good question! – cable car $12 – Golden Gate Bridge free – go early",
        ],
      },
      {
        id: "s2-safe", type: "write", title: "“Is it safe there?”", showText: "s3-placecards",
        intro: "Anna has one more question. Choose one of your places and write a good answer.",
        minEach: 14,
        questions: [{ q: "Anna: “Is it safe there?”", src: FACES.Anna, hint: "Don’t worry! …" }],
        help: [
          "The place card has the safety tips (“Show the place card”).",
          "Be honest: what can be dangerous? What should they do?",
          "Don’t worry! Yosemite is safe if you stay away from the bears. You should never leave food in the car.",
        ],
      },
      trainer({
        intro: "Take your headphones. The Beckers ask, and you have ten seconds for each answer. Speak aloud.",
        rounds: [
          { name: "Round 1:", line: "You can look at your notes.", notes: true },
          { name: "Round 2:", line: "Answer without your notes." },
        ],
      }),
    ],
    [
      check({ intro: "Tick what is ready. Add what is missing.", help: START.steps[2][0].help }),
      {
        id: "s3-key", type: "write", title: "Sentences to key words", figure: WELCOME, note: KEY_NOTE,
        intro: "A card has only key words, not more than five. Turn the sentences into key words.",
        short: true, minEach: 2, maxEach: 5,
        questions: [
          { q: "You should visit the old wooden roller coaster because it is very exciting. It was built in 1924.", hint: "Your card says …" },
          { q: "Go to the pier in the evening if you want to take photos of the noisy sea lions.", hint: "Your card says …" },
        ],
        help: ["Which words do you need to remember the sentence?", "Leave out the small words: you, should, the, it, because.", "roller coaster – exciting – 1924"],
      },
      talkCards("e", { intro: "Write not more than five key words on each card. Card 8 waits for next week." }),
      talk("e", { goal: 180, intro: "Set the timer and give your talk two times. Use only your cards." }),
    ],
  ],
  doneWhen: {
    title: "Done when",
    intro: "Look at your guide and your cards. Tick what is true.",
    items: [...DONE_ITEMS, "I can answer the four questions without my notes."],
  },
};

// the place cards open beside the answers (they are no card of this week)
for (const [level, L] of Object.entries({ start: START, g: G, e: E })) {
  const sheet = { ...placeCards(level), id: "s3-placecards", from: null };
  for (const t of L.steps.flat()) if (t.showText === "s3-placecards") t.showText = [sheet];
}

export default {
  unit: "california",
  id: "speaking",
  week: 8,
  competence: "Speaking",
  title: "Now they ask you!",
  stamp: "CALIFORNIA · WEEK 8",
  levels: { start: START, g: G, e: E },
  sheet: {
    sheets: {
      start: "assets/pdf/unit3/week8-talkcards-start.pdf",
      g: "assets/pdf/unit3/week8-talkcards-g.pdf",
      e: "assets/pdf/unit3/week8-talkcards-e.pdf",
    },
    file: "Talk_cards_California.pdf",
    icon: "paper",
  },
  plan: UNIT3_PLAN(),
};
