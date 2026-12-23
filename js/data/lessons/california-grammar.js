/**
 * Unit 3 · Week 5 · Grammar — "The picnic mystery" (the Passive).
 * The teacher's worksheets, page for page ("Instructions Unit 3/
 * Woche5_Passive_LE|GKurs|EKurs.pdf"; texts and tasks as printed there):
 *
 *   Message  the picnic in Yosemite, before and after: who did it?
 *   Example  slide 4, started: what yours will look like
 *   Step 1   the guide (the overview picture, the film, the grammar booklet
 *            "Woche5_Passive_Theorieheft.pdf"; the booklet also opens
 *            beside every task), then worksheet 1: what happened, who did it
 *   Step 2   worksheet 2: six big moments (which picture, then the
 *            sentence), the quiz
 *   Step 3   the place cards (pages 4 and 5, "keep them until week 7"),
 *            then worksheet 3: the fact of your second place, the tips
 *   Done     Done when (slides 4 and 3), the PDF
 *
 * The result of the week: slide 4, the second place of the route with a
 * fact in the Passive, and a fact about the Golden Gate Bridge on slide 3.
 */

import { UNIT3_PLAN } from "./california-shared.js";
import { PLACE_CARDS, PLACE_SHEET, ROUTE, placeCards, beckerTips } from "./california-places.js";

const IMG = "assets/images/unit3/week5/";
const img = (name, alt) => ({ src: `${IMG}${name}.jpg`, alt });
const sq = (name, alt) => ({ ...img(name, alt), w: 720, h: 717 });
const FACE = (n) => `assets/images/unit3/week1/${n}.jpg`;

/* ---------- shared: the pictures ---------- */

const BEFORE = sq("picnic-before", "A picnic table in Yosemite: a closed basket, apples in a bowl, sandwiches, a map, a red notebook and Bruno. The Beckers walk away.");
const AFTER = sq("picnic-after", "The Beckers come back. The basket is open, the plate is empty, the map is in two pieces, the apples are on the ground, the red notebook is gone and Bruno hangs in a tree.");
const RACCOON = sq("raccoon", "A fat raccoon sits in the tree with a sandwich and the red notebook. Thomas points up at it.");

const MOMENT = {
  A: img("moment-a", "A man at a river holds up a pan with small yellow stones"),
  B: img("moment-b", "People in old clothes ride down a steep street in an open car on rails"),
  C: img("moment-c", "Workers put up very big white letters on a hill"),
  D: img("moment-d", "A crowd with flags walks onto a long red bridge"),
  E: img("moment-e", "A skier in front of snowy mountains, a big flame and flags"),
  F: img("moment-f", "Men in the same clothes behind bars, an island in the water outside"),
};
const MOMENT_STRIP = Object.entries(MOMENT).map(([tag, p]) => ({ ...p, tag }));

/* ---------- the guide: the overview, the film, the booklet ---------- */

const be = (t) => `<b class="be">${t}</b>`;
const v3 = (t) => `<b class="v3">${t}</b>`;

