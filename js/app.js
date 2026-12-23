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
import { PREVIEW_KEY, getUnit } from "./data/units.js";

const appRoot = document.getElementById("app");

/*
 * A page loads only its own code. The old competence pages (Units 1 and 2:
 * sectionView with all their exercises and texts) and the lesson pages
 * (Unit 3 on: lessonView, the kit, the weeks) are fetched when one of them
 * is opened, so a week of Unit 3 does not wait for Unit 1's texts.
 */
const loadLessons = () => import("./data/lessons/index.js");
const loadLesson = () => import("./views/lessonView.js");
const loadSection = () => import("./views/sectionView.js");

async function renderWeek(root, unit, section) {
  const version = router.version;
  const { LESSONS } = await loadLessons();
  const view = LESSONS[`${unit}/${section}`]
    ? (await loadLesson()).renderLessonView
    : (await loadSection()).renderSectionView;
  if (version !== router.version) return; // the learner moved on while it loaded
  view(root, unit, section);
}

// On a unit page, fetch the code of its weeks while the learner looks around
function renderUnit(root, unit) {
  renderUnitView(root, unit);
  const later = window.requestIdleCallback ?? ((fn) => setTimeout(fn, 800));
  later(() => (getUnit(unit)?.system === 2 ? Promise.all([loadLessons(), loadLesson()]) : loadSection()).catch(() => {}));
}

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
  { pattern: /^\/unit\/([\w-]+)$/, render: renderUnit },
  { pattern: /^\/unit\/([\w-]+)\/([\w-]+)$/, render: renderWeek },
]);

router.start();
