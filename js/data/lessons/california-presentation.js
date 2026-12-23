/**
 * Unit 3 · Week 9 · Presentation — "The Travel Fair".
 * The teacher's worksheets, page for page ("Instructions Unit 3/
 * Woche9_TravelFair_LE|GKurs|EKurs.pdf"); texts and tasks as printed there:
 *
 *   Message  the Travel Fair: "We'll book this trip!"
 *   Example  slide 8, started
 *   Step 1   worksheet 1: What if …? Surprise questions and answers
 *   Step 2   worksheet 2: pack the bag, say goodbye (slide 8), talk card 8
 *   Step 3   worksheet 3: the last check, first and last sentence, the whole
 *            talk three times, what happens at the fair
 *   Fair     after Done: the extra sheet "I listen to the talks" and the
 *            booking, for the lesson of the fair itself; not counted
 */

import { UNIT3_PLAN } from "./california-shared.js";
import { TALK_HEADS, guide, placeCards } from "./california-places.js";

const IMG = "assets/images/unit3/week9/";
const img = (name, alt) => ({ src: `${IMG}${name}.jpg`, alt });

const FAIR = {
  ...img("fair", "In the classroom a girl gives her talk about San Francisco. The Beckers sit in the first row and clap: “We’ll book this trip!”"),
  w: 1600, h: 658,
};
const PACK = {
  ...img("pack", "In the living room Lena pushes a huge loudspeaker, Anna carries a pile of files, Ben a tower of burgers and Thomas a garden gnome. Bruno sits on a suitcase full of clothes."),
  w: 1600, h: 658,
};
const WHAT = {
  A: { ...img("what-a", "A raccoon runs away with Anna’s bag"), tag: "A" },
  B: { ...img("what-b", "The red car stands in the desert, white smoke comes out"), tag: "B" },
  C: { ...img("what-c", "Ben lies in bed with a red nose, Bruno next to him"), tag: "C" },
  D: { ...img("what-d", "Lena and Anna look into an empty purse"), tag: "D" },
};
const Q = {
  ill: "“What if Ben is ill?”",
  bag: "“Our bag was stolen. What should we do?”",
  money: "“We only have $300 left. What can we do?”",
  car: "“What if our car breaks down in the desert?”",
};

const whatPics = (extra) => ({
  id: "s1-pics", type: "match", title: "What if …?",
  pairs: [[WHAT.A, Q.bag], [WHAT.B, Q.car], [WHAT.C, Q.ill], [WHAT.D, Q.money]],
  help: [
    "Look at each picture: what has gone wrong?",
    "ill = krank · stolen = gestohlen · to break down = eine Panne haben",
    "A bag · B car · C ill · D $300",
  ],
  ...extra,
});
const PANIC = {
  title: "Don’t panic!",
  items: ["You need time? “That’s a good question. Let me think …”", "You don’t understand? “Sorry, can you say that again, please?”", "You don’t know? “I’m not sure, but I can find out for you.”"],
};

const THINGS = [
  ["a warm jacket", "warme Jacke"], ["sun cream", "Sonnencreme"], ["a water bottle", "Wasserflasche"], ["walking shoes", "Wanderschuhe"], ["a sun hat", "Sonnenhut"],
  ["a rain jacket", "Regenjacke"], ["a torch", "Taschenlampe"], ["swimming things", "Badesachen"], ["a first-aid kit", "Erste-Hilfe-Set"], ["a plug adapter", "Steckdosen-Adapter"],
].map(([w, de]) => ({ w, de }));
const bag = (extra) => ({ id: "s2-bag", type: "bag", title: "What do they really need?", ideas: THINGS, ...extra });
const home = (extra) => ({
  id: "s2-home", type: "match", title: "What should stay at home?", figure: PACK,
  pairs: [
    ["a huge loudspeaker (riesiger Lautsprecher)", "Lena"], ["a tower of burgers (ein Turm aus Burgern)", "Ben"],
    ["a big pile of files (ein Stapel Ordner)", "Anna"], ["a garden gnome (Gartenzwerg)", "Thomas"],
  ],
  help: ["Look at the hands of the four Beckers.", "Lena loves music. Ben is always hungry.", "loudspeaker Lena · burgers Ben · files Anna · garden gnome Thomas"],
  ...extra,
});