const BOOKLET = [
  {
    title: "The picnic mystery", sub: "What is the Passive, and why do we need it?",
    blocks: [
      { pics: [
        { ...BEFORE, caption: "<strong>Before:</strong> The Beckers have a perfect picnic in Yosemite. They walk away for five minutes." },
        { ...AFTER, caption: "<strong>After:</strong> They come back. The table is a mess, and nobody saw what happened!" },
      ] },
      { say: [
        { src: FACE("thomas"), who: "Thomas", text: `The map ${be("was")} ${v3("torn")}!` },
        { src: FACE("ben"), who: "Ben", text: `The sandwiches ${be("were")} ${v3("eaten")}!` },
        { src: FACE("anna"), who: "Anna", text: "But who did it?" },
        { src: FACE("lena"), who: "Lena", text: "Nobody knows!" },
      ] },
      { h: "Active or Passive?" },
      { table: {
        head: ["", "Sentence", "What is important?"],
        rows: [
          ["<strong>Active</strong>", "Somebody tore the map.", "the person who did it"],
          ["<strong>Passive</strong>", `The map ${be("was")} ${v3("torn")}.`, "the map, and what happened to it"],
        ],
      } },
      { box: `<strong>Use the Passive when …</strong><br>you don’t know who did it: The map ${be("was")} ${v3("torn")}. (By whom? No idea!)<br>it is not important who did it: Disneyland ${be("was")} ${v3("opened")} in 1955.` },
      { de: `<strong>Auf Deutsch:</strong> Das Passive sagt, was mit einer Sache gemacht wurde. Wer es getan hat, ist unbekannt oder unwichtig. The map was torn. = Die Karte wurde zerrissen.` },
    ],
  },
  {
    title: "Build it!", sub: "Three parts make a Passive sentence.",
    blocks: [
      { formula: [["the thing", "The map<br>The sandwiches"], ["was / were", `${be("was")}<br>${be("were")}`], ["3rd form", `${v3("torn")}.<br>${v3("eaten")}.`]] },
      { h: "Step 1: was or were?" },
      { table: { rows: [
        [`one thing → ${be("was")}`, `The map ${be("was")} ${v3("torn")}.`],
        [`more than one thing → ${be("were")}`, `The sandwiches ${be("were")} ${v3("eaten")}.`],
      ] } },
      { h: "Step 2: the 3rd form" },
      { p: `Regular verbs are easy. Just add -ed: open → ${v3("opened")}, close → ${v3("closed")}, save → ${v3("saved")}.` },
      { p: "Irregular verbs have their own 3rd form. Learn all three forms together:" },
      { table: {
        head: ["1st form", "2nd form", "3rd form"],
        rows: [["eat", "ate", v3("eaten")], ["tear", "tore", v3("torn")], ["take", "took", v3("taken")], ["find", "found", v3("found")], ["buy", "bought", v3("bought")], ["send", "sent", v3("sent")]],
      } },
      { say: [{ src: `${IMG}bruno-guide.jpg`, who: "Bruno", text: `The 2nd form is for the Active: The raccoon ate. The Passive always needs the 3rd form: The sandwiches ${be("were")} ${v3("eaten")}.` }] },
      { de: "<strong>Auf Deutsch:</strong> was und were heißen im Passive <strong>wurde</strong> und <strong>wurden</strong>, nicht „war“ und „waren“. The sandwiches were eaten. = Die Sandwiches wurden gegessen." },
      { tryit: {
        title: "Try it: Bruno’s trip", src: `${IMG}bruno-aquarium.jpg`, alt: "Bruno at the window of an aquarium",
        items: ["Bruno ____ found on a cable car. (was / were)", "Many photos ____ taken. (was / were)", "Two ice creams ____ ____. (buy)", "A parcel ____ ____ to Ben. (send)"],
        answers: ["was", "were", "were bought", "was sent"],
      } },
    ],
  },
  {
    title: "The thief in the tree", sub: "From Active to Passive, and the little word “by”",
    blocks: [
      { pics: [{ ...RACCOON, caption: "Lena looks up. There is a fat, happy raccoon (Waschbär) in the tree! Now the Beckers know who did it." }] },
      { say: [
        { src: FACE("lena"), who: "Lena", text: `The map ${be("was")} ${v3("torn")} <strong>by the raccoon</strong>!` },
        { src: `${IMG}bruno-guide.jpg`, who: "Bruno", text: "Now we know the thief, so we can add <strong>by + the thief</strong>." },
      ] },
      { h: "From Active to Passive in three steps" },
      { table: {
        head: ["Active:", "The raccoon tore the map."],
        rows: [
          ["Take the thing from the end and put it first.", "The map …"],
          ["One thing or more? Add was or were.", `The map ${be("was")} …`],
          ["Add the 3rd form of the verb.", `The map ${be("was")} ${v3("torn")}.`],
          ["<strong>Passive:</strong>", `The map ${be("was")} ${v3("torn")} <strong>by the raccoon</strong>.`],
        ],
      } },
      { box: "<strong>Do you always need “by”?</strong><br>No! Use by only when the person or animal is important or a surprise. Most Passive sentences don’t need it." },
      { de: "<strong>Auf Deutsch:</strong> by heißt hier <strong>von</strong>: by the raccoon = von dem Waschbären. „from“ ist hier falsch." },
      { tryit: {
        title: "Try it: what happened to Bruno?", src: `${IMG}pelican.jpg`, alt: "A pelican flies away with Bruno",
        items: ["A pelican stole Bruno. (3rd form: stolen)<br>Bruno ____ ____ by ____.", "A girl saved Bruno. (3rd form: saved)<br>Bruno ____ ____ by ____."],
        answers: ["Bruno was stolen by a pelican.", "Bruno was saved by a girl."],
      } },
    ],
  },
  {
    title: "When was this built?", sub: "Questions, “not” and your final check",
    blocks: [
      { pics: [{ ...img("mission", "Thomas takes a photo of an old white church with two towers"), caption: "Thomas is taking photos of an old mission. He asks a perfect Passive question." }] },
      { h: "Questions: was / were goes before the thing" },
      { table: { rows: [
        ["Sentence", `Alcatraz ${be("was")} ${v3("closed")} in 1963.`],
        ["Question", `${be("Was")} Alcatraz ${v3("closed")} in 1963? Yes, it was.`],
        ["Question with When", `When ${be("was")} Alcatraz ${v3("closed")}? In 1963.`],
      ] } },
      { h: "Negative: add “not”" },
      { p: `The photos ${be("weren’t")} ${v3("taken")} by Ben. Bruno ${be("wasn’t")} ${v3("eaten")}. Lucky shark!` },
      { h: "Watch out! Three typical mistakes" },
      { table: { head: ["Wrong", "Right", ""], rows: [
        ["<s>The sandwiches was eaten.</s>", `The sandwiches ${be("were")} eaten.`, "more than one → were"],
        ["<s>The sandwiches were ate.</s>", `The sandwiches were ${v3("eaten")}.`, "3rd form, not 2nd form"],
        ["<s>The map torn.</s>", `The map ${be("was")} torn.`, "Don’t forget was / were."],
      ] } },
      { tryit: {
        title: "Final check: are you a Passive detective?", src: `${IMG}kayak.jpg`, alt: "A girl in a kayak finds Bruno in a lake",
        items: ["Was or were? The burgers ____ eaten.", "Find the mistake: The photos were took by Thomas.", "Make it Passive: Ben bought the tickets.", "Ask with When: Disneyland was opened in 1955.", "Say it in English: <span lang=\"de\">Das Paket wurde geschickt.</span>"],
        answers: ["were", "The photos were taken by Thomas.", "The tickets were bought (by Ben).", "When was Disneyland opened?", "The parcel was sent."],
      } },
    ],
  },
];

