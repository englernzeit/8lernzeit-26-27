/**
 * grammar — the teacher's grammar booklet, page by page (Unit 3, week 5:
 * "The Passive with the Beckers and Bruno"). It opens beside every task of
 * the week ("Show the booklet"), in one column. Nothing to press but "Show
 * the answers" under a Try it.
 *
 * task.booklet = [{ title, sub, blocks: [block, …] }]   one entry a page
 * A block is one of:
 *   { p: "html" }                         a paragraph
 *   { pics: [{ src, alt, caption }] }     pictures side by side
 *   { say: [{ src, who, text }] }         speech bubbles with a face
 *   { h: "Active or Passive?" }           a heading inside the page
 *   { table: { head: [..], rows: [[..]] } }   cells are html
 *   { formula: [["The thing", "The map"], …] }   the parts of a sentence
 *   { box: "html" }                       the tinted rule box
 *   { de: "html" }                        "Auf Deutsch"
 *   { tryit: { title, src?, items: ["html"], answers: ["html"] } }
 * In the html: <b class="be">was</b> (was / were), <b class="v3">torn</b>
 * (the 3rd form) are coloured as in the booklet.
 */

import { el } from "./util.js";

export function createGrammar(task) {
  const wrap = el("div.kit-gram");
  for (const page of task.booklet) {
    const sec = el("section.kit-gram__page", {},
      el("h3.kit-gram__title", {}, page.title, page.sub ? el("span.kit-gram__sub", { text: page.sub }) : null));
    for (const b of page.blocks) sec.append(block(b));
    wrap.append(sec);
  }
  return wrap;
}

function block(b) {
  if (b.p) return el("p.kit-gram__p", { html: b.p });
  if (b.h) return el("h4.kit-gram__h", { text: b.h });
  if (b.pics) {
    return el("div.kit-gram__pics", { style: `--n:${b.pics.length}` }, b.pics.map((p) => el("figure", {},
      el("img", { src: p.src, alt: p.alt ?? "", decoding: "async" }),
      p.caption ? el("figcaption", { html: p.caption }) : null)));
  }
  if (b.say) {
    return el("div.kit-gram__say", {}, b.say.map((s) => el("p.kit-gram__bubble", {},
      el("img.kit-gram__face", { src: s.src, alt: "" }),
      el("span", {}, el("strong", { text: `${s.who}: ` }), el("span", { html: s.text })))));
  }
  if (b.table) {
    return el("table.kit-gram__table", {},
      b.table.head ? el("thead", {}, el("tr", {}, b.table.head.map((h) => el("th", { html: h })))) : null,
      el("tbody", {}, b.table.rows.map((r) => el("tr", {}, r.map((c) => el("td", { html: c }))))));
  }
  if (b.formula) {
    return el("div.kit-gram__formula", {}, b.formula.flatMap(([name, ex], i) => [
      i ? el("span.kit-gram__plus", { text: "+", "aria-hidden": "true" }) : null,
      el("div.kit-gram__part", {}, el("span.kit-gram__part-name", { text: name }), el("span.kit-gram__part-ex", { html: ex })),
    ]));
  }
  if (b.box) return el("div.kit-gram__box", { html: b.box });
  if (b.de) return el("p.kit-gram__de", { lang: "de", html: b.de });
  if (b.tryit) {
    const T = b.tryit;
    const answers = el("ol.kit-gram__answers", { hidden: true }, T.answers.map((a) => el("li", { html: a })));
    const btn = el("button.kit-gram__show", { type: "button", "aria-expanded": "false", text: "Show the answers" });
    btn.addEventListener("click", () => {
      answers.hidden = !answers.hidden;
      btn.setAttribute("aria-expanded", String(!answers.hidden));
      btn.textContent = answers.hidden ? "Show the answers" : "Hide the answers";
    });
    return el("div.kit-gram__try", {},
      el("h4.kit-gram__h", { text: T.title }),
      el("div.kit-gram__try-body", {},
        T.src ? el("img.kit-gram__try-pic", { src: T.src, alt: T.alt ?? "", decoding: "async" }) : null,
        el("ol.kit-gram__items", {}, T.items.map((t) => el("li", { html: t })))),
      btn, answers);
  }
  return el("div");
}
