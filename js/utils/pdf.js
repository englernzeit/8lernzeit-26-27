/**
 * Minimal PDF writer — no libraries, no print dialog.
 *
 * Produces A4 pages: black Helvetica on white and thin rules,
 * printer-friendly by construction. Text uses WinAnsi encoding, so
 * German umlauts/ß print correctly.
 *
 * House rule: everything the learner wrote is laid on a soft highlighter
 * band, so their answers are instantly recognisable next to the printed
 * prompts. The tint is light enough to stay readable on a mono printer
 * (it renders as a pale grey) and cheap on ink.
 *
 * The sheet opens with an overview table — one line per task, with its state
 * and score — so a teacher can see at a glance what was attempted before
 * reading any of it. Answers the app has already marked carry a tick or a
 * cross, drawn in ZapfDingbats: it is one of the 14 fonts every PDF reader
 * ships, so a real mark costs no embedded font and prints anywhere (WinAnsi
 * has no checkmark of its own).
 *
 * Only what the answer sheet needs is implemented: absolute-
 * positioned text lines, horizontal rules, highlight bands and those two
 * marks. When a lesson carries more items than fit on one page, the sheet
 * simply grows more pages (with page numbers in the footer).
 */

const PAGE_W = 595; // A4 portrait, points
const PAGE_H = 842;
const MARGIN = 50;
const BOTTOM = 56;

/** Highlighter tint for learner answers (soft yellow). */
const HL = "1 0.93 0.6";

/**
 * @param {{
 *   title: string,
 *   subtitle: string,
 *   name: string,
 *   date: string,
 *   overview?: {
 *     rows: Array<{step: number, no: string, title: string, status: string,
 *                  total?: boolean}>,
 *     summary: string,
 *   },
 *   steps: Array<{
 *     heading: string,
 *     score?: string,
 *     items: Array<{label: string, answer: string, mark?: "right"|"wrong"}>,
 *   }>,
 * }} doc
 * @returns {Blob}
 */