const guide = (extra) => ({
  id: "s1-guide", type: "grammar", title: "The Passive", toolName: "booklet",
  intro: "Something happened, but we don’t know who did it, or it is not important.",
  introDe: "Etwas ist passiert. Wer es getan hat, wissen wir nicht oder es ist nicht wichtig.",
  overview: {
    ...img("passive-steps", "The Passive in steps. Focus on what happened, not who did it. Step 1: start with the thing: The cake … Step 2: add was for one thing or were for more. Step 3: add the 3rd form: eaten, torn, broken. If you know who did it, add by the dog. The cake was eaten by the dog."),
    w: 1800, h: 731,
  },
  film: {
    src: "assets/video/unit3/passive-film.mp4", poster: "assets/video/unit3/passive-film-poster.jpg", w: 1280, h: 832,
    label: "Watch the film", back: "Back to the steps", alt: "The picnic mystery: a film about the Passive, with subtitles",
  },
  download: { label: "Booklet as PDF", href: "assets/pdf/unit3/week5-grammar.pdf", file: "The_Passive_booklet.pdf", icon: "paper" },
  booklet: BOOKLET,
  ...extra,
});

// the hard words of the overview picture
const WORDS = "affected item = die Sache, mit der etwas passiert · culprit = der Täter";

// the rule box of worksheet 1 (its first sentence stands on the guide)
const RULES = {
  title: "The Passive",
  items: ["one thing: The map was torn.", "more things: The sandwiches were eaten."],
};

