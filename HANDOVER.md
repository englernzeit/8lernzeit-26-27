# Handover — how this project actually works

`README.md` says what the site *is*. `DESIGN-SYSTEM.md` locks how it *looks*.
`spec-addendum_1.md` holds the build-in-stages rule. This file is the third
thing: how the project **behaves**, the conventions it follows, and the traps
that have already cost a day each. Read it before changing a competence page,
the answer sheet, or anything about card layout.

---

## 1. How it ships

```
git push origin main   →   Cloudflare Pages rebuilds   →   live
```

There is no build step, no bundler, no `node_modules`, no secrets, no
environment variables. The repo is the site: plain ES6 modules loaded by
`index.html`, served as files. Anything you can open with
`python -m http.server` behaves exactly like production.

That also means **a broken push is live within a minute**. Verify before you
push (section 7).

The working rhythm with Claude has been: build and verify → the teacher says
"push" → commit and push straight to `main`. There are no branches, no PRs,
and no CI. Commit messages explain *why*, in prose, and end with the
`Co-Authored-By:` line.

## 2. The shape of the app

```
index.html          <main id="app">, loads js/app.js
js/app.js           registers three routes, mounts the router; a page's own
                    code (sectionView, or lessonView and the kit) is fetched
                    only when that page opens (dynamic import)
js/router.js        hash router; unknown route → the map
js/views/
  mapView.js        the night island, the four unit pins, Today's Plan
  unitView.js       one unit's grid of competence cards
  sectionView.js    a competence page — the big one (~3000 lines)
  taskReport.js     read-only: what the answer sheet says about progress
  taskMemory.js     gives a task card a memory across refreshes
js/components/
  exercises.js      ~50 exercise factories, dispatched by card type
  journalCarousel.js  the one-card-at-a-time swipe stage
  wordMaster.js · pictureVocab.js · checklist.js · backTab.js
js/state/
  answersStore.js   names, answers, Word Master scores (localStorage)
  checklistStore.js Today's Plan ticks
js/utils/
  pdf.js            the answer sheet, written byte by byte — no library
  video.js
js/data/
  units.js          navigation + map pin/card positions (single source of truth)
  competences/      one module per unit × competence, plus index.js (the registry)
```

Routes, exactly three:

| hash | view |
|---|---|
| `#/` | the map |
| `#/unit/:unitId` | the unit's competence grid |
| `#/unit/:unitId/:sectionId` | a competence page |

The map and the unit page load only a few small files. A competence page
fetches `sectionView.js` (with all the old exercises and texts) when it
opens, and a lesson week fetches `lessonView.js`, the kit and the weeks;
the unit page fetches its kind in the background, so the tap on a card is
quick. A view that loads its code first checks `router.version` before it
draws, so a learner who has moved on meanwhile is not pulled back.

## 3. The content model

A competence module default-exports one object:

```js
export default {
  title: "The -ing form",
  deck:  { label, subtitle, accent, slides },   // optional swipe deck, shown first
  guide: { label, subtitle, types: [...] },     // optional theory/reference block
  steps: [ { step, subtitle, accent, layout, cards: [...] } ],
  wordMaster: { courses: [...] },               // optional vocabulary drill
  pictureVocab: { courses: [...] },             // optional picture deck
};
```

**The step convention is the differentiation**, and nothing enforces it — it
is a convention you must keep:

| step | `subtitle` | who it is for |
|---|---|---|
| 1 | `"LE"` | the weakest group |
| 2 | `"G-Kurs"` | the middle |
| 3 | `"E-Kurs"` | the strongest |
| 4 | `""` | the starred ★ challenge, for anyone who finishes |

A learner works **one** step — their own course. Several parts of the code
depend on knowing that: the answer sheet collapses the steps nobody opened and
sums only the ones they did, because counting all three would make a finished
sheet read as a third done.

Each card is `{ type, kind, title, intro, help, ... }` and is dispatched on
`type` by `buildCard` in `sectionView.js`; `exercises.js` exports 48 factories. Adding
one means: a factory in `exercises.js`, a `case` in `buildCard`, CSS, and — if
the learner can answer it — a branch in `gatherCardEntries` so it reaches the
PDF.

