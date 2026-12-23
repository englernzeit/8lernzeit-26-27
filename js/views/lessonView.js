/**
 * Lesson view — one week of a project unit (from Unit 3: the Beckers'
 * travel guide). The engine is Klasse 9's new system: one card at a time,
 * the slots in the header, answers saved per level, a PDF for the teacher.
 * The week follows the teacher's project format (Instructions Unit 3.md):
 *
 *   Message  the Beckers: cards of three kinds, in the week's order —
 *            comic, family, scene (pictures + the week's job in one line)
 *   Example  what the result looks like: a started map (map-pins) or the
 *            started slides (slides), and the sheet to download (the map,
 *            or week 3's info card: lesson.sheet)
 *   Step 1–3 the three steps, each with Help (hint → more help → example)
 *   Done     "Done when" — three ticks about your own work — and the PDF
 *   Can do   an extra after Done, not counted
 *
 * Look: the night island (DESIGN-SYSTEM.md, "New-system pages"). Everything
 * the student presses is a raised glass key that sinks in; the one thing to
 * do next is the lit key; a finished task gets a stamp drawn in light.
 * Old units never pass through here.
 */

import { KIT, SHOW_ONLY } from "../kit/index.js";
import { barChart } from "../kit/bars.js";
import { createAudio } from "../kit/audio.js";
import { planStrip } from "../kit/place.js";
import { guidePlaces } from "../kit/guide.js";
import { el, RING, holdPictures, wakePictures } from "../kit/util.js";
import { LESSONS } from "../data/lessons/index.js";
import { getUnit } from "../data/units.js";
import { LEVELS, getLevel, setLevel, levelLabel, getRecords, saveRecord } from "../state/lessonStore.js";
import { getName, setName } from "../state/answersStore.js";
import { buildLessonPdf } from "../utils/lessonPdf.js";
import { downloadPdf } from "../utils/pdf.js";

const SLOTS = [
  { id: "message", label: "Message" },
  { id: "example", label: "Example" },
  { id: "step1", label: "Step 1" },
  { id: "step2", label: "Step 2" },
  { id: "step3", label: "Step 3" },
  { id: "done", label: "Done" },
];

