/**
 * English Adventure — application entry point.
 *
 * Wires up the hash router and registers the three view levels:
 *   #/                    → homepage night map (4 unit pins + Today's Plan)
 *   #/unit/:id            → unit page (7 competence cards)
 *   #/unit/:id/:sectionId → competence page (template until content lands);
 *                           a week of a new-system unit (Unit 3 on) opens
 *                           the lesson view instead
 *   #/preview, #/preview/off → the teacher's preview of locked units, on
 *                           this device only (see units.js)
 */

import { Router } from "./router.js";
import { renderMapView } from "./views/mapView.js";
import { renderUnitView } from "./views/unitView.js";
import { renderSectionView } from "./views/sectionView.js";
import { renderLessonView } from "./views/lessonView.js";
import { LESSONS } from "./data/lessons/index.js";
import { PREVIEW_KEY } from "./data/units.js";

const appRoot = document.getElementById("app");

const router = new Router(appRoot, [
  { pattern: /^\/?$/, render: renderMapView },
  {
    // The units are read once at load, so the switch reloads onto the map.
    pattern: /^\/preview(?:\/(off))?$/,
    render: (_root, off) => {
      try {
        if (off) localStorage.removeItem(PREVIEW_KEY);
        else localStorage.setItem(PREVIEW_KEY, "on");
      } catch {
        /* private mode: no preview */
      }
      location.replace(location.pathname + location.search + "#/");
      location.reload();
    },
  },
  { pattern: /^\/unit\/([\w-]+)$/, render: renderUnitView },
  {
    pattern: /^\/unit\/([\w-]+)\/([\w-]+)$/,
    render: (root, unit, section) =>
      (LESSONS[`${unit}/${section}`] ? renderLessonView : renderSectionView)(root, unit, section),
  },
]);

router.start();
