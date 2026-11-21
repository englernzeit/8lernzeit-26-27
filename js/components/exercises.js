/**
 * Interactive exercise widgets for competence pages — vanilla JS,
 * each self-checking with immediate feedback. Rebuilt from the Unit 4
 * material (see memory: unit4-material-is-direction-not-spec).
 *
 * Every factory returns a DOM element the card renderer drops in.
 * Journal styling lives in css/components/exercises.css.
 */

/* ---------- Shuffling ------------------------------------------ *
 * Options and draggable chips are shuffled with a REAL random order
 * (Math.random), freshly each time a card is built — so every learner
 * gets a different sequence and can't just copy "it's the third one"
 * from a neighbour. The correct answer always travels with its option,
 * so shuffling never changes what is right.
 */

/** Fisher–Yates shuffle, in place. */
function shuffleInPlace(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Shuffle a copy, leaving the original array untouched. */
const shuffledCopy = (arr) => shuffleInPlace(arr.slice());

/**
 * Shuffle in place for ORDERING tasks: never leaves the array in its
 * original order, so the correct sequence is never shown by accident.
 * `keyOf` maps an item to a stable comparable value.
 */
function shuffleOrder(arr, keyOf = (x) => x) {
  if (arr.length < 2) return arr;
  const original = arr.map(keyOf);
  let guard = 0;
  do {
    shuffleInPlace(arr);
    guard += 1;
  } while (guard < 25 && arr.every((x, i) => keyOf(x) === original[i]));
  return arr;
}

/* ---------- Tappable-glossary reading text (Step 1) ------------ */

/**
 * Reading text whose flagged words reveal a German translation on tap.
 * paragraphs: array of segment-arrays; a segment is a plain string or
 * `{ w: "footprint", de: "der Fußabdruck" }`.
 *
 * `lineNumbers: true` treats every entry as ONE numbered line (the
 * worksheet convention — learners prove answers with "Zeile 7"), so the
 * data supplies short author-split lines and the numbering is stable on
 * every screen size. The lines still have to READ as running prose, so
 * they are set tight with no gaps; `paraStarts` lists the line numbers
 * that open a new paragraph and get the paragraph spacing.
 * `tapHint: false` suppresses the tap hint (for one-line glossed intros).
 *
 * @param {{ paragraphs: Array<Array<string|{w:string,de:string}>>, lineNumbers?: boolean, paraStarts?: number[], tapHint?: boolean }} data
 */
export function createGlossaryText({ paragraphs, highlight, lineNumbers, paraStarts, tapHint = true }) {
  const wrap = document.createElement("div");
  wrap.className = "exo exo-glossary";

  // Only show the tap hint if the text actually has glossary words
  const hasGlossary = paragraphs.some((para) =>
    para.some((seg) => typeof seg !== "string"),
  );

  // ----- Optional colour highlighter (a "marker pen" per tense) -----
  // A study aid, not a checked exercise: pick a colour, then tap words to
  // mark them. Tapping again (or the eraser) removes the mark.
  const hlColors = highlight?.colors ?? [];
  const hlKeys = hlColors.map((c) => c.key);
  const hlAnswers = highlight?.answers ?? [];
  const markables = []; // every span/button that can be marked, in text order
  let activePen = null;
  const marked = new Set();
  let updateCount = () => {};

  const applyHighlight = (el) => {
    if (!activePen) return false;
    el.classList.remove("hl-correct", "hl-incorrect"); // marking again clears Check feedback
    hlKeys.forEach((k) => el.classList.remove(`hl--${k}`));
    if (activePen === "erase") {
      el.classList.remove("hl-on");
      el.dataset.hl = "";
      marked.delete(el);
    } else if (el.dataset.hl === activePen) {
      el.classList.remove("hl-on"); // tapping the same colour again clears it
      el.dataset.hl = "";
      marked.delete(el);
    } else {
      el.classList.add(`hl--${activePen}`, "hl-on");
      el.dataset.hl = activePen;
      marked.add(el);
    }
    updateCount();
    return true;
  };

  if (hlColors.length) {
    wrap.classList.add("exo-glossary--hl");
    const bar = document.createElement("div");
    bar.className = "exo-hl__bar";
    if (highlight.hint) {
      const lab = document.createElement("span");
      lab.className = "exo-hl__label";
      lab.textContent = highlight.hint;
      bar.appendChild(lab);
    }
    const pens = [];
    const setPen = (key, btn) => {
      const on = activePen === key;
      activePen = on ? null : key;
      pens.forEach((b) => b.classList.toggle("exo-hl__pen--active", b === btn && !on));
      wrap.classList.toggle("exo-glossary--penning", activePen !== null);
    };
    [...hlColors, { key: "erase", label: "Radiergummi" }].forEach((c) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `exo-hl__pen exo-hl__pen--${c.key}`;
      const dot = document.createElement("span");
      dot.className = "exo-hl__dot";
      btn.append(dot, document.createTextNode(c.label));
      btn.addEventListener("click", () => setPen(c.key, btn));
      bar.appendChild(btn);
      pens.push(btn);
    });
    wrap.appendChild(bar);
  } else if (hasGlossary && tapHint) {
    const hint = document.createElement("p");
    hint.className = "exo-glossary__hint";
    hint.textContent = "Tippe die unterstrichenen Wörter an ↓";
    wrap.appendChild(hint);
  }

  // Split a plain string into word tokens (highlightable) and the
  // whitespace/punctuation between them (plain text).
  const tokenize = (str) => {
    const out = [];
    const re = /[A-Za-zÀ-ſ][A-Za-zÀ-ſ'’-]*/g;
    let last = 0, m;
    while ((m = re.exec(str))) {
      if (m.index > last) out.push({ word: false, text: str.slice(last, m.index) });
      out.push({ word: true, text: m[0] });
      last = m.index + m[0].length;
    }
    if (last < str.length) out.push({ word: false, text: str.slice(last) });
    return out;
  };

  const makeWord = (text) => {
    const s = document.createElement("span");
    s.className = "hl-word";
    s.textContent = text;
    s.addEventListener("click", () => applyHighlight(s));
    markables.push(s);
    return s;
  };

  // Numbered lines live inside one block so they read as running text
  // instead of a stack of separate paragraphs.
  let host = wrap;
  if (lineNumbers) {
    host = document.createElement("div");
    host.className = "exo-glossary__lines";
    wrap.appendChild(host);
  }
  const starts = new Set(paraStarts ?? []);

  let lineNo = 0;
  for (const para of paragraphs) {
    const p = document.createElement("p");
    p.className = "exo-glossary__para";
    if (lineNumbers) {
      lineNo += 1;
      p.classList.add("exo-glossary__para--line");
      if (starts.has(lineNo) && lineNo > 1) p.classList.add("exo-glossary__para--pstart");
      const no = document.createElement("span");
      no.className = "exo-glossary__lineno";
      no.textContent = String(lineNo);
      p.appendChild(no);
    }
    for (const seg of para) {
      if (typeof seg === "string") {
        if (hlColors.length) {
          tokenize(seg).forEach((tok) =>
            p.appendChild(tok.word ? makeWord(tok.text) : document.createTextNode(tok.text)),
          );
        } else {
          p.appendChild(document.createTextNode(seg));
        }
      } else {
        const btn = document.createElement("button");
        btn.className = "glossary-word";
        btn.type = "button";
        btn.textContent = seg.w;
        const pop = document.createElement("span");
        pop.className = "glossary-pop";
        pop.textContent = seg.de;
        btn.appendChild(pop);
        btn.addEventListener("click", () => {
          // With a pen selected, the word gets highlighted; otherwise the
          // glossary word still reveals its German translation.
          if (applyHighlight(btn)) return;
          const open = btn.classList.contains("glossary-word--open");
          wrap.querySelectorAll(".glossary-word--open").forEach((b) =>
            b.classList.remove("glossary-word--open"),
          );
          btn.classList.toggle("glossary-word--open", !open);
        });
        if (hlColors.length) markables.push(btn);
        p.appendChild(btn);
      }
    }
    host.appendChild(p);
  }

  // Assign each verb form its expected tense (in text order) so the marks
  // can be checked. Non-verb words get no expected tense.
  if (hlAnswers.length) {
    const norm2 = (t) => (t ?? "").toLowerCase().replace(/[’‘`]/g, "'").trim();
    let cur = 0;
    for (const ans of hlAnswers) {
      const target = norm2(ans.word);
      while (cur < markables.length && norm2(markables[cur].textContent) !== target) cur++;
      if (cur < markables.length) {
        markables[cur].dataset.expected = ans.tense;
        cur++;
      }
    }
  }

  // Footer: optional Check + clear-all + a running count / result.
  if (hlColors.length) {
    const footer = document.createElement("div");
    footer.className = "exo-hl__footer";

    const count = document.createElement("span");
    count.className = "exo-hl__count";
    let checked = false;
    updateCount = () => {
      checked = false;
      status.textContent = "";
      const n = marked.size;
      count.textContent = n === 0 ? "Nothing marked yet" : `${n} word${n === 1 ? "" : "s"} marked`;
    };

    const status = document.createElement("span");
    status.className = "exo-hl__status";

    if (hlAnswers.length) {
      const check = document.createElement("button");
      check.type = "button";
      check.className = "exo-hl__check";
      check.textContent = "Check";
      check.addEventListener("click", () => {
        let right = 0, wrong = 0;
        markables.forEach((el) => {
          el.classList.remove("hl-correct", "hl-incorrect");
          if (!el.dataset.hl) return;
          if (el.dataset.expected && el.dataset.hl === el.dataset.expected) {
            el.classList.add("hl-correct");
            right += 1;
          } else {
            el.classList.add("hl-incorrect");
            wrong += 1;
          }
        });
        checked = true;
        count.textContent = "";
        if (wrong === 0 && right === hlAnswers.length) {
          status.textContent = "Perfect — all verb forms found! ✓";
          status.dataset.tone = "ok";
        } else {
          status.textContent = `${right} / ${hlAnswers.length} verb forms correct${wrong ? ` · ${wrong} to fix` : ""}`;
          status.dataset.tone = wrong ? "warn" : "ok";
        }
      });
      footer.appendChild(check);
    }

    const clear = document.createElement("button");
    clear.type = "button";
    clear.className = "exo-hl__clear";
    clear.textContent = "Clear all";
    clear.addEventListener("click", () => {
      marked.forEach((el) => {
        hlKeys.forEach((k) => el.classList.remove(`hl--${k}`));
        el.classList.remove("hl-on", "hl-correct", "hl-incorrect");
        el.dataset.hl = "";
      });
      marked.clear();
      updateCount();
    });

    updateCount();
    footer.append(clear, count, status);
    wrap.appendChild(footer);
  }

  return wrap;
}

/* ---------- Multiple choice ------------------------------------ */

/**
 * `shuffle: false` keeps the option order fixed — for binary judgement
 * quizzes (Good ✔ / Bad ✖) where the two buttons must not swap sides.
 * `lineRef` adds a small free "Zeile (line) __" input under each
 * question — never checked, it just persists and prints in the PDF, so
 * learners can prove their answer with a line number as on paper.
 * @param {{ questions: Array<{q: string, options: string[], correct: number}>, shuffle?: boolean, lineRef?: boolean, values?: Record<string,string>, keyFor?: (qi:number)=>string, onChange?: (qi:number, v:string)=>void }} data
 */
export function createMultipleChoice({ questions, columns, shuffle = true, lineRef, values, keyFor, onChange }) {
  const wrap = document.createElement("div");
  wrap.className = "exo exo-mc";
  if (columns === 2) wrap.classList.add("exo-mc--cols");

  questions.forEach((question, qi) => {
    const block = document.createElement("div");
    block.className = "exo-mc__q";

    const q = document.createElement("p");
    q.className = "exo-mc__prompt";
    q.textContent = `${qi + 1}. ${question.q}`;
    block.appendChild(q);

    const opts = document.createElement("div");
    opts.className = "exo-mc__opts";
    let solved = false;

    // Shuffle the options randomly so the correct answer isn't always in
    // the same position. The answer is still never revealed — only the
    // picked option is marked right or wrong.
    const mapped = question.options.map((label, i) => ({ label, correct: i === question.correct }));
    const order = shuffle ? shuffleInPlace(mapped) : mapped;

    order.forEach(({ label, correct }) => {
      const btn = document.createElement("button");
      btn.className = "exo-mc__opt";
      btn.type = "button";
      btn.textContent = label;
      btn.addEventListener("click", () => {
        if (solved || btn.disabled) return;
        // We never reveal the answer — only mark the picked option
        // right or wrong. Wrong picks stay disabled so the learner
        // keeps trying until they find it themselves.
        if (correct) {
          solved = true;
          btn.classList.add("exo-mc__opt--right");
          opts.querySelectorAll("button").forEach((b) => (b.disabled = true));
        } else {
          btn.classList.add("exo-mc__opt--wrong");
          btn.disabled = true;
        }
      });
      opts.appendChild(btn);
    });

    block.appendChild(opts);

    if (lineRef && keyFor) {
      const row = document.createElement("label");
      row.className = "exo-mc__line";
      const cap = document.createElement("span");
      cap.textContent = "Beweis: Zeile";
      const input = document.createElement("input");
      input.type = "text";
      input.inputMode = "numeric";
      input.maxLength = 5;
      input.className = "exo-mc__line-input";
      input.autocomplete = "off";
      input.dataset.answerKey = keyFor(qi);
      input.value = values?.[keyFor(qi)] ?? "";
      input.addEventListener("input", () => onChange?.(qi, input.value));
      row.append(cap, input);
      block.appendChild(row);
    }

    wrap.appendChild(block);
  });

  return wrap;
}

/* ---------- Comment quiz (Writing "Good comment or bad comment?") ----
 * A list of blog comments; each row shows the commenter (avatar + name) and
 * their comment, then two face buttons — 😊 Good / ☹ Bad. Tapping gives
 * instant feedback (right locks green, wrong marks red and keeps trying),
 * like the multiple-choice card but styled as a comment thread. Used with the
 * Alex's-blog scene layout (photo right, blog chip top-right). */
const CQ_PERSON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.2" r="3.4"/>' +
  '<path d="M5.5 19.5a6.5 6.5 0 0 1 13 0z"/></svg>';
const cqFace = (kind) =>
  '<svg class="exo-cq__face" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
  'stroke-width="2" stroke-linecap="round" aria-hidden="true">' +
  '<circle cx="12" cy="12" r="9"/><path d="M8.6 9.8h.01"/><path d="M15.4 9.8h.01"/>' +
  (kind === "good" ? '<path d="M8 14.2c1 1.3 2.4 2 4 2s3-.7 4-2"/>' : '<path d="M8 16c1-1.3 2.4-2 4-2s3 .7 4 2"/>') +
  "</svg>";

export function createCommentQuiz({ comments }) {
  const wrap = document.createElement("div");
  wrap.className = "exo exo-cq";

  comments.forEach((c, i) => {
    const row = document.createElement("div");
    row.className = "exo-cq__row";

    const num = document.createElement("span");
    num.className = "exo-cq__num";
    num.textContent = `${i + 1}.`;

    const main = document.createElement("div");
    main.className = "exo-cq__main";
    const who = document.createElement("span");
    who.className = "exo-cq__who";
    const ava = document.createElement("span");
    ava.className = "exo-cq__ava";
    ava.innerHTML = CQ_PERSON;
    const name = document.createElement("span");
    name.className = "exo-cq__name";
    name.textContent = c.author;
    who.append(ava, name);
    const text = document.createElement("p");
    text.className = "exo-cq__text";
    text.textContent = `“${c.text}”`;
    main.append(who, text);

    const btns = document.createElement("div");
    btns.className = "exo-cq__btns";
    let solved = false;
    const makeBtn = (kind, label, correct) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = `exo-cq__btn exo-cq__btn--${kind}`;
      b.innerHTML = `${cqFace(kind)}<span>${label}</span>`;
      b.addEventListener("click", () => {
        if (solved || b.disabled) return;
        if (correct) {
          solved = true;
          b.classList.add("exo-cq__btn--right");
          btns.querySelectorAll("button").forEach((x) => (x.disabled = true));
        } else {
          b.classList.add("exo-cq__btn--wrong");
          b.disabled = true;
        }
      });
      return b;
    };
    btns.append(
      makeBtn("good", "Good", c.answer === "good"),
      makeBtn("bad", "Bad", c.answer === "bad"),
    );

    row.append(num, main, btns);
    wrap.appendChild(row);
  });

  return wrap;
}

/* ---------- Right or wrong (picture true/false grid) ----------- */

/**
 * A true/false quiz as a grid of picture tiles. Each statement gets a number
 * badge, its text, a themed picture, and Right / Wrong buttons. Submit checks
 * all at once and shows the score; the choice per tile persists. A missing
 * picture falls back to an emoji placeholder (so tiles look right before the
 * art is dropped in). A faint NYC skyline rides the bottom of the card.
 *
 * @param {{ statements: Array<{text:string, answer:boolean, img?:string, ph?:string}>,
 *   values?: object, keyFor?: (i:number)=>string, onChange?: (i:number, v:string)=>void }} data
 */
export function createRightWrong({ statements, values, keyFor, onChange }) {
  const wrap = document.createElement("div");
  wrap.className = "exo exo-rw";

  const grid = document.createElement("div");
  grid.className = "exo-rw__grid";
  wrap.appendChild(grid);

  statements.forEach((st, i) => {
    const tile = document.createElement("div");
    tile.className = "exo-rw__tile";

    const top = document.createElement("div");
    top.className = "exo-rw__top";

    const info = document.createElement("div");
    info.className = "exo-rw__info";
    const badge = document.createElement("span");
    badge.className = "exo-rw__badge";
    badge.textContent = String(i + 1);
    const text = document.createElement("p");
    text.className = "exo-rw__text";
    text.textContent = st.text;
    info.append(badge, text);

    const media = document.createElement("div");
    media.className = "exo-rw__img";
    if (st.img) {
      const img = document.createElement("img");
      img.src = st.img;
      img.alt = "";
      img.loading = "lazy";
      // Before the art exists the file 404s — show the emoji placeholder
      // instead of a broken-image icon. Drop the file in and it just appears.
      img.addEventListener("error", () => {
        media.classList.add("exo-rw__img--ph");
        media.textContent = st.ph ?? "🖼";
      });
      media.appendChild(img);
    } else {
      media.classList.add("exo-rw__img--ph");
      media.textContent = st.ph ?? "🖼";
    }

    top.append(info, media);
    tile.appendChild(top);

    const btns = document.createElement("div");
    btns.className = "exo-rw__btns";
    const key = keyFor?.(i);
    const want = st.answer ? "right" : "wrong";

    // Self-check on tap — no Submit button. A correct tap turns green and locks
    // the tile; a wrong tap turns red and disables itself, so the learner tries
    // the other one (which is then correct).
    const check = (val, btn) => {
      if (tile.classList.contains("exo-rw__tile--solved")) return;
      if (key) onChange?.(i, val);
      if (val === want) {
        btn.classList.remove("exo-rw__btn--bad");
        btn.classList.add("exo-rw__btn--ok");
        tile.classList.remove("exo-rw__tile--wrong");
        tile.classList.add("exo-rw__tile--correct", "exo-rw__tile--solved");
        bRight.disabled = true;
        bWrong.disabled = true;
      } else {
        btn.classList.add("exo-rw__btn--bad");
        btn.disabled = true;
        tile.classList.add("exo-rw__tile--wrong");
      }
    };
    const bRight = document.createElement("button");
    bRight.type = "button";
    bRight.className = "exo-rw__btn exo-rw__btn--right";
    bRight.innerHTML = "Right <span class='exo-rw__ico'>✓</span>";
    bRight.addEventListener("click", () => check("right", bRight));
    const bWrong = document.createElement("button");
    bWrong.type = "button";
    bWrong.className = "exo-rw__btn exo-rw__btn--wrong";
    bWrong.innerHTML = "Wrong <span class='exo-rw__ico'>✗</span>";
    bWrong.addEventListener("click", () => check("wrong", bWrong));
    btns.append(bRight, bWrong);
    tile.appendChild(btns);

    // replay a saved choice so its checked state is restored
    if (key && values?.[key]) check(values[key], values[key] === "right" ? bRight : bWrong);

    grid.appendChild(tile);
  });

  return wrap;
}

/* ---------- Group sort ("Раздели на группы") ------------------- */

/**
 * Click a chip to select it, then click a bin to drop it in.
 * Check validates each placement.
 *
 * @param {{ groups: Array<{label: string, items: string[]}> }} data
 */
export function createGroupSort({ groups, trayLabel, maxPerBin }) {
  const wrap = document.createElement("div");
  wrap.className = "exo exo-sort";

  // Flatten items with their correct group, then shuffle randomly.
  // An item is a plain string, or `{ image, label? }` for a picture chip.
  const items = [];
  groups.forEach((g, gi) => g.items.forEach((it) => items.push({ item: it, group: gi })));
  shuffleInPlace(items);

  const hasImages = items.some((e) => typeof e.item === "object" && e.item.image);

  let selected = null;

  const tray = document.createElement("div");
  tray.className = "exo-sort__tray";
  if (hasImages) tray.classList.add("exo-sort__tray--img");
  // Optional heading above the loose chips ("Available phrases" in the Writing
  // sort card) — a violet script label with a little hand-drawn arrow pointing
  // down at the phrases (matches the supplied draft).
  if (trayLabel) {
    tray.classList.add("exo-sort__tray--labelled");
    const tl = document.createElement("div");
    tl.className = "exo-sort__tray-label";
    const txt = document.createElement("span");
    txt.className = "exo-sort__tray-label-text";
    txt.textContent = trayLabel;
    tl.appendChild(txt);
    tl.insertAdjacentHTML(
      "beforeend",
      '<svg class="exo-sort__tray-arrow" viewBox="0 0 48 40" fill="none" aria-hidden="true">' +
        '<path d="M4 6 C 22 2, 40 8, 34 30" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>' +
        '<path d="M25 25 L 34 32 L 42 25" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
        "</svg>",
    );
    tray.appendChild(tl);
  }
  const chips = items.map((entry) => {
    const chip = document.createElement("button");
    chip.className = "exo-sort__chip";
    chip.type = "button";
    const it = entry.item;
    if (typeof it === "object" && it.image) {
      chip.classList.add("exo-sort__chip--img");
      const img = document.createElement("img");
      img.className = "exo-sort__chip-img";
      img.src = it.image;
      img.alt = it.label ?? "";
      img.loading = "lazy";
      chip.appendChild(img);
      if (it.label) {
        const cap = document.createElement("span");
        cap.className = "exo-sort__chip-cap";
        cap.textContent = it.label;
        chip.appendChild(cap);
      }
    } else {
      chip.textContent = typeof it === "string" ? it : it.text;
    }
    chip.dataset.group = String(entry.group);
    chip.addEventListener("click", (e) => {
      // Stop the click bubbling to the bin/tray handlers underneath the chip.
      e.stopPropagation();
      if (chip.classList.contains("exo-sort__chip--locked")) return;
      // A placed chip (inside a bin) taps straight back to the tray — the most
      // reliable "take it out again" gesture (the old tap-chip-then-tap-empty-
      // tray flow broke once the tray had collapsed with no empty area left).
      if (chip.closest(".exo-sort__bin-drop")) {
        chip.classList.remove("exo-sort__chip--sel");
        if (selected === chip) selected = null;
        tray.appendChild(chip);
        return;
      }
      // A tray chip toggles its "picked up" highlight, ready to drop in a bin.
      const isSel = chip === selected;
      wrap.querySelectorAll(".exo-sort__chip--sel").forEach((c) =>
        c.classList.remove("exo-sort__chip--sel"),
      );
      selected = isSel ? null : chip;
      chip.classList.toggle("exo-sort__chip--sel", !isSel);
    });
    tray.appendChild(chip);
    return chip;
  });
  // Tap the tray's empty area to deselect / return a picked-up chip.
  tray.addEventListener("click", () => {
    if (!selected || selected.classList.contains("exo-sort__chip--locked")) return;
    tray.appendChild(selected);
    selected.classList.remove("exo-sort__chip--sel");
    selected = null;
  });
  wrap.appendChild(tray);

  const bins = document.createElement("div");
  bins.className = "exo-sort__bins";
  groups.forEach((g, gi) => {
    const bin = document.createElement("div");
    bin.className = "exo-sort__bin";
    const label = document.createElement("div");
    label.className = "exo-sort__bin-label";
    // A structured label `{ n, name, de }` renders as a labelled bin card:
    // coloured number + bold English name on one line, German hint below
    // (the Writing "Sort into blocks" draft). A plain string stays as-is.
    if (g.label && typeof g.label === "object") {
      bin.classList.add("exo-sort__bin--detail");
      label.classList.add("exo-sort__bin-label--detail");
      const head = document.createElement("span");
      head.className = "exo-sort__bin-head";
      const num = document.createElement("span");
      num.className = "exo-sort__bin-num";
      num.textContent = `${g.label.n}.`;
      const name = document.createElement("span");
      name.className = "exo-sort__bin-name";
      name.textContent = g.label.name;
      head.append(num, name);
      const de = document.createElement("span");
      de.className = "exo-sort__bin-de";
      de.textContent = g.label.de;
      label.append(head, de);
    } else {
      label.textContent = g.label;
    }
    const drop = document.createElement("div");
    drop.className = "exo-sort__bin-drop";
    drop.dataset.group = String(gi);
    drop.addEventListener("click", () => {
      if (!selected) return;
      // Optional cap so a block never overflows its fixed slot (Writing sorts
      // hold at most two phrases). A full block simply ignores the drop —
      // the picked-up chip stays selected so it can go elsewhere.
      if (maxPerBin && drop.querySelectorAll(".exo-sort__chip").length >= maxPerBin) return;
      drop.appendChild(selected);
      selected.classList.remove("exo-sort__chip--sel");
      selected = null;
    });
    bin.append(label, drop);
    bins.appendChild(bin);
  });
  wrap.appendChild(bins);

  const checkBtn = checkButton(wrap, () => {
    let right = 0;
    chips.forEach((chip) => {
      const placed = chip.closest(".exo-sort__bin-drop");
      chip.classList.remove("exo-sort__chip--right", "exo-sort__chip--wrong");
      if (!placed) return;
      const ok = placed.dataset.group === chip.dataset.group;
      chip.classList.add(ok ? "exo-sort__chip--right" : "exo-sort__chip--wrong");
      chip.classList.add("exo-sort__chip--locked");
      if (ok) right += 1;
    });
    checkBtn.result(`${right} / ${items.length} correct`);
  });

  return wrap;
}

/* ---------- Sentence build ("составь предложения") ------------- */

/**
 * Tap word tokens in order to build each sentence; Check compares to
 * the correct order (the order given in `tokens`).
 *
 * @param {{ sentences: Array<{ tokens: string[] }> }} data
 */
export function createSentenceBuild({ sentences }) {
  const wrap = document.createElement("div");
  wrap.className = "exo exo-build";

  const rows = sentences.map((sentence) => {
    const row = document.createElement("div");
    row.className = "exo-build__row";

    const line = document.createElement("div");
    line.className = "exo-build__line";

    const bank = document.createElement("div");
    bank.className = "exo-build__bank";

    const order = [];
    // random shuffle that never leaves the tokens already in order
    const shuffled = shuffleOrder(
      sentence.tokens.map((t, i) => ({ t, i })),
      (o) => o.i,
    );

    shuffled.forEach(({ t, i }) => {
      const tok = document.createElement("button");
      tok.className = "exo-build__tok";
      tok.type = "button";
      tok.textContent = t;
      tok.dataset.idx = String(i);
      tok.addEventListener("click", () => {
        if (tok.classList.contains("exo-build__tok--used")) {
          // send back to bank
          tok.classList.remove("exo-build__tok--used");
          bank.appendChild(tok);
          const pos = order.indexOf(tok);
          if (pos > -1) order.splice(pos, 1);
        } else {
          tok.classList.add("exo-build__tok--used");
          line.appendChild(tok);
          order.push(tok);
        }
        row.dataset.correct = "";
      });
      bank.appendChild(tok);
    });

    row.append(line, bank);
    row._check = () => {
      const seq = order.map((t) => Number(t.dataset.idx));
      const ok = seq.length === sentence.tokens.length && seq.every((v, k) => v === k);
      row.classList.toggle("exo-build__row--right", ok);
      row.classList.toggle("exo-build__row--wrong", !ok);
      return ok;
    };
    return row;
  });

  rows.forEach((r) => wrap.appendChild(r));

  const checkBtn = checkButton(wrap, () => {
    const right = rows.filter((r) => r._check()).length;
    checkBtn.result(`${right} / ${rows.length} correct`);
  });

  return wrap;
}

/* ---------- Games ---------------------------------------------- */

/**
 * Embed the bundled "Monster's Lunch" hangman, fed this page's
 * vocabulary via the ?w= URL parameter. Falls back to a placeholder
 * if no words are supplied.
 *
 * @param {{ game?: string, words?: Array<{word: string, hint: string}> }} data
 */
/**
 * @param {object} data
 * @param {(round: {saved: number, eaten: number}) => void} [onResult]  called
 *   at the end of every round with the tally so far in THIS sitting (the game
 *   is in an iframe and starts over whenever the page reloads). It is the only
 *   sign the game was played at all, which the answer sheet reports.
 */
export function createGame(data, onResult) {
  if (data.game === "monster-hangman" && data.words?.length) {
    const wrap = document.createElement("div");
    wrap.className = "exo exo-game";
    const frame = document.createElement("iframe");
    frame.className = "exo-game__frame";
    frame.title = "Monster's Lunch — vocabulary hangman";
    frame.loading = "lazy";
    const w = encodeURIComponent(
      data.words.map((it) => `${it.word}|${it.hint ?? ""}`).join("\n"),
    );
    frame.src = `assets/games/monster-hangman/index.html?w=${w}`;
    // The game posts its real height; fit the frame to it exactly. It also
    // posts the result of each finished round.
    window.addEventListener("message", (e) => {
      if (e.source !== frame.contentWindow) return;
      if (e.data?.type === "gameHeight") {
        frame.style.height = `${e.data.h}px`;
      } else if (e.data?.type === "gameResult") {
        onResult?.({ saved: Number(e.data.saved) || 0, eaten: Number(e.data.eaten) || 0 });
      }
    });
    wrap.appendChild(frame);
    return wrap;
  }
  const wrap = document.createElement("div");
  wrap.className = "exo exo-game";
  wrap.innerHTML =
    '<div class="exo-game__slot">🎮<br>Spiel<br><span>coming soon</span></div>';
  return wrap;
}

/* ---------- Audio player (listening) --------------------------- */

/**
 * Compact journal-styled audio player: round play/pause, seekable
 * progress bar and a running time. Wraps a native <audio> element.
 *
 * `transcript` (a "Help me" safety net for the weakest learners) adds a
 * button that reveals the words under the player: an array of plain
 * strings, or `{ speaker, text }` objects for a dialogue.
 *
 * @param {{ src: string, label?: string, transcript?: Array<string|{speaker:string,text:string}> }} data
 */
export function createAudioPlayer({ src, label, transcript }) {
  const wrap = document.createElement("div");
  wrap.className = "exo-audio-wrap";

  const player = document.createElement("div");
  player.className = "exo-audio";
  wrap.appendChild(player);

  const audio = document.createElement("audio");
  audio.src = src;
  audio.preload = "metadata";

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "exo-audio__btn";
  btn.setAttribute("aria-label", "Play");
  btn.textContent = "▶";

  const body = document.createElement("div");
  body.className = "exo-audio__body";

  const cap = document.createElement("div");
  cap.className = "exo-audio__label";
  cap.textContent = label ?? "Listen";

  const bar = document.createElement("div");
  bar.className = "exo-audio__bar";
  const fill = document.createElement("div");
  fill.className = "exo-audio__fill";
  bar.appendChild(fill);

  const time = document.createElement("div");
  time.className = "exo-audio__time";
  time.textContent = "0:00 / 0:00";

  body.append(cap, bar, time);
  player.append(btn, body, audio);

  const fmt = (s) => {
    if (!isFinite(s)) return "0:00";
    const m = Math.floor(s / 60);
    const ss = String(Math.floor(s % 60)).padStart(2, "0");
    return `${m}:${ss}`;
  };
  const paint = () => {
    fill.style.width = audio.duration ? `${(audio.currentTime / audio.duration) * 100}%` : "0%";
    time.textContent = `${fmt(audio.currentTime)} / ${fmt(audio.duration)}`;
  };

  btn.addEventListener("click", () => {
    if (audio.paused) audio.play();
    else audio.pause();
  });
  audio.addEventListener("play", () => {
    btn.textContent = "❚❚";
    btn.setAttribute("aria-label", "Pause");
    player.classList.add("exo-audio--playing");
  });
  audio.addEventListener("pause", () => {
    btn.textContent = "▶";
    btn.setAttribute("aria-label", "Play");
    player.classList.remove("exo-audio--playing");
  });
  audio.addEventListener("timeupdate", paint);
  audio.addEventListener("loadedmetadata", paint);
  audio.addEventListener("ended", () => {
    btn.textContent = "▶";
    player.classList.remove("exo-audio--playing");
  });
  bar.addEventListener("click", (e) => {
    if (!audio.duration) return;
    const rect = bar.getBoundingClientRect();
    audio.currentTime = ((e.clientX - rect.left) / rect.width) * audio.duration;
    paint();
  });

  // "Help me" transcript — a safety net, hidden until the learner asks.
  if (transcript?.length) {
    const help = document.createElement("button");
    help.type = "button";
    help.className = "exo-audio__help";
    const panel = document.createElement("div");
    panel.className = "exo-audio__transcript";
    panel.hidden = true;
    for (const line of transcript) {
      const p = document.createElement("p");
      p.className = "exo-audio__tline";
      if (typeof line === "string") {
        p.textContent = line;
      } else {
        const who = document.createElement("span");
        who.className = "exo-audio__tspeaker";
        who.textContent = `${line.speaker}: `;
        p.append(who, document.createTextNode(line.text));
      }
      panel.appendChild(p);
    }
    const setLabel = () => (help.textContent = panel.hidden ? "🆘 Help me — show the text" : "🙈 Hide the text");
    help.addEventListener("click", () => {
      panel.hidden = !panel.hidden;
      setLabel();
    });
    setLabel();
    wrap.append(help, panel);
  }

  return wrap;
}

/* ---------- Image ↔ word match (vocabulary) -------------------- */

/**
 * Tap a picture, then tap the word that matches it. Correct pairs lock
 * green with the word overlaid; a wrong pick flashes and clears. No
 * answer is revealed — the learner keeps trying.
 *
 * @param {{ pairs: Array<{ word: string, image: string }> }} data
 */
export function createImageMatch({ pairs }) {
  const wrap = document.createElement("div");
  wrap.className = "exo exo-imatch";

  const grid = document.createElement("div");
  grid.className = "exo-imatch__grid";

  let selected = null; // the chosen tile element
  const solvedWords = new Set();

  const tiles = pairs.map((p) => {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "exo-imatch__tile";
    tile.dataset.word = p.word;
    const img = document.createElement("img");
    img.className = "exo-imatch__img";
    img.src = p.image;
    img.alt = "";
    img.draggable = false;
    const badge = document.createElement("span");
    badge.className = "exo-imatch__badge";
    badge.textContent = p.word;
    tile.append(img, badge);
    tile.addEventListener("click", () => {
      if (tile.classList.contains("exo-imatch__tile--done")) return;
      grid.querySelectorAll(".exo-imatch__tile--sel").forEach((t) =>
        t.classList.remove("exo-imatch__tile--sel"),
      );
      selected = selected === tile ? null : tile;
      if (selected) tile.classList.add("exo-imatch__tile--sel");
    });
    grid.appendChild(tile);
    return tile;
  });

  const tray = document.createElement("div");
  tray.className = "exo-imatch__tray";
  // Random shuffle of the words so they don't sit under their picture
  const words = shuffleInPlace(pairs.map((p) => p.word));
  words.forEach((word) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "exo-imatch__word";
    chip.textContent = word;
    chip.addEventListener("click", () => {
      if (!selected || chip.disabled) return;
      if (selected.dataset.word === word) {
        selected.classList.remove("exo-imatch__tile--sel");
        selected.classList.add("exo-imatch__tile--done");
        chip.disabled = true;
        solvedWords.add(word);
        selected = null;
      } else {
        const bad = selected;
        bad.classList.add("exo-imatch__tile--wrong");
        setTimeout(() => bad.classList.remove("exo-imatch__tile--wrong"), 550);
        bad.classList.remove("exo-imatch__tile--sel");
        selected = null;
      }
    });
    tray.appendChild(chip);
  });

  wrap.append(grid, tray);
  return wrap;
}

/* ---------- Event order (sequence 1..N) ------------------------ */

/**
 * Number the events 1..N in the correct order, then Check. Right rows
 * lock green; wrong rows go red but keep their number for another try.
 *
 * @param {{ events: Array<{ text: string }> }} data  (events are given IN correct order)
 */
export function createEventOrder({ events }) {
  const wrap = document.createElement("div");
  wrap.className = "exo exo-order";

  const n = events.length;
  // Present the events in a random order that is never the answer order.
  const shown = shuffleOrder(
    events.map((e, i) => ({ text: e.text, correct: i + 1 })),
    (e) => e.correct,
  );

  const rows = shown.map((e) => {
    const row = document.createElement("div");
    row.className = "exo-order__row";
    const input = document.createElement("input");
    input.type = "number";
    input.min = "1";
    input.max = String(n);
    input.className = "exo-order__num";
    input.addEventListener("input", () =>
      row.classList.remove("exo-order__row--right", "exo-order__row--wrong"),
    );
    const text = document.createElement("span");
    text.className = "exo-order__text";
    text.textContent = e.text;
    row.append(input, text);
    wrap.appendChild(row);
    return { row, input, correct: e.correct };
  });

  const checkBtn = checkButton(wrap, () => {
    let right = 0;
    for (const r of rows) {
      const val = parseInt(r.input.value, 10);
      const ok = val === r.correct;
      r.row.classList.toggle("exo-order__row--right", ok);
      r.row.classList.toggle("exo-order__row--wrong", !ok && !!r.input.value);
      if (ok) right += 1;
    }
    checkBtn.result(`${right} / ${n} in order`);
  });

  return wrap;
}

/* ---------- Inline choice (pronoun select / dialogue fill) ----- */

/**
 * A passage with inline gaps; each gap offers a few options and the
 * learner picks one per gap, then Checks. ≤3 options render as buttons,
 * more as a dropdown. Right locks green, wrong goes red (no reveal).
 * `segments`: string (literal) or { gap: index }. `gaps`: [{options, answer}].
 *
 * @param {{ layout?: "prose"|"dialogue", bank?: string[], segments: Array, gaps: Array<{options:string[], answer:string}>, lines?: Array<{speaker?:string, segments:Array}> }} data
 */
export function createInlineChoice(data) {
  const wrap = document.createElement("div");
  wrap.className = "exo exo-inline";

  if (data.bank?.length) {
    const bank = document.createElement("div");
    bank.className = "exo-inline__bank";
    const cap = document.createElement("span");
    cap.className = "exo-inline__bank-cap";
    cap.textContent = "Useful language";
    bank.appendChild(cap);
    data.bank.forEach((p) => {
      const de = data.bankDe?.[p];
      // A word with a German gloss becomes a tappable pill: press to reveal the
      // translation, press again to hide it. Words without a gloss stay plain.
      if (de) {
        const pill = document.createElement("button");
        pill.type = "button";
        pill.className = "exo-inline__bank-pill exo-inline__bank-pill--has-de";
        pill.setAttribute("aria-label", `${p} — auf Deutsch anzeigen`);
        const w = document.createElement("span");
        w.className = "exo-inline__bank-w";
        w.textContent = p;
        const d = document.createElement("span");
        d.className = "exo-inline__bank-de";
        d.textContent = de;
        pill.append(w, d);
        pill.addEventListener("click", () =>
          pill.classList.toggle("exo-inline__bank-pill--open"),
        );
        bank.appendChild(pill);
      } else {
        const pill = document.createElement("span");
        pill.className = "exo-inline__bank-pill";
        pill.textContent = p;
        bank.appendChild(pill);
      }
    });
    wrap.appendChild(bank);
  }

  const controls = [];

  const renderGap = (gapIndex) => {
    const gap = data.gaps[gapIndex];
    const holder = document.createElement("span");
    holder.className = "exo-inline__gap";
    const sup = document.createElement("sup");
    sup.className = "exo-inline__sup";
    sup.textContent = gapIndex + 1;
    holder.appendChild(sup);

    // Shuffle the choices so the answer isn't always in the same slot.
    const gapOptions = shuffledCopy(gap.options);

    let getValue;
    if (gapOptions.length <= 3) {
      const btns = gapOptions.map((opt) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "exo-inline__opt";
        b.textContent = opt;
        b.addEventListener("click", () => {
          if (holder.dataset.locked) return;
          holder.querySelectorAll(".exo-inline__opt").forEach((x) =>
            x.classList.remove("exo-inline__opt--sel"),
          );
          b.classList.add("exo-inline__opt--sel");
          holder.dataset.value = opt;
        });
        holder.appendChild(b);
        return b;
      });
      getValue = () => holder.dataset.value ?? "";
      controls.push({ holder, getValue, answer: gap.answer, btns });
    } else {
      const sel = document.createElement("select");
      sel.className = "exo-inline__select";
      const blank = document.createElement("option");
      blank.value = "";
      blank.textContent = "—";
      sel.appendChild(blank);
      gapOptions.forEach((opt) => {
        const o = document.createElement("option");
        o.value = opt;
        o.textContent = opt;
        sel.appendChild(o);
      });
      holder.appendChild(sel);
      getValue = () => sel.value;
      controls.push({ holder, getValue, answer: gap.answer, select: sel });
    }
    return holder;
  };

  const renderSegments = (segments, parent) => {
    for (const seg of segments) {
      if (typeof seg === "string") {
        const s = document.createElement("span");
        s.textContent = seg;
        parent.appendChild(s);
      } else {
        parent.appendChild(renderGap(seg.gap));
      }
    }
  };

  if (data.layout === "dialogue" && data.lines) {
    const table = document.createElement("div");
    table.className = "exo-inline__dialogue";
    data.lines.forEach((line) => {
      const row = document.createElement("div");
      row.className = "exo-inline__dline";
      const who = document.createElement("span");
      who.className = "exo-inline__speaker";
      who.textContent = line.speaker ?? "";
      const said = document.createElement("span");
      said.className = "exo-inline__said";
      renderSegments(line.segments, said);
      row.append(who, said);
      table.appendChild(row);
    });
    wrap.appendChild(table);
  } else {
    const para = document.createElement("p");
    para.className = "exo-inline__para";
    renderSegments(data.segments ?? [], para);
    wrap.appendChild(para);
  }

  const checkBtn = checkButton(wrap, () => {
    let right = 0;
    for (const c of controls) {
      const ok = norm(c.getValue()) === norm(c.answer);
      c.holder.classList.toggle("exo-inline__gap--right", ok);
      c.holder.classList.toggle("exo-inline__gap--wrong", !ok && !!c.getValue());
      if (ok) {
        c.holder.dataset.locked = "1";
        if (c.select) c.select.disabled = true;
        c.btns?.forEach((b) => (b.disabled = true));
        right += 1;
      }
      // mark which button the learner picked, when wrong
      if (!ok && c.btns) {
        c.btns.forEach((b) =>
          b.classList.toggle(
            "exo-inline__opt--miss",
            b.classList.contains("exo-inline__opt--sel"),
          ),
        );
      }
    }
    checkBtn.result(`${right} / ${controls.length} correct`);
  });

  return wrap;
}

/* ---------- Caption builder (Sell It! challenge) --------------- */

const CAPTION_CHECKS = [
  { key: "hook", label: "Catchy opening line", test: (c) => c.trim().split(/[.!?\n]/)[0].trim().length > 5 },
  { key: "indef", label: "Indefinite pronoun (everyone, nothing…)", test: (c) => /\b(everyone|everybody|someone|somebody|anyone|anybody|no one|nobody|everything|something|anything|nothing)\b/i.test(c) },
  { key: "reflex", label: "Reflexive / reciprocal pronoun (yourself, each other…)", test: (c) => /\b(myself|yourself|himself|herself|itself|ourselves|yourselves|themselves|each other|one another)\b/i.test(c) },
  { key: "fomo", label: "FOMO language (don't miss, limited, only…)", test: (c) => /missing out|don't miss|do not miss|limited|only|now|today|last chance|hurry|everyone is talking/i.test(c) },
  { key: "tags", label: "3–5 hashtags", test: (c) => { const n = (c.match(/#\w+/g) || []).length; return n >= 3 && n <= 5; } },
];

/**
 * "Sell It!" — write a persuasive Instagram caption; a live checklist
 * ticks each of the five requirements automatically as you type. Product
 * and caption persist and go to the PDF.
 *
 * @param {{ values: {product:string, caption:string}, keyFor:(f:string)=>string, onChange:(f:string,v:string)=>void }} opts
 */
export function createCaptionBuilder({ values, keyFor, onChange }) {
  const wrap = document.createElement("div");
  wrap.className = "exo exo-caption";

  const grid = document.createElement("div");
  grid.className = "exo-caption__grid";

  const form = document.createElement("div");
  form.className = "exo-caption__form";

  const mkField = (key, labelText, el) => {
    const label = document.createElement("label");
    label.className = "exo-caption__field";
    const cap = document.createElement("span");
    cap.className = "exo-caption__label";
    cap.textContent = labelText;
    el.className = "exo-caption__input";
    el.value = values?.[key] ?? "";
    el.dataset.answerKey = keyFor(key);
    el.addEventListener("input", () => {
      onChange(key, el.value);
      update();
    });
    label.append(cap, el);
    return label;
  };

  const productInput = document.createElement("input");
  productInput.type = "text";
  productInput.placeholder = "e.g. wireless headphones, skincare, an energy drink…";
  const captionArea = document.createElement("textarea");
  captionArea.rows = 8;
  captionArea.placeholder = "✨ Stop what you're doing — everyone needs to try this!\n\n#YourHashtags #Here";

  form.append(
    mkField("product", "Your product", productInput),
    mkField("caption", "Your Instagram caption", captionArea),
  );

  const panel = document.createElement("div");
  panel.className = "exo-caption__panel";
  const head = document.createElement("div");
  head.className = "exo-caption__panel-head";
  const title = document.createElement("span");
  title.textContent = "Requirements";
  const count = document.createElement("span");
  count.className = "exo-caption__count";
  head.append(title, count);
  panel.appendChild(head);

  const rows = CAPTION_CHECKS.map((c) => {
    const row = document.createElement("div");
    row.className = "exo-caption__req";
    const dot = document.createElement("span");
    dot.className = "exo-caption__dot";
    const text = document.createElement("span");
    text.className = "exo-caption__req-label";
    text.textContent = c.label;
    row.append(dot, text);
    panel.appendChild(row);
    return { row, def: c };
  });

  const done = document.createElement("div");
  done.className = "exo-caption__done";
  done.textContent = "All five requirements met! 🎉";
  panel.appendChild(done);

  grid.append(form, panel);
  wrap.appendChild(grid);

  function update() {
    const c = captionArea.value;
    let n = 0;
    for (const r of rows) {
      const ok = r.def.test(c);
      r.row.classList.toggle("exo-caption__req--ok", ok);
      if (ok) n += 1;
    }
    count.textContent = `${n}/5`;
    wrap.classList.toggle("exo-caption--complete", n === 5);
  }

  update();
  return wrap;
}

/* ---------- Phrase reference (writing) ------------------------- */

/**
 * A colour-coded reference panel of English ↔ German phrase pairs,
 * grouped into sections (Introduction, Arguments For, …). Always open —
 * it is reference you keep in front of you while you write. The eight-words
 * cards use createWordCards instead.
 *
 * @param {{ sections: Array<{ label: string, accent: string, pairs: Array<[string,string]> }> }} data
 */
export function createPhraseReference({ sections }) {
  const wrap = document.createElement("div");
  wrap.className = "exo exo-phrases";
  for (const sec of sections) {
    const block = document.createElement("div");
    block.className = `exo-phrases__sec exo-phrases__sec--${sec.accent}`;
    const label = document.createElement("div");
    label.className = "exo-phrases__label";
    label.textContent = sec.label;
    block.appendChild(label);
    const grid = document.createElement("div");
    grid.className = "exo-phrases__grid";
    for (const [en, de] of sec.pairs) {
      const enEl = document.createElement("span");
      enEl.className = "exo-phrases__en";
      enEl.textContent = en;
      const deEl = document.createElement("span");
      deEl.className = "exo-phrases__de";
      deEl.textContent = de;
      grid.append(enEl, deEl);
    }
    block.appendChild(grid);
    wrap.appendChild(block);
  }
  return wrap;
}

/* ---------- Word cards (the eight words of a lesson) ------------
 * One small card per word instead of one long two-column list. The word
 * is always visible; its meaning is hidden until you tap the card, which
 * is the routine the worksheets describe — cover it, say it out loud,
 * then check. Every card is the same size (they are all as tall as the
 * longest meaning), so revealing one never moves the others.
 * ============================================================ */

/**
 * @param {{
 *   sections: Array<{ label: string, accent: string, pairs: Array<[string,string]> }>,
 * }} data
 */
export function createWordCards({ sections }) {
  const wrap = document.createElement("div");
  wrap.className = "exo exo-words";

  /** @type {HTMLButtonElement[]} */
  const cards = [];
  let allBtn = null;

  const bar = document.createElement("div");
  bar.className = "exo-words__bar";
  const hint = document.createElement("span");
  hint.className = "exo-words__hint";
  hint.textContent = "Tap a card to see what the word means";
  allBtn = document.createElement("button");
  allBtn.type = "button";
  allBtn.className = "exo-words__all";
  bar.append(hint, allBtn);
  wrap.appendChild(bar);

  for (const sec of sections) {
    const block = document.createElement("div");
    block.className = `exo-words__sec exo-words__sec--${sec.accent}`;

    const label = document.createElement("div");
    label.className = "exo-words__label";
    label.textContent = sec.label;
    block.appendChild(label);

    const grid = document.createElement("div");
    grid.className = "exo-words__grid";
    for (const [en, de] of sec.pairs) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "exo-words__card exo-words__card--covered";
      card.setAttribute("aria-expanded", "false");
      card.setAttribute("aria-label", `Show what “${en}” means`);

      const enEl = document.createElement("span");
      enEl.className = "exo-words__en";
      enEl.textContent = en;

      const deEl = document.createElement("span");
      deEl.className = "exo-words__de";
      deEl.textContent = de;

      card.append(enEl, deEl);
      card.addEventListener("click", () => toggle(card));
      grid.appendChild(card);
      cards.push(card);
    }
    block.appendChild(grid);
    wrap.appendChild(block);
  }

  /** @param {boolean} [wantOpen] omit to flip, pass true/false to set it. */
  function toggle(card, wantOpen) {
    const open =
      wantOpen === undefined ? card.classList.contains("exo-words__card--covered") : wantOpen;
    card.classList.toggle("exo-words__card--covered", !open);
    card.setAttribute("aria-expanded", open ? "true" : "false");
    syncAll();
  }

  function syncAll() {
    const hidden = cards.filter((c) => c.classList.contains("exo-words__card--covered")).length;
    allBtn.textContent = hidden ? `Show all ${cards.length}` : "Hide all";
    allBtn.dataset.mode = hidden ? "show" : "hide";
  }

  allBtn.addEventListener("click", () => {
    const show = allBtn.dataset.mode === "show";
    cards.forEach((c) => toggle(c, show));
  });
  syncAll();

  return wrap;
}

/* ---------- Match up (dropdown matching) ----------------------- */

/**
 * Match each left item to the right option via a dropdown, then Check.
 * Right locks green, wrong goes red (no reveal).
 *
 * @param {{ options: string[], items: Array<{ left: string, answer: string }> }} data
 */
export function createMatchUp({ options, items }) {
  const wrap = document.createElement("div");
  wrap.className = "exo exo-match";

  // Tile the prompts so they fill the (wide) card instead of stacking in one
  // thin column. The column count follows the longest prompt: short prompts
  // (a topic, a single word) go three-up and read big; full sentences stay
  // one- or two-up so nothing is cramped. Each cell pairs the prompt with its
  // own dropdown right below it — no more lonely selects stranded at the edge.
  const maxLeft = items.reduce((m, it) => Math.max(m, (it.left || "").length), 0);
  wrap.dataset.cols = maxLeft <= 36 ? "3" : maxLeft <= 60 ? "2" : "1";

  const grid = document.createElement("div");
  grid.className = "exo-match__grid";
  wrap.appendChild(grid);

  // Shuffle the option list so its order never mirrors the rows' answers.
  const shownOptions = shuffledCopy(options);

  const rows = items.map((item) => {
    const row = document.createElement("div");
    row.className = "exo-match__row";
    const left = document.createElement("span");
    left.className = "exo-match__left";
    left.textContent = item.left;
    const sel = document.createElement("select");
    sel.className = "exo-match__select";
    const blank = document.createElement("option");
    blank.value = "";
    blank.textContent = "—";
    sel.appendChild(blank);
    for (const opt of shownOptions) {
      const o = document.createElement("option");
      o.value = opt;
      o.textContent = opt;
      sel.appendChild(o);
    }
    sel.addEventListener("change", () =>
      row.classList.remove("exo-match__row--right", "exo-match__row--wrong"),
    );
    row.append(left, sel);
    grid.appendChild(row);
    return { row, sel, answer: item.answer };
  });

  const checkBtn = checkButton(wrap, () => {
    let right = 0;
    for (const r of rows) {
      if (r.row.classList.contains("exo-match__row--right")) {
        right += 1;
        continue;
      }
      const ok = norm(r.sel.value) === norm(r.answer);
      r.row.classList.toggle("exo-match__row--right", ok);
      r.row.classList.toggle("exo-match__row--wrong", !ok && !!r.sel.value);
      if (ok) {
        r.sel.disabled = true;
        right += 1;
      }
    }
    checkBtn.result(`${right} / ${rows.length} correct`);
  });

  return wrap;
}

/* ---------- Argument pick (spot the suitable ones) ------------- */

/* ---------- Tap-match (two-column instant matcher) ------------- */

/**
 * Two columns of chips: tap a left item, then tap its partner on the
 * right. A correct pair locks in green immediately; a wrong pair shakes
 * red and clears. A running counter + Reset; a "well done" line at the
 * end. The right column is shuffled deterministically.
 *
 * @param {{ pairs: Array<{left: string, right: string}>, leftLabel?: string, rightLabel?: string }} data
 */
export function createTapMatch({ pairs }) {
  const SVG_NS = "http://www.w3.org/2000/svg";
  // Rainbow feedback: each pair locks into its own hue (both sides share it),
  // and a coloured "patch cable" is drawn across the gutter linking the two.
  const HUES = [18, 52, 92, 140, 172, 205, 248, 288, 325];
  const hue = (id) => HUES[id % HUES.length];

  const wrap = document.createElement("div");
  wrap.className = "exo exo-tap exo-tap--wires";

  // No column labels — the word ↔ meaning columns are self-evident, and the
  // saved space lets the word chips grow bigger and fill the card.
  const grid = document.createElement("div");
  grid.className = "exo-tap__grid";
  // Full-bleed overlay the wires are drawn on (absolute, so it never takes a
  // grid track). viewBox is set to the grid's own px size on every redraw, so
  // wire coordinates ride the fit-scaling transform with the rest of the card.
  const wires = document.createElementNS(SVG_NS, "svg");
  wires.setAttribute("class", "exo-tap__wires");
  wires.setAttribute("preserveAspectRatio", "none");
  wires.setAttribute("aria-hidden", "true");
  const leftCol = document.createElement("div");
  leftCol.className = "exo-tap__col";
  const rightCol = document.createElement("div");
  rightCol.className = "exo-tap__col";
  grid.append(wires, leftCol, rightCol);
  wrap.appendChild(grid);

  // Random shuffle of the right column so answers aren't row-aligned.
  const order = shuffleOrder(pairs.map((_, i) => i));

  const leftBtns = new Map();
  const rightBtns = new Map();
  const matched = new Set();
  let selLeft = null;

  // Progress count + reset. Exposed via wrap._corner so buildCard can lift it
  // into the card's top-right head corner — off the bottom, so the word chips
  // get the whole card height.
  const corner = document.createElement("div");
  corner.className = "exo-tap__corner";
  const countPill = document.createElement("span");
  countPill.className = "exo-tap__count";
  const reset = document.createElement("button");
  reset.type = "button";
  reset.className = "exo-tap__reset";
  reset.textContent = "Reset";
  corner.append(countPill, reset);

  // Tint a matched chip with its pair's hue (inline so every pair differs and
  // beats the shared :hover rule).
  const tint = (btn, id) => {
    const h = hue(id);
    btn.style.background = `hsla(${h}, 62%, 52%, 0.22)`;
    btn.style.borderColor = `hsla(${h}, 72%, 62%, 0.7)`;
    btn.style.color = `hsl(${h}, 82%, 80%)`;
  };
  const untint = (btn) => {
    btn.style.background = "";
    btn.style.borderColor = "";
    btn.style.color = "";
  };

  // Draw a coloured cable from each matched left chip to its right chip. Uses
  // offset* (layout px, unaffected by the fit transform) relative to the grid.
  const redraw = () => {
    const gw = grid.offsetWidth;
    const gh = grid.offsetHeight;
    if (!gw || !gh) return;
    wires.setAttribute("viewBox", `0 0 ${gw} ${gh}`);
    let d = "";
    matched.forEach((id) => {
      const lb = leftBtns.get(id);
      const rb = rightBtns.get(id);
      if (!lb || !rb) return;
      const sx = lb.offsetLeft + lb.offsetWidth;
      const sy = lb.offsetTop + lb.offsetHeight / 2;
      const ex = rb.offsetLeft;
      const ey = rb.offsetTop + rb.offsetHeight / 2;
      const c = sx + (ex - sx) * 0.5;
      const col = `hsl(${hue(id)}, 82%, 66%)`;
      d +=
        `<path d="M ${sx} ${sy} C ${c} ${sy}, ${c} ${ey}, ${ex} ${ey}" fill="none" ` +
        `stroke="${col}" stroke-width="2.5" stroke-linecap="round" opacity="0.9"/>` +
        `<circle cx="${sx}" cy="${sy}" r="3.5" fill="${col}"/>` +
        `<circle cx="${ex}" cy="${ey}" r="3.5" fill="${col}"/>`;
    });
    wires.innerHTML = d;
  };

  const paint = () => {
    const allDone = matched.size === pairs.length;
    countPill.textContent = `${allDone ? "✓ " : ""}${matched.size} / ${pairs.length}`;
    corner.classList.toggle("exo-tap__corner--done", allDone);
    wrap.classList.toggle("exo-tap--done", allDone);
    redraw();
  };

  const clearSel = () => {
    if (selLeft != null) leftBtns.get(selLeft).classList.remove("exo-tap__item--sel");
    selLeft = null;
  };

  pairs.forEach((p, id) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "exo-tap__item";
    b.textContent = p.left;
    b.addEventListener("click", () => {
      if (matched.has(id)) return;
      const wasSel = selLeft === id;
      clearSel();
      if (!wasSel) {
        selLeft = id;
        b.classList.add("exo-tap__item--sel");
      }
    });
    leftBtns.set(id, b);
    leftCol.appendChild(b);
  });

  order.forEach((id) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "exo-tap__item";
    b.textContent = pairs[id].right;
    b.addEventListener("click", () => {
      if (matched.has(id) || selLeft == null) return;
      if (selLeft === id) {
        matched.add(id);
        const lb = leftBtns.get(id);
        lb.classList.remove("exo-tap__item--sel");
        lb.classList.add("exo-tap__item--done");
        b.classList.add("exo-tap__item--done");
        tint(lb, id);
        tint(b, id);
        selLeft = null;
        paint();
      } else {
        const lb = leftBtns.get(selLeft);
        lb.classList.add("exo-tap__item--wrong");
        b.classList.add("exo-tap__item--wrong");
        selLeft = null;
        setTimeout(() => {
          lb.classList.remove("exo-tap__item--wrong", "exo-tap__item--sel");
          b.classList.remove("exo-tap__item--wrong");
        }, 450);
      }
    });
    rightBtns.set(id, b);
    rightCol.appendChild(b);
  });

  reset.addEventListener("click", () => {
    matched.clear();
    selLeft = null;
    leftBtns.forEach((b) => {
      b.classList.remove("exo-tap__item--sel", "exo-tap__item--done", "exo-tap__item--wrong");
      untint(b);
    });
    rightBtns.forEach((b) => {
      b.classList.remove("exo-tap__item--done", "exo-tap__item--wrong");
      untint(b);
    });
    paint();
  });

  // Not appended here: buildCard lifts wrap._corner into the card head corner.
  wrap._corner = corner;

  // First draw once the grid has a size, and redraw on any layout change
  // (orientation, reflow). ResizeObserver fires on first observe.
  if (typeof ResizeObserver !== "undefined") {
    const ro = new ResizeObserver(() => redraw());
    ro.observe(grid);
  }

  paint();
  return wrap;
}

/**
 * Tick the suitable arguments and ignore the absurd ones, then Check.
 * Each argument shows a German hint (suitable) or a "think about it"
 * nudge (absurd) before checking, and clear feedback after.
 *
 * `lead` may hold "{n}" for the number of correct rows; `labels`
 * overrides the four verdict lines; a row's own `note` (shown after
 * checking) explains the truth about that row.
 * @param {{ args: Array<{ text: string, hint?: string, note?: string, correct: boolean }>, lead?: string, labels?: {good?:string, miss?:string, bad?:string, ignored?:string} }} data
 */
export function createArgumentPick({ args, lead: leadText, labels = {} }) {
  const wrap = document.createElement("div");
  wrap.className = "exo exo-args";

  const suitable = args.filter((a) => a.correct).length;
  const lead = document.createElement("p");
  lead.className = "exo-args__lead";
  lead.textContent = (leadText ?? "Tick the {n} suitable arguments — ignore the absurd ones.").replace("{n}", suitable);
  wrap.appendChild(lead);

  const rows = shuffledCopy(args).map((arg) => {
    const label = document.createElement("label");
    label.className = "exo-args__row";
    const box = document.createElement("input");
    box.type = "checkbox";
    box.className = "exo-args__box";
    const body = document.createElement("div");
    body.className = "exo-args__body";
    const text = document.createElement("p");
    text.className = "exo-args__text";
    text.textContent = arg.text;
    // No hint before checking — just the argument text.
    const note = document.createElement("p");
    note.className = "exo-args__note";
    body.append(text, note);
    label.append(box, body);
    wrap.appendChild(label);
    return { label, box, note, arg };
  });

  const checkBtn = checkButton(wrap, () => {
    let right = 0;
    for (const r of rows) {
      const ticked = r.box.checked;
      r.box.disabled = true;
      r.label.classList.remove("exo-args__row--good", "exo-args__row--miss", "exo-args__row--bad");
      let verdict;
      if (r.arg.correct && ticked) {
        r.label.classList.add("exo-args__row--good");
        verdict = labels.good ?? "A suitable argument.";
        right += 1;
      } else if (r.arg.correct && !ticked) {
        r.label.classList.add("exo-args__row--miss");
        verdict = labels.miss ?? "You missed this suitable argument.";
      } else if (!r.arg.correct && ticked) {
        r.label.classList.add("exo-args__row--bad");
        verdict = labels.bad ?? "Not a suitable argument.";
      } else {
        verdict = labels.ignored ?? "Correctly ignored.";
        right += 1;
      }
      r.note.textContent = r.arg.note ? `${verdict} ${r.arg.note}` : verdict;
    }
    checkBtn.result(`${right} / ${rows.length} correct`);
  });

  return wrap;
}

/* ---------- Paragraph builder (guided writing) ----------------- */

/**
 * Guided paragraph: a coloured header (title + goal) and one row per
 * sentence — a fixed starter, an input (persisted), a German hint, and a
 * collapsible model example. Feeds the PDF.
 *
 * @param {{
 *   paragraph: { title: string, goal: string, sentences: Array<{label:string, starter:string, placeholder?:string, hint?:string, example?:string}> },
 *   values: Record<string,string>, keyFor: (i:number)=>string, onChange: (i:number, v:string)=>void,
 * }} opts
 */
// Step-panel icons (opt-in via sentence.icon) — thin line glyphs in a soft
// circle, matching the "build your comment" draft.
const PARA_ICONS = {
  chat: '<path d="M20 11.5a7 7 0 0 1-10 6.3L4.5 19l1.2-3.7A7 7 0 1 1 20 11.5z"/>',
  heart: '<path d="M12 19.5s-6.5-4.3-6.5-9A4 4 0 0 1 12 7.2 4 4 0 0 1 18.5 10.5c0 4.7-6.5 9-6.5 9z"/>',
  question:
    '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.6a2.4 2.4 0 1 1 3.5 2.1c-.8.4-1.2 1-1.2 1.9"/><path d="M12 16.6h.01"/>',
  wave: '<path d="M6.5 12.5 5 11a1.3 1.3 0 0 1 1.9-1.8l1.1 1.1V6.2a1.3 1.3 0 0 1 2.6 0v3.6m0 0V5.4a1.3 1.3 0 0 1 2.6 0v4.4m0 0V6.6a1.3 1.3 0 0 1 2.6 0v5.9a6 6 0 0 1-6 6 6 6 0 0 1-5.2-3z"/>',
};

export function createParagraphBuilder({ paragraph, values, keyFor, onChange }) {
  const wrap = document.createElement("div");
  wrap.className = "exo exo-para";
  // "Stepped" cards number each block and put a line icon on the left (Writing
  // "Write YOUR comment!"). Opt-in so the plain paragraph builder (Revision) is
  // unaffected — it renders when a sentence carries an `icon`.
  const stepped = paragraph.sentences.some((s) => s.icon);
  if (stepped) wrap.classList.add("exo-para--stepped");

  const goal = document.createElement("p");
  goal.className = "exo-para__goal";
  goal.textContent = `Goal: ${paragraph.goal}`;
  wrap.appendChild(goal);

  // Rows flow into two columns (CSS) so the short lines use the card width
  // instead of leaving a tall, half-empty single column.
  const rows = document.createElement("div");
  rows.className = "exo-para__rows";
  wrap.appendChild(rows);

  paragraph.sentences.forEach((s, i) => {
    const row = document.createElement("div");
    row.className = "exo-para__row";

    // A stepped row is a flex of [icon] + [content column]; a plain row is just
    // the content stacked directly, exactly as before.
    let content = row;
    if (stepped) {
      row.classList.add("exo-para__row--stepped");
      const icon = document.createElement("span");
      icon.className = "exo-para__icon";
      icon.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" ' +
        `stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PARA_ICONS[s.icon] || ""}</svg>`;
      row.appendChild(icon);
      content = document.createElement("div");
      content.className = "exo-para__content";
      row.appendChild(content);
    }

    const head = document.createElement("div");
    head.className = "exo-para__head";
    const titleGroup = document.createElement("span");
    titleGroup.className = "exo-para__titlegroup";
    if (stepped) {
      const badge = document.createElement("span");
      badge.className = "exo-para__badge";
      badge.textContent = String(i + 1);
      titleGroup.appendChild(badge);
    }
    const label = document.createElement("span");
    label.className = "exo-para__label";
    label.textContent = s.label;
    titleGroup.appendChild(label);
    head.appendChild(titleGroup);

    let exBox = null;
    if (s.example) {
      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "exo-para__toggle";
      toggle.textContent = "Show example";
      exBox = document.createElement("div");
      exBox.className = "exo-para__example";
      exBox.textContent = s.example;
      exBox.hidden = true;
      toggle.addEventListener("click", () => {
        exBox.hidden = !exBox.hidden;
        toggle.textContent = exBox.hidden ? "Show example" : "Hide example";
      });
      head.appendChild(toggle);
    }
    content.appendChild(head);
    if (exBox) content.appendChild(exBox);

    const line = document.createElement("div");
    line.className = "exo-para__line";
    const starter = document.createElement("span");
    starter.className = "exo-para__starter";
    starter.textContent = s.starter;
    const input = document.createElement("input");
    input.type = "text";
    input.className = "exo-para__input";
    input.placeholder = s.placeholder ?? "";
    input.dataset.answerKey = keyFor(i);
    input.value = values?.[keyFor(i)] ?? "";
    input.addEventListener("input", () => onChange(i, input.value));
    line.append(starter, input);
    content.appendChild(line);

    if (s.hint) {
      const hint = document.createElement("p");
      hint.className = "exo-para__hint";
      hint.textContent = `🇩🇪 ${s.hint}`;
      content.appendChild(hint);
    }
    rows.appendChild(row);
  });

  return wrap;
}

/* ---------- Essay editor (final written discussion) ------------ */

/** Line icons for the essay "helping language" chips (opt-in: a chip that
 * carries an `icon` key shows this glyph instead of its number badge). */
const ESSAY_CHIP_ICONS = {
  search:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>',
  size:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="8" rx="2"/><path d="M7 8v3M11 8v4M15 8v3M19 8v4"/></svg>',
  elevator:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9.5 9L12 6.5 14.5 9M9.5 15L12 17.5 14.5 15"/></svg>',
  tag:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0l-7-7A2 2 0 0 1 3 12.2V5a2 2 0 0 1 2-2h7.2a2 2 0 0 1 1.4.6l7 7a2 2 0 0 1 0 2.8z"/><circle cx="8" cy="8" r="1.4"/></svg>',
  receipt:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2h12v20l-2-1.4L14 22l-2-1.4L10 22l-2-1.4L6 22z"/><path d="M9 7h6M9 11h6M9 15h4"/></svg>',
  floor:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4v-4h4v-4h4V8h4"/></svg>',
  bag:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8h12l-1 12H7z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
};

/** The "keep going" star badge shown at the end of the dialogue-mode meter. */
const ESSAY_STAR =
  '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5l2.9 5.9 6.5.95-4.7 4.58 1.11 6.47L12 17.9l-5.81 3.06 1.11-6.47-4.7-4.58 6.5-.95z"/></svg>';

/**
 * A big writing area with a live word count and a target bar, plus an
 * optional self-check list. Persists to the PDF.
 *
 * With `dialogue`, the free textarea is replaced by a script skeleton:
 * alternating speaker rows, each a single-line input (per the iPad caret
 * rule), the first rows carrying example placeholders. The whole script
 * serialises to the one saved value (newline-joined), so the answer store is
 * unchanged; the meter then shows a Lines counter beside the word count.
 *
 * @param {{
 *   min?: number, max?: number, placeholder?: string, checklist?: string[],
 *   value: string, answerKey: string, onChange: (v:string)=>void,
 *   dialogue?: { speakers?: string[], lines?: number, placeholders?: string[] },
 * }} opts
 */
export function createEssayEditor({ min = 120, max = 150, placeholder, checklist, chips, subject, comment, postcard, fillCard, dialogue, value, answerKey, onChange }) {
  const wrap = document.createElement("div");
  wrap.className = "exo exo-essay";
  // fillCard: grow the writing area to fill the card height (no empty margins,
  // no downscaling) — for the fixed-height comment cards.
  if (fillCard) wrap.classList.add("exo-essay--fill");

  // Optional requirement chips (numbered "must include" points). Built here;
  // placed below (a row on top, or — with a postcard — a column on the left).
  let chipRow = null;
  if (chips?.length) {
    chipRow = document.createElement("div");
    chipRow.className = "exo-essay__chips";
    chips.forEach((chip, i) => {
      const c = document.createElement("span");
      c.className = "exo-essay__chip";
      const label = typeof chip === "string" ? chip : chip.label;
      const iconKey = typeof chip === "object" ? chip.icon : null;
      if (iconKey && ESSAY_CHIP_ICONS[iconKey]) {
        const ic = document.createElement("span");
        ic.className = "exo-essay__chip-ic";
        ic.innerHTML = ESSAY_CHIP_ICONS[iconKey];
        c.appendChild(ic);
      } else {
        const nEl = document.createElement("span");
        nEl.className = "exo-essay__chip-n";
        nEl.textContent =
          typeof chip === "string" ? String(i + 1).padStart(2, "0") : chip.n ?? String(i + 1).padStart(2, "0");
        c.appendChild(nEl);
      }
      const lab = document.createElement("span");
      lab.className = "exo-essay__chip-label";
      lab.textContent = label;
      c.appendChild(lab);
      chipRow.appendChild(c);
    });
    // Without a postcard the chips sit as a row on top (default). With a
    // postcard they move into a left column (assembled in the postcard block).
    if (!postcard) wrap.appendChild(chipRow);
  }

  const area = document.createElement("textarea");
  area.className = "exo-essay__area";
  // A short target deserves a short box — a 20-word comment in a
  // twelve-row field reads like "write an essay here".
  area.rows = max <= 40 ? 3 : 12;
  area.placeholder = placeholder ?? `Write your written discussion here (${min}–${max} words)…`;
  area.dataset.answerKey = answerKey;
  area.value = value ?? "";

  // --- Dialogue skeleton (opt-in) --------------------------------------
  // Replaces the free textarea with a script: alternating speaker rows, each
  // a single-line input. All rows serialise to the one saved value so the
  // answer store is unchanged. `dlgLineCount()` feeds the Lines meter.
  let dlgBox = null;
  let dlgInputs = [];
  const dlgSerialize = () => dlgInputs.map((el) => el.value).join("\n");
  const dlgLineCount = () => dlgInputs.filter((el) => el.value.trim()).length;
  if (dialogue) {
    wrap.classList.add("exo-essay--dialogue");
    const speakers = dialogue.speakers ?? ["ASSISTANT", "YOU"];
    const nLines = dialogue.lines ?? (dialogue.placeholders?.length || 8);
    const saved = (value ?? "").split("\n");
    dlgBox = document.createElement("div");
    dlgBox.className = "exo-essay__dlg";
    const countTag = document.createElement("span");
    countTag.className = "exo-essay__dlg-count";
    for (let i = 0; i < nLines; i++) {
      const row = document.createElement("div");
      row.className = "exo-essay__dlg-row";
      const sp = speakers[i % speakers.length];
      const who = document.createElement("span");
      who.className = "exo-essay__dlg-who";
      who.dataset.role = i % speakers.length === 0 ? "a" : "b";
      who.textContent = `${sp}:`;
      const inp = document.createElement("input");
      inp.type = "text";
      inp.className = "exo-essay__dlg-input";
      inp.placeholder = dialogue.placeholders?.[i] ?? "";
      inp.value = saved[i] ?? "";
      dlgInputs.push(inp);
      row.append(who, inp);
      dlgBox.appendChild(row);
    }
    dlgBox.appendChild(countTag);
    dlgBox._countTag = countTag;
  }
  // One text getter both modes share, so the meter/paint code stays uniform.
  const getText = () => (dialogue ? dlgSerialize() : area.value);

  // Optional postcard chrome: a cream card with ruled lines, a stamp
  // (artwork, with a dashed fallback slot) and an address block — the
  // learner writes on the back of a real postcard.
  if (postcard) {
    const pc = document.createElement("div");
    pc.className = "exo-essay__pc";
    const cap = document.createElement("span");
    cap.className = "exo-essay__pc-cap";
    cap.textContent = "POST CARD";
    pc.appendChild(cap);

    area.classList.add("exo-essay__area--postcard");
    area.rows = 11;
    pc.appendChild(area);

    const divider = document.createElement("span");
    divider.className = "exo-essay__pc-divider";
    pc.appendChild(divider);

    const right = document.createElement("div");
    right.className = "exo-essay__pc-right";
    const stampBox = document.createElement("span");
    stampBox.className = "exo-essay__pc-stamp";
    if (postcard.stamp) {
      const img = document.createElement("img");
      img.className = "exo-essay__pc-stamp-img";
      img.alt = "Stamp";
      img.loading = "lazy";
      img.src = postcard.stamp;
      img.addEventListener("error", () => {
        img.remove();
        stampBox.classList.add("exo-essay__pc-stamp--pending");
        stampBox.textContent = "🗽";
      });
      stampBox.appendChild(img);
    } else {
      stampBox.classList.add("exo-essay__pc-stamp--pending");
      stampBox.textContent = "🗽";
    }
    right.appendChild(stampBox);
    const addr = document.createElement("div");
    addr.className = "exo-essay__pc-addr";
    const to = document.createElement("span");
    to.className = "exo-essay__pc-to";
    to.textContent = "To:";
    addr.appendChild(to);
    for (let i = 0; i < 3; i++) {
      const line = document.createElement("span");
      line.className = "exo-essay__pc-line";
      addr.appendChild(line);
    }
    right.appendChild(addr);
    pc.appendChild(right);

    // Helping words as a column on the LEFT, postcard on the right — this frees
    // the width the chips used to take on top, so the postcard can be bigger.
    if (chipRow) {
      chipRow.classList.add("exo-essay__chips--side");
      const pcwrap = document.createElement("div");
      pcwrap.className = "exo-essay__pcwrap";
      pcwrap.append(chipRow, pc);
      wrap.appendChild(pcwrap);
    } else {
      wrap.appendChild(pc);
    }
  }

  // Optional comment-box chrome: the essay becomes a real "add a public
  // comment" form under the blog post (avatar + comment field).
  if (comment) {
    const win = document.createElement("div");
    win.className = "exo-essay__cwin";
    const bar = document.createElement("div");
    bar.className = "exo-essay__cbar";
    bar.innerHTML = "💬 <b>Add a public comment</b>";
    if (comment.replyTo) {
      const re = document.createElement("span");
      re.className = "exo-essay__creply";
      re.textContent = `on: “${comment.replyTo}”`;
      bar.appendChild(re);
    }
    const line = document.createElement("div");
    line.className = "exo-essay__cline";
    const av = document.createElement("span");
    av.className = "exo-clab__avatar";
    av.textContent = "@";
    area.classList.add("exo-essay__area--comment");
    line.append(av, area);
    win.append(bar, line);
    wrap.appendChild(win);
  }

  // Optional mail-window chrome: traffic lights + a fixed subject line
  // above the textarea (turns the essay box into a compose window).
  if (subject) {
    const mail = document.createElement("div");
    mail.className = "exo-essay__mail";
    const bar = document.createElement("div");
    bar.className = "exo-essay__mail-bar";
    bar.innerHTML =
      '<span class="exo-essay__dot"></span><span class="exo-essay__dot"></span>' +
      '<span class="exo-essay__dot"></span><span class="exo-essay__mail-cap">Compose your reply</span>';
    const subj = document.createElement("div");
    subj.className = "exo-essay__subject";
    subj.innerHTML = `<span>Subject:</span> ${subject}`;
    area.classList.add("exo-essay__area--mail");
    mail.append(bar, subj, area);
    wrap.appendChild(mail);
  }

  const meter = document.createElement("div");
  meter.className = "exo-essay__meter";
  const label = document.createElement("div");
  label.className = "exo-essay__meter-label";
  // Dialogue mode gets a "Lines" tally in front of the word count.
  const linesEl = document.createElement("span");
  linesEl.className = "exo-essay__lines";
  const count = document.createElement("span");
  count.className = "exo-essay__count";
  const msg = document.createElement("span");
  msg.className = "exo-essay__msg";
  const track = document.createElement("div");
  track.className = "exo-essay__track";
  const zone = document.createElement("div");
  zone.className = "exo-essay__zone";
  zone.style.left = `${Math.min((min / max) * 100, 100)}%`;
  zone.style.right = "0";
  const fill = document.createElement("div");
  fill.className = "exo-essay__fill";
  track.append(zone, fill);
  const target = document.createElement("p");
  target.className = "exo-essay__target";
  target.textContent = `Target: ${min}–${max} words`;
  if (dialogue) {
    // Single-row bar: Lines · Words | ——progress—— | message + star.
    meter.classList.add("exo-essay__meter--dialogue");
    const left = document.createElement("div");
    left.className = "exo-essay__meter-left";
    left.append(linesEl, count);
    const right = document.createElement("div");
    right.className = "exo-essay__meter-right";
    const star = document.createElement("span");
    star.className = "exo-essay__star";
    star.innerHTML = ESSAY_STAR;
    right.append(msg, star);
    meter.append(left, track, right);
  } else {
    label.append(count, msg);
    meter.append(label, track, target);
  }

  const dlgTotal = dialogue ? (dialogue.lines ?? (dialogue.placeholders?.length || 8)) : 0;
  const paint = () => {
    const text = getText();
    const words = text.trim() ? text.trim().split(/\s+/).filter(Boolean).length : 0;
    if (dialogue) {
      const done = dlgLineCount();
      linesEl.textContent = `Lines: ${done}/${dlgTotal}`;
      count.textContent = `Words: ${words}/${max}`;
      if (dlgBox?._countTag) dlgBox._countTag.textContent = `${words} words`;
    } else {
      count.textContent = `${words} words`;
    }
    fill.style.width = `${Math.min((words / max) * 100, 100)}%`;
    let level = "low", m = "Keep going…";
    if (words > max) { level = "over"; m = "Over the limit — trim a little."; }
    else if (words >= min) { level = "ok"; m = "Target reached!"; }
    else if (words > 0 && words >= min - 40) { level = "near"; m = "Almost there!"; }
    fill.dataset.level = level;
    count.dataset.level = level;
    linesEl.dataset.level = level;
    msg.textContent = m;
  };

  if (dialogue) {
    dlgInputs.forEach((inp) =>
      inp.addEventListener("input", () => {
        onChange(dlgSerialize());
        paint();
      }),
    );
  } else {
    area.addEventListener("input", () => {
      onChange(area.value);
      paint();
    });
  }

  if (dialogue) wrap.appendChild(dlgBox);
  else if (!subject && !comment && !postcard) wrap.appendChild(area);
  wrap.appendChild(meter);

  if (checklist?.length) {
    wrap.appendChild(createChecklist({ items: checklist, title: "Self-check" }));
  }

  paint();
  return wrap;
}

/* ---------- Dialogue writer (fill a script) -------------------- */

/**
 * A dialogue laid out as a script. Each line is either GIVEN (printed,
 * read-only) or an EMPTY field the learner writes into — so we can hand
 * out a half-written dialogue (only one speaker's turns are blank) or a
 * fully empty template (every turn blank). No word meter, no self-check:
 * the structure itself is the scaffold.
 *
 * A line is:
 *   { speaker, text }            → printed, read-only
 *   { speaker, hint?, rows? }    → a writing field (hint = placeholder)
 *
 * Input lines are numbered in order (0,1,2…) for the answer store.
 *
 * @param {{
 *   lines: Array<{ speaker: string, text?: string, hint?: string, rows?: number }>,
 *   values: Record<string,string>,
 *   keyFor: (i:number)=>string,
 *   onChange: (i:number, v:string)=>void,
 * }} data
 */
export function createDialogueWrite({ lines, values, keyFor, onChange }) {
  const wrap = document.createElement("div");
  wrap.className = "exo exo-dwrite";

  let inputIdx = 0;
  lines.forEach((ln) => {
    const isInput = ln.text == null;
    const row = document.createElement("div");
    row.className = `exo-dwrite__row exo-dwrite__row--${isInput ? "you" : "given"}`;

    const who = document.createElement("span");
    who.className = "exo-dwrite__who";
    who.textContent = ln.speaker;
    row.appendChild(who);

    if (!isInput) {
      const said = document.createElement("p");
      said.className = "exo-dwrite__said";
      said.textContent = ln.text;
      row.appendChild(said);
    } else {
      const i = inputIdx++;
      const key = keyFor(i);
      const field = document.createElement("textarea");
      field.className = "exo-dwrite__field";
      field.rows = ln.rows ?? 1;
      field.placeholder = ln.hint ?? "Write your line…";
      field.dataset.answerKey = key;
      field.value = values?.[key] ?? "";
      // Grow with the text so the field is never taller than it needs — keeps
      // the script tight (no big empty boxes).
      const grow = () => {
        field.style.height = "auto";
        field.style.height = `${field.scrollHeight}px`;
      };
      field.addEventListener("input", () => {
        onChange(i, field.value);
        grow();
      });
      requestAnimationFrame(grow);
      row.appendChild(field);
    }
    wrap.appendChild(row);
  });

  return wrap;
}

/* ---------- Checklist (tick + count) --------------------------- */

/**
 * @param {{ items: string[], title?: string }} data
 */
export function createChecklist({ items, title }) {
  const wrap = document.createElement("div");
  wrap.className = "exo-check";
  const head = document.createElement("div");
  head.className = "exo-check__head";
  const cap = document.createElement("span");
  cap.textContent = title ?? "Checklist";
  const count = document.createElement("span");
  count.className = "exo-check__count";
  head.append(cap, count);
  wrap.appendChild(head);

  let done = 0;
  const boxes = [];
  items.forEach((item) => {
    const label = document.createElement("label");
    label.className = "exo-check__row";
    const box = document.createElement("input");
    box.type = "checkbox";
    box.className = "exo-check__box";
    const text = document.createElement("span");
    text.className = "exo-check__text";
    text.textContent = item;
    box.addEventListener("change", () => {
      done += box.checked ? 1 : -1;
      count.textContent = `${done}/${items.length}`;
      wrap.classList.toggle("exo-check--done", done === items.length);
      label.classList.toggle("exo-check__row--on", box.checked);
    });
    label.append(box, text);
    wrap.appendChild(label);
    boxes.push(box);
  });
  count.textContent = `0/${items.length}`;

  return wrap;
}

/* ---------- Gap fill (type the correct form) ------------------- */

/**
 * Type-the-answer gap fill with instant checking. Each item is a line
 * of segments; a string segment is literal text, an object segment
 * `{ answer, accept?, size? }` becomes an inline input. Checking marks
 * every blank right (green, locked) or wrong (red, still editable) —
 * the correct answer is never shown, matching the multiple-choice rule.
 *
 * @param {{ items: Array<{ hint?: string, segments: Array<string|{answer:string, accept?:string[], size?:number}> }> }} data
 */
export function createGapFill({ items, columns, bank, bankCap }) {
  const wrap = document.createElement("div");
  wrap.className = "exo exo-gap";

  // Optional word box above the gaps (the LE sheets always give one). Reuses
  // the inline-choice bank styling so every word box on the site looks alike.
  if (bank?.length) {
    const box = document.createElement("div");
    box.className = "exo-inline__bank";
    const cap = document.createElement("span");
    cap.className = "exo-inline__bank-cap";
    cap.textContent = bankCap ?? "Word box";
    box.appendChild(cap);
    bank.forEach((w) => {
      const pill = document.createElement("span");
      pill.className = "exo-inline__bank-pill";
      pill.textContent = w;
      box.appendChild(pill);
    });
    wrap.appendChild(box);
  }

  // A wide dialogue can flow its rows in two balanced columns so it fills the
  // card instead of stacking into one over-tall strip. The rows live in their
  // own list layer; the Check bar stays below, spanning the full width.
  const list = document.createElement("div");
  list.className = "exo-gap__list";
  if (columns >= 2) {
    list.classList.add("exo-gap__list--cols");
    list.style.setProperty("--gap-cols", String(columns));
  }
  wrap.appendChild(list);

  const blanks = [];

  items.forEach((item) => {
    const row = document.createElement("div");
    row.className = "exo-gap__item";

    const line = document.createElement("div");
    line.className = "exo-gap__line";

    // A dialogue line can name its speaker; render a coloured person chip
    // (violet · amber) so the two voices are easy to tell apart.
    if (item.speaker) {
      const who = item.speaker.trim().toLowerCase();
      const chip = document.createElement("span");
      chip.className = `exo-gap__speaker exo-gap__speaker--${who}`;
      chip.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7.5" r="4"/>' +
        '<path d="M3.5 21a8.5 8.5 0 0 1 17 0z"/></svg>';
      const name = document.createElement("span");
      name.className = "exo-gap__speaker-name";
      name.textContent = `${item.speaker.toUpperCase()}:`;
      chip.appendChild(name);
      line.appendChild(chip);
    }

    for (const seg of item.segments) {
      if (typeof seg === "string") {
        const span = document.createElement("span");
        span.className = "exo-gap__text";
        span.textContent = seg;
        line.appendChild(span);
      } else {
        const input = document.createElement("input");
        input.type = "text";
        input.className = "exo-gap__blank";
        input.size = seg.size ?? Math.max(6, (seg.answer?.length ?? 6) + 2);
        input.setAttribute("autocomplete", "off");
        input.setAttribute("autocapitalize", "off");
        input.spellcheck = false;
        const accepted = [seg.answer, ...(seg.accept ?? [])].map(norm);
        const blank = { input, accepted, done: false };
        input.addEventListener("input", () => {
          input.classList.remove("exo-gap__blank--right", "exo-gap__blank--wrong");
        });
        blanks.push(blank);
        line.appendChild(input);
      }
    }
    row.appendChild(line);

    if (item.hint) {
      const hint = document.createElement("p");
      hint.className = "exo-gap__hint";
      hint.textContent = item.hint;
      row.appendChild(hint);
    }
    list.appendChild(row);
  });

  const checkBtn = checkButton(wrap, () => {
    let right = 0;
    for (const b of blanks) {
      if (b.done) {
        right += 1;
        continue;
      }
      const ok = b.accepted.includes(norm(b.input.value));
      b.input.classList.toggle("exo-gap__blank--right", ok);
      b.input.classList.toggle("exo-gap__blank--wrong", !ok);
      if (ok) {
        b.done = true;
        b.input.disabled = true;
        right += 1;
      }
    }
    checkBtn.result(`${right} / ${blanks.length} correct`);
  });

  return wrap;
}

/* ---------- Profile builder (Step 4 challenge) ----------------- */

const PROFILE_FIELDS = ["username", "bio", "post1", "post2", "post3", "nevershare"];

/**
 * Interactive "Design your dream profile" challenge. A live preview
 * (avatar · @handle · bio · three post tiles · blurred never-share lock)
 * updates as the learner fills in a form; a progress bar tracks the six
 * fields and the "Save my profile" button unlocks once they're all done,
 * awarding points and flipping to a saved state.
 *
 * @param {{
 *   values: Record<string,string>,
 *   keyFor: (field: string) => string,
 *   onChange: (field: string, value: string) => void,
 * }} opts
 */
export function createProfileBuilder({ values, keyFor, onChange }) {
  const state = {};
  PROFILE_FIELDS.forEach((f) => (state[f] = values?.[f] ?? ""));
  let submitted = false;
  let points = 0;

  const wrap = document.createElement("div");
  wrap.className = "exo exo-profile";

  const grid = document.createElement("div");
  grid.className = "exo-profile__grid";
  wrap.appendChild(grid);

  /* ----- LEFT: live preview + never-share input ----- */
  const left = document.createElement("div");
  left.className = "exo-profile__left";

  const preview = document.createElement("article");
  preview.className = "exo-profile__preview";

  const idRow = document.createElement("div");
  idRow.className = "exo-profile__idrow";
  const avatar = document.createElement("div");
  avatar.className = "exo-profile__avatar";
  const idText = document.createElement("div");
  idText.className = "exo-profile__idtext";
  const handle = document.createElement("div");
  handle.className = "exo-profile__handle";
  const bioLine = document.createElement("div");
  bioLine.className = "exo-profile__bio";
  idText.append(handle, bioLine);
  idRow.append(avatar, idText);

  const postsGrid = document.createElement("div");
  postsGrid.className = "exo-profile__posts";
  const postTiles = [1, 2, 3].map((n) => {
    const tile = document.createElement("div");
    tile.className = `exo-profile__post exo-profile__post--${n}`;
    const tape = document.createElement("span");
    tape.className = "exo-profile__tape";
    const num = document.createElement("span");
    num.className = "exo-profile__post-num";
    num.textContent = n;
    const cap = document.createElement("span");
    cap.className = "exo-profile__post-cap";
    tile.append(tape, num, cap);
    postsGrid.appendChild(tile);
    return { tile, num, cap };
  });

  const lockRow = document.createElement("div");
  lockRow.className = "exo-profile__lock";
  lockRow.innerHTML =
    '<span class="exo-profile__lock-icon" aria-hidden="true">🔒</span>';
  const lockText = document.createElement("span");
  lockText.className = "exo-profile__lock-text";
  lockText.title = "Hover to reveal";
  lockRow.appendChild(lockText);

  preview.append(idRow, postsGrid, lockRow);
  left.appendChild(preview);

  const neverField = field(
    "One thing you'd NEVER share",
    "nevershare",
    "…and why not?",
    "exo-profile__field--danger",
  );
  left.appendChild(neverField.el);

  /* ----- RIGHT: form / saved state ----- */
  const right = document.createElement("div");
  right.className = "exo-profile__right";

  const form = document.createElement("div");
  form.className = "exo-profile__form";

  const fUser = field("Username", "username", "e.g. quietcomet");
  const fBio = field("Bio", "bio", "One line about who you are");
  const fPost1 = field("Post 1 — what's it of, and why?", "post1", "Describe your first post");
  const twoUp = document.createElement("div");
  twoUp.className = "exo-profile__twoup";
  const fPost2 = field("Post 2", "post2", "Your second post");
  const fPost3 = field("Post 3", "post3", "Your third post");
  twoUp.append(fPost2.el, fPost3.el);

  const progress = document.createElement("div");
  progress.className = "exo-profile__progress";
  const barTrack = document.createElement("div");
  barTrack.className = "exo-profile__bar";
  const barFill = document.createElement("div");
  barFill.className = "exo-profile__bar-fill";
  barTrack.appendChild(barFill);
  const progLabel = document.createElement("span");
  progLabel.className = "exo-profile__prog-label";
  progress.append(barTrack, progLabel);

  const actions = document.createElement("div");
  actions.className = "exo-profile__actions";
  const saveBtn = document.createElement("button");
  saveBtn.type = "button";
  saveBtn.className = "exo-profile__save";
  saveBtn.textContent = "Save my profile";
  const pop = document.createElement("span");
  pop.className = "exo-profile__pop";
  pop.textContent = "+10";
  saveBtn.appendChild(pop);
  actions.appendChild(saveBtn);

  form.append(fUser.el, fBio.el, fPost1.el, twoUp, progress, actions);

  const saved = document.createElement("div");
  saved.className = "exo-profile__saved";
  saved.innerHTML =
    '<div class="exo-profile__saved-card">' +
    '<span class="exo-profile__saved-check" aria-hidden="true">✓</span>' +
    '<div><div class="exo-profile__saved-title">Profile saved!</div>' +
    '<p class="exo-profile__saved-text">Your dream profile is complete — check the live preview.</p></div></div>';
  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.className = "exo-profile__edit";
  editBtn.textContent = "Edit profile";
  saved.appendChild(editBtn);

  right.append(form, saved);
  grid.append(left, right);

  const inputs = [fUser, fBio, fPost1, fPost2, fPost3, neverField];

  /** One labelled input; wires persistence + live preview. */
  function field(labelText, key, placeholder, extraClass) {
    const el = document.createElement("label");
    el.className = "exo-profile__field" + (extraClass ? ` ${extraClass}` : "");
    const cap = document.createElement("span");
    cap.className = "exo-profile__label";
    cap.textContent = labelText;
    const input = document.createElement("input");
    input.type = "text";
    input.className = "exo-profile__input";
    input.placeholder = placeholder;
    input.value = state[key];
    input.dataset.answerKey = keyFor(key);
    input.addEventListener("input", () => {
      state[key] = input.value;
      onChange(key, input.value);
      update();
    });
    el.append(cap, input);
    return { el, input, key };
  }

  function update() {
    const uname = state.username.trim();
    avatar.textContent = (uname ? uname.slice(0, 2) : "?").toUpperCase();
    handle.textContent = "@" + (uname || "yourname");
    bioLine.textContent = state.bio.trim() || "Your bio goes here…";

    [state.post1, state.post2, state.post3].forEach((raw, i) => {
      const text = raw.trim();
      const t = postTiles[i];
      t.tile.classList.toggle("is-filled", text.length > 0);
      t.cap.textContent = text;
    });

    lockText.textContent = state.nevershare.trim() || "never-share item";

    const filled = PROFILE_FIELDS.filter((f) => state[f].trim().length > 0).length;
    barFill.style.width = `${Math.round((filled / 6) * 100)}%`;
    barFill.dataset.level = String(filled);
    let msg = "Let's build your profile…";
    if (filled === 6) msg = "Ready to save!";
    else if (filled >= 4) msg = "Almost there!";
    else if (filled >= 2) msg = "Looking good!";
    else if (filled >= 1) msg = "Nice start!";
    progLabel.textContent = `${filled}/6 · ${msg}`;
    saveBtn.disabled = filled < 6 || submitted;
  }

  function setSubmitted(on) {
    submitted = on;
    wrap.classList.toggle("exo-profile--saved", on);
    neverField.input.disabled = on;
    inputs.forEach((f) => (f.input.disabled = on));
    update();
  }

  saveBtn.addEventListener("click", () => {
    if (saveBtn.disabled) return;
    points += 10;
    pop.classList.remove("exo-profile__pop--go");
    // reflow so the animation restarts each save
    void pop.offsetWidth;
    pop.classList.add("exo-profile__pop--go");
    setSubmitted(true);
  });
  editBtn.addEventListener("click", () => setSubmitted(false));

  update();
  return wrap;
}

/* ---------- Email builder (official-email challenge) ----------- */

const EMAIL_FIELDS = ["subject", "dear", "reason", "q1", "q2", "name"];

/**
 * Interactive "write your own official email" challenge. A form on the
 * right fills a live email preview on the left (To/Subject header + a
 * properly laid-out formal email); a progress bar tracks the six parts
 * and the "Send my email" button unlocks once they're all present,
 * awarding points and flipping to a sent state.
 *
 * @param {{
 *   to?: string,
 *   values: Record<string,string>,
 *   keyFor: (field: string) => string,
 *   onChange: (field: string, value: string) => void,
 * }} opts
 */
export function createEmailBuilder({ to, values, keyFor, onChange }) {
  const state = {};
  EMAIL_FIELDS.forEach((f) => (state[f] = values?.[f] ?? ""));
  let submitted = false;
  let points = 0;

  const wrap = document.createElement("div");
  wrap.className = "exo exo-email";

  const grid = document.createElement("div");
  grid.className = "exo-email__grid";
  wrap.appendChild(grid);

  /* ----- LEFT: live email preview ----- */
  const left = document.createElement("div");
  left.className = "exo-email__left";

  const pvCap = document.createElement("div");
  pvCap.className = "exo-email__pv-cap";
  pvCap.textContent = "Live preview";

  const mail = document.createElement("article");
  mail.className = "exo-email__mail";

  const head = document.createElement("div");
  head.className = "exo-email__mail-head";
  const toLine = document.createElement("div");
  toLine.innerHTML = `<span>To:</span> ${to ?? "info@example.com.au"}`;
  const subjLine = document.createElement("div");
  subjLine.className = "exo-email__subj-line";
  const subjVal = document.createElement("span");
  subjLine.innerHTML = "<span>Subject:</span> ";
  subjLine.appendChild(subjVal);
  head.append(toLine, subjLine);

  const bodyEl = document.createElement("div");
  bodyEl.className = "exo-email__mail-body";
  const lDear = line("Dear ", "dear", ",");
  const lReason = line("I am writing because ", "reason", "");
  const lQ1 = line("Could you please tell me ", "q1", "");
  const lQ2 = line("Could you also tell me ", "q2", "");
  const lThanks = document.createElement("div");
  lThanks.textContent = "Thank you very much.";
  lThanks.className = "exo-email__fixed";
  const lYours = document.createElement("div");
  lYours.textContent = "Yours sincerely,";
  lYours.className = "exo-email__fixed exo-email__fixed--gap";
  const lName = document.createElement("div");
  lName.className = "exo-email__name";
  bodyEl.append(lDear.el, lReason.el, lQ1.el, lQ2.el, lThanks, lYours, lName);

  mail.append(head, bodyEl);
  left.append(pvCap, mail);

  /* ----- RIGHT: form / sent state ----- */
  const right = document.createElement("div");
  right.className = "exo-email__right";

  const form = document.createElement("div");
  form.className = "exo-email__form";
  const fSubject = field("Subject · Betreff", "subject", "", false);
  const fDear = field("Salutation · Anrede", "dear", "", false);
  const fReason = field("I am writing because … · Ich schreibe, weil …", "reason", "", true);
  const fQ1 = field("Could you please tell me …? · Frage 1", "q1", "", true);
  const fQ2 = field("Could you also tell me …? · Frage 2", "q2", "", true);
  const fName = field("Your full name · Dein voller Name", "name", "", false);

  const progress = document.createElement("div");
  progress.className = "exo-email__progress";
  const barTrack = document.createElement("div");
  barTrack.className = "exo-email__bar";
  const barFill = document.createElement("div");
  barFill.className = "exo-email__bar-fill";
  barTrack.appendChild(barFill);
  const progLabel = document.createElement("span");
  progLabel.className = "exo-email__prog-label";
  progress.append(barTrack, progLabel);

  const actions = document.createElement("div");
  actions.className = "exo-email__actions";
  const saveBtn = document.createElement("button");
  saveBtn.type = "button";
  saveBtn.className = "exo-email__save";
  saveBtn.textContent = "Send my email";
  const pop = document.createElement("span");
  pop.className = "exo-email__pop";
  pop.textContent = "+10";
  saveBtn.appendChild(pop);
  actions.appendChild(saveBtn);

  form.append(fSubject.el, fDear.el, fReason.el, fQ1.el, fQ2.el, fName.el, progress, actions);

  const sent = document.createElement("div");
  sent.className = "exo-email__sent";
  sent.innerHTML =
    '<div class="exo-email__sent-card">' +
    '<span class="exo-email__sent-check" aria-hidden="true">✓</span>' +
    '<div><div class="exo-email__sent-title">Email ready to send!</div>' +
    '<p class="exo-email__sent-text">All six parts are there — check the live preview.</p></div></div>';
  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.className = "exo-email__edit";
  editBtn.textContent = "Edit email";
  sent.appendChild(editBtn);

  right.append(form, sent);
  grid.append(left, right);

  const inputs = [fSubject, fDear, fReason, fQ1, fQ2, fName];

  /** A preview line: fixed prefix + editable value span + suffix. */
  function line(prefix, key, suffix) {
    const el = document.createElement("div");
    el.className = "exo-email__line";
    const pre = document.createElement("span");
    pre.textContent = prefix;
    const val = document.createElement("span");
    val.className = "exo-email__val";
    const suf = document.createElement("span");
    suf.textContent = suffix;
    el.append(pre, val, suf);
    return { el, val, suf };
  }

  /** One labelled input/textarea; wires persistence + live preview. */
  function field(labelText, key, placeholder, multiline) {
    const el = document.createElement("label");
    el.className = "exo-email__field";
    const cap = document.createElement("span");
    cap.className = "exo-email__label";
    cap.textContent = labelText;
    const input = document.createElement(multiline ? "textarea" : "input");
    if (!multiline) input.type = "text";
    else input.rows = 2;
    input.className = "exo-email__input";
    input.placeholder = placeholder;
    input.value = state[key];
    input.dataset.answerKey = keyFor(key);
    input.addEventListener("input", () => {
      state[key] = input.value;
      onChange(key, input.value);
      update();
    });
    el.append(cap, input);
    return { el, input, key };
  }

  const PLACE = {
    subject: "…",
    dear: "…",
    reason: "…",
    q1: "…",
    q2: "…",
    name: "…",
  };

  function setVal(node, key) {
    const v = state[key].trim();
    node.textContent = v || PLACE[key];
    node.classList.toggle("exo-email__val--empty", !v);
  }

  function update() {
    setVal(subjVal, "subject");
    setVal(lDear.val, "dear");
    setVal(lReason.val, "reason");
    setVal(lQ1.val, "q1");
    setVal(lQ2.val, "q2");
    const nm = state.name.trim();
    lName.textContent = nm || "Your full name";
    lName.classList.toggle("exo-email__val--empty", !nm);

    const filled = EMAIL_FIELDS.filter((f) => state[f].trim().length > 0).length;
    barFill.style.width = `${Math.round((filled / 6) * 100)}%`;
    barFill.dataset.level = String(filled);
    let msg = "Start your email…";
    if (filled === 6) msg = "Ready to send!";
    else if (filled >= 4) msg = "Almost there!";
    else if (filled >= 2) msg = "Looking good!";
    else if (filled >= 1) msg = "Nice start!";
    progLabel.textContent = `${filled}/6 · ${msg}`;
    saveBtn.disabled = filled < 6 || submitted;
  }

  function setSubmitted(on) {
    submitted = on;
    wrap.classList.toggle("exo-email--sent", on);
    inputs.forEach((f) => (f.input.disabled = on));
    update();
  }

  saveBtn.addEventListener("click", () => {
    if (saveBtn.disabled) return;
    points += 10;
    pop.classList.remove("exo-email__pop--go");
    void pop.offsetWidth;
    pop.classList.add("exo-email__pop--go");
    setSubmitted(true);
  });
  editBtn.addEventListener("click", () => setSubmitted(false));

  update();
  return wrap;
}

/* ---------- Email fixer (spot the problems + rewrite) ---------- */

const FIXER_FIELDS = ["subject", "body"];

/**
 * "Fix the bad email" task. The left panel shows a messy draft as an
 * email card whose lines can each be tapped to flag a problem (a live
 * counter tracks how many were found). The right panel is a clean
 * compose window (To fixed, Subject input, body textarea) where the
 * learner rewrites the email formally; a word count + status pill give
 * feedback. Flags and both text fields persist.
 *
 * @param {{
 *   draft: { from?: string, initial?: string, time?: string, to?: string, lines: string[] },
 *   to?: string,
 *   subjectPlaceholder?: string,
 *   bodyPlaceholder?: string,
 *   values: Record<string,string>,
 *   keyFor: (field: string) => string,
 *   onChange: (field: string, value: string) => void,
 * }} opts
 */
export function createEmailFixer({ draft, to, subjectPlaceholder, bodyPlaceholder, values, keyFor, onChange }) {
  const toAddr = to ?? draft?.to ?? "info@example.com.au";
  const state = { subject: values?.subject ?? "", body: values?.body ?? "" };
  const flags = new Set(
    (values?.flags ?? "")
      .split(",")
      .map((s) => parseInt(s, 10))
      .filter((n) => Number.isInteger(n)),
  );

  const wrap = document.createElement("div");
  wrap.className = "exo exo-fix";
  const grid = document.createElement("div");
  grid.className = "exo-fix__grid";
  wrap.appendChild(grid);

  /* ----- LEFT: the messy draft, tap to flag ----- */
  const left = document.createElement("div");
  left.className = "exo-fix__left";
  const capL = document.createElement("div");
  capL.className = "exo-fix__cap exo-fix__cap--bad";
  capL.innerHTML = "<span>Ben's draft</span> · tap each problem";

  const mail = document.createElement("article");
  mail.className = "exo-fix__mail";
  const mHead = document.createElement("div");
  mHead.className = "exo-fix__mail-head";
  const avatar = document.createElement("div");
  avatar.className = "exo-fix__avatar";
  avatar.textContent = draft?.initial ?? (draft?.from ?? "B").charAt(0);
  const fromBox = document.createElement("div");
  fromBox.className = "exo-fix__from";
  fromBox.innerHTML =
    `<div class="exo-fix__from-top"><span class="exo-fix__from-name">${draft?.from ?? "Ben Fischer"}</span>` +
    `<span class="exo-fix__time">${draft?.time ?? ""}</span></div>` +
    `<div class="exo-fix__toline">to <span>${toAddr}</span></div>`;
  mHead.append(avatar, fromBox);

  const linesBox = document.createElement("div");
  linesBox.className = "exo-fix__lines";

  const count = document.createElement("div");
  count.className = "exo-fix__count";

  const paintCount = () => {
    const n = flags.size;
    count.textContent = n === 0 ? "No problems flagged yet" : `${n} problem${n === 1 ? "" : "s"} flagged`;
    count.classList.toggle("exo-fix__count--on", n > 0);
  };

  (draft?.lines ?? []).forEach((text, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "exo-fix__line";
    const dot = document.createElement("span");
    dot.className = "exo-fix__dot";
    const span = document.createElement("span");
    span.className = "exo-fix__linetext";
    span.textContent = text;
    btn.append(dot, span);
    const paint = () => {
      const on = flags.has(i);
      btn.classList.toggle("exo-fix__line--on", on);
      dot.textContent = on ? "!" : "";
    };
    btn.addEventListener("click", () => {
      if (flags.has(i)) flags.delete(i);
      else flags.add(i);
      paint();
      paintCount();
      onChange("flags", [...flags].sort((a, b) => a - b).join(","));
    });
    paint();
    linesBox.appendChild(btn);
  });
  paintCount();

  mail.append(mHead, linesBox);
  left.append(capL, mail, count);

  /* ----- RIGHT: clean compose window ----- */
  const right = document.createElement("div");
  right.className = "exo-fix__right";
  const capR = document.createElement("div");
  capR.className = "exo-fix__cap exo-fix__cap--ok";
  capR.innerHTML = "<span>Your corrected version</span>";

  const compose = document.createElement("article");
  compose.className = "exo-fix__compose";
  const rowTo = document.createElement("div");
  rowTo.className = "exo-fix__crow";
  rowTo.innerHTML = `<span class="exo-fix__clabel">To</span><span class="exo-fix__cto">${toAddr}</span>`;
  const rowSubj = document.createElement("div");
  rowSubj.className = "exo-fix__crow";
  const subjLabel = document.createElement("span");
  subjLabel.className = "exo-fix__clabel";
  subjLabel.textContent = "Subject";
  const subject = document.createElement("input");
  subject.type = "text";
  subject.className = "exo-fix__subject";
  subject.placeholder = subjectPlaceholder ?? "Add a subject";
  subject.spellcheck = false;
  subject.value = state.subject;
  subject.dataset.answerKey = keyFor("subject");
  rowSubj.append(subjLabel, subject);
  const bodyArea = document.createElement("textarea");
  bodyArea.className = "exo-fix__body";
  bodyArea.placeholder = bodyPlaceholder ?? "Dear Sir or Madam,\n\n…";
  bodyArea.spellcheck = false;
  bodyArea.value = state.body;
  bodyArea.dataset.answerKey = keyFor("body");
  compose.append(rowTo, rowSubj, bodyArea);

  const meter = document.createElement("div");
  meter.className = "exo-fix__meter";
  const words = document.createElement("span");
  words.className = "exo-fix__words";
  const status = document.createElement("span");
  status.className = "exo-fix__status";
  meter.append(words, status);

  const paintMeter = () => {
    const n = state.body.trim() ? state.body.trim().split(/\s+/).filter(Boolean).length : 0;
    words.textContent = `${n} word${n === 1 ? "" : "s"}`;
    let level = "draft", label = "Draft";
    if (n >= 60) { level = "ok"; label = "Looking good ✓"; }
    else if (n > 0) { level = "go"; label = "Keep going…"; }
    status.dataset.level = level;
    status.textContent = label;
  };

  subject.addEventListener("input", () => {
    state.subject = subject.value;
    onChange("subject", subject.value);
  });
  bodyArea.addEventListener("input", () => {
    state.body = bodyArea.value;
    onChange("body", bodyArea.value);
    paintMeter();
  });

  right.append(capR, compose, meter);
  grid.append(left, right);
  paintMeter();

  return wrap;
}

/* ---------- shared bits ---------------------------------------- */

/** Normalise a typed answer: trim, lowercase, unify apostrophes, collapse spaces. */
function norm(s) {
  return (s ?? "")
    .trim()
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/\s+/g, " ");
}

function checkButton(wrap, onCheck) {
  const bar = document.createElement("div");
  bar.className = "exo__checkbar";
  const btn = document.createElement("button");
  btn.className = "exo__check";
  btn.type = "button";
  btn.textContent = "Check";
  const res = document.createElement("span");
  res.className = "exo__result";
  btn.addEventListener("click", onCheck);
  bar.append(btn, res);
  wrap.appendChild(bar);
  return {
    el: btn,
    result: (text) => {
      res.textContent = text;
      // The verdict is also left in the DOM and announced, so the answer
      // sheet can report the score without every exercise having to know
      // about storage. The event bubbles to the task card, which persists it.
      bar.dataset.result = text;
      wrap.dispatchEvent(new CustomEvent("exo:checked", { bubbles: true, detail: { text } }));
    },
  };
}

/* ================= Spot-Fix (find & correct N errors) ============
 * A text with a fixed number of planted mistakes. Every word is
 * editable, so which words are wrong is never revealed; the learner
 * hunts, retypes, and presses Check. Feedback is a COUNT only ("Fixed
 * 3 / 5") — correctly fixed words lock green, the rest stay untouched,
 * so answers are never given away. Used for Grammar "Fix the tense"
 * and Listening "Transcript detective" (with an audio track above).
 * ============================================================ */

const normSpot = (s) =>
  (s ?? "").trim().toLowerCase().replace(/[.,!?;:„“”"'»«()]/g, "").replace(/\s+/g, " ");

export function createSpotFix({ paragraphs, fixes, hint, checkLabel = "Check" }) {
  const wrap = document.createElement("div");
  wrap.className = "exo exo-spot";

  if (hint) {
    const h = document.createElement("p");
    h.className = "exo-spot__hint";
    h.textContent = hint;
    wrap.appendChild(h);
  }

  const textEl = document.createElement("div");
  textEl.className = "exo-spot__text";
  wrap.appendChild(textEl);

  const words = [];

  const editWord = (span) => {
    if (span.classList.contains("exo-spot__word--fixed")) return;
    const input = document.createElement("input");
    input.className = "exo-spot__input";
    input.value = span.textContent;
    input.size = Math.max(3, input.value.length);
    input.setAttribute("aria-label", "Correct this word");
    input.addEventListener("input", () => (input.size = Math.max(3, input.value.length)));
    const commit = () => {
      span.textContent = input.value;
      span.classList.toggle(
        "exo-spot__word--edited",
        normSpot(input.value) !== normSpot(span.dataset.original),
      );
      input.replaceWith(span);
    };
    input.addEventListener("blur", commit);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        input.blur();
      }
    });
    span.replaceWith(input);
    input.focus();
    input.select();
  };

  const makeWord = (core) => {
    const span = document.createElement("span");
    span.className = "exo-spot__word";
    span.textContent = core;
    span.dataset.original = core;
    span.tabIndex = 0;
    span.addEventListener("click", () => editWord(span));
    span.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        editWord(span);
      }
    });
    return span;
  };

  // Render paragraphs: split each word from its surrounding punctuation so
  // the editable core stays clean.
  paragraphs.forEach((para) => {
    const p = document.createElement("p");
    p.className = "exo-spot__para";
    para.split(/(\s+)/).forEach((tok) => {
      if (tok === "" || /^\s+$/.test(tok)) {
        p.appendChild(document.createTextNode(tok));
        return;
      }
      const [, lead, core, trail] = tok.match(/^([^0-9A-Za-zÀ-ſ]*)(.*?)([^0-9A-Za-zÀ-ſ]*)$/);
      if (lead) p.appendChild(document.createTextNode(lead));
      if (core) {
        const span = makeWord(core);
        p.appendChild(span);
        words.push(span);
      }
      if (trail) p.appendChild(document.createTextNode(trail));
    });
    textEl.appendChild(p);
  });

  // Assign each planted fix to the next matching word (order handles
  // duplicates). The tagging is internal — nothing visible marks a target.
  fixes.forEach((fix) => {
    const target = words.find(
      (s) => !s.dataset.correct && normSpot(s.dataset.original) === normSpot(fix.wrong),
    );
    if (!target) return;
    target.dataset.correct = fix.correct;
    target.dataset.accept = JSON.stringify([fix.correct, ...(fix.accept ?? [])].map(normSpot));
  });

  const footer = document.createElement("div");
  footer.className = "exo-spot__footer";
  const checkBtn = document.createElement("button");
  checkBtn.className = "exo-spot__check";
  checkBtn.textContent = checkLabel;
  const status = document.createElement("span");
  status.className = "exo-spot__status";
  const total = fixes.length;
  status.textContent = `${total} mistakes are hidden in the text.`;
  footer.append(checkBtn, status);
  wrap.appendChild(footer);

  checkBtn.addEventListener("click", () => {
    let fixed = 0;
    words.forEach((s) => {
      if (!s.dataset.correct) return;
      const accept = JSON.parse(s.dataset.accept);
      if (accept.includes(normSpot(s.textContent))) {
        s.classList.add("exo-spot__word--fixed");
        s.classList.remove("exo-spot__word--edited");
        fixed += 1;
      }
    });
    if (fixed === total) {
      status.textContent = `Perfect — you found all ${total}! ✓`;
      status.classList.add("exo-spot__status--done");
    } else {
      status.textContent = `Fixed ${fixed} / ${total} — keep looking, some mistakes are still hidden.`;
      status.classList.remove("exo-spot__status--done");
    }
  });

  return wrap;
}

/* ================= Poster builder (live preview) ================
 * A small artifact builder: the learner fills a headline, a subheading,
 * three tips and an emergency line, and watches a safety poster build
 * itself live. Product-based (feeds the PDF); no right/wrong. Used for
 * the Vocabulary "Build the safety poster" challenge.
 * ============================================================ */

export const POSTER_FIELDS = ["headline", "subhead", "tip1", "tip2", "tip3", "emergency"];

export function createPosterBuilder({ values, keyFor, onChange, prompts = {} }) {
  const p = {
    headline: { label: "Poster headline", placeholder: "BUSHFIRE — STAY SAFE" },
    subhead: { label: "One-line subheading", placeholder: "What to do when a fire is near" },
    tip1: { label: "Safety tip 1", placeholder: "Pack water, papers and a torch." },
    tip2: { label: "Safety tip 2", placeholder: "Close all windows and doors." },
    tip3: { label: "Safety tip 3", placeholder: "Listen to the radio for news." },
    emergency: { label: "Emergency line", placeholder: "Call 000 · Stay informed" },
  };
  POSTER_FIELDS.forEach((f) => Object.assign(p[f], prompts[f] ?? {}));

  const state = {};
  POSTER_FIELDS.forEach((f) => (state[f] = values?.[f] ?? ""));

  const wrap = document.createElement("div");
  wrap.className = "exo exo-poster";
  const grid = document.createElement("div");
  grid.className = "exo-poster__grid";
  wrap.appendChild(grid);

  // LEFT: live poster preview
  const left = document.createElement("div");
  left.className = "exo-poster__left";
  const pvCap = document.createElement("div");
  pvCap.className = "exo-poster__pv-cap";
  pvCap.textContent = "Live poster";
  const poster = document.createElement("article");
  poster.className = "exo-poster__poster";
  const pHead = document.createElement("h4");
  pHead.className = "exo-poster__headline";
  const pSub = document.createElement("p");
  pSub.className = "exo-poster__subhead";
  const pList = document.createElement("ul");
  pList.className = "exo-poster__tips";
  const tipEls = ["tip1", "tip2", "tip3"].map(() => {
    const li = document.createElement("li");
    li.className = "exo-poster__tip";
    pList.appendChild(li);
    return li;
  });
  const pEmg = document.createElement("div");
  pEmg.className = "exo-poster__emg";
  poster.append(pHead, pSub, pList, pEmg);
  left.append(pvCap, poster);

  // RIGHT: form
  const right = document.createElement("div");
  right.className = "exo-poster__right";
  const form = document.createElement("div");
  form.className = "exo-poster__form";
  POSTER_FIELDS.forEach((f) => {
    const label = document.createElement("label");
    label.className = "exo-poster__field";
    const cap = document.createElement("span");
    cap.className = "exo-poster__flabel";
    cap.textContent = p[f].label;
    const el = document.createElement("input");
    el.type = "text";
    el.className = "exo-poster__input";
    el.placeholder = p[f].placeholder;
    el.value = state[f];
    el.dataset.answerKey = keyFor(f);
    el.addEventListener("input", () => {
      state[f] = el.value;
      onChange(f, el.value);
      update();
    });
    label.append(cap, el);
    form.appendChild(label);
  });
  right.appendChild(form);

  grid.append(left, right);

  function update() {
    pHead.textContent = state.headline || p.headline.placeholder;
    pHead.classList.toggle("exo-poster__ghost", !state.headline);
    pSub.textContent = state.subhead || p.subhead.placeholder;
    pSub.classList.toggle("exo-poster__ghost", !state.subhead);
    ["tip1", "tip2", "tip3"].forEach((f, i) => {
      tipEls[i].textContent = state[f] || p[f].placeholder;
      tipEls[i].classList.toggle("exo-poster__ghost", !state[f]);
    });
    pEmg.textContent = state.emergency || p.emergency.placeholder;
    pEmg.classList.toggle("exo-poster__ghost", !state.emergency);
  }
  update();

  return wrap;
}

/* ================= Comic strip (storyboard) =====================
 * A creative mini-project: the learner turns a story into a 3–4 panel
 * comic. Each panel has an art slot (optional AI-generated frame the
 * user adds later — placeholder until then), a caption/narration box
 * and a speech-bubble line that appears live on the panel. Product
 * task; every text field feeds the PDF.
 * ============================================================ */

export function createComicStrip({ panels, base, values, keyFor, onChange }) {
  const wrap = document.createElement("div");
  wrap.className = "exo exo-comic";
  const grid = document.createElement("div");
  grid.className = "exo-comic__grid";
  wrap.appendChild(grid);

  panels.forEach((panel, i) => {
    const cell = document.createElement("article");
    cell.className = "exo-comic__panel";

    const frame = document.createElement("div");
    frame.className = "exo-comic__frame";

    const bubble = document.createElement("div");
    bubble.className = "exo-comic__bubble";

    if (base && panel.img) {
      const img = document.createElement("img");
      img.className = "exo-comic__art";
      img.src = `${base}/${panel.img}`;
      img.alt = "";
      img.loading = "lazy";
      img.addEventListener("error", () => {
        img.remove();
        frame.classList.add("exo-comic__frame--empty");
      });
      frame.appendChild(img);
    } else {
      frame.classList.add("exo-comic__frame--empty");
    }

    const numBadge = document.createElement("span");
    numBadge.className = "exo-comic__num";
    numBadge.textContent = String(panel.n ?? i + 1);

    frame.append(numBadge, bubble);

    const prompt = document.createElement("p");
    prompt.className = "exo-comic__prompt";
    prompt.textContent = panel.prompt ?? "";

    const bubbleInput = document.createElement("input");
    bubbleInput.type = "text";
    bubbleInput.className = "exo-comic__bubble-input";
    bubbleInput.placeholder = panel.bubblePlaceholder ?? "💬 Speech bubble…";
    bubbleInput.value = values?.[`p${i}-bubble`] ?? "";
    bubbleInput.dataset.answerKey = keyFor(`p${i}-bubble`);

    const cap = document.createElement("textarea");
    cap.className = "exo-comic__cap";
    cap.rows = 2;
    cap.placeholder = panel.capPlaceholder ?? "Caption / narration…";
    cap.value = values?.[`p${i}-cap`] ?? "";
    cap.dataset.answerKey = keyFor(`p${i}-cap`);

    const paintBubble = () => {
      bubble.textContent = bubbleInput.value;
      bubble.classList.toggle("exo-comic__bubble--on", bubbleInput.value.trim().length > 0);
    };
    bubbleInput.addEventListener("input", () => {
      onChange(`p${i}-bubble`, bubbleInput.value);
      paintBubble();
    });
    cap.addEventListener("input", () => onChange(`p${i}-cap`, cap.value));
    paintBubble();

    cell.append(frame, prompt, bubbleInput, cap);
    grid.appendChild(cell);
  });

  return wrap;
}

/* ================= Bilingual mediation card =====================
 * A creative mediation project: for each hazard the learner writes the
 * warning in English and its explanation in German, side by side, and
 * it renders as a hand-made safety card. Product task; every field
 * feeds the PDF.
 * ============================================================ */

export function createBilingualCard({ rows, values, keyFor, onChange }) {
  const wrap = document.createElement("div");
  wrap.className = "exo exo-bicard";

  const card = document.createElement("article");
  card.className = "exo-bicard__card";
  wrap.appendChild(card);

  const head = document.createElement("div");
  head.className = "exo-bicard__head";
  head.innerHTML =
    '<span class="exo-bicard__col-en">English — warning</span><span class="exo-bicard__col-de">Deutsch — Erklärung</span>';
  card.appendChild(head);

  rows.forEach((row, i) => {
    const rowEl = document.createElement("div");
    rowEl.className = "exo-bicard__row";

    const hazard = document.createElement("div");
    hazard.className = "exo-bicard__hazard";
    hazard.innerHTML = `<span class="exo-bicard__icon">${row.icon ?? "⚠️"}</span><span>${row.hazard}</span>`;

    const en = document.createElement("textarea");
    en.className = "exo-bicard__en";
    en.rows = 2;
    en.placeholder = row.en ?? "Stay away from …";
    en.value = values?.[`r${i}-en`] ?? "";
    en.dataset.answerKey = keyFor(`r${i}-en`);
    en.addEventListener("input", () => onChange(`r${i}-en`, en.value));

    const de = document.createElement("textarea");
    de.className = "exo-bicard__de";
    de.rows = 2;
    de.placeholder = row.de ?? "Halte dich fern von …";
    de.value = values?.[`r${i}-de`] ?? "";
    de.dataset.answerKey = keyFor(`r${i}-de`);
    de.addEventListener("input", () => onChange(`r${i}-de`, de.value));

    rowEl.append(hazard, en, de);
    card.appendChild(rowEl);
  });

  return wrap;
}

/* ================= Sign maker (camp rules) ======================
 * A creative grammar project: the learner writes a set of campsite
 * rules — each must use a modal — and every line renders live as a
 * notice-board sign. Optional AI-generated sign art per board (added
 * later). Product task; every field feeds the PDF.
 * ============================================================ */

export function createSignMaker({ signs, base, values, keyFor, onChange }) {
  const wrap = document.createElement("div");
  wrap.className = "exo exo-signs";
  const gallery = document.createElement("div");
  gallery.className = "exo-signs__gallery";
  wrap.appendChild(gallery);

  signs.forEach((sign, i) => {
    const cell = document.createElement("div");
    cell.className = "exo-signs__cell";

    const board = document.createElement("div");
    board.className = "exo-signs__board";
    if (base && sign.img) {
      board.style.backgroundImage = `url("${base}/${sign.img}")`;
      board.classList.add("exo-signs__board--art");
    }
    const boardText = document.createElement("span");
    boardText.className = "exo-signs__board-text";
    board.appendChild(boardText);

    const hint = document.createElement("label");
    hint.className = "exo-signs__hint";
    hint.textContent = sign.hint ?? `Rule ${i + 1}`;

    const input = document.createElement("input");
    input.type = "text";
    input.className = "exo-signs__input";
    input.placeholder = sign.placeholder ?? "You must …";
    input.value = values?.[`s${i}`] ?? "";
    input.dataset.answerKey = keyFor(`s${i}`);

    const paint = () => {
      boardText.textContent = input.value || sign.placeholder || "You must …";
      boardText.classList.toggle("exo-signs__board-text--ghost", !input.value);
    };
    input.addEventListener("input", () => {
      onChange(`s${i}`, input.value);
      paint();
    });
    paint();

    hint.appendChild(input);
    cell.append(board, hint);
    gallery.appendChild(cell);
  });

  return wrap;
}

/* ================= Bilingual awareness poster ===================
 * A mediation mini-project: the learner turns one danger (sun & heat)
 * into a public-information poster written in BOTH languages. Every line
 * has an English version and a German one, and the whole thing renders
 * live as a real awareness poster. Product task; every field feeds the
 * PDF. Field keys: head-en/head-de, tip{i}-en/tip{i}-de, foot-en/foot-de.
 * ============================================================ */

export function createBilingualPoster({
  icon = "☀️",
  headline = {},
  tips = [],
  footer = {},
  values,
  keyFor,
  onChange,
}) {
  const state = {};
  const get = (k) => values?.[k] ?? "";

  const wrap = document.createElement("div");
  wrap.className = "exo exo-biposter";
  const grid = document.createElement("div");
  grid.className = "exo-biposter__grid";
  wrap.appendChild(grid);

  // LEFT: live poster preview
  const left = document.createElement("div");
  left.className = "exo-biposter__left";
  const cap = document.createElement("div");
  cap.className = "exo-biposter__cap";
  cap.textContent = "Live poster";
  const poster = document.createElement("article");
  poster.className = "exo-biposter__poster";

  const sun = document.createElement("div");
  sun.className = "exo-biposter__sun";
  sun.textContent = icon;

  const headEn = document.createElement("h4");
  headEn.className = "exo-biposter__head-en";
  const headDe = document.createElement("p");
  headDe.className = "exo-biposter__head-de";

  const list = document.createElement("ul");
  list.className = "exo-biposter__tips";
  const tipEls = tips.map(() => {
    const li = document.createElement("li");
    li.className = "exo-biposter__tip";
    const en = document.createElement("span");
    en.className = "exo-biposter__tip-en";
    const de = document.createElement("span");
    de.className = "exo-biposter__tip-de";
    li.append(en, de);
    list.appendChild(li);
    return { en, de };
  });

  const foot = document.createElement("div");
  foot.className = "exo-biposter__foot";
  const footEn = document.createElement("span");
  footEn.className = "exo-biposter__foot-en";
  const footDe = document.createElement("span");
  footDe.className = "exo-biposter__foot-de";
  foot.append(footEn, footDe);

  poster.append(sun, headEn, headDe, list, foot);
  left.append(cap, poster);

  // RIGHT: form
  const right = document.createElement("div");
  right.className = "exo-biposter__right";
  const form = document.createElement("div");
  form.className = "exo-biposter__form";
  right.appendChild(form);

  const addField = (key, langLabel, placeholder) => {
    const label = document.createElement("label");
    label.className = "exo-biposter__field";
    const span = document.createElement("span");
    span.className = "exo-biposter__flabel";
    span.textContent = langLabel;
    const el = document.createElement("input");
    el.type = "text";
    el.className = `exo-biposter__input exo-biposter__input--${key.endsWith("-de") ? "de" : "en"}`;
    el.placeholder = placeholder ?? "";
    el.value = get(key);
    el.dataset.answerKey = keyFor(key);
    state[key] = el.value;
    el.addEventListener("input", () => {
      state[key] = el.value;
      onChange(key, el.value);
      update();
    });
    label.append(span, el);
    return label;
  };

  const addRow = (title, enField, deField, enPh, dePh) => {
    const row = document.createElement("div");
    row.className = "exo-biposter__inrow";
    const rl = document.createElement("div");
    rl.className = "exo-biposter__rowlabel";
    rl.textContent = title;
    row.append(rl, addField(enField, "English", enPh), addField(deField, "Deutsch", dePh));
    form.appendChild(row);
  };

  addRow("Headline", "head-en", "head-de", headline.en, headline.de);
  tips.forEach((t, i) => addRow(`Tip ${i + 1}`, `tip${i}-en`, `tip${i}-de`, t.en, t.de));
  addRow("In an emergency", "foot-en", "foot-de", footer.en, footer.de);

  grid.append(left, right);

  const paint = (el, val, ph) => {
    el.textContent = val || ph || "";
    el.classList.toggle("exo-biposter__ghost", !val);
  };
  function update() {
    paint(headEn, state["head-en"], headline.en);
    paint(headDe, state["head-de"], headline.de);
    tips.forEach((t, i) => {
      paint(tipEls[i].en, state[`tip${i}-en`], t.en);
      paint(tipEls[i].de, state[`tip${i}-de`], t.de);
    });
    paint(footEn, state["foot-en"], footer.en);
    paint(footDe, state["foot-de"], footer.de);
  }
  update();

  return wrap;
}

/* ================= Comic speech bubbles =========================
 * A creative reading mini-project: the learner reads a wordless six-panel
 * comic (hand-painted RFDS rescue) and writes the dialogue. Each panel has
 * one or two blank speech bubbles already drawn into the artwork; the
 * learner types in a text field below the panel and the words appear live
 * inside the matching bubble. Product task; every field feeds the PDF.
 * Bubble coords (x, y = centre; w, h = size) are percentages of the panel.
 * Field keys: p{i}-b{j}.
 * ============================================================ */

const COMIC_WORD_MAX = 10;
const comicWords = (s) => s.trim().split(/\s+/).filter(Boolean);

export function createComicSpeech({ panels, base, values, keyFor, onChange }) {
  const wrap = document.createElement("div");
  wrap.className = "exo exo-comicx";
  const grid = document.createElement("div");
  grid.className = "exo-comicx__grid";
  wrap.appendChild(grid);

  panels.forEach((panel, i) => {
    const cell = document.createElement("article");
    cell.className = "exo-comicx__cell";

    const frame = document.createElement("div");
    frame.className = "exo-comicx__frame";
    if (base && panel.img) {
      const img = document.createElement("img");
      img.className = "exo-comicx__art";
      img.src = `${base}/${panel.img}`;
      img.alt = "";
      img.loading = "lazy";
      img.addEventListener("error", () => {
        img.remove();
        frame.classList.add("exo-comicx__frame--empty");
      });
      frame.appendChild(img);
    } else {
      frame.classList.add("exo-comicx__frame--empty");
    }

    const inputs = document.createElement("div");
    inputs.className = "exo-comicx__inputs";

    const frameFits = []; // re-fit every bubble's text when the panel resizes

    (panel.bubbles ?? []).forEach((b, j) => {
      const key = `p${i}-b${j}`;

      // Overlay that sits on the drawn bubble in the artwork (no visible
      // marker of its own — it's just where the learner's words appear).
      const ov = document.createElement("div");
      ov.className = "exo-comicx__bubble";
      ov.style.left = `${b.x}%`;
      ov.style.top = `${b.y}%`;
      ov.style.width = `${b.w}%`;
      ov.style.height = `${b.h}%`;
      const txt = document.createElement("span");
      txt.className = "exo-comicx__bubble-text";
      ov.appendChild(txt);
      frame.appendChild(ov);

      // Shrink the words until they fit inside the bubble box (both ways).
      const fit = () => {
        if (!ov.clientHeight || !txt.textContent) return;
        let size = 16;
        txt.style.fontSize = size + "px";
        while (
          (txt.scrollHeight > ov.clientHeight || txt.scrollWidth > ov.clientWidth) &&
          size > 6
        ) {
          size -= 0.5;
          txt.style.fontSize = size + "px";
        }
      };
      frameFits.push(fit);

      // Text field below the panel — one clearly-labelled row per bubble.
      const field = document.createElement("div");
      field.className = "exo-comicx__field";

      const head = document.createElement("div");
      head.className = "exo-comicx__fhead";
      const numTag = document.createElement("span");
      numTag.className = "exo-comicx__badge2";
      numTag.textContent = String(j + 1);
      const label = document.createElement("label");
      label.className = "exo-comicx__flabel";
      label.textContent = b.speaker ? `${b.speaker} says` : `Speech bubble ${j + 1}`;
      const count = document.createElement("span");
      count.className = "exo-comicx__count";
      head.append(numTag, label, count);

      const input = document.createElement("input");
      input.type = "text";
      input.className = "exo-comicx__input";
      input.maxLength = 90;
      input.value = values?.[key] ?? "";
      input.dataset.answerKey = keyFor(key);
      label.setAttribute("for", input.id = `${keyFor(key)}-in`);

      const setCount = () => {
        const n = comicWords(input.value).length;
        count.textContent = `${n} / ${COMIC_WORD_MAX} words`;
        count.classList.toggle("exo-comicx__count--full", n >= COMIC_WORD_MAX);
      };
      const paint = () => {
        txt.textContent = input.value;
        ov.classList.toggle("exo-comicx__bubble--on", input.value.trim().length > 0);
        fit();
      };
      input.addEventListener("input", () => {
        // Hard limit: never allow more than COMIC_WORD_MAX words.
        const w = comicWords(input.value);
        if (w.length > COMIC_WORD_MAX) {
          input.value = w.slice(0, COMIC_WORD_MAX).join(" ");
        }
        setCount();
        onChange(key, input.value);
        paint();
      });
      setCount();
      paint();

      field.append(head, input);
      inputs.appendChild(field);
    });

    // The panel's real size only settles once the artwork has loaded and on
    // every responsive resize — re-fit the bubble text each time.
    if (typeof ResizeObserver === "function") {
      new ResizeObserver(() => frameFits.forEach((f) => f())).observe(frame);
    }

    cell.append(frame, inputs);
    grid.appendChild(cell);
  });

  return wrap;
}

/* ================= Story Machine (Mad-Libs) =====================
 * A play toy, not a writing task: the learner fills a handful of
 * single-word blanks (each one cueing a word type or tense) and a
 * silly story writes itself live above the inputs, with their words
 * dropped in and highlighted. No right/wrong — it just has to be fun.
 * Every blank is saved and goes to the PDF. Used for a Step-4 star.
 * ============================================================ */

/**
 * Supply EITHER `template` (one plain story panel) or `scenes` (an
 * illustrated strip — each scene is one painted background with its
 * slice of the story laid over it). A scene whose art is missing still
 * renders: the artwork is a background layer, so it just stays dark.
 *
 * @param {{
 *   template?: Array<string | { blank: string }>,
 *   scenes?: Array<{ img?: string, alt?: string, template: Array<string | { blank: string }> }>,
 *   blanks: Array<{ key: string, label: string, placeholder?: string, ing?: boolean }>,
 *   values: Record<string,string>,
 *   keyFor: (key: string) => string,
 *   onChange: (key: string, value: string) => void,
 * }} opts
 */
export function createStoryMaker({ template, scenes, blanks, values, keyFor, onChange }) {
  const wrap = document.createElement("div");
  wrap.className = "exo exo-story";

  const state = {};
  blanks.forEach((b) => (state[b.key] = values?.[b.key] ?? ""));
  const label = Object.fromEntries(blanks.map((b) => [b.key, b.label]));

  // Each entry is a paragraph plus the slice of story it renders.
  const parts = [];

  if (scenes?.length) {
    const strip = document.createElement("div");
    strip.className = "exo-story__scenes";
    scenes.forEach((scene) => {
      const fig = document.createElement("figure");
      fig.className = "exo-story__scene";
      // Absolute URL on purpose: a relative url() inside a custom property
      // resolves against the stylesheet that reads it (css/components/), not
      // the document — which would 404. document.baseURI keeps this right
      // when the site is hosted under a subpath (e.g. GitHub Pages).
      if (scene.img) {
        fig.style.setProperty("--img", `url("${new URL(scene.img, document.baseURI).href}")`);
      }
      if (scene.alt) fig.setAttribute("aria-label", scene.alt);
      const p = document.createElement("p");
      p.className = "exo-story__out exo-story__out--scene";
      fig.appendChild(p);
      strip.appendChild(fig);
      parts.push({ el: p, template: scene.template });
    });
    wrap.appendChild(strip);
  } else {
    const p = document.createElement("p");
    p.className = "exo-story__out";
    wrap.appendChild(p);
    parts.push({ el: p, template: template ?? [] });
  }

  // --- Live story: re-rendered on every keystroke ---
  const paintStory = () => {
    for (const part of parts) {
      part.el.textContent = "";
      for (const seg of part.template) {
        if (typeof seg === "string") {
          part.el.appendChild(document.createTextNode(seg));
        } else {
          const v = state[seg.blank]?.trim();
          const slot = document.createElement("span");
          slot.className = v ? "exo-story__word" : "exo-story__gap";
          slot.textContent = v || label[seg.blank] || "…";
          part.el.appendChild(slot);
        }
      }
    }
  };

  // --- Input grid ---
  const grid = document.createElement("div");
  grid.className = "exo-story__grid";

  blanks.forEach((b, i) => {
    const field = document.createElement("label");
    field.className = "exo-story__field";

    const cap = document.createElement("span");
    cap.className = "exo-story__cap";
    cap.innerHTML = `<span class="exo-story__n">${i + 1}</span>${b.label}`;

    const input = document.createElement("input");
    input.type = "text";
    input.className = "exo-story__input";
    input.placeholder = b.placeholder ?? "";
    input.autocomplete = "off";
    input.value = state[b.key];
    input.dataset.answerKey = keyFor(b.key);

    // Gentle live nudge for the "+ -ing" blank — never blocks, just hints.
    const nudge = document.createElement("span");
    nudge.className = "exo-story__nudge";
    const paintNudge = () => {
      if (!b.ing) return;
      const v = input.value.trim();
      const ok = /ing$/i.test(v);
      nudge.textContent = !v ? "" : ok ? "✓" : "+ -ing!";
      nudge.dataset.ok = String(ok);
    };

    input.addEventListener("input", () => {
      state[b.key] = input.value;
      onChange(b.key, input.value);
      paintStory();
      paintNudge();
    });

    field.append(cap, input, nudge);
    grid.appendChild(field);
    paintNudge();
  });

  const head = document.createElement("div");
  head.className = "exo-story__head";
  head.innerHTML =
    '<span class="exo-story__badge">📮 Breaking news from New York</span>';

  // The story panel(s) were appended while building; the badge leads and
  // the input grid closes the card.
  wrap.prepend(head);
  wrap.appendChild(grid);
  paintStory();
  return wrap;
}

/* ============================================================
 * Comment Lab — "get your comment pinned" (Writing Step-4 star)
 *
 * A live blog comment section. The learner reads Alex's post and the
 * existing comments (which model a near-miss and a one-word failure,
 * each already answered by Alex), then writes their own comment. Five
 * gems light up as the five building blocks appear in their text; a
 * netiquette bot blocks shouting and insults. On Post, the comment
 * joins the thread, the likes count up, and Alex replies — nudging at
 * the first missing block, or pinning the comment to the top when all
 * five gems glow. No right/wrong marks: the feedback IS the fiction.
 * ============================================================ */

/** The five building blocks, detected live in the learner's text. */
const CLAB_GEMS = [
  {
    key: "react",
    icon: "👋",
    label: "React",
    tip: "Say hi and thanks",
    test: (t) => /\b(hi|hello|hey)\b/i.test(t) || /\bthanks?\b|\bthank you\b/i.test(t) || /enjoyed (reading )?your|made me think/i.test(t),
  },
  {
    key: "refer",
    icon: "🔎",
    label: "Refer",
    tip: "Name a detail from the post",
    test: (t) => /\b(part|bit) about\b/i.test(t) || /\byou (wrote|said)\b/i.test(t) || /\bwrote about\b/i.test(t) || /\bliked the\b/i.test(t) || /surprised me/i.test(t),
  },
  {
    key: "opinion",
    icon: "💡",
    label: "Opinion + because",
    tip: "What you think — with a reason",
    test: (t) => (/\bi think\b/i.test(t) || /\bin my opinion\b/i.test(t) || /\bi believe\b/i.test(t) || /\bagree\b/i.test(t)) && /\bbecause\b/i.test(t),
  },
  {
    key: "answer",
    icon: "🗽",
    label: "Answer",
    tip: "Could YOU live there?",
    test: (t) => /\b(could|would)(n't| not)?\b[\s\S]{0,40}?\blive\b/i.test(t),
  },
  {
    key: "close",
    icon: "🤝",
    label: "Close",
    tip: "A friendly ending",
    test: (t) => /greetings from/i.test(t) || /keep (writing|posting|blogging)/i.test(t) || /can'?t wait|looking forward/i.test(t) || /next post/i.test(t) || /\bbye\b|see you/i.test(t),
  },
];

/** Alex's reply when a block is missing — nudges the FIRST missing one. */
const CLAB_NUDGES = {
  react: "Thanks for the comment! It starts a bit suddenly — a friendly “Hi” and a little thanks work wonders. 😉",
  refer: "Thanks! But which part of my post are you talking about? Try “I liked the part about …”.",
  opinion: "Interesting! But WHY do you think that? An opinion without a because convinces nobody. 😄",
  answer: "Nice comment — but you didn't answer my question: could YOU live in New York?",
  close: "Good points! But your comment just… stops. How about a friendly ending — greetings from your city?",
};

/** Netiquette bot: insults and shouting never reach the thread. */
function clabGuard(text) {
  if (/\b(stupid|idiot|dumb|pointless|sucks?|shut up|loser|trash|nobody wants)\b/i.test(text) || /\b(ur|u r) (so )?wrong\b/i.test(text)) {
    return "🤖 Netiquette bot: that sounds like an insult. Criticise ideas, never the person — or the filter hides your comment.";
  }
  // A 4+-letter ALL-CAPS word reads as shouting (YORK etc. get a pass).
  const caps = text.match(/\b[A-Z]{4,}\b/g) ?? [];
  if (caps.some((w) => !["YORK", "YOUR"].includes(w))) {
    return "🤖 Netiquette bot: CAPITAL LETTERS look like shouting. Calm letters, please — or the filter hides your comment.";
  }
  return "";
}

/** One rendered comment row (avatar initial, meta, text, likes chip). */
function clabComment({ user, when, likes, text, author, badge }) {
  const row = document.createElement("article");
  row.className = "exo-clab__comment";
  const av = document.createElement("span");
  av.className = "exo-clab__avatar";
  if (author) av.classList.add("exo-clab__avatar--alex");
  av.textContent = (user[0] ?? "?").toUpperCase();
  const bodyEl = document.createElement("div");
  bodyEl.className = "exo-clab__cbody";
  const meta = document.createElement("div");
  meta.className = "exo-clab__meta";
  if (badge) {
    const b = document.createElement("span");
    b.className = "exo-clab__cbadge";
    b.textContent = badge;
    meta.appendChild(b);
  }
  const name = document.createElement("span");
  name.className = "exo-clab__user";
  name.textContent = user;
  meta.appendChild(name);
  if (author) {
    const badge = document.createElement("span");
    badge.className = "exo-clab__author";
    badge.textContent = "✔ Author";
    meta.appendChild(badge);
  }
  const time = document.createElement("span");
  time.className = "exo-clab__when";
  time.textContent = when;
  meta.appendChild(time);
  const body = document.createElement("p");
  body.className = "exo-clab__ctext";
  body.textContent = text;
  const heart = document.createElement("span");
  heart.className = "exo-clab__likes";
  heart.innerHTML = `♥ <b>${likes}</b>`;
  bodyEl.append(meta, body, heart);
  row.append(av, bodyEl);
  return { row, bodyEl, heart };
}

/** Alex's indented reply under a comment (with a short typing pause). */
function clabReply(text, { delay = 0 } = {}) {
  const reply = document.createElement("div");
  reply.className = "exo-clab__reply";
  const paint = () => {
    const { row } = clabComment({ user: "Alex", when: "just now", likes: 0, text, author: true });
    row.querySelector(".exo-clab__likes").remove();
    reply.appendChild(row);
    reply.classList.add("exo-clab__reply--in");
  };
  if (delay) {
    reply.classList.add("exo-clab__reply--typing");
    reply.innerHTML = '<span class="exo-clab__dots"><i></i><i></i><i></i></span>';
    setTimeout(() => {
      reply.innerHTML = "";
      reply.classList.remove("exo-clab__reply--typing");
      paint();
    }, delay);
  } else {
    paint();
  }
  return reply;
}

/**
 * @param {{
 *   post: { blog: string, title: string, meta: string, text: string },
 *   comments: Array<{ user: string, when: string, likes: number, text: string, reply?: string }>,
 *   values: { user?: string, text?: string },
 *   keyFor: (field: string) => string,
 *   onChange: (field: string, value: string) => void,
 * }} opts
 */
export function createCommentLab({ post, comments, values, keyFor, onChange }) {
  const wrap = document.createElement("div");
  wrap.className = "exo exo-clab";

  // --- The post being commented on ---
  const postEl = document.createElement("article");
  postEl.className = "exo-clab__post";
  postEl.innerHTML =
    `<span class="exo-clab__blog">${post.blog}</span>` +
    `<h4 class="exo-clab__ptitle"></h4><span class="exo-clab__pmeta"></span><p class="exo-clab__ptext"></p>`;
  postEl.querySelector(".exo-clab__ptitle").textContent = post.title;
  postEl.querySelector(".exo-clab__pmeta").textContent = post.meta;
  postEl.querySelector(".exo-clab__ptext").textContent = post.text;
  wrap.appendChild(postEl);

  // --- Thread: pinned placeholder + the model comments ---
  const thread = document.createElement("div");
  thread.className = "exo-clab__thread";
  const pinSlot = document.createElement("div");
  pinSlot.className = "exo-clab__pinslot";
  pinSlot.textContent = "📌 No pinned comment yet — Alex pins the best one. Yours?";
  thread.appendChild(pinSlot);
  for (const c of comments) {
    const { row, bodyEl } = clabComment(c);
    if (c.reply) bodyEl.appendChild(clabReply(c.reply));
    thread.appendChild(row);
  }
  wrap.appendChild(thread);

  // --- Composer ---
  const composer = document.createElement("div");
  composer.className = "exo-clab__composer";

  const userRow = document.createElement("label");
  userRow.className = "exo-clab__userrow";
  const at = document.createElement("span");
  at.className = "exo-clab__at";
  at.textContent = "@";
  const userInput = document.createElement("input");
  userInput.type = "text";
  userInput.className = "exo-clab__userinput";
  userInput.autocomplete = "off";
  userInput.maxLength = 24;
  userInput.dataset.answerKey = keyFor("user");
  userInput.value = values?.user ?? "";
  userInput.setAttribute("aria-label", "Your username");
  const userCap = document.createElement("span");
  userCap.className = "exo-clab__usercap";
  userCap.textContent = "your username";
  userRow.append(at, userInput, userCap);

  const area = document.createElement("textarea");
  area.className = "exo-clab__area";
  area.rows = 6;
  area.dataset.answerKey = keyFor("text");
  area.value = values?.text ?? "";
  area.setAttribute("aria-label", "Your comment");

  // Five gems, lighting up live as the blocks appear.
  const gemRow = document.createElement("div");
  gemRow.className = "exo-clab__gems";
  const gems = CLAB_GEMS.map((g) => {
    const gem = document.createElement("span");
    gem.className = "exo-clab__gem";
    gem.innerHTML = `<span class="exo-clab__gem-ico">${g.icon}</span><span class="exo-clab__gem-txt">${g.label}</span>`;
    gem.title = g.tip;
    gemRow.appendChild(gem);
    return { el: gem, def: g };
  });

  const guardEl = document.createElement("p");
  guardEl.className = "exo-clab__guard";

  const actions = document.createElement("div");
  actions.className = "exo-clab__actions";
  const preview = document.createElement("span");
  preview.className = "exo-clab__preview";
  const postBtn = document.createElement("button");
  postBtn.type = "button";
  postBtn.className = "exo-clab__postbtn";
  postBtn.textContent = "Post comment";
  actions.append(preview, postBtn);

  composer.append(userRow, area, gemRow, guardEl, actions);
  wrap.appendChild(composer);

  const litCount = () => gems.filter((g) => g.el.classList.contains("exo-clab__gem--on")).length;

  const paint = () => {
    const t = area.value;
    for (const g of gems) {
      const on = t.trim() && g.def.test(t);
      const was = g.el.classList.contains("exo-clab__gem--on");
      g.el.classList.toggle("exo-clab__gem--on", !!on);
      if (on && !was) {
        g.el.classList.remove("exo-clab__gem--pop");
        void g.el.offsetWidth; // restart the pop animation
        g.el.classList.add("exo-clab__gem--pop");
      }
    }
    const guard = clabGuard(t);
    guardEl.textContent = guard;
    guardEl.classList.toggle("exo-clab__guard--on", !!guard);
    postBtn.disabled = !!guard || !t.trim();
    const n = litCount();
    preview.innerHTML = `♥ <b>${n * 6}</b> · ${n} / 5 blocks`;
  };

  userInput.addEventListener("input", () => {
    userInput.classList.remove("exo-clab__userinput--missing");
    onChange("user", userInput.value);
  });
  area.addEventListener("input", () => {
    onChange("text", area.value);
    paint();
  });

  // --- Post: the comment joins the thread and Alex answers ---
  let posted = null;
  postBtn.addEventListener("click", () => {
    const user = userInput.value.trim();
    if (!user) {
      userInput.classList.add("exo-clab__userinput--missing");
      userInput.focus();
      return;
    }
    const lit = litCount();
    const perfect = lit === CLAB_GEMS.length;
    const finalLikes = perfect ? lit * 6 + 17 : lit * 6;

    const { row, bodyEl, heart } = clabComment({
      user, when: "just now", likes: 0, text: area.value.trim(),
    });
    row.classList.add("exo-clab__comment--mine");
    if (perfect) {
      row.classList.add("exo-clab__comment--pinned");
      const pin = document.createElement("span");
      pin.className = "exo-clab__pin";
      pin.textContent = "📌 Pinned by Alex";
      row.prepend(pin);
      pinSlot.replaceWith(row);
    } else {
      thread.appendChild(row);
    }

    // Likes count up one by one — small, but very satisfying.
    let shown = 0;
    const tick = setInterval(() => {
      shown += 1;
      heart.innerHTML = `♥ <b>${shown}</b>`;
      if (shown >= finalLikes) clearInterval(tick);
    }, perfect ? 55 : 90);

    const missing = gems.find((g) => !g.el.classList.contains("exo-clab__gem--on"));
    const replyText = perfect
      ? `Wow, ${user} — this is exactly how a perfect comment looks: friendly, specific, with reasons and a real answer to my question. Pinned to the top! 📌`
      : CLAB_NUDGES[missing.def.key];
    bodyEl.appendChild(clabReply(replyText, { delay: 1400 }));

    // Swap the composer for an "edit" bar so the thread takes the stage.
    composer.hidden = true;
    posted = row;
    editBar.hidden = false;
    row.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  const editBar = document.createElement("div");
  editBar.className = "exo-clab__editbar";
  editBar.hidden = true;
  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.className = "exo-clab__editbtn";
  editBtn.textContent = "✏️ Edit my comment";
  editBtn.addEventListener("click", () => {
    if (posted) {
      if (posted.classList.contains("exo-clab__comment--pinned")) {
        posted.replaceWith(pinSlot);
      } else {
        posted.remove();
      }
      posted = null;
    }
    editBar.hidden = true;
    composer.hidden = false;
    area.focus();
  });
  editBar.appendChild(editBtn);
  wrap.appendChild(editBar);

  paint();
  return wrap;
}

/* ============================================================
 * Dispatch Game — "Rush Hour" (Reading Step-4 star)
 *
 * Reading as gameplay: the radio prints a dispatch note, the learner
 * reads it carefully and answers 2 quick detail questions to complete
 * the delivery. The bike rider then pedals to the next pin on a painted
 * night map of Manhattan, dollars and kilometres add up, and the day
 * ends with a report card and a rank. Wrong taps are never punished
 * beyond the rank — the game is a reason to read closely, not a test.
 * ============================================================ */

/**
 * @param {{
 *   board: { img?: string, alt?: string },
 *   rider?: { img?: string, alt?: string },
 *   start: { x: number, y: number },
 *   stops: Array<{
 *     pin: { x: number, y: number },
 *     time: string,
 *     note: string,
 *     questions: Array<{ q: string, options: string[], correct: number }>,
 *     pay: number,
 *     km: number,
 *   }>,
 *   onResult: (summary: string) => void,
 * }} opts
 */
export function createDispatchGame({ board, rider: riderArt, start, stops, onResult }) {
  const wrap = document.createElement("div");
  wrap.className = "exo exo-dg";

  // --- The city board: painted map, pins, rider ---
  const map = document.createElement("div");
  map.className = "exo-dg__board";
  if (board?.img) {
    // Absolute URL on purpose — a relative url() in a custom property
    // resolves against the stylesheet, not the document (see StoryMaker).
    map.style.setProperty("--img", `url("${new URL(board.img, document.baseURI).href}")`);
  }
  if (board?.alt) map.setAttribute("aria-label", board.alt);

  const depot = document.createElement("span");
  depot.className = "exo-dg__pin exo-dg__pin--depot";
  depot.style.left = `${start.x}%`;
  depot.style.top = `${start.y}%`;
  depot.textContent = "🏠";
  map.appendChild(depot);

  const pins = stops.map((s, i) => {
    const pin = document.createElement("span");
    pin.className = "exo-dg__pin";
    pin.style.left = `${s.pin.x}%`;
    pin.style.top = `${s.pin.y}%`;
    pin.textContent = String(i + 1);
    map.appendChild(pin);
    return pin;
  });

  const rider = document.createElement("span");
  rider.className = "exo-dg__rider";
  rider.style.left = `${start.x}%`;
  rider.style.top = `${start.y}%`;
  if (riderArt?.img) {
    const img = document.createElement("img");
    img.className = "exo-dg__rider-img";
    img.alt = riderArt.alt ?? "The bike messenger";
    img.src = riderArt.img;
    // No artwork yet (or a broken path) → fall back to the emoji rider.
    img.addEventListener("error", () => {
      img.remove();
      rider.textContent = "🚴";
    });
    rider.appendChild(img);
  } else {
    rider.textContent = "🚴";
  }
  map.appendChild(rider);

  // --- HUD: deliveries · dollars · kilometres ---
  const hud = document.createElement("div");
  hud.className = "exo-dg__hud";
  const hudBox = (icon) => {
    const b = document.createElement("span");
    b.className = "exo-dg__stat";
    b.innerHTML = `${icon} <b>0</b>`;
    hud.appendChild(b);
    return b.querySelector("b");
  };
  const elDone = hudBox("📦");
  const elCash = hudBox("💵 $");
  const elKm = hudBox("🛞");
  hud.querySelectorAll(".exo-dg__stat")[2].appendChild(document.createTextNode(" km"));

  // --- Dispatch panel: radio chrome + note + questions ---
  const panel = document.createElement("div");
  panel.className = "exo-dg__panel";

  const state = { i: 0, cash: 0, km: 0, wrong: 0 };

  const showStop = () => {
    const s = stops[state.i];
    pins.forEach((p, k) => p.classList.toggle("exo-dg__pin--next", k === state.i));
    panel.innerHTML = "";
    const head = document.createElement("div");
    head.className = "exo-dg__radio";
    head.innerHTML = `<span class="exo-dg__radio-dot"></span>📻 DISPATCH ${state.i + 1} / ${stops.length} · ${s.time}`;
    const note = document.createElement("p");
    note.className = "exo-dg__note";
    note.textContent = s.note;
    panel.append(head, note);

    let solved = 0;
    s.questions.forEach((question) => {
      const qEl = document.createElement("div");
      qEl.className = "exo-dg__q";
      const prompt = document.createElement("p");
      prompt.className = "exo-dg__q-prompt";
      prompt.textContent = question.q;
      qEl.appendChild(prompt);
      const opts = document.createElement("div");
      opts.className = "exo-dg__opts";
      let locked = false;
      // Shuffle so the right answer never settles into one position.
      const order = shuffledCopy(
        question.options.map((label, oi) => ({ label, oi })),
      );
      order.forEach(({ label, oi }) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "exo-dg__opt";
        btn.textContent = label;
        btn.addEventListener("click", () => {
          if (locked || btn.disabled) return;
          if (oi === question.correct) {
            locked = true;
            btn.classList.add("exo-dg__opt--right");
            opts.querySelectorAll("button").forEach((b) => (b.disabled = true));
            solved += 1;
            if (solved === s.questions.length) deliver();
          } else {
            state.wrong += 1;
            btn.classList.add("exo-dg__opt--wrong");
            btn.disabled = true;
          }
        });
        opts.appendChild(btn);
      });
      qEl.appendChild(opts);
      panel.appendChild(qEl);
    });
  };

  const deliver = () => {
    const s = stops[state.i];
    state.cash += s.pay;
    state.km += s.km;
    elDone.textContent = `${state.i + 1} / ${stops.length}`;
    elCash.textContent = String(state.cash);
    elKm.textContent = String(state.km);
    pins[state.i].classList.add("exo-dg__pin--done");
    pins[state.i].classList.remove("exo-dg__pin--next");
    rider.style.left = `${s.pin.x}%`;
    rider.style.top = `${s.pin.y}%`;
    const toast = document.createElement("span");
    toast.className = "exo-dg__toast";
    toast.textContent = `Delivered! +$${s.pay}`;
    toast.style.left = `${s.pin.x}%`;
    toast.style.top = `${s.pin.y}%`;
    map.appendChild(toast);
    setTimeout(() => toast.remove(), 1600);

    state.i += 1;
    if (state.i < stops.length) {
      setTimeout(showStop, 1100);
    } else {
      setTimeout(report, 1100);
    }
  };

  const report = () => {
    const rank =
      state.wrong <= 1 ? "Street King 👑" : state.wrong <= 4 ? "City Rider 🚴" : "Brave Rookie 🐣";
    onResult?.(
      `${stops.length}/${stops.length} deliveries · $${state.cash} · ${state.km} km · rank: ${rank}`,
    );
    panel.innerHTML = "";
    const card = document.createElement("div");
    card.className = "exo-dg__report";
    card.innerHTML =
      `<p class="exo-dg__report-cap">🌙 End of shift — day report</p>` +
      `<p class="exo-dg__report-row">Deliveries: <b>${stops.length} / ${stops.length}</b></p>` +
      `<p class="exo-dg__report-row">Earned: <b>$${state.cash}</b> · Ridden: <b>${state.km} km</b></p>` +
      `<p class="exo-dg__report-rank">Your rank: <b>${rank}</b></p>`;
    const again = document.createElement("button");
    again.type = "button";
    again.className = "exo-dg__again";
    again.textContent = "🔄 Ride again";
    again.addEventListener("click", () => {
      state.i = 0; state.cash = 0; state.km = 0; state.wrong = 0;
      elDone.textContent = "0"; elCash.textContent = "0"; elKm.textContent = "0";
      pins.forEach((p) => p.classList.remove("exo-dg__pin--done", "exo-dg__pin--next"));
      rider.style.left = `${start.x}%`;
      rider.style.top = `${start.y}%`;
      showStop();
    });
    card.appendChild(again);
    panel.appendChild(card);
  };

  wrap.append(map, hud, panel);
  showStop();
  return wrap;
}

/* ============================================================
 * Subway Challenge — "Mind the Gap" (Listening Step-4 star)
 *
 * Listening as gameplay. The player listens to the six real station
 * announcements (the whole clip, replayable — no fragile segmentation),
 * then rides the line: each stop is a SITUATION (never a quote), and the
 * right choice depends on having understood an announcement. A correct
 * call moves the train one station toward Times Square; wrong calls only
 * cost the final rank. The announcements player (with its "Help me"
 * transcript) is rendered by the card above, so a stuck learner can
 * still finish.
 *
 * @param {{
 *   stations: string[],           // N+1 names; the train starts at [0], home is the last
 *   stops: Array<{ prompt: string, options: string[], correct: number, note?: string }>,
 *   onResult: (summary: string) => void,
 * }} opts
 */
export function createSubwayGame({ stations, stops, onResult }) {
  const wrap = document.createElement("div");
  wrap.className = "exo exo-sub";

  // --- The line: a strip of stations with a moving train ---
  const strip = document.createElement("div");
  strip.className = "exo-sub__line";
  const rail = document.createElement("div");
  rail.className = "exo-sub__rail";
  const fill = document.createElement("div");
  fill.className = "exo-sub__rail-fill";
  rail.appendChild(fill);
  strip.appendChild(rail);

  const dots = stations.map((name, i) => {
    const st = document.createElement("div");
    st.className = "exo-sub__station";
    if (i === stations.length - 1) st.classList.add("exo-sub__station--home");
    const dot = document.createElement("span");
    dot.className = "exo-sub__dot";
    const lab = document.createElement("span");
    lab.className = "exo-sub__stname";
    lab.textContent = name;
    st.append(dot, lab);
    st.style.left = `${(i / (stations.length - 1)) * 100}%`;
    strip.appendChild(st);
    return st;
  });

  const train = document.createElement("span");
  train.className = "exo-sub__train";
  train.textContent = "🚇";
  strip.appendChild(train);

  const placeTrain = (i) => {
    const pct = (i / (stations.length - 1)) * 100;
    train.style.left = `${pct}%`;
    fill.style.width = `${pct}%`;
    dots.forEach((d, k) => d.classList.toggle("exo-sub__station--reached", k <= i));
  };
  placeTrain(0);

  // --- HUD + situation panel ---
  const hud = document.createElement("div");
  hud.className = "exo-sub__hud";
  const prog = document.createElement("span");
  prog.className = "exo-sub__stat";
  hud.appendChild(prog);

  const panel = document.createElement("div");
  panel.className = "exo-sub__panel";

  const state = { i: 0, wrong: 0 };

  const showStop = () => {
    const s = stops[state.i];
    prog.innerHTML = `🚉 Station <b>${state.i + 1}</b> / ${stops.length}`;
    panel.innerHTML = "";
    const tag = document.createElement("div");
    tag.className = "exo-sub__tag";
    tag.textContent = `Situation ${state.i + 1}`;
    const q = document.createElement("p");
    q.className = "exo-sub__prompt";
    q.textContent = s.prompt;
    panel.append(tag, q);

    const opts = document.createElement("div");
    opts.className = "exo-sub__opts";
    let locked = false;
    shuffledCopy(s.options.map((label, oi) => ({ label, oi }))).forEach(({ label, oi }) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "exo-sub__opt";
      b.textContent = label;
      b.addEventListener("click", () => {
        if (locked || b.disabled) return;
        if (oi === s.correct) {
          locked = true;
          b.classList.add("exo-sub__opt--right");
          opts.querySelectorAll("button").forEach((x) => (x.disabled = true));
          if (s.note) {
            const note = document.createElement("p");
            note.className = "exo-sub__note";
            note.textContent = s.note;
            panel.appendChild(note);
          }
          advance();
        } else {
          state.wrong += 1;
          b.classList.add("exo-sub__opt--wrong");
          b.disabled = true;
        }
      });
      opts.appendChild(b);
    });
    panel.appendChild(opts);
  };

  const advance = () => {
    state.i += 1;
    placeTrain(state.i);
    if (state.i < stops.length) setTimeout(showStop, 900);
    else setTimeout(report, 1000);
  };

  const report = () => {
    const rank = state.wrong === 0 ? "Local Legend 🗽" : state.wrong <= 2 ? "Real New Yorker 🚇" : "Brave Tourist 🎒";
    onResult?.(`Reached ${stations[stations.length - 1]} · ${state.wrong} wrong · rank: ${rank}`);
    prog.innerHTML = `🏁 Arrived!`;
    panel.innerHTML =
      `<p class="exo-sub__report-cap">🗽 You made it to ${stations[stations.length - 1]}!</p>` +
      `<p class="exo-sub__report-row">Wrong turns: <b>${state.wrong}</b></p>` +
      `<p class="exo-sub__report-rank">Your rank: <b>${rank}</b></p>`;
    const again = document.createElement("button");
    again.type = "button";
    again.className = "exo-sub__again";
    again.textContent = "🔄 Ride again";
    again.addEventListener("click", () => {
      state.i = 0; state.wrong = 0;
      placeTrain(0);
      showStop();
    });
    panel.appendChild(again);
  };

  wrap.append(strip, hud, panel);
  showStop();
  return wrap;
}

/* ============================================================
 * The Language Bridge — mediation as gameplay (Vocabulary Step-4 star)
 *
 * You are the "language bridge" between a German visitor (Oma, on the
 * left bank) and New York (the Statue of Liberty, on the right bank).
 * Each stop is a real shopping / tour situation where the right choice
 * depends on knowing the American word or dodging a false friend
 * ("pants", the "first floor" trap, "check" vs "bill"…). Every correct
 * mediation walks your traveller one span further across the Brooklyn
 * Bridge; wrong calls only cost the final rank. Reach the far bank and
 * the two languages are connected.
 *
 * @param {{
 *   spans: string[],              // one short topic label per stop (deck segments)
 *   stops: Array<{ prompt: string, situation?: string, options: string[], correct: number, note?: string }>,
 *   onResult: (summary: string) => void,
 * }} opts
 */
export function createBridgeGame({ spans, stops, onResult }) {
  const n = stops.length;
  const wrap = document.createElement("div");
  wrap.className = "exo exo-bridge";

  // --- The bridge scene: two banks, towers, cables, a walking traveller ---
  const scene = document.createElement("div");
  scene.className = "exo-bridge__scene";

  // Iconic suspension silhouette (decorative, stretches to width).
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("class", "exo-bridge__cables");
  svg.setAttribute("viewBox", "0 0 100 44");
  svg.setAttribute("preserveAspectRatio", "none");
  const mk = (tag, attrs) => {
    const el = document.createElementNS(svgNS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    el.setAttribute("vector-effect", "non-scaling-stroke");
    return el;
  };
  // Two main draped cables between the towers (x=24, x=76) and the banks.
  svg.appendChild(mk("path", { d: "M0 30 Q12 8 24 8 Q37 24 50 24 Q63 24 76 8 Q88 8 100 30", class: "exo-bridge__cable" }));
  svg.appendChild(mk("path", { d: "M0 34 Q12 14 24 12 Q37 27 50 27 Q63 27 76 12 Q88 14 100 34", class: "exo-bridge__cable exo-bridge__cable--back" }));
  // Vertical suspenders.
  for (let x = 6; x < 100; x += 6) {
    let cy;
    if (x <= 24) cy = 30 - (30 - 8) * (x / 24);
    else if (x <= 50) cy = 8 + (24 - 8) * ((x - 24) / 26);
    else if (x <= 76) cy = 24 - (24 - 8) * ((x - 50) / 26);
    else cy = 8 + (30 - 8) * ((x - 76) / 24);
    svg.appendChild(mk("line", { x1: x, y1: cy, x2: x, y2: 30, class: "exo-bridge__suspender" }));
  }
  scene.appendChild(svg);

  // Two gothic towers.
  [24, 76].forEach((x) => {
    const t = document.createElement("div");
    t.className = "exo-bridge__tower";
    t.style.left = `${x}%`;
    scene.appendChild(t);
  });

  // The deck (roadway) + the fill that grows as you cross.
  const deck = document.createElement("div");
  deck.className = "exo-bridge__deck";
  const fill = document.createElement("div");
  fill.className = "exo-bridge__deck-fill";
  deck.appendChild(fill);
  scene.appendChild(deck);

  // The two banks.
  const bankDe = document.createElement("div");
  bankDe.className = "exo-bridge__bank exo-bridge__bank--de";
  bankDe.innerHTML = '<span class="exo-bridge__who">🧓</span><span class="exo-bridge__flag">🇩🇪</span>';
  const bankUs = document.createElement("div");
  bankUs.className = "exo-bridge__bank exo-bridge__bank--us";
  bankUs.innerHTML = '<span class="exo-bridge__who">🗽</span>';
  scene.append(bankDe, bankUs);

  // Lamp nodes (one per stop) with their topic labels.
  const lamps = spans.map((label, i) => {
    const lamp = document.createElement("div");
    lamp.className = "exo-bridge__lamp";
    lamp.style.left = `${((i + 0.5) / n) * 100}%`;
    const dot = document.createElement("span");
    dot.className = "exo-bridge__lampdot";
    const lab = document.createElement("span");
    lab.className = "exo-bridge__lamplabel";
    lab.textContent = label ?? "";
    lamp.append(dot, lab);
    scene.appendChild(lamp);
    return lamp;
  });

  // The traveller who crosses the bridge.
  const walker = document.createElement("span");
  walker.className = "exo-bridge__walker";
  walker.textContent = "🚶";
  scene.appendChild(walker);

  const place = (i) => {
    const pct = (i / n) * 100;
    walker.style.left = `${pct}%`;
    fill.style.width = `${pct}%`;
    lamps.forEach((l, k) => l.classList.toggle("exo-bridge__lamp--lit", k < i));
  };
  place(0);

  // --- HUD + situation panel ---
  const hud = document.createElement("div");
  hud.className = "exo-bridge__hud";
  const prog = document.createElement("span");
  prog.className = "exo-bridge__stat";
  hud.appendChild(prog);

  const panel = document.createElement("div");
  panel.className = "exo-bridge__panel";

  const state = { i: 0, wrong: 0 };

  const showStop = () => {
    const s = stops[state.i];
    prog.innerHTML = `🌉 Span <b>${state.i + 1}</b> / ${n}`;
    panel.innerHTML = "";
    const tag = document.createElement("div");
    tag.className = "exo-bridge__tag";
    tag.textContent = spans[state.i] ?? `Situation ${state.i + 1}`;
    panel.appendChild(tag);
    if (s.situation) {
      const sit = document.createElement("p");
      sit.className = "exo-bridge__sit";
      sit.textContent = s.situation;
      panel.appendChild(sit);
    }
    const q = document.createElement("p");
    q.className = "exo-bridge__prompt";
    q.textContent = s.prompt;
    panel.appendChild(q);

    const opts = document.createElement("div");
    opts.className = "exo-bridge__opts";
    let locked = false;
    shuffledCopy(s.options.map((label, oi) => ({ label, oi }))).forEach(({ label, oi }) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "exo-bridge__opt";
      b.textContent = label;
      b.addEventListener("click", () => {
        if (locked || b.disabled) return;
        if (oi === s.correct) {
          locked = true;
          b.classList.add("exo-bridge__opt--right");
          opts.querySelectorAll("button").forEach((x) => (x.disabled = true));
          if (s.note) {
            const note = document.createElement("p");
            note.className = "exo-bridge__note";
            note.textContent = s.note;
            panel.appendChild(note);
          }
          advance();
        } else {
          state.wrong += 1;
          b.classList.add("exo-bridge__opt--wrong");
          b.disabled = true;
        }
      });
      opts.appendChild(b);
    });
    panel.appendChild(opts);
  };

  const advance = () => {
    state.i += 1;
    place(state.i);
    if (state.i < n) setTimeout(showStop, 950);
    else setTimeout(report, 1050);
  };

  const report = () => {
    const rank = state.wrong === 0 ? "Perfect Bridge 🌉" : state.wrong <= 2 ? "Great Interpreter 🗽" : "Helpful Guide 🙂";
    onResult?.(`Crossed the bridge · ${state.wrong} wrong · rank: ${rank}`);
    prog.innerHTML = `🏁 Connected!`;
    bankUs.classList.add("exo-bridge__bank--cheer");
    panel.innerHTML =
      `<p class="exo-bridge__report-cap">🌉 You are the language bridge!</p>` +
      `<p class="exo-bridge__report-row">Oma understood everything. Wrong turns: <b>${state.wrong}</b></p>` +
      `<p class="exo-bridge__report-rank">Your rank: <b>${rank}</b></p>`;
    const again = document.createElement("button");
    again.type = "button";
    again.className = "exo-bridge__again";
    again.textContent = "🔄 Cross again";
    again.addEventListener("click", () => {
      state.i = 0; state.wrong = 0;
      bankUs.classList.remove("exo-bridge__bank--cheer");
      place(0);
      showStop();
    });
    panel.appendChild(again);
  };

  wrap.append(scene, hud, panel);
  showStop();
  return wrap;
}

/* ============================================================
 * Sam is Calling! — speaking as gameplay (Speaking Step-4 star)
 *
 * A live phone call rendered as a smartphone screen. Sam's lines arrive
 * as incoming chat bubbles; for each one the learner picks the reply that
 * uses the right time-zone tense and sounds natural (NOW → present
 * progressive, ALREADY → present perfect, a finished moment → simple
 * past, TOMORROW → going to, plus a natural close). A correct reply is
 * spoken back (an outgoing bubble) and the call runs on; the duration
 * timer climbs toward the ~1-minute goal. Wrong picks only cost the final
 * "call quality" rank.
 *
 * @param {{
 *   contact?: { name?: string, sub?: string, avatar?: string },
 *   turns: Array<{ sam: string, prompt?: string, options: string[], correct: number, note?: string }>,
 *   onResult: (summary: string) => void,
 * }} opts
 */
export function createCallGame({ contact = {}, turns, onResult, badge, legend, legendNote }) {
  const name = contact.name ?? "Sam";
  const sub = contact.sub ?? "New York City";
  const avatar = contact.avatar ?? "🗽";
  const SECS_PER_TURN = 12; // 5 turns ≈ one minute on the phone
  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  const wrap = document.createElement("div");
  wrap.className = "exo exo-call";

  // --- The phone ---
  const phone = document.createElement("div");
  phone.className = "exo-call__phone";

  const bar = document.createElement("div");
  bar.className = "exo-call__statusbar";
  bar.innerHTML = `<span>●●●● NYC-Mobile</span><span>📶 🔋</span>`;

  const head = document.createElement("div");
  head.className = "exo-call__head";
  const av = document.createElement("span");
  av.className = "exo-call__avatar";
  av.textContent = avatar;
  const who = document.createElement("div");
  who.className = "exo-call__who";
  who.innerHTML = `<span class="exo-call__name">${name}</span><span class="exo-call__sub">${sub}</span>`;
  const timer = document.createElement("span");
  timer.className = "exo-call__timer";
  timer.textContent = "00:00";
  head.append(av, who, timer);

  const thread = document.createElement("div");
  thread.className = "exo-call__thread";

  phone.append(bar, head, thread);

  // --- Reply panel (below the phone) ---
  const panel = document.createElement("div");
  panel.className = "exo-call__panel";

  const state = { i: 0, wrong: 0 };

  const bubble = (side, text, cls = "") => {
    const b = document.createElement("div");
    b.className = `exo-call__bubble exo-call__bubble--${side}${cls ? " " + cls : ""}`;
    b.textContent = text;
    thread.appendChild(b);
    thread.scrollTop = thread.scrollHeight;
    return b;
  };

  const setTimer = () => (timer.textContent = fmt(state.i * SECS_PER_TURN));

  const showTurn = () => {
    const t = turns[state.i];
    bubble("in", t.sam);
    panel.innerHTML = "";
    if (t.prompt) {
      const tag = document.createElement("p");
      tag.className = "exo-call__cue";
      tag.textContent = t.prompt;
      panel.appendChild(tag);
    }
    const opts = document.createElement("div");
    opts.className = "exo-call__opts";
    let locked = false;
    shuffledCopy(t.options.map((label, oi) => ({ label, oi }))).forEach(({ label, oi }, di) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "exo-call__opt";
      const nEl = document.createElement("span");
      nEl.className = "exo-call__opt-n";
      nEl.textContent = String(di + 1);
      const tEl = document.createElement("span");
      tEl.className = "exo-call__opt-t";
      tEl.textContent = label;
      b.append(nEl, tEl);
      b.addEventListener("click", () => {
        if (locked || b.disabled) return;
        if (oi === t.correct) {
          locked = true;
          opts.querySelectorAll("button").forEach((x) => (x.disabled = true));
          bubble("out", label);
          if (t.note) {
            const note = document.createElement("p");
            note.className = "exo-call__note";
            note.textContent = t.note;
            panel.appendChild(note);
          }
          advance();
        } else {
          state.wrong += 1;
          b.classList.add("exo-call__opt--wrong");
          b.disabled = true;
        }
      });
      opts.appendChild(b);
    });
    panel.appendChild(opts);
  };

  const advance = () => {
    state.i += 1;
    setTimer();
    if (state.i < turns.length) setTimeout(showTurn, 950);
    else setTimeout(report, 1050);
  };

  const report = () => {
    const rank = state.wrong === 0 ? "Fluent New Yorker ☎️" : state.wrong <= 2 ? "Great call 📞" : "A bit choppy 📵";
    const dur = fmt(turns.length * SECS_PER_TURN);
    onResult?.(`Called ${name} · talked ${dur} · ${state.wrong} slip${state.wrong === 1 ? "" : "s"} · rank: ${rank}`);
    bubble("in", "Talk to you soon — bye! 👋", "exo-call__bubble--bye");
    panel.innerHTML =
      `<p class="exo-call__report-cap">📞 Call ended — you talked for ${dur}!</p>` +
      `<p class="exo-call__report-row">Slips: <b>${state.wrong}</b></p>` +
      `<p class="exo-call__report-rank">Call quality: <b>${rank}</b></p>`;
    const again = document.createElement("button");
    again.type = "button";
    again.className = "exo-call__again";
    again.textContent = "🔄 Call again";
    again.addEventListener("click", () => {
      state.i = 0; state.wrong = 0;
      thread.innerHTML = "";
      setTimer();
      showTurn();
    });
    panel.appendChild(again);
  };

  // Two columns: the phone (left) and the reply panel (right); a time-zone
  // legend runs underneath. The EXTRA-CHALLENGE badge rides in the header.
  const cols = document.createElement("div");
  cols.className = "exo-call__cols";
  cols.append(phone, panel);
  wrap.appendChild(cols);

  if (legend?.length) {
    const leg = document.createElement("div");
    leg.className = "exo-call__legend";
    legend.forEach((it) => {
      const item = document.createElement("span");
      item.className = "exo-call__leg";
      item.innerHTML = `<b>${it.k}</b> → ${it.v}`;
      leg.appendChild(item);
    });
    if (legendNote) {
      const n = document.createElement("span");
      n.className = "exo-call__leg-note";
      n.textContent = legendNote;
      leg.appendChild(n);
    }
    wrap.appendChild(leg);
  }

  if (badge) {
    const b = document.createElement("div");
    b.className = "exo-call__badge";
    b.innerHTML = `<span class="exo-call__badge-star">★</span> ${badge}`;
    wrap._badge = b;
  }

  showTurn();
  return wrap;
}

/**
 * Two-panel chat mediation (Vocabulary "A message from home"). The read-only
 * source message sits on the left (the aunt's German note); on the right the
 * learner types an English mediation into a chat with the host family. What
 * they type mirrors live into the outgoing bubble, and the host's canned reply
 * + typing dots make it feel like a real conversation. Persists via answerKey.
 *
 * @param {{
 *   source?: { name?: string, avatar?: string, when?: string, lines?: string[], sign?: string },
 *   host?: { name?: string, avatar?: string, status?: string, reply?: string, placeholder?: string },
 *   min?: number, max?: number, value?: string, answerKey?: string,
 *   onChange?: (v: string) => void,
 * }} opts
 */
export function createChatMediation({ source = {}, host = {}, min = 35, max = 75, value, answerKey, onChange }) {
  const wrap = document.createElement("div");
  wrap.className = "exo exo-chatmed";

  const CHAT_IC =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" ' +
    'stroke-linejoin="round" aria-hidden="true"><path d="M20 11.5a7 7 0 0 1-10 6.3L4.5 19l1.2-3.7A7 7 0 1 1 20 11.5z"/></svg>';
  const SEND_IC =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" ' +
    'stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12l15-7-4.5 15-3.5-5.5L4.5 12z"/><path d="M11 14.5L19.5 5"/></svg>';

  const avatarEl = (a, mono) => {
    const el = document.createElement("span");
    el.className = "exo-chatmed__avatar";
    if (a && /\.(png|jpe?g|webp|svg|gif)$/i.test(a)) {
      const img = document.createElement("img");
      img.src = a;
      img.alt = "";
      el.appendChild(img);
    } else {
      el.textContent = a || "•";
      if (mono) el.classList.add("exo-chatmed__avatar--mono");
    }
    return el;
  };

  const makePanel = (label) => {
    const p = document.createElement("div");
    p.className = "exo-chatmed__panel";
    const h = document.createElement("div");
    h.className = "exo-chatmed__panel-head";
    h.innerHTML = `<span class="exo-chatmed__panel-ic">${CHAT_IC}</span><span>${label}</span>`;
    p.appendChild(h);
    return p;
  };

  const contactRow = (av, name, metaHtml) => {
    const row = document.createElement("div");
    row.className = "exo-chatmed__contact";
    row.appendChild(av);
    const who = document.createElement("div");
    who.className = "exo-chatmed__who";
    who.innerHTML = `<span class="exo-chatmed__name">${name ?? ""}</span>${metaHtml}`;
    row.appendChild(who);
    return row;
  };

  // ---- Left: the source message (read-only) ----
  const left = makePanel(`Message from ${source.name ?? "home"}`);
  left.appendChild(
    contactRow(avatarEl(source.avatar, true), source.name, `<span class="exo-chatmed__meta">${source.when ?? ""}</span>`),
  );
  const inBubble = document.createElement("div");
  inBubble.className = "exo-chatmed__bubble exo-chatmed__bubble--in";
  (source.lines ?? []).forEach((line) => {
    const p = document.createElement("p");
    p.textContent = line;
    inBubble.appendChild(p);
  });
  if (source.sign) {
    const s = document.createElement("p");
    s.className = "exo-chatmed__sign";
    s.textContent = source.sign;
    inBubble.appendChild(s);
  }
  left.appendChild(inBubble);
  if (source.when) {
    const stamp = document.createElement("span");
    stamp.className = "exo-chatmed__stamp";
    stamp.textContent = source.when.includes(",") ? source.when.split(",").pop().trim() : source.when;
    left.appendChild(stamp);
  }

  // ---- Right: the live chat with the host family ----
  const right = makePanel(`Chat with ${host.name ?? "Host"}`);
  right.appendChild(
    contactRow(
      avatarEl(host.avatar, false),
      host.name,
      `<span class="exo-chatmed__status">${host.status ?? "Online"}</span>`,
    ),
  );

  const thread = document.createElement("div");
  thread.className = "exo-chatmed__thread";

  const outBubble = document.createElement("div");
  outBubble.className = "exo-chatmed__bubble exo-chatmed__bubble--out exo-chatmed__bubble--empty";
  const outText = document.createElement("p");
  outText.className = "exo-chatmed__out-text";
  const outStamp = document.createElement("span");
  outStamp.className = "exo-chatmed__out-stamp";
  outStamp.innerHTML = '10:26&nbsp;AM <span class="exo-chatmed__ticks">✓✓</span>';
  outBubble.append(outText, outStamp);
  thread.appendChild(outBubble);

  if (host.reply) {
    const rb = document.createElement("div");
    rb.className = "exo-chatmed__bubble exo-chatmed__bubble--in exo-chatmed__bubble--reply";
    rb.textContent = host.reply;
    thread.appendChild(rb);
    const dots = document.createElement("div");
    dots.className = "exo-chatmed__typing";
    dots.innerHTML = "<span></span><span></span><span></span>";
    thread.appendChild(dots);
  }
  right.appendChild(thread);

  // Composer — the real input; mirrors into the outgoing bubble above.
  const bar = document.createElement("div");
  bar.className = "exo-chatmed__bar";
  const emoji = document.createElement("span");
  emoji.className = "exo-chatmed__emoji";
  emoji.textContent = "🙂";
  const field = document.createElement("textarea");
  field.className = "exo-chatmed__input";
  field.rows = 1;
  field.placeholder = "Type your message…";
  field.dataset.answerKey = answerKey;
  field.value = value ?? "";
  const count = document.createElement("span");
  count.className = "exo-chatmed__count";
  const send = document.createElement("span");
  send.className = "exo-chatmed__send";
  send.innerHTML = SEND_IC;
  bar.append(emoji, field, count, send);

  const wordsOf = (s) => (s.trim() ? s.trim().split(/\s+/).length : 0);
  const sync = () => {
    const v = field.value;
    const has = v.trim().length > 0;
    outText.textContent = has ? v : host.placeholder ?? "Your message will appear here…";
    outBubble.classList.toggle("exo-chatmed__bubble--empty", !has);
    const n = wordsOf(v);
    count.textContent = `${n} / ${max}`;
    count.classList.toggle("exo-chatmed__count--over", n > max);
    count.classList.toggle("exo-chatmed__count--ok", n >= min && n <= max);
  };
  field.addEventListener("input", () => {
    sync();
    onChange?.(field.value);
  });
  sync();

  right.appendChild(bar);

  wrap.append(left, right);
  return wrap;
}

/**
 * "Your New York blog" finale (Revision): a WARM-UP→FINALE progress rail, the
 * required "blocks", a blog-comment composer (with a live word meter) on the
 * left, and a tappable SELF-CHECK panel + a TIP on the right. The blog entry
 * persists via answerKey; the self-check toggles are per-session UI.
 *
 * @param {{
 *   rail?: string[], activeRail?: number,
 *   blocks?: Array<{n?:string,star?:boolean,text:string}>,
 *   replyTo?: string, min?: number, max?: number, placeholder?: string,
 *   checklist?: string[], tip?: string,
 *   value?: string, answerKey?: string, onChange?: (v:string)=>void,
 * }} opts
 */
export function createBlogFinale({ rail = [], activeRail, blocks = [], replyTo, min = 80, max = 100, placeholder, checklist = [], tip, value, answerKey, onChange }) {
  const svg = (p) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const ICON = {
    pencil: svg('<path d="M4 20h4L18.5 9.5a2 2 0 0 0-2.8-2.8L5 17.2 4 20z"/><path d="M13.5 8.2l2.3 2.3"/>'),
    chat: svg('<path d="M20 11.5a7 7 0 0 1-10 6.3L4.5 19l1.2-3.7A7 7 0 1 1 20 11.5z"/>'),
    bulb: svg('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.8 10.6c.6.6 1 1.3 1.1 2.4h5.4c.1-1.1.5-1.8 1.1-2.4A6 6 0 0 0 12 3z"/>'),
    star: svg('<path d="M12 3.5l2.4 5 5.4.6-4 3.7 1.1 5.3L12 20.4l-4.9 2.7 1.1-5.3-4-3.7 5.4-.6z"/>'),
  };

  const wrap = document.createElement("div");
  wrap.className = "exo exo-blog";

  // --- Progress rail ---
  if (rail.length) {
    const active = activeRail == null ? rail.length - 1 : activeRail;
    const railEl = document.createElement("div");
    railEl.className = "exo-blog__rail";
    rail.forEach((label, i) => {
      if (i > 0) {
        const seg = document.createElement("span");
        seg.className = "exo-blog__rail-seg" + (i <= active ? " exo-blog__rail-seg--done" : "");
        railEl.appendChild(seg);
      }
      const stop = document.createElement("div");
      stop.className =
        "exo-blog__rail-stop" +
        (i < active ? " exo-blog__rail-stop--done" : i === active ? " exo-blog__rail-stop--on" : "");
      stop.innerHTML = `<span class="exo-blog__rail-dot"></span><span class="exo-blog__rail-label">${label}</span>`;
      railEl.appendChild(stop);
    });
    const flag = document.createElement("span");
    flag.className = "exo-blog__rail-flag";
    flag.textContent = "🏁";
    railEl.appendChild(flag);
    wrap.appendChild(railEl);
  }

  // --- Blocks ---
  if (blocks.length) {
    const blocksEl = document.createElement("div");
    blocksEl.className = "exo-blog__blocks";
    blocks.forEach((b) => {
      const chip = document.createElement("span");
      chip.className = "exo-blog__block" + (b.star ? " exo-blog__block--bonus" : "");
      const mark = document.createElement("span");
      mark.className = "exo-blog__block-n";
      if (b.star) mark.innerHTML = ICON.star;
      else mark.textContent = b.n ?? "";
      const t = document.createElement("span");
      t.textContent = b.text;
      chip.append(mark, t);
      blocksEl.appendChild(chip);
    });
    wrap.appendChild(blocksEl);
  }

  // --- Two columns: composer (left) + side (right) ---
  const cols = document.createElement("div");
  cols.className = "exo-blog__cols";

  const compose = document.createElement("div");
  compose.className = "exo-blog__compose";
  const cHead = document.createElement("div");
  cHead.className = "exo-blog__compose-head";
  cHead.innerHTML =
    `<span class="exo-blog__compose-ic">${ICON.chat}</span>` +
    `<span><b>Add a public comment</b>${replyTo ? ` on: <i>“${replyTo}”</i>` : ""}</span>`;
  compose.appendChild(cHead);

  const editRow = document.createElement("div");
  editRow.className = "exo-blog__edit";
  const av = document.createElement("span");
  av.className = "exo-blog__avatar";
  av.innerHTML = ICON.pencil;
  const area = document.createElement("textarea");
  area.className = "exo-blog__area";
  area.placeholder = placeholder ?? "Your blog entry…";
  area.dataset.answerKey = answerKey;
  area.value = value ?? "";
  editRow.append(av, area);
  compose.appendChild(editRow);

  const meter = document.createElement("div");
  meter.className = "exo-blog__meter";
  const mTop = document.createElement("div");
  mTop.className = "exo-blog__meter-top";
  const words = document.createElement("span");
  words.className = "exo-blog__words";
  const status = document.createElement("span");
  status.className = "exo-blog__status";
  mTop.append(words, status);
  const barWrap = document.createElement("div");
  barWrap.className = "exo-blog__bar";
  const bar = document.createElement("span");
  bar.className = "exo-blog__bar-fill";
  barWrap.appendChild(bar);
  const target = document.createElement("span");
  target.className = "exo-blog__target";
  target.textContent = `Target: ${min}–${max} words`;
  meter.append(mTop, barWrap, target);
  compose.appendChild(meter);
  cols.appendChild(compose);

  // Side: self-check + tip
  const side = document.createElement("div");
  side.className = "exo-blog__side";

  const check = document.createElement("div");
  check.className = "exo-blog__check";
  const chkHead = document.createElement("div");
  chkHead.className = "exo-blog__check-head";
  const chkCount = document.createElement("span");
  chkCount.className = "exo-blog__check-count";
  chkHead.innerHTML = `<span>SELF-CHECK</span>`;
  chkHead.appendChild(chkCount);
  check.appendChild(chkHead);
  const items = [];
  checklist.forEach((c) => {
    const row = document.createElement("button");
    row.type = "button";
    row.className = "exo-blog__chk";
    const box = document.createElement("span");
    box.className = "exo-blog__chk-box";
    const lab = document.createElement("span");
    lab.textContent = c;
    row.append(box, lab);
    row.addEventListener("click", () => {
      row.classList.toggle("exo-blog__chk--on");
      updateCount();
    });
    items.push(row);
    check.appendChild(row);
  });
  const updateCount = () => {
    const done = items.filter((r) => r.classList.contains("exo-blog__chk--on")).length;
    chkCount.textContent = `${done}/${items.length}`;
    chkCount.classList.toggle("exo-blog__check-count--full", done === items.length && items.length > 0);
  };
  updateCount();
  side.appendChild(check);

  if (tip) {
    const tipEl = document.createElement("div");
    tipEl.className = "exo-blog__tip";
    tipEl.innerHTML =
      `<span class="exo-blog__tip-ic">${ICON.bulb}</span>` +
      `<span class="exo-blog__tip-txt"><b>TIP</b><i></i></span>`;
    tipEl.querySelector("i").textContent = tip;
    side.appendChild(tipEl);
  }
  cols.appendChild(side);
  wrap.appendChild(cols);

  // Word meter logic
  const wordsOf = (s) => (s.trim() ? s.trim().split(/\s+/).length : 0);
  const sync = () => {
    const n = wordsOf(area.value);
    words.textContent = `${n} words`;
    const pct = Math.min(100, Math.round((n / max) * 100));
    bar.style.width = `${pct}%`;
    const inRange = n >= min && n <= max;
    bar.classList.toggle("exo-blog__bar-fill--ok", inRange);
    bar.classList.toggle("exo-blog__bar-fill--over", n > max);
    status.textContent = n === 0 ? "" : inRange ? "Perfect! ✓" : n > max ? "A bit long" : "Keep going…";
    status.classList.toggle("exo-blog__status--ok", inRange);
  };
  area.addEventListener("input", () => {
    sync();
    onChange?.(area.value);
  });
  sync();

  return wrap;
}

/**
 * "Your phone call to Sam" composer (Speaking finale): a notes timeline
 * (Yesterday · Now · Tomorrow) on the left, and a live "Call with Sam" on the
 * right where the learner writes their one-minute call (speak-from-notes).
 * Tips run underneath. The written call persists via answerKey.
 *
 * @param {{
 *   notes?: Array<{tone?:string,icon?:string,label:string,prompt:string,hint?:string}>,
 *   notesHead?: string, notesSub?: string, notesFooter?: string,
 *   contact?: { name?: string, avatar?: string, greeting?: string, when?: string },
 *   tips?: Array<{icon?:string,title:string,desc:string}>,
 *   min?: number, max?: number, placeholder?: string,
 *   value?: string, answerKey?: string, onChange?: (v:string)=>void,
 * }} opts
 */
export function createCallCompose({ notes = [], notesHead = "What you want to tell Sam", notesSub = "Your notes · timeline", notesFooter, contact = {}, tips = [], min = 45, max = 120, placeholder, value, answerKey, onChange }) {
  const svg = (p) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const ICON = {
    clock: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
    now: svg('<circle cx="12" cy="12" r="2.2"/><path d="M8 8a5.5 5.5 0 0 0 0 8M16 8a5.5 5.5 0 0 1 0 8M5.5 5.5a9 9 0 0 0 0 13M18.5 5.5a9 9 0 0 1 0 13"/>'),
    calendar: svg('<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 9.5h16M8.5 3v4M15.5 3v4"/>'),
    globe: svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'),
    chat: svg('<path d="M20 11.5a7 7 0 0 1-10 6.3L4.5 19l1.2-3.7A7 7 0 1 1 20 11.5z"/>'),
    speak: svg('<circle cx="9" cy="8" r="3"/><path d="M4 19a5 5 0 0 1 10 0"/><path d="M16.5 8.5a3.5 3.5 0 0 1 0 7"/>'),
    mic: svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
    phone: svg('<path d="M6.5 3.5l2 4-2 1.6a12 12 0 0 0 6 6l1.6-2 4 2-1 3.4a2 2 0 0 1-2.2 1.4A16 16 0 0 1 4.7 8.9 2 2 0 0 1 6 6.7z"/>'),
    sparkle: svg('<path d="M12 3l1.4 4.6L18 9l-4.6 1.4L12 15l-1.4-4.6L6 9l4.6-1.4L12 3z"/>'),
  };

  const wrap = document.createElement("div");
  wrap.className = "exo exo-callc";

  const stage = document.createElement("div");
  stage.className = "exo-callc__stage";

  // --- Left: notes timeline ---
  const left = document.createElement("div");
  left.className = "exo-callc__notes";
  const nHead = document.createElement("div");
  nHead.className = "exo-callc__notes-head";
  nHead.innerHTML =
    `<span class="exo-callc__notes-ic">${svg('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3.5V6h6V3.5M9 11h6M9 15h4"/>')}</span>` +
    `<span><b>${notesHead}</b><i>${notesSub}</i></span>`;
  left.appendChild(nHead);

  const timeline = document.createElement("div");
  timeline.className = "exo-callc__timeline";
  notes.forEach((n) => {
    const row = document.createElement("div");
    row.className = `exo-callc__tl exo-callc__tl--${n.tone || "now"}`;
    const dot = document.createElement("span");
    dot.className = "exo-callc__tl-dot";
    dot.innerHTML = ICON[n.icon] ?? ICON.now;
    const body = document.createElement("div");
    body.className = "exo-callc__tl-body";
    const lab = document.createElement("span");
    lab.className = "exo-callc__tl-label";
    lab.textContent = n.label;
    const pr = document.createElement("span");
    pr.className = "exo-callc__tl-prompt";
    pr.textContent = n.prompt;
    body.append(lab, pr);
    if (n.hint) {
      const h = document.createElement("span");
      h.className = "exo-callc__tl-hint";
      h.textContent = n.hint;
      body.appendChild(h);
    }
    row.append(dot, body);
    timeline.appendChild(row);
  });
  left.appendChild(timeline);

  if (notesFooter) {
    const nf = document.createElement("div");
    nf.className = "exo-callc__notes-foot";
    nf.innerHTML = `<span class="exo-callc__notes-foot-ic">${ICON.sparkle}</span><span>${notesFooter}</span>`;
    left.appendChild(nf);
  }

  // --- Right: the call ---
  const right = document.createElement("div");
  right.className = "exo-callc__call";
  const cHead = document.createElement("div");
  cHead.className = "exo-callc__call-head";
  const bars = Array.from({ length: 13 }, () => `<span></span>`).join("");
  cHead.innerHTML =
    `<span class="exo-callc__call-ic">${ICON.phone}</span>` +
    `<div class="exo-callc__call-who"><span class="exo-callc__call-name">Call with ${contact.name ?? "Sam"}</span>` +
    `<span class="exo-callc__call-status">${contact.name ?? "Sam"} is online</span></div>` +
    `<span class="exo-callc__wave">${bars}</span><span class="exo-callc__call-timer">00:08</span>` +
    `<span class="exo-callc__hang">${ICON.phone}</span>`;
  right.appendChild(cHead);

  if (contact.greeting) {
    const bubbleRow = document.createElement("div");
    bubbleRow.className = "exo-callc__in-row";
    const av = document.createElement("span");
    av.className = "exo-callc__avatar";
    av.textContent = contact.avatar ?? "😎";
    const b = document.createElement("div");
    b.className = "exo-callc__in";
    const bt = document.createElement("span");
    bt.textContent = contact.greeting;
    b.appendChild(bt);
    if (contact.when) {
      const w = document.createElement("span");
      w.className = "exo-callc__in-when";
      w.textContent = contact.when;
      b.appendChild(w);
    }
    bubbleRow.append(av, b);
    right.appendChild(bubbleRow);
  }

  const label = document.createElement("div");
  label.className = "exo-callc__label";
  label.textContent = "Your message to Sam (speak from notes)";
  right.appendChild(label);

  const composer = document.createElement("div");
  composer.className = "exo-callc__composer";
  const area = document.createElement("textarea");
  area.className = "exo-callc__area";
  area.placeholder = placeholder ?? "Write your call here…";
  area.dataset.answerKey = answerKey;
  area.value = value ?? "";
  const foot = document.createElement("div");
  foot.className = "exo-callc__foot";
  const mic = document.createElement("span");
  mic.className = "exo-callc__mic";
  mic.innerHTML = ICON.mic;
  const count = document.createElement("span");
  count.className = "exo-callc__count";
  const send = document.createElement("span");
  send.className = "exo-callc__send";
  send.innerHTML = `${ICON.phone}<i>Send call</i>`;
  foot.append(mic, count, send);
  composer.append(area, foot);
  right.appendChild(composer);

  stage.append(left, right);
  wrap.appendChild(stage);

  // --- Tips ---
  if (tips.length) {
    const tipsEl = document.createElement("div");
    tipsEl.className = "exo-callc__tips";
    tips.forEach((t) => {
      const item = document.createElement("div");
      item.className = "exo-callc__tip";
      const ic = document.createElement("span");
      ic.className = "exo-callc__tip-ic";
      ic.innerHTML = ICON[t.icon] ?? ICON.chat;
      const txt = document.createElement("span");
      txt.className = "exo-callc__tip-txt";
      const b = document.createElement("b");
      b.textContent = t.title;
      const i = document.createElement("i");
      i.textContent = t.desc;
      txt.append(b, i);
      item.append(ic, txt);
      tipsEl.appendChild(item);
    });
    wrap.appendChild(tipsEl);
  }

  const wordsOf = (s) => (s.trim() ? s.trim().split(/\s+/).length : 0);
  const sync = () => {
    const n = wordsOf(area.value);
    count.textContent = `${n} / ${max} words`;
    count.classList.toggle("exo-callc__count--ok", n >= min && n <= max);
    count.classList.toggle("exo-callc__count--over", n > max);
  };
  area.addEventListener("input", () => {
    sync();
    onChange?.(area.value);
  });
  sync();

  return wrap;
}

/**
 * "From robot to real person" rewrite studio (Speaking): a robotic source text
 * in a terminal on the left, a "make it sound like you" arrow, and a "Sam on
 * call" panel on the right where the learner rewrites it naturally (Caveat
 * handwriting). Numbered filler chips sit above the panel; four tips run below.
 *
 * @param {{
 *   robot?: string[], robotWarn?: string,
 *   contact?: { name?: string, avatar?: string, status?: string },
 *   chips?: string[], tips?: Array<{icon?:string,title:string,desc:string}>,
 *   min?: number, max?: number, placeholder?: string,
 *   value?: string, answerKey?: string, onChange?: (v:string)=>void,
 * }} opts
 */
export function createRewriteStudio({ robot = [], robotWarn = "TOO ROBOTIC. TOO PERFECT.", contact = {}, chips = [], tips = [], min = 40, max = 90, placeholder, value, answerKey, onChange }) {
  const svg = (p) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const ICON = {
    mic: svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
    hang: svg('<path d="M3 11c6-5 12-5 18 0l-2.2 2.6-3.3-1v-2a9 9 0 0 0-7 0v2l-3.3 1L3 11z"/>'),
    speaker: svg('<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/>'),
    pencil: svg('<path d="M4 20h4L18.5 9.5a2 2 0 0 0-2.8-2.8L5 17.2 4 20z"/><path d="M13.5 8.2l2.3 2.3"/>'),
    chat: svg('<path d="M20 11.5a7 7 0 0 1-10 6.3L4.5 19l1.2-3.7A7 7 0 1 1 20 11.5z"/>'),
    filler: svg('<path d="M3 12c2-4 4-4 6 0s4 4 6 0 4-4 6 0"/>'),
    heart: svg('<path d="M12 20s-7-4.6-7-9.7A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7 3.3C19 15.4 12 20 12 20z"/>'),
    clock: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
    arrow: svg('<path d="M3 15c5-7 11-9 17-8"/><path d="M15 3.5l5 3.5-4.5 2.6"/>'),
  };

  const wrap = document.createElement("div");
  wrap.className = "exo exo-rewrite";

  const stage = document.createElement("div");
  stage.className = "exo-rewrite__stage";

  // --- Robot terminal (source) ---
  const robotEl = document.createElement("div");
  robotEl.className = "exo-rewrite__robot";
  const rHead = document.createElement("div");
  rHead.className = "exo-rewrite__robot-head";
  rHead.innerHTML = `<span class="exo-rewrite__robot-ic">🤖</span> ROBOT VERSION`;
  const screen = document.createElement("div");
  screen.className = "exo-rewrite__screen";
  robot.forEach((line) => {
    const p = document.createElement("p");
    p.textContent = line;
    screen.appendChild(p);
  });
  const warn = document.createElement("div");
  warn.className = "exo-rewrite__warn";
  const warnT = document.createElement("span");
  warnT.textContent = robotWarn;
  warn.append(document.createTextNode("⚠ "), warnT);
  robotEl.append(rHead, screen, warn);

  // --- Arrow ---
  const arrow = document.createElement("div");
  arrow.className = "exo-rewrite__arrow";
  arrow.innerHTML =
    `<span class="exo-rewrite__arrow-ic">${ICON.arrow}</span>` +
    `<span class="exo-rewrite__arrow-txt">Make it sound like <b>you!</b></span>` +
    `<span class="exo-rewrite__arrow-heart">♥</span>`;

  // --- Right column: chips + Sam-on-call rewrite panel ---
  const right = document.createElement("div");
  right.className = "exo-rewrite__right";

  if (chips.length) {
    const chipRow = document.createElement("div");
    chipRow.className = "exo-rewrite__chips";
    chips.forEach((c, i) => {
      const chip = document.createElement("span");
      chip.className = "exo-rewrite__chip";
      const n = document.createElement("span");
      n.className = "exo-rewrite__chip-n";
      n.textContent = String(i + 1).padStart(2, "0");
      const t = document.createElement("span");
      t.textContent = c;
      chip.append(n, t);
      chipRow.appendChild(chip);
    });
    right.appendChild(chipRow);
  }

  const panel = document.createElement("div");
  panel.className = "exo-rewrite__panel";
  const pHead = document.createElement("div");
  pHead.className = "exo-rewrite__panel-head";
  pHead.innerHTML =
    `<span class="exo-rewrite__avatar">${contact.avatar ?? "😎"}</span>` +
    `<div class="exo-rewrite__who"><span class="exo-rewrite__name">${contact.name ?? "Sam"}</span>` +
    `<span class="exo-rewrite__oncall">${contact.status ?? "ON CALL"}</span></div>` +
    `<span class="exo-rewrite__calls"><span class="exo-rewrite__cbtn">${ICON.mic}</span>` +
    `<span class="exo-rewrite__cbtn exo-rewrite__cbtn--hang">${ICON.hang}</span>` +
    `<span class="exo-rewrite__cbtn">${ICON.speaker}</span></span>`;
  const label = document.createElement("div");
  label.className = "exo-rewrite__label";
  label.innerHTML = 'Rewrite it like a <b>real teenager</b> (4–5 sentences)';
  const composer = document.createElement("div");
  composer.className = "exo-rewrite__composer";
  const area = document.createElement("textarea");
  area.className = "exo-rewrite__area";
  area.placeholder = placeholder ?? "Hey Sam! …";
  area.dataset.answerKey = answerKey;
  area.value = value ?? "";
  const foot = document.createElement("div");
  foot.className = "exo-rewrite__foot";
  const count = document.createElement("span");
  count.className = "exo-rewrite__count";
  const pencil = document.createElement("span");
  pencil.className = "exo-rewrite__pencil";
  pencil.innerHTML = ICON.pencil;
  foot.append(count, pencil);
  composer.append(area, foot);
  panel.append(pHead, label, composer);
  right.appendChild(panel);

  stage.append(robotEl, arrow, right);
  wrap.appendChild(stage);

  // --- Tips ---
  if (tips.length) {
    const tipsEl = document.createElement("div");
    tipsEl.className = "exo-rewrite__tips";
    tips.forEach((t) => {
      const item = document.createElement("div");
      item.className = "exo-rewrite__tip";
      const ic = document.createElement("span");
      ic.className = "exo-rewrite__tip-ic";
      ic.innerHTML = ICON[t.icon] ?? ICON.chat;
      const txt = document.createElement("span");
      txt.className = "exo-rewrite__tip-txt";
      const b = document.createElement("b");
      b.textContent = t.title;
      const i = document.createElement("i");
      i.textContent = t.desc;
      txt.append(b, i);
      item.append(ic, txt);
      tipsEl.appendChild(item);
    });
    wrap.appendChild(tipsEl);
  }

  const wordsOf = (s) => (s.trim() ? s.trim().split(/\s+/).length : 0);
  const sync = () => {
    const n = wordsOf(area.value);
    count.textContent = `${n} words`;
    count.classList.toggle("exo-rewrite__count--ok", n >= min && n <= max);
    count.classList.toggle("exo-rewrite__count--over", n > max);
  };
  area.addEventListener("input", () => {
    sync();
    onChange?.(area.value);
  });
  sync();

  return wrap;
}

/**
 * "Memory Subway" warm-up (the "Before you start" recall cards): a glowing
 * metro line from the M-station through N word-recall stops to a "Ready for
 * the test" terminus. Each stop is a numbered input the learner fills with a
 * word they remember. A MEMORY-MODE badge rides in the card header (exposed as
 * `wrap._badge`, appended to the header like the tap-match corner).
 *
 * @param {{
 *   stops?: number, lead?: string, leadMark?: string,
 *   ready?: string, readySub?: string,
 *   values?: Record<string,string>, keyFor: (i:number)=>string,
 *   onChange?: (i:number, v:string)=>void,
 * }} opts
 */
export function createMemorySubway({ stops = 3, lead, leadMark, ready = "Ready", readySub = "for the test", values = {}, keyFor, onChange }) {
  const wrap = document.createElement("div");
  wrap.className = "exo exo-subway";

  const BRAIN_IC =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" ' +
    'stroke-linejoin="round" aria-hidden="true"><path d="M9 3a3 3 0 0 0-3 3 3 3 0 0 0-1.5 5.6A3 3 0 0 0 6 17a3 3 0 0 0 3 3V3z"/>' +
    '<path d="M15 3a3 3 0 0 1 3 3 3 3 0 0 1 1.5 5.6A3 3 0 0 1 18 17a3 3 0 0 1-3 3V3z"/></svg>';
  const FLAG_IC =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" ' +
    'stroke-linejoin="round" aria-hidden="true"><path d="M6 21V4h11l-1.5 3.5L17 11H6"/></svg>';

  // MEMORY MODE badge → rides in the card header (top-right).
  const badge = document.createElement("div");
  badge.className = "exo-subway__mode";
  badge.innerHTML =
    `<span class="exo-subway__mode-ic">${BRAIN_IC}</span>` +
    `<span class="exo-subway__mode-txt"><b>MEMORY MODE</b><span>Recall. Connect. Remember.</span></span>`;
  wrap._badge = badge;

  // Star lead line, with an optional highlighted phrase.
  if (lead) {
    const l = document.createElement("p");
    l.className = "exo-subway__lead";
    let inner = lead.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
    if (leadMark) {
      const m = leadMark.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
      inner = inner.replace(m, `<b class="exo-subway__hi">${m}</b>`);
    }
    l.innerHTML = `<span class="exo-subway__star">★</span> ${inner}`;
    wrap.appendChild(l);
  }

  // The metro line.
  const line = document.createElement("div");
  line.className = "exo-subway__line";

  const station = (label, sub, kind, iconHtml) => {
    const st = document.createElement("div");
    st.className = `exo-subway__station exo-subway__station--${kind}`;
    const dot = document.createElement("span");
    dot.className = "exo-subway__dot";
    dot.innerHTML = iconHtml ?? label;
    const lbl = document.createElement("span");
    lbl.className = "exo-subway__st-label";
    lbl.innerHTML = sub;
    st.append(dot, lbl);
    return st;
  };

  const seg = (tone) => {
    const s = document.createElement("span");
    s.className = `exo-subway__seg exo-subway__seg--${tone}`;
    return s;
  };

  const tones = ["recall", "connect", "remember", "ready"];
  line.appendChild(station("M", "MEMORY&nbsp;SUBWAY", "start"));
  for (let i = 0; i < stops; i += 1) {
    line.appendChild(seg(tones[Math.min(i, tones.length - 1)]));
    const stop = document.createElement("div");
    stop.className = "exo-subway__stop";
    const num = document.createElement("span");
    num.className = "exo-subway__num";
    num.textContent = String(i + 1);
    const input = document.createElement("input");
    input.type = "text";
    input.className = "exo-subway__input";
    input.setAttribute("autocomplete", "off");
    input.placeholder = `Word ${i + 1}`;
    if (keyFor) {
      const key = keyFor(i);
      input.dataset.answerKey = key;
      input.value = values[key] ?? "";
      input.addEventListener("input", () => onChange?.(i, input.value));
    }
    stop.append(num, input);
    line.appendChild(stop);
  }
  line.appendChild(seg("ready"));
  line.appendChild(station("", `<b>${ready}</b>${readySub ? `<i>${readySub}</i>` : ""}`, "end", FLAG_IC));
  wrap.appendChild(line);

  // Foot: stop count + the line legend.
  const foot = document.createElement("div");
  foot.className = "exo-subway__foot";
  const count = document.createElement("div");
  count.className = "exo-subway__count";
  count.innerHTML = `<span class="exo-subway__count-ic">🚇</span><span><b>${stops} STOPS</b><i>${stops} words to recall</i></span>`;
  const legend = document.createElement("div");
  legend.className = "exo-subway__legend";
  legend.innerHTML = ["recall", "connect", "remember", "ready"]
    .map((t, i) => `<span class="exo-subway__leg exo-subway__leg--${t}">${["Recall", "Connect", "Remember", "Ready"][i]}</span>`)
    .join("");
  foot.append(count, legend);
  wrap.appendChild(foot);

  return wrap;
}

/**
 * Read-only thread of model comments, rendered exactly like the Comment
 * Lab thread — so the models look like the real thing the learner will
 * write in Step 4. `badge` puts a small "A"/"B" chip before the name;
 * `reply` shows Alex's indented author answer.
 *
 * @param {{ comments: Array<{ user: string, when: string, likes: number, text: string, badge?: string, reply?: string }> }} data
 */
export function createCommentThread({ comments }) {
  const wrap = document.createElement("div");
  wrap.className = "exo exo-clab exo-clab--view";
  const thread = document.createElement("div");
  thread.className = "exo-clab__thread";
  for (const c of comments) {
    const { row, bodyEl } = clabComment(c);
    if (c.reply) bodyEl.appendChild(clabReply(c.reply));
    thread.appendChild(row);
  }
  wrap.appendChild(thread);
  return wrap;
}

/**
 * A half-finished comment shown as a REAL comment row whose text has
 * free write-in gaps (no right/wrong — creative completion). Every gap
 * persists and the finished comment goes to the PDF as one whole text.
 *
 * @param {{
 *   user: string, when: string,
 *   segments: Array<string | { key: string, size?: number }>,
 *   values: Record<string,string>,
 *   keyFor: (key: string) => string,
 *   onChange: (key: string, value: string) => void,
 * }} opts
 */
export function createCommentFill({ user, when, segments, values, keyFor, onChange }) {
  const wrap = document.createElement("div");
  wrap.className = "exo exo-clab exo-clab--view";

  const { row } = clabComment({ user, when, likes: 0, text: "" });
  row.querySelector(".exo-clab__likes").remove();
  const p = row.querySelector(".exo-clab__ctext");
  p.classList.add("exo-clab__ctext--fill");

  for (const seg of segments) {
    if (typeof seg === "string") {
      p.appendChild(document.createTextNode(seg));
    } else {
      const input = document.createElement("input");
      input.type = "text";
      input.className = "exo-cfill__input";
      input.size = seg.size ?? 16;
      input.autocomplete = "off";
      input.dataset.answerKey = keyFor(seg.key);
      input.value = values?.[seg.key] ?? "";
      input.addEventListener("input", () => onChange(seg.key, input.value));
      p.appendChild(input);
    }
  }

  const thread = document.createElement("div");
  thread.className = "exo-clab__thread";
  thread.appendChild(row);
  wrap.appendChild(thread);
  return wrap;
}

/**
 * ★ Revision star game — "The Big Apple Quiz Show".
 *
 * A neon TV quiz show that pulls the whole unit together for the class
 * test: USA / New York facts, Simple Past vs Present Perfect, British ↔
 * American words and Conditional 2. Each correct answer scores points and
 * builds a 🔥 streak (streak = bonus points); a wrong tap breaks the
 * streak. The show ends with a report card and a German-style grade, so
 * the learner sees at a glance how test-ready they are.
 *
 * @param {{
 *   host?: { name?: string, avatar?: string, sub?: string },
 *   rounds: Array<{ name: string, icon?: string, questions: Array<{
 *     q: string, options: string[], correct: number, note?: string }> }>,
 *   onResult?: (summary: string) => void,
 * }} opts
 */
export function createQuizShowGame({ host = {}, rounds, marquee: marqueeText, onResult }) {
  const hostName = host.name ?? "Liberty Lou";
  const hostAvatar = host.avatar ?? "🎤";
  const hostSub = host.sub ?? "your quiz host";

  // Flatten the rounds into one running list, tagging each question with
  // its round index so the card can show the category banner.
  const flat = [];
  rounds.forEach((r, ri) => (r.questions ?? []).forEach((q) => flat.push({ ...q, ri })));
  const total = flat.length || 1;

  const wrap = document.createElement("div");
  wrap.className = "exo exo-quiz";

  const marquee = document.createElement("div");
  marquee.className = "exo-quiz__marquee";
  marquee.innerHTML =
    `<span class="exo-quiz__bulbs">💡💡💡</span>` +
    `<span class="exo-quiz__show">${marqueeText ?? "THE BIG APPLE QUIZ SHOW"}</span>` +
    `<span class="exo-quiz__bulbs">💡💡💡</span>`;

  const stage = document.createElement("div");
  stage.className = "exo-quiz__stage";
  const hostEl = document.createElement("div");
  hostEl.className = "exo-quiz__host";
  hostEl.innerHTML =
    `<span class="exo-quiz__avatar">${hostAvatar}</span>` +
    `<span class="exo-quiz__hostwho"><b>${hostName}</b><span>${hostSub}</span></span>`;
  const board = document.createElement("div");
  board.className = "exo-quiz__board";
  board.innerHTML =
    `<span class="exo-quiz__stat"><b data-score>0</b><span>score</span></span>` +
    `<span class="exo-quiz__stat"><b data-streak>0</b><span>🔥 streak</span></span>` +
    `<span class="exo-quiz__stat"><b data-qnum>1/${total}</b><span>question</span></span>`;
  stage.append(hostEl, board);

  const prog = document.createElement("div");
  prog.className = "exo-quiz__prog";
  const progFill = document.createElement("span");
  progFill.className = "exo-quiz__progfill";
  prog.appendChild(progFill);

  const card = document.createElement("div");
  card.className = "exo-quiz__card";
  const panel = document.createElement("div");
  panel.className = "exo-quiz__panel";

  wrap.append(marquee, stage, prog, card, panel);

  const scoreEl = board.querySelector("[data-score]");
  const streakEl = board.querySelector("[data-streak]");
  const qnumEl = board.querySelector("[data-qnum]");

  const state = { i: 0, score: 0, streak: 0, best: 0, firstTry: 0 };

  const setBoard = () => {
    scoreEl.textContent = state.score;
    streakEl.textContent = state.streak;
    qnumEl.textContent = `${Math.min(state.i + 1, total)}/${total}`;
    progFill.style.width = `${(state.i / total) * 100}%`;
  };

  const showQ = () => {
    const item = flat[state.i];
    const round = rounds[item.ri] ?? {};
    card.innerHTML = "";
    panel.innerHTML = "";
    let missed = false;

    const chip = document.createElement("div");
    chip.className = "exo-quiz__roundchip";
    chip.innerHTML = `<span>${round.icon ?? "⭐"}</span> ${round.name ?? "Round"}`;
    const q = document.createElement("p");
    q.className = "exo-quiz__q";
    q.textContent = item.q;
    const opts = document.createElement("div");
    opts.className = "exo-quiz__opts";
    card.append(chip, q, opts);

    let locked = false;
    shuffledCopy(item.options.map((label, oi) => ({ label, oi }))).forEach(({ label, oi }) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "exo-quiz__opt";
      b.textContent = label;
      b.addEventListener("click", () => {
        if (locked || b.disabled) return;
        if (oi === item.correct) {
          locked = true;
          b.classList.add("exo-quiz__opt--right");
          opts.querySelectorAll("button").forEach((x) => (x.disabled = true));
          state.score += 10 + state.streak * 2; // streak bonus rewards a run
          state.streak += 1;
          state.best = Math.max(state.best, state.streak);
          if (!missed) state.firstTry += 1;
          setBoard();
          feedback(item.note);
        } else {
          missed = true;
          state.streak = 0;
          b.classList.add("exo-quiz__opt--wrong");
          b.disabled = true;
          setBoard();
        }
      });
      opts.appendChild(b);
    });
    setBoard();
  };

  const feedback = (note) => {
    panel.innerHTML = "";
    const fb = document.createElement("p");
    fb.className = "exo-quiz__fb";
    fb.innerHTML = `<b>✅ Correct!</b>${note ? " " + note : ""}`;
    const next = document.createElement("button");
    next.type = "button";
    next.className = "exo-quiz__next";
    next.textContent = state.i + 1 < total ? "Next question →" : "See my report card ⭐";
    next.addEventListener("click", () => {
      state.i += 1;
      if (state.i < total) showQ();
      else report();
    });
    panel.append(fb, next);
  };

  const gradeFor = (pct) => {
    if (pct >= 92) return { note: "Note 1", tag: "Test-Ready!", stars: 3 };
    if (pct >= 78) return { note: "Note 2", tag: "almost there", stars: 3 };
    if (pct >= 62) return { note: "Note 3", tag: "good progress", stars: 2 };
    if (pct >= 46) return { note: "Note 4", tag: "keep revising", stars: 2 };
    if (pct >= 30) return { note: "Note 5", tag: "more practice", stars: 1 };
    return { note: "Note 6", tag: "let's revise again", stars: 1 };
  };

  const report = () => {
    state.i = total;
    setBoard();
    progFill.style.width = "100%";
    card.innerHTML = "";
    panel.innerHTML = "";
    const pct = Math.round((state.firstTry / total) * 100);
    const g = gradeFor(pct);
    const stars = "⭐".repeat(g.stars) + "☆".repeat(3 - g.stars);
    onResult?.(
      `Quiz Show · score ${state.score} · ${state.firstTry}/${total} first try (${pct}%) · ` +
        `best streak ${state.best} · grade: ${g.note} (${g.tag})`,
    );
    card.innerHTML =
      `<div class="exo-quiz__report">` +
      `<p class="exo-quiz__report-stars">${stars}</p>` +
      `<p class="exo-quiz__report-grade">${g.note} — <span>${g.tag}</span></p>` +
      `<p class="exo-quiz__report-rows">` +
      `Score <b>${state.score}</b> · First try <b>${state.firstTry}/${total}</b> (${pct}%) · Best streak <b>${state.best} 🔥</b>` +
      `</p></div>`;
    const again = document.createElement("button");
    again.type = "button";
    again.className = "exo-quiz__next";
    again.textContent = "🔄 Play the show again";
    again.addEventListener("click", () => {
      state.i = 0; state.score = 0; state.streak = 0; state.best = 0; state.firstTry = 0;
      showQ();
    });
    panel.appendChild(again);
  };

  showQ();
  return wrap;
}

/* ---------- Email compose (editor + live phone preview) ---------- */

/**
 * A writing task that looks like a real email: the full essay editor on the
 * left (requirement chips, word meter, tickable self-check) and a phone on the
 * right whose screen mirrors what the learner types, live.
 *
 * It wraps createEssayEditor rather than reimplementing it, and keeps that
 * editor's answer key, so saved work and the PDF export are unchanged.
 *
 * @param {{img: string, min?: number, max?: number, placeholder?: string,
 *          chips?: Array, checklist?: string[], value?: string,
 *          answerKey: string, onChange?: (v: string) => void}} cfg
 */
export function createEmailCompose({ img, to, subject, min, max, placeholder, chips, checklist, value, answerKey, onChange }) {
  const wrap = document.createElement("div");
  wrap.className = "exo exo-mailc";

  const cols = document.createElement("div");
  cols.className = "exo-mailc__cols";

  const left = document.createElement("div");
  left.className = "exo-mailc__write";
  const editor = createEssayEditor({ min, max, placeholder, chips, checklist, value, answerKey, onChange });
  left.appendChild(editor);

  const right = document.createElement("div");
  right.className = "exo-mailc__phone";
  const shot = document.createElement("img");
  shot.className = "exo-mailc__img";
  shot.src = img;
  shot.alt = "";
  shot.loading = "lazy";
  const screen = document.createElement("div");
  screen.className = "exo-mailc__screen";
  right.append(shot, screen);

  // The header fields of the mockup, filled in. `to` also masks the blurred
  // placeholder bar baked into the picture (it carries the field's own colour).
  if (to) {
    const toEl = document.createElement("span");
    toEl.className = "exo-mailc__to";
    toEl.textContent = to;
    right.appendChild(toEl);
  }
  if (subject) {
    const subEl = document.createElement("span");
    subEl.className = "exo-mailc__subject";
    subEl.textContent = subject;
    right.appendChild(subEl);
  }

  cols.append(left, right);
  wrap.appendChild(cols);

  // Mirror the editor onto the phone screen as the learner types.
  const area = editor.querySelector(".exo-essay__area");
  const paint = () => {
    const text = (area?.value ?? "").trim();
    screen.textContent = text;
    screen.classList.toggle("exo-mailc__screen--empty", !text);
    // Follow the writing, like a real compose field.
    screen.scrollTop = screen.scrollHeight;
  };
  if (area) area.addEventListener("input", paint);
  paint();

  return wrap;
}

/* ================= Problem Solving (choose an idea) ==============
 * The unit's recurring task, as its own card: the problem on a torn
 * notice, three numbered ideas as tappable tiles, and a sentence frame
 * that fills in the number you picked ("Idea 2 is best, because …").
 *
 * Two modes, straight from the answer sheets:
 *   `best` is a number  — the sheet names a right idea (LE), so the card
 *                         self-checks: the tile you picked goes green or
 *                         red, and nothing else is ever revealed.
 *   `best` is undefined — the sheet says the REASON is what counts
 *                         (G-Kurs · E-Kurs), so there is no Check at all.
 * `objection: true` adds the E-Kurs second round ("Idea … is worse,
 * because …"); the idea you called best is locked out of it.
 *
 * An optional `note` carries the teacher's commentary from the solution
 * sheet. It stays locked until a real reason has been written, so it can
 * never be used as a shortcut.
 * ============================================================ */

/**
 * @param {{
 *   problem: string,
 *   problemDe?: string,
 *   ideas: string[],
 *   best?: number,                 // 0-based; present → self-checking
 *   objection?: boolean,
 *   bank?: string,                 // "a · b · c" → phrase pills
 *   note?: string,                 // teacher's note, behind a reveal
 *   values?: Record<string, string>,
 *   keyFor?: (part: string) => string,
 *   onChange?: (part: string, value: string) => void,
 * }} opts
 */
export function createProblemSolve({
  problem,
  problemDe,
  ideas,
  best,
  objection = false,
  bank,
  note,
  values = {},
  keyFor = (p) => p,
  onChange,
}) {
  const wrap = document.createElement("div");
  wrap.className = "exo exo-ps";
  const selfChecks = Number.isInteger(best);

  /* ----- The problem, on a torn notice ----- */
  const panel = document.createElement("div");
  panel.className = "exo-ps__problem";
  const tag = document.createElement("span");
  tag.className = "exo-ps__tag";
  tag.textContent = "The problem";
  const ptext = document.createElement("p");
  ptext.className = "exo-ps__ptext";
  ptext.textContent = problem;
  panel.append(tag, ptext);
  if (problemDe) {
    const de = document.createElement("p");
    de.className = "exo-ps__pde";
    de.textContent = problemDe;
    panel.appendChild(de);
  }
  wrap.appendChild(panel);

  /** Both rounds live here so neither can take the other's idea. */
  const rounds = {};
  let refreshNote = () => {};

  /**
   * One round of the task: the three tiles plus its sentence frame.
   * @param {"best"|"worse"} part
   */
  function buildRound(part) {
    const round = document.createElement("div");
    round.className = `exo-ps__round exo-ps__round--${part}`;

    const ask = document.createElement("p");
    ask.className = "exo-ps__ask";
    ask.textContent =
      part === "best"
        ? "Which idea is best? Tap one."
        : "And one more: which of the other ideas is worse? Tap one.";
    round.appendChild(ask);

    const grid = document.createElement("div");
    grid.className = "exo-ps__grid";
    round.appendChild(grid);

    const tiles = ideas.map((text, i) => {
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "exo-ps__idea";
      const num = document.createElement("span");
      num.className = "exo-ps__num";
      num.textContent = String(i + 1);
      const label = document.createElement("span");
      label.className = "exo-ps__text";
      label.textContent = text;
      tile.append(num, label);
      grid.appendChild(tile);
      return tile;
    });

    const frame = document.createElement("div");
    frame.className = "exo-ps__frame";
    const lead = document.createElement("span");
    lead.className = "exo-ps__lead";
    const pick = document.createElement("b");
    pick.className = "exo-ps__pick";
    pick.textContent = "__";
    lead.append(
      document.createTextNode("Idea "),
      pick,
      document.createTextNode(part === "best" ? " is best, because" : " is worse, because"),
    );
    const why = document.createElement("input");
    why.type = "text";
    why.className = "exo-ps__why";
    why.setAttribute("autocomplete", "off");
    why.dataset.answerKey = keyFor(`${part}Why`);
    why.value = values[keyFor(`${part}Why`)] ?? "";
    why.addEventListener("input", () => {
      onChange?.(`${part}Why`, why.value);
      refreshNote();
    });
    frame.append(lead, why);
    round.appendChild(frame);

    const state = { tiles, pick, why, chosen: null, locked: false };

    const select = (i, fromSaved = false) => {
      if (state.locked) return;
      state.chosen = i;
      tiles.forEach((t, k) => {
        t.classList.toggle("exo-ps__idea--on", k === i);
        t.classList.remove("exo-ps__idea--right", "exo-ps__idea--wrong");
      });
      pick.textContent = String(i + 1);
      frame.classList.add("exo-ps__frame--ready");
      if (!fromSaved) onChange?.(part, String(i + 1));
      syncLockouts();
      if (!fromSaved) why.focus();
    };

    tiles.forEach((t, i) => t.addEventListener("click", () => select(i)));
    state.select = select;

    // Restore a saved choice (stored 1-based, the way the sheet numbers them).
    const saved = Number(values[keyFor(part)]);
    if (saved >= 1 && saved <= ideas.length) select(saved - 1, true);

    rounds[part] = state;
    return round;
  }

  /** The idea called "best" must not also be the one called "worse". */
  function syncLockouts() {
    if (!rounds.best || !rounds.worse) return;
    for (const [a, b] of [
      [rounds.best, rounds.worse],
      [rounds.worse, rounds.best],
    ]) {
      b.tiles.forEach((t, i) => {
        const blocked = a.chosen === i && b.chosen !== i;
        t.classList.toggle("exo-ps__idea--out", blocked);
        t.disabled = blocked;
      });
    }
  }

  wrap.appendChild(buildRound("best"));
  if (objection) wrap.appendChild(buildRound("worse"));
  syncLockouts();

  /* ----- Phrase pills ("You can use: … · … · …") ----- */
  if (bank) {
    const box = document.createElement("div");
    box.className = "exo-inline__bank exo-ps__bank";
    const cap = document.createElement("span");
    cap.className = "exo-inline__bank-cap";
    cap.textContent = "You can use";
    box.appendChild(cap);
    for (const phrase of bank.split("·").map((s) => s.trim()).filter(Boolean)) {
      const pill = document.createElement("span");
      pill.className = "exo-inline__bank-pill";
      pill.textContent = phrase;
      box.appendChild(pill);
    }
    wrap.appendChild(box);
  }

  /* ----- The teacher's note, locked until a reason is written ----- */
  if (note) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "exo-ps__notebtn";
    const panelEl = document.createElement("div");
    panelEl.className = "exo-ps__note";
    panelEl.hidden = true;
    panelEl.textContent = note;

    const written = () => (rounds.best?.why.value ?? "").trim().length >= 15;
    const setLabel = () => {
      if (!written()) {
        btn.disabled = true;
        panelEl.hidden = true;
        btn.textContent = "🔒 Write your reason first";
      } else {
        btn.disabled = false;
        btn.textContent = panelEl.hidden
          ? "💬 Compare with the teacher's note"
          : "🙈 Hide the note";
      }
    };
    btn.addEventListener("click", () => {
      panelEl.hidden = !panelEl.hidden;
      setLabel();
    });
    refreshNote = setLabel;
    setLabel();
    wrap.append(btn, panelEl);
  }

  /* ----- Check — only where the answer sheet names a right idea ----- */
  if (selfChecks) {
    const check = checkButton(wrap, () => {
      const r = rounds.best;
      if (r.chosen === null) {
        check.result("Tap an idea first");
        return;
      }
      const ok = r.chosen === best;
      r.tiles[r.chosen].classList.toggle("exo-ps__idea--right", ok);
      r.tiles[r.chosen].classList.toggle("exo-ps__idea--wrong", !ok);
      if (ok) {
        r.locked = true;
        r.tiles.forEach((t) => (t.disabled = true));
        check.result("Right — now say why.");
      } else {
        check.result("Not that one — try again.");
      }
    });
  }

  return wrap;
}
