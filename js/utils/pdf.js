/**
 * Minimal PDF writer — no libraries, no print dialog.
 *
 * Produces A4 pages: black Helvetica on white and thin rules,
 * printer-friendly by construction. Text uses WinAnsi encoding, so
 * German umlauts/ß print correctly.
 *
 * The answer sheet is a report a teacher reads at a glance, so it is built to
 * fit on one page: one header line, then one row per task — number, title,
 * score — with the learner's work in a column beside it. Answers the app has
 * already confirmed right are left out and only the score counts them; what
 * gets printed is the writing, the mistakes, and anything still unchecked.
 * That is the part worth reading, and it is what keeps a whole competence on
 * a single sheet.
 *
 * House rule: everything the learner wrote freely is laid on a soft
 * highlighter band, so their own words are instantly recognisable. The tint
 * is light enough to stay readable on a mono printer (it renders as a pale
 * grey) and cheap on ink.
 *
 * Only what the sheet needs is implemented: absolute-positioned text lines,
 * horizontal rules and highlight bands. A sheet that still outgrows one page
 * simply grows more (with page numbers in the footer).
 */

const PAGE_W = 595; // A4 portrait, points
const PAGE_H = 842;
const MARGIN = 40;
const BOTTOM = 40;

/** Highlighter tint for learner answers (soft yellow). */
const HL = "1 0.93 0.6";

/* The four columns of a task row. */
const COL_NO = MARGIN;
const COL_TITLE = MARGIN + 13;
const COL_STATE = MARGIN + 134;
const COL_BODY = MARGIN + 186;
const BODY_W = PAGE_W - MARGIN - COL_BODY;

/* Type sizes. Small on purpose — this is a report, not a worksheet. */
const S_HEAD = 9;
const S_STEP = 8;
const S_TASK = 7;
const S_NOTE = 6;

/** WinAnsi has no tick, but it has a multiplication sign — and only the
    mistakes need marking, so that is the only mark the sheet uses. */
const CROSS = "×";

/**
 * @param {{
 *   head: string,
 *   name: string,
 *   date: string,
 *   total?: string,
 *   steps: Array<{
 *     heading: string,
 *     score?: string,
 *     tasks: Array<{
 *       no: string,
 *       title: string,
 *       state: string,
 *       entries: Array<{label?: string, answer: string, mark?: "right"|"wrong"}>,
 *     }>,
 *   }>,
 *   idle?: string[],
 * }} doc
 * @returns {Blob}
 */
