/**
 * The teacher's PDF for the new-system pages (Unit 3 on), written by hand
 * like pdf.js — no library. Taken from Klasse 9's writer (its
 * DESIGN-SYSTEM.md §22): page 1 the answers, last page the Lernzeitplan.
 * Here the self-check is the week's "Done when", and the plan says Klasse 8.
 *
 * Also: the empty California map (buildMapPdf), the student's own sheet
 * for the week-1 result.
 */

import { MAP_W, MAP_H, project, CALIFORNIA, NEIGHBOURS } from "../kit/californiaMap.js";

const PAGE_W = 595; // A4 portrait, points
const PAGE_H = 842;
const MARGIN = 50;
const BOTTOM = 56;
const TOP = PAGE_H - 64;

const GREEN = "0.16 0.5 0.24";
const RED = "0.78 0.1 0.08";
const GREY = "0.42 0.42 0.42";

/** Characters of Helvetica at `size` that fit in `width` points (average glyph ≈ 0.5 em). */
const fitChars = (width, size) => Math.floor(width / (size * 0.49));

/**
 * Page 1: the answers (type shrinks from 10.5 down to 9 pt to fit one page;
 * below that it flows on). Last page: the Lernzeitplan, filled in.
 *
 * @param {{
 *   title: string, name: string, level: string, date: string, percent: number,
 *   open: string[],
 *   tasks: Array<{heading: string, write: boolean, min?: number, words: number, done: boolean,
 *     score: number|null, firstScore: number|null, total: number|null,
 *     items: Array<{label: string, answer: string, ok?: boolean, own?: boolean}>}>,
 *   selfCheck: Array<{label: string, answer: string}>,
 *   plan: { title: string, level: string, rows: Array<{competence: string, dates: string, task: string, percent: number|null}> },
 * }} doc
 * @returns {Blob}
 */
export function buildLessonPdf(doc) {
  let pages;
  for (const size of [10.5, 10, 9.5, 9]) {
    pages = layoutAnswers(doc, size);
    if (pages.length === 1) break;
  }
  pages.push(layoutPlan(doc));
  if (pages.length > 2) {
    pages.forEach((p, i) => p.push(`BT /F1 8 Tf ${PAGE_W - MARGIN - 50} ${BOTTOM - 26} Td (${escapeText(`Page ${i + 1} of ${pages.length}`)}) Tj ET`));
  }
  return assemblePdf(pages.map((p) => p.join("\n")));
}

/**
 * The empty map: California with one dot for every place and no names,
 * a key with four empty rows, a line for the name. The dots sit exactly
 * where the map task on screen has them.
 *
 * @param {{ title: string, places: Array<{lon: number, lat: number}>, hint: string }} sheet
 * @returns {Blob}
 */
export function buildMapPdf(sheet) {
  const ops = [];
  const p = pen(ops);
  p.text(MARGIN, PAGE_H - 62, "F2", 22, sheet.title);
  p.text(MARGIN, PAGE_H - 88, "F1", 11, "Name:");
  p.rule(MARGIN + 36, PAGE_H - 90, MARGIN + 260, 0.6);
  p.text(MARGIN, PAGE_H - 108, "F1", 10, sheet.hint, GREY);

  // The map box: as large as fits above the key
  const scale = 0.86;
  const left = MARGIN;
  const top = PAGE_H - 124;
  const bx = (x) => left + x * scale;
  const by = (y) => top - y * scale;
  const W = MAP_W * scale;
  const H = MAP_H * scale;
  ops.push("q", `${left} ${(top - H).toFixed(1)} ${W.toFixed(1)} ${H.toFixed(1)} re W n`);
  ops.push("0.72 G 0.5 w", pathOps(NEIGHBOURS, bx, by), "S");
  ops.push("0 G 1.1 w 1 j", pathOps(CALIFORNIA, bx, by), "S");
  ops.push("Q", "0.6 G 0.6 w", `${left} ${(top - H).toFixed(1)} ${W.toFixed(1)} ${H.toFixed(1)} re S`, "0 G");
  for (const pl of sheet.places) {
    const [x, y] = project(pl.lon, pl.lat);
    ops.push(circle(bx(x), by(y), 3.6), "f");
  }

  // The key: four rows, a box to colour and a line to write on
  let y = top - H - 30;
  p.text(MARGIN, y, "F2", 12, "Key");
  y -= 24;
  for (let i = 0; i < 4; i++) {
    const x = MARGIN + (i % 2) * 250;
    const yy = y - Math.floor(i / 2) * 30;
    p.frame(x, yy - 4, 26, 16);
    p.rule(x + 36, yy - 4, x + 220, 0.6);
  }
  return assemblePdf([ops.join("\n")]);
}

