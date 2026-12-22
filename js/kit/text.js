/**
 * text — a reading text set as a newspaper clipping, with line numbers
 * (the class test asks for "the line") and optional glosses.
 *
 * task.text = {
 *   masthead, date, headline, standfirst?,
 *   lines: ["One printed line, [hard word|German gloss] inside.", "" = paragraph gap],
 *          (**Name** sets a name in bold)
 *   numbers: true          // line numbers in the margin (every line)
 * }
 * Lines are pre-broken in the data so "line 7" is the same on every screen.
 */

import { el, say } from "./util.js";

const GLOSS = /\[([^|\]]+)\|([^\]]+)\]/g;
const INLINE = /\*\*([^*]+)\*\*|\[([^|\]]+)\|([^\]]+)\]/g;

export function createText(task) {
  const t = task.text;
  const clip = el("article.kit-text");
  clip.append(
    el("header.kit-text__mast", {},
      el("span.kit-text__paper", { text: t.masthead }),
      el("span.kit-text__date", { text: t.date }),
    ),
    el("h3.kit-text__headline", { text: t.headline }),
  );
  if (t.standfirst) clip.append(el("p.kit-text__standfirst", { text: t.standfirst }));

  const body = el("div.kit-text__body");
  let n = 0;
  for (const line of t.lines) {
    if (!line) {
      body.append(el("div.kit-text__gap", { "aria-hidden": "true" }));
      continue;
    }
    n += 1;
    const row = el("div.kit-text__line");
    if (t.numbers !== false) row.append(el("span.kit-text__no", { text: String(n) }));
    row.append(renderLine(line));
    body.append(row);
  }
  clip.append(body);
  return clip;
}

/**
 * A line with tappable glosses ([word|German]) and bold names (**San Diego**).
 * Tap a gloss: the German shows above the word and the word is read aloud.
 */
export function renderLine(line) {
  const span = el("span.kit-text__words");
  let last = 0;
  for (const m of line.matchAll(INLINE)) {
    span.append(line.slice(last, m.index));
    if (m[1] != null) {
      span.append(el("strong.kit-text__name", { text: m[1] }));
    } else {
      const word = el("button.kit-gloss", { type: "button", "aria-label": `${m[2]} — ${m[3]}` },
        m[2], el("span.kit-gloss__de", { text: m[3], "aria-hidden": "true" }));
      word.addEventListener("click", () => {
        const open = word.classList.toggle("is-open");
        if (open) say(m[2], 0.85);
      });
      span.append(word);
    }
    last = m.index + m[0].length;
  }
  span.append(line.slice(last));
  return span;
}

/** Plain text of a line (for answers that quote the text). */
export function plainLine(line) {
  return line.replace(GLOSS, "$1").replace(/\*\*/g, "");
}
