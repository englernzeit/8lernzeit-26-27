/**
 * Unit 3 · Week 3 · Mediation — "Thomas needs your help".
 * The teacher's worksheets, page for page ("Instructions Unit 3/
 * Woche3_Mediation_LE|GKurs|EKurs.pdf"; texts and tasks as printed there):
 *
 *   Message  the Beckers at the Golden Gate Bridge, with their questions
 *   Example  slide 3, started: what yours will look like
 *   Step 1   worksheet 1: what do they say? (four places, two cards, so the
 *            pictures stay big), then Thomas wants to say something
 *   Step 2   worksheet 2: the German blog (cross out, mark), tips in English
 *   Step 3   worksheet 4, the info card (a card of its own, and beside the
 *            tasks), then worksheet 3: a tip for each Becker, a safety tip,
 *            the tip for Thomas in German
 *   Done     Done when (three ticks about slide 3), the PDF
 *
 * The result of the week: slide 3, San Francisco (a photo and where it is
 * from, four tips, a safety tip).
 */

import { UNIT3_PLAN } from "./california-shared.js";

const IMG = "assets/images/unit3/week3/";
const img = (name, alt) => ({ src: `${IMG}${name}.jpg`, alt });
// the Beckers' faces, the same as in week 1
const FACE = Object.fromEntries(["anna", "thomas", "lena", "ben"].map((n) => [n, `assets/images/unit3/week1/${n}.jpg`]));

/* ---------- shared: the pictures, the rules, the blog ---------- */

const BECKERS = {
  ...img("beckers-sf", "The Beckers at the Golden Gate Bridge. Anna: “How can we save money?” Thomas: “Wo kann ich gut fotografieren?” Lena: “Where is the best street art?” Ben: “What can I see and eat?”"),
  w: 1600, h: 660,
};
const SF = img("sf", "San Francisco: a cable car on a steep street, the Golden Gate Bridge, Alcatraz and sea lions on a pier");

const PIC = {
  cable: img("say-cablecar", "Thomas leans out of a cable car with his camera, the driver calls to him"),
  car: img("say-carpark", "Thomas on the phone next to a red car with an open window, a raccoon inside, a guard points at it"),
  ferry: img("say-ferry", "Thomas on the phone at the ferry, a woman points at her watch"),
  pier: img("say-pier", "Thomas holds a sandwich out to a sea lion, a man waves his arms"),
};

// The rule box of worksheet 1
const RULES = {
  title: "Good helpers",
  items: ["say only the important things", "use easy words", "don’t translate word for word"],
  de: "Sag nur das Wichtige, benutze einfache Wörter und übersetze nicht Wort für Wort.",
};

// Worksheet 1, task 2: what Thomas wants to say (E has a fourth)
const ASK = [
  { quote: "„Frag mal, wie viel eine Fahrt kostet.“", en: "How much is a ride, please?", keys: [["how much", "what does", "cost", "price", "expensive", "fare"]] },
  { quote: "„Sag ihm, dass wir vier Personen sind.“", en: "There are four of us.", keys: [["four", "4"]] },
  { quote: "„Frag, wo man hier gut fotografieren kann.“", en: "Where can we take good photos here?", keys: [["photo", "picture", "pic"]] },
];
const CAMERA = { quote: "„Meine Kamera ist noch im Cable Car!“", keys: [["camera"], ["cable car", "cablecar", "tram"]] };

const BLOG_PICS = [
  img("blog-singing", "A girl with red hair sings loudly in a cable car, the people next to her cover their ears"),
  img("blog-bridge", "Two teenagers in warm jackets and hats on the Golden Gate Bridge in the fog"),
  img("blog-dog", "A fat dog lies on the carpet of a hotel, people with suitcases walk round it"),
];
const BLOG_TITLE = "Reiseblog: Drei Tage in San Francisco";

const blog = (sentences, extra) => ({
  id: "s2-blog", type: "blog", title: "Tips from a German blog", toolName: "blog",
  pictures: BLOG_PICS, blog: { title: BLOG_TITLE, sentences }, outs: 2,
  ...extra,
});

const info = (I, extra) => ({ id: "s3-info", type: "info", title: "Info card: San Francisco", toolName: "info card", info: I, ...extra });

