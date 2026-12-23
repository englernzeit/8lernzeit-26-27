/**
 * mark — underline in a text with one pen or more (weeks 7 and 8).
 *
 * task.texts = [{ tag?, text }]   "{…}" is a word (or words) to find,
 *              "{…#1}" one for pen 1 (0 = the first pen), "{…#-}" counts
 *              either way
 *   words (default): every word can be tapped (find each "nice")
 *   task.pieces = true: only the {pieces} can be tapped (a friendly start |
 *              the answer | a tip); a piece without a pen has "#x"
 * task.pens  = [{ name, hue: "green" | "blue" | "amber" }]   two or more
 *              show as keys; without pens a tap underlines
 * task.ask   = { q, answer }   "How many times?", a number under the text
 * task.look  = "postcard" with task.dear, task.sign, task.stamp
 *
 * A mark in the wrong place takes one point off.
 */

import { el, checkRow, showScore, mark as setMark } from "./util.js";
import { postcardShell } from "./postcard.js";

const PIECE = /\{([^}#]+)(?:#([\dx-]))?\}/g;

export function createMark(task, ctx) {
  const pens = task.pens ?? [{ name: "underline", hue: "ink" }];
  const state = ctx.state ?? { m: {}, pen: 0, n: "", checked: false };
  const wrap = el(`div.kit-mk${task.pieces ? ".kit-mk--pieces" : ""}`);
  const tokens = []; // { node, text, want: pen | null | "any" }

  if (pens.length > 1) {
    const keys = pens.map((p, i) => el(`button.kit-opt.kit-mk__pen.kit-mk__pen--${p.hue}`, { type: "button", "aria-pressed": String(state.pen === i) },
      el("span.kit-mk__swatch", { "aria-hidden": "true" }), el("span", { text: p.name })));
    keys.forEach((k, i) => k.addEventListener("click", () => {
      state.pen = i;
      keys.forEach((x, j) => x.setAttribute("aria-pressed", String(j === i)));
    }));
    wrap.append(el("div.kit-mk__pens", { role: "group", "aria-label": "pens" }, keys));
  }

  function token(text, want) {
    const i = tokens.length;
    const node = el("span.kit-mk__t", { role: "button", tabindex: "0", text });
    const tap = () => {
      if (state.m[i] === state.pen) delete state.m[i];
      else state.m[i] = state.pen;
      tokens.forEach((t) => setMark(t.node, null));
      paint(i);
      push();
    };
    node.addEventListener("click", tap);
    node.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      tap();
    });
    tokens.push({ node, text, want });
    return node;
  }
  // the words between the pieces: tappable too, unless only pieces are
  const plain = (s) => (task.pieces ? [s] : s.split(/([\p{L}\p{N}’']+)/u).map((w, k) => (k % 2 ? token(w, null) : w)));

  const paras = task.texts.map((t) => {
    const p = el("p.kit-mk__p");
    let last = 0;
    for (const m of t.text.matchAll(PIECE)) {
      p.append(...plain(t.text.slice(last, m.index)));
      const want = m[2] === "-" ? "any" : m[2] === "x" ? null : Number(m[2] ?? 0);
      p.append(token(m[1], want));
      last = m.index + m[0].length;
    }
    p.append(...plain(t.text.slice(last)));
    return t.tag ? el("div.kit-mk__row", {}, el("span.kit-mk__tag", { text: t.tag }), p) : p;
  });
  const text = el("div.kit-mk__text", {},
    task.dear ? el("p", { text: task.dear }) : null, paras, task.sign ? el("p", { text: task.sign }) : null);
  wrap.append(task.look === "postcard" ? postcardShell(text, task) : text);

  let ask = null;
  if (task.ask) {
    const input = el("input.kit-mk__n.lwell", { type: "text", inputmode: "numeric", maxlength: "2", value: state.n ?? "", "aria-label": task.ask.q });
    input.addEventListener("input", () => {
      state.n = input.value = input.value.replace(/\D/g, "");
      setMark(ask, null);
      push();
    });
    ask = el("label.kit-mk__ask", {}, el("span", { text: task.ask.q }), input);
    wrap.append(ask);
  }

  function paint(i) {
    const { node } = tokens[i];
    const p = state.m[i];
    pens.forEach((x) => node.classList.remove(`is-${x.hue}`));
    if (p != null) node.classList.add(`is-${pens[p].hue}`);
    node.setAttribute("aria-pressed", String(p != null));
  }

  const targets = tokens.filter((t) => typeof t.want === "number").length;
  const askOk = () => Number(state.n) === task.ask.answer;
  function score() {
    let right = 0;
    let extra = 0;
    tokens.forEach((t, i) => {
      if (state.m[i] == null || t.want === "any") return;
      if (state.m[i] === t.want) right += 1;
      else if (t.want == null) extra += 1;
    });
    return Math.max(0, right - extra) + (task.ask && askOk() ? 1 : 0);
  }
  const total = targets + (task.ask ? 1 : 0);
  const evaluate = () => {
    tokens.forEach((t, i) => setMark(t.node, state.m[i] == null || t.want === "any" ? null : state.m[i] === t.want));
    if (ask) setMark(ask, askOk());
    return { score: score(), total };
  };
  const { row: check, msg } = checkRow(() => {
    state.checked = true;
    const r = evaluate();
    push();
    return r;
  });
  wrap.append(check);

  function push() {
    const marked = pens.map((p, k) => ({
      label: pens.length > 1 || task.pens ? p.name : "Underlined",
      answer: tokens.filter((_, i) => state.m[i] === k).map((t) => t.text).join(" · "),
    }));
    ctx.update(state, {
      done: state.checked, checked: state.checked, score: score(), total,
      items: [...marked, ...(task.ask ? [{ label: task.ask.q, answer: state.n ?? "", ok: state.checked ? askOk() : undefined }] : [])],
    });
  }

  tokens.forEach((_, i) => paint(i));
  if (state.checked) {
    const r = evaluate();
    showScore(msg, r.score, r.total);
  }
  if (task.look === "postcard") wrap.classList.add("kit-mk--post");
  return wrap;
}
