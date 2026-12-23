/**
 * Kit helpers shared by every widget (DESIGN-SYSTEM.md §18).
 *
 * The widget contract: `createX(task, ctx)` returns one element and calls
 * `ctx.update(state, result)` whenever the learner changes something.
 *   state  — whatever the widget needs to restore itself (saved per level)
 *   result — { done, checked?, score?, total?, items: [{ label, answer, ok?, own? }] }
 * `ctx.state` holds the saved state (or null) when the widget is built.
 */

/** Shuffle a copy (Math.random — a fresh order for every learner). */
export function shuffled(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  // Never hand back the original order when there is a choice
  if (a.length > 2 && a.every((x, i) => x === arr[i])) return shuffled(arr);
  return a;
}

/*
 * Pictures wait for their card. A lesson builds all its cards at once, and
 * a picture starts loading as soon as it has an address, even on a hidden
 * card. While lessonView holds pictures, an <img> keeps its address in
 * data-src (and data-srcset); wakePictures() hands it over when its card
 * comes near.
 */
let holding = false;
export function holdPictures(on) {
  holding = on;
}
export function wakePictures(node) {
  node.querySelectorAll("img[data-src]").forEach((img) => {
    if (img.dataset.srcset) img.srcset = img.dataset.srcset;
    img.src = img.dataset.src;
    img.removeAttribute("data-srcset");
    img.removeAttribute("data-src");
  });
}

/**
 * Tiny element builder: el("div.card.card--x", { onclick, text, html, attrs }, ...children)
 */
export function el(spec, props = {}, ...children) {
  const [tag, ...classes] = spec.split(".");
  const node = document.createElement(tag || "div");
  if (classes.length) node.className = classes.join(" ");
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if ((k === "src" || k === "srcset") && holding && tag === "img") node.setAttribute(`data-${k}`, v);
    else if (k === "text") node.textContent = v;
    else if (k === "html") node.innerHTML = v;
    else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
    else if (k === "style") node.style.cssText = v;
    else node.setAttribute(k, v === true ? "" : v);
  }
  for (const c of children.flat()) {
    if (c == null || c === false) continue;
    node.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return node;
}

/** Read an English phrase aloud (Web Speech, en-GB); silent without it. */
export function say(text, rate = 0.9) {
  try {
    const synth = window.speechSynthesis;
    if (!synth) return;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[“”"]/g, ""));
    u.lang = "en-GB";
    u.rate = rate;
    synth.speak(u);
  } catch {
    /* no speech on this device */
  }
}

/** Count words the way a teacher would: letters (with ' and -) in a row. */
export function countWords(text) {
  return (text.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) ?? []).length;
}

/**
 * Which of these words does the text use? Any case, a plural -s/-es, a
 * space or hyphen inside the word or not ("sun cream", "suncream",
 * "wild animals"). Returns the words found, in the order of the list.
 */
export function wordsIn(text, words) {
  const t = text ?? "";
  return words.filter((w) => {
    const body = w.split(/[\s-]+/).map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("[\\s-]?");
    return new RegExp(`(^|[^\\p{L}])${body}(s|es)?(?![\\p{L}])`, "iu").test(t);
  });
}

/**
 * Marks (DESIGN-SYSTEM.md §26). Right = the postmark ring, the page's
 * signature for "finished"; wrong = a plain x. TICK is the ring too.
 */
export const RING =
  '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="8" cy="8" r="4.6" fill="none" stroke="currentColor" stroke-width="1"/><path d="M5.8 8.2 7.3 9.6 10.3 6.5" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
export const TICK = RING;
export const CROSS =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';

/**
 * The shared Check row: clay button + a quiet result line. `onCheck`
 * returns { score, total }. The lesson view moves the row into the
 * card's bottom bar, so Check always sits in the same place.
 */
export function checkRow(onCheck, { label = "Check" } = {}) {
  const msg = el("span.kit-check__msg", { "aria-live": "polite" });
  const btn = el("button.kit-btn.kit-check__btn", { type: "button", text: label });
  const row = el("div.kit-check", {}, msg, btn);
  btn.addEventListener("click", () => {
    const { score, total } = onCheck();
    showScore(msg, score, total);
  });
  return { row, msg, btn };
}

export function showScore(msg, score, total) {
  msg.textContent = score === total ? `All ${total} right` : `${score} of ${total} right`;
  msg.classList.toggle("is-full", score === total);
  const row = msg.closest(".kit-check");
  if (row) {
    row.classList.add("is-checked");
    const btn = row.querySelector(".kit-check__btn");
    if (btn) btn.textContent = "Check again";
  }
}

/** Mark an element right / wrong with the ring or the x. */
export function mark(node, ok) {
  node.classList.toggle("is-right", ok === true);
  node.classList.toggle("is-wrong", ok === false);
  let badge = node.querySelector(":scope > .kit-mark");
  if (ok == null) {
    badge?.remove();
    return;
  }
  if (!badge) {
    badge = el("span.kit-mark", { "aria-hidden": "true" });
    node.append(badge);
  }
  badge.innerHTML = ok ? RING : CROSS;
}