**Not every card is a task.** `text`, `game`, `word-cards`, `phrase-reference`,
`video`, `image` and `comment-view` carry no answer, so they are not numbered
on screen. The predicate lives in `taskReport.js` as `isNumberedTask()` and is
used by **both** the renderer and the answer sheet — so "Task 4" on screen and
"Task 4" on the sheet are always the same task. Do not inline that list again.

## 4. Layout: the flowing card model

This is the single most important thing to understand before touching layout.

**Cards size to their own content, and the page scrolls.** Each step is a
horizontal one-card-at-a-time carousel whose stage grows to the active card's
height (`measure()` in `journalCarousel.js`). A card taller than the screen
simply scrolls the page.

There is no fixed card size, no shrink-to-fit and no vertical page-pager.
`buildCoverPage`, `buildVerticalPager` and `fitUniformCards` are still in
`sectionView.js` but are **deliberately unused** — they implement the older
full-screen paged model. Flip them back on only if you intend to return to it,
and know that every "fit", "scale" and "overlay coordinate" assumption comes
back with them.

Two consequences worth remembering:

- **Height on iPad.** `svh` is unreliable in iPad Safari, so the real viewport
  height is measured in JS and published as `--app-vh`; CSS reads
  `var(--app-vh, 100svh)`. Never hard-code viewport units for a full-height box.
- **Every card of a step is in the DOM at once**, not just the visible one. Any
  selector you write — in code or in a test probe — must be scoped to the card
  you mean, or you will read the wrong one.

**Unit art must be scoped to its unit.** Scene backgrounds, skylines and photos
are selected with `[data-unit="<id>"][data-section="<id>"]`, which `sectionView`
sets on the view. Forget the `data-unit` half and Unit 1's New York photos bleed
into Unit 2's school.

## 5. What is stored, and where

Everything is `localStorage`. There is no backend and no account, so **a
learner's work lives in one browser on one device.** Clearing Safari's data, or
moving from the iPad to a laptop, starts them empty. Nothing can be recovered;
if the work ever has to follow a student, that is a backend, not a tweak.

Keys:

| key | holds |
|---|---|
| `explorer:name` | the learner's name, one per device |
| `explorer:answers:<unitId>:<sectionId>` | one object with every answer on that page |
| `explorer:wordmaster:<unitId>:<sectionId>[:course]` | `{correct, total}` |
| `explorer:wordmaster-answers:<unitId>:<sectionId>[:course]` | what was typed, keyed by a hash of the sentence (the drill reshuffles, so never by position) |
| `english-explorer.todays-plan` | the homepage checklist ticks |

Inside a page's answer object, every key starts with the task's stem
`step<n>-task<m>` (the card also carries it as `data-task-key`, which is how the
answer sheet finds a card in the DOM). Beyond the per-exercise fields:

- `…-check` — the verdict a Check button last printed, e.g. `"5 / 6 correct"`.
  Only a real `n / m` is stored; some cards use the same line to nag
  ("Tap an idea first") and that is not a verdict.
- `…-game` — a game's running tally, e.g. `"2/3 words"`.

Two ways an answer gets persisted, and you need to know which you are in:

1. **The component is told.** Most exercises take `values` / `keyFor` /
   `onChange` from `sectionView` and manage their own keys. Written tasks,
   right/wrong, the email and essay editors all work this way.
2. **The card is given a memory.** The self-checking exercises — gap fills,
   event order, matching, choice cards, inline choice — keep their state in
   their own closures and knew nothing about storage. `taskMemory.js` reads
   their fields out of the DOM instead, so the exercises stay unaware that
   storage exists. Two rules there:
   - **No key depends on position.** Several of these shuffle their rows on
     purpose (not giving the order away *is* the event-order task), so a field
     is keyed by a hash of the text beside it.
   - **A choice is replayed as a tap**, not written into the DOM, because
     tapping is what the exercise understands: a wrong option disables itself,
     the right one locks the question. So the wrong attempts come back too.

   If a score was stored, Check is pressed once on restore to put the greens,
   reds and locks back — **only** if a score was stored. A task nobody checked
   must never be checked for them.

   Not covered: the chip exercises (group sort, sentence build, tap match),
   which hold nothing typed or picked from a list. They appear in Unit 1 only.

## 6. The answer sheet (PDF)

`js/utils/pdf.js` writes the PDF by hand — no library, no print dialog. It
implements only what the sheet needs: positioned text, rules, highlight bands.
Text is WinAnsi (CP1252), so German umlauts print; characters above U+00FF need
an entry in `CP1252_EXTRAS` or they become `?`.