const card8 = (level, extra) => ({
  id: "s2-card8", type: "talkcards", title: "Talk card 8", heads: TALK_HEADS, guide: guide(level), max: 5, min: level === "start" ? 3 : 1, only: 8,
  before: { section: "speaking", id: "s3-cards" },
  help: [
    "Look at slide 8. Which things are in the bag?",
    "Only key words: two or three things and your goodbye.",
    "jacket – sun cream – goodbye",
  ],
  ...extra,
});
const wholeTalk = (level, extra) => ({
  id: "s3-talk", type: "talk", title: "The whole talk, three times", heads: TALK_HEADS, guide: guide(level),
  from: [{ section: "speaking", id: "s3-cards" }, { id: "s2-card8" }],
  tries: [
    { name: "First try", think: "Speak slowly and clearly." },
    { name: "Second try", think: "Look up. Look at a chair or a window." },
    { name: "Third try", think: "Smile. Then answer three questions of the Beckers." },
  ],
  help: [
    "Stand up and tap Start. Tap Next card when you change the slide.",
    "Forgot a word? Take a breath and go to the next key word.",
    "Questions for the third try: How much does it cost? What if it rains? What can we eat there?",
  ],
  ...extra,
});
const LAST_CHECK = [
  "Slide 8 is ready. My guide has eight slides.",
  "I wrote down where my photos are from.",
  "My talk cards 1 to 8 are in the right order.",
];
const lastCheck = (extra) => ({
  id: "s3-check", type: "done-when", title: "Last check", items: LAST_CHECK,
  help: ["Open your presentation next to this page.", "No source under a photo? Write the website or “my own photo”.", "Photo: place card, week 5"],
  ...extra,
});
const turn = (minutes, extra) => ({
  id: "s3-turn", type: "turn", title: "Your turn at the Travel Fair", pic: FAIR,
  parts: [
    { title: `Your talk (${minutes} minutes)`, text: "You stand in front of the class. The four Beckers sit in the first row." },
    { title: "The conversation (about 5 minutes)", text: "The Beckers ask questions and you help them. You can ask them, too:", say: ["“What do you like best?”", "“Do you like long walks?”"] },
  ],
  ...extra,
});

/* ---------- at the fair ---------- */

const FAIR_EXTRA = "For the lesson of the Travel Fair. It does not count.";
const HEADS = [{ t: "Travel agent", de: "Wer trägt vor?" }, { t: "Best place", de: "bester Ort" }, { t: "One new thing I know now", de: "Das weiß ich jetzt neu." }, { t: "My stars", de: "meine Sterne" }];
const listen = (extra) => ({
  id: "fair-listen", type: "listen", title: "I listen to the talks", rows: 5, heads: HEADS, extra: FAIR_EXTRA,
  intro: "Listen to the travel agents and to the Beckers. Write only a few words for each talk.",
  introDe: "Höre den Reisebüros und den Beckers zu. Schreibe zu jedem Vortrag nur wenige Wörter.",
  ...extra,
});

/* ---------- the message, the example, done ---------- */

const MESSAGE = {
  type: "scene", title: "The Travel Fair",
  pictures: [FAIR],
  phrase: "Ben: “We’ll book this trip!”",
  result: ["Slide 8: the bag, your reasons and your goodbye", "Your talk, ready for the Travel Fair"],
};
const example = (extra) => ({
  type: "slides", title: "What your last slide looks like",
  slides: [{
    kind: "city", no: 8, title: "Pack your bag!",
    photo: { src: "assets/images/unit3/week7/bruno-suitcase.jpg", alt: "Bruno with a hat and sunglasses on an old suitcase" },
    tips: ["Take a torch because the nights in the national park are dark."], empty: 2,
    lines: [{ label: "Don’t forget:" }, { label: "Goodbye, dear Beckers!" }],
    source: "Picture: worksheet, week 7",
  }],
  sheet: "Download the sheet",
  ...extra,
});
const NEXT = "Next step: make slide 8: the bag, your reasons and your goodbye. Your guide is finished!";
const NEXT_DE = "Erstelle Folie 8: die Tasche, deine Gründe und dein Abschied. Dein Reiseführer ist fertig!";
const DONE_ITEMS = ["Slide 8: the bag, my reasons and my goodbye.", "Talk card 8 is written.", "I gave the whole talk three times."];

