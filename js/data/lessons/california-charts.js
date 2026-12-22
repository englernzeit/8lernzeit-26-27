/**
 * Unit 3 · Week 4 · Charts — "A plan for $6,000".
 * The teacher's worksheets, page for page ("Instructions Unit 3/
 * Woche4_Charts_LE|GKurs|EKurs.pdf"; texts and tasks as printed there):
 *
 *   Message  the Beckers in Italy last summer: where did all the money go?
 *   Example  slide 7, started: what yours will look like
 *   Step 1   worksheet 1: which chart is it? Then the chart of the Italy
 *            holiday, beside its questions
 *   Step 2   worksheet 4, the price list (circle your four places), then
 *            worksheet 2: the plan for $6,000 and your bar chart
 *   Step 3   worksheet 3: describe your chart, then the surprises
 *   Done     Done when (three ticks about slide 7), the PDF
 *
 * The result of the week: slide 7, the plan for $6,000 as a bar chart with
 * sentences under it.
 */

import { UNIT3_PLAN } from "./california-shared.js";

const IMG = "assets/images/unit3/week4/";
const img = (name, alt) => ({ src: `${IMG}${name}.jpg`, alt });

/* ---------- shared: the pictures, the charts, the prices ---------- */

const ITALY_PIC = {
  ...img("italy", "The Beckers at a café in Italy. The waiter brings the bill, Anna looks into her empty purse: “Where did all our money go?”"),
  w: 1600, h: 660,
};

const PIC = Object.fromEntries(["hotels", "food", "car", "tickets", "extras"].map((n) => [n, `${IMG}${n}.jpg`]));

// The chart of worksheet 1: the last holiday
const ITALY = {
  title: "Ten days in Italy: €4,000", cur: "€", max: 2000, tick: 500, minor: 100, values: true,
  bars: [
    { label: "Hotels", value: 2000 },
    { label: "Food", value: 1000 },
    { label: "Car and petrol", value: 500 },
    { label: "Tickets", value: 300 },
    { label: "Extras", value: 200 },
  ],
};

// E-Kurs: the useful words of its sheet under the chart (two cards)
const ITALY_E = { ...ITALY, words: "The chart shows … · The biggest / smallest part is for … · They spent more / less on … than on … · twice as much on … as on … · half of the budget (50%) · a quarter (25%)" };

const CHART_ICONS = [
  { src: `${IMG}chart-bar.svg`, alt: "a chart with bars", word: "bar chart", alts: ["bar graph"] },
  { src: `${IMG}chart-pie.svg`, alt: "a round chart in three parts", word: "pie chart" },
  { src: `${IMG}chart-line.svg`, alt: "a chart with a line that goes up", word: "line graph", alts: ["line chart"] },
];
const charts = (extra) => ({
  id: "s1-charts", type: "pictures", title: "Which chart is it?",
  box: [{ w: "bar chart" }, { w: "line graph" }, { w: "pie chart" }],
  groups: [{ name: "", items: CHART_ICONS }],
  help: [
    "Bars = a bar chart. A round chart = a pie chart.",
    "A line that goes up and down = a line graph.",
    "bar chart · pie chart · line graph",
  ],
  ...extra,
});

// The five parts of the plan, in the sheet's order
const PARTS = [
  { key: "hotels", label: "Hotels" },
  { key: "food", label: "Food" },
  { key: "car", label: "Car and petrol" },
  { key: "tickets", label: "Tickets" },
  { key: "extras", label: "Extras" },
];