export function buildAnswerSheetPdf(doc) {
  const TOP = PAGE_H - 64;
  /** One ops array per page; a new page opens whenever space runs out. */
  const pages = [];
  let ops;
  let y;
  const openPage = () => {
    ops = [];
    pages.push(ops);
    y = TOP;
  };
  openPage();

  const text = (x, yy, font, size, str) => {
    if (!str) return; // an empty cell draws nothing
    ops.push(`BT /${font} ${size} Tf ${x} ${yy.toFixed(1)} Td (${escapeText(str)}) Tj ET`);
  };
  const rule = (x1, yy, x2, width = 0.5) => {
    ops.push(`${width} w ${x1} ${yy.toFixed(1)} m ${x2} ${yy.toFixed(1)} l S`);
  };
  /** Highlighter band sized to the text, drawn before the text itself. */
  const mark = (x, baseline, str, size) => {
    const w = Math.min(textWidth(str, size) + 5, PAGE_W - MARGIN - x);
    if (w <= 0) return;
    ops.push(
      `${HL} rg ${x - 2} ${(baseline - 2.5).toFixed(1)} ${w.toFixed(1)} ${(size + 3).toFixed(1)} re f 0 0 0 rg`,
    );
  };
  /** Break to a fresh page unless `needed` points still fit on this one. */
  const ensure = (needed) => {
    if (y < BOTTOM + needed) openPage();
  };
  /** A tick or a cross, for an answer the app has already marked. */
  const dingbat = (x, baseline, kind) => {
    ops.push(
      `BT /F3 9 Tf ${x.toFixed(1)} ${baseline.toFixed(1)} Td (${kind === "wrong" ? "5" : "3"}) Tj ET`,
    );
  };
  /** Shorten a string with an ellipsis until it fits `maxW` points. */
  const clip = (str, size, maxW) => {
    if (textWidth(str, size) <= maxW) return str;
    let out = str;
    while (out.length > 1 && textWidth(`${out}…`, size) > maxW) out = out.slice(0, -1);
    return `${out}…`;
  };

  // Header (first page only)
  text(MARGIN, y, "F2", 16, doc.title);
  y -= 16;
  text(MARGIN, y, "F1", 11, doc.subtitle);
  y -= 24;
  // The name is learner-written too, so it gets the same highlight —
  // handy when a teacher is sorting a stack of sheets.
  text(MARGIN, y, "F1", 11, "Name:");
  if (doc.name) {
    const nameX = MARGIN + textWidth("Name: ", 11);
    mark(nameX, y, doc.name, 11);
    text(nameX, y, "F1", 11, doc.name);
  }
  text(PAGE_W - MARGIN - 130, y, "F1", 11, `Date: ${doc.date}`);
  y -= 6;
  rule(MARGIN, y, PAGE_W - MARGIN, 0.8);
  y -= 20;

  // Overview: every task of the page with its state, so "did they do it all?"
  // is answered before the first answer is read.
  if (doc.overview?.rows?.length) {
    const STATE_X = PAGE_W - MARGIN - 185;
    const TITLE_X = MARGIN + 40;
    text(MARGIN, y, "F2", 12, "Overview — what was done");
    y -= 16;
    text(MARGIN, y, "F2", 8, "TASK");
    text(TITLE_X, y, "F2", 8, "WHAT");
    text(STATE_X, y, "F2", 8, "STATE");
    y -= 5;
    rule(MARGIN, y, PAGE_W - MARGIN, 0.5);
    y -= 12;

    let shownStep = null;
    for (const row of doc.overview.rows) {
      ensure(26);
      if (row.step !== shownStep) {
        shownStep = row.step;
        text(MARGIN, y, "F2", 9, `Step ${row.step}`);
        y -= 12;
      }
      // A step's own tally is set in bold: it is the line that matters for a
      // learner, who only works the step for their course.
      const face = row.total ? "F2" : "F1";
      text(MARGIN + 8, y, face, 9, row.no);
      text(TITLE_X, y, face, 9, clip(row.title, 9, STATE_X - TITLE_X - 8));
      text(STATE_X, y, face, 9, clip(row.status, 9, PAGE_W - MARGIN - STATE_X));
      y -= row.total ? 15 : 12;
    }

    y -= 4;
    rule(MARGIN, y, PAGE_W - MARGIN, 0.8);
    y -= 14;
    text(MARGIN, y, "F2", 10, doc.overview.summary);
    y -= 24;
  }

  for (const step of doc.steps) {
    ensure(56); // never leave a heading orphaned at the very bottom
    text(MARGIN, y, "F2", 12, step.heading);
    if (step.score) text(PAGE_W - MARGIN - textWidth(step.score, 10), y, "F1", 10, step.score);
    y -= 16;

    for (const item of step.items) {
      ensure(28);
      const answer = (item.answer ?? "").trim();
      if (answer) {
        // Label, then the learner's text on a highlighter band
        text(MARGIN, y, "F2", 10, `${item.label}:`);
        y -= 13;
        const lines = wrap(answer, 92);
        lines.forEach((line, li) => {
          ensure(13);
          mark(MARGIN + 12, y, line, 10);
          text(MARGIN + 12, y, "F1", 10, line);
          // The app marked this one — the tick/cross rides the last line.
          if (item.mark && li === lines.length - 1) {
            const at = Math.min(MARGIN + 12 + textWidth(line, 10) + 7, PAGE_W - MARGIN - 10);
            dingbat(at, y, item.mark);
          }
          y -= 13;
        });
        y -= 4;
      } else {
        // No answer yet — a labelled write-in line
        text(MARGIN, y, "F2", 10, `${item.label}:`);
        rule(MARGIN + 60, y - 2, PAGE_W - MARGIN, 0.5);
        y -= 18;
      }
    }
    y -= 8;
  }

  // Page numbers, only when the sheet actually grew
  if (pages.length > 1) {
    pages.forEach((pageOps, k) => {
      pageOps.push(
        `BT /F1 8 Tf ${PAGE_W - MARGIN - 40} 30 Td (${escapeText(`Seite ${k + 1} / ${pages.length}`)}) Tj ET`,
      );
    });
  }

  return assemblePdf(pages.map((p) => p.join("\n")));
}

/**
 * Trigger a direct download of the blob (no print dialog).
 * @param {Blob} blob
 * @param {string} filename
 */
export function downloadPdf(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

/* ---------- internals ---------- */

/** Escape PDF string delimiters. */
function escapeText(str) {
  return str.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

/* Helvetica advance widths (units/1000) for printable ASCII 32–126, so a
   highlight band can be sized to the text it actually covers. */
const HELV_W = [
  278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278,
  556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556,
  1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778,
  667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556,
  333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556,
  556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584,
];

/** Width of a string in points at `size`. Non-ASCII falls back to 556. */
function textWidth(str, size) {
  let units = 0;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    units += c >= 32 && c <= 126 ? HELV_W[c - 32] : 556;
  }
  return (units / 1000) * size;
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
 * Wrap one content stream per page into a complete PDF file.
 * Object layout: 1 catalog · 2 pages · 3/4 fonts · then, per page,
 * a page object followed by its content stream.
 * @param {string[]} contents
 * @returns {Blob}
 */
function assemblePdf(contents) {
  const kids = contents.map((_, k) => `${6 + k * 2} 0 R`).join(" ");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    `<< /Type /Pages /Kids [${kids}] /Count ${contents.length} >>`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
    // Its own built-in encoding, so no /Encoding: "3" is a tick, "5" a cross.
    "<< /Type /Font /Subtype /Type1 /BaseFont /ZapfDingbats >>",
  ];
  for (const content of contents) {
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] ` +
        `/Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> ` +
        `/Contents ${objects.length + 2} 0 R >>`,
    );
    objects.push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
  }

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