/* ======================= START (the LE sheets) ======================= */

const START = {
  message: [{
    ...MESSAGE,
    intro: "The Beckers come to hear your talk. This week you get ready.",
    introDe: "Die Beckers kommen und hören deinen Vortrag. Diese Woche bereitest du dich vor.",
    phraseDe: "Ben: „Wir buchen diese Reise!“",
    resultDe: ["Folie 8: die Tasche, deine Gründe und dein Abschied", "Dein Vortrag, fertig für die Travel Fair"],
  }],
  example: example({
    intro: "This slide is started. Yours gets your own things and your goodbye.",
    introDe: "Diese Folie ist angefangen. Deine bekommt deine eigenen Dinge und deinen Abschied.",
    notes: ["Five things for the bag and three reasons", "A friendly goodbye"],
    notesDe: ["Fünf Dinge für die Tasche und drei Gründe", "Ein freundlicher Abschied"],
    sheetIntro: "For the fair, on paper: / Für die Travel Fair, auf Papier:",
  }),
  steps: [
    [
      whatPics({
        intro: "Sometimes things go wrong. Tap a picture, then its question.",
        introDe: "Manchmal geht etwas schief. Tippe ein Bild an und dann die passende Frage.",
      }),
      {
        id: "s1-match", type: "match", title: "Which answer helps?",
        intro: "At the fair, the Beckers ask surprise questions like these. Find the answers.",
        introDe: "Auf der Travel Fair stellen dir die Beckers solche Überraschungsfragen. Finde die Antworten.",
        pairs: [
          [Q.ill, "Go to a doctor and stay in bed."], [Q.bag, "Go to the police and call your bank."],
          [Q.money, "The beaches are free."], [Q.car, "Stay with the car and drink water."],
        ],
        help: ["Tap a question, then an answer.", "The desert is hot. What do you need there?", "ill: doctor · bag: police · $300: beaches · car: water"],
      },
      {
        id: "s1-answers", type: "frames", title: "Your answers",
        intro: "Now write your answers. The first one is done for you.",
        introDe: "Schreibe jetzt deine Antworten. Die erste ist schon fertig.",
        rows: [
          { pic: WHAT.A.src, q: "“Our bag was stolen.”", text: "Oh no, I’m so sorry! Go to the police and call your bank." },
          { pic: WHAT.C.src, q: "“What if Ben is ill?”", text: "Don’t worry! {}" },
          { pic: WHAT.D.src, q: "“We only have $300 left.”", text: "No problem! {}" },
        ],
        help: ["The answers are on the card before this one.", "Go back and read them again. Then write.", "Don’t worry! Go to a doctor and stay in bed."],
      },
      {
        id: "s1-rain", type: "frames", title: "“What if it rains?”", rules: PANIC, guideLine: guide("start"),
        intro: "Now think of your guide. Finish the answer.",
        introDe: "Denke jetzt an deinen Reiseführer. Ergänze die Antwort.",
        rows: [{ q: "“What if it rains?”", text: "No problem! If it rains in {}, you can {}." }],
        help: ["What can you do inside? Look at your slides.", "A museum, an aquarium, a café, a film studio …", "If it rains in Monterey, you can visit the aquarium."],
      },
    ],
    [
      home({
        intro: "Four things should stay at home! Who wants to take them? Tap a thing, then a name.",
        introDe: "Vier Dinge sollen zu Hause bleiben! Wer will sie mitnehmen? Tippe das Ding und dann den Namen an.",
      }),
      bag({
        count: 5,
        reasons: [
          { because: "it is cold in San Francisco", ok: ["a warm jacket", "a rain jacket"] },
          { because: "the sun is strong", ok: ["sun cream", "a sun hat"] },
          { because: "the desert is hot", ok: ["a water bottle", "a sun hat", "sun cream"] },
        ],
        intro: "Pack five things. Tap them in the right order: they go into the sentences.",
        introDe: "Packe fünf Dinge ein. Tippe sie in der richtigen Reihenfolge an: Sie kommen in die Sätze.",
        help: ["Read the reason first. Then look for the thing.", "Wrong place? Tap the thing in the sentence and it comes out.", "Take a warm jacket because it is cold in San Francisco."],
      }),
      {
        id: "s2-bye", type: "choice", open: true, title: "Say goodbye", cols: 1,
        intro: "Choose a word for your goodbye.",
        introDe: "Verabschiede dich. Wähle ein Wort.",
        items: [{ q: "Goodbye, dear Beckers! Have a … trip!", options: ["great", "exciting", "safe"] }],
        after: NEXT, afterDe: NEXT_DE,
      },
      card8("start", {
        intro: "Write three to five words on card 8.",
        introDe: "Schreibe drei bis fünf Wörter auf Karte 8.",
      }),
    ],
    [
      lastCheck({
        intro: "Tick what is true.", introDe: "Letzte Prüfung. Hake ab.",
        itemsDe: ["Folie 8 ist fertig. Mein Reiseführer hat acht Folien.", "Ich habe notiert, woher meine Fotos sind.", "Meine Karten 1 bis 8 liegen in der richtigen Reihenfolge."],
      }),
      {
        id: "s3-lines", type: "frames", title: "First and last sentence",
        intro: "Finish the first sentence. Then learn both by heart.",
        introDe: "Ergänze den ersten Satz. Lerne dann beide auswendig.",
        rows: [
          { q: "First sentence", text: "Welcome to {}! My name is {}." },
          { q: "Last sentence", text: "Thank you for listening! Do you have any questions?" },
        ],
        help: ["The first gap is the name of your travel agency (week 2).", "Close your eyes and say both sentences.", "Welcome to Golden Bear Travel! My name is Mia."],
      },
      wholeTalk("start", {
        goal: 120,
        intro: "Set the timer. Give the whole talk three times.",
        introDe: "Stelle den Timer. Halte den ganzen Vortrag dreimal.",
        tries: [
          { name: "First try", think: "Speak slowly and clearly.", de: "langsam und deutlich sprechen" },
          { name: "Second try", think: "Look up. Look at a chair or a window.", de: "hochschauen: zu einem Stuhl oder zum Fenster" },
          { name: "Third try", think: "Smile. Then answer three questions of the Beckers.", de: "lächeln, dann drei Fragen der Beckers beantworten" },
        ],
      }),
      turn("2", {
        intro: "This is what happens on the day.",
        introDe: "So läuft der Tag ab.",
        parts: [
          { title: "Your talk (2 minutes)", text: "You stand in front of the class. The four Beckers sit in the first row.", de: "Dein Vortrag: Du stehst vor der Klasse. Die vier Beckers sitzen in der ersten Reihe." },
          { title: "The conversation (about 5 minutes)", text: "The Beckers ask questions and you help them. You can ask them, too:", say: ["“What do you like best?”", "“Do you like long walks?”"], de: "Das Gespräch: Die Beckers stellen Fragen und du hilfst ihnen. Du darfst sie auch etwas fragen." },
        ],
      }),
    ],
  ],
  doneWhen: {
    title: "Done when",
    intro: "Look at your guide and your cards. Tick what is true.",
    introDe: "Schau dir deinen Reiseführer und deine Karten an. Hake ab, was stimmt.",
    items: DONE_ITEMS,
    itemsDe: ["Folie 8: die Tasche, meine Gründe und mein Abschied.", "Karte 8 ist geschrieben.", "Ich habe den ganzen Vortrag dreimal gehalten."],
  },
  canDoLabel: "At the fair",
  canDo: [
    listen({ extra: `${FAIR_EXTRA} / Für die Stunde der Travel Fair.` }),
    {
      id: "fair-book", type: "frames", title: "My booking", extra: `${FAIR_EXTRA} / Für die Stunde der Travel Fair.`,
      intro: "Which trip would you like to book? Finish the sentences.",
      introDe: "Welche Reise möchtest du buchen? Ergänze die Sätze.",
      rows: [
        { q: "My booking", text: "I’d like to book the trip with {} because {}." },
        { q: "One friendly sentence for a travel agent (photos, tips, voice, jokes)", text: "I liked your {}." },
      ],
      help: ["Look at your stars. Which talk was the best?", "The first gap is the name of the travel agent.", "I’d like to book the trip with Emma because I want to see the sea lions. I liked your jokes."],
    },
  ],
};