const FORMS_1 = "3rd forms: eaten · hung · opened · stolen · thrown · torn";
const FORMS_2 = "find – found · hold – held · build – built · open – opened · test – tested · use – used";

/* ---------- worksheet 2: the six moments ---------- */

// In the sheet's order: the picture and the sentence. gap = the 3rd form,
// be = was/were, base = the verb
const MOMENTS = [
  { tag: "D", s: "The Golden Gate Bridge", be: "was", v: "opened", base: "open", rest: "in 1937" },
  { tag: "A", s: "Gold", be: "was", v: "found", base: "find", rest: "in California in 1848" },
  { tag: "F", s: "Alcatraz", be: "was", v: "used", base: "use", rest: "as a prison until 1963" },
  { tag: "C", s: "The Hollywood Sign", be: "was", v: "built", base: "build", rest: "in 1923" },
  { tag: "E", s: "The Winter Olympics", be: "were", v: "held", base: "hold", rest: "near Lake Tahoe in 1960" },
  { tag: "B", s: "The first cable cars", be: "were", v: "tested", base: "test", rest: "in San Francisco in 1873" },
];
const byTag = [...MOMENTS].sort((a, b) => (a.tag < b.tag ? -1 : 1));
const pairs = (line) => byTag.map((m) => [{ ...MOMENT[m.tag], tag: m.tag }, line(m)]);
const moments = (text, place) => MOMENTS.map((m) => ({ ...MOMENT[m.tag], tag: m.tag, place: place?.(m), text: text(m) }));

const match = (line, extra) => ({
  id: "s2-match", type: "match", title: "Six big moments", showText: "s1-guide",
  pairs: pairs(line),
  help: [
    "Look for the important things in the pictures: a bridge, letters on a hill, snow, a prison.",
    "Gold: a man at a river (A). A cable car goes up and down the steep streets of San Francisco (B).",
    "A gold · B cable cars · C Hollywood Sign · D Golden Gate Bridge · E Winter Olympics · F Alcatraz",
  ],
  ...extra,
});

/* ---------- the message, the example, done ---------- */

const MESSAGE = {
  type: "scene", title: "The picnic mystery",
  pictures: [BEFORE, AFTER],
  phrase: "Ben: “The sandwiches were eaten!” Anna: “But who did it?”",
  result: ["Slide 4: your second place, with a fact in the Passive", "Slide 3: a fact about the Golden Gate Bridge"],
};

const example = (extra) => ({
  type: "slides", title: "What your slide looks like",
  slides: [{
    kind: "city", no: 4, title: "Santa Barbara",
    photo: img("mission", "Thomas takes a photo of an old white church with two towers"),
    tips: ["Anna, you can visit the Old Mission."], empty: 3,
    lines: [{ label: "Fact:" }], safety: "Stay safe:", source: "Picture: grammar booklet, week 5",
  }],
  sheet: "Download the place cards",
  ...extra,
});

const NEXT = "Next step: make slide 4: a photo, your tips and your Passive fact. Then add a fact about the Golden Gate Bridge to slide 3.";
const NEXT_E = "Next step: make slide 4: a photo, your tips and your Passive facts. Then add a fact about the Golden Gate Bridge to slide 3.";
const NEXT_DE = "Erstelle Folie 4: ein Foto, deine Tipps und dein Fakt im Passive. Ergänze dann auf Folie 3 einen Fakt über die Golden Gate Bridge.";