**It is designed to fit one page**, and it does for every page of both units,
whether one step was worked or all three. The rules that keep it there:

- One header line: `Unit 2 · Reading · Name · Date`, tally right-aligned.
- One row per task: number, title, score, and the learner's work beside it.
- **Answers the app confirmed right are not printed.** The score column counts
  them (`4/5`); the row shows what went wrong, marked `×`. This is both the
  biggest saving and what a teacher actually scans for.
- Unanswered questions print nothing — the state column says `not started` or
  `wrote 2/5`.
- Steps nobody opened collapse to one line at the foot.
- Type sizes are four constants at the top of the file (`S_HEAD`, `S_STEP`,
  `S_TASK`, `S_NOTE`). 7pt body is deliberate; nudge it if it prints too small.

`taskReport.js` decides each row's state and score; `gatherCardEntries` in
`sectionView.js` collects what one card holds. A score comes from the live
check bar if there is one, otherwise from the store — so a reloaded page reports
this session, not last week. A consequence to accept: a task checked before a
refresh still reports that score even if its card is now empty on screen. The
detail rows show it empty, so the two together tell the truth.

## 7. How to verify before pushing

The teacher reviews on **iPad Safari**, so that is the target. Headless Chrome
is what catches the mistakes first:

```bash
cd <repo>
python -m http.server 8099 &
# write a probe page at the repo root, then:
"C:/Users/home/AppData/Local/Google/Chrome/Application/chrome.exe" \
  --headless=new --disable-gpu --hide-scrollbars --no-sandbox \
  --run-all-compositor-stages-before-draw \
  --user-data-dir=<a fresh dir each run> \
  --window-size=1200,900 --virtual-time-budget=9000 \
  --screenshot=<abs path>        # or --dump-dom
# then: rm -f __probe.html ; pkill -f "http.server 8099" ; taskkill //F //IM chrome.exe
```

Hard-won details:

- `--window-size` **needs the comma**. And headless Chrome has a ~500px minimum
  layout width, so a 390px "iPad portrait" test is meaningless.
- The probe pattern that works: an HTML file at the repo root that copies
  `index.html`'s body (`<main id="app">`), sets `location.hash`, imports
  `./js/app.js`, drives the UI, and writes its findings into a `<pre>` that
  `--dump-dom` then returns. Importing a data module in the probe lets it fill
  in the *correct* answers on purpose.
- To capture a PDF instead of downloading it, monkey-patch
  `URL.createObjectURL` before clicking, then read the blob as text and pull the
  `(...) Tj` strings out — that is the sheet's text, readable line by line.
- Navigating to `#/` and back re-renders a competence page from scratch. That is
  the same code path a refresh takes, which is how the persistence work was
  tested without reloading.
- `getComputedStyle` during a CSS transition returns the **start** value. Use
  `getBoundingClientRect`, or set `transition: none !important` on
  `.jcar__holder, .jcar__stage` for clean screenshots.
- A long Python script in a bash heredoc breaks on quoting. Write the script to
  a file first, then run it.

## 8. Traps that have already bitten

**The CSS specificity trap — hit twice, cost a day each.** A state class like
`.exo-ps__idea--on` is `(0,1,0)` and loses to `.exo-ps__idea:hover:not(:disabled)`
`(0,3,0)`. The state simply never renders, and what you see instead is usually
`:focus-visible`. Write state rules as **two-class** selectors
(`.exo-ps__idea.exo-ps__idea--on`) and order them **after** the hover/disabled
rules. Same thing bit `.exo-phrases__de--cover` against
`.exo-phrases--reveal .exo-phrases__de`.

**Never promise an interaction that does not exist.** An instruction once said
"Tap a word to see what it means" on twenty cards where tapping did nothing.
If the text describes an interaction, implement it or change the text.

**On the old full-screen pager, iOS jumped the caret in a `<textarea>`** inside
the transformed container; single-line `<input>` was the fix. The pager is off
now, but if it ever comes back, so does that.