/* ======================= G-KURS ======================= */

const G = {
  message: [{
    ...MESSAGE,
    intro: "The Beckers come to hear your talk and to ask their questions. This week you get ready.",
    introDe: "Die Beckers kommen, hören deinen Vortrag und stellen Fragen. Diese Woche bereitest du dich vor.",
  }],
  example: example({
    intro: "This slide is started. Yours gets your own things, your reasons and your goodbye.",
    introDe: "Diese Folie ist angefangen. Deine bekommt deine eigenen Dinge, deine Gründe und deinen Abschied.",
    notes: ["Six things for the bag, with a reason for three of them", "A friendly goodbye in two sentences"],
    sheetIntro: "For the fair, on paper:",
  }),
  steps: [
    [
      whatPics({
        intro: "Sometimes things go wrong. At the fair, the Beckers ask you surprise questions. Which picture is it?",
        introDe: "Manchmal geht etwas schief. Auf der Travel Fair stellen dir die Beckers Überraschungsfragen. Welches Bild passt?",
      }),
      {
        id: "s1-answers", type: "gaps", box: true, title: "Helpful answers",
        intro: "Complete the answers.",
        introDe: "Ergänze die Antworten.",
        rows: [
          { ...WHAT.C, tag: null, place: Q.ill, text: "Don’t worry! If Ben is ill, you can go to a {doctor}. Then he should stay in {bed} for a day." },
          { ...WHAT.A, tag: null, place: Q.bag, text: "Oh no, I’m so sorry! You should go to the {police} and call your {bank}." },
          { ...WHAT.D, tag: null, place: Q.money, text: "No problem! The {beaches} are free. You can also have a {picnic} and not go to a restaurant." },
          { ...WHAT.B, tag: null, place: Q.car, text: "Don’t worry! If your car breaks down, stay with the {car}, drink {water} and call for help." },
        ],
        help: ["Tap a gap, then tap a word.", "Start with the easy ones: who helps you when you are ill?", "doctor, bed · police, bank · beaches, picnic · car, water"],
      },
      {
        id: "s1-rain", type: "write", title: "“What if it rains?”", rules: PANIC, guideLine: guide("g"),
        intro: "Now think of your guide. Answer this question.",
        introDe: "Denke jetzt an deinen Reiseführer. Beantworte die Frage.",
        minEach: 8,
        questions: [{ q: "“What if it rains?”", hint: "No problem! If it rains in …, you can …" }],
        help: ["What can you do inside? Look at your slides.", "A museum, an aquarium, a café, a film studio …", "No problem! If it rains in Monterey, you can visit the aquarium."],
      },
    ],
    [
      home({
        intro: "Four things should stay at home! Who wants to take them? Tap a thing, then a name.",
        introDe: "Vier Dinge sollen zu Hause bleiben! Wer will sie mitnehmen?",
      }),
      bag({
        count: 6, reasons: 3,
        intro: "Pack six things. Give a reason for three of them. Think of your four places.",
        introDe: "Packe sechs Dinge ein. Begründe drei davon. Denke an deine vier Orte.",
        help: ["Tap a thing and it goes into the bag. Tap it again and it comes out.", "Is it cold, hot, foggy or dark at your places?", "Take a warm jacket because it is foggy in San Francisco."],
      }),
      {
        id: "s2-bye", type: "write", title: "Say goodbye",
        intro: "Say goodbye to the Beckers. Write two sentences.",
        introDe: "Verabschiede dich von den Beckers. Schreibe zwei Sätze.",
        short: true, minEach: 4,
        questions: [{ q: "", hint: "Goodbye, dear Beckers! Have a … trip!" }, { q: "", hint: "Don’t forget to …" }],
        help: ["Which word fits your trip: great, exciting, safe, sunny?", "Think of something they should do there or send you.", "Goodbye, dear Beckers! Have an exciting trip! Don’t forget to send me a postcard."],
        after: NEXT,
      },
      card8("g", {
        intro: "Now write talk card 8: not more than five key words.",
        introDe: "Schreibe jetzt Karte 8: höchstens fünf Stichwörter.",
      }),
    ],
    [
      lastCheck({ intro: "Tick what is true.", introDe: "Letzte Prüfung. Hake ab." }),
      {
        id: "s3-lines", type: "write", title: "First and last sentence",
        intro: "Write them down. Then learn them by heart.",
        introDe: "Schreibe deinen ersten und deinen letzten Satz auf. Lerne sie dann auswendig.",
        short: true, minEach: 4,
        questions: [{ q: "First sentence", hint: "Welcome to …! My name is …" }, { q: "Last sentence", hint: "Thank you for listening! …" }],
        help: ["The first sentence has the name of your travel agency (week 2).", "The last one is friendly and asks for questions.", "Thank you for listening! Do you have any questions?"],
      },
      wholeTalk("g", {
        goal: [120, 180],
        intro: "Set the timer. Give the whole talk three times.",
        introDe: "Stelle den Timer. Halte den ganzen Vortrag dreimal.",
      }),
      turn("2 to 3", { intro: "This is what happens on the day.", introDe: "So läuft der Tag ab." }),
    ],
  ],
  doneWhen: {
    title: "Done when",
    intro: "Look at your guide and your cards. Tick what is true.",
    introDe: "Schau dir deinen Reiseführer und deine Karten an. Hake ab, was stimmt.",
    items: DONE_ITEMS,
  },
  canDoLabel: "At the fair",
  canDo: [
    listen(),
    {
      id: "fair-book", type: "write", title: "My booking", extra: FAIR_EXTRA,
      intro: "Which trip would you like to book? Write two sentences, and one friendly sentence for a travel agent.",
      introDe: "Welche Reise möchtest du buchen? Schreibe zwei Sätze und einen freundlichen Satz für eine Mitschülerin oder einen Mitschüler.",
      short: true, minEach: 4,
      questions: [{ q: "My booking", hint: "I’d like to book the trip with … because …" }, { q: "", hint: "The best place is …" }, { q: "For a travel agent", hint: "I liked your …" }],
      help: ["Look at your stars. Which talk was the best?", "Your reason can be a place, a tip or a price.", "I’d like to book the trip with Emma because I want to see the sea lions."],
    },
  ],
};

