/**
 * Unit 3 · Week 7 · Writing — "The most boring postcard".
 * The teacher's worksheets, page for page ("Instructions Unit 3/
 * Woche7_Writing_LE|GKurs|EKurs.pdf"); texts and tasks as printed there:
 *
 *   Message  the beach in Santa Cruz: Thomas reads, everybody sleeps
 *   Example  slide 6, started
 *   Step 1   worksheet 1: the two postcards, "nice", the four parts, the
 *            linking words
 *   Step 2   worksheet 2: better words, linking words, Thomas's new postcard
 *   Step 3   the place cards, then worksheet 3: my fourth place, the plan,
 *            the text to the Beckers; the extra sheet "Help for writers"
 *            opens beside the writing tasks
 *   Done     the sheet's check and slide 6
 *   Can do   "Finished early?"
 *
 * The result of the week: slide 6, the last place of the route.
 */

import { UNIT3_PLAN } from "./california-shared.js";
import { PLACE_CARDS, PLACE_SHEET, ROUTE, placeCards } from "./california-places.js";

const IMG = "assets/images/unit3/week7/";
const img = (name, alt) => ({ src: `${IMG}${name}.jpg`, alt });

const BORING = {
  ...img("boring", "On the beach in Santa Cruz, Thomas reads his postcard aloud: “It was nice. The beach was nice …” Anna, Lena, Ben and a sea lion are asleep."),
  w: 1600, h: 658,
};
const PIC = {
  A: { ...img("better-a", "Ben and Lena scream on a red roller coaster"), tag: "A" },
  B: { ...img("better-b", "Ben eats fries, a seagull wants them"), tag: "B" },
  C: { ...img("better-c", "Lena next to sea lions, their mouths open"), tag: "C" },
  D: { ...img("better-d", "Anna stands in the sea and is very cold"), tag: "D" },
};

/* ---------- the postcards ---------- */

