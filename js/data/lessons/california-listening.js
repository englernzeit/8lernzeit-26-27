/**
 * Unit 3 · Week 6 · Listening — "Road Trip Radio".
 * The teacher's worksheets, page for page ("Instructions Unit 3/
 * Woche6_Listening_LE|GKurs|EKurs.pdf") and the three recordings
 * (Woche6_Audio_Teil1|2|3.mp3); texts and tasks as printed there:
 *
 *   Message  the Beckers in the red car: "We have a big problem!"
 *   Example  slide 5, started: what yours will look like
 *   Step 1   worksheet 1: Ben's problem, the MISSING poster (part 1), why
 *            Bruno was on the roof
 *   Step 2   worksheet 2: Walt's five tips in order and in words (part 2),
 *            the good news (part 3)
 *   Step 3   the place cards of week 5, then worksheet 3: your third place
 *            and the drive, a tip for the road, the tips for the Beckers
 *   Done     Done when (slide 5), the PDF
 *
 * Two lines of the poster are not in the recording but in week 1's story:
 * Bruno is 11 centimetres tall, and he has a label with a phone number.
 *
 * The result of the week: slide 5, the third place of the route.
 */

import { UNIT3_PLAN } from "./california-shared.js";
import { PLACE_CARDS, PLACE_SHEET, ROUTE, placeCards, beckerTips } from "./california-places.js";

const IMG = "assets/images/unit3/week6/";
const img = (name, alt) => ({ src: `${IMG}${name}.jpg`, alt });

/* ---------- shared: the pictures, the recordings ---------- */

const RADIO = {
  ...img("radio", "The Beckers drive along the coast in an open red car. Ben is on the phone and holds up an empty string: “We have a big problem!” In a circle: a man with headphones at a radio microphone."),
  w: 1600, h: 658,
};
const DINER = {
  ...img("diner", "In a diner a truck driver gives Bruno back to Ben. Thomas and Lena take photos, Anna claps. There are pancakes on the table and a blue truck outside."),
  w: 1600, h: 658,
};

const AUDIO = (n, duration) => ({ src: `assets/audio/unit3/week6-part${n}.mp3`, label: `Road Trip Radio, part ${n}`, duration });
const PART1 = AUDIO(1, 65);
const PART2 = AUDIO(2, 79);
const PART3 = AUDIO(3, 56);

const TIP = {
  A: { ...img("tip-a", "A phone with a map and an arrow in the mountains"), label: "the map" },
  B: { ...img("tip-b", "Coffee and sandwiches on the roof of the red car at a gas station"), label: "the roof" },
  C: { ...img("tip-c", "The red car at a red light, a green arrow turns right"), label: "right at a red light" },
  D: { ...img("tip-d", "The Beckers stretch next to the car under a tree"), label: "a break" },
  E: { ...img("tip-e", "Thomas fills up the car at a gas station in the desert"), label: "fill up" },
};
// beside "For the road": what the five tips were
const ROAD_STRIP = [
  { ...TIP.A, tag: "A", caption: "Download the map." },
  { ...TIP.B, tag: "B", caption: "Look at the roof." },
  { ...TIP.C, tag: "C", caption: "Red light: stop, then turn right." },
  { ...TIP.D, tag: "D", caption: "Take a break every two hours." },
  { ...TIP.E, tag: "E", caption: "Fill up your car early." },
];

const poster = (extra) => ({
  id: "s1-poster", type: "gaps", title: "Missing: Bruno", audio: PART1,
  poster: { title: "MISSING!", ...img("poster-bruno", "Bruno from the front: a blue and white toy shark with a string and a label round his neck") },
  ...extra,
});

const order = (extra) => ({
  id: "s2-order", type: "order", title: "Walt’s tips for the road", audio: PART2,
  pics: Object.entries(TIP).map(([tag, p]) => ({ ...p, tag })),
  items: ["B", "E", "A", "D", "C"],
  also: { ...img("truck", "Walt leans out of his blue truck. Bruno hangs on the front of it."), caption: "Wait a minute!" },
  help: [
    "Walt says the numbers: “Tip number one is easy …”, “And tip number two …”",
    "Tip 1: Look at the roof. Tip 2: Fill up your car early.",
    "B · E · A · D · C",
  ],
  ...extra,
});