**A lesson builds all its cards at once, and a picture loads as soon as it
has an address, even on a hidden card.** So while `renderLessonView` builds,
`el("img", { src })` (and `srcset`) writes the address into `data-src`
(`holdPictures` in `js/kit/util.js`); `go()` wakes the pictures of the card on
screen, then its two neighbours. `loading="lazy"` does not help here: the
cards are stacked on top of each other, so all of them count as on screen. A
widget that makes a picture later (a tap, a side pane) is not held. The
comic's grid shows 520px copies (`comic-*-s.jpg`, through `srcset`); the full
picture opens on a tap.

**`checklistStore.js` claims it is "the ONLY use of localStorage in the app".**
That comment is stale — `answersStore.js` is now by far the heaviest user.

## 9. Where the source material lives (not in git)

| | where |
|---|---|
| Worksheets, answer keys and audio, Units 1–2 (≈138 MB) | `Desktop\8 Klasse 26-27\LZ\` |
| The three Lernzeitplan `.docx` (LE / GK / EK, with dates) | `Downloads\website 9 ful lernzeit\more assets\` |
| Full-size originals behind every cropped image (≈326 MB) | `assets/_original/` — **gitignored**, this PC only |

Content on the site is built from those worksheets, per level. Where the paper
and the site disagree, the site has followed the worksheet it was built from —
including one case where the Reading answer key's line numbers contradict its
own text, and one where the plan promises prices the LE listening audio never
mentions.

## 10. The sibling project

`../9_lernzeit_26-27` (Klasse 9) **shares this engine** — router, view
structure, exercise components, the PDF answer sheet, the stores — but has a
completely different visual language (a watercolour traveller's journal, versus
this one's lit island at night). Nothing visual should be copied between them.
When you touch shared component CSS, check it still obeys this project's
`DESIGN-SYSTEM.md`.

Since 22 Dec 2026 there is one deliberate exception: the new-system week pages
(Unit 3 on, section 12) take Klasse 9's page *structure* and widget kit, by the
teacher's decision. The look is still this project's own: the files were
copied and redrawn in night, glass and light, not shared.

## 11. House style

- Comments explain **why**, not what. Match the density and voice of the file
  you are in; several of them read as prose and should stay that way.
- The data modules carry a header comment listing what each step contains.
  Keep it current — it is the fastest way to see a page's shape.
- German help text (`help:`) is for the learner; English is the task language.
- Commit messages: a short subject, then prose explaining the reasoning, then
  `Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>`.

## 12. New-system pages (Unit 3 on)

Unit 3 is a nine-week project ("A travel guide for the Beckers", story in
`docs/units/california/story.md`). Its weeks are not competence pages but
**lesson pages**, one per week, built on the engine from Klasse 9:

- **Routing:** `js/app.js` renders `renderLessonView` when
  `LESSONS["<unit>/<section>"]` exists (`js/data/lessons/index.js`), and the
  old `renderSectionView` otherwise, so weeks that are not built yet still
  show the old "coming soon" page. `system: 2` on a unit adds "Week N" to its
  cards on the unit page.
- **A week's data:** one module in `js/data/lessons/` with `levels.start`,
  `levels.g`, `levels.e`. Each level has `message` (a list of cards, each
  `type: "comic" | "family" | "scene"`; a scene = two pictures side by side
  with their `w`/`h`, a line in big type, optionally the week's `result`),
  `example` (`type: "map-pins"` = a started map, `type: "slides"` = started
  slides; both with notes and the sheet to download), `steps` (three arrays
  of cards), `doneWhen` and an optional `canDo`. Every task has an `id`, a
  `type` from the kit and `help` (three tiers). What all weeks share (the
  ten places, the map sheet, the Lernzeitplan) is in
  `js/data/lessons/california-shared.js`.
- **One card can read another:** a widget gets `ctx.peek(id)` (another
  task's saved state) and `ctx.onEnter(fn)` (run when its card opens). The
  week 2 route uses it to bring in the three places and the agency's name.
- **Week 1 follows the teacher's worksheets page for page**
  (`Instructions Unit 3/Woche1_Reading_*.pdf`, kept out of git): worksheet 1
  = Message, worksheet 2 = the story in Step 1, worksheet 3 = the tasks in
  Steps 1 and 2, worksheet 4 = the map in Step 3. Texts and tasks are as
  printed; the pictures are cut from the worksheets into
  `assets/images/unit3/week1/` (the comic per level, six panels each).
  The comic also exists as a 58-second film with English subtitles
  (`Instructions Unit 3/Beckers_Film_Subtitles.mp4`, 1080p, 37 MB). On the
  site it is `assets/video/unit3/beckers-film.mp4` (720p, 4.6 MB, about
  0.65 Mbit/s, so a class can stream it at once on one Wi-Fi; with a
  poster frame; Cloudflare Pages takes 25 MB a file at most). It waits
  behind "Watch the film" on the comic card of every level, is loaded
  only on that tap, plays in the comic's place, and "Back to the comic"
  brings the panels back. Leaving the card pauses it.
- **Week 2 follows its worksheets the same way**
  (`Woche2_Vocabulary_*.pdf`): worksheet 1 = Step 1 (the pictures on two
  cards, so they stay big; then "Which word is it?"), worksheet 2 = Step 2
  (Bruno's tips on two cards of five places; who likes which place),
  worksheets 3 and 4 = Step 3 (agency, three places, five facts, the route).
  The Message and the Example are ours: the Beckers at the signpost, and
  slides 1 and 2 as they will look (`route-example.jpg` = the route sheet
  with a pen route drawn on). Pictures in `assets/images/unit3/week2/` (the
  LE sheet has its own Yosemite picture: `tip-yo-bear.jpg`).
- **Week 3 follows its worksheets too** (`Woche3_Mediation_*.pdf`):
  worksheet 1 = Step 1 (Thomas's four situations on two cards, with the
  sheet's "Good helpers" rules on top; then "Help Thomas to speak"),
  worksheet 2 = Step 2 (the German blog; then tips in English), worksheet 4
  = the info card, its own card at the start of Step 3 and also opened
  beside the tasks, worksheet 3 = the rest of Step 3 (a tip for each
  Becker, a safety tip, Thomas in German). The Message (the Beckers at the
  Golden Gate) and the Example (slide 3 started) are ours. Pictures in
  `assets/images/unit3/week3/`; the faces are week 1's.
- **Week 4 follows its worksheets** (`Woche4_Charts_*.pdf`): worksheet 1 =
  Step 1 (which chart is it; then the Italy holiday's chart beside its
  questions; E's six questions are on two cards so they fit), worksheet 4
  (the price list, "What does it cost?") = the first card of Step 2, where
  the learner circles four places (San Francisco is always circled; the
  three places from week 2's route come in already circled), worksheet 2 =
  the rest of Step 2 (the plan for $6,000, then the bar chart), worksheet 3
  = Step 3 (describe your chart; the surprises). The Message (the Beckers
  in Italy, "Where did all our money go?") and the Example (slide 7 started)
  are ours. G and E draw their bars from their own plan, so a bar is right
  within $50 of the learner's own number; Start's plan is given. Pictures in
  `assets/images/unit3/week4/` (the three chart types are drawn as SVG).
- **Week 5 follows its worksheets** (`Woche5_Passive_*.pdf`): Step 1 opens
  with the guide (the teacher's overview picture; the film and the grammar
  booklet behind buttons; the booklet, `Woche5_Passive_Theorieheft.pdf`,
  also opens beside the grammar tasks), then worksheet 1; worksheet 2 =
  Step 2 (which picture, then the sentence, then the quiz); Step 3 = the
  place cards (pages 4 and 5) and worksheet 3. The route of week 2 chooses
  the place: its first stop after San Francisco is slide 4.
- **Week 6 follows its worksheets** (`Woche6_Listening_*.pdf`, three
  recordings): worksheet 1 = Step 1 (the MISSING poster), worksheet 2 =
  Step 2 (Walt's five tips), worksheet 3 = Step 3 (the route's second stop
  is slide 5). Bruno's size and his label are not in the recording but in
  week 1's story; Help says so.
- **Week 7 follows its worksheets** (`Woche7_Writing_*.pdf`): Thomas's
  boring postcard ("nice" five times) against Lena's = Step 1, better words
  and linking words, then Thomas's card again = Step 2, the fourth place
  (slide 6) = Step 3: a small plan of four boxes, then the text with its
  goals (words, linking words, no "nice").
- **Week 8 follows its worksheets** (`Woche8_Speaking_*.pdf`): the worst
  travel agent and the three parts of a good answer = Step 1, the learner's
  own answers = Step 2, check the guide, talk cards 1 to 7 and the talk
  with a timer = Step 3. The sheet asks learners to record the four
  questions on the iPad; here the Beckers ask aloud (`asked`, the
  browser's own voice, ten seconds for each answer).
- **Week 9 follows its worksheets** (`Woche9_TravelFair_*.pdf`): "What if
  …?" = Step 1, pack the bag and say goodbye (slide 8, talk card 8) =
  Step 2, last check and the whole talk against the clock = Step 3. After
  Done stands "At the fair" (`canDo` with `canDoLabel`): the listening
  sheet and the booking, filled in on the day, so they are not counted and
  not in the PDF.
- **The place cards are shared** by weeks 5 to 9
  (`js/data/lessons/california-places.js`: the nine cards per level, the
  sheet to download, `placeCards()`, `beckerTips()`).
- **Cards on screen:** Message, Example, Step 1–3, Done, Can do. Start shows
  German under the English, G-Kurs on a tap ("Deutsch"), E-Kurs none.
- **The kit:** `js/kit/` (the widgets: `createX(task, ctx)`, reporting through
  `ctx.update(state, result)`), registered in `js/kit/index.js`. New for this
  project: `map-pins` (names onto the California map; also slots for the
  ocean and the states, names already given, MEXICO and a compass, as on the
  teacher's map sheet), `done-when` (the week's three ticks), `family` (the
  Beckers), `comic` (six panels, tap one to see it large), `story` (a text
  with pictures and numbered messages; it also opens behind "Show the
  text") and `find` (copy the words from the text; right if they contain a
  key word). Extended: `choice` (`cols`; `open` = no right answer, no
  Check), `true-false` (`notInText`; `withMessage` = the proof is a message
  number) and `write` (`questions` = one box per question). The map
  outline is generated from Natural Earth (public domain) into
  `js/kit/californiaMap.js`.
  Week 2 added `pictures` (a word under each picture, in groups, the word
  box to read; right in any case, with or without spaces, plural too),
  `places` (a place from a picker in each row, a word or a reason beside
  it; the Check looks for one of the new words), `agency` (name and slogan,
  seen at once on a lit sign; Start builds the name from idea keys) and
  `slides` (the Example's white slides). Extended: `gaps` (`rows` = a
  picture, a place and its drive time per row; `pick` = tap one of two
  words, as "circle the right word"; typed words count without spaces),
  `map-pins` (`route` = tap three places in order, the line runs from San
  Francisco, the hours are checked against Bruno's tips), `write`
  (`short`, `track` = the new words light up and are counted, `phrase` =
  "so you should" counted) and `find` (five rows or fewer stand in one
  column; spaces and hyphens do not count).
  Week 3 added `say` (a picture, what someone says, and the learner's
  version in the other language: tap one of three on Start; written on G/E,
  where German answers count by words and the teacher reads them, while
  English requests are checked loosely by key words), `blog` (tap sentences
  with two pens, "Useful" and "Not needed", at most two crossed out; Start
  has only the cross-out pen) and `info` (the info card: picture, "good
  for" each Becker, prices, safety, words). Extended: `slides` (`kind:
  "city"` = the white city slide; one slide alone stands beside the
  notes), `write` (`questions` with `src` = a face beside each question;
  `lang` on the boxes), `gaps` (`faces` = round faces in rows mode). A task
  can carry `rules` (a tinted box over the task, as the sheet's "Good
  helpers") and `note`/`noteDe` (one line under the intro). `showText` can
  name any card by id, and that card's `toolName` makes the button "Show
  the blog" or "Show the info card". A task that reports words and no
  score is stamped WRITTEN and counts as written work in the PDF.
  Week 4 added `bars` (`js/kit/bars.js`: bars lying down on the sheet's
  grid; drawn with a finger or the mouse, or with the arrow keys in $50
  steps; checked against `values`, or against the plan named in `from`;
  `barChart()` from the same file draws a finished chart anywhere),
  `budget` (the plan for $6,000: given amounts on Start with "Together"
  and "Is it $6,000?"; on G a choice to tap and its money to type; on E
  nights × price, the tickets for the circled places checked against
  `table`, and the extras that are left, at least `min`) and `prices` (the
  price list; tap up to `circle` places, a fifth is refused; `fromWeek`
  brings in week 2's route places). A widget can read another week's
  saved state with `ctx.week(section, id)`. Extended: `slides` (`kind:
  "chart"` = slide 7 with its chart and sentences), `pictures` (a group
  with no name has no name column), `gaps` (money counts with or without
  "$" and the thousands comma) and `write` (a `short` box grows with its
  text). A task can carry `chart` (a chart on the left, the task on the
  right, "Useful words" under the chart) and `strip` (three small pictures
  with a letter and a caption over the task). The bars are sliders, so the
  card's swipe and its arrow keys leave them alone.
  Weeks 5 and 6 added `place` (choose a place, then its fact or its drive),
  `placecards`, `grammar` (the booklet) and the player `js/kit/audio.js`
  (`task.audio`; the file is loaded into memory, so going back works on any
  web server). A task can carry `figure` (a picture beside the task, above
  it when wide). Extended: `gaps` (`poster`, note lines "~ …", `{~words}` =
  contains, whole sentences, `tag` on a row's picture), `match` and `order`
  (pictures), `write` (`pic`, `tag`), `slides` (`lines`). Cards that only
  show something are listed once, in `SHOW_ONLY` (`js/kit/index.js`); the
  PDF and the percentages leave them out.
  Weeks 7 to 9 added `postcard`, `mark` (underline with one pen or more;
  `{word#n}`, `#-` counts either way), `frames` (open sentence starts; no
  Check), `letter` (a text with goals), `phrases` (the help sheet), `tick`,
  `asked`, `talkcards`, `talk` (timer, cards, tries), `bag`, `listen` and
  `turn`; their styles are in `css/components/kit-talk.css`. What the
  learner wrote in earlier weeks comes back through `js/kit/guide.js`: the
  places and slides on the "Your guide" line, the headings of the talk
  cards. Extended: `place` (`ask: "plan"` with `boxes`), `write`
  (`maxEach`), `slides` (`kind: "talk"`, a city `text`). `showText` also
  takes a list (help sheet and place card; one is open at a time).