// Worksheet 4: the tickets for the ten places (for the four Beckers together)
const TICKETS = [
  { id: "sf", place: "San Francisco", what: "Alcatraz with ferry", price: "$192", min: 192, max: 192 },
  { id: "la", place: "Los Angeles", what: "Griffith Observatory", price: "free", min: 0, max: 0 },
  { id: "la", place: "Los Angeles", what: "Universal Studios", price: "about $400 to $620", min: 400, max: 620 },
  { id: "sd", place: "San Diego", what: "San Diego Zoo", price: "$312", min: 312, max: 312 },
  { id: "sb", place: "Santa Barbara", what: "Old Mission", price: "$58", min: 58, max: 58 },
  { id: "mo", place: "Monterey", what: "aquarium", price: "$230", min: 230, max: 230 },
  { id: "yo", place: "Yosemite", what: "car $35 + $100 for every visitor from abroad (age 16+)", price: "$235", min: 235, max: 235 },
  { id: "lt", place: "Lake Tahoe", what: "kayak tour (2 hours)", price: "from $308", min: 308, max: 1000 },
  { id: "rw", place: "Redwood", what: "national park", price: "free", min: 0, max: 0 },
  { id: "dv", place: "Death Valley", what: "car (7 days)", price: "$30", min: 30, max: 30 },
  { id: "jt", place: "Joshua Tree", what: "car (7 days)", price: "$30", min: 30, max: 30 },
];

const priceList = (extra) => ({
  id: "s2-prices", type: "prices", open: true, title: "What does it cost?", toolName: "price list",
  boxes: [
    { title: "Sleep", sub: "one night", src: PIC.hotels, items: ["motel: $150", "hotel: $200"] },
    { title: "Eat", sub: "one day", src: PIC.food, items: ["picnics and supermarket: $70", "picnics and restaurants: $100", "only restaurants: $170"] },
    { title: "Drive", sub: "one day", src: PIC.car, items: ["rental car and petrol: $85"] },
  ],
  tickets: {
    src: PIC.tickets, title: "Tickets for your places",
    line: "The best things are often free: beaches, bridges, walks and sunsets!",
    rows: TICKETS.map(({ id, place, what, price }) => ({ id, place, what, price })),
  },
  circle: 4,
  fromWeek: { section: "vocabulary", id: "s3-places" },
  footnote: "All prices are for the four Beckers together. Ticket prices are from December 2026. The prices for sleeping, eating and driving are examples. Prices can change.",
  help: [
    "Tap a place in the table to circle it. Tap it again to take the circle away.",
    "Your three places are on your route (week 2). San Francisco is one of your four places.",
    "Free: Griffith Observatory in Los Angeles and Redwood National Park. Beaches, bridges, walks and sunsets are free too!",
  ],
  ...extra,
});

const plan = (extra) => ({ id: "s2-plan", type: "budget", title: "A plan for $6,000", toolName: "plan", total: 6000, ...extra });

const drawChart = (extra) => ({
  id: "s2-bars", type: "bars", title: "Draw your bar chart", toolName: "chart",
  chartTitle: "The Beckers in California: $6,000", cur: "$", max: 3000, tick: 500, minor: 100, snap: 50,
  parts: PARTS, showText: "s2-plan",
  ...extra,
});

// Worksheet 3: the surprises (Start has them short)
const SURPRISE_START = [
  { ...img("surprise-a", "Thomas leans over the side of a boat, his camera falls into the ocean, a sea lion looks up"), tag: "A", caption: "Thomas’s new camera: $300" },
  { ...img("surprise-b", "Ben in a diner with a big pile of burger boxes"), tag: "B", caption: "Ben’s burgers: $150" },
  { ...img("surprise-c", "Anna next to a red car with a parking ticket"), tag: "C", caption: "Anna’s parking ticket: $90" },
];
const SURPRISE = [
  { ...SURPRISE_START[0], caption: "Thomas drops his camera into the ocean. A new one costs $300." },
  { ...SURPRISE_START[1], caption: "Ben eats too many burgers. You need $150 more for food." },
  { ...SURPRISE_START[2], caption: "Anna gets a parking ticket. She has to pay $90." },
];

const NEXT = "Next step: open slide 7. Tap the chart and type in your five numbers. Write your sentences under the chart.";
const NEXT_DE = "Öffne Folie 7. Tippe auf das Diagramm und gib deine fünf Zahlen ein. Schreibe deine Sätze darunter.";