/** SVG "Mx y Lx y … Z" (as in californiaMap.js) to PDF path operators. */
function pathOps(d, bx, by) {
  const out = [];
  for (const m of d.matchAll(/([MLZ])\s*(?:(-?[\d.]+)\s+(-?[\d.]+))?/g)) {
    if (m[1] === "Z") out.push("h");
    else out.push(`${bx(+m[2]).toFixed(1)} ${by(+m[3]).toFixed(1)} ${m[1] === "M" ? "m" : "l"}`);
  }
  return out.join(" ");
}

/** A circle as four Bézier curves. */
function circle(cx, cy, r) {
  const k = r * 0.5523;
  const f = (v) => v.toFixed(2);
  return [
    `${f(cx + r)} ${f(cy)} m`,
    `${f(cx + r)} ${f(cy + k)} ${f(cx + k)} ${f(cy + r)} ${f(cx)} ${f(cy + r)} c`,
    `${f(cx - k)} ${f(cy + r)} ${f(cx - r)} ${f(cy + k)} ${f(cx - r)} ${f(cy)} c`,
    `${f(cx - r)} ${f(cy - k)} ${f(cx - k)} ${f(cy - r)} ${f(cx)} ${f(cy - r)} c`,
    `${f(cx + k)} ${f(cy - r)} ${f(cx + r)} ${f(cy - k)} ${f(cx + r)} ${f(cy)} c`,
  ].join(" ");
}

/** Drawing helpers bound to one page's operator list. */
function pen(ops) {
  const text = (x, y, font, size, str, color) => {
    if (color) ops.push(`${color} rg`);
    ops.push(`BT /${font} ${size} Tf ${x.toFixed(1)} ${y.toFixed(1)} Td (${escapeText(str)}) Tj ET`);
    if (color) ops.push("0 0 0 rg");
  };
  const rule = (x1, y, x2, width = 0.5) => ops.push(`${width} w ${x1} ${y.toFixed(1)} m ${x2} ${y.toFixed(1)} l S`);
  const box = (x, y, w, h, rgb) => ops.push(`${rgb} rg ${x.toFixed(1)} ${y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)} re f 0 0 0 rg`);
  const frame = (x, y, w, h) => ops.push(`0.6 w ${x.toFixed(1)} ${y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)} re S`);
  // An ink tick / cross about `s` points high, its baseline at y
  const tick = (x, y, s = 8) =>
    ops.push(`${GREEN} RG 1.4 w 1 J ${x} ${(y + s * 0.45).toFixed(1)} m ${(x + s * 0.35).toFixed(1)} ${y.toFixed(1)} l ${(x + s).toFixed(1)} ${(y + s).toFixed(1)} l S 0 0 0 RG 0 J`);
  const cross = (x, y, s = 7) =>
    ops.push(`${RED} RG 1.3 w 1 J ${x} ${y.toFixed(1)} m ${(x + s).toFixed(1)} ${(y + s).toFixed(1)} l S ${x} ${(y + s).toFixed(1)} m ${(x + s).toFixed(1)} ${y.toFixed(1)} l S 0 0 0 RG 0 J`);
  return { text, rule, box, frame, tick, cross };
}

