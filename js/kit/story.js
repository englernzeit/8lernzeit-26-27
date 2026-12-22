/**
 * story — a reading text told in pictures and numbered messages, as on the
 * teacher's worksheet (Unit 3, week 1: "The shark who saw California").
 * The tasks ask for "the number of the message", so the numbers are big.
 *
 * task.story = {
 *   title,
 *   intro:    ["paragraph", …]            before the pictures
 *   pictures: [{ src, alt }, …]           a row of pictures
 *   messages: [{ src, alt, text }, …]     numbered 1, 2, 3 …
 *   end:      ["paragraph", …]
 *   endPicture: { src, alt }
 *   wordHelp: [["good luck", "Glück"], …]
 * }
 * Inside a paragraph: **Name** in bold, [word|German] as a tappable gloss.
 */

import { el } from "./util.js";
import { renderLine } from "./text.js";

const para = (text, cls = "p.kit-story__p") => el(cls, {}, renderLine(text));
const pic = (p, cls) => el(`img.${cls}`, { src: p.src, alt: p.alt ?? "", loading: "lazy", decoding: "async" });

export function createStory(task) {
  const s = task.story;
  const box = el("article.kit-story");
  box.append(el("h3.kit-story__title", { text: s.title }));
  for (const p of s.intro ?? []) box.append(para(p));
  if (s.pictures?.length) {
    box.append(el("div.kit-story__pics", {}, s.pictures.map((p) => pic(p, "kit-story__pic"))));
  }

  const list = el("ol.kit-story__msgs");
  s.messages.forEach((m, i) => {
    list.append(el("li.kit-msg", {},
      el("span.kit-msg__no", { text: String(i + 1), "aria-label": `Message ${i + 1}` }),
      pic(m, "kit-msg__pic"),
      para(m.text, "p.kit-msg__t")));
  });
  box.append(list);

  const end = el("div.kit-story__end", {}, el("div.kit-story__end-text", {}, (s.end ?? []).map((p) => para(p))));
  if (s.endPicture) end.append(pic(s.endPicture, "kit-story__endpic"));
  box.append(end);

  if (s.wordHelp?.length) {
    box.append(el("p.kit-story__help", {},
      el("span.kit-story__help-h", { text: "Word help" }),
      s.wordHelp.map(([en, de], i) => el("span.kit-story__help-w", {},
        i ? " · " : "", el("span", { lang: "en", text: en }), " = ", el("span", { lang: "de", text: de })))));
  }
  return box;
}