// The Example: slide 7 with one bar drawn and one sentence written
const example = (car, sentence, extra) => ({
  type: "slides", title: "What your slide looks like",
  slides: [{
    kind: "chart", no: 7, title: "The Beckers in California: $6,000",
    chart: { cur: "$", max: 3000, tick: 500, minor: 100, colours: true, bars: PARTS.map((p) => ({ label: p.label, value: p.key === "car" ? car : null })) },
    sentences: [sentence], empty: 2,
  }],
  sheet: "Download the price list",
  ...extra,
});

const MESSAGE = {
  type: "scene", title: "Where did the money go?",
  pictures: [ITALY_PIC],
  phrase: "Anna: “This time we want a plan! We have $6,000 for 14 days.”",
  result: ["Slide 7: your plan for $6,000 as a bar chart, with sentences under it"],
};

const DONE = {
  title: "Done when",
  intro: "Look at your slide. Tick what is true.",
  introDe: "Schau dir deine Folie an. Hake ab, was stimmt.",
  items: [
    "Slide 7: a bar chart with my five numbers.",
    "Slide 7: my sentences under the chart.",
    "My five parts together are $6,000.",
  ],
};

/* ======================= START (the LE sheets) ======================= */

const START = {
  message: [{
    ...MESSAGE,
    intro: "Last summer the Beckers spent ten days in Italy. Look at Anna: where did all the money go?",
    introDe: "Letzten Sommer waren die Beckers zehn Tage in Italien. Schau Anna an: Wo ist das ganze Geld geblieben?",
    phraseDe: "Anna: „Dieses Mal wollen wir einen Plan! Wir haben 6.000 Dollar für 14 Tage.“",
    resultDe: ["Folie 7: dein Plan für 6.000 Dollar als Balkendiagramm, mit Sätzen darunter"],
  }],
  example: example(1200, "You spend $1,200 on the car and petrol.", {
    intro: "This slide is started. Yours gets all five bars and your sentences.",
    introDe: "Diese Folie ist angefangen. Deine bekommt alle fünf Balken und deine Sätze.",
    notes: ["A bar chart: one bar for each part", "Your five numbers in the chart", "Your sentences under the chart"],
    notesDe: ["Ein Balkendiagramm: ein Balken für jeden Teil", "Deine fünf Zahlen im Diagramm", "Deine Sätze unter dem Diagramm"],
    sheetIntro: "Your price list: / Deine Preisliste:",
  }),
  steps: [
    [
      charts({
        intro: "Which chart is it? Write the right word under each chart.",
        introDe: "Welches Diagramm ist das? Schreibe das richtige Wort darunter.",
        first: true,
      }),
      {
        id: "s1-italy", type: "choice", title: "Ten days in Italy", cols: 2,
        intro: "Look at the chart about the Beckers’ last holiday. Tap the right word.",
        introDe: "Schau dir das Diagramm zum letzten Urlaub der Beckers an. Tippe das richtige Wort an.",
        chart: { ...ITALY, words: "the biggest part = der größte Teil · the smallest part = der kleinste Teil · more than = mehr als · spent = gaben aus" },
        items: [
          { q: "The biggest part is for …", options: ["hotels", "tickets"] },
          { q: "The smallest part is for …", options: ["extras", "food"] },
          { q: "They spent €1,000 on …", options: ["food", "the car"] },
          { q: "They spent more on food than on …", options: ["tickets", "hotels"] },
        ],
        help: [
          "Find the longest bar and the shortest bar.",
          "The longest bar is Hotels (€2,000). The shortest bar is Extras (€200).",
          "1 hotels · 2 extras · 3 food · 4 tickets",
        ],
      },
    ],
    [
      priceList({
        intro: "Tap your four places. San Francisco is circled already. Which things are free?",
        introDe: "Tippe deine vier Orte an. San Francisco ist schon eingekreist. Was ist kostenlos?",
      }),
      plan({
        intro: "This is the plan. Add up the five numbers. Is it $6,000?",
        introDe: "Das ist der Plan. Rechne die fünf Zahlen zusammen. Sind es 6.000 Dollar?",
        sum: true,
        parts: [
          { key: "hotels", name: "Hotels", src: PIC.hotels, note: "13 nights", amount: 2400 },
          { key: "food", name: "Food", src: PIC.food, note: "14 days", amount: 1500 },
          { key: "car", name: "Car and petrol", src: PIC.car, note: "rental car and petrol", amount: 1200 },
          { key: "tickets", name: "Tickets", src: PIC.tickets, note: "zoo, ferry, national parks", amount: 600 },
          { key: "extras", name: "Extras", src: PIC.extras, note: "emergencies, souvenirs", amount: 300 },
        ],
        help: [
          "Add the numbers one by one.",
          "2,400 + 1,500 = 3,900. 3,900 + 1,200 = 5,100.",
          "5,100 + 600 + 300 = 6,000. Yes, it is $6,000.",
        ],
      }),
      drawChart({
        intro: "Draw a bar for each part: tap or drag. One small box is $100.",
        introDe: "Zeichne für jeden Teil einen Balken: tippen oder ziehen. Ein Kästchen sind 100 Dollar.",
        values: { hotels: 2400, food: 1500, car: 1200, tickets: 600, extras: 300 },
        help: [
          "Tap the row of a part. Drag to make the bar longer or shorter.",
          "One small box is $100. There is a strong line every $500.",
          "Hotels 24 boxes, food 15, car and petrol 12, tickets 6, extras 3.",
        ],
      }),
    ],
    [
      {
        id: "s3-describe", type: "gaps", title: "Describe your bar chart", box: true, showText: "s2-bars",
        intro: "Complete the sentences. Use the words in the box.",
        introDe: "Ergänze die Sätze. Benutze die Wörter im Kasten.",
        text: "The biggest part is for {hotels}.\nThe smallest part is for {extras}.\nFood costs ${1,500}.\nYou spend more on {food} than on {tickets}.",
        help: [
          "Look at your chart: the longest bar and the shortest bar.",
          "The longest bar is hotels. The shortest bar is extras.",
          "hotels · extras · 1,500 · food, tickets",
        ],
      },
      {
        id: "s3-surprise", type: "gaps", title: "Surprise!", strip: SURPRISE_START, showText: "s2-plan",
        intro: "Can the Beckers pay for it? Calculate.",
        introDe: "Können die Beckers das bezahlen? Rechne.",
        text: "You have $300 for extras. Thomas’s camera costs $300. $300 – $300 = ${0}.\nNow you need $90 for the parking ticket. Take it from food: $1,500 – $90 = ${1,410}.",
        after: NEXT,
        afterDe: NEXT_DE,
        help: [
          "$300 – $300: how much is left?",
          "Nothing is left: $0. Now food: $1,500 – $90.",
          "$0 · $1,410",
        ],
      },
    ],
  ],
  doneWhen: {
    ...DONE,
    itemsDe: [
      "Folie 7: ein Balkendiagramm mit meinen fünf Zahlen.",
      "Folie 7: meine Sätze unter dem Diagramm.",
      "Meine fünf Teile ergeben zusammen 6.000 Dollar.",
    ],
  },
};

