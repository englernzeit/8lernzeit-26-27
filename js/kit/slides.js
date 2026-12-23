/**
 * slides — the Example of a week whose result is slides (Unit 3, week 2):
 * the slides of the travel guide as they will look, started, not finished.
 *
 * task.slides = [
 *   { kind: "map", agency, slogan?, photo: { src, alt } }   slide 1: the
 *       agency's name over a photo of the student's route map
 *   { kind: "facts", title, facts: ["…"], empty: 3 }        slide 2: the
 *       facts written so far, the empty lines still to come
 *   { kind: "city", no: 3, title, photo, tips: ["…"], empty: 3, safety,
 *     source, lines? }   a place (week 3: San Francisco): a photo and where
 *       it is from, the tips for the Beckers, the safety tip still to write;
 *       lines = [{ label, text? }] more lines under the tips (week 5: the
 *       fact in the Passive, week 6: the drive and a tip for the road), a
 *       line without text still to write
 *   { kind: "chart", no: 7, title, chart, sentences: ["…"], empty: 2 }
 *       the budget (week 4): the bar chart as far as it is drawn, the
 *       sentences under it
 * ]
 * no = the slide's number in the guide (default: its place here).
 * The slides are white like a presentation app's; nothing here is pressed.
 */

import { el } from "./util.js";
import { barChart } from "./bars.js";

export function createSlides(task) {
  const wrap = el(`div.kit-slides${task.slides.length === 1 ? ".kit-slides--one" : ""}`);
  task.slides.forEach((s, i) => {
    const slide = el(`div.kit-slide.kit-slide--${s.kind}`);
    if (s.kind === "map") {
      const initials = s.agency.split(/\s+/).filter((w) => /^[A-Z]/.test(w)).slice(0, 2).map((w) => w[0]).join("");
      slide.append(
        el("div.kit-slide__head", {},
          el("span.kit-slide__logo", { text: initials, "aria-hidden": "true" }),
          el("span.kit-slide__agency", {}, s.agency, s.slogan ? el("span.kit-slide__slogan", { text: s.slogan }) : null)),
        el("img.kit-slide__photo", { src: s.photo.src, alt: s.photo.alt, decoding: "async" }));
    } else if (s.kind === "city") {
      slide.append(
        el("div.kit-slide__pic", {},
          el("img.kit-slide__photo", { src: s.photo.src, alt: s.photo.alt, decoding: "async" }),
          el("span.kit-slide__source", { text: s.source })),
        el("div.kit-slide__side", {},
          el("p.kit-slide__title", { text: s.title }),
          el("ul.kit-slide__facts.kit-slide__tips", {},
            s.tips.map((f) => el("li", { text: f })),
            Array.from({ length: s.empty ?? 0 }, () => el("li.is-empty", { "aria-label": "still to write" }))),
          (s.lines ?? []).map((l) => el("p.kit-slide__more", {}, el("span.kit-slide__more-l", { text: l.label }),
            l.text ? el("span", { text: ` ${l.text}` }) : el("span.kit-slide__blank", { "aria-label": "still to write" }))),
          s.safety ? el("p.kit-slide__safety", {}, el("span", { text: s.safety }), el("span.kit-slide__blank", { "aria-label": "still to write" })) : null));
    } else if (s.kind === "chart") {
      slide.append(
        el("p.kit-slide__title", { text: s.title }),
        barChart({ ...s.chart, title: "" }),
        el("ul.kit-slide__facts.kit-slide__lines", {},
          s.sentences.map((f) => el("li", { text: f })),
          Array.from({ length: s.empty ?? 0 }, () => el("li.is-empty", { "aria-label": "still to write" }))));
    } else {
      slide.append(
        el("p.kit-slide__title", { text: s.title }),
        el("ol.kit-slide__facts", {},
          s.facts.map((f) => el("li", { text: f })),
          Array.from({ length: s.empty ?? 0 }, () => el("li.is-empty", { "aria-label": "still to write" }))));
    }
    // the box gives the room; the slide keeps 16:9 inside it
    wrap.append(el("figure.kit-slides__fig", {}, el("div.kit-slides__box", {}, slide), el("figcaption.kit-slides__cap", { text: `Slide ${s.no ?? i + 1}` })));
  });
  return wrap;
}