function layoutAnswers(doc, size) {
  const pages = [[]];
  let p = pen(pages[0]);
  let y = TOP;
  const lh = size * 1.26;
  const W = PAGE_W - 2 * MARGIN;
  const HL = "1 0.92 0.55";

  const ensure = (need) => {
    if (y - need >= BOTTOM) return;
    const ops = [];
    pages.push(ops);
    p = pen(ops);
    y = PAGE_H - 44;
    p.text(MARGIN, y, "F1", 9, `${doc.title} · ${doc.name}`);
    y -= 6;
    p.rule(MARGIN, y, PAGE_W - MARGIN);
    y -= 18;
  };

  // Header: title, who / level / date, how much is done, what is open
  p.text(MARGIN, y, "F2", size + 6, doc.title);
  y -= size + 10;
  p.text(MARGIN, y, "F1", size + 0.5, `Name: ${doc.name}`);
  p.text(MARGIN + 210, y, "F1", size + 0.5, `Level: ${doc.level}`);
  p.text(PAGE_W - MARGIN - 110, y, "F1", size + 0.5, `Date: ${doc.date}`);
  y -= lh + 4;
  const barW = 120;
  p.text(MARGIN, y, "F2", size, `Done: ${doc.percent} %`);
  p.box(MARGIN + 80, y - 1, barW, size - 2, "0.9 0.9 0.9");
  p.box(MARGIN + 80, y - 1, (barW * doc.percent) / 100, size - 2, doc.percent >= 90 ? GREEN : "0.85 0.65 0.2");
  if (doc.percent >= 90) p.text(MARGIN + 90 + barW, y, "F2", size, "erledigt", GREEN);
  y -= lh;
  if (doc.open.length) {
    for (const l of wrap(`Still open: ${doc.open.join(" · ")}`, fitChars(W, size))) {
      p.text(MARGIN, y, "F2", size, l, RED);
      y -= lh;
    }
  }
  y += lh - 6;
  p.rule(MARGIN, y, PAGE_W - MARGIN, 0.8);
  y -= lh + 4;

  for (const task of doc.tasks) {
    ensure(lh * 3);
    p.text(MARGIN, y, "F2", size + 1, task.heading);
    // the result, right-aligned
    let res;
    let color;
    if (task.write) {
      res = `${task.words} words (min. ${task.min})`;
      color = task.done ? GREEN : RED;
    } else if (task.score == null) {
      res = "not checked";
      color = RED;
    } else {
      const first = task.firstScore ?? task.score;
      res = `${first} / ${task.total}${first !== task.score ? `  (now ${task.score} / ${task.total})` : ""}`;
      color = first === task.total ? GREEN : "0 0 0";
    }
    p.text(PAGE_W - MARGIN - res.length * (size * 0.5), y, "F2", size, res, color);
    y -= lh + 2;

    if (!task.items.length) {
      p.text(MARGIN + 14, y, "F2", size - 0.5, task.write ? "— not written —" : "— not done —", RED);
      y -= lh + 2;
    }
    for (const item of task.items) {
      const answer = (item.answer ?? "").trim();
      if (item.own) {
        if (!answer) {
          p.text(MARGIN + 14, y, "F2", size - 0.5, "— not written —", RED);
          y -= lh + 2;
          continue;
        }
        // The learner's own words on a yellow marker band
        let lines = wrap(answer, fitChars(W - 22, size));
        while (lines.length) {
          ensure(lh);
          let fit = 0;
          while (fit < lines.length && y - fit * lh >= BOTTOM) fit += 1;
          const top = y;
          const last = top - (fit - 1) * lh;
          p.box(MARGIN + 8, last - size * 0.35, W - 8, top + size * 0.95 - (last - size * 0.35), HL);
          for (let i = 0; i < fit; i++) p.text(MARGIN + 14, top - i * lh, "F1", size, lines[i]);
          y = top - fit * lh;
          lines = lines.slice(fit);
        }
        y -= 4;
        continue;
      }
      const line = item.label ? `${item.label} — ${answer || "…"}` : answer || "…";
      const lines = wrap(line, fitChars(W - 16, size));
      ensure(lines.length * lh);
      if (item.ok === true) p.tick(MARGIN, y - 1, size * 0.8);
      if (item.ok === false) p.cross(MARGIN + 1, y - 0.5, size * 0.65);
      lines.forEach((l, i) => p.text(MARGIN + 16, y - i * lh, "F1", size, l, answer ? null : GREY));
      y -= lines.length * lh;
    }
    y -= 4;
  }

  ensure(lh * (doc.selfCheck.length + 2));
  p.text(MARGIN, y, "F2", size + 1, doc.selfTitle ?? "Self-check");
  y -= lh + 2;
  for (const s of doc.selfCheck) {
    const lines = wrap(`${s.label} — ${s.answer || "…"}`, fitChars(W - 16, size));
    ensure(lines.length * lh);
    lines.forEach((l, i) => p.text(MARGIN + 16, y - i * lh, "F1", size, l));
    y -= lines.length * lh;
  }
  return pages;
}

