/**
 * audio — the player for a listening task (Unit 3, week 6: Road Trip
 * Radio): play and pause, a line to tap or drag to a place, five seconds
 * back, the time. Only one recording plays at a time; lessonView stops it
 * when the card is left.
 *
 * createAudio({ src, label: "Part 1", duration: 65 })
 * The file (about 500 KB) loads when its card comes into view, whole and
 * into memory: then going back works on every web server, also one that
 * can't send a part of a file. `duration` shows the length before that.
 */

import { el } from "./util.js";

const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>';
const PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor"/></svg>';
const BACK5 = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5a7 7 0 1 1-6.6 4.7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M5 4.5v4.6h4.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><text x="12" y="15.6" font-size="7.5" text-anchor="middle" fill="currentColor" font-family="Inter, sans-serif">5</text></svg>';

const clock = (s) => {
  const t = Math.max(0, Math.round(s || 0));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};

export function createAudio(a) {
  const audio = el("audio", { preload: "none", src: a.src });
  const play = el("button.kit-audio__play", { type: "button", "aria-label": `Play ${a.label ?? ""}`.trim(), html: PLAY });
  const back = el("button.kit-audio__back", { type: "button", "aria-label": "5 seconds back", title: "5 seconds back", html: BACK5 });
  const fill = el("span.kit-audio__fill");
  const knob = el("span.kit-audio__knob");
  const bar = el("div.kit-audio__bar", {
    role: "slider", tabindex: "0", "aria-label": `Where in ${a.label ?? "the recording"}`,
    "aria-valuemin": "0", "aria-valuemax": String(Math.round(a.duration ?? 0)), "aria-valuenow": "0",
  }, el("span.kit-audio__track", {}, fill, knob));
  const time = el("span.kit-audio__time", { text: `0:00 / ${clock(a.duration)}` });
  const box = el("div.kit-audio", {},
    play,
    el("div.kit-audio__main", {}, el("span.kit-audio__label", { text: a.label ?? "Listen" }), bar),
    time, back, audio);

  const total = () => (Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : a.duration ?? 0);
  function paint() {
    const T = total();
    const at = Math.min(audio.currentTime || 0, T);
    const pct = T ? (at / T) * 100 : 0;
    box.style.setProperty("--at", `${pct}%`);
    time.textContent = `${clock(at)} / ${clock(T)}`;
    bar.setAttribute("aria-valuenow", String(Math.round(at)));
    bar.setAttribute("aria-valuetext", `${clock(at)} of ${clock(T)}`);
    const on = !audio.paused && !audio.ended;
    play.innerHTML = on ? PAUSE : PLAY;
    play.setAttribute("aria-label", `${on ? "Pause" : "Play"} ${a.label ?? ""}`.trim());
    box.classList.toggle("is-playing", on);
  }
  for (const ev of ["timeupdate", "play", "pause", "ended", "loadedmetadata", "seeked"]) audio.addEventListener(ev, paint);
  audio.addEventListener("play", () => {
    // one at a time: the other recordings on the page stop
    document.querySelectorAll("audio, video").forEach((m) => m !== audio && m.pause());
  });

  play.addEventListener("click", () => {
    if (audio.paused || audio.ended) audio.play().catch(() => {});
    else audio.pause();
  });
  const seek = (s) => {
    const T = total();
    if (!T) return;
    audio.currentTime = Math.max(0, Math.min(T - 0.05, s));
    paint();
  };
  back.addEventListener("click", () => seek((audio.currentTime || 0) - 5));

  // tap or drag on the line; arrow keys move 5 seconds
  const toTime = (e) => {
    const r = bar.getBoundingClientRect();
    return ((e.clientX - r.left) / r.width) * total();
  };
  bar.addEventListener("pointerdown", (e) => {
    bar.setPointerCapture(e.pointerId);
    seek(toTime(e));
    const move = (m) => seek(toTime(m));
    const up = () => {
      bar.removeEventListener("pointermove", move);
      bar.removeEventListener("pointerup", up);
      bar.removeEventListener("pointercancel", up);
    };
    bar.addEventListener("pointermove", move);
    bar.addEventListener("pointerup", up);
    bar.addEventListener("pointercancel", up);
  });
  bar.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      seek((audio.currentTime || 0) + (e.key === "ArrowRight" ? 5 : -5));
    } else if (e.key === "Home") {
      e.preventDefault();
      seek(0);
    } else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      play.click();
    }
  });

  // into memory once the player is on screen (not while it already plays)
  const seen = new IntersectionObserver(async (entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    seen.disconnect();
    try {
      const file = await fetch(a.src);
      if (!file.ok) return;
      const url = URL.createObjectURL(await file.blob());
      if (audio.paused && !audio.currentTime) audio.src = url;
    } catch { /* the plain address still plays */ }
  });
  seen.observe(box);

  paint();
  return box;
}
