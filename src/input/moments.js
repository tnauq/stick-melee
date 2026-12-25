// Every press keeps its time (ROADMAP M5-ENG-01). A page that has stood still for a moment (the browser was tidying up, a heavy picture was being drawn), or that shows 30 pictures a second (a phone that saves power), plays several updates one right
// after the other. Each of them gets what was held at its own moment and not what is held by now: nothing comes too early, and a tap that began and ended in between is still a tap. The last update of a picture always gets all there is, so nothing waits for the next picture.
const waiting = [];   // [when (ms, the clock of the events and of the pictures), which button, true = pressed, false = let go, null = neither, what to do]
export function moment(e, id, down, act) {   // (exact name) somebody has done something; without a time that can be right (the tests; a clock that has slept) it counts at once, after whatever is still waiting
  const t = e ? e.timeStamp : 0, late = t > 0 ? performance.now() - t : -1; if (late > -20 && t > 0 && late < 1000) waiting.push([t, id, down, act]); else { momentsOver(); act(); }
}
export function momentsTo(t) {   // (exact name) before an update: everything up to t. A button that was pressed and let go in between is held for this one update; only what comes after on the same button waits with it
  if (!waiting.length) return; const fresh = new Set(), held = new Set(); let n = 0;
  for (const q of waiting) { const [when, id, down, act] = q; if (when > t || held.has(id) || (down === false && fresh.has(id))) { held.add(id); waiting[n++] = q; continue; } act(); if (down) fresh.add(id); }
  waiting.length = n;
}
export function momentsOver() { while (waiting.length) waiting.shift()[3](); }   // (exact name) whatever is still on its way counts now: before everything is let go, before a single step in training