/* ======================= G-KURS ======================= */

const G = {
  message: [{
    ...MESSAGE,
    intro: "Last summer the Beckers spent ten days in Italy, and suddenly all their money was gone. Now they come to you.",
    introDe: "Letzten Sommer waren die Beckers zehn Tage in Italien, und plötzlich war das ganze Geld weg. Jetzt kommen sie zu dir.",
  }],
  example: example(1190, "You spend $1,190 on the car and petrol.", {
    intro: "This slide is started. Yours gets all five bars and your sentences.",
    introDe: "Diese Folie ist angefangen. Deine bekommt alle fünf Balken und deine Sätze.",
    notes: ["A bar chart: one bar for each part", "Your five numbers in the chart", "Four sentences under the chart"],
    sheetIntro: "Your price list:",
  }),
  steps: [
    [
      charts({
        intro: "Which chart is it? Write the right word under each chart.",
        introDe: "Welches Diagramm ist das? Schreibe das richtige Wort darunter.",
      }),
      {
        id: "s1-italy", type: "gaps", title: "Ten days in Italy",
        intro: "Look at the chart about the Beckers’ last holiday. Complete the sentences.",
        introDe: "Schau dir das Diagramm zum letzten Urlaub der Beckers an. Ergänze die Sätze.",
        chart: { ...ITALY, words: "the biggest part = der größte Teil · more … than = mehr … als · less … than = weniger … als · half = die Hälfte" },
        text: "The chart shows the budget for a holiday in {Italy}.\nThe biggest part is for {hotels}.\nThe smallest part is for {extras}.\nThey spent more on {food|hotels} than on the car.\nThey spent €{2,000} on hotels. That is {half|a half} of the budget.",
        help: [
          "Read the title of the chart. Then find the longest and the shortest bar.",
          "Hotels: €2,000 of €4,000. That is half of the budget.",
          "Italy · hotels · extras · food · 2,000 · half",
        ],
      },
    ],
    [
      priceList({
        intro: "Tap your four places. San Francisco is circled already. Which things are free?",
        introDe: "Tippe deine vier Orte an. San Francisco ist schon eingekreist. Was ist kostenlos?",
      }),
      plan({
        intro: "Choose for the Beckers and write the money. Then calculate: how much money is left for extras?",
        introDe: "Wähle für die Beckers und schreib den Betrag dazu. Rechne dann aus: Wie viel Geld bleibt für Extras?",
        showText: "s2-prices",
        parts: [
          { key: "hotels", name: "Hotels", src: PIC.hotels, note: "13 nights", options: [{ label: "motels", amount: 1950 }, { label: "hotels", amount: 2600 }] },
          { key: "food", name: "Food", src: PIC.food, note: "14 days", options: [{ label: "picnics", amount: 980 }, { label: "picnics and restaurants", amount: 1400 }] },
          { key: "car", name: "Car and petrol", src: PIC.car, note: "rental car and petrol for 14 days", amount: 1190 },
          { key: "tickets", name: "Tickets", src: PIC.tickets, note: "zoo, Alcatraz, national parks …", amount: 700 },
          { key: "extras", name: "Extras", src: PIC.extras, note: "the rest of the money", rest: true },
        ],
        help: [
          "Tap motels or hotels, and picnics or picnics and restaurants. Write the money in the box.",
          "Add hotels, food, the car and the tickets. Then: $6,000 minus that = extras.",
          "Motels $1,950 + picnics $980 + car $1,190 + tickets $700 = $4,820. $6,000 – $4,820 = $1,180 for extras.",
        ],
      }),
      drawChart({
        intro: "Draw a bar for each part of your plan: tap or drag. One small box is $100.",
        introDe: "Zeichne für jeden Teil deines Plans einen Balken: tippen oder ziehen. Ein Kästchen sind 100 Dollar.",
        from: "s2-plan",
        help: [
          "Tap the row of a part. Drag to make the bar longer or shorter.",
          "One small box is $100. There is a strong line every $500.",
          "Look at your plan (“Show the plan”). $1,950 = 19 and a half boxes.",
        ],
      }),
    ],
    [
      {
        id: "s3-describe", type: "write", title: "Describe your bar chart", showText: "s2-bars",
        intro: "Write four sentences about your chart.",
        introDe: "Beschreibe dein Balkendiagramm in vier Sätzen.",
        short: true, minEach: 5,
        questions: [
          { q: "", hint: "The biggest part is for …" },
          { q: "", hint: "The smallest part is for …" },
          { q: "", hint: "You spend more on … than on …" },
          { q: "", hint: "You spend $ … on …" },
        ],
        help: [
          "Look at your chart. Which bar is the longest? Which is the shortest?",
          "Compare two bars: You spend more on food than on tickets.",
          "The biggest part is for hotels. The smallest part is for tickets. You spend more on food than on tickets. You spend $1,190 on the car and petrol.",
        ],
      },
      {
        id: "s3-surprise", type: "write", title: "Surprise!", strip: SURPRISE, showText: "s2-plan",
        intro: "Choose one surprise. Where do you take the money from? Write two sentences.",
        introDe: "Wähle eine Überraschung. Woher nimmst du das Geld? Schreibe zwei Sätze.",
        short: true, minEach: 4,
        questions: [
          { q: "", hint: "I choose surprise …" },
          { q: "", hint: "We can spend less on … because …" },
        ],
        after: NEXT,
        help: [
          "Choose A, B or C. How much does it cost?",
          "Take the money from a part of your plan: extras, food or hotels.",
          "I choose surprise B. We can spend less on extras because the Beckers don’t need many souvenirs.",
        ],
      },
    ],
  ],
  doneWhen: DONE,
};