/* ---------- the message, the example, done ---------- */

const MESSAGE = {
  type: "scene", title: "Road Trip Radio",
  pictures: [RADIO],
  phrase: "Ben: “We have a big problem!”",
  result: ["Slide 5: your third place, with the drive and a tip for the road"],
};

const example = (extra) => ({
  type: "slides", title: "What your slide looks like",
  slides: [{
    kind: "city", no: 5, title: "Lake Tahoe",
    photo: { src: "assets/images/unit3/week5/place-lt.jpg", alt: "A girl in a red kayak finds Bruno in a lake" },
    tips: ["Ben, you can go on a kayak tour."], empty: 3,
    lines: [{ label: "From San Francisco:", text: "about 3 ½ hours" }, { label: "For the road:" }],
    safety: "Stay safe:", source: "Picture: place card, week 5",
  }],
  sheet: "Download the place cards",
  ...extra,
});

const NEXT = "Next step: make slide 5: a photo, the drive, your tips for the Beckers and one tip for the road.";
const NEXT_E = "Next step: make slide 5: a photo, the drive, your tips for the Beckers and two tips for the road.";
const NEXT_DE = "Erstelle Folie 5: ein Foto, die Fahrzeit, deine Tipps für die Beckers und einen Tipp für die Fahrt.";

const DONE = {
  title: "Done when",
  intro: "Look at your slide. Tick what is true.",
  introDe: "Schau dir deine Folie an. Hake ab, was stimmt.",
  items: [
    "Slide 5: a photo of my third place and the drive from San Francisco.",
    "Slide 5: four tips for the Beckers and a safety tip.",
    "Slide 5: one of Walt’s tips for the road.",
  ],
};

const place = (level, extra) => ({
  id: "s3-place", type: "place", title: "My third place", figure: DINER, showText: "s3-cards",
  cards: PLACE_CARDS[level], stop: 1, route: ROUTE, ask: "drive", label: "My third place",
  taken: [{ section: "grammar", id: "s3-place", label: "slide 4" }],
  help: [
    "Your third place is the second stop on your route after San Francisco (week 2).",
    "The hours are on the place card, under the name (“Show the place card”).",
    "Monterey: about 2 hours.",
  ],
  ...extra,
});

const GAS = "gas station (American English) = petrol station = Tankstelle";

/* ======================= START (the LE sheets) ======================= */

