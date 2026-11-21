/**
 * What the answer sheet says about the work itself.
 *
 * The sheet used to print only the free-text answers, which left a teacher
 * unable to see three things: whether every task was actually attempted, how
 * much of it was right, and what the learner had on screen when they pressed
 * PDF. This module supplies all three:
 *
 *   taskRows()    — one row per task: what became of it, and its score
 *   stepTally()   — the same, summed for one step
 *   liveEntries() — the state of the self-checking tasks, read off the page
 *
 * Both read the LIVE card DOM, because that is the honest answer to "what did
 * it look like before the PDF?". The saved store is only a fallback, for a
 * score that was earned before a reload. Nothing here writes anything.
 */

/**
 * Card types that are not tasks: reading texts, word lists, media. They carry
 * no answer, so they are not numbered on screen either — the screen and the
 * sheet share this predicate so a "Task 4" is the same task in both.
 */
const NOT_A_TASK = new Set([
  "text",
  "game",
  "phrase-reference",
  "word-cards",
  "video",
  "image",
  "comment-view",
]);

/** @param {string} type */
export function isNumberedTask(type) {
  return !NOT_A_TASK.has(type);
}

/** The answer-key stem a card's inputs are keyed under (and its data-task-key). */
export function taskKeyOf(stepNo, index) {
  return `step${stepNo}-task${index + 1}`;
}

/* ---------- scores ---------------------------------------------- */

/**
 * Every Check button prints its verdict as "N / M something" ("5 / 6 correct",
 * "4 / 5 in order", "Fixed 3 / 5"), so one pattern reads all of them.
 * @param {string} [text]
 */
function parseScore(text) {
  const m = /(\d+)\s*\/\s*(\d+)/.exec(text ?? "");
  return m ? { right: Number(m[1]), total: Number(m[2]) } : null;
}

/**
 * Multiple-choice and right/wrong have no Check button — they mark each tap
 * at once and never reveal the answer. Their verdict therefore lives in the
 * DOM: a solved question holds a green option, and every wrong tap leaves a
 * disabled red one behind, which is worth reporting (it is the difference
 * between knowing it and finding it by elimination).
 * @param {HTMLElement} cardEl
 */
function tapScore(cardEl) {
  const mc = [...cardEl.querySelectorAll(".exo-mc__q")];
  if (mc.length) {
    return {
      right: mc.filter((q) => q.querySelector(".exo-mc__opt--right")).length,
      total: mc.length,
      misses: cardEl.querySelectorAll(".exo-mc__opt--wrong").length,
    };
  }
  const rw = [...cardEl.querySelectorAll(".exo-rw__tile")];
  if (rw.length) {
    return {
      right: rw.filter((t) => t.classList.contains("exo-rw__tile--correct")).length,
      total: rw.length,
      misses: cardEl.querySelectorAll(".exo-rw__btn--bad").length,
    };
  }
  return null;
}

/**
 * Some cards keep their work somewhere other than a text field — the chosen
 * idea in Problem Solving, a tapped tile, the saved draft of an email. Any
 * saved value under this task's stem means the learner was here.
 */
function storedTouched(answers, key) {
  return Object.keys(answers).some(
    (k) => k.startsWith(`${key}-`) && !k.endsWith("-check") && String(answers[k] ?? "").trim(),
  );
}

/** How many of the card's writing fields carry something. */
function writtenCount(cardEl) {
  const fields = [
    ...cardEl.querySelectorAll('input[type="text"], input[type="number"], textarea'),
  ];
  if (!fields.length) return null;
  const filled = fields.filter((f) => /** @type {HTMLInputElement} */ (f).value.trim()).length;
  return { filled, total: fields.length };
}

/* ---------- one row per task ------------------------------------- */

/**
 * Every task of the page, in screen order, with what became of it. The sheet
 * prints these as its rows, so the wording is kept to the width of a column:
 * "4/5" when the app marked it, "wrote 2/5" when it is free writing,
 * "not started" when nobody touched it.
 *
 * @param {HTMLElement} view      the mounted competence page
 * @param {object} content        the page's content module
 * @param {Record<string,string>} answers  the saved store for this page
 * @returns {{rows: Array<object>, summary: string, byStep: Map<number, object>}}
 */