// Line icons (DESIGN-SYSTEM.md §7: inline, stroke = currentColor, no fill)
const icon = (paths) => `<svg class="licon" viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;
const BACK = icon('<path d="M15 5l-7 7 7 7"/>');
const DOWNLOAD = icon('<path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14"/>');
const COURSE = icon('<path d="M7 4h10v16l-5-3.5L7 20z"/>');
const PAPER = icon('<path d="M4 20h15a2 2 0 0 0 2-2V5a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v13a2 2 0 0 1-4 0v-7a1 1 0 0 1 1-1h3"/><path d="M11 8h6M11 12h6M11 16h4"/>');
const HELP = icon('<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.4a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.7M12 16.8v.1"/>');
const CLOSE = icon('<path d="M7 7l10 10M17 7 7 17"/>');
const PENCIL = icon('<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/>');
const MAPSHEET = icon('<path d="M9 4 3 7v13l6-3 6 3 6-3V4l-6 3-6-3z"/><path d="M9 4v13M15 7v13"/>');
const FILM = icon('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9.2v5.6l4.8-2.8z"/>');

/** The stamp's arc path lives in one hidden SVG per document. */
function ensureDefs() {
  if (document.getElementById("lesson-defs")) return;
  document.body.insertAdjacentHTML(
    "beforeend",
    `<svg id="lesson-defs" width="0" height="0" style="position:absolute" aria-hidden="true">
      <path id="l-arc" d="M66 66m-50 0a50 50 0 1 1 100 0a50 50 0 1 1 -100 0"/>
    </svg>`,
  );
}

/** The stamp, drawn in light: it lands on a task when it is finished. */
function stamp(arc) {
  const box = el("div", {
    html: `<svg class="lstamp" viewBox="0 0 132 132" aria-hidden="true">
      <circle cx="66" cy="66" r="62" fill="none" stroke="currentColor" stroke-width="2"/>
      <circle cx="66" cy="66" r="38" fill="none" stroke="currentColor" stroke-width="1.2"/>
      <text font-size="10.5" letter-spacing="2"><textPath href="#l-arc">${arc}</textPath></text>
      <text class="lstamp__big" x="66" y="74" text-anchor="middle" font-size="24" font-weight="600"></text>
      <text class="lstamp__small" x="66" y="90" text-anchor="middle" font-size="11"></text>
    </svg>`,
  });
  return box.firstElementChild;
}

/**
 * @param {HTMLElement} root
 * @param {string} unitId
 * @param {string} sectionId
 */
export function renderLessonView(root, unitId, sectionId) {
  const lesson = LESSONS[`${unitId}/${sectionId}`];
  root.innerHTML = "";
  // a locked unit (not in the teacher's preview) bounces back to the map
  if (getUnit(unitId)?.locked) {
    window.location.hash = "/";
    return;
  }
  if (!lesson) {
    window.location.hash = `/unit/${unitId}`;
    return;
  }
  ensureDefs();
  const level = getLevel();
  if (!level) {
    root.append(levelPicker(null, (lv) => {
      setLevel(lv);
      renderLessonView(root, unitId, sectionId);
    }));
    return;
  }
  root.append(buildLesson(root, lesson, level));
}

/* ======================= the page ======================= */

function buildLesson(root, lesson, level) {
  const L = lesson.levels[level];
  const { unit, id: section } = lesson;
  const unitInfo = getUnit(unit);
  const records = getRecords(unit, section, level);
  const labelOf = (slot) => SLOTS.find((s) => s.id === slot)?.label ?? (slot === "cando" ? "Can do" : slot);
  const german = level === "start" ? "shown" : level === "g" ? "tap" : "none";
  const arcBase = lesson.stamp ?? lesson.title.toUpperCase();
  // the reading text: a clipping ("text"), pictures + messages ("story")
  // or an info card ("info"); cards to read, not tasks
  const isReading = (c) => c.type === "text" || c.type === "story" || c.type === "info";
  const textCard = L.steps.flat().find(isReading);
  // "Show the text" opens the week's text, or the card it names (showText: id)
  // (or several: a list; or a sheet that is no card of its own: the object)
  const textsFor = (task) => [task.showText ?? true].flat().map((t) =>
    (typeof t === "string" ? L.steps.flat().find((c) => c.id === t) : typeof t === "object" ? t : textCard)).filter(Boolean);
  // the student's own sheet for this level (the teacher's PDF page): the map,
  // or (week 3) the info card
  const SHEET = lesson.sheet ?? lesson.map;
  const sheetLink = (label, sheet = SHEET) => el("a.lbtn.key.ex__sheet", {
    href: sheet.href ?? sheet.sheets[level], download: sheet.file ?? "map.pdf",
    html: `${sheet.icon === "paper" ? PAPER : MAPSHEET}<span>${label}</span>`,
  });

  // the pictures of all cards wait until their card comes near (see go)
  holdPictures(true);
  const view = el(`div.lesson.lesson--u${unitInfo?.number ?? 0}`, { "data-level": level });
  const tasks = []; // counted tasks: { id, slot, title }
  const cards = []; // { slot, node, kind, task?, stamp?, back, next }
  const onEnter = new Map(); // task id → what its widget does when the card opens
  let pos = 0;

  /* --- records ------------------------------------------------ */
  const rec = (id) => (records[id] ??= {});
  const save = (id) => saveRecord(unit, section, level, id, records[id]);
  const isDone = (t) => !!records[t.id]?.result?.done;

  function ctxFor(task) {
    return {
      state: records[task.id]?.state ?? null,
      // another card's saved answers (the route reads the three places)
      peek: (id) => (id ? records[id]?.state ?? null : null),
      // a card of another week (week 4's price list circles week 2's places)
      week: (sec, id) => getRecords(unit, sec, level)[id]?.state ?? null,
      onEnter: (fn) => onEnter.set(task.id, fn),
      update(state, result) {
        const r = rec(task.id);
        r.state = state;
        r.result = result;
        if (result.checked && r.firstScore == null) r.firstScore = result.score;
        save(task.id);
        refresh();
      },
    };
  }

  /* --- the card head: title, instruction, German, Help, the text --- */
  function head(task, extra) {
    const h = el("header.lcard__head", {}, el("h2.lcard__title", { text: task.title }));
    if (extra) h.append(el("p.lcard__extra", { text: extra }));
    if (task.intro) {
      const intro = el("div.lcard__intro", {}, el("p", { text: task.intro }));
      if (task.introDe && german !== "none") {
        const de = el("p.lcard__de", { text: task.introDe, lang: "de" });
        if (german === "tap") {
          de.hidden = true;
          const btn = el("button.lcard__de-btn", { type: "button", text: "Deutsch", "aria-expanded": "false" });
          btn.addEventListener("click", () => {
            de.hidden = !de.hidden;
            btn.setAttribute("aria-expanded", String(!de.hidden));
          });
          intro.append(btn);
        }
        intro.append(de);
      }
      h.append(intro);
    }
    // the sheet's rule box ("Good helpers ✓ … ✓ …") and its one-line tips
    if (task.rules) {
      const R = task.rules;
      h.append(el("div.lcard__rules", {},
        el("p.lcard__rules-line", {}, el("span.lcard__rules-h", { text: R.title }),
          R.items.map((t) => el("span.lcard__rule", {}, el("span.ex__ring", { html: RING }), t))),
        R.de && german === "shown" ? el("p.lcard__rules-de", { lang: "de", text: R.de }) : null));
    }
    if (task.note) {
      h.append(el("p.lcard__note", {}, task.note,
        task.noteDe && german === "shown" ? el("span.lcard__note-de", { lang: "de", text: task.noteDe }) : null));
    }
    return h;
  }

  /**
   * Help in three taps (the teacher's format): a hint, more help, an
   * example. It opens as a note over the card, so nothing below moves.
   */
  function helpTool(task, node) {
    const LABELS = german === "shown" ? ["Tipp", "Mehr Hilfe", "Beispiel"] : ["Hint", "More help", "Example"];
    const list = el("ol.lhelp__list");
    const more = el("button.lhelp__more", { type: "button" });
    const note = el("div.lhelp", { role: "dialog", "aria-label": "Help", hidden: true },
      el("button.lhelp__close", { type: "button", html: CLOSE, "aria-label": "Close help", onclick: () => close() }),
      list, more);
    const btn = el("button.lcard__tool.lcard__tool--help", { type: "button", "aria-expanded": "false", html: `${HELP}<span>${german === "shown" ? "Help / Hilfe" : "Help"}</span>` });
    let shown = 0;
    const reveal = () => {
      if (shown >= task.help.length) return;
      list.append(el("li.lhelp__tier", {}, el("span.lhelp__label", { text: LABELS[shown] }), el("span", { text: task.help[shown] })));
      shown += 1;
      more.hidden = shown >= task.help.length;
      more.textContent = LABELS[shown] ?? "";
    };
    const close = () => {
      note.hidden = true;
      btn.setAttribute("aria-expanded", "false");
    };
    btn.addEventListener("click", () => {
      if (note.hidden) {
        if (!shown) reveal();
        note.hidden = false;
        btn.setAttribute("aria-expanded", "true");
      } else close();
    });
    more.addEventListener("click", reveal);
    node.append(note);
    return btn;
  }

  /** "Show the text": the article opens beside the task (above it on portrait). */
  function textTool(main, card) {
    const what = card.toolName ?? "text";
    const shut = () => {
      if (pane) pane.hidden = true;
      btn.setAttribute("aria-expanded", "false");
      label.textContent = `Show the ${what}`;
    };
    const label = el("span", { text: `Show the ${what}` });
    const btn = el("button.lcard__tool", { type: "button", "aria-expanded": "false", html: PAPER });
    btn.append(label);
    let pane = null;
    main.addEventListener("sheet", shut);
    btn.addEventListener("click", () => {
      if (!pane) {
        pane = el(`div.lclip.lcard__pane.lcard__pane--${card.type}`, { role: "region", "aria-label": card.text?.headline ?? card.story?.title ?? card.title });
        pane.hidden = true;
        main.append(pane);
      }
      const open = pane.hidden || !main.classList.contains("is-text-open");
      // one sheet at a time beside the task
      if (open) main.dispatchEvent(new CustomEvent("sheet"));
      // drawn fresh each time: a task shown here (the blog) shows the marks as they are now
      if (open) pane.replaceChildren(KIT[card.type](card, { state: records[card.id]?.state ?? null, peek: (id) => (id ? records[id]?.state ?? null : null) }));
      main.classList.toggle("is-text-open", open);
      pane.hidden = !open;
      btn.setAttribute("aria-expanded", String(open));
      label.textContent = open ? `Hide the ${what}` : `Show the ${what}`;
    });
    return btn;
  }

  /**
   * One card = head + content + the bottom bar. The widget's Check row
   * moves into the bar, so Back, Check and Next are always in one place.
   * kind: "show" (nothing to do: Next is lit), "task" (Check is lit
   * until checked, then Next), "done".
   */
  function addCard(slot, node, main, kind, task) {
    const back = el("button.lbtn.lbtn--quiet.lcard__back", { type: "button", html: `${BACK}<span>Back</span>` });
    const next = el("button.lbtn.key.lcard__next", { type: "button", text: "Next" });
    const bar = el("footer.lcard__bar", {}, back, el("span.lcard__gap"));
    const check = main.querySelector(".kit-check");
    if (check) bar.append(check);
    bar.append(next);
    node.append(main, bar);
    back.addEventListener("click", () => go(pos - 1));
    next.addEventListener("click", () => go(pos + 1));
    const card = { slot, node, kind, task, back, next };
    if (kind === "task") {
      // written and not checked (writing, open mediation): WRITTEN and the words
      const written = ["write", "frames", "letter", "talkcards"].includes(task.type) || (task.type === "bag" && !Array.isArray(task.reasons)) || (task.type === "say" && !task.rows.some((r) => r.options || r.keys));
      card.stamp = stamp(`${arcBase} · ${written ? "WRITTEN" : task.open ? "CHOSEN" : ["asked", "talk"].includes(task.type) ? "SPOKEN" : "CHECKED"} ·`);
      node.append(card.stamp);
      // after the widget has checked: remember this score and stamp again
      node.addEventListener("click", (e) => {
        if (!e.target.closest?.(".kit-check__btn")) return;
        const r = records[task.id];
        if (!r?.result?.checked) return;
        r.lastScore = r.result.score;
        save(task.id);
        card.stamp.classList.remove("is-stamped");
        void card.stamp.getBoundingClientRect();
        refresh();
      });
    }
    cards.push(card);
  }

  function taskCard(slot, task, { counted = true, extra } = {}) {
    const node = el(`section.lcard.lcard--${slot}.lcard--${task.type}`, { "aria-label": task.title });
    const h = head(task, extra);
    const widget = KIT[task.type](task, ctxFor(task));
    // the places on slides 4 to 6, to look at (weeks 8 and 9)
    if (task.guideLine) {
      const places = guidePlaces(task.guideLine, ctxFor(task)).filter((p) => p.name);
      if (places.length) {
        h.append(el("p.lcard__note", {}, el("strong", { text: german === "shown" ? "Your guide / Dein Reiseführer: " : "Your guide: " }),
          `San Francisco (slide 3) · ${places.map((p) => `${p.name} (slide ${p.slide}, ${p.hours} hours)`).join(" · ")}`));
      }
    }
    // the plan's notes over the text (week 7)
    const plan = task.plan ? planStrip(task.plan.boxes, task.plan.from, ctxFor(task)) : null;
    // a chart to read beside the task (week 4: ten days in Italy), with its useful words
    const fig = task.beside ? el("div.lbeside", {}, KIT[task.beside.type](task.beside)) : task.chart
      ? el("div.lfig", {}, barChart(task.chart),
        task.chart.words ? el("p.lfig__words", {}, el("strong", { text: "Useful words: " }), task.chart.words) : null)
      : null;
    // a picture beside the task (week 5: the picnic), or over it when it is wide
    const pic = task.figure && !fig
      ? el(`figure.lfig.lfig--pic${task.figure.w / task.figure.h > 1.6 ? ".lfig--wide" : ""}`, {},
        el("img", { src: task.figure.src, alt: task.figure.alt ?? "", decoding: "async", style: `aspect-ratio:${task.figure.w}/${task.figure.h}` }),
        task.figure.caption ? el("figcaption", { text: task.figure.caption }) : null)
      : null;
    const wide = pic?.classList.contains("lfig--wide");
    // the recording of a listening task (week 6: Road Trip Radio)
    const audio = task.audio ? createAudio(task.audio) : null;
    // pictures above the task (week 4: the three surprises)
    const strip = task.strip
      ? el(`div.lstrip.lstrip--${task.strip.length}`, { style: `--n:${task.strip.length}` }, task.strip.map((p) => el("figure.lstrip__pic", {},
        el("img", { src: p.src, alt: p.alt ?? "", decoding: "async" }),
        el("figcaption", {}, p.tag ? el("strong.lstrip__tag", { text: p.tag }) : null, p.caption))))
      : null;
    const body = fig || (pic && !wide)
      ? el("div.lcard__body.lcard__body--fig", {}, fig ?? pic, el("div.lfig__task", {}, audio, widget))
      : el("div.lcard__body", {}, audio, wide ? pic : null, strip, plan?.node, widget);
    if (task.after) {
      body.append(el("div.lcard__after", {}, el("span", { html: PENCIL }), el("p.lcard__after-t", {},
        task.after,
        task.afterDe && german === "shown" ? el("span.lcard__after-de", { lang: "de", text: task.afterDe }) : null),
        task.sheet ? sheetLink(task.sheet) : null));
    }
    const main = el("div.lcard__main", {}, h, body);
    const tools = [];
    if (task.withLine || task.withMessage || task.showText) textsFor(task).forEach((t) => tools.push(textTool(main, t)));
    if (task.help?.length) tools.push(helpTool(task, node));
    if (tools.length) {
      h.classList.add("has-tool");
      h.append(el("div.lcard__tools", {}, tools));
    }
    if (counted && task.counted !== false) tasks.push({ id: task.id, slot, title: task.title });
    addCard(slot, node, main, "task", task);
    if (plan) cards[cards.length - 1].enter = plan.paint;
  }

  function showCard(slot, task, content, mod = "", tools = [], pane = null) {
    const node = el(`section.lcard.lcard--${slot}${mod}`, { "aria-label": task.title });
    const h = head(task);
    const main = el("div.lcard__main", {}, h, content);
    if (pane) tools = [...tools, textTool(main, pane)];
    if (tools.length) {
      h.classList.add("has-tool");
      h.append(el("div.lcard__tools", {}, tools));
    }
    addCard(slot, node, main, "show");
  }

  /**
   * "Watch the film": the comic as a short film (week 1), hidden behind a
   * key so the comic comes first. It loads only when asked for.
   */
  function filmTool(box, film) {
    const label = el("span", { text: film.label ?? "Watch the film" });
    const btn = el("button.lcard__tool", { type: "button", "aria-expanded": "false", html: FILM });
    btn.append(label);
    let video = null;
    btn.addEventListener("click", () => {
      if (!video) {
        video = el("video.kit-comic__film.kit-film", {
          controls: true, playsinline: true, preload: "metadata", poster: film.poster, "aria-label": film.alt ?? "The comic as a film",
          style: film.w ? `--ar:${film.w}/${film.h}` : null,
        }, el("source", { src: film.src, type: "video/mp4" }));
        box.append(video);
      }
      const open = !box.classList.contains("is-film");
      box.classList.toggle("is-film", open);
      btn.setAttribute("aria-expanded", String(open));
      label.textContent = open ? film.back ?? "Back to the comic" : film.label ?? "Watch the film";
      if (open) video.play().catch(() => {});
      else video.pause();
    });
    return btn;
  }

  // Message: the Beckers, in cards (week 1: the comic, the family, your job)
  for (const m of L.message) {
    if (m.type === "comic") {
      const comic = KIT.comic(m);
      showCard("message", m, el("div.lcard__body", {}, comic), ".lcard--comic", m.film ? [filmTool(comic, m.film)] : []);
    } else if (m.type === "family") {
      showCard("message", m, el("div.lcard__body", {}, KIT.family(m)), ".lcard--family");
    } else {
      // a scene: two pictures side by side (as tall as each other), the week's job in one line
      const cols = m.pictures.map((p) => `${(p.w / p.h).toFixed(3)}fr`).join(" ");
      showCard("message", m, el("div.lcard__body.scene", {},
        el(`div.scene__pics${m.pictures.length > 1 && m.pictures.every((p) => p.w / p.h < 1.1) ? ".scene__pics--square" : ""}`, { style: `grid-template-columns:${cols}` }, m.pictures.map((p) =>
          el("img.scene__pic", { src: p.src, alt: p.alt, decoding: "async", style: `aspect-ratio:${p.w}/${p.h}` }))),
        el("div.scene__line", {},
          el("p.scene__phrase", { text: m.phrase }),
          m.phraseDe && german === "shown" ? el("p.scene__de", { lang: "de", text: m.phraseDe }) : null,
          m.result ? el("ul.scene__result", {}, m.result.map((r, i) =>
            el("li", {}, el("span.ex__ring", { html: RING }), el("span", {}, r,
              m.resultDe?.[i] && german === "shown" ? el("span.ex__de", { lang: "de", text: m.resultDe[i] }) : null)))) : null)));
    }
  }

  // Example: the model, and your own sheet to download
  {
    const x = L.example;
    const notes = el("ul.ex__notes", {}, x.notes.map((n, i) =>
      el("li", {}, el("span.ex__ring", { html: RING }), el("span", {}, n,
        x.notesDe?.[i] && german === "shown" ? el("span.ex__de", { lang: "de", text: x.notesDe[i] }) : null))));
    const sheetIntro = x.sheetIntro ?? (german === "shown" ? "Your map: / Deine Karte:" : "Your own map:");
    const side = el("div.ex__side", {}, notes, el("p.ex__sheet-intro", { text: sheetIntro }), sheetLink(x.sheet ?? "Download your map"),
      // a second file for this level (week 2: the empty slides)
      x.template ? [el("p.ex__sheet-intro", { text: x.template.intro }), sheetLink(x.template.label, x.template.file)] : []);
    const model = x.type === "slides" ? KIT.slides(x) : KIT["map-pins"](x, { state: null, update() {} });
    const one = x.type === "slides" && x.slides.length === 1 ? ".ex--one" : "";
    showCard("example", x, el(`div.lcard__body.ex.ex--${x.type}${one}`, {}, model, side));
  }

  // Steps 1–3: a text card shows, every other card is a task
  L.steps.forEach((step, i) => {
    const slot = `step${i + 1}`;
    for (const c of step) {
      if (c.type === "info") {
        showCard(slot, c, el("div.lcard__body", {}, KIT.info(c)), ".lcard--info");
      } else if (c.type === "placecards") {
        const body = el("div.lcard__body", {}, KIT.placecards(c, ctxFor(c)));
        if (c.sheet) body.append(el("div.lcard__after", {}, el("p.lcard__after-t", { text: c.sheetIntro ?? "" }), sheetLink(c.sheet)));
        showCard(slot, c, body, ".lcard--placecards");
      } else if (c.type === "grammar") {
        // the guide: the teacher's overview picture; the film and the booklet behind keys
        const box = el("div.lguide", {},
          el("img.lguide__pic", { src: c.overview.src, alt: c.overview.alt, decoding: "async", style: `aspect-ratio:${c.overview.w}/${c.overview.h}` }),
          c.words ? el("p.lguide__line", { lang: "de", text: c.words }) : null);
        const tools = [];
        if (c.film) tools.push(filmTool(box, c.film));
        if (c.download) tools.push(el("a.lcard__tool", { href: c.download.href, download: c.download.file, html: `${DOWNLOAD}<span>${c.download.label}</span>` }));
        showCard(slot, c, el("div.lcard__body", {}, box), ".lcard--grammar", tools, c);
      } else if (c.type === "postcard" || c.type === "turn") {
        showCard(slot, c, el("div.lcard__body", {}, KIT[c.type](c)), `.lcard--${c.type}`);
      } else if (isReading(c)) {
        showCard(slot, c, el("div.lclip", {}, KIT[c.type](c)), ".lcard--input");
      } else {
        taskCard(slot, c);
      }
    }
  });

  // Done: the three ticks, what is still open, name + PDF
  const dw = { id: "doneWhen", type: "done-when", ...L.doneWhen };
  tasks.push({ id: "doneWhen", slot: "done", title: "Done when" });
  const openList = el("ul.done__open");
  const openHead = el("p.done__open-head");
  const nameInput = el("input.done__name.lwell", { type: "text", value: getName(), placeholder: "First and last name", autocomplete: "name" });
  nameInput.addEventListener("input", () => {
    setName(nameInput.value);
    nameInput.classList.remove("is-missing");
  });
  // On Done the PDF is the lit key: the thing to do last
  const pdfBtn = el("button.lbtn.key.key--lit.done__pdf", { type: "button", html: `${DOWNLOAD}<span>PDF for my teacher</span>` });
  pdfBtn.addEventListener("click", makePdf);
  {
    const node = el("section.lcard.lcard--done", { "aria-label": "Done" });
    const main = el("div.lcard__main.done", {},
      el("div.done__left", {}, head(dw), KIT["done-when"](dw, ctxFor(dw))),
      el("div.done__right", {},
        el("div.done__note", {}, openHead, openList),
        el("label.done__name-wrap", {}, el("span", { text: "Your name for the PDF" }), nameInput),
        pdfBtn));
    addCard("done", node, main, "done");
  }
  // The whole week finished (90 %): the last stamp
  const doneStamp = stamp(`${arcBase} · DONE ·`);
  doneStamp.classList.add("lstamp--page");
  cards.find((c) => c.slot === "done").node.append(doneStamp);

  for (const c of [L.canDo ?? []].flat()) {
    taskCard("cando", c, { counted: false, extra: c.extra ?? (german === "shown" ? "Can do: extra, if you have time. / Extra, wenn du Zeit hast." : "Can do: extra, if you have time. It does not count.") });
  }

  // Labels that depend on the neighbours
  cards.forEach((c, i) => {
    if (i === 0) c.back.classList.add("is-hidden");
    if (i === cards.length - 1) c.next.hidden = true;
    if (cards[i + 1]?.slot === "cando" && c.slot !== "cando") c.next.textContent = L.canDoLabel ?? "Can do";
  });

  /* --- header ------------------------------------------------- */
  const openCount = el("p.lhead__open", { "aria-live": "polite" });
  const levelBtn = el("button.lhead__icon", { type: "button", html: COURSE, "aria-label": "Change your course", title: "Kurs" });
  levelBtn.addEventListener("click", () => {
    view.append(levelPicker(level, (lv) => {
      setLevel(lv);
      renderLessonView(root, unit, section);
    }, () => view.querySelector(".lpick")?.remove()));
  });
  const headPdf = el("button.lhead__pdf.key.key--glass", { type: "button", html: DOWNLOAD, "aria-label": "Download the PDF for your teacher" });
  headPdf.addEventListener("click", makePdf);
  const backBtn = el("button.lhead__back", { type: "button", html: `${BACK}<span>Unit ${unitInfo?.number ?? ""}</span>`, "aria-label": "Back to the unit" });
  backBtn.addEventListener("click", () => (window.location.hash = `/unit/${unit}`));

  const path = el("nav.lpath", { "aria-label": "Your way through the week" });
  const pathItems = SLOTS.map((s) => {
    const b = el("button.lpath__slot", { type: "button" },
      el("span.lpath__mark", { html: RING }),
      el("span.lpath__label", { text: s.label }));
    b.addEventListener("click", () => go(cards.findIndex((c) => c.slot === s.id)));
    path.append(b);
    return { slot: s.id, b };
  });

  view.append(
    el("header.lhead", {},
      backBtn,
      el("h1.lhead__title", {}, lesson.title, el("span.lhead__sub", { text: `Week ${lesson.week} · ${lesson.competence}` })),
      path,
      openCount,
      levelBtn,
      headPdf),
  );

  /* --- the sheet + navigation ---------------------------------- */
  const sheet = el("main.lsheet");
  cards.forEach(({ node }) => sheet.append(node));
  view.append(sheet);
  holdPictures(false);

  pos = Math.min(records._pos?.state ?? 0, cards.length - 1);

  function go(i) {
    if (i < 0 || i >= cards.length) return;
    pos = i;
    cards.forEach(({ node }, k) => {
      node.classList.toggle("is-current", k === i);
      node.classList.toggle("is-before", k < i);
      node.inert = k !== i;
    });
    // this card's pictures first; when they are in, the neighbours', so a
    // swipe finds them ready without taking the line from this card
    wakePictures(cards[i].node);
    whenPicturesIn(cards[i].node).then(() => [i - 1, i + 1].forEach((k) => cards[k] && wakePictures(cards[k].node)));
    // a widget that reads other cards (the route) looks again
    if (cards[i].task) onEnter.get(cards[i].task.id)?.();
    cards[i].enter?.();
    // a film stops when its card is left
    view.querySelectorAll("video, audio").forEach((v) => v.pause());
    // Help notes close when the card changes
    view.querySelectorAll(".lhelp").forEach((n) => (n.hidden = true));
    view.querySelectorAll(".lcard__tool--help").forEach((b) => b.setAttribute("aria-expanded", "false"));
    const visited = (records._visited ??= {}).state ?? {};
    visited[cards[i].slot] = true;
    records._visited = { state: visited };
    records._pos = { state: i };
    save("_visited");
    save("_pos");
    refresh();
  }

  /* --- progress ----------------------------------------------- */
  function openTasks() {
    return tasks.filter((t) => !isDone(t));
  }

  function refresh() {
    const open = openTasks();
    const n = open.length;
    const word = n === 1 ? "task" : "tasks";
    // short on every level: the header is full; the Done card says it in German too
    openCount.textContent = n ? `${n} ${word} open` : "";
    if (german === "shown") openCount.title = n ? `${n} offen` : "";
    openCount.hidden = n === 0;

    const visited = records._visited?.state ?? {};
    for (const { slot, b } of pathItems) {
      const own = tasks.filter((t) => t.slot === slot);
      const done = own.length ? own.every(isDone) : !!visited[slot];
      b.classList.toggle("is-done", done);
      const current = cards[pos]?.slot === slot;
      b.classList.toggle("is-current", current);
      b.setAttribute("aria-current", current ? "step" : "false");
    }

    // The lit key is always the thing to do next
    for (const c of cards) {
      if (c.kind === "show") c.next.classList.add("key--lit");
      if (c.kind !== "task") continue;
      const r = records[c.task.id];
      const res = r?.result;
      const done = !!res?.done;
      c.next.classList.toggle("key--lit", done);
      c.stamp.classList.toggle("is-stamped", done);
      if (!done) continue;
      const big = c.stamp.querySelector(".lstamp__big");
      const small = c.stamp.querySelector(".lstamp__small");
      if (res.words != null && res.total == null) {
        big.textContent = String(res.words ?? 0);
        big.setAttribute("y", "70");
        small.textContent = "words";
      } else if (c.task.open || res.total == null) {
        big.textContent = "✓";
        big.setAttribute("y", "74");
        small.textContent = "";
      } else {
        big.textContent = `${r.lastScore ?? r.firstScore ?? res.score}/${res.total}`;
        big.setAttribute("y", "74");
        small.textContent = "";
      }
    }
    const pct = percentDone();
    doneStamp.classList.toggle("is-stamped", pct >= 90);
    doneStamp.querySelector(".lstamp__big").textContent = `${pct}%`;

    // the ticks on this card are not listed here: the student is looking at them
    const elsewhere = open.filter((t) => t.slot !== "done");
    openList.innerHTML = "";
    if (elsewhere.length) {
      openHead.textContent = german === "shown" ? "Still open / Noch offen" : "Still open";
      for (const t of elsewhere) {
        openList.append(el("li", {}, el("span", { text: t.title }), el("span.done__slot", { text: labelOf(t.slot) })));
      }
    } else if (n) {
      openHead.textContent = german === "shown" ? "Only the ticks are left / Nur noch die Häkchen" : "Only the ticks are left";
    } else {
      openHead.textContent = german === "shown" ? "Everything is done / Alles erledigt" : "Everything is done";
    }
  }

  /* --- keyboard + swipe --------------------------------------- */
  // typing, or moving a slider (a bar of the chart): the arrows and the finger are the widget's
  const typing = (t) => t instanceof Element && (t.matches("input, textarea, [role=slider]") || t.isContentEditable);
  const onKey = (e) => {
    if (!document.body.contains(view)) {
      document.removeEventListener("keydown", onKey);
      return;
    }
    if (typing(e.target) || view.querySelector(".lpick")) return;
    if (e.key === "ArrowRight") go(pos + 1);
    if (e.key === "ArrowLeft") go(pos - 1);
  };
  document.addEventListener("keydown", onKey);
  let sx = null;
  let sy = 0;
  sheet.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" || typing(e.target) || e.target.closest?.(".kit-map__svg, [role=slider]")) return;
    sx = e.clientX;
    sy = e.clientY;
  });
  sheet.addEventListener("pointerup", (e) => {
    if (sx == null) return;
    const dx = e.clientX - sx;
    const dy = e.clientY - sy;
    sx = null;
    if (Math.abs(dx) > 80 && Math.abs(dy) < 50) go(pos + (dx < 0 ? 1 : -1));
  });

  /* --- PDF ---------------------------------------------------- */
  function percentDone() {
    return Math.round((100 * tasks.filter(isDone).length) / tasks.length);
  }

  function makePdf() {
    const name = (getName() || "").trim();
    if (!name) {
      go(cards.findIndex((c) => c.slot === "done"));
      nameInput.focus();
      nameInput.classList.add("is-missing");
      return;
    }
    const counted = L.steps.flat().filter((c) => !SHOW_ONLY.has(c.type) && c.counted !== false);
    const pct = percentDone();
    const doc = {
      title: `Week ${lesson.week} · ${lesson.competence} · ${lesson.title}`,
      name,
      level: levelLabel(level),
      date: new Date().toLocaleDateString("de-DE"),
      percent: pct,
      open: openTasks().map((t) => `${labelOf(t.slot)} · ${t.title}`),
      tasks: counted.map((t) => {
        const r = records[t.id] ?? {};
        const slot = tasks.find((x) => x.id === t.id)?.slot;
        return {
          heading: `${labelOf(slot)} · ${t.title}`,
          // written work: a writing task, or one that reports words and no score (open mediation)
          write: t.type === "write" || (r.result?.words != null && r.result?.total == null),
          // nothing to check: chosen, ticked, planned or spoken
          open: !!t.open || t.ask === "plan" || ["done-when", "asked", "talk"].includes(t.type),
          min: t.min,
          words: r.result?.words ?? 0,
          done: !!r.result?.done,
          score: r.result?.checked ? r.result.score : null,
          firstScore: r.firstScore ?? null,
          total: r.result?.total ?? null,
          items: r.result?.items ?? [],
        };
      }),
      selfTitle: "Done when",
      selfCheck: L.doneWhen.items.map((l, i) => ({ label: l, answer: records.doneWhen?.state?.v?.[i] ? "yes" : "not yet" })),
      plan: {
        title: lesson.plan.title,
        level: levelLabel(level),
        klasse: 8,
        rows: lesson.plan.rows.map((row) => ({
          competence: row.competence,
          dates: row.dates,
          task: typeof row.task === "string" ? row.task : row.task?.[level] ?? "",
          percent: row.section === section ? pct : planPercent(unit, row.section, level),
        })),
      },
    };
    const blob = buildLessonPdf(doc);
    const safe = name.replace(/[^\p{L}\p{N}]+/gu, "_");
    downloadPdf(blob, `Unit${unitInfo?.number ?? ""}_Week${lesson.week}_${levelLabel(level)}_${safe}.pdf`);
  }

  go(pos);
  return view;
}

/** Resolves when every picture of a card has loaded (or failed). */
function whenPicturesIn(node) {
  const waiting = [...node.querySelectorAll("img[src]")].filter((img) => !img.complete);
  return Promise.all(waiting.map((img) => new Promise((done) => {
    img.addEventListener("load", done, { once: true });
    img.addEventListener("error", done, { once: true });
  })));
}

/** Completeness of another week of this unit on this iPad (null = never opened). */
function planPercent(unit, section, level) {
  if (!section) return null;
  const lesson = LESSONS[`${unit}/${section}`];
  if (!lesson) return null;
  const records = getRecords(unit, section, level);
  if (!Object.keys(records).length) return null;
  const L = lesson.levels[level];
  const ids = L.steps.flat().filter((c) => !SHOW_ONLY.has(c.type) && c.counted !== false).map((t) => t.id).concat("doneWhen");
  return Math.round((100 * ids.filter((id) => records[id]?.result?.done).length) / ids.length);
}

/* ======================= level picker ======================= */

/**
 * Full-screen picker. `current` = null on the first visit (no way out),
 * otherwise the quiet "change your course" menu.
 */
function levelPicker(current, onPick, onClose) {
  const DESCR = {
    start: "Mit Hilfe auf Deutsch",
    g: "Grundkurs",
    e: "Erweiterungskurs",
  };
  const box = el("div.lpick", { role: "dialog", "aria-modal": "true", "aria-label": "Choose your course" });
  const sheet = el("div.lpick__sheet", {},
    el("h2.lpick__title", { text: current ? "Change your course" : "Which course are you in?" }),
    el("p.lpick__de", { lang: "de", text: current ? "Deine Antworten bleiben gespeichert." : "In welchem Kurs bist du? Du wählst nur einmal." }));
  const row = el("div.lpick__row");
  for (const l of LEVELS) {
    const b = el("button.lpick__opt.key", { type: "button", "aria-pressed": String(l.id === current) },
      el("span.lpick__name", { text: l.label }),
      el("span.lpick__descr", { lang: "de", text: DESCR[l.id] }));
    b.addEventListener("click", () => onPick(l.id));
    row.append(b);
  }
  sheet.append(row);
  if (onClose) {
    sheet.append(el("button.lbtn.lbtn--quiet.lpick__close", { type: "button", text: "Keep my course", onclick: onClose }));
    box.addEventListener("click", (e) => e.target === box && onClose());
  }
  box.append(sheet);
  return box;
}