/* ======================= E-KURS ======================= */

const E = {
  message: [{
    ...MESSAGE,
    intro: "Last summer the Beckers spent ten days in Italy, and suddenly all their money was gone. This time they want a plan, and they want it from you.",
  }],
  example: example(1190, "You spend $1,190 on the car and petrol.", {
    intro: "This slide is started. Yours gets all five bars and your sentences.",
    notes: ["A bar chart: one bar for each part", "Your five numbers in the chart", "Five sentences under the chart: compare and say why your plan is good"],
    sheetIntro: "Your price list:",
  }),
  steps: [
    [
      charts({ intro: "Which chart is it? Write the right word under each chart." }),
      {
        id: "s1-italy", type: "write", title: "Ten days in Italy",
        intro: "Look at the chart about the Beckers’ last holiday. Answer the questions in full sentences.",
        chart: ITALY_E,
        minEach: 6,
        questions: [
          { q: "What does the chart show?", hint: "The chart shows …" },
          { q: "How much did they spend on hotels? What part of the budget is that?", hint: "They spent … That is …" },
        ],
        help: [
          "Start like this: The chart shows … / They spent … on hotels.",
          "€2,000 of €4,000 is half of the budget.",
          "The chart shows how the Beckers spent €4,000 in ten days in Italy. They spent €2,000 on hotels. That is half of the budget.",
        ],
      },
      {
        id: "s1-italy-2", type: "write", title: "Ten days in Italy: your opinion",
        intro: "Answer in full sentences. Compare, then give your opinion.",
        chart: ITALY_E,
        minEach: 6,
        questions: [
          { q: "Compare food and the car.", hint: "They spent … on food …" },
          { q: "Which part is too big? Give your opinion.", hint: "I think … because …" },
        ],
        help: [
          "Food: €1,000. The car: €500. Use “twice as much … as …”.",
          "Which bar is the longest? Is that too much for ten days?",
          "They spent twice as much on food as on the car. I think the hotels were too expensive because they cost half of the money.",
        ],
      },
    ],
    [
      priceList({ intro: "Tap your four places. San Francisco is circled already. Which things are free?" }),
      plan({
        intro: "Use the price list. Choose for the Beckers and calculate. All five parts together must be exactly $6,000.",
        note: "Anna: “Not every plan works, so be careful!”",
        showText: "s2-prices",
        table: TICKETS,
        prices: "s2-prices",
        parts: [
          { key: "hotels", name: "Hotels", src: PIC.hotels, times: 13, per: "nights", prices: [150, 200] },
          { key: "food", name: "Food", src: PIC.food, times: 14, per: "days", prices: [70, 100, 170] },
          { key: "car", name: "Car and petrol", src: PIC.car, times: 14, per: "days", prices: [85] },
          { key: "tickets", name: "Tickets", src: PIC.tickets, tickets: { first: { id: "sf", name: "San Francisco", price: 192 }, more: 3 } },
          { key: "extras", name: "Extras", src: PIC.extras, note: "the rest (at least $100 for emergencies)", rest: true, min: 100 },
        ],
        help: [
          "Take a price from the price list: 13 nights × $150 or $200, 14 days × $70, $100 or $170, 14 days × $85.",
          "Tickets: San Francisco $192 + the prices of your three places. Extras = $6,000 minus the other four parts.",
          "Hotels 13 × $150 = $1,950. Food 14 × $100 = $1,400. Car 14 × $85 = $1,190. Tickets $192 + $230 + $235 + $0 = $657. Extras: $6,000 – $5,197 = $803.",
        ],
      }),
      drawChart({
        intro: "Draw a bar for each part of your plan: tap or drag. One small box is $100.",
        from: "s2-plan",
        help: [
          "Tap the row of a part. Drag to make the bar longer or shorter.",
          "One small box is $100. There is a strong line every $500.",
          "Look at your plan (“Show the plan”). $1,950 = 19 and a half boxes.",
        ],
      }),
    ],
    [
      {
        id: "s3-describe", type: "write", title: "Describe your bar chart", showText: "s2-bars",
        intro: "Write five sentences about your chart for the Beckers. Compare at least two parts and say why your plan is good.",
        short: true, minEach: 6,
        phrase: { text: "because", min: 1 },
        questions: [
          { q: "", hint: "The chart shows …" },
          { q: "", hint: "The biggest part is for …" },
          { q: "", hint: "You spend twice as much on … as on …" },
          { q: "", hint: "You spend more on … than on …" },
          { q: "", hint: "This is a good plan because …" },
        ],
        help: [
          "Start with what the chart shows: The chart shows our plan for …",
          "Compare: twice as much … as …, more … than …, half of the budget.",
          "The chart shows our plan for $6,000 in California. The biggest part is for hotels. You spend twice as much on food as on tickets. You spend more on the car than on extras. This is a good plan because the Beckers sleep in motels and save money.",
        ],
      },
      {
        id: "s3-cost", type: "gaps", title: "Surprise!", strip: SURPRISE,
        intro: "All three things happen! How much money do you need?",
        text: "The surprises cost ${540}.",
        help: [
          "Add the three surprises.",
          "$300 + $150 + $90",
          "$540",
        ],
      },
      {
        id: "s3-change", type: "write", title: "Change your plan", showText: "s2-plan",
        intro: "Which parts of your plan do you change? Explain.",
        minEach: 6,
        phrase: { text: "because", min: 1 },
        questions: [
          { q: "", hint: "We can spend less on … because …" },
          { q: "", hint: "We take $ … from …" },
        ],
        after: NEXT,
        help: [
          "Which parts can be smaller? Look at your plan.",
          "You can spend less on hotels (motels), on food (picnics) or on extras.",
          "We can spend less on food because the Beckers can have picnics. We take $400 from food and $140 from extras.",
        ],
      },
    ],
  ],
  doneWhen: DONE,
};

export default {
  unit: "california",
  id: "charts",
  week: 4,
  competence: "Charts",
  title: "A plan for $6,000",
  stamp: "CALIFORNIA · WEEK 4",
  levels: { start: START, g: G, e: E },
  // The sheet to download: the teacher's price list for each level (worksheet 4)
  sheet: {
    sheets: {
      start: "assets/pdf/unit3/week4-prices-start.pdf",
      g: "assets/pdf/unit3/week4-prices-g.pdf",
      e: "assets/pdf/unit3/week4-prices-e.pdf",
    },
    file: "Price_list_California.pdf",
    icon: "paper",
  },
  plan: UNIT3_PLAN(),
};