const STAMP = { thomas: `${IMG}stamp-bridge.jpg`, lena: `${IMG}stamp-coast.jpg` };
const THOMAS = "yesterday we were in Santa Cruz. It was {nice}. The beach was {nice}. The weather was {nice}. There was a roller coaster. It was old. We ate something. It was {nice}. There were animals. They were {nice}, too.";
// {linking words}; #- = counts either way
const LENA = {
  start: [
    "you should visit Santa Cruz {because} it has a great beach.",
    "{First}, you can ride an old roller coaster. {Then} you can look for noisy sea lions.",
    "You can eat hot fries.",
    "The water is very cold, {so} you should swim near a lifeguard.",
  ],
  g: [
    "you should visit Santa Cruz {because} it has a big beach and a park with rides right by the sea.",
    "{First}, you can walk around the park. It is free, {but} you pay for the rides. The roller coaster is over 100 years old and very exciting. Dad screamed the whole time! {Then} you can look for noisy sea lions.",
    "{If} you are hungry, you can eat hot fries on the beach. Hold them with both hands {because} the seagulls are fast!",
    "The water is very cold, {so} you should only swim near a lifeguard. You will love it!",
  ],
  e: [
    "you should visit Santa Cruz {because} it has a wide beach {and#-} an amusement park right by the sea.",
    "{First}, you can walk around the park. It is free, {so} you only pay for the rides. {If} you are brave, try the Giant Dipper, a wooden roller coaster that was built in 1924. Dad screamed the whole time! {After that}, you can walk along the pier {and#-} look for noisy sea lions.",
    "{When} you are hungry, you can eat hot garlic fries on the beach. {However}, the seagulls are fast thieves. One of them stole Ben’s fries!",
    "The water is freezing cold, {so} you should only swim for a short time {and#-} stay near a lifeguard. You will love this place!",
  ],
};
const WORDS = {
  start: "roller coaster = Achterbahn · sea lion = Seelöwe · fries = Pommes · lifeguard = Rettungsschwimmer/in",
  g: "roller coaster = Achterbahn · sea lion = Seelöwe · seagull = Möwe · lifeguard = Rettungsschwimmer/in",
  e: "roller coaster = Achterbahn · brave = mutig · sea lion = Seelöwe · garlic = Knoblauch · thief = Dieb · lifeguard = Rettungsschwimmer/in",
};
const plain = (t) => t.replace(/\{([^}#]+)(#[\dx-])?\}/g, "$1");
const thomasCard = { dear: "Dear Julia,", text: [plain(THOMAS)], sign: "Thomas", stamp: STAMP.thomas };
const lenaCard = (level) => ({ dear: "Dear Julia,", text: LENA[level].map(plain), numbers: true, sign: "Lena", stamp: STAMP.lena });

const cards = (level, extra) => ({
  id: "s1-cards", type: "postcard", title: "Two postcards to Julia", toolName: "postcards",
  cards: [thomasCard, lenaCard(level)], words: WORDS[level], ...extra,
});
const nice = (extra) => ({
  id: "s1-nice", type: "mark", title: "Nice, nice, nice", look: "postcard", stamp: STAMP.thomas,
  dear: "Dear Julia,", texts: [{ text: THOMAS }], sign: "Thomas",
  help: [
    "Read the card sentence by sentence. Tap a word again to take the line away.",
    "It is in the first line, and in the last sentence too.",
    "Thomas writes “nice” five times.",
  ],
  ...extra,
});
const parts = (level, extra) => ({
  id: "s1-parts", type: "match", title: "Four parts", beside: { type: "postcard", cards: [lenaCard(level)] },
  pairs: [["Why should you go there?", "Part 1"], ["What can you do there?", "Part 2"], ["What can you eat?", "Part 3"], ["How do you stay safe?", "Part 4"]],
  help: [
    "Tap a question, then a part. The numbers are on Lena’s card.",
    "“Eat” is easy: look for food. “Stay safe”: look for the lifeguard.",
    "Why? 1 · Do? 2 · Eat? 3 · Safe? 4",
  ],
  ...extra,
});
const links = (level, extra) => ({
  id: "s1-links", type: "mark", title: "Words that connect", look: "postcard", stamp: STAMP.lena,
  dear: "Dear Julia,", texts: LENA[level].map((text, i) => ({ tag: String(i + 1), text })), sign: "Lena",
  ...extra,
});

/* ---------- the example, the plan, the help sheet ---------- */

const example = (extra) => ({
  type: "slides", title: "What your slide looks like",
  slides: [{
    kind: "city", no: 6, title: "Monterey",
    photo: { src: "assets/images/unit3/week5/place-mo.jpg", alt: "Bruno at the big window of an aquarium, sharks behind the glass" },
    text: ["Dear Beckers,", "you should visit Monterey because it has a beautiful, quiet coast. First, Anna can walk along the sea. Then …"], empty: 3,
    source: "Picture: place card, week 5",
  }],
  sheet: "Download the place cards",
  ...extra,
});

const BOXES = [
  { q: "Why go there?" }, { q: "What can you do?" }, { q: "What can you eat?" }, { q: "How do you stay safe?" },
];
const BOXES_DE = ["Warum dorthin?", "Was kann man tun?", "Was kann man essen?", "Wie bleibt man sicher?"].map((de, i) => ({ ...BOXES[i], de }));
const place = (level, extra) => ({
  id: "s3-place", type: "place", title: "My fourth place", showText: "s3-cards",
  cards: PLACE_CARDS[level], stop: 2, route: ROUTE, ask: "plan", label: "My fourth place",
  taken: [{ section: "grammar", id: "s3-place", label: "slide 4" }, { section: "listening", id: "s3-place", label: "slide 5" }],
  boxes: level === "e" ? BOXES : BOXES_DE,
  help: [
    "Your fourth place is the last stop on your route (week 2). Its place card has the ideas (“Show the place card”).",
    "Only one or two words in a box. No food on the card? Take a picnic, ice cream or a burger.",
    "Monterey: quiet coast / sea otters, aquarium / soup in bread / big waves",
  ],
  ...extra,
});
const PLAN = { boxes: BOXES, from: "s3-place" };

const HELP_SHEET = {
  start: {
    type: "phrases", title: "Help for writers", toolName: "help sheet",
    parts: [
      { title: "Start your sentences", de: "Satzanfänge", rows: [
        ["Why?", null, "because it has a great beach / tall trees / wild animals."],
        ["Do", null, "walk … · take photos of … · visit … · look for …"],
        ["Eat", null, "tacos · pizza · ice cream · a burger · a picnic"],
        ["Stay safe", null, "The water is cold, so you should …\nThe sun is hot, so you should …"],
      ] },
      { title: "Connect your sentences", de: "Bindewörter", rows: [
        ["because", "weil", "Go to the pier because you can see sea lions there."],
        ["so", "deshalb", "The water is cold, so you should take a warm jumper."],
        ["first", "zuerst", "First, you can walk along the beach."],
        ["then", "dann", "Then you can go to the pier."],
      ] },
      { title: "Don’t say “nice”. Say …", de: "Bessere Wörter", rows: [
        ["a place", "Orte", "beautiful (schön) · famous (berühmt) · quiet (ruhig)"],
        ["food", "Essen", "delicious (lecker) · fresh (frisch) · hot (heiß)"],
        ["activities", "Aktivitäten", "exciting (aufregend) · funny (lustig) · free (kostenlos)"],
        ["weather and water", "Wetter und Wasser", "sunny (sonnig) · foggy (neblig) · boiling hot (sehr heiß)"],
      ] },
    ],
  },
  g: {
    type: "phrases", title: "Help for writers", toolName: "help sheet",
    parts: [
      { title: "Start your sentences", de: "Satzanfänge", rows: [
        ["Why go there?", null, "you should visit … because it has …"],
        ["What can you do?", null, "First, Anna can … Then Thomas can …\nLena, you can …"],
        ["What can you eat?", null, "Ben, you can eat …\nIf you are hungry, …"],
        ["How do you stay safe?", null, "The … is …, so you should …\nDon’t … because …"],
      ] },
      { title: "Connect your sentences", de: "Bindewörter", rows: [
        ["because", "weil", "Go to the pier because you can see sea lions there."],
        ["so", "deshalb", "The water is cold, so you should take a warm jumper."],
        ["but", "aber", "The park is free, but you pay for the rides."],
        ["if", "wenn, falls", "If you are hungry, buy some fries."],
        ["first", "zuerst", "First, you can walk along the beach."],
        ["then", "dann", "Then you can go to the pier."],
      ] },
      { title: "Don’t say “nice”. Say …", de: "Bessere Wörter", rows: [
        ["a place", "Orte", "beautiful (schön) · famous (berühmt) · quiet (ruhig) · huge (riesig) · wild (wild)"],
        ["food", "Essen", "delicious (lecker) · fresh (frisch) · hot (heiß) · sweet (süß)"],
        ["activities", "Aktivitäten", "exciting (aufregend) · funny (lustig) · free (kostenlos) · easy (einfach)"],
        ["weather and water", "Wetter und Wasser", "sunny (sonnig) · foggy (neblig) · boiling hot (sehr heiß) · freezing cold (eiskalt)"],
      ] },
    ],
  },
  e: {
    type: "phrases", title: "Help for writers", toolName: "help sheet",
    parts: [
      { title: "Start your sentences", rows: [
        ["Why go there?", null, "You should visit … because …\nThere is no better place for …"],
        ["What can you do?", null, "First, Anna can …, and Thomas can …\nIf you like music, Lena, you will love …"],
        ["What can you eat?", null, "When Ben is hungry, he can …\nThe … there is delicious."],
        ["How do you stay safe?", null, "The … can be dangerous, so …\nHowever, you should never …"],
      ] },
      { title: "Connect your sentences", rows: [
        ["because", null, "Go to the pier because you can see sea lions there."],
        ["so", null, "The water is cold, so you should take a warm jumper."],
        ["but", null, "The park is free, but you pay for the rides."],
        ["if", null, "If you are hungry, buy some fries."],
        ["first", null, "First, you can walk along the beach."],
        ["then", null, "Then you can go to the pier."],
        ["after that", null, "After that, you can have a picnic."],
        ["however", null, "The beach is great. However, the water is cold."],
      ] },
      { title: "Don’t say “nice”. Say …", rows: [
        ["a place", null, "beautiful · famous · quiet · huge · wild"],
        ["food", null, "delicious · fresh · hot · sweet"],
        ["activities", null, "exciting · funny · free · easy"],
        ["weather and water", null, "sunny · foggy · boiling hot · freezing cold"],
      ] },
    ],
  },
};

const LINKS_G = ["because", "so", "but", "if", "first", "then"];
const LINKS_E = [...LINKS_G, "after that", "however", "when"];

const MESSAGE = {
  type: "scene", title: "The most boring postcard",
  pictures: [BORING],
  phrase: "Thomas: “It was nice. The beach was nice …”",
  result: ["Slide 6: your fourth place, in a text that nobody sleeps through"],
};
const NEXT = "Next step: make slide 6: your text and a photo. Your teacher reads this text closely.";
const NEXT_DE = "Erstelle Folie 6: dein Text und ein Foto. Deine Lehrkraft liest diesen Text genau.";

/* ======================= START (the LE sheets) ======================= */

const START = {
  message: [{
    ...MESSAGE,
    intro: "Thomas reads his postcard aloud. This week you write a better text.",
    introDe: "Thomas liest seine Postkarte vor. Diese Woche schreibst du einen besseren Text.",
    phraseDe: "Thomas: „Es war schön. Der Strand war schön …“",
    resultDe: ["Folie 6: dein vierter Ort, in einem Text, bei dem niemand einschläft"],
  }],
  example: example({
    intro: "This slide is started. Yours gets your fourth place and your own text.",
    introDe: "Diese Folie ist angefangen. Deine bekommt deinen vierten Ort und deinen eigenen Text.",
    notes: ["A photo of your fourth place and where it is from", "A text in four parts: why, do, eat, stay safe"],
    notesDe: ["Ein Foto von deinem vierten Ort und woher es ist", "Ein Text in vier Teilen: warum, tun, essen, sicher bleiben"],
    sheetIntro: "Your place cards: / Deine Ortskarten:",
  }),
  steps: [
    [
      cards("start", {
        intro: "Read Dad’s postcard. Then read Lena’s. Which one is better?",
        introDe: "Lies Papas Postkarte. Lies dann Lenas Postkarte. Welche ist besser?",
      }),
      nice({
        intro: "Read Dad’s postcard. Tap the word “nice” every time.",
        introDe: "Lies Papas Postkarte. Tippe jedes Mal auf das Wort „nice“. Wie oft steht es da?",
        ask: { q: "How many times?", answer: 5 },
      }),
      parts("start", {
        intro: "Lena’s postcard has four parts. Which part answers the question?",
        introDe: "Lenas Postkarte hat vier Teile. Welcher Teil beantwortet die Frage?",
      }),
      links("start", {
        intro: "Underline these four words in Lena’s postcard: because · First · so · Then",
        introDe: "Unterstreiche diese vier Wörter in Lenas Postkarte. Sie verbinden Sätze.",
        help: [
          "Tap a word to underline it. Tap again to take the line away.",
          "One word is in part 1, two are in part 2, one is in part 4.",
          "because it has a great beach · First, you can … · Then you can … · so you should …",
        ],
      }),
    ],
    [
      {
        id: "s2-words", type: "gaps", box: true, title: "Better than “nice”",
        intro: "Look at the pictures. Tap the right word.",
        introDe: "Schau dir die Bilder an. Tippe das richtige Wort an.",
        note: "delicious = lecker · exciting = aufregend · freezing cold = eiskalt · noisy = laut",
        rows: [
          { ...PIC.A, text: "The roller coaster is {exciting}." },
          { ...PIC.B, text: "The fries are {delicious}." },
          { ...PIC.C, text: "The sea lions are {noisy}." },
          { ...PIC.D, text: "The water is {freezing cold}." },
        ],
        help: [
          "Look at the faces. How do Ben, Lena and Anna feel?",
          "The sea lions open their mouths. Are they quiet?",
          "exciting · delicious · noisy · freezing cold",
        ],
      },
      {
        id: "s2-links", type: "gaps", pick: true, title: "Connect the sentences",
        intro: "Tap the right word.",
        introDe: "Tippe das richtige Wort an.",
        note: "because = weil · but = aber · if = wenn · so = deshalb · then = dann",
        text: "The walk along the beach is free, {so|because} Anna loves it.\nYou should try the roller coaster {because|but} it is exciting.\nThe beach is beautiful, {but|so} the water is freezing cold.\n{If|But} you want to see sea lions, you should go to the pier.\nBen bought some fries. {Then|Because} a seagull stole them.",
        help: [
          "Say the sentence in German with the German word. Does it fit?",
          "“because” gives the reason. “so” says what happens because of it.",
          "so · because · but · If · Then",
        ],
      },
      {
        id: "s2-post", type: "frames", title: "Help Thomas!", look: "postcard", stamp: STAMP.thomas, dear: "Dear Julia,", sign: "Thomas",
        intro: "Finish Thomas’s new postcard.",
        introDe: "Schreibe Thomas’ neue Postkarte zu Ende.",
        note: "Ideas: the beach is long · we went on the roller coaster · we saw sea lions · Anna didn’t swim",
        rows: [
          { text: "Santa Cruz is great because {}." },
          { text: "First, we {}." },
          { text: "Then we {}." },
          { text: "The water was freezing cold, so {}." },
        ],
        help: [
          "The ideas are in the right order. Copy them into the sentences.",
          "“we” is already there: write only “went on the roller coaster”.",
          "Santa Cruz is great because the beach is long.",
        ],
      },
    ],
    [
      placeCards("start", {
        intro: "Find your last place. Read its card.",
        introDe: "Finde deinen letzten Ort. Lies seine Karte.",
      }),
      place("start", {
        intro: "Choose your last place. Write one or two words in each box.",
        introDe: "Wähle deinen letzten Ort. Schreibe ein oder zwei Wörter in jedes Feld.",
        empty: "Tap your fourth place. / Tippe deinen vierten Ort an.",
      }),
      {
        id: "s3-text", type: "frames", title: "Your text", look: "letter", dear: "Dear Beckers,", plan: PLAN,
        place: { from: "s3-place", cards: PLACE_CARDS.start }, showText: [HELP_SHEET.start, "s3-cards"],
        intro: "Finish your text to the Beckers.",
        introDe: "Schreibe deinen Text an die Beckers zu Ende.",
        rows: [
          { text: "you should visit {@} because {}." },
          { text: "First, you can {}." },
          { text: "Then you can {}." },
          { text: "Ben, you can eat {}." },
          { text: "The {} is {}, so you should {}." },
        ],
        help: [
          "Your four boxes are over the text. The help sheet has more words.",
          "Last sentence: what is dangerous there? The sun, the water, the desert? What should they do?",
          "The sun is hot, so you should use sun cream.",
        ],
        after: NEXT, afterDe: NEXT_DE,
      },
    ],
  ],
  doneWhen: {
    title: "Done when",
    intro: "Look at your text and your slide. Tick what is true.",
    introDe: "Schau dir deinen Text und deine Folie an. Hake ab, was stimmt.",
    items: ["All sentences are finished.", "I read my text aloud.", "Slide 6: my text and a photo."],
    itemsDe: ["Alle Sätze sind fertig.", "Ich habe meinen Text laut gelesen.", "Folie 6: mein Text und ein Foto."],
  },
  canDo: {
    id: "cando", type: "done-when", title: "Finished early?",
    intro: "Read your text aloud and record it on your iPad.",
    introDe: "Lies deinen Text laut und nimm ihn auf dem iPad auf.",
    items: ["I recorded my text.", "I listened to it."],
    itemsDe: ["Ich habe meinen Text aufgenommen.", "Ich habe ihn angehört."],
  },
};

/* ======================= G-KURS ======================= */

const G = {
  message: [{
    ...MESSAGE,
    intro: "Thomas reads his postcard aloud, and everybody falls asleep. This week you write a better text.",
    introDe: "Thomas liest seine Postkarte vor, und alle schlafen ein. Diese Woche schreibst du einen besseren Text.",
  }],
  example: example({
    intro: "This slide is started. Yours gets your fourth place and your own text.",
    introDe: "Diese Folie ist angefangen. Deine bekommt deinen vierten Ort und deinen eigenen Text.",
    notes: ["A photo of your fourth place and where it is from", "70 to 80 words in four parts: why, do, eat, stay safe", "At least four linking words, and no “nice”"],
    sheetIntro: "Your place cards:",
  }),
  steps: [
    [
      cards("g", {
        intro: "Read both postcards. Which one is better, and why?",
        introDe: "Lies beide Postkarten. Welche ist besser und warum?",
      }),
      nice({
        intro: "Tap the word “nice” in Thomas’s postcard every time. How often does he write it?",
        introDe: "Tippe in Thomas’ Postkarte jedes Mal auf das Wort „nice“. Wie oft schreibt er es?",
        ask: { q: "How often?", answer: 5 },
      }),
      {
        id: "s1-tell", type: "write", title: "What does Thomas not tell Julia?", beside: { type: "postcard", cards: [thomasCard] },
        intro: "Write one sentence.",
        introDe: "Was erzählt er Julia nicht? Schreibe einen Satz.",
        short: true, minEach: 6,
        questions: [{ q: "", hint: "He doesn’t say what / why …" }],
        help: [
          "Read “We ate something.” What would you like to know?",
          "Other things are missing too: which animals? Why was it nice?",
          "He doesn’t say what they ate.",
        ],
      },
      parts("g", {
        intro: "Lena’s postcard has four parts. Which part answers the question?",
        introDe: "Lenas Postkarte hat vier Teile. Welcher Teil beantwortet die Frage?",
      }),
      links("g", {
        intro: "Underline these linking words: because (2x) · but · First · If · so · Then",
        introDe: "Unterstreiche diese Bindewörter in Lenas Postkarte. Sie verbinden Sätze.",
        help: [
          "Tap a word to underline it. Tap again to take the line away.",
          "Part 2 has three of them, part 3 has two.",
          "1: because · 2: First, but, Then · 3: If, because · 4: so",
        ],
      }),
    ],
    [
      {
        id: "s2-words", type: "gaps", title: "Better than “nice”",
        intro: "Look at the pictures. Write a better word than “nice”.",
        introDe: "Schau dir die Bilder an. Schreibe ein besseres Wort als „nice“.",
        note: "Words: delicious (lecker) · exciting (aufregend) · freezing cold (eiskalt) · noisy (laut)",
        rows: [
          { ...PIC.A, text: "The roller coaster is {exciting}." },
          { ...PIC.B, text: "The fries are {delicious}." },
          { ...PIC.C, text: "The sea lions are {noisy}." },
          { ...PIC.D, text: "The water is {freezing cold}." },
        ],
        help: [
          "Look at the faces. How do Ben, Lena and Anna feel?",
          "The sea lions open their mouths. Are they quiet?",
          "exciting · delicious · noisy · freezing cold",
        ],
      },
      {
        id: "s2-links", type: "gaps", box: true, title: "Connect the sentences",
        intro: "Complete the sentences. Use each linking word once.",
        introDe: "Ergänze die Sätze. Benutze jedes Bindewort einmal.",
        note: "because = weil · but = aber · if = wenn · so = deshalb · then = dann",
        text: "The walk along the beach is free, {so} Anna loves it.\nYou should try the roller coaster {because} it is exciting.\nThe beach is beautiful, {but} the water is freezing cold.\n{If} you want to see sea lions, you should go to the pier.\nBen bought some fries. {Then} a seagull stole them.",
        help: [
          "Two gaps start a sentence. Which two words have a capital letter?",
          "“because” gives the reason. “so” says what happens because of it.",
          "so · because · but · If · Then",
        ],
      },
      {
        id: "s2-post", type: "letter", title: "Help Thomas!", look: "postcard", stamp: STAMP.thomas, dear: "Dear Julia,", sign: "Thomas",
        showText: [HELP_SHEET.g],
        intro: "Write a better postcard in three sentences. Don’t use “nice”.",
        introDe: "Schreibe eine bessere Postkarte mit drei Sätzen. Benutze „nice“ nicht.",
        placeholder: "Santa Cruz is great because … First, we … The water is …, so …",
        goals: { sentences: 3, avoid: "nice" },
        help: [
          "Start each sentence like this: Santa Cruz is great because … / First, we … / The water is …, so …",
          "Take the better words from the pictures: exciting, delicious, noisy, freezing cold.",
          "Santa Cruz is great because the roller coaster is exciting.",
        ],
      },
    ],
    [
      placeCards("g", {
        intro: "Find your last place and read its card.",
        introDe: "Finde deinen letzten Ort und lies seine Karte.",
      }),
      place("g", {
        intro: "Choose your last place. Plan your text. Write only notes.",
        introDe: "Wähle deinen letzten Ort. Plane deinen Text. Schreibe nur Stichpunkte.",
        empty: "Tap your fourth place.",
      }),
      {
        id: "s3-text", type: "letter", title: "Your text", look: "letter", dear: "Dear Beckers,", plan: PLAN,
        showText: [HELP_SHEET.g, "s3-cards"],
        intro: "Write your text to the Beckers: 70 to 80 words, four parts, at least four linking words.",
        introDe: "Schreibe deinen Text an die Beckers: 70 bis 80 Wörter, vier Teile, mindestens vier Bindewörter.",
        placeholder: "you should visit … because …",
        goals: { min: 70, max: 80, links: { words: LINKS_G, min: 4 }, avoid: "nice" },
        help: [
          "Write two sentences for each box of your plan. The help sheet has the first words.",
          "Read Lena’s postcard again (Step 1). Your text has the same four parts.",
          "you should visit Monterey because it has a quiet coast. First, Anna can walk along the sea. It is free, but you pay for the aquarium.",
        ],
        after: NEXT,
      },
    ],
  ],
  doneWhen: {
    title: "Done when",
    intro: "Look at your text and your slide. Tick what is true.",
    introDe: "Schau dir deinen Text und deine Folie an. Hake ab, was stimmt.",
    items: ["My text has four parts, four linking words and a safety tip.", "There is no “nice”, and I read it aloud.", "Slide 6: my text and a photo."],
  },
  canDo: {
    id: "cando", type: "write", title: "Ben’s answer", showText: "s3-cards", min: 15,
    intro: "Write Ben’s answer to your text (two or three sentences).",
    introDe: "Schreibe Bens Antwort auf deinen Text (zwei oder drei Sätze).",
    placeholder: "Hi! Your text is great. I want to …",
    help: ["Ben likes animals, films and food.", "What does he like in your text? What does he ask?", "Hi! I want to see the sea otters. Can we eat burgers there, too?"],
  },
};

/* ======================= E-KURS ======================= */

const E = {
  message: [{
    ...MESSAGE,
    intro: "Thomas reads his postcard aloud, and everybody falls asleep. This week you write a text that keeps them awake.",
  }],
  example: example({
    intro: "This slide is started. Yours gets your fourth place and your own text.",
    notes: ["A photo of your fourth place and where it is from", "100 to 120 words in four parts, with a tip for each Becker", "At least five linking words, and no “nice”"],
    sheetIntro: "Your place cards:",
  }),
  steps: [
    [
      cards("e", { intro: "Read both postcards. What makes Lena’s better?" }),
      {
        id: "s1-tell", type: "write", title: "Why does everybody fall asleep?", beside: { type: "postcard", cards: [thomasCard] },
        intro: "Why does everybody fall asleep when Thomas reads? Give two reasons.",
        short: true, minEach: 5,
        questions: [{ q: "", hint: "He always …" }, { q: "", hint: "He doesn’t say …" }],
        help: [
          "Count the word “nice”. Look at how his sentences start.",
          "“We ate something.” What is missing here?",
          "He always writes “nice”. He doesn’t say what they ate or which animals they saw.",
        ],
      },
      parts("e", { intro: "Lena’s postcard has four parts. Which part answers the question?" }),
      links("e", {
        intro: "Underline the eight linking words in Lena’s postcard. (“and” does not count.)",
        help: [
          "Linking words often stand at the start of a sentence or after a comma.",
          "Part 1 has one, part 2 has four, part 3 has two, part 4 has one.",
          "because · First, so, If, After that · When, However · so",
        ],
      }),
      {
        id: "s1-sort", type: "sort", title: "What do they do?",
        intro: "Now sort the linking words. Tap a word, then its group.",
        groups: ["reason or result", "order (what comes next?)", "contrast", "if or when"],
        items: [{ t: "because", g: 0 }, { t: "so", g: 0 }, { t: "First", g: 1 }, { t: "After that", g: 1 }, { t: "However", g: 2 }, { t: "If", g: 3 }, { t: "When", g: 3 }],
        help: [
          "Read the sentence with the word again. What does the word tell you?",
          "A contrast: the fries are great, … the seagulls steal them.",
          "because, so: reason or result · First, After that: order · However: contrast · If, When: if or when",
        ],
      },
    ],
    [
      {
        id: "s2-words", type: "write", title: "Better than “nice”",
        intro: "Find a better word than “nice” for each picture. Write sentences.",
        note: "Words: delicious · exciting · freezing cold · noisy",
        short: true, minEach: 4,
        questions: [
          { q: "", tag: "A", pic: PIC.A.src, alt: PIC.A.alt, hint: "The roller coaster …" },
          { q: "", tag: "B", pic: PIC.B.src, alt: PIC.B.alt, hint: "The fries …" },
          { q: "", tag: "C", pic: PIC.C.src, alt: PIC.C.alt, hint: "The sea lions …" },
          { q: "", tag: "D", pic: PIC.D.src, alt: PIC.D.alt, hint: "The water …" },
        ],
        help: [
          "Say more than one word about each picture: who is there, what happens?",
          "Connect two ideas: … so noisy that … / … because …",
          "The sea lions are so noisy that Lena can’t hear her music.",
        ],
      },
      {
        id: "s2-links", type: "gaps", title: "Connect the sentences",
        intro: "Connect the two sentences. Use each linking word once: because · but · if · so · then",
        text: [
          ["The walk along the beach is free. Anna loves it.", "The walk along the beach is free, so Anna loves it."],
          ["You should try the roller coaster. It is exciting.", "You should try the roller coaster because it is exciting.|You should try the roller coaster because it’s exciting."],
          ["The beach is beautiful. The water is freezing cold.", "The beach is beautiful, but the water is freezing cold."],
          ["You want to see sea lions. You should go to the pier.", "If you want to see sea lions, you should go to the pier.|You should go to the pier if you want to see sea lions."],
          ["Ben bought some fries. A seagull stole them.", "Ben bought some fries. Then a seagull stole them.|Ben bought some fries and then a seagull stole them."],
        ].map(([a, b]) => `~ ${a}\n{${b}}`).join("\n"),
        help: [
          "Is the second sentence a reason, a result, a contrast or the next event?",
          "“If” can start the sentence: If you want to …, you should …",
          "1 so · 2 because · 3 but · 4 If … · 5 Then …",
        ],
      },
      {
        id: "s2-post", type: "letter", title: "Help Thomas!", look: "postcard", stamp: STAMP.thomas, dear: "Dear Julia,", sign: "Thomas",
        showText: [HELP_SHEET.e],
        intro: "Write his postcard again in four or five sentences. Don’t use “nice”. Use three linking words.",
        placeholder: "yesterday we were in Santa Cruz. …",
        goals: { sentences: 4, links: { words: LINKS_E, min: 3 }, avoid: "nice" },
        help: [
          "Thomas was there: write in the simple past (we went, we saw, we ate).",
          "Say what was exciting, delicious, noisy and freezing cold.",
          "First, we went on the old roller coaster. It was so exciting that I screamed. After that, we ate hot garlic fries, but a seagull stole Ben’s.",
        ],
      },
    ],
    [
      placeCards("e", { intro: "Find your last place and read its card." }),
      place("e", {
        intro: "Choose your last place. Plan your text. Write only notes.",
        empty: "Tap your fourth place.",
      }),
      {
        id: "s3-text", type: "letter", title: "Your text", look: "letter", dear: "Dear Beckers,", plan: PLAN,
        showText: [HELP_SHEET.e, "s3-cards"],
        intro: "Write your text to the Beckers: 100 to 120 words, four parts, at least five linking words.",
        goals: { min: 100, max: 120, links: { words: LINKS_E, min: 5 }, avoid: "nice" },
        help: [
          "Write two or three sentences for each box of your plan. The help sheet has the first words.",
          "Think of all four: Anna (money, safety), Thomas (photos), Lena (music, art), Ben (animals, food).",
          "You should visit Monterey because there is no better place for sea animals. If you like music, Lena, you will love the cafés on Cannery Row.",
        ],
        after: NEXT,
      },
    ],
  ],
  doneWhen: {
    title: "Done when",
    intro: "Look at your text and your slide. Tick what is true.",
    items: ["My text has four parts, five linking words and a tip for each Becker.", "There is no “nice”. I read it aloud and corrected it.", "Slide 6: my text and a photo."],
  },
  canDo: {
    id: "cando", type: "write", title: "Ben’s answer", showText: "s3-cards", min: 25,
    intro: "Write Ben’s answer to your text (three sentences). What does he like? What does he still want to know?",
    placeholder: "Hi! Thanks for your text. …",
    help: ["Ben likes animals, films and food.", "First what he likes, then his question.", "Hi! I love the idea with the sea otters. The soup in bread sounds delicious. But can I feed the otters?"],
  },
};

export default {
  unit: "california",
  id: "writing",
  week: 7,
  competence: "Writing",
  title: "The most boring postcard",
  stamp: "CALIFORNIA · WEEK 7",
  levels: { start: START, g: G, e: E },
  sheet: PLACE_SHEET,
  plan: UNIT3_PLAN(),
};

