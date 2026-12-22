/**
 * comic — the six panels of a comic, three across. Tap a panel to see it
 * large (the speech bubbles are in the picture); tap again to go back.
 * Each level has its own panels (the bubbles say more on G and E).
 *
 * task.panels = [{ src, alt }, …]
 */

import { el } from "./util.js";

export function createComic(task) {
  const grid = el("div.kit-comic__grid");
  const big = el("img.kit-comic__big", { alt: "" });
  const zoom = el("button.kit-comic__zoom", { type: "button", hidden: true, "aria-label": "Back to all panels" }, big);
  const box = el("div.kit-comic", {}, grid, zoom);

  task.panels.forEach((p, i) => {
    const b = el("button.kit-comic__panel", { type: "button", "aria-label": `Panel ${i + 1}: ${p.alt ?? ""}. Tap to see it large.` },
      el("img", { src: p.src, alt: "", decoding: "async" }));
    b.addEventListener("click", () => {
      big.src = p.src;
      big.alt = p.alt ?? "";
      zoom.hidden = false;
      box.classList.add("is-zoomed");
      zoom.focus();
    });
    grid.append(b);
  });
  zoom.addEventListener("click", () => {
    zoom.hidden = true;
    box.classList.remove("is-zoomed");
  });
  return box;
}