const PRICES = ["Cable car: $12 per person and ride", "Alcatraz with ferry: $47.95 per person", "Golden Gate Bridge on foot: free"];
const WORDHELP = "steep = steil · foggy = neblig · sea lion = Seelöwe · prison = Gefängnis · hold on tight = sich gut festhalten";
const PRICENOTE = "Prices for a trip in 2027 (checked in December 2026). Prices can change.";

// What the Beckers ask (worksheet 3), with their faces
const ASKS = [
  { who: "Anna", src: FACE.anna, q: "Anna: “How can we save money?”" },
  { who: "Thomas", src: FACE.thomas, q: "Thomas: “Wo kann ich gut fotografieren?”" },
  { who: "Lena", src: FACE.lena, q: "Lena: “Where is the best street art?”" },
  { who: "Ben", src: FACE.ben, q: "Ben: “What can I see and eat?”" },
];

const slide = (tip) => ({
  type: "slides", title: "What your slide looks like",
  slides: [{ kind: "city", no: 3, title: "San Francisco", photo: SF, tips: [tip], empty: 3, safety: "Stay safe:", source: "Picture: info card, week 3" }],
  sheet: "Download the info card",
});

/* ======================= START (the LE sheets) ======================= */

const START = {
  message: [
    {
      type: "scene", title: "Thomas needs your help",
      intro: "The Beckers are in San Francisco. Thomas hardly speaks English. He calls you, his travel agent. Help him!",
      introDe: "Die Beckers sind in San Francisco. Thomas spricht kaum Englisch. Er ruft dich im Reisebüro an. Hilf ihm!",
      pictures: [BECKERS],
      phrase: "This week: you help Thomas and make your San Francisco slide.",
      phraseDe: "Diese Woche: Du hilfst Thomas und machst deine Folie über San Francisco.",
      result: ["Slide 3: San Francisco, with a photo, four tips and a safety tip"],
      resultDe: ["Folie 3: San Francisco, mit einem Foto, vier Tipps und einem Sicherheitstipp"],
    },
  ],
  example: {
    ...slide("Anna: Walk over the Golden Gate Bridge. It is free."),
    intro: "This slide is started. Yours gets your photo, your four tips and your safety tip.",
    introDe: "Diese Folie ist angefangen. Deine bekommt dein Foto, deine vier Tipps und deinen Sicherheitstipp.",
    notes: ["A photo of San Francisco and where it is from", "Four tips: one for each Becker", "One safety tip"],
    notesDe: ["Ein Foto von San Francisco und woher es ist", "Vier Tipps: einer für jeden Becker", "Ein Sicherheitstipp"],
    sheetIntro: "Your info card: / Deine Infokarte:",
  },
  steps: [
    [
      {
        id: "s1-say-a", type: "say", title: "Help Thomas: cable car and car park",
        intro: "What do they say? Tap the right German sentence for Thomas.",
        introDe: "Was sagen sie? Tippe den richtigen deutschen Satz für Thomas an.",
        rules: RULES, from: "en", lang: "de",
        rows: [
          { ...PIC.cable, place: "On the cable car", quote: "“Hold on tight, please! This hill is steep.”", options: ["Halt dich gut fest!", "Steig hier aus!"] },
          { ...PIC.car, place: "At the car park", quote: "“Don’t leave your bags in the car!”", options: ["Lass keine Taschen im Auto!", "Hier darfst du nicht parken."] },
        ],
        help: [
          "Look at the picture. What happens there?",
          "Find the important words: hold on = festhalten, bags = Taschen.",
          "“Hold on tight!” → Halt dich gut fest!",
        ],
      },
      {
        id: "s1-say-b", type: "say", title: "Help Thomas: ferry and Pier 39",
        intro: "What do they say? Tap the right German sentence for Thomas.",
        introDe: "Was sagen sie? Tippe den richtigen deutschen Satz für Thomas an.",
        rules: RULES, from: "en", lang: "de",
        rows: [
          { ...PIC.ferry, place: "At the ferry to Alcatraz", quote: "“The boat leaves in ten minutes. It is cold on the island.”", options: ["Das Schiff fährt in zehn Minuten. Es ist kalt.", "Das Schiff kommt in zehn Stunden."] },
          { ...PIC.pier, place: "At Pier 39", quote: "“Don’t feed the sea lions! But you can take photos.”", options: ["Fotos sind erlaubt, Füttern nicht.", "Fotos sind hier verboten."] },
        ],
        help: [
          "Read every word: minutes or hours? Photos yes or no?",
          "minutes = Minuten, feed = füttern, sea lion = Seelöwe.",
          "“But you can take photos.” → Fotos sind erlaubt.",
        ],
      },
      {
        id: "s1-speak", type: "match", title: "Help Thomas to speak",
        intro: "Now Thomas wants to say something. Which English sentence fits?",
        introDe: "Jetzt möchte Thomas etwas sagen. Welcher englische Satz passt?",
        heads: ["Thomas says", "You say"],
        pairs: ASK.map((a) => [a.quote, a.en]),
        help: [
          "Tap what Thomas says, then the English sentence.",
          "wie viel = how much, vier = four, fotografieren = take photos.",
          "„Frag mal, wie viel eine Fahrt kostet.“ → How much is a ride, please?",
        ],
      },
    ],
    [
      blog([
        { t: "Eine Fahrt mit dem Cable Car kostet zwölf Dollar.", tip: true },
        { t: "Meine Schwester hat dabei laut gesungen!", out: true },
        { t: "Über die Golden Gate Bridge könnt ihr kostenlos laufen.", tip: true },
        { t: "Nehmt eine Jacke mit, denn es ist oft kühl.", tip: true },
        { t: "Am Pier 39 könnt ihr Seelöwen sehen.", tip: true },
        { t: "Lasst keine Taschen im Auto liegen.", tip: true },
        { t: "In unserem Hotel wohnte ein dicker Hund.", out: true },
      ], {
        intro: "Read the blog. Tap two sentences that the Beckers don’t need.",
        introDe: "Lies den Blog. Streiche zwei Sätze, die die Beckers nicht brauchen: Tippe sie an.",
        help: [
          "Which sentences help on the trip? Which are only fun?",
          "Look at the pictures: two of them are not about the trip.",
          "„Meine Schwester hat dabei laut gesungen!“ The Beckers don’t need this.",
        ],
      }),
      {
        id: "s2-tips", type: "gaps", box: true, title: "Tips for the Beckers",
        intro: "Complete the tips in English.",
        introDe: "Ergänze die Tipps auf Englisch.",
        showText: "s2-blog",
        text: "A cable car ride costs ${12}.\nYou can walk over the {bridge}.\nYou should take a {jacket}.\nYou can see {sea lions} at Pier 39.\nYou shouldn’t leave your {bags} in the car.",
        help: [
          "Tap a gap, then a word. The blog is under “Show the blog”.",
          "zwölf = 12, Jacke = jacket, Seelöwen = sea lions, Taschen = bags.",
          "A cable car ride costs $12.",
        ],
      },
    ],
    [
      info({
        picture: SF,
        intro: "San Francisco is a big city on the ocean. It has steep hills and a famous bridge.",
        good: [
          { who: "Anna", src: FACE.anna, text: "Walk over the Golden Gate Bridge. It is free." },
          { who: "Thomas", src: FACE.thomas, text: "Take photos of the bridge from the beach." },
          { who: "Lena", src: FACE.lena, text: "See street art in the Mission District." },
          { who: "Ben", src: FACE.ben, text: "See sea lions at Pier 39. Eat a burrito." },
        ],
        prices: { title: "Prices", de: "Preise", items: PRICES },
        safe: { title: "Stay safe", de: "Sicherheit", items: ["Don’t leave bags or phones in the car.", "Hold on tight on the cable car.", "Take a jacket."] },
        words: WORDHELP, note: PRICENOTE,
      }, {
        intro: "Read the info card. It helps you with your tips.",
        introDe: "Lies die Infokarte. Sie hilft dir bei deinen Tipps.",
      }),
      {
        id: "s3-tips", type: "gaps", box: true, faces: true, title: "A tip for each Becker",
        intro: "Complete one tip for each Becker.",
        introDe: "Ergänze für jeden Becker einen Tipp. Die Infokarte hilft dir.",
        showText: "s3-info",
        rows: [
          { src: FACE.anna, alt: "", place: ASKS[0].q, text: "Walk over the Golden Gate Bridge. It is {free}." },
          { src: FACE.thomas, alt: "", place: ASKS[1].q, text: "You can take photos of the {bridge}." },
          { src: FACE.lena, alt: "", place: ASKS[2].q, text: "Go to the {Mission} District." },
          { src: FACE.ben, alt: "", place: ASKS[3].q, text: "You can see {sea lions} and eat a burrito." },
        ],
        help: [
          "Look at “Good for …” on the info card.",
          "save money = Geld sparen: what is free?",
          "Walk over the Golden Gate Bridge. It is free.",
        ],
      },
      {
        id: "s3-safety", type: "choice", title: "A safety tip", cols: 1,
        intro: "Safety tip: tap the right sentence.",
        introDe: "Sicherheitstipp: Tippe den richtigen Satz an.",
        showText: "s3-info",
        items: [{ q: "Which tip keeps the Beckers safe?", options: ["You shouldn’t leave your phone in the car.", "You should leave your phone in the car."] }],
        help: [
          "Look at “Stay safe” on the info card.",
          "should = sollte, shouldn’t = sollte nicht.",
          "Don’t leave bags or phones in the car.",
        ],
      },
      {
        id: "s3-thomas", type: "write", title: "Tell Thomas in German", lang: "de",
        intro: "Now tell Thomas in German: What can he take photos of?",
        introDe: "Sag es Thomas auf Deutsch: Was kann er fotografieren?",
        minEach: 3,
        questions: [{ q: "", hint: "Du kannst … fotografieren." }],
        after: "Next step: make slide 3: a photo of San Francisco, your four tips and your safety tip. Write down where the photo is from.",
        afterDe: "Erstelle Folie 3: ein Foto, deine vier Tipps und deinen Sicherheitstipp. Schreib die Quelle des Fotos dazu.",
        help: [
          "Look at your tip for Thomas.",
          "bridge = Brücke, beach = Strand.",
          "Du kannst die Brücke vom Strand aus fotografieren.",
        ],
      },
    ],
  ],
  doneWhen: {
    title: "Done when",
    intro: "Look at your slide. Tick what is true.",
    introDe: "Schau dir deine Folie an. Hake ab, was stimmt.",
    items: [
      "Slide 3: a photo of San Francisco and where it is from.",
      "Slide 3: four tips, one for each Becker.",
      "Slide 3: my safety tip.",
    ],
    itemsDe: [
      "Folie 3: ein Foto von San Francisco und woher es ist.",
      "Folie 3: vier Tipps, einer für jeden Becker.",
      "Folie 3: mein Sicherheitstipp.",
    ],
  },
};

