/**
 * The memory of a task card.
 *
 * The self-checking exercises — gap fills, the event order, matching, the
 * choice cards, inline choice — build themselves fresh on every mount and keep
 * what the learner does inside their own closures. A refresh therefore wiped
 * the lot, and the answer sheet had nothing left to report but the score. This
 * module gives those cards a memory without the exercises having to know that
 * storage exists: it finds their fields in the DOM, writes back what was saved,
 * and saves again on every change.
 *
 * Two rules make it survive a remount:
 *
 *   · A key never depends on position alone. Several of these exercises
 *     shuffle their rows on purpose (not giving the order away IS the event-
 *     order task), so a field is keyed by a hash of the text beside it and
 *     finds its way home however the page is laid out next time.
 *
 *   · A choice is replayed as a tap, not written into the DOM. Tapping is what
 *     the exercise understands: a wrong option disables itself, the right one
 *     locks the question. Replaying the taps in the order they were made
 *     rebuilds exactly the state the learner left — wrong attempts included,
 *     which is what the sheet reports.
 *
 * Not covered: the chip exercises (group sort, sentence build, tap match),
 * which hold nothing the learner types or picks from a list.
 */

/** djb2 — short, stable, and enough to tell one row from another. */
function hash(basis) {
  const str = (basis ?? "").replace(/\s+/g, " ").trim();
  let h = 5381;
  for (let i = 0; i < str.length; i += 1) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

/** A typed-in or selected value. */
function valueField(el) {
  return (key, store) => {
    const type = el.tagName === "SELECT" ? "change" : "input";
    // The sheet harvests [data-answer-key] straight off the page, so tagging
    // the field here is also what puts it in the PDF.
    el.dataset.answerKey = key;
    const saved = store.get(key);
    if (saved) {
      el.value = saved;
      el.dispatchEvent(new Event(type, { bubbles: true }));
    }
    el.addEventListener(type, () => store.set(key, el.value));
  };
}

/**
 * A tapped option. `multi` keeps every distinct tap in the order it was made
 * (a choice card counts the wrong tries); otherwise only the last tap stands,
 * because tapping again there simply moves the selection.
 */
function tapField(root, selector, { multi = false } = {}) {
  const labelOf = (btn) => (btn.textContent ?? "").replace(/\s+/g, " ").trim();
  return (key, store) => {
    root.addEventListener("click", (event) => {
      const btn = /** @type {HTMLElement} */ (event.target)?.closest?.(selector);
      if (!btn || !root.contains(btn)) return;
      if (!multi) {
        store.set(key, labelOf(btn));
        return;
      }
      const seen = (store.get(key) ?? "").split("\n").filter(Boolean);
      const label = labelOf(btn);
      if (!seen.includes(label)) seen.push(label);
      store.set(key, seen.join("\n"));
    });

    const saved = (store.get(key) ?? "").split("\n").filter(Boolean);
    if (!saved.length) return;
    const buttons = [...root.querySelectorAll(selector)];
    for (const label of saved) {
      buttons.find((btn) => labelOf(btn) === label)?.click();
    }
  };
}

/**
 * Every field of a card that can be remembered, with the key it belongs under.
 * @param {HTMLElement} cardEl
 */
function findFields(cardEl) {
  const fields = [];
  /** Two rows that read exactly alike would hash alike, so count them apart. */
  const seen = new Map();
  const add = (id, wire) => {
    const n = (seen.get(id) ?? 0) + 1;
    seen.set(id, n);
    fields.push({ id: n > 1 ? `${id}~${n}` : id, wire });
  };

  // Gap fill — the rows keep their order, but a row can hold several blanks,
  // so each blank is numbered within its own row.
  for (const row of cardEl.querySelectorAll(".exo-gap__item")) {
    const anchor = row.querySelector(".exo-gap__hint")?.textContent || row.textContent;
    [...row.querySelectorAll(".exo-gap__blank")].forEach((el, k) => {
      add(`g${hash(anchor)}-${k}`, valueField(el));
    });
  }

  // Event order — the rows are deliberately shuffled, so the event names itself.
  for (const row of cardEl.querySelectorAll(".exo-order__row")) {
    const el = row.querySelector(".exo-order__num");
    if (!el) continue;
    const anchor = row.querySelector(".exo-order__text")?.textContent;
    add(`o${hash(anchor)}`, valueField(el));
  }

  // Matching — the left-hand side names the row; the options are shuffled but
  // a select stores the option's own text.
  for (const row of cardEl.querySelectorAll(".exo-match__row")) {
    const el = row.querySelector(".exo-match__select");
    if (!el) continue;
    const anchor = row.querySelector(".exo-match__left")?.textContent;
    add(`m${hash(anchor)}`, valueField(el));
  }

  // Multiple choice — the question is stable, its options are shuffled, so the
  // tap is remembered by the option's text.
  for (const block of cardEl.querySelectorAll(".exo-mc__q")) {
    const anchor = block.querySelector(".exo-mc__prompt")?.textContent;
    add(`c${hash(anchor)}`, tapField(block, ".exo-mc__opt", { multi: true }));
  }

  // Inline choice — the gap carries its number from the data, which is stable;
  // three options or fewer are buttons, more become a select.
  for (const holder of cardEl.querySelectorAll(".exo-inline__gap")) {
    const n = holder.querySelector(".exo-inline__sup")?.textContent?.trim() ?? "0";
    const select = holder.querySelector(".exo-inline__select");
    add(`i${n}`, select ? valueField(select) : tapField(holder, ".exo-inline__opt"));
  }

  return fields;
}

/**
 * Restore what the learner left in this card, and keep remembering it.
 *
 * @param {HTMLElement} cardEl  the mounted task card
 * @param {string} base         the stem this card's answers are keyed under
 * @param {{get: (key: string) => string, set: (key: string, value: string) => void}} store
 */
export function rememberCard(cardEl, base, store) {
  const fields = findFields(cardEl);
  if (!fields.length) return;

  for (const field of fields) field.wire(`${base}-${field.id}`, store);

  // The learner had pressed Check before, so mark it again: the answers are
  // theirs and the verdict comes out the same, which puts the greens, the reds
  // and the locks back. Without a saved verdict nothing is marked — a task
  // nobody checked must not be checked for them.
  if (store.get(`${base}-check`)) {
    /** @type {HTMLButtonElement|null} */ (cardEl.querySelector(".exo__check"))?.click();
  }
}