const START = {
  message: [{
    ...MESSAGE,
    intro: "The Beckers are on the road. Ben calls Sunny at Road Trip Radio.",
    introDe: "Die Beckers sind unterwegs. Ben ruft Sunny bei Road Trip Radio an.",
    phraseDe: "Ben: „Wir haben ein großes Problem!“",
    resultDe: ["Folie 5: dein dritter Ort, mit der Fahrzeit und einem Tipp für die Fahrt"],
  }],
  example: example({
    intro: "This slide is started. Yours gets your third place, your tips and a tip for the road.",
    introDe: "Diese Folie ist angefangen. Deine bekommt deinen dritten Ort, deine Tipps und einen Tipp für die Fahrt.",
    notes: ["A photo of your third place and where it is from", "The drive from San Francisco", "Four tips, a tip for the road and a safety tip"],
    notesDe: ["Ein Foto von deinem dritten Ort und woher es ist", "Die Fahrzeit von San Francisco", "Vier Tipps, ein Tipp für die Fahrt und ein Sicherheitstipp"],
    sheetIntro: "Your place cards: / Deine Ortskarten:",
  }),
  steps: [
    [
      {
        id: "s1-before", type: "choice", title: "What is Ben’s problem?", figure: RADIO, cols: 1,
        intro: "Before you listen: look at the picture. Tap the right sentence.",
        introDe: "Vor dem Hören: Schau dir das Bild an. Was ist Bens Problem? Tippe an.",
        items: [{ q: "Ben’s problem:", options: ["Bruno is gone.", "He is hungry.", "The car is broken."] }],
        help: [
          "Look at Ben’s hand. What does he hold up?",
          "It is a string, and it is empty. Who is usually on it?",
          "Bruno is gone.",
        ],
      },
      poster({
        pick: true,
        intro: "Listen to part 1. Tap the right words on the poster.",
        introDe: "Höre Teil 1. Tippe auf dem Plakat die richtigen Wörter an.",
        note: GAS,
        text: "Name:: {Bruno|Ben}\nWhat is he?:: a toy {shark|bear}\nColours:: {blue|green} and white\nSize:: {11|70} centimetres\nWhere?:: at a {gas station|beach}\nWhen?:: at half past {eight|nine}",
        help: [
          "Tap Play. You can stop and listen again as often as you like.",
          "The size is not in the recording. Bruno is a small toy: is he 11 or 70 centimetres tall?",
          "Bruno · a toy shark · blue and white · 11 centimetres · at a gas station · at half past eight",
        ],
      }),
      {
        id: "s1-why", type: "choice", title: "Why was Bruno on the roof?", audio: PART1, cols: 1,
        intro: "Listen again. Tap the right sentence.",
        introDe: "Höre noch einmal. Warum hat Ben Bruno auf das Autodach gesetzt? Tippe an.",
        items: [{ q: "Why did Ben put Bruno on the roof?", options: ["He needed two hands for his burger.", "He wanted to take a photo."] }],
        help: [
          "Listen to the end of part 1. Sunny asks: “Why did you do that?”",
          "Ben was hungry at the gas station.",
          "He needed two hands for his burger.",
        ],
      },
    ],
    [
      order({
        intro: "Listen to part 2. Tap the pictures in the right order: tip 1, 2, 3, 4, 5.",
        introDe: "Höre Teil 2. In welcher Reihenfolge kommen die Tipps? Tippe die Bilder der Reihe nach an.",
      }),
      {
        id: "s2-tips", type: "gaps", pick: true, title: "What does Walt say?", audio: PART2,
        intro: "Listen again. Tap the right word.",
        introDe: "Höre noch einmal. Tippe das richtige Wort an.",
        rows: [
          { ...TIP.A, tag: "A", text: "Download the {map|music}." },
          { ...TIP.B, tag: "B", text: "Look at the {roof|wheels}." },
          { ...TIP.C, tag: "C", text: "At a red light: stop, then you can often turn {right|left}." },
          { ...TIP.D, tag: "D", text: "Take a break every {two hours|ten hours}." },
          { ...TIP.E, tag: "E", text: "Fill up your car {early|late}." },
        ],
        help: [
          "Look at the pictures. They help you.",
          "Listen for tip number five: “… turn right at a red light”.",
          "map · roof · right · two hours · early",
        ],
      },
      {
        id: "s2-end", type: "true-false", title: "Good news for Ben", audio: PART3,
        intro: "Listen to part 3. True or false?",
        introDe: "Höre Teil 3. Richtig oder falsch? Tippe an.",
        items: [
          { s: "Walt has found Bruno.", answer: true },
          { s: "They will meet at five o’clock.", answer: false },
          { s: "Next time, Bruno will sit in the car.", answer: true },
        ],
        help: [
          "Listen for the time: “… at … o’clock”.",
          "Walt waits at Rosie’s Diner at one o’clock.",
          "true · false · true",
        ],
      },
    ],
    [
      placeCards("start", {
        intro: "Find your third place. Read its card.",
        introDe: "Finde deinen dritten Ort. Lies seine Karte.",
      }),
      place("start", {
        intro: "Choose your third place. How many hours is the drive?",
        introDe: "Wähle deinen dritten Ort. Wie viele Stunden dauert die Fahrt?",
        empty: "Tap your third place. / Tippe deinen dritten Ort an.",
      }),
      {
        id: "s3-road", type: "write", title: "A tip for the road", strip: ROAD_STRIP, showText: "s3-cards",
        intro: "Which of Walt’s tips is important on the way to your third place? Write it.",
        introDe: "Welcher Tipp von Walt ist auf dem Weg zu deinem dritten Ort wichtig? Schreibe ihn auf.",
        short: true, minEach: 6,
        questions: [{ q: "", hint: "For the road, you should …" }],
        help: [
          "Is the drive long? Is there a desert or a national park?",
          "Copy one tip from the pictures and start with “For the road, you should …”",
          "For the road, you should take a break every two hours.",
        ],
      },
      beckerTips("start", {
        intro: "Write one tip for each Becker and a safety tip. The place card helps you.",
        introDe: "Schreibe für jeden Becker einen Tipp und dazu einen Sicherheitstipp. Die Ortskarte hilft dir.",
        after: NEXT, afterDe: NEXT_DE,
      }),
    ],
  ],
  doneWhen: {
    ...DONE,
    itemsDe: [
      "Folie 5: ein Foto von meinem dritten Ort und die Fahrzeit von San Francisco.",
      "Folie 5: vier Tipps für die Beckers und ein Sicherheitstipp.",
      "Folie 5: ein Tipp von Walt für die Fahrt.",
    ],
  },
};