- **Stored:** `explorer:level` (Start / G / E, chosen once) and
  `explorer:lesson:<unit>:<section>:<level>`. Separate from the old keys.
- **PDFs:** `js/utils/lessonPdf.js` writes the teacher's PDF (answers, the
  ticks, then the Lernzeitplan for all nine weeks on page 2). The student's
  own map is the teacher's map page for the level, cut from the worksheets
  into `assets/pdf/unit3/week1-map-{start,g,e}.pdf` ("Download your map");
  week 2's route map likewise into `week2-route-{start,g,e}.pdf` ("Download
  your route map"). A week names its sheets in `lesson.map`, or in
  `lesson.sheet` when the download is not a map: week 3's is the info card
  (`week3-info-{start,g,e}.pdf`, `icon: "paper"`), week 4's the price list
  (`week4-prices-{start,g,e}.pdf`), weeks 5 and 6 the place cards
  (`week5-places-{start,g,e}.pdf`); the booklet is `week5-grammar.pdf`.
  Week 7 gives the place cards again, week 8 the talk cards to print
  (`week8-talkcards-*.pdf`), week 9 the listening sheet
  (`week9-listen-*.pdf`).
- **The slide template:** week 2's Example also gives the whole guide as
  eight started slides (`assets/pptx/unit3/travel-guide-{start,g,e}.pptx`,
  `template` in the Example's data): sentence starts from the weekly tasks,
  photo fields, a chart to edit on slide 7, and what to do in which week in
  the speaker notes. If a task changes, change its slide too.
- **Verify:** every card at 1024×768 and 768×1024 on all three levels, the
  body of each card without overflow (the text panels scroll on purpose),
  a Check with a wrong answer, Help, Show the text, both PDFs.

- **Open to students since 23 Dec 2026.** To build a later unit out of
  sight, give it `locked: true, preview: true` in `js/data/units.js`:
  students see "Coming soon" and a direct link bounces to the map, while
  the teacher opens `#/preview` once on a device to see it there
  (`#/preview/off` closes it; a flag in that device's localStorage,
  `explorer:preview`). To release a unit, delete both lines.
- **Units 1 and 2 are closed since 30 Dec 2026** (the class works on Unit 3
  now). Same switch, plus `badge: "Closed"`, the word on the card. To open
  one again, delete its three lines (`locked`, `preview`, `badge`).

All nine weeks are built from the teacher's worksheets: 1 Reading,
2 Vocabulary, 3 Mediation, 4 Charts, 5 Grammar, 6 Listening, 7 Writing,
8 Speaking, 9 Presentation. The files of a
locked unit are on the public site all the same, only not linked.