export function taskRows(view, content, answers) {
  const rows = [];
  /** Per step, so each step's heading can carry its own tally. */
  const byStep = new Map();
  let started = 0;
  let tasks = 0;
  let right = 0;
  let total = 0;

  for (const step of content.steps ?? []) {
    let taskNo = 0;
    // `started`/`tasks` count the graded tasks; `touched` also counts a game,
    // so a step where the learner only played one is still shown.
    const tally = { right: 0, total: 0, started: 0, tasks: 0, touched: false };
    byStep.set(step.step, tally);

    step.cards.forEach((card, i) => {
      if (isNumberedTask(card.type)) taskNo += 1;
      else if (card.type !== "game") return; // texts and media are not work

      const key = taskKeyOf(step.step, i);
      const cardEl = view.querySelector(`[data-task-key="${key}"]`);
      const state = cardEl
        ? stateOf(cardEl, card, answers, key)
        : { state: "not started", score: null, started: false };

      if (card.type === "game") {
        // The game is fun, not graded — it is listed, but stays out of the totals.
        if (state.started) tally.touched = true;
        rows.push({
          step: step.step,
          index: i,
          key,
          no: "",
          title: card.title ?? "Game",
          state: state.state,
        });
        return;
      }

      tasks += 1;
      tally.tasks += 1;
      if (state.started) {
        started += 1;
        tally.started += 1;
        tally.touched = true;
      }
      if (state.score) {
        right += state.score.right;
        total += state.score.total;
        tally.right += state.score.right;
        tally.total += state.score.total;
      }
      rows.push({
        step: step.step,
        index: i,
        key,
        no: `${taskNo}`,
        title: card.title ?? card.kind ?? `Task ${taskNo}`,
        state: state.state,
      });
    });
  }

  const summary =
    `${started}/${tasks} tasks` + (total ? `  ·  ${right}/${total} right` : "  ·  nothing checked");

  return { rows, summary, byStep };
}

/** "3/5 tasks · 11/14 right" for one step. */
export function stepTally(tally) {
  if (!tally?.tasks) return "";
  const parts = [`${tally.started}/${tally.tasks} tasks`];
  if (tally.total) parts.push(`${tally.right}/${tally.total} right`);
  return parts.join("  ·  ");
}

/**
 * What became of one task: the score if the app marked it, otherwise how much
 * of it has been filled in. The live check bar wins over the saved score, so
 * a reloaded page reports this session's work and not last week's.
 */
function stateOf(cardEl, card, answers, key) {
  if (card.type === "game") {
    // The games report how they went ("2/3 words"), which says more than
    // "played" — and is the only sign the learner opened one at all.
    const played = answers[`${key}-game`];
    return { state: played || "not played", score: null, started: Boolean(played) };
  }

  const live = /** @type {HTMLElement|null} */ (cardEl.querySelector(".exo__checkbar"))?.dataset
    .result;
  const score = parseScore(live ?? answers[`${key}-check`]);
  if (score) {
    return { state: `${score.right}/${score.total}`, score, started: true };
  }

  const tap = tapScore(cardEl);
  if (tap) {
    if (!tap.right && !tap.misses) return { state: "not started", score: null, started: false };
    return {
      state: `${tap.right}/${tap.total}`,
      score: { right: tap.right, total: tap.total },
      started: true,
    };
  }

  const touched = storedTouched(answers, key);
  const w = writtenCount(cardEl);
  if (w) {
    if (!w.filled) {
      return touched
        ? { state: "started", score: null, started: true }
        : { state: "not started", score: null, started: false };
    }
    return { state: `wrote ${w.filled}/${w.total}`, score: null, started: true };
  }

  return touched
    ? { state: "started", score: null, started: true }
    : { state: "not started", score: null, started: false };
}

/* ---------- the live state of a self-checking task -------------- */

/**
 * What the learner left on screen in a task that marks itself. These tasks
 * never reached the sheet before, because their answers are not free text —
 * but they are most of the work on a page, and a wrong one is exactly what a
 * teacher wants to see.
 *
 * Returns `null` when the card is not one of these, so the caller can fall
 * back to its own collectors.
 *
 * @param {HTMLElement} cardEl
 * @param {string} title
 * @returns {Array<{label: string, answer: string, mark?: "right"|"wrong"}> | null}
 */
export function liveEntries(cardEl, title) {
  if (!cardEl) return null;

  const gap = [...cardEl.querySelectorAll(".exo-gap__item")];
  if (gap.length) return gapEntries(gap, title);

  const order = [...cardEl.querySelectorAll(".exo-order__row")];
  if (order.length) return orderEntries(order, title);

  const match = [...cardEl.querySelectorAll(".exo-match__row")];
  if (match.length) return matchEntries(match, title);

  const mc = [...cardEl.querySelectorAll(".exo-mc__q")];
  if (mc.length) return mcEntries(mc, title);

  const rw = [...cardEl.querySelectorAll(".exo-rw__tile")];
  if (rw.length) return rwEntries(rw, title);

  return null;
}