const DONE = {
  title: "Done when",
  intro: "Look at your slides. Tick what is true.",
  introDe: "Schau dir deine Folien an. Hake ab, was stimmt.",
  items: [
    "Slide 4: a photo of my second place, four tips and a safety tip.",
    "Slide 4: my fact in the Passive.",
    "Slide 3: a fact about the Golden Gate Bridge.",
  ],
};

const place = (level, extra) => ({
  id: "s3-place", type: "place", title: "My second place", showText: "s1-guide",
  cards: PLACE_CARDS[level], stop: 0, route: ROUTE, ask: "fact", label: "My second place",
  ...extra,
});

/* ======================= START (the LE sheets) ======================= */

const START = {
  message: [{
    ...MESSAGE,
    intro: "The Beckers had a picnic in Yosemite. They went away for five minutes. Then they came back. Oh no!",
    introDe: "Die Beckers haben in Yosemite ein Picknick gemacht. Sie waren fünf Minuten weg. Dann kamen sie zurück. Oh nein!",
    phraseDe: "Ben: „Die Sandwiches wurden gegessen!“ Anna: „Aber wer war das?“",
    resultDe: ["Folie 4: dein zweiter Ort, mit einem Fakt im Passive", "Folie 3: ein Fakt über die Golden Gate Bridge"],
  }],
  example: example({
    intro: "This slide is started. Yours gets your second place, your tips and your fact.",
    introDe: "Diese Folie ist angefangen. Deine bekommt deinen zweiten Ort, deine Tipps und deinen Fakt.",
    notes: ["A photo of your second place and where it is from", "Four tips and a safety tip", "A fact in the Passive"],
    notesDe: ["Ein Foto von deinem zweiten Ort und woher es ist", "Vier Tipps und ein Sicherheitstipp", "Ein Fakt im Passive"],
    sheetIntro: "Your place cards: / Deine Ortskarten:",
  }),
  steps: [
    [
      guide({ words: WORDS }),
      {
        id: "s1-what", type: "gaps", pick: true, title: "What happened?", figure: AFTER, rules: RULES, showText: "s1-guide",
        intro: "Look at the picture. Tap was or were.",
        introDe: "Schau dir das Bild an. Was ist passiert? Tippe was oder were an.",
        text: "The picnic basket {was|were} opened.\nThe sandwiches {were|was} eaten.\nThe map {was|were} torn.\nThe apples {were|was} thrown on the ground.\nAnna’s red notebook {was|were} stolen.\nBruno {was|were} hung in a tree.",
        help: [
          "One thing: was. More things: were.",
          "The sandwiches and the apples are more than one thing.",
          "was · were · was · were · was · was",
        ],
      },
      {
        id: "s1-who", type: "choice", title: "Who did it?", figure: RACCOON, cols: 1, showText: "s1-guide",
        intro: "Look up into the tree. Tap the right sentence.",
        introDe: "Schau in den Baum. Wer war es? Tippe den richtigen Satz an.",
        note: "raccoon = Waschbär · by = von",
        items: [{ q: "Who did it?", options: ["The sandwiches were eaten by the raccoon.", "The sandwiches were eaten by Ben."] }],
        help: [
          "Who has a sandwich in the picture?",
          "It is an animal. It sits in the tree.",
          "The sandwiches were eaten by the raccoon.",
        ],
      },
    ],
    [
      match((m) => `${m.s} ${m.be} ____ ${m.rest}.`, {
        intro: "Tap a picture. Then tap its sentence.",
        introDe: "Tippe ein Bild an. Tippe dann den passenden Satz an.",
      }),
      {
        id: "s2-moments", type: "gaps", title: "What happened when?", box: true, showText: "s1-guide",
        intro: "Tap the right word for each sentence.",
        introDe: "Tippe für jeden Satz das richtige Wort an.",
        rows: moments((m) => `${m.s} ${m.be} {${m.v}} ${m.rest}.`),
        help: [
          "Start with the easy ones: gold is found. A bridge is opened.",
          "built = gebaut · found = gefunden · held = ausgetragen · opened = eröffnet · tested = getestet · used = benutzt",
          "bridge: opened · gold: found · Alcatraz: used · Hollywood Sign: built · Olympics: held · cable cars: tested",
        ],
      },
      {
        id: "s2-quiz", type: "gaps", title: "Quiz: write the year",
        strip: [{ ...MOMENT.D, caption: "The Golden Gate Bridge" }, { ...MOMENT.C, caption: "The Hollywood Sign" }],
        intro: "Do you remember? Write the year.",
        introDe: "Weißt du es noch? Schreibe die Jahreszahl.",
        text: "When was the Golden Gate Bridge opened? In {1937}.\nWhen was the Hollywood Sign built? In {1923}.",
        help: [
          "The years are in the sentences on the card before this one.",
          "The Hollywood Sign is older than the bridge.",
          "1937 · 1923",
        ],
      },
    ],
    [
      placeCards("start", {
        intro: "Find your second place. Read its card.",
        introDe: "Finde deinen zweiten Ort. Lies seine Karte.",
      }),
      place("start", {
        intro: "Choose your second place. Complete its fact.",
        introDe: "Wähle deinen zweiten Ort. Ergänze den Fakt.",
        empty: "Tap your second place. / Tippe deinen zweiten Ort an.",
        help: [
          "Your second place is the first stop on your route after San Francisco (week 2).",
          "The word for the gap stands at the end of the line.",
          "The Monterey Bay Aquarium was opened in 1984.",
        ],
      }),
      beckerTips("start", {
        intro: "Write one tip for each Becker and a safety tip. The place card helps you.",
        introDe: "Schreibe für jeden Becker einen Tipp und einen Sicherheitstipp. Die Ortskarte hilft dir.",
        after: NEXT, afterDe: NEXT_DE,
      }),
    ],
  ],
  doneWhen: {
    ...DONE,
    itemsDe: [
      "Folie 4: ein Foto von meinem zweiten Ort, vier Tipps und ein Sicherheitstipp.",
      "Folie 4: mein Fakt im Passive.",
      "Folie 3: ein Fakt über die Golden Gate Bridge.",
    ],
  },
};