/* ======================= G-KURS ======================= */

const G = {
  message: [
    {
      type: "scene", title: "Thomas needs your help",
      intro: "The Beckers are in San Francisco, and they have questions. Thomas hardly speaks English, so he calls you, his travel agent. Help him!",
      introDe: "Die Beckers sind in San Francisco und haben Fragen. Thomas spricht kaum Englisch, also ruft er dich im Reisebüro an. Hilf ihm!",
      pictures: [BECKERS],
      phrase: "This week: you help Thomas and make your San Francisco slide.",
      result: ["Slide 3: San Francisco, with a photo, four tips and a safety tip"],
    },
  ],
  example: {
    ...slide("Anna: You can walk across the Golden Gate Bridge. It is free."),
    intro: "This slide is started. Yours gets your photo, your four tips and your safety tip.",
    introDe: "Diese Folie ist angefangen. Deine bekommt dein Foto, deine vier Tipps und deinen Sicherheitstipp.",
    notes: ["A photo of San Francisco and where it is from", "Four tips: one for each Becker", "One safety tip: “You shouldn’t …”"],
    sheetIntro: "Your info card:",
  },
  steps: [
    [
      {
        id: "s1-say-a", type: "say", title: "Help Thomas: cable car and car park",
        intro: "What do they say? Tell Thomas the important things in German.",
        introDe: "Was sagen sie? Erkläre Thomas das Wichtigste auf Deutsch.",
        rules: RULES, from: "en", lang: "de", minEach: 5,
        rows: [
          { ...PIC.cable, place: "On the cable car", quote: "“Hold on tight, please! We’re going down a steep hill. Don’t lean out to take photos.”", hint: "Du sollst dich … und du darfst nicht …" },
          { ...PIC.car, place: "At the car park", quote: "“Don’t leave anything in your car. Lock the doors and take your bags with you.”", hint: "Du sollst nichts … und …" },
        ],
        help: [
          "You don’t need every word. What must Thomas do? What must he not do?",
          "hold on tight = sich gut festhalten, lean out = sich hinauslehnen, lock = abschließen.",
          "Du sollst dich gut festhalten, und du darfst dich nicht zum Fotografieren hinauslehnen.",
        ],
      },
      {
        id: "s1-say-b", type: "say", title: "Help Thomas: ferry and Pier 39",
        intro: "What do they say? Tell Thomas the important things in German.",
        introDe: "Was sagen sie? Erkläre Thomas das Wichtigste auf Deutsch.",
        rules: RULES, from: "en", lang: "de", minEach: 5,
        rows: [
          { ...PIC.ferry, place: "At the ferry to Alcatraz", quote: "“The boat leaves in ten minutes. It’s cold on the island, and you can’t buy food there.”", hint: "Das Schiff … Auf der Insel …" },
          { ...PIC.pier, place: "At Pier 39", quote: "“Please don’t feed the sea lions. They can bite! But you can take photos.”", hint: "Du darfst die Seelöwen nicht … Aber …" },
        ],
        help: [
          "Three things for the ferry: when, cold, no food.",
          "leave = abfahren, feed = füttern, bite = beißen.",
          "Das Schiff fährt in zehn Minuten. Auf der Insel ist es kalt, und man kann dort nichts zu essen kaufen.",
        ],
      },
      {
        id: "s1-speak", type: "say", title: "Help Thomas to speak",
        intro: "Now help Thomas to speak. Say it in English.",
        introDe: "Jetzt möchte Thomas etwas sagen. Sag es auf Englisch.",
        from: "de", lang: "en", short: true,
        rows: ASK.map(({ quote, keys }) => ({ quote, keys })),
        help: [
          "Don’t translate “Frag mal” or “Sag ihm”: just ask or say it.",
          "How much …? · There are … · Where can we …?",
          "„Frag mal, wie viel eine Fahrt kostet.“ → How much is a ride, please?",
        ],
      },
    ],
    [
      blog([
        { t: "Wir waren im August in San Francisco." },
        { t: "Eine Fahrt mit dem Cable Car kostet zwölf Dollar pro Person.", tip: true },
        { t: "Meine Schwester hat dabei die ganze Zeit laut gesungen!", out: true },
        { t: "Über die Golden Gate Bridge könnt ihr kostenlos laufen.", tip: true },
        { t: "Nehmt eine Jacke mit: Auch im Sommer ist es oft neblig und kühl.", tip: true },
        { t: "Am Pier 39 liegen viele Seelöwen in der Sonne.", tip: true },
        { t: "Im Mission District gibt es bunte Wandbilder und gute Burritos.", tip: true },
        { t: "Lasst nie Taschen oder Handys im Auto liegen.", tip: true },
        { t: "In unserem Hotel wohnte ein dicker Hund namens Elvis.", out: true },
      ], {
        intro: "Read the blog. Mark the useful tips. Cross out two sentences that the Beckers don’t need.",
        introDe: "Markiere die nützlichen Tipps. Streiche zwei Sätze, die die Beckers nicht brauchen.",
        mark: true,
        help: [
          "Choose a pen, then tap a sentence. Tap it again to take the mark away.",
          "A tip says what to do, what it costs or what you can see. Two sentences are only funny stories.",
          "„Lasst nie Taschen oder Handys im Auto liegen.“ is a useful tip.",
        ],
      }),
      {
        id: "s2-tips", type: "write", title: "Tips for the Beckers",
        intro: "Write four tips for the Beckers in English.",
        introDe: "Schreibe vier Tipps für die Beckers auf Englisch.",
        note: "You don’t know a word? Say it in an easier way: Wandbilder → street art",
        showText: "s2-blog",
        short: true, minEach: 4,
        questions: [{ q: "", hint: "You can …" }, { q: "", hint: "You should …" }, { q: "", hint: "You shouldn’t …" }, { q: "", hint: "… costs …" }],
        help: [
          "Use the sentences you marked in the blog.",
          "kostenlos = free, Jacke = jacket, Seelöwen = sea lions, Taschen = bags.",
          "You shouldn’t leave bags or phones in the car.",
        ],
      },
    ],
    [
      info({
        picture: SF,
        intro: "San Francisco is a big city on the ocean. It has steep hills, old cable cars and the Golden Gate Bridge. It is often foggy.",
        good: [
          { who: "Anna", src: FACE.anna, text: "You can walk across the Golden Gate Bridge. It is free." },
          { who: "Thomas", src: FACE.thomas, text: "You can take great photos of the bridge from Crissy Field beach." },
          { who: "Lena", src: FACE.lena, text: "There is a lot of street art in the Mission District." },
          { who: "Ben", src: FACE.ben, text: "There are sea lions at Pier 39. You can eat a burrito in the Mission District." },
        ],
        prices: { title: "Prices", de: "Preise", items: PRICES },
        safe: { title: "Stay safe", de: "Sicherheit", items: ["Leave nothing in the car.", "Hold on tight on the cable car.", "Take a jacket."] },
        words: WORDHELP, note: PRICENOTE,
      }, {
        intro: "Read the info card. Use it for your tips.",
        introDe: "Lies die Infokarte. Benutze sie für deine Tipps.",
      }),
      {
        id: "s3-tips", type: "write", title: "A tip for each Becker",
        intro: "Write one tip for each Becker. Use the info card.",
        introDe: "Schreibe für jeden Becker einen Tipp. Die Infokarte hilft dir.",
        showText: "s3-info",
        short: true, minEach: 5,
        questions: [
          { ...ASKS[0], hint: "You can …" },
          { ...ASKS[1], hint: "You can take …" },
          { ...ASKS[2], hint: "Go to …" },
          { ...ASKS[3], hint: "You can see …" },
        ],
        help: [
          "Every Becker has a “Good for …” on the info card.",
          "Thomas asks in German, but your tip is in English.",
          "Anna: You can walk across the Golden Gate Bridge. It is free.",
        ],
      },
      {
        id: "s3-safety", type: "write", title: "A safety tip",
        intro: "Write one safety tip.",
        introDe: "Schreibe einen Tipp zur Sicherheit.",
        showText: "s3-info",
        minEach: 4,
        questions: [{ q: "", hint: "You shouldn’t …" }],
        help: [
          "Look at “Stay safe” on the info card.",
          "You shouldn’t + what not to do.",
          "You shouldn’t leave your bags in the car.",
        ],
      },
      {
        id: "s3-thomas", type: "write", title: "Tell Thomas in German", lang: "de",
        intro: "Thomas can’t read your page. Write your tip for him in German.",
        introDe: "Thomas kann deine Seite nicht lesen. Schreibe deinen Tipp für ihn auf Deutsch.",
        minEach: 5,
        questions: [{ q: "", hint: "Du kannst …" }],
        after: "Next step: make slide 3: a photo of San Francisco, your four tips and your safety tip. Write down where the photo is from.",
        afterDe: "Erstelle Folie 3: ein Foto, deine vier Tipps und deinen Sicherheitstipp. Schreib die Quelle des Fotos dazu.",
        help: [
          "Only the important things, in easy words.",
          "the best view = die beste Aussicht, beach = Strand.",
          "Du kannst die Brücke vom Strand Crissy Field aus gut fotografieren.",
        ],
      },
    ],
  ],
  doneWhen: {
    title: "Done when",
    intro: "Check your slide. Tick what is true.",
    introDe: "Prüf deine Folie. Hake ab, was stimmt.",
    items: [
      "Slide 3: a photo of San Francisco and where it is from.",
      "Slide 3: four tips, one for each Becker.",
      "Slide 3: my safety tip.",
    ],
  },
};

