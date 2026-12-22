/**
 * Lesson store — the new-system pages (DESIGN-SYSTEM.md §15, §21).
 *
 * localStorage, no backend:
 *   explorer:level                                  "start" | "g" | "e" (one per device)
 *   explorer:lesson:<unit>:<section>:<level>        { [taskId]: { state, result, firstScore } }
 * Answers are kept per level, so switching level never deletes work.
 */

export const LEVELS = [
  { id: "start", label: "Start" },
  { id: "g", label: "G-Kurs" },
  { id: "e", label: "E-Kurs" },
];

const LEVEL_KEY = "explorer:level";

/** @returns {"start"|"g"|"e"|null} */
export function getLevel() {
  try {
    const v = localStorage.getItem(LEVEL_KEY);
    return LEVELS.some((l) => l.id === v) ? v : null;
  } catch {
    return null;
  }
}

export function setLevel(level) {
  try {
    localStorage.setItem(LEVEL_KEY, level);
  } catch {
    /* storage unavailable — the picker shows again next time */
  }
}

export const levelLabel = (id) => LEVELS.find((l) => l.id === id)?.label ?? id;

const key = (unit, section, level) => `explorer:lesson:${unit}:${section}:${level}`;

/** @returns {Record<string, {state: any, result: any, firstScore?: number}>} */
export function getRecords(unit, section, level) {
  try {
    return JSON.parse(localStorage.getItem(key(unit, section, level)) ?? "{}");
  } catch {
    return {};
  }
}

export function saveRecord(unit, section, level, taskId, record) {
  const all = getRecords(unit, section, level);
  all[taskId] = record;
  try {
    localStorage.setItem(key(unit, section, level), JSON.stringify(all));
  } catch {
    /* storage unavailable */
  }
}