/* ======================= G-KURS ======================= */

const G = {
  message: [{
    ...MESSAGE,
    intro: "The Beckers are on the road, and Ben calls Sunny at Road Trip Radio. Something has happened!",
    introDe: "Die Beckers sind unterwegs, und Ben ruft Sunny bei Road Trip Radio an. Es ist etwas passiert!",
  }],
  example: example({
    intro: "This slide is started. Yours gets your third place, your tips and a tip for the road.",
    introDe: "Diese Folie ist angefangen. Deine bekommt deinen dritten Ort, deine Tipps und einen Tipp für die Fahrt.",
    notes: ["A photo of your third place and where it is from", "The drive from San Francisco", "Four tips, a tip for the road and a safety tip"],
    sheetIntro: "Your place cards:",
  }),
  steps: [
    [
      {
        id: "s1-before", type: "write", title: "What is Ben’s problem?", figure: RADIO,
        intro: "Before you listen: look at the picture. Write one sentence.",
        introDe: "Vor dem Hören: Schau dir das Bild an. Was ist Bens Problem? Schreibe einen Satz.",
        short: true, minEach: 5,
        questions: [{ q: "", hint: "I think …" }],
        help: [
          "Look at Ben’s face and at his hand. What does he hold up?",
          "It is an empty string. Who is usually on it?",
          "I think Bruno is gone.",
        ],
      },
      poster({
        intro: "Listen to part 1. Complete the poster.",
        introDe: "Höre Teil 1. Ergänze das Plakat.",
        note: GAS,
        text: "Name:: {Bruno}\nWhat is he?:: a toy {shark}\nColours:: {blue} and white\nSize:: {11|eleven} centimetres\nLast seen (where?):: at a gas {station} near King City\nLast seen (when?):: at half past {eight|8}",
        help: [
          "Tap Play. You can stop and listen again as often as you like.",
          "The size is not in the recording: look back at week 1, the message from Redwood National Park.",
          "Bruno · a toy shark · blue and white · 11 centimetres · at a gas station · at half past eight",
        ],
      }),
      {
        id: "s1-why", type: "gaps", title: "Why was Bruno on the roof?", audio: PART1,
        intro: "Listen again. Why did Ben put Bruno on the roof?",
        introDe: "Höre noch einmal. Warum hat Ben Bruno auf das Autodach gesetzt?",
        text: "Because he needed {~two hands|~2 hands|~both hands}.",
        help: [
          "Listen to the end of part 1. Sunny asks: “Why did you do that?”",
          "Ben had a burger. What do you need for a big burger?",
          "Because he needed two hands for his burger.",
        ],
      },
    ],
    [
      order({
        intro: "Listen to part 2. Tap the pictures in the right order: tip 1, 2, 3, 4, 5.",
        introDe: "Höre Teil 2. In welcher Reihenfolge kommen die Tipps? Tippe die Bilder der Reihe nach an.",
      }),
      {
        id: "s2-tips", type: "gaps", box: true, title: "What does Walt say?", audio: PART2,
        intro: "Listen again. Complete Walt’s tips.",
        introDe: "Höre noch einmal. Ergänze Walts Tipps.",
        rows: [
          { ...TIP.A, tag: "A", text: "You should {download} the map before you go." },
          { ...TIP.B, tag: "B", text: "You should look at the {roof} before you drive." },
          { ...TIP.C, tag: "C", text: "You can often turn {right} at a red light. But first you must {stop}." },
          { ...TIP.D, tag: "D", text: "You should take a break every {two} hours and walk around for {fifteen} minutes." },
          { ...TIP.E, tag: "E", text: "You should fill up your car when the tank is {half} full." },
        ],
        help: [
          "Tap a gap, then tap a word. Start with the tips you remember.",
          "Two words are numbers: every … hours, for … minutes.",
          "download · roof · right, stop · two, fifteen · half",
        ],
      },
      {
        id: "s2-end", type: "gaps", title: "Good news for Ben", audio: PART3,
        intro: "Listen to part 3. Complete the sentences.",
        introDe: "Höre Teil 3. Ergänze die Sätze.",
        text: "Walt found Bruno on the front of his {truck|lorry}.\nThey will meet at Rosie’s {Diner} at {one|1} o’clock.\nNext time, Ben will put Bruno in the {car} with a seat belt.",
        help: [
          "Listen for the place, the time and Ben’s last sentence.",
          "Walt waits near Santa Barbara. You can eat pancakes there.",
          "truck · Diner · one · car",
        ],
      },
    ],
    [
      placeCards("g", {
        intro: "Find your third place and read its card. How long is the drive?",
        introDe: "Finde deinen dritten Ort und lies seine Karte. Wie lange dauert die Fahrt?",
      }),
      place("g", {
        intro: "Choose your third place. How many hours is the drive from San Francisco?",
        introDe: "Wähle deinen dritten Ort. Wie viele Stunden dauert die Fahrt von San Francisco?",
        empty: "Tap your third place.",
      }),
      {
        id: "s3-road", type: "write", title: "A tip for the road", strip: ROAD_STRIP, showText: "s3-cards",
        intro: "Which of Walt’s tips is important on the way to your third place? Say why.",
        introDe: "Welcher Tipp von Walt ist auf dem Weg zu deinem dritten Ort wichtig? Warum?",
        short: true, minEach: 9, phrase: { text: "because", min: 1 },
        questions: [{ q: "", hint: "For the road, you should … because …" }],
        help: [
          "Is the drive long? Is there a desert or a national park on the way?",
          "Take one tip from the pictures. Then say why it is important there.",
          "For the road, you should fill up your car early because there are not many gas stations in the desert.",
        ],
      },
      beckerTips("g", {
        intro: "Write one tip for each Becker and one safety tip for this place.",
        introDe: "Schreibe für jeden Becker einen Tipp und dazu einen Sicherheitstipp für diesen Ort.",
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
    intro: "The Beckers are on the road, and Ben calls Sunny at Road Trip Radio. Something has happened!",
    result: ["Slide 5: your third place, with the drive and two tips for the road"],
  }],
  example: example({
    intro: "This slide is started. Yours gets your third place, your tips and two tips for the road.",
    notes: ["A photo of your third place and where it is from", "The drive from San Francisco", "Four tips, two tips for the road and a safety tip"],
    sheetIntro: "Your place cards:",
  }),
  steps: [
    [
      {
        id: "s1-before", type: "write", title: "What has happened?", figure: RADIO,
        intro: "Before you listen: look at the picture. What do you think has happened? Write one or two sentences.",
        minEach: 6,
        questions: [{ q: "", hint: "I think …" }],
        help: [
          "Look at Ben’s face and at his hand. What does he hold up?",
          "It is an empty string. Who is usually on it?",
          "I think Ben has lost Bruno. He is holding an empty string.",
        ],
      },
      poster({
        intro: "Listen to part 1. Make notes for the poster.",
        note: `Two things are not in the recording: his size and what is around his neck. Look back at week 1. ${GAS}`,
        text: "Name:: {~Bruno}\nWhat is he?:: {~shark}\nColours and size:: {~blue} {~11|~eleven}\nAround his neck:: {~label|~tag|~sign|~card|~phone number}\nLast seen (where?):: {~gas station|~petrol station|~King City}\nLast seen (when?):: {~half past eight|~8:30|~half past 8}",
        help: [
          "Tap Play. You can stop and listen again as often as you like.",
          "Week 1: the message from Redwood National Park has the size, the first message says what Bruno had around his neck.",
          "Bruno · a toy shark · blue and white · 11 cm · a label with a phone number · at a gas station near King City · at half past eight",
        ],
      }),
      {
        id: "s1-why", type: "write", title: "How did Bruno get lost?", audio: PART1,
        intro: "Listen again. Explain in one or two sentences.",
        minEach: 10,
        questions: [{ q: "", hint: "Ben put Bruno …" }],
        help: [
          "Listen to the end of part 1. Sunny asks: “Why did you do that?”",
          "Where did Ben put Bruno? What did he need his hands for? What happened then?",
          "Ben put Bruno on the roof of the car because he needed two hands for his burger. Then they drove away.",
        ],
      },
    ],
    [
      order({ intro: "Listen to part 2. Tap the pictures in the right order: tip 1, 2, 3, 4, 5." }),
      {
        id: "s2-tips", type: "write", title: "What does Walt say?", audio: PART2,
        intro: "Listen again. Write Walt’s tips with “should”, “must” or “can”. Add one detail for each tip.",
        short: true, minEach: 6,
        questions: Object.entries(TIP).map(([tag, p]) => ({ q: "", tag, pic: p.src, alt: p.alt, hint: "You should … / must … / can …" })),
        help: [
          "Stop the recording after each tip and write.",
          "Details: the tank, the parks, 15 minutes, first you must stop, before you drive.",
          "You should look at the roof of your car before you drive.",
        ],
      },
      {
        id: "s2-end", type: "write", title: "Good news for Ben", audio: PART3,
        intro: "Listen to part 3. Answer the questions in full sentences.",
        short: true, minEach: 6,
        questions: [
          { q: "Where did Walt find Bruno?", hint: "He found him …" },
          { q: "Where and when will they meet?", hint: "They will meet …" },
          { q: "Why does Sunny say “No, no, Ben!”?", hint: "Because Ben …" },
        ],
        help: [
          "Listen for the place, the time and what Ben says to his dad.",
          "Ben wants pancakes and says: “Dad, drive faster!” What does Sunny think?",
          "Walt found him on the front of his truck. They will meet at Rosie’s Diner at one o’clock. Ben wants his dad to drive faster, but that is dangerous.",
        ],
      },
    ],
    [
      placeCards("e", { intro: "Find your third place and read its card. How long is the drive?" }),
      place("e", {
        intro: "Choose your third place. How many hours is the drive from San Francisco?",
        empty: "Tap your third place.",
      }),
      {
        id: "s3-road", type: "write", title: "Two tips for the road", strip: ROAD_STRIP, showText: "s3-cards",
        intro: "Which two of Walt’s tips are the most important on the way to your third place? Say why.",
        short: true, minEach: 9, phrase: { text: "because", min: 2 },
        questions: [{ q: "", hint: "For the road, you should …" }, { q: "", hint: "You should also …" }],
        help: [
          "Is the drive long? Is there a desert or a national park on the way?",
          "Take two tips from the pictures. Then say why they are important there.",
          "For the road, you should fill up your car early because there are not many gas stations in the desert. You should also take a break every two hours because the drive takes about 8 hours.",
        ],
      },
      beckerTips("e", {
        intro: "Write one tip for each Becker and one safety tip for this place. Give a reason for two tips.",
        after: NEXT_E,
      }),
    ],
  ],
  doneWhen: {
    ...DONE,
    items: [DONE.items[0], DONE.items[1], "Slide 5: two of Walt’s tips for the road."],
  },
};

export default {
  unit: "california",
  id: "listening",
  week: 6,
  competence: "Listening",
  title: "Road Trip Radio",
  stamp: "CALIFORNIA · WEEK 6",
  levels: { start: START, g: G, e: E },
  // the place cards came in week 5 ("Keep them until week 7")
  sheet: PLACE_SHEET,
  plan: UNIT3_PLAN(),
};