/** A gap-fill line, printed as the sentence with the typed words in brackets. */
function gapEntries(rows, title) {
  return rows.map((row, i) => {
    const line = row.querySelector(".exo-gap__line");
    let text = "";
    let wrong = false;
    let marked = false;
    let typed = false;

    for (const node of line ? [...line.children] : []) {
      if (node.tagName === "INPUT") {
        const input = /** @type {HTMLInputElement} */ (node);
        const v = input.value.trim();
        text += v ? `[${v}]` : "[ ____ ]";
        if (v) typed = true;
        if (input.classList.contains("exo-gap__blank--right")) marked = true;
        if (input.classList.contains("exo-gap__blank--wrong")) {
          marked = true;
          wrong = true;
        }
        // A blank that locked green is disabled, which is also "right".
        if (input.disabled && v) marked = true;
      } else {
        text += node.textContent ?? "";
      }
    }

    const hint = row.querySelector(".exo-gap__hint")?.textContent?.trim();
    return {
      label: `${title}${hint ? ` — ${hint}` : ` — ${i + 1}`}`,
      answer: typed ? text.replace(/\s+/g, " ").trim() : "",
      mark: marked ? (wrong ? "wrong" : "right") : undefined,
    };
  });
}

/** The numbers the learner put against the events. */
function orderEntries(rows, title) {
  const items = rows.map((row, i) => {
    const n = /** @type {HTMLInputElement|null} */ (row.querySelector(".exo-order__num"))?.value.trim();
    const text = row.querySelector(".exo-order__text")?.textContent?.trim() ?? `${i + 1}`;
    return {
      label: `${title} — ${text}`,
      answer: n ? `No. ${n}` : "",
      mark: row.classList.contains("exo-order__row--right")
        ? "right"
        : row.classList.contains("exo-order__row--wrong")
          ? "wrong"
          : undefined,
    };
  });
  return items;
}

/** Each pair the learner chose from the dropdowns. */
function matchEntries(rows, title) {
  return rows.map((row) => {
    const left = row.querySelector(".exo-match__left")?.textContent?.trim() ?? "";
    const sel = /** @type {HTMLSelectElement|null} */ (row.querySelector(".exo-match__select"));
    const v = sel?.value?.trim() ?? "";
    return {
      label: `${title} — ${left}`,
      answer: v,
      mark: row.classList.contains("exo-match__row--right")
        ? "right"
        : row.classList.contains("exo-match__row--wrong")
          ? "wrong"
          : undefined,
    };
  });
}

/**
 * A multiple-choice question: the option that was finally right, and how many
 * wrong ones were tried on the way (the exercise keeps every wrong tap).
 */
function mcEntries(blocks, title) {
  return blocks.map((block, i) => {
    const prompt = block.querySelector(".exo-mc__prompt")?.textContent?.trim() ?? `${i + 1}.`;
    const found = block.querySelector(".exo-mc__opt--right")?.textContent?.trim();
    const missed = [...block.querySelectorAll(".exo-mc__opt--wrong")].map((b) =>
      b.textContent?.trim(),
    );
    let answer = "";
    if (found) answer = missed.length ? `${found} (after ${missed.join(", ")})` : found;
    else if (missed.length) answer = `tried ${missed.join(", ")} — still open`;
    return {
      label: `${title} — ${prompt}`,
      answer,
      mark: found ? (missed.length ? undefined : "right") : missed.length ? "wrong" : undefined,
    };
  });
}

/** Right-or-wrong tiles: the verdict the learner tapped. */
function rwEntries(tiles, title) {
  return tiles.map((tile, i) => {
    const text = tile.querySelector(".exo-rw__text")?.textContent?.trim() ?? `${i + 1}`;
    const solved = tile.classList.contains("exo-rw__tile--correct");
    const bad = [...tile.querySelectorAll(".exo-rw__btn--bad")].map((b) =>
      (b.textContent ?? "").replace(/[^A-Za-z]/g, ""),
    );
    let answer = "";
    if (solved) answer = bad.length ? `right in the end (first tried ${bad.join(", ")})` : "right first time";
    else if (bad.length) answer = `tried ${bad.join(", ")} — still open`;
    return {
      label: `${title} — ${text}`,
      answer,
      mark: solved ? (bad.length ? undefined : "right") : bad.length ? "wrong" : undefined,
    };
  });
}