/* ======================= G-KURS ======================= */

const G = {
  message: [{
    ...MESSAGE,
    intro: "The Beckers had a picnic in Yosemite. They left the table for five minutes. When they came back, everything was different!",
    introDe: "Die Beckers haben in Yosemite ein Picknick gemacht. Sie waren fünf Minuten weg. Als sie zurückkamen, war alles anders!",
  }],
  example: example({
    intro: "This slide is started. Yours gets your second place, your tips and your fact.",
    introDe: "Diese Folie ist angefangen. Deine bekommt deinen zweiten Ort, deine Tipps und deinen Fakt.",
    notes: ["A photo of your second place and where it is from", "Four tips and a safety tip", "A fact in the Passive"],
    sheetIntro: "Your place cards:",
  }),
  steps: [
    [
      guide({ words: WORDS }),
      {
        id: "s1-what", type: "gaps", title: "What happened?", figure: AFTER, rules: RULES, showText: "s1-guide",
        intro: "Complete the sentences with was or were and the 3rd form.",
        introDe: "Was ist passiert? Ergänze was oder were und die 3. Form.",
        note: FORMS_1,
        text: "The picnic basket {was} {opened}. (open)\nThe sandwiches {were} {eaten}. (eat)\nThe map {was} {torn}. (tear)\nThe apples {were} {thrown} on the ground. (throw)\nAnna’s red notebook {was} {stolen}. (steal)\nBruno {was} {hung} in a tree. (hang)",
        help: [
          "One thing: was. More things: were. Then take the 3rd form from the list.",
          "The sandwiches and the apples are more than one thing: were.",
          "The picnic basket was opened. The sandwiches were eaten.",
        ],
      },
      {
        id: "s1-who", type: "write", title: "Who did it?", figure: RACCOON, showText: "s1-guide",
        intro: "Write one sentence with “by the raccoon”.",
        introDe: "Wer war es? Schreibe einen Satz mit „by the raccoon“ (von dem Waschbären).",
        short: true, minEach: 6, phrase: { text: "by the raccoon", min: 1 },
        questions: [{ q: "", hint: "The … was / were … by the raccoon." }],
        help: [
          "Take one of your sentences from the card before. Put “by the raccoon” at the end.",
          "What has the raccoon got? A sandwich and a red notebook.",
          "Anna’s red notebook was stolen by the raccoon.",
        ],
      },
    ],
    [
      match((m) => `${m.s} … ${m.rest}`, {
        intro: "Tap a picture. Then tap its sentence.",
        introDe: "Tippe ein Bild an. Tippe dann den passenden Satz an.",
      }),
      {
        id: "s2-moments", type: "gaps", title: "What happened when?", showText: "s1-guide",
        intro: "Complete the sentences with was or were and the 3rd form.",
        introDe: "Ergänze was oder were und die 3. Form.",
        note: FORMS_2,
        rows: moments((m) => `${m.s} {${m.be}} {${m.v}} ${m.rest}. (${m.base})`),
        help: [
          "One thing: was. More things: were. The 3rd forms are above the sentences.",
          "The Winter Olympics and the first cable cars: were.",
          "The Golden Gate Bridge was opened in 1937. The Winter Olympics were held near Lake Tahoe in 1960.",
        ],
      },
      {
        id: "s2-quiz", type: "write", title: "Quiz for the Beckers", strip: MOMENT_STRIP, showText: "s1-guide",
        intro: "Write one quiz question about a picture: When was … built / opened?",
        introDe: "Schreibe eine Quizfrage zu einem Bild für die Beckers.",
        short: true, minEach: 5, phrase: { text: "When was", min: 1 },
        questions: [{ q: "", hint: "When was …?" }],
        help: [
          "In a question, was or were comes before the thing.",
          "When + was + the thing + 3rd form + ?",
          "When was Alcatraz closed?",
        ],
      },
    ],
    [
      placeCards("g", {
        intro: "Find your second place and read its card. The fact is only notes.",
        introDe: "Finde deinen zweiten Ort und lies seine Karte. Der Fakt steht nur in Stichworten da.",
      }),
      place("g", {
        intro: "Choose your second place from your route. Write the fact in the Passive.",
        introDe: "Wähle den zweiten Ort deiner Route. Schreibe den Fakt im Passive.",
        empty: "Tap your second place.",
        help: [
          "Your second place is the first stop on your route after San Francisco (week 2).",
          "One thing: was. More things: were. Then the 3rd form: open – opened · build – built · make – made · hold – held.",
          "The Monterey Bay Aquarium / open / in 1984 → The Monterey Bay Aquarium was opened in 1984.",
        ],
      }),
      beckerTips("g", {
        intro: "Write one tip for each Becker and one safety tip.",
        introDe: "Schreibe für jeden Becker einen Tipp und dazu einen Sicherheitstipp.",
        after: NEXT,
      }),
    ],
  ],
  doneWhen: DONE,
};