/* ======================= E-KURS ======================= */

const E = {
  message: [
    {
      type: "scene", title: "Thomas needs your help",
      intro: "The Beckers have arrived in San Francisco, and they have lots of questions. Thomas hardly speaks English, so he calls you, his travel agent, for help.",
      pictures: [BECKERS],
      phrase: "This week: you help Thomas and make your San Francisco slide.",
      result: ["Slide 3: San Francisco, with a photo, four tips and a safety tip"],
    },
  ],
  example: {
    ...slide("Anna: You should walk across the Golden Gate Bridge because it is free."),
    intro: "This slide has been started. Yours will show your photo, your four tips and your safety tip.",
    notes: ["A photo of San Francisco and where it is from", "Four tips, one for each Becker, two with a reason", "One safety tip: “To stay safe, you should …”"],
    sheetIntro: "Your info card:",
  },
  steps: [
    [
      {
        id: "s1-say-a", type: "say", title: "Help Thomas: cable car and car park",
        intro: "What do they say? Tell Thomas the important things in German.",
        rules: RULES, from: "en", lang: "de", minEach: 6,
        rows: [
          { ...PIC.cable, place: "On the cable car", quote: "“Hold on tight, please! We’re going down a very steep hill now. Keep your bags inside, and please don’t lean out of the car to take photos.”" },
          { ...PIC.car, place: "At the car park", quote: "“Thieves love parked cars! Never leave anything in your car, not even an old jacket. Lock your doors and take all your bags with you.”" },
        ],
        help: [
          "Thomas needs to know what to do, not every word.",
          "thieves = Diebe, lean out = sich hinauslehnen, lock = abschließen.",
          "Halt dich gut fest und lass die Taschen drin. Lehn dich zum Fotografieren nicht hinaus.",
        ],
      },
      {
        id: "s1-say-b", type: "say", title: "Help Thomas: ferry and Pier 39",
        intro: "What do they say? Tell Thomas the important things in German.",
        rules: RULES, from: "en", lang: "de", minEach: 6,
        rows: [
          { ...PIC.ferry, place: "At the ferry to Alcatraz", quote: "“The boat leaves in ten minutes, so please have your tickets ready. It’s often cold and windy on the island. And remember: you can’t buy any food there.”" },
          { ...PIC.pier, place: "At Pier 39", quote: "“Please don’t feed the sea lions, and stay behind the fence. They look sleepy, but they can bite! You can take as many photos as you like.”" },
        ],
        help: [
          "Find the four important things at the ferry: when, tickets, weather, food.",
          "fence = Zaun, sleepy = müde, bite = beißen.",
          "Nicht füttern und hinter dem Zaun bleiben, sie beißen! Fotos darfst du so viele machen, wie du willst.",
        ],
      },
      {
        id: "s1-speak", type: "say", title: "Help Thomas to speak",
        intro: "Now help Thomas to speak. Say it in English.",
        from: "de", lang: "en", short: true,
        rows: [...ASK.map(({ quote, keys }) => ({ quote, keys })), CAMERA],
        help: [
          "Say what he means, not his words: “Frag mal” is not part of it.",
          "How much …? · There are … of us. · Where can …? · I left …",
          "„Meine Kamera ist noch im Cable Car!“ → My camera is still in the cable car!",
        ],
      },
    ],
    [
      blog([
        { t: "Wir waren im August in San Francisco und haben uns sofort in die Stadt verliebt." },
        { t: "Eine Fahrt mit dem Cable Car kostet zwölf Dollar pro Person, egal wie weit man fährt.", tip: true },
        { t: "Meine Schwester hat dabei die ganze Zeit laut gesungen!", out: true },
        { t: "Wer lieber zu Fuß geht, läuft kostenlos über die Golden Gate Bridge.", tip: true },
        { t: "Zieht euch warm an: Selbst im Sommer ist es oft neblig und kühl.", tip: true },
        { t: "Tickets für die Gefängnisinsel Alcatraz solltet ihr einige Wochen vorher im Internet kaufen, denn sie sind schnell ausverkauft.", tip: true },
        { t: "Am Pier 39 liegen viele Seelöwen in der Sonne.", tip: true },
        { t: "Im Mission District findet ihr bunte Wandbilder und sehr gute Burritos.", tip: true },
        { t: "Lasst nie Taschen oder Handys im Auto liegen, auch nicht für fünf Minuten.", tip: true },
        { t: "In unserem Hotel wohnte übrigens ein dicker Hund namens Elvis.", out: true },
      ], {
        intro: "Read the blog. Mark everything that helps the Beckers. Cross out two sentences that they don’t need.",
        mark: true,
        help: [
          "Choose a pen, then tap a sentence. Tap it again to take the mark away.",
          "Useful: prices, what to take, what to book, what to see, what to be careful about.",
          "„Tickets für … Alcatraz solltet ihr einige Wochen vorher im Internet kaufen“ is useful.",
        ],
      }),
      {
        id: "s2-tips", type: "write", title: "Tips for the Beckers",
        intro: "Write five tips for the Beckers in English. Use your own words.",
        note: "You don’t know a word? Say it in an easier way: ausverkauft → there are no more tickets",
        showText: "s2-blog",
        short: true, minEach: 5,
        questions: [{ q: "" }, { q: "" }, { q: "" }, { q: "" }, { q: "" }],
        help: [
          "Use what you marked. You can … · You should … · You shouldn’t … · … costs …",
          "Don’t translate the blog sentence by sentence: write the tip in easy English.",
          "You should buy your Alcatraz tickets online a few weeks before, because they sell out fast.",
        ],
      },
    ],
    [
      info({
        picture: SF,
        intro: "San Francisco is a big city on a bay, with steep hills, old cable cars and the famous Golden Gate Bridge. It is often foggy, even in summer.",
        good: [
          { who: "Anna", src: FACE.anna, text: "Walking across the Golden Gate Bridge is free." },
          { who: "Thomas", src: FACE.thomas, text: "You get the best view of the bridge from Crissy Field beach." },
          { who: "Lena", src: FACE.lena, text: "The Mission District is full of colourful street art. Chinatown is great for food." },
          { who: "Ben", src: FACE.ben, text: "You can watch sea lions at Pier 39, visit the old prison on Alcatraz and eat a burrito in the Mission District." },
        ],
        prices: { title: "Prices", items: PRICES },
        safe: { title: "Stay safe", items: ["Leave nothing in the car: no bags, no phones, no jackets.", "Hold on tight when you ride a cable car.", "Take a jacket. The wind from the ocean is cold."] },
        words: WORDHELP, note: PRICENOTE,
      }, {
        intro: "Read the info card. Use it for your tips.",
      }),
      {
        id: "s3-tips", type: "write", title: "A tip for each Becker",
        intro: "Write one tip for each Becker. Use the info card. Give a reason (because …) for two tips.",
        showText: "s3-info",
        minEach: 6,
        phrase: { text: "because", min: 2 },
        questions: ASKS.map((a) => ({ ...a })),
        help: [
          "Every Becker has a “Good for …” on the info card; say it in your own words.",
          "A reason: … because it is free / because the view is great / because …",
          "Thomas: You should go to Crissy Field beach because you get the best view of the bridge from there.",
        ],
      },
      {
        id: "s3-safety", type: "write", title: "A safety tip",
        intro: "Write one safety tip.",
        showText: "s3-info",
        minEach: 6,
        questions: [{ q: "", hint: "To stay safe, you should …" }],
        help: [
          "Look at “Stay safe” on the info card.",
          "To stay safe, you should … / you shouldn’t …",
          "To stay safe, you should never leave anything in your car, not even a jacket.",
        ],
      },
      {
        id: "s3-thomas", type: "write", title: "Tell Thomas in German", lang: "de",
        intro: "Thomas can’t read your page. Tell him the two most important things in German.",
        minEach: 5,
        questions: [{ q: "", hint: "Das Wichtigste: …" }, { q: "", hint: "Und: …" }],
        after: "Next step: make slide 3: a photo of San Francisco, your four tips and your safety tip. Write down where the photo is from.",
        help: [
          "Which two tips are the most important for Thomas? Photos? Safety?",
          "Easy German, no translation word for word.",
          "Von Crissy Field aus hast du den besten Blick auf die Brücke. Lass nichts im Auto liegen.",
        ],
      },
    ],
  ],
  doneWhen: {
    title: "Done when",
    intro: "Check your slide against these three points.",
    items: [
      "Slide 3 shows a photo of San Francisco and says where it is from.",
      "Slide 3 has four tips, one for each Becker, two of them with a reason.",
      "Slide 3 has my safety tip: “To stay safe, you should …”",
    ],
  },
};

export default {
  unit: "california",
  id: "mediation",
  week: 3,
  competence: "Mediation",
  title: "Thomas needs your help",
  stamp: "CALIFORNIA · WEEK 3",
  levels: { start: START, g: G, e: E },
  // The sheet to download: the teacher's info card for each level (worksheet 4)
  sheet: {
    sheets: {
      start: "assets/pdf/unit3/week3-info-start.pdf",
      g: "assets/pdf/unit3/week3-info-g.pdf",
      e: "assets/pdf/unit3/week3-info-e.pdf",
    },
    file: "Info_card_San_Francisco.pdf",
    icon: "paper",
  },
  plan: UNIT3_PLAN(),
};