export function buildAnswerSheetPdf(doc) {
  const TOP = PAGE_H - 44;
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
    ops.push(`BT /${font} ${size} Tf ${x.toFixed(1)} ${yy.toFixed(1)} Td (${escapeText(str)}) Tj ET`);
  };
  const rule = (x1, yy, x2, width = 0.4) => {
    ops.push(`${width} w ${x1} ${yy.toFixed(1)} m ${x2} ${yy.toFixed(1)} l S`);
  };
  /** Highlighter band sized to the text, drawn before the text itself. */
  const band = (x, baseline, str, size) => {
    const w = Math.min(textWidth(str, size) + 4, PAGE_W - MARGIN - x);
    if (w <= 0) return;
    ops.push(
      `${HL} rg ${x - 1.5} ${(baseline - 1.8).toFixed(1)} ${w.toFixed(1)} ${(size + 2.4).toFixed(1)} re f 0 0 0 rg`,
    );
  };
  /** Break to a fresh page unless `needed` points still fit on this one. */
  const ensure = (needed) => {
    if (y < BOTTOM + needed) openPage();
  };
  /** Shorten a string with an ellipsis until it fits `maxW` points. */
  const clip = (str, size, maxW) => {
    if (!str || textWidth(str, size) <= maxW) return str;
    let out = str;
    while (out.length > 1 && textWidth(`${out}…`, size) > maxW) out = out.slice(0, -1);
    return `${out}…`;
  };
  const rightAt = (str, size) => PAGE_W - MARGIN - textWidth(str, size);

  /* ---------- the one header line ---------- */

  text(MARGIN, y, "F2", S_HEAD, doc.head);
  let x = MARGIN + textWidth(doc.head, S_HEAD);
  text(x, y, "F1", S_HEAD, "  ·  ");
  x += textWidth("  ·  ", S_HEAD);
  if (doc.name) {
    // The name is learner-written too, so it gets the same band — handy when
    // a teacher is sorting a stack of sheets.
    band(x, y, doc.name, S_HEAD);
    text(x, y, "F1", S_HEAD, doc.name);
    x += textWidth(doc.name, S_HEAD);
  }
  text(x, y, "F1", S_HEAD, `  ·  ${doc.date}`);
  if (doc.total) text(rightAt(doc.total, S_STEP), y, "F2", S_STEP, doc.total);
  y -= 5;
  rule(MARGIN, y, PAGE_W - MARGIN, 0.7);
  y -= 9;

  text(
    MARGIN,
    y,
    "F1",
    S_NOTE,
    `${CROSS} = wrong  ·  answers the app confirmed right are not listed, the score counts them  ·  highlighted = the learner's own writing`,
  );
  y -= 14;

  /* ---------- a block per step that was worked on ---------- */

  for (const step of doc.steps) {
    ensure(34); // never leave a heading orphaned at the very bottom
    text(MARGIN, y, "F2", S_STEP, step.heading);
    if (step.score) text(rightAt(step.score, S_TASK), y, "F1", S_TASK, step.score);
    y -= 3.5;
    rule(MARGIN, y, PAGE_W - MARGIN, 0.4);
    y -= 10;

    for (const task of step.tasks) {
      /** The learner's work, wrapped into the body column. */
      const lines = [];
      for (const entry of task.entries) {
        // A label that is itself a question or a sentence starter already ends
        // in its own punctuation, so it takes a space rather than a colon.
        const sep = /[?!…\-]$/.test(entry.label ?? "") ? " " : ": ";
        const lead =
          (entry.mark === "wrong" ? `${CROSS} ` : "") + (entry.label ? `${entry.label}${sep}` : "");
        wrapTo(lead + entry.answer, S_TASK, BODY_W).forEach((line, k) => {
          lines.push({ str: line, indent: k ? 7 : 0, band: !entry.mark });
        });
      }

      // Keep a short task with its work together; a long one may break.
      ensure(Math.min(Math.max(lines.length, 1) * 8.2 + 3, 110));

      text(COL_NO, y, "F1", S_TASK, task.no);
      text(COL_TITLE, y, "F2", S_TASK, clip(task.title, S_TASK, COL_STATE - COL_TITLE - 4));
      text(COL_STATE, y, "F1", S_TASK, clip(task.state, S_TASK, COL_BODY - COL_STATE - 4));

      lines.forEach((line, k) => {
        if (k) {
          ensure(10);
          y -= 8.2;
        }
        if (line.band) band(COL_BODY + line.indent, y, line.str, S_TASK);
        text(COL_BODY + line.indent, y, "F1", S_TASK, line.str);
      });
      y -= 9.6;
    }
    y -= 6;
  }

  /* ---------- the steps nobody touched, in one line ---------- */

  if (doc.idle?.length) {
    ensure(24);
    rule(MARGIN, y + 4, PAGE_W - MARGIN, 0.4);
    y -= 6;
    text(MARGIN, y, "F1", S_TASK, `Not started: ${doc.idle.join("   ·   ")}`);
    y -= 12;
  }

  // Page numbers, only when the sheet actually grew
  if (pages.length > 1) {
    pages.forEach((pageOps, k) => {
      pageOps.push(
        `BT /F1 7 Tf ${PAGE_W - MARGIN - 40} 24 Td (${escapeText(`Seite ${k + 1} / ${pages.length}`)}) Tj ET`,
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

/**
 * Greedy word wrap to a real column width, measured in points — the sheet's
 * body column is narrow, so wrapping by character count would either overrun
 * it or waste a third of it.
 */
function wrapTo(str, size, maxW) {
  const words = str.replace(/\s+/g, " ").trim().split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && textWidth(next, size) > maxW) {
      lines.push(line);
      line = word;
    } else {
      line = next;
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
  const kids = contents.map((_, k) => `${5 + k * 2} 0 R`).join(" ");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    `<< /Type /Pages /Kids [${kids}] /Count ${contents.length} >>`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
  ];
  for (const content of contents) {
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] ` +
        `/Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${objects.length + 2} 0 R >>`,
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
  0x2713: 43, // ✓ → + (no tick in WinAnsi)
  0x2717: 120, // ✗ → x
  0x00b7: 183, // · (already ≤255, listed for clarity)
};