/* ======================= E-KURS ======================= */

const E = {
  message: [{ ...MESSAGE, intro: "The Beckers come to hear your talk and to ask surprise questions. This week you get ready." }],
  example: example({
    intro: "This slide is started. Yours gets your own things, your reasons and your goodbye.",
    notes: ["Eight things for the bag, with a reason for five of them", "A friendly goodbye in two or three sentences"],
    sheetIntro: "For the fair, on paper:",
  }),
  steps: [
    [
      whatPics({ intro: "Sometimes things go wrong. At the fair, the Beckers ask you surprise questions. Match them with the pictures." }),
      {
        id: "s1-answers", type: "write", title: "Helpful answers",
        intro: "Write a helpful answer to each question.",
        short: true, minEach: 8,
        questions: [
          { q: Q.ill, pic: WHAT.C.src, alt: WHAT.C.alt, hint: "Don’t worry! …" },
          { q: Q.bag, pic: WHAT.A.src, alt: WHAT.A.alt, hint: "Oh no, I’m so sorry! …" },
          { q: Q.money, pic: WHAT.D.src, alt: WHAT.D.alt, hint: "No problem! …" },
          { q: Q.car, pic: WHAT.B.src, alt: WHAT.B.alt, hint: "Don’t worry! If …" },
        ],
        help: ["Start friendly, then say what they should do.", "Words you can use: doctor, bed, police, bank, beaches, picnic, water, help.", "Don’t worry! If your car breaks down, stay with the car, drink water and call for help."],
      },
      {
        id: "s1-rain", type: "write", title: "Two questions about your guide", rules: PANIC, guideLine: guide("e"),
        intro: "Now think of your guide. Answer these two questions.",
        minEach: 10,
        questions: [{ q: "“What if it rains?”", hint: "No problem! If it rains in …, you can …" }, { q: "“Which place is the best one for all of us, and why?”", hint: "That’s a good question. I think …" }],
        help: ["What can you do inside? Look at your slides.", "The best place has something for Anna, Thomas, Lena and Ben.", "I think Monterey is the best place for all of you because it is quiet and Ben can see sharks there."],
      },
    ],
    [
      {
        id: "s2-home", type: "write", title: "What should stay at home?", figure: PACK,
        intro: "Look at the picture. Four things should stay at home! Why? Write two sentences.",
        note: "garden gnome = Gartenzwerg · loudspeaker = Lautsprecher · file = Aktenordner",
        short: true, minEach: 7, phrase: { text: "because", min: 2 },
        questions: [{ q: "", hint: "Ben shouldn’t take … because …" }, { q: "", hint: "Thomas shouldn’t take … because …" }],
        help: ["Who carries what? Choose two of the four things.", "Is it too big, too heavy, too loud? Is it cheaper in California?", "Ben shouldn’t take a tower of burgers because there are burgers everywhere in California."],
      },
      bag({
        count: 8, reasons: 5, ideas: THINGS.map(({ w }) => ({ w })),
        intro: "Pack eight things. Give a reason for five of them. Think of your four places.",
        help: ["Tap a thing and it goes into the bag. Tap it again and it comes out.", "Is it cold, hot, foggy or dark at your places? What can go wrong?", "Take a torch because it is very dark in Joshua Tree at night."],
      }),
      {
        id: "s2-bye", type: "write", title: "Say goodbye", min: 15,
        intro: "Say goodbye to the Beckers in two or three friendly sentences.",
        placeholder: "Goodbye, dear Beckers! …",
        help: ["Wish them something, and give them one last tip.", "Have a … trip! / Don’t forget to … / I hope you …", "Goodbye, dear Beckers! Have a wonderful trip and don’t forget to look at the stars. I hope you come back soon!"],
        after: NEXT,
      },
      card8("e", { intro: "Now write talk card 8: not more than five key words." }),
    ],
    [
      lastCheck({ intro: "Tick what is true." }),
      {
        id: "s3-lines", type: "write", title: "First and last sentence",
        intro: "Write them down. Then learn them by heart.",
        short: true, minEach: 4,
        questions: [{ q: "First sentence", hint: "Welcome to …" }, { q: "Last sentence", hint: "Thank you …" }],
        help: ["The first sentence should make everybody look up.", "The last one is friendly and asks for questions.", "Thank you for listening! Do you have any questions?"],
      },
      wholeTalk("e", {
        goal: 180,
        intro: "Set the timer. Give the whole talk three times.",
        after: "Finished early? Think of one more surprise question for your own guide and answer it aloud.",
      }),
      turn("3", { intro: "This is what happens on the day." }),
    ],
  ],
  doneWhen: {
    title: "Done when",
    intro: "Look at your guide and your cards. Tick what is true.",
    items: DONE_ITEMS,
  },
  canDoLabel: "At the fair",
  canDo: [
    listen({ heads: HEADS.map(({ t }) => ({ t })), introDe: undefined }),
    {
      id: "fair-book", type: "write", title: "My booking", extra: FAIR_EXTRA,
      intro: "Which trip would you like to book? Write three sentences. Give two reasons.",
      minEach: 6,
      questions: [{ q: "My booking", hint: "I’d like to book the trip with … because …" }, { q: "One friendly sentence for a travel agent", hint: "I liked the way you …" }],
      help: ["Look at your stars. Which talk was the best?", "Two reasons: a place, a tip, a price, the voice of the travel agent.", "I’d like to book the trip with Emma because I want to see the sea lions. Her plan is also cheaper than the others."],
    },
  ],
};

// the place cards open beside the bag (they are no card of this week)
for (const [level, L] of Object.entries({ g: G, e: E })) {
  L.steps.flat().find((t) => t.id === "s2-bag").showText = [placeCards(level, { from: null })];
}

export default {
  unit: "california",
  id: "presentation",
  week: 9,
  competence: "Presentation",
  title: "The Travel Fair",
  stamp: "CALIFORNIA · WEEK 9",
  levels: { start: START, g: G, e: E },
  sheet: {
    sheets: {
      start: "assets/pdf/unit3/week9-listen-start.pdf",
      g: "assets/pdf/unit3/week9-listen-g.pdf",
      e: "assets/pdf/unit3/week9-listen-e.pdf",
    },
    file: "Travel_Fair_listening_sheet.pdf",
    icon: "paper",
  },
  plan: UNIT3_PLAN(),
};