function layoutPlan(doc) {
  const ops = [];
  const p = pen(ops);
  const plan = doc.plan;
  let y = TOP;
  p.text(MARGIN, y, "F2", 18, "LERNZEITPLAN");
  y -= 20;
  p.text(MARGIN, y, "F1", 11, `${plan.title} · Klasse ${plan.klasse ?? 8} · ${plan.level}`);
  y -= 15;
  p.text(MARGIN, y, "F1", 11, `Name: ${doc.name}`);
  p.text(PAGE_W - MARGIN - 110, y, "F1", 11, `Stand: ${doc.date}`);
  y -= 22;

  const cols = [
    { head: "Nr.", w: 26 },
    { head: "Datum", w: 86 },
    { head: "Kompetenz", w: 70 },
    { head: "Lernzeitaufgabe", w: 218 },
    { head: "%", w: 40 },
    { head: "Erledigt", w: 55 },
  ];
  const size = 9.5;
  const lh = 12;
  const xs = [];
  cols.reduce((x, c) => (xs.push(x), x + c.w), MARGIN);

  const row = (cells, { bold = false, fill = null } = {}) => {
    const wrapped = cells.map((c, i) => (c.tick ? [""] : wrap(String(c.text ?? ""), fitChars(cols[i].w - 8, size))));
    const h = Math.max(...wrapped.map((w) => w.length)) * lh + 10;
    if (fill) p.box(MARGIN, y - h, PAGE_W - 2 * MARGIN, h, fill);
    cells.forEach((c, i) => {
      p.frame(xs[i], y - h, cols[i].w, h);
      if (c.tick) p.tick(xs[i] + cols[i].w / 2 - 6, y - h / 2 - 5, 12);
      wrapped[i].forEach((l, k) => p.text(xs[i] + 4, y - 14 - k * lh, bold ? "F2" : "F1", size, l, c.color));
    });
    y -= h;
  };

  row(cols.map((c) => ({ text: c.head })), { bold: true, fill: "0.93 0.93 0.93" });
  plan.rows.forEach((r, i) => {
    const pct = r.percent;
    row([
      { text: i + 1 },
      { text: r.dates },
      { text: r.competence },
      { text: r.task || "—" },
      { text: pct == null ? "" : `${pct} %`, color: pct == null ? null : pct >= 90 ? GREEN : "0 0 0" },
      { tick: pct != null && pct >= 90 },
    ]);
  });
  y -= 14;
  p.text(MARGIN, y, "F1", 8.5, "Automatisch ausgefüllt aus den Antworten auf diesem iPad. Erledigt ab 90 %.", GREY);
  return ops;
}

/** Escape PDF string delimiters. */
function escapeText(str) {
  return str
    .replace(/→/g, "->") // no arrow in WinAnsi
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

/** Greedy word wrap by character count (~Helvetica 10pt fits ~95). */
function wrap(str, max) {
  const words = str.replace(/\s+/g, " ").split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    if (line && line.length + 1 + word.length > max) {
      lines.push(line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * Wrap the pages' content streams into a complete PDF file.
 * @param {string[]} contents  one content stream per page
 * @returns {Blob}
 */
function assemblePdf(contents, images = []) {
  // Objects: 1 catalog, 2 page tree, 3–4 fonts, then the image XObjects
  // (/Im0, … — page 1 only), then a page + content object per page.
  const firstImage = 5;
  const firstPage = firstImage + images.length;
  const pageObj = (i) => firstPage + 2 * i;
  const xobjRefs = images.map((_, i) => `/Im${i} ${firstImage + i} 0 R`).join(" ");
  const xobjRes = images.length ? ` /XObject << ${xobjRefs} >>` : "";
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    `<< /Type /Pages /Kids [${contents.map((_, i) => `${pageObj(i)} 0 R`).join(" ")}] /Count ${contents.length} >>`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
  ];
  for (const im of images) {
    objects.push(
      `<< /Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} ` +
        `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.data.length} >>\n` +
        `stream\n${im.data}\nendstream`,
    );
  }
  contents.forEach((content, i) => {
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] ` +
        `/Resources << /Font << /F1 3 0 R /F2 4 0 R >>${xobjRes} >> /Contents ${pageObj(i) + 1} 0 R >>`,
    );
    objects.push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
  });

  let file = "%PDF-1.4\n";
  const offsets = [];
  objects.forEach((body, i) => {
    offsets.push(file.length);
    file += `${i + 1} 0 obj\n${body}\nendobj\n`;
  });

  const xrefStart = file.length;
  file += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const off of offsets) {
    file += `${String(off).padStart(10, "0")} 00000 n \n`;
  }
  file += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  // One char = one byte: encode as WinAnsi (CP1252), '?' for the rest
  const bytes = new Uint8Array(file.length);
  for (let i = 0; i < file.length; i++) {
    const code = file.charCodeAt(i);
    bytes[i] = code <= 255 ? code : (CP1252_EXTRAS[code] ?? 63);
  }
  return new Blob([bytes], { type: "application/pdf" });
}

/* Common typographic chars that live above U+00FF but exist in
   WinAnsi — plus ASCII stand-ins for symbols that don't (★ → *). */
const CP1252_EXTRAS = {
  0x20ac: 128, // €
  0x2026: 133, // …
  0x2018: 145, // '
  0x2019: 146, // '
  0x201c: 147, // "
  0x201d: 148, // "
  0x2022: 149, // •
  0x2013: 150, // –
  0x2014: 151, // —
  0x201e: 132, // „
  0x2605: 42, // ★ → *
  0x00b7: 183, // · (already ≤255, listed for clarity)
};