/* ======================= E-KURS ======================= */

const E = {
  message: [{
    ...MESSAGE,
    intro: "The Beckers left their picnic table in Yosemite for only five minutes. Thomas wanted to take a photo of a waterfall. When they came back, everything was different!",
    result: ["Slide 4: your second place, with two facts in the Passive", "Slide 3: a fact about the Golden Gate Bridge"],
  }],
  example: example({
    intro: "This slide is started. Yours gets your second place, your tips and your facts.",
    notes: ["A photo of your second place and where it is from", "Four tips and a safety tip, two with a reason", "Two facts in the Passive"],
    sheetIntro: "Your place cards:",
  }),
  steps: [
    [
      guide(),
      {
        id: "s1-what", type: "gaps", title: "What happened?", figure: AFTER, rules: RULES, showText: "s1-guide",
        intro: "Write six sentences in the Passive.",
        text: [
          ["The picnic basket / open", "The picnic basket was opened."],
          ["The sandwiches / eat", "The sandwiches were eaten."],
          ["The map / tear", "The map was torn."],
          ["The apples / throw on the ground", "The apples were thrown on the ground."],
          ["Anna’s red notebook / steal", "Anna’s red notebook was stolen."],
          ["Bruno / hang in a tree", "Bruno was hung in a tree."],
        ].map(([note, s]) => `~ ${note}\n{${s}}`).join("\n"),
        help: [
          "The thing + was or were + the 3rd form.",
          "3rd forms: opened · eaten · torn · thrown · stolen · hung",
          "The picnic basket was opened. The sandwiches were eaten.",
        ],
      },
      {
        id: "s1-who", type: "write", title: "Who did it?", figure: RACCOON, showText: "s1-guide",
        intro: "Now you know who did it! Write two sentences with “by the raccoon”.",
        short: true, minEach: 6, phrase: { text: "by the raccoon", min: 2 },
        questions: [{ q: "", hint: "Write a sentence …" }, { q: "", hint: "Write another sentence …" }],
        help: [
          "Take a sentence from the card before. Put “by the raccoon” at the end.",
          "What did the raccoon do with the sandwiches, the map, the notebook and Bruno?",
          "Anna’s red notebook was stolen by the raccoon.",
        ],
      },
    ],
    [
      match((m) => `${m.s.replace(/^The /, "the ")} / ${m.base} / ${m.rest}`, {
        intro: "Match the notes with the pictures: tap a picture, then its notes.",
      }),
      {
        id: "s2-moments", type: "gaps", title: "What happened when?", showText: "s1-guide",
        intro: "Write the sentences in the Passive.",
        rows: moments((m) => `{${m.s} ${m.be} ${m.v} ${m.rest}.}`, (m) => `${m.s.replace(/^The /, "the ")} / ${m.base} / ${m.rest}`),
        help: [
          "One thing: was. More things: were. Keep the place and the year at the end.",
          "find – found · hold – held · build – built. The other three get -ed.",
          "The Golden Gate Bridge was opened in 1937.",
        ],
      },
      {
        id: "s2-quiz", type: "write", title: "Quiz for the Beckers", strip: MOMENT_STRIP, showText: "s1-guide",
        intro: "Write two quiz questions. Start with “When was …?” or “When were …?”",
        short: true, minEach: 5, phrase: { text: "When", min: 2 },
        questions: [{ q: "", hint: "When was …?" }, { q: "", hint: "When were …?" }],
        help: [
          "In a question, was or were comes before the thing.",
          "When + was / were + the thing + 3rd form + ?",
          "When was Alcatraz closed? When were the first cable cars tested?",
        ],
      },
    ],
    [
      placeCards("e", { intro: "Find your second place and read its card. The two facts are only notes." }),
      place("e", {
        intro: "Choose your second place from your route. Write the two facts in the Passive.",
        empty: "Tap your second place.",
        help: [
          "Your second place is the first stop on your route after San Francisco (week 2).",
          "One thing: was. More things: were. Then the 3rd form.",
          "The Monterey Bay Aquarium / open / in 1984 → The Monterey Bay Aquarium was opened in 1984.",
        ],
      }),
      beckerTips("e", {
        intro: "Write one tip for each Becker and one safety tip. Give a reason (because …) for two tips.",
        after: NEXT_E,
      }),
    ],
  ],
  doneWhen: {
    ...DONE,
    items: [DONE.items[0], "Slide 4: my two facts in the Passive.", DONE.items[2]],
  },
};

export default {
  unit: "california",
  id: "grammar",
  week: 5,
  competence: "Grammar",
  title: "The picnic mystery",
  stamp: "CALIFORNIA · WEEK 5",
  levels: { start: START, g: G, e: E },
  sheet: PLACE_SHEET,
  plan: UNIT3_PLAN(),
};
